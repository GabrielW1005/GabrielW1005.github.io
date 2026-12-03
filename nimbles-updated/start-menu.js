const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/** Mount the title menu without changing or starting the saved simulation. */
export function mountStartMenu(container,{hasSave=false,summary='',founders=[],drawPortrait,onContinue,onNew,onLoad,onScience}={}){
 if(!container||typeof onNew!=='function')throw new Error('A menu container and new-expedition callback are required.');
 let active=true;
 const continueAvailable=hasSave&&typeof onContinue==='function',portraits=Array.isArray(founders)?founders.filter(Boolean).slice(0,2):[];
 container.innerHTML=`<div class="start-menu-layout"><section class="start-menu-art" aria-label="An evolving lineage"><span class="eyebrow">A LIVING SCIENCE WORLD</span><div class="start-menu-emblem" aria-hidden="true">N<span>✦</span></div><div class="start-menu-founders">${portraits.map((e,i)=>`<canvas data-start-menu-portrait="${i}" width="250" height="155" aria-label="${esc(e.sex==='M'?'Male':'Female')} Nimble from your saved lineage"></canvas>`).join('')}</div><p>Small beginnings. Many possible futures.</p><div class="start-menu-topics"><span>Inheritance</span><span>Growth</span><span>Food webs</span><span>Natural selection</span></div></section><section class="start-menu-copy"><span class="eyebrow">NIMBLES UPDATED</span><h2>A world to explore.<br>A lineage to guide.</h2><p>Choose an environment and two founders. Watch babies grow, follow changing food webs, and guide inherited adaptations across generations.</p>${continueAvailable?`<div class="start-menu-save"><b>Your saved colony is ready</b><p>${esc(summary||'Continue with the Nimbles, discoveries, and research saved on this device.')}</p><button type="button" data-start-menu-action="continue" class="primary wide">Continue saved colony</button></div>`:''}<button type="button" data-start-menu-action="new" class="${continueAvailable?'':'primary '}wide">Choose environment & founders</button><div class="start-menu-secondary">${typeof onLoad==='function'?'<button type="button" data-start-menu-action="load">Open a saved game</button>':''}${typeof onScience==='function'?'<button type="button" data-start-menu-action="science">Explore the biology atlas</button>':''}</div><p class="save-note">${continueAvailable?'Your current save stays safe until you begin a new expedition.':'Customize your founders, use a recommendation, or try a random starting profile.'}<br>Automatic saves · no account needed</p></section></div>`;
 const callbacks={continue:continueAvailable?onContinue:null,new:onNew,load:onLoad,science:onScience};
 function click(event){if(!active)return;const action=event.target.closest('[data-start-menu-action]')?.dataset.startMenuAction;const callback=callbacks[action];if(typeof callback==='function')callback();}
 container.addEventListener('click',click);
 if(typeof drawPortrait==='function')for(const canvas of container.querySelectorAll('[data-start-menu-portrait]')){
  const entity=portraits[Number(canvas.dataset.startMenuPortrait)];if(entity)drawPortrait(canvas,entity,{reducedMotion:true,time:0});
 }
 return()=>{active=false;container.removeEventListener('click',click);};
}
