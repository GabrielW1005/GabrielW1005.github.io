(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const atlas=window.MythicAtlas,math=window.MythicInheritance;
  const species=atlas.species,ids=Object.keys(species),all=[0,1,2],sizes=[4,8,12,16,20];
  const prefix='gw.mythic.atlas.1.',params=new URLSearchParams(location.search);
  const clean=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function read(key){try{return localStorage.getItem(key)}catch{return null}}
  const requested=params.get('species'),recent=read(prefix+'species');
  let id=ids.includes(requested)?requested:ids.includes(recent)?recent:ids[0];
  let savedRaw=null,state,serial=0,picker=null,statsPage=0,expandedSquare=false;
  let genesOpen=matchMedia('(min-width:721px) and (min-height:570px)').matches;
  const shortPhone=matchMedia('(max-width:720px) and (max-height:700px)');
  const shortLandscape=matchMedia('(max-width:720px) and (min-aspect-ratio:1/1) and (max-height:460px)');
  const founder=()=>({number:0,generation:0,g:[1,1,1]});
  function fresh(){return {version:1,view:'cross',indices:[0],top:founder(),side:founder(),cell:0,zoom:null,size:12,records:[],squareAdults:[],record:0,adult:0}}
  function readFamily(raw){
    let data;
    try{data=JSON.parse(raw)}catch{}
    if(data?.version!==1||!Array.isArray(data.records)||!Array.isArray(data.indices)||!data.indices.length)return fresh();
    if(!Array.isArray(data.squareAdults))data.squareAdults=[];
    return data;
  }
  function load(){
    expandedSquare=shortLandscape.matches;
    savedRaw=read(prefix+id);
    state=readFamily(savedRaw);
    statsPage=0;
  }
  function announce(message){$('notice').textContent=message}
  function save(){
    try{const raw=JSON.stringify(state);localStorage.setItem(prefix+id,raw);savedRaw=raw;localStorage.setItem(prefix+'species',id)}
    catch{announce('Local saving is unavailable. Keep this tab open to continue your family.')}
  }
  function refreshIfChanged(){
    if(read(prefix+id)===savedRaw)return false;
    load();window.MythicCustomizer?.close();if($('picker').open)$('picker').close();if($('reset-family').open)$('reset-family').close();render();announce('This family was updated in another tab.');return true;
  }
  const model=()=>species[id],traits=()=>model().traits,trait=i=>traits()[i];
  const upper=i=>trait(i).letter.toUpperCase(),lower=i=>upper(i).toLowerCase();
  const allele=(i,a)=>a===0?upper(i):lower(i);
  const genotype=(i,g)=>[upper(i)+upper(i),upper(i)+lower(i),lower(i)+lower(i)][g];
  const form=(i,g)=>g===2?trait(i).recessive:trait(i).dominant;
  const percent=p=>Number((p*100).toFixed(3))+'%';
  const amount=n=>Number(n.toFixed(2))+'';
  const isPlant=()=>model().kind==='plant';
  const memberName=()=>isPlant()?'Plant':'Adult';
  const membersName=()=>isPlant()?'plants':'adults';
  const batchName=()=>isPlant()?'Seed batch':'Litter';
  const batchPlural=()=>isPlant()?'seed batches':'litters';
  const subject=(p,axis)=>p.number?memberName()+' #'+p.number:axis==='top'?'Founder A':'Founder B';
  const cloneParent=p=>({...p,g:[...p.g]});
  function roleName(axis){
    if(isPlant())return axis==='top'?'Pollen':'Seed';
    return axis==='top'?'Male':'Female';
  }
  function parentLabel(axis){
    if(isPlant())return roleName(axis)+' parent';
    return axis==='top'?'Top parent':'Left parent';
  }
  function nextAdultNumber(){
    const lastLitter=state.records.at(-1), lastSquare=state.squareAdults.at(-1);
    return Math.max(lastLitter?.adults.at(-1)?.number||0,lastSquare?.number||0)+1;
  }
  const nextGeneration=(a,b)=>Math.max(a.generation,b.generation)+1;
  const record=()=>state.records.find(r=>r.id===state.record)||state.records.at(-1);
  const selectedAdult=r=>r.adults.find(a=>a.number===state.adult)||r.adults[0];
  const portrait=g=>atlas.portrait(id,g,'cross-'+(++serial));
  const recName=r=>'G'+r.generation+' · '+batchName()+' '+r.id+' · '+r.adults.length+' '+membersName();
  const geneText=(indices,genotypes)=>indices.map((i,j)=>genotype(i,genotypes[j])).join(' ');
  const gameteText=(indices,gamete)=>indices.map((i,j)=>allele(i,gamete[j])).join('');
  const pictureKey=g=>g.map(n=>Number(n===2)).join('');
  const button=(label,action,value='',classes='button',extra='')=>'<button type="button" class="'+classes+'" data-action="'+action+'" data-value="'+value+'" '+extra+'>'+label+'</button>';
  function title(heading,kicker){return '<div class="eyebrow">'+clean(kicker)+'</div><h1 tabindex="-1">'+clean(heading)+'</h1>'}
  function setRecord(r){
    state.record=r.id;state.adult=r.adults[0].number;statsPage=0;
  }
  function setView(view){
    if(!['cross','litter','stats'].includes(view)||(view!=='cross'&&!state.records.length))return;
    state.view=view;statsPage=0;expandedSquare=view==='cross'&&shortLandscape.matches;
  }
  function recordMenu(){
    return '<label class="record-select">'+batchName()+' <select id="record-select">'+state.records.map(r=>'<option value="'+r.id+'" '+(r===record()?'selected':'')+'>'+recName(r)+'</option>').join('')+'</select></label>';
  }
  function adultText(g){
    return '<div class="adult-traits">'+all.map(i=>'<div><b>'+genotype(i,g[i])+'</b><span>'+clean(trait(i).name)+' · '+clean(form(i,g[i]))+'</span></div>').join('')+'</div>';
  }
  function profile(axis){
    const p=state[axis],role=roleName(axis)+' parent · '+(axis==='top'?'top':'left');
    return '<div class="adult-card '+axis+'"><div class="adult-art" aria-hidden="true">'+portrait(p.g)+'</div><div class="adult-info"><span class="role-label">'+role+'</span><strong>'+subject(p,axis)+'</strong>'+
      (availableSources(axis).length?button('Choose '+memberName().toLowerCase(),'pick',axis,'text-btn','aria-label="Choose '+(isPlant()?'a plant':'an adult')+' for the '+roleName(axis).toLowerCase()+' parent"'):'')+'</div></div>';
  }
  function traitChooser(){
    return '<div class="trait-block"><span class="trait-label">Track 1–3 traits</span><div class="trait-toggles">'+all.map(i=>{
      const on=state.indices.includes(i);
      return button('<span aria-hidden="true" class="tick">'+(on?'✓':'＋')+'</span>'+clean(trait(i).name),'trait',i,'trait-toggle','aria-pressed="'+on+'"'+(on&&state.indices.length===1?' disabled':''));
    }).join('')+'</div></div>';
  }
  function parentSettings(){
    const select=(axis,i)=>'<select id="'+axis+'-'+i+'" class="'+axis+'" data-axis="'+axis+'" data-locus="'+i+'" aria-label="'+parentLabel(axis)+' '+clean(trait(i).name)+' genotype">'+all.map(g=>'<option value="'+g+'" '+(state[axis].g[i]===g?'selected':'')+'>'+genotype(i,g)+'</option>').join('')+'</select>';
    return '<div class="settings"><div class="gene-row head"><span>Genotype</span><span>'+parentLabel('top')+'</span><span>'+parentLabel('side')+'</span></div>'+state.indices.map(i=>
      '<div class="gene-row"><span class="locus">'+clean(trait(i).name)+'</span>'+select('top',i)+select('side',i)+'</div>').join('')+'</div>';
  }
  function traitKey(){
    return '<div class="trait-key" aria-label="Allele and appearance key"><div class="trait-key-head"><span>Dominant allele</span><span>Recessive allele</span></div>'+state.indices.map(i=>'<div><span><b>'+upper(i)+'</b> · '+clean(trait(i).dominant)+'</span><span><b>'+lower(i)+'</b> · '+clean(trait(i).recessive)+'</span></div>').join('')+'</div>';
  }
  function selectedGenotype(q){
    const trackedGenes=q.s.cells[state.cell];
    const setTracked=genes=>{
      state.indices.forEach((locus,j)=>{genes[locus]=trackedGenes[j]});
      return genes;
    };
    if(state.indices.length===3){
      delete state.representatives;
      return setTracked(new Array(3));
    }
    // Cache only this cross. Each untracked locus segregates independently of the chosen box.
    const key=[state.top.number,...state.top.g,state.side.number,...state.side.g,...state.indices].join(',');
    if(state.representatives?.key!==key)state.representatives={key,cells:{}};
    const cells=state.representatives.cells;
    if(!cells[state.cell])cells[state.cell]=setTracked(math.breed(state.top.g,state.side.g));
    return [...cells[state.cell]];
  }
  function familyTree(q){
    const genotype=selectedGenotype(q);
    const traits=all.map(i=>clean(form(i,genotype[i]))).join(' · ');
    const promote=axis=>button('Use as '+roleName(axis).toLowerCase()+' parent','promote',axis,'button '+axis);
    return '<div class="family-tree" role="group" aria-label="Parents and selected offspring">'+
      '<div class="pair">'+profile('top')+'<span class="times" aria-hidden="true">×</span>'+profile('side')+'</div>'+
      '<div class="tree-lines tree-connector" aria-hidden="true"><span></span></div>'+
      '<div class="tree-child square-offspring" data-genotype="'+genotype.join(',')+'">'+
      '<button type="button" class="offspring-art" data-enlarge-family data-action="enlarge-family" aria-label="Enlarge selected offspring and family tree">'+portrait(genotype)+'<span class="tree-enlarge-cue">Enlarge</span></button>'+
      '<div class="offspring-info"><div class="offspring-heading"><strong class="offspring-label">'+(isPlant()?'Selected offspring plant':'Selected offspring')+'</strong>'+
      '<span class="square-location">Row '+(q.row+1)+' · Column '+(q.col+1)+'</span></div>'+
      '<span class="offspring-genes">'+geneText(all,genotype)+'</span><span class="offspring-features">'+traits+'</span>'+
      (state.indices.length<3?'<small class="untracked-note">Other traits are sampled from these parents.</small>':'')+
      '<div class="promote-actions offspring-actions">'+promote('top')+promote('side')+'</div></div></div></div>';
  }
  function promoteSquare(axis){
    if(axis!=='top'&&axis!=='side')return;
    const q=currentSquare();
    const ref=p=>({number:p.number,generation:p.generation,g:[...p.g]});
    const candidate={
      number:nextAdultNumber(),generation:nextGeneration(state.top,state.side),g:selectedGenotype(q),
      source:'square',cellOrigin:{row:q.row+1,column:q.col+1,indices:[...state.indices],male:ref(state.top),female:ref(state.side)}
    };
    state.squareAdults.push(candidate);
    useParent(axis,candidate);
    announce('The offspring from row '+(q.row+1)+', column '+(q.col+1)+' is now the '+roleName(axis).toLowerCase()+' parent, '+memberName().toLowerCase()+' #'+candidate.number+'. The square now shows the next cross.');
  }
  function crossControls(q){
    const g=nextGeneration(state.top,state.side);
    const chooseSize='<label class="litter-size">'+(isPlant()?'Seeds':'Litter size')+' <select id="litter-size">'+sizes.map(n=>'<option value="'+n+'" '+(n===state.size?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
    return '<section class="panel cross-panel"><div class="eyebrow">Generation '+g+' · '+clean(model().name)+'</div><div class="section-head"><h1 tabindex="-1">Plan a cross</h1>'+
      '<div class="panel-actions">'+button('Customize','customize','','button customize-button','aria-label="Customize '+(isPlant()?'plants':'creatures')+'"')+button('New family','reset-open','','text-btn')+'</div></div>'+traitChooser()+familyTree(q)+
      '<details id="gene-controls" class="gene-controls" '+(genesOpen?'open':'')+'><summary>Parent genotypes &amp; allele key</summary><div class="gene-controls-body">'+parentSettings()+traitKey()+'</div></details>'+
      '<div class="actions">'+chooseSize+button(isPlant()?'Pollinate':'Breed litter','breed','','primary')+button(isPlant()?'Plant cross goal':'Breeding goal','goal')+'</div></section>';
  }
  function currentSquare(){
    const s=math.square(state.top.g,state.side.g,state.indices),n=s.topGametes.length;
    state.cell=Math.max(0,Math.min(s.cells.length-1,Number(state.cell)||0));
    const row=Math.floor(state.cell/n),col=state.cell%n;
    const zoom=n===8&&(state.zoom===null?window.matchMedia('(max-width:720px), (max-height:650px)').matches:state.zoom);
    return {s,n,row,col,zoom,visible:zoom?4:n,startRow:zoom?4*Math.floor(row/4):0,startCol:zoom?4*Math.floor(col/4):0};
  }
  function inherited(i,u,v){
    const top='<span class="from-top">'+allele(i,u)+'</span>',side='<span class="from-side">'+allele(i,v)+'</span>';
    return '<span class="pairgene">'+(u<=v?top+side:side+top)+'</span>';
  }
  function squareTools(q){
    let right='';
    if(q.n===8){
      if(q.zoom)right='<select id="quadrant" aria-label="Rows and columns to display">'+['Rows 1–4 · cols 1–4','Rows 1–4 · cols 5–8','Rows 5–8 · cols 1–4','Rows 5–8 · cols 5–8'].map((name,i)=>'<option value="'+i+'" '+(q.startRow/2+q.startCol/4===i?'selected':'')+'>'+name+'</option>').join('')+'</select>';
      right+=button(q.zoom?'Full 8×8':'Zoom 4×4','zoom');
    }
    return '<div class="matrix-tools"><span><span class="axis-top">'+(isPlant()?'Pollen parent':'Top gametes')+' ↓</span> · <span class="axis-side">'+(isPlant()?'Seed parent':'Left gametes')+' →</span></span><div class="line">'+right+'</div></div>';
  }
  function matrix(q){
    const indices=state.indices,{s,n,visible:k,startRow:r0,startCol:c0}=q;
    let grid='<div class="matrix-wrap"><div class="matrix n'+k+(indices.length===3?' triple':'')+'" style="--n:'+k+'" role="group" aria-label="'+n+' by '+n+' Punnett square. Use arrow keys to move between boxes."><span class="corner" aria-hidden="true">×</span>';
    for(let c=c0;c<c0+k;c++)grid+='<span class="headletter top'+(c===q.col?' lit':'')+'" title="Column '+(c+1)+'">'+gameteText(indices,s.topGametes[c])+'</span>';
    for(let r=r0;r<r0+k;r++){
      grid+='<span class="headletter side'+(r===q.row?' lit':'')+'" title="Row '+(r+1)+'">'+gameteText(indices,s.sideGametes[r])+'</span>';
      for(let c=c0;c<c0+k;c++){
        const num=r*n+c,active=num===state.cell,genes=indices.map((i,j)=>inherited(i,s.topGametes[c][j],s.sideGametes[r][j])).join('');
        const label='Row '+(r+1)+', column '+(c+1)+'. '+geneText(indices,s.cells[num])+'. '+s.cells[num].map((g,j)=>form(indices[j],g)).join(', ');
        grid+=button(genes,'cell',num,'cell','aria-label="'+clean(label)+'" aria-pressed="'+active+'" tabindex="'+(active?0:-1)+'"');
      }
    }
    return grid+'</div></div>';
  }
  function cellDetail(q){
    const {s,n,row,col}=q,idx=state.indices,genes=s.cells[state.cell];
    const appearanceProbability=math.probability(state.top.g,state.side.g,idx,genes.map(g=>Number(g===2)));
    const details=idx.map((i,j)=>'<span><b>'+genotype(i,genes[j])+'</b> '+clean(form(i,genes[j]))+'</span>').join('');
    return '<div class="selected-detail selected-summary"><div>'+
      '<p><b>Row '+(row+1)+' · Column '+(col+1)+'</b> &nbsp; <span class="from-top">'+gameteText(idx,s.topGametes[col])+'</span> + <span class="from-side">'+gameteText(idx,s.sideGametes[row])+'</span></p>'+
      '<p class="detail-loci">'+details+'</p><p class="detail-stat">Chance of this '+(idx.length===1?'appearance':'trait combination')+' <b>'+Math.round(appearanceProbability*n*n)+'/'+(n*n)+' ('+percent(appearanceProbability)+')</b> · This box 1/'+(n*n)+'</p></div></div>';
  }
  function crossPage(){
    const q=currentSquare();
    const expandLabel=shortLandscape.matches?(expandedSquare?'Edit cross':'Show square'):(expandedSquare?'Show parents':'Expand square');
    return crossControls(q)+'<section class="matrix-panel"><div class="matrix-head"><h2>Punnett square</h2><div class="line">'+button(expandLabel,'expand-square','','button phone-square','aria-expanded="'+expandedSquare+'"')+'<b>'+q.n+' × '+q.n+'</b><button class="button help" type="button" data-square-help="'+state.indices.length+'" data-square-species="'+id+'" data-square-loci="'+state.indices.join(',')+'" aria-label="How to read this square">?</button></div></div>'+
      squareTools(q)+matrix(q)+cellDetail(q)+'</section>';
  }
  function breed(top,side,indices,size){
    if(top.number&&top.number===side.number)return;
    const last=state.records.at(-1),first=nextAdultNumber();
    const generation=nextGeneration(top,side);
    const adults=Array.from({length:size},(_,j)=>({number:first+j,g:math.breed(top.g,side.g),generation}));
    const group={id:(last?.id||0)+1,generation,top:cloneParent(top),side:cloneParent(side),indices:[...indices],adults};
    state.records.push(group);setRecord(group);setView('litter');
    announce(batchName()+' '+group.id+' has '+size+' '+membersName()+' in generation '+generation+'.');
  }
  function gallery(r,a){
    const symbols=new Map();let defs='';
    for(const adult of r.adults){
      const k=pictureKey(adult.g);if(symbols.has(k))continue;
      const svg=portrait(adult.g),vb=svg.match(/\bviewBox=["']([^"']+)["']/)?.[1]||'0 0 320 240';
      const symbolId='family-symbol-'+(++serial);symbols.set(k,{symbolId,vb});
      defs+=svg.replace(/^\s*<svg\b[^>]*>/,'<symbol id="'+symbolId+'" viewBox="'+vb+'">').replace(/<\/svg>\s*$/,'</symbol>');
    }
    const cols=r.adults.length===20?5:4,rows=Math.ceil(r.adults.length/cols);
    const cards=r.adults.map(adult=>{
      const use=symbols.get(pictureKey(adult.g));
      const image='<svg aria-hidden="true" viewBox="'+use.vb+'"><use href="#'+use.symbolId+'" width="100%" height="100%"/></svg>';
      return button(image+'<strong>#'+adult.number+'</strong>','inspect',adult.number,'gallery-adult','aria-pressed="'+(a.number===adult.number)+'" aria-label="'+memberName()+' '+adult.number+', '+clean(all.map(i=>form(i,adult.g[i])).join(', '))+'"');
    }).join('');
    return '<section class="gallery"><div class="gallery-head"><h2>'+(isPlant()?'Seed-grown plants':'Whole litter')+'</h2>'+recordMenu()+'</div><div class="gallery-grid" style="--cols:'+cols+';--rows:'+rows+'"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+defs+'</defs></svg>'+cards+'</div></section>';
  }
  function litterPage(){
    const r=record(),a=selectedAdult(r);
    const station=axis=>{
      const other=axis==='top'?state.side:state.top,disabled=other.number===a.number;
      return button('Use as '+roleName(axis).toLowerCase()+' parent','reuse-'+axis,'','button '+axis,disabled?'disabled title="Already selected as the other parent"':'');
    };
    return gallery(r,a)+'<section class="panel selected-panel">'+title(memberName()+' #'+a.number,'Generation '+r.generation+' · '+model().name)+(isPlant()?'<p class="notes plant-seed-note">Each seed is shown as a mature plant.</p>':'')+
      '<div class="trait-portrait" aria-hidden="true">'+portrait(a.g)+'</div>'+adultText(a.g)+
      '<div class="actions reuse">'+station('top')+station('side')+'</div><div class="actions">'+button('Repeat this cross','repeat')+button('View statistics','view','stats')+'</div></section>';
  }
  function statsPageHTML(){
    const r=record(),idx=r.indices,n=r.adults.length,k=2**idx.length,selected=selectedAdult(r);
    const pageSize=window.matchMedia('(max-width:720px), (max-height:650px)').matches?4:8;
    const pages=Math.ceil(k/pageSize);statsPage=Math.min(statsPage,pages-1);
    const tally=Array(k).fill(0);
    for(const a of r.adults){const code=idx.reduce((v,i)=>v*2+Number(a.g[i]===2),0);tally[code]++}
    let rows='';
    for(let outcome=statsPage*pageSize;outcome<Math.min(k,(statsPage+1)*pageSize);outcome++){
      const pattern=idx.map((_,j)=>(outcome>>(idx.length-1-j))&1),p=math.probability(r.top.g,r.side.g,idx,pattern);
      const label=idx.map((i,j)=>pattern[j]?trait(i).recessive:trait(i).dominant).map(clean).join(' · ');
      rows+='<tr><th scope="row">'+label+'</th><td class="num">'+amount(n*p)+' · '+percent(p)+'</td><td class="num">'+tally[outcome]+' · '+percent(tally[outcome]/n)+'</td></tr>';
    }
    const pager=pages===1?'':'<div class="table-pager">'+button('Previous','stats-prev','','button',statsPage===0?'disabled':'')+'<span>'+(statsPage*pageSize+1)+'–'+Math.min(k,(statsPage+1)*pageSize)+' of '+k+' combinations</span>'+button('Next','stats-next','','button',statsPage===pages-1?'disabled':'')+'</div>';
    const pairDescription='<p class="sub"><b>'+(isPlant()?'Pollen parent':'Top')+'</b> '+subject(r.top,'top')+' · '+geneText(idx,idx.map(i=>r.top.g[i]))+'<br><b>'+(isPlant()?'Seed parent':'Left')+'</b> '+subject(r.side,'side')+' · '+geneText(idx,idx.map(i=>r.side.g[i]))+'</p>';
    return '<section class="panel stats-intro">'+title(batchName()+' statistics','Generation '+r.generation+' · '+model().name)+recordMenu()+pairDescription+
      '<div class="trait-portrait" aria-hidden="true">'+portrait(selected.g)+'</div><div class="actions">'+button('See all '+n+' '+membersName(),'view','litter','primary')+button('Repeat this cross','repeat')+'</div></section>'+
      '<section class="stats-panel"><div><h2>Expected and observed</h2><p class="notes">Counts and percentages for '+n+' '+membersName()+'. Expected count = probability × '+n+'.</p></div><table class="stats-table"><thead><tr><th scope="col">'+(idx.length===1?'Appearance':'Trait combination')+'</th><th scope="col">Expected</th><th scope="col">Observed</th></tr></thead><tbody>'+rows+'</tbody></table>'+pager+'</section>';
  }
  function render(){
    if(state.view!=='cross'&&!state.records.length)state.view='cross';
    $('species').value=id;$('guide').href='../traits/?from=crosses&species='+encodeURIComponent(id);
    $('main').className=state.view+(state.view==='cross'&&expandedSquare?' expanded-square':'');$('main').innerHTML=state.view==='cross'?crossPage():state.view==='litter'?litterPage():statsPageHTML();
    $('saved-families').hidden=isPlant();
    $('tabs').innerHTML=['cross','litter','stats'].map((v,i)=>button(['Cross',batchName(),'Statistics'][i],'view',v,'tab'+(state.view===v?' active':''),(state.view===v?'aria-current="page" ':'')+(!state.records.length&&v!=='cross'?'disabled':''))).join('');
  }
  function parentSources(){
    const groups=state.records.map(r=>({key:String(r.id),label:recName(r),adults:r.adults}));
    if(state.squareAdults.length)groups.push({key:'squares',label:(isPlant()?'Plants':'Adults')+' from selected squares',adults:state.squareAdults});
    return groups;
  }
  function pickable(recordId,axis){
    const group=parentSources().find(v=>v.key===String(recordId));
    const other=axis==='top'?state.side:state.top;
    return group?group.adults.filter(a=>a.number!==other.number):[];
  }
  function availableSources(axis){
    const other=axis==='top'?state.side:state.top;
    return parentSources().filter(group=>group.adults.some(a=>a.number!==other.number));
  }

  function renderPicker(){
    if(!picker)return;
    const {axis}=picker,available=pickable(picker.record,axis);
    const chosen=available.find(a=>a.number===picker.number)||available[0];
    if(!chosen)return;
    picker.number=chosen.number;
    $('picker-title').textContent='Choose the '+roleName(axis).toLowerCase()+' parent';
    $('picker-body').innerHTML='<label class="dialog-field">Choose from<select id="picker-record">'+availableSources(axis).map(group=>'<option value="'+group.key+'" '+(group.key===String(picker.record)?'selected':'')+'>'+group.label+'</option>').join('')+
      '</select></label><label class="dialog-field">'+memberName()+'<select id="picker-adult">'+available.map(a=>'<option value="'+a.number+'" '+(a.number===chosen.number?'selected':'')+'>#'+a.number+' · '+geneText(all,a.g)+'</option>').join('')+
      '</select></label><div class="picker-art" aria-hidden="true">'+portrait(chosen.g)+'</div>'+adultText(chosen.g)+button('Use '+memberName().toLowerCase()+' #'+chosen.number,'pick-apply','','primary');
  }
  function useParent(axis,a){
    if(!a||(axis==='top'?state.side:state.top).number===a.number)return;
    state[axis]=cloneParent(a);state.cell=0;setView('cross');announce(memberName()+' '+a.number+' is the '+roleName(axis).toLowerCase()+' parent.');
  }
  function changeSpecies(next){
    if(!ids.includes(next))return;id=next;load();
    const query=new URLSearchParams(location.search);query.set('species',id);query.delete('count');
    history.replaceState(null,'',location.pathname+'?'+query.toString()+location.hash);
  }
  function customize(){
    const baselines=new Map([[id,savedRaw]]);
    function scene(speciesId){
      if(!ids.includes(speciesId))return;
      const stored=read(prefix+speciesId);
      baselines.set(speciesId,stored);
      const family=speciesId===id?state:readFamily(stored);
      return {top:[...family.top.g],side:[...family.side.g],indices:[...family.indices]};
    }
    window.MythicCustomizer.open({
      speciesId:id,...scene(id),onSelectSpecies:scene,
      onApply(selection){
        if(!ids.includes(selection.speciesId))return;
        if(read(prefix+selection.speciesId)!==baselines.get(selection.speciesId)){
          refreshIfChanged();announce('Another tab updated this family. Open Customize again to edit its latest parents.');return;
        }
        if(selection.speciesId!==id)changeSpecies(selection.speciesId);
        let changed=selection.indices.join(',')!==state.indices.join(',');
        for(const axis of ['top','side']){
          const incoming=selection[axis];
          if(incoming.some((g,i)=>g!==state[axis].g[i])){
            state[axis]={...founder(),g:[...incoming]};
            changed=true;
          }
        }
        if(changed){
          state.indices=[...selection.indices];state.cell=0;state.zoom=null;
        }
        setView('cross');render();save();
        refocus('[data-action="customize"]');announce('The square now tracks '+state.indices.map(i=>trait(i).name).join(', ')+'.');
      }
    });
  }
  function act(action,val){
    if(action==='enlarge-family'){
      const q=currentSquare();
      window.MythicFamilyPortrait.open({
        speciesId:id,male:{name:subject(state.top,'top'),g:[...state.top.g]},
        female:{name:subject(state.side,'side'),g:[...state.side.g]},offspring:selectedGenotype(q),
        indices:[...state.indices],row:q.row+1,column:q.col+1
      },document.querySelector('[data-enlarge-family]'));
      return;
    }
    if(action==='customize'){customize();return}
    if(action==='promote'){promoteSquare(val);return}

    if(action==='view'){setView(val);return}
    if(action==='reset-open'){
      const n=state.records.length;
      const squareCount=state.squareAdults.length;
      const items=[];
      if(n)items.push(n+' recorded '+(n===1?batchName().toLowerCase():batchPlural()));
      if(squareCount)items.push(squareCount+' saved '+(squareCount===1?memberName().toLowerCase():membersName())+' from selected squares');
      $('reset-description').textContent='Start a new '+model().name+' family? '+(items.length?'This clears '+items.join(' and ')+' for this species on this device.':'This resets your parent and trait selections for this species.');
      $('reset-family').showModal();$('keep-family').focus();return;
    }
    if(action==='reset-confirm'&&$('reset-family').open){$('reset-family').close();state=fresh();statsPage=0;announce('New '+model().name+' family started.');return}
    if(action==='trait'){
      const t=Number(val),exists=state.indices.includes(t);
      if(!all.includes(t)||(exists&&state.indices.length===1))return;
      state.indices=exists?state.indices.filter(i=>i!==t):state.indices.concat(t).sort((a,b)=>a-b);
      state.cell=0;return;
    }
    if(action==='expand-square'){expandedSquare=!expandedSquare;return}
    if(action==='cell'){state.cell=Number(val);if(shortPhone.matches)genesOpen=false;return}
    if(action==='zoom'){state.zoom=!currentSquare().zoom;return}
    if(action==='goal'){window.MythicGoals.open({speciesId:id,indices:[...state.indices],top:[...state.top.g],side:[...state.side.g]});return}
    if(action==='breed'){breed(state.top,state.side,state.indices,state.size);return}
    if(action==='inspect'){state.adult=Number(val);return}
    if(action==='repeat'){const r=record();if(!r)return;state.top=cloneParent(r.top);state.side=cloneParent(r.side);state.indices=[...r.indices];state.size=r.adults.length;state.cell=0;breed(state.top,state.side,state.indices,state.size);return}
    if(action==='reuse-top'||action==='reuse-side'){useParent(action==='reuse-top'?'top':'side',selectedAdult(record()));return}
    if(action==='stats-prev'){statsPage=Math.max(0,statsPage-1);return}
    if(action==='stats-next'){statsPage++;return}
    if(action==='pick'){
      const current=state[val],groups=availableSources(val);
      const group=groups.find(v=>v.adults.some(a=>a.number===current.number))||groups.find(v=>v.key===String(state.record))||groups.at(-1);
      if(!group)return;
      picker={axis:val,record:group.key,number:current.number};
      renderPicker();$('picker').showModal();$('picker-record').focus();return;
    }
    if(action==='pick-apply'&&picker){const a=pickable(picker.record,picker.axis).find(a=>a.number===picker.number);useParent(picker.axis,a);$('picker').close()}
  }
  function refocus(selector){const target=document.querySelector(selector);if(target&&!target.disabled)target.focus({preventScroll:true})}
  document.addEventListener('click',e=>{
    if(e.target.closest('#gene-controls > summary')){
      e.preventDefault();
      const details=$('gene-controls');
      genesOpen=!details.open;
      details.open=genesOpen;
      return;
    }
    const b=e.target.closest('[data-action]');if(!b||!b.closest('#main,#tabs,#picker,#reset-family')||b.disabled||refreshIfChanged())return;
    const {action,value}=b.dataset,focused=b===document.activeElement;
    act(action,value);
    if(action==='goal'||action==='pick'||action==='reset-open'||action==='customize'||action==='enlarge-family')return;
    render();save();
    if(focused){if(['view','breed','repeat','promote','reuse-top','reuse-side','pick-apply','reset-confirm'].includes(action))refocus('#main h1');else refocus('[data-action="'+action+'"][data-value="'+value+'"]')}
  });
  document.addEventListener('change',e=>{
    const control=e.target,value=control.value;
    if(refreshIfChanged()&&control.id!=='species')return;
    if(control.id==='species'){changeSpecies(value);render();save();return}
    if(control.id==='picker-record'||control.id==='picker-adult'){if(!picker)return;if(control.id==='picker-record'){picker.record=value;picker.number=0}else picker.number=Number(value);renderPicker();refocus('#'+control.id);return}
    if(control.dataset.axis){
      const axis=control.dataset.axis,i=Number(control.dataset.locus),g=Number(value);
      if(!['top','side'].includes(axis)||!all.includes(i)||!all.includes(g))return;
      const replacement=founder();replacement.g=[...state[axis].g];replacement.g[i]=g;state[axis]=replacement;
      announce('Updated '+(axis==='top'?'top':'left')+' founder genotype for '+trait(i).name+'.');
    }else if(control.id==='quadrant'){
      const area=Number(value),q=currentSquare();state.cell=(4*Math.floor(area/2)+q.row%4)*8+4*(area%2)+q.col%4;
    }else if(control.id==='record-select'){
      const r=state.records.find(r=>r.id===Number(value));if(r)setRecord(r);
    }else if(control.id==='litter-size'){if(sizes.includes(Number(value)))state.size=Number(value)}
    else return;
    render();save();refocus('#'+control.id);
  });
  document.addEventListener('keydown',e=>{
    if(!e.target.closest?.('.cell')||e.altKey||e.ctrlKey||e.metaKey)return;
    const directions={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]};
    if(!directions[e.key])return;e.preventDefault();if(refreshIfChanged())return;
    if(shortPhone.matches)genesOpen=false;
    const q=currentSquare(),[dr,dc]=directions[e.key],clamp=n=>Math.max(0,Math.min(q.n-1,n));
    state.cell=clamp(q.row+dr)*q.n+clamp(q.col+dc);render();save();refocus('[data-action="cell"][data-value="'+state.cell+'"]');
  });
  document.addEventListener('toggle',e=>{
    if(e.target.id==='gene-controls'&&e.target.isConnected)genesOpen=e.target.open;
  },true);
  $('picker').addEventListener('close',()=>{picker=null});
  $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{announce('Open this page in its own browser tab to enter fullscreen.')}});
  document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';$('fullscreen').setAttribute('aria-label',label);$('fullscreen').title=label});
  window.matchMedia('(max-width:720px), (max-height:650px)').addEventListener('change',()=>{if(state)render()});
  shortLandscape.addEventListener('change',()=>{expandedSquare=shortLandscape.matches;if(state?.view==='cross')render()});
  window.addEventListener('storage',e=>{if(e.key===prefix+id||e.key===null)refreshIfChanged()});
  atlas.appendSpeciesOptions($('species'));
  load();
  const count=Number(params.get('count'));
  if([1,2,3].includes(count)){
    state.indices=all.slice(0,count);state.cell=0;state.view='cross';state.zoom=null;
    params.delete('count');const rest=params.toString();history.replaceState(null,'',location.pathname+(rest?'?'+rest:'')+location.hash);
  }
  render();save();
})();
