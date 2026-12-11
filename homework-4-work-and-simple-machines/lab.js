'use strict';
const E=window.practiceExamples;
const $=id=>document.getElementById(id);
const frac=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>';
const eq=(str)=>'<span class="formulaPair">'+str+'</span>';
const references={
 trade:['Ideal work trade',eq('<i>F</i><sub>in</sub> × <i>d</i><sub>in</sub> = <i>F</i><sub>out</sub> × <i>d</i><sub>out</sub>'),'At steady speed, compare travel along each force. A longer input path can give a stronger output force. Assume negligible friction.'],
 geartrade:['Ideal force and travel',eq(frac('output force','input force')+' = '+frac('hand travel','rope travel')),'The crank and drum have equal radii here. Compare both distances over the same turn. Assume negligible friction.'],
 hillmodel:['Work against gravity',eq('uphill force × path length')+'<span class="formulaPair">= weight × rise</span>','Compare a steady climb against gravity on each trail. Use newtons and meters to find work in joules.'],
 enginepower:['Useful power',eq('<i>P</i> = '+frac('W','t'))+'<span class="sep">•</span>'+eq('<i>P</i><sub>total</sub> = <i>P</i>₁ + <i>P</i>₂'),'Use work in joules and time in seconds. One watt is one joule per second. Combine the useful power that each engine delivers.'],
 direction:['Concept','Force and displacement','For work done by a particular force, look for displacement along that force’s direction.'],
 pivot:['Concept','A turning force','The turning effect of a push depends on its size, its direction, and how far from the pivot it acts.'],
 ropepath:['Concept','An ideal fixed pulley','The wheel can turn, but its axle stays in one place. Assume the rope is light and the pulley turns without friction.'],
 rotation:['Concept','A wheel and its axle','A knob and its shaft turn together. Track a point on the rim and a point near the center over the same turn.'],
 thread:['Concept','Rotation and forward motion','A thread follows a spiral path around a rod. Both models have a single continuous thread.'],
 work:['Work',eq('<i>W</i> = <i>F</i> × <i>d</i>'),'Use force along the motion in newtons (N) and distance in meters (m). Work is measured in joules (J).'],
 distance:['Distance from work',eq('<i>d</i> = '+frac('W','F')),'Divide work in joules by force along the motion in newtons to find distance in meters.'],
 power:['Average power',eq('<i>P</i> = '+frac('W','t')),'Use work in joules and time in seconds. 1 W = 1 J/s. One minute is 60 seconds.'],
 workpower:['Work and average power',eq('<i>W</i> = <i>F</i> × <i>d</i>')+'<span class="sep">•</span>'+eq('<i>P</i> = '+frac('W','t')),'Work is in joules. Divide by time in seconds to get watts (W). One watt is one joule per second.'],
 ma:['Mechanical advantage',eq('MA = '+frac('output force','input force')),'Use the same force unit in the numerator and denominator. Mechanical advantage has no unit.'],
 output:['Output force',eq('<i>F</i><sub>out</sub> = MA × <i>F</i><sub>in</sub>'),'MA is the mechanical advantage. If input force is in newtons, output force is also in newtons.'],
 ramp:['Ideal ramp',eq('<i>W</i><sub>in</sub> = <i>W</i><sub>out</sub>'),'At constant speed on a frictionless ramp, push × path length equals weight × vertical rise.'],
 efficiency:['Efficiency',eq('efficiency = '+frac('useful work out','total work in')+' × 100%'),'Compare work in the same units. Friction transfers energy to the load and surroundings as thermal energy.'],
 arc:['Concept','Rotation about a fixed point','A turning object sweeps out an angle. The path traced by each point depends on its distance from the pivot.'],
 compound:['Concept','Simple machines working together','A compound machine combines two or more simple machines. Look at the job done by each part.'],
 classify:['Concept','Simple machine families','Lever · wheel and axle · inclined plane · wedge · screw · pulley. Compare how the moving parts transmit force.']
};
const memory='motionPracticeExamples.v2';
let remembered={};try{remembered=JSON.parse(localStorage.getItem(memory))||{};}catch{}
function idxFromHash(){let tag=location.hash.substring(1);const match=E.findIndex(e=>e.id===tag);if(match>=0)return match;const legacy=tag.match(/^q([1-8])$/);return legacy?[0,1,5,6,7,8,10,13][Number(legacy[1])-1]:-1;}
const urlIndex=idxFromHash();
const firstDesign=E.findIndex(e=>e.group==='Design challenges');
const previousIndex=E.findIndex(e=>e.id===remembered.page);
let index=urlIndex>=0?urlIndex:previousIndex>=0?previousIndex:firstDesign;
let views=E.map(e=>{
 const v=Number(remembered?.views?.[e.id]);
 return Number.isInteger(v)&&v>=0&&v<e.views.length?v:0;
});
let board=false,t=0,playing=false,raf=0,started=0;
let tradeRatio=Number(remembered.tradeRatio)===2 ? 2 : 3;
const ratioInputs=Array.from(document.querySelectorAll('input[name="trade-ratio"]'));
function isTradeComparison(){return E[index].id==='same-trade';}
function updateTradeControls(){
 const active=isTradeComparison();
 $('tradeControls').hidden=board||!active;
 if(!active)return;
 for(const input of ratioInputs)input.checked=Number(input.value)===tradeRatio;
 const view=views[index],radius=4*tradeRatio;
 const setups=['Lever arm '+radius+' cm · Drum radius 4 cm','Wheel radius '+radius+' cm · Drum radius 4 cm','12-tooth driver · '+12*tradeRatio+'-tooth output · Equal 4 cm crank and drum radii','Crank radius '+radius+' cm · Drum radius 4 cm'];
 $('tradeSetup').textContent=setups[view];
}
const context=$('model').getContext('2d');
function save(){try{localStorage.setItem(memory,JSON.stringify({page:E[index].id,tradeRatio,views:Object.fromEntries(E.map((e,i)=>[e.id,views[i]]))}));}catch{}}
function renderFrame(){
 if(board)return;
 const canvas=$('model'),w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const dpr=Math.min(window.devicePixelRatio||1,2),bw=Math.round(w*dpr),bh=Math.round(h*dpr);
 if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
 context.setTransform(1,0,0,1,0,0);context.clearRect(0,0,bw,bh);
 const scale=Math.min(bw/800,bh/420);
 context.setTransform(scale,0,0,scale,(bw-800*scale)/2,(bh-420*scale)/2);
 context.save();
 if(isTradeComparison())window.models.tradebridge(context,t,E[index],views[index],tradeRatio);
 else window.models[E[index].model](context,t,E[index],views[index]);
 context.restore();
}
function updateTimeline(){
 $('scrub').value=Math.round(1000*t);
 let description=Math.round(t*100)+' percent of model motion';
 if(isTradeComparison()){
   const rise=t*4;
   const paths='Hand path: '+(rise*tradeRatio).toFixed(1)+' cm. Rope wound and load rise: '+rise.toFixed(1)+' cm.';
   if($('tradeDistances').textContent!==paths)$('tradeDistances').textContent=paths;
   description+='. '+paths;
 }
 $('scrub').setAttribute('aria-valuetext',description);
 const label=playing?'Pause':t>=1?'Replay model':'Play model';$('playLabel').textContent=label;$('play').classList.toggle('playing',playing);
}
function halt(){cancelAnimationFrame(raf);playing=false;updateTimeline();}
function seek(v){t=Math.min(1,Math.max(0,v));renderFrame();updateTimeline();}
function duration(){
 const id=E[index].id,variant=views[index];if(id==='twomotors')return variant?9000:6000;
 if(id==='one-engine-or-two')return variant?4000:8000;
 if(id==='choose-your-trail')return variant?9600:4800;
 if(id==='stairway-pause')return variant?6000:4000;
 if(id==='rateclaim')return variant?6000:4000;if(id==='motor')return 7500;return 5200;
}
function animate(stamp){if(!playing)return;const p=(stamp-started)/duration();if(p>=1){halt();seek(1);return;}seek(p);raf=requestAnimationFrame(animate);}
function togglePlay(){if(playing){halt();return;}if(t>=1)t=0;playing=true;started=performance.now()-t*duration();updateTimeline();raf=requestAnimationFrame(animate);}
function setBoard(on){
 if(board)window.practiceBoard.close();board=on;halt();
 $('boardTab').setAttribute('aria-pressed',String(on));$('modelTab').setAttribute('aria-pressed',String(!on));
 $('drawpanel').hidden=!on;$('boardTools').hidden=!on;$('modelArea').hidden=on;$('transport').hidden=on;$('variants').hidden=on;
 updateTradeControls();
 $('look').textContent=on?'Draw with a pen, touch or mouse, or type below. Your work is saved on this device.':E[index].look;
 if(on)window.practiceBoard.open(E[index].id);else renderFrame();
}
function variantControls(){
 const e=E[index],v=views[index];$('variants').replaceChildren(...e.views.map((name,i)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed',String(i===v));
 b.onclick=()=>{if(views[index]===i)return;views[index]=i;halt();seek(isTradeComparison()?t:0);variantControls();$('variants').children[i].focus({preventScroll:true});save();};return b;}));
 updateTradeControls();
 const selected=e.views[v]?' Selected view: '+e.views[v]+'.':'';
 const model=$('model');
 if(isTradeComparison()){
   model.setAttribute('aria-describedby','tradeDistances');
   model.setAttribute('aria-label',e.views[v]+(v===2?' with the winding reel centered on the output gear axle. ':' with the winding reel centered on its axle. ')+tradeRatio+' to 1 force advantage. '+$('tradeSetup').textContent+'. The hand applies '+30/tradeRatio+' N. A rope winds onto the drum and raises a 30 N load through 4 cm.');
 }else{
   model.removeAttribute('aria-describedby');
   model.setAttribute('aria-label',e.name+'. '+e.look+selected+' '+e.question);
 }
}
function buildMenu(){
 const list=$('menuList');let group,title;
 for(const [i,e] of E.entries()){if(e.group!==title){title=e.group;group=document.createElement('section');group.className='menuGroup';const h=document.createElement('h3');h.textContent=title;group.append(h);list.append(group);}
 const b=document.createElement('button');b.className='menuItem';b.dataset.index=i;const n=document.createElement('span');n.className='n';n.textContent=String(i+1).padStart(2,'0');b.append(n,document.createTextNode(e.name));b.onclick=()=>{$('menu').close();go(i);};group.append(b);}
}
function showPrompt(personal){
 const e=E[index],prior=window.everydayPrompts[e.id];
 $('challengePrompt').setAttribute('aria-pressed',String(!personal));
 $('lifePrompt').setAttribute('aria-pressed',String(personal));
 $('qLabel').textContent=personal?'Everyday connection':e.type==='Calculate'?'Calculate':e.type==='Design'?'Design challenge':'Discuss & explain';
 $('question').textContent=personal?(e.reflection||prior.reflection):e.question;
 $('guide').textContent=personal?'Tell a partner or sketch your example in the work space. Point to one detail in the model that helps explain it.':(prior?.challenge||e.guide);
}
function display(){
 const e=E[index],ref=references[e.formula];t=0;
 $('title').textContent=e.name;$('group').textContent=e.group;$('counter').textContent=String(index+1).padStart(2,'0');
 showPrompt(false);
 $('refLabel').textContent=ref[0];$('formula').classList.toggle('words',ref[0]==='Concept');$('formula').innerHTML=ref[1];$('units').textContent=ref[2];
 $('detailKicker').textContent='Example '+(index+1)+' · Explain more';$('detailTitle').textContent=e.name;
 $('steps').replaceChildren(...e.steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li;}));
 $('back').disabled=index===0;$('next').textContent=index===E.length-1?'Back to start':'Next example';
 for(const b of $('menuList').querySelectorAll('.menuItem')){if(Number(b.dataset.index)===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');}
 const track=document.querySelector('.progress');track.replaceChildren(...E.map((_,i)=>{const p=document.createElement('i');if(i===index)p.className='active';return p;}));track.setAttribute('aria-label','Example '+(index+1)+' of '+E.length);
 variantControls();setBoard(false);save();
}
function go(i,push=true){halt();if(board){window.practiceBoard.close();board=false;}index=i;if(push&&idxFromHash()!==i)history.pushState(null,'','#'+E[i].id);display();$('title').focus({preventScroll:true});scrollTo(0,0);}
function openDialog(id){halt();$(id).showModal();}
$('directory').onclick=()=>openDialog('menu');$('jump').onclick=()=>go(E.findIndex(e=>e.group==='Concept practice'));$('explain').onclick=()=>openDialog('detail');
$('challengePrompt').onclick=()=>showPrompt(false);
$('lifePrompt').onclick=()=>showPrompt(true);
$('designJump').onclick=()=>go(firstDesign);
const matchingRoutes={'#matching-games':'tools','#matching-tools':'tools','#matching-tradeoffs':'tradeoffs','#matching-work-power':'work-power'};
function openGames(round){halt();window.matchGames.open(round);}
$('games').onclick=()=>{history.replaceState(null,'','#matching-games');openGames();};
document.addEventListener('motion-game-close',()=>{
 if(matchingRoutes[location.hash])history.replaceState(null,'','#'+E[index].id);
});
$('menu').querySelector('[data-close]').onclick=()=>$('menu').close();$('detail').querySelector('[data-close]').onclick=$('return').onclick=()=>$('detail').close();
for(const d of document.querySelectorAll('dialog')){d.addEventListener('click',ev=>{const r=d.getBoundingClientRect();if(ev.target===d&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom))d.close();});}
$('back').onclick=()=>{if(index>0)go(index-1);};$('next').onclick=()=>go((index+1)%E.length);
$('boardTab').onclick=()=>{if(!board)setBoard(true);};$('modelTab').onclick=()=>{if(board)setBoard(false);};
$('undo').onclick=()=>window.practiceBoard.undo();$('clear').onclick=()=>window.practiceBoard.clear();
for(const input of ratioInputs){
 input.onchange=()=>{
   const ratio=Number(input.value);
   if(!isTradeComparison()||!input.checked||(ratio!==2&&ratio!==3))return;
   halt();tradeRatio=ratio;variantControls();seek(t);save();
 };
}
$('play').onclick=togglePlay;$('replay').onclick=()=>{halt();seek(0);};$('scrub').oninput=event=>{const position=Number(event.target.value)/1000;halt();seek(position);};
window.addEventListener('hashchange',()=>{
 const round=matchingRoutes[location.hash];
 if(round){openGames(round);return;}
 window.matchGames.close();const i=idxFromHash();go(i<0?firstDesign:i,false);
});
document.addEventListener('keydown',ev=>{if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.target.closest('input,textarea,dialog,[contenteditable="true"]')||document.querySelector('dialog[open]'))return;
 if(ev.key==='ArrowRight'&&index<E.length-1){ev.preventDefault();go(index+1);}else if(ev.key==='ArrowLeft'&&index>0){ev.preventDefault();go(index-1);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
const fs=$('full');if(!document.fullscreenEnabled)fs.hidden=true;
fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{fs.hidden=true;}};
document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';fs.setAttribute('aria-label',label);fs.title=label;});
new ResizeObserver(()=>{if(board)window.practiceBoard.resize();else renderFrame();}).observe(document.querySelector('.instrument'));
$('total').textContent=' / '+E.length;
buildMenu();display();
if(matchingRoutes[location.hash])openGames(matchingRoutes[location.hash]);
