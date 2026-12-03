import * as P from './physics.js?v=20261203-1';
import {createRenderer} from './render.js?v=20261203-5';

const $=id=>document.getElementById(id);
const setName=new URL(location.href).searchParams.get('set')==='classwork'?'classwork':'homework';
const setTitle=setName==='classwork'?'Classwork':'Homework';
const response=await fetch('./sets.json?v=20261203-1');
if(!response.ok)throw Error('The worksheet data could not be loaded.');
const sets=await response.json();
const problems=sets[setName];
const canvas=$('canvas');
const renderer=createRenderer(canvas);
const storageKey='balance-lab-20261203-'+setName;
const blank=()=>({lab:'balance-lab',version:3,set:setName,current:problems[0].id,values:{},solved:[]});
$('setSelect').value=setName;
document.title=setTitle+' · Balance Lab';
$('worksheetLink').href=(setName==='classwork'?'classwork.pdf':'worksheet.pdf')+'?v=20261203-1';
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const format=n=>Number(n.toFixed(6)).toString();
const presets={perspective:[.58,.66],front:[0,.18],side:[Math.PI/2,.18],overhead:[0,1.45]};

function validBackup(raw){
  return raw&&raw.lab==='balance-lab'&&raw.version===3&&['classwork','homework'].includes(raw.set)
    &&raw.values&&typeof raw.values==='object'&&!Array.isArray(raw.values)&&Array.isArray(raw.solved);
}
function previousHomework(raw){
  if(!raw||raw.lab!=='homework-3-balance'||![1,2].includes(raw.version))return false;
  const isProblem=id=>Number.isInteger(id)&&id>=1&&id<=6;
  if(!isProblem(raw.current)||!Array.isArray(raw.solved)||!raw.solved.every(isProblem))return false;
  if(!raw.values||typeof raw.values!=='object'||Array.isArray(raw.values))return false;
  return Object.entries(raw.values).every(([id,v])=>/^[1-6]$/.test(id)&&v&&Number.isFinite(v.x)&&(v.y===undefined||Number.isFinite(v.y)));
}
function previousUrl(progress){
  const url=new URL('../previous/',location.href);
  url.hash='progress='+btoa(JSON.stringify(progress));return url.href;
}
function restore(raw){
  if(!validBackup(raw)||raw.set!==setName)throw Error('This progress file belongs to a different worksheet edition.');
  const clean=blank();
  for(const p of problems){
    if(p.id===raw.current)clean.current=p.id;
    if(raw.solved.includes(p.id))clean.solved.push(p.id);
    const input=raw.values[p.id];
    if(input&&Number.isFinite(input.x)){
      clean.values[p.id]={x:input.x};
      if(Number.isFinite(input.y))clean.values[p.id].y=input.y;
    }
  }
  return clean;
}
function urlForSet(name){
  const url=new URL(location.href);
  url.searchParams.set('set',name);url.hash='';
  return url;
}
function progressUrl(progress){
  const url=urlForSet(progress.set);
  url.hash='progress='+btoa(JSON.stringify(progress));return url.href;
}
let saved=blank(),shareMessage='';
try{saved=restore(JSON.parse(localStorage.getItem(storageKey)));}catch{}
if(location.hash.startsWith('#progress=')){
  let incoming=null;
  try{incoming=JSON.parse(atob(location.hash.slice(10)));}catch{}
  if(previousHomework(incoming)){
    location.replace(previousUrl(incoming));
  }else{
    try{
      saved=restore(incoming);shareMessage='Shared progress restored.';
    }catch{shareMessage='This progress link belongs to a different worksheet edition.';}
    history.replaceState(null,'',urlForSet(setName).href);
  }
}
let problem,values={},fields=[],sim,view3d=false,trial='setup',frame=0,lastTime=null;
let preferred3D=false;
let yaw=presets.perspective[0],pitch=presets.perspective[1];
let pointers=new Map(),gesture=null,pinched=false;

