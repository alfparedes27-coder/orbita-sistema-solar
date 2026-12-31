// Mariner 2 (1962): el primer viaje a otro planeta que salió bien. Fechas y cifras de Wikipedia; Tierra y Venus con Astronomy Engine.
// El camino entre los dos es un esquema (radio y ángulo interpolados), no la trayectoria calculada.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, DIA = 864e5, F = [["Barath 1963 · El calor de Venus (Science)", "https://doi.org/10.1126/science.139.3558.908"], ['Wikipedia · Mariner 2', 'https://en.wikipedia.org/wiki/Mariner_2'], ['NASA · Mariner 2', 'https://science.nasa.gov/mission/mariner-2/']];
const T0 = Date.parse('1962-08-27T06:53Z'), T1 = Date.parse('1962-12-14T20:00Z');
const hv = (b, ms) => { const v = AE.HelioVector(b, AE.MakeTime(new Date(ms))), e = 23.4393*PI/180; return V(v.x, v.y*Math.cos(e) + v.z*Math.sin(e), -v.y*Math.sin(e) + v.z*Math.cos(e)); };   // ecuatorial → eclíptica
const aS = (v, k) => V(v.x*k, v.z*k, -v.y*k);
function mariner(){ const g = new THREE.Group(); cil(.6, .6, .4, mt(0xc8a24a, .4, .6), g, 0, 0, 0, 6); for (const s of [-1, 1]) panel(.7, 1.6, g, s*1.3, 0, 0); barra(V(0, .2, 0), V(0, 1.8, 0), .04, M.plata, g); mesh(new THREE.CylinderGeometry(.55, .1, .15, 20), M.plata, g, 0, -.4, .3).rotation.x = .6; return g; }

