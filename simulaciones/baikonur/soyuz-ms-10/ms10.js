// Soyuz MS-10 (11 oct 2018): el cohete falló y la cápsula salvó a Alekséi Ovchinin y Nick Hague. Cifras de Wikipedia.
// Despegue 08:40 UTC, aterrizaje 08:59 UTC (19 min 41 s), cima a 93 km, 6 a 7 g en la bajada. La causa: una rótula de un lateral deformada al armarlo.
// Las alturas y tiempos intermedios de la animación son aproximados. No se muestra nada peligroso para la tripulación: el escape funcionó.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, lim, mesh, cil, caja, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["RussianSpaceWeb · Soyuz MS‑10", "https://www.russianspaceweb.com/soyuz-ms-10.html"], ['Wikipedia · Soyuz MS-10', 'https://en.wikipedia.org/wiki/Soyuz_MS-10'], ['NASA · Hague y Ovchinin, a salvo (oct 2018)', 'https://www.nasa.gov/news-release/nasa-astronaut-nick-hague-roscosmos-cosmonaut-alexey-ovchinin-safe-after-soyuz-launch-abort/']];
function cohete(){ const g = new THREE.Group(), bl = mt(0xdfe3e6, .5, .1), gr = mt(0x5a6a50, .6, .2);
  const centro = new THREE.Group(); cil(.55, .55, 9, bl, centro, 0, 4.5, 0, 24); cil(.55, .55, 3, bl, centro, 0, 10.5, 0, 24); mesh(new THREE.ConeGeometry(.6, 2.5, 24), gr, centro, 0, 13.2, 0); g.add(centro);
  const lat = []; for (let i = 0; i < 4; i++){ const a = i/4*2*PI, l = new THREE.Group(); mesh(new THREE.CylinderGeometry(.18, .5, 6.5, 20), bl, l, 0, 3.6, 0); mesh(new THREE.ConeGeometry(.18, 1, 20), bl, l, 0, 7.3, 0); l.position.set(Math.cos(a)*.95, 0, Math.sin(a)*.95); l.userData.a = a; g.add(l); lat.push(l); }
  const cap = new THREE.Group(); mesh(new THREE.SphereGeometry(.5, 20, 12), mt(0x5b6450, .7, .2), cap, 0, 0, 0); cap.position.set(0, 12.6, 0); cap.scale.setScalar(2.2); g.add(cap);
  return { g, centro, lat, cap }; }

/* ---------- 1 · el escape ---------- */
const S1 = escena({ sol:[.6, .7, .5], luz:3, cielo:.8, astros:0, fondo:0x6a8fc2 });
mesh(new THREE.CircleGeometry(800, 64), mt(0xc9b48a, .95), S1, 0, 0, 0).rotation.x = -PI/2;
const C = cohete(); S1.add(C.g); C.cap.visible = false; const cap1 = C.cap.clone(); cap1.visible = true; S1.add(cap1); const fuego = punto(0xffb547, 4, true); S1.add(fuego); const para = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 12, 0, 2*PI, 0, PI/2), mt(0xff7a3a, .7, 0, { side:THREE.DoubleSide })); S1.add(para);
const PASOS = [[0, 'Despegue · 08:40 UTC', 'Ovchinin y Hague despegan de Baikonur rumbo a la Estación Espacial.'], [6, 'Se sueltan los laterales', 'A unos dos minutos, los cuatro cohetes de los costados tienen que alejarse en forma de cruz.'], [8, '¡Falla!', 'Uno de los laterales no se aleja bien y golpea el cuerpo central. El sistema lo detecta al instante.'], [10, 'Escape', 'Unos motores separan la nave del cohete. La cápsula sigue subiendo hasta unos 93 km y empieza a caer.'], [15, 'Bajada empinada', 'Bajan más empinado que de costumbre: sienten 6 a 7 veces su peso. Están entrenados para eso.'], [20, 'Paracaídas', 'Se abre el paracaídas grande.'], [24, 'Aterrizaje · 08:59 UTC', '19 minutos y 41 segundos después del despegue, en Kazajistán. Los dos, sanos.']];
const TL = { fin:28, vel:1, reloj:t => { const K = [[0, 0], [6, 2], [10, 2.3], [15, 7], [20, 16], [24, 19.7], [28, 19.7]]; let m = 0; for (let i = 1; i < K.length; i++) if (t <= K[i][0]){ m = K[i - 1][1] + (K[i][1] - K[i - 1][1])*(t - K[i - 1][0])/(K[i][0] - K[i - 1][0]); break; } else m = 19.7; return `${num(m, 1)} min`; }, pasos:PASOS.map(p => [p[0], p[1], p[2]]),
  al(t){ const sube = Math.min(t, 8), y = sube*sube*.6; C.g.position.y = t < 10 ? y : -500; fuego.position.set(0, y - .5, 0); fuego.visible = t < 10;
    C.lat.forEach((l, i) => { const u = lim((t - 6)/3, 0, 1), a = l.userData.a; l.position.set(Math.cos(a)*(.95 + u*6*(i === 1 ? .3 : 1)), -u*u*8, Math.sin(a)*(.95 + u*6*(i === 1 ? .3 : 1))); l.rotation.set(Math.sin(a)*u*1.2*(i === 1 ? .2 : 1), 0, -Math.cos(a)*u*1.2*(i === 1 ? .2 : 1)); });
    const k = t - 10, h = t < 10 ? y + 12.6 : k < 4 ? 50.6 + k*5 : Math.max(1, 70.6 - (k - 4)*7); cap1.position.set(t < 10 ? 0 : k*1.5, h, 0); cap1.visible = true;
    para.visible = t >= 20; para.position.copy(cap1.position).add(V(0, 4.5, 0)); },
  };
