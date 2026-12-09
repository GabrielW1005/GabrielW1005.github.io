/* Optional goals. Each target is derived from one achievable cross in this model. */
(() => {
  'use strict';
  const examples = [
    {pairs:[[1,2],[1,2],[1,2]], appearances:[1,0,1]},
    {pairs:[[1,1],[1,2],[1,1]], appearances:[1,1,0]},
    {pairs:[[1,1],[1,1],[1,2]], appearances:[0,0,1]},
    {pairs:[[2,2],[0,2],[2,2]], appearances:[1,0,1]}
  ];
  const chosen = new Map();
  let active, opener;
  const dialog = document.createElement('dialog');
  dialog.className = 'sq-how mh-goal'; dialog.setAttribute('aria-labelledby','mh-goal-title');
  dialog.innerHTML = `<header><h2 id="mh-goal-title">Breeding goal</h2><button type="button" data-action="return" autofocus>Close</button></header>
    <p data-goal></p><p data-parents></p><div class="sq-how-picks">
    <button type="button" data-action="check">Check these parents</button><button type="button" data-action="return">Edit parents</button>
    </div><p role="status" data-feedback></p><details><summary>Hint</summary><p data-hint></p></details>
    <p><button type="button" data-action="next">New goal</button></p>`;
  document.body.append(dialog);
  function chance(p) {
    if (p===1) return '100%';
    if (p===0) return '0%';
    let n=Math.round(p*64), d=64;
    while(n%2===0 && d%2===0) { n/=2; d/=2; }
    return (p*100)+'% ('+n+'/'+d+')';
  }
  function genes(codes) {
    const traits=window.MythicAtlas.species[active.speciesId].traits;
    return active.indices.map(i=>{
      const u=traits[i].letter, l=u.toLowerCase();
      return [u+u,u+l,l+l][codes[i]];
    }).join(' ');
  }
  function goal(){
    const {indices,speciesId,key}=active, ex=examples[chosen.get(key)||0];
    const top=[1,1,1], side=[1,1,1], pattern=ex.appearances.slice(0,indices.length);
    const traits=window.MythicAtlas.species[speciesId].traits;
    const pieces=indices.map((i,j)=>{
      [top[i],side[i]]=ex.pairs[j];
      const appearance=traits[i][pattern[j]?'recessive':'dominant'];
      return {appearance, individual:window.MythicInheritance.probability(top,side,[i],[pattern[j]])};
    });
    return {pattern,pieces,prob:window.MythicInheritance.probability(top,side,indices,pattern)};
  }
  function render(){
    const g=goal(), appearance=g.pieces.map(p=>p.appearance);
    const conjunction=new Intl.ListFormat('en',{style:'long',type:'conjunction'}).format(appearance);
    const plant=window.MythicAtlas.species[active.speciesId].kind==='plant';
    dialog.querySelector('h2').textContent=plant?'Plant cross goal':'Breeding goal';
    dialog.querySelector('[data-goal]').textContent=plant
      ? 'Choose parents so each seed has a '+chance(g.prob)+' chance of growing into a plant with '+conjunction+'.'
      : 'Choose parents that give each offspring a '+chance(g.prob)+' chance of showing '+conjunction+'.';
    dialog.querySelector('[data-parents]').textContent=plant
      ? 'Pollen parent '+genes(active.top)+' × seed parent '+genes(active.side)+'.'
      : 'Your cross is '+genes(active.top)+' × '+genes(active.side)+'.';
    dialog.querySelector('[data-feedback]').textContent='';
    dialog.querySelector('details').open=false;
    dialog.querySelector('[data-hint]').textContent=g.pieces.map(p=>'Aim for '+p.individual*100+'% '+p.appearance+'.').join(' ')+(g.pieces.length>1?' Multiply these independent probabilities to get the combined chance.':' Check how many boxes show that trait.');
  }
  dialog.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.action;
    if(action==='return'){dialog.close();return;}
    if(action==='next'){chosen.set(active.key,((chosen.get(active.key)||0)+1)%examples.length);render();return;}
    if(action==='check'){
      const g=goal(), p=window.MythicInheritance.probability(active.top,active.side,active.indices,g.pattern);
      dialog.querySelector('[data-feedback]').textContent=p===g.prob?'Goal met! These parents give each offspring the required chance.':'These parents give a '+chance(p)+' chance. Choose Edit parents to try another pairing.';
    }
  });
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('close',()=>{ if(opener?.isConnected)opener.focus({preventScroll:true}); });
  window.MythicGoals={open({speciesId,indices,top,side}){
    opener=document.activeElement;
    active={speciesId,indices:[...indices],top:[...top],side:[...side],key:speciesId+'/'+indices.join(',')};
    render();if(!dialog.open)dialog.showModal();
  }};
})();
