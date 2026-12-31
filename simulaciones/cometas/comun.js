// Piezas comunes de las páginas de cometas: escena, pestañas, ficha, etiquetas y el núcleo en 3D.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { encuadrar, alCambiarPaneles } from '../comun/encuadre.js';
import { fbm, ruido, radio, relieve } from './nucleo.js';
import { regolito } from '../comun/regolito.js';
export const $ = (id) => document.getElementById(id), D2R = Math.PI/180, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const num = (v, d = 0) => v.toLocaleString('es-EC', { minimumFractionDigits:d, maximumFractionDigits:d, useGrouping:Math.abs(v) >= 1e4 });
export const kv = (o) => `<div class="kv">${Object.entries(o).map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>`;
export const fuentes = (L) => `<p class="src">Fuentes: ${L.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(' · ')}</p>`;
export const chico = () => innerWidth <= 900;

export function motor(){
  const cv = $('cv'), r = new THREE.WebGLRenderer({ canvas:cv, antialias:true, powerPreference:'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); addEventListener('liviano', () => r.setPixelRatio(Math.min(devicePixelRatio, 2))); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false;
  const cams = []; const ajusta = () => { r.setSize(innerWidth, innerHeight, false); cams.forEach(encuadra); };
  // la ficha tapa parte de la pantalla: se corre el encuadre hacia el lado libre
  function encuadra(c){ const w = innerWidth, h = innerHeight, min = $('card').classList.contains('min'); if (chico()) return encuadrar(c); c.zoom = 1; c.aspect = w/h; if (min) c.clearViewOffset(); else c.setViewOffset(w, h, 215, 0, w, h); c.updateProjectionMatrix(); }
  const camara = (fov, near, far) => { const c = new THREE.PerspectiveCamera(fov, 1, near, far); cams.push(c); encuadra(c); return c; };
  const orbita = (c, min, max) => { const o = new OrbitControls(c, cv); o.enableDamping = true; o.dampingFactor = .08; o.minDistance = min; o.maxDistance = max; o.enabled = false; return o; };
  addEventListener('resize', ajusta); $('mini').addEventListener('click', () => { const m = $('card').classList.toggle('min'); document.body.classList.toggle('cmin', m); rotulo(); ajusta(); }); const rotulo = () => $('mini').textContent = $('card').classList.contains('min') ? (chico() ? 'Leer la historia' : '+') : chico() ? 'Cerrar' : '–'; if (chico()){ $('card').classList.add('min'); document.body.classList.add('cmin'); } rotulo();
  // en el teléfono, un botón para quitar también los mandos y ver la escena entera
  if ($('ctl')){ const b = document.createElement('button'); b.type = 'button'; b.className = 'mini'; b.id = 'vermandos'; const pinta = () => { const no = document.body.classList.contains('sinctl'); b.textContent = no ? 'Mandos' : 'Ocultar mandos'; b.setAttribute('aria-expanded', !no); }; b.onclick = () => { document.body.classList.toggle('sinctl'); pinta(); }; pinta(); $('mini').before(b); }
  { const tp = document.querySelector('.top'); new ResizeObserver(() => document.body.style.setProperty('--topH', tp.offsetHeight + 'px')).observe(tp); } alCambiarPaneles(() => { if (chico()) cams.forEach(encuadra); }); ajusta();
  return { r, camara, orbita, ajusta };
}
export function pestanas(alCambiar){ const bs = [...document.querySelectorAll('#views [data-v]')], ids = bs.map(b => b.dataset.v); let act = null;
  const ir = (v, extra) => { act = v; bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); bs[ids.indexOf(v)].scrollIntoView({ block:'nearest', inline:'nearest' }); $('body').scrollTop = 0; history.replaceState(history.state, '', '#' + v); alCambiar(v, extra); };
  bs.forEach(b => b.onclick = () => ir(b.dataset.v)); const deHash = () => { const h = location.hash.slice(1); return ids.includes(h) ? h : null; }; addEventListener('hashchange', () => { const h = deHash(); if (h && h !== act) ir(h); }); return { ir, deHash, get act(){ return act; } }; }
export function ficha(k, h){ $('ckick').textContent = k; $('body').innerHTML = h; }
export function etiqueta(t, sub = ''){ const e = document.createElement('div'); e.className = 'lbl'; e.innerHTML = t + (sub ? `<i>${sub}</i>` : ''); $('labels').append(e); const q = V(0,0,0); return { e, pon(p, cam, ver = true, dx = 10, dy = -8){ q.copy(p).project(cam); const ok = ver && q.z < 1 && Math.abs(q.x) < 1.1 && Math.abs(q.y) < 1.1; e.style.display = ok ? 'block' : 'none'; if (ok) e.style.transform = `translate(${(q.x*.5 + .5)*innerWidth + dx}px,${(-q.y*.5 + .5)*innerHeight + dy}px)`; }, txt(s){ e.innerHTML = s; } }; }
export function estrellas(n = 2200, R = 5000){ const p = new Float32Array(n*3), c = new Float32Array(n*3); for (let i = 0; i < n; i++){ const u = Math.random()*2 - 1, t = Math.random()*6.283, s = Math.sqrt(1 - u*u), b = .25 + Math.random()**3*.75; p.set([R*s*Math.cos(t), R*u, R*s*Math.sin(t)], i*3); c.set([b, b, b*1.05], i*3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ size:1.6, sizeAttenuation:false, vertexColors:true, depthWrite:false })); o.frustumCulled = false; return o; }
export const brillo = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,64,64); return t = new THREE.CanvasTexture(c); }; })();

