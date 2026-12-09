/* A saved, branching family for each fantasy species. Genotype codes count recessive alleles. */
(() => {
'use strict';
const el=id=>document.getElementById(id);
const kinds={
 drake:{name:'Sunscale Drake',letter:'G',forms:['golden scales','silver scales'],trait:'Scale color',founders:['Sol','Ash','Saffron','Flint']},
 jackalope:{name:'Bramble Jackalope',letter:'B',forms:['branched antlers','smooth antlers'],trait:'Antler shape',founders:['Clover','Thistle','Fern','Briar']},
 griffin:{name:'Cloudspire Griffin',letter:'C',forms:['crested crown','smooth crown'],trait:'Crown shape',founders:['Cirrus','Gale','Zephyr','Nimbus']}
};
const queryParams=new URLSearchParams(location.search);
const oldFreeEntry=queryParams.get('mode')==='free'&&queryParams.get('guided')!=='1';
if(oldFreeEntry&&queryParams.get('legacy')!=='1'){
 const destination=new URL('../crosses/',location.href);
 const requestedSpecies=queryParams.get('species');
 if(Object.hasOwn(kinds,requestedSpecies))destination.searchParams.set('species',requestedSpecies);
 location.replace(destination.href);
 return;
}
const freeMode=oldFreeEntry;
const labStore='gw.mythicHatchery.family.1',store=freeMode?'gw.mythicHatchery.free.1':labStore;
const sizes=[4,8,12,16,20];
const extraFounders={drake:['Auric','Rime'],jackalope:['Rowan','Reed'],griffin:['Alto','Mist']};
const views=['cross','litter','history'];
const startFamily=()=>({view:'cross',top:'f1',side:'f2',size:12,cell:2,litter:0,baby:0,records:[]});
const emptyState=()=>({version:1,species:'drake',families:{}});
let state=emptyState(),seq=0,picking=null,guidedNotice='',keySpecies='',storageSnapshot=null;
try{storageSnapshot=localStorage.getItem(store);const loaded=JSON.parse(storageSnapshot);if(loaded?.version===1&&kinds[loaded.species]&&loaded.families&&typeof loaded.families==='object')state=loaded}catch{}
const requested=queryParams.get('species');if(kinds[requested])state.species=requested;
function readLabFamilies(){
 if(!freeMode)return {};
 try{return JSON.parse(localStorage.getItem(labStore))?.families||{}}catch{return {}}
}
let labFamilies=readLabFamilies();
function model(){return kinds[state.species]}
function family(){if(!state.families[state.species])state.families[state.species]=startFamily();return state.families[state.species]}
function refreshFreeState(){
 if(!freeMode)return false;
 try{
  const raw=localStorage.getItem(store);if(raw===storageSnapshot)return false;
  const incoming=JSON.parse(raw),previous=JSON.parse(storageSnapshot),active=state.species;
  if(incoming&&(!incoming.families||incoming.version!==1))return false;
  storageSnapshot=raw;
  const changed=JSON.stringify(previous?.families?.[active])!==JSON.stringify(incoming?.families?.[active]);
  if(!changed){
   const local=state.families[active];
   state.families={...incoming?.families};
   if(local)state.families[active]=local;
   return false;
  }
  state.families={...incoming?.families};
  if(el('chooser').open)el('chooser').close();
  if(el('free-reset').open)el('free-reset').close();
  render();notify('Family updated from another tab.');return true;
 }catch{return false}
}
function persist(){
 try{
  if(refreshFreeState())return true;
  const raw=JSON.stringify(state);localStorage.setItem(store,raw);storageSnapshot=raw;return true;
 }catch{return false}
}
function notify(msg){el('announce').textContent=msg}
function nameOfG(g){const u=model().letter,l=u.toLowerCase();return [u+u,u+l,l+l][g]}
function letter(a){return a?model().letter.toLowerCase():model().letter}
function appearance(g){return model().forms[Number(g===2)]}
function updateTraitKey(){
 if(keySpecies===state.species)return;
 keySpecies=state.species;
 const panels=[0,2].map(g=>{
  const dominant=g===0,kind=dominant?'Dominant':'Recessive';
  const pair=dominant?nameOfG(0)+' or '+nameOfG(1):nameOfG(2)+' only';
  return '<div class="lab-trait-form"><span class="lab-trait-pic" aria-hidden="true">'+specimen(g,'trait')+
   '</span><div class="lab-trait-text"><span class="lab-trait-kind"><b>'+letter(dominant?0:1)+'</b> '+kind+' allele</span>'+
   '<strong class="lab-trait-feature">'+appearance(g)+'</strong><span class="lab-trait-pairs">'+pair+'</span></div></div>';
 });
 el('species-key').setAttribute('aria-label',model().name+' trait key, '+model().trait);
 el('key-forms').innerHTML=panels.join('');
 el('all-traits').href='../traits/?from='+(freeMode?'free&mode=free&legacy=1':'family')+'&species='+state.species;
 el('expanded-crosses').href='../crosses/?species='+encodeURIComponent(state.species);
}
function pct(v){return Number((v*100).toFixed(1))+'%'}
function count(v){return Number(v.toFixed(2)).toString()}
function specimen(g,view='adult'){return window.creatureArt({species:state.species,variant:g===2?'recessive':'dominant',view,uid:'family-creature-'+(++seq)})}
function founders(){
 const names=freeMode?model().founders.concat(extraFounders[state.species]):model().founders;
 return names.map((name,i)=>({ref:'f'+i,name,g:[0,1,1,2,0,2][i],generation:0,record:0}));
}
function offspringMember(r,b,saved=false){
 return {ref:(saved?'s':'b')+b.number,name:(saved?'Lab #':'#')+b.number,g:b.g,generation:r.generation,
   record:r.id,number:b.number,guidedNumber:b.guidedNumber,saved};
}
function babiesOf(r,saved=false){return r.brood.babies.map(b=>offspringMember(r,b,saved))}
function labRecords(){return freeMode?(labFamilies[state.species]?.records||[]):[]}
function findMember(ref){
 if(/^f[0-5]$/.test(ref))return founders()[Number(ref.slice(1))]||null;
 if(!/^[bs][0-9]+$/.test(ref))return null;
 const saved=ref[0]==='s',f=family(),n=Number(ref.slice(1));
 if(saved&&f.sourceParents?.[ref])return f.sourceParents[ref];
 for(const r of saved?labRecords():f.records){
  const arr=r.brood.babies,idx=n-arr[0].number;
  if(idx>=0&&idx<arr.length&&arr[idx].number===n)return offspringMember(r,arr[idx],saved);
 }
 return null;
}
function memberLabel(m){return m.record?'G'+m.generation+' · L'+m.record+' · '+m.name+(m.guidedNumber?' (guided #'+m.guidedNumber+')':''):m.name+' · founder'}
function parents(){const f=family();return [findMember(f.top),findMember(f.side)]}
function currentRecord(){const f=family();return f.records.find(r=>r.id===f.litter)||f.records[f.records.length-1]}
function currentBaby(r){return r.brood.babies.find(b=>b.number===family().baby)||r.brood.babies[0]}
function genOf(a,b){return Math.max(a.generation,b.generation)+1}
function recordName(r){return 'G'+r.generation+' · Litter '+r.id+(r.guided?' · guided':r.sample?' · sample':'')}
function setRecord(r,baby){const f=family();f.litter=r.id;f.baby=baby?.number||r.brood.babies[0].number}
function engine(){return window.Broods}
function addRecord(top,side,n,sample=false,rng=Math.random){
 if(!top||!side||top.ref===side.ref||!sizes.includes(n))throw new TypeError('Choose two distinct parents and a supported litter size.');
 const f=family(),prev=f.records[f.records.length-1];
 const first=prev?prev.brood.babies.at(-1).number+1:1;
 const brood=engine().generateLitter(top.g,side.g,n,{start:first,rng});
 const rec={id:(prev?.id||0)+1,generation:genOf(top,side),top:top.ref,side:side.ref,brood,sample};
 f.records.push(rec);return rec;
}
function enter(view,focus=false){
 const f=family();if(!views.includes(view)||(view!=='cross'&&!f.records.length))return;
 f.view=view;render();saveAndAnnounce('');if(focus){const title=el('content').querySelector('h1');title?.focus({preventScroll:true})}
}
function saveAndAnnounce(msg){if(!persist())notify('This browser could not save the family. Keep this tab open to continue.');else if(msg)notify(msg)}
function actButton(text,act,val='',cl='lab-btn',extra=''){return '<button type="button" data-do="'+act+'" data-value="'+val+'" class="'+cl+'" '+extra+'>'+text+'</button>'}
function holder(tag,body){return '<div class="'+tag+'">'+body+'</div>'}
function visibleTitle(t,eyebrow){return '<div class="lab-eyebrow">'+eyebrow+'</div><h1 tabindex="-1">'+t+'</h1>'+(guidedNotice?'<p class="lab-model" role="status">'+guidedNotice+'</p>':'')}
function freeParentCard(member,axis,title){
 const fromLitter=member.generation>0;
 const options=(fromLitter?'<option value="offspring" selected>'+nameOfG(member.g)+' · offspring</option>':'')+
  [0,1,2].map(g=>'<option value="'+g+'" '+(!fromLitter&&g===member.g?'selected':'')+'>'+nameOfG(g)+'</option>').join('');
 return '<div class="member-card free-parent '+axis+'"><span class="who">'+title+'</span>'+
  '<span class="pic" aria-hidden="true">'+specimen(member.g,'adult')+'</span><span class="member-name">'+member.name+'</span>'+
  '<select class="free-genotype" id="free-'+axis+'-g" aria-label="'+title+' founder genotype">'+options+'</select>'+
  '<span class="member-detail">'+appearance(member.g)+'</span>'+actButton('Choose animal','pick',axis,'free-animal','aria-label="Choose an individual for the '+title.toLowerCase()+'"')+'</div>';
}
function memberCard(m,axis,editable,offspringTitle='Possible offspring'){
 const title=axis==='top'?'Top parent':axis==='side'?'Left parent':offspringTitle;
 if(freeMode&&editable)return freeParentCard(m,axis,title);
 const open=editable?'<button type="button" class="member-card '+axis+'" data-do="pick" data-value="'+axis+'" aria-label="Choose '+title.toLowerCase()+'. Current '+m.name+', '+nameOfG(m.g)+'">':'<div class="member-card '+axis+'">';
 return open+'<span class="who">'+title+'</span><span class="pic" aria-hidden="true">'+specimen(m.g)+'</span><span class="member-name">'+m.name+'</span><span class="member-g">'+nameOfG(m.g)+'</span><span class="member-detail">'+appearance(m.g)+'</span>'+(editable?'<span class="edit">Change</span>':'')+(editable?'</button>':'</div>');
}
function familyStrip(top,side,baby,{edit=false,predicted=false}={}){
 if(predicted){
  return '<div class="family-tree" role="group" aria-label="Family tree for the selected square"><div class="tree-parents">'+
   memberCard(top,'top',edit)+memberCard(side,'side',edit)+'</div><div class="tree-branch" aria-hidden="true"></div>'+
   memberCard(baby,'baby',false,'Possible offspring')+'</div>';
 }
 return holder('family-strip',memberCard(top,'top',edit)+'<span class="family-symbol" aria-hidden="true">×</span>'+memberCard(side,'side',edit)+'<span class="family-symbol" aria-hidden="true">→</span>'+memberCard(baby,'baby',false,'Actual offspring'));
}
function pairColored(out){
 const top='<span class="from-top">'+letter(out.top)+'</span>',side='<span class="from-side">'+letter(out.side)+'</span>';
 return out.top<=out.side?top+side:side+top;
}
function board(top,side,selected,interactive=true){
 const pred=engine().predict(top.g,side.g),at=pred.cells[selected],a=pred.cells.slice(0,2).map(c=>c.top),b=[pred.cells[0].side,pred.cells[2].side];
 let grid='<div class="gridwrap"><div class="inherit-grid" role="group" aria-label="Punnett square. Top '+top.name+', '+nameOfG(top.g)+'. Left '+side.name+', '+nameOfG(side.g)+'.">';
 grid+='<span class="axislabel top">Top · '+top.name+' · '+nameOfG(top.g)+'</span><span class="axislabel side">Left · '+side.name+' · '+nameOfG(side.g)+'</span>';
 a.forEach((v,i)=>grid+='<span class="headgene top'+(at.col===i?' lit':'')+'" style="grid-area:2/'+(i+3)+'">'+letter(v)+'</span>');
 b.forEach((v,i)=>grid+='<span class="headgene side'+(at.row===i?' lit':'')+'" style="grid-area:'+(i+3)+'/2">'+letter(v)+'</span>');
 pred.cells.forEach((c,i)=>{const label='Row '+(c.row+1)+', column '+(c.col+1)+'. Top '+letter(c.top)+' and left '+letter(c.side)+' give '+nameOfG(c.g)+', '+appearance(c.g)+'.';
 grid+='<button type="button" class="lab-cell'+(selected===i?' sel':'')+'" style="grid-area:'+(c.row+3)+'/'+(c.col+3)+'" '+(interactive?'data-do="cell" data-value="'+i+'"':'disabled')+' aria-pressed="'+(selected===i)+'" aria-label="'+label+'">'+pairColored(c)+'</button>'});
 return '<section class="lab-dark" aria-label="Punnett square"><div class="board-intro"><h2>Punnett square</h2><small>'+nameOfG(top.g)+' × '+nameOfG(side.g)+'</small></div>'+grid+'</div></div><div class="lab-reading"><strong><span class="topword">Top '+letter(at.top)+'</span> + <span class="sideword">left '+letter(at.side)+'</span> → '+nameOfG(at.g)+'</strong><small>'+appearance(at.g)+' · each box has a 25% chance</small></div></section>';
}
function crossPage(){
 const f=family(),[top,side]=parents(),P=engine().predict(top.g,side.g),at=P.cells[f.cell],rec=P.phenotypeProb[1];
 let pane=visibleTitle(freeMode?'Try a cross':'Plan a family cross','Generation '+genOf(top,side)+' · '+model().trait);
 pane+='<p class="lab-sub">'+(freeMode?'Choose each parent’s genotype. Tap a box to see a possible offspring.':'Choose two parents. Tap a square to see a possible offspring.')+'</p>';
 pane+=familyStrip(top,side,{g:at.g,name:'Box '+(at.cell+1)},{edit:true,predicted:true});
 if(freeMode){
  pane+='<div class="free-predictions"><b>Predicted offspring</b><span>'+pct(1-rec)+' '+model().forms[0]+' · '+pct(rec)+' '+model().forms[1]+'</span>'+
   '<span class="free-gene-odds">'+P.genotypeProb.map((p,g)=>'<span><b>'+nameOfG(g)+'</b> '+pct(p)+'</span>').join('')+'</span></div>';
 }else pane+='<div class="lab-row"><b>Predicted</b><span>'+pct(1-rec)+' '+model().forms[0]+' · '+pct(rec)+' '+model().forms[1]+'</span></div>';
 pane+='<div class="lab-actions"><label class="lab-field">Litter size <select id="size">'+sizes.map(n=>'<option value="'+n+'" '+(f.size===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+actButton('Generate litter','generate','','lab-main-action')+'</div>';
 return '<section class="lab-pane">'+pane+'</section>'+board(top,side,f.cell);
}
function selectRecord(r){
 return '<div class="recbar"><label class="lab-field" for="record-select">Litter</label><select id="record-select" aria-label="Choose recorded litter">'+family().records.map(x=>'<option value="'+x.id+'" '+(x===r?'selected':'')+'>'+recordName(x)+' · '+x.brood.babies.length+' offspring</option>').join('')+'</select></div>';
}
function litterPage(){
 const f=family(),r=currentRecord(),baby=currentBaby(r),top=findMember(r.top),side=findMember(r.side),stats=engine().stats(r.brood.babies),p=engine().predict(top.g,side.g);
 let left=engine().render({litters:[r.brood],selected:baby.number,species:state.species,letter:model().letter,dominant:model().forms[0],recessive:model().forms[1]});
 let right=visibleTitle('Offspring #'+baby.number,r.guided?'Guided G'+r.generation+' · original #'+baby.guidedNumber+' · Litter '+r.id:'Generation '+r.generation+' · Litter '+r.id+(r.sample?' · simulated sample':''));
 right+=selectRecord(r)+'<p class="lab-sub"><b>'+top.name+' ('+nameOfG(top.g)+') × '+side.name+' ('+nameOfG(side.g)+')</b></p>';
 right+=holder('portrait-big',specimen(baby.g))+holder('baby-facts','<b>'+nameOfG(baby.g)+'</b><span>'+appearance(baby.g)+'</span>');
 right+=holder('lab-model','<b>'+model().forms[1]+'</b> · Expected '+pct(p.phenotypeProb[1])+'. Observed '+stats.phenotypes[1]+' of '+stats.n+' ('+pct(stats.phenotypes[1]/stats.n)+').');
 right+=holder('lab-actions',actButton('Breed from #'+baby.number,'breed','top','lab-main-action')+(freeMode?actButton('Breed this pair again','repeat-cross'):actButton('Practice questions','practice'))+actButton('View statistics','view','history'));
 return '<section class="broodholder" aria-label="All individual offspring">'+left+'</section><section class="lab-pane">'+right+'</section>';
}
function statsTable(r){
 const stats=engine().stats(r.brood.babies),p=engine().predict(r.brood.topG,r.brood.sideG),n=stats.n;
 const row=(label,prob,obs)=>'<tr><th scope="row">'+label+'</th><td>'+count(prob*n)+' · '+pct(prob)+'</td><td>'+obs+' · '+pct(obs/n)+'</td></tr>';
 const heading=t=>'<tr class="table-head"><th colspan="3">'+t+'</th></tr>';
 return '<section class="tablebox"><h2>Expected and observed</h2><table class="lab-table"><thead><tr><th scope="col">Outcome</th><th scope="col">Expected · count / %</th><th scope="col">Observed · count / %</th></tr></thead><tbody>'+
 heading('Genotype')+p.genotypeProb.map((v,g)=>row(nameOfG(g),v,stats.counts[g])).join('')+heading('Appearance')+p.phenotypeProb.map((v,i)=>row(model().forms[i],v,stats.phenotypes[i])).join('')+'</tbody></table><p class="lab-sub">Expected counts use probability × '+n+'. Observed counts come from these '+n+' offspring.</p></section>';
}
function historyPage(){
 const r=currentRecord(),baby=currentBaby(r),top=findMember(r.top),side=findMember(r.side);
 let left=visibleTitle('Family records','Generation '+r.generation+' · Litter '+r.id+(r.guided?' · guided':r.sample?' · simulated sample':''));
 left+=selectRecord(r)+familyStrip(top,side,{g:baby.g,name:'#'+baby.number});
 left+='<p class="lab-sub"><b>Parents</b> · '+memberLabel(top)+' × '+memberLabel(side)+'</p>';
 left+=holder('lab-actions',actButton('See all '+r.brood.babies.length+' offspring','view','litter','lab-main-action')+(freeMode?actButton('Breed this pair again','repeat-cross'):actButton('Practice questions','practice')));
 return '<section class="lab-pane">'+left+'</section>'+statsTable(r);
}
function render(){
 updateTraitKey();
 const f=family();if(!views.includes(f.view)||!f.records.length&&f.view!=='cross')f.view='cross';
 if(!findMember(f.top))f.top='f1';if(!findMember(f.side)||f.side===f.top)f.side=f.top==='f2'?'f1':'f2';
 el('species').value=state.species;el('content').className='view-'+f.view;
 el('content').innerHTML=({cross:crossPage,litter:litterPage,history:historyPage})[f.view]();
 el('lab-tabs').innerHTML=views.map((v,i)=>actButton(['Cross','Litter','Records'][i],'view',v,'lab-tab'+(v===f.view?' current':''),(v===f.view?'aria-current="page" ':'')+(!f.records.length&&v!=='cross'?'disabled':''))).join('');
}
function sourceMembers(id){
 if(id==='founders')return founders();
 const saved=id.startsWith('saved-'),rid=Number(saved?id.slice(6):id);
 const record=(saved?labRecords():family().records).find(r=>r.id===rid);
 return record?babiesOf(record,saved):[];
}
function pickerGroups(){
 const list=(records,prefix)=>records.map(r=>'<option value="'+prefix+r.id+'">'+recordName(r)+'</option>').join('');
 const own=list(family().records,'');
 if(!freeMode)return own;
 const saved=list(labRecords(),'saved-');
 return (own?'<optgroup label="Saved breeding litters">'+own+'</optgroup>':'')+
  (saved?'<optgroup label="Saved Family lab litters">'+saved+'</optgroup>':'');
}
function drawPicker(){
 const other=findMember(family()[picking.axis==='top'?'side':'top']);
 let choices=sourceMembers(picking.source).filter(m=>m.ref!==other.ref);
 if(!choices.length){picking.source='founders';choices=founders().filter(m=>m.ref!==other.ref)}
 if(!choices.some(m=>m.ref===picking.ref))picking.ref=choices[0].ref;
 const chosen=findMember(picking.ref);
 el('picker-title').textContent='Choose the '+(picking.axis==='top'?'top':'left')+' parent';
 el('picker').innerHTML='<label>Choose a family group<select id="parent-source"><option value="founders">Founder stock</option>'+pickerGroups()+'</select></label><label>Choose an individual<select id="parent-ref">'+choices.map(m=>'<option value="'+m.ref+'">'+m.name+' · '+nameOfG(m.g)+' · '+appearance(m.g)+'</option>').join('')+'</select></label>'+holder('portrait-big',specimen(chosen.g,'adult'))+'<p><b>'+memberLabel(chosen)+'</b> · '+nameOfG(chosen.g)+' · '+appearance(chosen.g)+'</p>'+actButton('Use '+chosen.name+' as '+(picking.axis==='top'?'top':'left')+' parent','apply-parent','','lab-main-action');
 el('parent-source').value=picking.source;el('parent-ref').value=picking.ref;
}
function openPicker(axis){const m=findMember(family()[axis]);picking={axis,source:m.record?(m.saved?'saved-':'')+m.record:'founders',ref:m.ref};drawPicker();el('chooser').showModal();el('parent-source').focus()}
function practice(){
 const r=currentRecord(),baby=currentBaby(r),p=engine().predict(r.brood.topG,r.brood.sideG);
 window.familyPractice.open({species:state.species,generation:r.generation,babies:r.brood.babies,counts:engine().stats(r.brood.babies).counts,cross:p.cells.map(c=>c.g),parents:[r.brood.topG,r.brood.sideG],baby:{id:baby.number,g:baby.g}});
}
// Each guided generation numbers its offspring from 1. The lab assigns unique family
// numbers and retains each original number for classroom problems.
function guidedParent(ref,generation,source,runId){
 if(!ref)return null;
 const id=typeof ref==='string'?ref:ref.id;
 const adult=/^a([0-3])$/.exec(id);
 if(adult)return findMember('f'+adult[1]);
 if(generation!==2)return null;
 let original=typeof ref==='object'?ref.number:null;
 if(!Number.isSafeInteger(original)){
  const match=/^(?:n|g1#)(\d+)$/.exec(id),first=/^f([0-2])$/.exec(id);
  original=match?Number(match[1]):first?source.last?.first?.[Number(first[1])]:null;
 }
 if(!Number.isSafeInteger(original))return null;
 const litter=family().records.find(r=>r.guided?.runId===runId&&r.generation===1
   &&original>=r.guided.first&&original<r.guided.first+r.brood.babies.length);
 if(!litter)return null;
 const baby=litter.brood.babies[original-litter.guided.first];
 return baby.guidedNumber===original?findMember('b'+baby.number):null;
}
function copyGuidedLitter(runId,generation,page,litter,top,side){
 if(!top||!side||top.ref===side.ref||genOf(top,side)!==generation||
    litter?.topG!==top.g||litter?.sideG!==side.g||!Array.isArray(litter.babies)||!litter.babies.length)return null;
 const cells=engine().predict(top.g,side.g).cells,source=litter.babies,first=source[0]?.number;
 if(!Number.isSafeInteger(first)||first<1)return null;
 const valid=source.every((baby,i)=>{
  const cell=cells[baby?.cell];
  return baby&&baby.number===first+i&&cell&&cell.row===baby.row&&cell.col===baby.col
    &&cell.top===baby.top&&cell.side===baby.side&&cell.g===baby.g;
 });
 if(!valid)return null;
 const records=family().records,known=records.find(r=>r.guided?.runId===runId&&r.generation===generation&&r.guided.first===first);
 if(known){return known.top===top.ref&&known.side===side.ref&&known.brood.babies.length===source.length&&
   known.brood.babies.every((b,i)=>b.guidedNumber===source[i].number&&b.cell===source[i].cell)?known:null}
 const last=records.at(-1),start=Math.max(first,(last?.brood.babies.at(-1).number||0)+1);
 const babies=source.map((b,i)=>({number:start+i,g:b.g,top:b.top,side:b.side,row:b.row,col:b.col,cell:b.cell,guidedNumber:b.number}));
 const record={id:(last?.id||0)+1,generation,top:top.ref,side:side.ref,sample:false,
   guided:{runId,generation,litter:page+1,first},brood:{topG:top.g,sideG:side.g,babies}};
 records.push(record);return record;
}
function importGuided(query){
 const key='gw.mythicHatchery.1';let saved;
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 const run=query.get('run'),exp=[saved?.exp,saved?.lastCompleted].find(e=>e&&e.id===state.species&&(!run||e.runId===run));
 if(!exp){guidedNotice='This device has no matching guided family. Choose parents here to start a cross.';return}
 const stages=exp.gen===2?[{g:1,stats:exp.last,picks:exp.last?.picks,selected:exp.last?.selectedNumber,page:exp.last?.reportPage},{g:2,stats:exp.stats,picks:exp.picks,selected:exp.selectedNumber,page:exp.reportPage}]:
   [{g:1,stats:exp.stats,picks:exp.picks,selected:exp.selectedNumber,page:exp.reportPage}];
 if(!stages.some(s=>s.stats?.litters?.length)){
  guidedNotice=stages.some(s=>s.stats?.n)?'This guided save has counts only. In the game, choose “Simulate more” to record individual offspring.':'Generate a guided litter to bring it here, or choose parents here to start a new family.';return;
 }
 if(!exp.runId){
  exp.runId=window.crypto?.randomUUID?.()||'guided-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
  try{localStorage.setItem(key,JSON.stringify(saved))}catch{guidedNotice='This browser could not save the guided family identity. Enable local storage to continue its family here.';return}
 }
 let chosen=null,partial=false;
 for(const stage of stages){
  const {stats,g}=stage;if(!stats?.litters?.length)continue;
  const refs=stats.parents||stage.picks||[],top=guidedParent(refs[0],g,exp,exp.runId),side=guidedParent(refs[1],g,exp,exp.runId);
  const records=stats.litters.map((raw,i)=>copyGuidedLitter(exp.runId,g,i,raw,top,side));
  if(records.some(r=>!r))partial=true;
  const available=records.filter(Boolean);
  if(!available.length)continue;
  const selected=available.find(r=>r.brood.babies.some(b=>b.guidedNumber===stage.selected));
  const record=selected||records[stage.page]||available.at(-1);
  chosen={record,baby:record.brood.babies.find(b=>b.guidedNumber===stage.selected)||record.brood.babies[0]};
 }
 if(chosen){setRecord(chosen.record,chosen.baby);family().view='litter'}
 if(partial||!chosen)guidedNotice='Some guided parents have only summary counts. In the game, generate a new G1 litter and breed from one of its numbered offspring.';
}
function sampleRng(seed){
 let value=seed;
 return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296};
}

function showSample(){
 const f=family();let r=f.records.find(x=>x.sample&&x.generation===2);
 if(!r){
  let base=f.records.find(x=>x.sample&&x.generation===1);
  if(!base)base=addRecord(findMember('f1'),findMember('f2'),12,true,sampleRng(6));
  const first=base.brood.babies[0];r=addRecord(findMember('b'+first.number),findMember('f3'),12,true,sampleRng(10));
 }
 setRecord(r);enter('litter',true);notify('Showing the second generation of a simulated sample family.');
}
function routeLitter(){
 const query=new URLSearchParams(location.search);
 if(!freeMode&&query.get('guided')==='1'){
  importGuided(query);query.delete('guided');query.delete('run');
  if(query.get('mode')==='free'){query.delete('mode');query.delete('legacy')}
  const clean=query.toString();history.replaceState(history.state,'',location.pathname+(clean?'?'+clean:''));
  return;
 }
 const f=family();if(location.hash!=='#litter')return;
 if(freeMode&&!f.records.length)return;
 const last=f.records.at(-1)||addRecord(findMember('f1'),findMember('f2'),12,true,sampleRng(6));
 setRecord(last);f.view='litter';persist();
}
function removeLitterHash(){if(location.hash==='#litter')history.replaceState(history.state,'',location.pathname+location.search)}
function handle(act,v){
 const f=family();
 if(['generate','breed','sample','pick'].includes(act))guidedNotice='';
 if(act==='view'){if(v!=='litter')removeLitterHash();enter(v,true);return}
 if(act==='pick'){openPicker(v);return}
 if(freeMode&&act==='reset-free'){
  const n=f.records.length;
  el('free-reset-detail').textContent='Start a new '+model().name+' family? '+(n?'This removes this species’ '+n+' saved '+(n===1?'litter.':'litters.'):'This resets this species’ parent choices.');
  el('free-reset').showModal();el('keep-family').focus();return;
 }
 if(freeMode&&act==='confirm-free-reset'&&el('free-reset').open){
  el('free-reset').close();state.families[state.species]=startFamily();removeLitterHash();enter('cross',true);
  notify('Started a new '+model().name+' family.');return;
 }
 if(freeMode&&act==='repeat-cross'){
  const original=currentRecord();if(!original)return;
  f.top=original.top;f.side=original.side;f.size=original.brood.babies.length;
  handle('generate');return;
 }
 if(act==='apply-parent'&&picking){const axis=picking.axis,chosen=findMember(picking.ref);if(!chosen)return;
  if(chosen.saved){f.sourceParents??={};f.sourceParents[chosen.ref]={...chosen}}
  f[axis]=chosen.ref;picking=null;el('chooser').close();f.cell=0;render();el('content').querySelector('[data-do="pick"][data-value="'+axis+'"]')?.focus({preventScroll:true});saveAndAnnounce('Parent changed. The Punnett square and predictions have updated.');return}
 if(act==='cell'){f.cell=Number(v);const c=engine().predict(...parents().map(p=>p.g)).cells[f.cell];render();saveAndAnnounce(nameOfG(c.g)+', '+appearance(c.g));return}
 if(act==='generate'){const [top,side]=parents();const r=addRecord(top,side,f.size);setRecord(r);enter('litter',true);notify('Generated '+r.brood.babies.length+' offspring in generation '+r.generation+'.');return}
 if(act==='breed'){const r=currentRecord(),baby=currentBaby(r);f.top='b'+baby.number;if(f.side===f.top)f.side='f3';f.cell=0;removeLitterHash();enter('cross',true);notify('Offspring '+baby.number+' is selected as the top parent. Choose a mate to breed another litter.');return}
 if(!freeMode&&act==='practice'){practice();return}
 if(!freeMode&&act==='sample'){showSample();return}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do],[data-brood-number]');if(!b||b.disabled||refreshFreeState())return;
 if(b.hasAttribute('data-brood-number')){const n=Number(b.dataset.broodNumber);family().baby=n;render();saveAndAnnounce('Selected offspring '+n);el('content').querySelector('[data-brood-number="'+n+'"]')?.focus({preventScroll:true});return}
 const focus=document.activeElement===b;handle(b.dataset.do,b.dataset.value);
 if(focus&&b.dataset.do==='cell')el('content').querySelector('[data-do="cell"][data-value="'+b.dataset.value+'"]')?.focus({preventScroll:true});
});
document.addEventListener('change',e=>{
 const id=e.target.id,val=e.target.value;
 if(refreshFreeState()&&id!=='species')return;
 const f=family();
 if(id==='species'){
  state.species=val;guidedNotice='';removeLitterHash();
  const query=new URLSearchParams(location.search);
  if(query.has('species')){query.set('species',val);history.replaceState(history.state,'',location.pathname+'?'+query.toString()+location.hash)}
  render();saveAndAnnounce('Showing '+model().name+'.');return;
 }
 if(freeMode&&(id==='free-top-g'||id==='free-side-g')){
  if(!/^[012]$/.test(val))return;
  const axis=id==='free-top-g'?'top':'side',other=axis==='top'?f.side:f.top;
  const chosen=founders().find(m=>m.g===Number(val)&&m.ref!==other);
  f[axis]=chosen.ref;f.cell=0;render();el(id).focus({preventScroll:true});
  saveAndAnnounce(chosen.name+' is '+nameOfG(chosen.g)+'. Predictions updated.');return;
 }
 if(id==='size'){f.size=Number(val);saveAndAnnounce('Litter size '+val+'.');return}
 if(id==='record-select'){const r=f.records.find(x=>x.id===Number(val));if(r){removeLitterHash();setRecord(r);render();saveAndAnnounce(recordName(r));el('record-select').focus({preventScroll:true})}return}
 if(id==='parent-source'){picking.source=val;picking.ref=null;drawPicker();el('parent-source').focus()}
 if(id==='parent-ref'){picking.ref=val;drawPicker();el('parent-ref').focus()}
});
document.addEventListener('keydown',e=>{
 if(el('chooser').open||el('free-reset').open)return;
 const current=e.target.closest?.('.lab-cell'),deltas={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]};
 if(current&&deltas[e.key]){e.preventDefault();const n=Number(current.dataset.value),[dr,dc]=deltas[e.key],row=Math.max(0,Math.min(1,Math.floor(n/2)+dr)),col=Math.max(0,Math.min(1,n%2+dc));el('content').querySelector('[data-do="cell"][data-value="'+(row*2+col)+'"]').focus()}
});
el('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Open the lab in its own browser tab to enter fullscreen.')}});
document.addEventListener('fullscreenchange',()=>{const text=document.fullscreenElement?'Exit fullscreen':'Fullscreen';el('fullscreen').setAttribute('aria-label',text);el('fullscreen').querySelector('span').textContent=text});
el('chooser').addEventListener('close',()=>{picking=null});
window.addEventListener('hashchange',()=>{if(location.hash==='#litter'){routeLitter();render()}});
if(freeMode){
 document.title='Saved families · Mythic Hatchery';el('family-app').classList.add('free-mode');
 el('lab-name').textContent='Saved families';el('family-action').textContent='New family';el('family-action').dataset.do='reset-free';
 window.addEventListener('storage',e=>{
  if(e.key===labStore||e.key===null)labFamilies=readLabFamilies();
  if(e.key===store||e.key===null)refreshFreeState();
 });
}
routeLitter();render();persist();
})();
