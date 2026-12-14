import { createMascot } from './mascots.js';
import {
  STYLES, RATIOS, FONTS, LOOKS, RANDOM_PAIRS, render, ensureFonts, linkFont, hasCyrillic,
  createPlaceholder, fileToCanvas, applyLook, makeBackground, trimBars, drawFontSample,
  makeBlock, newBlockId, splitBlock, mergeBlocks, generateText, captionBlocks, hasPhotoBg, accentKey, paperOf, drawPaperSwatch, BLEND, TEXTURES, makeLayer, onTextureLoad, registerTexture, textureSource,
} from './render.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const state = {
  photoOrig: null, photo: null, isSample: true,
  noPhoto: false, bgColor: '#ff3b4a', bgKind: 'solid', look: 'orig',
  text: '', sub: '', ratio: '4:5', seed: 0,
  variants: {}, colors: {}, pos: {}, depth: {}, fonts: {}, modes: {}, strokeW: {}, tr: {}, custom: {}, words: {}, blocks: {}, tpl: {}, paper: {}, paperAmt: {}, layers: {}, selLayer: null, textOnly: false, selBlocks: [], selWords: [], globalFont: '', selWord: null, origColor: false, trim: true,
  styleId: STYLES[0].id,
};

const PREVIEW_W = 900;
const THUMB_W = 440;
const POS_LABELS = { auto: 'Авто', top: 'Верх', mid: 'Центр', bot: 'Низ' };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- шрифты: подключаются по требованию (render.js → linkFont); сразу — только нужные шаблонам ---------- */
STYLES.forEach((s) => [s.font, ...(s.aux || [])].forEach(linkFont));

/* ---------- анимации: Motion, если загрузился, иначе Web Animations API ---------- */
function anim(el, kf, opts = {}) {
  if (!el || reduceMotion.matches) return Promise.resolve();
  const M = window.Motion;
  if (M && typeof M.animate === 'function') {
    try { return Promise.resolve(M.animate(el, kf, opts)).catch(() => {}); } catch (e) { /* fallthrough */ }
  }
  /* запасной вариант на Web Animations API: любое число ключевых кадров, задержка, пружинная кривая */
  const KEYS = ['opacity', 'x', 'y', 'scale', 'rotate'], DEF = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 };
  const n = Math.max(2, ...KEYS.map((k) => (Array.isArray(kf[k]) ? kf[k].length : 2)));
  const val = (k, i) => {
    const v = kf[k]; if (v === undefined) return DEF[k];
    if (!Array.isArray(v)) return i === 0 ? DEF[k] : v;
    return v[Math.min(i, v.length - 1)];
  };
  const frames = Array.from({ length: n }, (_, i) => ({ opacity: val('opacity', i), transform: `translate(${val('x', i)}px,${val('y', i)}px) scale(${val('scale', i)}) rotate(${val('rotate', i)}deg)` }));
  const spr = opts.type === 'spring';
  const easing = Array.isArray(opts.ease) ? `cubic-bezier(${opts.ease.join(',')})` : spr ? `cubic-bezier(.34,${1 + (opts.bounce ?? 0.18) * 2.2},.64,1)` : 'cubic-bezier(.22,1,.36,1)';
  try {
    if (el.__a) el.__a.cancel();
    const a = el.animate(frames, { duration: (spr ? (opts.visualDuration ?? 0.45) : (opts.duration ?? 0.4)) * 1000, delay: (opts.delay || 0) * 1000, easing, fill: 'both' });
    el.__a = a;
    return a.finished.catch(() => {});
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
  const g = $('#grid') || $('.grid'); if (g) g.dataset.wide = w > h ? '1' : '0';
}

let gridToken = 0;
const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
async function renderGrid({ animate = false, loader = false, sequential = false } = {}) {
  const my = ++gridToken;
  const done = loader ? Loader.start() : () => {};
  try {
    /* шрифты не задерживают показ: рисуем сразу, а когда догрузятся — перерисовываем */
    const fontsP = ensureFonts(state.text + state.sub, usedFontIds());
    const ready = await Promise.race([fontsP.then(() => true), new Promise((r) => setTimeout(() => r(false), 120))]);
    if (my !== gridToken) return;
    const vh = innerHeight, order = STYLES.map((s, i) => { const r = cards.get(s.id).li.getBoundingClientRect(); return { s, i, d: r.bottom < 0 ? 1e6 + i : Math.max(0, r.top - vh) * 4 + i }; }).sort((a, b) => a.d - b.d);
    let t0 = performance.now();
    for (const { s } of order) {
      if (my !== gridToken) return;
      if (sequential) {
        const c = cards.get(s.id);
        try { render(c.canvas, state, THUMB_W, s.id); } catch (e) { console.error('render failed', s.id, e); }
        anim(c.btn, { opacity: [0.15, 1], scale: [0.86, 1], rotate: [-2.5, 0] }, { duration: 0.34, ease: [0.22, 1, 0.36, 1] });
        await new Promise((r) => setTimeout(r, 38));
        continue;
      }
      try { render(cards.get(s.id).canvas, state, THUMB_W, s.id); } catch (e) { console.error('render failed', s.id, e); }
      if (performance.now() - t0 > 12) { await nextFrame(); t0 = performance.now(); }
    }
    if (animate && my === gridToken) STYLES.forEach((s, i) => anim(cards.get(s.id).btn, { opacity: [0, 1], y: [18, 0] }, { delay: Math.min(i, 12) * 0.03, ...spring }));
    if (!ready) fontsP.then(() => { if (my === gridToken) renderGrid({}); });
  } finally { done(); }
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
  renderGrid({ animate, loader: true });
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
  renderGrid({ sequential: true });
});

/* ---------- редактор ---------- */
const editor = $('#editor'), sheet = $('#ed-sheet'), edCanvas = $('#ed-canvas');
let lastTrigger = null, edRaf = 0;
const curStyle = () => STYLES.find((s) => s.id === state.styleId);
const fontOf = (id) => state.fonts[id] || state.globalFont || STYLES.find((s) => s.id === id).font;
const getTr = () => Object.assign({ dx: 0, dy: 0, k: 1, r: 0 }, state.tr[state.styleId] || {});
function setTr(patch) { const t = Object.assign(getTr(), patch); t.dx = clamp(t.dx, -1, 1); t.dy = clamp(t.dy, -1, 1); state.tr[state.styleId] = t; }

