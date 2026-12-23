// Naves y puertos en detalle, en metros. Eje de las naves: la nariz (el puerto) mira a −z, arriba es +y; el origen está en el plano donde se une con la estación.
// Los puertos usan los mismos ejes: +z sale de la estación hacia la nave que llega, así que una nave acoplada tiene la misma posición y el mismo giro que su puerto.
import * as THREE from 'three';
import { canvas, tex, grain, normalFrom, rng, solar } from '../iss/tex.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
// superficie de revolución: lista de [z, radio]
function lathe(pts, m, seg = 64, a0 = 0, a1 = PI*2){ if (pts[0][0] > pts.at(-1)[0]) pts = [...pts].reverse(); const g = new THREE.LatheGeometry(pts.map(([z, r]) => new THREE.Vector2(r, z)), seg, a0, a1); g.rotateX(PI/2); return mesh(g, m); }
const cyl = (z0, r0, z1, r1, m, seg = 48) => lathe([[z0, r0], [z1, r1]], m, seg);
const disc = (z, r, m, r0 = 0, seg = 48) => { const o = mesh(r0 ? new THREE.RingGeometry(r0, r, seg) : new THREE.CircleGeometry(r, seg), m); o.position.z = z; return o; };
const torus = (z, r, t, m, seg = 64) => { const o = mesh(new THREE.TorusGeometry(r, t, 12, seg), m); o.position.z = z; return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
function rod(a, b, r, m, seg = 10){ const d = b.clone().sub(a), o = mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), m); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; }
const at = (a, r, z) => V(Math.cos(a)*r, Math.sin(a)*r, z);

let M = null;
function mats(){
  if (M) return M;
  // piel blanca de la Dragon: placas con juntas finas y algo de hollín
  const [c, g] = canvas(2048, 1024), [b, h] = canvas(1024, 512), r = rng(11);
  g.fillStyle = '#eceeef'; g.fillRect(0, 0, 2048, 1024); h.fillStyle = '#808080'; h.fillRect(0, 0, 1024, 512);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 24; i++){ const x = (i + (j%2)*.5)*2048/24, y = j*1024/6, k = 230 + r()*16; g.fillStyle = `rgb(${k},${k+1},${k+2})`; g.fillRect(x + 1, y + 1, 2048/24 - 2, 1024/6 - 2);
    g.strokeStyle = 'rgba(90,96,104,.5)'; g.lineWidth = 1.6; g.strokeRect(x, y, 2048/24, 1024/6); h.strokeStyle = '#4a4a4a'; h.lineWidth = 1.5; h.strokeRect(x/2, y/2, 1024/24, 512/6);
    for (let k2 = 0; k2 < 5; k2++){ g.fillStyle = 'rgba(80,86,94,.45)'; g.fillRect(x + 6 + k2*17, y + 6, 2.4, 2.4); } }
  const so = g.createLinearGradient(0, 0, 0, 260); so.addColorStop(0, 'rgba(96,80,62,.32)'); so.addColorStop(1, 'rgba(96,80,62,0)'); g.fillStyle = so; g.fillRect(0, 0, 2048, 260); grain(g, 2048, 1024, 7, 5);
  // mantas de la Soyuz: tela verde gris acolchada con costuras y cordones
  const quilt = (base, seed) => { const [q, G] = canvas(1024, 512), [qb, H] = canvas(1024, 512), R = rng(seed); G.fillStyle = base; G.fillRect(0, 0, 1024, 512); H.fillStyle = '#777'; H.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 7; j++){ const x = i*64, y = j*73, k = (R() - .5)*26; G.fillStyle = k > 0 ? `rgba(255,255,240,${k/130})` : `rgba(0,0,0,${-k/90})`; G.fillRect(x, y, 64, 73);
      const gr = H.createRadialGradient(x + 32 + R()*10, y + 36, 3, x + 32, y + 36, 44); gr.addColorStop(0, '#a8a8a8'); gr.addColorStop(1, '#565656'); H.fillStyle = gr; H.fillRect(x, y, 64, 73); G.strokeStyle = 'rgba(20,22,16,.42)'; G.lineWidth = 1.6; G.strokeRect(x, y, 64, 73); }
    for (let i = 0; i < 70; i++){ G.strokeStyle = 'rgba(230,228,210,.14)'; G.beginPath(); const x = R()*1024, y = R()*512; G.moveTo(x, y); G.lineTo(x + (R()-.5)*80, y + (R()-.5)*50); G.stroke(); } grain(G, 1024, 512, 16, seed + 1);
    return { map:tex(q), normalMap:tex(normalFrom(qb, 3.2), { srgb:false }) }; };
  const cells = solar('rosa'), ru = solar('ru'); cells.repeat.set(7, 2); ru.repeat.set(1, 1);
  const bump = tex(normalFrom(b, 2.2), { srgb:false });
  M = {
    piel: std({ map:tex(c), normalMap:bump, normalScale:new THREE.Vector2(.35, .35), roughness:.42, metalness:.02 }), blanco: std({ color:0xeef0f1, roughness:.45 }), gris: std({ color:0x9aa0a6, roughness:.55, metalness:.35 }),
    negro: std({ color:0x141518, roughness:.62, metalness:.15 }), mate: std({ color:0x07080a, roughness:.95 }), vidrio: std({ color:0x05080d, roughness:.06, metalness:.85 }), alu: std({ color:0xc6cace, roughness:.34, metalness:.88 }),
    oro: std({ color:0xd6a54c, roughness:.36, metalness:.92 }), acero: std({ color:0x8e949b, roughness:.28, metalness:.95 }), plato: std({ color:0xe9ebea, roughness:.5, side:THREE.DoubleSide }), rojo: std({ color:0xb8352a, roughness:.5 }), amar: std({ color:0xe2bd22, roughness:.5 }), verde: std({ color:0x4c5a3f, roughness:.8 }),
    escudo: std({ color:0x1b1a1a, roughness:.95 }), celdas: std({ map:cells, roughness:.22, metalness:.55 }), celdasRu: std({ map:ru, roughness:.26, metalness:.5, side:THREE.DoubleSide }), dorso: std({ color:0x8f9189, roughness:.7, side:THREE.DoubleSide }),
    manta: std({ ...quilt('#6d7661', 21), roughness:.9 }), manta2: std({ ...quilt('#4d5347', 33), roughness:.92 }), servicio: std({ ...quilt('#c9ccc4', 47), roughness:.78 }), adapt: std({ color:0x2b2d31, roughness:.72, metalness:.25 }),
    luz: new THREE.MeshBasicMaterial({ color:0xffffff }),
  };
  return M;
}

