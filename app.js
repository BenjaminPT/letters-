import {
  STYLES, RATIOS, FONTS, LOOKS, RANDOM_PAIRS, render, ensureFonts, hasCyrillic,
  createPlaceholder, fileToCanvas, applyLook, makeBackground, trimBars, drawFontSample,
} from './render.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const state = {
  photoOrig: null, photo: null, isSample: true,
  noPhoto: false, bgColor: '#ff3b4a', bgKind: 'solid', look: 'orig',
  text: '', sub: '', ratio: '4:5', seed: 0,
  variants: {}, colors: {}, pos: {}, fonts: {}, modes: {}, strokeW: {}, tr: {}, custom: {}, words: {}, globalFont: '', selWord: null, origColor: false, trim: true,
  styleId: STYLES[0].id,
};

const PREVIEW_W = 900;
const THUMB_W = 440;
const POS_LABELS = { auto: 'Авто', top: 'Верх', mid: 'Центр', bot: 'Низ' };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- шрифты: каждый подключается отдельным запросом, чтобы один сбой не ломал остальные ---------- */
FONTS.forEach((f) => {
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?family=${f.gf}&display=swap`;
  document.head.append(l);
});

/* ---------- анимации: Motion, если загрузился, иначе Web Animations API ---------- */
function anim(el, kf, opts = {}) {
  if (!el || reduceMotion.matches) return Promise.resolve();
  const M = window.Motion;
  if (M && typeof M.animate === 'function') {
    try { return Promise.resolve(M.animate(el, kf, opts)).catch(() => {}); } catch (e) { /* fallthrough */ }
  }
  const get = (k, i, d) => (kf[k] === undefined ? d : Array.isArray(kf[k]) ? kf[k][i] : kf[k]);
  const frame = (i) => ({
    opacity: get('opacity', i, 1),
    transform: `translate(${get('x', i, 0)}px,${get('y', i, 0)}px) scale(${get('scale', i, 1)}) rotate(${get('rotate', i, 0)}deg)`,
  });
  try {
    return el.animate([frame(0), frame(1)], {
      duration: (opts.duration ?? 0.4) * 1000, delay: (opts.delay || 0) * 1000,
      easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both',
    }).finished.catch(() => {});
  } catch (e) { return Promise.resolve(); }
}
const spring = { type: 'spring', visualDuration: 0.45, bounce: 0.18 };

/* ---------- сохранённые настройки ---------- */
function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem('letters-prefs') || '{}');
    if (typeof p.text === 'string') state.text = p.text;
    if (typeof p.sub === 'string') state.sub = p.sub;
    if (RATIOS[p.ratio]) state.ratio = p.ratio;
    if (LOOKS.some((l) => l.id === p.look)) state.look = p.look;
    if (typeof p.bgColor === 'string' && /^#[0-9a-f]{6}$/i.test(p.bgColor)) state.bgColor = p.bgColor;
    if (['solid', 'paper', 'gradient', 'blobs'].includes(p.bgKind)) state.bgKind = p.bgKind;
    state.noPhoto = !!p.noPhoto;
    state.origColor = !!p.origColor;
    if (p.trim === false) state.trim = false;
    if (typeof p.globalFont === 'string' && FONTS.some((f) => f.id === p.globalFont)) state.globalFont = p.globalFont;
  } catch (e) { /* приватный режим */ }
}
function savePrefs() {
  try {
    localStorage.setItem('letters-prefs', JSON.stringify({
      text: state.text, sub: state.sub, ratio: state.ratio, look: state.look,
      noPhoto: state.noPhoto, bgColor: state.bgColor, bgKind: state.bgKind, globalFont: state.globalFont, origColor: state.origColor, trim: state.trim,
    }));
  } catch (e) { /* ignore */ }
}

let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------- галерея ---------- */
const grid = $('#grid');
const cards = new Map();

function buildGrid() {
  grid.innerHTML = '';
  STYLES.forEach((s) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'card';
    btn.setAttribute('aria-label', `${s.name}: ${s.note}. Открыть настройки`);
    const canvas = document.createElement('canvas');
    const name = document.createElement('span'); name.className = 'name';
    const b = document.createElement('span'); b.textContent = s.name;
    const small = document.createElement('small'); small.textContent = s.note;
    name.append(b, small);
    btn.append(canvas, name); li.append(btn); grid.append(li);
    btn.addEventListener('click', () => openEditor(s.id, btn));
    cards.set(s.id, { li, btn, canvas });
  });
  applyRatioToCards();
}
function applyRatioToCards() {
  const [w, h] = RATIOS[state.ratio];
  cards.forEach(({ canvas }) => { canvas.style.aspectRatio = `${w} / ${h}`; });
}

let gridToken = 0;
async function renderGrid({ animate = false } = {}) {
  const my = ++gridToken;
  await ensureFonts(state.text + state.sub, usedFontIds());
  if (my !== gridToken) return;
  for (let i = 0; i < STYLES.length; i++) {
    if (my !== gridToken) return;
    const s = STYLES[i];
    try { render(cards.get(s.id).canvas, state, THUMB_W, s.id); } catch (e) { console.error('render failed', s.id, e); }
    await new Promise((r) => setTimeout(r, 0));
  }
  if (animate && my === gridToken) {
    STYLES.forEach((s, i) => anim(cards.get(s.id).btn, { opacity: [0, 1], y: [18, 0] }, { delay: Math.min(i, 12) * 0.035, ...spring }));
  }
}
let gridTimer = 0;
function scheduleGrid(opts) { clearTimeout(gridTimer); gridTimer = setTimeout(() => renderGrid(opts), 180); }

/* ---------- фото, стили фото, фон без фото ---------- */
function paintSlot() {
  const sc = $('#slot-canvas'), ctx = sc.getContext('2d'), p = state.photo;
  if (!p) return;
  const k = Math.max(sc.width / p.width, sc.height / p.height);
  const sw = sc.width / k, sh = sc.height / k;
  ctx.drawImage(p, (p.width - sw) / 2, (p.height - sh) / 2, sw, sh, 0, 0, sc.width, sc.height);
}

let rebuildToken = 0;
async function rebuildPhoto({ animate = true } = {}) {
  const my = ++rebuildToken;
  document.body.setAttribute('aria-busy', 'true');
  await new Promise((r) => setTimeout(r, 0));
  if (state.noPhoto) state.photo = makeBackground(state.bgKind, state.bgColor);
  else state.photo = applyLook(state.trim && !state.isSample ? trimBars(state.photoOrig) : state.photoOrig, state.look);
  if (my !== rebuildToken) return;
  document.body.removeAttribute('aria-busy');
  paintSlot();
  $('#slot-label-text').textContent = state.noPhoto ? 'Фон' : state.isSample ? 'Выбрать фото' : 'Заменить';
  $('#slot-hint').textContent = state.noPhoto
    ? 'Режим без фото: фон создаётся из выбранного цвета. Выключите переключатель, чтобы вернуться к фото.'
    : state.isSample
      ? 'Сейчас показан пример-фон. Выберите своё фото, перетащите файл сюда или вставьте из буфера (Ctrl/⌘ + V).'
      : 'Фото обрабатывается прямо на устройстве и никуда не отправляется.';
  renderGrid({ animate });
  if (!$('#editor').hidden) renderEditor();
}

async function loadFile(file) {
  if (!file || !file.type.startsWith('image/')) { toast('Выберите файл-изображение'); return; }
  try {
    state.photoOrig = await fileToCanvas(file);
    state.isSample = false; state.noPhoto = false;
    $('#nophoto').checked = false; syncBgUi(); savePrefs();
    rebuildPhoto();
  } catch (e) { toast('Не удалось открыть это фото. Попробуйте JPEG или PNG'); }
}

$('#pick').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', (e) => { loadFile(e.target.files[0]); e.target.value = ''; });
['dragenter', 'dragover'].forEach((ev) => document.addEventListener(ev, (e) => {
  if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); document.body.classList.add('dragging'); }
}));
['dragleave', 'drop'].forEach((ev) => document.addEventListener(ev, () => document.body.classList.remove('dragging')));
document.addEventListener('drop', (e) => { if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); loadFile(e.dataTransfer.files[0]); } });
document.addEventListener('paste', (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
  if (item) { e.preventDefault(); loadFile(item.getAsFile()); }
});

$$('input[name="look"]').forEach((r) => r.addEventListener('change', () => {
  state.look = r.value; savePrefs(); rebuildPhoto();
}));

function syncBgUi() {
  $('#bg-controls').hidden = !state.noPhoto;
  $('#nophoto').checked = state.noPhoto;
  $('#bgcolor').value = state.bgColor;
  $$('input[name="bgkind"]').forEach((r) => { r.checked = r.value === state.bgKind; });
  $$('input[name="look"]').forEach((r) => { r.checked = r.value === state.look; });
  $('#look-group').hidden = state.noPhoto;
  $('#origcolor').checked = state.origColor;
  $('#trimbars').checked = state.trim;
}
$('#origcolor').addEventListener('change', (e) => { state.origColor = e.target.checked; savePrefs(); renderGrid({ animate: false }); if (!$('#editor').hidden) renderEditor(); });
$('#trimbars').addEventListener('change', (e) => { state.trim = e.target.checked; savePrefs(); rebuildPhoto({ animate: false }); });
$('#nophoto').addEventListener('change', (e) => { state.noPhoto = e.target.checked; syncBgUi(); savePrefs(); rebuildPhoto(); });
$('#bgcolor').addEventListener('input', (e) => {
  state.bgColor = e.target.value; savePrefs();
  clearTimeout(bgTimer); bgTimer = setTimeout(() => rebuildPhoto({ animate: false }), 120);
});
let bgTimer = 0;
$$('input[name="bgkind"]').forEach((r) => r.addEventListener('change', () => { state.bgKind = r.value; savePrefs(); rebuildPhoto({ animate: false }); }));
$('#bgrandom').addEventListener('click', () => {
  const p = RANDOM_PAIRS[Math.floor(Math.random() * RANDOM_PAIRS.length)];
  state.bgColor = p.bg; $('#bgcolor').value = p.bg; savePrefs(); rebuildPhoto({ animate: false });
});

/* ---------- ввод текста ---------- */
const textEl = $('#text'), subEl = $('#sub'), edText = $('#ed-text');
function onText(v, from) {
  state.text = v;
  if (from !== textEl) textEl.value = v;
  if (from !== edText) edText.value = v;
  savePrefs();
  if (!$('#editor').hidden) scheduleEditor();
  scheduleGrid();
}
textEl.addEventListener('input', () => onText(textEl.value, textEl));
edText.addEventListener('input', () => onText(edText.value, edText));
subEl.addEventListener('input', () => {
  state.sub = subEl.value; savePrefs();
  if (!$('#editor').hidden) scheduleEditor();
  scheduleGrid();
});

$$('input[name="ratio"]').forEach((r) => r.addEventListener('change', () => {
  state.ratio = r.value; savePrefs(); applyRatioToCards(); renderGrid({ animate: true });
  if (!$('#editor').hidden) renderEditor();
  updateExportInfo();
}));

$('#shuffle').addEventListener('click', () => {
  state.seed += 1; state.variants = {}; state.colors = {}; state.pos = {}; state.custom = {};
  anim($('#shuffle-icon'), { rotate: [0, 180] }, { duration: 0.45 });
  renderGrid({ animate: true });
});

/* ---------- редактор ---------- */
const editor = $('#editor'), sheet = $('#ed-sheet'), edCanvas = $('#ed-canvas');
let lastTrigger = null, edRaf = 0;
const curStyle = () => STYLES.find((s) => s.id === state.styleId);
const fontOf = (id) => state.fonts[id] || state.globalFont || STYLES.find((s) => s.id === id).font;
const getTr = () => Object.assign({ dx: 0, dy: 0, k: 1, r: 0 }, state.tr[state.styleId] || {});
function setTr(patch) { state.tr[state.styleId] = Object.assign(getTr(), patch); }

function usedFontIds() {
  const ids = new Set(['inter', 'montserrat', 'unbounded', 'rubik', 'oswald', 'playfair', 'caveat', 'neucha', 'plex', 'amatic', 'bubbles', 'puddles', 'wetpaint']);
  if (state.globalFont) ids.add(state.globalFont);
  Object.values(state.fonts).forEach((f) => ids.add(f));
  Object.values(state.words).forEach((m) => Object.values(m).forEach((w) => w.font && ids.add(w.font)));
  return [...ids];
}
let lastHits = [];
function drawEditor() {
  const res = render(edCanvas, state, PREVIEW_W, state.styleId, { hits: true });
  lastHits = res.hits;
  /* подсветка выбранного слова (только в предпросмотре, в файл не попадает) */
  if (state.selWord && !panelHiddenWords()) {
    const x = edCanvas.getContext('2d');
    x.save(); x.lineWidth = 3; x.strokeStyle = '#d9f24a'; x.setLineDash([10, 7]);
    lastHits.filter((h) => h.key === state.selWord).forEach((h) => x.strokeRect(h.x0 - 6, h.y0 - 4, h.x1 - h.x0 + 12, h.y1 - h.y0 + 8));
    x.restore();
  }
  return res;
}
const panelHiddenWords = () => $('#panel-words').hidden;
function scheduleDraw() { cancelAnimationFrame(edRaf); edRaf = requestAnimationFrame(drawEditor); }
function scheduleEditor() {
  cancelAnimationFrame(edRaf);
  edRaf = requestAnimationFrame(async () => { await ensureFonts(state.text + state.sub, [fontOf(state.styleId)]); renderEditor(); });
}

function renderEditor() {
  const s = curStyle(), id = s.id;
  $('#ed-title').textContent = s.name;
  $('#ed-note').textContent = s.note;
  const res = drawEditor();
  edCanvas.setAttribute('aria-label', `Предпросмотр: ${s.name}. Перетаскивайте текст, масштабируйте двумя пальцами`);
  if (document.activeElement !== edText) edText.value = state.text;

  /* шрифты */
  renderFontPicker(s, res);
  renderWords();
  const mode = state.modes[id] || 'fill';
  $$('#ed-mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  $('#ctl-stroke').hidden = mode === 'fill';
  const sw = state.strokeW[id] || 4;
  $('#ed-stroke').value = String(sw); $('#ed-stroke-out').textContent = sw + ' px';

  /* цвета */
  const box = $('#ed-colors'); box.innerHTML = '';
  s.pals.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'swatch';
    b.style.background = p.bg || p.ink ? `linear-gradient(135deg, ${p.bg || p.ink} 50%, ${p.fg} 50%)` : `linear-gradient(135deg, #3a3631 50%, ${p.fg} 50%)`;
    b.setAttribute('aria-label', `Цветовая схема ${i + 1}`);
    b.setAttribute('aria-pressed', String(i === res.palIndex && !state.custom[id]));
    b.addEventListener('click', () => { state.colors[id] = i; delete state.custom[id]; renderEditor(); renderGrid({ animate: false }); });
    box.append(b);
  });
  const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const cu = state.custom[id] || {};
  $('#ed-fg').value = isHex(res.pal.fg) ? res.pal.fg : '#ffffff';
  const flatNow = !!res.pal.flat;
  $('#ctl-bgmode').hidden = !s.flatOk;
  $$('#ed-bgmode button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.bgmode === 'flat') === flatNow)));
  $('#ctl-bg').hidden = !(s.flatOk ? flatNow : !!res.pal.bg);
  $('#ed-bg').value = isHex(res.pal.bg) ? res.pal.bg : isHex(cu.bg) ? cu.bg : '#f2ea4e';
  $$('#ed-orig button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.orig === '1') === !!state.origColor)));

  /* положение */
  const posCtl = $('#ctl-pos'), seg = $('#ed-pos'); seg.innerHTML = '';
  if (s.positions.length) {
    posCtl.hidden = false;
    ['auto', ...s.positions].forEach((key) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = POS_LABELS[key];
      b.setAttribute('aria-pressed', String((state.pos[id] || 'auto') === key));
      b.addEventListener('click', () => { if (key === 'auto') delete state.pos[id]; else state.pos[id] = key; renderEditor(); });
      seg.append(b);
    });
  } else posCtl.hidden = true;
  const tr = getTr();
  $('#ed-scale').value = String(clamp(tr.k, 0.3, 3)); $('#ed-scale-out').textContent = Math.round(tr.k * 100) + '%';
  const deg = Math.round(((tr.r * 180) / Math.PI + 540) % 360 - 180);
  $('#ed-rot').value = String(deg); $('#ed-rot-out').textContent = deg + '°';
  updateExportInfo();
}

/* ---------- выбор шрифта ---------- */
function renderFontPicker(s, res) {
  const box = $('#ed-fonts');
  const cur = state.fonts[s.id] || 'auto';
  const defFont = FONTS.find((f) => f.id === s.font);
  box.innerHTML = '';
  const mk = (id, label, kind, f) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'font-btn'; b.dataset.font = id;
    b.setAttribute('aria-pressed', String(cur === id));
    const sample = document.createElement('span'); sample.className = 'font-sample';
    if (f && f.glyphs) {
      const cv = document.createElement('canvas'); cv.width = 300; cv.height = 68; sample.append(cv);
      drawFontSample(cv, f.id, 'Aa Бв 12', getComputedStyle(document.body).color);
    } else {
      sample.textContent = 'Аа Aa';
      if (f) { sample.style.fontFamily = `"${f.fam}",${f.fb}`; sample.style.fontWeight = String(f.w); }
    }
    const name = document.createElement('span'); name.className = 'font-name'; name.textContent = label;
    const k = document.createElement('small'); k.textContent = kind;
    b.append(sample, name, k);
    b.addEventListener('click', async () => {
      if (id === 'auto') delete state.fonts[s.id]; else state.fonts[s.id] = id;
      await ensureFonts(state.text + state.sub, [id === 'auto' ? s.font : id]);
      renderEditor(); renderGrid();
    });
    return b;
  };
  box.append(mk('auto', 'Авто', defFont ? defFont.label : '', defFont));
  FONTS.forEach((f) => { const b = mk(f.id, f.label, f.kind, f); if (f.fx && !f.glyphs) b.querySelector('.font-sample').style.webkitTextStroke = Math.max(1, f.fx.grow * 28) + 'px currentColor'; box.append(b); });
  markCyrillic();
}
function markCyrillic() {
  const wantsCyr = /[а-яё]/i.test(state.text + state.sub);
  $$('#ed-fonts .font-btn').forEach((b) => {
    const id = b.dataset.font === 'auto' ? curStyle().font : b.dataset.font;
    const ok = hasCyrillic(id);
    b.classList.toggle('no-cyr', ok === false);
    const old = $('.badge', b); if (old) old.remove();
    if (ok === false) {
      const t = document.createElement('span'); t.className = 'badge';
      t.textContent = wantsCyr ? 'нет кириллицы, подставлен запасной' : 'нет кириллицы';
      b.append(t);
    }
  });
}
if (document.fonts) document.fonts.addEventListener('loadingdone', () => { if (!editor.hidden) markCyrillic(); });

