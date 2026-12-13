// Viewport pagination retains the original controls, their values, and listeners.
// Work is limited to content changes, explicit page changes, and window resizing.
const HIDDEN='data-screen-page-hidden';
const ATOMIC='button,input,select,textarea,label,canvas,img,svg,video,iframe,details,.menu-item,.mutation-card,.life-card,.mate-card,.colony-card,.landmark-card,.habitat-card,.settings-row,.world-summary,.evo-intro,.field-goal,.ecosystem-grid>article,.order-pad,.coat-meter,.meter,.mini-stats,.creature-name,.plant-study>canvas,.retune-controls,.breed-mutation-controls';
const CONTAINERS='div,section,article,fieldset,ul,ol,table,thead,tbody,tfoot,form,nav,aside,figure';
const TEXT='p,span,small,li,blockquote,figcaption,h1,h2,h3,h4,h5,h6,legend';
let nextId=1;
const children=e=>Array.from(e?.children||[]);
const matches=(e,s)=>!!e?.matches?.(s);
const isHidden=e=>!!e?.hidden||e?.hasAttribute?.('hidden');
const size=e=>({height:Number(e?.clientHeight)||Number(e?.getBoundingClientRect?.().height)||0,width:Number(e?.clientWidth)||Number(e?.getBoundingClientRect?.().width)||0});

/** Required layout: body has a definite available height; pager is outside body.
 * CSS: [data-screen-page-hidden]{display:none!important}. Keep body overflow:hidden.
 * Cards and nested scrolling lists must have min-height:0/max-height:none.
 */
