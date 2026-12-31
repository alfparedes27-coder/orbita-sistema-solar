// 103P/Hartley 2: el cometa maní que bota hielo. 1 unidad = 1 km. Núcleo de unos 2,25 km de largo («peanut shaped»).
// EPOXI (la nave Deep Impact) pasó el 4 nov 2010 a unos 700 km, a 44 300 km/h. Los chorros son sobre todo de dióxido de carbono y arrastran granos de hielo.
// La forma fina, la cantidad de chorros y de pedazos y sus velocidades son dibujo.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, mesh, cil, caja, barra, M, mt, chips, alElegir, chico } from '../../comun/sondas.js';
import { forma, cuerpo } from '../../comun/rocas.js';
const PI = Math.PI, det = chico() ? 64 : 96;
const F = [["A'Hearn 2011 · EPOXI en Hartley 2 (Science)", "https://doi.org/10.1126/science.1204054"], ['Wikipedia · 103P/Hartley', 'https://en.wikipedia.org/wiki/103P/Hartley'], ['NASA · Deep Impact y EPOXI', 'https://science.nasa.gov/mission/deep-impact-epoxi/']];
const HA = forma({ lob:[{ c:[-.62, 0, 0], r:[.55, .42, .42] }, { c:[0, 0, 0], r:[.5, .27, .27] }, { c:[.62, .02, 0], r:[.52, .38, .38] }], k:.28, cra:10, r0:.03, r1:.09, hondo:.12, semilla:8 });
const col = { detalle:det, amp:[.012, .08], color:[0x6d675f, 0x3c3833], rep:3, alto:.05 };
const chis = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
// chorros: salen de las puntas rugosas, sobre todo del lado del Sol (aquí, +x y arriba)
const FUENTES = [[V(1.05, .15, .1), V(.9, .5, .3)], [V(-1.1, .2, -.05), V(-.6, .8, .2)], [V(.95, -.2, .2), V(.8, -.1, .7)]];
function nube(n, tam, color, op){ const g = new THREE.BufferGeometry(), p = new Float32Array(n*3), v = new Float32Array(n*3), e = new Float32Array(n); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map:chis, color, size:tam, transparent:true, opacity:op, depthWrite:false, blending:THREE.AdditiveBlending })); m.userData = { p, v, e, n }; m.frustumCulled = false; return m; }
function nace(m, i, lento){ const { p, v, e } = m.userData, [o, d] = FUENTES[i % FUENTES.length], a = Math.random()*2*PI, r = Math.random()*.6, dir = d.clone().normalize().add(V(Math.cos(a)*r, Math.sin(a)*r, (Math.random() - .5)*r)).normalize(), s = lento ? .04 + Math.random()*.05 : .25 + Math.random()*.25;
  p.set([o.x, o.y, o.z], i*3); v.set([dir.x*s, dir.y*s, dir.z*s], i*3); e[i] = Math.random()*(lento ? 60 : 12); }
function siembra(m, lento, lejos){ const { p, v, n } = m.userData; for (let i = 0; i < n; i++){ nace(m, i, lento); const k = Math.random()*lejos/Math.hypot(v[i*3], v[i*3 + 1], v[i*3 + 2]); for (let j = 0; j < 3; j++) p[i*3 + j] += v[i*3 + j]*k; } }
function mueve(m, dt, lento, lejos){ const { p, v, e, n } = m.userData; for (let i = 0; i < n; i++){ e[i] += dt; p[i*3] += v[i*3]*dt; p[i*3 + 1] += v[i*3 + 1]*dt; p[i*3 + 2] += v[i*3 + 2]*dt; if (Math.hypot(p[i*3], p[i*3 + 1], p[i*3 + 2]) > lejos) nace(m, i, lento); } m.geometry.attributes.position.needsUpdate = true; }
function epoxi(){ const g = new THREE.Group(); caja(1.6, 1.2, 1.2, mt(0xc8a24a, .4, .6), g, 0, 0, 0); caja(.06, 2.6, 1.6, mt(0x1f2a52, .3, .6), g, -1, .4, 0); mesh(new THREE.CylinderGeometry(.6, .15, .25, 24), M.plata, g, .9, 0, 0).rotation.z = PI/2; g.scale.setScalar(.12); return g; }