$$('#ed-mode button').forEach((b) => b.addEventListener('click', () => {
  state.modes[state.styleId] = b.dataset.mode; renderEditor(); renderGrid();
}));
$('#ed-stroke').addEventListener('input', (e) => {
  state.strokeW[state.styleId] = parseFloat(e.target.value);
  $('#ed-stroke-out').textContent = e.target.value + ' px'; scheduleDraw();
});
$('#ed-stroke').addEventListener('change', () => renderGrid());

/* ---------- цвета ---------- */
function setCustom(patch) {
  const id = state.styleId, s = curStyle();
  const cur = Object.assign({}, state.custom[id] || {}, patch);
  if (patch.bg && s.flatOk) cur.flat = true;
  state.custom[id] = cur; scheduleDraw();
}
$('#ed-fg').addEventListener('input', (e) => setCustom({ fg: e.target.value }));
$('#ed-bg').addEventListener('input', (e) => setCustom({ bg: e.target.value }));
$('#ed-fg').addEventListener('change', () => { renderEditor(); renderGrid(); });
$('#ed-bg').addEventListener('change', () => { renderEditor(); renderGrid(); });
$$('#ed-orig button').forEach((b) => b.addEventListener('click', () => {
  state.origColor = b.dataset.orig === '1'; $('#origcolor').checked = state.origColor; savePrefs();
  renderEditor(); renderGrid({ animate: false });
}));
$$('#ed-bgmode button').forEach((b) => b.addEventListener('click', () => {
  const id = state.styleId, cur = Object.assign({}, state.custom[id] || {});
  if (b.dataset.bgmode === 'flat') { cur.flat = true; cur.bg = /^#[0-9a-f]{6}$/i.test(cur.bg || '') ? cur.bg : $('#ed-bg').value; } else cur.flat = false;
  state.custom[id] = cur; renderEditor(); renderGrid({ animate: false });
}));
$('#ed-random').addEventListener('click', () => {
  const p = RANDOM_PAIRS[Math.floor(Math.random() * RANDOM_PAIRS.length)];
  const s = curStyle();
  state.custom[s.id] = { fg: p.fg, bg: p.bg, ...(s.flatOk ? { flat: true } : {}) };
  renderEditor(); anim(edCanvas, { opacity: [0.5, 1], scale: [0.98, 1] }, spring);
});
$('#ed-resetcolors').addEventListener('click', () => { delete state.custom[state.styleId]; delete state.colors[state.styleId]; renderEditor(); renderGrid(); });

/* ---------- положение, размер, поворот: слайдеры + жесты ---------- */
$('#ed-scale').addEventListener('input', (e) => { setTr({ k: parseFloat(e.target.value) }); $('#ed-scale-out').textContent = Math.round(e.target.value * 100) + '%'; scheduleDraw(); });
$('#ed-rot').addEventListener('input', (e) => { setTr({ r: (parseFloat(e.target.value) * Math.PI) / 180 }); $('#ed-rot-out').textContent = e.target.value + '°'; scheduleDraw(); });
$('#ed-scale').addEventListener('change', () => renderGrid());
$('#ed-rot').addEventListener('change', () => renderGrid());
$('#ed-reset').addEventListener('click', () => { delete state.tr[state.styleId]; renderEditor(); renderGrid(); anim(edCanvas, { opacity: [0.6, 1] }, { duration: 0.25 }); });
$('#ed-variant').addEventListener('click', () => {
  const id = state.styleId;
  state.variants[id] = (state.variants[id] || 0) + 1; delete state.colors[id]; delete state.custom[id];
  renderEditor(); renderGrid();
  anim(edCanvas, { opacity: [0.4, 1], scale: [0.97, 1] }, spring);
});

const ptrs = new Map();
let tapInfo = null;
let g = null;
const pt = (e) => {
  const r = edCanvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * edCanvas.width, y: ((e.clientY - r.top) / r.height) * edCanvas.height };
};
const centroid = (ps) => ({ x: ps.reduce((a, p) => a + p.x, 0) / ps.length, y: ps.reduce((a, p) => a + p.y, 0) / ps.length });
/* точка исходной раскладки, которая сейчас лежит под q */
function inverseAt(q, tr) {
  const W = edCanvas.width, H = edCanvas.height, cx = W / 2, cy = H / 2;
  const vx = (q.x - cx - tr.dx * W) / tr.k, vy = (q.y - cy - tr.dy * H) / tr.k;
  const c = Math.cos(-tr.r), s = Math.sin(-tr.r);
  return { x: cx + vx * c - vy * s, y: cy + vx * s + vy * c };
}
/* смещение, при котором p0 окажется под q при масштабе k и повороте r */
function solve(p0, q, k, r) {
  const W = edCanvas.width, H = edCanvas.height, cx = W / 2, cy = H / 2;
  const vx = (p0.x - cx) * k, vy = (p0.y - cy) * k, c = Math.cos(r), s = Math.sin(r);
  return { dx: (q.x - cx - (vx * c - vy * s)) / W, dy: (q.y - cy - (vx * s + vy * c)) / H };
}
function startGesture() {
  const ps = [...ptrs.values()];
  if (!ps.length) { g = null; return; }
  const tr = getTr(), q = centroid(ps);
  g = { p0: inverseAt(q, tr), k: tr.k, r: tr.r, two: ps.length >= 2, d0: 0, a0: 0 };
  if (g.two) {
    g.d0 = Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) || 1;
    g.a0 = Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x);
  }
}
function moveGesture() {
  if (!g) return;
  const ps = [...ptrs.values()], q = centroid(ps);
  let k = g.k, r = g.r;
  if (g.two && ps.length >= 2) {
    k = clamp(g.k * (Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) / g.d0), 0.15, 5);
    r = g.r + (Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x) - g.a0);
  }
  setTr({ ...solve(g.p0, q, k, r), k, r });
  scheduleDraw();
}
edCanvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  edCanvas.setPointerCapture(e.pointerId);
  tapInfo = ptrs.size === 0 ? { p: pt(e), t: performance.now(), moved: false } : null;
  ptrs.set(e.pointerId, pt(e)); startGesture();
  edCanvas.classList.add('grabbing');
});
edCanvas.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  const p = pt(e);
  if (tapInfo && Math.hypot(p.x - tapInfo.p.x, p.y - tapInfo.p.y) < 8) return;   // дрожание пальца
  if (tapInfo) tapInfo.moved = true;
  ptrs.set(e.pointerId, p); moveGesture();
});
const endPtr = (e) => {
  if (!ptrs.has(e.pointerId)) return;
  const wasTap = e.type === 'pointerup' && tapInfo && !tapInfo.moved && performance.now() - tapInfo.t < 400 && ptrs.size === 1;
  ptrs.delete(e.pointerId); startGesture();
  if (wasTap) { tapInfo = null; edCanvas.classList.remove('grabbing'); if (tapSelect(pt(e))) return; }
  if (!ptrs.size) { edCanvas.classList.remove('grabbing'); syncAfterGesture(); }
};
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => edCanvas.addEventListener(ev, endPtr));
function syncAfterGesture() {
  const tr = getTr();
  $('#ed-scale').value = String(clamp(tr.k, 0.3, 3)); $('#ed-scale-out').textContent = Math.round(tr.k * 100) + '%';
  const deg = Math.round(((tr.r * 180) / Math.PI + 540) % 360 - 180);
  $('#ed-rot').value = String(deg); $('#ed-rot-out').textContent = deg + '°';
  renderGrid();
}
/* колесо мыши с Ctrl/⌘ и щипок на трекпаде (приходит как wheel с ctrlKey) */
edCanvas.addEventListener('wheel', (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;
  e.preventDefault();
  const tr = getTr(), q = pt(e), p0 = inverseAt(q, tr);
  const k = clamp(tr.k * Math.exp(-e.deltaY * 0.01), 0.15, 5);
  setTr({ ...solve(p0, q, k, tr.r), k });
  scheduleDraw(); clearTimeout(wheelT); wheelT = setTimeout(syncAfterGesture, 250);
}, { passive: false });
let wheelT = 0;
edCanvas.addEventListener('dblclick', () => { delete state.tr[state.styleId]; renderEditor(); renderGrid(); });
/* клавиатура: альтернатива перетаскиванию (WCAG 2.5.7) */
edCanvas.addEventListener('keydown', (e) => {
  const tr = getTr(), step = e.shiftKey ? 0.05 : 0.01;
  let handled = true;
  if (e.key === 'ArrowLeft') setTr({ dx: tr.dx - step });
  else if (e.key === 'ArrowRight') setTr({ dx: tr.dx + step });
  else if (e.key === 'ArrowUp') setTr({ dy: tr.dy - step });
  else if (e.key === 'ArrowDown') setTr({ dy: tr.dy + step });
  else if (e.key === '+' || e.key === '=') setTr({ k: clamp(tr.k * 1.08, 0.15, 5) });
  else if (e.key === '-' || e.key === '_') setTr({ k: clamp(tr.k / 1.08, 0.15, 5) });
  else if (e.key === '[') setTr({ r: tr.r - Math.PI / 36 });
  else if (e.key === ']') setTr({ r: tr.r + Math.PI / 36 });
  else if (e.key === '0') delete state.tr[state.styleId];
  else handled = false;
  if (handled) { e.preventDefault(); e.stopPropagation(); scheduleDraw(); clearTimeout(wheelT); wheelT = setTimeout(syncAfterGesture, 250); }
});
$$('[data-nudge]').forEach((b) => b.addEventListener('click', () => {
  const tr = getTr(), [ax, v] = b.dataset.nudge.split(':'), n = parseFloat(v);
  if (ax === 'x') setTr({ dx: tr.dx + n }); else if (ax === 'y') setTr({ dy: tr.dy + n });
  else if (ax === 'k') setTr({ k: clamp(tr.k * n, 0.15, 5) });
  else if (ax === 'r') setTr({ r: tr.r + (n * Math.PI) / 180 });
  scheduleDraw(); clearTimeout(wheelT); wheelT = setTimeout(() => { syncAfterGesture(); renderEditor(); }, 250);
}));