function usedFontIds() {
  const ids = new Set(['inter', 'montserrat', 'unbounded', 'rubik', 'oswald', 'playfair', 'caveat', 'neucha', 'plex', 'amatic', 'bubbles', 'puddles', 'wetpaint']);
  STYLES.forEach((s) => { ids.add(s.font); (s.aux || []).forEach((x) => ids.add(x)); });
  if (state.globalFont) ids.add(state.globalFont);
  Object.values(state.fonts).forEach((f) => ids.add(f));
  Object.values(state.words).forEach((m) => Object.values(m).forEach((w) => w.font && ids.add(w.font)));
  Object.values(state.blocks).forEach((l) => l.forEach((b) => b.font && ids.add(b.font)));
  return [...ids];
}
let lastHits = [];
let guides = null;
/* холст всегда точно по пропорциям кадра: без полей внутри элемента, чтобы касания попадали в нужную точку */
function fitEditorCanvas() {
  const st = edCanvas.parentElement; if (!st || !st.clientWidth) return;
  const cs = getComputedStyle(st), pad = (a, b) => (parseFloat(cs[a]) || 0) + (parseFloat(cs[b]) || 0);
  const aw = st.clientWidth - pad('paddingLeft', 'paddingRight'), ah = st.clientHeight - pad('paddingTop', 'paddingBottom'), r = edCanvas.width / edCanvas.height;
  const w = Math.max(40, Math.min(aw, ah * r)), h = w / r;
  edCanvas.style.width = w.toFixed(1) + 'px'; edCanvas.style.height = h.toFixed(1) + 'px';
}
new ResizeObserver(() => fitEditorCanvas()).observe(edCanvas.parentElement);
function drawEditor() {
  const res = render(edCanvas, state, PREVIEW_W, state.styleId, { hits: true });
  fitEditorCanvas();
  lastHits = res.hits; lastBoxes = res.boxes || [];
  if (guides) { const g = edCanvas.getContext('2d'); g.save(); g.lineWidth = 2; g.strokeStyle = '#ff2d9a'; g.setLineDash([8, 6]); if (guides.x != null) { g.beginPath(); g.moveTo(guides.x * edCanvas.width, 0); g.lineTo(guides.x * edCanvas.width, edCanvas.height); g.stroke(); } if (guides.y != null) { g.beginPath(); g.moveTo(0, guides.y * edCanvas.height); g.lineTo(edCanvas.width, guides.y * edCanvas.height); g.stroke(); } g.restore(); }
  /* подсветка выбранного (только в предпросмотре, в файл не попадает) */
  const x = edCanvas.getContext('2d');
  const halo = (fn) => { x.save(); x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,.55)'; fn(); x.lineWidth = 2; x.strokeStyle = '#ffffff'; x.setLineDash([10, 7]); fn(); x.restore(); };
  if (!panelHiddenWords()) {
    if (selKeys().length && !$('#tx-words').hidden) lastHits.filter((h) => selKeys().includes(h.key)).forEach((h) => halo(() => x.strokeRect(h.x0 - 6, h.y0 - 4, h.x1 - h.x0 + 12, h.y1 - h.y0 + 8)));
    if (!$('#tx-blocks').hidden) lastBoxes.filter((b) => state.selBlocks.includes(b.id)).forEach((b) => halo(() => { x.save(); x.translate(b.cx, b.cy); x.rotate(b.r); x.strokeRect(-b.w / 2 - 8, -b.h / 2 - 6, b.w + 16, b.h + 12); x.restore(); }));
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
  renderWords(); renderBlocks();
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
  const photoBg = hasPhotoBg(s);
  const flatNow = photoBg && !!(res.pal.flat || (cu.flat && cu.bg));
  $('#ctl-bgmode').hidden = !photoBg;
  $$('#ed-bgmode button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.bgmode === 'flat') === flatNow)));
  $('#ctl-bg').hidden = !(photoBg ? flatNow : !!res.pal.bg);
  $('#ed-bg').value = isHex(res.pal.bg) ? res.pal.bg : isHex(cu.bg) ? cu.bg : '#f2ea4e';
  const ak = accentKey(s);
  $('#ctl-acc').hidden = !ak;
  if (ak) $('#ed-acc').value = isHex(res.pal[ak]) ? res.pal[ak] : '#ffffff';
  renderLayers(); 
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
  const dCtl = $('#ctl-depth'); dCtl.hidden = !s.art;
  if (s.art) {
    const cur = state.depth[id] || s.depth || 'front';
    $$('#ed-depth button').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.depth === cur)); b.onclick = () => { state.depth[id] = b.dataset.depth; renderEditor(); histSoon(); }; });
  }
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
  if (patch.bg && hasPhotoBg(s)) cur.flat = true;
  state.custom[id] = cur; scheduleDraw();
}
$('#ed-fg').addEventListener('input', (e) => setCustom({ fg: e.target.value }));
$('#ed-bg').addEventListener('input', (e) => setCustom({ bg: e.target.value }));
$('#ed-acc').addEventListener('input', (e) => setCustom({ [accentKey(curStyle())]: e.target.value }));
$('#ed-acc').addEventListener('change', () => { renderEditor(); renderGrid(); });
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


/* ---------- только текст (прозрачный фон) и «добавить текст здесь» ---------- */
function setTextOnly(v) {
  state.textOnly = !!v; document.body.dataset.textonly = v ? '1' : '0';
  $('#textonly').checked = state.textOnly; $('#ed-textonly').setAttribute('aria-pressed', String(state.textOnly));
  renderGrid({ animate: false }); if (!$('#editor').hidden) renderEditor();
}
$('#textonly').addEventListener('change', (e) => setTextOnly(e.target.checked));
$('#ed-textonly').addEventListener('click', () => setTextOnly(!state.textOnly));
let placing = false;
function setPlacing(v) { placing = !!v; $('#place-text').setAttribute('aria-pressed', String(placing)); document.body.classList.toggle('placing', placing); if (placing) toast('Коснитесь места на макете'); }
$('#place-text').addEventListener('click', () => setPlacing(!placing));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && placing) setPlacing(false); });


