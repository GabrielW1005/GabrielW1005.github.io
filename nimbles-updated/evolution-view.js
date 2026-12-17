import {BODY_TRAITS,bodyChoiceName,changedDNA,morphology} from './morphology.js?v=20261217anatomy';
import {TRAITS} from './data.js?v=20261213orders';
import {growthProfile,traitStats,chooseBodyMutation,pendingBodyChange,MUTATIONS, getMutationLevel, maturityAge, mutationChoices, mutationCost, missingResearch} from './evolution.js?v=20261217anatomy';
import {coatAppearance, backgroundColor, backgroundName} from './appearance-genetics.js?v=20261217anatomy';

const traitById = new Map(TRAITS.map(trait => [trait.key, trait]));
const mutationById = new Map(MUTATIONS.map(m => [m.id, m]));
const points = n => n + (n === 1 ? ' point' : ' points');
const pair = level => [Number(level > 0), Number(level > 1)];

// Compact descriptions stay legible even when a full retuning row is present.
const effects = {
  coat: ['A matching coat helps offspring escape notice.', 'The same color may stand out on water or snow.'],
  camo: ['Matching markings help offspring hide. Level 2 opens Chameleon research.', 'Camouflage uses energy and weakens with movement.'],
  chameleon: ['Use Hide to match local colors for 8 seconds. Nimbles can also hide on their own when threatened.', 'Costs 6 energy and takes 40 seconds to recharge.'],
  display: ['A bolder ornament helps mature males attract a mate.', 'Predators can spot a showy male from farther away.'],
  spines: ['Quills soften hits and prick nearby attackers.', 'Extra weight slows movement and increases food needs.'],
  venom: ['A venomous bite keeps hurting the target after the strike.', 'Venom takes time to work and costs food to produce.'],
  sail: ['A sail along the back helps offspring release heat.', 'Extra heat loss in winter and a greater need for water.'],
  armor: ['Plates protect offspring from bites and strikes.', 'A heavier body moves more slowly and uses more food.'],
  size: ['Larger offspring gain health and store more energy.', 'They need more food and run more slowly.'],
  leap: ['Press Q to leap away from danger or cross shallow water.', 'Each leap costs energy and water, then needs a cooldown.'],
  burrow: ['Press E to hide underground and reduce damage.', 'Digging costs energy. Hidden Nimbles cannot eat.'],
  alarm: ['Press R to startle nearby predators and help others escape.', 'A call uses energy and gives away the caller’s position.'],
  fertility: ['Parents recover sooner after producing offspring.', 'Both pregnancy and budding require more energy.'],
  asexual: ['One parent can produce a nearly identical offspring by budding.', 'Budding uses more energy and adds little genetic variation.'],
  longevity: ['New offspring get longer lives to explore and reproduce.', 'Maintaining a longer-lived body takes more food each day.'],
  coldTolerance: ['The colony can better withstand freezing conditions.', 'Cold resilience costs food and traps extra body heat.'],
  heatTolerance: ['The colony tolerates hotter weather with less damage.', 'Cooling takes extra water and food.'],
  seasonalBreeding: ['Females stay fertile longer in each cycle, even in winter.', 'Winter breeding requires extra food energy.'],
  claws: ['Sharp claws strengthen attacks and defensive strikes.', 'Claws cost food to maintain. A hunt can lead to injury.'],
};

// Each card shows the same reference adult, modified only by the illustrated
// trait. No DNA or live actions are changed by inspecting an upgrade.
function example(base, mutation, level) {
  const genes = {...base.genes};
  if (mutation.kind === 'trait') genes[mutation.id] = pair(level);
  return {
    ...base, genes, age: maturityAge('nimble'), pregnancy: null, sex: mutation.id === 'display' ? 'M' : 'F',
    action: mutation.id === 'display' ? 'courting' : 'resting',
    vx: 0, vy: 0, attack: 0, flash: 0, eatTime: 0, defendTime: 0, burrowTime: 0,
    alarmTime: 0, flashTime: 0, drinkTime: 0, chameleonTime: mutation.id === 'chameleon' ? 6 : 0,
  };
}