/* ---------- отдельные слова ---------- */
const wKey = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
function textWords() {
  const seen = new Map();
  (state.text + ' ' + state.sub).split(/\s+/).forEach((w) => { const k = wKey(w); if (k && !seen.has(k)) seen.set(k, w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')); });
  return [...seen];
}
const wordOv = (k) => (state.words[state.styleId] || {})[k] || {};
function setWordOv(k, patch) {
  const m = (state.words[state.styleId] = state.words[state.styleId] || {});
  const o = Object.assign({}, m[k] || {}, patch);
  Object.keys(o).forEach((key) => { if (o[key] == null || o[key] === '' || (key === 'k' && o[key] === 1) || (key === 'dy' && o[key] === 0)) delete o[key]; });
  if (Object.keys(o).length) m[k] = o; else delete m[k];
  if (!Object.keys(m).length) delete state.words[state.styleId];
}
const wFont = $('#w-font');
wFont.append(new Option('Как у всего текста', ''));
FONTS.forEach((f) => wFont.append(new Option(f.label + ' — ' + f.kind, f.id)));
function renderWords() {
  const list = textWords(), box = $('#w-chips');
  if (state.selWord && !list.some(([k]) => k === state.selWord)) state.selWord = null;
  box.innerHTML = '';
  list.forEach(([k, label]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip-btn'; b.textContent = label;
    b.setAttribute('aria-pressed', String(k === state.selWord));
    if (Object.keys(wordOv(k)).length) b.classList.add('edited');
    b.addEventListener('click', () => { state.selWord = state.selWord === k ? null : k; renderEditor(); });
    box.append(b);
  });
  const sel = state.selWord, ed = $('#w-edit');
  ed.hidden = !sel;
  if (sel) {
    const o = wordOv(sel);
    wFont.value = o.font || '';
    $('#w-color').value = o.color || ($('#ed-fg').value || '#ffffff');
    $('#w-size').value = String(Math.round((o.k || 1) * 100)); $('#w-size-out').textContent = Math.round((o.k || 1) * 100) + '%';
    $('#w-dy').value = String(Math.round((o.dy || 0) * 100)); $('#w-dy-out').textContent = String(Math.round((o.dy || 0) * 100));
  }
  $('#w-reset-all').hidden = !state.words[state.styleId];
}
function wordChanged(light) { if (light) scheduleDraw(); else { renderEditor(); } renderGridSoon(); }
let gridT = 0;
function renderGridSoon() { clearTimeout(gridT); gridT = setTimeout(renderGrid, 250); }
wFont.addEventListener('change', async () => {
  setWordOv(state.selWord, { font: wFont.value || null });
  if (wFont.value) await ensureFonts(state.text + state.sub, [wFont.value]);
  wordChanged(false);
});
$('#w-color').addEventListener('input', (e) => { setWordOv(state.selWord, { color: e.target.value }); wordChanged(true); });
$('#w-color-off').addEventListener('click', () => { setWordOv(state.selWord, { color: null }); wordChanged(false); });
$('#w-size').addEventListener('input', (e) => { const v = +e.target.value / 100; $('#w-size-out').textContent = e.target.value + '%'; setWordOv(state.selWord, { k: v }); wordChanged(true); });
$('#w-dy').addEventListener('input', (e) => { $('#w-dy-out').textContent = e.target.value; setWordOv(state.selWord, { dy: +e.target.value / 100 }); wordChanged(true); });
$('#w-reset').addEventListener('click', () => { const m = state.words[state.styleId]; if (m) { delete m[state.selWord]; if (!Object.keys(m).length) delete state.words[state.styleId]; } wordChanged(false); });
$('#w-reset-all').addEventListener('click', () => { delete state.words[state.styleId]; state.selWord = null; wordChanged(false); });

/* шрифт для всех стилей */
const gf = $('#global-font');
FONTS.forEach((f) => gf.append(new Option(f.label + ' — ' + f.kind, f.id)));
gf.value = state.globalFont;
gf.addEventListener('change', async () => {
  state.globalFont = gf.value; savePrefs();
  if (gf.value) await ensureFonts(state.text + state.sub, [gf.value]);
  renderGrid({ animate: false });
});

/* тап по слову на постере выбирает его */
function tapSelect(p) {
  const hit = [...lastHits].reverse().find((h) => p.x >= h.x0 - 8 && p.x <= h.x1 + 8 && p.y >= h.y0 - 8 && p.y <= h.y1 + 8);
  if (!hit) return false;
  state.selWord = hit.key; selectTab('words'); renderEditor();
  return true;
}

/* ---------- вкладки редактора ---------- */
const tabs = $$('#ed-tabs [role="tab"]'), panels = $$('.tabpanel');
function selectTab(name, focus = false) {
  tabs.forEach((t) => { const on = t.dataset.tab === name; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
  panels.forEach((p) => {
    const on = p.dataset.panel === name;
    if (on && p.hidden) { p.hidden = false; anim(p, { opacity: [0, 1], y: [8, 0] }, { duration: 0.22 }); }
    else p.hidden = !on;
  });
  if (name === 'words') { ensureFonts(state.text + state.sub, FONTS.map((f) => f.id)); scheduleDraw(); }
  if (name === 'font') { ensureFonts(state.text + state.sub, FONTS.map((f) => f.id)).then(markCyrillic); }
  if (name === 'export') updateExportInfo();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t.dataset.tab));
  t.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); selectTab(tabs[(i + 1) % tabs.length].dataset.tab, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); selectTab(tabs[(i - 1 + tabs.length) % tabs.length].dataset.tab, true); }
  });
});

