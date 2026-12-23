// Motor compartido de los recorridos 3D de los sitios de lanzamiento (Baikonur, Cabo Cañaveral…).
// Cada sitio aporta sus datos (SITE, PLACES, CFG, exclusiones) y sus modelos; todo lo demás —terreno real por teselas,
// edificios de OpenStreetMap, luz del día, cámara, paseo a pie, recorridos guiados e interfaz— vive aquí una sola vez.
import * as THREE from 'three';
import { sombraPerezosa } from '../comun/gpu.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';


const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, f) => a + (b - a) * f;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
const R_E = 6378137;
export const KM = R_E * DEG;                                    // metros por grado de latitud
export const distM = (la1, lo1, la2, lo2) => Math.hypot((la1 - la2) * KM, (lo1 - lo2) * KM * Math.cos(la1 * DEG));
export { DEG, R_E, clamp, lerp, smooth };
const nf0 = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 0 });

export function iniciarSitio({ SITE, PLACES, CFG, EXCL = [], EXCL_RE = /(?!)/ }) {
const PLACE = Object.fromEntries(PLACES.map(p => [p.id, p]));
// =====================================================================
// 2. Escena, geodesia y luz
// =====================================================================
const canvas = $('#gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#load-msg').textContent = 'Este navegador no pudo iniciar WebGL, que la simulación necesita para dibujar en 3D.';
  throw e;
}
const PIXEL_RATIO = Math.min(devicePixelRatio || 1, 2);
renderer.setPixelRatio(PIXEL_RATIO);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const maxAniso = renderer.capabilities.getMaxAnisotropy();

// capas de render: escena → brillo (bloom) → mapeo de tonos ACES y sRGB
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: renderer.capabilities.isWebGL2 ? 4 : 0 }));
const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.55, 0.9);
composer.addPass(renderPass); composer.addPass(bloomPass); composer.addPass(new OutputPass());

