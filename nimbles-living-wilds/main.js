import {paintTools,glyph} from './field-tools.js';
import {showFamily,resetFamilies,observeFamilies,familySave} from './family.js';
import {mountHabitatNavigation} from './habitat-navigation.js?v=20261209plumage2';
import {inheritPigments,coatAppearance,coatMatch,backgroundName,displayStrength} from './appearance-genetics.js?v=20261209plumage';
import {Renderer} from './render.js?v=20261209plumage';
import {ReproductionView} from './reproduction.js?v=20261209plumage';
import {HABITATS,TRAITS,ANIMALS,PLANTS,TREE_TYPES,geneLevel,clamp} from './data.js?v=20261209plumage';
import {createState,step,behaviorNote,rallyRadius,defend,dash,setWeather,validateState,queueBreeding,requestBreeding,queuedBreedingStatus,cancelBreedingRequest,growthProfile,foodWebRole,breedingStatus,colonyBreedingStatus,populationLimits,lifeHistory,dietOf,useAbility} from './sim.js?v=20261209plumage';
import {MUTATIONS,getMutationLevel,mutationCost,mutationChoices,chooseMutation,setTraitTarget,bankMutation,traitStats,lifeStageLabel,maturityAge,canReproduce,breedingReady,getTemperature} from './evolution.js?v=20261209plumage';
import {camouflageStrength,resourceSummary} from './ecology.js?v=20261209plumage';
import {MAP_PRESETS,startPosition,expeditionSummary,isExplored,visibleToColony,skipExpeditionGoal} from './expedition.js?v=20261209plumage';
import {mountSetup} from './onboarding.js?v=20261209plumage';
import {mountStartMenu,icon,initSounds,paintSound} from './start-menu.js?v=20261203pages';
import {ScreenPages} from './screen-pages.js?v=20261203pages';
import {mountBiology} from './biology-ui.js?v=20261209plumage';
import {FrameBudget,runtimeFor} from './performance.js?v=20261203pages';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DIET_LABELS={herbivore:'Herbivore',carnivore:'Carnivore',omnivore:'Omnivore'},ACTIVE_ABILITIES={leap:'Leap',burrow:'Burrow',alarm:'Alarm call'};
const STORAGE='nimbles-living-wilds-v1',TRAILS='nimbles-wild-trails-v1',PREVIOUS='nimbles-updated-v2',LEGACY='nimbles-updated-v1',PREFS='nimbles-living-wilds-display';
let copying=false;
const startingZoom=()=>innerHeight<500?1.32:innerWidth>=960?1.88:innerWidth>520?1.62:1.45;
initSounds();paintSound($('soundBtn'));document.querySelector('.brandmark').innerHTML=icon('paw');
paintTools();
let placingFlag=false;
$('fullBtn').innerHTML=icon('full');
let state=createState(),camera={x:state.world.w/2,y:state.world.h/2,zoom:startingZoom()},selectedId=null,paused=false,speed=1,follow=false,moveMode=false,keys=new Set(),lastSave=0,lastUI=0,wasSaved=false,toastTimer,lastEvent=-1,panelKind='',evoTab='choices',portraitId=null,inspectorKey='',drag=null,pointers=new Map(),pinch=null,saveFailed=false,fps=60,frameCost=0,drawnAt=0;
let options={labels:false,traitLabels:false,reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches,quality:((navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2))?'low':'auto',performance:false};
try{const p=JSON.parse(localStorage.getItem(PREFS)||'null');if(p)options={...options,labels:!!p.labels,traitLabels:!!p.traitLabels,reducedMotion:!!p.reducedMotion,quality:p.quality==='low'?'low':'auto',performance:!!p.performance};}catch{}
function toast(text){if($('welcomeDialog').open){const t=document.querySelector('.save-caption span');if(t){t.textContent=text;return;}}clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4800);}
function living(){return state.entities.filter(e=>e.type==='nimble'&&e.hp>0);}
function selected(){return state.entities.find(e=>e.id===selectedId);}
function nimb(id=selectedId){return state.entities.find(e=>e.id===id&&e.hp>0&&e.type==='nimble');}
function clock(s){s=Math.max(0,Math.ceil(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
function payload(){return{app:'nimbles-updated',version:2,families:familySave(state),state:{...state,effects:[],events:[]},camera,selectedId,options,savedAt:new Date().toISOString()};}
function restore(data){if(!data||data.app!=='nimbles-updated'||![1,2].includes(data.version))throw Error('This is not a Nimbles Updated save.');const fresh=validateState(data.state);placingFlag=false;follow=false;moveMode=false;state=fresh;resetFamilies(data.families,state);if(data.camera&&[data.camera.x,data.camera.y,data.camera.zoom].every(Number.isFinite))camera={x:clamp(data.camera.x,0,state.world.w),y:clamp(data.camera.y,0,state.world.h),zoom:clamp(data.camera.zoom,.12,2.2)};else camera={...startPosition(state.world),zoom:1};selectedId=state.entities.some(e=>e.id===data.selectedId)?data.selectedId:null;lastEvent=-1;inspectorKey='';}
try{const old=localStorage.getItem(STORAGE);const source=old||localStorage.getItem(TRAILS)||localStorage.getItem(PREVIOUS)||localStorage.getItem(LEGACY);if(source){restore(JSON.parse(source));wasSaved=true;copying=!old;}}catch{toast('That device save could not be opened. A fresh pair is ready.');}
const renderer=new Renderer($('world')),repro=new ReproductionView($('reproCanvas'));
const habitatNavigation=mountHabitatNavigation({
 getState:()=>state,getCamera:()=>camera,getSelection:()=>selectedId,
 panTo:(x,y)=>{camera.x=clamp(x,0,state.world.w);camera.y=clamp(y,0,state.world.h);moveMode=false;if(follow){follow=false;updateNavigationStatus();}},
 visit:visitNimble,
 paintPortrait:(canvas,e)=>renderer.drawPortrait(canvas,e,{...options,founderPreview:true,reducedMotion:true,time:0}),
 portraitAge:e=>Math.min(12,Math.floor(12*e.age/maturityAge(e.type)))
});
// Start with a clear view of the den. The minimap is available on demand.
if(!$('minimapPanel').hidden)$('minimapToggle').click();
$('minimapToggle').addEventListener('click',()=>{
 if(innerWidth<=704&&!$('inspector').hidden)$('closeInspector').click();
});
function visitNimble(id){
 const e=nimb(id);if(!e)return;
 moveMode=false;camera.x=e.x;camera.y=e.y;camera.zoom=Math.max(.8,camera.zoom);follow=true;selectCreature(e.id);
}

let biologyView=null,cleanupTitle=null,returnToTitle=false,panelPages=null,inspectPages=null;
const displayBudget=new FrameBudget(options.quality==='low'),drawOptions={...options},lastView={state:null,x:NaN,y:NaN,zoom:NaN,selected:null,w:0,h:0,quality:null,labels:null,motion:null};
function showScience(chapterId='development',entity=selected()){
 const fromTitle=$('welcomeDialog').open||returnToTitle;if($('welcomeDialog').open)$('welcomeDialog').close();
 showPanel('Biology explorer','', 'science','CELLS · ORGANISMS · ECOSYSTEMS');returnToTitle=fromTitle;
 biologyView=mountBiology($('panelBody'),{chapterId,entity,state,reducedMotion:options.reducedMotion,onChapter:id=>showScience(id,entity)});biologyView.draw(performance.now());
}
function openTitleMenu(){
 keys.clear();biologyView?.dispose();biologyView=null;panelPages?.dispose();panelPages=null;returnToTitle=false;if($('panelDialog').open){panelKind='';$('panelDialog').close();}if($('setupDialog').open)$('setupDialog').close();
 cleanupTitle?.();cleanupTitle=mountStartMenu($('startMenuBody'),{hasSave:wasSaved,summary:wasSaved?`${state.habitat.name} · ${living().length} Nimbles · generation ${state.stats.generation||1}`:'Begin with two founders and explore a changing ecosystem.',founders:living().slice(0,2),drawPortrait:(canvas,e)=>renderer.drawPortrait(canvas,e,{...options,reducedMotion:true,time:0}),copying,onQuick:()=>{if(wasSaved)return openSetup();$('welcomeDialog').close();cleanupTitle?.();cleanupTitle=null;beginExpedition({level:0,startSite:'center',difficulty:'gentle',diet:'omnivore',quick:true,founderGenes:{ears:1,tail:1,legs:1,fur:1,display:1}})},onFull:()=>$('fullBtn').click(),onContinue:()=>{copying=false;save();$('welcomeDialog').close();cleanupTitle?.();cleanupTitle=null;updateUI();},onNew:openSetup,onLoad:()=>$('saveFile').click(),onScience:()=>showScience('organization',null)});
 if(!$('welcomeDialog').open)$('welcomeDialog').showModal();
}
function save(){if(!wasSaved||copying)return false;try{localStorage.setItem(STORAGE,JSON.stringify(payload()));lastSave=Date.now();saveFailed=false;return true;}catch{saveFailed=true;lastSave=Date.now();return false;}}
function prefs(){try{localStorage.setItem(PREFS,JSON.stringify(options));}catch{}}
function showPanel(title,html,kind='menu',eyebrow='LIVING WILDS'){
 biologyView?.dispose();biologyView=null;panelPages?.dispose();panelPages=null;keys.clear();panelKind=kind;
 const usePages=kind!=='science'&&kind!=='pair'&&kind!=='family';
 $('closePanel').textContent=kind==='pair'?'Return to habitat':'×';$('closePanel').setAttribute('aria-label',kind==='pair'?'Return to habitat':'Close dialog');
 $('panelDialog').classList.toggle('pair-dialog',kind==='pair');$('panelTitle').textContent=title;$('panelEyebrow').textContent=eyebrow;$('panelBody').innerHTML=html;$('panelPager').hidden=!usePages;
 if(!$('panelDialog').open)$('panelDialog').showModal();
 if(usePages)panelPages=new ScreenPages({body:$('panelBody'),pager:$('panelPager')});
}
function closePanel(){if(panelKind==='evolution'&&state.evolution.choicesPending){bankMutation(state);save();toast('Points saved for a later mutation opportunity.');}panelKind='';biologyView?.dispose();biologyView=null;panelPages?.dispose();panelPages=null;$('panelDialog').close();if(returnToTitle)openTitleMenu();}
$('habitatUpdatesBtn').onclick=()=>{
 const messages=[state.autoBreed?'Automatic survival, courtship and breeding are on.':'Survival is automatic. Automatic breeding is paused.',state.habitat.desc];
 if(!$('weatherAlert').hidden)messages.push($('weatherAlert').textContent);
 if($('toast').textContent)messages.push($('toast').textContent);
 for(const event of (state.events||[]).slice(-2).reverse())messages.push(event.text);
 const paragraphs=messages.map(message=>`<p>${esc(message)}</p>`);
 if(!$('introTip').hidden)paragraphs.push(`<p>${$('introTip').querySelector('p').innerHTML}</p>`);
 showPanel('Habitat updates',`<div class="guide-content">${paragraphs.join('')||'<p>No recent habitat updates.</p>'}</div>`,'updates');
};
$('closePanel').onclick=closePanel;$('panelDialog').addEventListener('cancel',e=>{e.preventDefault();closePanel();});
function updateNavigationStatus(){$('followBtn').querySelector('span').textContent=follow?'Following':'Follow';$('followBtn').setAttribute('aria-pressed',String(follow));$('followBtn').classList.toggle('active',follow);$('introTip').hidden=state.time>9||!!selectedId||placingFlag||!!state.beacon;}
function selectCreature(id){if(innerWidth<=704&&!$('minimapPanel').hidden)$('minimapToggle').click();moveMode=false;placingFlag=false;syncRally();inspectPages?.dispose();inspectPages=null;selectedId=id;inspectorKey='';$('inspector').hidden=false;updateInspector();updateNavigationStatus();}
function ageSummary(e,growth){
 const age=`age ${clock(e.age)}`;
 if(e.hp<=0)return `Died of ${e.causeOfDeath||'unknown causes'} at ${clock(e.age)}`;
 const summary=`${lifeStageLabel(growth.stage)} · ${age}`;
 if(growth.nextStageAge!=null)return `${summary} · ${lifeStageLabel(growth.nextStage)} in ${clock(growth.nextStageAge-e.age)}`;
 if(growth.stage==='elder'&&Number.isFinite(e.lifespan))return `${summary} · natural lifespan ${clock(e.lifespan)}`;
 return summary;
}
function wildlifeBreedingSummary(e,growth){
 if(e.wildPregnancy)return `Offspring due in ${clock(e.wildPregnancy.remaining)}.`;
 if(growth.ageFraction<1)return `Reaches breeding age in ${clock(growth.maturity-e.age)}.`;
 if(growth.stage==='elder')return 'Past breeding age.';
 if(e.wildCooldown>0)return `Breeding recovery ${clock(e.wildCooldown)}.`;
 return 'Breeding depends on a mate and resources.';
}
function displayExpression(e,trait){
 const tier=trait.names[geneLevel(e,'display')];
 if(e.sex!=='M')return tier+' display · carried';
 if(displayStrength(e)===0&&e.age<maturityAge('nimble'))return tier+' display · not yet visible';
 if(e.age<maturityAge('nimble'))return tier+' display · developing';
 return tier+' male display';
}
function coatDescription(e){
 return coatAppearance(e).name+' coat · '+Math.round(100*coatMatch(e,state))+'% match with '+backgroundName(e,state);
}
function updateInspector(){const e=selected();if(!e){inspectPages?.dispose();inspectPages=null;$('inspector').hidden=true;return;}const st=traitStats(e,state),growth=growthProfile(e),is=e.type==='nimble',name=is?`Nimble ${e.id}`:ANIMALS[e.type]?.name||e.type;const key=`${e.id}/${is}/${state.mode}/${canReproduce(state,'asexual')}/${Object.keys(ACTIVE_ABILITIES).map(id=>getMutationLevel(state,id)).join(',')}`;
 if(key!==inspectorKey){inspectPages?.dispose();inspectPages=null;inspectorKey=key;$('inspectContent').innerHTML=`<div class="creature-name"><h2>${esc(name)}</h2><span class="tag">${is?e.sex==='F'?'♀':'♂':ANIMALS[e.type]?.role}</span></div><div id="lifeStatus" class="life-status" title="Age and remaining time are measured in habitat time."></div><p id="behavior" class="behavior"></p><p id="behaviorNote"></p><div id="dietStatus" class="diet-status"></div><div class="meter"><span>Health</span><div class="track"><i id="healthBar"></i></div><span id="healthNumber"></span></div><div class="meter energy" title="Food is stored as energy. Movement and traits consume it."><span>Food</span><div class="track"><i id="energyBar"></i></div><span id="energyNumber"></span></div><div class="meter hydration"><span>Water</span><div class="track"><i id="waterBar"></i></div><span id="waterNumber"></span></div><p id="survivalStatus" class="survival-status"></p><div id="sizeStatus" class="size-status"></div><p id="roleStatus" class="life-status"></p><div class="mini-stats"><div><b id="massNumber"></b><span>mass units</span></div><div><b id="foodNumber"></b><span>food / min</span></div><div><b id="genNumber"></b><span>generation</span></div></div><p id="traitSummary" class="trait-summary"></p><div class="inspect-buttons">${is?'<button data-command="move">Move here…</button><button data-command="scout">Scout frontier</button><button data-command="auto">Automatic</button><button data-command="dash">Dash</button><button data-command="defend">Defend</button><button data-command="pair" class="wide">Choose a mate</button><button data-command="family" class="wide">Family tree</button>':''}<button data-command="dna" class="wide">Traits & inheritance</button><button data-command="biology" class="wide">Biology & body systems</button><button data-command="cancel-pair" id="cancelPair" class="wide" hidden>Cancel breeding request</button></div><div id="activeAbilities" class="ability-buttons">${is?Object.entries(ACTIVE_ABILITIES).filter(([id])=>getMutationLevel(state,id)>0).map(([id,label])=>`<button data-command="ability-${id}" data-ability="${id}">${label}</button>`).join(''):''}</div><p id="matingStatus" class="tiny" style="margin:12px 0 0"></p>`;}
 $('behaviorNote').textContent=behaviorNote(state,e);$('behavior').textContent=(e.action||'exploring').replaceAll('_',' ');$('dietStatus').textContent=DIET_LABELS[dietOf(e)]+(dietOf(e)==='herbivore'?' · plants and fungi':dietOf(e)==='carnivore'?' · animal prey':' · plants and prey');for(const [id,label] of Object.entries(ACTIVE_ABILITIES)){const button=$('activeAbilities').querySelector(`[data-ability="${id}"]`);if(button){const cooldown=e[id+'Cooldown']||0;button.textContent=label+(cooldown>0?' · '+clock(cooldown):'');button.disabled=e.hp<=0||cooldown>0;}}$('healthBar').style.width=clamp(e.hp/st.maxHp*100,0,100)+'%';$('healthNumber').textContent=Math.ceil(e.hp);$('energyBar').style.width=clamp(e.energy/st.maxEnergy*100,0,100)+'%';$('energyNumber').textContent=Math.round(e.energy/st.maxEnergy*100)+'%';$('waterBar').style.width=clamp(e.hydration??100,0,100)+'%';$('waterNumber').textContent=Math.round(e.hydration??100)+'%';$('massNumber').textContent=st.mass.toFixed(2);$('foodNumber').textContent=(st.foodNeed*60).toFixed(0);$('genNumber').textContent=e.generation||1;
 $('lifeStatus').textContent=ageSummary(e,growth);
 const young=growth.ageFraction<1;
 const adult=young?traitStats({...e,age:growth.maturity},state):null;
 const health=`Max health ${st.maxHp}${young?' (adult '+adult.maxHp+')':''}`;
 const speed=`top speed ${growth.development==='pupa'?0:Math.round(st.speed)}${young?' (adult '+Math.round(adult.speed)+')':''}`;
 const moving=`Moving at ${Math.round(Math.hypot(e.vx||0,e.vy||0))}`;
 const conditions=[];
 if(e.energy<st.maxEnergy*.33)conditions.push('hungry');
 if((e.hydration??100)<35)conditions.push('thirsty');
 if(e.heatStress>0)conditions.push('overheating');
 if(e.coldStress>0)conditions.push('cold stress');
 if(e.poisonTime>0)conditions.push('poisoned');
 if(geneLevel(e,'camo')>0)conditions.push(`concealment ${Math.round(camouflageStrength(e,state)*100)}%`);
 $('survivalStatus').textContent=[health,speed,moving,...conditions].join(' · ');
 const form=['larva','pupa','nymph','tadpole'].includes(growth.development)?` · ${growth.development}`:'';
 $('sizeStatus').textContent=`Body length ${growth.bodyLengthCm.toFixed(1)} cm · ${Math.round(growth.scale*100)}% of adult length${form}. A basic adult Nimble measures 35 cm on this scale.`;
 const role=foodWebRole(state,e);
 const hunters=role.threatTypes.map(type=>type==='nimble'?'Nimble':ANIMALS[type]?.name||type);
 $('roleStatus').textContent=hunters.length?`${role.label}. Visible hunters that could catch it include ${hunters.join(' and ')}.`:role.label+'.';
 const waiting=is?queuedBreedingStatus(state,e):null;const cancelHidden=!waiting?.queued;if($('cancelPair').hidden!==cancelHidden)$('cancelPair').hidden=cancelHidden;
 const traitLabels=TRAITS.filter(t=>t.key!=='display'&&!(is&&t.key==='coat')&&geneLevel(e,t.key)>0)
  .map(t=>t.names[geneLevel(e,t.key)]+' '+t.name.toLowerCase());
 if(is){
  const display=TRAITS.find(t=>t.key==='display');
  if(e.sex==='M'||geneLevel(e,'display')>0)traitLabels.unshift(displayExpression(e,display));
  traitLabels.unshift(coatDescription(e));
 }
 $('traitSummary').textContent=traitLabels.join(' · ')||'A simple body and small paws.';
 $('matingStatus').textContent=is?(waiting?.queued?waiting.reason:colonyBreedingStatus(state,e).reason):`${ANIMALS[e.type]?.desc||''} · ${wildlifeBreedingSummary(e,growth)}`;
 if(!inspectPages)inspectPages=new ScreenPages({body:$('inspectViewport'),pager:$('inspectPager'),label:'Study'});
 if(!$('panelDialog').open&&!$('welcomeDialog').open&&!$('setupDialog').open&&!$('portrait').hasAttribute('data-screen-page-hidden'))renderer.drawPortrait($('portrait'),e,{...options,time:state.time});
}
$('inspectContent').onclick=e=>{const action=e.target.closest('[data-command]')?.dataset.command,n=nimb();if(!action)return;if(action==='biology')return showScience('organization',selected());if(action==='cancel-pair'&&n){cancelBreedingRequest(state,queuedBreedingStatus(state,n).request);save();updateInspector();return;}if(action==='family')return openFamily(n?.id);if(action==='dna')return showDNA(selected());if(!n)return;if(action.startsWith('ability-'))return activateAbility(n,action.slice(8));if(action==='move'){placingFlag=false;moveMode=true;$('inspector').hidden=true;toast('Tap a destination on the habitat.');syncRally();}if(action==='scout'){scout(n);return;}if(action==='auto'){n.target=null;n.auto=true;moveMode=false;toast('Automatic behavior resumed.');}if(action==='dash')dash(state,n);if(action==='defend')defend(state,n);if(action==='pair')pairPanel(n.id);};
function activateAbility(e,id){const result=useAbility(state,e,id);toast(result.reason);updateInspector();return result;}
$('closeInspector').onclick=()=>{inspectPages?.dispose();inspectPages=null;$('inspector').hidden=true;selectedId=null;follow=false;moveMode=false;updateNavigationStatus();};
function weatherName(t){return{clear:'Clear skies',rain:'Rain',storm:'Storm',snow:'Snow',heat:'Heat wave',fog:'Mist'}[t]||t;}
function goalsComplete(){return state.habitat.goals.every(([k,n])=>(state.stats[k]||0)>=n)&&living().length>0;}
function updateUI(){observeFamilies(state);const alive=living(),season=state.season,ev=state.evolution,journey=expeditionSummary(state);$('explorationLabel').textContent=`${Math.round(journey.exploredPercent)}% explored · ${journey.discovered}/${journey.totalLandmarks} discoveries`;$('goalLabel').textContent=`${journey.goalTitle}: ${Math.floor(journey.goalProgress)}/${journey.goalTarget}`;$('population').textContent=alive.length;$('generation').textContent=state.stats.generation||1;$('seasonName').textContent=season.name;$('seasonIcon').dataset.season=season.index;$('weatherLabel').textContent=`${weatherName(state.weather.type)} · ${Math.round(getTemperature(state))}°C`;$('habitatName').textContent=state.habitat.name;$('levelNumber').textContent=String(state.level+1).padStart(2,'0')+' / '+HABITATS.length;$('seasonProgress').style.width=clamp(season.age/120*100,0,100)+'%';$('seasonCountdown').textContent=clock(120-season.age);
 updateLabMutation();$('pointBadge').textContent=ev.points;$('evolveBtn').classList.toggle('ready',ev.choicesPending);$('mutationNotice').classList.toggle('ready',ev.choicesPending);$('mutationCountdown').textContent=ev.choicesPending?'Choose now':'In '+clock(ev.nextAt-state.time);
 const playback=paused?'Resume':'Pause';
 if($('pauseBtn').title!==playback){$('pauseBtn').title=playback;$('pauseBtn').innerHTML=glyph(paused?'play':'pause');$('pauseBtn').setAttribute('aria-label',playback);}
 $('speedBtn').textContent=speed+'×';$('speedBtn').setAttribute('aria-label','Simulation speed '+speed+'×. Tap to cycle.');
 updateNavigationStatus();syncRally(alive);$('breedBtn').disabled=alive.length===0;
 const harsh=['storm','snow','heat'].includes(state.weather.type);$('weatherAlert').hidden=!harsh;$('weatherAlert').textContent=state.weather.type==='storm'?'Storm arriving. Refuges reduce exposure.':state.weather.type==='snow'?'Cold weather. Fur conserves warmth; food still matters.':'Heat wave. Thick fur and larger bodies cost more energy.';
 if(goalsComplete()&&!state.completed){state.completed=true;state.unlocked=Math.max(state.unlocked,Math.min(HABITATS.length-1,state.level+1));toast('Habitat studied. A new environment is available.');save();}$('nextBtn').hidden=!state.completed||state.level>=HABITATS.length-1;
 updateInspector();
 for(const item of [...(state.events||[])].reverse()){if(item.time<=lastEvent)continue;const row=document.createElement('div');row.className='event-item';row.textContent=item.text;$('eventFeed').append(row);setTimeout(()=>row.remove(),5200);}if(state.events?.length)lastEvent=Math.max(lastEvent,...state.events.map(e=>e.time));while($('eventFeed').children.length>2)$('eventFeed').firstChild.remove();
 if(!alive.length&&!$('panelDialog').open&&!$('welcomeDialog').open&&!$('setupDialog').open&&!$('breedDialog').open){showPanel('A new beginning?',`<p class="muted">This lineage did not survive. Try a different balance of food needs, warmth, speed, and defense.</p><button id="retryBtn" class="primary wide">Begin again with two founders</button>`,'extinct');$('retryBtn').onclick=()=>restart();}
 if(ev.choicesPending&&!$('welcomeDialog').open&&!$('setupDialog').open&&!$('panelDialog').open&&!$('breedDialog').open)showEvolution();
}
function mutationArt(id){const extras={spines:'<path d="M32 36l-8-17 15 9 4-18 9 16 12-19 4 20 17-12-5 21" fill="#f4d17c" stroke="#9c7848" stroke-width="2"/>',venom:'<path d="M83 38l5 11 5-12M75 54q10 9 17 0" fill="#e6f1bd" stroke="#5a9c66" stroke-width="3"/><path d="M102 46q-13 17 0 19 13-2 0-19" fill="#70bf86"/>',sail:'<path d="M35 36l8-20 11 8 11-16 11 22 8 5" fill="#ed9c68" stroke="#a16948" stroke-width="2"/>',leap:'<path d="M14 65q8-48 31-48M11 43l3 22 19-6" fill="none" stroke="#e3b638" stroke-width="4"/><path d="M39 63l-8 13M77 61l9 14" stroke="#527bc7" stroke-width="6"/>',burrow:'<ellipse cx="60" cy="65" rx="43" ry="13" fill="#b99768"/><ellipse cx="60" cy="64" rx="27" ry="8" fill="#6a6453"/><path d="M18 52l-5-5M100 53l7-7" stroke="#b99768" stroke-width="3"/>',alarm:'<path d="M92 34q13 12 0 25M101 26q22 21 0 41" fill="none" stroke="#edbf3c" stroke-width="4"/>',camo:'<ellipse cx="61" cy="46" rx="33" ry="27" fill="#f9fbff" fill-opacity=".65" stroke="#5685d5" stroke-width="2" stroke-dasharray="5 5"/><path d="M23 23l-9 9m86 24 9 9" stroke="#f1bb36" stroke-width="4"/>',fur:'<path d="M29 43l-9-8 9-7-5-9 13-2 5-10 11 6 11-7 7 11 12-1 1 11 10 8-8 10" fill="#f4cd79" stroke="#b79359" stroke-width="3"/>',horns:'<path d="M48 29L42 7 55 21M70 27L78 6 77 29" fill="#ffe89c" stroke="#c8aa55" stroke-width="3"/>',claws:'<path d="M35 62l-7 12 11-5 2 7 7-13M74 62l7 12 1-7 10 4-10-12" fill="#ffe591" stroke="#c6a349" stroke-width="2"/>',armor:'<path d="M40 32l10-10 11 8 11-6 10 10-10 10-12-5-10 5Z" fill="#6687ca" stroke="#355f9e" stroke-width="3"/>',webbing:'<path d="M35 59l-12 14 24-3 1-12M74 59l18 15-24-5" fill="#ffcf68" stroke="#b3893a" stroke-width="2"/>',ears:'<ellipse cx="43" cy="21" rx="10" ry="19" fill="#9dbdff"/><ellipse cx="75" cy="21" rx="10" ry="19" fill="#9dbdff"/>',tail:'<path d="M32 49Q6 45 17 23" fill="none" stroke="#7fa7ed" stroke-width="10" stroke-linecap="round"/>',legs:'<path d="M40 54l-7 19M72 54l10 19" stroke="#496fac" stroke-width="7" stroke-linecap="round"/>',fat:'<ellipse cx="58" cy="47" rx="39" ry="24" fill="#a6c8ff"/>',size:'<circle cx="107" cy="30" r="6" fill="#ffcf68"/><path d="M105 49v18M96 58h18" stroke="#cba344" stroke-width="3"/>',coat:'<path d="M37 36l7 9M66 28l8 13M56 54l9 6" stroke="#5979b9" stroke-width="7" stroke-linecap="round"/>',asexual:'<circle cx="93" cy="51" r="15" fill="#ffd677"/><circle cx="95" cy="48" r="2" fill="#34518b"/>',fertility:'<path d="M95 24c-9-11-18 3 0 13 18-10 9-24 0-13" fill="#ee6674"/>',seasonalBreeding:'<circle cx="99" cy="23" r="9" fill="#ffd577"/><path d="M99 9V4M99 42v-5M85 23h-5M117 23h-5" stroke="#d8a52a" stroke-width="2"/>'};return `<svg viewBox="0 0 130 85" aria-hidden="true"><ellipse cx="61" cy="72" rx="38" ry="6" fill="#cfdcf4"/>${['fur','ears','tail','legs','spines','sail'].includes(id)?extras[id]:''}<ellipse cx="60" cy="46" rx="30" ry="25" fill="#9bbcf4" stroke="#7098d6" stroke-width="2"/><circle cx="73" cy="42" r="3" fill="#264677"/><circle cx="48" cy="42" r="3" fill="#264677"/><ellipse cx="62" cy="53" rx="4" ry="2" fill="#627fad"/>${!['fur','ears','tail','legs','spines','sail'].includes(id)?extras[id]||'':''}</svg>`;}
function showEvolution(tab='choices'){evoTab=tab;const ev=state.evolution,pending=ev.choicesPending;let cards=tab==='all'?MUTATIONS:mutationChoices(state);if(pending&&!cards.length&&tab!=='history')cards=MUTATIONS.filter(m=>m.kind==='trait'&&getMutationLevel(state,m.id)>0);if(!pending&&tab==='choices'){cards=MUTATIONS.filter(m=>getMutationLevel(state,m.id)>0);if(!cards.length)cards=mutationChoices({...state,evolution:{...ev,choicesPending:true}});}
 showPanel(pending?'Choose the next possibility':'Your evolving lineage',`<div class="evo-intro"><p>${pending?'Choose one change for future offspring, or bank the points for a more expensive ability.':'Your lineage grows through inherited variation. The next choice arrives in '+clock(ev.nextAt-state.time)+'.'}</p><span class="points-pill">✦ ${ev.points} points</span></div><div class="panel-tabs"><button data-evo="choices" class="${tab==='choices'?'active':''}">${pending?'Three possibilities':'Lineage'}</button><button data-evo="all" class="${tab==='all'?'active':''}">All traits & abilities</button><button data-evo="history" class="${tab==='history'?'active':''}">History</button></div>${tab==='history'?`<div class="guide-content">${ev.history.length?`<table class="guide-table"><tr><th>Choice</th><th>Level</th><th>Points</th></tr>${[...ev.history].reverse().map(x=>`<tr><td>${esc(MUTATIONS.find(m=>m.id===x.id)?.name||x.id)}</td><td>${x.level}</td><td>${x.cost}</td></tr>`).join('')}</table>`:'<p>Your first mutation choice is still ahead. Two founders, many possible futures.</p>'}</div>`:`<div class="mutation-grid">${cards.map(m=>{const level=getMutationLevel(state,m.id),maxed=level>=m.maxLevel,cost=mutationCost(state,m.id);return `<article class="mutation-card ${level?'chosen':''}"><div class="mutation-icon">${mutationArt(m.id)}</div><span class="tier">${maxed?'FULLY UNLOCKED':`LEVEL ${level+1} OF ${m.maxLevel}`}</span><h3>${esc(m.name)}</h3><p>${esc(m.description)}</p><div class="tradeoff">${esc(m.tradeoff)}</div><button data-mutation="${m.id}" class="${pending&&!maxed&&ev.points>=cost?'primary':''}" ${!pending||maxed||ev.points<cost?'disabled':''}>${maxed?'Unlocked':pending?ev.points<cost?`Needs ${cost} points`:`${level?'Level up':'Choose'} · ${cost} points`:`${cost} points · next opportunity`}</button>${m.kind==='trait'&&level>0?`<div class="retune-controls"><label for="target-${m.id}">Future offspring target<select id="target-${m.id}" data-target="${m.id}">${Array.from({length:level+1},(_,n)=>`<option value="${n}" ${n===(ev.targets?.[m.id]??level)?'selected':''}>${TRAITS.find(t=>t.key===m.id)?.names[n]||n} · level ${n}</option>`).join('')}</select></label><button data-retune="${m.id}" disabled>Retune · 1 point</button></div>`:''}</article>`;}).join('')}</div>`}<div class="budget-note">${Object.values(ev.levels).reduce((a,b)=>a+b,0)} upgrade levels researched. Explore, discover landmarks, and complete field goals for more research points. Bigger bodies, armor, and fast legs increase food costs. Newborns inherit and express their own traits; adults keep their DNA. In All traits, retune an unlocked trait for 1 point at a mutation opportunity—for example, shed thick fur before a hot climate.</div><p id="mutationFeedback" class="mutation-feedback" role="status" aria-live="polite"></p><div class="evo-footer"><p class="tiny">Choosing a mutation is a game intervention. In nature, mutations arise without a goal and natural selection acts across generations.</p><button id="bankBtn">${pending?'Save points for later':'Return to habitat'}</button></div>`,'evolution','THE NEXT GENERATION');
 $('panelBody').querySelectorAll('[data-evo]').forEach(b=>b.onclick=()=>showEvolution(b.dataset.evo));$('panelBody').querySelectorAll('[data-mutation]').forEach(b=>b.onclick=()=>{const result=chooseMutation(state,b.dataset.mutation);if(result.ok){panelKind='';$('panelDialog').close();save();updateUI();toast(result.reason);}else $('mutationFeedback').textContent=result.reason;});$('bankBtn').onclick=()=>{if(pending)bankMutation(state);panelKind='';$('panelDialog').close();save();updateUI();};
 for(const select of $('panelBody').querySelectorAll('[data-target]'))select.onchange=()=>{const id=select.dataset.target;$('panelBody').querySelector(`[data-retune="${id}"]`).disabled=!pending||ev.points<1||Number(select.value)===(ev.targets?.[id]??getMutationLevel(state,id));};
 for(const button of $('panelBody').querySelectorAll('[data-retune]'))button.onclick=()=>{const id=button.dataset.retune,target=Number($('panelBody').querySelector(`[data-target="${id}"]`).value),result=setTraitTarget(state,id,target);if(result.ok){panelKind='';$('panelDialog').close();save();updateUI();toast(result.reason);}else $('mutationFeedback').textContent=result.reason;};
}
$('evolveBtn').onclick=()=>showEvolution(state.evolution.choicesPending?'choices':'all');
function showDNA(e){
 if(!e)return;
 const is=e.type==='nimble',stats=traitStats(e,state);
 const rows=TRAITS.filter(t=>is||t.key!=='display').map(t=>{
  const alleles=(e.genes[t.key]||[0,0]).map(v=>v?t.letter:t.letter.toLowerCase());
  let expressed=t.names[geneLevel(e,t.key)],label=t.name;
  if(is&&t.key==='coat'){
   label='Coat shade';
   expressed='Shade '+(1+geneLevel(e,'coat'))+' of 3';
  }
  if(is&&t.key==='display')expressed=displayExpression(e,t);
  const row=`<tr><td>${label}</td><td><span class="dna-pair">${alleles.map(a=>'<span>'+a+'</span>').join('')}</span></td><td>${expressed}</td></tr>`;
  if(!is||t.key!=='coat')return row;
  const pigmentPair=(e.pigments||[0,0]).map(n=>'P'+n).join(' / ');
  return row+`<tr><td>Coat pigment</td><td>${pigmentPair}</td><td>${coatAppearance(e).name} coat</td></tr>`;
 }).join('');
 showPanel(`${is?'Nimble '+e.id:ANIMALS[e.type]?.name} · traits`,`<div class="guide-content">
  <p>Sexual offspring inherit one allele per gene from each parent. For additive traits, the parental average is the expected level across many offspring. A particular baby can differ.</p>
  ${is?'<p>A shade gene and a pigment gene work together to produce the coat color. P0, P1, and P2 are pigment alleles. Both parents can pass on male display alleles. The tail fan and bright shoulder patch develop as a male matures.</p>':''}
  <table class="guide-table"><thead><tr><th>Trait</th><th>Alleles</th><th>Expression</th></tr></thead><tbody>${rows}</tbody></table>
  <p>Mass ${stats.mass.toFixed(2)} units · baseline food ${(stats.foodNeed*60).toFixed(1)} energy per minute. Moving and temperature exposure add to that cost.</p>
  <p class="tiny">Nimbles are fictional. Real inheritance often involves many genes and the environment.</p>
 </div>`,'dna','INHERITANCE & TRADEOFFS');
}
function pairPanel(preferredId=null,partnerId=null,comparison='appearance',mode=state.mode){
 const colony=living(),asexual=mode==='asexual',budding=canReproduce(state,'asexual');
 const roles=[{key:'a',label:asexual?'Budding parent':'Egg parent',group:colony.filter(e=>asexual||e.sex==='F')}];
 if(!asexual)roles.push({key:'b',label:'Sperm parent',group:colony.filter(e=>e.sex==='M')});
 const requests=state.breedingQueue||[];
 const inheritance=asexual?'A bud inherits both alleles from its single parent.':'Sexual offspring inherit one allele per trait from each parent.';
 let activeRequest;
 const parentCard=({key,label,group})=>{
  const browse=group.length>1;
  return `<section class="pair-card" aria-labelledby="role-${key}">
   <div class="pair-role"><label id="role-${key}" for="parent-${key}">${label}</label><span id="count-${key}"></span></div>
   <div class="pair-photo">
    ${group.length?`<canvas id="photo-${key}" data-mate-portrait role="img"></canvas>`:'<span class="pair-vacancy">No living parent</span>'}
    ${browse?`<button type="button" class="pair-arrow previous" data-cycle="-1" data-slot="${key}" aria-label="Previous ${label.toLowerCase()}">‹</button>
    <button type="button" class="pair-arrow following" data-cycle="1" data-slot="${key}" aria-label="Next ${label.toLowerCase()}">›</button>`:''}
   </div>
   <div class="pair-identity"><select id="parent-${key}" data-parent="${key}" ${group.length?'':'disabled'}>
    ${group.length?group.map(e=>`<option value="${e.id}">Nimble ${e.id}</option>`).join(''):'<option>None available</option>'}
   </select><p class="pair-stage" id="stage-${key}"></p><p class="pair-trait" id="trait-${key}"></p></div>
  </section>`;
 };
 showPanel(asexual?'Choose a budding parent':'Choose a breeding pair',`<div class="pair-workspace">
  <div class="pair-tools">
   <label>Mode<select id="pairMode" aria-label="Reproduction mode"><option value="sexual">Sexual</option><option value="asexual" ${budding?'':'disabled'}>${budding?'Asexual budding':'Budding · locked'}</option></select></label>
   <label>${asexual?'Inspect':'Compare'}<select id="pairCompare"><option value="appearance">Looks</option><option value="condition">Vitals</option><option value="diet">Diet</option>${TRAITS.map(t=>`<option value="${t.key}">${esc(t.name)}</option>`).join('')}</select></label>
   ${requests.length?`<label class="pair-requests">Waiting (${requests.length})<select id="waitingPairs" aria-label="Waiting pairings"><option value="" disabled>View pair</option>${requests.map(q=>`<option value="${q.id}">${q.parentAId}${q.parentBId?' + '+q.parentBId:' · budding'}</option>`).join('')}</select></label>`:''}
  </div>
  <div class="pair-parents">${roles.map(parentCard).join('')}</div>
  <div class="pair-outcome"><div class="pair-decision"><div class="pair-readiness"><b id="pairStatusLabel">Pair status</b><p id="pairSelection" role="status" aria-live="polite"></p></div>
   <button id="manualBreed" class="primary">Queue selected parents</button></div>
   <p class="pair-note" id="pairNote"></p></div><output id="pairAnnouncement" class="pair-sr" aria-live="polite"></output>
 </div>`,'pair','REPRODUCTION');
 $('pairMode').value=mode;
 $('pairCompare').value=comparison;
 const parent=key=>nimb(Number($('parent-'+key)?.value));
 function updateCard({key,group}){
  const e=parent(key);
  if(!e)return;
  $('count-'+key).textContent=`${group.indexOf(e)+1} / ${group.length}`;
  const stage=lifeStageLabel(growthProfile(e).stage);
  $('stage-'+key).textContent=`${stage} · Gen ${e.generation||1}`;
  const trait=TRAITS.find(t=>t.key===$('pairCompare').value);
  let detail;
  if(trait){
   const alleles=(e.genes[trait.key]||[0,0]).map(v=>v?trait.letter:trait.letter.toLowerCase()).join(' / ');
   if(trait.key==='coat')detail=coatDescription(e);
   else if(trait.key==='display')detail=displayExpression(e,trait)+' · '+alleles;
   else detail=`${trait.names[geneLevel(e,trait.key)]} · ${alleles}`;
  }else if($('pairCompare').value==='condition')detail=`${Math.round(e.hp)} health · ${Math.round(e.energy)} energy`;
  else if($('pairCompare').value==='diet')detail=DIET_LABELS[dietOf(e)];
  else detail=TRAITS.find(t=>t.key==='size').names[geneLevel(e,'size')]+' · '+coatAppearance(e).name+' coat';
  $('trait-'+key).textContent=detail;
  const canvas=$('photo-'+key);
  if(canvas.dataset.matePortrait!==String(e.id)){
   canvas.dataset.matePortrait=e.id;
   canvas.setAttribute('aria-label',`Nimble ${e.id}, ${stage}`);
   renderer.drawPortrait(canvas,e,{...options,reducedMotion:true,time:0});
  }
 }
 function refresh(){
  roles.forEach(updateCard);
  const a=parent('a'),b=asexual?null:parent('b'),complete=!!a&&(asexual||!!b);
  const ready=breedingStatus(state,mode,a,b);
  const elder=[a,b].find(e=>e&&growthProfile(e).stage==='elder');
  activeRequest=complete&&requests.find(q=>q.mode===mode&&q.parentAId===a.id&&q.parentBId===(b?.id??null));
  let reason=ready.reason;
  if(!complete)reason=colony.length?(asexual?'Choose a living parent.':`A living ${a?'sperm':'egg'} parent is needed.`):'There are no living Nimbles in this colony.';
  else if(elder)reason=`Nimble ${elder.id} is past breeding age. Choose a younger parent.`;
  else if(reason.startsWith('Colony capacity:'))reason=reason.split('. ')[0]+'. This pair will wait for space.';
  else if(reason.startsWith('Mate: '))reason=`Nimble ${b.id} · ${reason.slice(6)}`;
  $('pairStatusLabel').textContent=activeRequest?'Request queued':!complete||elder?'Parent needed':ready.ok?'Ready now':'Starts when ready';
  $('pairSelection').textContent=reason;
  $('pairNote').textContent=activeRequest?(paused?'Return to the habitat and press Resume to advance the queue.':'The queue advances when you return to the habitat.'):inheritance;
  $('pairSelection').parentElement.classList.toggle('ready',ready.ok&&!activeRequest);
  if($('waitingPairs'))$('waitingPairs').value=activeRequest?String(activeRequest.id):'';
  $('manualBreed').disabled=!activeRequest&&(!complete||!!elder);
  $('manualBreed').classList.toggle('primary',!activeRequest);
  $('manualBreed').textContent=activeRequest?'Cancel request':ready.ok?(asexual?'Begin budding':'Breed selected parents'):'Queue selected parents';
 }
 for(const role of roles){
  const preferred=role.key==='b'?(partnerId??preferredId):preferredId;
  const chosen=role.group.find(e=>e.id===preferred)||role.group.find(e=>breedingReady(e,state))||role.group[0];
  const select=$('parent-'+role.key);
  if(chosen)select.value=String(chosen.id);
  select.onchange=refresh;
 }
 for(const arrow of $('panelBody').querySelectorAll('[data-cycle]'))arrow.onclick=()=>{
  const select=$('parent-'+arrow.dataset.slot),length=select.options.length;
  select.selectedIndex=(select.selectedIndex+Number(arrow.dataset.cycle)+length)%length;
  refresh();
  const role=roles.find(r=>r.key===arrow.dataset.slot);
  $('pairAnnouncement').textContent=`Nimble ${select.value} selected as ${role.label.toLowerCase()}.`;
 };
 $('pairCompare').onchange=refresh;
 $('pairMode').onchange=e=>{
  const a=parent('a'),b=parent('b');state.mode=e.target.value;
  pairPanel(a?.id,b?.id,$('pairCompare').value);$('pairMode').focus();save();
 };
 if($('waitingPairs'))$('waitingPairs').onchange=e=>{
  const q=requests.find(q=>q.id===Number(e.target.value));
  if(q){pairPanel(q.parentAId,q.parentBId,$('pairCompare').value,q.mode);$('waitingPairs').focus();}
 };
 $('manualBreed').onclick=()=>{
  const a=parent('a'),b=asexual?null:parent('b'),view=$('pairCompare').value;
  if(activeRequest){
   cancelBreedingRequest(state,activeRequest);save();
   pairPanel(a.id,b?.id,view,mode);
   $('pairSelection').textContent='Request canceled. '+$('pairSelection').textContent;
   $('manualBreed').focus();return;
  }
  const result=requestBreeding(state,mode,a,b);
  if(!result.ok){$('pairSelection').textContent=result.reason;return;}
  save();
  if(result.child){panelKind='';$('panelDialog').close();startLab(mode,a,b,result.child,true);return;}
  pairPanel(a.id,b?.id,view,mode);
  $('pairSelection').textContent=result.reason.startsWith('Earlier pairing replaced.')?'Earlier pairing replaced. '+$('pairSelection').textContent:'Queued. '+$('pairSelection').textContent;
  $('closePanel').focus();
 };
 refresh();
}
let labChildId = null;
function updateLabMutation(){
 if (!$('breedDialog').open) return;
 const {choicesPending,points,nextAt} = state.evolution;
 const status = choicesPending
   ? `${points} points · Choose a mutation for future offspring.`
   : `${points} ${points === 1 ? 'point' : 'points'} saved · Next choice in ${clock(nextAt-state.time)}.`;
 $('breedMutationStatus').textContent = status;
 $('breedMutation').textContent = choicesPending ? 'Choose a mutation' : 'View traits & abilities';
 $('breedMutation').classList.toggle('primary', choicesPending);
 if (labChildId === null) return;
 const child = state.entities.find(e => e.id === labChildId);
 const pregnancy = state.entities.find(e => e.pregnancy?.child.id === labChildId)?.pregnancy;
 let result;
 if (child?.hp > 0) result = `${DIET_LABELS[dietOf(child)]} Nimble ${child.id} joined the colony.`;
 else if (pregnancy) result = `Nimble ${labChildId} is developing. Birth in ${clock(pregnancy.remaining)} of habitat time.`;
 else result = `Nimble ${labChildId} did not survive.`;
 if ($('breedResult').textContent !== result) $('breedResult').textContent = result;
}
function openLabMutations(){
 // Close the top-layer cell explorer before opening the interactive mutation panel.
 if(repro.active)repro.finish();
 $('breedDialog').close();
 showEvolution(state.evolution.choicesPending?'choices':'all');
}
$('breedMutation').onclick=openLabMutations;
function showLabStage({title, detail, rows, final, sexual, hasInheritedGenes, traitChanged}) {
 $('cellStageTitle').textContent = title;
 $('cellStageDetail').textContent = detail;
 if (!rows) return;
 $('cellTraitsTitle').textContent = final ? 'Offspring trait levels' : 'Inherited alleles';
 const rowMarkup = ([label, values]) => `<tr><th scope="row">${label}</th>${values.map(value => `<td>${esc(String(value))}</td>`).join('')}</tr>`;
 $('cellTraitRows').innerHTML = rows.map(rowMarkup).join('');
 let note = 'Each capital letter adds one trait level.';
 if (final && traitChanged) note = sexual ? 'Mean = expected average. An arrow marks a mutation.' : 'An arrow marks a mutation after copying.';
 else if (final) note = sexual ? 'The parental mean predicts an average across offspring.' : 'A bud copies its parent’s alleles before any mutation.';
 else if (sexual && !hasInheritedGenes) note = 'The original alleles were not recorded for this offspring.';
 $('cellTraitNote').textContent = note;
}
function startLab(mode,a,b,child,queued=false) {
 keys.clear();
 labChildId = queued ? child.id : null;
 $('breedTitle').textContent = mode === 'sexual' ? 'Sexual inheritance' : 'Asexual budding';
 $('skipBreed').textContent = 'Finish animation';
 $('breedResult').textContent = queued ? '' : 'Fictional model. No colony offspring.';
 $('breedDialog').showModal();
 updateLabMutation();
 repro.start(mode,a,b,child,() => {
   if (queued) {
     const born = state.entities.find(e => e.id === child.id && e.hp > 0);
     if (born) selectCreature(born.id);
     save();
   }
   $('skipBreed').textContent = 'Return to habitat';
   updateUI();
 }, showLabStage);
}
new ResizeObserver(() => {
 if ($('breedDialog').open && repro.done) repro.draw();
}).observe($('reproCanvas'));
function cellLab(mode='sexual'){
 const parents=living();
 if(!parents.length)return;
 const a=parents.find(p=>p.sex==='F')||parents[0],b=parents.find(p=>p.sex==='M')||a;
 const allele=(parent,key)=>parent.genes[key]?.[Math.random()<.5?0:1]||0;
 const genes=Object.fromEntries(TRAITS.map(({key})=>[key,mode==='sexual'?[allele(a,key),allele(b,key)]:[...(a.genes[key]||[0,0])]]));
 const child={...a,id:'model',age:0,genes,pigments:inheritPigments(a,b,mode),inheritedGenes:structuredClone(genes),mutations:[]};
 startLab(mode,a,b,child,false);
}
$('labBtn').onclick=()=>{showPanel('Inside a new beginning',`<p class="muted">Watch a magnified teaching model without changing the colony. Routine births happen automatically in the habitat.</p><div class="menu-grid"><button id="sexualLab" class="menu-item"><b>Fertilization & inheritance</b><span>Sperm, egg, inherited alleles, and the first cell divisions.</span></button><button id="asexualLab" class="menu-item"><b>Asexual budding</b><span>DNA copying and a new bud, without sperm–egg fusion.</span></button></div>`,'lab');$('sexualLab').onclick=()=>{closePanel();cellLab('sexual');};$('asexualLab').onclick=()=>{closePanel();cellLab('asexual');};};
$('breedBtn').onclick=()=>pairPanel();$('skipBreed').onclick=()=>{if(repro.active)repro.finish();else $('breedDialog').close();};$('breedDialog').addEventListener('cancel',e=>{e.preventDefault();if(repro.active)repro.finish();$('breedDialog').close();});
function habitatChange(level){placingFlag=false;moveMode=false;state=createState(level,state);selectedId=null;inspectorKey='';camera={x:state.world.w/2,y:state.world.h/2,zoom:startingZoom()};follow=false;lastEvent=-1;$('eventFeed').replaceChildren();closePanel();save();updateUI();toast(`Your lineage entered ${HABITATS[level].name}. Traits, points, and seasons continue.`);}
function habitats(){showPanel('Choose an environment',`<p class="muted">Travel starts a new region of the selected biome. Your living lineage, developing Nimble offspring, and research come with you; seasons continue. Complete habitat observations to unlock more destinations. A new expedition can start in any biome.</p><div class="objective-list">${state.habitat.goals.map(([key,total,label])=>`<div>${(state.stats[key]||0)>=total?'✓':'○'} ${label}: ${Math.min(total,Math.floor(state.stats[key]||0))} / ${total}</div>`).join('')}</div><div class="habitat-grid" style="margin-top:20px">${HABITATS.map((h,i)=>`<button class="habitat-card" data-level="${i}" ${i>state.unlocked?'disabled':''}><h3>${i+1}. ${h.name}</h3><p>${esc(h.desc)}</p><span>${i===state.level?'CURRENT':i>state.unlocked?'LOCKED':'EXPLORE'} · ${h.temp}°C BASE</span></button>`).join('')}</div>`,'habitats','A CHANGING WORLD');$('panelBody').querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.level);if(i<=state.unlocked)habitatChange(i);});}
$('habitatsBtn').onclick=habitats;$('nextBtn').onclick=()=>habitatChange(Math.min(HABITATS.length-1,state.level+1));
function guide(tab='play'){const pages={play:`<h3>Your main choice is evolution</h3><p>Two primitive Nimbles begin beside food and a refuge. They forage, flee, court, and reproduce automatically. Predators arrive gradually. At timed opportunities, choose one mutation or bank your points for a more expensive ability.</p><p>Tap Rally or press G, then choose a spot in the habitat. Nimbles gather there when their needs allow. Tap the flag count to find the group, or Release to let them roam. Tap a creature to inspect it. Tap Move and a destination for an optional manual order. WASD and arrow keys pan the camera, including while paused. Space dashes the selected Nimble, and F defends. Drag ground to explore, scroll or pinch to zoom. Pair Nimbles lets you choose parents manually. Researched active abilities can be used from the inspector: Q leaps, E burrows, and R calls an alarm. Open the Life guide from Menu to study species, plants, fungi, and their roles.</p><p>Open Minimap and click a spot to move your view. Open My Nimbles, swipe sideways or use its arrows, then choose a portrait to inspect and follow that animal. Send a Nimble to Scout frontier to reveal new ground. The Journal lists discoveries and continuing research goals. New expeditions offer custom founders, biome recommendations, and three survival difficulty levels.</p><p>Each opportunity allows one purchase, with separate tier limits for each adaptation. There is no total lineage upgrade cap. The mutation screen shows every benefit and its cost. Retuning an unlocked trait costs one point and changes future offspring targets, so a lineage can shed costly fur or armor as conditions change. Adult DNA does not change when you make a choice.</p>`,ecosystem:`<h3>Hunger, thirst & competition</h3><p>All animals spend stored food energy and water. They seek meals and pond water automatically. Grazers compete for plants, fruit-eaters visit orchards, pollinators support regrowth, aquatic prey share pond food, and carnivores must catch a meal. Heat and running increase thirst. Food and water regenerate slowly, so crowding and changing seasons can produce shortages. Hungry and dehydrated animals slow, breed less, and eventually lose health.</p><h3>Hunts have real outcomes</h3><p>A hunter must reach its target to deal damage. Claws, horns, armor, body size, speed, and evasive tails change encounters. Nimbles can repel nearby predators automatically or with the Defend button. A larger or faster body also costs more food.</p><h3>Coat color and camouflage</h3><p>A coat that matches the local background shortens the distance at which a predator can spot a Nimble. A moss coat can blend into summer grass and stand out against winter snow. The inspector shows the current match.</p><p>The Camouflage mutation adds concealment. Translucency shows its strength. Still animals blend best, movement weakens it, and attacks reveal them. Nearby animals can still see one another.</p>`,traits:`<h3>Advantages come with costs</h3><table class="guide-table"><tr><th>Change</th><th>Tradeoff</th></tr>${MUTATIONS.map(m=>`<tr><td>${m.name}</td><td>${m.tradeoff}</td></tr>`).join('')}</table><p>Mass changes health, food needs, and acceleration. Fur changes both cold protection and heat retention. A suitable trait in one habitat can be costly in another.</p>`,life:`<h3>Growing up</h3><p>Watch a baby's body length, maximum health and top speed rise as it grows. A hunter that can catch a baby may be too small to take on the adult. Select an animal to see its next life stage. Its age advances with habitat time. Animals that survive long enough grow old and die of old age.</p><h3>Sexual dimorphism and mate choice</h3><p>Sexual dimorphism means males and females of a species differ in appearance. Either Nimble parent can transmit display alleles. As a male matures, a bright shoulder patch and a tail fan develop. During courtship he spreads and shakes his fan. A bright display or a coat that contrasts with the background helps a female see his signal. It also makes him easier for predators to spot. Mate choice can change how common a heritable display becomes over generations, a form of sexual selection.</p><h3>Courtship, cycles, and offspring</h3><p>Adult males approach ready females and perform a brief courtship. A female can reject a male when conditions or compatibility are poor. Female fertile windows and seasonal food affect how often courtship succeeds. A developing offspring takes time before birth.</p><p>Sexual offspring inherit one allele from each parent for each modeled trait. The average of the parents’ additive trait levels is the expected value across offspring; individual babies may differ. Random and player-directed mutations occur after that inherited combination.</p><p>Asexual budding is an unlockable ability of these fictional creatures. The offspring copies one parent’s alleles and sex unless a mutation changes an allele. Budding uses more of that parent’s energy.</p><h3>Evolution is across generations</h3><p>Prey and predators also reproduce, inherit variable traits, and experience random mutations. Animals that survive and reproduce contribute more offspring. Immigration can refill an extinct wild species and is labeled separately.</p><p class="tiny">Player-directed mutations are a game intervention. In real natural evolution, mutations do not appear because an organism needs them. Nimbles are fictional, and timing, trait genetics, and behavior are simplified.</p>`,seasons:`<h3>Four seasons, thirteen habitats</h3><p>Spring, summer, autumn, and winter cycle every two simulation minutes. The habitat’s base climate combines with seasonal temperature and weather. Food regrowth, exposure, and fertile windows also change.</p><p>Rain, storms, mist, heat waves, and snow animate across the habitat. Refuges reduce weather exposure. Broad webbed feet improve travel through water. The low-graphics option reduces weather particles for slower devices.</p>`};showPanel('Field notes',`<div class="panel-tabs">${[['play','How to play'],['traits','Tradeoffs'],['life','Life & inheritance'],['seasons','Seasons'],['ecosystem','Ecosystem']].map(([k,n])=>`<button data-guide="${k}" class="${tab===k?'active':''}">${n}</button>`).join('')}</div><div class="guide-content">${pages[tab]}</div>`,'guide');$('panelBody').querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>guide(b.dataset.guide));}
function showLifeGuide(tab='animals'){
 const guideAnimal=type=>({
  id:0,type,age:maturityAge(type),sex:type==='deer'?'M':'F',hp:100,energy:90,hydration:100,
  diet:ANIMALS[type].diet,genes:Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]])),action:'resting'
 });
 const animals=Object.entries(ANIMALS),fictional=new Set(['thornback','gloamhound','glowtoad']);
 const body=tab==='animals'?`<p class="muted">${animals.length} wild species share ${HABITATS.length} biomes. Each has a diet, life cycle, inherited variation, and a role in the food web. An animal can hunt smaller organisms and still be prey for a larger hunter.</p><div class="life-guide-grid">${animals.map(([id,a])=>`<article class="life-card"><canvas data-guide-animal="${id}" width="190" height="120" aria-label="${id==='deer'?'Adult meadow deer buck with branched antlers':esc(a.name)+' illustration'}"></canvas><div><span class="life-role ${a.role}">${a.pollinator?'Pollinator':a.role==='predator'?'Hunter':a.diet==='carnivore'?'Small hunter / prey':a.diet==='omnivore'?'Forager / prey':'Grazer / prey'}${fictional.has(id)?' · fictional':''}</span><h3>${esc(a.name)}</h3><span class="diet-tag">${DIET_LABELS[a.diet]||'Omnivore'}</span><p>${esc(a.desc)}${id==='deer'?' Look for branched antlers on bucks and pale spots on fawns.':''}</p><small>Adult at ${clock(maturityAge(id))} · Typical lifespan ${clock(lifeHistory(id).lifespan)} · Egg or gestation time ${clock(lifeHistory(id).gestation)}</small></div></article>`).join('')}</div>`:tab==='plants'?`<p class="muted">Plant and fungal foods have different nutrition and regrowth. Their visible fruit or leaves thin out as animals feed. Pollinators support nearby regrowth.</p><div class="life-guide-grid">${Object.entries(PLANTS).map(([id,p])=>`<article class="life-card plant"><canvas data-guide-plant="${id}" width="190" height="120" aria-label="${esc(p.name)} illustration"></canvas><div><span class="life-role">${id==='mushroom'?'Fungus':'Edible flora'}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc||p.effect||'A shared, finite food source.')}</p><small>${p.nutrition} base energy per food unit · stock ${p.capacity} · water +${p.waterGain||0}</small></div></article>`).join('')}${Object.entries(TREE_TYPES).map(([id,t])=>`<article class="life-card plant"><canvas data-guide-plant="tree:${id}" width="190" height="120" aria-label="${esc(t.name||id)} tree illustration"></canvas><div><span class="life-role">Tree canopy</span><h3>${esc(t.name||id)}</h3><p>${esc(t.desc||'A distinctive part of this biome’s landscape.')}</p></div></article>`).join('')}</div>`:`<p class="muted">Research new adaptations at mutation opportunities. Active abilities appear on the selected Nimble; passive traits remain visible on its body.</p><div class="ability-guide-grid">${['spines','venom','sail','leap','burrow','alarm'].map(id=>{const m=MUTATIONS.find(m=>m.id===id);return m?`<article class="mutation-card"><div class="mutation-icon">${mutationArt(id)}</div><h3>${esc(m.name)}</h3><p>${esc(m.description)}</p><div class="tradeoff">${esc(m.tradeoff)}</div><span class="tier">${m.kind==='trait'?'INHERITED BODY TRAIT':'ACTIVE ABILITY'}</span></article>`:'';}).join('')}</div><button id="guideMutations" class="primary wide">View mutation choices</button>`;
 showPanel('A richer living world',`<div class="panel-tabs"><button data-life-tab="animals" class="${tab==='animals'?'active':''}">Animals & organisms</button><button data-life-tab="plants" class="${tab==='plants'?'active':''}">Plants & fungi</button><button data-life-tab="abilities" class="${tab==='abilities'?'active':''}">New abilities</button></div>${body}`,'lifeGuide','THE FIELD GUIDE');
 for(const b of $('panelBody').querySelectorAll('[data-life-tab]'))b.onclick=()=>showLifeGuide(b.dataset.lifeTab);
 for(const canvas of $('panelBody').querySelectorAll('[data-guide-animal]'))renderer.drawPortrait(canvas,guideAnimal(canvas.dataset.guideAnimal),{...options,reducedMotion:true,time:0});
 for(const canvas of $('panelBody').querySelectorAll('[data-guide-plant]'))renderer.drawPlantPortrait(canvas,canvas.dataset.guidePlant,{...options,reducedMotion:true,time:0});
 if($('guideMutations'))$('guideMutations').onclick=()=>showEvolution(state.evolution.choicesPending?'choices':'all');
}
function showPlant(source){const kind=source.kind||'berry',p=PLANTS[kind]||PLANTS.berry;
 const soilAnimals=Math.floor(source.soilPrey||0);
 const soilStatus=soilAnimals===1?'1 soil invertebrate is available.':soilAnimals>1?`${soilAnimals} soil invertebrates are available.`:'The patch has no soil invertebrates available to catch.';
 showPanel(p.name,`<div class="plant-study"><canvas id="plantPortrait" width="350" height="200" aria-label="${esc(p.name)}"></canvas><div><span class="eyebrow">SHARED FOOD SOURCE</span><h3>${Number(source.food).toFixed(1)} / ${p.capacity} food stock</h3><p>${esc(p.desc||p.effect||'A finite food source shared by local animals.')}</p><p>${p.nutrition} base energy per food unit. ${p.waterGain||0} hydration from each meal. Herbivores and omnivores can forage here.</p><p>${source.pollination>0?'Pollinators are helping this plant regrow.':'Food regrows gradually with season and weather.'}</p><p><strong>Soil prey</strong> · ${soilStatus} Carnivore Nimbles can hunt them here.</p><button id="plantGuideBtn">Open plant field guide</button></div></div>`,'plant','PLANTS & FUNGI');renderer.drawPlantPortrait($('plantPortrait'),kind,{...options,reducedMotion:true,time:0});$('plantGuideBtn').onclick=()=>showLifeGuide('plants');}