// blancos de acoplamiento: placa con líneas y, separada hacia la nave, una cruz. Si la cruz tapa el centro de la placa, la nave está bien alineada.
function plate(kind){
  const [c, g] = canvas(512, 512); g.fillStyle = kind === 'ida' ? '#0c0d10' : '#17191b'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#f4f4f0'; g.fillStyle = '#f4f4f0';
  if (kind === 'ida'){ g.lineWidth = 5; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke();
    for (let i = 0; i < 4; i++){ g.save(); g.translate(256, 256); g.rotate(i*PI/2); g.fillRect(118, -7, 110, 14); for (let k = 0; k < 5; k++) g.fillRect(124 + k*22, -20 + (k%2)*4, 4, 40 - (k%2)*8); g.restore(); }
    g.lineWidth = 3; for (const r of [60, 96, 150]){ g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
  } else { g.lineWidth = 9; g.beginPath(); g.moveTo(256, 14); g.lineTo(498, 256); g.lineTo(256, 498); g.lineTo(14, 256); g.closePath(); g.stroke();
    g.fillRect(40, 250, 432, 12); g.fillRect(250, 40, 12, 432); g.lineWidth = 6; g.strokeRect(176, 176, 160, 160); for (const [x, y] of [[96,256],[416,256],[256,96],[256,416]]){ g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); } }
  return new THREE.MeshStandardMaterial({ map:tex(c), roughness:.75, emissive:0xffffff, emissiveMap:tex(c), emissiveIntensity:.1 });
}
export function blanco(kind, size, poste){
  const m = mats(), g = new THREE.Group(), p = mesh(kind === 'ida' ? new THREE.CircleGeometry(size/2, 48) : new THREE.CircleGeometry(size/2*1.02, 4), plate(kind));
  if (kind !== 'ida'){ p.geometry.attributes.uv.needsUpdate = true; } g.add(p);
  const w = std({ color:0xffffff, roughness:.6, emissive:0xffffff, emissiveIntensity:.14 }), L = size*(kind === 'ida' ? .36 : .3), t = size*.028;
  g.add(rod(V(0, 0, 0), V(0, 0, poste), t*.45, m.negro)); g.add(box(L, t, .006, w, 0, 0, poste), box(t, L, .006, w, 0, 0, poste));
  if (kind === 'ida') for (const [x, y] of [[0,0],[.4,.4],[-.4,.4],[.4,-.4],[-.4,-.4]]){ const d = mesh(new THREE.CircleGeometry(size*.022, 16), m.rojo); d.position.set(x*size*.8, y*size*.8, x ? .004 : poste + .005); g.add(d); }
  return g;
}

