(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const game = $('#game'), map = $('#map'), restart = $('#new-game-dialog');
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
  const freshGame = () => ({solved:[],games:[],current:0});
  let save;
  try {save=JSON.parse(localStorage.getItem(key))} catch {}
  if(!save || !Array.isArray(save.solved) || !Array.isArray(save.games)) save=freshGame();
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
      cached.round>=0 && cached.round<Math.max(1,level.rounds.length)) ? cached : {filled:[],round:0,correct:false};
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
  const placing = () => single() || !!level.grid;
  const round = () => level.rounds[state.round];
  const score = () => placing() ? state.filled.length : state.round+Number(state.correct);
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
    const size=sq.topLetters.length, col=n%size, row=Math.floor(n/size);
    const upper=sq.topLetters[col], left=sq.sideLetters[row];
    // Keep the parent's color when the capital letter is written first at each locus.
    const pairs=Array.from(upper,(letter,i)=>{
      const a='<b class="a">'+letter+'</b>', b='<b class="b">'+left[i]+'</b>';
      return '<span>'+(letter===genotype[2*i]?a+b:b+a)+'</span>';
    });
    const pair='<span class="pair">'+pairs.join('')+'</span>';
    const target=placing()?cell===n:round().targets[t]===n;
    const matched=placing()?state.filled.includes(n):target && state.correct;
    const cls='box'+(target?' target':'')+(matched?' matched':'')+(wrong?.n===n && placing()?' error':'');
    const loc='Row '+(row+1)+', column '+(col+1)+', '+genotype;
    const attrs='class="'+cls+'" data-cell="'+n+'" data-genotype="'+genotype+'"';
    if (!placing()) return '<div '+attrs+' role="img" aria-label="'+loc+(target?', highlighted':'')+'">'+pair+(matched?check:'')+'</div>';
    const mask=data.mask;
    return '<button '+attrs+' aria-label="'+loc+(matched?', '+level.describe(mask).join(', ')+', matched':'')+'" aria-pressed="'+target+'" '+(matched?'disabled':'')+'>'+pair+
      (matched?pic(mask)+check:'<svg class="slot" aria-hidden="true" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><path d="M22 14v16m-8-8h16"/></svg>')+'</button>';
  }
  function square(sq,t){
    const size=sq.topLetters.length;
    const name=level.grid?'4 by 4, '+level.squares.map(s=>s.trait.name).join(' and '):sq.trait.name;
    const row = (letter,i) => '<span class="allele b">'+letter+'</span>'+
      sq.topLetters.map((_,j)=>box(sq,t,i*size+j)).join('');
    return '<div class="square" role="group" aria-label="'+name+' Punnett square"><span class="cross">×</span>'+
       sq.topLetters.map(l=>'<span class="allele a">'+l+'</span>').join('')+sq.sideLetters.map(row).join('')+'</div>';
  }
  function stamp(bit,trait){
    return '<b class="gene g'+bit+'">'+allele(trait,bit)+'</b>';
  }
  function odds(mask){
    if(!level.grid || !done()) return '';
    const count=level.grid.cells.filter(c=>c.mask===mask).length;
    return '<span class="odds">'+count+' / '+level.total+'<span> = '+(100*count/level.total)+'%</span></span>';
  }
  function options(){
    const trait=level.squares[0].trait;
    const masks=single()?['0','1']:level.options;
    return '<div class="options">'+masks.map(mask=>{
      const win=!placing() && state.correct && mask===round().mask;
      const stateClass=win?' winner':wrong?.mask===mask?' error':mask===choice?' picked':'';
      const model=level.index===0?'<small class="example">'+(mask==='0'?'CC · Cc':'cc')+'</small>':'';
      return '<button class="choice'+stateClass+'" data-choice="'+mask+'" aria-label="'+
        (single()?(mask==='0'?'Dominant, ':'Recessive, '):'')+level.describe(mask).join(', ')+'" '+
        (placing()?'aria-pressed="'+(mask===choice)+'" ':'')+((done()||state.correct)?'disabled':'')+'>'+pic(mask)+
        (single()?'<span class="feature"><span>'+stamp(mask,trait)+(mask==='0'?'Dominant':'Recessive')+'</span><strong>'+label(trait,mask)+'</strong>'+model+'</span>':'')+
        odds(mask)+
        (win?check:'')+'</button>';
    }).join('')+'</div>';
  }
  function instruction(){
    if(done()) return allSolved()?'All '+N+' levels solved!':'Level complete!';
    if(!placing() && state.correct) return 'That’s a match!';
    if(wrong) {
      if(single()){
        const sq=level.squares[0], d=sq.cells[wrong.n];
        return d.genotype+' → '+label(sq.trait,String(d.recessive));
      }
      return 'Check '+level.squares[wrong.trait].trait.name.toLowerCase()+'.';
    }
    if(!placing()) return level.count===2?'Pick one picture for both gold boxes.':'Pick one picture for all 3 gold boxes.';
    if(choice!==null) return 'Tap a matching box.';
    if(cell!==null) return 'Choose the matching picture.';
    return level.grid?'Drag a picture to a box, or tap both.':'Tap a picture, then a box.';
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
  function gridLayout(){
    const key = ['0','1'].map(bit=>
      '<div class="trait-col"><strong>'+(bit==='0'?'Dominant':'Recessive')+'</strong>'+
      level.squares.map(({trait},i)=>'<span class="'+(i===wrong?.trait?'hint':'')+'">'+stamp(bit,trait)+label(trait,bit)+'</span>').join('')+'</div>'
    ).join('');
    return '<section class="panel large-board"><div class="cross-parents">'+parent('top')+'<span>×</span>'+parent('side')+'</div>'+square(level.grid,0)+'</section>'+
      '<section class="hand panel"><div class="heading"><h1>'+level.species.name+'</h1>'+feedback()+'</div>'+
      '<div class="trait-key">'+key+'</div>'+options()+meter()+'</section>';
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
  function trace(n){
    if(!level.grid) return;
    const size=level.grid.topLetters.length;
    game.querySelectorAll('.allele.a').forEach((el,i)=>el.classList.toggle('source',n!=null && i===n%size));
    game.querySelectorAll('.allele.b').forEach((el,i)=>el.classList.toggle('source',n!=null && i===Math.floor(n/size)));
  }
  function draw(){
    if(done()){save.solved[level.index]=true;store()}
    $('#current').textContent='Level '+(level.index+1)+' / '+N;
    $('#progress').innerHTML=levels.map((_,i)=>'<i class="'+(level.index===i?'here':save.solved[i]?'yes':'')+'"></i>').join('');
    game.className=level.grid?'dihybrid':single()?'single':'multi n'+level.count;
    const focus=document.activeElement, keyboard=focus?.matches(':focus-visible') && game.contains(focus);
    game.innerHTML=level.grid?gridLayout():single()?singleLayout():multiLayout();
    trace(cell ?? wrong?.n);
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
    const expected=(level.grid||level.squares[0]).cells[n].mask;
    if (expected===mask){
      state.filled.push(n);store();
    }else wrong={n,mask,trait:[...mask].findIndex((v,i)=>v!==expected[i])};
    draw();
    if(!wrong){
      const target=game.querySelector('[data-cell="'+n+'"]');
      target.classList.add('just');
      say((done()?instruction():'Matched. ')+score()+' of '+level.total+'.');
    }
  }
  function choose(mask){
    if (done()||state.correct) return;
    wrong=null;
    if (placing()){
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
      return askNewGame();
    }
    if(!state.correct)return;
    state.round++;state.correct=false;clearPick();store();draw();
  }
  game.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if (!btn || btn.disabled) return;
    if(btn.id==='next')return next();
    if('choice' in btn.dataset)return choose(btn.dataset.choice);
    if('cell' in btn.dataset && placing()){
      const n=Number(btn.dataset.cell); wrong=null;
      if(choice!==null)return place(n,choice);
      cell=cell===n?null:n;draw();
    }
  });
  // Taps and drags share the same placement check. No native HTML drag is required on touchscreens.
  game.addEventListener('pointerdown',e=>{
    const source=e.target.closest('[data-choice]');
    if (!e.isPrimary || e.button!==0 || !placing() || !source || source.disabled) return;
    drag={source,mask:source.dataset.choice,x:e.clientX,y:e.clientY,id:e.pointerId};
    source.setPointerCapture(e.pointerId);
  });
  // Prevent a quick drag from starting momentum scrolling and swallowing the next tap.
  game.addEventListener('touchmove',e=>{
    if(drag && e.cancelable) e.preventDefault();
  },{passive:false});
  const dropAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-cell]:not(:disabled)');
  game.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
      drag.ghost=document.createElement('div'); drag.ghost.className='ghost';drag.ghost.innerHTML=pic(drag.mask);
      document.body.append(drag.ghost);drag.source.classList.add('carried');
    }
    drag.ghost.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-55%)';
    const hovered=dropAt(e);
    if(hovered!==drag.over){
      drag.over?.classList.remove('over');drag.over=hovered;drag.over?.classList.add('over');
      trace(hovered?Number(hovered.dataset.cell):cell);
    }
  });
  function stopDrag(e){
    if(drag?.id!==e.pointerId)return;
    const d=drag;drag=null;d.source.classList.remove('carried');d.over?.classList.remove('over');
    if(!d.ghost)return;
    d.ghost.remove();
    if(e.type!=='pointerup'){trace(cell);return}
    const box=dropAt(e);
    if(box) place(Number(box.dataset.cell),d.mask);
    else {clearPick();draw()}
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(name,stopDrag);
  function showMap(){
    $('#map-rows').innerHTML=[1,2,3,4].map(k=>'<div class="map-tier"><h3>'+(k===4?'4 × 4 · Two traits':k+' trait'+(k===1?'':'s'))+'</h3><div class="map-buttons">'+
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
  function askNewGame(){
    restart.showModal();
    $('#cancel-new').focus({preventScroll:true});
  }
  $('#retry').onclick=()=>{
    save.solved[level.index]=false;
    load(level.index,true);
    const message=$('.prompt');
    message.textContent='Level '+(level.index+1)+' reset.';
    say(message.textContent);
    setTimeout(()=>{if(message.isConnected) message.textContent=instruction()},1200);
  };
  $('#new-game').onclick=askNewGame;
  $('#cancel-new').onclick=()=>restart.close();
  $('#confirm-new').onclick=()=>{
    restart.close();
    save=freshGame();
    load(0);
    say('New game. Level 1. '+instruction());
  };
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
    if(map.open || restart.open || e.repeat)return;
    if(e.key==='Escape'){clearPick();draw()}
    if(e.key==='ArrowRight' && $('#next'))next();
  });
  load(valid(requested())?requested():valid(save.current)?save.current:0);
})();
