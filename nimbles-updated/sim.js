import {HABITATS,TRAITS,ANIMALS,SEASONS,SEASON_LENGTH,geneLevel,clamp,rng} from './data.js?v=20261201ecology';
import {MUTATIONS,getMutationLevel,traitStats,canReproduce,breedingReady,fertileWindow,getTemperature} from './evolution.js?v=20261201ecology';

import {detectionRange} from './ecology.js?v=20261201ecology';

const TAU=Math.PI*2,MAX_NIMBLES=24,MAX_ENTITIES=64;
const WEATHER=new Set(['clear','rain','storm','snow','heat','fog']);
const severe=t=>['storm','snow','heat'].includes(t);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const predator=e=>ANIMALS[e.type]?.role==='predator';
const prey=e=>ANIMALS[e.type]?.role==='prey';
const livingNimbles=s=>s.entities.filter(e=>e.type==='nimble'&&e.hp>0);
const blankGenes=()=>Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]]));
const copyGenes=genes=>Object.fromEntries(TRAITS.map(t=>[t.key,[...(genes?.[t.key]||[0,0])]]));
function event(s,text){s.events.unshift({text,time:s.time});s.events=s.events.slice(0,8);}
function effect(s,e,text,color='#fff2bd'){s.effects.push({x:e.x,y:e.y-23,text,color,life:1.7});if(s.effects.length>40)s.effects.splice(0,s.effects.length-40);}
function caps(s){return{nimbles:s.legacy?.nimbleCap||MAX_NIMBLES,entities:s.legacy?.entityCap||MAX_ENTITIES};}
function nearest(e,items,test=()=>true){let best=null,d=Infinity;for(const item of items){if(!test(item))continue;const dd=(item.x-e.x)**2+(item.y-e.y)**2;if(dd<d){d=dd;best=item;}}return best;}
function insidePond(s,e,expand=1){return s.world.ponds.find(p=>((e.x-p.x)/(p.rx*expand))**2+((e.y-p.y)/(p.ry*expand))**2<1);}
function sheltered(s,e){return s.world.shelters.some(p=>distance(p,e)<p.r*.84);}
function makeEntity(s,type,x,y,random=Math.random){
 const e={id:s.nextId++,type,x,y,vx:0,vy:0,angle:random()*TAU,hp:100,energy:90,hydration:100,eatTime:0,defendTime:0,drinkTime:0,age:30,sex:random()<.5?'F':'M',genes:blankGenes(),action:'roaming',attack:0,flash:0,cooldown:0,defendCooldown:0,dashCooldown:0,hitCooldown:0,huntCooldown:0,feedCooldown:0,aiTimer:random()*3,auto:true,generation:1,spawnX:x,spawnY:y,phaseTime:0,fleeUntil:0,dashTime:0,rejectionCooldown:0,courtPartner:null,courtTime:0,pregnancy:null,gestation:0,wildCooldown:0,deathAt:null,origin:'founder',parents:[]};
 e.hp=traitStats(e,s).maxHp;return e;
}
function randomPoint(s,random=Math.random,margin=90){return{x:margin+random()*(s.world.w-margin*2),y:margin+random()*(s.world.h-margin*2)};}
function wildlifePoint(s,type,random=Math.random){
 if(['fish','frog','croc'].includes(type)){const p=s.world.ponds[Math.floor(random()*s.world.ponds.length)],a=random()*TAU,r=(type==='croc'?.9:.72)*Math.sqrt(random());return{x:p.x+Math.cos(a)*p.rx*r,y:p.y+Math.sin(a)*p.ry*r};}
 const center=livingNimbles(s)[0]||{x:1600,y:1100};const a=random()*TAU,r=(predator({type})?620:160)+random()*(predator({type})?380:350);return{x:clamp(center.x+Math.cos(a)*r,90,s.world.w-90),y:clamp(center.y+Math.sin(a)*r,90,s.world.h-90)};
}
function makeImmigrant(s,type,sex=null){if(s.entities.length>=caps(s).entities)return null;const p=wildlifePoint(s,type),e=makeEntity(s,type,p.x,p.y);e.origin='immigrant';e.age=30;e.sex=sex||((s.wildlife.arrivals[type]||0)%2?'M':'F');s.wildlife.arrivals[type]=(s.wildlife.arrivals[type]||0)+1;for(const t of TRAITS){const chance=t.key==='camo'&&predator(e)?.22:.035;e.genes[t.key]=[Math.random()<chance?1:0,Math.random()<chance?1:0]};e.hp=traitStats(e,s).maxHp;e.energy=85;e.wildCooldown=15+Math.random()*15;s.entities.push(e);return e;}
function makeTerrain(s,random){
 const w=s.world;w.ponds=[{x:1070,y:790,rx:205,ry:136},{x:2270,y:1390,rx:290,ry:175},{x:660,y:1660,rx:150,ry:100},{x:2570,y:490,rx:160,ry:115}];if([1,5,8].includes(s.level)){w.ponds[0].rx+=95;w.ponds[0].ry+=60;w.ponds.push({x:1660,y:1770,rx:220,ry:115});}
 for(const pond of w.ponds)Object.assign(pond,{waterCapacity:160,water:160,foodCapacity:18,aquaticFood:18});
 w.shelters=[{x:1535,y:1170,r:84},{x:730,y:760,r:78},{x:2450,y:1630,r:86},{x:2040,y:510,r:76},{x:1080,y:1820,r:82}];
 // A sheltered founding patch gives two animals time to feed and begin a lineage.
 w.bushes=[{x:1570,y:1100,food:9},{x:1660,y:1120,food:9},{x:1575,y:1210,food:9},{x:1460,y:1130,food:9}];
 for(let i=0;i<63;i++){let p;if(i<18){const a=random()*TAU,r=100+random()*340;p={x:1600+Math.cos(a)*r,y:1100+Math.sin(a)*r};}else p=randomPoint(s,random);if(!insidePond(s,p))w.bushes.push({...p,food:3+random()*5});}
 for(let i=0;i<s.habitat.trees;i++){const p=randomPoint(s,random,60);if(!insidePond(s,p)&&distance(p,{x:1600,y:1100})>150)w.trees.push({...p,r:25+random()*23});}
 for(let i=0;i<38;i++){const p=randomPoint(s,random,70);if(!insidePond(s,p))w.rocks.push({...p,r:15+random()*22});}
}
export function createState(level=0,previous=null){
 level=clamp(Math.floor(Number(level)||0),0,HABITATS.length-1);const seed=Math.floor(Math.random()*0x7fffffff),random=rng(seed),time=previous?.time||0;
 const s={version:2,time,habitatAge:0,level,unlocked:Math.max(level,previous?.unlocked||0),habitat:HABITATS[level],weather:{type:'clear',intensity:0,remaining:65,age:0,cycle:0},season:previous?.season?{...previous.season}:{index:0,name:'Spring',age:0,cycle:0},evolution:previous?.evolution?structuredClone(previous.evolution):{points:1,totalPoints:1,choicesPending:false,nextAt:20,round:0,levels:{},history:[]},wildlife:{nextPreyAt:time+22,nextPredatorAt:time+90,nextReproduceAt:time+35,immigrationAt:{},arrivals:{}},world:{w:3200,h:2200,seed,ponds:[],shelters:[],bushes:[],trees:[],rocks:[]},entities:[],effects:[],beacon:null,stats:{births:0,kills:0,forage:0,defends:0,elapsed:0,weatherTime:0,deaths:0,generation:previous?.stats?.generation||1,courtships:0,rejections:0,wildBirths:0,wildGeneration:previous?.stats?.wildGeneration||1,immigrations:0,meals:0,drinks:0,starvation:0,dehydration:0,attacks:0},events:[],nextId:Math.max(1,previous?.nextId||1),completed:false,autoBreed:previous?.autoBreed!==false,mode:previous?.mode==='asexual'?'asexual':'sexual',mutation:previous?.mutation!==false};
 makeTerrain(s,random);const survivors=previous?livingNimbles(previous):[];
 if(survivors.length){
  // Travel relocates the same individuals; their IDs, ancestry, and conceived offspring persist.
  for(let i=0;i<survivors.length;i++){const old=survivors[i],e=structuredClone(old);e.x=1550+(i%5)*34;e.y=1110+Math.floor(i/5)*30;e.spawnX=e.x;e.spawnY=e.y;e.vx=e.vy=0;e.target=null;e.wander=null;e.courtPartner=null;e.courtTime=0;e.action=e.pregnancy?'expecting':'roaming';e.origin='traveler';e.gestation=e.pregnancy?.remaining||0;s.entities.push(e);s.nextId=Math.max(s.nextId,e.id+1,(e.pregnancy?.child?.id||0)+1);}
  if(previous.legacy||survivors.length>24)s.legacy={nimbleCap:Math.max(24,survivors.length,previous.legacy?.nimbleCap||0),entityCap:Math.max(64,survivors.length+20,previous.legacy?.entityCap||0)};
 }
 else for(let i=0;i<2;i++){const e=makeEntity(s,'nimble',1575+i*58,1135+i*12,random);e.sex=i?'M':'F';e.age=36;e.energy=94;e.cooldown=26;e.genes.coat=i?[0,1]:[0,0];e.hp=traitStats(e,s).maxHp;s.entities.push(e);}
 for(let i=0;i<4;i++)makeImmigrant(s,s.habitat.prey[i%s.habitat.prey.length]);
 s.stats.immigrations=0;event(s,'Two founders, a quiet refuge, and four wild neighbors. The first mutation choice arrives in 20 seconds.');if(previous)event(s,`${s.habitat.name}: the surviving lineage brings its alleles and mutation research.`);return s;
}