// ---------- puerto IDA‑2 (sistema internacional de acoplamiento) sobre el adaptador PMA‑2 ----------
export function puertoIDA(largo = 2.55){
  const m = mats(), g = new THREE.Group();
  // PMA‑2: cono oscuro y ladeado
  const pma = lathe([[-largo, 1.12], [-largo + .25, 1.12], [-largo + .4, 1.02], [-1.25, .8], [-1.08, .8]], m.adapt, 40); pma.geometry.translate(0, 0, 0); { const p = pma.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const k = (-1.08 - p.getZ(i))/(largo - 1.08); p.setY(i, p.getY(i) - Math.max(0, k)*.16); } pma.geometry.computeVertexNormals(); } g.add(pma);
  for (let i = 0; i < 10; i++){ const a = i*PI/5 + .2; g.add(rod(at(a, 1.04, -largo + .4), at(a, .84, -1.2), .018, i % 3 ? m.alu : m.amar)); }
  // IDA: 1,6 m de ancho y 1,1 m de alto
  g.add(lathe([[-1.08, .8], [-1.05, .86], [-.62, .86], [-.58, .8], [-.2, .8], [-.17, .84], [-.03, .84], [0, .81]], m.blanco, 64));
  for (let i = 0; i < 12; i++){ const a = i*PI/6 + .13; g.add(box(.1, .16, .3, i % 4 ? m.blanco : m.oro, Math.cos(a)*.88, Math.sin(a)*.88, -.4)); g.children.at(-1).rotation.z = a; }
  for (let i = 0; i < 4; i++){ const a = i*PI/2 + PI/4; g.add(rod(at(a - .22, .95, -.75), at(a + .22, .95, -.75), .017, m.amar), rod(at(a - .22, .86, -.75), at(a - .22, .95, -.75), .012, m.amar), rod(at(a + .22, .86, -.75), at(a + .22, .95, -.75), .012, m.amar)); }
  // cara de unión: anillo metálico, dos sellos y 12 ganchos
  g.add(disc(.0, .81, m.alu, .6, 80)); for (const r of [.655, .68]) g.add(torus(.004, r, .006, m.negro, 90));
  for (let i = 0; i < 12; i++){ const a = i*PI/6 + PI/12, s = box(.075, .03, .02, m.negro); s.position.copy(at(a, .745, .002)); s.rotation.z = a + PI/2; g.add(s); const h = box(.035, .016, .03, m.oro); h.position.copy(at(a, .745, .01)); h.rotation.z = a + PI/2; g.add(h); }
  // tres pétalos guía hacia adentro
  for (let i = 0; i < 3; i++){ const a = i*PI*2/3 + PI/2, sh = new THREE.Shape(); sh.moveTo(-.2, 0); sh.lineTo(.2, 0); sh.lineTo(.09, .17); sh.lineTo(-.09, .17); sh.closePath();
    const p = mesh(new THREE.ExtrudeGeometry(sh, { depth:.012, bevelEnabled:false }), m.alu), o = new THREE.Group(); p.rotation.x = PI/2 + .42; o.add(p); o.position.copy(at(a, .585, -.02)); o.rotation.z = a + PI/2; g.add(o); }
  // túnel, escotilla y blanco central
  g.add(lathe([[0, .6], [-.42, .52]], std({ color:0xb9bdc2, roughness:.6, metalness:.3, side:THREE.BackSide }), 48)); g.add(disc(-.42, .53, m.blanco)); g.add(torus(-.41, .43, .012, m.gris)); for (let i = 0; i < 8; i++){ const a = i*PI/4 + .2, k = box(.05, .03, .03, m.acero); k.position.copy(at(a, .475, -.4)); k.rotation.z = a; g.add(k); }
  const b = blanco('ida', .5, .15); b.position.z = -.405; g.add(b);
  // blanco lateral y tres reflectores para el láser
  const pd = new THREE.Group(); pd.add(box(.42, .3, .02, m.negro)); for (const x of [-.13, 0, .13]) for (const y of [-.08, .08]){ const d = mesh(new THREE.CircleGeometry(.032, 24), m.luz.clone()); d.material.color.set(0xe8e8e2); d.position.set(x, y, .012); pd.add(d); const e = mesh(new THREE.CircleGeometry(.013, 16), m.rojo); e.position.set(x, y, .014); pd.add(e); }
  for (const x of [-.065, .065]){ pd.add(rod(V(x, 0, 0), V(x, 0, .12), .008, m.alu)); const d = mesh(new THREE.CircleGeometry(.026, 20), m.luz); d.position.set(x, 0, .122); pd.add(d); } pd.position.set(1.12, -.3, -.12); g.add(pd, rod(V(.82, -.25, -.3), V(1.1, -.3, -.14), .02, m.alu));
  for (const a of [.75, 2.4, 4.5]){ const q = mesh(new THREE.SphereGeometry(.07, 18, 12), m.acero); q.position.copy(at(a, 1.1, -.18)); g.add(q, rod(at(a, .84, -.3), at(a, 1.08, -.2), .016, m.alu)); }
  return g;
}

