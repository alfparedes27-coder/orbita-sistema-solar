// 253 Mathilde: el asteroide esponja. 1 unidad = 1 km. Medidas 66 × 48 × 46 km, densidad 1,3 g/cm³, giro de 17,4 días.
// NEAR Shoemaker pasó el 27 jun 1997 a 1212 km y 9,93 km/s. Cráteres Karoo (33,4 km) e Ishikari (29,3 km). La forma fina y los huecos de adentro son dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, mesh, cil, caja, barra, M, mt, chips, alElegir, chico } from '../../comun/sondas.js';
import { forma, cuerpo, radio } from '../../comun/rocas.js';
const PI = Math.PI, F = [["Veverka 1997 · El sobrevuelo de Mathilde (Science)", "https://doi.org/10.1126/science.278.5346.2109"], ['Wikipedia · 253 Mathilde', 'https://en.wikipedia.org/wiki/253_Mathilde'], ['NASA · NEAR Shoemaker', 'https://science.nasa.gov/mission/near-shoemaker/']];
const MA = forma({ lob:[{ c:[-6, 0, 0], r:[27, 23, 22] }, { c:[8, 1, 0], r:[25, 22, 21] }], k:6, cra:40, r0:1.5, r1:9, hondo:.22, semilla:31,
  fijos:[[[.2, .3, 1], 16.7, 6], [[-.8, .5, .4], 14.6, 5], [[.7, -.6, .3], 11, 3.5], [[-.3, -.9, -.2], 10, 3]] });
const det = chico() ? 64 : 96, col = { detalle:det, amp:[.6, 3.5], color:[0x55524c, 0x2f2d2a], rep:.55, alto:.5 };   // muy oscura: refleja menos que el carbón

function near(){ const g = new THREE.Group(); cil(1.4, 1.4, 1.6, mt(0xc8a24a, .4, .6), g, 0, 0, 0, 8); for (let i = 0; i < 4; i++){ const a = i*PI/2, p = new THREE.Group(); caja(1.6, .05, 2.4, mt(0x1f2a52, .3, .6), p, 0, 0, 0); p.position.set(Math.cos(a)*2.2, .8, Math.sin(a)*2.2); p.rotation.y = -a; g.add(p); } mesh(new THREE.CylinderGeometry(.75, .2, .3, 24), M.plata, g, 0, 1.1, 0); g.scale.setScalar(1.3); return g; }

/* ---------- 1 · el paso de la NEAR, 27 jun 1997 ---------- */
const S1 = escena({ sol:[1, .35, .6], luz:3.6, cielo:.05, astros:7000 }), m1 = cuerpo(MA, col); S1.add(m1);
const nave = near(); S1.add(nave);
let t = 0, vel = 1;
const t1 = { S:S1, brillo:.06, k:'El paso', v:{ p:[50, 30, 140], t:[0, 0, 0], near:.05, far:20000, min:40, max:1500, k:1.5 },
  html:`<h3>Una roca negra y lentísima</h3><p>Camino a Eros, el <b>27 de junio de 1997</b> la nave <b>NEAR Shoemaker</b> pasó a <b>1212 km</b> de <b>Mathilde</b>, a casi <b>10 km por segundo</b>. Sacó más de 500 fotos.</p><p>Mathilde mide <b>66 × 48 × 46 km</b> y es <b>más oscura que el carbón</b>. Y gira lentísimo: tarda <b>17,4 días</b> en dar una vuelta. La Tierra da 17 vueltas mientras Mathilde da una.</p><p>Como giraba tan despacio, la nave solo alcanzó a ver <b>una mitad</b>. La otra nadie la ha visto.</p>${kv({ 'Tamaño': '66 × 48 × 46 km', 'Gira cada': '17,4 días', 'La NEAR pasó': '27 jun 1997, a 1212 km', 'Velocidad': '9,93 km/s' })}${nota('las medidas, el giro, la fecha, la distancia y la velocidad. La forma fina es un dibujo; los cráteres grandes están puestos con su tamaño, no en su lugar exacto.')}${mas(['../near/', 'La NEAR en Eros'], ['../ida/', 'Ida y Gaspra'])}${fuentes(F)}`,
  mandos:chips('ve', [['1', 'Tiempo real del paso'], ['86400', '1 día por segundo']], '1'),
  liga(){ alElegir('ve', k => vel = +k); },
  entra(){ t = 0; },
  paso(dt, s, a){ t += dt*vel; m1.rotation.y = t/(17.4*86400)*2*PI;
    const u = ((s*9.93/40) % 1) - .5; nave.position.set(u*500, 25, 90); nave.rotation.y += dt*.2;
    a.msg('27 de junio de 1997', vel === 1 ? 'A esta velocidad, Mathilde parece quieta: da una vuelta cada 17,4 días.' : `Un día por segundo: ahora sí se nota que gira. Día ${num(t/86400 % 17.4, 1)} de 17,4.`); },
  etq:[['Mathilde', '', V(0, 34, 0), null, 0], ['NEAR', '', () => nave.position.clone().add(V(0, 6, 0)), null, 0]] };

