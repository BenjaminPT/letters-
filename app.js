import { STYLES, RATIOS, render, ensureFonts, createPlaceholder, fileToCanvas } from './render.js';

const $ = (s, r = document) => r.querySelector(s);

const state = {
  photo: null,
  isSample: true,
  text: '',
  sub: '',
  ratio: '4:5',
  seed: 0,
  variants: {},
  colors: {},
  pos: {},
  scales: {},
  styleId: STYLES[0].id,
};

const EXPORT_W = 1080;
const THUMB_W = 440;
const POS_LABELS = { auto: 'Авто', top: 'Верх', mid: 'Центр', bot: 'Низ' };

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
    const a = el.animate([frame(0), frame(1)], {
      duration: (opts.duration ?? 0.4) * 1000,
      delay: (opts.delay || 0) * 1000,
      easing: 'cubic-bezier(.22,1,.36,1)',
      fill: 'both',
    });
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
  } catch (e) { /* приватный режим */ }
}
function savePrefs() {
  try { localStorage.setItem('letters-prefs', JSON.stringify({ text: state.text, sub: state.sub, ratio: state.ratio })); } catch (e) { /* ignore */ }
}

/* ---------- toast ---------- */
let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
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
    btn.type = 'button';
    btn.className = 'card';
    btn.setAttribute('aria-label', `${s.name}: ${s.note}. Открыть настройки`);
    const canvas = document.createElement('canvas');
    const name = document.createElement('span');
    name.className = 'name';
    name.innerHTML = '';
    const b = document.createElement('span'); b.textContent = s.name;
    const small = document.createElement('small'); small.textContent = s.note;
    name.append(b, small);
    btn.append(canvas, name);
    li.append(btn);
    grid.append(li);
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
  await ensureFonts(state.text + state.sub);
  if (my !== gridToken) return;
  for (let i = 0; i < STYLES.length; i++) {
    if (my !== gridToken) return;
    const s = STYLES[i];
    try { render(cards.get(s.id).canvas, state, THUMB_W, s.id); }
    catch (e) { console.error('render failed', s.id, e); }
    await new Promise((r) => setTimeout(r, 0));
  }
  if (animate && my === gridToken) {
    STYLES.forEach((s, i) => {
      anim(cards.get(s.id).btn, { opacity: [0, 1], y: [18, 0] }, { delay: i * 0.04, ...spring });
    });
  }
}

let gridTimer = 0;
function scheduleGrid(opts) {
  clearTimeout(gridTimer);
  gridTimer = setTimeout(() => renderGrid(opts), 180);
}

/* ---------- фото ---------- */
function paintSlot() {
  const sc = $('#slot-canvas');
  const ctx = sc.getContext('2d');
  const p = state.photo;
  const k = Math.max(sc.width / p.width, sc.height / p.height);
  const sw = sc.width / k, sh = sc.height / k;
  ctx.drawImage(p, (p.width - sw) / 2, (p.height - sh) / 2, sw, sh, 0, 0, sc.width, sc.height);
}

function setPhoto(canvas, isSample) {
  state.photo = canvas;
  state.isSample = isSample;
  paintSlot();
  $('#slot-label-text').textContent = isSample ? 'Выбрать фото' : 'Заменить';
  $('#slot-hint').textContent = isSample
    ? 'Сейчас показан пример-фон. Выберите своё фото, перетащите файл сюда или вставьте из буфера (Ctrl/⌘ + V).'
    : 'Фото обрабатывается прямо на устройстве и никуда не отправляется.';
}

async function loadFile(file) {
  if (!file || !file.type.startsWith('image/')) { toast('Выберите файл-изображение'); return; }
  try {
    const c = await fileToCanvas(file);
    setPhoto(c, false);
    renderGrid({ animate: true });
    if (!$('#editor').hidden) renderEditor();
  } catch (e) {
    toast('Не удалось открыть это фото. Попробуйте JPEG или PNG');
  }
}

$('#pick').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', (e) => { loadFile(e.target.files[0]); e.target.value = ''; });

