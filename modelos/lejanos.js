// Primer plano de lo que está fuera del sistema solar: estrellas vecinas, púlsares, agujeros negros y Sagitario A*.
// Se usa desde index.html al viajar a uno de ellos. Todo va en unidades astronómicas y a escala real, centrado en el objeto.
//   Medido:   radio, achatamiento, color (temperatura), masas, órbitas y posición de las compañeras en la fecha del mapa.
//   Dibujado: el detalle de la superficie, los chorros, el gas y el fondo de estrellas de los objetos muy lejanos.
import * as THREE from 'three';

const DEG = Math.PI/180, TAU = Math.PI*2, RSOL = 0.00465047, KM = 1/149597870.7, RS1 = 2.95325*KM;   // radio del Sol y radio de Schwarzschild de 1 masa solar, en UA
const V3 = (a, b, c) => new THREE.Vector3(a, b, c);
const cap = (x, a, b) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { const u = cap((x - a)/(b - a), 0, 1); return u*u*(3 - 2*u); };

/* ---------- datos: R en radios solares, T en kelvin; a en UA, P y T0 en años, ángulos en grados (elementos sobre el plano del cielo) ---------- */
const PL = (n, a, P, i, w = 0) => ({ n, a, P:P/365.25, e:0, i, O:w, w:0, T:2015 + a, planeta:true });
const OBJ = {
  proxima:{ R:.1542, T:2992, manchas:.5, hab:[.042, .082], cuerpos:[PL('Próxima d', .02885, 5.122, 133), PL('Próxima b', .04857, 11.187, 133)] },
  alfacen:{ R:1.2175, T:5795, cuerpos:[{ n:'Alfa Centauri B', a:23.30, P:79.762, e:.51947, i:79.243, O:205.073, w:231.519, T:1955.564, R:.8591, K:5231 }] },
  barnard:{ R:.187, T:3195, manchas:.25, cuerpos:[PL('d', .0188, 2.3402, 80), PL('b', .0229, 3.1542, 80), PL('c', .0274, 4.1244, 80), PL('e', .0381, 6.7392, 80)] },
  wolf359:{ R:.144, T:2800, manchas:.6 },
  sirio:{ R:1.7144, T:9845, cuerpos:[{ n:'Sirio B', a:19.78, P:50.1284, e:.59142, i:136.336, O:45.4, w:149.161, T:1994.5715, R:.0081, K:25000 }] },
  epseri:{ R:.735, T:5084, manchas:.35, polvo:[63, 76, 34], cuerpos:[{ n:'Épsilon Eridani b', a:3.53, P:7.36, e:.26, i:34, O:0, w:0, T:2017, planeta:true }] },
  procion:{ R:2.048, T:6530, cuerpos:[{ n:'Proción B', a:15.13, P:40.84, e:.39785, i:31.408, O:100.683, w:89.23, T:1968.076, R:.0123, K:7740 }] },
  tauceti:{ R:.793, T:5344, polvo:[6.2, 52, 35] },
  altair:{ R:2.008, pol:.779, T:8600, Teq:6780, giro:.3238, eje:[50.7, 301] },
  vega:{ R:2.726, pol:.887, T:10070, Teq:8910, giro:.71, eje:[6.2, 8], polvo:[80, 170, 6] },
  arturo:{ R:25.4, T:4286, grano:5, contraste:.32 },
  trappist1:{ R:.1192, T:2566, manchas:.45, hab:[.024, .049], cuerpos:[['b',.01154,1.510826],['c',.0158,2.421937],['d',.02227,4.049219],['e',.02925,6.101013],['f',.03849,9.20754],['g',.04683,12.352446],['h',.06189,18.772866]].map(x => PL(...x, 89.8)) },
  polaris:{ R:46.27, T:6015, manchas:.8, grano:3, contraste:.25, cuerpos:[{ n:'Polaris Ab', a:17.74, P:29.416, e:.6354, i:127.57, O:201.28, w:124.54, T:2016.831, R:1.38, K:6900 }] },
  betelgeuse:{ R:764, T:3600, grano:1.5, contraste:.75, deforme:.035, ref:[[5.2, 'Órbita de Júpiter'], [9.58, 'Órbita de Saturno']],
    cuerpos:[{ n:'Siwarha (por confirmar)', a:8.7, P:5.774, e:0, i:98, O:115, w:0, T:2024.93, R:1.6, K:8000, tenue:true }] },
  j0437:{ psr:.0057575, km:11.4, cuerpos:[{ n:'Enana blanca', a:.0746, P:5.741/365.25, e:0, i:137.5, O:207, w:0, T:2015, R:.028, K:3950 }] },
  geminga:{ psr:.2371, km:12 }, vela_psr:{ psr:.08933, km:12, eje:[63.6, 130.6], viento:8500 }, cp1919:{ psr:1.3373, km:12 },
  crab:{ psr:.0337, km:12, eje:[61.3, 124], viento:78000, nebulosa:[3.5e5, 2.37e5, 125] },
  gaiabh1:{ bh:1, i:126.6, O:97.8, w:12.8, R:.99, K:5850 }, gaiabh2:{ bh:1, i:34.9, O:266.9, w:130.9, R:7.77, K:4604 }, gaiabh3:{ bh:1, i:110.6, O:136.2, w:77.3, R:4.94, K:5212 },
  cygx1:{ bh:1, i:27.5, O:64, w:0, R:22.3, K:31000, disco:.035 },
  sgra:{ M:4.297e6, niebla:1, incl:35, enjambre:1 }
};
// estrellas que giran alrededor de Sagitario A*: GRAVITY 2020 (S2) y Gillessen et al. 2017, tabla 3 · a en segundos de arco
const S0 = 8277;
const SESTRELLAS = [['S2',.12506,.884649,134.567,228.171,66.263,2018.379,16.0455],['S1',.595,.556,119.14,342.04,122.3,2001.8,166],['S4',.357,.3905,80.33,258.84,290.8,1957.4,77],['S6',.6574,.84,87.24,85.07,116.23,2108.61,192],['S8',.4047,.8031,74.37,315.43,346.7,1983.64,92.9],['S9',.2724,.644,82.41,156.6,150.6,1976.71,51.3],['S12',.2987,.8883,33.56,230.1,317.9,1995.59,58.9],['S13',.2641,.425,24.7,74.5,245.2,2004.86,49],['S14',.2863,.9761,100.59,226.38,334.59,2000.12,55.3],['S17',.3559,.397,96.83,191.62,326,1991.19,76.6],['S18',.2379,.471,110.67,49.11,349.46,1993.86,41.9],['S19',.52,.75,71.96,344.6,155.2,2005.39,135],['S21',.219,.764,58.8,259.64,166.4,2027.4,37],['S23',.253,.56,48,249,39,2024.7,45.8],['S24',.944,.897,103.67,7.93,290,2024.5,331],['S29',.428,.728,105.8,161.96,346.5,2025.96,101],['S31',.449,.5497,109.03,137.16,308,2018.07,108.6],['S38',.1416,.8201,171.1,101.06,17.99,2003.19,19.2],['S39',.37,.9236,89.36,159.03,23.3,2000.06,81.1],['S55',.1078,.7209,150.1,325.5,331.5,2009.34,12.8],['S60',.3877,.7179,126.87,170.54,29.37,2023.89,87.1],['S175',.414,.9867,88.53,326.83,68.52,2009.51,96.2]];
const CON_NOMBRE = new Set(['S2','S1','S4','S55','S38','S175','S14']);

