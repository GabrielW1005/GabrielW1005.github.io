import {morphology} from './morphology.js?v=20261217anatomy';
import {HABITATS,PLANTS,TREE_TYPES,geneLevel,clamp,rng} from './data.js?v=20261213orders';

const TAU=Math.PI*2,CELL_SIZE=200,REVEAL_INTERVAL=.25;
const recommendations=[
 {legs:1,horns:1,tail:1}, {webbing:2,legs:1,claws:1}, {camo:1,ears:1,legs:1},
 {fur:1,legs:1,ears:1}, {ears:2,legs:1,tail:1}, {webbing:2,legs:1,claws:1},
 {fur:2,fat:1,size:1}, {ears:2,legs:1,tail:1}, {camo:1,webbing:1,claws:1,ears:1},
 {horns:1,claws:1,legs:1,fur:1},
 {tail:1,ears:1,camo:1,coat:1}, {fur:1,spines:1,camo:1,coat:2}, {ears:2,legs:1,sail:1,coat:0}
];
const climates=['Temperate grassland · reliable food','Cool wetlands · abundant water','Cool forest · shaded ground','Cold open hills · wind exposure','Hot scrubland · scarce water','Warm delta · flooded shorelines','Freezing valley · long cold spells','Extreme heat · sparse food and water','Warm humid jungle · mist and ambushes','Mixed wilderness · variable seasons','Warm orchard · fruit and pollinators','Cool crystal cavern · fungi and luminous wildlife','Hot savanna · grazing herds and seasonal water'];
const ratings=['Gentle','Moderate','Moderate','Challenging','Challenging','Challenging','Extreme','Extreme','Challenging','Challenging','Moderate','Challenging','Challenging'];
export const MAP_PRESETS=HABITATS.map((h,level)=>({id:['meadow','marsh','forest','highlands','scrub','delta','snow','basin','jungle','frontier','orchard','grotto','savanna'][level],level,name:h.name,description:h.desc,difficulty:ratings[level],climate:climates[level],recommended:{...recommendations[level]}}));
export const DIFFICULTIES=[
 {id:'gentle',name:'Gentle',description:'More forgiving survival needs and slower predator arrivals. A good first expedition.'},
 {id:'balanced',name:'Balanced',description:'Normal food, climate, and predator pressure.'},
 {id:'harsh',name:'Harsh',description:'Faster resource use, greater climate exposure, and earlier threats.'}
];

export const START_SITES=[
 {id:'center',name:'Central clearing',x:.5,y:.5},
 {id:'northwest',name:'Northwest grove',x:.26,y:.30},
 {id:'east',name:'Eastern bank',x:.74,y:.42},
 {id:'south',name:'Southern meadow',x:.44,y:.75}
];
const startSiteFor=id=>START_SITES.find(site=>site.id===id)||START_SITES[0];
export function startPosition(world){
 const site=startSiteFor(world.startSite);
 return {x:world.w*site.x,y:world.h*site.y};
}

const pointDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const insidePond=(world,p,extra=1)=>world.ponds.some(q=>((p.x-q.x)/(q.rx*extra))**2+((p.y-q.y)/(q.ry*extra))**2<1);

