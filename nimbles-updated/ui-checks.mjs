import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url)).replace(/\/$/,'');
const {createState}=await import(pathToFileURL(root+'/sim.js'));
const mode=process.argv[2]||'fresh',ids=new Map(),missing=[],frames=[];
const contexts=()=>new Proxy({globalAlpha:1,lineWidth:1},{get(t,k){if(k in t)return t[k];if(k==='measureText')return s=>({width:String(s).length*7});if(String(k).includes('Gradient'))return()=>({addColorStop(){}});return()=>{};},set(t,k,v){t[k]=v;return true;}});
class Element{
 constructor(tag='div',attrs={}){this.tagName=tag.toUpperCase();this.attrs={...attrs};this.dataset={};this.children=[];this.listeners=new Map();this.style={};this.hidden=Object.hasOwn(attrs,'hidden');this.open=false;this.value='';this.textContent='';this.width=Number(attrs.width)||250;this.height=Number(attrs.height)||155;this.classList={toggle(){},add(){},remove(){}};for(const[k,v]of Object.entries(attrs)){if(k==='id'){this.id=v;ids.set(v,this);}if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;} }
 set innerHTML(html){this._html=html;for(const child of this.children)if(child.id&&ids.get(child.id)===child)ids.delete(child.id);this.children=[];for(const match of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/gi)){const attrs={};for(const a of match[2].matchAll(/(?:^|\s)([a-zA-Z][\w-]*)(?:="([^"]*)")?/g))attrs[a[1]]=a[2]??'';const child=new Element(match[1],attrs);child.parentNode=this;this.children.push(child);} }
 get innerHTML(){return this._html||'';}
 matches(selector){if(selector.startsWith('#'))return this.id===selector.slice(1);const m=selector.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);return !!m&&Object.hasOwn(this.attrs,m[1])&&(m[2]===undefined||m[2]===this.attrs[m[1]]);}
 querySelectorAll(s){const out=[];const walk=e=>{for(const c of e.children){if(c.matches(s))out.push(c);walk(c);}};walk(this);return out;}querySelector(s){return this.querySelectorAll(s)[0]||null;}
 closest(s){return this.matches(s)?this:this.parentNode?.closest(s)||null;}
 addEventListener(n,f){if(!this.listeners.has(n))this.listeners.set(n,new Set());this.listeners.get(n).add(f);}removeEventListener(n,f){this.listeners.get(n)?.delete(f);}
 dispatch(n,event={target:this}){for(const f of this.listeners.get(n)||[])f(event);this.parentNode?.dispatch(n,event);}
 click(){if(this.disabled)return;this.onclick?.({target:this});this.dispatch('click');}focus(){document.activeElement=this;}showModal(){this.open=true;}close(){this.open=false;}setAttribute(k,v){this.attrs[k]=String(v);}removeAttribute(k){delete this.attrs[k];}getAttribute(k){return this.attrs[k]??null;}append(child){child.parentNode=this;this.children.push(child);}replaceChildren(){this.children=[];}remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);}hasAttribute(k){return Object.hasOwn(this.attrs,k);}get firstChild(){return this.children[0];}getBoundingClientRect(){return {width:this.id==='world'?1280:this.width,height:this.id==='world'?720:this.height,left:0,top:0};}getContext(){return this.ctx??=contexts();}setPointerCapture(){}select(){}
}
const doc=new Element('body');doc.innerHTML=fs.readFileSync(root+'/index.html','utf8');const store=new Map(),saved=createState();saved.autoBreed=false;
if(mode==='pending')saved.evolution.choicesPending=true;
if(mode==='dead')for(const e of saved.entities)if(e.type==='nimble')e.hp=0;
if(mode!=='fresh')store.set('nimbles-updated-v2',JSON.stringify({app:'nimbles-updated',version:2,state:saved}));
globalThis.document={hidden:false,activeElement:doc,documentElement:doc,createElement:t=>new Element(t),getElementById:id=>{const e=ids.get(id);if(!e)missing.push(id);return e||null;},addEventListener(){}};
globalThis.window={devicePixelRatio:1,addEventListener(){}};globalThis.ResizeObserver=class{observe(){}disconnect(){}};globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};globalThis.location={hash:'',origin:'https://example.com',pathname:'/nimbles-updated/',search:''};globalThis.history={replaceState(){}};Object.defineProperty(globalThis,'navigator',{configurable:true,value:{deviceMemory:4,hardwareConcurrency:2,clipboard:{writeText:async()=>{}}}});globalThis.matchMedia=()=>({matches:false});globalThis.requestAnimationFrame=f=>frames.push(f);globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>{};
await import(pathToFileURL(root+'/main.js')+'?bootstrap='+mode);
const get=id=>{const x=ids.get(id);assert(x,'Expected DOM ID '+id);return x;},act=(container,name,attr)=>{const x=get(container).querySelector(`[${attr}="${name}"]`);assert(x,name+' is present');x.click();};
assert(get('welcomeDialog').open,'Every startup presents the title menu.');assert(!get('panelDialog').open,'Pending mutations/extinction do not interrupt the title.');assert(!get('setupDialog').open);const before=store.get('nimbles-updated-v2');
act('startMenuBody','science','data-start-menu-action');assert(get('panelDialog').open&&!get('welcomeDialog').open,'Biology opens from the title.');assert(get('biologyCanvas'),'Real diagram module is mounted.');const {SCIENCE_CHAPTERS}=await import(pathToFileURL(root+'/science-content.js'));for(const chapter of SCIENCE_CHAPTERS){const select=get('biologyChapter');select.value=chapter.id;select.onchange({target:select});assert.equal(get('biologyCanvas').attrs['aria-label'].startsWith(chapter.diagram.title),true);for(let i=1;i<chapter.diagram.phases.length;i++){get('biologyNext').click();assert.match(get('biologyCanvas').attrs['aria-label'],new RegExp(chapter.diagram.phases[i]));}}get('biologyGlossaryToggle').click();const search=get('biologySearch');search.value='meiosis';search.oninput({target:search});assert.match(get('biologySearchResults').innerHTML,/meiosis/i);get('closePanel').click();assert(get('welcomeDialog').open&&!get('panelDialog').open,'Closing biology returns to the title.');assert.equal(store.get('nimbles-updated-v2'),before,'Reading biology preserves progress.');
act('startMenuBody','new','data-start-menu-action');assert(get('setupDialog').open&&!get('welcomeDialog').open);act('setupBody','cancel','data-setup-action');assert(get('welcomeDialog').open&&!get('setupDialog').open);assert.equal(store.get('nimbles-updated-v2'),before,'Setup/cancel preserves prior progress.');
if(mode==='fresh'){assert.equal(get('startMenuBody').querySelector('[data-start-menu-action="continue"]'),null);act('startMenuBody','new','data-start-menu-action');for(let i=0;i<20&&get('setupBody').querySelector('[data-setup-action="start"]').hidden;i++)act('setupBody','next','data-setup-action');act('setupBody','start','data-setup-action');assert(!get('welcomeDialog').open&&!get('setupDialog').open);assert(store.has('nimbles-updated-v2'),'Beginning creates first save.');}
if(mode==='pending'){act('startMenuBody','continue','data-start-menu-action');assert(!get('welcomeDialog').open);assert(get('panelDialog').open,'Pending mutation appears after Continue.');assert.match(get('panelTitle').textContent,/evolution|mutation|possibility/i);}
if(mode==='dead'){act('startMenuBody','continue','data-start-menu-action');assert(get('panelDialog').open);assert.match(get('panelTitle').textContent,/new beginning/i);}
if(mode==='saved'){const incoming=createState(10);incoming.evolution.choicesPending=false;const file={size:10000,text:async()=>JSON.stringify({app:'nimbles-updated',version:2,state:incoming})};await get('saveFile').onchange({target:{files:[file],value:'a.json'}});assert(!get('welcomeDialog').open&&!get('panelDialog').open);assert.equal(JSON.parse(store.get('nimbles-updated-v2')).state.level,10,'File load saves restored state even from title.');}
if (mode === 'fresh') {
 for (const [choice, firstRow] of [['sexualLab', 'Egg allele'], ['asexualLab', 'Parent DNA']]) {
  get('labBtn').click();
  get(choice).click();
  assert(get('breedDialog').open);
  assert.match(get('cellTraitRows').innerHTML, new RegExp(firstRow));
  assert.match(get('breedResult').textContent, /model/i);
  assert.equal(get('breedMutation').disabled || false, false);
  get('skipBreed').click();
  assert.match(get('cellTraitRows').innerHTML, /Offspring/);
  assert.equal(get('skipBreed').textContent, 'Return to habitat');
  if (choice === 'sexualLab') get('skipBreed').click();
  else {
   get('breedMutation').click();
   assert(get('panelDialog').open, 'Mutation options open directly from the lab result.');
   get('closePanel').click();
  }
  assert(!get('breedDialog').open);
 }
}
assert.equal(missing.length,0,'No unhandled missing DOM IDs: '+missing.join(','));
console.log('PASS actual module-graph bootstrap: '+mode+' title/setup/cancel/start/continue/file-load scenario.');
