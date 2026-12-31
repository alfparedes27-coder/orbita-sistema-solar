// Las «hélices» del anillo A de Saturno: una lunita de ~1 km mueve los granos que pasan cerca y abre dos brazos vacíos.
// Cálculo propio con las ecuaciones de Hill (un pedacito de anillo que gira con la lunita): x hacia afuera, y hacia adelante en la órbita,
// unidades: el radio de Hill de la lunita (≈ su propio radio en el anillo A) y 1/Ω. Sin lunita, cada grano solo se queda atrás o se adelanta (ẏ = −1,5 x).
// Los choques entre granos se imitan con un freno suave que les devuelve su órbita: por eso los huecos se cierran lejos de la lunita.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, chips, alElegir, barraD, chico, mundo } from '../../comun/sondas.js';
const PI = Math.PI, F = [["Tiscareno 2006 · Lunitas de 100 metros (Nature)", "https://doi.org/10.1038/nature04581"], ['JPL · Las hélices de Saturno y el origen de los planetas (2010)', 'https://www.jpl.nasa.gov/news/saturn-propellers-reflect-solar-system-origins'], ['JPL · Blériot de cerca (PIA21447, 2017)', 'https://www.jpl.nasa.gov/images/pia21447-bleriot-propeller-close-up/'], ['Wikipedia · Blériot (lunita)', 'https://en.wikipedia.org/wiki/Bleriot_(moonlet)']];
const N = chico() ? 7000 : 14000, XM = 7, YM = 160, YS = .06;   // ancho y largo del pedazo de anillo (en radios de Hill); YS achica el largo al dibujar
const P = new Float32Array(N*4);   // x, y, vx, vy
const nuevo = (i, arriba) => { const x = (Math.random()*2 - 1)*XM; P[i*4] = x; P[i*4 + 1] = arriba ? (x > 0 ? YM : -YM) : (Math.random()*2 - 1)*YM; P[i*4 + 2] = 0; P[i*4 + 3] = -1.5*x; };
for (let i = 0; i < N; i++) nuevo(i, false);
let masa = 1, choques = true;
function avanza(h){ const fr = choques ? Math.exp(-.025*h) : 1;
  for (let i = 0; i < N; i++){ const k = i*4; let x = P[k], y = P[k + 1], vx = P[k + 2], vy = P[k + 3];
    const r2 = x*x + y*y, r3 = Math.pow(Math.max(r2, .16), 1.5)/masa, ax = 2*vy + 3*x - 3*x/r3, ay = -2*vx - 3*y/r3;   // ecuaciones de Hill
    vx += ax*h; vy += ay*h; x += vx*h; y += vy*h;
    if (Math.abs(y) > 6 && fr < 1){ vx *= fr; vy = -1.5*x + (vy + 1.5*x)*fr; }   // choques: lejos de la lunita, cada grano vuelve a su órbita
    P[k] = x; P[k + 1] = y; P[k + 2] = vx; P[k + 3] = vy;
    if (Math.abs(y) > YM || Math.abs(x) > XM*1.6 || r2 < .2) nuevo(i, true); } }