/* ---------- история (отмена / повтор), быстрые действия, направляющие ---------- */
const HKEYS = ['text', 'sub', 'custom', 'words', 'blocks', 'tpl', 'tr', 'fonts', 'modes', 'strokeW', 'layers', 'colors', 'variants', 'textOnly', 'origColor', 'globalFont', 'depth'];
const hist = { st: [], i: -1 };
const snapNow = () => JSON.stringify(HKEYS.reduce((o, k) => { o[k] = state[k]; return o; }, {}));
function histSync() { $('#ed-undo').disabled = hist.i <= 0; $('#ed-redo').disabled = hist.i >= hist.st.length - 1; }
function histReset() { hist.st = [snapNow()]; hist.i = 0; histSync(); }
function histCommit() {
  const j = snapNow(); if (j === hist.st[hist.i]) return;
  hist.st.length = hist.i + 1; hist.st.push(j); if (hist.st.length > 80) hist.st.shift(); hist.i = hist.st.length - 1; histSync();
}
function histGo(d) {
  const n = hist.i + d; if (n < 0 || n >= hist.st.length) return;
  hist.i = n; Object.assign(state, JSON.parse(hist.st[n]));
  state.selBlocks = []; state.selWord = null; state.selWords = []; state.selLayer = null;
  $('#text').value = state.text; $('#sub').value = state.sub; $('#textonly').checked = !!state.textOnly; document.body.dataset.textonly = state.textOnly ? '1' : '0'; $('#ed-textonly').setAttribute('aria-pressed', String(!!state.textOnly));
  histSync(); renderEditor(); renderGrid({ animate: false });
}
let histT = 0; const histSoon = (ms = 350) => { clearTimeout(histT); histT = setTimeout(histCommit, ms); };
const edSheet = $('#ed-sheet');
edSheet.addEventListener('change', () => histSoon(60));
edSheet.addEventListener('input', () => histSoon(600));
edSheet.addEventListener('click', (e) => { if (e.target.closest('button') && !e.target.closest('#ed-undo,#ed-redo')) histSoon(120); });
edCanvas.addEventListener('pointerup', () => histSoon(80));
edCanvas.addEventListener('wheel', () => histSoon(500), { passive: true });
$('#ed-undo').addEventListener('click', () => histGo(-1));
$('#ed-redo').addEventListener('click', () => histGo(1));
new MutationObserver(() => { if (!$('#editor').hidden) { histReset(); setCollapsed(false); } }).observe($('#editor'), { attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('keydown', (e) => {
  if ($('#editor').hidden) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey, typing = /^(input|textarea|select)$/i.test(document.activeElement.tagName);
  if (mod && k === 'z' && !typing) { e.preventDefault(); histGo(e.shiftKey ? 1 : -1); }
  else if (mod && k === 'y' && !typing) { e.preventDefault(); histGo(1); }
  else if (!mod && !typing && k === 't') { e.preventDefault(); setPlacing(!placing); }
  else if (!mod && !typing && k === 'v') { dragModeSet('all'); }
  else if (!mod && !typing && k === 'w') { dragModeSet('word'); }
  else if (!mod && !typing && k === '0') { delete state.tr[state.styleId]; renderEditor(); renderGrid(); histSoon(60); }
});
$('#view-reset').addEventListener('click', () => { delete state.tr[state.styleId]; renderEditor(); renderGrid(); histSoon(60); });
$('#ed-copy').addEventListener('click', async () => {
  try {
    await ensureFonts(state.text + state.sub, [fontOf(state.styleId)]);
    const cv = document.createElement('canvas'); render(cv, state, 1080, state.styleId);
    const blob = await toBlob(cv, 'image/png');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); toast('Скопировано');
  } catch { toast('Не удалось скопировать — используйте «Сохранить»'); }
});
$('#ed-quick').addEventListener('click', () => { setCollapsed(false); selectTab('export', true); });
/* свернуть панель на телефоне */
function setCollapsed(v) { $('.ed-body').classList.toggle('collapsed', !!v); $('#sheet-handle').setAttribute('aria-expanded', String(!v)); }
$('#sheet-handle').addEventListener('click', () => setCollapsed(!$('.ed-body').classList.contains('collapsed')));
const stackedMQ = matchMedia('(max-width: 999px) and (orientation: portrait), (max-width: 699px)');
document.addEventListener('click', (e) => { const t = e.target.closest('.tabs [role="tab"]'); if (!t || !stackedMQ.matches) return; const ed = $('.ed-body'); if (ed.classList.contains('collapsed')) setCollapsed(false); else if (t.getAttribute('aria-selected') === 'true') setCollapsed(true); }, true);
/* пипетка */
if ('EyeDropper' in window) {
  $$('#ed-sheet input[type="color"]').forEach((inp) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'eyedrop'; b.setAttribute('aria-label', 'Пипетка'); b.title = 'Пипетка';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 7l3 3M4 20l1-4 9-9 3 3-9 9zM15 6l2-2a2 2 0 0 1 3 3l-2 2"/></svg>';
    b.onclick = async () => { try { const r = await new window.EyeDropper().open(); inp.value = r.sRGB; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); } catch {} };
    inp.insertAdjacentElement('afterend', b);
  });
}


/* ---------- тема и персонажи ---------- */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('letters-theme', t); } catch {}
  const tc = $('#tc'); if (tc) tc.content = t === 'light' ? '#f4f4f5' : '#0c0c0c';
}
$('#theme').addEventListener('click', () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; setTheme(t); anim($('#theme'), { rotate: [0, 180], scale: [0.85, 1] }, { duration: 0.35 }); });

/* ---------- экран загрузки с персонажами ---------- */
const Loader = {
  n: 0, t: 0, h: 0, at: 0, vis: false, el: $('#loader'),
  start() { this.n++; clearTimeout(this.h); if (this.n === 1 && !this.vis) { clearTimeout(this.t); this.t = setTimeout(() => this.show(), 160); } let done = false; return () => { if (!done) { done = true; this.end(); } }; },
  show() {
    if (this.n <= 0) return;
    const m = createMascot({ auto: true }); this.el.textContent = ''; this.el.append(m);
    this.el.hidden = false; this.el.dataset.in = '1'; this.vis = true; this.at = performance.now();
  },
  end() {
    this.n = Math.max(0, this.n - 1);
    if (this.n > 0) return;
    clearTimeout(this.t);
    if (!this.vis) return;
    clearTimeout(this.h);
    this.h = setTimeout(() => { if (this.n === 0) this.hide(); }, Math.max(0, 700 - (performance.now() - this.at)));
  },
  hide() {
    const m = this.el.firstChild; if (m && m.stop) m.stop();
    anim(this.el, { opacity: [1, 0] }, { duration: 0.18 }).then(() => { if (this.n === 0) { this.el.hidden = true; this.el.textContent = ''; this.el.dataset.in = ''; this.vis = false; } });
  },
};
const heroM = createMascot({ auto: true }); $('#hero-mascot').append(heroM);
const diceSvg = (n) => {
  const P = { 1: [[12, 12]], 2: [[8, 8], [16, 16]], 3: [[8, 8], [12, 12], [16, 16]], 4: [[8, 8], [16, 8], [8, 16], [16, 16]], 5: [[8, 8], [16, 8], [12, 12], [8, 16], [16, 16]], 6: [[8, 8], [16, 8], [8, 12], [16, 12], [8, 16], [16, 16]] }[n];
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.5"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.35" fill="currentColor" stroke="none"/>`).join('')}</svg>`;
};
function initDice(btn) {
  let f = 3; btn.classList.add('dice'); btn.innerHTML = diceSvg(f);
  btn.addEventListener('click', () => {
    let n; do { n = 1 + Math.floor(Math.random() * 6); } while (n === f); f = n;
    const sv = btn.querySelector('svg');
    anim(sv, { rotate: [0, 360], scale: [1, 1.3, 1] }, { duration: 0.5 });
    let k = 0; const roll = setInterval(() => { btn.innerHTML = diceSvg(1 + Math.floor(Math.random() * 6)); if (++k > 3) { clearInterval(roll); btn.innerHTML = diceSvg(f); } }, 90);
  });
}
['#gen', '#b-gen'].forEach((id) => initDice($(id)));

