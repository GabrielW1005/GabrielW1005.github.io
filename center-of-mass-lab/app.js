import * as P from './physics.js';
import {createCamera,pyramidFaces} from './camera.js?v=20261201-5';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const problems = await (await fetch('./problems.json?v=20261201-5')).json();
problems.push(
  {id:'earthmoon',type:'orbit',title:'Earth and Moon',m1:5.9722e24,m2:7.346e22,separation:384400000,G:6.67430e-11,labels:['Earth','Moon'],unit:'km',real:true},
  {id:'sunearth',type:'orbit',title:'Sun and Earth',m1:1.9884e30,m2:5.9722e24,separation:149598000000,G:6.67430e-11,labels:['Sun','Earth'],unit:'km',real:true}
);
const KEY='center-of-mass-lab-v1';
let saved={version:1,current:1,values:{},attempts:[],solved:[]};
try { const raw=JSON.parse(localStorage.getItem(KEY)); if(validSave(raw))saved=raw; }catch{}
let shared=false;
try {if(location.hash.startsWith('#progress=')){const raw=JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(10)))));if(validSave(raw)){saved=raw;shared=true;}}}catch{}
function migrateProgress(){
  const revision=saved.curriculumRevision||1;
  if(revision>=4)return;
  const changed=revision<2?[3,5,6,7]:revision<3?[3,6,7]:[3];
  for(const id of changed)delete saved.values[id];
  saved.solved=saved.solved.filter(id=>!changed.includes(id));
  saved.attempts=saved.attempts.filter(attempt=>!changed.includes(attempt.id));
  saved.curriculumRevision=4;
}
migrateProgress();
function validSave(s){return s&&s.version===1&&s.values&&typeof s.values==='object'&&Array.isArray(s.attempts)&&Array.isArray(s.solved);}
let current, values={}, sim=null, running=false, checked=false, trail=[], elapsed=0, view3d=true;
let W=800,H=600,DPR=1, transform=null, drag=null, last=0;
const cameraView={yaw:.58,pitch:.66};
const pointers=new Map();let gesture=null,pinched=false;
const colors=['#6ee7d0','#93b8ff','#f2c57c'];
const fmt=(v,d=2)=>Math.abs(v)<1e-9?'0':Number(v.toFixed(d)).toLocaleString('en-US');
const rects=p=>p.rects.map(([x,y,w,h])=>({x,y,w,h}));
const center=p=>P.composite(rects(p));
const isOrbit=()=>current.type==='orbit';
const isXY=()=>current.type==='xy';
const solutionX=p=>p.type==='orbit' ? p.separation*p.m2/(p.m1+p.m2)/(p.real?1000:1):p.answer;
const maxX=p=>p.polygon?Math.max(...p.polygon.map(v=>v[0])):p.length;
const maxY=p=>p.polygon?Math.max(...p.polygon.map(v=>v[1])):1;

