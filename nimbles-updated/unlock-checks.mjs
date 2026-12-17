import assert from 'node:assert/strict';
import {TRAITS} from './data.js?v=20261213orders';
import {MUTATIONS,chooseMutation,getMutationLevel,missingResearch,mutationChoices,mutationCost,setTraitTarget} from './evolution.js?v=20261217anatomy';

const chameleon = MUTATIONS.find(m=>m.id==='chameleon');
assert.equal(chameleon.kind,'ability');
assert.equal(chameleon.maxLevel,1);
assert.equal(TRAITS.some(t=>t.key==='chameleon'),false,'The founder editor offers genes only.');
const state={level:0,time:12,world:{seed:210},events:[],
  evolution:{choicesPending:true,levels:{},round:0,points:9,history:[]}};
const ev=state.evolution;
const suggestions=()=>mutationChoices(state).map(m=>m.id);
const attempt=reason=>{
  const before=structuredClone(state);
  const result=chooseMutation(state,'chameleon');
  assert.equal(result.ok,false);
  assert.match(result.reason,reason);
  assert.deepEqual(state,before,'Failed unlock must not spend points, record history or end a choice.');
};
assert.equal(mutationCost(state,'chameleon'),4);
for(const level of [0,1]){
  assert.deepEqual(missingResearch(state,chameleon),{id:'camo',name:'Camouflage',level:2});
  assert(!suggestions().includes('chameleon'));
  attempt(/Camouflage.*2/);
  assert(chooseMutation(state,'camo').ok);
  assert.equal(getMutationLevel(state,'camo'),level+1);
  attempt(/next mutation/i);
  ev.choicesPending=true;
}
assert.equal(missingResearch(state,chameleon),null);
assert.equal(ev.points,4);
assert(setTraitTarget(state,'camo',0).ok);
ev.choicesPending=true;
assert.equal(ev.points,3);
assert(!suggestions().includes('chameleon'));
attempt(/4 mutation points/);
ev.points++;
assert(suggestions().includes('chameleon'),'Recommend the ability once research and points are sufficient.');
assert(chooseMutation(state,'chameleon').ok);
assert.equal(getMutationLevel(state,'chameleon'),1);
assert.equal(ev.points,0);
assert.equal(ev.choicesPending,false);
assert.equal(ev.history.at(-1).cost,4);
assert.equal(ev.targets.camo,0,'Retuning the inherited pattern leaves completed research intact.');
ev.points=20;
ev.choicesPending=true;
assert(!suggestions().includes('chameleon'));
attempt(/maximum/);
console.log('Chameleon research gates, cost, recommendations, retuning and one-time unlock passed.');