// ---------- puerto ruso de cono (SSVP) ----------
export function puertoSSVP(){
  const m = mats(), g = new THREE.Group();
  g.add(lathe([[-.75, 1.0], [-.7, .8], [-.3, .78], [-.28, .84], [-.02, .84], [0, .82]], m.servicio, 56)); g.add(disc(0, .82, m.alu, .47, 72)); for (const r of [.6, .64]) g.add(torus(.004, r, .007, m.negro, 80));
  for (let i = 0; i < 8; i++){ const a = i*PI/4 + PI/8, s = box(.1, .055, .02, m.negro); s.position.copy(at(a, .72, .003)); s.rotation.z = a + PI/2; g.add(s); const h = box(.05, .025, .05, m.acero); h.position.copy(at(a, .72, .02)); h.rotation.z = a + PI/2; g.add(h); }
  for (const a of [PI/2, -PI/2 + .5, PI - .3]){ const p = mesh(new THREE.CylinderGeometry(.028, .028, .07, 16), m.acero); p.rotation.x = PI/2; p.position.copy(at(a, .54, .03)); g.add(p); }
  g.add(lathe([[0, .47], [-.5, .1], [-.62, .085]], std({ color:0xaeb4ba, roughness:.3, metalness:.9, side:THREE.BackSide }), 56)); g.add(disc(-.62, .09, m.mate));   // cono receptor
  // blanco: placa en rombo y cruz separada, a 1,42 m del eje, frente al periscopio
  const b = blanco('ru', .4, .24); b.position.set(0, -1.42, 0); g.add(b, box(.3, .06, .06, m.gris, 0, -1.42, -.04), rod(V(0, -1.42, -.04), V(0, -.95, -.35), .025, m.gris), rod(V(.12, -1.42, -.04), V(.2, -.95, -.35), .015, m.gris), rod(V(-.12, -1.42, -.04), V(-.2, -.95, -.35), .015, m.gris));
  // antenas del Kurs y pasamanos
  for (const [x, y, k] of [[1.35, .7, 1], [-1.4, .55, 1], [.2, 1.5, .7]]){ g.add(rod(V(x*.62, y*.62, -.45), V(x, y, -.1), .02, m.alu)); const d = mesh(new THREE.SphereGeometry(.2*k, 24, 10, 0, PI*2, 0, PI*.42), m.plato); d.rotation.x = -PI/2; d.position.set(x, y, .06); g.add(d); }
  for (let i = 0; i < 3; i++){ const a = i*2.1 + .7; g.add(rod(at(a - .3, 1.12, -.6), at(a + .3, 1.12, -.6), .018, m.amar)); }
  return g;
}

// ---------- chorros de los motores ----------
const JETV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
const JETF = 'uniform float k; varying vec2 vUv; void main(){ float a = pow(vUv.y, 2.2)*k*.55; gl_FragColor = vec4(vec3(.86, .92, 1.), a); }';
function jet(p, dir, len){ const g = new THREE.ConeGeometry(len*.3, len, 20, 1, true); g.translate(0, -len/2, 0);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms:{ k:{ value:0 } }, vertexShader:JETV, fragmentShader:JETF, transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending })); o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()); o.visible = false; o.userData = { p:p.clone(), f:dir.clone().normalize().negate(), k:0 }; return o; }
// enciende los chorros cuyo empuje ayuda a lo que pide el piloto: F = empuje, T = giro (en ejes de la nave), cm = centro de masa
export function chorros(js, F, T, cm, dt){
  for (const j of js){ const u = j.userData, r = u.p.clone().sub(cm), t = r.cross(u.f); let w = Math.max(0, F.dot(u.f)); if (T.lengthSq() > 0) w = Math.max(w, t.dot(T)/Math.max(.6, t.length()) > .55 ? 1 : 0);
    u.k += ((w > .5 ? 1 : 0) - u.k)*Math.min(1, dt*18); j.material.uniforms.k.value = u.k*(.8 + Math.random()*.4); j.visible = u.k > .03; }
}

