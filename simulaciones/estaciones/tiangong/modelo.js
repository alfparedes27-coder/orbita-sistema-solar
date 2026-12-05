// Modelo exterior de Tiangong (procedural, a escala real en metros): módulos chinos, alas, brazos y naves Shenzhou y Tianzhou.
import * as THREE from 'three';
import { MODS, MOD, MOVES, D } from './datos.js';
import { orientQ, buildModule as issModule } from '../iss/modelo.js';
import { betaCloth, solar, rng, canvas, tex } from '../iss/tex.js';
export { orientQ };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AX = { '+x':V(1,0,0), '-x':V(-1,0,0), '+y':V(0,1,0), '-y':V(0,-1,0), '+z':V(0,0,1), '-z':V(0,0,-1) };
export const modDir = (m) => AX[m.dir];
const P = (p, n) => ({ p:V(...p), n:AX[n] });
// puertos: punto de unión y dirección hacia afuera
export const PORTS = {
  'nodo+x':P([8.4,0,0],'+x'), 'nodo-y':P([7,-1.4,0],'-y'), 'nodo+y':P([7,1.4,0],'+y'), 'nodo+z':P([7,0,1.4],'+z'), 'nodo-z':P([7,0,-1.4],'-z'),
  'tianhe-x':P([-8.3,0,0],'-x'),
};
const NODE = V(7, 0, 0);

let MT = null;
function mats(){
  if (MT) return MT;
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const bc = [betaCloth(21, '#eef0ef'), betaCloth(27, '#e8ebea')];
  MT = {
    body: bc.map(b => std({ map:b.map, normalMap:b.bump, normalScale:new THREE.Vector2(.5,.5), roughness:.78 })),
    white: std({ color:0xf1f2f0, roughness:.55 }), alu: std({ color:0xc9ced2, roughness:.35, metalness:.85 }),
    dark: std({ color:0x26292c, roughness:.5, metalness:.4 }), gold: std({ color:0xd6a24a, roughness:.32, metalness:.9 }),
    grey: std({ color:0x9aa1a6, roughness:.6, metalness:.3 }), glass: std({ color:0x0b1118, roughness:.05, metalness:.9 }),
    cells: std({ map:solar('rosa'), roughness:.3, metalness:.5, side:THREE.DoubleSide }), back: std({ color:0xd8d6cc, roughness:.6, side:THREE.DoubleSide }),
    sz: std({ color:0xe9e6dc, roughness:.7 }), szSm: std({ color:0xd7d9d4, roughness:.5, metalness:.3 }),
    rad: std({ map:radTex(), roughness:.5, metalness:.1 }), engine: std({ color:0x3a3a3a, roughness:.5, metalness:.7 }),
    flag: std({ map:flagTex(), roughness:.6 }),
  };
  return MT;
}
function radTex(){ const [c, g] = canvas(128, 512); g.fillStyle = '#f4f5f4'; g.fillRect(0, 0, 128, 512); g.strokeStyle = 'rgba(120,125,130,.5)'; for (let y = 0; y < 512; y += 16){ g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } return tex(c); }
function flagTex(){ const [c, g] = canvas(300, 200); g.fillStyle = '#de2910'; g.fillRect(0, 0, 300, 200); g.fillStyle = '#ffde00';
  const star = (x, y, r, rot = 0) => { g.beginPath(); for (let i = 0; i < 10; i++){ const a = rot - Math.PI/2 + i*Math.PI/5, rr = i % 2 ? r*.38 : r; g.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } g.fill(); };
  star(50, 50, 30); for (const [x, y] of [[100,20],[120,40],[120,70],[100,90]]) star(x, y, 10, Math.atan2(50 - y, 50 - x)); return tex(c); }

const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
function cylX(r1, r2, len, m, seg = 40, open = false){ const g = new THREE.CylinderGeometry(r2, r1, len, seg, 1, open); g.rotateZ(-Math.PI/2); return mesh(g, m); }
const box = (w, h, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m);
function rail(len){ const g = new THREE.CylinderGeometry(.025, .025, len, 6); g.rotateZ(Math.PI/2); return mesh(g, mats().white); }
const dockRing = (r = .62) => { const g = new THREE.Group(), M = mats(); const a = cylX(r, r, .3, M.alu, 28); g.add(a); const b = cylX(r + .08, r + .08, .08, M.grey, 28); b.position.x = -.12; g.add(b); for (let i = 0; i < 3; i++){ const p = box(.25, .12, .12, M.alu); const an = i*Math.PI*2/3; p.position.set(.2, Math.cos(an)*r*.8, Math.sin(an)*r*.8); g.add(p); } return g; };

