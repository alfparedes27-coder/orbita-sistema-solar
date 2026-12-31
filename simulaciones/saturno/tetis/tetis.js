// Tetis, luna de Saturno: el cráter Odiseo y el cañón Ithaca Chasma. 1 unidad = 10 km. El relieve está exagerado unas 6 veces para que se vea.
import { THREE, $, V, num, kv, fuentes, nota, mas, pagina, escena, lim, lerp, tramo, mesh, chips, alElegir, barraD, chico, mundo } from '../../comun/sondas.js';
const PI = Math.PI, R = 53.3, EX = 6;   // radio medio 533 km
const F = [['NASA · Tetis', 'https://science.nasa.gov/saturn/moons/tethys/'], ['Wikipedia · Odiseo (cráter)', 'https://www.wikiwand.com/en/articles/Odysseus_(crater)'], ['JPL · La gran grieta (PIA06583)', 'https://www.jpl.nasa.gov/images/pia06583-the-great-rift/']];
// dirección del centro del cráter (dibujo: el lugar exacto no se usó) y del círculo donde va el cañón, a 90° de él
const C = V(.55, .55, .63).normalize(), AR = 22*PI/180;   // radio angular de un cráter de unos 420 km en una luna de 1060 km
const hash = (x, y, z) => { const s = Math.sin(x*127.1 + y*311.7 + z*74.7)*43758.5453; return s - Math.floor(s); };
function campos(g){ const p = g.attributes.position, n = p.count, cr = new Float32Array(n), ca = new Float32Array(n), ru = new Float32Array(n), base = new Float32Array(p.array);
  // cráteres chicos al azar (dibujo) para que la superficie no se vea lisa
  const CH = Array.from({ length:220 }, (_, i) => [V(hash(i, 1, 2) - .5, hash(i, 3, 4) - .5, hash(i, 5, 6) - .5).normalize(), .02 + .09*hash(i, 7, 8)**2]);
  for (let i = 0; i < n; i++){ const d = V(p.getX(i), p.getY(i), p.getZ(i)).normalize(), ang = Math.acos(lim(d.dot(C), -1, 1)), u = ang/AR;
    cr[i] = -.9*Math.exp(-((u/.75)**4)) + .5*Math.exp(-((u/.16)**2)) + .45*Math.exp(-(((u - 1.0)/.18)**2));   // cuenca, pico central y borde
    const g90 = Math.abs(d.dot(C)), w = 100/1066;   // el cañón: cerca del círculo a 90° del cráter, de unos 100 km de ancho
    ca[i] = -Math.exp(-((g90/w)**2))*(1 - .4*Math.sin(Math.atan2(d.y, d.x)*3)**2);
    let r = 0; for (const [c, s] of CH){ const a = Math.acos(lim(d.dot(c), -1, 1))/s; if (a < 1.3) r += a < 1 ? -.25*(1 - a*a)*s*8 : .1*s*8*Math.exp(-(((a - 1.05)/.12)**2)); } ru[i] = r; }
  return { cr, ca, ru, base };
}
function tetis(){ const g = new THREE.SphereGeometry(R, chico() ? 128 : 192, chico() ? 96 : 144), f = campos(g), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color:0xe8e6e2, roughness:.92 })); m.castShadow = m.receiveShadow = true;
  m.userData.pon = (kc, kk) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++){ const k = 1 + EX*(kc*f.cr[i]*.009 + kk*f.ca[i]*.008 + f.ru[i]*.004); p.setXYZ(i, f.base[i*3]*k, f.base[i*3 + 1]*k, f.base[i*3 + 2]*k); } p.needsUpdate = true; g.computeVertexNormals(); };
  m.userData.pon(1, 1); return m; }

