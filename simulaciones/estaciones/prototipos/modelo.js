// Modelos 3D de los prototipos (procedurales, a escala real en metros) y el interior de Genesis I y II.
import * as THREE from 'three';
import { rng, canvas, tex, grain, normalFrom, betaCloth, solar, orubox } from '../iss/tex.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
// cilindro a lo largo de +x (r1 atrás, r2 adelante)
const cylX = (r1, r2, len, m, seg = 48, open = false) => { const g = new THREE.CylinderGeometry(r2, r1, len, seg, 1, open); g.rotateZ(-Math.PI/2); return mesh(g, m); };
const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const ease = (k) => k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2;
const seg01 = (k, a, b) => Math.max(0, Math.min(1, (k - a)/(b - a)));

let MT = null;
function mats(){
  if (MT) return MT;
  const cl = betaCloth(31, '#eceae4'), cl2 = betaCloth(44, '#f2f1ec');
  MT = {
    cloth: std({ map:cl.map, normalMap:cl.bump, normalScale:new THREE.Vector2(.5,.5), roughness:.85 }), cloth2: std({ map:cl2.map, normalMap:cl2.bump, normalScale:new THREE.Vector2(.7,.7), roughness:.88 }),
    white: std({ color:0xf0f0ec, roughness:.55 }), alu: std({ color:0xc6cbd0, roughness:.35, metalness:.85 }), dark: std({ color:0x25282c, roughness:.5, metalness:.45 }),
    black: std({ color:0x121317, roughness:.6, metalness:.2 }), gold: std({ color:0xd6a24a, roughness:.3, metalness:.95 }), bell: std({ color:0x3a3634, roughness:.35, metalness:.9, side:THREE.DoubleSide }),
    cells: std({ map:solar('rosa'), roughness:.28, metalness:.5 }), back: std({ color:0xcfcabd, roughness:.6 }), oru: std({ map:orubox(9), roughness:.5, metalness:.4 }),
    ablat: std({ color:0x5b4636, roughness:.95 }), glass: std({ color:0x0b1118, roughness:.05, metalness:.9 }), red: std({ color:0xb8242c, roughness:.6 }), blue: std({ color:0x2a5aa0, roughness:.6 }), yellow: std({ color:0xf0b429, roughness:.6 }),
    suit: std({ color:0xf4f3ee, roughness:.75 }), visor: std({ color:0xd4a64a, roughness:.08, metalness:1 }),
  };
  return MT;
}
// figura de 1,75 m para comparar tamaños
export function persona(){
  const M = mats(), g = new THREE.Group();
  g.add(at(mesh(new THREE.CapsuleGeometry(.2, .42, 6, 16), M.suit), 0, 1.12, 0)); g.add(at(mesh(new THREE.SphereGeometry(.155, 24, 18), M.suit), 0, 1.6, 0));
  const vis = mesh(new THREE.SphereGeometry(.145, 24, 16, -.9, 1.8, .9, 1.1), M.visor); vis.rotation.y = Math.PI/2; vis.position.set(0, 1.6, .025); g.add(vis);
  g.add(at(box(.38, .55, .2, M.suit), 0, 1.18, -.25));
  for (const s of [-1, 1]){ const a = mesh(new THREE.CapsuleGeometry(.06, .5, 4, 10), M.suit); a.position.set(s*.3, 1.05, 0); a.rotation.z = s*.22; g.add(a); g.add(at(mesh(new THREE.CapsuleGeometry(.085, .62, 4, 10), M.suit), s*.11, .42, 0)); g.add(at(box(.07, .3, .02, M.blue), s*.12, 1.15, .2)); }
  return g;
}