function save(){
  saved.current=problem.id;
  saved.values[problem.id]={...values};
  try{localStorage.setItem(storageKey,JSON.stringify(saved));}
  catch{$('saveStatus').textContent='Use Save / share to keep your progress.';}
  $('progressCount').textContent=`${saved.solved.length} / ${problems.length} complete`;
}
function feedback(text,kind=''){
  $('feedback').className='feedback '+kind;
  $('feedback').textContent=text;
}
function row(label,value){
  const wrapper=document.createElement('div');
  wrapper.className='datum';
  const name=document.createElement('span'),datum=document.createElement('strong');
  name.textContent=label;datum.textContent=value;wrapper.append(name,datum);
  return wrapper;
}
function parseNumber(raw){
  const decimal='[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  const match=new RegExp(`^(${decimal})(?:\\s*/\\s*(${decimal}))?$`).exec(String(raw).trim());
  if(!match)return NaN;
  return Number(match[1])/(match[2]===undefined?1:Number(match[2]));
}
function valid(value,field){
  return Number.isFinite(value)&&value>=field.min&&value<=field.max&&Math.abs(value/field.step-Math.round(value/field.step))<1e-8;
}
function snapped(value,field){
  return Number(clamp(Math.round(value/field.step)*field.step,field.min,field.max).toFixed(6));
}
function quantizeEntry(field,raw){
  const n=parseNumber(raw),input=$('value-'+field.key);
  if(!valid(n,field)){
    input.setAttribute('aria-invalid','true');
    feedback(`Use a value from ${field.min} to ${field.max} in steps of ${field.step} ${field.unit}.`,'error');
    input.focus();
    return null;
  }
  input.removeAttribute('aria-invalid');
  return snapped(n,field);
}
function buildControls(){
  const panel=$('controls');panel.replaceChildren();
  panel.classList.toggle('coordinates',fields.length>1);
  for(const f of fields){
    const wrapper=document.createElement('div'),name=document.createElement('label'),units=document.createElement('small');
    wrapper.className='answer-control';
    name.htmlFor='value-'+f.key;name.textContent=f.label+' ';units.textContent='('+f.unit+')';name.append(units);
    const stepper=document.createElement('div');stepper.className='number-stepper';
    const input=document.createElement('input');input.id=name.htmlFor;input.type='text';input.inputMode='decimal';input.autocomplete='off';input.value=values[f.key];
    function button(sign){
      const b=document.createElement('button');b.type='button';b.textContent=sign<0?'−':'+';
      b.setAttribute('aria-label',(sign<0?'Decrease ':'Increase ')+f.label.toLowerCase());
      b.addEventListener('click',()=>updateValues({[f.key]:snapped(values[f.key]+sign*f.step,f)}));
      return b;
    }
    stepper.append(button(-1),input,button(1));
    const range=document.createElement('input');range.id='range-'+f.key;range.className='value-range';range.type='range';
    range.min=f.min;range.max=f.max;range.step=f.step;range.value=values[f.key];range.setAttribute('aria-label','Adjust '+f.label.toLowerCase());
    range.addEventListener('input',()=>updateValues({[f.key]:Number(range.value)}));
    input.addEventListener('change',()=>{
      const n=quantizeEntry(f,input.value);if(n!==null)updateValues({[f.key]:n});
    });
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter'){e.preventDefault();test();}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();updateValues({[f.key]:snapped(values[f.key]+(e.key==='ArrowUp'?1:-1)*f.step,f)});
      }
    });
    wrapper.append(name,stepper,range);panel.append(wrapper);
  }
}
function stop(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;lastTime=null;
}
function draw(){
  if(!sim)return;
  const drawing=renderer.draw(problem,values,sim,{
    massMax:problem.type==='mass'?fields[0].max:undefined,view3d,zoom:Number($('zoom').value),showGrid:$('showGrid').checked,showForces:$('showForces').checked,
    yaw,pitch,opacity:Number($('plateOpacity').value)
  });
  // The value controls already show the student's guess. Read out measured
  // motion only after release, so model geometry stays uncluttered.
  $('readout').textContent=trial==='setup'?'':drawing.readout;
}
function setView(use3D){
  view3d=problem.type==='plateXY'&&use3D;
  $('cameraControls').hidden=!view3d;
  $('viewToggle').hidden=problem.type!=='plateXY';
  $('viewToggle').textContent=view3d?'Top view':'3D view';
  $('viewToggle').setAttribute('aria-label',view3d?'Switch to top view':'Switch to 3D view');
}
function updateValues(change){
  Object.assign(values,change);
  for(const f of fields){
    if(!(f.key in change))continue;
    const input=$('value-'+f.key);
    input.value=format(values[f.key]);input.removeAttribute('aria-invalid');
    $('range-'+f.key).value=values[f.key];
  }
  stop();trial='setup';
  sim=makeModel();feedback('Ready to test your prediction.');save();draw();
}
function reset(){
  stop();trial='setup';sim=makeModel();
  feedback('Ready to test your prediction.');draw();
}
function test(){
  const next={};
  for(const f of fields){
    const n=quantizeEntry(f,$('value-'+f.key).value);
    if(n===null)return;
    next[f.key]=n;
  }
  updateValues(next);
  if(!supported()){
    feedback('The support is in the empty space. Move it under the plate.','error');
    return;
  }
  // Decide equilibrium from the net initial gravitational torque. For a
  // horizontal plate, the two torque components test both dimensions.
  const horizontal=problem.type==='plateXY';
  const torque=horizontal?P.plateTorque(sim):problem.type==='plateX'?P.laminaTorque(sim):P.beamTorque(sim);
  const magnitude=horizontal?Math.hypot(...torque):Math.abs(torque);
  if(magnitude<1e-8){
    trial='balanced';
    if(!saved.solved.includes(problem.id))saved.solved.push(problem.id);
    feedback('Balanced. The model stays level when released.','correct');
    save();draw();return;
  }
  let direction;
  if(horizontal){
    // For an asymmetric shape the inertia axes need not coincide with x,y.
    // Read the downhill direction from the actual first step of motion.
    P.stepPlate(sim,.01);
    const normal=P.rotateVector(sim.q,[0,0,1]);
    const threshold=.04*Math.hypot(normal[0],normal[1]);
    const signs=[];
    if(Math.abs(normal[0])>threshold)signs.push(normal[0]>0?'increasing x':'decreasing x');
    if(Math.abs(normal[1])>threshold)signs.push(normal[1]>0?'increasing y':'decreasing y');
    direction='The plate tips toward '+signs.join(' and ')+'.';
  }else direction=torque>0?'The left side tips down.':'The right side tips down.';
  feedback(direction,'retry');trial='moving';draw();frame=requestAnimationFrame(step);
}
function step(time){
  frame=0;
  if(trial!=='moving')return;
  const dt=lastTime===null?0:Math.min(.04,(time-lastTime)/1000);lastTime=time;
  if(dt>0){
    if(problem.type==='plateXY')P.stepPlate(sim,dt);
    else if(problem.type==='plateX')P.stepLamina(sim,dt);
    else P.stepBeam(sim,dt);
  }
  const tilt=problem.type==='plateXY'?Math.acos(clamp(P.rotateVector(sim.q,[0,0,1])[2],-1,1)):Math.abs(sim.angle);
  if(tilt>=Math.PI/3||sim.time>=12)trial='stopped';
  draw();
  if(trial==='moving')frame=requestAnimationFrame(step);
}

