// Runtime-only storage. None of these indexes, pools, or counters enters a save.
// A uniform grid is useful for bounded local searches; global searches still scan.
const positive=(n,fallback)=>Number.isFinite(n)&&n>0?n:fallback;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));

export class SpatialIndex {
 constructor(width=6400,height=4400,cellSize=240,capacity=192){
  this.width=positive(width,6400);this.height=positive(height,4400);
  this.cellSize=Math.max(16,positive(cellSize,240));
  while(Math.ceil(this.width/this.cellSize)*Math.ceil(this.height/this.cellSize)>8192)this.cellSize*=2;
  this.cols=Math.max(1,Math.ceil(this.width/this.cellSize));this.rows=Math.max(1,Math.ceil(this.height/this.cellSize));
  this.heads=new Int32Array(this.cols*this.rows);this.heads.fill(-1);
  this.capacity=Math.max(1,Math.ceil(positive(capacity,192)));
  this.next=new Int32Array(this.capacity);this.prev=new Int32Array(this.capacity);this.cells=new Int32Array(this.capacity);
  this.items=[];this.slots=new WeakMap();this.revision=0;this.rebuilds=0;this.queries=0;this.candidateChecks=0;this.lastCandidates=0;
 }
 cellAt(x,y){return clamp(Math.floor(y/this.cellSize),0,this.rows-1)*this.cols+clamp(Math.floor(x/this.cellSize),0,this.cols-1);}
 ensureCapacity(size){
  if(size<=this.capacity)return;
  this.capacity=Math.max(size,this.capacity*2);
  for(const key of ['next','prev','cells']){const buffer=new Int32Array(this.capacity);buffer.set(this[key]);this[key]=buffer;}
 }
 rebuild(items,predicate=null){
  this.revision++;this.rebuilds++;this.heads.fill(-1);let count=0;
  for(const item of items||[]){
   if(!item||!Number.isFinite(item.x)||!Number.isFinite(item.y)||(predicate&&!predicate(item)))continue;
   this.ensureCapacity(count+1);const cell=this.cellAt(item.x,item.y),first=this.heads[cell];
   this.items[count]=item;this.cells[count]=cell;this.next[count]=first;this.prev[count]=-1;
   if(first>=0)this.prev[first]=count;this.heads[cell]=count;
   let slot=this.slots.get(item);if(!slot){slot={index:count,revision:this.revision};this.slots.set(item,slot);}else{slot.index=count;slot.revision=this.revision;}
   count++;
  }
  this.items.length=count;return this;
 }
 // Refresh a moved creature after its simulation turn. This prevents stale-cell
 // misses without allocating candidate lists or rebuilding the whole grid.
 update(item){
  const slot=this.slots.get(item);if(!slot||slot.revision!==this.revision||!Number.isFinite(item.x)||!Number.isFinite(item.y))return false;
  const i=slot.index,old=this.cells[i],cell=this.cellAt(item.x,item.y);if(old===cell)return true;
  const before=this.prev[i],after=this.next[i];if(before<0)this.heads[old]=after;else this.next[before]=after;
  if(after>=0)this.prev[after]=before;
  const first=this.heads[cell];this.next[i]=first;this.prev[i]=-1;this.cells[i]=cell;if(first>=0)this.prev[first]=i;this.heads[cell]=i;return true;
 }
 query(x,y,radius,out=[],predicate=null){
  out.length=0;this.queries++;this.lastCandidates=0;
  if(!Number.isFinite(x)||!Number.isFinite(y)||radius<0||Number.isNaN(radius))return out;
  if(radius===Infinity){for(const item of this.items){this.lastCandidates++;if(!predicate||predicate(item))out.push(item);}this.candidateChecks+=this.lastCandidates;return out;}
  const left=clamp(Math.floor((x-radius)/this.cellSize),0,this.cols-1),right=clamp(Math.floor((x+radius)/this.cellSize),0,this.cols-1);
  const top=clamp(Math.floor((y-radius)/this.cellSize),0,this.rows-1),bottom=clamp(Math.floor((y+radius)/this.cellSize),0,this.rows-1),r2=radius*radius;
  for(let cy=top;cy<=bottom;cy++)for(let cx=left;cx<=right;cx++)for(let i=this.heads[cy*this.cols+cx];i>=0;i=this.next[i]){
   const item=this.items[i];this.lastCandidates++;const dx=item.x-x,dy=item.y-y;
   if(dx*dx+dy*dy<=r2&&(!predicate||predicate(item)))out.push(item);
  }
  this.candidateChecks+=this.lastCandidates;return out;
 }
 nearest(x,y,radius=Infinity,predicate=null){
  this.queries++;this.lastCandidates=0;if(!Number.isFinite(x)||!Number.isFinite(y)||radius<0||Number.isNaN(radius))return null;
  let best=null,bestDistance=radius*radius,bestIndex=Infinity;
  if(radius===Infinity){for(let i=0;i<this.items.length;i++){
   const item=this.items[i];this.lastCandidates++;const dx=item.x-x,dy=item.y-y,d=dx*dx+dy*dy;
   if(d<=bestDistance&&(!predicate||predicate(item))&&(d<bestDistance||i<bestIndex)){best=item;bestDistance=d;bestIndex=i;}
  }}else{
   const left=clamp(Math.floor((x-radius)/this.cellSize),0,this.cols-1),right=clamp(Math.floor((x+radius)/this.cellSize),0,this.cols-1);
   const top=clamp(Math.floor((y-radius)/this.cellSize),0,this.rows-1),bottom=clamp(Math.floor((y+radius)/this.cellSize),0,this.rows-1);
   for(let cy=top;cy<=bottom;cy++)for(let cx=left;cx<=right;cx++)for(let i=this.heads[cy*this.cols+cx];i>=0;i=this.next[i]){
    const item=this.items[i];this.lastCandidates++;const dx=item.x-x,dy=item.y-y,d=dx*dx+dy*dy;
    if(d<=bestDistance&&(!predicate||predicate(item))&&(d<bestDistance||i<bestIndex)){best=item;bestDistance=d;bestIndex=i;}
   }
  }
  this.candidateChecks+=this.lastCandidates;return best;
 }
 resetCounters(){this.queries=0;this.candidateChecks=0;this.lastCandidates=0;}
}

