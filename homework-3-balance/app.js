import * as P from './physics.js?v=20261203-parts1';
import {createRenderer} from './render.js?v=20261203-pan1';

const $=id=>document.getElementById(id);
const response=await fetch('./parts.json?v=20261203-parts1');
if(!response.ok)throw Error('The worksheet data could not be loaded.');
const sets=await response.json();
// Keep the printed worksheet IDs for PDF links and existing student progress.
const problems=[];
for(const [worksheet,items] of Object.entries(sets)){
  for(const item of items){
    problems.push({...item,id:problems.length+1,worksheet,worksheetId:item.id});
  }
}
const canvas=$('canvas');
const renderer=createRenderer(canvas);
const activityKey='balance-lab-current-activity-v5';
const worksheetKey=name=>'balance-lab-parts-v4-'+name;
let storageWritable=true;
const worksheetFiles={part1:'part-1.pdf',part2:'part-2.pdf'};
function blankWorksheet(name){
  return {lab:'balance-lab',version:4,set:name,current:sets[name][0].id,values:{},solved:[]};
}
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const format=n=>Number(n.toFixed(6)).toString();
const presets={perspective:[.58,.66],front:[0,.18],side:[Math.PI/2,.18],overhead:[0,1.45]};

function previousHomework(raw){
  if(!raw||raw.lab!=='homework-3-balance'||![1,2].includes(raw.version))return false;
  const isProblem=id=>Number.isInteger(id)&&id>=1&&id<=6;
  if(!isProblem(raw.current)||!Array.isArray(raw.solved)||!raw.solved.every(isProblem))return false;
  if(!raw.values||typeof raw.values!=='object'||Array.isArray(raw.values))return false;
  return Object.entries(raw.values).every(([id,v])=>/^[1-6]$/.test(id)&&v&&Number.isFinite(v.x)&&(v.y===undefined||Number.isFinite(v.y)));
}
function archivedUrl(raw){
  const oldParts=raw&&raw.lab==='balance-lab'&&raw.version===3&&['classwork','homework'].includes(raw.set)
    &&Number.isInteger(raw.current)&&raw.current>=1&&raw.current<=9
    &&Array.isArray(raw.solved)&&raw.solved.every(n=>Number.isInteger(n)&&n>=1&&n<=9)
    &&raw.values&&typeof raw.values==='object'&&!Array.isArray(raw.values)
    &&Object.entries(raw.values).every(([id,v])=>/^[1-9]$/.test(id)&&v&&Number.isFinite(v.x)&&(v.y===undefined||Number.isFinite(v.y)));
  if(!oldParts&&!previousHomework(raw))return null;
  const url=new URL(oldParts?'./edition-20261203/':'./previous/',location.href);
  if(oldParts)url.searchParams.set('set',raw.set);
  url.hash='progress='+btoa(JSON.stringify(raw));return url.href;
}
function restoreWorksheet(raw,name){
  if(!raw||raw.lab!=='balance-lab'||raw.version!==4||raw.set!==name||!Object.hasOwn(sets,name)
    ||!raw.values||typeof raw.values!=='object'||Array.isArray(raw.values)||!Array.isArray(raw.solved)){
    throw Error('Unrecognized worksheet progress.');
  }
  const clean=blankWorksheet(name);
  for(const item of sets[name]){
    if(item.id===raw.current)clean.current=item.id;
    if(raw.solved.includes(item.id))clean.solved.push(item.id);
    const input=raw.values[item.id];
    if(input&&Number.isFinite(input.x)){
      clean.values[item.id]={x:input.x,placed:input.placed===true};
      if(Number.isFinite(input.y))clean.values[item.id].y=input.y;
    }
  }
  return clean;
}
function readWorksheet(name){
  if(!storageWritable)return null;
  try{return restoreWorksheet(JSON.parse(localStorage.getItem(worksheetKey(name))),name);}
  catch{return null;}
}
function worksheetActivity(sheet){
  return problems.find(p=>p.worksheet===sheet.set&&p.worksheetId===sheet.current).id;
}
function appUrl(){
  const url=new URL(location.href);
  url.searchParams.delete('set');url.hash='';
  return url;
}
function progressUrl(progress){
  const url=appUrl();
  url.hash='progress='+btoa(JSON.stringify(progress));return url.href;
}

