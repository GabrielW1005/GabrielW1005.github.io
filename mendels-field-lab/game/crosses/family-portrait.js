(() => {
  'use strict';
  const dialog = document.createElement('dialog');
  dialog.id = 'family-portrait';
  dialog.setAttribute('aria-labelledby', 'family-portrait-heading');
  dialog.innerHTML = `<div class="portrait-heading">
      <div><h2 id="family-portrait-heading">Family tree</h2><p data-location></p></div>
      <button class="button" type="button" autofocus>Close</button>
    </div>
    <div class="portrait-parents"></div>
    <div class="portrait-connector" aria-hidden="true"></div>
    <div class="portrait-child"><div class="portrait-offspring-art" aria-hidden="true"></div>
      <div class="portrait-description"><h3>Selected offspring</h3><dl></dl><small data-untracked></small></div>
    </div>`;
  document.body.append(dialog);
  let opener, drawing = 0;

  function letters(trait, code) {
    const upper = trait.letter, lower = upper.toLowerCase();
    return [upper + upper, upper + lower, lower + lower][code];
  }
  function drawingFor(speciesId, genome) {
    return window.MythicAtlas.portrait(speciesId, genome, 'enlarged-family-' + (++drawing));
  }
  function parentFigure(speciesId, parent, label, traits) {
    const figure = document.createElement('figure');
    const art = document.createElement('div');
    art.className = 'portrait-parent-art';
    art.setAttribute('aria-hidden', 'true');
    art.innerHTML = drawingFor(speciesId, parent.g);
    const caption = document.createElement('figcaption'), role = document.createElement('strong'), name = document.createElement('span'), genes = document.createElement('b');
    role.textContent = label;
    name.textContent = parent.name;
    genes.textContent = traits.map((trait, i) => letters(trait, parent.g[i])).join(' ');
    caption.append(role, name, genes);
    figure.append(art, caption);
    return figure;
  }
  function open(data, trigger) {
    if (dialog.open) return;
    const {speciesId, male, female, offspring, indices, row, column} = data;
    const {name, traits, kind} = window.MythicAtlas.species[speciesId];
    const plant = kind === 'plant';
    opener = trigger;
    dialog.querySelector('[data-location]').textContent = name + ' · Row ' + row + ', column ' + column;
    dialog.querySelector('.portrait-parents').replaceChildren(
      parentFigure(speciesId, male, plant ? 'Pollen parent' : 'Male parent', traits),
      parentFigure(speciesId, female, plant ? 'Seed parent' : 'Female parent', traits)
    );
    dialog.querySelector('.portrait-description h3').textContent = plant ? 'Selected offspring at maturity' : 'Selected offspring';
    dialog.querySelector('.portrait-offspring-art').innerHTML = drawingFor(speciesId, offspring);
    const features = traits.map((trait, i) => {
      const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = letters(trait, offspring[i]);
      dd.textContent = offspring[i] === 2 ? trait.recessive : trait.dominant;
      div.append(dt, dd);
      return div;
    });
    dialog.querySelector('dl').replaceChildren(...features);
    dialog.querySelector('[data-untracked]').textContent = indices.length === 3 ? '' :
      'This square tracks ' + indices.map(i => traits[i].name.toLowerCase()).join(' and ') + '. Other features show one possible outcome.';
    dialog.showModal();
  }
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (opener?.isConnected) opener.focus({preventScroll:true}); });
  window.MythicFamilyPortrait = {open};
})();
