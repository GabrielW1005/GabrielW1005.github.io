import {applyBody,DEFAULT_BODY,ORNAMENTS,PATTERNS,ACCENTS} from './morphology.js?v=20261217anatomy';
import {bodyControls,studioTabs,renderBodyControls,randomBody,focusMeasure} from './morphology-ui.js?v=20261217anatomy';
import {STARTING_POINTS,COAT_PALETTE,applyFounderCoat,coatMatch,backgroundName} from './appearance-genetics.js?v=20261217anatomy';
import {TRAITS,HABITATS,ANIMALS} from './data.js?v=20261213orders';
import {traitStats,maturityAge,growthProfile} from './evolution.js?v=20261217anatomy';
import {MAP_PRESETS,DIFFICULTIES,START_SITES} from './expedition.js?v=20261217anatomy';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clampLevel=value=>Math.max(0,Math.min(2,Math.floor(Number(value)||0)));
const blankProfile=()=>Object.fromEntries(TRAITS.map(trait=>[trait.key,0]));
const budgetOf=profile=>TRAITS.reduce((sum,trait)=>sum+(trait.key==='coat'?0:clampLevel(profile[trait.key])),0);
const profileValue=(key,value)=>key==='coat'
 ?Math.max(0,Math.min(COAT_PALETTE.length-1,Math.floor(Number(value)||0)))
 :clampLevel(value);
const previewState=level=>({level,habitat:HABITATS[level]||HABITATS[0],evolution:{levels:{}},season:{index:0}});
function matchingCoat(level){
 const state=previewState(level),founder={type:'nimble',sex:'F',age:maturityAge('nimble'),x:0,y:0,genes:{}};
 let best=0,top=-1;
 for(const coat of COAT_PALETTE){
  applyFounderCoat(founder,coat.id);
  const match=coatMatch(founder,state);
  if(match>top){best=coat.id;top=match;}
 }
 return best;
}
export const STARTER_DIETS=[
 {id:'herbivore',name:'Herbivore · plants',symbol:'❧',description:'Eat grasses, fruit, berries, and other edible plants efficiently. Meat cannot refill food energy. Defensive horns or spines can still protect a plant-eater.'},
 {id:'carnivore',name:'Carnivore · meat',symbol:'⋔',description:'Catch animals for food; plants cannot refill food energy. Carnivores start with hunting teeth, and claws and speed help them catch a meal. Failed chases spend energy.'},
 {id:'omnivore',name:'Omnivore · plants + meat',symbol:'◒',description:'Eat both plants and captured animals, with less food energy from each meal than a specialist. Claws improve hunting; flexible food choices help when one supply runs low.'}
];
const validDiet=value=>STARTER_DIETS.some(d=>d.id===value)?value:'omnivore';

/** Diet-specific suggestions retain climate protection before spending on extras. */
export function recommendedFounderProfile(level=0,diet='omnivore'){
 const map=MAP_PRESETS.find(item=>item.level===level)||MAP_PRESETS[0],habitat=HABITATS[level]||HABITATS[0];
 diet=validDiet(diet);
 const wanted={...blankProfile(),display:1,...(map?.recommended||{}),coat:matchingCoat(level)};
 if(diet==='omnivore')wanted.claws=Math.max(1,clampLevel(wanted.claws));
 if(diet==='carnivore'){
  wanted.claws=Math.max(1,clampLevel(wanted.claws));
  wanted.legs=Math.max(1,clampLevel(wanted.legs));
 }else if(diet==='herbivore'){
  wanted.claws=0;wanted.venom=0;
  wanted.legs=Math.max(1,clampLevel(wanted.legs));
  wanted.horns=Math.max(1,clampLevel(wanted.horns));
 }
 const climate=habitat.temp<10?['fur','fat','size']:habitat.temp>29?['ears','sail']:[];
 const travel=[1,5,8].includes(level)?['webbing']:[];
 const feeding=diet==='carnivore'?['claws','legs']:diet==='herbivore'?['legs','horns','spines']:['legs','claws'];
 const priorities=[...new Set([...climate,...travel,...feeding,...TRAITS.map(t=>t.key)])];
 const result=blankProfile();result.coat=wanted.coat;let left=STARTING_POINTS;
 for(const key of priorities){if(key==='coat'||!TRAITS.some(t=>t.key===key))continue;result[key]=Math.min(clampLevel(wanted[key]),left);left-=result[key];}
 return result;
}

