// «Explorar el rover»: visor 3D a pantalla completa con el modelo detallado de cada rover, despiece por piezas con la explicación
// de cada una, panel del lanzamiento y la llegada, y un recorrido animado sobre el terreno (suspensión rocker‑bogie articulada).
// Cada rover se describe en ROVERS con su constructor; la página de Marte llama a abrirRover(id). Rovers y, desde la tanda 4, módulos fijos (Phoenix, InSight) con su brazo en acción.
import { LLEGADAS, DURA, crearLlegada } from './llegada.js';
import * as THREE from 'three';
import { sombraPerezosa } from '../comun/gpu.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const Mt = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .25, ...o });
const box = (w, h, d, m, r = 0) => new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), m);
const cyl = (r1, r2, h, m, s = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m);
function rod(a, b, r, m) { const d = b.clone().sub(a), c = cyl(r, r, d.length(), m, 10); c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return c; }
function at(mesh, x, y, z, rx = 0, ry = 0, rz = 0) { mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); return mesh; }
function shadows(g) { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }

// ---------- texturas procedurales ----------
function canvasTex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
const T_BLANKET = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e6e1d4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 215 + Math.random() * 30 | 0; x.fillStyle = `rgba(${v},${v - 6},${v - 18},.35)`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); } x.strokeStyle = 'rgba(120,110,95,.35)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, [2, 2]);
const T_GOLD = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#c9a142'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = Math.random(); x.fillStyle = `rgba(${200 + v * 55 | 0},${150 + v * 60 | 0},${40 + v * 50 | 0},.5)`; x.fillRect(Math.random() * w, Math.random() * h, 6, 2); } }, [3, 3]);
const M = {
  blanket: Mt(0xffffff, { map: T_BLANKET, roughness: .8, metalness: 0 }),      // mantas térmicas blancas del chasis
  alu: Mt(0xb9bcc2, { metalness: .75, roughness: .35 }),
  aluDark: Mt(0x8e9298, { metalness: .7, roughness: .45 }),
  dark: Mt(0x26272a, { roughness: .6 }),
  black: Mt(0x121214, { roughness: .4, metalness: .3 }),
  gold: Mt(0xffffff, { map: T_GOLD, metalness: .85, roughness: .3 }),          // Kapton dorado
  rtg: Mt(0x3b3b3d, { metalness: .5, roughness: .5 }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0x0b1220, roughness: .05, clearcoat: 1, metalness: .2 }),
  red: Mt(0xc23b2c), white: Mt(0xf1efe8, { roughness: .5 }), solar: Mt(0x1a2a5c, { metalness: .5, roughness: .25 }),
};

// ---------- rueda de aluminio (0,525 m Perseverance / 0,5 m Curiosity), con tacos y, en Curiosity, los cortes en zigzag ----------
function wheel(r, w, curiosity) {
  const g = new THREE.Group();
  const rim = cyl(r, r, w, M.alu, 36); rim.rotation.z = Math.PI / 2; g.add(rim);
  const hub = cyl(r * .55, r * .55, w + .02, M.aluDark, 24); hub.rotation.z = Math.PI / 2; g.add(hub);
  for (let k = 0; k < 6; k++) { const sp = box(w * .9, r * .95, .03, M.aluDark); sp.rotation.x = k / 6 * Math.PI; g.add(sp); }   // radios curvos (titanio) simplificados
  const n = curiosity ? 24 : 48;                                                                                             // Perseverance tiene 48 tacos suaves; Curiosity 24 con chevrones
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const cl = box(w * 1.02, .012, curiosity ? .03 : .018, M.aluDark); cl.position.set(0, Math.cos(a) * (r + .004), Math.sin(a) * (r + .004)); cl.rotation.x = -a; if (curiosity) cl.rotation.y = (k % 2 ? 1 : -1) * .35; g.add(cl); }
  g.userData.r = r; return g;
}

// ---------- rover de la clase MSL (Curiosity 2012 / Perseverance 2021): mismo chasis, distinto equipo ----------
// Devuelve {group, parts, wheels, suspension, anim}. Las piezas llevan dir (hacia dónde se separan en el despiece) y su explicación.
function buildMSL(kind) {
  const P = kind === 'perse';
  const g = new THREE.Group(), parts = [];
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };

  // --- chasis (WEB: Warm Electronics Box) y cubierta ---
  const chassis = new THREE.Group();
  chassis.add(at(box(1.9, .55, 2.0, M.blanket, .03), 0, 1.02, .1));
  chassis.add(at(box(1.95, .04, 2.1, M.alu), 0, 1.31, .1));                                                                 // cubierta de aluminio
  chassis.add(at(box(1.0, .05, .9, M.white), -.3, 1.34, .4));                                                               // paneles de equipo sobre la cubierta
  chassis.add(at(box(.5, .35, .7, M.blanket, .02), .55, 1.5, .7));                                                           // caja de electrónica RCE
  part('chasis', P ? 'Chasis (WEB) y cubierta' : 'Chasis (WEB) y cubierta', chassis, V3(0, 1, 0),
    P ? 'La «caja de electrónica caliente»: el cuerpo del rover. Dentro van las dos computadoras (una de repuesto), las baterías, y el sistema de muestras. Se mantiene a temperatura de oficina con el calor sobrante del generador, aunque afuera haga −80 °C.'
      : 'El cuerpo del rover: 2,9 m de largo. Dentro están las computadoras, las baterías y los dos laboratorios (SAM y CheMin) que analizan el polvo de roca que les entrega el brazo.');

  // --- generador MMRTG (atrás, inclinado), con sus aletas ---
  const rtg = new THREE.Group(); const core = cyl(.23, .23, .66, M.rtg, 20); rtg.add(core);
  for (let k = 0; k < 8; k++) { const f = box(.012, .66, .38, M.rtg); const a = k / 8 * Math.PI * 2; f.position.set(Math.cos(a) * .25, 0, Math.sin(a) * .25); f.rotation.y = -a; rtg.add(f); }
  rtg.add(at(cyl(.08, .08, .3, M.gold), 0, .45, 0));
  rtg.rotation.x = -.95; rtg.position.set(0, 1.5, 1.45);
  part('mmrtg', 'Generador nuclear MMRTG', rtg, V3(0, .6, 1), 'Lleva 4,8 kg de plutonio‑238. Su calor natural se convierte en unos 110 W de electricidad (como una bombilla fuerte) de día y de noche, con polvo o sin él, durante más de 14 años. El sobrante calienta el chasis. Por eso estos rovers no dependen de paneles solares.');

  // --- suspensión rocker‑bogie (articulada): cada lado = balancín (rocker) + bogie ---
  const WR = P ? .2625 : .25, WW = P ? .39 : .4, X = 1.22;
  const wheels = [], susp = { L: null, R: null };
  for (const s of [-1, 1]) {
    const rocker = new THREE.Group(); rocker.position.set(s * X, 1.0, -.25);                                                // pivote del balancín (en el diferencial)
    const pivot = V3(0, 0, 0), fr = V3(0, -(1.0 - WR), -1.05 + .25), bg = V3(s * .02, -.35, .75);                           // extremos en coordenadas del balancín
    rocker.add(rod(pivot, fr, .055, M.alu)); rocker.add(rod(pivot, bg, .055, M.alu));
    rocker.add(at(cyl(.09, .09, .14, M.aluDark), 0, 0, 0, 0, 0, Math.PI / 2));
    const wf = wheel(WR, WW, !P); wf.position.copy(fr); rocker.add(wf); wheels.push({ obj: wf, side: s, z: -1.05 });
    rocker.add(rod(fr.clone().add(V3(0, .1, 0)), fr.clone().add(V3(0, .45, 0)), .04, M.alu));                               // actuador de dirección
    const bogie = new THREE.Group(); bogie.position.copy(bg); rocker.add(bogie);
    const bm = V3(0, -(1.0 - .35 - WR), .05 - .75 + .25), br = V3(0, -(1.0 - .35 - WR), 1.15 - .75 + .25);
    bogie.add(rod(V3(0, 0, 0), bm, .048, M.alu)); bogie.add(rod(V3(0, 0, 0), br, .048, M.alu));
    const wm = wheel(WR, WW, !P); wm.position.copy(bm); bogie.add(wm); wheels.push({ obj: wm, side: s, z: .05 });
    const wr = wheel(WR, WW, !P); wr.position.copy(br); bogie.add(wr); wheels.push({ obj: wr, side: s, z: 1.15 });
    bogie.add(rod(br.clone().add(V3(0, .1, 0)), br.clone().add(V3(0, .45, 0)), .04, M.alu));
    susp[s < 0 ? 'L' : 'R'] = { rocker, bogie };
    part(s < 0 ? 'suspL' : 'suspR', s < 0 ? 'Suspensión rocker‑bogie (izquierda)' : 'Suspensión rocker‑bogie (derecha)', rocker, V3(s, -.2, 0),
      'Seis ruedas con motor propio y sin muelles: dos balancines unidos por un diferencial. Cuando una rueda sube una piedra, el otro lado baja y el cuerpo se inclina solo la mitad. Puede trepar obstáculos del tamaño de la rueda (unos 60 cm) e inclinarse 45° sin volcar. Las ruedas delanteras y traseras giran para dirigir.');
  }
  g.add(at(cyl(.05, .05, 2 * X, M.alu), 0, 1.0, -.25, 0, 0, Math.PI / 2));                                                   // eje del diferencial

  // --- mástil (RSM) con la cabeza de cámaras ---
  const mast = new THREE.Group(); mast.position.set(.6, 1.31, -.85);
  mast.add(rod(V3(0, 0, 0), V3(0, .85, 0), .06, M.blanket));
  const head = at(box(.56, .27, .3, M.blanket, .02), 0, .98, 0); mast.add(head);
  if (P) { mast.add(at(cyl(.1, .1, .14, M.dark, 20), 0, 1.06, -.17, Math.PI / 2)); mast.add(at(cyl(.06, .06, .05, M.lens, 20), 0, 1.06, -.25, Math.PI / 2)); }  // SuperCam (telescopio + láser)
  else { mast.add(at(cyl(.09, .09, .14, M.dark, 20), 0, 1.06, -.17, Math.PI / 2)); mast.add(at(cyl(.055, .055, .05, M.lens, 20), 0, 1.06, -.25, Math.PI / 2)); } // ChemCam
  for (const x of [-.19, .19]) { mast.add(at(cyl(.045, .045, .08, M.dark, 14), x, .92, -.18, Math.PI / 2)); mast.add(at(cyl(.03, .03, .02, M.lens, 14), x, .92, -.225, Math.PI / 2)); } // Mastcam‑Z / Mastcam
  for (const x of [-.26, .26]) mast.add(at(cyl(.025, .025, .06, M.dark, 10), x, 1.0, -.17, Math.PI / 2));                                                                                   // Navcams
  part('mastil', P ? 'Mástil con Mastcam‑Z y SuperCam' : 'Mástil con Mastcam y ChemCam', mast, V3(0, 1, -.3),
    P ? 'Mide 2,2 m hasta las cámaras, como los ojos de una persona alta. Mastcam‑Z son dos cámaras con zoom que ven en 3D y en color. SuperCam dispara un láser a rocas hasta a 7 m: la chispa de plasma revela de qué están hechas, y un micrófono escucha el «clac». Las Navcams ayudan a conducir.'
      : 'Las dos Mastcam toman las fotos panorámicas en color. ChemCam dispara un láser que vaporiza un punto de roca a 7 m y un telescopio lee la luz de la chispa: así supo de qué estaban hechas más de un millón de puntos. Debajo, las Navcams en blanco y negro con las que se conduce.');

  // --- brazo robótico con torreta ---
  const arm = new THREE.Group(); arm.position.set(.62, 1.05, -.95);
  const sh = V3(0, 0, 0), el = V3(-.25, .45, -.9), wr2 = V3(-.55, -.2, -1.35);
  arm.add(at(cyl(.11, .11, .2, M.aluDark, 16), 0, 0, 0, Math.PI / 2)); arm.add(rod(sh, el, .065, M.alu)); arm.add(at(cyl(.09, .09, .18, M.aluDark, 16), el.x, el.y, el.z, 0, 0, Math.PI / 2)); arm.add(rod(el, wr2, .06, M.alu));
  const tur = new THREE.Group(); tur.position.copy(wr2); arm.add(tur);
  tur.add(cyl(.2, .2, .2, M.aluDark, 12));
  tur.add(at(cyl(.06, .025, P ? .5 : .36, M.gold, 12), 0, -.32, 0));                                                        // taladro
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + .4; const t = box(.14, .13, .15, P ? M.blanket : M.dark, .01); t.position.set(Math.cos(a) * .24, -.03, Math.sin(a) * .24); tur.add(t); }
  tur.add(at(cyl(.035, .035, .05, M.lens, 12), .26, -.03, .0, 0, 0, Math.PI / 2));
  part('brazo', 'Brazo robótico y torreta', arm, V3(-.4, .2, -1),
    P ? 'Mide 2,1 m y tiene 5 articulaciones. En la punta lleva una torreta de 45 kg: un taladro que saca núcleos de roca del tamaño de una tiza, PIXL (rayos X que mapean la química grano a grano), SHERLOC (láser ultravioleta que busca moléculas orgánicas), la cámara WATSON y un cepillo para quitar el polvo.'
      : 'Mide 2,2 m. Su torreta de 30 kg lleva un taladro de percusión que convierte la roca en polvo fino; una pala lo tamiza y lo deja caer en las entradas de SAM y CheMin, en el lomo del rover. También lleva MAHLI (una lupa‑cámara) y APXS (mide elementos químicos pegándose a la roca).');

  // --- antenas ---
  const hga = new THREE.Group(); hga.position.set(-.55, 1.33, .1);
  hga.add(rod(V3(0, 0, 0), V3(0, .3, 0), .045, M.alu)); hga.add(at(cyl(.3, .3, .04, M.alu, 32), 0, .36, 0, .55)); hga.add(at(cyl(.02, .02, .22, M.dark, 8), 0, .5, -.08, .55));
  part('hga', 'Antena de alta ganancia', hga, V3(-.8, .8, 0), 'Un plato de 30 cm que apunta a la Tierra y habla directo con las antenas gigantes de la NASA (Red del Espacio Profundo). Sirve para recibir las órdenes del día. La señal tarda entre 4 y 24 minutos en llegar, según dónde estén los planetas.');
  const uhf = at(cyl(.12, .12, .2, M.alu, 14), -.6, 1.42, .75);
  part('uhf', 'Antena UHF', uhf, V3(-.6, .9, .4), 'La antena cilíndrica con la que el rover manda casi todas sus fotos y datos: no a la Tierra, sino a los orbitadores (Mars Reconnaissance Orbiter, MAVEN, Odyssey) cuando pasan por encima unos minutos; ellos los reenvían con sus antenas grandes.');

  if (P) {
    const scs = at(box(.9, .22, .55, M.blanket, .02), -.1, .72, -.9);
    part('muestras', 'Sistema de muestras (carrusel y tubos)', scs, V3(0, -1, -.6), 'En la panza del rover hay un carrusel con 43 tubos de titanio ultralimpios y un segundo brazo pequeño que los mueve. Cada tubo guarda un núcleo de roca sellado. Perseverance ya dejó varios en el suelo y guarda otros dentro, para que una misión futura los traiga a la Tierra.');
    const moxie = at(box(.3, .3, .3, M.gold, .02), -.5, 1.0, .35);
    part('moxie', 'MOXIE', moxie, V3(-1, .3, 0), 'Un aparato del tamaño de una tostadora que respiró el aire marciano (96 % de CO₂) y le quitó un átomo de oxígeno a cada molécula: fabricó 122 gramos de oxígeno puro en 16 pruebas. Es el ensayo de la fábrica de oxígeno que necesitarán los astronautas para respirar y para el combustible de vuelta.');
    const rimfax = at(box(.6, .06, .3, M.dark), 0, .78, 1.1);
    part('rimfax', 'Radar RIMFAX', rimfax, V3(0, -.8, .8), 'Un radar en la parte trasera que mira hacia abajo y ve las capas de roca y hielo hasta 10 m bajo las ruedas, como una ecografía del suelo. Va dibujando un corte del subsuelo por donde pasa el rover.');
    const meda = new THREE.Group(); meda.position.set(.6, 1.31, -.85); for (const a of [-.9, .9]) meda.add(rod(V3(0, .45, 0), V3(Math.sin(a) * .35, .45, Math.cos(a) * .35), .018, M.alu));
    part('meda', 'Estación meteorológica MEDA', meda, V3(.6, .4, .2), 'Sensores en el mástil y en el cuerpo: viento, temperatura, humedad, presión, radiación y, sobre todo, polvo. Mide el clima todos los días para preparar las misiones con astronautas.');
    // Ingenuity (aparte, en el suelo; vuela en el recorrido)
    const ing = new THREE.Group();
    ing.add(at(box(.14, .14, .14, Mt(0x8a7f6e), .01), 0, .3, 0)); ing.add(at(box(.5, .01, .34, M.solar), 0, .92, 0)); ing.add(at(cyl(.012, .012, .6, M.alu, 8), 0, .62, 0));
    const rot = []; for (const y of [.55, .7]) { const r = box(1.2, .008, .08, Mt(0x33302c)); r.position.y = y; ing.add(r); rot.push(r); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + .78; ing.add(rod(V3(0, .25, 0), V3(Math.cos(a) * .3, 0, Math.sin(a) * .3), .008, Mt(0xdddddd))); }
    ing.position.set(2.6, 0, -.4); ing.userData.rot = rot;
    part('ingenuity', 'Helicóptero Ingenuity', ing, V3(1, .5, 0), 'Pesa 1,8 kg y viajó colgado de la panza del rover. Sus dos rotores de 1,2 m giran en sentidos opuestos a unas 2.400 rpm (5 veces más rápido que un helicóptero terrestre) porque el aire de Marte es 100 veces más fino. El 19 de abril de 2021 hizo el primer vuelo en otro planeta; voló 72 veces, hasta romper una pala en enero de 2024.');
    g.userData.ing = ing;
  } else {
    const rems = new THREE.Group(); rems.position.set(.6, 1.31, -.85); for (const a of [-.2, 1.9]) rems.add(rod(V3(0, .5, 0), V3(Math.sin(a) * .3, .5, Math.cos(a) * .3), .015, M.alu));
    part('rems', 'Estación meteorológica REMS', rems, V3(.6, .4, .2), 'Dos brazos en el mástil con sensores de viento, temperatura del aire y del suelo, humedad, presión y radiación ultravioleta. Lleva 14 años escribiendo el parte meteorológico del cráter Gale.');
    const rad = at(box(.24, .14, .24, M.gold, .01), -.45, 1.38, -.6);
    part('rad', 'Detector de radiación RAD', rad, V3(-.6, 1, -.3), 'Mide la radiación cósmica y solar que llega al suelo de Marte: la misma que recibiría un astronauta. Gracias a él se sabe que un viaje de ida y vuelta equivale a unos 15 años del límite de un trabajador nuclear, y que hacen falta refugios.');
    const sam = at(box(.55, .2, .5, M.dark, .02), -.15, 1.36, -.3);
    part('sam', 'Laboratorios SAM y CheMin (entradas)', sam, V3(0, 1, 0), 'Las dos tapas en el lomo son las entradas de los laboratorios. CheMin dispara rayos X al polvo y reconoce los minerales por cómo los desvía. SAM es un horno con tres espectrómetros: calienta la muestra a 1.000 °C y huele los gases, incluidas moléculas orgánicas y metano.');
    const dan = at(box(.3, .2, .2, M.alu, .01), -.7, 1.1, .9);
    part('dan', 'DAN (neutrones)', dan, V3(-1, -.2, .5), 'Un cañón de neutrones ruso: dispara pulsos al suelo y cuenta cuántos rebotan. Los átomos de hidrógeno los frenan, así que mide cuánta agua hay escondida en el metro superior del terreno por donde pasa.');
    const mardi = at(cyl(.04, .04, .06, M.dark, 12), .5, .8, -.9, Math.PI / 2);
    part('mardi', 'Cámara de descenso MARDI', mardi, V3(.5, -1, -.4), 'Una cámara que mira hacia abajo. Grabó en color los últimos dos minutos del aterrizaje, desde que se soltó el escudo térmico hasta el polvo del suelo: la primera película de un aterrizaje en Marte.');
  }
  for (const s of [-1, 1]) { g.add(at(cyl(.03, .03, .06, M.dark, 10), s * .5, .85, -1.0, Math.PI / 2)); g.add(at(cyl(.03, .03, .06, M.dark, 10), s * .5, .85, 1.15, -Math.PI / 2)); } // Hazcams
  shadows(g);
  return { group: g, parts, wheels, susp, WR, geo: { X, zF: -1.05, zM: .05, zR: 1.15, lift: .04 } };
}

// ---------- Mars Exploration Rover (Spirit y Opportunity, 2004): gemelos idénticos, solares y del tamaño de un carrito de golf ----------
// 1,6 m de largo, ruedas de 26 cm, mástil de 1,5 m. Rueda delantera izquierda/derecha, media y trasera como en los grandes.
const T_CELLS = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#0d1736'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const v = Math.random() * 14; x.fillStyle = `rgb(${18 + v | 0},${30 + v | 0},${70 + v * 2 | 0})`; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } x.strokeStyle = 'rgba(190,200,220,.35)'; x.lineWidth = 1.2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, [3, 3]);
const M_CELLS = Mt(0xffffff, { map: T_CELLS, metalness: .45, roughness: .28 });
function flatShape(pts, m, y, thick = .025) { const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); const geo = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); const me = new THREE.Mesh(geo, m); me.position.y = y; return me; }
function merWheel(r, w) {   // rueda de aluminio con radios curvos en espiral (absorben golpes) y tacos rectos
  const g = new THREE.Group();
  const rim = cyl(r, r, w, M.alu, 32); rim.rotation.z = Math.PI / 2; g.add(rim);
  const face = cyl(r * .9, r * .9, w * .3, M.aluDark, 24); face.rotation.z = Math.PI / 2; face.position.x = w * .3; g.add(face);
  const hub = cyl(r * .3, r * .3, w + .02, M.dark, 16); hub.rotation.z = Math.PI / 2; g.add(hub);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const sp = box(.01, r * .62, .018, M.alu); sp.position.set(w * .47, Math.cos(a + .35) * r * .5, Math.sin(a + .35) * r * .5); sp.rotation.x = -a - .7; g.add(sp); }
  for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; const cl = box(w * 1.02, .008, .012, M.aluDark); cl.position.set(0, Math.cos(a) * (r + .003), Math.sin(a) * (r + .003)); cl.rotation.x = -a; g.add(cl); }
  g.userData.r = r; return g;
}
function buildMER(kind) {
  const SP = kind === 'spirit';
  const g = new THREE.Group(), parts = [];
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  // --- caja electrónica caliente (WEB) ---
  const web = new THREE.Group();
  web.add(at(box(1.0, .3, 1.15, M.blanket, .02), 0, .6, .05));
  web.add(at(box(1.02, .05, 1.17, M.gold), 0, .44, .05));
  for (const s of [-1, 1]) web.add(at(box(.02, .22, .9, M.gold), s * .51, .6, .05));
  part('web', 'Caja electrónica caliente (WEB)', web, V3(0, -.6, 0),
    'El cuerpo del rover, aislado como un termo con aerogel. Adentro: una computadora RAD6000 de 20 MHz con 128 MB de memoria (menos que un celular de hoy), dos baterías de litio y ocho calentadores de plutonio de 1 vatio cada uno. Sin ellos, las noches de −100 °C habrían congelado los circuitos.');
  // --- cubierta solar con alas desplegables ---
  const deck = new THREE.Group();
  deck.add(flatShape([[-.55, -.55], [.55, -.55], [.55, .62], [-.55, .62]], M_CELLS, .78));
  for (const s of [-1, 1]) deck.add(flatShape([[s * .55, -.55], [s * 1.15, -.3], [s * 1.15, .35], [s * .55, .62]].map(([x, z]) => [x, z]), M_CELLS, .79));
  deck.add(flatShape([[-.55, .62], [.55, .62], [.42, 1.05], [-.42, 1.05]], M_CELLS, .79));
  for (const s of [-1, 1]) deck.add(flatShape([[s * .55, .62], [s * 1.15, .35], [s * .95, .82], [s * .42, 1.05]], M_CELLS, .795));
  deck.add(at(box(2.32, .02, .02, M.alu), 0, .8, -.3)); deck.add(at(box(.02, .02, 1.6, M.alu), 0, .8, .25));
  part('solar', 'Paneles solares', deck, V3(0, .9, .2),
    'Cinco paneles, doblados como un origami dentro de la nave y abiertos en Marte: 1,3 m² de celdas de tres capas. Al comienzo daban unos 900 vatios‑hora por día marciano. El polvo los iba tapando… hasta que remolinos de viento (los «dust devils») los limpiaban de golpe. Esa suerte los hizo durar años en vez de 90 días.');
  // --- mástil PMA: Pancam, Navcam y el periscopio de Mini‑TES ---
  const mast = new THREE.Group(); mast.position.set(-.2, .8, -.42);
  mast.add(rod(V3(0, 0, 0), V3(0, .55, 0), .035, M.white)); mast.add(at(cyl(.06, .06, .08, M.aluDark, 16), 0, .3, 0));
  mast.add(at(box(.42, .08, .1, M.white, .015), 0, .64, 0));
  for (const x of [-.15, .15]) { mast.add(at(cyl(.025, .025, .06, M.dark, 12), x, .64, -.06, Math.PI / 2)); mast.add(at(cyl(.016, .016, .01, M.lens, 12), x, .64, -.09, Math.PI / 2)); }
  for (const x of [-.05, .05]) mast.add(at(cyl(.016, .016, .05, M.dark, 10), x, .64, -.06, Math.PI / 2));
  part('mastil', 'Mástil con Pancam, Navcam y Mini‑TES', mast, V3(0, .7, -.3),
    'Las cámaras quedan a 1,5 m, la altura de los ojos de una persona. Pancam son dos cámaras separadas como nuestros ojos, con 14 filtros de color, que armaban las panorámicas. En medio, las dos Navcam para conducir. Por dentro del mástil mira Mini‑TES, que mide el calor que emiten las rocas para reconocer sus minerales desde lejos.');
  // --- brazo IDD con 4 herramientas en la torreta ---
  const arm = new THREE.Group(); arm.position.set(.1, .5, -.62);
  arm.add(at(cyl(.05, .05, .12, M.aluDark, 12), 0, 0, 0, 0, 0, Math.PI / 2));
  const el = V3(.12, .02, -.38), wr = V3(-.02, -.16, -.62);
  arm.add(rod(V3(0, 0, 0), el, .028, M.alu)); arm.add(at(cyl(.04, .04, .09, M.aluDark, 12), el.x, el.y, el.z, 0, 0, Math.PI / 2)); arm.add(rod(el, wr, .026, M.alu));
  const tur = new THREE.Group(); tur.position.copy(wr); arm.add(tur);
  tur.add(at(cyl(.05, .05, .08, M.aluDark, 10), 0, 0, 0, 0, 0, Math.PI / 2));
  const tools = [[M.gold, 'RAT'], [M.dark, 'MI'], [M.alu, 'MB'], [M.blanket, 'APXS']];
  tools.forEach(([m], k) => { const a = k / 4 * Math.PI * 2; const t = box(.07, .07, .09, m, .008); t.position.set(Math.cos(a) * .08, Math.sin(a) * .08, -.02); tur.add(t); });
  part('brazo', 'Brazo IDD con 4 herramientas', arm, V3(.2, -.1, -.8),
    'Un brazo de 5 articulaciones guardado bajo el frente. Su torreta lleva cuatro herramientas: la RAT, una amoladora que lija la costra de una roca (un círculo de 4,5 cm y hasta 5 mm de hondo) para ver su interior fresco; el Microscopic Imager, una lupa‑cámara; el espectrómetro Mössbauer, que reconoce minerales con hierro; y el APXS, que mide los elementos químicos.');
  // --- antenas y reloj de sol ---
  const ant = new THREE.Group(); ant.position.set(.32, .8, .28);
  ant.add(rod(V3(0, 0, 0), V3(0, .2, 0), .02, M.alu)); ant.add(at(cyl(.14, .14, .025, M.alu, 28), 0, .23, 0, .6)); ant.add(at(cyl(.012, .012, .1, M.dark, 6), 0, .29, -.03, .6));
  ant.add(rod(V3(.3, 0, .1), V3(.3, .5, .1), .008, M.dark)); ant.add(rod(V3(-.62, 0, .2), V3(-.62, .32, .2), .012, M.white));
  part('antenas', 'Antenas', ant, V3(.5, .7, .4),
    'El plato de 28 cm es la antena de alta ganancia: apunta a la Tierra con un motor para recibir las órdenes del día. La varilla fina es la de baja ganancia, de respaldo. La blanca corta es la UHF: por ella el rover mandaba casi todos sus datos a los orbitadores Mars Odyssey y Mars Global Surveyor, que los reenviaban a la Tierra.');
  const dial = new THREE.Group(); dial.position.set(.42, .8, .78);
  dial.add(at(box(.08, .01, .08, M.white), 0, .005, 0)); dial.add(at(cyl(.003, .003, .05, M.dark, 6), 0, .03, 0));
  for (let k = 0; k < 4; k++) dial.add(at(box(.016, .004, .016, [M.red, M.gold, Mt(0x3b6fd4), Mt(0x3ea04a)][k]), (k % 2 - .5) * .056, .012, ((k >> 1) - .5) * .056));
  part('reloj', 'Reloj de sol (MarsDial)', dial, V3(.3, .8, .5),
    'Un reloj de sol con esquinas de colores: Pancam lo fotografiaba para ajustar los colores de las fotos según la luz de cada momento. Tiene escrita la palabra «Marte» en 17 idiomas y el lema «Dos mundos, un Sol».');
  // --- suspensión rocker‑bogie a escala MER ---
  const WR = .13, WW = .16, X = .6, zF = -.68, zM = .0, zR = .62, PY = .44, PZ = -.1, BY = .3, BZ = .25;
  const wheels = [], susp = { L: null, R: null };
  for (const s of [-1, 1]) {
    const rocker = new THREE.Group(); rocker.position.set(s * X, PY, PZ);
    const fr = V3(0, WR - PY, zF - PZ), bg = V3(0, BY - PY, BZ - PZ);
    rocker.add(rod(V3(0, 0, 0), fr, .025, M.alu)); rocker.add(rod(V3(0, 0, 0), bg, .025, M.alu)); rocker.add(at(cyl(.045, .045, .08, M.aluDark), 0, 0, 0, 0, 0, Math.PI / 2));
    const wf = merWheel(WR, WW); wf.position.copy(fr); rocker.add(wf); wheels.push({ obj: wf, side: s, z: zF });
    rocker.add(rod(fr.clone().add(V3(0, .05, 0)), fr.clone().add(V3(0, .22, 0)), .018, M.alu));
    const bogie = new THREE.Group(); bogie.position.copy(bg); rocker.add(bogie);
    const bm = V3(0, WR - BY, zM - BZ), br = V3(0, WR - BY, zR - BZ);
    bogie.add(rod(V3(0, 0, 0), bm, .022, M.alu)); bogie.add(rod(V3(0, 0, 0), br, .022, M.alu));
    const wm = merWheel(WR, WW); wm.position.copy(bm); bogie.add(wm); wheels.push({ obj: wm, side: s, z: zM });
    const wrr = merWheel(WR, WW); wrr.position.copy(br); bogie.add(wrr); wheels.push({ obj: wrr, side: s, z: zR });
    bogie.add(rod(br.clone().add(V3(0, .05, 0)), br.clone().add(V3(0, .22, 0)), .018, M.alu));
    susp[s < 0 ? 'L' : 'R'] = { rocker, bogie };
    part(s < 0 ? 'suspL' : 'suspR', `Suspensión y ruedas (${s < 0 ? 'izquierda' : 'derecha'})`, rocker, V3(s, -.1, 0),
      SP && s > 0 ? 'La misma suspensión rocker‑bogie que los rovers grandes, en pequeño: ruedas de 26 cm con radios en espiral que amortiguan. En 2006 se trabó el motor de la rueda delantera derecha de Spirit. Desde entonces anduvo en reversa, arrastrándola… y el surco que dejó destapó un suelo blanco de sílice casi pura, señal de que ahí hubo aguas termales.'
        : 'La misma suspensión rocker‑bogie que los rovers grandes, en pequeño: seis ruedas de 26 cm con motor propio y radios curvos en espiral que absorben los golpes. Las cuatro de las esquinas giran para dirigir, y puede pasar sobre piedras de 25 cm.');
  }
  g.add(at(cyl(.025, .025, 2 * X, M.alu), 0, PY, PZ, 0, 0, Math.PI / 2));
  for (const s of [-1, 1]) { g.add(at(cyl(.018, .018, .04, M.dark, 10), s * .15, .5, -.5, Math.PI / 2)); g.add(at(cyl(.018, .018, .04, M.dark, 10), s * .15, .5, .62, -Math.PI / 2)); } // Hazcams
  shadows(g);
  return { group: g, parts, wheels, susp, WR, geo: { X, zF, zM, zR, lift: .02 }, spirit: SP };
}

// ---------- suspensión rocker‑bogie genérica (balancín + bogie a cada lado) ----------
function rockerBogie(g, part, o) {
  const { WR, X, zF, zM, zR, PY, PZ, BY, BZ, r, wheelFn, info, m = M.alu } = o, wheels = [], susp = {};
  for (const s of [-1, 1]) {
    const rocker = new THREE.Group(); rocker.position.set(s * X, PY, PZ);
    const fr = V3(0, WR - PY, zF - PZ), bg = V3(0, BY - PY, BZ - PZ);
    rocker.add(rod(V3(0, 0, 0), fr, r, m)); rocker.add(rod(V3(0, 0, 0), bg, r, m)); rocker.add(at(cyl(r * 1.8, r * 1.8, r * 3, M.aluDark), 0, 0, 0, 0, 0, Math.PI / 2));
    const wf = wheelFn(); wf.position.copy(fr); rocker.add(wf); wheels.push({ obj: wf, side: s, z: zF });
    const bogie = new THREE.Group(); bogie.position.copy(bg); rocker.add(bogie);
    const bm = V3(0, WR - BY, zM - BZ), br = V3(0, WR - BY, zR - BZ);
    bogie.add(rod(V3(0, 0, 0), bm, r * .9, m)); bogie.add(rod(V3(0, 0, 0), br, r * .9, m));
    const wm = wheelFn(); wm.position.copy(bm); bogie.add(wm); wheels.push({ obj: wm, side: s, z: zM });
    const wr = wheelFn(); wr.position.copy(br); bogie.add(wr); wheels.push({ obj: wr, side: s, z: zR });
    susp[s < 0 ? 'L' : 'R'] = { rocker, bogie };
    part(s < 0 ? 'suspL' : 'suspR', `Suspensión y ruedas (${s < 0 ? 'izquierda' : 'derecha'})`, rocker, V3(s, -.1, 0), info);
  }
  g.add(at(cyl(r, r, 2 * X, m), 0, PY, PZ, 0, 0, Math.PI / 2));
  return { wheels, susp };
}
function plainWheel(r, w, n, m = M.alu) {
  const g = new THREE.Group(); const rim = cyl(r, r, w, m, 28); rim.rotation.z = Math.PI / 2; g.add(rim);
  const hub = cyl(r * .35, r * .35, w + .01, M.dark, 14); hub.rotation.z = Math.PI / 2; g.add(hub);
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const cl = box(w * 1.02, r * .07, r * .09, M.aluDark); cl.position.set(0, Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02); cl.rotation.x = -a; g.add(cl); }
  g.userData.r = r; return g;
}

// ---------- Sojourner (Mars Pathfinder, 1997): el primer rover en Marte, del tamaño de un horno microondas ----------
function buildSojourner() {
  const g = new THREE.Group(), parts = [];
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  const body = new THREE.Group();
  body.add(at(box(.3, .11, .42, M.gold, .01), 0, .19, 0));
  body.add(at(box(.31, .02, .43, M.white), 0, .25, 0));
  part('cuerpo', 'Caja electrónica caliente', body, V3(0, -.25, 0),
    'Dentro iba una computadora Intel 80C85 de 2 MHz con 64 KB de memoria: mil veces menos que una calculadora gráfica de hoy. También una batería que no se recargaba, de reserva. Está forrada de aerogel, un sólido tan liviano que casi es aire, para guardar el calor en noches de −100 °C.');
  const sol = new THREE.Group();
  sol.add(flatShape([[-.24, -.31], [.24, -.31], [.24, .31], [-.24, .31]], M_CELLS, .27, .012));
  sol.add(at(box(.5, .012, .012, M.alu), 0, .275, -.31)); sol.add(at(box(.5, .012, .012, M.alu), 0, .275, .31));
  part('solar', 'Panel solar', sol, V3(0, .4, 0), 'Un panel de 0,22 m² de celdas de arseniuro de galio: daba como máximo unos 15 vatios, lo que gasta una bombilla pequeña. Con eso hacía todo: andar, pensar, calentar y hablar. Por eso se movía a solo 1 cm por segundo.');
  const cams = new THREE.Group();
  for (const x of [-.06, .06]) { cams.add(at(cyl(.016, .016, .03, M.dark, 10), x, .2, -.225, Math.PI / 2)); cams.add(at(cyl(.01, .01, .006, M.lens, 10), x, .2, -.24, Math.PI / 2)); }
  cams.add(at(cyl(.014, .014, .025, M.dark, 10), .08, .2, .22, Math.PI / 2));
  for (const x of [-.12, .12]) cams.add(at(box(.02, .02, .03, M.red), x, .16, -.22));
  part('camaras', 'Cámaras y láseres', cams, V3(0, .1, -.4), 'Adelante, dos cámaras en blanco y negro que veían en 3D; atrás, una cámara a color. Junto a ellas, cinco láseres dibujaban rayas en el suelo: si una raya se doblaba, había una piedra o un pozo, y el rover lo esquivaba solo.');
  const apxs = new THREE.Group(); apxs.position.set(0, .17, .24);
  apxs.add(at(box(.03, .03, .1, M.alu), 0, 0, .05)); apxs.add(at(cyl(.035, .035, .05, M.gold, 14), 0, -.04, .11));
  part('apxs', 'Espectrómetro APXS', apxs, V3(0, -.1, .4), 'En la cola, en un brazo que bajaba hasta tocar la roca. Usaba un poquito de curio‑244 radiactivo para bombardear la piedra y medir de qué elementos estaba hecha. Analizó rocas con nombres de dibujos animados: Barnacle Bill, Yogi y Scooby‑Doo.');
  const ant = at(cyl(.004, .004, .28, M.dark, 6), -.1, .4, .14);
  part('antena', 'Antena de radio', ant, V3(-.2, .4, .2), 'No hablaba con la Tierra: le mandaba todo por radio al módulo Pathfinder, a menos de 12 m, con un módem de 9.600 baudios, como el de una computadora de los 90. El módulo lo reenviaba a la Tierra.');
  const { wheels, susp } = rockerBogie(g, part, { WR: .065, X: .21, zF: -.25, zM: .02, zR: .26, PY: .19, PZ: -.08, BY: .14, BZ: .14, r: .009, wheelFn: () => plainWheel(.065, .079, 14),
    info: 'Fue el estreno de la suspensión rocker‑bogie que luego usaron todos los rovers de la NASA. Seis ruedas de aluminio de 13 cm con tacos de acero, cada una con su motor. Podía subir piedras de 8 cm, más altas que la mitad de su rueda.' });
  // módulo Pathfinder con sus tres pétalos abiertos, las bolsas desinfladas y la cámara IMP
  const lander = new THREE.Group(); lander.position.set(-1.6, 0, .9); lander.rotation.y = .5;
  lander.add(at(cyl(.42, .5, .25, M.white, 3), 0, .2, 0));
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 6; const p = flatShape([[0, 0], [.85, -.5], [.85, .5]], M_CELLS, .06, .02); p.rotation.y = -a; p.position.set(Math.cos(a) * .3, 0, Math.sin(a) * .3); lander.add(p);
    const bag = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), Mt(0xd9d2c0, { roughness: .9 })); bag.scale.set(1.2, .35, .9); bag.position.set(Math.cos(a + .5) * .9, .08, Math.sin(a + .5) * .9); lander.add(bag); }
  lander.add(rod(V3(0, .3, 0), V3(0, .95, 0), .015, M.alu)); lander.add(at(box(.14, .08, .08, M.white, .01), 0, 1.0, 0));
  lander.add(rod(V3(.25, .3, .1), V3(.25, 1.1, .1), .006, M.alu));
  const ramp = at(box(.3, .01, .6, M.aluDark), .55, .05, -.6, .1, .8); lander.add(ramp);
  part('pathfinder', 'Módulo Mars Pathfinder', lander, V3(-.3, 0, .2), 'La base donde viajó Sojourner. Llegó el 4 de julio de 1997 envuelta en bolsas de aire, el primer aterrizaje rebotando en Marte; luego abrió sus tres pétalos con paneles solares. Su cámara en un mástil fotografió al rover y el paisaje; su veleta midió el clima. Se rebautizó Estación Memorial Carl Sagan.');
  shadows(g);
  return { group: g, parts, wheels, susp, WR: .065, geo: { X: .21, zF: -.25, zM: .02, zR: .26, lift: .01 } };
}

// ---------- Zhurong (Tianwen‑1, China, 2021): alas solares de mariposa y suspensión activa ----------
function buildZhurong() {
  const g = new THREE.Group(), parts = [];
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  const body = new THREE.Group();
  body.add(at(box(1.3, .42, 1.55, M.blanket, .03), 0, .78, 0));
  body.add(at(box(1.34, .04, 1.6, M.alu), 0, 1.0, 0));
  for (const z of [-.3, .3]) { body.add(at(cyl(.2, .2, .03, M.alu, 28), 0, 1.03, z)); body.add(at(cyl(.17, .17, .035, new THREE.MeshPhysicalMaterial({ color: 0x9fb5c8, roughness: .05, clearcoat: 1, transmission: 0, metalness: .2 }), 28), 0, 1.035, z)); }
  part('cuerpo', 'Cuerpo y ventanas de calor', body, V3(0, -.5, 0), 'Las dos ventanas redondas de arriba son un truco chino: debajo hay 10 recipientes con n‑undecano, una cera que se derrite de día con el Sol y, al volverse sólida de noche, suelta su calor. Así Zhurong se calentaba sin plutonio. Pesa 240 kg en total.');
  const wings = new THREE.Group();
  for (const s of [-1, 1]) for (const z of [-.4, .4]) { const w = new THREE.Group(); w.position.set(s * .67, 1.0, z); w.rotation.z = s * .5; const p = flatShape([[0, -.38], [s * .9, -.34], [s * .9, .34], [0, .38]], M_CELLS, 0, .02); w.add(p); w.add(at(box(.02, .03, .76, M.alu), s * .01, .01, 0)); wings.add(w); }
  part('solar', 'Cuatro alas solares de mariposa', wings, V3(0, .8, 0), 'Cuatro paneles que se abren como alas de mariposa y pueden girar e inclinarse para mirar al Sol. Si se llenaban de polvo, el rover las ladeaba y las sacudía para limpiarlas. En 2022 el polvo de una tormenta y el invierno lo dejaron dormido.');
  const mast = new THREE.Group(); mast.position.set(0, 1.02, -.62);
  mast.add(rod(V3(0, 0, 0), V3(0, .72, 0), .04, M.white));
  mast.add(at(box(.5, .16, .2, M.white, .02), 0, .8, 0));
  for (const x of [-.18, .18]) { mast.add(at(cyl(.035, .035, .05, M.dark, 12), x, .8, -.12, Math.PI / 2)); mast.add(at(cyl(.022, .022, .01, M.lens, 12), x, .8, -.145, Math.PI / 2)); }
  mast.add(at(cyl(.06, .06, .12, M.dark, 16), 0, .82, -.14, Math.PI / 2)); mast.add(at(cyl(.045, .045, .01, M.lens, 16), 0, .82, -.2, Math.PI / 2));
  part('mastil', 'Mástil: NaTeCam y MarSCoDe', mast, V3(0, .8, -.3), 'Como un cuello con cabeza. Las dos cámaras NaTeCam ven en 3D para manejar y hacer mapas del terreno. En el centro, MarSCoDe dispara un láser a rocas a varios metros y lee la luz de la chispa para saber de qué están hechas, como ChemCam de Curiosity.');
  const hga = new THREE.Group(); hga.position.set(.35, 1.02, .55);
  hga.add(rod(V3(0, 0, 0), V3(0, .25, 0), .03, M.alu)); hga.add(at(cyl(.26, .26, .03, M.alu, 28), 0, .3, 0, .5));
  part('antena', 'Antena', hga, V3(.5, .7, .4), 'Su plato apunta al orbitador Tianwen‑1, que pasa por encima y reenvía los datos a China. El rover y el orbitador llegaron juntos a Marte el 10 de febrero de 2021 y esperaron tres meses en órbita antes de bajar.');
  const radar = at(box(.9, .08, .3, M.dark), 0, .52, .6);
  part('radar', 'Radar RoPeR', radar, V3(0, -.7, .6), 'Un radar que mira bajo las ruedas, hasta unos 100 m de profundidad. Encontró capas inclinadas enterradas que parecen depósitos de una antigua playa: la orilla de un océano que habría cubierto el norte de Marte.');
  const met = new THREE.Group(); met.position.set(-.45, 1.02, .5);
  met.add(rod(V3(0, 0, 0), V3(0, .35, 0), .015, M.alu)); met.add(at(box(.08, .06, .06, M.white), 0, .38, 0)); met.add(at(box(.1, .06, .1, M.gold), .2, .03, -.2));
  part('clima', 'Clima, micrófono y magnetómetro', met, V3(-.6, .6, .3), 'La estación MCS mide viento, temperatura y presión, y tiene un micrófono para oír Marte. El magnetómetro RoMAG busca restos del campo magnético que Marte perdió hace miles de millones de años.');
  const { wheels, susp } = rockerBogie(g, part, { WR: .15, X: .78, zF: -.82, zM: 0, zR: .82, PY: .56, PZ: -.15, BY: .38, BZ: .4, r: .035, wheelFn: () => plainWheel(.15, .2, 18),
    info: 'Una suspensión activa: además de balancearse, cada lado puede levantar o bajar el cuerpo. Así Zhurong puede «gatear» como una oruga para salir si se hunde en arena, o agacharse para que la suspensión no se mueva al aterrizar. En el recorrido verás cómo sube el cuerpo de vez en cuando.' });
  shadows(g);
  return { group: g, parts, wheels, susp, WR: .15, geo: { X: .78, zF: -.82, zM: 0, zR: .82, lift: .02 }, crawl: true };
}

// ---------- módulos fijos (Phoenix 2008 e InSight 2018): el mismo diseño de Lockheed Martin, con un brazo que trabaja el suelo ----------
// brazo de dos tramos con muñeca; reach(p, wa) lo apunta con cinemática inversa (p: muñeca relativa a la base, wa: ángulo de la herramienta)
function roboArm(L1, L2, tool, r = .035) {
  const base = new THREE.Group(), yaw = new THREE.Group(), sh = new THREE.Group(), el = new THREE.Group(), wr = new THREE.Group();
  base.add(yaw); yaw.add(at(cyl(.08, .09, .1, M.aluDark, 16), 0, .05, 0)); yaw.add(sh); sh.position.y = .1;
  sh.add(at(cyl(.06, .06, .13, M.dark, 14), 0, 0, 0, 0, 0, Math.PI / 2));
  sh.add(rod(V3(0, 0, 0), V3(0, 0, -L1), r, M.alu)); sh.add(rod(V3(0, .035, -.08), V3(0, .03, -L1 + .08), .008, M.black)); el.position.z = -L1; sh.add(el);
  el.add(at(cyl(.05, .05, .11, M.dark, 14), 0, 0, 0, 0, 0, Math.PI / 2));
  el.add(rod(V3(0, 0, 0), V3(0, 0, -L2), r * .85, M.alu)); el.add(rod(V3(0, -.03, -.08), V3(0, -.025, -L2 + .08), .007, M.black)); wr.position.z = -L2; el.add(wr);
  wr.add(at(cyl(.04, .04, .09, M.dark, 12), 0, 0, 0, 0, 0, Math.PI / 2)); wr.add(tool);
  function reach(p, wa = -Math.PI / 2) {
    const x = p.x, y = p.y - .1, z = p.z; yaw.rotation.y = Math.atan2(-x, -z);
    const d = Math.hypot(x, z), D = Math.min(L1 + L2 - 1e-3, Math.max(Math.abs(L1 - L2) + 1e-3, Math.hypot(d, y)));
    const g = Math.acos(THREE.MathUtils.clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    const t1 = Math.atan2(y, d) + Math.atan2(L2 * Math.sin(g), L1 + L2 * Math.cos(g));
    sh.rotation.x = t1; el.rotation.x = -g; wr.rotation.x = wa - (t1 - g);
  }
  return { base, reach, el, wr };
}
// panel solar UltraFlex: un decágono que se abre como un abanico
function ultraflex(R) {
  const g = new THREE.Group(), pts = [];
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; pts.push([Math.cos(a) * R, Math.sin(a) * R]); }
  g.add(flatShape(pts, M_CELLS, 0, .018));
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.add(rod(V3(0, .02, 0), V3(Math.cos(a) * R, .02, Math.sin(a) * R), .007, M.white)); }
  const rim = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI * 2; rim.push(V3(Math.cos(a) * R, .02, Math.sin(a) * R)); }
  for (let k = 0; k < 10; k++) g.add(rod(rim[k], rim[k + 1], .006, M.aluDark));
  g.add(at(cyl(.07, .07, .05, M.alu, 12), 0, .02, 0)); return g;
}
// cubierta, propulsores, patas y paneles comunes a los dos; devuelve gy(x,z): altura del suelo en coordenadas del módulo
function landerBase(part, hf, o) {
  const h0 = hf(0, 0), gy = (x, z) => hf(x, z) - h0;
  const deck = new THREE.Group(), skin = Mt(o.col, { metalness: .35, roughness: .45 });
  deck.add(at(cyl(.78, .78, .28, skin, 10), 0, 1.0, 0));
  deck.add(at(cyl(.8, .8, .03, M.alu, 10), 0, 1.15, 0));
  deck.add(at(cyl(.72, .76, .06, M.gold, 10), 0, .84, 0));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; for (let j = -1; j <= 1; j++) { const b = a + j * .13; deck.add(at(cyl(.03, .05, .11, M.dark, 10), Math.cos(b) * .6, .76, Math.sin(b) * .6)); } }
  deck.add(at(box(.16, .1, .1, M.dark), 0, .9, -.74)); deck.add(at(cyl(.03, .03, .02, M.lens, 10), 0, .9, -.8, Math.PI / 2));
  part('cubierta', 'Cubierta y propulsores', deck, V3(0, -.35, 0), o.deckInfo);
  const legs = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + i / 3 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), fx = c * 1.12, fz = s * 1.12, f = V3(fx, gy(fx, fz) + .1, fz);
    legs.add(rod(V3(c * .62, .88, s * .62), f, .045, M.alu));
    for (const e of [-.4, .4]) legs.add(rod(V3(Math.cos(a + e) * .74, .95, Math.sin(a + e) * .74), f.clone().add(V3(0, .06, 0)), .02, M.aluDark));
    legs.add(at(cyl(.14, .17, .06, M.alu, 16), fx, f.y - .06, fz));
  }
  part('patas', 'Patas', legs, V3(0, -.3, 0), 'Tres patas con amortiguadores de aluminio en forma de panal, que se aplastan una sola vez al tocar el suelo. Los platos de las patas tienen sensores: apenas uno toca el suelo, se apagan los 12 propulsores para no rebotar.');
  const sol = new THREE.Group();
  for (const s of [-1, 1]) { const p = ultraflex(o.R); p.position.set(s * (.8 + o.R), 1.16, 0); p.rotation.z = -s * .04; sol.add(p); sol.add(rod(V3(s * .78, 1.13, 0), V3(s * .95, 1.17, 0), .035, M.alu)); }
  part('solar', 'Paneles solares UltraFlex', sol, V3(0, .45, 0), o.solarInfo);
  return gy;
}
// interpolación suave por fotogramas clave [t, x, y, z, extra]
function track(keys, t) {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], u = THREE.MathUtils.clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1), s = u * u * (3 - 2 * u);
  return { p: V3(a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s, a[3] + (b[3] - a[3]) * s), x: (a[4] ?? 0) + ((b[4] ?? 0) - (a[4] ?? 0)) * s, i };
}
const sm = (a, b, t) => { const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// cable con algo de comba entre dos puntos (las amarras de SEIS y del topo)
function tether(col) { const n = 16, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col })); l.frustumCulled = false;
  l.userData.set = (a, b, sag) => { const p = geo.attributes.position; for (let i = 0; i < n; i++) { const u = i / (n - 1); p.setXYZ(i, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * sag, a.z + (b.z - a.z) * u); } p.needsUpdate = true; }; return l; }

// ---------- Phoenix (2008): el módulo polar que cavó hasta el hielo ----------
function buildPhoenix(hf) {
  const g = new THREE.Group(), parts = [];
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  const gy = landerBase(part, hf, { col: 0xd8ccae, R: 1.0,
    deckInfo: 'La cubierta de 1,5 m guarda la computadora, las baterías y la radio que habla con los orbitadores. Debajo, 12 propulsores de hidracina que se encienden en pulsos lo frenaron en los últimos metros. Phoenix se armó con piezas del módulo Mars Surveyor 2001, que se canceló.',
    solarInfo: 'Dos paneles de 2 m que se abren como abanicos de diez varillas. A 68° de latitud norte, en verano el Sol no se pone: da vueltas alrededor del cielo sin esconderse. Cuando llegó el invierno, la luz se acabó y el hielo de CO₂ que cayó encima los rompió.' });
  // cámara estéreo SSI en su mástil
  const ssi = new THREE.Group(); ssi.position.set(-.35, 1.16, -.3);
  ssi.add(rod(V3(0, 0, 0), V3(0, .82, 0), .03, M.alu)); ssi.add(at(box(.22, .12, .13, M.white, .01), 0, .9, 0));
  for (const x of [-.06, .06]) { ssi.add(at(cyl(.03, .03, .04, M.dark, 12), x, .91, -.08, Math.PI / 2)); ssi.add(at(cyl(.02, .02, .01, M.lens, 12), x, .91, -.1, Math.PI / 2)); }
  part('ssi', 'Cámara estéreo SSI', ssi, V3(-.25, .5, -.1), 'Dos ojos a unos 2 m del suelo, como los de una persona de pie, con 12 filtros de color. Tomaban fotos en 3D para que en la Tierra supieran dónde mandar el brazo, y fotos del cielo para medir el polvo y las nubes.');
  // estación del tiempo canadiense: mástil con la veleta y el lidar
  const met = new THREE.Group(); met.position.set(.5, 1.16, .35);
  met.add(rod(V3(0, 0, 0), V3(0, 1.0, 0), .015, M.alu));
  for (const y of [.25, .5, 1.0]) met.add(at(box(.1, .01, .01, M.aluDark), .05, y, 0));
  met.add(rod(V3(0, 1.0, 0), V3(0, .9, 0), .003, M.dark)); met.add(at(cyl(.012, .012, .03, M.gold, 8), 0, .89, 0));
  const lid = at(box(.16, .12, .14, M.white, .01), .1, .06, .25); met.add(lid); met.add(at(cyl(.04, .04, .02, M.lens, 14), .1, .13, .25));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 12, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0x40ff70, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); beam.position.set(.1, 6.14, .25); met.add(beam);
  part('met', 'Estación del tiempo y lidar', met, V3(.4, .4, .3), 'Hecha en Canadá. Arriba del mástil cuelga la «veleta» (telltale): un tubito que el viento empuja y la cámara fotografía para medir su fuerza. El lidar dispara pulsos de láser verde hacia el cielo y mide la luz que rebota: así vio nieve cayendo de las nubes, que se evaporaba antes de llegar al suelo.');
  // TEGA: 8 hornitos en fila con sus puertas
  const tega = new THREE.Group(); tega.position.set(.28, 1.17, -.2);
  tega.add(at(box(.6, .12, .2, M.white, .01), 0, .06, 0)); const doors = [];
  for (let k = 0; k < 8; k++) { const d = new THREE.Group(); d.position.set(-.26 + k * .075, .125, -.07); d.add(at(box(.055, .008, .09, M.alu), 0, 0, .045)); d.add(at(box(.04, .01, .04, M.aluDark), 0, .002, .045)); tega.add(d); doors.push(d); }
  part('tega', 'Hornos TEGA', tega, V3(.3, .3, .1), 'Ocho hornitos, cada uno se usa una sola vez. El brazo echa un poco de tierra por la rejilla, el horno la calienta hasta 1.000 °C y un espectrómetro «huele» los gases que salen. En el horno 0 salió vapor de agua al calentar la muestra: la prueba de que lo blanco era hielo.');
  // MECA: laboratorio de química húmeda y microscopios
  const meca = new THREE.Group(); meca.position.set(-.3, 1.17, .3);
  meca.add(at(box(.34, .14, .26, M.white, .01), 0, .07, 0));
  for (let k = 0; k < 4; k++) meca.add(at(cyl(.035, .035, .04, M.aluDark, 12), -.12 + k * .08, .16, -.04));
  meca.add(at(box(.1, .06, .08, M.gold), .1, .17, .08));
  part('meca', 'Laboratorio MECA', meca, V3(-.3, .35, .2), 'Cuatro vasitos donde la tierra se mezclaba con agua traída desde la Tierra, para medir si era ácida o salada. Encontró percloratos: sales que en la Tierra se usan en fuegos artificiales y que podrían servir para fabricar oxígeno. También tenía un microscopio de fuerza atómica, que tocaba los granos con una punta finísima.');
  // brazo robótico de 2,35 m con la pala, la raspa y la cámara RAC
  const tool = new THREE.Group();
  tool.add(rod(V3(0, 0, 0), V3(0, 0, -.12), .025, M.alu));
  tool.add(at(box(.1, .012, .16, M.alu), 0, 0, -.2)); for (const x of [-.05, .05]) tool.add(at(box(.01, .06, .16, M.alu), x, .03, -.2)); tool.add(at(box(.1, .06, .012, M.alu), 0, .03, -.125));
  tool.add(at(box(.1, .006, .02, M.aluDark), 0, .003, -.285));
  tool.add(at(cyl(.008, .008, .08, M.dark, 8), 0, -.025, -.17, Math.PI / 2));
  tool.add(at(box(.05, .04, .05, M.dark), .07, .0, -.05)); tool.add(at(cyl(.014, .014, .01, M.lens, 10), .07, -.025, -.05));
  const arm = roboArm(.95, 1.15, tool); arm.base.position.set(.2, 1.16, -.62);
  part('brazo', 'Brazo robótico y pala', arm.base, V3(0, .3, -.6), 'Un brazo de 2,35 m con codo y muñeca. En la punta lleva una pala con filo para cavar y, detrás, una raspa que gira a toda velocidad para romper el hielo duro como el cemento. Encima, la cámara RAC fotografiaba lo que había en la pala. Cavó más de diez zanjas.');
  // la zanja, el hielo y los terrones que se evaporan
  const TX = .32, TZ0 = -2.25, TZ1 = -1.62;
  const dirt = Mt(0x5a301e, { roughness: 1 }), trench = at(box(.26, .04, 1, dirt), TX, gy(TX, -1.95) - .015, 0); g.add(trench);
  const iceM = Mt(0xdde6ea, { roughness: .4, transparent: true, opacity: 0 }), ice = at(box(.18, .01, 1, iceM), TX, gy(TX, -1.95) + .008, 0); g.add(ice);
  const spoil = new THREE.Group(); for (let k = 0; k < 5; k++) spoil.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(.05 + k * .008, 0), dirt), TX + (k % 2 ? .05 : -.05), gy(TX, TZ1 + .1) + .01, TZ1 + .06 + k * .04)); g.add(spoil);
  const chunks = []; for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(.022 + k * .004, 0), Mt(0xf5f8fa, { roughness: .3 })); c.position.set(TX - .1 + k * .045, gy(TX, -2.1) + .02, -2.12 + (k % 2) * .05); g.add(c); chunks.push(c); }
  g.userData.zanja = [trench, ice, spoil, ...chunks];
  // granitos que caen de la pala al horno y la nieve del cielo
  const NP = 40, pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
  const grains = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x8a5a3c, size: .025 })); grains.frustumCulled = false; g.add(grains);
  const NS = 260, sGeo = new THREE.BufferGeometry(), sP = new Float32Array(NS * 3), seed = []; for (let i = 0; i < NS; i++) seed.push([(Math.random() - .5) * 9, Math.random(), (Math.random() - .5) * 9]); sGeo.setAttribute('position', new THREE.BufferAttribute(sP, 3));
  const snow = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .12, transparent: true, opacity: 0, depthWrite: false })); snow.frustumCulled = false; g.add(snow); g.userData.laser = [beam, snow];
  const DOOR = 4, dp = V3(.28 - .26 + DOOR * .075, 1.3, -.2 - .07 + .045), B = arm.base.position, S = [.32, 1.5, -.3];
  const tz = z => gy(TX, z) + .3, keys = [[0, ...S], [3.5, TX, tz(TZ0) + .25, TZ0], [5.5, TX, tz(TZ0), TZ0], [10.5, TX, tz(TZ1), TZ1], [12, TX, .75, TZ1 + .05], [15, dp.x, dp.y + .32, dp.z - .05], [16, dp.x, dp.y + .32, dp.z - .05, -.75], [19, dp.x, dp.y + .32, dp.z - .05, -.75], [20, dp.x, dp.y + .4, dp.z - .05], [22.5, ...S], [36, ...S]];
  const T = 36, tmp = V3();
  function act(time, env) {
    const t = time % T, k = track(keys, t); arm.reach(tmp.copy(k.p).sub(B), -Math.PI / 2 + k.x);
    const dug = sm(5.5, 10.5, t), len = Math.max(.001, dug * (TZ1 - TZ0));
    trench.scale.z = len; trench.position.z = TZ0 + len / 2; trench.visible = ice.visible = dug > .01; ice.scale.z = len * .85; ice.position.z = TZ0 + len / 2; iceM.opacity = sm(8, 10, t);
    spoil.visible = t > 9; spoil.scale.setScalar(sm(9, 11, t) + 1e-3);
    const sub = 1 - sm(29, 35, t); chunks.forEach((c, i) => { c.visible = t > 10; c.scale.setScalar(Math.max(1e-3, sub * (1 - i * .08))); });
    doors[DOOR].rotation.x = -1.2 * sm(13, 14.5, t) * (1 - sm(20, 21, t));
    const pp = pGeo.attributes.position, pour = t > 16 && t < 19.5; grains.visible = pour;
    if (pour) for (let i = 0; i < NP; i++) { const f = ((t * 1.6 + i / NP) % 1); pp.setXYZ(i, dp.x + (Math.sin(i * 7.3) * .03), dp.y + .05 + (1 - f) * .14, dp.z + Math.cos(i * 3.1) * .03); } pp.needsUpdate = true;
    const lidarOn = sm(21, 23, t) * (1 - sm(34.5, 35.8, t)); beam.material.opacity = lidarOn * (.35 + .25 * Math.sin(time * 40));
    snow.material.opacity = lidarOn * .85;
    for (let i = 0; i < NS; i++) { const s = seed[i], f = (s[1] + time * .07) % 1; sP[i * 3] = s[0] + Math.sin(time * .3 + i) * .2; sP[i * 3 + 1] = 9 - f * 4.5; sP[i * 3 + 2] = s[2]; } sGeo.attributes.position.needsUpdate = true;
    if (env && env.sun) { const az = time / T * Math.PI * 2, el = (25 + 21 * Math.cos(az)) * Math.PI / 180; env.sun.position.set(Math.cos(az) * Math.cos(el) * 12, Math.sin(el) * 12, Math.sin(az) * Math.cos(el) * 12); }
    const step = t < 4 ? 0 : t < 8.5 ? 1 : t < 12 ? 2 : t < 21 ? 3 : t < 29 ? 4 : 5, sol = Math.floor(18 + 6 * sm(26, 35.5, t));
    return { step, kv: [['Sol', String(sol)], ['Sol a medianoche', 'sí: a 68° N en verano no se pone'], ['Zanja', `${(len * 100 / 1).toFixed(0)} cm de largo · unos 5 cm de hondo`], ['Terrones de hielo', sub > .99 ? 'recién destapados' : sub > .02 ? 'evaporándose…' : 'desaparecieron (sol 24)']] };
  }
  function reset() { act(0); }
  shadows(g); [beam, snow, grains].forEach(o => { o.castShadow = false; o.receiveShadow = false; }); reset();
  return { group: g, parts, act, reset };
}

// ---------- InSight (2018): el sismógrafo que escuchó el interior de Marte ----------
function buildInSight(hf) {
  const g = new THREE.Group(), parts = [];
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  const gy = landerBase(part, hf, { col: 0xd9c49a, R: 1.1,
    deckInfo: 'La misma cubierta que Phoenix, mejorada. Lleva la computadora, la radio y, debajo, la cámara ICC de ojo de pez que miraba el suelo de enfrente. Encima va un pequeño espejo LaRRI de Italia, para que futuras naves lo encuentren con láser desde la órbita.',
    solarInfo: 'Dos abanicos de 2,2 m: juntos daban hasta 4,6 kW·h en un día soleado, suficiente para una licuadora durante horas. El polvo los fue tapando: al final daban 20 veces menos. Los operadores probaron a soltar arena con el brazo para que el viento se llevara el polvo, y funcionó un poco.' });
  const H = 1.16;
  // SEIS: el sismógrafo francés
  const seis = new THREE.Group(); seis.position.set(-.38, H, -.25);
  seis.add(at(cyl(.17, .19, .13, M.gold, 6), 0, .1, 0)); seis.add(at(new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.white), 0, .165, 0));
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; seis.add(rod(V3(Math.cos(a) * .14, .06, Math.sin(a) * .14), V3(Math.cos(a) * .2, 0, Math.sin(a) * .2), .012, M.aluDark)); }
  seis.add(at(cyl(.025, .025, .04, M.aluDark, 10), 0, .32, 0)); seis.add(rod(V3(0, .3, 0), V3(0, .22, 0), .01, M.alu));
  part('seis', 'Sismógrafo SEIS', seis, V3(-.3, .5, -.3), 'Hecho en Francia. Por dentro tiene péndulos tan sensibles que notan un movimiento del suelo más chico que el ancho de un átomo de hidrógeno. Va dentro de una esfera al vacío y con tres patas que se nivelan solas. El brazo lo bajó al suelo el 19 de diciembre de 2018: fue la primera vez que un robot puso un instrumento en el suelo de otro planeta.');
  // WTS: el escudo contra el viento y el frío
  const wts = new THREE.Group(); wts.position.set(.32, H, .3);
  wts.add(at(new THREE.Mesh(new THREE.SphereGeometry(.36, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), Mt(0xe8e3d6, { metalness: .65, roughness: .28 })), 0, .03, 0));
  wts.add(at(cyl(.43, .45, .04, Mt(0x9a8a62, { metalness: .6, roughness: .5 }), 28), 0, .02, 0));
  wts.add(at(cyl(.03, .03, .05, M.aluDark, 10), 0, .41, 0));
  part('wts', 'Escudo WTS', wts, V3(.3, .6, .3), 'Una cúpula que tapa al sismógrafo, con una falda de malla metálica que se acomoda a las piedras del suelo. Sin ella, el viento y los cambios de temperatura (de −100 °C a 0 °C cada día) harían «temblar» al sensor más que los sismos de verdad. Se colocó el 2 de febrero de 2019.');
  // HP³: el topo alemán y su estructura
  const hp3 = new THREE.Group(); hp3.position.set(.42, H, -.38);
  hp3.add(at(box(.28, .3, .22, Mt(0x9a9ca0, { metalness: .55, roughness: .4 }), .01), 0, .18, 0));
  for (const [x, z] of [[-.13, -.1], [.13, -.1], [-.13, .1], [.13, .1]]) hp3.add(rod(V3(x, .05, z), V3(x * 1.3, 0, z * 1.3), .01, M.aluDark));
  hp3.add(at(cyl(.02, .02, .04, M.aluDark, 10), 0, .35, 0)); hp3.add(at(box(.12, .1, .06, M.gold), .1, .12, .13));
  const mole = at(cyl(.014, .014, .4, M.alu, 10), 0, .2, 0); hp3.add(mole);
  part('hp3', 'Topo HP³', hp3, V3(.35, .45, -.35), 'Hecho en Alemania. Dentro de la caja hay un «topo»: un clavo de 40 cm con un martillo interior que golpea y lo hunde solo, arrastrando un cable con sensores de temperatura. Debía llegar a 5 m para medir el calor que sale del interior de Marte. El suelo resultó duro y pegajoso, como tierra apelmazada, y el topo rebotaba sin agarre: tras casi dos años de intentos, con ayuda de la pala del brazo, solo quedó enterrado justo bajo la superficie.');
  // RISE y TWINS
  const rise = new THREE.Group();
  for (const [x, z, r] of [[-.5, .3, .4], [-.22, .55, -.4]]) { const h = at(cyl(.05, .1, .14, M.white, 4), x, H + .1, z, -.5, r); rise.add(h); rise.add(at(box(.08, .06, .08, M.gold), x, H + .03, z)); }
  part('rise', 'Antenas RISE', rise, V3(-.3, .4, .35), 'Dos antenas en forma de bocina que mandaban una señal de radio a la Tierra. Midiendo sus cambios de frecuencia, se calcula cómo se bambolea el eje de Marte al girar, como un trompo, y de eso cuánto pesa y mide su núcleo.');
  const twins = new THREE.Group();
  for (const s of [-1, 1]) { twins.add(rod(V3(s * .5, H + .02, -.5), V3(s * .78, H + .12, -.58), .012, M.alu)); twins.add(at(box(.08, .05, .05, M.white), s * .8, H + .13, -.59)); }
  twins.add(at(cyl(.02, .02, .05, M.dark, 8), 0, H + .04, .62));
  part('clima', 'Estación del tiempo APSS', twins, V3(0, .4, -.45), 'Dos brazos de viento TWINS, que miran a lados opuestos para medir de dónde sopla, y un barómetro con una toma de aire. Los sismólogos necesitan saber el viento para distinguir un sismo de una ráfaga. De paso, dio el pronóstico del tiempo diario en Marte durante años.');
  // brazo IDA de 2,4 m con la garra de cinco dedos y la cámara IDC
  const tool = new THREE.Group(); tool.add(rod(V3(0, 0, 0), V3(0, 0, -.1), .022, M.alu)); tool.add(at(cyl(.045, .045, .03, M.aluDark, 14), 0, 0, -.1, Math.PI / 2)); const fingers = [];
  for (let k = 0; k < 5; k++) { const o = new THREE.Group(); o.position.z = -.1; o.rotation.z = k / 5 * Math.PI * 2; const f = new THREE.Group(); f.position.x = .035; f.add(rod(V3(0, 0, 0), V3(0, 0, -.12), .007, M.dark)); f.add(at(box(.016, .016, .02, M.aluDark), 0, 0, -.12)); o.add(f); tool.add(o); fingers.push(f); }
  tool.add(at(box(.05, .05, .07, M.dark), 0, .065, -.02)); tool.add(at(box(.03, .03, .03, M.gold), 0, .065, .04));
  const arm = roboArm(1.0, 1.2, tool); arm.base.position.set(0, H, -.66);
  arm.el.add(at(box(.07, .06, .09, M.white), 0, .06, -.45)); arm.el.add(at(cyl(.02, .02, .01, M.lens, 10), 0, .06, -.5, Math.PI / 2));
  part('brazo', 'Brazo IDA y garra', arm.base, V3(0, .35, -.6), 'Un brazo de 2,4 m que primero fotografió el suelo con su cámara IDC para elegir el mejor lugar, y después levantó cada instrumento con una garra de cinco dedos, como una máquina de peluches, pero sin fallar ninguno. Todo se ensayó antes en una copia del módulo en JPL.');
  // amarras
  const t1 = tether(0x2a2a2a), t2 = tether(0x6b5a3a); g.add(t1, t2);
  const off = o => o.userData.hk + .22; seis.userData.hk = .34; wts.userData.hk = .44; hp3.userData.hk = .37;
  const SG = V3(-.55, gy(-.55, -1.95), -1.95), HG = V3(.78, gy(.78, -1.75), -1.75), WG = SG.clone();
  const homes = { seis: seis.position.clone(), wts: wts.position.clone(), hp3: hp3.position.clone() };
  const above = (P, o, up = 0) => [P.x, P.y + off(o) + up, P.z], S = [0, 1.55, -.32];
  const keys = [[0, ...S], [3, ...above(homes.seis, seis, .25)], [4.5, ...above(homes.seis, seis)], [5.5, ...above(homes.seis, seis)], [7, ...above(homes.seis, seis, .35)], [9.5, ...above(SG, seis, .3)], [11, ...above(SG, seis)], [12, ...above(SG, seis)], [13, ...above(SG, seis, .3)],
    [15.5, ...above(homes.wts, wts, .2)], [16.5, ...above(homes.wts, wts)], [17.5, ...above(homes.wts, wts)], [19, ...above(homes.wts, wts, .35)], [21.5, ...above(WG, wts, .3)], [23, ...above(WG, wts)], [24, ...above(WG, wts)], [25, ...above(WG, wts, .3)],
    [27, ...above(homes.hp3, hp3, .25)], [28.5, ...above(homes.hp3, hp3)], [29.5, ...above(homes.hp3, hp3)], [31, ...above(homes.hp3, hp3, .35)], [33, ...above(HG, hp3, .3)], [34.5, ...above(HG, hp3)], [35.5, ...above(HG, hp3)], [36.5, ...above(HG, hp3, .3)], [39, ...S], [52, ...S]];
  const plan = [[seis, 5, 11.5, SG], [wts, 17, 23.5, WG], [hp3, 29, 35, HG]];
  const T = 52, tmp = V3(), B = arm.base.position, deckP = V3(-.5, 1.0, -.6), deckH = V3(.55, 1.0, -.62);
  const seismo = new Float32Array(420); let sIdx = 0, lastT = 0, strokes = 0;
  function act(time, env) {
    const t = time % T, k = track(keys, t); arm.reach(tmp.copy(k.p).sub(B));
    let grip = 0;
    for (const [o, a, b, G] of plan) { const P = t < a ? homes[o === seis ? 'seis' : o === wts ? 'wts' : 'hp3'] : t < b ? V3(k.p.x, k.p.y - off(o), k.p.z) : G; o.position.copy(P); grip = Math.max(grip, sm(a - .8, a, t) * (1 - sm(b, b + .6, t))); }
    for (const f of fingers) f.rotation.y = .45 - grip * .32;
    // topo: martillazos a partir del segundo 39
    const ham = t > 39.5 && t < 47.5, ph = (t * 1.8) % 1, hit = ham && ph < .12; mole.position.y = .2 - sm(39.5, 46, t) * .37 + (hit ? .006 : 0); hp3.position.y += hit ? .004 : 0;
    // amarras: del sismógrafo y del topo hasta la cubierta
    t1.visible = t > 5; t1.userData.set(V3(seis.position.x, seis.position.y + .08, seis.position.z), deckP, t < 11.5 ? .05 : .12);
    t2.visible = t > 29; t2.userData.set(V3(hp3.position.x + .1, hp3.position.y + .12, hp3.position.z), deckH, t < 35 ? .04 : .1);
    // sismograma: ruido, golpes del topo y el martemoto S1222a
    const dt = t < lastT ? .016 : Math.min(.05, t - lastT); lastT = t; const nS = Math.max(1, Math.round(dt * 120));
    for (let i = 0; i < nS; i++) { const tt = t - dt + dt * (i + 1) / nS; let v = (Math.random() - .5) * .06 * (t < 11.5 ? 3 : t < 23.5 ? 1.8 : 1);
      if (ham && ((tt * 1.8) % 1) < .06) v += (Math.random() - .3) * .5;
      if (tt > 46.5) { const P = sm(46.5, 46.8, tt) * Math.exp(-(tt - 46.6) * 1.2) * .35, Sw = sm(48.3, 48.6, tt) * Math.exp(-(tt - 48.5) * .55); v += (Math.random() - .5) * 2 * (P + Sw) * Math.sin(tt * 37); }
      seismo[sIdx++ % seismo.length] = v; }
    strokes = ham ? Math.floor((t - 39.5) * 1.8) : t >= 47.5 ? 14 : 0;
    const step = t < 11.5 ? (t < 5.5 ? 0 : 1) : t < 25 ? 2 : t < 39 ? 3 : t < 46.5 ? 4 : 5;
    const depth = Math.round(sm(39.5, 46, t) * 37);
    return { step, kv: [['Sismógrafo', t < 11.5 ? 'en la cubierta' : t < 23.5 ? 'en el suelo, sin tapar' : 'en el suelo, tapado'], ['Punta del topo', t < 39.5 ? 'sin empezar' : `${depth} cm bajo la caja${t > 46 ? ' · atascado' : ''}`], ['Golpes del topo', `${strokes} (en la realidad, miles)`], ['Martemoto', t < 46.5 ? '—' : 'S1222a · magnitud 4,7']] };
  }
  function reset() { act(0); }
  shadows(g); reset();
  return { group: g, parts, act, reset, seismo: () => ({ a: seismo, i: sIdx }) };
}

// ---------- Viking 1 y 2 (1976): los primeros en trabajar en el suelo de Marte ----------
// base hexagonal de lados alternos 1,09 m y 0,56 m, tres patas (triángulo de 2,21 m), dos generadores nucleares SNAP-19,
// dos cámaras de barrido, brazo de cinta extensible (como un metro de carpintero) y los laboratorios de biología y GCMS
function buildViking(hf, n) {
  const g = new THREE.Group(), parts = [], two = n === 2;
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  const h0 = hf(0, 0), gy = (x, z) => hf(x, z) - h0, skin = Mt(0xd9d6cc, { metalness: .3, roughness: .5 });
  // base hexagonal (un lado largo mira al frente, −z)
  const hex = []; { let x = 0, z = 0, a = 0; for (const L of [1.09, .56, 1.09, .56, 1.09, .56]) { hex.push([x, z]); x += Math.cos(a) * L; z += Math.sin(a) * L; a += Math.PI / 3; }
    const cx = hex.reduce((s, p) => s + p[0], 0) / 6, cz = hex.reduce((s, p) => s + p[1], 0) / 6; hex.forEach(p => { p[0] -= cx; p[1] -= cz; });
    const r = Math.atan2(hex[0][1] + hex[1][1], hex[0][0] + hex[1][0]), rot = -Math.PI / 2 - r; hex.forEach(p => { const x2 = p[0] * Math.cos(rot) - p[1] * Math.sin(rot), z2 = p[0] * Math.sin(rot) + p[1] * Math.cos(rot); p[0] = x2; p[1] = -z2; }); }
  const body = new THREE.Group(); body.add(flatShape(hex, skin, .3, .22)); body.add(flatShape(hex.map(p => [p[0] * 1.01, p[1] * 1.01]), M.alu, .52, .02));
  body.add(flatShape(hex.map(p => [p[0] * .95, p[1] * .95]), M.gold, .27, .03));
  // tres motores de descenso de 18 toberas cada uno (para no remover ni calentar el suelo) y las toberas de desorbitado
  for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k / 3 * Math.PI * 2 + Math.PI / 3, x = Math.cos(a) * .48, z = Math.sin(a) * .48;
    body.add(at(cyl(.09, .12, .14, M.dark, 14), x, .22, z)); const face = at(cyl(.13, .13, .02, M.aluDark, 18), x, .15, z); body.add(face);
    for (let j = 0; j < 18; j++) { const b = j / 18 * Math.PI * 2, rr = j % 2 ? .1 : .06; body.add(at(cyl(.008, .012, .02, M.black, 6), x + Math.cos(b) * rr, .13, z + Math.sin(b) * rr)); } }
  part('cuerpo', 'Cuerpo y motores', body, V3(0, -.3, 0), 'Una caja de aluminio de seis lados, de 1,5 m, con la computadora, la radio, las baterías y los laboratorios bien abrigados por dentro. Debajo, tres motores de hidracina con 18 toberas pequeñas cada uno: repartían el chorro para no calentar ni ensuciar el suelo que luego iban a analizar.');
  // patas: en los tres lados cortos, con platos a 2,21 m entre sí
  const legs = new THREE.Group(), feet = [];
  for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k / 3 * Math.PI * 2 + Math.PI / 3, c = Math.cos(a), s = Math.sin(a), fx = c * 1.276, fz = s * 1.276, f = V3(fx, gy(fx, fz) + .08, fz); feet.push(f);
    legs.add(rod(V3(c * .62, .42, s * .62), f, .05, M.alu)); for (const e of [-.5, .5]) legs.add(rod(V3(Math.cos(a + e) * .58, .3, Math.sin(a + e) * .58), f.clone().add(V3(0, .05, 0)), .022, M.aluDark));
    legs.add(at(cyl(.15, .15, .05, M.alu, 18), fx, f.y - .05, fz)); }
  part('patas', 'Patas', legs, V3(0, -.25, 0), 'Tres patas con amortiguadores de aluminio en panal. La primera foto tomada en el suelo de Marte fue justamente de la pata número 3 del Viking 1, minutos después de aterrizar: querían ver si se había hundido en el suelo.' + (two ? ' El Viking 2 quedó inclinado 8°, con una pata sobre una roca.' : ''));
  // dos generadores SNAP‑19 de plutonio bajo sus cubiertas contra el viento
  const rtg = new THREE.Group();
  for (const [x, z] of [[-.42, .38], [.42, .38]]) { rtg.add(at(box(.5, .34, .42, Mt(0xeeeae0, { roughness: .7 })), x, .71, z)); rtg.add(at(cyl(.12, .12, .3, M.dark, 12), x, .72, z, Math.PI / 2)); for (let j = 0; j < 6; j++) rtg.add(at(box(.012, .3, .36, M.aluDark), x - .2 + j * .08, .71, z)); }
  part('rtg', 'Generadores nucleares', rtg, V3(0, .45, .35), 'Dos generadores SNAP‑19: el calor del plutonio se convierte en unos 35 W de electricidad cada uno, de día y de noche, sin depender del Sol ni del polvo. Por eso funcionaron años. Las cubiertas los protegen del viento y llevan el calor sobrante al interior.');
  // cámaras de barrido: cilindros que giran y arman la foto línea por línea
  const camG = new THREE.Group(), heads = [];
  for (const x of [-.4, .4]) { camG.add(rod(V3(x, .52, -.2), V3(x, 1.12, -.2), .045, M.alu)); const hd = new THREE.Group(); hd.position.set(x, 1.22, -.2);
    hd.add(at(cyl(.1, .1, .3, Mt(0x8e9096, { metalness: .6, roughness: .35 }), 18), 0, 0, 0)); hd.add(at(cyl(.11, .11, .04, M.dark, 18), 0, .17, 0)); hd.add(at(box(.03, .14, .03, M.black), 0, .02, -.1)); hd.add(at(cyl(.03, .035, .05, M.dark, 10), 0, -.04, -.09, Math.PI / 2)); camG.add(hd); heads.push(hd); }
  part('camaras', 'Cámaras de barrido', camG, V3(0, .45, -.3), 'Dos cámaras «de fax», separadas 0,8 m para ver en 3D. No sacaban la foto de golpe: un espejo giraba y tomaba una línea vertical a la vez, mientras la cámara rotaba poco a poco. Una panorámica tardaba muchos minutos y llegaba a la Tierra línea por línea.');
  // antena parabólica de alta ganancia y antena UHF
  const ant = new THREE.Group(); ant.add(rod(V3(.05, .52, .55), V3(.05, 1.45, .55), .03, M.alu));
  const dish = at(new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 8, 0, Math.PI * 2, 0, .55), Mt(0xf2f0ea, { side: THREE.DoubleSide, roughness: .5 })), .05, 1.75, .55, -2.2); ant.add(dish); ant.add(at(cyl(.02, .02, .2, M.aluDark, 8), .05, 1.62, .45, -.6));
  ant.add(at(cyl(.04, .04, .35, M.white, 10), -.6, .7, -.05));
  part('antena', 'Antenas', ant, V3(0, .5, .4), 'La parabólica de 76 cm hablaba directo con la Tierra, apuntando con precisión cada día. La antena UHF, la vara blanca, mandaba los datos al orbitador Viking que pasaba por encima, y él los reenviaba. El Viking 1 se perdió en 1982 por un comando equivocado que borró el programa para apuntar la parabólica.');
  // brazo meteorológico
  const met = new THREE.Group(); met.add(rod(V3(.62, .52, .15), V3(.75, 1.1, .2), .02, M.alu)); met.add(rod(V3(.75, 1.1, .2), V3(1.25, 1.42, .2), .015, M.alu)); met.add(at(box(.12, .06, .08, M.white), 1.28, 1.44, .2)); met.add(at(cyl(.005, .005, .14, M.gold, 6), 1.33, 1.5, .2));
  part('meteo', 'Estación del tiempo', met, V3(.45, .3, .1), 'Un brazo con sensores de viento de película caliente y termómetros. Midió los primeros pronósticos de Marte: madrugadas de −85 °C, tardes de −30 °C y cómo la presión del aire sube y baja con las estaciones, porque en invierno parte del aire se congela en los polos.');
  // laboratorios: embudos de entrada en la cubierta
  const lab = new THREE.Group(), funnel = (x, z, c) => { lab.add(at(cyl(.07, .025, .08, c, 14), x, .58, z)); lab.add(at(cyl(.075, .075, .01, M.dark, 14), x, .625, z)); };
  funnel(-.3, -.15, M.gold); funnel(.05, -.12, M.alu); funnel(.3, -.15, M.white); lab.add(at(box(.18, .08, .14, M.gold), -.05, .56, .12)); lab.add(at(box(.12, .1, .1, M.dark), .32, .57, .08));
  part('labs', 'Biología, GCMS y rayos X', lab, V3(0, .35, -.2), 'Tres embudos: el de biología (dorado), el del GCMS (que busca moléculas orgánicas) y el del espectrómetro de rayos X (que mide los elementos del suelo). La biología hacía tres experimentos para buscar seres vivos; uno dio una señal que parecía de vida, pero el GCMS no encontró nada orgánico. El debate sigue: en 2008 Phoenix halló percloratos, que pudieron destruir lo orgánico al calentarlo.');
  // brazo de muestreo: un tubo que gira y una cinta metálica que se estira hasta 3 m, con la pala en la punta
  const arm = new THREE.Group(); arm.position.set(0, .56, -.52); const yaw = new THREE.Group(), pitch = new THREE.Group(); arm.add(yaw); yaw.add(pitch);
  yaw.add(at(box(.22, .16, .3, Mt(0xb8b4aa, { metalness: .5 })), 0, .02, .1)); pitch.add(at(cyl(.09, .09, .26, M.aluDark, 16), 0, 0, 0, 0, 0, Math.PI / 2));
  const tape = at(box(.07, .015, 1, Mt(0xcfd2d6, { metalness: .85, roughness: .25 })), 0, 0, -.5); pitch.add(tape);
  const head = new THREE.Group(); pitch.add(head); head.add(at(box(.1, .09, .16, M.alu), 0, -.03, -.05)); head.add(at(box(.09, .012, .1, M.aluDark), 0, -.08, -.12)); head.add(at(box(.012, .06, .08, M.aluDark), .045, -.1, -.12)); head.add(at(box(.012, .06, .08, M.aluDark), -.045, -.1, -.12)); head.add(at(cyl(.015, .015, .02, M.dark, 10), 0, .025, -.05));
  const lid = at(box(.09, .01, .1, M.alu), 0, -.07, -.12); head.add(lid);
  part('brazo', 'Brazo de muestreo', arm, V3(0, .3, -.6), 'No es un brazo con codo: es una cinta de acero doblada en canal, como la de un metro de carpintero, que sale de un tambor y se estira hasta 3 m. La pala de la punta cava, tamiza la tierra y la echa en los embudos. ' + (two ? 'El Viking 2 empujó rocas a un lado para tomar tierra que había estado protegida del Sol debajo.' : 'También llevaba un imán para recoger polvo con hierro, que las cámaras miraban con un espejito.'));
  // zanja, granos, roca que se empuja (Viking 2), escarcha de invierno (Viking 2) y la roca Big Joe (Viking 1)
  const origin = arm.position, dirt = Mt(0x5a301e, { roughness: 1 }), DZ0 = -2.3, DZ1 = -1.75, DX = two ? -.45 : .25;
  const trench = at(box(.12, .03, 1, dirt), DX, gy(DX, -2) - .01, 0); g.add(trench);
  const NP = 30, pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); const grains = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x8a5a3c, size: .022 })); grains.frustumCulled = false; g.add(grains);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.13, 1), Mt(0x5b4a40, { roughness: .95 })); rock.scale.set(1.3, .75, 1); const RK = V3(DX, gy(DX, -2.0) + .06, -2.0); if (two) g.add(rock);
  const frost = []; if (two) for (let k = 0; k < 60; k++) { const x = (Math.random() - .5) * 7, z = -1.3 - Math.random() * 5; const f = new THREE.Mesh(new THREE.CircleGeometry(.04 + Math.random() * .14, 7), new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: .6, transparent: true, opacity: 0, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.rotation.z = Math.random() * 3; f.scale.set(1, .4 + Math.random() * .6, 1); f.position.set(x, gy(x, z) + .02, z); g.add(f); frost.push(f); }
  if (!two) { const bj = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), Mt(0x6a5244, { roughness: .95, flatShading: true })); bj.scale.set(1.1, .55, .8); bj.position.set(-3.2, gy(-3.2, -7.5) + .25, -7.5); g.add(bj); }
  const BIO = V3(-.3, .78, -.15), GC = V3(.05, .78, -.12), S = V3(0, .62, -.85);
  const H = (x, z, up) => [x, gy(x, z) + .12 + up, z];
  const keys = two
    ? [[0, ...S.toArray()], [2.5, ...H(DX + .35, -2.0, .3)], [3.5, ...H(DX + .3, -2.0, .02)], [6.5, ...H(DX - .35, -2.0, .02)], [7.5, ...H(DX - .35, -2.0, .3)], [8.5, ...H(DX, DZ0, .3)], [9.5, ...H(DX, DZ0, 0)], [13, ...H(DX, DZ1, 0)], [14, ...H(DX, DZ1, .45)], [17, ...BIO.toArray()], [20, ...BIO.toArray()], [22, ...S.toArray()], [25, ...H(DX + .15, DZ0 + .1, .3)], [26, ...H(DX + .15, DZ0 + .1, 0)], [28.5, ...H(DX + .15, DZ1 - .1, 0)], [29.5, ...H(DX + .15, DZ1, .4)], [32, ...GC.toArray()], [35, ...GC.toArray()], [37, ...S.toArray()], [46, ...S.toArray()]]
    : [[0, ...S.toArray()], [2.5, ...H(DX, DZ0, .3)], [3.5, ...H(DX, DZ0, 0)], [7.5, ...H(DX, DZ1, 0)], [8.5, ...H(DX, DZ1, .45)], [11.5, ...BIO.toArray()], [14.5, ...BIO.toArray()], [16.5, ...S.toArray()], [22, ...S.toArray()], [24.5, ...H(DX + .15, DZ0 + .1, .3)], [25.5, ...H(DX + .15, DZ0 + .1, 0)], [28, ...H(DX + .15, DZ1 - .1, 0)], [29, ...H(DX + .15, DZ1, .4)], [31.5, ...GC.toArray()], [34.5, ...GC.toArray()], [36.5, ...S.toArray()], [46, ...S.toArray()]];
  const T = 46, tmp = V3(), d = V3();
  const pourBio = two ? [17.3, 19.8] : [11.8, 14.3], pourGC = two ? [32.3, 34.8] : [31.8, 34.3], dig1 = two ? [9.5, 13] : [3.5, 7.5];
  function act(time, env) {
    const t = time % T, k = track(keys, t); d.copy(k.p).sub(origin);
    yaw.rotation.y = Math.atan2(-d.x, -d.z); const L = Math.max(.3, d.length()), el = Math.atan2(d.y, Math.hypot(d.x, d.z)); pitch.rotation.x = el;
    tape.scale.z = L; tape.position.z = -L / 2; head.position.z = -L; head.rotation.x = -el;
    const pour = (t > pourBio[0] && t < pourBio[1]) || (t > pourGC[0] && t < pourGC[1]); lid.rotation.x = pour ? -.9 : 0; head.rotation.z = pour ? Math.sin(t * 40) * .05 : 0;    // la pala vibra para tamizar
    const pp = pGeo.attributes.position, P = (t > pourBio[0] && t < pourBio[1]) ? BIO : GC; grains.visible = pour;
    if (pour) for (let i = 0; i < NP; i++) { const f = (t * 1.5 + i / NP) % 1; pp.setXYZ(i, P.x + Math.sin(i * 7.1) * .02, P.y - .03 - f * .14, P.z + Math.cos(i * 3.3) * .02); } pp.needsUpdate = true;
    const len = Math.max(.001, sm(dig1[0], dig1[1], t) * (DZ1 - DZ0)); trench.scale.z = len; trench.position.z = DZ0 + len / 2; trench.visible = len > .01;
    if (two) { const push = sm(3.5, 6.5, t); rock.position.set(RK.x - push * .6, RK.y, RK.z); rock.rotation.z = push * 1.4; frost.forEach((f, i) => f.material.opacity = .38 * sm(37 + (i % 14) * .2, 41 + (i % 14) * .2, t) * (1 - sm(44.5, 45.8, t))); }
    heads.forEach((h, i) => h.rotation.y = -t * .35 + i * .4);
    const lr = sm(pourBio[1], pourBio[1] + 8, t) * (1 - sm(44, 45.5, t));
    let step; if (two) step = t < 8 ? 0 : t < 14 ? 1 : t < 22 ? 2 : t < 37 ? 3 : 4; else step = t < 8.5 ? 0 : t < 16.5 ? 1 : t < 24 ? 2 : t < 37 ? 3 : 4;
    return { step, scan: { f: (t % 23) / 21, cycle: Math.floor(t / 23), pos: V3(.4, 1.24, -.32), look: V3(DX, gy(DX, -2), -2.0) },
      kv: [['Liberación marcada', lr > .02 ? `gas marcado: ${Math.round(lr * 10000).toLocaleString('es-EC')} cuentas/min${lr > .8 ? ' · ¿vida?' : ''}` : 'esperando tierra'], ['Control (tierra calentada a 160 °C)', lr > .5 ? 'casi nada de gas' : '—'],
        ['GCMS: moléculas orgánicas', t > pourGC[1] + 1.5 && t < 45 ? 'ninguna detectada' : t > pourGC[0] ? 'calentando la muestra…' : '—'], ['Temperatura del aire', `${Math.round(-30 - 55 * (.5 + .5 * Math.cos(t / T * Math.PI * 2)))} °C`]] };
  }
  function reset() { act(0); }
  shadows(g); grains.castShadow = false; frost.forEach(f => { f.castShadow = false; }); reset();
  return { group: g, parts, act, reset };
}

// ======================= los que no lo lograron (o casi): Mars 2, 3 y 6, Beagle 2, Mars Polar Lander y Schiaparelli =======================
// cada uno trae un grupo «inner» con sus piezas (para bajarlo, inclinarlo o romperlo en la reconstrucción) y un kit de descenso:
// paracaídas, llama de los cohetes, polvo, cráter y trozos que saltan
function descentKit(g, gy) {
  const k = {};
  k.chute = new THREE.Group(); const can = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, 1.1), Mt(0xe8e2d2, { side: THREE.DoubleSide, roughness: .8 }));
  can.scale.set(1, .55, 1); k.chute.add(can); const lp = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; lp.push(Math.cos(a) * .89, .25, Math.sin(a) * .89, 0, -2.2, 0); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); k.chute.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x5a5248 }))); k.chute.visible = false; g.add(k.chute);
  k.flame = new THREE.Group(); k.flames = []; g.add(k.flame);
  k.addFlame = (x, y, z, s = 1) => { const f = new THREE.Mesh(new THREE.ConeGeometry(.08 * s, .6 * s, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb266, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); f.rotation.x = Math.PI; f.position.set(x, y - .3 * s, z); k.flame.add(f); k.flames.push(f); return f; };
  const ND = 220, dGeo = new THREE.BufferGeometry(), dP = new Float32Array(ND * 3), seeds = []; for (let i = 0; i < ND; i++) seeds.push([Math.random() * Math.PI * 2, .3 + Math.random(), Math.random()]);
  dGeo.setAttribute('position', new THREE.BufferAttribute(dP, 3)); k.dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xb07a52, size: .09, transparent: true, opacity: 0, depthWrite: false })); k.dust.frustumCulled = false; g.add(k.dust);
  k.crater = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({ color: 0x2e1c14, roughness: 1, transparent: true, opacity: 0, depthWrite: false })); k.crater.rotation.x = -Math.PI / 2; k.crater.position.y = gy(0, 0) + .015; g.add(k.crater);
  k.blast = new THREE.Mesh(new THREE.RingGeometry(1, 3.2, 40), new THREE.MeshStandardMaterial({ color: 0x3b2418, roughness: 1, transparent: true, opacity: 0, depthWrite: false })); k.blast.rotation.x = -Math.PI / 2; k.blast.position.y = gy(0, 0) + .012; g.add(k.blast);
  k.bits = []; for (let i = 0; i < 10; i++) { const b = at(box(.08 + Math.random() * .12, .03, .06 + Math.random() * .1, i % 3 ? M.alu : M.gold), 0, 0, 0); b.visible = false; g.add(b); k.bits.push([b, Math.random() * Math.PI * 2, 2 + Math.random() * 4, 2 + Math.random() * 3]); }
  // impacto: age en segundos desde el choque; size escala el cráter y la nube
  k.impact = (age, size = 1, blast = 0) => {
    const on = age >= 0; k.dust.material.opacity = on ? Math.max(0, .85 - age * .14) : 0;
    if (on) for (let i = 0; i < ND; i++) { const [a, sp, up] = seeds[i], r = sp * size * 2.2 * (1 - Math.exp(-age * 1.6)); dP[i * 3] = Math.cos(a) * r; dP[i * 3 + 1] = gy(0, 0) + .05 + up * size * 1.2 * Math.max(0, Math.sin(Math.min(Math.PI, age * 1.2))) * (1 - age * .08); dP[i * 3 + 2] = Math.sin(a) * r; }
    dGeo.attributes.position.needsUpdate = true; k.crater.material.opacity = on ? Math.min(.9, age * 3) : 0; k.crater.scale.setScalar(size * .9);
    k.blast.material.opacity = on && blast ? Math.min(.55, age * 1.5) * blast : 0; k.blast.scale.setScalar(size);
    for (const [b, a, v, vy] of k.bits) { b.visible = on && age < 6; if (!b.visible) continue; const tt = Math.min(age, (2 * vy) / 3.71); b.position.set(Math.cos(a) * v * tt * .5 * size, gy(0, 0) + .03 + Math.max(0, vy * tt - 1.855 * tt * tt) * .5, Math.sin(a) * v * tt * .5 * size); b.rotation.set(age * 6, age * 3, 0); }
  };
  k.reset = () => { k.chute.visible = false; k.flames.forEach(f => f.visible = false); k.impact(-1); };
  return k;
}
function crashBase(hf) {
  const g = new THREE.Group(), inner = new THREE.Group(), parts = []; g.add(inner);
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); inner.add(obj); return obj; };
  const h0 = hf(0, 0), gy = (x, z) => hf(x, z) - h0; return { g, inner, parts, part, gy, kit: descentKit(g, gy) };
}
const flick = t => .75 + Math.sin(t * 61) * .15 + Math.sin(t * 37) * .1;

// ---------- módulos soviéticos M‑71 y M‑73 (Mars 2, Mars 3 y Mars 6): una esfera con cuatro pétalos ----------
function buildSoviet(hf, kind) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const shell = Mt(0xc9c3b4, { metalness: .45, roughness: .45 }), green = Mt(0x6f7a63, { metalness: .3, roughness: .6 });
  const body = new THREE.Group(); body.add(at(new THREE.Mesh(new THREE.SphereGeometry(.5, 28, 16), shell), 0, .55, 0)); body.add(at(cyl(.52, .52, .08, M.aluDark, 28), 0, .52, 0));
  body.add(at(cyl(.12, .16, .14, M.dark, 14), 0, 1.07, 0)); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; body.add(at(box(.07, .05, .02, M.gold), Math.cos(a) * .47, .72, Math.sin(a) * .47, 0, -a + Math.PI / 2)); }
  part('cuerpo', 'Esfera del módulo', body, V3(0, .3, 0), 'El módulo que llegaba al suelo era una esfera de 1,2 m y 358 kg, envuelta en espuma para aguantar el golpe. Dentro iban la radio, las baterías, los aparatos para medir la temperatura, la presión y el viento, y un espectrómetro de masas para el aire.');
  // pétalos triangulares: cerrados forman una pirámide; abiertos quedan en el suelo y enderezan el módulo
  const pet = new THREE.Group(), petals = [];
  for (let k = 0; k < 4; k++) { const hinge = new THREE.Group(), a = k / 4 * Math.PI * 2; hinge.rotation.y = -a; const p = new THREE.Group(); p.position.set(.52, .2, 0); hinge.add(p);
    const sh = new THREE.Shape(); sh.moveTo(0, -.5); sh.lineTo(1.05, 0); sh.lineTo(0, .5); sh.lineTo(0, -.5); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }), green); m.rotation.x = -Math.PI / 2; p.add(m);
    p.add(rod(V3(0, .02, 0), V3(.9, .02, 0), .015, M.aluDark)); pet.add(hinge); petals.push(p); }
  part('petalos', 'Pétalos', pet, V3(0, -.15, 0), 'Cuatro pétalos de metal que, al abrirse, empujan el suelo y ponen derecho al módulo, cayera como cayera. Al abrirse dejaban libres las cámaras y las antenas.');
  // cámaras panorámicas (telefotómetros) y antenas de látigo
  const cams = new THREE.Group(); for (const s of [-1, 1]) { cams.add(at(cyl(.07, .07, .26, Mt(0x9aa0a6, { metalness: .6 }), 16), s * .36, .95, 0)); cams.add(at(box(.03, .12, .03, M.black), s * .36 - .06 * s, .97, 0)); }
  part('camaras', 'Cámaras panorámicas', cams, V3(0, .45, -.2), 'Dos «telefotómetros»: en vez de sacar una foto de golpe, un espejo giraba y armaba la imagen de 360° línea por línea, igual que en el Viking pero cinco años antes.');
  const ants = new THREE.Group(), antM = []; for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, h = new THREE.Group(); h.position.set(Math.cos(a) * .3, 1.0, Math.sin(a) * .3); h.rotation.y = -a; const r = at(cyl(.008, .008, 1.1, M.alu, 6), .55, 0, 0, 0, 0, Math.PI / 2); h.add(r); ants.add(h); antM.push(h); }
  part('antenas', 'Antenas', ants, V3(0, .5, .2), 'Cuatro antenas de látigo que se estiran después de abrir los pétalos. Mandaban todo al orbitador, que pasaba por encima y lo reenviaba a la Tierra.');
  // PrOP‑M: el primer rover que llegó a Marte, con esquís y un cable de 15 m (solo en Mars 2 y 3)
  let prop = null, tth = null, propArm = null;
  if (kind !== 6) { const pg = new THREE.Group(); prop = new THREE.Group(); prop.add(at(box(.25, .14, .22, Mt(0x8c9196, { metalness: .5 })), 0, .12, 0)); for (const s of [-1, 1]) prop.add(at(box(.06, .02, .3, M.aluDark), s * .16, .04, 0)); prop.add(at(cyl(.004, .004, .2, M.alu, 4), .1, .12, -.2, Math.PI / 2)); prop.add(at(cyl(.004, .004, .2, M.alu, 4), -.1, .12, -.2, Math.PI / 2));
    prop.position.set(0, .62, -.55); pg.add(prop); propArm = new THREE.Group(); propArm.position.set(0, .75, -.45); propArm.add(rod(V3(0, 0, 0), V3(0, 0, -.6), .015, M.alu)); pg.add(propArm);
    tth = tether(0x222222); pg.add(tth);
    part('prop', 'Rover PrOP‑M', pg, V3(0, .3, -.5), 'El primer rover enviado a otro planeta: una cajita de 4,5 kg que caminaba sobre dos esquís, atada al módulo con un cable de 15 m. Dos varillas al frente tocaban los obstáculos para que diera la vuelta solo. Medía la dureza del suelo. Nunca se supo si llegó a salir.'); }
  const T = kind === 2 ? 18 : 30;
  function pose(open) { petals.forEach(p => p.rotation.z = (1 - open) * 1.25); antM.forEach(h => h.rotation.z = (1 - Math.min(1, open * 1.4)) * -1.45 + .35); }
  function act(time) {
    const t = time % T; kit.reset(); kit.flames.length || kit.addFlame(0, 2.1, 0, 2.5);
    let step = 0, alt = 0, open = 0, look = 1.5; inner.visible = true; inner.rotation.set(0, 0, 0);
    if (kind === 2) {                     // sin paracaídas: cae empinado y se estrella
      const ti = 6; if (t < ti) { const u = t / ti; alt = 34 * (1 - u * u); inner.position.set(-14 * (1 - u), alt, 6 * (1 - u)); inner.rotation.set(1.1 * u, .4, .8); open = 0; look = Math.max(1.5, alt * 1.05); step = t < 3 ? 0 : 1; }
      else { inner.visible = false; kit.impact(t - ti, 1.1, .4); step = t < 10 ? 2 : 3; }
      pose(open); return { step, look, lookX: t < 6 ? inner.position.x * .9 : 0, kv: [['Ángulo de entrada', 'demasiado empinado'], ['Paracaídas', t < ti ? 'no alcanza a frenar' : '—'], ['Velocidad', t < ti ? `${Math.round(400 + 900 * t / ti)} km/h` : 'choque'], ['Resultado', t < ti ? 'cayendo…' : 'primer objeto humano en Marte']] };
    }
    // Mars 3 y 6: paracaídas, cohete de frenado que se lleva el paracaídas, golpe y (Mars 3) apertura y 20 s de señal
    const land = kind === 3 ? 7 : 7.5;
    if (t < land) { const u = t / land; alt = 24 * (1 - u); inner.position.set(0, alt, 0); inner.rotation.z = Math.sin(t * 1.3) * .06; kit.chute.visible = t < land - 1.4; kit.chute.position.set(Math.sin(t * 1.3) * .2, alt + 5.2, 0); kit.chute.scale.setScalar(2.4);
      if (t > land - 1.6 && t < land - .2) { kit.flame.position.set(0, alt, 0); kit.flames[0].visible = true; kit.flames[0].material.opacity = .8 * flick(t); kit.chute.position.x += (t - land + 1.6) * 8; }
      step = 0; look = Math.max(1.5, alt * 1.05); }
    else inner.position.set(0, Math.max(0, .25 * Math.sin((t - land) * 9) * Math.exp(-(t - land) * 4)), 0);
    if (kind === 6) {
      const lost = t > land - .4; if (t >= land) kit.impact(t - land, .35, 0);
      pose(0); step = t < 3 ? 0 : t < land - .4 ? 1 : 2; if (t > 16) step = 3;
      const tx = Math.min(224, Math.round(t / (land - .4) * 224));
      return { step, look, kv: [['Datos enviados al bajar', `${tx} de 224 s`], ['Presión', lost ? '—' : `${(3 + t * .9).toFixed(1)} mbar`], ['Cohete de frenado', t < land - 1.6 ? 'esperando' : lost ? 'encendido… y silencio' : 'encendiendo'], ['Señal', lost ? 'perdida a las 09:11:05 UTC' : 'llegando']] };
    }
    if (t >= land) kit.impact(t - land, .35, 0);
    open = sm(land + 1, land + 4, t); pose(open);
    if (prop) { const pd = sm(land + 6, land + 9, t), walk = sm(land + 9, land + 16, t); propArm.rotation.x = -pd * .9; prop.position.set(0, .62 - pd * (.62 - gy(0, -1.15)) , -.55 - pd * .6 - walk * 1.1); prop.position.y += walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 3)) * .03 : 0;
      tth.visible = pd > .05; tth.userData.set(V3(0, .6, -.45), prop.position.clone().add(V3(0, .1, .1)), .12); }
    const sig = t > land + 2 && t < land + 2 + 20 * .5;
    step = t < land ? 0 : t < land + 2 ? 1 : t < land + 6 ? 2 : t < land + 12 ? 3 : 4;
    return { step, look, scan: t > land + 2 ? { f: Math.min(.22, (t - land - 2) / 10 * .22), cycle: Math.floor(time / T), pos: V3(.36, 1.0, -.1), look: V3(0, gy(0, -3), -3), noise: .92, lost: t > land + 12 } : null,
      kv: [['Pétalos', open < .02 ? 'cerrados' : open < .98 ? 'abriéndose' : 'abiertos'], ['Señal al orbitador', t < land + 1.5 ? 'esperando 90 s' : sig ? 'transmitiendo…' : 'perdida tras unos 20 s'], ['Imagen recibida', t < land + 2 ? '—' : `${Math.min(70, Math.round((t - land - 2) / 10 * 70))} líneas, gris y sin detalles`], ['Tormenta de polvo', 'cubría todo el planeta']] };
  }
  function reset() { kit.reset(); inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); inner.visible = true; pose(1); if (prop) { prop.position.set(0, .62, -.55); propArm.rotation.x = 0; tth.visible = false; } }
  shadows(g); kit.dust.castShadow = false; reset();
  return { group: g, parts, act, reset };
}

// ---------- Beagle 2 (2003): rebotó en bolsas de aire, abrió solo una parte de sus paneles y tapó su propia antena ----------
function buildBeagle(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const base = new THREE.Group(); base.add(at(cyl(.33, .3, .14, Mt(0x6d6f73, { metalness: .6, roughness: .4 }), 32), 0, .09, 0)); base.add(at(cyl(.335, .335, .02, M.gold, 32), 0, .165, 0));
  base.add(at(box(.14, .05, .1, M.gold), .05, .19, .08)); base.add(at(cyl(.03, .03, .06, M.dark, 10), -.12, .2, -.05));
  part('base', 'Base y laboratorio GAP', base, V3(0, -.25, 0), 'Una «tapa de olla» de menos de un metro donde iba todo: la computadora, la batería y el GAP, un laboratorio que horneaba muestras para buscar rastros de vida en los gases. Pesaba unos 33 kg. Lo dirigía el científico británico Colin Pillinger y su nombre recuerda al barco de Darwin.');
  const ant = new THREE.Group(); ant.add(at(cyl(.012, .012, .12, M.white, 8), .2, .24, 0)); ant.add(at(box(.05, .02, .05, M.white), .2, .3, 0));
  part('antena', 'Antena', ant, V3(.25, .2, 0), 'La antena de radio quedaba debajo del último panel. Si ese panel no se abría, la antena quedaba tapada y el Beagle 2 no podía hablar con nadie: eso fue lo que pasó.');
  // cuatro paneles redondos que se abren como pétalos alrededor de la base
  const pg = new THREE.Group(), panels = [];
  for (let k = 0; k < 4; k++) { const hinge = new THREE.Group(), a = k / 4 * Math.PI * 2; hinge.rotation.y = -a; const p = new THREE.Group(); p.position.set(.32, .18, 0); hinge.add(p);
    const disc = at(new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .012, 30), M.solar), -.3, -.006 + k * .022, 0); p.add(disc); p.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.305, .305, .02, 30), M.gold), -.3, .01 + k * .022, 0)); pg.add(hinge); panels.push(p); }   // las celdas miran hacia abajo guardadas y hacia arriba abiertas
  part('paneles', 'Paneles solares', pg, V3(0, .3, 0), 'Cuatro paneles redondos guardados uno sobre otro. Al abrirse como pétalos daban energía y destapaban la antena. En 2015 la cámara HiRISE lo encontró en el suelo: solo uno, dos o como mucho tres paneles se habían abierto.');
  // tapa con el brazo PAW plegado
  const lidG = new THREE.Group(); lidG.position.set(-.33, .2, 0); const lid = new THREE.Group(); lidG.add(lid);
  lid.add(at(new THREE.Mesh(new THREE.SphereGeometry(.34, 30, 8, 0, Math.PI * 2, 0, .5), Mt(0x6d6f73, { metalness: .6, roughness: .4 })), .33, -.06, 0));
  const paw = new THREE.Group(); paw.add(rod(V3(.2, .06, 0), V3(.5, .07, 0), .02, M.alu)); paw.add(at(box(.1, .07, .1, M.gold), .52, .08, 0)); paw.add(at(cyl(.015, .015, .12, M.dark, 8), .55, .08, .06, Math.PI / 2)); lid.add(paw);
  part('tapa', 'Tapa y brazo PAW', lidG, V3(-.3, .35, 0), 'La tapa se abría como una almeja. Por dentro llevaba el brazo con el PAW: cámaras estéreo, un microscopio, dos espectrómetros, un taladro para rocas y el «topo» PLUTO, que se arrastraba por el suelo para sacar tierra de debajo de las piedras.');
  // bolsas de aire (tres esferas) para la reconstrucción
  const bags = new THREE.Group(); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; bags.add(at(new THREE.Mesh(new THREE.SphereGeometry(.55, 20, 14), Mt(0xd8d0bf, { roughness: .9 })), Math.cos(a) * .4, .55, Math.sin(a) * .4)); } bags.visible = false; g.add(bags);
  const OPEN = [1, 1, .55, 0], T = 26;
  function pose(lidA, pan) { lid.rotation.z = -lidA * 2.0; panels.forEach((p, i) => p.rotation.z = -pan[i] * Math.PI * .97); }
  function act(time) {
    const t = time % T; kit.reset(); let step, look = 1.2;
    if (t < 7) { const bx = -10 + t * 1.45, hgt = Math.abs(Math.sin(t * 1.6)) * 7 * Math.exp(-t * .45); bags.visible = true; bags.position.set(bx, hgt, 0); bags.rotation.z = -t * 2; inner.visible = false; step = 0; look = Math.max(1.2, hgt * .8); }
    else { bags.visible = t < 8.5; if (bags.visible) { const u = t - 7; bags.position.set(.2 + u * 3, .1 + u * 2, -u); bags.scale.setScalar(Math.max(.3, 1 - u * .5)); } else bags.scale.setScalar(1);
      inner.visible = true; inner.position.set(0, 0, 0); step = 1; }
    const lidA = sm(10, 12.5, t), pan = OPEN.map((o, i) => o * sm(12.5 + i * 1.2, 14 + i * 1.2, t)); pose(lidA, pan);
    if (t > 10) step = 2; if (t > 17) step = 3; if (t > 21) step = 4;
    return { step, look, lookX: t < 7 ? -10 + t * 1.45 : 0, kv: [['Bolsas de aire', t < 7 ? 'rebotando' : 'sueltas'], ['Paneles abiertos', t < 12.5 ? '0 de 4' : `${pan.filter(p => p > .9).length} de 4 (uno a medias)`], ['Antena', t < 17 ? '—' : 'tapada por el último panel'], ['Señal', t < 17 ? 'esperando…' : 'ninguna, nunca: hasta que HiRISE lo vio en 2015']] };
  }
  function reset() { kit.reset(); bags.visible = false; inner.visible = true; inner.position.set(0, 0, 0); pose(1, [1, 1, 1, 1]); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// ---------- Mars Polar Lander (1999): apagó los motores a 40 m por una señal falsa de sus patas ----------
function buildMPL(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const deck = new THREE.Group(); deck.add(at(cyl(.72, .72, .26, Mt(0xd8ccae, { metalness: .35, roughness: .45 }), 12), 0, .78, 0)); deck.add(at(cyl(.74, .74, .03, M.alu, 12), 0, .92, 0)); deck.add(at(cyl(.68, .7, .05, M.gold, 12), 0, .63, 0));
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 6; for (let j = 0; j < 4; j++) deck.add(at(cyl(.025, .045, .1, M.dark, 8), Math.cos(a) * .5 + (j % 2 - .5) * .1, .56, Math.sin(a) * .5 + (j > 1 ? .05 : -.05))); kit.addFlame(Math.cos(a) * .5, .5, Math.sin(a) * .5, 1.6); }
  part('cubierta', 'Cubierta y motores', deck, V3(0, -.3, 0), 'Hermano mayor de Phoenix: la misma familia de módulo con 12 motores de hidracina en tres grupos de cuatro. Debía aterrizar cerca del polo sur, donde nunca había llegado nada.');
  const legs = new THREE.Group(), sens = Mt(0xe84a3a, { emissive: 0x551010 });
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i / 3 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), fx = c * 1.05, fz = s * 1.05, f = V3(fx, gy(fx, fz) + .1, fz);
    legs.add(rod(V3(c * .58, .7, s * .58), f, .04, M.alu)); legs.add(at(cyl(.13, .15, .05, M.alu, 14), fx, f.y - .06, fz)); legs.add(at(box(.07, .07, .07, sens), c * .78, .5, s * .78)); }
  part('patas', 'Patas y sensores de contacto', legs, V3(0, -.25, 0), 'En cada pata, un sensor magnético (en rojo) avisaba cuando tocaba el suelo, para apagar los motores. Al desplegarse las patas a 1.500 m, la sacudida hizo «saltar» esos sensores. El programa guardó esa señal falsa y, al llegar a 40 m, la creyó: apagó los motores en el aire.');
  const sol = new THREE.Group(); for (const s of [-1, 1]) { sol.add(at(box(1.05, .025, .8, M.solar), s * 1.25, .95, 0)); sol.add(at(box(1.07, .015, .82, M.gold), s * 1.25, .935, 0)); sol.add(at(box(.35, .02, .5, M.solar), 0, .96, s * .72)); }
  part('solar', 'Paneles solares', sol, V3(0, .4, 0), 'Dos paneles de arseniuro de galio a los lados (3,6 m de punta a punta) y dos auxiliares, para unos 200 W.');
  const ins = new THREE.Group(); ins.add(rod(V3(-.3, .93, -.3), V3(-.3, 1.9, -.3), .025, M.alu)); ins.add(at(box(.2, .11, .12, M.white), -.3, 1.95, -.3)); for (const x of [-.06, .06]) ins.add(at(cyl(.02, .02, .02, M.lens, 10), -.3 + x, 1.95, -.37, Math.PI / 2));
  ins.add(rod(V3(.45, .93, .3), V3(.45, 2.1, .3), .012, M.alu)); ins.add(rod(V3(.2, .93, .45), V3(.2, 1.8, .45), .012, M.alu));
  ins.add(at(box(.15, .1, .12, M.white), .35, .99, -.15)); ins.add(at(cyl(.035, .035, .02, M.lens, 12), .35, 1.05, -.15));
  ins.add(at(cyl(.025, .025, .04, M.dark, 10), -.1, .97, .35)); ins.add(at(box(.4, .1, .16, M.white), .05, .99, .05));
  ins.add(rod(V3(.1, .97, -.6), V3(.4, 1.25, -.95), .03, M.alu)); ins.add(rod(V3(.4, 1.25, -.95), V3(.5, .99, -.6), .025, M.alu)); ins.add(at(box(.1, .06, .1, M.alu), .5, 1.0, -.58));
  part('ciencia', 'Cámaras, brazo, lidar y micrófono', ins, V3(0, .45, -.2), 'Llevaba una cámara estéreo en un mástil, un brazo de 1 m con pala, un horno TEGA como el de Phoenix, mástiles del tiempo, un lidar ruso para ver el polvo y el hielo en el aire y el primer micrófono enviado a Marte, hecho con piezas de audífono. Antes de entrar soltó dos sondas «Deep Space 2» que debían clavarse en el suelo: tampoco se supo de ellas.');
  const T = 22, VS = .5;            // escala vertical de la reconstrucción: 1 m real = 0,5 m en pantalla
  function altAt(tr) { const t1 = 12 / 13; if (tr < t1) return 52 - 13 * tr; const s = tr - t1; return Math.max(0, 40 - 13 * s - 1.855 * s * s); }
  function act(time) {
    const t = time % T, tr = t / 4, alt = altAt(tr), cut = tr > 12 / 13, hit = alt <= 0; kit.reset(); let step;
    if (!hit) { inner.position.set(0, alt * VS, 0); inner.rotation.set(0, 0, 0); kit.flame.position.copy(inner.position); kit.flames.forEach(f => { f.visible = !cut; f.material.opacity = .8 * flick(t); }); }
    else { const tImp = (12 / 13 + 2.31) * 4; inner.position.set(0, -.25, 0); inner.rotation.set(.45, 0, .35); kit.impact(t - tImp, .8, 0); }
    const v = !cut ? 13 : Math.min(21.6, 13 + 3.71 * (tr - 12 / 13));
    step = !cut ? 1 : !hit ? 2 : t < 18 ? 3 : 4; if (t < 1) step = 0;
    return { step, look: Math.max(1, alt * VS * 1.05), kv: [['Altura', hit ? '0 m' : `${alt.toFixed(0)} m`], ['Velocidad', hit ? '—' : `${(v * 3.6).toFixed(0)} km/h`], ['Motores', cut ? 'apagados por la señal falsa' : 'encendidos'], ['Cámara lenta', '×4 · altura a media escala']] };
  }
  function reset() { kit.reset(); inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// ---------- Schiaparelli (2016): un sensor se saturó un segundo, la computadora creyó estar bajo el suelo y soltó el paracaídas a 3,7 km ----------
function buildSchia(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const plat = new THREE.Group(); plat.add(at(cyl(.82, .82, .18, Mt(0xcfcac0, { metalness: .4, roughness: .45 }), 36), 0, .55, 0)); plat.add(at(cyl(.84, .84, .02, M.gold, 36), 0, .645, 0));
  plat.add(at(cyl(.8, .7, .3, Mt(0x8a7a52, { metalness: .3, roughness: .8 }), 36), 0, .31, 0));
  part('plataforma', 'Plataforma y base aplastable', plat, V3(0, -.3, 0), 'Un disco de 1,7 m. No tenía patas: por debajo llevaba una estructura que se aplastaba como una lata para aguantar el golpe final, desde unos 2 m de altura. Era una prueba de la ESA para aprender a aterrizar en Marte.');
  const thr = new THREE.Group(); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; for (let j = -1; j <= 1; j++) { const b = a + j * .12; thr.add(at(cyl(.03, .05, .12, M.dark, 10), Math.cos(b) * .68, .5, Math.sin(b) * .68)); } kit.addFlame(Math.cos(a) * .68, .44, Math.sin(a) * .68, 1.8); }
  part('motores', 'Nueve propulsores', thr, V3(0, -.5, .3), 'Tres grupos de tres motores de hidracina. Debían encenderse unos 30 segundos para bajar despacio hasta 2 m del suelo. Solo funcionaron 3 segundos.');
  const top = new THREE.Group(); top.add(rod(V3(.3, .66, .2), V3(.3, 1.2, .2), .015, M.alu)); top.add(at(box(.1, .05, .06, M.white), .3, 1.22, .2)); top.add(rod(V3(.3, 1.05, .2), V3(.5, 1.05, .2), .008, M.alu));
  top.add(at(box(.3, .12, .2, M.gold), -.25, .72, .1)); top.add(at(cyl(.025, .025, .25, M.white, 8), -.4, .79, -.3)); top.add(at(box(.25, .08, .18, M.white), .1, .7, -.35));
  part('dreams', 'Estación DREAMS', top, V3(0, .4, 0), 'La pequeña estación del tiempo DREAMS iba a medir viento, temperatura, presión y, por primera vez, la electricidad del aire en Marte durante unos días, con su batería.');
  const radar = new THREE.Group(); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + .4; radar.add(at(box(.1, .03, .1, M.dark), Math.cos(a) * .35, .15, Math.sin(a) * .35)); }
  part('radar', 'Radar Doppler', radar, V3(0, -.55, -.2), 'Cuatro antenas que miden la altura y la velocidad respecto al suelo con ondas de radio. Funcionaban bien, pero la computadora ya creía otra cosa.');
  // escudo delantero y cubierta trasera (para el despiece y la bajada)
  const shield = new THREE.Group(); const fs = at(new THREE.Mesh(new THREE.ConeGeometry(1.2, .45, 40, 1, true), Mt(0x6b4a2e, { roughness: .9, side: THREE.DoubleSide })), 0, -.05, 0, Math.PI); shield.add(fs);
  const bc = at(new THREE.Mesh(new THREE.CylinderGeometry(.45, 1.2, .7, 40, 1, true), Mt(0xe8e4da, { roughness: .6, side: THREE.DoubleSide })), 0, 1.0, 0); shield.add(bc);
  part('escudo', 'Escudo térmico y cubierta', shield, V3(0, 1.4, 0), 'El escudo de 2,4 m aguantó la entrada a 21.000 km/h. La cubierta de atrás guardaba el paracaídas de 12 m. Las dos se soltaron demasiado pronto, a 3,7 km de altura.');
  const T = 26;
  function act(time) {
    const t = time % T; kit.reset(); let step = 0, look = 2, realAlt, think, spd;
    shield.children[0].visible = false; shield.children[1].visible = true;
    if (t < 6.5) { const y = 22 - t * .3; inner.position.set(Math.sin(t) * .15, y, 0); inner.rotation.set(t > 3 && t < 4 ? Math.sin(t * 30) * .3 : Math.sin(t * 1.4) * .08, 0, 0); kit.chute.visible = true; kit.chute.scale.setScalar(3.2); kit.chute.position.set(inner.position.x, y + 8, 0);
      realAlt = 6.2 - t * .38; think = t < 3.5 ? realAlt : realAlt - (t - 3.5) * 3; spd = 250; step = t < 3 ? 0 : 1; look = y * 1.05; }
    else if (t < 9.5) { const u = t - 6.5, y = 22 - 6.5 * .3 - u * .4; inner.position.set(0, y, 0); inner.rotation.set(0, 0, 0); shield.children[1].visible = false; kit.chute.visible = true; kit.chute.position.set(u * 2.5, 22 + 8 - 6.5 * .3 + u * 1.5, -u); kit.chute.scale.setScalar(3.2);
      kit.flame.position.copy(inner.position); kit.flames.forEach(f => { f.visible = true; f.material.opacity = .85 * flick(t); }); realAlt = 3.7; think = -2.1; spd = 200; step = 2; look = y * 1.05; }
    else { const u = (t - 9.5) / 4.5; shield.children[1].visible = false;
      if (u < 1) { const y = (22 - 6.5 * .3 - 3 * .4) * (1 - u * u); inner.position.set(0, y, 0); realAlt = 3.7 * (1 - u * u); spd = 200 + 340 * u; look = Math.max(1.5, y * 1.05); step = 3; }
      else { inner.visible = false; kit.impact(t - 14, 1.6, 1); realAlt = 0; spd = 540; step = 4; look = 1.5; }
      think = -2.1; }
    if (t >= 14) inner.visible = false; else inner.visible = true;
    return { step, look, kv: [['Altura real', `${realAlt.toFixed(1).replace('.', ',')} km`], ['Altura que creía la computadora', think < 0 ? 'bajo el suelo (¡imposible!)' : `${think.toFixed(1).replace('.', ',')} km`], ['Velocidad', `${Math.round(spd)} km/h`], ['Propulsores', t < 6.5 ? 'apagados' : t < 9.5 ? 'encendidos 3 s (debían ser 30)' : 'apagados']] };
  }
  function reset() { kit.reset(); inner.visible = true; inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); shield.children[0].visible = true; shield.children[1].visible = false; }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// ======================= Luna: Yutu y Yutu‑2, Chang'e 3 y 4, Surveyor 3 y Luna 9 (mismo visor, con cielo negro y suelo gris) =======================
const GRAYM = Mt(0x8d8b86, { metalness: .3, roughness: .6 });
// Yutu (2013) y Yutu‑2 (2019): 140 kg, 1,5 × 1,0 × 1,1 m, seis ruedas, dos alas solares, mástil con cámaras y antena
function buildYutu(two, forLander) {
  const g = new THREE.Group(), parts = [];
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  const body = new THREE.Group(); body.add(at(box(.86, .34, 1.08, M.gold, .02), 0, .62, 0)); body.add(at(box(.88, .03, 1.1, M.alu), 0, .8, 0));
  body.add(at(box(.3, .1, .2, M.white), -.2, .86, .3)); body.add(at(cyl(.05, .05, .04, M.dark, 12), .25, .84, .35));
  part('cuerpo', 'Cuerpo', body, V3(0, -.4, 0), 'Una caja envuelta en manta dorada, con la computadora, las baterías y una pequeña fuente de calor de plutonio (RHU) que la mantiene tibia en las noches lunares de dos semanas, a −180 °C. Durante la noche el rover duerme: dobla un panel encima y baja el mástil.' + (two ? '' : ' Tras su segunda noche, en enero de 2014, Yutu dejó de moverse por una falla eléctrica; siguió hablando con la Tierra hasta 2016.'));
  const sol = new THREE.Group();
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * .44, .8, 0); w.rotation.z = s * (s < 0 ? .25 : -.15); w.add(flatShape([[0, -.5], [s * .95, -.5], [s * .95, .5], [0, .5]], M_CELLS, 0, .02)); w.add(at(box(.02, .03, 1.0, M.alu), 0, 0, 0)); sol.add(w); }
  part('solar', 'Dos alas solares', sol, V3(0, .6, 0), 'Dos paneles: de día dan electricidad; de noche, uno se dobla sobre el cuerpo como una tapa para guardar el calor. Igual que el Lunojod, pero con celdas solares modernas.');
  const mast = new THREE.Group(); mast.position.set(0, .82, -.42); mast.add(rod(V3(0, 0, 0), V3(0, .55, 0), .03, M.white)); mast.add(at(box(.36, .12, .14, M.white, .01), 0, .62, 0));
  for (const x of [-.12, .12]) { mast.add(at(cyl(.025, .025, .04, M.dark, 12), x, .64, -.08, Math.PI / 2)); mast.add(at(cyl(.016, .016, .01, M.lens, 12), x, .64, -.1, Math.PI / 2)); mast.add(at(cyl(.018, .018, .03, M.dark, 10), x * .6, .58, -.08, Math.PI / 2)); }
  mast.add(rod(V3(.16, .62, 0), V3(.3, .74, .05), .015, M.alu)); mast.add(at(new THREE.Mesh(new THREE.SphereGeometry(.1, 18, 6, 0, Math.PI * 2, 0, .9), Mt(0xf2f0ea, { side: THREE.DoubleSide })), .3, .78, .05, .4));
  part('mastil', 'Mástil, cámaras y antena', mast, V3(0, .6, -.3), 'Arriba van la cámara panorámica a color (PCAM) y las cámaras de navegación, que ven en 3D. La antena parabólica habla directo con la Tierra' + (two ? '... salvo que Yutu‑2 está en la cara oculta, donde la Tierra nunca se ve: sus señales van al módulo Chang\'e 4 y de ahí al satélite Queqiao, que flota detrás de la Luna.' : '.'));
  const sci = new THREE.Group();
  if (!two) { sci.add(rod(V3(.2, .5, -.55), V3(.2, .42, -.85), .02, M.alu)); sci.add(rod(V3(.2, .42, -.85), V3(.2, .2, -.95), .018, M.alu)); sci.add(at(box(.08, .08, .08, M.gold), .2, .16, -.96)); }
  else sci.add(at(box(.16, .1, .1, M.white), .25, .62, -.58));
  sci.add(at(box(.12, .08, .08, M.dark), -.2, .55, -.57)); sci.add(at(box(.5, .04, .3, M.dark), 0, .43, .3));
  part('ciencia', two ? 'Espectrómetro, ASAN y radar' : 'Brazo, espectrómetros y radar', sci, V3(0, -.2, -.5), two ? 'Al frente, un espectrómetro de luz visible e infrarroja (VNIS) para saber de qué está hecho el suelo, y el ASAN, un instrumento sueco que mide cómo el viento del Sol choca con la Luna. Abajo, un radar que ve capas enterradas: en el cráter Von Kármán halló material que parece venir del manto, de las profundidades de la Luna.' : 'Un brazo con un espectrómetro de rayos X (APXS) que se apoya en el suelo, un espectrómetro infrarrojo al frente y, abajo, el primer radar que miró bajo la superficie de la Luna: vio capas de antiguas coladas de lava.');
  const { wheels, susp } = rockerBogie(g, part, { WR: .15, X: .58, zF: -.5, zM: 0, zR: .5, PY: .45, PZ: -.1, BY: .32, BZ: .26, r: .03, wheelFn: () => plainWheel(.15, .15, 16),
    info: 'Seis ruedas de malla metálica con tacos, con suspensión rocker‑bogie como los rovers de la NASA. Velocidad máxima: 200 m por hora, menos que una tortuga apurada.' });
  shadows(g);
  return { group: g, parts, wheels, susp, WR: .15, geo: { X: .58, zF: -.5, zM: 0, zR: .5, lift: .02 } };
}

// Chang'e 3 (2013) y Chang'e 4 (2019): módulo dorado de 4 patas que baja a su rover por una rampa de dos rieles
function buildChangE(hf, n) {
  const g = new THREE.Group(), parts = [], four = n === 4;
  const part = (id, name, obj, dir, info) => { obj.userData.part = id; parts.push({ id, name, obj, dir, info, home: obj.position.clone() }); g.add(obj); return obj; };
  const h0 = hf(0, 0), gy = (x, z) => hf(x, z) - h0;
  const body = new THREE.Group(); const oct = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; oct.push([Math.cos(a) * 1.05, Math.sin(a) * 1.05]); }
  body.add(flatShape(oct, M.gold, 1.0, .85)); body.add(flatShape(oct.map(p => [p[0] * 1.01, p[1] * 1.01]), M.alu, 1.86, .03));
  body.add(at(cyl(.32, .55, .5, M.dark, 20), 0, .78, 0)); body.add(at(cyl(.45, .45, .04, M.aluDark, 20), 0, 1.0, 0));
  part('cuerpo', 'Cuerpo y motor', body, V3(0, -.4, 0), 'Debajo, un motor regulable de 7.500 newtons, el primero de China. Al bajar, la nave se detuvo flotando a unos 100 m, miró el suelo con un láser en 3D, eligió un lugar sin piedras y bajó despacio hasta unos pocos metros; ahí apagó el motor y cayó suave sobre sus patas. ' + (four ? 'Aterrizó el 3 de enero de 2019 en el cráter Von Kármán: el primer alunizaje en la cara oculta.' : 'Aterrizó el 14 de diciembre de 2013: el primer alunizaje suave en 37 años, desde Luna 24.'));
  const legs = new THREE.Group();
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), fx = c * 1.9, fz = s * 1.9, f = V3(fx, gy(fx, fz) + .1, fz);
    legs.add(rod(V3(c * .9, 1.5, s * .9), f, .055, M.alu)); legs.add(rod(V3(c * .95, 1.0, s * .95), f.clone().add(V3(0, .08, 0)), .035, M.aluDark)); legs.add(at(cyl(.3, .32, .07, M.alu, 20), fx, f.y - .07, fz)); }
  part('patas', 'Cuatro patas', legs, V3(0, -.3, 0), 'Cuatro patas con amortiguadores y platos de 60 cm. Están hechas para aguantar una pendiente de hasta 15° sin volcar.');
  const sol = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 1.05, 1.75, 0); w.rotation.z = s * -.15; w.add(flatShape([[0, -.75], [s * 1.6, -.75], [s * 1.6, .75], [0, .75]], M_CELLS, 0, .025)); sol.add(w); }
  part('solar', 'Paneles solares', sol, V3(0, .5, 0), 'Dos paneles grandes a los lados. De noche el módulo se apaga y lo mantiene tibio una fuente de calor de plutonio (RHU); cada amanecer lunar se vuelve a despertar solo.');
  const sci = new THREE.Group(); sci.add(rod(V3(.6, 1.87, .5), V3(.6, 2.6, .5), .03, M.alu)); sci.add(at(box(.24, .12, .14, M.white), .6, 2.66, .5)); sci.add(at(cyl(.03, .03, .02, M.lens, 10), .6, 2.66, .42, Math.PI / 2));
  let bio = null, sprout = null;
  if (!four) { sci.add(at(box(.35, .3, .3, M.white), -.55, 2.02, .5)); sci.add(at(cyl(.07, .07, .3, M.dark, 14), -.55, 2.25, .5, -.4)); sci.add(at(box(.22, .16, .2, M.gold), .1, 1.95, .7)); }
  else { for (const [a, l] of [[.3, 0], [2.4, 0], [4.4, 0]]) sci.add(rod(V3(Math.cos(a) * .7, 1.9, Math.sin(a) * .7), V3(Math.cos(a) * 2.2, 3.4, Math.sin(a) * 2.2), .01, M.gold));
    bio = new THREE.Group(); bio.position.set(-.5, 1.88, .55); bio.add(at(cyl(.08, .08, .18, M.white, 18), 0, .09, 0)); const win = at(cyl(.06, .06, .002, new THREE.MeshPhysicalMaterial({ color: 0x9fd0ff, transparent: true, opacity: .5, roughness: .05 }), 16), 0, .182, 0); bio.add(win);
    sprout = new THREE.Group(); sprout.add(at(cyl(.003, .003, .05, Mt(0x6fbf4a), 6), 0, .025, 0)); sprout.add(at(new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), Mt(0x7fd05a)), .01, .05, 0)); sprout.position.set(0, .13, 0); bio.add(sprout); sci.add(bio); Object.assign(g.userData, { bio, sprout });
    sci.add(at(box(.2, .14, .16, M.gold), .1, 1.95, .7)); }
  part('ciencia', four ? 'Cámara, radio, LND y la minibiosfera' : 'Cámara, telescopio y cámara ultravioleta', sci, V3(0, .6, .3), four ? 'Tres antenas de 5 m escuchan las ondas de radio del Sol y del universo desde el lugar más silencioso del sistema solar: la Tierra queda tapada. El LND, alemán, midió la radiación en el suelo: 2 a 3 veces más que en la Estación Espacial. Y el cilindro blanco es una minibiosfera de 3 kg con semillas de algodón, papa y colza, levadura y huevos de mosca: el algodón brotó, la primera planta en crecer en la Luna, pero murió al llegar la noche.' : 'La cámara del mástil gira 360°. El tubo inclinado es el primer telescopio que funcionó desde la Luna: miró estrellas y galaxias en luz ultravioleta durante años, sin aire que lo moleste. La caja dorada es una cámara ultravioleta que fotografió la «envoltura» de gas cargado que rodea a la Tierra.');
  // rampa de dos rieles y el rover
  const ramp = new THREE.Group(); ramp.position.set(0, 1.88, -1.0); const rails = new THREE.Group(); ramp.add(rails);
  const RL = Math.hypot(1.88 - gy(0, -4.1), 3.1); for (const x of [-.32, .32]) { rails.add(at(box(.08, .05, RL, M.alu), x, 0, -RL / 2)); rails.add(at(box(.04, .12, RL, M.aluDark), x + Math.sign(x) * .05, .05, -RL / 2)); }
  part('rampa', 'Rampa', ramp, V3(0, .2, -.6), 'Dos rieles que se despliegan desde el borde del módulo hasta el suelo. El rover baja por ellos de frente y muy despacio. ' + (four ? 'Yutu‑2 tocó el suelo de la cara oculta unas 12 horas después del alunizaje.' : 'Yutu bajó el 15 de diciembre de 2013, y después el rover y el módulo se sacaron fotos uno al otro.'));
  const rv = buildYutu(four, true); rv.group.scale.setScalar(.92); g.add(rv.group); const rvG = rv.group;
  const RP = V3(0, 1.88 + .05, -.15), slope = Math.atan2(1.88 - gy(0, -4.1), 3.1), rampEnd = V3(0, gy(0, -4.1) + .02, -4.1);
  const T = 40, tmp = V3();
  function act(time) {
    const t = time % T, dep = sm(2, 6, t); rails.rotation.x = -dep * slope; rails.scale.z = .35 + dep * .65;
    let step = t < 2 ? 0 : t < 6 ? 1 : t < 16 ? 2 : t < 26 ? 3 : 4, ry = 0, px, py, pz, pitch = 0;
    const u1 = sm(7, 15, t), u2 = sm(15, 20, t), u3 = sm(20, 25, t);
    if (t < 7) { px = 0; py = RP.y; pz = RP.z; }
    else if (u1 < 1) { const s0 = Math.min(1, u1 * 1.25), z0 = RP.z - .85; if (s0 < .2) { pz = RP.z - s0 * 5 * .85; py = RP.y; } else { const f = (s0 - .2) / .8; pz = z0 - f * 3.0; py = RP.y - f * (RP.y - rampEnd.y); pitch = slope; } px = 0; }
    else { pz = -4.1 - u2 * 2.2; px = u3 * 1.6; py = gy(px, pz) + .02; ry = -u3 * 2.2; }
    rvG.position.set(px, py, pz); rvG.rotation.set(-pitch, ry, 0, 'YXZ');
    rv.wheels.forEach(w => w.obj.rotation.x = -pz * 6);
    if (sprout) { const sp = sm(22, 30, t) * (1 - sm(36, 38, t)); sprout.scale.setScalar(Math.max(.01, sp)); sprout.visible = sp > .02; }
    const kv = four ? [['Rover', t < 7 ? 'sobre el módulo' : t < 15 ? 'bajando por la rampa' : 'en el suelo de la cara oculta'], ['Algodón en la minibiosfera', t < 22 ? 'semilla' : t < 36 ? 'brotó (día 9)' : 'murió con el frío de la noche (−52 °C afuera)'], ['Enlace con la Tierra', 'por el satélite Queqiao, detrás de la Luna'], ['Radiación en el suelo', '2–3 veces la de la Estación Espacial']]
      : [['Rover', t < 7 ? 'sobre el módulo' : t < 15 ? 'bajando por la rampa' : 'en el Mar de las Lluvias'], ['Fotos mutuas', t < 26 ? '—' : 'el rover fotografía al módulo'], ['Telescopio ultravioleta', 'mirando estrellas'], ['Tierra en el cielo', 'alta, hacia el sur']];
    return { step, kv, scan: t > 26 ? { f: Math.min(1, (t - 26) / 12), cycle: Math.floor(time / T), pos: V3(rvG.position.x, rvG.position.y + 1.4, rvG.position.z), look: V3(0, 1.2, 0) } : null };
  }
  function reset() { rails.rotation.x = 0; rails.scale.z = .35; rvG.position.copy(RP); rvG.rotation.set(0, 0, 0); if (sprout) { sprout.visible = true; sprout.scale.setScalar(1); } }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Surveyor 3 (1967): rebotó dos veces, cavó la primera zanja con una pala y en 1969 lo visitaron Conrad y Bean del Apolo 12
function buildSurveyor(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const frame = new THREE.Group(), P = [];
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 2; P.push(V3(Math.cos(a) * .62, .55, Math.sin(a) * .62)); }
  for (let k = 0; k < 3; k++) { frame.add(rod(P[k], P[(k + 1) % 3], .025, M.alu)); frame.add(rod(P[k], V3(0, 1.45, 0), .022, M.alu)); }
  frame.add(at(cyl(.06, .06, .3, M.dark, 12), 0, .5, 0)); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 6; frame.add(at(cyl(.035, .05, .14, M.dark, 10), Math.cos(a) * .45, .45, Math.sin(a) * .45)); kit.addFlame(Math.cos(a) * .45, .38, Math.sin(a) * .45, 1); }
  frame.add(at(box(.42, .3, .32, Mt(0xf4f2ec, { roughness: .4 })), .38, .82, .05)); frame.add(at(box(.36, .26, .3, Mt(0xf4f2ec, { roughness: .4 })), -.36, .8, .1));
  part('marco', 'Marco y compartimentos', frame, V3(0, -.3, 0), 'Un trípode de tubos de aluminio de solo 296 kg al llegar. Las dos cajas blancas guardan la electrónica y las baterías: el blanco refleja el Sol lunar, que calienta el suelo a más de 100 °C. Abajo, tres motores vernier pequeños para la bajada final.');
  const legs = new THREE.Group();
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), fx = c * 1.55, fz = s * 1.55, f = V3(fx, gy(fx, fz) + .08, fz);
    legs.add(rod(P[k], f, .03, M.alu)); legs.add(rod(V3(c * .3, .4, s * .3), f.clone().add(V3(0, .05, 0)), .02, M.aluDark)); legs.add(at(cyl(.15, .17, .07, M.alu, 16), fx, f.y - .05, fz)); }
  part('patas', 'Patas', legs, V3(0, -.2, 0), 'Tres patas con amortiguadores y platos que se aplastan. Al llegar, los motores no se apagaron a 4 m como debían: la Surveyor 3 rebotó dos veces, una hasta unos 11 m de alto, antes de quedarse quieta.');
  const mast = new THREE.Group(); mast.add(rod(V3(0, 1.45, 0), V3(0, 2.6, 0), .025, M.alu)); mast.add(at(box(.9, .02, .7, M.solar), .1, 2.35, -.2, -.5)); mast.add(at(box(.6, .02, .6, Mt(0xdedad0)), -.1, 2.7, .2, .7));
  part('mastil', 'Panel solar y antena plana', mast, V3(0, .5, 0), 'Arriba, un panel solar que giraba para seguir al Sol y una antena plana que apuntaba a la Tierra. Funcionó solo hasta la primera noche lunar: el 3 de mayo de 1967 se apagó y el frío no la dejó despertar.');
  const camG = new THREE.Group(); camG.position.set(.15, .95, -.5); camG.add(at(cyl(.08, .08, .45, Mt(0xd8d8d2, { metalness: .5 }), 16), 0, .22, 0)); camG.add(at(cyl(.1, .08, .14, M.dark, 16), 0, .5, 0)); camG.add(at(box(.1, .1, .02, Mt(0x9ab0c8, { metalness: .9, roughness: .05 })), 0, .5, -.07, -.6));
  part('camara', 'Cámara de TV', camG, V3(.3, .4, -.3), 'Una cámara de televisión apuntando hacia arriba a un espejo que gira: así miraba alrededor. Mandó 6.315 fotos en dos semanas. En 1969 los astronautas Conrad y Bean la cortaron y la trajeron a la Tierra: hoy está en un museo.');
  const arm = new THREE.Group(); arm.position.set(-.3, .7, -.45); const tongs = new THREE.Group(); arm.add(tongs);
  for (let i = 0; i < 6; i++) { const a = at(box(.02, .012, .32, M.alu), 0, 0, -i * .25 - .14, 0, .25 * (i % 2 ? 1 : -1)); tongs.add(a); }
  const scoop = at(box(.12, .07, .1, M.aluDark), 0, -.05, -1.6); tongs.add(scoop);
  part('pala', 'Pala de muestreo', arm, V3(-.3, .2, -.4), 'Un brazo de tijera (como esos juguetes que se estiran) con una pala de 12 cm. Fue la primera vez que se cavó en la Luna: hizo cuatro zanjas de hasta 18 cm y probó lo firme que era el suelo, para saber si aguantaría a los astronautas.');
  const trench = at(box(.13, .025, 1, Mt(0x46443f, { roughness: 1 })), -.4, gy(-.4, -1.6) - .005, 0); g.add(trench);
  const prints = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .006, .28), Mt(0x5a5853, { roughness: 1 }), 40), pm = new THREE.Matrix4(); prints.count = 0; g.add(prints);
  { let n = 0; for (let k = 0; k < 40; k++) { const a = -1.2 + k * .09, r = 2.4 + Math.sin(k * 1.7) * .3, x = Math.cos(a) * r + (k % 2 ? .15 : -.15), z = Math.sin(a) * r - 1.5; pm.compose(V3(x, gy(x, z) + .004, z), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), -a), V3(1, 1, 1)); prints.setMatrixAt(n++, pm); } prints.userData.n = n; }
  const T = 40;
  function act(time, env) {
    const t = time % T; kit.reset(); let step, y = 0;
    if (t < 7) { y = t < 1.2 ? 5 - 4.2 * t : t < 3.6 ? 3.9 * Math.sin((t - 1.2) / 2.4 * Math.PI) : t < 5 ? 1.2 * Math.sin((t - 3.6) / 1.4 * Math.PI) : 0;
      y = Math.max(0, y); kit.flame.position.set(0, y, 0); kit.flames.forEach(f => { f.visible = t < 4.8; f.material.opacity = .7 * flick(t); }); step = 0; }
    else step = t < 18 ? 1 : t < 25 ? 2 : 3;
    inner.position.y = y;
    const ext = sm(8, 10, t) * (1 - sm(16, 17.5, t)); tongs.scale.z = .25 + .75 * ext; tongs.rotation.x = -ext * .35;
    const dig = sm(10.5, 15, t), len = Math.max(.001, dig * .6); trench.scale.z = len; trench.position.z = -1.35 - len / 2; trench.visible = len > .01;
    const night = sm(18, 20, t) * (1 - sm(24, 26, t)); if (env && env.sun) env.sun.intensity = 3.2 * (1 - night * .97);
    const gone = t > 26; camG.visible = arm.visible = !gone; prints.count = gone ? Math.min(prints.userData.n, Math.floor((t - 26) * 6)) : 0;
    return { step, look: Math.max(1, y * .9 + 1), kv: [['Altura', t < 7 ? `${(y / .35).toFixed(0)} m` : 'en el suelo'], ['Pala', t < 8 ? 'guardada' : gone ? 'se la llevaron a la Tierra' : dig > 0 ? `zanja de ${Math.round(dig * 18)} cm de hondo` : 'estirándose'], ['Luz', night > .5 ? 'noche lunar: no despertará' : 'día lunar'], ['Visitantes', gone ? 'Conrad y Bean, del Apolo 12 (19 nov 1969)' : '—']] };
  }
  function reset() { kit.reset(); inner.position.set(0, 0, 0); camG.visible = arm.visible = true; prints.count = 0; tongs.scale.z = .25; tongs.rotation.x = 0; trench.visible = false; }
  shadows(g); prints.castShadow = false; reset();
  return { group: g, parts, act, reset };
}

// Luna 9 (1966): una pelota de 58 cm que rebotó en bolsas de aire, abrió cuatro pétalos y mandó las primeras fotos desde el suelo de la Luna
function buildLuna9(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const ball = new THREE.Group(); ball.add(at(new THREE.Mesh(new THREE.SphereGeometry(.29, 28, 18), Mt(0xbfbdb6, { metalness: .6, roughness: .3 })), 0, .29, 0)); ball.add(at(cyl(.3, .3, .03, M.aluDark, 28), 0, .3, 0));
  part('esfera', 'La pelota', ball, V3(0, .2, 0), 'La «estación lunar automática»: una esfera de 58 cm y 99 kg con la radio, las baterías y el calentador. Lo pesado va abajo, como un muñeco porfiado: rodara como rodara, quedaba derecha.');
  const pet = new THREE.Group(), petals = [];
  for (let k = 0; k < 4; k++) { const hinge = new THREE.Group(); hinge.rotation.y = -k / 4 * Math.PI * 2; const p = new THREE.Group(); p.position.set(.27, .3, 0); hinge.add(p);
    const sh = new THREE.Shape(); sh.moveTo(0, -.22); sh.quadraticCurveTo(.5, -.18, .62, 0); sh.quadraticCurveTo(.5, .18, 0, .22); sh.lineTo(0, -.22); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .015, bevelEnabled: false }), Mt(0xd9d6cc, { metalness: .5, roughness: .4 })); m.rotation.x = -Math.PI / 2; p.add(m); pet.add(hinge); petals.push(p); }
  part('petalos', 'Cuatro pétalos', pet, V3(0, -.1, 0), 'Cuatro pétalos cubrían la mitad de arriba. Unos 4 minutos después de llegar se abrieron: enderezaron la pelota y dejaron libres la cámara y las antenas.');
  const ants = new THREE.Group(), antM = []; for (let k = 0; k < 4; k++) { const h = new THREE.Group(); h.position.set(0, .5, 0); h.rotation.y = -k / 4 * Math.PI * 2 - Math.PI / 4; h.add(at(cyl(.006, .006, .75, M.alu, 6), .375, 0, 0, 0, 0, Math.PI / 2)); ants.add(h); antM.push(h); }
  part('antenas', 'Antenas', ants, V3(0, .4, 0), 'Cuatro antenas de varilla que se abren como resortes. Por ellas salieron 7 sesiones de radio, más de 8 horas en total, hasta que se agotaron las baterías el 6 de febrero de 1966.');
  const cam = new THREE.Group(); cam.add(at(cyl(.045, .05, .2, Mt(0x9aa0a6, { metalness: .6 }), 14), 0, .62, 0)); cam.add(at(cyl(.055, .055, .06, M.dark, 14), 0, .75, 0)); cam.add(at(box(.05, .05, .01, Mt(0x9ab0c8, { metalness: .9, roughness: .05 })), 0, .75, -.05, -.6));
  part('camara', 'Cámara panorámica', cam, V3(0, .5, -.2), 'Un espejo que gira arma la foto en tiras verticales, de a una. Mandó 9 imágenes, entre ellas 5 panorámicas con piedras a pocos metros y el horizonte a 1,4 km. En Inglaterra, el radiotelescopio de Jodrell Bank captó la señal, se dio cuenta de que era el formato de fax de los periódicos y las publicó antes que la propia URSS.');
  // la nave de descenso, que lleva la pelota y se estrella al lado
  const bus = new THREE.Group(); bus.add(at(new THREE.Mesh(new THREE.SphereGeometry(.45, 20, 14), Mt(0x9a9890, { metalness: .5 })), 0, .9, 0)); bus.add(at(cyl(.2, .35, .5, M.dark, 16), 0, .35, 0)); for (const s of [-1, 1]) bus.add(at(box(.35, .5, .35, M.gold), s * .6, .9, 0)); bus.add(at(new THREE.Mesh(new THREE.SphereGeometry(.29, 18, 12), Mt(0xbfbdb6, { metalness: .6 })), 0, 1.6, 0));
  bus.visible = false; g.add(bus); kit.addFlame(0, .1, 0, 3);
  const bag = new THREE.Group(); for (const s of [-1, 1]) bag.add(at(new THREE.Mesh(new THREE.SphereGeometry(.65, 20, 14, 0, Math.PI), Mt(0xe0d8c4, { roughness: .9, side: THREE.DoubleSide })), 0, 0, 0, 0, s > 0 ? 0 : Math.PI)); bag.visible = false; g.add(bag);
  const T = 40;
  function pose(o) { petals.forEach(p => p.rotation.z = (1 - o) * 1.45); antM.forEach(h => h.rotation.z = (1 - Math.min(1, o * 1.3)) * -1.3 + .15); }
  function act(time) {
    const t = time % T; kit.reset(); let step, look = 1.2;
    if (t < 5) { const y = 10 - t * 1.9; bus.visible = true; bus.position.set(0, y, -2); kit.flame.position.set(0, y, -2); kit.flames[0].visible = true; kit.flames[0].material.opacity = .8 * flick(t); inner.visible = false; bag.visible = false; step = 0; look = y * .8 + 1; }
    else if (t < 10) { const u = t - 5; bus.visible = u < 1.2; if (bus.visible) bus.position.set(u * 3, .5 + (1 - u) * 1.2, -2 - u * 2); if (u > 1) kit.impact(u - 1.0, .7, 0), kit.crater.position.set(3.6, kit.crater.position.y, -4.4), kit.dust.position.set(3.6, 0, -4.4);
      const hb = Math.abs(Math.sin(u * 2.6)) * 1.6 * Math.exp(-u * .7); bag.visible = true; bag.position.set(-u * .5, .65 + hb, -2 + u * .4); bag.rotation.z = -u * 2; inner.visible = false; step = 1; look = 1 + hb * .6; }
    else { bag.visible = t < 11.5; if (bag.visible) { const u = t - 10; bag.position.set(-2.5 - u * 2, .65 + u, -.5); bag.scale.setScalar(1 + u * .3); } else bag.scale.setScalar(1); inner.visible = true; step = t < 14 ? 2 : t < 30 ? 3 : 4; }
    const o = sm(11.5, 13.5, t); pose(o); inner.rotation.z = t > 10 ? (1 - sm(10, 11.5, t)) * .9 : 0;
    return { step, look, scan: t > 15 ? { f: Math.min(1, (t - 15) / 14), cycle: Math.floor(time / T), pos: V3(0, .78, -.1), look: V3(1.5, gy(1.5, -3), -3) } : null,
      kv: [['Velocidad al tocar', t < 5 ? 'frenando con el retrocohete' : t < 10 ? 'unos 54 km/h, dentro de la bolsa' : '0'], ['Pétalos', o < .02 ? 'cerrados' : o < .98 ? 'abriéndose' : 'abiertos'], ['Foto', t < 15 ? '—' : t < 29 ? 'llegando tira por tira' : '¡primera foto desde el suelo de la Luna!'], ['Jodrell Bank (Inglaterra)', t < 15 ? '—' : 'también la está recibiendo']] };
  }
  function reset() { kit.reset(); inner.visible = true; inner.rotation.set(0, 0, 0); bus.visible = bag.visible = false; pose(1); kit.crater.position.x = 0; kit.dust.position.set(0, 0, 0); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// ======================= Luna (tanda 2): traer rocas (Luna 16, Chang'e 5 y 6) y los nuevos (Chandrayaan‑3, SLIM, Odysseus) =======================
// etapa de ascenso que despega: sube con su llama y se va
function liftoff(kit, obj, home, t, t0, flameY = 0) { const u = Math.max(0, t - t0); obj.position.set(home.x, home.y + (u > 0 ? .5 * 1.8 * u * u : 0), home.z); obj.visible = u < 6; if (u > 0 && u < 6) { kit.flame.position.set(home.x, obj.position.y + flameY, home.z); kit.flames[0].visible = true; kit.flames[0].material.opacity = .85 * flick(t); } return u; }

// Luna 16 (1970): taladro de 35 cm, 101 g de tierra y un cohete que la trajo a Kazajistán
function buildLuna16(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const base = new THREE.Group(); base.add(at(cyl(.75, .75, .5, Mt(0x8f969c, { metalness: .5 }), 8), 0, .95, 0));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; base.add(at(new THREE.Mesh(new THREE.SphereGeometry(.38, 18, 12), Mt(0xb8bcc0, { metalness: .6 })), Math.cos(a) * .75, .72, Math.sin(a) * .75)); base.add(rod(V3(Math.cos(a) * .5, .9, Math.sin(a) * .5), V3(Math.cos(a) * 1.5, gy(Math.cos(a) * 1.5, Math.sin(a) * 1.5) + .08, Math.sin(a) * 1.5), .04, M.alu)); base.add(at(cyl(.18, .2, .05, M.alu, 14), Math.cos(a) * 1.5, gy(Math.cos(a) * 1.5, Math.sin(a) * 1.5) + .03, Math.sin(a) * 1.5)); }
  base.add(at(cyl(.2, .35, .35, M.dark, 14), 0, .55, 0));
  part('base', 'Etapa de descenso', base, V3(0, -.4, 0), 'La parte de abajo: cuatro tanques esféricos, cuatro patas, el radar y los motores para alunizar. Después sirve de plataforma de lanzamiento para la etapa de arriba. Pesaba 1.880 kg al llegar.');
  const asc = new THREE.Group(); asc.position.set(0, 1.2, 0); asc.add(at(cyl(.45, .45, .7, Mt(0xa8acb0, { metalness: .55 }), 20), 0, .35, 0)); asc.add(at(cyl(.15, .25, .2, M.dark, 12), 0, -.02, 0)); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; asc.add(at(new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), Mt(0xc0c4c8, { metalness: .6 })), Math.cos(a) * .42, .35, Math.sin(a) * .42)); }
  asc.add(at(cyl(.08, .08, .3, M.alu, 8), 0, .85, 0)); const cap = at(new THREE.Mesh(new THREE.SphereGeometry(.25, 20, 14), Mt(0x7a6a58, { roughness: .7 })), 0, 1.15, 0); asc.add(cap); kit.addFlame(0, -.1, 0, 1.6);
  part('ascenso', 'Cohete de regreso y cápsula', asc, V3(0, .8, 0), 'Un cohete pequeño con una pelota de 50 cm arriba: la cápsula. Despegó 26 horas después de alunizar, viajó 3 días directo hacia la Tierra sin entrar en órbita, y la cápsula cayó en paracaídas en Kazajistán el 24 de septiembre de 1970.');
  const arm = new THREE.Group(); arm.position.set(.65, 1.15, -.2); const boom = new THREE.Group(); arm.add(boom); boom.add(rod(V3(0, 0, 0), V3(0, 0, -1.1), .03, M.alu)); boom.add(at(cyl(.06, .06, .3, M.dark, 12), 0, 0, -1.1)); const bit = at(cyl(.02, .02, .4, M.alu, 8), 0, -.25, -1.1); boom.add(bit);
  part('taladro', 'Brazo con taladro', arm, V3(.6, .3, -.3), 'Un brazo que baja hasta el suelo, taladra 35 cm y saca un tubo con tierra. Después gira por encima del módulo y mete la muestra en la cápsula: todo sin una sola persona, por primera vez en la historia.');
  const T = 34;
  function act(time) {
    const t = time % T; kit.reset(); let step;
    const down = sm(1, 4, t) * (1 - sm(10, 13, t)), up = sm(10, 14, t);
    boom.rotation.x = -down * 1.05 + up * 2.6; bit.rotation.y = t > 4 && t < 9.5 ? t * 30 : 0; bit.position.y = -.25 - (t > 4 && t < 9.5 ? sm(4, 9.5, t) * .2 : t >= 9.5 && t < 10 ? .2 : 0);
    const u = liftoff(kit, asc, V3(0, 1.2, 0), t, 18, -.1);
    step = t < 4 ? 0 : t < 10 ? 1 : t < 15 ? 2 : t < 18 ? 3 : 4;
    return { step, look: Math.max(1.2, Math.min(18, asc.position.y * .9)), kv: [['Taladro', t < 4 ? '—' : t < 9.5 ? `${Math.round(sm(4, 9.5, t) * 35)} cm` : '35 cm (lo máximo: llegó a roca)'], ['Muestra', t < 14 ? '—' : '101 g en la cápsula'], ['Cohete de regreso', t < 18 ? 'esperando' : u < 6 ? '¡despegó! (21 sep 1970, 07:43 UTC)' : 'rumbo a la Tierra: 3 días'], ['La etapa de abajo', 'se queda para siempre en el Mar de la Fecundidad']] };
  }
  function reset() { kit.reset(); asc.position.set(0, 1.2, 0); asc.visible = true; boom.rotation.x = 0; bit.position.y = -.25; }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Chang'e 5 (2020) y Chang'e 6 (2024): pala, taladro, bandera y un cohete que lleva las muestras a un orbitador
function buildChangE56(hf, n) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf), six = n === 6;
  const body = new THREE.Group(); const oct = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; oct.push([Math.cos(a) * 1.1, Math.sin(a) * 1.1]); }
  body.add(flatShape(oct, M.gold, .9, .8)); body.add(flatShape(oct.map(p => [p[0] * 1.01, p[1] * 1.01]), M.alu, 1.7, .03)); body.add(at(cyl(.35, .55, .5, M.dark, 20), 0, .7, 0));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), fx = c * 2.0, fz = s * 2.0, f = V3(fx, gy(fx, fz) + .1, fz); body.add(rod(V3(c * .95, 1.4, s * .95), f, .055, M.alu)); body.add(at(cyl(.3, .32, .07, M.alu, 20), fx, f.y - .07, fz)); }
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 1.1, 1.6, .2); w.rotation.z = s * -.2; w.add(flatShape([[0, -.6], [s * 1.5, -.6], [s * 1.5, .6], [0, .6]], M_CELLS, 0, .025)); body.add(w); }
  part('modulo', 'Módulo de alunizaje', body, V3(0, -.4, 0), (six ? 'Aterrizó el 1 de junio de 2024 en la cuenca Apolo, en la cara oculta, dentro de la cuenca Polo Sur‑Aitken, el cráter más grande y viejo de la Luna. Llevaba instrumentos de Francia, Italia y Suecia, y un satélite pequeño de Pakistán.' : 'Aterrizó el 1 de diciembre de 2020 al este del Mons Rümker, sobre lavas jóvenes de solo unos 2.000 millones de años, mucho más nuevas que las del Apolo.') + ' Es el doble de grande que el Chang\'e 3 porque carga su propio cohete.');
  const asc = new THREE.Group(); asc.position.set(-.1, 1.73, -.1); asc.add(at(cyl(.55, .6, .5, Mt(0xe6e2d6, { roughness: .5 }), 16), 0, .25, 0)); asc.add(at(cyl(.4, .55, .3, M.gold, 16), 0, .65, 0)); asc.add(at(cyl(.15, .15, .2, M.alu, 12), 0, .9, 0)); const cont = at(cyl(.12, .12, .14, Mt(0x5a5a60, { metalness: .7 }), 14), 0, 1.07, 0); asc.add(cont); kit.addFlame(0, 0, 0, 2);
  part('ascenso', 'Cohete ascensor', asc, V3(0, .8, 0), 'El ascensor recibe el frasco con las muestras, despega desde la Luna y se acopla en órbita con el orbitador, que pasa el frasco a la cápsula de regreso. Fue el primer acoplamiento robótico en órbita lunar' + (six ? '; con Chang\'e 6, el primer despegue desde la cara oculta.' : '.'));
  const arm = new THREE.Group(); arm.position.set(.9, 1.7, -.6); const a1 = new THREE.Group(); arm.add(a1); a1.add(rod(V3(0, 0, 0), V3(0, 0, -1.4), .04, M.alu)); const a2 = new THREE.Group(); a2.position.z = -1.4; a1.add(a2); a2.add(rod(V3(0, 0, 0), V3(0, 0, -1.2), .035, M.alu)); a2.add(at(box(.18, .14, .16, M.aluDark), 0, -.05, -1.25));
  part('brazo', 'Brazo con pala', arm, V3(.6, .3, -.6), 'Un brazo de 3,6 m con dos palas en la punta: toma tierra en varios lugares alrededor del módulo y la mete en el frasco del ascensor. Las cámaras en la Tierra miraban cada palada.');
  const drill = new THREE.Group(); drill.position.set(-.95, .9, -.6); drill.add(at(box(.2, 1.0, .2, M.white), 0, .1, 0)); const bit = at(cyl(.025, .025, .9, M.alu, 8), 0, -.3, 0); drill.add(bit);
  part('taladro', 'Taladro', drill, V3(-.6, -.2, -.4), six ? 'Taladra unos 2 m y envuelve el tubo de tierra en una bolsa, para guardar las capas en orden. En total trajo 1.935 g: las primeras rocas de la cara oculta.' : 'Debía taladrar 2 m, pero encontró roca dura y llegó a 1 m. En total trajo 1.731 g: las primeras rocas lunares en 44 años.');
  const flag = new THREE.Group(); flag.position.set(.3, 1.73, .75); const fpole = at(cyl(.012, .012, .6, M.alu, 6), 0, .3, 0); flag.add(fpole); const cloth = at(box(.5, .33, .01, Mt(0xd62828, { roughness: .7 })), .25, .5, 0); flag.add(cloth); for (const [x, y] of [[.1, .58]]) flag.add(at(box(.07, .07, .012, Mt(0xffd400)), x, y, 0));
  part('bandera', 'Bandera', flag, V3(0, .4, .4), six ? 'Una bandera hecha de fibra de basalto, una roca volcánica hilada, para que aguante la radiación del Sol en la Luna.' : 'La primera bandera de tela desplegada por China en la Luna: un brazo la sacó como un cartel. Las banderas del Apolo, en cambio, ya están blancas por el Sol.');
  let rover = null; if (six) { rover = new THREE.Group(); rover.add(at(box(.25, .12, .2, M.white), 0, .1, 0)); for (const [x, z] of [[-.13, -.08], [.13, -.08], [-.13, .08], [.13, .08]]) rover.add(at(cyl(.04, .04, .03, M.dark, 10), x, .04, z, 0, 0, Math.PI / 2)); rover.add(at(cyl(.02, .02, .02, M.lens, 8), 0, .12, -.11, Math.PI / 2)); rover.position.set(1.0, 1.73, .4); g.add(rover); }
  const T = 40;
  function act(time) {
    const t = time % T; kit.reset(); let step;
    const scoopPh = Math.floor(Math.min(2.99, Math.max(0, (t - 1) / 4))), sp = ((t - 1) / 4) % 1, inScoop = t > 1 && t < 13;
    const reach = inScoop ? Math.sin(sp * Math.PI) : sm(13, 14, t) * (1 - sm(15.5, 16.5, t)) * .5; a1.rotation.y = inScoop ? .4 - scoopPh * .5 : -.2; a1.rotation.x = -reach * .55 + (t > 13 && t < 16.5 ? .6 : 0); a2.rotation.x = -reach * .9;
    bit.position.y = -.3 - sm(17, 22, t) * (1 - sm(23, 24, t)) * .8; bit.rotation.y = t > 17 && t < 22 ? t * 25 : 0;
    flag.rotation.y = 0; cloth.scale.x = Math.max(.02, sm(24, 26, t)); cloth.position.x = .25 * cloth.scale.x; flag.visible = t > 23.5;
    if (rover) { const d = sm(26, 28, t), w = sm(28, 30, t); rover.visible = t > 26 && t < 38; rover.position.set(1.0 + d * .6 + w * 1.4, 1.73 * (1 - d) + gy(2.5, 1.6) * d, .4 + d * .6 + w * 1.6); rover.rotation.y = -w * 2.4; }
    const u = liftoff(kit, asc, V3(-.1, 1.73, -.1), t, six ? 31 : 28, 0);
    step = t < 13 ? 0 : t < 17 ? 1 : t < 24 ? 2 : t < (six ? 31 : 28) ? 3 : 4;
    return { step, look: Math.max(1.5, Math.min(18, asc.position.y * .9)), scan: six && t > 29.5 && t < 31 + .1 ? { f: Math.min(1, (t - 29.5) / 1.5), cycle: Math.floor(time / T), pos: V3(rover.position.x, rover.position.y + .15, rover.position.z), look: V3(0, 1.4, 0) } : null,
      kv: [['Pala', t < 13 ? `palada ${scoopPh + 1} de varias` : 'terminado'], ['Taladro', t < 17 ? '—' : `${(sm(17, 22, t) * (six ? 2 : 1)).toFixed(1).replace('.', ',')} m`], ['Muestras', `${six ? '1.935' : '1.731'} g en total`], ['Ascensor', u > 0 ? (u < 6 ? '¡despegó!' : 'en órbita, buscando al orbitador') : 'cargando el frasco']] };
  }
  function reset() { kit.reset(); asc.position.set(-.1, 1.73, -.1); asc.visible = true; a1.rotation.set(-.2, 0, 0); a2.rotation.set(0, 0, 0); cloth.scale.x = 1; cloth.position.x = .25; flag.visible = true; bit.position.y = -.3; if (rover) { rover.position.set(1.0, 1.73, .4); rover.rotation.y = 0; rover.visible = true; } }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Chandrayaan‑3 (2023): el módulo Vikram y el rover Pragyan, cerca del polo sur; al final Vikram da un saltito de 40 cm
function buildVikram(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const body = new THREE.Group(); body.add(at(box(1.6, 1.0, 1.6, M.gold, .04), 0, 1.05, 0)); body.add(at(box(1.62, .05, 1.62, M.alu), 0, 1.57, 0));
  for (let k = 0; k < 4; k++) { const x = k % 2 ? .55 : -.55, z = k > 1 ? .55 : -.55; body.add(at(cyl(.08, .14, .22, M.dark, 12), x, .45, z)); kit.addFlame(x, .34, z, 1.1); }
  body.add(at(box(1.4, .02, 1.0, M.solar), 0, 1.25, .82, Math.PI / 2 - .2)); body.add(at(cyl(.15, .15, .3, M.white, 12), .5, 1.75, .4)); body.add(at(box(.2, .15, .2, M.dark), -.5, 1.68, .45));
  part('vikram', 'Módulo Vikram', body, V3(0, .4, 0), 'Vikram (1.726 kg) se llama así por Vikram Sarabhai, padre del programa espacial de la India. Tiene cuatro motores de 800 N y un panel solar en un costado. El 23 de agosto de 2023 fue el primero en alunizar cerca del polo sur, en un lugar que la India llamó «Punto Shiv Shakti».');
  const legs = new THREE.Group(); for (let k = 0; k < 4; k++) { const x = k % 2 ? 1 : -1, z = k > 1 ? 1 : -1, fx = x * 1.4, fz = z * 1.4, f = V3(fx, gy(fx, fz) + .08, fz); legs.add(rod(V3(x * .78, .9, z * .78), f, .05, M.alu)); legs.add(at(cyl(.2, .22, .06, M.alu, 16), fx, f.y - .05, fz)); }
  part('patas', 'Patas reforzadas', legs, V3(0, -.3, 0), 'Las patas se reforzaron después del choque del Chandrayaan‑2 en 2019, para aguantar llegar a 3 m/s y de lado.');
  const sci = new THREE.Group(); const ch = new THREE.Group(); ch.position.set(-.55, 1.0, -.82); ch.add(rod(V3(0, 0, 0), V3(-.3, -.5, -.3), .02, M.alu)); const probe = at(cyl(.015, .015, .2, M.alu, 8), -.3, -.6, -.3); ch.add(probe); sci.add(ch); sci.add(at(box(.15, .1, .15, M.white), .6, .55, -.82));
  part('ciencia', 'ChaSTE, ILSA y RAMBHA', sci, V3(0, .2, -.5), 'ChaSTE clavó un termómetro con 10 sensores en el suelo, 10 cm adentro: arriba el suelo estaba a 70 °C y apenas 8 cm abajo, a −10 °C. ILSA, un sismómetro, sintió un posible temblor lunar, y RAMBHA midió el gas cargado sobre el suelo.');
  const ramp = new THREE.Group(); ramp.position.set(0, .7, -.82); const rplate = at(box(.75, .03, 1.2, M.alu), 0, 0, -.6); ramp.add(rplate); part('rampa', 'Rampa', ramp, V3(0, .2, -.6), 'Una rampa de dos piezas que baja del costado del módulo para que salga el rover.');
  const pr = new THREE.Group(); pr.add(at(box(.6, .25, .55, M.gold, .02), 0, .28, 0)); pr.add(at(box(.75, .02, .62, M.solar), 0, .45, .12, .5)); pr.add(rod(V3(0, .4, -.2), V3(0, .6, -.25), .015, M.alu)); pr.add(at(box(.2, .06, .06, M.white), 0, .62, -.25));
  const pW = []; for (const [x, z] of [[-.36, -.25], [-.36, 0], [-.36, .25], [.36, -.25], [.36, 0], [.36, .25]]) { const w = at(cyl(.08, .08, .06, Mt(0x9aa0a6, { metalness: .6 }), 16), x, .08, z, 0, 0, Math.PI / 2); pr.add(w); pW.push(w); }
  pr.position.set(0, .72, -.55); g.add(pr);
  part('pragyan', 'Rover Pragyan', pr, V3(0, .3, -1), 'Pragyan («sabiduría» en sánscrito) pesa 26 kg y tiene seis ruedas. Recorrió 101 m en 10 días. Sus ruedas traseras dejaban estampados en el polvo el emblema de la agencia espacial india y el de los leones de Ashoka. Con su láser (LIBS) confirmó por primera vez azufre en el suelo, cerca del polo sur.');
  const prints = new THREE.InstancedMesh(new THREE.BoxGeometry(.06, .005, .12), Mt(0x55534f, { roughness: 1 }), 120), pm = new THREE.Matrix4(); prints.count = 0; prints.castShadow = false; g.add(prints);
  const T = 40, VH = V3(0, 0, 0);
  function act(time) {
    const t = time % T; kit.reset(); let step;
    ramp.rotation.x = sm(1, 3, t) * .5; const out = sm(4, 9, t), drv = sm(9, 22, t);
    const rz = -.55 - out * 1.5 - drv * 2.2, rx = drv * 1.2 * Math.sin(drv * 2), ry = out < 1 ? .72 * (1 - out) + gy(0, -2) * out : gy(rx, rz);
    pr.position.set(rx, ry + (out > 0 && out < 1 ? -out * (1 - out) * .2 : 0), rz); pr.rotation.set(out > 0 && out < 1 ? -.45 : 0, drv > 0 ? Math.sin(drv * 2) * .4 : 0, 0); pW.forEach(w => w.rotation.x = -rz * 10);
    const nP = Math.floor(drv * 60); prints.count = nP * 2; for (let i = 0; i < nP; i++) { const d = i / 60, z = -2.05 - d * 2.2, x = d * 1.2 * Math.sin(d * 2); for (const s of [-1, 1]) { pm.compose(V3(x + s * .36, gy(x, z) + .004, z), new THREE.Quaternion(), V3(1, 1, 1)); prints.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), pm); } } prints.instanceMatrix.needsUpdate = true;
    const hop = t > 26 && t < 30 ? Math.sin((t - 26) / 4 * Math.PI) : 0, side = sm(26, 30, t) * .5; inner.position.set(side, hop * .4, 0); kit.flame.position.copy(inner.position); kit.flames.forEach(f => { f.visible = hop > 0; f.material.opacity = .75 * flick(t); });
    probe.position.y = -.6 - sm(22, 24, t) * .15;
    step = t < 4 ? 0 : t < 9 ? 1 : t < 22 ? 2 : t < 26 ? 3 : t < 31 ? 4 : 5;
    return { step, kv: [['Pragyan', t < 9 ? 'saliendo' : `${Math.round(drv * 101)} m recorridos`], ['LIBS', t < 14 ? '—' : 'azufre, aluminio, calcio, hierro, titanio…'], ['ChaSTE', t < 24 ? '—' : '70 °C arriba, −10 °C a 8 cm'], ['Vikram', t < 26 ? 'quieto' : t < 30 ? '¡salta! 40 cm arriba y 50 cm de lado' : 'durmiendo: no despertó tras la noche']] };
  }
  function reset() { kit.reset(); inner.position.set(0, 0, 0); ramp.rotation.x = 0; pr.position.set(0, .72, -.55); pr.rotation.set(0, 0, 0); prints.count = 0; probe.position.y = -.6; }
  shadows(g); prints.castShadow = false; reset();
  return { group: g, parts, act, reset };
}

// SLIM (Japón, 2024): alunizó a menos de 100 m del objetivo… de cabeza, porque perdió una tobera
function buildSLIM(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const body = new THREE.Group(); body.add(at(box(1.5, 1.7, 1.2, M.gold, .04), 0, 1.25, 0)); body.add(at(cyl(.38, .38, 1.6, Mt(0xc8ccd0, { metalness: .6 }), 18), -.45, 1.25, 0, 0, 0, 0)); body.add(at(cyl(.38, .38, 1.6, Mt(0xc8ccd0, { metalness: .6 }), 18), .45, 1.25, 0));
  body.add(at(box(1.52, .02, 1.0, M.solar), 0, 1.6, .62, Math.PI / 2)); const nozzles = []; for (const s of [-1, 1]) { const nz = at(cyl(.08, .16, .3, M.dark, 14), s * .45, .3, 0); body.add(nz); nozzles.push(nz); kit.addFlame(s * .45, .18, 0, 1.3); }
  part('cuerpo', 'Cuerpo y tanques', body, V3(0, .3, 0), 'SLIM («Smart Lander for Investigating Moon») pesaba solo 120 kg sin combustible. Su objetivo era alunizar a menos de 100 m de un punto elegido, en vez de los kilómetros de margen de otras naves: «aterrizar donde queremos, no donde podemos». Lo logró: quedó a unos 55 m.');
  const legs = new THREE.Group(); for (const [x, z, l] of [[-.6, -.5, 1], [.6, -.5, 1], [-.6, .5, 1], [.6, .5, 1], [0, -.65, .7]]) { legs.add(rod(V3(x * .9, .6, z * .9), V3(x * 1.3, .05, z * 1.4), .03, M.alu)); legs.add(at(box(.22, .1, .22, Mt(0xb0b4b8, { metalness: .4, roughness: .7 })), x * 1.3, .05, z * 1.4)); }
  part('patas', 'Patas de panal impreso', legs, V3(0, -.3, 0), 'Las patas tienen pies de aluminio en forma de panal, hechos con impresora 3D, que se aplastan para absorber el golpe. Estaba diseñado para posarse inclinado en una ladera: primero una pata y luego caer suave sobre las demás.');
  const lev1 = new THREE.Group(); lev1.add(at(cyl(.1, .1, .14, M.alu, 14), 0, .07, 0)); lev1.add(at(cyl(.01, .01, .2, M.white, 6), 0, .2, 0)); lev1.position.set(.78, 1.0, .3); g.add(lev1);
  const sora = new THREE.Group(), sh1 = at(new THREE.Mesh(new THREE.SphereGeometry(.04, 14, 10, 0, Math.PI), Mt(0xd8d0c0, { metalness: .4 })), 0, .04, 0, 0, Math.PI / 2), sh2 = at(new THREE.Mesh(new THREE.SphereGeometry(.04, 14, 10, 0, Math.PI), Mt(0xd8d0c0, { metalness: .4 })), 0, .04, 0, 0, -Math.PI / 2); sora.add(sh1, sh2, at(cyl(.008, .008, .02, M.lens, 8), 0, .04, -.04, Math.PI / 2)); sora.position.set(.78, 1.0, -.3); g.add(sora);
   // (va en la ficha)
  const T = 34;
  function act(time) {
    const t = time % T; kit.reset(); let step;
    const lost = t > 3, tip = sm(7.5, 9.5, t);
    if (t < 8) { const y = 9 - t * 1.05; inner.position.set(0, Math.max(0, y), 0); inner.rotation.set(0, 0, lost ? Math.min(.5, (t - 3) * .12) : 0); kit.flame.position.copy(inner.position); kit.flame.rotation.copy(inner.rotation); kit.flames.forEach((f, i) => { f.visible = i === 0 ? true : !lost; f.material.opacity = .8 * flick(t); }); nozzles[1].visible = !lost; step = t < 3 ? 0 : 1; }
    else { inner.position.set(-.4 * tip, .75 * tip, 0); inner.rotation.set(0, 0, .5 + tip * (Math.PI / 2 - .5) + tip * .0); nozzles[1].visible = false; step = 2; }
    // los dos robots salen antes de tocar el suelo
    const r = sm(7, 8, t); lev1.position.set(.78 + r * 1.6, Math.max(gy(2.4, .9), 1.0 * (1 - r)) + (t > 9 ? Math.abs(Math.sin(t * 2)) * .3 * (t < 15 ? 1 : 0) : 0), .3 + r * .6 + sm(9, 15, t) * 1.2);
    const so = sm(10, 12, t); sora.position.set(.78 + r * 1.2 + sm(12, 18, t) * 1.4, gy(2.0, -1.4) + (1 - r) * 1.0, -.3 - r * 1.1 - sm(12, 18, t) * .8); sh1.rotation.y = Math.PI / 2 + so * .6; sh2.rotation.y = -Math.PI / 2 - so * .6;
    lev1.visible = sora.visible = t > 6.5; if (t > 18) step = 3; if (t > 26) step = 4;
    return { step, look: Math.max(1.2, inner.position.y * .9 + 1), scan: t > 18 && t < 26.5 ? { f: Math.min(1, (t - 18) / 7), cycle: Math.floor(time / T), pos: V3(sora.position.x, sora.position.y + .06, sora.position.z), look: V3(0, .7, 0) } : null,
      kv: [['Toberas', lost ? '1 de 2: se cayó una a 50 m de altura' : '2 de 2'], ['Distancia al objetivo', t < 8 ? 'calculando…' : 'unos 55 m: ¡objetivo cumplido!'], ['Posición final', t < 9.5 ? '—' : 'de cabeza, con el panel mirando al oeste'], ['Energía', t < 9.5 ? '—' : 'solo cuando el Sol venga del oeste: despertó 3 veces']] };
  }
  function reset() { kit.reset(); inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); nozzles[1].visible = true; lev1.position.set(.78, 1.0, .3); sora.position.set(.78, 1.0, -.3); lev1.visible = sora.visible = true; kit.flame.rotation.set(0, 0, 0); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Odysseus (IM‑1, 2024): el primer módulo privado en alunizar; llegó rápido a una ladera, rompió una pata y quedó acostado
function buildOdysseus(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const body = new THREE.Group(); const hex = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; hex.push([Math.cos(a) * .8, Math.sin(a) * .8]); }
  body.add(flatShape(hex, Mt(0xe0ddd4, { roughness: .5 }), .9, 2.6)); for (let k = 0; k < 6; k++) { const a = (k + .5) / 6 * Math.PI * 2; body.add(at(box(.7, 1.6, .02, M.solar), Math.cos(a) * .7, 2.3, Math.sin(a) * .7, 0, -a + Math.PI / 2)); }
  body.add(at(new THREE.Mesh(new THREE.SphereGeometry(.38, 18, 12), Mt(0xc8ccd0, { metalness: .6 })), 0, 2.0, 0)); body.add(at(cyl(.25, .45, .5, M.dark, 18), 0, .7, 0)); kit.addFlame(0, .45, 0, 2.6);
  body.add(at(cyl(.12, .12, .5, M.alu, 10), .55, 1.2, .35, 0, 0, .3));
  part('cuerpo', 'Cuerpo y motor de metano', body, V3(0, .3, 0), 'Un prisma de seis lados de unos 4 m de alto, con paneles solares en los costados. Su motor quemaba metano y oxígeno líquidos: la primera vez que ese combustible llevó algo a otro mundo. Lo construyó la empresa Intuitive Machines, de Houston, y la NASA pagó por llevar 6 instrumentos.');
  const legs = new THREE.Group(), legM = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6, c = Math.cos(a), s = Math.sin(a), fx = c * 1.5, fz = s * 1.5, f = V3(fx, .05, fz), L = new THREE.Group(); L.add(rod(V3(c * .75, 1.1, s * .75), f, .04, M.alu)); L.add(at(cyl(.15, .17, .05, M.alu, 14), fx, .03, fz)); legs.add(L); legM.push(L); }
  part('patas', 'Seis patas', legs, V3(0, -.3, 0), 'Seis patas para aterrizar en laderas de hasta unos 10°. Odysseus bajó más rápido de lo previsto sobre una ladera de 12°, patinó, rompió una pata y se volcó: quedó apoyado unos 30° sobre un tanque.');
  const eagle = at(box(.18, .18, .18, Mt(0xb83a2b)), .75, 1.4, -.45); part('eaglecam', 'EagleCam', eagle, V3(.5, 0, -.4), 'Un cubo de cámaras de la universidad Embry‑Riddle que debía saltar a 30 m de altura para fotografiar el alunizaje desde afuera. Por el cambio de último momento en los sensores quedó apagado; lo soltaron días después, pero no logró fotografiar al módulo.');
  const T = 30;
  function act(time) {
    const t = time % T; kit.reset(); let step;
    if (t < 7) { const y = 14 - t * 2.0; inner.position.set(t * .25 - 1.75, Math.max(0, y), 0); inner.rotation.set(0, 0, 0); kit.flame.position.copy(inner.position); kit.flames[0].visible = true; kit.flames[0].material.opacity = .85 * flick(t); legM[3].rotation.set(0, 0, 0); step = t < 3 ? 0 : 1; }
    else { const u = sm(7, 9.5, t); inner.position.set(u * .5, u * .15, 0); inner.rotation.set(0, 0, -u * .52); legM[2].rotation.z = -u * .6; step = t < 10 ? 2 : t < 20 ? 3 : 4; }
    return { step, look: Math.max(1.5, inner.position.y * .9 + 1.5), kv: [['Láser de altura', 'no funciona: no movieron un seguro antes del despegue'], ['Plan B', 'usar un láser experimental de la NASA que iba de pasajero'], ['Llegada', t < 7 ? 'bajando más rápido de lo previsto' : 'ladera de 12°: patina y se vuelca'], ['Inclinación', t < 7 ? '—' : `${Math.round(sm(7, 9.5, t) * 30)}°`]] };
  }
  function reset() { kit.reset(); inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); legM.forEach(L => L.rotation.set(0, 0, 0)); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// ======================= Luna (tanda 3): los que se estrellaron (Beresheet, Vikram de Chandrayaan‑2, Hakuto‑R, Luna 25), Athena de costado y Blue Ghost, que lo logró =======================
function setFlames(kit, on, t, pos) { if (pos) kit.flame.position.copy(pos); kit.flames.forEach(f => { f.visible = on; f.material.opacity = .8 * flick(t); }); }
// pared o ladera grande para las reconstrucciones (borde de un cráter)
function slopeWall(g, gy, x, z, w, h, rotY, tilt, col = 0x7d7b76) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 24, 12), Mt(col, { roughness: 1, side: THREE.DoubleSide }));
  const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .7) * .4 + Math.sin(p.getY(i) * 1.3 + p.getX(i)) * .3); m.geometry.computeVertexNormals();
  m.position.set(x, gy(x, z) + h * Math.sin(tilt) / 2 - .2, z); m.rotation.set(-Math.PI / 2 + tilt, rotY, 0, 'YXZ'); m.receiveShadow = true; g.add(m); return m; }

// Beresheet (Israel, 2019): un reinicio de la computadora apagó el motor a 14 km; llegó rozando el suelo a casi 1 km/s
function buildBeresheet(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const body = new THREE.Group(); body.add(at(cyl(.55, .55, .9, M.gold, 16), 0, 1.0, 0)); for (const s of [-1, 1]) body.add(at(new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 12), Mt(0xc4c8cc, { metalness: .6 })), s * .45, 1.05, 0));
  body.add(at(cyl(.15, .25, .3, M.dark, 14), 0, .42, 0)); kit.addFlame(0, .25, 0, 1.6);
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; body.add(at(box(.5, .7, .02, M.solar), Math.cos(a) * .57, 1.05, Math.sin(a) * .57, 0, -a + Math.PI / 2)); }
  body.add(at(box(.3, .02, .2, Mt(0x1a2a4a, { metalness: .5 })), 0, 1.47, 0)); body.add(at(box(.18, .12, .02, M.white), .3, 1.3, -.56));
  part('cuerpo', 'Cuerpo, tanques y motor', body, V3(0, .3, 0), 'Beresheet («en el principio», en hebreo) medía 1,5 m de alto y 2 m de ancho, y casi todo su peso era combustible. Abajo, un motor LEROS 2b británico; a los costados, paneles solares pegados al cuerpo. La construyó SpaceIL, que nació para competir en el premio Google Lunar XPRIZE.');
  const legs = new THREE.Group(); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), fx = c * 1.0, fz = s * 1.0; legs.add(rod(V3(c * .5, .7, s * .5), V3(fx, .06, fz), .035, M.alu)); legs.add(at(cyl(.12, .14, .05, M.alu, 14), fx, .03, fz)); }
  part('patas', 'Cuatro patas', legs, V3(0, -.3, 0), 'Cuatro patas que nunca llegaron a usarse: la nave llegó al suelo casi de lado y muy rápido.');
  const cap = new THREE.Group(); cap.add(at(cyl(.06, .06, .01, Mt(0xd8c8a0, { metalness: .9, roughness: .2 }), 24), -.2, 1.47, .25)); cap.add(at(box(.12, .02, .08, M.alu), .2, 1.47, .25));
  part('capsula', 'Biblioteca Lunar y retrorreflector', cap, V3(0, .4, .2), 'Un disco de 100 g del tamaño de un DVD, con 25 capas de níquel y unos 30 millones de páginas, entre ellas toda la Wikipedia en inglés. Junto a él viajaban tardígrados deshidratados, animalitos microscópicos muy resistentes; nadie sabe si sobrevivieron. También llevaba un retrorreflector láser de la NASA y un magnetómetro.');
  const T = 26, P0 = V3(-26, 16, 6);
  function act(time) {
    const t = time % T; kit.reset(); let step;
    if (t < 13) { const u = t / 13, p = P0.clone().lerp(V3(0, 0, 0), u * u * (3 - 2 * u) * .2 + u * .8); inner.visible = true; inner.position.copy(p); inner.position.y = 16 * (1 - u); inner.rotation.set(0, 0, -1.25 - (t > 5 ? Math.sin(t * 3) * .08 : 0));
      const eng = t < 4 || (t > 8 && t < 9) || (t > 10 && t < 10.4); setFlames(kit, eng, t, inner.position); kit.flame.rotation.set(0, 0, inner.rotation.z); step = t < 4 ? 0 : t < 8 ? 1 : 2; }
    else { inner.visible = false; kit.impact(t - 13, 1.0, .9); step = t < 18 ? 3 : 4; }
    const alt = t < 13 ? Math.round(14000 * (1 - t / 13) ** 1.6) : 0;
    return { step, look: Math.max(1.5, Math.min(14, inner.position.y * .9)), lookX: t < 13 ? inner.position.x * .8 : 0, kv: [['Altura', t < 13 ? `${alt.toLocaleString('es-EC')} m` : 'en el suelo'], ['Sensor de orientación', t < 4 ? 'bien' : 'falló a 14 km'], ['Motor principal', t < 4 ? 'encendido' : t < 13 ? 'apagado por el reinicio; intentan reencenderlo' : '—'], ['Llegada', t < 13 ? 'última señal a 149 m de altura' : 'casi 1 km/s, rozando el suelo (menos de 10°)']] };
  }
  function reset() { kit.reset(); inner.visible = true; inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); kit.flame.rotation.set(0, 0, 0); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Vikram de Chandrayaan‑2 (India, 2019): frenó más de lo previsto en la segunda fase y cayó duro a 2,1 km de lo normal
function buildVikram2(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const body = new THREE.Group(); body.add(at(box(1.6, 1.0, 1.6, M.gold, .04), 0, 1.05, 0)); body.add(at(box(1.62, .05, 1.62, M.alu), 0, 1.57, 0));
  for (const [x, z] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55], [0, 0]]) { body.add(at(cyl(.08, .14, .22, M.dark, 12), x, .45, z)); kit.addFlame(x, .34, z, 1.1); }
  body.add(at(box(1.4, .02, 1.0, M.solar), 0, 1.25, .82, Math.PI / 2 - .2)); body.add(at(cyl(.15, .15, .3, M.white, 12), .5, 1.75, .4));
  part('vikram', 'Módulo Vikram', body, V3(0, .4, 0), 'Vikram, nombrado por Vikram Sarabhai, tenía 5 motores regulables de 800 N: 4 en las esquinas y uno en el centro. Llevaba 650 W de paneles solares para trabajar un día lunar (14 días de la Tierra), y adentro iba guardado el rover Pragyan.');
  const legs = new THREE.Group(); for (let k = 0; k < 4; k++) { const x = k % 2 ? 1 : -1, z = k > 1 ? 1 : -1; legs.add(rod(V3(x * .78, .9, z * .78), V3(x * 1.4, .06, z * 1.4), .05, M.alu)); legs.add(at(cyl(.2, .22, .06, M.alu, 16), x * 1.4, .03, z * 1.4)); }
  part('patas', 'Patas', legs, V3(0, -.3, 0), 'Cuatro patas para llegar suave. Después de este choque, para Chandrayaan‑3 se reforzaron, se quitó el motor del centro y se ampliaron las zonas donde la nave podía elegir posarse.');
  const pr = new THREE.Group(); pr.add(at(box(.6, .25, .55, M.gold, .02), 0, 1.0, -.3)); pr.visible = true;
  part('pragyan', 'Rover Pragyan (guardado)', pr, V3(0, .2, -1), 'El rover de 27 kg y 6 ruedas iba plegado dentro, junto a una rampa. Debía salir a recorrer hasta 500 m con dos espectrómetros para saber de qué están hechas las rocas. Nunca salió.');
  const T = 28;
  function act(time) {
    const t = time % T; kit.reset(); let step, alt, v;
    if (t < 14) { const y = t < 6 ? 18 - t * 1.0 : t < 10 ? 12 - (t - 6) * 1.6 : Math.max(0, 5.6 - (t - 10) * 1.6); inner.visible = true; inner.position.set(t < 6 ? 0 : (t - 6) * .5, y, 0); inner.rotation.set(0, 0, t < 6 ? 0 : -Math.min(.9, (t - 6) * .12));
      setFlames(kit, t < 10.5, t, inner.position); kit.flame.rotation.set(0, 0, inner.rotation.z);
      alt = t < 6 ? 30 - t * 3.77 : t < 10 ? 7.4 - (t - 6) * 1.32 : Math.max(0, 2.1 - (t - 10) * .55); v = t < 6 ? 1683 - t * 256 : t < 10 ? 146 - (t - 6) * 20 : 66 + (t - 10) * 10; step = t < 6 ? 0 : t < 10 ? 1 : 2; }
    else { inner.visible = false; kit.impact(t - 14, 1.3, .8); alt = 0; v = 0; step = t < 20 ? 3 : 4; }
    return { step, look: Math.max(1.5, Math.min(14, inner.position.y * .9)), kv: [['Altura', t < 14 ? `${alt.toFixed(1).replace('.', ',')} km` : '0'], ['Velocidad', t < 14 ? `${Math.round(v)} m/s` : 'choque'], ['Fase', t < 6 ? 'frenado fuerte: bien' : t < 10 ? 'frenó más de lo previsto' : t < 14 ? 'sin contacto desde 2,1 km' : 'aterrizaje duro'], ['Restos', t < 14 ? '—' : 'esparcidos hasta 750 m (encontrados por un aficionado)']] };
  }
  function reset() { kit.reset(); inner.visible = true; inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); kit.flame.rotation.set(0, 0, 0); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Hakuto‑R M1 (ispace, 2023): al pasar sobre el borde del cráter Atlas dejó de creerle a su sensor de altura; se quedó sin combustible a 5 km
function buildHakuto(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const body = new THREE.Group(); const oct = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; oct.push([Math.cos(a) * .8, Math.sin(a) * .8]); }
  body.add(flatShape(oct, Mt(0xe4e2dc, { roughness: .5 }), .7, 1.0)); body.add(flatShape(oct.map(p => [p[0] * 1.01, p[1] * 1.01]), M.gold, 1.7, .04));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; body.add(at(box(.7, .8, .02, M.solar), Math.cos(a) * .76, 1.2, Math.sin(a) * .76, 0, -a + Math.PI / 2)); }
  body.add(at(cyl(.15, .3, .35, M.dark, 14), 0, .55, 0)); kit.addFlame(0, .38, 0, 1.6);
  part('cuerpo', 'Cuerpo y motores', body, V3(0, .3, 0), 'El módulo Hakuto‑R de la empresa japonesa ispace, armado en Alemania con ArianeGroup, que hizo sus motores. Medía 2,3 m de alto y 2,6 m de ancho con las patas abiertas; casi dos tercios de su peso al despegar eran combustible.');
  const legs = new THREE.Group(); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); legs.add(rod(V3(c * .6, .9, s * .6), V3(c * 1.3, .06, s * 1.3), .04, M.alu)); legs.add(at(cyl(.15, .17, .05, M.alu, 14), c * 1.3, .03, s * 1.3)); }
  part('patas', 'Patas', legs, V3(0, -.3, 0), 'Cuatro patas plegables. ispace usó el mismo diseño en su segunda misión, Resilience (2025), que también se estrelló, esta vez por una falla de su telémetro láser.');
  const pay = new THREE.Group(); pay.add(at(box(.53, .25, .53, M.gold), .95, .8, 0)); for (const [x, z] of [[.75, -.2], [1.15, -.2], [.75, .2], [1.15, .2]]) pay.add(at(cyl(.07, .07, .05, M.dark, 10), x, .66, z, 0, 0, Math.PI / 2)); pay.add(at(new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 8), Mt(0xd8d0c0, { metalness: .4 })), -.9, .9, 0));
  part('carga', 'Rover Rashid y robot de JAXA', pay, V3(.4, .2, 0), 'Llevaba el rover Rashid de los Emiratos Árabes Unidos (53 × 53 cm, 4 ruedas) y una bolita transformable de JAXA de 250 g, hermana de la que después fotografió a SLIM. También un disco con la canción «SORATO» de la banda Sakanaction.');
  const wall = slopeWall(g, gy, -10, -6, 16, 10, .6, 1.0);
  const T = 30;
  function act(time) {
    const t = time % T; kit.reset(); let step, real, think, fuel;
    if (t < 20) { const y = t < 4 ? 20 : 20 - (t - 4) * .25; inner.visible = true; inner.position.set(t < 4 ? -8 + t * 2 : 0, t < 17 ? y : Math.max(0, 16 - 4.25 * (t - 17) ** 2 * 1.3), 0); inner.rotation.set(0, 0, 0);
      setFlames(kit, t < 17, t, inner.position); real = t < 17 ? 5 - (t - 4) * .04 : Math.max(0, 4.5 * (1 - ((t - 17) / 3) ** 2)); think = t < 4 ? real : 0; fuel = t < 17 ? Math.max(0, 100 - t * 6) : 0; step = t < 4 ? 0 : t < 12 ? 1 : t < 17 ? 2 : 3; }
    else { inner.visible = false; kit.impact(t - 20, 1.1, .5); real = 0; think = 0; fuel = 0; step = 4; }
    return { step, look: Math.max(1.5, Math.min(16, inner.position.y * .9)), lookX: t < 4 ? inner.position.x * .8 : 0, kv: [['Altura real', `${real.toFixed(1).replace('.', ',')} km`], ['Altura que creía', t < 4 ? `${real.toFixed(1).replace('.', ',')} km` : '0 m: «ya estoy en el suelo»'], ['Combustible', `${Math.round(fuel)} %`], ['Al caer', t < 17 ? '—' : 'unos 130 m/s (470 km/h)']] };
  }
  function reset() { kit.reset(); inner.visible = true; inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Luna 25 (Rusia, 2023): el motor funcionó 127 s en vez de 84 y la nueva órbita cruzaba el suelo
function buildLuna25(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const base = new THREE.Group(); base.add(at(cyl(.8, .8, .4, Mt(0x9aa0a6, { metalness: .5 }), 12), 0, .75, 0)); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; base.add(at(new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 12), Mt(0xc0c4c8, { metalness: .6 })), Math.cos(a) * .7, .6, Math.sin(a) * .7)); }
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); base.add(rod(V3(c * .6, .7, s * .6), V3(c * 1.35, .06, s * 1.35), .04, M.alu)); base.add(at(cyl(.15, .17, .05, M.alu, 14), c * 1.35, .03, s * 1.35)); }
  base.add(at(cyl(.15, .28, .3, M.dark, 14), 0, .4, 0)); kit.addFlame(0, .25, 0, 1.7);
  part('base', 'Etapa de aterrizaje', base, V3(0, -.3, 0), 'La parte de abajo, con tanques, motores de frenado y cuatro patas. Luna 25 fue la primera nave rusa a la Luna en 47 años, desde Luna 24 (1976). La construyó NPO Lavochkin, la misma empresa de las Luna soviéticas.');
  const top = new THREE.Group(); top.add(at(cyl(.55, .6, .7, M.gold, 12), 0, 1.3, 0)); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; top.add(at(box(.5, .6, .02, M.solar), Math.cos(a) * .6, 1.3, Math.sin(a) * .6, 0, -a + Math.PI / 2)); }
  top.add(at(cyl(.12, .12, .3, M.white, 10), .2, 1.8, .2)); top.add(at(box(.15, .1, .1, M.dark), -.3, 1.7, -.2));
  part('instrumentos', 'Compartimento de instrumentos', top, V3(0, .5, 0), 'Arriba van los instrumentos y los paneles solares alrededor: ADRON‑LR (busca agua escondida midiendo neutrones), LAZMA‑LR (evapora granitos con un láser para saber de qué son), un espectrómetro infrarrojo con cámara y cámaras. La cámara de navegación europea PILOT‑D se retiró en 2022.');
  const arm = new THREE.Group(); arm.add(rod(V3(.5, 1.0, -.45), V3(.9, 1.3, -.9), .03, M.alu)); arm.add(rod(V3(.9, 1.3, -.9), V3(1.0, .7, -1.3), .025, M.alu)); arm.add(at(box(.1, .08, .1, M.aluDark), 1.0, .66, -1.32));
  part('brazo', 'Brazo LMK', arm, V3(.4, .2, -.4), 'Un brazo robótico para recoger suelo y acercarlo a los instrumentos. Iba a buscar hielo de agua cerca del polo sur.');
  const wall = slopeWall(g, gy, 0, -9, 14, 12, 0, .55, 0x77756f);
  const T = 26;
  function act(time) {
    const t = time % T; kit.reset(); let step;
    if (t < 9) { inner.visible = true; inner.position.set(-30 + t * 1.2, 14, 6); inner.rotation.set(0, 0, -Math.PI / 2); setFlames(kit, t > 2 && t < 2 + 127 / 84 * 3.2, t, inner.position); kit.flame.rotation.set(0, 0, -Math.PI / 2); step = t < 2 ? 0 : t < 5.2 ? 1 : 2; }
    else if (t < 14) { const u = (t - 9) / 5; inner.visible = true; inner.position.set(-19 + u * 19, 14 * (1 - u) + 1.5 * u, 6 * (1 - u) - 6 * u); inner.rotation.set(0, 0, -Math.PI / 2 + u * .3); step = 2; }
    else { inner.visible = false; kit.impact(t - 14, .9, .7); kit.crater.position.set(0, gy(0, -6) + 1.0, -6); step = t < 19 ? 3 : 4; }
    const burn = t < 2 ? 0 : Math.min(127, Math.round((t - 2) / 3.2 * 84));
    return { step, look: Math.max(1.5, Math.min(14, inner.position.y * .9)), lookX: t < 14 ? inner.position.x * .5 : 0, kv: [['Encendido', t < 2 ? 'preparando' : `${burn} s (debían ser 84)`], ['Acelerómetros', t < 2 ? '—' : 'apagados: la computadora recibe solo ceros'], ['Nueva órbita', t < 6 ? '—' : 'cruza el suelo lunar'], ['Choque', t < 14 ? '—' : 'pared del cráter Pontécoulant G, hasta 1,7 km/s']] };
  }
  function reset() { kit.reset(); inner.visible = true; inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); kit.flame.rotation.set(0, 0, 0); kit.crater.position.set(0, gy(0, 0) + .015, 0); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// Athena (IM‑2, 2025): altímetro con ruido en las sombras del polo sur; cayó dentro de un cráter y quedó de costado
function buildAthena(hf) {
  const o = buildOdysseus(hf), g = o.group, inner = g.children[0], kit = { flames: [] };
  // cráter pequeño alrededor (unos 20 m de ancho, a escala del visor)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.5, .45, 8, 48), Mt(0x86847e, { roughness: 1 })); rim.rotation.x = Math.PI / 2; rim.scale.z = .3; rim.position.y = hf(0, 0) - hf(0, 0) + .05; g.add(rim);
  const pay = new THREE.Group(); pay.add(at(box(.35, .2, .3, M.white), -.6, 1.2, .6)); for (const [x, z] of [[-.75, .5], [-.45, .5], [-.75, .7], [-.45, .7]]) pay.add(at(cyl(.06, .06, .04, M.dark, 10), x, 1.08, z, 0, 0, Math.PI / 2));
  pay.add(at(cyl(.12, .12, .25, Mt(0xd8d0c0), 12), .6, 1.4, .6)); pay.add(at(box(.08, .5, .08, M.alu), .2, 1.1, -.8)); inner.add(pay);
  o.parts.push({ id: 'carga', name: 'Taladro, saltador y rovers', obj: pay, dir: V3(0, .3, .4), info: 'Llevaba el taladro TRIDENT de la NASA con el espectrómetro MSolo, para buscar hielo; el saltador Grace, que daría saltos con motores para entrar a un cráter siempre en sombra; el rover MAPP de Lunar Outpost; el minirover japonés Yaoki; y la primera red de celulares 4G de Nokia en la Luna.', home: pay.position.clone() });
  const baseAct = o.act, T = 30;
  o.act = function (time, env) {
    const r = baseAct(time, env), t = time % T;
    if (env && env.sun) env.sun.position.set(12, 1.6, -3);                 // Sol casi en el horizonte, como en el polo sur
    if (t >= 7) { const u = sm(7, 10, t); inner.rotation.set(0, 0, -u * (Math.PI / 2 - .05)); inner.position.set(u * 1.3, u * .6, 0); }
    r.kv = [['Altímetro láser', t < 7 ? 'señales con ruido en las sombras' : '—'], ['Llegada', t < 7 ? 'bajando más rápido de lo previsto' : 'dentro de un cráter de ~20 m, a 250 m del objetivo'], ['Posición', t < 7 ? '—' : t < 10 ? 'volcándose…' : 'de costado: los paneles casi no reciben luz'], ['Tiempo en la Luna', t < 10 ? '—' : 'unas 13 horas']];
    r.step = t < 3 ? 0 : t < 7 ? 1 : t < 10 ? 2 : t < 18 ? 3 : 4; return r;
  };
  return o;
}

// Blue Ghost 1 (Firefly, 2025): el primer alunizaje privado que salió completamente bien; taladro de 1 m, eclipse visto desde la Luna y atardecer
function buildBlueGhost(hf) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf);
  const body = new THREE.Group(); const hex = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; hex.push([Math.cos(a) * .95, Math.sin(a) * .95]); }
  body.add(flatShape(hex, M.gold, .55, .75)); body.add(flatShape(hex.map(p => [p[0] * 1.01, p[1] * 1.01]), M.solar, 1.3, .03));
  for (let k = 0; k < 6; k++) { const a = (k + .5) / 6 * Math.PI * 2; body.add(at(box(.9, .5, .02, M.solar), Math.cos(a) * .83, 1.05, Math.sin(a) * .83, 0, -a + Math.PI / 2, -.35)); }
  body.add(at(cyl(.15, .3, .3, M.dark, 14), 0, .4, 0)); kit.addFlame(0, .25, 0, 1.4);
  body.add(at(cyl(.08, .08, .25, M.white, 10), .3, 1.45, .3)); body.add(at(box(.12, .1, .12, M.dark), -.35, 1.42, -.2));
  part('cuerpo', 'Cuerpo bajo y ancho', body, V3(0, .3, 0), 'Blue Ghost, de Firefly Aerospace (Texas), es bajo y ancho —2 m de alto y 3,5 m de ancho— para no volcarse al tocar el suelo. Un motor principal de más de 1.000 N, 8 propulsores y 12 de gas frío. La NASA pagó para llevar 10 instrumentos.');
  const legs = new THREE.Group(); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), fx = c * 1.75, fz = s * 1.75; legs.add(rod(V3(c * .8, .8, s * .8), V3(fx, .06, fz), .045, M.alu)); legs.add(at(cyl(.2, .22, .05, M.alu, 16), fx, .03, fz)); }
  legs.add(at(cyl(.08, .08, .15, M.white, 10), 1.75 * Math.cos(Math.PI / 4), .15, 1.75 * Math.sin(Math.PI / 4)));
  part('patas', 'Patas y PlanetVac', legs, V3(0, -.3, 0), 'Cuatro patas muy abiertas. En una va PlanetVac, una «aspiradora» que levanta suelo lunar con chorros de nitrógeno y lo clasifica.');
  const lister = new THREE.Group(); lister.position.set(-.95, .55, -.3); lister.add(at(box(.18, .5, .18, M.white), 0, 0, 0)); const lbit = at(cyl(.02, .02, .4, M.alu, 8), 0, -.35, 0); lister.add(lbit);
  part('lister', 'Taladro LISTER', lister, V3(-.5, -.2, 0), 'Un taladro que se hunde en el suelo con aire a presión y mide la temperatura a varias profundidades, para saber cuánto calor sale del interior de la Luna. Llegó a cerca de 1 m.');
  const lms = new THREE.Group(), darts = []; for (let k = 0; k < 5; k++) { const d = at(cyl(.03, .03, .12, M.white, 8), 0, 1.0, 0); lms.add(d); darts.push(d); } const lines = new THREE.Group(); lms.add(lines);
  const tLines = darts.map(() => { const l = tether(0x444444); lines.add(l); return l; });
  part('lms', 'LMS: 5 sensores lanzados', lms, V3(0, .4, 0), 'LMS disparó 5 sensores de campos eléctricos y magnéticos, unidos con cables, para estudiar el interior de la Luna hasta unos 1.100 km de profundidad.');
  const T = 44, aim = [[2.5, -2.5], [-3, -2], [3, 2.5], [-2.5, 3], [0, -4]];
  function act(time, env) {
    const t = time % T; kit.reset(); let step;
    if (t < 7) { inner.visible = true; inner.position.set(0, Math.max(0, 12 * (1 - t / 7) ** 1.5), 0); setFlames(kit, true, t, inner.position); kit.impact(t > 6 ? t - 6 : -1, .45, 0); step = 0; }
    else { inner.position.set(0, 0, 0); step = 1; }
    lbit.position.y = -.35 - sm(9, 15, t) * .8; lbit.rotation.y = t > 9 && t < 15 ? t * 20 : 0;
    darts.forEach((d, i) => { const u = sm(16 + i * .6, 17 + i * .6, t), [x, z] = aim[i]; d.visible = t > 16 + i * .6; d.position.set(x * u, 1.0 * (1 - u) + gy(x, z) * u + Math.sin(u * Math.PI) * 1.2, z * u); tLines[i].visible = d.visible; tLines[i].userData.set(V3(0, 1.0, 0), d.position, .05); });
    let sunI = 3.2, sx = 7, sy = 7.5; if (t > 24 && t < 32) sunI = 3.2 * (1 - sm(24, 26, t) * (1 - sm(30, 32, t)) * .95); if (t > 34) { const u = sm(34, 42, t); sy = 7.5 * (1 - u) + .3 * u; sx = 7 + u * 5; sunI = 3.2 * (1 - u * .8); }
    if (env && env.sun) { env.sun.intensity = sunI; env.sun.position.set(sx, sy, 4); }
    if (t > 9) step = 2; if (t > 16) step = 3; if (t > 24) step = 4; if (t > 33) step = 5;
    return { step, kv: [['Alunizaje', t < 7 ? 'bajando' : 'de pie y estable, dentro de la zona de 100 m'], ['LISTER', t < 9 ? '—' : `${(sm(9, 15, t) * 1).toFixed(1).replace('.', ',')} m de profundidad`], ['Cielo', t > 24 && t < 32 ? 'eclipse: la Tierra tapa al Sol (14 mar 2025)' : t > 34 ? 'atardecer lunar (16 mar 2025)' : 'día lunar'], ['Datos enviados', `${Math.round(sm(7, 43, t) * 119)} GB`]] };
  }
  function reset() { kit.reset(); inner.visible = true; inner.position.set(0, 0, 0); lbit.position.y = -.35; darts.forEach((d, i) => { const [x, z] = aim[i]; d.visible = true; d.position.set(x * .2, 1.0, z * .2); tLines[i].visible = false; }); }
  shadows(g); reset();
  return { group: g, parts, act, reset };
}

// ======================= Apolo 11, 12, 14, 15, 16 y 17: módulo lunar, astronautas, bandera, experimentos, vehículo lunar y despegue =======================
function astronaut(col = 0xf2f0ea) {
  const a = new THREE.Group(), suit = Mt(col, { roughness: .8 }), m = new THREE.Group(); a.add(m);
  m.add(at(cyl(.2, .22, .55, suit, 12), 0, 1.0, 0)); m.add(at(box(.36, .45, .2, Mt(0xe8e6e0, { roughness: .8 })), 0, 1.08, .2));
  m.add(at(new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), Mt(0xf4f2ec, { roughness: .5 })), 0, 1.45, 0)); m.add(at(new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10, 0, Math.PI), Mt(0xd9a441, { metalness: .9, roughness: .15 })), 0, 1.46, -.07, 0, Math.PI, 0));
  const legs = [], arms = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * .1, .72, 0); l.add(at(cyl(.08, .08, .62, suit, 8), 0, -.31, 0)); l.add(at(box(.14, .1, .24, Mt(0x8a8a88)), 0, -.66, -.04)); m.add(l); legs.push(l);
    const ar = new THREE.Group(); ar.position.set(s * .25, 1.22, 0); ar.add(at(cyl(.06, .06, .5, suit, 8), 0, -.25, 0)); m.add(ar); arms.push(ar); }
  a.userData = { m, legs, arms }; a.scale.setScalar(1.0); return a;
}
function walkPose(a, ph, moving) { const { m, legs, arms } = a.userData, s = moving ? Math.sin(ph) : 0; legs[0].rotation.x = s * .5; legs[1].rotation.x = -s * .5; arms[0].rotation.x = -s * .3; arms[1].rotation.x = s * .3; m.position.y = moving ? Math.abs(Math.sin(ph)) * .18 : 0; }
// vehículo lunar (LRV): chasis, 4 ruedas de malla, asientos, antena parabólica y cámara de TV
function buildLRV() {
  const v = new THREE.Group(), wheels = []; v.add(at(box(1.15, .06, 2.4, M.alu), 0, .45, 0));
  for (const [x, z] of [[-.75, -.95], [.75, -.95], [-.75, .95], [.75, .95]]) { const w = new THREE.Group(); w.position.set(x, .41, z); w.add(at(cyl(.41, .41, .23, Mt(0x8a8c90, { metalness: .7, roughness: .4, wireframe: false }), 18), 0, 0, 0, 0, 0, Math.PI / 2)); w.add(at(box(.24, .1, .9, Mt(0xc8c0a8)), x > 0 ? .05 : -.05, .4, 0)); v.add(w); wheels.push(w); }
  for (const x of [-.3, .3]) { v.add(at(box(.45, .05, .45, Mt(0x4a6a8a)), x, .62, .15)); v.add(at(box(.45, .45, .05, Mt(0x4a6a8a)), x, .85, .38)); }
  v.add(at(box(.4, .3, .1, M.dark), 0, .8, -.6)); v.add(rod(V3(.35, .5, -.95), V3(.35, 1.5, -.95), .02, M.alu)); v.add(at(new THREE.Mesh(new THREE.SphereGeometry(.45, 18, 6, 0, Math.PI * 2, 0, .7), Mt(0xf2f0ea, { side: THREE.DoubleSide })), .35, 1.6, -.95, -.3));
  v.add(rod(V3(-.35, .5, -1.0), V3(-.35, 1.15, -1.0), .02, M.alu)); v.add(at(box(.15, .12, .2, M.white), -.35, 1.2, -1.0)); v.add(at(box(.6, .25, .35, M.white), 0, .62, 1.15));
  v.userData.wheels = wheels; return v;
}
function buildApollo11to17(hf, mis) {
  const { g, inner, parts, part, gy, kit } = crashBase(hf), J = [15, 16, 17].includes(mis);
  // etapa de descenso: octogonal dorada con 4 patas, platos y sondas de contacto
  const des = new THREE.Group(); const oct = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; oct.push([Math.cos(a) * 2.1, Math.sin(a) * 2.1]); }
  des.add(flatShape(oct, M.gold, .9, 1.7)); des.add(flatShape(oct.map(p => [p[0] * .98, p[1] * .98]), Mt(0x2a2a2a, { roughness: .8 }), .88, .03)); des.add(at(cyl(.5, .8, .8, M.dark, 18), 0, .7, 0));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), fx = c * 4.1, fz = s * 4.1;
    des.add(rod(V3(c * 2.0, 2.4, s * 2.0), V3(fx, .2, fz), .1, M.gold)); des.add(rod(V3(c * 2.0, 1.0, s * 2.0), V3(fx, .25, fz), .05, M.alu)); des.add(at(cyl(.45, .5, .12, M.alu, 18), fx, .08, fz)); }
  const lad = new THREE.Group(); for (let i = 0; i < 9; i++) lad.add(at(box(.6, .04, .05, M.alu), 0, .4 + i * .22, 0)); lad.add(rod(V3(-.3, .3, 0), V3(-.3, 2.3, 0), .025, M.alu)); lad.add(rod(V3(.3, .3, 0), V3(.3, 2.3, 0), .025, M.alu)); lad.position.set(0, 0, -2.75); lad.rotation.x = -.42; des.add(lad);
  des.add(at(box(1.1, .1, .9, M.alu), 0, 2.55, -2.2));
  kit.addFlame(0, .25, 0, 2.2); kit.addFlame(0, .3, 0, 3.5);
  part('descenso', 'Etapa de descenso', des, V3(0, -.5, 0), 'La mitad de abajo del módulo lunar: el motor regulable para alunizar, los tanques, cuatro patas con platos y sondas de 1,7 m que encendían una luz al tocar el suelo («contact light»). Se queda en la Luna y sirve de plataforma de lanzamiento: ahí siguen las seis, con una placa en la pata delantera.' + (mis === 11 ? ' La del Eagle dice: «Aquí, hombres del planeta Tierra pusieron pie por primera vez en la Luna, julio de 1969 d. C. Vinimos en paz por toda la humanidad».' : ''));
  // etapa de ascenso: cabina facetada gris con ventanas, escotilla, propulsores y antenas
  const asc = new THREE.Group(); asc.position.set(0, 2.6, 0);
  const cab = at(new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), Mt(0xb7b9bc, { metalness: .55, roughness: .45, flatShading: true })), 0, 1.2, 0); cab.scale.set(1.25, .85, 1.1); asc.add(cab); asc.add(at(box(1.0, 1.0, .9, Mt(0x9c9ea2, { metalness: .5, flatShading: true })), 0, 1.0, 1.1));
  for (const s of [-1, 1]) asc.add(at(box(.35, .45, .05, Mt(0x0a1020, { metalness: .9, roughness: .05 })), s * .55, 1.55, -1.2, .3, s * .35));
  asc.add(at(box(.75, .75, .06, M.alu), 0, .7, -1.45)); asc.add(at(cyl(.4, .4, .3, M.alu, 16), 0, 2.4, 0));
  for (const [x, z] of [[-1.7, -1.2], [1.7, -1.2], [-1.7, 1.2], [1.7, 1.2]]) { asc.add(at(box(.2, .2, .2, M.aluDark), x, 1.6, z)); for (const d of [[.2, 0, 0], [-.2, 0, 0], [0, .2, 0], [0, -.2, 0]]) asc.add(at(cyl(.035, .06, .14, M.dark, 8), x + d[0], 1.6 + d[1], z)); }
  asc.add(rod(V3(.9, 2.0, .6), V3(1.4, 2.7, .9), .03, M.alu)); asc.add(at(new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 6, 0, Math.PI * 2, 0, .8), Mt(0xf2f0ea, { side: THREE.DoubleSide })), 1.45, 2.8, .95, -.5));
  part('ascenso', 'Etapa de ascenso', asc, V3(0, 1.2, 0), 'La cabina presurizada donde iban de pie los dos astronautas, sin asientos, mirando por dos ventanas triangulares. Era tan liviana que sus paredes, en algunas partes, eran más delgadas que tres hojas de papel. Al final despega usando la etapa de abajo como plataforma y se une al módulo de mando en órbita.');
  // astronautas, bandera y experimentos
  const A = [astronaut(), astronaut(0xf2f0ea)]; A[1].userData.m.children[0].material = Mt(0xf2f0ea, { roughness: .8 }); const crew = new THREE.Group(); A.forEach(a => crew.add(a)); g.add(crew);
  if (mis >= 13) { const band = at(cyl(.205, .205, .08, Mt(0xc8352b), 12), 0, 1.15, 0); A[0].userData.m.add(band); }       // desde el Apolo 13, el comandante lleva franjas rojas
  const flag = new THREE.Group(); flag.add(at(cyl(.025, .025, 2.2, M.alu, 6), 0, 1.1, 0)); flag.add(at(cyl(.015, .015, .95, M.alu, 6), .47, 2.15, 0, 0, 0, Math.PI / 2));
  const fc = document.createElement('canvas'); fc.width = 190; fc.height = 100; { const x = fc.getContext('2d'); for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#fff' : '#b22234'; x.fillRect(0, i * 100 / 13, 190, 100 / 13 + 1); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, 76, 54); x.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) x.fillRect(5 + c * 12, 4 + r * 10, 3, 3); }
  const ftx = new THREE.CanvasTexture(fc); ftx.colorSpace = THREE.SRGBColorSpace; const cloth = at(new THREE.Mesh(new THREE.PlaneGeometry(.95, .55, 8, 1), new THREE.MeshStandardMaterial({ map: ftx, side: THREE.DoubleSide, roughness: .8 })), .47, 1.85, 0);
  { const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * .03); } flag.add(cloth); const FP = mis === 11 ? V3(-3.2, 0, -7) : V3(-4.5, 0, -6.5); flag.position.set(FP.x, gy(FP.x, FP.z), FP.z); g.add(flag);
  const sci = new THREE.Group(); const SP = mis === 11 ? V3(4, 0, -7) : V3(6, 0, -12); sci.position.set(SP.x, gy(SP.x, SP.z), SP.z);
  if (mis === 11) { sci.add(at(box(.6, .45, .6, M.gold), 0, .25, 0)); for (const s of [-1, 1]) sci.add(at(box(.9, .02, .5, M.solar), s * .75, .4, 0)); sci.add(at(box(.6, .1, .6, Mt(0x9aa0a6, { metalness: .6 })), 1.8, .4, .6, -.5)); sci.add(rod(V3(1.8, 0, .6), V3(1.8, .35, .6), .03, M.alu)); }
  else { sci.add(at(box(.7, .35, .55, M.white), 0, .2, 0)); sci.add(at(cyl(.06, .06, .6, M.alu, 8), 0, .7, 0)); sci.add(at(new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 6, 0, Math.PI * 2, 0, .8), Mt(0xf2f0ea, { side: THREE.DoubleSide })), 0, 1.0, 0, -.6));
    sci.add(at(cyl(.2, .2, .45, Mt(0x4a4c50, { metalness: .6 }), 12), -1.3, .25, .5)); for (let k = 0; k < 6; k++) sci.add(at(box(.02, .45, .12, M.aluDark), -1.3 + Math.cos(k) * .22, .25, .5 + Math.sin(k) * .22, 0, -k));
    sci.add(at(cyl(.15, .2, .25, Mt(0xd0c8a0, { metalness: .8 }), 12), 1.4, .13, -.4)); }
  part('ciencia', mis === 11 ? 'Experimentos (EASEP)' : 'Estación científica ALSEP', sci, V3(0, .3, 0), mis === 11 ? 'Un sismógrafo con paneles solares y el retrorreflector láser: espejitos a los que los observatorios aún disparan láseres para medir la distancia a la Luna al milímetro. Así sabemos que se aleja 3,8 cm por año.' : 'La estación central con su antena hacia la Tierra, una batería nuclear (RTG) de plutonio que daba unos 70 W, un sismógrafo y otros experimentos unidos por cables. Las estaciones ALSEP mandaron datos hasta 1977; sus sismógrafos midieron lunamotos y choques de meteoritos.');
  // vehículo lunar (15, 16, 17) o carrito MET (14) o la Surveyor 3 (12)
  let lrv = null, met = null, surv = null, ball = null, feather = null, hammer = null, orange = null;
  if (J) { lrv = buildLRV(); g.add(lrv); }
  if (mis === 14) { met = new THREE.Group(); met.add(at(box(.6, .3, .9, M.alu), 0, .55, 0)); for (const s of [-1, 1]) met.add(at(cyl(.2, .2, .1, Mt(0x3a3a3a), 14), s * .38, .2, .2, 0, 0, Math.PI / 2)); met.add(rod(V3(0, .6, -.45), V3(0, 1.0, -1.1), .02, M.alu)); g.add(met);
    ball = at(new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), M.white), 0, 0, 0); g.add(ball); }
  if (mis === 12) { surv = new THREE.Group(); surv.add(at(cyl(.06, .06, 1.4, M.alu, 6), 0, .7, 0)); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; surv.add(rod(V3(0, .6, 0), V3(Math.cos(a) * 1.3, .05, Math.sin(a) * 1.3), .03, M.alu)); } surv.add(at(box(.8, .02, .6, M.solar), 0, 1.5, 0, -.5)); surv.add(at(box(.4, .3, .3, M.white), .3, .7, 0)); surv.position.set(14, gy(14, -14), -14); g.add(surv); }
  if (mis === 15) { hammer = at(box(.06, .3, .06, M.aluDark), 0, 0, 0); feather = at(box(.02, .2, .06, Mt(0xe8e0d0)), 0, 0, 0); g.add(hammer, feather); }
  if (mis === 17) { orange = at(new THREE.Mesh(new THREE.CircleGeometry(.8, 16), Mt(0xd9792b, { roughness: 1 })), 9, gy(9, 4) + .02, 4, -Math.PI / 2); orange.visible = false; g.add(orange); }
  const prints = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .006, .3), Mt(0x5a5853, { roughness: 1 }), 300), pm = new THREE.Matrix4(); prints.count = 0; g.add(prints); let pN = 0, lastP = [V3(), V3()];
  const tracks = new THREE.InstancedMesh(new THREE.BoxGeometry(.24, .006, .35), Mt(0x55534e, { roughness: 1 }), 400); tracks.count = 0; g.add(tracks); let tN = 0, lastT = V3();
  const T = J ? 60 : 50, LIFT = J ? 52 : 42, LADDER = V3(0, 0, -3.6);
  // caminos de los astronautas: [t, x, z]
  const p1 = [[0, 0, -3.3], [7, 0, -3.3], [8.5, LADDER.x - .3, -4.2], [12, FP.x + .7, FP.z + .6], [15, FP.x + .7, FP.z + .6], [18, SP.x - 1, SP.z + 1], [24, SP.x - 1, SP.z + 1]];
  const p2 = [[0, 0, -3.3], [9, 0, -3.3], [10.5, LADDER.x + .5, -4.3], [13, FP.x - .6, FP.z + .8], [15, FP.x - .6, FP.z + .8], [18.5, SP.x + 1, SP.z + 1], [24, SP.x + 1, SP.z + 1]];
  if (mis === 11) { p1.push([30, 2, -9], [35, -1, -6], [38, 0, -3.3]); p2.push([30, -2, -9], [34, 1, -6], [39, 0, -3.3]); }
  if (mis === 12) { p1.push([30, 11, -12.5], [33, 11, -12.5], [38, 0, -3.3]); p2.push([30, 12, -11.5], [33, 12, -11.5], [39, 0, -3.3]); }
  if (mis === 14) { p1.push([28, 3, -15], [31, 3, -15], [36, 0, -3.3]); p2.push([28, 4, -14], [33, 4, -14], [38, 0, -3.3]); }
  const LRVP = [[0, 3.2, 1.5], [24, 3.2, 1.5], [26, 5, -2], [30, 12, -8], [34, 8, -18], [38, -6, -16], [42, -10, -4], [46, -4, 4], [49, 3.5, 3]];
  if (J) { p1.push([25, 2.8, 1.0], [26, 2.8, 1.0]); p2.push([25, 3.6, 1.0], [26, 3.6, 1.0]); p1.push([49, 2.8, 1.0], [51, 0, -3.3]); p2.push([49, 3.6, 1.0], [51.5, 0, -3.3]); }
  const toK = P => P.map(([t, x, z]) => [t, x, 0, z]);
  const K1 = toK(p1), K2 = toK(p2), KL = toK(LRVP);
  function act(time, env) {
    const t = time % T; kit.reset(); let step = 0;
    if (t < 1) { pN = 0; prints.count = 0; tN = 0; tracks.count = 0; lastP.forEach(p => p.set(0, -99, 0)); lastT.set(0, -99, 0); }
    // descenso
    if (t < 6) { const y = 12 * (1 - t / 6) ** 1.6; inner.position.set(0, y, 0); kit.flames[1].visible = true; kit.flames[1].material.opacity = .8 * flick(t); kit.flame.position.set(0, y, 0); kit.impact(t > 4.5 ? t - 4.5 : -1, .9, 0); crew.visible = false; }
    else { inner.position.set(0, 0, 0); crew.visible = t < LIFT - .5; }
    const sh = (o, from) => { o.visible = t > from; };
    sh(flag, 13); flag.rotation.z = mis === 11 && t > LIFT + .6 ? Math.min(1.45, (t - LIFT - .6) * 3) : 0; sh(sci, 18);
    // astronautas
    [[A[0], K1], [A[1], K2]].forEach(([a, K], i) => { const k = track(K, t), n = track(K, t + .05); const moving = n.p.distanceTo(k.p) > .002 && t > 6;
      const onLadder = t > 6 && t < (i ? 10.5 : 8.5) && t > (i ? 9 : 7), inside = t < (i ? 9 : 7);
      a.visible = !inside; let y = gy(k.p.x, k.p.z); if (onLadder) { const u = (t - (i ? 9 : 7)) / 1.5; y = 2.3 * (1 - u) + y * u; }
      const ride = J && t > 26 && t < 49; if (ride && lrv) { a.position.copy(lrv.position).add(V3(i ? .3 : -.3, .25, .15).applyAxisAngle(V3(0, 1, 0), lrv.rotation.y)); a.rotation.y = lrv.rotation.y; walkPose(a, 0, false); a.userData.m.position.y = 0; return; }
      a.position.set(k.p.x, y, k.p.z); if (moving) a.rotation.y = Math.atan2(-(n.p.x - k.p.x), -(n.p.z - k.p.z)); walkPose(a, t * 7 + i, moving);
      if (mis === 16 && i === 0 && t > 15 && t < 17.5) { a.userData.m.position.y = Math.max(0, Math.sin((t - 15) * 2.4) * .6); a.userData.arms[1].rotation.x = -2.6; }
      if (moving && !onLadder && pN < 300) { const lp = lastP[i]; if (lp.distanceToSquared(a.position) > .2) { lp.copy(a.position); pm.compose(V3(a.position.x, gy(a.position.x, a.position.z) + .005, a.position.z), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), a.rotation.y), V3(1, 1, 1)); prints.setMatrixAt(pN++, pm); prints.count = pN; prints.instanceMatrix.needsUpdate = true; } } });
    // vehículo lunar: se despliega de la etapa de descenso y da una vuelta
    if (lrv) { const unf = sm(19, 23, t); lrv.visible = t > 19; const k = track(KL, t), n = track(KL, t + .1); const y = gy(k.p.x, k.p.z) * unf + 1.6 * (1 - unf);
      lrv.position.set(k.p.x, y, k.p.z); if (n.p.distanceTo(k.p) > .001) lrv.rotation.y = Math.atan2(-(n.p.x - k.p.x), -(n.p.z - k.p.z)); lrv.rotation.x = (1 - unf) * 1.2; lrv.userData.wheels.forEach(w => w.children[0].rotation.x = -t * 6);
      if (t > 26 && t < 49 && tN < 400 && lastT.distanceToSquared(lrv.position) > .3) { lastT.copy(lrv.position); for (const s of [-.75, .75]) { const o = V3(s, 0, 0).applyAxisAngle(V3(0, 1, 0), lrv.rotation.y).add(lrv.position); pm.compose(V3(o.x, gy(o.x, o.z) + .005, o.z), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), lrv.rotation.y), V3(1, 1, 1)); tracks.setMatrixAt(tN++, pm); } tracks.count = tN; tracks.instanceMatrix.needsUpdate = true; } }
    if (met) { const k = track(K1, t); met.visible = t > 12; met.position.set(k.p.x + .9, gy(k.p.x + .9, k.p.z) , k.p.z + .3); met.rotation.y = A[0].rotation.y;
      const bt = t - 32; ball.visible = bt > 0 && bt < 6; if (ball.visible) { const u = bt / 6; ball.position.set(4 + u * 14, gy(4, -14) + .1 + Math.sin(u * Math.PI) * 6, -14 - u * 10); } }
    if (hammer) { const d = t - 30, show = d > -3 && d < 6, h = d < 0 ? 1.3 : Math.max(.03, 1.3 - .5 * 1.62 * d * d * .3); hammer.visible = feather.visible = show; const k = track(K1, t); hammer.position.set(k.p.x - .4, gy(k.p.x, k.p.z) + h, k.p.z - .5); feather.position.set(k.p.x + .4, gy(k.p.x, k.p.z) + h, k.p.z - .5);
      if (d > -3 && d < 6) A[0].userData.arms.forEach(a => a.rotation.x = -1.4); }
    if (orange) orange.visible = t > 38;
    // despegue de la etapa de ascenso
    const asc0 = V3(0, 2.6, 0), u = liftoff(kit, asc, asc0, t, LIFT, 0); if (u > 0 && u < .8) kit.impact(u, .6, 0);
    if (t < 6) step = 0; else if (t < 13) step = 1; else if (t < 18) step = 2; else if (t < (J ? 26 : 26)) step = 3; else if (t < LIFT) step = 4; else step = 5;
    if (env && env.sun) { env.sun.intensity = 3.2; }
    const look = t < 6 ? Math.max(2, inner.position.y * .8 + 2) : u > 0 ? Math.min(20, 2.6 + asc.position.y * .7) : 1.5;
    const foc = J && t > 24 && t < 49 && lrv ? lrv.position.clone() : t > 6 && t < LIFT ? A[0].position.clone().add(A[1].position).multiplyScalar(.5) : V3();
    return { step, look, lookX: foc.x * .6, lookZ: foc.z * .6,
      kv: [['Momento', ['Descenso', 'Bajan por la escalera', 'La bandera', 'Los experimentos', J ? 'En el vehículo lunar' : mis === 14 ? 'Caminata con el carrito MET' : mis === 12 ? 'Visita a la Surveyor 3' : 'Caminata y muestras', 'Despegue'][step]], ['Muestras traídas', ({ 11: '21,5 kg', 12: '34,4 kg', 14: '42 kg', 15: '77 kg', 16: '95,8 kg', 17: '110,5 kg' })[mis]], ['Tiempo fuera del módulo', ({ 11: '2 h 31 min', 12: '7 h 45 min (2 salidas)', 14: '9 h 22 min (2 salidas)', 15: '18 h 30 min (3 salidas)', 16: '20 h 14 min (3 salidas)', 17: '22 h (3 salidas)' })[mis]], ['Distancia en el vehículo', J ? ({ 15: '27,8 km', 16: '26,7 km', 17: '35,9 km' })[mis] : '— (a pie)']] };
  }
  function reset() { kit.reset(); inner.position.set(0, 0, 0); asc.position.set(0, 2.6, 0); asc.visible = true; crew.visible = true; flag.visible = sci.visible = true; flag.rotation.z = 0;
    A[0].position.set(-1.2, gy(-1.2, -5), -5); A[1].position.set(1.4, gy(1.4, -5.2), -5.2); A.forEach(a => { a.visible = true; a.rotation.y = 0; walkPose(a, 0, false); });
    if (lrv) { lrv.visible = true; lrv.position.set(4.5, gy(4.5, -3), -3); lrv.rotation.set(0, .6, 0); } if (met) { met.visible = true; met.position.set(-2.5, gy(-2.5, -4.5), -4.5); } if (ball) ball.visible = false; if (hammer) hammer.visible = feather.visible = false; if (orange) orange.visible = true;
    prints.count = 0; pN = 0; tracks.count = 0; tN = 0; lastP.forEach(p => p.set(0, -99, 0)); lastT.set(0, -99, 0); }
  shadows(g); prints.castShadow = tracks.castShadow = false; reset();
  return { group: g, parts, act, reset };
}

// ---------- fichas: lanzamiento, viaje, llegada (datos NASA/JPL) ----------
const ROVERS = {
  m2020: { name: 'Perseverance', sub: 'Mars 2020 · NASA/JPL', build: () => buildMSL('perse'), mass: '1.025 kg', size: '3,0 m de largo · 2,7 m de ancho · 2,2 m de alto', speed: 'hasta 152 m/h (0,042 m/s)',
    launch: [['Despegue', '30 de julio de 2020, 11:50 UTC'], ['Cohete', 'Atlas V 541 (ULA), 4 propulsores sólidos'], ['Plataforma', 'SLC‑41, Cabo Cañaveral, Florida'], ['Viaje', '203 días · 472 millones de km'], ['Llegada', '18 de febrero de 2021, 20:55 UTC'], ['Lugar', 'Cráter Jezero (18,44° N, 77,45° E)'], ['Misión prevista', '1 año marciano (687 días)'], ['Estado', 'Funcionando (más de 45 km recorridos)']],
    edl: [['Entrada', '125 km de altura a 19.500 km/h; el escudo térmico llega a 1.300 °C'], ['Paracaídas', 'a 11 km y 1.500 km/h: el más grande llevado a Marte, 21,5 m'], ['Navegación relativa al terreno', 'compara fotos con el mapa y elige un punto seguro entre las rocas'], ['Grúa aérea', '8 retrocohetes frenan a 2,7 km/h; el rover baja colgado de 3 cables de 7,6 m'], ['Suelo', 'corta los cables y la grúa se aleja volando; «siete minutos de terror», todo automático']],
    firsts: ['Primer sonido grabado en Marte', 'Primer vuelo en otro planeta (Ingenuity)', 'Primer oxígeno fabricado en Marte (MOXIE)', 'Primeras muestras selladas para traer a la Tierra'] },
  msl: { name: 'Curiosity', sub: 'Mars Science Laboratory · NASA/JPL', build: () => buildMSL('curio'), mass: '899 kg', size: '2,9 m de largo · 2,7 m de ancho · 2,2 m de alto', speed: 'hasta 144 m/h (0,04 m/s)',
    launch: [['Despegue', '26 de noviembre de 2011, 15:02 UTC'], ['Cohete', 'Atlas V 541 (ULA), 4 propulsores sólidos'], ['Plataforma', 'SLC‑41, Cabo Cañaveral, Florida'], ['Viaje', '254 días · 567 millones de km'], ['Llegada', '6 de agosto de 2012, 05:17 UTC'], ['Lugar', 'Cráter Gale (4,59° S, 137,44° E)'], ['Misión prevista', '1 año marciano (687 días)'], ['Estado', 'Funcionando (más de 37 km; sube el monte Sharp)']],
    edl: [['Entrada', '125 km de altura a 21.000 km/h, guiada como una cápsula Apolo'], ['Paracaídas', 'a 11 km, de 16 m de diámetro, soporta 29 toneladas de fuerza'], ['Retrocohetes', 'la etapa de descenso enciende 8 motores y frena a 2,7 km/h'], ['Grúa aérea', 'estrenada aquí: el rover baja colgado de cables porque es demasiado pesado para bolsas de aire'], ['Suelo', '«Siete minutos de terror»: la señal tardaba 14 min, así que todo pasó solo']],
    firsts: ['Primer aterrizaje con grúa aérea', 'Primer taladro en Marte', 'Encontró un antiguo lago habitable (bahía Yellowknife)', 'Detectó moléculas orgánicas y metano estacional'] },
  merb: { name: 'Opportunity', sub: 'Mars Exploration Rover B · NASA/JPL', build: () => buildMER('oppy'), mass: '185 kg', size: '1,6 m de largo · 2,3 m de ancho con los paneles · 1,5 m de alto', speed: 'hasta 5 cm/s; con su autonavegación, 1 cm/s en promedio', v: .05, small: true,
    launch: [['Despegue', '8 de julio de 2003, 03:18 UTC'], ['Cohete', 'Delta II 7925H (más sólidos grandes)'], ['Plataforma', 'SLC‑17B, Cabo Cañaveral, Florida'], ['Viaje', '201 días'], ['Llegada', '25 de enero de 2004, 05:05 UTC'], ['Lugar', 'Meridiani Planum, dentro del cráter Eagle (1,95° S, 354,47° E)'], ['Misión prevista', '90 soles (unos 3 meses)'], ['Estado', 'Terminada: trabajó casi 15 años; una tormenta de polvo global la apagó el 10 de junio de 2018. Recorrió 45,16 km']],
    edl: [['Entrada', 'a 128 km de altura y unos 19.000 km/h, protegido por un escudo térmico'], ['Paracaídas', 'de 15 m, a unos 8,6 km de altura'], ['Brida', 'el módulo baja colgado de una cuerda de 20 m bajo la cápsula'], ['Bolsas de aire', 'se inflan segundos antes; tres retrocohetes frenan y se corta la cuerda'], ['Rebotes', 'cae envuelto en bolsas, rebota y rueda cientos de metros… y se metió justo dentro del pequeño cráter Eagle: un «hoyo en uno»']],
    firsts: ['Aterrizó dentro de un cráter de 22 m: un «hoyo en uno»', 'Halló «arándanos» de hematita: bolitas que se forman en agua', 'Encontró la primera roca meteorito en otro planeta', 'Recorrió 45,16 km: récord fuera de la Tierra durante años'] },
  mera: { name: 'Spirit', sub: 'Mars Exploration Rover A · NASA/JPL', build: () => buildMER('spirit'), mass: '185 kg', size: '1,6 m de largo · 2,3 m de ancho con los paneles · 1,5 m de alto', speed: 'hasta 5 cm/s; con su autonavegación, 1 cm/s en promedio', v: .05, small: true,
    launch: [['Despegue', '10 de junio de 2003, 17:58 UTC'], ['Cohete', 'Delta II 7925'], ['Plataforma', 'SLC‑17A, Cabo Cañaveral, Florida'], ['Viaje', '208 días'], ['Llegada', '4 de enero de 2004, 04:35 UTC'], ['Lugar', 'Cráter Gusev (14,57° S, 175,47° E)'], ['Misión prevista', '90 soles (unos 3 meses)'], ['Estado', 'Terminada: trabajó más de 6 años; atascada en arena desde 2009, último contacto el 22 de marzo de 2010. Recorrió 7,73 km']],
    edl: [['Entrada', 'a 128 km de altura y unos 19.000 km/h, protegido por un escudo térmico'], ['Paracaídas', 'de 15 m, a unos 8,6 km de altura'], ['Brida', 'el módulo baja colgado de una cuerda de 20 m bajo la cápsula'], ['Bolsas de aire', 'se inflan segundos antes; tres retrocohetes frenan y se corta la cuerda'], ['Rebotes', 'cae envuelto en bolsas, rebota unas dos docenas de veces y rueda cientos de metros; luego se abren los pétalos y el rover baja']],
    firsts: ['El primero de los gemelos en llegar', 'Subió a la cima de Husband Hill, en las colinas Columbia', 'Con una rueda rota descubrió sílice de aguas termales', 'Encontró carbonatos (roca Comanche): señal de agua poco ácida'] },
  mpf: { name: 'Sojourner', sub: 'Mars Pathfinder · NASA/JPL', build: buildSojourner, mass: '10,6 kg', size: '65 cm de largo · 48 cm de ancho · 30 cm de alto', speed: '1 cm/s (36 m por hora)', v: .01, noSim: true, edlTitle: 'El aterrizaje rebotando',
    view: { ty: .18, cam: [1.5, .8, 1.6], drv: [1.2, .6, 1.4], back: 1.4, up: .55, max: 2.4 },
    driveNote: 'En 83 días recorrió unos 100 m en total, siempre a menos de 12 m del módulo, para no perder la señal de radio.',
    launch: [['Despegue', '4 de diciembre de 1996'], ['Cohete', 'Delta II 7925'], ['Plataforma', 'LC‑17B, Cabo Cañaveral, Florida'], ['Viaje', '7 meses'], ['Llegada', '4 de julio de 1997'], ['Lugar', 'Ares Vallis, en Chryse Planitia (19,13° N, 326,78° E)'], ['Misión prevista', '7 soles (una semana)'], ['Estado', 'Terminada: trabajó 83 soles; última señal del módulo el 27 de septiembre de 1997']],
    edl: [['Entrada directa', 'sin entrar antes en órbita, a unos 27.000 km/h'], ['Paracaídas', 'frena la cápsula; el módulo baja colgado de una cuerda'], ['Bolsas de aire', 'se inflan alrededor del módulo; tres retrocohetes frenan casi del todo'], ['Rebotes', 'cae, rebota más de una docena de veces y rueda hasta detenerse: el primer aterrizaje con bolsas en Marte'], ['Pétalos', 'se desinflan las bolsas, se abren los tres pétalos y Sojourner baja por una rampa']],
    firsts: ['El primer rover en otro planeta', 'Estrenó la suspensión rocker‑bogie', 'Estrenó el aterrizaje con bolsas de aire', 'Tenía que durar una semana y duró casi tres meses'] },
  zhurong: { name: 'Zhurong', sub: 'Tianwen‑1 · Administración Espacial Nacional de China', build: buildZhurong, mass: '240 kg', size: '2,6 m de largo · 3 m de ancho con las alas · 1,85 m de alto', speed: 'unos 200 m por hora como máximo', v: .055, noSim: true, edlTitle: 'Los nueve minutos de terror',
    view: { ty: .85, cam: [4.6, 2.4, 4.8], drv: [4, 2.1, 5.2], back: 5.2, up: 2.2, max: 8 },
    launch: [['Despegue', '23 de julio de 2020, 04:41 UTC'], ['Cohete', 'Larga Marcha 5'], ['Plataforma', 'LC‑101, Wenchang, isla de Hainan (China)'], ['Órbita de Marte', '10 de febrero de 2021, junto al orbitador Tianwen‑1'], ['Llegada', '14 de mayo de 2021, 23:18 UTC'], ['Bajó del módulo', '22 de mayo de 2021, por una rampa'], ['Lugar', 'Utopia Planitia (25,1° N, 109,9° E)'], ['Misión prevista', '90 soles (unos 3 meses)'], ['Estado', 'Dormido desde mayo de 2022: no despertó tras el invierno. Recorrió 1.921 m']],
    edl: [['Separación', 'la cápsula se suelta del orbitador, que la llevó tres meses en órbita'], ['Entrada', 'escudo térmico contra la atmósfera'], ['Paracaídas', 'se abre y luego se suelta el escudo'], ['Retrocohete', 'un motor frena, el módulo se queda flotando, busca un lugar sin rocas con láser y cámaras, y baja'], ['Primer intento', 'China fue el segundo país en manejar un rover en Marte, y lo logró en su primer intento']],
    firsts: ['Primer rover chino en Marte, a la primera', 'Una cámara suelta en el suelo le sacó una foto de grupo con el módulo', 'Su radar vio una antigua playa enterrada', 'Se calentaba con cera que se derrite de día'] },
  phx: { name: 'Phoenix', sub: 'Phoenix Mars Lander · NASA/JPL · Universidad de Arizona', build: buildPhoenix, lander: true, mass: '350 kg (664 kg al despegar)', size: '5,5 m de ancho con los paneles · unos 2,2 m de alto', speed: 'no se mueve: es un módulo fijo con un brazo de 2,35 m', speedLabel: 'Movimiento',
    view: { ty: 1.0, cam: [5.2, 3.2, -5.4], drv: [3.6, 2.4, -4.6], back: 6, up: 2.6, max: 9 }, padName: 'Ver el despegue en Cabo Cañaveral',
    act: { title: 'Cavando hasta el hielo', text: 'Un verano polar en 36 segundos: el brazo cava la zanja Dodo‑Goldilocks, destapa hielo y lo lleva al horno. Fíjate en el Sol: da vueltas bajo en el cielo y nunca se pone.',
      steps: ['El brazo se despliega', 'Cava la zanja raspando hacia el módulo', 'Aparece hielo blanco a unos 5 cm', 'Lleva la muestra al horno TEGA, que la calienta', 'El lidar verde ve nieve que cae de las nubes y se evapora en el aire', 'Los terrones de hielo desaparecen en 4 soles: eran hielo de agua'] },
    launch: [['Despegue', '4 de agosto de 2007, 09:26 UTC'], ['Cohete', 'Delta II 7925'], ['Plataforma', 'SLC‑17A, Cabo Cañaveral, Florida'], ['Viaje', '295 días · 680 millones de km'], ['Llegada', '25 de mayo de 2008, 23:38 UTC'], ['Lugar', 'Vastitas Borealis, llanura polar (68,22° N, 234,25° E)'], ['Misión prevista', '90 soles (unos 3 meses)'], ['Estado', 'Terminada: trabajó 157 soles; última señal el 2 de noviembre de 2008. El invierno lo cubrió de hielo seco']],
    edl: [['Entrada', 'a 125 km de altura y unos 20.000 km/h; el escudo térmico se calienta a más de 1.400 °C'], ['Paracaídas', 'a 12,9 km de altura, 7 segundos más tarde de lo previsto'], ['Foto histórica', 'el orbitador MRO lo fotografió desde la órbita colgando de su paracaídas: la primera foto de una nave bajando a otro planeta'], ['Propulsores', 'a 1 km se suelta y 12 motores en pulsos lo frenan; se apagan al tocar'], ['Suelo', 'toca a unos 9 km/h sobre sus tres patas; los chorros dejaron ver hielo bajo el módulo']],
    firsts: ['Primero en tocar y probar hielo de agua en Marte', 'Su bajada en paracaídas fue fotografiada desde la órbita', 'Vio nieve cayendo de las nubes marcianas', 'Descubrió percloratos en el suelo'] },
  insight: { name: 'InSight', sub: 'Interior Exploration using Seismic Investigations · NASA/JPL', build: buildInSight, lander: true, mass: '358 kg (694 kg al despegar)', size: '6 m de ancho con los paneles · cubierta a 1 m del suelo', speed: 'no se mueve: es un módulo fijo con un brazo de 2,4 m', speedLabel: 'Movimiento',
    view: { ty: .8, cam: [4.6, 3.0, -5.2], drv: [3.4, 2.2, -4.2], back: 6, up: 2.6, max: 9 }, padName: 'Ver el despegue en Vandenberg', seismo: true,
    act: { title: 'Escuchando el interior de Marte', text: 'El brazo coloca los instrumentos uno por uno y el sismógrafo escucha: primero el viento, luego los golpes del topo y al final el martemoto más grande medido. En 52 segundos, lo que tomó años.',
      steps: ['La garra toma el sismógrafo SEIS de la cubierta', 'Lo apoya en el suelo (19 de diciembre de 2018)', 'Lo tapa con el escudo WTS (2 de febrero de 2019)', 'Coloca el topo HP³ al otro lado (12 de febrero de 2019)', 'El topo martilla para enterrarse… y se atasca', 'Martemoto S1222a, magnitud 4,7 (4 de mayo de 2022): llegan las ondas P y luego las S, más fuertes'] },
    launch: [['Despegue', '5 de mayo de 2018, 11:05 UTC'], ['Cohete', 'Atlas V 401 (sin propulsores sólidos)'], ['Plataforma', 'SLC‑3E, Base Vandenberg, California: la primera misión a otro planeta lanzada desde la costa oeste'], ['Viaje', '205 días · 485 millones de km, con los CubeSats MarCO A y B al lado'], ['Llegada', '26 de noviembre de 2018, 19:53 UTC'], ['Lugar', 'Elysium Planitia (4,50° N, 135,62° E)'], ['Misión prevista', '1 año marciano (unos 2 años terrestres)'], ['Estado', 'Terminada: trabajó 1.446 soles; último contacto el 15 de diciembre de 2022, cubierto de polvo']],
    edl: [['Entrada', 'a 128 km de altura y 19.800 km/h; el escudo térmico llega a unos 1.500 °C'], ['Paracaídas', 'a unos 12 km de altura y 1.400 km/h'], ['Radar', 'mide la distancia al suelo; se sueltan el escudo y luego el paracaídas'], ['Propulsores', '12 motores lo frenan hasta unos 8 km/h y se apaga al tocar'], ['En vivo', 'los CubeSats MarCO retransmitieron el aterrizaje: en la Tierra supieron que llegó bien en 8 minutos, no horas']],
    firsts: ['Primeros sismos medidos en otro planeta: más de 1.300', 'Midió el núcleo de Marte: líquido, de unos 1.830 km de radio', 'Primer instrumento puesto en el suelo de otro planeta por un brazo', 'Primeros CubeSats en otro planeta (MarCO)'] },
  vk1: { name: 'Viking 1', sub: 'Viking Lander 1 · NASA (Langley y JPL) · hoy «Estación Thomas Mutch»', build: hf => buildViking(hf, 1), lander: true, noSim: true, scan: true, mass: '572 kg en el suelo (con el orbitador: 3.530 kg)', size: '1,5 m de base · unos 2 m de alto con la antena', speed: 'no se mueve: brazo de cinta que se estira 3 m', speedLabel: 'Movimiento',
    view: { ty: .8, cam: [4.4, 2.8, -4.6], drv: [3.2, 2.1, -4.0], back: 6, up: 2.6, max: 9 }, edlTitle: 'Del orbitador al suelo',
    act: { title: 'Buscando vida', text: 'El brazo estira su cinta, cava y echa tierra en los laboratorios. Mientras tanto, la cámara arma su foto línea por línea, como en 1976. Lo que tomó meses pasa en 46 segundos.',
      steps: ['El brazo estira su cinta hasta 3 m y cava una zanja', 'Echa la tierra en el embudo de biología', 'Liberación marcada: sale gas «marcado»… ¿hay algo vivo?', 'Otra muestra va al GCMS: no encuentra moléculas orgánicas', 'El debate sigue hasta hoy'] },
    launch: [['Despegue', '20 de agosto de 1975, 21:22 UTC'], ['Cohete', 'Titan IIIE con etapa Centaur'], ['Plataforma', 'LC‑41, Cabo Cañaveral, Florida'], ['Viaje', '304 días hasta la órbita de Marte (19 de junio de 1976); un mes buscando un lugar seguro'], ['Llegada', '20 de julio de 1976, 11:53 UTC, a las 4 de la tarde en Marte'], ['Lugar', 'Chryse Planitia (22,27° N, 312,05° E)'], ['Misión prevista', '90 días'], ['Estado', 'Terminada: funcionó 6 años y 4 meses (2.245 soles); la señal se perdió el 13 de noviembre de 1982 por un comando equivocado']],
    edl: [['Separación', 'se suelta del orbitador y enciende 12 toberas pequeñas para bajar de la órbita (−180 m/s)'], ['Entrada', 'unas 3 horas después, protegida por un escudo térmico, mide la atmósfera mientras cae'], ['Paracaídas', 'de 16 m, a 6 km de altura y 250 m/s; se suelta el escudo y salen las patas'], ['Motores', 'a 1,5 km, tres motores de 18 toberas encienden 40 segundos'], ['Suelo', 'toca a 2,4 m/s con 22 kg de combustible de sobra; 25 segundos después empieza a sacar la primera foto']],
    firsts: ['Primer aterrizaje en Marte que funcionó por largo tiempo (el Mars 3 soviético, en 1971, transmitió solo unos segundos)', 'Primera foto desde el suelo de Marte: su propia pata', 'Primeros experimentos para buscar vida en otro planeta', 'Funcionó más de 6 años con energía nuclear'] },
  vk2: { name: 'Viking 2', sub: 'Viking Lander 2 · NASA (Langley y JPL) · hoy «Estación Gerald Soffen»', build: hf => buildViking(hf, 2), lander: true, noSim: true, scan: true, mass: '572 kg en el suelo (con el orbitador: 3.530 kg)', size: '1,5 m de base · unos 2 m de alto con la antena', speed: 'no se mueve: brazo de cinta que se estira 3 m', speedLabel: 'Movimiento',
    view: { ty: .8, cam: [4.4, 2.8, -4.6], drv: [3.2, 2.1, -4.0], back: 6, up: 2.6, max: 9 }, edlTitle: 'Del orbitador al suelo',
    act: { title: 'Bajo las rocas y bajo la escarcha', text: 'En Utopia, el brazo empuja una roca para sacar tierra que estaba protegida del Sol, y la lleva a los laboratorios. Al final llega el invierno y aparece escarcha. Lo que tomó años pasa en 46 segundos.',
      steps: ['El brazo empuja una roca a un lado', 'Cava donde estaba la roca y llena el embudo de biología', 'La liberación marcada vuelve a dar gas, igual que en el Viking 1', 'El GCMS tampoco encuentra moléculas orgánicas', 'Llega el invierno: escarcha sobre el suelo'] },
    launch: [['Despegue', '9 de septiembre de 1975, 18:39 UTC'], ['Cohete', 'Titan IIIE con etapa Centaur'], ['Plataforma', 'LC‑41, Cabo Cañaveral, Florida'], ['Viaje', '333 días hasta la órbita de Marte (7 de agosto de 1976)'], ['Llegada', '3 de septiembre de 1976, 22:37 UTC'], ['Lugar', 'Utopia Planitia (47,64° N, 134,29° E), más al norte, en una llanura llena de rocas'], ['Misión prevista', '90 días'], ['Estado', 'Terminada: funcionó 3 años y 7 meses (1.281 soles), hasta que fallaron sus baterías el 11 de abril de 1980']],
    edl: [['Separación', 'se suelta del orbitador y enciende 12 toberas para bajar de la órbita'], ['Entrada', 'escudo térmico y medición de la atmósfera al caer'], ['Paracaídas', 'de 16 m, a 6 km de altura'], ['Motores', 'tres motores de 18 toberas en el último kilómetro y medio'], ['Suelo', 'el radar se confundió con una roca y encendió un propulsor de más: quedó inclinado 8°, con una pata sobre una piedra']],
    firsts: ['Fotografió escarcha de agua sobre el suelo de Marte en invierno', 'Su sismómetro funcionó (el del Viking 1 nunca se destrabó)', 'Movió rocas con su brazo para tomar tierra que estaba debajo', 'Junto con el Viking 1 enviaron más de 4.500 fotos desde el suelo'] },
  mars2: { name: 'Mars 2', sub: 'Mars 2 · URSS · módulo de descenso M‑71', build: hf => buildSoviet(hf, 2), view: { ty: .7, cam: [3.6, 2.3, -3.8], drv: [12, 8, -17], back: 6, up: 2.6, max: 40 }, lander: true, noSim: true, crash: true, speedLabel: 'Estado', edlTitle: 'La llegada', mass: '358 kg la esfera que debía llegar al suelo', size: 'esfera de 1,2 m con cuatro pétalos', speed: 'se estrelló el 27 de noviembre de 1971',
    act: { title: 'El primero en llegar… estrellado', text: 'Reconstrucción: el módulo entra con un ángulo demasiado empinado y el paracaídas no llega a frenarlo. Aun así, fue el primer objeto hecho por humanos que tocó Marte.',
      steps: ['El módulo entra demasiado empinado', 'El paracaídas no alcanza a frenarlo', 'Choque: el primer objeto humano en Marte', 'Nunca envió datos desde el suelo'] },
    launch: [['Despegue', '19 de mayo de 1971, 16:22 UTC'], ['Cohete', 'Protón‑K con etapa Blok D'], ['Plataforma', 'Baikonur (hoy Kazajistán)'], ['Llegada', '27 de noviembre de 1971'], ['Lugar', 'cerca de Hellas (posición aproximada)'], ['Orbitador', 'siguió funcionando y fotografió Marte durante meses'], ['Estado', 'el módulo se estrelló; nunca envió datos']],
    edl: [['Separación', 'el módulo se soltó del orbitador horas antes de llegar'], ['Entrada', 'un error dejó el ángulo de entrada demasiado empinado'], ['Paracaídas', 'no alcanzó a frenarlo a tiempo'], ['Suelo', 'choque a gran velocidad']],
    firsts: ['Primer objeto hecho por humanos que llegó al suelo de Marte', 'Llevaba el primer rover enviado a Marte, el PrOP‑M', 'Su orbitador fue de los primeros en estudiar Marte desde la órbita'] },
  mars3: { name: 'Mars 3', sub: 'Mars 3 · URSS · módulo de descenso M‑71', build: hf => buildSoviet(hf, 3), view: { ty: .7, cam: [3.6, 2.3, -3.8], drv: [12, 8, -17], back: 6, up: 2.6, max: 40 }, lander: true, noSim: true, crash: true, speedLabel: 'Estado', edlTitle: 'La llegada', scan: true, mass: '358 kg la esfera de aterrizaje (1.210 kg con escudo y cohetes)', size: 'esfera de 1,2 m con cuatro pétalos', speed: 'aterrizó y calló a los 20 s',
    act: { title: '20 segundos en Marte', text: 'Reconstrucción: paracaídas, cohete de frenado, pétalos abiertos y la primera señal desde el suelo de Marte… que se cortó a los 20 segundos, en plena tormenta de polvo global.',
      steps: ['Baja en paracaídas en plena tormenta de polvo', 'Un cohete lo frena y se lleva el paracaídas; golpe y pétalos abiertos', 'A los 90 s empieza a mandar una imagen…', 'El rover PrOP‑M debía salir con su cable (nunca se supo si salió)', 'A los 20 s, silencio para siempre'] },
    launch: [['Despegue', '28 de mayo de 1971, 15:26 UTC'], ['Cohete', 'Protón‑K con etapa Blok D'], ['Plataforma', 'Baikonur (hoy Kazajistán)'], ['Llegada', '2 de diciembre de 1971, 13:52 UTC'], ['Lugar', 'cerca del cráter Ptolemaeus (unos 45° S, 202° E)'], ['Duró', 'unos 20 segundos de señal, 90 s después de aterrizar'], ['Estado', 'en 2013 unos aficionados creyeron verlo en fotos de HiRISE; no está confirmado']],
    edl: [['Separación', 'a las 09:14 UTC, 4 h 35 min antes de llegar'], ['Entrada', 'a unos 5,7 km/s, frenado por un escudo cónico de 2,9 m'], ['Paracaídas', 'frena la esfera; luego un cohete la frena más y aparta el paracaídas'], ['Suelo', 'espuma alrededor de la esfera para aguantar el golpe; los pétalos la enderezan']],
    firsts: ['Primer aterrizaje suave en Marte', 'Primera señal enviada desde el suelo de Marte (unos 20 s)', 'Primera imagen desde el suelo, aunque solo 70 líneas grises sin detalles', 'Llevaba el rover PrOP‑M con esquís y un cable de 15 m'] },
  mars6: { name: 'Mars 6', sub: 'Mars 6 · URSS · módulo de descenso M‑73', build: hf => buildSoviet(hf, 6), view: { ty: .7, cam: [3.6, 2.3, -3.8], drv: [12, 8, -17], back: 6, up: 2.6, max: 40 }, lander: true, noSim: true, crash: true, speedLabel: 'Estado', edlTitle: 'La llegada', mass: '635 kg el módulo de descenso', size: 'esfera con cuatro pétalos, como el de Mars 3', speed: 'perdido al aterrizar',
    act: { title: 'Datos al caer', text: 'Reconstrucción: durante 224 segundos envía las primeras mediciones del aire de Marte tomadas mientras bajaba. Justo al encender el cohete de frenado, la señal se corta.',
      steps: ['Baja en paracaídas enviando datos del aire', 'Primeras mediciones de la atmósfera tomadas al bajar', 'Al encender el cohete de frenado, la señal se corta', 'Nunca se supo si llegó entero'] },
    launch: [['Despegue', '5 de agosto de 1973, 17:45 UTC'], ['Cohete', 'Protón‑K con etapa Blok D'], ['Plataforma', 'Baikonur (hoy Kazajistán)'], ['Llegada', '12 de marzo de 1974; entrada a las 09:05:53 UTC'], ['Lugar', 'Margaritifer Terra (23,9° S, 19,4° O)'], ['Señal perdida', '09:11:05 UTC, al ir a encender los cohetes'], ['Estado', 'perdido; un chip defectuoso arruinó buena parte de los datos']],
    edl: [['Separación', 'a unos 48.000 km de Marte'], ['Entrada', 'frena de 5.600 a 600 m/s con su escudo'], ['Paracaídas', 'mientras baja mide temperatura, presión y composición del aire'], ['Cohete', 'debía encenderse en los últimos segundos: ahí se perdió la señal']],
    firsts: ['Primeras mediciones de la atmósfera de Marte tomadas mientras bajaba', '224 segundos de datos durante la bajada', 'Llegó a la superficie, aunque no se sabe en qué estado'] },
  beagle: { name: 'Beagle 2', sub: 'Beagle 2 · Reino Unido / ESA · viajó con Mars Express', build: buildBeagle, view: { ty: .25, cam: [1.7, 1.1, -1.9], drv: [6, 4, -8], back: 6, up: 2.6, max: 40 }, lander: true, noSim: true, crash: true, speedLabel: 'Estado', edlTitle: 'La llegada', mass: 'unos 33 kg en el suelo (69 kg con su sistema de aterrizaje)', size: 'menos de 1 m cerrado, menos de 2 m abierto', speed: 'aterrizó, pero quedó mudo',
    act: { title: 'Casi lo logra', text: 'Reconstrucción de lo que mostraron las fotos de HiRISE en 2015: aterrizó bien, abrió la tapa y algunos paneles, pero el último panel quedó cerrado sobre la antena.',
      steps: ['Rebota envuelto en bolsas de aire', 'Las bolsas se sueltan y queda en el suelo', 'Abre la tapa y los paneles… pero no todos', 'El último panel tapa la antena: silencio', 'En 2015 la cámara HiRISE lo encuentra a 5 km del centro previsto'] },
    launch: [['Despegue', '2 de junio de 2003, con la sonda Mars Express'], ['Cohete', 'Soyuz‑FG con etapa Fregat'], ['Plataforma', 'Baikonur (hoy Kazajistán)'], ['Separación', '19 de diciembre de 2003'], ['Llegada', '25 de diciembre de 2003, Navidad'], ['Lugar', 'Isidis Planitia (11,5° N, 90,4° E)'], ['Estado', 'perdido hasta 2015, cuando HiRISE lo encontró con sus paneles a medio abrir']],
    edl: [['Separación', 'Mars Express lo suelta 6 días antes'], ['Entrada', 'escudo térmico'], ['Paracaídas', 'un paracaídas pequeño y luego el principal'], ['Bolsas de aire', 'rebota envuelto en bolsas, que luego se sueltan'], ['Suelo', 'aterrizó bien: las fotos muestran el paracaídas y la cubierta cerca']],
    firsts: ['Primer módulo británico enviado a otro planeta', 'Encontrado 11 años después en fotos desde la órbita', 'Llevaba un «topo» que se arrastraba para sacar tierra de debajo de las piedras'] },
  mpl: { name: 'Mars Polar Lander', sub: 'Mars Surveyor ’98 · NASA/JPL', build: buildMPL, view: { ty: .7, cam: [3.6, 2.3, -3.8], drv: [12, 8, -17], back: 6, up: 2.6, max: 40 }, lander: true, noSim: true, crash: true, speedLabel: 'Estado', edlTitle: 'La llegada', mass: '290 kg', size: '3,6 m de ancho con los paneles · 1,06 m de alto', speed: 'se estrelló el 3 de diciembre de 1999',
    act: { title: 'Una señal falsa a 40 metros', text: 'Reconstrucción de la causa más probable, según la junta que investigó el fallo: los motores se apagan a 40 m porque el programa cree que las patas ya tocaron el suelo.',
      steps: ['Baja con los motores encendidos', 'A 40 m el programa lee la señal falsa guardada desde 1.500 m', 'Apaga los motores: cae 40 m', 'Choca a unos 80 km/h', 'Phoenix, su hermano, corrigió el programa y aterrizó bien en 2008'] },
    launch: [['Despegue', '3 de enero de 1999, 20:21 UTC'], ['Cohete', 'Delta II 7425'], ['Plataforma', 'SLC‑17B, Cabo Cañaveral, Florida'], ['Llegada', '3 de diciembre de 1999; última señal a las 14:39 UTC, antes de la entrada'], ['Lugar', 'cerca del polo sur (zona prevista, 76,6° S)'], ['Estado', 'perdido; dado por perdido el 17 de enero de 2000']],
    edl: [['Sondas', 'antes de entrar suelta dos sondas Deep Space 2, que también se perdieron'], ['Patas', 'a unos 1.500 m se despliegan; la sacudida da una señal falsa de contacto'], ['Motores', 'encendidos desde 1,3 km a unos 80 m/s'], ['40 m', 'se apaga el radar y se empiezan a leer las patas: el programa cree la señal falsa'], ['Suelo', 'cae 40 m y llega a unos 22 m/s (80 km/h)']],
    firsts: ['Primer intento de aterrizar cerca del polo sur de Marte', 'Llevaba el primer micrófono enviado a Marte', 'Su error enseñó a revisar mejor los programas: Phoenix usó su diseño y aterrizó bien'] },
  schia: { name: 'Schiaparelli', sub: 'ExoMars 2016 · ESA y Roscosmos · módulo de demostración', build: buildSchia, view: { ty: .7, cam: [3.6, 2.3, -3.8], drv: [12, 8, -17], back: 6, up: 2.6, max: 40 }, lander: true, noSim: true, crash: true, speedLabel: 'Estado', edlTitle: 'La llegada', mass: '577 kg', size: '2,4 m con el escudo · 1,7 m la plataforma', speed: 'se estrelló el 19 de octubre de 2016',
    act: { title: 'Creyó que estaba bajo el suelo', text: 'Reconstrucción del informe de la ESA: un sensor de giro se satura un instante, la computadora calcula una altura negativa y corta el paracaídas y los motores a 3,7 km.',
      steps: ['Baja en paracaídas', 'Un sensor de giro se satura un instante y la computadora calcula mal su posición', 'Cree estar bajo el suelo: suelta el paracaídas y enciende los motores solo 3 s', 'Cae libre desde 3,7 km', 'Choca a unos 540 km/h; el orbitador MRO fotografió la mancha'] },
    launch: [['Despegue', '14 de marzo de 2016, con el orbitador TGO'], ['Cohete', 'Protón‑M con etapa Briz‑M'], ['Plataforma', 'Baikonur (hoy Kazajistán)'], ['Separación', '16 de octubre de 2016'], ['Llegada', '19 de octubre de 2016'], ['Lugar', 'Meridiani Planum, cerca de donde trabajó Opportunity'], ['Estado', 'se estrelló; el orbitador TGO sigue funcionando']],
    edl: [['Entrada', 'escudo de 2,4 m; seis minutos de bajada'], ['Paracaídas', 'se abre unos 3 minutos después de entrar'], ['El error', 'el sensor de giro se satura un instante y la navegación queda mal'], ['Corte', 'suelta paracaídas y cubierta, y enciende 3 s en vez de 30'], ['Suelo', 'caída libre desde unos 3,7 km; impacto a unos 540 km/h']],
    firsts: ['Primera prueba europea de aterrizaje en Marte', 'Mandó datos durante casi toda la bajada: por eso se supo qué falló', 'Lo aprendido se usó para el rover europeo Rosalind Franklin'] },
  yutu: { name: 'Yutu', sub: "Chang'e 3 · CNSA · el «Conejo de Jade»", build: () => buildYutu(false), world: 'luna', noSim: true, earth: [180, 44], mass: '140 kg', size: '1,5 × 1,0 × 1,1 m', speed: '200 m por hora como máximo', v: .056, small: true, edlTitle: 'El alunizaje (sin paracaídas: no hay aire)',
    driveText: 'Yutu recorrió en total unos 114 m antes de quedarse quieto para siempre, tras su segunda noche lunar. Desde entonces escribía mensajes en redes sociales, como si hablara él: «Buenas noches, Tierra; buenas noches, humanidad».',
    launch: [['Despegue', '1 de diciembre de 2013, 17:30 UTC'], ['Cohete', 'Larga Marcha 3B'], ['Plataforma', 'Xichang (China)'], ['Llegada', '14 de diciembre de 2013, 13:11 UTC'], ['Lugar', 'Mar de las Lluvias (44,1° N, 19,5° O)'], ['Bajó al suelo', '15 de diciembre de 2013, por la rampa del módulo'], ['Estado', 'dejó de moverse en enero de 2014; siguió hablando con la Tierra hasta 2016']],
    edl: [['Órbita', 'varios días en órbita lunar, bajando hasta 15 km'], ['Motor', 'un motor regulable de 7.500 N frena la nave'], ['Flotar', 'a unos 100 m se queda quieta y elige con láser un lugar sin piedras'], ['Suelo', 'baja despacio y apaga el motor a pocos metros']],
    firsts: ['Primer rover chino y primer rover en la Luna desde 1973', 'Primer radar que miró bajo la superficie lunar', 'Su nombre viene del conejo de la diosa Chang\'e'] },
  yutu2: { name: 'Yutu‑2', sub: "Chang'e 4 · CNSA · el primer rover en la cara oculta", build: () => buildYutu(true), world: 'luna', noSim: true, farSide: true, mass: '140 kg', size: '1,5 × 1,0 × 1,0 m', speed: '200 m por hora como máximo', v: .056, small: true, edlTitle: 'El alunizaje en la cara oculta',
    driveText: 'Yutu‑2 recorrió más de 1,6 km en el cráter Von Kármán. En noviembre de 2019 superó el récord de vida del Lunojod 1 y se volvió el rover lunar más longevo. En 2021 fotografió una «cabaña misteriosa» en el horizonte: al acercarse resultó ser una roca con forma de conejo.',
    launch: [['Despegue', '7 de diciembre de 2018, 18:23 UTC'], ['Cohete', 'Larga Marcha 3B'], ['Plataforma', 'Xichang (China)'], ['Llegada', '3 de enero de 2019, 02:26 UTC'], ['Lugar', 'cráter Von Kármán, cara oculta (45,4° S, 177,6° E)'], ['Enlace', 'satélite Queqiao, lanzado en mayo de 2018 al punto L2, detrás de la Luna'], ['Estado', 'se detuvo en 2024; fotos de la NASA de 2025 muestran que aún se movía un poco']],
    edl: [['Bajada', 'casi vertical: el cráter está rodeado de montañas'], ['Flotar', 'a unos 100 m elige un lugar plano'], ['Suelo', 'apaga el motor a pocos metros y cae suave'], ['Rover', 'baja por la rampa unas 12 horas después']],
    firsts: ['Primer rover en la cara oculta de la Luna', 'El rover lunar más longevo de la historia', 'Halló rocas que parecen venir del manto lunar'] },
  ce3: { name: "Chang'e 3", sub: "Chang'e 3 · CNSA · módulo de alunizaje", build: hf => buildChangE(hf, 3), lander: true, noSim: true, world: 'luna', earth: [180, 44], scan: true, mass: 'unos 1.200 kg al llegar, con el rover (3.780 kg al despegar)', size: 'unos 4 m de ancho con los paneles', speed: 'no se mueve: baja a su rover por una rampa', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [6, 4, -8], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje (sin paracaídas: no hay aire)',
    act: { title: 'Bajar al rover', text: 'La rampa se despliega, Yutu baja al suelo y se aleja. Después rover y módulo se fotografían uno al otro, como pasó el 15 de diciembre de 2013.', steps: ['El módulo llega con el rover en el techo', 'Se despliega la rampa de dos rieles', 'Yutu baja despacio y toca el suelo', 'Se aleja y da la vuelta', 'El rover fotografía al módulo'] },
    launch: [['Despegue', '1 de diciembre de 2013, 17:30 UTC'], ['Cohete', 'Larga Marcha 3B'], ['Plataforma', 'Xichang (China)'], ['Llegada', '14 de diciembre de 2013, 13:11 UTC'], ['Lugar', 'Mar de las Lluvias (44,1° N, 19,5° O)'], ['Estado', 'el módulo funcionó años, mucho más de lo previsto']],
    edl: [['Órbita', 'baja hasta 15 km de altura'], ['Motor', 'motor regulable de 7.500 N'], ['Flotar', 'a 100 m elige con láser un lugar sin piedras'], ['Suelo', 'apaga el motor a pocos metros']],
    firsts: ['Primer alunizaje suave desde 1976', 'Primer telescopio que funcionó desde la Luna', 'Fotografió la envoltura de gas cargado de la Tierra'] },
  ce4: { name: "Chang'e 4", sub: "Chang'e 4 · CNSA · primer alunizaje en la cara oculta", build: hf => buildChangE(hf, 4), lander: true, noSim: true, world: 'luna', farSide: true, scan: true, mass: 'unos 1.200 kg al llegar, con el rover', size: 'unos 4 m de ancho con los paneles', speed: 'no se mueve: baja a su rover por una rampa', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [6, 4, -8], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje en la cara oculta',
    act: { title: 'La cara oculta', text: 'Desde aquí la Tierra nunca se ve: todo pasa por el satélite Queqiao. Yutu‑2 baja por la rampa y en la minibiosfera brota una semilla de algodón.', steps: ['Llegada al cráter Von Kármán', 'Se despliega la rampa', 'Yutu‑2 baja al suelo de la cara oculta', 'Brota el algodón: la primera planta que creció en la Luna', 'Fotos mutuas; el algodón muere con la noche'] },
    launch: [['Despegue', '7 de diciembre de 2018, 18:23 UTC'], ['Cohete', 'Larga Marcha 3B'], ['Plataforma', 'Xichang (China)'], ['Llegada', '3 de enero de 2019, 02:26 UTC'], ['Lugar', 'cráter Von Kármán (45,4° S, 177,6° E)'], ['Enlace', 'satélite Queqiao en el punto L2, a unos 65.000 km detrás de la Luna'], ['Estado', 'el módulo seguía funcionando años después']],
    edl: [['Bajada', 'casi vertical entre montañas'], ['Flotar', 'a unos 100 m'], ['Suelo', 'apaga el motor a pocos metros'], ['Video', 'su cámara grabó la bajada desde 12 km']],
    firsts: ['Primer alunizaje en la cara oculta', 'Primera planta que brotó en la Luna (algodón)', 'Midió la radiación en el suelo lunar'] },
  surv3: { name: 'Surveyor 3', sub: 'Surveyor 3 · NASA/JPL · Hughes', build: buildSurveyor, lander: true, noSim: true, world: 'luna', crash: false, earth: [200, 66], mass: '296 kg al llegar', size: 'unos 3 m de alto', speed: 'no se mueve: tiene una pala de tijera', speedLabel: 'Movimiento', view: { ty: 1.1, cam: [5, 3, -5.5], drv: [7, 4, -9], back: 6, up: 2.6, max: 12 }, edlTitle: 'La llegada (con rebotes)',
    act: { title: 'Rebotes, una zanja y visitas', text: 'Rebota dos veces al llegar, cava con su pala, se apaga en la noche lunar… y 31 meses después llegan dos astronautas a llevarse su cámara.', steps: ['Los motores no se apagan: rebota dos veces', 'La pala se estira y cava la primera zanja en la Luna', 'Llega la noche lunar: no vuelve a despertar', 'Noviembre de 1969: Conrad y Bean, del Apolo 12, se llevan su cámara y la pala'] },
    launch: [['Despegue', '17 de abril de 1967, 07:05 UTC'], ['Cohete', 'Atlas‑Centaur'], ['Plataforma', 'LC‑36B, Cabo Cañaveral'], ['Llegada', '20 de abril de 1967, 00:04 UTC'], ['Lugar', 'un cráter en el Océano de las Tormentas (3,0° S, 23,4° O), hoy llamado cráter Surveyor'], ['Estado', 'se apagó el 3 de mayo de 1967; visitada por el Apolo 12 el 19 de noviembre de 1969']],
    edl: [['Frenado', 'un cohete sólido frena casi todo y se suelta'], ['Verniers', 'tres motores pequeños bajan el resto'], ['El fallo', 'debían apagarse a 4 m y siguieron encendidos'], ['Rebotes', 'subió unos 11 m, luego 3 m, y al tercer toque se quedó']],
    firsts: ['Primera zanja cavada en la Luna', 'La única nave robot visitada por astronautas', 'Su cámara volvió a la Tierra con el Apolo 12'] },
  luna9: { name: 'Luna 9', sub: 'Luna 9 · URSS · Ye‑6M', build: buildLuna9, lander: true, noSim: true, world: 'luna', earth: [270, 25], scan: true, mass: '99 kg la pelota (1.538 kg al salir)', size: 'esfera de 58 cm', speed: 'no se mueve: es una pelota con pétalos', speedLabel: 'Movimiento', view: { ty: .5, cam: [2.6, 1.6, -2.8], drv: [6, 4, -8], back: 6, up: 2.6, max: 12 }, edlTitle: 'La llegada',
    act: { title: 'La primera foto desde la Luna', text: 'La nave frena con su cohete y, a pocos metros, suelta una pelota envuelta en bolsas de aire. La pelota rebota, se endereza, abre sus pétalos y arma la primera foto tomada en otro mundo.', steps: ['El retrocohete frena la nave', 'A unos 5 m suelta la pelota dentro de bolsas de aire', 'La pelota se endereza y abre los pétalos', 'La cámara arma la foto tira por tira', 'Jodrell Bank la publica antes que la URSS'] },
    launch: [['Despegue', '31 de enero de 1966, 11:41 UTC'], ['Cohete', 'Molniya‑M'], ['Plataforma', 'Baikonur (hoy Kazajistán)'], ['Llegada', '3 de febrero de 1966, 18:45 UTC'], ['Lugar', 'Océano de las Tormentas (7,1° N, 64,4° O)'], ['Estado', 'última señal el 6 de febrero de 1966, 22:55 UTC']],
    edl: [['Radar', 'a 75 km enciende el retrocohete'], ['Frenado', 'el cohete frena hasta unos pocos metros'], ['Sensor', 'a 5 m un sensor suelta la pelota e infla las bolsas'], ['Suelo', 'rebota a más de 54 km/h dentro de las bolsas']],
    firsts: ['Primer alunizaje suave de la historia', 'Primeras fotos desde el suelo de otro mundo', 'Probó que el suelo lunar aguanta una nave: no era polvo blando'] },
  luna16: { name: 'Luna 16', sub: 'Luna 16 · URSS · Ye‑8‑5', build: buildLuna16, lander: true, noSim: true, world: 'luna', earth: [100, 33], mass: '1.880 kg al llegar', size: 'unos 4 m de alto con el cohete de regreso', speed: 'no se mueve: taladra y despega', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [8, 5, -11], back: 6, up: 2.6, max: 12 }, edlTitle: 'La llegada',
    act: { title: 'Traer la Luna a casa', text: 'El primer robot que trajo tierra de la Luna: taladra, guarda la muestra en una cápsula y despega de regreso, todo solo.', steps: ['El brazo baja hasta el suelo', 'Taladra 35 cm', 'Sube la muestra y la mete en la cápsula', 'Cuenta regresiva: 26 horas en la Luna', '¡Despega! La cápsula llegará a Kazajistán'] },
    launch: [['Despegue', '12 de septiembre de 1970, 13:25 UTC'], ['Cohete', 'Protón‑K con etapa Blok D'], ['Plataforma', 'Baikonur (hoy Kazajistán)'], ['Llegada', '20 de septiembre de 1970, 05:18 UTC'], ['Lugar', 'Mar de la Fecundidad (0,68° S, 56,3° E)'], ['Regreso', 'despegó el 21 de septiembre; la cápsula cayó en paracaídas el 24 de septiembre cerca de Dzhezkazgan'], ['Muestra', '101 g de tierra lunar']],
    edl: [['Órbita', 'primero gira alrededor de la Luna y baja su órbita'], ['Motor', 'el motor principal frena la bajada'], ['Final', 'motores más pequeños la posan sobre sus cuatro patas']],
    firsts: ['Primera muestra de la Luna traída por un robot', 'Primer despegue robótico desde otro mundo', 'Mostró que se podía explorar sin arriesgar personas'] },
  ce5: { name: "Chang'e 5", sub: "Chang'e 5 · CNSA · misión de muestras", build: hf => buildChangE56(hf, 5), lander: true, noSim: true, world: 'luna', earth: [140, 40], mass: 'unos 8.200 kg al despegar (todo el conjunto)', size: 'unos 4,5 m de ancho con los paneles', speed: 'no se mueve: pala, taladro y cohete', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [8, 5, -11], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje',
    act: { title: '1.731 gramos', text: 'Pala, taladro y bandera; después el ascensor despega y se acopla con el orbitador para traer las muestras a la Tierra.', steps: ['El brazo toma tierra con la pala', 'Lleva las muestras al frasco del ascensor', 'El taladro saca un tubo de 1 m', 'Se despliega la bandera', '¡El ascensor despega!'] },
    launch: [['Despegue', '23 de noviembre de 2020, 20:30 UTC'], ['Cohete', 'Larga Marcha 5'], ['Plataforma', 'Wenchang, isla de Hainan (China)'], ['Llegada', '1 de diciembre de 2020'], ['Lugar', 'al este del Mons Rümker, Océano de las Tormentas (43,1° N, 51,9° O)'], ['Despegue lunar', '3 de diciembre de 2020'], ['Regreso', '16 de diciembre de 2020, en Mongolia Interior'], ['Muestra', '1.731 g']],
    edl: [['Órbita', 'el orbitador se queda arriba esperando'], ['Bajada', 'el módulo con el ascensor baja solo'], ['Flotar', 'elige un lugar sin piedras y se posa'], ['Trabajo', 'tenía menos de dos días para todo antes de despegar']],
    firsts: ['Primeras rocas lunares traídas a la Tierra en 44 años', 'Primer acoplamiento robótico en órbita de la Luna', 'Primera bandera de tela de China en la Luna'] },
  ce6: { name: "Chang'e 6", sub: "Chang'e 6 · CNSA · muestras de la cara oculta", build: hf => buildChangE56(hf, 6), lander: true, noSim: true, world: 'luna', farSide: true, scan: true, mass: 'unos 8.200 kg al despegar (todo el conjunto)', size: 'unos 4,5 m de ancho con los paneles', speed: 'no se mueve: pala, taladro y cohete', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [8, 5, -11], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje en la cara oculta',
    act: { title: 'Rocas de la cara oculta', text: 'Como Chang\'e 5, pero detrás de la Luna: la señal va por el satélite Queqiao‑2. Al final, un pequeño rover de 5 kg baja y fotografía al módulo.', steps: ['El brazo toma tierra con la pala', 'Lleva las muestras al ascensor', 'El taladro llega a unos 2 m', 'Bandera de basalto y el minirover Jinchan saca una foto', '¡Primer despegue desde la cara oculta!'] },
    launch: [['Despegue', '3 de mayo de 2024, 09:27 UTC'], ['Cohete', 'Larga Marcha 5'], ['Plataforma', 'Wenchang, isla de Hainan (China)'], ['Llegada', '1 de junio de 2024, 22:23 UTC'], ['Lugar', 'cuenca Apolo, cara oculta (41,6° S, 154,0° O)'], ['Despegue lunar', '3 de junio de 2024, 23:38 UTC'], ['Regreso', '25 de junio de 2024, 06:07 UTC, en Mongolia Interior'], ['Muestra', '1.935,3 g']],
    edl: [['Enlace', 'satélite Queqiao‑2, detrás de la Luna'], ['Bajada', 'el módulo con el ascensor se separa del orbitador'], ['Flotar', 'elige con láser un lugar seguro'], ['Acople', 'el 6 de junio el ascensor se une al orbitador en órbita lunar']],
    firsts: ['Primeras rocas traídas de la cara oculta', 'Primer despegue desde la cara oculta', 'Instrumentos de Francia, Italia, Suecia y un satélite de Pakistán'] },
  ch3: { name: 'Chandrayaan‑3', sub: 'Chandrayaan‑3 · ISRO (India) · módulo Vikram y rover Pragyan', build: buildVikram, lander: true, noSim: true, world: 'luna', earth: [10, 15], mass: 'Vikram 1.726 kg · Pragyan 26 kg', size: 'Vikram unos 2 m · Pragyan 0,9 × 0,75 × 0,4 m', speed: 'Pragyan: 101 m en 10 días', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [8, 5, -11], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje cerca del polo sur',
    act: { title: 'Primeros cerca del polo sur', text: 'Baja la rampa, Pragyan sale y deja estampados sus emblemas en el polvo, mide el suelo con su láser, y al final Vikram da un salto de prueba de 40 cm.', steps: ['Se despliega la rampa', 'Pragyan baja al suelo', 'Recorre el lugar dejando sus emblemas en el polvo; su láser halla azufre', 'ChaSTE clava su termómetro 10 cm', 'Vikram salta 40 cm y se posa 50 cm al lado', 'Llega la noche: los dos se duermen para siempre'] },
    launch: [['Despegue', '14 de julio de 2023, 09:05 UTC'], ['Cohete', 'LVM3'], ['Plataforma', 'Centro Espacial Satish Dhawan, Sriharikota (India)'], ['Llegada', '23 de agosto de 2023, 12:33 UTC'], ['Lugar', 'Punto Shiv Shakti, cerca del polo sur (69,4° S, 32,3° E)'], ['Estado', 'durmieron el 3 de septiembre; no despertaron tras la noche lunar']],
    edl: [['Viaje', 'más de un mes dando vueltas cada vez más grandes para ahorrar combustible'], ['Frenado', 'cuatro motores de 800 N'], ['Flotar', 'se detiene a unos 150 m para elegir el lugar'], ['Suelo', 'patas reforzadas, aguantan llegar de lado']],
    firsts: ['Primer alunizaje cerca del polo sur', 'India, cuarto país en alunizar', 'Primera medición directa de azufre en el suelo lunar'] },
  slim: { name: 'SLIM', sub: 'Smart Lander for Investigating Moon · JAXA (Japón)', build: buildSLIM, lander: true, noSim: true, world: 'luna', earth: [60, 50], scan: true, mass: '120 kg sin combustible (590 kg al despegar)', size: 'unos 2,7 m de alto', speed: 'no se mueve', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [8, 5, -11], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje de precisión',
    act: { title: 'Aterrizar donde queremos', text: 'SLIM llega a 55 m de su objetivo… pero una tobera se cae en la bajada, la nave se inclina y queda de cabeza. Antes de tocar suelta dos robots, y la pelotita SORA‑Q saca la foto famosa. LEV‑1 avanza a saltitos y SORA‑Q (250 g, hecha con la empresa de juguetes Tomy) se abre en dos ruedas.', steps: ['Baja reconociendo los cráteres con su cámara', 'A 50 m se cae una tobera: la nave se inclina', 'Suelta LEV‑1 y SORA‑Q y queda de cabeza', 'SORA‑Q fotografía a SLIM', 'El panel mira al oeste: despierta cuando el Sol viene de ese lado'] },
    launch: [['Despegue', '6 de septiembre de 2023, 23:42 UTC, junto con el telescopio XRISM'], ['Cohete', 'H‑IIA 202'], ['Plataforma', 'Centro Espacial de Tanegashima (Japón)'], ['Llegada', '19 de enero de 2024, 15:20 UTC'], ['Lugar', 'junto al cráter Shioli, Mar del Néctar (13,3° S, 25,2° E)'], ['Estado', 'despertó después de tres noches lunares; la JAXA terminó la misión en agosto de 2024']],
    edl: [['Navegación', 'compara los cráteres que ve con un mapa, como un GPS de cráteres'], ['El fallo', 'a unos 50 m se desprende una tobera'], ['Robots', 'los suelta justo antes de tocar'], ['Suelo', 'se posa de cabeza, a unos 55 m del objetivo']],
    firsts: ['Alunizaje más preciso de la historia', 'Japón, quinto país en alunizar', 'El robot más pequeño en trabajar en la Luna (SORA‑Q, 250 g)'] },
  im1: { name: 'Odysseus', sub: 'IM‑1 · Intuitive Machines · NASA CLPS', build: buildOdysseus, lander: true, noSim: true, world: 'luna', earth: [0, 8], mass: '1.900 kg al despegar', size: 'unos 4 m de alto', speed: 'no se mueve', speedLabel: 'Movimiento', view: { ty: 1.2, cam: [6.5, 4, -7], drv: [8, 5, -11], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje',
    act: { title: 'El primero privado, acostado', text: 'El láser que mide la altura no funcionó porque nadie movió un seguro antes del despegue. Bajó usando un láser experimental de la NASA, llegó rápido a una ladera, rompió una pata y se volcó… pero funcionó una semana.', steps: ['El láser de altura no responde', 'Baja con el láser experimental de la NASA, más rápido de lo previsto', 'Toca una ladera de 12°, patina y se vuelca', 'Queda apoyado 30° sobre un tanque, con las antenas mal apuntadas', 'Aun así, los 6 instrumentos de la NASA mandaron datos'] },
    launch: [['Despegue', '15 de febrero de 2024, 06:05 UTC'], ['Cohete', 'Falcon 9'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy (Florida)'], ['Llegada', '22 de febrero de 2024, 23:23 UTC'], ['Lugar', 'cerca del cráter Malapert A, cerca del polo sur (80,1° S, 1,4° E)'], ['Estado', 'se quedó sin energía el 29 de febrero de 2024, al llegar la noche']],
    edl: [['Órbita', 'gira alrededor de la Luna a unos 92 km'], ['El problema', 'el láser de altura estaba bloqueado por un seguro'], ['Plan B', 'reprograman la nave en órbita para usar el láser de la NASA'], ['Suelo', 'llega más rápido y de lado: rompe una pata']],
    firsts: ['Primer alunizaje de una empresa privada', 'Primer alunizaje de Estados Unidos desde el Apolo 17 (1972)', 'Primera vez que se alunizó con motor de metano y oxígeno'] },
  beresheet: { name: 'Beresheet', sub: 'SpaceIL e Israel Aerospace Industries · Israel', build: buildBeresheet, lander: true, noSim: true, world: 'luna', crash: true, earth: [200, 55], mass: '585 kg con combustible', size: '1,5 m de alto · 2 m de ancho', speed: 'se estrelló el 11 de abril de 2019', speedLabel: 'Estado', view: { ty: 1.0, cam: [5.5, 3.5, -6], drv: [12, 8, -17], back: 6, up: 2.6, max: 12 }, edlTitle: 'El descenso',
    act: { title: 'Un reinicio a 14 km', text: 'Reconstrucción: a 14 km falla un sensor de orientación; el comando para arreglarlo reinicia la computadora y apaga el motor. La nave llega rozando el suelo a casi 1 km/s.', steps: ['Empieza el descenso con el motor encendido', 'A 14 km falla la unidad de medición inercial', 'El reinicio apaga el motor; intentan reencenderlo', 'Llega rozando el suelo: mancha oscura de 10 m', 'Fue la primera nave privada en llegar a la órbita lunar'] },
    launch: [['Despegue', '22 de febrero de 2019, 01:45 UTC'], ['Cohete', 'Falcon 9, compartido con dos satélites'], ['Plataforma', 'SLC‑40, Cabo Cañaveral (Florida)'], ['Viaje', 'unas 6 semanas en vueltas cada vez más grandes alrededor de la Tierra'], ['Llegada a la Luna', '4 de abril de 2019: en órbita lunar'], ['Choque', '11 de abril de 2019, hacia las 19:25 UTC'], ['Lugar', 'Mar de la Serenidad (32,60° N, 19,35° E)']],
    edl: [['Inicio', 'desde la órbita lunar, con el motor LEROS 2b'], ['El fallo', 'a unos 14 km falla una unidad de medición inercial'], ['El comando', 'reinicia la computadora y apaga el motor'], ['Final', 'última señal a 149 m, a unos 500 km/h']],
    firsts: ['Primera nave privada en llegar a la órbita lunar', 'Se sacó una selfie con la Tierra detrás', 'Llevaba una biblioteca de 30 millones de páginas y tardígrados'] },
  vikram2: { name: 'Vikram (Chandrayaan‑2)', sub: 'Chandrayaan‑2 · ISRO (India)', build: buildVikram2, lander: true, noSim: true, world: 'luna', crash: true, earth: [0, 18], mass: 'unos 1.470 kg (Vikram con Pragyan)', size: 'unos 2 m', speed: 'aterrizaje duro el 6 de septiembre de 2019', speedLabel: 'Estado', view: { ty: 1.0, cam: [5.5, 3.5, -6], drv: [12, 8, -17], back: 6, up: 2.6, max: 12 }, edlTitle: 'Los «15 minutos de terror»',
    act: { title: 'Faltaron 2 kilómetros', text: 'Reconstrucción del informe al Parlamento de India: el primer frenado sale bien, el segundo frena de más y la nave queda fuera de lo que su diseño podía manejar.', steps: ['Frenado fuerte: de 30 a 7,4 km, de 1.683 a 146 m/s', 'La segunda fase frena más de lo previsto', 'A 2,1 km se pierde el contacto', 'Aterrizaje duro, a menos de 500 m del objetivo', 'Un aficionado encontró los restos en fotos de la NASA'] },
    launch: [['Despegue', '22 de julio de 2019, 09:13 UTC'], ['Cohete', 'GSLV Mk III‑M1 (hoy LVM3)'], ['Plataforma', 'Sriharikota (India)'], ['Llegada a la Luna', '20 de agosto de 2019'], ['Separación', '2 de septiembre de 2019'], ['Descenso', '6 de septiembre de 2019, desde unos 30 km'], ['Lugar', '70,88° S, 22,78° E, a unos 600 km del polo sur']],
    edl: [['Frenado fuerte', 'de 30 km a 7,4 km de altura'], ['Segunda fase', 'frena más de lo previsto'], ['Frenado fino', 'las condiciones quedan fuera del diseño'], ['Final', 'contacto perdido a unos 2,1 km; aterrizaje duro']],
    firsts: ['Su orbitador siguió años alrededor de la Luna', 'Los restos los encontró un aficionado: Shanmuga Subramanian', 'Lo aprendido hizo posible a Chandrayaan‑3 en 2023'] },
  hakuto: { name: 'Hakuto‑R M1', sub: 'Hakuto‑R Misión 1 · ispace (Japón)', build: buildHakuto, lander: true, noSim: true, world: 'luna', crash: true, earth: [220, 40], mass: 'unos 340 kg vacío, cerca de 1 t con combustible', size: '2,3 m de alto · 2,6 m de ancho', speed: 'se estrelló el 25 de abril de 2023', speedLabel: 'Estado', view: { ty: 1.0, cam: [5.5, 3.5, -6], drv: [12, 8, -17], back: 6, up: 2.6, max: 12 }, edlTitle: 'El descenso al cráter Atlas',
    act: { title: 'Creyó que ya había llegado', text: 'Reconstrucción: al pasar sobre la pared del cráter, el sensor de altura marca un salto; el programa deja de creerle y calcula que ya está en el suelo, cuando está a 5 km. Baja despacio hasta quedarse sin combustible.', steps: ['Pasa sobre el borde del cráter Atlas (3 km de alto)', 'El programa deja de creerle al sensor de altura', 'Baja muy despacio gastando combustible', 'Sin combustible, cae unos 5 km', 'Aun así cumplió 8 de sus 10 objetivos'] },
    launch: [['Despegue', '11 de diciembre de 2022, 07:38 UTC'], ['Cohete', 'Falcon 9, con el satélite Lunar Flashlight de la NASA'], ['Plataforma', 'SLC‑40, Cabo Cañaveral (Florida)'], ['Viaje', 'unos 4 meses y medio, alejándose hasta 1.376.000 km de la Tierra'], ['Llegada a la Luna', '21 de marzo de 2023'], ['Final', 'señal perdida hacia las 16:45 UTC del 25 de abril de 2023'], ['Lugar', 'cráter Atlas (47,58° N, 44,09° E)']],
    edl: [['Inicio', 'desde una órbita de unos 100 km'], ['Vertical', 'a unos 5 km se pone con el motor hacia abajo'], ['El fallo', 'el borde del cráter confunde el cálculo de altura'], ['Final', 'combustible agotado y caída libre']],
    firsts: ['Primer intento de una empresa japonesa', 'Llevaba el primer rover de los Emiratos Árabes Unidos', 'Su viaje de baja energía la llevó más lejos que la Luna'] },
  luna25: { name: 'Luna 25', sub: 'Luna‑Glob · Roscosmos (Rusia) · NPO Lavochkin', build: buildLuna25, lander: true, noSim: true, world: 'luna', crash: true, earth: [330, 25], mass: 'entre 1,6 y 1,75 t con combustible', size: 'unos 2 m', speed: 'se estrelló el 19 de agosto de 2023', speedLabel: 'Estado', view: { ty: 1.0, cam: [5.5, 3.5, -6], drv: [12, 8, -17], back: 6, up: 2.6, max: 12 }, edlTitle: 'La maniobra que salió mal',
    act: { title: '43 segundos de más', text: 'Reconstrucción: el encendido para bajar la órbita debía durar 84 segundos y duró 127, porque los acelerómetros no se encendieron. La nueva órbita cruzaba el suelo.', steps: ['En órbita a 100 km, lista para bajar', 'El motor enciende… y no se apaga a tiempo', 'Sin acelerómetros, se apaga tarde por un reloj de reserva', 'La órbita cruza el suelo: choque contra la pared de un cráter', 'LRO encontró un cráter nuevo de 10 m'] },
    launch: [['Despegue', '10 de agosto de 2023, 23:10 UTC'], ['Cohete', 'Soyuz‑2.1b con etapa Fregat'], ['Plataforma', 'Cosmódromo de Vostochni (Rusia)'], ['Llegada a la Luna', '16 de agosto de 2023'], ['Maniobra', '19 de agosto, 11:10 UTC: 127 s en vez de 84'], ['Choque', 'hacia las 11:58 UTC del 19 de agosto de 2023'], ['Lugar', 'pared del cráter Pontécoulant G (57,87° S, 61,36° E)']],
    edl: [['Plan', 'bajar la órbita el 19 y alunizar el 21 de agosto'], ['El fallo', 'el bloque de acelerómetros no se encendió'], ['Motor', 'funcionó 127 s; se apagó por un reloj de reserva'], ['Final', 'contacto perdido a las 11:57 UTC']],
    firsts: ['Primera nave rusa a la Luna en 47 años', 'Iba a buscar hielo cerca del polo sur', 'Su cráter nuevo lo fotografió la sonda LRO de la NASA'] },
  im2: { name: 'Athena (IM‑2)', sub: 'Nova‑C · Intuitive Machines · NASA CLPS', build: buildAthena, lander: true, noSim: true, world: 'luna', crash: true, earth: [0, 5], mass: 'similar a Odysseus', size: 'unos 4,7 m de alto', speed: 'quedó de costado el 6 de marzo de 2025', speedLabel: 'Estado', view: { ty: 1.0, cam: [5.5, 3.5, -6], drv: [12, 8, -17], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje junto al polo sur',
    act: { title: 'De costado en un cráter', text: 'Reconstrucción: con el Sol casi en el horizonte, el altímetro láser recibe señales con ruido; Athena llega rápido, cae dentro de un cráter de unos 20 m y queda acostada.', steps: ['Sombras largas: el altímetro mide mal', 'Baja más rápido de lo previsto', 'Cae dentro de un cráter y se vuelca', 'De costado, los paneles casi no reciben luz', 'Aun así: el alunizaje más cercano al polo sur hasta entonces'] },
    launch: [['Despegue', '27 de febrero de 2025, 00:16 UTC'], ['Cohete', 'Falcon 9, con el orbitador Lunar Trailblazer'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Alunizaje', '6 de marzo de 2025, ~17:29 UTC'], ['Lugar', 'Mons Mouton (84,79° S, 29,20° E), a unos 160 km del polo sur'], ['Fin', '7 de marzo de 2025: unas 13 horas en la Luna']],
    edl: [['Navegación', 'cámaras y altímetro láser'], ['El problema', 'señales con ruido por las sombras del polo sur'], ['Llegada', 'más rápido de lo previsto, a 250 m del objetivo'], ['Final', 'dentro de un cráter de ~20 m, de costado']],
    firsts: ['Alunizaje más cercano al polo sur (hasta 2025)', 'Primera red de celulares 4G en la Luna (Nokia)', 'Llevaba un robot saltador, Grace'] },
  bg1: { name: 'Blue Ghost 1', sub: 'Firefly Aerospace · NASA CLPS', build: buildBlueGhost, lander: true, noSim: true, world: 'luna', earth: [260, 40], mass: 'unos 1.500 kg con combustible · 469 kg vacía', size: '2 m de alto · 3,5 m de ancho', speed: 'no se mueve', speedLabel: 'Movimiento', view: { ty: 1.0, cam: [5.5, 3.5, -6], drv: [6, 4, -8], back: 6, up: 2.6, max: 12 }, edlTitle: 'El alunizaje',
    act: { title: 'Todo salió bien', text: 'Se posa de pie dentro de su zona de 100 m, taladra 1 m, lanza sus sensores, ve un eclipse de Sol desde la Luna y fotografía el atardecer lunar.', steps: ['Se posa de pie y estable (2 de marzo de 2025)', 'El taladro LISTER baja hasta cerca de 1 m', 'LMS lanza 5 sensores con cables', 'Eclipse: la Tierra tapa al Sol (14 de marzo)', 'Atardecer lunar y 5 horas más de noche (16 de marzo)'] },
    launch: [['Despegue', '15 de enero de 2025, 06:11 UTC'], ['Cohete', 'Falcon 9, compartido con Resilience de ispace'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Viaje', 'unos 46 días'], ['Alunizaje', '2 de marzo de 2025, 08:34 UTC'], ['Lugar', 'cerca de Mons Latreille, Mar de las Crisis (18,56° N, 61,81° E)'], ['Fin', '16 de marzo de 2025, unas 5 horas después de caer la noche']],
    edl: [['Viaje', 'semanas de vueltas a la Tierra, después a la Luna'], ['Récord', 'su receptor LuGRE captó GPS a 391.000 km de la Tierra'], ['Bajada', 'motor principal y propulsores'], ['Suelo', 'de pie, al borde de un cráter de 12 m']],
    firsts: ['Primer alunizaje privado completamente exitoso', 'Primera posición calculada con GPS en otro mundo', 'Vio un eclipse de Sol desde la Luna'] },
  a11: { name: 'Apolo 11', sub: 'Apollo 11 · Eagle · NASA', build: hf => buildApollo11to17(hf, 11), lander: true, noSim: true, world: 'luna', earth: [270, 65], mass: 'unos 15.100 kg al separarse (módulo lunar)', size: 'unos 7 m de alto · 9,4 m de ancho con las patas', speed: 'no se mueve (el módulo); los astronautas caminan', speedLabel: 'Movimiento', view: { ty: 2.4, cam: [12, 7, -14], drv: [15, 9, -20], back: 6, up: 2.6, max: 30 }, edlTitle: 'El alunizaje',
    act: { title: 'El primer paso', text: 'Armstrong y Aldrin bajan, plantan la bandera, dejan un sismógrafo y un retrorreflector, y despegan. Al despegar, el chorro del motor tumbó la bandera, como contó Aldrin.', steps: ['El módulo lunar baja y se posa', 'Los astronautas bajan por la escalera', 'Plantan la bandera', 'Instalan los experimentos', 'Caminata y muestras: 21,5 kg en 2 h 31 min', 'Despega la etapa de ascenso: la de abajo se queda'] },
    launch: [['Despegue de la Tierra', '16 de julio de 1969, 13:32 UTC'], ['Cohete', 'Saturn V (SA‑506)'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Alunizaje', '20 de julio de 1969, 20:17 UTC'], ['Lugar', 'Mar de la Tranquilidad (0,67° N, 23,47° E)'], ['Despegue lunar', '21 de julio de 1969, 17:54 UTC'], ['Tripulación', 'Neil Armstrong y Buzz Aldrin en la Luna; Michael Collins en órbita']],
    edl: [['Descenso', 'unos 12 minutos desde 15 km de altura'], ['Alarma de contacto', 'las sondas de las patas encienden la luz «contact light»'], ['Motor', 'se apaga justo al tocar'], ['Regreso', 'la etapa de ascenso despega y se une en órbita al módulo de mando']],
    firsts: ['Primeras personas en la Luna', 'Su retrorreflector todavía se usa para medir la distancia a la Luna', 'Armstrong pilotó a mano para esquivar un cráter lleno de rocas'] },
  a12: { name: 'Apolo 12', sub: 'Apollo 12 · Intrepid · NASA', build: hf => buildApollo11to17(hf, 12), lander: true, noSim: true, world: 'luna', earth: [90, 66], mass: 'unos 15.200 kg (módulo lunar)', size: 'unos 7 m de alto · 9,4 m de ancho con las patas', speed: 'no se mueve (el módulo); los astronautas caminan', speedLabel: 'Movimiento', view: { ty: 2.4, cam: [12, 7, -14], drv: [15, 9, -20], back: 6, up: 2.6, max: 30 }, edlTitle: 'El alunizaje',
    act: { title: 'Alunizaje de precisión', text: 'Conrad y Bean bajan a unos 180 m de la sonda Surveyor 3 (aquí más cerca, para que se vea), instalan la primera estación ALSEP completa y caminan hasta la sonda.', steps: ['El módulo lunar baja y se posa', 'Los astronautas bajan por la escalera', 'Plantan la bandera', 'Instalan los experimentos', 'Caminan hasta la Surveyor 3 y le cortan piezas', 'Despega la etapa de ascenso: la de abajo se queda'] },
    launch: [['Despegue de la Tierra', '14 de noviembre de 1969, 16:22 UTC: le cayeron 2 rayos'], ['Cohete', 'Saturn V (SA‑507)'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Alunizaje', '19 de noviembre de 1969, 06:54 UTC'], ['Lugar', 'Océano de las Tormentas (3,01° S, 23,42° O)'], ['Despegue lunar', '20 de noviembre de 1969, 14:25 UTC'], ['Tripulación', 'Pete Conrad y Alan Bean en la Luna; Richard Gordon en órbita']],
    edl: [['Descenso', 'unos 12 minutos desde 15 km de altura'], ['Alarma de contacto', 'las sondas de las patas encienden la luz «contact light»'], ['Motor', 'se apaga justo al tocar'], ['Regreso', 'la etapa de ascenso despega y se une en órbita al módulo de mando']],
    firsts: ['Primer alunizaje de precisión', 'Primera estación científica ALSEP con batería nuclear', 'Los únicos que visitaron una nave robot en otro mundo'] },
  a14: { name: 'Apolo 14', sub: 'Apollo 14 · Antares · NASA', build: hf => buildApollo11to17(hf, 14), lander: true, noSim: true, world: 'luna', earth: [90, 70], mass: 'unos 15.300 kg (módulo lunar)', size: 'unos 7 m de alto · 9,4 m de ancho con las patas', speed: 'no se mueve (el módulo); los astronautas caminan', speedLabel: 'Movimiento', view: { ty: 2.4, cam: [12, 7, -14], drv: [15, 9, -20], back: 6, up: 2.6, max: 30 }, edlTitle: 'El alunizaje',
    act: { title: 'Fra Mauro y el golf', text: 'Shepard y Mitchell usan el MET, un carrito de mano para herramientas y muestras. Al final, Shepard golpea una pelota de golf con una herramienta convertida en palo.', steps: ['El módulo lunar baja y se posa', 'Los astronautas bajan por la escalera', 'Plantan la bandera', 'Instalan los experimentos', 'Caminata con el carrito MET y el golpe de golf', 'Despega la etapa de ascenso: la de abajo se queda'] },
    launch: [['Despegue de la Tierra', '31 de enero de 1971, 21:03 UTC'], ['Cohete', 'Saturn V (SA‑509)'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Alunizaje', '5 de febrero de 1971, 09:18 UTC'], ['Lugar', 'Fra Mauro (3,65° S, 17,47° O)'], ['Despegue lunar', '6 de febrero de 1971, 18:48 UTC'], ['Tripulación', 'Alan Shepard y Edgar Mitchell en la Luna; Stuart Roosa en órbita']],
    edl: [['Descenso', 'unos 12 minutos desde 15 km de altura'], ['Alarma de contacto', 'las sondas de las patas encienden la luz «contact light»'], ['Motor', 'se apaga justo al tocar'], ['Regreso', 'la etapa de ascenso despega y se une en órbita al módulo de mando']],
    firsts: ['Shepard, el primer estadounidense en el espacio, pisó la Luna a los 47 años', 'Primer carrito de mano en la Luna (MET)', 'El primer golpe de golf fuera de la Tierra'] },
  a15: { name: 'Apolo 15', sub: 'Apollo 15 · Falcon · NASA', build: hf => buildApollo11to17(hf, 15), lander: true, noSim: true, world: 'luna', earth: [180, 62], mass: 'unos 16.400 kg (módulo lunar más grande)', size: 'unos 7 m de alto · 9,4 m de ancho con las patas', speed: 'no se mueve (el módulo); los astronautas caminan', speedLabel: 'Movimiento', view: { ty: 2.4, cam: [12, 7, -14], drv: [15, 9, -20], back: 6, up: 2.6, max: 30 }, edlTitle: 'El alunizaje',
    act: { title: 'El primer auto lunar', text: 'Scott e Irwin despliegan el vehículo lunar desde un costado del módulo y exploran el valle de Hadley. Antes de irse, Scott suelta un martillo y una pluma de halcón: sin aire, caen juntos.', steps: ['El módulo lunar baja y se posa', 'Los astronautas bajan por la escalera', 'Plantan la bandera', 'Instalan los experimentos', 'Paseo en el vehículo lunar y el martillo con la pluma', 'Despega la etapa de ascenso: la de abajo se queda'] },
    launch: [['Despegue de la Tierra', '26 de julio de 1971, 13:34 UTC'], ['Cohete', 'Saturn V (SA‑510)'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Alunizaje', '30 de julio de 1971, 22:16 UTC'], ['Lugar', 'Hadley‑Apeninos (26,13° N, 3,63° E)'], ['Despegue lunar', '2 de agosto de 1971, 17:11 UTC, filmado por la cámara del vehículo lunar'], ['Tripulación', 'David Scott y James Irwin en la Luna; Alfred Worden en órbita']],
    edl: [['Descenso', 'unos 12 minutos desde 15 km de altura'], ['Alarma de contacto', 'las sondas de las patas encienden la luz «contact light»'], ['Motor', 'se apaga justo al tocar'], ['Regreso', 'la etapa de ascenso despega y se une en órbita al módulo de mando']],
    firsts: ['Primer vehículo lunar: 27,8 km recorridos', 'La «roca del Génesis», de unos 4.000 millones de años', 'Primer despegue lunar filmado desde el suelo'] },
  a16: { name: 'Apolo 16', sub: 'Apollo 16 · Orion · NASA', build: hf => buildApollo11to17(hf, 16), lander: true, noSim: true, world: 'luna', earth: [270, 73], mass: 'unos 16.400 kg (módulo lunar)', size: 'unos 7 m de alto · 9,4 m de ancho con las patas', speed: 'no se mueve (el módulo); los astronautas caminan', speedLabel: 'Movimiento', view: { ty: 2.4, cam: [12, 7, -14], drv: [15, 9, -20], back: 6, up: 2.6, max: 30 }, edlTitle: 'El alunizaje',
    act: { title: 'Las tierras altas', text: 'Young y Duke recorren el altiplano Descartes en el vehículo lunar. Young salta y saluda a la bandera; después prueban el vehículo a toda velocidad en el «Gran Premio».', steps: ['El módulo lunar baja y se posa', 'Los astronautas bajan por la escalera', 'Plantan la bandera', 'Instalan los experimentos', 'El salto de Young y el «Gran Premio» del vehículo', 'Despega la etapa de ascenso: la de abajo se queda'] },
    launch: [['Despegue de la Tierra', '16 de abril de 1972, 17:54 UTC'], ['Cohete', 'Saturn V (SA‑511)'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Alunizaje', '21 de abril de 1972, 02:23 UTC'], ['Lugar', 'altiplanicie Descartes (8,97° S, 15,50° E)'], ['Despegue lunar', '24 de abril de 1972, 01:25 UTC'], ['Tripulación', 'John Young y Charles Duke en la Luna; Ken Mattingly en órbita']],
    edl: [['Descenso', 'unos 12 minutos desde 15 km de altura'], ['Alarma de contacto', 'las sondas de las patas encienden la luz «contact light»'], ['Motor', 'se apaga justo al tocar'], ['Regreso', 'la etapa de ascenso despega y se une en órbita al módulo de mando']],
    firsts: ['Única misión a las tierras altas del centro', 'Primer telescopio en la Luna (ultravioleta)', 'Duke dejó en el suelo una foto de su familia'] },
  a17: { name: 'Apolo 17', sub: 'Apollo 17 · Challenger · NASA', build: hf => buildApollo11to17(hf, 17), lander: true, noSim: true, world: 'luna', earth: [250, 55], mass: 'unos 16.500 kg (módulo lunar)', size: 'unos 7 m de alto · 9,4 m de ancho con las patas', speed: 'no se mueve (el módulo); los astronautas caminan', speedLabel: 'Movimiento', view: { ty: 2.4, cam: [12, 7, -14], drv: [15, 9, -20], back: 6, up: 2.6, max: 30 }, edlTitle: 'El alunizaje',
    act: { title: 'Los últimos en la Luna', text: 'Cernan y Schmitt, el único geólogo que pisó la Luna, recorren el valle Taurus‑Littrow en el vehículo lunar y encuentran «suelo naranja», vidrio volcánico. Desde 1972 nadie ha vuelto.', steps: ['El módulo lunar baja y se posa', 'Los astronautas bajan por la escalera', 'Plantan la bandera', 'Instalan los experimentos', 'El vehículo lunar y el suelo naranja', 'Despega la etapa de ascenso: la de abajo se queda'] },
    launch: [['Despegue de la Tierra', '7 de diciembre de 1972, 05:33 UTC: el único despegue nocturno de un Saturn V'], ['Cohete', 'Saturn V (SA‑512)'], ['Plataforma', 'LC‑39A, Centro Espacial Kennedy'], ['Alunizaje', '11 de diciembre de 1972, 19:54 UTC'], ['Lugar', 'valle Taurus‑Littrow (20,19° N, 30,77° E)'], ['Despegue lunar', '14 de diciembre de 1972, 22:54 UTC'], ['Tripulación', 'Eugene Cernan y Harrison Schmitt en la Luna; Ronald Evans en órbita']],
    edl: [['Descenso', 'unos 12 minutos desde 15 km de altura'], ['Alarma de contacto', 'las sondas de las patas encienden la luz «contact light»'], ['Motor', 'se apaga justo al tocar'], ['Regreso', 'la etapa de ascenso despega y se une en órbita al módulo de mando']],
    firsts: ['El récord: 110,5 kg de muestras y 22 h fuera del módulo', 'El único científico (geólogo) en la Luna', 'Los últimos humanos en pisar la Luna, hasta hoy'] },
};
export const ROVER_IDS = Object.keys(ROVERS);

// ---------- terreno del recorrido: campo de alturas suave con piedras ----------
function hNoise(x, z) { return Math.sin(x * .9) * Math.cos(z * .7) * .09 + Math.sin(x * 2.3 + z * 1.7) * .035 + Math.sin(x * 5.1 - z * 4.3) * .012 + Math.cos(x * .25 + z * .4) * .18; }
// suelo polar de Phoenix: polígonos de 2 a 3 m que forma el hielo al encogerse y dilatarse cada año (diagrama de Voronoi repetible)
function polygons(x, w, h) {
  const P = []; for (let i = 0; i < 16; i++) P.push([Math.random() * w, Math.random() * h]);
  const img = x.getImageData(0, 0, w, h), d = img.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let a = 1e9, b = 1e9;
    for (const [px, py] of P) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const dd = Math.hypot(i - px - ox * w, j - py - oy * h); if (dd < a) { b = a; a = dd; } else if (dd < b) b = dd; }
    const e = b - a, k = (j * w + i) * 4; if (e < 7) { const f = .74 + e / 7 * .26; d[k] *= f; d[k + 1] *= f; d[k + 2] *= f; } else { const f = 1 + Math.min(.08, (e - 7) / 250); d[k] = Math.min(255, d[k] * f); d[k + 1] = Math.min(255, d[k + 1] * f); d[k + 2] = Math.min(255, d[k + 2] * f); } }
  x.putImageData(img, 0, 0);
}
// suelo lunar: gris, con cráteres de todos los tamaños pintados y algunas rocas
function makeMoonTerrain() {
  const geo = new THREE.PlaneGeometry(60, 60, 240, 240); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hNoise(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  const tex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#8a8883'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) { const r = Math.random(); x.fillStyle = `rgba(${110 + r * 70 | 0},${108 + r * 70 | 0},${104 + r * 68 | 0},.4)`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 1 + Math.random() * 4); }
    for (let i = 0; i < 70; i++) { const cx = Math.random() * w, cy = Math.random() * h, rr = 3 + Math.pow(Math.random(), 3) * 40; x.strokeStyle = 'rgba(200,198,192,.35)'; x.lineWidth = Math.max(1, rr * .18); x.beginPath(); x.arc(cx + rr * .1, cy + rr * .1, rr, 0, 7); x.stroke(); x.fillStyle = 'rgba(70,68,64,.28)'; x.beginPath(); x.arc(cx, cy, rr * .85, 0, 7); x.fill(); } }, [8, 8]);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.receiveShadow = true;
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.12, 0), Mt(0x6d6b67, { roughness: 1 }), 220), mm = new THREE.Matrix4();
  for (let i = 0; i < 220; i++) { const x = (Math.random() - .5) * 56, z = (Math.random() - .5) * 56, s = .3 + Math.pow(Math.random(), 2) * 2.5; if (Math.abs(x) < 2.5 && Math.abs(z) < 5) continue; mm.compose(V3(x, hNoise(x, z) + .02, z), new THREE.Quaternion().random(), V3(s, s * .65, s)); rocks.setMatrixAt(i, mm); }
  rocks.castShadow = rocks.receiveShadow = true; const g = new THREE.Group(); g.add(m, rocks); return g;
}
function makeTerrain(kind, world) {
  if (world === 'luna') return makeMoonTerrain();
  const geo = new THREE.PlaneGeometry(60, 60, 240, 240); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hNoise(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  const tex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#b0683e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const r = Math.random(); x.fillStyle = `rgba(${120 + r * 90 | 0},${55 + r * 50 | 0},${28 + r * 30 | 0},.45)`; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2 + Math.random() * 6); } if (kind === 'phx') polygons(x, w, h); }, kind === 'phx' ? [7, 7] : [14, 14]);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.receiveShadow = true;
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.14, 0), Mt(0x6e3f26, { roughness: 1 }), 260), mm = new THREE.Matrix4();
  for (let i = 0; i < 260; i++) { const x = (Math.random() - .5) * 56, z = (Math.random() - .5) * 56, s = .4 + Math.random() * 2.2; if (Math.abs(x) < 2 && Math.abs(z) < 3) continue; mm.compose(V3(x, hNoise(x, z) + .02, z), new THREE.Quaternion().random(), V3(s, s * .6, s)); rocks.setMatrixAt(i, mm); }
  rocks.castShadow = rocks.receiveShadow = true;
  const g = new THREE.Group(); g.add(m, rocks); return g;
}

// ---------- el visor ----------
let UI = null;
export function abrirRover(id, onClose, inicio) {
  const R = ROVERS[id]; if (!R) return false;
  if (UI) UI.close();
  const root = document.createElement('div'); root.className = 'rv'; root.innerHTML = `
    <canvas class="rv-gl" aria-label="Rover en 3D: arrastra para girar, rueda para acercar"></canvas>
    <header class="rv-top"><div><div class="rv-sub">${R.sub}</div><h2>${R.name}</h2></div>
      <nav class="rv-tabs" role="tablist"><button data-m="modelo" aria-pressed="true">Modelo</button><button data-m="piezas">Piezas</button><button data-m="recorrido">${R.crash ? 'Qué pasó' : R.lander ? 'En acción' : 'Recorrido'}</button><button data-m="lanzamiento">Lanzamiento y llegada</button></nav>
      <button class="rv-close" aria-label="Cerrar">✕</button></header>
    <aside class="rv-side"></aside>
    <div class="rv-labels"></div>
    <div class="rv-foot"><label class="rv-slider" hidden><span>Despiece</span><input type="range" min="0" max="100" value="0"></label><div class="rv-hint"></div></div>`;
  document.body.appendChild(root);
  const canvas = root.querySelector('.rv-gl'), side = root.querySelector('.rv-side'), labels = root.querySelector('.rv-labels'), slider = root.querySelector('.rv-slider'), range = slider.querySelector('input'), hint = root.querySelector('.rv-hint');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); addEventListener('liviano', () => renderer.setPixelRatio(Math.min(2, devicePixelRatio))); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const LUNA = R.world === 'luna', SUN0 = LUNA ? [7, 7.5, 4] : [6, 9, 4];          // en la Luna: cielo negro, sin niebla y luz dura sin aire
  const scene = new THREE.Scene(); scene.background = new THREE.Color(LUNA ? 0x000000 : 0xd9a77c); if (!LUNA) scene.fog = new THREE.Fog(0xd9a77c, 14, 48);
  const cam = new THREE.PerspectiveCamera(38, 1, .05, 200); cam.position.set(5.5, 2.8, 5.8);
  const VW = R.view || (R.small ? { ty: .55, cam: [3.2, 1.7, 3.4], drv: [2.8, 1.5, 3.6], back: 3.6, up: 1.5, max: 5.5 } : { ty: .9, cam: [5.5, 2.8, 5.8], drv: [4.5, 2.4, 6], back: 6, up: 2.6, max: 9 });
  const TY = VW.ty; cam.position.set(...VW.cam);
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.target.set(0, TY, 0); ctl.minDistance = 1.5; ctl.maxDistance = 30; ctl.maxPolarAngle = 1.52; ctl.autoRotate = true; ctl.autoRotateSpeed = .8;
  scene.add(LUNA ? new THREE.HemisphereLight(0x8a8f99, 0x4a4844, .45) : new THREE.HemisphereLight(0xffe2c8, 0x7a4426, 1.1));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.position.set(6, 9, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun); sombraPerezosa(scene, sun);
  // cielo: un degradado marciano (butterscotch) en una esfera
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: {}, vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'varying vec3 vp; void main(){ float h = normalize(vp).y; vec3 c = mix(vec3(.86,.64,.47), vec3(.62,.46,.36), smoothstep(0.,.5,h)); c = mix(vec3(.93,.74,.55), c, smoothstep(-.02,.12,h)); gl_FragColor = vec4(c,1.); }' })); scene.add(sky);
  if (LUNA) { sky.visible = false; sun.intensity = 3.2; sun.position.set(...SUN0);
    if (R.earth && !R.farSide) { const [az, el] = R.earth.map(d => d * Math.PI / 180), e = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 16), new THREE.MeshStandardMaterial({ map: new THREE.TextureLoader().load('../tex/tierra-dia.webp', t => t.colorSpace = THREE.SRGBColorSpace), roughness: .9 }));
      e.position.set(Math.sin(az) * Math.cos(el) * 80, Math.sin(el) * 80, -Math.cos(az) * Math.cos(el) * 80); e.material.fog = false; scene.add(e); } }
  const terrain = makeTerrain(id, R.world); scene.add(terrain);
  if (id === 'merb') { const N = 1500, b = new THREE.InstancedMesh(new THREE.SphereGeometry(.012, 8, 6), Mt(0x56575c, { roughness: .45, metalness: .3 }), N), m = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const x = (Math.random() - .5) * 36, z = (Math.random() - .5) * 36, sc = .6 + Math.random() * .8; m.compose(V3(x, hNoise(x, z) + .008, z), new THREE.Quaternion(), V3(sc, sc, sc)); b.setMatrixAt(i, m); } b.castShadow = true; terrain.add(b); }
  const MARKS = 1200, marks = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .006, .08), Mt(LUNA ? 0x4e4c48 : 0xf0e8da, { roughness: .9 }), MARKS), mm4 = new THREE.Matrix4(); marks.count = 0; let markN = 0, markAcc = 0; terrain.add(marks);
  const rover = R.build(hNoise); scene.add(rover.group); rover.group.rotation.order = 'YXZ'; for (const w of rover.wheels || []) w.obj.rotation.order = 'YXZ'; let actT = 0, actKv = '', actStep = -1;
  const parts = rover.parts; let mode = 'modelo', explode = 0, selected = null, dist = 0, running = true;
  const drive = { s: 0, heading: 0, x: 0, z: 0, dust: [] };
  const dustGeo = new THREE.SphereGeometry(.06, 6, 5), dustMat = Mt(LUNA ? 0x8f8c86 : 0xc9865a, { transparent: true, opacity: .55, roughness: 1 });

  // etiquetas HTML sobre las piezas
  const tags = parts.map(p => { const d = document.createElement('button'); d.className = 'rv-tag'; d.textContent = p.name; d.onclick = () => selectPart(p); labels.appendChild(d); return d; });
  function selectPart(p) { selected = p; renderSide(); tags.forEach((t, i) => t.classList.toggle('sel', parts[i] === p));
    parts.forEach(q => q.obj.traverse(o => { if (!o.isMesh) return; if (o.userData.m0) { o.material = o.userData.m0; o.userData.m0 = null; } if (q === p) { o.userData.m0 = o.material; o.material = o.material.clone(); o.material.emissive = new THREE.Color(0x2f6cff); o.material.emissiveIntensity = .35; } })); }
  const ACTO = !!(R.lander && R.act && (R.crash || LUNA));                                     // estos ya traen su llegada en «En acción» o «Qué pasó»
  const PUERTO = { vk1: ['cabo-canaveral', 'Ver el puerto de donde salió: Cabo Cañaveral'], vk2: ['cabo-canaveral', 'Ver el puerto de donde salió: Cabo Cañaveral'], mpf: ['cabo-canaveral', 'Ver el puerto de donde salió: Cabo Cañaveral'], mpl: ['cabo-canaveral', 'Ver el puerto de donde salió: Cabo Cañaveral'], zhurong: ['wenchang', 'Ver el puerto de donde salió: Wenchang'], mars2: ['baikonur', 'Ver el puerto de donde salió: Baikonur'], mars3: ['baikonur', 'Ver el puerto de donde salió: Baikonur'], mars6: ['baikonur', 'Ver el puerto de donde salió: Baikonur'], beagle: ['baikonur', 'Ver el puerto de donde salió: Baikonur'], schia: ['baikonur', 'Ver el puerto de donde salió: Baikonur'] };
  let lleg = null, llT = 0, libre = false; const enActo = () => mode === 'recorrido' || mode === 'lanzamiento' && ACTO;
  function stepLlegada(dt) { llT = Math.min(DURA, llT + dt); const r = lleg.paso(llT), T = LLEGADAS[id][1]; let k = 0; T.forEach((x, i) => { if (llT >= x) k = i; }); if (k !== actStep) { actStep = k; side.querySelectorAll('[data-step]').forEach(li => li.classList.toggle('on', +li.dataset.step === k)); hint.textContent = `${k + 1} de ${R.edl.length} · ${R.edl[k][0]}`; }
    if (scene.fog) { const k = cam.position.distanceTo(ctl.target); scene.fog.near = Math.max(14, k * 1.15); scene.fog.far = scene.fog.near + 40; }
    const f = V3(r.cen.x, r.foco + Math.min(TY, r.R * .5), r.cen.z), d = f.clone().sub(ctl.target); ctl.target.add(d); cam.position.add(d); if (!libre) { const v = cam.position.clone().sub(ctl.target); v.setLength(THREE.MathUtils.lerp(v.length(), r.dist * (cam.aspect < 1 ? (r.dist > 10 * r.R ? 2.1 : 1.45) : 1), .06)); cam.position.copy(ctl.target).add(v); } }
  ctl.addEventListener('start', () => libre = true);
  function renderSide() {
    if (mode === 'modelo') side.innerHTML = `<div class="kv"><span>Masa</span><b>${R.mass}</b><span>Tamaño</span><b>${R.size}</b><span>${R.speedLabel || 'Velocidad'}</span><b>${R.speed}</b></div><p>Arrastra para girarlo y acércate con la rueda o pellizcando. En <b>Piezas</b> se separa en sus partes; ${R.crash ? 'en <b>Qué pasó</b> ves la reconstrucción de su llegada' : R.lander && R.world === 'luna' ? 'en <b>En acción</b> ves su llegada y su trabajo' : R.lander ? 'en <b>En acción</b> lo ves trabajar con su brazo' : 'en <b>Recorrido</b> lo ves andar'}.</p><ul class="rv-firsts">${R.firsts.map(f => `<li>${f}</li>`).join('')}</ul>`;
    if (mode === 'piezas') side.innerHTML = (selected ? `<h3>${selected.name}</h3><p>${selected.info}</p>` : `<h3>Despiece</h3><p>Mueve el control de abajo para separar las piezas y toca el nombre de cada una para saber qué hace.</p>`) + `<div class="rv-list">${parts.map(p => `<button data-p="${p.id}" ${selected === p ? 'aria-pressed="true"' : ''}>${p.name}</button>`).join('')}</div>`;
    if (mode === 'recorrido' && R.lander) side.innerHTML = `<h3>${R.act.title}</h3><p>${R.act.text}</p>${R.seismo ? '<canvas id="rv-seis" width="560" height="150" aria-label="Sismograma en vivo"></canvas>' : ''}${R.scan ? '<canvas id="rv-scan" width="320" height="200" aria-label="La foto de la cámara, línea por línea"></canvas>' : ''}<div class="kv" id="rv-actkv"></div><ol class="rv-steps">${R.act.steps.map((s, i) => `<li data-step="${i}">${s}</li>`).join('')}</ol>`;
    else if (mode === 'recorrido') side.innerHTML = `<h3>Conduciendo</h3><p>El rover avanza a <b>${R.speed}</b>; aquí lo ves <b>6 veces más rápido</b>. Mira cómo cada rueda sigue el suelo y los balancines se inclinan: ninguna rueda se despega.</p>${R.driveText ? `<p>${R.driveText}</p>` : '<p>En la realidad recorre unos 100 m en un buen día: los conductores en la Tierra planean la ruta con las fotos del día anterior, y el rover la sigue solo, frenando si ve una piedra o una pendiente peligrosa.</p>'}${rover.spirit ? '<p><b>Spirit anda en reversa</b>: su rueda delantera derecha se trabó en 2006 y la arrastra. Mira el surco claro que deja: así destapó la sílice de aguas termales.</p>' : id === 'merb' ? '<p>Las bolitas grises del suelo son los «arándanos» de hematita que encontró Opportunity en Meridiani: se formaron dentro de rocas empapadas en agua y quedaron sueltas cuando el viento gastó la roca.</p>' : ''}<div class="kv"><span>Distancia</span><b id="rv-dist">0 m</b><span>Tiempo real equivalente</span><b id="rv-time">0 min</b></div>${R.driveNote ? `<p>${R.driveNote}</p>` : ''}${rover.group.userData.ing ? '<p>Ingenuity vuela alrededor: en Marte voló hasta 24 m de alto y 700 m de distancia en un solo vuelo.</p>' : ''}`;
    if (mode === 'lanzamiento') { const m = { yutu: 'ce3', yutu2: 'ce4' }[id], P = PUERTO[id];
      side.innerHTML = `${LLEGADAS[id] || ACTO ? `<button class="go" id="rv-otra">↺ ${LUNA ? 'Verlo' : 'Ver la llegada'} otra vez</button>` : m ? `<button class="go" id="rv-mod">Ver cómo bajó del módulo ${ROVERS[m].name} →</button>` : ''}${R.noSim ? '' : `<a class="go alt" href="../cabo-canaveral/marte/#${id}/llegada">Verla completa, con la altura y la velocidad reales →</a><a class="go alt" href="../cabo-canaveral/marte/#${id}">${R.padName || 'Ver el despegue en Cabo Cañaveral'} →</a>`}${['mpf', 'mera', 'merb'].includes(id) ? `<a class="go alt" href="rebote/${id === 'mpf' ? '' : '?' + id}">🏀 Caer rebotando: la caída completa, y suéltala tú →</a>` : ''}${P ? `<a class="go alt" href="../${P[0]}/">${P[1]} →</a>` : ''}
        ${ACTO ? `<h3>${R.act.title}</h3><p>${R.act.text}</p>${R.scan ? '<canvas id="rv-scan" width="320" height="200" aria-label="La foto de la cámara, línea por línea"></canvas>' : ''}<div class="kv" id="rv-actkv"></div><ol class="rv-steps">${R.act.steps.map((x, i) => `<li data-step="${i}">${x}</li>`).join('')}</ol>` : ''}
        <h3>${R.edlTitle || 'Los siete minutos de terror'}</h3>${LLEGADAS[id] ? `<ol class="rv-steps">${R.edl.map(([a, b], i) => `<li data-step="${i}">${a}: ${b}</li>`).join('')}</ol><p style="color:var(--dim)">Reconstrucción: el orden es el real, pero la altura y el tiempo están muy acortados, y el robot aparece ya abierto.</p>` : `<div class="kv">${R.edl.map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join('')}</div>`}<h3>Despegue y viaje</h3><div class="kv">${R.launch.map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join('')}</div>`;
      const o = side.querySelector('#rv-otra'); if (o) o.onclick = () => setMode('lanzamiento'); const q = side.querySelector('#rv-mod'); if (q) q.onclick = () => abrirRover(m, onClose, 'lanzamiento'); side.scrollTop = 0; }
    side.querySelectorAll('[data-p]').forEach(b => b.onclick = () => selectPart(parts.find(p => p.id === b.dataset.p)));
  }
  function setMode(m) {
    if (lleg) { lleg.quita(); lleg = null; if (mode === 'lanzamiento' && m !== 'recorrido') cam.position.set(...VW.cam); }
    mode = m; root.querySelectorAll('.rv-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    slider.hidden = m !== 'piezas'; labels.hidden = m !== 'piezas'; ctl.autoRotate = m === 'modelo';
    if (m !== 'piezas') { explode = 0; range.value = 0; if (selected) { selected = null; parts.forEach(pp => pp.obj.traverse(o => { if (o.isMesh && o.userData.m0) { o.material = o.userData.m0; o.userData.m0 = null; } })); } tags.forEach(t => t.classList.remove('sel')); }
    if (m === 'piezas' && explode === 0) { range.value = 60; explode = .6; }
    if (m !== 'recorrido' || m === 'recorrido' && R.lander) { rover.group.position.set(0, hNoise(0, 0), 0); rover.group.rotation.set(0, 0, 0); if (rover.susp) poseSuspension(0, 0, 0, 0, 0, 0); if (rover.reset) rover.reset(); sun.position.set(...SUN0); sun.intensity = LUNA ? 3.2 : 2.6; actT = 0; actKv = ''; actStep = -1; drive.s = 0; drive.x = drive.z = drive.heading = 0; dist = 0; ctl.target.set(0, TY, 0); marks.count = 0; markN = 0; terrain.visible = m !== 'piezas'; if (scene.fog) { scene.fog.near = 14; scene.fog.far = 48; } }
    if (enActo()) { terrain.visible = true; cam.position.set(...VW.drv); }
    if (m === 'lanzamiento' && LLEGADAS[id]) { lleg = crearLlegada(THREE, scene, rover, id, hNoise(0, 0)); llT = 0; libre = false; const r = lleg.paso(0); ctl.maxDistance = 90; if (scene.fog) scene.fog.near = 30; ctl.target.set(0, r.foco, 0); cam.position.set(...VW.cam).setLength(r.dist * (innerWidth < innerHeight ? 1.45 : 1)).add(ctl.target); } else ctl.maxDistance = 30;
    hint.textContent = m === 'piezas' ? 'Toca una pieza o su nombre' : m === 'recorrido' ? (R.lander ? 'Arrastra para mirar alrededor' : 'La cámara sigue al rover; arrastra para mirar alrededor') : m === 'modelo' ? 'Arrastra para girar · rueda para acercar' : m === 'lanzamiento' && ACTO ? 'Arrastra para mirar alrededor' : '';
    renderSide();
  }
  root.querySelectorAll('.rv-tabs button').forEach(b => b.onclick = () => setMode(b.dataset.m));
  range.oninput = () => { explode = range.value / 100; };
  // toque sobre una pieza en el lienzo
  const ray = new THREE.Raycaster(); let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || mode !== 'piezas') return; const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); const hit = ray.intersectObject(rover.group, true)[0]; if (!hit) return; let o = hit.object; while (o && o.userData.part === undefined) o = o.parent; if (o) selectPart(parts.find(p => p.obj === o)); });

  // --- suspensión: ángulos de balancines y bogies a partir de la altura del suelo bajo cada rueda ---
  const tmpV = new THREE.Vector3();
  function groundAt(x, z) { return hNoise(x, z); }
  function poseSuspension(rockL, bogL, rockR, bogR, pitch, roll) { rover.susp.L.rocker.rotation.x = rockL; rover.susp.L.bogie.rotation.x = bogL; rover.susp.R.rocker.rotation.x = rockR; rover.susp.R.bogie.rotation.x = bogR; rover.group.rotation.x = pitch; rover.group.rotation.z = roll; }
  function stepDrive(dt) {
    const v = (R.v || .042) * 6, G = rover.geo, dirS = rover.spirit ? -1 : 1;                          // 6× la velocidad real; Spirit va en reversa
    drive.s += v * dt; dist += v * dt;
    // ruta: un lazo ancho, girando despacio
    drive.heading += Math.sin(drive.s * .08) * .25 * dt; drive.x += Math.sin(drive.heading) * v * dt * dirS; drive.z += Math.cos(drive.heading) * v * dt * dirS;
    if (Math.hypot(drive.x, drive.z) > 24) { drive.heading += Math.PI; }
    const g = rover.group; g.position.set(drive.x, 0, drive.z); g.rotation.set(0, drive.heading, 0);
    // alturas del suelo bajo las 6 ruedas (en el marco del rover: x lateral, z adelante=-z)
    const h = {}; for (const w of rover.wheels) { tmpV.set(w.side * G.X, 0, w.z).applyAxisAngle(V3(0, 1, 0), drive.heading).add(g.position); h[w.side + ':' + w.z] = groundAt(tmpV.x, tmpV.z); }
    const WR = rover.WR, L = s => h[s + ':' + G.zF], Mw = s => h[s + ':' + G.zM], Rw = s => h[s + ':' + G.zR], LB = (G.zM + G.zR) / 2 - G.zF;
    const bog = s => Math.atan2(Mw(s) - Rw(s), G.zR - G.zM), rock = s => Math.atan2(L(s) - (Mw(s) + Rw(s)) / 2, LB);
    const hL = (L(-1) + Mw(-1) + Rw(-1)) / 3, hR = (L(1) + Mw(1) + Rw(1)) / 3, hF = (L(-1) + L(1)) / 2, hB = (Mw(-1) + Mw(1) + Rw(-1) + Rw(1)) / 4;
    g.position.y = (hL + hR) / 2 + G.lift + (rover.crawl ? Math.max(0, Math.sin(drive.s * .35)) * .12 : 0);
    poseSuspension(rock(-1), bog(-1), rock(1), bog(1), Math.atan2(hF - hB, LB) * .9, Math.atan2(hR - hL, 2 * G.X));
    for (const w of rover.wheels) if (!(rover.spirit && w.side > 0 && w.z === G.zF)) w.obj.rotation.x += v * dt / WR * dirS;
    // surco claro de la rueda trabada de Spirit
    if (LUNA) { markAcc += v * dt; if (markAcc > .07) { markAcc = 0; for (const sx of [-G.X, G.X]) { tmpV.set(sx, 0, G.zR).applyAxisAngle(V3(0, 1, 0), drive.heading).add(g.position); mm4.compose(V3(tmpV.x, groundAt(tmpV.x, tmpV.z) + .006, tmpV.z), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), drive.heading), V3(1, 1, 1)); marks.setMatrixAt(markN % MARKS, mm4); markN++; } marks.count = Math.min(markN, MARKS); marks.instanceMatrix.needsUpdate = true; } }
    if (rover.spirit) { markAcc += v * dt; if (markAcc > .06) { markAcc = 0; tmpV.set(G.X, 0, G.zF).applyAxisAngle(V3(0, 1, 0), drive.heading).add(g.position); mm4.compose(V3(tmpV.x, groundAt(tmpV.x, tmpV.z) + .006, tmpV.z), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), drive.heading), V3(1, 1, 1)); marks.setMatrixAt(markN % MARKS, mm4); markN++; marks.count = Math.min(markN, MARKS); marks.instanceMatrix.needsUpdate = true; } }
    // dirección de las ruedas delanteras y traseras al girar
    const steer = Math.sin(drive.s * .08) * .25 * .8; for (const w of rover.wheels) if (w.z !== G.zM) w.obj.rotation.y = (w.z < 0 ? 1 : -1) * steer;
    // polvo tras las ruedas traseras
    if (Math.random() < dt * 8) for (const s of [-1, 1]) { const d = new THREE.Mesh(dustGeo, dustMat.clone()); tmpV.set(s * G.X, .05, (G.zR + .15) * dirS).applyAxisAngle(V3(0, 1, 0), drive.heading).add(g.position); d.position.copy(tmpV); d.userData.age = 0; scene.add(d); drive.dust.push(d); }
    for (let i = drive.dust.length - 1; i >= 0; i--) { const d = drive.dust[i]; d.userData.age += dt; d.position.y += dt * .12; d.scale.setScalar(1 + d.userData.age * 1.6); d.material.opacity = .45 * (1 - d.userData.age / 2.2); if (d.userData.age > 2.2) { scene.remove(d); drive.dust.splice(i, 1); } }
    // Ingenuity vuela en círculos alrededor
    const ing = g.userData.ing; if (ing) { const t = drive.s * .5; ing.position.set(Math.cos(t) * 4.5 + 0, 2.2 + Math.sin(t * 1.7) * .6, Math.sin(t) * 4.5); ing.rotation.y = -t; ing.rotation.z = .12; ing.userData.rot.forEach((r, i) => r.rotation.y += (i ? 1 : -1) * .5); }
    // cámara: sigue al rover
    const tgt = tmpV.set(g.position.x, g.position.y + TY, g.position.z); ctl.target.lerp(tgt, .08);
    const back = V3(Math.sin(drive.heading + .6), 0, Math.cos(drive.heading + .6)).multiplyScalar(-VW.back * dirS).add(V3(0, VW.up, 0)).add(g.position); if (cam.position.distanceTo(g.position) > VW.max) cam.position.lerp(back, .03);
    const de = side.querySelector('#rv-dist'); if (de) { de.textContent = dist.toFixed(1) + ' m'; side.querySelector('#rv-time').textContent = (dist / (R.v || .042) / 60).toFixed(1) + ' min'; }
  }
  // --- módulos fijos: el brazo trabaja, se marcan los pasos y se dibuja el sismograma ---
  function stepAct(dt) {
    actT += dt; const r = rover.act(actT, { sun });
    if (r.step !== actStep) { actStep = r.step; side.querySelectorAll('[data-step]').forEach(li => li.classList.toggle('on', +li.dataset.step === actStep)); }
    const kv = r.kv.map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join(''); if (kv !== actKv) { actKv = kv; const e = side.querySelector('#rv-actkv'); if (e) e.innerHTML = kv; }
    const cv = rover.seismo && side.querySelector('#rv-seis'); if (cv) { const x = cv.getContext('2d'), { a, i } = rover.seismo(), W = cv.width, Hh = cv.height, n = a.length;
      x.fillStyle = '#0b0d12'; x.fillRect(0, 0, W, Hh); x.strokeStyle = 'rgba(255,255,255,.08)'; x.beginPath(); for (let k = 1; k < 4; k++) { x.moveTo(0, k * Hh / 4); x.lineTo(W, k * Hh / 4); } x.stroke();
      x.strokeStyle = '#7ee0a1'; x.lineWidth = 2; x.beginPath(); for (let k = 0; k < n; k++) { const v = a[(i + k) % n], y = Hh / 2 - Math.max(-1, Math.min(1, v)) * Hh * .45; k ? x.lineTo(k / (n - 1) * W, y) : x.moveTo(0, y); } x.stroke();
      x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '20px system-ui'; x.fillText('SEIS · sismograma', 10, 24); }
    const sc = r.scan && side.querySelector('#rv-scan'); if (sc) drawScan(sc, r.scan);
    const tgt = tmpV.set(r.lookX ?? 0, r.look ?? TY * .75, r.lookZ ?? (r.look != null ? 0 : -.9)); { const before = ctl.target.clone(); ctl.target.lerp(tgt, r.look != null ? .15 : .08); if (r.lookZ != null) cam.position.add(ctl.target.clone().sub(before).setY(0)); }   // con lookZ la cámara acompaña al grupo
  }
  // cámara de barrido del Viking: se saca la imagen desde la cabeza de la cámara y se revela una columna a la vez, como llegaba en 1976
  const SW = 320, SH = 200, scanRT = new THREE.WebGLRenderTarget(SW, SH), scanCam = new THREE.PerspectiveCamera(46, SW / SH, .03, 300), scanBuf = new Uint8Array(SW * SH * 4); let scanImg = null, scanCycle = -1;
  function drawScan(cv, s) {
    const x = cv.getContext('2d');
    if (s.cycle !== scanCycle || !scanImg) { scanCycle = s.cycle; rover.group.updateMatrixWorld(true);
      scanCam.position.copy(rover.group.localToWorld(s.pos.clone())); scanCam.lookAt(rover.group.localToWorld(s.look.clone()));
      renderer.setRenderTarget(scanRT); renderer.render(scene, scanCam); renderer.readRenderTargetPixels(scanRT, 0, 0, SW, SH, scanBuf); renderer.setRenderTarget(null);
      scanImg = x.createImageData(SW, SH); for (let j = 0; j < SH; j++) for (let i = 0; i < SW; i++) { const a = ((SH - 1 - j) * SW + i) * 4, b = (j * SW + i) * 4, gr = Math.min(255, (scanBuf[a] * .3 + scanBuf[a + 1] * .59 + scanBuf[a + 2] * .11) * 1.15 + (Math.random() - .5) * 14); scanImg.data[b] = scanImg.data[b + 1] = scanImg.data[b + 2] = gr; scanImg.data[b + 3] = 255; }
      x.fillStyle = '#000'; x.fillRect(0, 0, SW, SH); }
    if (s.noise && !scanImg.noised) { scanImg.noised = true; const dd = scanImg.data; for (let i = 0; i < dd.length; i += 4) { const v = dd[i] * (1 - s.noise) + (118 + (Math.random() - .5) * 40) * s.noise; dd[i] = dd[i + 1] = dd[i + 2] = v; } }
    const c = Math.max(0, Math.min(SW, Math.floor(s.f * SW))); x.putImageData(scanImg, 0, 0, 0, 0, c, SH); x.fillStyle = '#000'; x.fillRect(c, 0, SW - c, SH);
    if (c < SW && !s.lost) { x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(c, 0, 2, SH); }
    if (s.lost) { x.fillStyle = '#ff7a6b'; x.font = 'bold 18px system-ui'; x.fillText('SEÑAL PERDIDA', SW / 2 - 62, SH / 2); }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, SH - 18, SW, 18); x.fillStyle = '#ddd'; x.font = '12px monospace'; x.fillText(s.noise ? `Telefotómetro · ${Math.round(c / SW * 318)} líneas` : c < SW ? `Cámara 2 · línea ${c} de ${SW}` : 'Cámara 2 · foto completa', 6, SH - 5);
  }
  // --- bucle ---
  let last = performance.now(), vista = 0, vw = 0, vh = 0;
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.floor(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    if (mode === 'piezas') { for (const p of parts) { p.obj.position.copy(p.home).addScaledVector(p.dir, explode * 1.1); } }
    else for (const p of parts) p.obj.position.copy(p.home);
    if (lleg) stepLlegada(dt);
    if (enActo()) { if (rover.act) stepAct(dt); else stepDrive(dt); }
    else { const ing = rover.group.userData.ing; if (ing) { ing.position.set(2.6, 0, -.4); ing.rotation.set(0, 0, 0); ing.userData.rot.forEach((r, i) => r.rotation.y += (i ? 1 : -1) * .5); } }
    if (mode === 'piezas') for (let i = 0; i < parts.length; i++) { const p = parts[i]; const b = new THREE.Box3().setFromObject(p.obj); b.getCenter(tmpV); tmpV.project(cam); const vis = tmpV.z < 1; tags[i].hidden = !vis; tags[i].style.left = (tmpV.x + 1) / 2 * w + 'px'; tags[i].style.top = (1 - tmpV.y) / 2 * h + 'px'; }
    // en el teléfono el panel tapa media pantalla: la nave se centra en el hueco que queda libre
    { let dy = 0; if (w <= 720) { const c = canvas.getBoundingClientRect(), t = root.querySelector('.rv-top').getBoundingClientRect(), p = side.getBoundingClientRect(); dy = Math.max(0, h / 2 - ((t.bottom - c.top) + (p.top - c.top)) / 2); } if (Math.abs(dy - vista) > 1 || w !== vw || h !== vh) { vista = dy; vw = w; vh = h; if (dy) cam.setViewOffset(w, h, 0, dy, w, h); else cam.clearViewOffset(); } }
    ctl.update(); renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  // al cerrar se devuelve el contexto WebGL: el navegador solo permite unos 16 y, al pasarse, apaga el más viejo (el del mapa)
  function close() { if (!running) return; running = false; removeEventListener('keydown', onKey); renderer.dispose(); renderer.forceContextLoss(); root.remove(); UI = null; window.__rv = null; onClose && onClose(); }
  const onKey = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', onKey); root.querySelector('.rv-close').onclick = close;
  setMode(inicio || 'modelo');
  UI = { close };
  window.__rv = { rover, hNoise, THREE, marks, setAct: t => { actT = t; }, setLlegada: t => { llT = t; } };   // para pruebas
  return true;
}
export { buildMSL };   // modelo suelto del Perseverance, para los minijuegos de marte/grua y marte/ingenuity

// los mismos modelos, sin el visor, para mostrarlos en el museo de la cosmonáutica
export const constructores = { phoenix: buildPhoenix, sojourner: buildSojourner, spirit: () => buildMER('spirit'), opportunity: () => buildMER('oppy'), luna9: buildLuna9, luna16: buildLuna16, surv3: buildSurveyor, mars3: hf => buildSoviet(hf, 3), viking: hf => buildViking(hf, 1), change4: hf => buildChangE(hf, 4), change6: hf => buildChangE56(hf, 6) };
