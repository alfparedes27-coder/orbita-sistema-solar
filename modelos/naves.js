// Modelos 3D procedurales de las naves y satélites del simulador principal (metros, a escala real).
// Cada modelo trae su tamaño (radio que lo envuelve) y su orientación física:
//   att 'tierra' → el eje +Y del modelo apunta a la Tierra (antenas de las sondas)
//   att 'sol'    → el eje +Y apunta al Sol (escudo de Parker, paneles de Europa Clipper)
//   att 'antisol'→ el eje +Y apunta lejos del Sol (James Webb: el parasol queda hacia el Sol)
//   att 'nadir'  → x = hacia adelante en la órbita, y = cenit (satélites alrededor de la Tierra)
//   att 'fija'   → orientación fija respecto a las estrellas (Hubble apuntando a su objetivo)
import * as THREE from 'three';
import { rng, canvas, tex, normalFrom, solar } from '../simulaciones/estaciones/iss/tex.js';
import { crearVoyager } from '../voyager/nave.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const cyl = (r1, r2, h, m, seg = 32, open = false) => mesh(new THREE.CylinderGeometry(r2, r1, h, seg, 1, open), m);   // eje Y, r1 abajo
const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m);

// ---------- materiales ----------
let MT = null;
function foil(seed, base){            // manta térmica arrugada: color + mapa normal
  const W = 512, [c, g] = canvas(W, W), [h, gh] = canvas(W, W), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, W, W); gh.fillStyle = '#808080'; gh.fillRect(0, 0, W, W);
  for (let i = 0; i < 900; i++){
    const x = r()*W, y = r()*W, s = 8 + r()*46, a = r()*Math.PI, k = (r() - .5);
    gh.fillStyle = `rgba(${128 + k*200|0},${128 + k*200|0},${128 + k*200|0},.35)`;
    gh.beginPath(); gh.moveTo(x, y); for (let j = 0; j < 5; j++){ const q = a + j*1.26 + r()*.5; gh.lineTo(x + Math.cos(q)*s*(.4 + r()), y + Math.sin(q)*s*(.4 + r())); } gh.fill();
    g.fillStyle = `rgba(${k > 0 ? 255 : 0},${k > 0 ? 255 : 0},${k > 0 ? 240 : 0},${Math.abs(k)*.12})`; g.fill();
  }
  // costuras de la manta
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++){ g.beginPath(); g.moveTo(i*W/4, 0); g.lineTo(i*W/4, W); g.stroke(); }
  return { map:tex(c), normalMap:tex(normalFrom(h, 3.5), { srgb:false }) };
}
function mats(){
  if (MT) return MT;
  const gf = foil(3, '#d9a440'), sf = foil(7, '#c9ccd0'), bf = foil(11, '#26272a');
  const panel = (kind) => { const t = solar(kind); t.repeat.set(1, 1); return std({ map:t, roughness:.3, metalness:.5, side:THREE.DoubleSide }); };
  MT = {
    gold: std({ map:gf.map, normalMap:gf.normalMap, normalScale:new THREE.Vector2(.9, .9), color:0xffffff, metalness:.85, roughness:.32 }),
    silver: std({ map:sf.map, normalMap:sf.normalMap, normalScale:new THREE.Vector2(.9, .9), color:0xffffff, metalness:.7, roughness:.38 }),
    blackMLI: std({ map:bf.map, normalMap:bf.normalMap, normalScale:new THREE.Vector2(.6, .6), metalness:.2, roughness:.55 }),
    white: std({ color:0xeeeeea, roughness:.5, metalness:.05 }), dish: std({ color:0xf3f2ed, roughness:.42, metalness:.05, side:THREE.DoubleSide }),
    alu: std({ color:0xc9cdd2, roughness:.3, metalness:.9 }), dark: std({ color:0x2a2c30, roughness:.5, metalness:.5 }), black: std({ color:0x111214, roughness:.7 }),
    rtg: std({ color:0x34312e, roughness:.55, metalness:.6 }), mirror: std({ color:0xe2a948, roughness:.2, metalness:.95, emissive:0x2a1a04 }),
    kapton: std({ color:0xcdbcdc, roughness:.4, metalness:.55, side:THREE.DoubleSide }), kaptonGold: std({ color:0xe6b765, roughness:.22, metalness:.9, side:THREE.DoubleSide }),
    cells: panel('rosa'), cellsUS: panel('us'), cellsRU: panel('ru'),
    cellBack: std({ color:0xd8d8d2, roughness:.6, side:THREE.DoubleSide }),
    tps: std({ color:0xf4f4f0, roughness:.85 }), carbon: std({ color:0x1d1d1f, roughness:.9 }),
  };
  return MT;
}
// panel solar plano (en el plano XZ, cara activa hacia +Y)
function panel(w, d, m = mats().cells){ const g = new THREE.Group(); const p = mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI/2; g.add(p);
  const b = mesh(new THREE.PlaneGeometry(w, d), mats().cellBack); b.rotation.x = Math.PI/2; b.position.y = -.02; g.add(b); return g; }
