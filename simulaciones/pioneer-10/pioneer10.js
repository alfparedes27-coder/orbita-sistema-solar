// Pioneer 10: la primera nave en cruzar el cinturón de asteroides y llegar a Júpiter (3 dic 1973), y su última señal (23 ene 2003, a unos 80 UA). Cifras de Wikipedia.
// Planetas con Astronomy Engine. El camino de la nave es un esquema: hasta Júpiter interpolado, después una recta hacia Aldebarán (Tauro).
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, panel, M, mt, chico, chips, alElegir } from '../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, D = PI/180, AN = 365.25*864e5, F = [["Turyshev 2012 · Por qué se frenaba (Physical Review Letters)", "https://doi.org/10.1103/PhysRevLett.108.241101"], ['Wikipedia · Pioneer 10', 'https://en.wikipedia.org/wiki/Pioneer_10'], ['NASA · Pioneer 10', 'https://science.nasa.gov/mission/pioneer-10/']];
const EPS = 23.4393*D, hv = (b, ms) => { const v = AE.HelioVector(b, AE.MakeTime(new Date(ms))); return V(v.x, v.y*Math.cos(EPS) + v.z*Math.sin(EPS), -v.y*Math.sin(EPS) + v.z*Math.cos(EPS)); };
const aS = (v, k) => V(v.x*k, v.z*k, -v.y*k);
const T0 = Date.parse('1972-03-03T01:49Z'), TJ = Date.parse('1973-12-03T00:00Z'), TF = Date.parse('2003-01-23T00:00Z');
const pT = hv(AE.Body.Earth, T0), pJ = hv(AE.Body.Jupiter, TJ), dir = V(Math.cos(70*D), Math.sin(70*D), Math.sin(-5*D)).normalize(), salida = pJ.clone().add(dir.clone().multiplyScalar(80 - pJ.length()));
function pos(ms){ if (ms <= TJ){ const u = (ms - T0)/(TJ - T0), a0 = Math.atan2(pT.y, pT.x); let a1 = Math.atan2(pJ.y, pJ.x); while (a1 < a0) a1 += 2*PI; const r = pT.length() + (pJ.length() - pT.length())*Math.sin(u*PI/2); return V(Math.cos(a0 + (a1 - a0)*u)*r, Math.sin(a0 + (a1 - a0)*u)*r, 0); }
  const u = Math.min(1.3, (ms - TJ)/(TF - TJ)); return pJ.clone().lerp(salida, u); }
function nave(){ const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(1.4, .2, .4, 32), mt(0xe8e8e8, .4, .5), g, 0, 0, 0).rotation.x = PI/2; caja(.6, .3, .5, mt(0xc8a24a, .4, .6), g, 0, 0, -.4); for (const s of [-1, 1]) barra(V(0, 0, -.4), V(s*1.8, -.6, -.6), .03, M.plata, g); return g; }

/* ---------- 1 · el viaje ---------- */
const S1 = escena({ sol:[0, 1, 0], luz:0, cielo:.4, astros:7000 }), K = 1;
S1.add(punto(0xffe9b0, 2, true));
const PL = [[AE.Body.Earth, 0x6fa8ff, 1], [AE.Body.Jupiter, 0xe3b98a, 11.9], [AE.Body.Saturn, 0xe8d6a0, 29.5], [AE.Body.Uranus, 0x9fe0e8, 84], [AE.Body.Neptune, 0x6f8cff, 165]];
for (const [b, c, p] of PL) S1.add(linea(Array.from({ length:181 }, (_, k) => aS(hv(b, T0 + k/180*p*AN), K)), c, .3));
const pts = Array.from({ length:301 }, (_, k) => aS(pos(T0 + (TF - T0)*k/300), K)); S1.add(linea(pts, 0xffb547, .6));
const pn = punto(0xffffff, 2.2, true), pj = punto(0xe3b98a, 1.8, true); S1.add(pn, pj);
let t1 = T0, corre = true;
const t1o = { S:S1, brillo:0, k:'El viaje', v:{ p:[30, 70, 60], t:[25, 0, -10], near:.05, far:5000, min:5, max:600, k:1.7 },
  html:`<h3>La primera en ir más allá de Marte</h3><p><b>Pioneer 10</b> salió el <b>3 de marzo de 1972</b>. Nadie sabía si se podía atravesar el <b>cinturón de asteroides</b> sin chocar: lo cruzó sin problemas.</p><p>El <b>3 de diciembre de 1973</b> pasó a <b>132 252 km</b> de las nubes de <b>Júpiter</b>, la primera nave en visitarlo. El tirón de Júpiter la lanzó fuera del sistema solar.</p><p>Desde entonces viaja hacia la estrella <b>Aldebarán</b>, el ojo rojo del Toro. Tardaría <b>más de dos millones de años</b> en llegar a donde está hoy esa estrella.</p>${kv({ 'Salió': '3 mar 1972', 'Júpiter': '3 dic 1973, a 132 252 km', 'Rumbo': 'hacia Aldebarán, en Tauro', 'Llegaría en': 'más de 2 millones de años' })}${nota('las fechas y las cifras; los planetas en su lugar real (Astronomy Engine). El camino de la nave es un esquema con la dirección aproximada de Aldebarán.')}${mas(['../voyager-1/', 'Voyager 1'], ['../jupiter/', 'Júpiter'])}${fuentes(F)}`,
  mandos:`<input type="range" id="d1" min="${T0}" max="${TF}" step="${AN/24}" value="${T0}" aria-label="Fecha" style="width:100%"><button class="chip" id="p1">❚❚ Pausa</button>`,
  liga(){ $('d1').oninput = () => { t1 = +$('d1').value; corre = false; }; $('p1').onclick = () => corre = !corre; }, entra(){ t1 = T0; corre = true; },
  paso(dt, s, a){ if (corre){ t1 += dt*AN*(t1 < TJ ? .25 : 2); if (t1 > TF) t1 = T0; $('d1').value = t1; } $('p1').textContent = corre ? '❚❚ Pausa' : '▶ Andar'; const p = pos(t1); pn.position.copy(aS(p, K)); pj.position.copy(aS(hv(AE.Body.Jupiter, t1), K));
    a.msg(new Date(t1).getUTCFullYear().toString(), `A ${num(p.length(), 1)} UA del Sol.${t1 < TJ ? ' Rumbo a Júpiter.' : ''}`); },
  etq:[['Sol', '', V(0, 1.6, 0), null, 0], ['Pioneer 10', '', () => pn.position.clone().add(V(0, 2, 0)), null, 0], ['Júpiter', '', () => pj.position.clone().add(V(0, 1.6, 0)), null, 0], ['→ Aldebarán', '', () => aS(salida, K).add(V(0, 3, 0)), null, 0]] };

