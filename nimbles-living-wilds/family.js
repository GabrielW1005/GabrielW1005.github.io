import {TRAITS} from './data.js?v=20261209plumage';
import {coatAppearance} from './appearance-genetics.js?v=20261209plumage';

// The archive is bounded independently of the live population. Only traits and
// kinship are kept, never independent animal states that can rejoin the world.
const families=new Map(),limit=128;
function pair(values,hi=1){return [0,1].map(i=>Number.isInteger(values?.[i])&&values[i]>=0&&values[i]<=hi?values[i]:0);}
function genes(raw){return Object.fromEntries(TRAITS.map(({key})=>[key,pair(raw?.[key])]));}
function snapshot(e){
 return {type:'nimble',id:e.id,sex:e.sex==='M'?'M':'F',age:Math.min(1e5,Math.max(0,Number(e.age)||0)),
  parents:Array.isArray(e.parents)?e.parents.slice(0,2).filter(Number.isSafeInteger):[],
  generation:Number.isSafeInteger(e.generation)?e.generation:1,
  genes:genes(e.genes),inheritedGenes:genes(e.inheritedGenes||e.genes),pigments:pair(e.pigments,2),
  diet:['carnivore','herbivore'].includes(e.diet)?e.diet:'omnivore',
  birthMode:e.birthMode==='asexual'?'asexual':'sexual',hp:100};
}
export function resetFamilies(saved,state){
 families.clear();
 if(Array.isArray(saved))for(const entry of saved.slice(-limit))if(Number.isSafeInteger(entry?.id)&&entry.id>0&&entry.id<state.nextId)families.set(entry.id,snapshot(entry));
 observeFamilies(state);
}
export function observeFamilies(state){
 for(const e of state.entities)if(e.type==='nimble'){
  const rec=families.get(e.id);
  if(!rec)families.set(e.id,snapshot(e));else{rec.age=e.age;rec.genes=e.genes;rec.pigments=e.pigments;}
 }
 if(families.size>limit){
  const keep=new Set(state.entities.filter(e=>e.type==='nimble').flatMap(e=>[e.id,...(e.parents||[])]));
  for(const id of families.keys()){if(families.size<=limit)break;if(!keep.has(id))families.delete(id);}
 }
}
export function familySave(state){observeFamilies(state);return Array.from(families.values());}
const options=TRAITS.filter(t=>!['display','coat'].includes(t.key));
export function possibilities(a,b,key){
 const rows=[];
 for(const x of a.genes[key])for(const y of b.genes[key])rows.push([x,y]);
 return rows;
}
export function showFamily({state,body,selected,paint,visit,pairUp}){
 observeFamilies(state);
 const living=state.entities.filter(e=>e.type==='nimble'&&e.hp>0);
 const livingIDs=new Set(living.map(e=>e.id));
 const records=Array.from(families.values()).sort((a,b)=>b.id-a.id);
 const births=records.filter(e=>e.parents.length);
 const chosen=births.find(e=>e.id===selected)||births.find(e=>e.parents.includes(selected))||births[0];
 let id=chosen?.id||0;
 const guessParents=[living.find(e=>e.sex==='F'),living.find(e=>e.sex==='M')].filter(Boolean);
 const preview=guessParents.length===2;
 if(!records.length){body.textContent='Begin an expedition to see your founders.';return;}
 let key=options.find(t=>guessParents.some(e=>(e.genes[t.key]||[0,0]).reduce((s,v)=>s+v,0)===1))?.key||'fur';
 function render(){
  const child=families.get(id);
  const parents=child?child.parents.map(n=>families.get(n)):guessParents;
  const t=options.find(t=>t.key===key);
  const bud=child?.birthMode==='asexual';
  const letter=v=>v?t.letter:t.letter.toLowerCase();
  const pairText=pair=>pair.map(letter).join('');
  const tag=pair=>'<span class="kin-gene">'+pair.map((value,i)=>'<em class="g'+i+'">'+letter(value)+'</em>').join('')+'</span>';
  function person(e,role,i){
   if(!e)return '<div class="kin-card missing">'+role+'<br>Record unavailable</div>';
   const active=livingIDs.has(e.id);
   return '<div class="kin-card k'+i+'"><div class="kin-name">'+role+' #'+e.id+'</div><canvas width="288" height="176" data-ancestor="'+e.id+'" aria-label="'+coatAppearance(e).name+' Nimble"></canvas><div class="kin-trait"><strong>'+pairText(e.genes[key])+'</strong> · '+t.names[e.genes[key][0]+e.genes[key][1]]+'</div><span class="kin-stage">Gen '+e.generation+' · '+(active?coatAppearance(e).name+' coat':'Past generation')+'</span></div>';
  }
  const cross=parents.length===2&&parents.every(Boolean)&&!bud;
  const rows=cross?possibilities(...parents,key):[];
  const before=child?.inheritedGenes?.[key],actual=child?.genes?.[key];
  const changed=before&&pairText(before)!==pairText(actual);
  const found=child&&cross?rows.findIndex(r=>r[0]===before[0]&&r[1]===before[1]):-1;
  const square=cross?'<div class="kin-square" aria-label="Punnett square"><i>×</i>'+parents[1].genes[key].map(v=>'<b class="g1">'+letter(v)+'</b>').join('')+rows.map((r,i)=>(i%2===0?'<b class="g0">'+letter(r[0])+'</b>':'')+'<button type="button" data-result="'+i+'" aria-pressed="'+(i===found)+'">'+tag(r)+'</button>').join('')+'</div>':'';
  const result=child?person(child,'Offspring',2):'<div class="kin-future">'+(preview?'<b>Next generation</b><span>Which trait might a baby inherit?</span>':'<b>One founder</b><span>When a baby is born its family will appear here.</span>')+'</div>';
  let explanation=child?('Nimble #'+id+(bud?' copied both alleles from one parent.':' inherited '+pairText(before)+'.')+(changed?' A mutation changed the pair to '+pairText(actual)+'.':'')):preview?'Each parent passes on one allele. Select a square to see how likely that trait is.':'A sexual cross needs two parents.';
  if(child&&!cross&&!bud)explanation+=' An older parent record is missing.';
  body.innerHTML=`<div class="kin">
  <div class="kin-choices"><label>Family<select id="kinWho">${preview?'<option value="0">Possible offspring</option>':''}${births.map(e=>'<option value="'+e.id+'">#'+e.id+' · Generation '+e.generation+'</option>').join('')}${!preview&&!births.length?'<option value="0">Founders</option>':''}</select></label>
  <label>Trait<select id="kinWhat">${options.map(t=>'<option value="'+t.key+'">'+t.name+'</option>').join('')}</select></label></div>
  <div class="kin-inner">
   <div class="kin-tree"><div class="kin-parents">${parents.map((e,i)=>person(e,bud?'Parent':e?.sex==='M'?'Father':e?.sex==='F'?'Mother':'Parent',i)).join('')}</div>
   <div class="kin-split ${parents.length<2?'single':''}"></div>${result}</div>
   <section class="kin-lab"><h3>${cross?'Punnett square':bud?'Asexual budding':'Inheritance'}</h3>
   ${square}<p class="kin-explain" aria-live="polite">${explanation}</p>
   <p class="kin-note">${cross?'Each box has a 25% chance before mutations. ':''}In Nimbles, each uppercase allele adds one level to this trait.</p></section>
  </div>
  <div class="kin-nav">${child&&livingIDs.has(id)?'<button id="kinVisit">Find #'+id+'</button>':''}<button id="kinPair" class="primary">Pair Nimbles</button></div></div>`;
  const q=s=>body.querySelector(s);
  q('#kinWho').value=String(id);q('#kinWhat').value=key;
  q('#kinWho').onchange=e=>{id=Number(e.target.value);render();q('#kinWho').focus();};
  q('#kinWhat').onchange=e=>{key=e.target.value;render();q('#kinWhat').focus();};
  q('#kinPair').onclick=pairUp;
  if(q('#kinVisit'))q('#kinVisit').onclick=()=>visit(id);
  for(const c of body.querySelectorAll('canvas'))paint(c,families.get(+c.dataset.ancestor));
  for(const b of body.querySelectorAll('[data-result]'))b.onclick=()=>{
   for(const x of body.querySelectorAll('[data-result]'))x.setAttribute('aria-pressed',String(x===b));
   const r=rows[Number(b.dataset.result)],level=r[0]+r[1],count=rows.filter(v=>v[0]+v[1]===level).length;
   if(!child){
    const example={...snapshot(parents[0]),age:330,genes:{...parents[0].genes,[key]:r}};
    q('.kin-future').innerHTML='<b>Example adult</b><canvas class="future-animal" aria-label="Example adult with the chosen trait"></canvas><span>Only '+t.name.toLowerCase()+' varies</span>';
    paint(q('.future-animal'),example);
   }
   q('.kin-explain').textContent=pairText(r)+' gives “'+t.names[level]+'”. '+count+' of 4 boxes give this level ('+count*25+'%).';
  };
 }
 render();
}