/* ---------- color según la temperatura ---------- */
const TC = [[2500,1,.40,.20],[3000,1,.50,.26],[3600,1,.55,.29],[4300,1,.70,.42],[5200,1,.85,.62],[5800,1,.94,.80],[6600,1,.98,.93],[8600,.86,.92,1],[10000,.76,.86,1],[25000,.64,.77,1],[40000,.6,.74,1]];
function colorT(T){ let k = 1; while (k < TC.length - 1 && TC[k][0] < T) k++; const a = TC[k-1], b = TC[k], u = cap((T - a[0])/(b[0] - a[0]), 0, 1); return V3(a[1] + (b[1]-a[1])*u, a[2] + (b[2]-a[2])*u, a[3] + (b[3]-a[3])*u); }

/* ---------- sombreadores ---------- */
const LV = `#include <common>
#include <logdepthbuf_pars_vertex>
`, LVE = `
#include <logdepthbuf_vertex>
`, LF = `#include <logdepthbuf_pars_fragment>
`, LFE = `
#include <logdepthbuf_fragment>
`;
const RUIDO = `float h1(vec3 p){ p = fract(p*.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ float s = 0., a = .5; mat3 m = mat3(0., .8, .6, -.8, .36, -.48, -.6, -.48, .64); for (int i = 0; i < 5; i++){ s += a*n3(p); p = m*p*2.03 + 7.1; a *= .5; } return s/.97; }
`;
const matEstrella = o => new THREE.ShaderMaterial({
  uniforms:{ uC:{value:colorT(o.T)}, uF:{value:colorT((o.Teq || o.T)*(o.Teq ? 1 : .8))}, uG:{value:o.grano || 11}, uK:{value:o.contraste ?? .2}, uM:{value:o.manchas || 0}, uE:{value:o.Teq ? 1 : 0}, uD:{value:o.deforme || 0}, uL:{value:V3(0,0,0)}, uT:{value:0} },
  vertexShader: LV + RUIDO + `uniform float uD, uT; uniform vec3 uL; varying vec3 vP, vN, vV; void main(){ vP = position; vec3 p = position;
    if (uD > 0.) p *= 1. + uD*2.*(fb(position*1.7 + uT*.02) - .5);
    float l = max(dot(normalize(position), normalize(uL + 1e-6)), 0.)*step(1e-4, dot(uL, uL)); p *= 1. + .15*l*l*l*l;
    vec4 mv = modelViewMatrix*vec4(p, 1.); vN = normalMatrix*normal; vV = -mv.xyz; gl_Position = projectionMatrix*mv;` + LVE + '}',
  fragmentShader: LF + RUIDO + `uniform vec3 uC, uF; uniform float uG, uK, uM, uE, uT; varying vec3 vP, vN, vV; void main(){ ` + LFE + `
    vec3 p = normalize(vP); float mu = clamp(dot(normalize(vN), normalize(vV)), 0., 1.);
    float a = fb(p*uG + vec3(0., uT*.05, uT*.03)), b = fb(p*uG*2.7 - vec3(uT*.04, 0., 0.) + a*1.6), g = clamp((.62*a + .38*b - .5)*3.2, -1., 1.);
    vec3 c = mix(uC, uF, uE*(1. - p.y*p.y)); vec3 frio = mix(c, uF, .5*(1. - uE)); c = mix(c, frio, clamp(-g*uK*2.2, 0., 1.)); c *= 1. + g*uK;
    float m = smoothstep(.60, .70, fb(p*2.3 + 11.)); c *= 1. - uM*.6*m;
    float f = smoothstep(.66, .74, fb(p*3.1 - 5. + a*.4)); c *= 1. + uM*.35*f;
    c *= 1. - vec3(.42, .54, .66)*(1. - sqrt(mu)); c *= 1. - .25*pow(1. - mu, 5.);
    gl_FragColor = vec4(c*1.12, 1.); }` });
const matHalo = () => new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{ uC:{value:V3(1,1,1)}, uR:{value:.2}, uI:{value:1} },
  vertexShader: LV + 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.);' + LVE + '}',
  fragmentShader: LF + `uniform vec3 uC; uniform float uR, uI; varying vec2 q; void main(){ ` + LFE + ` float r = length(q); if (r > 1.) discard; float x = max(r - uR*.94, 0.)/(1. - uR*.94);
    float a = (exp(-x*9.)*.75 + exp(-x*3.2)*.2)*(1. - smoothstep(.55, 1., r)); gl_FragColor = vec4(uC*a*uI, 1.); }` });
// puntos: tamaño fijo en pixeles o tamaño real (aS, en UA), lo que sea mayor
const matPuntos = (min, blando) => new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{ uK:{value:1}, uP:{value:1}, uMin:{value:min || 0}, uI:{value:1} },
  vertexShader: LV + `attribute vec4 aC; attribute float aS; uniform float uK, uP, uMin; varying vec4 vC; void main(){ vC = aC; vec4 mv = modelViewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*mv; gl_PointSize = ${min === null ? 'aS' : 'min(max(uMin, aS*uK*uP/max(-mv.z, 1e-6)), 900.)'};` + LVE + '}',
  fragmentShader: LF + `uniform float uI; varying vec4 vC; void main(){ ` + LFE + ` float d = length(gl_PointCoord - .5); float a = ${blando ? 'pow(max(1. - d*2., 0.), 1.6)' : 'smoothstep(.5, .18, d)'}; gl_FragColor = vec4(vC.rgb*vC.a*a*uI, 1.); }` });
