/* Meollo — build. Genera:
   1) content/bundle.js  (para leer offline / abrir con file://)
   2) icons/*.png        (íconos PWA + apple-touch)
   Uso: node build.mjs      (requiere: npm i sharp)  */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const CONTENT = join(ROOT, 'content');
const ICONS = join(ROOT, 'icons');

/* ---- 1) bundle de contenido ---- */
const index = JSON.parse(readFileSync(join(CONTENT, 'index.json'), 'utf8'));
const books = {};
for (const id of index.libros) {
  try { books[id] = JSON.parse(readFileSync(join(CONTENT, id + '.json'), 'utf8')); }
  catch (e) { console.warn('  ! falta', id + '.json'); }
}
const bundle = 'window.__MEOLLO__=' + JSON.stringify({ index, books }) + ';';
writeFileSync(join(CONTENT, 'bundle.js'), bundle);
console.log('bundle.js →', (bundle.length / 1024).toFixed(1) + ' KB,', Object.keys(books).length, 'libros');

/* ---- 2) íconos ---- */
function markSVG(size, { bg = '#1B1E1D', radius = 0.22, scale = 1 } = {}) {
  const S = size, cx = S / 2, cy = S / 2;
  // marca centrada, escalable: tres barras (el feed de tarjetas) + una vertical de foco
  const u = S * 0.5 * scale;               // media anchura de la marca
  const left = cx - u * 0.86;
  const barW = [u * 1.72, u * 1.4, u * 1.14];
  const barH = u * 0.24;
  const gap = u * 0.36;
  const y0 = cy - (barH * 1.5 + gap);
  let bars = '';
  for (let i = 0; i < 3; i++) {
    const y = y0 + i * (barH + gap);
    bars += `<rect x="${left}" y="${y}" width="${barW[i]}" height="${barH}" rx="${barH / 2}" fill="#ECEAE3"/>`;
  }
  const vx = left + u * 0.5;
  const vTop = y0 - gap * 0.5, vBot = y0 + 2 * (barH + gap) + barH + gap * 0.5;
  const vline = `<rect x="${vx - u * 0.06}" y="${vTop}" width="${u * 0.12}" height="${vBot - vTop}" rx="${u * 0.06}" fill="#6FA292"/>`;
  const rx = radius ? S * radius : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">`
    + `<rect width="${S}" height="${S}" rx="${rx}" fill="${bg}"/>${bars}${vline}</svg>`;
}

async function main() {
  let sharp;
  try {
    const { createRequire } = await import('node:module');
    const require = createRequire(import.meta.url);
    sharp = require('sharp');
  } catch (e) {
    try { sharp = (await import('sharp')).default; }
    catch (e2) { console.warn('sharp no disponible; se omiten íconos. npm i sharp'); return; }
  }
  const jobs = [
    ['icon-512.png', markSVG(512, { radius: 0.22 })],
    ['icon-192.png', markSVG(192, { radius: 0.22 })],
    ['maskable-512.png', markSVG(512, { radius: 0, scale: 0.72 })],
    ['apple-touch-icon.png', markSVG(180, { radius: 0 })]
  ];
  for (const [name, svg] of jobs) {
    await sharp(Buffer.from(svg)).png().toFile(join(ICONS, name));
    console.log('icon →', name);
  }
}
main();
