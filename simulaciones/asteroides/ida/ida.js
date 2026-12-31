// Ida y Dáctilo: la primera luna descubierta alrededor de un asteroide. 1 unidad = 1 km.
// Medidas de Ida (59,8 × 25,4 × 18,6 km) y de Dáctilo (unos 1,4 km); la forma fina de los dos es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, cil, caja, barra, M, mt, chips, alElegir, chico } from '../../comun/sondas.js';
import { forma, cuerpo } from '../../comun/rocas.js';
const PI = Math.PI, F = [['NASA · 243 Ida', 'https://science.nasa.gov/solar-system/asteroids/243-ida'], ['Wikipedia · 243 Ida', 'https://en.wikipedia.org/wiki/243_Ida'], ['Wikipedia · Dáctilo', 'https://en.wikipedia.org/wiki/Dactyl_(moon)']];
// Ida: tres bultos que suman unos 59,8 × 25,4 × 18,6 km
const ID = forma({ lob:[{ c:[-17, 1, 0], r:[13.5, 10.5, 8.8] }, { c:[0, -1, 0], r:[12, 12.2, 9.3] }, { c:[17, 1.5, .5], r:[12.9, 10, 8.5] }], k:4, cra:26, r0:1.2, r1:5, hondo:.2, semilla:11 });
const DA = forma({ lob:[{ c:[0, 0, 0], r:[.8, .7, .6] }], cra:6, r0:.1, r1:.3, hondo:.2, semilla:3 });
const det = chico() ? 64 : 90;
function sistema(S){ const g = new THREE.Group(); S.add(g); const ida = cuerpo(ID, { detalle:det, amp:[.6, 3], color:[0xa89c88, 0x6f665a], rep:.55, alto:.6 }); g.add(ida); const da = cuerpo(DA, { detalle:30, amp:[.05, .2], color:[0x9d9282, 0x6a6155] }); g.add(da); return { g, ida, da }; }
const ROT = 4.63*3600, PER = 20*3600, A = 90;   // giro de Ida (4,63 h, al revés) y vuelta de Dáctilo (unas 20 h a unos 90 km; su órbita no se conoce bien)
// la nave Galileo, sencilla
function galileo(){ const g = new THREE.Group(); cil(1.1, 1.1, 1.1, M.osc, g, 0, 0, 0, 10); cil(.12, .12, 3, M.plata, g, 0, 1.6, 0, 12); mesh(new THREE.ConeGeometry(1.2, .7, 18, 1, true), mt(0xe2c26a, .35, .8, { side:THREE.DoubleSide }), g, 1.6, 2.4, 0).rotation.z = -1.2; for (const s of [-1, 1]){ barra(V(s*1.1, .2, 0), V(s*3.2, 0, 0), .05, M.plata, g); cil(.22, .22, 1.1, mt(0x3a3d44, .5, .5), g, s*3.4, 0, 0, 16).rotation.z = PI/2; } g.scale.setScalar(.8); return g; }

/* ---------- 1 · el paso de la Galileo, 28 ago 1993 ---------- */
const S1 = escena({ sol:[1, .3, .5], luz:3.2, cielo:.05, astros:7000 }), A1 = sistema(S1), nave = galileo(); S1.add(nave);
const orb1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length:129 }, (_, k) => { const a = k/128*2*PI; return V(Math.cos(a)*A, Math.sin(a)*A*Math.sin(8*PI/180), Math.sin(a)*A); })), new THREE.LineBasicMaterial({ color:0x7fd8ff, transparent:true, opacity:.35 })); S1.add(orb1);
let t = 0, vel = 600;
const t1 = { S:S1, brillo:.06, k:'El paso', v:{ p:[60, 70, 190], t:[0, 0, 0], near:.05, far:20000, min:10, max:3000, k:1.5 },
  html:`<h3>Un asteroide con forma de papa… y una luna</h3><p>Camino a Júpiter, el <b>28 de agosto de 1993</b>, la nave <b>Galileo</b> pasó a unos <b>2400 km</b> del asteroide <b>Ida</b>, a más de 12 km por segundo.</p><p>Ida mide <b>59,8 × 25,4 × 18,6 km</b> y da una vuelta sobre sí misma cada <b>4,63 horas</b>, al revés que la Tierra.</p><p>A su lado gira <b>Dáctilo</b>, de apenas 1,4 km: la <b>primera luna</b> encontrada alrededor de un asteroide. Estaba a unos 90 km de Ida.</p>${kv({ 'Ida': '59,8 × 25,4 × 18,6 km', 'Gira cada': '4,63 horas', 'Dáctilo': 'unos 1,4 km', 'Distancia entre los dos': 'unos 90 km', 'Familia': 'Koronis, cinturón de asteroides' })}${nota('las medidas, el giro y el paso de la nave. La órbita de Dáctilo «no se conoce bien»: aquí es un círculo de 90 km con una vuelta de unas 20 horas. La forma fina de los dos es un dibujo.')}${mas(['../../taller/antena-galileo/', 'La antena de la Galileo'], ['../../cinturon/', 'El cinturón de asteroides'])}${fuentes(F)}`,
  mandos:chips('ve', [['600', '10 min por segundo'], ['3600', '1 hora por segundo']], '600'),
  liga(){ alElegir('ve', k => vel = +k); },
  entra(){ t = 0; },
  paso(dt, s, a){ t += dt*vel; A1.ida.rotation.y = -t/ROT*2*PI; const f = t/PER*2*PI; A1.da.position.set(Math.cos(f)*A, Math.sin(f)*A*Math.sin(8*PI/180), Math.sin(f)*A); A1.da.rotation.y = f;
    const u = ((t % 7200)/7200 - .5);   // la nave cruza cada 2 horas de simulación (en la realidad, una sola vez)
    nave.position.set(u*900, 60, 240); nave.rotation.y += dt*.3;
    a.msg('28 de agosto de 1993', `Ida gira cada 4,63 horas; Dáctilo da su vuelta en unas 20. Pasan ${vel === 600 ? '10 minutos' : 'una hora'} por segundo.`); },
  etq:[['Ida', '', V(0, 16, 0), null, 0], ['Dáctilo', '', () => A1.da.position.clone().add(V(0, 4, 0)), null, 0], ['Galileo', '', () => nave.position.clone().add(V(0, 6, 0)), null, 0]] };