// plato de antena parabólico abierto hacia +Y
function dish(R, depth, m = mats().dish){
  const pts = []; for (let i = 0; i <= 18; i++){ const r = R*i/18; pts.push(new THREE.Vector2(r + .001, depth*(r/R)**2)); }
  const g = new THREE.Group(); g.add(mesh(new THREE.LatheGeometry(pts, 48), m));
  const feed = cyl(R*.05, R*.04, depth*2.2, mats().alu, 12); feed.position.y = depth*1.1; g.add(feed);
  for (let k = 0; k < 3; k++){ const a = k*2.09, st = cyl(.015*R, .015*R, Math.hypot(R*.8, depth*1.6), mats().alu, 6); st.position.set(Math.cos(a)*R*.4, depth*1.3, Math.sin(a)*R*.4); st.lookAt(0, depth*2.2, 0); st.rotateX(Math.PI/2); g.add(st); }
  return g;
}
// barra entre dos puntos
function rod(a, b, r, m = mats().alu){ const d = b.clone().sub(a), o = cyl(r, r, d.length(), m, 8); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); return o; }
// generador nuclear (RTG) con aletas, a lo largo de Y
function rtg(len = 1.1, r = .2){ const g = new THREE.Group(), M = mats(); g.add(cyl(r, r, len, M.rtg, 16)); for (let k = 0; k < 6; k++){ const f = box(.02, len*.95, r*1.4, M.rtg); f.rotation.y = k*Math.PI/6; g.add(f); } return g; }

