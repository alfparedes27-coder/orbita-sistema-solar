// SOHO perdida y rescatada (1998). Wikipedia: lanzada el 2 dic 1995, en L1. Contacto perdido el 25 jun 1998 (04:43:56 UTC) por órdenes equivocadas con un giróscopo.
// Arecibo y Goldstone la ubicaron con radar el 23 jul; señal el 3 ago; nave normal el 25 sep; instrumentos el 24 oct. Último giróscopo, 21 dic 1998; sin giróscopos desde el 1 feb 1999.
// Distancias y giro en la escena: dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [['Wikipedia · SOHO', 'https://en.wikipedia.org/wiki/Solar_and_Heliospheric_Observatory'], ['ESA · SOHO', 'https://www.esa.int/Science_Exploration/Space_Science/SOHO_overview2']];
function soho(){ const g = new THREE.Group(); caja(1.6, 1.4, 1.6, mt(0xc8a24a, .4, .6), g, 0, 0, 0); caja(1.4, 1.2, 1.4, mt(0xd9d4c6, .5, .3), g, 0, 1.3, 0); for (const s of [-1, 1]) panel(1.2, 2.6, g, s*2.3, 0, 0).rotation.z = PI/2; mesh(new THREE.CylinderGeometry(.5, .1, .2, 18), M.plata, g, 0, -.9, .6).rotation.x = .6; g.scale.setScalar(.5); return g; }
const PA = [[0, '2 dic 1995', 'SOHO sale hacia L1, un lugar a 1,5 millones de km de la Tierra, entre la Tierra y el Sol, desde donde mira al Sol sin parar.'], [4, '25 jun 1998', 'Unas órdenes equivocadas confunden a un giróscopo: la nave cree que gira 20 veces más rápido. Corrige de más, se desorienta y se apaga. Silencio.'], [8, '23 jul 1998', 'El radiotelescopio de Arecibo manda un pulso de radar y la antena de Goldstone escucha el eco: ¡la encontraron! Estaba girando lentamente.'], [12, '3 y 8 ago 1998', 'Al girar, sus paneles vuelven a ver el Sol: aparece la señal y después los datos.'], [16, 'Sep y oct 1998', 'Los ingenieros descongelan el combustible y la vuelven a orientar. El 24 de octubre funcionan todos los instrumentos.'], [20, 'Dic 1998 a feb 1999', 'Se rompe su último giróscopo. Le inventan una forma de orientarse sin ninguno. Y siguió trabajando décadas.']];

/* ---------- 1 · perdida y encontrada ---------- */
const S1 = escena({ sol:[1, .1, 0], luz:3, cielo:.15, astros:6000 }), ti = mundo('tierra-dia.webp', 1.5, { seg:64 }); ti.position.set(-11, 0, 0); S1.add(ti);
const sl = punto(0xffe9b0, 10, true); sl.position.set(60, 0, 0); S1.add(sl);
const sh = soho(); sh.position.set(5, 0, 0); S1.add(sh);
const rad = linea([V(), V()], 0x9fffb0, .9), eco = linea([V(), V()], 0x7fd8ff, .9); rad.frustumCulled = eco.frustumCulled = false; S1.add(rad, eco);
let t1 = 0;
const t1o = { S:S1, brillo:0, k:'Perdida y encontrada', v:{ p:[-3, 7, 34], t:[-3, 0, 0], near:.05, far:3000, min:6, max:300, k:1.8 },
  html:`<h3>Un rescate a 1,5 millones de kilómetros</h3><p><b>SOHO</b>, de la ESA y la NASA, mira al Sol desde 1996. En junio de 1998 la perdieron: unas órdenes equivocadas la dejaron girando sin control, con los paneles de espaldas al Sol, sin energía y helada.</p><p>No se sabía ni dónde apuntaba. Entonces usaron la antena de <b>Arecibo</b> como un radar: mandaron un pulso y la antena de Goldstone escuchó el eco. Así supieron dónde estaba y cómo giraba.</p><p>Poco a poco la despertaron, le derritieron el combustible congelado y la volvieron a orientar. Toca «Siguiente» o espera.</p>${kv({ 'Lanzada': '2 dic 1995', 'Perdida': '25 jun 1998', 'Encontrada por radar': '23 jul 1998', 'Todo funcionando': '24 oct 1998', 'Sin giróscopos desde': '1 feb 1999' })}${nota('las fechas y lo que pasó (Wikipedia). Las distancias y el giro de la nave son un dibujo.')}${mas(['../stereo/', 'STEREO: las dos caras del Sol'], ['../../telescopios/arecibo/', 'Arecibo'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="sg">Siguiente</button>`,
  liga(){ $('sg').onclick = () => { t1 = (Math.floor(t1/4) + 1)*4 % 24; }; }, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt*.6; if (t1 >= 24) t1 = 0; let p = PA[0]; for (const q of PA) if (t1 >= q[0]) p = q; const perdida = t1 >= 4 && t1 < 12; sh.rotation.set(perdida ? s*.4 : 0, perdida ? s*.7 : PI/2, 0);
    const pulso = t1 >= 8 && t1 < 12, u = (s*.5) % 1; rad.geometry.setFromPoints(pulso && u < .5 ? [ti.position.clone(), ti.position.clone().lerp(sh.position, u*2)] : [V(), V()]); eco.geometry.setFromPoints(pulso && u >= .5 ? [sh.position.clone(), sh.position.clone().lerp(ti.position, (u - .5)*2)] : [V(), V()]);
    a.msg(p[1], p[2]); },
  etq:[['Tierra', '', V(-11, 2.4, 0), null, 0], ['SOHO', '', () => sh.position.clone().add(V(0, 2, 0)), null, 0], ['Sol →', 'mucho más lejos', V(14, 2, 0), null, 0]] };

pagina({ rescate:t1o }, 'rescate');
