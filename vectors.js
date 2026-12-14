/* letters- — векторные рисунки для шаблонов.
   Каждый рисунок — набор путей SVG в своей системе координат (vb). Рисуется на canvas через Path2D,
   поэтому остаётся чётким в любом размере. Цвета: ink — линия, acc — акцент, bg — «бумага» (заливка под линией). */

const P = (d) => new Path2D(d);
const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

/* it: d — путь SVG; m: 's' линия, 'f' заливка, 'sf' и то и другое; c: 'ink' | 'acc' | 'bg'; fc: цвет заливки; w: множитель толщины */
export const VEC = {
  /* бутылка с пробкой и этикеткой */
  bottle: { vb: [60, 160], it: [
    { d: 'M23 3h14v11H23z', m: 'sf', fc: 'acc' },
    { d: 'M25 14v37c0 11-17 14-17 29v67c0 5 4 8 8 8h28c4 0 8-3 8-8V80c0-15-17-18-17-29V14', m: 'sf', fc: 'bg' },
    { d: 'M8.5 100h43v30h-43z', m: 'sf', fc: 'acc' },
    { d: 'M15 112h30M15 120h20', m: 's', w: 0.6 },
  ] },
  /* бокал с вином */
  glass: { vb: [60, 120], it: [
    { d: 'M10 6h40c2 22-1 42-14 49-4 2-8 2-12 0C11 48 8 28 10 6z', m: 'sf', fc: 'bg' },
    { d: 'M9.5 24c10 5 31 5 41 0c-1 18-5 28-14 31-4 2-8 2-12 0C14 52 10 42 9.5 24z', m: 'sf', fc: 'acc' },
    { d: 'M30 57v46M15 112c9-8 31-8 30 0c-8 5-22 5-30 0z', m: 'sf', fc: 'bg' },
  ] },
  /* штопор */
  corkscrew: { vb: [100, 100], it: [
    { d: 'M14 6h72a7 7 0 0 1 0 14H14a7 7 0 0 1 0-14z', m: 'sf', fc: 'bg' },
    { d: 'M50 20v10', m: 's' },
    { d: 'M50 30c16 4 16 8 0 12s-16 8 0 12 16 8 0 12-16 8 0 12', m: 's', w: 1.1 },
    { d: 'M50 78v14', m: 's' },
  ] },
  /* фигура с бутылкой и бокалом — линейный рисунок */
  pour: { vb: [120, 160], it: [
    { d: 'M22 158C12 130 24 98 42 80C50 72 58 66 66 66C80 66 90 80 92 100C94 124 86 140 86 158', m: 's', w: 1.2 },
    { d: 'M44 32C48 20 62 18 70 26C76 34 72 48 60 54C50 56 42 44 44 32Z', m: 'sf', fc: 'bg' },
    { d: 'M50 33q5 3 10 0M52 45q6 5 12 0', m: 's', w: 0.8 },
    { d: 'M54 54C54 60 56 63 60 66', m: 's' },
    { d: 'M84 80C94 62 98 46 98 30', m: 's', w: 1.1 },
    { d: 'M68 39.8L78.5 30.6L75.2 26.8L96.2 8.3L106.8 20.3L85.8 38.8L82.5 35.1L72 44.3Z', m: 'sf', fc: 'bg' },
    { d: 'M46 92C36 98 28 106 24 114', m: 's', w: 1.1 },
    { d: 'M4 108h26c0 12-5 20-13 20s-13-8-13-20z', m: 'sf', fc: 'bg' },
    { d: 'M4.5 115c8 4 17 4 25 0c0 8-4 13-12.5 13S4.5 123 4.5 115z', m: 'f', fc: 'acc' },
    { d: 'M17 128v22M8 152h18', m: 's' },
  ] },
  /* горы со снежными гранями */
  mountains: { vb: [200, 100], it: [
    { d: 'M0 100L40 48L58 62L96 6L120 40L140 28L172 66L200 52L200 100Z', m: 'sf', fc: 'bg' },
    { d: 'M96 6L84 42L98 54L92 80M96 6L110 36L104 60', m: 's', w: 0.7 },
    { d: 'M40 48L46 64L36 74M40 48L50 60', m: 's', w: 0.7 },
    { d: 'M140 28L134 46L146 54M172 66L160 56', m: 's', w: 0.7 },
    { d: 'M96 6L88 24L96 20L104 26Z', m: 'sf', fc: 'acc' },
  ] },
  /* дерево бонсай */
  tree: { vb: [100, 120], it: [
    { d: 'M44 120c2-24 4-40 0-60-2-10-8-18-20-28M46 62c6-14 18-24 34-30M48 86c10-10 24-16 42-14M45 74c-8-8-20-12-34-8', m: 's', w: 1.5 },
    { d: circ(22, 28, 14), m: 'sf', fc: 'acc' },
    { d: circ(80, 26, 15), m: 'sf', fc: 'acc' },
    { d: circ(90, 70, 11), m: 'sf', fc: 'acc' },
    { d: circ(10, 64, 10), m: 'sf', fc: 'acc' },
    { d: circ(50, 20, 13), m: 'sf', fc: 'acc' },
  ] },
  /* кемпер */
  camper: { vb: [170, 90], it: [
    { d: 'M6 20h116c16 0 30 12 32 32v16H6z', m: 'sf', fc: 'bg' },
    { d: 'M6 52h148', m: 's', w: 0.8 },
    { d: 'M16 28h30v16H16zM56 28h22v16H56z', m: 'sf', fc: 'acc' },
    { d: 'M92 26h14v34H92z', m: 's' },
    { d: 'M126 28h18l10 18h-28z', m: 'sf', fc: 'acc' },
    { d: 'M26 14h22v6H26zM70 14h22v6H70z', m: 'sf', fc: 'bg' },
    { d: circ(38, 72, 10), m: 'sf', fc: 'ink' },
    { d: circ(122, 72, 10), m: 'sf', fc: 'ink' },
    { d: circ(38, 72, 3.5), m: 'sf', fc: 'bg' },
    { d: circ(122, 72, 3.5), m: 'sf', fc: 'bg' },
  ] },
  /* солнце с лучами */
  sun: { vb: [100, 100], it: [
    { d: circ(50, 50, 20), m: 'sf', fc: 'acc' },
    ...Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, r1 = 30, r2 = i % 2 ? 40 : 47; return { d: `M${50 + Math.cos(a) * r1} ${50 + Math.sin(a) * r1}L${50 + Math.cos(a) * r2} ${50 + Math.sin(a) * r2}`, m: 's' }; }),
  ] },
  /* искра — четырёхлучевая звезда */
  sparkle: { vb: [100, 100], it: [
    { d: 'M50 2C54 34 66 46 98 50C66 54 54 66 50 98C46 66 34 54 2 50C34 46 46 34 50 2Z', m: 'sf', fc: 'acc' },
  ] },
  /* ромашка */
  flower: { vb: [100, 100], it: [
    ...Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, cx = 50 + Math.cos(a) * 27, cy = 50 + Math.sin(a) * 27; return { d: `M${50 + Math.cos(a) * 12} ${50 + Math.sin(a) * 12}C${cx - Math.sin(a) * 14} ${cy + Math.cos(a) * 14} ${50 + Math.cos(a) * 46 - Math.sin(a) * 6} ${50 + Math.sin(a) * 46 + Math.cos(a) * 6} ${50 + Math.cos(a) * 46} ${50 + Math.sin(a) * 46}C${50 + Math.cos(a) * 46 + Math.sin(a) * 6} ${50 + Math.sin(a) * 46 - Math.cos(a) * 6} ${cx + Math.sin(a) * 14} ${cy - Math.cos(a) * 14} ${50 + Math.cos(a) * 12} ${50 + Math.sin(a) * 12}Z`, m: 'sf', fc: 'bg' }; }),
    { d: circ(50, 50, 11), m: 'sf', fc: 'acc' },
  ] },
  /* волна-линия */
  wave: { vb: [120, 24], it: [
    { d: 'M2 12q10-14 20 0t20 0 20 0 20 0 20 0 16 0', m: 's', w: 1.2 },
  ] },
  /* ветка с листьями */
  leaf: { vb: [60, 130], it: [
    { d: 'M30 128C28 96 32 60 30 6', m: 's' },
    { d: 'M30 100C14 98 6 84 8 70c14 0 24 12 22 30z', m: 'sf', fc: 'acc' },
    { d: 'M30 78c16-2 24-16 22-30-14 0-24 12-22 30z', m: 'sf', fc: 'acc' },
    { d: 'M30 54C16 52 10 40 12 28c12 0 20 10 18 26z', m: 'sf', fc: 'acc' },
    { d: 'M30 32c10-2 16-12 14-22-10 0-16 8-14 22z', m: 'sf', fc: 'acc' },
  ] },
  /* месяц */
  moon: { vb: [100, 100], it: [
    { d: 'M62 6A44 44 0 1 0 94 68A36 36 0 0 1 62 6Z', m: 'sf', fc: 'acc' },
  ] },
  /* чашка с паром */
  cup: { vb: [90, 90], it: [
    { d: 'M10 30h52v28c0 14-12 24-26 24S10 72 10 58z', m: 'sf', fc: 'bg' },
    { d: 'M62 36h8c10 0 12 16 0 20h-8', m: 's' },
    { d: 'M26 6c-7 7 7 9 0 18M42 6c-7 7 7 9 0 18', m: 's', w: 0.8 },
    { d: 'M10 36h52', m: 's', w: 0.6 },
  ] },
  /* сердце */
  heart: { vb: [100, 90], it: [
    { d: 'M50 86C8 54 2 24 24 12c14-6 24 2 26 12 2-10 12-18 26-12 22 12 16 42-26 74z', m: 'sf', fc: 'acc' },
  ] },
  /* улыбка-смайл */
  smile: { vb: [100, 100], it: [
    { d: circ(50, 50, 44), m: 'sf', fc: 'acc' },
    { d: 'M36 40v8M64 40v8', m: 's', w: 1.6 },
    { d: 'M30 62c10 12 30 12 40 0', m: 's', w: 1.2 },
  ] },
  /* стикер-взрыв */
  burst: { vb: [100, 100], it: [
    { d: (() => { const n = 18; let s = ''; for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2, r = i % 2 ? 40 : 49; s += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1); } return s + 'Z'; })(), m: 'sf', fc: 'acc' },
  ] },
  /* стрелка */
  arrow: { vb: [100, 40], it: [
    { d: 'M2 20h90M72 4l22 16-22 16', m: 's', w: 1.4 },
  ] },
  /* камера */
  camera: { vb: [100, 80], it: [
    { d: 'M6 22h22l6-12h32l6 12h22v52H6z', m: 'sf', fc: 'bg' },
    { d: circ(50, 46, 18), m: 'sf', fc: 'acc' },
    { d: circ(50, 46, 8), m: 's', w: 0.7 },
    { d: 'M80 30h8', m: 's' },
  ] },
  /* воздушный змей с хвостом */
  kite: { vb: [60, 130], it: [
    { d: 'M30 4L54 34L30 64L6 34Z', m: 'sf', fc: 'acc' },
    { d: 'M30 4V64M6 34H54', m: 's', w: 0.7 },
    { d: 'M30 64c-10 10 10 18 0 28s10 16 0 26', m: 's', w: 0.9 },
    { d: 'M24 78l6-4 6 4-6 4zM24 102l6-4 6 4-6 4z', m: 'sf', fc: 'acc', w: 0.6 },
  ] },
  /* облако */
  cloud: { vb: [120, 60], it: [
    { d: 'M26 54c-14 0-22-8-22-18s8-18 20-18c4-12 14-16 24-16 12 0 20 8 22 16 16-2 28 6 28 18s-8 18-22 18z', m: 'sf', fc: 'bg' },
  ] },
};