const LOGV = '#include <common>\n#include <logdepthbuf_pars_vertex>\n';
const LOGF = '#include <logdepthbuf_pars_fragment>\n';
// ---------- geodesia: marco local del pad (x este, y arriba, z sur; metros) ----------
const latR = SITE.lat * DEG, lonR = SITE.lon * DEG;
const S3 = [Math.cos(latR) * Math.cos(lonR), Math.sin(latR), -Math.cos(latR) * Math.sin(lonR)];
const E3 = [-Math.sin(lonR), 0, -Math.cos(lonR)];
const N3 = [S3[1] * E3[2] - S3[2] * E3[1], S3[2] * E3[0] - S3[0] * E3[2], S3[0] * E3[1] - S3[1] * E3[0]];
function geoGlobal(lat, lon, h) { const a = lat * DEG, b = lon * DEG, r = R_E + h; return [r * Math.cos(a) * Math.cos(b), r * Math.sin(a), -r * Math.cos(a) * Math.sin(b)]; }
const SITE_G = geoGlobal(SITE.lat, SITE.lon, 0);
function geoToLocalArr(lat, lon, h, out = [0, 0, 0]) {
  const p = geoGlobal(lat, lon, h), dx = p[0] - SITE_G[0], dy = p[1] - SITE_G[1], dz = p[2] - SITE_G[2];
  out[0] = dx * E3[0] + dy * E3[1] + dz * E3[2];
  out[1] = dx * S3[0] + dy * S3[1] + dz * S3[2];
  out[2] = -(dx * N3[0] + dy * N3[1] + dz * N3[2]);
  return out;
}
const geoToLocal = (lat, lon, h = 0) => new THREE.Vector3(...geoToLocalArr(lat, lon, h));
const globalToLocalDir = v => new THREE.Vector3(v.x * E3[0] + v.y * E3[1] + v.z * E3[2], v.x * S3[0] + v.y * S3[1] + v.z * S3[2], -(v.x * N3[0] + v.y * N3[1] + v.z * N3[2]));
const TOD = CFG.tod;
let todKey = 'dia';
const SUN3 = new THREE.Vector3(), SUN_LOCAL = new THREE.Vector3();
let SUN_EL = 0, DAY = 1;
function computeSun(key) {
  // hora solar = hora del reloj + (longitud − meridiano del huso)/15 + ecuación del tiempo
  const decl = CFG.decl, solar = TOD[key].hour + (SITE.lon - CFG.tzMer) / 15 + CFG.eot / 60;
  const H = (solar - 12) * 15;
  const lat = decl * DEG, lon = (SITE.lon - H) * DEG;
  SUN3.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).normalize();
  SUN_LOCAL.copy(globalToLocalDir(SUN3)).normalize();
  SUN_EL = Math.asin(SUN_LOCAL.y) / DEG;
  DAY = smooth(-4, 20, SUN_EL);
}
computeSun(todKey);
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function makeDotTex() {
  return canvasTex(64, 64, g => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
}
const dotTex = makeDotTex();
const TEX_BODY = canvasTex(256, 1024, (g, w, h) => {
  const R = rng(31);
  g.fillStyle = '#eef0ee'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '120,120,115'},${R() * 0.035})`; g.fillRect(R() * w, R() * h, 2 + R() * 6, 1 + R() * 3); }
  // soldaduras circunferenciales de los tanques
  for (let y = 0; y < h; y += 46) { g.fillStyle = 'rgba(90,92,95,.22)'; g.fillRect(0, y, w, 1); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, y + 1, w, 1); }
  // canaleta de cables (sombra)
  g.fillStyle = 'rgba(70,72,78,.16)'; g.fillRect(w * 0.245, 0, 6, h);
  // escarcha del oxígeno líquido en la mitad superior del tanque
  const fr = g.createLinearGradient(0, h * 0.18, 0, h * 0.5); fr.addColorStop(0, 'rgba(255,255,255,0)'); fr.addColorStop(0.5, 'rgba(250,252,255,.35)'); fr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fr; g.fillRect(0, h * 0.18, w, h * 0.32);
});
TEX_BODY.wrapS = THREE.RepeatWrapping;
const TEX_CARBON = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#17181b'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { g.fillStyle = ((x + y) / 4) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.12)'; g.fillRect(x, y, 4, 4); }
});
TEX_CARBON.wrapS = TEX_CARBON.wrapT = THREE.RepeatWrapping; TEX_CARBON.repeat.set(6, 3);
TEX_BODY.anisotropy = maxAniso;
// ---------- relieve y rugosidad del casco (mapas de normales calculados, sin imágenes) ----------
// La luz responde a las soldaduras, los refuerzos y las abolladuras del tanque; la escarcha es mate y la pintura, satinada.
function heightToNormal(w, h, height, strength = 2.0) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const im = g.createImageData(w, h), d = im.data;
  const H = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] = height(x, y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const l = H[y * w + (x + w - 1) % w], r = H[y * w + (x + 1) % w], u = H[((y + h - 1) % h) * w + x], dn = H[((y + 1) % h) * w + x];
    const nx = (l - r) * strength, ny = (dn - u) * strength, k = 1 / Math.hypot(nx, ny, 1), i = (y * w + x) * 4;
    d[i] = 128 + nx * k * 127; d[i + 1] = 128 + ny * k * 127; d[i + 2] = 128 + k * 127; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; return t;
}
const hullNoise = rng(77), dents = Array.from({ length: 40 }, () => [hullNoise() * 256, hullNoise() * 1024, 6 + hullNoise() * 14, (hullNoise() - 0.5) * 0.5]);
const TEX_BODY_N = heightToNormal(256, 1024, (x, y) => {
  let z = 0;
  const wy = y % 46; z -= wy < 2 ? 0.9 : wy < 4 ? 0.35 : 0;                                   // soldaduras circunferenciales (surco)
  const sx = x % 32; z += sx < 2 ? 0.25 : 0;                                                   // refuerzos longitudinales
  if (Math.abs(x - 64) < 4) z += 0.8; else if (Math.abs(x - 64) < 6) z += 0.3;                // canaleta de cables en relieve
  for (const [cx, cy, r, a] of dents) { const dd = Math.hypot(x - cx, y - cy); if (dd < r) z += a * (1 - dd / r) * (1 - dd / r); }  // abolladuras suaves
  return z;
}, 1.6);
const TEX_BODY_R = canvasTex(64, 256, (g, w, h) => {
  g.fillStyle = '#6c6c6c'; g.fillRect(0, 0, w, h);                                             // pintura satinada
  const fr = g.createLinearGradient(0, h * 0.18, 0, h * 0.5); fr.addColorStop(0, 'rgba(230,230,230,0)'); fr.addColorStop(0.5, 'rgba(230,230,230,.9)'); fr.addColorStop(1, 'rgba(230,230,230,0)');
  g.fillStyle = fr; g.fillRect(0, h * 0.18, w, h * 0.32);                                      // escarcha: mate
  g.fillStyle = 'rgba(40,40,40,.5)'; g.fillRect(w * 0.245, 0, 2, h);                           // canaleta: más brillante
}, false);
TEX_BODY_R.wrapS = THREE.RepeatWrapping;
const TEX_CARBON_N = heightToNormal(64, 64, (x, y) => (((x >> 2) + (y >> 2)) % 2 ? 0.5 : 0) + 0.25 * Math.sin(x * 1.57) * Math.sin(y * 1.57), 1.2);
TEX_CARBON_N.repeat.set(6, 3);
const L = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(50, 1, 0.5, 4e6), boostPos: new THREE.Vector3() };
const QS = new URLSearchParams(location.search);
{
  const sc = L.scene;
  sc.fog = new THREE.FogExp2(0x9fb3cc, 0.00002);
  L.hemi = new THREE.HemisphereLight(0xbfd4ff, 0x40382c, 0.7); sc.add(L.hemi);
  L.sun = new THREE.DirectionalLight(0xffffff, 3); sc.add(L.sun); sc.add(L.sun.target);
  L.sun.castShadow = true;
  L.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(L.sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 4000 });
  L.sun.shadow.bias = -0.0004; L.sun.shadow.normalBias = 0.6; sombraPerezosa(sc, L.sun);
  L.plumeLight = new THREE.PointLight(0xff9a4a, 0, 0, 2); sc.add(L.plumeLight);
  L.flood = [];

  // cielo: dispersión aproximada (Rayleigh en el cenit, Mie alrededor del Sol), se oscurece con la altitud
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN_LOCAL }, uAlt: { value: 0 }, uDay: { value: 1 } },
    vertexShader: LOGV + `varying vec3 vD; void main(){ vD = normalize(position); vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader: LOGF + `uniform vec3 uSun; uniform float uAlt; uniform float uDay; varying vec3 vD;
      void main(){
        #include <logdepthbuf_fragment>
        vec3 d = normalize(vD); float mu = dot(d, uSun);
        float k = smoothstep(9000.0, 70000.0, uAlt);
        float hor = -0.012 - 0.075*k;
        float el = d.y - hor;
        vec3 zen = mix(vec3(0.035,0.055,0.15), vec3(0.09,0.22,0.6), uDay);
        vec3 horc = mix(vec3(0.42,0.27,0.24), vec3(0.58,0.68,0.84), uDay);
        float t = pow(clamp(el*2.4, 0.0, 1.0), 0.42);
        vec3 col = mix(horc, zen, t);
        float az = max(dot(normalize(vec3(d.x,0.0,d.z) + 1e-5), normalize(vec3(uSun.x,0.0,uSun.z) + 1e-5)), 0.0);
        col += vec3(1.0,0.48,0.2) * pow(az, 5.0) * (1.0 - uDay*0.8) * exp(-max(el,0.0)*7.0) * 1.1;
        col += vec3(1.0,0.82,0.6) * pow(max(mu,0.0), 18.0) * (0.25 + 0.35*uDay);
        col += vec3(1.0,0.92,0.8) * smoothstep(0.99986, 0.99993, mu) * 60.0;
        col = mix(col, vec3(0.0), k*smoothstep(-0.01, 0.2, el));
        float band = exp(-pow(el/0.018, 2.0))*k;
        col += vec3(0.25,0.5,1.0)*band*0.55*uDay + vec3(1.0,0.45,0.2)*band*(1.0-uDay)*0.5;
        if (el < 0.0) col = mix(horc*0.55, vec3(0.03,0.035,0.045), clamp(-el*10.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  });
  L.sky = new THREE.Mesh(new THREE.SphereGeometry(3e6, 64, 32), skyMat); L.sky.renderOrder = -10; L.sky.frustumCulled = false; sc.add(L.sky);

  // Tierra de respaldo (más allá de las teselas, o si no cargan): esfera real con la textura global
  {
    // primero el mapa de 2 048 px (liviano); unos segundos después de arrancar se cambia por el de 4 096 px
    const tex = new THREE.TextureLoader().load(new URL('../tex/tierra-dia.webp', import.meta.url).href); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
    addEventListener('load', () => setTimeout(() => new THREE.TextureLoader().load(new URL('../puerto-espacial-guayaquil/tierra.webp', import.meta.url).href, hi => { tex.dispose(); tex.image = hi.image; tex.needsUpdate = true; }), 6000));
    const m = new THREE.Mesh(new THREE.SphereGeometry(R_E - 90, 360, 180), new THREE.MeshLambertMaterial({ map: tex }));
    m.matrixAutoUpdate = false;
    const rot = new THREE.Matrix4().set(E3[0], E3[1], E3[2], 0, S3[0], S3[1], S3[2], 0, -N3[0], -N3[1], -N3[2], 0, 0, 0, 0, 1);
    m.matrix.copy(rot.multiply(new THREE.Matrix4().makeTranslation(-SITE_G[0], -SITE_G[1], -SITE_G[2])));
    m.matrixWorldNeedsUpdate = true; m.renderOrder = -2;
    sc.add(m); L.fallbackEarth = m;
  }
}
// iluminación ambiental (PMREM) a partir de un cielo sintético, se rehace al cambiar la hora
const pmrem = new THREE.PMREMGenerator(renderer);
function buildEnv() {
  const w = 128, h = 64, data = new Uint16Array(w * h * 4), c = new THREE.Color();
  const zen = new THREE.Color().lerpColors(new THREE.Color(0.03, 0.05, 0.13), new THREE.Color(0.12, 0.27, 0.65), DAY);
  const hor = new THREE.Color().lerpColors(new THREE.Color(0.38, 0.24, 0.2), new THREE.Color(0.62, 0.7, 0.82), DAY);
  const gnd = new THREE.Color().lerpColors(new THREE.Color(0.03, 0.03, 0.035), new THREE.Color(0.16, 0.15, 0.12), DAY);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const el = (0.5 - (j + 0.5) / h) * Math.PI, az = (i + 0.5) / w * Math.PI * 2;
    const d = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    if (el > 0) c.lerpColors(hor, zen, Math.pow(Math.min(1, el * 1.6), 0.5)); else c.lerpColors(hor, gnd, Math.min(1, -el * 6));
    const glow = Math.pow(Math.max(0, d.dot(SUN_LOCAL)), 8) * (0.6 + 0.6 * DAY);
    const k = (j * w + i) * 4;
    data[k] = THREE.DataUtils.toHalfFloat(c.r + glow); data[k + 1] = THREE.DataUtils.toHalfFloat(c.g + glow * 0.8); data[k + 2] = THREE.DataUtils.toHalfFloat(c.b + glow * 0.6); data[k + 3] = THREE.DataUtils.toHalfFloat(1);
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.HalfFloatType); tex.mapping = THREE.EquirectangularReflectionMapping; tex.needsUpdate = true;
  const rt = pmrem.fromEquirectangular(tex); tex.dispose();
  if (L.envRT) L.envRT.dispose();
  L.envRT = rt; L.scene.environment = rt.texture;
}
const LIGHTS = []; // luces de las plataformas (se encienden de noche)
function applyTimeOfDay() {
  computeSun(todKey);
  const sun = L.sun, dusk = 1 - DAY;
  sun.color.setRGB(1, 0.93 - 0.35 * dusk, 0.85 - 0.6 * dusk);
  sun.intensity = 0.15 + 3.0 * smooth(-1, 25, SUN_EL);
  sun.castShadow = SUN_EL > 3;
  L.hemi.intensity = 0.18 + 0.6 * DAY;
  L.hemi.color.setRGB(0.55 + 0.2 * DAY, 0.6 + 0.2 * DAY, 0.85 + 0.15 * DAY);
  L.sky.material.uniforms.uDay.value = DAY;
  L.scene.fog.color.setRGB(0.2 + 0.42 * DAY, 0.19 + 0.51 * DAY, 0.24 + 0.58 * DAY);
  renderer.toneMappingExposure = 0.86 + 0.55 * dusk;
  buildEnv();
  BLD.mats.forEach(m => { m.emissiveIntensity = 0.03 + 1.0 * dusk; });
  const night = smooth(4, -3, SUN_EL);
  LIGHTS.forEach(f => { if (f.light) f.light.intensity = night * f.max; if (f.sprite) f.sprite.material.opacity = f.always ? 0.35 + 0.65 * night : night; });
}

// =====================================================================
// 3. Terreno real (imágenes satelitales + relieve SRTM)
// =====================================================================
// ---------- terreno real: imágenes satelitales + relieve SRTM en un árbol de teselas ----------
// Las teselas siguen la cuadrícula Web Mercator (como los mapas web). Cada tesela es una malla
// con su relieve real; su textura es la foto satelital de esa misma tesela.
const TILE_SRC = QS.get('tiles') === 'local' ? {
  img: [(z, x, y) => `mock/img/${z}/${x}/${y}.jpg`],
  dem: (z, x, y) => `mock/dem/${z}/${x}/${y}.png`,
} : {
  img: [
    (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
    (z, x, y) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/${z}/${y}/${x}.jpg`,
  ],
  dem: (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`,
};
const tile2lon = (x, z) => x / 2 ** z * 360 - 180;
const tile2lat = (y, z) => Math.atan(Math.sinh(Math.PI - 2 * Math.PI * y / 2 ** z)) / DEG;
const lon2tx = (lon, z) => (lon + 180) / 360 * 2 ** z;
const lat2ty = (lat, z) => (1 - Math.log(Math.tan(lat * DEG) + 1 / Math.cos(lat * DEG)) / Math.PI) / 2 * 2 ** z;
const DEM_MAX_Z = 13, IMG_MAX_Z = 17;

const NET = { active: 0, max: 10, q: [] };
function enqueue(job) { NET.q.push(job); pump(); }
function pump() {
  if (NET.q.length > 1) NET.q.sort((a, b) => a.prio() - b.prio());
  while (NET.active < NET.max && NET.q.length) {
    const j = NET.q.shift();
    if (j.cancelled && j.cancelled()) continue;
    NET.active++;
    j.run().catch(() => {}).finally(() => { NET.active--; pump(); });
  }
}
function loadImg(url, ms = 20000) {
  return new Promise((res, rej) => {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
    const to = setTimeout(() => { im.src = ''; rej(new Error('tiempo')); }, ms);
    im.onload = () => { clearTimeout(to); res(im); }; im.onerror = () => { clearTimeout(to); rej(new Error('error')); };
    im.src = url;
  });
}
const TER = { group: new THREE.Group(), roots: [], count: 0, ready: 0, imgOk: 0, imgFail: 0, demOk: 0, demFail: 0, srcIdx: 0, nearReady: false };
L.scene.add(TER.group);
const demCache = new Map();
const demCanvas = document.createElement('canvas'); demCanvas.width = demCanvas.height = 256;
const demCtx = demCanvas.getContext('2d', { willReadFrequently: true });
function getDem(z, x, y) {
  const key = `${z}/${x}/${y}`;
  if (!demCache.has(key)) demCache.set(key, loadImg(TILE_SRC.dem(z, x, y)).then(im => {
    demCtx.clearRect(0, 0, 256, 256); demCtx.drawImage(im, 0, 0);
    const d = demCtx.getImageData(0, 0, 256, 256).data, h = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) h[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
    TER.demOk++; return h;
  }).catch(() => { TER.demFail++; return null; }));
  return demCache.get(key);
}
function sampleDem(h, px, py) {
  px = clamp(px - 0.5, 0, 255); py = clamp(py - 0.5, 0, 255);
  const x0 = Math.floor(px), y0 = Math.floor(py), x1 = Math.min(255, x0 + 1), y1 = Math.min(255, y0 + 1), fx = px - x0, fy = py - y0;
  return (h[y0 * 256 + x0] * (1 - fx) + h[y0 * 256 + x1] * fx) * (1 - fy) + (h[y1 * 256 + x0] * (1 - fx) + h[y1 * 256 + x1] * fx) * fy;
}
// altura del terreno (m) en una coordenada, con los datos de relieve más finos (promesa)
async function elevationAt(lat, lon) {
  const z = DEM_MAX_Z, fx = lon2tx(lon, z), fy = lat2ty(lat, z), x = Math.floor(fx), y = Math.floor(fy);
  const h = await getDem(z, x, y); if (!h) return 0;
  return Math.max(0, sampleDem(h, (fx - x) * 256, (fy - y) * 256));
}

// material del terreno: agua con brillo especular (zonas a nivel del mar), resto mate
function terrainMat(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex || null, vertexColors: !tex, roughness: 0.96, metalness: 0, envMapIntensity: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float wet;\nvarying float vWet;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWet = wet;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWet;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.16, vWet);');
  };
  m.customProgramCacheKey = () => tex ? 'ter-img' : 'ter-col';
  return m;
}
const FALLBACK_COL = (h, wet) => wet ? [0.07, 0.12, 0.2] : h < 400 ? [0.16, 0.25, 0.12] : h < 2500 ? [0.22, 0.24, 0.14] : h < 4300 ? [0.32, 0.29, 0.22] : [0.85, 0.87, 0.9];
const _ga = [0, 0, 0];
class Tile {
  constructor(z, x, y) {
    this.z = z; this.x = x; this.y = y;
    this.lon0 = tile2lon(x, z); this.lon1 = tile2lon(x + 1, z); this.latN = tile2lat(y, z); this.latS = tile2lat(y + 1, z);
    const latC = tile2lat(y + 0.5, z), lonC = (this.lon0 + this.lon1) / 2;
    this.center = geoToLocal(latC, lonC, 0);
    this.size = (this.lon1 - this.lon0) * DEG * R_E * Math.cos(latC * DEG);
    const ang = this.size / R_E;
    this.radius = this.size * 0.72 + R_E * (1 - Math.cos(ang * 0.72)) + 6500 * (z < 11 ? 1 : 0.3);
    const dSite = Math.hypot(this.center.x, this.center.z);
    this.maxZ = dSite < 24e3 ? IMG_MAX_Z : dSite < 60e3 ? 15 : dSite < 200e3 ? 12 : 9;
    this.state = 'idle'; this.mesh = null; this.children = null; this.split = false; this.unsplitAt = 0; this.prio = 1e9;
    TER.count++;
  }
  load() {
    this.state = 'loading';
    enqueue({ prio: () => this.prio, cancelled: () => this.disposed, run: async () => {
      const ez = Math.min(this.z, DEM_MAX_Z), sh = this.z - ez, ex = this.x >> sh, ey = this.y >> sh;
      const imgP = (async () => {
        for (let k = 0; k < TILE_SRC.img.length; k++) {
          const idx = (TER.srcIdx + k) % TILE_SRC.img.length;
          try { const im = await loadImg(TILE_SRC.img[idx](this.z, this.x, this.y)); TER.imgOk++; return im; }
          catch (e) { TER.imgFail++; if (TER.imgOk === 0 && TER.imgFail > 6 && idx === TER.srcIdx) TER.srcIdx = (TER.srcIdx + 1) % TILE_SRC.img.length; }
        }
        return null;
      })();
      const [dem, im] = await Promise.all([getDem(ez, ex, ey), imgP]);
      if (this.disposed) return;
      this.build(dem, im, ez, ex, ey);
      this.state = 'ready'; TER.ready++;
    } });
  }
  build(dem, im, ez, ex, ey) {
    const N = this.z <= 8 ? 40 : this.z <= 12 ? 32 : 24, NV = (N + 1) * (N + 1), NS = 4 * N;
    const pos = new Float32Array((NV + NS + 4) * 3), uv = new Float32Array((NV + NS + 4) * 2), wet = new Float32Array(NV + NS + 4);
    const col = im ? null : new Float32Array((NV + NS + 4) * 3);
    const c = this.center, near = Math.hypot(c.x, c.z) < 3000 + this.size;
    for (let j = 0; j <= N; j++) {
      const ty = this.y + j / N, lat = tile2lat(ty, this.z);
      for (let i = 0; i <= N; i++) {
        const lon = this.lon0 + (this.lon1 - this.lon0) * i / N;
        let h = 0;
        if (dem) h = sampleDem(dem, (lon2tx(lon, ez) - ex) * 256, (lat2ty(lat, ez) - ey) * 256);
        const w = h < 0.3 ? 1 : 0; h = Math.max(h, 0);
        geoToLocalArr(lat, lon, h, _ga);
        const k = j * (N + 1) + i;
        pos[k * 3] = _ga[0] - c.x; pos[k * 3 + 1] = _ga[1] - c.y; pos[k * 3 + 2] = _ga[2] - c.z;
        uv[k * 2] = i / N; uv[k * 2 + 1] = 1 - j / N; wet[k] = w;
        if (col) col.set(FALLBACK_COL(h, w), k * 3);
      }
    }
    const idx = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, d = a + N + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
    // faldones: tapan las grietas entre teselas de distinto detalle
    const drop = Math.max(25, this.size * 0.012), edge = [];
    for (let i = 0; i < N; i++) edge.push(i); for (let j = 0; j < N; j++) edge.push(j * (N + 1) + N);
    for (let i = N; i > 0; i--) edge.push(N * (N + 1) + i); for (let j = N; j > 0; j--) edge.push(j * (N + 1));
    edge.forEach((src, e) => {
      const k = NV + e; pos[k * 3] = pos[src * 3]; pos[k * 3 + 1] = pos[src * 3 + 1] - drop; pos[k * 3 + 2] = pos[src * 3 + 2];
      uv[k * 2] = uv[src * 2]; uv[k * 2 + 1] = uv[src * 2 + 1]; wet[k] = wet[src]; if (col) { col[k * 3] = col[src * 3]; col[k * 3 + 1] = col[src * 3 + 1]; col[k * 3 + 2] = col[src * 3 + 2]; }
    });
    for (let e = 0; e < edge.length; e++) { const a = edge[e], b = edge[(e + 1) % edge.length], a2 = NV + e, b2 = NV + (e + 1) % edge.length; idx.push(a, b, a2, b, b2, a2); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('wet', new THREE.BufferAttribute(wet, 1));
    if (col) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingSphere();
    let tex = null;
    if (im) { tex = new THREE.Texture(im); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.needsUpdate = true; }
    const mesh = new THREE.Mesh(geo, terrainMat(tex));
    mesh.position.copy(c); mesh.receiveShadow = true; mesh.visible = false; mesh.renderOrder = -1;
    mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    this.mesh = mesh; this.tex = tex; TER.group.add(mesh);
  }
  makeChildren() {
    const z = this.z + 1, x = this.x * 2, y = this.y * 2;
    this.children = [new Tile(z, x, y), new Tile(z, x + 1, y), new Tile(z, x, y + 1), new Tile(z, x + 1, y + 1)];
  }
  dispose() {
    this.disposed = true;
    if (this.children) { this.children.forEach(c => c.dispose()); this.children = null; }
    if (this.mesh) { TER.group.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); if (this.tex) this.tex.dispose(); this.mesh = null; }
    if (this.state === 'ready') TER.ready--;
    TER.count--;
  }
}
{
  const z = 5, x0 = Math.floor(lon2tx(SITE.lon - 12, z)), x1 = Math.floor(lon2tx(SITE.lon + 12, z)), y0 = Math.floor(lat2ty(SITE.lat + 12, z)), y1 = Math.floor(lat2ty(SITE.lat - 12, z));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) TER.roots.push(new Tile(z, x, y));
}
const _frus = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere();
function hideTree(t) { if (t.mesh) t.mesh.visible = false; if (t.children) t.children.forEach(hideTree); }
function updateTerrain(cam) {
  cam.updateMatrixWorld();
  _pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _frus.setFromProjectionMatrix(_pm);
  const pxPerRad = H / (2 * Math.tan(cam.fov * DEG / 2)), cp = cam.position, now = performance.now();
  const visit = t => {
    const d = Math.max(1, t.center.distanceTo(cp) - t.radius);
    t.prio = d / t.size;
    if (t.state === 'idle') t.load();
    _sph.set(t.center, t.radius);
    const inView = _frus.intersectsSphere(_sph);
    const px = t.size / d * pxPerRad;
    const want = t.z < t.maxZ && (inView || d < t.size * 0.5) && px > (t.split ? 340 : 440) && (t.children || TER.count < 900); // el tope solo frena tiles nuevos: así no se deshace lo ya cargado (parpadeo)
    if (want) {
      if (!t.children) t.makeChildren();
      t.unsplitAt = 0;
      const allReady = t.children.every(c => c.state === 'ready');
      if (allReady) { if (t.mesh) t.mesh.visible = false; t.split = true; t.children.forEach(visit); return; }
      t.children.forEach(c => { c.prio = Math.max(1, c.center.distanceTo(cp) - c.radius) / c.size; if (c.state === 'idle') c.load(); hideTree(c); });
      if (t.mesh) t.mesh.visible = true;
      t.split = false; return;
    }
    t.split = false;
    if (t.mesh) t.mesh.visible = true;
    if (t.children) { t.children.forEach(hideTree); if (!t.unsplitAt) t.unsplitAt = now; else if (now - t.unsplitAt > 3000) { t.children.forEach(c => c.dispose()); t.children = null; } }
  };
  TER.roots.forEach(visit);
}

// =====================================================================
// 4. Edificios reales de OpenStreetMap (descargados en vivo desde Overpass)
// =====================================================================
const BLD = { mats: [], group: new THREE.Group(), count: 0, skipped: 0 };
L.scene.add(BLD.group);
// fachadas: tres tipos (vivienda, torre de vidrio, casa). Cada textura cubre 4 vanos × 4 pisos; la versión
// nocturna usa las mismas ventanas, así las luces caen dentro de los marcos.
const FAC = { res: { bay: 3.4, floor: 3.0 }, glass: { bay: 3.0, floor: 3.7 }, house: { bay: 3.6, floor: 3.0 } };
function makeFacades(type) {
  const S = 512, cw = S / 4, ch = S / 4, R = rng(type === 'res' ? 11 : type === 'glass' ? 12 : 13), wins = [];
  const day = document.createElement('canvas'), night = document.createElement('canvas'); day.width = day.height = night.width = night.height = S;
  const g = day.getContext('2d'), n = night.getContext('2d');
  n.fillStyle = '#000'; n.fillRect(0, 0, S, S);
  if (type === 'glass') {
    // muro cortina: paneles de vidrio con reflejo del cielo, montantes metálicos y franja opaca en cada losa
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
      const x = c * cw / 2, y = r * ch, k = 0.85 + R() * 0.25;
      const gr = g.createLinearGradient(x, y, x + cw / 2, y + ch);
      gr.addColorStop(0, `rgb(${138 * k | 0},${152 * k | 0},${162 * k | 0})`); gr.addColorStop(1, `rgb(${58 * k | 0},${66 * k | 0},${74 * k | 0})`);
      g.fillStyle = gr; g.fillRect(x, y, cw / 2, ch);
      wins.push([x + 3, y + ch * 0.18, cw / 2 - 6, ch * 0.78]);
    }
    for (let r = 0; r < 4; r++) { g.fillStyle = '#3d4650'; g.fillRect(0, r * ch, S, ch * 0.16); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, r * ch + ch * 0.16, S, 2); }
    g.fillStyle = '#c9ced3'; for (let c = 0; c <= 8; c++) g.fillRect(c * cw / 2 - 2, 0, 4, S);
  } else {
    // muro pintado (blanco: el color de cada edificio lo pone el color de vértice) con suciedad suave
    g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '90,85,80'},${R() * 0.05})`; g.fillRect(R() * S, R() * S, 2 + R() * 10, 1 + R() * 6); }
    for (let r = 0; r < 4; r++) {
      // losa de entrepiso
      g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, r * ch + ch - 7, S, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, r * ch + ch - 8, S, 1);
      for (let c = 0; c < 4; c++) {
        if (type === 'house' && R() < 0.25) continue;
        const ww = type === 'house' ? cw * 0.38 : cw * 0.5, wh = ch * (type === 'house' ? 0.5 : 0.48);
        const x = c * cw + (cw - ww) / 2, y = r * ch + ch * 0.2;
        // vano: marco, vidrio oscuro con reflejo, alféizar y sombra del dintel
        g.fillStyle = 'rgba(60,58,55,.35)'; g.fillRect(x - 4, y - 4, ww + 8, wh + 10);
        g.fillStyle = '#e9e9e6'; g.fillRect(x - 2, y - 2, ww + 4, wh + 4);
        const gl = g.createLinearGradient(0, y, 0, y + wh); const cur = R() < 0.35;
        gl.addColorStop(0, cur ? '#8f8a80' : '#6f8191'); gl.addColorStop(0.45, cur ? '#6c675f' : '#3a4651'); gl.addColorStop(1, cur ? '#5a554e' : '#27313a');
        g.fillStyle = gl; g.fillRect(x, y, ww, wh);
        g.fillStyle = '#d8d8d4'; g.fillRect(x + ww / 2 - 1.5, y, 3, wh); g.fillRect(x, y + wh * 0.38, ww, 3);
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, ww, 4);
        g.fillStyle = '#fafaf8'; g.fillRect(x - 5, y + wh + 2, ww + 10, 4);
        if (type === 'res' && R() < 0.3) { g.fillStyle = 'rgba(70,72,76,.75)'; for (let k = 0; k < 7; k++) g.fillRect(x - 6 + k * (ww + 12) / 6, y + wh * 0.62, 2, wh * 0.4); g.fillRect(x - 6, y + wh * 0.62, ww + 12, 3); }
        wins.push([x, y, ww, wh]);
      }
    }
  }
  for (const [x, y, w, h] of wins) if (R() < (type === 'glass' ? 0.45 : 0.4)) {
    n.fillStyle = R() < 0.7 ? '#ffcf8a' : '#dce8ff'; n.globalAlpha = 0.45 + R() * 0.55; n.fillRect(x, y, w, h);
  }
  n.globalAlpha = 1;
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  return { map: mk(day, true), lit: mk(night, true) };
}
// fachada industrial (hangares y naves): chapa ondulada vertical y una franja de ventanas altas
function makeIndustrial() {
  const S = 512, ch = S / 4, R = rng(14);
  const day = document.createElement('canvas'), night = document.createElement('canvas'); day.width = day.height = night.width = night.height = S;
  const g = day.getContext('2d'), n = night.getContext('2d');
  g.fillStyle = '#eeeeec'; g.fillRect(0, 0, S, S); n.fillStyle = '#000'; n.fillRect(0, 0, S, S);
  for (let x = 0; x < S; x += 8) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(x, 0, 3, S); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 4, 0, 1, S); }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '90,85,80'},${R() * 0.04})`; g.fillRect(R() * S, R() * S, 2 + R() * 14, 2 + R() * 30); }
  for (let r = 0; r < 4; r++) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, r * ch, S, 3); }
  // franja de ventanas altas en una de cada cuatro filas
  const y = ch * 0.3, h = ch * 0.22;
  for (let x = 6; x < S; x += 64) {
    g.fillStyle = '#4a5662'; g.fillRect(x, y, 52, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 52, 3);
    if (R() < 0.5) { n.fillStyle = '#ffd9a0'; n.globalAlpha = 0.5 + R() * 0.5; n.fillRect(x, y, 52, h); }
  }
  n.globalAlpha = 1;
  const mk = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  return { map: mk(day), lit: mk(night) };
}
FAC.ind = { bay: 4, floor: 4 };
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://lz4.overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
const OSM_Q = `[out:json][timeout:90];(${CFG.osmBoxes.map(b => `way["building"](${b});relation["building"](${b});`).join('')});out geom;`;
const POI_Q = `[out:json][timeout:60];(${CFG.osmBoxes.map(b => `node["tourism"~"museum|attraction|viewpoint|artwork"]["name"](${b});node["historic"]["name"](${b});`).join('')});out;`;
// copia guardada en el sitio (edificios y puntos de interés): se pide una sola vez
let BAKED = null;
const baked = () => BAKED || (BAKED = QS.get('osm') === 'live' ? Promise.resolve(null) : cargarBaked());
async function cargarBaked() {
  try { const r = await fetch('edificios-osm.bin'); if (r.ok) return leerOSB(await r.arrayBuffer()); } catch (e) {}
  try { const r = await fetch('edificios-osm.json'); if (r.ok) return r.json(); } catch (e) {}   // copia antigua, por si acaso
  return null;
}
// Lector del formato OSB2 que escribe tools/hornear_osm.py: devuelve {src, e, p} como el JSON antiguo (microgrados con diferencias).
async function leerOSB(buf) {
  const head = new Uint8Array(buf, 0, 4), magic = String.fromCharCode(...head);
  if (magic !== 'OSB2') throw new Error('formato desconocido ' + magic);
  const raw = new Uint8Array(await new Response(new Blob([new Uint8Array(buf, 4)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  let i = 0;
  const V = () => { let n = 0, sh = 0, b; do { b = raw[i++]; n += (b & 0x7f) * 2 ** sh; sh += 7; } while (b & 0x80); return n; };
  const Z = () => { const n = V(); return n % 2 ? -(n + 1) / 2 : n / 2; };
  const td = new TextDecoder(), ns = V(), str = new Array(ns);
  for (let k = 0; k < ns; k++) { const L = V(); str[k] = td.decode(raw.subarray(i, i + L)); i += L; }
  const ne = V(), e = new Array(ne); let pla = 0, plo = 0;
  const pts = () => { // devuelve [lat0, lon0, Δ…] en microgrados y el primer vértice absoluto (1e-5°)
    const n = V(), out = new Array(n * 2); let la = pla, lo = plo, f0 = null;
    for (let k = 0; k < n; k++) { la += Z(); lo += Z(); if (k === 0) { f0 = [la, lo]; out[0] = la * 10; out[1] = lo * 10; } else { out[k * 2] = (la - prevLa) * 10; out[k * 2 + 1] = (lo - prevLo) * 10; } var prevLa = la, prevLo = lo; }
    return [out, f0];
  };
  for (let k = 0; k < ne; k++) {
    const t = raw[i++], nt = V(), tags = {};
    for (let q = 0; q < nt; q++) { const a = str[V()], b = str[V()]; tags[a] = b; }
    let first = null;
    if (t === 0) { const [c, f0] = pts(); e[k] = [0, tags, c]; first = f0; }
    else { const nm = V(), mem = new Array(nm); for (let q = 0; q < nm; q++) { const role = str[V()]; const [c, f0] = pts(); mem[q] = [role, c]; if (!first) first = f0; } e[k] = [1, tags, mem]; }
    if (first) { pla = first[0]; plo = first[1]; }
  }
  const np = V(), p = new Array(np);
  for (let k = 0; k < np; k++) p[k] = [str[V()], Z() / 1e5, Z() / 1e5];
  return { v: 2, src: str[0], e, p };
}
async function fetchOSM() {
  if (QS.get('osm') === 'local') { const r = await fetch('mock/osm.json'); return r.json(); }
  // 1) copia guardada en el sitio (no depende de que los servidores de Overpass estén libres)
  const bk = await baked(); if (bk) return unpackOSM(bk);
  let err;
  for (const url of OVERPASS) {
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 100000);
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(OSM_Q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal });
      clearTimeout(to);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) { err = e; }
  }
  throw err || new Error('sin datos');
}
// formato compacto: [tipo (0 vía, 1 relación), etiquetas, coordenadas en microgrados con diferencias]
function unpackOSM(d) {
  const dec = a => { const g = []; let la = 0, lo = 0; for (let i = 0; i < a.length; i += 2) { la += a[i]; lo += a[i + 1]; g.push({ lat: la / 1e6, lon: lo / 1e6 }); } return g; };
  return { elements: d.e.map(([t, tags, c]) => t === 0 ? { type: 'way', tags, geometry: dec(c) } : { type: 'relation', tags, members: c.map(([role, g]) => ({ type: 'way', role, geometry: dec(g) })) }) };
}
// lugares donde el modelo propio reemplaza a los edificios de OpenStreetMap (torres de lanzamiento)
const MODEL_CLEAR = CFG.modelClear;
function parseOSM(data) {
  const list = [];
  const num = v => { const m = /^\s*([\d.]+)\s*(m|ft|')?/.exec(v || ''); if (!m) return 0; return parseFloat(m[1]) * (m[2] === 'ft' || m[2] === "'" ? 0.3048 : 1); };
  const add = (geom, tags) => {
    if (!geom || geom.length < 4) return;
    const pts = geom.map(g => [g.lat, g.lon]);
    if (pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    if (pts.length < 3) return;
    let cla = 0, clo = 0; for (const [a, b] of pts) { cla += a; clo += b; } cla /= pts.length; clo /= pts.length;
    if (isSolar(tags) || !tags.building) return;
    const txt = [tags.name, tags.operator, tags.owner, tags['name:en'], tags.brand].filter(Boolean).join(' ');
    if (EXCL_RE.test(txt)) { BLD.skipped++; return; }
    if (EXCL.some(([a, b, r]) => distM(cla, clo, a, b) < r)) { BLD.skipped++; return; }
    if (CFG.omitir && CFG.omitir(cla, clo)) return;   // edificios que la página dibuja por su cuenta
    if (MODEL_CLEAR.some(([id, , , r]) => distM(cla, clo, PLACE[id].lat, PLACE[id].lon) < r)) return;
    let h = num(tags.height) || num(tags['building:height']);
    if (!h && tags['building:levels']) h = parseFloat(tags['building:levels']) * 3.6;
    const minH = num(tags.min_height);
    list.push({ pts, h, minH, kind: tags.building, name: tags.name || '', cla, clo });
  };
  for (const e of data.elements || []) {
    if (e.type === 'way') add(e.geometry, e.tags || {});
    else if (e.type === 'relation') for (const m of e.members || []) if (m.type === 'way' && m.role === 'outer') add(m.geometry, e.tags || {});
  }
  return list;
}
// techos con la foto satelital real: se recorta de las teselas nivel 16 el rectángulo de cada edificio
// y se empaquetan todos los recortes en una sola textura (no hace falta cargar la península entera)
async function roofAtlas(cells) {
  const maxT = Math.min(4096, renderer.capabilities.maxTextureSize);
  let area = 0; for (const c of cells) area += (c.w + 4) * (c.h + 4);
  const AW = area > 2048 * 2048 * 0.62 && maxT >= 4096 ? 4096 : 2048;
  const s = Math.min(1, Math.sqrt(AW * AW * 0.6 / Math.max(1, area)));
  cells.sort((a, b) => b.h - a.h);
  let x = 0, y = 0, rowH = 0;
  for (const c of cells) {
    const w = Math.ceil(c.w * s) + 2, h = Math.ceil(c.h * s) + 2;
    if (x + w > AW) { x = 0; y += rowH; rowH = 0; }
    c.ax = x + 1; c.ay = y + 1; c.s = s; x += w; rowH = Math.max(rowH, h);
  }
  const AH = Math.min(AW, 2 ** Math.ceil(Math.log2(Math.max(64, y + rowH))));
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH;
  const g = cv.getContext('2d'); g.fillStyle = '#8a8a86'; g.fillRect(0, 0, AW, AH);
  // teselas necesarias
  const tiles = new Map();
  for (const c of cells) {
    for (let ty = Math.floor(c.gy0 / 256); ty <= Math.floor((c.gy0 + c.h) / 256); ty++)
      for (let tx = Math.floor(c.gx0 / 256); tx <= Math.floor((c.gx0 + c.w) / 256); tx++) {
        const k = tx + '/' + ty; if (!tiles.has(k)) tiles.set(k, { tx, ty, cells: [] }); tiles.get(k).cells.push(c);
      }
  }
  const jobs = [...tiles.values()]; let next = 0, ok = 0;
  BLD.roofJobs = jobs.length;
  const worker = async () => {
    while (next < jobs.length) {
      const j = jobs[next++];
      let im = null;
      for (let k = 0; k < TILE_SRC.img.length && !im; k++) { try { im = await loadImg(TILE_SRC.img[(TER.srcIdx + k) % TILE_SRC.img.length](16, j.tx, j.ty)); } catch (e) {} }
      if (!im) continue;
      ok++; BLD.roofDone = ok;
      for (const c of j.cells) {
        // intersección de la tesela con el rectángulo del edificio (en píxeles globales del nivel 16)
        const x0 = Math.max(c.gx0, j.tx * 256), x1 = Math.min(c.gx0 + c.w, j.tx * 256 + 256), y0 = Math.max(c.gy0, j.ty * 256), y1 = Math.min(c.gy0 + c.h, j.ty * 256 + 256);
        if (x1 <= x0 || y1 <= y0) continue;
        g.drawImage(im, x0 - j.tx * 256, y0 - j.ty * 256, x1 - x0, y1 - y0, c.ax + (x0 - c.gx0) * c.s, c.ay + (y0 - c.gy0) * c.s, (x1 - x0) * c.s, (y1 - y0) * c.s);
      }
    }
  };
  await Promise.all([0, 1, 2, 3, 4, 5].map(worker));
  if (ok < jobs.length * 0.5) return null;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.flipY = false;
  return { tex: t, AW, AH };
}
async function loadBuildings() {
  setChip('Descargando edificios de OpenStreetMap…', 0);
  const list = parseOSM(await fetchOSM());
  BLD.osm = list.length;
  // relieve bajo cada edificio
  const z = DEM_MAX_Z, need = new Set();
  for (const b of list) need.add(`${Math.floor(lon2tx(b.clo, z))}/${Math.floor(lat2ty(b.cla, z))}`);
  const dems = new Map(await Promise.all([...need].map(async k => { const [x, y] = k.split('/').map(Number); return [k, await getDem(z, x, y)]; })));
  const elev = (la, lo) => { const fx = lon2tx(lo, z), fy = lat2ty(la, z), x = Math.floor(fx), y = Math.floor(fy), d = dems.get(`${x}/${y}`); return d ? Math.max(0, sampleDem(d, (fx - x) * 256, (fy - y) * 256)) : 0; };
  const R = rng(99), P = [], N = [], U = [], U2 = [], C = [], idxT = { res: [], house: [], glass: [], ind: [] }, idxR = [], col = new THREE.Color();
  const PALETTE = [0xf1efe9, 0xe9e6de, 0xdfdcd4, 0xf5f4f0, 0xd8dbdc, 0xe9e1d0, 0xdcd6ca];
  const IND = [0xe6e6e3, 0xd9dcde, 0xcfd3d6, 0xe8e4da, 0xc9cdcf, 0xb8bfc4];
  const GLASS = [0xdfe3e6, 0xd2d8dc, 0xe8eaeb];
  const cells = [];
  let v = 0;
  for (const b of list) {
    const pts = b.pts;
    let area = 0; const loc = pts.map(([la, lo]) => geoToLocalArr(la, lo, 0, [0, 0, 0]));
    for (let k = 0; k < loc.length; k++) { const a = loc[k], c2 = loc[(k + 1) % loc.length]; area += a[0] * c2[2] - c2[0] * a[2]; }
    if (area > 0) { pts.reverse(); loc.reverse(); }
    const A = Math.abs(area) / 2; if (A < 12) continue;
    footAdd(loc);
    const base = Math.min(...pts.map(([la, lo]) => elev(la, lo))) - 0.5 + b.minH;
    const kind = b.kind || 'yes', hint = CFG.heightHint ? CFG.heightHint(b, A) : null;
    let h = b.h || (hint && hint.h) || 0;
    const indK = /industrial|hangar|warehouse|manufacture|storage_tank|service|garage|shed|transportation/.test(kind);
    if (!h) h = indK ? (A > 8000 ? 20 : A > 2000 ? 13 : 7) : kind === 'house' || kind === 'residential' || kind === 'detached' ? 6 : A < 150 ? 4.5 : A < 1500 ? 7.5 : 11;
    h = Math.max(2.5, h - b.minH);
    const type = (hint && hint.ind) || indK || A > 2500 ? 'ind' : h >= 28 ? 'glass' : h < 7 && A < 400 ? 'house' : 'res';
    const F = FAC[type];
    col.setHex(type === 'ind' ? IND[Math.floor(R() * IND.length)] : type === 'glass' ? GLASS[Math.floor(R() * GLASS.length)] : PALETTE[Math.floor(R() * PALETTE.length)]);
    col.multiplyScalar(0.93 + R() * 0.07);
    const top = pts.map(([la, lo]) => geoToLocalArr(la, lo, base + h, [0, 0, 0])), bot = pts.map(([la, lo]) => geoToLocalArr(la, lo, base, [0, 0, 0]));
    let run = Math.floor(R() * 4) * F.bay;
    const iw = idxT[type];
    for (let k = 0; k < pts.length; k++) {
      const a = k, c2 = (k + 1) % pts.length;
      const dx = top[c2][0] - top[a][0], dz = top[c2][2] - top[a][2], len = Math.hypot(dx, dz); if (len < 0.05) continue;
      const nx = -dz / len, nz = dx / len;
      const u0 = run / F.bay / 4, u1 = (run + len) / F.bay / 4, v1 = h / F.floor / 4; run += len;
      for (const [p, uu, vv, ao] of [[bot[a], u0, 0, 0.8], [bot[c2], u1, 0, 0.8], [top[c2], u1, v1, 1], [top[a], u0, v1, 1]]) {
        P.push(p[0], p[1], p[2]); N.push(nx, 0, nz); U.push(uu, vv); U2.push(0, 0); C.push(col.r * ao, col.g * ao, col.b * ao);
      }
      iw.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4;
    }
    let tri;
    try { tri = THREE.ShapeUtils.triangulateShape(top.map(p => new THREE.Vector2(p[0], -p[2])), []); } catch (e) { tri = []; }
    // rectángulo del techo en píxeles globales del nivel 16 (para recortar la foto)
    let gx0 = 1e12, gy0 = 1e12, gx1 = -1e12, gy1 = -1e12;
    const gp = pts.map(([la, lo]) => { const gx = lon2tx(lo, 16) * 256, gy = lat2ty(la, 16) * 256; gx0 = Math.min(gx0, gx); gy0 = Math.min(gy0, gy); gx1 = Math.max(gx1, gx); gy1 = Math.max(gy1, gy); return [gx, gy]; });
    const cell = { gx0: Math.floor(gx0) - 1, gy0: Math.floor(gy0) - 1, w: Math.ceil(gx1 - gx0) + 3, h: Math.ceil(gy1 - gy0) + 3, verts: [] };
    cells.push(cell);
    const r0 = v, rc = 0.62 + R() * 0.12;
    for (let k = 0; k < top.length; k++) {
      const p = top[k];
      P.push(p[0], p[1], p[2]); N.push(0, 1, 0); U.push(0.01, 0.01); U2.push(0, 0); C.push(rc, rc, rc * 0.98);
      cell.verts.push([v, gp[k][0], gp[k][1]]); v++;
    }
    for (const t of tri) idxR.push(r0 + t[0], r0 + t[1], r0 + t[2]);
    BLD.count++;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const uv1 = new THREE.Float32BufferAttribute(U2, 2); geo.setAttribute('uv1', uv1); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const order = ['res', 'house', 'glass', 'ind'], all = [];
  order.forEach((k, i) => { geo.addGroup(all.length, idxT[k].length, i); for (const x of idxT[k]) all.push(x); });
  geo.addGroup(all.length, idxR.length, 4); for (const x of idxR) all.push(x);
  geo.setIndex(all);
  const mats = order.map(k => {
    const f = k === 'ind' ? makeIndustrial() : makeFacades(k);
    return k === 'glass'
      ? new THREE.MeshStandardMaterial({ map: f.map, vertexColors: true, roughness: 0.18, metalness: 0.6, envMapIntensity: 1.0, emissive: 0xffffff, emissiveMap: f.lit, emissiveIntensity: 0.1 })
      : new THREE.MeshStandardMaterial({ map: f.map, vertexColors: true, roughness: k === 'ind' ? 0.7 : 0.86, metalness: k === 'ind' ? 0.1 : 0, emissive: 0xffffff, emissiveMap: f.lit, emissiveIntensity: 0.1 });
  });
  const roof = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  BLD.mats = mats;
  const mesh = new THREE.Mesh(geo, [...mats, roof]); mesh.castShadow = true; mesh.receiveShadow = true;
  BLD.group.add(mesh); BLD.mesh = mesh;
  applyTimeOfDay();
  setChip(`${nf0.format(BLD.count)} edificios de OpenStreetMap · cargando la foto de los techos…`, 6000);
  roofAtlas(cells).then(at => {
    if (!at) return;
    for (const c of cells) for (const [vi, gx, gy] of c.verts) uv1.setXY(vi, (c.ax + (gx - c.gx0) * c.s) / at.AW, (c.ay + (gy - c.gy0) * c.s) / at.AH);
    uv1.needsUpdate = true;
    const m = new THREE.MeshStandardMaterial({ map: at.tex, roughness: 0.9, color: 0xf2f2f2 });
    m.map.channel = 1;
    mesh.material[4] = m; roof.dispose(); BLD.roofPhoto = true;
  }).catch(e => { BLD.roofErr = String(e); });
}

// =====================================================================
// 5. Modelos de las plataformas (medidas reales donde se conocen; disposición aproximada)
// =====================================================================
const M_STEEL = new THREE.MeshStandardMaterial({ color: 0x8b9096, roughness: 0.55, metalness: 0.6 });
const M_DARK = new THREE.MeshStandardMaterial({ color: 0x3a3e44, roughness: 0.6, metalness: 0.5 });
const M_RED = new THREE.MeshStandardMaterial({ color: 0xb8462e, roughness: 0.6, metalness: 0.3 });
const M_CONC = new THREE.MeshStandardMaterial({ color: 0xb9b5ac, roughness: 0.95 });
const M_WHITE = new THREE.MeshStandardMaterial({ color: 0xffffff, map: TEX_BODY, normalMap: TEX_BODY_N, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: TEX_BODY_R, roughness: 1.0, metalness: 0.05 });
const M_WHITE_PLAIN = new THREE.MeshStandardMaterial({ color: 0xf2f3f1, normalMap: TEX_BODY_N, normalScale: new THREE.Vector2(0.25, 0.25), roughness: 0.42, metalness: 0.05 });
const M_BLACK = new THREE.MeshStandardMaterial({ color: 0xffffff, map: TEX_CARBON, normalMap: TEX_CARBON_N, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.5, metalness: 0.15 });
const M_SOOT = new THREE.MeshStandardMaterial({ color: 0x55524d, roughness: 0.85 });
const M_PANEL = new THREE.MeshStandardMaterial({ color: 0x1b2433, roughness: 0.3, metalness: 0.5 });
const M_CABLE = new THREE.LineBasicMaterial({ color: 0x2a2d31 });
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
// viga entre dos puntos
function beam(arr, a, b, t) {
  _a.set(...a); _b.set(...b); const len = _a.distanceTo(_b); if (len < 1e-3) return;
  const g = new THREE.BoxGeometry(t, len, t);
  _q.setFromUnitVectors(_up, _b.clone().sub(_a).normalize());
  _m4.compose(_a.clone().add(_b).multiplyScalar(0.5), _q, _s.set(1, 1, 1)); g.applyMatrix4(_m4); arr.push(g);
}
// torre de celosía cuadrada: 4 columnas, anillos y diagonales en cada cara
function lattice(w, h, step, col = 0.7, br = 0.35, taper = 1) {
  const arr = [], n = Math.round(h / step);
  const half = y => w / 2 * lerp(1, taper, y / h);
  const C = (i, y) => { const s = half(y), k = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i]; return [k[0] * s, y, k[1] * s]; };
  for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) beam(arr, C(i, j * step), C(i, (j + 1) * step), col);
  for (let j = 1; j <= n; j++) for (let i = 0; i < 4; i++) beam(arr, C(i, j * step), C((i + 1) % 4, j * step), br);
  for (let j = 0; j < n; j++) for (let i = 0; i < 4; i++) { const ii = (i + 1) % 4; beam(arr, C(i, j * step), C(ii, (j + 1) * step), br * 0.8); beam(arr, C(ii, j * step), C(i, (j + 1) * step), br * 0.8); }
  return mergeGeometries(arr);
}
const MODELS = new THREE.Group(); L.scene.add(MODELS);
// coloca un grupo en una coordenada, con su eje «arriba» en la vertical local (la Tierra es curva: a 15 km el suelo baja ≈ 18 m)
function placeAt(obj, lat, lon, rotDeg = 0) {
  obj.userData.geo = { lat, lon, rot: rotDeg };
  const set = h => {
    const p = geoToLocal(lat, lon, h), up = geoToLocal(lat, lon, h + 1).sub(p).normalize();
    obj.position.copy(p); obj.quaternion.setFromUnitVectors(_up, up).multiply(new THREE.Quaternion().setFromAxisAngle(_up, -rotDeg * DEG));
  };
  set(3); MODELS.add(obj);
  elevationAt(lat, lon).then(h => set(h)).catch(() => {});
  return obj;
}
// metros al norte y al este de un lugar → lat, lon
const offset = (p, north, east) => [p.lat + north / KM, p.lon + east / (KM * Math.cos(p.lat * DEG))];

// ======================= campos solares =======================
// Formas reales de OpenStreetMap (power=plant solar y, si están dibujadas, cada fila de paneles power=generator); se leen de la copia
// guardada y, si esa copia aún no las trae, se piden a Overpass desde el navegador y se guardan. Si no hay nada, se usan los
// rectángulos aproximados de CFG.solar (centro, tamaño y potencia de las fuentes oficiales).
const SOLAR = { plants: [], rows: [], built: false };
const isSolar = t => (t.power === 'plant' && /solar/.test(t['plant:source'] || '')) || (t.power === 'generator' && /solar/.test(t['generator:source'] || ''));
const SOLAR_Q = `[out:json][timeout:60];(${CFG.osmBoxes.map(b => `way["power"="plant"]["plant:source"="solar"](${b});relation["power"="plant"]["plant:source"="solar"](${b});way["power"="generator"]["generator:source"="solar"](${b});`).join('')});out geom;`;
function solarFromOSM(data) {
  const add = (geom, tags) => { if (!geom || geom.length < 4) return; const pts = geom.map(g => [g.lat, g.lon]); if (tags.power === 'plant') SOLAR.plants.push({ pts, tags }); else SOLAR.rows.push(pts); };
  for (const e of data.elements || []) { const t = e.tags || {}; if (!isSolar(t)) continue;
    if (e.type === 'way') add(e.geometry, t); else if (e.type === 'relation') for (const m of e.members || []) if (m.type === 'way' && m.role === 'outer') add(m.geometry, t); }
}
async function solarLive() {
  try { const c = JSON.parse(localStorage.getItem('solar-osm-' + CFG.short) || 'null'); if (c && Date.now() - c.t < 30 * 864e5) return c.d; } catch (e) {}
  for (const url of OVERPASS) {
    try { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(SOLAR_Q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal }); clearTimeout(to);
      if (!r.ok) continue; const d = await r.json(); try { localStorage.setItem('solar-osm-' + CFG.short, JSON.stringify({ t: Date.now(), d })); } catch (e) {} return d;
    } catch (e) {}
  }
  return null;
}
const M_PV = new THREE.MeshStandardMaterial({ color: 0x14203a, roughness: 0.22, metalness: 0.55 }), M_PVFRAME = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.5, metalness: 0.6 });
function inPoly(x, y, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
// un campo: filas de mesas fijas inclinadas hacia el sur, postes, inversores cada ~150 m y una subestación
function solarFarm(f, polys, rows) {
  const g = new THREE.Group(), lat0 = f.lat, lon0 = f.lon, kx = KM * Math.cos(lat0 * DEG);
  const toXZ = ([la, lo]) => [(lo - lon0) * kx, -(la - lat0) * KM];          // x = este, z = sur
  const tilt = (f.tilt || 20) * DEG, TW = f.tableW || 20, TD = f.tableD || 4.4, pitch = f.pitch || 8.5, H = 1.6;
  const tables = [];
  if (rows.length) for (const r of rows) {                                   // filas dibujadas en OpenStreetMap: se respeta cada una
    const q = r.map(toXZ); let cx = 0, cz = 0; q.forEach(([x, z]) => { cx += x; cz += z; }); cx /= q.length; cz /= q.length;
    let sxx = 0, szz = 0, sxz = 0; q.forEach(([x, z]) => { sxx += (x - cx) ** 2; szz += (z - cz) ** 2; sxz += (x - cx) * (z - cz); });
    const ang = .5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(ang), uz = Math.sin(ang); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    q.forEach(([x, z]) => { const a = (x - cx) * ux + (z - cz) * uz, b = -(x - cx) * uz + (z - cz) * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); });
    const L = a1 - a0, W = Math.max(1.5, (b1 - b0) / Math.cos(tilt)); if (L < 2) continue;
    for (let s = 0; s < L; s += TW) { const l = Math.min(TW, L - s), t0 = a0 + s + l / 2; tables.push([cx + ux * t0 - uz * (b0 + b1) / 2, cz + uz * t0 + ux * (b0 + b1) / 2, l, W, -ang]); }
  } else {                                                                    // sin filas: se rellena el contorno (o el rectángulo) con filas este‑oeste
    const P = polys.map(pl => pl.map(toXZ)), hw = f.w / 2, hd = f.d / 2;
    let x0 = -hw, x1 = hw, z0 = -hd, z1 = hd; if (P.length) { x0 = z0 = 1e9; x1 = z1 = -1e9; P.flat().forEach(([x, z]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }); }
    for (let z = z0 + pitch / 2; z < z1; z += pitch) for (let x = x0 + TW / 2; x < x1; x += TW + 1) {
      if (P.length ? !P.some(pl => inPoly(x, z, pl)) : (f.road && Math.abs(x - f.road) < 12)) continue;
      if (!P.length) { const la = lat0 - z / KM, lo = lon0 + x / kx;                     // rectángulo aproximado: no pisar edificios ni lugares
        if ((f.avoid || []).some(([id, r]) => PLACE[id] && distM(la, lo, PLACE[id].lat, PLACE[id].lon) < r)) continue;
        if ([[0, 0], [25, 0], [-25, 0], [0, 25], [0, -25]].some(([dn, de]) => blockedLL(la + dn / KM, lo + de / kx))) continue; }
      if (!P.length && Math.abs(((x - x0) % 160)) < TW + 2 && Math.abs(((z - z0) % 150)) < pitch) continue;   // pasillos entre bloques
      tables.push([x, z, TW, TD, 0]); }
  }
  const n = tables.length; if (!n) return null;
  const pv = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .05, 1), M_PV, n), fr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .04, 1), M_PVFRAME, n), post = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .06, 1, 5), M_PVFRAME, n * 2);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  tables.forEach(([x, z, l, w, a], i) => {
    e.set(tilt, a, 0, 'YXZ'); q.setFromEuler(e); m.compose(v.set(x, H, z), q, sc.set(l, 1, w)); pv.setMatrixAt(i, m);
    m.compose(v.set(x, H - .05, z), q, sc.set(l + .1, 1, w + .1)); fr.setMatrixAt(i, m);
    for (let k = 0; k < 2; k++) { const dx = (k ? .35 : -.35) * l, c = Math.cos(a), s2 = Math.sin(a); m.compose(v.set(x + dx * c, H / 2, z - dx * s2), new THREE.Quaternion(), sc.set(1, H, 1)); post.setMatrixAt(i * 2 + k, m); }
  });
  pv.receiveShadow = fr.receiveShadow = true; g.add(fr, pv, post);
  // inversores (cajas blancas) cada ~150 m y la subestación en una esquina
  const xs = tables.map(t => t[0]), zs = tables.map(t => t[1]), X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs);
  const inv = []; for (let x = X0 + 80; x < X1; x += 160) for (let z = Z0 + 75; z < Z1; z += 150) inv.push([x, z]);
  const invM = new THREE.InstancedMesh(new THREE.BoxGeometry(6, 2.8, 2.6), new THREE.MeshStandardMaterial({ color: 0xeef0ee, roughness: .6 }), Math.max(1, inv.length)); inv.forEach(([x, z], i) => { m.compose(v.set(x, 1.4, z), new THREE.Quaternion(), sc.set(1, 1, 1)); invM.setMatrixAt(i, m); }); invM.count = inv.length; g.add(invM);
  const sub = new THREE.Group(); sub.position.set(X1 + 30, 0, Z1 + 30); const steel = new THREE.MeshStandardMaterial({ color: 0xa9aeb3, metalness: .6, roughness: .4 });
  { const pad = new THREE.Mesh(new THREE.BoxGeometry(50, .3, 40), new THREE.MeshStandardMaterial({ color: 0xbdb7a8, roughness: 1 })); pad.position.y = .15; sub.add(pad); }
  for (const [x, z] of [[-12, -8], [0, -8], [12, -8]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 3.5), new THREE.MeshStandardMaterial({ color: 0x7d8790, roughness: .5, metalness: .3 })); t.position.set(x, 2, z); sub.add(t); }
  for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.4, 12, .4), steel); p.position.set(-15 + k * 6, 6, 10); sub.add(p); }
  const beamM = new THREE.Mesh(new THREE.BoxGeometry(32, .4, .4), steel); beamM.position.set(0, 12, 10); sub.add(beamM); g.add(sub);
  g.userData.solar = { n, area: (X1 - X0) * (Z1 - Z0) };
  return g;
}
function buildSolar() {
  if (SOLAR.built || !CFG.solar) return; SOLAR.built = true;
  for (const f of CFG.solar) {
    const near = pl => { let a = 0, b = 0; pl.pts.forEach(([x, y]) => { a += x; b += y; }); return distM(a / pl.pts.length, b / pl.pts.length, f.lat, f.lon) < (f.match || 1500); };
    const polys = SOLAR.plants.filter(near).map(p => p.pts), rows = SOLAR.rows.filter(r => near({ pts: r }));
    const g = solarFarm(f, polys, rows); if (!g) continue; g.userData.osm = polys.length + rows.length > 0; placeAt(g, f.lat, f.lon, 0); SOLAR[f.id] = g;
  }
}
async function loadSolar() {
  if (!CFG.solar) return;
  try { const bk = await baked(); if (bk) solarFromOSM(unpackOSM(bk)); } catch (e) {}
  if (!SOLAR.plants.length && !SOLAR.rows.length) await Promise.race([BLD_P, new Promise(r => setTimeout(r, 15000))]);   // sin formas reales: esperar los edificios para no tapar ninguno
  buildSolar();                                     // primero con lo que haya (copia guardada o rectángulos aproximados)
  if (!SOLAR.plants.length && !SOLAR.rows.length && QS.get('osm') !== 'local') {   // y si faltaban las formas reales, se piden y se rehace
    const d = await solarLive(); if (d) { solarFromOSM(d); if (SOLAR.plants.length || SOLAR.rows.length) { for (const f of CFG.solar) if (SOLAR[f.id]) { MODELS.remove(SOLAR[f.id]); delete SOLAR[f.id]; } SOLAR.built = false; buildSolar(); } } }
}
function redLight(g, x, y, z) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xff3a2a, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true }));
  sp.position.set(x, y, z); sp.scale.set(5, 5, 1); g.add(sp); LIGHTS.push({ sprite: sp, always: true });
}
function flood(g, x, y, z, tx, ty, tz, max = 9000) {
  const lt = new THREE.SpotLight(0xfff0d8, 0, 600, 0.55, 0.6, 2); lt.position.set(x, y, z); lt.target.position.set(tx, ty, tz); g.add(lt, lt.target);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xfff3dc, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true })); sp.position.set(x, y, z); sp.scale.set(4, 4, 1); g.add(sp);
  LIGHTS.push({ light: lt, max, sprite: sp });
}
function cables(g, pairs) {
  const pts = []; for (const [a, b] of pairs) { pts.push(new THREE.Vector3(...a), new THREE.Vector3(...b)); }
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), M_CABLE); g.add(l);
}
// Falcon 9 con Dragon (≈ 70 m)
function makeF9() {
  const g = new THREE.Group(), R = 1.83, seg = 40;
  const add = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.CylinderGeometry(R, R, 40.2, seg), M_WHITE, 21.1);
  add(new THREE.CylinderGeometry(R * 1.004, R * 1.004, 3, seg), M_SOOT, 2.5);
  add(new THREE.CylinderGeometry(R, R * 0.97, 1, seg), M_BLACK, 0.5);
  add(new THREE.CylinderGeometry(R, R, 6, seg), M_BLACK, 44.2);
  add(new THREE.CylinderGeometry(R, R, 11.6, seg), M_WHITE, 53);
  add(new THREE.CylinderGeometry(1.85, 1.85, 4.4, seg), M_WHITE_PLAIN, 61);
  const sol = add(new THREE.CylinderGeometry(1.87, 1.87, 2.2, seg, 1, true, 0, Math.PI), M_PANEL, 61);
  add(new THREE.CylinderGeometry(1.15, 1.95, 3.6, seg), M_WHITE_PLAIN, 65);
  add(new THREE.SphereGeometry(1.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M_WHITE_PLAIN, 66.8).scale.y = 0.9;
  for (let i = 0; i < 4; i++) { // patas plegadas y aletas de rejilla
    const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    const leg = add(new THREE.BoxGeometry(0.5, 9.6, 0.3), M_BLACK, 5.5); leg.position.x = c * (R + 0.15); leg.position.z = s * (R + 0.15); leg.rotation.y = -a;
    const fin = add(new THREE.BoxGeometry(1.4, 1.6, 0.15), M_DARK, 45.5); fin.position.x = c * (R + 0.2); fin.position.z = s * (R + 0.2); fin.rotation.y = -a + Math.PI / 2;
  }
  return g;
}

CFG.models({ THREE, M_STEEL, M_DARK, M_RED, M_CONC, M_WHITE, M_WHITE_PLAIN, M_BLACK, M_SOOT, M_PANEL, M_CABLE, lattice, placeAt, redLight, flood, cables, makeF9, PLACE, distM, canvasTex, maxAniso, TEX_BODY_N, lerp, clamp, smooth, DEG });

function makeStars(R, n, size) {
  const r = rng(1234), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(a) * s * R, u * R, Math.sin(a) * s * R], i * 3);
    const t = r(); const c = t < 0.15 ? [0.75, 0.82, 1] : t < 0.8 ? [1, 1, 1] : [1, 0.85, 0.7];
    col.set(c, i * 3); sz[i] = size * (0.5 + Math.pow(r(), 6) * 3.5);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uOp: { value: 1 }, uMap: { value: dotTex } },
    vertexShader: LOGV + `attribute float size; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = size*2.0;
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader: LOGF + `uniform float uOp; uniform sampler2D uMap; varying vec3 vC; void main(){
      #include <logdepthbuf_fragment>
      float a = texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(vC*a*uOp, a*uOp); }`,
    vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = -5;
  return p;
}
L.stars = makeStars(2.5e6, 2600, 1.6); L.scene.add(L.stars);

