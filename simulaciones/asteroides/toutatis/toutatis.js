// 4179 Toutatis. Wikipedia: 4,75 × 1,95 km, dos lóbulos (unos 4,6 y 2,4 km); gira sobre su eje largo cada 5,38 días y ese eje da vueltas (precesión) cada 7,38 días.
// Chang'e 2 pasó el 13 dic 2012 a 3,2 km, a 10,73 km/s. El 29 sep 2004 pasó a 0,0104 UA de la Tierra (unos 4 veces la distancia a la Luna). 1 unidad = 100 m. El relieve fino es dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, caja, panel, mt, M, chips, alElegir, chico } from '../../comun/sondas.js';
import { forma, cuerpo } from '../../comun/rocas.js';
const PI = Math.PI, F = [["Huang 2013 · Toutatis visto por la Chang'e 2 (Scientific Reports)", "https://doi.org/10.1038/srep03411"], ["Hudson 1995 · Su forma y su giro, con radar (Science)", "https://doi.org/10.1126/science.270.5233.84"], ['Wikipedia · 4179 Toutatis', 'https://en.wikipedia.org/wiki/4179_Toutatis'], ['Wikipedia · Chang\'e 2', 'https://en.wikipedia.org/wiki/Chang%27e_2']];
const TO = forma({ lob:[{ c:[-11, 0, 0], r:[13, 9.5, 8.5] }, { c:[13, .5, 0], r:[11, 6.5, 6] }], k:3, cra:30, r0:.5, r1:3, hondo:.2, semilla:12 });
const col = { detalle:chico() ? 64 : 96, amp:[.15, 1], color:[0x8d8273, 0x5d564c], rep:.5, alto:0 };
function change(){ const g = new THREE.Group(); caja(2, 2, 2, mt(0xc8a24a, .4, .6), g, 0, 0, 0); for (const s of [-1, 1]) panel(1.4, 4, g, s*3.2, 0, 0).rotation.z = PI/2; g.scale.setScalar(.8); return g; }

const S1 = escena({ sol:[1, .3, .5], luz:3.4, cielo:.05, astros:7000 }), m1 = cuerpo(TO, col); S1.add(m1);
const nave = change(); S1.add(nave); let u = 0;
const t1 = { S:S1, brillo:.05, k:'El paso de la Chang\'e 2', v:{ p:[0, 25, 95], t:[0, 0, 0], near:.05, far:20000, min:15, max:800, k:1.5 },
  html:`<h3>Una foto a 3 kilómetros</h3><p>El <b>13 de diciembre de 2012</b> la nave china <b>Chang'e 2</b>, que antes había estudiado la Luna, pasó junto al asteroide <b>Toutatis</b> a solo <b>3,2 km</b>, a <b>10,73 km por segundo</b>.</p><p>No podía frenar: lo cruzó en un instante y sacó fotos mientras se alejaba. Así se vio de cerca por primera vez un asteroide que pasa cerca de la Tierra: un <b>maní</b> de casi 5 km, con dos bultos pegados.</p>${kv({ 'Tamaño': '4,75 × 1,95 km', 'Paso de la Chang\'e 2': '13 dic 2012', 'A qué distancia': '3,2 km', 'A qué velocidad': '10,73 km/s', 'Cerca de la Tierra': '29 sep 2004, a unos 1,5 millones de km' })}${nota('medidas, fecha y velocidad (Wikipedia). El relieve fino es dibujo. 1 unidad = 100 m.')}${mas(['../mathilde/', 'Mathilde'], ['../ida/', 'Ida y su luna'])}${fuentes(F)}`,
  entra(){ u = 0; },
  paso(dt, s, a){ u = (u + dt/8) % 1; const x = (u - .5)*160; nave.position.set(x, 8, 32); a.msg('13 de diciembre de 2012', `La Chang'e 2 pasa a 3,2 km. A su velocidad cruza todo el asteroide en menos de medio segundo; aquí va en cámara lenta.`); },
  etq:[['Toutatis', '', V(0, 14, 0), null, 0], ['Chang\'e 2', '', () => nave.position.clone().add(V(0, 4, 0)), null, 0]] };

const S2 = escena({ sol:[1, .3, .5], luz:3.4, cielo:.08, astros:6000 }), m2 = cuerpo(TO, col), eje = new THREE.Group(); eje.add(m2); S2.add(eje);
const punta = []; const traza = linea(Array.from({ length:600 }, () => V()), 0xffb547, .8); traza.frustumCulled = false; S2.add(traza);
let t = 0, vel = 4;
const t2 = { S:S2, brillo:.05, k:'Gira dando tumbos', v:{ p:[0, 40, 110], t:[0, 0, 0], near:.05, far:20000, min:15, max:800, k:1.5 },
  html:`<h3>Ni trompo ni pelota: tumbos</h3><p>La Tierra gira alrededor de un eje fijo. <b>Toutatis no</b>: gira sobre su eje largo cada <b>5,38 días</b>, y al mismo tiempo ese eje va dando vueltas cada <b>7,38 días</b>.</p><p>Como los dos ritmos no encajan, nunca repite exactamente la misma posición. Desde el asteroide, el Sol saldría cada vez por un lugar distinto.</p><p>La línea naranja sigue la punta del bulto grande: mira que no dibuja un círculo.</p>${kv({ 'Giro sobre el eje largo': '5,38 días', 'Vuelta del eje': '7,38 días' })}${nota('los dos períodos (Wikipedia). El ángulo del eje es un dibujo.')}${fuentes(F)}`,
  mandos:chips('vt', [['1', '1 día por segundo'], ['4', '4 días por segundo']], '4'),
  liga(){ alElegir('vt', k => vel = +k); }, entra(){ t = 0; punta.length = 0; },
  paso(dt, s, a){ t += dt*vel; const ps = 2*PI*t/5.38, ph = 2*PI*t/7.38, th = .9;
    m2.rotation.set(0, 0, 0); m2.rotateX(ps); eje.rotation.set(0, 0, 0); eje.rotateY(ph); eje.rotateZ(th);
    eje.updateMatrixWorld(true); punta.push(V(-24, 0, 0).applyMatrix4(m2.matrixWorld)); if (punta.length > 600) punta.shift(); const L = punta.concat(Array(600 - punta.length).fill(punta[punta.length - 1]));
    traza.geometry.setFromPoints(L); a.msg(`Día ${num(t, 1)}`, 'Gira sobre su largo y, a la vez, su largo da vueltas.'); },
  etq:[] };
pagina({ paso:t1, tumbos:t2 }, 'paso');