const cache = new WeakMap();
const pathOf = (it) => { let p = cache.get(it); if (!p) { p = P(it.d); cache.set(it, p); } return p; };

/* нарисовать рисунок в рамку (x, y, w, h), сохраняя пропорции.
   o: ink, acc, bg — цвета; lw — толщина линии в пикселях холста; rot — поворот; flip — зеркало; alpha */
export function drawVec(ctx, name, x, y, w, h, o = {}) {
  const v = VEC[name]; if (!v) return;
  const s = Math.min(w / v.vb[0], h / v.vb[1]);
  const col = { ink: o.ink || '#111', acc: o.acc || o.ink || '#111', bg: o.bg === undefined ? 'rgba(0,0,0,0)' : o.bg };
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (o.rot) ctx.rotate(o.rot);
  if (o.flip) ctx.scale(-1, 1);
  ctx.scale(s, s); ctx.translate(-v.vb[0] / 2, -v.vb[1] / 2);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const lw = (o.lw || 4) / s;
  v.it.forEach((it) => {
    const p = pathOf(it);
    if (it.m === 'f' || it.m === 'sf') { ctx.fillStyle = col[it.fc || 'bg']; ctx.fill(p); }
    if (it.m === 's' || it.m === 'sf') { ctx.lineWidth = lw * (it.w || 1); ctx.strokeStyle = col[it.c || 'ink']; ctx.stroke(p); }
  });
  ctx.restore();
}

export const VEC_NAMES = Object.keys(VEC);