export class ScreenPages {
 constructor({body,pager,onChange=null,label='Screen',observe=true}={}){
  if(!body||!pager)throw new Error('ScreenPages needs a body and a separate pager.');
  this.body=body;this.pager=pager;this.onChange=onChange;this.label=label;this.page=0;this.pages=[];this.units=[];this.containers=[];this.headers=[];this.expanded=new WeakSet();this.disposed=false;this.pending=false;this.lastHeight=0;this.lastWidth=0;
  body.classList?.add('screen-paged');pager.classList?.add('screen-pager');
  const doc=body.ownerDocument||globalThis.document,id='screen-pages-'+nextId++;
  this.back=doc.createElement('button');this.back.type='button';this.back.textContent='Back';this.back.setAttribute('aria-label','Previous screen');this.back.dataset.screenPageAction='back';
  this.indicator=doc.createElement('span');this.indicator.className='screen-page-indicator';this.indicator.id=id;this.indicator.setAttribute('role','status');this.indicator.setAttribute('aria-live','polite');
  this.next=doc.createElement('button');this.next.type='button';this.next.textContent='Next';this.next.setAttribute('aria-label','Next screen');this.next.dataset.screenPageAction='next';
  this.back.onclick=()=>this.go(this.page-1);this.next.onclick=()=>this.go(this.page+1);pager.replaceChildren(this.back,this.indicator,this.next);
  this.resize=()=>{const s=size(body);if(Math.abs(s.height-this.lastHeight)>1||Math.abs(s.width-this.lastWidth)>1)this.schedule();};
  if(observe&&typeof ResizeObserver==='function'){this.resizeObserver=new ResizeObserver(this.resize);this.resizeObserver.observe(body);}
  if(observe&&typeof MutationObserver==='function'){
   this.mutationObserver=new MutationObserver(records=>{
    if(this.disposed)return;
    // Live inspectors replace even identical text each tick. Repack text-only
    // changes only if the visible page no longer fits; hidden pages are checked
    // when entered. Structural additions and hidden controls need new units.
    const structure=records.some(r=>r.type==='attributes'||Array.from(r.addedNodes||[]).some(n=>n.nodeType===1)||Array.from(r.removedNodes||[]).some(n=>n.nodeType===1));
    if(structure||!this.fits())this.schedule();
   });
   this.mutationObserver.observe(body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
  }
  this.schedule();
 }
 schedule(){if(this.pending||this.disposed)return;this.pending=true;const raf=globalThis.requestAnimationFrame||((fn)=>setTimeout(fn,0));raf(()=>{this.pending=false;if(!this.disposed)this.refresh();});}
 setHidden(element,hidden){if(hidden)element.setAttribute(HIDDEN,'');else element.removeAttribute(HIDDEN);}
 clear(){for(const e of this.body.querySelectorAll('['+HIDDEN+']'))e.removeAttribute(HIDDEN);for(const e of this.body.querySelectorAll('[data-screen-oversize]'))e.removeAttribute('data-screen-oversize');}
 discover(){
  this.units=[];this.containers=[];this.headers=[];
  const walk=e=>{
   if(isHidden(e)||['SCRIPT','STYLE','TEMPLATE'].includes(e.tagName))return;
   const tag=String(e.tagName||'').toLowerCase(),kids=children(e),expanded=this.expanded.has(e);
   if(matches(e,'.panel-tabs')){this.headers.push(e);return;}
   if(tag==='tr'&&kids.some(k=>String(k.tagName).toLowerCase()==='th')){this.headers.push(e);return;}
   if(tag==='legend'){this.headers.push(e);return;}
   if(!expanded&&(tag==='tr'||matches(e,ATOMIC)||matches(e,TEXT)||!kids.length)){this.units.push({node:e});return;}
   if(matches(e,CONTAINERS)||expanded){
    this.containers.push(e);
    // Non-whitespace text between block children must not get stranded on every
    // page. Wrap only these text nodes; the text itself is left unchanged.
    for(const node of Array.from(e.childNodes||[]))if(node.nodeType===3&&node.textContent.trim()){
     const span=(e.ownerDocument||document).createElement('span');span.className='screen-text-part';node.parentNode.insertBefore(span,node);span.appendChild(node);
    }
    for(const child of children(e))walk(child);
   }else this.units.push({node:e});
  };
  for(const child of children(this.body))walk(child);
  for(const unit of this.units){unit.parents=[];for(let p=unit.node.parentElement;p&&p!==this.body;p=p.parentElement)unit.parents.push(p);}
  const containerSet=new Set(this.containers);for(const c of this.containers)c.__screenUnitIndexes=[];
  this.units.forEach((unit,index)=>{for(const p of unit.parents)if(containerSet.has(p))p.__screenUnitIndexes.push(index);});
 }
 apply(indexes){
  const active=new Set(indexes);
  this.units.forEach((u,i)=>this.setHidden(u.node,!active.has(i)));
  for(const c of this.containers)this.setHidden(c,!c.__screenUnitIndexes.some(i=>active.has(i)));
  // A THEAD contains no pageable rows, but remains visible whenever a row in
  // its table is visible. Legends and pinned navigation follow the same rule.
  for(const header of this.headers){
   let owner=header.parentElement;
   while(owner&&owner!==this.body&&!/^(TABLE|FIELDSET)$/.test(owner.tagName))owner=owner.parentElement;
   if(owner&&owner!==this.body&&!owner.__screenUnitIndexes?.some(i=>active.has(i)))continue;
   for(let parent=header.parentElement;parent&&parent!==this.body;parent=parent.parentElement)this.setHidden(parent,false);
  }
 }
 fits(){const s=size(this.body);return(!s.height||this.body.scrollHeight<=s.height+1)&&(!s.width||this.body.scrollWidth<=s.width+1);}
 splitText(node){
  if(children(node).length||/^(BUTTON|LABEL|SELECT|TEXTAREA|INPUT|CANVAS|SVG|IMG|TR)$/i.test(node.tagName))return false;
  const text=node.textContent||'';if(text.length<130)return false;
  const words=text.match(/\S+\s*/g)||[];if(words.length<2)return false;
  const doc=node.ownerDocument||document,parts=[];let part='';
  for(const word of words){if(part&&part.length+word.length>115){parts.push(part);part='';}part+=word;}if(part)parts.push(part);
  if(parts.length<2)return false;
  node.replaceChildren(...parts.map(text=>{const span=doc.createElement('span');span.className='screen-text-part';span.textContent=text;return span;}));this.expanded.add(node);return true;
 }
 refresh({reset=false}={}){
  if(this.disposed)return;
  const available=size(this.body);if(available.height<40||available.width<40)return;
  this.lastHeight=available.height;this.lastWidth=available.width;
  const anchor=reset?null:this.units[this.pages[this.page]?.[0]]?.node,oldPage=this.page;
  this.mutationObserver?.disconnect();this.clear();this.pages=[];
  // An oversized card can become several screens without replacing its DOM or
  // click handler. A long text-only paragraph is divided into readable chunks.
  for(let attempt=0;attempt<16;attempt++){
   this.discover();const pages=[];let page=[],retry=false;
   for(let i=0;i<this.units.length;i++){
    const trial=[...page,i];this.apply(trial);
    if(this.fits()){page=trial;continue;}
    if(page.length){pages.push(page);page=[];this.apply([i]);}
    if(!this.fits()){
     const node=this.units[i].node;
     if(this.splitText(node)||(children(node).length&&!/^(TR|SELECT|TEXTAREA|INPUT|CANVAS|SVG|IMG|VIDEO|IFRAME)$/i.test(node.tagName)&&!this.expanded.has(node))){this.expanded.add(node);retry=true;break;}
     // A canvas/image can be sized through CSS; record the issue so QA can
     // identify a genuine layout error instead of silently clipping it.
     node.setAttribute('data-screen-oversize','');
    }
    page=[i];
   }
   if(retry){this.clear();continue;}
   if(page.length)pages.push(page);this.pages=pages.length?pages:[[]];break;
  }
  if(!this.pages.length)this.pages=[this.units.map((_,i)=>i)];
  const anchored=anchor?this.pages.findIndex(p=>p.some(i=>this.units[i]?.node===anchor)):-1;
  this.page=reset?0:Math.max(0,Math.min(this.pages.length-1,anchored>=0?anchored:oldPage));this.apply(this.pages[this.page]);this.updatePager();
  if(this.mutationObserver&&!this.disposed)this.mutationObserver.observe(this.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
 }
 updatePager(){this.back.disabled=this.page<=0;this.next.disabled=this.page>=this.pages.length-1;this.indicator.textContent=`${this.label} ${this.page+1} of ${this.pages.length}`;this.pager.hidden=this.pages.length<=1;this.onChange?.(this.snapshot());}
 go(index){if(this.disposed||index<0||index>=this.pages.length)return false;this.page=index;this.apply(this.pages[index]);if(!this.fits())this.refresh();else this.updatePager();return true;}
 snapshot(){return{page:this.page,count:this.pages.length,units:this.units.length,overflow:!this.fits()};}
 dispose(){if(this.disposed)return;this.disposed=true;this.resizeObserver?.disconnect();this.mutationObserver?.disconnect();this.clear();for(const c of this.containers)delete c.__screenUnitIndexes;for(const e of this.body.querySelectorAll('[data-screen-oversize]'))e.removeAttribute('data-screen-oversize');this.body.classList?.remove('screen-paged');this.pager.replaceChildren();this.pager.hidden=true;}
}

export const mountScreenPages=options=>new ScreenPages(options);