const requestedSet=new URL(location.href).searchParams.get('set');
const worksheetAlias={part1:'part1',classwork:'part1',part2:'part2',homework:'part2'};
const requestedWorksheet=Object.hasOwn(worksheetAlias,requestedSet)?worksheetAlias[requestedSet]:null;
const worksheets={};
let firstStored;
for(const name of Object.keys(sets)){
  const previous=readWorksheet(name);
  worksheets[name]=previous||blankWorksheet(name);
  if(previous&&!firstStored)firstStored=previous;
}
let lastActivity;
try{lastActivity=problems.find(p=>p.id===Number(localStorage.getItem(activityKey)));}catch{}
const initialWorksheet=worksheets[requestedWorksheet]||firstStored||worksheets.part1;
const saved={lab:'balance-lab',version:5,
  current:!requestedWorksheet&&lastActivity?lastActivity.id:worksheetActivity(initialWorksheet),worksheets};
function restoreProgress(raw){
  let imported={},current;
  if(raw?.lab==='balance-lab'&&raw.version===5&&problems.some(p=>p.id===raw.current)){
    // Validate the entire backup before changing either worksheet.
    for(const name of Object.keys(sets))imported[name]=restoreWorksheet(raw.worksheets?.[name],name);
    current=raw.current;
  }else{
    const sheet=restoreWorksheet(raw,raw?.set);
    imported[sheet.set]=sheet;current=worksheetActivity(sheet);
  }
  Object.assign(worksheets,imported);saved.current=current;
  try{
    for(const [name,sheet] of Object.entries(imported)){
      localStorage.setItem(worksheetKey(name),JSON.stringify(sheet));
    }
  }catch{storageWritable=false;$('saveStatus').textContent='Use Save / share to keep your progress.';}
}
let shareMessage='',archiveRedirect=null;
if(location.hash.startsWith('#progress=')){
  let incoming=null;
  try{incoming=JSON.parse(atob(location.hash.slice(10)));}catch{}
  archiveRedirect=archivedUrl(incoming);
  if(archiveRedirect){
    location.replace(archiveRedirect);
  }else{
    try{
      restoreProgress(incoming);shareMessage='Shared progress restored.';
    }catch{shareMessage='This progress link belongs to a different worksheet edition.';}
    history.replaceState(null,'',appUrl().href);
  }
}else if(requestedWorksheet){
  history.replaceState(null,'',appUrl().href);
}
let problem,values={},fields=[],sim,view3d=false,placed=false,motion='setup',frame=0,lastTime=null;
let preferred3D=false;
let yaw=presets.perspective[0],pitch=presets.perspective[1];
let panX=0,panY=0;
const pointers=new Map();
let gesture=null,pinched=false;
let nativePinchZoom=null;