// ============ 1 · maqueta del MOL (OPS 0855) ============
function hullTex(){
  const [c, g] = canvas(2048, 1024); g.fillStyle = '#eceae3'; g.fillRect(0, 0, 2048, 1024);   // u: alrededor · v: a lo largo
  g.fillStyle = '#17181b'; for (let i = 0; i < 8; i++){ if (i % 2) g.fillRect(i*256, 60, 256, 150); else g.fillRect(i*256, 814, 256, 150); }
  g.strokeStyle = 'rgba(90,90,85,.55)'; g.lineWidth = 3; for (const y of [240, 420, 600, 790]){ g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
  g.fillStyle = 'rgba(70,70,70,.5)'; for (const y of [240, 420, 600, 790]) for (let x = 0; x < 2048; x += 22) g.fillRect(x, y - 9, 4, 4);
  g.fillStyle = '#1d3f7a'; g.font = '700 74px Arial, sans-serif'; for (const x of [150, 1174]){ g.save(); g.translate(x, 780); g.rotate(-Math.PI/2); g.fillText('U.S. AIR FORCE', 0, 0); g.restore(); }
  grain(g, 2048, 1024, 10, 5); return tex(c);
}
function satelite(tipo){ // satélites pequeños: cilindros con celdas solares
  const M = mats(), g = new THREE.Group(), r = tipo === 'ov1' ? .345 : .22, l = tipo === 'ov1' ? .7 : .85;
  g.add(cylX(r, r, l, M.cells, 24)); for (const s of [-1, 1]){ const h = mesh(new THREE.SphereGeometry(r, 24, 10, 0, Math.PI*2, 0, Math.PI/2), tipo === 'ov1' ? M.cells : M.alu); h.rotation.z = -s*Math.PI/2; h.scale.y = .7; h.position.x = s*l/2; g.add(h); }
  for (const s of [-1, 1]){ const a = mesh(new THREE.CylinderGeometry(.008, .008, .9, 6), M.alu); a.position.set(0, s*(r + .45), 0); g.add(a); } return g;
}
export function gemini(){ // cápsula Gemini B: +x hacia la nariz, el escudo mira a −x
  const M = mats(), g = new THREE.Group(), prof = [[0, 1.14], [.18, 1.15], [2.1, .5], [2.3, .48], [3.3, .47], [3.35, .3]];
  const lg = new THREE.LatheGeometry(prof.map(([x, r]) => new THREE.Vector2(r, x)), 48); lg.rotateZ(-Math.PI/2); const body = mesh(lg, std({ color:0x33353a, roughness:.55, metalness:.5, side:THREE.DoubleSide })); g.add(body);
  for (let i = 0; i < 24; i++){ const a = i*Math.PI/12, r = box(1.95, .012, .03, M.dark); r.position.set(1.14, Math.cos(a)*.84, Math.sin(a)*.84); r.rotation.set(-a, 0, 0); r.rotateZ(-.325); g.add(r); }
  // escudo de calor con la escotilla redonda
  const sh = mesh(new THREE.SphereGeometry(2.6, 48, 12, 0, Math.PI*2, 0, .453), M.ablat); sh.rotation.z = Math.PI/2; sh.position.x = 2.34; g.add(sh);
  const dir = V(-Math.sqrt(1 - .01), 0, .1), ce = V(2.34, 0, 0), rm = std({ color:0xc9b79c, roughness:.8 });
  const ring = mesh(new THREE.TorusGeometry(.33, .016, 8, 56), rm), door = mesh(new THREE.SphereGeometry(2.6, 32, 6, 0, Math.PI*2, 0, .122), std({ color:0x7a5f49, roughness:.95 }));
  ring.quaternion.setFromUnitVectors(V(0, 0, 1), dir); ring.position.copy(ce).addScaledVector(dir, 2.6*Math.cos(.127) + .006); g.add(ring);
  door.quaternion.setFromUnitVectors(V(0, 1, 0), dir); door.position.copy(ce).addScaledVector(dir, .008); g.add(door);
  for (const s of [-1, 1]){ const w = mesh(new THREE.CircleGeometry(.16, 20), M.glass); w.position.set(1.35, .72, s*.3); w.lookAt(3, 4.5, s*1.6); g.add(w); }
  return g;
}
export function mol(){
  const M = mats(), g = new THREE.Group(), hull = std({ map:hullTex(), roughness:.6 }), L = 10;
  const tank = cylX(1.525, 1.525, L, hull, 64, true); tank.position.x = 1.5; g.add(tank);
  const aft = cylX(1.5, 1.525, .05, M.alu); aft.position.x = 1.5 - L/2; g.add(aft);
  // adaptador delantero, donde iban la Gemini y los tres satélites
  const dome = mesh(new THREE.SphereGeometry(1.5, 48, 16, 0, Math.PI*2, 0, Math.PI/2), M.alu); dome.rotation.z = -Math.PI/2; dome.scale.y = .35; dome.position.x = 6.5; g.add(dome);
  const ad = cylX(1.525, 1.2, 1.2, M.white, 48, true); ad.material = std({ color:0xe6e5df, roughness:.6, side:THREE.DoubleSide }); ad.position.x = 7.1; g.add(ad);
  const rg = mesh(new THREE.TorusGeometry(1.2, .05, 10, 60), M.alu); rg.rotation.y = Math.PI/2; rg.position.x = 7.7; g.add(rg);
  // etapa Transtage
  const tr = cylX(1.525, 1.525, 3.2, M.white, 64); tr.position.x = -5.15; g.add(tr); const tb = cylX(1.535, 1.535, .5, M.dark, 64); tb.position.x = -3.9; g.add(tb);
  const thr = cylX(1.45, 1.45, .25, M.gold, 48); thr.position.x = -6.85; g.add(thr);
  for (const s of [-1, 1]){ const n = cylX(.62, .16, 1.5, M.bell, 28, true); n.position.set(-7.6, 0, s*.68); g.add(n); }
  for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + .4, p = box(.4, .22, .3, M.alu); p.position.set(-5.9, Math.cos(a)*1.62, Math.sin(a)*1.62); p.rotation.x = -a; g.add(p); }
  // cajas de los experimentos Manifold y antenas
  for (let i = 0; i < 5; i++){ const a = .5 + i*1.2, b = box(.9, .16, .5, i % 2 ? M.oru : M.gold); b.position.set(3.6 - i*1.1, Math.cos(a)*1.6, Math.sin(a)*1.6); b.rotation.x = -a; g.add(b); }
  const bea = []; for (const s of [-1, 1]){ const an = mesh(new THREE.CylinderGeometry(.015, .015, 2.6, 6), M.alu); an.position.set(5.6, s*2.7, 0); g.add(an); bea.push(an); }
  const sats = [['ov4', V(7.35, .55, .45)], ['ov4', V(7.35, .55, -.45)], ['ov1', V(7.35, -.55, 0)]].map(([t, p]) => { const s = satelite(t); s.position.copy(p); s.userData.p0 = p.clone(); g.add(s); return s; });
  let rel = 1; // 0: en su sitio · 1: ya soltados
  const setRel = (k) => { rel = k; sats.forEach((s, i) => { const e = seg01(k, .08 + i*.25, 1); s.visible = k < 1; s.position.copy(s.userData.p0).add(V(e*[7.5, 5, 6.2][i], e*[3.4, .4, -2.6][i], e*[1.6, -2.4, 2.4][i])); s.rotation.x = e*14; s.rotation.z = e*[.6, -.8, .4][i]; }); };
  setRel(1);
  return { root:g, setRel, tick(){}, ini:V(.55, .32, .78), spots:[
    { p:V(2.6, 1.55, .3), t:'El tanque de un misil', x:'El «laboratorio» era el tanque de combustible de un misil Titan, vacío y pintado. Tenía el mismo ancho que tendría el MOL, 3 metros, para comprobar que el cohete podía con una carga tan larga.' },
    { p:V(7.6, .9, .9), t:'Aquí iba la cápsula Gemini', x:'En el MOL de verdad, los dos pilotos despegarían sentados en la Gemini y después pasarían al laboratorio por una puerta redonda abierta en el escudo de calor. En este vuelo la cápsula se soltó antes de llegar a la órbita.' },
    { p:V(1.4, .7, 1.65), t:'Experimentos «Manifold»', x:'Diez experimentos automáticos: detectores de micrometeoritos, cultivo de células, una pila de hidrógeno, cómo se mueven los líquidos sin peso y un transmisor para estudiar cómo viajan las señales de radio.' },
    { p:V(4.4, -1.3, .9), t:'Pintada para verla desde la Tierra', x:'La pintaron con zonas claras y oscuras para seguirla con telescopios y practicar cómo se ve una nave en órbita desde el suelo.' },
    { p:V(-7.4, .3, 1.0), t:'Transtage, el motor', x:'La última etapa del Titan IIIC tenía dos motores que se podían apagar y volver a encender. Fue la que dejó a la maqueta en su órbita casi redonda.' },
  ] };
}

