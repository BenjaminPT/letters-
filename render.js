/* letters- — движок отрисовки текста на фото (canvas).
   Каждый стиль — функция draw(c). Текст рисуется внутри c.layer(), поэтому его можно
   двигать, масштабировать, поворачивать и превращать в контур. */

import { drawVec } from './vectors.js';

export const RATIOS = {
  '3:4': [3, 4],
  '4:5': [4, 5],
  '1:1': [1, 1],
  '9:16': [9, 16],
  '16:9': [16, 9],
};

/* ---------- реестр шрифтов (Google Fonts, у каждого есть запасная цепочка) ---------- */
const FB = {
  sans: '"Helvetica Neue",Arial,sans-serif',
  blob: '"Rubik","Arial Black",sans-serif',
  hand: '"Caveat","Comic Sans MS",cursive',
  serif: '"Playfair Display",Georgia,"Times New Roman",serif',
  mono: '"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace',
  cond: '"Oswald",Impact,"Arial Narrow",sans-serif',
  slab: '"Bitter",Rockwell,"Roboto Slab",Georgia,serif',
  disp: 'Georgia,"Times New Roman",serif',
  type: '"IBM Plex Mono","Courier New",monospace',
};

export const FONTS = [
  { id: 'inter', label: 'Inter Tight', fam: 'Inter Tight', w: 800, gf: 'Inter+Tight:wght@500;700;800', kind: 'Гротеск', fb: FB.sans },
  { id: 'montserrat', label: 'Montserrat', fam: 'Montserrat', w: 800, gf: 'Montserrat:wght@500;700;800', kind: 'Гротеск', fb: FB.sans },
  { id: 'unbounded', label: 'Unbounded', fam: 'Unbounded', w: 700, gf: 'Unbounded:wght@700', kind: 'Широкий', fb: FB.sans },
  { id: 'rubik', label: 'Rubik Black', fam: 'Rubik', w: 900, gf: 'Rubik:wght@900', kind: 'Жирный', fb: FB.sans },
  { id: 'oswald', label: 'Oswald', fam: 'Oswald', w: 700, gf: 'Oswald:wght@600;700', kind: 'Сжатый', fb: FB.cond },
  { id: 'bebas', label: 'Bebas Neue', fam: 'Bebas Neue', w: 400, gf: 'Bebas+Neue', kind: 'Сжатый', fb: FB.cond },
  { id: 'russo', label: 'Russo One', fam: 'Russo One', w: 400, gf: 'Russo+One', kind: 'Жирный', fb: FB.sans },
  { id: 'playfair', label: 'Playfair', fam: 'Playfair Display', w: 500, gf: 'Playfair+Display:wght@500', kind: 'Дидон', fb: FB.serif },
  { id: 'cormorant', label: 'Cormorant', fam: 'Cormorant', w: 600, gf: 'Cormorant:wght@600', kind: 'Дидон', fb: FB.serif },
  { id: 'yeseva', label: 'Yeseva One', fam: 'Yeseva One', w: 400, gf: 'Yeseva+One', kind: 'Дидон', fb: FB.serif },
  { id: 'plex', label: 'IBM Plex Mono', fam: 'IBM Plex Mono', w: 500, gf: 'IBM+Plex+Mono:wght@400;500', kind: 'Моно', fb: FB.mono },
  { id: 'caveat', label: 'Caveat', fam: 'Caveat', w: 700, gf: 'Caveat:wght@500;700', kind: 'Рукописный', fb: FB.hand },
  { id: 'neucha', label: 'Neucha', fam: 'Neucha', w: 400, gf: 'Neucha', kind: 'Маркер', fb: FB.hand },
  { id: 'amatic', label: 'Amatic SC', fam: 'Amatic SC', w: 700, gf: 'Amatic+SC:wght@700', kind: 'Тонкий маркер', fb: FB.hand },
  { id: 'marck', label: 'Marck Script', fam: 'Marck Script', w: 400, gf: 'Marck+Script', kind: 'Рукописный', fb: FB.hand },
  { id: 'pangolin', label: 'Pangolin', fam: 'Pangolin', w: 400, gf: 'Pangolin', kind: 'Рукописный', fb: FB.hand },
  { id: 'kalam', label: 'Kalam', fam: 'Kalam', w: 700, gf: 'Kalam:wght@700', kind: 'Рукописный', fb: FB.hand },
  { id: 'badscript', label: 'Bad Script', fam: 'Bad Script', w: 400, gf: 'Bad+Script', kind: 'Рукописный', fb: FB.hand },
  { id: 'bubbles', label: 'Rubik Bubbles', fam: 'Rubik Bubbles', w: 400, gf: 'Rubik+Bubbles', kind: 'Пузыри', fb: FB.blob },
  { id: 'puddles', label: 'Rubik Puddles', fam: 'Rubik Puddles', w: 400, gf: 'Rubik+Puddles', kind: 'Лужи', fb: FB.blob },
  { id: 'wetpaint', label: 'Rubik Wet Paint', fam: 'Rubik Wet Paint', w: 400, gf: 'Rubik+Wet+Paint', kind: 'Капли', fb: FB.blob },
  { id: 'dirt', label: 'Rubik Dirt', fam: 'Rubik Dirt', w: 400, gf: 'Rubik+Dirt', kind: 'Грязь', fb: FB.blob },
  { id: 'glitch', label: 'Rubik Glitch', fam: 'Rubik Glitch', w: 400, gf: 'Rubik+Glitch', kind: 'Глитч', fb: FB.blob },
  { id: 'climate', label: 'Climate Crisis', fam: 'Climate Crisis', w: 400, gf: 'Climate+Crisis', kind: 'Тающий', fb: FB.blob },
  /* авторские «шрифты»: жирная основа + искажение каждой буквы (кириллица работает) */
  { id: 'botch', label: 'Botch', fam: 'Rubik', w: 900, gf: 'Rubik:wght@900', kind: 'Авторский · по образцу', fb: FB.blob, glyphs: 'botch', fx: { rot: 0.06, sx: 0.07, sy: 0.08, skew: 0.05, dy: 0.03, dx: 0, grow: 0.05, gap: 0.01 } },
  { id: 'blobs', label: 'Blobs', fam: 'Rubik', w: 900, gf: 'Rubik:wght@900', kind: 'Авторский · по образцу', fb: FB.blob, glyphs: 'blobs', fx: { rot: 0.14, sx: 0.2, sy: 0.18, skew: 0.1, dy: 0.05, dx: 0.02, grow: 0.115, gap: 0 } },
  { id: 'tallcut', label: 'Tall Cut', fam: 'Oswald', w: 700, gf: 'Oswald:wght@700', kind: 'Авторский · по образцу', fb: FB.cond, glyphs: 'tallcut', fx: { rot: 0.05, sx: 0.06, sy: 0.1, skew: 0.12, dy: 0.02, dx: 0, grow: 0.02, gap: 0.02 } },
  { id: 'wonky', label: 'Wonky Cut', fam: 'Rubik', w: 900, gf: 'Rubik:wght@900', kind: 'Авторский · по образцу', fb: FB.blob, glyphs: 'wonky', fx: { rot: 0.2, sx: 0.1, sy: 0.12, skew: 0.26, dy: 0.07, dx: 0.03, grow: 0.075, gap: 0.04 } },
  { id: 'laferme', label: 'La Ferme', fam: 'Rubik', w: 900, gf: 'Rubik:wght@900', kind: 'Авторский · по образцу (A–G, L, M, P–V, 0–6)', fb: FB.blob, glyphs: 'laferme', alias: { O: '0', I: '1', Z: '2' }, fx: { rot: 0.05, sx: 0.06, sy: 0.08, skew: 0.08, dy: 0.02, dx: 0, grow: 0.06, gap: 0.03 } },
  { id: 'scrawl', label: 'Scrawl', fam: 'Neucha', w: 400, gf: 'Neucha', kind: 'Авторский · маркер', fb: FB.hand, fx: { rot: 0.1, sx: 0.1, sy: 0.18, skew: 0.1, dy: 0.08, dx: 0, grow: 0.035, gap: 0.03 } },
  { id: 'bagel', label: 'Bagel Fat One', fam: 'Bagel Fat One', w: 400, gf: 'Bagel+Fat+One', kind: 'Пухлый', fb: FB.blob },
  { id: 'unifraktur', label: 'UnifrakturCook', fam: 'UnifrakturCook', w: 700, gf: 'UnifrakturCook:wght@700', kind: 'Готика', fb: FB.disp },
  { id: 'pirata', label: 'Pirata One', fam: 'Pirata One', w: 400, gf: 'Pirata+One', kind: 'Готика', fb: FB.disp },
  { id: 'bricolage', label: 'Bricolage Grotesque', fam: 'Bricolage Grotesque', w: 800, gf: 'Bricolage+Grotesque:wght@700;800', kind: 'Современный гротеск', fb: FB.sans },
  { id: 'youngserif', label: 'Young Serif', fam: 'Young Serif', w: 400, gf: 'Young+Serif', kind: 'Мягкий серьёзный', fb: FB.serif },
  { id: 'chango', label: 'Chango', fam: 'Chango', w: 400, gf: 'Chango', kind: 'Надутый', fb: FB.blob },
  { id: 'titanone', label: 'Titan One', fam: 'Titan One', w: 400, gf: 'Titan+One', kind: 'Надутый', fb: FB.blob },
  { id: 'pixelify', label: 'Pixelify Sans', fam: 'Pixelify Sans', w: 700, gf: 'Pixelify+Sans:wght@500;700', kind: 'Пиксельный', fb: FB.mono },
  { id: 'domine', label: 'Domine', fam: 'Domine', w: 700, gf: 'Domine:wght@700', kind: 'Брусковый', fb: FB.slab },
  { id: 'rozha', label: 'Rozha One', fam: 'Rozha One', w: 400, gf: 'Rozha+One', kind: 'Жирный дидон', fb: FB.serif },
  { id: 'gasoek', label: 'Gasoek One', fam: 'Gasoek One', w: 400, gf: 'Gasoek+One', kind: 'Тяжёлый плакатный', fb: FB.sans },
  { id: 'familjen', label: 'Familjen Grotesk', fam: 'Familjen Grotesk', w: 700, gf: 'Familjen+Grotesk:wght@600;700', kind: 'Гротеск', fb: FB.sans },
  { id: 'bitter', label: 'Bitter', fam: 'Bitter', w: 800, gf: 'Bitter:wght@700;800', kind: 'Брусковый', fb: FB.slab },
  { id: 'robotoslab', label: 'Roboto Slab', fam: 'Roboto Slab', w: 800, gf: 'Roboto+Slab:wght@700;800', kind: 'Брусковый', fb: FB.slab },
  { id: 'alfa', label: 'Alfa Slab One', fam: 'Alfa Slab One', w: 400, gf: 'Alfa+Slab+One', kind: 'Плакатный брусок', fb: FB.slab },
  { id: 'podkova', label: 'Podkova', fam: 'Podkova', w: 700, gf: 'Podkova:wght@700', kind: 'Брусковый', fb: FB.slab },
  { id: 'zilla', label: 'Zilla Slab', fam: 'Zilla Slab', w: 700, gf: 'Zilla+Slab:wght@600;700', kind: 'Брусковый', fb: FB.slab },
  { id: 'fraunces', label: 'Fraunces', fam: 'Fraunces', w: 700, gf: 'Fraunces:wght@600;800', kind: 'Современный серьёзный', fb: FB.serif },
  { id: 'gloock', label: 'Gloock', fam: 'Gloock', w: 400, gf: 'Gloock', kind: 'Контрастный дисплей', fb: FB.serif },
  { id: 'instrument', label: 'Instrument Serif', fam: 'Instrument Serif', w: 400, gf: 'Instrument+Serif', kind: 'Журнальный', fb: FB.serif },
  { id: 'dmserif', label: 'DM Serif Display', fam: 'DM Serif Display', w: 400, gf: 'DM+Serif+Display', kind: 'Контрастный дисплей', fb: FB.serif },
  { id: 'abril', label: 'Abril Fatface', fam: 'Abril Fatface', w: 400, gf: 'Abril+Fatface', kind: 'Жирный дидон', fb: FB.serif },
  { id: 'bodoni', label: 'Bodoni Moda', fam: 'Bodoni Moda', w: 600, gf: 'Bodoni+Moda:wght@600', kind: 'Дидон', fb: FB.serif },
  { id: 'lora', label: 'Lora', fam: 'Lora', w: 600, gf: 'Lora:wght@500;600', kind: 'Книжный', fb: FB.serif },
  { id: 'spectral', label: 'Spectral', fam: 'Spectral', w: 600, gf: 'Spectral:wght@600', kind: 'Книжный', fb: FB.serif },
  { id: 'oldstd', label: 'Old Standard TT', fam: 'Old Standard TT', w: 700, gf: 'Old+Standard+TT:wght@700', kind: 'Классика', fb: FB.serif },
  { id: 'oranienbaum', label: 'Oranienbaum', fam: 'Oranienbaum', w: 400, gf: 'Oranienbaum', kind: 'Классика', fb: FB.serif },
  { id: 'cinzel', label: 'Cinzel', fam: 'Cinzel', w: 600, gf: 'Cinzel:wght@600', kind: 'Капитель', fb: FB.serif },
  { id: 'spacegrot', label: 'Space Grotesk', fam: 'Space Grotesk', w: 700, gf: 'Space+Grotesk:wght@500;700', kind: 'Гротеск', fb: FB.sans },
  { id: 'syne', label: 'Syne', fam: 'Syne', w: 800, gf: 'Syne:wght@700;800', kind: 'Арт-гротеск', fb: FB.sans },
  { id: 'archivoblack', label: 'Archivo Black', fam: 'Archivo Black', w: 400, gf: 'Archivo+Black', kind: 'Жирный гротеск', fb: FB.sans },
  { id: 'archivo', label: 'Archivo', fam: 'Archivo', w: 800, gf: 'Archivo:wght@600;800', kind: 'Гротеск', fb: FB.sans },
  { id: 'anton', label: 'Anton', fam: 'Anton', w: 400, gf: 'Anton', kind: 'Сжатый плакатный', fb: FB.cond },
  { id: 'bigshoulders', label: 'Big Shoulders', fam: 'Big Shoulders Display', w: 800, gf: 'Big+Shoulders+Display:wght@800', kind: 'Сжатый плакатный', fb: FB.cond },
  { id: 'manrope', label: 'Manrope', fam: 'Manrope', w: 800, gf: 'Manrope:wght@700;800', kind: 'Гротеск', fb: FB.sans },
  { id: 'onest', label: 'Onest', fam: 'Onest', w: 800, gf: 'Onest:wght@600;800', kind: 'Гротеск', fb: FB.sans },
  { id: 'golos', label: 'Golos Text', fam: 'Golos Text', w: 800, gf: 'Golos+Text:wght@600;800', kind: 'Гротеск', fb: FB.sans },
  { id: 'geologica', label: 'Geologica', fam: 'Geologica', w: 700, gf: 'Geologica:wght@700', kind: 'Гротеск', fb: FB.sans },
  { id: 'jost', label: 'Jost', fam: 'Jost', w: 600, gf: 'Jost:wght@600', kind: 'Геометрия', fb: FB.sans },
  { id: 'tektur', label: 'Tektur', fam: 'Tektur', w: 700, gf: 'Tektur:wght@700', kind: 'Техно', fb: FB.sans },
  { id: 'rubikmono', label: 'Rubik Mono One', fam: 'Rubik Mono One', w: 400, gf: 'Rubik+Mono+One', kind: 'Широкий жирный', fb: FB.sans },
  { id: 'dela', label: 'Dela Gothic One', fam: 'Dela Gothic One', w: 400, gf: 'Dela+Gothic+One', kind: 'Широкий жирный', fb: FB.sans },
  { id: 'bungee', label: 'Bungee', fam: 'Bungee', w: 400, gf: 'Bungee', kind: 'Вывеска', fb: FB.sans },
  { id: 'monoton', label: 'Monoton', fam: 'Monoton', w: 400, gf: 'Monoton', kind: 'Неон-линия', fb: FB.sans },
  { id: 'shrikhand', label: 'Shrikhand', fam: 'Shrikhand', w: 400, gf: 'Shrikhand', kind: 'Ретро-курсив', fb: FB.disp },
  { id: 'lobster', label: 'Lobster', fam: 'Lobster', w: 400, gf: 'Lobster', kind: 'Ретро-скрипт', fb: FB.hand },
  { id: 'pacifico', label: 'Pacifico', fam: 'Pacifico', w: 400, gf: 'Pacifico', kind: 'Ретро-скрипт', fb: FB.hand },
  { id: 'permanent', label: 'Permanent Marker', fam: 'Permanent Marker', w: 400, gf: 'Permanent+Marker', kind: 'Маркер', fb: FB.hand },
  { id: 'caveatbrush', label: 'Caveat Brush', fam: 'Caveat Brush', w: 400, gf: 'Caveat+Brush', kind: 'Кисть', fb: FB.hand },
  { id: 'rye', label: 'Rye', fam: 'Rye', w: 400, gf: 'Rye', kind: 'Вестерн', fb: FB.disp },
  { id: 'imfell', label: 'IM Fell English', fam: 'IM Fell English', w: 400, gf: 'IM+Fell+English', kind: 'Старая печать', fb: FB.serif },
  { id: 'elite', label: 'Special Elite', fam: 'Special Elite', w: 400, gf: 'Special+Elite', kind: 'Печатная машинка', fb: FB.type },
  { id: 'spacemono', label: 'Space Mono', fam: 'Space Mono', w: 700, gf: 'Space+Mono:wght@400;700', kind: 'Моно', fb: FB.mono },
  { id: 'jetbrains', label: 'JetBrains Mono', fam: 'JetBrains Mono', w: 700, gf: 'JetBrains+Mono:wght@500;700', kind: 'Моно', fb: FB.mono },
  { id: 'dmmono', label: 'DM Mono', fam: 'DM Mono', w: 500, gf: 'DM+Mono:wght@400;500', kind: 'Моно', fb: FB.mono },
  { id: 'sharetech', label: 'Share Tech Mono', fam: 'Share Tech Mono', w: 400, gf: 'Share+Tech+Mono', kind: 'Моно, техно', fb: FB.mono },
  { id: 'vt323', label: 'VT323', fam: 'VT323', w: 400, gf: 'VT323', kind: 'Пиксельный терминал', fb: FB.mono },
  { id: 'pixel', label: 'Press Start 2P', fam: 'Press Start 2P', w: 400, gf: 'Press+Start+2P', kind: 'Пиксельный', fb: FB.mono },
];
const FMAP = Object.fromEntries(FONTS.map((f) => [f.id, f]));

/* шрифты подключаются по требованию: стартовая загрузка не растёт, сколько бы их ни было */
const linked = new Set();
export function linkFont(id) {
  const f = FMAP[id];
  if (!f || linked.has(id) || typeof document === 'undefined') return;
  linked.add(id);
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f.gf}&display=swap`;
  document.head.append(l);
}

export function fontCss(id, s, w) {
  const f = FMAP[id] || FMAP.inter;
  return `${w ?? f.w} ${s}px "${f.fam}",${f.fb}`;
}

/* вспомогательные шрифты для мелких подписей */
const F = {
  grot: (s, w = 800) => `${w} ${s}px "Inter Tight","Helvetica Neue",Arial,sans-serif`,
  serif: (s, it = false) => `${it ? 'italic ' : ''}500 ${s}px "Playfair Display",Georgia,serif`,
  hand: (s, w = 700) => `${w} ${s}px "Caveat","Comic Sans MS",cursive`,
  mono: (s, w = 400) => `${w} ${s}px "IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace`,
};

/* ---------- векторные глифы (трассировка образцов) ---------- */
const GL = new Map();            // id шрифта → { glyphs: { символ: { a, path } } }
const glPending = new Map();
const CYR = { А: 'A', В: 'B', С: 'C', Е: 'E', Ё: 'E', Н: 'H', К: 'K', М: 'M', О: 'O', Р: 'P', Т: 'T', Х: 'X', У: 'Y', І: 'I', Ј: 'J', Ѕ: 'S', а: 'a', в: 'b', с: 'c', е: 'e', ё: 'e', н: 'h', к: 'k', м: 'm', о: 'o', р: 'p', т: 't', х: 'x', у: 'y', і: 'i', ј: 'j', ѕ: 's' };
export function loadGlyphs(id) {
  const f = FMAP[id];
  if (!f || !f.glyphs || GL.has(id)) return Promise.resolve();
  if (glPending.has(id)) return glPending.get(id);
  const pr = fetch(new URL('glyphs/' + f.glyphs + '.json', import.meta.url)).then((r) => r.json()).then((j) => {
    const glyphs = {};
    for (const [ch, g] of Object.entries(j.glyphs)) {
      const path = new Path2D();
      for (const q of g.p) {
        for (let i = 0; i < q.length; i += 2) (i ? path.lineTo(q[i], q[i + 1]) : path.moveTo(q[0], q[1]));
        path.closePath();
      }
      glyphs[ch] = { a: g.a, path };
    }
    GL.set(id, { glyphs });
  }).catch(() => { glPending.delete(id); });
  glPending.set(id, pr);
  return pr;
}
const specFor = (id) => { const f = FMAP[id]; return f ? { fx: f.fx || null, gl: f.glyphs ? GL.get(id) || null : null, alias: f.alias || null } : { fx: null, gl: null, alias: null }; };
function glyphFor(spec, ch) {
  const G = spec.gl.glyphs;
  const m = CYR[ch];
  const tries = [ch, m, ch.toUpperCase(), ch.toLowerCase(), m && m.toUpperCase(), m && m.toLowerCase()];
  for (const t of tries) if (t && G[t]) return G[t];
  const al = spec.alias && spec.alias[(m || ch).toUpperCase()];
  return al && G[al] ? G[al] : null;
}

const fontMemo = new Map();
export function ensureFonts(text = '', ids = null) {
  const key = (ids || []).join(',') + '|' + [...new Set((text || '').slice(0, 200))].sort().join('');
  if (fontMemo.has(key)) return fontMemo.get(key);
  const p = ensureFontsRaw(text, ids); fontMemo.set(key, p); return p;
}
async function ensureFontsRaw(text = '', ids = null) {
  (ids || []).forEach((id) => { linkFont(id); loadGlyphs(id); });
  await Promise.all((ids || []).map((id) => glPending.get(id)).filter(Boolean));
  if (!document.fonts || !document.fonts.load) return;
  const sample = (text + ' AaЯя0123').slice(0, 200);
  const list = (ids || ['inter', 'montserrat', 'unbounded', 'rubik', 'oswald', 'playfair', 'caveat', 'neucha', 'plex', 'amatic', 'bubbles', 'puddles', 'wetpaint'])
    .map((id) => FMAP[id]).filter(Boolean)
    .map((f) => `${f.w} 40px "${f.fam}"`)
    .concat(['700 40px "Inter Tight"', '500 40px "Playfair Display"', 'italic 500 40px "Playfair Display"', '700 40px "Caveat"', '400 40px "IBM Plex Mono"']);
  const all = Promise.all([...new Set(list)].map((f) => document.fonts.load(f, sample).catch(() => null)));
  await Promise.race([all, new Promise((res) => setTimeout(res, 2500))]);
}

/* поддерживает ли загруженный шрифт кириллицу: true / false / null (ещё не загружен) */
const cyrCache = {};
export function hasCyrillic(id) {
  if (id in cyrCache) return cyrCache[id];
  const f = FMAP[id]; if (!f) return null;
  const x = mk(10, 10).getContext('2d');
  const m = (t, fb) => { x.font = `${f.w} 100px "${f.fam}",${fb}`; return x.measureText(t).width; };
  const latinSame = Math.abs(m('AaBbWw', 'serif') - m('AaBbWw', 'monospace')) < 0.5;
  if (!latinSame) return null;
  const ok = Math.abs(m('Жфыя', 'serif') - m('Жфыя', 'monospace')) < 0.5;
  cyrCache[id] = ok;
  return ok;
}

/* ---------- утилиты ---------- */
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function hexToRgb(hex) {
  let h = String(hex || '#000').replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgbToHex = (r, g, b) => '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
export function mixHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
function contrastOf(fs) {
  if (typeof fs !== 'string') return '#000';
  let rgb;
  if (fs.startsWith('#')) rgb = hexToRgb(fs);
  else { const m = fs.match(/[\d.]+/g); rgb = m ? m.slice(0, 3).map(Number) : [0, 0, 0]; }
  const l = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
  return l > 150 ? '#111111' : '#ffffff';
}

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
  ctx.drawImage(img, (iw - sw) * fx, (ih - sh) * fy, sw, sh, x, y, w, h);
}

let KEEP_ORIG = false;                       // «оригинальный цвет фото»: стили не тонируют и не затемняют фото
export const isDark = (hex) => { const h = (hex || '#000').replace('#', ''); const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0'); const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16); return 0.299 * r + 0.587 * g + 0.114 * b < 140; };
function grade(ctx, x, y, w, h, o = {}) {
  if (KEEP_ORIG) return;
  const { gray = 0, contrast = 1, bright = 0, tint = null } = o;
  x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y));
  w = Math.round(w); h = Math.round(h);
  if (w <= 0 || h <= 0) return;
  const id = ctx.getImageData(x, y, w, h);
  const d = id.data;
  /* таблицы соответствия по каналам вместо вычислений на каждый пиксель */
  const T = [0, 1, 2].map((c) => { const t = new Uint8ClampedArray(256), m = tint ? tint[c] / 255 : 1; for (let v = 0; v < 256; v++) t[v] = (v * m - 128) * contrast + 128 + bright; return t; });
  const [TR, TG, TB] = T;
  if (gray === 0) {
    for (let i = 0; i < d.length; i += 4) { d[i] = TR[d[i]]; d[i + 1] = TG[d[i + 1]]; d[i + 2] = TB[d[i + 2]]; }
  } else {
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2], l = 0.299 * r + 0.587 * g + 0.114 * b;
      d[i] = TR[(r + (l - r) * gray) | 0]; d[i + 1] = TG[(g + (l - g) * gray) | 0]; d[i + 2] = TB[(b + (l - b) * gray) | 0];
    }
  }
  ctx.putImageData(id, x, y);
}

