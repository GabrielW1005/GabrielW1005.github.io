import assert from 'node:assert/strict';
import {TRAITS,HABITATS} from './data.js?v=20261209plumage';
import {mountSetup,randomFounderProfile,recommendedFounderProfile,STARTER_DIETS} from './onboarding.js?v=20261209plumage';
import {mountStartMenu} from './start-menu.js';

const budget=p=>Object.entries(p).reduce((sum,[key,n])=>sum+(key==='coat'?0:n),0);
let seed=20261203;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const variety=new Set(), colors=new Set();
for(let level=0;level<HABITATS.length;level++)for(const {id:diet} of STARTER_DIETS)for(let i=0;i<100;i++){
 const p=randomFounderProfile(level,diet,random);assert.deepEqual(Object.keys(p),TRAITS.map(t=>t.key));
 assert(Object.entries(p).every(([key,n])=>Number.isInteger(n)&&n>=0&&n<=(key==='coat'?8:2)));assert(budget(p)>=6&&budget(p)<=12);
 if(HABITATS[level].temp<10)assert(p.fur>=1);if(HABITATS[level].temp>29){assert(p.ears>=1);assert.equal(p.fur,0);}
 if(diet==='carnivore'){assert(p.claws>=1);assert(p.legs>=1);}if(diet==='herbivore'){assert.equal(p.claws,0);assert.equal(p.venom,0);}
 variety.add(JSON.stringify(p));colors.add(p.coat);
}
assert.equal(colors.size,9,'Random founders can express every available coat.');
assert(variety.size>1000,'Random founders have a broad set of starting profiles.');
for(const rng of [()=>0,()=>1,()=>NaN])assert(budget(randomFounderProfile(6,'carnivore',rng))<=12);

