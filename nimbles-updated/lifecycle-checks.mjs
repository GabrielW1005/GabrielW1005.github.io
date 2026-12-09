import assert from 'node:assert/strict';
import {ANIMALS} from './data.js?v=20261209plumage';
import {growthProfile, traitStats} from './evolution.js?v=20261209plumage';
import {createState, huntingStatus, lifeHistory, populationLimits, queueBreeding, requestBreeding, step, validateState} from './sim.js?v=20261209plumage';

const copy = object => JSON.parse(JSON.stringify(object));
const snapshot = state => validateState(copy(state));
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
const dt = 1 / 20;
function advance(state, seconds) {
  for (let tick = 0; tick < Math.round(seconds / dt); tick++) step(state, dt);
}

// Keep other lifecycle tests independent of immigration, predators, and the mutation UI.
function nursery() {
  const state = createState(0, null, {difficulty: 'gentle', diet: 'herbivore'});
  state.autoBreed = false;
  state.entities = state.entities.filter(e => e.type === 'nimble');
  state.wildlife.nextPreyAt = state.wildlife.nextPredatorAt = state.wildlife.nextReproduceAt = 1e6;
  state.wildlife.immigrationAt = Object.fromEntries(Object.keys(ANIMALS).map(k => [k, 1e6]));
  state.evolution.nextAt = 1e6;
  for (const animal of state.entities) {
    animal.cooldown = 0;
    animal.auto = false;
    animal.energy = traitStats(animal, state).maxEnergy;
  }
  return state;
}

function actualChildhood() {
  let state = nursery();
  const [mother, father] = state.entities;
  for (const adult of [mother, father]) assert.equal(growthProfile(adult).stage, 'adult');
  const child = queueBreeding(state, 'sexual', mother, father);
  assert.ok(child, 'Healthy, fully grown founders can conceive in their first fertile window');
  advance(state, 3);
  const pending = mother.pregnancy.remaining;
  state = snapshot(state);
  const carrying = state.entities.find(e => e.pregnancy);
  close(carrying.pregnancy.remaining, pending);
  assert.equal(carrying.pregnancy.child.age, 0, 'Development time before birth is independent of postnatal age');
  while (!state.entities.some(e => e.id === child.id)) step(state, dt);
  let offspring = state.entities.find(e => e.id === child.id);
  close(offspring.age, 0);
  state.entities = [offspring];
  offspring.auto = true;
  state.mode = 'asexual';
  state.evolution.levels.asexual = 1;
  const request = requestBreeding(state, 'asexual', offspring);
  assert.ok(request.queued, 'A player can save a future breeding request for a baby');
  const requestId = state.breedingQueue[0].id;

  let previousAge = 0;
  for (const [age, stage] of [[60,'newborn'], [119.95,'newborn'], [120.05,'juvenile'], [199.95,'juvenile'], [200.05,'adolescent'], [299.95,'adolescent']]) {
    advance(state, age - previousAge);
    assert.ok(offspring.hp > 0, 'A cared-for youngster survives ordinary nursery conditions');
    close(offspring.age, age);
    assert.equal(growthProfile(offspring).stage, stage);
    assert.equal(offspring.pregnancy, null, 'Budding waits until the animal has matured');
    assert.deepEqual(state.breedingQueue.map(q => q.id), [requestId]);
    const progress = growthProfile(offspring);
    for (let frame = 0; frame < 20; frame++) step(state, 0);
    state = snapshot(state);
    offspring = state.entities.find(e => e.id === child.id);
    close(offspring.age, age);
    close(growthProfile(offspring).nextStageAge - offspring.age, progress.nextStageAge - age);
    previousAge = age;
  }
  // Isolate age eligibility from ordinary food/water readiness at this boundary.
  offspring.energy = traitStats(offspring, state).maxEnergy;
  offspring.hydration = 100;
  advance(state, .15);
  assert.equal(growthProfile(offspring).stage, 'adult');
  assert.equal(state.breedingQueue.length, 0);
  assert.equal(offspring.pregnancy.child.generation, 3);
  assert.deepEqual(offspring.pregnancy.child.parents, [offspring.id]);
}

