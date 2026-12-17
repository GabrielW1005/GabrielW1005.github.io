import {ANIMALS} from './data.js?v=20261213orders';
import {visibleToColony} from './expedition.js?v=20261217anatomy';

const missions = [
  {id: 'survey', title: 'Wildlife watch', reward: 1},
  {id: 'water', title: 'Safe passage', reward: 2},
  {id: 'trail', title: 'Into the wild', reward: 3}
];
const missionFor = id => missions.find(mission => mission.id === id);
const alive = e => e.type === 'nimble' && e.hp > 0;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const required = (book, id) => id === 'survey' && book.round > 1 ? 3 : 2;
const count = (book, id) => id === 'survey' ? book.species.length : id === 'trail' ? book.sites.length : book.water;
const finished = (book, id) => count(book, id) === required(book, id);
const leg = book => book.active === 'trail' ? 'landmark' : book.water === 0 ? 'pond' : 'shelter';
const locations = (state, kind) => kind === 'landmark' ? state.expedition.landmarks : kind === 'pond' ? state.world.ponds : state.world.shelters;

export function newMissions(previous) {
  if (previous) {
    // A selected route belongs to the old world. All earned stamps travel.
    return {...previous, route: null, species: [...previous.species], sites: [...previous.sites], claimed: [...previous.claimed]};
  }
  return {round: 1, active: null, species: [], sites: [], water: 0, route: null, claimed: []};
}

export function restoreMissions(raw, state) {
  if (raw == null) return newMissions();
  const fail = () => { throw Error('The field mission record is invalid.'); };
  const whole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  function unique(items, max, valid) {
    if (!Array.isArray(items) || items.length > max || new Set(items).size !== items.length || !items.every(valid)) fail();
    return [...items];
  }
  if (!whole(raw.round, 1, 1e8) || !whole(raw.water, 0, 2)) fail();
  const book = {
    round: raw.round, active: raw.active, water: raw.water,
    species: unique(raw.species, required(raw, 'survey'), type => typeof type === 'string' && Object.hasOwn(ANIMALS, type)),
    sites: unique(raw.sites, 2, id => state.expedition.landmarks.some(site => site.id === id)),
    claimed: unique(raw.claimed, missions.length, missionFor), route: null
  };
  if (book.claimed.some(id => !finished(book, id))) fail();
  if (book.active !== null && (!missionFor(book.active) || book.claimed.includes(book.active))) fail();
  if (raw.route != null) {
    const {scout, index, x, y} = raw.route;
    if (!['water','trail'].includes(book.active) || finished(book, book.active)) fail();
    const kind = leg(book), sites = locations(state, kind);
    if (!whole(index, 0, sites.length - 1) || !whole(scout, 1, 1e9)) fail();
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > state.world.w || y < 0 || y > state.world.h) fail();
    const p = sites[index];
    if (kind === 'landmark' && book.sites.includes(p.id)) fail();
    const d = kind === 'pond' ? Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry) : distance(p, {x, y});
    if (kind === 'pond' ? Math.abs(d - 1) > .01 : d > .1) fail();
    if (state.entities.some(e => alive(e) && e.id === scout)) book.route = {scout, index, x, y};
  }
  return book;
}

function note(state, text) {
  const entry = {time: state.time, text};
  for (const list of [state.events, state.expedition.log]) {
    list.unshift(entry);
    if (list.length > 8) list.pop();
  }
  return text;
}

function record(state, text) {
  const book = state.missions, id = book.active;
  if (!finished(book, id)) return note(state, text);
  const mission = missionFor(id);
  return note(state, mission.title + ' complete! Open Missions to collect +' + mission.reward + '.');
}

export function observeMission(state, entity) {
  const book = state.missions;
  if (book?.active !== 'survey' || finished(book, 'survey') || !entity || entity.hp <= 0 || !Object.hasOwn(ANIMALS, entity.type)) return;
  if (!visibleToColony(state, entity.x, entity.y) || book.species.includes(entity.type)) return;
  book.species.push(entity.type);
  return record(state, ANIMALS[entity.type].name + ' recorded. Tap a different species in the habitat.');
}

function stopRoute(state) {
  const route = state.missions.route;
  if (!route) return;
  const scout = state.entities.find(e => e.id === route.scout);
  // Never erase a player's newer movement order.
  if (scout?.target && distance(scout.target, route) < .1) scout.target = null;
  state.missions.route = null;
}

