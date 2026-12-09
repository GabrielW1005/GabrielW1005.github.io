(() => {
  'use strict';

  const atlas = window.MythicAtlas;
  const animalRoles = {top:'Male parent', side:'Female parent'};
  const plantRoles = {top:'Pollen parent', side:'Seed parent'};
  const loci = [0, 1, 2];
  const el = id => document.getElementById(id);
  const dialog = document.createElement('dialog');
  dialog.id = 'creature-customizer';
  dialog.setAttribute('aria-labelledby', 'studio-title');
  dialog.innerHTML = `
    <div class="studio-topline">
      <h2 id="studio-title">Customize creatures</h2>
      <button type="button" id="studio-cancel" class="button">Cancel</button>
    </div>
    <div class="studio-controls">
      <label class="studio-species-label"><span>Species</span><select id="studio-species"></select></label>
      <div class="studio-roles" aria-label="Parent to customize" role="group">
        <button type="button" data-studio-axis="top">Male parent</button>
        <button type="button" data-studio-axis="side">Female parent</button>
      </div>
    </div>
    <div class="studio-workspace">
      <figure class="studio-preview">
        <div id="studio-art"></div>
        <figcaption><strong id="studio-preview-name"></strong><span id="studio-genome"></span></figcaption>
      </figure>
      <div class="studio-trait-panel">
        <div id="studio-traits"></div>
        <div class="studio-shuffle">
          <label><span>Change</span><select id="studio-random-count" aria-label="How many traits to randomize">
            <option value="1">1 trait</option><option value="2">2 traits</option><option value="3">3 traits</option>
          </select></label>
          <button type="button" class="button" id="studio-randomize">Randomize</button>
        </div>
      </div>
    </div>
    <div class="studio-apply-row">
      <p id="studio-summary" aria-live="polite"></p>
      <button id="studio-apply" type="button" class="primary">Apply to square</button>
    </div>`;
  document.body.append(dialog);

  atlas.appendSpeciesOptions(el('studio-species'));

  let session;
  const gene = (trait, value) => {
    const upper = trait.letter, lower = upper.toLowerCase();
    return [upper + upper, upper + lower, lower + lower][value];
  };
  function makeDraft(parents) {
    return {
      original: {top: [...parents.top], side: [...parents.side]},
      top: [...parents.top], side: [...parents.side], indices: [...parents.indices]
    };
  }
  function changes(draft) {
    const changed = loci.filter(i =>
      draft.top[i] !== draft.original.top[i] || draft.side[i] !== draft.original.side[i]);
    return changed.length ? changed : [...draft.indices];
  }

  function renderTraitControls() {
    const species = atlas.species[session.speciesId];
    const fields = species.traits.map((trait, i) => {
      const field = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = trait.name;
      field.append(legend);
      const groups = document.createElement('div');
      groups.className = 'studio-options';
      for (const [title, codes, feature] of [['Dominant', [0, 1], trait.dominant], ['Recessive', [2], trait.recessive]]) {
        const group = document.createElement('div');
        group.className = 'studio-option-group';
        const featureLabel = document.createElement('span');
        featureLabel.className = 'studio-feature';
        const kind = document.createElement('b');
        kind.textContent = title;
        featureLabel.append(kind, ' · ' + feature);
        group.append(featureLabel);
        const choices = document.createElement('div');
        choices.className = 'studio-choices';
        for (const code of codes) {
          const label = document.createElement('label');
          const input = document.createElement('input');
          input.type = 'radio';
          input.name = 'studio-gene-' + i;
          input.value = code;
          input.dataset.studioLocus = i;
          const pair = gene(trait, code);
          const copy = [ 'two dominant alleles', 'one dominant and one recessive allele', 'two recessive alleles' ][code];
          input.setAttribute('aria-label', trait.name + ', ' + pair + ', ' + copy + ', ' + feature);
          const letters = document.createElement('span');
          letters.textContent = pair;
          label.append(input, letters);
          choices.append(label);
        }
        group.append(choices);
        groups.append(group);
      }
      field.append(groups);
      return field;
    });
    el('studio-traits').replaceChildren(...fields);
  }

  function render() {
    const {axis, speciesId} = session;
    const draft = session.drafts.get(speciesId);
    const adult = draft[axis];
    const species = atlas.species[speciesId];
    const plant = species.kind === 'plant';
    const roles = plant ? plantRoles : animalRoles;
    el('studio-title').textContent = plant ? 'Customize plants' : 'Customize creatures';
    el('studio-species').value = speciesId;
    for (const button of dialog.querySelectorAll('[data-studio-axis]')) {
      button.textContent = roles[button.dataset.studioAxis];
      button.setAttribute('aria-pressed', String(button.dataset.studioAxis === axis));
    }
    for (const input of dialog.querySelectorAll('[data-studio-locus]')) {
      input.checked = adult[Number(input.dataset.studioLocus)] === Number(input.value);
    }
    el('studio-art').innerHTML = atlas.portrait(speciesId, adult, 'adult-studio');
    el('studio-preview-name').textContent = roles[axis] + ' · ' + species.name;
    el('studio-genome').textContent = species.traits.map((trait, i) => gene(trait, adult[i])).join('   ');
    el('studio-summary').replaceChildren();
    const label = document.createElement('strong');
    label.textContent = 'Square tracks ';
    el('studio-summary').append(label, changes(draft).map(i => species.traits[i].name).join(' · '));
  }

  // Each roll starts from this parent's original genome. This keeps the number of
  // changed loci equal to the chosen count even after repeated rolls.
  function randomize() {
    const draft = session.drafts.get(session.speciesId);
    const original = draft.original[session.axis];
    const current = draft[session.axis];
    const count = Number(el('studio-random-count').value);
    const choices = [];
    for (const a of loci) for (const b of loci) for (const c of loci) {
      const genes = [a, b, c];
      const differsIn = loci.filter(i => genes[i] !== original[i]).length;
      const visibleChange = loci.some(i => (original[i] === 2) !== (genes[i] === 2));
      if (differsIn === count && visibleChange) choices.push(genes);
    }
    // Prefer a different illustration on consecutive rolls. If every allowed
    // alternative looks alike, a different allele pair can still be inherited.
    const visible = choices.filter(genes => loci.some(i => (genes[i] === 2) !== (current[i] === 2)));
    const different = choices.filter(genes => loci.some(i => genes[i] !== current[i]));
    const pool = visible.length ? visible : different.length ? different : choices;
    draft[session.axis] = pool[Math.floor(Math.random() * pool.length)];
    render();
  }

  dialog.addEventListener('change', event => {
    const target = event.target;
    if (target.id === 'studio-species' && session.options.onSelectSpecies) {
      const id = target.value;
      if (!session.drafts.has(id)) {
        session.drafts.set(id, makeDraft(session.options.onSelectSpecies(id)));
      }
      session.speciesId = id;
      renderTraitControls();
      render();
    }
    if (target.hasAttribute('data-studio-locus')) {
      session.drafts.get(session.speciesId)[session.axis][Number(target.dataset.studioLocus)] = Number(target.value);
      render();
    }
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || !session) return;
    if (button.dataset.studioAxis) {
      session.axis = button.dataset.studioAxis;
      render();
    } else if (button.id === 'studio-randomize') {
      randomize();
    } else if (button.id === 'studio-cancel') {
      dialog.close();
    } else if (button.id === 'studio-apply') {
      const {options, speciesId} = session;
      const draft = session.drafts.get(speciesId);
      const result = {speciesId, top:[...draft.top], side:[...draft.side], indices:changes(draft)};
      dialog.close();
      options.onApply(result);
    }
  });
  dialog.addEventListener('close', () => { if (!dialog.open) session = undefined; });
  window.MythicCustomizer = {
    open(options) {
      if (dialog.open) return;
      session = {options, speciesId: options.speciesId, axis: options.axis === 'side' ? 'side' : 'top',
        drafts:new Map([[options.speciesId, makeDraft(options)]])};
      el('studio-species').disabled = !options.onSelectSpecies;
      el('studio-random-count').value = '1';
      renderTraitControls();
      render();
      dialog.showModal();
      dialog.querySelector('[data-studio-axis="' + session.axis + '"]').focus();
    },
    close() { if (dialog.open) dialog.close(); }
  };
})();
