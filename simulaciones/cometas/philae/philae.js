// Philae en 3D (metros): cuerpo de ≈ 1 m, tren de tres patas con tornillos, arpones, propulsor de arriba, taladro y antenas.
import * as THREE from 'three';
export function philae(){
  const V = (x, y, z) => new THREE.Vector3(x, y, z), std = (c, r = .5, me = .3) => new THREE.MeshStandardMaterial({ color:c, roughness:r, metalness:me, side:THREE.DoubleSide }), g = new THREE.Group(), P = {};
  const M = { mli:std(0xc9a55a, .35, .75), neg:std(0x1c1e22, .6, .4), alu:std(0xc4c8cc, .35, .85), bla:std(0xe8e6df, .6, .1), roj:std(0xc6402e, .5, .2) };
  const cel = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#141d44'; x.fillRect(0,0,256,256); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++){ x.fillStyle = (i*7 + j*3) % 5 ? '#2a3f8f' : '#3550a8'; x.fillRect(4 + i*42, 3 + j*32, 38, 28); x.fillStyle = '#8fa0c8'; x.fillRect(4 + i*42, 16 + j*32, 38, 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map:t, roughness:.25, metalness:.5 }); })();
  const me = (geo, mat, p = g, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const barra = (a, b, r, mat, p = g) => { const d = b.clone().sub(a), o = me(new THREE.CylinderGeometry(r, r, d.length(), 10), mat, p); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); return o; };
  // cuerpo: prisma de 6 lados con celdas solares y un «balcón» abierto con los instrumentos
  const cu = new THREE.Group(); cu.position.y = .86; g.add(cu); P.cuerpo = cu; for (let i = 0; i < 6; i++){ const a = (i + .5)*Math.PI/3, w = me(new THREE.BoxGeometry(.52, .62, .025), i === 4 ? M.mli : cel, cu); w.position.set(Math.sin(a)*.45, .02, Math.cos(a)*.45); w.rotation.y = a; }
  const hx = (y, m) => me(new THREE.CylinderGeometry(.52, .52, .03, 6).rotateY(Math.PI/6), m, cu, 0, y, 0); hx(.34, cel); hx(-.3, M.alu); me(new THREE.BoxGeometry(.5, .42, .5), M.mli, cu, 0, 0, 0);
  // propulsor de gas frío, arriba
  const pr = new THREE.Group(); pr.position.set(0, 1.22, 0); g.add(pr); me(new THREE.CylinderGeometry(.05, .07, .08, 16), M.alu, pr); me(new THREE.CylinderGeometry(.075, .03, .1, 16, 1, true), M.neg, pr, 0, .08, 0); P.propulsor = pr;
  // antenas CONSERT y mástil ROMAP
  for (const s of [-1, 1]) barra(V(s*.4, 1.18, .2), V(s*.75, 1.6, .5), .008, M.bla); barra(V(-.2, 1.1, -.42), V(-.25, 1.15, -.95), .012, M.alu); me(new THREE.SphereGeometry(.05, 14, 10), M.bla, g, -.25, 1.15, -.97);
  // tren de aterrizaje: tubo central y tres patas
  barra(V(0, .56, 0), V(0, .36, 0), .07, M.neg); me(new THREE.CylinderGeometry(.13, .13, .07, 20), M.alu, g, 0, .38, 0); P.patas = []; P.tornillos = [];
  for (let i = 0; i < 3; i++){ const a = i*2*Math.PI/3 + .3, u = V(Math.sin(a), 0, Math.cos(a)), t = V(u.z, 0, -u.x), f = u.clone().multiplyScalar(1.3).setY(.07), pie = new THREE.Group(); barra(u.clone().multiplyScalar(.1).setY(.38), f.clone().setY(.12), .022, M.alu); barra(u.clone().multiplyScalar(.1).setY(.44), f.clone().multiplyScalar(.62).setY(.27), .012, M.alu); pie.position.copy(f); g.add(pie);
    for (const s of [-1, 1]){ const q = me(new THREE.CylinderGeometry(.075, .085, .05, 18), M.bla, pie, t.x*.13*s, -.03, t.z*.13*s); } barra(t.clone().multiplyScalar(-.15), t.clone().multiplyScalar(.15), .015, M.alu, pie); const to = new THREE.Group(); pie.add(to); me(new THREE.ConeGeometry(.02, .16, 10).rotateX(Math.PI), M.roj, to, 0, -.05, 0); for (let k = 0; k < 4; k++){ const an = me(new THREE.TorusGeometry(.026 - k*.004, .004, 5, 14), M.roj, to, 0, -.01 - k*.03, 0); an.rotation.x = Math.PI/2 + .25; } P.tornillos.push(to); P.patas.push(pie); }
  // dos arpones debajo, con su cable
  P.arpones = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s*.11, .4, -.06); g.add(h); me(new THREE.CylinderGeometry(.028, .028, .22, 12), M.neg, h); const p = new THREE.Group(); h.add(p); me(new THREE.ConeGeometry(.02, .12, 8).rotateX(Math.PI), M.roj, p, 0, -.14, 0); for (let k = 0; k < 3; k++){ const b = me(new THREE.BoxGeometry(.006, .05, .012), M.roj, p); const a = k*2.09; b.position.set(Math.cos(a)*.02, -.1, Math.sin(a)*.02); b.rotation.set(Math.sin(a)*.5, 0, -Math.cos(a)*.5); } return p; });
  // taladro SD2, metido en su caja
  const ta = new THREE.Group(); ta.position.set(.18, .62, .42); g.add(ta); me(new THREE.CylinderGeometry(.03, .03, .5, 12), M.neg, ta, 0, .1, 0); P.taladro = ta;
  g.userData = P; return g;
}