const palettes = {
  alpine: ['#81bfdf','#fff6d5','#6997ba','#a9cadb','#e3f0ec','#aacbcf'],
  coast: ['#7abcd8','#ffe4a1','#5688ac','#8cbbc3','#7ac6cc','#408ba8'],
  sunset: ['#f7a68a','#ffe7b0','#ba7869','#e8aa7a','#efd390','#a68051'],
  forest: ['#6eaac3','#ffefd1','#357c83','#62a09a','#b5ca8b','#588a60'],
  meadow: ['#82c5df','#fff3bc','#65979a','#93b285','#d6d98f','#98ad5c'],
};

function landscapeFor(id, background) {
  if (background) {
    if (background.includes('pond')) return 'coast';
    if (background.includes('snow')) return 'alpine';
    if (/scrub|savanna|basin|autumn/.test(background)) return 'sunset';
    if (/grass|reed/.test(background)) return 'meadow';
    return 'forest';
  }
  if (['fur','coldTolerance','seasonalBreeding','fat'].includes(id)) return 'alpine';
  if (['webbing','leap','tail','coat'].includes(id)) return 'coast';
  if (['ears','heatTolerance','sail','claws','display','alarm'].includes(id)) return 'sunset';
  if (['camo','burrow','spines','venom','horns','armor'].includes(id)) return 'forest';
  return 'meadow';
}

function paintScene(canvas, id, base, state) {
  const ctx = canvas.getContext('2d');
  const usesLocalColor = id === 'camo' || id === 'chameleon';
  const theme = landscapeFor(id,usesLocalColor && backgroundName(base,state));
  const [sky,light,far,near,ground,shade] = palettes[theme];
  const gradient = ctx.createLinearGradient(0,0,0,125);
  gradient.addColorStop(0,sky);
  gradient.addColorStop(1,light);
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,400,180);
  const oval = (x,y,rx,ry,color,angle=0) => {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const polygon = (color, vertices) => {
    ctx.beginPath();
    for (const [x,y] of vertices) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
  };
  oval(323,63,38,38,'#fff0b46b');
  oval(323,63,28,28,'#fff5c3');
  for (const [x,y,size] of [[72,56,1],[203,45,.55],[363,84,.75]]) {
    oval(x,y,42*size,5*size,'#fff9eaca');
    oval(x-10*size,y-5*size,15*size,9*size,'#fff9eaca');
    oval(x+7*size,y-7*size,11*size,10*size,'#fff9eaca');
  }
  polygon(far,[[0,54],[75,100],[127,66],[198,123],[300,91],[360,103],[400,73],[400,180],[0,180]]);
  if (theme === 'alpine') polygon('#f3f8f7',[[97,86],[127,66],[154,88],[131,82],[119,89],[118,80]]);
  polygon(near,[[0,107],[54,89],[164,119],[266,109],[358,91],[400,95],[400,180],[0,180]]);
  if (theme === 'forest' || theme === 'alpine') {
    for (const [x,y,h] of [[24,134,93],[52,134,52],[89,136,78],[303,142,61],[378,130,92],[343,137,49]]){
      for(let layer=0;layer<3;layer++) {
        const width = h*(.16+layer*.05), top=y-h+layer*h*.19;
        polygon(layer===0?near:far,[[x,top],[x+width,top+h*.52],[x-width,top+h*.52]]);
      }
    }
  }
  oval(214,184,450,63,usesLocalColor ? backgroundColor(base,state) : ground);
  oval(184,147,104,8,shade+'55');
  if (theme === 'coast') {
    for (let i=0;i<19;i++) oval(i*83%410,131+i*31%44,4+i%5*3,1.1,'#ffffff80');
  } else {
    for(const x of [7,21,49,78,283,331,350,382,396]){
      const y=176-(x*13)%24;
      oval(x,y,5,8+x%10,shade,.5);
      oval(x-9,y+2,4,13,shade,-.65);
      oval(x+7,y+7,3,10,shade,.92);
      if (x%2===1) oval(x+3,y-9,3.6,3.6,'#fff1bb');
    }
  }
  if (id === 'burrow') oval(206,144,70,13,'#6c5949');
  if (id === 'alarm' || id === 'leap' || id === 'legs') {
    ctx.strokeStyle='#fffde0';
    ctx.lineWidth=4;
    ctx.lineCap='round';
    for (let i=0;i<3;i++) {
      ctx.beginPath();
      if (id === 'alarm') ctx.arc(250,93,34+i*14,-.7,.7);
      else {
        ctx.moveTo(68+i*11,79+i*14);
        ctx.lineTo(117+i*6,74+i*14);
      }
      ctx.stroke();
    }
  }
  if (['fertility','asexual','seasonalBreeding','longevity'].includes(id)) {
    ctx.fillStyle = '#d9554e';
    ctx.beginPath();
    ctx.moveTo(277,82);
    ctx.bezierCurveTo(245,62,270,49,277,64);
    ctx.bezierCurveTo(284,49,309,62,277,82);
    ctx.fill();
  }
}

