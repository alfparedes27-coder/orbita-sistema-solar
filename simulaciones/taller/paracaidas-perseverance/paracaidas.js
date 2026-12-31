// El paracaídas del Perseverance (18 feb 2021) y el mensaje escondido en sus colores. 1 unidad = 1 m.
// El paracaídas real usa su propia regla para pasar letras a franjas. Aquí usamos una regla sencilla (A = 1 … Z = 26 en siete cifras de 0 y 1)
// y la página lo dice: los colores del dibujo NO son copia exacta de los del paracaídas.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, cil, caja, M, mt, chips, alElegir, chico } from '../../comun/sondas.js';
import { pieza, taller, mesa } from '../taller.js';
const PI = Math.PI, F = [['JPL · El anillo para descifrar (foto PIA24431)', 'https://www.jpl.nasa.gov/images/pia24431-mars-decoder-ring/'], ['AP en PBS · El paracaídas llevaba un mensaje secreto', 'https://www.pbs.org/newshour/science/mars-rovers-giant-parachute-carried-secret-message'], ['The Planetary Society · El código del paracaídas', 'https://www.planetary.org/space-images/perseverances-parachute-code']];
const NAR = new THREE.Color(0xff6a1a), BLA = new THREE.Color(0xf1efe8), GRI = new THREE.Color(0x5a5c62);
const R = 10.5, H = 4.2, G = 80;   // radio del dosel (unos 21 m de ancho), alto de la cúpula y franjas por anillo
const ALTO = (r) => H*(1 - (r/R)**2);
const bits = (w) => [...w.toUpperCase().replace(/[^A-Z]/g, '')].map(c => (c.charCodeAt(0) - 64).toString(2).padStart(7, '0'));
// colores de un anillo: la palabra en 0 y 1, y el resto del anillo con franjas de relleno que no significan nada
function patron(palabra){ const b = bits(palabra).join(''), out = []; for (let i = 0; i < G; i++) out.push(i < b.length ? +b[i] : (i - b.length) % 4 === 0 ? 1 : 0); return { b:out, n:b.length }; }
// un anillo de la cúpula entre los radios r0 y r1, con G franjas de colores (vertexColors)
function anillo(r0, r1, cols, op = 1){ const pos = [], col = [], idx = []; const nr = 6, ns = 3; let k = 0;
  for (let g = 0; g < G; g++){ const c = cols[g] ? NAR : BLA;
    for (let i = 0; i <= nr; i++) for (let j = 0; j <= ns; j++){ const r = lerp(r0, r1, i/nr), a = (g + j/ns*.96)/G*2*PI; pos.push(r*Math.cos(a), ALTO(r), r*Math.sin(a)); col.push(c.r, c.g, c.b); }
    for (let i = 0; i < nr; i++) for (let j = 0; j < ns; j++){ const a = k + i*(ns + 1) + j, b = a + ns + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } k += (nr + 1)*(ns + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.85, side:THREE.DoubleSide, transparent:op < 1, opacity:op })); m.castShadow = m.receiveShadow = true; return m; }
const repinta = (m, cols) => { const c = m.geometry.attributes.color, per = c.count/G; for (let g = 0; g < G; g++){ const k = cols[g] ? NAR : BLA; for (let i = 0; i < per; i++) c.setXYZ(g*per + i, k.r, k.g, k.b); } c.needsUpdate = true; };
// radios de los anillos: abertura central, tres anillos con palabras, un espacio y la banda de afuera
const RA = [[1.4, 3.6], [3.7, 5.6], [5.7, 7.6]], RB = [8.7, 10.5], PAL = ['DARE', 'MIGHTY', 'THINGS'];
const banda = Array.from({ length:G }, (_, i) => (Math.sin(i*1.7) + Math.sin(i*.43)) > .4 ? 1 : 0);   // dibujo: en el real aquí van las coordenadas del JPL
function dosel(S){ const g = new THREE.Group(); S.add(g); const an = RA.map(([a, b], i) => { const m = anillo(a, b, patron(PAL[i]).b); g.add(m); return m; });
  g.add(anillo(7.7, 8.6, Array(G).fill(0))); const bm = anillo(RB[0], RB[1], banda); g.add(bm); return { g, an, bm }; }
const cuerdas = (g, y0, n = 40) => { const pos = []; for (let i = 0; i < n; i++){ const a = i/n*2*PI; pos.push(R*Math.cos(a), 0, R*Math.sin(a), 0, y0, 0); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color:0xd9d6cc, transparent:true, opacity:.75 })); g.add(l); return l; };