// textura de grano fino, para que de cerca no se vea liso
function grano(){ const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const a = i/N*6.2832, b = j/N*6.2832, v = 128 + 120*fbm(Math.cos(a)*3 + 5, Math.sin(a)*3 + Math.cos(b)*3, Math.sin(b)*3 + 2, 5) + (Math.random() - .5)*26; d.data.set([v, v, v, 255], (j*N + i)*4); } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
let _g = null; export const texGrano = () => _g || (_g = grano());
// material de roca: el grano se pega desde los tres lados (así no se estira en paredes y bordes) y también hunde un poco la luz
export function matRoca({ color = 0xffffff, rep = 1, alto = .02, vertices = false } = {}){
  const m = new THREE.MeshStandardMaterial({ color, roughness:1, metalness:0, vertexColors:vertices }); m.onBeforeCompile = (s) => { s.uniforms.tG = { value:texGrano() }; s.uniforms.uR = { value:rep }; s.uniforms.uA = { value:alto };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPr, vNr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPr = position; vNr = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPr, vNr; uniform sampler2D tG; uniform float uR, uA; float gR;
float gra(vec3 p, vec3 w){ return texture2D(tG, p.yz).r*w.x + texture2D(tG, p.zx).r*w.y + texture2D(tG, p.xy).r*w.z; }`)
      .replace('#include <map_fragment>', 'vec3 wR = pow(abs(normalize(vNr)), vec3(4.)); wR /= wR.x + wR.y + wR.z; gR = .55*gra(vPr*uR, wR) + .3*gra(vPr*uR*3.7 + .31, wR) + .15*gra(vPr*uR*13. + .7, wR); diffuseColor.rgb *= .35 + 1.3*gR;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1); vec2 dh = vec2(dFdx(gR), dFdy(gR))*uA; normal = normalize(abs(de)*normal - sign(de)*(dh.x*r1 + dh.y*r2)); }`); }; return m; }
// malla del núcleo: icosaedro llevado a la superficie de la forma + relieve
export function mallaNucleo(C, { detalle = 70, amp = [.09, .55], color = [0x8d857b, 0x5f5850], rep = .55, alto = .05 } = {}){
  const g = new THREE.IcosahedronGeometry(1, detalle), p = g.attributes.position, n = p.count, mem = new Map(), col = new Float32Array(n*3), c1 = new THREE.Color(color[0]), c2 = new THREE.Color(color[1]), c = new THREE.Color();
  for (let i = 0; i < n; i++){ const d = [p.getX(i), p.getY(i), p.getZ(i)], key = d.map(v => v.toFixed(5)).join(); let q = mem.get(key);
    if (!q){ const r = radio(C, d, C.max ?? 12), b = C.centro.map((v, k) => v + d[k]*r), h = relieve(C, b, amp), e = r + h; q = [...C.centro.map((v, k) => v + d[k]*e), h/amp[0], .5 + .5*ruido(b[0]*3.1, b[1]*3.1, b[2]*3.1)]; mem.set(key, q); }
    p.setXYZ(i, q[0], q[1], q[2]); c.copy(c2).lerp(c1, Math.min(1, Math.max(0, .5 + q[3]*.7))).multiplyScalar(.86 + .28*q[4]); col.set([c.r, c.g, c.b], i*3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('normal');
  { // normales suaves: los vértices repetidos comparten posición
    const N = new Map(), A = V(0,0,0), B = V(0,0,0), D = V(0,0,0), nor = new Float32Array(n*3), k = (i) => p.getX(i).toFixed(5) + p.getY(i).toFixed(5) + p.getZ(i).toFixed(5), ks = Array.from({ length:n }, (_, i) => k(i));
    for (let i = 0; i < n; i += 3){ A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1).sub(A); D.fromBufferAttribute(p, i + 2).sub(A); B.cross(D); for (let j = 0; j < 3; j++){ const s = N.get(ks[i + j]) || N.set(ks[i + j], V(0,0,0)).get(ks[i + j]); s.add(B); } } N.forEach(v => v.normalize()); for (let i = 0; i < n; i++){ const v = N.get(ks[i]); nor.set([v.x, v.y, v.z], i*3); } g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); }
  g.deleteAttribute('uv'); const m = new THREE.Mesh(g, matRoca({ rep, alto, vertices:true })); m.material.color.setScalar(1.5); m.castShadow = m.receiveShadow = true; return m;
}
// terreno de cerca, en metros. luna:[x, y, z] (de dónde viene el Sol) le pega el suelo real de la foto del Apolo 11
export function terreno(alto, { lado = 60, seg = 150, color = 0xb3a99b, rep = .13, luna = null } = {}){ const g = new THREE.PlaneGeometry(lado, lado, seg, seg); g.rotateX(-Math.PI/2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const m = new THREE.Mesh(g, luna ? regolito(matRoca({ color, rep, alto:.16 }), { sol:luna }) : matRoca({ color, rep, alto:.16 })); m.receiveShadow = m.castShadow = true; return m; }
export function roca(r, s = 1){ let g = new THREE.IcosahedronGeometry(r, 9); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, r*1e-3); const p = g.attributes.position; for (let i = 0; i < p.count; i++){ const v = V(p.getX(i), p.getY(i), p.getZ(i)), u = v.clone().divideScalar(r); v.multiplyScalar(1 + .5*fbm(u.x*1.5 + s*7, u.y*1.5 - s*3, u.z*1.5 + s, 5) - .2*Math.abs(ruido(u.x*2.6 + s, u.y*2.6, u.z*2.6))); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const m = new THREE.Mesh(g, matRoca({ color:0xb8ad9e, rep:.4, alto:.07 })); m.castShadow = m.receiveShadow = true; return m; }
export function arranca(paso){ let a = performance.now(); (function f(b){ requestAnimationFrame(f); const dt = Math.max(0, Math.min(.05, (b - a)/1000)); a = b; paso(dt, b/1000); })(a); }