// Minimal event/attribute DOM: verifies delegated form behavior without a browser dependency.
class Element{
 constructor(attributes={}){this.attributes=attributes;this.dataset={};for(const [key,value] of Object.entries(attributes))if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=value;this.value='';this.textContent='';this.disabled=false;this._html='';this.classList={toggle(){}};}
 matches(selector){const match=selector.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);return !!match&&Object.hasOwn(this.attributes,match[1])&&(match[2]===undefined||this.attributes[match[1]]===match[2]);}
 closest(selector){return this.matches(selector)?this:null;}
 setAttribute(key,value){this.attributes[key]=String(value);}getAttribute(key){return this.attributes[key]??null;}
 set innerHTML(value){this._html=value;}get innerHTML(){return this._html;}
}
class Container extends Element{
 constructor(){super();this.nodes=[];this.listeners=new Map();}
 set innerHTML(value){this._html=value;this.nodes=[];for(const tag of value.matchAll(/<[a-z][a-z0-9]*\b([^>]*)>/gi)){const attrs={};for(const attr of tag[1].matchAll(/(?:^|\s)([a-zA-Z][\w-]*)(?:="([^"]*)")?/g))attrs[attr[1]]=attr[2]??'';this.nodes.push(new Element(attrs));}}
 get innerHTML(){return this._html;}
 querySelector(selector){return this.nodes.find(e=>e.matches(selector))||null;}
 querySelectorAll(selector){return this.nodes.filter(e=>e.matches(selector));}
 addEventListener(type,handler){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(handler);}
 removeEventListener(type,handler){this.listeners.get(type)?.delete(handler);}
 trigger(type,target){for(const handler of this.listeners.get(type)||[])handler({target});}
 click(action,attribute='data-setup-action'){const target=this.querySelector(`[${attribute}="${action}"]`);assert(target,action+' exists');this.trigger('click',target);}
 change(name,value,attribute='data-setup'){const target=this.querySelector(`[${attribute}="${name}"]`);assert(target);target.value=String(value);this.trigger('change',target);}
}

let started=[],canceled=0,portraits=0;
const setup=new Container(),cleanup=mountSetup(setup,{onStart:s=>started.push(s),onCancel:()=>canceled++,drawPortrait:()=>portraits++});
assert.equal(started.length,0,'Mounting setup cannot replace a saved game.');assert(portraits>=2);assert(setup.querySelector('[data-setup-action="random"]'));assert.equal(setup.querySelector('[data-setup-page="world"]').hidden,false);assert.equal(setup.querySelector('[data-setup-action="start"]').hidden,true);setup.click('start');assert.equal(started.length,0,'Begin cannot skip the review screen.');assert(setup.querySelector('[data-setup="map-options"]').innerHTML.includes('data-setup-map="0"'));setup.click('map-next');assert(setup.querySelector('[data-setup="map-options"]').innerHTML.includes('data-setup-map="4"'));setup.trigger('click',new Element({'data-setup-map':'6'}));assert.equal(setup.querySelector('[data-setup="map"]').value,'6');setup.click('next');assert.equal(setup.querySelector('[data-setup-page="conditions"]').hidden,false);setup.trigger('click',new Element({'data-setup-difficulty':'harsh'}));assert.equal(setup.querySelector('[data-setup="difficulty"]').value,'harsh');setup.trigger('click',new Element({'data-setup-diet':'carnivore'}));assert.equal(setup.querySelector('[data-setup="diet"]').value,'carnivore');setup.click('back');assert.equal(setup.querySelector('[data-setup-page="world"]').hidden,false);
setup.change('map','6');setup.change('diet','carnivore');setup.click('random');
assert.match(setup.querySelector('[data-setup="profile-status"]').textContent,/Random founders/);
const randomValues=Object.fromEntries(setup.querySelectorAll('[data-setup-trait]').map(e=>[e.dataset.setupTrait,Number(e.value)]));assert(budget(randomValues)<=12);assert(randomValues.fur>=1&&randomValues.claws>=1);
setup.change('map','7');assert.deepEqual(Object.fromEntries(setup.querySelectorAll('[data-setup-trait]').map(e=>[e.dataset.setupTrait,Number(e.value)])),randomValues,'Changing a map preserves an explicitly chosen random profile.');
setup.click('recommend');assert.deepEqual(Object.fromEntries(setup.querySelectorAll('[data-setup-trait]').map(e=>[e.dataset.setupTrait,Number(e.value)])),recommendedFounderProfile(7,'carnivore'));
for(const t of TRAITS)setup.change(t.key,2,'data-setup-trait');assert(setup.querySelector('[data-setup-action="start"]').disabled);setup.click('start');assert.equal(started.length,0,'An invalid custom budget cannot begin.');
setup.click('simple');setup.change('diet','herbivore');setup.change('horns',1,'data-setup-trait');setup.click('customize');assert.equal(setup.querySelector('[data-setup-page="founders"]').hidden,false);assert.equal(setup.querySelector('[data-setup-action="start"]').hidden,true);for(let i=0;i<30&&setup.querySelector('[data-setup-page="review"]').hidden;i++)setup.click('next');assert.equal(setup.querySelector('[data-setup-page="review"]').hidden,false);assert.equal(setup.querySelector('[data-setup-action="start"]').hidden,false);setup.click('start');assert.equal(started.length,1);assert.equal(started[0].diet,'herbivore');assert.equal(started[0].level,7);assert.equal(started[0].founderGenes.horns,1);setup.click('start');assert.equal(started.length,1,'A repeated begin click is guarded.');
cleanup();setup.click('random');assert.equal(started.length,1);
const cancelSetup=new Container(),stop=mountSetup(cancelSetup,{onStart:()=>{},onCancel:()=>canceled++});cancelSetup.click('cancel');assert.equal(canceled,1);stop();

globalThis.innerWidth=390;globalThis.innerHeight=620;const narrow=new Container();const stopNarrow=mountSetup(narrow,{onStart:()=>{}});assert.equal((narrow.querySelector('[data-setup="map-options"]').innerHTML.match(/data-setup-map=/g)||[]).length,2);assert.equal(narrow.querySelectorAll('[data-setup-page]').some(e=>e.dataset.setupPage.startsWith('traits-')),false);assert.equal(narrow.querySelectorAll('[data-setup-trait]').length,TRAITS.length);assert(narrow.querySelector('[data-setup="trait-picker"]'));stopNarrow();delete globalThis.innerWidth;delete globalThis.innerHeight;

const menu=new Container(),calls=[],founders=[Object.freeze({id:1,sex:'F'}),Object.freeze({id:2,sex:'M'})];
let menuPortraits=0;const closeMenu=mountStartMenu(menu,{hasSave:true,summary:'2 Nimbles in <Clover Meadow>',founders,drawPortrait:()=>menuPortraits++,onContinue:()=>calls.push('continue'),onNew:()=>calls.push('new'),onLoad:()=>calls.push('load'),onScience:()=>calls.push('science')});
assert.deepEqual(calls,[],'The title menu never starts or replaces a save by mounting.');assert(menu.innerHTML.includes('>New game</button>'));assert.equal(menuPortraits,2);assert(menu.innerHTML.includes('&lt;Clover Meadow&gt;'));assert(menu.querySelector('[data-start-menu-action="continue"]'));
for(const action of ['continue','new','load','science'])menu.click(action,'data-start-menu-action');assert.deepEqual(calls,['continue','new','load','science']);closeMenu();menu.click('continue','data-start-menu-action');assert.equal(calls.length,4,'Removed menu handlers cannot activate a stale menu.');
const freshMenu=new Container();mountStartMenu(freshMenu,{hasSave:false,onNew:()=>{}});assert.equal(freshMenu.querySelector('[data-start-menu-action="continue"]'),null);assert(freshMenu.querySelector('[data-start-menu-action="new"]'));
console.log('PASS: 3,900 bounded random profiles; paginated environment cards and condition controls; founder studio with every trait, review-only begin, retained edits, callbacks, cleanup, and explicit New game title button.');
