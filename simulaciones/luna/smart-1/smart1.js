// SMART-1 (ESA, 2003-2006): a la Luna con motor de iones y el choque final a propósito. Cifras de Wikipedia.
// La espiral es un esquema (el número de vueltas está reducido) y el choque, un dibujo con la velocidad y el lugar publicados.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, panel, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [['Wikipedia · SMART-1', 'https://en.wikipedia.org/wiki/SMART-1'], ['ESA · SMART-1', 'https://www.esa.int/Science_Exploration/Space_Science/SMART-1']];
function nave(){ const g = new THREE.Group(); caja(1, 1, 1, mt(0xc8a24a, .4, .6), g, 0, 0, 0); for (const s of [-1, 1]) panel(1, 3, g, s*2.1, 0, 0).rotation.z = PI/2; const az = mesh(new THREE.ConeGeometry(.35, 2.2, 16, 1, true), new THREE.MeshBasicMaterial({ color:0x7fb8ff, transparent:true, opacity:.55, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide }), g, 0, -1.6, 0); az.rotation.x = PI; g.userData.az = az; return g; }

/* ---------- 1 · la espiral: 14 meses de la Tierra a la Luna ---------- */
const S1 = escena({ sol:[1, .3, .4], luz:3, cielo:.2, astros:6000 }), RL = 60;   // 1 unidad = 6400 km; la Luna a 60
const ti = mundo('tierra-dia.webp', 1, { seg:64 }); S1.add(ti); const lu = mundo('luna.webp', .27, { seg:48 }); S1.add(lu);
S1.add(linea(Array.from({ length:129 }, (_, k) => V(Math.cos(k/128*2*PI)*RL, 0, Math.sin(k/128*2*PI)*RL)), 0x9a9fb3, .3));
const VUE = 18, pts = Array.from({ length:1201 }, (_, k) => { const u = k/1200, a = u*VUE*2*PI, r = 1.6 + Math.pow(u, 1.6)*(RL*.82); return V(Math.cos(a)*r, 0, Math.sin(a)*r*(.75 + .25*u)); });
const ruta = linea(pts, 0xffb547, .7); S1.add(ruta);
const n1 = nave(); n1.scale.setScalar(.5); S1.add(n1);
let u1 = 0;
const t1 = { S:S1, brillo:0, k:'La espiral', v:{ p:[0, 150, 95], t:[0, 0, 0], near:.05, far:5000, min:5, max:400, k:1.6 },
  html:`<h3>A la Luna, empujando suavecito</h3><p><b>SMART-1</b> fue la primera nave de Europa a la Luna. Salió el <b>27 de septiembre de 2003</b> y pesaba 367 kg.</p><p>En vez de un cohete fuerte que la lanzara en tres días, usó un <b>motor de iones</b>: empuja con una fuerza de apenas <b>68 milinewtons</b>, más o menos lo que pesa una moneda en la mano. Pero empuja durante meses sin parar.</p><p>Así fue dando vueltas a la Tierra, cada vez más grandes, durante <b>más de un año</b>, hasta que la Luna la atrapó el <b>15 de noviembre de 2004</b>. Llevaba <b>82 kg de xenón</b> como combustible.</p>${kv({ 'Salió': '27 sep 2003', 'La atrapó la Luna': '15 nov 2004', 'Fuerza del motor': '68 mN', 'Xenón': '82 kg', 'Masa': '367 kg' })}${nota('las fechas y las cifras. La espiral es un esquema: la real dio muchas más vueltas y no era tan pareja.')}${mas(['../../taller/motor-ionico/', 'El motor de iones, en el taller'], ['../../cometas/borrelly/', 'Deep Space 1, la primera con motor de iones'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ u1 = 0; },
  paso(dt, s, a){ u1 = Math.min(1, u1 + dt/40); const k = Math.round(u1*1200), p = pts[k], q = pts[Math.min(1200, k + 1)]; n1.position.copy(p); n1.lookAt(q); n1.rotateX(PI/2); n1.userData.az.material.opacity = .35 + .25*Math.sin(s*20);
    ruta.geometry.setDrawRange(0, k + 1); const la = 2.2 + u1*.3; lu.position.set(Math.cos(la)*RL, 0, Math.sin(la)*RL); if (u1 >= 1) u1 = 0;
    const mes = Math.round(u1*14); a.msg(`Mes ${mes} de 14`, u1 < .95 ? 'Empujando sin parar, la órbita se agranda vuelta tras vuelta.' : 'La Luna la atrapa: 15 de noviembre de 2004.'); },
  etq:[['Tierra', '', V(0, 2, 0), null, 0], ['Luna', '', () => lu.position.clone().add(V(0, 2, 0)), null, 0], ['SMART-1', '', () => n1.position.clone().add(V(0, 2, 0)), null, 0]] };

/* ---------- 2 · el final: un choque de costado ---------- */
const S2 = escena({ sol:[-.3, .6, .7], luz:3, cielo:.2, astros:5000 }), R2 = 80, lu2 = mundo('luna.webp', R2, { seg:200 }); S2.add(lu2);
const n2 = nave(); n2.scale.setScalar(.6); S2.add(n2);
const fla = punto(0xfff2c0, 1, true); S2.add(fla);
const pol = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(600*3), 3)), new THREE.PointsMaterial({ color:0xd9cfb8, size:.35, transparent:true })); pol.frustumCulled = false; S2.add(pol);
const vel = Array.from({ length:600 }, () => V(Math.random() - .3, Math.random()*1.2, Math.random() - .5).multiplyScalar(4 + Math.random()*10));
let t2t = 0;
const t2 = { S:S2, brillo:0, k:'El final', v:{ p:[60, 40, 120], t:[0, 78, 0], near:.05, far:5000, min:20, max:600, k:1.6 },
  html:`<h3>Un final a propósito, y mirado desde la Tierra</h3><p>Después de casi dos años estudiando la Luna, a SMART-1 se le acababa el combustible. La ESA decidió <b>estrellarla</b> a propósito, en un lugar y una hora en que los telescopios de la Tierra pudieran ver el destello.</p><p>El <b>3 de septiembre de 2006</b> chocó casi rozando el suelo, a unos <b>2 km por segundo</b>, en el Lago de la Excelencia. Varios telescopios vieron el <b>fogonazo</b>. En 2017, la nave LRO encontró la marca que dejó.</p>${kv({ 'Choque': '3 sep 2006, 05:42 UTC', 'Velocidad': 'unos 2 km/s', 'Lugar': '34° S, 46° O', 'La marca la encontró': 'la LRO, en 2017' })}${nota('la fecha, la hora, la velocidad y el lugar. El ángulo del choque, el destello y el polvo son un dibujo.')}${mas(['../destellos/', 'Destellos en la Luna'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ot">Otra vez</button>`,
  liga(){ $('ot').onclick = () => t2t = 0; }, entra(){ t2t = 0; },
  paso(dt, s, a){ t2t += dt; const u = Math.min(1, t2t/5), sue = V(0, R2, 0); n2.position.set(-60*(1 - u), R2 + 6*(1 - u), 0); n2.visible = u < 1; n2.lookAt(sue); n2.rotateX(-PI/2);
    const k = t2t - 5, p = pol.geometry.attributes.position.array; fla.scale.setScalar(k > 0 ? Math.max(0, 14*(1 - k/1.2)) : 0); fla.position.copy(sue);
    for (let i = 0; i < 600; i++){ const tt = Math.max(0, k), v = vel[i]; p[i*3] = v.x*tt; p[i*3 + 1] = R2 + Math.max(0, v.y*tt - .8*tt*tt); p[i*3 + 2] = v.z*tt; } pol.geometry.attributes.position.needsUpdate = true; pol.visible = k > 0; pol.material.opacity = Math.max(0, 1 - k/6);
    a.msg('3 de septiembre de 2006', k < 0 ? 'Bajando casi de costado…' : 'El destello se vio desde la Tierra.'); if (t2t > 13) t2t = 0; },
  etq:[['SMART-1', '', () => n2.position.clone().add(V(0, 3, 0)), () => n2.visible, 0]] };

pagina({ espiral:t1, final:t2 }, 'espiral');
