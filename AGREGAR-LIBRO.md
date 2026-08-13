# Cómo agregar un libro a Meollo

El contenido vive en `content/` como un JSON por libro, separado del código. Agregar un
libro son 4 pasos: **crear el esqueleto → generar el contenido → construir → publicar.**

## 1. Crear el esqueleto

```
node nuevo-libro.mjs '{
  "id": "atomic-habits",
  "titulo": "Atomic Habits",
  "autor": "James Clear",
  "subtitulo": "Pequeños cambios, resultados extraordinarios",
  "tema": "los sistemas ganan a las metas; identidad antes que resultados",
  "motivoId": "rings",
  "paleta": { "fondo":"#EAECEA", "tinta":"#1A1E1C", "primario":"#2E6E5E", "secundario":"#8A9690", "foco":"#C08A2E", "tenue":"#868F88" },
  "capitulos": ["Las sorprendentes fuerzas de los hábitos atómicos", "..."]
}'
```

Esto crea `content/atomic-habits.json` con los capítulos vacíos y lo añade a
`content/index.json` (el orden de la biblioteca). `capitulos` puede ser una lista de
títulos o un número (crea N capítulos genéricos que renombras después).

`motivoId` disponibles: `contour, verticals, seal, rings, multiply, grid-select,
lattice, histogram, mirror, jagged, cell`. Elige el que rime con el tema del libro y
define una paleta propia (evita crema + terracota, que es la marca de Claude).

## 2. Generar el contenido

Se usa el **prompt de estudio** (el mismo de Range) para producir primero un resumen
fiel y de ahí derivar las tarjetas y los casos. Ver `PROMPT-CONTENIDO.md`.

Reglas del contenido, no negociables:

- `libro → capítulos → tarjetas`. Cada capítulo: 7–10 tarjetas.
- Cada tarjeta: 40–110 palabras, autocontenida, corte en salto natural del argumento.
- Cada capítulo: 2–3 `casos` (200–320 palabras) con los ejemplos nombrados —persona,
  lugar, época, cifras— contados en palabras propias. Se enlazan desde una tarjeta con
  `"casoId"`.
- Todo en palabras propias. No se reproduce texto del libro.
- Precisión: verificar nombres/fechas/cifras; ante la duda, marcarlo, no inventar.

Formato de cada tarjeta: `{ "id": "cap-03-t01", "texto": "...", "casoId": "opcional" }`.
Formato de cada caso: `{ "id": "slug", "titulo": "...", "entradilla": "...", "cuerpo": "...\n\n..." }`.

## 3. Construir

```
node build.mjs
```

Regenera `content/bundle.js` (usado por la versión offline / standalone). Corre esto
**cada vez** que cambies contenido. Valida de paso que el JSON esté bien.

Chequeo rápido de calidad (rango de palabras, ids únicos, casos enlazados):

```
python3 valida.py    # incluido en el proyecto
```

## 4. Publicar

```
npx surge ./ meollo-lectura.surge.sh
```

(La primera vez pide correo y contraseña de tu cuenta surge.) Listo: el libro nuevo
aparece en la biblioteca, con su portada y su mundo visual, y se puede leer offline.

---

## Resumen del flujo

```
nuevo-libro.mjs   →   llenar (prompt de estudio)   →   build.mjs   →   surge
   esqueleto              tarjetas + casos             bundle          en vivo
```

Nada de esto toca el código de la app. La app solo lee los JSON.
