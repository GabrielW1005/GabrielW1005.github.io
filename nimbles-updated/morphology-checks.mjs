import assert from 'node:assert/strict';
import {createState,createChild,queueBreeding,step,validateState} from './sim.js';
import {ANIMALS,HABITATS,rng} from './data.js';
import {allowsWildTrait,morphology,applyBody,wildlifeDNA,inheritBody,BODY_KEYS,DEFAULT_BODY} from './morphology.js';
import {chooseBodyMutation,pendingBodyChange,growthProfile,traitStats} from './evolution.js';
import {detectionRange,maximumDetectionRange} from './ecology.js';
import {sightRadius} from './expedition.js';
import {displayStrength,displaySignal} from './appearance-genetics.js';

const copy=s=>JSON.parse(JSON.stringify(s));
const original=Math.random;
Math.random=rng(740268);
try{
 const founders={neck:66,length:73,weight:44,maleSize:90,femaleSize:10,ornament:1,pattern:3,color:5};
 const s=createState(0,null,{body:founders});
 const [a,b]=s.entities;
 for(const e of [a,b]){
  for(const k of BODY_KEYS)assert.equal(morphology(e)[k],founders[k]);
  e.cooldown=0;
 }
 const stats=e=>traitStats(e,s);
 assert(stats(a).mass<stats(b).mass);
 assert(growthProfile(a).bodyLengthCm<growthProfile(b).bodyLengthCm);
 assert(displayStrength(a)===0&&displayStrength(b)>0);
 assert(displayStrength({...b,age:0})===0);
 const red=applyBody({...b},{ornament:1,color:1});
 const blue=applyBody({...b},{ornament:1,color:3});
 assert.notEqual(displaySignal(red,.5),displaySignal(blue,.5));
 for(const k of BODY_KEYS.slice(0,5)){
  let last=null;
  for(let n=0;n<=100;n++){
   const e=applyBody({...a,sex:k==='maleSize'?'M':'F'},{[k]:n});
   const profile=growthProfile(e),cur=stats(e);
   assert.equal(morphology(e)[k],n);
   assert(maximumDetectionRange(e,s,200)>=detectionRange(e,b,s,200));
   if(last){
    assert(cur.mass>last.stats.mass&&cur.foodNeed>last.stats.foodNeed);
    assert(cur.attack>last.stats.attack);
    if(k!=='weight')assert(profile.bodyLengthCm>last.profile.bodyLengthCm);
    if(k==='neck'){
     assert(profile.neckLengthCm>last.profile.neckLengthCm);
     assert(sightRadius(e,s)>sightRadius(last.e,s));
     assert(cur.reachFactor>last.stats.reachFactor);
     assert(detectionRange(e,b,s,200)>detectionRange(last.e,b,s,200));
    }else if(k!=='length')assert(cur.speed<last.stats.speed);
   }
   last={stats:cur,profile,e};
  }
 }
 s.mutation=false;
 const verifyChild=(child,m,f)=>{
  for(const [i,pair] of child.bodyDNA.entries()){
   assert(m.bodyDNA[i].includes(pair[0]));
   assert(f.bodyDNA[i].includes(pair[1]));
  }
 };
 const variants=new Set();
 for(let i=0;i<32;i++){
  const child=createChild(s,'sexual',a,b);
  verifyChild(child,a,b);
  variants.add(child.bodyDNA[0].join('.'));
 }
 assert.equal(variants.size,4);
 s.evolution.levels.asexual=1;
 const clone=createChild(s,'asexual',a);
 assert.deepEqual(clone.bodyDNA,a.bodyDNA);
 assert.notEqual(clone.bodyDNA[0],a.bodyDNA[0]);

 // A pending directed change survives travel and imports. Existing offspring
 // keep their genotype, even if still developing at the time of purchase.
 const booked=queueBreeding(s,'sexual',a,b);
 const savedDNA=copy(booked.bodyDNA);
 assert(!chooseBodyMutation(s,'weight',10).ok);
 s.evolution.choicesPending=true;
 assert(!chooseBodyMutation(s,'weight',999).ok);
 assert(!chooseBodyMutation(s,'unknown',1).ok);
 assert(chooseBodyMutation(s,'weight',10).ok);
 assert.equal(s.evolution.points,0);
 assert.deepEqual(booked.bodyDNA,savedDNA);
 const moved=createState(1,validateState(copy(s)));
 assert.equal(pendingBodyChange(moved).key,'weight');
 assert.deepEqual(moved.entities[0].pregnancy.child.bodyDNA,savedDNA);
 const resumed=validateState(copy(moved));
 const [m,f]=resumed.entities;
 m.pregnancy=null;m.cooldown=f.cooldown=0;
 const edited=queueBreeding(resumed,'sexual',m,f);
 assert(!pendingBodyChange(resumed));
 assert(edited.mutations.some(x=>x.startsWith('Directed:')));
 assert(m.bodyDNA[2].includes(edited.bodyDNA[2][0]-10));
 assert(f.bodyDNA[2].includes(edited.bodyDNA[2][1]-10));
 assert.deepEqual(validateState(copy(resumed)).entities[0].pregnancy.child.bodyDNA,edited.bodyDNA);
 for(const mutate of [
  item=>{item.entities[0].bodyDNA=null;},
  item=>{item.entities[0].bodyDNA[0][0]=-1;},
  item=>{item.entities[0].pregnancy.child.bodyDNA[5][1]=9;},
  item=>{item.entities[0].pregnancy.child.bodyDNA[6].pop();},
  item=>{item.evolution.bodyChanges[0].value=25;}
 ]){
  const invalid=copy(resumed);mutate(invalid);assert.throws(()=>validateState(invalid));
 }
 const old=copy(resumed);
 for(const e of old.entities){delete e.bodyDNA;if(e.pregnancy)delete e.pregnancy.child.bodyDNA;}
 const legacy=validateState(old);
 for(const k of BODY_KEYS)assert.equal(morphology(legacy.entities[0])[k],DEFAULT_BODY[k]);
 assert.equal(morphology(legacy.entities[0].pregnancy.child).massFactor,1);
 for(const type of Object.keys(ANIMALS)){
  const mother={type,bodyDNA:wildlifeDNA(type)},father={type,bodyDNA:wildlifeDNA(type)};
  const baby={type,bodyDNA:inheritBody(mother,father)};
  verifyChild(baby,mother,father);
  assert(Number.isFinite(stats({...baby,genes:{}}).mass));
 }
 const speciesWith=key=>Object.keys(ANIMALS).filter(type=>allowsWildTrait(type,key)).sort();
 assert.deepEqual(speciesWith('sail'),['croc','fish','glowtoad','thornback']);
 assert.deepEqual(speciesWith('spines'),['beetle','croc','fish','gloamhound','glowtoad','thornback']);
 assert.deepEqual(speciesWith('venom'),['bee','gloamhound','glowtoad','snake']);
 for(let i=0;i<HABITATS.length;i++){
   const habitat=createState(i);
   for(const e of habitat.entities)for(const [key,pair] of Object.entries(e.genes)){
     if(!allowsWildTrait(e.type,key))assert.deepEqual(pair,[0,0]);
   }
 }
 const oldAnimal=copy(resumed);
 oldAnimal.entities[2].type='rabbit';oldAnimal.entities[2].genes.sail=[1,0];
 assert.deepEqual(validateState(oldAnimal).entities[2].genes.sail,[1,0]);
 const saturated=createState(0,null,{body:{neck:100}});
 saturated.mutation=false;saturated.evolution.choicesPending=true;
 const parents=saturated.entities.slice(0,2);
 for(const e of parents)e.cooldown=0;
 assert(chooseBodyMutation(saturated,'neck',10).ok);
 assert(queueBreeding(saturated,'sexual',...parents));
 assert.equal(saturated.evolution.points,1);
 assert(!pendingBodyChange(saturated));
 const wild=createState();wild.mutation=false;
 const [female,male]=wild.entities.slice(2,4);
 assert.equal(female.type,male.type);
 assert.notDeepEqual(female.bodyDNA,male.bodyDNA);
 for(const e of [female,male]){e.wildCooldown=0;e.energy=95;}
 wild.wildlife.nextReproduceAt=0;
 step(wild,.1);
 const embryo=female.wildPregnancy.child;
 verifyChild(embryo,female,male);
 assert.deepEqual(validateState(copy(wild)).entities[2].wildPregnancy.child.bodyDNA,embryo.bodyDNA);
 console.log('PASS: body trait ranges, survival tradeoffs, sight, sex-limited expression, genetic variation, conception, pending changes, save validation and wildlife inheritance.');
}finally{Math.random=original;}