// Run with the fog update (four checks per second), only for commissioned journeys.
export function updateMissions(state) {
  const book = state.missions, route = book?.route;
  if (!route) return;
  const scout = state.entities.find(e => e.id === route.scout && alive(e));
  const kind = leg(book), location = locations(state, kind)[route.index];
  if (!scout || (kind === 'pond' && location.water <= 0)) {
    stopRoute(state);
    note(state, scout ? 'This pond dried up. Open Missions for a new route.' : 'Scout lost. Choose another Nimble in Missions.');
    return;
  }
  const radius = kind === 'shelter' ? location.r * .84 : kind === 'landmark' ? 205 : 38;
  if (distance(scout, route) <= radius) {
    stopRoute(state);
    if (kind === 'landmark') {
      book.sites.push(location.id);
      record(state, location.name + ' surveyed. Open Missions for the second route.');
    } else {
      book.water++;
      record(state, 'Fresh water located. Open Missions to guide a Nimble to shelter.');
    }
  } else if (!scout.target || distance(scout.target, route) >= .1) {
    stopRoute(state);
    note(state, 'New order received. Resume your route in Missions.');
  }
}

function planRoute(state, book, scout) {
  const kind = leg(book), sites = locations(state, kind);
  let best = Infinity, route = null;
  for (const [index, site] of sites.entries()) {
    if (kind === 'landmark' && book.sites.includes(site.id)) continue;
    if (kind === 'pond' && site.water <= 0) continue;
    let {x,y} = site;
    if (kind === 'pond') {
      // Aim for the near shore, leaving the scout on the edge of the water.
      const dx = scout.x - x, dy = scout.y - y;
      const d = Math.hypot(dx / site.rx, dy / site.ry);
      x += d ? dx / d : site.rx;
      y += d ? dy / d : 0;
      if (x < 28 || x > state.world.w - 28 || y < 28 || y > state.world.h - 28) continue;
    }
    let score = distance(scout, {x, y});
    if (kind === 'landmark') {
      if (score < 240) continue;
      if (state.expedition.discovered.includes(site.id)) score += state.world.w + state.world.h;
    }
    if (score < best) {
      best = score;
      route = {scout: scout.id, index, x, y};
    }
  }
  return route;
}

function scoutFor(state, selectedId) {
  const selected = state.entities.find(e => e.id === selectedId && alive(e));
  if (selected) return selected;
  let scout;
  for (const e of state.entities) if (alive(e) && (!scout || e.age > scout.age)) scout = e;
  return scout;
}

// The board offers one active route. Switching cards preserves completed steps.
export function chooseMission(state, id, selectedId) {
  const book = state.missions, mission = missionFor(id);
  if (!mission || book.claimed.includes(id)) return;
  if (finished(book, id)) {
    book.claimed.push(id);
    if (book.active === id) book.active = null;
    state.evolution.points = Math.min(10000, state.evolution.points + mission.reward);
    state.evolution.totalPoints = Math.min(100000, state.evolution.totalPoints + mission.reward);
    state.expedition.pointsEarned += mission.reward;
    const full = book.claimed.length === missions.length;
    return {claimed: true, text: note(state, mission.title + ' · +' + mission.reward + (mission.reward === 1 ? ' mutation point.' : ' mutation points.') + (full ? ' All three field stamps earned!' : ''))};
  }
  const scout = scoutFor(state, selectedId);
  if (!scout) return;
  if (id === 'survey') {
    stopRoute(state);
    book.active = id;
    return {text: 'Tap the marked wild animals. Record ' + required(book, id) + ' different species.'};
  }
  const route = planRoute(state, {...book, active: id}, scout);
  if (!route) return {text: 'No usable route here yet. Try a different mission or travel to a new habitat.'};
  stopRoute(state);
  book.active = id;
  book.route = route;
  scout.auto = true;
  scout.target = {x: route.x, y: route.y};
  const goal = {landmark: 'a landmark', pond: 'a pond', shelter: 'shelter'}[leg(book)];
  return {scout: scout.id, text: 'Nimble ' + scout.id + ' is heading to ' + goal + '. Watch for the gold flag.'};
}