function showEcosystem(){
 const r=resourceSummary(state),percent=n=>Math.round(clamp(n,0,1)*100),status=r.foodRatio<.15?'Food is scarce':r.waterRatio<.2?'Water is scarce':r.foodRatio<.4?'Food is under pressure':'Resources are available';
 const ages={newborn:0,juvenile:0,adolescent:0,adult:0,elder:0};
 const soilPrey=state.world.bushes.reduce((total,patch)=>total+Math.floor(patch.soilPrey||0),0);
 for(const animal of state.entities)if(animal.hp>0)ages[growthProfile(animal).stage]++;
 showPanel('Food, water & survival',`<p class="muted">${status}. Every animal must stay fed and hydrated. More mouths deplete shared resources faster, and shortages reduce survival and reproduction.</p><div class="ecosystem-grid"><article><span>FOOD REMAINING</span><b>${percent(r.foodRatio)}%</b><div class="resource-track"><i style="width:${percent(r.foodRatio)}%"></i></div><p>${Math.round(r.landFood)} plant and fungal stock · ${Math.round(r.aquaticFood)} aquatic food · ${soilPrey} soil invertebrates</p></article><article><span>POND WATER</span><b>${percent(r.waterRatio)}%</b><div class="resource-track water"><i style="width:${percent(r.waterRatio)}%"></i></div><p>Animals drink from pond edges. Heat and movement increase thirst.</p></article><article><span>LIVING POPULATION</span><b>${r.population}</b><p>${living().length} Nimbles · ${r.prey} prey · ${r.predators} predators</p></article><article><span>UNDER PRESSURE</span><b>${r.hungry} hungry · ${r.thirsty} thirsty</b><p>Low food or water slows animals and can eventually cost health.</p></article></div><div class="guide-content"><h3>Age structure</h3><p>${ages.newborn} in the earliest stage · ${ages.juvenile} juveniles · ${ages.adolescent} adolescents · ${ages.adult} adults · ${ages.elder} elders</p><p>Old-age deaths in this habitat: ${state.stats.oldAge||0}. Watch how births and survival to adulthood change the population over time.</p><h3>A shared food web</h3><p>Herbivore Nimbles eat plants and fungi. Carnivores hunt animal prey using teeth and hunting adaptations. Omnivores can use both food sources with lower efficiency. Wild diets differ too: grazers crop grass, monkeys prefer fruit, pollinators visit flowers, and hunters must catch a meal. Bees and butterflies boost nearby plant regrowth. All foods and water remain finite.</p><h3>Growth has limits</h3><p>Food regrows gradually, with seasons and weather changing its rate. Pond water refills slowly and rain helps. Crowding can strip food stocks, reduce successful breeding, and cause starvation or dehydration. Wildlife immigration is limited by available resources. Population ceilings also keep the game fast.</p><h3>Detection, pursuit & defense</h3><p>Speed, body mass, water, hunger, and hydration change a chase. Nimbles flee, dash, or use horns and claws to repel hunters. Armor reduces incoming damage. Tap a Nimble to use Dash or Defend yourself.</p><p>A coat that matches the local habitat helps a Nimble escape notice. A contrasting male display may catch the eye of both a mate and a predator. The Camouflage mutation adds concealment, especially while still, and costs food energy. The game shows concealment with transparency.</p></div><button id="ecosystemDone" class="primary wide">Return to habitat</button>`,'ecosystem','LIFE IN BALANCE');
 $('ecosystemDone').onclick=closePanel;
}
$('ecosystemBtn').onclick=showEcosystem;
function menu(){const wild=state.entities.filter(e=>e.hp>0&&e.type!=='nimble'),prey=wild.filter(e=>ANIMALS[e.type]?.role==='prey').length;showPanel('Your living world',`<div class="world-summary"><span><b>${living().length}</b> Nimbles</span><span><b>${prey}</b> prey</span><span><b>${wild.length-prey}</b> predators</span><span><b>${state.stats.wildBirths||0}</b> wild births</span></div><div class="menu-grid"><button data-menu="family" class="menu-item"><b>Family tree</b><span>Trace an offspring’s alleles back to the parents.</span></button><button data-menu="science" class="menu-item"><b>Biology explorer</b><span>Animated cells, body systems, inheritance, behavior, and evolution.</span></button><button data-menu="title" class="menu-item"><b>Start menu</b><span>Continue, choose a new environment, or open a saved colony.</span></button><button data-menu="lifeGuide" class="menu-item"><b>Life guide</b><span>Illustrated wildlife, plants, fungi, diets, and new abilities.</span></button><button data-menu="journal" class="menu-item"><b>Expedition journal</b><span>Exploration, landmarks, and continuing field goals.</span></button><button data-menu="colony" class="menu-item"><b>Inspect colony</b><span>Find every Nimble, inspect its life stage, and see exact breeding status.</span></button><button data-menu="ecosystem" class="menu-item"><b>Ecosystem</b><span>Food and water stocks, survival needs, and population pressure.</span></button><button data-menu="evolution" class="menu-item"><b>Evolution</b><span>Mutation choices, unlocked abilities, and lineage history.</span></button><button data-menu="habitats" class="menu-item"><b>Environments</b><span>Habitat observations and places to explore.</span></button><button data-menu="guide" class="menu-item"><b>Field notes</b><span>Simple controls, inheritance, and the cost of each trait.</span></button><button data-menu="save" class="menu-item"><b>Save & share</b><span>Download a save, open one, or copy a progress link.</span></button><button data-menu="settings" class="menu-item"><b>Display & simulation</b><span>Graphics, weather studies, and automatic breeding.</span></button><button data-menu="restart" class="menu-item"><b>New game</b><span>Choose a map, difficulty, and custom, random, or recommended founders.</span></button></div><p class="tiny" style="margin:17px 0 0">Progress saves on this device every 10 seconds. Earlier saves remain separate.</p>`);$('panelBody').querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>({family:()=>openFamily(),science:()=>showScience('organization'),title:openTitleMenu,lifeGuide:()=>showLifeGuide(),journal:showJournal,colony:showColony,ecosystem:showEcosystem,evolution:()=>showEvolution(state.evolution.choicesPending?'choices':'all'),habitats,guide,save:savePanel,settings,restart:confirmRestart}[b.dataset.menu])());}
$('menuBtn').onclick=menu;$('newGameBtn').onclick=openSetup;
function settings(){showPanel('Display & simulation',`<div class="settings-row"><label for="optQuality">Low graphics<small>Less weather detail and 30 fps rendering. Simulation rules stay the same.</small></label><input id="optQuality" type="checkbox" ${options.quality==='low'?'checked':''}></div><div class="settings-row"><label for="optMotion">Reduced motion<small>Quieter weather and no lightning.</small></label><input id="optMotion" type="checkbox" ${options.reducedMotion?'checked':''}></div><div class="settings-row"><label for="optLabels">Creature labels<small>Show names above animals.</small></label><input id="optLabels" type="checkbox" ${options.labels?'checked':''}></div><div class="settings-row"><label for="optPerf">Frame-rate display<small>See rendering fps and the live entity count.</small></label><input id="optPerf" type="checkbox" ${options.performance?'checked':''}></div><div class="settings-row"><label for="autoBreed">Automatic reproduction<small>Adults court, may reject mates, and reproduce when ready.</small></label><input id="autoBreed" type="checkbox" ${state.autoBreed?'checked':''}></div><div class="settings-row"><label for="simSpeed">Simulation speed</label><select id="simSpeed"><option value="0.5" ${speed===.5?'selected':''}>Half speed</option><option value="1" ${speed===1?'selected':''}>Normal</option><option value="2" ${speed===2?'selected':''}>Double speed</option></select></div><div class="settings-row"><label for="studyWeather">Weather study<small>Set a condition to compare trait costs.</small></label><select id="studyWeather">${['clear','rain','storm','snow','heat','fog'].map(w=>`<option value="${w}" ${state.weather.type===w?'selected':''}>${weatherName(w)}</option>`).join('')}</select></div><button id="settingsDone" class="primary wide" style="margin-top:20px">Done</button>`,'settings');for(const [id,key]of[['optMotion','reducedMotion'],['optLabels','labels'],['optPerf','performance']])$(id).onchange=e=>{options[key]=e.target.checked;prefs();};$('optQuality').onchange=e=>{options.quality=e.target.checked?'low':'auto';prefs();};$('autoBreed').onchange=e=>{state.autoBreed=e.target.checked;save();};$('simSpeed').onchange=e=>speed=Number(e.target.value);$('studyWeather').onchange=e=>{setWeather(state,e.target.value);save();};$('settingsDone').onclick=closePanel;}
let cleanupSetup=null;
function openSetup(){
 cleanupTitle?.();cleanupTitle=null;
 keys.clear();if($('panelDialog').open){panelKind='';$('panelDialog').close();}if($('welcomeDialog').open)$('welcomeDialog').close();
 cleanupSetup?.();$('setupDialog').showModal();
 cleanupSetup=mountSetup($('setupBody'),{onStart:beginExpedition,onCancel:()=>{$('setupDialog').close();cleanupSetup?.();cleanupSetup=null;openTitleMenu();},drawPortrait:(canvas,e,preview)=>renderer.drawPortrait(canvas,e,{...options,...preview,reducedMotion:true,time:0})});
}
function beginExpedition(setup){placingFlag=false;state=createState(setup.level,null,setup);resetFamilies(null,state);selectedId=null;inspectorKey='';camera={...startPosition(state.world),zoom:startingZoom()};camera.y+=42;lastEvent=-1;paused=false;follow=false;moveMode=false;panelKind='';$('setupDialog').close();cleanupSetup?.();cleanupSetup=null;$('inspector').hidden=true;$('eventFeed').replaceChildren();wasSaved=true;copying=false;save();updateUI();$('world').focus();}
function confirmRestart(){openSetup();}
function restart(){openSetup();}
$('setupDialog').addEventListener('cancel',e=>{e.preventDefault();$('setupDialog').close();cleanupSetup?.();cleanupSetup=null;openTitleMenu();});
function scout(e){const fog=state.exploration;if(!fog)return;let target=null,best=Infinity;for(let i=0;i<fog.cells.length;i++){if(fog.cells[i])continue;const x=Math.min(state.world.w-50,(i%fog.cols+.5)*fog.cellSize),y=Math.min(state.world.h-50,(Math.floor(i/fog.cols)+.5)*fog.cellSize),d=(e.x-x)**2+(e.y-y)**2;if(d<best){best=d;target={x,y};}}if(!target)return toast('This map is fully explored. Visit another habitat or begin a new expedition.');e.target=target;e.auto=true;follow=true;selectedId=e.id;toast('Scouting the nearest unexplored frontier. Food, water, and weather still matter.');}
function showColony(){
 const limits=populationLimits(state),all=living();
 showPanel('Your colony',`<p class="muted">${all.length} living Nimbles · ${limits.pending} developing offspring · colony limit ${limits.nimbles}. Tap any individual to inspect and follow it.</p><div class="colony-grid">${all.map(e=>`<button class="colony-card" data-inspect="${e.id}"><canvas data-colony-portrait="${e.id}" width="160" height="95" aria-label="Nimble ${e.id} portrait"></canvas><b>Nimble ${e.id} · ${e.sex==='F'?'♀':'♂'}</b><span>Gen ${e.generation} · ${DIET_LABELS[dietOf(e)]} · ${lifeStageLabel(growthProfile(e).stage)} · Age ${clock(e.age)}</span><span>Health ${Math.round(e.hp)} · Water ${Math.round(e.hydration??100)}%</span><small>${esc(colonyBreedingStatus(state,e).reason)}</small></button>`).join('')}</div>`,'colony','EACH INDIVIDUAL MATTERS');
 for(const canvas of $('panelBody').querySelectorAll('[data-colony-portrait]'))renderer.drawPortrait(canvas,nimb(Number(canvas.dataset.colonyPortrait)),{...options,reducedMotion:true,time:0});
 for(const button of $('panelBody').querySelectorAll('[data-inspect]'))button.onclick=()=>{closePanel();visitNimble(Number(button.dataset.inspect));};
}
function showJournal(){
 const x=expeditionSummary(state),exp=state.expedition,landmarks=exp?.landmarks||[],known=new Set(exp?.discovered||[]);
 showPanel('Expedition journal',`<div class="journal-summary"><div><b>${Math.round(x.exploredPercent)}%</b><span>map explored</span></div><div><b>${x.discovered} / ${x.totalLandmarks}</b><span>landmarks</span></div><div><b>${x.completed}</b><span>field goals completed</span></div></div><div class="field-goal"><span class="eyebrow">CURRENT FIELD GOAL</span><h3>${esc(x.goalTitle)}</h3><p>${Math.floor(x.goalProgress)} / ${x.goalTarget} · Complete goals and discoveries for research points.</p><div class="resource-track"><i style="width:${Math.min(100,x.goalProgress/Math.max(1,x.goalTarget)*100)}%"></i></div></div><p class="muted">Move a Nimble or use Scout frontier to reveal ground. Camera movement alone does not explore. Discovered terrain is remembered; wildlife must be in the colony's current sight to be visible.</p><div class="landmark-grid">${landmarks.map(l=>`<article class="landmark-card ${known.has(l.id)?'known':''}"><span>${known.has(l.id)?'DISCOVERED':'UNEXPLORED'}</span><h3>${known.has(l.id)?esc(l.name):'Unknown landmark'}</h3><p>${known.has(l.id)?esc(l.kind)+' · research earned':'Travel beyond the known ground to find it.'}</p>${known.has(l.id)?`<button data-landmark="${esc(l.id)}">View location</button>`:''}</article>`).join('')}</div><div class="guide-content"><h3>Field log</h3>${[...(exp?.log||[])].reverse().slice(0,12).map(e=>`<p>${clock(e.time)} · ${esc(e.text)}</p>`).join('')||'<p>Your discoveries and completed goals will appear here.</p>'}</div><div class="save-actions"><button id="journalSkip">Choose another field goal</button><button id="journalColony">Inspect colony</button><button id="journalTravel">Travel to another habitat</button><button id="journalDone" class="primary">Return to habitat</button></div>`,'journal','DISCOVER · ADAPT · SURVIVE');
 for(const b of $('panelBody').querySelectorAll('[data-landmark]'))b.onclick=()=>{const l=landmarks.find(l=>l.id===b.dataset.landmark);if(l&&known.has(l.id)){camera.x=l.x;camera.y=l.y;follow=false;closePanel();}};
 $('journalSkip').onclick=()=>{skipExpeditionGoal(state);save();showJournal();};$('journalColony').onclick=showColony;$('journalTravel').onclick=habitats;$('journalDone').onclick=closePanel;
}
$('journalBtn').onclick=showJournal;$('colonyBtn').onclick=showColony;

