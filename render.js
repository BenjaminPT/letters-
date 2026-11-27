/* letters- — движок отрисовки текста на фото (canvas).
   Каждый стиль — функция draw(c), которая рисует поверх фото. */

export const RATIOS = {
  '3:4': [3, 4],
  '4:5': [4, 5],
  '1:1': [1, 1],
  '9:16': [9, 16],
};

/* ---------- шрифты ---------- */
const F = {
  grot: (s, w = 800) => `${w} ${s}px "Inter Tight","Helvetica Neue",Arial,sans-serif`,
  wide: (s) => `700 ${s}px "Unbounded","Montserrat","Arial Black",sans-serif`,
  cond: (s) => `700 ${s}px "Oswald","Impact","Arial Narrow",sans-serif`,
  serif: (s, it = false) => `${it ? 'italic ' : ''}500 ${s}px "Playfair Display","Times New Roman",serif`,
  hand: (s, w = 700) => `${w} ${s}px "Caveat","Comic Sans MS",cursive`,
  neucha: (s) => `400 ${s}px "Neucha","Caveat","Comic Sans MS",cursive`,
  mono: (s, w = 400) => `${w} ${s}px "IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace`,
  geo: (s, w = 800) => `${w} ${s}px "Montserrat","Helvetica Neue",Arial,sans-serif`,
};

const FONT_LOADS = [
  '700 40px "Inter Tight"', '800 40px "Inter Tight"',
  '700 40px "Unbounded"', '700 40px "Oswald"',
  '500 40px "Playfair Display"', 'italic 500 40px "Playfair Display"',
  '500 40px "Caveat"', '700 40px "Caveat"', '400 40px "Neucha"',
  '400 40px "IBM Plex Mono"', '500 40px "Montserrat"', '800 40px "Montserrat"',
];

export async function ensureFonts(text = '') {
  if (!document.fonts || !document.fonts.load) return;
  const sample = (text + ' AaЯя0123').slice(0, 200);
  const all = Promise.all(FONT_LOADS.map((f) => document.fonts.load(f, sample).catch(() => null)));
  const timeout = new Promise((res) => setTimeout(res, 3000));
  await Promise.race([all, timeout]);
}

/* ---------- утилиты ---------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s) {
  let h = 2166136261;
  for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function rr(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function coverRect(ctx, img, x, y, w, h, fx = 0.5, fy = 0.5, zoom = 1) {
  const iw = img.width, ih = img.height;
  const s = Math.max(w / iw, h / ih) * zoom;
  const sw = w / s, sh = h / s;
  const sx = (iw - sw) * fx, sy = (ih - sh) * fy;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/* цветокоррекция области холста (работает везде, в отличие от ctx.filter) */
function grade(ctx, x, y, w, h, o = {}) {
  const { gray = 0, contrast = 1, bright = 0, tint = null } = o;
  x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y));
  w = Math.round(w); h = Math.round(h);
  if (w <= 0 || h <= 0) return;
  const id = ctx.getImageData(x, y, w, h);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    r += (l - r) * gray; g += (l - g) * gray; b += (l - b) * gray;
    if (tint) { r = (r * tint[0]) / 255; g = (g * tint[1]) / 255; b = (b * tint[2]) / 255; }
    d[i] = (r - 128) * contrast + 128 + bright;
    d[i + 1] = (g - 128) * contrast + 128 + bright;
    d[i + 2] = (b - 128) * contrast + 128 + bright;
  }
  ctx.putImageData(id, x, y);
}

function fitSize(ctx, fontFn, text, maxW, maxS, minS = 6) {
  ctx.font = fontFn(maxS);
  const w = ctx.measureText(text).width;
  if (w <= maxW) return maxS;
  return Math.max(minS, (maxS * maxW) / w);
}

function wrapWords(ctx, font, text, maxW) {
  ctx.font = font;
  const out = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    let line = words[0];
    for (let i = 1; i < words.length; i++) {
      const t = line + ' ' + words[i];
      if (ctx.measureText(t).width <= maxW) line = t;
      else { out.push(line); line = words[i]; }
    }
    out.push(line);
  }
  return out.length ? out : [''];
}

function widest(ctx, font, lines) {
  ctx.font = font;
  return Math.max(...lines.map((l) => ctx.measureText(l).width));
}