// módulo chino: parte ancha + transición + parte angosta hacia +x local
function cnModule(m){
  const M = mats(), g = new THREE.Group(), L = m.L, R = m.R, Rn = m.Rn || R, nL = m.nLen || 0, tap = nL ? 1.0 : 0, wide = L - nL - tap, x0 = -L/2;
  const w = cylX(R, R, wide, M.body[0], 48); w.position.x = x0 + wide/2; g.add(w);
  if (nL){ const t = cylX(R, Rn, tap, M.body[1], 48); t.position.x = x0 + wide + tap/2; g.add(t); const n = cylX(Rn, Rn, nL, M.body[1], 40); n.position.x = x0 + wide + tap + nL/2; g.add(n); }
  for (let i = 0; i <= 3; i++){ const b = cylX(R + .015, R + .015, .12, M.grey, 48); b.position.x = x0 + .1 + i*(wide - .2)/3; g.add(b); }
  // radiadores blancos a los costados y pasamanos
  for (const a of [Math.PI/2 + .5, -Math.PI/2 - .5]){ const r = mesh(new THREE.CylinderGeometry(R + .04, R + .04, wide*.7, 24, 1, true, a - .35, .7), M.rad); r.geometry.rotateZ(-Math.PI/2); r.position.x = x0 + wide*.5; g.add(r); }
  for (const s of [-1, 1]){ const h = rail(wide - .8); h.position.set(x0 + wide/2, s*.7, R + .12); g.add(h); const h2 = rail(wide - .8); h2.position.set(x0 + wide/2, R + .12, s*.7); g.add(h2); }
  // ventanas
  for (const [x, a] of [[x0 + wide*.35, -Math.PI/2], [x0 + wide*.62, Math.PI*.15]]){ const wn = mesh(new THREE.CircleGeometry(.2, 20), M.glass); wn.position.set(x, Math.cos(a)*(R + .02), Math.sin(a)*(R + .02)); wn.lookAt(x, Math.cos(a)*9, Math.sin(a)*9); g.add(wn); }
  // bandera y nombre
  const fl = mesh(new THREE.PlaneGeometry(1.2, .8), M.flag); fl.position.set(x0 + wide*.25, 0, R + .03); g.add(fl);
  const ring = dockRing(); ring.position.x = L/2 + .1; g.add(ring);
  g.userData.body = true; return g;
}
// secciones sin aire: motores, tanques, base de las alas
function cnRes(m){
  const M = mats(), g = new THREE.Group(), L = m.L, R = m.R;
  const c = cylX(R, R, L, M.alu, 48); g.add(c);
  const gold = cylX(R + .02, R + .02, L*.5, M.gold, 48); gold.position.x = -L*.1; g.add(gold);
  if (m.id === 'tianheR'){ // motores de órbita y túnel hacia el puerto de atrás
    const cap = cylX(R*.75, R, .4, M.grey, 48); cap.position.x = -L/2 - .2; g.add(cap);
    const tun = cylX(.75, .75, .6, M.alu, 28); tun.position.x = -L/2 - .55; g.add(tun); const ring = dockRing(); ring.position.x = -L/2 - .85; ring.rotation.y = Math.PI; g.add(ring);
    for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, e = cylX(.18, .32, .55, M.engine, 16); e.position.set(-L/2 - .4, Math.cos(a)*1.4, Math.sin(a)*1.4); g.add(e); }
  } else if (m.id === 'mengtianR'){ // cabina de carga útil con plataformas externas
    for (let i = 0; i < 3; i++){ const pl = box(1.6, .08, 1.3, M.grey); pl.position.set(-L/2 + 1.6 + i*2.1, R + .3, 0); g.add(pl); const p = box(.8, .5, .7, i % 2 ? M.gold : M.white); p.position.set(-L/2 + 1.6 + i*2.1, R + .62, 0); g.add(p); }
    const cap = cylX(R, R*.7, .4, M.grey, 48); cap.position.x = -L/2 - .2; g.add(cap);
  } else { const cap = cylX(R, R*.7, .4, M.grey, 48); cap.position.x = -L/2 - .2; g.add(cap); }
  g.userData.body = true; return g;
}
export function buildModule(m){
  if (m.tipo === 'cn') return cnModule(m);
  if (m.tipo === 'cnR') return cnRes(m);
  const o = issModule(m); o.traverse(c => { if (c.isMesh && c.material) c.material = mats().body[0]; }); o.userData.body = true; return o;
}