const t1 = { S:S1, brillo:.3, k:'El escape', tl:TL, v:{ p:[45, 40, 120], t:[8, 35, 0], near:.1, far:3000, min:10, max:400, k:1.7 },
  html:`<h3>Cuando el sistema de escape salva vidas</h3><p>El <b>11 de octubre de 2018</b>, el cosmonauta ruso <b>Alekséi Ovchinin</b> y el astronauta estadounidense <b>Nick Hague</b> despegaron de Baikonur en la <b>Soyuz MS-10</b>.</p><p>A unos dos minutos, cuando se soltaban los cohetes de los costados, uno no se alejó bien y chocó con el cuerpo central. El cohete falló, pero la nave tiene un <b>sistema de escape</b>: la separó al instante y la mandó en una bajada empinada y segura.</p><p>Aterrizaron <b>19 minutos y 41 segundos</b> después de despegar, en Kazajistán, los dos <b>sanos</b>. En marzo de 2019 volvieron a volar juntos y llegaron a la Estación.</p>${kv({ 'Despegue': '11 oct 2018, 08:40 UTC', 'Altura máxima': 'unos 93 km', 'Fuerza en la bajada': '6 a 7 veces su peso', 'Aterrizaje': '08:59 UTC, sanos', 'Volvieron a volar': '14 mar 2019, Soyuz MS-12' })}${nota('las horas y las cifras de Wikipedia. El cohete es un dibujo sencillo y los tiempos de cada paso son aproximados.')}${mas(['../soyuz/', 'Un lanzamiento de Soyuz desde Baikonur'], ['../../cabo-canaveral/escape/', 'La prueba de escape de la Dragon'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){} };

/* ---------- 2 · la causa ---------- */
const S2 = escena({ sol:[.6, .7, .5], luz:3, cielo:.6, astros:0, fondo:0x2a3346 }), C2 = cohete(); S2.add(C2.g);
const rot = mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshStandardMaterial({ color:0xff4a3a, emissive:0x801a10 }), S2, 0, 0, 0);
let ver = 'bien', t2 = 0;
const t2o = { S:S2, brillo:.3, k:'La causa', v:{ p:[13, 10, 22], t:[0, 5, 0], near:.05, far:500, min:5, max:80, k:1.7 },
  html:`<h3>Una pieza doblada al armar el cohete</h3><p>Los cuatro cohetes de los costados se sueltan a la vez y se abren como una flor: la llaman la <b>cruz de Koroliov</b>.</p><p>La comisión rusa que investigó encontró la causa el 31 de octubre de 2018: una <b>rótula</b> (una pieza redonda que sostiene uno de los laterales) se había <b>deformado</b> cuando armaron el cohete en Baikonur. Por eso ese lateral no se soltó como debía y golpeó el cuerpo central.</p><p>Compara una separación normal con la de la MS-10.</p>${nota('la causa, según la comisión rusa (Wikipedia). Cómo se mueve el lateral en la animación es un dibujo.')}${fuentes(F)}`,
  mandos:chips('vc', [['bien', 'Separación normal'], ['ms10', 'La de la MS-10']], 'bien'),
  liga(){ alElegir('vc', k => { ver = k; t2 = 0; }); }, entra(){ t2 = 0; },
  paso(dt, s, a){ t2 += dt; const u = lim((t2 % 5)/2.5, 0, 1); C2.lat.forEach((l, i) => { const mal = ver === 'ms10' && i === 1, a0 = l.userData.a, d = .95 + u*(mal ? .4 : 5), r = u*(mal ? .2 : 1.1);
    l.position.set(Math.cos(a0)*d, -u*u*(mal ? .5 : 4), Math.sin(a0)*d); l.rotation.set(Math.sin(a0)*r*(mal ? -1 : 1), 0, -Math.cos(a0)*r*(mal ? -1 : 1)); });
    rot.position.set(Math.cos(PI/2)*.8, 6.8, Math.sin(PI/2)*.8); rot.visible = ver === 'ms10'; C2.g.rotation.y = s*.15;
    a.msg(ver === 'ms10' ? 'MS-10: un lateral no se aleja' : 'Separación normal: la cruz de Koroliov', ver === 'ms10' ? 'El punto rojo: la rótula deformada. El lateral se queda pegado y golpea el centro.' : 'Los cuatro se abren a la vez, lejos del cuerpo central.'); } };

pagina({ escape:t1, causa:t2o }, 'escape');