/* подбирает размер шрифта и перенос строк так, чтобы блок влез в maxW и maxLines */
function layoutBlock(ctx, fontFn, text, maxW, maxS, minS, maxLines) {
  let s = maxS;
  let lines = [text];
  for (let i = 0; i < 80; i++) {
    lines = wrapWords(ctx, fontFn(s), text, maxW);
    const w = widest(ctx, fontFn(s), lines);
    if (lines.length <= maxLines && w <= maxW * 1.001) return { size: s, lines };
    if (lines.length <= maxLines && w > maxW) { s = (s * maxW) / w * 0.995; continue; }
    s *= 0.92;
    if (s <= minS) { s = minS; break; }
  }
  lines = wrapWords(ctx, fontFn(s), text, maxW);
  const w = widest(ctx, fontFn(s), lines);
  if (w > maxW) s = (s * maxW) / w * 0.995;
  return { size: s, lines };
}

function drawSpaced(ctx, text, x, y, sp, align = 'left') {
  const chars = [...text];
  const ws = chars.map((ch) => ctx.measureText(ch).width);
  const total = ws.reduce((a, b) => a + b, 0) + sp * Math.max(0, chars.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.textAlign = 'left';
  chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + sp; });
  return total;
}

function posFrac(c, def, map = { top: 0.2, mid: 0.5, bot: 0.8 }) {
  return c.pos && map[c.pos] != null ? map[c.pos] : def;
}

const oneLine = (t) => t.replace(/\s*\n\s*/g, ' ');