// ala solar flexible: largo a lo largo de +x local, cara activa hacia +y local; gira sobre su eje largo
function wing(len, w, gap = 0){
  const M = mats(), g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const cells = M.cells.clone(); cells.map = M.cells.map.clone(); cells.map.repeat.set(1, Math.max(1, Math.round(len/9))); cells.map.wrapT = THREE.RepeatWrapping; cells.map.needsUpdate = true;
  const fg = new THREE.PlaneGeometry(w, len); fg.rotateZ(Math.PI/2); fg.rotateX(-Math.PI/2); const f = mesh(fg, cells); f.position.x = gap + len/2; inner.add(f);
  const b = mesh(new THREE.PlaneGeometry(len, w), M.back); b.rotation.x = Math.PI/2; b.position.set(gap + len/2, -.02, 0); inner.add(b);
  for (const s of [-1, 1]){ const e = box(len, .05, .06, M.alu); e.position.set(gap + len/2, 0, s*w/2); inner.add(e); }
  const tip = box(.12, .1, w, M.alu); tip.position.x = gap + len; inner.add(tip);
  const mast = mesh(new THREE.CylinderGeometry(.08, .08, gap + .2, 8), M.alu); mast.rotation.z = Math.PI/2; mast.position.x = (gap + .2)/2; inner.add(mast);
  g.userData.inner = inner; return g;
}
const AXIS_Q = (from, to) => new THREE.Quaternion().setFromUnitVectors(from, to);
// brazo robótico: dos tramos con codo, apoyado sobre el casco
function arm(len, r){
  const M = mats(), g = new THREE.Group(), half = len/2;
  for (const [x, rot] of [[0, 0], [half, .18]]){ const b = mesh(new THREE.CylinderGeometry(r, r, half, 14), M.white); b.rotation.z = Math.PI/2; b.position.set(x + half/2, Math.sin(rot)*half/2, 0); b.rotation.y = 0; g.add(b);
    const j = mesh(new THREE.CylinderGeometry(r*1.5, r*1.5, r*3, 16), M.grey); j.position.set(x, 0, 0); g.add(j); }
  const e = mesh(new THREE.CylinderGeometry(r*1.3, r*1.6, r*3, 16), M.grey); e.rotation.z = Math.PI/2; e.position.set(len, .1, 0); g.add(e);
  return g;
}

