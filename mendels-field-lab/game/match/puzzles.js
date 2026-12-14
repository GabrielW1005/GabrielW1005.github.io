(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const game = $('#game'), map = $('#map');
  const {build, catalog, levels, portrait} = window.PuzzleLevels;
  const N = levels.length, key = 'fieldlab-punnett-puzzles-v1';
  const nav = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
  const check = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-9"/></svg>';
  const cap = s => s[0].toUpperCase()+s.slice(1);
  const label = (trait, bit) => cap(bit==='1'?trait.recessive:trait.dominant);
  const allele = (trait, bit) => bit==='1'?trait.letter.toLowerCase():trait.letter;
  const pic = name => '<svg aria-hidden="true" class="portrait" viewBox="0 0 320 240"><use href="#pic-'+name+'"/></svg>';
  const say = message => $('#announce').textContent = message;
  const scene = ['#91abc1','#738fa9','#506e89'].flatMap((color,k) =>
    Array.from({length:11},(_,i)=>{
      const x=163*i-60, y=685+k*74-168*Math.pow(Math.abs(x-725)/810,2)+Math.sin(i*37+k*8)*27;
      return '<use href="#stand" transform="translate('+x+' '+y+') scale(1.15 '+(1.17+.22*k)+')" fill="'+color+'"/>';
    }));
  $('#tree-bank').innerHTML = scene.join('')+'<path fill="#506e89" d="M0 766q780 110 1600 0v90H0Z"/>';
  let save;
  try {save=JSON.parse(localStorage.getItem(key))} catch {}
  if(!save || !Array.isArray(save.solved) || !Array.isArray(save.games)) save={solved:[],games:[],current:0};
  const valid = n => Number.isInteger(n) && n>=0 && n<N;
  const requested = () => Number(new URL(location.href).searchParams.get('level'))-1;
  let level, state, choice=null, cell=null, wrong=null, drag=null;
  function store(){
    save.games[level.index] = state;
    save.current = level.index;
    try {localStorage.setItem(key, JSON.stringify(save))} catch {}
  }
  function load(index, reset=false){
    level = build(index);
    const cached=save.games[index];
    state=(!reset && cached && Array.isArray(cached.filled) && Number.isInteger(cached.round) &&
      cached.round>=0 && cached.round<level.rounds.length) ? cached : {filled:[],round:0,correct:false};
    clearPick();
    const art = [['top',level.top],['side',level.side],...level.options.map(k=>[k,level.genome(k)])];
    $('#portraits').innerHTML = art.map(([name,genome])=>'<symbol id="pic-'+name+'" viewBox="0 0 320 240">'+
      portrait(level.speciesId,genome,'pz'+name)+'</symbol>').join('');
    store();
    if (valid(requested()) && requested() !== index) {
      const link = new URL(location.href); link.searchParams.set('level',index+1);
      try{history.replaceState(null,'',link)}catch{}
    }
    draw();
    say('Level '+(index+1)+'. '+level.species.name+'. '+instruction());
  }
  const single = () => level.count===1;
  const round = () => level.rounds[state.round];
  const score = () => single() ? state.filled.length : state.round+Number(state.correct);
  const done = () => score()===level.total;
  const allSolved = () => levels.every((_,i)=>save.solved[i]);
  function clearPick(){ choice=cell=wrong=null }
  function parent(which){
    const letters=level.squares.map(({trait},i)=>{
      const a=trait.letter, b=a.toLowerCase();
      return [a+a,a+b,b+b][level[which][level.genes[i]]];
    }).join(' ');
    return '<div class="parent '+which+'">'+pic(which)+'<span><small>Parent '+(which==='top'?'A':'B')+'</small><strong>'+letters+'</strong></span></div>';
  }
  function box(sq,t,n){
    const data=sq.cells[n], genotype=data.genotype;
    const upper=sq.topLetters[n%2], left=sq.sideLetters[n>>1];
    const fromTop='<b class="a">'+upper+'</b>', fromSide='<b class="b">'+left+'</b>';
    const pair='<span class="pair">'+(upper===genotype[0]?fromTop+fromSide:fromSide+fromTop)+'</span>';
    const target=single()?cell===n:round().targets[t]===n;
    const matched=single()?state.filled.includes(n):target && state.correct;
    const cls='box'+(target?' target':'')+(matched?' matched':'')+(wrong?.n===n && single()?' error':'');
    const loc='Row '+(1+(n>>1))+', column '+(1+n%2)+', '+genotype;
    const attrs='class="'+cls+'" data-cell="'+n+'" data-genotype="'+genotype+'"';
    if (!single()) return '<div '+attrs+' role="img" aria-label="'+loc+(target?', highlighted':'')+'">'+pair+(matched?check:'')+'</div>';
    const mask=String(data.recessive);
    return '<button '+attrs+' aria-label="'+loc+(matched?', '+level.describe(mask)[0]+', matched':'')+'" aria-pressed="'+target+'" '+(matched?'disabled':'')+'>'+pair+
      (matched?pic(mask)+check:'<svg class="slot" aria-hidden="true" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><path d="M22 14v16m-8-8h16"/></svg>')+'</button>';
  }
  function square(sq,t){
    const row = i => '<span class="allele b">'+sq.sideLetters[i]+'</span>'+box(sq,t,i*2)+box(sq,t,i*2+1);
    return '<div class="square" role="group" aria-label="'+sq.trait.name+' Punnett square"><span class="cross">×</span>'+
       sq.topLetters.map(l=>'<span class="allele a">'+l+'</span>').join('')+row(0)+row(1)+'</div>';
  }
  function stamp(bit,trait){
    return '<b class="gene g'+bit+'">'+allele(trait,bit)+'</b>';
  }
  function options(){
    const trait=level.squares[0].trait;
    const masks=single()?['0','1']:level.options;
    return '<div class="options">'+masks.map(mask=>{
      const win=!single() && state.correct && mask===round().mask;
      const stateClass=win?' winner':wrong?.mask===mask?' error':mask===choice?' picked':'';
      const model=level.index===0?'<small class="example">'+(mask==='0'?'CC · Cc':'cc')+'</small>':'';
      return '<button class="choice'+stateClass+'" data-choice="'+mask+'" aria-label="'+
        (single()?(mask==='0'?'Dominant, ':'Recessive, '):'')+level.describe(mask).join(', ')+'" '+
        (single()?'aria-pressed="'+(mask===choice)+'" ':'')+((done()||state.correct)?'disabled':'')+'>'+pic(mask)+
        (single()?'<span class="feature"><span>'+stamp(mask,trait)+(mask==='0'?'Dominant':'Recessive')+'</span><strong>'+label(trait,mask)+'</strong>'+model+'</span>':'')+
        (win?check:'')+'</button>';
    }).join('')+'</div>';
  }
  function instruction(){
    if(done()) return allSolved()?'All 18 levels solved!':'Level complete!';
    if(!single() && state.correct) return 'That’s a match!';
    if(wrong) {
      if(single()){
        const sq=level.squares[0], d=sq.cells[wrong.n];
        return d.genotype+' → '+label(sq.trait,String(d.recessive));
      }
      return 'Check '+level.squares[wrong.trait].trait.name.toLowerCase()+'.';
    }
    if(!single()) return level.count===2?'Pick one picture for both gold boxes.':'Pick one picture for all 3 gold boxes.';
    if(choice!==null) return 'Tap a matching box.';
    if(cell!==null) return 'Choose the matching picture.';
    return 'Tap a picture, then a box.';
  }
  function feedback(){
    return '<div class="prompt'+(wrong?' warn':state.correct||done()?' good':'')+'">'+
      (done()||state.correct?check:'')+instruction()+'</div>';
  }
  function meter(){
    const total=level.total;
    const next=state.correct||done();
    const last=done() && level.index===N-1;
    const text=last?(allSolved()?'Play again':'Levels'):done()?'Next level':'Next';
    return '<div class="meter"><div class="track">'+Array.from({length:total},(_,i)=>'<i class="'+(i<score()?'yes':'')+'"></i>').join('')+
      '</div><strong>'+score()+' / '+total+'</strong>'+(next?'<button id="next">'+text+nav+'</button>':'')+'</div>';
  }
  function singleLayout(){
    return '<section class="board panel">'+parent('top')+parent('side')+square(level.squares[0],0)+'</section>'+
      '<section class="hand panel"><div class="heading"><div class="eyebrow">'+level.squares[0].trait.name+'</div><h1>'+level.species.name+'</h1>'+feedback()+'</div>'+
      options()+meter()+'</section>';
  }
  function multiLayout(){
    const symbols = bit=>level.squares.map(({trait})=>'<b>'+allele(trait,bit)+'</b>').join('');
    return '<section class="family panel">'+parent('top')+'<div class="heading"><h1>'+level.species.name+'</h1>'+
      '<div class="legend"><span>'+symbols('0')+' Dominant</span><span>'+symbols('1')+' Recessive</span></div></div>'+parent('side')+'</section>'+
      '<section class="boards">'+level.squares.map((sq,t)=>{
         const trait=sq.trait;
         return '<div class="puzzle panel'+(wrong?.trait===t?' look':'')+'"><div class="traits">'+
           ['0','1'].map(bit=>'<span class="'+(state.correct && round().mask[t]===bit?'explained':'')+'">'+stamp(bit,trait)+'<span>'+label(trait,bit)+'</span></span>').join('')+'</div>'+square(sq,t)+'</div>';
      }).join('')+'</section><section class="tray"><div class="status panel">'+feedback()+meter()+'</div>'+options()+'</section>';
  }
  function draw(){
    if(done()){save.solved[level.index]=true;store()}
    $('#current').textContent='Level '+(level.index+1)+' / '+N;
    $('#progress').innerHTML=levels.map((_,i)=>'<i class="'+(level.index===i?'here':save.solved[i]?'yes':'')+'"></i>').join('');
    game.className=single()?'single':'multi n'+level.count;
    const focus=document.activeElement, keyboard=focus?.matches(':focus-visible') && game.contains(focus);
    game.innerHTML=single()?singleLayout():multiLayout();
    if (keyboard){
      const sel=focus.hasAttribute('data-choice')?'[data-choice="'+focus.dataset.choice+'"]':focus.hasAttribute('data-cell')?'[data-cell="'+focus.dataset.cell+'"]':null;
      const same=sel && game.querySelector(sel+':not(:disabled)');
      ($('#next') || same || game.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
    }
    say(instruction());
  }
  function place(n, mask){
    if (state.filled.includes(n)) return;
    clearPick();
    if (String(level.squares[0].cells[n].recessive)===mask){
      state.filled.push(n);store();
    }else wrong={n,mask};
    draw();
    if(!wrong){
      const target=game.querySelector('[data-cell="'+n+'"]');
      target.classList.add('just');
      say((done()?instruction():'Matched. ')+score()+' of 4.');
    }
  }
  function choose(mask){
    if (done()||state.correct) return;
    wrong=null;
    if (single()){
      if (cell!==null) return place(cell,mask);
      choice=choice===mask?null:mask;
    } else {
      if(mask===round().mask){state.correct=true; store()}
      else wrong={mask,trait:[...mask].findIndex((v,i)=>v!==round().mask[i])};
    }
    draw();
  }
  function next(){
    if(done()){
      if(level.index<N-1) return load(level.index+1);
      if(!allSolved()) return showMap();
      save={games:[],solved:[],current:0};
      return load(0,true);
    }
    if(!state.correct)return;
    state.round++;state.correct=false;clearPick();store();draw();
  }
  game.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if (!btn || btn.disabled) return;
    if(btn.id==='next')return next();
    if('choice' in btn.dataset)return choose(btn.dataset.choice);
    if('cell' in btn.dataset && single()){
      const n=Number(btn.dataset.cell); wrong=null;
      if(choice!==null)return place(n,choice);
      cell=cell===n?null:n;draw();
    }
  });
  // Taps and drags share the same placement check. No native HTML drag is required on touchscreens.
  game.addEventListener('pointerdown',e=>{
    const source=e.target.closest('[data-choice]');
    if (!e.isPrimary || e.button!==0 || !single() || !source || source.disabled) return;
    drag={source,mask:source.dataset.choice,x:e.clientX,y:e.clientY,id:e.pointerId};
    source.setPointerCapture(e.pointerId);
  });
  const dropAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-cell]:not(:disabled)');
  game.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
      drag.ghost=document.createElement('div'); drag.ghost.className='ghost';drag.ghost.innerHTML=pic(drag.mask);
      document.body.append(drag.ghost);drag.source.classList.add('carried');
    }
    drag.ghost.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-55%)';
    drag.over?.classList.remove('over');drag.over=dropAt(e);drag.over?.classList.add('over');
  });
  function stopDrag(e){
    if(drag?.id!==e.pointerId)return;
    const d=drag;drag=null;d.source.classList.remove('carried');d.over?.classList.remove('over');
    if(!d.ghost)return;
    d.ghost.remove();
    if(e.type!=='pointerup')return;
    const box=dropAt(e);
    if(box) place(Number(box.dataset.cell),d.mask);
    else {clearPick();draw()}
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(name,stopDrag);
  function showMap(){
    $('#map-rows').innerHTML=[1,2,3].map(k=>'<div class="map-tier"><h3>'+k+' trait'+(k===1?'':'s')+'</h3><div class="map-buttons">'+
      levels.slice((k-1)*6,k*6).map(([id],j)=>{
        const i=(k-1)*6+j;
        return '<button data-level="'+(i+1)+'" class="'+(level.index===i?'active':'')+'" aria-label="Level '+(i+1)+', '+catalog[id].name+(save.solved[i]?', solved':'')+'">'+
          '<span>'+(i+1)+'</span><svg class="portrait" aria-hidden="true" viewBox="0 0 320 240">'+portrait(id,[0,0,0],'sample'+i)+'</svg>'+(save.solved[i]?check:'')+'</button>';
      }).join('')+'</div></div>').join('');
    map.showModal();
    map.querySelector('.active')?.focus({preventScroll:true});
  }
  $('#levels').onclick=showMap;
  $('#close-map').onclick=()=>map.close();
  map.addEventListener('close',()=>$('#map-rows').replaceChildren());
  map.addEventListener('click',e=>{
    const jump=e.target.closest('[data-level]');
    if(jump){map.close();load(Number(jump.dataset.level)-1)}
    else if(e.target===map && !map.matches(':hover'))map.close();
  });
  $('#retry').onclick=()=>load(level.index,true);
  $('#full').hidden=!document.fullscreenEnabled;
  $('#full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{say('Fullscreen is unavailable.')}
  };
  document.addEventListener('fullscreenchange',()=>{
    $('#full').title=document.fullscreenElement?'Exit fullscreen':'Fullscreen';
    $('#full').setAttribute('aria-label',$('#full').title);
  });
  document.addEventListener('keydown',e=>{
    if(map.open || e.repeat)return;
    if(e.key==='Escape'){clearPick();draw()}
    if(e.key==='ArrowRight' && $('#next'))next();
  });
  load(valid(requested())?requested():valid(save.current)?save.current:0);
})();