/* ---------- 2 · la esponja: misma masa, distinto tamaño ---------- */
const S2 = escena({ sol:[.6, .8, .7], luz:3, cielo:.25, astros:3000 });
const corte = new THREE.Plane(V(0, 0, -1), 0), m2 = cuerpo(MA, col); m2.position.x = -48; S2.add(m2);
m2.traverse(o => { if (o.material){ o.material = o.material.clone(); o.material.clippingPlanes = [corte]; o.material.side = THREE.DoubleSide; } });
const cvC = document.createElement('canvas'); cvC.width = cvC.height = 512; { const x = cvC.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512);
  // pedazos sueltos (dibujo) con huecos negros entre ellos
  for (let i = 0; i < 260; i++){ const px = 256 + Math.sin(i*12.9898)*43758.5 % 1*250, py = 256 + Math.sin(i*78.233)*12345.6 % 1*250, r = 10 + (i*37 % 13)*2.2; const g = 70 + (i*53 % 40); x.fillStyle = `rgb(${g},${g - 4},${g - 10})`; x.beginPath(); for (let k = 0; k < 7; k++){ const an = k/7*2*PI, rr = r*(.7 + .3*Math.sin(i + k*2.3)); x.lineTo(px + Math.cos(an)*rr, py + Math.sin(an)*rr); } x.fill(); } }
const tapaC = mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({ map:new THREE.CanvasTexture(cvC), roughness:.95 }), m2, 0, 0, -.2); tapaC.scale.set(32, 22.5, 1);   // la cara cortada
const solida = cuerpo(forma({ lob:[{ c:[0, 0, 0], r:[25, 19, 18] }], cra:20, r0:1, r1:5, hondo:.2, semilla:7 }), { detalle:det, amp:[.4, 2], color:[0x6a655c, 0x403c36], rep:.55, alto:.5 }); solida.position.x = 48; S2.add(solida);
let cortar = true;
const t2 = { S:S2, k:'La esponja', v:{ p:[0, 20, 210], t:[0, 0, 0], near:.5, far:20000, min:60, max:900, k:1.5 },
  html:`<h3>Pesa la mitad de lo que debería</h3><p>Al pasar, la nave se desvió un poquito por la gravedad de Mathilde. Con ese desvío se calculó cuánto pesa, y con las fotos, cuánto mide. Resultado: <b>1,3 gramos por centímetro cúbico</b>, apenas un poco más que el agua.</p><p>Las piedras de las que parece hecha (los meteoritos oscuros con carbono) pesan <b>más del doble</b>. Entonces Mathilde tiene que estar <b>llena de huecos</b>: no es una roca entera, sino un montón de pedazos sueltos con espacio entre ellos.</p><p>A la derecha, una roca maciza <b>con la misma masa</b>: es bastante más chica.</p>${kv({ 'Densidad de Mathilde': '1,3 g/cm³', 'Agua': '1 g/cm³', 'Meteoritos oscuros con carbono': 'más del doble que Mathilde' })}${nota('la densidad. Cómo están repartidos los huecos por dentro no se sabe: el corte es un dibujo. La roca maciza de la derecha está hecha con unas 2,7 g/cm³ como ejemplo.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ct">Cerrar el corte</button>`,
  liga(){ $('ct').onclick = () => { cortar = !cortar; $('ct').textContent = cortar ? 'Cerrar el corte' : 'Cortar por la mitad'; }; },
  entra(){ window.__P.r.localClippingEnabled = true; },
  paso(dt, s, a){ corte.constant = cortar ? 0 : 1e4; tapaC.visible = cortar; m2.rotation.y = cortar ? 0 : .3*Math.sin(s*.2); solida.rotation.y += dt*.05;
    a.msg('Misma masa, distinto tamaño', cortar ? 'Mathilde cortada por la mitad: por dentro, pedazos con huecos (dibujo).' : 'Por fuera no se nota nada.'); },
  etq:[['Mathilde', '', V(-48, 38, 0), null, 0], ['Roca maciza con la misma masa', '', V(48, 30, 0), null, 0]] };