// =====================================================================
// 6. Etiquetas y lista de lugares
// =====================================================================
const labelsEl = $('#labels');
const _v = new THREE.Vector3();
function belowHorizon(p, cam) {
  const R = R_E - 300, cx = cam.x, cy = cam.y + R_E, cz = cam.z, dx = p.x - cam.x, dy = p.y - cam.y, dz = p.z - cam.z, L2 = Math.hypot(dx, dy, dz);
  const ux = dx / L2, uy = dy / L2, uz = dz / L2, b = cx * ux + cy * uy + cz * uz, c = cx * cx + cy * cy + cz * cz - R * R, disc = b * b - c;
  if (disc < 0) return false; const tHit = -b - Math.sqrt(disc); return tHit > 0 && tHit < L2 - 10;
}
const opMain = CFG.opMain;
const OPN = Object.fromEntries(Object.entries(CFG.ops).map(([k, o]) => [k, o.name]));
{ // colores de cada operador
  const st = document.createElement('style');
  st.textContent = Object.entries(CFG.ops).map(([k, o]) => `.lbl.${k} i,.chip.${k} i{background:${o.color}}.chip.${k}{color:${o.color}}`).join('');
  document.head.appendChild(st);
  $('#legend').innerHTML = CFG.groups.map(([k]) => `<span><i style="background:${CFG.ops[k].color}"></i>${CFG.ops[k].short || CFG.ops[k].name}</span>`).join('');
}
for (const p of PLACES) {
  const el = document.createElement('button'); el.type = 'button'; el.className = `lbl ${opMain(p)}${p.minor ? ' minor' : ''}`;
  el.innerHTML = '<i></i><span></span>'; el.lastChild.textContent = p.label || p.name;
  el.addEventListener('click', () => select(p.id, true));
  labelsEl.appendChild(el); p.el = el; p.pos = geoToLocal(p.lat, p.lon, p.lh); p.w = 0;
  elevationAt(p.lat, p.lon).then(h => { p.pos = geoToLocal(p.lat, p.lon, h + p.lh); }).catch(() => {});
}
{
  const groups = CFG.groups.map(([k, title]) => [k, title, p => opMain(p) === k]);
  const pl = $('#plist');
  for (const [k, title, f] of groups) {
    const h = document.createElement('div'); h.className = 'pgrp'; h.innerHTML = `<i style="background:${CFG.ops[k].color}"></i><span class="kind"></span>`; h.lastChild.textContent = title; pl.appendChild(h);
    for (const p of PLACES.filter(f)) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pit'; b.innerHTML = '<b></b><span></span>';
      b.firstChild.textContent = p.name; b.lastChild.textContent = p.short;
      b.addEventListener('click', () => { select(p.id, true); if (innerWidth <= 900) togglePlaces(false); });
      pl.appendChild(b); p.item = b;
    }
  }
}
function placeLabels(cam) {
  const boxes = [];
  const order = PLACES.slice().sort((a, b) => (b.id === selId) - (a.id === selId) || (a.minor ? 1 : 0) - (b.minor ? 1 : 0));
  for (const p of order) {
    const el = p.el, d = p.pos.distanceTo(cam.position);
    const maxD = p.id === selId ? 1e6 : WALK.on ? (p.minor ? 2500 : 6000) : p.minor ? 16000 : 60000;
    let show = d < maxD && d > 60 && !belowHorizon(p.pos, cam.position);
    if (show) { _v.copy(p.pos).project(cam); show = _v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1.02 && Math.abs(_v.y) < 1.02; }
    if (show) {
      const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H;
      if (!p.w) p.w = el.offsetWidth || 120;
      const bx = [x - 6, y - 12, x + p.w, y + 12];
      if (boxes.some(b => bx[0] < b[2] && bx[2] > b[0] && bx[1] < b[3] && bx[3] > b[1])) show = false;
      else { boxes.push(bx); el.style.transform = `translate(${(x - 6).toFixed(1)}px,${(y - 12).toFixed(1)}px)`; }
    }
    el.style.display = show ? '' : 'none';
  }
  for (const q of POIS) {
    const d = q.pos.distanceTo(cam.position);
    let show = d < (WALK.on ? 1200 : 3500) && d > 15;
    if (show) { _v.copy(q.pos).project(cam); show = _v.z < 1 && _v.z > -1 && Math.abs(_v.x) < 1 && Math.abs(_v.y) < 1; }
    if (show) {
      const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H; if (!q.w) q.w = q.el.offsetWidth || 90;
      const bx = [x - 6, y - 10, x + q.w, y + 10];
      if (boxes.some(b => bx[0] < b[2] && bx[2] > b[0] && bx[1] < b[3] && bx[3] > b[1])) show = false;
      else { boxes.push(bx); q.el.style.transform = `translate(${(x - 6).toFixed(1)}px,${(y - 10).toFixed(1)}px)`; }
    }
    q.el.style.display = show ? '' : 'none';
  }
}