let noiseTile = null;
function grain(ctx, W, H, alpha = 0.08) {
  if (!noiseTile) {
    noiseTile = mk(256, 256);
    const nx = noiseTile.getContext('2d');
    const id = nx.createImageData(256, 256);
    const r = mulberry32(99);
    for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    nx.putImageData(id, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(noiseTile, 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function fitSize(ctx, fontFn, text, maxW, maxS, minS = 6) {
  ctx.font = fontFn(maxS);
  const w = ctx.measureText(text).width;
  return w <= maxW ? maxS : Math.max(minS, (maxS * maxW) / w);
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
      if (ctx.measureText(t).width <= maxW) line = t; else { out.push(line); line = words[i]; }
    }
    out.push(line);
  }
  return out.length ? out : [''];
}
function widest(ctx, font, lines) { ctx.font = font; return Math.max(...lines.map((l) => ctx.measureText(l).width)); }

function layoutBlock(ctx, fontFn, text, maxW, maxS, minS, maxLines) {
  let s = maxS, lines = [text];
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

function posFrac(c, def, map = { top: 0.2, mid: 0.5, bot: 0.8 }) { return c.pos && map[c.pos] != null ? map[c.pos] : def; }
const oneLine = (t) => t.replace(/\s*\n\s*/g, ' ');

/* текст: контур, «авторские» шрифты, отдельные слова.
   Подменяем fillText на контекстах, которые рисуют текст. o = c.txo (см. render). */
const wordKey = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const fontPx = (ctx) => parseFloat((/([\d.]+)px/.exec(ctx.font) || [0, 40])[1]);


/* режим «только текст»: всё, кроме надписей, на основном холсте не рисуется — на выходе прозрачный фон */
const GATED = ['fill', 'stroke', 'fillRect', 'strokeRect', 'putImageData'];
let gateOn = false;
function installGate() {
  if (gateOn) return; gateOn = true;
  const P = CanvasRenderingContext2D.prototype;
  ['fillText', 'strokeText'].forEach((n) => { const o = P[n]; P[n] = function (...a) { this.__ok = (this.__ok || 0) + 1; try { return o.apply(this, a); } finally { this.__ok--; } }; });
}
function setGate(ctx, on) {
  GATED.forEach((n) => { delete ctx[n]; });
  ctx.__ok = 0;
  if (!on) return;
  installGate();
  const P = Object.getPrototypeOf(ctx);
  GATED.forEach((n) => { ctx[n] = function (...a) { if (this.__ok > 0) return P[n].apply(this, a); }; });
}
function installPaint(ctx, mode, lw, o) {
  const hasWords = !!(o && o.hasWords), fx = o && o.spec && (o.spec.fx || o.spec.gl), rec = !!(o && o.hits);
  if (mode === 'fill' && !hasWords && !fx && !rec) return () => {};
  const proto = Object.getPrototypeOf(ctx);
  const base = proto.fillText, baseStroke = proto.strokeText;

  const paint = (t, x, y) => {
    if (mode === 'fill') { base.call(ctx, t, x, y); return; }
    const fs = ctx.fillStyle;
    ctx.save(); ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    if (mode === 'both') {
      ctx.strokeStyle = contrastOf(fs); ctx.lineWidth = lw * 2; baseStroke.call(ctx, t, x, y);
      ctx.restore(); base.call(ctx, t, x, y);
    } else {
      ctx.strokeStyle = fs; ctx.lineWidth = lw; baseStroke.call(ctx, t, x, y);
      ctx.restore();
    }
  };

  const startX = (x, w, al) => (al === 'center' ? x - w / 2 : al === 'right' || al === 'end' ? x - w : x);

  /* авторский шрифт: векторные глифы с образца или искажённые буквы базового шрифта */
  const fxPaint = (t, x, y, spec = o && o.spec) => {
    const fxp = spec && spec.fx, gl = spec && spec.gl;
    if (!fxp && !gl) { paint(t, x, y); return; }
    const s = fontPx(ctx), al = ctx.textAlign, rn = o.rng, capH = s * 0.72;
    const fx = fxp || { rot: 0, sx: 0, sy: 0, skew: 0, dy: 0, dx: 0, grow: 0, gap: 0 };
    const pad = (fx.grow + fx.gap) * s;
    const items = [...t].map((ch) => {
      const g = gl && ch.trim() ? glyphFor(spec, ch) : null;
      if (g) return { ch, g, w: g.a * capH + capH * 0.03 };
      return { ch, w: ctx.measureText(ch).width + (ch.trim() ? pad : ctx.measureText(ch).width * 0) };
    });
    const total = items.reduce((a, b2) => a + b2.w, 0) - (items.length && !items[items.length - 1].g ? pad : 0);
    const natural = ctx.measureText(t).width;
    const hasG = items.some((i) => i.g);
    const k = total > natural ? natural / total : 1;           // втискиваем в ширину, которую посчитала раскладка
    const bl = ctx.textBaseline;
    const baseY = bl === 'middle' ? y + capH / 2 : bl === 'top' || bl === 'hanging' ? y + capH + s * 0.08 : y;   // для глифов
    const off = bl === 'middle' ? 0 : s * 0.32;
    ctx.save();
    ctx.translate(startX(x, hasG ? Math.min(total, natural) : natural, al), 0);
    ctx.scale(k, hasG ? k : 1);
    const yScale = hasG ? 1 / k : 1;
    ctx.textAlign = 'left';
    let cx = 0;
    items.forEach((it) => {
      if (it.ch.trim() === '') { cx += it.w || capH * 0.32; return; }
      if (it.g) {
        const sc = capH;
        ctx.save();
        ctx.translate(cx + capH * 0.015, baseY * yScale);
        ctx.scale(sc, -sc);
        ctx.lineJoin = 'round';
        const lwp = lw / (sc * k);
        if (mode === 'fill') ctx.fill(it.g.path, 'evenodd');
        else {
          if (mode === 'both') { ctx.save(); ctx.strokeStyle = contrastOf(ctx.fillStyle); ctx.lineWidth = lwp * 2; ctx.stroke(it.g.path); ctx.restore(); ctx.fill(it.g.path, 'evenodd'); }
          else { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = lwp; ctx.stroke(it.g.path); }
        }
        ctx.restore();
        cx += it.w; return;
      }
      const w0 = it.w - pad;
      const j = () => (rn() - 0.5) * 2;
      const rot = j() * fx.rot, sx = 1 + j() * fx.sx, sy = 1 + j() * fx.sy, sk = j() * fx.skew;
      const dx = j() * fx.dx * s, dy = j() * fx.dy * s;
      ctx.save();
      ctx.translate(cx + w0 / 2 + dx, (y - off) * yScale + dy);
      ctx.rotate(rot); ctx.transform(sx, 0, sk, sy, 0, 0);
      if (fx.grow && mode === 'fill') {
        ctx.save(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = fx.grow * s; ctx.lineJoin = 'round';
        baseStroke.call(ctx, it.ch, -w0 / 2, off); ctx.restore();
      }
      paint(it.ch, -w0 / 2, off);
      ctx.restore();
      cx += it.w;
    });
    ctx.restore();
    ctx.textAlign = al;
  };

  const record = (key, text, left, w, y, s) => {
    const bl = ctx.textBaseline;
    const top = bl === 'middle' ? y - s * 0.55 : bl === 'top' ? y : y - s * 0.85;
    let m = ctx.getTransform();
    if (ctx !== o.main) m = o.layerM.multiply(m);
    const pts = [[left, top], [left + w, top], [left, top + s * 1.1], [left + w, top + s * 1.1]].map(([px, py]) => m.transformPoint(new DOMPoint(px, py)));
    o.hits.push({ key, text, x0: Math.min(...pts.map((q) => q.x)), x1: Math.max(...pts.map((q) => q.x)), y0: Math.min(...pts.map((q) => q.y)), y1: Math.max(...pts.map((q) => q.y)) });
  };

  const wordPaint = (t, x, y) => {
    if (typeof t !== 'string' || (!hasWords && !rec)) { fxPaint(t, x, y); return; }
    const parts = t.split(/(\s+)/);
    const keys = parts.map((p) => (p.trim() ? wordKey(p) : ''));
    const touched = keys.some((k) => k && o.keys.has(k));
    if (!touched) { fxPaint(t, x, y); return; }
    const al = ctx.textAlign, s = fontPx(ctx), font0 = ctx.font, fill0 = ctx.fillStyle;
    const ov = parts.map((p, i) => (keys[i] && o.words[keys[i]]) || null);
    const anyOv = ov.some(Boolean);
    /* ширины сегментов с учётом своих шрифтов и размеров */
    const seg = parts.map((p, i) => {
      const w = ov[i];
      const size = s * (w && w.k ? w.k : 1);
      const font = w && w.font ? fontCss(w.font, size) : font0.replace(/([\d.]+)px/, size + 'px');
      ctx.font = font;
      return { p, font, size, w: ctx.measureText(p).width, w0: w };
    });
    ctx.font = font0;
    const total = seg.reduce((a, g) => a + g.w, 0);
    let cx = anyOv ? startX(x, total, al) : startX(x, ctx.measureText(t).width, al);
    if (!anyOv) {
      /* только запись рамок слов, рисуем строку как есть */
      let acc = 0;
      parts.forEach((p, i) => {
        const wd = ctx.measureText(p).width;
        if (keys[i] && o.keys.has(keys[i]) && rec) record(keys[i], p, cx + acc, wd, y, s);
        acc += wd;
      });
      fxPaint(t, x, y); return;
    }
    ctx.textAlign = 'left';
    seg.forEach((g, i) => {
      if (g.p.trim() === '') { cx += g.w; return; }
      ctx.font = g.font;
      if (g.w0 && g.w0.color) ctx.fillStyle = g.w0.color;
      const yy = y + (g.w0 && g.w0.dy ? g.w0.dy * s : 0);
      const ox = g.w0 && g.w0.ox ? g.w0.ox * o.W : 0, oy = g.w0 && g.w0.oy ? g.w0.oy * o.H : 0;
      ctx.save();
      if (ox || oy) ctx.translate(ox, oy);
      if (g.w0 && g.w0.rot) { const mx = cx + g.w / 2; ctx.translate(mx, yy); ctx.rotate(g.w0.rot); ctx.translate(-mx, -yy); }
      if (rec && keys[i] && o.keys.has(keys[i])) record(keys[i], g.p, cx, g.w, yy, g.size);
      if (!(g.w0 && g.w0.hide)) fxPaint(g.p, cx, yy, g.w0 && g.w0.font ? specFor(g.w0.font) : undefined);
      ctx.restore();
      ctx.fillStyle = fill0;
      cx += g.w;
    });
    ctx.font = font0; ctx.textAlign = al; ctx.fillStyle = fill0;
  };

  ctx.fillText = function (t, x, y) { ctx.__ok = (ctx.__ok || 0) + 1; try { wordPaint(t, x, y); } finally { ctx.__ok--; } };
  return () => { delete ctx.fillText; };
}

/* «чернильное» размытие краёв: размываем маску и режем порогом → пятна и капли */
function inkCanvas(W, H, draw, { blur = 4, thr = 0.5, color = '#000' } = {}) {
  let cur = mk(W, H);
  draw(cur.getContext('2d'));
  const f = Math.max(2, Math.round(blur));
  for (let pass = 0; pass < 2; pass++) {
    const s = mk(W / f, H / f);
    const sx = s.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(cur, 0, 0, s.width, s.height);
    const b = mk(W, H);
    const bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(s, 0, 0, W, H);
    cur = b;
  }
  const x = cur.getContext('2d', { willReadFrequently: true });
  const id = x.getImageData(0, 0, W, H), d = id.data;
  const [r, g, b] = hexToRgb(color);
  for (let i = 0; i < d.length; i += 4) {
    const t = clamp((d[i + 3] / 255 - (thr - 0.06)) / 0.12, 0, 1);
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = t * 255;
  }
  x.putImageData(id, 0, 0);
  return cur;
}

/* волнистое «плавление»: сдвиг полос по синусоиде */
function warp(src, W, H, ax, ay, fx, fy, ph) {
  const tmp = mk(W, H), t = tmp.getContext('2d');
  for (let y = 0; y < H; y += 2) t.drawImage(src, 0, y, W, 2, Math.sin(y * fx + ph) * ax, y, W, 2);
  const out = mk(W, H), o = out.getContext('2d');
  for (let x = 0; x < W; x += 2) o.drawImage(tmp, x, 0, 2, H, x, Math.sin(x * fy + ph * 1.3) * ay, 2, H);
  return out;
}

function backdrop(c) {
  const { ctx, W, H, pal, photo } = c;
  if (pal.flat) { ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.1); }
  else coverRect(ctx, photo, 0, 0, W, H);
}


/* ---------- заготовки для декоративных надписей ---------- */
const NAMES = ['Sunny Suljic', 'Lucas Hedges', 'Na-Kel Smith', 'Olan Prenatt', 'Gio Galicia', 'Ryder McLaughlin', 'Alexa Demie', 'Katherine Waterston', 'Svetlana Petrova', 'Igor Borisov', 'Alina Sedykh', 'Morag Keil', 'Karen Kilimnik', 'Georgie Nettell', 'Sam Pulitzer', 'Emily Sundblad', 'Frances Stark', 'Mila Voss', 'Theo Marchetti', 'Nora Haldane', 'Eli Brandt'];
const PLACES = ['Krasnodar · 14 Sedina St.', 'Detroit, MI · 560 Custer St.', 'New York, NY · 198 Lafayette Street', 'Zürich · Limmatstrasse 270', 'Berlin · Torstraße 12', 'Minsk · ул. Зыбицкая 8', 'Tbilisi · Rustaveli 21'];
const LOREM = 'them projection impossible conviction rejoiced you mirth game ability raptures then men eat assurance sake celebrated fact savings companions hand received denote recommend natural any seven bachelor ten forth since thought differed offices feebly good remainder increasing'.split(' ');
const pick = (r, a) => a[Math.floor(r() * a.length)];
const lorem = (r, n) => { const t = Array.from({ length: n }, () => pick(r, LOREM)).join(' '); return t[0].toUpperCase() + t.slice(1) + '.'; };
function fakeDate(r) { const m = 1 + Math.floor(r() * 12), d = 1 + Math.floor(r() * 24), p = (v) => String(v).padStart(2, '0'); return `${d}.${p(m)} – ${d + 3 + Math.floor(r() * 9)}.${p(m)}`; }
const subParts = (s) => (s || '').split(/[\n,;·|]+/).map((t) => t.trim()).filter(Boolean);

/* ---------- бумага: карта высот (мятость), сгибы, глянец, изгиб ---------- */
const texCache = new Map();
const hash2 = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return (h >>> 0) / 4294967295; };
const sm = (t) => t * t * (3 - 2 * t);
function vnoise(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = sm(x - ix), fy = sm(y - iy);
  const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
/* мятая бумага: складчатый рельеф (ridged fBm с искажением) освещается сбоку, получается карта светотени 0..255 */
function crumpleTex(w, h, seed) {
  const key = w + 'x' + h + ':' + seed;
  if (texCache.has(key)) return texCache.get(key);
  const H = new Float32Array(w * h), asp = w / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = (x / w) * 3.2 * asp, ny = (y / h) * 3.2;
    const wx = vnoise(nx * 1.7 + 11, ny * 1.7, seed) - 0.5, wy = vnoise(nx * 1.7, ny * 1.7 + 29, seed + 3) - 0.5;
    let amp = 1, f = 1, v = 0, tot = 0;
    for (let o = 0; o < 5; o++) {
      const n = vnoise((nx + wx * 1.4) * f, (ny + wy * 1.4) * f, seed + o * 17);
      const ridge = 1 - Math.abs(2 * n - 1);
      v += ridge * ridge * amp; tot += amp; amp *= 0.52; f *= 2.05;
    }
    H[y * w + x] = v / tot;
  }
  const cv = mk(w, h), x2 = cv.getContext('2d'), img = x2.createImageData(w, h), d = img.data;
  const lx = -0.62, ly = -0.78, k = 9.0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, xl = H[y * w + Math.max(0, x - 1)], xr = H[y * w + Math.min(w - 1, x + 1)];
    const yu = H[Math.max(0, y - 1) * w + x], yd = H[Math.min(h - 1, y + 1) * w + x];
    const gx = (xr - xl) * 0.5, gy = (yd - yu) * 0.5;
    const s = 128 + (-(gx * lx + gy * ly) * k * 255) * 0.9 - (H[i] - 0.45) * 38;
    const g = s < 0 ? 0 : s > 255 ? 255 : s;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = g; d[i * 4 + 3] = 255;
  }
  x2.putImageData(img, 0, 0);
  texCache.set(key, cv); if (texCache.size > 10) texCache.delete(texCache.keys().next().value);
  return cv;
}
/* волокна бумаги: мелкий шум, не зависящий от размера кадра */
function fibreTex(seed) {
  const key = 'f' + seed; if (texCache.has(key)) return texCache.get(key);
  const n = 256, cv = mk(n, n), x = cv.getContext('2d'), img = x.createImageData(n, n), d = img.data, r = mulberry32(seed * 53 + 1);
  for (let i = 0; i < n * n; i++) { const v = 128 + (r() - 0.5) * 70 + (vnoise((i % n) / 5, Math.floor(i / n) / 40, seed) - 0.5) * 40; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  x.putImageData(img, 0, 0); texCache.set(key, cv); return cv;
}
/* level: 1 складки, 2 мятая, 3 глянец с изгибом; amt 0..1 — сила эффекта; area — [x,y,w,h] */
function paperFx(ctx, W, H, level, seed, area, amt = 0.7) {
  if (!level || amt <= 0) return;
  const [ax, ay, aw, ah] = area || [0, 0, W, H], u = W / 1080;
  ctx.save(); ctx.beginPath(); ctx.rect(ax, ay, aw, ah); ctx.clip();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const q = Math.min(1, 360 / Math.max(aw, ah)), tw = Math.max(48, Math.round(aw * q)), th = Math.max(48, Math.round(ah * q));
  if (level === 2) {
    const tex = crumpleTex(tw, th, seed);
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = Math.min(1, amt * 0.95); ctx.drawImage(tex, ax, ay, aw, ah);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = amt * 0.18; ctx.drawImage(tex, ax, ay, aw, ah);
  } else if (level === 3) {
    const tex = crumpleTex(Math.max(32, Math.round(tw / 2)), Math.max(32, Math.round(th / 2)), seed + 5);
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = amt * 0.22; ctx.drawImage(tex, ax, ay, aw, ah);
  }
  /* волокна */
  const ft = fibreTex(seed), pat = ctx.createPattern(ft, 'repeat');
  if (pat) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.12 + amt * 0.16; ctx.fillStyle = pat; ctx.save(); ctx.scale(Math.max(1, u * 1.4), Math.max(1, u * 1.4)); ctx.fillRect(ax / Math.max(1, u * 1.4), ay / Math.max(1, u * 1.4), aw / Math.max(1, u * 1.4), ah / Math.max(1, u * 1.4)); ctx.restore(); }
  /* сгибы: узкая тёмная складка с мягкими светлыми краями */
  const r = mulberry32(seed * 31 + 5);
  const band = (horizontal, pos, str, wob) => {
    const span = 30 * u, steps = 28, len = horizontal ? aw : ah;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * len, b = ((i + 1) / steps) * len + 1, off = Math.sin(i * 0.9 + wob) * 2.2 * u;
      const p = pos + off;
      const g = horizontal ? ctx.createLinearGradient(0, p - span, 0, p + span) : ctx.createLinearGradient(p - span, 0, p + span, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.40, `rgba(255,255,255,${0.14 * str})`); g.addColorStop(0.485, `rgba(0,0,0,${0.12 * str})`);
      g.addColorStop(0.5, `rgba(0,0,0,${0.34 * str})`); g.addColorStop(0.515, `rgba(255,255,255,${0.22 * str})`); g.addColorStop(0.62, `rgba(255,255,255,${0.06 * str})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      if (horizontal) ctx.fillRect(ax + a, p - span, b - a, span * 2); else ctx.fillRect(p - span, ay + a, span * 2, b - a);
    }
  };
  const fs = amt * 1.15;
  if (level === 1) { band(false, ax + aw * (0.48 + r() * 0.04), fs, r() * 6); band(true, ay + ah * 0.333, fs * 0.9, r() * 6); band(true, ay + ah * 0.667, fs * 0.9, r() * 6); }
  else if (level === 2) { if (r() > 0.35) band(false, ax + aw * (0.4 + r() * 0.2), fs * 0.55, r() * 6); if (r() > 0.5) band(true, ay + ah * (0.35 + r() * 0.3), fs * 0.5, r() * 6); }
  else { band(false, ax + aw * (0.49 + r() * 0.02), fs * 0.9, r() * 6); band(true, ay + ah * 0.5, fs * 0.7, r() * 6); }
  /* выгиб листа: затемнение к краям */
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1;
  const vg = ctx.createRadialGradient(ax + aw / 2, ay + ah / 2, Math.min(aw, ah) * 0.38, ax + aw / 2, ay + ah / 2, Math.hypot(aw, ah) * 0.6);
  const e = Math.round(255 - (level === 3 ? 105 : 70) * amt);
  vg.addColorStop(0, 'rgba(255,255,255,1)'); vg.addColorStop(1, `rgb(${e},${e},${e})`);
  ctx.fillStyle = vg; ctx.fillRect(ax, ay, aw, ah);
  if (level === 3) {
    ctx.globalCompositeOperation = 'soft-light';
    const sg = ctx.createLinearGradient(ax, ay, ax + aw, ay + ah);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.3, `rgba(255,255,255,${0.75 * amt})`); sg.addColorStop(0.46, 'rgba(255,255,255,0)'); sg.addColorStop(0.78, `rgba(0,0,0,${0.45 * amt})`); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(ax, ay, aw, ah);
  }
  ctx.restore();
}
/* маленький образец поверхности для кнопок выбора */
export function drawPaperSwatch(cv, level, amt = 0.8) {
  const w = cv.width, h = cv.height, x = cv.getContext('2d');
  x.fillStyle = '#ebe8e0'; x.fillRect(0, 0, w, h);
  paperFx(x, w * 12, h * 12, level, 7, [0, 0, w, h], amt);
  x.strokeStyle = 'rgba(0,0,0,.18)'; x.strokeRect(0.5, 0.5, w - 1, h - 1);
}
/* отдельный листок: тень, бумага, мятость, подвёрнутый уголок и скотч */
function sheet(ctx, x, y, w, h, o = {}) {
  const u = (o.u || 1), seed = o.seed || 1, paper = o.paper || '#eeebe3', rot = o.rot || 0;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,.42)'; ctx.shadowBlur = 22 * u; ctx.shadowOffsetX = 5 * u; ctx.shadowOffsetY = 9 * u;
  ctx.fillStyle = paper; ctx.fillRect(0, 0, w, h); ctx.shadowColor = 'transparent';
  paperFx(ctx, Math.max(w, 1), Math.max(h, 1), o.level == null ? 2 : o.level, seed, [0, 0, w, h]);
  if (o.draw) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); o.draw(ctx, w, h); ctx.restore(); }
  /* подвёрнутый нижний правый угол */
  const c = Math.min(w, h) * 0.07;
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.moveTo(w, h - c); ctx.lineTo(w - c, h); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(w - c, h - c, w, h); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(210,205,195,.9)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w, h - c); ctx.lineTo(w - c, h); ctx.lineTo(w - c, h - c); ctx.closePath(); ctx.fill();
  if (o.tape) { ctx.fillStyle = 'rgba(232,222,176,.7)'; ctx.save(); ctx.translate(w / 2, 0); ctx.rotate(-0.06); ctx.fillRect(-w * 0.12, -14 * u, w * 0.24, 28 * u); ctx.restore(); }
  ctx.restore();
}

/* ---------- стили ---------- */

/* трекинг (межбуквенный интервал) в пикселях; где браузер не умеет — просто пропускается */
const trk = (ctx, px) => { if ('letterSpacing' in ctx) ctx.letterSpacing = px.toFixed(2) + 'px'; };

/* порядок слоёв «буквы ↔ рисунок»: front — буквы поверх, behind — буквы под рисунком,
   mix — буквы поверх, но по диагонали рисунок снова заходит на них */
function depthStack(c, box, art, txt) {
  const { ctx } = c, m = c.depth || 'front';
  if (m === 'behind') { txt(); art(true); return; }
  art(false); txt();
  if (m === 'mix') {
    ctx.save(); ctx.beginPath(); ctx.moveTo(box[0] + box[2], box[1]); ctx.lineTo(box[0] + box[2], box[1] + box[3]); ctx.lineTo(box[0], box[1] + box[3]); ctx.closePath(); ctx.clip();
    art(true); ctx.restore();
  }
}

/* рваный прямоугольник — край бумаги */
function tornPath(dr, x, y, w, h, j) {
  const p = new Path2D(), step = Math.max(8, Math.min(w, h) / 16), pts = [];
  for (let t = 0; t < w; t += step) pts.push([x + t, y + (dr() - 0.5) * j]);
  for (let t = 0; t < h; t += step) pts.push([x + w + (dr() - 0.5) * j, y + t]);
  for (let t = w; t > 0; t -= step) pts.push([x + t, y + h + (dr() - 0.5) * j]);
  for (let t = h; t > 0; t -= step) pts.push([x + (dr() - 0.5) * j, y + t]);
  pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); return p;
}

export const STYLES = [
  /* 1 */
  {
    id: 'header', name: 'Blue Header', note: 'Крупный заголовок над фото', font: 'inter',
    positions: ['top', 'bot'],
    pals: [{ bg: '#f3efe6', fg: '#0b3fd6' }, { bg: '#0b3fd6', fg: '#ffffff' }, { bg: '#ece3d2', fg: '#e0412b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      const m = 48 * u;
      const text = c.text.toUpperCase();
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), text, W - 2 * m, 190 * u, 36 * u, 3);
      let size = L.size, lh = size * 0.95, th = L.lines.length * lh;
      const cap = H * 0.36;
      if (th > cap) { const k = cap / th; size *= k; lh *= k; th = cap; }
      const footer = c.sub ? 84 * u : 0, gap = 28 * u;
      let textTop, photoTop, photoBot;
      if (c.pos === 'bot') { photoTop = m; photoBot = H - m - footer - th - gap; textTop = photoBot + gap; }
      else { textTop = m; photoTop = m + th + gap; photoBot = H - m - footer; }
      ctx.save();
      rr(ctx, m, photoTop, W - 2 * m, photoBot - photoTop, 6 * u); ctx.clip();
      coverRect(ctx, photo, m, photoTop, W - 2 * m, photoBot - photoTop);
      ctx.restore();
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.font = c.fm(size, 800);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        L.lines.forEach((ln, i) => ctx.fillText(ln, m, textTop + lh * (i + 0.5)));
        if (c.sub) {
          ctx.font = F.grot(28 * u, 700);
          ctx.fillText(c.sub.toUpperCase(), m, photoBot + footer / 2 + 6 * u);
        }
      });
    },
  },

  /* 2 */
  {
    id: 'stack', name: 'Sourdough Stack', note: 'Повтор слова + фото в центре', font: 'inter',
    positions: ['top', 'mid', 'bot'],
    pals: [{ bg: '#0b3fd6', fg: '#ffffff' }, { bg: '#f3efe6', fg: '#0b3fd6' }, { bg: '#121212', fg: '#f3efe6' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      const text = oneLine(c.text).toUpperCase();
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const m = 36 * u;
      const size = fitSize(ctx, (s) => c.fm(s, 800), text, W - 2 * m, 200 * u, 20 * u);
      const rh = size * 0.94, n = Math.ceil(H / rh) + 2, y0 = (H - n * rh) / 2;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.font = c.fm(size, 800);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        for (let i = 0; i < n; i++) ctx.fillText(text, m, y0 + rh * (i + 0.5));
      });
      const pw = W * 0.66, ph = H * 0.5;
      const fy = posFrac(c, 0.5, { top: 0.34, mid: 0.5, bot: 0.66 });
      const px = (W - pw) / 2, py = fy * H - ph / 2;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 40 * u; ctx.shadowOffsetY = 12 * u;
      rr(ctx, px, py, pw, ph, 22 * u); ctx.fillStyle = '#000'; ctx.fill();
      ctx.restore();
      ctx.save(); rr(ctx, px, py, pw, ph, 22 * u); ctx.clip(); coverRect(ctx, photo, px, py, pw, ph); ctx.restore();
      if (c.sub) {
        ctx.font = F.grot(26 * u, 700);
        const bw = ctx.measureText(c.sub.toUpperCase()).width + 36 * u, bh = 46 * u;
        rr(ctx, px + 20 * u, py + ph - bh - 20 * u, bw, bh, bh / 2);
        ctx.fillStyle = pal.fg; ctx.fill();
        c.layer(() => {
          ctx.fillStyle = pal.bg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = F.grot(26 * u, 700);
          ctx.fillText(c.sub.toUpperCase(), px + 38 * u, py + ph - bh / 2 - 20 * u + 2 * u);
        });
      }
    },
  },

  /* 3 */
  {
    id: 'label', name: 'Sticker Labels', note: 'Слова на плашках поверх фото', font: 'inter',
    positions: ['top', 'mid', 'bot'],
    pals: [{ bg: '#ffffff', fg: '#0b3fd6' }, { bg: '#0b3fd6', fg: '#ffffff' }, { bg: '#ffe14a', fg: '#111111' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.06, bright: -8 });
      const text = c.text.toUpperCase();
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), text, W * 0.74, 104 * u, 28 * u, 4);
      const size = L.size, bh = size * 1.22, gap = size * 0.12;
      const total = L.lines.length * bh + (L.lines.length - 1) * gap;
      const subH = c.sub ? 76 * u : 0;
      let cy = posFrac(c, 0.5) * H - (total + subH) / 2;
      cy = clamp(cy, 48 * u, H - 48 * u - total - subH);
      c.layer(() => {
        L.lines.forEach((ln, i) => {
          ctx.font = c.fm(size, 800);
          const bw = ctx.measureText(ln).width + 2 * size * 0.32;
          const by = cy + i * (bh + gap), rot = (rng() - 0.5) * 0.07;
          ctx.save();
          ctx.translate(W / 2, by + bh / 2); ctx.rotate(rot);
          rr(ctx, -bw / 2, -bh / 2, bw, bh, size * 0.2); ctx.fillStyle = pal.bg; ctx.fill();
          ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(ln, 0, size * 0.03);
          ctx.restore();
        });
        if (c.sub) {
          ctx.font = F.grot(30 * u, 700);
          const bw = ctx.measureText(c.sub.toUpperCase()).width + 40 * u, bh2 = 52 * u, by = cy + total + 22 * u;
          rr(ctx, (W - bw) / 2, by, bw, bh2, bh2 / 2); ctx.fillStyle = pal.fg; ctx.fill();
          ctx.fillStyle = pal.bg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(c.sub.toUpperCase(), W / 2, by + bh2 / 2 + 2 * u);
        }
      });
    },
  },

  /* 4 */
  {
    id: 'maldita', name: 'Marker ×3', note: 'Рукописный маркер на металлическом фоне', font: 'neucha',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff', mode: 'steel' }, { fg: '#ffffff', mode: 'blue' }, { fg: '#f6efe0', mode: 'raw' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      if (pal.mode === 'steel') grade(ctx, 0, 0, W, H, { gray: 0.85, contrast: 1.18, bright: -38 });
      else if (pal.mode === 'blue') grade(ctx, 0, 0, W, H, { gray: 1, contrast: 1.1, bright: 30, tint: [70, 100, 255] });
      else grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -22 });
      const text = oneLine(c.text).toUpperCase();
      const reps = c.seed % 2 === 0 ? 3 : 1;
      const m = 54 * u, step = 34 * u;
      const size = fitSize(ctx, (s) => c.fm(s), text, W - 2 * m - (reps - 1) * step - 20 * u, 230 * u, 24 * u);
      const rowH = size * 1.02, block = reps * rowH, subH = c.sub ? 120 * u : 0;
      const top = c.pos === 'mid' ? (H - block) / 2 : c.pos === 'bot' ? H - m - block - subH : m;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.strokeStyle = pal.fg;
        ctx.font = c.fm(size); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        for (let i = 0; i < reps; i++) {
          ctx.save();
          ctx.translate(m + i * step + (rng() - 0.5) * 10 * u, top + rowH * (i + 0.5));
          ctx.rotate(-0.07);
          ctx.fillText(text, 0, 0);
          ctx.restore();
        }
        if (c.sub) {
          const s2 = fitSize(ctx, (s) => F.grot(s, 800), c.sub.toUpperCase(), W * 0.5, 76 * u, 20 * u);
          ctx.font = F.grot(s2, 800); ctx.fillStyle = pal.fg;
          ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
          ctx.fillText(c.sub.toUpperCase(), W - m, H - m);
        }
      });
    },
  },

  /* 5 */
  {
    id: 'mono', name: 'Mono Caption', note: 'Тихая моно-подпись в центре', font: 'plex',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff' }, { fg: '#f4ead0' }, { fg: '#e4ff5c' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.04, bright: -28 });
      const size = 30 * u, colW = W * 0.46;
      const lines = wrapWords(ctx, c.fm(size, 400), c.text.toUpperCase(), colW);
      const subLines = c.sub ? wrapWords(ctx, F.mono(size * 0.8), c.sub.toUpperCase(), colW) : [];
      const lh = size * 1.55;
      const block = lines.length * lh + (subLines.length ? lh * 0.8 + subLines.length * lh * 0.85 : 0);
      const cy = posFrac(c, 0.5, { top: 0.22, mid: 0.5, bot: 0.78 }) * H - block / 2;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10 * u;
        ctx.font = c.fm(size, 400);
        lines.forEach((ln, i) => drawSpaced(ctx, ln, W / 2, cy + lh * (i + 0.5), size * 0.08, 'center'));
        if (subLines.length) {
          ctx.globalAlpha = 0.72; ctx.font = F.mono(size * 0.8);
          const y0 = cy + lines.length * lh + lh * 0.8;
          subLines.forEach((ln, i) => drawSpaced(ctx, ln, W / 2, y0 + lh * 0.85 * (i + 0.5), size * 0.06, 'center'));
        }
      });
    },
  },

  /* 6 */
  {
    id: 'ring', name: 'Ring Text', note: 'Текст по кругу над предметом', font: 'inter',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff' }, { fg: '#111111' }, { fg: '#f6d93b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -15 });
      const text = oneLine(c.text).toUpperCase();
      const R = Math.min(W, H * 0.8) * 0.27;
      const cx = W / 2, cy = posFrac(c, 0.46, { top: 0.3, mid: 0.5, bot: 0.7 }) * H;
      const rot = rng() * Math.PI * 2;
      function ringText(unit, r, size0, a0, fontFn) {
        ctx.font = fontFn(size0);
        const ws = [...unit].map((ch) => ctx.measureText(ch).width);
        const uw = ws.reduce((a, b) => a + b, 0), circ = 2 * Math.PI * r;
        const reps = Math.max(1, Math.round(circ / uw));
        const size = size0 * (circ / (reps * uw));
        ctx.font = fontFn(size);
        const chars = [...unit.repeat(reps)], w2 = chars.map((ch) => ctx.measureText(ch).width);
        let a = a0;
        chars.forEach((ch, i) => {
          const half = w2[i] / 2 / r; a += half;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
          ctx.fillText(ch, 0, -r); ctx.restore();
          a += half;
        });
      }
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 8 * u;
        ringText(text + '   ', R, R * 0.3, rot, (s) => c.fm(s, 800));
        if (c.sub) ringText(c.sub.toUpperCase() + '   ', R * 0.6, R * 0.17, -rot, (s) => F.mono(s, 500));
      });
    },
  },

  /* 7 */
  {
    id: 'sincerity', paper: 1, name: 'Sincerity', note: 'Журнальный постер, высокий дидон', font: 'playfair',
    positions: [],
    pals: [
      { bg: '#eceeed', fg: '#0c0c0c', line: 'rgba(255,255,255,.85)' },
      { bg: '#0d0d0d', fg: '#f2efe8', line: 'rgba(255,255,255,.7)' },
      { bg: '#efe6d6', fg: '#8c1c13', line: 'rgba(255,255,255,.85)' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const m = 36 * u, ph = { x: m, y: m, w: W - 2 * m, h: H * 0.66 };
      ctx.save();
      rr(ctx, ph.x, ph.y, ph.w, ph.h, 46 * u); ctx.clip();
      coverRect(ctx, photo, ph.x, ph.y, ph.w, ph.h);
      grade(ctx, ph.x, ph.y, ph.w, ph.h, { gray: 0.25, contrast: 1.1, bright: -14 });
      ctx.restore();
      ctx.strokeStyle = pal.line || '#fff'; ctx.lineWidth = Math.max(1.5, 2 * u);
      rr(ctx, ph.x + 44 * u, ph.y + 44 * u, ph.w - 88 * u, ph.h - 88 * u, 38 * u); ctx.stroke();
      const cx = ph.x + ph.w / 2, cy = ph.y + ph.h * 0.44;
      const rays = rng() > 0.5 ? 4 : 3, L = W * 0.16, th = 22 * u;
      ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#ffffff';
      for (let k = 0; k < rays; k++) { ctx.save(); ctx.rotate((Math.PI / rays) * k + Math.PI / 2); ctx.fillRect(-L, -th / 2, 2 * L, th); ctx.restore(); }
      ctx.restore();
      const my = ph.y + ph.h + 40 * u;
      const text = oneLine(c.text).toUpperCase();
      const y0 = my + 40 * u, avail = H - m - y0;
      const L2 = layoutBlock(ctx, (s) => c.fm(s), text, W - 2 * m, 420 * u, 30 * u, 2);
      const n = L2.lines.length, sy = clamp((avail / n) / (L2.size * 0.78), 1, 1.9);
      c.layer(() => {
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (c.sub) {
          const s2 = fitSize(ctx, (s) => F.serif(s, true), c.sub, ph.w - 200 * u, 44 * u, 16 * u);
          ctx.font = F.serif(s2, true); ctx.fillText(c.sub, cx, cy + L + 70 * u);
        }
        ctx.fillStyle = pal.fg; ctx.font = F.grot(18 * u, 700);
        drawSpaced(ctx, 'LETTERS-', m, my, 3 * u, 'left');
        drawSpaced(ctx, '(0' + (10 + (c.seed * 7) % 89) + ')', W - m, my, 3 * u, 'right');
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        L2.lines.forEach((ln, i) => {
          ctx.save();
          ctx.translate(W / 2, y0 + (i + 1) * (avail / n) - (avail / n) * 0.08);
          ctx.scale(1, sy); ctx.font = c.fm(L2.size);
          ctx.fillText(ln, 0, 0); ctx.restore();
        });
      });
    },
  },

  /* 8 */
  {
    id: 'peak', name: 'Peak', note: 'Гигантские сжатые буквы + градиент', font: 'oswald',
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
      const lines = words.length <= 3 ? words : layoutBlock(ctx, (s) => c.fm(s), text, W * 0.94, 400 * u, 40 * u, 3).lines;
      const size = Math.min(...lines.map((l) => fitSize(ctx, (s) => c.fm(s), l, W * 0.94, 900 * u, 20 * u)));
      ctx.font = c.fm(size);
      const capH = ctx.measureText('H').actualBoundingBoxAscent || size * 0.7;
      const target = clamp(H * 0.5, H * 0.2, H * 0.85), gap = size * 0.06;
      const sy = clamp((target / lines.length - gap) / capH, 1, 2.6);
      const block = lines.length * capH * sy + (lines.length - 1) * gap;
      const top = c.pos === 'mid' ? (H - block) / 2 : c.pos === 'bot' ? H - H * 0.05 - block - (c.sub ? 40 * u : 0) : H * 0.04;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        lines.forEach((ln, i) => {
          ctx.save(); ctx.translate(W / 2, top + (i + 1) * capH * sy + i * gap);
          ctx.scale(1, sy); ctx.font = c.fm(size); ctx.fillText(ln, 0, 0); ctx.restore();
        });
        ctx.fillStyle = '#ffffff'; ctx.font = F.grot(17 * u, 700);
        const by = H - 30 * u;
        if (c.sub) drawSpaced(ctx, c.sub.toUpperCase(), 34 * u, by, 1.5 * u, 'left');
        drawSpaced(ctx, 'NO. ' + (100 + c.seed * 7), W - 34 * u, by, 1.5 * u, 'right');
      });
    },
  },

  /* 9 */
  {
    id: 'halftone', name: 'Halftone Marker', note: 'Растровое фото, обведённое слово', font: 'inter',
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
      const sc = mk(sw, sh), sx = sc.getContext('2d', { willReadFrequently: true });
      coverRect(sx, photo, 0, 0, sw, sh, 0.5, 0.4);
      const data = sx.getImageData(0, 0, sw, sh).data;
      const g = Math.max(5, W / 78), ang = (Math.PI / 4) * (c.seed % 2 ? 1 : -1) * 0.6;
      const cosA = Math.cos(ang), sinA = Math.sin(ang), diag = Math.hypot(W, H);
      const inkRgb = pal.ink || '#0b0b0b';
      ctx.fillStyle = inkRgb; ctx.beginPath();
      for (let a = -diag / 2; a < diag / 2; a += g) {
        for (let b = -diag / 2; b < diag / 2; b += g) {
          const x = W / 2 + a * cosA - b * sinA, y = H / 2 + a * sinA + b * cosA;
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const ix = Math.min(sw - 1, Math.floor((x / W) * sw)), iy = Math.min(sh - 1, Math.floor((y / H) * sh));
          const i = (iy * sw + ix) * 4;
          let l = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          l = clamp((l - 0.5) * 1.6 + 0.5, 0, 1);
          const r = g * 0.72 * Math.sqrt(pal.inv ? l : 1 - l);
          if (r > 0.45) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
        }
      }
      ctx.fill();
      const m = 56 * u, text = c.text.toUpperCase(), words = text.split(/\s+/).filter(Boolean);
      const lines = words.length <= 4 ? words : layoutBlock(ctx, (s) => c.fm(s, 800), text, W * 0.9, 200 * u, 40 * u, 4).lines;
      const n = lines.length;
      let size = Math.min(...lines.map((l) => fitSize(ctx, (s) => c.fm(s, 800), l, W - 2 * m, 230 * u, 20 * u)));
      size = Math.min(size, (H * 0.8) / (n * 1.1));
      const startRight = rng() > 0.5 ? 1 : 0;
      const ys = lines.map((_, i) => (n === 1 ? 0.5 : 0.2 + (0.6 * i) / (n - 1)) * H);
      let longest = 0; lines.forEach((l, i) => { if (l.length > lines[longest].length) longest = i; });
      c.layer(() => {
        ctx.font = c.fm(size, 800); ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle';
        let ellipse = null;
        lines.forEach((ln, i) => {
          const right = (i + startRight) % 2 === 1;
          ctx.textAlign = right ? 'right' : 'left';
          ctx.fillText(ln, right ? W - m : m, ys[i]);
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
          ctx.save(); ctx.translate(m, Math.min(H * 0.85, ys[0] + size * 0.75)); ctx.rotate(-0.04);
          notes.forEach((t, i) => ctx.fillText('— ' + t, 0, i * 54 * u));
          ctx.restore();
        }
      });
    },
  },

  /* 10 */
  {
    id: 'masthead', paper: 1, name: 'Masthead', note: 'Название журнала + заголовок внизу', font: 'montserrat',
    positions: ['top', 'bot'],
    pals: [{ fg: '#d7e83a' }, { fg: '#ffffff' }, { fg: '#ff6a4d' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      const m = 44 * u, top = c.pos !== 'bot';
      if (c.sub) {
        const g = ctx.createLinearGradient(0, H, 0, H * 0.7);
        g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, H * 0.7, W, H * 0.3);
      }
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), oneLine(c.text).toUpperCase(), W - 2 * m, 270 * u, 40 * u, 2);
      const lh = L.size * 0.95, block = L.lines.length * lh;
      const y0 = top ? m : H - m - block - (c.sub ? 120 * u : 40 * u);
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.font = c.fm(L.size, 800);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        L.lines.forEach((ln, i) => ctx.fillText(ln, m, y0 + lh * (i + 0.5)));
        ctx.fillStyle = '#ffffff'; ctx.font = F.grot(17 * u, 500); ctx.textBaseline = 'alphabetic';
        const meta = 'ISSUE ' + (10 + (c.seed * 3) % 80) + ' / A/W 2026';
        drawSpaced(ctx, meta, m, top ? y0 + block + 30 * u : H - m + 6 * u, 1.5 * u, 'left');
        if (c.sub) {
          const s2 = fitSize(ctx, (s) => F.grot(s, 500), c.sub.toUpperCase(), W - 2 * m, 76 * u, 18 * u);
          ctx.font = F.grot(s2, 500); ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left';
          ctx.fillText(c.sub.toUpperCase(), m, H - m - (top ? 0 : 36 * u));
        }
      });
    },
  },

  /* 11 */
  {
    id: 'scribble', name: 'Scribble Giant', note: 'Огромные рукописные буквы', font: 'caveat',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#f2c230' }, { fg: '#ffffff' }, { fg: '#ff4a2b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { gray: 1, contrast: 1.12, bright: 8 });
      const m = 48 * u, raw = oneLine(c.text).toUpperCase(), chars = [...raw.replace(/\s+/g, '')];
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.strokeStyle = pal.fg; ctx.lineJoin = 'round';
        if (chars.length > 8) {
          const L = layoutBlock(ctx, (s) => c.fm(s), raw, W - 2 * m, 340 * u, 50 * u, 3);
          const lh = L.size * 0.95, th = L.lines.length * lh;
          const y0 = c.pos === 'top' ? m : c.pos === 'bot' ? H - m - th : (H - th) / 2;
          ctx.font = c.fm(L.size); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          L.lines.forEach((ln, i) => ctx.fillText(ln, m, y0 + lh * (i + 0.5)));
        } else {
          let S = H * 0.36;
          const n = chars.length, avail = W * 0.88;
          const widths = (s) => { ctx.font = c.fm(s); return chars.map((ch) => ctx.measureText(ch).width); };
          let ws = widths(S), sum = ws.reduce((a, b) => a + b, 0);
          S *= Math.min(1, avail / (sum + S * 0.1 * Math.max(0, n - 1)));
          ws = widths(S); sum = ws.reduce((a, b) => a + b, 0);
          const gap = n > 1 ? clamp((avail - sum) / (n - 1), 0, S * 0.45) : 0;
          let x = (W - (sum + gap * (n - 1))) / 2;
          const base = posFrac(c, 0.7, { top: 0.55, mid: 0.7, bot: 0.92 }) * H;
          ctx.font = c.fm(S); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
          chars.forEach((ch, i) => {
            const y = Math.min(H - 24 * u, base + (rng() - 0.5) * H * 0.12 + (i % 2 ? 1 : -1) * H * 0.03);
            ctx.fillText(ch, x, y); x += ws[i] + gap;
          });
        }
        if (c.sub) {
          ctx.fillStyle = '#ffffff'; ctx.font = F.mono(22 * u);
          const lines = wrapWords(ctx, F.mono(22 * u), c.sub.toUpperCase(), W * 0.3);
          ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
          lines.forEach((ln, i) => ctx.fillText(ln, W - m, m + 22 * u + i * 30 * u));
        }
      });
    },
  },

  /* 12 */
  {
    id: 'wide', name: 'Wide Center', note: 'Широкий гротеск по центру кадра', font: 'unbounded',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff' }, { fg: '#0d0d0d' }, { fg: '#f2ead7' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: isDark(pal.fg) ? 12 : -14 });
      const L = layoutBlock(ctx, (s) => c.fm(s), c.text.toUpperCase(), W * 0.72, 120 * u, 24 * u, 3);
      const lh = L.size * 1.18, subH = c.sub ? 70 * u : 0, total = L.lines.length * lh + subH;
      const y0 = clamp(posFrac(c, 0.5) * H - total / 2, 60 * u, H - 60 * u - total);
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.font = c.fm(L.size);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, y0 + lh * (i + 0.5)));
        if (c.sub) {
          ctx.font = F.grot(26 * u, 600); ctx.globalAlpha = 0.92;
          ctx.fillText(c.sub.toUpperCase(), W / 2, y0 + L.lines.length * lh + 36 * u);
        }
      });
    },
  },

  /* 13. Ink Blob — пузырчатые чернильные буквы (Botch / Froast) */
  {
    id: 'inkblob', name: 'Ink Blob', note: 'Пузырчатые буквы с чернильным краем', font: 'bubbles',
    positions: ['top', 'mid', 'bot'], flatOk: true,
    pals: [
      { bg: '#efeadc', fg: '#1d1c1a', flat: true },
      { fg: '#ffffff' },
      { bg: '#1c3bd8', fg: '#f3efe6', flat: true },
    ],
    draw(c) {
      const { ctx, W, H, u, pal } = c;
      backdrop(c);
      if (!pal.flat) grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -18 });
      const m = 50 * u;
      const L = layoutBlock(ctx, (s) => c.fm(s), oneLine(c.text), W - 2 * m, 420 * u, 50 * u, 3);
      const lh = L.size * 1.05, th = L.lines.length * lh;
      const y0 = clamp(posFrac(c, 0.5) * H - th / 2, m, H - m - th);
      const ink = inkCanvas(W, H, (x) => {
        const un = installPaint(x, c.mode, c.lw, c.txo);
        x.fillStyle = '#000'; x.font = c.fm(L.size); x.textAlign = 'center'; x.textBaseline = 'middle';
        L.lines.forEach((ln, i) => x.fillText(ln, W / 2, y0 + lh * (i + 0.5)));
        un();
      }, { blur: Math.max(3, L.size / 22), thr: 0.42, color: pal.fg });
      c.layer(() => {
        ctx.drawImage(ink, 0, 0);
        if (c.sub) {
          ctx.fillStyle = pal.flat && pal.bg === '#efeadc' && pal.fg === '#1d1c1a' ? '#2a52e0' : pal.fg;
          ctx.font = F.mono(22 * u, 500); ctx.textBaseline = 'alphabetic';
          const lines = wrapWords(ctx, F.mono(22 * u, 500), c.sub.toUpperCase(), W * 0.4);
          lines.forEach((ln, i) => drawSpaced(ctx, ln, m, H - m - (lines.length - 1 - i) * 30 * u, 1.5 * u, 'left'));
        }
      });
    },
  },

  /* 14. Drip — капающие чернила на цветном фоне (Sriracha) */
  {
    id: 'drip', name: 'Drip Ink', note: 'Капающие чернила на цветном фоне', font: 'wetpaint',
    positions: ['top', 'mid', 'bot'], flatOk: true,
    pals: [
      { bg: '#ff3b4a', fg: '#161412', flat: true },
      { bg: '#f2ea4e', fg: '#161412', flat: true },
      { bg: '#1d3cff', fg: '#f2efe8', flat: true },
      { fg: '#ffffff' },
    ],
    draw(c) {
      const { ctx, W, H, u, pal, rng } = c;
      backdrop(c);
      if (!pal.flat) grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -22 });
      const m = 60 * u, text = oneLine(c.text);
      const size = fitSize(ctx, (s) => c.fm(s), text, W - 2 * m, 380 * u, 40 * u);
      ctx.font = c.fm(size);
      const tw = ctx.measureText(text).width, capH = size * 0.7, sy = 1.35;
      const cy = posFrac(c, 0.48, { top: 0.28, mid: 0.48, bot: 0.72 }) * H;
      const drops = Array.from({ length: 5 }, (_, i) => ({ x: W / 2 - tw / 2 + tw * (0.12 + 0.76 * (i + rng() * 0.6) / 5), len: (40 + rng() * 120) * u, w: (14 + rng() * 14) * u }));
      const ink = inkCanvas(W, H, (x) => {
        const un = installPaint(x, c.mode, c.lw, c.txo);
        x.save(); x.translate(W / 2, cy); x.scale(1, sy);
        x.fillStyle = '#000'; x.font = c.fm(size); x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(text, 0, 0); x.restore(); un();
        if (c.mode !== 'stroke' && !c.hidden) {
          x.fillStyle = '#000';
          drops.forEach((d) => {
            const top = cy + capH * sy * 0.36;
            rr(x, d.x - d.w / 2, top, d.w, d.len, d.w / 2); x.fill();
            x.beginPath(); x.arc(d.x, top + d.len, d.w * 0.7, 0, Math.PI * 2); x.fill();
          });
        }
      }, { blur: Math.max(3, size / 40), thr: 0.45, color: pal.fg });
      c.layer(() => {
        ctx.drawImage(ink, 0, 0);
        if (c.sub) {
          ctx.fillStyle = pal.fg; ctx.font = F.grot(44 * u, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(c.sub.toUpperCase(), W / 2, Math.min(H - 70 * u, cy + capH * sy * 0.5 + 190 * u));
        }
      });
    },
  },

  /* 15. Flow — слово повторяется и «плывёт» (FLOW) */
  {
    id: 'flow', name: 'Flow ×3', note: 'Повтор слова, волна и чернила', font: 'puddles',
    positions: [], flatOk: true,
    pals: [
      { bg: '#f2ea4e', fg: '#23211f', flat: true },
      { bg: '#ff5a36', fg: '#141414', flat: true },
      { bg: '#cfe8ff', fg: '#1a2bff', flat: true },
      { fg: '#ffffff' },
    ],
    draw(c) {
      const { ctx, W, H, u, pal, rng } = c;
      backdrop(c);
      if (!pal.flat) grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -25 });
      const reps = 3, m = 56 * u, text = oneLine(c.text);
      const size = fitSize(ctx, (s) => c.fm(s), text, W - 2 * m, 420 * u, 40 * u);
      const rowH = (H - 2 * m) / reps, sy = clamp(rowH / (size * 0.8), 1, 2.4);
      const raw = mk(W, H), rx = raw.getContext('2d');
      const un = installPaint(rx, c.mode, c.lw, c.txo);
      rx.fillStyle = '#000'; rx.font = c.fm(size); rx.textAlign = 'center'; rx.textBaseline = 'middle';
      for (let i = 0; i < reps; i++) { rx.save(); rx.translate(W / 2, m + rowH * (i + 0.5)); rx.scale(1, sy); rx.fillText(text, 0, 0); rx.restore(); }
      un();
      const wv = warp(raw, W, H, 16 * u, 10 * u, 0.012 / u, 0.01 / u, rng() * 6);
      const ink = inkCanvas(W, H, (x) => x.drawImage(wv, 0, 0), { blur: Math.max(3, size / 30), thr: 0.45, color: pal.fg });
      c.layer(() => { ctx.drawImage(ink, 0, 0); });
    },
  },

  /* 16. Cut Paper — грубые буквы-вырезки с подписью-буквой сверху (La Ferme) */
  {
    id: 'cutpaper', name: 'Cut Paper', note: 'Буквы-вырезки с подписями', font: 'rubik',
    positions: [], flatOk: true,
    pals: [
      { bg: '#f1eeea', fg: '#0c0c0c', flat: true },
      { bg: '#e8421e', fg: '#f1eeea', flat: true },
      { fg: '#ffffff' },
    ],
    draw(c) {
      const { ctx, W, H, u, pal, rng } = c;
      backdrop(c);
      if (!pal.flat) grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -25 });
      const m = 48 * u, chars = [...oneLine(c.text).toUpperCase()];
      const perRow = Math.min(chars.length, chars.length > 12 ? Math.ceil(chars.length / 3) : chars.length > 6 ? Math.ceil(chars.length / 2) : chars.length);
      const rows = []; for (let i = 0; i < chars.length; i += perRow) rows.push(chars.slice(i, i + perRow));
      const cellW = (W - 2 * m) / perRow, rowH = Math.min(cellW * 1.5, (H - 2 * m) / rows.length);
      const size = Math.min(cellW * 1.0, rowH * 0.78);
      const total = rows.length * rowH, y0 = (H - total) / 2;
      c.layer(() => {
        rows.forEach((row, ri) => {
          const x0 = (W - row.length * cellW) / 2;
          row.forEach((ch, ci) => {
            if (ch === ' ') return;
            const cx = x0 + cellW * (ci + 0.5), cy = y0 + rowH * (ri + 0.62);
            ctx.save();
            ctx.translate(cx, cy); ctx.rotate((rng() - 0.5) * 0.18);
            const k = 0.9 + rng() * 0.25;
            ctx.fillStyle = pal.fg; ctx.font = c.fm(size * k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(ch, 0, 0);
            ctx.restore();
            ctx.save();
            ctx.font = F.serif(Math.max(12, 22 * u)); ctx.fillStyle = pal.fg; ctx.globalAlpha = 0.65;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(ch, cx, y0 + rowH * ri + rowH * 0.06);
            ctx.restore();
          });
        });
        if (c.sub) {
          ctx.fillStyle = pal.fg; ctx.font = F.mono(24 * u); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
          drawSpaced(ctx, c.sub.toUpperCase(), W / 2, H - m, 2 * u, 'center');
        }
      });
    },
  },

  /* 17. Doodle List — рукописный список (города) */
  {
    id: 'doodle', name: 'Doodle List', note: 'Тонкий маркер, строки списком', font: 'amatic',
    positions: ['top', 'mid', 'bot'], flatOk: true,
    pals: [
      { bg: '#fbfaf7', fg: '#0d0d0d', flat: true },
      { bg: '#f1e6d0', fg: '#2b1a10', flat: true },
      { fg: '#ffffff' },
    ],
    draw(c) {
      const { ctx, W, H, u, pal, rng } = c;
      backdrop(c);
      if (!pal.flat) grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -28 });
      const m = 64 * u;
      const raw = c.text.replace(/[,;]+/g, '\n');
      const L = layoutBlock(ctx, (s) => c.fm(s), raw.toUpperCase(), W - 2 * m, 150 * u, 28 * u, 14);
      const lh = L.size * 1.12, th = L.lines.length * lh;
      const y0 = clamp(posFrac(c, 0.5) * H - th / 2, m, Math.max(m, H - m - th));
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        L.lines.forEach((ln, i) => {
          let x = m + (rng() - 0.5) * 26 * u;
          [...ln].forEach((ch) => {
            const k = 0.88 + rng() * 0.26;
            ctx.font = c.fm(L.size * k);
            ctx.fillText(ch, x, y0 + lh * (i + 0.5) + (rng() - 0.5) * L.size * 0.1);
            x += ctx.measureText(ch).width + L.size * 0.03;
          });
        });
        if (c.sub) {
          ctx.font = F.mono(24 * u); ctx.textBaseline = 'alphabetic';
          drawSpaced(ctx, c.sub.toUpperCase(), m, H - m, 2 * u, 'left');
        }
      });
    },
  },

  /* 18. Wobble — белые блочные буквы-«кубики» с поворотами */
  {
    id: 'wobble', name: 'Block Wobble', note: 'Толстые буквы-кубики вразнобой', font: 'rubik',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff' }, { fg: '#111111' }, { fg: '#e4ff5c' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.04, bright: isDark(pal.fg) ? 10 : -10 });
      const chars = [...oneLine(c.text).toUpperCase()].filter((ch) => ch !== ' ');
      const n = Math.max(1, chars.length), m = 50 * u;
      const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * (W - 2 * m)) / (H * 0.5)))));
      const rows = Math.ceil(n / cols);
      const cell = Math.min((W - 2 * m) / cols, (H * 0.7) / rows);
      const size = cell * 0.92, gridH = rows * cell;
      const y0 = clamp(posFrac(c, 0.5) * H - gridH / 2, m, Math.max(m, H - m - gridH));
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.strokeStyle = pal.fg; ctx.lineJoin = 'round';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        chars.forEach((ch, i) => {
          const r = Math.floor(i / cols), cc = i % cols, inRow = Math.min(cols, n - r * cols);
          const x0 = (W - inRow * cell) / 2;
          ctx.save();
          ctx.translate(x0 + cell * (cc + 0.5) + (rng() - 0.5) * cell * 0.12, y0 + cell * (r + 0.5) + (rng() - 0.5) * cell * 0.12);
          ctx.rotate((rng() - 0.5) * 0.5);
          ctx.font = c.fm(size);
          if (c.mode === 'fill') { ctx.lineWidth = size * 0.1; ctx.strokeText(ch, 0, 0); }
          ctx.fillText(ch, 0, 0);
          ctx.restore();
        });
        if (c.sub) {
          ctx.font = F.grot(26 * u, 700); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
          ctx.fillText(c.sub.toUpperCase(), W / 2, H - m);
        }
      });
    },
  },

  /* 19. Loose Script — фото-прямоугольник и огромный рукописный текст поверх (pop up dinner) */
  {
    id: 'popup', paper: 1, name: 'Loose Script', note: 'Фото-карточка и огромный рукописный текст', font: 'caveat',
    positions: [],
    pals: [
      { bg: '#e4e2dd', fg: '#c4452b' },
      { bg: '#101010', fg: '#ffd84a' },
      { bg: '#f6e7d0', fg: '#1b3bd9' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.08);
      const m = 40 * u, px = m, py = H * 0.09, pw = W * 0.58, ph = H * 0.72;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 24 * u; ctx.shadowOffsetY = 8 * u;
      ctx.fillStyle = '#000'; ctx.fillRect(px, py, pw, ph); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); coverRect(ctx, photo, px, py, pw, ph); ctx.restore();
      const words = oneLine(c.text).split(/\s+/).filter(Boolean);
      const lines = words.length <= 5 ? words : layoutBlock(ctx, (s) => c.fm(s), oneLine(c.text), W * 0.8, 300 * u, 50 * u, 5).lines;
      const n = lines.length;
      const size = Math.min(...lines.map((l) => fitSize(ctx, (s) => c.fm(s), l, W * 0.78, 300 * u, 40 * u)), (H * 0.7) / (n * 1.15));
      const lh = size * 1.12, y0 = H * 0.13;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        lines.forEach((ln, i) => {
          ctx.font = c.fm(size);
          const x = W * 0.14 + (i % 2) * W * 0.12 + (rng() - 0.5) * 20 * u;
          drawSpaced(ctx, ln, x, y0 + lh * (i + 0.5) + (i * H * 0.02), size * 0.18, 'left');
        });
        ctx.fillStyle = isDark(pal.bg) ? '#f2efe8' : '#2a2a28';
        ctx.font = F.grot(24 * u, 700); ctx.textBaseline = 'alphabetic';
        drawSpaced(ctx, 'TABLE SERIES VOL.' + (3 + (c.seed % 9)), W - m, m + 22 * u, 1 * u, 'right');
        if (c.sub) {
          const subs = wrapWords(ctx, F.grot(26 * u, 600), c.sub, W * 0.55);
          ctx.font = F.grot(26 * u, 600);
          subs.forEach((ln, i) => drawSpaced(ctx, ln, m, H - m - (subs.length - 1 - i) * 34 * u, 0.5 * u, 'left'));
        }
      });
    },
  },

  /* 20. Coffee Ring — бумага, кофейные кольца, фото в кольце, чернильное слово (FROAST) */
  {
    id: 'coffee', paper: 1, name: 'Coffee Ring', note: 'Бумага, кофейные кольца, чернила', font: 'unbounded',
    positions: [],
    pals: [
      { bg: '#f3f2ee', fg: '#0e0e0c', stain: '#b07a2b' },
      { bg: '#e9e1d0', fg: '#2a1608', stain: '#7b3f12' },
      { bg: '#141412', fg: '#f2efe8', stain: '#d9a24a' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.12);
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(0, H * 0.5 - 1.5 * u, W, 3 * u);
      function ring(cx, cy, r, w) {
        ctx.save();
        ctx.strokeStyle = pal.stain; ctx.globalAlpha = 0.55; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          ctx.lineWidth = w * (1 - k * 0.28); ctx.globalAlpha = 0.5 - k * 0.12;
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2.02; a += 0.07) {
            const rr2 = r * (1 + 0.035 * Math.sin(a * 3 + k + c.seed) + 0.02 * Math.sin(a * 7 + k * 2));
            const x = cx + Math.cos(a) * rr2, y = cy + Math.sin(a) * rr2;
            if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      const R = W * 0.3, cx = W * 0.66, cy = H * 0.3;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R * 0.94, 0, Math.PI * 2); ctx.clip();
      ctx.globalAlpha = 0.9; coverRect(ctx, photo, cx - R, cy - R, R * 2, R * 2); ctx.restore();
      ring(cx, cy, R, 22 * u);
      ring(W * 0.2, H * 0.92, W * 0.2, 14 * u);
      ring(W * 0.4, H * 0.72, W * 0.045, 9 * u);
      const m = 52 * u, text = oneLine(c.text).toUpperCase();
      const size = fitSize(ctx, (s) => c.fm(s), text, W - 2 * m, 260 * u, 40 * u);
      const cyT = H * 0.52;
      const ink = inkCanvas(W, H, (x) => {
        const un = installPaint(x, c.mode, c.lw, c.txo);
        x.fillStyle = '#000'; x.font = c.fm(size); x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(text, W / 2, cyT); un();
      }, { blur: Math.max(3, size / 20), thr: 0.4, color: pal.fg });
      c.layer(() => {
        ctx.drawImage(ink, 0, 0);
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic';
        ctx.font = F.mono(24 * u, 500);
        const para = c.sub ? c.sub.toUpperCase() : 'ТЕКСТ НА ФОТО · LETTERS-';
        const lines = wrapWords(ctx, F.mono(24 * u, 500), para, W * 0.4);
        lines.forEach((ln, i) => drawSpaced(ctx, ln, m, m + 24 * u + i * 34 * u, 1 * u, 'left'));
        ctx.font = F.mono(22 * u); ctx.globalAlpha = 0.8;
        drawSpaced(ctx, 'EST.' + (2010 + (c.seed % 15)), W - m, H * 0.62, 2 * u, 'right');
        drawSpaced(ctx, 'LETTERS-', m, H * 0.62, 2 * u, 'left');
      });
    },
  },

  /* 21. Tile Wall — плитки 2×3: текст и фото-кадры (Panzón) */
  {
    id: 'tilewall', paper: 1, name: 'Tile Wall', note: 'Плитки: текст и разные кадры фото', font: 'amatic',
    positions: [],
    pals: [
      { bg: '#f4f1ea', fg: '#0d0d0d' },
      { bg: '#0d0d0d', fg: '#f4f1ea' },
      { bg: '#ff3b4a', fg: '#0d0d0d' },
    ],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      const cols = 2, rows = 3, tw = W / cols, th = H / rows;
      const tiles = [['t', 'p'], ['p', 't'], ['m', 'p']];
      tiles.forEach((row, r) => row.forEach((kind, cI) => {
        const x = cI * tw, y = r * th;
        if (kind === 'p') {
          ctx.save(); ctx.beginPath(); ctx.rect(x, y, tw, th); ctx.clip();
          coverRect(ctx, photo, x, y, tw, th, rng(), rng(), 1.2 + rng() * 1.2);
          ctx.restore();
        } else { ctx.fillStyle = pal.bg; ctx.fillRect(x, y, tw, th); }
      }));
      grain(ctx, W, H, 0.05);
      c.layer(() => {
        const pad = 36 * u;
        const L = layoutBlock(ctx, (s) => c.fm(s), oneLine(c.text).toUpperCase(), tw - 2 * pad, 230 * u, 30 * u, 3);
        const lh = L.size * 1.0;
        ctx.fillStyle = pal.fg; ctx.font = c.fm(L.size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        /* текстовая плитка: ряд 2, колонка 2 */
        L.lines.forEach((ln, i) => ctx.fillText(ln, tw * 1.5 + (i % 2 ? 8 * u : -8 * u), th * 1.5 - (L.lines.length * lh) / 2 + lh * (i + 0.5)));
        const L0 = layoutBlock(ctx, (s) => c.fm(s), oneLine(c.text).toUpperCase(), tw - 2 * pad, 150 * u, 24 * u, 3);
        ctx.font = c.fm(L0.size);
        L0.lines.forEach((ln, i) => ctx.fillText(ln, tw / 2, th * 0.42 - (L0.lines.length * L0.size) / 2 + L0.size * (i + 0.5)));
        ctx.font = F.mono(20 * u, 500); ctx.textBaseline = 'alphabetic';
        const para = c.sub ? c.sub.toUpperCase() : 'LETTERS- · TEXT ON PHOTO';
        const lines = wrapWords(ctx, F.mono(20 * u, 500), para, tw - 2 * pad);
        lines.forEach((ln, i) => drawSpaced(ctx, ln, tw / 2, th * 2 + th / 2 - ((lines.length - 1) * 30 * u) / 2 + i * 30 * u, 1 * u, 'center'));
        ctx.font = F.mono(18 * u); ctx.globalAlpha = 0.8;
        drawSpaced(ctx, 'ZIP CODE ' + (11200 + (c.seed % 90)), tw * 0.5, th * 0.9, 1 * u, 'center');
      });
    },
  },

  /* ===== шаблоны по присланным референсам ===== */

  /* 22. Film Card — белая афиша, колонка с фото, рукописное название поверх края */
  {
    id: 'filmcard', paper: 1, name: 'Film Card', note: 'Белая афиша: фото-колонка и рукописное название', font: 'scrawl',
    positions: ['top', 'mid', 'bot'],
    pals: [{ bg: '#ffffff', fg: '#151515' }, { bg: '#eee8da', fg: '#1b1b1b' }, { bg: '#121212', fg: '#f3efe4' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const px = W * 0.29, py = H * 0.03, pw = W * 0.7, ph = H * 0.84;
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); coverRect(ctx, photo, px, py, pw, ph); ctx.restore();
      grade(ctx, px, py, pw, ph, { gray: 0.2, contrast: 0.96, bright: 8 });
      const ink = isDark(pal.bg) ? '#f3efe4' : '#151515';
      ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.font = F.grot(12 * u, 700);
      const n = () => pick(dr, NAMES).toUpperCase();
      ctx.fillText(`PRODUCED BY ${n()}, ${n()}, ${n()}`, px, H * 0.905);
      ctx.fillText(`WRITTEN BY ${n()}   MUSIC BY ${n()}   CINEMATOGRAPHY BY ${n()}`, px, H * 0.922);
      ctx.fillText(`EDITED BY ${n()}   DISTRIBUTED BY ${n()}`, px, H * 0.939);
      const cast = Array.from({ length: 7 }, n);
      let cx = W * 0.03; const gap = (W * 0.94 - cast.reduce((a, t) => a + ctx.measureText(t).width, 0)) / (cast.length - 1);
      cast.forEach((t) => { ctx.fillText(t, cx, H * 0.972); cx += ctx.measureText(t).width + gap; });
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text), W * 0.84, 260 * u, 70 * u, 3);
      const lh = L.size * 1.02, th = L.lines.length * lh;
      const cy = posFrac(c, 0.46, { top: 0.24, mid: 0.46, bot: 0.7 }) * H;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = c.fm(L.size, 400);
        L.lines.forEach((ln, i) => ctx.fillText(ln, W * 0.06, cy - th / 2 + lh * (i + 0.5)));
        ctx.font = F.grot(17 * u, 800); ctx.fillStyle = ink;
        const cap = c.sub ? c.sub.toUpperCase() : (c.hidden ? '' : 'A FILM BY ' + pick(dr, NAMES).toUpperCase());
        if (cap) drawSpaced(ctx, cap, W * 0.06, cy - th / 2 - 30 * u, 0.5 * u, 'left');
      });
    },
  },

  /* 23. Expo Grid — выставочная афиша: сетка фото, крупный заголовок, вертикальная дата */
  {
    id: 'expo', paper: 2, name: 'Expo Grid', note: 'Выставка: сетка фото, заголовок и вертикальная дата', font: 'montserrat',
    positions: [],
    pals: [{ bg: '#dedcd6', fg: '#141414' }, { bg: '#121212', fg: '#efede6' }, { bg: '#e9d9c4', fg: '#2a1f14' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.08);
      const crop = (x, y, w, h, fx, fy, z) => {
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); coverRect(ctx, photo, x, y, w, h, fx, fy, z); ctx.restore();
        grade(ctx, x, y, w, h, { gray: 1, contrast: 1.08 });
      };
      crop(0, H * 0.025, W * 0.55, H * 0.37, 0.5, 0.2, 1.1);
      crop(0, H * 0.58, W * 0.55, H * 0.1, 0.5, 0.55, 1.6);
      crop(W * 0.69, H * 0.63, W * 0.31, H * 0.37, 0.6, 0.5, 1.8);
      const ink = pal.fg; ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.font = F.grot(27 * u, 600);
      [pick(dr, NAMES), pick(dr, NAMES), pick(dr, NAMES)].forEach((nm, i) => nm.toUpperCase().split(' ').forEach((p, j) => ctx.fillText(p, W * 0.615, H * 0.04 + i * 92 * u + j * 30 * u)));
      ctx.font = F.grot(20 * u, 400); ctx.globalAlpha = 0.8;
      wrapWords(ctx, F.grot(20 * u, 400), lorem(dr, 22), W * 0.33).forEach((ln, i) => ctx.fillText(ln, W * 0.615, H * 0.515 + i * 26 * u));
      ctx.globalAlpha = 1;
      ctx.font = F.grot(26 * u, 500); ctx.fillText('16:00 – 00:00', W * 0.69, H * 0.62);
      ctx.save(); ctx.translate(W * 0.965, H * 0.43); ctx.rotate(-Math.PI / 2); ctx.font = F.grot(92 * u, 500);
      ctx.fillText(c.sub && !c.hidden ? c.sub : fakeDate(dr), 0, 0); ctx.restore();
      ctx.font = F.grot(26 * u, 500); ctx.fillText('CONTEMPORARY ART MUSEUM', W * 0.43, H * 0.968);
      const L = layoutBlock(ctx, (s) => c.fm(s, 500), oneLine(c.text).toUpperCase(), W * 0.66, 150 * u, 48 * u, 3);
      const lh = L.size * 1.08;
      c.layer(() => {
        ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = c.fm(L.size, 500);
        L.lines.forEach((ln, i) => ctx.fillText(ln, W * 0.04, H * 0.46 + lh * i));
        ctx.font = F.grot(44 * u, 500);
        ctx.fillText(pick(dr, PLACES).split(' · ')[0].toUpperCase(), W * 0.04, H * 0.74);
        ctx.font = F.grot(36 * u, 400);
        ctx.fillText(pick(dr, PLACES).split(' · ').pop(), W * 0.04, H * 0.79);
      });
    },
  },

  /* 24. Aspect — тонкий маркер по центру и моно-подпись */
  {
    id: 'aspect', name: 'Aspect', note: 'Тонкий маркер и моно-блок с адресом', font: 'scrawl',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#f1ec9b' }, { fg: '#ffffff' }, { fg: '#ff8a5c' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -34 });
      const text = oneLine(c.text).toUpperCase();
      const size = fitSize(ctx, (s) => c.fm(s, 400), text, W * 0.78, 330 * u, 60 * u);
      const cy = posFrac(c, 0.43, { top: 0.28, mid: 0.43, bot: 0.6 }) * H;
      const info = c.sub ? subParts(c.sub) : (c.hidden ? [] : ['BUSINESS PHOTOGRAPHY STUDIO', pick(dr, PLACES).split(' · ')[1].toUpperCase(), '(212) 555-0' + (100 + Math.floor(dr() * 899)), 'OPEN MONDAY TO FRIDAY', '10:00 AM – 7:00 PM', 'WWW.' + text.replace(/[^A-Z0-9]/g, '').slice(0, 12) + 'STUDIO.COM']);
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = c.fm(size, 400);
        ctx.fillText(text, W / 2, cy);
        if (!c.hidden) { const tw = ctx.measureText(text).width; ctx.font = F.mono(size * 0.16); ctx.textAlign = 'left'; ctx.fillText('®', W / 2 + tw / 2 + 12 * u, cy - size * 0.3); ctx.textAlign = 'center'; }
        ctx.font = F.mono(24 * u, 400); ctx.textBaseline = 'alphabetic';
        info.forEach((ln, i) => drawSpaced(ctx, ln.toUpperCase(), W / 2, cy + size * 0.58 + 40 * u + i * 29 * u, 1.2 * u, 'center'));
      });
    },
  },

  /* 25. Red Spread — фото-карточка и разреженные слова маркером */
  {
    id: 'spread', paper: 1, name: 'Red Spread', note: 'Слова маркером по строкам, широкий трекинг', font: 'pangolin',
    positions: [],
    pals: [{ bg: '#e3e2de', fg: '#d1300f' }, { bg: '#111111', fg: '#f2f0e8' }, { bg: '#ecd9c0', fg: '#1e3ad6' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.06);
      const px = W * 0.03, py = H * 0.027, pw = W * 0.705, ph = H * 0.9;
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); coverRect(ctx, photo, px, py, pw, ph); ctx.restore();
      grade(ctx, px, py, pw, ph, { gray: 0.92, contrast: 1.12, bright: -12 });
      const words = oneLine(c.text).split(/\s+/).filter(Boolean);
      const n = Math.max(1, words.length), rowH = Math.min(H * 0.2, (H * 0.88) / (n + 0.4));
      const size0 = rowH * 0.8;
      const cap = isDark(pal.bg) ? '#f2f0e8' : '#161616';
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        words.forEach((w, i) => {
          const x = W * (0.12 + (i % 2) * 0.11 + (i % 3) * 0.03) + (rng() - 0.5) * 12 * u;
          const maxW = W - x - W * 0.04;
          ctx.font = c.fm(size0, 400);
          const wd = ctx.measureText(w).width;
          const size = wd > maxW ? size0 * (maxW / wd) : size0;
          ctx.font = c.fm(size, 400);
          const wd2 = ctx.measureText(w).width, chars = [...w].length;
          const sp = chars > 1 ? clamp((maxW * 0.96 - wd2) / (chars - 1), 0, size * 0.36) : 0;
          drawSpaced(ctx, w, x, H * 0.05 + rowH * (i + 0.5) + i * rowH * 0.06, sp, 'left');
        });
        ctx.fillStyle = cap; ctx.textBaseline = 'alphabetic';
        ctx.font = F.grot(20 * u, 800); ctx.fillText((c.sub || (c.hidden ? '' : 'LOUD AND QUIET')).toUpperCase(), W * 0.03, H * 0.965);
        if (!c.hidden) ctx.fillText(String(1100 + (c.seed % 90)), W * 0.03, H * 0.985);
      });
    },
  },

  /* 26. Open Studio — разбросанные тонкие буквы по кадру */
  {
    id: 'openstudio', name: 'Open Studio', note: 'Буквы-росчерки врассыпную + мелкая сетка текста', font: 'amatic',
    positions: [],
    pals: [{ fg: '#ffffff' }, { fg: '#101010' }, { fg: '#ffe66b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c, dr = mulberry32(c.seed * 31 + 7);
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: isDark(pal.fg) ? 18 : -48 });
      const chars = [...oneLine(c.text).toUpperCase()].filter((ch) => ch.trim());
      const n = Math.max(1, chars.length), cols = n > 6 ? 3 : 2, rows = Math.ceil(n / cols);
      const size = Math.min(W * (cols === 3 ? 0.4 : 0.5), (H * 0.62) / rows * 1.15);
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
        chars.forEach((ch, i) => {
          const r = Math.floor(i / cols), cc = i % cols, inRow = Math.min(cols, n - r * cols);
          const x = W * (0.5 + (cc - (inRow - 1) / 2) * (0.76 / cols + 0.04)) + (rng() - 0.5) * W * 0.07;
          const y = H * 0.18 + (H * 0.64) * (rows === 1 ? 0.5 : (r + 0.5) / rows) + (rng() - 0.5) * H * 0.07;
          ctx.save(); ctx.translate(x, y); ctx.rotate((rng() - 0.5) * 0.26); ctx.scale(1, 0.95 + rng() * 0.3);
          ctx.font = c.fm(size * (0.8 + rng() * 0.35), 700); ctx.fillText(ch, 0, 0); ctx.restore();
        });
        ctx.font = F.grot(26 * u, 500); ctx.textBaseline = 'alphabetic';
        drawSpaced(ctx, oneLine(c.text).toUpperCase().split('').join(' '), W / 2, H * 0.135, 14 * u, 'center');
        ctx.font = F.grot(27 * u, 400);
        const parts = c.sub ? subParts(c.sub) : (c.hidden ? [] : ['Saturday', 'November 24', '2018']);
        parts.slice(0, 3).forEach((t, i) => ctx.fillText(t, W * 0.2, H * 0.43 + i * 34 * u));
        if (!c.hidden) {
          ctx.fillText('12pm – 8pm', W * 0.49, H * 0.43);
          const pl = pick(dr, PLACES).split(' · '); ctx.fillText(pl[1] || pl[0], W * 0.65, H * 0.53); ctx.fillText(pl[0], W * 0.65, H * 0.56);
          ['Lights!', 'Plastic!', 'Shapes!', 'Music!', 'Paint!', 'Wood!', 'Cool!', 'Frens!'].forEach((t, i) => ctx.fillText(t, W * 0.465, H * 0.69 + i * 44 * u));
        }
      });
    },
  },

  /* 27. Home Pink — гигантский заголовок на цветной полосе, текст поверх фото */
  {
    id: 'homepink', paper: 3, name: 'Home Pink', note: 'Гигантский заголовок, цветная плашка и чёрная плашка внизу', font: 'inter',
    positions: [],
    pals: [{ bg: '#f6a5c6', fg: '#0b0b0b', acc: '#f6a5c6' }, { bg: '#bfe6ff', fg: '#0b0b0b', acc: '#bfe6ff' }, { bg: '#ff4a1c', fg: '#0b0b0b', acc: '#ffe7d6' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      const m = 28 * u, text = oneLine(c.text).toUpperCase();
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), text, W - 2 * m, 600 * u, 90 * u, 2);
      const lh = L.size * 0.86, bandH = Math.min(H * 0.42, L.lines.length * lh + 70 * u), barH = H * 0.07;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(0, bandH, W, H - bandH - barH); ctx.clip(); coverRect(ctx, photo, 0, bandH, W, H - bandH - barH); ctx.restore();
      grade(ctx, 0, Math.round(bandH), W, Math.round(H - bandH - barH), { contrast: 1.06, bright: -22 });
      ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, H - barH, W, barH);
      const acc = pal.acc || pal.bg, ov = c.hidden ? [] : subParts(c.sub || '').length ? subParts(c.sub) : [pick(dr, NAMES), pick(dr, NAMES), pick(dr, NAMES), pick(dr, NAMES)];
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(L.size, 800);
        L.lines.forEach((ln, i) => ctx.fillText(ln, m, 30 * u + lh * (i + 0.9)));
        ctx.fillStyle = acc; ctx.font = F.grot(40 * u, 600);
        wrapWords(ctx, F.grot(40 * u, 600), ov.join(', '), W * 0.88).forEach((ln, i) => ctx.fillText(ln, m, bandH + 56 * u + i * 48 * u));
        if (!c.hidden) {
          ctx.font = F.grot(34 * u, 500);
          ctx.fillText('Opening ' + fakeDate(dr).split(' – ')[0] + '  6pm', m, H * 0.56); ctx.fillText(fakeDate(dr), m, H * 0.56 + 44 * u);
          ctx.textAlign = 'right'; ctx.fillText('With a concert by', W - m, H * 0.77); ctx.fillText(pick(dr, NAMES) + '.', W - m, H * 0.77 + 44 * u);
          ctx.textAlign = 'left'; ctx.font = F.grot(46 * u, 700); ctx.fillText('at ' + pick(dr, ['schwarzescafé', 'the old garage', 'studio nord']), m, H * 0.87);
        }
      });
      ctx.fillStyle = '#ffffff'; ctx.font = F.grot(20 * u, 600); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      [['LUMA FOUNDATION', 0.04], ['westbau.com', 0.31], ['gta exhibitions', 0.55], ['ETH zürich', 0.82]].forEach(([t, x]) => ctx.fillText(t, W * x, H - barH / 2));
    },
  },

  /* 28. Big Red Title — огромный сжатый заголовок, мелкая типографика, предмет внизу */
  {
    id: 'nice', paper: 1, name: 'Big Title', note: 'Огромный сжатый заголовок, фото-предмет, мелкие колонки', font: 'oswald',
    positions: [],
    pals: [{ bg: '#d9d1bb', fg: '#a50a0a' }, { bg: '#101010', fg: '#ff4a1c' }, { bg: '#f1efe9', fg: '#1537e0' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = isDark(pal.bg) ? '#232323' : '#fbfaf6'; ctx.fillRect(0, 0, W, H);
      const b0 = 18 * u; ctx.fillStyle = pal.bg; ctx.fillRect(b0, b0, W - 2 * b0, H - 2 * b0); grain(ctx, W, H, 0.05);
      const m = 38 * u, text = oneLine(c.text), top = 40 * u, boxH = H * 0.36;
      const size = fitSize(ctx, (s) => c.fm(s, 800), text, W - 2 * m, 700 * u, 60 * u);
      const capH = size * 0.72, sy = clamp(boxH / capH, 1, 2.4);
      const metaY = top + capH * sy + 34 * u;
      const py = metaY + 34 * u, ph = H - py - 150 * u;
      ctx.save(); ctx.beginPath(); ctx.rect(m, py, W - 2 * m, ph); ctx.clip(); coverRect(ctx, photo, m, py, W - 2 * m, ph, 0.5, 0.65); ctx.restore();
      grade(ctx, Math.round(m), Math.round(py), Math.round(W - 2 * m), Math.round(ph), { contrast: 1.04 });
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = F.mono(15 * u);
      ctx.fillText('Vol. ' + (20 + Math.floor(dr() * 20)), m, metaY); ctx.fillText('Iss. ' + (10 + Math.floor(dr() * 30)), W * 0.2, metaY);
      ctx.textAlign = 'right'; ctx.fillText(fakeDate(dr).split(' – ')[0] + '.2026', W - m, metaY);
      ctx.textAlign = 'left'; ctx.font = F.mono(12 * u);
      const colW = (W - 2 * m - 30 * u) / 4;
      for (let i = 0; i < 4; i++) wrapWords(ctx, F.mono(12 * u), (i === 3 && c.sub ? c.sub : lorem(dr, 26)), colW).slice(0, 6).forEach((ln, j) => ctx.fillText(ln, m + i * (colW + 10 * u), H - 120 * u + j * 16 * u));
      c.layer(() => {
        ctx.save(); ctx.translate(m, top + capH * sy); ctx.scale(1, sy);
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(size, 800);
        ctx.fillText(text, 0, 0); ctx.restore();
      });
    },
  },

  /* 29. Vertical Grid — вертикальное слово, сетка из рамок и фото */
  {
    id: 'gridv', paper: 1, name: 'Vertical Grid', note: 'Вертикальное слово, сетка рамок, текст-пояснение', font: 'inter',
    positions: [],
    pals: [{ bg: '#e2dccf', fg: '#ff3b14' }, { bg: '#111111', fg: '#ff7a3d' }, { bg: '#f4f2ee', fg: '#1537e0' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.05);
      const gx = W * 0.27, py = H * 0.265;
      ctx.save(); ctx.beginPath(); ctx.rect(gx, py, W * 0.7, H * 0.665); ctx.clip(); coverRect(ctx, photo, gx, py, W * 0.7, H * 0.665); ctx.restore();
      grade(ctx, Math.round(gx), Math.round(py), Math.round(W * 0.7), Math.round(H * 0.665), { gray: 1, contrast: 1.1 });
      ctx.strokeStyle = pal.fg; ctx.lineWidth = 1.6 * u;
      [[0.03, 0.03, 0.24, 0.215], [0.27, 0.03, 0.25, 0.215], [0.52, 0.03, 0.45, 0.215], [0.03, 0.245, 0.24, 0.225], [0.03, 0.47, 0.24, 0.215], [0.03, 0.685, 0.24, 0.215], [0.03, 0.9, 0.24, 0.07]].forEach(([x, y, w, h]) => ctx.strokeRect(W * x, H * y, W * w, H * h));
      const text = oneLine(c.text), h0 = H * 0.9;
      const size = fitSize(ctx, (s) => c.fm(s, 800), text, h0, W * 0.34, 40 * u);
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.font = F.grot(34 * u, 800);
      ctx.fillText("Let's talk about", W * 0.535, H * 0.062); ctx.fillText((c.sub && !c.hidden ? c.sub : 'margins.'), W * 0.535, H * 0.062 + 40 * u);
      ctx.font = F.grot(17 * u, 500);
      wrapWords(ctx, F.grot(17 * u, 500), lorem(dr, 34), W * 0.42).forEach((ln, i) => ctx.fillText(ln, W * 0.535, H * 0.062 + 90 * u + i * 22 * u));
      ctx.font = F.mono(16 * u); ctx.fillText('Part', W * 0.035, H * 0.93); ctx.fillText('@' + 'letters', W * 0.745, H * 0.995 - 12 * u);
      c.layer(() => {
        ctx.save(); ctx.translate(W * 0.03 + size * 0.74, H * 0.965); ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(size, 800);
        ctx.fillText(text, 0, 0); ctx.restore();
      });
    },
  },

  /* 30. Ruled Type — строки на линейке, пары слов вразлёт, фото-вырезка */
  {
    id: 'ruled', paper: 1, name: 'Ruled Type', note: 'Слова парами вразлёт на линейках + вырезка', font: 'inter',
    positions: [],
    pals: [{ bg: '#f6f6f4', fg: '#0b0b0b' }, { bg: '#0b0b0b', fg: '#f4f4f0' }, { bg: '#ff4a1c', fg: '#0b0b0b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = isDark(pal.bg) ? '#f4f4f0' : '#0b0b0b'; ctx.fillRect(0, 0, W, H);
      const f0 = 14 * u; ctx.fillStyle = pal.bg; rr(ctx, f0, f0, W - 2 * f0, H - 2 * f0, 14 * u); ctx.fill();
      const words = oneLine(c.text).split(/\s+/).filter(Boolean);
      const rows = []; for (let i = 0; i < words.length; i += 2) rows.push(words.slice(i, i + 2));
      const m = 46 * u, rowH = Math.min(H * 0.17, (H * 0.58) / Math.max(1, rows.length));
      let size = rowH * 0.9; const top = 40 * u;
      ctx.font = c.fm(size, 800);
      const need = Math.max(...rows.map((r) => r.reduce((a, w) => a + ctx.measureText(w).width, 0) + (r.length > 1 ? size * 0.35 : 0)), 1);
      if (need > W - 2 * m) size *= (W - 2 * m) / need;
      const rule = isDark(pal.bg) ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)';
      ctx.strokeStyle = rule; ctx.lineWidth = 1.4 * u;
      for (let i = 0; i <= rows.length + 2; i++) { ctx.beginPath(); ctx.moveTo(f0, top + rowH * i); ctx.lineTo(W - f0, top + rowH * i); ctx.stroke(); }
      const px = W * 0.5, py = top + rowH * rows.length + 10 * u, pw = W - f0 - px, ph = H - py - 90 * u;
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); coverRect(ctx, photo, px, py, pw, ph, 0.5, 0.35); ctx.restore();
      grade(ctx, Math.round(px), Math.round(py), Math.round(pw), Math.round(ph), { gray: 1, contrast: 1.35 });
      const ink = pal.fg; ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = F.grot(15 * u, 500);
      ctx.fillText('2024 – today', m, top + rowH * rows.length - 12 * u); ctx.fillText('best day to start', m, H - 34 * u);
      ctx.fillStyle = isDark(pal.bg) ? '#0b0b0b' : '#fbfbf9'; ctx.fillRect(f0, py + 20 * u, W * 0.46, ph * 0.62);
      ctx.fillStyle = isDark(pal.bg) ? '#f4f4f0' : '#222'; ctx.font = F.grot(21 * u, 500);
      wrapWords(ctx, F.grot(21 * u, 500), c.sub && !c.hidden ? c.sub : lorem(dr, 40), W * 0.4).forEach((ln, i) => ctx.fillText(ln, m, py + 56 * u + i * 29 * u));
      c.layer(() => {
        ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(size, 800);
        rows.forEach((r, i) => {
          const y = top + rowH * (i + 1) - rowH * 0.2;
          ctx.textAlign = 'left'; ctx.fillText(r[0], m, y);
          if (r[1]) { ctx.textAlign = 'right'; ctx.fillText(r[1], W - m, y); }
          ctx.font = F.mono(14 * u); ctx.textAlign = 'right'; ctx.fillText('(0' + (i + 1) + ')', W * 0.62, y - rowH * 0.45); ctx.font = c.fm(size, 800);
        });
      });
    },
  },

  /* ===== новые авторские шаблоны ===== */

  /* 31. Polaroid — карточка с фото, подпись маркером */
  {
    id: 'polaroid', name: 'Polaroid', note: 'Снимок в рамке, подпись маркером, скотч', font: 'caveat',
    positions: [],
    pals: [{ bg: '#e9e4da', fg: '#222222' }, { bg: '#1c1c1c', fg: '#2a2a2a' }, { bg: '#f3b6c7', fg: '#1d2fd0' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, rng } = c;
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.09);
      const cw = W * 0.76, ch = cw * 1.2, rot = (rng() - 0.5) * 0.1 - 0.02, cx = W / 2, cy = H * 0.47;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 36 * u; ctx.shadowOffsetY = 14 * u;
      ctx.fillStyle = '#fbfaf6'; ctx.fillRect(-cw / 2, -ch / 2, cw, ch); ctx.shadowColor = 'transparent';
      const iw = cw * 0.9, ih = iw * 1.0, ix = -iw / 2, iy = -ch / 2 + cw * 0.05;
      ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip(); coverRect(ctx, photo, ix, iy, iw, ih); ctx.restore();
      ctx.fillStyle = 'rgba(235,225,180,.78)'; ctx.save(); ctx.translate(0, -ch / 2); ctx.rotate(-0.05); ctx.fillRect(-cw * 0.14, -22 * u, cw * 0.28, 44 * u); ctx.restore();
      ctx.restore();
      const text = oneLine(c.text), maxW = cw * 0.84;
      const size = fitSize(ctx, (s) => c.fm(s, 700), text, maxW, cw * 0.17, 28 * u);
      c.layer(() => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
        const cap = -ch / 2 + cw * 0.05 + cw * 0.9 + (ch - cw * 0.05 - cw * 0.9) / 2;
        ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = c.fm(size, 700);
        ctx.fillText(text, 0, cap - (c.sub ? size * 0.2 : 0));
        if (c.sub) { ctx.font = F.hand(size * 0.55); ctx.globalAlpha = 0.75; ctx.fillText(c.sub, 0, cap + size * 0.55); }
        ctx.restore();
      });
    },
  },

  /* 32. Neon — неоновое свечение на тёмном фото */
  {
    id: 'neon', name: 'Neon Sign', note: 'Неоновая вывеска на тёмном фото', font: 'montserrat',
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ff3df0' }, { fg: '#38f4ff' }, { fg: '#ffb347' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H);
      grade(ctx, 0, 0, W, H, { contrast: 1.15, bright: -70 });
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), oneLine(c.text).toUpperCase(), W * 0.86, 200 * u, 44 * u, 3);
      const lh = L.size * 1.12, th = L.lines.length * lh;
      const cy = posFrac(c, 0.5, { top: 0.26, mid: 0.5, bot: 0.74 }) * H;
      const core = mixHex(pal.fg, '#ffffff', 0.72);
      c.layer(() => {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 800);
        [[56 * u, 0.9], [26 * u, 1], [10 * u, 1]].forEach(([blur, a]) => {
          ctx.save(); ctx.shadowColor = pal.fg; ctx.shadowBlur = blur; ctx.globalAlpha = a; ctx.fillStyle = pal.fg;
          L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cy - th / 2 + lh * (i + 0.5))); ctx.restore();
        });
        ctx.fillStyle = core;
        L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cy - th / 2 + lh * (i + 0.5)));
        if (c.sub) {
          ctx.save(); ctx.shadowColor = pal.fg; ctx.shadowBlur = 14 * u; ctx.fillStyle = core; ctx.font = F.mono(30 * u, 500);
          drawSpaced(ctx, c.sub.toUpperCase(), W / 2, cy + th / 2 + 60 * u, 6 * u, 'center'); ctx.restore();
        }
      });
    },
  },

  /* 33. Receipt — кассовый чек поверх фото */
  {
    id: 'receipt', paper: 0, name: 'Receipt', note: 'Кассовый чек: заголовок, позиции, штрихкод', font: 'plex',
    positions: [],
    pals: [{ fg: '#141414', acc: '#f6f5ef' }, { fg: '#f4f0e6', acc: '#16161a' }, { fg: '#1b1bd8', acc: '#fbf7e8' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      coverRect(ctx, photo, 0, 0, W, H); grade(ctx, 0, 0, W, H, { contrast: 1.05, bright: -45 });
      const rw = W * 0.62, rx = (W - rw) / 2, ry = H * 0.04, rh = H * 0.92, z = 14 * u, paper = pal.acc || '#f6f5ef';
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40 * u; ctx.shadowOffsetY = 12 * u;
      ctx.fillStyle = paper; ctx.beginPath(); ctx.moveTo(rx, ry);
      for (let x = 0; x <= rw; x += z) ctx.lineTo(rx + x, ry + (Math.round(x / z) % 2 ? z * 0.6 : 0));
      ctx.lineTo(rx + rw, ry + rh);
      for (let x = rw; x >= 0; x -= z) ctx.lineTo(rx + x, ry + rh - (Math.round(x / z) % 2 ? z * 0.6 : 0));
      ctx.closePath(); ctx.fill(); ctx.restore();
      const ink = pal.fg, ix = rx + 34 * u, iw = rw - 68 * u;
      const L = layoutBlock(ctx, (s) => c.fm(s, 500), oneLine(c.text).toUpperCase(), iw, 78 * u, 26 * u, 3);
      const lh = L.size * 1.15; let y = ry + 80 * u;
      c.layer(() => {
        ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(L.size, 500);
        L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, y + lh * i));
      });
      y += lh * L.lines.length + 18 * u;
      ctx.fillStyle = ink; ctx.font = F.mono(20 * u); ctx.textAlign = 'center';
      ctx.fillText(c.sub && !c.hidden ? c.sub.toUpperCase() : (c.hidden ? '' : pick(dr, PLACES).split(' · ')[0].toUpperCase()), W / 2, y); y += 36 * u;
      const dash = () => { ctx.textAlign = 'left'; ctx.fillText('-'.repeat(Math.floor(iw / (12 * u))), ix, y); y += 34 * u; };
      if (!c.hidden) {
        dash(); ctx.font = F.mono(21 * u);
        let total = 0;
        for (let i = 0; i < 7; i++) {
          const price = (2 + Math.floor(dr() * 14)) + dr().toFixed(2).slice(1), name = (pick(dr, LOREM) + ' ' + pick(dr, LOREM)).toUpperCase().slice(0, 18);
          total += parseFloat(price); ctx.textAlign = 'left'; ctx.fillText(name, ix, y); ctx.textAlign = 'right'; ctx.fillText(price, ix + iw, y); y += 34 * u;
        }
        dash(); ctx.font = F.mono(26 * u, 700); ctx.textAlign = 'left'; ctx.fillText('TOTAL', ix, y); ctx.textAlign = 'right'; ctx.fillText(total.toFixed(2), ix + iw, y); y += 46 * u;
        ctx.font = F.mono(18 * u); ctx.textAlign = 'center'; ctx.fillText('THANK YOU · COME AGAIN', W / 2, y); y += 40 * u;
        for (let x = ix, i = 0; x < ix + iw && y + 100 * u < ry + rh - 30 * u; i++) { const w = (1 + Math.floor(dr() * 4)) * 2.5 * u; if (i % 2 === 0) ctx.fillRect(x, y, w, 100 * u); x += w + 1.5 * u; }
      }
    },
  },

  /* 34. Wall Posters — листы, наклеенные на стену (Panzón): сетка, мятая бумага, тени */
  {
    id: 'wall', name: 'Wall Posters', note: 'Листы на стене', font: 'scrawl',
    positions: [], paper: 0,
    pals: [{ fg: '#141414', acc: '#eeebe3' }, { fg: '#f4f0e6', acc: '#1d1d1b' }, { fg: '#c4260f', acc: '#f2ead8' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7), paper = pal.acc || '#eeebe3';
      coverRect(ctx, photo, 0, 0, W, H); grade(ctx, 0, 0, W, H, { contrast: 1.06, bright: -26 });
      const gx = W * 0.12, gy = H * 0.09, cw = W * 0.38, chh = H * 0.265, gap = 2 * u;
      const text = oneLine(c.text), small = c.sub && !c.hidden ? c.sub : '';
      const cells = [
        { type: 'info', c: 0, r: 0 }, { type: 'photo', c: 1, r: 0, fx: 0.2, fy: 0.4, z: 1.9, dark: true },
        { type: 'photo', c: 0, r: 1, fx: 0.7, fy: 0.5, z: 1.5 }, { type: 'title', c: 1, r: 1 },
        { type: 'photo', c: 0, r: 2, fx: 0.4, fy: 0.7, z: 1.3 }, { type: 'photo', c: 1, r: 2, fx: 0.5, fy: 0.3, z: 2.2, dark: true },
      ];
      cells.forEach((cell, i) => {
        const x = gx + cell.c * (cw + gap), y = gy + cell.r * (chh + gap);
        sheet(ctx, x, y, cw, chh, { u, seed: c.seed * 7 + i, paper, level: 2, rot: (dr() - 0.5) * 0.012, tape: i === 1,
          draw: (x2, w, h) => {
            if (cell.type === 'photo') { coverRect(x2, photo, 0, 0, w, h, cell.fx, cell.fy, cell.z); if (cell.dark) { x2.fillStyle = 'rgba(0,0,0,.18)'; x2.fillRect(0, 0, w, h); } }
            if (cell.type === 'info') {
              x2.fillStyle = pal.fg; x2.textAlign = 'center'; x2.font = F.grot(15 * u, 800);
              ['FOOD, WINE,', 'BEER & MEZCAL.'].forEach((t, k) => x2.fillText(t, w / 2, h * 0.12 + k * 18 * u));
              x2.font = F.mono(11 * u); x2.textAlign = 'left';
              wrapWords(x2, F.mono(11 * u), small || lorem(dr, 18).toUpperCase(), w * 0.8).forEach((ln, k) => x2.fillText(ln, w * 0.1, h * 0.38 + k * 15 * u));
              x2.textAlign = 'center'; x2.font = F.grot(22 * u, 800); x2.fillText(String(11200 + (c.seed % 90)), w / 2, h * 0.9);
            }
          } });
      });
      /* название на листе справа-посередине: идёт через слой, чтобы двигалось и менялось */
      const tx = gx + (cw + gap), ty = gy + (chh + gap), words = text.split(/\s+/).filter(Boolean);
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), words.length > 1 ? words.join('\n') : text, cw * 0.78, chh * 0.5, 30 * u, 3);
      c.layer(() => {
        ctx.save(); ctx.translate(tx + cw / 2, ty + chh / 2); ctx.rotate(-0.05);
        ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 400);
        const lh = L.size * 1.0, th = L.lines.length * lh;
        L.lines.forEach((ln, i) => ctx.fillText(ln, 0, -th / 2 + lh * (i + 0.5)));
        ctx.restore();
      });
    },
  },

  /* ================= v17: трендовые шаблоны для SMM + векторные рисунки ================= */

  /* 35. Retro Poster — тёплый киноплакат: крупный брусок, плашки цвета, фото в рамке, титры колонками */
  {
    id: 'retro', name: 'Retro Poster', note: 'Тёплый плакат: брусок, плашки цвета, фото в рамке, титры', font: 'bitter',
    positions: [],
    pals: [{ bg: '#fbefe3', fg: '#2e2b28', acc: '#4b4f94' }, { bg: '#e9efdf', fg: '#1f2a1f', acc: '#2f5d50' }, { bg: '#18233b', fg: '#f3e9d2', acc: '#e5b567' }, { bg: '#f1d9d3', fg: '#3a1d1d', acc: '#8e2f3a' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.06);
      const mx = W * 0.062, px = mx, pw = W - mx * 2, py = H * 0.235, ph = H * 0.585;
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); coverRect(ctx, photo, px, py, pw, ph); ctx.restore();
      grade(ctx, px, py, pw, ph, { contrast: 1.04, bright: -4 });
      const sw = [pal.acc, mixHex(pal.acc, pal.bg, 0.5), mixHex(pal.acc, '#000000', 0.5)];
      const sx = W * 0.7, sy = H * 0.1, shh = H * 0.014, sww = (W - mx - sx) / 3;
      sw.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(sx + i * sww, sy, sww + 0.5, shh); });
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic';
      const cap = c.sub && !c.hidden ? subParts(c.sub) : c.hidden ? [] : ['Created by', pick(dr, NAMES)];
      ctx.textAlign = 'right'; ctx.font = fontCss('bitter', 24 * u, 800);
      cap.slice(0, 2).forEach((t, i) => ctx.fillText(t, W - mx, py - 38 * u + i * 27 * u));
      if (!c.hidden) {
        ctx.textAlign = 'left'; ctx.font = `italic 800 ${22 * u}px "Bitter",Georgia,serif`;
        ctx.fillText('Starring:', mx, py + ph + H * 0.03);
        ctx.textAlign = 'right'; ctx.font = `italic 800 ${34 * u}px "Bitter",Georgia,serif`;
        ctx.fillText(String(2004 + Math.floor(dr() * 22)), W - mx, py + ph + H * 0.032);
        ctx.textAlign = 'center'; ctx.font = fontCss('bitter', 14.5 * u, 800);
        const cw = (W - mx * 2) / 4;
        for (let i = 0; i < 4; i++) wrapWords(ctx, ctx.font, `${pick(dr, NAMES)} as ${pick(dr, NAMES)}`, cw * 0.84).slice(0, 2).forEach((ln, k) => ctx.fillText(ln, mx + cw * (i + 0.5), H * 0.905 + k * 18 * u));
      }
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), oneLine(c.text), W * 0.6, 150 * u, 40 * u, 2);
      const lh = L.size * 0.98, size = Math.min(L.size, (H * 0.15) / (L.lines.length * 0.98));
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(size, 800); trk(ctx, -size * 0.012);
        L.lines.forEach((ln, i) => ctx.fillText(ln, mx, H * 0.055 + size * 0.9 + lh * (size / L.size) * i));
      });
    },
  },

  /* 36. Snowline — афиша тура: фото сверху, абзац и гигантский заголовок на нём, ниже серый список городов с датами */
  {
    id: 'snow', name: 'Snowline Tour', note: 'Фото-шапка, белый заголовок, серый список городов и дат', font: 'inter', aux: ['archivo'],
    positions: [],
    pals: [{ bg: '#ffffff', fg: '#b3b5c1', acc: '#ffffff' }, { bg: '#0e1116', fg: '#5d6472', acc: '#f4f6fa' }, { bg: '#f2e9dc', fg: '#b59f86', acc: '#ffffff' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const ph = H * 0.5;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, ph); ctx.clip(); coverRect(ctx, photo, 0, 0, W, ph, 0.5, 0.4); ctx.restore();
      grade(ctx, 0, 0, W, ph, { contrast: 1.06, bright: 6, tint: [222, 238, 255] });
      const mx = W * 0.045;
      ctx.fillStyle = pal.acc; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      if (!c.hidden) {
        ctx.font = fontCss('archivo', 27 * u, 500); ctx.fillText('Your portal to the peaks.', mx, H * 0.05);
        const para = lorem(dr, 30);
        wrapWords(ctx, fontCss('archivo', 30 * u, 500), para, W * 0.93).slice(0, 4).forEach((ln, i) => ctx.fillText(ln, mx, H * 0.255 + i * 31 * u));
      }
      const L = layoutBlock(ctx, (s) => c.fm(s, 700), oneLine(c.text), W * 0.93, 210 * u, 50 * u, 1);
      c.layer(() => { ctx.fillStyle = pal.acc; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(L.size, 700); trk(ctx, -L.size * 0.045); ctx.fillText(L.lines[0], mx, ph - L.size * 0.1); });
      const rows = c.sub ? subParts(c.sub).slice(0, 5) : c.hidden ? [] : ['Milano,', 'Cortina,', 'Livigno,', 'Verona'];
      if (rows.length) {
        const top = ph + H * 0.005, bot = H * 0.995, avail = bot - top;
        let size = 160 * u;
        for (let i = 0; i < 40; i++) { ctx.font = c.fm(size, 700); const wmax = Math.max(...rows.map((t) => ctx.measureText(t).width)); if (wmax <= W * 0.7 && rows.length * size * 0.9 <= avail) break; size *= 0.94; }
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.font = c.fm(size, 700); trk(ctx, -size * 0.045);
        const step = Math.min(size * 0.9, avail / rows.length);
        rows.forEach((t, i) => {
          const y = top + step * (i + 0.86);
          ctx.fillText(t, mx, y);
          const m = 1 + Math.floor(dr() * 11), d = 1 + Math.floor(dr() * 20), p = (v) => String(v).padStart(2, '0');
          ctx.font = fontCss('archivo', 26 * u, 700);
          ctx.fillText(`${p(d)}.${p(m)}-${p(d + 6)}.${p(m)}`, W * 0.79, y - step * 0.66 + 26 * u);
          ctx.fillText('2026', W * 0.79, y - step * 0.66 + 54 * u);
          ctx.font = c.fm(size, 700);
        });
      }
    },
  },

  /* 37. Line Flyer — афиша с линейной иллюстрацией и моно-шрифтом, вертикальные подписи по краям */
  {
    id: 'lineart', name: 'Line Flyer', note: 'Линейный рисунок, моно-заголовок, буквы над или под рисунком', font: 'sharetech', aux: ['spacemono'], art: true,
    positions: [],
    pals: [{ bg: '#ffffff', fg: '#2a2422', acc: '#2a2422' }, { bg: '#f6f1e6', fg: '#1d1b19', acc: '#c8412b' }, { bg: '#1b1b1b', fg: '#f2efe6', acc: '#f2efe6' }, { bg: '#cfe0f2', fg: '#14213d', acc: '#14213d' }],
    draw(c) {
      const { ctx, W, H, u, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, isDark(pal.bg) ? 0.05 : 0.08);
      const parts = c.sub && !c.hidden ? subParts(c.sub) : [];
      const bottom = c.hidden ? '' : parts[0] || 'Wine & Sound';
      const left = c.hidden ? '' : parts[1] || pick(dr, PLACES).replace(' · ', ', ');
      const right = c.hidden ? '' : parts[2] || 'Music selection by ' + pick(dr, NAMES);
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'middle'; ctx.font = fontCss('spacemono', 26 * u, 700);
      if (left) { ctx.save(); ctx.translate(W * 0.048, H * 0.54); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText(left, 0, 0); ctx.restore(); }
      if (right) { ctx.save(); ctx.translate(W * 0.955, H * 0.64); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText(right, 0, 0); ctx.restore(); }
      if (bottom) { const s = fitSize(ctx, (z) => c.fm(z, 400), bottom, W * 0.82, 110 * u, 24 * u); ctx.font = c.fm(s, 400); ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(bottom, W * 0.965, H * 0.975); }
      const box = [W * 0.1, H * 0.12, W * 0.84, H * 0.74];
      const art = () => drawVec(ctx, 'pour', ...box, { ink: pal.fg, acc: pal.acc, bg: pal.bg, lw: 8 * u, rot: 0.02 });
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text), W * 0.86, 210 * u, 40 * u, 2);
      const txt = () => c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(L.size, 400);
        L.lines.forEach((ln, i) => ctx.fillText(ln, W * 0.1, H * 0.1 + L.size * 0.95 * (i + 1)));
      });
      depthStack(c, box, art, txt);
    },
  },

  /* 38. Magazine Kite — журнальная обложка: огромное строчное название, змей, фото, три колонки внизу */
  {
    id: 'kite', name: 'Magazine Cover', note: 'Журнал: огромное название, змей над или под буквами, три колонки', font: 'gloock', art: true,
    positions: [],
    pals: [{ bg: '#e9e6df', fg: '#161412', acc: '#161412' }, { bg: '#efe3d3', fg: '#2b1d14', acc: '#9a4a2c' }, { bg: '#dfe6ea', fg: '#10202c', acc: '#10202c' }, { bg: '#161616', fg: '#f2efe8', acc: '#f2efe8' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.07);
      const px = W * 0.03, pw = W * 0.94, py = H * 0.25, ph = H * 0.615;
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); coverRect(ctx, photo, px, py, pw, ph); ctx.restore();
      grade(ctx, px, py, pw, ph, { contrast: 0.96, bright: 8, gray: 0.12 });
      ctx.fillStyle = pal.acc; ctx.strokeStyle = pal.acc; ctx.lineWidth = Math.max(1, 1.6 * u);
      const oy = H * 0.052; ctx.beginPath(); ctx.arc(W * 0.045, oy, 9 * u, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W * 0.045, oy); ctx.lineTo(W * 0.36, oy); ctx.stroke();
      ctx.beginPath(); ctx.arc(W * 0.36, oy, 9 * u, 0, 7); ctx.fill();
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      const parts = c.sub && !c.hidden ? subParts(c.sub) : [];
      if (!c.hidden) {
        ctx.font = F.grot(12 * u, 800); ctx.fillText((parts[0] || 'FLIGHT').toUpperCase(), W * 0.075, H * 0.115);
        ctx.font = F.grot(10 * u, 500); ctx.globalAlpha = 0.85;
        wrapWords(ctx, ctx.font, parts[1] || lorem(dr, 16), W * 0.2).slice(0, 6).forEach((ln, i) => ctx.fillText(ln, W * 0.075, H * 0.135 + i * 13 * u));
        ctx.globalAlpha = 1;
        ctx.fillRect(W * 0.03, H * 0.905, W * 0.94, Math.max(1, 1.4 * u));
        [parts[2] || 'Dimensions', parts[3] || 'Portfolio', parts[4] || 'Interview'].forEach((t, i) => {
          const x = W * (0.07 + i * 0.335);
          ctx.font = F.grot(10 * u, 800); ctx.fillText(t.toUpperCase(), x, H * 0.935);
          ctx.font = F.grot(9.5 * u, 500); ctx.globalAlpha = 0.8;
          wrapWords(ctx, ctx.font, lorem(dr, 9).toUpperCase(), W * 0.24).slice(0, 3).forEach((ln, k) => ctx.fillText(ln, x, H * 0.952 + k * 12 * u));
          ctx.globalAlpha = 1;
        });
      }
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text).toLowerCase(), W * 0.7, 360 * u, 70 * u, 1);
      const size = Math.min(L.size, H * 0.2);
      const kw = W * 0.19, box = [W * 0.48, H * 0.0, kw, kw * 2.1];
      const art = () => drawVec(ctx, 'kite', ...box, { ink: pal.fg, acc: pal.fg === '#161412' || isDark(pal.bg) ? pal.acc : pal.acc, bg: pal.bg, lw: 2.6 * u, rot: 0.28 });
      const txt = () => c.layer(() => { ctx.fillStyle = pal.fg; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(size, 400); trk(ctx, -size * 0.03); ctx.fillText(L.lines[0], W * 0.975, H * 0.2); });
      depthStack(c, box, art, txt);
    },
  },

  /* 39. Paper Poster — бумажный плакат на тёмном поле; дерево заходит на гигантский заголовок */
  {
    id: 'nowposter', name: 'Paper Poster', note: 'Лист на тёмном фоне, дерево перекрывает буквы или лежит за ними', font: 'bigshoulders', art: true, depth: 'behind',
    positions: [],
    pals: [{ bg: '#0a0a0a', fg: '#0e0e0e', acc: '#f2f0ea' }, { bg: '#1d3b2f', fg: '#142a21', acc: '#efe8d6' }, { bg: '#17171c', fg: '#1b1730', acc: '#d9cdfa' }, { bg: '#e7e1d6', fg: '#1a1a1a', acc: '#ffffff' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const ph = H * 0.8, pw = Math.min(W * 0.8, ph * 0.74), px = (W - pw) / 2, py = (H - ph) / 2;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24 * u; ctx.shadowOffsetY = 6 * u; ctx.fillStyle = pal.acc; ctx.fillRect(px, py, pw, ph); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); grain(ctx, W, H, 0.12); ctx.restore();
      const m = pw * 0.03, ix = px + m, iw = pw - m * 2, r1 = py + ph * 0.215, r2 = py + ph * 0.475;
      const ink = pal.fg, gap = r2 - r1, lw1 = Math.max(1, u * 1.4);
      ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      if (!c.hidden) {
        ctx.font = fontCss('spacemono', Math.max(5, pw * 0.0125), 400);
        [0, 1, 2].forEach((i) => wrapWords(ctx, ctx.font, lorem(dr, 22), iw * 0.3).slice(0, 6).forEach((ln, k) => ctx.fillText(ln, ix + i * iw * 0.36 + (i === 2 ? iw * 0.02 : 0), py + ph * 0.045 + k * pw * 0.016)));
        ctx.font = fontCss('spacemono', Math.max(5, pw * 0.0135), 700); ctx.fillText(c.sub || 'Now or never.', ix, py + ph * 0.18);
      }
      ctx.fillRect(ix, r1, iw, lw1); ctx.fillRect(ix, r2, iw, lw1);
      const fy = r2 + lw1, fh = py + ph - m - fy;
      ctx.save(); ctx.beginPath(); ctx.rect(ix, fy, iw, fh); ctx.clip(); coverRect(ctx, photo, ix, fy, iw, fh, 0.5, 0.5); ctx.restore();
      grade(ctx, ix, fy, iw, fh, { contrast: 1.04 });
      ctx.fillStyle = ink; ctx.fillRect(ix, py + ph - m, iw, lw1);
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), oneLine(c.text).toUpperCase(), iw, gap / 0.78, 20 * u, 1);
      const size = Math.min(L.size, gap / 0.78);
      const tw = iw * 0.64, th2 = tw * 1.2, box = [ix + iw * 0.5 - tw / 2 + iw * 0.04, r1 + gap * 0.5 - th2 * 0.3, tw, th2];
      const art = () => { ctx.save(); ctx.beginPath(); ctx.rect(ix, r1 + lw1, iw, py + ph - m - r1); ctx.clip(); drawVec(ctx, 'tree', ...box, { ink: '#3b2f26', acc: '#86b043', bg: pal.acc, lw: 5 * u }); ctx.restore(); };
      const txt = () => c.layer(() => { ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(size, 800); trk(ctx, -size * 0.02); ctx.fillText(L.lines[0], ix + iw / 2, r2 - gap * 0.05); });
      depthStack(c, box, art, txt);
    },
  },

  /* 40. Happy Hours — зернистый цвет, контурная бутылка и штопор, крупный заголовок, моно-подписи */
  {
    id: 'happy', name: 'Happy Hours', note: 'Зерно, контурные бутылка и штопор: буквы перед ними, за ними или вперемешку', font: 'fraunces', aux: ['plex'], art: true,
    positions: ['top', 'mid', 'bot'],
    pals: [{ bg: '#8e1a2b', fg: '#f2efe6', acc: '#e8a6b0' }, { bg: '#1f3d2e', fg: '#f1ecd8', acc: '#9bc4a4' }, { bg: '#2b2a6b', fg: '#f6efe0', acc: '#9aa3f0' }, { bg: '#d9482b', fg: '#fff3df', acc: '#ffd2b0' }],
    draw(c) {
      const { ctx, W, H, u, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.2);
      const p = c.sub && !c.hidden ? subParts(c.sub) : [];
      const tl = c.hidden ? [] : [p[0] || 'OPEN:', p[1] || '17:00 – 23:00'], tr = c.hidden ? [] : [p[2] || 'LETTERS', p[3] || 'BAR'], bl = c.hidden ? [] : [p[4] || 'THU:', p[5] || 'WINE −50%'];
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic'; ctx.font = fontCss('plex', 41 * u, 500);
      tl.forEach((t, i) => { ctx.textAlign = 'left'; ctx.fillText(t.toUpperCase(), W * 0.1, H * 0.06 + i * 48 * u); });
      tr.forEach((t, i) => { ctx.textAlign = 'right'; ctx.fillText(t.toUpperCase(), W * 0.9, H * 0.06 + i * 48 * u); });
      bl.forEach((t, i) => { ctx.textAlign = 'left'; ctx.fillText(t.toUpperCase(), W * 0.1, H * 0.9 + i * 48 * u); });
      const box = [W * 0.04, H * 0.04, W * 0.96, H * 0.9];
      const art = (solid) => {
        const o = solid ? { ink: mixHex(pal.acc, pal.bg, 0.45), acc: mixHex(pal.acc, pal.bg, 0.55), bg: pal.bg } : { ink: pal.acc, acc: pal.acc, bg: 'rgba(0,0,0,0)', alpha: 0.55 };
        drawVec(ctx, 'bottle', W * 0.44, H * 0.04, W * 0.6, H * 0.9, { ...o, lw: 11 * u, rot: 0.2 });
        drawVec(ctx, 'corkscrew', W * 0.04, H * 0.14, W * 0.5, H * 0.34, { ...o, lw: 11 * u, rot: -0.7 });
      };
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), oneLine(c.text).toUpperCase(), W * 0.78, 230 * u, 50 * u, 3);
      const lh = L.size * 1.0, th = L.lines.length * lh, cy = posFrac(c, 0.56, { top: 0.32, mid: 0.52, bot: 0.74 }) * H;
      const txt = () => c.layer(() => {
        ctx.save(); ctx.translate(W * 0.1, cy); ctx.rotate(-0.045);
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 800); trk(ctx, -L.size * 0.015);
        L.lines.forEach((ln, i) => ctx.fillText(ln, i * L.size * 0.5, -th / 2 + lh * (i + 0.5)));
        ctx.restore();
      });
      depthStack(c, box, art, txt);
    },
  },

  /* 41. Sticker Pop — фото + пухлый заголовок с цветной тенью и векторные стикеры */
  {
    id: 'stickers', name: 'Sticker Pop', note: 'Фото, заголовок с тенью, стикеры сверху или под буквами', font: 'shrikhand', aux: ['spacemono'], art: true,
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff', acc: '#ffd23f' }, { fg: '#111111', acc: '#ff5fa2' }, { fg: '#fff3f7', acc: '#7cf3c9' }, { fg: '#ffffff', acc: '#ff6a2b' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H); grade(ctx, 0, 0, W, H, { contrast: 1.08, bright: -8 });
      const st = { ink: '#111111', acc: pal.acc, bg: '#ffffff', lw: 5 * u };
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text), W * 0.84, 210 * u, 60 * u, 3);
      const lh = L.size * 1.0, th = L.lines.length * lh, cy = posFrac(c, 0.62, { top: 0.3, mid: 0.5, bot: 0.72 }) * H;
      const m1 = Math.min(W, H * 0.9), bx = W * 0.66, by = H * 0.045, bs = W * 0.28;
      const art = () => {
        const s1 = W * 0.17;
        drawVec(ctx, 'sparkle', W * 0.07, H * 0.07, s1, s1, { ...st, rot: -0.2 });
        drawVec(ctx, 'sparkle', W * 0.8, H * 0.5 - (cy > H * 0.55 ? H * 0.24 : -H * 0.2), s1 * 0.55, s1 * 0.55, { ...st, lw: 4 * u, rot: 0.3 });
        drawVec(ctx, 'burst', bx, by, bs, bs, { ...st, rot: 0.15 });
        if (!c.hidden) {
          ctx.save(); ctx.translate(bx + bs / 2, by + bs / 2); ctx.rotate(0.15); ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const tag = (c.sub || 'NEW').toUpperCase().slice(0, 12); ctx.font = fontCss('spacemono', fitSize(ctx, (z) => fontCss('spacemono', z, 700), tag, bs * 0.58, 40 * u, 12 * u), 700); ctx.fillText(tag, 0, 0); ctx.restore();
        }
        drawVec(ctx, 'smile', W * 0.06, H * 0.95 - m1 * 0.16, m1 * 0.16, m1 * 0.16, { ...st, rot: -0.15 });
        drawVec(ctx, 'heart', W * 0.78, H * 0.95 - m1 * 0.15, m1 * 0.15, m1 * 0.15, { ...st, rot: 0.2 });
        drawVec(ctx, 'heart', W * 0.66, cy - th / 2 - m1 * 0.07, m1 * 0.17, m1 * 0.17, { ...st, rot: -0.25 });
        drawVec(ctx, 'arrow', W * 0.28, H * 0.95 - m1 * 0.12, m1 * 0.3, m1 * 0.12, { ink: pal.fg, acc: pal.fg, bg: 'rgba(0,0,0,0)', lw: 6 * u, rot: -0.05 });
      };
      const txt = () => c.layer(() => {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 400); ctx.lineJoin = 'round';
        ctx.fillStyle = '#111111'; L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2 + L.size * 0.045, cy - th / 2 + lh * (i + 0.5) + L.size * 0.05));
        ctx.fillStyle = pal.acc; L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2 + L.size * 0.025, cy - th / 2 + lh * (i + 0.5) + L.size * 0.03));
        ctx.fillStyle = pal.fg; L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cy - th / 2 + lh * (i + 0.5)));
      });
      depthStack(c, [0, 0, W, H], art, txt);
    },
  },

  /* 42. Retro Sun — закат: полосатое солнце, волны, плотный заголовок, который заходит на солнце */
  {
    id: 'sunset', name: 'Retro Sun', note: 'Закат: полосатое солнце, буквы перед солнцем или за ним', font: 'syne', aux: ['spacemono'], art: true,
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#fff1d6', acc: '#ff7a3d' }, { fg: '#eafff6', acc: '#5cf0c0' }, { fg: '#ffffff', acc: '#ff4fa3' }, { fg: '#fff6e0', acc: '#ffc928' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H); grade(ctx, 0, 0, W, H, { gray: 0.55, contrast: 1.1, bright: -22, tint: [255, 226, 205] });
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(20,0,40,.35)'); gr.addColorStop(0.5, 'rgba(20,0,40,.05)'); gr.addColorStop(1, 'rgba(20,0,40,.7)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      const sx = W / 2, sy = H * 0.3, sr = Math.min(W, H) * 0.24;
      for (let i = 0; i < 3; i++) { const wh = 26 * u, y = H * 0.5 + i * 38 * u; for (let x = -10 * u; x < W; x += wh * 5) drawVec(ctx, 'wave', x, y, wh * 5, wh, { ink: pal.fg, acc: pal.fg, bg: 'rgba(0,0,0,0)', lw: 3.2 * u, alpha: 0.8 - i * 0.2 }); }
      const art = () => {
        const sg = ctx.createLinearGradient(0, sy - sr, 0, sy + sr); sg.addColorStop(0, pal.fg); sg.addColorStop(0.45, pal.acc); sg.addColorStop(1, mixHex(pal.acc, '#7a1fa2', 0.6));
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.clip(); ctx.fillStyle = 'rgba(25,0,50,.55)';
        for (let i = 0; i < 6; i++) { const y = sy + sr * (0.1 + i * 0.17), h = sr * (0.03 + i * 0.026); ctx.fillRect(sx - sr, y, sr * 2, h); }
        ctx.restore();
      };
      const L = layoutBlock(ctx, (s) => c.fm(s, 800), oneLine(c.text).toUpperCase(), W * 0.88, 200 * u, 50 * u, 3);
      const lh = L.size * 0.96, th = L.lines.length * lh, cy = posFrac(c, 0.58, { top: 0.3, mid: 0.52, bot: 0.8 }) * H;
      const txt = () => c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 800); trk(ctx, -L.size * 0.02);
        ctx.shadowColor = 'rgba(25,0,50,.45)'; ctx.shadowBlur = 14 * u;
        L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cy - th / 2 + lh * (i + 0.5)));
      });
      depthStack(c, [sx - sr, sy - sr, sr * 2, sr * 2], art, txt);
      if (!c.hidden) { ctx.fillStyle = pal.acc; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = fontCss('spacemono', 26 * u, 700); drawSpaced(ctx, (c.sub || 'SUMMER ' + (2025 + (c.seed % 3))).toUpperCase(), W / 2, H * 0.955, 6 * u, 'center'); }
    },
  },

  /* 43. Quote Card — карточка для карусели: цитата крупно, номер слайда, стрелка дальше */
  {
    id: 'quote', name: 'Quote Card', note: 'Цитата для карусели: номер, кавычка, подпись, стрелка', font: 'instrument', aux: ['spacemono'],
    positions: ['top', 'mid', 'bot'],
    pals: [{ bg: '#efe9dd', fg: '#1b1a17', acc: '#c8412b' }, { bg: '#d9d0f3', fg: '#1f1740', acc: '#6a4ce0' }, { bg: '#d7ff3f', fg: '#101010', acc: '#101010' }, { bg: '#111111', fg: '#f4efe4', acc: '#ff8a5c' }],
    draw(c) {
      const { ctx, W, H, u, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.06);
      const mx = W * 0.085, parts = c.sub && !c.hidden ? subParts(c.sub) : [];
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic';
      if (!c.hidden) {
        ctx.font = fontCss('spacemono', 24 * u, 700); ctx.textAlign = 'left'; ctx.fillText('01/0' + (3 + (c.seed % 6)), mx, H * 0.075);
        ctx.textAlign = 'right'; ctx.fillText(parts[0] || '@letters', W - mx, H * 0.075);
        ctx.fillRect(mx, H * 0.095, W - mx * 2, Math.max(1, 1.6 * u));
        ctx.textAlign = 'left'; ctx.font = fontCss('spacemono', 24 * u, 400);
        ctx.fillText('— ' + (parts[1] || pick(dr, NAMES)), mx, H * 0.925);
        drawVec(ctx, 'arrow', W - mx - W * 0.17, H * 0.9, W * 0.17, W * 0.07, { ink: pal.fg, acc: pal.fg, bg: 'rgba(0,0,0,0)', lw: 5 * u });
      }
      ctx.fillStyle = pal.acc; ctx.font = fontCss('instrument', W * 0.42, 400); ctx.textAlign = 'left'; ctx.fillText('“', mx - W * 0.012, H * 0.3);
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text), W - mx * 2, 190 * u, 36 * u, 8);
      const lh = L.size * 1.08, th = L.lines.length * lh, cy = posFrac(c, 0.55, { top: 0.4, mid: 0.54, bot: 0.66 }) * H;
      c.layer(() => { ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 400); L.lines.forEach((ln, i) => ctx.fillText(ln, mx, cy - th / 2 + lh * (i + 0.5))); });
      drawVec(ctx, 'sparkle', W * 0.78, H * 0.13, W * 0.1, W * 0.1, { ink: pal.fg, acc: pal.acc, bg: pal.bg, lw: 3 * u });
    },
  },

  /* 44. Big Drop — акцентный анонс: гигантский текст по ширине, плашка-бегущая строка, штамп с датой */
  {
    id: 'announce', name: 'Big Drop', note: 'Анонс: слова на всю ширину, бегущая строка, штамп с датой', font: 'archivoblack', aux: ['spacemono'],
    positions: [],
    pals: [{ bg: '#e8ff3a', fg: '#0d0d0d', acc: '#0d0d0d' }, { bg: '#ff3b2f', fg: '#fff4e8', acc: '#0d0d0d' }, { bg: '#2d3bff', fg: '#f6f1d8', acc: '#ffd23f' }, { bg: '#0d0d0d', fg: '#f4f4f0', acc: '#e8ff3a' }],
    draw(c) {
      const { ctx, W, H, u, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.07);
      const parts = c.sub && !c.hidden ? subParts(c.sub) : [];
      const words = oneLine(c.text).toUpperCase().split(/\s+/).filter(Boolean);
      while (words.length > 4) { const a = words.pop(); words[words.length - 1] += ' ' + a; }
      const mx = W * 0.05, maxW = W - mx * 2;
      const sizes = words.map((t) => fitSize(ctx, (s) => c.fm(s, 400), t, maxW, 400 * u, 24 * u));
      const regionH = H * 0.62; let tot = sizes.reduce((a, s) => a + s * 0.86, 0), k = tot > regionH ? regionH / tot : 1;
      const top = H * 0.15 + (regionH - tot * k) / 2;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; let y = top;
        words.forEach((t, i) => { const s = sizes[i] * k; ctx.font = c.fm(s, 400); y += s * 0.82; ctx.fillText(t, mx, y); y += s * 0.04; });
      });
      if (!c.hidden) {
        ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.font = fontCss('spacemono', 26 * u, 700);
        ctx.fillText('NEW DROP', mx, H * 0.065); ctx.textAlign = 'right'; ctx.fillText(parts[1] || 'LIVE NOW', W - mx, H * 0.065);
        const bh = H * 0.075;
        ctx.save(); ctx.translate(W / 2, H * 0.865); ctx.rotate(-0.07); ctx.fillStyle = pal.acc; ctx.fillRect(-W, -bh / 2, W * 2, bh);
        ctx.fillStyle = pal.bg; ctx.font = fontCss('spacemono', bh * 0.42, 700); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        const unit = ((parts[0] || oneLine(c.text)).toUpperCase()) + '   ●   '; let x = -W * 0.6; while (x < W * 0.6) { ctx.fillText(unit, x, 0); x += ctx.measureText(unit).width; }
        ctx.restore();
        const bs = W * 0.22;
        drawVec(ctx, 'burst', W - mx - bs, H * 0.74 - bs * 0.5, bs, bs, { ink: pal.fg, acc: pal.fg, bg: pal.bg, lw: 0, rot: 0.2 });
        ctx.save(); ctx.translate(W - mx - bs / 2, H * 0.74); ctx.rotate(0.2); ctx.fillStyle = pal.bg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = fontCss('spacemono', bs * 0.17, 700);
        const dt = fakeDate(dr).split(' – ')[0].replace(/^(\d)\./, '0$1.'); ctx.fillText(dt, 0, -bs * 0.08); ctx.font = fontCss('spacemono', bs * 0.11, 700); ctx.fillText('2026', 0, bs * 0.09); ctx.restore();
      }
    },
  },

  /* 45. Menu Card — меню кафе или бара: рамка, иллюстрация, заголовок, позиции с точками и ценами */
  {
    id: 'menu', name: 'Menu Card', note: 'Меню: рамка, рисунок, позиции с ценами через точки', font: 'dmserif', aux: ['spacemono'],
    positions: [],
    pals: [{ bg: '#f1e8d6', fg: '#2a2118', acc: '#9a3b26' }, { bg: '#1d2a24', fg: '#efe6cf', acc: '#d9b45a' }, { bg: '#f5d9d0', fg: '#33201f', acc: '#a8324a' }],
    draw(c) {
      const { ctx, W, H, u, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.07);
      ctx.strokeStyle = pal.fg; ctx.lineWidth = Math.max(1, 2.4 * u);
      const f = W * 0.04; ctx.strokeRect(f, f, W - f * 2, H - f * 2); ctx.lineWidth = Math.max(1, 1.2 * u); ctx.strokeRect(f * 1.5, f * 1.5, W - f * 3, H - f * 3);
      const art = ['cup', 'glass', 'bottle'][c.seed % 3 < 0 ? 0 : Math.abs(c.seed) % 3];
      const as = Math.min(W, H) * 0.14;
      drawVec(ctx, art, W / 2 - as / 2, H * 0.085, as, as * (art === 'cup' ? 1 : 1.25), { ink: pal.fg, acc: pal.acc, bg: pal.bg, lw: 4.5 * u });
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text), W * 0.72, 120 * u, 40 * u, 2);
      const lh = L.size * 1.0, ty = H * 0.3;
      c.layer(() => { ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(L.size, 400); L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, ty + L.size * 0.4 + lh * i)); });
      const ry = ty + L.size * 0.4 + lh * (L.lines.length - 1) + 30 * u;
      ctx.fillStyle = pal.acc; ctx.fillRect(W * 0.3, ry, W * 0.4, Math.max(1, 2 * u)); ctx.fillRect(W * 0.3, ry + 7 * u, W * 0.4, Math.max(1, 1 * u));
      if (c.hidden) return;
      let items = c.sub ? c.sub.split(/[\n;|]+/).map((t) => t.trim()).filter(Boolean) : ['Espresso 3.5', 'Flat white 4.5', 'Cappuccino 4.5', 'Filter V60 6', 'Matcha latte 6', 'Croissant 3'];
      items = items.slice(0, 9);
      const lx = W * 0.14, rx = W * 0.86, top = ry + 56 * u, step = Math.min(92 * u, (H * 0.88 - top) / items.length), fs = Math.min(36 * u, step * 0.46);
      ctx.fillStyle = pal.fg; ctx.textBaseline = 'alphabetic';
      items.forEach((it, i) => {
        const m = it.match(/^(.*?)[\s,]+([\d.,]+\s?[₽€$]?)$/), name = m ? m[1] : it, price = m ? m[2] : '';
        const y = top + step * i;
        ctx.font = fontCss('spacemono', fs, 700); ctx.textAlign = 'left'; ctx.fillText(name, lx, y);
        if (price) {
          ctx.textAlign = 'right'; ctx.fillText(price, rx, y);
          const x0 = lx + ctx.measureText(name).width + 14 * u, x1 = rx - ctx.measureText(price).width - 14 * u; ctx.save(); ctx.fillStyle = pal.acc;
          for (let x = x0; x < x1; x += 11 * u) { ctx.beginPath(); ctx.arc(x, y - 6 * u, 1.8 * u, 0, 7); ctx.fill(); } ctx.restore();
        }
      });
      drawVec(ctx, 'leaf', f * 1.9, H - f * 1.9 - H * 0.1, W * 0.06, H * 0.1, { ink: pal.fg, acc: pal.acc, bg: pal.bg, lw: 3 * u, rot: -0.3 });
      drawVec(ctx, 'leaf', W - f * 1.9 - W * 0.06, H - f * 1.9 - H * 0.1, W * 0.06, H * 0.1, { ink: pal.fg, acc: pal.acc, bg: pal.bg, lw: 3 * u, rot: 0.3, flip: true });
    },
  },

  /* 46. Trail Badge — круглая нашивка: горы внутри кольца, заголовок по дуге сверху, подпись снизу */
  {
    id: 'badge', name: 'Trail Badge', note: 'Круглая нашивка: горы, текст по дуге сверху и снизу', font: 'bigshoulders', aux: ['spacemono'],
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#ffffff', acc: '#f1c94a' }, { fg: '#111111', acc: '#e8553a' }, { fg: '#f4efe0', acc: '#7fd1a8' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H); grade(ctx, 0, 0, W, H, { contrast: 1.06, bright: pal.fg === '#111111' ? 12 : -26 });
      const light = pal.fg === '#111111';
      const cx = W / 2, cy = posFrac(c, 0.5, { top: 0.36, mid: 0.5, bot: 0.64 }) * H, R = Math.min(W, H) * 0.38;
      ctx.fillStyle = light ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.strokeStyle = pal.fg; ctx.lineWidth = 7 * u; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.arc(cx, cy, R * 0.66, 0, 7); ctx.stroke();
      drawVec(ctx, 'mountains', cx - R * 0.5, cy - R * 0.3, R * 1.0, R * 0.55, { ink: pal.fg, acc: pal.acc, bg: light ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.25)', lw: 4 * u });
      drawVec(ctx, 'sun', cx - R * 0.14, cy - R * 0.5, R * 0.28, R * 0.28, { ink: pal.fg, acc: pal.acc, bg: 'rgba(0,0,0,0)', lw: 2 * u });
      const arc = (txt, r, dir, font) => {
        ctx.font = font; const ws = [...txt].map((ch) => ctx.measureText(ch).width + 3 * u), total = ws.reduce((a, b) => a + b, 0) / r;
        let t = -total / 2;
        [...txt].forEach((ch, i) => {
          const a = t + ws[i] / r / 2; t += ws[i] / r;
          ctx.save(); ctx.translate(cx, cy); ctx.textAlign = 'center';
          if (dir > 0) { ctx.rotate(a); ctx.textBaseline = 'alphabetic'; ctx.fillText(ch, 0, -r); } else { ctx.rotate(-a); ctx.textBaseline = 'top'; ctx.fillText(ch, 0, r); }
          ctx.restore();
        });
      };
      const ring = R * 0.83, top = oneLine(c.text).toUpperCase();
      let ts = R * 0.3; ctx.font = c.fm(ts, 800); { const w = [...top].reduce((a, ch) => a + ctx.measureText(ch).width + 3 * u, 0); const maxArc = Math.PI * 1.25 * ring; if (w > maxArc) ts *= maxArc / w; }
      c.layer(() => { ctx.fillStyle = pal.fg; arc(top, ring - ts * 0.78, 1, c.fm(ts, 800)); });
      if (!c.hidden) { ctx.fillStyle = pal.acc; arc((c.sub || 'EST. 2026').toUpperCase(), ring - R * 0.04, -1, fontCss('spacemono', R * 0.12, 700)); }
    },
  },

  /* ================= v18: пять авторских шаблонов по трендам 2026–2027 ================= */

  /* 47. Zine Collage — зин-коллаж: рваные фото, скотч, рукописная пометка, буквы-«вырезки» на бумажных плашках */
  {
    id: 'zine', name: 'Zine Collage', note: 'Рваные фото, скотч, рукопись, буквы-вырезки; фото поверх букв или под ними', font: 'anton', aux: ['caveat', 'instrument'], art: true,
    positions: ['top', 'mid', 'bot'],
    pals: [{ bg: '#e9e2d3', fg: '#141414', acc: '#e5412d' }, { bg: '#d9e2ee', fg: '#14213d', acc: '#ffb800' }, { bg: '#f1d4da', fg: '#2a1a1d', acc: '#2e5bff' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.14);
      const px = W * 0.1, py = H * 0.17, pw = W * 0.64, ph = H * 0.5;
      const cy = posFrac(c, 0.74, { top: 0.12, mid: 0.5, bot: 0.8 }) * H;
      const art = () => {
        const tornPhoto = (cx, cyy, w, h, rot, seed, fx, fy, zoom) => {
          ctx.save(); ctx.translate(cx, cyy); ctx.rotate(rot);
          ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 16 * u; ctx.shadowOffsetY = 7 * u;
          ctx.fillStyle = '#fbfaf5'; ctx.fill(tornPath(mulberry32(seed), -w / 2, -h / 2, w, h, 12 * u));
          ctx.shadowColor = 'transparent';
          const m = 14 * u, ip = tornPath(mulberry32(seed + 9), -w / 2 + m, -h / 2 + m, w - m * 2, h - m * 2, 5 * u);
          ctx.clip(ip);
          try { ctx.filter = 'contrast(1.08) saturate(1.12)'; } catch (e) { /* без фильтра */ }
          coverRect(ctx, photo, -w / 2 + m, -h / 2 + m, w - m * 2, h - m * 2, fx, fy, zoom);
          ctx.restore();
        };
        tornPhoto(px + pw / 2, py + ph / 2, pw, ph, -0.045, c.seed + 3, 0.5, 0.45, 1);
        tornPhoto(W * 0.74, py + ph * 0.86, W * 0.34, H * 0.22, 0.07, c.seed + 11, 0.7, 0.3, 1.8);
        ctx.save(); ctx.fillStyle = 'rgba(255,214,90,.78)';
        [[px + pw * 0.08, py - 6 * u, -0.5], [px + pw * 0.92, py + 4 * u, 0.55], [W * 0.62, py + ph * 0.74, 0.4]].forEach(([x, y, r]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillRect(-W * 0.07, -12 * u, W * 0.14, 24 * u); ctx.restore(); });
        ctx.restore();
        drawVec(ctx, 'burst', W * 0.8, py - H * 0.05, W * 0.16, W * 0.16, { ink: pal.fg, acc: pal.acc, bg: '#fff', lw: 3.5 * u, rot: 0.2 });
        if (!c.hidden) {
          ctx.save(); ctx.translate(W * 0.88, py + H * 0.03); ctx.rotate(0.2); ctx.fillStyle = pal.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = fontCss('caveat', W * 0.045, 700); ctx.fillText((c.sub || pick(dr, ['new!', 'wow', 'yes', 'drop'])).slice(0, 10), 0, 0); ctx.restore();
        }
        drawVec(ctx, 'arrow', W * 0.1, py + ph + H * 0.015, W * 0.2, W * 0.08, { ink: pal.fg, acc: pal.fg, bg: 'rgba(0,0,0,0)', lw: 5 * u, rot: -0.35 });
      };
      const txt = () => c.layer(() => {
        const text = oneLine(c.text), words = text.split(' ').filter(Boolean), maxW = W * 0.86;
        let size = 190 * u, lines = [];
        for (let k = 0; k < 40; k++) {
          ctx.font = c.fm(size, 400); const cw = (ch) => ctx.measureText(ch).width + size * 0.26;
          lines = []; let cur = [];
          words.forEach((w) => { const trial = [...cur, w], wd = trial.join(' ').split('').reduce((a, ch) => a + cw(ch), 0); if (wd > maxW && cur.length) { lines.push(cur.join(' ')); cur = [w]; } else cur = trial; });
          if (cur.length) lines.push(cur.join(' '));
          const wide = Math.max(...lines.map((l) => l.split('').reduce((a, ch) => a + cw(ch), 0)));
          if (lines.length <= 3 && wide <= maxW) break; size *= 0.92;
        }
        const lh = size * 1.12, top = cy - (lines.length * lh) / 2, chips = [pal.fg, pal.acc, '#ffffff', pal.bg], rd = mulberry32(c.seed * 13 + 5);
        lines.forEach((ln, li) => {
          ctx.font = c.fm(size, 400); const cw = (ch) => ctx.measureText(ch).width + size * 0.26;
          const total = ln.split('').reduce((a, ch) => a + cw(ch), 0); let x = (W - total) / 2;
          for (const ch of ln) {
            const w = cw(ch);
            if (ch !== ' ') {
              const bgc = chips[Math.floor(rd() * 4)], rot = (rd() - 0.5) * 0.16, alt = rd() < 0.3;
              ctx.save(); ctx.translate(x + w / 2, top + lh * (li + 0.5) + (rd() - 0.5) * size * 0.08); ctx.rotate(rot);
              ctx.fillStyle = bgc; ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 6 * u; ctx.shadowOffsetY = 3 * u;
              ctx.fillRect(-w / 2, -size * 0.58, w, size * 1.12); ctx.shadowColor = 'transparent';
              ctx.fillStyle = isDark(bgc) ? '#f6f1e6' : '#141414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.font = alt ? fontCss('instrument', size * 1.08, 400) : c.fm(size, 400); ctx.fillText(ch, 0, size * 0.04); ctx.restore();
            }
            x += w;
          }
        });
      });
      depthStack(c, [px, py, pw, ph + H * 0.1], art, txt);
    },
  },

  /* 48. Pixel Terminal — low-fi: битмап-фото с дизерингом в окне старой ОС, строка команды с курсором */
  {
    id: 'pixel', name: 'Pixel Terminal', note: 'Low-fi: фото в битмап-дизеринге, окно старой ОС, курсор', font: 'pixelify', aux: ['pixel'],
    positions: [],
    pals: [{ bg: '#c9d6ff', fg: '#0b0b3a', acc: '#ff4fa3' }, { bg: '#0b0f0a', fg: '#7dff6a', acc: '#7dff6a' }, { bg: '#fdf0d5', fg: '#1a1a1a', acc: '#ff5a1f' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal, textOnly } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
      const dk = isDark(pal.bg), dark = dk ? pal.bg : pal.fg, light = dk ? pal.fg : mixHex(pal.bg, '#ffffff', 0.4);
      const wx = W * 0.07, wy = H * 0.07, ww = W * 0.86, wh = H * 0.62, bar = 46 * u, bw = Math.max(2, 4 * u);
      ctx.fillStyle = pal.fg; ctx.fillRect(wx + 14 * u, wy + 14 * u, ww, wh);
      ctx.fillStyle = pal.bg; ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = pal.fg; ctx.lineWidth = bw; ctx.strokeRect(wx, wy, ww, wh);
      ctx.fillStyle = pal.fg; ctx.fillRect(wx, wy, ww, bar);
      ctx.fillStyle = pal.bg; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = fontCss('pixel', 18 * u, 400); ctx.fillText('LETTERS.EXE', wx + 18 * u, wy + bar / 2 + 1);
      [0, 1, 2].forEach((i) => { ctx.fillStyle = i === 2 ? pal.acc : pal.bg; ctx.fillRect(wx + ww - (3 - i) * 34 * u, wy + bar / 2 - 10 * u, 20 * u, 20 * u); });
      const ax = wx + bw + 12 * u, ay = wy + bar + 12 * u, aw = ww - bw * 2 - 24 * u, ah = wh - bar - bw - 24 * u;
      const p = Math.max(3, Math.round(6 * u)), sw = Math.max(8, Math.floor(aw / p)), sh = Math.max(8, Math.floor(ah / p));
      if (!textOnly) {
        const sm = document.createElement('canvas'); sm.width = sw; sm.height = sh; const sx = sm.getContext('2d', { willReadFrequently: true });
        coverRect(sx, photo, 0, 0, sw, sh);
        const id = sx.getImageData(0, 0, sw, sh), d = id.data, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        const pc = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], dc = pc(mixHex(dark, '#000000', 0)), lc = pc(mixHex(light, '#000000', 0));
        for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
          const i = (y * sw + x) * 4, l = ((0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255 - 0.5) * 1.25 + 0.5, on = l > (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
          const col = on ? lc : dc; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
        }
        sx.putImageData(id, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(sm, ax, ay, sw * p, sh * p); ctx.restore();
        ctx.strokeStyle = pal.fg; ctx.lineWidth = bw; ctx.strokeRect(ax, ay, sw * p, sh * p);
      }
      const L = layoutBlock(ctx, (s) => c.fm(s, 700), '> ' + oneLine(c.text), W * 0.86, 120 * u, 28 * u, 2);
      const lh = L.size * 1.1, ty = H * 0.745;
      c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = c.fm(L.size, 700);
        L.lines.forEach((ln, i) => ctx.fillText(ln, W * 0.07, ty + L.size * 0.8 + lh * i));
        const last = L.lines[L.lines.length - 1]; ctx.fillStyle = pal.acc; ctx.fillRect(W * 0.07 + ctx.measureText(last).width + L.size * 0.15, ty + lh * (L.lines.length - 1) + L.size * 0.1, L.size * 0.5, L.size * 0.8);
      });
      if (!c.hidden) {
        const by = H * 0.925, bh = 28 * u, segs = 20, done = 6 + Math.floor(dr() * 12);
        ctx.strokeStyle = pal.fg; ctx.lineWidth = bw * 0.7; ctx.strokeRect(W * 0.07, by, W * 0.62, bh);
        for (let i = 0; i < segs; i++) { ctx.fillStyle = i < done ? pal.acc : 'rgba(0,0,0,0)'; if (i < done) ctx.fillRect(W * 0.07 + 5 * u + i * ((W * 0.62 - 10 * u) / segs), by + 5 * u, (W * 0.62 - 10 * u) / segs - 3 * u, bh - 10 * u); }
        ctx.fillStyle = pal.fg; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.font = fontCss('pixel', 20 * u, 400); ctx.fillText((c.sub || Math.round((done / segs) * 100) + '%').toUpperCase().slice(0, 14), W * 0.93, by + bh / 2);
      }
    },
  },

  /* 49. Puffy Gloss — надутые глянцевые буквы с хромовым бликом на насыщенном фото, искры-«стразы» */
  {
    id: 'puffy', name: 'Puffy Gloss', note: 'Надутые глянцевые буквы, искры; искры перед буквами или за ними', font: 'chango', art: true,
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#2a0a4a', acc: '#ff7ad9' }, { fg: '#06324a', acc: '#6ee7ff' }, { fg: '#3a1200', acc: '#ffd23f' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H); grade(ctx, 0, 0, W, H, { gray: -0.3, contrast: 1.1, bright: -6 });
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text), W * 0.9, 270 * u, 60 * u, 3);
      const lh = L.size * 0.96, th = L.lines.length * lh, cy = posFrac(c, 0.5, { top: 0.28, mid: 0.5, bot: 0.74 }) * H;
      const art = () => {
        const s = Math.min(W, H);
        [[0.1, -0.05, 0.2, -0.2], [0.78, 0.0, 0.14, 0.3], [0.05, 0.12, 0.09, 0.1], [0.84, 0.15, 0.2, -0.1]].forEach(([fx, fy, fs, r]) => {
          const x = W * fx, y = cy - th / 2 + th * fy - s * fs * 0.4;
          drawVec(ctx, 'sparkle', x, y + (fy > 0.05 ? th * 0.7 : 0), s * fs, s * fs, { ink: '#ffffff', acc: '#ffffff', bg: '#fff', lw: 2 * u, rot: r });
        });
      };
      const txt = () => c.layer(() => {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 400); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const g = ctx.createLinearGradient(0, cy - th / 2, 0, cy + th / 2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.2, mixHex(pal.acc, '#ffffff', 0.55)); g.addColorStop(0.48, pal.acc); g.addColorStop(0.5, mixHex(pal.acc, '#000000', 0.12)); g.addColorStop(1, mixHex(pal.acc, '#000000', 0.38));
        const draws = (fn) => L.lines.forEach((ln, i) => fn(ln, W / 2, cy - th / 2 + lh * (i + 0.5)));
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 20 * u; ctx.shadowOffsetY = 12 * u; ctx.strokeStyle = pal.fg; ctx.lineWidth = L.size * 0.2; draws((t, x, y) => ctx.strokeText(t, x, y)); ctx.restore();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = L.size * 0.1; draws((t, x, y) => ctx.strokeText(t, x, y));
        ctx.fillStyle = g; draws((t, x, y) => ctx.fillText(t, x, y));
      });
      depthStack(c, [0, cy - th / 2 - H * 0.1, W, th + H * 0.2], art, txt);
    },
  },

  /* 50. Editorial Grid — строгая сетка: гарнитурный заголовок заходит на фото или прячется за ним, оглавление, номер выпуска */
  {
    id: 'editorial', name: 'Editorial Grid', note: 'Сетка, оглавление, номер выпуска; заголовок поверх фото или под ним', font: 'instrument', aux: ['spacemono'], art: true,
    positions: ['top', 'mid', 'bot'],
    pals: [{ bg: '#f4f1ea', fg: '#141414', acc: '#e5412d' }, { bg: '#e3e7ea', fg: '#0f1c26', acc: '#2b59ff' }, { bg: '#1a1a1a', fg: '#f1ede4', acc: '#ffb340' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c, dr = mulberry32(c.seed * 31 + 7);
      ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H); grain(ctx, W, H, 0.05);
      const gx = W * 0.05, gw = W * 0.9, col = gw / 6, hl = Math.max(1, u * 1.2);
      ctx.fillStyle = pal.fg; ctx.globalAlpha = 0.14; for (let i = 0; i <= 6; i++) ctx.fillRect(gx + col * i, H * 0.04, hl, H * 0.92); ctx.globalAlpha = 1;
      ctx.fillRect(gx, H * 0.075, gw, hl); ctx.fillRect(gx, H * 0.945, gw, hl);
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = fontCss('spacemono', 21 * u, 700);
      const parts = c.sub && !c.hidden ? subParts(c.sub) : [];
      if (!c.hidden) {
        ctx.fillText('No.' + String(1 + (c.seed % 28)).padStart(2, '0'), gx, H * 0.052); ctx.textAlign = 'center'; ctx.fillText((parts[0] || 'SS ' + (26 + (c.seed % 2))).toUpperCase(), W / 2, H * 0.052);
        ctx.textAlign = 'right'; ctx.fillText('LETTERS', gx + gw, H * 0.052);
        ctx.textAlign = 'left'; ctx.font = fontCss('spacemono', 18 * u, 400); ctx.fillText('01 / 12', gx, H * 0.97); ctx.textAlign = 'right'; ctx.fillText('→', gx + gw, H * 0.97);
        const items = (parts.length > 1 ? parts.slice(1, 7) : ['Mood', 'Material', 'People', 'Place', 'Notes']);
        ctx.textAlign = 'left'; ctx.font = fontCss('spacemono', 20 * u, 700);
        items.forEach((t, i) => { const y = H * 0.14 + i * 44 * u; ctx.fillStyle = pal.acc; ctx.fillText(String(i + 1).padStart(2, '0'), gx + 6 * u, y); ctx.fillStyle = pal.fg; ctx.fillText(t.toUpperCase().slice(0, 12), gx + 54 * u, y); ctx.globalAlpha = 0.14; ctx.fillRect(gx, y + 22 * u, col * 1.9, hl); ctx.globalAlpha = 1; });
      }
      const bx = gx + col * 2, by = H * 0.115, bw2 = col * 4, bh = H * 0.56;
      const cy = posFrac(c, 0.74, { top: 0.28, mid: 0.52, bot: 0.8 }) * H;
      const L = layoutBlock(ctx, (s) => c.fm(s, 400), oneLine(c.text), gw, 250 * u, 60 * u, 2);
      const lh = L.size * 0.92, th = L.lines.length * lh;
      const art = () => {
        ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw2, bh); ctx.clip(); coverRect(ctx, photo, bx, by, bw2, bh); ctx.restore();
        grade(ctx, bx, by, bw2, bh, { contrast: 1.04, bright: 2 });
        drawVec(ctx, 'sparkle', bx + bw2 - col * 0.55, by - col * 0.3, col * 0.9, col * 0.9, { ink: pal.fg, acc: pal.acc, bg: pal.bg, lw: 2.5 * u, rot: 0.2 });
        if (!c.hidden) { ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.font = fontCss('spacemono', 14 * u, 400); wrapWords(ctx, ctx.font, 'FIG. 01 — ' + lorem(dr, 6).toUpperCase(), bw2 * 0.6).slice(0, 2).forEach((ln, k) => ctx.fillText(ln, bx + bw2 - 12 * u, by + 28 * u + k * 18 * u)); }
      };
      const txt = () => c.layer(() => {
        ctx.fillStyle = pal.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 400); trk(ctx, -L.size * 0.03);
        L.lines.forEach((ln, i) => ctx.fillText(ln, gx, cy - th / 2 + lh * (i + 0.5)));
      });
      depthStack(c, [bx, by, bw2, bh], art, txt);
    },
  },

  /* 51. Dark Chrome — тёмная готика: хромовый заголовок со свечением, красная подсветка, искры и тонкая рамка */
  {
    id: 'darkchrome', name: 'Dark Chrome', note: 'Готика и хром на тёмном фото, искры перед буквами или за ними', font: 'unifraktur', aux: ['spacemono'], art: true,
    positions: ['top', 'mid', 'bot'],
    pals: [{ fg: '#e9edf2', acc: '#c1121f' }, { fg: '#f6e7c1', acc: '#a8741a' }, { fg: '#dfe7ff', acc: '#3b4bff' }],
    draw(c) {
      const { ctx, W, H, u, photo, pal } = c;
      coverRect(ctx, photo, 0, 0, W, H); grade(ctx, 0, 0, W, H, { gray: 0.4, contrast: 1.2, bright: -62, tint: [255, 215, 215] });
      const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.15, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.8)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      const m = W * 0.035; ctx.strokeStyle = pal.acc; ctx.globalAlpha = 0.8; ctx.lineWidth = Math.max(1, 2 * u); ctx.strokeRect(m, m, W - m * 2, H - m * 2); ctx.globalAlpha = 1;
      ctx.fillStyle = pal.fg; ctx.font = fontCss('spacemono', 22 * u, 700); ctx.textBaseline = 'middle';
      [[m * 1.8, m * 1.8], [W - m * 1.8, m * 1.8], [m * 1.8, H - m * 1.8], [W - m * 1.8, H - m * 1.8]].forEach(([x, y]) => { ctx.textAlign = 'center'; ctx.fillText('+', x, y); });
      if (!c.hidden) { ctx.textAlign = 'center'; drawSpaced(ctx, 'EST. 2026', W / 2, H * 0.075, 8 * u, 'center'); drawSpaced(ctx, (c.sub || 'NO LIGHT NO SOUND').toUpperCase().slice(0, 28), W / 2, H * 0.93, 8 * u, 'center'); }
      const L = layoutBlock(ctx, (s) => c.fm(s, 700), oneLine(c.text), W * 0.84, 250 * u, 60 * u, 3);
      const lh = L.size * 0.98, th = L.lines.length * lh, cy = posFrac(c, 0.5, { top: 0.3, mid: 0.5, bot: 0.72 }) * H;
      const art = () => {
        const s = Math.min(W, H);
        [[0.14, 0.18, 0.15, 0], [0.8, 0.3, 0.1, 0.2], [0.7, 0.9, 0.17, 0], [0.22, 0.88, 0.08, 0]].forEach(([fx, fy, fs]) => drawVec(ctx, 'sparkle', W * fx - s * fs / 2, cy - th / 2 + th * (fy - 0.2) - s * fs / 2, s * fs, s * fs, { ink: pal.fg, acc: pal.fg, bg: pal.fg, lw: 1.5 * u }));
      };
      const txt = () => c.layer(() => {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = c.fm(L.size, 700);
        const g = ctx.createLinearGradient(0, cy - th / 2, 0, cy + th / 2);
        g.addColorStop(0, pal.fg); g.addColorStop(0.34, mixHex(pal.fg, '#8a93a3', 0.55)); g.addColorStop(0.5, '#23272f'); g.addColorStop(0.53, mixHex(pal.fg, '#6f7888', 0.5)); g.addColorStop(1, pal.fg);
        ctx.save(); ctx.shadowColor = pal.acc; ctx.shadowBlur = 36 * u; ctx.fillStyle = g;
        L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cy - th / 2 + lh * (i + 0.5))); ctx.restore();
        ctx.fillStyle = g; L.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cy - th / 2 + lh * (i + 0.5)));
      });
      depthStack(c, [0, cy - th / 2 - H * 0.1, W, th + H * 0.2], art, txt);
    },
  },
];

/* ---------- свои надписи: свободные текстовые блоки поверх любого шаблона ---------- */
export const newBlockId = () => 'b' + Math.random().toString(36).slice(2, 8);
export function makeBlock(patch = {}) {
  return Object.assign({ id: newBlockId(), text: 'Текст', x: 0.5, y: 0.5, s: 0.1, r: 0, font: '', color: '', mode: 'fill', sw: 4, align: 'center', upper: false, sp: 0, lh: 1.05, op: 1, box: '', shadow: false }, patch);
}
const blockFont = (b, fontId, s) => fontCss(b.font || fontId, s);
function blockLayout(ctx, b, W, fontId) {
  const s = Math.max(4, b.s * W);
  const txt = b.upper ? (b.text || '').toUpperCase() : (b.text || '');
  const lines = txt.split('\n');
  ctx.font = blockFont(b, fontId, s);
  const sp = (b.sp || 0) * s;
  const ws = lines.map((l) => ctx.measureText(l).width + sp * Math.max(0, [...l].length - 1));
  const lh = s * (b.lh || 1.05);
  return { s, lines, ws, lh, w: Math.max(1, ...ws), h: Math.max(1, lines.length) * lh, sp };
}
function drawBlock(ctx, b, c) {
  const { W, H, u } = c;
  const L = blockLayout(ctx, b, W, c.fontId);
  const color = b.color || (c.pal && c.pal.fg) || '#ffffff';
  const pad = b.box ? L.s * 0.3 : 0;
  ctx.save();
  ctx.translate(b.x * W, b.y * H); ctx.rotate(b.r || 0);
  ctx.globalAlpha = b.op == null ? 1 : clamp(b.op, 0, 1);
  if (b.box) { ctx.fillStyle = b.box; rr(ctx, -L.w / 2 - pad, -L.h / 2 - pad * 0.55, L.w + pad * 2, L.h + pad * 1.1, L.s * 0.18); ctx.fill(); }
  if (b.shadow) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = L.s * 0.22; ctx.shadowOffsetY = L.s * 0.05; }
  ctx.fillStyle = color; ctx.font = blockFont(b, c.fontId, L.s); ctx.textBaseline = 'middle';
  const rng = mulberry32((hash(b.id || 'b') + hash(b.text || '')) >>> 0);
  const txo = { spec: specFor(b.font || c.fontId), rng, words: {}, hasWords: false, keys: new Set(), hits: null, main: ctx, layerM: new DOMMatrix(), W, H };
  const un = installPaint(ctx, b.mode || 'fill', (b.sw || 4) * u, txo);
  const al = b.align || 'center';
  L.lines.forEach((ln, i) => {
    const y = -L.h / 2 + L.lh * (i + 0.5);
    const x = al === 'left' ? -L.w / 2 : al === 'right' ? L.w / 2 : 0;
    if (L.sp) drawSpaced(ctx, ln, x, y, L.sp, al);
    else { ctx.textAlign = al; ctx.fillText(ln, x, y); }
  });
  un();
  ctx.restore();
  return { id: b.id, cx: b.x * W, cy: b.y * H, w: L.w + pad * 2, h: L.h + pad * 1.1, r: b.r || 0 };
}
/* разбить блок на отдельные слова, сохранив положение каждого слова на странице */
export function splitBlock(b, W, H, fontId) {
  const x = mk(10, 10).getContext('2d');
  const L = blockLayout(x, b, W, fontId);
  const cos = Math.cos(b.r || 0), sin = Math.sin(b.r || 0), out = [];
  x.font = blockFont(b, fontId, L.s);
  const space = x.measureText(' ').width + L.sp;
  L.lines.forEach((ln, i) => {
    const words = ln.split(/\s+/).filter(Boolean);
    const wd = words.map((w) => x.measureText(w).width + L.sp * Math.max(0, [...w].length - 1));
    const total = wd.reduce((a, v) => a + v, 0) + space * Math.max(0, words.length - 1);
    const al = b.align || 'center';
    let cx = al === 'left' ? -L.w / 2 : al === 'right' ? L.w / 2 - total : -total / 2;
    const ly = -L.h / 2 + L.lh * (i + 0.5);
    words.forEach((w, j) => {
      const lx = cx + wd[j] / 2; cx += wd[j] + space;
      out.push(Object.assign({}, b, { id: newBlockId(), text: w, upper: false, align: 'center', x: b.x + (lx * cos - ly * sin) / W, y: b.y + (lx * sin + ly * cos) / H }));
    });
  });
  return out;
}
/* объединить блоки в один: текст в порядке чтения, положение — центр масс */
export function mergeBlocks(list) {
  const a = [...list].sort((p, q) => (Math.abs(p.y - q.y) < 0.03 ? p.x - q.x : p.y - q.y));
  const rows = []; a.forEach((b) => { const last = rows[rows.length - 1]; if (last && Math.abs(last.y - b.y) < 0.03) last.items.push(b); else rows.push({ y: b.y, items: [b] }); });
  const text = rows.map((r) => r.items.map((b) => (b.upper ? b.text.toUpperCase() : b.text)).join(' ')).join('\n');
  const cx = a.reduce((s, b) => s + b.x, 0) / a.length, cy = a.reduce((s, b) => s + b.y, 0) / a.length;
  return Object.assign({}, a[0], { id: newBlockId(), text, upper: false, x: cx, y: cy, r: 0, align: 'center' });
}

/* ---------- публичный рендер ---------- */
export const paperOf = (state, style) => ((state.paper || {})[style.id] != null ? state.paper[style.id] : style.paper || 0);
export const hasPhotoBg = (s) => !!s.flatOk || !s.pals.some((p) => p.bg);
export const accentKey = (s) => ['acc', 'line', 'hl', 'stain'].find((k) => k in s.pals[0]) || null;
const HIDDEN = '​';
function flatCanvas(w, h, color) {
  const cv = mk(w, h), x = cv.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, w, h); grain(x, w, h, 0.1);
  return cv;
}

/* ---------- наложение текстур и своих фото (режимы смешивания как в Photoshop / Figma) ---------- */
export const BLEND = [
  ['source-over', 'Обычный'], ['multiply', 'Умножение'], ['screen', 'Экран'], ['overlay', 'Перекрытие'], ['soft-light', 'Мягкий свет'], ['hard-light', 'Жёсткий свет'],
  ['darken', 'Затемнение'], ['lighten', 'Замена светлым'], ['color-dodge', 'Осветление основы'], ['color-burn', 'Затемнение основы'],
  ['difference', 'Разница'], ['exclusion', 'Исключение'], ['hue', 'Тон'], ['saturation', 'Насыщенность'], ['color', 'Цветность'], ['luminosity', 'Яркость'],
];
export const TEXTURES = [
  { id: 'rough', src: 'textures/rough.jpg', label: 'Шершавая' },
  { id: 'scan', src: 'textures/scan.jpg', label: 'Скан' },
  { id: 'graphite', src: 'textures/graphite.jpg', label: 'Графит' },
  { id: 'crease', src: 'textures/crease.jpg', label: 'Мятая' },
  { id: 'tissue', src: 'textures/tissue.jpg', label: 'Калька' },
];
const texImgs = new Map(); let texOnLoad = null;
export function onTextureLoad(fn) { texOnLoad = fn; }
export function registerTexture(key, img) { texImgs.set(key, img); }
export function textureSource(key) { return texImgs.get(key) || null; }
function getTex(src) {
  if (texImgs.has(src)) return texImgs.get(src);
  if (src.startsWith('user:')) return null;
  texImgs.set(src, null);
  const im = new Image(); im.onload = () => { texImgs.set(src, im); if (texOnLoad) texOnLoad(); }; im.onerror = () => texImgs.delete(src); im.src = src;
  return null;
}
export function makeLayer(src, name) {
  return { id: 'l' + Math.random().toString(36).slice(2, 8), src, name: name || 'Слой', mode: 'multiply', op: 85, fit: 'cover', scale: 100, x: 0, y: 0, rot: 0, flip: false, inv: false, hide: false };
}
export function drawLayers(ctx, W, H, layers) {
  (layers || []).forEach((L) => {
    if (L.hide || !(L.op > 0)) return;
    const img = getTex(L.src); if (!img) return;
    const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight; if (!iw || !ih) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.globalCompositeOperation = L.mode || 'source-over'; ctx.globalAlpha = Math.max(0, Math.min(1, L.op / 100));
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.translate(W / 2 + (L.x || 0) / 100 * W, H / 2 + (L.y || 0) / 100 * H);
    ctx.rotate((L.rot || 0) * Math.PI / 180);
    ctx.scale(L.flip ? -1 : 1, 1);
    const k = (L.scale || 100) / 100;
    if (L.inv && 'filter' in ctx) ctx.filter = 'invert(1)';
    if (L.fit === 'tile') {
      const t = Math.max(W / 3, 1) * k, sc = t / iw, pat = ctx.createPattern(img, 'repeat');
      if (pat) { ctx.scale(sc, sc); ctx.fillStyle = pat; const R = Math.hypot(W, H) / sc; ctx.fillRect(-R, -R, R * 2, R * 2); }
    } else {
      const base = (L.fit === 'contain' ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih)) * k;
      /* при повороте закрываем весь кадр */
      const cover = L.fit === 'contain' ? 1 : (L.rot ? 1 + Math.abs(Math.sin(2 * (L.rot || 0) * Math.PI / 180)) * 0.5 : 1);
      ctx.drawImage(img, -iw * base * cover / 2, -ih * base * cover / 2, iw * base * cover, ih * base * cover);
    }
    ctx.restore();
  });
}

export function render(canvas, state, W, styleId = state.styleId, opts = {}) {
  const style = STYLES.find((s) => s.id === styleId);
  const [rw, rh] = RATIOS[state.ratio] || RATIOS['4:5'];
  const H = Math.round((W * rh) / rw);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const id = style.id;
  setGate(ctx, !!state.textOnly);
  const mix = state.seed + ((state.variants || {})[id] || 0);
  const seed = (mix * 7919 + hash(id)) >>> 0;
  const rng = mulberry32(seed);
  const pinned = (state.colors || {})[id];
  const ci = pinned != null ? pinned % style.pals.length : mix === 0 ? 0 : (seed >>> 5) % style.pals.length;
  const cu = (state.custom || {})[id] || {};
  const pal = Object.assign({}, style.pals[ci], cu);
  if (cu.bg && pal.ink && !cu.ink) { pal.ink = isDark(cu.bg) ? '#f2f2ee' : '#0b0b0b'; pal.inv = isDark(cu.bg); }
  const fullPhoto = !style.flatOk && !style.pals.some((p) => p.bg);
  let photo = state.photo;
  const flatAll = fullPhoto && cu.flat && !!cu.bg;
  if (flatAll) photo = flatCanvas(photo.width, photo.height, cu.bg);
  if (state.textOnly) photo = mk(photo.width, photo.height);
  KEEP_ORIG = !!state.origColor || flatAll;
  const fontId = (state.fonts || {})[id] || state.globalFont || style.font;
  const tr = Object.assign({ dx: 0, dy: 0, k: 1, r: 0 }, (state.tr || {})[id] || {});
  const aspect = H / W, u = (W / 1080) * (aspect < 0.9 ? Math.max(0.5, aspect * 0.98) : 1);  /* в горизонтальных форматах кегль и отступы уменьшаются */
  const mode = (state.modes || {})[id] || 'fill';
  const lw = ((state.strokeW || {})[id] || 4) * u;
  const words = (state.words || {})[id] || {};
  const hidden = !!((state.tpl || {})[id] || {}).hide;
  const rawText = (state.text || '') + ' ' + (state.sub || '');
  const keys = new Set(rawText.split(/\s+/).map(wordKey).filter(Boolean));
  let layerM = new DOMMatrix();
  if (tr.dx || tr.dy || tr.k !== 1 || tr.r) layerM = layerM.translate(W / 2 + tr.dx * W, H / 2 + tr.dy * H).rotate((tr.r * 180) / Math.PI).scale(tr.k).translate(-W / 2, -H / 2);
  const hits = opts.hits ? [] : null;
  const txo = {
    spec: specFor(fontId), rng: mulberry32((hash(fontId) + seed) >>> 0),
    words, hasWords: Object.keys(words).length > 0, keys, hits, main: ctx, layerM, W, H,
  };
  const c = {
    ctx, W, H, u, photo, txo, hidden,
    text: hidden ? HIDDEN : (state.text || '').trim() || 'Letters',
    sub: hidden ? '' : (state.sub || '').trim(),
    pal, palIndex: ci, rng,
    pos: ((state.pos || {})[id]) || null,
    depth: ((state.depth || {})[id]) || style.depth || 'front', textOnly: !!state.textOnly,
    seed: mix, mode, lw,
    fm: (s, w) => fontCss(fontId, s, fontId === style.font ? w : undefined),
    layer(fn) {
      ctx.save();
      if (tr.dx || tr.dy || tr.k !== 1 || tr.r) {
        ctx.translate(W / 2 + tr.dx * W, H / 2 + tr.dy * H);
        ctx.rotate(tr.r); ctx.scale(tr.k, tr.k);
        ctx.translate(-W / 2, -H / 2);
      }
      const un = installPaint(ctx, mode, lw, c.txo);
      try { fn(); } finally { un(); ctx.restore(); }
    },
  };
  ctx.save();
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  style.draw(c);
  ctx.restore();
  /* свои надписи поверх шаблона */
  const boxes = [];
  const bl = ((state.blocks || {})[id]) || [];
  bl.forEach((b) => { ctx.save(); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; boxes.push(drawBlock(ctx, b, { W, H, u, pal, fontId })); ctx.restore(); });
  if (!state.textOnly) drawLayers(ctx, W, H, ((state.layers || {})[id]) || []);
  return { palIndex: ci, pals: style.pals, pal, fontId, hits: hits || [], boxes, W, H };
}

/* ---------- стили фото ---------- */
export const LOOKS = [
  { id: 'orig', label: 'Оригинал' },
  { id: 'film', label: 'Плёнка' },
  { id: 'bw', label: 'Ч/Б зерно' },
  { id: 'xerox', label: 'Ксерокс' },
  { id: 'flash', label: 'Вспышка' },
  { id: 'faded', label: 'Матовый' },
];

export function applyLook(src, look) {
  if (!src || look === 'orig') return src;
  const k = Math.min(1, 1400 / Math.max(src.width, src.height));
  const w = Math.round(src.width * k), h = Math.round(src.height * k);
  const cv = mk(w, h), x = cv.getContext('2d', { willReadFrequently: true });
  x.drawImage(src, 0, 0, w, h);
  const id = x.getImageData(0, 0, w, h), d = id.data;
  const rng = mulberry32(11), cx = w / 2, cy = h / 2, maxd = Math.hypot(cx, cy);
  for (let p = 0, i = 0; i < d.length; i += 4, p++) {
    const px = p % w, py = (p / w) | 0;
    const t = Math.hypot(px - cx, py - cy) / maxd, t2 = t * t;
    let r = d[i], g = d[i + 1], b = d[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    const n = rng() - 0.5;
    if (look === 'film') {
      const v = 1 - 0.3 * t2;
      r = ((r - 128) * 1.05 + 128 + 8) * 0.92 + 16 + n * 30; g = ((g - 128) * 1.05 + 128 + 2) * 0.92 + 14 + n * 30; b = ((b - 128) * 1.05 + 128 - 8) * 0.9 + 14 + n * 30;
      r *= v; g *= v; b *= v;
    } else if (look === 'bw') {
      const v = ((l - 128) * 1.35 + 128 + n * 52) * (1 - 0.35 * t2);
      r = g = b = v;
    } else if (look === 'xerox') {
      const v = (l - 125) * 2.3 + 128 + n * 44;
      r = g = b = v;
    } else if (look === 'flash') {
      const v = 1.08 - 0.6 * t2;
      r = (l + (r - l) * 1.3 - 128) * 1.25 + 138; g = (l + (g - l) * 1.3 - 128) * 1.25 + 138; b = (l + (b - l) * 1.3 - 128) * 1.25 + 138;
      r = r * v + n * 14; g = g * v + n * 14; b = b * v + n * 14;
    } else if (look === 'faded') {
      r = l + (r - l) * 0.5; g = l + (g - l) * 0.5; b = l + (b - l) * 0.5;
      r = (r - 128) * 0.8 + 128 + 20; g = (g - 128) * 0.8 + 128 + 22; b = (b - 128) * 0.8 + 128 + 30; r += n * 10; g += n * 10; b += n * 10;
    }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  x.putImageData(id, 0, 0);
  return cv;
}

/* ---------- фото и фоны ---------- */
export const RANDOM_PAIRS = [
  { bg: '#ff3b4a', fg: '#161412' }, { bg: '#f2ea4e', fg: '#23211f' }, { bg: '#1d3cff', fg: '#f2efe8' },
  { bg: '#d9f24a', fg: '#101010' }, { bg: '#ff8ad8', fg: '#1b2a6b' }, { bg: '#0f3d2e', fg: '#f6e7d0' },
  { bg: '#f4f1ea', fg: '#c4452b' }, { bg: '#101010', fg: '#ffd84a' }, { bg: '#cfe8ff', fg: '#1a2bff' },
  { bg: '#ff6a2b', fg: '#fff1de' },
];

export function makeBackground(kind, color) {
  const c = mk(1200, 1500), x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 1200, 1500);
  if (kind === 'gradient') {
    const g = x.createLinearGradient(0, 0, 0, 1500);
    g.addColorStop(0, mixHex(color, '#ffffff', 0.3)); g.addColorStop(1, mixHex(color, '#000000', 0.35));
    x.fillStyle = g; x.fillRect(0, 0, 1200, 1500);
  } else if (kind === 'blobs') {
    const r = mulberry32(5);
    for (let i = 0; i < 9; i++) {
      const px = r() * 1200, py = r() * 1500, rad = 250 + r() * 400;
      const g = x.createRadialGradient(px, py, 0, px, py, rad);
      const tone = r() > 0.5 ? mixHex(color, '#ffffff', 0.35) : mixHex(color, '#000000', 0.3);
      g.addColorStop(0, tone + 'cc'); g.addColorStop(1, tone + '00');
      x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
  }
  grain(x, 1200, 1500, kind === 'paper' ? 0.2 : 0.1);
  return c;
}

export function createPlaceholder() {
  const c = mk(1200, 1500), g = c.getContext('2d'), rnd = mulberry32(7);
  const bg = g.createLinearGradient(0, 0, 1200, 1500);
  bg.addColorStop(0, '#1f2d2e'); bg.addColorStop(0.55, '#6b5a3c'); bg.addColorStop(1, '#c58b43');
  g.fillStyle = bg; g.fillRect(0, 0, 1200, 1500);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 1200, y = rnd() * 1500, r = 120 + rnd() * 300;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, rnd() > 0.5 ? 'rgba(240,190,110,.28)' : 'rgba(40,70,80,.3)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.fillStyle = 'rgba(236,229,214,.94)'; g.beginPath(); g.ellipse(600, 820, 400, 340, -0.08, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(190,176,150,.9)'; g.beginPath(); g.ellipse(600, 830, 300, 245, -0.08, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(120,96,60,.55)'; g.beginPath(); g.ellipse(560, 800, 150, 90, 0.3, 0, Math.PI * 2); g.fill();
  const vg = g.createRadialGradient(600, 750, 300, 600, 750, 1000);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  g.fillStyle = vg; g.fillRect(0, 0, 1200, 1500);
  grain(g, 1200, 1500, 0.12);
  return c;
}

export async function fileToCanvas(file, maxSide = 1800) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) {
    src = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }
  const k = Math.min(1, maxSide / Math.max(src.width, src.height));
  const c = mk(src.width * k, src.height * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  if (src.close) src.close();
  return c;
}


/* убирает чёрные поля по краям (скриншоты сторис и т. п.) */
export function trimBars(src, thr = 14) {
  const w = src.width, h = src.height, x = src.getContext('2d');
  const d = x.getImageData(0, 0, w, h).data;
  const dark = (i) => d[i] < thr && d[i + 1] < thr && d[i + 2] < thr;
  const rowDark = (yy) => { let n = 0; for (let xx = 0; xx < w; xx += 3) if (dark((yy * w + xx) * 4)) n++; return n / Math.ceil(w / 3) > 0.985; };
  const colDark = (xx, y0, y1) => { let n = 0, t = 0; for (let yy = y0; yy < y1; yy += 3) { t++; if (dark((yy * w + xx) * 4)) n++; } return n / t > 0.985; };
  let t = 0, b = h - 1; while (t < h - 2 && rowDark(t)) t++; while (b > t + 1 && rowDark(b)) b--;
  let l = 0, r = w - 1; while (l < w - 2 && colDark(l, t, b + 1)) l++; while (r > l + 1 && colDark(r, t, b + 1)) r--;
  const cw = r - l + 1, ch = b - t + 1;
  if (cw < w * 0.2 || ch < h * 0.2 || (cw > w * 0.97 && ch > h * 0.97)) return src;
  const out = mk(cw, ch); out.getContext('2d').drawImage(src, l, t, cw, ch, 0, 0, cw, ch);
  return out;
}

/* превью шрифта для списка: рисует трассированные глифы / искажённый текст */
export async function drawFontSample(canvas, fontId, text, color) {
  await loadGlyphs(fontId);
  const x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  x.clearRect(0, 0, W, H); x.fillStyle = color; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.font = fontCss(fontId, H * 0.66);
  const o = { spec: specFor(fontId), rng: mulberry32(11), words: {}, hasWords: false, keys: new Set(), hits: null, main: x, layerM: new DOMMatrix() };
  const un = installPaint(x, 'fill', 2, o);
  x.fillText(text, 4, H * 0.8);
  un();
}

/* ---------- генератор случайного текста для постеров ---------- */
const GEN = {
  en: [
    ['Open Studio', 'Saturday, November 24, 12pm – 8pm, 560 Custer St. Detroit'],
    ['Photo Exhibition – Silence', '20.7 – 15.08, Krasnodar, 14 Sedina St.'],
    ['I love not giving weirdos access to me', 'Loud and Quiet 1125'],
    ['Want to think less and do more', '2024 – today, best day to start'],
    ['Aspect', 'Business photography studio, 198 Lafayette Street, open Monday to Friday'],
    ['Nice', 'Vol. 31, Iss. 24'],
    ['Hello', 'Let’s talk about margins'],
    ['Home', 'Opening 11.06.16 6pm, with a concert by Emily Sundblad'],
    ['mid90s', 'A film by Jonah Hill'],
    ['Slow Sunday', 'Coffee, records, nothing planned'],
    ['Soft Launch', 'New collection, 12.12'],
    ['Pop-up Dinner', 'One table, twelve guests, candles'],
    ['Late Night Club', 'Doors at 23:00'],
    ['Good Morning Noise', 'Live set, rooftop, 7am'],
    ['Almost Famous', 'Season two, coming soon'],
    ['Lights Plastic Shapes Music', 'Paint Wood Cool Frens'],
  ],
  ru: [
    ['Открытая студия', 'Суббота, 24 ноября, 12:00 – 20:00, Зыбицкая 8'],
    ['Фотовыставка – Тишина', '20.7 – 15.08, Краснодар, ул. Седина 14'],
    ['Не пускаю странных людей к себе', 'Громко и тихо, выпуск 1125'],
    ['Хочу меньше думать и больше делать', '2024 – сегодня, лучший день чтобы начать'],
    ['Аспект', 'Студия деловой фотографии, пн – пт, 10:00 – 19:00'],
    ['Красиво', 'Том 31, выпуск 24'],
    ['Привет', 'Давайте поговорим о полях'],
    ['Дом', 'Открытие 11.06, 18:00, живой концерт'],
    ['Мид-90-е', 'Фильм Джоны Хилла'],
    ['Тихое воскресенье', 'Кофе, пластинки, никаких планов'],
    ['Мягкий запуск', 'Новая коллекция, 12.12'],
    ['Домашний ужин', 'Один стол, двенадцать гостей, свечи'],
    ['Ночной клуб', 'Двери открываются в 23:00'],
    ['Доброе утро', 'Живой сет на крыше, 7:00'],
    ['Лето в городе', 'Рынок, музыка, вход свободный'],
    ['Свет Пластик Формы', 'Музыка Краски Дерево'],
  ],
};
let lastGen = -1;
export function generateText(lang = 'auto', prevText = '') {
  const l = lang === 'auto' ? (/[а-яё]/i.test(prevText) ? 'ru' : 'en') : lang;
  const list = GEN[l];
  let i; do { i = Math.floor(Math.random() * list.length); } while (i === lastGen && list.length > 1);
  lastGen = i;
  return { text: list[i][0], sub: list[i][1], lang: l };
}
/* набор мелких подписей-блоков (дата, место, кредиты) для украшения постера */
export function captionBlocks(lang = 'en', fontId = '') {
  const r = Math.random, ru = lang === 'ru';
  const pickOne = (a) => a[Math.floor(r() * a.length)];
  const dt = fakeDate(r), pl = pickOne(PLACES).split(' · ');
  const L = ru
    ? [[dt.replace(' – ', ' — '), 0.18, 0.08, 'left'], [pl.join('\n'), 0.82, 0.08, 'right'], ['Вход свободный\n' + pickOne(['12:00 – 20:00', '18:00 – 23:00']), 0.18, 0.92, 'left'], [pickOne(NAMES) + '\n' + pickOne(NAMES), 0.82, 0.92, 'right']]
    : [[dt, 0.18, 0.08, 'left'], [pl.join('\n'), 0.82, 0.08, 'right'], ['Free entry\n' + pickOne(['12pm – 8pm', '6pm – 11pm']), 0.18, 0.92, 'left'], [pickOne(NAMES) + '\n' + pickOne(NAMES), 0.82, 0.92, 'right']];
  return L.map(([text, x, y, align]) => makeBlock({ text, x, y, align, s: 0.032, font: fontId || 'inter', lh: 1.25, upper: false }));
}
