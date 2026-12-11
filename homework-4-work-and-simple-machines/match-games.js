(() => {
  'use strict';

  const rounds = {
    tools: {
      name: 'Tools and their parts',
      instruction: 'Match each tool to the way its parts work together.',
      columns: ['Tool', 'How its parts work'],
      pairs: [
        ['Hinged nutcracker', 'A shell sits between the pivot and the hands. The jaws press hard as the handles close.',
          'The shell is close to the hinge. A squeeze at the ends of the long handles produces a larger force at the jaws.',
          'Look for the position of the shell between the pivot and the hands.'],
        ['Tweezers', 'Two springy arms join at one end. Pinching them partway along brings the tips together.',
          'The joined end acts as the pivot. The force is applied between that pivot and the tips, which grip the object.',
          'Where do the arms join, and where do your fingers press?'],
        ['Lever-style nail clippers', 'Pressing a top lever brings two sharpened cutting edges together.',
          'The lever presses on the jaws. Their wedge-shaped edges come together and cut the nail.',
          'Which choice describes both the top handle and the cutting jaws?'],
        ['Threaded screw in a fixed nut', 'Turning the rod makes it advance through the nut along a spiral ridge.',
          'The mating threads guide the screw forward as it turns. One turn of a single-thread screw advances it by one thread spacing.',
          'Look for a part that moves forward as it rotates.']
      ]
    },
    tradeoffs: {
      name: 'Motion trade-offs',
      instruction: 'Assume ideal machines. Match each change to its effect on motion and force.',
      columns: ['Change', 'Effect'],
      pairs: [
        ['Fit a longer crank to the same reel.', 'The hand circles farther for each turn of the drum. Less hand force produces the same pull on the line.',
          'The drum stays the same size. The greater crank radius gives the hand a longer path and a larger turning effect for each newton of force.',
          'Consider one complete turn of the winding drum.'],
        ['Use a small gear to drive a larger gear.', 'The output turns more slowly, with a greater turning effect at its shaft.',
          'Each contacting tooth moves the same distance. The larger gear has more teeth to pass for a full turn, so it turns more slowly and delivers more torque.',
          'Compare how many teeth must pass for each gear to complete one turn.'],
        ['Lengthen a ramp to reach the same platform.', 'A cart covers a longer sloping path. A smaller steady push parallel to the slope raises it to the same height.',
          'Raising the same cart to the same height takes the same ideal work. Applying the push over a longer distance reduces the force needed.',
          'Track the cart’s route and its final height.'],
        ['Push farther from the pivot on a pry bar.', 'The hand sweeps a longer arc as the tip lifts the board the same distance. Less hand force is needed.',
          'The board stays the same distance from the pivot. A push farther out gives a greater turning effect for each newton of force.',
          'Think about the path traced by the hand during one small lift of the board.']
      ]
    },
    'work-power': {
      name: 'Work and power',
      instruction: 'Compare each ideal lift with one engine raising one load to a shelf in 8 seconds. Match the change to total work on the load and total average power.',
      columns: ['Change to the lift', 'Compared with the first lift'],
      pairs: [
        ['Two engines share the lift. The same load reaches the same shelf in 8 seconds.', 'Same work, same average power.',
          'The load, height, and time all stay the same. Sharing the job between engines changes how much each contributes, while the combined work and average power stay the same.',
          'Compare the combined output of the engines. What changed about the load, height, or total time?'],
        ['Two engines lift the same load to the same shelf in 4 seconds.', 'Same work, greater average power.',
          'The same load rises to the same height, so it gains the same energy. Doing that work in half the time doubles the average power.',
          'First compare the load and height. Then compare the time.'],
        ['One engine raises twice the load to the same shelf in 8 seconds.', 'More work, greater average power.',
          'At the same height, doubling the load doubles the work. The time stays fixed, so average power doubles too.',
          'Consider the weight of the load. The engine has the same time to lift it.'],
        ['One engine raises the original load twice as high in 16 seconds.', 'More work, same average power.',
          'The load rises through twice the height, so the work doubles. The time also doubles, leaving work per second unchanged.',
          'Work depends on height as well as weight. Compare how both the work and the time change.']
      ]
    }
  };

  const icons = {
    match: '<path d="m8 11 3-3a3 3 0 0 1 4 4l-3 3m4-4 2-2a4 4 0 0 0-6-6l-2 2M8 13l-2 2a4 4 0 0 0 6 6l2-2"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m4 12 5 5 11-11"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" class="mg-icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  let dialog, select, instructions, leftHead, rightHead, left, right, count, meter, feedback, replay;
  let activeRound = 'tools';
  let opener = null;
  const states = new Map();

  function orderFor(length, previous) {
    const order = Array.from({length}, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i],order[j]] = [order[j],order[i]];
    }
    const unchanged = order.every((id,i) => id === (previous ? previous[i] : i));
    if (unchanged) order.push(order.shift());
    return order;
  }

  function newState() {
    const previous = states.get(activeRound);
    const state = {
      order: orderFor(rounds[activeRound].pairs.length, previous?.order),
      matches: new Map(), selected: null, lastMessage: null
    };
    states.set(activeRound,state);
    return state;
  }

  function card(side,id) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'mg-card';
    el.dataset.side = side;
    el.dataset.id = id;
    el.setAttribute('aria-pressed','false');
    const text = document.createElement('span');
    text.className = 'mg-cardtext';
    text.textContent = rounds[activeRound].pairs[id][side === 'left' ? 0 : 1];
    const tag = document.createElement('span');
    tag.className = 'mg-tag';
    tag.setAttribute('aria-hidden','true');
    el.append(text,tag);
    return el;
  }

  function firstUnmatched(side) {
    return (side === 'left' ? left : right).querySelector('button:not(:disabled)');
  }

  function renderCards() {
    const state = states.get(activeRound);
    for (const el of dialog.querySelectorAll('.mg-card')) {
      const {side} = el.dataset;
      const id = Number(el.dataset.id), pairNo = state.matches.get(id);
      const selected = !!state.selected && state.selected.side === side && state.selected.id === id;
      const text = el.querySelector('.mg-cardtext').textContent;
      el.disabled = !!pairNo;
      el.setAttribute('aria-pressed',String(selected));
      el.setAttribute('aria-label',pairNo ? 'Matched pair '+pairNo+'. '+text : text);
      const tag = el.querySelector('.mg-tag');
      if (pairNo) tag.innerHTML = icon('check')+'<span>Pair '+pairNo+'</span>';
      else tag.textContent = selected ? 'Selected' : '';
    }
    const total = rounds[activeRound].pairs.length;
    count.textContent = state.matches.size+' of '+total+' matched';
    meter.replaceChildren(...Array.from({length:total},(_,i) => {
      const slot = document.createElement('i');
      if (i < state.matches.size) slot.className='mg-filled';
      return slot;
    }));
    replay.textContent = state.matches.size === total ? 'Play again' : 'Restart round';
  }

  function notify(kind,title,message) {
    feedback.dataset.kind = kind;
    feedback.replaceChildren();
    const heading = document.createElement('strong');
    const body = document.createElement('span');
    heading.textContent = title;
    body.textContent = message;
    feedback.append(heading,body);
  }

  function intro() {
    notify('ready','How to play','Choose one card from each column to make a pair. You can start on either side.');
  }

  function choose(side,id,keyboard) {
    const state = states.get(activeRound);
    if (state.matches.has(id)) return;
    const previous = state.selected;
    const opposite = side === 'left' ? 'right' : 'left';
    if (!previous || previous.side === side) {
      if (previous && previous.id === id) {
        state.selected = null;
        intro();
      } else {
        state.selected = {side,id};
        notify('ready','Card selected','Now choose a card from the '+opposite+' column.');
      }
      renderCards();
      if (keyboard && state.selected) firstUnmatched(opposite)?.focus();
      return;
    }

    const pair = rounds[activeRound].pairs[side === 'left' ? id : previous.id];
    if (previous.id !== id) {
      state.selected = {side:'left',id:side === 'left' ? id : previous.id};
      const message = 'Choose another card from the right column. '+pair[3];
      renderCards();
      if (keyboard && side === 'left') firstUnmatched('right')?.focus();
      notify('retry','Try again',message);
      state.lastMessage = {kind:'retry',title:'Try again',message};
      return;
    }

    state.matches.set(id,state.matches.size+1);
    state.selected = null;
    const title = state.matches.size === rounds[activeRound].pairs.length ? 'Round complete' : 'Matched';
    state.lastMessage = {kind:'correct',title,message:pair[2]};
    renderCards();
    notify('correct',title,pair[2]);
    if (keyboard) (firstUnmatched('left') || replay).focus();
  }

  function displayRound(focusCard=false) {
    const round = rounds[activeRound], state = states.get(activeRound) || newState();
    select.value = activeRound;
    instructions.textContent=round.instruction;
    leftHead.textContent=round.columns[0];rightHead.textContent=round.columns[1];
    left.replaceChildren(...round.pairs.map((_,i)=>card('left',i)));
    right.replaceChildren(...state.order.map(i=>card('right',i)));
    renderCards();
    if (state.selected) {
      notify('ready','Card selected','Choose a card from the '+(state.selected.side === 'left' ? 'right' : 'left')+' column.');
    } else if (state.lastMessage) {
      const {kind,title,message}=state.lastMessage;
      notify(kind,title,message);
    } else intro();
    if (focusCard) (firstUnmatched('left') || replay).focus();
  }

  function open(id) {
    if (!dialog) createDialog();
    if (id && Object.hasOwn(rounds,id)) activeRound = id;
    displayRound();
    if (!dialog.open) {
      opener = document.activeElement;
      dialog.showModal();
      dialog.querySelector('.mg-title').focus({preventScroll:true});
      dialog.querySelector('.mg-scroll').scrollTop=0;
    }
  }

  function close() {
    if (dialog?.open) dialog.close();
  }

  function createDialog() {
    dialog=document.createElement('dialog');
    dialog.id='match-games';
    dialog.setAttribute('aria-labelledby','mg-title');
    dialog.setAttribute('aria-describedby','mg-instruction');
    dialog.innerHTML=`<div class="mg-header">
      <div class="mg-heading"><span class="mg-emblem">${icon('match')}</span><h2 class="mg-title" id="mg-title" tabindex="-1">Matching games</h2></div>
      <button type="button" class="mg-close" aria-label="Close matching games" title="Close matching games">${icon('close')}</button></div>
      <div class="mg-scroll">
        <div class="mg-roundbar"><label for="mg-round">Round</label><select id="mg-round"></select><div class="mg-progress"><span class="mg-meter" aria-hidden="true"></span><span class="mg-count"></span></div></div>
        <p class="mg-instruction" id="mg-instruction"></p>
        <div class="mg-grid"><div class="mg-column" role="group" aria-labelledby="mg-left-head"><h3 id="mg-left-head"></h3><div class="mg-left"></div></div><div class="mg-column" role="group" aria-labelledby="mg-right-head"><h3 id="mg-right-head"></h3><div class="mg-right"></div></div></div>
      </div>
      <div class="mg-bottom"><div class="mg-feedback" role="status" aria-live="polite" aria-atomic="true"></div><button type="button" class="mg-replay"></button></div>`;
    document.body.append(dialog);
    const find = cls=>dialog.querySelector(cls);
    select=find('select');instructions=find('.mg-instruction');leftHead=find('#mg-left-head');rightHead=find('#mg-right-head');
    left=find('.mg-left');right=find('.mg-right');count=find('.mg-count');meter=find('.mg-meter');
    feedback=find('.mg-feedback');replay=find('.mg-replay');
    for (const [id,round] of Object.entries(rounds)) select.add(new Option(round.name,id));
    select.addEventListener('change',()=>{activeRound=select.value;displayRound();});
    replay.addEventListener('click',()=>{newState();displayRound(true);});
    find('.mg-close').addEventListener('click',close);
    dialog.addEventListener('click',event=>{
      const target=event.target.closest?.('.mg-card');
      if (target && !target.disabled) {
        choose(target.dataset.side,Number(target.dataset.id),event.detail === 0);
      } else if(event.target===dialog) {
        const r=dialog.getBoundingClientRect();
        if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) close();
      }
    });
    dialog.addEventListener('close',()=>{
      if(opener?.isConnected && typeof opener.focus==='function') opener.focus({preventScroll:true});
      opener=null;
      document.dispatchEvent(new CustomEvent('motion-game-close',{detail:{roundId:activeRound}}));
    });
  }

  window.matchGames={open,close};
})();