function allSpecies() {
  const state = nursery();
  const [template] = state.entities;
  for (const type of ['nimble', ...Object.keys(ANIMALS)]) {
    const history = lifeHistory(type);
    const animal = {...template, type, age: 0, lifespan: history.lifespan};
    const newborn = traitStats(animal, state);
    const babyUntil = growthProfile(animal).nextStageAge;
    assert.ok(babyUntil >= 40 && babyUntil <= 150, `${type} has a substantial, playable infancy`);
    animal.age = history.maturity;
    const adult = traitStats(animal, state);
    assert.ok(newborn.maxHp < adult.maxHp * .7, type);
    assert.ok(newborn.speed < adult.speed * .8, type);
    if (adult.attack > 0) assert.ok(newborn.attack < adult.attack * .8, type);
    else assert.equal(newborn.attack, 0, type);
    assert.ok(history.maturity + history.gestation + history.recovery < history.lifespan * .88, `${type} has time to raise a brood, recover, and reproduce again`);
    let previousScale = 0, previousSpeed = 0;
    for (let percent = 0; percent <= 100; percent++) {
      animal.age = history.maturity * percent / 100;
      const current = growthProfile(animal), stats = traitStats(animal, state);
      assert.ok(current.scale >= previousScale && stats.speed >= previousSpeed, type);
      if (percent) assert.ok(current.scale - previousScale < .02, `${type} grows continuously`);
      previousScale = current.scale;
      previousSpeed = stats.speed;
    }
    const world = nursery();
    animal.age = animal.lifespan - dt * 1.5;
    animal.hp = adult.maxHp;
    animal.growthHpMax = animal.hp;
    animal.energy = adult.maxEnergy;
    world.entities = [animal];
    const startCount = world.stats.oldAge;
    step(world, dt);
    assert.equal(growthProfile(animal).stage, 'elder');
    assert.ok(animal.hp > 0, `${type} lives up to its individual lifespan`);
    step(world, dt);
    assert.equal(animal.causeOfDeath, 'old age');
    advance(world, 5.1);
    assert.equal(world.stats.oldAge, startCount + 1);
    assert.equal(populationLimits(world).livingEntities, 0);
    assert.equal(world.entities.length, 0, `${type} releases its population and rendering slots`);
  }
}

function predatorChoices() {
  for (const type of ['fox', 'hawk', 'owl', 'snake']) {
    const state = nursery(), [template] = state.entities;
    const rabbit = {...template, id: 101, type: 'rabbit', age: lifeHistory('rabbit').maturity, x: 990, y: 1000};
    const baby = {...rabbit, id: 102, age: 20, x: 1013};
    const predator = {...template, id: 103, type, age: lifeHistory(type).maturity, diet: ANIMALS[type].diet, x: 1000, y: 1000, aiTimer: 0};
    state.entities = [predator, rabbit, baby];
    state.world.shelters = [{x: 500, y: 500, r: 60}];
    for (const e of state.entities) {
      const stats = traitStats(e, state);
      e.hp = e.growthHpMax = stats.maxHp;
      e.energy = e === predator ? stats.maxEnergy * .45 : stats.maxEnergy;
    }
    const healthy = baby.hp;
    step(state, dt);
    assert.equal(predator.targetId, baby.id, `${type} prioritizes the exposed youngster even with the adult slightly closer`);
    if (type === 'fox' || type === 'snake') {
      assert.ok(baby.hp < healthy, `${type} actually injures its chosen prey`);
      close(rabbit.hp, traitStats(rabbit, state).maxHp);
    } else {
      assert.equal(predator.action, 'warning', `${type} telegraphs the swoop at the youngster`);
    }
  }
}

function fledging() {
  for (const type of ['hawk', 'owl', 'songbird', 'parrot']) {
    const state = nursery(), [bird] = state.entities;
    const hunter = type === 'hawk' || type === 'owl';
    Object.assign(bird, {type, age: 10, diet: ANIMALS[type].diet, x: 1500, y: 1500, aiTimer: 0});
    state.entities = [bird];
    state.world.shelters = [{x: 400, y: 400, r: 60}];
    const chick = {...bird, id: state.nextId++, type: 'songbird', diet: ANIMALS.songbird.diet, age: 0, x: 1540};
    if (hunter) {
      const flying = {...chick, age: lifeHistory('songbird').maturity};
      assert.equal(huntingStatus(state, bird, flying).ok, false);
      assert.ok(huntingStatus(state, bird, chick).ok);
      state.entities.push(chick);
    }
    function act(age) {
      bird.age = age;
      const stats = traitStats(bird, state);
      bird.hp = bird.growthHpMax = stats.maxHp;
      bird.energy = stats.maxEnergy * (hunter ? .5 : 1);
      bird.aiTimer = 0;
      step(state, dt);
      return bird.action;
    }
    assert.equal(act(10), hunter ? 'chasing' : 'roaming', `${type} chicks stay on the ground`);
    assert.equal(act(lifeHistory(type).maturity), hunter ? 'warning' : 'flying', `${type} develops aerial behavior`);
  }
}

