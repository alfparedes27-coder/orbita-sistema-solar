// Los asteroides del mapa, uno por uno: 899 774 objetos reales del Minor Planet Center (datos/asteroides, los hornea tools/hornear_asteroides.py).
// La tarjeta gráfica resuelve la ecuación de Kepler de cada punto; al tocar uno se calcula en el procesador cuál es.
// Los troyanos, los Hilda y los plutinos se mueven con la vuelta de su planeta: así no se salen de la resonancia al adelantar siglos.
const RAD = Math.PI/180, TAU = 2*Math.PI, K = 0.01720209895, J2000 = 2451545;
export const CLASES = ['Cinturón de asteroides', 'Cercano a la Tierra', 'Troyano de Júpiter', 'Más allá de Neptuno', 'Grupo de Hilda', 'Centauro'];
const COL = [[.79, .72, .60], [1, .45, .34], [.62, .86, .48], [.55, .68, 1], [.95, .78, .42], [.72, .62, 1]];
export const NIVEL = [['24 000', '0,4 MB'], ['100 000', '1,8 MB'], ['300 000', '5,4 MB'], ['Todos: 899 774', '16 MB']];

export function crearAsteroides({ THREE, scene, camera, DPR, uT, uOrigin, base = './datos/asteroides/', nJ, nN, avisa }){
  const U = { uT, uOrigin, uV:{ value:[1, 1, 1, 1, 1, 1] }, uP:{ value:DPR }, uD:{ value:1 } }, G = new THREE.Group(), T = [], pedidos = {}; scene.add(G); let info = null, nombres = null, nivel = -1;
  const mat = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:U, vertexShader:`#include <common>
    #include <logdepthbuf_pars_vertex>
    attribute vec4 el0; attribute vec4 el1; attribute float cl; uniform float uT, uP, uD, uV[6]; uniform vec3 uOrigin; varying vec4 vC;
    void main(){
      int k = int(cl + .5); float ver = k == 0 ? uV[0] : k == 1 ? uV[1] : k == 2 ? uV[2] : k == 3 ? uV[3] : k == 4 ? uV[4] : uV[5]; if (ver < .5){ gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
      float a = el0.x, e = el0.y, inc = el0.z, O = el0.w, w = el1.x, M = mod(el1.y + mod(el1.z*uT, 6.2831853), 6.2831853), E = M + e*sin(M);
      for (int j = 0; j < 6; j++){ E -= (E - e*sin(E) - M)/(1. - e*cos(E)); }
      float xp = a*(cos(E) - e), yp = a*sqrt(1. - e*e)*sin(E), cO = cos(O), sO = sin(O), cw = cos(w), sw = sin(w), ci = cos(inc), si = sin(inc);
      vec3 p = vec3((cO*cw - sO*sw*ci)*xp + (-cO*sw - sO*cw*ci)*yp, (sO*cw + cO*sw*ci)*xp + (-sO*sw + cO*cw*ci)*yp, (sw*si)*xp + (cw*si)*yp);
      vec4 mv = modelViewMatrix*vec4(p - uOrigin, 1.); gl_Position = projectionMatrix*mv; float b = el1.w; gl_PointSize = uP*(1.7 + 2.3*b*b);
      vec3 c = k == 0 ? vec3(.79,.72,.60) : k == 1 ? vec3(1.,.45,.34) : k == 2 ? vec3(.62,.86,.48) : k == 3 ? vec3(.55,.68,1.) : k == 4 ? vec3(.95,.78,.42) : vec3(.72,.62,1.); float raro = k == 0 ? uD : max(uD, .75); vC = vec4(c, (.5 + .5*b)*raro);
      #include <logdepthbuf_vertex>
    }`, fragmentShader:`#include <logdepthbuf_pars_fragment>
    varying vec4 vC; void main(){
    #include <logdepthbuf_fragment>
    float a = smoothstep(.5, .12, length(gl_PointCoord - .5))*vC.a; gl_FragColor = vec4(vC.rgb*a, a); }` });
  const lee = (b) => { const n = new DataView(b).getUint32(0, true), u = new Uint8Array(b), u16 = (k) => { const o = 4 + k*2*n, r = new Uint16Array(n); for (let i = 0; i < n; i++) r[i] = u[o + 2*i] | u[o + 2*i + 1] << 8; return r; }, u24 = (o) => { const r = new Uint32Array(n); for (let i = 0; i < n; i++) r[i] = u[o + i] | u[o + n + i] << 8 | u[o + 2*n + i] << 16; return r; };
    const e = u16(0), inc = u16(1), om = u16(2), w = u16(3), M = u16(4), a = u24(4 + 10*n), num = u24(4 + 13*n), H = u.slice(4 + 16*n, 4 + 17*n), cl = u.slice(4 + 17*n, 4 + 18*n), e0 = new Float32Array(4*n), e1 = new Float32Array(4*n), dt = info.epoca - J2000;
    for (let i = 0; i < n; i++){ const A = 2**(a[i]/16777215*13 - 1), c = cl[i], nk = K/A**1.5, nm = c === 2 ? nJ : c === 4 ? nJ*1.5 : c === 3 && Math.abs(A - 39.45) < .55 ? nN*2/3 : nk; e0[4*i] = A; e0[4*i + 1] = Math.min(.995, e[i]/65535); e0[4*i + 2] = inc[i]/65535*Math.PI; e0[4*i + 3] = om[i]/65535*TAU; e1[4*i] = w[i]/65535*TAU; let m = (M[i]/65535*TAU - nm*dt) % TAU; if (m < 0) m += TAU; e1[4*i + 1] = m; e1[4*i + 2] = nm; const h = H[i]/8; e1[4*i + 3] = Math.max(0, Math.min(1, c === 3 || c === 5 ? (9.5 - h)/6 : (16.5 - h)/8)); }
    return { n, e0, e1, num, H, cl }; };
  async function tramo(k){ return pedidos[k] ||= (async () => { info ||= await fetch(base + 'info.json').then(r => r.ok ? r.json() : Promise.reject(r.status)); const b = await fetch(`${base}t${k}.bin`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)), d = lee(b), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3*d.n), 3)); g.setAttribute('el0', new THREE.BufferAttribute(d.e0, 4)); g.setAttribute('el1', new THREE.BufferAttribute(d.e1, 4)); g.setAttribute('cl', new THREE.BufferAttribute(d.cl, 1)); d.p = new THREE.Points(g, mat); d.p.frustumCulled = false; G.add(d.p); T[k] = d; })().catch(e => { delete pedidos[k]; throw e; }); }
  const cuadra = () => { T.forEach((d, i) => { if (d) d.p.visible = i <= nivel; }); U.uD.value = [1, .9, .62, .42][nivel] ?? 1; };
  // posición de un objeto (unidades astronómicas, eclíptica J2000)
  function pos(o, t, r = [0, 0, 0]){ const d = T[o.k], i = 4*o.i, a = d.e0[i], e = d.e0[i + 1], ci = Math.cos(d.e0[i + 2]), si = Math.sin(d.e0[i + 2]), cO = Math.cos(d.e0[i + 3]), sO = Math.sin(d.e0[i + 3]), cw = Math.cos(d.e1[i]), sw = Math.sin(d.e1[i]), M = (d.e1[i + 1] + d.e1[i + 2]*(t - J2000)) % TAU; let E = M + e*Math.sin(M); for (let j = 0; j < 8; j++){ const q = (E - e*Math.sin(E) - M)/(1 - e*Math.cos(E)); E -= q; if (Math.abs(q) < 1e-7) break; } const x = a*(Math.cos(E) - e), y = a*Math.sqrt(1 - e*e)*Math.sin(E); r[0] = (cO*cw - sO*sw*ci)*x + (-cO*sw - sO*cw*ci)*y; r[1] = (sO*cw + cO*sw*ci)*x + (-sO*sw + cO*cw*ci)*y; r[2] = sw*si*x + cw*si*y; return r; }
  const ver = () => U.uV.value; function toca(x, y, W, H, t, O){ camera.updateMatrixWorld(); const m = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements, r = [0, 0, 0], o = { k:0, i:0 }; let mejor = null, md = 15; for (let k = 0; k <= nivel; k++){ const d = T[k]; if (!d) continue; o.k = k; for (let i = 0; i < d.n; i++){ if (!ver()[d.cl[i]]) continue; o.i = i; pos(o, t, r); const X = r[0] - O[0], Y = r[1] - O[1], Z = r[2] - O[2], w = m[3]*X + m[7]*Y + m[11]*Z + m[15]; if (w <= 0) continue; const s = Math.hypot(((m[0]*X + m[4]*Y + m[8]*Z + m[12])/w + 1)*W/2 - x, (1 - (m[1]*X + m[5]*Y + m[9]*Z + m[13])/w)*H/2 - y) - d.e1[4*i + 3]*3; if (s < md){ md = s; mejor = { k, i }; } } } return mejor; }
  const cargaN = () => nombres ||= fetch(base + 'nombres.json').then(r => r.json()).catch(() => { nombres = null; return {}; });
  async function ficha(o){ const N = await cargaN(), d = T[o.k], i = o.i, a = d.e0[4*i], e = d.e0[4*i + 1], H = d.H[i]/8, num = d.num[i], c = d.cl[i], sin = num > 0xF00000, km = 1329/Math.sqrt(c === 3 || c === 5 ? .09 : c === 2 ? .07 : .14)*10**(-H/5), nom = N[num]; return { num, sin, nom, c, clase:CLASES[c], a, e, i:d.e0[4*i + 2]/RAD, om:d.e0[4*i + 3]/RAD, w:d.e1[4*i]/RAD, H, km, q:a*(1 - e), Q:a*(1 + e), P:a**1.5, titulo:nom ? (sin ? nom : `${nom}`) : `Asteroide ${num.toLocaleString('es').replace(/\./g, ' ')}` }; }
  // buscar por nombre o número: devuelve los que estén en los archivos ya descargados; trae más si hace falta
  let indice = null, NN = null; const busca = async (q) => { NN = await cargaN(); return buscaYa(q); }; function buscaYa(q, max = 6){ const N = NN; if (!N) return []; indice ||= Object.entries(N).map(([k, v]) => [+k, v, v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')]); q = q.toLowerCase().trim(); const num = /^\(?\d{1,6}\)?$/.test(q) ? +q.replace(/\D/g, '') : 0, L = num ? [[num, N[num]]] : indice.filter(x => x[2].startsWith(q)).sort((a, b) => a[2].length - b[2].length || a[0] - b[0]).slice(0, max); return L; }
  async function hallar(num){ for (let k = 0; k < 4; k++){ if (!T[k]) await tramo(k); const i = T[k].num.indexOf(num); if (i >= 0){ if (k > nivel) cuadra(); return { k, i }; } } return null; }
  return { G, U, T, pos, toca, ficha, busca, buscaYa, hallar, cargaN, get info(){ return info; }, get nivel(){ return nivel; }, get cuantos(){ return T.reduce((s, d, i) => s + (d && i <= nivel ? d.n : 0), 0); },
    async pon(n){ const quiere = n; for (let k = 0; k <= n; k++) if (!T[k]){ avisa?.(k, n); await tramo(k); } nivel = quiere; cuadra(); avisa?.(-1, n); }, clases(v){ U.uV.value = v; } };
}