/** Random variation stays within the same budget as a hand-built founder. */
export function randomFounderProfile(level=0,diet='omnivore',random=Math.random){
 diet=validDiet(diet);
 const habitat=HABITATS[level]||HABITATS[0],profile=blankProfile();
 const next=()=>{const value=Number(random());return Number.isFinite(value)?Math.max(0,Math.min(.999999999,value)):0;};
 profile.coat=Math.floor(next()*COAT_PALETTE.length);
 if(habitat.temp<10)profile.fur=1+Math.floor(next()*2);
 if(habitat.temp>29)profile.ears=1+Math.floor(next()*2);
 if(diet==='carnivore'){profile.claws=1;profile.legs=1;}
 if(diet==='herbivore')profile[next()<.5?'horns':'spines']=1;
 const candidates=TRAITS.map(t=>t.key).filter(key=>key!=='coat'&&!(diet==='herbivore'&&['claws','venom'].includes(key))&&!(habitat.temp>29&&key==='fur'));
 let remaining=STARTING_POINTS-2+Math.floor(next()*3)-budgetOf(profile);
 while(remaining>0){
  const available=candidates.filter(key=>profile[key]<2);if(!available.length)break;
  profile[available[Math.floor(next()*available.length)]]++;remaining--;
 }
 return profile;
}
let mountedCount=0;