async function openEditor(id, trigger) {
  state.styleId = id; lastTrigger = trigger || null;
  await ensureFonts(state.text + state.sub, [fontOf(id)]);
  renderEditor(); selectTab('font');
  editor.hidden = false;
  document.body.classList.add('lock');
  $('#main').setAttribute('inert', ''); $('header.top').setAttribute('inert', '');
  if (trigger) { const r = trigger.getBoundingClientRect(); sheet.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`; }
  anim(editor, { opacity: [0, 1] }, { duration: 0.2 });
  anim(sheet, { opacity: [0, 1], scale: [0.9, 1] }, spring);
  $('#ed-close').focus();
  $('#ex-share').hidden = !(navigator.canShare && navigator.share);
}
async function closeEditor() {
  if (editor.hidden) return;
  await Promise.all([anim(sheet, { opacity: [1, 0], scale: [1, 0.94] }, { duration: 0.14 }), anim(editor, { opacity: [1, 0] }, { duration: 0.14 })]);
  editor.hidden = true; document.body.classList.remove('lock');
  $('#main').removeAttribute('inert'); $('header.top').removeAttribute('inert');
  if (lastTrigger) lastTrigger.focus();
}
function stepStyle(dir) {
  const i = STYLES.findIndex((s) => s.id === state.styleId);
  state.styleId = STYLES[(i + dir + STYLES.length) % STYLES.length].id;
  ensureFonts(state.text + state.sub, [fontOf(state.styleId)]).then(() => {
    renderEditor(); anim(edCanvas, { opacity: [0, 1], x: [dir * 28, 0] }, { duration: 0.28 });
  });
  const card = cards.get(state.styleId); if (card) lastTrigger = card.btn;
}
$('#ed-close').addEventListener('click', closeEditor);
editor.addEventListener('click', (e) => { if (e.target === editor) closeEditor(); });
$('#ed-prev').addEventListener('click', () => stepStyle(-1));
$('#ed-next').addEventListener('click', () => stepStyle(1));

/* ---------- экспорт: PNG / JPEG / PDF для печати ---------- */
const PAPER = {
  a5: { label: 'A5', w: 148, h: 210 }, a4: { label: 'A4', w: 210, h: 297 }, a3: { label: 'A3', w: 297, h: 420 },
  p10x15: { label: '10×15 см', w: 100, h: 150 }, p13x18: { label: '13×18 см', w: 130, h: 180 },
  p15x21: { label: '15×21 см', w: 150, h: 210 }, p20x30: { label: '20×30 см', w: 200, h: 300 },
};
let exFmt = 'png';
const MAX_PX = 14e6; /* ниже лимита canvas в iOS Safari (≈16,7 млн) */

function exportPlan() {
  const [rw, rh] = RATIOS[state.ratio], ratio = rw / rh;
  if (exFmt !== 'pdf') {
    let W = parseInt($('#ex-size').value, 10);
    while (W * (W / ratio) > MAX_PX) W = Math.floor(W * 0.92);
    return { fmt: exFmt, W, H: Math.round(W / ratio) };
  }
  const p = PAPER[$('#ex-paper').value], bleed = $('#ex-bleed').checked ? 3 : 0, mode = $('#ex-fit').value;
  let pw = p.w + bleed * 2, ph = p.h + bleed * 2;
  if (ratio > 1) [pw, ph] = [ph, pw];
  const margin = mode === 'fit' ? 8 : 0;
  const boxW = pw - margin * 2, boxH = ph - margin * 2;
  const imgWmm = mode === 'cover' ? Math.max(pw, ph * ratio) : Math.min(boxW, boxH * ratio);
  let W = Math.ceil((imgWmm / 25.4) * 300);
  while (W * (W / ratio) > MAX_PX) W = Math.floor(W * 0.95);
  const dpi = Math.round(W / (imgWmm / 25.4));
  return { fmt: 'pdf', W, H: Math.round(W / ratio), pw, ph, mode, margin, bleed, dpi, paper: p.label };
}
function updateExportInfo() {
  if (!$('#ex-info')) return;
  $('#ex-pdf-opts').hidden = exFmt !== 'pdf';
  $('#ex-img-opts').hidden = exFmt === 'pdf';
  const pl = exportPlan();
  $('#ex-info').textContent = pl.fmt === 'pdf'
    ? `Лист ${pl.paper}${pl.bleed ? ' + вылет 3 мм' : ''} · картинка ${pl.W}×${pl.H} px · ≈${pl.dpi} dpi${pl.dpi < 250 ? ' (для крупного формата это нормально, смотреть будут издалека)' : ''}`
    : `${pl.W}×${pl.H} px${exFmt === 'jpeg' ? ' · JPEG 95%, 300 dpi в метаданных' : ''}`;
}
$$('#ex-fmt button').forEach((b) => b.addEventListener('click', () => {
  exFmt = b.dataset.fmt;
  $$('#ex-fmt button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  updateExportInfo();
}));
['#ex-size', '#ex-paper', '#ex-fit', '#ex-bleed'].forEach((s) => $(s).addEventListener('change', updateExportInfo));

const MM = 72 / 25.4;
const enc = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
const f3 = (n) => (+n.toFixed(3)).toString();

function jpegToPdf(jpeg, imgW, imgH, pw, ph, mode, marginMm, bleedMm) {
  const W = pw * MM, H = ph * MM, m = marginMm * MM;
  let x, y, w, h, clip = '';
  if (mode === 'fit') {
    const s = Math.min((W - 2 * m) / imgW, (H - 2 * m) / imgH);
    w = imgW * s; h = imgH * s; x = (W - w) / 2; y = (H - h) / 2;
  } else {
    const s = Math.max(W / imgW, H / imgH);
    w = imgW * s; h = imgH * s; x = (W - w) / 2; y = (H - h) / 2;
    clip = `0 0 ${f3(W)} ${f3(H)} re W n\n`;
  }
  const content = `q\n${clip}${f3(w)} 0 0 ${f3(h)} ${f3(x)} ${f3(y)} cm\n/Im0 Do\nQ\n`;
  const b = bleedMm * MM;
  const boxes = bleedMm ? ` /BleedBox [0 0 ${f3(W)} ${f3(H)}] /TrimBox [${f3(b)} ${f3(b)} ${f3(W - b)} ${f3(H - b)}]` : '';
  const parts = [], offs = []; let pos = 0;
  const push = (d) => { if (typeof d === 'string') d = enc(d); parts.push(d); pos += d.length; };
  const obj = (n, body) => { offs[n] = pos; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f3(W)} ${f3(H)}]${boxes} /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4, () => {
    push(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    push(jpeg); push('\nendstream');
  });
  obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}endstream`));
  const xref = pos;
  let t = 'xref\n0 6\n0000000000 65535 f \n';
  for (let i = 1; i <= 5; i++) t += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  t += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  push(t);
  const out = new Uint8Array(pos); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