function offspringGenes(s,parentA,parentB,mode,directed=true){const inherited={},genes={},mutations=[];
 for(const t of TRAITS){const a=parentA.genes[t.key]||[0,0],b=parentB?.genes[t.key]||a;const pair=mode==='asexual'?[...a]:[a[Math.random()<.5?0:1],b[Math.random()<.5?0:1]];inherited[t.key]=[...pair];
  if(s.mutation&&Math.random()<(directed?.008:.018)){const i=Math.random()<.5?0:1;pair[i]=1-pair[i];mutations.push(`Random: ${t.name}`);}
  const target=directed?getMutationLevel(s,t.key):0;if(target>pair[0]+pair[1]){let remaining=target-(pair[0]+pair[1]);for(let i=0;i<2&&remaining>0;i++)if(pair[i]===0){pair[i]=1;remaining--;}mutations.push(`Directed: ${t.name}`);}genes[t.key]=pair;
 }return{inheritedGenes:inherited,genes,mutations};}
export function createChild(s,mode,parentA,parentB=null){
 mode=mode==='asexual'?'asexual':'sexual';const readiness=s.mode===mode?s:{...s,mode};if(!canReproduce(s,mode)||!breedingReady(parentA,readiness)||livingNimbles(s).length>=Math.min(MAX_NIMBLES,caps(s).nimbles))return null;
 if(mode==='sexual'&&(!parentB||parentB.id===parentA.id||parentB.sex===parentA.sex||!breedingReady(parentB,readiness)))return null;
 const child=makeEntity(s,'nimble',parentA.x,parentA.y);Object.assign(child,offspringGenes(s,parentA,parentB,mode));child.age=0;child.origin='born';child.generation=Math.max(parentA.generation||1,parentB?.generation||1)+1;child.birthMode=mode;child.parents=mode==='sexual'?[parentA.id,parentB.id]:[parentA.id];child.cooldown=35;if(mode==='asexual')child.sex=parentA.sex;
 child.hp=traitStats(child,s).maxHp;child.energy=traitStats(child,s).maxEnergy*.78;return child;
}
// Queue one saved conception immediately. The simulation alone completes its birth;
// an explanatory animation may be skipped, closed, saved, or resumed independently.
export function queueBreeding(s,mode,parentA,parentB=null){
 if(!s||!parentA)return null;mode=mode==='asexual'?'asexual':'sexual';
 let a=s.entities.find(e=>e.id===parentA.id),b=parentB?s.entities.find(e=>e.id===parentB.id):null;
 if(!a||(mode==='sexual'&&!b))return null;
 if(mode==='sexual'&&a.sex==='M'&&b?.sex==='F')[a,b]=[b,a];
 if(mode==='sexual'&&a.sex!=='F')return null;
 const pending=s.entities.filter(e=>e.type==='nimble'&&e.hp>0&&e.pregnancy).length;
 if(livingNimbles(s).length+pending>=MAX_NIMBLES||s.entities.length+pending>=caps(s).entities)return null;
 const child=createChild(s,mode,a,mode==='sexual'?b:null);if(!child)return null;
 const participants=new Set(mode==='sexual'?[a.id,b.id]:[a.id]);
 for(const e of s.entities)if(participants.has(e.id)||participants.has(e.courtPartner)){e.courtPartner=null;e.courtTime=0;if(!e.pregnancy&&e.hp>0)e.action='roaming';}
 child.conceived=mode==='sexual';a.pregnancy={child,fatherId:mode==='sexual'?b.id:null,remaining:10,mode};a.gestation=10;a.action=mode==='sexual'?'expecting':'budding';
 if(mode==='sexual')b.cooldown=Math.max(12,b.cooldown||0);
 effect(s,a,mode==='sexual'?'♥':'Budding begins','#ffd1d4');return child;
}
export function addChild(s,child,parentA,parentB=null,mode='sexual'){
 if(!child||!parentA||parentA.hp<=0||!canReproduce(s,mode)||s.entities.some(e=>e.id===child.id)||livingNimbles(s).length>=MAX_NIMBLES||s.entities.length>=caps(s).entities)return false;
 if(mode==='sexual'&&!child.conceived&&(!parentB||parentB.hp<=0||parentA.sex===parentB.sex))return false;
 child.x=clamp(parentA.x+Math.random()*30-15,28,3172);child.y=clamp(parentA.y+Math.random()*30-15,28,2172);s.entities.push(child);
 const fertility=getMutationLevel(s,'fertility'),recovery=42-fertility*8,extra=fertility*4+(getMutationLevel(s,'seasonalBreeding')&&s.season.index===3?6:0);
 for(const p of (mode==='sexual'?[parentA,parentB]:[parentA]).filter(p=>p&&p.hp>0)){p.energy=Math.max(8,p.energy-(mode==='asexual'?36:22)-extra);p.cooldown=recovery;p.courtPartner=null;p.courtTime=0;p.action='nurturing';effect(s,p,'♥','#ffd1d4');}
 parentA.pregnancy=null;parentA.gestation=0;
 s.stats.births++;s.stats.generation=Math.max(s.stats.generation,child.generation);effect(s,child,'New offspring','#ffe4ad');event(s,`${mode==='sexual'?'Sexual reproduction':'Asexual budding'}: generation ${child.generation}${child.mutations.length?` · ${child.mutations.join(', ')}`:''}.`);return true;
}
function die(s,e,cause='lost'){if(e.hp<=0&&e.deathAt!==null)return;e.hp=0;e.vx=e.vy=0;e.deathAt=s.time;e.action='fallen';e.courtPartner=null;e.pregnancy=null;e.gestation=0;if(e.type==='nimble'){s.stats.deaths++;event(s,`A Nimble was ${cause}. Surviving alleles remain in the lineage.`);}else{s.wildlife.immigrationAt[e.type]=s.wildlife.immigrationAt[e.type]||s.time+65;}}
function strike(s,attacker,target,amount){if(!target||target.hp<=0||target.hitCooldown>0)return false;const stats=traitStats(target,s),evasion=geneLevel(target,'tail')*.055;if(Math.random()<evasion){target.hitCooldown=.45;effect(s,target,'Dodge','#d7f4d7');return false;}
 const dealt=amount*(1-stats.defense);target.hp=Math.max(0,target.hp-dealt);target.flash=.35;target.hitCooldown=.9;attacker.attack=.35;s.stats.attacks=(s.stats.attacks||0)+1;effect(s,target,`−${Math.round(dealt)}`,'#ffd0b7');if(target.hp<=0){die(s,target,'caught by a predator');if(predator(attacker)||attacker.type==='nimble'&&geneLevel(attacker,'claws')>0&&prey(target)){attacker.energy=Math.min(traitStats(attacker,s).maxEnergy,attacker.energy+(ANIMALS[target.type]?.energy||27));attacker.hydration=Math.min(100,(attacker.hydration??100)+5);attacker.eatTime=2;attacker.action='eating';s.stats.meals=(s.stats.meals||0)+1;}if(attacker.type==='nimble'&&prey(target)){s.stats.kills++;effect(s,attacker,'Food captured','#e8f3b4');}}return true;}