// =====================================================================
// 7. Cámara: órbita alrededor de un punto, desplazamiento y vuelos suaves
// =====================================================================
const CAM = { tgt: geoToLocal(CFG.home.lat, CFG.home.lon, CFG.home.h || 0), az: CFG.home.az, el: 0.5, dist: CFG.home.dist * 0.85, fly: null };
function camPos(c, out) {
  const ce = Math.cos(c.el);
  return out.set(c.tgt.x + c.dist * ce * Math.sin(c.az), c.tgt.y + c.dist * Math.sin(c.el), c.tgt.z + c.dist * ce * Math.cos(c.az));
}
function flyTo(lat, lon, h, view, ms = 2200) {
  const to = { tgt: geoToLocal(lat, lon, h), az: view.az, el: view.el, dist: view.dist };
  let da = (to.az - CAM.az) % (Math.PI * 2); if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
  to.az = CAM.az + da;
  CAM.fly = { from: { tgt: CAM.tgt.clone(), az: CAM.az, el: CAM.el, dist: CAM.dist }, to, t0: performance.now(), ms };
}
function stepFly(now) {
  const f = CAM.fly; if (!f) return;
  const u = clamp((now - f.t0) / f.ms, 0, 1), k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  CAM.tgt.lerpVectors(f.from.tgt, f.to.tgt, k);
  CAM.az = lerp(f.from.az, f.to.az, k); CAM.el = lerp(f.from.el, f.to.el, k);
  // la distancia sube a mitad de camino en vuelos largos, para ver de dónde a dónde se va
  const span = f.from.tgt.distanceTo(f.to.tgt), peak = Math.max(f.from.dist, f.to.dist, span * 0.9);
  CAM.dist = Math.exp(lerp(Math.log(f.from.dist), Math.log(f.to.dist), k)) + (peak - Math.max(f.from.dist, f.to.dist)) * Math.sin(Math.PI * k) * (span > 1500 ? 1 : 0);
  if (u >= 1) CAM.fly = null;
}
const pointers = new Map();
let panMode = false;
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  panMode = e.button === 2 || e.shiftKey || e.ctrlKey; canvas.classList.add('dragging'); CAM.fly = null; idleAt = performance.now();
});
function panBy(dx, dy) {
  const k = CAM.dist * 0.0017, s = Math.sin(CAM.az), c = Math.cos(CAM.az);
  // derecha de la cámara (en el suelo) y hacia adelante
  CAM.tgt.x += (-c * dx - s * dy) * k; CAM.tgt.z += (s * dx - c * dy) * k;
  const lim = 60000, r = Math.hypot(CAM.tgt.x, CAM.tgt.z); if (r > lim) { CAM.tgt.x *= lim / r; CAM.tgt.z *= lim / r; }
}
canvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  const prev = pointers.get(e.pointerId);
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]; const d0 = Math.hypot(a.x - b.x, a.y - b.y), m0 = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [c, d] = [...pointers.values()]; const d1 = Math.hypot(c.x - d.x, c.y - d.y), m1 = [(c.x + d.x) / 2, (c.y + d.y) / 2];
    if (WALK.on) return;
    if (d0 > 0 && d1 > 0) zoomBy(d0 / d1);
    panBy(m1[0] - m0[0], m1[1] - m0[1]);
    return;
  }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
  if (WALK.on) { WALK.yaw += dx * 0.004; WALK.pitch = clamp(WALK.pitch - dy * 0.004, -1.3, 1.3); }
  else if (panMode) panBy(dx, dy);
  else { CAM.az -= dx * 0.006; CAM.el = clamp(CAM.el + dy * 0.005, 0.03, 1.5); }
  idleAt = performance.now();
});
const endPtr = e => { pointers.delete(e.pointerId); if (!pointers.size) canvas.classList.remove('dragging'); };
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
canvas.addEventListener('wheel', e => { e.preventDefault(); if (WALK.on) return; CAM.fly = null; zoomBy(Math.exp(e.deltaY * 0.0012)); idleAt = performance.now(); }, { passive: false });
function zoomBy(f) { CAM.dist = clamp(CAM.dist * f, 35, 400000); }
let idleAt = -1e9;

