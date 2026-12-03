import assert from 'node:assert/strict';
import {slides,complementDNA,transcribeTemplate,translateRNA} from '../lessons/dna.js';

assert.equal(slides.length,13,'Lesson 3 has 13 teaching screens');
assert.equal(new Set(slides.map(s=>s.id)).size,13,'Slide IDs are unique');
for(const seq of ['ATCG','TACGAACCTACT','AAAA','GGCC','']){
 assert.equal(complementDNA(complementDNA(seq)),seq,'DNA pairing is reversible');
}
assert.equal(complementDNA('TACGAACCTACT'),'ATGCTTGGATGA');
assert.equal(transcribeTemplate('TACGAACCTACT'),'AUGCUUGGAUGA');
assert.deepEqual(translateRNA('AUGCUUGGAUGAAAA'),['Met','Leu','Gly','Stop'],'Stop ends the chain and adds no later amino acids');
assert.deepEqual(translateRNA('CUU'),translateRNA('CUC'),'Synonymous Leu codons match');
assert.deepEqual(translateRNA('UUU'),['Phe']);
assert.throws(()=>complementDNA('ATX'));
assert.throws(()=>transcribeTemplate('AUG'));
assert.throws(()=>translateRNA('ATG'));
for(const a of 'AUCG')for(const b of 'AUCG')for(const c of 'AUCG'){
 const result=translateRNA(a+b+c);
 assert.equal(result.length,1);
 assert.equal(typeof result[0],'string');
 assert(result[0].length>0,'All 64 RNA codons have a defined meaning');
}

class Node {
 constructor(){this.nodes=new Map();this.events={};this.html='';}
 set innerHTML(value){this.html=value;this.nodes=new Map();}
 get innerHTML(){return this.html;}
 querySelector(selector){if(!this.nodes.has(selector))this.nodes.set(selector,new Node());return this.nodes.get(selector);}
 addEventListener(event,handler){this.events[event]=handler;}
}
const call=(root,id)=>{
 const control=root.querySelector('[data-d3="'+id+'"]');
 assert.equal(typeof control.events.click,'function','Bound control '+id);
 control.events.click();
};
let interactions=0;
for(const slide of slides){
 const root=new Node();
 slide.render(root,{step:0,setStep(){},toast(){}});
 assert(root.html.includes('d3-grid'),'Slide uses the bounded stage');
 assert(slide.lesson===3&&slide.pages&&slide.review&&slide.notes&&slide.terms.length,'Curriculum metadata is complete');
 const controls=[...root.html.matchAll(/data-d3="([^"]+)"/g)].map(x=>x[1]);
 for(const id of controls){call(root,id);interactions++;}
}
// A wrong choice must not become a normal-looking DNA pair.
{
 const root=new Node(),messages=[];
 slides.find(s=>s.id==='dna-base-pairs').render(root,{toast:text=>messages.push(text)});
 const original=root.html;
 call(root,'baseA'); // Top strand starts A, so the partner must be T.
 assert.equal(root.html,original,'Wrong A-A pairing does not persist');
 assert.equal(messages.at(-1),'A pairs with T in DNA.');
 call(root,'baseT');
 assert.notEqual(root.html,original,'Correct A-T pairing updates the model');
 assert(root.html.includes('y="248" font-size="30" text-anchor="middle">T</text>'),'Correct complementary base is visible');
}
// Transcription must keep DNA in the nucleus while the mRNA leaves.
{
 const root=new Node();
 slides.find(s=>s.id==='dna-transcription').render(root,{toast(){}});
 for(let i=0;i<5;i++)call(root,'next');
 assert(root.html.includes('DNA stays here'));
 assert(root.html.includes('Cytoplasm'));
 assert(root.html.includes('AUG CUU GGA UGA'));
}
// Translation releases a three-amino-acid chain at Stop.
{
 const root=new Node();
 slides.find(s=>s.id==='dna-translation').render(root,{toast(){}});
 for(let i=0;i<4;i++)call(root,'next');
 assert(root.html.includes('Stop: release the chain'));
 assert(root.html.includes('no amino acid is added for Stop'));
}
console.log('Lesson 3: 13 slides, '+interactions+' initial control paths, all codons, mismatch rejection, transcription transport, and stop handling: PASS');
