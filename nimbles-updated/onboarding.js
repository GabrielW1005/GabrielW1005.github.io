import {TRAITS,HABITATS,ANIMALS} from './data.js?v=20261208growth';
import {traitStats,maturityAge} from './evolution.js?v=20261208growth';
import {MAP_PRESETS,DIFFICULTIES} from './expedition.js?v=20261208growth';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clampLevel=value=>Math.max(0,Math.min(2,Math.floor(Number(value)||0)));
const blankProfile=()=>Object.fromEntries(TRAITS.map(trait=>[trait.key,0]));
const budgetOf=profile=>TRAITS.reduce((sum,trait)=>sum+(trait.key==='coat'?0:clampLevel(profile[trait.key])),0);
const matchingCoat=level=>[6,11].includes(level)?2:[1,2,8,10].includes(level)?1:0;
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
 const wanted={...blankProfile(),coat:matchingCoat(level),...(map?.recommended||{})};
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
 const result=blankProfile();result.coat=clampLevel(wanted.coat);let left=8;
 for(const key of priorities){if(key==='coat'||!TRAITS.some(t=>t.key===key))continue;result[key]=Math.min(clampLevel(wanted[key]),left);left-=result[key];}
 return result;
}

/** Random variation stays within the same budget as a hand-built founder. */
export function randomFounderProfile(level=0,diet='omnivore',random=Math.random){
 diet=validDiet(diet);
 const habitat=HABITATS[level]||HABITATS[0],profile=blankProfile();
 const next=()=>{const value=Number(random());return Number.isFinite(value)?Math.max(0,Math.min(.999999999,value)):0;};
 profile.coat=Math.floor(next()*3);
 if(habitat.temp<10)profile.fur=1+Math.floor(next()*2);
 if(habitat.temp>29)profile.ears=1+Math.floor(next()*2);
 if(diet==='carnivore'){profile.claws=1;profile.legs=1;}
 if(diet==='herbivore')profile[next()<.5?'horns':'spines']=1;
 const candidates=TRAITS.map(t=>t.key).filter(key=>key!=='coat'&&!(diet==='herbivore'&&['claws','venom'].includes(key))&&!(habitat.temp>29&&key==='fur'));
 let remaining=6+Math.floor(next()*3)-budgetOf(profile);
 while(remaining>0){
  const available=candidates.filter(key=>profile[key]<2);if(!available.length)break;
  profile[available[Math.floor(next()*available.length)]]++;remaining--;
 }
 return profile;
}
let mountedCount=0;

