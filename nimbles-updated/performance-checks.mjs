import assert from 'node:assert/strict';
import {SpatialIndex,EffectPool,runtimeFor,beginRuntimeStep,cachedTraitStats,FrameBudget} from './performance.js';

let seed=311203;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const started=performance.now(),items=Array.from({length:150},(_,id)=>({id,x:random()*6400,y:random()*4400,hp:id%7?100:0,age:30,genes:{}}));
const grid=new SpatialIndex(6400,4400,240,8).rebuild(items),out=[],ids=list=>list.map(e=>e.id).sort((a,b)=>a-b);
const brute=(x,y,radius,predicate=null)=>items.filter(e=>(e.x-x)**2+(e.y-y)**2<=radius*radius&&(!predicate||predicate(e)));
const bruteNearest=(x,y,radius,predicate=null)=>{let best=null,d=radius*radius;for(const e of items){const dd=(e.x-x)**2+(e.y-y)**2;if(dd<=d&&(!predicate||predicate(e))&&(dd<d||!best)){best=e;d=dd;}}return best;};
for(let n=0;n<500;n++){
 const x=random()*6800-200,y=random()*4800-200,r=random()*900,predicate=n%2?e=>e.hp>0:null;
 assert.deepEqual(ids(grid.query(x,y,r,out,predicate)),ids(brute(x,y,r,predicate)),'Local grid queries equal exact full scans.');
 assert.equal(grid.nearest(x,y,r,predicate),bruteNearest(x,y,r,predicate),'Nearest candidates preserve exact distance and filtering.');
 assert.equal(grid.nearest(x,y,Infinity,predicate),bruteNearest(x,y,Infinity,predicate),'Unbounded searches retain global semantics.');
}
assert.equal(grid.query(0,0,-1,out).length,0);assert.equal(grid.nearest(NaN,1,20),null);
assert.equal(grid.query(0,0,Infinity,out).length,items.length);
// Cell-boundary moves must update membership immediately, including the linked
// list's head, middle, and tail cases. Empty/stale references cannot update.
for(let i=0;i<items.length;i++){
 const item=items[i];item.x=random()*6400;item.y=random()*4400;assert(grid.update(item));
 assert(grid.query(item.x,item.y,0,out).includes(item));
}
for(let n=0;n<250;n++){const x=random()*6400,y=random()*4400,r=20+random()*300;assert.deepEqual(ids(grid.query(x,y,r,out)),ids(brute(x,y,r)));}
const removed=items.pop();grid.rebuild(items);assert.equal(grid.update(removed),false);assert.equal(grid.update({x:1,y:1}),false);
grid.rebuild(items,e=>e.hp>0);assert.deepEqual(ids(grid.query(0,0,Infinity,out)),ids(items.filter(e=>e.hp>0)));
const ties=[{x:100,y:101,id:1},{x:100,y:99,id:2}];grid.rebuild(ties);assert.equal(grid.nearest(100,100,1),ties[0]);
assert.equal(grid.nearest(100,100,.9),null);
const next=grid.next,prev=grid.prev,cells=grid.cells,heads=grid.heads;
for(let n=0;n<1000;n++)grid.rebuild(items);
assert.equal(grid.next,next);assert.equal(grid.prev,prev);assert.equal(grid.cells,cells);assert.equal(grid.heads,heads);
assert(grid.heads.length<=8192);assert(new SpatialIndex(1e9,1e9).heads.length<=8192,'Malformed dimensions cannot allocate an unbounded grid.');

// Measure candidate work on spread and crowded populations. Crowding can reduce
// the benefit of a spatial index; both cases must remain exact and bounded.
const spread=Array.from({length:150},(_,id)=>({id,x:80+(id%15)*420,y:80+Math.floor(id/15)*420}));
grid.rebuild(spread);grid.resetCounters();const queries=5000,queryStarted=performance.now();
for(let n=0;n<queries;n++){const e=spread[n%spread.length];assert.equal(grid.nearest(e.x,e.y,220),e);}
const indexedMs=performance.now()-queryStarted,spreadChecks=grid.candidateChecks;
assert(spreadChecks<queries*spread.length*.1,'Local searches avoid most unrelated creatures in a spread world.');
const dense=Array.from({length:150},(_,id)=>({id,x:300+random()*30,y:300+random()*30}));grid.rebuild(dense);grid.resetCounters();
for(let n=0;n<250;n++)assert.equal(grid.query(315,315,100,out).length,150);
assert.equal(grid.candidateChecks,250*150,'Worst-case candidate work stays at the bounded population.');

