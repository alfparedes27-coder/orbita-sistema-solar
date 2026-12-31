// Pan, Atlas y Dafnis: lunitas de Saturno con una «falda» en el ecuador. 1 unidad = 1 km.
// Las medidas de los tres ejes son las publicadas; la forma fina (dónde está cada bulto) es un dibujo: no se usó un modelo de forma.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, cil, caja, mt, chips, alElegir, barraD, chico } from '../../comun/sondas.js';
const PI = Math.PI, F = [['NASA · Cassini muestra la forma rara de Pan (2017)', 'https://science.nasa.gov/missions/cassini/cassini-reveals-strange-shape-of-saturns-moon-pan/'], ['Nature Astronomy (2017) · Pan y su cresta del ecuador', 'https://www.nature.com/articles/s41550-017-0252-8'], ['Wikipedia · Pan', 'https://en.wikipedia.org/wiki/Pan_(moon)'], ['Wikipedia · Atlas', 'https://en.wikipedia.org/wiki/Atlas_(moon)'], ['Wikipedia · Dafnis', 'https://en.wikipedia.org/wiki/Daphnis_(moon)']];
// a, b, c: ejes (km); falda: cuánto de la medida del ecuador es falda (0–1); ancho: qué tan fina es la falda (radianes de latitud)
const LUNAS = { pan:{ n:'Pan', ejes:[34.6, 28.2, 21.0], falda:.42, ancho:.16, dens:'0,40 ± 0,03 (otra medida: 0,43 ± 0,15)', d:.40, desc:'Vive en el hueco de Encke del anillo A, a 133 584 km de Saturno. La descubrió Mark Showalter en 1990 revisando fotos viejas de la Voyager 2.' },
  atlas:{ n:'Atlas', ejes:[40.8, 35.4, 18.6], falda:.35, ancho:.32, dens:'0,39', d:.39, desc:'Gira justo afuera del anillo A, a unos 137 700 km. La descubrió Richard Terrile en 1980 en fotos de la Voyager. Parece un platillo volador.' },
  dafnis:{ n:'Dafnis', ejes:[9.8, 8.4, 5.6], falda:.18, ancho:.22, dens:'0,28 ± 0,14', d:.28, desc:'Vive en el hueco de Keeler y levanta olas en sus bordes. Cassini la descubrió en mayo de 2005.' } };
const ruido = (x, y, z) => Math.sin(x*1.7 + Math.sin(y*2.3))*.5 + Math.sin(y*3.1 + z*1.3)*.3 + Math.sin(z*4.7 + x*2.1)*.2;
function cuerpo(L, k = 1){ const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position, [a, b, c] = L.ejes.map(x => x/2);
  for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), la = Math.asin(lim(y, -1, 1)), f = Math.exp(-((la/L.ancho)**2))*k;
    const s = 1 - L.falda*(1 - f);   // el núcleo es más chico; la falda lleva el ecuador hasta la medida real
    const rug = 1 + .035*ruido(x*3, y*3, z*3);
    p.setXYZ(i, x*a*s*rug, y*c*(1 - .15*f)*rug, z*b*s*rug); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color:0xcfc6b4, roughness:.95, flatShading:false })); m.castShadow = m.receiveShadow = true; return m; }

/* ---------- 1 · las tres, a la misma escala ---------- */
const S1 = escena({ sol:[1, .35, .6], luz:3.4, cielo:.12, astros:4000 }), M1 = {};
Object.entries(LUNAS).forEach(([k, L], i) => { const m = cuerpo(L); m.position.x = [-36, 4, 32][i]; S1.add(m); M1[k] = m; });
let sel = 'todas';
const t1 = { S:S1, brillo:.1, k:'Las tres', v:{ p:[0, 30, 120], t:[0, 0, 0], near:.1, far:3000, min:8, max:300, k:1.6 },
  html:`<h3>Lunas con falda</h3><p>El 7 de marzo de 2017 la nave <b>Cassini</b> pasó a 24 572 km de <b>Pan</b> y vio algo que nadie esperaba: una luna con forma de <b>empanada</b> (o de ravioli, o de platillo volador), con una falda alrededor del ecuador.</p><p><b>Atlas</b> y <b>Dafnis</b>, sus vecinas en los anillos, tienen formas parecidas. Aquí están las tres a la misma escala.</p><div id="fi"></div>${nota('las medidas de los tres ejes de cada una, publicadas a partir de las fotos de Cassini. La forma fina de la superficie es un dibujo.')}${mas(['../', 'Los anillos y el hexágono'], ['../helices/', 'Las hélices del anillo A'])}${fuentes(F)}`,
  mandos:chips('lu', [['todas', 'Las tres'], ['pan', 'Pan'], ['atlas', 'Atlas'], ['dafnis', 'Dafnis']], 'todas'),
  liga(){ const f = () => { if (sel === 'todas'){ $('fi').innerHTML = ''; return; } const L = LUNAS[sel]; $('fi').innerHTML = `<h4>${L.n}</h4><p>${L.desc}</p>` + kv({ 'Medidas': L.ejes.map(x => num(x, 1)).join(' × ') + ' km', 'Densidad': L.dens + ' g/cm³' }); }; alElegir('lu', k => { sel = k; f(); if (k === 'todas') return window.__P.mira(t1.v); const m = M1[k]; window.__P.mira({ p:[m.position.x, LUNAS[k].ejes[0]*.4, LUNAS[k].ejes[0]*1.6], t:[m.position.x, 0, 0], near:.05, far:3000, min:3, max:300, k:1.5 }); }); f(); },
  paso(dt, s, a){ for (const m of Object.values(M1)) m.rotation.y += dt*.15; if (sel === 'todas') return a.msg('Pan, Atlas y Dafnis', 'A la misma escala. Toca una para verla de cerca.'); const L = LUNAS[sel]; a.msg(L.n, `${L.ejes.map(x => num(x, 1)).join(' × ')} km. Gira despacio para verla de todos lados.`); },
  etq:Object.entries(LUNAS).map(([k, L]) => [L.n, '', () => M1[k].position.clone().add(V(0, L.ejes[2]*.8 + 2, 0)), null, 0]) };