/** Four times the old map area, with bounded object counts rather than density-scaled work. */
export function createWorld(level=0,seed=17,startSite='center'){
 level=clamp(Math.floor(level),0,HABITATS.length-1);
 const random=rng(seed),habitat=HABITATS[level],wet=[1,5,8,10].includes(level),dry=[4,7,12].includes(level),cold=level===6,cave=level===11;
 const world={w:6400,h:4400,seed:seed>>>0,startSite:startSiteFor(startSite).id,ponds:[],shelters:[],bushes:[],trees:[],rocks:[]};
 const center=startPosition(world);
 const randomPoint=(margin=100)=>({x:margin+random()*(world.w-margin*2),y:margin+random()*(world.h-margin*2)});
 const waterCapacity=wet?220:dry?110:cave?180:160,foodCapacity=wet?26:cold?15:cave?23:18;
 const shoreDistance=world.startSite==='east'?(wet?235:175)+80:370;
 world.ponds.push({x:center.x+shoreDistance,y:center.y+(world.startSite==='east'?190:110),rx:wet?235:175,ry:wet?145:110,waterCapacity,water:waterCapacity,foodCapacity,aquaticFood:foodCapacity});
 const pondCount=wet?8:dry?4:6;
 for(let i=1;i<pondCount;i++){
  const a=(i-1)*TAU/(pondCount-1)+random()*.22,r=.55+random()*.25;
  world.ponds.push({x:clamp(center.x+Math.cos(a)*world.w*.42*r,320,world.w-320),y:clamp(center.y+Math.sin(a)*world.h*.43*r,230,world.h-230),rx:140+random()*(wet?170:100),ry:95+random()*(wet?110:65),waterCapacity,water:waterCapacity,foodCapacity,aquaticFood:foodCapacity});
 }
 world.shelters.push({x:center.x-90,y:center.y+85,r:86});
 for(let i=0;i<9;i++){
  let p=randomPoint(180),tries=0;
  while((insidePond(world,p,1.2)||pointDistance(p,center)<550)&&tries++<30)p=randomPoint(180);
  world.shelters.push({...p,r:72+random()*20});
 }
 const flora=(habitat.flora||['berry','blueberry','grass','flower']).filter(kind=>PLANTS[kind]);
 const trees=(habitat.treeTypes||['oak','pine']).filter(kind=>TREE_TYPES[kind]);
 const resource=(point,kind,full=false)=>{
  const spec=PLANTS[kind]||PLANTS.berry,capacity=spec.capacity;
  return{...point,kind:PLANTS[kind]?kind:'berry',food:full?capacity:Math.min(capacity,(dry?1.5:3)+random()*(dry?3.5:5))};
 };
 // A protected low-shrub patch stays recognizable. Further sources introduce
 // grass, nectar, fungi and fruit trees without increasing the object ceiling.
 for(const [i,[dx,dy]] of [[-45,-20],[60,0],[-90,130],[120,100],[-180,-60],[-240,80],[0,-180],[185,-130]].entries()){
  const meadowFood=world.startSite==='south'&&i>=4&&flora.find(kind=>['grass','flower','sedge','fern'].includes(kind));
  const kind=meadowFood||(i<4?(flora.includes('berry')?'berry':flora[0]):flora[(i-4)%flora.length]);
  world.bushes.push(resource({x:center.x+dx,y:center.y+dy},kind,true));
 }
 const bushCount=dry?80:wet?125:108;
 // Four nearby safe sources guarantee each biome's food identities are present.
 // The remainder stays dispersed so an overgrazed founding patch rewards travel.
 for(let i=0;i<bushCount-8;i++){
  const kind=flora[i%flora.length];let point=null;
  for(let attempt=0;attempt<20&&!point;attempt++){
   let candidate;if(i<16){const a=random()*TAU,r=210+random()*360;candidate={x:center.x+Math.cos(a)*r,y:center.y+Math.sin(a)*r};}else candidate=randomPoint();
   if(!insidePond(world,candidate,1.05))point=candidate;
  }
  if(point)world.bushes.push(resource(point,kind));
 }
 for(let i=0;i<clamp(habitat.trees*2,24,230);i++){
  let point=randomPoint(80);
  if(world.startSite==='northwest'&&i<8){
   const a=(i+random()*.5)*TAU/8,r=245+random()*140;
   point={x:center.x+r*Math.cos(a),y:center.y+r*Math.sin(a)};
  }
  const kind=trees[i%trees.length];
  if(!insidePond(world,point)&&pointDistance(point,center)>190)world.trees.push({...point,r:25+random()*23,kind});
 }
 for(let i=0;i<64;i++){const point=randomPoint(80);if(!insidePond(world,point)&&pointDistance(point,center)>110)world.rocks.push({...point,r:15+random()*22,...(cave&&i%3===0?{kind:'crystal'}:{})});}
 return world;
}

