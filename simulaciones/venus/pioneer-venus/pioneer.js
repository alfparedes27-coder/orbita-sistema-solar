// Pioneer Venus Multiprobe (9 dic 1978): cuatro sondas que entraron a la vez en cuatro lugares de Venus, y la que siguió hablando desde el suelo.
// Horas, lugares y cifras de Wikipedia. Los lugares en el globo son aproximados (el mapa usado puede no tener la misma longitud cero). Las caídas son un esquema.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, linea, punto, mundo, lim, mesh, cil, caja, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, D = PI/180, F = [["Colin 1980 · El programa Pioneer Venus (JGR)", "https://doi.org/10.1029/JA085iA13p07575"], ['Wikipedia · Pioneer Venus Multiprobe', 'https://en.wikipedia.org/wiki/Pioneer_Venus_Multiprobe'], ['NASA · Pioneer Venus', 'https://science.nasa.gov/mission/pioneer-venus-1/']];
const RV = 6.052, latlon = (la, lo, r) => V(r*Math.cos(la*D)*Math.cos(lo*D), r*Math.sin(la*D), -r*Math.cos(la*D)*Math.sin(lo*D));
const SON = [['Grande', 4.4, 304, 0xffb547, '18:45:32'], ['Norte', 59.3, 4.8, 0x7fd8ff, '18:49:40'], ['Día', -31.3, 317, 0x9fffb0, '18:52:18'], ['Noche', -28.7, 56.7, 0xb89cff, '18:56:13']];

/* ---------- 1 · cuatro a la vez ---------- */
const S1 = escena({ sol:[.5, .5, 1], luz:3, cielo:.12, astros:6000 }), ve = mundo('venus.webp', RV, { seg:128 }); S1.add(ve);
const sondas = SON.map(([n, la, lo, c]) => { const g = new THREE.Group(); mesh(new THREE.SphereGeometry(.12, 16, 12), mt(0xd9d4c6, .4, .5), g, 0, 0, 0); const cola = punto(c, .9, true); g.add(cola); ve.add(g); const fin = latlon(la, lo, RV), ini = fin.clone().normalize().multiplyScalar(RV*2.2); const l = linea([ini, fin], c, .5, .3); ve.add(l); const m = punto(c, .5, true); m.position.copy(latlon(la, lo, RV*1.01)); ve.add(m); return { g, ini, fin, n }; });
let t1 = 0; const med = sondas.reduce((m, q) => m.add(q.fin.clone().normalize()), V(0, 0, 0)), giro = -PI/2 - Math.atan2(-med.z, med.x);
const t1o = { S:S1, brillo:0, k:'Cuatro a la vez', v:{ p:[6, 8, 25], t:[0, 0, 0], near:.05, far:5000, min:8, max:200, k:1.7 },
  html:`<h3>Cuatro sondas, cuatro lugares, un mismo día</h3><p>La <b>Pioneer Venus 2</b> salió el <b>8 de agosto de 1978</b>. Llevaba una sonda <b>grande</b> y tres <b>chicas</b>, que soltó semanas antes de llegar para que cada una cayera en un lugar distinto de Venus.</p><p>El <b>9 de diciembre de 1978</b> entraron las cuatro con minutos de diferencia: la <b>Grande</b> cerca del ecuador, de noche; la <b>Norte</b>, a unos 60° norte; la del <b>Día</b>, en el lado iluminado; y la de la <b>Noche</b>, en el lado oscuro. Así se pudo comparar el aire de Venus en cuatro lugares a la vez.</p><p>La nave que las llevó también entró, sin escudo, midiendo el aire de arriba hasta deshacerse a unos 110 km de altura.</p>${kv({ 'Grande': 'entró 18:45 UTC', 'Norte': '18:49', 'Día': '18:52', 'Noche': '18:56', 'La nave madre': '20:21' })}${nota('las horas de entrada y los lugares de Wikipedia. En el globo los lugares son aproximados, la luz no es la del Sol de ese día (para que se vean los cuatro) y las caídas son un esquema.')}${mas(['../venera13/', 'Venera 13 en el suelo'], ['../mariner-2/', 'Mariner 2, la primera'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ot">Otra vez</button>`,
  liga(){ $('ot').onclick = () => t1 = 0; }, entra(){ t1 = 0; },
  paso(dt, s, a){ t1 += dt; ve.rotation.y = giro + Math.sin(s*.15)*.35; sondas.forEach((q, i) => { const u = lim((t1 - i*.8)/6, 0, 1); q.g.position.lerpVectors(q.ini, q.fin, u*u); q.g.visible = u < 1; });
    a.msg('9 de diciembre de 1978', t1 < 9 ? 'Las cuatro sondas caen en cuatro lugares distintos.' : 'Todas mandaron datos hasta tocar el suelo.'); if (t1 > 14) t1 = 0; },
  etq:SON.map(([n], i) => [n, '', () => sondas[i].fin.clone().applyMatrix4(ve.matrixWorld).multiplyScalar(1.12), null, 0]) };

