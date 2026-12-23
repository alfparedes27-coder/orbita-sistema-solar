// Las dos maniobras: datos publicados y límites de contacto. Distancias en metros, velocidades en m/s, ángulos en grados.
export const NAVES = {
  dragon: {
    id:'dragon', t:'Crew Dragon', sub:'«Endeavour» · Demo‑2 · 31 may 2020', fecha:'2020-05-31', puerto:{ p:[21.2, 0, 0], n:[1,0,0], u:[0,1,0] }, sitio:'Harmony, puerto de adelante (IDA‑2)',
    punta:-.12, acel:.12, acelGiro:1.2, palancas:false, fov:14, masa:'12,5 toneladas',
    fino:{ v:.02, w:.1 }, grueso:{ v:.08, w:.4 },
    real:{ v0:.05, v1:.10, lat:.10, vlat:.04, ang:4, giro:4, w:.2 }, facil:{ v0:.03, v1:.20, lat:.25, vlat:.08, ang:6, giro:6, w:.5 }, borde:.62,
    lejos:{ r:220, x:5, y:-4, cab:3, gui:-4, giro:9 }, lec:{ r:45, x:3, y:-2.2, cab:4, gui:-5, giro:10 }, alto:20,
    sun:6, nadir:'htv', quien:'Houston y Hawthorne',
  },
  soyuz: {
    id:'soyuz', t:'Soyuz', sub:'MS‑13 · cambio de puerto a mano · 26 ago 2019', fecha:'2019-08-26', puerto:{ p:[-18.45, 5.72, 0], n:[0,1,0], u:[1,0,0] }, sitio:'Poisk, puerto de arriba',
    punta:-.5, acel:.04, acelGiro:.6, giroMax:.9, palancas:true, fov:7.5, masa:'7 toneladas',
    real:{ v0:.06, v1:.15, lat:.34, vlat:.10, ang:7, giro:10, w:.6 }, facil:{ v0:.04, v1:.25, lat:.42, vlat:.14, ang:9, giro:13, w:.8 }, borde:.47,
    lejos:{ r:200, x:6, y:5, cab:3, gui:-3, giro:14 }, lec:{ r:45, x:1.6, y:1.2, cab:1.8, gui:-2, giro:8 }, alto:70,
    sun:15, quien:'Moscú',
  },
};

// Pasos de la lección. ok(e, s): cuándo se cumple · bot: botones que se resaltan · seguir: espera al botón «Seguir»
const ab = Math.abs;
export const LECCION = {
  dragon: [
    { t:'Esta es la cámara de la nariz', x:'La cruz del centro es hacia donde apunta tu nave. El cuadro verde es el puerto. Tu trabajo: poner el cuadro sobre la cruz, derecho, y llegar despacio.', seguir:1 },
    { t:'Endereza la nave', x:'La estación se ve torcida. Toca ⟳ o ⟲ hasta que GIRO marque casi 0. En el espacio nada frena solo: para detener el giro, toca el botón contrario.', ok:e => ab(e.giro) < 1.2 && ab(e.wr) < .12 },
    { t:'Apunta la nariz', x:'Con las flechas de la derecha lleva CABECEO y GUIÑADA a casi 0. Toca una vez, espera y frena con la flecha contraria.', ok:e => ab(e.cab) < 1.2 && ab(e.gui) < 1.2 && ab(e.wc) < .12 && ab(e.wg) < .12 },
    { t:'Muévete de lado', x:'Ahora las flechas de la izquierda: mueven la nave sin girarla. Muévete hacia donde está el cuadro hasta que LADO y ALTO queden en menos de medio metro, y frena.', ok:e => e.lat < .5 && e.vlat < .06 },
    { t:'Avanza', x:'Toca AVANZAR hasta ir a unos 20 o 30 cm por segundo. La Dragon de verdad recorrió los 200 metros anteriores a unos 30 cm/s: más lento que caminar.', ok:e => -e.vr > .15 && -e.vr < .45 },
    { t:'Frena a los 20 metros', x:'Ese es el Punto 2, la última parada antes de tocar. Empieza a frenar cerca de los 28 m. La velocidad debe quedar en 0.', ok:e => e.r < 24 && ab(e.vr) < .03 },
    { t:'Revisa todo', x:'Ahora que estás cerca se nota cada error. Corrige con toques finos: LADO y ALTO a menos de 20 cm, ángulos a menos de 1,5°.', ok:e => e.lat < .2 && e.vlat < .025 && e.ang < 1.5 && ab(e.giro) < 1.5 && e.w < .12, fino:1 },
    { t:'Último tramo', x:'Avanza a unos 7 cm por segundo. Los límites reales son 5 a 10 cm/s: más lento y el anillo no engancha, más rápido y rebotas.', ok:e => -e.vr > .045 && -e.vr < .12 },
    { t:'Hasta el contacto', x:'Vigila la cruz blanca del fondo: tiene que tapar el centro del blanco negro. Corrige con toques finos y ten paciencia.', fin:1 },
  ],
  soyuz: [
    { t:'Este es el periscopio', x:'En la Soyuz se pilota mirando por aquí. Abarca 15 grados y cada cuadrito es 1 grado. El rombo con la cruz es el blanco: está fijo en la estación, justo frente al periscopio.', seguir:1 },
    { t:'Endereza la nave', x:'La palanca derecha gira la nave; al soltarla, la computadora la deja quieta. Con ⟲ y ⟳ pon el rombo derecho y con la palanca pon la estación de frente.', ok:e => ab(e.giro) < 1.5 && e.ang < 1 && e.w < .1 },
    { t:'Centra el blanco', x:'La palanca izquierda mueve la nave sin girarla, y aquí nada frena solo: para detenerte, empuja al lado contrario. Lleva el rombo al centro.', ok:e => e.lat < .35 && e.vlat < .05 },
    { t:'¿A qué distancia estás?', x:'En la Soyuz, a mano, nadie te lo dice: se mide con los cuadritos. Puerto de 2 cuadritos: unos 70 m. Rombo de 3 cuadritos: unos 3 m.', seguir:1 },
    { t:'Avanza', x:'Mantén apretado AVANZAR. Cada segundo de motor suma 4 cm/s; diez segundos, 40 cm/s. Con unos 6 segundos está bien.', ok:e => -e.vr > .15 && -e.vr < .5 },
    { t:'Detente a unos 3 metros', x:'Casi todos los pilotos paran cerca del puerto para revisar y entrar con un empujón conocido. Frena cuando el rombo mida unos 3 cuadritos.', ok:e => e.r < 7 && ab(e.vr) < .025 },
    { t:'Cruz sobre cruz', x:'La cruz blanca está separada de la placa. Si tapa el centro del rombo, estás derecho. Si se ve corrida, la nave está de lado o inclinada.', ok:e => e.lat < .15 && e.vlat < .025 && e.ang < 1.2 && ab(e.giro) < 2 },
    { t:'Empuja y toca', x:'Dos o tres segundos de AVANZAR: 8 a 12 cm/s. Se permite tocar entre 6 y 15 cm/s. La sonda entra sola en el cono.', fin:1 },
  ],
};