function position(e){
  const box=canvas.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top};
}
function pinchDistance(){
  const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);
}
function beginGesture(){
  if(pointers.size>=2){pinched=true;gesture={distance:pinchDistance(),zoom:Number($('zoom').value)};}
  else if(pointers.size===1){const [a]=pointers.values();gesture={...a,yaw,pitch};}
  else{pinched=false;gesture=null;}
}
function place(pos){
  if(problem.type==='mass'||view3d||trial!=='setup')return;
  const point=renderer.screenToSupport(pos.x,pos.y);
  if(!point)return;
  const next={};
  for(const f of fields){
    if(point[f.key]===undefined||point[f.key]<f.min-.5*f.step||point[f.key]>f.max+.5*f.step)return;
    next[f.key]=snapped(point[f.key],f);
  }
  if(fields.some(f=>next[f.key]!==values[f.key]))updateValues(next);
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,position(e));beginGesture();
});
canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  e.preventDefault();const pos=position(e);pointers.set(e.pointerId,pos);
  if(pointers.size>=2){
    if(gesture.distance>0)$('zoom').value=clamp(gesture.zoom*pinchDistance()/gesture.distance,Number($('zoom').min),Number($('zoom').max));
    draw();return;
  }
  if(view3d&&!pinched){
    yaw=gesture.yaw-(pos.x-gesture.x)*.008;pitch=clamp(gesture.pitch+(pos.y-gesture.y)*.007,.1,1.45);
    $('cameraPresets').value='perspective';draw();
  }else if(!pinched)place(pos);
});
function endGesture(e){
  if(!pointers.has(e.pointerId))return;
  if(e.type==='pointerup'&&!pinched)place(position(e));
  pointers.delete(e.pointerId);beginGesture();
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,endGesture);