['dragenter', 'dragover'].forEach((ev) => document.addEventListener(ev, (e) => {
  if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); document.body.classList.add('dragging'); }
}));
['dragleave', 'drop'].forEach((ev) => document.addEventListener(ev, () => document.body.classList.remove('dragging')));
document.addEventListener('drop', (e) => {
  if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); loadFile(e.dataTransfer.files[0]); }
});
document.addEventListener('paste', (e) => {
  const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
  if (item) { e.preventDefault(); loadFile(item.getAsFile()); }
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

document.querySelectorAll('input[name="ratio"]').forEach((r) => {
  r.addEventListener('change', () => {
    state.ratio = r.value; savePrefs();
    applyRatioToCards();
    renderGrid({ animate: true });
    if (!$('#editor').hidden) renderEditor();
  });
});

$('#shuffle').addEventListener('click', () => {
  state.seed += 1; state.variants = {}; state.colors = {}; state.pos = {};
  anim($('#shuffle-icon'), { rotate: [0, 180] }, { duration: 0.45 });
  renderGrid({ animate: true });
});

/* ---------- редактор ---------- */
const editor = $('#editor');
const sheet = $('#ed-sheet');
const edCanvas = $('#ed-canvas');
let lastTrigger = null;
let edRaf = 0;

function curStyle() { return STYLES.find((s) => s.id === state.styleId); }

function renderEditor() {
  const s = curStyle();
  $('#ed-title').textContent = s.name;
  $('#ed-note').textContent = s.note;
  const res = render(edCanvas, state, EXPORT_W, s.id);
  edCanvas.setAttribute('aria-label', `Предпросмотр: ${s.name}`);

  /* цвета */
  const box = $('#ed-colors');
  box.innerHTML = '';
  s.pals.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'swatch';
    const bg = p.bg || p.ink || '#222';
    b.style.background = `linear-gradient(135deg, ${bg} 50%, ${p.fg} 50%)`;
    b.setAttribute('aria-label', `Цвет ${i + 1}`);
    b.setAttribute('aria-pressed', String(i === res.palIndex));
    b.addEventListener('click', () => { state.colors[s.id] = i; renderEditor(); });
    box.append(b);
  });

  /* положение */
  const posCtl = $('#ctl-pos');
  const seg = $('#ed-pos');
  seg.innerHTML = '';
  if (s.positions.length) {
    posCtl.hidden = false;
    ['auto', ...s.positions].forEach((key) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = POS_LABELS[key];
      const cur = state.pos[s.id] || 'auto';
      b.setAttribute('aria-pressed', String(cur === key));
      b.addEventListener('click', () => {
        if (key === 'auto') delete state.pos[s.id]; else state.pos[s.id] = key;
        renderEditor();
      });
      seg.append(b);
    });
  } else posCtl.hidden = true;

  /* размер */
  const sc = state.scales[s.id] || 1;
  $('#ed-scale').value = String(sc);
  $('#ed-scale-out').textContent = Math.round(sc * 100) + '%';

  if (document.activeElement !== edText) edText.value = state.text;
}

function scheduleEditor() {
  cancelAnimationFrame(edRaf);
  edRaf = requestAnimationFrame(async () => {
    await ensureFonts(state.text + state.sub);
    renderEditor();
  });
}

async function openEditor(id, trigger) {
  state.styleId = id;
  lastTrigger = trigger || null;
  await ensureFonts(state.text + state.sub);
  renderEditor();
  editor.hidden = false;
  document.body.classList.add('lock');
  $('#main').setAttribute('inert', '');
  document.querySelector('header.top').setAttribute('inert', '');
  if (trigger) {
    const r = trigger.getBoundingClientRect();
    sheet.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  }
  anim(editor, { opacity: [0, 1] }, { duration: 0.2 });
  anim(sheet, { opacity: [0, 1], scale: [0.9, 1] }, spring);
  $('#ed-close').focus();
  $('#ed-share').hidden = !(navigator.canShare && navigator.share);
}

