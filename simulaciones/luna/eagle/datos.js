import { num } from '../../comun/pilotaje.js';
export const FALLAS = {
  lado:['Se volcó', s => `Tocaste moviéndote a ${num(s.vh, 1)} m/s hacia un lado. Una pata se clava, y la nave sigue de largo y se tumba. El límite era 1,2 m/s.`],
  duro:['El golpe fue muy fuerte', s => `Bajabas a ${num(s.vv, 1)} m/s. Las patas aguantaban unos 3 m/s, y menos si además te movías de lado.`],
  roca:['Caíste sobre una roca', s => `Había una piedra de unos ${num(s.roca*100, 0)} cm debajo. Las patas estaban pensadas para piedras de hasta 60 cm. Por eso Armstrong siguió de largo.`],
  pendiente:['El suelo estaba muy inclinado', s => `La pendiente era de ${num(s.pend, 0)}° y el límite, 12°. Con más, la nave se vuelca.`],
  inclinado:['Llegaste inclinado', s => `Tocaste con ${num(s.tilt, 0)}° de inclinación. El límite era unos 6°.`],
  aborta:['Se acabó el tiempo: abortar', () => 'Ya no queda combustible para posarse. En la misión real, la cabina se habría soltado de la parte de abajo para volver a la órbita sin alunizar.'],
};
export const HISTORIA = `<p><b>El computador iba hacia las piedras.</b> El 20 de julio de 1969 el Eagle llegó largo: iba a caer varios kilómetros más allá de lo previsto, junto al cráter West, en un campo de rocas. A unos 125 metros de altura, cuando avanzaba a 15 m/s, Neil Armstrong tomó el mando.</p>
<p><b>Voló como un helicóptero.</b> Casi dejó de bajar y pasó por encima de las piedras. Se posó unos 335 metros más adelante y 120 metros a un lado de donde lo llevaba el computador. Buzz Aldrin le iba leyendo la altura y la rapidez.</p>
<p><b>El combustible.</b> A unos 30 metros se encendió la luz de combustible bajo. Tocaron el suelo cuando los instrumentos decían que quedaban unos 20 segundos. Después se descubrió que el líquido se movía dentro de los tanques y engañaba al sensor: quedaban unos 45.</p>
<p><b>Las alarmas.</b> Durante la bajada el computador avisó varias veces, con las alarmas 1202 y 1201, que tenía demasiado trabajo. En Houston ya habían visto algo así en un ensayo y dieron permiso para seguir. En el juego empiezas justo después.</p>
<p>Tocaron a 0,5 m/s hacia abajo y 0,6 m/s hacia la izquierda. Fue tan suave que las patas casi no se encogieron.</p>`;
export const EXACTO = `<ul><li>Publicado: altura y avance al tomar el mando (125 m y 15 m/s), los 335 y 120 metros de desvío, el tiempo, los límites de las patas, la altura del Sol, y el lugar y tamaño de los cráteres West y Little West.</li>
<li>Así se manejaba: el interruptor izquierdo cambia la bajada de a un pie por segundo (30 cm/s) y el computador mueve el acelerador. La palanca derecha solo inclina la nave.</li>
<li>Calculado por nosotros: el gasto de combustible, a partir del peso, el empuje y la gravedad de la Luna. El reloj marca los segundos que veían ellos, no los que se supieron después.</li>
<li>Aproximado: cada roca y cada cráter pequeño, la forma exacta de West, el camino de ida y el detalle del módulo.</li>
<li>Ayuda del juego: en Aprendiz la nave se endereza sola al soltar. La real se quedaba inclinada.</li></ul>`;
export const FUENTES = [
  ['NASA · foto de la huella, AS11-40-5878 (de ahí sale el grano del suelo)', 'https://science.nasa.gov/3d-resources/moon-apollo-astronaut-bootprint/'],
  ['NASA · el descenso y ascenso del Apolo 11, informe técnico TM X‑58040 (en inglés)', 'https://www.lpi.usra.edu/lunar/documents/Bennett_NASA-TM-X-58040.pdf'],
  ['Diario de la superficie lunar del Apolo · el primer alunizaje (en inglés)', 'https://history.nasa.gov/alsj/a11/a11.landing.html'],
  ['NASA · el tren de aterrizaje del módulo lunar, TN D‑6850 (en inglés)', 'https://ntrs.nasa.gov/api/citations/19720018253/downloads/19720018253.pdf'],
  ['Manual del módulo lunar para la prensa (en inglés)', 'https://apollojournals.org/alsj/LM04_Lunar_Module_ppLV1-17.pdf'],
  ['LROC · Tranquility Base vista desde la órbita (en inglés)', 'https://www.lroc.asu.edu/images/65'],
];