// ================= modelos =================
function jwst(){
  const M = mats(), g = new THREE.Group();
  // parasol: 5 capas en forma de cometa (21,2 × 14,2 m), la de abajo mira al Sol
  for (let i = 0; i < 5; i++){
    const s = 1 - i*.035, sh = new THREE.Shape(); sh.moveTo(-10.6*s, 0); sh.lineTo(-4.5*s, 7.1*s); sh.lineTo(4.5*s, 7.1*s); sh.lineTo(10.6*s, 0); sh.lineTo(4.5*s, -7.1*s); sh.lineTo(-4.5*s, -7.1*s); sh.closePath();
    const l = mesh(new THREE.ShapeGeometry(sh), i === 0 ? M.kaptonGold : M.kapton); l.rotation.x = -Math.PI/2; l.position.y = i*.26 + Math.sin(i)*.04; g.add(l);
  }
  // mástiles y plataformas del parasol
  for (const s of [-1, 1]){ g.add(rod(V(0, -.2, 0), V(s*10.4, .5, 0), .06)); g.add(rod(V(0, .6, s*6.9), V(0, -.4, 0), .06)); }
  // bus de la nave (lado del Sol) con panel solar y antena
  const bus = box(2.6, 1.2, 2.6, M.blackMLI); bus.position.y = -.9; g.add(bus);
  const sp = panel(5.9, 1.4); sp.position.set(0, -1.5, -2.2); sp.rotation.x = Math.PI; g.add(sp);
  const hga = dish(.3, .1); hga.position.set(1.0, -1.8, 1.2); hga.rotation.x = Math.PI; g.add(hga);
  const flap = box(.05, 1.6, 2.4, M.kapton); flap.position.set(-10.9, 1.2, 0); flap.rotation.z = .35; g.add(flap);
  // telescopio: torre, ISIM negro y espejo de 18 hexágonos dorados (6,5 m)
  const tel = new THREE.Group(); tel.position.set(0, 2.2, -.6); g.add(tel);
  tel.add(at(box(.6, 1.6, .6, M.alu), 0, -.6, .6));
  const isim = box(2.2, 2.6, 1.6, M.blackMLI); isim.position.set(0, 1.8, -1.0); tel.add(isim);
  const back = new THREE.Group(); back.position.set(0, 3.2, 0); back.rotation.x = -.18; tel.add(back);
  const hexR = .76, hexG = new THREE.CylinderGeometry(hexR, hexR, .09, 6); hexG.rotateX(Math.PI/2); hexG.rotateZ(Math.PI/6);
  const cells = [[0,1],[0,-1],[1,0],[-1,0],[1,-1],[-1,1],[0,2],[0,-2],[2,0],[-2,0],[2,-2],[-2,2],[1,1],[-1,-1],[2,-1],[-2,1],[1,-2],[-1,2]];
  const dx = hexR*Math.sqrt(3)*1.02;
  for (const [q, r] of cells){ const x = dx*(q + r/2), y = dx*Math.sqrt(3)/2*r, h = mesh(hexG, M.mirror); h.position.set(x, y, -(x*x + y*y)*.012); back.add(h); }
  back.add(at(box(6.6, 5.8, .35, M.black), 0, 0, -.35));
  // espejo secundario sobre su trípode (7,4 m adelante)
  const sec = new THREE.Group(); sec.position.set(0, 0, 7.2); back.add(sec);
  sec.add(mesh(Object.assign(new THREE.CylinderGeometry(.37, .37, .1, 6).rotateX(Math.PI/2)), M.mirror));
  for (const [x, y] of [[0, -2.9], [-2.6, 1.6], [2.6, 1.6]]) back.add(rod(V(x, y, .1), V(0, 0, 7.1), .05, M.dark));
  // piezas de la cara del Sol: el parasol queda abajo (−Y), el telescopio arriba
  return { g, view:[.55,.8,.45], size:11, att:'antisol', spinNote:'' };
}
function hubble(){
  const M = mats(), g = new THREE.Group(); // eje largo en +Z (apertura en +Z)
  const body = cyl(2.1, 2.1, 8.2, M.silver, 48); body.rotation.x = Math.PI/2; body.position.z = -1.6; g.add(body);
  const fwd = cyl(1.55, 1.55, 4.6, M.silver, 48); fwd.rotation.x = Math.PI/2; fwd.position.z = 4.8; g.add(fwd);
  const ring = cyl(2.12, 2.12, .5, M.white, 48); ring.rotation.x = Math.PI/2; ring.position.z = 2.4; g.add(ring);
  const aft = cyl(2.1, 2.1, .4, M.white, 48); aft.rotation.x = Math.PI/2; aft.position.z = -5.8; g.add(aft);
  // compuerta de la apertura, abierta
  const door = new THREE.Group(); door.position.set(0, 1.55, 7.1); g.add(door);
  const dd = cyl(1.6, 1.6, .12, M.silver, 40); dd.position.set(0, 0, 1.55); dd.rotation.x = Math.PI/2; door.add(dd); door.rotation.x = -1.65;
  // dos alas solares rígidas (SA3, 7,1 × 2,5 m)
  for (const s of [-1, 1]){ const mast = rod(V(s*2.1, 0, 0), V(s*2.8, 0, 0), .07); g.add(mast);
    const w = panel(2.45, 7.1, M.cells); w.rotation.z = s*Math.PI/2; w.rotation.y = Math.PI/2; w.position.set(s*4.1, 0, 0); g.add(w); }
  // antenas de alta ganancia en sus brazos
  for (const s of [-1, 1]){ g.add(rod(V(0, s*2.1, -1), V(0, s*4.2, -1), .05)); const a = dish(.65, .18); a.position.set(0, s*4.3, -1); a.rotation.x = s > 0 ? 0 : Math.PI; a.rotation.z = .5; g.add(a); }
  g.add(at(box(.5, .4, .3, M.white), 1.2, 1.85, -5.0));
  return { g, view:[1,.45,.75], size:7.5, att:'fija' };
}
function voyager(){ // el modelo detallado, el mismo de la página «Las naves Voyager»
  const N = crearVoyager(); N.az.rotation.y = .5; N.el.rotation.x = -.3;
  return { g: N.root, view:[1,.42,.62], size:4.4, att:'tierra' };
}
function pioneer(){
  const M = mats(), g = new THREE.Group();
  const ant = dish(1.37, .38); ant.position.y = .3; g.add(ant);
  const bus = cyl(.7, .7, .36, M.silver, 6); bus.position.y = -.05; g.add(bus);
  g.add(at(box(.6, .3, .5, M.silver), .55, -.05, .35));
  for (const s of [-1, 1]){ const a = s*2.4; g.add(rod(V(Math.cos(a)*.6, -.1, Math.sin(a)*.6), V(Math.cos(a)*3, -.2, Math.sin(a)*3), .03));
    for (let k = 0; k < 2; k++){ const r = rtg(.6, .17); r.rotation.z = Math.PI/2; r.rotation.y = -a; r.position.set(Math.cos(a)*(2.0 + k*.7), -.2, Math.sin(a)*(2.0 + k*.7)); g.add(r); } }
  g.add(rod(V(0, -.1, .6), V(0, -.25, 6.6), .015, M.dark)); g.add(at(box(.15, .15, .15, M.dark), 0, -.25, 6.6));
  const plaque = box(.23, .15, .01, M.gold); plaque.position.set(0, -.25, -.72); g.add(plaque);
  return { g, view:[.9,.4,.8], size:3.5, att:'tierra' };
}
function newHorizons(){
  const M = mats(), g = new THREE.Group();
  // bus triangular (como un piano de cola) con manta dorada
  const sh = new THREE.Shape(); sh.moveTo(-1.05, -.6); sh.lineTo(1.05, -.6); sh.lineTo(0, 1.2); sh.closePath();
  const bg = new THREE.ExtrudeGeometry(sh, { depth:.7, bevelEnabled:false }); bg.rotateX(-Math.PI/2); bg.translate(0, -.7, 0);
  const bus = mesh(bg, M.gold); g.add(bus);
  const ant = dish(1.05, .3); ant.position.set(0, 0, 0); g.add(ant);
  g.add(at(cyl(.3, .3, .1, M.white, 20), 0, .35, 0));
  // RTG en un costado
  const r = rtg(1.0, .22); r.rotation.x = Math.PI/2.5; r.position.set(0, -.45, 1.45); g.add(r); g.add(rod(V(0, -.4, .9), V(0, -.45, 1.1), .05));
  // instrumentos: LORRI, Ralph, Alice
  g.add(at(cyl(.11, .11, .55, M.black, 16), .75, -.3, -.2)); g.add(at(box(.3, .25, .3, M.blackMLI), -.7, -.3, -.3)); g.add(at(box(.2, .2, .25, M.silver), .4, -.3, .5));
  return { g, view:[.9,.3,.9], size:2.1, att:'tierra' };
}
function cassini(huygens){
  const M = mats(), g = new THREE.Group();
  const ant = dish(2.0, .55); ant.position.y = 2.0; g.add(ant);
  g.add(at(cyl(1.0, 1.0, .9, M.silver, 12), 0, 1.5, 0));          // bus electrónico (12 lados)
  g.add(at(cyl(1.0, 1.0, 2.6, M.gold, 24), 0, -.2, 0));            // módulo de propulsión
  g.add(at(cyl(.75, .9, .5, M.blackMLI, 24), 0, -1.7, 0));
  for (const s of [-1, 1]){ const n = cyl(.12, .35, .7, M.bell ?? M.alu, 16); n.position.set(s*.3, -2.25, 0); g.add(n); }
  for (let k = 0; k < 3; k++){ const a = k*2.09 + .6, r = rtg(1.1, .22); r.position.set(Math.cos(a)*1.25, -1.4, Math.sin(a)*1.25); r.rotation.z = Math.cos(a)*.15; g.add(r); }
  // plataformas de instrumentos y el brazo de 11 m del magnetómetro
  g.add(at(box(1.4, .7, .6, M.blackMLI), 0, 1.0, 1.25)); g.add(at(box(.9, .6, .5, M.silver), 0, .4, -1.2));
  g.add(rod(V(1.0, 1.4, 0), V(11.5, 1.4, 0), .02, M.dark)); g.add(at(box(.25, .25, .25, M.dark), 11.5, 1.4, 0));
  for (const s of [-1, 0, 1]) g.add(rod(V(-.9, .6, .2), V(-6, .2 + s*2.5, 4), .006, M.dark));
  if (huygens){ const h = new THREE.Group(); h.position.set(-1.15, .1, 0); h.rotation.z = Math.PI/2; g.add(h);
    h.add(mesh(new THREE.ConeGeometry(1.35, .45, 40), M.gold)); h.add(at(cyl(.6, .6, .3, M.silver, 30), 0, -.3, 0)); }
  return { g, view:[1,.25,.8], size:6, att:'tierra' };
}
function juno(){
  const M = mats(), g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  spin.add(at(cyl(1.75, 1.75, 1.4, M.blackMLI, 6), 0, 0, 0));
  spin.add(at(cyl(.8, .8, .9, M.gold, 24), 0, -1.1, 0));
  const ant = dish(1.25, .35); ant.position.y = .75; spin.add(ant);
  // tres alas solares de 8,9 × 2,65 m (normal hacia +Y, hacia el Sol y la Tierra)
  for (let k = 0; k < 3; k++){ const a = k*2.094, w = new THREE.Group(); w.rotation.y = -a; spin.add(w);
    for (let p = 0; p < 4; p++){ const pn = panel(2.15, 2.6); pn.position.set(2.1 + p*2.2, .2, 0); w.add(pn); }
    w.add(rod(V(1.6, .2, 0), V(10.9, .2, 0), .03));
    if (k === 0){ w.add(at(box(.9, .4, .9, M.silver), 11.4, .2, 0)); } }
  return { g, view:[.7,.75,.5], size:11, att:'tierra', spin:{ obj:spin, rpm:2 } };
}
function parker(){
  const M = mats(), g = new THREE.Group();
  // escudo térmico: disco de 2,3 m, cara blanca hacia el Sol (+Y)
  g.add(at(cyl(1.15, 1.15, .115, M.carbon, 8), 0, .6, 0)); g.add(at(cyl(1.15, 1.15, .01, M.tps, 8), 0, .66, 0));
  for (let k = 0; k < 6; k++){ const a = k*Math.PI/3; g.add(rod(V(Math.cos(a)*.95, .55, Math.sin(a)*.95), V(Math.cos(a)*.55, -.3, Math.sin(a)*.55), .03)); }
  g.add(at(cyl(.62, .62, 1.3, M.blackMLI, 8), 0, -.75, 0));
  // paneles solares pequeños enfriados con agua, recogidos a la sombra
  for (const s of [-1, 1]){ const w = panel(.65, 1.1); w.position.set(s*1.0, -.9, 0); w.rotation.z = -s*1.1; g.add(w); g.add(rod(V(s*.6, -.9, 0), V(s*.8, -.9, 0), .03)); }
  // antenas FIELDS que asoman del escudo
  for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + .4; g.add(rod(V(Math.cos(a)*.9, .45, Math.sin(a)*.9), V(Math.cos(a)*2.9, .45, Math.sin(a)*2.9), .008, M.dark)); }
  g.add(rod(V(0, -1.4, 0), V(0, -3.6, 0), .02, M.dark)); g.add(at(cyl(.18, .18, .1, M.white, 16), 0, -.7, .72));
  return { g, view:[1,.3,.85], size:3, att:'sol' };
}
function clipper(){
  const M = mats(), g = new THREE.Group();
  g.add(at(cyl(.85, .85, 3.0, M.blackMLI, 16), 0, 0, 0));
  g.add(at(box(2.0, 1.2, 2.0, M.gold), 0, 1.4, 0));
  const ant = dish(1.5, .4); ant.position.y = 2.1; g.add(ant);
  // alas solares de 30,5 m de punta a punta (5 paneles de 2 × 4 m cada una), cara activa hacia +Y
  for (const s of [-1, 1]){ for (let p = 0; p < 5; p++){ const pn = panel(2.95, 4.0); pn.position.set(s*(1.9 + p*2.75), .3, 0); g.add(pn); }
    g.add(rod(V(s*.85, .3, 0), V(s*15.2, .3, 0), .04)); }
  // brazo del magnetómetro (8,5 m) y antenas del radar REASON
  g.add(rod(V(0, -.9, .85), V(0, -1.2, 9.3), .02, M.dark));
  for (const s of [-1, 1]) for (const z of [-1.2, 1.2]) g.add(rod(V(s*5.5, .05, z), V(s*13, .05, z), .02, M.alu));
  return { g, view:[.45,.85,.7], size:15.5, att:'sol' };
}
function gps(){
  const M = mats(), g = new THREE.Group();
  g.add(box(2.0, 2.0, 1.8, M.gold));
  // antenas de navegación en la cara que mira a la Tierra (−Y)
  const arr = new THREE.Group(); arr.position.y = -1.05; g.add(arr);
  arr.add(box(1.6, .08, 1.4, M.white));
  for (let i = 0; i < 12; i++){ const a = i/12*Math.PI*2, r = i < 4 ? .25 : .6; arr.add(at(cyl(.05, .05, .35, M.white, 10), Math.cos(a)*r, -.2, Math.sin(a)*r)); }
  // dos alas solares
  for (const s of [-1, 1]){ g.add(rod(V(0, 0, s*.9), V(0, 0, s*1.6), .05)); for (let p = 0; p < 2; p++){ const pn = panel(2.4, 2.4, M.cellsUS); pn.rotation.x = Math.PI/2; pn.position.set(0, 0, s*(2.9 + p*2.5)); g.add(pn); } }
  return { g, view:[1,-.35,.8], size:6.5, att:'nadir' };
}
function goes(){
  const M = mats(), g = new THREE.Group();
  g.add(box(2.2, 2.0, 2.6, M.blackMLI)); g.add(at(box(2.25, .5, 2.65, M.gold), 0, .6, 0));
  // instrumento ABI mirando a la Tierra (−Y), y otros en la cara del Sol
  g.add(at(box(1.0, .9, 1.1, M.silver), .4, -1.4, .3)); g.add(at(cyl(.22, .22, .4, M.black, 16), .4, -1.95, .3));
  g.add(at(box(.6, .5, .6, M.white), -.6, -1.25, -.6));
  // gran panel solar en un brazo con yugo (5 paneles)
  g.add(rod(V(0, 0, -1.3), V(0, 0, -3.0), .07));
  for (let p = 0; p < 5; p++){ const pn = panel(4.0, 1.7, M.cellsUS); pn.rotation.x = Math.PI/2; pn.position.set(0, 0, -3.95 - p*1.8); g.add(pn); }
  // brazo del magnetómetro (8,5 m)
  g.add(rod(V(1.1, .6, .5), V(9.4, .8, .5), .02, M.dark));
  g.add(at(dish(.4, .1), -1.1, 0, 1.0));
  return { g, view:[1,-.25,.9], size:8, att:'nadir' };
}
function tiangong(){
  const M = mats(), g = new THREE.Group(), W = std({ color:0xecebe6, roughness:.6 });
  const mod = (len, r, x, y, z, rot) => { const o = cyl(r, r, len, W, 32); o.position.set(x, y, z); if (rot) o.rotation.z = Math.PI/2; return o; };
  // Tianhe a lo largo de X, con el nodo esférico adelante
  g.add(mod(9.5, 2.1, -4.5, 0, 0, true)); g.add(mod(4.5, 1.4, 2.0, 0, 0, true)); g.add(at(mesh(new THREE.SphereGeometry(1.4, 32, 20), W), 5.2, 0, 0));
  // Wentian y Mengtian a los lados del nodo, formando la T
  for (const s of [-1, 1]){ const lab = cyl(2.1, 2.1, 17.9, W, 32); lab.rotation.x = Math.PI/2; lab.position.set(5.2, 0, s*(1.4 + 8.95)); g.add(lab);
    for (let k = 0; k < 3; k++){ const b = cyl(2.13, 2.13, .3, M.silver, 32); b.rotation.x = Math.PI/2; b.position.set(5.2, 0, s*(4 + k*5)); g.add(b); }
    // alas grandes al final de cada laboratorio (≈ 55 m de punta a punta)
    for (const w of [-1, 1]){ const pn = new THREE.Group(); pn.position.set(5.2, w*14.2, s*17.5); g.add(pn);
      const p = panel(27, 4.2, M.cellsUS); p.rotation.z = -Math.PI/2; pn.add(p); g.add(rod(V(5.2, w*2, s*17.5), V(5.2, w*27.6, s*17.5), .08)); } }
  // alas de Tianhe
  for (const s of [-1, 1]){ const p = panel(12, 3.4, M.cellsRU); p.rotation.z = -Math.PI/2; p.position.set(-6, s*8.6, 0); g.add(p); g.add(rod(V(-6, s*2.1, 0), V(-6, s*14.6, 0), .06)); }
  // naves: Shenzhou abajo y Tianzhou atrás
  const sz = new THREE.Group(); sz.add(at(mesh(new THREE.SphereGeometry(1.1, 24, 16), M.silver), 0, -1.5, 0)); sz.add(at(cyl(1.25, 1.0, 2.2, M.silver, 24), 0, -3.6, 0)); sz.add(at(cyl(1.4, 1.4, 2.8, M.white, 24), 0, -6.0, 0));
  for (const s of [-1, 1]){ const p = panel(6, 1.6, M.cellsRU); p.rotation.x = Math.PI/2; p.position.set(0, -6.0, s*4.5); sz.add(p); }
  sz.position.set(5.2, -.2, 0); g.add(sz);
  const tz = cyl(1.65, 1.65, 10.6, W, 24); tz.rotation.z = Math.PI/2; tz.position.set(-14.6, 0, 0); g.add(tz);
  return { g, view:[.7,.55,1], size:24, att:'nadir' };
}
async function iss(){
  const { buildStation } = await import('../simulaciones/estaciones/iss/modelo.js');
  const st = buildStation(); st.setDate(Date.now());
  st.root.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
  return { g:st.root, view:[.8,.4,1], size:44, att:'nadir', track:(sunLocal) => st.track(sunLocal) };
}