function puntos(n, min, blando){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n*3), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(n*4), 4)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(n), 1));
  const p = new THREE.Points(g, matPuntos(min, blando)); p.frustumCulled = false; return p; }
const matDisco = () => new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:{ uRi:{value:1}, uRo:{value:2}, uT:{value:0}, uI:{value:1} },
  vertexShader: LV + 'varying vec2 q; uniform float uRo; void main(){ q = position.xy*uRo; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.);' + LVE + '}',
  fragmentShader: LF + RUIDO + `uniform float uRi, uRo, uT, uI; varying vec2 q; void main(){ ` + LFE + ` float r = length(q); if (r > uRo || r < uRi) discard; float x = log(r/uRo)/log(1e-3); float ph = atan(q.y, q.x);
    float s = r/uRo, an = ph - uT*1.4*pow(max(s, .04), -1.); float n = fb(vec3(cos(an)*3.*s + 3., sin(an)*3.*s, 2.)*1.6 + vec3(0., 0., log(s)*1.2));
    vec3 c = mix(vec3(1., .46, .16), vec3(1., .86, .66), smoothstep(0., .35, x)); c = mix(c, vec3(.78, .88, 1.), smoothstep(.3, .8, x));
    float al = smoothstep(1., .72, s)*(.35 + .9*n)*mix(.55, 1., smoothstep(0., .5, x)); gl_FragColor = vec4(c*(.7 + 1.5*smoothstep(0., .7, x)), clamp(al, 0., 1.)*uI); }` });
const matHab = (a, b) => new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:{}, vertexShader: LV + 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.);' + LVE + '}',
  fragmentShader: LF + `varying vec2 q; void main(){ ` + LFE + ` float r = length(q)*${b.toFixed(5)}; float a = smoothstep(${(a*.94).toFixed(5)}, ${(a*1.06).toFixed(5)}, r)*(1. - smoothstep(${(b*.93).toFixed(5)}, ${b.toFixed(5)}, r)); gl_FragColor = vec4(.25, .85, .5, a*.13); }` });
const matHaz = () => new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, vertexShader: LV + 'varying float h; varying vec3 n, v; void main(){ h = uv.y; vec4 mv = modelViewMatrix*vec4(position, 1.); n = normalMatrix*normal; v = -mv.xyz; gl_Position = projectionMatrix*mv;' + LVE + '}',
  fragmentShader: LF + `varying float h; varying vec3 n, v; void main(){ ` + LFE + ` float e = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(vec3(.55, .82, 1.)*pow(e, 1.5)*.5*exp(-(1. - h)*3.4)*smoothstep(0., .1, h), 1.); }` });

// Agujero negro: cada píxel sigue un rayo de luz que se curva (Schwarzschild, sin giro; unidad = radio del horizonte). Es la misma física de «agujeros-negros/».
const LENTE = RUIDO + `varying vec2 vN; uniform mat4 pI; uniform mat3 vM, G; uniform vec3 P, sd, sc; uniform samplerCube T; uniform float t, rin, rout, den, sa, tm, mist, jet;
float n2(vec2 p){ return n3(vec3(p, 1.5)); }
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }
vec3 bg(vec3 d){ vec3 c = textureCube(T, G*d).rgb*1.15; if (sa > 0.){ float n = length(cross(d, sd)), an = dot(d, sd) > 0. ? asin(min(n, 1.)) : 3.14, e = an/sa; c += e < 1. ? sc*(.5 + .9*sqrt(1. - e*e)) : sc*.5*exp(-(an - sa)/(.22*sa + .012)); } return c; }
vec3 disk(vec2 q, float r, vec3 v, out float al){ float x = r/rin, w = 5.2*pow(r, -1.5), T0 = 7., p1 = fract(t/T0), p2 = fract(t/T0 + .5), k = abs(p1 - .5)*2.; vec2 a = rot(q, w*T0*(p1 - .5)), b = rot(q, w*T0*(p2 - .5));
  float n = mix(.6*n2(a*1.1) + .4*n2(a*2.9), .6*n2(b*1.1) + .4*n2(b*2.9), k), be = sqrt(.5/(r - 1.)), g = sqrt(1. - 1.5/r)/(1. - be*dot(vec3(-q.y, 0., q.x)/r, -normalize(v))), f = pow(x, -.75)*pow(max(1. - sqrt(1./x), 0.) + .03, .25)*2.05*g*tm;
  al = den*smoothstep(rout, rout*.72, r)*smoothstep(rin*.97, rin*1.06, r)*(.45 + .9*n); vec3 c = f < .55 ? mix(vec3(.42, .06, .01), vec3(1., .42, .12), f/.55) : f < 1.05 ? mix(vec3(1., .42, .12), vec3(1., .86, .64), (f - .55)/.5) : mix(vec3(1., .86, .64), vec3(.78, .88, 1.), min((f - 1.05)/.7, 1.)); return c*(.25 + 1.25*pow(f, 1.9))*(.55 + .8*n); }
void main(){ vec4 q4 = pI*vec4(vN, -1., 1.); vec3 v = normalize(vM*(q4.xyz/q4.w)), p = P, c = vec3(0.); float D = length(P), b = length(cross(P, v)), borde = 1. - smoothstep(15., 22., b); if (borde <= 0. || (D > 22. && dot(P, v) > 0.)){ gl_FragColor = vec4(0.); return; }
  if (D > 40.){ p = P + v*(-dot(P, v) - sqrt(max(1600. - b*b, 0.))); } vec3 h = cross(p, v), v0 = v; float h2 = dot(h, h), A = 0., rm = min(D, 40.) + 1., r = 0.; bool in_ = false;
  for (int i = 0; i < 110; i++){ float r2 = dot(p, p); r = sqrt(r2); if (r < 1.015){ in_ = true; break; } if (r > rm && dot(p, v) > 0.) break; float ds = r*(r < 5. ? .085 : .16); v -= 1.5*h2*p/(r2*r2*r)*ds*.5; vec3 n = p + v*ds; float n1 = length(n); v -= 1.5*h2*n/pow(n1, 5.)*ds*.5;
    if (den > 0. && p.y*n.y < 0.){ vec3 q = mix(p, n, p.y/(p.y - n.y)); float rr = length(q.xz); if (rr > rin*.97 && rr < rout){ float al; vec3 e = disk(q.xz, rr, v, al); al = min(al, 1.); c += (1. - A)*e*al; A += (1. - A)*al; if (A > .985) break; } }
    if (jet > 0. && r < 26.){ float y = abs(p.y); if (y > 1.4){ float ro = length(p.xz)/(.22 + .075*y); c += (1. - A)*vec3(.45, .66, 1.)*jet*ds*.3*exp(-ro*ro)*exp(-y/9.)*(.7 + .5*n2(vec2(y*1.3 - t*5., 2.))); } }
    if (mist > 0.) c += (1. - A)*vec3(1., .5, .2)*mist*ds*exp(-abs(r - 3.3)*(r < 3.3 ? 2.2 : .62))*exp(-7.*p.y*p.y/r2)*(.35 + 1.3*n2(rot(p.xz, -t*4.8*pow(max(r, 2.), -1.5))*.9));
    p = n; }
  vec3 luz = pow(1. - exp(-c*1.35), vec3(.86)); if (!in_ && A < .985 && r > 2.6) luz += (1. - A)*bg(normalize(v)); gl_FragColor = vec4(luz*borde, borde); }`;