// =====================================================================
// 8. Ficha del lugar
// =====================================================================
let selId = null;
function select(id, fly) {
  const p = PLACE[id]; if (!p) return;
  selId = id;
  PLACES.forEach(q => { q.el.classList.toggle('sel', q.id === id); if (q.item) q.item.setAttribute('aria-current', String(q.id === id)); });
  $('#i-chips').innerHTML = p.ops.map(o => `<span class="chip ${o}"><i></i>${OPN[o]}</span>`).join('');
  $('#i-name').textContent = p.name; $('#i-desc').textContent = p.desc;
  $('#i-spec').innerHTML = ''; for (const [k, v] of p.spec) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; $('#i-spec').append(dt, dd); }
  const lk = $('#i-link'); lk.hidden = !p.link; if (p.link) { lk.href = p.link.href; lk.textContent = p.link.label; }
  $('#info').hidden = false;
  if (fly) goPlace(p, 1);
  try { history.replaceState(null, '', '#' + id); } catch (e) {}
}
function goPlace(p, k) {
  flyTo(p.lat, p.lon, groundAt(p), { ...p.view, dist: p.view.dist * k });
}
const groundH = {}; // altura del terreno en cada lugar
PLACES.forEach(p => elevationAt(p.lat, p.lon).then(h => { groundH[p.id] = h; }).catch(() => {}));
const groundAt = p => (groundH[p.id] || 0) + Math.min(40, p.lh * 0.25);
$('#info-close').addEventListener('click', () => { $('#info').hidden = true; selId = null; PLACES.forEach(q => { q.el.classList.remove('sel'); if (q.item) q.item.setAttribute('aria-current', 'false'); }); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} });
$('#i-near').addEventListener('click', () => { const p = PLACE[selId]; if (p) goPlace(p, 0.45); });
$('#i-far').addEventListener('click', () => flyTo(CFG.home.lat, CFG.home.lon, CFG.home.h || 0, { az: CFG.home.az, el: CFG.home.el + 0.07, dist: CFG.home.dist }));
function togglePlaces(open) { const pl = $('#places'); open = open ?? !pl.classList.contains('open'); pl.classList.toggle('open', open); $('#places-btn').setAttribute('aria-expanded', String(open)); }
$('#places-btn').addEventListener('click', () => togglePlaces());
const todSel = $('#tod');
todSel.addEventListener('change', () => { todKey = todSel.value; applyTimeOfDay(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !WALK.on && !$('#info').hidden) $('#info-close').click(); });
const chipEl = $('#chip'); let chipUntil = 0;
function setChip(txt, ms) { chipEl.textContent = txt; chipEl.classList.toggle('off', !txt); chipUntil = ms ? performance.now() + ms : 0; }


