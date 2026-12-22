// Lanzamiento de cada prototipo desde su cohete original. Cohetes procedurales a escala: Titan IIIC (MOL), Dnepr desde un silo (Genesis) y Falcon 9 (Haven Demo).
// El motor del ascenso viene de las otras estaciones.
import * as THREE from 'three';
import { PADS } from './datos.js';
import { mol, gemini, genesis, haven } from './modelo.js';
import { makeSky, MESH_TO_ECEF } from '../iss/orbita.js';
import { rng, canvas, tex, grain } from '../iss/tex.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const RE = 6378.137;
const std = (o) => new THREE.MeshStandardMaterial(o);
let MT = null;
function mats(){
  if (MT) return MT;
  const foam = (() => { const [c, g] = canvas(256, 512), r = rng(5); g.fillStyle = '#c0712f'; g.fillRect(0,0,256,512);
    for (let i = 0; i < 900; i++){ const k = (r()-.5)*40; g.fillStyle = `rgba(${150+k},${80+k*.6},${30},.35)`; g.fillRect(r()*256, r()*512, 3 + r()*14, 2 + r()*8); }
    g.fillStyle = 'rgba(90,50,20,.5)'; for (let j = 0; j < 512; j += 64) g.fillRect(0, j, 256, 2); grain(g, 256, 512, 14, 2); return tex(c, { rep:[3, 1] }); })();
  MT = {
    white: std({ color:0xf1f1ec, roughness:.55, metalness:.05 }), grey: std({ color:0xc6c8c2, roughness:.45, metalness:.35 }), silver: std({ color:0xd5d8db, roughness:.3, metalness:.75 }),
    dark: std({ color:0x26282b, roughness:.5, metalness:.5 }), black: std({ color:0x111214, roughness:.6, metalness:.2 }), bell: std({ color:0x3a3634, roughness:.35, metalness:.9 }),
    copper: std({ color:0x9a5a32, roughness:.35, metalness:.9 }), foam: std({ map:foam, roughness:.85 }), band: std({ color:0x5e6460, roughness:.5, metalness:.3 }),
    orbiter: std({ vertexColors:true, roughness:.6, metalness:.05 }), glass: std({ color:0x0a0c10, roughness:.05, metalness:.9 }),
    concrete: std({ color:0x9a9890, roughness:.95 }), steel: std({ color:0x8a3a2a, roughness:.7, metalness:.4 }), steelG: std({ color:0x9aa0a4, roughness:.6, metalness:.6 }),
  };
  return MT;
}
const M = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const cyl = (r1, r2, h, m, seg = 40, open = false) => M(new THREE.CylinderGeometry(r2, r1, h, seg, 1, open), m); // r1 abajo, r2 arriba
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
function ogive(r, h, m, base = 0){ const pts = []; for (let i = 0; i <= 16; i++){ const t = i/16; pts.push(new THREE.Vector2(r*Math.sqrt(1 - t*t*.98) + .001, base + h*t)); } return M(new THREE.LatheGeometry(pts, 40), m); }
function bell(rt, rb, h, m = mats().bell){ const b = M(new THREE.CylinderGeometry(rt, rb, h, 24, 1, true), m); b.material.side = THREE.DoubleSide; return b; }
// ---------- cohetes (+y hacia arriba, base en y = 0) ----------
// devuelve { g, parts:[{o, drop, kick, spin}], burns:[{o (pluma), t0, t1, r, len, kind}], payload, fairing }
function plumeMat(kind){
  const col = kind === 'srb' ? [1,.82,.5] : kind === 'h2' ? [.65,.75,1] : kind === 'ker' ? [1,.62,.28] : [1,.7,.4];
  return new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide,
    uniforms:{ t:{value:0}, k:{value:1}, col:{value:new THREE.Vector3(...col)}, op:{value:kind === 'h2' ? .55 : 1} },
    vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform float t, k, op; uniform vec3 col; varying vec2 vUv;
      void main(){ float a = 1. - vUv.y; float core = pow(a, 1.6); float edge = sin(vUv.x*6.2832*3. + t*40.)*.04 + sin(t*31. + vUv.y*30.)*.05;
        float f = smoothstep(0., .25, vUv.y) * (core + edge); vec3 c = mix(col, vec3(1.,.98,.9), pow(a, 6.));
        gl_FragColor = vec4(c * (1.4 + k*.5), clamp(f*op*k, 0., 1.)); }` });
}
function addBurn(R, parent, x, y, z, r, len, kind, t0, t1){
  const geo = new THREE.CylinderGeometry(r, r*2.2, len, 20, 1, true); geo.translate(0, -len/2, 0);
  const p = new THREE.Mesh(geo, plumeMat(kind)); p.position.set(x, y, z); p.renderOrder = 5; parent.add(p);
  R.burns.push({ o:p, t0, t1, r, len, kind }); return p;
}
// cohetes laterales con nariz cónica alrededor de una etapa central
function boosters(R, n, r, len, dist, nEng, kind, drop, mat){
  const T = mats();
  for (let i = 0; i < n; i++){ const a = i*Math.PI*2/n + Math.PI/4, b = new THREE.Group();
    b.add(at(cyl(r, r, len, mat, 32), 0, len/2 + .6, 0)); b.add(at(M(new THREE.ConeGeometry(r, r*2.6, 32), mat), 0, len + .6 + r*1.3, 0));
    b.add(at(cyl(r + .02, r + .02, .35, T.band, 32), 0, len*.55, 0));
    for (let k = 0; k < nEng; k++){ const q = k*Math.PI*2/nEng, rr = nEng > 1 ? r*.45 : 0; b.add(at(bell(r*.18, r*.38, 1.2), Math.cos(q)*rr, .1, Math.sin(q)*rr)); addBurn(R, b, Math.cos(q)*rr, -.5, Math.sin(q)*rr, r*.36, 22, kind, 0, drop); }
    b.position.set(Math.cos(a)*dist, 0, Math.sin(a)*dist); R.g.add(b);
    R.parts.push({ o:b, drop, kick:V(Math.cos(a), -.3, Math.sin(a)).normalize(), spin:V(Math.sin(a)*.5, 0, -Math.cos(a)*.5), cross:true }); }
}
function fairing(R, r, y0, cylLen, noseLen, drop){
  const T = mats(), fair = new THREE.Group();
  for (const s of [-1, 1]){ const half = new THREE.Group();
    const c = M(new THREE.CylinderGeometry(r, r, cylLen, 40, 1, true, s > 0 ? 0 : Math.PI, Math.PI), T.white); c.position.y = y0 + cylLen/2; half.add(c);
    const o = M(new THREE.LatheGeometry(Array.from({ length:17 }, (_, i) => new THREE.Vector2(r*Math.sqrt(1 - (i/16)**2*.98) + .001, y0 + cylLen + noseLen*i/16)), 40, s > 0 ? 0 : Math.PI, Math.PI), T.white); half.add(o);
    half.userData.side = s; fair.add(half); }
  R.g.add(fair); fair.children.forEach(h => R.parts.push({ o:h, drop, kick:V(0,0,h.userData.side), spin:V(h.userData.side*.6, 0, 0) }));
  return fair;
}
// Titan IIIC con la maqueta del MOL y la cápsula Gemini B
function titan(){
  const T = mats(), R = { g:new THREE.Group(), parts:[], burns:[] }, s1 = new THREE.Group(), s2 = new THREE.Group(), pl = new THREE.Group();
  s1.add(at(cyl(1.525, 1.525, 19.6, T.silver, 48), 0, 11.6, 0)); for (const y of [4, 9.5, 15.5, 20.8]) s1.add(at(cyl(1.54, 1.54, .3, T.band, 48), 0, y, 0));
  for (const x of [-1, 1]){ s1.add(at(bell(.3, .62, 1.7), x*.75, .9, 0)); addBurn(R, s1, x*.75, 0, 0, .58, 26, 'hyp', 105, 255); }
  s2.add(at(cyl(1.525, 1.525, 7.6, T.silver, 48), 0, 21.4 + 3.8, 0)); s2.add(at(cyl(1.54, 1.54, .35, T.band, 48), 0, 24.5, 0)); s2.add(at(bell(.25, .8, 1.8), 0, 20.6, 0)); addBurn(R, s2, 0, 19.7, 0, .75, 18, 'hyp', 257, 460);
  // cohetes laterales de cinco segmentos, con el tanque que dirige el chorro
  for (const s of [-1, 1]){ const b = new THREE.Group(); b.add(at(cyl(1.525, 1.525, 20.4, T.white, 48), 0, 11.4, 0)); for (let i = 0; i < 6; i++) b.add(at(cyl(1.55, 1.55, .22, T.band, 48), 0, 1.6 + i*3.9, 0));
    b.add(at(ogive(1.525, 3.9, T.white), 0, 21.6, 0)); b.add(at(cyl(1.4, 1.5, 1.0, T.dark, 40), 0, .8, 0)); b.add(at(bell(.6, 1.25, 2.1), 0, -.4, 0)); b.add(at(cyl(.42, .42, 5.6, T.white, 24), 0, 5.4, s*0 + 1.9)); b.add(at(M(new THREE.SphereGeometry(.42, 20, 12), T.white), 0, 8.2, 1.9));
    addBurn(R, b, 0, -1.4, 0, 1.2, 42, 'srb', 0, 120); b.position.x = s*3.15; R.g.add(b); R.parts.push({ o:b, drop:120, kick:V(s, -.2, 0).normalize(), spin:V(0, 0, -s*.35), cross:true }); }
  const lab = mol(); lab.setRel(0); lab.root.rotation.z = Math.PI/2; lab.root.position.y = 29.2 + 7.3; pl.add(lab.root); addBurn(R, pl, 0, 28.2, 0, .55, 13, 'hyp', 486, 1e4);
  const cap = new THREE.Group(), ge = gemini(); ge.rotation.z = Math.PI/2; ge.position.y = 44.55; cap.add(ge);
  R.g.add(s1, s2, pl, cap);
  R.parts.push({ o:s1, drop:255, kick:V(0,-1,0) }, { o:s2, drop:462, kick:V(0,-1,0) }, { o:cap, drop:466, kick:V(.55, .9, 0), spin:V(0, 0, .12), libre:true });
  R.payload = pl; R.top = 48; R.vista = [36, 14]; return R;
}
// Dnepr: sale del silo empujado por gas y enciende los motores en el aire
function dnepr(n){
  const T = mats(), R = { g:new THREE.Group(), parts:[], burns:[] }, s1 = new THREE.Group(), s2 = new THREE.Group(), s3 = new THREE.Group(), pal = new THREE.Group();
  const gr = std({ color:0x4d5a4a, roughness:.6, metalness:.15 }), blk = std({ color:0x23262a, roughness:.6, metalness:.25 });
  s1.add(at(cyl(1.5, 1.5, 21.6, gr, 48), 0, 11.6, 0)); for (const y of [1.6, 8, 14.5, 21.6]) s1.add(at(cyl(1.52, 1.52, .32, blk, 48), 0, y, 0));
  for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4; s1.add(at(bell(.24, .52, 1.2), Math.cos(a)*.75, .3, Math.sin(a)*.75)); addBurn(R, s1, Math.cos(a)*.75, -.3, Math.sin(a)*.75, .5, 26, 'hyp', 2, 110); }
  s2.add(at(cyl(1.5, 1.5, 5.6, gr, 48), 0, 22.4 + 2.8, 0)); s2.add(at(cyl(1.52, 1.52, .3, blk, 48), 0, 27.9, 0)); s2.add(at(bell(.3, .7, 1.2), 0, 21.9, 0)); addBurn(R, s2, 0, 21.2, 0, .65, 18, 'hyp', 111, 295);
  s3.add(at(cyl(1.45, 1.45, 1.4, T.silver, 48), 0, 28.8, 0)); for (let i = 0; i < 4; i++){ const a = i*Math.PI/2; addBurn(R, s3, Math.cos(a)*.8, 28.0, Math.sin(a)*.8, .16, 6, 'hyp', 297, 1e4); }
  const ge = genesis(n); ge.set(0); ge.root.rotation.z = Math.PI/2; ge.root.position.y = 31.9; s3.add(ge.root);
  // el «platillo» que lo empuja y se tira a un lado
  pal.add(at(cyl(1.55, 1.55, .9, blk, 40), 0, -.55, 0)); pal.add(at(cyl(1.3, 1.5, .5, T.dark, 40), 0, -1.2, 0));
  R.g.add(s1, s2, s3, pal); const fr = fairing(R, 1.5, 29.4, 2.2, 3.4, 190); fr.traverse(o => { if (o.isMesh) o.material = gr; });
  R.parts.push({ o:pal, drop:1.7, kick:V(1, -.1, .2), spin:V(.6, 0, -.9), cross:true }, { o:s1, drop:110, kick:V(0,-1,0) }, { o:s2, drop:295, kick:V(0,-1,0) });
  R.payload = s3; R.top = 34.3; R.vista = [30.5, 7]; R.silo = true; return R;
}
function falcon(){
  const T = mats(), R = { g:new THREE.Group(), parts:[], burns:[] }, s1 = new THREE.Group(), s2 = new THREE.Group(), pl = new THREE.Group();
  s1.add(at(cyl(1.83, 1.83, 40.4, T.white, 48), 0, 21, 0)); s1.add(at(cyl(1.85, 1.85, 6.5, T.black, 48), 0, 44.45, 0)); s1.add(at(cyl(1.9, 1.85, .8, T.dark, 48), 0, .4, 0));
  for (let i = 0; i < 9; i++){ const a = i*Math.PI*2/8, rr = i === 8 ? 0 : 1.15; s1.add(at(bell(.2, .46, 1.0), Math.cos(a)*rr, -.3, Math.sin(a)*rr)); addBurn(R, s1, Math.cos(a)*rr, -.8, Math.sin(a)*rr, .44, 24, 'ker', 0, 143); }
  for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, leg = M(new THREE.BoxGeometry(.5, 9.5, .3), T.black); leg.position.set(Math.cos(a)*1.9, 5.6, Math.sin(a)*1.9); leg.rotation.y = -a; s1.add(leg);
    const fin = M(new THREE.BoxGeometry(1.2, 1.4, .12), T.steelG); fin.position.set(Math.cos(a)*2.2, 46.5, Math.sin(a)*2.2); fin.rotation.y = -a + Math.PI/2; s1.add(fin); }
  s2.add(at(cyl(1.83, 1.83, 9.2, T.white, 48), 0, 52.3, 0)); s2.add(at(bell(.3, 1.2, 3.2, T.dark), 0, 46.5, 0)); addBurn(R, s2, 0, 44.9, 0, 1.15, 22, 'ker', 153, 505);
  // torre de satélites: Haven Demo es uno de los 18
  pl.add(at(cyl(.9, .9, 4.4, T.silver, 32), 0, 59.2, 0)); for (let i = 0; i < 8; i++){ const a = i*Math.PI/4, y = 58 + (i % 2)*2, b = M(new THREE.BoxGeometry(.8, .9, .7), [T.dark, T.copper, T.grey][i % 3]); if (i) { b.position.set(Math.cos(a)*1.35, y, Math.sin(a)*1.35); b.rotation.y = -a; pl.add(b); } }
  const hv = haven(); hv.set(0); hv.root.position.set(1.55, 58, 0); hv.root.scale.setScalar(.95); pl.add(hv.root);
  R.g.add(s1, s2, pl); fairing(R, 2.6, 57, 6.6, 6.2, 195);
  R.parts.push({ o:s1, drop:145, kick:V(0,-1,0), spin:V(.08, 0, 0) });
  R.payload = pl; R.top = 70; R.vista = [57, 16]; return R;
}
function buildRocket(f){ return f.veh === 'titan' ? titan() : f.veh === 'dnepr' ? dnepr(f.id === 'genesis2' ? 2 : 1) : falcon(); }

// ---------- plataforma y terreno ----------
function groundTex(kind){
  const [c, g] = canvas(1024, 1024), r = rng(kind === 'steppe' ? 3 : 8);
  g.fillStyle = kind === 'steppe' ? '#a39a73' : '#5d6e45'; g.fillRect(0,0,1024,1024);
  for (let i = 0; i < 4000; i++){ const k = (r()-.5)*40; g.fillStyle = kind === 'steppe' ? `rgba(${150+k},${140+k},${100+k*.6},.35)` : `rgba(${80+k},${100+k},${60+k*.5},.4)`; const s = 4 + r()*40; g.fillRect(r()*1024, r()*1024, s, s*.6); }
  g.strokeStyle = 'rgba(70,65,55,.6)'; g.lineWidth = 3; for (let i = 0; i < 6; i++){ g.beginPath(); g.moveTo(r()*1024, 0); g.lineTo(r()*1024, 1024); g.stroke(); }
  grain(g, 1024, 1024, 12, 4); return tex(c, { rep:[60, 60] });
}
function buildPad(kind, veh){
  const T = mats(), g = new THREE.Group();
  const gm = std({ map:groundTex(kind), roughness:.95 });
  const silo = veh === 'dnepr', ground = new THREE.Mesh(silo ? new THREE.RingGeometry(3.4, 60000, 64, 24) : new THREE.CircleGeometry(60000, 64), gm);
  if (silo){ const u = ground.geometry.attributes.uv, q = ground.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i)/120000 + .5, q.getY(i)/120000 + .5); } ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; g.add(ground);
  if (kind === 'florida'){ const sea = new THREE.Mesh(new THREE.PlaneGeometry(120000, 120000), std({ color:0x1e4a66, roughness:.15, metalness:.2 })); sea.rotation.x = -Math.PI/2; sea.position.set(62000, .3, 0); g.add(sea);
    const beach = new THREE.Mesh(new THREE.PlaneGeometry(400, 120000), std({ color:0xd9cfa8, roughness:.9 })); beach.rotation.x = -Math.PI/2; beach.position.set(1900, .2, 0); g.add(beach); }
  if (silo){ // boca del silo, tapa abierta y cerca
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.0, 11, 64), T.concrete); ring.rotation.x = -Math.PI/2; ring.position.y = .06; ring.receiveShadow = true; g.add(ring);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(3.2, .35, 12, 64), T.steelG); lip.rotation.x = Math.PI/2; lip.position.y = .25; g.add(lip);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.05, 44, 48, 1, true), std({ color:0x3b3f42, roughness:.8, side:THREE.BackSide })); tube.position.y = -22; g.add(tube);
    const lid = M(new THREE.CylinderGeometry(4.2, 4.2, 1.3, 8), std({ color:0x6b7466, roughness:.7, metalness:.3 })), lh = new THREE.Group(); lh.position.set(4.6, .6, 0); lid.position.set(0, 4.3, 0); lid.rotation.z = Math.PI/2; lh.add(lid); g.add(lh); for (const z of [-1.4, 1.4]) g.add(at(M(new THREE.BoxGeometry(.5, 7, .5), T.steelG), 5.6, 3.4, z));
    for (let i = 0; i < 40; i++){ const a = i*Math.PI/20, p = M(new THREE.BoxGeometry(.12, 2.4, .12), T.steelG); p.position.set(Math.cos(a)*60, 1.2, Math.sin(a)*60); g.add(p); }
    const r = rng(5); for (let i = 0; i < 7; i++){ const b = M(new THREE.BoxGeometry(12 + r()*20, 4 + r()*3, 9), std({ color:0xa9a48e, roughness:.9 })); const a = r()*6.28; b.position.set(Math.cos(a)*(150 + r()*300), 2.5, Math.sin(a)*(150 + r()*300)); g.add(b); }
    return g; }
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(70, 75, 3, 48), T.concrete); pad.position.y = -1.2; pad.receiveShadow = true; g.add(pad);
  const trench = new THREE.Mesh(new THREE.BoxGeometry(14, 1, 60), T.black); trench.position.set(0, .35, -30); g.add(trench);
  // torre de servicio
  const towerH = veh === 'f9' ? 72 : 54, lat = std({ color:veh === 'shuttle' ? 0x9b3a2a : 0x8f9599, roughness:.6, metalness:.5, wireframe:true });
  const tw = new THREE.Mesh(new THREE.BoxGeometry(9, towerH, 9, 2, Math.round(towerH/4), 2), lat); tw.position.set(veh === 'shuttle' ? -2 : 17, towerH/2, veh === 'shuttle' ? -22 : -6); g.add(tw);
  const twc = new THREE.Mesh(new THREE.BoxGeometry(8.6, towerH, 8.6), std({ color:0x4a4f52, roughness:.8, transparent:true, opacity:.35 })); twc.position.copy(tw.position); g.add(twc);
  if (kind === 'florida') for (const [x, z] of [[-60, 60], [60, 60], [0, -80]]){ const lt = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.4, 110, 8), T.steelG); lt.position.set(x, 55, z); g.add(lt); }
  if (kind === 'steppe' && veh.startsWith('soyuz')) for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 14, 1.2), T.steelG); arm.position.set(Math.cos(a)*6.5, 7, Math.sin(a)*6.5); arm.rotation.z = Math.cos(a)*.35; arm.rotation.x = -Math.sin(a)*.35; g.add(arm); }
  // edificios a lo lejos
  const r = rng(11); for (let i = 0; i < 40; i++){ const w = 15 + r()*60, h = 6 + r()*30, b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w*(.5 + r())), std({ color:kind === 'steppe' ? 0xb7ae94 : 0xd5d5d0, roughness:.9 })); const a = r()*Math.PI*2, d = 700 + r()*5000; b.position.set(Math.cos(a)*d, h/2, Math.sin(a)*d); g.add(b); }
  if (veh === 'shuttle'){ const vab = new THREE.Mesh(new THREE.BoxGeometry(160, 160, 200), std({ color:0xd8d8d2, roughness:.9 })); vab.position.set(-2500, 80, 4800); g.add(vab); }
  return g;
}
function smokeTex(){ const [c, g] = canvas(128, 128); const gr = g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(255,255,255,.9)'); gr.addColorStop(.5,'rgba(235,235,230,.45)'); gr.addColorStop(1,'rgba(220,220,215,0)'); g.fillStyle = gr; g.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); }

// ---------- perfil del ascenso ----------
function profile(prof){
  const T = prof.map(p => p[0]), H = prof.map(p => p[1]), Vv = prof.map(p => p[2]);
  const n = T.length, m = new Array(n).fill(0), dk = [];
  for (let i = 0; i < n-1; i++) dk.push((H[i+1]-H[i])/(T[i+1]-T[i]));
  for (let i = 1; i < n-1; i++) m[i] = dk[i-1]*dk[i] <= 0 ? 0 : 2/(1/dk[i-1] + 1/dk[i]);
  m[0] = 0; m[n-1] = dk[n-2]*.3;
  const h = (t) => { if (t <= 0) return 0; if (t >= T[n-1]) return H[n-1] + m[n-1]*(t - T[n-1]); let i = 0; while (t > T[i+1]) i++;
    const dt = T[i+1]-T[i], s = (t - T[i])/dt, s2 = s*s, s3 = s2*s; return (2*s3-3*s2+1)*H[i] + (s3-2*s2+s)*dt*m[i] + (-2*s3+3*s2)*H[i+1] + (s3-s2)*dt*m[i+1]; };
  const v = (t) => { if (t <= 0) return 0; if (t >= T[n-1]) return Vv[n-1]; let i = 0; while (t > T[i+1]) i++; const s = (t - T[i])/(T[i+1]-T[i]); return Vv[i] + (Vv[i+1]-Vv[i])*s*s*(3-2*s)*.5 + (Vv[i+1]-Vv[i])*s*.5; };
  return { h, v };
}

// =====================================================================
export class Launch {
  constructor(ctx, f, veh, siteName, hud){
    Object.assign(this, { ctx, f, veh, hud, speed:5, t:-12, phase:'asc', camMode:0, autoCam:true, dropped:[], downrange:0, done:false });
    const [lat, lon, kind, az] = PADS[f.site]; this.site = { lat, lon, kind, az };
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, innerWidth/innerHeight, .5, 1.2e5);
    this.sky = makeSky(); this.sky.cam.near = .001;
    this.prof = profile(veh.prof);
    // luz: Sol a media mañana
    this.sunDir = V(Math.sin(az*Math.PI/180 + 1.2), .62, -Math.cos(az*Math.PI/180 + 1.2)).normalize();
    const sun = new THREE.DirectionalLight(0xfff3e2, 3.2); sun.position.copy(this.sunDir).multiplyScalar(200); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left:-60, right:60, top:90, bottom:-20, near:1, far:500 }); this.scene.add(sun, sun.target); this.sun = sun;
    this.hemi = new THREE.HemisphereLight(0xa8c8ff, 0x6b6450, .9); this.scene.add(this.hemi);
    this.ground = buildPad(kind, f.veh); this.scene.add(this.ground);
    this.R = buildRocket(f); this.rocket = new THREE.Group(); this.rocket.add(this.R.g); this.scene.add(this.rocket);
    // humo
    const N = 500; this.smoke = { n:N, p:new Float32Array(N*3), v:new Float32Array(N*3), age:new Float32Array(N).fill(-1), i:0 };
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(this.smoke.p, 3)); sg.setAttribute('size', new THREE.BufferAttribute(new Float32Array(N), 1)); sg.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(N), 1));
    this.smokePts = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ map:{value:smokeTex()}, scale:{value:innerHeight} },
      vertexShader:'attribute float size; attribute float alpha; varying float va; uniform float scale; void main(){ va = alpha; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = size*projectionMatrix[1][1]*scale*.5/(-mv.z); gl_Position = projectionMatrix*mv; }',
      fragmentShader:'uniform sampler2D map; varying float va; void main(){ vec4 c = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vec3(.86,.85,.82)*c.rgb, c.a*va); }' }));
    this.smokePts.frustumCulled = false; this.ground.add(this.smokePts);
    this.dir = V(Math.sin(az*Math.PI/180), 0, -Math.cos(az*Math.PI/180));
    this.tower = V(-420, 25, 380).addScaledVector(this.dir, -600);
    this.evIdx = -1; this.events = veh.ev;
    this.scene.fog = new THREE.Fog(0xb8cbe0, 3000, 55000);
  }
  // Dnepr: los primeros dos segundos sube desde el fondo del silo empujado por gas
  sube(t){ if (!this.R.silo) return 0; const k = Math.min(1, Math.max(0, t/2)); return -38 + 56*k*(2 - k) - (t > 2 ? Math.min(18, (t - 2)*1.2) : 0); }
  nextCam(){ this.camMode = (this.camMode + 1) % 3; this.autoCam = false; }
  skip(){ if (this.phase === 'asc') this.toOrbit(); }
  // posición del cohete: altura y distancia recorrida (km)
  state(t){ const h = this.prof.h(t), v = this.prof.v(t); return { h, v }; }
  step(dt){
    if (this.phase === 'orb') return;
    const sdt = dt*this.speed; let t = this.t;
    // integración de la distancia horizontal (pasos de 0,5 s)
    for (let k = 0, n = Math.ceil(sdt/.5); k < n; k++){ const d = sdt/n, h0 = this.prof.h(t), h1 = this.prof.h(t + d), vy = (h1 - h0)/d, v = this.prof.v(t + d/2);
      if (t > 0) this.downrange += Math.sqrt(Math.max(0, v*v - vy*vy))*d; t += d; }
    this.t = t;
    const h = this.prof.h(Math.max(0, t)), vy = (this.prof.h(t + .5) - this.prof.h(t - .5)), v = this.prof.v(t), vx = Math.sqrt(Math.max(1e-6, v*v - vy*vy));
    const gam = t <= 8 ? Math.PI/2 : Math.atan2(vy, vx);
    // marco curvo de la Tierra
    const th = this.downrange / RE, up = V(0, Math.cos(th), 0).addScaledVector(this.dir, Math.sin(th)), fw = this.dir.clone().multiplyScalar(Math.cos(th)).add(V(0, -Math.sin(th), 0));
    const axis = up.clone().multiplyScalar(Math.sin(gam)).addScaledVector(fw, Math.cos(gam)).normalize();
    this.rocket.quaternion.setFromUnitVectors(V(0,1,0), axis);
    this.posKm = V(0, -RE, 0).addScaledVector(up, RE + h); this.up = up; this.axis = axis;
    // suelo: origen flotante (aproximación plana)
    const flat = this.dir.clone().multiplyScalar(this.downrange*1000).add(V(0, h*1000 + this.sube(t), 0));
    this.ground.position.copy(flat).negate(); this.ground.visible = h < 45;
    // separaciones
    for (const p of this.R.parts) if (!p.gone && t >= p.drop){ p.gone = true; this.detach(p); }
    for (const d of this.dropped){ d.age += sdt; if (!d.libre) d.vel.addScaledVector(this.axis, -sdt*(t < 150 ? 22 : 12)); d.o.position.addScaledVector(d.vel, sdt); if (d.spin){ d.o.rotation.x += d.spin.x*sdt; d.o.rotation.z += d.spin.z*sdt; } if (d.age > 40) d.o.visible = false; }
    // plumas
    const thin = Math.min(1, h/40);
    for (const b of this.R.burns){ const on = t >= b.t0 && t <= b.t1 && !(b.o.parent?.userData.gone);
      const ign = b.t0 < 0 ? Math.min(1, Math.max(0, (t - b.t0)/3)) : Math.min(1, Math.max(0, (t - Math.max(b.t0, -3))/1.5));
      b.o.visible = on && ign > 0; b.o.material.uniforms.t.value = performance.now()/1000; b.o.material.uniforms.k.value = ign;
      b.o.scale.set(1 + thin*3.5, (1 + thin*1.2)*ign, 1 + thin*3.5); }
    // humo en la plataforma y estela
    this.emitSmoke(t, sdt, h);
    // cielo
    const k = Math.min(1, h/55), sky = new THREE.Color(.42, .62, .92).lerp(new THREE.Color(.0, .0, .02), k);
    this.ctx.renderer.setClearColor(sky); this.scene.fog.color.copy(sky).lerp(new THREE.Color(.75,.82,.9), 1 - k); this.scene.fog.far = 55000 + h*4000;
    this.hemi.intensity = .9*(1 - k) + .15;
    // eventos y tablero
    let ev = ''; for (let i = this.events.length - 1; i >= 0; i--) if (t >= this.events[i][0]){ ev = this.events[i][1]; break; }
    if (t < 0) ev = this.R.silo ? 'Listo dentro del silo, bajo tierra' : t > -3 ? 'Encendido de los motores' : 'Cuenta regresiva · ' + this.f.name;
    const s = Math.abs(Math.round(t)), mm = String(Math.floor(s/60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    this.hud({ t:(t < 0 ? 'T−' : 'T+') + mm + ':' + ss, ev, h:h.toFixed(1).replace('.', ',') + ' km', v:Math.round(v*3600).toLocaleString('es') + ' km/h' });
    // cámara
    if (this.autoCam) this.camMode = t < 35 ? 0 : t < this.veh.tEnd - 40 ? 1 : 2;
    this.placeCam(t, h);
    if (t > this.veh.tEnd + 5) this.toOrbit();
  }
  detach(p){
    const o = p.o, w = new THREE.Vector3(); o.updateMatrixWorld(); o.getWorldPosition(w);
    const q = new THREE.Quaternion(); o.getWorldQuaternion(q); o.parent.remove(o); this.scene.add(o); o.position.copy(w); o.quaternion.copy(q); o.userData.gone = true;
    const kick = p.kick.clone().applyQuaternion(this.rocket.quaternion).multiplyScalar(p.cross ? 9 : 4);
    this.dropped.push({ o, vel:kick, spin:p.spin, age:0, libre:p.libre });
  }
  emitSmoke(t, sdt, h){
    const S = this.smoke, pos = this.smokePts.geometry.attributes.position, size = this.smokePts.geometry.attributes.size, al = this.smokePts.geometry.attributes.alpha;
    const emit = (p, v) => { const i = S.i++ % S.n; S.p.set([p.x, p.y, p.z], i*3); S.v.set([v.x, v.y, v.z], i*3); S.age[i] = 0; };
    const r = Math.random;
    if (this.R.silo){ if (t > 0 && t < 4) for (let k = 0; k < Math.min(30, sdt*90); k++){ const a = r()*6.28; emit(V(Math.cos(a)*3, 2, Math.sin(a)*3), V(Math.cos(a)*(10 + r()*22), 6 + r()*16, Math.sin(a)*(10 + r()*22))); } }
    else if (t > -3 && t < 18){ for (let k = 0; k < Math.min(25, sdt*40); k++){ const s = r() < .5 ? -1 : 1; emit(V((r()-.5)*20, 4, -50*s + (r()-.5)*10), V((r()-.5)*25, 4 + r()*10, -s*(30 + r()*40))); } }
    if (t > (this.R.silo ? 2 : 0) && h < 18){ const flat = this.dir.clone().multiplyScalar(this.downrange*1000).add(V(0, h*1000 + this.sube(t), 0)).addScaledVector(this.axis, -30);
      for (let k = 0; k < Math.min(10, sdt*14); k++) emit(flat.clone().add(V((r()-.5)*8, (r()-.5)*8, (r()-.5)*8)), V((r()-.5)*3, (r()-.5)*2, (r()-.5)*3)); }
    for (let i = 0; i < S.n; i++){ if (S.age[i] < 0){ size.array[i] = 0; continue; } S.age[i] += sdt; const a = S.age[i];
      for (let c = 0; c < 3; c++){ S.p[i*3+c] += S.v[i*3+c]*sdt; S.v[i*3+c] *= Math.pow(.92, sdt); }
      size.array[i] = 30 + a*9; al.array[i] = Math.max(0, .7 - a/90); if (a > 90) S.age[i] = -1; }
    pos.needsUpdate = true; size.needsUpdate = true; al.needsUpdate = true;
  }
  placeCam(t, h){
    const c = this.cam;
    if (this.camMode === 0){ // cámara de seguimiento desde tierra (teleobjetivo)
      const flat = this.dir.clone().multiplyScalar(this.downrange*1000).add(V(0, h*1000 + this.sube(t), 0));
      c.position.copy(this.tower).sub(flat); c.up.set(0,1,0); c.lookAt(this.axis.clone().multiplyScalar(this.R.top*.45));
      const dist = c.position.length(); c.fov = THREE.MathUtils.clamp(2*Math.atan(55/dist)*180/Math.PI, .6, 45);
    } else if (this.camMode === 1){ // persecución
      const side = this.axis.clone().cross(this.up).normalize(); if (side.lengthSq() < .5) side.set(1,0,0);
      c.position.copy(this.axis).multiplyScalar(-55).addScaledVector(side, 42).addScaledVector(this.up, 14); c.up.copy(this.up); c.lookAt(this.axis.clone().multiplyScalar(this.R.top*.5)); c.fov = innerWidth < innerHeight ? 60 : 38;
    } else { // desde adelante, mirando hacia atrás: la carga, el chorro y la Tierra
      const side = this.axis.clone().cross(this.up).normalize(); if (side.lengthSq() < .5) side.set(1,0,0);
      const [y, d] = this.R.vista, q = innerWidth < innerHeight ? 1.7 : 1;
      c.position.copy(this.axis).multiplyScalar(y + 1.15*d*q).addScaledVector(side, .95*d*q).addScaledVector(this.up, .5*d*q); c.up.copy(this.up); c.lookAt(this.axis.clone().multiplyScalar(y)); c.fov = 45;
    }
    c.aspect = innerWidth/innerHeight; c.updateProjectionMatrix();
    // fondo: la Tierra real debajo del sitio de lanzamiento
    const s = this.site, la = s.lat*Math.PI/180, lo = s.lon*Math.PI/180;
    const E = V(-Math.sin(lo), Math.cos(lo), 0), N = V(-Math.sin(la)*Math.cos(lo), -Math.sin(la)*Math.sin(lo), Math.cos(la)), U = V(Math.cos(la)*Math.cos(lo), Math.cos(la)*Math.sin(lo), Math.sin(la));
    const sceneFromEcef = new THREE.Matrix4().makeBasis(E, U, N.clone().negate()).invert();
    const Mx = new THREE.Matrix4().multiplyMatrices(sceneFromEcef, MESH_TO_ECEF); Mx.setPosition(0, -RE, 0);
    this.sky.earth.matrix.copy(Mx); this.sky.scene.children[1].matrix.copy(Mx); this.sky.earth.matrixWorldNeedsUpdate = this.sky.scene.children[1].matrixWorldNeedsUpdate = true;
    this.sky.U.sun.value.copy(this.sunDir);
    this.sky.cam.position.copy(this.posKm).addScaledVector(c.position, .001); this.sky.cam.quaternion.copy(c.quaternion); this.sky.cam.fov = c.fov; this.sky.cam.aspect = c.aspect; this.sky.cam.near = Math.max(.002, h*.0005); this.sky.cam.far = 4e5; this.sky.cam.updateProjectionMatrix();
  }
  render(){
    const r = this.ctx.renderer;
    if (this.phase === 'orb') return;
    r.clear(); const hKm = this.posKm ? Math.hypot(this.posKm.x, this.posKm.y + RE, this.posKm.z) - RE : 0;   // el centro de la Tierra está en (0, −RE, 0)
    const S = this.sky.scene.children; S[2].material.opacity = Math.min(1, Math.max(0, (hKm - 35)/60))*.8; S[3].position.copy(this.sky.cam.position).addScaledVector(this.sunDir, 2.5e5);
    if (hKm > 20) r.render(this.sky.scene, this.sky.cam);
    r.clearDepth(); r.render(this.scene, this.cam);
  }
  toOrbit(){ if (this.phase === 'orb') return; this.phase = 'orb'; this.ctx.renderer.setClearColor(0x000000); this.ctx.onOrbit(); }
  dispose(){ this.scene.traverse(o => { if (o.isMesh || o.isPoints) o.geometry.dispose(); }); }
}