export function defend(s,e){if(!e||e.type!=='nimble'||e.hp<=0||e.defendCooldown>0)return false;const horns=geneLevel(e,'horns'),claws=geneLevel(e,'claws');e.defendCooldown=5-horns*.5;e.attack=.5;e.defendTime=.7;e.energy=Math.max(0,e.energy-3);let hits=0;
 for(const p of s.entities){if(!predator(p)||p.hp<=0||distance(e,p)>66+horns*17)continue;const d=Math.max(1,distance(e,p)),power=75+horns*95+claws*25;p.vx+=(p.x-e.x)/d*power;p.vy+=(p.y-e.y)/d*power;strike(s,e,p,traitStats(e,s).attack);p.fleeUntil=s.time+2+horns*1.5;p.action='repelled';p.target=null;p.phaseTime=0;hits++;}
 if(hits){s.stats.defends+=hits;effect(s,e,horns?'Horn charge':'Defensive strike','#ffe6b0');if(s.time-(s.lastRepelEvent||-99)>6){event(s,'A predator was repelled. Defensive traits trade speed and food for protection.');s.lastRepelEvent=s.time;}}return true;}
export function dash(s,e){if(!e||e.type!=='nimble'||e.hp<=0||e.dashCooldown>0||e.energy<9||(e.hydration??100)<10)return false;e.dashCooldown=6;e.dashTime=.8;e.energy-=8;const a=e.target?Math.atan2(e.target.y-e.y,e.target.x-e.x):e.angle;e.vx+=Math.cos(a)*110;e.vy+=Math.sin(a)*110;e.action='dashing';effect(s,e,'Dash','#d5f4e1');return true;}
export function setWeather(s,type){if(!WEATHER.has(type))return false;s.weather={type,intensity:{clear:0,rain:.6,storm:1,snow:.85,heat:.85,fog:.65}[type],remaining:type==='clear'?45:50,age:0,cycle:s.weather?.cycle||0};event(s,{clear:'The sky clears.',rain:'Rain refreshes berry patches and ripples the ponds.',storm:'Storm warning: shelter reduces exposure and protects against hawks.',snow:'Snow falls. Insulation conserves energy; food grows slowly.',heat:'Heat wave: shade and large ears reduce heat stress.',fog:'Fog lowers visibility. Large ears help detect nearby hunters.'}[type]);return true;}
function move(s,e,dx,dy,speed,dt){const len=Math.hypot(dx,dy),stats=traitStats(e,s),stamina=(.45+.55*clamp(e.energy/(stats.maxEnergy*.25),0,1))*(.55+.45*clamp((e.hydration??100)/30,0,1)),accel=6/Math.sqrt(Math.max(.5,stats.mass)),blend=1-Math.exp(-accel*dt),tx=len>1?dx/len*speed*stamina:0,ty=len>1?dy/len*speed*stamina:0;e.vx+=(tx-e.vx)*blend;e.vy+=(ty-e.vy)*blend;e.x=clamp(e.x+e.vx*dt,28,3172);e.y=clamp(e.y+e.vy*dt,28,2172);if(Math.hypot(e.vx,e.vy)>3){const desired=Math.atan2(e.vy,e.vx),diff=Math.atan2(Math.sin(desired-e.angle),Math.cos(desired-e.angle));e.angle+=diff*Math.min(1,dt*(5+geneLevel(e,'tail')*2));}}
function wander(s,e,dt,speed,radius=120){e.aiTimer=Math.max(0,e.aiTimer-dt);if(e.aiTimer<=0||!e.wander){const a=Math.random()*TAU,r=40+Math.random()*radius;e.wander={x:clamp(e.x+Math.cos(a)*r,50,3150),y:clamp(e.y+Math.sin(a)*r,50,2150)};e.aiTimer=4+Math.random()*7;}const d=distance(e,e.wander);move(s,e,d<18?0:e.wander.x-e.x,d<18?0:e.wander.y-e.y,speed,dt);}
function metabolism(s,e,dt,safe){
 const st=traitStats(e,s),temp=getTemperature(s),cold=Math.max(0,9-temp-st.insulation),heat=Math.max(0,temp-29+st.heatPenalty),exposure=(cold*.027+heat*.035+(s.weather.type==='storm'?.18:0))*(safe?.2:1),moving=Math.hypot(e.vx,e.vy)>14,effort=['chasing','hunting','lunging','fleeing','dashing','swooping'].includes(e.action)?.16:0;
 e.energy=clamp(e.energy-dt*(st.foodNeed*(moving?1.38:1)+exposure+effort),0,st.maxEnergy);
 e.hydration=clamp((e.hydration??100)-dt*(.18+(moving?.08:0)+Math.max(0,temp-24)*.018+geneLevel(e,'size')*.025),0,100);
 if(e.energy<=0)e.hp-=dt*(e.type==='nimble'?1.1:1.7);
 if(e.hydration<=0)e.hp-=dt*1.5;
 if(e.energy>st.maxEnergy*.43&&e.hydration>30)e.hp=Math.min(st.maxHp,e.hp+dt*(safe?.65:.22));
 if(e.hp<=0){if(e.hydration<=0)s.stats.dehydration=(s.stats.dehydration||0)+1;else if(e.energy<=0)s.stats.starvation=(s.stats.starvation||0)+1;die(s,e,e.hydration<=0?'lost to thirst':'lost to hunger or exposure');}return st;
}
function seekWater(s,e,dt,speed){
 if((e.hydration??100)>=55&&!(['seeking water','drinking'].includes(e.action)&&e.hydration<92))return false;
 const pond=nearest(e,s.world.ponds,p=>(p.water??160)>=.2);if(!pond)return false;
 const norm=((e.x-pond.x)/pond.rx)**2+((e.y-pond.y)/pond.ry)**2;
 if(norm<=1.22){const gain=Math.min(24*dt,100-e.hydration,(pond.water??160)/.12);pond.water=Math.max(0,(pond.water??160)-gain*.12);e.hydration+=gain;e.action='drinking';e.drinkTime=.5;move(s,e,0,0,0,dt);if((e.drinkCooldown||0)<=0){s.stats.drinks=(s.stats.drinks||0)+1;e.drinkCooldown=4;effect(s,e,'Water','#a7d8ff');}return true;}
 const angle=Math.atan2((e.y-pond.y)/pond.ry,(e.x-pond.x)/pond.rx),point={x:pond.x+Math.cos(angle)*pond.rx*1.03,y:pond.y+Math.sin(angle)*pond.ry*1.03};e.action='seeking water';move(s,e,point.x-e.x,point.y-e.y,speed*.85,dt);return true;
}
function eatPlants(s,e,dt,speed,aquatic=false){
 const st=traitStats(e,s);if(e.energy>=st.maxEnergy*.88&&e.eatTime<=0)return false;
 const source=aquatic?nearest(e,s.world.ponds,p=>(p.aquaticFood??18)>=.6):nearest(e,s.world.bushes,p=>p.food>=.6);
 if(!source)return false;
 const reached=aquatic?((e.x-source.x)/(source.rx*.9))**2+((e.y-source.y)/(source.ry*.9))**2<=1:distance(e,source)<28;
 e.action=reached?'eating':'foraging';
 if(reached){move(s,e,0,0,0,dt);if(e.feedCooldown<=0){if(aquatic)source.aquaticFood=Math.max(0,source.aquaticFood-.6);else source.food=Math.max(0,source.food-.6);e.energy=Math.min(st.maxEnergy,e.energy+12);e.hydration=Math.min(100,e.hydration+1);e.feedCooldown=2.8;e.eatTime=1.2;s.stats.meals=(s.stats.meals||0)+1;}return true;}
 move(s,e,source.x-e.x,source.y-e.y,speed*.65,dt);return true;
}
function nimbleStep(s,e,dt,input,group,predators,preys){const safe=sheltered(s,e),st=metabolism(s,e,dt,safe);if(e.hp<=0)return;let speed=st.speed*(e.age<18?.8:1);if(insidePond(s,e,s.weather.type==='storm'?1.12:1))speed*=.45+geneLevel(e,'webbing')*.24;if(e.dashTime>0)speed*=2.05;
 if(input.selectedId===e.id&&Math.hypot(input.dx||0,input.dy||0)>.01){e.target=null;e.action='exploring';move(s,e,(input.dx||0)*100,(input.dy||0)*100,speed,dt);return;}
 if(e.target){const d=distance(e,e.target);e.action='exploring';if(d<22){e.target=null;move(s,e,0,0,0,dt);}else move(s,e,e.target.x-e.x,e.target.y-e.y,speed,dt);return;}
 if(!e.auto){e.action='resting';move(s,e,0,0,0,dt);return;}
 const danger=nearest(e,predators,p=>p.hp>0&&p.fleeUntil<=s.time&&distance(e,p)<detectionRange(e,p,s,205));
 if(danger&&!safe){const d=distance(e,danger);if(d<77&&e.defendCooldown<=0&&e.energy>5)defend(s,e);if(d<82&&e.dashCooldown<=0&&e.energy>28){e.angle=Math.atan2(e.y-danger.y,e.x-danger.x);dash(s,e);}e.action='fleeing';const refuge=nearest(e,s.world.shelters);if(refuge&&distance(e,refuge)<200)move(s,e,refuge.x-e.x,refuge.y-e.y,speed*1.08,dt);else move(s,e,e.x-danger.x,e.y-danger.y,speed*1.08,dt);return;}
 if(seekWater(s,e,dt,speed))return;
 if(e.eatTime>0){e.action='eating';move(s,e,0,0,0,dt);return;}
 if(e.courtPartner){const mate=group.find(n=>n.id===e.courtPartner&&n.hp>0);if(mate){e.action=e.sex==='M'?'courting':'considering';const d=distance(e,mate);if(d>42)move(s,e,mate.x-e.x,mate.y-e.y,speed*.6,dt);else{const a=s.time*2.8+e.id;move(s,e,Math.cos(a)*18,Math.sin(a)*18,speed*.16,dt);}return;}e.courtPartner=null;e.courtTime=0;}
 const hungry=e.energy<st.maxEnergy*.88,claws=geneLevel(e,'claws');if(hungry){const bush=nearest(e,s.world.bushes,b=>b.food>=1),hunt=claws>0?nearest(e,preys,p=>p.hp>0&&distance(e,p)<detectionRange(e,p,s,380)&&(p.type!=='fish'||geneLevel(e,'webbing')>0)&&(p.type!=='rabbit'||claws>1||geneLevel(e,'legs')>0)):null;
  if(hunt&&distance(e,hunt)<380&&(!bush||distance(e,hunt)<distance(e,bush)*2.3)){e.action='hunting';if(distance(e,hunt)<29+geneLevel(e,'size')*5&&e.huntCooldown<=0){e.huntCooldown=.8;strike(s,e,hunt,st.attack);}move(s,e,hunt.x-e.x,hunt.y-e.y,speed,dt);return;}
  if(bush){e.action='foraging';if(distance(e,bush)<32){move(s,e,0,0,0,dt);if(e.feedCooldown<=0){bush.food-=1;e.energy=Math.min(st.maxEnergy,e.energy+20);e.feedCooldown=2.1;e.eatTime=1.2;e.action='eating';e.hydration=Math.min(100,e.hydration+2);s.stats.meals=(s.stats.meals||0)+1;s.stats.forage++;effect(s,e,'+20 berries','#edf3bb');}}else move(s,e,bush.x-e.x,bush.y-e.y,speed*.85,dt);return;}}
 if((severe(s.weather.type)||getTemperature(s)<0||getTemperature(s)>35)&&e.energy>st.maxEnergy*.52){const refuge=nearest(e,s.world.shelters);e.action='sheltering';if(distance(e,refuge)>42)move(s,e,refuge.x-e.x,refuge.y-e.y,speed*.75,dt);else move(s,e,0,0,0,dt);return;}
 if(s.beacon&&distance(e,s.beacon)>85){e.action='rallying';move(s,e,s.beacon.x-e.x,s.beacon.y-e.y,speed*.7,dt);return;}
 // Ready males approach receptive females instead of waiting for a random collision.
 if(s.autoBreed&&e.sex==='M'&&breedingReady(e,s)&&s.mode==='sexual'){const mate=nearest(e,group,n=>n.sex==='F'&&breedingReady(n,s)&&!n.courtPartner);if(mate&&distance(e,mate)>70){e.action='seeking mate';move(s,e,mate.x-e.x,mate.y-e.y,speed*.65,dt);return;}}
 e.action=e.pregnancy?'expecting':'roaming';wander(s,e,dt,speed*.28,95);
}
function animalStep(s,e,dt,group,predators,preys){const st=metabolism(s,e,dt,false),spec=ANIMALS[e.type];if(e.hp<=0)return;let speed=st.speed;
 if(prey(e)){
  const danger=nearest(e,s.entities,p=>p.hp>0&&(predator(p)||(p.type==='nimble'&&geneLevel(p,'claws')>0&&p.energy<traitStats(p,s).maxEnergy*.9))&&distance(e,p)<detectionRange(e,p,s,165));
  if(danger){e.action='fleeing';const wiggle=e.type==='rabbit'?Math.sin(s.time*7+e.id)*.55:0,a=Math.atan2(e.y-danger.y,e.x-danger.x)+wiggle;move(s,e,Math.cos(a)*100,Math.sin(a)*100,speed,dt);}
  else if(!seekWater(s,e,dt,speed)){
   if(e.eatTime>0){e.action='eating';move(s,e,0,0,0,dt);}else if(!eatPlants(s,e,dt,speed,e.type==='fish'||e.type==='frog')){e.action='roaming';wander(s,e,dt,speed*.26,90);}
  }
  if(e.type==='fish'){const pond=nearest(e,s.world.ponds),norm=((e.x-pond.x)/(pond.rx*.93))**2+((e.y-pond.y)/(pond.ry*.93))**2;if(norm>1)move(s,e,pond.x-e.x,pond.y-e.y,speed,dt);}return;
 }
 if(e.fleeUntil>s.time){const near=nearest(e,group);e.action='repelled';move(s,e,near?e.x-near.x:Math.cos(e.angle)*100,near?e.y-near.y:Math.sin(e.angle)*100,speed*1.12,dt);return;}
 if(seekWater(s,e,dt,speed))return;
 if(e.eatTime>0){e.action='eating';move(s,e,0,0,0,dt);return;}
 // Satiated predators conserve energy instead of attacking without needing food.
 if(e.energy>st.maxEnergy*.9){e.action='resting';move(s,e,0,0,0,dt);return;}
 const menu=e.type==='croc'?['fish','frog','rabbit']:e.type==='hawk'?['rabbit','frog','grasshopper']:e.type==='snake'?['frog','rabbit','beetle']:['rabbit','frog','beetle','grasshopper'];
 let target=nearest(e,group,n=>n.hp>0&&!sheltered(s,n)&&distance(e,n)<detectionRange(e,n,s,spec.range));
 const food=nearest(e,preys,p=>p.hp>0&&menu.includes(p.type)&&distance(e,p)<detectionRange(e,p,s,spec.range));if(food&&(!target||distance(e,food)<distance(e,target)*.85))target=food;
 if(e.type==='hawk'){
  if(e.action==='warning'){e.phaseTime=Math.max(0,e.phaseTime-dt);move(s,e,(e.target?.x||e.x)+Math.cos(s.time*3)*50-e.x,(e.target?.y||e.y)+Math.sin(s.time*3)*50-e.y,speed*.65,dt);if(e.phaseTime<=0){e.action='swooping';e.phaseTime=1.8;}return;}
  if(e.action==='swooping'&&e.target){e.phaseTime=Math.max(0,e.phaseTime-dt);const d=distance(e,e.target);move(s,e,e.target.x-e.x,e.target.y-e.y,speed*2.3,dt);if(d<43){const victim=s.entities.find(n=>n.id===e.targetId&&n.hp>0&&!sheltered(s,n));if(victim&&distance(e,victim)<52)strike(s,e,victim,st.attack);if(e.eatTime<=0)e.action='circling';e.aiTimer=6;e.target=null;}if(e.phaseTime<=0){e.action='circling';e.aiTimer=5;e.target=null;}return;}
  e.aiTimer=Math.max(0,e.aiTimer-dt);if(target&&e.aiTimer<=0){e.action='warning';e.phaseTime=1.8;e.targetId=target.id;e.target={x:target.x,y:target.y};if(target.type==='nimble')effect(s,target,'Hawk overhead','#ffe3a5');return;}
  e.action='circling';const a=s.time*.13+e.id,center=target||{x:e.spawnX,y:e.spawnY};move(s,e,center.x+Math.cos(a)*150-e.x,center.y+Math.sin(a)*110-e.y,speed*.55,dt);return;
 }
 if(e.type==='fox'&&target?.type==='nimble'){let best=target,score=Infinity;for(const n of group){if(n.hp<=0||sheltered(s,n)||distance(e,n)>detectionRange(e,n,s,spec.range))continue;let neighbors=0;for(const other of group)if(n!==other&&distance(n,other)<110)neighbors++;const value=distance(e,n)+(n.age<18?-70:0)+neighbors*55;if(value<score){score=value;best=n;}}target=best;}
 if(e.type==='wolf'&&!target){const pack=nearest(e,predators,p=>p.type==='wolf'&&p.id!==e.id&&p.targetId&&p.action==='chasing');if(pack&&distance(e,pack)<420){const shared=s.entities.find(n=>n.id===pack.targetId&&n.hp>0);if(shared&&!(shared.type==='nimble'&&sheltered(s,shared))&&distance(e,shared)<detectionRange(e,shared,s,spec.range*1.2))target=shared;}}
 if(e.type==='croc'){const pond=nearest(e,s.world.ponds);if(distance(e,pond)>Math.max(pond.rx,pond.ry)+95){e.action='returning to water';move(s,e,pond.x-e.x,pond.y-e.y,speed*.6,dt);return;}if(target&&!insidePond(s,target,1.6))target=null;speed*=insidePond(s,e)?1.2:.62;}
 if(e.type==='snake'){if(target&&distance(e,target)<110&&e.phaseTime<=0)e.phaseTime=1.3;if(e.phaseTime>0){e.phaseTime=Math.max(0,e.phaseTime-dt);speed*=1.9;}else{e.action='waiting';wander(s,e,dt,5,70);return;}}
 if(target){e.action=e.type==='snake'?'lunging':'chasing';e.targetId=target.id;if(distance(e,target)<(e.type==='croc'?42:31)){strike(s,e,target,st.attack);if(e.eatTime>0){move(s,e,0,0,0,dt);return;}}move(s,e,target.x-e.x,target.y-e.y,speed,dt);return;}
 e.action=e.type==='croc'?'lurking':'patrolling';e.targetId=null;wander(s,e,dt,speed*.32,180);
}

