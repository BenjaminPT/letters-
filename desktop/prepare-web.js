/* Копирует сайт (корень репозитория) в desktop/web — оттуда его берёт приложение. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(__dirname, 'web');
const items = ['index.html', 'styles.css', 'app.js', 'render.js', 'favicon.svg', 'manifest.webmanifest', 'icons', 'glyphs'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const it of items) fs.cpSync(path.join(root, it), path.join(out, it), { recursive: true });
console.log('web/ готов:', items.join(', '));
