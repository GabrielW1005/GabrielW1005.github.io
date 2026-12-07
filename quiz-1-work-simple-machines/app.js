(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icons = {
    link:'<path d="m9 15 6-6m-4-2 2-2a4 4 0 0 1 6 6l-2 2M7 11l-2 2a4 4 0 0 0 6 6l2-2"/>',
    settings:'<path d="M3 6h7m5 0h6M3 12h2m5 0h11M3 18h10m5 0h3"/><circle cx="12.5" cy="6" r="2.5"/><circle cx="7.5" cy="12" r="2.5"/><circle cx="15.5" cy="18" r="2.5"/>',
    meter:'<path d="M3 19h18M6 16V9m6 7V4m6 12v-5"/>',
    shrink:'<path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
    slides:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8"/>',
    bulb:'<path d="M8 15c0-2.2-2.4-3.3-2.4-6.5a6.4 6.4 0 0 1 12.8 0C18.4 12 16 13 16 15m-8 1h8m-7 3h6m-5 2h4"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
    reset:'<path d="M4 11a8 8 0 1 1 1.5 6M4 5v6h6"/>',
    play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
    close:'<path d="m6 6 12 12m0-12L6 18"/>',
    chat:'<path d="M3 4h18v13H10l-5 4v-4H3z"/><path d="M7 9h10m-10 4h6"/>',
    book:'<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v13"/>',
    check:'<path d="m4 12 5 5L20 6"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(tag=>tag.innerHTML=icon(tag.dataset.icon));
  const names = {work:'Force and motion',lift:'Powered hoist',ramp:'Inclined plane',friction:'Friction on a ramp',lever:'Lever',pulley:'Pulley',wheel:'Wheel and axle',wedge:'Wedge',screw:'Screw jack',compound:'Compound winch'};
  const titles = {lessons:'Class slides',practice:'Problem coach'};
  const aliases = {lessons:'lesson',practice:'problem'};
  const storage = 'work-simple-machines-quiz-1-v1';
  function readState() {try{return JSON.parse(localStorage.getItem(storage))||{};}catch{return {};}}
  const saved = readState();
  const positions = {lessons:0,practice:0};
  for (const key of Object.keys(positions)) {
    const val = Number(saved[key]);
    if(Number.isInteger(val)&&val>=0&&val<QContent[key].length) positions[key]=val;
  }
  let mode=saved.mode==='practice'?'practice':'lessons';
  let kind, model, params, selectedTip, hintStep, simTime=0, playing=false, lastFrame=null, frameId=0, indexPage=0;
  let panel='',showReadings=false,autoFullScreenAttempted=false;
  let readoutValues=[];
  let visualWidth=0,visualHeight=0,pixelRatio=1;
  const ctx=$('diagram').getContext('2d'), compact=matchMedia('(max-width:760px)');
  const wide = () => !compact.matches;
  const slide = () => QContent[mode][positions[mode]];
  const allSlides = () => QContent[mode];
  const duration = () => Math.max(0.01,model.duration(params));
  function save() {try{localStorage.setItem(storage,JSON.stringify({...positions,mode}));}catch{}}
  function hashSelection() {
    const m=location.hash.match(/^#(lesson|problem)-(\d{1,2})$/);
    if(!m) return false;
    const nextMode=m[1]==='lesson'?'lessons':'practice', i=Number(m[2])-1;
    if(i<0||i>=QContent[nextMode].length) return false;
    mode=nextMode;positions[mode]=i;return true;
  }
  function updateUrl() {
    const hash='#'+aliases[mode]+'-'+String(positions[mode]+1).padStart(2,'0');
    try{history.replaceState(null,'',hash);}catch{}
  }
  function setPanel(nextPanel, restoreFocus=false) {
    const previous=panel;
    panel=nextPanel;
    $('studio').dataset.panel=panel;
    $('settings').hidden=panel!=='settings';
    $('guide').hidden=panel!=='guide';
    $('adjust').setAttribute('aria-expanded',panel==='settings');
    $('guide-open').setAttribute('aria-expanded',panel==='guide');
    if(!wide()&&panel&&playing) setPlaying(false);
    if(restoreFocus&&previous) $(previous==='guide'?'guide-open':'adjust').focus();
    requestAnimationFrame(resizeStage);
  }
  $('adjust').onclick=()=>setPanel(panel==='settings'?'':'settings');
  $('guide-open').onclick=()=>{
    if(panel!=='guide'&&mode==='practice') tip('hints');
    setPanel(panel==='guide'?'':'guide');
  };
  document.querySelectorAll('.close-panel').forEach(b=>b.onclick=()=>setPanel('',true));
  function readings(value) {
    showReadings=value;
    $('readouts').hidden=!value;
    $('readings').setAttribute('aria-pressed',value);
    $('readings').setAttribute('aria-label',value?'Hide readings':'Show readings');
    $('readings').title=value?'Hide readings':'Show live readings';
    requestAnimationFrame(resizeStage);
    draw();
  }
  $('readings').onclick=()=>{
    if(!wide()&&panel)setPanel('');
    readings(!showReadings);
  };
  function setPlaying(value) {
    playing=value;lastFrame=null;
    if(frameId) cancelAnimationFrame(frameId);
    frameId=0;
    updatePlay();
    if(value) frameId=requestAnimationFrame(advance);
  }
  function updatePlay() {
    const atEnd=model && simTime>=duration()-.00001;
    const label=playing?'Pause':atEnd?'Replay':'Run';
    $('play').innerHTML=icon(playing?'pause':atEnd?'reset':'play')+'<span>'+label+'</span>';
    $('play').setAttribute('aria-label',label+' simulation');
  }
  function advance(now) {
    frameId=0;if(!playing) return;
    if(lastFrame!==null) simTime=Math.min(duration(),simTime+(now-lastFrame)/1000);
    lastFrame=now;draw();
    if(simTime>=duration()) {setPlaying(false);return;}
    frameId=requestAnimationFrame(advance);
  }
  function play() {
    enterOnFirstAction();
    if(!wide()&&panel)setPanel('');
    if(playing){setPlaying(false);return;}
    if(simTime>=duration()-.00001)simTime=0;
    setPlaying(true);draw();
  }
  function resetClock(){setPlaying(false);simTime=0;updatePlay();draw();}
  $('play').onclick=play;$('restart').onclick=resetClock;
  $('time').oninput=()=>{
    setPlaying(false);simTime=Number($('time').value)/1000*duration();updatePlay();draw();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)setPlaying(false);});
  function resizeStage() {
    const b=$('stage').getBoundingClientRect();
    if(b.width<1||b.height<1) return;
    pixelRatio=Math.min(2,window.devicePixelRatio||1);
    visualWidth=b.width;visualHeight=b.height;
    const canvas=$('diagram'),w=Math.round(b.width*pixelRatio),h=Math.round(b.height*pixelRatio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    draw();
  }
  new ResizeObserver(resizeStage).observe($('stage'));
  function draw() {
    if(!model)return;
    if(visualWidth>0&&visualHeight>0&&(wide()||!panel)){
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);ctx.clearRect(0,0,visualWidth,visualHeight);
      model.draw(ctx,visualWidth,visualHeight,params,simTime,{details:showReadings});
    }
    const metrics=model.metrics(params,simTime);
    metrics.forEach((m,i)=>{const el=readoutValues[i];if(el&&el.textContent!==m.value)el.textContent=m.value;});
    $('time').value=Math.round(1000*simTime/duration());$('time-out').textContent=simTime.toFixed(1)+' s';
    $('time').setAttribute('aria-valuetext',simTime.toFixed(1)+' seconds of '+duration().toFixed(1));
  }
  function renderReadouts() {
    $('readouts').replaceChildren();readoutValues=[];
    for(const metric of model.metrics(params,0)){
      const block=document.createElement('div'), label=document.createElement('small'), val=document.createElement('b');
      block.className='readout';label.textContent=metric.label;val.textContent=metric.value;block.append(label,val);
      $('readouts').append(block);readoutValues.push(val);
    }
  }
  function parameters(preset) {
    params={};$('parameters').replaceChildren();
    for(const spec of model.controls){
      const val=preset?.[spec.key]??spec.value;params[spec.key]=val;
      const field=document.createElement('label'),line=document.createElement('span'),label=document.createElement('span');
      const isSelect=Array.isArray(spec.options);
      const control=document.createElement(isSelect?'select':'input');
      field.className='parameter';line.className='param-label';label.textContent=spec.label;line.append(label);
      control.setAttribute('aria-label',spec.label);
      let valueOutput;
      if(isSelect){
        for(const option of spec.options){const el=document.createElement('option');el.value=String(option.value);el.textContent=option.label;control.append(el);}
      } else {
        control.type='range';control.min=spec.min;control.max=spec.max;control.step=spec.step;
        valueOutput=document.createElement('output');line.append(valueOutput);
      }
      const reflect = v => {const display=String(v)+(spec.unit?' '+spec.unit:'');valueOutput.textContent=display;control.setAttribute('aria-valuetext',display);};
      control.value=val;if(!isSelect)reflect(val);
      control.addEventListener(isSelect?'change':'input',()=>{
        const v=isSelect?control.value:Number(control.value);params[spec.key]=v;
        if(!isSelect)reflect(v);
        // A new trial must start from its own initial conditions.
        simTime=0;lastFrame=null;updatePlay();renderReadouts();draw();
      });
      field.append(line,control);$('parameters').append(field);
    }
  }
  function loadModel(nextKind,preset) {
    if(model)setPlaying(false);
    simTime=0;kind=nextKind;
    const factory=['work','lift','ramp','friction'].includes(kind)?QSim.linear:QSim.machines;
    model=factory(kind);parameters(preset);
    $('sim-title').textContent=names[kind];
    $('diagram').setAttribute('aria-label',names[kind]+'. '+model.description);
    renderReadouts();updatePlay();resizeStage();draw();
  }
  function picker(s) {
    const select=$('machine');select.replaceChildren();
    $('machine-picker').hidden=!s.kinds;
    for(const key of s.kinds||[]){const option=document.createElement('option');option.value=key;option.textContent=names[key];select.append(option);}
    select.value=s.kind;
  }
  $('machine').onchange=()=>{loadModel($('machine').value,$('machine').value===slide().kind?slide().preset:null);};
  function tip(key) {
    selectedTip=key;const s=slide();const tabs=['prompt','hints','example'];
    for(const t of tabs){const btn=$(t+'-tab');btn.setAttribute('aria-selected',t===key);btn.tabIndex=t===key?0:-1;}
    const info={
      prompt:[mode==='lessons'?'Concept':'How to approach it',s.idea],
      hints:['Hint '+(hintStep+1)+' of '+s.hints.length,s.hints[hintStep],'bulb'],
      example:[mode==='lessons'?'Worked example':'A different example',s.example,'book']
    }[key];
    $('advice').dataset.kind=key;$('advice').setAttribute('aria-labelledby',key+'-tab');
    $('advice-title').textContent=info[0];$('advice-text').textContent=info[1];$('formula').hidden=key!=='prompt'||!s.formula;
    $('tip-action').hidden=key!=='hints'||s.hints.length<2;
    $('tip-action').textContent=hintStep===s.hints.length-1?'Back to first hint':'Show next hint';
  }
  $('tip-action').onclick=()=>{hintStep=(hintStep+1)%slide().hints.length;tip('hints');};
  const tabNames=['prompt','hints','example'];
  for(const name of tabNames){
    $(name+'-tab').onclick=()=>tip(name);
    $(name+'-tab').onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      const i=e.key==='Home'?0:e.key==='End'?2:(tabNames.indexOf(name)+(e.key==='ArrowLeft'?2:1))%3;
      tip(tabNames[i]);$(tabNames[i]+'-tab').focus();
    };
  }
  function renderSlide() {
    const s=slide(),i=positions[mode],total=allSlides().length;
    const lesson=mode==='lessons';
    for(const key of Object.keys(titles)) $(key).setAttribute('aria-pressed',key===mode);
    $('count').textContent=(lesson?'Slide ':'Problem ')+String(i+1).padStart(2,'0');
    $('topic').textContent=s.topic;$('slide-title').textContent=s.title;$('question').textContent=s.prompt;
    const guideName=lesson?'Slide guide':'Hints & example';
    $('guide-open').querySelector('span').textContent=guideName;
    $('guide-open').setAttribute('aria-label',guideName);
    $('guide-title').textContent=lesson?'Slide guide':'Problem guide';
    $('formula').hidden=!s.formula;$('formula').innerHTML=s.formula||'';
    $('prompt-tab').textContent=lesson?'Concept':'Start here';hintStep=0;tip(lesson?'prompt':'hints');
    if(!lesson)$('count').textContent=(i<9?'Part 1':'Part 2')+' · Problem '+String(i+1);
    $('position').textContent=(i+1)+' / '+total;
    $('prev').disabled=i===0;
    $('next').innerHTML=i===total-1?'Index'+icon('grid'):'Next'+icon('right');
    $('next').setAttribute('aria-label',i===total-1?'Open contents':'Next slide');
    setPanel('');readings(false);picker(s);loadModel(s.kind,s.preset);updateUrl();save();
    $('status').textContent=titles[mode]+' · '+(i+1)+' of '+total+'. '+s.title;
  }
  function go(i){if(i>=0&&i<allSlides().length){positions[mode]=i;renderSlide();}}
  $('prev').onclick=()=>go(positions[mode]-1);
  function nextSlide(){
    enterOnFirstAction();
    if(positions[mode]===allSlides().length-1)openContents();else go(positions[mode]+1);
  }
  $('next').onclick=nextSlide;
  for(const key of Object.keys(titles)) $(key).onclick=()=>{if(mode!==key){mode=key;renderSlide();}};
  const dialog=$('dialog');
  function modal(title) {
    if(playing)setPlaying(false);
    $('dialog-title').textContent=title;$('dialog-body').replaceChildren();$('share').hidden=true;
    if(!dialog.open)dialog.showModal();
  }
  function perPage() {return innerHeight<460?4:innerWidth<500?6:8;}
  function openContents() {
    indexPage=Math.floor(positions[mode]/perPage());
    modal(titles[mode]+' contents');$('share').hidden=false;indexCards();
  }
  function indexCards() {
    const list=document.createElement('div'), nav=document.createElement('div'), all=allSlides(), n=perPage();
    list.className='index-grid';nav.className='index-pager';
    indexPage=Math.min(indexPage,Math.ceil(all.length/n)-1);
    all.slice(indexPage*n,indexPage*n+n).forEach((item,offset)=>{
      const i=indexPage*n+offset,b=document.createElement('button'),num=document.createElement('b');
      num.textContent=String(i+1).padStart(2,'0');b.append(num,document.createTextNode(item.title));
      b.setAttribute('aria-current',i===positions[mode]);b.onclick=()=>{dialog.close();go(i);};list.append(b);
    });
    const back=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');
    back.className=next.className='outline';back.textContent='Previous';next.textContent='More';back.disabled=indexPage===0;next.disabled=(indexPage+1)*n>=all.length;
    count.textContent=(indexPage*n+1)+'–'+Math.min((indexPage+1)*n,all.length)+' of '+all.length;
    back.onclick=()=>{indexPage--;indexCards();};next.onclick=()=>{indexPage++;indexCards();};nav.append(back,count,next);
    $('dialog-body').replaceChildren(list,nav);
  }
  $('contents').onclick=openContents;$('close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  const assumptions={
    work:'The push trial models a frictionless cart starting from rest. Its acceleration equals the net horizontal force divided by mass. For the carry and hold trials, the upward support balances the load’s weight.',
    lift:'The cable tension exceeds the weight by the force needed for upward acceleration. Cable work equals the gain in gravitational potential energy plus the gain in kinetic energy. The displayed power is the average since the start.',
    ramp:'The cart moves uphill at constant speed. With negligible friction, the pull along the ramp balances the component of weight down the slope. Ideal mechanical advantage equals ramp length divided by vertical rise.',
    friction:'The sled travels at constant speed. The pull must balance downhill gravity and kinetic friction. The efficiency shown is the useful rate of energy transfer divided by input power during motion.',
    lever:'The beam is treated as massless. The applied force balances the resisting load’s torque about the fulcrum. Displacements and force directions follow the model diagram.',
    pulley:'Rope mass, stretching, and axle friction are neglected. Tension is the same throughout the rope. Count the strands supporting the moving load.',
    wheel:'The wheel and axle rotate together. The effort is tangential to the wheel. Axle friction and the inertia of the rotating parts are neglected.',
    wedge:'The wedge moves symmetrically between the blocks. Friction is neglected. The input work is the sum of the work on both blocks.',
    screw:'This single-start screw moves one pitch for every turn. The tangential force acts at the crank radius. Thread friction is neglected.',
    compound:'The winch and moving pulley act in series. Friction, rope stretch, and the masses of the moving parts are neglected.'
  };
  $('notes').onclick=()=>{
    modal(names[kind]+' model');const p=document.createElement('p'),detail=document.createElement('p');p.textContent=model.description;detail.textContent=assumptions[kind];$('dialog-body').append(p,detail);
  };
  let shareTimer;
  $('share').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(location.href);
      $('share').innerHTML=icon('check')+'<span>Link copied</span>';$('status').textContent='Slide link copied.';
      clearTimeout(shareTimer);shareTimer=setTimeout(()=>{$('share').innerHTML=icon('link')+'<span>Copy link to this slide</span>';},2000);
    }catch{
      modal('Share this slide');const input=document.createElement('input');input.type='text';input.readOnly=true;input.value=location.href;input.setAttribute('aria-label','Slide link');$('dialog-body').append(input);input.select();
    }
  };
  function fullElement(){return document.fullscreenElement||document.webkitFullscreenElement;}
  function requestFull(){
    const root=document.documentElement;
    if(root.requestFullscreen)return root.requestFullscreen();
    if(root.webkitRequestFullscreen)return root.webkitRequestFullscreen();
    return Promise.reject(new Error('Fullscreen API unavailable'));
  }
  function enterOnFirstAction(){
    if(autoFullScreenAttempted||fullElement()||document.fullscreenEnabled===false)return;
    autoFullScreenAttempted=true;
    try {Promise.resolve(requestFull()).catch(()=>{});} catch {}
  }
  function updateFullButton(){
    const active=Boolean(fullElement()),label=active?'Exit full screen':'Enter full screen';
    $('fullscreen').setAttribute('aria-label',label);$('fullscreen').title=label;
    $('fullscreen').innerHTML=icon(active?'shrink':'expand')+'<span>'+(active?'Exit full screen':'Full screen')+'</span>';
    requestAnimationFrame(resizeStage);
  }
  $('fullscreen').onclick=async()=>{
    autoFullScreenAttempted=true;
    try {
      if(fullElement()){
        const exit=document.exitFullscreen||document.webkitExitFullscreen;
        await exit.call(document);
      } else await requestFull();
    }catch{
      modal('Full screen');const p=document.createElement('p');
      p.textContent='Open this review in its own browser tab. Use the full-screen key on a Chromebook or F11 on Windows to hide the browser toolbar.';$('dialog-body').append(p);
    }
  };
  document.addEventListener('fullscreenchange',updateFullButton);
  document.addEventListener('webkitfullscreenchange',updateFullButton);
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
    if(e.key==='Escape'&&panel){setPanel('',true);return;}
    if(e.key==='ArrowRight'){e.preventDefault();nextSlide();}
    if(e.key==='ArrowLeft'){e.preventDefault();go(positions[mode]-1);}
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();play();}
  });
  window.addEventListener('hashchange',()=>{if(hashSelection())renderSlide();});
  compact.addEventListener('change',()=>setPanel(panel));
  window.addEventListener('resize',()=>{if(dialog.open&&!$('share').hidden)indexCards();});
  hashSelection();renderSlide();updateFullButton();
})();
