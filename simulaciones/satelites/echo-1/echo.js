// Echo 1 (12 ago 1960): un globo espejo de 30 m que rebotaba señales de radio y se veía a simple vista. Cifras de Wikipedia.
// Órbita 1524 × 1684 km, 47,2°, 118,3 min. La primera señal rebotada: de Goldstone (California) a Holmdel (Nueva Jersey). El brillo en el cielo es un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
import { orbitaTierra } from '../orbita-tierra.js';
const PI = Math.PI, D = PI/180, F = [["Jonathan McDowell · Catálogo general de objetos espaciales", "https://planet4589.org/space/gcat/"], ['Wikipedia · Proyecto Echo', 'https://en.wikipedia.org/wiki/Project_Echo'], ['NASA · Echo 1', 'https://science.nasa.gov/mission/echo-1/']];
const latlon = (la, lo, r) => V(r*Math.cos(la*D)*Math.cos(lo*D), r*Math.sin(la*D), -r*Math.cos(la*D)*Math.sin(lo*D));

/* ---------- 1 · el espejo ---------- */
const S1 = escena({ sol:[1, .3, .5], luz:3, cielo:.15, astros:6000 }), O = orbitaTierra(S1, { perigeo:1524, apogeo:1684, inc:47.2, periodo:118.3, w:0 });
const globo = mesh(new THREE.SphereGeometry(.45, 48, 24), new THREE.MeshStandardMaterial({ color:0xffffff, metalness:1, roughness:.12 }), S1, 0, 0, 0);
const A = punto(0xffb547, 1, true), B = punto(0x7fd8ff, 1, true); O.ti.add(A, B); const rA = linea([V(), V()], 0xffb547, .9), rB = linea([V(), V()], 0x7fd8ff, .9); rA.frustumCulled = rB.frustumCulled = false; S1.add(rA, rB);
const pA = latlon(35.4, -116.9, 6.45), pB = latlon(40.4, -74.2, 6.45); A.position.copy(pA); B.position.copy(pB);
let t1 = 0;
const t1o = { S:S1, brillo:.6, k:'El espejo', v:{ p:[-6, 10, 18], t:[0, 3, 0], near:.02, far:5000, min:8, max:200, k:1.7 },
  html:`<h3>Hablar rebotando en un globo</h3><p><b>Echo 1</b> salió el <b>12 de agosto de 1960</b>. Era un <b>globo</b> de una lámina plateada finísima (de una centésima de milímetro) que se infló solo en el espacio hasta medir <b>30 metros</b>: tan alto como un edificio de diez pisos.</p><p>No tenía radio ni aparatos: era un <b>espejo</b>. Desde la Tierra se le mandaba una señal y rebotaba hacia otra antena lejana. El mismo día del lanzamiento, una señal salió de <b>Goldstone</b>, en California, rebotó en Echo y llegó a <b>Holmdel</b>, en Nueva Jersey.</p><p>Fue el comienzo de las comunicaciones por satélite.</p>${kv({ 'Salió': '12 ago 1960', 'Tamaño': '30 m de diámetro', 'Material': 'lámina plateada de 0,0127 mm', 'Órbita': 'de 1524 a 1684 km', 'Una vuelta': '118 minutos', 'Cayó': 'mayo de 1968' })}${nota('las cifras de Wikipedia. El globo está dibujado mucho más grande; las antenas, en su lugar aproximado.')}${mas(['../telstar/', 'Telstar: televisión entre continentes'], ['../syncom/', 'Syncom: el satélite que no se mueve'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt*180; const p = O.en(t1); globo.position.copy(p); O.gira(t1 + 30000); const wa = pA.clone().applyMatrix4(O.ti.matrixWorld), wb = pB.clone().applyMatrix4(O.ti.matrixWorld);
    const ve = (w) => w.clone().normalize().dot(p.clone().sub(w).normalize()) > .05; const ok = ve(wa) && ve(wb); rA.geometry.setFromPoints(ok ? [wa, p] : [wa, wa]); rB.geometry.setFromPoints(ok ? [p, wb] : [wb, wb]);
    a.msg(ok ? '¡Señal rebotando!' : 'Esperando que Echo pase', ok ? 'De Goldstone (naranja) a Holmdel (celeste), rebotando en el globo.' : 'Las dos antenas tienen que ver el globo a la vez.'); },
  etq:[['Echo 1', '', () => globo.position.clone().add(V(0, .9, 0)), null, 0]] };

/* ---------- 2 · en el cielo de la noche ---------- */
const S2 = new THREE.Scene(); S2.background = new THREE.Color(0x03050c);
mesh(new THREE.CircleGeometry(600, 64), new THREE.MeshBasicMaterial({ color:0x020302 }), S2, 0, -.5, 0).rotation.x = -PI/2;
const estr = (() => { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 1500; i++){ const v = V(Math.random()*2 - 1, Math.random(), Math.random()*2 - 1).normalize().multiplyScalar(450); p.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color:0xffffff, size:1.5, sizeAttenuation:false, transparent:true, opacity:.8 })); })(); S2.add(estr);
const luz = punto(0xffffff, 14, true); S2.add(luz);
let t2 = 0;
const t2o = { S:S2, brillo:0, k:'En el cielo', v:{ p:[0, 1.6, 0], t:[0, 6, -8], near:.1, far:2000, min:9, max:11, k:1 },
  html:`<h3>Una estrella que se mueve</h3><p>Como era tan grande y tan brillante, Echo 1 se veía <b>a simple vista</b> desde casi toda la Tierra: un puntito de luz que cruzaba el cielo despacio, sin parpadear, en unos minutos.</p><p>Mucha gente salió a mirarlo. Para muchos fue la primera vez que vieron con sus propios ojos un objeto hecho por humanos dando vueltas a la Tierra.</p>${nota('que se veía a simple vista. El camino y el brillo en este cielo son un dibujo.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ot">Otra pasada</button>`,
  liga(){ $('ot').onclick = () => t2 = 0; }, entra(){ t2 = 0; },
  paso(dt, s, a){ t2 += dt; const u = Math.min(1, t2/40), an = -1.2 + u*2.4, alt = Math.sin(u*PI)*60*D + .05; luz.position.set(Math.sin(an)*400*Math.cos(alt), Math.sin(alt)*400, -Math.cos(an)*400*Math.cos(alt)); luz.visible = u < 1;
    a.msg('Una noche de 1960', u < 1 ? 'Ese puntito que se mueve sin parpadear es Echo 1.' : 'Se fue. Toca «Otra pasada».'); },
  etq:[['Echo 1', '', () => luz.position.clone().add(V(0, 12, 0)), () => luz.visible, 0]] };

pagina({ espejo:t1o, cielo:t2o }, 'espejo');
