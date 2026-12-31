// Suelo de la Luna con una foto de verdad: la huella de Aldrin (Apolo 11, NASA AS11-40-5878), sin la huella ni las cruces de la cámara.
// La foto se gira para que sus sombras caigan hacia el lado contrario del Sol de cada página, y se mezcla en tres tamaños para que no se note que se repite.
// Uso con un material de Three.js:  regolito(material, { sol:[x, y, z], k:1 })   ·   con un sombreador propio: REG_GLSL + uniformes(sol)  →  regol(xz, distancia)
// regolito.webp guarda la raíz del brillo: brillo = 4·v², con promedio 1. Mientras carga, el suelo queda como estaba.
import * as THREE from 'three';
const listo = { value:0 }; let tx = null;
const foto = () => { if (tx) return tx; tx = { value:new THREE.TextureLoader().load(new URL('./regolito.webp', import.meta.url).href, () => { listo.value = 1; }) }; const t = tx.value; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return tx; };
export const uniformes = (sol = [1, .3, 0], k = 1, esc = 1) => { const [x, , z] = sol.isVector3 ? sol.toArray() : sol, l = Math.hypot(x, z) || 1; return { tReg:foto(), kReg:listo, sReg:{ value:new THREE.Vector4(x/l || (z ? 0 : 1), z/l, k, esc) } }; };
export const REG_GLSL = `uniform sampler2D tReg; uniform float kReg; uniform vec4 sReg;
float rgH(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float rgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(rgH(i), rgH(i + vec2(1, 0)), f.x), mix(rgH(i + vec2(0, 1)), rgH(i + 1.), f.x), f.y); }
float rgT(vec2 p, vec2 c){ float a = texture2D(tReg, p).r, b = texture2D(tReg, p*.83 + vec2(.37, .61)).r, m = mix(a, b, smoothstep(.38, .62, rgN(c))); return m*m*4.3; }
float regol(vec2 q, float d){ if (kReg < .5) return 1.; q /= sReg.w; vec2 p = vec2(dot(q, sReg.xy), dot(q, vec2(-sReg.y, sReg.x)));
  float a = rgT(p/.85, q*1.9), b = rgT(p/5.3 + .21, q*.31 + 7.), c = rgT(p/41. + .57, q*.043 + 3.); d /= sReg.w;
  return mix(1., mix(1., a, .85*exp(-d/16.))*mix(1., b, .36*exp(-d/70.)*(1. - exp(-d/9.)))*mix(1., c, .26*exp(-d/900.)), sReg.z); }
`;
export function regolito(mat, { sol, k = 1, esc = 1 } = {}){
  const antes = mat.onBeforeCompile, U = uniformes(sol, k, esc);
  mat.onBeforeCompile = function(s, r){ antes?.call(this, s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vReg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvReg = (modelMatrix*vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vReg;\n' + REG_GLSL).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= regol(vReg.xz, length(vReg - cameraPosition));'); };
  mat.customProgramCacheKey = () => 'regolito' + (antes || '').toString(); return mat; }
export const FUENTE_REGOLITO = ['Suelo: foto de la huella del Apolo 11 (NASA, AS11-40-5878)', 'https://github.com/nasa/NASA-3D-Resources/tree/master/Images%20and%20Textures/Moon%20-%20Apollo%20Astronaut%20Bootprint'];
