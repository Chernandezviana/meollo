# -*- coding: utf-8 -*-
import json

path = '/mnt/user-data/working/meollo/content/who.json'
with open(path, encoding='utf-8') as f:
    d = json.load(f)

examenes = {
    "cap-01": {
        "preguntas": [
            {
                "q": "Según los autores, ¿cuál es el problema número uno de cualquier organización?",
                "opciones": [
                    "La estrategia que se elige",
                    "La forma de ejecutar los planes",
                    "A quién se pone en cada puesto",
                    "El nivel de financiamiento"
                ],
                "correcta": 2,
                "porque": "El libro sostiene que el 'quién' pesa más que la estrategia o la ejecución, y además es lo más descuidado."
            },
            {
                "q": "¿Cómo definen los autores a un jugador A?",
                "opciones": [
                    "El candidato con el mejor currículum",
                    "El aspirante más inteligente del grupo",
                    "La persona más simpática en la charla",
                    "Quien tiene al menos 90% de probabilidad de lograr resultados que solo el 10% superior de los aspirantes alcanzaría"
                ],
                "correcta": 3,
                "porque": "La definición ata al jugador A a resultados concretos del puesto, no a un aura de talento genérico."
            },
            {
                "q": "Si tu equipo está lleno de jugadores B y C, ¿de quién es la responsabilidad según el capítulo?",
                "opciones": [
                    "Del propio líder que contrata",
                    "Del mercado laboral escaso",
                    "Del área de recursos humanos",
                    "De la mala suerte"
                ],
                "correcta": 0,
                "porque": "Contratar bien es una disciplina que se aprende y se repite, así que el resultado depende de quien decide."
            },
            {
                "q": "Según las estimaciones citadas, ¿hasta cuántas veces el salario anual puede costar un error de contratación en puestos de responsabilidad?",
                "opciones": [
                    "Dos veces",
                    "Quince veces",
                    "Cincuenta veces",
                    "Una sola vez"
                ],
                "correcta": 1,
                "porque": "El sueldo es la parte más pequeña del costo; sumando desgaste, salidas y oportunidades perdidas puede llegar hasta quince veces."
            }
        ],
        "reflexion": "En una o dos frases, explica con tus palabras por qué el 'quién' pesa más que la estrategia o la ejecución, y qué implica eso para ti al tomar decisiones de contratación."
    },
    "cap-02": {
        "preguntas": [
            {
                "q": "¿Qué tres elementos responde una ficha de perfil (scorecard)?",
                "opciones": [
                    "Tareas, horario y salario",
                    "Currículum, referencias y pruebas",
                    "Misión, resultados y competencias",
                    "Estrategia, ejecución y cultura"
                ],
                "correcta": 2,
                "porque": "La ficha es el plano del puesto: define para qué existe, qué debe lograr y con qué competencias."
            },
            {
                "q": "¿Cómo deben ser los resultados de la ficha?",
                "opciones": [
                    "Vagos y flexibles para no atar al candidato",
                    "Entre tres y ocho, medibles y con plazo, ordenados por importancia",
                    "Una lista infinita de tareas diarias",
                    "Idénticos para cualquier empresa del sector"
                ],
                "correcta": 1,
                "porque": "Resultados con número y fecha separan a los jugadores A, que se comprometen con cifras, del resto que prefiere descripciones vagas."
            },
            {
                "q": "¿Qué diferencia a la misión de una lista de tareas?",
                "opciones": [
                    "La misión es más larga y detallada",
                    "La misión enumera todas las actividades del día",
                    "No hay una diferencia práctica real",
                    "La misión describe el propósito y qué cuenta como éxito, no la mera actividad"
                ],
                "correcta": 3,
                "porque": "Una lista de tareas describe actividad; alguien puede cumplirlas todas y aun así no lograr nada que importe."
            },
            {
                "q": "¿Por qué conviene ordenar los resultados por prioridad?",
                "opciones": [
                    "Porque casi ningún candidato será excelente en todo y necesitas saber dónde no ceder",
                    "Porque así la ficha se ve más profesional",
                    "Porque lo exige el área de recursos humanos",
                    "Porque reduce el número de entrevistas necesarias"
                ],
                "correcta": 0,
                "porque": "Sin ese orden terminas comparando peras con manzanas y eligiendo por simpatía en vez de por lo que el puesto necesita."
            }
        ],
        "reflexion": "Resume con tus palabras qué diferencia a una ficha de perfil de una descripción de tareas tradicional, y por qué esa diferencia cambia a quién terminas contratando."
    },
    "cap-03": {
        "preguntas": [
            {
                "q": "Según los autores, ¿cuál es la mejor fuente de jugadores A?",
                "opciones": [
                    "Los portales de empleo",
                    "Los anuncios en prensa",
                    "Los referidos",
                    "Los tests de personalidad"
                ],
                "correcta": 2,
                "porque": "La gente buena conoce a otra gente buena, y una recomendación de confianza vale más que cien currículums de un portal."
            },
            {
                "q": "¿Cuándo conviene generar candidatos?",
                "opciones": [
                    "Solo cuando la vacante ya está abierta",
                    "De forma continua, antes de necesitarlos",
                    "Únicamente al recibir una renuncia",
                    "Cuando llega la temporada alta del negocio"
                ],
                "correcta": 1,
                "porque": "Con una cantera lista contratas por elección y no por desesperación; buscar con prisa baja la vara sin darte cuenta."
            },
            {
                "q": "Al usar reclutadores profesionales, ¿qué no se debe hacer?",
                "opciones": [
                    "Delegarles el criterio de evaluación",
                    "Compartirles la ficha de perfil",
                    "Pedirles nombres de candidatos",
                    "Usarlos para puestos difíciles"
                ],
                "correcta": 0,
                "porque": "Ellos generan nombres, pero la evaluación con el método sigue siendo tuya."
            },
            {
                "q": "¿Qué pregunta sencilla convierte a tu red en buscadora de talento?",
                "opciones": [
                    "¿Cuánto quieres ganar?",
                    "¿Estás buscando trabajo?",
                    "¿Cuándo podrías empezar?",
                    "¿A quién conoces que sea excelente en esto?"
                ],
                "correcta": 3,
                "porque": "Hecha con constancia y de forma específica, esa pregunta hace crecer sola una red de buenos nombres."
            }
        ],
        "reflexion": "Explica con tus palabras por qué buscar candidatos antes de tener la vacante conduce a mejores decisiones que buscar bajo presión."
    },
    "cap-04": {
        "preguntas": [
            {
                "q": "¿Cuál es el propósito de la entrevista de selección telefónica?",
                "opciones": [
                    "Contratar al candidato en el acto",
                    "Descartar rápido a quien claramente no encaja",
                    "Negociar el salario de entrada",
                    "Verificar las referencias del candidato"
                ],
                "correcta": 1,
                "porque": "Su fin no es contratar sino eliminar rápido a quien no encaja antes de invertir horas."
            },
            {
                "q": "¿Cómo se recorre la entrevista cronológica?",
                "opciones": [
                    "Empleo por empleo, del más antiguo al más reciente",
                    "Solo el último empleo en detalle",
                    "Saltando entre empleos al azar",
                    "Del empleo más reciente al más antiguo"
                ],
                "correcta": 0,
                "porque": "Recorrer la carrera completa en orden deja ver los patrones, que predicen mucho mejor que una respuesta aislada."
            },
            {
                "q": "Sobre las referencias, ¿qué recomiendan los autores?",
                "opciones": [
                    "Conformarse con los contactos que ofrece el candidato",
                    "Tratarlas como un simple trámite final",
                    "Elegir tú a quién llamar y pedir que el candidato organice las llamadas",
                    "Llamar a un solo contacto para ahorrar tiempo"
                ],
                "correcta": 2,
                "porque": "Si al candidato le cuesta que varios exjefes hablen bien de él, esa resistencia ya es información."
            },
            {
                "q": "Si en el proceso aparecen señales claras de que no es un jugador A, ¿qué conviene hacer?",
                "opciones": [
                    "Seguir adelante porque ya se invirtió tiempo",
                    "Contratarlo de todos modos para no empezar de cero",
                    "Ignorar las señales hasta la última entrevista",
                    "Cortar el proceso sin gastar más energía"
                ],
                "correcta": 3,
                "porque": "Seguir 'porque ya invertimos tiempo' es caro; cada entrevista es una puerta que puede cerrarse."
            }
        ],
        "reflexion": "Describe con tus palabras qué revela recorrer toda la trayectoria de un candidato que un currículum o una charla suelta no muestran."
    },
    "cap-05": {
        "preguntas": [
            {
                "q": "¿Qué agrupan los autores en las cinco efes?",
                "opciones": [
                    "Las razones por las que la gente buena acepta o rechaza un empleo",
                    "Los pasos de la entrevista cronológica",
                    "Los tipos de contratación vudú",
                    "Los elementos de la ficha de perfil"
                ],
                "correcta": 0,
                "porque": "Encaje, familia, libertad, fortuna y diversión resumen casi todo lo que motiva a un candidato."
            },
            {
                "q": "Las cinco efes son encaje, libertad, fortuna, diversión y...",
                "opciones": [
                    "Fama",
                    "Familia",
                    "Formación",
                    "Fidelidad"
                ],
                "correcta": 1,
                "porque": "La familia es una de las cinco razones y toca la vida personal: pareja, hijos, mudanza, horarios."
            },
            {
                "q": "¿Cuál es el factor que, según el capítulo, se suele olvidar y hunde muchas ofertas?",
                "opciones": [
                    "La fortuna",
                    "La diversión",
                    "La familia",
                    "La libertad"
                ],
                "correcta": 2,
                "porque": "Si se ignora esa dimensión, el candidato puede decir que no por razones que nunca salieron en la entrevista."
            },
            {
                "q": "Si el mejor candidato dice que no de entrada, ¿qué recomiendan los autores?",
                "opciones": [
                    "Descartarlo de inmediato",
                    "Subir la oferta económica sin preguntar nada",
                    "Buscar otro candidato enseguida",
                    "Preguntar con honestidad qué haría falta para que aceptara"
                ],
                "correcta": 3,
                "porque": "A menudo el no esconde una preocupación concreta que puedes atender si la descubres."
            }
        ],
        "reflexion": "Con tus palabras, resume por qué vender el puesto es parte del método y no un extra, y cómo usarías las cinco efes con un candidato concreto."
    },
    "cap-06": {
        "preguntas": [
            {
                "q": "Una vez aprendido el método, ¿cuál es el mayor riesgo?",
                "opciones": [
                    "Volver a las viejas costumbres bajo presión",
                    "Usar demasiadas entrevistas",
                    "Depender en exceso de las referencias",
                    "Definir fichas de perfil muy detalladas"
                ],
                "correcta": 0,
                "porque": "La corazonada es cómoda y rápida; la disciplina consiste en seguir el método cuando menos ganas tienes."
            },
            {
                "q": "¿Qué efecto tiene tolerar a un solo jugador C en un equipo de jugadores A?",
                "opciones": [
                    "Ninguno, mientras haga su parte",
                    "Mejora el ambiente al bajar la exigencia",
                    "Puede degradar y vaciar de jugadores A al equipo",
                    "Solo afecta a su propia parte del trabajo"
                ],
                "correcta": 2,
                "porque": "Los A notan que se permite un rendimiento bajo, algunos deben cubrirlo y los mejores, que tienen opciones, empiezan a irse."
            },
            {
                "q": "¿Cuál es la mejor defensa de fondo contra la prisa al contratar?",
                "opciones": [
                    "Bajar la vara temporalmente",
                    "Mantener la cantera de candidatos siempre alimentada",
                    "Saltarse la entrevista cronológica",
                    "Aceptar al primer candidato razonable"
                ],
                "correcta": 1,
                "porque": "Si la cantera está llena, una vacante no te obliga a empezar de cero ni a bajar la vara."
            },
            {
                "q": "¿Por qué no basta con encontrar al jugador A?",
                "opciones": [
                    "Porque siempre pide demasiado dinero",
                    "Porque los jugadores A no existen en la práctica",
                    "Porque las referencias suelen fallar",
                    "Porque encontrar a la persona correcta y lograr que se sume son dos tareas distintas"
                ],
                "correcta": 3,
                "porque": "La gente buena tiene opciones; si no vendes de forma activa, la pierdes aunque la hayas encontrado."
            }
        ],
        "reflexion": "Explica con tus palabras por qué la disciplina de contratar bien se pone a prueba justo bajo presión, y qué error te costaría más caro evitar."
    }
}

for c in d['capitulos']:
    if c.get('tarjetas') and c['id'] in examenes:
        c['examen'] = examenes[c['id']]

with open(path, 'w', encoding='utf-8') as f:
    json.dump(d, f, ensure_ascii=False, indent=2)

print('escrito')