export function sightRadius(entity,state){
 const fog=state?.weather?.type==='fog'?75:0;
 return clamp((450+geneLevel(entity,'ears')*50-fog)*morphology(entity).sightFactor,320,600);
}
const indexAt=(exploration,x,y)=>{
 const col=Math.floor(x/exploration.cellSize),row=Math.floor(y/exploration.cellSize);
 return col<0||row<0||col>=exploration.cols||row>=exploration.rows?-1:row*exploration.cols+col;
};
function markCircle(exploration,world,center,radius,mask){
 const size=exploration.cellSize,minCol=Math.max(0,Math.floor((center.x-radius)/size)),maxCol=Math.min(exploration.cols-1,Math.floor((center.x+radius)/size)),minRow=Math.max(0,Math.floor((center.y-radius)/size)),maxRow=Math.min(exploration.rows-1,Math.floor((center.y+radius)/size));
 for(let row=minRow;row<=maxRow;row++)for(let col=minCol;col<=maxCol;col++){
  const x=Math.min(world.w,(col+.5)*size),y=Math.min(world.h,(row+.5)*size);
  if((x-center.x)**2+(y-center.y)**2<=radius*radius)mask[row*exploration.cols+col]=1;
 }
 const centerIndex=indexAt(exploration,center.x,center.y);if(centerIndex>=0)mask[centerIndex]=1;
}
export function initExploration(world,center={x:world.w/2,y:world.h/2}){
 const cols=Math.ceil(world.w/CELL_SIZE),rows=Math.ceil(world.h/CELL_SIZE),cells=Array(cols*rows).fill(0),visible=Array(cols*rows).fill(0);
 const exploration={cellSize:CELL_SIZE,cols,rows,cells,visible,revision:0,timer:0};
 markCircle(exploration,world,center,450,cells);markCircle(exploration,world,center,450,visible);
 return exploration;
}
export function revealExploration(state,dt=REVEAL_INTERVAL){
 if(!state?.world)return false;
 const exploration=state.exploration||(state.exploration=initExploration(state.world));
 exploration.timer=(exploration.timer||0)+Math.max(0,Number(dt)||0);
 if(exploration.timer+1e-8<REVEAL_INTERVAL)return false;
 exploration.timer=0;
 const visible=Array(exploration.cells.length).fill(0);
 for(const e of state.entities||[])if(e.type==='nimble'&&e.hp>0)markCircle(exploration,state.world,e,sightRadius(e,state),visible);
 let changed=false;
 for(let i=0;i<visible.length;i++){
  if(visible[i]&&!exploration.cells[i]){exploration.cells[i]=1;changed=true;}
  if(visible[i]!==exploration.visible?.[i])changed=true;
 }
 exploration.visible=visible;if(changed)exploration.revision=(exploration.revision||0)+1;
 return changed;
}
export function isExplored(state,x,y){
 const e=state?.exploration;if(!e)return true;
 const index=indexAt(e,x,y);return index>=0&&e.cells[index]===1;
}
export function visibleToColony(state,x,y){
 const e=state?.exploration;if(!e)return true;
 const index=indexAt(e,x,y);return index>=0&&e.visible?.[index]===1;
}
export function explorationPercent(state){const e=state?.exploration;return e?.cells.length?100*e.cells.reduce((a,b)=>a+(b===1?1:0),0)/e.cells.length:0;}

function makeLandmarks(world){
 const random=rng((world.seed^0x71a51f2b)>>>0),center=startPosition(world);
 const specs=[['grove','Amber Grove',.18,.22],['ridge','Windwatch Ridge',.70,.17],['spring','Hidden Spring',.84,.55],['refuge','Old Burrow',.70,.83],['ruins','Fossil Hollow',.28,.84],['grove','Berry Glade',.12,.58],['spring','Reed Pool',.47,.12],['ridge','Far Lookout',.88,.84]];
 const chosen=[];
 return specs.map(([kind,name,px,py],index)=>{
  let p={x:clamp(world.w*(px+(random()-.5)*.07),180,world.w-180),y:clamp(world.h*(py+(random()-.5)*.07),160,world.h-160)};
  const sources=kind==='spring'?world.ponds:kind==='refuge'?world.shelters:kind==='grove'?world.bushes:null;
  if(sources?.length){let best=null,dist=Infinity;for(const q of sources){if(pointDistance(q,center)<650||chosen.some(other=>pointDistance(q,other)<300))continue;const d=pointDistance(q,p);if(d<dist){best=q;dist=d;}}if(best)p={x:best.x,y:best.y};}
  chosen.push(p);return{id:`site-${index+1}`,name,kind,...p,r:140,reward:1};
 });
}
export const EXPEDITION_GOALS=[
 {id:'explore',title:'Reveal new map sectors',stat:'explored',target:12},
 {id:'forage',title:'Gather meals for the colony',stat:'forage',target:12},
 {id:'births',title:'Raise the next generation',stat:'births',target:2},
 {id:'survive',title:'Keep a lineage alive',stat:'elapsed',target:90},
 {id:'water',title:'Observe animals drinking',stat:'drinks',target:10},
 {id:'defense',title:'Repel nearby predators',stat:'defends',target:3},
 {id:'weather',title:'Study survival in harsh weather',stat:'weatherTime',target:45},
 {id:'wildlife',title:'Observe wild offspring',stat:'wildBirths',target:3}
];
function goalAt(expedition){return EXPEDITION_GOALS[expedition.goalIndex%EXPEDITION_GOALS.length];}
function goalValue(state,goal){return goal.stat==='explored'?(state.exploration?.cells||[]).reduce((a,b)=>a+(b===1?1:0),0):(state.stats?.[goal.stat]||0);}
function goalTarget(expedition,goal){return Math.ceil(goal.target*Math.min(2,1+Math.floor(expedition.goalIndex/EXPEDITION_GOALS.length)*.2));}
export function initExpedition(state){
 const expedition={landmarks:makeLandmarks(state.world),discovered:[],goalIndex:0,goalBaseline:0,completed:0,pointsEarned:0,log:[],timer:0};
 expedition.goalBaseline=goalValue(state,goalAt(expedition));return expedition;
}
function researchReward(state,text){
 const expedition=state.expedition;
 if(state.evolution){state.evolution.points=Math.min(10000,(state.evolution.points||0)+1);state.evolution.totalPoints=Math.min(100000,(state.evolution.totalPoints||0)+1);}
 expedition.pointsEarned++;expedition.log.unshift({time:state.time||0,text});expedition.log=expedition.log.slice(0,8);
 if(Array.isArray(state.events)){state.events.unshift({time:state.time||0,text});state.events=state.events.slice(0,8);}
}
export function skipExpeditionGoal(state){
 if(!state?.world)return;
 const e=state.expedition||(state.expedition=initExpedition(state));e.goalIndex++;e.goalBaseline=goalValue(state,goalAt(e));
}
export function updateExpedition(state,dt=REVEAL_INTERVAL){
 if(!state?.world)return;
 revealExploration(state,dt);
 const expedition=state.expedition||(state.expedition=initExpedition(state));
 expedition.timer=(expedition.timer||0)+Math.max(0,Number(dt)||0);if(expedition.timer+1e-8<REVEAL_INTERVAL)return;expedition.timer=0;
 const colony=(state.entities||[]).filter(e=>e.type==='nimble'&&e.hp>0);
 for(const landmark of expedition.landmarks){
  if(expedition.discovered.includes(landmark.id))continue;
  if(colony.some(e=>(e.x-landmark.x)**2+(e.y-landmark.y)**2<=220*220)){
   expedition.discovered.push(landmark.id);researchReward(state,`${landmark.name} discovered · +1 mutation point.`);
  }
 }
 let goal=goalAt(expedition);
 if(goal.stat==='explored'&&explorationPercent(state)>=99.9){skipExpeditionGoal(state);goal=goalAt(expedition);}
 const target=goalTarget(expedition,goal),progress=goalValue(state,goal)-expedition.goalBaseline;
 if(colony.length&&progress>=target){expedition.completed++;researchReward(state,`Field study complete: ${goal.title.toLowerCase()} · +1 mutation point.`);skipExpeditionGoal(state);}
}
export function expeditionSummary(state){
 if(!state?.world)return{exploredPercent:0,discovered:0,totalLandmarks:0,goalTitle:'Begin an expedition',goalProgress:0,goalTarget:1,completed:0,pointsEarned:0};
 const e=state.expedition||initExpedition(state),goal=goalAt(e),target=goalTarget(e,goal);
 return{exploredPercent:explorationPercent(state),discovered:e.discovered.length,totalLandmarks:e.landmarks.length,goalTitle:goal.title,goalProgress:clamp(goalValue(state,goal)-e.goalBaseline,0,target),goalTarget:target,completed:e.completed,pointsEarned:e.pointsEarned};
}

