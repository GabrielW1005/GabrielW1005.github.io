// Camera and colony navigation. Drawing is suspended while either control is folded.
const byId = id => document.getElementById(id);
const limit = (value, min, max) => Math.max(min, Math.min(max, value));
const livingNimble = e => e.type === 'nimble' && e.hp > 0;

function mapProjection(width, height, world) {
  const scale = Math.min(width / world.w, height / world.h);
  return {scale, left: (width - world.w * scale) / 2, top: (height - world.h * scale) / 2};
}

function paintTerrain(canvas, state) {
  const ctx = canvas.getContext('2d');
  const {world, habitat, exploration: fog} = state;
  const {scale, left, top} = mapProjection(canvas.width, canvas.height, world);
  ctx.fillStyle = '#16283f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(left, top);
  ctx.scale(scale, scale);
  ctx.fillStyle = habitat.ground;
  ctx.fillRect(0, 0, world.w, world.h);
  ctx.fillStyle = habitat.grass || '#526e4e';
  for (const tree of world.trees) {
    ctx.beginPath();
    ctx.arc(tree.x, tree.y, tree.r * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = habitat.water || '#7dbdcd';
  for (const pond of world.ponds) {
    ctx.beginPath();
    ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Opaque unknown cells prevent the map from giving away distant resources.
  for (let row = 0; row < fog.rows; row++) {
    for (let col = 0; col < fog.cols; col++) {
      const i = row * fog.cols + col;
      if (fog.cells[i] && fog.visible[i]) continue;
      ctx.fillStyle = fog.cells[i] ? '#12284068' : '#20344c';
      const x = col * fog.cellSize, y = row * fog.cellSize;
      ctx.fillRect(x, y, Math.min(fog.cellSize + 1 / scale, world.w - x), Math.min(fog.cellSize + 1 / scale, world.h - y));
    }
  }
  ctx.restore();
}

export function mountHabitatNavigation({getState, getCamera, getSelection, panTo, visit, paintPortrait, portraitAge}) {
  const dock = byId('habitatNavigation');
  const map = byId('minimapCanvas'), mapPanel = byId('minimapPanel'), mapToggle = byId('minimapToggle');
  const track = byId('nimbleRoster'), rosterPanel = byId('rosterPanel'), rosterToggle = byId('rosterToggle');
  const back = byId('rosterBack'), next = byId('rosterNext');
  const terrain = document.createElement('canvas'), portraitBuffer = document.createElement('canvas');
  const cards = new Map(), mapView = {};
  let lastMap = -Infinity, lastRoster = -Infinity, lastSelected;
  let cacheWorld, cacheExploration, cacheRevision, rosterState;
  let viewWidth = 0, viewHeight = 0;

  function fold(toggle, panel, open) {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    dock.classList.toggle('dock-expanded', !mapPanel.hidden || !rosterPanel.hidden);
    lastMap = lastRoster = -Infinity;
  }
  const roomy = matchMedia('(min-width: 850px) and (min-height: 610px)').matches;
  fold(mapToggle, mapPanel, roomy);
  fold(rosterToggle, rosterPanel, roomy);
  mapToggle.onclick = () => fold(mapToggle, mapPanel, mapPanel.hidden);
  rosterToggle.onclick = () => {
    fold(rosterToggle, rosterPanel, rosterPanel.hidden);
    if (!rosterPanel.hidden) syncRoster(getState(), getSelection());
  };
  dock.addEventListener('keydown', event => {
    if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
  });

  function drawMap(state, camera, selectedId) {
    const bounds = map.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(bounds.width * dpr), h = Math.round(bounds.height * dpr);
    if (!w || !h) return;
    const resized = map.width !== w || map.height !== h;
    if (resized) {
      map.width = terrain.width = w;
      map.height = terrain.height = h;
    }
    if (resized || cacheWorld !== state.world || cacheExploration !== state.exploration || cacheRevision !== state.exploration.revision) {
      terrain.width = w;
      terrain.height = h;
      paintTerrain(terrain, state);
      cacheWorld = state.world;
      cacheExploration = state.exploration;
      cacheRevision = state.exploration.revision;
    }
    const ctx = map.getContext('2d'), world = state.world;
    ctx.drawImage(terrain, 0, 0);
    const {scale, left, top} = mapProjection(w, h, world);
    const x = value => left + scale * limit(value, 0, world.w);
    const y = value => top + scale * limit(value, 0, world.h);
    const vx1 = x(camera.x - viewWidth / (2 * camera.zoom)), vx2 = x(camera.x + viewWidth / (2 * camera.zoom));
    const vy1 = y(camera.y - viewHeight / (2 * camera.zoom)), vy2 = y(camera.y + viewHeight / (2 * camera.zoom));
    ctx.strokeStyle = '#14243e';
    ctx.lineWidth = 3 * dpr;
    ctx.strokeRect(vx1, vy1, vx2 - vx1, vy2 - vy1);
    ctx.strokeStyle = '#fff8de';
    ctx.lineWidth = dpr;
    ctx.strokeRect(vx1, vy1, vx2 - vx1, vy2 - vy1);
    function dot(e, selected) {
      ctx.beginPath();
      ctx.arc(x(e.x), y(e.y), (selected ? 3.1 : 2.1) * dpr, 0, 2 * Math.PI);
      ctx.fillStyle = selected ? '#ffd255' : '#fa9394';
      ctx.fill();
      ctx.strokeStyle = '#14243e';
      ctx.stroke();
    }
    let selected;
    for (const e of state.entities) {
      if (!livingNimble(e)) continue;
      if (e.id === selectedId) selected = e;
      else dot(e, false);
    }
    if (selected) dot(selected, true);
  }

  function jump(event) {
    const world = getState().world, rect = map.getBoundingClientRect();
    const {scale, left, top} = mapProjection(rect.width, rect.height, world);
    if (!scale) return;
    const x = limit((event.clientX - rect.left - left) / scale, 0, world.w);
    const y = limit((event.clientY - rect.top - top) / scale, 0, world.h);
    panTo(x, y);
    lastMap = -Infinity;
  }
  // Handle click as well as drag, including assistive pointer emulation.
  let dragging = null;
  map.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    dragging = event.pointerId;
    map.setPointerCapture(event.pointerId);
    map.focus({preventScroll: true});
    jump(event);
  });
  map.addEventListener('pointermove', event => { if (dragging === event.pointerId) jump(event); });
  map.addEventListener('lostpointercapture', () => { dragging = null; });
  map.addEventListener('click', jump);
  map.addEventListener('keydown', event => {
    const camera = getCamera(), world = getState().world;
    const sx = Math.max(world.w * .03, viewWidth / camera.zoom * .28);
    const sy = Math.max(world.h * .03, viewHeight / camera.zoom * .28);
    let {x, y} = camera;
    switch (event.key) {
      case 'ArrowLeft': x -= sx; break;
      case 'ArrowRight': x += sx; break;
      case 'ArrowUp': y -= sy; break;
      case 'ArrowDown': y += sy; break;
      case 'Home': x = world.w / 2; y = world.h / 2; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    panTo(x, y);
    lastMap = -Infinity;
  });

  function scrollButtons() {
    back.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }
  function page(direction) {
    track.scrollBy({left: direction * Math.max(70, track.clientWidth * .85), behavior: 'instant'});
    scrollButtons();
  }
  back.onclick = () => page(-1);
  next.onclick = () => page(1);
  track.addEventListener('scroll', scrollButtons, {passive: true});
  track.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) || event.ctrlKey || track.scrollWidth <= track.clientWidth) return;
    event.preventDefault();
    track.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? track.clientWidth : 1);
  }, {passive: false});
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || !cards.size) return;
    event.preventDefault();
    event.stopPropagation();
    const list = Array.from(cards.values());
    const index = list.findIndex(card => card.button === event.target);
    let nextIndex = index + (event.key === 'ArrowLeft' ? -1 : 1);
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = list.length - 1;
    const button = list[limit(nextIndex, 0, list.length - 1)].button;
    button.focus({preventScroll: true});
    button.scrollIntoView({block: 'nearest', inline: 'nearest'});
  });
  new ResizeObserver(() => { if (!rosterPanel.hidden) scrollButtons(); }).observe(track);

  // Schedule bitmap work only for the visible strip and the next card on each side.
  // The simulation loop already suppresses updates behind a menu or in a hidden tab.
  const portraitObserver = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = cards.get(Number(entry.target.dataset.rosterId));
      if (card && card.button === entry.target) card.nearby = entry.isIntersecting;
    }
    lastRoster = -Infinity;
  }, {root: track, rootMargin: '0px 65px'});

  function syncRoster(state, selectedId) {
    if (state !== rosterState) {
      portraitObserver?.disconnect();
      track.replaceChildren();
      cards.clear();
      track.scrollLeft = 0;
      rosterState = state;
    }
    const live = new Set();
    for (const e of state.entities) {
      if (!livingNimble(e)) continue;
      live.add(e.id);
      let card = cards.get(e.id);
      if (!card) {
        const button = document.createElement('button'), portrait = document.createElement('canvas');
        const label = document.createElement('span');
        button.type = 'button';
        button.setAttribute('data-roster-id', String(e.id));
        portrait.width = 144;
        portrait.height = 88;
        portrait.setAttribute('aria-hidden', 'true');
        label.textContent = '#' + e.id + (e.sex === 'M' ? ' ♂' : ' ♀');
        button.setAttribute('aria-label', 'Inspect and follow Nimble ' + e.id + (e.sex === 'M' ? ', male' : ', female'));
        button.title = 'Inspect and follow Nimble ' + e.id;
        button.append(portrait);
        button.append(label);
        button.onclick = () => { visit(e.id); lastMap = lastRoster = -Infinity; };
        track.append(button);
        card = {button, portrait, nearby: !portraitObserver};
        cards.set(e.id, card);
        portraitObserver?.observe(button);
      }
      const selected = e.id === selectedId;
      if (card.selected !== selected) {
        card.button.setAttribute('aria-pressed', String(selected));
        card.selected = selected;
      }
      // Alleles can be edited in place. Cache one bitmap per living individual.
      if (!card.nearby) continue;
      const age = portraitAge(e);
      const signature = [age, e.sex, e.diet, e.pigments, !!e.pregnancy, e.action === 'courting', ...Object.values(e.genes || {})].join('|');
      if (card.signature !== signature) {
        // All portraits share a full-size drawing buffer. Each thumbnail retains
        // one small bitmap with the renderer's original aspect ratio.
        paintPortrait(portraitBuffer, e);
        const ctx = card.portrait.getContext('2d');
        ctx.clearRect(0, 0, 144, 88);
        ctx.drawImage(portraitBuffer, 0, 0, 144, 88);
        card.signature = signature;
      }
    }
    for (const [id, card] of cards) {
      if (!live.has(id)) {
        portraitObserver?.unobserve(card.button);
        card.button.remove();
        cards.delete(id);
      }
    }
    scrollButtons();
  }

  return {
    update(now, state, camera, selectedId, width, height) {
      if (mapPanel.hidden && rosterPanel.hidden) return;
      viewWidth = width;
      viewHeight = height;
      const changed = selectedId !== lastSelected;
      if (!mapPanel.hidden && (changed || now - lastMap >= 125)) {
        if (changed || lastMap === -Infinity || cacheWorld !== state.world || cacheRevision !== state.exploration.revision ||
            mapView.time !== state.time || mapView.x !== camera.x || mapView.y !== camera.y || mapView.zoom !== camera.zoom ||
            mapView.width !== width || mapView.height !== height) {
          drawMap(state, camera, selectedId);
          Object.assign(mapView, {time: state.time, x: camera.x, y: camera.y, zoom: camera.zoom, width, height});
        }
        lastMap = now;
      }
      if (!rosterPanel.hidden && (changed || now - lastRoster >= 500)) {
        syncRoster(state, selectedId);
        lastRoster = now;
      }
      lastSelected = selectedId;
    }
  };
}
