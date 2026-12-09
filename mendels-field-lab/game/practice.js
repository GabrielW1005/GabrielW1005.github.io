// Practice questions use one recorded litter and the actual offspring selected by the learner.
(() => {
  'use strict';

  const species = {
    drake: { name: 'Sunscale Drake', allele: 'G', dominant: 'golden scales', recessive: 'silver scales' },
    jackalope: { name: 'Bramble Jackalope', allele: 'B', dominant: 'branched antlers', recessive: 'smooth antlers' },
    griffin: { name: 'Cloudspire Griffin', allele: 'C', dominant: 'crested crown', recessive: 'smooth crown' }
  };
  const cssURL = new URL('practice.css?v=7', document.currentScript.src).href;
  const percent = fraction => Number((100 * fraction).toFixed(1)) + '%';
  const alleles = code => [[0, 0], [0, 1], [1, 1]][code];
  const pairings = (top, side) => window.Broods.predict(top, side).cells.map(cell => cell.g);
  const options = (values, correct, seed) => {
    const unique = [...new Set(values)];
    const choices = [correct, ...unique.filter(x => x !== correct)].slice(0, 4);
    const shift = (1 + seed) % choices.length;
    return choices.slice(shift).concat(choices.slice(0, shift));
  };

  function makePractice(record) {
    const model = species[record.species];
    const letter = model.allele;
    const genotypes = [letter + letter, letter + letter.toLowerCase(), letter.toLowerCase().repeat(2)];
    const counts = record.counts;
    const total = counts.reduce((sum, n) => sum + n, 0);
    const recessiveCount = counts[2];
    const observed = percent(recessiveCount / total);
    const carrierCount = counts[1];
    const chance = record.cross.filter(x => x === 2).length / 4;
    const futureN = [16, 20, 24, 32][record.generation % 4];
    const futureExpected = chance * futureN;
    const baby = record.baby;
    const genotype = genotypes[baby.g];
    const chooseProbability = baby.g === 1;
    // Pick a mate so the forward prediction is informative for this individual's genotype.
    const mate = baby.g === 0 ? 2 : 1;
    const futureCross = pairings(baby.g, mate);
    const futureTrait = baby.g === 0 ? model.dominant : model.recessive;
    const futureMatches = futureCross.filter(x => baby.g === 0 ? x !== 2 : x === 2).length;
    const futureChance = percent(futureMatches / 4);
    const goalMate = chooseProbability ? 1 : 2 - baby.g;
    const who = 'Offspring #' + baby.id;
    const tag = 'G' + record.generation;
    const next = 'G' + (record.generation + 1);
    const phenotype = g => g === 2 ? model.recessive : model.dominant;
    const pictures = (g, view) => window.creatureArt({
      species: record.species, variant: g === 2 ? 'recessive' : 'dominant', view, uid: 'practice'
    });
    const genotypeHTML = (top, side) => {
      const fromTop = '<b class="fp-top">' + (top ? letter.toLowerCase() : letter) + '</b>';
      const fromSide = '<b class="fp-side">' + (side ? letter.toLowerCase() : letter) + '</b>';
      return top > side ? fromSide + fromTop : fromTop + fromSide;
    };

    function square(top, side) {
      const a = alleles(top), b = alleles(side);
      const topRow = a.map(x => '<th scope="col" class="fp-top">' + (x ? letter.toLowerCase() : letter) + '</th>').join('');
      const rows = b.map(y => '<tr><th scope="row" class="fp-side">' + (y ? letter.toLowerCase() : letter) + '</th>' +
        a.map(x => '<td>' + genotypeHTML(x, y) + '</td>').join('') + '</tr>').join('');
      return '<table class="fp-square" aria-label="Punnett square. Blue letters come from the top parent. Red letters come from the left parent."><thead><tr><td>×</td>' + topRow +
        '</tr></thead><tbody>' + rows + '</tbody></table>';
    }

    function parentCard(g, title, view, side) {
      return '<div class="fp-parent"><span>' + title + '</span><div class="fp-portrait">' + pictures(g, view) +
        '</div><strong class="fp-' + side + '">' + genotypes[g] + '</strong><small>' + phenotype(g) + '</small></div>';
    }
    const babyFigure = () => parentCard(baby.g, who + ' as a parent', 'adult', 'top');
    function picturePair(mateG) {
      return '<div class="fp-parents">' + babyFigure() + '<span class="fp-times">×</span>' +
        parentCard(mateG, 'Proposed mate', 'adult', 'side') + '</div>';
    }
    function tally() {
      const entries = counts.map((count, g) => '<div class="fp-tally-row"><div>' + pictures(g, 'adult') + '</div><section><strong>' +
        genotypes[g] + '</strong><span>' + phenotype(g) + '</span></section><b>' + count + '</b></div>').join('');
      return '<div class="fp-evidence-title">' + tag + ' litter · ' + total + ' offspring</div><div class="fp-tally">' + entries + '</div>';
    }
    const upper = letter, lower = letter.toLowerCase();
    return [
      {
        title:'Count the visible trait', prompt:'What percentage of this litter actually showed ' + model.recessive + '?',
        options: options([observed, percent(1 - recessiveCount/total), percent(chance), '25%', '50%', '75%', '0%', '100%'], observed, total),
        correct: observed, visual: tally, hint: 'Use the number with ' + model.recessive + ' and divide by the total number of offspring.',
        explanation: recessiveCount + ' ÷ ' + total + ' × 100 = ' + observed + ' of this litter' + (((recessiveCount * 1000) % total) ? ' (rounded)' : '') + '.'
      },
      {
        title:'Find the hidden allele', prompt:'How many offspring showed ' + model.dominant + ' but could still pass on ' + lower + '?',
        options: options([carrierCount, counts[0], recessiveCount, total - recessiveCount, total, 0, 1, 2, 3, 4], carrierCount, record.generation).map(String),
        correct:String(carrierCount), visual:tally, hint:'Find the offspring with one uppercase and one lowercase letter.',
        explanation: 'The ' + carrierCount + ' with genotype ' + genotypes[1] + ' show ' + model.dominant + ' and carry the ' + lower + ' allele.'
      },
      {
        title:'Predict another litter', prompt:'If the original parents had ' + futureN + ' more offspring, how many would you expect to show ' + model.recessive + '?',
        options: options([futureExpected, 0, futureN/4, futureN/2, 3*futureN/4, futureN], futureExpected, total+record.generation).map(String),
        correct:String(futureExpected),
        visual:() => '<div class="fp-evidence-title">Original parents · ' + genotypes[record.parents[0]] + ' × ' + genotypes[record.parents[1]] + '</div>' + square(...record.parents),
        hint:'Count the boxes with two lowercase letters. Multiply that fraction by ' + futureN + '.',
        explanation: record.cross.filter(x=>x===2).length + ' of 4 boxes give ' + genotypes[2] + '. The expected count is ' + futureN + ' × ' + percent(chance) + ' = ' + futureExpected + '.'
      },
      {
        title:'Predict the next generation', prompt:who + ' (' + genotype + ') breeds with a ' + genotypes[mate] + ' mate. What is the chance that one ' + next + ' offspring shows ' + futureTrait + '?',
        options: options([futureChance,'0%','25%','50%','75%','100%'],futureChance,baby.id),
        correct:futureChance,
        visual:() => picturePair(mate) + square(baby.g,mate),
        hint: futureTrait===model.dominant ? 'Count boxes that contain at least one uppercase ' + upper + '.' : 'Count boxes that contain two lowercase letters.',
        explanation: futureMatches + ' of the 4 boxes predict ' + futureTrait + '. Each offspring has a ' + futureChance + ' chance.'
      },
      {
        title:'Choose a mate', prompt:chooseProbability
          ? 'Which mate gives ' + who + ' (' + genotype + ') a 25% chance of producing an offspring with ' + model.recessive + '?'
          : 'Which mate would give every offspring of ' + who + ' (' + genotype + ') exactly one ' + upper + ' and one ' + lower + '?',
        options:genotypes, correct:genotypes[goalMate],
        visual:solved => solved ? picturePair(goalMate) + square(baby.g,goalMate) : '<div class="fp-evidence-title">Plan a ' + next + ' cross</div><div class="fp-solo">' + babyFigure() + '</div>',
        hint: chooseProbability ? 'Look for two parents who can each pass on either allele.' : 'Find a mate that always passes the other letter.',
        explanation: chooseProbability ? genotype + ' × ' + genotypes[goalMate] + ' gives ' + genotypes[2] + ' in 1 of 4 boxes.' :
          genotype + ' × ' + genotypes[goalMate] + ' gives ' + genotypes[1] + ' in all four boxes.'
      }
    ];
  }

  // A class link records the actual box drawn for each offspring. Reopening it never rerolls the litter.
  function linkFor(record) {
    if (!record.babies?.length) return null;
    const first=record.babies[0].number;
    const cells=record.babies.map(b=>b.cell).join('');
    const data=[record.species,record.generation,...record.parents,first,record.baby.id-first,cells].join('.');
    const url=new URL('problems/',cssURL);
    url.hash='litter='+data;
    return url.href;
  }
  function fromLink(hash) {
    const match=/^#litter=(drake|jackalope|griffin)\.(\d{1,8})\.([012])\.([012])\.(\d{1,10})\.(\d{1,2})\.([0123]{1,32})$/.exec(hash);
    if (!match) return null;
    const [,id,gen,top,side,start,focus,draws]=match;
    const generation=Number(gen), first=Number(start), index=Number(focus);
    if(generation<1 || first<1 || index>=draws.length) return null;
    const parents=[Number(top),Number(side)];
    const cells=window.Broods.predict(...parents).cells;
    const babies=[...draws].map((cell,i)=>({...cells[Number(cell)],number:first+i}));
    const selected=babies[index];
    return {species:id, generation, parents, babies, counts:window.Broods.stats(babies).counts,
      cross:cells.map(c=>c.g), baby:{id:selected.number,g:selected.g}};
  }

  function open(record) {
    if (!species[record.species] || !record.baby || !record.parents || !record.counts.some(Boolean)) return;
    if (document.querySelector('dialog.fp-modal[open]')) return;
    if (!document.querySelector('link[data-family-practice]')) {
      const css = document.createElement('link'); css.rel='stylesheet'; css.href=cssURL; css.dataset.familyPractice='true'; document.head.append(css);
    }
    const model = species[record.species];
    const upper = model.allele, lower = upper.toLowerCase();
    const key = '<details class="fp-key"><summary>Trait key</summary><div><strong>'+model.name+'</strong>'+
      '<p><b>'+upper+' · Dominant</b> — '+model.dominant+' ('+upper+upper+' or '+upper+lower+').</p>'+
      '<p><b>'+lower+' · Recessive</b> — '+model.recessive+' ('+lower+lower+').</p></div></details>';
    const items = makePractice(record);
    let page=0, viewingLitter=false, inspecting=record.baby.id;
    const classLink=linkFor(record);
    const answers = new Array(items.length).fill(null);
    const previousFocus = document.activeElement;
    const shell = document.createElement('dialog');
    shell.className='fp-modal'; shell.setAttribute('aria-labelledby','fp-title');
    (document.fullscreenElement || document.body).append(shell);
    function render() {
      const item=items[page], val=answers[page], correct=val===item.correct;
      const choices=item.options.map((v,i) => '<button type="button" class="fp-answer" data-choice="'+i+'" aria-pressed="'+(val===v)+'">'+v+'</button>').join('');
      const head='<div class="fp-head"><b>Family practice</b>'+key+'<span>G'+record.generation+' · '+species[record.species].name+'</span><div class="fp-tools">'+
        (classLink?'<button type="button" data-action="litter">'+(viewingLitter?'Questions':'View litter')+'</button><button type="button" data-action="share">Copy problem link</button>':'')+
        '<button type="button" data-action="close" aria-label="Close practice">Close</button></div></div>';
      if(viewingLitter){
        shell.innerHTML='<div class="fp-frame">'+head+'<div class="fp-roster"><h2 id="fp-title" class="fp-sr">Recorded litter</h2>'+window.Broods.render({litters:[{babies:record.babies}],selected:inspecting,species:record.species,letter:model.allele,dominant:model.dominant,recessive:model.recessive})+'</div>'+
          '<div class="fp-foot"><span>Practice uses offspring #'+record.baby.id+'.</span><button type="button" class="fp-next" data-action="litter">Return to questions</button></div></div>';
        return;
      }
      shell.innerHTML='<div class="fp-frame">'+head+
        '<div class="fp-body"><div class="fp-material">'+item.visual(correct)+'</div><div class="fp-question"><small>Question '+(page+1)+' of '+items.length+'</small><h2 id="fp-title" tabindex="-1">'+item.title+
        '</h2><p>'+item.prompt+'</p><div class="fp-answers" role="group" aria-label="Answer choices">'+choices+'</div><div class="fp-feedback" aria-live="polite">'+
        (val===null?'':correct?'<b>Correct.</b> '+item.explanation:'Try again. '+item.hint)+'</div></div></div>'+
        '<div class="fp-foot"><button type="button" data-action="back" '+(page===0?'disabled':'')+'>Back</button><span>'+answers.filter((answer,i)=>answer===items[i].correct).length+' of '+items.length+' solved</span>'+
        '<button type="button" class="fp-next" data-action="'+(page===items.length-1?'close':'next')+'">'+(page===items.length-1?'Return to family':'Next question')+'</button></div></div>';
    }
    shell.addEventListener('click',async e => {
      const button=e.target.closest('button'); if (!button) return;
      if(button.dataset.action==='share'){
        try {
          await navigator.clipboard.writeText(classLink);
          button.textContent='Link copied';button.setAttribute('aria-label','Class problem link copied');
        } catch {
          let box=shell.querySelector('.fp-copy');
          if(!box){
            box=document.createElement('div');box.className='fp-copy';
            const label=document.createElement('label');label.textContent='Copy this class link';
            const input=document.createElement('input');input.readOnly=true;input.value=classLink;
            label.append(input);box.append(label);shell.querySelector('.fp-head').append(box);
          }
          const input=box.querySelector('input');input.focus();input.select();
        }
      } else if(button.dataset.action==='litter'){
        viewingLitter=!viewingLitter;render();
        shell.querySelector('[data-action="litter"]').focus({preventScroll:true});
      } else if('broodNumber' in button.dataset){
        inspecting=Number(button.dataset.broodNumber);render();
        shell.querySelector('[data-brood-number="'+inspecting+'"]').focus({preventScroll:true});
      } else if ('choice' in button.dataset) {
        const idx=Number(button.dataset.choice); answers[page]=items[page].options[idx]; render();
        shell.querySelector('[data-choice="'+idx+'"]').focus({preventScroll:true});
      } else if (button.dataset.action==='close') shell.close();
      else if (button.dataset.action==='next' || button.dataset.action==='back') {
        page += button.dataset.action==='next'?1:-1; render(); shell.querySelector('#fp-title').focus({preventScroll:true});
      }
    });
    shell.addEventListener('close',() => { shell.remove(); if(previousFocus?.isConnected) previousFocus.focus({preventScroll:true}); },{once:true});
    render(); shell.showModal(); shell.querySelector('#fp-title').focus({preventScroll:true});
  }
  window.familyPractice={open};
  if(document.body.dataset.sharedPractice==='true'){
    const record=fromLink(location.hash);
    const message=document.getElementById('shared-message'), launch=document.getElementById('shared-launch');
    if(record){
      message.textContent=species[record.species].name+' · Generation '+record.generation+' · '+record.babies.length+' offspring';
      launch.hidden=false;
      launch.addEventListener('click',()=>open(record));
      open(record);
    } else {
      message.textContent='Open a problem link copied from a litter, or start a new family in the lab.';
    }
  }
})();
