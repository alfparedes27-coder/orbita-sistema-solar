// Šteins (2008) y Lutetia (2010): los dos asteroides que Rosetta visitó camino al cometa 67P. 1 unidad = 1 km.
// Šteins 6,83 × 5,70 × 4,42 km, cráter Diamond de 2,1 km, giro 6,05 h; paso 5 sep 2008 a 800 km y 8,6 km/s.
// Lutetia 121 × 101 × 75 km, densidad 3,4 g/cm³, cráter mayor de unos 45 km; paso 10 jul 2010 a unos 3170 km y 15 km/s. Formas finas: dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, mesh, cil, caja, barra, M, mt, chips, alElegir, chico } from '../../comun/sondas.js';
import { forma, cuerpo } from '../../comun/rocas.js';
const PI = Math.PI, det = chico() ? 64 : 96;
const FS = [['Wikipedia · 2867 Šteins', 'https://en.wikipedia.org/wiki/2867_%C5%A0teins'], ['ESA · Rosetta', 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta']], FL = [['Wikipedia · 21 Lutetia', 'https://en.wikipedia.org/wiki/21_Lutetia'], ['ESA · Rosetta', 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta']];
function rosetta(){ const g = new THREE.Group(); caja(2.8, 2.1, 2, mt(0xc8a24a, .4, .6), g, 0, 0, 0); for (const s of [-1, 1]){ barra(V(s*1.4, 0, 0), V(s*2.6, 0, 0), .06, M.plata, g); caja(13, .06, 2.3, mt(0x1f2a52, .3, .6), g, s*9, 0, 0); } mesh(new THREE.CylinderGeometry(1.1, .25, .4, 24), M.plata, g, 0, 0, 1.3).rotation.x = PI/2; g.scale.setScalar(.12); return g; }
// Šteins: un diamante (dos conos unidos por la base, redondeados)
const diam = (p) => { const x = p[0]/3.415, y = p[1]/2.21, z = p[2]/2.85, e = Math.hypot(x, y*.9, z) - 1, o = (Math.abs(x)*.45 + Math.abs(y)*1 + Math.hypot(x, z)*.75)/1.25 - 1; return Math.max(e, o)*2.3; };
const ST = forma({ sdf:diam, cra:22, r0:.08, r1:.4, hondo:.2, semilla:5, fijos:[[[0, 1, .15], 1.05, .35]] });
const LU = forma({ lob:[{ c:[-8, -4, 0], r:[54, 46, 35] }, { c:[14, 6, 2], r:[44, 40, 32] }], k:12, cra:60, r0:2, r1:16, hondo:.2, semilla:41, fijos:[[[.3, .9, .2], 22.5, 6]] });

/* ---------- 1 · Šteins, el diamante (5 sep 2008) ---------- */
const S1 = escena({ sol:[1, .5, .4], luz:3.4, cielo:.05, astros:7000 }), st = cuerpo(ST, { detalle:det, amp:[.05, .3], color:[0xb4aa98, 0x7a7266], rep:.5, alto:.4 }); S1.add(st);
const n1 = rosetta(); S1.add(n1); let t = 0;
const t1 = { S:S1, brillo:.06, k:'Šteins', v:{ p:[6, 4, 14], t:[0, 0, 0], near:.02, far:5000, min:5, max:200, k:1.5 },
  html:`<h3>Un diamante en el cielo</h3><p>Rosetta salió en 2004 rumbo al cometa 67P. En el camino, el <b>5 de septiembre de 2008</b>, pasó a <b>800 km</b> del asteroide <b>Šteins</b>, a 8,6 km por segundo.</p><p>Šteins mide apenas <b>6,8 × 5,7 × 4,4 km</b> y tiene forma de <b>diamante</b>: ancho en el medio y en punta arriba y abajo. La ESA lo llamó «un diamante en el cielo». En la punta de arriba tiene un cráter de 2,1 km, al que pusieron de nombre <b>Diamond</b>.</p><p>Da una vuelta cada <b>6 horas</b>. Lo descubrió Nikolái Chernyj en Crimea, en 1969.</p>${kv({ 'Tamaño': '6,83 × 5,70 × 4,42 km', 'Gira cada': '6,05 horas', 'Rosetta pasó': '5 sep 2008, a 800 km', 'Cráter Diamond': '2,1 km' })}${nota('las medidas, el giro, la fecha, la distancia y el cráter. La forma fina es un dibujo de diamante.')}${mas(['../../cometas/philae/', 'Rosetta y Philae en el cometa'])}${fuentes(FS)}`,
  mandos:'', liga(){}, entra(){ t = 0; },
  paso(dt, s, a){ t += dt*1200; st.rotation.y = t/(6.05*3600)*2*PI; const u = ((s/12) % 1) - .5; n1.position.set(u*60, 3, 9); a.msg('5 de septiembre de 2008', 'Šteins gira cada 6 horas. Aquí pasan 20 minutos por segundo.'); },
  etq:[['Šteins', '', V(0, 3.6, 0), null, 0], ['Diamond', 'cráter de 2,1 km', () => V(0, 2.2, .4).applyQuaternion(st.quaternion), null, 0], ['Rosetta', '', () => n1.position.clone().add(V(0, 1.2, 0)), null, 0]] };

/* ---------- 2 · Lutetia (10 jul 2010) ---------- */
const S2 = escena({ sol:[.8, .5, .7], luz:3.4, cielo:.05, astros:7000 }), lu = cuerpo(LU, { detalle:det, amp:[1.2, 7], color:[0x9c9488, 0x5f5a52], rep:.5, alto:.5 }); S2.add(lu);
const n2 = rosetta(); n2.scale.setScalar(.6); S2.add(n2);
const t2 = { S:S2, brillo:.06, k:'Lutetia', v:{ p:[90, 60, 220], t:[0, 0, 0], near:.05, far:20000, min:90, max:2000, k:1.5 },
  html:`<h3>Lutetia: grande, viejo y pesado</h3><p>Dos años después, el <b>10 de julio de 2010</b>, Rosetta pasó a unos <b>3170 km</b> de <b>Lutetia</b>, a 15 km por segundo.</p><p>Lutetia es mucho más grande: <b>121 × 101 × 75 km</b>. Y es <b>pesado</b>: 3,4 gramos por centímetro cúbico, casi el triple que Mathilde. No es una esponja: es roca bastante maciza, quizás con algo de metal.</p><p>Está lleno de cráteres (el más grande mide unos 45 km), señal de que su superficie es muy vieja.</p>${kv({ 'Tamaño': '121 × 101 × 75 km', 'Densidad': '3,4 g/cm³', 'Rosetta pasó': '10 jul 2010, a unos 3170 km', 'Velocidad': '15 km/s', 'Descubierto': '15 nov 1852, por Hermann Goldschmidt' })}${nota('las medidas, la densidad, la fecha, la distancia y la velocidad (las fuentes dan 3162 y 3168 km). La forma fina es un dibujo; el cráter grande está con su tamaño, no en su lugar exacto.')}${mas(['../mathilde/', 'Mathilde, la esponja'])}${fuentes(FL)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ lu.rotation.y = s*.05; const u = ((s/14) % 1) - .5; n2.position.set(u*600, 40, 150); a.msg('10 de julio de 2010', 'Lutetia mide 121 km de largo; Rosetta es el puntito que pasa.'); },
  etq:[['Lutetia', '', V(0, 58, 0), null, 0], ['Rosetta', '', () => n2.position.clone().add(V(0, 5, 0)), null, 0]] };

/* ---------- 3 · los dos juntos, a escala ---------- */
const S3 = escena({ sol:[.7, .5, .8], luz:3.4, cielo:.08, astros:6000 }), lu3 = cuerpo(LU, { detalle:det, amp:[1.2, 7], color:[0x9c9488, 0x5f5a52], rep:.5, alto:.5 }), st3 = cuerpo(ST, { detalle:48, amp:[.05, .3], color:[0xb4aa98, 0x7a7266], rep:.5, alto:.4 });
lu3.position.x = -45; st3.position.x = 55; S3.add(lu3, st3);
const t3 = { S:S3, brillo:.06, k:'A escala', v:{ p:[0, 20, 340], t:[0, 0, 0], near:.05, far:20000, min:60, max:2000, k:1.6 },
  html:`<h3>Una pulga junto a una montaña</h3><p>Puestos juntos y a la misma escala, Šteins es un granito junto a Lutetia. Caben unos <b>18 Šteins</b> a lo largo de Lutetia.</p><p>Los dos son del <b>cinturón de asteroides</b>, entre Marte y Júpiter, pero son muy distintos: Šteins es chico y en forma de diamante; Lutetia, grande, pesado y lleno de cráteres.</p><p>Después de Lutetia, Rosetta durmió casi tres años y en 2014 llegó a su cometa, el 67P, que mide unos 4 km.</p>${nota('el tamaño de los dos, a la misma escala.')}${mas(['../../cometas/philae/', 'Rosetta y Philae'], ['../ida/#gaspra', 'Gaspra, el primer asteroide visitado'])}${fuentes([...FS, ...FL.slice(0, 1)])}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ lu3.rotation.y = s*.05; st3.rotation.y = s*.4; a.msg('A la misma escala', 'Lutetia (121 km) y Šteins (6,8 km).'); },
  etq:[['Lutetia', '', V(-45, 58, 0), null, 0], ['Šteins', '', V(55, 6, 0), null, 0]] };

pagina({ steins:t1, lutetia:t2, escala:t3 }, 'steins');
