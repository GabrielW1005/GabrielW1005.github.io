import {TRAITS,HABITATS,ANIMALS} from './data.js?v=20261202expedition';
import {traitStats} from './evolution.js?v=20261202expedition';
import {MAP_PRESETS,DIFFICULTIES} from './expedition.js?v=20261202expedition';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clampLevel=value=>Math.max(0,Math.min(2,Math.floor(Number(value)||0)));
const blankProfile=()=>Object.fromEntries(TRAITS.map(trait=>[trait.key,0]));
const budgetOf=profile=>TRAITS.reduce((sum,trait)=>sum+(trait.key==='coat'?0:clampLevel(profile[trait.key])),0);
const matchingCoat=level=>level===6?2:[1,2,8].includes(level)?1:0;
let mountedCount=0;

/** Build a fresh-expedition form. This does not alter an existing saved game. */
export function mountSetup(container,{onStart,onCancel,drawPortrait}={}){
 if(!container||typeof onStart!=='function')throw new Error('An expedition setup container and start callback are required.');
 const prefix=`founder-setup-${++mountedCount}`;
 let level=MAP_PRESETS[0]?.level??0,difficulty=DIFFICULTIES.some(d=>d.id==='balanced')?'balanced':DIFFICULTIES[0]?.id||'gentle',profile=blankProfile(),custom=false,starting=false,active=true;
 const q=selector=>container.querySelector(selector);
 const preset=()=>MAP_PRESETS.find(map=>map.level===level)||MAP_PRESETS[0];
 const habitat=()=>HABITATS[level]||HABITATS[0];
 const recommendation=()=>({...blankProfile(),coat:matchingCoat(level),...(preset()?.recommended||{})});
 profile=recommendation();
 container.innerHTML=`<div class="setup-layout"><section class="setup-map"><h3>1. Choose a world</h3><label for="${prefix}-map">Starting environment</label><select id="${prefix}-map" data-setup="map">${MAP_PRESETS.map(map=>`<option value="${map.level}">${esc(map.name)} · ${esc(map.difficulty||'Moderate')}</option>`).join('')}</select><div class="setup-map-info" data-setup="map-info"></div><label for="${prefix}-difficulty">Survival difficulty</label><select id="${prefix}-difficulty" data-setup="difficulty">${DIFFICULTIES.map(d=>`<option value="${esc(d.id)}" ${d.id===difficulty?'selected':''}>${esc(d.name)}</option>`).join('')}</select><p class="tiny" data-setup="difficulty-info"></p><p class="tiny">The colony begins in a small revealed area. Travel to uncover the rest of the habitat, find landmarks, and complete new field goals.</p></section><section class="setup-founders"><h3>2. Shape your two founders</h3><p class="tiny">One adult female and one adult male start with these traits. Their descendants inherit and evolve from this starting profile.</p><div class="founder-previews"><figure class="founder-preview"><canvas width="220" height="135" data-setup="female-preview" aria-label="Female founder preview"></canvas><figcaption>Egg parent · female</figcaption></figure><figure class="founder-preview"><canvas width="220" height="135" data-setup="male-preview" aria-label="Male founder preview"></canvas><figcaption>Sperm parent · male</figcaption></figure></div><p class="tiny" data-setup="founder-stats"></p><div class="setup-actions"><button type="button" data-setup-action="recommend">Recommend for this map</button><button type="button" data-setup-action="simple">Simple founders</button></div><p class="setup-status" data-setup="profile-status" role="status"></p><div class="setup-budget" data-setup="budget" aria-live="polite"></div></section></div><details class="setup-customize"><summary>Customize starting traits</summary><p class="tiny">Each trait level uses one starting point. You have 8 points; coat color is free. Every advantage has a food, weight, temperature, or movement tradeoff.</p><div class="setup-traits">${TRAITS.map(trait=>`<label class="setup-trait" for="${prefix}-${esc(trait.key)}"><span>${esc(trait.name)}${trait.key==='coat'?' · free':''}</span><select id="${prefix}-${esc(trait.key)}" data-setup-trait="${esc(trait.key)}" aria-describedby="${prefix}-${esc(trait.key)}-help">${trait.names.map((name,n)=>`<option value="${n}">${esc(name)}${trait.key==='coat'?'':` · ${n} ${n===1?'point':'points'}`}</option>`).join('')}</select><small id="${prefix}-${esc(trait.key)}-help">${esc(trait.effect)}</small></label>`).join('')}</div></details><div class="setup-footer"><p class="setup-status" data-setup="validation" role="status" aria-live="polite"></p><div class="setup-actions">${typeof onCancel==='function'?'<button type="button" data-setup-action="cancel">Cancel</button>':''}<button type="button" data-setup-action="start" class="primary">Begin expedition</button></div></div>`;

 function renderMap(){
  const map=preset(),h=habitat(),names=types=>(types||[]).map(type=>ANIMALS[type]?.name||type).join(', ');
  q('[data-setup="map-info"]').innerHTML=`<h4>${esc(map?.name||h.name)}</h4><p>${esc(map?.description||h.desc)}</p><p><b>${esc(map?.climate||`${h.temp}°C baseline`)}</b> · ${esc(map?.difficulty||'Moderate')} habitat</p><p class="tiny"><b>Prey:</b> ${esc(names(h.prey))}<br><b>Predators:</b> ${esc(names(h.predators))}</p><p class="tiny">Seasons and weather change the climate. Food and pond water are shared, limited resources.</p>`;
  const d=DIFFICULTIES.find(item=>item.id===difficulty);
  q('[data-setup="difficulty-info"]').textContent=d?.description||'';
 }
 function renderProfile(){
  const used=budgetOf(profile),remaining=8-used,valid=remaining>=0;
  for(const select of container.querySelectorAll('[data-setup-trait]'))select.value=String(clampLevel(profile[select.dataset.setupTrait]));
  q('[data-setup="budget"]').textContent=`${used} / 8 starting points used${valid?` · ${remaining} left`:' · remove '+(-remaining)+' '+(-remaining===1?'point':'points')+' to begin'}`;
  q('[data-setup="budget"]').classList.toggle('over-budget',!valid);
  q('[data-setup="profile-status"]').textContent=custom?'Custom founders. These starting choices are separate from mutation points earned during play.':`Recommended founders for ${preset()?.name||habitat().name}. You can adjust the traits below.`;
  q('[data-setup="validation"]').textContent=valid?'Your current saved lineage will be replaced only when you begin.':`The starting profile exceeds the 8-point limit. Lower one or more traits before beginning.`;
  q('[data-setup-action="start"]').disabled=!valid||starting;
  const genes=Object.fromEntries(TRAITS.map(trait=>{const n=clampLevel(profile[trait.key]);return[trait.key,n===2?[1,1]:n===1?[1,0]:[0,0]];}));
  const entity={type:'nimble',id:1,age:36,genes,sex:'F',hp:100,energy:100,hydration:100,pregnancy:null};
  const stats=traitStats(entity,{level,habitat:habitat(),difficulty,evolution:{levels:{}},season:{index:0}});
  q('[data-setup="founder-stats"]').textContent=`Per founder: ${stats.maxHp} health · ${Math.round(stats.speed)} healthy top speed · ${(stats.foodNeed*60).toFixed(1)} base food / min. Activity and temperature add to food needs.`;
  if(typeof drawPortrait==='function'){
   drawPortrait(q('[data-setup="female-preview"]'),entity,{reducedMotion:true,time:0});
   drawPortrait(q('[data-setup="male-preview"]'),{...entity,id:2,sex:'M'},{reducedMotion:true,time:0});
  }
 }
 function handleChange(event){
  if(!active||starting)return;
  if(event.target.matches('[data-setup="map"]')){
   level=Number(event.target.value);if(!MAP_PRESETS.some(map=>map.level===level))level=MAP_PRESETS[0]?.level??0;
   if(!custom)profile=recommendation();
   renderMap();renderProfile();
  }else if(event.target.matches('[data-setup="difficulty"]')){
   difficulty=DIFFICULTIES.some(d=>d.id===event.target.value)?event.target.value:'balanced';renderMap();renderProfile();
  }else if(event.target.matches('[data-setup-trait]')){
   const key=event.target.dataset.setupTrait;if(!TRAITS.some(t=>t.key===key))return;
   profile[key]=clampLevel(event.target.value);custom=true;renderProfile();
  }
 }
 function handleClick(event){
  const action=event.target.closest('[data-setup-action]')?.dataset.setupAction;
  if(!active||starting||!action)return;
  if(action==='recommend'){profile=recommendation();custom=false;renderProfile();return;}
  if(action==='simple'){profile=blankProfile();custom=true;renderProfile();q('[data-setup="profile-status"]').textContent='Simple founders: a small amber body with no extra adaptations. Harsh climates may require rapid evolution.';return;}
  if(action==='cancel'){onCancel?.();return;}
  if(action==='start'){
   if(budgetOf(profile)>8){renderProfile();return;}
   starting=true;renderProfile();
   try{
    const result=onStart({level,difficulty,founderGenes:{...profile}});
    if(result&&typeof result.catch==='function')result.catch(error=>{if(!active)return;starting=false;renderProfile();q('[data-setup="validation"]').textContent=`Could not begin: ${error?.message||'please try again'}`;});
   }catch(error){starting=false;renderProfile();q('[data-setup="validation"]').textContent=`Could not begin: ${error?.message||'please try again'}`;}
  }
 }
 container.addEventListener('change',handleChange);
 container.addEventListener('click',handleClick);
 renderMap();renderProfile();
 return()=>{active=false;container.removeEventListener('change',handleChange);container.removeEventListener('click',handleClick);};
}