function patchJfifDpi(bytes, dpi) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff && bytes[3] === 0xe0 && bytes[6] === 0x4a) {
    bytes[13] = 1; bytes[14] = dpi >> 8; bytes[15] = dpi & 255; bytes[16] = dpi >> 8; bytes[17] = dpi & 255;
  }
  return bytes;
}
const toBlob = (cv, type, q) => new Promise((res) => cv.toBlob(res, type, q));

async function buildExport() {
  const pl = exportPlan();
  await ensureFonts(state.text + state.sub, [fontOf(state.styleId)]);
  const cv = document.createElement('canvas');
  render(cv, state, pl.W, state.styleId);
  if (pl.fmt === 'png') {
    const blob = await toBlob(cv, 'image/png');
    return { blob, name: `letters-${state.styleId}.png`, type: 'image/png' };
  }
  const jb = await toBlob(cv, 'image/jpeg', 0.95);
  if (!jb) throw new Error('jpeg');
  const bytes = new Uint8Array(await jb.arrayBuffer());
  if (pl.fmt === 'jpeg') {
    return { blob: new Blob([patchJfifDpi(bytes, 300)], { type: 'image/jpeg' }), name: `letters-${state.styleId}.jpg`, type: 'image/jpeg' };
  }
  const pdf = jpegToPdf(bytes, cv.width, cv.height, pl.pw, pl.ph, pl.mode, pl.margin, pl.bleed);
  return { blob: new Blob([pdf], { type: 'application/pdf' }), name: `letters-${state.styleId}-${pl.paper.replace(/[^\w]+/g, '')}.pdf`, type: 'application/pdf' };
}

