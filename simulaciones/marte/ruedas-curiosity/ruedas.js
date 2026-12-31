// Las ruedas rotas del Curiosity: agujeros desde 2013, dos tacos rotos en marzo de 2017 y el control de tracción de 2017. Cifras de la JPL.
// La rueda está hecha con sus medidas (50 cm, 40 cm de ancho, 19 tacos en zigzag de 0,75 cm). Dónde están los agujeros es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, lim, mesh, cil, caja, barra, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [['JPL · Tacos rotos en una rueda (mar 2017)', 'https://www.jpl.nasa.gov/news/breaks-observed-in-rover-wheel-treads/'], ['JPL · Un programa protege las ruedas (jun 2017)', 'https://www.jpl.nasa.gov/news/an-algorithm-helps-protect-mars-curiositys-wheels/']];
const R = 2.5, W = 2;   // 1 unidad = 10 cm
const AL = mt(0xb9bcc2, .45, .85, { side:THREE.DoubleSide });
function rueda(){ const g = new THREE.Group();
  const piel = new THREE.Mesh(new THREE.CylinderGeometry(R, R, W, 96, 1, true), AL); piel.rotation.z = PI/2; g.add(piel);
  const tapa = new THREE.Mesh(new THREE.RingGeometry(.5, R*.98, 64), mt(0x9ea2a8, .5, .8, { side:THREE.DoubleSide })); tapa.rotation.y = PI/2; tapa.position.x = -W/2 + .02; g.add(tapa);
  for (let i = 0; i < 6; i++){ const r = new THREE.Mesh(new THREE.BoxGeometry(.12, R*.9, .18), M.plata); r.position.x = -W/2 + .1; r.rotation.x = i/6*PI; g.add(r); }
  cil(.5, .5, .5, M.osc, g, -W/2 - .1, 0, 0, 24).rotation.z = PI/2;
  const tacos = []; for (let i = 0; i < 19; i++){ const a = i/19*2*PI, t = new THREE.Group(); t.rotation.x = a;   // taco en zigzag: tres tramos
    for (let k = 0; k < 3; k++){ const x0 = -W/2 + k*W/3, s = k === 1 ? -1 : 1, seg = caja(W/3*1.05, .075, .1, AL, t, x0 + W/6, R + .035, 0); seg.rotation.y = s*.35; }
    g.add(t); tacos.push(t); }
  const hoyos = new THREE.Group(); g.add(hoyos); return { g, tacos, hoyos }; }
function agujeros(rd, n, roto){ rd.hoyos.clear(); for (let i = 0; i < n; i++){ const a = (i*2.399) % (2*PI), x = ((i*.618) % 1 - .5)*W*.85, s = .08 + (i*37 % 7)*.025; const h = new THREE.Mesh(new THREE.CircleGeometry(s, 7), new THREE.MeshBasicMaterial({ color:0x050505, side:THREE.DoubleSide })); h.position.set(x, Math.cos(a)*(R + .005), Math.sin(a)*(R + .005)); h.lookAt(x, Math.cos(a)*9, Math.sin(a)*9); rd.hoyos.add(h); }
  rd.tacos.forEach((t, i) => t.children.forEach((c, k) => c.visible = !(roto && (i === 3 || i === 4) && k === 1))); }

/* ---------- 1 · la rueda ---------- */
const S1 = escena({ sol:[.5, .8, .6], luz:3, cielo:.35, astros:0, fondo:0x1a0f0a }), r1 = rueda(); S1.add(r1.g);
const ANIO = { 2012:[0, false, 'Aterrizó en agosto de 2012 con las ruedas nuevas.'], 2013:[6, false, 'En 2013 aparecen abolladuras y agujeros más rápido de lo esperado: el suelo tenía piedras filosas.'], 2015:[18, false, 'Los agujeros siguen creciendo. Los conductores eligen caminos más blandos.'], 2017:[30, true, 'Marzo de 2017: dos tacos rotos en la rueda del medio, a la izquierda, tras 16 km.'] };
let anio = 2012;
const t1 = { S:S1, brillo:.5, k:'La rueda', v:{ p:[-6, 3, 7], t:[0, 0, 0], near:.05, far:500, min:5, max:40, k:1.6 },
  html:`<h3>Ruedas finitas como una moneda</h3><p>Cada rueda del <b>Curiosity</b> mide <b>50 cm</b> de alto y 40 cm de ancho, y está hecha de un solo bloque de <b>aluminio</b>. Para que pesaran poco, la piel es delgadísima: más o menos <b>la mitad del grosor de una moneda</b>. Lo que agarra el suelo son <b>19 tacos en zigzag</b> de menos de 1 cm de alto.</p><p>En <b>2013</b>, al año de llegar, los ingenieros vieron que se llenaban de <b>abolladuras y agujeros</b> más rápido de lo esperado: el suelo de Marte tenía piedras filosas clavadas que no se movían.</p><p>Mueve los años y mira cómo se gasta.</p>${kv({ 'Alto': '50 cm', 'Ancho': '40 cm', 'Material': 'aluminio, de un solo bloque', 'Tacos': '19, en zigzag, de unos 0,75 cm', 'Tacos rotos (mar 2017)': '2, en la rueda del medio izquierda' })}${nota('las medidas, las fechas y los dos tacos rotos. Dónde y cuántos agujeros hay en cada año es un dibujo.')}${mas(['../rebote/', 'Caer rebotando en Marte'], ['../ingenuity/', 'Ingenuity'])}${fuentes(F)}`,
  mandos:chips('an', [['2012', '2012'], ['2013', '2013'], ['2015', '2015'], ['2017', '2017']], '2012'),
  liga(){ alElegir('an', k => { anio = +k; agujeros(r1, ANIO[anio][0], ANIO[anio][1]); }); }, entra(){ anio = 2012; agujeros(r1, 0, false); },
  paso(dt, s, a){ r1.g.rotation.x = s*.15; a.msg(String(anio), ANIO[anio][2]); } };

