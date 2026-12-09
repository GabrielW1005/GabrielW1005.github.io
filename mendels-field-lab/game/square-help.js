/* A short worked example shared by the Mendel lesson and the breeding lab. */
(() => {
  'use strict';
  const lab = new URL('crosses/', document.currentScript.src);
  const examples = [
    {parent:'Aa', gametes:['A','a'], top:'A', left:'a', result:'Aa', recessive:'aa'},
    {parent:'AaBb', gametes:['AB','Ab','aB','ab'], top:'Ab', left:'aB', result:'Aa Bb', recessive:'aa bb'},
    {parent:'AaBbCc', gametes:['ABC','ABc','AbC','Abc','aBC','aBc','abC','abc'], top:'AbC', left:'aBc', result:'Aa Bb Cc', recessive:'aa bb cc'}
  ];
  const dialog = document.createElement('dialog');
  dialog.className = 'sq-how';
  dialog.setAttribute('aria-labelledby', 'sq-how-title');
  dialog.innerHTML = `<header><h2 id="sq-how-title">Reading a Punnett square</h2><button type="button" data-close autofocus>Close</button></header>
    <div class="sq-how-picks" role="group" aria-label="Number of traits in the example">
      <button type="button" data-n="1">1 trait</button><button type="button" data-n="2">2 traits</button><button type="button" data-n="3">3 traits</button>
    </div><section aria-live="polite" data-example></section><a data-open-lab>Explore this many traits in Free Mode</a>
    <p data-family-help hidden></p>`;
  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = new URL('square-help.css', document.currentScript.src).href;
  document.head.append(styles);
  document.body.append(dialog);
  let opener;
  function showExample(n) {
    const species = window.MythicAtlas?.species[opener?.dataset.squareSpecies];
    const plant = species?.kind === 'plant';
    const ex = examples[n-1];
    // Start the worked example with the same traits students selected for this plant.
    const activeLoci = (opener?.dataset.squareLoci || '').split(',').filter(Boolean).map(Number);
    const order = [...new Set([...activeLoci,0,1,2])];
    const translate = value => plant ? value.replace(/[a-c]/gi, ch => {
      const letter = species.traits[order['ABC'.indexOf(ch.toUpperCase())]].letter;
      return ch === ch.toUpperCase() ? letter.toUpperCase() : letter.toLowerCase();
    }) : value;
    const axis = ex.gametes.length;
    const boxes = axis*axis;
    const odds = n === 1 ? '¼' : n === 2 ? '¼ × ¼' : '¼ × ¼ × ¼';
    dialog.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    const cells = value => value.split('').map(x => '<b>'+x+'</b>').join('');
    dialog.querySelector('[data-example]').innerHTML = `<h3>${axis} × ${axis} square <span>· ${boxes} boxes</span></h3>
      <p>Example cross <strong>${translate(ex.parent)} × ${translate(ex.parent)}</strong>. ${plant ? 'Pollen delivers sperm to an egg in an ovule. Each contributes <strong>one allele per trait</strong> to the embryo.' : 'Each parent passes <strong>one allele per trait</strong> in a gamete (egg or sperm).'} In this model, the traits assort independently.</p>
      <p class="sq-how-gametes"><span>Possible gametes from either parent</span>${ex.gametes.map(g=>'<code>'+translate(g)+'</code>').join(' ')}</p>
      <div class="sq-how-box" aria-label="An example box"><div><small>${plant ? 'Sperm · top' : 'Top gamete'}</small><strong>${cells(translate(ex.top))}</strong></div><span>+</span><div><small>${plant ? 'Egg · left' : 'Left gamete'}</small><strong>${cells(translate(ex.left))}</strong></div><span>→</span><div><small>Offspring</small><strong>${translate(ex.result)}</strong></div></div>
      <p>Each box is equally likely. The chance of <strong>${translate(ex.recessive)}</strong> is <strong>${odds} = 1 in ${boxes}</strong>. Several boxes can produce the same appearance.</p>`;
    const link = dialog.querySelector('[data-open-lab]');
    const url = new URL(lab);
    url.searchParams.set('count', n);
    link.href = url.href;
    const inLab = location.pathname === lab.pathname || location.pathname === lab.pathname+'index.html';
    link.hidden = inLab;
    const familyHelp = dialog.querySelector('[data-family-help]');
    familyHelp.hidden = !inLab;
    familyHelp.innerHTML = plant ? 'Tap a box to preview the mature plant. Use it as a pollen or seed parent. <strong>Pollinate</strong> grows a seed batch with independently inherited traits.' : 'Tap a box to preview one possible adult in the family tree. Use that adult as either parent for your next cross. <strong>Breed litter</strong> draws each offspring at random.';
  }
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-square-help]');
    if (!trigger) return;
    opener = trigger;
    const n = Number(trigger.dataset.squareHelp);
    showExample(n === 1 || n === 2 ? n : 3);
    if (!dialog.open) dialog.showModal();
  });
  dialog.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button?.hasAttribute('data-close')) dialog.close();
    if (button?.hasAttribute('data-n')) showExample(Number(button.dataset.n));
  });
  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('close', () => { if(opener?.isConnected) opener.focus({preventScroll:true}); });
})();
