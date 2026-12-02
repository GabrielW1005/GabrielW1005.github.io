import * as P from './physics.js';
import {createRenderer} from './render.js';

const $=id=>document.getElementById(id);
const response=await fetch('./problems.json?v=20261202-1');
if(!response.ok)throw Error('The homework data could not be loaded.');
const data=await response.json();
const problems=Array.isArray(data)?data:data.problems;
const canvas=$('canvas');
const renderer=createRenderer(canvas);
const storageKey='homework-3-balance-v1';
const blank=()=>({lab:'homework-3-balance',version:1,current:problems[0].id,values:{},solved:[]});
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const format=n=>Number(n.toFixed(6)).toString();
const presets={perspective:[.58,.66],front:[0,.18],side:[Math.PI/2,.18],overhead:[0,1.45]};

function restore(raw){
  if(!raw||raw.lab!=='homework-3-balance'||raw.version!==1||typeof raw.values!=='object'||!raw.values||!Array.isArray(raw.solved))throw Error('Invalid backup');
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
let saved=blank();
try{saved=restore(JSON.parse(localStorage.getItem(storageKey)));}catch{}
if(location.hash.startsWith('#progress=')){
  try{saved=restore(JSON.parse(atob(location.hash.slice(10))));}catch{}
  // Consume the link once, so later reloads read the learner's new work.
  history.replaceState(null,'',location.pathname+location.search);
}
let problem,values={},fields=[],sim,view3d=false,trial='setup',frame=0,lastTime=null;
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
    view3d,zoom:Number($('zoom').value),showGrid:$('showGrid').checked,showForces:$('showForces').checked,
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
  $('viewToggle').setAttribute('aria-label',view3d?'Place support in top view':'Inspect plate in 3D');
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
  if(problem.type==='plateXY')setView(true);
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
  if(view3d){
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
$('problemSelect').addEventListener('change',()=>load(Number($('problemSelect').value)));
$('backButton').addEventListener('click',()=>go(-1));
$('nextButton').addEventListener('click',()=>go(1));
function go(delta){
  const target=problems[problems.indexOf(problem)+delta];if(target)load(target.id);
}
$('viewToggle').addEventListener('click',()=>{
  // The top view shows support coordinates in the level starting plane.
  if(view3d&&trial!=='setup')reset();
  setView(!view3d);draw();
});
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
  save();const url=new URL(location.href);url.hash='progress='+btoa(JSON.stringify(saved));
  $('progressText').value=url.href;$('saveMessage').textContent='';$('saveDialog').showModal();
});
$('copyLinkButton').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('progressText').value);$('saveMessage').textContent='Link copied.';}
  catch{$('progressText').select();$('saveMessage').textContent='Copy the selected link.';}
});
$('downloadButton').addEventListener('click',()=>{
  save();const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(saved)],{type:'application/json'}));a.download='homework-3-balance-progress.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$('loadButton').addEventListener('click',()=>$('loadFile').click());
$('loadFile').addEventListener('change',async e=>{
  const input=e.currentTarget,file=input.files[0];if(!file)return;
  try{
    saved=restore(JSON.parse(await file.text()));load(saved.current);
    $('saveDialog').close();feedback('Progress restored.');
  }catch{$('saveMessage').textContent='Choose a Homework 3 Balance Lab backup.';}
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
  const loads=problem.known.map(load=>({...load}));
  if(problem.type==='mass')loads.push({x:problem.unknownX,mass:values.x});
  if(problem.type==='loadPosition')loads.push({x:values.x,mass:problem.unknownMass});
  const pivot=problem.type==='beamPivot'?values.x:problem.pivot;
  return P.createBeam({length:problem.length,barMass:problem.barMass,pivot,loads});
}
function describe(){
  const p=problem,plate=p.type==='plateX'||p.type==='plateXY';
  $('stageBadge').textContent=plate?(p.type==='plateXY'?'HORIZONTAL PLATE':'UPRIGHT PLATE'):'BALANCE BEAM';
  $('modelNote').textContent=plate?(p.type==='plateXY'?'Uniform flat plate on a point support.':'Uniform upright plate on a pivot.'):'Uniform bar with attached loads.';
  const rows=[];
  if(plate){
    rows.push(row('Grid','1 square = 1 unit'));
    const b=plateRects()[0];
    const xMax=Math.max(...p.polygon.map(q=>q[0]));
    const yMax=Math.max(...p.polygon.map(q=>q[1]));
    fields=[{key:'x',label:'Support x',unit:'grid units',min:0,max:xMax,step:1,initial:b.x+1}];
    if(p.type==='plateXY')fields.push({key:'y',label:'Support y',unit:'grid units',min:0,max:yMax,step:1,initial:b.y+1});
  }else{
    rows.push(row('Bar',`${p.length} m long · ${p.barMass} kg`));
    if(p.type!=='beamPivot')rows.push(row('Fulcrum',`x = ${p.pivot} m`));
    for(const l of p.known)rows.push(row('Attached load',`${l.mass} kg at x = ${l.x} m`));
    if(p.type==='mass'){
      rows.push(row('Adjustable mass',`at x = ${p.unknownX} m`));
      fields=[{key:'x',label:'Unknown mass',unit:'kg',min:0,max:Math.max(40,2*p.barMass,...p.known.map(l=>2*l.mass)),step:1,initial:1}];
    }else{
      if(p.type==='loadPosition')rows.push(row('Movable load',`${p.unknownMass} kg`));
      const label=p.type==='loadPosition'?'Load position x':'Fulcrum position x';
      fields=[{key:'x',label,unit:'m',min:0,max:p.length,step:1,initial:1}];
    }
  }
  $('dataTable').replaceChildren(...rows);
}
const prompts={
  mass:'Find the mass that balances the beam. Include the bar’s own weight at its midpoint.',
  loadPosition:'Where should the movable load go to balance the beam? Measure x from the left end.',
  beamPivot:'Place the fulcrum so the beam balances with both loads attached. Measure x from the left end.',
  plateX:'Find the horizontal center of mass of the upright plate. Place the support along the bottom edge, then release it.',
  plateXY:'Find the x and y coordinates of the balance point. Place the support under the plate, then test it in 3D.'
};
function load(id){
  stop();trial='setup';pointers.clear();pinched=false;gesture=null;
  problem=problems.find(p=>p.id===id)||problems[0];
  describe();
  values={};
  for(const f of fields){
    const candidate=saved.values[problem.id]?.[f.key];
    values[f.key]=valid(candidate,f)?candidate:snapped(f.initial,f);
  }
  const order=problems.indexOf(problem);
  $('problemSelect').value=problem.id;$('problemTag').textContent=`PRACTICE · ${order+1} OF ${problems.length}`;
  $('problemTitle').textContent=problem.title;$('problemText').textContent=problem.prompt||prompts[problem.type];
  $('backButton').disabled=order===0;$('nextButton').disabled=order===problems.length-1;
  buildControls();
  [yaw,pitch]=presets.perspective;$('cameraPresets').value='perspective';$('zoom').value=1;
  setView(problem.type==='plateXY');sim=makeModel();
  feedback('Choose your prediction, then test it.');save();draw();
}
for(const [i,p] of problems.entries()){
  const option=document.createElement('option');option.value=p.id;option.textContent=`${i+1}. ${p.title}`;$('problemSelect').append(option);
}
load(saved.current);
