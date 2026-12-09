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
  const founder=()=>({number:0,generation:0,g:[1,1,1]});
  function fresh(){return {version:1,view:'cross',indices:[0],top:founder(),side:founder(),cell:0,zoom:null,size:12,records:[],record:0,adult:0}}
  function load(){
    expandedSquare=false;
    savedRaw=read(prefix+id);let data;
    try{data=JSON.parse(savedRaw)}catch{}
    state=data?.version===1&&Array.isArray(data.records)&&Array.isArray(data.indices)&&data.indices.length?data:fresh();
    statsPage=0;
  }
  function announce(message){$('notice').textContent=message}
  function save(){
    try{const raw=JSON.stringify(state);localStorage.setItem(prefix+id,raw);savedRaw=raw;localStorage.setItem(prefix+'species',id)}
    catch{announce('Local saving is unavailable. Keep this tab open to continue your family.')}
  }
  function refreshIfChanged(){
    if(read(prefix+id)===savedRaw)return false;
    load();if($('picker').open)$('picker').close();if($('reset-family').open)$('reset-family').close();render();announce('This family was updated in another tab.');return true;
  }
  const model=()=>species[id],traits=()=>model().traits,trait=i=>traits()[i];
  const upper=i=>trait(i).letter.toUpperCase(),lower=i=>upper(i).toLowerCase();
  const allele=(i,a)=>a===0?upper(i):lower(i);
  const genotype=(i,g)=>[upper(i)+upper(i),upper(i)+lower(i),lower(i)+lower(i)][g];
  const form=(i,g)=>g===2?trait(i).recessive:trait(i).dominant;
  const percent=p=>Number((p*100).toFixed(3))+'%';
  const amount=n=>Number(n.toFixed(2))+'';
  const subject=(p,axis)=>p.number?'Adult #'+p.number:axis==='top'?'Founder A':'Founder B';
  const cloneParent=p=>({number:p.number,generation:p.generation,g:[...p.g]});
  const nextGeneration=(a,b)=>Math.max(a.generation,b.generation)+1;
  const record=()=>state.records.find(r=>r.id===state.record)||state.records.at(-1);
  const selectedAdult=r=>r.adults.find(a=>a.number===state.adult)||r.adults[0];
  const portrait=g=>atlas.portrait(id,g,'cross-'+(++serial));
  const recName=r=>'G'+r.generation+' · Litter '+r.id+' · '+r.adults.length+' adults';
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
    state.view=view;statsPage=0;expandedSquare=false;
  }
  function recordMenu(){
    return '<label class="record-select">Litter <select id="record-select">'+state.records.map(r=>'<option value="'+r.id+'" '+(r===record()?'selected':'')+'>'+recName(r)+'</option>').join('')+'</select></label>';
  }
  function adultText(g){
    return '<div class="adult-traits">'+all.map(i=>'<div><b>'+genotype(i,g[i])+'</b><span>'+clean(trait(i).name)+' · '+clean(form(i,g[i]))+'</span></div>').join('')+'</div>';
  }
  function profile(axis){
    const p=state[axis],role=axis==='top'?'Top parent':'Left parent';
    return '<div class="adult-card '+axis+'"><div class="adult-art" aria-hidden="true">'+portrait(p.g)+'</div><div class="adult-info"><span class="role-label">'+role+'</span><strong>'+subject(p,axis)+'</strong>'+
      (state.records.length?button('Choose adult','pick',axis,'text-btn','aria-label="Choose an adult for the '+role.toLowerCase()+'"'):'')+'</div></div>';
  }
  function traitChooser(){
    return '<div class="trait-block"><span class="trait-label">Track 1–3 traits</span><div class="trait-toggles">'+all.map(i=>{
      const on=state.indices.includes(i);
      return button('<span aria-hidden="true" class="tick">'+(on?'✓':'＋')+'</span>'+clean(trait(i).name),'trait',i,'trait-toggle','aria-pressed="'+on+'"'+(on&&state.indices.length===1?' disabled':''));
    }).join('')+'</div></div>';
  }
  function parentSettings(){
    const select=(axis,i)=>'<select id="'+axis+'-'+i+'" class="'+axis+'" data-axis="'+axis+'" data-locus="'+i+'" aria-label="'+(axis==='top'?'Top':'Left')+' parent '+clean(trait(i).name)+' genotype">'+all.map(g=>'<option value="'+g+'" '+(state[axis].g[i]===g?'selected':'')+'>'+genotype(i,g)+'</option>').join('')+'</select>';
    return '<div class="settings"><div class="gene-row head"><span>Genotype</span><span>Top parent</span><span>Left parent</span></div>'+state.indices.map(i=>
      '<div class="gene-row"><span class="locus">'+clean(trait(i).name)+'</span>'+select('top',i)+select('side',i)+'</div>').join('')+'</div>';
  }
  function traitKey(){
    return '<div class="trait-key" aria-label="Allele and appearance key"><div class="trait-key-head"><span>Dominant allele</span><span>Recessive allele</span></div>'+state.indices.map(i=>'<div><span><b>'+upper(i)+'</b> · '+clean(trait(i).dominant)+'</span><span><b>'+lower(i)+'</b> · '+clean(trait(i).recessive)+'</span></div>').join('')+'</div>';
  }
  function crossControls(){
    const g=nextGeneration(state.top,state.side);
    const chooseSize='<label class="litter-size">Litter size <select id="litter-size">'+sizes.map(n=>'<option value="'+n+'" '+(n===state.size?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
    return '<section class="panel cross-panel"><div class="eyebrow">Generation '+g+' · '+clean(model().name)+'</div><div class="section-head"><h1 tabindex="-1">Plan a cross</h1>'+button('New family','reset-open','','text-btn')+'</div>'+traitChooser()+
      '<div class="pair">'+profile('top')+'<span class="times" aria-hidden="true">×</span>'+profile('side')+'</div>'+parentSettings()+traitKey()+
      '<div class="actions">'+chooseSize+button('Breed litter','breed','','primary')+button('Breeding goal','goal')+'</div></section>';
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
    return '<div class="matrix-tools"><span><span class="axis-top">Top gametes ↓</span> · <span class="axis-side">Left gametes →</span></span><div class="line">'+right+'</div></div>';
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
    // Untracked traits use a possible outcome from the same real parent genotypes.
    const displayed=math.square(state.top.g,state.side.g,all).cells[0].slice();
    idx.forEach((i,j)=>displayed[i]=genes[j]);
    const appearanceProbability=math.probability(state.top.g,state.side.g,idx,genes.map(g=>Number(g===2)));
    const details=idx.map((i,j)=>'<span><b>'+genotype(i,genes[j])+'</b> '+clean(form(i,genes[j]))+'</span>').join('');
    return '<div class="selected-detail"><div class="possible" title="One possible adult. Traits outside this square can vary." aria-hidden="true">'+portrait(displayed)+'</div><div>'+
      '<p><b>Row '+(row+1)+' · Column '+(col+1)+'</b> &nbsp; <span class="from-top">'+gameteText(idx,s.topGametes[col])+'</span> + <span class="from-side">'+gameteText(idx,s.sideGametes[row])+'</span></p>'+
      '<p class="detail-loci">'+details+'</p><p class="detail-stat">Chance of this '+(idx.length===1?'appearance':'trait combination')+' <b>'+Math.round(appearanceProbability*n*n)+'/'+(n*n)+' ('+percent(appearanceProbability)+')</b> · This box 1/'+(n*n)+'</p></div></div>';
  }
  function crossPage(){
    const q=currentSquare();
    return crossControls()+'<section class="matrix-panel"><div class="matrix-head"><h2>Punnett square</h2><div class="line">'+button(expandedSquare?'Show parents':'Expand square','expand-square','','button phone-square','aria-expanded="'+expandedSquare+'"')+'<b>'+q.n+' × '+q.n+'</b><button class="button help" type="button" data-square-help="'+state.indices.length+'" aria-label="How to read this square">?</button></div></div>'+
      squareTools(q)+matrix(q)+cellDetail(q)+'</section>';
  }
  function breed(top,side,indices,size){
    if(top.number&&top.number===side.number)return;
    const last=state.records.at(-1),first=last?last.adults.at(-1).number+1:1;
    const generation=nextGeneration(top,side);
    const adults=Array.from({length:size},(_,j)=>({number:first+j,g:math.breed(top.g,side.g),generation}));
    const group={id:(last?.id||0)+1,generation,top:cloneParent(top),side:cloneParent(side),indices:[...indices],adults};
    state.records.push(group);setRecord(group);setView('litter');
    announce('Litter '+group.id+' has '+size+' adults in generation '+generation+'.');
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
      return button(image+'<strong>#'+adult.number+'</strong>','inspect',adult.number,'gallery-adult','aria-pressed="'+(a.number===adult.number)+'" aria-label="Adult '+adult.number+', '+clean(all.map(i=>form(i,adult.g[i])).join(', '))+'"');
    }).join('');
    return '<section class="gallery"><div class="gallery-head"><h2>Whole litter</h2>'+recordMenu()+'</div><div class="gallery-grid" style="--cols:'+cols+';--rows:'+rows+'"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+defs+'</defs></svg>'+cards+'</div></section>';
  }
  function litterPage(){
    const r=record(),a=selectedAdult(r);
    const station=axis=>{
      const other=axis==='top'?state.side:state.top,disabled=other.number===a.number;
      return button(axis==='top'?'Use as top parent':'Use as left parent','reuse-'+axis,'','button '+axis,disabled?'disabled title="Already selected as the other parent"':'');
    };
    return gallery(r,a)+'<section class="panel selected-panel">'+title('Adult #'+a.number,'Generation '+r.generation+' · '+model().name)+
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
    const pairDescription='<p class="sub"><b>Top</b> '+subject(r.top,'top')+' · '+geneText(idx,idx.map(i=>r.top.g[i]))+'<br><b>Left</b> '+subject(r.side,'side')+' · '+geneText(idx,idx.map(i=>r.side.g[i]))+'</p>';
    return '<section class="panel stats-intro">'+title('Litter statistics','Generation '+r.generation+' · '+model().name)+recordMenu()+pairDescription+
      '<div class="trait-portrait" aria-hidden="true">'+portrait(selected.g)+'</div><div class="actions">'+button('See all '+n+' adults','view','litter','primary')+button('Repeat this cross','repeat')+'</div></section>'+
      '<section class="stats-panel"><div><h2>Expected and observed</h2><p class="notes">Counts and percentages for '+n+' adults. Expected count = probability × '+n+'.</p></div><table class="stats-table"><thead><tr><th scope="col">'+(idx.length===1?'Appearance':'Trait combination')+'</th><th scope="col">Expected</th><th scope="col">Observed</th></tr></thead><tbody>'+rows+'</tbody></table>'+pager+'</section>';
  }
  function render(){
    if(state.view!=='cross'&&!state.records.length)state.view='cross';
    $('species').value=id;$('guide').href='../traits/?from=crosses&species='+encodeURIComponent(id);
    $('main').className=state.view+(state.view==='cross'&&expandedSquare?' expanded-square':'');$('main').innerHTML=state.view==='cross'?crossPage():state.view==='litter'?litterPage():statsPageHTML();
    $('tabs').innerHTML=['cross','litter','stats'].map((v,i)=>button(['Cross','Litter','Statistics'][i],'view',v,'tab'+(state.view===v?' active':''),(state.view===v?'aria-current="page" ':'')+(!state.records.length&&v!=='cross'?'disabled':''))).join('');
  }
  function pickable(recordId,axis){const r=state.records.find(v=>v.id===recordId),other=axis==='top'?state.side:state.top;return r?r.adults.filter(a=>!other.number||a.number!==other.number):[]}
  function renderPicker(){
    if(!picker)return;
    const {axis}=picker,available=pickable(picker.record,axis);
    const chosen=available.find(a=>a.number===picker.number)||available[0];
    if(!chosen)return;
    picker.number=chosen.number;
    $('picker-title').textContent='Choose the '+(axis==='top'?'top':'left')+' parent';
    $('picker-body').innerHTML='<label class="dialog-field">Litter<select id="picker-record">'+state.records.map(r=>'<option value="'+r.id+'" '+(r.id===picker.record?'selected':'')+'>'+recName(r)+'</option>').join('')+
      '</select></label><label class="dialog-field">Adult<select id="picker-adult">'+available.map(a=>'<option value="'+a.number+'" '+(a.number===chosen.number?'selected':'')+'>#'+a.number+' · '+geneText(all,a.g)+'</option>').join('')+
      '</select></label><div class="picker-art" aria-hidden="true">'+portrait(chosen.g)+'</div>'+adultText(chosen.g)+button('Use adult #'+chosen.number,'pick-apply','','primary');
  }
  function useParent(axis,a){
    if(!a||(axis==='top'?state.side:state.top).number===a.number)return;
    state[axis]=cloneParent(a);state.cell=0;setView('cross');announce('Adult '+a.number+' is the '+(axis==='top'?'top':'left')+' parent.');
  }
  function changeSpecies(next){
    if(!ids.includes(next))return;id=next;load();
    const query=new URLSearchParams(location.search);query.set('species',id);query.delete('count');
    history.replaceState(null,'',location.pathname+'?'+query.toString()+location.hash);
  }
  function act(action,val){
    if(action==='view'){setView(val);return}
    if(action==='reset-open'){
      const n=state.records.length;
      $('reset-description').textContent='Start a new '+model().name+' family? '+(n?'This clears '+n+' recorded '+(n===1?'litter':'litters')+' for this species on this device.':'This resets your parent and trait selections for this species.');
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
    if(action==='cell'){state.cell=Number(val);return}
    if(action==='zoom'){state.zoom=!currentSquare().zoom;return}
    if(action==='goal'){window.MythicGoals.open({speciesId:id,indices:[...state.indices],top:[...state.top.g],side:[...state.side.g]});return}
    if(action==='breed'){breed(state.top,state.side,state.indices,state.size);return}
    if(action==='inspect'){state.adult=Number(val);return}
    if(action==='repeat'){const r=record();if(!r)return;state.top=cloneParent(r.top);state.side=cloneParent(r.side);state.indices=[...r.indices];state.size=r.adults.length;state.cell=0;breed(state.top,state.side,state.indices,state.size);return}
    if(action==='reuse-top'||action==='reuse-side'){useParent(action==='reuse-top'?'top':'side',selectedAdult(record()));return}
    if(action==='stats-prev'){statsPage=Math.max(0,statsPage-1);return}
    if(action==='stats-next'){statsPage++;return}
    if(action==='pick'&&state.records.length){const current=state[val];const r=state.records.find(r=>r.adults.some(a=>a.number===current.number))||record();picker={axis:val,record:r.id,number:current.number};renderPicker();$('picker').showModal();$('picker-record').focus();return}
    if(action==='pick-apply'&&picker){const a=pickable(picker.record,picker.axis).find(a=>a.number===picker.number);useParent(picker.axis,a);$('picker').close()}
  }
  function refocus(selector){const target=document.querySelector(selector);if(target&&!target.disabled)target.focus({preventScroll:true})}
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');if(!b||!b.closest('#main,#tabs,#picker,#reset-family')||b.disabled||refreshIfChanged())return;
    const {action,value}=b.dataset,focused=b===document.activeElement;
    act(action,value);
    if(action==='goal'||action==='pick'||action==='reset-open')return;
    render();save();
    if(focused){if(['view','breed','repeat','reuse-top','reuse-side','pick-apply','reset-confirm'].includes(action))refocus('#main h1');else refocus('[data-action="'+action+'"][data-value="'+value+'"]')}
  });
  document.addEventListener('change',e=>{
    const control=e.target,value=control.value;
    if(refreshIfChanged()&&control.id!=='species')return;
    if(control.id==='species'){changeSpecies(value);render();save();return}
    if(control.id==='picker-record'||control.id==='picker-adult'){if(!picker)return;if(control.id==='picker-record'){picker.record=Number(value);picker.number=0}else picker.number=Number(value);renderPicker();refocus('#'+control.id);return}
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
    const q=currentSquare(),[dr,dc]=directions[e.key],clamp=n=>Math.max(0,Math.min(q.n-1,n));
    state.cell=clamp(q.row+dr)*q.n+clamp(q.col+dc);render();save();refocus('[data-action="cell"][data-value="'+state.cell+'"]');
  });
  $('picker').addEventListener('close',()=>{picker=null});
  $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{announce('Open this page in its own browser tab to enter fullscreen.')}});
  document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';$('fullscreen').setAttribute('aria-label',label);$('fullscreen').title=label});
  window.matchMedia('(max-width:720px), (max-height:650px)').addEventListener('change',()=>{if(state)render()});
  window.addEventListener('storage',e=>{if(e.key===prefix+id||e.key===null)refreshIfChanged()});
  $('species').innerHTML=ids.map(s=>'<option value="'+clean(s)+'">'+clean(species[s].name)+'</option>').join('');
  load();
  const count=Number(params.get('count'));
  if([1,2,3].includes(count)){
    state.indices=all.slice(0,count);state.cell=0;state.view='cross';state.zoom=null;
    params.delete('count');const rest=params.toString();history.replaceState(null,'',location.pathname+(rest?'?'+rest:'')+location.hash);
  }
  render();save();
})();
