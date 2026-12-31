// La antena grande de la nave Galileo, que no se abrió en 1991, y el plan B con la antena chica. 1 unidad = 1 m.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, cil, caja, barra, M, mt, chips, alElegir, chico, az } from '../../comun/sondas.js';
import { pieza, taller, mesa } from '../taller.js';
const PI = Math.PI, F = [['JPL · Se analiza el problema de la antena (19 abr 1991)', 'https://www.jpl.nasa.gov/news/galileo-antenna-deployment-problem-under-analysis/'], ['Spaceflight Now · La historia de la Galileo (2003)', 'https://spaceflightnow.com/galileo/030921galileohistory.html'], ['The Planetary Society · Los mensajeros de la Galileo', 'https://www.planetary.org/articles/01310000-galileo-messengers']];
const NR = 18, L = 2.35, Y0 = 3.2, ATASCO = [0, 1, 2];   // 18 varillas de 2,4 m (antena de 4,8 m); tres se quedaron pegadas, del mismo lado
const fibra = mt(0x2a2d33, .45, .3), malla = mt(0xe2c26a, .35, .8, { side:THREE.DoubleSide, transparent:true, opacity:.78 });
// la antena: varillas que salen del tope del mástil y una malla dorada entre punta y punta. a[i] = cuánto se abrió cada varilla (0 cerrada, 1 abierta)
function paraguas(g){ const vs = [], A = new Float32Array(NR).fill(0); for (let i = 0; i < NR; i++){ const o = new THREE.Group(); o.position.y = Y0; o.rotation.y = i/NR*2*PI; g.add(o); const b = cil(.025, .025, L, fibra, o, 0, L/2, 0, 6); vs.push(o); }
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(NR*3*3*2); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Mesh(geo, malla); m.castShadow = true; m.frustumCulled = false; g.add(m);
  const punta = (i, out) => { const th = A[i]*1.25, f = i/NR*2*PI; out.set(Math.sin(th)*Math.cos(f)*L, Y0 + Math.cos(th)*L, -Math.sin(th)*Math.sin(f)*L); return out; };
  const p = V(0, 0, 0), q = V(0, 0, 0), c = V(0, Y0, 0);
  const pon = () => { for (let i = 0; i < NR; i++){ vs[i].children[0].position.set(0, 0, 0); vs[i].rotation.set(0, i/NR*2*PI, 0); vs[i].rotateZ(-A[i]*1.25); vs[i].children[0].position.y = L/2; }
    let k = 0; for (let i = 0; i < NR; i++){ punta(i, p); punta((i + 1) % NR, q); const mid = p.clone().add(q).multiplyScalar(.5).lerp(c, .18*(1 - Math.min(A[i], A[(i + 1) % NR])));   // la malla queda floja donde no se abrió
      for (const v of [c, p, mid, c, mid, q]){ pos[k++] = v.x; pos[k++] = v.y; pos[k++] = v.z; } } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  pon(); return { A, pon, vs, m }; }
// la nave: cuerpo de diez lados, anillo que gira, dos brazos con pilas de plutonio, el brazo del imán y la sonda debajo
function cuerpo(g){ cil(1.1, 1.1, 1.1, M.osc, g, 0, .9, 0, 10); cil(1.15, 1.15, .12, M.oro, g, 0, 1.5, 0, 10); }
const PZ = () => [
  pieza('cuerpo', 'Cuerpo', 'La parte que gira, con la computadora, las radios y los cohetes. Todo lo demás va pegado a ella.', [0, -1.6, 0], g => cuerpo(g), 'El tambor de diez lados.'),
  pieza('sonda', 'Sonda', 'Iba colgada abajo. En 1995 se soltó y cayó dentro de Júpiter.', [0, -3.2, 0], g => { mesh(new THREE.ConeGeometry(.65, .55, 32).rotateX(PI), M.oro, g, 0, .1, 0); cil(.66, .66, .18, M.plata, g, 0, .42, 0, 32); }, 'El cono dorado de abajo.'),
  pieza('pilas', 'Pilas de plutonio', 'Dos brazos con pilas de plutonio. Allá lejos el Sol no alcanza para paneles: su calor se vuelve electricidad.', [3.2, 0, 0], g => { for (const s of [-1, 1]){ barra(V(s*1.1, 1.2, 0), V(s*3.2, 1.0, 0), .04, M.plata, g); cil(.22, .22, 1.1, mt(0x3a3d44, .5, .5), g, s*3.4, 1.0, 0, 16).rotation.z = PI/2; } }, 'Los dos brazos con tubos negros.'),
  pieza('iman', 'Brazo del imán', 'Un palo larguísimo con un magnetómetro en la punta: lejos de la nave para no medir su propio imán.', [-3, .6, 2.4], g => { barra(V(0, 1.4, .9), V(0, 1.6, 7.5), .03, fibra, g); caja(.2, .2, .3, M.plata, g, 0, 1.6, 7.6); }, 'El palo larguísimo.'),
  pieza('mastil', 'Mástil', 'Sostiene la antena grande y lleva la chica en la punta.', [0, 2.6, -2], g => { cil(.12, .12, 4.1, M.plata, g, 0, 3.55, 0, 16); }, 'El tubo del centro, arriba.'),
  pieza('motor', 'Motor de la antena', 'Empuja las varillas para abrir el paraguas. En 1991 lo encendieron cientos de veces.', [-2, 3, 0], g => { cil(.2, .2, .28, mt(0x6b6f78, .5, .6), g, 0, 3.25, 0, 20); }, 'La cajita al pie de las varillas.'),
  pieza('varillas', '18 varillas', 'De grafito, livianas y duras. Se abren como las de un paraguas.', [0, 5.5, 0], g => { const P = paraguas(g); P.A.fill(1); P.pon(); g.remove(P.m); }, 'Los rayos negros del paraguas.'),
  pieza('malla', 'Malla dorada', 'Una tela de hilos de metal bañados en oro, estirada entre las varillas. Es la que refleja las ondas de radio.', [0, 7.5, 0], g => { const P = paraguas(g); P.A.fill(1); P.pon(); P.vs.forEach(v => v.visible = false); }, 'La tela dorada.'),
  pieza('chica', 'Antena chica', 'Una antena de emergencia que no hay que apuntar. Mucho más lenta. Al final hizo casi todo el trabajo.', [0, 9.2, 0], g => { cil(.18, .1, .3, M.blan, g, 0, 5.75, 0, 20); }, 'El sombrerito blanco en la punta.') ];
const S1 = escena({ sol:[.5, .9, .6], luz:3, cielo:1, astros:0, fondo:0x0a0e16, sombra:12 }); mesa(S1, -.2, 18, 1);
const t1 = taller({ S:S1, k:'Ármala', piezas:PZ(), v:{ p:[8.5, 6.5, 11], t:[0, 2.4, 0], near:.05, far:300, min:2, max:60, k:1.4 }, ve:{ p:[11, 9, 15], t:[0, 3.2, 0], near:.05, far:300, min:2, max:60, k:1.45 },
  html:`<h3>La nave que fue a Júpiter</h3><p>La <b>Galileo</b> salió en 1989 y llegó a Júpiter en 1995. Para mandar sus fotos a la Tierra llevaba una antena grande, plegada como un <b>paraguas</b> de <b>4,8 metros</b>, con <b>18 varillas</b>.</p><p>El 11 de abril de 1991 la mandaron a abrirse. No se abrió.</p>${kv({ 'Antena grande':'4,8 m, 18 varillas', 'Intento de abrirla':'11 abr 1991', 'Llegó a Júpiter':'1995' })}${nota('la antena: tamaño, número de varillas y cómo se abre. El resto de la nave está simplificado; las medidas del cuerpo y de los brazos son aproximadas.')}${mas(['../../jupiter/galileo/', 'La sonda de la Galileo cae en Júpiter'], ['../../jupiter/', 'Las lunas de Júpiter'])}${fuentes(F)}` });

/* ---------- 2 · trata de abrirla ---------- */
const S2 = escena({ sol:[1, .4, .3], luz:3.2, cielo:.2, astros:3500 }), N2 = new THREE.Group(); S2.add(N2); cuerpo(N2); cil(.12, .12, 4.1, M.plata, N2, 0, 3.55, 0, 16); cil(.18, .1, .3, M.blan, N2, 0, 5.75, 0, 20);
mesh(new THREE.ConeGeometry(.65, .55, 32).rotateX(PI), M.oro, N2, 0, .1, 0); for (const s of [-1, 1]){ barra(V(s*1.1, 1.2, 0), V(s*3.2, 1.0, 0), .04, M.plata, N2); cil(.22, .22, 1.1, mt(0x3a3d44, .5, .5), N2, s*3.4, 1.0, 0, 16).rotation.z = PI/2; }
const P2 = paraguas(N2), sol2 = mesh(new THREE.SphereGeometry(.5, 20, 12), new THREE.MeshBasicMaterial({ color:0xfff0c0 }), S2, 30, 10, 6);
let prueba = null, intentos = 0, abierta = 0, temp = 0, giro = 0;
const PRUEBAS = { abrir:['Abrir la antena', 'El motor empuja… quince varillas se abren y tres se quedan pegadas al mástil. El paraguas queda torcido y la antena no sirve.'],
  motor:['Encender el motor otra vez', 'Lo prendieron y apagaron una y otra vez, para sacudir las varillas. Se movieron un poquito. Nada más.'],
  calor:['Calentar y enfriar', 'Giraron la nave hacia el Sol y lejos de él, para que el metal se estirara y encogiera. Las varillas siguieron pegadas.'],
  giro:['Girar la nave a 10 vueltas por minuto', 'Para que la fuerza del giro las despegara, como cuando sacudes un paraguas. Tampoco.'] };
const t2 = { S:S2, k:'Trata de abrirla', v:{ p:[6.5, 6.5, 9], t:[0, 3.3, 0], near:.05, far:3000, min:3, max:60, k:1.45 },
  html:`<h3>Un paraguas roto a 600 millones de km</h3><p>Toca «Abrir la antena». Después prueba lo que hicieron los ingenieros durante <b>años</b>.</p><p>¿Qué pasó? Antes del lanzamiento, la nave viajó varias veces en camión por Estados Unidos. Con los sacudones se gastó el lubricante de los pasadores de unas pocas varillas, y en el espacio se quedaron <b>pegadas al mástil</b>: tres o cuatro, según calcularon.</p>${kv({ 'Primer intento':'11 abr 1991', 'Varillas pegadas':'3 o 4 de 18', 'Lo que intentaron':'motor, Sol y sombra, girar a 10 rpm' })}${nota('lo que intentaron y la causa más probable. El dibujo deja tres varillas pegadas, del mismo lado; cuánto se movió cada una en cada intento es ilustrativo.')}${fuentes(F)}`,
  mandos:`<div class="rowx" style="margin-top:6px;flex-wrap:wrap;gap:6px"><button class="chip pri" data-p="abrir">Abrir la antena</button><button class="chip" data-p="motor">Motor otra vez</button><button class="chip" data-p="calor">Sol y sombra</button><button class="chip" data-p="giro">Girar a 10 rpm</button><button class="chip" data-p="cerrar">Cerrar (empezar)</button></div>`,
  liga(){ document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const k = b.dataset.p; if (k === 'cerrar'){ abierta = 0; intentos = 0; prueba = null; return; } if (k !== 'abrir' && abierta < .5) return window.__P.msg('Primero ábrela', 'Toca «Abrir la antena».'); prueba = { k, t:0 }; if (k !== 'abrir') intentos++; }); },
  entra(){ abierta = 0; intentos = 0; prueba = null; P2.A.fill(0); P2.pon(); },
  paso(dt, s, a){
    if (prueba){ prueba.t += dt; if (prueba.k === 'abrir') abierta = Math.min(1, abierta + dt*.35); if (prueba.t > 6) prueba = null; }
    const sac = prueba && prueba.k === 'motor' ? Math.sin(prueba.t*30)*.04*(1 - prueba.t/6) : 0;
    temp = prueba && prueba.k === 'calor' ? Math.sin(prueba.t*PI/3) : temp*.95; giro = prueba && prueba.k === 'giro' ? Math.min(1, prueba.t/1.5)*(1 - tramo(prueba.t, 4.5, 6)) : 0;
    N2.rotation.y += dt*(.05 + giro*10*2*PI/60*.5);
    for (let i = 0; i < NR; i++){ const pega = ATASCO.includes(i), vec = ATASCO.includes((i + 1) % NR) || ATASCO.includes((i + NR - 1) % NR); P2.A[i] = pega ? abierta*.12 + sac + Math.abs(temp)*.03 + giro*.04 : abierta*(vec ? .72 : 1); }
    P2.pon(); malla.color.setRGB(.89 + temp*.1, .76 - Math.abs(temp)*.05, .42 - temp*.1);
    if (prueba) a.msg(...PRUEBAS[prueba.k]); else if (abierta < .05) a.msg('La antena está cerrada', 'Toca «Abrir la antena».'); else a.msg(intentos ? `${intentos} ${intentos === 1 ? 'intento' : 'intentos'} y sigue trabada` : 'Quedó torcida', intentos > 2 ? 'Al final se rindieron. Había que salvar la misión de otra manera: mira «El plan B».' : 'Prueba los otros botones, como los ingenieros.'); },
  etq:[['Varillas pegadas', '', () => N2.localToWorld(V(.5, 5.3, 0)), () => abierta > .5, 0]] };

