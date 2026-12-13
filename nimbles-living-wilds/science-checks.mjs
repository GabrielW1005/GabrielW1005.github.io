import assert from 'node:assert/strict';
import {SCIENCE_CHAPTERS,SCIENCE_TERMS,scienceChapter,speciesScience,contextualScience} from './science-content.js';
import {SCIENCE_DIAGRAM_IDS,drawScienceDiagram} from './science-art.js';
import {ANIMALS} from './data.js';
const expected=['13.pdf','21.pdf','25.pdf','30.pdf','32.pdf','38.pdf','39.pdf','53.pdf','61.pdf','62 (1).pdf','64.pdf','66.pdf','68.pdf','69 (1).pdf','69 (2).pdf','7.pdf','72.pdf','82.pdf','89.pdf'];
assert.equal(SCIENCE_CHAPTERS.length,19);
assert.equal(new Set(SCIENCE_CHAPTERS.map(c=>c.id)).size,19);
assert.deepEqual(SCIENCE_CHAPTERS.map(c=>c.source.file).sort(),expected.sort());
assert.deepEqual(SCIENCE_CHAPTERS.map(c=>c.id).sort(),[...SCIENCE_DIAGRAM_IDS].sort());
assert.equal(SCIENCE_TERMS.length,292);
assert.equal(new Set(SCIENCE_TERMS.map(c=>c.id)).size,SCIENCE_TERMS.length);
for(const c of SCIENCE_CHAPTERS){assert(c.title&&c.intro&&c.modelNote);assert(c.concepts.length>=10);assert(c.diagram.phases.length>=4);assert(c.observations.length>=2);for(const t of c.concepts)assert(t.term&&t.definition&&t.definition.length>=20);}
for(const t of ['Population','Species','Habitat','Ecosystem','Food chain','Food web','Producer','Consumer','Decomposer','Predation','Competition','Carrying capacity','Pollination','Metabolism','Sexual selection'])assert(SCIENCE_TERMS.some(x=>x.term.toLowerCase()===t.toLowerCase()),t);
for(const type of ['nimble',...Object.keys(ANIMALS)]){const s=speciesScience(type);assert(s.classification&&s.development&&s.note);for(const id of s.chapterIds)assert(SCIENCE_CHAPTERS.some(c=>c.id===id));}
assert.match(speciesScience('rabbit').classification,/mammal/);
assert.match(speciesScience('bee').gasExchange,/tracheal/);
assert.match(speciesScience('croc').circulation,/four/);
assert.match(speciesScience('frog').development,/tadpole/);
assert.match(speciesScience('nimble').classification,/Fictional/);
const sample={type:'nimble',age:12,energy:20,hydration:20,pregnancy:{remaining:3},poisonTime:2,alarmTime:1,action:'fleeing'};
const before=JSON.stringify(sample),s={season:{index:3}};
assert(contextualScience(sample,s).length<=6);assert.equal(JSON.stringify(sample),before);
assert(contextualScience({...sample,action:'courting'},s).some(card=>card.term==='Sexual selection'));
let commands=0,depth=0,alpha=1;
const ctx=new Proxy({measureText:t=>({width:String(t).length*8})},{get(target,key){if(key in target)return target[key];return(...args)=>{commands++;for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),`${key}: nonfinite ${v}`);if(key==='save')depth++;if(key==='restore')assert(--depth>=0,'unbalanced canvas restore');if(key==='ellipse')assert(args[2]>0&&args[3]>0,'positive ellipse radii');};},set(target,key,value){if(key==='globalAlpha'){assert(Number.isFinite(value)&&value>=0&&value<=1);alpha=value;}target[key]=value;return true;}});
let phases=0;for(const chapter of SCIENCE_CHAPTERS)for(let phase=0;phase<chapter.diagram.phases.length;phase++){for(const reducedMotion of [false,true])for(const size of [[760,340],[380,170],[1140,510]]){drawScienceDiagram(ctx,chapter.id,{phase,time:10.25,width:size[0],height:size[1],reducedMotion});assert.equal(depth,0);phases++;}}
for(const args of [{phase:-100,time:NaN,width:NaN,height:-4},{phase:1e6,time:Infinity},{phase:'bad',time:0}]){drawScienceDiagram(ctx,'unknown-id',args);assert.equal(depth,0);}
assert.equal(scienceChapter('not-real').id,SCIENCE_CHAPTERS[0].id);
console.log(`Science checks passed: 19 uploaded lessons, ${SCIENCE_TERMS.length} definitions, ${phases} phase/size/motion renders, ${commands} finite Canvas operations.`);
