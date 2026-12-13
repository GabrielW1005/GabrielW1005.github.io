import assert from 'node:assert/strict';
import {STARTING_POINTS, COAT_PALETTE, applyFounderCoat, coatAppearance, coatMatch, displayStrength, backgroundName} from './appearance-genetics.js';
import {createState, lifeHistory, createChild, queueBreeding, courtshipAcceptance, step, validateState} from './sim.js';
import {detectionRange} from './ecology.js';
import {traitStats} from './evolution.js';

const copy = value => JSON.parse(JSON.stringify(value));
const reload = state => validateState(copy(state));
function fertilePair(state) {
  const parents = state.entities.filter(e => e.type === 'nimble');
  for (const e of parents) {
    e.age = lifeHistory('nimble').maturity + 1;
    e.hydration = 100;
    e.hp = e.growthHpMax = traitStats(e,state).maxHp;
    e.energy = traitStats(e,state).maxEnergy;
    e.cooldown = e.rejectionCooldown = 0;
    e.courtPartner = null;
  }
  state.mutation = false;
  return [parents.find(e=>e.sex==='F'), parents.find(e=>e.sex==='M')];
}

function paletteAndFamilies() {
  assert.equal(STARTING_POINTS,12);
  assert.equal(COAT_PALETTE.length,9);
  const state = createState(0, null, {founderGenes:{coat:8, display:2}});
  const [mother, father] = fertilePair(state);
  const colors = new Set();
  for (let index=0;index<COAT_PALETTE.length;index++) {
    const founded = createState(0, null, {founderGenes:{coat:index}});
    const n = founded.entities.filter(e=>e.type==='nimble');
    applyFounderCoat(mother,index);
    const color = coatAppearance(mother);
    for (const founder of n) assert.equal(coatAppearance(founder).name, color.name, 'Preview matches a committed founder.');
    colors.add(color.coat);
  }
  assert.equal(colors.size, COAT_PALETTE.length, 'Each coat gets its own color.');
  assert.equal(coatAppearance(mother).name,'Violet');
  // Parents carry two genuinely different alleles for both independent color loci.
  mother.pigments = [0,2]; father.pigments = [1,2];
  mother.genes.coat=[1,0]; father.genes.coat=[0,1];
  mother.genes.display=[1,1]; father.genes.display=[0,0];
  const combinations = new Set();
  for(let i=0;i<128;i++) {
    const child = createChild(state, 'sexual', mother, father);
    assert.ok(child);
    assert.ok(mother.pigments.includes(child.pigments[0]));
    assert.ok(father.pigments.includes(child.pigments[1]));
    assert.deepEqual(child.genes.display,[1,0]);
    combinations.add(child.pigments.join('/'));
    assert.equal(displayStrength(child),0,'The ornament is inherited before its adult expression.');
  }
  assert.equal(combinations.size,4);
  state.evolution.levels.asexual=1;
  const clone = createChild(state,'asexual',mother);
  assert.deepEqual(clone.pigments,mother.pigments);
  assert.notEqual(clone.pigments,mother.pigments);
  const unborn=queueBreeding(state,'sexual',mother,father);
  const restored=reload(state);
  const expectant=restored.entities.find(e=>e.id===mother.id);
  assert.equal(coatAppearance(expectant).name,coatAppearance(mother).name);
  assert.deepEqual(expectant.pigments,mother.pigments);
  assert.deepEqual(expectant.pregnancy.child.pigments,unborn.pigments);
  assert.deepEqual(expectant.pregnancy.child.genes.display,unborn.genes.display);
  for(const badAlleles of [[2],['1',2],[3,0],null]){
    const invalid=copy(restored);
    invalid.entities.find(e=>e.id===mother.id).pregnancy.child.pigments=badAlleles;
    assert.throws(()=>validateState(invalid));
  }
  const traveled = createState(3,restored);
  const traveler=traveled.entities.find(e=>e.id===mother.id);
  assert.deepEqual(traveler.pregnancy.child.pigments,unborn.pigments);
}

function oldColors(){
  for(const version of [1,2]) for(const [index,pair] of [[0,[0,0]],[1,[1,0]],[2,[1,1]]]){
    const raw=copy(createState());
    raw.version=version;
    const parents=fertilePair(raw);
    const unborn=queueBreeding(raw,'sexual',...parents);
    for(const e of [...raw.entities,unborn]){
      delete e.pigments;
      delete e.genes.display;
      if(e.inheritedGenes) delete e.inheritedGenes.display;
      e.genes.coat=[...pair];
    }
    const migrated=validateState(raw);
    for(const e of migrated.entities.filter(e=>e.type==='nimble')){
      assert.equal(coatAppearance(e).name,['Amber','Moss','Ice'][index]);
      assert.deepEqual(e.genes.display,[0,0]);
      if(e.pregnancy){
        assert.equal(e.pregnancy.child.id,unborn.id);
        assert.equal(coatAppearance(e.pregnancy.child).id,index);
        assert.deepEqual(e.pregnancy.child.genes.display,[0,0]);
      }
      const twice=reload(migrated).entities.find(n=>n.id===e.id);
      assert.equal(coatAppearance(twice).name,coatAppearance(e).name);
      assert.deepEqual(twice.pigments,e.pigments);
    }
  }
}

