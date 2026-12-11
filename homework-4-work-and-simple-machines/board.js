(() => {
  'use strict';

  const storagePrefix = 'motion-practice-draw-v2:';
  const drafts = new Map();
  let canvas, context, textBox, undoButton, clearButton;
  let activeId = null;
  let pointer = null;
  let stroke = null;
  let cssWidth = 0;
  let cssHeight = 0;
  let saveTimer;

  function current() {
    return drafts.get(activeId);
  }

  function read(id) {
    if (drafts.has(id)) return drafts.get(id);
    const draft = { strokes: [], text: '', beforeClear: null };
    try {
      const raw = JSON.parse(localStorage.getItem(storagePrefix + id));
      if (typeof raw?.text === 'string') draft.text = raw.text;
      if (Array.isArray(raw?.strokes)) {
        draft.strokes = raw.strokes.filter(line =>
          Array.isArray(line) && line.length && line.every(point =>
            Array.isArray(point) && point.length === 2 &&
            point.every(n => Number.isFinite(n) && n >= 0 && n <= 1)));
      }
    } catch { /* The board still works in memory if storage is unavailable. */ }
    drafts.set(id, draft);
    return draft;
  }

  function save() {
    clearTimeout(saveTimer);
    if (activeId === null) return;
    const {strokes, text} = current();
    try {
      if (strokes.length || text) {
        localStorage.setItem(storagePrefix + activeId, JSON.stringify({strokes, text}));
      } else {
        localStorage.removeItem(storagePrefix + activeId);
      }
    } catch { /* Keep the current draft in memory. */ }
  }

  function updateButtons() {
    const draft = current();
    undoButton.disabled = !draft || (!draft.strokes.length && !draft.beforeClear);
    clearButton.disabled = !draft || (!draft.strokes.length && !draft.text);
  }

  function dot(point) {
    context.beginPath();
    context.arc(point[0] * cssWidth, point[1] * cssHeight, context.lineWidth / 2, 0, 2 * Math.PI);
    context.fill();
  }

  function renderStroke(points) {
    if (points.length === 1) {
      dot(points[0]);
      return;
    }
    context.beginPath();
    context.moveTo(points[0][0] * cssWidth, points[0][1] * cssHeight);
    for (let i = 1; i < points.length; i++) {
      context.lineTo(points[i][0] * cssWidth, points[i][1] * cssHeight);
    }
    context.stroke();
  }

  function redraw() {
    if (activeId === null || !cssWidth || !cssHeight) return;
    context.clearRect(0, 0, cssWidth, cssHeight);
    for (const points of current().strokes) renderStroke(points);
  }

  function resize() {
    if (!canvas || activeId === null) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    cssWidth = rect.width;
    cssHeight = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const w = Math.round(cssWidth * ratio), h = Math.round(cssHeight * ratio);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    context.setTransform(w / cssWidth, 0, 0, h / cssHeight, 0, 0);
    context.strokeStyle = context.fillStyle = '#f4cc77';
    context.lineJoin = context.lineCap = 'round';
    context.lineWidth = 2.8;
    redraw();
  }

  function pointFrom(e, rect) {
    const dimension = (p, origin, size) =>
      Math.round(Math.min(1, Math.max(0, (p - origin) / size)) * 10000) / 10000;
    return [dimension(e.clientX, rect.left, rect.width), dimension(e.clientY, rect.top, rect.height)];
  }

  function start(e) {
    if (activeId === null || e.button !== 0 || pointer !== null) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    e.preventDefault();
    pointer = e.pointerId;
    stroke = [pointFrom(e, rect)];
    current().strokes.push(stroke);
    canvas.setPointerCapture(e.pointerId);
    dot(stroke[0]);
    updateButtons();
  }

  function extend(e) {
    if (pointer !== e.pointerId || !stroke) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const previous = stroke[stroke.length - 1];
    const segment = [previous];
    function append(event) {
      const p = pointFrom(event, rect);
      const last = segment[segment.length - 1];
      if (p[0] === last[0] && p[1] === last[1]) return;
      segment.push(p);
      stroke.push(p);
    }
    for (const coalesced of e.getCoalescedEvents?.() || []) append(coalesced);
    append(e);
    if (segment.length > 1) renderStroke(segment);
  }

  function finish() {
    if (pointer === null) return;
    const id = pointer;
    pointer = stroke = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    save();
  }

  function attach() {
    if (canvas) return;
    canvas = document.getElementById('ink');
    context = canvas.getContext('2d');
    textBox = document.getElementById('scratchText');
    undoButton = document.getElementById('undo');
    clearButton = document.getElementById('clear');

    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', extend);
    canvas.addEventListener('pointerup', e => {
      if (pointer !== e.pointerId) return;
      extend(e);
      finish();
    });
    const interrupt = e => { if (pointer === e.pointerId) finish(); };
    canvas.addEventListener('pointercancel', interrupt);
    canvas.addEventListener('lostpointercapture', interrupt);
    textBox.addEventListener('input', () => {
      if (activeId === null) return;
      current().text = textBox.value;
      updateButtons();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(save, 200);
    });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  }

  function close() {
    if (activeId === null) return;
    finish();
    save();
    activeId = null;
    updateButtons();
  }

  function open(id) {
    attach();
    if (activeId !== null) close();
    activeId = String(id);
    const draft = read(activeId);
    textBox.value = draft.text;
    updateButtons();
    resize();
  }

  function undo() {
    if (activeId === null) return;
    finish();
    const draft = current();
    if (draft.strokes.length) {
      draft.strokes.pop();
    } else if (draft.beforeClear) {
      const old = draft.beforeClear;
      draft.strokes = old.strokes;
      draft.text = [old.text, draft.text].filter(Boolean).join('\n');
      draft.beforeClear = null;
      textBox.value = draft.text;
    }
    redraw();
    updateButtons();
    save();
  }

  function clear() {
    if (activeId === null) return;
    finish();
    const draft = current();
    if (!draft.strokes.length && !draft.text) return;
    draft.beforeClear = {strokes: draft.strokes, text: draft.text};
    draft.strokes = [];
    draft.text = textBox.value = '';
    redraw();
    updateButtons();
    save();
  }

  window.practiceBoard = {open, close, undo, clear, resize};
})();
