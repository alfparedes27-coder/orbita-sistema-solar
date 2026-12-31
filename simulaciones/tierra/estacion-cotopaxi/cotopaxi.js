// La estación de la NASA en el Cotopaxi (1957-1982). Fuentes: NASA SP-4012 tabla 6-32 (Quito, STADAN, antena de 12 m), cable de la embajada de EE. UU. (2007), GlobalSecurity, Wikipedia (Minitrack, CLIRSEN).
// Lugar: en el límite de Pichincha y Cotopaxi (sin coordenadas exactas aquí). Las antenas, la órbita de ejemplo y el campo de antenas son un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { orbitaTierra } from '../../satelites/orbita-tierra.js';
const PI = Math.PI, D = PI/180, F = [['NASA · Historical Data Book, tabla 6-32 (estaciones)', 'https://www.nasa.gov/wp-content/uploads/static/history/SP-4012/vol3/table6.32.htm'], ['Embajada de EE. UU. · 50 años de la estación del Cotopaxi (2007)', 'https://www.scoop.co.nz/stories/WL0710/S01113.htm'], ['Wikipedia · Minitrack', 'https://en.wikipedia.org/wiki/Minitrack'], ['GlobalSecurity · Ecuador en el espacio', 'https://www.globalsecurity.org/space/world/ecuador/index.html']];
const latlon = (la, lo, r) => V(r*Math.cos(la*D)*Math.cos(lo*D), r*Math.sin(la*D), -r*Math.cos(la*D)*Math.sin(lo*D));