/* ---------- órbitas: elementos sobre el plano del cielo → posición en el mapa ---------- */
function marco(b, radec){ const N = V3(...radec(b.ra, b.dec + 90)), E = V3(...radec(b.ra + 90, 0)); return { away:V3(...b.pos).normalize(), N, E }; }
function orbita(m, o){
  const i = o.i*DEG, O = o.O*DEG, w = o.w*DEG, cO = Math.cos(O), sO = Math.sin(O), cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(i), si = Math.sin(i);
  const mix = (n, e, z) => V3(0,0,0).addScaledVector(m.N, n).addScaledVector(m.E, e).addScaledVector(m.away, z);
  const X = mix(cO*cw - sO*sw*ci, sO*cw + cO*sw*ci, sw*si), Y = mix(-cO*sw - sO*cw*ci, -sO*sw + cO*cw*ci, cw*si), k = Math.sqrt(1 - o.e*o.e);
  const enE = (E, out = V3()) => out.set(0,0,0).addScaledVector(X, o.a*(Math.cos(E) - o.e)).addScaledVector(Y, o.a*k*Math.sin(E));
  const en = (yr, out) => { const M = TAU*(((yr - o.T)/o.P) % 1); let E = M + o.e*Math.sin(M); for (let j = 0; j < 12; j++) E -= (E - o.e*Math.sin(E) - M)/(1 - o.e*Math.cos(E)); return enE(E, out); };
  return { en, enE, normal:X.clone().cross(Y).normalize(), X, Y };
}
function linea(o, color, op){ const a = new Float32Array(361*3), v = V3(); for (let k = 0; k <= 360; k++){ o.enE(TAU*k/360, v); a.set([v.x, v.y, v.z], k*3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent:true, opacity:op, depthWrite:false })); l.frustumCulled = false; return l; }
const qEje = (y, x) => { const Y = y.clone().normalize(), X = (x || (Math.abs(Y.z) < .9 ? V3(0,0,1) : V3(1,0,0))).clone(); X.addScaledVector(Y, -X.dot(Y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y))); };
const azar = s => () => (s = (s*1664525 + 1013904223) >>> 0)/4294967296;