function targetOptions(mutation, level, base, selected){
  const trait = traitById.get(mutation.id);
  return Array.from({length:level+1},(_,n)=>{
    const name = mutation.id === 'coat' ? coatAppearance(example(base,mutation,n)).name : trait.names[n];
    return `<option value="${n}" ${n===selected?'selected':''}>${name} · ${n}</option>`;
  }).join('');
}

function card(state, mutation, base, draft) {
  const {id,name,kind,maxLevel} = mutation;
  const ev = state.evolution;
  const level = getMutationLevel(state,id);
  const maxed = level===maxLevel;
  const cost = mutationCost(state,id);
  const affordable = ev.points>=cost;
  const missing = missingResearch(state,mutation);
  const allowed = ev.choicesPending && !maxed && affordable && !missing;
  const [benefit,expense] = effects[id] || [mutation.description,mutation.tradeoff];
  const target = draft.get(id) ?? ev.targets?.[id] ?? level;
  const retune = level>0 && kind==='trait';
  let action = 'Fully researched';
  if(!maxed){
    if(missing) action = 'Needs '+missing.name+' level '+missing.level;
    else if(!ev.choicesPending) action = 'Next level · '+points(cost);
    else if(!affordable) action = 'Requires '+points(cost);
    else action = (level?'Level up':'Choose')+' · '+points(cost);
  }
  const badge = missing ? 'Locked · '+points(cost) : kind==='trait'?'Inherited trait':'Colony ability';
  const status = missing
    ? `<button class="evo-prerequisite" data-go-research="${missing.id}" aria-label="View ${missing.name} research">View ${missing.name} →</button>`
    : `<span class="evo-level">${maxed?'Max level':'Level '+level+' / '+maxLevel}</span>`;
  return `<article class="evo-card" aria-labelledby="evo-title-${id}">
    <div class="evo-illustration">
      <canvas width="400" height="180" data-scene="${id}" aria-hidden="true"></canvas>
      <canvas width="288" height="176" data-preview="${id}" aria-label="${name} adult preview"></canvas>
      <span class="evo-type">${badge}</span>
    </div>
    <div class="evo-description">
      <div class="evo-title"><h3 id="evo-title-${id}">${name}</h3>${status}</div>
      <p class="evo-benefit">${benefit}</p>
      <p class="evo-cost"><b>Trade-off</b> ${expense}</p>
    </div>
    <div class="evo-actions">
      <button data-mutation="${id}" aria-label="${name} · ${action}" ${allowed?'':'disabled'}>${action}</button>
      ${retune?`<div class="evo-retune">
        <select data-target="${id}" aria-label="${name} target for future offspring" ${ev.choicesPending?'':'disabled'}>${targetOptions(mutation,level,base,target)}</select>
        <button data-retune="${id}" aria-label="Retune ${name} for 1 point" ${!ev.choicesPending||ev.points<1||target===(ev.targets?.[id]??level)?'disabled':''}>Retune · 1 pt</button>
      </div>`:''}
    </div>
  </article>`;
}

