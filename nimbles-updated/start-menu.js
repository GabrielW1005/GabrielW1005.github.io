const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
 ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

// Keep the habitat frozen until a player explicitly resumes or begins a colony.
export function mountStartMenu(container, {
 hasSave = false, preview = false, summary = '', founders = [], drawPortrait, onContinue, onNew, onLoad, onScience, onJoin
} = {}) {
 if (!container || typeof onNew !== 'function') throw new Error('A menu container and new-expedition callback are required.');
 const canContinue = hasSave && typeof onContinue === 'function';
 const portraits = Array.isArray(founders) ? founders.filter(Boolean).slice(0, 2) : [];
 const faces = portraits.map((e, i) => `
  <canvas data-start-menu-portrait="${i}" width="250" height="155"
    aria-label="${e.sex === 'M' ? 'Male' : 'Female'} Nimble from your saved lineage"></canvas>`).join('');
 container.innerHTML = `
  <div class="valley-title">
   <div class="sky-specks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
   <div class="title-play">
    <h2 class="title-wordmark" aria-label="Nimbles Updated">
     <span class="title-letters" aria-hidden="true">Nimbles</span>
     <span class="title-stamp" aria-hidden="true">Updated</span>
    </h2>
    <div class="title-actions">
     ${canContinue ? `
      <div class="lineage-slot"><div class="lineage-faces">${faces}</div>
       <div><strong>${preview ? 'Preview · Autosave off' : 'Your colony'}</strong><span>${esc(summary || 'Saved on this device')}</span></div>
      </div>
      <button type="button" class="sun-action" data-start-menu-action="continue">${preview ? 'Continue preview' : 'Continue saved colony'}</button>` : ''}
     <button type="button" class="${canContinue ? 'sea-action' : 'sun-action'}" data-start-menu-action="new">New game</button>
     <div class="title-tools">
      ${onLoad ? '<button type="button" data-start-menu-action="load">Open save</button>' : ''}
      ${onJoin ? '<button type="button" data-start-menu-action="join">Join room</button>' : ''}
      ${onScience ? '<button type="button" data-start-menu-action="science">Biology atlas</button>' : ''}
     </div>
    </div>
   </div>
  </div>`;
 const callbacks = {continue: canContinue && onContinue, new: onNew, load: onLoad, science: onScience, join:onJoin};
 function click(event) {
  const key = event.target.closest('[data-start-menu-action]')?.dataset.startMenuAction;
  if (typeof callbacks[key] === 'function') callbacks[key]();
 }
 container.addEventListener('click', click);
 if (typeof drawPortrait === 'function') {
  for (const canvas of container.querySelectorAll('[data-start-menu-portrait]')) {
   const entity = portraits[Number(canvas.dataset.startMenuPortrait)];
   if (entity) drawPortrait(canvas, entity, {reducedMotion:true, time:0});
  }
 }
 return () => container.removeEventListener('click', click);
}
