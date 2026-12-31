// Cheyava Falls, la piedra con «manchas de leopardo» (Perseverance, 18 jul 2024; muestra Sapphire Canyon del 21 jul 2024). Unos 98 × 61 cm, con forma de punta de flecha.
// NASA, 10 sep 2025 (Hurowitz y otros, Nature): fosfato y sulfuro de hierro parecidos a vivianita y greigita, carbono orgánico; «posible biofirma» que necesita traer la muestra para confirmarse. Wikipedia.
// La piedra y las manchas son un dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, mesh, M, mt, chico, chips, alElegir, cieloMarte } from '../../comun/sondas.js';
import { forma, cuerpo } from '../../comun/rocas.js';
const PI = Math.PI, F = [["Hurowitz 2025 · La roca de las manchas (Nature)", "https://doi.org/10.1038/s41586-025-09413-0"], ['Wikipedia · Cheyava Falls', 'https://en.wikipedia.org/wiki/Cheyava_Falls'], ['NASA · Posible biofirma en Marte (sep 2025)', 'https://www.nasa.gov/news-release/nasa-says-mars-rover-discovered-potential-biosignature-last-year/']];
const cv = document.createElement('canvas'); cv.width = cv.height = 512; { const x = cv.getContext('2d'); x.fillStyle = '#9a4a32'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++){ x.fillStyle = `rgba(${120 + Math.random()*60},${60 + Math.random()*30},${40},.25)`; x.fillRect(Math.random()*512, Math.random()*512, 3, 3); }
  x.strokeStyle = 'rgba(240,230,210,.8)'; x.lineWidth = 6; for (let i = 0; i < 4; i++){ x.beginPath(); x.moveTo(0, 120 + i*90); x.bezierCurveTo(150, 100 + i*95, 350, 150 + i*80, 512, 120 + i*90); x.stroke(); }
  for (let i = 0; i < 60; i++){ const px = 80 + Math.random()*350, py = 80 + Math.random()*350, r = 1.5 + Math.random()*3; x.fillStyle = '#111'; x.beginPath(); x.arc(px, py, r + 2.5, 0, 2*PI); x.fill(); x.fillStyle = '#e8dcc0'; x.beginPath(); x.arc(px, py, r, 0, 2*PI); x.fill(); } }
const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;

/* ---------- 1 · la piedra ---------- */
const S1 = escena({ sol:[.6, .8, .4], luz:3, cielo:.6, astros:0, fondo:0xc89a76 });
mesh(new THREE.PlaneGeometry(30, 30), mt(0xa8673f, .95), S1, 0, 0, 0).rotation.x = -PI/2;
const piedra = mesh(new THREE.DodecahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ map:tex, roughness:.85 }), S1, 0, .3, 0); piedra.scale.set(.98/2*1.6, .35, .61/2*1.6); piedra.rotation.y = .3;
let zoom = false;
const t1o = { S:S1, brillo:.3, k:'Manchas de leopardo', v:{ p:[1.4, 1.2, 1.6], t:[0, .3, 0], near:.01, far:200, min:.4, max:20, k:1.6 },
  html:`<h3>Una piedra con manchas de leopardo</h3><p>El <b>18 de julio de 2024</b>, el <b>Perseverance</b> encontró en un valle seco del cráter Jezero, donde hace mucho corría un río, una piedra con forma de <b>punta de flecha</b> de casi un metro. La llamaron <b>Cheyava Falls</b>.</p><p>Tenía rayas blancas y unas manchitas de pocos milímetros: claras por dentro y con un <b>borde negro</b>, como las manchas de un leopardo. El <b>21 de julio</b> le sacó un pedacito, que quedó guardado en un tubo.</p>${kv({ 'Encontrada': '18 jul 2024', 'Tamaño': 'unos 98 × 61 cm', 'Las manchas': 'de pocos milímetros, con borde negro', 'Muestra': '21 jul 2024, «Sapphire Canyon»' })}${nota('la fecha, el tamaño y la descripción (Wikipedia). La piedra y sus manchas son un dibujo, no la foto.')}${mas(['../../taller/taladro/', 'El taladro y los tubos del Perseverance'], ['../grua/', 'Cómo bajó el Perseverance'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="zm">Acercar</button>`,
  liga(){ $('zm').onclick = () => { zoom = !zoom; window.__P.mira(zoom ? { p:[.25, .55, .25], t:[0, .35, 0], near:.005, far:200, min:.1, max:20 } : t1o.v); $('zm').textContent = zoom ? 'Alejar' : 'Acercar'; }; }, entra(){ zoom = false; },
  paso(dt, s, a){ a.msg('Cheyava Falls', zoom ? 'De cerca: cada mancha clara tiene un borde negro.' : 'Una piedra rojiza con rayas blancas y manchitas.'); } };