$('testButton').addEventListener('click',test);
$('resetButton').addEventListener('click',reset);
$('problemSelect').addEventListener('change',()=>load($('problemSelect').value));
$('setSelect').addEventListener('change',()=>{save();location.assign(urlForSet($('setSelect').value).href);});
$('backButton').addEventListener('click',()=>go(-1));
$('nextButton').addEventListener('click',()=>go(1));
function go(delta){
  const target=problems[problems.indexOf(problem)+delta];if(target)load(target.id);
}
$('viewToggle').addEventListener('click',()=>{
  preferred3D=!view3d;setView(preferred3D);draw();
});
function changeZoom(amount){
  const slider=$('zoom');slider.value=clamp(Number(slider.value)+amount,Number(slider.min),Number(slider.max)).toFixed(2);
  draw();
}
$('zoomOut').addEventListener('click',()=>changeZoom(-.15));
$('zoomIn').addEventListener('click',()=>changeZoom(.15));
$('cameraPresets').addEventListener('change',()=>{[yaw,pitch]=presets[$('cameraPresets').value];draw();});
$('cameraReset').addEventListener('click',()=>{[yaw,pitch]=presets.perspective;$('cameraPresets').value='perspective';$('zoom').value=1;draw();});
for(const id of ['plateOpacity','showGrid','showForces','zoom'])$(id).addEventListener('input',draw);
$('fullscreenButton').addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{feedback('Use the full-screen command in your browser.');}
});
document.addEventListener('fullscreenchange',()=>{$('fullscreenButton').textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
$('shareButton').addEventListener('click',()=>{
  save();$('progressText').value=progressUrl(saved);$('saveMessage').textContent='';$('saveDialog').showModal();
});
$('copyLinkButton').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('progressText').value);$('saveMessage').textContent='Link copied.';}
  catch{$('progressText').select();$('saveMessage').textContent='Copy the selected link.';}
});
$('downloadButton').addEventListener('click',()=>{
  save();const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(saved)],{type:'application/json'}));a.download=setName+'-balance-progress.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$('loadButton').addEventListener('click',()=>$('loadFile').click());
$('loadFile').addEventListener('change',async e=>{
  const input=e.currentTarget,file=input.files[0];if(!file)return;
  try{
    const backup=JSON.parse(await file.text());
    if(previousHomework(backup)){save();location.assign(previousUrl(backup));return;}
    if(validBackup(backup)&&backup.set!==setName){
      save();location.assign(progressUrl(backup));return;
    }
    saved=restore(backup);load(saved.current);
    $('saveDialog').close();feedback('Progress restored.');
  }catch{$('saveMessage').textContent='Choose a progress backup from this worksheet edition.';}
  input.value='';
});
$('closeSave').addEventListener('click',()=>$('saveDialog').close());
$('helpButton').addEventListener('click',()=>$('helpDialog').showModal());
$('closeHelp').addEventListener('click',()=>$('helpDialog').close());
new ResizeObserver(()=>{renderer.resize();draw();}).observe(canvas);