// ============ 2 · Genesis I y II ============
function logoTex(n){
  const [c, g] = canvas(1024, 512); g.clearRect(0, 0, 1024, 512); g.fillStyle = '#1b2f57'; g.font = '700 120px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(n === 1 ? 'GENESIS I' : 'GENESIS II', 512, 200);
  // bandera de Estados Unidos
  const x0 = 372, y0 = 270, w = 280, h = 150; for (let i = 0; i < 13; i++){ g.fillStyle = i % 2 ? '#fff' : '#b22234'; g.fillRect(x0, y0 + i*h/13, w, h/13 + .5); } g.fillStyle = '#3c3b6e'; g.fillRect(x0, y0, w*.4, h*7/13);
  g.fillStyle = '#fff'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) g.fillRect(x0 + 8 + i*18, y0 + 8 + j*15, 4, 4); const t = tex(c); return t;
}
export function genesis(n){
  const M = mats(), g = new THREE.Group(), NX = 60, NA = 128;
  // casco de tela: superficie que cambia de doblada (k=0) a inflada (k=1)
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((NX + 1)*(NA + 1)*3), uv = new Float32Array((NX + 1)*(NA + 1)*2), idx = [];
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++){ const q = i*(NA + 1) + j; uv[q*2] = j/NA*3; uv[q*2+1] = i/NX*1.6; if (i < NX && j < NA) idx.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const cl = M.cloth2.clone(); cl.side = THREE.DoubleSide; const hull = mesh(geo, cl); hull.frustumCulled = false; g.add(hull);
  const LH = 1.72, r0 = .56;
  const shape = (k) => { const R = .8 + (1.27 - .8)*k;
    for (let i = 0; i <= NX; i++){ const s = i/NX*2 - 1, x = s*LH, dome = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 5 - k*1.5)), .5), r = r0 + (R - r0)*dome;
      for (let j = 0; j <= NA; j++){ const a = j/NA*Math.PI*2, fold = (1 - k)*.16*Math.pow(Math.abs(Math.sin(a*8)), .6)*dome, bulge = k*.018*Math.sin(a*24)*dome*Math.abs(Math.cos(s*9)); const rr = r*(1 - fold) + bulge, q = (i*(NA + 1) + j)*3;
        pos[q] = x; pos[q+1] = Math.cos(a)*rr; pos[q+2] = Math.sin(a)*rr; } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  // correas que sujetan la tela
  const straps = []; for (let i = -2; i <= 2; i++){ const t = mesh(new THREE.TorusGeometry(1, .012, 6, 90), M.back); t.rotation.y = Math.PI/2; t.position.x = i*.55; g.add(t); straps.push(t); }
  // estructuras metálicas de los extremos
  for (const s of [-1, 1]){ const e = cylX(.6, .6, .5, M.alu, 40); e.position.x = s*1.94; g.add(e); const cap = cylX(s > 0 ? .6 : .42, s > 0 ? .42 : .6, .14, M.dark, 40); cap.position.x = s*2.2; g.add(cap);
    const hat = mesh(new THREE.TorusGeometry(.3, .03, 8, 36), M.alu); hat.rotation.y = Math.PI/2; hat.position.x = s*2.27; g.add(hat);
    for (let i = 0; i < 6; i++){ const a = i*Math.PI/3 + .3, b = box(.26, .16, .2, i % 2 ? M.oru : M.gold); b.position.set(s*1.95, Math.cos(a)*.66, Math.sin(a)*.66); b.rotation.x = -a; g.add(b); } }
  // ocho alas: cuatro en cada extremo
  const wings = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, h = new THREE.Group(), sp = new THREE.Group(); sp.rotation.x = -a; g.add(sp); h.position.set(s*2.05, .62, 0); sp.add(h);
    const fr = box(.035, 1.12, .66, M.back); fr.position.y = .62; h.add(fr); for (const q of [-1, 1]){ const f = mesh(new THREE.PlaneGeometry(.62, 1.06), M.cells); f.rotation.y = q*Math.PI/2; f.position.set(q*.02, .62, 0); h.add(f); }
    h.userData.s = s; wings.push(h); }
  // rótulo sobre el casco, a los dos lados
  const dm = new THREE.MeshStandardMaterial({ map:logoTex(n), transparent:true, roughness:.85, polygonOffset:true, polygonOffsetFactor:-2 }), decals = [];
  for (const s of [0, Math.PI]){ const N = 30, P = [], U = [], I = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++){ P.push(0, 0, 0); U.push(i/N, j/N); if (i < N && j < N){ const q = i*(N + 1) + j; I.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); G.setIndex(I);
    const d = new THREE.Mesh(G, dm), w = new THREE.Group(); d.frustumCulled = false; w.rotation.y = s; w.add(d); g.add(w); decals.push({ d, N }); }
  const setDecal = (k) => { const R = .8 + .47*k + .03; for (const o of decals){ const p = o.d.geometry.attributes.position, N = o.N; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++){ const a = Math.PI/2 - (j/N - .5)*.72; p.setXYZ(i*(N + 1) + j, (i/N - .5)*1.9, Math.cos(a)*R, Math.sin(a)*R); } p.needsUpdate = true; o.d.geometry.computeVertexNormals(); o.d.visible = k > .6; dm.opacity = seg01(k, .6, 1); } };
  const set = (k) => { const a = ease(seg01(k, 0, .72)), b = ease(seg01(k, .72, 1)); shape(a); setDecal(a);
    straps.forEach((t, i) => { const s = (i - 2)*.55/LH, r = r0 + (.8 + .47*a - r0)*Math.pow(1 - Math.pow(Math.abs(s), 5 - a*1.5), .5) + .012; t.scale.set(r, r, 1); });
    // plegadas, las alas se apoyan en la tela y ella las va empujando hacia afuera al inflarse
    let el = 0; const Rk = .8 + .47*a; for (let i = 0; i <= 24; i++){ const x = .85 + i/24*.87, d = Math.sqrt(Math.max(0, 1 - Math.pow(x/LH, 5 - a*1.5))); el = Math.max(el, Math.atan2(r0 + (Rk - r0)*d + .1 - .62, 2.05 - x)); }
    for (const w of wings) w.rotation.z = w.userData.s*(1 - b)*(Math.PI/2 - el); };
  set(1);
  return { root:g, set, tick(t){ g.rotation.x = t*.02; }, ini:V(.45, .3, .85), spots:[
    { p:V(.2, 1.3, .35), t:'Paredes de tela', x:'La pared tiene muchas capas: una bolsa que guarda el aire, una malla de fibras tan resistentes como las de un chaleco antibalas y capas de espuma que frenan los micrometeoritos. Inflada queda dura, como la llanta de un camión.' },
    { p:V(-2.05, .95, .95), t:'Ocho alas solares', x:'Cuatro en cada extremo. En el despegue iban dobladas contra el casco; se abrieron cuando el módulo terminó de inflarse.' },
    { p:V(2.25, .2, .3), t:'La parte rígida', x:'Los extremos son de metal. Ahí están las baterías, las computadoras, las antenas y el gas para inflar la nave. Los une por dentro una estructura delgada, como la columna de un paraguas.' },
    n === 1 ? { p:V(.9, -.9, .95), t:'13 cámaras', x:'Siete miraban hacia afuera y seis hacia adentro. Sus fotos mostraron que la nave se infló bien y que no perdía aire.' }
            : { p:V(.9, -.9, .95), t:'22 cámaras', x:'Nueve más que en Genesis I. En las puntas de las alas había hasta proyectores, para poder mostrar imágenes sobre el casco.' },
  ] };
}

