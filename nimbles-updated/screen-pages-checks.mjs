import assert from 'node:assert/strict';
import {ScreenPages} from './screen-pages.js';

// Deterministic layout fixture for pagination invariants. Live browser QA checks
// real fonts, grids, and viewport geometry separately.
const callbacks=[];globalThis.requestAnimationFrame=fn=>callbacks.push(fn);
class Element{
 constructor(tag='div',height=null){this.nodeType=1;this.tagName=tag.toUpperCase();this._height=height;this.attrs=new Map();this.children=[];this.childNodes=this.children;this.dataset={};this.style={};this.hidden=false;this._text='';this.className='';this.classList={add:n=>{this.className+=' '+n;},remove:n=>{this.className=this.className.split(/\s+/).filter(x=>x!==n).join(' ');}};this.ownerDocument=doc;}
 set textContent(v){this._text=String(v);this.children.length=0;}get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 setAttribute(k,v){this.attrs.set(k,String(v));}removeAttribute(k){this.attrs.delete(k);}hasAttribute(k){return this.attrs.has(k);}getAttribute(k){return this.attrs.get(k)??null;}
 appendChild(child){child.parentNode=child.parentElement=this;this.children.push(child);return child;}
 append(...list){list.forEach(n=>this.appendChild(n));}replaceChildren(...list){this._text='';this.children.length=0;this.append(...list);}
 insertBefore(child,node){const i=this.children.indexOf(node);child.parentNode=child.parentElement=this;this.children.splice(i<0?this.children.length:i,0,child);}
 matches(selector){return selector.split(',').some(raw=>{const s=raw.trim();if(s.startsWith('['))return this.hasAttribute(s.slice(1,-1));if(s.includes('>')){const [p,c]=s.split('>');return this.matches(c)&&this.parentElement?.matches(p);}if(s.startsWith('.'))return this.className.split(/\s+/).includes(s.slice(1));return s.toUpperCase()===this.tagName;});}
 querySelectorAll(selector){return this.children.flatMap(c=>[...(c.matches(selector)?[c]:[]),...c.querySelectorAll(selector)]);}
 get height(){if(this.hidden||this.hasAttribute('hidden')||this.hasAttribute('data-screen-page-hidden'))return 0;if(this._height!=null)return this._height;if(this.children.length)return this.children.reduce((n,c)=>n+c.height,0);return this._text.trim()?Math.max(20,Math.ceil(this._text.length/30)*20):0;}
 get clientHeight(){return this._clientHeight??this.height;}get clientWidth(){return 500;}get scrollHeight(){return this.children.length?this.children.reduce((n,c)=>n+c.height,0):this.height;}get scrollWidth(){return 500;}getBoundingClientRect(){return{height:this.clientHeight,width:this.clientWidth};}
 click(){if(!this.disabled)this.onclick?.();}
}
const doc={createElement:tag=>new Element(tag)};
const make=(tag,height,text='',cls='')=>{const e=new Element(tag,height);e._text=text;e.className=cls;return e;};
function fixture(height=230){const body=make('div');body._clientHeight=height;return{body,pager:make('div')};}
function verifyPages(pages){const reached=new Set();for(let p=0;p<pages.pages.length;p++){pages.go(p);assert(!pages.snapshot().overflow,'Every screen fits');for(const i of pages.pages[p])reached.add(pages.units[i].node);}assert.equal(reached.size,pages.units.length,'Every unit is reachable');}

{
 const {body,pager}=fixture(),tabs=make('div',40,'Tabs','panel-tabs');body.append(tabs);
 const grid=make('div',null,'','menu-grid');let clicks=0;const buttons=[];
 for(let i=0;i<12;i++){const b=make('button',70,'Menu '+i,'menu-item');b.onclick=()=>clicks++;buttons.push(b);grid.append(b);}body.append(grid);
 const p=new ScreenPages({body,pager,observe:false});p.refresh();assert.equal(p.pages.length,6);assert.equal(p.back.disabled,true);assert.equal(p.next.disabled,false);verifyPages(p);assert(!tabs.hasAttribute('data-screen-page-hidden'),'Navigation tabs repeat');
 p.go(3);buttons[6].click();assert.equal(clicks,1,'Original handlers remain attached');const page=p.page;p.refresh();assert.equal(p.page,page,'Refresh preserves the current anchor');assert.equal(p.next.textContent,'Next');
 body._clientHeight=390;p.refresh();assert(p.pages.length<6,'Larger screens pack more content');verifyPages(p);p.dispose();assert.equal(body.querySelectorAll('[data-screen-page-hidden]').length,0);assert.equal(pager.hidden,true);
}
{
 const {body,pager}=fixture(150),form=make('form'),label=make('label',65,'Choose a setting'),select=make('select',40);select.value='custom';label.append(select);form.append(label);
 const secret=make('button',90,'Unavailable');secret.hidden=true;form.append(secret);for(let i=0;i<5;i++)form.append(make('button',50,'Action '+i));body.append(form);
 const p=new ScreenPages({body,pager,observe:false});p.refresh();verifyPages(p);assert.equal(select.value,'custom');assert.equal(secret.hidden,true);p.dispose();assert.equal(secret.hidden,true,'Pre-existing hidden state is not changed');
}
{
 const {body,pager}=fixture(165),table=make('table'),thead=make('thead'),head=make('tr',30);head.append(make('th',30,'Trait'));thead.append(head);table.append(thead);const tbody=make('tbody');
 for(let i=0;i<12;i++){const tr=make('tr',50);tr.append(make('td',50,'Row '+i));tbody.append(tr);}table.append(tbody);body.append(table);
 const p=new ScreenPages({body,pager,observe:false});p.refresh();assert(p.pages.length>=4);verifyPages(p);assert(!head.hasAttribute('data-screen-page-hidden'),'Table headers repeat with rows');assert(!thead.hasAttribute('data-screen-page-hidden'),'The header container also stays visible');assert.equal(p.units.length,12);p.dispose();
}
{
 const {body,pager}=fixture(155),card=make('button',null,'','mate-card'),portrait=make('canvas',65),name=make('span',35,'Nimble'),traits=make('span',90,'Many inherited traits'),status=make('span',45,'Queued');let chosen=0;card.onclick=()=>chosen++;card.append(portrait,name,traits,status);body.append(card);
 const p=new ScreenPages({body,pager,observe:false});p.refresh();assert(p.pages.length>=2,'Oversized cards can continue on another screen');verifyPages(p);card.click();assert.equal(chosen,1);assert.equal(p.units.length,4);p.dispose();
}
{
 const {body,pager}=fixture(180),paragraph=make('p',null,'A readable scientific explanation. '.repeat(35));body.append(paragraph);
 const original=paragraph.textContent,p=new ScreenPages({body,pager,observe:false});p.refresh();assert(p.pages.length>1);verifyPages(p);assert.equal(paragraph.textContent,original,'Splitting long text preserves every word');p.dispose();
}
{
 const {body,pager}=fixture(180),p=new ScreenPages({body,pager,observe:false});p.refresh();assert.equal(p.snapshot().count,1);assert.equal(pager.hidden,true);const later=make('div');for(let i=0;i<9;i++)later.append(make('button',60,'New content'));body.append(later);p.refresh();assert.equal(p.snapshot().count,3,'Async inserted content receives pages');verifyPages(p);p.dispose();
}
console.log('PASS screen pagination: measured packing, all controls reachable, repeated tabs/headers, preserved values/listeners/hidden state, oversized cards/text, resize and asynchronous content.');