function openFamily(selected=selectedId){
 showPanel('Family tree','','family','LIVING WILDS · INHERITANCE');
 showFamily({state,body:$('panelBody'),selected,
   paint:(canvas,e)=>renderer.drawPortrait(canvas,e,{...options,founderPreview:true,reducedMotion:true,time:0}),
   visit:id=>{closePanel();visitNimble(id);},pairUp:()=>{$('breedBtn').click();}});
}
$('familyBtn').onclick=()=>openFamily();
function savePanel(){save();let legacy=false;try{legacy=!!(localStorage.getItem(TRAILS)||localStorage.getItem(PREVIOUS)||localStorage.getItem(LEGACY));}catch{}showPanel('Save & share your lineage',`<p class="muted">${saveFailed?'Device storage is unavailable; download a save to keep this lineage.':'Your lineage saves automatically on this device.'} Complete snapshots include mutation points, chosen abilities, seasons, courtships, developing offspring, and wildlife traits.</p><div class="save-actions"><button id="downloadSave" class="primary">Download save</button><button id="openSave">Open save file</button><button id="shareSave">Copy progress link</button>${legacy?'<button id="legacySave">Open earlier local save</button>':''}</div><div id="shareOutput" style="margin-top:15px"></div><p class="tiny" style="margin-top:18px">A progress link contains the saved world in its URL, so it may be long. A save file works when a school app limits link length. Opening a save replaces this version’s current device progress.</p>`,'save');$('downloadSave').onclick=download;$('openSave').onclick=()=>$('saveFile').click();$('shareSave').onclick=share;if(legacy)$('legacySave').onclick=()=>{try{restore(JSON.parse(localStorage.getItem(TRAILS)||localStorage.getItem(PREVIOUS)||localStorage.getItem(LEGACY)));closePanel();save();updateUI();toast('Earlier lineage imported. Its existing population and traits were preserved.');}catch(e){toast(e.message);}};}
function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(payload())],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=`Nimbles_Living_Wilds_${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Save file downloaded.');}
async function share(){const button=$('shareSave');button.disabled=true;button.textContent='Preparing…';try{const bytes=new TextEncoder().encode(JSON.stringify(payload(),(k,v)=>typeof v==='number'?Math.round(v*100)/100:v));const compressed=!!globalThis.CompressionStream,packed=compressed?new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()):bytes;let raw='';for(const b of packed)raw+=String.fromCharCode(b);const url=location.origin+location.pathname+'#save='+(compressed?'gz.':'raw.')+btoa(raw).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');let copied=false;try{await navigator.clipboard.writeText(url);copied=true;}catch{}$('shareOutput').innerHTML=`<p class="muted">${copied?'Progress link copied.':'Copy the link below.'}</p><input class="save-text" id="shareLink" aria-label="Progress link" readonly type="text">`;$('shareLink').value=url;if(!copied)$('shareLink').select();}catch{toast('Could not make that link. Download a save file instead.');}finally{button.disabled=false;button.textContent='Copy progress link';}}
$('saveFile').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>3000000)throw Error('Save file is too large.');restore(JSON.parse(await f.text()));wasSaved=true;copying=false;panelKind='';$('panelDialog').close();$('welcomeDialog').close();cleanupTitle?.();cleanupTitle=null;paused=false;save();updateUI();toast('Saved lineage opened.');}catch(err){toast('Could not open save: '+err.message);}e.target.value='';};
async function readShared(){if(!location.hash.startsWith('#save='))return;try{const str=location.hash.slice(6);if(str.length>600000)throw Error('The link is too large.');const dot=str.indexOf('.'),kind=str.slice(0,dot),bytes=Uint8Array.from(atob(str.slice(dot+1).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));let text;if(kind==='gz'){if(!globalThis.DecompressionStream)throw Error('Use current Chrome, or open a save file.');const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(),chunks=[];let n=0;for(;;){const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>3000000){await reader.cancel();throw Error('Expanded save is too large.');}chunks.push(r.value);}const out=new Uint8Array(n);let offset=0;for(const c of chunks){out.set(c,offset);offset+=c.length;}text=new TextDecoder().decode(out);}else if(kind==='raw')text=new TextDecoder().decode(bytes);else throw Error('Unsupported link.');restore(JSON.parse(text));wasSaved=true;copying=false;save();history.replaceState(null,'',location.pathname+location.search);toast('Shared lineage restored.');}catch(e){toast('Could not open progress link: '+e.message);}}
window.addEventListener('hashchange',async()=>{await readShared();if($('welcomeDialog').open)openTitleMenu();updateUI();});
$('pauseBtn').onclick=()=>{paused=!paused;updateUI();};$('fullBtn').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('The game already fills this window. Fullscreen is unavailable here.');}};
$('speedBtn').onclick=()=>{speed=speed===1?2:speed===2?.5:1;updateUI();};
// A flag is a shared destination. Individual movement and survival decisions
// stay in the simulation, including across save / restore and weather changes.
function syncRally(group=living()){
 const flag=state.beacon,active=!!flag||placingFlag;
 $('rallyStatus').hidden=!active;
 $('rallyBtn').setAttribute('aria-pressed',String(active));
 $('rallyBtn').disabled=!group.length;
 $('rallyBtn').title=placingFlag?'Cancel placement':flag?'Move rally flag':'Call your colony to a flag (G)';
 $('world').classList.toggle('placing',placingFlag||moveMode);
 if(!active)return;
 $('stopRally').textContent=placingFlag?'Cancel':'Release';
 $('findFlag').disabled=placingFlag;
 $('findFlag').title=placingFlag?'Press Enter to place at the center':'Center the view on the flag';
 if(placingFlag){$('rallyMessage').textContent='Tap the ground to plant your flag';return;}
 const radius=rallyRadius(state);
 const gathered=group.filter(e=>Math.hypot(e.x-flag.x,e.y-flag.y)<=radius).length;
 $('rallyMessage').textContent=gathered+' / '+group.length+' at the flag';
}
$('rallyBtn').onclick=()=>{
 placingFlag=!placingFlag;
 if(placingFlag){$('closeInspector').click();$('world').focus({preventScroll:true});$('toast').hidden=true;}
 syncRally();updateNavigationStatus();
};
$('stopRally').onclick=()=>{
 if(placingFlag)placingFlag=false;
 else{state.beacon=null;save();}
 syncRally();updateNavigationStatus();
};
$('findFlag').onclick=()=>{
 if(!state.beacon)return;
 follow=false;camera.x=state.beacon.x;camera.y=state.beacon.y;camera.zoom=Math.max(1,camera.zoom);updateNavigationStatus();
};
function placeRally(p){
 state.beacon={x:clamp(p.x,28,state.world.w-28),y:clamp(p.y,28,state.world.h-28)};
 for(const e of living()){e.auto=true;e.target=null;}
 placingFlag=false;follow=false;syncRally();updateNavigationStatus();save();
}
function zoom(f){camera.zoom=clamp(camera.zoom*f,.12,2.2);} $('zoomIn').onclick=()=>zoom(1.2);$('zoomOut').onclick=()=>zoom(1/1.2);$('fitBtn').onclick=()=>{camera={x:state.world.w/2,y:state.world.h/2,zoom:Math.max(.12,Math.min(renderer.w/(state.world.w+160),renderer.h/(state.world.h+160)))};follow=false;};$('followBtn').onclick=()=>{if(!nimb()){const first=living()[0];if(first)visitNimble(first.id);return;}follow=!follow;updateNavigationStatus();};
const canvas=$('world');canvas.addEventListener('pointerdown',e=>{canvas.focus();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const a=[...pointers.values()];pinch={distance:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),zoom:camera.zoom};drag=null;return;}drag={x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y,moved:false,button:e.button};});canvas.addEventListener('pointermove',e=>{if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2&&pinch){const a=[...pointers.values()];camera.zoom=clamp(pinch.zoom*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/Math.max(1,pinch.distance),.12,2.2);return;}if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){drag.moved=true;follow=false;camera.x=clamp(drag.cx-dx/camera.zoom,0,state.world.w);camera.y=clamp(drag.cy-dy/camera.zoom,0,state.world.h);}}});canvas.addEventListener('pointerup',e=>{pointers.delete(e.pointerId);if(pinch){if(!pointers.size)pinch=null;drag=null;return;}if(!drag||drag.moved){drag=null;return;}const p=renderer.screenToWorld(e.clientX,e.clientY,camera);if(p.x<0||p.y<0||p.x>state.world.w||p.y>state.world.h){drag=null;return;}if(placingFlag){placeRally(p);drag=null;return;}if(moveMode||drag.button===2){const n=nimb();if(n){n.target=p;n.auto=true;moveMode=false;runtimeFor(state).effects.add(state.effects,p.x,p.y,'⌖','#235cdd',1.4);$('inspector').hidden=false;toast('Destination set.');}}else{let found=null,d=Infinity;for(const entity of state.entities){if(entity.type!=='nimble'&&!visibleToColony(state,entity.x,entity.y))continue;const dist=Math.hypot(p.x-entity.x,p.y-entity.y);const radius=Math.max(18/camera.zoom,growthProfile(entity).bodyLengthCm*.75);if(dist<radius&&dist<d){d=dist;found=entity;}}if(found)selectCreature(found.id);else{const source=state.world.bushes.find(b=>visibleToColony(state,b.x,b.y)&&Math.hypot(p.x-b.x,p.y-b.y)<Math.max(30,20/camera.zoom));if(source){showPlant(source);drag=null;return;}}if(!found&&selectedId){selectedId=null;$('inspector').hidden=true;follow=false;}}drag=null;});canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);drag=null;pinch=null;});canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();const p=renderer.screenToWorld(e.clientX,e.clientY,camera);camera.zoom=clamp(camera.zoom*Math.exp(-e.deltaY*.0013),.12,2.2);const q=renderer.screenToWorld(e.clientX,e.clientY,camera);camera.x=clamp(camera.x+p.x-q.x,0,state.world.w);camera.y=clamp(camera.y+p.y-q.y,0,state.world.h);follow=false;},{passive:false});
window.addEventListener('keydown',e=>{if($('panelDialog').open||$('welcomeDialog').open||$('setupDialog').open||$('breedDialog').open||e.ctrlKey||e.metaKey||e.altKey||e.target.isContentEditable||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k===' '&&e.target.closest('button'))return;const panKey=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k);if(panKey||k===' ')e.preventDefault();if(panKey)follow=false;keys.add(k);if(e.repeat)return;const n=nimb();if(k==='p')$('pauseBtn').click();if(k==='f'&&n)defend(state,n);if(k==='q'&&n)activateAbility(n,'leap');if(k==='e'&&n)activateAbility(n,'burrow');if(k==='r'&&n)activateAbility(n,'alarm');if(k===' '&&n)dash(state,n);if(k==='g')$('rallyBtn').click();
 if(k==='enter'&&placingFlag&&e.target===canvas)placeRally(camera);
 if(k==='escape'){if(placingFlag){placingFlag=false;syncRally();}else $('closeInspector').click();}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
$('welcomeDialog').addEventListener('cancel',e=>e.preventDefault());$('biologyBtn').onclick=()=>showScience('organization');document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();save();}});window.addEventListener('beforeunload',()=>save());
let last=performance.now(),accumulator=0,renderFPS=0,frameCounter=0,fpsTime=performance.now();
function panCamera(dt){
 const active=document.activeElement;
 if(document.hidden||$('welcomeDialog').open||$('setupDialog').open||$('panelDialog').open||$('breedDialog').open||active?.isContentEditable||/INPUT|SELECT|TEXTAREA/.test(active?.tagName||''))return;
 const dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 const dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
 const length=Math.hypot(dx,dy);if(!length)return;
 follow=false;const distance=600*dt/camera.zoom;
 camera.x=clamp(camera.x+dx/length*distance,0,state.world.w);
 camera.y=clamp(camera.y+dy/length*distance,0,state.world.h);
}
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(document.hidden){accumulator=0;requestAnimationFrame(frame);return;}
 panCamera(dt);const occluded=$('welcomeDialog').open||$('setupDialog').open||$('panelDialog').open||$('breedDialog').open;
 const blocked=paused||$('welcomeDialog').open||$('setupDialog').open||$('panelDialog').open;
 const simStart=performance.now();
 if(!blocked){accumulator+=dt*speed;let n=0;while(accumulator>=1/30&&n++<6){step(state,1/30);accumulator-=1/30;if(state.evolution.choicesPending)break;}if(n>=6)accumulator=0;}else accumulator=0;
 const simCost=performance.now()-simStart;
 if(repro.active){repro.update(dt);if(repro.active)repro.draw();}
 if(panelKind==='science'&&$('panelDialog').open)biologyView?.draw(now);
 if(follow&&!occluded){const e=nimb();if(e){camera.x+=(e.x-camera.x)*Math.min(1,dt*5);camera.y+=(e.y-camera.y)*Math.min(1,dt*5);}}
 if(!occluded)habitatNavigation.update(now,state,camera,selectedId,renderer.w,renderer.h);
 if(displayBudget.low!==(options.quality==='low'))displayBudget.setLow(options.quality==='low');
 const dirty=lastView.beacon!==state.beacon||lastView.state!==state||lastView.x!==camera.x||lastView.y!==camera.y||lastView.zoom!==camera.zoom||lastView.selected!==selectedId||lastView.w!==renderer.w||lastView.h!==renderer.h||lastView.quality!==options.quality||lastView.labels!==options.labels||lastView.motion!==options.reducedMotion||lastView.time!==state.time||lastView.weather!==state.weather;
 const limit=displayBudget.fps;
 if(!occluded&&(!blocked||dirty)&&now-drawnAt>=1000/limit-1){const began=performance.now();Object.assign(drawOptions,options);drawOptions.paused=blocked;drawOptions.frameDt=Math.min(.1,(now-drawnAt)/1000);renderer.draw(state,camera,selectedId,drawOptions);const drawMs=performance.now()-began;frameCost+=(drawMs-frameCost)*.04;displayBudget.record(drawMs,simCost);drawnAt=now;frameCounter++;Object.assign(lastView,{beacon:state.beacon,state,x:camera.x,y:camera.y,zoom:camera.zoom,selected:selectedId,w:renderer.w,h:renderer.h,quality:options.quality,labels:options.labels,motion:options.reducedMotion,time:state.time,weather:state.weather});}
 if(now-fpsTime>1000){renderFPS=frameCounter;frameCounter=0;fpsTime=now;}
 if(now-lastUI>500){if(!$('welcomeDialog').open&&!$('setupDialog').open)updateUI();lastUI=now;$('performance').hidden=!options.performance;$('performance').textContent=`${renderFPS} fps · ${state.entities.length} entities · ${frameCost.toFixed(1)} ms draw · ${simCost.toFixed(1)} ms simulation`;}
 if(!blocked&&Date.now()-lastSave>10000&&!repro.active)save();requestAnimationFrame(frame);
}
await readShared();openTitleMenu();updateUI();requestAnimationFrame(frame);
