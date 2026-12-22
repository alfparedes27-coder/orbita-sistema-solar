// Modelo exterior de las Saliut (procedural, a escala en metros): DOS (1, 4, 6, 7) y Almaz (2, 3, 5), sus alas y las naves que las visitaron.
import * as THREE from 'three';
import { EST, MODS, D } from './datos.js';
import { buildModule, buildVehicle as nave, orientQ } from '../iss/modelo.js';
import { solar, ruBlanket, canvas, tex } from '../iss/tex.js';
export { buildModule, orientQ };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AX = { '+x':V(1,0,0), '-x':V(-1,0,0), '+y':V(0,1,0), '-y':V(0,-1,0), '+z':V(0,0,1), '-z':V(0,0,-1) };
export const modDir = (m) => AX[m.dir || ('+' + m.ax)];
const dos = EST.tipo === 'dos', XF = dos ? 7.9 : 7.27, XR = -XF;
export const PORTS = { '+x':{ p:V(XF,0,0), n:AX['+x'] }, '-x':{ p:V(XR,0,0), n:AX['-x'] } };

let MT = null;
function mats(){
  if (MT) return MT; const std = (o) => new THREE.MeshStandardMaterial(o), bl = ruBlanket(EST.n + 3);
  const letras = (() => { const [c, g] = canvas(1024, 128); g.clearRect(0, 0, 1024, 128); g.fillStyle = '#b3261e'; g.font = '700 96px Jost, sans-serif'; g.textAlign = 'center'; g.fillText(EST.n === 2 || EST.tipo === 'almaz' ? 'САЛЮТ-' + EST.n : EST.n === 1 ? 'СССР   САЛЮТ' : 'СССР   САЛЮТ-' + EST.n, 512, 98); return tex(c); })();
  return MT = { piel:std({ map:bl, roughness:.85, color:EST.n >= 6 ? 0xf2f1ea : 0xdfe2d6 }), blanco:std({ color:0xeeeee6, roughness:.6 }), verde:std({ color:0x93a08c, roughness:.7, metalness:.1 }), alu:std({ color:0xc8ccd0, roughness:.35, metalness:.85 }), osc:std({ color:0x2b2d30, roughness:.5, metalness:.45 }), oro:std({ color:0xd8a64a, roughness:.35, metalness:.9 }),
    cel:std({ map:solar('ru'), roughness:.3, metalness:.5, side:THREE.DoubleSide }), rev:std({ color:0xcfd0c8, roughness:.6, side:THREE.DoubleSide }), vid:std({ color:0x05070a, roughness:.05, metalness:.9 }), letras:std({ map:letras, transparent:true, roughness:.7, polygonOffset:true, polygonOffsetFactor:-2 }),
    malla:std({ color:0xd9b45c, roughness:.4, metalness:.8, side:THREE.DoubleSide, transparent:true, opacity:.55 }) };
}
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const cx = (r1, r2, x1, x2, m, seg = 48) => { const g = new THREE.CylinderGeometry(r2, r1, x2 - x1, seg); g.rotateZ(-Math.PI/2); const o = mesh(g, m); o.position.x = (x1 + x2)/2; return o; }; // de x1 (radio r1) a x2 (radio r2)
const caja = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const ventana = (g, x, a, R, r = .17) => { const w = mesh(new THREE.CircleGeometry(r, 20), mats().vid), an = mesh(new THREE.TorusGeometry(r + .03, .025, 6, 20), mats().alu); for (const o of [w, an]){ o.position.set(x, Math.cos(a)*(R + .015), Math.sin(a)*(R + .015)); o.lookAt(x, Math.cos(a)*9, Math.sin(a)*9); g.add(o); } };
const barandas = (g, x1, x2, R) => { for (const a of [.6, -.6, 2.5, -2.5]){ const b = mesh(new THREE.CylinderGeometry(.02, .02, x2 - x1, 6), mats().blanco); b.rotation.z = Math.PI/2; b.position.set((x1 + x2)/2, Math.cos(a)*(R + .12), Math.sin(a)*(R + .12)); g.add(b); } };

