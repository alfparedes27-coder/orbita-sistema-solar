// Núcleos de cometas hechos con dos lóbulos (kilómetros). La forma es aproximada: respeta las medidas publicadas de cada lóbulo,
// pero no es el modelo fotogramétrico de la ESA. La gravedad se calcula de verdad sumando cientos de trozos de esa forma.
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0)/4294967296; };
const s1 = (t) => t*t*(3 - 2*t);
export function ruido(x, y, z){ const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = s1(x - i), v = s1(y - j), w = s1(z - k), L = (a, b, t) => a + (b - a)*t;
  return L(L(L(h3(i,j,k), h3(i+1,j,k), u), L(h3(i,j+1,k), h3(i+1,j+1,k), u), v), L(L(h3(i,j,k+1), h3(i+1,j,k+1), u), L(h3(i,j+1,k+1), h3(i+1,j+1,k+1), u), v), w)*2 - 1; }
export function fbm(x, y, z, oct = 5){ let a = .5, s = 0; for (let o = 0; o < oct; o++){ s += a*ruido(x, y, z); x = x*2.03 + 7.1; y = y*2.03 + 3.7; z = z*2.03 + 1.9; a *= .5; } return s; }
const elip = (p, c, r) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], k0 = Math.hypot(x/r[0], y/r[1], z/r[2]), k1 = Math.hypot(x/r[0]**2, y/r[1]**2, z/r[2]**2); return k1 < 1e-9 ? -Math.min(...r) : k0*(k0 - 1)/k1; };
const suma = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0)/k; return Math.min(a, b) - h*h*k*.25; };

// 67P: lóbulo grande 4,1 × 3,3 × 1,8 km y lóbulo pequeño 2,6 × 2,3 × 1,8 km, unidos por un cuello. El eje de giro es z.
export const P67 = { nombre:'67P', GM:666.2e-9, giro:12.4, centro:[.42, -.05, 0], cm:[.25, -.53, 0],   // GM en km³/s² (masa 9,98 × 10¹² kg), giro en horas (2014)
  lob:[{ c:[0, -1.32, 0], r:[2.05, .92, 1.62] }, { c:[.72, 1.12, 0], r:[1.3, .92, 1.13] }],
  sdf(p){ const cuello = elip(p, [.45, -.05, 0], [.72, 1.05, .8]); let d = suma(suma(elip(p, this.lob[0].c, this.lob[0].r), cuello, .35), elip(p, this.lob[1].c, this.lob[1].r), .3);
    const hat = Math.hypot(p[0] - 1.18, p[1] - 2.42, p[2] - .42) - .74; d = Math.max(d, -hat*.9);                                   // la depresión Hatmehit, en la cabeza
    const im = Math.hypot(p[0] + 1.5, p[1] + .1, p[2] + .35) - .72; return Math.max(d, -im*.9); } };                                       // Imhotep, una zona hundida del cuerpo
// Halley: una papa de 15 × 7,2 × 7,2 km
export const HALLEY = { nombre:'Halley', centro:[.6, 0, 0], sdf(p){ return suma(elip(p, [-2.4, .1, 0], [5.1, 3.6, 3.6]), elip(p, [3.7, -.15, .1], [3.8, 2.9, 2.9]), 1.6); } };

// distancia del centro a la superficie en la dirección d (la forma se ve entera desde su centro)
export function radio(C, d, max = 12){ const q = (t) => C.sdf([C.centro[0] + d[0]*t, C.centro[1] + d[1]*t, C.centro[2] + d[2]*t]); const st = Math.max(.05, max/240); let a = 0, b = st; while (q(b) < 0 && b < max){ a = b; b += st; } for (let i = 0; i < 18; i++){ const m = (a + b)/2; if (q(m) < 0) a = m; else b = m; } return a; }
export function relieve(C, p, amp){ const s = 1/amp[1], f = fbm(p[0]*s + 11, p[1]*s + 5, p[2]*s - 3, 6), cap = Math.abs(ruido(p[0]*s*2.2, p[1]*s*2.2, p[2]*s*2.2 + 9)); return amp[0]*(f*1.2 - cap*.5 + (Math.round(f*6)/6 - f)*.55) + (C.crat ? C.crat(p) : 0); }   // terrazas y acantilados

// trozos de masa repartidos por dentro, para calcular la gravedad de una forma rara
export function trozos(C, paso = .32){ const L = []; for (let x = -2.6; x <= 2.8; x += paso) for (let y = -2.6; y <= 2.6; y += paso) for (let z = -2; z <= 2; z += paso) if (C.sdf([x, y, z]) < 0) L.push([x, y, z]); return L; }
export function gravedad(C, T, p, out = [0,0,0]){ const m = C.GM/T.length; out[0] = out[1] = out[2] = 0; for (const t of T){ const x = t[0] - p[0], y = t[1] - p[1], z = t[2] - p[2], r2 = x*x + y*y + z*z + .012, k = m/(r2*Math.sqrt(r2)); out[0] += x*k; out[1] += y*k; out[2] += z*k; } return out; }
export function normal(C, p, e = .02){ const g = [0,1,2].map(i => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return C.sdf(a) - C.sdf(b); }), l = Math.hypot(...g); return g.map(v => v/l); }
// vuelo libre visto desde el cometa que gira (centrífuga y Coriolis). v en km/s; devuelve puntos cada dt segundos hasta tocar el suelo
export function vuelo(C, T, p0, v0, { dt = 8, tMax = 4e5, lejos = 60 } = {}){ const w = 2*Math.PI/(C.giro*3600), g = [0,0,0], ac = (p, v) => { gravedad(C, T, p, g); return [g[0] + w*w*(p[0] - C.cm[0]) + 2*w*v[1], g[1] + w*w*(p[1] - C.cm[1]) - 2*w*v[0], g[2]]; };
  let p = [...p0], v = [...v0], t = 0, alto = 0; const pts = [[t, ...p]]; const S = (a, b, k) => a.map((x, i) => x + b[i]*k);
  while (t < tMax){ const d = Math.hypot(...p), h = d > 8 ? dt*4 : dt, k1 = ac(p, v), v2 = S(v, k1, h/2), k2 = ac(S(p, v, h/2), v2), v3 = S(v, k2, h/2), k3 = ac(S(p, v2, h/2), v3), v4 = S(v, k3, h), k4 = ac(S(p, v3, h), v4);
    p = p.map((x, i) => x + h/6*(v[i] + 2*v2[i] + 2*v3[i] + v4[i])); v = v.map((x, i) => x + h/6*(k1[i] + 2*k2[i] + 2*k3[i] + k4[i])); t += h; pts.push([t, ...p]); const s = C.sdf(p); alto = Math.max(alto, s); if (t > 40 && s < 0) return { pts, t, alto, fin:'toca', v:Math.hypot(...v), p }; if (d > lejos) return { pts, t, alto, fin:'escapa', p }; }
  return { pts, t, alto, fin:'orbita', p }; }