function plateRects(){
  return problem.rects.map(([x,y,w,h])=>({x,y,w,h}));
}
function supported(){
  if(problem.type!=='plateX'&&problem.type!=='plateXY')return true;
  const y=problem.type==='plateXY'?values.y:0;
  return plateRects().some(r=>values.x>=r.x&&values.x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h);
}
function makeModel(){
  if(problem.type==='plateX')return P.createLamina({rects:plateRects(),pivot:{x:values.x,y:0}});
  if(problem.type==='plateXY')return P.createPlate({rects:plateRects(),support:{x:values.x,y:values.y}});
  const loads=[...problem.known,{x:problem.unknownX,mass:values.x}];
  return P.createBeam({length:problem.length,barMass:problem.barMass,barHeight:problem.barHeight,pivot:problem.pivot,loads});
}
function pointLabel(index,part=''){
  const label=document.createElement('span'),sub=document.createElement('sub');
  sub.textContent=index;
  label.append(part?part+' (P':'P',sub);
  if(part)label.append(')');
  return label;
}
function componentTable(caption,headings,rows){
  const table=document.createElement('table');
  table.className='component-table';
  const title=table.createCaption();title.textContent=caption;
  const header=table.createTHead().insertRow();
  for(const heading of headings){
    const th=document.createElement('th');th.scope='col';th.textContent=heading;header.append(th);
  }
  const body=table.createTBody();
  for(const contents of rows){
    const tr=body.insertRow();
    for(const value of contents)tr.insertCell().append(value);
  }
  return table;
}
function workedBeamMass(p){
  const fixedMoment=p.known.reduce((moment,load)=>moment+load.mass*(load.x-p.pivot),p.barMass*(p.length/2-p.pivot));
  return -fixedMoment/(p.unknownX-p.pivot);
}
// Native MathML gives the displayed fraction and each subscript a semantic
// structure. The spoken label also spells out how the terms are grouped.
function symbolicFormulas(p){
  function node(tag,...children){
    const el=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag);
    for(const child of children)el.append(typeof child==='string'?document.createTextNode(child):child);
    return el;
  }
  function sub(letter,index){
    return node('msub',node('mi',letter),node(typeof index==='number'?'mn':'mi',String(index)));
  }
  function product(a,b){
    return node('mrow',a,node('mo','⁢'),b);
  }
  function sum(terms){
    const expr=node('mrow');
    terms.forEach((term,i)=>{if(i)expr.append(node('mo','+'));expr.append(term);});
    return expr;
  }
  function equation(lhs,rhs,spoken){
    const math=node('math',node('mrow',lhs,node('mo','='),rhs));
    math.setAttribute('display','block');math.setAttribute('aria-label',spoken);
    return math;
  }
  const group=document.createElement('div');group.className='formula-list';
  if(p.type==='mass'){
    const lever=index=>product(sub('m',index),sub('d',index));
    const barActs=p.pivot!==p.length/2;
    group.append(equation(lever(1),barActs?sum([lever('b'),lever(2)]):lever(2),
      'Mass one times distance one equals '+(barActs?'bar mass times bar distance plus ':'')+'mass two times distance two.'));
  }else{
    const indices=p.rects.map((_,i)=>i+1);
    for(const axis of p.type==='plateXY'?['x','y']:['x']){
      const numerator=sum(indices.map(i=>product(sub('m',i),sub(axis,i))));
      const denominator=sum(indices.map(i=>sub('m',i)));
      const spokenTerms=indices.map(i=>'mass '+i+' times '+axis+' '+i).join(' plus ');
      const spokenMasses=indices.map(i=>'mass '+i).join(' plus ');
      group.append(equation(sub(axis,'c'),node('mfrac',numerator,denominator),
        axis+' sub c equals the sum of '+spokenTerms+', divided by the sum of '+spokenMasses+'.'));
    }
  }
  return group;
}
function formulaBox(p){
  const worked=p.role==='example',box=document.createElement('div');
  box.className=worked?'worked-balance':'formula-only';
  if(worked){
    const title=document.createElement('strong');title.textContent='Worked example';box.append(title);
  }
  box.append(symbolicFormulas(p));
  if(!worked)return box;
  function line(text){
    const p=document.createElement('div');p.textContent=text;box.append(p);
  }
  if(p.type==='mass'){
    const known=p.known[0],knownArm=Math.abs(known.x-p.pivot),barArm=p.length/2-p.pivot,loadArm=p.unknownX-p.pivot;
    const result=workedBeamMass(p);
    line(`${known.mass} × ${knownArm} = ${p.barMass} × ${format(barArm)} + m₂ × ${loadArm}`);
    line(`m₂ = (${known.mass*knownArm} − ${format(p.barMass*barArm)}) ÷ ${loadArm} = ${format(result)} kg`);
  }else{
    const parts=plateRects(),mass=parts.map(r=>r.w*r.h),total=mass.reduce((s,m)=>s+m,0);
    for(const axis of p.type==='plateXY'?['x','y']:['x']){
      const centers=parts.map(r=>r[axis]+(axis==='x'?r.w:r.h)/2);
      const moment=mass.reduce((s,m,i)=>s+m*centers[i],0);
      const calculation=document.createElement('div');
      calculation.append(document.createTextNode(axis));
      const sub=document.createElement('sub');sub.textContent='c';calculation.append(sub);
      calculation.append(document.createTextNode(` = (${mass.map((m,i)=>m+' × '+format(centers[i])).join(' + ')}) ÷ ${total} = ${format(moment/total)}`));
      box.append(calculation);
    }
  }
  return box;
}
function describe(){
  const p=problem,plate=p.type==='plateX'||p.type==='plateXY',xy=p.type==='plateXY';
  $('stageBadge').textContent=plate?(xy?'HORIZONTAL PLATE':'UPRIGHT PLATE'):'BALANCE BEAM';
  $('modelNote').textContent=plate?'Each 1 × 1 square of plate has a mass of 1 kg.':'Each 1 × 1 square of load or bar has a mass of 1 kg.';
  const rows=[];
  if(plate){
    const rects=plateRects(),trial=p.trial;
    const pair=(x,y)=>`(${format(x)}, ${format(y)})`;
    const parts=rects.map((r,i)=>{
      const x=r.x+r.w/2,y=r.y+r.h/2,dx=Math.abs(x-trial.x),dy=Math.abs(y-trial.y);
      return [pointLabel(i+1),`${r.w} × ${r.h}`,r.w*r.h,xy?pair(x,y):format(x),xy?pair(dx,dy):format(dx)];
    });
    const label='Trial p = '+(xy?pair(trial.x,trial.y):trial.x);
    rows.push(componentTable(label,['Center','Size','kg',xy?'(x, y)':'x',xy?'(|Δx|, |Δy|)':'d'],parts));
    const xMax=Math.max(...p.polygon.map(q=>q[0])),yMax=Math.max(...p.polygon.map(q=>q[1]));
    fields=[{key:'x',label:'Support x',unit:'units',min:0,max:xMax,step:1,initial:trial.x}];
    if(xy)fields.push({key:'y',label:'Support y',unit:'units',min:0,max:yMax,step:1,initial:trial.y});
  }else{
    rows.push(row('Bar size',`${p.length} × ${p.barHeight} m`));
    const worked=p.role==='example',startingMass=worked?workedBeamMass(p):1;
    const adjustable=[pointLabel(p.known.length+1,worked?'Load':'Trial'),worked?startingMass:'?',p.unknownX];
    const parts=[[pointLabel('b','Bar'),p.barMass,p.length/2],...p.known.map((l,i)=>[pointLabel(i+1,'Load'),l.mass,l.x]),adjustable];
    rows.push(componentTable('Fulcrum p = '+p.pivot+' m',['Center','kg','x (m)','d (m)'],parts.map(([label,m,x])=>[label,m,x,Math.abs(x-p.pivot)])));
    fields=[{key:'x',label:'Trial mass',unit:'kg',min:0,max:40,step:1,initial:startingMass}];
  }
  rows.push(formulaBox(p));
  $('dataTable').replaceChildren(...rows);
}
const prompts={
  mass:'Choose the load mass that balances the bar.',
  plateX:'Choose the horizontal support position that balances this uniform plate.',
  plateXY:'Place the support at the balance point. Choose both x and y.'
};
function load(id){
  stop();trial='setup';pointers.clear();pinched=false;gesture=null;
  problem=problems.find(p=>String(p.id)===String(id))||problems[0];
  describe();
  values={};
  for(const f of fields){
    const candidate=saved.values[problem.id]?.[f.key];
    values[f.key]=valid(candidate,f)?candidate:snapped(f.initial,f);
  }
  const order=problems.indexOf(problem);
  $('problemSelect').value=problem.id;$('problemTag').textContent=`${setTitle} · ${itemName(problem)}`;
  $('problemTitle').textContent=problem.title;$('problemText').textContent=problem.prompt||prompts[problem.type];
  $('backButton').disabled=order===0;$('nextButton').disabled=order===problems.length-1;
  buildControls();
  setView(preferred3D);sim=makeModel();
  feedback('Choose your prediction, then test it.');save();draw();
}
function itemName(p){
  const role={example:'Example',warmup:'Warm-up',practice:'Problem'}[p.role]||'Problem';
  return role+' '+p.tag;
}
for(const [section,title] of [['lever','Lever balance'],['x','Horizontal center'],['xy','Two-coordinate center']]){
  const group=document.createElement('optgroup');group.label=title;
  for(const p of problems.filter(item=>item.section===section)){
    const option=document.createElement('option');option.value=p.id;option.textContent=itemName(p)+' · '+p.title;group.append(option);
  }
  if(group.children.length)$('problemSelect').append(group);
}
load(saved.current);
if(shareMessage)feedback(shareMessage);
