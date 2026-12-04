/* letters- — оригинальные персонажи: линейные SVG с живой анимацией, пузыри-мысли как в комиксах.
   Контур — currentColor, заливки — цвет фона (--bg), поэтому работают в светлой и тёмной теме. */
const L = 'stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const PF = `fill="var(--bg)" ${L}`;
const INK = `fill="currentColor" ${L}`;
const NF = `fill="none" ${L}`;
/* конечность-«труба»: контур, внутри цвет фона, при ht — полутоновая растушёвка как на оригинальных рисунках */
const tube = (d, w = 20, ht = false) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="var(--bg)" stroke-width="${w - 9}" stroke-linecap="round" stroke-linejoin="round"/>${ht ? `<path d="${d}" fill="none" stroke="url(#ht)" stroke-width="${w - 9}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
const laces = (x, y, a = 0) => `<path d="M${x} ${y} l7 10 M${x + 9} ${y - 3} l7 10 M${x + 18} ${y - 6} l7 10" stroke="var(--bg)" stroke-width="3.2" stroke-linecap="round" fill="none" transform="rotate(${a} ${x} ${y})"/>`;

export const CHARS = [
  /* 1. сидит, нога на ногу, кепка, стаканчик с крошечной шляпой */
  { id: 'sitter', vb: '0 0 330 390', svg: `
    <g class="a-foot">${tube('M146 258 L212 238 L262 296', 22)}<path d="M244 304 C250 278 284 272 298 288 C302 304 270 318 244 304Z" ${INK}/><path d="M264 298 q14 -9 28 -3" fill="none" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/></g>
    ${tube('M134 262 L214 266 L218 350', 22)}<path d="M198 358 C204 336 244 336 258 350 C260 366 218 370 198 358Z" ${INK}/><path d="M218 358 q16 -9 32 -3" fill="none" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M108 128 C86 152 80 206 92 244 C104 270 152 270 176 252 C186 210 188 164 172 130 C158 120 128 118 108 128Z" ${PF}/>
    <path d="M122 130 C140 150 158 150 170 132" ${NF} stroke-width="4"/><path d="M96 238 C120 252 150 250 174 244" ${NF} stroke-width="3.5" opacity=".7"/>
    <g class="a-arm">${tube('M166 142 C182 166 180 196 166 214 L208 212', 19)}<g class="a-cup"><path d="M204 190 h26 l-3 32 h-20z" ${PF}/><path d="M200 190 h34" ${NF}/><path d="M211 190 q2 -14 13 0" ${INK}/><path d="M207 190 h20" ${NF}/><g class="a-steam"><path d="M214 172 q-7 -9 0 -16 q7 -8 0 -16" ${NF} stroke-width="3.5"/><path d="M226 170 q-6 -8 0 -13" ${NF} stroke-width="3.5"/></g></g></g>
    <g class="a-head"><path d="M124 118 C128 100 118 84 118 72 C132 50 160 52 168 72 C172 90 166 112 148 118 C140 120 130 120 124 118Z" ${PF}/><path d="M114 78 C108 48 140 34 164 48 C172 54 174 66 172 76 C152 62 130 64 114 78Z" ${INK}/><path d="M164 58 L210 62 L206 76 L172 76Z" ${INK}/><circle cx="156" cy="90" r="2.8" fill="currentColor"/><path d="M168 92 q9 6 2 16" ${NF} stroke-width="4"/><path d="M148 108 q6 4 12 -1" ${NF} stroke-width="3.5"/><path d="M124 90 q-7 6 -1 14" ${NF} stroke-width="3.5"/><path d="M130 70 q-4 6 -2 10" ${NF} stroke-width="3"/></g>
    <g class="a-mark"><path d="M246 78 l12 -14 M252 98 h20 M246 118 l12 14" ${NF} stroke-width="4"/></g>
    <g class="a-dot"><circle cx="62" cy="140" r="4" fill="currentColor"/><circle cx="50" cy="160" r="3" fill="currentColor"/></g>` },
  /* 2. сидит на корточках с ноутбуком, очки, кудри, чат-пузырь */
  { id: 'typist', vb: '0 0 340 340', svg: `
    <g class="a-bubble"><path d="M30 60 h92 a10 10 0 0 1 10 10 v34 a10 10 0 0 1 -10 10 h-50 l-14 16 v-16 h-28 a10 10 0 0 1 -10 -10 v-34 a10 10 0 0 1 10 -10Z" ${PF}/><path d="M46 88 h56" ${NF} stroke-width="4"/><path d="M142 70 l10 -8 M146 86 h14" ${NF} stroke-width="4"/></g>
    <path d="M92 150 C64 190 62 244 98 284 L172 284 C182 238 176 186 154 150 C136 134 108 136 92 150Z" ${INK}/>
    ${tube('M108 282 L190 246 L230 296', 24, true)}<path d="M214 304 C218 280 252 276 266 290 C268 306 236 318 214 304Z" ${INK}/><path d="M232 304 q14 -9 28 -3" fill="none" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M168 244 L282 216 L292 240 L180 268Z" ${PF}/><g class="a-screen"><path d="M268 220 L290 122 L312 130 L290 224Z" ${PF}/><circle cx="296" cy="172" r="5" fill="currentColor"/></g>
    <g class="a-armA">${tube('M134 168 C146 214 168 236 208 252', 17)}</g>
    <g class="a-armB">${tube('M118 172 C124 222 150 250 196 262', 17)}</g>
    <g class="a-head"><path d="M96 104 C94 76 130 66 138 88 C146 76 160 98 152 116 C148 134 112 138 100 124Z" ${PF}/><path d="M92 100 C84 78 104 58 124 66 C132 52 160 60 156 82 C164 96 150 104 142 98 C138 82 108 76 92 100Z" ${INK}/><circle cx="120" cy="108" r="11" ${NF} stroke-width="3.6"/><circle cx="146" cy="108" r="11" ${NF} stroke-width="3.6"/><path d="M131 108 h4" ${NF} stroke-width="3.6"/><circle cx="123" cy="109" r="2.4" fill="currentColor"/><circle cx="148" cy="109" r="2.4" fill="currentColor"/><ellipse cx="136" cy="130" rx="4" ry="5" fill="currentColor"/></g>
    <g class="a-wifi"><path d="M246 90 q18 -14 36 0 M254 104 q10 -9 20 0" ${NF} stroke-width="4"/><circle cx="264" cy="116" r="3.6" fill="currentColor"/></g>
    <g class="a-mark"><path d="M200 60 l8 -16 M214 70 l16 -8 M204 82 l16 4" ${NF} stroke-width="4"/></g>` },
  /* 3. лежит на спине, колени вверх, пучок, полутоновые брюки, звёздочка */
  { id: 'lazer', vb: '0 0 400 290', svg: `
    <rect x="18" y="206" width="92" height="40" rx="16" ${PF}/><path d="M26 238 h72" ${NF} stroke-width="3" opacity=".5"/>
    <path d="M100 230 C108 186 182 186 226 214 L232 246 L104 246Z" ${INK}/>
    <g class="a-legB">${tube('M222 226 L304 168 L244 108', 28, true)}<path d="M226 94 L268 84 L260 126 Z" ${PF}/><path d="M248 98 l8 14" ${NF} stroke-width="3"/><path d="M280 96 q14 8 8 24 M292 90 q20 12 10 34" ${NF} stroke-width="3.5"/></g>
    ${tube('M222 232 L268 132 L338 218', 28, true)}<path d="M326 210 L376 220 L346 240 Z" ${PF}/>
    ${tube('M158 202 L136 150 L88 188', 18)}
    <g class="a-head"><path d="M60 214 C50 190 80 174 98 190 C112 204 104 228 82 232 C72 234 64 226 60 214Z" ${PF}/><circle cx="52" cy="190" r="14" ${INK}/><path d="M64 196 C70 176 96 176 108 196 C96 182 76 184 64 196Z" ${INK}/><path d="M72 208 q6 5 13 0" ${NF} stroke-width="3.6"/><path d="M92 222 q8 5 12 -4" ${NF} stroke-width="3.6"/></g>
    <g class="a-star"><path d="M158 42 v52 M132 54 l52 28 M184 54 l-52 28" ${NF} stroke-width="4.5"/></g>
    <path d="M78 110 C58 128 66 152 88 148 C102 142 94 126 82 130" ${NF} stroke-width="3.6"/>` },
  /* 4. стоит, ладонь у подбородка, шапка, худи */
  { id: 'thinker', vb: '0 0 250 390', svg: `
    ${tube('M98 220 L86 340', 24, true)}<path d="M62 350 C70 330 112 328 124 344 C126 360 84 364 62 350Z" ${INK}/><path d="M80 349 q18 -9 34 -3" fill="none" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/>
    <g class="a-foot">${tube('M132 220 L144 340', 24, true)}<path d="M126 350 C134 330 178 328 190 344 C192 360 148 364 126 350Z" ${INK}/><path d="M144 349 q18 -9 34 -3" fill="none" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/></g>
    <path d="M70 118 C54 168 62 218 74 232 L146 232 C158 214 160 164 144 118 C128 106 88 106 70 118Z" ${INK}/>
    <path d="M100 140 v26 M116 140 v22" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/>
    ${tube('M76 130 C58 176 62 206 70 226', 18)}
    ${tube('M140 132 C158 170 150 192 128 190 C108 176 112 140 112 108', 17)}
    <g class="a-head"><path d="M84 78 C80 56 98 44 114 46 C134 48 146 62 142 82 C140 100 122 108 106 106 C92 104 86 92 84 78Z" ${PF}/><path d="M80 66 C80 42 106 32 128 40 C146 48 150 64 146 72 C128 62 100 60 80 66Z" ${INK}/><circle cx="148" cy="38" r="9" ${INK}/><circle cx="104" cy="82" r="2.8" fill="currentColor"/><circle cx="126" cy="82" r="2.8" fill="currentColor"/><path d="M98 70 l12 -3 M122 68 l12 3" ${NF} stroke-width="3.4"/><path d="M108 96 h12" ${NF} stroke-width="3.6"/></g>
    <g class="a-q"><path d="M170 52 q0 -26 26 -26 q26 0 26 24 q0 16 -22 24 v12" ${NF} stroke-width="5.5"/><circle cx="198" cy="102" r="3.8" fill="currentColor"/></g>` },
  /* 5. стоит, машет рукой, хвост, платье с полутоном */
  { id: 'waver', vb: '0 0 270 390', svg: `
    ${tube('M104 236 L96 340', 22, true)}<path d="M72 350 C80 330 120 328 132 344 C134 360 94 364 72 350Z" ${INK}/><path d="M90 349 q18 -9 34 -3" fill="none" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/>
    ${tube('M138 236 L148 340', 22, true)}<path d="M134 350 C142 330 184 328 196 344 C198 360 156 364 134 350Z" ${INK}/><path d="M152 349 q18 -9 34 -3" fill="none" stroke="var(--bg)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M70 122 C52 170 56 214 64 246 L150 246 C160 206 160 160 146 122 C128 108 90 108 70 122Z" ${INK}/><path d="M64 246 C90 258 126 258 150 246" ${NF} stroke-width="3.4" stroke="var(--bg)"/>
    ${tube('M76 136 C60 182 62 212 68 236', 17)}
    <g class="a-wave">${tube('M140 134 C170 130 182 112 186 88', 17)}<g class="a-hand">${tube('M186 88 L194 52', 16)}<ellipse cx="196" cy="40" rx="11" ry="13" ${PF}/><path d="M190 30 q6 -4 10 0" ${NF} stroke-width="3"/></g></g>
    <g class="a-ponytail"><path d="M70 52 C40 52 30 90 44 124 C54 94 66 80 80 70Z" ${INK}/></g>
    <g class="a-head"><path d="M80 80 C76 54 96 42 112 44 C132 46 144 62 140 82 C138 102 120 110 104 108 C90 106 82 94 80 80Z" ${PF}/><path d="M76 74 C74 44 104 32 126 42 C144 50 146 66 142 76 C130 58 100 56 76 74Z" ${INK}/><circle cx="100" cy="86" r="2.8" fill="currentColor"/><circle cx="124" cy="86" r="2.8" fill="currentColor"/><path d="M102 98 q10 9 22 0" ${NF} stroke-width="3.6"/></g>
    <g class="a-mark"><path d="M216 78 q12 -6 16 -20 M222 100 h22 M216 120 l14 8" ${NF} stroke-width="4"/></g>` },
];

export const PHRASES = [
  'Ещё чуть-чуть…', 'Где-то тут был шрифт', 'Рисую буквы', 'Кофе остыл', 'Почти готово!', 'Это шедевр',
  'А может, пожирнее?', 'Тсс, я думаю', 'Уже опоздал', 'Главное — кернинг', 'Сейчас будет красиво', 'Подбираю тени',
  'Кто видел точку?', 'Мысль улетела', 'Ой, сколько шаблонов', 'Не торопи гения', 'Буква Ё на месте', 'Мну бумагу',
  'Тут нужен контур', 'А если крупнее?', 'Секундочку…', 'Проверяю межстрочный', 'Ловлю вдохновение', 'Один пиксель влево',
];

let lastChar = -1, lastPhrase = -1;
const rnd = (n, last) => { let i; do { i = Math.floor(Math.random() * n); } while (n > 1 && i === last); return i; };
export const pickChar = () => (lastChar = rnd(CHARS.length, lastChar));
export const pickPhrase = () => (lastPhrase = rnd(PHRASES.length, lastPhrase));

/* собирает персонажа с пузырём; клик по персонажу — другой персонаж, клик по пузырю — другая фраза */
export function createMascot({ auto = false } = {}) {
  const box = document.createElement('div');
  box.className = 'mx';
  const bubble = document.createElement('button'); bubble.type = 'button'; bubble.className = 'mx-bubble'; bubble.setAttribute('aria-label', 'Другая фраза');
  const fig = document.createElement('button'); fig.type = 'button'; fig.className = 'mx-fig'; fig.setAttribute('aria-label', 'Другой персонаж');
  box.append(bubble, fig);
  let ci = pickChar(), timer = 0;
  const setChar = () => { const c = CHARS[ci]; fig.innerHTML = `<svg viewBox="${c.vb}" class="mx-svg mx-${c.id}" aria-hidden="true">${c.svg}</svg>`; box.dataset.c = c.id; };
  const say = () => {
    bubble.textContent = PHRASES[pickPhrase()];
    bubble.dataset.kind = Math.random() < 0.5 ? 'think' : 'say';
    bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
  };
  const swap = () => { ci = rnd(CHARS.length, ci); lastChar = ci; setChar(); fig.classList.remove('pop'); void fig.offsetWidth; fig.classList.add('pop'); say(); };
  fig.addEventListener('click', swap);
  bubble.addEventListener('click', say);
  setChar(); say();
  /* «кипящая» линия: фильтр шероховатости переключается между тремя вариантами, как в рисованной анимации */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let boil = 0, bi = 0;
  const startBoil = () => { if (reduce || boil) return; boil = setInterval(() => { if (!box.isConnected) { clearInterval(boil); boil = 0; return; } bi = (bi + 1) % 3; const sv = fig.firstChild; if (sv) sv.style.filter = `url(#rough${bi + 1})`; }, 150); };
  startBoil();
  if (auto) { timer = setInterval(() => { if (!box.isConnected) clearInterval(timer); else say(); }, 3200); }
  box.stop = () => { clearInterval(timer); clearInterval(boil); boil = 0; };
  return box;
}
