import assert from 'node:assert/strict';
import {slides,crossGenotypes} from '../lessons/inheritance.js';

// Exercise the exported slide controllers without a browser dependency.
// The browser layout checks are performed separately at the app level.
class Element {
  constructor(){
    this.html='';this.nodes=new Map();this.events={};this.dataset={};this.value='';this.attributes={};
    this.classes=new Set();this.classList={toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)};
  }
  set innerHTML(value){this.html=value;this.nodes.clear();}
  get innerHTML(){return this.html;}
  querySelector(selector){
    if(!this.nodes.has(selector)){
      const node=new Element();
      for(const match of selector.matchAll(/\[data-([a-z-]+)="([^"]*)"\]/g)){
        node.dataset[match[1].replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase())]=match[2];
      }
      this.nodes.set(selector,node);
    }
    return this.nodes.get(selector);
  }
  querySelectorAll(selector){
    const attribute=selector.slice(1,-1),found=[];
    for(const match of this.html.matchAll(new RegExp(attribute+'="([^"]*)"','g'))){
      const node=this.querySelector(`[${attribute}="${match[1]}"]`);
      node.dataset[attribute.slice(5).replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase())]=match[1];
      found.push(node);
    }
    return found;
  }
  addEventListener(type,handler){this.events[type]=handler;}
  setAttribute(name,value){this.attributes[name]=value;}
  click(){assert(this.events.click,'Expected a connected click handler');this.events.click();}
  change(value){this.value=value;assert(this.events.change,'Expected a connected change handler');this.events.change();}
}

assert.equal(slides.length,12);
assert.equal(new Set(slides.map(slide=>slide.id)).size,12);
for(const slide of slides){
  assert.equal(slide.lesson,2);
  assert.equal(slide.section,'Understanding Inheritance');
  assert(slide.title&&slide.subtitle&&slide.pages&&slide.review&&slide.notes);
  assert(Array.isArray(slide.terms)&&slide.terms.length>0);
  assert.equal(typeof slide.render,'function');
}

for(const parentA of ['RR','Rr','rr'])for(const parentB of ['RR','Rr','rr']){
  const model=crossGenotypes(parentA,parentB);
  assert.equal(model.cells.length,4);
  assert.equal(Object.values(model.counts).reduce((a,b)=>a+b,0),4);
  assert(model.cells.every(genotype=>['RR','Rr','rr'].includes(genotype)));
  assert.deepEqual(model.counts,crossGenotypes(parentB,parentA).counts);
}
assert.deepEqual(crossGenotypes('Rr','Rr').cells,['RR','Rr','Rr','rr']);
assert.deepEqual(crossGenotypes('AO','BO').cells,['AB','BO','AO','OO']);
assert.deepEqual(crossGenotypes('OO','AO').cells,['AO','AO','OO','OO']);
assert.deepEqual(crossGenotypes(['A','A'],['O','O']).cells,['AO','AO','AO','AO']);
assert.throws(()=>crossGenotypes('R','Rr'));

const root=new Element(),api={step:0,setStep(){},toast(){}};
const show=id=>slides.find(slide=>slide.id===id).render(root,api);
const click=id=>root.querySelector(`[data-inh2="${id}"]`).click();
for(const slide of slides){
  slide.render(root,api);
  assert(root.innerHTML.includes('class="inh2"'));
  assert(root.innerHTML.includes('<svg'));
}

show('l2-genes-alleles');click('reveal');assert(root.innerHTML.includes('One allele from each parent.'));
show('l2-genotype-phenotype');click('rr');assert(root.innerHTML.includes('Wrinkled seed'));click('RR');assert(root.innerHTML.includes('Two matching alleles'));click('Rr');assert(root.innerHTML.includes('Two different alleles'));
show('l2-gametes');click('split');assert(root.innerHTML.includes('A heterozygous Rr parent can contribute'));
show('l2-punnett');for(let step=0;step<5;step++)click('step');assert(root.innerHTML.includes('1 YY : 2 Yy : 1 yy'));assert(root.innerHTML.includes('3 yellow : 1 green'));click('step');assert(root.innerHTML.includes('Place the parent alleles'));
show('l2-probability');for(const n of [4,20,100]){click(String(n));assert(root.innerHTML.includes(`OBSERVED IN ${n} OFFSPRING`));assert(root.innerHTML.includes('Actual groups can differ.'));}
show('l2-pedigree');click('reveal');assert(root.innerHTML.includes('Mother: Aa'));assert(root.innerHTML.includes('The aa child received <b>a</b> from each parent.'));
show('l2-incomplete');click('reveal');assert(root.innerHTML.includes('R and W alleles remain distinct'));
show('l2-codominance');click('both');assert(root.innerHTML.includes('Roan coat: red hairs + white hairs'));
show('l2-abo');click('reveal');assert(root.innerHTML.includes('AB, B, A, O'));
root.querySelector('[data-blood-parent="a"]').change('OO');
root.querySelector('[data-blood-parent="b"]').change('AO');
click('reveal');assert(root.innerHTML.includes('Possible blood types: <b>A, O</b>'));assert(root.innerHTML.includes('Iᴬi'));
root.querySelector('[data-blood-parent="b"]').change('AA');click('reveal');assert(root.innerHTML.includes('Possible blood types: <b>A</b>'));
show('l2-polygenic');click('multiple');assert(root.innerHTML.includes('ONE GENE: ABO'));click('polygenic');assert(root.innerHTML.includes('MULTIPLE GENES'));
show('l2-environment');click('flower');click('condition');assert(root.innerHTML.includes('Less aluminum available'));click('cat');click('condition');assert(root.innerHTML.includes('Warmer conditions: less dark pigment'));
show('l2-explain');click('reveal');assert(root.innerHTML.includes('R is dominant'));
root.querySelector('[data-inh2-view="idea"]').click();assert.equal(root.dataset.inh2View,'idea');
root.querySelector('[data-inh2-view="model"]').click();assert.equal(root.dataset.inh2View,'model');

console.log('Lesson 2: metadata, all genotype crosses, 12 renders, Punnett steps, probability, pedigree, ABO, environment, and narrow-view controls PASS');