export const HISTORIA = {
  dragon: `<p><b>Lo que se vio por televisión.</b> El 31 de mayo de 2020 Doug Hurley y Bob Behnken llegaron a la estación en la primera Dragon con personas. A 220 metros, frente al puerto, Hurley apagó el piloto automático y movió la nave a mano con las pantallas táctiles. «Voló muy bien», dijo por radio.</p>
    <p><b>La parte que casi nadie cuenta:</b> después devolvió el mando y la nave se acopló sola. Las Dragon se acoplan solas; el modo manual es el respaldo.</p>
    <p>Tiempos típicos de la llegada: 11 minutos de los 220 a los 20 metros (unos 30 cm/s) y 5 minutos en los últimos 20 (unos 7 cm/s). El contacto fue a las 14:16 UTC y los 12 ganchos quedaron cerrados a las 14:27.</p>`,
  soyuz: `<p><b>Aquí sí se hizo a mano.</b> El 24 de agosto de 2019 una Soyuz sin tripulación no logró acoplarse en Poisk porque falló el sistema automático Kurs del puerto. Para dejarle libre el otro puerto, Alexander Skvortsov, Luca Parmitano y Drew Morgan subieron a su Soyuz MS‑13, se alejaron 38 metros y Skvortsov la acopló en Poisk a mano. Todo tomó 25 minutos.</p>
    <p>La astronauta Samantha Cristoforetti contó en su diario cómo se entrena: no hay medidor de distancia, se calcula con la cuadrícula; se para a unos 2 metros; y se debe tocar entre 6 y 15 cm/s.</p>
    <p><b>Sin computadora</b> es más difícil: la estación da una vuelta con cada órbita, unos 4 grados por minuto, y hay que seguirla a mano.</p>`,
};
export const FUENTES = [
  ['SpaceX · simulador oficial de acoplamiento (en inglés)', 'https://iss-sim.spacex.com/'],
  ['NASASpaceflight · la Dragon Endeavour se acopla (2020)', 'https://www.nasaspaceflight.com/2020/05/dragon-endeavour-docks-bob-doug-capture-flag/'],
  ['Spaceflight Now · horario de la llegada de Crew‑5', 'https://spaceflightnow.com/2022/10/05/crew-5-mission-timeline/'],
  ['Norma internacional de acoplamiento IDSS, rev. F (límites de contacto)', 'https://ntrs.nasa.gov/api/citations/20220011643/downloads/IDSS%20IDD%20Rev%20F%20Final_07262022.pdf'],
  ['NASA · la Soyuz MS‑13 cambia de puerto (2019)', 'https://www.nasa.gov/blogs/spacestation/2019/08/26/crew-relocates-russian-soyuz-spacecraft-to-different-port'],
  ['ESA · diario de Samantha Cristoforetti: acoplamiento manual', 'https://outpost42.esa.int/blog/diario-di-bordo/single/l-349-manual-approach-and-docking/'],
  ['Manual de la tripulación de la Soyuz (Centro Gagarin, 1999)', 'https://www.planet4589.org/space/articles/pao/CrewManual1999.pdf'],
];