function markSolved(){
  const completed=worksheets[problem.worksheet].solved;
  if(!completed.includes(problem.worksheetId))completed.push(problem.worksheetId);
}
function save(){
  saved.current=problem.id;
  const sheet=worksheets[problem.worksheet],latest=readWorksheet(problem.worksheet);
  if(latest){
    Object.assign(sheet.values,latest.values);
    sheet.solved=[...new Set([...sheet.solved,...latest.solved])];
  }
  sheet.current=problem.worksheetId;
  sheet.values[sheet.current]={...values,placed};
  try{
    localStorage.setItem(worksheetKey(sheet.set),JSON.stringify(sheet));
    localStorage.setItem(activityKey,String(problem.id));
  }catch{storageWritable=false;$('saveStatus').textContent='Use Save / share to keep your progress.';}
  const completed=Object.values(worksheets).reduce((total,w)=>total+w.solved.length,0);
  $('progressCount').textContent=`${completed} / ${problems.length} complete`;
}
function exportProgress(){
  save();
  for(const name of Object.keys(worksheets)){
    if(name!==problem.worksheet)worksheets[name]=readWorksheet(name)||worksheets[name];
  }
  return saved;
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
    feedback(`Use a value from ${field.min} to ${field.max} in steps of ${field.step}${field.unit?' '+field.unit:''}.`,'error');
    input.focus();
    return null;
  }
  input.removeAttribute('aria-invalid');
  return snapped(n,field);
}
function buildControls(){
  const panel=$('controls'),adjustments=$('adjustments');
  panel.replaceChildren();adjustments.replaceChildren();
  panel.classList.toggle('coordinates',fields.length>1);
  for(const f of fields){
    const wrapper=document.createElement('div'),name=document.createElement('label'),units=document.createElement('small');
    wrapper.className='answer-control';
    name.htmlFor='value-'+f.key;name.append(variable(f.symbol,f.sub));
    if(f.unit){units.textContent=' ('+f.unit+')';name.append(units);}
    const adjustment=document.createElement('div');adjustment.className='adjustment';
    const input=document.createElement('input');input.id=name.htmlFor;input.type='text';input.inputMode='decimal';input.autocomplete='off';input.value=values[f.key];
    function button(sign){
      const b=document.createElement('button');b.type='button';b.textContent=sign<0?'−':'+';
      b.setAttribute('aria-label',(sign<0?'Decrease ':'Increase ')+f.label.toLowerCase());
      b.addEventListener('click',()=>updateValues({[f.key]:snapped(values[f.key]+sign*f.step,f)}));
      return b;
    }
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
    wrapper.append(name,input);panel.append(wrapper);
    adjustment.append(variable(f.symbol,f.sub),button(-1),range,button(1));
    adjustments.append(adjustment);
  }
}
function stop(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;lastTime=null;
}
function draw(){
  if(!sim)return;
  const drawing=renderer.draw(problem,values,sim,{
    placed,released:motion!=='setup',massMax:problem.type==='mass'?fields[0].max:undefined,view3d,zoom:Number($('zoom').value),showGrid:$('showGrid').checked,showForces:$('showForces').checked,
    yaw,pitch,panX,panY,opacity:Number($('plateOpacity').value)
  });
  // The value controls already show the student's guess. Read out measured
  // motion only after release, so model geometry stays uncluttered.
  $('readout').textContent=motion==='setup'?'':drawing.readout;
  $('pauseButton').hidden=problem.type!=='orbit'||motion==='setup';
  $('pauseButton').textContent=motion==='paused'?'Resume orbit':'Pause orbit';
}
function setView(use3D){
  view3d=problem.type==='plateXY'&&use3D;
  $('cameraControls').hidden=!view3d;
  $('viewToggle').hidden=problem.type!=='plateXY';
  $('viewToggle').textContent=view3d?'Top view':'3D view';
  $('viewToggle').setAttribute('aria-label',view3d?'Switch to top view':'Switch to 3D view');
}
function updateValues(change){
  placed=true;
  Object.assign(values,change);
  for(const f of fields){
    if(!(f.key in change))continue;
    const input=$('value-'+f.key);
    input.value=format(values[f.key]);input.removeAttribute('aria-invalid');
    $('range-'+f.key).value=values[f.key];
  }
  stop();motion='setup';
  sim=makeModel();feedback('Ready to test your prediction.');save();draw();
}
function reset(){
  stop();motion='setup';sim=makeModel();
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
  if(problem.type==='orbit'){
    const expected=P.barycenter(sim).pos[0],match=Math.abs(expected-values.x)<1e-8;
    if(match)markSolved();
    feedback(match?'Your point matches the barycenter.':'Your point misses the barycenter.',match?'correct':'retry');
    motion='orbiting';save();draw();frame=requestAnimationFrame(step);return;
  }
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
    motion='balanced';
    markSolved();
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
  feedback(direction,'retry');motion='moving';draw();frame=requestAnimationFrame(step);
}
function step(time){
  frame=0;
  if(motion!=='moving'&&motion!=='orbiting')return;
  const dt=lastTime===null?0:Math.min(.04,(time-lastTime)/1000);lastTime=time;
  if(motion==='orbiting'){
    P.stepOrbit(sim,dt*sim.period/16);draw();frame=requestAnimationFrame(step);return;
  }
  if(dt>0){
    if(problem.type==='plateXY')P.stepPlate(sim,dt);
    else if(problem.type==='plateX')P.stepLamina(sim,dt);
    else P.stepBeam(sim,dt);
  }
  const tilt=problem.type==='plateXY'?Math.acos(clamp(P.rotateVector(sim.q,[0,0,1])[2],-1,1)):Math.abs(sim.angle);
  if(tilt>=Math.PI/3||sim.time>=12)motion='stopped';
  draw();
  if(motion==='moving')frame=requestAnimationFrame(step);
}