const pool=new EffectPool(40),effects=[];let largest=0;
for(let n=0;n<10000;n++){pool.add(effects,100,200,'A meal','#fff',.2);pool.update(effects,.02);largest=Math.max(largest,effects.length);}
assert(largest<=40);assert(pool.created<=40);assert(pool.free.length<=40);
for(let n=0;n<100;n++)pool.add(effects,n,n,'Burst');assert.equal(effects.length,40);
pool.update(effects,10);assert.equal(effects.length,0);assert(pool.free.length<=40);assert(pool.free.every(e=>e.text===''));
const imported=Array.from({length:80},()=>({x:0,y:0,text:'old',life:2,color:'#fff'}));pool.add(imported,0,0,'latest');assert.equal(imported.length,40);assert.equal(imported.at(-1).text,'latest');

const state={world:{w:6400,h:4400,bushes:[{x:30,y:30}]},entities:items};const before=JSON.stringify(state);
const runtime=beginRuntimeStep(state);assert.equal(runtimeFor(state),runtime);assert.equal(JSON.stringify(state),before,'Runtime indexes do not modify or serialize into saves.');
assert.equal(runtime.entities.items.length,items.filter(e=>e.hp>0).length);assert.equal(runtime.byId.size,items.length);
const e=items[0];let computations=0;const compute=entity=>{computations++;return{size:entity.age};};
const one=cachedTraitStats(state,e,compute);for(let n=0;n<100;n++)assert.equal(cachedTraitStats(state,e,compute),one);assert.equal(computations,1);
e.age++;assert.notEqual(cachedTraitStats(state,e,compute),one);assert.equal(computations,2,'Age-based growth invalidates cached traits during the turn.');
beginRuntimeStep(state);cachedTraitStats(state,e,compute);assert.equal(computations,3);
assert.equal(runtime.flora.rebuilds,1);state.world.bushes=[{x:70,y:80}];beginRuntimeStep(state);assert.equal(runtime.flora.rebuilds,2);
const oldRuntime=runtime;state.world={w:3200,h:2200,bushes:[]};assert.notEqual(runtimeFor(state),oldRuntime,'Travel gets correctly sized new indexes.');

const budget=new FrameBudget();for(let i=0;i<12;i++)budget.record(25,2);assert.equal(budget.fps,30);
for(let i=0;i<100;i++)budget.record(2,1);assert.equal(budget.fps,30,'The budget does not flap back immediately.');
for(let i=0;i<120;i++)budget.record(2,1);assert.equal(budget.fps,60);budget.setLow(true);
for(let i=0;i<300;i++)budget.record(1);assert.equal(budget.fps,30,'Explicit low graphics remains capped.');
assert(Number.isFinite(budget.record(NaN,Infinity)));

// GPU/compositor stalls can occur even while the JS draw calls look cheap.
const adaptive=new FrameBudget();
adaptive.record(120,2,1400);
for(let i=0;i<60;i++)adaptive.record(3,1,16.7);
assert.equal(adaptive.fps,60,'Loading a habitat should not permanently lower resolution.');
for(let i=0;i<12;i++)adaptive.record(3,1,33.3);
assert.equal(adaptive.effectiveQuality,'low');
assert.equal(adaptive.renderScale,1);
for(let i=0;i<12;i++)adaptive.record(3,1,51);
assert.equal(adaptive.renderScale,.85);
for(let i=0;i<48;i++)adaptive.record(3,1,52);
assert.equal(adaptive.renderScale,.72);
for(let i=0;i<360;i++)adaptive.record(3,1,33.3);
assert.equal(adaptive.renderScale,1);
assert.equal(adaptive.fps,30);
for(let i=0;i<180;i++)adaptive.record(3,1,33.3);
assert.equal(adaptive.effectiveQuality,'auto');
adaptive.setLow(true);
for(let i=0;i<24;i++)adaptive.record(3,1,70);
assert.equal(adaptive.renderScale,.72);
for(let i=0;i<720;i++)adaptive.record(2,1,33.3);
assert.equal(adaptive.renderScale,1);
assert.equal(adaptive.fps,30,'Low graphics sets a hard rendering cap even after recovery.');
// Evenly interleaved misses indicate raster pressure on low-end devices.
for(let i=0;i<100;i++)adaptive.record(3,1,i%3===0 ? 50 : 33.3);
assert.equal(adaptive.renderScale,.85);
adaptive.setLow(false);
assert.equal(adaptive.fps,60);

console.log(JSON.stringify({result:'PASS',checks:'exact spatial queries/moves/ties, stable typed buffers, finite pools, save isolation, age-aware stats cache, display hysteresis',spreadCandidateChecks:spreadChecks,fullScanCandidateChecks:queries*spread.length,indexedQueryMs:Math.round(indexedMs*10)/10,effectObjectsCreated:pool.created,worstCasePopulation:dense.length,elapsedMs:Math.round(performance.now()-started)}));
