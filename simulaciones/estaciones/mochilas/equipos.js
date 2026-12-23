// Las cuatro mochilas (o pistolas) de gas que volaron de verdad fuera de una nave, puestas sobre su traje.
// Cada función devuelve al astronauta en «ejes de piloto»: adelante = −z, arriba = +y, derecha = +x, con el origen en su centro de masa.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { orlan, emu, g4c, materiales } from './trajes.js';
export { materiales };

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); p.add(o); return o; };
const caja = (p, m, w, h, d, x, y, z, r = .02) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w/2.1, h/2.1, d/2.1)), m, p, x, y, z);
const cil = (p, m, r1, r2, l, x, y, z, eje = 'y', seg = 24) => { const o = mesh(new THREE.CylinderGeometry(r1, r2, l, seg), m, p, x, y, z); if (eje === 'z') o.rotation.x = PI/2; if (eje === 'x') o.rotation.z = PI/2; return o; };
const tubo = (p, m, pts, r, seg = 30) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q))), seg, r, 10), m, p);
function letrero(txt, w, h, col = '#1c2a4a', px = 90){ const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512*h/w); const g = c.getContext('2d'); g.fillStyle = col; g.font = `700 ${px}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, c.height/2 + 4); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map:t, transparent:true, roughness:.7, polygonOffset:true, polygonOffsetFactor:-2 })); return m; }

// chorro de gas frío: una nubecita blanca y corta, sin llama
const JV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
const JF = 'uniform float k; varying vec2 vUv; void main(){ float a = pow(vUv.y, 1.7)*k*.5*(.8 + .2*sin(vUv.x*37.7 + k*40.)); gl_FragColor = vec4(vec3(.93, .96, 1.), a); }';
function chorro(p, dir, len){ const g = new THREE.ConeGeometry(len*.27, len, 16, 1, true); g.translate(0, -len/2, 0); const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms:{ k:{ value:0 } }, vertexShader:JV, fragmentShader:JF, transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending }));
  o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()); o.visible = false; o.userData = { p:p.clone(), f:dir.clone().normalize().negate(), k:0 }; return o; }

// arma el conjunto: traje + equipo, girado para mirar a −z y con el centro de masa en el origen
function conjunto(t, eq, y0, z0){ const g = new THREE.Group(), c = new THREE.Group(); c.rotation.y = PI; c.position.set(0, -y0, z0); c.add(t.g, eq); g.add(c); return { g, c, P:t.P }; }
// toberas en las esquinas de una caja (en ejes de piloto): tres por esquina, una por eje
function esquinas(g, w, y0, y1, z0, z1, len, ejes = 'xyz'){ const js = []; for (const sx of [-1, 1]) for (const [y, sy] of [[y0, -1], [y1, 1]]) for (const [z, sz] of [[z0, -1], [z1, 1]]){ const p = V(sx*w, y, z); if (ejes.includes('x')) js.push(chorro(p, V(sx, 0, 0), len)); if (ejes.includes('y')) js.push(chorro(p, V(0, sy, 0), len)); if (ejes.includes('z')) js.push(chorro(p, V(0, 0, sz), len)); } g.add(...js); return js; }

// ---------- MMU (Estados Unidos, 1984) ----------
export function mmu(){
  const M = (materiales()), t = emu({ franja:true }), e = new THREE.Group(), W = M.pint, G = M.pint2;
  // torre trasera: cuerpo central hueco con dos columnas laterales
  caja(e, W, .5, 1.08, .16, 0, 1.24, -.56, .04); for (const s of [-1, 1]){ caja(e, W, .17, 1.24, .32, s*.345, 1.24, -.53, .035); caja(e, G, .13, .5, .02, s*.345, 1.42, -.695, .008); caja(e, G, .13, .4, .02, s*.345, .9, -.695, .008);
    for (const [y, z] of [[1.8, -.4], [1.8, -.66], [.68, -.4], [.68, -.66]]) for (const [dx, dy, dz] of [[s*.09, 0, 0], [0, y > 1 ? .062 : -.062, 0], [0, 0, z > -.5 ? .03 : -.03]]){ const n = mesh(new THREE.CylinderGeometry(.012, .017, .022, 12), M.acero, e, s*.345 + dx, y + dy, z + dz); n.quaternion.setFromUnitVectors(V(0, -1, 0), V(dx, dy, dz).normalize()); }
    // tanques forrados de kévlar
    cil(e, M.tanque, .115, .115, .56, s*.13, 1.24, -.71); for (const q of [-1, 1]){ const h = mesh(new THREE.SphereGeometry(.115, 24, 14), M.tanque, e, s*.13, 1.24 + q*.28, -.71); h.scale.y = .75; } cil(e, M.alu, .118, .118, .022, s*.13, 1.4, -.71); cil(e, M.alu, .118, .118, .022, s*.13, 1.08, -.71);
    // apoyabrazos con su mando
    caja(e, W, .1, .085, .82, s*.315, 1.035, -.03, .02); caja(e, G, .105, .05, .16, s*.315, 1.085, .33, .015); caja(e, M.negro, .05, .02, .1, s*.315, 1.118, .3, .006); cil(e, M.alu, .008, .008, .05, s*.3, 1.13, .44); caja(e, M.negro, .035, .055, .035, s*.3, 1.165, .44, .01);
    const l = mesh(new THREE.SphereGeometry(.018, 14, 10), new THREE.MeshBasicMaterial({ color:s < 0 ? 0xff5140 : 0x4dff88 }), e, s*.345, 1.885, -.42); l.castShadow = false; }
  caja(e, W, .62, .1, .2, 0, 1.83, -.55, .03); caja(e, G, .3, .26, .03, 0, 1.6, -.65, .01); caja(e, M.negro, .09, .07, .1, .0, 1.92, -.5, .012); cil(e, M.mirror, .022, .022, .03, 0, 1.92, -.44, 'z');
  for (const x of [-.12, .12]) tubo(e, M.alu, [[x, .74, -.62], [x*1.6, .66, -.6], [x*2.4, .72, -.55]], .009); caja(e, M.amar, .06, .03, .012, 0, 1.75, -.645, .004);
  const k = letrero('MMU', .2, .06, '#30343a', 150); k.position.set(0, 1.47, -.668); k.rotation.y = PI; e.add(k);
  const r = conjunto(t, e, 1.18, -.12), js = esquinas(r.g, .43, -.5, .64, .28, .56, .55); return { ...r, js, ojo:V(0, .54, -.1), gancho:null };
}

// ---------- 21KS / SPK (URSS, 1990) ----------
export function spk(){
  const M = (materiales()), t = orlan({ franja:'azul' }), e = new THREE.Group(), W = M.pint, G = M.pint2;
  // mochila ancha que abraza la del Orlan
  caja(e, W, .98, .98, .22, 0, 1.24, -.62, .07); for (const s of [-1, 1]){ caja(e, W, .2, .98, .44, s*.41, 1.24, -.46, .06); caja(e, G, .16, .34, .02, s*.41, 1.46, -.735, .008); caja(e, G, .16, .3, .02, s*.41, 1.0, -.735, .008);
    // racimos de toberas en las esquinas: 32 en total
    for (const y of [1.66, .82]){ caja(e, M.negro, .12, .12, .3, s*.45, y, -.5, .02); for (const z of [-.39, -.61]) for (const [dx, dy, dz] of [[s*.07, .025, 0], [s*.07, -.025, 0], [0, y > 1 ? .07 : -.07, 0], [0, 0, z > -.5 ? .05 : -.05]]){ const n = mesh(new THREE.CylinderGeometry(.013, .02, .03, 12), M.acero, e, s*.45 + dx, y + dy, z + dz); n.quaternion.setFromUnitVectors(V(0, -1, 0), V(dx, Math.abs(dy) > .05 ? dy : 0, dz).normalize()); } }
    // consolas bajo los brazos, con interruptores y palanca
    caja(e, W, .15, .13, .82, s*.36, 1.0, -.02, .035); caja(e, M.plasticGray, .13, .02, .34, s*.36, 1.07, .16, .006); for (let i = 0; i < 5; i++){ caja(e, i % 2 ? M.negro : M.alu, .014, .03, .014, s*.36 - .035 + (i % 3)*.035, 1.09, .05 + Math.floor(i/3)*.05, .004); } mesh(new THREE.CircleGeometry(.018, 18), new THREE.MeshBasicMaterial({ color:s < 0 ? 0x6dff9a : 0xffc24a }), e, s*.36, 1.082, .19).rotation.x = -PI/2;
    cil(e, M.alu, .009, .009, .06, s*.315, 1.1, .43); mesh(new THREE.CapsuleGeometry(.018, .05, 6, 14), M.negro, e, s*.315, 1.155, .43); caja(e, M.red, .035, .012, .012, s*.36, 1.09, .27, .003); }
  caja(e, W, .7, .14, .3, 0, 1.77, -.55, .05); caja(e, G, .5, .5, .03, 0, 1.22, -.735, .015); for (const x of [-.14, .14]){ cil(e, M.pint2, .085, .085, .5, x, .74, -.6, 'x'); }
  tubo(e, M.alu, [[-.36, .97, .4], [-.2, .92, .5], [0, .9, .53], [.2, .92, .5], [.36, .97, .4]], .012, 40); const k = letrero('СССР', .34, .1, '#c22a26', 170); k.position.set(0, 1.36, -.752); k.rotation.y = PI; e.add(k); const k2 = letrero('21КС', .16, .05, '#2b3036', 150); k2.position.set(0, 1.12, -.752); k2.rotation.y = PI; e.add(k2);
  // enganche del cable de seguridad
  mesh(new THREE.TorusGeometry(.03, .008, 10, 24), M.acero, e, 0, .88, .5);
  const r = conjunto(t, e, 1.16, -.14), js = esquinas(r.g, .52, -.4, .56, .25, .5, .6); return { ...r, js, ojo:V(0, .57, -.17), gancho:V(0, -.28, -.64) };
}

// ---------- SAFER (Estados Unidos, 1994): se pone debajo y a los lados de la mochila del traje ----------
export function safer(){
  const M = (materiales()), t = emu({ franja:true }), e = new THREE.Group(), W = M.pint; caja(e, W, .56, .2, .3, 0, .85, -.33, .03); caja(e, M.negro, .4, .05, .02, 0, .85, -.485, .006);
  for (const s of [-1, 1]){ caja(e, W, .075, .72, .22, s*.315, 1.2, -.33, .025); caja(e, M.pint2, .05, .5, .01, s*.315, 1.2, -.445, .004); for (const y of [1.54, .8]) for (const z of [-.24, -.42]){ const n = mesh(new THREE.CylinderGeometry(.008, .013, .02, 10), M.acero, e, s*.358, y, z); n.rotation.z = -s*PI/2; const n2 = mesh(new THREE.CylinderGeometry(.008, .013, .02, 10), M.acero, e, s*.315, y, z > -.3 ? -.212 : -.45); n2.rotation.x = z > -.3 ? -PI/2 : PI/2; } }
  caja(e, M.negro, .13, .08, .1, 0, 1.12, .5, .015); mesh(new THREE.PlaneGeometry(.08, .03), new THREE.MeshBasicMaterial({ color:0x9fe6b4 }), e, 0, 1.165, .5).rotation.x = -PI/2; cil(e, M.alu, .007, .007, .04, .03, 1.175, .52); caja(e, M.acero, .03, .035, .03, .03, 1.2, .52, .008); tubo(e, M.plasticGray, [[0, 1.08, .46], [.12, .96, .38], [.3, .86, .1], [.3, .84, -.2]], .012);
  const r = conjunto(t, e, 1.18, -.07), js = esquinas(r.g, .36, -.38, .36, .17, .36, .42); return { ...r, js, ojo:V(0, .54, -.1), gancho:null };
}

// ---------- Pistola HHMU (Gemini 4, 1965) ----------
export function pistola(){
  const M = (materiales()), t = g4c({ brazos:['mandos', 'mandos'] }), e = new THREE.Group(), gun = new THREE.Group();
  // paquete de oxígeno de emergencia en el pecho
  caja(e, M.gem, .24, .3, .11, 0, 1.24, .2, .03); caja(e, M.plasticGray, .12, .03, .02, 0, 1.36, .262, .006); cil(e, M.anoBlue, .02, .02, .04, -.07, 1.12, .25, 'z'); cil(e, M.anoRed, .02, .02, .04, .07, 1.12, .25, 'z');
  // pistola: mango, dos botellas de oxígeno, y un travesaño con dos toberas que tiran hacia adelante; otra, atrás, empuja
  caja(gun, M.negro, .035, .11, .05, 0, -.05, 0, .012); caja(gun, M.alu, .05, .045, .16, 0, .02, 0, .012); for (const s of [-1, 1]){ cil(gun, M.alu, .028, .028, .17, s*.045, .02, -.06, 'z'); mesh(new THREE.SphereGeometry(.028, 16, 10), M.alu, gun, s*.045, .02, -.145); tubo(gun, M.alu, [[0, .03, -.06], [s*.08, .04, -.12], [s*.2, .045, -.16], [s*.31, .045, -.17]], .009, 24); const n = cil(gun, M.acero, .008, .014, .04, s*.31, .045, -.15, 'z'); n.rotation.x = -PI/2; }
  cil(gun, M.acero, .014, .008, .05, 0, .02, -.17, 'z'); caja(gun, M.negro, .05, .05, .09, 0, .075, .0, .01); cil(gun, M.mirror, .014, .018, .02, 0, .075, -.05, 'z');
  const r = conjunto(t, e, 1.08, -.02); gun.position.set(.12, .1, -.52); r.g.add(gun);
  const js = [chorro(V(.31, .045, -.13), V(.18, 0, 1), .5), chorro(V(-.31, .045, -.13), V(-.18, 0, 1), .5), chorro(V(0, .02, -.2), V(0, 0, -1), .5)]; gun.add(...js); return { ...r, js, gun, ojo:V(0, .64, -.08), gancho:V(.02, .02, -.2) };
}