/* ---------- 2 · la última señal ---------- */
const S2 = escena({ sol:[1, .4, .5], luz:3, cielo:.2, astros:6000 }), pn2 = nave(); pn2.position.set(22, 0, 0); pn2.rotation.y = -PI/2 + .9; pn2.scale.setScalar(2); S2.add(pn2);
const ti = mundo('tierra-dia.webp', 2.4, { seg:48 }); ti.position.set(-34, 0, 0); S2.add(ti);
const ondas = Array.from({ length:6 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 40), new THREE.MeshBasicMaterial({ color:0x9fffb0, transparent:true })); m.rotation.y = PI/2; S2.add(m); return m; });
const PASOS = [['27 de abril de 2002', 'Último día con datos: la nave está a 80,22 UA. La señal tarda unas 11 horas en llegar.', 1], ['Fines de 2002', 'La pila de plutonio da cada vez menos electricidad. La señal se debilita.', .5], ['23 de enero de 2003', 'Última señal, apenas un susurro, a unos 80 UA. Después, silencio.', .18], ['Hoy', 'Sigue viajando en silencio hacia Aldebarán, con su placa para quien la encuentre.', 0]];
let k2 = 0, t2 = 0;
const t2o = { S:S2, brillo:0, k:'La última señal', v:{ p:[-2, 14, 85], t:[-2, 0, 0], near:.05, far:5000, min:10, max:300, k:2 },
  html:`<h3>Treinta años hablando con la Tierra</h3><p>Pioneer 10 funcionaba con una <b>pila de plutonio</b> que da menos electricidad cada año. Siguió mandando datos <b>treinta años</b>.</p><p>El <b>27 de abril de 2002</b> llegaron sus últimos datos, desde <b>80 UA</b>: 80 veces la distancia de la Tierra al Sol. Su señal tardaba unas <b>11 horas</b> en llegar. El <b>23 de enero de 2003</b> se escuchó por última vez: ya no tenía electricidad para mandar más.</p><p>Lleva una <b>placa</b> dorada de 15 × 23 cm con un dibujo de dos personas y un mapa para encontrar la Tierra, por si alguien la encuentra algún día.</p>${kv({ 'Últimos datos': '27 abr 2002, a 80,22 UA', 'Última señal': '23 ene 2003', 'La señal tardaba': 'unas 11 horas', 'Placa': '15 × 23 cm, de aluminio dorado' })}${nota('las fechas y las cifras de Wikipedia. Las 11 horas salen de dividir 80 UA por la velocidad de la luz. La escena (distancias y ondas) es un dibujo.')}${mas(['../taller/pila-de-plutonio/', 'La pila de plutonio, en el taller'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="sg">Siguiente</button>`,
  liga(){ $('sg').onclick = () => { k2 = (k2 + 1) % 4; t2 = 0; }; }, entra(){ k2 = 0; t2 = 0; },
  paso(dt, s, a){ t2 += dt; if (t2 > 7){ k2 = (k2 + 1) % 4; t2 = 0; } const f = PASOS[k2][2]; ondas.forEach((o, i) => { const u = ((s*.25 + i/6) % 1); o.position.set(22 - u*56, 0, 0); o.scale.setScalar(.6 + u*3); o.material.opacity = f*(1 - u)*.9; }); pn2.rotation.z = s*.1; ti.rotation.y = s*.05;
    a.msg(PASOS[k2][0], PASOS[k2][1]); },
  etq:[['Tierra', '', V(-34, 3.4, 0), null, 0], ['Pioneer 10', 'a 80 UA (no a escala)', V(22, 3.8, 0), null, 0]] };

pagina({ viaje:t1o, senal:t2o }, 'viaje');