export function cuerpo(){ // la estación sin alas; +x adelante
  const M = mats(), g = new THREE.Group();
  if (dos){
    const servicio = EST.dosPuertas ? 2.075 : 1.1;
    g.add(cx(servicio, servicio, -7.7, -5.7, EST.dosPuertas ? M.piel : M.verde));                                  // motores
    g.add(cx(2.075, 2.075, -5.7, -1.5, M.piel), cx(2.075, 1.45, -1.5, -.4, M.piel), cx(1.45, 1.45, -.4, 3.5, M.piel), cx(1.45, 1.05, 3.5, 3.8, M.verde), cx(1.05, 1.05, 3.8, 6.9, M.piel), cx(1.05, .6, 6.9, 7.5, M.verde), cx(.62, .62, 7.5, 7.9, M.alu, 28));
    for (const x of [-5.6, -3.9, -1.65]) g.add(cx(2.095, 2.095, x, x + .14, M.verde)); for (const x of [-.3, 1.6, 3.3]) g.add(cx(1.47, 1.47, x, x + .12, M.verde));
    g.add(cx(2.075, servicio, -5.72, -5.7, M.alu));
    if (EST.dosPuertas){ g.add(cx(1.7, 2.075, -7.75, -7.7, M.osc), cx(.62, .62, -7.95, -7.7, M.alu, 28)); for (const a of [.8, -.8]){ const t = mesh(new THREE.CylinderGeometry(.16, .34, .6, 20, 1, true), M.osc); t.rotation.z = -Math.PI/2; t.position.set(-7.95, Math.cos(a + Math.PI/2)*1.35, Math.sin(a + Math.PI/2)*1.35); g.add(t); } }
    else { const t = mesh(new THREE.CylinderGeometry(.22, .5, .7, 24, 1, true), M.osc); t.rotation.z = -Math.PI/2; t.position.x = -8; g.add(t); g.add(cx(1.36, 1.36, -7.7, -7.3, M.verde)); }
    const tele = cx(1.15, .85, -3.6, -1.4, M.osc); tele.rotation.z = -Math.PI/2; tele.position.set(-3.1, -1.65, 0); tele.scale.set(1, .5, 1); g.add(tele);                       // boca del cono de telescopios, hacia abajo
    ventana(g, .77, Math.PI, 1.45, .22); ventana(g, -2.03, Math.PI/2, 2.075, .22); ventana(g, 1.7, -Math.PI/2, 1.45, .2); for (const a of [Math.PI/2, -Math.PI/2]) ventana(g, 5.1, a, 1.05); for (const a of [.9, 2.2, -2.2]) ventana(g, 4.6, a, 1.05, .13);
    barandas(g, 3.9, 6.6, 1.05); barandas(g, -.2, 3.3, 1.45); barandas(g, -5.4, -1.8, 2.075);
    for (const a of [0, 1.3, -1.3]) g.add(caja(.9, .35, .5, M.blanco, -4.6, Math.cos(a)*2.2, Math.sin(a)*2.2));
    const L = mesh(new THREE.PlaneGeometry(4.6, .58), M.letras); L.position.set(1.4, .55, 1.5); L.rotation.x = -.38; g.add(L); const L2 = L.clone(); L2.position.z *= -1; L2.rotation.set(.38, Math.PI, 0, 'YXZ'); g.add(L2);
    if (EST.n === 1) g.add(caja(.7, .5, .5, M.oro, 5.3, 1.25, .3)), g.add(cx(.18, .18, 5.0, 5.9, M.osc, 20).translateY(1.55));   // telescopio Orion 1
  } else {
    g.add(cx(1.05, 1.05, -6.9, -3.6, M.piel), cx(.6, 1.05, -7.1, -6.9, M.verde), cx(.62, .62, -7.27, -7.1, M.alu, 28), cx(2.075, 2.075, -3.3, 2.35, M.piel), cx(2.075, 1.45, 2.35, 3.25, M.piel), cx(1.45, 1.45, 3.25, 7.0, M.piel), cx(1.45, .7, 7.0, 7.27, M.verde));
    g.add(cx(1.2, 2.075, -3.62, -3.3, M.verde)); for (const x of [-3.2, -.6, 2.15]) g.add(cx(2.095, 2.095, x, x + .14, M.verde)); for (const x of [3.4, 5.2, 6.8]) g.add(cx(1.47, 1.47, x, x + .12, M.verde));
    for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, t = mesh(new THREE.SphereGeometry(.62, 20, 14), M.alu); t.position.set(-4.5, Math.cos(a)*1.45, Math.sin(a)*1.45); g.add(t); if (i % 2){ const b = mesh(new THREE.CylinderGeometry(.18, .4, .8, 20, 1, true), M.osc); b.rotation.z = -Math.PI/2; b.position.set(-5.5, Math.cos(a)*1.4, Math.sin(a)*1.4); g.add(b); } }
    const ag = cx(.95, .95, -.75, 1.15, M.osc); ag.rotation.z = -Math.PI/2; ag.position.set(.2, -1.75, 0); ag.scale.set(1, .42, 1); g.add(ag);                                      // boca de la cámara Agat‑1
    ventana(g, 4.57, Math.PI/2, 1.45, .2); ventana(g, 1.08, -Math.PI/2, 2.075, .22); ventana(g, 6.31, Math.PI, 1.45, .2); barandas(g, -3, 2.1, 2.075); barandas(g, 3.4, 6.7, 1.45);
    const L = mesh(new THREE.PlaneGeometry(3.6, .45), M.letras); L.position.set(5.1, .55, 1.5); L.rotation.x = -.38; g.add(L); const L2 = L.clone(); L2.position.z *= -1; L2.rotation.set(.38, Math.PI, 0, 'YXZ'); g.add(L2);
    if (EST.n === 3){ const c = cx(.09, .09, 3.0, 5.6, M.osc, 16); c.position.y = -1.72; g.add(c); g.add(caja(1.1, .4, .45, M.osc, 2.9, -1.85, 0)); }                                    // cañón fijo bajo el casco
  }
  const ant = caja(.04, 1.5, .04, M.alu, dos ? 2.6 : 4.2, 2.1, 0); g.add(ant); const pl = mesh(new THREE.SphereGeometry(.4, 20, 8, 0, Math.PI*2, 0, Math.PI*.32), M.blanco); pl.rotation.x = Math.PI; pl.position.set(dos ? 2.6 : 4.2, 3.2, 0); g.add(pl);
  return g;
}
// ala: largo hacia +x local, cara activa hacia +y local
function ala(len, w, gap){
  const M = mats(), g = new THREE.Group(), inner = new THREE.Group(), n = Math.max(1, Math.round(len/2.1)); g.add(inner);
  for (let i = 0; i < n; i++){ const pl = len/n, x = gap + pl*(i + .5), f = mesh(new THREE.PlaneGeometry(pl - .06, w), M.cel); f.rotation.x = -Math.PI/2; f.position.x = x; const b = mesh(new THREE.PlaneGeometry(pl - .06, w), M.rev); b.rotation.x = Math.PI/2; b.position.set(x, -.02, 0); inner.add(f, b); }
  const m = mesh(new THREE.CylinderGeometry(.05, .05, len + gap, 6), M.alu); m.rotation.z = Math.PI/2; m.position.x = (len + gap)/2; inner.add(m); g.userData.inner = inner; return g;
}
export function buildVehicle(tipo, plegada = false){
  const M = mats();
  if (tipo === 'soyuz1') return nave('soyuz', plegada);                                   // Soyuz con alas (1971)
  if (tipo === 'soyuzt') return nave('soyuz', true);                                      // Soyuz 7K‑T (1973–81): solo baterías, sin alas
  if (tipo === 'soyuzT') return nave('soyuz', plegada);                                   // Soyuz T (1980–86): vuelve a tener alas
  if (tipo === 'progress') return nave('progress', true);                                 // las primeras Progress no llevaban alas
  if (tipo === 'krt'){ const g = new THREE.Group(), p = mesh(new THREE.SphereGeometry(6.2, 48, 10, 0, Math.PI*2, 0, .93), M.malla); p.rotation.z = Math.PI/2; p.position.x = 7.4; g.add(p); // antena KRT‑10 de 10 m, boca hacia afuera
    for (let i = 0; i < 12; i++){ const a = i*Math.PI/6, pts = [0,.25,.5,.75,1].map(k => { const th = k*.93; return V(7.4 - 6.2*Math.cos(th), Math.cos(a)*6.2*Math.sin(th), Math.sin(a)*6.2*Math.sin(th)); }); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, .03, 5), M.alu)); }
    g.add(cx(.55, .55, .1, 1.3, M.alu, 20)); for (const a of [0, 2.09, 4.19]){ const d = mesh(new THREE.CylinderGeometry(.025, .025, 5.2, 5), M.alu); const p1 = V(3.7, Math.cos(a)*5, Math.sin(a)*5), p2 = V(5.4, 0, 0); d.position.copy(p1).add(p2).multiplyScalar(.5); d.quaternion.setFromUnitVectors(V(0,1,0), p2.clone().sub(p1).normalize()); g.add(d); } g.add(cx(.3, .2, 5.2, 5.8, M.oro, 16)); return g; }
  if (tipo === 'tks'){ const g = new THREE.Group(), b = buildModule({ id:'tks', tipo:'ru', L:12.2, R:2.0, Rn:1.45, nLen:4.2 }); b.rotation.y = Math.PI; b.position.x = 6.3; g.add(b);
    for (const s of [-1, 1]){ const w = ala(7.2, 2.6, 2.1); w.position.x = 6.8; w.rotation.y = -s*Math.PI/2; if (plegada) w.scale.x = .05; g.add(w); } return g; }
  return nave(tipo, plegada);
}
export function buildStation(){
  const root = new THREE.Group(), parts = new Map(), wings = [], add = (id, o, padre = root) => { o.name = id; padre.add(o); parts.set(id, o); return o; };
  const base = add('base', cuerpo());
  const mk = (id, pos, dir, len, w, gap, gira = true) => { const g = ala(len, w, gap); g.position.set(...pos); g.quaternion.setFromUnitVectors(V(1,0,0), V(...dir).normalize()); add(id, g, base); if (gira) wings.push(g); return g; };
  if (EST.n === 1){ mk('iroA', [5.3,0,0], [0,0,1], 3.6, 1.9, 1.05, false); mk('iroB', [5.3,0,0], [0,0,-1], 3.6, 1.9, 1.05, false); mk('iroC', [-6.7,0,0], [0,0,1], 3.6, 1.9, 1.1, false); mk('iroD', [-6.7,0,0], [0,0,-1], 3.6, 1.9, 1.1, false); }
  else if (dos){ mk('iroA', [1.7,0,0], [0,0,1], 6.8, 2.5, 1.5); mk('iroB', [1.7,0,0], [0,0,-1], 6.8, 2.5, 1.5); mk('iroC', [1.7,0,0], [0,1,0], 6.8, 2.5, 1.5);
    if (EST.n === 7) for (const [id, p, dir] of [['exA',[1.7,0,0],[0,0,1]],['exB',[1.7,0,0],[0,0,-1]],['exC',[1.7,0,0],[0,1,0]]]){ const g = new THREE.Group(), padre = parts.get('iro' + id[2]).userData.inner; for (const s of [-1, 1]){ const a = ala(4.6, 1.2, 2.4); a.position.z = s*1.9; g.add(a); } add(id, g, padre); } }
  else { mk('iroA', [-5.0,0,0], [0,0,1], 7.4, 2.6, 2.2); mk('iroB', [-5.0,0,0], [0,0,-1], 7.4, 2.6, 2.2); }
  const vis = new Map(); for (const [tipo, p, a, b] of EST.visitas){ const id = 'v-' + tipo + p; if (!parts.has(id)){ const o = buildVehicle(tipo); o.position.copy(PORTS[p].p); o.quaternion.copy(orientQ(PORTS[p].n)); add(id, o); vis.set(id, []); } vis.get(id).push([a, b]); }
  const EXT = { exC:D('1983-11-01'), exA:D('1984-05-18'), exB:D('1985-08-02') }, home = new Map([...parts].map(([id, o]) => [id, o.quaternion.clone()]));
  const setDate = (t) => { const viva = t >= EST.T0 - 6e7 && t <= EST.T1 + 432e5; parts.forEach((o, id) => { o.visible = vis.has(id) ? viva && vis.get(id).some(([a, b]) => t >= a && t <= b) : id in EXT ? t >= EXT[id] : viva; }); };
  // las alas giran sobre su eje largo para mirar al Sol; en 1985 las de la Saliut 7 quedaron torcidas y quietas
  const track = (sun) => { const muerta = root.userData.muerta; wings.forEach((w, i) => { if (!w.visible) return; if (muerta){ w.userData.inner.rotation.x = [.9, -.7, 1.4][i]; return; } const s = sun.clone().applyQuaternion(w.getWorldQuaternion(new THREE.Quaternion()).invert()); w.userData.inner.rotation.x = Math.atan2(s.z, s.y); }); };
  return { root, parts, setDate, track, home };
}

