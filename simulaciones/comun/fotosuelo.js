// Grano fino para los suelos lisos: pasto, nieve y concreto (ilustraciones hechas con IA, Gemini, 31 dic 2026; ver comun/arte/registro.md).
// La imagen solo aporta el detalle: el color sigue siendo el de cada página. Mientras carga o si falla, el suelo queda como estaba.
import * as THREE from 'three';
const FUERZA = { pasto:1.35, nieve:3.2, concreto:1.5 }, MEDIA = { pasto:[.133, .154, .058], nieve:[.8, .827, .861], concreto:[.235, .225, .205] }, METROS = { pasto:2.6, nieve:7, concreto:6 }, T = {};
const foto = n => T[n] ||= (() => { const o = { t:{ value:null }, k:{ value:0 } }, t = new THREE.TextureLoader().load(new URL(`./arte/${n}.webp`, import.meta.url).href, () => { o.k.value = 1; document.documentElement.dataset.ia = 1; }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; o.t.value = t; return o; })();
// adivina qué es por el color de la página
export function tipoSuelo(c1, c2){ const a = new THREE.Color(c1).convertLinearToSRGB(), b = new THREE.Color(c2).convertLinearToSRGB(), M = Math.max(a.r, a.g, a.b), m = Math.min(a.r, a.g, a.b);
  if (m > .78 && a.b >= a.r) return 'nieve'; if (M - m < .05 && M > .3 && M < .65) return 'concreto'; if (b.g > b.r*1.03 && b.g > b.b*1.12) return 'pasto'; return null; }
// se llama dentro de onBeforeCompile, cuando el material ya tiene la variante vS (metros); se multiplica después de lo que haya calculado la página
export function ponFoto(s, n, esc = 1){ const f = foto(n); s.uniforms.tFs = f.t; s.uniforms.kFs = f.k; s.uniforms.mFs = { value:new THREE.Vector3(...MEDIA[n]) }; s.uniforms.pFs = { value:FUERZA[n] }; s.uniforms.eFs = { value:1/(METROS[n]*esc) };
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tFs; uniform float kFs, eFs, pFs; uniform vec3 mFs;
float fsH(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float fsN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(fsH(i), fsH(i + vec2(1, 0)), f.x), mix(fsH(i + vec2(0, 1)), fsH(i + 1.), f.x), f.y); }
vec3 fsT(vec2 p){ return pow(mix(texture2D(tFs, p).rgb, texture2D(tFs, vec2(-p.y, p.x)*.87 + vec2(.37, .61)).rgb, smoothstep(.36, .64, fsN(p*1.3)))/mFs, vec3(pFs)); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 q = vS*eFs; float d = length(vViewPosition)*eFs; vec3 g = mix(vec3(1.), fsT(q), .85*exp(-d/22.))*mix(vec3(1.), fsT(q*.137 + 5.), .7*exp(-d/190.)*(1. - .5*exp(-d/5.))); diffuseColor.rgb *= mix(vec3(1.), g, kFs); }`); }
// concreto manchado para plataformas y pistas: concreto(material). Usa la posición en el mundo, así que sirve para cajas y planos quietos
export function concreto(mat, esc = 1){ mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 w = (modelMatrix*vec4(position, 1.)).xyz, n = abs(mat3(modelMatrix)*normal); vS = n.y > n.x && n.y > n.z ? w.xz : n.x > n.z ? w.zy : w.xy; }'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;'); ponFoto(s, 'concreto', esc); }; mat.customProgramCacheKey = () => 'concreto'; return mat; }
