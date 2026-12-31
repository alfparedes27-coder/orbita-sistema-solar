// Galileo y las montañas de la Luna. Wikipedia (Sidereus Nuncius, 13 mar 1610): con un anteojo de unos 20 aumentos vio puntos de luz en el lado oscuro, cerca de la raya entre la luz y la sombra,
// que eran cimas de montañas iluminadas; calculó que medían «por lo menos cuatro millas» (italianas). El cálculo de la segunda pestaña es el teorema de Pitágoras con R = 1737 km.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, mundo, punto, barraD, LIENZO } from '../../comun/sondas.js';
const PI = Math.PI, R = 1737, F = [["Galileo 1610 · El mensajero de las estrellas, el libro (Gutenberg)", "https://www.gutenberg.org/ebooks/46036"], ['Wikipedia · Sidereus Nuncius', 'https://en.wikipedia.org/wiki/Sidereus_Nuncius'], ['Wikipedia · Galileo Galilei', 'https://en.wikipedia.org/wiki/Galileo_Galilei']];
const S1 = escena({ sol:[1, 0, -.05], luz:3.4, cielo:0, astros:2500 }), lu = mundo('luna.webp', 5, { seg:128 }); lu.rotation.y = -PI/2; S1.add(lu);
const cimas = []; for (let i = 0; i < 14; i++){ const la = (Math.random() - .5)*2.2, lo = -(.04 + Math.random()*.09), p = V(Math.sin(lo)*Math.cos(la), Math.sin(la), Math.cos(lo)*Math.cos(la)).multiplyScalar(5.02), q = punto(0xfff2d6, .14 + Math.random()*.12, true); q.position.copy(p); S1.add(q); cimas.push(q); }
let ojo = 1;
const t1 = { S:S1, brillo:0, k:'Puntos en la sombra', v:{ p:[0, 0, 24], t:[0, 0, 0], near:.05, far:3000, min:6.5, max:60, k:1.2 },
  html:`<h3>La Luna no es lisa</h3><p>Antes de 1609 muchos pensaban que la Luna era una esfera perfecta y lisa. <b>Galileo</b> la miró con un anteojo de unos <b>20 aumentos</b>, hecho por él.</p><p>Cerca de la <b>raya</b> entre la parte iluminada y la oscura vio algo raro: <b>puntitos de luz</b> metidos en la sombra. Con los días, esos puntos crecían y se unían a la parte iluminada.</p><p>Entendió que eran <b>cimas de montañas</b>: el Sol las alumbra antes que a los valles, como pasa al amanecer en los Andes. Lo contó en su libro <b>Sidereus Nuncius</b>, el <b>13 de marzo de 1610</b>.</p>${kv({ 'Libro': 'Sidereus Nuncius', 'Publicado': '13 mar 1610', 'Aumentos del anteojo': 'unos 20' })}${nota('lo que vio y cuándo lo publicó (Wikipedia). Los puntos de luz son un dibujo.')}${mas(['../fases/', 'Las fases de la Luna'], ['../../jupiter/1610/', '1610: las lunas de Júpiter'])}${fuentes(F)}`,
  paso(dt, s, a){ a.msg('Media Luna', 'Mira el borde de la sombra: hay puntos de luz sueltos. Son cimas de montañas.'); },
  etq:[['Raya entre luz y sombra', '', V(0, 5.6, 0), null, 0], ['Cimas iluminadas', '', V(-.6, -2.4, 4.6), null, 0]] };

/* 2 · medir una montaña con un triángulo */
const S2 = escena({ luz:0, cielo:0, astros:1500 }); let d = 174;
function dibuja(){ const c = $('gm'); if (!c || !c.clientWidth) return; const w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio || 1); c.width = w*k; c.height = h*k; const x = c.getContext('2d'); x.scale(k, k);
  x.fillStyle = '#0b0d14'; x.fillRect(0, 0, w, h); const r = h*.62, cx = w*.38, cy = h*.92, hh = Math.sqrt(R*R + d*d) - R, a = Math.atan(d/R);
  x.fillStyle = '#3a3a40'; x.beginPath(); x.arc(cx, cy, r, PI, 2*PI); x.fill(); x.fillStyle = '#b9b3a6'; x.beginPath(); x.arc(cx, cy, r, PI, 1.5*PI); x.lineTo(cx, cy); x.fill();
  x.strokeStyle = '#ffd27a'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(0, cy - r); x.lineTo(w, cy - r); x.stroke(); x.setLineDash([]);
  const b = Math.min(1.1, a*2.5), px = cx + r*Math.sin(b), py = cy - r*Math.cos(b), tx = cx + r*Math.tan(b), ty = cy - r;
  x.fillStyle = '#d8cfbd'; x.beginPath(); x.moveTo(px - 9*Math.cos(b), py - 9*Math.sin(b)); x.lineTo(tx, ty); x.lineTo(px + 9*Math.cos(b), py + 9*Math.sin(b)); x.fill();
  x.strokeStyle = '#9fb6ff'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy - r); x.lineTo(tx, ty); x.lineTo(cx, cy); x.stroke();
  x.fillStyle = '#e8eaf0'; x.font = '11px system-ui'; x.fillText('luz del Sol', 6, cy - r - 6); x.fillText('R', cx - 12, cy - r/2); x.fillText('d', (cx + tx)/2, cy - r - 6); x.fillText('R + altura', (cx + tx)/2 + 8, (cy + ty)/2 + 10); }
const t2 = { S:S2, brillo:0, k:'Medir con un triángulo', v:{ p:[0, 0, 10], t:[0, 0, 0], near:.05, far:3000, min:5, max:20, k:1 },
  html:`<h3>Una montaña medida desde 384 000 km</h3><p>Galileo usó un <b>triángulo rectángulo</b>. El rayo del Sol que apenas roza la Luna en la raya de sombra llega a la cima de la montaña.</p><p>Si la cima está a una distancia <b>d</b> de la raya, entonces: (R + altura)² = R² + d². Con el radio de la Luna, <b>R = 1737 km</b>, sale la altura.</p><p>Galileo vio cimas a una vigésima parte del ancho de la Luna, unos 174 km, y concluyó que había montañas de <b>por lo menos cuatro millas</b>: más altas que las de Europa. Mueve la distancia.</p>${barraD('dd', 'Distancia a la raya', 20, 260, 1, d)}${LIENZO('gm', 190, 'La Luna, el rayo del Sol y la montaña')}<p id="hr" style="margin-top:6px"></p>${nota('el método y la cifra de Galileo (Wikipedia). En el dibujo la distancia y la montaña están agrandadas para que se vean.')}${fuentes(F)}`,
  liga(){ $('dd').oninput = () => { d = +$('dd').value; }; },
  paso(dt, s, a){ const hh = Math.sqrt(R*R + d*d) - R; $('ddt') && ($('ddt').textContent = `Distancia a la raya: ${d} km`); $('hr').innerHTML = `La cima está a <b>${num(hh, 1)} km</b> de altura.`; dibuja(); a.msg(`d = ${d} km`, `Altura de la montaña: ${num(hh, 1)} km.`); },
  etq:[] };
pagina({ luna:t1, medir:t2 }, 'luna');
