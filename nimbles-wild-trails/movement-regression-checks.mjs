import assert from 'node:assert/strict';
import {createState,step,setWeather,lifeHistory} from './sim.js';
import {traitStats} from './evolution.js';

const originalRandom=Math.random;
let seed=0x3dec2603;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000;};

function boundaryFixture(type,corner){
 const s=createState();s.autoBreed=false;s.entities=s.entities.filter(e=>e.type==='nimble').slice(0,1);
 s.world.ponds=[{x:1500,y:1500,rx:100,ry:100,water:160,aquaticFood:18,waterCapacity:160,foodCapacity:18}];
 s.world.shelters=[{x:1800,y:1800,r:80}];s.world.bushes=[{x:1600,y:1600,kind:'berry',food:9}];
 s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e8;s.weather.remaining=1e8;s.evolution.nextAt=1e8;
 const x=corner[0]?s.world.w-28:28,y=corner[1]?s.world.h-28:28,insideX=corner[0]?-112:112,insideY=corner[1]?-112:112;
 const hunter=s.entities[0];for(const k of Object.keys(hunter.genes))hunter.genes[k]=[0,0];
 Object.assign(hunter,{x:x+insideX,y:y+insideY,auto:false,diet:'carnivore',energy:type==='rabbit'?60:100,age:lifeHistory('nimble').maturity+1,lifespan:900});
 if(type==='rabbit')hunter.genes.claws=[1,1];else{hunter.type='wolf';hunter.energy=100;}
 hunter.hp=traitStats(hunter,s).maxHp;
 const animal=structuredClone(hunter);for(const k of Object.keys(animal.genes))animal.genes[k]=[0,0];
 Object.assign(animal,{id:3,type,diet:type==='rabbit'?'herbivore':'omnivore',auto:true,x,y,vx:0,vy:0,age:lifeHistory(type).maturity+1,energy:94,hydration:100,angle:Math.PI,courtPartner:null,pregnancy:null});
 animal.hp=traitStats(animal,s).maxHp;s.entities.push(animal);
 return{s,animal,start:{x,y}};
}

try{
 const results=[];
 for(const type of ['rabbit','nimble'])for(const corner of [[0,0],[1,0],[0,1],[1,1]]){
  const {s,animal,start}=boundaryFixture(type,corner);let path=0,previous={...start};
  for(let tick=0;tick<360;tick++){
   step(s,1/30);path+=Math.hypot(animal.x-previous.x,animal.y-previous.y);previous={x:animal.x,y:animal.y};
   assert(Number.isFinite(animal.x)&&Number.isFinite(animal.y)&&Number.isFinite(animal.angle),'Movement and heading stay finite.');
   assert(animal.x>=28&&animal.x<=s.world.w-28&&animal.y>=28&&animal.y<=s.world.h-28,'Escaping animals stay inside the map.');
   assert(animal.hp>0,'The controlled non-attacking threat should not kill the test animal.');
  }
  const progress=Math.hypot(animal.x-start.x,animal.y-start.y);
  assert(progress>55,`${type} must leave corner ${corner}; got ${progress.toFixed(2)} units.`);
  assert(path>75,`${type} must move while fleeing rather than only turn in place.`);
  assert(animal.energy<94,'Escape work still costs real food energy.');
  results.push({type,corner:corner.join(','),progress:Math.round(progress),path:Math.round(path)});
 }
 const stale=boundaryFixture('rabbit',[0,0]);const rabbit=stale.animal,hunter=stale.s.entities[0];
 Object.assign(hunter,{x:1000,y:1000});Object.assign(rabbit,{x:1164,y:1000,vx:0,vy:0,aiTimer:100,wander:{x:1100,y:1000}});
 let staleLastX=rabbit.x,staleSign=0,staleReversals=0;
 for(let tick=0;tick<360;tick++){
  step(stale.s,1/30);const delta=rabbit.x-staleLastX,sign=Math.abs(delta)>1e-4?Math.sign(delta):0;
  if(sign&&staleSign&&sign!==staleSign)staleReversals++;if(sign)staleSign=sign;staleLastX=rabbit.x;
 }
 assert(staleReversals<20,`Escaped prey must not immediately return toward an obsolete wander goal (${staleReversals} reversals).`);
 assert(Math.hypot(rabbit.x-1164,rabbit.y-1000)>40,'A frightened animal makes actual clearance progress.');
 const {s}=boundaryFixture('rabbit',[0,0]);const fish=s.entities[1];
 Object.assign(fish,{type:'fish',diet:'omnivore',x:1094,y:1000,vx:0,vy:0,energy:100,aiTimer:20,wander:{x:1200,y:1000}});fish.hp=traitStats(fish,s).maxHp;s.entities=[fish];
 s.world.ponds=[{x:1000,y:1000,rx:100,ry:100,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];
 let lastX=fish.x,lastSign=0,reversals=0;
 for(let tick=0;tick<360;tick++){
  step(s,1/30);const delta=fish.x-lastX,sign=Math.abs(delta)>1e-4?Math.sign(delta):0;
  if(sign&&lastSign&&sign!==lastSign)reversals++;if(sign)lastSign=sign;lastX=fish.x;
  assert(Number.isFinite(fish.x)&&Number.isFinite(fish.y),'Aquatic steering stays finite.');
  assert(((fish.x-1000)/100)**2+((fish.y-1000)/100)**2<=1.08,'Fish remain in their pond.');
 }
 assert(reversals<20,`Fish must resolve an invalid outward wander target, not saw across the pond edge (${reversals} reversals).`);
 const cold=createState(6);cold.autoBreed=false;const deer=cold.entities.find(e=>e.type==='nimble');
 for(const key of Object.keys(deer.genes))deer.genes[key]=[0,0];
 Object.assign(deer,{type:'deer',diet:'herbivore',id:9,x:1084,y:1000,energy:60,age:lifeHistory('deer').maturity+1,vx:0,vy:0});deer.hp=traitStats(deer,cold).maxHp;cold.entities=[deer];
 cold.world.ponds=[{x:1500,y:1500,rx:100,ry:100,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];cold.world.shelters=[{x:1000,y:1000,r:100}];cold.world.bushes=[{x:1200,y:1000,kind:'grass',food:8}];
 cold.wildlife.nextPreyAt=cold.wildlife.nextPredatorAt=cold.wildlife.nextReproduceAt=1e8;cold.evolution.nextAt=1e8;setWeather(cold,'snow');cold.weather.remaining=1e8;
 let coldLastX=deer.x,coldLastSign=0,coldReversals=0;
 for(let tick=0;tick<600;tick++){
  step(cold,1/30);const delta=deer.x-coldLastX,sign=Math.abs(delta)>1e-4?Math.sign(delta):0;
  if(sign&&coldLastSign&&sign!==coldLastSign)coldReversals++;if(sign)coldLastSign=sign;coldLastX=deer.x;
  assert(Number.isFinite(deer.x)&&Number.isFinite(deer.y)&&deer.hp>0,'Shelter decisions preserve a finite, living animal.');
 }
 assert(coldReversals<20,`Shelter protection must not toggle the animal between opposing food/shelter targets every tick (${coldReversals} reversals).`);
 console.log(JSON.stringify({result:'PASS',checks:'Eight corner escapes, vision-edge clearance, aquatic steering and thermal refuge behavior; finite/bounded movement with real energy costs',detectionEdgeReversals:staleReversals,fishDirectionReversals:reversals,shelterDirectionReversals:coldReversals,results}));
}finally{Math.random=originalRandom;}