/* ---------- 1 · recórrela ---------- */
const S1 = escena({ sol:[-.3, .5, 1], luz:3.4, cielo:.08, astros:5000 }), T1 = tetis(); S1.add(T1);
const sat = mundo('saturno.webp', 60, { seg:64 }); sat.position.set(-900, 120, -2200); sat.scale.y = .9; S1.add(sat);
let lugar = 'todo';
const LUG = { todo:['Tetis entera', 'Casi toda de hielo: pesa 0,97 veces lo que el mismo volumen de agua.', [0, 45, 240]], odiseo:['El cráter Odiseo', 'Mide unos 400 km según la NASA y 445 km según otras fuentes: casi dos quintos de la luna.', C.clone().multiplyScalar(190).toArray()], ithaca:['Ithaca Chasma', 'Un cañón de unos 2000 km de largo, 100 de ancho y de 3 a 5 de hondo.', V(-C.y, C.x, 0).normalize().multiplyScalar(180).add(V(0, 0, 40)).toArray()] };
const t1 = { S:S1, brillo:.06, k:'Recórrela', v:{ p:LUG.todo[2], t:[0, 0, 0], near:.5, far:20000, min:60, max:2000, k:1.5 },
  html:`<h3>Una luna de hielo con una cicatriz</h3><p><b>Tetis</b> es una de las lunas medianas de Saturno. La descubrió Giovanni Cassini el <b>21 de marzo de 1684</b>. Mide unos <b>1060 km</b> de ancho.</p><p>Tiene dos marcas gigantes: el cráter <b>Odiseo</b>, que la Voyager 2 vio el 1 de septiembre de 1981, y el cañón <b>Ithaca Chasma</b>, que da más de media vuelta a la luna.</p>${kv({ 'Tamaño': '1077 × 1057 × 1053 km', 'Densidad': '0,97 veces el agua', 'Odiseo': 'unos 400 km (NASA) o 445 km', 'Ithaca Chasma': '2000 × 100 km, 3 a 5 km de hondo' })}${nota('las medidas de Tetis, de Odiseo y del cañón. Las fuentes no coinciden en el tamaño de Odiseo: lo decimos. El relieve está exagerado unas 6 veces; dónde queda cada cosa y los cráteres chicos son un dibujo.')}${mas(['../', 'Los anillos y el hexágono'], ['../lunas/', 'El enjambre de lunas de Saturno'])}${fuentes(F)}`,
  mandos:chips('lg', [['todo', 'Entera'], ['odiseo', 'Odiseo'], ['ithaca', 'El cañón']], 'todo'),
  liga(){ alElegir('lg', k => { lugar = k; window.__P.mira({ p:LUG[k][2], t:[0, 0, 0], near:.5, far:20000, min:60, max:2000, k:1.5 }); }); },
  paso(dt, s, a){ T1.rotation.y += dt*.02; a.msg(...LUG[lugar].slice(0, 2)); } };
T1.rotation.y = 0;

/* ---------- 2 · el golpe ---------- */
const S2 = escena({ sol:[-.3, .5, 1], luz:3.4, cielo:.08, astros:5000 }), T2 = tetis(); S2.add(T2); T2.userData.pon(0, 0);
const roca = mesh(new THREE.IcosahedronGeometry(3, 1), new THREE.MeshStandardMaterial({ color:0x8d8475, roughness:1, flatShading:true }), S2, 0, 0, 0);
const flash = mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color:0xffe0a0, transparent:true, opacity:0, depthWrite:false }), S2, 0, 0, 0);
const onda = mesh(new THREE.RingGeometry(.9, 1, 96), new THREE.MeshBasicMaterial({ color:0xfff0d0, transparent:true, opacity:0, side:THREE.DoubleSide, depthWrite:false }), S2, 0, 0, 0); onda.lookAt(C);
let tg = 0, corre = true;
const t2 = { S:S2, brillo:.06, k:'El golpe', v:{ p:C.clone().multiplyScalar(200).add(V(60, 40, 0)).toArray(), t:[0, 0, 0], near:.5, far:20000, min:60, max:2000, k:1.5 },
  html:`<h3>Casi la rompe</h3><p>Una roca grande chocó con Tetis y dejó una cuenca de casi la mitad de su ancho. Un golpe un poco más fuerte la habría partido.</p><p>Una idea es que el golpe también abrió el gran cañón, que da la vuelta a unos 90° del cráter. Otra, que el cañón se abrió cuando el agua de adentro se congeló y se estiró. Todavía no se sabe.</p>${nota('el tamaño del cráter. Las dos ideas sobre el cañón son ideas, no algo comprobado. La roca, el destello, la onda y cuánto tarda en formarse el cráter son un dibujo; no se sabe cuándo pasó.')}${fuentes(F)}`,
  mandos:`<button class="chip pri" id="og">Otra vez</button>`,
  liga(){ $('og').onclick = () => { tg = 0; corre = true; }; },
  entra(){ tg = 0; corre = true; },
  paso(dt, s, a){ if (corre) tg += dt; const t = tg;
    const lleg = lim(t/2.5, 0, 1); roca.visible = t < 2.5; roca.position.copy(C).multiplyScalar(R + 160*(1 - lleg)**1.5).add(V(60*(1 - lleg), 40*(1 - lleg), 0)); roca.rotation.x += dt*2;
    const e = tramo(t, 2.5, 6); T2.userData.pon(e, tramo(t, 5, 9)); flash.position.copy(C).multiplyScalar(R + 2); flash.scale.setScalar(4 + 40*tramo(t, 2.5, 3.5)); flash.material.opacity = t > 2.5 ? .9*(1 - tramo(t, 2.5, 4)) : 0;
    onda.position.copy(C).multiplyScalar(R*.98); onda.scale.setScalar(5 + 60*tramo(t, 2.6, 5)); onda.material.opacity = t > 2.6 ? .6*(1 - tramo(t, 2.6, 5)) : 0;
    a.msg(t < 2.5 ? 'Una roca se acerca' : t < 5 ? '¡El golpe!' : t < 9 ? 'Queda la cuenca, y quizá se abre el cañón' : 'Así se ve hoy', t < 9 ? '' : 'Toca «Otra vez» para repetirlo.'); } };

pagina({ tetis:t1, golpe:t2 }, 'tetis');