/* ---------- 3 · el plan B: la antena chica ---------- */
// The Planetary Society: con la antena chica, una foto tardaba unas 72 horas a 40 bits por segundo (10 000 veces más lenta que la grande);
// con programas nuevos en la nave (comprimir las fotos) y antenas de la Tierra trabajando juntas se logró unas 100 veces más.
const MODOS = { grande:['Antena grande (si se hubiera abierto)', 72*3600/1e4], chica:['Antena chica, sin arreglos', 72*3600], arreglo:['Antena chica con los arreglos', 72*3600/100] };
const S3 = escena({ sol:[.3, .6, 1], luz:2, cielo:.6, astros:2500, fondo:0x070a12 }), cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map:tex, toneMapped:false }), S3, 0, 0, 0);
caja(6.3, 6.3, .1, mt(0x1a2030, .8), S3, 0, 0, -.08);
// la «foto»: una luna con manchas, dibujada (no es una foto real)
const foto = document.createElement('canvas'); foto.width = foto.height = 256; { const f = foto.getContext('2d'); f.fillStyle = '#000'; f.fillRect(0, 0, 256, 256); const gr = f.createRadialGradient(110, 110, 10, 128, 128, 110); gr.addColorStop(0, '#f4e7b0'); gr.addColorStop(1, '#a8834a'); f.fillStyle = gr; f.beginPath(); f.arc(128, 128, 110, 0, 2*PI); f.fill(); for (let i = 0; i < 70; i++){ const a = az(i, 1)*2*PI, r = Math.sqrt(az(i, 2))*100; f.fillStyle = `rgba(${90 + az(i, 3)*80 | 0},${50 + az(i, 4)*40 | 0},20,.55)`; f.beginPath(); f.arc(128 + Math.cos(a)*r, 128 + Math.sin(a)*r, 3 + az(i, 5)*9, 0, 2*PI); f.fill(); } }
let modo = 'chica', avance = 0;
const dura = (s) => s < 120 ? `${num(s)} segundos` : s < 7200 ? `${num(s/60)} minutos` : `${num(s/3600)} horas`;
const t3 = { S:S3, k:'El plan B', v:{ p:[0, 0, 9], t:[0, 0, 0], near:.05, far:300, min:3, max:30, k:2.3 },
  html:`<h3>Salvar la misión con una antena chiquita</h3><p>La antena chica sí funcionaba, pero era unas <b>10 000 veces más lenta</b>. Una sola foto tardaba unas <b>72 horas</b> en llegar.</p><p>Los ingenieros cambiaron los programas de la nave para que <b>apretara</b> las fotos (como un .zip) y pusieron a <b>varias antenas de la Tierra</b> a escuchar juntas. Así lograron unas <b>100 veces más</b>.</p><p>Elige cómo mandar la foto y mira cuánto tarda. El reloj va mucho más rápido que el real.</p>${kv({ 'Antena chica':'unas 10 000 veces más lenta', 'Una foto, sin arreglos':'unas 72 horas', 'Con los arreglos':'unas 100 veces más rápido', 'Final':'cayó en Júpiter en 2003' })}${nota('las cifras redondas de The Planetary Society. La «foto» es un dibujo. Los tiempos de esta pestaña salen de esas cifras y son aproximados.')}${mas(['../../jupiter/galileo/', 'La sonda que cayó en Júpiter'])}${fuentes(F)}`,
  mandos:chips('md', [['grande', 'Antena grande'], ['chica', 'Chica'], ['arreglo', 'Chica + arreglos']], 'chica') + `<div class="rowx" style="margin-top:6px"><button class="chip pri" id="otra">Mandar otra foto</button></div>`,
  liga(){ alElegir('md', k => { modo = k; avance = 0; }); $('otra').onclick = () => { avance = 0; }; },
  entra(){ modo = 'chica'; avance = 0; },
  paso(dt, s, a){ const [n, T] = MODOS[modo], vel = 1/Math.max(4, Math.log10(T)*4); avance = Math.min(1, avance + dt*vel); const fil = Math.floor(avance*256);
    cx.fillStyle = '#000'; cx.fillRect(0, 0, 256, 256); if (fil > 0) cx.drawImage(foto, 0, 0, 256, fil, 0, 0, 256, fil); if (fil < 256){ cx.fillStyle = '#ffb547'; cx.fillRect(0, fil, 256, 2); } tex.needsUpdate = true;
    a.msg(n, avance < 1 ? `Llegando, línea por línea… En la nave real esta foto tardaría ${dura(T)}.` : `¡Llegó! De verdad habría tardado ${dura(T)}.`); } };

pagina({ arma:t1, abre:t2, planb:t3 }, 'arma');