function position(e){
  const box=canvas.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top};
}
function touchPair(){
  const [a,b]=pointers.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};
}
function beginGesture(){
  gesture=null;
  if(pointers.size>=2){
    pinched=true;
    nativePinchZoom=null;
    gesture={...touchPair(),panX,panY,zoom:Number($('zoom').value)};
  }else if(pointers.size===0){
    pinched=false;
  }else if(!pinched){
    const [pos]=pointers.values();
    const hit=renderer.hitTarget(pos.x,pos.y);
    const grabbing=hit==='support'&&motion==='setup';
    const action=grabbing?'support':hit==='plate'&&view3d?'rotate':'pan';
    gesture={...pos,action,moved:false,panX,panY,yaw,pitch};
    if(grabbing){
      // Keep the original grip point when a student grabs the base of a triangle.
      const point=renderer.screenToSupport(pos.x,pos.y);
      gesture.offset=Object.fromEntries(fields.map(f=>[f.key,values[f.key]-point[f.key]]));
    }
  }
}
function place(pos,offset){
  if(problem.type==='mass'||view3d||motion!=='setup')return;
  const point=renderer.screenToSupport(pos.x,pos.y);
  if(!point)return;
  const next={};
  for(const f of fields){
    const coord=point[f.key]+(offset?.[f.key]??0);
    if(!Number.isFinite(coord))return;
    if(!offset&&(coord<f.min-.5*f.step||coord>f.max+.5*f.step))return;
    next[f.key]=snapped(coord,f);
  }
  if(!placed||fields.some(f=>next[f.key]!==values[f.key]))updateValues(next);
}
function moveSingle(pos){
  const dx=pos.x-gesture.x,dy=pos.y-gesture.y;
  if(!gesture.moved&&Math.hypot(dx,dy)<6)return;
  gesture.moved=true;
  if(gesture.action==='support'){
    place(pos,gesture.offset);
    return;
  }
  if(gesture.action==='rotate'){
    yaw=gesture.yaw-dx*.008;pitch=clamp(gesture.pitch+dy*.007,.1,1.45);
    $('cameraPresets').value='perspective';
  }else{
    panX=gesture.panX+dx;panY=gesture.panY+dy;
  }
  draw();
}
canvas.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  e.preventDefault();
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,position(e));
  beginGesture();
});
canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  e.preventDefault();
  const pos=position(e);
  pointers.set(e.pointerId,pos);
  if(pointers.size>=2){
    const pair=touchPair();
    panX=gesture.panX+pair.x-gesture.x;
    panY=gesture.panY+pair.y-gesture.y;
    if(gesture.distance>0)setZoom(gesture.zoom*pair.distance/gesture.distance);
    else{gesture.distance=pair.distance;draw();}
  }else if(!pinched){
    moveSingle(pos);
  }
});
function endGesture(e){
  if(!pointers.has(e.pointerId))return;
  if(e.type==='pointerup'&&pointers.size===1&&!pinched){
    const pos=position(e);
    moveSingle(pos);
    if(!gesture.moved&&gesture.action==='pan')place(pos);
  }
  pointers.delete(e.pointerId);
  beginGesture();
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,endGesture);

canvas.addEventListener('wheel',event=>{
  const mode=event.deltaMode;
  if(!event.deltaY)return;
  event.preventDefault();
  if(pointers.size>=2||nativePinchZoom!==null)return;
  // Line and page wheels report different units than precision touchpads.
  const unit=mode===1?16:mode===2?canvas.getBoundingClientRect().height:1;
  const pixels=event.deltaY*unit;
  const speed=event.ctrlKey ? 0.01 : 0.002;
  setZoom(Number($('zoom').value)*Math.exp(-pixels*speed));
},{passive:false});