// Starman (2018): un auto deportivo con un maniquí, unido a la segunda etapa del Falcon Heavy. El auto es genérico, inventado para
// este simulador (un descapotable clásico); medidas ≈ 4 × 1,7 m. x = adelante, y = arriba, z = derecha del auto.
async function starman(){
  const { segunda } = await import('../simulaciones/comun/falcon9.js');
  const M = mats(), g = new THREE.Group(), giro = new THREE.Group(), car = new THREE.Group(); g.add(giro); giro.add(car);
  const rojo = new THREE.MeshPhysicalMaterial({ color:0x820b17, roughness:.34, metalness:.25, clearcoat:1, clearcoatRoughness:.12 }), rin = std({ color:0xd4d7da, roughness:.25, metalness:.9 }), goma = std({ color:0x17181a, roughness:.85 }), cuero = std({ color:0x2a211c, roughness:.8 }), crema = std({ color:0xd9c9a8, roughness:.75 }), cromo = std({ color:0xe8eaec, roughness:.12, metalness:1 }),
    vidrio = new THREE.MeshPhysicalMaterial({ color:0xbfd6e2, roughness:.05, metalness:.1, transparent:true, opacity:.22, side:THREE.DoubleSide }), traje = std({ color:0xf2f2ef, roughness:.6 }), gris = std({ color:0x43474d, roughness:.6 }), visor = std({ color:0x0c0e12, roughness:.08, metalness:.7 }), luz = std({ color:0xf6f1dc, roughness:.15, emissive:0x3a3524 }), roja = std({ color:0xd01818, roughness:.25, emissive:0x300404 });
  // perfil de lado: capó largo, cola corta y redonda, con los pasos de rueda
  const perfil = (alto) => { const s = new THREE.Shape(); s.moveTo(-1.86, .3); s.quadraticCurveTo(-2.06, .42, -1.98, .66); s.quadraticCurveTo(-1.86, .84, -1.4, .86); s.quadraticCurveTo(-1.02, .87, -.92, .82); s.lineTo(-.84, alto); s.lineTo(.36, alto); s.lineTo(.46, .84); s.quadraticCurveTo(1.3, .82, 1.78, .66); s.quadraticCurveTo(2.04, .54, 1.98, .36); s.lineTo(1.86, .24);
    s.lineTo(1.6, .22); s.absarc(1.22, .3, .4, -.2, Math.PI + .2, false); s.lineTo(.8, .18); s.lineTo(-.82, .18); s.lineTo(-.83, .22); s.absarc(-1.22, .3, .4, -.2, Math.PI + .2, false); s.lineTo(-1.6, .22); s.lineTo(-1.86, .3); return s; };
  const cuerpo = (alto, w, z, b = .09) => { const q = mesh(new THREE.ExtrudeGeometry(perfil(alto), { depth:w - 2*b, bevelEnabled:true, bevelSize:b*.8, bevelThickness:b, bevelSegments:5, curveSegments:18 }), rojo); q.position.z = z - w/2 + b; car.add(q); return q; };
  cuerpo(.34, 1.36, 0); cuerpo(.74, .2, -.74); cuerpo(.74, .2, .74);
  const cab = (o, x, y, z, rz = 0) => { at(o, x, y, z); o.rotation.z = rz; car.add(o); return o; };
  cab(box(1.24, .06, 1.3, cuero), -.24, .4, 0); cab(box(.16, .34, 1.32, cuero), .42, .66, 0, .2); cab(box(1.1, .14, .16, cuero), -.2, .46, 0);
  for (const z of [-.35, .35]){ cab(box(.5, .14, .46, crema), -.36, .48, z, .08); const r = mesh(new THREE.CapsuleGeometry(.17, .34, 6, 14), crema); r.scale.z = 1.28; cab(r, -.68, .78, z, .22); const j = mesh(new THREE.SphereGeometry(.24, 20, 12), rojo); j.scale.set(1.5, .55, .85); cab(j, -1.12, .86, z); }
  // parabrisas, faros, defensas, ruedas y volante (a la izquierda)
  { const v = new THREE.CylinderGeometry(1.5, 1.62, .36, 24, 1, true, Math.PI/2 - .5, 1); const p = new THREE.Mesh(v, vidrio); at(p, -1.0, 1.0, 0); p.rotation.z = .1; car.add(p); const m = mesh(new THREE.TorusGeometry(1.5, .018, 8, 30, 1), cromo); m.rotation.set(Math.PI/2, 0, .5); const h = new THREE.Group(); h.add(m); at(h, -1.02, 1.18, 0); car.add(h); }
  for (const z of [-.58, .58]){ const f = mesh(new THREE.SphereGeometry(.13, 20, 14), luz); f.scale.x = .55; cab(f, 1.86, .6, z); const a = mesh(new THREE.TorusGeometry(.135, .02, 8, 24), cromo); a.rotation.y = Math.PI/2; at(a, 1.87, .6, z); car.add(a); const t = mesh(new THREE.SphereGeometry(.075, 16, 10), roja); t.scale.x = .5; cab(t, -2.0, .66, z); }
  for (const [x, w] of [[2.04, 1.3], [-2.06, 1.3]]){ const d = mesh(new THREE.CapsuleGeometry(.045, w, 6, 12), cromo); d.rotation.x = Math.PI/2; at(d, x, .38, 0); car.add(d); }
  for (const x of [-1.22, 1.22]) for (const s of [-1, 1]){ const w = new THREE.Group(); const n = mesh(new THREE.TorusGeometry(.235, .085, 14, 32), goma); w.add(n); const d = mesh(new THREE.CylinderGeometry(.2, .2, .1, 28), rin); d.rotation.x = Math.PI/2; w.add(d); const c = mesh(new THREE.SphereGeometry(.07, 14, 8), cromo); c.position.z = s*.06; w.add(c); for (let i = 0; i < 8; i++){ const h = mesh(new THREE.CylinderGeometry(.022, .022, .12, 8), M.black); h.rotation.x = Math.PI/2; const a = i*Math.PI/4; h.position.set(Math.cos(a)*.14, Math.sin(a)*.14, 0); w.add(h); } at(w, x, .3, s*.74); car.add(w); }
  { const v = mesh(new THREE.TorusGeometry(.17, .018, 10, 28), M.black); v.rotation.y = Math.PI/2; const h = new THREE.Group(); h.add(v); h.rotation.z = .35; at(h, .16, .78, -.35); car.add(h); }
  { const [c, x] = canvas(256, 96); x.fillStyle = '#0b1020'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#ffd27a'; x.font = '700 34px sans-serif'; x.textAlign = 'center'; x.fillText('NO TE', 128, 42); x.fillText('ASUSTES', 128, 80); const p = new THREE.Mesh(new THREE.PlaneGeometry(.34, .13), new THREE.MeshBasicMaterial({ map:tex(c) })); p.rotation.y = -Math.PI/2; at(p, .325, .75, .02); car.add(p); }
  // Starman: traje blanco y gris, mano derecha en el volante, brazo izquierdo sobre la puerta
  { const o = new THREE.Group(); at(o, -.44, .56, -.35); car.add(o); const hueso = (a, b, r, m) => { const A = V(...a), B = V(...b), q = mesh(new THREE.CapsuleGeometry(r, A.distanceTo(B), 6, 14), m); q.position.copy(A).add(B).multiplyScalar(.5); q.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); o.add(q); };
    hueso([-.02, .08, 0], [-.12, .4, 0], .155, traje); hueso([-.14, .47, -.15], [-.14, .47, .15], .085, traje); hueso([-.14, .47, .17], [.16, .24, .2], .06, traje); hueso([.16, .24, .2], [.5, .3, .1], .052, traje); hueso([.5, .3, .1], [.56, .33, .08], .055, gris); hueso([-.14, .47, -.17], [-.02, .28, -.38], .06, traje); hueso([-.02, .28, -.38], [.28, .27, -.4], .052, traje); hueso([.28, .27, -.4], [.36, .25, -.4], .055, gris);
    for (const z of [-.1, .1]) hueso([.04, .02, z], [.5, .06, z], .085, traje); for (const z of [-.07, .07]) hueso([.02, .14, z], [-.05, .4, z], .02, gris); hueso([-.13, .53, 0], [-.13, .56, 0], .1, gris);
    const c = mesh(new THREE.SphereGeometry(.165, 28, 20), traje); c.scale.set(1.05, 1.12, .95); at(c, -.12, .72, 0); o.add(c); const v = mesh(new THREE.SphereGeometry(.152, 28, 16, 0, Math.PI*2, .62, 1.3), visor); v.scale.set(1.12, 1.02, .98); at(v, -.095, .72, 0); o.add(v); }
  // soporte y segunda etapa; el auto va inclinado, con la trompa hacia arriba
  car.rotation.z = .62; at(car, .35, 1.55, 0);
  const et = segunda(); et.position.y = -14.2; et.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); giro.add(et);
  const cono = cyl(1.75, .5, 1.3, M.alu, 40); cono.position.y = .2; giro.add(cono); for (const s of [-.36, .36]) for (const [a, b] of [[[.4, .8], [.82, 2.14]], [[-.36, .8], [-.33, 1.34]], [[-.3, .8], [.76, 2.1]]]){ const A = V(a[0], a[1], s), B = V(b[0], b[1], s), q = cyl(.045, .045, A.distanceTo(B), M.alu, 10); q.position.copy(A).add(B).multiplyScalar(.5); q.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); giro.add(q); }
  const eje = new THREE.Group(); g.remove(giro); eje.add(giro); giro.rotation.z = -.38; g.add(eje);   // da vueltas sobre sí mismo cada 4,76 minutos (medido en 2018); el eje exacto no se conoce
  return { g, view:[.62, .5, -1], size:4.6, att:'fija', spin:{ obj:eje, rpm:.21 } };
}