const bodyNotes={
  neck:'Longer necks improve sight and reach. They cost energy.',
  length:'Longer trunks add reach and mass. They use more food.',
  weight:'Heavier builds add strength and health but slow movement.',
  maleSize:'Larger males gain strength but need more food. Either parent can pass this trait on.',
  femaleSize:'Larger females gain strength but need more food. Either parent can pass this trait on.',
  ornament:'A male’s ornament grows as he matures. Mates and predators can spot a bold display.',
  pattern:'Both sexes inherit markings. Coat and habitat colors still govern camouflage.',
  color:'Strong contrast helps males attract a mate. It can also attract predators.'
};

function showBodyLab(board,{state,base,paintPortrait,onBody,feedback,clock}){
 const ev=state.evolution,queued=pendingBodyChange(state);
 const find=id=>board.querySelector('#'+id);
 const portrait=id=>`<div class="evo-illustration">
    <canvas width="400" height="180" data-scene="${id}" aria-hidden="true"></canvas>
    <canvas width="288" height="176" data-preview="${id}" aria-label="${id} · adult example"></canvas>
    <div class="body-comparison"><span class="evo-type" id="body${id}"></span>
       <span class="body-gauge" id="measure${id}"></span>
    </div>
 </div>`;
 board.innerHTML=`<article class="body-tuner">
   <div class="tuner-portraits">${portrait('Before')}${portrait('After')}</div>
   <div class="tuner-controls">
     <div class="tuner-select">
       <select id="bodyTrait" aria-label="Body trait">${BODY_TRAITS.map(t=>`<option value="${t.key}">${t.name}</option>`).join('')}</select>
       <select id="bodyAmount" aria-label="Proposed change"></select>
     </div>
     <p id="bodyTradeoff"></p>
     <p class="tuner-note">Adult examples only. You choose a change in the game. In nature, mutations arise by chance.</p>
     <button id="applyBody" class="primary">Confirm change · 1 point</button>
   </div>
 </article>`;
 const trait=find('bodyTrait'),amount=find('bodyAmount'),apply=find('applyBody');
 for(const c of board.querySelectorAll('[data-scene]'))paintScene(c,'body',base,state);
 function preview(){
   const item=BODY_TRAITS.find(t=>t.key===trait.value);
   const change={key:item.key,value:Number(amount.value)};
   const sex=['maleSize','ornament','color'].includes(item.key)?'M':item.key==='femaleSize'?'F':base.sex||'F';
   const before={...example(base,{kind:'body'},0),sex};
   const after={...before,bodyDNA:changedDNA(before.bodyDNA,change)};
   for(const [name,e] of [['Before',before],['After',after]]){
     const value=morphology(e)[item.key];
     const badge=find('body'+name),measure=find('measure'+name);
     badge.textContent=name+' · '+(item.options?item.options[value]:value+' / 100');
     badge.classList.toggle('body-swatch',item.key==='color');
     if(item.key==='color')badge.style.setProperty('--signal',morphology(e).accent||coatAppearance(e).accent);
     measure.hidden=!!item.options;
     if(!item.options){
       const size=growthProfile(e);
       measure.textContent=item.key==='neck'?size.neckLengthCm.toFixed(1)+' cm':
        item.key==='weight'?'Mass '+traitStats(e,state).mass.toFixed(2):size.bodyLengthCm.toFixed(1)+' cm';
     }
     paintPortrait(board.querySelector(`[data-preview="${name}"]`),e,false);
   }
   const changed=morphology(before)[item.key]!==morphology(after)[item.key];
   find('bodyTradeoff').textContent=bodyNotes[item.key];
   apply.disabled=!ev.choicesPending||ev.points<1||!!queued||!changed;
   feedback.textContent=queued?'Next conception · '+bodyChoiceName(queued):
      !ev.choicesPending?'Next choice in '+clock(ev.nextAt-state.time)+' of habitat time.':
      !changed?'Already shown. Choose a different change.':
      'Next conception · '+bodyChoiceName(change);
   apply.onclick=()=>onBody(chooseBodyMutation(state,change.key,change.value));
 }
 trait.onchange=()=>{
   const item=BODY_TRAITS.find(t=>t.key===trait.value),current=morphology(base)[item.key];
   amount.innerHTML=item.options?item.options.map((name,i)=>`<option value="${i}">${name}</option>`).join(''):
     '<option value="10">Increase +10</option><option value="-10">Decrease −10</option>';
   amount.value=String(queued?.key===item.key?queued.value:item.options?(current+1)%item.options.length:current===100?-10:10);
   preview();
 };
 amount.onchange=preview;
 if(queued)trait.value=queued.key;
 trait.onchange();
}

