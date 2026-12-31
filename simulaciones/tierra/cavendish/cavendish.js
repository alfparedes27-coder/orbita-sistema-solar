// Cavendish pesa la Tierra (1797-1798): balanza de torsión de Michell. Varilla de 1,8 m, bolitas de plomo de 5 cm (0,73 kg) y bolas de 30 cm (158 kg). Resultado: 5,448 veces el agua (hoy 5,514). Wikipedia.
// El giro está exagerado muchísimo para que se vea; el período de unos 7,5 min está acelerado.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, mesh, cil, caja, barra, M, mt, chico, chips, alElegir } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Cavendish 1798 · El experimento, contado por él (Royal Society)", "https://doi.org/10.1098/rstl.1798.0022"], ['Wikipedia · Experimento de Cavendish', 'https://en.wikipedia.org/wiki/Cavendish_experiment']];
const plomo = mt(0x6d7078, .45, .7), mad = mt(0x8a5a30, .7, .05), hilo = mt(0xd8d0c0, .5, .2);

/* ---------- 1 · la balanza ---------- */
const S1 = escena({ sol:[.5, .9, .6], luz:2.8, cielo:.7, astros:0, fondo:0x1a1410, sombra:4 });
mesh(new THREE.PlaneGeometry(14, 10), mt(0x3a2a1c, .9), S1, 0, 0, 0).rotation.x = -PI/2;
caja(4.4, .1, 4.4, mad, S1, 0, 3.2, 0);   // la caja de madera (techo) de donde cuelga
const vara = new THREE.Group(); vara.position.set(0, 1.2, 0); S1.add(vara); cil(.012, .012, 1.8, mad, vara, 0, 0, 0, 8).rotation.z = PI/2;
for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.025*2, 24, 16), plomo, vara, s*.9, 0, 0);   // bolitas (agrandadas ×2 para verlas)
barra(V(0, 1.2, 0), V(0, 3.15, 0), .004, hilo, S1);
const grandes = new THREE.Group(); S1.add(grandes); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.15, 32, 24), plomo, grandes, s*.9, 1.2, s*.32);
let cerca = false, ang = 0, w = 0;
const t1o = { S:S1, brillo:.4, k:'La balanza', v:{ p:[1.6, 2.4, 3.2], t:[0, 1.2, 0], near:.02, far:100, min:1.2, max:12, k:1.7 },
  html:`<h3>Pesar la Tierra con cuatro bolas de plomo</h3><p>En 1797 y 1798, <b>Henry Cavendish</b> hizo en su casa de Londres un experimento finísimo, con un aparato que había inventado su amigo <b>John Michell</b>.</p><p>Una <b>varilla de 1,8 m</b> cuelga de un hilo, con una <b>bolita de plomo</b> de 5 cm en cada punta. Al lado se acercan dos <b>bolas grandes</b> de plomo de 30 cm y 158 kg. La gravedad de las bolas grandes tira de las chiquitas, y la varilla gira <b>un poquito</b>, retorciendo el hilo.</p><p>Midiendo ese giro diminuto se puede calcular cuánto tira la gravedad… y de ahí, <b>cuánto pesa la Tierra</b>. Encerró todo en una caja y lo miraba con un telescopio desde otro cuarto, para que ni el calor de su cuerpo moviera el aire.</p>${kv({ 'Varilla': '1,8 m', 'Bolitas': '5 cm, 0,73 kg', 'Bolas grandes': '30 cm, 158 kg', 'Un vaivén': 'unos 7 minutos y medio' })}${nota('las medidas del aparato. El giro en la animación está exagerado muchísimo (el real era de milímetros en la punta) y el tiempo, acelerado; las bolitas están dibujadas el doble de grandes.')}${mas(['../eratostenes/', 'Eratóstenes mide la Tierra'], ['../../sol/peso-sol/', 'Pesa el Sol con un planeta'])}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="ac">Acercar las bolas grandes</button>`,
  liga(){ $('ac').onclick = () => { cerca = !cerca; $('ac').textContent = cerca ? 'Alejarlas' : 'Acercar las bolas grandes'; }; }, entra(){ cerca = false; ang = 0; w = 0; },
  paso(dt, s, a){ grandes.rotation.y += ((cerca ? 0 : .9) - grandes.rotation.y)*Math.min(1, dt*2); const obj = cerca ? .22 : 0, k = 2.4, c = .25; w += (-(ang - obj)*k - c*w)*dt; ang += w*dt; vara.rotation.y = ang;
    a.msg(cerca ? 'La gravedad del plomo tira' : 'Sin bolas cerca', cerca ? 'La varilla gira hacia las bolas grandes y se mece hasta quedarse quieta.' : 'El hilo está derecho: la varilla, quieta.'); },
  etq:[['bolita de 5 cm', '', V(.9, 1.4, 0), null, 0], ['bola de 158 kg', '', () => V(.9, 1.5, .32).applyAxisAngle(V(0, 1, 0), grandes.rotation.y).setY(1.5), null, 0]] };

/* ---------- 2 · lo que salió ---------- */
const S2 = escena({ sol:[.5, .8, .6], luz:3, cielo:.5, astros:0, fondo:0x101418 });
const BARRAS = [['Agua', 1, 0x6fb4ff], ['Roca del suelo', 2.7, 0xb59a7a], ['Cavendish, 1798', 5.448, 0xffb547], ['Hoy', 5.514, 0x9fffb0], ['Hierro', 7.9, 0x9aa0a8]];
const bs = BARRAS.map(([n, v, c], i) => { const m = mesh(new THREE.BoxGeometry(.8, 1, .8), mt(c, .6), S2, (i - 2)*1.3, 0, 0); m.userData.v = v; return m; });
let cr = 0;
const t2o = { S:S2, brillo:.3, k:'El resultado', v:{ p:[0, 4, 9], t:[0, 2.5, 0], near:.05, far:100, min:4, max:40, k:1.8 },
  html:`<h3>La Tierra pesa más que sus rocas</h3><p>Cavendish calculó que la Tierra, en promedio, es <b>5,448 veces</b> más pesada que el agua del mismo tamaño. Hoy se sabe que es 5,514: ¡se equivocó en poco más de 1 %, en 1798!</p><p>Pero las rocas que pisamos pesan apenas unas 2,7 veces el agua. Si la Tierra entera pesa el doble, por dentro tiene que haber algo <b>mucho más pesado</b>: un centro de <b>hierro</b>.</p>${kv({ 'Cavendish (1798)': '5,448 veces el agua', 'Hoy': '5,514 g/cm³', 'Masa de la Tierra (hoy)': 'unos 6 cuatrillones de toneladas' })}${nota('el resultado de Cavendish y el valor de hoy (Wikipedia). La roca del suelo y el hierro son valores típicos de ejemplo.')}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){ cr = 0; },
  paso(dt, s, a){ cr = Math.min(1, cr + dt*.6); bs.forEach(b => { const h = b.userData.v*.6*cr; b.scale.y = Math.max(.01, h); b.position.y = h/2; }); a.msg('¿Cuántas veces el agua?', 'La Tierra entera (naranja y verde) pesa mucho más que las rocas: tiene hierro adentro.'); },
  etq:BARRAS.map(([n, v], i) => [n, num(v, v % 1 ? 3 : 0).replace(/,?0+$/, ''), () => V((i - 2)*1.3, bs[i].scale.y + .4, 0), null, 0]) };

pagina({ balanza:t1o, resultado:t2o }, 'balanza');