for(const p of problems){const o=document.createElement('option');o.value=p.id;o.textContent=`${p.real?'Explore':`Worksheet ${p.id}`} · ${p.title}`;$('problemSelect').append(o);}
function storeProgress(){saved.current=current.id;saved.values[current.id]={...values};try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}updateProgress();}
function updateProgress(){const n=saved.solved.filter(x=>typeof x==='number').length;const el=$('progressCount');if(el)el.textContent=`${n} / 9 complete`;}
function row(label,value){return `<div class="datum"><span>${label}</span><strong>${value}</strong></div>`;}
function input(key,label,min,max,step,value,unit){return `<label class="answer-control" for="value-${key}"><span>${label} <small>${unit}</small></span><div class="number-stepper"><button type="button" data-step="-${step}" data-key="${key}" aria-label="Decrease ${label}">−</button><input id="value-${key}" data-key="${key}" type="text" inputmode="decimal" autocomplete="off" value="${value}" aria-label="${label}" data-min="${min}" data-max="${max}" data-step-size="${step}"><button type="button" data-step="${step}" data-key="${key}" aria-label="Increase ${label}">+</button></div><input type="range" class="value-range" data-key="${key}" aria-label="Adjust ${label}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;}
function parseNumber(s){s=String(s).trim();if(/^[+-]?(\d+(\.\d*)?|\.\d+)\s*\/\s*[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)){let[a,b]=s.split('/').map(Number);return b!==0?a/b:NaN;}return s!==''?Number(s):NaN;}
function loadProblem(id){
  $('pauseButton')?.remove();
  pointers.clear();gesture=null;pinched=false;
  current=problems.find(p=>String(p.id)===String(id))||problems[0];
  const p=current;
  values={...(saved.values[p.id]||{})};
  if(!Number.isFinite(values.x))values.x=p.type==='derive'?p.answer:p.type==='mass'?4:isOrbit()?p.real?(p.id==='earthmoon'?10000:1000):Math.floor(p.separation/2):Math.round(maxX(p)/2);
  if(!Number.isFinite(values.y))values.y=p.polygon?Math.round(maxY(p)/2):0;
  if(isXY()&&!saved.values[p.id]&&!inShape(values.x,values.y)){const [x,y,w,h]=p.rects[0];values.x=x+w/2;values.y=y+h/2;}
  checked=false;running=false;sim=null;trail=[];elapsed=0;
  document.querySelector('.lab-layout').classList.toggle('derive-layout',p.type==='derive');
  $('problemSelect').value=p.id;
  $('problemTag').textContent=p.real?'REAL SYSTEM · IDEAL ORBIT':`WORKSHEET · ${p.id} OF 9`;
  $('problemTitle').textContent=p.title;
  $('stageBadge').textContent=p.type==='mass'?'HEAVY BEAM':isOrbit()?'TWO-BODY ORBIT':isXY()?'HORIZONTAL PLATE':'UPRIGHT PLATE';
  $('hintPanel').hidden=true;$('hintButton').textContent='Show method';$('showAnswer').checked=false;
  $('feedback').textContent='Choose your value, then test it.';$('feedback').className='feedback';
  $('testButton').textContent=isOrbit()?'Test barycenter':p.type==='derive'?'Release plate':'Test balance';
  let text='',data='',controls='';
  if(p.type==='mass'){
    text='Balance the beam by choosing its unknown mass. Include the bar’s weight at its midpoint. Measure x from the left end.';
    data=row('Bar mass',`${p.barMass} kg`)+row('Bar length',`${p.length} m`)+row('Pivot',`x = ${p.pivot} m`)+row('Known load',`${p.known[0].mass} kg at x = ${p.known[0].x} m`)+row('Unknown load',`x = ${p.unknownX} m`);
    controls=input('x','Unknown mass',0,40,1,values.x,'kg');
  }else if(isOrbit()){
    const name=p.labels[0].toLowerCase();
    if(p.real){
      text=`Find the barycenter’s distance from ${p.labels[0]}’s center. Test your prediction and watch both bodies orbit.`;
      data=row(p.labels[0]+' mass',p.m1.toExponential(4)+' kg')+row(p.labels[1]+' mass',p.m2.toExponential(4)+' kg')+row('Separation',fmt(p.separation/1000)+' km');
    }else{
      text=`The ${name} starts at x = 0. Where is the pair’s barycenter? Tap a grid line or enter your predicted x coordinate, then test it.`;
      data=row(p.labels[0],`Mass ${p.m1} at x = 0`)+row(p.labels[1],`Mass ${p.m2} at x = ${p.separation}`);
    }
    const maximum=p.real?(p.id==='earthmoon'?30000:2000):p.separation;
    controls=input('x',p.real?'Distance from '+p.labels[0]:'Predicted x',0,maximum,1,values.x,p.unit)+'<button id="pauseButton" type="button" disabled>Pause orbit</button>';
  }else{
    text=isXY()?'Find the center (x, y). Place the support under the uniform plate and test in 3D. Use top view to drag it on the grid.':'Find x of the center of mass. Move the triangle along the plate’s bottom edge, then test your balance point.';
    if(p.type==='derive')text='Use the three rectangle centers and distances to derive the horizontal center of mass symbolically.';
    data=row('Material','Uniform density + thickness')+row('Grid','1 square = 1 m × 1 m');
    if(p.type==='derive')data='<p>At the balance point</p><p class="equation">m₁gd₁ = m₂gd₂ + m₃gd₃</p><p class="equation">d₁ = x<sub>c</sub> − x₁<br>d₂ = x₂ − x<sub>c</sub><br>d₃ = x₃ − x<sub>c</sub></p>';
    controls=input('x',isXY()?'Support x':'Support x',0,maxX(p),1,values.x,'grid units');
    if(isXY())controls+=input('y','Support y',0,maxY(p),1,values.y,'grid units')+'<button id="viewButton" type="button">Switch to top view</button>';
    if(p.type==='derive')controls='<label for="symbolicSupport">Explore a trial support</label><input id="symbolicSupport" type="range" min="0" max="'+maxX(p)+'" step="0.1" value="'+values.x+'"><button id="deriveDone" type="button">Mark derivation complete</button>';
  }
  $('problemText').textContent=text;$('dataTable').innerHTML=data;$('controls').classList.toggle('coordinates',isXY());$('controls').innerHTML=controls;
  if(p.type==='derive')$('problemText').innerHTML='Solve for <span class="math">x<sub>c</sub></span> in terms of the three masses and their center positions. Match the left tower, base and right tower to the torque terms. Substitute the distances and isolate the balance point.';
  const vb=$('viewButton');if(vb)vb.addEventListener('click',()=>{view3d=!view3d;vb.textContent=view3d?'Switch to top view':'Switch to 3D view';updateCameraControls();draw();});
  const pb=$('pauseButton');if(pb){pb.className='stage-button';$('viewToggle').after(pb);pb.addEventListener('click',()=>{running=!running;pb.textContent=running?'Pause orbit':'Resume orbit';});}
  $('controls').querySelectorAll('input[data-key]').forEach(el=>{
    el.addEventListener(el.type==='range'?'input':'change',()=>setValue(el.dataset.key,el.value,el));
    el.addEventListener('keydown',e=>{if(e.key==='Enter'){el.blur();test();}});
  });
  $('controls').querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>setValue(b.dataset.key,(values[b.dataset.key]+Number(b.dataset.step)).toFixed(4))));
  $('symbolicSupport')?.setAttribute('aria-valuetext',values.x===p.answer?'At the balance point':'Trial support');
  $('symbolicSupport')?.addEventListener('input',e=>setSymbolicSupport(Number(e.target.value)));
  $('deriveDone')?.addEventListener('click',()=>{if(!saved.solved.includes(3))saved.solved.push(3);storeProgress();$('feedback').textContent='Derivation marked complete. Check your algebra against the worked key when ready.';});
  $('speed').closest('label').hidden=!isOrbit();
  if(p.type==='mass')$('modelNote').textContent='Uniform bar + attached point loads. Ideal frictionless pivot; g = 9.81 m/s². Release from rest.';
  else if(isOrbit())$('modelNote').textContent=p.real?'NASA masses and mean separation. Circular two-body model with enlarged body markers.':'Each square is 1 grid unit. Both bodies are drawn to scale.';
  else if(isXY())$('modelNote').textContent='Thin horizontal plate. Ideal point pivot; no slipping or ground collisions. Test stops at 65° tilt.';
  else if(p.type==='derive')$('modelNote').textContent='Uniform plate on an ideal pivot.';
  else $('modelNote').textContent='Upright thin plate on an ideal fixed pivot at its bottom edge. Exact balance is unstable to disturbances. Test stops at 65°.';
  $('hintPanel').innerHTML=method(p);
  if(p.type==='derive')$('feedback').textContent='Write your symbolic derivation on the worksheet. The slider is optional exploration.';
  updateCameraControls();prepare();storeProgress();draw();
}
function updateCameraControls(){const visible=isXY()&&view3d;$('cameraControls').hidden=!visible;$('cameraHint').hidden=!visible;}
function setSymbolicSupport(x){
  values.x=Math.max(0,Math.min(maxX(current),x));
  $('symbolicSupport').value=values.x;
  const balanced=Math.abs(values.x-current.answer)<1e-8;
  $('symbolicSupport').setAttribute('aria-valuetext',balanced?'At the balance point':'Trial support');
  $('feedback').textContent=balanced?'The diagram shows the lever arms at balance.':'Release the plate to test this support, or reset to the balance point.';
  running=false;checked=false;prepare();storeProgress();draw();
}
function setValue(key,raw,source){
  let v=parseNumber(raw),el=$('value-'+key);const lo=Number(el.dataset.min),hi=Number(el.dataset.max);
  if(!Number.isFinite(v)||v<lo||v>hi){$('feedback').textContent=`Enter a number or fraction from ${fmt(lo)} to ${fmt(hi)}.`;if(source)source.setAttribute('aria-invalid','true');return false;}
  values[key]=v;el.value=fmt(v,6).replaceAll(',','');el.removeAttribute('aria-invalid');
  const range=$('controls').querySelector(`input[type="range"][data-key="${key}"]`);if(range)range.value=v;
  checked=false;running=false;trail=[];elapsed=0;$('feedback').textContent='Ready to test your new value.';$('feedback').className='feedback';
  const pb=$('pauseButton');if(pb){pb.disabled=true;pb.textContent='Pause orbit';}
  prepare();storeProgress();draw();return true;
}
function prepare(){
  const p=current;
  if(p.type==='mass')sim=P.createBeam({length:p.length,barMass:p.barMass,pivot:p.pivot,loads:[...p.known,{x:p.unknownX,mass:values.x}]});
  else if(isOrbit())sim=P.createOrbit({m1:p.m1,m2:p.m2,separation:p.separation,G:p.G||1});
  else if(isXY())sim=P.createPlate({rects:rects(p),support:{x:values.x,y:values.y}});
  else sim=P.createLamina({rects:rects(p),pivot:{x:values.x,y:0}});
}
function method(p){
  if(p.type==='mass')return `<p>Place the bar’s weight at its midpoint, x = ${p.length/2} m. Include its turning effect along with both loads. Measure all lever arms from the pivot.</p>`;
  if(p.type==='derive')return '<p>Cancel the common g, substitute the three distance expressions, and expand. Collect every term containing <span class="math">x<sub>c</sub></span> on one side. Factor it out, then divide to isolate it.</p>';
  if(p.type==='orbit'&&!p.real)return '<p>Use the two masses and starting x coordinates. Your point balances the pair when each mass times its distance from the point is the same on both sides.</p>';
  if(p.type==='orbit')return `<p>Place ${p.labels[0]} at zero and use the center-to-center separation for ${p.labels[1]}. Apply the result you derived in Problem 3. Compare the barycenter distance with ${p.labels[0]}’s radius.</p>`;
  return '<p>Split the plate into rectangles that do not overlap. Find each area and center. Uniform density and thickness make mass proportional to area. Use your derivation from Problem 3 with coordinates measured from the grid origin.</p>';
}
function test(){
  for(const el of $('controls').querySelectorAll('input[type="text"]'))if(!setValue(el.dataset.key,el.value,el))return;
  if(isXY()&&!inShape(values.x,values.y)){$('feedback').textContent='Place the support under the plate material. This point is in the empty space.';$('feedback').className='feedback retry';return;}
  if(isXY()){view3d=true;const vb=$('viewButton');if(vb)vb.textContent='Switch to top view';updateCameraControls();}
  prepare();trail=[];elapsed=0;checked=true;running=true;
  const pb=$('pauseButton');if(pb){pb.disabled=false;pb.textContent='Pause orbit';}
  if(current.type==='derive'){$('feedback').textContent=Math.abs(values.x-current.answer)<1e-8?'The opposite torques cancel. The plate stays level at balance.':'Gravity turns the plate about the trial pivot.';draw();return;}
  const p=current,correctX=solutionX(p),err=Math.abs(values.x-correctX),correct=err<(p.real?Math.max(.02,correctX*.00005):1e-7)&&(!isXY()||Math.abs(values.y-p.answerY)<1e-7);
  const answer=isXY()?`(${fmt(p.answer)}, ${fmt(p.answerY)})`:fmt(correctX,p.real?2:4)+' '+p.unit;
  const msg=isOrbit()?(correct?`Matched. Your barycenter is ${fmt(values.x,p.real?2:4)} ${p.unit} from ${p.labels[0]}.`:`Your marker is ${fmt(err,p.real?2:4)} ${p.unit} from the barycenter. Correct distance: ${answer}.`):(correct?`Balanced. ${isXY()?'Center = '+answer:'Correct value: '+answer}.`:`This will tip. Your ${p.type==='mass'?'mass':'support'} does not balance the gravitational torque. Try again or show the centers.`);
  const gridOrbit=isOrbit()&&!p.real;
  const gridMessage=!gridOrbit?'':correct
    ? `Matched. The barycenter is at x = ${fmt(correctX)}, inside the ${p.labels[0].toLowerCase()}.`
    : `Your x = ${fmt(values.x)}. The barycenter is at x = ${fmt(correctX)}, inside the ${p.labels[0].toLowerCase()}.`;
  $('feedback').textContent=gridOrbit?gridMessage:msg;$('feedback').className='feedback '+(correct?'correct':'retry');
  if(correct&&!saved.solved.includes(p.id))saved.solved.push(p.id);
  saved.attempts.push({id:p.id,x:values.x,...(isXY()?{y:values.y}:{}),correct,time:new Date().toISOString()});saved.attempts=saved.attempts.slice(-80);storeProgress();draw();
}

function resize(){const b=canvas.getBoundingClientRect();W=b.width;H=b.height;DPR=Math.min(devicePixelRatio||1,2);canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);draw();}
new ResizeObserver(resize).observe(canvas);
function line(a,b,color='#61758a',width=1,dash=[]){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function label(text,x,y,color='#d9e5f1',size=14,align='center'){ctx.fillStyle=color;ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);}
function mathLabel(base,sub,x,y,color='#d9e5f1',size=18){ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font=`italic ${size}px Cambria, Georgia, serif`;const w=ctx.measureText(base).width;ctx.fillText(base,x-w/2,y);ctx.font=`${size*.68}px Cambria, Georgia, serif`;ctx.fillText(sub,x+w/2,y+size*.23);}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function cross(x,y,color='#fb7185',text){line([x-7,y],[x+7,y],color,2);line([x,y-7],[x,y+7],color,2);if(text)label(text,x+12,y-14,color,14,'left');}
function arrow(a,b,color='#f2c57c'){line(a,b,color,2);const t=Math.atan2(b[1]-a[1],b[0]-a[0]);line(b,[b[0]-9*Math.cos(t-.4),b[1]-9*Math.sin(t-.4)],color,2);line(b,[b[0]-9*Math.cos(t+.4),b[1]-9*Math.sin(t+.4)],color,2);}
function poly(points,fill,stroke='#a5b8cb',width=1.5){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
function triangle(x,y){poly([[x,y],[x-16,y+28],[x+16,y+28]],'#30465b','#cfdae4');}
function draw(){if(!current||W<1)return;ctx.clearRect(0,0,W,H);ctx.fillStyle='#101b27';ctx.fillRect(0,0,W,H);if(current.type==='mass')drawBeam();else if(isOrbit())drawOrbit();else if(isXY())drawPlate();else if(current.type==='derive')drawDerivation();else drawLamina();}
function drawBeam(){
  const p=current,s=Math.min((W-150)/p.length,(H-170)/6)*Number($('zoom').value),base=[W/2+(p.pivot-p.length/2)*s,H*.48];
  const angle=sim?.angle||0;
  const point=x=>[base[0]+(x-p.pivot)*s*Math.cos(angle),base[1]-(x-p.pivot)*s*Math.sin(angle)];
  transform={kind:'beam',point};
  if($('showGrid').checked){for(let x=0;x<=p.length;x++){let a=[W/2+(x-p.length/2)*s,H*.74];line([a[0],a[1]-4],[a[0],a[1]+4]);label(x,a[0],a[1]+20,'#8ba0b5',13);}label('x (m)',W/2,H*.74+45,'#8ba0b5');}
  const a=point(0),b=point(p.length);line(a,b,'#7093af',14);line(a,b,'#a9c2d5',2);triangle(...base);
  const forceScale=70/Math.max(p.barMass,values.x,...p.known.map(l=>l.mass));
  for(const l of [...p.known,{x:p.unknownX,mass:values.x,unknown:true}]){const q=point(l.x),r=8+Math.sqrt(l.mass)*2.5;dot(...q,r,l.unknown?colors[0]:colors[1]);label(`${fmt(l.mass)} kg`,q[0],q[1]-r-22,l.unknown?colors[0]:colors[1],18);label(`x = ${l.x}`,q[0],q[1]+r+22);if($('showForces').checked&&l.mass>0)arrow(q,[q[0],q[1]+l.mass*forceScale]);}
  const c=point(p.length/2);dot(...c,5,'#f2c57c');label(`bar ${p.barMass} kg`,c[0],c[1]-35,'#f2c57c',15);if($('showForces').checked)arrow(c,[c[0],c[1]+p.barMass*forceScale]);
  if($('showAnswer').checked)cross(...point(sim.cx),'#fb7185',`COM x = ${fmt(sim.cx)} m`);
  label(`pivot x = ${p.pivot} m`,base[0],base[1]+60,'#d9e5f1',15);
  $('readout').textContent=checked?`Angle ${fmt(angle*180/Math.PI,1)}° · angular speed ${fmt(sim.omega,2)} rad/s`:'Loads and bar start at rest. Test to release the beam.';
}
function flatTransform(){const p=current,s=Math.min((W-155)/maxX(p),(H-210)/maxY(p))*Number($('zoom').value);return {s,ox:W/2-maxX(p)*s/2,oy:H*.48+maxY(p)*s/2,point:(x,y)=>[W/2+(x-maxX(p)/2)*s,H*.48-(y-maxY(p)/2)*s]};}
function grid(t,p){if(!$('showGrid').checked)return;for(let x=0;x<=maxX(p);x++){line(t.point(x,0),t.point(x,maxY(p)),'#263a4b');label(x,...t.point(x,-.48),'#98abbd',13);}for(let y=0;y<=maxY(p);y++){line(t.point(0,y),t.point(maxX(p),y),'#263a4b');label(y,...t.point(-.45,y),'#98abbd',13);}label('x',...t.point(maxX(p)+.65,0),'#b6c8d9',15);label('y',...t.point(0,maxY(p)+.6),'#b6c8d9',15);}
function drawLamina(){
  const p=current,t=flatTransform(),angle=sim?.angle||0,pivot=[values.x,0];
  const point=(x,y)=>{const dx=x-pivot[0],dy=y;return t.point(pivot[0]+dx*Math.cos(angle)-dy*Math.sin(angle),dx*Math.sin(angle)+dy*Math.cos(angle));};
  transform={kind:'flat',...t};grid(t,p);
  p.rects.forEach(([x,y,w,h],i)=>{
    const ink=colors[i%3];
    poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(v=>point(...v)),ink+'29',ink);
    if($('showAnswer').checked){
      dot(...point(x+w/2,y+h/2),4,ink);
      label(`A = ${w*h}`,...point(x+w/2,y+h/2+.5),ink,14);
    }
  });
  triangle(...t.point(values.x,0));
  label(`x support = ${fmt(values.x)}`,...t.point(values.x,-1.55),colors[0],16);
  if($('showAnswer').checked||$('showForces').checked){
    const c=center(p),a=point(c.cx,c.cy);
    if($('showAnswer').checked)cross(...a,'#fb7185',`COM x = ${fmt(c.cx)}`);
    if($('showForces').checked)arrow(a,[a[0],a[1]+60]);
  }
  $('readout').textContent=checked?`Tilt ${fmt(angle*180/Math.PI,1)}° · ${Math.abs(angle)>=1.13?'test stopped at 65°':'gravity acts on the entire plate'}`:'Drag the triangle, type x, or use the slider. Test releases the plate.';
}
function drawDerivation(){
  const p=current,angle=sim.angle;
  const top=H<430?51:63,foot=H<430?57:72;
  const dimensions=102;
  const width=maxX(p),height=maxY(p);
  const scale=Math.max(2,Math.min((W-73)/width,(H-top-foot-dimensions)/height))*Number($('zoom').value);
  const ox=(W-width*scale)/2,baseY=top+(H-top-foot-dimensions+height*scale)/2;
  const pivotX=ox+values.x*scale;
  const point=(x,y)=>{
    const dx=x-values.x;
    return [pivotX+scale*(dx*Math.cos(angle)-y*Math.sin(angle)),baseY-scale*(dx*Math.sin(angle)+y*Math.cos(angle))];
  };
  transform={kind:'flat',ox,oy:baseY,s:scale};
  const centers=p.rects.map(([x,y,w,h])=>point(x+w/2,y+h/2));
  const atBalance=Math.abs(values.x-p.answer)<1e-8;
  const fulcrumColor='#e2edf5';
  // Each dimension has its own row. The narrow base lever arm has a
  // separate line from its mass label, position label and the fulcrum.
  const rows=[baseY+48,baseY+73,baseY+98];
  if(atBalance){
    line([pivotX,baseY+22],[pivotX,rows[2]],'#91a5b6',1,[3,4]);
    centers.forEach(([cx,cy],i)=>line([cx,cy],[cx,rows[i]],colors[i]+'9c',1,[3,4]));
  }
  for(const [i,[x,y,w,h]] of p.rects.entries()){
    const ink=colors[i],corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    poly(corners.map(v=>point(...v)),ink+'30',ink,2);
    const [cx,cy]=centers[i];
    dot(cx,cy,4,ink);
    mathLabel('m',i+1,cx+16,cy+4,ink,18);
    if($('showForces').checked)arrow([cx,cy],[cx,cy+12+w*h*1.3],ink);
  }
  poly([[pivotX,baseY],[pivotX-11,baseY+22],[pivotX+11,baseY+22]],'#354b60',fulcrumColor,1.8);
  if(atBalance){
    line([pivotX-9,baseY+18],[pivotX-20,baseY+25],fulcrumColor);
    mathLabel('x','c',pivotX-30,baseY+32,fulcrumColor,19);
    centers.forEach(([cx],i)=>{
      const y=rows[i],ink=colors[i];
      mathLabel('x',i+1,cx+10,baseY+15,ink,17);
      line([cx,y],[pivotX,y],ink,1.5);
      line([cx,y-4],[cx,y+4],ink,1.5);
      line([pivotX,y-4],[pivotX,y+4],ink,1.5);
      mathLabel('d',i+1,(cx+pivotX)/2,y-6,ink,17);
    });
  }else{
    label('trial pivot',pivotX,baseY+39,fulcrumColor,14);
  }
  $('readout').textContent=atBalance?'The fulcrum is at the balance point.':'Reset to return to the derivation diagram.';
}
function drawPlate(){
  const p=current,c=center(p);
  if(!view3d){const t=flatTransform();grid(t,p);transform={kind:'xy',...t};p.rects.forEach((r,i)=>{const[x,y,w,h]=r;poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(v=>t.point(...v)),colors[i]+'30',colors[i]);});const a=t.point(values.x,values.y);dot(...a,10,colors[0]);cross(...a,colors[0]);label('your support',a[0]+16,a[1]-20,colors[0],14,'left');if($('showAnswer').checked)cross(...t.point(c.cx,c.cy),'#fb7185',`COM (${c.cx}, ${c.cy})`);$('readout').textContent='Top view · drag the support on the grid, then switch to 3D and test.';return;}
  const span=Math.hypot(maxX(p),maxY(p)),height=Math.max(2,span*.16),scale=Math.min((W-165)/(span*1.15),(H-190)/(span*.83))*Number($('zoom').value);
  const cam=createCamera({width:W,height:H,yaw:cameraView.yaw,pitch:cameraView.pitch,scale,distance:span*3,center:[maxX(p)/2,maxY(p)/2,-height*.25],screenCenter:[W*.48,H*.53]});
  const support=[values.x,values.y],thickness=.12,opacity=Number($('plateOpacity').value);
  const world=(x,y,z=thickness)=>{const v=P.rotateVector(sim.q,[x-support[0],y-support[1],z]);return[v[0]+support[0],v[1]+support[1],v[2]];};
  const point=(x,y,z=thickness)=>cam.project(world(x,y,z));
  transform={kind:'3d',cam};
  const faces=pyramidFaces({x:support[0],y:support[1],height,halfWidth:height*.33}).map((f,i)=>({...f,fill:['#91a6b9','#506f8c','#bccbd6','#708ca4','#354d62'][i],stroke:'#c7d9e6',alpha:1}));
  // All plate thickness is above the contact plane; the pyramid apex meets its underside.
  p.polygon.forEach((a,i)=>{const b=p.polygon[(i+1)%p.polygon.length];faces.push({vertices:[world(...a,0),world(...b,0),world(...b,thickness),world(...a,thickness)],fill:'#91b8d1',stroke:'#bfd7e6',alpha:Math.min(1,opacity+.2)});});
  p.rects.forEach(([x,y,w,h],i)=>faces.push({vertices:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(v=>world(...v)),fill:colors[i%3],stroke:colors[i%3],alpha:opacity}));
  faces.sort((a,b)=>cam.faceDepth(b.vertices)-cam.faceDepth(a.vertices));
  for(const f of faces){const pts=f.vertices.map(v=>cam.project(v));if(pts.some(v=>!v))continue;ctx.save();ctx.globalAlpha=f.alpha;poly(pts,f.fill,f.stroke,1.2);ctx.restore();}
  if($('showGrid').checked){
    for(let x=0;x<=maxX(p);x++)for(let y=0;y<=maxY(p);y++)if(inShape(x,y)){const a=point(x,y,thickness+.015);if(a)dot(...a,1.5,'#d2e1eb');}
    for(let x=0;x<=maxX(p);x+=2)label(x,...point(x,-.6),'#abc0d2',13);
    for(let y=2;y<=maxY(p);y+=2)label(y,...point(-.6,y),'#abc0d2',13);
    label('x',...point(maxX(p)+.5,0),'#d0ddea',15);label('y',...point(0,maxY(p)+.6),'#d0ddea',15);
  }
  const tip=cam.project([support[0],support[1],0]),base=cam.project([support[0],support[1],-height]);
  dot(...tip,5,colors[0]);label(`fulcrum (${fmt(values.x)}, ${fmt(values.y)})`,base[0],base[1]+25,colors[0],16);
  if($('showAnswer').checked||$('showForces').checked){const a=point(c.cx,c.cy);if($('showAnswer').checked)cross(...a,'#fb7185',`COM (${c.cx}, ${c.cy})`);if($('showForces').checked)arrow(a,[a[0],a[1]+70]);}
  const normal=P.rotateVector(sim.q,[0,0,1]),tilt=Math.acos(Math.max(-1,Math.min(1,normal[2])));
  $('readout').textContent=checked?`Tilt ${fmt(tilt*180/Math.PI,1)}° · ${tilt>=1.13?'test stopped at 65°':'3D rigid-body motion'}`:'Horizontal plate · set x and y, then test the point support.';
}
function inShape(x,y){return current.rects.some(([rx,ry,w,h])=>x>=rx&&x<=rx+w&&y>=ry&&y<=ry+h);}
function drawWorksheetOrbit(){
  const p=current;
  const centerX=solutionX(p);
  // The engine uses a barycentric origin. Adding centerX gives the fixed
  // worksheet coordinates, where the larger body's initial center is x = 0.
  const orbitExtent=Math.ceil(Math.max(centerX+p.radius1,p.separation-centerX+p.radius2))+1;
  const xMin=checked?centerX-orbitExtent:-Math.ceil(p.radius1)-2;
  const xMax=checked?centerX+orbitExtent:p.separation+Math.ceil(p.radius2)+2;
  const yMax=checked?orbitExtent:Math.ceil(p.radius1)+2;
  const topPad=H<350?45:66, bottomPad=H<400?91:102;
  const halfWidth=Math.max(30,(W-76)/2),halfHeight=Math.max(28,(H-topPad-bottomPad)/2);
  const scale=Math.min(2*halfWidth/(xMax-xMin),halfHeight/yMax)*Number($('zoom').value);
  const midX=W/2, midY=topPad+halfHeight;
  const originX=midX-(xMin+xMax)*scale/2;
  const point=(x,y)=>[originX+x*scale,midY-y*scale];
  const bodyPoint=pos=>point(centerX+pos[0],pos[1]);
  const left=Math.max(36,point(xMin,0)[0]),right=Math.min(W-32,point(xMax,0)[0]);
  const top=Math.max(topPad,point(0,yMax)[1]),bottom=Math.min(H-bottomPad,point(0,-yMax)[1]);
  transform={kind:'orbitGrid',originX,scale,left,right,top,bottom};

  if($('showGrid').checked){
    const stride=Math.max(2,2*Math.ceil(16/scale));
    for(let x=Math.ceil((left-originX)/scale-1e-8);x<=(right-originX)/scale+1e-8;x++){
      const px=point(x,0)[0];
      line([px,top],[px,bottom],x===0?'#7696ac':'#2b4050',x===0?1.5:1);
      if(x%stride===0)label(x,px,bottom+13,'#b7c8d7',12);
    }
    for(let y=Math.ceil((midY-bottom)/scale-1e-8);y<=(midY-top)/scale+1e-8;y++){
      const py=point(0,y)[1];
      line([left,py],[right,py],y===0?'#7696ac':'#2b4050',y===0?1.5:1);
      if(y%stride===0)label(y,left-6,py,'#aebfce',12,'right');
    }
    label('x',right+12,bottom+13,'#d9e5f1',14);
  }

  ctx.save();
  ctx.beginPath();ctx.rect(left-1,top-1,right-left+2,bottom-top+2);ctx.clip();
  const positions=sim.bodies.map(body=>bodyPoint(body.pos));
  const bodyColors=p.labels[0]==='Star'?['#f4ca79','#98bbf0']:['#78d8d0','#c3cfe0'];
  const radii=[p.radius1*scale,p.radius2*scale];
  if(checked){
    for(let i=0;i<positions.length;i++){
      ctx.beginPath();
      trail.forEach((frame,k)=>{
        const at=bodyPoint(frame[i]);
        if(k===0)ctx.moveTo(...at);else ctx.lineTo(...at);
      });
      ctx.strokeStyle=bodyColors[i]+'aa';ctx.lineWidth=2;ctx.stroke();
    }
  }
  for(let i=0;i<positions.length;i++){
    const [px,py]=positions[i],radius=radii[i],ink=bodyColors[i];
    ctx.beginPath();ctx.arc(px,py,radius,0,2*Math.PI);
    ctx.fillStyle=ink+'45';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();
    dot(px,py,Math.min(3,Math.max(1.5,radius*.35)),ink);
    const caption=checked?p.labels[i]:p.labels[i]+' · x = '+(i?p.separation:0);
    ctx.font='13px system-ui, sans-serif';
    const halfLabel=ctx.measureText(caption).width/2+3;
    const labelX=Math.max(left+halfLabel,Math.min(right-halfLabel,px));
    label(caption,labelX,Math.max(top+9,py-radius-12),ink,13);
    if($('showForces').checked){
      const other=positions[1-i],dx=other[0]-px,dy=other[1]-py,length=Math.hypot(dx,dy);
      const arrowLength=Math.min(48,p.separation*scale*.24);
      arrow([px,py],[px+dx/length*arrowLength,py+dy/length*arrowLength]);
    }
  }
  // A prediction is a location on the stationary grid. An incorrect marker
  // stays where the student placed it while the bodies orbit the true center.
  const [gx,gy]=point(values.x,0),r=7;
  poly([[gx,gy-r],[gx+r,gy],[gx,gy+r],[gx-r,gy]],'#101b27b3','#f2c57c',2);
  if(checked||$('showAnswer').checked)cross(...point(centerX,0),'#ff8da1');
  ctx.restore();
  $('readout').textContent=(checked||$('showAnswer').checked)
    ? 'Gold diamond = your point · pink + = barycenter'
    : 'Gold diamond = your prediction';
}

function drawOrbit(){
  if(!current.real){drawWorksheetOrbit();return;}
  const p=current,orbit=sim,maxRadius=p.separation*Math.max(p.m1,p.m2)/(p.m1+p.m2),s=Math.min((W-110)/2,(H-185)/2)/maxRadius*Number($('zoom').value),origin=[W*.51,H*.49],point=v=>[origin[0]+v[0]*s,origin[1]-v[1]*s],bs=orbit.bodies;
  transform={kind:'orbit'};
  // Both paths share the same physical distance scale.
  bs.forEach((b,i)=>{const radius=p.separation*(i===0?p.m2:p.m1)/(p.m1+p.m2)*s;ctx.beginPath();ctx.arc(...origin,radius,0,Math.PI*2);ctx.strokeStyle=i===0?'#345864':'#344d70';ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([]);});
  for(let i=0;i<2;i++){if(trail.length>1){ctx.beginPath();trail.forEach((pair,k)=>{const a=point(pair[i]);k?ctx.lineTo(...a):ctx.moveTo(...a);});ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.stroke();}}
  const a=point(bs[0].pos),b=point(bs[1].pos);line(a,b,'#506578',1,[4,5]);
  const radii=[p.labels[0]==='Sun'?22:17,p.labels[1]==='Moon'?9:8];
  [a,b].forEach((q,i)=>{dot(...q,radii[i],colors[i]);label(p.labels[i],q[0],q[1]-radii[i]-18,colors[i],16);if($('showForces').checked){const other=i===0?b:a,dx=other[0]-q[0],dy=other[1]-q[1],len=Math.hypot(dx,dy);arrow(q,[q[0]+dx/len*55,q[1]+dy/len*55]);}});
  const frac=values.x*(p.real?1000:1)/p.separation,guess=[a[0]+(b[0]-a[0])*frac,a[1]+(b[1]-a[1])*frac];
  cross(...guess,'#f2c57c','your marker');
  if(checked||$('showAnswer').checked){cross(...origin,'#fb7185');label('true barycenter',origin[0]-12,origin[1]+30,'#fb7185',14,'right');}
  label('Orbital distances share one scale · body sizes enlarged',W/2,H-28,'#97adbf',14);
  drawInset(p,bs);
  const time=p.real?`${fmt(sim.time/86400,1)} days`:`${fmt(sim.time,1)} model time units`;
  $('readout').textContent=checked?`${time} · true orbital period ≈ ${p.real?fmt(sim.period/86400,2)+' days':fmt(sim.period,2)+' time units'}`:'Predict the distance from the first body. Test to start the orbit.';
}
function drawInset(p,bs){
  if(W<520||H<330)return;
  const x=22,y=65,w=230,h=205,mid=[x+w/2,y+h/2+6],r=p.separation*p.m2/(p.m1+p.m2),radius=p.radius1||(p.id==='earthmoon'?6371000:695700000),deep=radius/r>8,scale=deep?47/r:74/(radius+r);
  ctx.fillStyle='#152637';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#3e566d';ctx.strokeRect(x,y,w,h);
  label(p.labels[0]+' · center close-up',x+12,y+18,'#c5d8e7',14,'left');
  ctx.save();ctx.beginPath();ctx.rect(x+1,y+34,w-2,h-66);ctx.clip();
  const primary=[mid[0]+bs[0].pos[0]*scale,mid[1]-bs[0].pos[1]*scale];
  dot(...primary,radius*scale,p.labels[0]==='Sun'?'#6f552835':'#23586688');
  if(!deep){ctx.beginPath();ctx.arc(...primary,radius*scale,0,Math.PI*2);ctx.strokeStyle='#8bbfca';ctx.stroke();}
  ctx.beginPath();ctx.arc(...mid,r*scale,0,Math.PI*2);ctx.strokeStyle='#55768a';ctx.setLineDash([3,4]);ctx.stroke();ctx.setLineDash([]);
  dot(...primary,4,colors[0]);
  if(checked||$('showAnswer').checked)cross(...mid,'#fb7185');
  const frac=values.x*(p.real?1000:1)/p.separation,guess=bs[0].pos.map((v,i)=>v+(bs[1].pos[i]-v)*frac);
  cross(mid[0]+guess[0]*scale,mid[1]-guess[1]*scale,'#f2c57c');ctx.restore();
  label(deep?`${p.labels[0]}’s surface is beyond this view`:`${p.labels[0]}’s surface shown to scale`,x+w/2,y+h-37,'#9eb7c9',13);
  const units=p.real?'km':'units',distance=radius/(p.real?1000:1);
  label(`Radius ${fmt(distance)} ${units}`,x+w/2,y+h-17,'#9eb7c9',13);
}

function animate(now){let dt=last?Math.min((now-last)/1000,.05):0;last=now;
  if(running&&sim){
    if(isOrbit()){let total=dt*Number($('speed').value)*sim.period/18,steps=Math.max(1,Math.ceil(total/(sim.period/3000)));for(let i=0;i<steps;i++)P.stepOrbit(sim,total/steps);trail.push(sim.bodies.map(b=>[...b.pos]));if(trail.length>2200)trail.shift();}
    else{let n=Math.max(1,Math.ceil(dt/.002)),h=dt/n;for(let i=0;i<n;i++){if(current.type==='mass')P.stepBeam(sim,h);else if(isXY())P.stepPlate(sim,h);else P.stepLamina(sim,h);const tilt=isXY()?Math.acos(Math.max(-1,Math.min(1,P.rotateVector(sim.q,[0,0,1])[2]))):Math.abs(sim.angle);if(tilt>=65*Math.PI/180){running=false;break;}}elapsed+=dt;}
    draw();
  }
  requestAnimationFrame(animate);
}
function pointerPosition(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
function beginGesture(){
  const pts=[...pointers.values()];
  gesture=pts.length>1?{kind:'pinch',distance:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),zoom:Number($('zoom').value)}:pts.length?{kind:'rotate',x:pts[0].x,y:pts[0].y,yaw:cameraView.yaw,pitch:cameraView.pitch}:null;
}
canvas.addEventListener('pointerdown',e=>{
  if(!transform||e.button>0)return;e.preventDefault();if(pointers.size===0)pinched=false;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pointerPosition(e));if(pointers.size>1)pinched=true;beginGesture();
});
canvas.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;e.preventDefault();const pos=pointerPosition(e);pointers.set(e.pointerId,pos);
  if(pointers.size>1){const pts=[...pointers.values()],distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);if(gesture?.kind==='pinch'&&gesture.distance>0){$('zoom').value=Math.max(.65,Math.min(1.5,gesture.zoom*distance/gesture.distance));draw();}return;}
  if(transform.kind==='3d'&&gesture?.kind==='rotate'){cameraView.yaw=gesture.yaw-(pos.x-gesture.x)*.008;cameraView.pitch=Math.max(.1,Math.min(1.45,gesture.pitch+(pos.y-gesture.y)*.007));$('cameraPresets').value='perspective';draw();}
  else if(!pinched&&(transform.kind==='flat'||transform.kind==='xy'))moveSupport(pos.x,pos.y);
  else if(!pinched&&transform.kind==='orbitGrid'&&!checked)placeOrbitGuess(pos);
});
function placeOrbitGuess(pos){
  const t=transform;
  if(pos.x<t.left||pos.x>t.right||pos.y<t.top||pos.y>t.bottom)return;
  const x=Math.round((pos.x-t.originX)/t.scale);
  if(x>=0&&x<=current.separation&&x!==values.x)setValue('x',x);
}
function endPointer(e){
  const pos=pointers.get(e.pointerId);
  if(pos&&e.type==='pointerup'&&!pinched&&pointers.size===1){
    if(transform?.kind==='flat'||transform?.kind==='xy')moveSupport(pos.x,pos.y);
    else if(transform?.kind==='orbitGrid'&&!checked)placeOrbitGuess(pos);
  }
  pointers.delete(e.pointerId);beginGesture();if(pointers.size===0)pinched=false;
}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);canvas.addEventListener('lostpointercapture',endPointer);
function moveSupport(x,y){const t=transform,xValue=Math.max(0,Math.min(maxX(current),Math.round((x-t.ox)/t.s)));if(current.type==='derive'){setSymbolicSupport(xValue);return;}setValue('x',xValue);if(t.kind==='xy')setValue('y',Math.max(0,Math.min(maxY(current),Math.round((t.oy-y)/t.s))));}
$('cameraPresets').addEventListener('change',()=>{const preset=$('cameraPresets').value;Object.assign(cameraView,preset==='front'?{yaw:0,pitch:.18}:preset==='side'?{yaw:Math.PI/2,pitch:.18}:preset==='overhead'?{yaw:0,pitch:1.45}:{yaw:.58,pitch:.66});draw();});
$('cameraReset').addEventListener('click',()=>{Object.assign(cameraView,{yaw:.58,pitch:.66});$('cameraPresets').value='perspective';$('zoom').value=1;draw();});
$('plateOpacity').addEventListener('input',draw);
$('problemSelect').addEventListener('change',()=>loadProblem($('problemSelect').value));
$('testButton').addEventListener('click',test);
$('resetButton').addEventListener('click',()=>{if(current.type==='derive'){setSymbolicSupport(current.answer);return;}running=false;checked=false;trail=[];elapsed=0;prepare();const pb=$('pauseButton');if(pb){pb.disabled=true;pb.textContent='Pause orbit';}$('feedback').textContent=isOrbit()?'Returned to the starting positions. Your prediction is ready to test.':'Reset to rest. Your chosen values are unchanged.';$('feedback').className='feedback';draw();});
function moveProblem(step) {
  const index = (problems.indexOf(current) + step + problems.length) % problems.length;
  loadProblem(problems[index].id);
}
$('backButton').addEventListener('click', () => moveProblem(-1));
$('nextButton').addEventListener('click', () => moveProblem(1));
$('hintButton').addEventListener('click',()=>{$('hintPanel').hidden=!$('hintPanel').hidden;$('hintButton').textContent=$('hintPanel').hidden?'Show method':'Hide method';$('hintButton').setAttribute('aria-expanded',String(!$('hintPanel').hidden));});
for(const id of ['showForces','showGrid','showAnswer','zoom'])$(id).addEventListener('input',draw);
$('fullscreenButton').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('feedback').textContent='Use your browser’s full-screen command.';}});
$('shareButton').addEventListener('click',()=>{storeProgress();const url=new URL(location.href);url.hash='progress='+btoa(unescape(encodeURIComponent(JSON.stringify(saved))));$('progressText').value=url.href;$('saveDialog').showModal();});
$('copyLinkButton').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('progressText').value);$('copyLinkButton').textContent='Copied';}catch{$('progressText').select();$('copyLinkButton').textContent='Select and copy link';}});
$('downloadButton').addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(saved,null,2)],{type:'application/json'}));a.download='center-of-mass-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});
$('loadButton')?.addEventListener('click',()=>$('loadFile').click());
$('loadFile')?.addEventListener('change',async e=>{try{const s=JSON.parse(await e.target.files[0].text());if(!validSave(s))throw Error();saved=s;migrateProgress();loadProblem(s.current);$('saveDialog').close();$('feedback').textContent='Saved progress restored.';}catch{$('progressText').value='That file is not a valid Center of Mass progress backup.';}});
$('closeSave').addEventListener('click',()=>$('saveDialog').close());
$('helpButton').addEventListener('click',()=>$('helpDialog').showModal());$('closeHelp').addEventListener('click',()=>$('helpDialog').close());
// A JSON backup can also be loaded by dropping it anywhere on the page.
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',async e=>{e.preventDefault();try{const s=JSON.parse(await e.dataTransfer.files[0].text());if(!validSave(s))throw Error();saved=s;migrateProgress();loadProblem(s.current);$('feedback').textContent='Saved progress restored.';}catch{$('feedback').textContent='Choose a valid Center of Mass progress backup.';}});
loadProblem(saved.current);if(shared)$('feedback').textContent='Shared progress loaded. Continue testing from these saved values.';
requestAnimationFrame(animate);
