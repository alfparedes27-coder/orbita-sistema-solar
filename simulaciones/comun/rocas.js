// Asteroides de uno o dos bultos, con sus cráteres y sus piedras. Las medidas las pone cada página; el relieve fino es dibujo.
import { THREE, V, az, piedras } from './sondas.js';
import { mallaNucleo } from '../cometas/comun.js';
import { radio } from '../cometas/nucleo.js';
const elip = (p, c, r) => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], k0 = Math.hypot(x/r[0], y/r[1], z/r[2]), k1 = Math.hypot(x/r[0]**2, y/r[1]**2, z/r[2]**2); return k1 < 1e-9 ? -Math.min(...r) : k0*(k0 - 1)/k1; };
const suma = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0)/k; return Math.min(a, b) - h*h*k*.25; };
const dirAz = (i, s) => { const u = az(i, s)*2 - 1, a = az(i, s + 1)*2*Math.PI, q = Math.sqrt(1 - u*u); return [q*Math.cos(a), u, q*Math.sin(a)]; };
// lob: [{ c:[x,y,z], r:[a,b,c] }…]. k: qué tan suave se juntan. cra: cuántos cráteres, con radios de r0 a r1. fijos: [[dirección, radio, hondura]…]. extra(p): más relieve
export function forma({ lob, k = .3, centro = [0, 0, 0], cra = 0, r0 = .1, r1 = .5, hondo = .2, semilla = 1, fijos = [], sdf, extra }){ const C = { max:lob ? Math.max(12, ...lob.map(l => Math.hypot(...l.c.map((v, i) => v - centro[i])) + Math.max(...l.r)*1.3)) : 12, centro, sdf:sdf || ((p) => lob.reduce((d, l) => d === null ? elip(p, l.c, l.r) : suma(d, elip(p, l.c, l.r), k), null)) }, P = []; for (let i = 0; i < cra; i++){ const d = dirAz(i, semilla), r = radio(C, d, 60), q = r0*Math.pow(r1/r0, az(i, semilla + 5)**2.4); P.push([centro[0] + d[0]*r, centro[1] + d[1]*r, centro[2] + d[2]*r, q, q*hondo]); } for (const [d0, q, h] of fijos){ const n = Math.hypot(...d0), d = d0.map(v => v/n), r = radio(C, d, 60); P.push([centro[0] + d[0]*r, centro[1] + d[1]*r, centro[2] + d[2]*r, q, h]); }
  C.crat = (p) => { let h = extra ? extra(p) : 0; for (const c of P){ const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], q2 = (x*x + y*y + z*z)/(c[3]*c[3]); if (q2 < 3.2){ const q = Math.sqrt(q2); h += q < 1 ? c[4]*(1.25*q2 - 1) : c[4]*.25*Math.exp(-(q - 1)*5); } } return h; }; return C; }
export const cuerpo = (C, o) => mallaNucleo(C, o);   // C.max: hasta dónde busca la superficie (forma lo calcula con los bultos)
// piedras regadas encima. Devuelve también la lista de lugares, para moverlas después
export function regadas(C, n, { t0 = .02, t1 = .12, semilla = 40, hunde = .25, si = () => true, det = 2 } = {}){ const L = [], D = []; for (let i = 0; i < n*3 && L.length < n; i++){ const d = dirAz(i, semilla); if (!si(d)) continue; const r = radio(C, d, 60), t = t0*Math.pow(t1/t0, az(i, semilla + 3)**3), b = C.centro.map((v, j) => v + d[j]*r), h = C.crat(b), e = r + h + t*(.5 - hunde); L.push([C.centro[0] + d[0]*e, C.centro[1] + d[1]*e, C.centro[2] + d[2]*e, t]); D.push(d); } return { L, D }; }
export { piedras, radio, elip, suma };
