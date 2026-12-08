import assert from 'node:assert/strict';
import {createState,step,validateState,lifeHistory} from './sim.js';
import {traitStats} from './evolution.js';
const originalRandom=Math.random;let seed=0xfeed013;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};
function fixture(type='nimble'){
 const s=createState();s.autoBreed=false;s.weather.remaining=1e8;s.evolution.nextAt=1e8;s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e8;
 const e=s.entities.find(x=>x.type==='nimble');for(const key of Object.keys(e.genes))e.genes[key]=[0,0];
 Object.assign(e,{type,diet:'omnivore',x:1000,y:1000,vx:0,vy:0,age:lifeHistory(type).maturity+1,energy:94,hydration:100,auto:true,aiTimer:10,wander:{x:1100,y:1000},courtPartner:null,pregnancy:null});e.hp=traitStats(e,s).maxHp;s.entities=[e];
 s.world.shelters=[{x:2000,y:2000,r:100}];s.world.ponds=[{x:1600,y:1600,rx:100,ry:100,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];s.world.bushes=[{x:1300,y:1000,food:9,kind:'berry'}];return{s,e};
}
try{
 const wall=fixture();wall.e.x=28;wall.e.vx=-50;
 for(let i=0;i<120;i++){step(wall.s,1/30,{selectedId:wall.e.id,dx:-1,dy:0});assert.equal(wall.e.x,28);assert.equal(wall.e.vx,0,'A clamped wall component is zero actual velocity.');}
 const target=fixture();target.e.target={x:0,y:1000};
 for(let i=0;i<1200&&target.e.target;i++)step(target.s,1/30);
 assert.equal(target.e.target,null,'An edge destination resolves to a reachable map point.');assert(target.e.x<52&&target.e.x>=28,'Manual arrival reaches the edge without an unreachable order.');
 const food=fixture();food.e.energy=25;const beforeStock=food.s.world.bushes[0].food;
 for(let i=0;i<300;i++)step(food.s,1/30);
 assert(food.s.stats.forage>0&&food.e.energy>25,'A hungry animal travels to and consumes food.');assert(food.s.world.bushes[0].food<beforeStock,'Meals consume a finite resource.');
 const drink=fixture();drink.e.hydration=20;drink.s.world.ponds=[{x:1250,y:1000,rx:80,ry:60,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];
 for(let i=0;i<360;i++)step(drink.s,1/30);
 assert(drink.e.hydration>80&&drink.s.stats.drinks>0,'A thirsty animal arrives and completes a real drinking visit.');
 const fish=fixture('fish');fish.e.energy=20;fish.e.x=1000;fish.e.y=1000;
 fish.s.world.ponds=[{x:1000,y:1000,rx:100,ry:75,water:0,waterCapacity:160,aquaticFood:0,foodCapacity:18},{x:1500,y:1000,rx:100,ry:75,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];fish.e.hydration=20;
 for(let i=0;i<180;i++)step(fish.s,1/30);
 assert(((fish.e.x-1000)/100)**2+((fish.e.y-1000)/75)**2<=1,'Aquatic animals remain in their own pond.');assert.equal(fish.s.world.ponds[1].aquaticFood,18,'A fish cannot consume food from an unreachable other pond.');assert(fish.e.energy<20,'Distant food does not refill a fish.');
 const longPond=fixture('fish'),rx=650,ry=10;longPond.s.world.ponds=[{x:1000,y:1000,rx,ry,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];
 longPond.e.x=1000+500;longPond.e.y=1000+ry*.93*Math.sqrt(1-(500/(rx*.93))**2)*.999;longPond.e.vx=0;longPond.e.vy=100;const px=longPond.e.x,py=longPond.e.y;
 step(longPond.s,1/30);assert(Math.hypot(longPond.e.x-px,longPond.e.y-py)<4,'Pond clipping follows the physical movement segment, without radial sideways jumps.');
 drink.s.weather.remaining=100;const loaded=validateState(JSON.parse(JSON.stringify(drink.s)));assert(!JSON.stringify(loaded).includes('escapeGoal'),'Navigation runtime is excluded from saves.');assert.equal(loaded.entities[0].id,drink.e.id);
 console.log('PASS: actual blocked velocities, reachable manual arrival, finite feeding/drinking trips, home-pond resource limits, physical ellipse clipping, and save-isolated navigation.');
}finally{Math.random=originalRandom;}