// Floating world messages have short lifetimes and a strict cap. Reusing their
// plain objects and compacting in place avoids per-tick Array.filter garbage.
export class EffectPool {
 constructor(limit=40){this.limit=Math.max(1,Math.floor(positive(limit,40)));this.free=[];this.created=0;}
 add(effects,x,y,text,color='#fff2bd',life=1.7){
  let effect;
  if(effects.length>=this.limit){
   const remove=effects.length-this.limit+1;effect=effects[remove-1];
   for(let i=0;i<remove-1;i++)if(this.free.length<this.limit){effects[i].text='';this.free.push(effects[i]);}
   for(let i=remove;i<effects.length;i++)effects[i-remove]=effects[i];effects.length-=remove;
  }
  else effect=this.free.pop();
  if(!effect){effect={};this.created++;}
  effect.x=x;effect.y=y;effect.text=text;effect.color=color;effect.life=life;effects.push(effect);return effect;
 }
 update(effects,dt){
  let write=0;
  for(let read=0;read<effects.length;read++){
   const effect=effects[read];effect.life-=dt;effect.y-=dt*12;
   if(effect.life>0&&write<this.limit)effects[write++]=effect;
   else if(this.free.length<this.limit){effect.text='';this.free.push(effect);}
  }
  effects.length=write;return effects;
 }
}

const runtimes=new WeakMap();
export function runtimeFor(state){
 let runtime=runtimes.get(state);
 if(!runtime||runtime.world!==state.world){
  runtime={world:state.world,entities:new SpatialIndex(state.world?.w,state.world?.h),flora:new SpatialIndex(state.world?.w,state.world?.h,200),floraSource:null,near:[],nearPlants:[],nimbles:[],predators:[],preys:[],byId:new Map(),requestedParents:new Set(),effects:new EffectPool(40),statsCache:new WeakMap(),stamp:0,traitComputations:0};
  runtimes.set(state,runtime);
 }
 return runtime;
}
export function beginRuntimeStep(state){
 const runtime=runtimeFor(state);runtime.stamp++;runtime.traitComputations=0;
 runtime.entities.rebuild(state.entities,e=>e.hp>0);runtime.byId.clear();
 runtime.nimbles.length=runtime.predators.length=runtime.preys.length=0;
 for(const entity of state.entities||[])runtime.byId.set(entity.id,entity);
 if(runtime.floraSource!==state.world.bushes){runtime.flora.rebuild(state.world.bushes);runtime.floraSource=state.world.bushes;}
 return runtime;
}
export function cachedTraitStats(state,entity,compute){
 const runtime=runtimeFor(state);let record=runtime.statsCache.get(entity);
 if(!record){record={stamp:-1,age:null,genes:null,value:null};runtime.statsCache.set(entity,record);}
 if(record.stamp!==runtime.stamp||record.age!==entity.age||record.genes!==entity.genes||record.bodyDNA!==entity.bodyDNA||record.sex!==entity.sex){record.bodyDNA=entity.bodyDNA;record.sex=entity.sex;record.value=compute(entity,state);record.stamp=runtime.stamp;record.age=entity.age;record.genes=entity.genes;runtime.traitComputations++;}
 return record.value;
}

// Canvas commands can be cheap to submit but expensive to rasterize. Account
// for both CPU time and missed presentation deadlines. Adjust only the field
// canvas, leaving the simulation clock, HUD and portraits at full fidelity.
const FIELD_SCALES = [1, .85, .72];
export class FrameBudget {
 constructor(low=false) {
  this.setLow(low);
 }
 setLow(low) {
  this.low=!!low;
  this.fps=this.low ? 30 : 60;
  this.scaleIndex=0;
  this.slow=0;
  this.fast=0;
  this.cost=0;
 }
 get effectiveQuality() { return this.fps===30 ? 'low' : 'auto'; }
 get renderScale() { return FIELD_SCALES[this.scaleIndex]; }
 record(drawMs,simulationMs=0,intervalMs=0) {
  const sample=positive(drawMs,0)+positive(simulationMs,0);
  // A single long pause (such as switching tabs or opening the atlas) should
  // not drop quality for the next several seconds.
  const capped=Math.min(32,sample);
  this.cost=this.cost ? this.cost*.9+capped*.1 : capped;
  const budget=1000/this.fps;
  const missed=intervalMs>budget*1.3 && intervalMs<500;
  const heavy=this.cost>budget*.84 || missed;
  // Missed frames often alternate with on-time frames. Give each miss four
  // frames to clear so a choppy 24 fps workload can still step down from 30.
  this.slow=heavy ? this.slow+1 : Math.max(0,this.slow-.25);
  this.fast=!heavy && this.cost<8 ? this.fast+1 : Math.max(0,this.fast-6);
  if(this.slow>=12) {
   if(this.fps===60)this.fps=30;
   else this.scaleIndex=Math.min(this.scaleIndex+1,FIELD_SCALES.length-1);
   this.slow=this.fast=0;
  } else if(this.fast>=180) {
   if(this.scaleIndex>0)this.scaleIndex--;
   else if(!this.low)this.fps=60;
   this.slow=this.fast=0;
  }
  return this.fps;
 }
}