$('#ex-save').addEventListener('click', async () => {
  const btn = $('#ex-save'); btn.disabled = true;
  const label = btn.textContent; btn.textContent = 'Готовлю файл…';
  try {
    const { blob, name } = await buildExport();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    toast(exFmt === 'pdf' ? 'PDF готов — открывайте и печатайте' : 'Сохранено — проверьте загрузки или «Фото»');
  } catch (e) { toast('Не получилось сохранить. Попробуйте меньший размер'); }
  btn.disabled = false; btn.textContent = label;
});
$('#ex-share').addEventListener('click', async () => {
  try {
    const { blob, name, type } = await buildExport();
    const file = new File([blob], name, { type });
    if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
    else toast('Этот браузер не умеет делиться файлами — используйте «Скачать»');
  } catch (e) { if (e && e.name !== 'AbortError') toast('Не получилось поделиться'); }
});

document.addEventListener('keydown', (e) => {
  if (editor.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeEditor(); return; }
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if (tag !== 'TEXTAREA' && tag !== 'INPUT' && tag !== 'CANVAS' && tag !== 'BUTTON') {
    if (e.key === 'ArrowLeft') stepStyle(-1);
    if (e.key === 'ArrowRight') stepStyle(1);
  }
  if (e.key === 'Tab') {
    const f = [...sheet.querySelectorAll('button:not([disabled]):not([hidden]), textarea, input, select, canvas[tabindex]')].filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ---------- установка PWA ---------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; $('#install').hidden = false; });
$('#install').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt(); await deferredPrompt.userChoice.catch(() => {});
  deferredPrompt = null; $('#install').hidden = true;
});
window.addEventListener('appinstalled', () => { $('#install').hidden = true; toast('letters- установлено'); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* ---------- старт ---------- */
loadPrefs();
textEl.value = state.text; subEl.value = state.sub; edText.value = state.text;
$$('input[name="ratio"]').forEach((r) => { r.checked = r.value === state.ratio; });
state.photoOrig = createPlaceholder();
if (window.matchMedia('(min-width: 900px)').matches) $('#more').open = true;
syncBgUi();
buildGrid();
rebuildPhoto();
window.__letters = { state, renderGrid, openEditor };