export function missionSummary(state) {
  const book = state.missions;
  if (!book) return {active: false, ready: false, label: 'Choose a mission', short: 'Missions', progress: ''};
  const ready = missions.find(m => finished(book, m.id) && !book.claimed.includes(m.id));
  if (ready) return {active:true, ready:true, label:ready.title + ' complete', short:'Collect +' + ready.reward, progress: ''};
  const id = book.active;
  if (!id) return {active: false, ready: false, label:'Choose a mission', short:book.claimed.length === 3 ? 'Missions ✓' : 'Missions', progress:''};
  const progress = count(book, id) + '/' + required(book, id);
  const goal = id === 'survey' ? 'Tap wild species' : !book.route ? 'Send a scout' :
    id === 'trail' ? 'Visit landmarks' : book.water === 0 ? 'Reach the pond' : 'Find shelter';
  return {active:true, ready:false, label:goal + ' · ' + progress, short:'Missions', progress};
}

// Keep the fog opaque. The scout's pennant is a destination, never a reveal.
export function drawMissionMarker(c, state, zoom, time) {
  const book = state.missions;
  if (!book?.active) return;
  if (book.active === 'survey' && !finished(book, 'survey')) {
    c.save();
    c.strokeStyle = '#183355'; c.fillStyle = '#ffd05b'; c.lineWidth = 1.8 / zoom;
    const r = 5 / zoom;
    for (const e of state.entities) {
      if (e.type === 'nimble' || e.hp <= 0 || book.species.includes(e.type) || !visibleToColony(state, e.x, e.y)) continue;
      const y = e.y - (24 + 2 * Math.sin(time * 3)) / zoom;
      c.beginPath(); c.moveTo(e.x - r, y - r); c.lineTo(e.x + r, y - r); c.lineTo(e.x, y + r * .4);
      c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
    return;
  }
  const route = book.route;
  if (!route) return;
  const scout = state.entities.find(e => e.id === route.scout && alive(e));
  if (!scout) return;
  c.save();
  c.translate(route.x, route.y);
  c.scale(1 / zoom, 1 / zoom);
  c.lineCap = 'round';
  c.setLineDash([2,9]); c.strokeStyle = '#ffdc76'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(0,0); c.lineTo((scout.x - route.x) * zoom, (scout.y - route.y) * zoom); c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#173353'; c.strokeStyle = '#ffe096'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(0,0,10,4.5,0,0,Math.PI*2); c.fill(); c.stroke();
  c.strokeStyle = '#173353'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(0,0); c.lineTo(0,-36); c.stroke();
  c.strokeStyle = '#fff4cc'; c.lineWidth = 1.8; c.stroke();
  const tip = -28 + Math.sin(time*4)*2;
  c.fillStyle = '#ffcb48'; c.strokeStyle = '#173353';
  c.beginPath(); c.moveTo(0,-35); c.lineTo(23,tip); c.lineTo(0,-19); c.closePath(); c.fill(); c.stroke();
  c.restore();
}

function cardText(state, mission) {
  const {id} = mission;
  const book = state.missions, target = required(book, id);
  const active = book.active === id, claimed = book.claimed.includes(id);
  const route = active && book.route;
  const status = claimed ? 'Stamp earned' : finished(book,id) ? 'Complete' : active ? 'In progress' : 'Available';
  const details = {
    survey: ['Tap ' + target + ' different wild species marked in gold.', 'Watch for animals within your colony’s sight.', 'Start watching'],
    water: ['Find fresh water, then guide a Nimble to shelter.', 'Thirst and danger can delay the journey.', 'Go to the pond'],
    trail: ['Send a scout to two different landmarks.', 'Follow the gold trail into unexplored ground.', 'Send a scout']
  };
  let [description, hint, action] = details[id];
  if (id === 'survey' && book.species.length) hint = 'Recorded ' + book.species.map(k => ANIMALS[k].name).join(', ') + '.';
  if (id === 'water' && book.water) {
    hint = 'Pond reached. Complete the journey to a refuge.';
    action = 'Go to shelter';
  }
  if (id === 'trail' && book.sites.length) {
    hint = 'First landmark reached. Choose the next route.';
    action = 'Next landmark';
  }
  if (route) {
    hint = 'Nimble ' + route.scout + ' is following the gold trail.';
    action = 'Follow scout';
  } else if (id === 'survey' && active) {
    action = 'Resume survey';
  }
  if (finished(book,id)) {
    hint = ['Different species share food, water and space.', 'Food, water and shelter make a suitable habitat.', 'Travel connects separated resources and populations.'][missions.indexOf(mission)];
    action = claimed ? '✓ Collected' : 'Collect +' + mission.reward;
  }
  return {status, description, hint, action, claimed};
}

export function showMissions(state, controls) {
  const {showPanel, closePanel, save, updateUI, toast, visitNimble, selectedId} = controls;
  const book = state.missions, scout = scoutFor(state, book.route?.scout || selectedId);
  const cards = missions.map(m => {
    const {id, title, reward} = m;
    const done = count(book, id), target = required(book, id);
    const {status, description, hint, action, claimed} = cardText(state, m);
    const steps = id === 'water' ? ['Pond', 'Shelter'] : Array.from({length:target}, (_,i) => (id === 'survey' ? 'Species ' : 'Site ') + (i+1));
    const tracker = steps.map((label,i) => '<span class="' + (i < done ? 'checked' : '') + '">' + (i < done ? '✓ ' : '') + label + '</span>').join('');
    return `<button class="mission-card ${book.active === id ? 'is-active' : ''}" type="button" data-mission="${id}" ${claimed ? 'disabled' : ''}>
      <span class="mission-scene">${scene(id)}<span class="mission-value">✦ +${reward}</span></span>
      <span class="mission-body">
        <span class="mission-status">${status} · ${done}/${target}</span>
        <strong>${title}</strong>
        <span class="mission-brief">${description}</span>
        <span class="mission-track">${tracker}</span>
        <span class="mission-tip">${hint}</span>
        <span class="mission-action">${action}</span>
      </span>
    </button>`;
  }).join('');
  const complete = book.claimed.length === missions.length;
  const next = complete ? '<button id="nextMissions" class="primary wide">Start the next field season</button>' : '';
  const note = complete ? 'All three field stamps earned.' : 'Switch missions anytime. Completed steps are saved.';
  const candidates = state.entities.filter(alive).map(e =>
    `<option value="${e.id}" ${scout === e ? 'selected' : ''}>Nimble ${e.id} · ${Math.round(e.hp)} HP · ${Math.round(e.hydration)}% water</option>`
  );
  const picker = !complete && scout ? `<label class="mission-picker">Field scout
    <select id="missionScout">${candidates.join('')}</select>
  </label>` : '';
  showPanel('Field missions', `<div class="mission-board">${cards}</div>
    <div class="mission-footer">${picker}<p class="mission-help">${note}</p></div>${next}`,
    'missions', 'FIELD BOOK ' + book.round + '   ·   ' + book.claimed.length + ' / 3 STAMPS');
  const selector = document.getElementById('missionScout');
  const route = book.route;
  if (selector && route && scout?.id === route.scout) {
    const action = document.querySelector('#panelBody .is-active .mission-action');
    selector.onchange = () => {
      action.textContent = Number(selector.value) === route.scout ? 'Follow scout' : 'Switch scout';
    };
    selector.value = String(route.scout);
  }
  for (const card of document.querySelectorAll('#panelBody [data-mission]')) {
    card.onclick = () => {
      const id = card.dataset.mission;
      const scoutId = selector ? Number(selector.value) : selectedId;
      if (book.active === id && book.route?.scout === scoutId && state.entities.some(e => e.id === scoutId && alive(e))) {
        closePanel(); visitNimble(scoutId);
        return;
      }
      const result = chooseMission(state, id, scoutId);
      if (!result) return;
      closePanel();
      if (result.scout) visitNimble(result.scout);
      save(); updateUI(); toast(result.text);
    };
  }
  if (complete) {
    document.getElementById('nextMissions').onclick = () => {
      if (state.missions !== book || book.claimed.length !== missions.length) return;
      state.missions = {...newMissions(), round:book.round + 1};
      save(); updateUI(); showMissions(state, controls);
    };
  }
}

// Small vector field stamps render only while the mission board is open.
function scene(id) {
  const sky = id === 'trail' ? '#f2ad78' : id === 'water' ? '#84c5dc' : '#a8d3ca';
  const motifs = {
    survey: `
      <path d="M0 159Q155 132 282 115L320 109V125Q210 134 0 190Z" fill="#724931"/>
      <path d="M68 152Q116 126 130 99M238 123Q272 96 280 62" fill="none" stroke="#724931" stroke-width="6"/>
      <path d="M243 118Q237 86 210 86Q209 107 243 118M267 88Q251 66 268 48Q282 70 267 88M266 94Q280 71 300 80Q291 101 266 94M72 151Q51 117 30 125Q38 148 72 151" fill="#416e60"/>
      <path d="M150 115l-4 23 12-2M179 110l-5 23 11-2" stroke="#924839" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M146 106L78 148L121 105Z" fill="#15415d"/>
      <path d="M137 117Q164 140 185 117Q203 99 194 67Q173 36 145 68L121 100Z" fill="#ec8d47"/>
      <path d="M119 102Q142 85 147 63C151 29 197 27 203 62L197 80C183 64 146 70 150 95Q147 116 95 128Z" fill="#20516b"/>
      <path d="M110 117Q140 64 163 79Q183 105 110 117M152 55L132 36L160 44L153 29L178 42" fill="#327e90"/>
      <path d="M118 111L151 86M137 107L160 90M146 105L163 98" fill="none" stroke="#6ac6c5" stroke-linecap="round" stroke-width="3"/>
      <path d="M197 55L235 65L199 70Z" fill="#233856"/>
      <path d="M189 72Q176 71 162 80Q180 104 194 80Z" fill="#fff4d6"/>
      <circle cx="185" cy="56" r="9" fill="#f4dec4"/><circle cx="186" cy="56" r="6" fill="#143244"/><circle cx="188" cy="54" r="2" fill="white"/>
      <path d="M78 174Q111 112 137 159Q125 173 78 174M215 164Q220 125 251 137Q246 158 215 164" fill="#234f4f"/>`,
    water: `
      <path d="M0 100L56 44L118 102L180 58L245 86L299 43L320 57V140H0Z" fill="#618b9d"/>
      <path d="M0 106Q73 83 132 105T320 78L320 140H0Z" fill="#3d7d76"/>
      <path d="M0 119Q122 88 252 106L320 99V180H0Z" fill="#55a7c6"/>
      <path d="M82 112Q156 99 263 106L212 118H76Q35 119 46 131Q99 140 203 134T329 138L342 165Q255 140 164 151T12 145L23 122Z" fill="#9bdacc"/>
      <path d="M-10 108L32 84L67 90L90 116L12 139L-10 123M165 163L240 127L303 120L340 129V182H172Z" fill="#8ca255"/>
      <path d="M192 133Q224 74 295 103L330 118Q270 109 227 125Z" fill="#3b6348"/>
      <path d="M262 130Q218 136 206 148Q211 119 236 118Q253 117 262 130Z" fill="#213a42"/>
      <path d="M100 115h69M77 128h37M145 142h44M121 126h14" stroke="#d6f7e6" stroke-width="3" stroke-linecap="round"/>
      <g fill="#184e50"><path d="M11 115L32 67H25L45 22L65 67H58L78 115ZM203 103L221 66H215L238 18L262 66H255L275 103ZM259 103L285 37L313 103Z"/></g>
      <path d="M0 136Q30 125 99 152T234 167L320 142V180H0Z" fill="#315847"/>`,
    trail: `
      <path d="M0 125L43 75L122 106L186 25L255 91L305 48L320 71V180H0Z" fill="#8a7484"/>
      <path d="M186 25L165 78L159 67L136 89ZM186 25L205 56L195 50L208 72L174 54Z" fill="#fff0d5"/>
      <path d="M0 92L44 48L112 103L212 66L319 122V181H0Z" fill="#596381"/>
      <path d="M0 129L84 93L175 111L225 90Q280 78 326 116L328 180H0Z" fill="#364d69"/>
      <path d="M-1 142L79 84L149 91L188 125L264 157L320 168V180H0Z" fill="#214159"/>
      <path d="M10 175Q115 95 193 122Q227 134 305 170L330 182H-2Z" fill="#50745a"/>
      <path d="M130 180Q135 157 175 147T170 118Q250 142 198 154T183 180Z" fill="#ebbd75"/>
      <path d="M149 118V44" stroke="#2b4058" stroke-width="5" stroke-linecap="round"/>
      <path d="M151 45Q169 42 181 51T204 54L192 66L196 79Q184 79 174 71T151 68Z" fill="#d74a35"/>
      <circle cx="149" cy="43" r="5" fill="#f8cb5a"/>
      <path d="M0 178L42 78L77 172L96 109L123 180Z M228 180L255 105L270 146L301 62L322 143V180Z" fill="#142f42"/>`
  };
  return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <rect width="320" height="180" fill="${sky}"/>
    <circle cx="${id === 'survey' ? 110 : 113}" cy="59" r="41" fill="#ffe49e"/>
    <path d="M-10 58H101Q87 47 73 48Q58 25 43 46Q21 39 8 51Z M212 40H315Q304 29 290 34Q266 6 246 28Q224 26 212 40Z" fill="#fff7cf" opacity=".82"/>
    ${motifs[id]}
  </svg>`;
}