// ---------- interior ----------
function fotoTex(seed){
  const [c, g] = canvas(220, 160), r = rng(seed), k = seed % 5; g.fillStyle = '#fff'; g.fillRect(0, 0, 220, 160); g.save(); g.beginPath(); g.rect(10, 10, 200, 140); g.clip();
  const sky = g.createLinearGradient(0, 0, 0, 160); sky.addColorStop(0, ['#6fb1e8','#f6a65a','#1c2747','#9ad0ef','#f3c5d3'][k]); sky.addColorStop(1, ['#dff1fb','#f9e0a6','#5b4f8c','#f3f7e9','#fdf1e4'][k]); g.fillStyle = sky; g.fillRect(0, 0, 220, 160);
  if (k === 2){ g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect(r()*220, r()*110, 2, 2); }
  if (k === 4){ g.fillStyle = '#e0a47c'; g.beginPath(); g.arc(80, 85, 24, 0, 7); g.arc(140, 85, 24, 0, 7); g.fill(); g.fillStyle = '#3a6ea8'; g.fillRect(50, 108, 60, 50); g.fillStyle = '#b5484d'; g.fillRect(110, 108, 60, 50); g.fillStyle = '#3b2a20'; g.beginPath(); g.arc(80, 76, 24, Math.PI, 0); g.arc(140, 76, 24, Math.PI, 0); g.fill(); }
  else { g.fillStyle = ['#4d7f5a','#a8643a','#20283f','#5d9a4a'][k] || '#4d7f5a'; g.beginPath(); g.moveTo(0, 160); for (let x = 0; x <= 220; x += 22) g.lineTo(x, 80 + r()*45); g.lineTo(220, 160); g.fill(); g.fillStyle = 'rgba(255,240,190,.95)'; g.beginPath(); g.arc(40 + r()*140, 40, 12, 0, 7); g.fill(); }
  g.restore(); return tex(c);
}
function bolaTex(n){ const [c, g] = canvas(256, 128); g.fillStyle = ['#d8343c','#2f6db5','#e2a81c','#3a9150','#7a4fa3'][n % 5]; g.fillRect(0, 0, 256, 128); for (const x of [64, 192]){ g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 64, 30, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '700 34px Arial'; g.textAlign = 'center'; g.fillText(String(n), x, 76); } return tex(c); }
function insecto(col, len){ const g = new THREE.Group(), m = std({ color:col, roughness:.4 }); for (const [x, s] of [[-.3, .5], [.1, .38], [.42, .26]]){ const b = mesh(new THREE.SphereGeometry(len*s*.5, 12, 8), m); b.scale.set(1.5, .6, .9); b.position.x = x*len; g.add(b); }
  for (let i = 0; i < 6; i++){ const s = i % 2 ? 1 : -1, l = mesh(new THREE.CylinderGeometry(len*.02, len*.012, len*.5, 5), m); l.position.set((Math.floor(i/2) - 1)*len*.22, -len*.05, s*len*.28); l.rotation.x = s*1.15; g.add(l); }
  for (const s of [-1, 1]){ const a = mesh(new THREE.CylinderGeometry(len*.01, len*.006, len*.55, 4), m); a.position.set(len*.72, len*.08, s*len*.12); a.rotation.set(s*.3, 0, -1.2); g.add(a); } return g; }