/** Rebuild supported fields; visibility is transient and is recomputed by the engine. */
export function validateExploration(value,world,center){
 if(value===undefined||value===null)return initExploration(world,center);
 const result=initExploration(world,center),fail=()=>{throw Error('The exploration map in this save is invalid.');};
 if(!value||typeof value!=='object'||value.cellSize!==CELL_SIZE||value.cols!==result.cols||value.rows!==result.rows||!Array.isArray(value.cells)||value.cells.length!==result.cells.length||value.cells.some(n=>n!==0&&n!==1))fail();
 result.cells=[...value.cells];result.visible=Array(result.cells.length).fill(0);result.revision=0;result.timer=0;return result;
}
export function validateExpedition(value,state){
 const result=initExpedition(state);if(value===undefined||value===null)return result;
 const fail=()=>{throw Error('The expedition journal in this save is invalid.');};
 const number=(v,max,fallback=0)=>{if(v===undefined)return fallback;if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>max)fail();return v;};
 const integer=(v,max,fallback=0)=>{const n=number(v,max,fallback);if(!Number.isInteger(n))fail();return n;};
 if(!value||typeof value!=='object'||!Array.isArray(value.discovered)||value.discovered.length>result.landmarks.length)fail();
 const ids=new Set(result.landmarks.map(l=>l.id));if(value.discovered.some(id=>typeof id!=='string'||!ids.has(id))||new Set(value.discovered).size!==value.discovered.length)fail();
 result.discovered=[...value.discovered];result.goalIndex=integer(value.goalIndex,1e8);result.goalBaseline=number(value.goalBaseline,1e9);result.completed=integer(value.completed,1e8);result.pointsEarned=integer(value.pointsEarned,1e8);
 if(value.log!==undefined){if(!Array.isArray(value.log)||value.log.length>8)fail();result.log=value.log.map(item=>{if(!item||typeof item.text!=='string')fail();return{time:number(item.time,1e9),text:item.text.slice(0,200)};});}
 return result;
}
