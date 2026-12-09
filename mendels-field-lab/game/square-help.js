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
    <p data-family-help hidden>Tap a box to preview one possible adult in the family tree. Use that adult as either parent for your next cross. <strong>Breed litter</strong> draws each offspring at random.</p>`;
  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = new URL('square-help.css', document.currentScript.src).href;
  document.head.append(styles);
  document.body.append(dialog);
  let opener;
  function showExample(n) {
    const ex = examples[n-1];
    const axis = ex.gametes.length;
    const boxes = axis*axis;
    const odds = n === 1 ? '¼' : n === 2 ? '¼ × ¼' : '¼ × ¼ × ¼';
    dialog.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    const cells = value => value.split('').map(x => '<b>'+x+'</b>').join('');
    dialog.querySelector('[data-example]').innerHTML = `<h3>${axis} × ${axis} square <span>· ${boxes} boxes</span></h3>
      <p>Cross <strong>${ex.parent} × ${ex.parent}</strong>. Each parent passes <strong>one allele per trait</strong> in a gamete (egg or sperm). In this model, the traits assort independently.</p>
      <p class="sq-how-gametes"><span>Possible gametes from either parent</span>${ex.gametes.map(g=>'<code>'+g+'</code>').join(' ')}</p>
      <div class="sq-how-box" aria-label="An example box"><div><small>Top gamete</small><strong>${cells(ex.top)}</strong></div><span>+</span><div><small>Left gamete</small><strong>${cells(ex.left)}</strong></div><span>→</span><div><small>Offspring</small><strong>${ex.result}</strong></div></div>
      <p>Each box is equally likely. The chance of <strong>${ex.recessive}</strong> is <strong>${odds} = 1 in ${boxes}</strong>. Several boxes can produce the same appearance.</p>`;
    const link = dialog.querySelector('[data-open-lab]');
    const url = new URL(lab);
    url.searchParams.set('count', n);
    link.href = url.href;
    const inLab = location.pathname === lab.pathname || location.pathname === lab.pathname+'index.html';
    link.hidden = inLab;
    dialog.querySelector('[data-family-help]').hidden = !inLab;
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