/* ---------- 1 · el maní (4 nov 2010) ---------- */
const S1 = escena({ sol:[1, .3, .4], luz:3.4, cielo:.05, astros:7000 }), nu1 = cuerpo(HA, col); S1.add(nu1);
const g1 = nube(chico() ? 900 : 1600, .07, 0x9fd3ff, .25), h1 = nube(chico() ? 300 : 600, .09, 0xffffff, .85); S1.add(g1, h1);
siembra(g1, false, 8); siembra(h1, true, 5); nu1.add(g1, h1);
const nave = epoxi(); S1.add(nave);
const t1 = { S:S1, brillo:.06, k:'El maní', v:{ p:[1.2, 1.4, 4.6], t:[0, .2, 0], near:.01, far:5000, min:1.6, max:60, k:1.6 },
  html:`<h3>Un maní de 2 km que echa chorros</h3><p>La nave <b>Deep Impact</b> ya había cumplido su misión en 2005 (soltó un proyectil contra el cometa Tempel 1). Le dieron un trabajo extra, llamado <b>EPOXI</b>, y el <b>4 de noviembre de 2010</b> pasó a unos <b>700 km</b> del cometa <b>Hartley 2</b>, a 44 300 km por hora.</p><p>El núcleo mide unos <b>2,25 km</b> de largo y tiene forma de <b>maní</b>: dos puntas gordas y rugosas unidas por una cintura lisa. El jefe del proyecto dijo que parecía «una mezcla de bolo y pepinillo».</p><p>De las puntas salen <b>chorros</b> que lo hacen brillar mucho para lo chiquito que es.</p>${kv({ 'Largo del núcleo': 'unos 2,25 km', 'La nave pasó': '4 nov 2010, a unos 700 km', 'Velocidad': '44 300 km/h', 'Da una vuelta al Sol cada': '6,5 años', 'Descubierto': '15 mar 1986, por Malcolm Hartley' })}${nota('el largo, la forma de maní, la fecha, la distancia y la velocidad. La forma fina es un dibujo, y la cantidad y la dirección de los chorros también.')}${mas(['../halley/', 'El cometa Halley'], ['../borrelly/', 'Borrelly, el cometa de la Deep Space 1'])}${fuentes(F)}`,
  mandos:'', liga(){}, entra(){},
  paso(dt, s, a){ nu1.rotation.y = s*.03; mueve(g1, dt, false, 8); mueve(h1, dt, true, 5); const u = ((s/10) % 1) - .5; nave.position.set(u*30, 1.2, 3.2); a.msg('4 de noviembre de 2010', 'Celeste: el gas de los chorros. Blanco: pedazos de hielo que el gas arrastra.'); },
  etq:[['Hartley 2', 'núcleo de 2,25 km', V(0, .7, 0), null, 0], ['EPOXI', '', () => nave.position.clone().add(V(0, .4, 0)), null, 0]] };

/* ---------- 2 · tormenta de nieve: el gas que empuja y el hielo que arrastra ---------- */
const S2 = escena({ sol:[1, .3, .4], luz:3.4, cielo:.05, astros:5000 }), nu2 = cuerpo(HA, col); S2.add(nu2);
const g2 = nube(chico() ? 1400 : 2600, .06, 0x9fd3ff, .3), h2 = nube(chico() ? 700 : 1400, .08, 0xffffff, .9); S2.add(g2, h2);
siembra(g2, false, 9); siembra(h2, true, 6); nu2.add(g2, h2);
let ver = 'todo';
const t2 = { S:S2, brillo:.06, k:'Nieve', v:{ p:[2.4, 1.6, 4.2], t:[.4, .3, 0], near:.01, far:5000, min:1.6, max:60, k:1.6 },
  html:`<h3>Un cometa que tira bolas de nieve</h3><p>En la mayoría de los cometas, lo que sale es <b>vapor de agua</b>. En Hartley 2 los chorros de las puntas eran sobre todo de <b>dióxido de carbono</b>, el mismo gas que hace las burbujas de una gaseosa.</p><p>Ese gas sale con fuerza desde abajo de la superficie y <b>arrastra pedazos de hielo de agua</b>, como una tormenta de nieve alrededor del cometa. Los pedazos se van derritiendo lejos del núcleo, y por eso el cometa echa más agua de la que su superficie podría dar.</p><p>Elige qué ver: solo el gas, solo el hielo o los dos.</p>${nota('que los chorros son sobre todo de dióxido de carbono y arrastran granos de hielo. Cuántos pedazos hay, de qué tamaño y a qué velocidad van, es un dibujo.')}${fuentes(F)}`,
  mandos:chips('ve', [['todo', 'Los dos'], ['gas', 'Solo el gas'], ['hielo', 'Solo el hielo']], 'todo'),
  liga(){ alElegir('ve', k => ver = k); }, entra(){},
  paso(dt, s, a){ nu2.rotation.y = s*.03; mueve(g2, dt, false, 9); mueve(h2, dt, true, 6); g2.visible = ver !== 'hielo'; h2.visible = ver !== 'gas';
    a.msg(ver === 'gas' ? 'Dióxido de carbono' : ver === 'hielo' ? 'Pedazos de hielo de agua' : 'Gas y hielo', ver === 'gas' ? 'Sale rápido de las puntas.' : ver === 'hielo' ? 'Van más lento: los empuja el gas.' : 'El gas empuja; el hielo viaja con él.'); },
  etq:[['punta rugosa', '', V(1.15, .3, 0), null, 0], ['cintura lisa', '', V(0, .35, 0), null, 0]] };

pagina({ mani:t1, nieve:t2 }, 'mani');