// ---------- Crew Dragon: 8,1 m de largo y 4 m de ancho ----------
export function dragon(){
  const m = mats(), g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  // sistema de acoplamiento: el anillo blando sale unos centímetros y tiene tres pétalos
  g.add(lathe([[.55, .8], [.5, .74], [.06, .74], [0, .81]], m.gris, 64), disc(0, .81, m.alu, .6, 72)); g.children.at(-1).rotation.y = PI; g.add(lathe([[0, .6], [.6, .54]], std({ color:0x6d7278, roughness:.6, metalness:.4, side:THREE.BackSide }), 48)); const hat = disc(.58, .56, m.blanco); hat.rotation.y = PI; g.add(hat);
  const anillo = new THREE.Group(); anillo.add(torus(0, .605, .03, m.acero, 72)); for (let i = 0; i < 3; i++){ const a = i*PI*2/3 - PI/2, sh = new THREE.Shape(); sh.moveTo(-.2, 0); sh.lineTo(.2, 0); sh.lineTo(.09, .17); sh.lineTo(-.09, .17); sh.closePath(); const p = mesh(new THREE.ExtrudeGeometry(sh, { depth:.012, bevelEnabled:false }), m.alu), o = new THREE.Group(); p.rotation.x = -PI/2 - .42 + PI; p.position.z = -.01; o.add(p); o.position.copy(at(a, .585, 0)); o.rotation.z = a + PI/2; anillo.add(o); }
  for (let i = 0; i < 6; i++){ const a = i*PI/3; anillo.add(rod(at(a, .6, .02), at(a + .35, .66, .3), .014, m.acero)); } anillo.position.z = -.12; g.add(anillo);
  // cápsula
  cuerpo.add(lathe([[.46, .8], [.48, 1.04], [.56, 1.12], [.62, 1.2], [2.3, 1.66], [3.32, 1.94], [3.5, 1.98], [3.62, 1.94], [3.7, 1.82]], m.piel, 96));
  cuerpo.add(lathe([[3.7, 1.82], [3.84, 1.5], [3.9, 0]], m.escudo, 64), torus(3.62, 1.95, .02, m.gris, 90));
  // cuatro ventanas y la escotilla lateral
  const cono = (z) => 1.2 + (z - .62)*.274, pega = (o, a, z, off = .012) => { const r = cono(z) + off; o.position.copy(at(a, r, z)); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-Math.sin(a), Math.cos(a), 0), V(Math.cos(a)*.264, Math.sin(a)*.264, .964).negate(), V(Math.cos(a), Math.sin(a), -.27).normalize())); };
  const oval = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return new THREE.ShapeGeometry(s, 10); };
  for (const a of [PI/2 + .42, PI/2 - .42, -PI/2 + .55, -PI/2 - .55]){ const f = mesh(oval(.21, .29, .13), m.gris), w = mesh(oval(.18, .26, .11), m.vidrio); pega(f, a, 1.75, .014); pega(w, a, 1.75, .02); cuerpo.add(f, w); }
  { const f = mesh(oval(.42, .52, .12), m.gris), w = mesh(oval(.4, .5, .11), m.piel); pega(f, PI/2, 2.45, .013); pega(w, PI/2, 2.45, .018); cuerpo.add(f, w); }
  // cuatro bultos con los SuperDraco y los Draco
  const js = [];
  for (let i = 0; i < 4; i++){ const a = i*PI/2 + PI/4, s = mesh(new THREE.SphereGeometry(1, 40, 28), m.blanco); s.scale.set(.46, .27, 1.3); s.position.copy(at(a, cono(2.5) - .12, 2.5)); s.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-Math.sin(a), Math.cos(a), 0), V(Math.cos(a), Math.sin(a), -.27).normalize(), V(-Math.sin(a), Math.cos(a), 0).cross(V(Math.cos(a), Math.sin(a), -.27).normalize()))); cuerpo.add(s);
    for (const q of [-.13, .13]){ const n = mesh(new THREE.CylinderGeometry(.1, .13, .16, 24, 1, true), std({ color:0x26272b, roughness:.5, metalness:.6, side:THREE.DoubleSide })); n.position.copy(at(a + q, cono(3.2) + .1, 3.22)); n.rotation.x = PI/2; cuerpo.add(n); const k = disc(3.24, .1, m.mate); k.position.x = n.position.x; k.position.y = n.position.y; cuerpo.add(k); }
    for (const [q, z] of [[-.27, 1.9], [.27, 1.9], [-.27, 2.9], [.27, 2.9]]){ const n = mesh(new THREE.CylinderGeometry(.045, .055, .03, 16), m.mate); n.position.copy(at(a + q, cono(z) + .02, z)); n.quaternion.setFromUnitVectors(V(0, 1, 0), at(a + q, 1, -.27).normalize()); cuerpo.add(n); }
    const ra = at(a, 1, 0), ta = at(a + PI/2, 1, 0);
    js.push(jet(at(a, cono(1.1) + .12, 1.05), at(a, .35, -1), 1.5), jet(at(a, 2.0, 3.35), at(a, .28, 1), 1.5));
    for (const s of [-1, 1]) js.push(jet(at(a + s*.27, cono(2.9) + .06, 2.9), ra.clone().addScaledVector(ta, s*1.0), 1.3), jet(at(a + s*.27, cono(1.4) + .06, 1.4), ra.clone().addScaledVector(ta, s*1.0), 1.1)); }
  // nariz abierta hacia un lado, con su bisagra
  const nariz = new THREE.Group(), pn = [[0, 1.13], [-.35, 1.06], [-.72, .84], [-.98, .52], [-1.1, .2], [-1.13, 0]]; const cap = lathe(pn, m.piel, 56), dentro = lathe(pn.map(([z, r]) => [z + .03, Math.max(0, r - .04)]), std({ color:0x34373c, roughness:.8, side:THREE.BackSide }), 48); cap.material = m.piel.clone(); cap.material.side = THREE.DoubleSide;
  nariz.add(cap, dentro, torus(0, 1.1, .025, m.gris)); const bis = new THREE.Group(); nariz.position.set(0, -1.12, 0); bis.add(nariz); bis.position.set(0, 1.12, .5); bis.rotation.x = -2.05; g.add(bis, rod(V(-.25, 1.1, .5), V(.25, 1.1, .5), .05, m.acero));
  // baúl: mitad celdas solares, mitad radiador, y cuatro aletas
  const trunk = new THREE.Group(); trunk.add(cyl(3.86, 1.83, 7.5, 1.83, m.blanco, 72), torus(3.88, 1.83, .03, m.gris), torus(7.5, 1.83, .035, m.gris)); const cel = lathe([[4.05, 1.845], [7.35, 1.845]], m.celdas, 48, 0, PI); trunk.add(cel); const fin = disc(7.48, 1.8, m.negro); trunk.add(fin);
  for (let i = 0; i < 4; i++){ const a = i*PI/2 + PI/4, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.7, 0); sh.lineTo(1.7, .5); sh.lineTo(.5, .42); sh.closePath(); const f = mesh(new THREE.ExtrudeGeometry(sh, { depth:.06, bevelEnabled:false }), m.blanco); f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), at(a, 1, 0), V(0, 0, 1).cross(at(a, 1, 0)))); f.position.copy(at(a, 1.82, 5.75)); trunk.add(f); }
  trunk.add(box(.26, .2, 1.1, m.blanco, 0, 1.9, 3.95)); g.add(trunk);
  // luces de la nariz
  const faro = new THREE.SpotLight(0xf2f6ff, 0, 90, .5, .5, 1.1); faro.position.set(.55, .85, .4); faro.target.position.set(0, 0, -20); g.add(faro, faro.target); for (const s of [-1, 1]){ const l = mesh(new THREE.SphereGeometry(.05, 12, 8), m.luz); l.position.set(s*.62, .78, .36); g.add(l); }
  g.add(...js);
  return { g, js, faro, cm:V(0, 0, 3.4), ojo:V(0, 0, .22), anillo, sonda:null, largo:7.5, puntos:[V(0,0,0), V(0,.95,1), V(0,-1.2,1), V(1.2,0,1), V(-1.2,0,1), V(0,2,3.6), V(0,-2,3.6), V(2,0,3.6), V(-2,0,3.6), V(0,1.9,7.5), V(0,-1.9,7.5), V(1.9,0,7.5), V(-1.9,0,7.5)] };
}

