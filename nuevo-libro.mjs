/* Meollo — scaffolder de libros.
   Crea el esqueleto de un libro nuevo (content/<id>.json) con sus capítulos
   vacíos y lo registra en content/index.json. Luego se llena el contenido
   (con el prompt de estudio) y se corre `node build.mjs`.

   Uso:
     node nuevo-libro.mjs '{"id":"atomic-habits","titulo":"Atomic Habits","autor":"James Clear","tema":"...","motivoId":"contour","paleta":{...},"capitulos":["Título cap 1","Título cap 2", ...]}'

   Campos:
     id         (obligatorio) slug en minúsculas, sin espacios. Será el nombre del archivo.
     titulo     (obligatorio)
     autor      (obligatorio)
     subtitulo  (opcional)
     tema       (opcional)
     motivoId   (opcional) uno de: contour, verticals, seal, rings, multiply,
                grid-select, lattice, histogram, mirror, jagged, cell
     paleta     (opcional) {fondo,tinta,primario,secundario,foco,tenue} en hex
     capitulos  (obligatorio) array de títulos, o un número (crea N capítulos "Capítulo K")
     posicion   (opcional) índice donde insertarlo en la biblioteca (por defecto: al final)
*/
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const CONTENT = join(ROOT, 'content');

const raw = process.argv[2];
if (!raw) { console.error('Falta el argumento JSON. Ver cabecera del archivo.'); process.exit(1); }
let cfg;
try { cfg = JSON.parse(raw); } catch (e) { console.error('JSON inválido:', e.message); process.exit(1); }

for (const req of ['id', 'titulo', 'autor', 'capitulos']) {
  if (!cfg[req]) { console.error('Falta el campo obligatorio:', req); process.exit(1); }
}
const bookPath = join(CONTENT, cfg.id + '.json');
if (existsSync(bookPath)) { console.error('Ya existe un libro con id', cfg.id); process.exit(1); }

// capítulos: array de títulos o número
let caps = cfg.capitulos;
if (typeof caps === 'number') caps = Array.from({ length: caps }, (_, i) => 'Capítulo ' + (i + 1));

const paleta = Object.assign(
  { fondo: '#E9ECEE', tinta: '#17191D', primario: '#2E4C6D', secundario: '#8A9198', foco: '#B4632A', tenue: '#8A8F88' },
  cfg.paleta || {}
);

const book = {
  id: cfg.id,
  titulo: cfg.titulo,
  autor: cfg.autor,
  subtitulo: cfg.subtitulo || '',
  tema: cfg.tema || '',
  marca: {
    motivoId: cfg.motivoId || 'contour',
    paleta,
    tipografiaDisplay: 'serif de alto contraste; empaquetar la fuente en la app',
    tipografiaLectura: 'serif humanista: Iowan Old Style, Palatino, Georgia',
    fondoLectura: 'fondo calmado, mate, para lectura larga',
    motivo: 'gráfico propio del libro, derivado de su tema',
    notaDireccion: 'Mundo visual propio. Fondos calmados, sin colores de marca genérica.'
  },
  capitulos: caps.map((t, i) => ({
    id: 'cap-' + String(i + 1).padStart(2, '0'),
    numero: i + 1,
    titulo: t,
    tesis: '',
    tarjetas: [],
    casos: []
  }))
};

writeFileSync(bookPath, JSON.stringify(book, null, 2) + '\n');

// registrar en index.json
const idxPath = join(CONTENT, 'index.json');
const idx = JSON.parse(readFileSync(idxPath, 'utf8'));
if (!idx.libros.includes(cfg.id)) {
  if (Number.isInteger(cfg.posicion)) idx.libros.splice(cfg.posicion, 0, cfg.id);
  else idx.libros.push(cfg.id);
  writeFileSync(idxPath, JSON.stringify(idx, null, 2) + '\n');
}

console.log('Creado', cfg.id + '.json con', book.capitulos.length, 'capítulos y registrado en index.json.');
console.log('Siguiente: llenar tarjetas/casos (prompt de estudio) y correr `node build.mjs`.');