/* ---------- 2 · la sorpresa: la foto que llegó meses después, línea por línea ---------- */
const S2 = escena({ sol:[.3, .6, 1], luz:2, cielo:.6, astros:0, fondo:0x070a12 }), cv = document.createElement('canvas'); cv.width = 384; cv.height = 256; const cx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map:tex, toneMapped:false }), S2, 0, 0, 0);
const foto = document.createElement('canvas'); foto.width = 384; foto.height = 256; { const f = foto.getContext('2d'); f.fillStyle = '#000'; f.fillRect(0, 0, 384, 256); f.save(); f.translate(170, 130); f.rotate(-.25); const g = f.createRadialGradient(-20, -10, 5, 0, 0, 110); g.addColorStop(0, '#d8d0c0'); g.addColorStop(1, '#6f665a'); f.fillStyle = g; f.beginPath(); f.ellipse(0, 0, 120, 52, 0, 0, 2*PI); f.fill(); for (let i = 0; i < 30; i++){ f.fillStyle = 'rgba(40,35,30,.35)'; f.beginPath(); f.arc((Math.sin(i*7.1))*100, (Math.cos(i*3.3))*38, 3 + (i % 5)*2, 0, 2*PI); f.fill(); } f.restore(); f.fillStyle = '#cfc6b4'; f.beginPath(); f.arc(330, 70, 3.5, 0, 2*PI); f.fill(); }
let lin = 0, visto = false;
const t2 = { S:S2, k:'La sorpresa', v:{ p:[0, 0, 9], t:[0, 0, 0], near:.05, far:300, min:3, max:30, k:2.3 },
  html:`<h3>El punto que nadie esperaba</h3><p>La antena grande de la Galileo <b>no se había abierto</b>. Las fotos de Ida tuvieron que bajar despacito por la antena chica, durante meses.</p><p>El <b>17 de febrero de 1994</b>, <b>Ann Harch</b>, del equipo de cámaras, miró una de esas fotos y vio un puntito junto al asteroide. Era una <b>luna</b>. La llamaron Dáctilo.</p><p>Mira cómo llega la foto, línea por línea, y busca el punto.</p>${nota('las fechas y quién la encontró. La «foto» es un dibujo, no la imagen real.')}${mas(['../../taller/antena-galileo/#planb', 'Por qué las fotos tardaban tanto'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="pu">¿Qué es ese punto?</button><button class="chip" id="ot" style="margin-left:6px">Otra vez</button>`,
  liga(){ $('pu').onclick = () => { visto = true; }; $('ot').onclick = () => { lin = 0; visto = false; }; },
  entra(){ lin = 0; visto = false; },
  paso(dt, s, a){ lin = Math.min(256, lin + dt*22); const n = Math.floor(lin); cx.fillStyle = '#000'; cx.fillRect(0, 0, 384, 256); if (n) cx.drawImage(foto, 0, 0, 384, n, 0, 0, 384, n); if (n < 256){ cx.fillStyle = '#ffb547'; cx.fillRect(0, n, 384, 2); }
    if (visto && n >= 256){ cx.strokeStyle = '#ffb547'; cx.lineWidth = 2; cx.beginPath(); cx.arc(330, 70, 14 + 3*Math.sin(s*4), 0, 2*PI); cx.stroke(); } tex.needsUpdate = true;
    a.msg(n < 256 ? 'Llegando desde la Galileo…' : visto ? '¡Dáctilo!' : 'Ya llegó la foto', n < 256 ? 'Con la antena chica, cada foto tardaba muchísimo.' : visto ? 'La primera luna encontrada alrededor de un asteroide.' : '¿Ves algo raro? Toca «¿Qué es ese punto?».'); } };

pagina({ paso:t1, sorpresa:t2 }, 'paso');