function visibilityAndSelection(){
  const meadow=createState(0);
  const [female,male]=fertilePair(meadow),fox={type:'fox',genes:{},x:male.x+220,y:male.y,age:300};
  for(const parent of [female,male]){
    parent.genes.camo=[0,0];parent.genes.display=[1,1];
    parent.vx=parent.vy=0;parent.action='resting';
    parent.x=1200;parent.y=1000;
  }
  meadow.world.ponds=[];meadow.world.shelters=[];
  const strength=displayStrength(male);
  assert.ok(strength>0);
  assert.equal(displayStrength(female),0);
  const young={...male,age:0};
  assert.equal(displayStrength(young),0);
  const lateAdolescent={...male,age:lifeHistory('nimble').maturity*.85};
  assert.ok(displayStrength(lateAdolescent)>0&&displayStrength(lateAdolescent)<strength,'Male ornaments develop gradually toward adulthood.');
  const plain=copy(male);plain.genes.display=[0,0];
  const green=copy(plain),white=copy(plain);
  applyFounderCoat(green,1);applyFounderCoat(white,2);
  const summer={...meadow,season:{index:1}},winter={...meadow,season:{index:3}};
  assert.ok(coatMatch(green,summer)>coatMatch(white,summer),'Green blends into summer meadow better than ice.');
  assert.ok(coatMatch(white,winter)>coatMatch(green,winter),'Snow changes which coat blends in.');
  assert.ok(detectionRange(fox,green,summer,330)<detectionRange(fox,white,summer,330),'Matching coat affects an actual detection distance even without the camouflage ability.');
  assert.ok(detectionRange(fox,green,winter,330)>detectionRange(fox,white,winter,330));
  assert.ok(detectionRange(fox,male,summer,330)>detectionRange(fox,plain,summer,330),'An expressed display makes the same coat easier to spot.');
  const snowyHighland={...summer,level:6};
  assert.ok(coatMatch(white,snowyHighland)>coatMatch(white,summer),'A different habitat changes spring and summer concealment.');
  const pondScene={...summer,world:{...summer.world,ponds:[{x:green.x,y:green.y,rx:80,ry:60}]}};
  assert.equal(backgroundName(green,pondScene),'pond water');
  assert.notEqual(coatMatch(green,pondScene),coatMatch(green,summer),'Entering a pond changes the color background within one habitat.');
  const contrastingChance=courtshipAcceptance(female,white,summer);
  assert.ok(contrastingChance>courtshipAcceptance(female,green,summer),'A contrasting coat also makes the courtship signal easier to see.');
  const quietChance=courtshipAcceptance(female,plain,meadow);
  const boldChance=courtshipAcceptance(female,male,meadow);
  assert.ok(quietChance>0&&boldChance<1&&boldChance>quietChance,'Good health and an ornament can help without guaranteeing a mate.');
}

function naturalCourtships() {
  const template = createState(0);
  fertilePair(template);
  for(const e of template.entities.filter(e=>e.type==='nimble')){
    e.auto=false;
    e.x=template.entities[0].x;
    e.y=template.entities[0].y;
  }
  const accepted=[];
  for(const display of [[0,0],[1,1]]){
    let count=0;
    for(let attempt=0;attempt<100;attempt++){
      const state=copy(template);
      const [female,male]=fertilePair(state);
      male.genes.display=[...display];
      female.courtPartner=male.id;
      male.courtPartner=female.id;
      male.courtTime=female.courtTime=1.99;
      state.stats.courtships=attempt;
      step(state,1/30);
      assert.equal(state.stats.courtships,attempt+1);
      assert.equal(Number(!!female.pregnancy)+state.stats.rejections,1);
      count+=Number(!!female.pregnancy);
    }
    accepted.push(count);
  }
  assert.ok(accepted[0]>0&&accepted[1]>accepted[0]&&accepted[1]<100, `Automatic conceptions in 100 eligible encounters: subtle ${accepted[0]}, showy ${accepted[1]}`);
}

let seed=77053;
const previousRandom=Math.random;
try {
  Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  paletteAndFamilies();oldColors();visibilityAndSelection();naturalCourtships();
  console.log('PASS: nine founder coats, mixed inheritance, budding, pregnancy/travel saves, legacy pigments, sex and age expression, seasonal predation, and mate acceptance.');
} finally {Math.random=previousRandom;}