function historyPage(entries, clock) {
  if (!entries.length) return `<div class="evo-empty"><h3>Your lineage begins here</h3>
    <p>Choose your first upgrade to record it in the colony’s history.</p></div>`;
  return `<div class="evo-log">${entries.map(item=>{
    const label = item.body?bodyChoiceName(item):mutationById.get(item.id).name;
    const detail = item.body?(item.pending?'Queued':'Inherited'):item.target===undefined ? 'Level '+item.level : 'Retuned to '+item.target;
    return `<div class="evo-log-row"><span>${clock(item.time)}</span><strong>${label}</strong><span>${detail}</span><b>${points(item.cost)}</b></div>`;
  }).join('')}</div>`;
}

export function mountEvolution(container,{state,tab,base,paintPortrait,clock,onChoose,onRetune,onBank,onBody}){
  const ev=state.evolution;
  const pending=ev.choicesPending;
  const history=[...ev.history,...(ev.retunes||[]),...(ev.bodyChanges||[]).map(b=>({...b,body:true,cost:1}))].sort((a,b)=>b.time-a.time);
  const researched=MUTATIONS.filter(m=>getMutationLevel(state,m.id)>0);
  const recommended=mutationChoices({...state,evolution:{...ev,choicesPending:true}});
  const showSuggestions=Boolean((pending && recommended.length) || !researched.length);
  const featured=showSuggestions?recommended:researched;
  const drafts=new Map();
  let page=0;
  let capacity=0;
  const byId=id=>container.querySelector('#'+id);
  container.innerHTML=`<div class="evo-lab">
    <div class="evo-toolbar">
      <div class="evo-tabs" role="group" aria-label="Evolution views">
        <button data-evo="choices">${showSuggestions?'Suggested':'Researched'}</button>
        <button data-evo="all">All<span> upgrades</span></button>
        <button data-evo="body">Body</button>
        <button data-evo="history">History</button>
      </div>
      <strong class="evo-balance"><span aria-hidden="true">✦</span> ${points(ev.points)}</strong>
    </div>
    <div id="evoBoard"></div>
    <div id="evoNavigation" aria-label="Browse choices">
      <button id="evoBack">Back</button>
      <span id="evoIndex" aria-live="polite"></span>
      <select id="evoJump" aria-label="Jump to an upgrade"></select>
      <button id="evoNext">Next</button>
    </div>
    <div class="evo-bottom">
      <p id="mutationFeedback" role="status"></p>
      <button id="bankBtn">${pending?'Save points for later':'Return to habitat'}</button>
    </div>
  </div>`;
  const board=byId('evoBoard');
  const tabs=container.querySelectorAll('[data-evo]');
  const jump=byId('evoJump');
  const feedback=byId('mutationFeedback');
  const items=()=>tab==='body'?[]:tab==='history'?history:tab==='all'?MUTATIONS:featured;

  function perPage(){
    const {width,height}=board.getBoundingClientRect();
    if(tab==='body')return 1;
    if(tab==='history')return Math.max(1,Math.floor(height/(width<500?64:52)));
    if(height<285 || width<580)return 1;
    return width<870 ? 2 : 3;
  }

  function paint(mutation,level){
    const portrait=board.querySelector(`[data-preview="${mutation.id}"]`);
    const specimen=example(base,mutation,level);
    paintPortrait(portrait,specimen,mutation.id==='camo'||mutation.id==='chameleon');
  }

  function render(){
    const list=items();
    capacity=perPage();
    const pages=Math.max(1,Math.ceil(list.length/capacity));
    page=Math.min(page,pages-1);
    const offset=page*capacity;
    const shown=list.slice(offset,offset+capacity);
    for(const button of tabs)button.setAttribute('aria-pressed',String(button.dataset.evo===tab));
    byId('evoNavigation').hidden=pages===1;
    byId('evoBack').disabled=page===0;
    byId('evoNext').disabled=page===pages-1;
    const label=`${page+1} / ${pages}`;
    byId('evoIndex').textContent=label;
    jump.hidden=tab!=='all';
    if(tab==='all'){
      jump.innerHTML=`<option value="">Jump to…</option>`+list.map((m,i)=>`<option value="${i}">${m.name}</option>`).join('');
    }
    if(tab==='body'){
      showBodyLab(board,{state,base,paintPortrait,onBody,feedback,clock});
      return;
    }
    if(tab==='history'){
      board.innerHTML=historyPage(shown,clock);
      feedback.textContent='In nature, mutations arise by chance. Natural selection acts over generations.';
      return;
    }
    const canRetune=pending && shown.some(m=>m.kind==='trait'&&getMutationLevel(state,m.id)>0);
    feedback.textContent=!pending ? 'Next choice in '+clock(ev.nextAt-state.time)+' of habitat time.' :
      canRetune ? 'Choose an upgrade or retune a trait for future offspring.' :
        'Choose one upgrade. Inherited traits affect future offspring.';
    board.innerHTML=shown.map(m=>card(state,m,base,drafts)).join('');
    for(const mutation of shown){
      const level=getMutationLevel(state,mutation.id);
      paintScene(board.querySelector(`[data-scene="${mutation.id}"]`),mutation.id,base,state);
      paint(mutation,drafts.get(mutation.id)??Math.min(level+1,mutation.maxLevel));
    }
    for(const button of board.querySelectorAll('[data-go-research]')){
      button.onclick=()=>jumpTo(MUTATIONS.indexOf(mutationById.get(button.dataset.goResearch)));
    }
    for(const button of board.querySelectorAll('[data-mutation]'))button.onclick=()=>onChoose(button.dataset.mutation);
    for(const button of board.querySelectorAll('[data-retune]'))button.onclick=()=>onRetune(button.dataset.retune,drafts.get(button.dataset.retune));
    for(const select of board.querySelectorAll('[data-target]')){
      select.onchange=()=>{
        const id=select.dataset.target,target=Number(select.value);
        const original=ev.targets?.[id]??getMutationLevel(state,id);
        const changed=target!==original;
        if(changed)drafts.set(id,target);
        else drafts.delete(id);
        board.querySelector(`[data-retune="${id}"]`).disabled=!pending||ev.points<1||!changed;
        const mutation=mutationById.get(id);
        paint(mutation,changed?target:Math.min(getMutationLevel(state,id)+1,mutation.maxLevel));
      };
    }
  }

  for(const button of tabs){
    button.onclick=()=>{tab=button.dataset.evo;page=0;render();};
  }
  byId('bankBtn').onclick=onBank;
  byId('evoBack').onclick=()=>{page--;render();};
  byId('evoNext').onclick=()=>{page++;render();};
  function jumpTo(index){
    tab='all';
    page=Math.floor(index/capacity);
    render();
    const article=board.querySelector(`[data-mutation="${MUTATIONS[index].id}"]`).closest('article');
    article.classList.add('evo-found');
    article.tabIndex=-1;
    article.focus({preventScroll:true});
  }
  jump.onchange=()=>{if(jump.value!=='')jumpTo(Number(jump.value));};
  render();
  const observer=new ResizeObserver(()=>{
    if(board.getBoundingClientRect().width && capacity!==perPage()){
      page=Math.floor(page*capacity/perPage());
      render();
    }
  });
  observer.observe(board);
  return {dispose(){observer.disconnect();}};
}