// ---------- Soyuz MS: 7,5 m de largo, 2,7 m de ancho y 10,7 m con las alas abiertas ----------
export function soyuz(){
  const m = mats(), g = new THREE.Group();
  // sonda de acoplamiento
  const sonda = new THREE.Group(); sonda.add(cyl(.1, .13, -.1, .11, m.acero, 28), cyl(-.1, .045, -.44, .045, m.acero, 20), lathe([[-.4, .05], [-.43, .075], [-.5, .06], [-.56, .012], [-.565, 0]], m.oro, 24)); for (let i = 0; i < 4; i++){ const a = i*PI/2 + .3, p = box(.02, .035, .12, m.alu); p.position.copy(at(a, .085, -.42)); p.rotation.z = a; sonda.add(p, rod(at(a, .3, .02), at(a, .1, -.16), .012, m.acero)); } g.add(sonda);
  g.add(lathe([[0, .82], [.03, .84], [.3, .84], [.34, .7]], m.alu, 56)); const cara = disc(0, .82, m.alu, .47, 64); cara.rotation.y = PI; g.add(cara, lathe([[0, .47], [.3, .4]], std({ color:0x5b6066, roughness:.6, metalness:.5, side:THREE.BackSide }), 40)); const fd = disc(.3, .41, m.negro); fd.rotation.y = PI; g.add(fd); for (const r of [.6, .64]) g.add(torus(-.004, r, .007, m.negro));
  for (let i = 0; i < 8; i++){ const a = i*PI/4 + PI/8, s = box(.05, .03, .05, m.oro); s.position.copy(at(a, .72, -.01)); s.rotation.z = a; g.add(s); }
  // módulo orbital
  const om = [[.32, .72]]; for (let i = 0; i <= 14; i++){ const t = i/14*PI*.5; om.push([1.42 - Math.cos(t)*1.0*.98, .72 + Math.sin(t)*.4]); } om.push([1.75, 1.12]); for (let i = 1; i <= 14; i++){ const t = i/14*PI*.5; om.push([1.75 + Math.sin(t)*1.0, .62 + Math.cos(t)*.5]); } g.add(lathe(om, m.manta, 72));
  { const w = mesh(new THREE.CylinderGeometry(.17, .17, .06, 28), m.gris), v = mesh(new THREE.CylinderGeometry(.13, .13, .07, 28), m.vidrio); for (const o of [w, v]){ o.rotation.z = PI/2; o.position.set(-1.11, 0, 1.6); g.add(o); } const h = mesh(new THREE.CylinderGeometry(.36, .36, .05, 32), m.manta2); h.rotation.z = PI/2; h.position.set(1.11, 0, 1.6); g.add(h); }
  // módulo de descenso y periscopio
  g.add(lathe([[2.72, .62], [2.8, .82], [3.05, .95], [3.7, 1.02], [4.5, 1.08], [4.78, 1.09], [4.86, 1.05]], m.manta2, 72)); for (const s of [-1, 1]){ const v = mesh(new THREE.CylinderGeometry(.14, .14, .08, 24), m.vidrio); v.rotation.z = PI/2; v.position.set(s*1.0, .15, 3.5); g.add(v); }
  g.add(rod(V(0, -.95, 4.1), V(0, -1.5, 4.1), .085, m.negro), box(.22, .2, .24, m.negro, 0, -1.46, 4.06)); const ojoV = disc(3.935, .075, m.vidrio); ojoV.rotation.y = PI; ojoV.position.y = -1.46; g.add(ojoV); for (let i = 0; i < 8; i++){ const a = i*PI/4, k = mesh(new THREE.CylinderGeometry(.018, .018, .06, 10), m.gris); k.position.set(Math.cos(a)*.11, -1.57, 4.06 + Math.sin(a)*.11); g.add(k); }
  // módulo de servicio
  g.add(lathe([[4.86, 1.06], [4.95, 1.12], [5.25, 1.13], [5.3, 1.1], [6.4, 1.1], [6.62, 1.2], [7.2, 1.36], [7.46, 1.36], [7.5, 1.2]], m.servicio, 72)); g.add(cyl(5.36, 1.125, 6.3, 1.125, m.blanco, 60)); for (let i = 0; i < 24; i++){ const a = i*PI/12; g.add(rod(at(a, 1.13, 5.36), at(a, 1.13, 6.3), .008, m.gris, 6)); }
  const back = disc(7.49, 1.22, m.negro); g.add(back); const tob = mesh(new THREE.CylinderGeometry(.14, .3, .42, 32, 1, true), std({ color:0x3a3b3e, roughness:.5, metalness:.7, side:THREE.DoubleSide })); tob.rotation.x = -PI/2; tob.position.z = 7.68; g.add(tob);
  for (let i = 0; i < 4; i++){ const a = i*PI/2 + .5; g.add(rod(at(a, 1.09, 4.7), at(a, 1.09, 5.0), .035, m.acero)); }
  // alas de cuatro paños, en cruz con el periscopio
  for (const s of [-1, 1]){ const w = new THREE.Group(); for (let i = 0; i < 4; i++){ const p = mesh(new THREE.PlaneGeometry(.93, 1.5), m.celdasRu); p.rotation.x = -PI/2; p.position.set(s*(1.75 + i*.97), 0, 0); w.add(p); w.add(box(.93, .012, .03, m.alu, s*(1.75 + i*.97), 0, .76), box(.93, .012, .03, m.alu, s*(1.75 + i*.97), 0, -.76), box(.03, .014, 1.52, m.alu, s*(1.27 + i*.97), 0, 0)); }
    w.add(rod(V(s*1.05, 0, 0), V(s*1.3, 0, .5), .025, m.alu), rod(V(s*1.05, 0, 0), V(s*1.3, 0, -.5), .025, m.alu)); w.position.z = 6.1; g.add(w); }
  // antenas del Kurs, luz y cámara
  const dish = (x, y, z, r, rx) => { const d = mesh(new THREE.SphereGeometry(r, 28, 10, 0, PI*2, 0, PI*.4), m.plato); d.rotation.x = rx; d.position.set(x, y, z); return d; };
  g.add(rod(V(0, 1.05, 1.0), V(0, 1.75, .7), .022, m.alu), dish(0, 1.8, .82, .28, -PI/2), rod(V(.6, 1.0, 5.0), V(1.25, 1.75, 4.8), .02, m.alu), dish(1.3, 1.8, 4.95, .2, -PI/2), rod(V(-.6, 1.0, 5.0), V(-1.3, 1.7, 4.8), .02, m.alu), box(.16, .16, .1, m.alu, -1.32, 1.74, 4.78), rod(V(.62, -.72, .55), V(.72, -1.0, .3), .02, m.alu), box(.12, .12, .2, m.gris, .74, -1.02, .3));
  const faro = new THREE.SpotLight(0xfff4de, 0, 90, .42, .6, 1.1); faro.position.set(.74, -1.02, .1); faro.target.position.set(0, -1, -20); g.add(faro, faro.target); const lz = mesh(new THREE.CircleGeometry(.05, 16), m.luz); lz.rotation.y = PI; lz.position.set(.74, -1.02, .195); g.add(lz);
  // motores de acercamiento
  const js = [];
  for (let i = 0; i < 4; i++){ const a = i*PI/2 + PI/4; for (const z of [5.1, 7.3]){ const n = mesh(new THREE.CylinderGeometry(.05, .075, .12, 16), m.gris); n.position.copy(at(a, z > 6 ? 1.42 : 1.2, z)); n.quaternion.setFromUnitVectors(V(0, -1, 0), at(a, 1, 0)); g.add(n); }
    js.push(jet(at(a, 1.45, 7.35), at(a, .3, 1), 1.4), jet(at(a, 1.25, 5.0), at(a, .4, -1), 1.4)); }
  for (let i = 0; i < 4; i++){ const a = i*PI/2; for (const z of [4.98, 7.3]) for (const s of [-.16, .16]) js.push(jet(at(a + s, z > 6 ? 1.42 : 1.18, z), at(a, 1, 0), 1.2)); }
  g.add(...js);
  return { g, js, faro, cm:V(0, 0, 3.9), ojo:V(0, -1.42, 3.92), tv:V(0, -.98, .6), sonda, anillo:null, largo:7.5, puntos:[V(0,0,-.3), V(0,1.15,1.5), V(0,-1.15,1.5), V(1.15,0,1.5), V(-1.15,0,1.5), V(0,1.4,7.3), V(0,-1.4,7.3), V(5.3,0,6.1), V(-5.3,0,6.1), V(3,0,6.1), V(-3,0,6.1)] };
}

// HTV‑9 (Japón): 4,4 m de ancho y 10 m de largo, forrada de celdas y manta dorada
export function htv(){
  const m = mats(), g = new THREE.Group(); g.add(cyl(0, 1.0, .35, 1.05, m.alu), cyl(.35, 1.05, .7, 2.2, m.blanco), cyl(.7, 2.2, 4.1, 2.2, m.oro, 40), cyl(4.1, 2.2, 7.4, 2.2, m.blanco, 40), cyl(7.4, 2.2, 8.7, 2.2, m.oro, 40), cyl(8.7, 2.2, 9.8, 1.9, m.negro, 40)); const f = disc(9.8, 1.9, m.negro); g.add(f);
  for (let i = 0; i < 14; i++) for (const z of [1.7, 3.1, 5.0, 6.4, 8.05]){ const a = i*PI/7; if ((i*7 + z*3 | 0) % 4 === 0) continue; const p = box(.78, 1.05, .03, m.celdas); p.position.copy(at(a, 2.23, z)); p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-Math.sin(a), Math.cos(a), 0), V(0, 0, 1), at(a, 1, 0))); g.add(p); }
  return g;
}
