// Amaltea: la luna roja de Júpiter que pesa menos que el agua. Cifras de Wikipedia: 250 × 146 × 128 km, 0,86 g/cm³, órbita de 11 h 57 min a 181 366 km.
// La Galileo pasó a unos 160 km el 5 nov 2002 (con las cámaras apagadas). La forma fina es un dibujo con sus medidas.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, barra, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { forma, cuerpo } from '../../comun/rocas.js';
const PI = Math.PI, det = chico() ? 64 : 96, F = [["Anderson 2005 · Más liviana que el agua (Science)", "https://doi.org/10.1126/science.1110422"], ['Wikipedia · Amaltea', 'https://en.wikipedia.org/wiki/Amalthea_(moon)'], ['Wikipedia · Anillos de Júpiter', 'https://en.wikipedia.org/wiki/Rings_of_Jupiter']];
const AM = forma({ lob:[{ c:[-30, 4, 0], r:[100, 70, 62] }, { c:[45, -3, 2], r:[80, 66, 58] }], k:30, cra:30, r0:4, r1:30, hondo:.25, semilla:17 });
const col = { detalle:det, amp:[2.5, 15], color:[0xb5513a, 0x6e2a1e], rep:.2, alto:0 };

/* ---------- 1 · la luna roja, cerquita de Júpiter ---------- */
const S1 = escena({ sol:[1, .2, .4], luz:3, cielo:.08, astros:6000 }), K = 1/2000;   // 1 unidad = 2000 km
const ju = mundo('jupiter.webp', 71492*K, { seg:128 }); S1.add(ju);
const R1 = 181366*K; S1.add(linea(Array.from({ length:181 }, (_, k) => V(Math.cos(k/180*2*PI)*R1, 0, Math.sin(k/180*2*PI)*R1)), 0xff9a7a, .4));
const am1 = cuerpo(AM, { ...col, detalle:48 }); am1.scale.setScalar(K*60); S1.add(am1);
let t1 = 0;
const t1o = { S:S1, brillo:0, k:'La luna roja', v:{ p:[0, 110, 250], t:[0, 0, 0], near:.05, far:5000, min:40, max:900, k:1.7 },
  html:`<h3>La cosa más roja del sistema solar</h3><p><b>Amaltea</b> es una luna chiquita que gira muy pegada a Júpiter: a <b>181 000 km</b> de su centro, apenas 2,5 veces el radio del planeta. Da una vuelta en <b>menos de 12 horas</b>.</p><p>Tiene forma de papa (<b>250 × 146 × 128 km</b>) y es de lo más <b>rojo</b> que hay en el sistema solar. Quizás es azufre que llega desde la luna Ío, o algún otro material.</p><p>La descubrió <b>Edward Barnard</b> el 9 de septiembre de 1892, mirando por un telescopio en California. Fue la quinta luna de Júpiter que se encontró, la primera después de las cuatro de Galileo.</p>${kv({ 'Tamaño': '250 × 146 × 128 km', 'Distancia a Júpiter': '181 366 km', 'Una vuelta': '11 h 57 min', 'Descubierta': '9 sep 1892, Barnard' })}${nota('las cifras. Amaltea está dibujada 60 veces más grande para que se vea; la órbita y Júpiter están a escala entre sí.')}${mas(['../io/', 'Ío, la luna de los volcanes'], ['../1610/', 'Las cuatro lunas de Galileo'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt; const f = t1*.5; am1.position.set(Math.cos(f)*R1, 0, -Math.sin(f)*R1); am1.rotation.y = f; ju.rotation.y = t1*.2; a.msg('Una vuelta en 11 h 57 min', 'Amaltea siempre le muestra la misma cara a Júpiter (dibujada 60 veces más grande).'); },
  etq:[['Júpiter', '', V(0, 71492*K + 3, 0), null, 0], ['Amaltea', '×60', () => am1.position.clone().add(V(0, 8, 0)), null, 0]] };

/* ---------- 2 · más liviana que el agua ---------- */
const S2 = escena({ sol:[.8, .5, .6], luz:3, cielo:.2, astros:4000 }), am2 = cuerpo(AM, col); S2.add(am2);
const gal = new THREE.Group(); cil(8, 8, 8, M.osc, gal, 0, 0, 0, 10); mesh(new THREE.ConeGeometry(10, 5, 18, 1, true), mt(0xe2c26a, .35, .8, { side:THREE.DoubleSide }), gal, 0, 10, 0); gal.scale.setScalar(.8); S2.add(gal);
let t2 = 0;
const t2o = { S:S2, brillo:.05, k:'Más liviana que el agua', v:{ p:[120, 120, 420], t:[0, 0, 0], near:.5, far:20000, min:200, max:3000, k:1.7 },
  html:`<h3>Si hubiera una tina gigante, flotaría</h3><p>El <b>5 de noviembre de 2002</b>, la nave <b>Galileo</b> pasó a unos <b>160 km</b> de la superficie de Amaltea. No sacó fotos (tenía las cámaras apagadas), pero al pasar se <b>desvió un poquito</b> por su gravedad. Con ese desvío se calculó cuánto pesa.</p><p>Resultado: unos <b>0,86 gramos por centímetro cúbico</b>, menos que el agua. Una roca maciza pesaría tres veces más. Entonces Amaltea tiene que estar hecha de <b>hielo</b>, o ser un <b>montón de escombros con huecos</b>, o más probablemente un poco de las dos cosas.</p><p>Su polvo, arrancado por choques de piedritas, forma uno de los <b>anillos finitos de Júpiter</b>.</p>${kv({ 'Densidad': '0,86 g/cm³', 'Agua': '1 g/cm³', 'La Galileo pasó': '5 nov 2002, a unos 160 km', 'Fotos de ese paso': 'ninguna' })}${nota('la densidad y el paso de la Galileo. La forma fina es un dibujo con sus medidas, y la nave pasa repetida para que se vea.')}${mas(['../../asteroides/mathilde/', 'Mathilde, otra esponja'], ['../galileo/', 'La nave Galileo'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t2 = 0; },
  paso(dt, s, a){ t2 += dt; am2.rotation.y = t2*.08; const u = ((t2/8) % 1) - .5, y = 85; gal.position.set(u*600, y - Math.abs(u)*20*0 + (Math.abs(u) < .1 ? -6*(1 - Math.abs(u)/.1) : 0), 60); a.msg('5 de noviembre de 2002', Math.abs(u) < .1 ? 'Pasando a 160 km: la gravedad de Amaltea la desvía un poquito.' : 'La Galileo pasa casi rozando.'); },
  etq:[['Amaltea', '', V(0, 85, 0), null, 0], ['Galileo', '', () => gal.position.clone().add(V(0, 16, 0)), null, 0]] };

pagina({ roja:t1o, liviana:t2o }, 'roja');