const BUILD = { starman, jwst, hubble, voyager1:voyager, voyager2:voyager, pioneer10:pioneer, pioneer11:pioneer, newhorizons:newHorizons,
  cassini:() => cassini(false), juno, parker, clipper, gps, goes19:goes, tiangong, iss };
export const HAS_MODEL = new Set(Object.keys(BUILD));
// opts.huygens: Cassini todavía lleva la sonda Huygens
export async function buildCraftModel(id, opts = {}){
  const f = id === 'cassini' ? () => cassini(!!opts.huygens) : BUILD[id]; if (!f) return null;
  const m = await f(); m.g.name = 'modelo-' + id;
  const holder = new THREE.Group(); holder.add(m.g); m.holder = holder;
  return m;
}
// Fondo de reflejos para el metal: negro con un Sol brillante y una Tierra azulada
export function spaceEnv(renderer){
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side:THREE.BackSide,
    vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'varying vec3 p; void main(){ vec3 n = normalize(p); float y = n.y; vec3 c = vec3(.012) + vec3(.08,.12,.2)*smoothstep(.2,-.9,y) + vec3(4.,3.7,3.2)*pow(max(dot(n, normalize(vec3(.6,.5,.4))),0.), 400.); gl_FragColor = vec4(c,1.); }' })));
  const t = pm.fromScene(s, .02).texture; pm.dispose(); return t;
}