/* ---------- 1 · el viaje ---------- */
const S1 = escena({ sol:[0, 1, 0], luz:0, cielo:.4, astros:6000 }), K = 20;
S1.add(punto(0xffe9b0, 3, true));
for (const [b, c] of [[AE.Body.Earth, 0x6fa8ff], [AE.Body.Venus, 0xf0d9a0]]) S1.add(linea(Array.from({ length:181 }, (_, k) => aS(hv(b, T0 + k*2.1*DIA), K)), c, .35));
const tie = punto(0x6fa8ff, 1.4, true), ven = punto(0xf0d9a0, 1.4, true), nav = punto(0xffffff, 1, true); S1.add(tie, ven, nav);
const pE = hv(AE.Body.Earth, T0), pV = hv(AE.Body.Venus, T1), a0 = Math.atan2(pE.y, pE.x), r0 = pE.length(); let a1 = Math.atan2(pV.y, pV.x); while (a1 < a0) a1 += 2*PI; const r1 = pV.length();
const camino = (u) => { const a = a0 + (a1 - a0)*u, r = r0 + (r1 - r0)*(1 - Math.cos(u*PI))/2; return V(Math.cos(a)*r, Math.sin(a)*r, 0); };
S1.add(linea(Array.from({ length:101 }, (_, k) => aS(camino(k/100), K)), 0xffb547, .6, .6));
let u1 = 0;
const t1 = { S:S1, brillo:0, k:'El viaje', v:{ p:[0, 42, 22], t:[0, 0, 0], near:.05, far:5000, min:5, max:300, k:1.7 },
  html:`<h3>El primer viaje a otro planeta que salió bien</h3><p>A comienzos de los años sesenta, las primeras naves a Venus y a Marte fallaban una tras otra. La <b>Mariner 1</b> se perdió en el lanzamiento. Su gemela, la <b>Mariner 2</b>, salió el <b>27 de agosto de 1962</b>.</p><p>Pesaba unos <b>204 kg</b>. Tardó casi cuatro meses en llegar, y el <b>14 de diciembre de 1962</b> pasó a <b>34 773 km</b> de Venus. Fue la primera nave que visitó otro planeta y mandó datos.</p>${kv({ 'Salió': '27 ago 1962', 'Pasó junto a Venus': '14 dic 1962', 'A': '34 773 km', 'Masa': 'unos 204 kg', 'Última señal': '3 ene 1963' })}${nota('las fechas y las cifras; la Tierra y Venus en su lugar de esos días (Astronomy Engine). El camino naranja es un esquema, no el calculado.')}${mas(['../venera13/', 'Venera 13 en el suelo de Venus'], ['../../jpl/sagan/', 'El museo de Sagan'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ u1 = 0; },
  paso(dt, s, a){ u1 = Math.min(1.25, u1 + dt/14); const u = Math.min(1, u1), ms = T0 + (T1 - T0)*u; tie.position.copy(aS(hv(AE.Body.Earth, ms), K)); ven.position.copy(aS(hv(AE.Body.Venus, ms), K)); nav.position.copy(aS(camino(u), K)); if (u1 >= 1.25) u1 = 0;
    a.msg(new Date(ms).toLocaleDateString('es-EC', { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' }), u < 1 ? `Día ${Math.round((ms - T0)/DIA)} del viaje.` : '¡Llegó! Pasa a 34 773 km de Venus.'); },
  etq:[['Sol', '', V(0, 1.6, 0), null, 0], ['Tierra', '', () => tie.position.clone().add(V(0, 1.4, 0)), null, 0], ['Venus', '', () => ven.position.clone().add(V(0, 1.4, 0)), null, 0], ['Mariner 2', '', () => nav.position.clone().add(V(0, 1.4, 0)), null, 0]] };

/* ---------- 2 · lo que descubrió ---------- */
const S2 = escena({ sol:[1, .3, .6], luz:3, cielo:.15, astros:6000 }), RV = 6.052, ve2 = mundo('venus.webp', RV, { seg:96 }); S2.add(ve2);
const m2 = mariner(); m2.scale.setScalar(.8); S2.add(m2);
const vie = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(500*3), 3)), new THREE.PointsMaterial({ color:0xffe9a0, size:.15, transparent:true, opacity:.7 })); vie.frustumCulled = false; S2.add(vie);
const vx = Array.from({ length:500 }, () => [Math.random()*90 - 45, (Math.random() - .5)*40, (Math.random() - .5)*40]);
const DES = { calor:['Un horno', 'Midió el calor que sale de Venus: abajo de las nubes hace unos <b>500 °C</b>, más que en un horno. Antes, algunos imaginaban selvas bajo las nubes.'], iman:['Sin imán', 'No encontró <b>campo magnético</b>: si tiene, es menos de la décima parte del de la Tierra. (En 1980 otra nave midió uno muy débil.)'], viento:['El viento del Sol', 'En el camino comprobó que del Sol sale un <b>viento</b> de partículas que sopla <b>siempre</b>, como había dicho el científico Eugene Parker.'] };
let des = 'calor';
const t2 = { S:S2, brillo:0, k:'Lo que descubrió', v:{ p:[18, 8, 28], t:[0, 0, 0], near:.05, far:5000, min:8, max:300, k:1.7 },
  html:`<h3>Tres descubrimientos en un solo viaje</h3><p>La Mariner 2 no tenía cámara. Llevaba instrumentos que medían calor, magnetismo y partículas. Toca cada uno.</p><p id="dtx"></p>${nota('lo que midió, según Wikipedia. La nave, el viento y la distancia en la escena son un dibujo (la nave pasó a casi 6 veces el radio de Venus).')}${fuentes(F)}`,
  mandos:chips('de', [['calor', 'Calor'], ['iman', 'Imán'], ['viento', 'Viento del Sol']], 'calor'),
  liga(){ alElegir('de', k => { des = k; $('dtx').innerHTML = DES[k][1]; }); $('dtx').innerHTML = DES[des][1]; }, entra(){ des = 'calor'; },
  paso(dt, s, a){ ve2.rotation.y = s*.02; const u = (s*.04) % 1; m2.position.set(-40 + u*80, 4, 14); m2.lookAt(0, 0, 0);
    const p = vie.geometry.attributes.position.array; vx.forEach((q, i) => { q[0] -= dt*12; if (q[0] < -45) q[0] = 45; p.set(q, i*3); }); vie.geometry.attributes.position.needsUpdate = true; vie.visible = des === 'viento';
    ve2.material.emissive.set(des === 'calor' ? 0x5a1800 : 0x000000);
    a.msg(DES[des][0], des === 'calor' ? 'Unos 500 °C bajo las nubes.' : des === 'iman' ? 'Ni rastro de un imán como el de la Tierra.' : 'Partículas del Sol que soplan sin parar.'); },
  etq:[['Venus', '', V(0, RV + 1.2, 0), null, 0], ['Mariner 2', '', () => m2.position.clone().add(V(0, 2, 0)), null, 0]] };

pagina({ viaje:t1, descubre:t2 }, 'viaje');
