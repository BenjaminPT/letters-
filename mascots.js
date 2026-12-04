/* letters- — оригинальные персонажи: линейные SVG с живой анимацией, пузыри-мысли как в комиксах.
   Контур — currentColor, заливки — цвет фона (--bg), поэтому работают в светлой и тёмной теме. */
const L = 'stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const PF = `fill="var(--bg)" ${L}`;
const INK = `fill="currentColor" ${L}`;
const tube = (d, w = 17) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="var(--bg)" stroke-width="${w - 9}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const CHARS = [
  { id: 'sitter', vb: '0 0 300 340', svg: `
    <g class="a-foot">${tube('M150 196 L206 188 L252 252', 15)}<path d="M240 262 Q262 238 270 262 Q258 276 240 262Z" ${INK}/></g>
    ${tube('M136 205 L196 207 L200 304', 15)}<path d="M186 312 Q214 296 224 312 Q212 322 186 312Z" ${INK}/>
    <path d="M104 118 Q88 168 108 212 L156 212 Q166 160 152 118 Z" ${INK}/>
    <path d="M130 130 Q112 160 122 182 L170 178" fill="none" stroke="var(--bg)" stroke-width="13" stroke-linecap="round"/><path d="M130 130 Q112 160 122 182 L170 178" fill="none" ${L} stroke-width="3.5" opacity=".0"/>
    ${tube('M132 130 Q116 158 124 182 L172 178', 14)}
    <g class="a-cup"><rect x="168" y="158" width="20" height="26" rx="4" ${PF}/><path d="M164 158 H192" ${L}/>
      <g class="a-steam"><path d="M174 148 q-6 -8 0 -14 q6 -6 0 -14" fill="none" ${L} stroke-width="3.5"/><path d="M184 146 q-6 -8 0 -12" fill="none" ${L} stroke-width="3.5"/></g></g>
    <g class="a-head"><circle cx="128" cy="84" r="27" ${PF}/><path d="M100 80 Q102 52 130 52 Q154 54 155 76 L184 66 L182 78 L152 84 Q128 70 100 80Z" ${INK}/>
      <circle cx="142" cy="90" r="2.6" fill="currentColor"/><path d="M148 104 q6 4 8 -2" fill="none" ${L} stroke-width="3.5"/><path d="M112 88 q-6 6 0 12" fill="none" ${L} stroke-width="3.5"/></g>
    <g class="a-mark"><path d="M232 70 l12 -12 M240 86 h18 M232 102 l12 12" fill="none" ${L} stroke-width="4"/></g>` },
  { id: 'typist', vb: '0 0 300 320', svg: `
    <path d="M62 276 Q118 240 196 262 Q226 276 190 298 L78 298 Q46 292 62 276Z" ${PF}/><path d="M92 270 Q130 288 180 272" fill="none" ${L} stroke-width="3.5"/>
    <path d="M90 150 Q66 210 98 266 L152 266 Q170 196 142 150 Z" ${INK}/>
    <g class="a-laptop"><path d="M150 262 L246 250 L254 270 L150 280 Z" ${PF}/><path d="M232 252 L248 160" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="240" cy="205" r="3" fill="var(--bg)"/></g>
    <g class="a-armA">${tube('M128 160 Q146 206 196 254', 14)}</g>
    <g class="a-armB">${tube('M116 164 Q128 214 172 262', 14)}</g>
    <g class="a-head"><circle cx="116" cy="106" r="27" ${PF}/><path d="M90 98 Q86 70 112 66 Q124 54 142 66 Q148 80 140 92 Q122 76 90 98Z" ${INK}/><circle cx="132" cy="108" r="9" fill="none" ${L} stroke-width="3.5"/><circle cx="152" cy="108" r="0" fill="none"/><circle cx="136" cy="109" r="2.2" fill="currentColor"/><ellipse cx="134" cy="124" rx="4" ry="5" fill="currentColor"/></g>
    <g class="a-wifi"><path d="M262 120 q16 -12 32 0 M268 134 q10 -8 20 0" fill="none" ${L} stroke-width="4"/><circle cx="278" cy="146" r="3" fill="currentColor"/></g>
    <g class="a-mark"><rect x="40" y="70" width="52" height="38" rx="6" ${PF} transform="rotate(-6 66 89)"/><path d="M52 90 q8 -14 14 0 t14 -2" fill="none" ${L} stroke-width="3.5" transform="rotate(-6 66 89)"/></g>` },
  { id: 'lazer', vb: '0 0 360 270', svg: `
    <rect x="20" y="198" width="80" height="34" rx="14" ${PF}/>
    <path d="M92 218 Q104 176 178 186 L222 206 L222 236 L96 236 Z" ${INK}/>
    <g class="a-legB">${tube('M214 216 L288 164 L238 104', 17)}<path d="M228 96 L262 90 L254 118 Z" ${INK}/></g>
    ${tube('M214 220 L258 126 L322 208', 17)}<path d="M312 202 L346 210 L324 226 Z" ${INK}/>
    ${tube('M150 190 L130 140 L84 174', 14)}
    <g class="a-head"><circle cx="74" cy="196" r="24" ${PF}/><circle cx="50" cy="180" r="11" ${INK}/><path d="M56 190 Q70 176 94 190 Q86 170 70 168 Q56 172 56 190Z" ${INK}/><path d="M66 200 q6 5 12 0" fill="none" ${L} stroke-width="3.5"/><path d="M84 214 q8 4 12 -4" fill="none" ${L} stroke-width="3.5"/></g>
    <g class="a-star"><path d="M130 50 v40 M110 60 l40 20 M150 60 l-40 20" fill="none" ${L} stroke-width="4"/></g>
    <path d="M60 110 q-14 20 8 30 q12 -6 4 -16" fill="none" ${L} stroke-width="3.5"/>` },
  { id: 'thinker', vb: '0 0 220 360', svg: `
    ${tube('M96 212 L84 332', 16)}<path d="M62 340 Q92 322 108 340 Q96 352 62 340Z" ${INK}/>
    <g class="a-foot">${tube('M128 212 L138 332', 16)}<path d="M126 340 Q158 322 176 340 Q164 352 126 340Z" ${INK}/></g>
    <path d="M70 112 Q56 164 70 220 L140 220 Q152 164 138 112 Z" ${INK}/>
    ${tube('M74 122 Q58 170 66 214', 14)}
    ${tube('M134 124 Q150 168 130 178 Q114 150 112 108', 14)}
    <g class="a-head"><circle cx="106" cy="72" r="27" ${PF}/><path d="M80 66 Q82 40 108 40 Q132 42 133 64 Q112 52 80 66Z" ${INK}/><circle cx="118" cy="76" r="2.6" fill="currentColor"/><circle cx="98" cy="76" r="2.6" fill="currentColor"/><path d="M96 92 h14" fill="none" ${L} stroke-width="3.5"/><path d="M110 64 l12 -4" fill="none" ${L} stroke-width="3.5"/></g>
    <g class="a-q"><path d="M160 36 q0 -22 22 -22 q22 0 22 20 q0 14 -18 20 v10" fill="none" ${L} stroke-width="5"/><circle cx="186" cy="82" r="3.4" fill="currentColor"/></g>` },
  { id: 'waver', vb: '0 0 240 360', svg: `
    ${tube('M96 212 L88 332', 16)}<path d="M64 340 Q94 322 110 340 Q98 352 64 340Z" ${INK}/>
    ${tube('M130 212 L140 332', 16)}<path d="M126 340 Q158 322 176 340 Q164 352 126 340Z" ${INK}/>
    <path d="M70 112 Q56 164 70 220 L142 220 Q154 164 140 112 Z" ${INK}/>
    ${tube('M74 124 Q58 170 66 216', 14)}
    <g class="a-wave">${tube('M138 124 Q168 120 178 92', 14)}<g class="a-hand">${tube('M178 92 L184 50', 14)}<circle cx="185" cy="42" r="10" ${PF}/></g></g>
    <g class="a-head"><circle cx="106" cy="74" r="27" ${PF}/><path d="M80 70 Q84 40 110 42 Q134 44 132 70 Q120 54 100 56 Q88 58 80 70Z" ${INK}/><circle cx="96" cy="78" r="2.6" fill="currentColor"/><circle cx="118" cy="78" r="2.6" fill="currentColor"/><path d="M96 90 q10 9 22 0" fill="none" ${L} stroke-width="3.5"/></g>
    <g class="a-mark"><path d="M200 70 q10 -6 14 -18 M206 90 h18" fill="none" ${L} stroke-width="4"/></g>` },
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
  if (auto) { timer = setInterval(() => { if (!box.isConnected) clearInterval(timer); else say(); }, 3200); }
  box.stop = () => clearInterval(timer);
  return box;
}
