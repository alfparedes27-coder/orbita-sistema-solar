// La red de satélites, sin gráficos (se prueba en Node): dónde está cada uno, quién ve a quién y el camino más corto de la luz.
const D = Math.PI/180; export const RT = 6371, C = 299792.458, AIRE = 80;   // el láser no puede pasar a menos de 80 km del suelo: lo estorbaría el aire
export const xyz = (lat, lon, r = RT) => [r*Math.cos(lat*D)*Math.cos(lon*D), r*Math.sin(lat*D), -r*Math.cos(lat*D)*Math.sin(lon*D)];
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], punto = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; export const lejos = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// capa ordenada: «planos» órbitas inclinadas, con «por» satélites en cada una
export function capa({ inc, alt, planos, por, fase = 0, desde = 0 }){ const L = [], r = RT + alt, i = inc*D, giro = inc > 90 ? 180 : 360; for (let p = 0; p < planos; p++) for (let s = 0; s < por; s++){ const O = (desde + p*giro/planos)*D, u = (s*360/por + p*fase*360/(planos*por))*D, x = Math.cos(O)*Math.cos(u) - Math.sin(O)*Math.sin(u)*Math.cos(i), y = Math.sin(O)*Math.cos(u) + Math.cos(O)*Math.sin(u)*Math.cos(i); L.push([r*x, r*Math.sin(u)*Math.sin(i), -r*y]); } return L; }
// ¿se ven dos satélites sin que la Tierra ni el aire se metan en medio?
export function seVen(a, b){ const d = resta(b, a), s = Math.max(0, Math.min(1, -punto(a, d)/punto(d, d))), m = [a[0] + d[0]*s, a[1] + d[1]*s, a[2] + d[2]*s]; return Math.hypot(...m) > RT + AIRE; }
// altura del satélite sobre el horizonte, en grados
export const altura = (sitio, sat) => { const d = resta(sat, sitio); return Math.asin(punto(d, sitio)/(Math.hypot(...d)*Math.hypot(...sitio)))/D; }; export const ELEV = 25;
export function camino(sats, A, B){ const n = sats.length, dist = new Float64Array(n).fill(Infinity), de = new Int32Array(n).fill(-1), listo = new Uint8Array(n), fin = sats.map(s => altura(B, s) >= ELEV ? lejos(s, B) : Infinity); sats.forEach((s, i) => { if (altura(A, s) >= ELEV) dist[i] = lejos(A, s); }); let mejor = Infinity, ult = -1;
  for (;;){ let u = -1, m = mejor; for (let i = 0; i < n; i++) if (!listo[i] && dist[i] < m){ m = dist[i]; u = i; } if (u < 0) break; listo[u] = 1; if (dist[u] + fin[u] < mejor){ mejor = dist[u] + fin[u]; ult = u; } for (let v = 0; v < n; v++) if (!listo[v] && seVen(sats[u], sats[v])){ const q = dist[u] + lejos(sats[u], sats[v]); if (q < dist[v]){ dist[v] = q; de[v] = u; } } }
  const L = []; for (let i = ult; i >= 0; i = de[i]) L.unshift(i); return { km:mejor, saltos:L }; }
export const largo = (sats, A, L, B) => { let k = 0, a = A; for (const i of L){ k += lejos(a, sats[i]); a = sats[i]; } return B ? k + lejos(a, B) : k; };
export const suelo = (A, B) => RT*Math.acos(Math.max(-1, Math.min(1, punto(A, B)/(RT*RT)))), ms = (km) => km/C*1000, fibra = (km) => km*1.468/C*1000;   // en el vidrio de la fibra la luz va 1,47 veces más lento
export const LUGARES = { quito:['Quito', -.18, -78.47], tokio:['Tokio', 35.68, 139.69], madrid:['Madrid', 40.42, -3.7], sidney:['Sídney', -33.87, 151.21], ny:['Nueva York', 40.71, -74.01], nairobi:['Nairobi', -1.29, 36.82], galapagos:['Galápagos', -.74, -90.31] };