function escorpion(len){ const g = insecto(0x3a2a1c, len), m = std({ color:0x3a2a1c, roughness:.4 }); for (let i = 0; i < 13; i++){ const t = i/12, a = t*2.6, b = mesh(new THREE.SphereGeometry(len*(.1 - t*.045), 10, 8), m); b.position.set(-len*(.5 + Math.sin(a)*.42), len*(1 - Math.cos(a))*.3, 0); g.add(b); }
  for (const s of [-1, 1]){ const p = mesh(new THREE.SphereGeometry(len*.14, 10, 8), m); p.scale.set(1.5, .5, .8); p.position.set(len*.85, 0, s*len*.32); g.add(p); } return g; }

export function interiorGenesis(n){
  const M = mats(), root = new THREE.Group(), R = 1.1, H = 1.52, r = rng(n*77), movers = [], act = [];
  const cl = betaCloth(60 + n, '#f1efe8'); cl.map.repeat.set(4, 2); cl.bump.repeat.set(4, 2);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H*2, 64, 1, true), std({ map:cl.map, normalMap:cl.bump, roughness:.9, side:THREE.BackSide })); wall.rotation.z = Math.PI/2; root.add(wall);
  for (let i = -4; i <= 4; i++){ const t = mesh(new THREE.TorusGeometry(R - .01, .014, 6, 90), M.back); t.rotation.y = Math.PI/2; t.position.x = i*.34; root.add(t); }
  for (let i = 0; i < 12; i++){ const a = i*Math.PI/6, s = box(H*2, .012, .05, M.back); s.position.set(0, Math.cos(a)*(R - .012), Math.sin(a)*(R - .012)); s.rotation.x = -a; root.add(s); }
  // extremos de metal
  for (const s of [-1, 1]){ const b = mesh(new THREE.CircleGeometry(R, 64), std({ color:0xd9dcdd, roughness:.5, metalness:.35 })); b.rotation.y = -s*Math.PI/2; b.position.x = s*H; root.add(b);
    const hr = mesh(new THREE.TorusGeometry(.3, .03, 10, 48), M.alu); hr.rotation.y = Math.PI/2; hr.position.x = s*(H - .02); root.add(hr); const hd = mesh(new THREE.CircleGeometry(.29, 40), M.white); hd.rotation.y = -s*Math.PI/2; hd.position.x = s*(H - .015); root.add(hd);
    for (let i = 0; i < 7; i++){ const a = i*Math.PI*2/7 + .2, q = .72, e = box(.16, .2 + r()*.14, .26, [M.oru, M.dark, M.gold][i % 3]); e.position.set(s*(H - .09), Math.cos(a)*q, Math.sin(a)*q); e.rotation.x = -a; root.add(e);
      const led = new THREE.Mesh(new THREE.CircleGeometry(.012, 10), new THREE.MeshBasicMaterial({ color:[0x5bff8a, 0xffc34d, 0x6ec3ff][i % 3] })); led.rotation.y = -s*Math.PI/2; led.position.set(s*(H - .175), Math.cos(a)*q, Math.sin(a)*q); root.add(led); } }
  // columna central: cuatro largueros con travesaños
  for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, l = cylX(.022, .022, H*2, M.alu, 12); l.position.set(0, Math.cos(a)*.26, Math.sin(a)*.26); root.add(l); }
  for (let i = -3; i <= 3; i++) for (let q = 0; q < 4; q++){ const a = q*Math.PI/2, t = mesh(new THREE.CylinderGeometry(.011, .011, .37, 8), M.alu); t.position.set(i*.43, Math.cos(a)*.184, Math.sin(a)*.184); t.rotation.x = Math.PI/2 - a; root.add(t); }
  // lámparas
  for (const s of [-1, 1]) for (const a of [.6, 2.6, 4.6]){ const l = new THREE.Mesh(new THREE.PlaneGeometry(.3, .07), new THREE.MeshBasicMaterial({ color:0xfffdf2 })); l.position.set(s*(H - .19), Math.cos(a)*.45, Math.sin(a)*.45); l.rotation.y = -s*Math.PI/2; root.add(l); }
  // cámaras con brazo
  for (let i = 0; i < (n === 1 ? 3 : 5); i++){ const c = new THREE.Group(); c.add(box(.1, .07, .07, M.dark)); const ln = cylX(.026, .03, .05, M.glass, 16); ln.position.x = .07; c.add(ln); const a = i*1.3 + .4; c.position.set(-1.0 + i*.45, Math.cos(a)*.34, Math.sin(a)*.34); c.rotation.set(a, i*.8, .3); root.add(c); movers.push({ o:c, cam:true, a:i }); }
  // cosas que flotan
  const add = (o, x, y, z, sp = 1) => { o.position.set(x, y, z); o.rotation.set(r()*6, r()*6, r()*6); root.add(o); movers.push({ o, p:V(x, y, z), w:V(r()-.5, r()-.5, r()-.5).multiplyScalar(.5*sp), ph:r()*6, am:.05 + r()*.05 }); return o; };
  const libre = () => { for (;;){ const a = r()*Math.PI*2, q = .52 + r()*.38, p = [(r()*2 - 1)*1.05, Math.cos(a)*q, Math.sin(a)*q]; if (Math.hypot(p[0] - .5, p[1] - .55, p[2] + .35) > .68) return p; } };   // lejos de la caja de los animales
  for (let i = 0; i < (n === 1 ? 16 : 13); i++){ const f = mesh(new THREE.PlaneGeometry(.2, .145), std({ map:fotoTex(n*31 + i), roughness:.4, side:THREE.DoubleSide })); add(f, ...libre()); }
  if (n === 1){ // juguetes y tarjetas de los empleados
    const ball = add(mesh(new THREE.SphereGeometry(.06, 24, 16), M.red), ...libre()); const bear = new THREE.Group(), br = std({ color:0xa8743f, roughness:1 }); bear.add(mesh(new THREE.SphereGeometry(.07, 16, 12), br)); bear.add(at(mesh(new THREE.SphereGeometry(.05, 16, 12), br), 0, .1, 0));
    for (const s of [-1, 1]){ bear.add(at(mesh(new THREE.SphereGeometry(.018, 10, 8), br), s*.035, .145, 0)); bear.add(at(mesh(new THREE.SphereGeometry(.026, 10, 8), br), s*.07, .02, .02)); bear.add(at(mesh(new THREE.SphereGeometry(.028, 10, 8), br), s*.04, -.07, .02)); } add(bear, -.2, .62, .35);
    const car = new THREE.Group(); car.add(box(.15, .035, .07, M.blue)); car.add(at(box(.08, .03, .06, M.glass), -.005, .032, 0)); for (const x of [-.045, .045]) for (const z of [-.035, .035]){ const w = mesh(new THREE.CylinderGeometry(.017, .017, .014, 14), M.black); w.rotation.x = Math.PI/2; w.position.set(x, -.018, z); car.add(w); } add(car, .5, -.55, .45);
    // caja con cucarachas y frijoles saltarines
    const cx = new THREE.Group(); cx.position.set(.55, .62, -.42); cx.rotation.x = .6; root.add(cx); const gl = std({ color:0xffffff, transparent:true, opacity:.16, roughness:.05, side:THREE.DoubleSide, depthWrite:false }); cx.add(mesh(new THREE.BoxGeometry(.52, .2, .24), gl)); cx.add(at(box(.54, .02, .26, M.alu), 0, -.11, 0)); cx.add(at(box(.012, .2, .24, M.alu), .02, 0, 0));
    for (let i = 0; i < 4; i++){ const b = insecto(0x4a2512, .07); cx.add(b); act.push({ k:'cam', o:b, x0:-.24, x1:0, z:.09, y:-.085, ph:i*1.7, v:.5 + i*.13 }); }
    for (let i = 0; i < 20; i++){ const b = mesh(new THREE.SphereGeometry(.011, 10, 8), std({ color:[0xb98a4e, 0x9c6f3a, 0xd0a565][i % 3], roughness:.6 })); b.scale.set(1, .8, 1.2); cx.add(b); act.push({ k:'salta', o:b, c:V(.14, 0, 0), d:V(.1, .085, .1), v:V(r()-.5, r()-.5, r()-.5).multiplyScalar(.12), p:V(.14 + (r()-.5)*.18, (r()-.5)*.15, (r()-.5)*.18), t:r()*3 }); }
  } else {
    for (let i = 0; i < 9; i++) add(mesh(new THREE.SphereGeometry(.042, 24, 16), std({ map:bolaTex([7,12,23,34,41,55,62,68,75][i]), roughness:.35 })), ...libre());
    for (let i = 0; i < 6; i++) add(box(.05 + r()*.05, .03 + r()*.05, .06 + r()*.05, [M.red, M.blue, M.yellow, M.gold][i % 4]), ...libre());
    // caja de la vida: hormigas, escorpión y cucaracha
    const cx = new THREE.Group(); cx.position.set(.5, .6, -.46); cx.rotation.x = .65; root.add(cx); const gl = std({ color:0xffffff, transparent:true, opacity:.14, roughness:.05, side:THREE.DoubleSide, depthWrite:false }); cx.add(mesh(new THREE.BoxGeometry(.84, .26, .28), gl)); cx.add(at(box(.86, .025, .3, M.alu), 0, -.14, 0)); for (const x of [-.14, .14]) cx.add(at(box(.012, .26, .28, M.alu), x, 0, 0));
    const [tc, tg] = canvas(256, 256); tg.fillStyle = '#d9b77a'; tg.fillRect(0, 0, 256, 256); grain(tg, 256, 256, 30, 4); tg.strokeStyle = '#6e4f28'; tg.lineWidth = 15; tg.lineCap = 'round'; tg.lineJoin = 'round'; tg.beginPath(); tg.moveTo(30, 0); tg.lineTo(50, 90); tg.lineTo(140, 120); tg.lineTo(210, 60); tg.moveTo(140, 120); tg.lineTo(110, 200); tg.lineTo(210, 226); tg.moveTo(50, 90); tg.lineTo(30, 190); tg.stroke();
    cx.add(at(mesh(new THREE.BoxGeometry(.25, .24, .03), std({ map:tex(tc), roughness:.95 })), -.28, 0, 0));
    const tun = [[30, 0], [50, 90], [140, 120], [210, 60], [140, 120], [110, 200], [210, 226], [110, 200], [140, 120], [50, 90], [30, 190], [50, 90]].map(([u, v]) => V(-.28 + (u/256 - .5)*.25, (.5 - v/256)*.24, .019)), curve = new THREE.CatmullRomCurve3(tun, true, 'catmullrom', .05);
    for (let i = 0; i < 14; i++){ const b = insecto(0x8a2f14, .017); b.rotation.x = Math.PI/2; cx.add(b); act.push({ k:'hormiga', o:b, curve, ph:i/14, v:.016 + (i % 4)*.004 }); }
    const es = escorpion(.12); cx.add(es); act.push({ k:'cam', o:es, x0:-.07, x1:.07, z:.05, y:-.1, ph:0, v:.22 }); const cu = insecto(0x4a2512, .08); cx.add(cu); act.push({ k:'cam', o:cu, x0:.2, x1:.36, z:.07, y:-.1, ph:2, v:.45 });
  }
  const amb = new THREE.HemisphereLight(0xffffff, 0x9a958a, .25), l1 = new THREE.PointLight(0xfff0d8, 2.2, 6, 1.6), l2 = new THREE.PointLight(0xe4eeff, 1.8, 6, 1.6); l1.position.set(-1.1, .5, .3); l2.position.set(1.1, .3, -.2); root.add(amb, l1, l2);
  const tick = (t, dt) => {
    for (const m of movers){ if (m.cam){ m.o.rotation.y = m.a*.8 + Math.sin(t*.25 + m.a)*.7; continue; } m.o.position.set(m.p.x + Math.sin(t*.13 + m.ph)*m.am*2, m.p.y + Math.sin(t*.17 + m.ph*2)*m.am, m.p.z + Math.cos(t*.15 + m.ph)*m.am); m.o.rotation.x += m.w.x*dt; m.o.rotation.y += m.w.y*dt; m.o.rotation.z += m.w.z*dt; }
    for (const a of act){
      if (a.k === 'cam'){ const s = Math.sin(t*a.v + a.ph), c = Math.cos(t*a.v + a.ph), mx = (a.x0 + a.x1)/2, w = (a.x1 - a.x0)/2*.62; a.o.position.set(mx + s*w, a.y, Math.sin(t*a.v*1.7 + a.ph)*a.z); a.o.rotation.y = Math.atan2(-Math.cos(t*a.v*1.7 + a.ph)*a.z*1.7, c*w); }
      else if (a.k === 'hormiga'){ const u = (((a.ph + t*a.v) % 1) + 1) % 1, p = a.curve.getPointAt(u), q = a.curve.getTangentAt(u); a.o.position.copy(p); a.o.rotation.set(Math.PI/2, Math.atan2(q.y, q.x), 0); }
      else { a.t -= dt; if (a.t < 0){ a.t = .6 + Math.random()*2.5; a.v.add(V(Math.random()-.5, Math.random()-.5, Math.random()-.5).multiplyScalar(.5)); a.v.clampLength(0, .35); } a.p.addScaledVector(a.v, dt); a.v.multiplyScalar(1 - dt*.6);
        for (const c of ['x','y','z']){ const lo = a.c[c] - a.d[c], hi = a.c[c] + a.d[c]; if (a.p[c] < lo){ a.p[c] = lo; a.v[c] = Math.abs(a.v[c]); } if (a.p[c] > hi){ a.p[c] = hi; a.v[c] = -Math.abs(a.v[c]); } } a.o.position.copy(a.p); }
    }
  };
  const spots = n === 1 ? [
    { p:V(.55, .56, -.36), v:V(.42, .42, .06), t:'Cucarachas y frijoles saltarines', x:'Cuatro cucarachas de Madagascar y unos veinte frijoles saltarines, que son semillas con una larva viva adentro. Viajaron para ver si un ser vivo aguantaba el despegue y el aire de la nave.' },
    { p:V(-.2, .62, .35), t:'Fotos, juguetes y tarjetas', x:'Los empleados de Bigelow mandaron fotos, juguetes y tarjetas que quedaron flotando. Las cámaras los grabaron: así se comprobaba que la nave seguía inflada y sin peso adentro.' },
    { p:V(-.55, -.18, .2), t:'La columna central', x:'Al despegar, toda la tela iba enrollada alrededor de esta columna de aluminio. Al inflarse, la pared se alejó de ella y apareció el espacio donde estás.' },
    { p:V(1.4, -.45, .6), t:'Aire a la mitad', x:'Adentro había gas a unos 52 kilopascales, cerca de la mitad de la presión al nivel del mar. Con eso basta para que las paredes queden firmes.' },
  ] : [
    { p:V(.5, .54, -.4), v:V(.3, .42, .08), t:'La caja de la vida', x:'Una colonia de hormigas con su reina, un escorpión sudafricano y una cucaracha de Madagascar, cada uno en su compartimento, con comida y agua automáticas. Mira a las hormigas moverse por sus túneles.' },
    { p:V(-.3, .6, .4), t:'Tu cosa en el espacio', x:'Por un pago, cualquiera podía mandar una foto o un objeto pequeño. Las cámaras los fotografiaban flotando y la empresa publicaba las imágenes.' },
    { p:V(-.8, -.55, .35), t:'Bingo espacial', x:'Las bolas flotaban sueltas y una cámara iba leyendo los números para jugar desde la Tierra.' },
    { p:V(1.4, -.45, .6), t:'Varios tanques de gas', x:'Genesis I se infló con un solo tanque. Aquí pusieron varios: si uno fallaba, los demás bastaban, y se podía controlar mejor la presión.' },
  ];
  return { root, tick, spots, R, H };
}