export function crearLejanos({ renderer, camera, skyScene, skyGroup, radec, capa, DPR }){
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .001, 1e9), raiz = new THREE.Group(); esc.add(raiz);
  const esfera = new THREE.SphereGeometry(1, 96, 64), esferita = new THREE.SphereGeometry(1, 40, 26), plano = new THREE.PlaneGeometry(2, 2), cache = {};
  let actual = null, tGiro = 0, tVida = 0, pres = 220000, lento = 0;

  // estrellas de fondo dibujadas para los sitios donde ya no vale nuestro cielo
  const fondo = (() => { const N = 5200, R = azar(4242), g = new THREE.BufferGeometry(), p = new Float32Array(N*3), c = new Float32Array(N*4), s = new Float32Array(N);
    const up = V3(...radec(192.859, 27.128)), a = V3(...radec(266.405, -28.936)), b = up.clone().cross(a);
    for (let i = 0; i < N; i++){ const u = R()*TAU, z = i < 2400 ? 2*R() - 1 : cap((R() + R() + R() - 1.5)*.32, -1, 1), k = Math.sqrt(1 - z*z), d = V3(0,0,0).addScaledVector(a, k*Math.cos(u)).addScaledVector(b, k*Math.sin(u)).addScaledVector(up, z), m = Math.pow(R(), 7), q = colorT(3200 + 9000*R()*R());
      p.set([d.x, d.y, d.z], i*3); const l = .4 + 1.1*m; c.set([q.x*l, q.y*l, q.z*l, 1], i*4); s[i] = (1.2 + 2.6*m)*DPR; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
    const f = new THREE.Points(g, new THREE.ShaderMaterial({ transparent:true, depthTest:false, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{ uF:{value:0} }, vertexShader:'attribute vec4 aC; attribute float aS; varying vec4 vC; void main(){ vC = aC; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); gl_PointSize = aS; }', fragmentShader:'uniform float uF; varying vec4 vC; void main(){ gl_FragColor = vec4(vC.rgb*smoothstep(.5, .1, length(gl_PointCoord - .5))*uF, 1.); }' }));
    f.frustumCulled = false; f.visible = false; skyGroup.add(f); return f; })();

  // lente del agujero negro: se dibuja a menos resolución en una textura y se pone encima
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer:false }), cubo = new THREE.WebGLCubeRenderTarget(512), cubCam = new THREE.CubeCamera(.01, 100, cubo), orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uL = { pI:{value:new THREE.Matrix4()}, vM:{value:new THREE.Matrix3()}, G:{value:new THREE.Matrix3()}, P:{value:V3()}, sd:{value:V3(0,0,1)}, sc:{value:V3()}, T:{value:cubo.texture}, rect:{value:new THREE.Vector4(-1,-1,1,1)} };
  for (const n of ['t','rin','rout','den','sa','tm','mist','jet']) uL[n] = { value:0 };
  const VR = 'uniform vec4 rect; varying vec2 vN; varying vec2 vU; void main(){ vU = uv; vN = mix(rect.xy, rect.zw, uv); gl_Position = vec4(POS, 0., 1.); }';
  const eLente = new THREE.Scene(), mLente = new THREE.Mesh(plano, new THREE.ShaderMaterial({ depthTest:false, depthWrite:false, uniforms:uL, vertexShader:VR.replace('POS', 'position.xy'), fragmentShader:LENTE })); mLente.frustumCulled = false; eLente.add(mLente);
  const eCopia = new THREE.Scene(), mCopia = new THREE.Mesh(plano, new THREE.ShaderMaterial({ depthTest:false, depthWrite:false, transparent:true, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendEquation:THREE.AddEquation, uniforms:{ M:{value:rt.texture}, rect:uL.rect }, vertexShader:VR.replace('POS', 'vN'), fragmentShader:'uniform sampler2D M; varying vec2 vU; void main(){ gl_FragColor = texture2D(M, vU); }' })); mCopia.frustumCulled = false; eCopia.add(mCopia);

  const halo = () => { const h = new THREE.Mesh(plano, matHalo()); h.frustumCulled = false; h.renderOrder = 3; return h; };
  const etq = (n, tenue) => { const el = document.createElement('div'); el.className = 'lbl k-nstar'; el.textContent = n; el.style.display = 'none'; el.style.pointerEvents = 'none'; if (tenue) el.style.opacity = '.75'; capa.appendChild(el); return el; };

  function estrella(o, geo = esfera){ const g = new THREE.Group(), m = new THREE.Mesh(geo, matEstrella(o)), h = halo(); m.scale.set(o.R*RSOL, o.R*RSOL*(o.pol || 1), o.R*RSOL); h.material.uniforms.uC.value.copy(colorT(o.T)); g.add(m); return { g, m, h, R:o.R*RSOL }; }

  function construir(b){
    const o = OBJ[b.id]; if (!o) return null; const g = new THREE.Group(), M = marco(b, radec), it = { b, o, g, M, cuerpos:[], etqs:[], dir:M.away.clone().multiplyScalar(-1), ref:[] }, R = azar(b.id.length*7919 + b.ra*100 | 0);
    const ejeCielo = (i, pa) => V3(0,0,0).addScaledVector(M.away, -Math.cos(i*DEG)).addScaledVector(M.N, Math.sin(i*DEG)*Math.cos(pa*DEG)).addScaledVector(M.E, Math.sin(i*DEG)*Math.sin(pa*DEG));
    it.eje = o.eje ? ejeCielo(...o.eje) : ejeCielo(58, 20 + R()*300);
    const lado = n => { const x = M.away.clone().multiplyScalar(-1); x.addScaledVector(n, -x.dot(n)); if (x.lengthSq() < .02) x.copy(M.N).addScaledVector(n, -M.N.dot(n)); return x.normalize(); };
    const mirar = (n, alt) => lado(n).multiplyScalar(Math.cos(alt*DEG)).addScaledVector(n, Math.sin(alt*DEG)).normalize();
    // cuerpo central
    if (o.psr){ it.rR = o.km*KM; it.psr = new THREE.Group(); g.add(it.psr); const ns = new THREE.Mesh(esferita, matEstrella({ T:30000, grano:4, contraste:.12 })); ns.scale.setScalar(it.rR); it.psr.add(ns);
      const mg = new THREE.Group(); mg.rotation.z = (b.id === 'cp1919' ? 38 : 52)*DEG; it.psr.add(mg); const pts = [];
      for (const L of [3.2, 5.2, 8]) for (let k = 0; k < 9; k++){ const f = TAU*(k + L*.13)/9, t0 = Math.asin(Math.sqrt(1/L)); let q = null; for (let j = 0; j <= 46; j++){ const t = t0 + (Math.PI - 2*t0)*j/46, r = L*Math.sin(t)**2*it.rR, w = [r*Math.sin(t)*Math.cos(f), r*Math.cos(t), r*Math.sin(t)*Math.sin(f)]; if (q) pts.push(...q, ...w); q = w; } }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3)); const ln = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color:0x5f9dff, transparent:true, opacity:.34, blending:THREE.AdditiveBlending, depthWrite:false })); ln.frustumCulled = false; mg.add(ln);
      for (const s of [1, -1]){ const L = 60, c = new THREE.ConeGeometry(L*.13, L, 40, 1, true); c.translate(0, -L/2, 0); c.rotateX(s > 0 ? Math.PI : 0); const k = new THREE.Mesh(c, matHaz()); k.scale.setScalar(it.rR); k.frustumCulled = false; mg.add(k); const pt = new THREE.Mesh(esferita, new THREE.MeshBasicMaterial({ color:0xffffff })); pt.scale.setScalar(it.rR*.16); pt.position.y = s*it.rR*.95; mg.add(pt); }
      it.psr.quaternion.copy(qEje(it.eje)); it.q0 = it.psr.quaternion.clone(); it.halo = halo(); it.halo.material.uniforms.uC.value.set(.55, .78, 1); g.add(it.halo); it.dir = mirar(it.eje, 12); it.f = Math.min(1/o.psr, .8);
      if (o.viento){ const n = it.eje, q = qEje(n), X = V3(1,0,0).applyQuaternion(q), Z = V3(0,0,1).applyQuaternion(q), N = 2600, p = puntos(N, 1.2*DPR, true), P = p.geometry.attributes, W = o.viento;
        for (let k = 0; k < N; k++){ const v = V3(), f = R()*TAU, ch = k < 1500 ? 0 : k < 2050 ? 1 : 2; let c; if (ch === 0){ const r = W*(k % 3 ? 1 : .42)*(1 + (R() - .5)*.14); v.addScaledVector(X, r*Math.cos(f)).addScaledVector(Z, r*Math.sin(f)).addScaledVector(n, (R() - .5)*W*.08); c = [.5,.75,1,.1]; } else if (ch === 1){ const u = R(), s = k % 2 ? 1 : -1; v.addScaledVector(n, s*u*W*1.9).addScaledVector(X, (R() - .5)*W*.13*(.3 + u) + (s > 0 ? .25 : -.18)*W*u*u).addScaledVector(Z, (R() - .5)*W*.13*(.3 + u)); c = [.7,.85,1,.12*(1 - u*.7)]; } else { const r = W*Math.sqrt(R()); v.addScaledVector(X, r*Math.cos(f)).addScaledVector(Z, r*Math.sin(f)).addScaledVector(n, (R() - .5)*W*.12); c = [.35,.55,1,.06]; }
          P.position.setXYZ(k, v.x, v.y, v.z); P.aC.setXYZW(k, ...c); P.aS.setX(k, W*(.06 + .12*R())); } it.viento = p; g.add(p); }
      if (o.nebulosa){ const [A, B, pa] = o.nebulosa, u = V3(0,0,0).addScaledVector(M.N, Math.cos(pa*DEG)).addScaledVector(M.E, Math.sin(pa*DEG)), w = V3().crossVectors(M.away, u), N = 9000, p = puntos(N, 1.3*DPR, true), P = p.geometry.attributes, fil = [];
        for (let k = 0; k < 95; k++){ const d = V3(R() - .5, R() - .5, R() - .5).normalize(); fil.push([d, V3(R() - .5, R() - .5, R() - .5).normalize().cross(d).normalize(), .35 + R()*.8, R()]); }
        for (let k = 0; k < N; k++){ const niebla = k < 700; let d, r, c, s; if (niebla){ d = V3(R() - .5, R() - .5, R() - .5).normalize(); r = Math.cbrt(R())*.8; c = [.32,.42,.8,.05]; s = .3*A; } else { const f = fil[k % 95], t = (R() - .5)*f[2]*2; d = f[0].clone().multiplyScalar(Math.cos(t)).addScaledVector(f[1], Math.sin(t)); d.add(V3(R() - .5, R() - .5, R() - .5).multiplyScalar(.05)); r = .78 + .24*Math.sin(t*4 + f[3]*9)*.5 + (R() - .5)*.05; const z = f[3] + (R() - .5)*.3; c = z < .55 ? [1,.36,.2,.5] : z < .8 ? [1,.68,.3,.45] : [.35,.95,.7,.42]; s = .02*A*(.5 + R()); }
          const v = V3(0,0,0).addScaledVector(u, d.x*A*r).addScaledVector(w, d.y*B*r).addScaledVector(M.away, d.z*B*r); P.position.setXYZ(k, v.x, v.y, v.z); P.aC.setXYZW(k, ...c); P.aS.setX(k, s); } it.nebulosa = p; g.add(p); }
    } else if (o.bh || o.niebla){ const q = b.bh, Mm = o.M || q.M; it.rs = Mm*RS1; it.punto = halo(); it.punto.material.uniforms.uC.value.set(...(o.disco ? [.85,.92,1] : o.niebla ? [1,.62,.3] : [.5,.42,.75])); g.add(it.punto);
      if (o.bh){ const el = { a:Math.cbrt((q.M + q.Mc)*(q.Pd/365.25)**2), P:q.Pd/365.25, e:q.e, i:o.i, O:o.O, w:o.w, T:2016 }; it.cuerpos.push(cuerpo(it, { ...el, n:b.id === 'cygx1' ? 'Supergigante azul' : 'Su estrella', R:o.R, K:o.K })); it.normal = it.cuerpos[0].orb.normal; }
      else it.normal = ejeCielo(o.incl, 60);
      it.qD = qEje(it.normal); it.dir = mirar(it.normal, o.disco ? 14 : o.niebla ? 28 : 10);
      if (o.disco){ it.disco = new THREE.Mesh(plano, matDisco()); it.disco.scale.setScalar(o.disco); it.disco.material.uniforms.uRo.value = o.disco; it.disco.material.uniforms.uRi.value = it.rs*11; it.disco.quaternion.copy(it.qD).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1,0,0), -Math.PI/2)); it.disco.frustumCulled = false; it.disco.renderOrder = 1; g.add(it.disco);
        const n = 900; it.chorro = puntos(n, 1.3*DPR, true); it.cs = new Float32Array(n*4).map(() => R()); g.add(it.chorro); }
      if (o.enjambre) for (const s of SESTRELLAS) it.cuerpos.push(cuerpo(it, { n:s[0], a:s[1]*S0, e:s[2], i:s[3], O:s[4], w:s[5], T:s[6], P:s[7], R:s[0] === 'S2' ? 5.5 : 5, K:22000, puntito:true, sinNombre:!CON_NOMBRE.has(s[0]), fuerte:s[0] === 'S2' }));
    } else { const s = it.estrella = estrella(o); it.rR = s.R; g.add(s.g); it.halo = s.h; g.add(s.h); s.m.quaternion.copy(qEje(it.eje)); it.q0 = s.m.quaternion.clone(); if (o.Teq) it.dir = mirar(it.eje, 14); }
    if (!o.bh) for (const c of o.cuerpos || []) it.cuerpos.push(cuerpo(it, c));
    const n0 = it.cuerpos[0] && !o.enjambre ? it.cuerpos[0].orb.normal : null; if (n0 && !o.bh && !o.psr && !o.Teq) it.dir = mirar(n0.clone().multiplyScalar(n0.dot(M.away) > 0 ? -1 : 1), 24);
    if (o.hab){ const m = new THREE.Mesh(plano, matHab(...o.hab)); m.scale.setScalar(o.hab[1]); m.quaternion.copy(qEje(n0)).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1,0,0), -Math.PI/2)); m.frustumCulled = false; g.add(m); }
    if (o.polvo){ const [r1, r2, i] = o.polvo, n = o.eje ? it.eje : n0 || ejeCielo(i, 0), q = qEje(n), N = 3600, p = puntos(N, 1.25*DPR, true), P = p.geometry.attributes, v = V3(); if (!n0) it.dirSis = mirar(n, 26); for (let k = 0; k < N; k++){ const r = Math.sqrt(r1*r1 + (r2*r2 - r1*r1)*R()), f = R()*TAU; v.set(r*Math.cos(f), (R() + R() - 1)*r*.03, r*Math.sin(f)).applyQuaternion(q); P.position.setXYZ(k, v.x, v.y, v.z); P.aC.setXYZW(k, .9, .7, .48, .34 + .4*R()); P.aS.setX(k, r2*.012); } it.polvo = p; g.add(p); }
    for (const [r, n] of o.ref || []){ const q = qEje(n0), a = new Float32Array(181*3), v = V3(); for (let k = 0; k <= 180; k++){ v.set(r*Math.cos(TAU*k/180), 0, r*Math.sin(TAU*k/180)).applyQuaternion(q); a.set([v.x, v.y, v.z], k*3); } const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(a, 3)); const l = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color:0x9fb0cc, transparent:true, opacity:.5, depthWrite:false })); l.frustumCulled = false; g.add(l); it.ref.push({ p:V3(r*(r < 6 ? .5 : -.77), 0, r*(r < 6 ? .866 : .64)).applyQuaternion(q), el:etq(n, true), r }); }
    it.pts = puntos(it.cuerpos.length + 1, null, false); it.pts.renderOrder = 4; g.add(it.pts); g.visible = false; raiz.add(g); return it;
  }
  function cuerpo(it, c){ const orb = orbita(it.M, c), k = { c, orb, p:V3() }; k.lin = linea(orb, c.planeta ? 0x7fb0e6 : c.fuerte ? 0xffd86a : 0xa9b8d6, c.tenue ? .22 : c.puntito && !c.fuerte ? .2 : .42); it.g.add(k.lin); k.col = c.planeta ? V3(.7,.86,1) : colorT(c.K);
    if (!c.sinNombre) k.el = etq(c.n, c.tenue); if (!c.planeta && !c.puntito){ const s = estrella({ R:c.R, T:c.K, grano:c.R > 5 ? 7 : 11, contraste:.16 }, esferita); k.R = s.R; k.g = s.g; k.m = s.m; k.h = s.h; it.g.add(s.g, s.h); } return k; }

  function preparar(b){ if (cache[b.id]) return cache[b.id]; const it = construir(b); cache[b.id] = it || 'nada'; return it; }
  const vista = (b, nivel) => { const it = preparar(b); if (!it || it === 'nada') return null; return (nivel === 1 && it.dirSis || it.dir).clone(); };
  function quitar(){ if (actual){ actual.g.visible = false; for (const k of actual.cuerpos) if (k.el) k.el.style.display = 'none'; for (const r of actual.ref) r.el.style.display = 'none'; actual = null; } }

  const tmp = V3(), pr = V3(), qg = new THREE.Quaternion(), EY = V3(0,1,0);
  // d = distancia de la cámara en UA; k = escala con la que esa distancia vale 10 unidades de la escena
  function dibujar(b, { jd, dt, fpx, W, H, anda, cielo }){
    const it = preparar(b), res = { vis:false, px:0 }; if (!it || it === 'nada') return res; if (actual !== it){ quitar(); actual = it; it.g.visible = true; it.cieloListo = false; }
    const d = camera.position.length(), k = 10/d, o = it.o, yr = 2000 + (jd - 2451545)/365.25; tVida += Math.min(dt, .1); if (anda) tGiro += dt;
    raiz.scale.setScalar(k); cam.position.copy(camera.position).multiplyScalar(k); cam.quaternion.copy(camera.quaternion); cam.fov = camera.fov; cam.aspect = camera.aspect;
    if (camera.view && camera.view.enabled){ const v = camera.view; cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); } else if (cam.view && cam.view.enabled) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const ponHalo = (h, R, p, min, I) => { const dd = Math.max(tmp.copy(camera.position).sub(p).length(), 1e-12), rmin = min*DPR/(fpx*DPR)*dd, r = Math.max(R*4, rmin); h.position.copy(p); h.quaternion.copy(camera.quaternion); h.scale.setScalar(r); h.material.uniforms.uR.value = Math.min(R/r, .25); h.material.uniforms.uI.value = I; };
    const A = it.pts.geometry.attributes, W0 = V3(0,0,0), px0 = (it.rR || it.rs*2.6)/d*fpx; let np = 0; res.px = px0;
    const punto = (p, c, s, a) => { A.position.setXYZ(np, p.x, p.y, p.z); A.aC.setXYZW(np, c.x, c.y, c.z, a); A.aS.setX(np, s); np++; };
    // central
    if (it.estrella){ it.estrella.m.material.uniforms.uT.value = tVida; const w = o.giro ? Math.min(1/o.giro, .12)*tGiro : tGiro*.02; it.estrella.m.quaternion.copy(it.q0).multiply(qg.setFromAxisAngle(EY, w*TAU)); it.estrella.g.visible = px0 > .8; ponHalo(it.halo, it.rR*(o.pol || 1), W0, 17, .95); if (px0 < 2.2) punto(W0, it.halo.material.uniforms.uC.value, 11*DPR, 1); }
    if (it.psr){ it.psr.visible = px0 > .5; it.psr.quaternion.copy(it.q0).multiply(qg.setFromAxisAngle(EY, (tGiro*it.f % 1)*TAU)); ponHalo(it.halo, it.rR, W0, 17, .85);
      if (it.viento){ const r = o.viento/d*fpx; it.viento.visible = r > 5 && r < 6e4; it.viento.material.uniforms.uI.value = suave(5, 40, r); } if (it.nebulosa){ const r = o.nebulosa[0]/d*fpx; it.nebulosa.visible = r > 6 && r < 6e4; it.nebulosa.material.uniforms.uI.value = suave(6, 40, r); } }
    // compañeras
    for (const c of it.cuerpos){ c.orb.en(yr, c.p); c.lin.visible = d > c.c.a*.06; const dd = tmp.copy(camera.position).sub(c.p).length(), r = (c.R || 0)/dd*fpx; c.px = r;
      if (c.g){ c.g.position.copy(c.p); c.g.visible = r > .8; c.m.material.uniforms.uT.value = tVida; ponHalo(c.h, c.R, c.p, c.c.K > 20000 || c.c.R > 1 ? 13 : 9, c.c.tenue ? .45 : .8); if (o.disco){ tmp.copy(c.p).multiplyScalar(-1).normalize().applyQuaternion(qg.copy(c.m.quaternion).invert()); c.m.material.uniforms.uL.value.copy(tmp); } }
      if (r < 2.2) punto(c.p, c.col, (c.c.planeta ? 7 : c.c.fuerte ? 9 : c.c.puntito ? 6 : 6.5)*DPR, c.c.tenue ? .5 : 1); }
    A.position.needsUpdate = A.aC.needsUpdate = A.aS.needsUpdate = true; it.pts.geometry.setDrawRange(0, np);
    for (const q of [it.viento, it.nebulosa, it.polvo, it.chorro]) if (q){ q.material.uniforms.uK.value = k; q.material.uniforms.uP.value = fpx*DPR; }
    // agujero negro
    let lente = false; if (it.rs){ const D = d/it.rs, pr0 = 2.6*it.rs/d*fpx; lente = pr0 > 1.2; ponHalo(it.punto, 0, W0, o.disco ? 15 : 9, (o.disco ? 1.1 : o.niebla ? .9 : .55)*(1 - suave(1.2, 5, pr0)));
      if (it.disco){ it.disco.material.uniforms.uT.value = tVida*.35; it.disco.material.uniforms.uI.value = suave(400, 5000, D); it.disco.visible = D > 400;
        const est = it.cuerpos[0], u = est.p.clone(), a = u.length(); u.normalize(); const w = V3().crossVectors(it.normal, u), P = it.chorro.geometry.attributes, n = it.cs.length/4, r0 = a - est.R*1.05, r1 = o.disco*.9; it.chorro.visible = D > 5000 && a/d*fpx > 12;
        if (it.chorro.visible){ for (let i = 0; i < n; i++){ const s = (it.cs[i*4] + tVida*.16*(.8 + .4*it.cs[i*4+3])) % 1, r = r0 + (r1 - r0)*s, f = 1.15*s*s, an = (.05 - .015*s)*a, y = (it.cs[i*4+1] + it.cs[i*4+2] - 1)*an, z = (it.cs[i*4+2] - .5)*an*.8; tmp.set(0,0,0).addScaledVector(u, r*Math.cos(f) - y*Math.sin(f)).addScaledVector(w, r*Math.sin(f) + y*Math.cos(f)).addScaledVector(it.normal, z); P.position.setXYZ(i, tmp.x, tmp.y, tmp.z); P.aC.setXYZW(i, 1 - .25*(1 - s), .72, .5 + .45*(1 - s), .085*Math.min(1, s*8)*(1 - .4*s)); P.aS.setX(i, a*(.03 + .03*it.cs[i*4+3])); } P.position.needsUpdate = P.aC.needsUpdate = P.aS.needsUpdate = true; } } }
    // fondo de estrellas dibujado: aparece donde nuestro cielo ya no sirve
    fondo.visible = cielo > .01; fondo.material.uniforms.uF.value = cielo;
    renderer.clearDepth(); renderer.render(esc, cam); res.vis = true;
    if (lente) pintarLente(it, d, fpx, W, H, dt); 
    // nombres
    const put = (el, p, ok) => { pr.copy(p).multiplyScalar(k).project(cam); const w = el.textContent.length*7 + 18, y = (-pr.y*.5 + .5)*H; let x = (pr.x*.5 + .5)*W; if (x + w > W - 4) x -= w + 8; if (!ok || pr.z > 1 || Math.abs(pr.x) > 1 || Math.abs(pr.y) > 1){ el.style.display = 'none'; return; } res.cajas.push([x, y - 20, x + w, y + 4]); el.style.display = 'block'; el.style.transform = `translate(${(x + 8).toFixed(1)}px,${(y - 20).toFixed(1)}px)`; };
    res.cajas = []; for (const c of it.cuerpos) if (c.el){ const sep = c.p.length()/d*fpx; put(c.el, c.p, sep > Math.max(18, px0*1.05 + 6) && c.p.length() < d*6); } for (const r of it.ref) put(r.el, r.p, r.r/d*fpx > 60 && r.r < d*2);
    return res;
  }
  function pintarLente(it, d, fpx, W, H, dt){
    const o = it.o, D = d/it.rs, tg = Math.tan(cam.fov*DEG/2); pr.set(0,0,0).project(cam); let c = [-1,-1,1,1];
    if (D > 26 && pr.z < 1){ const h = Math.tan(Math.asin(22/D))/tg*1.06, w = h/cam.aspect; c = [cap(pr.x - w, -1, 1), cap(pr.y - h, -1, 1), cap(pr.x + w, -1, 1), cap(pr.y + h, -1, 1)]; if (c[2] - c[0] < .002 || c[3] - c[1] < .002) return; }
    if (!it.cieloListo){ it.cieloListo = true; it.cieloEn = performance.now(); fotoCielo(); } else if (it.cieloEn && performance.now() - it.cieloEn > 1500){ it.cieloEn = 0; fotoCielo(); }
    lento = lento*.92 + dt*.08; if (lento > .055 && pres > 60000){ pres *= .8; lento = .035; } else if (lento < .024 && pres < 260000) pres *= 1.01;
    const pw = (c[2] - c[0])/2*W*DPR, ph = (c[3] - c[1])/2*H*DPR, s = Math.min(1, Math.sqrt(pres/(pw*ph))), w = Math.max(8, Math.ceil(pw*s/8)*8), h = Math.max(8, Math.ceil(ph*s/8)*8); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    const qi = qg.copy(it.qD).invert(), m4 = new THREE.Matrix4(); uL.rect.value.set(...c); uL.pI.value.copy(cam.projectionMatrixInverse); uL.vM.value.setFromMatrix4(m4.makeRotationFromQuaternion(qi.clone().multiply(cam.quaternion))); uL.G.value.setFromMatrix4(m4.makeRotationFromQuaternion(it.qD));
    uL.P.value.copy(camera.position).divideScalar(it.rs).applyQuaternion(qi); uL.t.value = tVida; uL.rin.value = 3; uL.rout.value = 11.5; uL.den.value = o.disco ? 1 : 0; uL.jet.value = o.disco ? .55 : 0; uL.mist.value = o.niebla ? .34 : 0; uL.tm.value = Math.pow(8.6/Math.min(o.M || it.b.bh.M, 60), .25);
    const e = o.bh ? it.cuerpos[0] : null; uL.sa.value = e ? Math.asin(e.R/e.p.length()) : 0; if (e){ uL.sd.value.copy(e.p).normalize().applyQuaternion(qi); uL.sc.value.copy(e.col); }
    const ac = renderer.autoClear; renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(eLente, orto); renderer.setRenderTarget(null); renderer.render(eCopia, orto); renderer.autoClear = ac;
  }
  function fotoCielo(){ const a = renderer.autoClear; renderer.autoClear = true; cubCam.position.copy(skyGroup.position); cubCam.update(renderer, skyScene); renderer.autoClear = a; }
  return { tiene:id => !!OBJ[id], preparar, vista, dibujar, quitar:() => { quitar(); fondo.visible = false; }, datos:OBJ, _:{ uL, cache } };
}