/* ---------- 3 · cráteres demasiado grandes ---------- */
const S3 = escena({ sol:[-.2, .5, 1], luz:3.6, cielo:.05, astros:5000 }), m3 = cuerpo(MA, col); S3.add(m3);
const aro = (r, c) => { const l = new THREE.Mesh(new THREE.TorusGeometry(r, .25, 8, 80), new THREE.MeshBasicMaterial({ color:c })); return l; };
const dK = V(.2, .3, 1).normalize(), dI = V(-.8, .5, .4).normalize(), aK = aro(16.7, 0xffb547), aI = aro(14.6, 0x7fd8ff);
aK.position.copy(dK).multiplyScalar(radio(MA, dK.toArray(), 60) + 1); aK.lookAt(dK.clone().multiplyScalar(60)); aI.position.copy(dI).multiplyScalar(radio(MA, dI.toArray(), 60) + 1); aI.lookAt(dI.clone().multiplyScalar(60)); m3.add(aK, aI);
const t3 = { S:S3, brillo:.06, k:'Cráteres', v:{ p:[0, 30, 150], t:[0, 0, 0], near:.05, far:20000, min:50, max:600, k:1.5 },
  html:`<h3>Golpes que debieron partirla</h3><p>Mathilde tiene cráteres <b>enormes</b> para su tamaño. El más grande, <b>Karoo</b>, mide <b>33,4 km</b>: es como si una pelota de fútbol tuviera un hoyo de la mitad de su ancho. <b>Ishikari</b> mide 29,3 km.</p><p>Un golpe así habría partido en pedazos una roca maciza. Pero una esponja <b>se aplasta</b> en vez de romperse: el golpe se ahoga en los huecos. Por eso Mathilde sigue entera.</p>${kv({ 'Karoo': '33,4 km', 'Ishikari': '29,3 km', 'Mathilde, de largo': '66 km' })}${nota('el tamaño de los dos cráteres. Su lugar en el dibujo es aproximado. La explicación de la esponja es la que dan los científicos como la más probable.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ m3.rotation.y = .5*Math.sin(s*.15); a.msg('Dos cráteres gigantes', 'Naranja: Karoo (33,4 km). Celeste: Ishikari (29,3 km).'); },
  etq:[['Karoo', '', () => aK.getWorldPosition(V()).add(V(0, 19, 0)), null, 0], ['Ishikari', '', () => aI.getWorldPosition(V()).add(V(0, 17, 0)), null, 0]] };

pagina({ paso:t1, esponja:t2, crateres:t3 }, 'paso');