/* ---------- 2 · la bajada y la que sobrevivió ---------- */
const S2 = escena({ sol:[.3, 1, .4], luz:1.4, cielo:.6, astros:0, fondo:0x8a5a28 });
const suelo = mesh(new THREE.CircleGeometry(80, 64), mt(0x6a4a2c, .95), S2, 0, 0, 0); suelo.rotation.x = -PI/2;
for (let i = 0; i < 40; i++) mesh(new THREE.DodecahedronGeometry(.3 + Math.random()*.8, 0), mt(0x4a3420, .95), S2, (Math.random() - .5)*60, 0, (Math.random() - .5)*60 - 10);
const son = new THREE.Group(); mesh(new THREE.SphereGeometry(1, 24, 16), mt(0xd9d4c6, .4, .5), son, 0, 0, 0); mesh(new THREE.TorusGeometry(1.1, .12, 8, 32), M.plata, son, 0, -.2, 0).rotation.x = PI/2; S2.add(son);
const niebla = new THREE.Fog(0x8a5a28, 10, 120); S2.fog = niebla;
let t2 = 0;
const t2o = { S:S2, brillo:.3, k:'La bajada', v:{ p:[10, 6, 22], t:[0, 4, 0], near:.05, far:500, min:6, max:120, k:1.7 },
  html:`<h3>Un golpe que nadie esperaba sobrevivir</h3><p>Las sondas no estaban hechas para aguantar en el suelo: su trabajo era medir el aire mientras caían, durante casi una hora.</p><p>Pero la sonda del <b>Día</b> llegó entera y siguió mandando datos desde el suelo durante <b>67 minutos y 37 segundos</b>, hasta que se calló. La de la Noche alcanzó a mandar unos 2 segundos más.</p><p>En el suelo, las cuatro midieron entre <b>448 y 459 °C</b> y una presión de unas <b>90 veces</b> la del aire de la Tierra: como estar a casi 900 metros bajo el mar.</p>${kv({ 'La del Día, en el suelo': '67 min 37 s', 'Temperatura en el suelo': '448 a 459 °C', 'Presión': '86 a 95 veces la de la Tierra' })}${nota('las cifras de Wikipedia. La sonda, el suelo y la niebla son un dibujo; la bajada está acortada.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="o2">Otra vez</button>`,
  liga(){ $('o2').onclick = () => t2 = 0; }, entra(){ t2 = 0; },
  paso(dt, s, a){ t2 += dt; const u = lim(t2/10, 0, 1); son.position.set(0, 1 + 40*(1 - u), 0); son.rotation.y += dt*.4;
    const enSuelo = u >= 1, min = Math.min(67.6, (t2 - 10)*4); a.msg(enSuelo ? `En el suelo: ${Math.floor(Math.max(0, min))} min` : 'Cayendo por el aire espeso', enSuelo ? (min < 67.6 ? 'Sigue mandando datos a 450 °C…' : 'Silencio tras 67 minutos y 37 segundos.') : 'Mide el aire mientras cae.'); if (t2 > 32) t2 = 0; } };

pagina({ cuatro:t1o, bajada:t2o }, 'cuatro');