// ---------- ajustes del cohete ----------
// Protón con la estación encima: la parte ancha va al aire libre y la cubierta solo tapa la parte angosta y las alas plegadas
function ajustaProton(L){
  const M = mats(), R = L.R, b = cuerpo(), y0 = 41.3; b.rotation.z = Math.PI/2; b.position.y = y0 - XR; R.payload.clear(); R.payload.add(b);
  const xc = dos ? -1.6 : 2.2, yc = y0 - XR + xc, top = y0 - XR + XF + .4, r = 2.12, cil = 3.6;
  const mit = R.parts.filter(p => p.o.userData.side); for (const p of mit){ const s = p.o.userData.side; p.o.clear(); const ini = s > 0 ? 0 : Math.PI, piel = M.blanco.clone(); piel.side = THREE.DoubleSide;
    const c = mesh(new THREE.CylinderGeometry(r, r, cil, 32, 1, true, ini, Math.PI), piel); c.position.y = yc + cil/2; const h = top - yc - cil, o = mesh(new THREE.LatheGeometry(Array.from({ length:17 }, (_, i) => new THREE.Vector2(r*Math.pow(1 - i/16, .62) + .001, yc + cil + h*i/16)), 32, ini, Math.PI), piel); p.o.add(c, o); }
  R.top = top; R.vista = [y0 + 6, 18];
}
// Soyuz con tripulación (torre de escape) o Progress
function ajustaSoyuz(L, tipo){
  if (tipo === 'progress') return; const M = mats(), R = L.R; R.payload.clear(); const n = buildVehicle(tipo, true); n.rotation.z = -Math.PI/2; n.position.y = 43.2; n.scale.setScalar(.95); R.payload.add(n);
  const t = new THREE.Group(), cil = (r1, r2, h, y) => { const o = mesh(new THREE.CylinderGeometry(r2, r1, h, 16), M.blanco); o.position.y = y + h/2; t.add(o); }; cil(.55, .3, 1, 43.2); cil(.3, .3, 3.4, 44.2); cil(.42, .42, .5, 47.6); cil(.2, .08, .9, 48.1);
  for (let i = 0; i < 4; i++){ const a = i*Math.PI/2, o = mesh(new THREE.CylinderGeometry(.06, .13, .4, 10), M.osc); o.position.set(Math.cos(a)*.42, 47.3, Math.sin(a)*.42); t.add(o); }
  R.g.add(t); R.parts.push({ o:t, drop:114, kick:V(.3, 1, 0).normalize(), spin:V(0, 0, .8) }); R.top = 49;
}
export const ajustaCohete = (L, f) => f.veh === 'protonK' ? ajustaProton(L) : ajustaSoyuz(L, f.nave);
