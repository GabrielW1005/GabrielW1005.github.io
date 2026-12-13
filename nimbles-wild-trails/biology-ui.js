import {SCIENCE_CHAPTERS,SCIENCE_TERMS,scienceChapter,speciesScience,contextualScience} from './science-content.js?v=20261209plumage';
import {drawScienceDiagram} from './science-art.js?v=20261203pages';
import {ANIMALS} from './data.js?v=20261209plumage';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const textOf=value=>typeof value==='string'?value:value?.text||value?.connection||value?.description||value?.definition||'';
const phaseName=phase=>typeof phase==='string'?phase:phase.title||phase.name||'';

/** A paged microscope/field notebook. No content pane uses scrolling. */
export function mountBiology(container,{chapterId='development',entity=null,state=null,reducedMotion=false,onChapter=()=>{}}={}){
 const chapter=scienceChapter(chapterId)||SCIENCE_CHAPTERS[0],diagram=chapter.diagram;
 const species=entity?speciesScience(entity.type):null,context=entity?contextualScience(entity,state):[];
 const connections=Array.isArray(context)?context:context?.connections||context?.notes||[];
 const animalName=entity?(entity.type==='nimble'?'Nimble '+entity.id:ANIMALS[entity.type]?.name||entity.type):'';
 const animalCards=species?[
  {term:animalName,definition:species.classification,connection:species.note},
  ...[['Body support',species.support],['Gas exchange',species.gasExchange],['Circulation',species.circulation],['Feeding structures',species.dietStructures],['Development',species.development]].map(([term,definition])=>({term,definition})),
  ...connections.map(c=>({term:c.term||c.title||'Habitat observation',definition:textOf(c)}))
 ]:[];
 const noteCards=[{term:'Chapter overview',definition:chapter.intro},{term:'Diagram explanation',definition:diagram.caption},...chapter.observations.map((text,i)=>({term:'Habitat observation '+(i+1),definition:textOf(text)})),{term:'About the model',definition:chapter.modelNote},{term:'About this resource',definition:'Original illustrations and explanations follow the uploaded McGraw Hill Life Science readings. Game time, body scale, and inheritance are simplified models.'}];
 let tab='diagram',phase=0,query='',page=0,playing=false,disposed=false,lastDraw=-Infinity,lastAdvance=0,visible=true,perPage=2;
 let canvas=null,ctx=null,observer=null;
 container.classList.add('biology-panel-body');
 container.innerHTML=`<section class="biology-reader" aria-label="Paged biology explorer"><div class="biology-reader-top"><h3 class="biology-reader-chapter-title">${esc(chapter.title)}</h3><button id="biologyChooseChapter">Choose chapter</button><input id="biologyChapter" type="hidden" value="${esc(chapter.id)}"></div><nav class="biology-reader-tabs" aria-label="Biology views"><button data-biology-tab="diagram" aria-pressed="true">Diagram</button><button data-biology-tab="terms" aria-pressed="false">Chapter terms</button>${entity?'<button data-biology-tab="animal" aria-pressed="false">Animal</button>':''}<button data-biology-tab="notes" aria-pressed="false">Field notes</button><button id="biologyGlossaryToggle" data-biology-tab="glossary" aria-pressed="false">Scientific vocabulary</button></nav><div id="biologyReaderView" class="biology-reader-view"></div><footer class="biology-reader-pager"><button id="biologyBack">Back</button><span id="biologyPageStatus" role="status" aria-live="polite"></span><button id="biologyNext">Next</button></footer></section>`;
 const q=id=>container.querySelector('#'+id);
 const currentCards=()=>tab==='chapters'?SCIENCE_CHAPTERS:tab==='terms'?chapter.concepts:tab==='animal'?animalCards:tab==='notes'?noteCards:SCIENCE_TERMS.filter(t=>!query||(t.term+' '+t.definition).toLowerCase().includes(query));
 function sizing(){const bounds=container.getBoundingClientRect?.()||{};const width=bounds.width||globalThis.innerWidth||900,height=bounds.height||560;return width<640||height<390?1:2;}
 const pageSize=()=>tab==='chapters'?perPage*2:perPage;
 function updateFooter(){
  const total=tab==='diagram'?diagram.phases.length:Math.max(1,Math.ceil(currentCards().length/pageSize())),index=tab==='diagram'?phase:page;
  q('biologyBack').disabled=index<=0;q('biologyNext').disabled=index>=total-1;
  q('biologyPageStatus').textContent=tab==='diagram'?`Step ${index+1} of ${total}`:`Page ${index+1} of ${total}${tab==='glossary'?' · '+currentCards().length+' terms':''}`;
 }
 function observeCanvas(){observer?.disconnect();observer=null;visible=true;if(canvas&&typeof IntersectionObserver==='function'){observer=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible)lastDraw=-Infinity;});observer.observe(canvas);}}
 function updatePhase(){
  if(!canvas)return;const p=diagram.phases[phase];q('biologyPhaseCaption').textContent=phaseName(p);canvas.setAttribute('aria-label',diagram.title+' — '+phaseName(p));lastDraw=-Infinity;updateFooter();
 }
 function renderCards(){
  const cards=currentCards(),size=pageSize(),max=Math.max(0,Math.ceil(cards.length/size)-1);page=Math.min(page,max);
  const target=q('biologyCards')||q('biologySearchResults');
  target.innerHTML=cards.length?cards.slice(page*size,(page+1)*size).map(c=>`<article class="biology-reader-card"><h3>${esc(c.term)}</h3><p>${esc(c.definition)}</p>${c.connection?`<p class="biology-reader-connection">${esc(c.connection)}</p>`:''}</article>`).join(''):'<article class="biology-reader-card"><h3>No matching terms</h3><p>Try another scientific word.</p></article>';
  updateFooter();
 }

 function renderView(){
  observer?.disconnect();observer=null;canvas=ctx=null;lastDraw=-Infinity;
  for(const b of container.querySelectorAll('[data-biology-tab]'))b.setAttribute('aria-pressed',String(b.dataset.biologyTab===tab));
  if(tab==='chapters'){
   const size=pageSize(),cards=SCIENCE_CHAPTERS.slice(page*size,(page+1)*size);
   q('biologyReaderView').innerHTML=`<section class="biology-chapter-choices">${cards.map(c=>`<button data-biology-chapter="${esc(c.id)}"><span>${esc(c.group)}</span><b>${esc(c.title)}</b></button>`).join('')}</section>`;
   for(const b of container.querySelectorAll('[data-biology-chapter]'))b.onclick=()=>onChapter(b.dataset.biologyChapter);updateFooter();
  }else if(tab==='diagram'){
   q('biologyReaderView').innerHTML=`<section class="biology-reader-diagram"><div class="biology-reader-diagram-head"><h3 id="biologyPhaseCaption"></h3><button id="biologyPlay" aria-pressed="${playing}">${playing?'Pause animation':'Play animation'}</button></div><div class="biology-canvas-wrap"><canvas id="biologyCanvas" width="900" height="390" role="img" aria-label="${esc(diagram.title)}"></canvas></div></section>`;
   canvas=q('biologyCanvas');ctx=canvas.getContext('2d');q('biologyPlay').onclick=()=>{playing=!playing;lastAdvance=0;q('biologyPlay').textContent=playing?'Pause animation':'Play animation';q('biologyPlay').setAttribute('aria-pressed',String(playing));lastDraw=-Infinity;};observeCanvas();updatePhase();
  }else{
   playing=false;
   q('biologyReaderView').innerHTML=`<section class="biology-reader-cards-view">${tab==='glossary'?`<label class="biology-reader-search" for="biologySearch">Find a scientific term<input id="biologySearch" type="search" value="${esc(query)}" placeholder="For example: allele, tissue, adaptation" autocomplete="off"></label>`:''}<div id="${tab==='glossary'?'biologySearchResults':'biologyCards'}" class="biology-reader-cards ${perPage===1?'one-card':''}"${tab==='glossary'?' data-search-results="true"':''}></div></section>`;
   if(tab==='glossary'){
    q('biologySearch').oninput=e=>{query=e.target.value.trim().toLowerCase();page=0;renderCards();};
   }
   renderCards();
  }
 }
 q('biologyChapter').onchange=e=>onChapter(e.target.value);q('biologyChooseChapter').onclick=()=>{tab='chapters';page=0;playing=false;renderView();};
 for(const b of container.querySelectorAll('[data-biology-tab]'))b.onclick=()=>{tab=b.dataset.biologyTab;page=0;renderView();};
 function move(direction){if(tab==='diagram'){phase=Math.max(0,Math.min(diagram.phases.length-1,phase+direction));playing=false;q('biologyPlay').textContent='Play animation';q('biologyPlay').setAttribute('aria-pressed','false');updatePhase();}else{page=Math.max(0,Math.min(Math.max(0,Math.ceil(currentCards().length/pageSize())-1),page+direction));if(tab==='chapters')renderView();else renderCards();}}
 q('biologyBack').onclick=()=>move(-1);q('biologyNext').onclick=()=>move(1);
 const resize=()=>{const next=sizing();if(next!==perPage){const first=page*perPage;perPage=next;page=Math.floor(first/perPage);if(tab!=='diagram')renderView();}};
 const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;resizeObserver?.observe(container);
 perPage=sizing();renderView();
 return {draw(now){if(disposed||tab!=='diagram'||!visible||!canvas)return;if(playing){if(!lastAdvance)lastAdvance=now;if(now-lastAdvance>3600){phase=(phase+1)%diagram.phases.length;updatePhase();lastAdvance=now;}}if(lastDraw!==-Infinity&&(!playing||now-lastDraw<50))return;drawScienceDiagram(ctx,diagram.id,{phase,time:playing&&!reducedMotion?now/1000:0,width:canvas.width,height:canvas.height,reducedMotion:reducedMotion||!playing});lastDraw=now;},dispose(){disposed=true;observer?.disconnect();resizeObserver?.disconnect();container.classList.remove('biology-panel-body');}};
}
