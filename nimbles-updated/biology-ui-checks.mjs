import assert from 'node:assert/strict';
import {mountBiology} from './biology-ui.js?v=20261209plumage';
import {SCIENCE_CHAPTERS,SCIENCE_TERMS} from './science-content.js?v=20261209plumage';

let commands=0;
const canvasContext=()=>new Proxy({globalAlpha:1,lineWidth:1},{get(target,key){if(key in target)return target[key];if(key==='measureText')return s=>({width:String(s).length*7});if(String(key).includes('Gradient'))return()=>({addColorStop(){}});return(...args)=>{commands++;for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg));};},set(target,key,value){if(key==='globalAlpha')assert(value>=0&&value<=1);target[key]=value;return true;}});
class Element{
 constructor(tag='div',attrs={},bounds={width:900,height:520}){this.tagName=tag.toUpperCase();this.attrs={...attrs};this.children=[];this.dataset={};this.bounds=bounds;this.disabled=false;this.textContent='';this.value=attrs.value||'';this.width=Number(attrs.width)||900;this.height=Number(attrs.height)||390;this.classes=new Set();this.classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k)};for(const[k,v]of Object.entries(attrs)){if(k==='id')this.id=v;if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=v;}}
 set innerHTML(value){this._html=value;this.children=[];for(const match of value.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/gi)){const attrs={};for(const a of match[2].matchAll(/(?:^|\s)([a-zA-Z][\w-]*)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??'';this.children.push(new Element(match[1],attrs,this.bounds));}}
 get innerHTML(){return this._html||'';}
 matches(s){if(s.startsWith('#'))return this.id===s.slice(1);const m=s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);return !!m&&Object.hasOwn(this.attrs,m[1])&&(m[2]===undefined||m[2]===this.attrs[m[1]]);}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}querySelector(s){return this.querySelectorAll(s)[0]||null;}
 setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k]??null;}getBoundingClientRect(){return this.bounds;}getContext(){return this.ctx??=canvasContext();}click(){if(!this.disabled)this.onclick?.({target:this});}focus(){}
}
globalThis.ResizeObserver=class{observe(){}disconnect(){}};
function mounted(chapter,bounds,entity=null){const root=new Element('div',{},bounds),chosen=[];const ui=mountBiology(root,{chapterId:chapter.id,entity,state:{season:{index:3}},onChapter:id=>chosen.push(id)});return{root,ui,chosen,q:id=>{const e=root.querySelector('#'+id);assert(e,id);return e;},tab:id=>{const e=root.querySelector(`[data-biology-tab="${id}"]`);assert(e,id);e.click();}};}
let pages=0;
for(const bounds of [{width:900,height:520},{width:360,height:520},{width:900,height:360}]){
 for(const chapter of SCIENCE_CHAPTERS){const{root,ui,q,tab}=mounted(chapter,bounds);assert.equal(root.querySelectorAll('select').length,0,'No scrolling native chapter picker');assert.equal(q('biologyChapter').attrs.type,'hidden');
  ui.draw(100);assert(q('biologyBack').disabled);for(let i=1;i<chapter.diagram.phases.length;i++){q('biologyNext').click();ui.draw(100+i);assert.match(q('biologyPageStatus').textContent,new RegExp('Step '+(i+1)+' of'));}assert(q('biologyNext').disabled);
  q('biologyBack').click();ui.draw(200);assert(!q('biologyNext').disabled);
  tab('terms');let shown=[];do{const html=q('biologyCards').innerHTML;shown.push(...html.matchAll(/<h3>(.*?)<\/h3>/g));assert((html.match(/<article/g)||[]).length<=((bounds.width<640||bounds.height<390)?1:2));pages++;if(q('biologyNext').disabled)break;q('biologyNext').click();}while(true);assert.equal(shown.length,chapter.concepts.length,'Every chapter term remains reachable');
  tab('notes');let notes=0;do{notes+=(q('biologyCards').innerHTML.match(/<article/g)||[]).length;if(q('biologyNext').disabled)break;q('biologyNext').click();}while(true);assert.equal(notes,chapter.observations.length+4,'Overview, diagram caption, observations, model note and attribution retained');
  ui.dispose();assert(!root.classes.has('biology-panel-body'));
 }
 const{root,ui,q,tab,chosen}=mounted(SCIENCE_CHAPTERS[0],bounds,{type:'rabbit',id:8,age:8,energy:20,hydration:20});
 q('biologyChooseChapter').click();let chapters=[];do{const buttons=root.querySelectorAll('[data-biology-chapter]');assert(buttons.length<=((bounds.width<640||bounds.height<390)?2:4));for(const b of buttons){chapters.push(b.dataset.biologyChapter);b.click();}if(q('biologyNext').disabled)break;q('biologyNext').click();}while(true);assert.deepEqual(chapters,SCIENCE_CHAPTERS.map(c=>c.id));assert.deepEqual(chosen,chapters);
 tab('animal');let animalText='';do{animalText+=q('biologyCards').innerHTML;if(q('biologyNext').disabled)break;q('biologyNext').click();}while(true);assert.match(animalText,/Gas exchange/);assert.match(animalText,/mammal/);assert.match(animalText,/Growth and development/);
 tab('glossary');let all=0;do{all+=(q('biologySearchResults').innerHTML.match(/<article/g)||[]).length;if(q('biologyNext').disabled)break;q('biologyNext').click();}while(true);assert.equal(all,SCIENCE_TERMS.length,'All glossary definitions remain reachable');
 const input=q('biologySearch');input.value='homeostasis';input.oninput({target:input});assert.equal(q('biologySearch'),input,'Search never rebuilds its focused input');assert.match(q('biologySearchResults').innerHTML,/Homeostasis/);assert(q('biologyBack').disabled);
 input.value='zzzz-unknown-term';input.oninput({target:input});assert.match(q('biologySearchResults').innerHTML,/No matching terms/);assert(q('biologyNext').disabled);
 tab('diagram');q('biologyPlay').click();ui.draw(1000);ui.draw(5000);assert.match(q('biologyPageStatus').textContent,/Step 2 of/);tab('terms');const before=commands;ui.draw(8000);assert.equal(commands,before,'No hidden diagram redraws');ui.dispose();
}
console.log(`PASS: 19 chapters, ${SCIENCE_TERMS.length} searchable terms, all diagram phases, ${pages} chapter-term pages across desktop/narrow/short fixtures; no visible native scrolling selector; bounded cards, stable search focus and hidden animation suspension.`);
