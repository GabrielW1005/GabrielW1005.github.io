import assert from 'node:assert/strict';
import {slides as mendel} from '../lessons/mendel.js';
import {slides as inheritance} from '../lessons/inheritance.js';
import {slides as dna} from '../lessons/dna.js';
const slides=[...mendel,...inheritance,...dna];
assert.deepEqual([mendel.length,inheritance.length,dna.length],[9,12,13]);
assert.equal(new Set(slides.map(s=>s.id)).size,34);
for(const slide of slides){
 assert(slide.title&&slide.subtitle&&slide.pages&&slide.section&&slide.notes&&slide.review);
 assert(Array.isArray(slide.terms)&&slide.terms.length);
 assert.equal(typeof slide.render,'function');
 assert(slide.lesson>=1&&slide.lesson<=3);
}
console.log('34 lesson screens plus chapter introduction and summary; metadata and identifiers: PASS');