/** A bounded-screen setup wizard. Visiting or editing it never changes a save. */
export function mountSetup(container,{onStart,onCancel,drawPortrait}={}){
 if(!container||typeof onStart!=='function')throw new Error('An expedition setup container and start callback are required.');
 const prefix=`founder-setup-${++mountedCount}`;
 let level=MAP_PRESETS[0]?.level??0,difficulty=DIFFICULTIES.some(d=>d.id==='balanced')?'balanced':DIFFICULTIES[0]?.id||'gentle',diet='omnivore',profile=recommendedFounderProfile(level,diet),custom=false,randomized=false,starting=false,active=true,page='world',customizing=false,mapPage=0;
 const width=()=>Number(globalThis.innerWidth||globalThis.window?.innerWidth)||1280,height=()=>Number(globalThis.innerHeight||globalThis.window?.innerHeight)||720;
 const mapCapacityForView=()=>width()<520||height()<600?2:4,traitCapacityForView=()=>height()<610&&width()<650?1:width()<650||height()<650?2:3;
 let mapCapacity=mapCapacityForView(),traitCapacity=traitCapacityForView();
 const q=selector=>container.querySelector(selector),preset=()=>MAP_PRESETS.find(m=>m.level===level)||MAP_PRESETS[0],habitat=()=>HABITATS[level]||HABITATS[0],recommendation=()=>recommendedFounderProfile(level,diet);
 const traitPages=()=>Array.from({length:Math.ceil(TRAITS.length/traitCapacity)},(_,i)=>'traits-'+i),flow=()=>['world','conditions','wildlife','founders',...(customizing?traitPages():[]),'review'];
 function markup(){
  const traits=TRAITS.map((trait,i)=>`<label class="setup-trait" for="${prefix}-${esc(trait.key)}" data-trait-page="${Math.floor(i/traitCapacity)}"><span>${esc(trait.name)}${trait.key==='coat'?' · free':''}</span><select id="${prefix}-${esc(trait.key)}" data-setup-trait="${esc(trait.key)}" aria-describedby="${prefix}-${esc(trait.key)}-help">${trait.names.map((name,n)=>`<option value="${n}">${esc(name)}${trait.key==='coat'?'':` · ${n} ${n===1?'point':'points'}`}</option>`).join('')}</select><small id="${prefix}-${esc(trait.key)}-help">${esc(trait.effect)}</small></label>`);
  container.innerHTML=`<div class="setup-wizard"><div class="setup-stepper"><b data-setup="step-title"></b><span data-setup="step-count"></span></div><div class="setup-step-viewport"><section class="setup-step" data-setup-page="world"><h3>Choose an environment</h3><input type="hidden" data-setup="map" value="${level}"><div class="setup-world-grid" data-setup="map-options" role="group" aria-label="Starting environment"></div><div class="setup-map-pager"><button type="button" data-setup-action="map-back">Previous environments</button><span data-setup="map-page"></span><button type="button" data-setup-action="map-next">More environments</button></div><div class="setup-selected-map" data-setup="map-info"></div></section><section class="setup-step" data-setup-page="conditions" hidden><h3>Choose survival conditions</h3><input type="hidden" data-setup="difficulty" value="${difficulty}"><label class="setup-choice-label">Survival difficulty</label><div class="setup-choice-row" role="group" aria-label="Survival difficulty">${DIFFICULTIES.map(d=>`<button type="button" data-setup-difficulty="${esc(d.id)}" aria-pressed="false">${esc(d.name)}</button>`).join('')}</div><p class="setup-choice-explanation" data-setup="difficulty-info"></p><input type="hidden" data-setup="diet" value="${diet}"><label class="setup-choice-label">Nimble diet</label><div class="setup-choice-row" role="group" aria-label="Nimble diet">${STARTER_DIETS.map(d=>`<button type="button" data-setup-diet="${d.id}" aria-pressed="false">${esc(d.name.split(' · ')[0])}</button>`).join('')}</div><p class="setup-choice-explanation" data-setup="diet-info"></p></section><section class="setup-step" data-setup-page="wildlife" hidden><h3>Meet this ecosystem</h3><div class="setup-wildlife" data-setup="wildlife"></div><p class="setup-screen-note">Seasons and weather change the climate. Food and pond water are shared, limited resources. Your founders begin near food and shelter, then reveal the map as they explore.</p></section><section class="setup-step" data-setup-page="founders" hidden><h3>Choose your two founders</h3><div class="founder-previews"><figure class="founder-preview"><canvas width="220" height="110" data-setup="female-preview" aria-label="Female founder preview"></canvas><figcaption>Female <span class="setup-diet-tag" data-setup="female-diet"></span></figcaption></figure><figure class="founder-preview"><canvas width="220" height="110" data-setup="male-preview" aria-label="Male founder preview"></canvas><figcaption>Male <span class="setup-diet-tag" data-setup="male-diet"></span></figcaption></figure></div><p class="setup-founder-stats" data-setup="founder-stats"></p><div class="setup-choice-row setup-founder-actions"><button type="button" data-setup-action="recommend">Recommend</button><button type="button" data-setup-action="random">Random founders</button><button type="button" data-setup-action="simple">Simple founders</button></div><p class="setup-profile-status" data-setup="profile-status" role="status"></p><button type="button" data-setup-action="customize">Customize starting traits</button></section>${traitPages().map((id,i)=>`<section class="setup-step" data-setup-page="${id}" hidden><h3>Customize starting traits</h3><p class="setup-screen-note">Each level costs one point. You have 8 points; coat color is free. Body changes have food, weight, temperature, and movement tradeoffs.</p><div class="setup-wizard-traits">${traits.slice(i*traitCapacity,(i+1)*traitCapacity).join('')}</div></section>`).join('')}<section class="setup-step" data-setup-page="review" hidden><h3>Ready to begin?</h3><div class="setup-review" data-setup="review"></div><p class="setup-screen-note">One adult female and one adult male start with this profile. Their descendants inherit their diet and evolve from these traits.</p><button type="button" data-setup-action="customize">Review or change traits</button></section></div><div class="setup-wizard-footer"><div class="setup-budget" data-setup="budget" aria-live="polite"></div><div class="setup-wizard-buttons">${typeof onCancel==='function'?'<button type="button" data-setup-action="cancel">Cancel</button>':''}<button type="button" data-setup-action="back">Back</button><button type="button" data-setup-action="next" class="primary">Next</button><button type="button" data-setup-action="start" class="primary" hidden>Begin expedition</button></div><p class="setup-validation" data-setup="validation" role="status" aria-live="polite"></p></div></div>`;
 }
 function renderMap(){
  const map=preset(),h=habitat(),names=types=>(types||[]).map(t=>ANIMALS[t]?.name||t).join(', '),last=Math.ceil(MAP_PRESETS.length/mapCapacity)-1;mapPage=Math.max(0,Math.min(last,mapPage));
  q('[data-setup="map"]').value=String(level);q('[data-setup="difficulty"]').value=difficulty;
  q('[data-setup="map-options"]').innerHTML=MAP_PRESETS.slice(mapPage*mapCapacity,(mapPage+1)*mapCapacity).map(m=>`<button type="button" class="setup-world-option" data-setup-map="${m.level}" aria-pressed="${m.level===level}"><b>${esc(m.name)}</b><span>${esc(m.difficulty||'Moderate')} · ${HABITATS[m.level]?.temp??20}°C baseline</span></button>`).join('');
  q('[data-setup="map-page"]').textContent=`${mapPage+1} / ${last+1}`;q('[data-setup-action="map-back"]').disabled=mapPage===0;q('[data-setup-action="map-next"]').disabled=mapPage===last;
  q('[data-setup="map-info"]').innerHTML=`<b>${esc(map?.name||h.name)}</b><p>${esc(map?.description||h.desc)}</p><span>${esc(map?.climate||`${h.temp}°C baseline`)}</span>`;
  q('[data-setup="wildlife"]').innerHTML=`<h4>${esc(map?.name||h.name)}</h4><div><b>Prey and smaller hunters</b><p>${esc(names(h.prey))}</p></div><div><b>Larger hunters</b><p>${esc(names(h.predators))}</p></div>`;
  q('[data-setup="difficulty-info"]').textContent=DIFFICULTIES.find(d=>d.id===difficulty)?.description||'';
  for(const b of container.querySelectorAll('[data-setup-difficulty]'))b.setAttribute('aria-pressed',String(b.dataset.setupDifficulty===difficulty));
 }
 function renderProfile(){
  const food=STARTER_DIETS.find(d=>d.id===diet)||STARTER_DIETS[2],used=budgetOf(profile),valid=used<=8;
  q('[data-setup="diet"]').value=diet;q('[data-setup="diet-info"]').textContent=food.description;
  for(const b of container.querySelectorAll('[data-setup-diet]'))b.setAttribute('aria-pressed',String(b.dataset.setupDiet===diet));
  for(const sex of ['female','male'])q(`[data-setup="${sex}-diet"]`).textContent=`${food.symbol} ${diet[0].toUpperCase()+diet.slice(1)}`;
  for(const select of container.querySelectorAll('[data-setup-trait]'))select.value=String(clampLevel(profile[select.dataset.setupTrait]));
  q('[data-setup="budget"]').textContent=`${used} / 8 starting points${valid?` · ${8-used} left`:` · remove ${used-8}`}`;q('[data-setup="budget"]').classList.toggle('over-budget',!valid);
  q('[data-setup="profile-status"]').textContent=randomized?'Random founders. Roll again or customize their traits.':custom?'Your custom starting traits.':'Recommended traits for this environment and diet.';
  q('[data-setup="validation"]').textContent=valid?'Your saved colony changes only when you begin.':'Too many points. Customize traits to lower the total.';
  q('[data-setup-action="start"]').disabled=!valid||starting;
  const genes=Object.fromEntries(TRAITS.map(t=>{const n=clampLevel(profile[t.key]);return[t.key,n===2?[1,1]:n===1?[1,0]:[0,0]];})),entity={type:'nimble',id:1,age:maturityAge('nimble'),genes,diet,sex:'F',hp:100,energy:100,hydration:100,pregnancy:null},stats=traitStats(entity,{level,habitat:habitat(),difficulty,evolution:{levels:{}},season:{index:0}});
  q('[data-setup="founder-stats"]').textContent=`Each founder: ${stats.maxHp} health · ${Math.round(stats.speed)} top speed · ${(stats.foodNeed*60).toFixed(1)} base food / minute.`;
  q('[data-setup="review"]').innerHTML=`<div><span>Environment</span><b>${esc(preset()?.name||habitat().name)}</b></div><div><span>Difficulty</span><b>${esc(DIFFICULTIES.find(d=>d.id===difficulty)?.name||difficulty)}</b></div><div><span>Diet</span><b>${esc(food.name)}</b></div><div><span>Starting traits</span><b>${used} / 8 points · ${randomized?'Random':custom?'Custom':'Recommended'}</b></div>`;
  if(typeof drawPortrait==='function'){drawPortrait(q('[data-setup="female-preview"]'),entity,{reducedMotion:true,time:0});drawPortrait(q('[data-setup="male-preview"]'),{...entity,id:2,sex:'M'},{reducedMotion:true,time:0});}
 }
 function renderPage(){
  const pages=flow();if(!pages.includes(page))page='founders';const index=pages.indexOf(page),title={world:'Environment',conditions:'Survival and diet',wildlife:'Ecosystem',founders:'Starting Nimbles',review:'Review your new game'}[page]||`Traits · ${Number(page.split('-')[1])+1} / ${traitPages().length}`;
  for(const node of container.querySelectorAll('[data-setup-page]'))node.hidden=node.dataset.setupPage!==page;
  q('[data-setup="step-title"]').textContent=title;q('[data-setup="step-count"]').textContent=`${index+1} / ${pages.length}`;q('[data-setup-action="back"]').disabled=index===0;
  q('[data-setup-action="next"]').hidden=page==='review';q('[data-setup-action="start"]').hidden=page!=='review';
 }
 function setMap(value){level=Number(value);if(!MAP_PRESETS.some(m=>m.level===level))level=MAP_PRESETS[0]?.level??0;if(!custom)profile=recommendation();renderMap();renderProfile();}
 function setDifficulty(value){difficulty=DIFFICULTIES.some(d=>d.id===value)?value:'balanced';renderMap();renderProfile();}
 function setDiet(value){diet=validDiet(value);if(!custom)profile=recommendation();renderProfile();}
 function handleChange(event){
  if(!active||starting)return;const target=event.target;
  if(target.matches('[data-setup="map"]'))setMap(target.value);else if(target.matches('[data-setup="difficulty"]'))setDifficulty(target.value);else if(target.matches('[data-setup="diet"]'))setDiet(target.value);
  else if(target.matches('[data-setup-trait]')){const key=target.dataset.setupTrait;if(!TRAITS.some(t=>t.key===key))return;profile[key]=clampLevel(target.value);custom=true;randomized=false;renderProfile();}
 }
 function handleClick(event){
  if(!active||starting)return;
  const map=event.target.closest('[data-setup-map]'),difficultyButton=event.target.closest('[data-setup-difficulty]'),dietButton=event.target.closest('[data-setup-diet]');
  if(map){setMap(map.dataset.setupMap);return;}if(difficultyButton){setDifficulty(difficultyButton.dataset.setupDifficulty);return;}if(dietButton){setDiet(dietButton.dataset.setupDiet);return;}
  const action=event.target.closest('[data-setup-action]')?.dataset.setupAction;if(!action)return;
  if(action==='map-back'||action==='map-next'){mapPage+=action==='map-next'?1:-1;renderMap();return;}
  if(action==='back'||action==='next'){const pages=flow();page=pages[Math.max(0,Math.min(pages.length-1,pages.indexOf(page)+(action==='next'?1:-1)))];renderPage();return;}
  if(action==='customize'){customizing=true;page='traits-0';renderPage();return;}
  if(action==='recommend'){profile=recommendation();custom=false;randomized=false;renderProfile();return;}
  if(action==='random'){profile=randomFounderProfile(level,diet);custom=true;randomized=true;renderProfile();return;}
  if(action==='simple'){profile=blankProfile();custom=true;randomized=false;renderProfile();return;}
  if(action==='cancel'){onCancel?.();return;}
  if(action==='start'){
   if(page!=='review'||budgetOf(profile)>8){renderProfile();return;}starting=true;renderProfile();
   try{const result=onStart({level,difficulty,diet,founderGenes:{...profile}});if(result&&typeof result.catch==='function')result.catch(error=>{if(!active)return;starting=false;renderProfile();q('[data-setup="validation"]').textContent=`Could not begin: ${error?.message||'please try again'}`;});}
   catch(error){starting=false;renderProfile();q('[data-setup="validation"]').textContent=`Could not begin: ${error?.message||'please try again'}`;}
  }
 }
 function resize(){if(!active)return;const maps=mapCapacityForView(),traits=traitCapacityForView();if(maps===mapCapacity&&traits===traitCapacity)return;mapCapacity=maps;traitCapacity=traits;mapPage=Math.floor(level/mapCapacity);if(page.startsWith('traits-'))page='traits-0';markup();renderMap();renderProfile();renderPage();}
 markup();container.addEventListener('change',handleChange);container.addEventListener('click',handleClick);globalThis.window?.addEventListener?.('resize',resize);renderMap();renderProfile();renderPage();
 return()=>{active=false;container.removeEventListener('change',handleChange);container.removeEventListener('click',handleClick);globalThis.window?.removeEventListener?.('resize',resize);};
}