function finiteAnimalFood() {
  const state = nursery();
  const [baby] = state.entities;
  const [patch] = state.world.bushes;
  state.entities = [baby];
  Object.assign(baby, {diet:'carnivore', age:20, auto:true, x:patch.x, y:patch.y});
  const stats = traitStats(baby, state);
  baby.hp = baby.growthHpMax = stats.maxHp;
  baby.energy = stats.maxEnergy * .25;
  for (const bush of state.world.bushes) bush.soilPrey = 0;
  patch.soilPrey = 1.25;
  const beforeEnergy = baby.energy, beforePlant = patch.food, beforeStock = patch.soilPrey;
  step(state, dt);
  assert.equal(baby.action, 'eating soil invertebrates');
  assert.equal(state.stats.meals, 1);
  assert.ok(baby.energy > beforeEnergy + 5, 'A young carnivore gains nutrition from a catch within reach');
  assert.ok(patch.soilPrey < beforeStock - .99 && patch.soilPrey >= beforeStock - 1, 'One meal consumes one soil animal apart from growth during that tick');
  assert.ok(patch.food > beforePlant - .05, 'A carnivore catching soil animals does not eat a serving of the plant');

  const loaded = snapshot(state);
  const savedPatch = loaded.world.bushes[0];
  close(savedPatch.soilPrey, patch.soilPrey);
  advance(loaded, 3.5);
  assert.equal(loaded.stats.meals, 1, 'A fractional remainder cannot produce another whole animal');
  assert.ok(savedPatch.soilPrey > patch.soilPrey && savedPatch.soilPrey < 1, 'The available food recovers gradually');
  savedPatch.soilPrey = 0;
  close(snapshot(loaded).world.bushes[0].soilPrey, 0);
  const old = copy(loaded);
  for (const bush of old.world.bushes) delete bush.soilPrey;
  const migrated = validateState(old);
  assert.ok(migrated.world.bushes.every(b => Number.isFinite(b.soilPrey) && b.soilPrey >= 0));
  assert.deepEqual(snapshot(migrated).world.bushes.map(b => b.soilPrey), migrated.world.bushes.map(b => b.soilPrey));
}

function previousSaves() {
  const source = nursery();
  const [a,b] = source.entities;
  const unborn = queueBreeding(source, 'sexual', a, b);
  advance(source, 2);
  const remaining = a.pregnancy.remaining;
  const cases = [[1,'newborn'], [6,'juvenile'], [14,'adolescent'], [32,'adult'], [850,'elder']];
  const children = cases.map(([age]) => ({...copy(b), id:source.nextId++, age, lifespan:900, pregnancy:null, parents:[a.id,b.id], generation:2}));
  const wildCases = [
    ['bee', 8, 'larva'], ['bee', 10, 'pupa'], ['bee', 14, 'adult-form'],
    ['grasshopper', 11, 'nymph'], ['grasshopper', 14, 'adult-form'],
    ['frog', 10.5, 'tadpole'], ['frog', 12, 'adult-form'],
  ];
  const wild = wildCases.map(([type, age]) => ({...copy(b), id:source.nextId++, type, age, lifespan:type === 'bee' ? 205 : type === 'grasshopper' ? 210 : 660, pregnancy:null}));
  source.entities.push(...children, ...wild);
  source.breedingQueue = [{id:1, mode:'sexual', parentAId:b.id, parentBId:children[0].id, createdAt:source.time}];
  children[0].sex = 'F';
  source.nextBreedingRequestId = 2;
  a.age = b.age = 40;
  a.lifespan = b.lifespan = 900;
  // Legacy saves carried displayed age in seconds on the original 18-second maturity clock.
  delete source.lifeClockVersion;
  for (const version of [1,2]) {
    const old = copy(source);
    old.version = version;
    if (version === 1) for (const key of ['season','wildlife','evolution']) delete old[key];
    const restored = validateState(old);
    const loaded = restored.entities.find(e => e.id === a.id);
    assert.equal(growthProfile(loaded).stage, 'adult');
    assert.equal(loaded.pregnancy.child.id, unborn.id);
    assert.equal(loaded.pregnancy.child.age, 0);
    close(loaded.pregnancy.remaining, remaining);
    assert.deepEqual(restored.breedingQueue, source.breedingQueue);
    for (const [index, item] of children.entries()) {
      const after = restored.entities.find(e => e.id === item.id);
      assert.equal(growthProfile(after).stage, cases[index][1], `v${version} preserves the original stage at ${item.age}s`);
      assert.deepEqual(after.parents, item.parents);
    }
    for (const [index, item] of wild.entries()) {
      const after = restored.entities.find(e => e.id === item.id);
      assert.equal(growthProfile(after).development, wildCases[index][2], `v${version} preserves the saved form of a ${item.type}`);
    }
    const twice = snapshot(restored);
    assert.deepEqual(twice.entities.map(e => e.age), restored.entities.map(e => e.age), 'Saving again cannot advance a migrated colony');
  }
}

const oldRandom = Math.random;
let seed = 0x5127ad;
Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
try {
  actualChildhood();
  allSpecies();
  predatorChoices();
  fledging();
  previousSaves();
  finiteAnimalFood();
  console.log('Lifecycle checks passed for five minutes of active growth, pause/save, every species, young prey, old age, queued maturity, finite animal food, and v1/v2 stage migration.');
} finally {
  Math.random = oldRandom;
}
