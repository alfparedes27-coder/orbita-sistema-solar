// Syncom 2 (26 jul 1963, la primera en órbita geosincrónica) y Syncom 3 (19 ago 1964, la primera geoestacionaria: llevó a EE. UU. los Juegos Olímpicos de Tokio). Wikipedia.
// La altura de 35 786 km sobre el ecuador es la de toda órbita geoestacionaria. La inclinación de Syncom 2 aquí (unos 33°) es aproximada.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, D = PI/180, RT = 6.371, RG = 42.164, F = [["Jonathan McDowell · Catálogo general de objetos espaciales", "https://planet4589.org/space/gcat/"], ['Wikipedia · Syncom', 'https://en.wikipedia.org/wiki/Syncom'], ['Wikipedia · Órbita geoestacionaria', 'https://en.wikipedia.org/wiki/Geostationary_orbit']];
function syncom(){ const g = new THREE.Group(); cil(.7, .7, .8, mt(0x2a3352, .4, .5), g, 0, 0, 0, 24); cil(.1, .1, .8, M.plata, g, 0, .8, 0, 12); g.scale.setScalar(1.3); return g; }

/* ---------- 1 · quieto sobre el ecuador ---------- */
const S1 = escena({ sol:[1, .3, .5], luz:3, cielo:.2, astros:6000 }), ti = mundo('tierra-dia.webp', RT, { seg:96 }); S1.add(ti);
S1.add(linea(Array.from({ length:181 }, (_, k) => V(Math.cos(k/180*2*PI)*RG, 0, Math.sin(k/180*2*PI)*RG)), 0xffb547, .6));
const s3 = syncom(); S1.add(s3); const haz = linea([V(), V()], 0x9fffb0, .8); haz.frustumCulled = false; S1.add(haz);
const bajo = punto(0xff7a59, 1.4, true); S1.add(bajo);
let t1 = 0;
const t1o = { S:S1, brillo:0, k:'Quieto en el cielo', v:{ p:[30, 35, 70], t:[0, 0, 0], near:.05, far:5000, min:10, max:400, k:1.7 },
  html:`<h3>El satélite que no se mueve</h3><p>A unos <b>35 786 km</b> sobre el ecuador, un satélite tarda exactamente <b>un día</b> en dar la vuelta a la Tierra: lo mismo que tarda la Tierra en girar. Desde el suelo, parece <b>quieto en el cielo</b>. Por eso las antenas de la televisión satelital apuntan siempre al mismo lugar y no tienen que moverse.</p><p>El primero que lo logró fue <b>Syncom 3</b>, lanzado el <b>19 de agosto de 1964</b>. Ese año llevó los <b>Juegos Olímpicos de Tokio</b> en vivo hasta Estados Unidos. Lo diseñó un equipo de la empresa Hughes dirigido por <b>Harold Rosen</b>.</p><p>El punto rojo es un satélite bajo, como la Estación Espacial: da 16 vueltas por día.</p>${kv({ 'Altura': '35 786 km sobre el ecuador', 'Una vuelta': 'un día, igual que la Tierra', 'Syncom 3': '19 ago 1964', 'Olimpiadas de Tokio': '1964, en vivo a EE. UU.', 'Hoy': 'apagado desde 1969, sigue allá arriba' })}${nota('las fechas, que fue el primero y lo de las Olimpiadas (Wikipedia). La altura es la de toda órbita geoestacionaria. El satélite está dibujado mucho más grande.')}${mas(['../telstar/', 'Telstar, que solo se veía un ratito'], ['../', 'Todos los satélites, en vivo'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt*1800; const ang = t1/86164*2*PI; ti.rotation.y = ang; s3.position.set(Math.cos(ang + 1)*RG, 0, -Math.sin(ang + 1)*RG); const sue = V(Math.cos(ang + 1)*RT, 0, -Math.sin(ang + 1)*RT); haz.geometry.setFromPoints([sue, s3.position]);
    const ab = t1/(92.7*60)*2*PI; bajo.position.set(Math.cos(ab)*(RT + .42), Math.sin(ab)*(RT + .42)*Math.sin(51.6*D), -Math.sin(ab)*(RT + .42)*Math.cos(51.6*D));
    a.msg(`Hora ${String(Math.floor((t1/3600) % 24)).padStart(2, '0')}:00`, 'Syncom gira junto con la Tierra: la línea verde siempre cae en el mismo lugar. Pasa media hora por segundo.'); },
  etq:[['Syncom 3', '', () => s3.position.clone().add(V(0, 2.5, 0)), null, 0], ['satélite bajo', '', () => bajo.position.clone().add(V(0, 1, 0)), null, 0]] };

/* ---------- 2 · Syncom 2 y su ocho ---------- */
const S2 = escena({ sol:[1, .4, .3], luz:3, cielo:.3, astros:6000 }), t2t = mundo('tierra-dia.webp', RT, { seg:96 }); t2t.rotation.y = 1.4; S2.add(t2t);
const INC = 33*D, s2 = syncom(); S2.add(s2);
const traza = linea(Array.from({ length:400 }, () => V()), 0xff7a59, 1); traza.frustumCulled = false; S2.add(traza);
let t2 = 0, hist = [];
const t2o = { S:S2, brillo:0, k:'Syncom 2: un ocho', v:{ p:[52, 10, 14], t:[8, 0, 0], near:.05, far:5000, min:8, max:400, k:1.7 },
  html:`<h3>Casi quieto: Syncom 2</h3><p>Un año antes, el <b>26 de julio de 1963</b>, <b>Syncom 2</b> llegó a la misma altura y también daba la vuelta en un día. Pero su órbita estaba <b>inclinada</b>: no iba sobre el ecuador.</p><p>Resultado: desde la Tierra no se quedaba quieto, sino que dibujaba un <b>ocho</b> en el cielo, subiendo al norte y bajando al sur cada día. Las antenas tenían que seguirlo. Mira la línea roja: es el punto de la Tierra que tiene justo debajo.</p>${nota('la fecha y que su órbita era geosincrónica pero no geoestacionaria. La inclinación de 33° es aproximada.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t2 = 0; hist = []; },
  paso(dt, s, a){ t2 += dt*1800; const ang = t2/86164*2*PI, la = Math.asin(Math.sin(INC)*Math.sin(ang)), lo = Math.atan2(Math.cos(INC)*Math.sin(ang), Math.cos(ang)) - ang;   // en el marco que gira con la Tierra
    const dirv = V(Math.cos(la)*Math.cos(lo), Math.sin(la), -Math.cos(la)*Math.sin(lo)); s2.position.copy(dirv).multiplyScalar(RG); hist.push(dirv.clone().multiplyScalar(RT*1.01)); if (hist.length > 400) hist.shift(); traza.geometry.setFromPoints(hist);
    a.msg('Syncom 2 (1963)', 'Siempre sobre el mismo meridiano, pero subiendo y bajando: un ocho.'); },
  etq:[['Syncom 2', '', () => s2.position.clone().add(V(0, 2.5, 0)), null, 0]] };

pagina({ quieto:t1o, ocho:t2o }, 'quieto');