/* ---------- стили ---------- */
export const STYLES = [
  /* 1. Blue Header — синий заголовок-плашка над фото */
  {
    id: 'header', name: 'Blue Header', note: 'Крупный заголовок над фото',
    positions: ['top', 'bot'],
    pals: [
      { bg: '#f3efe6', fg: '#0b3fd6' },
      { bg: '#0b3fd6', fg: '#ffffff' },
      { bg: '#ece3d2', fg: '#e0412b' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      const m = 48 * u;
      const text = c.text.toUpperCase();
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const L = layoutBlock(ctx, (s) => F.grot(s, 800), text, W - 2 * m, 190 * u * c.scale, 36 * u, 3);
      let size = L.size, lh = size * 0.95, th = L.lines.length * lh;
      const cap = H * 0.36;
      if (th > cap) { const k = cap / th; size *= k; lh *= k; th = cap; }
      const footer = c.sub ? 84 * u : 0;
      const gap = 28 * u;
      let textTop, photoTop, photoBot;
      if (c.pos === 'bot') { photoTop = m; photoBot = H - m - footer - th - gap; textTop = photoBot + gap; }
      else { textTop = m; photoTop = m + th + gap; photoBot = H - m - footer; }
      ctx.fillStyle = pal.fg; ctx.font = F.grot(size, 800);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      L.lines.forEach((ln, i) => ctx.fillText(ln, m, textTop + lh * (i + 0.5)));
      ctx.save();
      rr(ctx, m, photoTop, W - 2 * m, photoBot - photoTop, 6 * u); ctx.clip();
      coverRect(ctx, photo, m, photoTop, W - 2 * m, photoBot - photoTop);
      ctx.restore();
      if (c.sub) {
        ctx.fillStyle = pal.fg; ctx.font = F.grot(28 * u, 700);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(c.sub.toUpperCase(), m, photoBot + footer / 2 + 6 * u);
      }
    },
  },

  /* 2. Stack — слово повторяется строками, фото-вырез по центру */
  {
    id: 'stack', name: 'Sourdough Stack', note: 'Повтор слова + фото в центре',
    positions: ['top', 'mid', 'bot'],
    pals: [
      { bg: '#0b3fd6', fg: '#ffffff' },
      { bg: '#f3efe6', fg: '#0b3fd6' },
      { bg: '#121212', fg: '#f3efe6' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      const text = oneLine(c.text).toUpperCase();
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const m = 36 * u;
      const size = fitSize(ctx, (s) => F.grot(s, 800), text, W - 2 * m, 200 * u * c.scale, 20 * u);
      const rh = size * 0.94;
      const n = Math.ceil(H / rh) + 2;
      const y0 = (H - n * rh) / 2;
      ctx.fillStyle = pal.fg; ctx.font = F.grot(size, 800);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (let i = 0; i < n; i++) ctx.fillText(text, m, y0 + rh * (i + 0.5));
      const pw = W * 0.66, ph = H * 0.5;
      const fy = posFrac(c, 0.5, { top: 0.34, mid: 0.5, bot: 0.66 });
      const px = (W - pw) / 2, py = fy * H - ph / 2;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 40 * u; ctx.shadowOffsetY = 12 * u;
      rr(ctx, px, py, pw, ph, 22 * u); ctx.fillStyle = '#000'; ctx.fill();
      ctx.restore();
      ctx.save();
      rr(ctx, px, py, pw, ph, 22 * u); ctx.clip();
      coverRect(ctx, photo, px, py, pw, ph);
      ctx.restore();
      if (c.sub) {
        ctx.font = F.grot(26 * u, 700);
        const sw = ctx.measureText(c.sub.toUpperCase()).width;
        const bw = sw + 36 * u, bh = 46 * u;
        rr(ctx, px + 20 * u, py + ph - bh - 20 * u, bw, bh, bh / 2);
        ctx.fillStyle = pal.fg; ctx.fill();
        ctx.fillStyle = pal.bg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(c.sub.toUpperCase(), px + 38 * u, py + ph - bh / 2 - 20 * u + 2 * u);
      }
    },
  },

  /* 3. Label — слова на плашках-стикерах */
  {
    id: 'label', name: 'Sticker Labels', note: 'Слова на плашках поверх фото',
    positions: ['top', 'mid', 'bot'],
    pals: [
      { bg: '#ffffff', fg: '#0b3fd6' },
      { bg: '#0b3fd6', fg: '#ffffff' },
      { bg: '#ffe14a', fg: '#111111' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.06, bright: -8 });
      const text = c.text.toUpperCase();
      const L = layoutBlock(ctx, (s) => F.grot(s, 800), text, W * 0.74, 104 * u * c.scale, 28 * u, 4);
      const size = L.size, bh = size * 1.22, gap = size * 0.12;
      const total = L.lines.length * bh + (L.lines.length - 1) * gap;
      const subH = c.sub ? 76 * u : 0;
      let cy = posFrac(c, 0.5) * H - (total + subH) / 2;
      cy = clamp(cy, 48 * u, H - 48 * u - total - subH);
      ctx.font = F.grot(size, 800);
      L.lines.forEach((ln, i) => {
        ctx.font = F.grot(size, 800);
        const w = ctx.measureText(ln).width;
        const padX = size * 0.32;
        const bw = w + 2 * padX;
        const by = cy + i * (bh + gap);
        const rot = (rng() - 0.5) * 0.07;
        ctx.save();
        ctx.translate(W / 2, by + bh / 2); ctx.rotate(rot);
        rr(ctx, -bw / 2, -bh / 2, bw, bh, size * 0.2);
        ctx.fillStyle = pal.bg; ctx.fill();
        ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(ln, 0, size * 0.03);
        ctx.restore();
      });
      if (c.sub) {
        ctx.font = F.grot(30 * u, 700);
        const sw = ctx.measureText(c.sub.toUpperCase()).width;
        const bw = sw + 40 * u, bh2 = 52 * u;
        const by = cy + total + 22 * u;
        rr(ctx, (W - bw) / 2, by, bw, bh2, bh2 / 2);
        ctx.fillStyle = pal.fg; ctx.fill();
        ctx.fillStyle = pal.bg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(c.sub.toUpperCase(), W / 2, by + bh2 / 2 + 2 * u);
      }
    },
  },

  /* 4. Maldita — белый маркер, повтор ×3, плашка-подпись */
  {
    id: 'maldita', name: 'Marker ×3', note: 'Рукописный маркер на металлическом фоне',
    positions: ['top', 'mid', 'bot'],
    pals: [
      { fg: '#ffffff', mode: 'steel' },
      { fg: '#ffffff', mode: 'blue' },
      { fg: '#f6efe0', mode: 'raw' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      if (pal.mode === 'steel') grade(ctx, 0, 0, W, H, { gray: 0.85, contrast: 1.18, bright: -38 });
      else if (pal.mode === 'blue') grade(ctx, 0, 0, W, H, { gray: 1, contrast: 1.1, bright: 30, tint: [70, 100, 255] });
      else grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -22 });
      const text = oneLine(c.text).toUpperCase();
      const reps = c.seed % 2 === 0 ? 3 : 1;
      const m = 54 * u;
      const step = 34 * u;
      const size = fitSize(ctx, (s) => F.neucha(s), text, W - 2 * m - (reps - 1) * step - 20 * u, 230 * u * c.scale, 24 * u);
      const rowH = size * 1.02;
      const block = reps * rowH;
      const subH = c.sub ? 120 * u : 0;
      let top;
      if (c.pos === 'mid') top = (H - block) / 2;
      else if (c.pos === 'bot') top = H - m - block - subH;
      else top = m;
      ctx.fillStyle = pal.fg; ctx.strokeStyle = pal.fg;
      ctx.lineWidth = size * 0.035; ctx.lineJoin = 'round';
      ctx.font = F.neucha(size); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (let i = 0; i < reps; i++) {
        ctx.save();
        ctx.translate(m + i * step + (rng() - 0.5) * 10 * u, top + rowH * (i + 0.5));
        ctx.rotate(-0.07);
        ctx.fillText(text, 0, 0); ctx.strokeText(text, 0, 0);
        ctx.restore();
      }
      if (c.sub) {
        const s2 = fitSize(ctx, (s) => F.grot(s, 800), c.sub.toUpperCase(), W * 0.5, 76 * u, 20 * u);
        ctx.font = F.grot(s2, 800); ctx.fillStyle = pal.fg;
        ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(c.sub.toUpperCase(), W - m, H - m);
      }
    },
  },

  /* 5. Mono — маленькая моно-подпись на затемнённом фото */
  {
    id: 'mono', name: 'Mono Caption', note: 'Тихая моно-подпись в центре',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff' }, { fg: '#f4ead0' }, { fg: '#e4ff5c' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.04, bright: -28 });
      const size = 30 * u * c.scale;
      const colW = W * 0.46;
      const lines = wrapWords(ctx, F.mono(size), c.text.toUpperCase(), colW);
      const subLines = c.sub ? wrapWords(ctx, F.mono(size * 0.8), c.sub.toUpperCase(), colW) : [];
      const lh = size * 1.55;
      const block = lines.length * lh + (subLines.length ? lh * 0.8 + subLines.length * lh * 0.85 : 0);
      const cy = posFrac(c, 0.5, { top: 0.22, mid: 0.5, bot: 0.78 }) * H - block / 2;
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10 * u;
      ctx.font = F.mono(size);
      lines.forEach((ln, i) => drawSpaced(ctx, ln, W / 2, cy + lh * (i + 0.5), size * 0.08, 'center'));
      if (subLines.length) {
        ctx.globalAlpha = 0.72; ctx.font = F.mono(size * 0.8);
        const y0 = cy + lines.length * lh + lh * 0.8;
        subLines.forEach((ln, i) => drawSpaced(ctx, ln, W / 2, y0 + lh * 0.85 * (i + 0.5), size * 0.06, 'center'));
      }
    },
  },

  /* 6. Ring — текст по кругу */
  {
    id: 'ring', name: 'Ring Text', note: 'Текст по кругу над предметом',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff' }, { fg: '#111111' }, { fg: '#f6d93b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -15 });
      const text = oneLine(c.text).toUpperCase();
      const R = Math.min(W, H * 0.8) * 0.27 * c.scale;
      const cx = W / 2, cy = posFrac(c, 0.46, { top: 0.3, mid: 0.5, bot: 0.7 }) * H;
      const rot = rng() * Math.PI * 2;
      function ringText(unit, r, size0, a0, fontFn) {
        ctx.font = fontFn(size0);
        const ws = [...unit].map((ch) => ctx.measureText(ch).width);
        const uw = ws.reduce((a, b) => a + b, 0);
        const circ = 2 * Math.PI * r;
        const reps = Math.max(1, Math.round(circ / uw));
        const k = circ / (reps * uw);
        const size = size0 * k;
        ctx.font = fontFn(size);
        const chars = [...unit.repeat(reps)];
        const w2 = chars.map((ch) => ctx.measureText(ch).width);
        let a = a0;
        chars.forEach((ch, i) => {
          const half = w2[i] / 2 / r;
          a += half;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
          ctx.fillText(ch, 0, -r);
          ctx.restore();
          a += half;
        });
      }
      ctx.fillStyle = pal.fg;
      ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 8 * u;
      ringText(text + '   ', R, R * 0.3, rot, (s) => F.grot(s, 800));
      if (c.sub) ringText(c.sub.toUpperCase() + '   ', R * 0.6, R * 0.17, -rot, (s) => F.mono(s, 500));
    },
  },

  /* 7. Sincerity — журнальный постер с дидоном */
  {
    id: 'sincerity', name: 'Sincerity', note: 'Журнальный постер, высокий дидон',
    positions: [],
    pals: [
      { bg: '#eceeed', fg: '#0c0c0c', line: 'rgba(255,255,255,.85)' },
      { bg: '#0d0d0d', fg: '#f2efe8', line: 'rgba(255,255,255,.7)' },
      { bg: '#efe6d6', fg: '#8c1c13', line: 'rgba(255,255,255,.85)' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const m = 36 * u;
      const photoH = H * 0.66;
      const ph = { x: m, y: m, w: W - 2 * m, h: photoH };
      ctx.save();
      rr(ctx, ph.x, ph.y, ph.w, ph.h, 46 * u); ctx.clip();
      coverRect(ctx, photo, ph.x, ph.y, ph.w, ph.h);
      grade(ctx, ph.x, ph.y, ph.w, ph.h, { gray: 0.25, contrast: 1.1, bright: -14 });
      ctx.restore();
      ctx.strokeStyle = pal.line; ctx.lineWidth = Math.max(1.5, 2 * u);
      rr(ctx, ph.x + 44 * u, ph.y + 44 * u, ph.w - 88 * u, ph.h - 88 * u, 38 * u); ctx.stroke();
      const cx = ph.x + ph.w / 2, cy = ph.y + ph.h * 0.44;
      const rays = rng() > 0.5 ? 4 : 3;
      const L = W * 0.16, th = 22 * u;
      ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#ffffff';
      for (let k = 0; k < rays; k++) {
        ctx.save(); ctx.rotate((Math.PI / rays) * k + Math.PI / 2);
        ctx.fillRect(-L, -th / 2, 2 * L, th); ctx.restore();
      }
      ctx.restore();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (c.sub) {
        const s2 = fitSize(ctx, (s) => F.serif(s, true), c.sub, ph.w - 200 * u, 44 * u, 16 * u);
        ctx.font = F.serif(s2, true);
        ctx.fillText(c.sub, cx, cy + L + 70 * u);
      }
      const my = ph.y + ph.h + 40 * u;
      ctx.fillStyle = pal.fg; ctx.font = F.grot(18 * u, 700);
      drawSpaced(ctx, 'LETTERS-', m, my, 3 * u, 'left');
      const num = '(0' + (10 + (c.seed * 7) % 89) + ')';
      drawSpaced(ctx, num, W - m, my, 3 * u, 'right');
      const text = oneLine(c.text).toUpperCase();
      const y0 = my + 40 * u, avail = H - m - y0;
      const L2 = layoutBlock(ctx, (s) => F.serif(s), text, W - 2 * m, 420 * u * c.scale, 30 * u, 2);
      const n = L2.lines.length;
      const sy = clamp((avail / n) / (L2.size * 0.78), 1, 1.9);
      ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      L2.lines.forEach((ln, i) => {
        ctx.save();
        ctx.translate(W / 2, y0 + (i + 1) * (avail / n) - (avail / n) * 0.08);
        ctx.scale(1, sy); ctx.font = F.serif(L2.size);
        ctx.fillText(ln, 0, 0);
        ctx.restore();
      });
    },
  },

  /* 8. Peak — гигантские сжатые буквы */
  {
    id: 'peak', name: 'Peak', note: 'Гигантские сжатые буквы + градиент',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#f0523f' }, { fg: '#ffffff' }, { fg: '#d6ff3a' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.08, bright: -4 });
      const fromTop = c.pos !== 'bot';
      const g = ctx.createLinearGradient(0, fromTop ? 0 : H, 0, fromTop ? H * 0.65 : H * 0.35);
      g.addColorStop(0, 'rgba(14,48,140,.85)'); g.addColorStop(1, 'rgba(14,48,140,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const text = c.text.toUpperCase();
      const words = text.split(/\s+/).filter(Boolean);
      const lines = words.length <= 3 ? words : layoutBlock(ctx, F.cond, text, W * 0.94, 400 * u, 40 * u, 3).lines;
      let size = Math.min(...lines.map((l) => fitSize(ctx, F.cond, l, W * 0.94, 900 * u, 20 * u)));
      ctx.font = F.cond(size);
      const capH = ctx.measureText('H').actualBoundingBoxAscent || size * 0.7;
      const target = clamp(H * 0.5 * c.scale, H * 0.2, H * 0.85);
      const gap = size * 0.06;
      const sy = clamp((target / lines.length - gap) / capH, 1, 2.6);
      const block = lines.length * capH * sy + (lines.length - 1) * gap;
      let top;
      if (c.pos === 'mid') top = (H - block) / 2;
      else if (c.pos === 'bot') top = H - H * 0.05 - block - (c.sub ? 40 * u : 0);
      else top = H * 0.04;
      ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      lines.forEach((ln, i) => {
        ctx.save();
        ctx.translate(W / 2, top + (i + 1) * capH * sy + i * gap);
        ctx.scale(1, sy); ctx.font = F.cond(size);
        ctx.fillText(ln, 0, 0);
        ctx.restore();
      });
      ctx.fillStyle = '#ffffff'; ctx.font = F.grot(17 * u, 700); ctx.textBaseline = 'alphabetic';
      const by = H - 30 * u;
      if (c.sub) drawSpaced(ctx, c.sub.toUpperCase(), 34 * u, by, 1.5 * u, 'left');
      drawSpaced(ctx, 'NO. ' + (100 + c.seed * 7), W - 34 * u, by, 1.5 * u, 'right');
    },
  },

  /* 9. Halftone — растр, синий текст, красный маркер */
  {
    id: 'halftone', name: 'Halftone Marker', note: 'Растровое фото, обведённое слово',
    positions: [],
    pals: [
      { bg: '#f4f3ef', ink: '#0b0b0b', fg: '#1738d8', hl: '#e5263a', inv: false },
      { bg: '#101010', ink: '#f2f2ee', fg: '#3d63ff', hl: '#ff3b3b', inv: true },
      { bg: '#f0e7d6', ink: '#1b1b1b', fg: '#e5263a', hl: '#1738d8', inv: false },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const sw = Math.max(60, Math.round(W / 4)), sh = Math.round((sw * H) / W);
      const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
      const sx = sc.getContext('2d', { willReadFrequently: true });
      coverRect(sx, photo, 0, 0, sw, sh, 0.5, 0.4);
      const data = sx.getImageData(0, 0, sw, sh).data;
      const g = Math.max(5, W / 78);
      const ang = (Math.PI / 4) * (c.seed % 2 ? 1 : -1) * 0.6;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const diag = Math.hypot(W, H);
      ctx.fillStyle = pal.ink; ctx.beginPath();
      for (let a = -diag / 2; a < diag / 2; a += g) {
        for (let b = -diag / 2; b < diag / 2; b += g) {
          const x = W / 2 + a * cosA - b * sinA, y = H / 2 + a * sinA + b * cosA;
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const ix = Math.min(sw - 1, Math.floor((x / W) * sw)), iy = Math.min(sh - 1, Math.floor((y / H) * sh));
          const i = (iy * sw + ix) * 4;
          let l = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          l = clamp((l - 0.5) * 1.6 + 0.5, 0, 1);
          const tone = pal.inv ? l : 1 - l;
          const r = g * 0.72 * Math.sqrt(tone);
          if (r > 0.45) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
        }
      }
      ctx.fill();
      const m = 56 * u;
      const text = c.text.toUpperCase();
      const words = text.split(/\s+/).filter(Boolean);
      const lines = words.length <= 4 ? words : layoutBlock(ctx, (s) => F.grot(s, 800), text, W * 0.9, 200 * u, 40 * u, 4).lines;
      const n = lines.length;
      let size = Math.min(...lines.map((l) => fitSize(ctx, (s) => F.grot(s, 800), l, W - 2 * m, 230 * u * c.scale, 20 * u)));
      size = Math.min(size, (H * 0.8) / (n * 1.1));
      ctx.font = F.grot(size, 800);
      const startRight = rng() > 0.5 ? 1 : 0;
      const ys = lines.map((_, i) => (n === 1 ? 0.5 : 0.2 + (0.6 * i) / (n - 1)) * H);
      let longest = 0;
      lines.forEach((l, i) => { if (l.length > lines[longest].length) longest = i; });
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle';
      let ellipse = null;
      lines.forEach((ln, i) => {
        const right = (i + startRight) % 2 === 1;
        ctx.textAlign = right ? 'right' : 'left';
        const x = right ? W - m : m;
        ctx.fillText(ln, x, ys[i]);
        if (i === longest) {
          const w = ctx.measureText(ln).width;
          ellipse = { cx: right ? W - m - w / 2 : m + w / 2, cy: ys[i], rx: w / 2 + 34 * u, ry: size * 0.62 };
        }
      });
      if (ellipse) {
        ctx.strokeStyle = pal.hl; ctx.lineCap = 'round'; ctx.lineWidth = 9 * u;
        const rot = -0.05 + (rng() - 0.5) * 0.06;
        [0, 1].forEach((k) => {
          ctx.beginPath();
          ctx.ellipse(ellipse.cx + k * 4 * u, ellipse.cy + k * 3 * u, ellipse.rx, ellipse.ry, rot, 0.2 * Math.PI + k * 0.1, 2.25 * Math.PI + k * 0.12);
          ctx.stroke();
        });
      }
      if (c.sub) {
        const notes = c.sub.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean).slice(0, 3);
        ctx.fillStyle = pal.hl; ctx.font = F.hand(46 * u, 700);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.save();
        const ny = Math.min(H * 0.85, ys[0] + size * 0.75);
        ctx.translate(m, ny); ctx.rotate(-0.04);
        notes.forEach((t, i) => ctx.fillText('— ' + t, 0, i * 54 * u));
        ctx.restore();
      }
    },
  },

  /* 10. Masthead — обложка журнала */
  {
    id: 'masthead', name: 'Masthead', note: 'Название журнала + заголовок внизу',
    positions: ['top', 'bot'],
    pals: [{ fg: '#d7e83a' }, { fg: '#ffffff' }, { fg: '#ff6a4d' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      const m = 44 * u;
      const top = c.pos !== 'bot';
      if (c.sub) {
        const g = ctx.createLinearGradient(0, H, 0, H * 0.7);
        g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, H * 0.7, W, H * 0.3);
      }
      const text = oneLine(c.text).toUpperCase();
      const L = layoutBlock(ctx, (s) => F.geo(s, 800), text, W - 2 * m, 270 * u * c.scale, 40 * u, 2);
      const lh = L.size * 0.95;
      const block = L.lines.length * lh;
      const y0 = top ? m : H - m - block - (c.sub ? 120 * u : 40 * u);
      ctx.fillStyle = pal.fg; ctx.font = F.geo(L.size, 800);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      L.lines.forEach((ln, i) => ctx.fillText(ln, m, y0 + lh * (i + 0.5)));
      ctx.fillStyle = '#ffffff'; ctx.font = F.geo(17 * u, 500); ctx.textBaseline = 'alphabetic';
      const meta = 'ISSUE ' + (10 + (c.seed * 3) % 80) + ' / A/W 2026';
      if (top) drawSpaced(ctx, meta, m, y0 + block + 30 * u, 1.5 * u, 'left');
      else drawSpaced(ctx, meta, m, H - m + 6 * u, 1.5 * u, 'left');
      if (c.sub) {
        const s2 = fitSize(ctx, (s) => F.geo(s, 500), c.sub.toUpperCase(), W - 2 * m, 76 * u, 18 * u);
        ctx.font = F.geo(s2, 500); ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(c.sub.toUpperCase(), m, H - m - (top ? 0 : 36 * u));
      }
    },
  },

  /* 11. Scribble — гигантские рукописные буквы по ч/б фото */
  {
    id: 'scribble', name: 'Scribble Giant', note: 'Огромные рукописные буквы',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#f2c230' }, { fg: '#ffffff' }, { fg: '#ff4a2b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { gray: 1, contrast: 1.12, bright: 8 });
      const m = 48 * u;
      const raw = oneLine(c.text).toUpperCase();
      const chars = [...raw.replace(/\s+/g, '')];
      ctx.fillStyle = pal.fg; ctx.strokeStyle = pal.fg; ctx.lineJoin = 'round';
      if (chars.length > 8) {
        const L = layoutBlock(ctx, (s) => F.hand(s, 700), raw, W - 2 * m, 340 * u * c.scale, 50 * u, 3);
        const lh = L.size * 0.95, th = L.lines.length * lh;
        const y0 = c.pos === 'top' ? m : c.pos === 'bot' ? H - m - th : (H - th) / 2;
        ctx.font = F.hand(L.size, 700); ctx.lineWidth = L.size * 0.03;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        L.lines.forEach((ln, i) => { ctx.fillText(ln, m, y0 + lh * (i + 0.5)); ctx.strokeText(ln, m, y0 + lh * (i + 0.5)); });
      } else {
        let S = H * 0.36 * c.scale;
        const n = chars.length;
        const avail = W * 0.88;
        const widths = (s) => { ctx.font = F.hand(s, 700); return chars.map((ch) => ctx.measureText(ch).width); };
        let ws = widths(S), sum = ws.reduce((a, b) => a + b, 0);
        const k = Math.min(1, avail / (sum + S * 0.1 * Math.max(0, n - 1)));
        S *= k; ws = widths(S); sum = ws.reduce((a, b) => a + b, 0);
        const gap = n > 1 ? clamp((avail - sum) / (n - 1), 0, S * 0.45) : 0;
        const total = sum + gap * (n - 1);
        let x = (W - total) / 2;
        const base = posFrac(c, 0.7, { top: 0.55, mid: 0.7, bot: 0.92 }) * H;
        ctx.font = F.hand(S, 700); ctx.lineWidth = S * 0.03;
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        chars.forEach((ch, i) => {
          const y = Math.min(H - 24 * u, base + (rng() - 0.5) * H * 0.12 + (i % 2 ? 1 : -1) * H * 0.03);
          ctx.fillText(ch, x, y); ctx.strokeText(ch, x, y);
          x += ws[i] + gap;
        });
      }
      if (c.sub) {
        ctx.fillStyle = '#ffffff'; ctx.font = F.mono(22 * u);
        const lines = wrapWords(ctx, F.mono(22 * u), c.sub.toUpperCase(), W * 0.3);
        ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
        lines.forEach((ln, i) => ctx.fillText(ln, W - m, m + 22 * u + i * 30 * u));
      }
    },
  },

  /* 12. Wide — широкий белый текст по центру */
  {
    id: 'wide', name: 'Wide Center', note: 'Широкий гротеск по центру кадра',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff' }, { fg: '#0d0d0d' }, { fg: '#f2ead7' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: pal.fg === '#0d0d0d' ? 12 : -14 });
      const text = c.text.toUpperCase();
      const L = layoutBlock(ctx, F.wide, text, W * 0.72, 120 * u * c.scale, 24 * u, 3);
      const lh = L.size * 1.18;
      const subH = c.sub ? 70 * u : 0;
      const total = L.lines.length * lh + subH;
      let y0 = posFrac(c, 0.5) * H - total / 2;
      y0 = clamp(y0, 60 * u, H - 60 * u - total);
      ctx.fillStyle = pal.fg; ctx.font = F.wide(L.size);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, y0 + lh * (i + 0.5)));
      if (c.sub) {
        ctx.font = F.grot(26 * u, 600); ctx.globalAlpha = 0.92;
        ctx.fillText(c.sub.toUpperCase(), W / 2, y0 + L.lines.length * lh + 36 * u);
      }
    },
  },
];

