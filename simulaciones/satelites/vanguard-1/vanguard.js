// Vanguard 1 (17 mar 1958): el satélite más viejo que sigue en órbita y el primero con paneles solares. Cifras de Wikipedia.
// Órbita 654 × 3969 km, 34,25°, 134,27 min. La esfera mide 15 cm. La «pera» de la Tierra está exagerada muchísimo para que se vea.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { orbitaTierra, RTIERRA } from '../orbita-tierra.js';
const PI = Math.PI, F = [["O'Keefe 1959 · La Tierra con forma de pera (Science)", "https://doi.org/10.1126/science.129.3348.565"], ['Wikipedia · Vanguard 1', 'https://en.wikipedia.org/wiki/Vanguard_1'], ['NASA · Vanguard 1', 'https://science.nasa.gov/mission/vanguard-1/']];
function vanguard(){ const g = new THREE.Group(); mesh(new THREE.SphereGeometry(.75, 32, 16), mt(0xd8dade, .25, .9), g, 0, 0, 0); for (let i = 0; i < 6; i++){ const a = i/6*2*PI, c = caja(.28, .28, .04, mt(0x1f2a52, .3, .6), g, Math.cos(a)*.72, (i % 2 ? .25 : -.25), Math.sin(a)*.72); c.lookAt(0, 0, 0); }
  for (let i = 0; i < 6; i++){ const a = i/6*2*PI, d = V(Math.cos(a), (i % 2 ? .4 : -.4), Math.sin(a)).normalize(); barra(d.clone().multiplyScalar(.7), d.clone().multiplyScalar(4.5), .02, M.plata, g); } return g; }

/* ---------- 1 · en órbita desde 1958 ---------- */
const S1 = escena({ sol:[1, .3, .5], luz:3, cielo:.15, astros:6000 }), O = orbitaTierra(S1, { perigeo:654, apogeo:3969, inc:34.25, periodo:134.27, w:.6 });
const sat = punto(0xffffff, .6, true); S1.add(sat);
let t1 = 0;
const t1o = { S:S1, brillo:0, k:'En órbita', v:{ p:[10, 9, 24], t:[0, 0, 0], near:.02, far:5000, min:8, max:200, k:1.7 },
  html:`<h3>Una pelotita de 15 cm que lleva casi 70 años arriba</h3><p><b>Vanguard 1</b> salió el <b>17 de marzo de 1958</b>, el cuarto satélite de la historia. Era una esfera de aluminio de apenas <b>15 cm</b> y <b>1,46 kg</b>, con seis antenas.</p><p>Fue el primero con <b>paneles solares</b>: seis celditas que alimentaban su radio. Gracias a ellas transmitió más de <b>seis años</b>. Su última señal se escuchó en <b>Quito, Ecuador</b>, en mayo de 1964.</p><p>Hoy es el <b>objeto hecho por humanos más viejo que sigue en órbita</b>. Se calcula que caerá hacia fines del siglo XXII.</p>${kv({ 'Salió': '17 mar 1958', 'Tamaño y peso': '15 cm, 1,46 kg', 'Órbita': 'de 654 a 3969 km', 'Una vuelta': '134 minutos', 'Última señal': 'mayo de 1964, en Quito', 'Caería': 'hacia 2198 (estimado)' })}${nota('las cifras de Wikipedia. La órbita tiene su forma real; su orientación es aproximada. El punto blanco es el satélite, muchísimo más grande que de verdad.')}${mas(['../', 'Todos los satélites, en vivo'], ['../../cosmonautas/sputnik/', 'Sputnik 1'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt*300; sat.position.copy(O.en(t1)); O.gira(t1); a.msg('Una vuelta cada 134 minutos', `Ahora a ${num(sat.position.length()*1000 - 6371)} km de altura. Pasan 5 minutos por segundo.`); },
  etq:[['Vanguard 1', '', () => sat.position.clone().add(V(0, 1, 0)), null, 0]] };

/* ---------- 2 · la nave y la pera ---------- */
const S2 = escena({ sol:[.6, .6, .8], luz:3, cielo:.3, astros:3000 }), v2 = vanguard(); S2.add(v2);
const pera = new THREE.Mesh(new THREE.SphereGeometry(2.2, 64, 32), mt(0x5a8fd0, .7)); { const p = pera.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const y = p.getY(i)/2.2, k = 1 + .14*y*(1 - y*y)*2.6 + .06*y; p.setXYZ(i, p.getX(i)*k, p.getY(i)*(1 + .05*y), p.getZ(i)*k); } pera.geometry.computeVertexNormals(); } pera.position.set(9, 0, 0); S2.add(pera);
let modo = 'nave';
const t2o = { S:S2, brillo:.4, k:'La Tierra es una pera', v:{ p:[4.5, 2.5, 19], t:[4.5, 0, 0], near:.02, far:500, min:3, max:60, k:1.8 },
  html:`<h3>Un satélite que midió la forma de la Tierra</h3><p>Como Vanguard 1 es tan chiquito y tan liviano, su órbita cambia apenas por los <b>bultos de la Tierra</b>. Siguiéndolo durante meses, los científicos descubrieron en 1959 que la Tierra no es una esfera perfecta: el polo norte está un poquito más estirado y el sur un poquito más aplastado, como una <b>pera</b>.</p><p>Es una diferencia de unas decenas de metros en un planeta de 12 700 km: aquí está <b>exagerada miles de veces</b> para que se vea.</p>${nota('el tamaño, las antenas y los paneles. Lo de la pera es el título del artículo científico de 1959; la diferencia real es de unas decenas de metros (aquí, exagerada miles de veces).')}${mas(['../../tierra/mision-geodesica/', 'La Misión Geodésica en Ecuador: ¿melón o naranja?'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ v2.rotation.y = s*.4; v2.rotation.x = .3; pera.rotation.y = s*.2; a.msg('Vanguard 1 y la «pera»', 'Seis paneles solares, seis antenas y una Tierra (muy exagerada) con forma de pera.'); },
  etq:[['Vanguard 1', '15 cm', V(0, 1.4, 0), null, 0], ['La «pera» (exagerada)', '', V(9, 2.9, 0), null, 0]] };

pagina({ orbita:t1o, pera:t2o }, 'orbita');