/* ---------- слои наложения ---------- */
const layersOf = () => (state.layers[state.styleId] ||= []);
const curLayer = () => layersOf().find((l) => l.id === state.selLayer) || null;
let ovlRaf = 0;
function redrawAll() { cancelAnimationFrame(ovlRaf); ovlRaf = requestAnimationFrame(() => { drawEditor(); renderGrid({ animate: false }); }); }
onTextureLoad(redrawAll);
const ICON = {
  eye: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.3 6.4C3.7 8.1 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4-.9"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  del: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
};
const layerThumb = (L) => { const im = textureSource(L.src); return im ? (im.src || (im.toDataURL ? im.toDataURL('image/jpeg', .5) : '')) : ''; };
function renderLayers() {
  const list = $('#layer-list'), L = layersOf();
  list.textContent = '';
  [...L].reverse().forEach((l) => {
    const i = L.indexOf(l), li = document.createElement('li');
    li.className = 'layer-row'; li.dataset.sel = l.id === state.selLayer ? '1' : '0'; li.dataset.hide = l.hide ? '1' : '0';
    li.innerHTML = `<button type="button" class="l-pick" aria-pressed="${l.id === state.selLayer}"><img alt="" src="${layerThumb(l)}"><span></span></button>
      <button type="button" class="l-eye" aria-label="${l.hide ? 'Показать слой' : 'Скрыть слой'}">${l.hide ? ICON.eyeOff : ICON.eye}</button>
      <button type="button" class="l-up" aria-label="Выше" ${i === L.length - 1 ? 'disabled' : ''}>${ICON.up}</button>
      <button type="button" class="l-dn" aria-label="Ниже" ${i === 0 ? 'disabled' : ''}>${ICON.down}</button>
      <button type="button" class="l-del" aria-label="Удалить слой">${ICON.del}</button>`;
    li.querySelector('.l-pick span').textContent = l.name;
    li.querySelector('.l-pick').onclick = () => { state.selLayer = l.id; renderLayers(); };
    li.querySelector('.l-eye').onclick = () => { l.hide = !l.hide; renderLayers(); redrawAll(); };
    li.querySelector('.l-up').onclick = () => { L.splice(i, 1); L.splice(i + 1, 0, l); renderLayers(); redrawAll(); };
    li.querySelector('.l-dn').onclick = () => { L.splice(i, 1); L.splice(i - 1, 0, l); renderLayers(); redrawAll(); };
    li.querySelector('.l-del').onclick = () => { L.splice(i, 1); if (state.selLayer === l.id) state.selLayer = L.length ? L[L.length - 1].id : null; renderLayers(); redrawAll(); };
    list.append(li);
  });
  const cur = curLayer(); $('#layer-ctl').hidden = !cur;
  if (cur) {
    $('#l-mode').value = cur.mode;
    [['op', 'op', '%'], ['scale', 'scale', '%'], ['rot', 'rot', '°'], ['x', 'x', ''], ['y', 'y', '']].forEach(([id, k, u]) => { $('#l-' + id).value = cur[k]; $('#l-' + id + '-o').textContent = cur[k] + u; });
    $$('#l-fit button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === cur.fit)));
    $('#l-flip').setAttribute('aria-pressed', String(cur.flip)); $('#l-inv').setAttribute('aria-pressed', String(cur.inv));
  }
}
function addLayer(src, name) { const l = makeLayer(src, name); layersOf().push(l); state.selLayer = l.id; renderLayers(); redrawAll(); }
function buildTexGrid() {
  const g = $('#tex-grid');
  TEXTURES.forEach((t) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tex-opt';
    b.innerHTML = `<img alt="" src="${t.src}" loading="lazy"><span>${t.label}</span>`;
    b.onclick = () => addLayer(t.src, t.label);
    g.append(b);
  });
  const up = document.createElement('button'); up.type = 'button'; up.className = 'tex-opt';
  up.innerHTML = '<span class="tex-plus" aria-hidden="true">+</span><span>Своё фото</span>';
  up.onclick = () => $('#ovl-file').click();
  g.append(up);
  $('#ovl-mode-init')?.remove();
  $('#l-mode').innerHTML = BLEND.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
}
async function loadUserImage(file) {
  const bmp = await createImageBitmap(file), k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  const key = 'user:' + Math.random().toString(36).slice(2, 9); registerTexture(key, cv);
  return { key, name: file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Фото' };
}
$('#ovl-file').addEventListener('change', async (e) => {
  for (const f of [...e.target.files]) { if (!f.type.startsWith('image/')) continue; try { const r = await loadUserImage(f); addLayer(r.key, r.name); } catch { toast('Не удалось открыть файл'); } }
  e.target.value = '';
});
buildTexGrid();
const bindL = (id, key, unit = '') => $('#l-' + id).addEventListener('input', (e) => { const l = curLayer(); if (!l) return; l[key] = +e.target.value; $('#l-' + id + '-o').textContent = l[key] + unit; redrawAll(); });
bindL('op', 'op', '%'); bindL('scale', 'scale', '%'); bindL('rot', 'rot', '°'); bindL('x', 'x'); bindL('y', 'y');
$('#l-mode').addEventListener('change', (e) => { const l = curLayer(); if (l) { l.mode = e.target.value; redrawAll(); } });
$$('#l-fit button').forEach((b) => b.addEventListener('click', () => { const l = curLayer(); if (l) { l.fit = b.dataset.f; renderLayers(); redrawAll(); } }));
$('#l-flip').addEventListener('click', () => { const l = curLayer(); if (l) { l.flip = !l.flip; renderLayers(); redrawAll(); } });
$('#l-inv').addEventListener('click', () => { const l = curLayer(); if (l) { l.inv = !l.inv; renderLayers(); redrawAll(); } });
$('#l-all').addEventListener('click', () => { const src = layersOf(); STYLES.forEach((s) => { if (s.id !== state.styleId) state.layers[s.id] = src.map((l) => ({ ...l })); }); toast('Слои применены ко всем шаблонам'); renderGrid({ animate: false }); });

$('#ed-resetcolors').addEventListener('click', () => { delete state.custom[state.styleId]; delete state.colors[state.styleId]; delete state.layers[state.styleId]; state.selLayer = null; renderEditor(); renderGrid(); });

/* ---------- положение, размер, поворот: слайдеры + жесты ---------- */
$('#ed-scale').addEventListener('input', (e) => { setAround(parseFloat(e.target.value)); $('#ed-scale-out').textContent = Math.round(e.target.value * 100) + '%'; scheduleDraw(); });
$('#ed-rot').addEventListener('input', (e) => { setAround(null, (parseFloat(e.target.value) * Math.PI) / 180); $('#ed-rot-out').textContent = e.target.value + '°'; scheduleDraw(); });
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
let tapInfo = null, g = null, obj = null, dragMode = 'all', lastBoxes = [], ignore = false, lpT = 0;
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
/* центр текста на экране: слайдеры размера/поворота крутят вокруг него, а не вокруг центра кадра (иначе текст «улетает») */
function anchorPt() {
  if (!lastHits.length) return { x: edCanvas.width / 2, y: edCanvas.height / 2 };
  const x0 = Math.min(...lastHits.map((h) => h.x0)), x1 = Math.max(...lastHits.map((h) => h.x1));
  const y0 = Math.min(...lastHits.map((h) => h.y0)), y1 = Math.max(...lastHits.map((h) => h.y1));
  return { x: clamp((x0 + x1) / 2, 0, edCanvas.width), y: clamp((y0 + y1) / 2, 0, edCanvas.height) };
}
function setAround(k, r) {
  const tr = getTr(), a = anchorPt(), p0 = inverseAt(a, tr);
  const nk = clamp(k == null ? tr.k : k, 0.15, 5), nr = r == null ? tr.r : r;
  setTr({ ...solve(p0, a, nk, nr), k: nk, r: nr });
}
const getB = (id) => (state.blocks[state.styleId] || []).find((b) => b.id === id);
function hitBlock(p) {
  for (let i = lastBoxes.length - 1; i >= 0; i--) {
    const b = lastBoxes[i], dx = p.x - b.cx, dy = p.y - b.cy, c = Math.cos(-b.r), s = Math.sin(-b.r);
    const lx = dx * c - dy * s, ly = dx * s + dy * c, pad = 12;
    if (Math.abs(lx) <= b.w / 2 + pad && Math.abs(ly) <= b.h / 2 + pad) return b.id;
  }
  return null;
}
const hitWord = (p) => [...lastHits].reverse().find((h) => p.x >= h.x0 - 8 && p.x <= h.x1 + 8 && p.y >= h.y0 - 8 && p.y <= h.y1 + 8);

function readObj(o) {
  if (o.type === 'block') return o.ids.map((id) => { const b = getB(id); return b ? { id, x: b.x, y: b.y, s: b.s, r: b.r || 0 } : null; }).filter(Boolean);
  return o.keys.map((key) => { const w = wordOv(key); return { key, ox: w.ox || 0, oy: w.oy || 0, k: w.k || 1, rot: w.rot || 0 }; });
}
function snapshot() {
  const ps = [...ptrs.values()];
  if (!ps.length) { g = null; obj = null; return; }
  const q = centroid(ps);
  if (!obj && ps.length >= 2 && dragMode === 'word' && state.selBlocks.length) obj = { type: 'block', ids: [...state.selBlocks] };
  if (obj) {
    obj.q0 = q; obj.snap = readObj(obj); obj.two = ps.length >= 2;
    if (obj.two) { obj.d0 = Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) || 1; obj.a0 = Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x); }
    g = null; return;
  }
  const tr = getTr();
  g = { p0: inverseAt(q, tr), k: tr.k, r: tr.r, two: ps.length >= 2, d0: 0, a0: 0 };
  if (g.two) { g.d0 = Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) || 1; g.a0 = Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x); }
}
function moveObj(ps) {
  const q = centroid(ps), dx = q.x - obj.q0.x, dy = q.y - obj.q0.y, W = edCanvas.width, H = edCanvas.height;
  let ratio = 1, dAng = 0;
  if (obj.two && ps.length >= 2) { ratio = Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) / obj.d0; dAng = Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x) - obj.a0; }
  if (obj.type === 'block') {
    obj.snap.forEach((s) => {
      const b = getB(s.id); if (!b) return;
      b.x = clamp(s.x + dx / W, -0.1, 1.1); b.y = clamp(s.y + dy / H, -0.1, 1.1);
      if (obj.two) { b.s = clamp(s.s * ratio, 0.01, 0.7); if (obj.snap.length === 1) b.r = s.r + dAng; }
    });
    guides = null;
    if (obj.snap.length === 1 && !obj.two) {
      const b = getB(obj.snap[0].id), T = 0.012;
      if (b) { const gx = [1 / 3, 0.5, 2 / 3].find((v) => Math.abs(b.x - v) < T), gy = [1 / 3, 0.5, 2 / 3].find((v) => Math.abs(b.y - v) < T); if (gx != null) { b.x = gx; } if (gy != null) { b.y = gy; } guides = { x: gx, y: gy }; }
    }
  } else {
    const tr = getTr(), c = Math.cos(-tr.r), s = Math.sin(-tr.r);
    const lx = (dx * c - dy * s) / tr.k, ly = (dx * s + dy * c) / tr.k;
    obj.snap.forEach((sn) => setWordOv(sn.key, { ox: sn.ox + lx / W, oy: sn.oy + ly / H, ...(obj.two ? { k: clamp(sn.k * ratio, 0.3, 4), rot: sn.rot + dAng } : {}) }));
  }
}
function moveGesture() {
  const ps = [...ptrs.values()];
  if (obj) { moveObj(ps); scheduleDraw(); return; }
  if (!g) return;
  const q = centroid(ps);
  let k = g.k, r = g.r;
  if (g.two && ps.length >= 2) {
    k = clamp(g.k * (Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) / g.d0), 0.15, 5);
    r = g.r + (Math.atan2(ps[1].y - ps[0].y, ps[1].x - ps[0].x) - g.a0);
  }
  const s = solve(g.p0, q, k, r);
  setTr({ dx: clamp(s.dx, -1, 1), dy: clamp(s.dy, -1, 1), k, r });
  scheduleDraw();
}
edCanvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  edCanvas.setPointerCapture(e.pointerId);
  const p = pt(e);
  if (ptrs.size === 0) {
    let target = null;
    const bid = hitBlock(p);
    if (bid) target = { type: 'block', id: bid, ids: [bid] };
    else if (dragMode === 'word') { const h = hitWord(p); if (h) target = { type: 'word', key: h.key }; }
    if (target && target.type === 'block' && state.selBlocks.includes(bid) && state.selBlocks.length > 1) target.ids = [...state.selBlocks];
    else if (target && target.type === 'block' && !$('#b-multi').checked) { state.selBlocks = [bid]; }
    if (target && target.type === 'word') { const cur = selKeys(); target.keys = cur.includes(target.key) && cur.length > 1 ? cur : [target.key]; if (!cur.includes(target.key) && !$('#b-multi').checked) setWordSel([target.key]); }
    obj = target; ignore = false;
    tapInfo = { p, t: performance.now(), moved: false, target };
    if (target && (e.shiftKey || e.ctrlKey || e.metaKey)) { ignore = true; obj = null; tapInfo = null; toggleSel(target); }
    else if (target) { clearTimeout(lpT); lpT = setTimeout(() => { if (tapInfo && !tapInfo.moved && ptrs.size === 1) { ignore = true; obj = null; tapInfo = null; if (navigator.vibrate) navigator.vibrate(18); toggleSel(target); } }, 450); }
  } else { tapInfo = null; clearTimeout(lpT); }
  ptrs.set(e.pointerId, p); snapshot();
  edCanvas.classList.add('grabbing');
});
edCanvas.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId) || ignore) return;
  const p = pt(e);
  if (tapInfo && Math.hypot(p.x - tapInfo.p.x, p.y - tapInfo.p.y) < 8) return;   // дрожание пальца
  if (tapInfo) { tapInfo.moved = true; clearTimeout(lpT); }
  ptrs.set(e.pointerId, p); moveGesture();
});
const endPtr = (e) => {
  if (!ptrs.has(e.pointerId)) return;
  clearTimeout(lpT);
  const wasTap = e.type === 'pointerup' && tapInfo && !tapInfo.moved && performance.now() - tapInfo.t < 400 && ptrs.size === 1;
  const info = tapInfo, p = pt(e);
  ptrs.delete(e.pointerId);
  if (!ptrs.size) { obj = null; g = null; ignore = false; } else if (!ignore) snapshot();
  if (wasTap) { tapInfo = null; edCanvas.classList.remove('grabbing'); handleTap(p, info); return; }
  if (!ptrs.size) { tapInfo = null; edCanvas.classList.remove('grabbing'); syncAfterGesture(); }
};
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => edCanvas.addEventListener(ev, endPtr));
function toggleSel(t) {
  if (t.type === 'block') { const i = state.selBlocks.indexOf(t.id); if (i >= 0) state.selBlocks.splice(i, 1); else state.selBlocks.push(t.id); setTx('blocks'); }
  else { const cur = selKeys(); setWordSel(cur.includes(t.key) ? cur.filter((x) => x !== t.key) : [...cur, t.key]); setTx('words'); }
  $('#b-multi').checked = true; selectTab('words'); renderEditor();
}
function handleTap(p, info) {
  if (placing) {
    setPlacing(false);
    const b = makeBlock({ text: langNow() === 'ru' ? 'Текст' : 'Text', x: clamp(p.x / edCanvas.width, 0.03, 0.97), y: clamp(p.y / edCanvas.height, 0.03, 0.97) });
    addBlocks([b]); const tx = $('#b-text'); tx.focus(); tx.select(); return;
  }
  const t = info && info.target;
  if (t && t.type === 'block') {
    if ($('#b-multi').checked) { const i = state.selBlocks.indexOf(t.id); if (i >= 0) state.selBlocks.splice(i, 1); else state.selBlocks.push(t.id); }
    else state.selBlocks = [t.id];
    setTx('blocks'); selectTab('words'); renderEditor(); return;
  }
  if (t && t.type === 'word') { if ($('#b-multi').checked) toggleSel(t); else { setWordSel([t.key]); setTx('words'); selectTab('words'); renderEditor(); } return; }
  if (tapSelect(p)) return;
  if (state.selBlocks.length || state.selWord) { state.selBlocks = []; state.selWord = null; state.selWords = []; renderEditor(); }
}
window.addEventListener('pointerup', () => { if (guides) { guides = null; scheduleDraw(); } });
function syncAfterGesture() {
  const tr = getTr();
  $('#ed-scale').value = String(clamp(tr.k, 0.3, 3)); $('#ed-scale-out').textContent = Math.round(tr.k * 100) + '%';
  const deg = Math.round(((tr.r * 180) / Math.PI + 540) % 360 - 180);
  $('#ed-rot').value = String(deg); $('#ed-rot-out').textContent = deg + '°';
  if (!$('#panel-words').hidden) renderBlocks();
  renderGrid();
}
/* колесо мыши с Ctrl/⌘ и щипок на трекпаде (приходит как wheel с ctrlKey) */
let wheelT = 0;
edCanvas.addEventListener('wheel', (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;
  e.preventDefault();
  const tr = getTr(), q = pt(e), p0 = inverseAt(q, tr);
  const k = clamp(tr.k * Math.exp(-e.deltaY * 0.01), 0.15, 5);
  setTr({ ...solve(p0, q, k, tr.r), k });
  scheduleDraw(); clearTimeout(wheelT); wheelT = setTimeout(syncAfterGesture, 250);
}, { passive: false });
edCanvas.addEventListener('dblclick', () => { delete state.tr[state.styleId]; renderEditor(); renderGrid(); });
/* клавиатура: альтернатива перетаскиванию (WCAG 2.5.7) */
edCanvas.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 0.05 : 0.01;
  const sel = dragMode === 'word' ? state.selBlocks.map(getB).filter(Boolean) : [];
  let handled = true;
  if (sel.length) {
    if (e.key === 'ArrowLeft') sel.forEach((b) => { b.x -= step; });
    else if (e.key === 'ArrowRight') sel.forEach((b) => { b.x += step; });
    else if (e.key === 'ArrowUp') sel.forEach((b) => { b.y -= step; });
    else if (e.key === 'ArrowDown') sel.forEach((b) => { b.y += step; });
    else if (e.key === '+' || e.key === '=') sel.forEach((b) => { b.s = clamp(b.s * 1.08, 0.01, 0.7); });
    else if (e.key === '-' || e.key === '_') sel.forEach((b) => { b.s = clamp(b.s / 1.08, 0.01, 0.7); });
    else if (e.key === '[') sel.forEach((b) => { b.r = (b.r || 0) - Math.PI / 36; });
    else if (e.key === ']') sel.forEach((b) => { b.r = (b.r || 0) + Math.PI / 36; });
    else if (e.key === 'Delete' || e.key === 'Backspace') { state.blocks[state.styleId] = state.blocks[state.styleId].filter((b) => !state.selBlocks.includes(b.id)); state.selBlocks = []; renderEditor(); renderGridSoon(); }
    else handled = false;
  } else {
    const tr = getTr();
    if (e.key === 'ArrowLeft') setTr({ dx: tr.dx - step });
    else if (e.key === 'ArrowRight') setTr({ dx: tr.dx + step });
    else if (e.key === 'ArrowUp') setTr({ dy: tr.dy - step });
    else if (e.key === 'ArrowDown') setTr({ dy: tr.dy + step });
    else if (e.key === '+' || e.key === '=') setAround(tr.k * 1.08);
    else if (e.key === '-' || e.key === '_') setAround(tr.k / 1.08);
    else if (e.key === '[') setAround(null, tr.r - Math.PI / 36);
    else if (e.key === ']') setAround(null, tr.r + Math.PI / 36);
    else if (e.key === '0') delete state.tr[state.styleId];
    else handled = false;
  }
  if (handled) { e.preventDefault(); e.stopPropagation(); scheduleDraw(); clearTimeout(wheelT); wheelT = setTimeout(syncAfterGesture, 250); }
});
$$('[data-nudge]').forEach((b) => b.addEventListener('click', () => {
  const tr = getTr(), [ax, v] = b.dataset.nudge.split(':'), n = parseFloat(v);
  if (ax === 'x') setTr({ dx: tr.dx + n }); else if (ax === 'y') setTr({ dy: tr.dy + n });
  else if (ax === 'k') setAround(tr.k * n);
  else if (ax === 'r') setAround(null, tr.r + (n * Math.PI) / 180);
  scheduleDraw(); clearTimeout(wheelT); wheelT = setTimeout(() => { syncAfterGesture(); renderEditor(); }, 250);
}));
$$('#drag-mode button').forEach((b) => b.addEventListener('click', () => {
  dragMode = b.dataset.drag;
  $$('#drag-mode button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  scheduleDraw();
}));

/* ---------- отдельные слова шаблона ---------- */
const wKey = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
function textWords() {
  const seen = new Map();
  (state.text + ' ' + state.sub).split(/\s+/).forEach((w) => { const k = wKey(w); if (k && !seen.has(k)) seen.set(k, w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')); });
  return [...seen];
}
const selKeys = () => (state.selWords.length ? state.selWords : state.selWord ? [state.selWord] : []);
const forKeys = (fn) => selKeys().forEach(fn);
function setWordSel(keys) { state.selWords = keys; state.selWord = keys[keys.length - 1] || null; }
const wordOv = (k) => (state.words[state.styleId] || {})[k] || {};
function setWordOv(k, patch) {
  const m = (state.words[state.styleId] = state.words[state.styleId] || {});
  const o = Object.assign({}, m[k] || {}, patch);
  Object.keys(o).forEach((key) => {
    const v = o[key];
    if (v == null || v === '' || (key === 'k' && Math.abs(v - 1) < 1e-3) || (['dy', 'ox', 'oy', 'rot'].includes(key) && Math.abs(v) < 1e-4)) delete o[key];
  });
  if (Object.keys(o).length) m[k] = o; else delete m[k];
  if (!Object.keys(m).length) delete state.words[state.styleId];
}
const wFont = $('#w-font');
wFont.append(new Option('Как у всего текста', ''));
FONTS.forEach((f) => wFont.append(new Option(f.label + ' — ' + f.kind, f.id)));
const bFont = $('#b-font');
bFont.append(new Option('Как у шаблона', ''));
FONTS.forEach((f) => bFont.append(new Option(f.label + ' — ' + f.kind, f.id)));
function setTx(name) {
  $$('#tx-mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tx === name)));
  $('#tx-blocks').hidden = name !== 'blocks'; $('#tx-words').hidden = name !== 'words';
}
$$('#tx-mode button').forEach((b) => b.addEventListener('click', () => { setTx(b.dataset.tx); scheduleDraw(); }));
function renderWords() {
  const list = textWords(), box = $('#w-chips');
  setWordSel(selKeys().filter((k) => list.some(([kk]) => kk === k)));
  box.innerHTML = '';
  list.forEach(([k, label]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip-btn'; b.textContent = label;
    b.setAttribute('aria-pressed', String(selKeys().includes(k)));
    if (Object.keys(wordOv(k)).length) b.classList.add('edited');
    b.addEventListener('click', () => { const cur = selKeys(); if ($('#b-multi').checked) setWordSel(cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]); else setWordSel(cur.length === 1 && cur[0] === k ? [] : [k]); renderEditor(); });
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
    const deg = Math.round(((o.rot || 0) * 180) / Math.PI); $('#w-rot').value = String(deg); $('#w-rot-out').textContent = deg + '°';
  }
  $('#w-reset-all').hidden = !state.words[state.styleId];
  $('#tpl-hide').checked = !!(state.tpl[state.styleId] || {}).hide;
}
function wordChanged(light) { if (light) scheduleDraw(); else { renderEditor(); } renderGridSoon(); }
let gridT = 0;
function renderGridSoon() { clearTimeout(gridT); gridT = setTimeout(renderGrid, 250); }
wFont.addEventListener('change', async () => {
  forKeys((k) => setWordOv(k, { font: wFont.value || null }));
  if (wFont.value) await ensureFonts(state.text + state.sub, [wFont.value]);
  wordChanged(false);
});
$('#w-color').addEventListener('input', (e) => { forKeys((k) => setWordOv(k, { color: e.target.value })); wordChanged(true); });
$('#w-color-off').addEventListener('click', () => { forKeys((k) => setWordOv(k, { color: null })); wordChanged(false); });
$('#w-size').addEventListener('input', (e) => { const v = +e.target.value / 100; $('#w-size-out').textContent = e.target.value + '%'; forKeys((k) => setWordOv(k, { k: v })); wordChanged(true); });
$('#w-dy').addEventListener('input', (e) => { $('#w-dy-out').textContent = e.target.value; forKeys((k) => setWordOv(k, { dy: +e.target.value / 100 })); wordChanged(true); });
$('#w-rot').addEventListener('input', (e) => { $('#w-rot-out').textContent = e.target.value + '°'; forKeys((k) => setWordOv(k, { rot: (+e.target.value * Math.PI) / 180 })); wordChanged(true); });
$('#w-reset').addEventListener('click', () => { const m = state.words[state.styleId]; if (m) { forKeys((k) => { delete m[k]; }); if (!Object.keys(m).length) delete state.words[state.styleId]; } wordChanged(false); });
$('#w-reset-all').addEventListener('click', () => { delete state.words[state.styleId]; setWordSel([]); wordChanged(false); });
$('#tpl-hide').addEventListener('change', (e) => {
  if (e.target.checked) state.tpl[state.styleId] = { hide: true }; else delete state.tpl[state.styleId];
  renderEditor(); renderGridSoon();
});

/* ---------- свои надписи ---------- */
const blocksOf = () => (state.blocks[state.styleId] = state.blocks[state.styleId] || []);
const selBs = () => state.selBlocks.map(getB).filter(Boolean);
const blockLabel = (b) => { const t = (b.text || '').replace(/\s+/g, ' ').trim() || '…'; return t.length > 16 ? t.slice(0, 15) + '…' : t; };
function addBlocks(list, sel = true) {
  blocksOf().push(...list);
  if (sel) state.selBlocks = list.map((b) => b.id);
  setTx('blocks'); selectTab('words');
  ensureFonts(list.map((b) => b.text).join(' '), list.map((b) => b.font).filter(Boolean)).then(() => { renderEditor(); renderGridSoon(); });
}
function patchSel(patch, light = true) {
  selBs().forEach((b) => Object.assign(b, patch));
  if (light) { scheduleDraw(); renderGridSoon(); } else { renderEditor(); renderGridSoon(); }
}
function renderBlocks() {
  const list = blocksOf(), box = $('#b-chips');
  state.selBlocks = state.selBlocks.filter((id) => list.some((b) => b.id === id));
  box.innerHTML = '';
  list.forEach((b) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'chip-btn'; el.textContent = blockLabel(b);
    el.setAttribute('aria-pressed', String(state.selBlocks.includes(b.id)));
    el.addEventListener('click', () => {
      if ($('#b-multi').checked) { const i = state.selBlocks.indexOf(b.id); if (i >= 0) state.selBlocks.splice(i, 1); else state.selBlocks.push(b.id); }
      else state.selBlocks = state.selBlocks.length === 1 && state.selBlocks[0] === b.id ? [] : [b.id];
      renderEditor();
    });
    box.append(el);
  });
  $('#b-empty').hidden = list.length > 0;
  const sel = selBs(), ed = $('#b-edit');
  ed.hidden = !sel.length;
  $('#b-merge').hidden = sel.length < 2;
  if (!sel.length) return;
  const b = sel[0], single = sel.length === 1;
  $('#b-text').disabled = !single;
  if (document.activeElement !== $('#b-text')) $('#b-text').value = single ? b.text : sel.map((x) => x.text).join(' / ');
  bFont.value = b.font || '';
  $('#b-size').value = String(Math.round(b.s * 1000) / 10); $('#b-size-out').textContent = (Math.round(b.s * 1000) / 10) + '';
  const deg = Math.round(((b.r || 0) * 180) / Math.PI); $('#b-rot').value = String(((deg + 540) % 360) - 180); $('#b-rot-out').textContent = deg + '°';
  $('#b-color').value = /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : ($('#ed-fg').value || '#ffffff');
  $$('#b-mode button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.m === (b.mode || 'fill'))));
  $('#b-sw').value = String(b.sw || 4); $('#b-sw-out').textContent = String(b.sw || 4);
  $$('#b-align button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.a === (b.align || 'center'))));
  $('#b-sp').value = String(Math.round((b.sp || 0) * 100)); $('#b-sp-out').textContent = String(Math.round((b.sp || 0) * 100));
  $('#b-lh').value = String(Math.round((b.lh || 1.05) * 100)); $('#b-lh-out').textContent = String(Math.round((b.lh || 1.05) * 100));
  $('#b-op').value = String(Math.round((b.op == null ? 1 : b.op) * 100)); $('#b-op-out').textContent = String(Math.round((b.op == null ? 1 : b.op) * 100));
  $('#b-upper').checked = !!b.upper; $('#b-shadow').checked = !!b.shadow;
  $('#b-boxon').checked = !!b.box; if (b.box) $('#b-box').value = b.box;
  $('#b-split').hidden = !single || !/\s/.test((b.text || '').trim());
}
const langNow = () => (/[а-яё]/i.test(state.text + state.sub) ? 'ru' : 'en');
$('#b-add').addEventListener('click', () => {
  const b = makeBlock({ text: langNow() === 'ru' ? 'Текст' : 'Text', font: '' });
  addBlocks([b]); const t = $('#b-text'); t.focus(); t.select();
});
$('#b-gen').addEventListener('click', () => {
  const r = generateText('auto', state.text + state.sub);
  addBlocks([makeBlock({ text: r.text, y: 0.4, s: 0.1 }), makeBlock({ text: r.sub, y: 0.62, s: 0.034, font: 'inter' })]);
});
$('#b-caps').addEventListener('click', () => addBlocks(captionBlocks(langNow(), 'inter')));
$('#b-multi').addEventListener('change', () => renderBlocks());
$('#b-text').addEventListener('input', (e) => { const b = selBs()[0]; if (b && state.selBlocks.length === 1) { b.text = e.target.value; $('#b-split').hidden = !/\s/.test(b.text.trim()); ensureFonts(b.text, [b.font].filter(Boolean)).then(scheduleDraw); scheduleDraw(); renderGridSoon(); const chip = $$('#b-chips .chip-btn')[blocksOf().indexOf(b)]; if (chip) chip.textContent = blockLabel(b); } });
bFont.addEventListener('change', async () => { if (bFont.value) await ensureFonts(selBs().map((b) => b.text).join(' '), [bFont.value]); patchSel({ font: bFont.value }, false); });
$('#b-size').addEventListener('input', (e) => { $('#b-size-out').textContent = e.target.value; patchSel({ s: parseFloat(e.target.value) / 100 }); });
$('#b-rot').addEventListener('input', (e) => { $('#b-rot-out').textContent = e.target.value + '°'; patchSel({ r: (parseFloat(e.target.value) * Math.PI) / 180 }); });
$('#b-color').addEventListener('input', (e) => patchSel({ color: e.target.value }));
$('#b-color-off').addEventListener('click', () => patchSel({ color: '' }, false));
$$('#b-mode button').forEach((x) => x.addEventListener('click', () => patchSel({ mode: x.dataset.m }, false)));
$('#b-sw').addEventListener('input', (e) => { $('#b-sw-out').textContent = e.target.value; patchSel({ sw: parseFloat(e.target.value) }); });
$$('#b-align button').forEach((x) => x.addEventListener('click', () => patchSel({ align: x.dataset.a }, false)));
$('#b-sp').addEventListener('input', (e) => { $('#b-sp-out').textContent = e.target.value; patchSel({ sp: parseFloat(e.target.value) / 100 }); });
$('#b-lh').addEventListener('input', (e) => { $('#b-lh-out').textContent = e.target.value; patchSel({ lh: parseFloat(e.target.value) / 100 }); });
$('#b-op').addEventListener('input', (e) => { $('#b-op-out').textContent = e.target.value; patchSel({ op: parseFloat(e.target.value) / 100 }); });
$('#b-upper').addEventListener('change', (e) => patchSel({ upper: e.target.checked }, false));
$('#b-shadow').addEventListener('change', (e) => patchSel({ shadow: e.target.checked }, false));
$('#b-boxon').addEventListener('change', (e) => patchSel({ box: e.target.checked ? $('#b-box').value : '' }, false));
$('#b-box').addEventListener('input', (e) => { $('#b-boxon').checked = true; patchSel({ box: e.target.value }); });
$('#b-dup').addEventListener('click', () => {
  const copies = selBs().map((b) => Object.assign({}, b, { id: newBlockId(), x: clamp(b.x + 0.04, 0, 1), y: clamp(b.y + 0.04, 0, 1) }));
  if (copies.length) addBlocks(copies);
});
$('#b-del').addEventListener('click', () => {
  state.blocks[state.styleId] = blocksOf().filter((b) => !state.selBlocks.includes(b.id));
  state.selBlocks = []; renderEditor(); renderGridSoon();
});
$('#b-split').addEventListener('click', () => {
  const b = selBs()[0]; if (!b) return;
  const parts = splitBlock(b, edCanvas.width, edCanvas.height, fontOf(state.styleId));
  state.blocks[state.styleId] = blocksOf().filter((x) => x.id !== b.id).concat(parts);
  state.selBlocks = []; $('#b-multi').checked = false; dragModeSet('word'); renderEditor(); renderGridSoon(); toast('Слова разделены');
});
$('#b-merge').addEventListener('click', () => {
  const sel = selBs(); if (sel.length < 2) return;
  const m = mergeBlocks(sel);
  state.blocks[state.styleId] = blocksOf().filter((x) => !state.selBlocks.includes(x.id)).concat([m]);
  state.selBlocks = [m.id]; $('#b-multi').checked = false; renderEditor(); renderGridSoon(); toast('Объединено');
});
/* превратить слова шаблона в свои надписи на тех же местах, чтобы двигать каждое отдельно */
$('#b-detach').addEventListener('click', () => {
  const id = state.styleId, W = edCanvas.width, H = edCanvas.height, tr = getTr();
  let blocks = [];
  const hits = lastHits.filter((h) => h.text && h.text.trim());
  if (hits.length) {
    blocks = hits.slice(0, 40).map((h) => makeBlock({ text: h.text, x: (h.x0 + h.x1) / 2 / W, y: (h.y0 + h.y1) / 2 / H, s: clamp((h.y1 - h.y0) / 1.1 / W, 0.012, 0.5), r: tr.r }));
  } else {
    const lines = (state.text || 'Letters').split('\n').filter(Boolean);
    lines.forEach((ln, i) => blocks.push(makeBlock({ text: ln, x: 0.5, y: 0.4 + i * 0.12, s: 0.1 })));
    if (state.sub) blocks.push(makeBlock({ text: state.sub, x: 0.5, y: 0.85, s: 0.03, font: 'inter' }));
  }
  state.tpl[id] = { hide: true };
  addBlocks(blocks, false); $('#b-multi').checked = false; dragModeSet('word');
  toast('Готово');
});
function dragModeSet(m) { dragMode = m; $$('#drag-mode button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.drag === m))); }

/* генератор случайного текста */
function randomText() {
  const r = generateText('auto', state.text + state.sub);
  state.text = r.text; state.sub = r.sub;
  textEl.value = r.text; subEl.value = r.sub; edText.value = r.text; savePrefs();
  ensureFonts(r.text + r.sub, usedFontIds()).then(() => { renderGrid({ animate: false }); if (!editor.hidden) renderEditor(); });
}
$('#gen').addEventListener('click', randomText);

/* шрифт для всех стилей */
const gf = $('#global-font');
FONTS.forEach((f) => gf.append(new Option(f.label + ' — ' + f.kind, f.id)));
gf.value = state.globalFont;
gf.addEventListener('change', async () => {
  state.globalFont = gf.value; savePrefs();
  if (gf.value) await ensureFonts(state.text + state.sub, [gf.value]);
  renderGrid({ animate: false });
});

/* тап по слову шаблона выбирает его */
function tapSelect(p) {
  const hit = hitWord(p);
  if (!hit) return false;
  setWordSel([hit.key]); setTx('words'); selectTab('words'); renderEditor();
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
  if (name === 'words') { ensureFonts(state.text + state.sub + state.text, FONTS.map((f) => f.id)); scheduleDraw(); }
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
  state.styleId = id; lastTrigger = trigger || null; state.selBlocks = []; state.selWord = null; state.selWords = [];
  renderEditor(); selectTab('font');
  editor.hidden = false;
  ensureFonts(state.text + state.sub, [fontOf(id)]).then(() => { if (!editor.hidden && state.styleId === id) renderEditor(); });
  document.body.classList.add('lock');
  $('#main').setAttribute('inert', ''); $('header.top').setAttribute('inert', '');
  if (trigger) { const r = trigger.getBoundingClientRect(); sheet.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`; }
  anim(editor, { opacity: [0, 1], y: [18, 0], scale: [0.985, 1] }, { duration: 0.32 });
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
  state.styleId = STYLES[(i + dir + STYLES.length) % STYLES.length].id; state.selBlocks = []; state.selWord = null; state.selWords = [];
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
  if (state.textOnly) { const f = document.createElement('canvas'); f.width = cv.width; f.height = cv.height; const fx = f.getContext('2d'); fx.fillStyle = '#fff'; fx.fillRect(0, 0, f.width, f.height); fx.drawImage(cv, 0, 0); cv.width = f.width; cv.getContext('2d').drawImage(f, 0, 0); }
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
  const btn = $('#ex-save'); btn.disabled = true; btn.setAttribute('aria-busy', 'true'); const ldDone = Loader.start();
  try {
    const { blob, name } = await buildExport();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    toast(exFmt === 'pdf' ? 'PDF готов — открывайте и печатайте' : 'Сохранено — проверьте загрузки или «Фото»');
  } catch (e) { toast('Не получилось сохранить. Попробуйте меньший размер'); }
  btn.disabled = false; btn.removeAttribute('aria-busy'); ldDone();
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
window.__letters = { state, renderGrid, openEditor, renderEditor };