/* ---------- 1 · siguiendo satélites desde Ecuador ---------- */
const S1 = escena({ sol:[.4, .4, 1], luz:3, cielo:.2, astros:6000 }), O = orbitaTierra(S1, { perigeo:654, apogeo:3969, inc:34.25, periodo:134.27, w:4.2 });
const est = punto(0xffb547, 1.2, true), pE = latlon(-.7, -78.5, 6.42); est.position.copy(pE); O.ti.add(est);
const sat = punto(0xffffff, .8, true); S1.add(sat); const haz = linea([V(), V()], 0x9fffb0, .9); haz.frustumCulled = false; S1.add(haz);
let t1 = 0, oye = 0;
const t1o = { S:S1, brillo:0, k:'La estación', v:{ p:[-4, 4, 22], t:[0, 0, 0], near:.02, far:5000, min:8, max:200, k:1.7 },
  html:`<h3>Ecuador escuchaba a los satélites</h3><p>En <b>1957</b>, el mismo año del Sputnik, Estados Unidos y Ecuador instalaron en las faldas del <b>Cotopaxi</b>, en el límite entre Pichincha y Cotopaxi, una estación para <b>seguir satélites</b>. Era parte de <b>Minitrack</b>, una red de antenas repartidas por el mundo, muchas a lo largo de Sudamérica, porque los satélites pasaban sobre el ecuador.</p><p>Desde aquí se escuchó a los primeros satélites. La <b>última señal del Vanguard 1</b>, en mayo de 1964, se recibió en Quito. Después la estación tuvo una antena de <b>12 m</b> y siguió naves hasta el <b>Apolo-Soyuz</b> (1975) y el <b>segundo vuelo del transbordador Columbia</b> (1981).</p><p>En <b>1982</b> pasó a manos de Ecuador, al CLIRSEN, y empezó a recibir fotos de satélites que miran la Tierra.</p>${kv({ 'Instalada': '1957 (algunas fuentes dicen que empezó en 1958)', 'Red': 'Minitrack, después STADAN', 'Antena': '12 m', 'Siguió': 'Vanguard, Apolo-Soyuz, el Columbia…', 'Pasó a Ecuador': '1982 (CLIRSEN)' })}${nota('las fechas y las misiones, según la NASA, la embajada de EE. UU. y otras fuentes; las fechas de inicio no coinciden del todo. El lugar en el globo es aproximado y el satélite que pasa es el Vanguard 1 con su órbita real. La Tierra gira más despacio que de verdad para que Ecuador quede a la vista.')}${mas(['../../satelites/vanguard-1/', 'Vanguard 1, cuya última señal se oyó en Quito'], ['../pegaso/', 'Pegaso, el satélite de Ecuador'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt*240; const p = O.en(t1); sat.position.copy(p); O.gira(t1*.12); const w = pE.clone().applyMatrix4(O.ti.matrixWorld), ve = w.clone().normalize().dot(p.clone().sub(w).normalize()) > .05; haz.geometry.setFromPoints(ve ? [w, p] : [w, w]); if (ve) oye += dt*240;
    a.msg(ve ? 'El Cotopaxi escucha al satélite' : 'Esperando el próximo paso', ve ? 'Mientras el satélite está sobre el horizonte, la estación recibe su señal.' : 'El satélite está del otro lado de la Tierra. Pasan 4 minutos por segundo.'); },
  etq:[['Cotopaxi', 'Ecuador', () => pE.clone().applyMatrix4(O.ti.matrixWorld).multiplyScalar(1.07), null, 0], ['Vanguard 1', '', () => sat.position.clone().add(V(0, .8, 0)), null, 0]] };

/* ---------- 2 · cómo se ubicaba un satélite: el interferómetro ---------- */
const S2 = escena({ sol:[.5, .8, .4], luz:2.6, cielo:.6, astros:0, fondo:0x2a3a4e });
mesh(new THREE.PlaneGeometry(80, 40), mt(0x5a6b3a, .95), S2, 0, 0, 0).rotation.x = -PI/2;
const cono = mesh(new THREE.ConeGeometry(8, 9, 48), mt(0x8a8a8a, .9), S2, 0, 4.5, -18); mesh(new THREE.ConeGeometry(2.6, 3, 48), mt(0xf2f4f6, .6), S2, 0, 7.6, -18);   // el volcán, de fondo
const ant = [-10, 10].map(x => { const g = new THREE.Group(); for (let i = 0; i < 6; i++){ barra(V(-3 + i*1.2, 0, 0), V(-3 + i*1.2, 1.2, 0), .04, M.plata, g); } barra(V(-3.2, 1.2, 0), V(3.2, 1.2, 0), .05, M.plata, g); g.position.set(x, 0, 4); S2.add(g); return g; });
const sat2 = punto(0xffffff, 1.2, true); S2.add(sat2); const r1 = linea([V(), V()], 0xffb547, .8), r2 = linea([V(), V()], 0x7fd8ff, .8); r1.frustumCulled = r2.frustumCulled = false; S2.add(r1, r2);
const t2o = { S:S2, brillo:.3, k:'Cómo medía', v:{ p:[0, 10, 34], t:[0, 6, 0], near:.05, far:500, min:10, max:120, k:1.7 },
  html:`<h3>Dos antenas que escuchan a la vez</h3><p>Minitrack no tenía antenas que giraran. Tenía <b>pares de antenas fijas</b> en el suelo, separadas varios metros.</p><p>Cuando un satélite pasa, su señal llega a una antena <b>un poquito antes</b> que a la otra (millonésimas de segundo). Midiendo esa diferencia se sabe hacia qué lado del cielo está. Con varios pasos y varias estaciones, se calcula su órbita.</p><p>Por eso necesitaban relojes muy bien ajustados y saber exactamente dónde estaba cada antena.</p>${nota('el método (Wikipedia, Minitrack). Las antenas, el volcán y las distancias son un dibujo.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ const u = ((s*.08) % 1)*2 - 1, p = V(u*40, 22 - u*u*6, -6); sat2.position.copy(p); const a1 = V(-10, 1.2, 4), a2 = V(10, 1.2, 4); r1.geometry.setFromPoints([p, a1]); r2.geometry.setFromPoints([p, a2]);
    const d = p.distanceTo(a1) - p.distanceTo(a2); a.msg('Diferencia de llegada', d > .5 ? 'La señal llega primero a la antena celeste: el satélite está a ese lado.' : d < -.5 ? 'La señal llega primero a la antena naranja.' : 'Llega a las dos a la vez: el satélite está justo en el medio.'); },
  etq:[['satélite', '', () => sat2.position.clone().add(V(0, 1.5, 0)), null, 0], ['Cotopaxi (dibujo)', '', V(0, 10, -18), null, 0]] };

pagina({ estacion:t1o, mide:t2o }, 'estacion');
