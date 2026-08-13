# Meollo

**Scroll que enseña.** Una app de lectura que reemplaza el scroll de redes por
resúmenes largos de buenos libros, cortados en tarjetas y leídos en un feed vertical,
una a la vez. Cada libro tiene su propio mundo visual.

🔗 **Demo en vivo:** https://meollo-lectura.surge.sh
(en iPhone: abrir en Safari → Compartir → "Añadir a pantalla de inicio" y queda como app, funciona sin internet)

---

## Qué es y por qué

El problema no es que no leamos; es que lo que leemos se nos olvida y el feed que
llena los tiempos muertos no deja nada. Meollo toma ese mismo gesto —deslizar hacia
arriba, una tarjeta por pantalla— y lo llena con el argumento de un libro, en orden,
en palabras propias. No es una lista de "10 ideas clave": es el hilo del libro,
cortado en unidades que se leen en un semáforo y se encadenan.

Principios de diseño:

- **El contenido manda.** Cada tarjeta lleva el argumento del capítulo, no un
  eslogan. 40–110 palabras, autocontenida, cortada en un salto natural del
  razonamiento.
- **Nada de hype.** Sin emojis, sin "esto te cambiará la vida", frases directas y
  números antes que adjetivos.
- **En palabras propias.** No se reproduce el texto de los libros. Cuando un resumen
  se apoya en un ejemplo, se relata (con nombre, lugar, época y cifras), no se copia.
- **Un mundo visual por libro.** Cada libro define su paleta y un gráfico propio
  derivado de su tema. Nada de plantillas genéricas.

## Cómo se ve trabajando

`libro → capítulos → tarjetas`

- Biblioteca (estante oscuro, portadas que resaltan) → eliges un libro.
- El libro aplica su tema (colores, fondo de lectura, gráfico) al entrar.
- Feed vertical con scroll-snap: una tarjeta por pantalla, barra de progreso por
  capítulo, recuerda dónde quedaste aunque cierres.
- Al final de cada capítulo: un **examen** de selección múltiple y una **reflexión**
  libre (no calificada) para escribir el resumen con tus palabras.
- **Modo noche automático:** sigue el modo oscuro del teléfono.
- Instalable como **PWA** y funciona **offline**.

## Arquitectura

Vanilla JS, sin framework ni build pesado. Enrutado por hash. El contenido vive
aparte del código: editar un libro no toca la lógica.

```
meollo/
  index.html              Shell de la app (para servir por http/https)
  meollo-standalone.html  Versión de un solo archivo (abrir directo, offline)
  app/
    app.js                Biblioteca, capítulos, feed, popups, progreso, temas, examen
    styles.css            Estilos base + shell + tema por libro
  content/                CONTENIDO, separado del código
    index.json            Manifiesto: orden de los libros en la biblioteca
    <libro>.json          Un archivo por libro (capítulos, tarjetas, casos, examen)
    bundle.js             Generado: todo el contenido en un archivo (offline / file://)
    estudio/              Resúmenes de estudio que alimentan cada libro
  manifest.webmanifest    PWA
  sw.js                   Service worker (offline, cache-first)
  icons/                  Íconos PWA + apple-touch-icon
  build.mjs               Genera bundle.js y los íconos
  nuevo-libro.mjs         Crea el esqueleto de un libro nuevo
  valida.py               Valida el contenido (rango de palabras, ids únicos, JSON)
```

### Modelo de datos

Cada libro es un JSON. Una tarjeta puede enlazar a un **caso** (`casoId`), y el
capítulo define esos casos: en la lectura aparece un botón "Leer la historia" que abre
la versión larga y condensada, sin reproducir el texto del libro.

```json
{
  "id": "range",
  "titulo": "Range",
  "autor": "David Epstein",
  "marca": { "motivoId": "contour",
    "paleta": { "fondo": "#E7EAE1", "tinta": "#1E2521", "primario": "#2F5D4F",
                "secundario": "#6E8FA6", "foco": "#B23A2E", "tenue": "#7F8770" } },
  "capitulos": [
    { "id": "cap-01", "numero": 1, "titulo": "…", "tesis": "…",
      "tarjetas": [ { "id": "cap-01-t01", "texto": "…", "casoId": "polgar" } ],
      "casos": [ { "id": "polgar", "titulo": "…", "entradilla": "…", "cuerpo": "…\n\n…" } ],
      "examen": { "preguntas": [ { "q": "…", "opciones": ["…","…","…","…"], "correcta": 0, "porque": "…" } ],
                  "reflexion": "Deja aquí un resumen en tus palabras." } }
  ]
}
```

### Mundo visual por libro

Cada libro define su paleta (4–6 colores), su fondo de lectura y un `motivoId` que
dibuja su gráfico propio en SVG. Motivos disponibles:
`contour, verticals, seal, rings, multiply, grid-select, lattice, histogram, mirror,
jagged, cell, freedom`.

## Cómo probarlo

**Rápido, sin servidor:** abre `meollo-standalone.html` en un navegador. Usa el
contenido incrustado; funciona offline.

**Como PWA instalable (offline de verdad):** hay que servir la carpeta por http/https
(el service worker no corre desde `file://`):

```bash
cd meollo
python3 -m http.server 8080
# abrir http://localhost:8080  (o desplegar en Netlify, GitHub Pages, Vercel, Surge…)
```

## Regenerar bundle e íconos

```bash
npm i sharp
node build.mjs
```

Corre `build.mjs` cada vez que cambies el contenido, para actualizar
`content/bundle.js` (el que usa la versión standalone / offline).

## Agregar un libro

Cuatro pasos: **esqueleto → contenido → construir → publicar**. Ver
[`AGREGAR-LIBRO.md`](AGREGAR-LIBRO.md). El contenido de cada libro se genera con un
método de dos pasos (resumen de estudio fiel → derivar a tarjetas), documentado en
[`PROMPT-CONTENIDO.md`](PROMPT-CONTENIDO.md).

## Construido con IA

Todo el producto —código, contenido, mundo visual, despliegue— se construyó en
conversación con un asistente de IA, con un método repetible: prompts de dos pasos
para el contenido, agentes en paralelo (uno por libro), un estándar de fidelidad
explícito, verificación con búsqueda web y validación automática. La historia completa
del proceso está en **[docs/COMO-LO-CONSTRUI-CON-IA.md](docs/COMO-LO-CONSTRUI-CON-IA.md)**.

## Licencia

Vitrina de portafolio. Código para leer y aprender; contenido y textos, todos los
derechos reservados. Ver [`LICENSE.md`](LICENSE.md).

---

Hecho por Camilo Hernández · chernandezviana@gmail.com
