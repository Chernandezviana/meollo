# Cómo construí Meollo con IA

Este documento cuenta cómo se hizo Meollo trabajando con un asistente de IA de punta a
punta: no solo "le pedí que programara", sino el método que hizo que el resultado fuera
fiel, consistente y publicable. Lo escribo porque la forma de trabajar es tan parte del
proyecto como el código.

## La idea de fondo

Empecé por el problema, no por la tecnología: el scroll de redes llena los tiempos
muertos y no deja nada. Quería el mismo gesto —deslizar, una tarjeta por pantalla— pero
lleno del argumento real de un libro. La primera decisión de método fue no pedir la app
completa de una. Pedí **un solo capítulo de un libro** para confirmar el camino antes de
escalar. Ese "dame un capítulo primero" ahorró horas: ajustamos tono, corte de tarjetas
y diseño sobre algo pequeño, y solo entonces repetimos el patrón 12 veces.

## Separar contenido de código (la decisión que lo sostiene todo)

La regla que ordenó el proyecto: **el contenido vive en `content/*.json`, separado de la
lógica**. La app no "sabe" de ningún libro en particular; lee un manifiesto y renderiza.
Esto permitió que un agente escribiera un libro mientras el código no se tocaba, que
validar fuera mecánico, y que existiera una copia independiente ("Lucas") con otros
libros sin bifurcar el código.

## El método de contenido: dos pasos, no uno

Pedir "resume este libro" da textos vagos. El contenido de Meollo se genera en **dos
pasos**, y cada paso tiene su prompt (están completos en
[`../PROMPT-CONTENIDO.md`](../PROMPT-CONTENIDO.md)):

1. **Resumen de estudio fiel.** Primero un resumen largo y específico del libro, con un
   estándar de calidad explícito: identificar la tesis general y el aparato conceptual;
   tratar cada capítulo como un movimiento del argumento, no una lista de temas; y —lo
   más importante— **los ejemplos son la prioridad**: cada estudio, personaje o anécdota
   con nombre propio, lugar, época y cifras, contado en detalle, no condensado en una
   frase. Dos reglas de honestidad: "si no estás seguro de un nombre o una cifra, dilo en
   ese punto en vez de inventarlo" y "verifica los datos clave con búsqueda web".

2. **Derivar a tarjetas y casos.** Con ese resumen como base, se escribe el JSON de la
   app: 7–10 tarjetas por capítulo, 40–110 palabras cada una (rango estricto),
   autocontenidas, cortando en un salto natural del argumento; y 2–3 "casos" por
   capítulo, que son los ejemplos con nombre propio contados en versión larga condensada
   (200–320 palabras), enlazados desde la tarjeta que los introduce.

Este doble paso es la diferencia entre "un resumen de IA" y algo que de verdad conserva
el meollo del libro.

## Un estándar de fidelidad escrito

Antes de escalar, fijamos un **documento de referencia** con el nivel de detalle exacto
que quería (usando los primeros capítulos de *Range* como muestra). A partir de ahí, cada
libro nuevo se midió contra ese estándar en vez de contra "lo que salga". Tener el
estándar por escrito es lo que hace que 12 libros suenen a un mismo producto y no a 12
resúmenes distintos.

## Agentes en paralelo, uno por libro

Con el método probado, escalé con **subagentes en paralelo**: un agente por libro, cada
uno con la misma instrucción de dos pasos, escribiendo su propio JSON y **auto-validando**
con un script antes de terminar. Así se llenaron los libros sin que el proceso fuera
secuencial ni yo tuviera que copiar y pegar. Cada agente:

- generaba el resumen de estudio (con búsqueda web para verificar cifras y nombres),
- derivaba las tarjetas y casos al formato Meollo,
- corría la validación y solo cerraba si daba 0 problemas.

## Validación automática, no "confía en la IA"

`valida.py` revisa lo mecánico: JSON válido con acentos, ids únicos, tarjetas dentro del
rango de palabras, `casoId` que apunta a casos existentes. La IA escribe; el script
verifica. Esta separación —generar vs. verificar— es la que permite escalar sin que la
calidad se degrade en silencio.

## El diseño también se iteró (y se corrigió)

El mundo visual por libro no salió a la primera. Un aprendizaje concreto: las primeras
paletas se parecían demasiado a una marca genérica (crema + terracota). Lo corregí de
frente —"ojo con poner colores de marca"— y pasamos a paletas únicas por libro derivadas
del tema de cada uno, con un gráfico propio en SVG (curvas de nivel, entramados,
histogramas, membranas…). La biblioteca quedó como un estante oscuro para que las
portadas resalten. La lección: la IA acelera, pero la dirección de arte la pongo yo, y
hay que decir "no" a tiempo.

## De MVP a versiones

El proyecto avanzó por versiones pedidas sobre algo que ya funcionaba en el iPhone:

- **v1:** biblioteca, feed con scroll-snap, progreso persistente, popups de casos, PWA
  offline instalable.
- **v2:** examen de selección múltiple + reflexión libre al final de cada capítulo, y
  **modo noche automático** que sigue el modo oscuro del teléfono.

Cada versión se construyó encima sin romper lo anterior, porque el contenido estaba
separado y la lógica era pequeña.

## Contradicciones que hubo que resolver

Construir con IA no es pedir y recibir; es resolver tensiones reales:

- **"Offline" vs. "contenido separado del código".** Un service worker no corre desde
  `file://`, y quería que la versión de un archivo funcionara sin servidor. Solución:
  el JSON es la fuente canónica y `build.mjs` genera un `bundle.js` incrustado como
  respaldo para el modo standalone/offline. Lo mejor de los dos mundos.
- **Fidelidad a escala.** Se resolvió con el estándar escrito + agentes en paralelo +
  verificación web + validación estricta, no con "más prompts".

## Una copia independiente sin bifurcar el código

Cuando quise una versión distinta ("Lucas", con otra lista de libros) para mandarle a otra
persona, no dupliqué el código: reusé la misma app y solo cambié el `index.json` y los
JSON de contenido, con un generador de paletas por tono (HSL) para darles mundo visual.
Es la prueba de que la separación contenido/código valió la pena.

## Qué me llevo de trabajar así

- Pedir una **muestra pequeña** antes de escalar ahorra el rehacer.
- **Escribir el estándar** convierte "que quede bien" en algo medible.
- **Generar y verificar son cosas distintas**: deja que la IA escriba y que un script (o
  un agente) revise.
- La **dirección** —qué tono, qué colores, qué es hype y qué no— es mía. La IA rinde
  cuando le pongo límites claros y le digo "no" a tiempo.

---

Los prompts exactos están en [`../PROMPT-CONTENIDO.md`](../PROMPT-CONTENIDO.md) y el flujo
para agregar un libro en [`../AGREGAR-LIBRO.md`](../AGREGAR-LIBRO.md).
