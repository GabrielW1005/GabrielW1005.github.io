import assert from 'node:assert/strict';
import {createState,step,validateState,requestBreeding,cancelBreedingRequest,queuedBreedingStatus,courtshipOdds,breedingStatus,issueOrder} from './sim.js?v=20261217anatomy';
import {traitStats} from './evolution.js?v=20261217anatomy';
import {rng} from './data.js?v=20261213orders';

function pair(){
 const s=createState();
 s.autoBreed=false;
 s.entities=s.entities.filter(e=>e.type==='nimble');
 s.entities.forEach((e,i)=>{
  const st=traitStats(e,s);
  Object.assign(e,{x:1000+40*i,y:1000,vx:0,vy:0,auto:false,cooldown:0,hydration:100,hp:st.maxHp,energy:st.maxEnergy});
 });
 return s;
}
function run(s,seconds){for(let i=0;i<Math.round(seconds*30);i++)step(s,1/30);}
function decisions(){
 const template=pair();
 for(const kind of ['manual','deferred','automatic']){
  const results={F:0,M:0,accepted:0};
  for(let i=0;i<100;i++){
   const s=structuredClone(template),[f,m]=s.entities;
   s.stats.courtships=i;
   let result;
   if(kind==='manual'){
    result=requestBreeding(s,'sexual',...(i%2?[m,f]:[f,m]));
    assert.ok(result.ok&&!result.queued);
   }else if(kind==='deferred'){
    m.cooldown=.2;
    const queued=requestBreeding(s,'sexual',m,f);
    assert.ok(queued.queued&&!queued.ready);
    assert.equal(s.stats.courtships,i);
    run(s,1.3);
   }else{
    s.autoBreed=true;
    run(s,2.3);
   }
   assert.equal(s.stats.courtships,i+1);
   assert.equal(s.breedingQueue.length,0);
   assert.equal(f.courtPartner,null);
   assert.equal(m.courtPartner,null);
   if(f.pregnancy){
    assert.equal(s.stats.rejections,0);
    assert.equal(f.pregnancy.fatherId,m.id);
    if(result)assert.equal(result.child.id,f.pregnancy.child.id);
    results.accepted++;
   }else{
    const reason=s.events[0].text;
    assert.match(reason,/^Male .*not interested|^Female .*declined/);
    const chooser=reason.startsWith('Male')?'M':'F';
    if(result){assert.equal(result.declinedBy,chooser);assert.equal(result.reason,reason);}
    results[chooser]++;
    assert.equal(s.stats.rejections,1);
    assert.ok(!breedingStatus(s,'sexual',f,m).ok);
    assert.ok(f.rejectionCooldown>0&&m.rejectionCooldown>0);
    const saved=validateState(structuredClone(s));
    run(saved,2);
    assert.equal(saved.stats.courtships,i+1,'No immediate second attempt after a refusal.');
    assert.equal(saved.entities[0].pregnancy,null);
    if(kind==='deferred'){
     run(saved,9);
     assert.equal(saved.stats.courtships,i+1,'The queued instruction is consumed by a refusal.');
    }
   }
  }
  assert.ok(results.F&&results.M&&results.accepted>50,kind+' should allow both refusals and a viable founder population.');
 }
}
function reciprocalChoice(){
 const s=pair(),[f,m]=s.entities;
 const healthy=courtshipOdds(s,f,m);
 assert.equal(healthy.both,healthy.female*healthy.male);
 assert.ok(healthy.both>0&&healthy.female<1&&healthy.male<1);
 f.hydration=40;
 assert.ok(courtshipOdds(s,f,m).female<healthy.female);
 f.hydration=100;
 m.energy*=.7;
 assert.ok(courtshipOdds(s,f,m).male<healthy.male);
 m.energy=traitStats(m,s).maxEnergy;
 m.genes.display=[1,1];
 assert.ok(courtshipOdds(s,f,m).female>healthy.female);
}
function urgentNeeds(){
 for(const index of [0,1]){
  const s=pair(),[f,m]=s.entities;
  s.autoBreed=true;
  f.courtPartner=m.id;m.courtPartner=f.id;
  f.courtTime=m.courtTime=.5;
  s.entities[index].energy=1;
  run(s,.1);
  assert.equal(f.courtPartner,null);
  assert.equal(m.courtPartner,null);
  assert.equal(s.stats.rejections,0);
 }
}
function travelAndOrders(){
 const s=pair(),[f,m]=s.entities;
 m.x=f.x+270;
 assert.ok(requestBreeding(s,'sexual',m,f).queued);
 assert.match(queuedBreedingStatus(s,m).reason,/meet/);
 assert.equal(f.pregnancy,null);
 run(s,.3);
 assert.ok(m.x-f.x<270);
 const resumed=validateState(structuredClone(s));
 assert.ok(cancelBreedingRequest(s,s.breedingQueue[0]));
 assert.equal(f.courtPartner,null);assert.equal(m.courtPartner,null);
 run(s,6);assert.equal(s.stats.courtships,0);
 run(resumed,6);
 assert.equal(resumed.stats.courtships,1);
 assert.equal(resumed.breedingQueue.length,0);
 const home=pair(),[a,b]=home.entities;
 assert.ok(issueOrder(home,b,'shelter').ok);
 a.hideTime=3;
 home.autoBreed=true;
 run(home,.1);
 assert.equal(a.courtPartner,null);assert.equal(b.courtPartner,null);
 assert.ok(requestBreeding(home,'sexual',b,a).ok);
 assert.equal(a.hideTime,0);assert.ok(!b.order);
 const waiting=pair(),[mother,father]=waiting.entities;
 mother.cooldown=8;
 assert.ok(issueOrder(waiting,father,'shelter').ok);
 assert.ok(requestBreeding(waiting,'sexual',mother,father).queued);
 assert.ok(father.order,'A pending courtship should not block other instructions.');
 const seed=pair(),[clone]=seed.entities;
 seed.evolution.levels.asexual=1;
 assert.ok(requestBreeding(seed,'asexual',clone).child);
 assert.equal(seed.stats.courtships,0);
}
const originalRandom=Math.random;
try{
 Math.random=rng(19475);
 decisions();
 reciprocalChoice();
 urgentNeeds();
 travelAndOrders();
 console.log('PASS: 300 encounters, mutual choice, health and energy, courtship recovery, orders, travel, cancel, save and budding.');
}finally{Math.random=originalRandom;}