// ============ 3 · Haven Demo ============
export function haven(){
  const M = mats(), g = new THREE.Group(), bus = new THREE.Group(); g.add(bus);
  // cuerpo de ocho lados, 1,2 m de ancho y 1 m de largo, con el eje en x
  const oct = (r, l, m, open) => { const o = cylX(r, r, l, m, 8, open); o.rotation.x = Math.PI/8; return o; };
  for (const x of [-.5, 0, .5]){ const d = oct(.6, .035, M.alu); d.position.x = x; bus.add(d); }
  for (let i = 0; i < 8; i++){ const a = i*Math.PI/4 + Math.PI/8; const p = cylX(.018, .018, 1, M.alu, 8); p.position.set(0, Math.cos(a)*.585, Math.sin(a)*.585); bus.add(p); }
  for (let i = 0; i < 8; i++){ const a = i*Math.PI/4, pn = box(.44, .012, .4, [M.black, M.gold, M.white, M.black][i % 4]); pn.position.set(i % 2 ? .25 : -.25, Math.cos(a)*.555, Math.sin(a)*.555); pn.rotation.x = -a; bus.add(pn); }
  const tk = mesh(new THREE.CapsuleGeometry(.27, .32, 10, 24), std({ color:0x2b2f35, roughness:.35, metalness:.3 })); tk.rotation.z = Math.PI/2; tk.position.set(-.05, -.12, .12); bus.add(tk);
  const tk2 = mesh(new THREE.CapsuleGeometry(.13, .3, 10, 20), M.white); tk2.rotation.z = Math.PI/2; tk2.position.set(0, .3, -.24); bus.add(tk2);
  for (const [y, z] of [[.2, .32], [.36, .05], [-.38, -.28]]) bus.add(at(box(.34, .16, .2, M.oru), .22, y, z));
  // tres motores Saiph y sus llamas
  const flames = []; for (let i = 0; i < 3; i++){ const a = i*Math.PI*2/3, n = cylX(.075, .022, .17, M.bell, 20, true); n.position.set(-.61, Math.cos(a)*.2, Math.sin(a)*.2); bus.add(n);
    const f = new THREE.Mesh(new THREE.ConeGeometry(.07, .9, 20, 1, true), new THREE.MeshBasicMaterial({ color:0x9fc8ff, transparent:true, opacity:.55, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide })); f.rotation.z = Math.PI/2; f.position.set(-1.14, Math.cos(a)*.2, Math.sin(a)*.2); f.visible = false; bus.add(f); flames.push(f); }
  // gas frío: grupos de toberas pequeñas en las esquinas
  for (const x of [-.46, .46]) for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, b = new THREE.Group(); b.position.set(x, Math.cos(a)*.64, Math.sin(a)*.64); b.rotation.x = -a; b.add(box(.07, .06, .1, M.dark)); for (const q of [-1, 0, 1]){ const n = mesh(new THREE.CylinderGeometry(.018, .009, .035, 10), M.alu); n.position.set(0, q ? 0 : .045, q*.065); if (q) n.rotation.x = q*Math.PI/2; b.add(n); } bus.add(b); }
  const dm = mesh(new THREE.SphereGeometry(.12, 24, 12, 0, Math.PI*2, 0, Math.PI/2), M.white); dm.rotation.z = -Math.PI/2; dm.position.set(.52, -.25, .2); bus.add(dm);
  for (const [y, z] of [[.3, .3], [-.3, -.35]]) bus.add(at(box(.03, .09, .09, M.white), .53, y, z));
  // ala solar de 3,6 m en seis tramos que se abren como acordeón (la cara con celdas mira a +z)
  const wing = new THREE.Group(); wing.position.set(0, .62, 0); g.add(wing); const segs = []; let par = wing;
  for (let i = 0; i < 6; i++){ const h = new THREE.Group(); h.position.y = i ? .6 : 0; par.add(h); const f = mesh(new THREE.PlaneGeometry(.94, .57), M.cells); f.position.set(0, .3, .012); h.add(f); h.add(at(box(.96, .59, .016, M.back), 0, .3, 0)); segs.push(h); par = h; }
  const set = (k) => segs.forEach((h, i) => { const e = ease(seg01(k, i*.06, .7 + i*.06)); h.rotation.x = (i === 0 ? -1.52 : (i % 2 ? 3.04 : -3.04))*(1 - e); });
  set(1);
  const thrust = (on) => flames.forEach(f => { f.visible = on; if (on) f.scale.set(1, .85 + Math.random()*.3, 1); });
  const q = new THREE.Quaternion();
  return { root:g, set, thrust, bus, wing, tick(t, dt, sun){ if (!sun) return; q.setFromUnitVectors(V(0,0,1), sun); g.quaternion.slerp(q, Math.min(1, dt*1.5)); }, ini:V(.5, .25, .85), spots:[
    { p:V(.3, 2.6, .05), t:'Un ala de Haven‑1', x:'Es igual a una de las doce alas solares que llevará Haven‑1. Está fija al cuerpo: para recibir luz, la nave entera gira hasta mirar al Sol.' },
    { p:V(-.65, .1, .25), t:'Motores Saiph', x:'Tres motores que queman etano con óxido nitroso. Haven‑1 usará los mismos. Con ellos la nave cambió su órbita y al final se hizo caer.' },
    { p:V(.1, -.3, .5), t:'Los tanques', x:'El grande lleva 240 litros de óxido nitroso y el pequeño 40 de etano. El mismo óxido nitroso sale por 24 toberas de gas frío para girar la nave.' },
    { p:V(.55, .2, -.3), t:'Cerebro y antenas', x:'Computadoras, baterías, sensores de Sol y antenas iguales a los de la futura estación. Probaron cómo les afecta la radiación: coincidió con lo que habían calculado en la Tierra.' },
  ] };
}