function courtships(s,dt){
 const group=livingNimbles(s);for(const female of group){
  if(female.pregnancy){female.pregnancy.remaining=Math.max(0,female.pregnancy.remaining-dt);female.gestation=female.pregnancy.remaining;if(female.pregnancy.remaining<=0){const p=female.pregnancy,father=s.entities.find(n=>n.id===p.fatherId);if(!addChild(s,p.child,female,p.mode==='sexual'?father:null,p.mode)){female.pregnancy=null;female.gestation=0;female.cooldown=15;}}}
 }
 if(!s.autoBreed||group.length>=MAX_NIMBLES)return;
 if(s.mode==='asexual'&&canReproduce(s,'asexual')){for(const a of group){if(!breedingReady(a,s)||a.courtPartner)continue;const child=queueBreeding(s,'asexual',a);if(child)break;}return;}
 for(const male of group){if(male.sex!=='M')continue;
  if(male.courtPartner){const female=group.find(n=>n.id===male.courtPartner);if(!female||female.hp<=0||female.pregnancy||male.rejectionCooldown>0){male.courtPartner=null;male.courtTime=0;continue;}
   if(distance(male,female)>85)continue;male.courtTime+=dt;female.courtTime=male.courtTime;
   if(male.courtTime>=2){s.stats.courtships++;const attempt=s.stats.courtships,roll=((female.id*17+male.id*13+attempt*23)%100)/100,wellFed=female.energy>=traitStats(female,s).maxEnergy*.72,accepted=breedingReady(female,s)&&breedingReady(male,s)&&roll<(wellFed?.88:.7);
    male.courtPartner=null;female.courtPartner=null;male.courtTime=female.courtTime=0;
    if(accepted){const child=queueBreeding(s,'sexual',female,male);if(child)event(s,'Courtship accepted. The female is expecting an offspring.');}
    else{s.stats.rejections++;male.rejectionCooldown=8;female.rejectionCooldown=5;male.action='rejected';effect(s,female,'Not ready','#f4dfb6');event(s,'Courtship declined. Energy, the fertile window, and acceptance affect mating.');}
   }continue;
  }
  if(!breedingReady(male,s))continue;const female=nearest(male,group,n=>n.sex==='F'&&breedingReady(n,s)&&!n.courtPartner);if(female&&distance(male,female)<80){male.courtPartner=female.id;female.courtPartner=male.id;male.courtTime=female.courtTime=0;effect(s,male,'♥','#ffd1d4');}
 }
}
function wildlifeReproduction(s){
 const living=s.entities.filter(e=>e.type!=='nimble'&&e.hp>0);let born=0;
 for(const a of living){if(a.sex!=='F'||a.age<18||a.wildCooldown>0||a.energy<72||(a.hydration??100)<40)continue;const current=s.entities.filter(e=>e.type!=='nimble'&&e.hp>0),same=current.filter(e=>e.type===a.type);if(!resourceRoom(s,a.type)||same.length>=(predator(a)?4:8)||(prey(a)&&current.filter(prey).length>=24)||(predator(a)&&current.filter(predator).length>=Math.min(6,1+Math.floor(s.habitatAge/150)))||s.entities.length>=caps(s).entities)continue;
  const b=nearest(a,same,e=>e.sex==='M'&&e.age>=18&&e.energy>64&&(e.hydration??100)>=40&&e.wildCooldown<=0);if(!b||distance(a,b)>(prey(a)?600:850))continue;
  const child=makeEntity(s,a.type,a.x+Math.random()*25-12,a.y+Math.random()*25-12);Object.assign(child,offspringGenes(s,a,b,'sexual',false));child.age=0;child.origin='born';child.parents=[a.id,b.id];child.generation=Math.max(a.generation,b.generation)+1;child.hp=traitStats(child,s).maxHp;child.energy=77;child.wildCooldown=45;s.entities.push(child);a.energy-=18;b.energy-=12;a.wildCooldown=predator(a)?85:55;b.wildCooldown=predator(a)?75:45;s.stats.wildBirths++;s.stats.wildGeneration=Math.max(s.stats.wildGeneration,child.generation);born++;if(born>=2)break;
 }
 if(born&&s.time-(s.lastWildEvent||-99)>55){event(s,'Wild offspring inherited alleles from surviving parents. Their survival changes which variants reproduce.');s.lastWildEvent=s.time;}
}
function resourceRoom(s,type){
 const live=s.entities.filter(e=>e.hp>0),water=s.world.ponds.reduce((a,p)=>a+(p.water??160),0);if(water<Math.max(1,live.length*.3))return false;
 if(predator({type}))return live.filter(e=>prey(e)||e.type==='nimble').length>=3;
 const aquatic=type==='fish'||type==='frog',food=aquatic?s.world.ponds.reduce((a,p)=>a+(p.aquaticFood??18),0):s.world.bushes.reduce((a,b)=>a+b.food,0),consumers=live.filter(e=>aquatic?e.type==='fish'||e.type==='frog':e.type==='nimble'||prey(e)&&e.type!=='fish'&&e.type!=='frog').length;
 return food>=Math.max(2,consumers*.45);
}
function populationSchedule(s){
 const group=livingNimbles(s),wild=s.entities.filter(e=>e.type!=='nimble'&&e.hp>0),preys=wild.filter(prey),predators=wild.filter(predator),room=s.entities.length<caps(s).entities;
 if(s.time>=s.wildlife.nextPreyAt){s.wildlife.nextPreyAt=s.time+25;const target=Math.min(24,4+Math.floor(s.habitatAge/35)+Math.floor(group.length/3));if(room&&preys.length<target){const type=s.habitat.prey[Math.floor(s.habitatAge/25)%s.habitat.prey.length];if(resourceRoom(s,type)){makeImmigrant(s,type);s.stats.immigrations++;}}}
 if(s.time>=s.wildlife.nextPredatorAt){s.wildlife.nextPredatorAt=s.time+85;const target=Math.min(6,1+Math.floor(Math.max(0,s.habitatAge-90)/150),1+Math.floor(group.length/4));if(s.habitatAge>=90&&room&&predators.length<target){const index=s.stats.immigrations%s.habitat.predators.length,type=s.habitat.predators[index];if(resourceRoom(s,type)){makeImmigrant(s,type);s.stats.immigrations++;event(s,`A ${ANIMALS[type].name.toLowerCase()} immigrant entered the habitat. This is immigration, not an evolved replacement.`);}}}
 for(const type of [...s.habitat.prey,...s.habitat.predators]){const count=wild.filter(e=>e.type===type).length;if(count>0){delete s.wildlife.immigrationAt[type];continue;}if(!s.wildlife.immigrationAt[type])s.wildlife.immigrationAt[type]=s.time+70;if(s.time>=s.wildlife.immigrationAt[type]&&room&&resourceRoom(s,type)&&((ANIMALS[type].role==='prey'&&preys.length<20)||(ANIMALS[type].role==='predator'&&s.habitatAge>=180&&predators.length<Math.min(3,1+Math.floor(group.length/6))))){makeImmigrant(s,type);s.stats.immigrations++;s.wildlife.immigrationAt[type]=s.time+90;event(s,`A ${ANIMALS[type].name.toLowerCase()} immigrant arrived from outside. Its alleles are not inherited from the lost animal.`);}}
}
export function step(s,dt,input={}){
 if(!s||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);s.time+=dt;s.habitatAge+=dt;s.stats.elapsed+=dt;
 const evo=s.evolution;if(!evo.choicesPending&&s.time+1e-7>=evo.nextAt){const award=evo.round===0?1:2;evo.points+=award;evo.totalPoints+=award;evo.choicesPending=true;evo.round++;evo.nextAt=s.time+45;event(s,'Mutation opportunity: choose an adaptation for future offspring, or bank the points.');}
 s.season.age+=dt;while(s.season.age+1e-7>=SEASON_LENGTH){s.season.age=Math.max(0,s.season.age-SEASON_LENGTH);s.season.index=(s.season.index+1)%4;s.season.name=SEASONS[s.season.index].name;if(s.season.index===0)s.season.cycle++;event(s,`${s.season.name} begins: temperature, berry growth, and fertile windows change.`);}
 s.weather.age+=dt;s.weather.remaining=Math.max(0,s.weather.remaining-dt);if(severe(s.weather.type))s.stats.weatherTime+=dt;if(s.weather.remaining<=0){const cycle=(s.weather.cycle||0)+1;let type=s.habitat.weather[cycle%s.habitat.weather.length];if(s.season.index===3&&cycle%2===0)type='snow';if(s.season.index===1&&s.habitat.temp>22&&cycle%2===0)type='heat';setWeather(s,type);s.weather.cycle=cycle;}
 const regrowth=.009*SEASONS[s.season.index].food*(s.weather.type==='rain'?1.5:s.weather.type==='heat'?.45:1);for(const b of s.world.bushes)b.food=Math.min(9,b.food+dt*regrowth);
 for(const pond of s.world.ponds){const refill=s.weather.type==='rain'?1.1:s.weather.type==='storm'?1.5:.1,evaporation=s.weather.type==='heat'?.2:Math.max(0,getTemperature(s)-28)*.009;pond.waterCapacity??=160;pond.foodCapacity??=18;pond.water=clamp((pond.water??pond.waterCapacity)+dt*(refill-evaporation),0,pond.waterCapacity);pond.aquaticFood=clamp((pond.aquaticFood??pond.foodCapacity)+dt*.025*SEASONS[s.season.index].food*(pond.water/pond.waterCapacity),0,pond.foodCapacity);}

 for(const ef of s.effects){ef.life-=dt;ef.y-=dt*12;}s.effects=s.effects.filter(e=>e.life>0);
 const group=livingNimbles(s),predators=s.entities.filter(e=>predator(e)&&e.hp>0),preys=s.entities.filter(e=>prey(e)&&e.hp>0);
 for(const e of s.entities){if(e.hp<=0)continue;e.age+=dt;for(const key of ['attack','flash','cooldown','defendCooldown','dashCooldown','hitCooldown','dashTime','huntCooldown','feedCooldown','rejectionCooldown','wildCooldown','eatTime','defendTime','drinkTime','drinkCooldown'])e[key]=Math.max(0,(e[key]||0)-dt);if(e.type==='nimble')nimbleStep(s,e,dt,input,group,predators,preys);else animalStep(s,e,dt,group,predators,preys);}
 courtships(s,dt);s.entities=s.entities.filter(e=>e.hp>0||s.time-(e.deathAt??s.time)<5);
 populationSchedule(s);if(s.time>=s.wildlife.nextReproduceAt){s.wildlife.nextReproduceAt=s.time+8;wildlifeReproduction(s);}
 if(s.legacy){const n=livingNimbles(s).length;if(n<=MAX_NIMBLES&&s.entities.length<=MAX_ENTITIES)delete s.legacy;}
}

