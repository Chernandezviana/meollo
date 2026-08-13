# Prompt para generar el contenido de un libro

Dos pasos: primero un **resumen de estudio** fiel, luego se **deriva a tarjetas/casos**.
Pega esto en un modelo capaz (o pídemelo a mí), reemplazando lo que va entre corchetes.

---

## Paso 1 — Resumen de estudio

```
Vas a hacer un resumen de estudio de los capítulos [X a Y] del libro
"[TÍTULO]" de [AUTOR]. Escribe en español.

CONTEXTO: es para refrescar la lectura y decidir a qué capítulos volver, no para
reemplazar el libro.

ANTES DE ESCRIBIR:
1. Identifica la tesis general y el aparato conceptual que se repite en toda la obra.
   Si los capítulos dependen de una introducción o prólogo, inclúyelo y di por qué.
2. Para cada capítulo, cuál es la pregunta que responde y qué le agrega al anterior.
   Un capítulo es un movimiento del argumento, no una lista de temas.
3. Separa afirmación del autor, evidencia, y ejemplos narrativos.

LOS EJEMPLOS SON LA PRIORIDAD. Para cada ejemplo, estudio, personaje o anécdota:
nómbralo con nombre propio, lugar y época; cuenta los detalles concretos (cifras,
edades, qué pasó, cómo terminó); explica qué función cumple en el argumento; si es
contraejemplo, dilo. No condenses un ejemplo en una frase.

CALIDAD: largo y específico antes que corto y vago. Nada de generalidades. No
reproduzcas el texto del libro, escribe en tus palabras. Si no estás seguro de un
nombre, cifra o atribución, dilo en ese punto en vez de inventarlo. Marca las ideas
contraintuitivas. Verifica los datos clave con búsqueda web cuando puedas.

ESTRUCTURA: tesis general; un bloque por capítulo (pregunta, ideas como argumento,
ejemplos desarrollados, conclusión del capítulo); una sección que encadene los
capítulos; y una advertencia honesta sobre qué podría estar impreciso.

ESTILO: frases cortas, verbos activos, números antes que adjetivos, sin emojis.
```

## Paso 2 — Derivar a tarjetas y casos (formato Meollo)

```
Con ese resumen como base, escribe el contenido de la app para cada capítulo del
archivo content/[ID].json. Conserva "marca" y los id/numero/titulo de los capítulos.
Rellena "tesis", "tarjetas" y "casos":

- "tarjetas": 7 a 10 por capítulo. Cada una 40 a 110 palabras (rango estricto),
  autocontenida, cortando en un salto natural del argumento (planteamiento → ejemplo →
  mecanismo → matiz). Llevan el argumento del capítulo, en tus palabras. Marca lo
  contraintuitivo.
- "casos": 2 o 3 por capítulo. Aquí van los ejemplos con nombre propio, lugar, época y
  cifras, contados en versión larga condensada (200 a 320 palabras). Estructura
  {"id","titulo","entradilla","cuerpo" con \n\n entre párrafos}. Enlázalos desde la
  tarjeta que los introduce con "casoId".
- No reproduzcas texto del libro. Sin hype, sin emojis, frases directas.

IDs: tarjeta "id" = "<capId>-tNN" (ej. "cap-03-t01"); caso "id" = slug corto. Únicos.
Escribe el archivo completo, JSON válido UTF-8 con acentos, y valida antes de terminar.
```