/** A bounded-screen setup wizard. Visiting or editing it never changes a save. */
export function mountSetup(container,{onStart,onCancel,drawPortrait,drawWildlife}={}){
 if(!container||typeof onStart!=='function')throw new Error('An expedition setup container and start callback are required.');
 const prefix=`founder-setup-${++mountedCount}`;
 let level=MAP_PRESETS[0]?.level??0,startSite='center',difficulty=DIFFICULTIES.some(d=>d.id==='balanced')?'balanced':DIFFICULTIES[0]?.id||'gentle',diet='omnivore',profile=recommendedFounderProfile(level,diet),custom=false,randomized=false,starting=false,active=true,page='world',selectedTrait='size',mapPage=0;
 const width=()=>Number(globalThis.innerWidth||globalThis.window?.innerWidth)||1280,height=()=>Number(globalThis.innerHeight||globalThis.window?.innerHeight)||720;
 const mapCapacityForView=()=>width()<520||height()<600?2:4;
 let mapCapacity=mapCapacityForView(),preview=null,body={...DEFAULT_BODY};
 const q=selector=>container.querySelector(selector),preset=()=>MAP_PRESETS.find(m=>m.level===level)||MAP_PRESETS[0],habitat=()=>HABITATS[level]||HABITATS[0],recommendation=()=>recommendedFounderProfile(level,diet);
 const pages=['world','conditions','wildlife','founders','review'];
 function panorama(id){
  const x=(id%4)*100/3, y=Math.floor(id/4)*100/3;
  return `<span class="region-art" aria-hidden="true" style="--view-x:${x}%;--view-y:${y}%"></span>`;
 }
 function wildlifeGroup(title,types){
  return `<section class="fauna"><b>${title}</b><div class="fauna-row">
   ${types.map(type=>`<figure><canvas aria-hidden="true" data-native-species="${type}" width="172" height="105"></canvas><figcaption>${esc(ANIMALS[type]?.name||type)}</figcaption></figure>`).join('')}
  </div></section>`;
 }
 function paintWildlife(){
  if(!drawWildlife)return;
  for(const c of container.querySelectorAll('[data-native-species]'))drawWildlife(c,c.dataset.nativeSpecies);
 }
 function founderStudio(){
  const portraits=['female','male'].map(sex=>`<figure class="studio-portrait">
   <canvas width="288" height="176" data-setup="${sex}-preview" aria-label="${sex==='female'?'Female':'Male'} founder preview"></canvas>
   <figcaption>${sex==='female'?'Female':'Male'}</figcaption>
  </figure>`).join('');
  const traits=TRAITS.map(t=>`<label class="studio-trait" data-studio-control="${esc(t.key)}" for="${prefix}-${esc(t.key)}">
   <span>${esc(t.name)}${t.key==='coat'?' · free':''}</span>
   <select id="${prefix}-${esc(t.key)}" data-setup-trait="${esc(t.key)}" aria-describedby="${prefix}-points">
    ${(t.key==='coat'?COAT_PALETTE.map(c=>c.name):t.names).map((name,n)=>`<option value="${n}">${esc(name)}${t.key==='coat'?'':' · '+n}</option>`).join('')}
   </select>
  </label>`).join('');
  return `<section class="setup-step founder-studio" data-setup-page="founders" hidden>
   <div class="studio-preview-pane">
    <h3>Your founders</h3>
    <div class="studio-portraits" data-setup="preview-habitat">${portraits}</div>
    <table class="studio-metrics" data-setup="founder-stats" aria-label="Compare adult founders">
     <thead><tr><th>Adult</th><th>Body</th><th>Neck</th><th>Mass</th><th>HP</th><th>Speed</th><th>Food/min</th></tr></thead>
     <tbody>${['Female','Male'].map(sex=>`<tr><th scope="row">${sex}</th>${['length','neck','mass','health','speed','food'].map(metric=>`<td data-compare="${sex}-${metric}"></td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <div class="studio-presets" role="group" aria-label="Starting trait presets">
     <button type="button" data-setup-action="recommend">Recommend</button>
     <button type="button" data-setup-action="random">Random</button>
     <button type="button" data-setup-action="simple">Simple</button>
    </div>
    <p class="studio-profile" data-setup="profile-status" role="status"></p>
   </div>
   <div class="studio-controls">
    ${studioTabs()}
    <div data-studio-pane="traits">
    <label class="studio-picker" for="${prefix}-picker">Trait
     <select id="${prefix}-picker" data-setup="trait-picker">${TRAITS.map(t=>`<option value="${t.key}">${esc(t.name)}</option>`).join('')}</select>
    </label>
    <div class="studio-traits">${traits}</div>
    <p class="studio-effect" data-setup="trait-effect" aria-live="polite"></p>
    <small id="${prefix}-points">Coat color, body proportions and markings cost no points.</small>
    </div>
    ${bodyControls(prefix,TRAITS.find(t=>t.key==='display'))}
   </div>
  </section>`;
 }
 function reviewGrid(){
  return `<div class="setup-review" data-setup="review">
   <div><span>Environment · difficulty</span><b data-setup="review-region"></b></div>
   <div><label for="${prefix}-site">Start location</label>
    <select id="${prefix}-site" data-setup="start-site">${START_SITES.map(site=>`<option value="${esc(site.id)}">${esc(site.name)}</option>`).join('')}</select>
   </div>
   <div><span>Diet</span><b data-setup="review-diet"></b></div>
   <div><span>Starting traits</span><b data-setup="review-traits"></b></div>
  </div>`;
 }
 function markup(){
  container.innerHTML=`<div class="setup-wizard"><div class="setup-stepper"><b data-setup="step-title"></b><span data-setup="step-count"></span></div><div class="setup-step-viewport"><section class="setup-step" data-setup-page="world"><input type="hidden" data-setup="map" value="${level}"><div class="setup-world-grid" data-setup="map-options" role="group" aria-label="Starting environment"></div><div class="setup-map-pager"><button type="button" data-setup-action="map-back">Previous</button><span data-setup="map-page"></span><button type="button" data-setup-action="map-next">More habitats</button></div><div class="setup-selected-map" data-setup="map-info"></div></section><section class="setup-step" data-setup-page="conditions" hidden><div class="departure-cover" data-setup="climate-cover"></div><input type="hidden" data-setup="difficulty" value="${difficulty}"><label class="setup-choice-label">Survival difficulty</label><div class="setup-choice-row" role="group" aria-label="Survival difficulty">${DIFFICULTIES.map(d=>`<button type="button" data-setup-difficulty="${esc(d.id)}" aria-pressed="false">${esc(d.name)}</button>`).join('')}</div><p class="setup-choice-explanation" data-setup="difficulty-info"></p><input type="hidden" data-setup="diet" value="${diet}"><label class="setup-choice-label">Nimble diet</label><div class="setup-choice-row" role="group" aria-label="Nimble diet">${STARTER_DIETS.map(d=>`<button type="button" data-setup-diet="${d.id}" aria-pressed="false">${esc(d.name.split(' · ')[0])}</button>`).join('')}</div><p class="setup-choice-explanation" data-setup="diet-info"></p></section><section class="setup-step" data-setup-page="wildlife" hidden><div class="setup-wildlife" data-setup="wildlife"></div><p class="setup-screen-note">Seasons and weather change the climate. Food and pond water are shared, limited resources. Your founders begin near food and shelter, then reveal the map as they explore.</p></section>${founderStudio()}<section class="setup-step" data-setup-page="review" hidden><div class="departure-cover" data-setup="region-cover"></div>${reviewGrid()}<p class="setup-screen-note">One adult female and one adult male start here. Offspring can inherit traits from both.</p><button type="button" data-setup-action="customize">Review or change traits</button></section></div><div class="setup-wizard-footer"><div class="setup-budget" data-setup="budget" aria-live="polite"></div><div class="setup-wizard-buttons">${typeof onCancel==='function'?'<button type="button" data-setup-action="cancel">Cancel</button>':''}<button type="button" data-setup-action="back">Back</button><button type="button" data-setup-action="next" class="primary">Next</button><button type="button" data-setup-action="start" class="primary" hidden>Begin expedition</button></div><p class="setup-validation" data-setup="validation" role="status" aria-live="polite"></p></div></div>`;
 }
 function renderMap(){
  const map=preset(),h=habitat(),last=Math.ceil(MAP_PRESETS.length/mapCapacity)-1;mapPage=Math.max(0,Math.min(last,mapPage));
  q('[data-setup="map"]').value=String(level);q('[data-setup="difficulty"]').value=difficulty;
  q('[data-setup="map-options"]').innerHTML=MAP_PRESETS.slice(mapPage*mapCapacity,(mapPage+1)*mapCapacity).map(m=>`<button type="button" class="setup-world-option" data-setup-map="${m.level}" aria-pressed="${m.level===level}">${panorama(m.level)}<span class="region-label"><b>${esc(m.name)}</b><span>${esc(m.difficulty)} · ${HABITATS[m.level].temp}°C</span></span></button>`).join('');
  q('[data-setup="map-page"]').textContent=`${mapPage+1} / ${last+1}`;q('[data-setup-action="map-back"]').disabled=mapPage===0;q('[data-setup-action="map-next"]').disabled=mapPage===last;
  q('[data-setup="map-info"]').innerHTML=`<b>${esc(map.climate)}</b><p>${esc(h.desc)}</p>`;
  q('[data-setup="wildlife"]').innerHTML=`
   <h4>${esc(map?.name||h.name)}</h4>
   ${wildlifeGroup('Prey and smaller hunters',h.prey)}
   ${wildlifeGroup('Larger hunters',h.predators)}`;
  for(const cover of ['climate-cover','region-cover']){
   q(`[data-setup="${cover}"]`).innerHTML=panorama(level)+`<b>${esc(h.name)}</b>`;
  }
  if(page==='wildlife')paintWildlife();
  q('[data-setup="difficulty-info"]').textContent=DIFFICULTIES.find(d=>d.id===difficulty)?.description||'';
  for(const b of container.querySelectorAll('[data-setup-difficulty]'))b.setAttribute('aria-pressed',String(b.dataset.setupDifficulty===difficulty));
 }
 function focusTrait(key){
  const trait=TRAITS.find(t=>t.key===key);
  if(!trait)return;
  selectedTrait=key;
  q('[data-setup="trait-picker"]').value=key;
  for(const control of container.querySelectorAll('[data-studio-control]')){
   control.setAttribute('data-selected',String(control.dataset.studioControl===key));
  }
  let effect=trait.effect;
  if(key==='camo')effect='Camouflage makes a still Nimble harder to spot. Moving weakens it, and fighting reveals it.';
  if(key==='coat'&&preview){
   const match=coatMatch(preview.entity,preview.state);
   const fit=match>=.65?'blends well with':match>=.35?'partly blends with':'stands out against';
   effect=COAT_PALETTE[profile.coat].name+' '+fit+' '+backgroundName(preview.entity,preview.state)+'. Matching hides Nimbles. Contrast highlights the male display.';
  }
  if(key==='display')effect='A brighter male ornament can attract mates and make him easier to spot. Either parent can pass it on.';
  q('[data-setup="trait-effect"]').textContent=effect;
 }
 function renderProfile(bodyChangeOnly=false){
  const food=STARTER_DIETS.find(d=>d.id===diet)||STARTER_DIETS[2],used=budgetOf(profile),valid=used<=STARTING_POINTS;
  const genes=Object.fromEntries(TRAITS.map(t=>{
   const n=clampLevel(profile[t.key]);
   return [t.key,n===2?[1,1]:n===1?[1,0]:[0,0]];
  }));
  const entity={type:'nimble',id:1,age:maturityAge('nimble'),genes,diet,sex:'F',x:0,y:0,hp:100,energy:100,hydration:100,pregnancy:null};
  const viewState={...previewState(level),difficulty};
  applyFounderCoat(entity,profile.coat);
  applyBody(entity,body);
  const male={...entity,id:2,sex:'M'};
  preview={entity,state:viewState};
  for(const founder of [entity,male]){
   const sex=founder.sex==='M'?'Male':'Female',growth=growthProfile(founder),stats=traitStats(founder,viewState);
   const values={length:Math.round(growth.bodyLengthCm)+' cm',neck:growth.neckLengthCm.toFixed(1)+' cm',mass:stats.mass.toFixed(2),health:stats.maxHp,speed:Math.round(stats.speed),food:(stats.foodNeed*60).toFixed(1)};
   for(const [key,value] of Object.entries(values))q(`[data-compare="${sex}-${key}"]`).textContent=value;
   if(typeof drawPortrait==='function'){
    const canvas=q(`[data-setup="${sex.toLowerCase()}-preview"]`);
    const ornament=founder===male?` · ${ORNAMENTS[body.ornament]} · ${ACCENTS[body.color].name}`:'';
    canvas.setAttribute('aria-label',`${sex} founder · ${COAT_PALETTE[profile.coat].name} coat · ${PATTERNS[body.pattern]} pattern${ornament}`);
    drawPortrait(canvas,founder,{paired:founder===male?entity:male,reducedMotion:true,time:0,founderPreview:true,habitatState:viewState});
   }
  }
  if(bodyChangeOnly)return;
  renderBodyControls(container,body,profile.display,COAT_PALETTE[profile.coat].accent);
  q('[data-setup="diet"]').value=diet;q('[data-setup="diet-info"]').textContent=food.description;
  for(const b of container.querySelectorAll('[data-setup-diet]'))b.setAttribute('aria-pressed',String(b.dataset.setupDiet===diet));
  focusTrait(selectedTrait);
  for(const select of container.querySelectorAll('[data-setup-trait]'))select.value=String(profileValue(select.dataset.setupTrait,profile[select.dataset.setupTrait]));
  q('[data-setup="budget"]').textContent=`${used} / ${STARTING_POINTS} starting points${valid?` · ${STARTING_POINTS-used} left`:` · remove ${used-STARTING_POINTS}`}`;q('[data-setup="budget"]').classList.toggle('over-budget',!valid);
  q('[data-setup="profile-status"]').textContent=randomized?'Random founders':custom?'Custom founders':'Recommended founders';
  // Keep the correction beside the budget so the controls don't shift as a student edits.
  q('[data-setup="validation"]').textContent='';
  q('[data-setup-action="start"]').disabled=!valid||starting;
  const swatch=q('[data-setup-trait="coat"]');
  swatch.setAttribute('style','--founder-coat:'+COAT_PALETTE[profile.coat].coat);
  q('[data-setup="preview-habitat"]').setAttribute('style','--founder-ground:'+habitat().ground);
  const region=preset()?.name||habitat().name,conditions=DIFFICULTIES.find(d=>d.id===difficulty)?.name||difficulty;
  q('[data-setup="review-region"]').textContent=region+' · '+conditions;
  q('[data-setup="review-diet"]').textContent=food.name;
  q('[data-setup="review-traits"]').textContent=`${used} / ${STARTING_POINTS} points · ${randomized?'Random':custom?'Custom':'Recommended'}`;
  q('[data-setup="start-site"]').value=startSite;
 }
 function changeBody(key,value,slide=false){
  if(!Object.hasOwn(DEFAULT_BODY,key))return;
  const limit=({ornament:ORNAMENTS.length,pattern:PATTERNS.length,color:ACCENTS.length})[key]||101;
  const next=Math.min(limit-1,Math.max(0,Math.round(Number(value)||0)));
  if(body[key]===next)return;
  body[key]=next;
  const quick=slide&&custom&&!randomized;
  custom=true;randomized=false;
  if(quick)q(`[data-body-readout="${key}"]`).textContent=next;
  renderProfile(quick);
 }
 function handleInput(event){
  if(!active||starting||event.target.type!=='range'||!event.target.matches('[data-body-control]'))return;
  changeBody(event.target.dataset.bodyControl,event.target.value,true);
 }
 function renderPage(){
  const index=pages.indexOf(page),title={world:'Choose a habitat',conditions:'Survival and diet',wildlife:'Meet the wildlife',founders:'Design your Nimbles',review:'Review your expedition'}[page];
  for(const node of container.querySelectorAll('[data-setup-page]'))node.hidden=node.dataset.setupPage!==page;
  if(page==='wildlife')paintWildlife();
  q('[data-setup="step-title"]').textContent=title;q('[data-setup="step-count"]').textContent=`${index+1} / ${pages.length}`;q('[data-setup-action="back"]').disabled=index===0;
  q('[data-setup-action="next"]').hidden=page==='review';q('[data-setup-action="start"]').hidden=page!=='review';
 }
 function setMap(value){level=Number(value);if(!MAP_PRESETS.some(m=>m.level===level))level=MAP_PRESETS[0]?.level??0;if(!custom)profile=recommendation();renderMap();renderProfile();}
 function setDifficulty(value){difficulty=DIFFICULTIES.some(d=>d.id===value)?value:'balanced';renderMap();renderProfile();}
 function setDiet(value){diet=validDiet(value);if(!custom)profile=recommendation();renderProfile();}
 function handleChange(event){
  if(!active||starting)return;const target=event.target;
  if(target.matches('[data-body-control]'))changeBody(target.dataset.bodyControl,target.value);
  else if(target.matches('[data-setup="measure-picker"]'))focusMeasure(container,target.value);
  else if(target.matches('[data-setup="display-level"]')){profile.display=clampLevel(target.value);custom=true;randomized=false;renderProfile();}
  else if(target.matches('[data-setup="start-site"]'))startSite=START_SITES.some(site=>site.id===target.value)?target.value:'center';
  else if(target.matches('[data-setup="trait-picker"]'))focusTrait(target.value);else if(target.matches('[data-setup="map"]'))setMap(target.value);else if(target.matches('[data-setup="difficulty"]'))setDifficulty(target.value);else if(target.matches('[data-setup="diet"]'))setDiet(target.value);
  else if(target.matches('[data-setup-trait]')){const key=target.dataset.setupTrait;if(!TRAITS.some(t=>t.key===key))return;selectedTrait=key;profile[key]=profileValue(key,target.value);custom=true;randomized=false;renderProfile();}
 }
 function handleClick(event){
  if(!active||starting)return;
  const tab=event.target.closest('[data-studio-tab]'),choice=event.target.closest('[data-body-choice]');
  if(tab){
   const selected=tab.dataset.studioTab;
   for(const pane of container.querySelectorAll('[data-studio-pane]'))pane.hidden=pane.dataset.studioPane!==selected;
   for(const option of container.querySelectorAll('[data-studio-tab]'))option.setAttribute('aria-pressed',String(option===tab));
   return;
  }
  if(choice){changeBody(choice.dataset.bodyChoice,choice.dataset.variant);return;}
  const map=event.target.closest('[data-setup-map]'),difficultyButton=event.target.closest('[data-setup-difficulty]'),dietButton=event.target.closest('[data-setup-diet]');
  if(map){setMap(map.dataset.setupMap);return;}if(difficultyButton){setDifficulty(difficultyButton.dataset.setupDifficulty);return;}if(dietButton){setDiet(dietButton.dataset.setupDiet);return;}
  const action=event.target.closest('[data-setup-action]')?.dataset.setupAction;if(!action)return;
  if(action==='map-back'||action==='map-next'){mapPage+=action==='map-next'?1:-1;renderMap();return;}
  if(action==='back'||action==='next'){page=pages[Math.max(0,Math.min(pages.length-1,pages.indexOf(page)+(action==='next'?1:-1)))];renderPage();return;}
  if(action==='customize'){page='founders';renderPage();return;}
  if(action==='recommend'){profile=recommendation();body={...DEFAULT_BODY};custom=false;randomized=false;renderProfile();return;}
  if(action==='random'){profile=randomFounderProfile(level,diet);body=randomBody();custom=true;randomized=true;renderProfile();return;}
  if(action==='simple'){profile=blankProfile();body={...DEFAULT_BODY};custom=true;randomized=false;renderProfile();return;}
  if(action==='cancel'){onCancel?.();return;}
  if(action==='start'){
   if(page!=='review'||budgetOf(profile)>STARTING_POINTS){renderProfile();return;}starting=true;renderProfile();
   try{const result=onStart({level,startSite,difficulty,diet,founderGenes:{...profile},body:{...body}});if(result&&typeof result.catch==='function')result.catch(error=>{if(!active)return;starting=false;renderProfile();q('[data-setup="validation"]').textContent=`Could not begin: ${error?.message||'please try again'}`;});}
   catch(error){starting=false;renderProfile();q('[data-setup="validation"]').textContent=`Could not begin: ${error?.message||'please try again'}`;}
  }
 }
 function handleFocus(event){
  if(event.target.matches('[data-setup-trait]'))focusTrait(event.target.dataset.setupTrait);
  if(event.target.matches('[data-body-control]'))focusMeasure(container,event.target.dataset.bodyControl);
 }
 function resize(){
  if(!active)return;
  const maps=mapCapacityForView();
  if(maps===mapCapacity)return;
  mapCapacity=maps;mapPage=Math.floor(level/mapCapacity);renderMap();
 }
 markup();focusMeasure(container,'neck');container.addEventListener('input',handleInput);container.addEventListener('focusin',handleFocus);container.addEventListener('change',handleChange);container.addEventListener('click',handleClick);globalThis.window?.addEventListener?.('resize',resize);renderMap();renderProfile();renderPage();
 return()=>{active=false;container.removeEventListener('input',handleInput);container.removeEventListener('focusin',handleFocus);container.removeEventListener('change',handleChange);container.removeEventListener('click',handleClick);globalThis.window?.removeEventListener?.('resize',resize);};
}