// Safari on macOS can report a trackpad pinch as a gesture instead of a wheel.
canvas.addEventListener('gesturestart',event=>{
  event.preventDefault();
  nativePinchZoom=pointers.size<2?Number($('zoom').value):null;
  if(pointers.size)pinched=true;
},{passive:false});
canvas.addEventListener('gesturechange',event=>{
  event.preventDefault();
  if(nativePinchZoom!==null&&event.scale>0)setZoom(nativePinchZoom*event.scale);
},{passive:false});
canvas.addEventListener('gestureend',event=>{
  event.preventDefault();
  nativePinchZoom=null;
},{passive:false});

function showDetails(open){
  $('detailsToggle').setAttribute('aria-expanded',String(open));
  $('problemDetails').hidden=!open;
}
$('detailsToggle').addEventListener('click',()=>showDetails($('problemDetails').hidden));
const panKeys=new Map([
  ['arrowleft',[1,0]],['a',[1,0]],['arrowright',[-1,0]],['d',[-1,0]],
  ['arrowup',[0,1]],['w',[0,1]],['arrowdown',[0,-1]],['s',[0,-1]]
]);
document.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]'))return;
  if(event.key==='Escape'&&!$('problemDetails').hidden){
    showDetails(false);$('detailsToggle').focus();return;
  }
  if(event.defaultPrevented||event.isComposing||event.ctrlKey||event.altKey||event.metaKey)return;
  const direction=panKeys.get(event.key.toLowerCase());
  if(!direction||event.target.isContentEditable||event.target.closest?.('input,textarea,select,summary,details[open],#problemDetails'))return;
  event.preventDefault();
  // Keys move the viewpoint; dragging pulls the graph with the pointer.
  const step=event.shiftKey?100:40;
  panX+=direction[0]*step;panY+=direction[1]*step;
  draw();
});
$('testButton').addEventListener('click',test);
$('resetButton').addEventListener('click',reset);
$('pauseButton').addEventListener('click',()=>{
  if(problem.type!=='orbit')return;
  if(motion==='orbiting'){stop();motion='paused';}
  else if(motion==='paused'){motion='orbiting';frame=requestAnimationFrame(step);}
  draw();
});
$('problemSelect').addEventListener('change',()=>load($('problemSelect').value));
$('backButton').addEventListener('click',()=>go(-1));
$('nextButton').addEventListener('click',()=>go(1));
function go(delta){
  const index=(problems.indexOf(problem)+delta+problems.length)%problems.length;
  load(problems[index].id);
}
$('viewToggle').addEventListener('click',()=>{
  preferred3D=!view3d;setView(preferred3D);draw();
});
function setZoom(value){
  const slider=$('zoom');
  slider.value=clamp(value,Number(slider.min),Number(slider.max));
  draw();
}
$('zoomOut').addEventListener('click',()=>setZoom(Number($('zoom').value)-.15));
$('zoomIn').addEventListener('click',()=>setZoom(Number($('zoom').value)+.15));
$('cameraPresets').addEventListener('change',()=>{[yaw,pitch]=presets[$('cameraPresets').value];draw();});
$('recenterButton').addEventListener('click',()=>{panX=0;panY=0;draw();});
$('cameraReset').addEventListener('click',()=>{[yaw,pitch]=presets.perspective;panX=0;panY=0;$('cameraPresets').value='perspective';$('zoom').value=1;draw();});
for(const id of ['plateOpacity','showGrid','showForces','zoom'])$(id).addEventListener('input',draw);
$('fullscreenButton').addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{feedback('Use the full-screen command in your browser.');}
});
document.addEventListener('fullscreenchange',()=>{$('fullscreenButton').textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
$('shareButton').addEventListener('click',()=>{
  $('progressText').value=progressUrl(exportProgress());$('saveMessage').textContent='';$('saveDialog').showModal();
});
$('copyLinkButton').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('progressText').value);$('saveMessage').textContent='Link copied.';}
  catch{$('progressText').select();$('saveMessage').textContent='Copy the selected link.';}
});
$('downloadButton').addEventListener('click',()=>{
  const backup=exportProgress(),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(backup)],{type:'application/json'}));a.download='balance-lab-progress.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$('loadButton').addEventListener('click',()=>$('loadFile').click());