/* ---------- публичный рендер ---------- */
export function render(canvas, state, W, styleId = state.styleId) {
  const style = STYLES.find((s) => s.id === styleId);
  const [rw, rh] = RATIOS[state.ratio] || RATIOS['4:5'];
  const H = Math.round((W * rh) / rw);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const variant = state.variants[style.id] || 0;
  const mix = state.seed + variant;
  const seed = (mix * 7919 + hash(style.id)) >>> 0;
  const rng = mulberry32(seed);
  const pinned = state.colors[style.id];
  const pals = style.pals;
  const ci = pinned != null ? pinned % pals.length : mix === 0 ? 0 : (seed >>> 5) % pals.length;
  const c = {
    ctx, W, H, u: W / 1080,
    photo: state.photo,
    text: (state.text || '').trim() || 'Letters',
    sub: (state.sub || '').trim(),
    pal: pals[ci], palIndex: ci, rng,
    pos: state.pos[style.id] || null,
    scale: state.scales[style.id] || 1,
    seed: mix,
  };
  ctx.save();
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  style.draw(c);
  ctx.restore();
  return { palIndex: ci, pals };
}

/* ---------- фото ---------- */
export function createPlaceholder() {
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 1500;
  const g = c.getContext('2d');
  const rnd = mulberry32(7);
  const bg = g.createLinearGradient(0, 0, 1200, 1500);
  bg.addColorStop(0, '#1f2d2e'); bg.addColorStop(0.55, '#6b5a3c'); bg.addColorStop(1, '#c58b43');
  g.fillStyle = bg; g.fillRect(0, 0, 1200, 1500);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 1200, y = rnd() * 1500, r = 120 + rnd() * 300;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    const warm = rnd() > 0.5;
    rg.addColorStop(0, warm ? 'rgba(240,190,110,.28)' : 'rgba(40,70,80,.3)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.fillStyle = 'rgba(236,229,214,.94)';
  g.beginPath(); g.ellipse(600, 820, 400, 340, -0.08, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(190,176,150,.9)';
  g.beginPath(); g.ellipse(600, 830, 300, 245, -0.08, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(120,96,60,.55)';
  g.beginPath(); g.ellipse(560, 800, 150, 90, 0.3, 0, Math.PI * 2); g.fill();
  const vg = g.createRadialGradient(600, 750, 300, 600, 750, 1000);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = vg; g.fillRect(0, 0, 1200, 1500);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`;
    g.fillRect(rnd() * 1200, rnd() * 1500, 2, 2);
  }
  return c;
}

export async function fileToCanvas(file, maxSide = 1800) {
  let src;
  try {
    src = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (e) {
    src = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }
  const k = Math.min(1, maxSide / Math.max(src.width, src.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(src.width * k));
  c.height = Math.max(1, Math.round(src.height * k));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  if (src.close) src.close();
  return c;
}
