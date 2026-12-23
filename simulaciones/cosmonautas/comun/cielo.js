// Cielo, Tierra y luz de cada lanzamiento, con el Sol y la Luna donde estaban ese día (calculado con Astronomy Engine).
import { THREE, V, lim, suave, mezcla, azar, D2R, TAU, RE } from './base.js';
import { LAT0, LON0 } from './sitio1.js';
const tl = new THREE.TextureLoader(), TX = new URL('../../tex/', import.meta.url).href;
export const textura = (f, srgb = true) => { const t = tl.load(TX + f); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const dirAz = (alt, az) => V(Math.cos(alt*D2R)*Math.sin(az*D2R), Math.sin(alt*D2R), -Math.cos(alt*D2R)*Math.cos(az*D2R));   // x este, y arriba, −z norte
// matriz: ejes del sitio (este, arriba, sur) → ejes de la Tierra (x hacia lon 0, y al polo norte, z hacia lon −90)
export function sitioATierra(lat = LAT0, lon = LON0){ const a = lat*D2R, b = lon*D2R, u = V(Math.cos(a)*Math.cos(b), Math.sin(a), -Math.cos(a)*Math.sin(b)), e = V(-Math.sin(b), 0, -Math.cos(b)), s = e.clone().cross(u); return new THREE.Matrix3().set(e.x, u.x, s.x, e.y, u.y, s.y, e.z, u.z, s.z); }
export const GLOBO = { vert:`varying vec3 vN, vW; uniform mat3 uE;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){ vN = normalize(position); vec4 w = modelMatrix*vec4(position, 1.); vW = w.xyz - cameraPosition; gl_Position = projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`, frag:`varying vec3 vN, vW; uniform mat3 uE; uniform vec3 uSol; uniform sampler2D tD, tN, tC; uniform float uLuz, uNub, uGiro, uMin, uDet;
#include <common>
#include <logdepthbuf_pars_fragment>
float h3(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); } float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3. - 2.*f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
void main(){
#include <logdepthbuf_fragment>
 vec3 n = normalize(vN), e = uE*n; float lo = atan(-e.z, e.x), la = asin(clamp(e.y, -1., 1.)); vec2 uv = vec2(lo/6.2831853 + .5, la/3.14159265 + .5); vec2 dx = dFdx(uv), dy = dFdy(uv); if (abs(dx.x) > .5) dx.x -= sign(dx.x); if (abs(dy.x) > .5) dy.x -= sign(dy.x);
 vec3 c = textureGrad(tD, uv, dx, dy).rgb; float nu = textureGrad(tC, uv + vec2(uGiro, 0.), dx, dy).r*uNub; if (uDet > .01){ float pz = length(fwidth(e))*1.6; vec3 q = e*90.; float a = 0., w = .5, t = 0.; for (int k = 0; k < 6; k++){ float vis = 1. - smoothstep(.35, 1.1, pz*90.*pow(2.2, float(k))); a += w*mix(.5, n3(q), vis); t += w; q = q*2.2 + 11.3; w *= .62; } a = a/t; float tie = smoothstep(.02, .10, c.r - c.b*.55); float nd = smoothstep(.40, .72, a*.95 + nu*.62 - .12); nu = mix(nu, clamp(nd*(.35 + nu*1.1), 0., 1.), uDet); c *= 1. + uDet*(a - .5)*mix(.35, 1.5, tie); } float s = dot(n, uSol), d = smoothstep(-.1, .22, s); c = pow(c, vec3(1.12))*1.15; c = mix(c, vec3(.92, .95, 1.), nu*.85);
 vec3 o = c*(d*1.25 + uMin*vec3(.7, .85, 1.25)) + textureGrad(tN, uv, dx, dy).rgb*vec3(1., .8, .5)*(1. - d)*uLuz*(1. - nu*.7); o += vec3(1., .45, .16)*.16*exp(-(s - .02)*(s - .02)/.0081); float f = 1. - max(dot(n, -normalize(vW)), 0.); o += vec3(.32, .56, 1.)*pow(max(f, 0.), 3.2)*(d*.9 + .02); gl_FragColor = vec4(o, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` };
export function globo(R, E, sol, { seg = 160, luz = .45, nub = .85, min = .012, det = 1 } = {}){ const u = { uE:{ value:E }, uSol:{ value:sol }, tD:{ value:textura('tierra-dia.webp') }, tN:{ value:textura('tierra-noche.webp') }, tC:{ value:textura('nubes.webp', false) }, uLuz:{ value:luz }, uNub:{ value:nub }, uGiro:{ value:0 }, uMin:{ value:min }, uDet:{ value:det } }; for (const k of ['tD', 'tN', 'tC']) u[k].value.wrapS = THREE.RepeatWrapping; const m = new THREE.Mesh(new THREE.SphereGeometry(R, seg, seg/2), new THREE.ShaderMaterial({ uniforms:u, vertexShader:GLOBO.vert, fragmentShader:GLOBO.frag })); m.userData.u = u; return m; }
export function atmosfera(R, sol, k = 1.018){ return new THREE.Mesh(new THREE.SphereGeometry(R*k, 128, 64), new THREE.ShaderMaterial({ side:THREE.BackSide, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{ uSol:{ value:sol }, uK:{ value:1 } }, vertexShader:`varying vec3 n, v;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){ n = normalize(mat3(modelMatrix)*position); vec4 w = modelMatrix*vec4(position, 1.); v = normalize(w.xyz - cameraPosition); gl_Position = projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`, fragmentShader:`varying vec3 n, v; uniform vec3 uSol; uniform float uK;
#include <common>
#include <logdepthbuf_pars_fragment>
void main(){
#include <logdepthbuf_fragment>
 float a = max(dot(n, v), 0.), d = smoothstep(-.25, .35, dot(n, uSol)); gl_FragColor = vec4(mix(vec3(.9, .42, .2), vec3(.3, .58, 1.), smoothstep(-.05, .3, dot(n, uSol)))*pow(a, 2.4)*4.5*d*uK, 1.); }` })); }
export function estrellas(R, n = 2600, tam = 1.6){ const r = azar(99), p = [], c = []; for (let i = 0; i < n; i++){ const z = 2*r() - 1, a = r()*TAU, k = Math.sqrt(1 - z*z), b = .25 + .75*Math.pow(r(), 4), q = r(); p.push(k*Math.cos(a)*R, z*R, k*Math.sin(a)*R); c.push(b*(q < .2 ? 1 : .86), b*.92, b*(q > .7 ? 1 : .85)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size:tam, sizeAttenuation:false, vertexColors:true, transparent:true, depthWrite:false, depthTest:true })); m.frustumCulled = false; return m; }
// cúpula del cielo: azul abajo, negro arriba; el amanecer se pinta del lado del Sol
export function cupula(sol){ const geo = new THREE.SphereGeometry(3.9e6, 64, 40); { const a = geo.attributes.position; for (let j = 0; j <= 40; j++) a.setXYZ(j*65 + 64, a.getX(j*65), a.getY(j*65), a.getZ(j*65)); } return new THREE.Mesh(geo, new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, depthTest:false, uniforms:{ uSol:{ value:sol }, uUp:{ value:V(0, 1, 0) }, uH:{ value:0 }, uLun:{ value:0 } }, vertexShader:'varying vec3 v; void main(){ v = (modelMatrix*vec4(position, 1.)).xyz - cameraPosition; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position, 1.); gl_Position.z = gl_Position.w*.99999; }',
  fragmentShader:`varying vec3 v; uniform vec3 uSol, uUp; uniform float uH, uLun; void main(){ vec3 d = normalize(v); float R = 6371., s = uSol.y, dip = -sqrt(max(1. - R*R/((R + uH)*(R + uH)), 0.)), e = dot(d, uUp) - dip, den = exp(-uH/8.5), dia = smoothstep(-.12, .3, s), alba = smoothstep(-.24, -.02, s)*(1. - smoothstep(.12, .45, s)); vec3 sh = normalize(uSol - uUp*dot(uSol, uUp)), dh = normalize(d - uUp*dot(d, uUp) + 1e-5); float az = clamp(.5 + .5*dot(sh, dh), 0., 1.), x = max(e, 0.);
  vec3 cen = mix(vec3(.004, .007, .018), vec3(.10, .25, .60), dia), hor = mix(vec3(.010, .015, .032), vec3(.60, .72, .86), dia); cen = mix(cen, vec3(.09, .15, .34), alba*.8); hor = mix(hor, mix(vec3(.30, .30, .42), vec3(1.25, .56, .22), pow(az, 3.)), alba); vec3 c = mix(hor, cen, pow(min(x*1.6, 1.), .55)); c += vec3(1., .42, .12)*alba*pow(az, 9.)*exp(-x*9.)*.9; c += uLun*vec3(.012, .017, .032);
  float capa = exp(-x*R/(26. + uH*.12))*(1. - den); vec3 lim = mix(vec3(.004, .008, .02), mix(vec3(.25, .5, 1.), vec3(1.1, .5, .2), alba*pow(az, 2.)), max(dia, alba*(.25 + .75*az))); c = c*den + lim*capa*1.1; float ds = max(dot(d, uSol), 0.); c += (vec3(1., .93, .8)*smoothstep(.99992, .99997, ds)*22. + vec3(1., .75, .45)*pow(ds, 900.)*.9*(alba*.7 + .5))*step(0., e + .012)*smoothstep(-.02, .0, s + .012); gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); }
export function ambiente(renderer, dia){ const s = new THREE.Scene(), C = dia === 'dia' ? [0x4f7fc4, 0xbfd3e6, 0x6b5a3c, 4] : dia === 'alba' ? [0x33436e, 0xe8955a, 0x3a3026, 5] : [0x0a1020, 0x18202e, 0x14110d, 1.5]; const g = new THREE.SphereGeometry(20, 32, 20), c = [], a = g.attributes.position, A = new THREE.Color(C[0]), B = new THREE.Color(C[1]), D = new THREE.Color(C[2]); for (let i = 0; i < a.count; i++){ const y = a.getY(i)/20, k = y < -.02 ? D : B.clone().lerp(A, Math.min(1, Math.max(0, y)*1.8)); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors:true, side:THREE.BackSide }))); const f = (x, y, z, r, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color:new THREE.Color(k, k*.93, k*.8) })); m.position.set(x, y, z); s.add(m); }; f(9, 10, 6, 1.6, C[3]*5); if (dia === 'noche'){ f(-9, 7, -9, .9, 14); f(-9, 7, 9, .9, 14); } const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t; }