/* ---------- 2 · ¿vida? todavía no se sabe ---------- */
const S2 = escena({ sol:[.5, .8, .6], luz:3, cielo:.5, astros:0, fondo:0x101418 });
const PASOS = [['Lo que se vio', 'Dentro de las manchas hay <b>hierro</b> y <b>fosfato</b>, y en la piedra hay <b>carbono orgánico</b>: los ladrillos químicos de los que estamos hechos los seres vivos, aunque también se forman sin vida.'], ['Lo que se piensa', 'En septiembre de 2025, la NASA y un artículo en la revista Nature dijeron que los minerales se parecen a la <b>vivianita</b> y la <b>greigita</b>. En la Tierra, esos minerales muchas veces los forman microbios. Por eso la llaman una <b>posible biofirma</b>: una pista, no una prueba.'], ['Lo que falta', 'Esos minerales también pueden formarse sin vida. Para saber, hay que <b>traer la muestra a la Tierra</b> y estudiarla con aparatos que no caben en un rover. Mientras tanto, es la mejor pista encontrada en Marte, y sigue siendo solo eso: una pista.']];
const cajas = PASOS.map((p, i) => { const m = mesh(new THREE.BoxGeometry(1.6, 1, .2), mt([0xffb547, 0x7fd8ff, 0x9fffb0][i], .5), S2, (i - 1)*2, 0, 0); return m; });
let k2 = 0, t2 = 0;
const t2o = { S:S2, brillo:.3, k:'¿Vida?', v:{ p:[0, 1.5, 7], t:[0, 0, 0], near:.05, far:100, min:3, max:30, k:1.8 },
  html:`<h3>Una pista, no una prueba</h3><p>¿Encontraron vida en Marte? <b>No</b>. Encontraron algo que podría haber hecho la vida… o no. Toca «Siguiente».</p><p id="px"></p>${nota('cómo lo cuentan la NASA y el artículo de 2025, sin decir más de lo que dicen. Las fichas son un esquema.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="sg">Siguiente</button>`,
  liga(){ $('sg').onclick = () => { k2 = (k2 + 1) % 3; t2 = 0; }; }, entra(){ k2 = 0; t2 = 0; },
  paso(dt, s, a){ t2 += dt; if (t2 > 9){ k2 = (k2 + 1) % 3; t2 = 0; } cajas.forEach((c, i) => { c.position.y = i === k2 ? .3 + .05*Math.sin(s*3) : 0; c.scale.setScalar(i === k2 ? 1.1 : .9); }); const e = $('px'); if (e && e._k !== k2){ e._k = k2; e.innerHTML = `<b>${k2 + 1}. ${PASOS[k2][0]}.</b> ${PASOS[k2][1]}`; } a.msg(`${k2 + 1} de 3 · ${PASOS[k2][0]}`, ''); },
  etq:PASOS.map((p, i) => [p[0], '', V((i - 1)*2, .9, 0), null, 0]) };

pagina({ piedra:t1o, vida:t2o }, 'piedra');