/* ---------- 2 · cómo le creció la falda: granos del anillo que caen solo en el ecuador ---------- */
const S2 = escena({ sol:[.8, .4, .7], luz:3.2, cielo:.15, astros:3000 });
let kf = 0, mf = cuerpo(LUNAS.pan, 0); S2.add(mf);
const NG = chico() ? 300 : 600, gr = new THREE.InstancedMesh(new THREE.SphereGeometry(.18, 6, 4), new THREE.MeshBasicMaterial({ color:0xe8dcc0 }), NG), q = new THREE.Object3D(), G = Array.from({ length:NG }, () => ({ a:Math.random()*2*PI, r:30 + Math.random()*40, y:(Math.random() - .5)*.6, v:.4 + Math.random()*.6 })); gr.frustumCulled = false; S2.add(gr);
const t2 = { S:S2, brillo:.1, k:'La falda', v:{ p:[0, 16, 62], t:[0, 0, 0], near:.1, far:3000, min:8, max:300, k:1.6 },
  html:`<h3>Una falda hecha de anillo</h3><p>Pan vive dentro de un hueco del anillo. Los granos que se le acercan caen sobre ella, pero el anillo es finísimo y plano: <b>todo cae justo en el ecuador</b>.</p><p>Grano a grano, durante muchísimo tiempo, se fue armando la falda. Mueve la barra para ver cómo crece.</p>${nota('la idea: la falda está hecha de material de los anillos que se juntó otra vez en el plano de la órbita (así lo explica el estudio de Nature Astronomy de 2017). Cuánto tiempo tardó y cuántos granos caen son un dibujo.')}${fuentes(F)}`,
  mandos:barraD('kf', 'Falda: 0 %', 0, 1, .01, 0),
  liga(){ $('kf').oninput = () => { kf = +$('kf').value; $('kft').textContent = `Falda: ${num(kf*100)} %`; S2.remove(mf); mf.geometry.dispose(); mf = cuerpo(LUNAS.pan, kf); S2.add(mf); }; },
  entra(){ },
  paso(dt, s, a){ mf.rotation.y += dt*.12; G.forEach((g, i) => { g.r -= dt*g.v*6; g.a += dt*.3; if (g.r < 15){ g.r = 30 + Math.random()*40; g.a = Math.random()*2*PI; } q.position.set(Math.cos(g.a)*g.r, g.y, Math.sin(g.a)*g.r); q.updateMatrix(); gr.setMatrixAt(i, q.matrix); }); gr.instanceMatrix.needsUpdate = true;
    a.msg(kf < .05 ? 'Al principio, sin falda' : kf > .95 ? 'Así se ve hoy' : 'La falda crece', 'Los granos del anillo llegan siempre por el ecuador, porque el anillo es plano.'); } };

/* ---------- 3 · ¿flota? ---------- */
const S3 = escena({ sol:[.6, 1, .5], luz:2.8, cielo:.7, astros:0, fondo:0x0d1422 });
const agua = mesh(new THREE.BoxGeometry(80, 30, 50), new THREE.MeshStandardMaterial({ color:0x2a7fbf, transparent:true, opacity:.45, roughness:.15, depthWrite:false }), S3, 0, -15, 0);
const M3 = {}; Object.entries(LUNAS).forEach(([k, L], i) => { const m = cuerpo(L); m.position.x = [-26, 6, 30][i]; S3.add(m); M3[k] = m; });
const t3 = { S:S3, brillo:.2, k:'¿Flota?', v:{ p:[0, 22, 80], t:[0, -2, 0], near:.1, far:3000, min:8, max:300, k:1.6 },
  html:`<h3>Más livianas que el agua</h3><p>Pan pesa unos 4 300 millones de millones de kilos… y aun así es <b>más liviana que el agua</b>: si cupiera en una bañera gigante, <b>flotaría</b>.</p><p>Es porque está hecha de hielo y polvo flojos, con muchos huecos, como un montón de nieve.</p><p>Cada luna se hunde según su <b>densidad</b>: la parte que queda bajo el agua es igual a su densidad comparada con la del agua (1 g/cm³).</p>${kv({ 'Agua': '1 g/cm³', 'Pan': '0,40 g/cm³', 'Atlas': '0,39 g/cm³', 'Dafnis': '0,28 g/cm³ (con mucho margen)' })}${nota('las densidades publicadas. Es un juego: en Saturno no hay agua donde flotar, y una luna así se desarmaría.')}${fuentes(F)}`,
  paso(dt, s, a){ for (const [k, m] of Object.entries(M3)){ const L = LUNAS[k], c = L.ejes[2]; m.position.y = -c/2 + c*(1 - L.d) + Math.sin(s*1.3 + m.position.x)*.25 - c/2*0; m.rotation.y += dt*.1; }
    a.msg('Las tres flotan', 'Dafnis es la que más sobresale: es la más liviana para su tamaño.'); } };

pagina({ mira:t1, falda:t2, flota:t3 }, 'mira');