$('loadFile').addEventListener('change',async e=>{
  const input=e.currentTarget,file=input.files[0];if(!file)return;
  try{
    const backup=JSON.parse(await file.text());
    const archive=archivedUrl(backup);
    if(archive){save();location.assign(archive);return;}
    restoreProgress(backup);load(saved.current);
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
  if(problem.type==='orbit')return P.createWorksheetOrbit(problem.bodies);
  if(problem.type==='plateX')return P.createLamina({rects:plateRects(),pivot:{x:values.x,y:0}});
  if(problem.type==='plateXY')return P.createPlate({rects:plateRects(),support:{x:values.x,y:values.y}});
  const loads=[...problem.known,{x:problem.unknownX,mass:values.x}];
  return P.createBeam({length:problem.length,barMass:problem.barMass,barHeight:problem.barHeight,pivot:problem.pivot,loads});
}
function variable(symbol,index){
  const label=document.createElement('span'),sub=document.createElement('sub');
  label.className='variable';sub.textContent=String(index);label.append(symbol,sub);
  return label;
}
function given(symbol,index,value){
  const span=document.createElement('span');
  span.append(variable(symbol,index),' = '+value);return span;
}
function componentTable(caption,headings,rows){
  const table=document.createElement('table');
  table.className='component-table';
  if(caption){const title=table.createCaption();title.textContent=caption;}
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
    const indices=(p.type==='orbit'?p.bodies:p.rects).map((_,i)=>i+1);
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
function components(p){
  if(p.type==='orbit')return p.bodies.map(b=>({name:b.name,mass:b.mass,x:b.x,y:0}));
  return p.rects.map(([x,y,w,h],i)=>({name:String(i+1),mass:w*h,x:x+w/2,y:y+h/2}));
}
function formulaBox(p){
  const box=document.createElement('div');box.className='formula-only';
  box.append(symbolicFormulas(p));
  if(p.role!=='example')return box;

  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Show calculation';details.className='example-calculation';details.append(summary);
  details.addEventListener('toggle',()=>{summary.textContent=details.open?'Hide calculation':'Show calculation';});
  const result={};
  function line(...content){const el=document.createElement('div');el.append(...content);details.append(el);}
  if(p.type==='mass'){
    const known=p.known[0],knownArm=Math.abs(known.x-p.pivot),barArm=p.length/2-p.pivot,loadArm=p.unknownX-p.pivot;
    result.x=workedBeamMass(p);
    line(`${known.mass} × ${knownArm} = ${p.barMass} × ${format(barArm)} + `,variable('m',2),` × ${loadArm}`);
    line(variable('m',2),` = (${known.mass*knownArm} − ${format(p.barMass*barArm)}) ÷ ${loadArm} = ${format(result.x)} kg`);
  }else{
    const parts=components(p),total=parts.reduce((s,t)=>s+t.mass,0);
    for(const axis of p.type==='plateXY'?['x','y']:['x']){
      const terms=parts.map(t=>t.mass+' × '+format(t[axis]));
      result[axis]=parts.reduce((s,t)=>s+t.mass*t[axis],0)/total;
      line(variable(axis,'c'),` = (${terms.join(' + ')}) ÷ ${total} = ${format(result[axis])}`);
    }
  }
  const use=document.createElement('button');use.type='button';use.className='example-test';use.textContent='Test this result';
  use.addEventListener('click',()=>{updateValues(result);test();});details.append(use);
  box.append(details);return box;
}
function describe(){
  const p=problem,xy=p.type==='plateXY',orbit=p.type==='orbit',beam=p.type==='mass';
  $('stageBadge').textContent=beam?'LEVER':orbit?'BARYCENTER':xy?'HORIZONTAL PLATE':'UPRIGHT PLATE';
  $('modelNote').textContent=orbit&&p.role==='example'?'The barycenter is the point both bodies orbit.':'';
  $('testButton').textContent=orbit?'Test orbit':'Test balance';
  const rows=[];
  if(beam){
    const fixed=p.known[0],pivot=p.pivot;
    rows.push(componentTable('Fulcrum at x = '+pivot+' m',['','Mass (kg)','Position (m)','Distance (m)'],[
      ['Load 1',given('m',1,fixed.mass),given('x',1,fixed.x),given('d',1,Math.abs(fixed.x-pivot))],
      ['Bar',given('m','b',p.barMass),given('x','b',p.length/2),given('d','b',Math.abs(p.length/2-pivot))],
      ['Load 2',given('m',2,'?'),given('x',2,p.unknownX),given('d',2,Math.abs(p.unknownX-pivot))]
    ]));
    fields=[{key:'x',symbol:'m',sub:2,label:'unknown mass',unit:'kg',min:0,max:40,step:1,initial:p.role==='example'?workedBeamMass(p):4}];
  }else{
    const parts=components(p);
    const entries=parts.map((t,i)=>{
      const n=i+1,entry=[t.name,given('m',n,t.mass),given('x',n,format(t.x))];
      if(xy)entry.push(given('y',n,format(t.y)));return entry;
    });
    const headings=[orbit?'Body':'Piece','Mass'+(orbit?'':' (kg)'),'x'];
    if(xy)headings.push('y');
    rows.push(componentTable('',headings,entries));
    let minX,maxX,startX,startY=0,maxY=0;
    if(orbit){
      minX=Math.min(0,...parts.map(t=>t.x));maxX=Math.max(...parts.map(t=>t.x));startX=minX;
    }else{
      const base=p.rects.find(r=>r[1]===0);
      minX=Math.min(...p.polygon.map(q=>q[0]));maxX=Math.max(...p.polygon.map(q=>q[0]));startX=base[0];
      maxY=Math.max(...p.polygon.map(q=>q[1]));startY=base[1];
    }
    fields=[{key:'x',symbol:'x',sub:'c',label:'predicted x',unit:'',min:minX,max:maxX,step:1,initial:startX}];
    if(xy)fields.push({key:'y',symbol:'y',sub:'c',label:'predicted y',unit:'',min:0,max:maxY,step:1,initial:startY});
  }
  rows.push(formulaBox(p));$('dataTable').replaceChildren(...rows);
}
function load(id){
  stop();motion='setup';pointers.clear();pinched=false;gesture=null;nativePinchZoom=null;
  panX=0;panY=0;
  problem=problems.find(p=>String(p.id)===String(id))||problems[0];
  showDetails(false);
  describe();
  const sheet=readWorksheet(problem.worksheet)||worksheets[problem.worksheet];
  worksheets[problem.worksheet]=sheet;
  const last=sheet.values[problem.worksheetId];values={};placed=problem.type==='mass'||last?.placed===true;
  for(const f of fields){
    const candidate=last?.[f.key];
    values[f.key]=valid(candidate,f)?candidate:snapped(f.initial,f);
  }
  $('problemSelect').value=problem.id;
  $('worksheetLink').href=worksheetFiles[problem.worksheet]+'?v=20261203-parts1';
  const item=problem.role==='example'?'Example':problem.tag+'.';
  $('problemTitle').textContent=item+' '+problem.title;
  const question=$('problemText');question.replaceChildren();
  question.append(problem.role==='example'?'Find ':'Plug in the numbers. Find ',problem.type==='mass'?variable('m',2):variable('x','c'));
  if(problem.type==='plateXY')question.append(' and ',variable('y','c'));question.append('.');
  buildControls();setView(preferred3D);sim=makeModel();feedback('');save();draw();
}
for(const [section,title] of [['lever','Lever balance'],['x','Horizontal center of mass'],['bary','Barycenter'],['xy','Center of mass in x and y']]){
  const group=document.createElement('optgroup');group.label=title;
  for(const p of problems.filter(item=>item.section===section)){
    const prefix=p.role==='example'?'Example':p.tag+'.';
    const option=document.createElement('option');option.value=p.id;option.textContent=prefix+' '+p.title;group.append(option);
  }
  if(group.children.length)$('problemSelect').append(group);
}
if(!archiveRedirect){
  load(saved.current);
  if(shareMessage)feedback(shareMessage);
}
