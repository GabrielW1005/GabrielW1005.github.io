'use strict';
const lessons = [
 {group:'Work', label:'Work in each trial', title:'Sliding a book', model:'book', diagram:'Spring-scale model',
  prompt:'How much work does the student do on the book in each trial? Use work = force × distance.',
  data:[['Desk','2 N'],['Floor','8 N'],['Distance','0.5 m each']],
  observe:'Follow the book from one mark to the other. Switch surfaces to read each spring scale.',
  hints:['The student pulls horizontally while the book slides at constant speed. The scale shows the pulling force in newtons.','For each surface, pair its own scale reading with the distance the book travels in that trial.','Multiply force in newtons by distance in meters. Record each result in joules (J) on your worksheet.']},
 {group:'Work',label:'Friction and work',title:'Friction and work',model:'book',diagram:'Forces on the book',
  prompt:'The book moves the same distance in both trials. Why does the student do more work on one surface? Use the force readings in your explanation.',
  data:[['Desk','2 N'],['Floor','8 N'],['Distance','0.5 m each']],
  observe:'Watch the friction arrow, then switch surfaces and compare the force readings.',
  hints:['Friction acts along the surface and opposes the sliding motion. Find its arrow on the book.','The student keeps the book moving at a constant speed. Think about how the pull and friction balance horizontally.','In work = force × distance, which factor is the same in both trials? Use both scale readings to explain the difference.']},
 {group:'Power',label:'Power in each task',title:'Comparing power',model:'power',diagram:'Work meter & stopwatch',
  prompt:'Task A takes 24 s and requires 1,440 J of work. Task B takes 75 s and requires 3,000 J. Calculate the average power for each task.',
  data:[],observe:'Read the total work and elapsed time for one task at a time. The animation plays at six times actual speed.',
  hints:['Write two labeled rows, one for Task A and one for Task B. Keep each work measurement paired with its own time.','Average power = work ÷ elapsed time. Put joules (J) on top and seconds (s) on the bottom.','Divide separately for each task and label both results in watts (W). One watt is one joule per second.']},
 {group:'Power',label:'Energy per second',title:'Energy per second',model:'power',diagram:'One-second interval',
  prompt:'Which task transfers energy faster? How many joules does it transfer each second?',
  data:[['Task A','1,440 J in 24 s'],['Task B','3,000 J in 75 s']],
  observe:'Find a one-second interval on the stopwatch. Think about energy transferred within that interval.',
  hints:['A task’s total energy and its energy transferred per second are different measurements. Which one describes a rate?','Use the two average powers you found in Question 3. Compare the values in the same units.','One watt means one joule per second. Use that relationship to express your chosen rate in J/s.']},
 {group:'Mechanical advantage',label:'Force ratios',title:'Lifting clay with a ruler',model:'lever',diagram:'Ruler lever',
  prompt:'Calculate the mechanical advantage in each trial. Divide the output force (the weight of the clay) by the input force (the pull on the scale).',
  data:[['Clay','6 N'],['Trial A pull','3 N'],['Trial B pull','2 N']],
  observe:'Switch trials to see where the clay sits. Read the load and the pull separately.',
  hints:['The ruler pivots at the taped end. The clay is the load, and the scale pulls up at the free end.','For each trial write MA = output force ÷ input force. Find the clay’s weight and the matching scale reading.','Both forces are measured in newtons. The units cancel when you divide, so the mechanical advantage is a number without units.']},
 {group:'Mechanical advantage',label:'Where to lift',title:'Moving the clay',model:'lever',diagram:'Clay position & pivot',
  prompt:'Which position makes the clay easier to lift? Explain how the input force and the mechanical advantage change when the clay moves closer to the pivot.',
  data:[['Trial A','15 cm · 3 N pull'],['Trial B','10 cm · 2 N pull']],
  observe:'Compare the distance from the pivot to the clay. The scale stays at the 30 cm end.',
  hints:['The same piece of clay is used in both trials. To decide which lift feels easier, look for the pull the student needs to supply.','Compare the two scale readings. Then look back at the mechanical advantages you calculated for Question 5.','Build your explanation in three parts: the position of the clay, the change in input force, and the change in mechanical advantage.']},
 {group:'Simple machines',label:'The car jack',title:'Lifting a car',model:'jack',diagram:'Scissor jack',
  prompt:'A driver uses a jack to lift a car. How does the size of the force the jack exerts on the car compare with the force the driver applies?',
  data:[],observe:'Follow the handle through a turn. Switch to the lifting pad and replay the same motion.',
  hints:['Locate the input, where the driver turns the handle, and the output, where the pad pushes on the car.','Trace the path of the handle through several turns. Compare it with the vertical distance traveled by the lifting pad.','A machine trades force for distance. Use the two paths to reason about how the input force compares with the output force.']},
 {group:'Simple machines',label:'The baseball swing',title:'Tracing a swing',model:'bat',diagram:'Baseball bat · top view',
  prompt:'A player swings a baseball bat. Which moves a greater distance during the swing, the player’s hands or the barrel that hits the ball?',
  data:[],observe:'Trace the hands and the barrel separately. Compare their paths over one complete swing.',
  hints:['Find the pivot and the two points marked on the bat. Each point follows a curved path called an arc.','Compare the paths over the same turn, starting and stopping at the same two bat positions.','Which point is farther from the pivot? Think about how that distance changes the length of the arc it traces.']}
];
const views={book:['Desk','Floor'],power:['Task A','Task B'],lever:['Trial A','Trial B'],jack:['Handle','Lifting pad'],bat:['Hands','Barrel']};
const $=id=>document.getElementById(id);
const key='motionLabHomework4.v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
const clamp=(value,max)=>Number.isInteger(value)?Math.max(0,Math.min(max,value)):0;
function fromHash(){const m=location.hash.match(/^#q([1-8])$/);return m?Number(m[1])-1:null;}
let page=fromHash()??clamp(saved.page,7);
let states=lessons.map((_,n)=>({view:clamp(saved.states?.[n]?.view,1),hint:clamp(saved.states?.[n]?.hint,2)}));
let position=0,playing=false,frame=null,startTime=0;
function save(){try{localStorage.setItem(key,JSON.stringify({page,states}));}catch{}}
function stop(){playing=false;cancelAnimationFrame(frame);frame=null;$('play').classList.remove('playing');}
function progress(value){
 position=Math.max(0,Math.min(1,value));$('scrub').value=Math.round(position*1000);
 $('scrub').setAttribute('aria-valuetext',Math.round(position*100)+' percent of animation');
 window.labMotion[lessons[page].model]($('scene'),position,page+1,states[page].view);
 $('playText').textContent=playing?'Pause':position>=1?'Replay':'Play';
}
function duration(){return lessons[page].model==='power'?(states[page].view===0?24:75)*1000/6:4600;}
function animate(now){if(!playing)return;const t=(now-startTime)/duration();if(t>=1){stop();progress(1);return;}progress(t);frame=requestAnimationFrame(animate);}
function play(){if(playing){stop();progress(position);return;}if(position>=1)position=0;playing=true;startTime=performance.now()-position*duration();$('play').classList.add('playing');progress(position);frame=requestAnimationFrame(animate);}
function resetAnimation(){stop();progress(0);}
function closeMenu(){const b=$('mobileMenu');$('rail').classList.remove('open');b.setAttribute('aria-expanded','false');}
function navigate(n,focus=true,updateUrl=true){page=clamp(n,7);closeMenu();if(updateUrl&&fromHash()!==page)history.pushState(null,'','#q'+(page+1));draw();if(focus){$('title').focus({preventScroll:true});window.scrollTo(0,0);}save();}
function drawHints(){const hint=states[page].hint;$('hintCount').textContent=(hint+1)+' / 3';$('hintBody').textContent=lessons[page].hints[hint];$('previousHint').hidden=hint===0;$('nextHint').hidden=hint===2;}
function drawScene(){
 stop();const d=lessons[page],s=states[page];const graphic=$('scene');
 const markup=window.labScenes[d.model](page+1,s.view);graphic.innerHTML=markup;
 const named=graphic.querySelector('svg[aria-label]');const title=graphic.querySelector('title');const desc=graphic.querySelector('desc');
 graphic.setAttribute('aria-label',named?.getAttribute('aria-label')||[title?.textContent,desc?.textContent].filter(Boolean).join('. ')||d.diagram);
 $('choices').replaceChildren(...views[d.model].map((label,v)=>{const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(v===s.view));b.addEventListener('click',()=>{if(v===s.view)return;s.view=v;save();drawScene();$('choices').children[v].focus({preventScroll:true});});return b;}));
 progress(0);
}
function buildNav(){
 const host=$('questionList');let section;
 lessons.forEach((d,i)=>{if(i===0||lessons[i-1].group!==d.group){section=document.createElement('div');section.className='group';const head=document.createElement('h3');head.textContent=d.group;section.append(head);host.append(section);}
 const b=document.createElement('button');b.className='qjump';b.dataset.page=i;const num=document.createElement('span');num.className='num';num.textContent=i+1;num.setAttribute('aria-hidden','true');b.append(num,document.createTextNode(d.label));b.setAttribute('aria-label','Question '+(i+1)+', '+d.label);b.addEventListener('click',()=>navigate(i));section.append(b);});
}
function draw(){
 const d=lessons[page],num=page+1;
 $('title').textContent=d.title;$('kicker').textContent='Homework 4  /  '+d.group;$('qnumber').textContent='Question '+num+' of 8';$('mobIndex').textContent='Homework 4 · '+num+' of 8';
 $('prompt').textContent=d.prompt;$('sceneTitle').textContent=d.diagram;$('observe').textContent=d.observe;
 $('givens').replaceChildren(...d.data.map(([label,value])=>{const t=document.createElement('span');t.className='datum';const b=document.createElement('strong');b.textContent=label;t.append(b,document.createTextNode(value));return t;}));
 for(const b of $('questionList').querySelectorAll('.qjump')){if(Number(b.dataset.page)===page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');}
 document.querySelector('.track').innerHTML=lessons.map((_,i)=>i===page?'<i class="current"></i>':'<i></i>').join('');
 $('previous').disabled=page===0;$('next').textContent=page===7?'Back to start':'Next question';
 drawHints();drawScene();
}
$('play').addEventListener('click',play);$('reset').addEventListener('click',resetAnimation);$('scrub').addEventListener('input',()=>{stop();progress(Number($('scrub').value)/1000);});
$('next').addEventListener('click',()=>navigate((page+1)%8));$('previous').addEventListener('click',()=>navigate(page-1));
function changeHint(delta){states[page].hint=clamp(states[page].hint+delta,2);drawHints();save();if(document.activeElement.hidden)(delta>0?$('previousHint'):$('nextHint')).focus({preventScroll:true});}
$('previousHint').addEventListener('click',()=>changeHint(-1));$('nextHint').addEventListener('click',()=>changeHint(1));
$('mobileMenu').addEventListener('click',()=>{const open=$('rail').classList.toggle('open');$('mobileMenu').setAttribute('aria-expanded',String(open));});
document.addEventListener('click',ev=>{if(!ev.target.closest('#rail, #mobileMenu'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='Escape'){if($('rail').classList.contains('open')){$('mobileMenu').focus();closeMenu();}return;}if(e.target.matches('input, select, textarea, [contenteditable="true"]'))return;if(e.key==='ArrowRight'&&page<7){e.preventDefault();navigate(page+1);}if(e.key==='ArrowLeft'&&page>0){e.preventDefault();navigate(page-1);}});
window.addEventListener('hashchange',()=>navigate(fromHash()??0,false,false));
window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();progress(position);}});
const full=$('fullscreen');if(!document.fullscreenEnabled)full.hidden=true;
full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{full.hidden=true;}});
document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;const name=active?'Exit fullscreen':'Enter fullscreen';full.setAttribute('aria-label',name);full.title=name;full.querySelector('use').setAttribute('href',active?'#i-small':'#i-expand');});
buildNav();draw();save();
