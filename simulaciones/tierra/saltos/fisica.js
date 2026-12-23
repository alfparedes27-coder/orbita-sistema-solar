// Caída desde la estratosfera, sin gráficos: aire según la atmósfera estándar, gravedad y roce. Se prueba en Node.
export const aire = (h) => { h = Math.max(0, h); let T, p; if (h < 11000){ T = 288.15 - .0065*h; p = 101325*(T/288.15)**5.2559; } else if (h < 20000){ T = 216.65; p = 22632*Math.exp(-(h - 11000)/6341.6); } else if (h < 32000){ T = 216.65 + .001*(h - 20000); p = 5474.9*(216.65/T)**34.163; } else { T = 228.65 + .0028*(h - 32000); p = 868.02*(228.65/T)**12.201; } return { rho:p/(287.05*T), son:20.047*Math.sqrt(T), T:T - 273.15, p }; };
const s = (h) => { const u = Math.max(0, Math.min(1, (22000 - h)/10000)); return u*u*(3 - 2*u); };
// k = roce entre peso (m²/kg); q = cuánto cambia abajo, donde el aire es denso (paracaídas pequeño, postura)
export function cae(h0, h1, k, q = 0, dt = .05){ let h = h0, v = 0, t = 0; const r = { P:[[0, h0, 0, 0]], vm:0, hm:h0, tm:0, M:0, t:0 }; let n = 0; while (h > h1 && t < 900){ const a = aire(h), g = 9.807*(6371/(6371 + h/1000))**2; v += (g - .5*a.rho*v*v*k*(1 + q*s(h)))*dt; h -= v*dt; t += dt; if (v > r.vm){ r.vm = v; r.hm = h; r.tm = t; } r.M = Math.max(r.M, v/a.son); if (++n % 5 === 0) r.P.push([t, h, v, v/a.son]); } r.t = t; r.P.push([t, Math.max(h, h1), v, v/aire(h).son]); return r; }
export function en(r, t){ const P = r.P; if (t >= r.t) return P.at(-1); let i = Math.min(P.length - 2, Math.floor(t/.25)); while (i > 0 && P[i][0] > t) i--; while (i < P.length - 2 && P[i + 1][0] < t) i++; const a = P[i], b = P[i + 1], u = Math.min(1, Math.max(0, (t - a[0])/(b[0] - a[0]))); return a.map((x, j) => x + (b[j] - x)*u); }
// k y q están ajustados para dar la velocidad máxima y el tiempo de caída publicados
export const SALTOS = [
  { id:'kittinger', n:'Joseph Kittinger', c:'Kittinger', f:'16 ago. 1960', h0:31333, h1:5500, v:988, t:276, k:.005853, q:2.134, color:0xffb04a },
  { id:'baumgartner', n:'Felix Baumgartner', c:'Baumgartner', f:'14 oct. 2012', h0:38969, h1:2567, v:1357.6, t:259, k:.005166, q:.358, color:0x7fd8ff },
  { id:'eustace', n:'Alan Eustace', c:'Eustace', f:'24 oct. 2014', h0:41422, h1:3830, v:1322, t:267, k:.008559, q:-.077, color:0x7ee2a8 }];