// precalienta: deja correr un rato para que la hélice ya esté formada al abrir
for (let s = 0; s < 900; s++) avanza(.05);
const S1 = escena({ sol:[.3, 1, .4], luz:2.4, cielo:.6, astros:0, fondo:0x05070d });
const geo = new THREE.BufferGeometry(), pos = new Float32Array(N*3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color:0xe9dcc0, size:chico() ? .2 : .16, sizeAttenuation:true, transparent:true, opacity:.55, depthWrite:false })); pts.frustumCulled = false; S1.add(pts);
const luna = mesh(new THREE.IcosahedronGeometry(.35, 2), new THREE.MeshStandardMaterial({ color:0xbfb39a, roughness:1, flatShading:true }), S1, 0, 0, 0);
const vuelca = () => { for (let i = 0; i < N; i++){ pos[i*3] = P[i*4]; pos[i*3 + 1] = 0; pos[i*3 + 2] = -P[i*4 + 1]*YS; } geo.attributes.position.needsUpdate = true; };
vuelca();
const t1 = { S:S1, k:'Siembra una lunita', v:{ p:[0, 13, .01], t:[0, 0, 0], near:.05, far:500, min:2, max:60, k:1.6 },
  html:`<h3>Una lunita escondida</h3><p>El anillo A de Saturno está hecho de granos de hielo, de polvo a casas. Entre ellos viven <b>lunitas</b> de un kilómetro, demasiado chicas para verlas.</p><p>Pero se notan: los granos que pasan cerca se desvían y quedan dos <b>brazos vacíos</b>, uno adelante y otro atrás, como una <b>hélice de avión</b>. Cassini las descubrió en <b>2006</b>.</p><p>Aquí el anillo gira con la lunita: los granos de afuera se quedan atrás (bajan en la pantalla) y los de adentro se adelantan.</p><p>Prueba una lunita más pesada, o quita los choques entre granos: sin choques los huecos no se cierran nunca.</p>${kv({ 'Lunitas': 'de alrededor de 1 km', 'Hélices': 'hasta miles de km de largo, varios de ancho', 'El anillo': 'unos 10 m de grueso', 'Blériot, la más grande': 'unos 860 m' })}${nota('el movimiento de cada grano: ecuaciones de Hill, las que se usan para esto. Los choques están imitados con un freno, y el dibujo está apretado a lo largo (la hélice real es mucho más larga y fina).')}${mas(['../', 'Los anillos y el hexágono'], ['../rayos/', 'Los rayos fantasma'])}${fuentes(F)}`,
  mandos:barraD('ma', 'Lunita: normal', .3, 3, .05, 1) + chips('ch', [['si', 'Con choques'], ['no', 'Sin choques']], 'si') + `<button class="chip" id="re" style="margin-left:6px">Empezar de cero</button>`,
  liga(){ $('ma').oninput = () => { masa = +$('ma').value; $('mat').textContent = masa < .8 ? 'Lunita: liviana' : masa > 1.5 ? 'Lunita: pesada' : 'Lunita: normal'; luna.scale.setScalar(Math.cbrt(masa)); }; alElegir('ch', k => choques = k === 'si'); $('re').onclick = () => { for (let i = 0; i < N; i++) nuevo(i, false); }; },
  entra(){ },
  paso(dt, s, a){ const n = chico() ? 4 : 6; for (let k = 0; k < n; k++) avanza(.05); vuelca(); luna.rotation.y += dt*.4;
    a.msg(choques ? 'Los brazos vacíos de la hélice' : 'Sin choques, los huecos no se cierran', choques ? 'Adelante y atrás de la lunita, a cada lado, quedan franjas sin granos. Lejos, los choques las vuelven a llenar.' : 'Cada grano desviado sigue desviado para siempre.'); },
  etq:[['Lunita', '', V(0, .6, 0), null, 0], ['Hacia Saturno', '', V(-XM + .5, 0, 0), null, 0], ['Brazo', '', V(2, 0, -2.5), null, 0]] };

/* ---------- 2 · ¿qué tan grande? De la lunita a Saturno, en cinco saltos ---------- */
const S2 = escena({ sol:[1, .3, .4], luz:3, cielo:.2, astros:4000 }), sat = mundo('saturno.webp', 6.03); sat.scale.y = .9; S2.add(sat);
const ring = mesh(new THREE.RingGeometry(12.2, 13.7, 256).rotateX(-PI/2), new THREE.MeshBasicMaterial({ color:0xd8ccb0, transparent:true, opacity:.6, side:THREE.DoubleSide }), S2, 0, 0, 0);
const marca = mesh(new THREE.SphereGeometry(.05, 12, 8), new THREE.MeshBasicMaterial({ color:0xffb547 }), S2, 13.0, 0, 0);
const SALTOS = [['La lunita', 'Del tamaño de un barrio: menos de 1 km.', .02], ['La hélice', 'Hasta miles de km de largo y apenas unos pocos de ancho: larguísima y finita.', .6], ['El anillo A', 'Unos 15 000 km de ancho y apenas unos 10 m de grueso.', 6], ['Saturno con sus anillos', 'Las hélices quedan perdidas: por eso se descubrieron solo de cerca.', 40]];
let sl = 0;
const t2 = { S:S2, k:'¿Qué tan grande?', v:{ p:[13, 2, 3], t:[13, 0, 0], near:.0005, far:5000, min:.01, max:300, k:1.4 },
  html:`<h3>Una aguja en un pajar del tamaño de un planeta</h3><p>Toca los saltos para alejarte desde la lunita hasta ver todo Saturno.</p><p>Cassini siguió a algunas hélices durante años. A las más grandes les pusieron nombres de pioneros de la aviación: <b>Blériot</b>, <b>Earhart</b>, <b>Santos-Dumont</b>. Blériot se adelanta y se atrasa en su órbita más de lo esperado, y todavía no se sabe bien por qué.</p>${kv({ 'Hélices gigantes': 'docenas', 'Seguidas por Cassini': '11 varias veces, de 2005 a 2009', 'Blériot': 'en más de 100 fotos' })}${nota('los tamaños de cada salto, redondeados. La lunita y la hélice se marcan con un punto: a esta escala no se verían.')}${fuentes(F)}`,
  mandos:chips('sa', SALTOS.map((x, i) => [String(i), x[0]]), '0'),
  liga(){ alElegir('sa', k => { sl = +k; const d = SALTOS[sl][2]; window.__P.mira({ p:[13 + d*.4, d*.6, d*1.1], t:[sl < 3 ? 13 : 0, 0, 0], near:Math.max(.0005, d/200), far:5000, min:d/10, max:300, k:1.4 }); }); },
  entra(){ sl = 0; },
  paso(dt, s, a){ marca.scale.setScalar(sl < 2 ? .3 : 1); a.msg(SALTOS[sl][0], SALTOS[sl][1]); } };

pagina({ siembra:t1, escala:t2 }, 'siembra');