/* ---------- 1 · ármalo ---------- */
const PZ = () => [
  pieza('capsula', 'Cubierta trasera', 'La tapa de la cápsula que bajó a Marte. Arriba, en el centro, va guardado el paracaídas.', [0, -3, 0], g => { mesh(new THREE.CylinderGeometry(.9, 2.25, 1.6, 48, 1, true), mt(0xdedad0, .6, .1, { side:THREE.DoubleSide }), g, 0, -10.2, 0); cil(.9, .9, .06, M.plata, g, 0, -9.4, 0, 40); }, 'El cono blanco de abajo.'),
  pieza('mortero', 'Mortero', 'Un cañoncito. Dispara la bolsa con el paracaídas hacia arriba, lejos de la cápsula, para que se abra en aire limpio.', [-3, -1.5, 0], g => { cil(.25, .25, .7, M.osc, g, 0, -9.0, 0, 24); cil(.28, .28, .06, M.plata, g, 0, -8.65, 0, 24); }, 'El tubito negro sobre la tapa.'),
  pieza('cuerdas', 'Cuerdas', 'Unen la tela con la cápsula. Cuando el paracaídas se abre de golpe, tiran con una fuerza enorme.', [3.5, -1.5, 0], g => cuerdas(g, -8.6), 'Los hilos largos.'),
  pieza('centro', 'Anillo 1: DARE', 'Cerca del agujero del centro. Sus franjas naranjas y blancas esconden la primera palabra.', [0, 6, 0], g => g.add(anillo(RA[0][0], RA[0][1], patron('DARE').b)), 'El anillo más chico, junto al hueco.'),
  pieza('medio', 'Anillo 2: MIGHTY', 'La segunda palabra, en el anillo siguiente.', [0, 8, -4], g => g.add(anillo(RA[1][0], RA[1][1], patron('MIGHTY').b)), 'El segundo anillo desde el centro.'),
  pieza('tercero', 'Anillo 3: THINGS', 'La tercera palabra.', [0, 10, 4], g => g.add(anillo(RA[2][0], RA[2][1], patron('THINGS').b)), 'El tercer anillo.'),
  pieza('hueco', 'Franja lisa', 'Un anillo blanco que separa las palabras de la banda de afuera.', [-5, 7, 0], g => g.add(anillo(7.7, 8.6, Array(G).fill(0))), 'El anillo todo blanco.'),
  pieza('banda', 'Banda de afuera', 'El borde del paracaídas. En el real, sus franjas dicen dónde está el JPL: las coordenadas de su puerta, con unos 3 m de diferencia.', [5, 9, 0], g => g.add(anillo(RB[0], RB[1], banda)), 'El anillo más grande, el del borde.') ];
const S1 = escena({ sol:[.4, .9, .6], luz:3, cielo:1, astros:0, fondo:0x0a0e16, sombra:16 }); mesa(S1, -11, 28, 2);
const t1 = taller({ S:S1, k:'Ármalo', piezas:PZ(), v:{ p:[13, 6, 17], t:[0, -2.5, 0], near:.1, far:400, min:5, max:90, k:1.4 }, ve:{ p:[15, 12, 21], t:[0, -1, 0], near:.1, far:400, min:5, max:90, k:1.45 },
  html:`<h3>Un paracaídas para otro planeta</h3><p>El 18 de febrero de 2021, la cápsula del <b>Perseverance</b> entró al aire de Marte muy rápido. Después del escudo de calor, este paracaídas la frenó antes de que la grúa bajara el rover.</p><p>Mide unos <b>21 metros</b> de lado a lado: más que una cancha de básquet.</p><p>Tiene <b>franjas naranjas y blancas</b>. Los ingenieros las querían distintas para saber, en las fotos, cómo giraba el paracaídas al bajar. Y aprovecharon para esconder un mensaje.</p>${kv({ 'Ancho':'unos 21 m', 'Abrió en Marte':'18 feb 2021', 'Colores':'naranja y blanco' })}${nota('la forma general, el tamaño y dónde va cada palabra. Las franjas de este dibujo siguen una regla sencilla nuestra, no la del paracaídas real; el número de cuerdas y de franjas es aproximado.')}${mas(['../../marte/grua/', 'Baja el Perseverance con la grúa'], ['../taladro/', 'El taladro del Perseverance'])}${fuentes(F)}` });

/* ---------- 2 · el mensaje: el paracaídas visto desde abajo, como en la foto de la cámara de la cápsula ---------- */
const S2 = escena({ sol:[.2, 1, .1], luz:2.4, cielo:.9, astros:0, fondo:0xc79a7a }), D2 = dosel(S2); cuerdas(D2.g, -16, 48);
{ const d = new THREE.DirectionalLight(0xfff1e0, 2.6); d.position.set(0, -10, 2); S2.add(d, new THREE.AmbientLight(0xffffff, .9)); }   // visto desde abajo, la tela se ve con la luz que la atraviesa
let anV = 'todo';
const EXPL = { todo:['Desde abajo, como lo vio la cámara', 'Toca un anillo para ver qué dice.'],
  0:['Anillo 1: DARE', ''], 1:['Anillo 2: MIGHTY', ''], 2:['Anillo 3: THINGS', ''],
  banda:['La banda de afuera', 'En el paracaídas real dice dónde queda el JPL, en coordenadas de GPS: el punto queda a unos 3 m de la entrada de su centro de visitantes. Aquí la banda está dibujada.'] };