/* ---------- 2 · el control de tracción ---------- */
const S2 = escena({ sol:[.4, .8, .5], luz:3, cielo:.4, astros:0, fondo:0x2a1a12 });
mesh(new THREE.PlaneGeometry(60, 20), mt(0xa8673f, .95), S2, 0, 0, 0).rotation.x = -PI/2;
const roca = mesh(new THREE.DodecahedronGeometry(1.6, 1), mt(0x6d4a36, .9), S2, 4, .6, 0); roca.scale.set(1, .8, 1);
const r2 = rueda(), eje2 = new THREE.Group(); eje2.rotation.y = PI/2; eje2.add(r2.g); S2.add(eje2);
let con = false, x2 = -8;
const t2 = { S:S2, brillo:.5, k:'Control de tracción', v:{ p:[0, 4, 16], t:[1, 2.4, 0], near:.05, far:500, min:6, max:60, k:1.7 },
  html:`<h3>Un programa nuevo para cuidar las ruedas</h3><p>No se podían cambiar las ruedas, así que los ingenieros cambiaron <b>la forma de manejar</b>. Primero buscaron caminos con menos piedras filosas. Y en <b>2017</b> le mandaron al Curiosity un programa de <b>control de tracción</b>.</p><p>Cuando una rueda empieza a subir una piedra, las otras la estarían <b>empujando contra ella</b>. El programa mide cómo se mueve la suspensión, calcula dónde toca cada rueda y les cambia la velocidad para que no se empujen. En las pruebas bajó la fuerza contra la piedra un <b>20 %</b> en las ruedas de adelante y un <b>11 %</b> en las del medio.</p>${kv({ 'Se mandó al rover': 'marzo de 2017', 'Aprobado para usar': '8 jun 2017', 'Menos fuerza, ruedas de adelante': '20 %', 'Menos fuerza, ruedas del medio': '11 %' })}${nota('las fechas y los porcentajes de la JPL. La rueda que sube la piedra y la barra de fuerza son un dibujo.')}<div class="rowx" style="margin-top:8px"><small style="min-width:110px">Fuerza contra la piedra</small><div style="flex:1;height:10px;background:#232a3d;border-radius:5px;overflow:hidden"><div id="fb" style="height:100%;width:0;background:#ff7a59"></div></div></div>${fuentes(F)}`,
  mandos:chips('tc', [['no', 'Sin el programa'], ['si', 'Con el programa']], 'no'),
  liga(){ alElegir('tc', k => { con = k === 'si'; x2 = -8; }); }, entra(){ con = false; x2 = -8; },
  paso(dt, s, a){ x2 += dt*1.3; if (x2 > 12) x2 = -8; const d = x2 - 4, sobre = Math.abs(d) < 3.2 ? Math.sqrt(Math.max(0, 3.2*3.2 - d*d))*.55 : 0; eje2.position.set(x2, R + sobre, 0); r2.g.rotation.x = -x2/R;
    const f = Math.abs(d) < 3.2 && d < 0 ? (1 - Math.abs(d)/3.2) : 0, fuerza = f*(con ? .8 : 1); const b = $('fb'); if (b){ b.style.width = (fuerza*100).toFixed(0) + '%'; b.style.background = con ? '#7cff6b' : '#ff7a59'; }
    a.msg(con ? 'Con control de tracción' : 'Sin control de tracción', f > 0 ? (con ? 'Las otras ruedas aflojan: la rueda sube con menos fuerza contra la piedra.' : 'Las otras ruedas la empujan contra la piedra.') : 'Rodando por el suelo.'); } };

pagina({ rueda:t1, traccion:t2 }, 'rueda');
