import assert from 'node:assert/strict';
import {createState, step, validateState} from './sim.js';
import {chooseMission, missionSummary, observeMission, updateMissions} from './missions.js';
import {HABITATS} from './data.js';

const copy = value => JSON.parse(JSON.stringify(value));
const resume = s => validateState(copy(s));
const initial = createState();
for (const version of [1, 2]) {
  const old = copy(initial);
  old.version = version;
  delete old.missions;
  assert.equal(missionSummary(resume(old)).active, false);
}

function clickWildlife(s) {
  const wildlife = s.entities.filter(e => e.type !== 'nimble');
  const first = wildlife[0], other = wildlife.find(e => e.type !== first.type);
  const founder = s.entities[0];
  first.x = 0; first.y = 0;
  assert(!observeMission(s, first));
  for (const e of [first, other]) {
    e.x = founder.x;
    e.y = founder.y;
    assert(observeMission(s, e));
    assert(!observeMission(s, e), 'A species can be recorded only once');
  }
}
function claimOnce(state, id, reward) {
  let s = resume(state);
  const before = s.evolution.points, allTime = s.evolution.totalPoints;
  const {choicesPending, round, nextAt} = s.evolution;
  assert.equal(missionSummary(s).ready, true);
  assert(chooseMission(s, id).claimed);
  s = resume(s);
  assert(!chooseMission(s, id), 'A collected stamp cannot pay twice');
  assert.equal(s.evolution.points, before + reward);
  assert.equal(s.evolution.totalPoints, allTime + reward);
  assert.equal(s.evolution.choicesPending, choicesPending);
  assert.equal(s.evolution.nextAt, nextAt);
  assert.equal(s.evolution.round, round);
  return s;
}
for (let level = 0; level < HABITATS.length; level++) {
  let s = createState(level, null, {difficulty:'gentle'});
  assert(!observeMission(s, s.entities[2]));
  chooseMission(s,'survey');
  const prior = s.evolution.points;
  clickWildlife(s);
  assert.equal(s.evolution.points, prior);
  s = claimOnce(s,'survey',1);
  chooseMission(s,'water',2);
  assert.equal(s.missions.route.scout, 2);
  s = resume(s);
  for (let t = 0; t < 120 && s.missions.route; t++) step(s,.1);
  assert.equal(s.missions.water,1,'Scout reaches the near shore in '+s.habitat.name);
  s = createState((level+1)%HABITATS.length,s);
  assert.equal(s.missions.water,1);
  assert.deepEqual(s.missions.claimed,['survey']);
  chooseMission(s,'water',1);
  for (let t = 0; t < 120 && s.missions.route; t++) step(s,.1);
  s = claimOnce(s,'water',2);
  chooseMission(s,'trail',1);
  const overridden = {x:200,y:400};
  s.entities[0].target = overridden;
  updateMissions(s);
  assert.equal(s.missions.route,null);
  assert.equal(s.entities[0].target,overridden);
  for (let i = 0; i < 2; i++) {
    chooseMission(s,'trail',1);
    const shared = JSON.parse(JSON.stringify(s, (k,v) => typeof v === 'number' ? Math.round(v*100)/100 : v));
    s = validateState(shared);
    const target = s.missions.route;
    assert(target);
    Object.assign(s.entities[0], {x:target.x,y:target.y});
    updateMissions(s);
    assert.equal(s.missions.sites.length,i+1);
  }
  assert.notEqual(...s.missions.sites);
  s.evolution.choicesPending = true;
  s = claimOnce(s,'trail',3);
  assert.equal(s.missions.claimed.length,3);
}
const s = createState();
chooseMission(s,'trail',1);
s.entities[0].hp = 0;
updateMissions(s);
assert(!s.missions.route);
chooseMission(s,'trail',2);
assert.equal(s.missions.route.scout,2);
chooseMission(s,'survey');
assert(!s.entities[1].target);
for (const patch of [
  {species:['rabbit','rabbit']}, {species:['__proto__']}, {water:4},
  {sites:['site-99']}, {claimed:['trail']}, {route:{index:0, scout:9, x:0,y:0}}
]) {
  const bad = copy(initial);
  Object.assign(bad.missions, patch);
  assert.throws(() => validateState(bad));
}
console.log('Mission checks passed in all habitats, including active routes, travel, legacy saves, visibility and one-time rewards.');
