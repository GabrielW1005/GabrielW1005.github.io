import assert from 'node:assert/strict';
import {slides,peaCross} from '../lessons/mendel.js';

assert.equal(slides.length,9);
assert.equal(new Set(slides.map(s=>s.id)).size,9);
for(const slide of slides){
 assert.equal(slide.lesson,1);assert(slide.title&&slide.subtitle&&slide.pages&&slide.notes&&slide.review);assert(slide.terms.length);
}
for(const a of ['PP','Pp','pp'])for(const b of ['PP','Pp','pp']){
 const cross=peaCross(a,b);assert.equal(cross.cells.length,4);assert.equal(cross.purple+cross.white,4);
 assert.equal(Object.values(cross.counts).reduce((a,b)=>a+b,0),4);
 assert.deepEqual(cross.counts,peaCross(b,a).counts);
}
assert.deepEqual(peaCross('PP','pp').counts,{PP:0,Pp:4,pp:0});
assert.deepEqual(peaCross('Pp','Pp').counts,{PP:1,Pp:2,pp:1});
assert.equal(peaCross('pp','pp').white,4);
assert.throws(()=>peaCross('P','pp'));

class Root{
 constructor(){this.html='';this.nodes=new Map();}
 set innerHTML(value){this.html=value;this.nodes=new Map();}
 get innerHTML(){return this.html;}
 querySelector(selector){const m=selector.match(/^\[data-m1="([^"]+)"\]$/);if(!m||!this.html.includes(`data-m1="${m[1]}"`))return null;if(!this.nodes.has(m[1]))this.nodes.set(m[1],{events:{},addEventListener(type,fn){this.events[type]=fn;}});return this.nodes.get(m[1]);}
 click(id){const node=this.querySelector(`[data-m1="${id}"]`);assert(node?.events.click,`Missing action ${id}`);node.events.click();}
}
const root=new Root();const api={step:0,setStep(){},toast(){}};
const render=id=>slides.find(s=>s.id===id).render(root,api);
render('mendel-heredity');root.click('reveal');assert(root.html.includes('Offspring'));
render('mendel-method');for(const id of ['many','control','traits'])root.click(id);
render('mendel-pollination');root.click('move');assert(root.html.includes('m1-pollen-cross'));root.click('self');root.click('move');assert(root.html.includes('m1-pollen-self'));assert(root.html.includes('inside the ovary'));
render('mendel-true-breeding');root.click('white');assert(root.html.includes('pp'));root.click('purple');assert(root.html.includes('PP'));
render('mendel-first-generation');root.click('reveal');assert(root.html.includes('PP × pp gives Pp'));
render('mendel-second-generation');root.click('reveal');assert(root.html.includes('75% purple and 25% white'));assert(root.html.includes('not guaranteed'));
render('mendel-dominance');root.click('pp');assert(root.html.includes('White flowers'));root.click('Pp');assert(root.html.includes('Purple flowers'));
render('mendel-data');root.click('ratio');assert(root.html.includes('3.15'));assert(root.html.includes('705'));
render('mendel-explain');root.click('factors');root.click('explain');assert(root.html.includes('retained rather than permanently blended'));
console.log('Mendel: nine teaching slides, all monohybrid models, and all interaction paths pass.');