// Rebuild only supported data. Legacy saves retain their colony and gain v2 systems.
export function validateState(obj){
 const fail=()=>{throw new Error('This is not a valid Nimbles Updated save file.');};if(!obj||typeof obj!=='object'||![1,2].includes(obj.version))fail();const legacy=obj.version===1;
 const num=(v,min,max,fallback)=>{if(v===undefined&&fallback!==undefined)return fallback;if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)fail();return v;};const integer=(v,min,max,fallback)=>{const n=num(v,min,max,fallback);if(!Number.isInteger(n))fail();return n;};const text=(v,max,fallback='')=>typeof v==='string'?v.slice(0,max):fallback;
 const level=integer(obj.level,0,HABITATS.length-1),time=num(obj.time,0,1e9),w=obj.world;if(!w||!Array.isArray(obj.entities)||obj.entities.length>150)fail();
 const point=(p)=>{if(!p||typeof p!=='object')fail();return{x:num(p.x,0,3200),y:num(p.y,0,2200)};};const array=(v,max,fn)=>{if(!Array.isArray(v)||v.length>max)fail();return v.map(fn);};
 const genes=(g,old=false)=>{if(!g||typeof g!=='object')fail();return Object.fromEntries(TRAITS.map(t=>{const p=g[t.key]===undefined&&(old&&t.key==='size'||t.key==='camo')?[0,0]:g[t.key];if(!Array.isArray(p)||p.length!==2||p.some(x=>x!==0&&x!==1))fail();return[t.key,[...p]];}));};
 const world={w:num(w.w,3200,3200),h:num(w.h,2200,2200),seed:integer(w.seed,0,0xffffffff),ponds:array(w.ponds,16,p=>({...point(p),rx:num(p.rx,10,700),ry:num(p.ry,10,500),waterCapacity:num(p.waterCapacity,1,1000,160),water:num(p.water,0,p.waterCapacity??160,p.waterCapacity??160),foodCapacity:num(p.foodCapacity,1,100,18),aquaticFood:num(p.aquaticFood,0,p.foodCapacity??18,p.foodCapacity??18)})),shelters:array(w.shelters,30,p=>({...point(p),r:num(p.r,10,200)})),bushes:array(w.bushes,200,p=>({...point(p),food:num(p.food,0,12)})),trees:array(w.trees,300,p=>({...point(p),r:num(p.r,5,120)})),rocks:array(w.rocks,160,p=>({...point(p),r:num(p.r,5,120)}))};if(!world.ponds.length||!world.shelters.length||!world.bushes.length)fail();
 const ids=new Set();let maxId=0;const readEntity=(e,nested=false)=>{if(!e||(!ANIMALS[e.type]&&e.type!=='nimble'))fail();const id=integer(e.id,1,1e9);if(!nested){if(ids.has(id))fail();ids.add(id);maxId=Math.max(maxId,id);}if(e.sex!=='F'&&e.sex!=='M')fail();const out={...point(e),id,type:e.type,sex:e.sex,genes:genes(e.genes,legacy),vx:num(e.vx,-1500,1500,0),vy:num(e.vy,-1500,1500,0),angle:num(e.angle,-1e8,1e8,0),hp:num(e.hp,0,400),energy:num(e.energy,0,200),hydration:num(e.hydration,0,100,100),age:num(e.age,0,1e9),generation:integer(e.generation,1,1e6,1),action:text(e.action,40,'roaming'),auto:e.auto!==false,spawnX:num(e.spawnX,0,3200,e.x),spawnY:num(e.spawnY,0,2200,e.y),target:e.target?point(e.target):null,wander:e.wander?point(e.wander):null,origin:['born','founder','immigrant','traveler','legacy'].includes(e.origin)?e.origin:legacy?'legacy':'founder',parents:array(e.parents||[],2,v=>integer(v,1,1e9)),birthMode:e.birthMode==='asexual'?'asexual':'sexual',conceived:e.conceived===true,mutations:array(e.mutations||[],30,x=>text(x,55)),inheritedGenes:e.inheritedGenes?genes(e.inheritedGenes,legacy):genes(e.genes,legacy),pregnancy:null};
  for(const key of ['attack','flash','cooldown','defendCooldown','dashCooldown','hitCooldown','dashTime','huntCooldown','feedCooldown','aiTimer','phaseTime','wildCooldown','rejectionCooldown','courtTime','gestation','eatTime','defendTime','drinkTime','drinkCooldown'])out[key]=num(e[key],0,1e5,0);out.fleeUntil=num(e.fleeUntil,0,1e9,0);out.targetId=e.targetId==null?null:integer(e.targetId,1,1e9);out.courtPartner=e.courtPartner==null?null:integer(e.courtPartner,1,1e9);out.deathAt=e.deathAt==null?(out.hp<=0?time:null):num(e.deathAt,0,time);
  if(e.pregnancy&&!nested){const p=e.pregnancy;if(!['sexual','asexual'].includes(p.mode))fail();const child=readEntity(p.child,true);if(child.type!=='nimble')fail();maxId=Math.max(maxId,child.id);out.pregnancy={child,fatherId:p.fatherId==null?null:integer(p.fatherId,1,1e9),remaining:num(p.remaining,0,20),mode:p.mode};out.gestation=out.pregnancy.remaining;}return out;};
 const entities=obj.entities.map(e=>readEntity(e)),nimbleCount=entities.filter(e=>e.type==='nimble'&&e.hp>0).length;if(nimbleCount>48)fail();
 if(!obj.weather||!WEATHER.has(obj.weather.type)||!obj.stats)fail();const stats={};for(const k of ['births','kills','forage','defends','elapsed','weatherTime','deaths','courtships','rejections','wildBirths','immigrations','meals','drinks','starvation','dehydration','attacks'])stats[k]=num(obj.stats[k],0,1e9,0);stats.generation=integer(obj.stats.generation,1,1e6,1);stats.wildGeneration=integer(obj.stats.wildGeneration,1,1e6,1);
 let evolution;if(legacy)evolution={points:1,totalPoints:1,choicesPending:false,nextAt:time+20,round:0,levels:{},history:[]};else{const e=obj.evolution;if(!e||!e.levels)fail();const levels={};for(const m of MUTATIONS){const lv=integer(e.levels[m.id],0,m.maxLevel,0);if(lv)levels[m.id]=lv;}evolution={points:integer(e.points,0,10000),totalPoints:integer(e.totalPoints,0,100000),choicesPending:e.choicesPending===true,nextAt:num(e.nextAt,0,1e9),round:integer(e.round,0,100000),levels,history:array(e.history||[],36,h=>{if(!MUTATIONS.some(m=>m.id===h.id))fail();return{id:h.id,level:integer(h.level,1,2),cost:integer(h.cost,0,20),time:num(h.time,0,1e9)};})};}
 let season;if(legacy)season={index:0,name:'Spring',age:0,cycle:0};else{const p=obj.season;if(!p)fail();const index=integer(p.index,0,3);season={index,name:SEASONS[index].name,age:num(p.age,0,SEASON_LENGTH),cycle:integer(p.cycle,0,1e8)};}
 const readTimes=(o,maxValue)=>{if(!o||typeof o!=='object'||Array.isArray(o))fail();const result={};for(const key of Object.keys(ANIMALS))if(o[key]!==undefined)result[key]=num(o[key],0,maxValue);return result;};
 const wildlife=legacy?{nextPreyAt:time+25,nextPredatorAt:time+90,nextReproduceAt:time+15,immigrationAt:{},arrivals:{}}:(()=>{const p=obj.wildlife;if(!p)fail();return{nextPreyAt:num(p.nextPreyAt,0,1e9),nextPredatorAt:num(p.nextPredatorAt,0,1e9),nextReproduceAt:num(p.nextReproduceAt,0,1e9),immigrationAt:readTimes(p.immigrationAt||{},1e9),arrivals:readTimes(p.arrivals||{},1e8)};})();
 const s={version:2,time,habitatAge:num(obj.habitatAge,0,1e9,legacy?0:time),level,unlocked:integer(obj.unlocked,level,HABITATS.length-1,level),habitat:HABITATS[level],world,entities,evolution,season,wildlife,stats,effects:array(obj.effects||[],80,e=>({x:num(e.x,0,3200),y:num(e.y,-200,2200),text:text(e.text,90),color:/^#[0-9a-f]{3,8}$/i.test(e.color)?e.color:'#fff2bd',life:num(e.life,0,10)})).slice(-40),events:array(obj.events||[],8,e=>({text:text(e.text,220),time:num(e.time,0,1e9)})),beacon:obj.beacon?point(obj.beacon):null,nextId:integer(obj.nextId,maxId+1,1e9),completed:obj.completed===true,autoBreed:legacy?true:obj.autoBreed!==false,mode:obj.mode==='asexual'?'asexual':'sexual',mutation:obj.mutation!==false,weather:{type:obj.weather.type,intensity:num(obj.weather.intensity,0,1),remaining:num(obj.weather.remaining,0,180),age:num(obj.weather.age,0,1e9),cycle:integer(obj.weather.cycle,0,1e8,0)}};
 if(legacy){if(obj.mode==='asexual')s.evolution.levels.asexual=1;s.legacy={nimbleCap:Math.max(MAX_NIMBLES,nimbleCount),entityCap:Math.max(MAX_ENTITIES,entities.length)};event(s,'Version 1 progress imported. The original colony is preserved; new mutation, season, and mating systems are active.');}
 else if(obj.legacy){s.legacy={nimbleCap:integer(obj.legacy.nimbleCap,24,48),entityCap:integer(obj.legacy.entityCap,64,150)};}else if(nimbleCount>24||entities.length>64)fail();
 for(const k of ['lastRepelEvent','lastWildEvent'])if(obj[k]!==undefined)s[k]=num(obj[k],-100,1e9);return s;
}