async function closeEditor() {
  if (editor.hidden) return;
  await Promise.all([
    anim(sheet, { opacity: [1, 0], scale: [1, 0.94] }, { duration: 0.14 }),
    anim(editor, { opacity: [1, 0] }, { duration: 0.14 }),
  ]);
  editor.hidden = true;
  document.body.classList.remove('lock');
  $('#main').removeAttribute('inert');
  document.querySelector('header.top').removeAttribute('inert');
  if (lastTrigger) lastTrigger.focus();
}

function stepStyle(dir) {
  const i = STYLES.findIndex((s) => s.id === state.styleId);
  const n = STYLES[(i + dir + STYLES.length) % STYLES.length];
  state.styleId = n.id;
  renderEditor();
  anim(edCanvas, { opacity: [0, 1], x: [dir * 28, 0] }, { duration: 0.28 });
  const card = cards.get(n.id);
  if (card) lastTrigger = card.btn;
}

$('#ed-close').addEventListener('click', closeEditor);
editor.addEventListener('click', (e) => { if (e.target === editor) closeEditor(); });
$('#ed-prev').addEventListener('click', () => stepStyle(-1));
$('#ed-next').addEventListener('click', () => stepStyle(1));

$('#ed-scale').addEventListener('input', (e) => {
  state.scales[state.styleId] = parseFloat(e.target.value);
  $('#ed-scale-out').textContent = Math.round(parseFloat(e.target.value) * 100) + '%';
  cancelAnimationFrame(edRaf);
  edRaf = requestAnimationFrame(() => render(edCanvas, state, EXPORT_W, state.styleId));
});

$('#ed-variant').addEventListener('click', () => {
  const id = state.styleId;
  state.variants[id] = (state.variants[id] || 0) + 1;
  delete state.colors[id];
  renderEditor();
  anim(edCanvas, { opacity: [0.4, 1], scale: [0.97, 1] }, spring);
});

function canvasBlob() {
  return new Promise((res) => edCanvas.toBlob(res, 'image/png'));
}
function fileName() { return `letters-${state.styleId}-${Date.now()}.png`; }

$('#ed-save').addEventListener('click', async () => {
  const btn = $('#ed-save');
  btn.disabled = true;
  try {
    const blob = await canvasBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName();
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('Сохранено — проверьте загрузки или «Фото»');
  } catch (e) { toast('Не получилось сохранить. Попробуйте ещё раз'); }
  btn.disabled = false;
});

$('#ed-share').addEventListener('click', async () => {
  try {
    const blob = await canvasBlob();
    const file = new File([blob], fileName(), { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
    else toast('Этот браузер не умеет делиться файлами — используйте «Сохранить»');
  } catch (e) { if (e && e.name !== 'AbortError') toast('Не получилось поделиться'); }
});

document.addEventListener('keydown', (e) => {
  if (editor.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeEditor(); return; }
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if (tag !== 'TEXTAREA' && tag !== 'INPUT') {
    if (e.key === 'ArrowLeft') stepStyle(-1);
    if (e.key === 'ArrowRight') stepStyle(1);
  }
  if (e.key === 'Tab') {
    const f = [...sheet.querySelectorAll('button:not([disabled]):not([hidden]), textarea, input')].filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ---------- установка PWA ---------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); deferredPrompt = e; $('#install').hidden = false;
});
$('#install').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice.catch(() => {});
  deferredPrompt = null; $('#install').hidden = true;
});
window.addEventListener('appinstalled', () => { $('#install').hidden = true; toast('letters- установлено'); });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* ---------- старт ---------- */
loadPrefs();
textEl.value = state.text;
subEl.value = state.sub;
edText.value = state.text;
document.querySelectorAll('input[name="ratio"]').forEach((r) => { r.checked = r.value === state.ratio; });
setPhoto(createPlaceholder(), true);
buildGrid();
renderGrid({ animate: true });
window.__letters = { state, renderGrid, openEditor };