const tabla = (w) => `<div class="kv">${bits(w).map((b, i) => `<b>${w[i]} = ${w.charCodeAt(i) - 64}</b><span style="font-family:var(--f-mono, monospace)">${[...b].map(x => x === '1' ? '<b style="color:#ff6a1a">1</b>' : '0').join('')}</span>`).join('')}</div>`;
const t2 = { S:S2, k:'El mensaje', v:{ p:[0, -15, .01], t:[0, 2, 0], near:.1, far:400, min:4, max:60, k:1.25 },
  html:`<h3>Unos y ceros de tela</h3><p>Cada franja es <b>naranja (1)</b> o <b>blanca (0)</b>. En binario, con unos y ceros, se puede escribir cualquier número, y cada letra es un número: A = 1, B = 2… Z = 26.</p><p>Los tres anillos de adentro dicen <b>DARE MIGHTY THINGS</b>: «atrévete a cosas grandes», el lema del JPL, que sale de un discurso de Theodore Roosevelt.</p><p>Lo inventó <b>Ian Clark</b>, ingeniero del Perseverance y aficionado a los crucigramas. Antes del aterrizaje lo sabían unas seis personas. Cuando salió la foto, la gente lo descifró en <b>pocas horas</b>.</p><div id="tb2"></div>${nota('el mensaje, dónde va y quién lo hizo. La regla de esta página (cada letra en siete cifras) es más sencilla que la del paracaídas real, así que el dibujo de las franjas no es una copia: mira la foto real en el enlace del JPL.')}${fuentes(F)}`,
  mandos:chips('an', [['todo', 'Todo'], ['0', 'Anillo 1'], ['1', 'Anillo 2'], ['2', 'Anillo 3'], ['banda', 'Borde']], 'todo'),
  liga(){ alElegir('an', k => { anV = k; const w = PAL[+k]; $('tb2').innerHTML = w ? `<h4>${w}, letra por letra</h4>` + tabla(w) : ''; }); },
  entra(){ anV = 'todo'; },
  paso(dt, s, a){ D2.g.rotation.y += dt*.05; D2.an.forEach((m, i) => { m.material.opacity = anV === 'todo' || +anV === i ? 1 : .18; m.material.transparent = true; }); D2.bm.material.transparent = true; D2.bm.material.opacity = anV === 'todo' || anV === 'banda' ? 1 : .18;
    const [t, x] = EXPL[anV]; a.msg(t, x || (PAL[+anV] ? `${bits(PAL[+anV]).length} letras, ${bits(PAL[+anV]).length*7} franjas. Lee la tabla en la ficha.` : '')); } };

/* ---------- 3 · escribe el tuyo ---------- */
const S3 = escena({ sol:[.3, 1, .4], luz:2.6, cielo:1, astros:0, fondo:0x0d1320 }), D3 = dosel(S3); D3.g.position.y = 2;
let nombre = 'ORBITA';
const pinta3 = () => { const w = nombre.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 11) || 'A'; repinta(D3.an[0], patron(w).b); repinta(D3.an[1], Array(G).fill(0)); repinta(D3.an[2], Array(G).fill(0)); $('tb3') && ($('tb3').innerHTML = tabla(w)); return w; };
const t3 = { S:S3, k:'Escribe el tuyo', v:{ p:[0, 21, 6], t:[0, 0, 0], near:.1, far:400, min:4, max:60, k:1.3 },
  html:`<h3>Tu nombre en un paracaídas</h3><p>Escribe tu nombre (sin tildes ni eñes, hasta 11 letras). Cada letra se vuelve su número y el número se vuelve siete franjas.</p><p>Para leerlo: empieza por la primera franja naranja del anillo de adentro y lee de a siete.</p><div id="tb3"></div>${nota('la regla de esta pestaña. Es una de muchas maneras de esconder letras en franjas.')}${fuentes(F)}`,
  mandos:`<div class="rowx" style="margin-top:6px"><input id="nm" maxlength="11" value="ORBITA" aria-label="Tu nombre" autocomplete="off" style="flex:1;min-width:120px;padding:8px 10px;border-radius:10px;border:1px solid #2d3c5a;background:#0b101b;color:#e8ecf4;font:16px var(--f-body,system-ui);text-transform:uppercase"></div>`,
  liga(){ $('nm').oninput = () => { nombre = $('nm').value; pinta3(); }; pinta3(); },
  entra(){ pinta3(); },
  paso(dt, s, a){ D3.g.rotation.y += dt*.08; const w = nombre.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 11); a.msg(w ? `${w}: ${w.length*7} franjas` : 'Escribe tu nombre', w ? `${num(w.length)} letras × 7 franjas. Las del resto del anillo son relleno.` : 'Solo letras de la A a la Z.'); } };

pagina({ arma:t1, mensaje:t2, tuyo:t3 }, 'arma');
