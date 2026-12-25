// Sol dibujado: superficie con granos y zonas activas, teñida con cualquier par de colores. borde > 0 aclara el borde (gas transparente de la corona); borde < 0 lo oscurece (superficie).
import * as THREE from 'three';
export const RUIDO = `float h(vec3 p){ p = fract(p*.3183 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); } float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3. - 2.*f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); } float fb(vec3 p){ return n3(p)*.5 + n3(p*2.1)*.27 + n3(p*4.3)*.15 + n3(p*8.7)*.08; }`;
export const matSol = (c0 = 0x9e3305, c1 = 0xffbd40, borde = -.55, act = .6, extra = {}) => new THREE.ShaderMaterial({ ...extra, uniforms:{ t:{ value:0 }, c0:{ value:new THREE.Color(c0) }, c1:{ value:new THREE.Color(c1) }, borde:{ value:borde }, act:{ value:act }, alfa:{ value:1 } },
 vertexShader:`varying vec3 p, n, v; void main(){ p = position; n = normalize(normalMatrix*normal); vec4 q = modelViewMatrix*vec4(position, 1.); v = -normalize(q.xyz); gl_Position = projectionMatrix*q; }`,
 fragmentShader:`varying vec3 p, n, v; uniform float t, borde, act, alfa; uniform vec3 c0, c1; ${RUIDO}
 void main(){ vec3 d = normalize(p); float mu = max(0., dot(normalize(n), normalize(v))), a = fb(d*7. + vec3(0., t*.02, 0.)), g = fb(d*34. + t*.03), z = smoothstep(.56, .74, fb(d*3.2 + 4.))*smoothstep(.75, .35, abs(d.y));
 vec3 c = mix(c0, c1, smoothstep(.25, .75, a*.55 + g*.55)); float hilo = pow(1. - abs(fb(d*vec3(16., 30., 16.) + a*3.) - .5)*2., 6.); c += (c1*.9 + .25)*z*(borde > 0. ? act*(.5 + hilo*1.6) : 0.); if (borde < 0.) c *= 1. - act*smoothstep(.75, .95, z + g*.25);
 c *= borde < 0. ? 1. + borde*(1. - pow(mu, .5)) : 1. + borde*pow(1. - mu, 2.); gl_FragColor = vec4(c, alfa);
 #include <colorspace_fragment>
 }` });