// ---------- naves ----------
// eje +x: desde el puerto hacia afuera
export function buildVehicle(tipo, folded = false){
  const M = mats(), g = new THREE.Group();
  if (tipo === 'shenzhou'){
    const dk = cylX(.5, .5, .3, M.alu, 20); dk.position.x = .15; g.add(dk);
    const om = cylX(1.1, 1.12, 2.6, M.sz, 32); om.position.x = .3 + 1.3; g.add(om);
    for (const a of [0, Math.PI]){ const w = box(.6, .04, 1.6, M.cells); w.position.set(1.6, Math.cos(a)*1.15, 0); g.add(w); } // pequeñas alas del módulo orbital
    const dm = cylX(.75, 1.26, 2.3, M.sz, 36); dm.position.x = 2.9 + 1.15; g.add(dm);
    const hs = cylX(1.26, 1.26, .12, M.dark, 36); hs.position.x = 5.3; g.add(hs);
    const win = mesh(new THREE.CircleGeometry(.14, 16), M.glass); win.position.set(4.0, 0, 1.03); g.add(win);
    const sm = cylX(1.4, 1.4, 2.9, M.szSm, 36); sm.position.x = 5.4 + 1.45; g.add(sm);
    const band = cylX(1.42, 1.42, .3, M.gold, 36); band.position.x = 6.0; g.add(band);
    const noz = cylX(.25, .45, .5, M.engine, 16); noz.position.x = 8.6; g.add(noz);
    if (!folded) for (const s of [-1, 1]){ const w = new THREE.Group(); for (let i = 0; i < 4; i++){ const p = box(1.85, .03, 2.0, M.cells); p.position.set(0, 0, s*(1.5 + .2 + i*1.9 + .95)); w.add(p); }
      const arm2 = box(.06, .06, 1.6, M.alu); arm2.position.z = s*1.25; w.add(arm2); w.position.x = 7.0; g.add(w); }
  } else if (tipo === 'tianzhou'){
    const dk = cylX(.5, .5, .3, M.alu, 20); dk.position.x = .15; g.add(dk);
    const cone = cylX(.8, 1.68, 1.0, M.sz, 36); cone.position.x = .3 + .5; g.add(cone);
    const cargo = cylX(1.68, 1.68, 5.0, M.sz, 40); cargo.position.x = 1.3 + 2.5; g.add(cargo);
    for (let i = 0; i < 3; i++){ const b = cylX(1.7, 1.7, .1, M.grey, 40); b.position.x = 1.6 + i*2.1; g.add(b); }
    const prop = cylX(1.68, 1.68, 3.8, M.szSm, 40); prop.position.x = 6.3 + 1.9; g.add(prop);
    const gold = cylX(1.7, 1.7, 1.2, M.gold, 40); gold.position.x = 7.5; g.add(gold);
    for (let i = 0; i < 4; i++){ const a = i*Math.PI/2, e = cylX(.15, .3, .45, M.engine, 14); e.position.set(10.3, Math.cos(a)*.9, Math.sin(a)*.9); g.add(e); }
    if (!folded) for (const s of [-1, 1]){ const w = new THREE.Group(); for (let i = 0; i < 3; i++){ const p = box(2.4, .03, 1.9, M.cells); p.position.set(0, 0, s*(1.68 + .4 + i*1.95 + .95)); w.add(p); } w.position.x = 8.6; g.add(w); }
  } else if (tipo === 'xuntian'){
    const dk = cylX(.5, .5, .3, M.alu, 20); dk.position.x = .15; g.add(dk);
    const bus = cylX(1.7, 1.7, 4.5, M.szSm, 40); bus.position.x = .3 + 2.25; g.add(bus);
    const tube = cylX(2.1, 2.1, 7.5, M.white, 48); tube.position.x = 4.8 + 3.75; g.add(tube);
    const hood = mesh(new THREE.CylinderGeometry(2.1, 2.1, 2.4, 48, 1, true, 0, Math.PI*1.3), M.white); hood.geometry.rotateZ(-Math.PI/2); hood.position.x = 13.4; g.add(hood);
    const mir = mesh(new THREE.CircleGeometry(1.0, 32), M.glass); mir.rotation.y = -Math.PI/2; mir.position.x = 5.2; g.add(mir);
    for (const s of [-1, 1]){ const p = box(5.5, .04, 2.6, M.cells); p.position.set(2.4, 0, s*(1.7 + 3.0)); g.add(p); }
  }
  g.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
// módulo de ampliación (proyecto)
export function buildExpansion(){ const m = { id:'ampliacion', tipo:'cn', L:12, R:2.1, Rn:1.4, nLen:2.5 }; const g = cnModule(m); const ring = dockRing(); ring.position.x = -6.1; ring.rotation.y = Math.PI; g.add(ring); return g; }

export function buildStation(){
  const M = mats(), root = new THREE.Group(), parts = new Map(), wings = [];
  const add = (id, o, parent = root) => { o.name = id; o.userData.id = id; parent.add(o); parts.set(id, o); return o; };
  const place = (m, o) => { o.position.set(...m.c); o.quaternion.copy(orientQ(modDir(m))); return o; };
  // Tianhe y su nodo
  for (const id of ['tianhe','tianheR','nodo']){ const m = MOD[id]; add(id, place(m, buildModule(m))); }
  const mkWing = (id, parent, pos, dir, len, w, gap) => { const g = wing(len, w, gap); g.position.set(...pos); g.quaternion.copy(AXIS_Q(V(1,0,0), V(...dir).normalize())); add(id, g, parent); wings.push(g); return g; };
  // dos alas de Tianhe (hacia arriba y hacia abajo)
  mkWing('thW1', root, [-6.3, 0, 0], [0,1,0], 12.5, 4.0, 2.2); mkWing('thW2', root, [-6.3, 0, 0], [0,-1,0], 12.5, 4.0, 2.2);
  // brazo grande (10 m) recostado sobre Tianhe y antena de enlace
  const big = arm(10.2, .17); big.position.set(-4.4, 2.25, .55); add('brazo', big);
  const dish = new THREE.Group(); const dm = mesh(new THREE.SphereGeometry(.9, 24, 8, 0, Math.PI*2, 0, Math.PI*.3), M.white); dm.rotation.x = Math.PI; dm.position.y = 1.3; dish.add(dm);
  const mast = mesh(new THREE.CylinderGeometry(.05, .05, 1.4, 8), M.alu); mast.position.y = .7; dish.add(mast); dish.position.set(-3.0, 2.1, -1.0); add('antena', dish);
  // laboratorios: cada uno en un pivote sobre el nodo (para girarlo del puerto de adelante al costado)
  const lab = (id, side) => {
    const pv = new THREE.Group(); pv.position.copy(NODE); pv.userData.home = { q:new THREE.Quaternion() }; add(id, pv);
    for (const mid of [id, id + 'R']){ const m = MOD[mid], o = place(m, buildModule(m)); o.position.sub(NODE); o.name = mid; pv.add(o); }
    const zEnd = MOD[id + 'R'].c[2] + side*(MOD[id + 'R'].L/2 - .6);
    mkWing(id + 'W1', pv, [0, 0, zEnd], [1,0,0], 25, 4.6, 2.3); mkWing(id + 'W2', pv, [0, 0, zEnd], [-1,0,0], 25, 4.6, 2.3);
    if (id === 'wentian'){ const sa = arm(5.2, .11); sa.position.set(-.3, 1.5, side*12.4); sa.rotation.y = side*Math.PI/2; pv.add(sa); }
    return pv;
  };
  lab('wentian', 1); lab('mengtian', -1);
  // naves: Shenzhou adelante (o abajo) y Tianzhou atrás
  const sz = buildVehicle('shenzhou'); sz.position.copy(PORTS['nodo+x'].p); sz.quaternion.copy(orientQ(V(1,0,0))); add('v-shenzhou', sz);
  const tz = buildVehicle('tianzhou'); tz.position.copy(PORTS['tianhe-x'].p); tz.quaternion.copy(orientQ(V(-1,0,0))); add('v-tianzhou', tz);
  root.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });

  // ---------- fechas ----------
  const addDate = { tianhe:D('2021-04-29'), tianheR:D('2021-04-29'), nodo:D('2021-04-29'), thW1:D('2021-04-29'), thW2:D('2021-04-29'), brazo:D('2021-04-29'), antena:D('2021-04-29'),
    'v-tianzhou':D('2021-05-30'), 'v-shenzhou':D('2021-06-17'), wentian:D('2022-07-25'), mengtian:D('2022-11-01') };
  const setLab = (id, t) => { const pv = parts.get(id); let at = 'lado'; for (const [d, w] of MOVES[id]) if (t >= D(d)) at = w; if (t < D(MOVES[id][0][0])) at = 'lado';
    pv.rotation.set(0, at === 'frente' ? (id === 'wentian' ? Math.PI/2 : -Math.PI/2) : 0, 0); return at; };
  const setDate = (t) => {
    for (const [id, o] of parts){ const a = addDate[id]; if (a !== undefined) o.visible = t >= a; }
    const front = setLab('wentian', t) === 'frente' && t >= addDate.wentian || setLab('mengtian', t) === 'frente' && t >= addDate.mengtian;
    // con un laboratorio adelante, la Shenzhou espera en el puerto de abajo
    const sz = parts.get('v-shenzhou'), port = front ? PORTS['nodo-y'] : PORTS['nodo+x']; sz.position.copy(port.p); sz.quaternion.copy(orientQ(port.n));
  };
  // las alas giran sobre su eje largo para mirar al Sol (con la orientación acumulada hasta la raíz)
  const qa = new THREE.Quaternion();
  const track = (sun) => {
    for (const w of wings){ if (!w.visible || (w.parent !== root && !w.parent.visible)) continue; qa.copy(w.quaternion); let p = w.parent; while (p && p !== root){ qa.premultiply(p.quaternion); p = p.parent; }
      const s = sun.clone().applyQuaternion(qa.invert()); w.userData.inner.rotation.x = Math.atan2(s.z, s.y); }
  };
  return { root, parts, setDate, track, addDate };
}