// =====================================================================
// 8b. Caminar en primera persona
// =====================================================================
const KMd = KM; // metros por grado de latitud
const WALK = { on: false, lat: 0, lon: 0, yaw: 0, pitch: 0.04, h: 0, hT: 0, hAt: 0, v: 1.4, keys: new Set(), joy: { x: 0, y: 0 }, bob: 0 };
const EYE = 1.7;
// huellas de los edificios en una cuadrícula de 60 m, para no atravesar paredes
const FOOT = { cell: 60, grid: new Map() };
function footAdd(loc) {
  const xs = loc.map(p => p[0]), zs = loc.map(p => p[2]);
  const f = { xs, zs, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  for (let i = Math.floor(f.x0 / FOOT.cell); i <= Math.floor(f.x1 / FOOT.cell); i++) for (let j = Math.floor(f.z0 / FOOT.cell); j <= Math.floor(f.z1 / FOOT.cell); j++) {
    const k = i + ',' + j; if (!FOOT.grid.has(k)) FOOT.grid.set(k, []); FOOT.grid.get(k).push(f);
  }
}
function blocked(x, z) {
  const arr = FOOT.grid.get(Math.floor(x / FOOT.cell) + ',' + Math.floor(z / FOOT.cell)); if (!arr) return false;
  for (const f of arr) {
    if (x < f.x0 - 0.3 || x > f.x1 + 0.3 || z < f.z0 - 0.3 || z > f.z1 + 0.3) continue;
    let ins = false; const n = f.xs.length;
    for (let i = 0, j = n - 1; i < n; j = i++) if ((f.zs[i] > z) !== (f.zs[j] > z) && x < (f.xs[j] - f.xs[i]) * (z - f.zs[i]) / (f.zs[j] - f.zs[i]) + f.xs[i]) ins = !ins;
    if (ins) return true;
  }
  return false;
}
const _w = [0, 0, 0];
const blockedLL = (la, lo) => { geoToLocalArr(la, lo, 0, _w); return blocked(_w[0], _w[2]); };
function enterWalk(lat, lon, yawDeg) {
  // si el punto cae dentro de un edificio, busca el lugar libre más cercano
  if (blockedLL(lat, lon)) {
    outer: for (let r = 5; r < 400; r += 5) for (let a = 0; a < 360; a += 20) {
      const la = lat + r * Math.cos(a * DEG) / KMd, lo = lon + r * Math.sin(a * DEG) / (KMd * Math.cos(lat * DEG));
      if (!blockedLL(la, lo)) { lat = la; lon = lo; break outer; }
    }
  }
  Object.assign(WALK, { on: true, lat, lon, yaw: (yawDeg || 0) * DEG, pitch: 0.04, hAt: 0 });
  elevationAt(lat, lon).then(h => { WALK.h = WALK.hT = h; }).catch(() => {});
  CAM.fly = null; selId && $('#info-close').click(); $('#tour').hidden = true;
  document.body.classList.add('walking'); $('#walkui').hidden = false; $('#walk-btn').setAttribute('aria-pressed', 'true');
  setChip('Modo caminar · todo lo que ves está a escala real', 5000);
}
function exitWalk() {
  if (!WALK.on) return;
  WALK.on = false; document.body.classList.remove('walking'); $('#walkui').hidden = true; $('#walk-btn').setAttribute('aria-pressed', 'false'); $('#zone').textContent = '';
  CAM.tgt.copy(geoToLocal(WALK.lat, WALK.lon, WALK.h)); CAM.dist = 260; CAM.el = 0.35; CAM.az = WALK.yaw + Math.PI;
}
function walkAt(p) {
  // lugares públicos: punto de entrada propio; los demás: 160 m al sur, mirando hacia el lugar
  if (p.walk) return enterWalk(p.walk[0], p.walk[1], p.walk[2]);
  const [la, lo] = offset(p, -160, 0); enterWalk(la, lo, 0);
}
function stepWalk(dt, now) {
  const K = WALK.keys, j = WALK.joy;
  const fwd = (K.has('w') || K.has('arrowup') ? 1 : 0) - (K.has('s') || K.has('arrowdown') ? 1 : 0) + j.y;
  const str = (K.has('d') ? 1 : 0) - (K.has('a') ? 1 : 0) + j.x;
  WALK.yaw += ((K.has('arrowright') || K.has('e') ? 1 : 0) - (K.has('arrowleft') || K.has('q') ? 1 : 0)) * dt * 1.6;
  const m = Math.min(1, Math.hypot(fwd, str));
  if (m > 0.01) {
    const v = WALK.v * (K.has('shift') ? 3 : 1) * m;
    const c = Math.cos(WALK.yaw), s = Math.sin(WALK.yaw), n = Math.hypot(fwd, str) || 1;
    const dN = (fwd * c - str * s) / n * v * dt, dE = (fwd * s + str * c) / n * v * dt;
    const la = WALK.lat + dN / KMd, lo = WALK.lon + dE / (KMd * Math.cos(WALK.lat * DEG));
    if (!blockedLL(la, lo)) { WALK.lat = la; WALK.lon = lo; }
    else if (!blockedLL(la, WALK.lon)) WALK.lat = la;           // se desliza a lo largo de la pared
    else if (!blockedLL(WALK.lat, lo)) WALK.lon = lo;
    WALK.bob += dt * v * 1.9;
  }
  if (now - WALK.hAt > 220) { WALK.hAt = now; elevationAt(WALK.lat, WALK.lon).then(h => { WALK.hT = h; }).catch(() => {}); }
  WALK.h += (WALK.hT - WALK.h) * Math.min(1, dt * 5);
  // ¿zona pública o restringida? (según el lugar más cercano)
  let best = null, bd = 1e9;
  for (const p of PLACES) { const d = distM(WALK.lat, WALK.lon, p.lat, p.lon); if (d < bd) { bd = d; best = p; } }
  const z = $('#zone'); let txt = '', cls = '';
  if (best && bd < (best.ops.includes('pub') ? 900 : 1500)) {
    if (best.ops.includes('pub')) { txt = 'Abierto al público · ' + (best.label || best.name); cls = 'p'; }
    else { txt = 'Zona restringida en la vida real · ' + (best.label || best.name); cls = 'r'; }
  }
  if (z.textContent !== txt) { z.textContent = txt; z.className = cls; }
}
function walkCamera(cam) {
  const h = WALK.h + EYE + (WALK.v < 3 ? Math.sin(WALK.bob) * 0.03 : 0);
  const p = geoToLocal(WALK.lat, WALK.lon, h);
  const up = geoToLocal(WALK.lat, WALK.lon, h + 1).sub(p).normalize();
  const north = geoToLocal(WALK.lat + 1e-4, WALK.lon, h).sub(p).normalize();
  const east = new THREE.Vector3().crossVectors(north, up).normalize();
  const cp = Math.cos(WALK.pitch), dir = north.clone().multiplyScalar(Math.cos(WALK.yaw) * cp).addScaledVector(east, Math.sin(WALK.yaw) * cp).addScaledVector(up, Math.sin(WALK.pitch));
  cam.position.copy(p); cam.up.copy(up); cam.lookAt(p.clone().add(dir));
  cam.fov = 62; cam.near = 0.15; cam.far = 4e6; cam.updateProjectionMatrix();
  CAM.tgt.copy(p); // las sombras y el terreno siguen al caminante
}
$('#walk-btn').addEventListener('click', () => {
  if (WALK.on) return exitWalk();
  // empieza en el punto que se está mirando
  const g = localToGeoApprox(CAM.tgt); enterWalk(g[0], g[1], ((Math.PI - CAM.az) / DEG + 360) % 360);
});
$('#walk-exit').addEventListener('click', exitWalk);
$('#i-walk').addEventListener('click', () => { const p = PLACE[selId]; if (p) walkAt(p); });
document.querySelectorAll('#walkui .seg button').forEach(b => b.addEventListener('click', () => {
  WALK.v = +b.dataset.v; document.querySelectorAll('#walkui .seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
}));
// posición local → latitud/longitud (aproximada, suficiente cerca del centro de la escena)
function localToGeoApprox(v) {
  let la = SITE.lat - v.z / KMd, lo = SITE.lon + v.x / (KMd * Math.cos(SITE.lat * DEG));
  for (let i = 0; i < 3; i++) { geoToLocalArr(la, lo, 0, _w); la -= (v.z - _w[2]) / KMd; lo += (v.x - _w[0]) / (KMd * Math.cos(la * DEG)); }
  return [la, lo];
}
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('select,input')) return;
  const k = e.key.toLowerCase();
  if (k === 'c' && !e.ctrlKey && !e.metaKey) { WALK.on ? exitWalk() : $('#walk-btn').click(); return; }
  if (!WALK.on) return;
  if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { WALK.keys.add(k); e.preventDefault(); }
  if (k === 'escape') exitWalk();
});
addEventListener('keyup', e => WALK.keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => WALK.keys.clear());
{ // joystick táctil
  const joy = $('#joy'), knob = $('#knob'); let id = null;
  const set = e => { const r = joy.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, m = Math.max(1, Math.hypot(x, y));
    WALK.joy.x = x / m; WALK.joy.y = -y / m; knob.style.transform = `translate(${WALK.joy.x * 36}px,${-WALK.joy.y * 36}px)`; };
  joy.addEventListener('pointerdown', e => { id = e.pointerId; joy.setPointerCapture(id); set(e); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; WALK.joy.x = WALK.joy.y = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
}

// =====================================================================
// 8c. Recorridos guiados («cómo funciona»)
// =====================================================================
const TOUR = { cur: null, i: 0 };
function showTours() {
  exitWalk(); $('#info').hidden = true;
  $('#tour-kind').textContent = 'Recorridos guiados'; $('#tour-title').textContent = 'Cómo funciona ' + CFG.short;
  $('#tour-body').innerHTML = '<div class="tlist">' + CFG.tours.map(x => `<button type="button" data-t="${x.id}">${x.title}<span>${x.steps.length} pasos</span></button>`).join('') + '</div>';
  $('#tour-body').querySelectorAll('button').forEach(b => b.addEventListener('click', () => tourGo(b.dataset.t, 0)));
  $('#tour').hidden = false;
}
function tourGo(id, i) {
  const tr = CFG.tours.find(x => x.id === id); if (!tr) return;
  TOUR.cur = tr; TOUR.i = clamp(i, 0, tr.steps.length - 1);
  const st = tr.steps[TOUR.i], p = PLACE[st.p];
  $('#tour-kind').textContent = `Cómo funciona · paso ${TOUR.i + 1} de ${tr.steps.length}`;
  $('#tour-title').textContent = tr.title;
  $('#tour-body').innerHTML = `<div class="dots">${tr.steps.map((_, k) => `<i class="${k <= TOUR.i ? 'on' : ''}"></i>`).join('')}</div><p></p>
    <div class="irow"><button class="tbtn" type="button" id="tr-prev" ${TOUR.i ? '' : 'disabled'}>← Anterior</button>${TOUR.i < tr.steps.length - 1 ? '<button class="tbtn" type="button" id="tr-next">Siguiente →</button>' : '<button class="tbtn" type="button" id="tr-end">Terminar</button>'}<button class="tbtn" type="button" id="tr-walk">Caminar aquí</button></div>`;
  $('#tour-body p').textContent = st.t;
  if (st.cabin && CFG.cabin) $('#tour-body .irow').insertAdjacentHTML('beforeend', `<a class="tbtn" href="${CFG.cabin.href}">${CFG.cabin.label}</a>`);
  $('#tr-prev').onclick = () => tourGo(id, TOUR.i - 1);
  if ($('#tr-next')) $('#tr-next').onclick = () => tourGo(id, TOUR.i + 1);
  if ($('#tr-end')) $('#tr-end').onclick = showTours;
  $('#tr-walk').onclick = () => walkAt(p);
  $('#tour').hidden = false;
  if (p) { selId = p.id; PLACES.forEach(q => q.el.classList.toggle('sel', q.id === p.id)); goPlace(p, 1); }
}
$('#tour-btn').addEventListener('click', showTours);
$('#tour-close').addEventListener('click', () => { $('#tour').hidden = true; TOUR.cur = null; });

// =====================================================================
// 8d. Puntos de interés de OpenStreetMap (museos, monumentos, miradores)
// =====================================================================
const POIS = [];
function addPOIs(elements) {
  for (const e of elements || []) {
    const name = e.tags && (e.tags['name:es'] || e.tags.name || e.tags['name:en']); if (!name || e.lat == null) continue;
    if (EXCL_RE.test(name) || EXCL.some(([a, b, rr]) => distM(e.lat, e.lon, a, b) < rr)) continue;
    if (PLACES.some(p => distM(e.lat, e.lon, p.lat, p.lon) < 120)) continue;
    const el = document.createElement('div'); el.className = 'lbl poi'; el.innerHTML = '<i></i><span></span>'; el.lastChild.textContent = name; el.title = name;
    labelsEl.appendChild(el);
    const poi = { el, lat: e.lat, lon: e.lon, pos: geoToLocal(e.lat, e.lon, 12), w: 0 }; POIS.push(poi);
    elevationAt(e.lat, e.lon).then(h => { poi.pos = geoToLocal(e.lat, e.lon, h + 12); }).catch(() => {});
  }
}
async function loadPOIs() {
  if (QS.get('osm') === 'local') return;
  const bk = await baked(); if (bk && bk.p) { addPOIs(bk.p.map(([name, lat, lon]) => ({ tags: { name }, lat, lon }))); return; }
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(POI_Q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      if (!r.ok) continue;
      addPOIs((await r.json()).elements);
      return;
    } catch (e) {}
  }
}

// =====================================================================
// 9. Bucle
// =====================================================================
let W = 1, H = 1;
function resize() {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H, false);
  composer.setPixelRatio(PIXEL_RATIO); composer.setSize(W, H);
  L.cam.aspect = W / H; L.cam.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const FRAME_API = { CAM, cam: L.cam, WALK, pointers, geoToLocal, flyTo, exitWalk: () => WALK.on && exitWalk(), get dragging() { return pointers.size > 0; } };
let last = performance.now(), frame = 0;
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; frame++;
  stepFly(now);
  // gancho para animaciones propias de cada sitio (por ejemplo, el despegue y la captura en Starbase)
  if (CFG.onFrame) CFG.onFrame(dt, now, FRAME_API);
  if (CFG.dibuja && CFG.dibuja(renderer, W, H, dt)) return void requestAnimationFrame(loop);   // otra escena (la Tierra desde la órbita) ocupa la pantalla
  if (!WALK.on && !CAM.fly && !pointers.size && now - idleAt > 12000 && !selId && !TOUR.cur && !(CFG.busy && CFG.busy())) CAM.az += dt * 0.02;
  const cam = L.cam;
  if (WALK.on) { stepWalk(dt, now); walkCamera(cam); }
  else {
    camPos(CAM, cam.position);
    const minY = CAM.tgt.y + 6; if (cam.position.y < minY) cam.position.y = minY;
    cam.up.set(0, 1, 0); cam.lookAt(CAM.tgt);
    cam.fov = 50; cam.near = clamp(CAM.dist * 0.002, 0.5, 50); cam.far = 4e6; cam.updateProjectionMatrix();
  }
  const camY = cam.position.y;
  L.sky.position.copy(cam.position); L.stars.position.copy(cam.position);
  L.sky.material.uniforms.uAlt.value = camY;
  L.stars.material.uniforms.uOp.value = (1 - DAY * 0.97) * (0.35 + 0.65 * smooth(3000, 30000, camY)) + smooth(30000, 70000, camY) * DAY;
  L.scene.fog.density = (1.8e-5 * (1 - smooth(1500, 30000, camY)) + 1.2e-6) * (0.75 + 0.25 * DAY);
  // sol y sombras: siguen al punto que se mira; el área de sombras crece con la distancia
  const sh = WALK.on ? 160 : clamp(CAM.dist * 0.7, 150, 2500), sc = L.sun.shadow.camera;
  if (sc.right !== sh) { sc.left = -sh; sc.right = sh; sc.top = sh; sc.bottom = -sh; sc.far = 6000; sc.updateProjectionMatrix(); }
  L.sun.shadow.normalBias = 0.6 * sh / 130;
  L.sun.target.position.copy(CAM.tgt); L.sun.position.copy(CAM.tgt).addScaledVector(SUN_LOCAL, 3000);
  if ((frame & 1) === 0 || TER.ready < 40) updateTerrain(cam);
  placeLabels(cam);
  renderPass.scene = L.scene; renderPass.camera = cam;
  bloomPass.strength = 0.25 + 0.4 * (1 - DAY); bloomPass.threshold = 0.92;
  composer.render();
  // estado de la carga
  if (chipUntil && now > chipUntil) setChip('', 0);
  if (!chipUntil) {
    const pend = NET.q.length + NET.active;
    let txt = '';
    if (TER.imgOk === 0 && TER.imgFail > 8) txt = 'Sin conexión con el servidor de mapas: se ve la Tierra simplificada';
    else if (pend > 0 && TER.ready < 400) txt = `Cargando mapa satelital y relieve · ${pend}`;
    else if (BLD.roofJobs && BLD.roofDone < BLD.roofJobs && !BLD.roofPhoto) txt = `Foto de los techos · ${Math.round((BLD.roofDone || 0) / BLD.roofJobs * 100)} %`;
    if (chipEl.textContent !== txt) setChip(txt, 0);
  }
  requestAnimationFrame(loop);
}
applyTimeOfDay();
loadPOIs();
const BLD_P = loadBuildings().catch(e => { console.warn('Edificios OSM:', e); BLD.err = String(e); setChip('No se pudieron descargar los edificios de OpenStreetMap; las plataformas sí se ven', 9000); });
loadSolar().catch(e => console.warn('Campos solares:', e));
requestAnimationFrame(t => { last = t; $('#loading').classList.add('done'); loop(t); });
// lugar inicial: el del enlace (#39a, #slc40…) o vista general
{
  const id = (location.hash || '').slice(1) || QS.get('lugar');
  if (PLACE[id]) setTimeout(() => select(id, true), 600);
  else setTimeout(() => flyTo(CFG.home.lat, CFG.home.lon, CFG.home.h || 0, CFG.home, 2600), 300);
}
window.__site = window.__cape = { SOLAR, solarFarm, WALK, enterWalk, exitWalk, tourGo, POIS, FOOT, blockedLL, PLACES, select, flyTo, CAM, TER, BLD, NET, MODELS, setTod: k => { todSel.value = k; todSel.dispatchEvent(new Event('change')); } };
}
