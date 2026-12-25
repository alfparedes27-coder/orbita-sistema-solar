// Dónde está el centro del Sol respecto del centro de masa del sistema solar, en radios del Sol (696 000 km), eclíptica J2000.
// Planetas: elementos aproximados de JPL (1800–2050). Masas: Sol/planeta, de JPL. Comprobado contra Astronomy Engine (ver README).
const D = Math.PI/180; export const AU = 149597870.7, RS = 696000, UR = AU/RS;
const EL = {
 me:[[.38709927,.00000037],[.20563593,.00001906],[7.00497902,-.00594749],[252.2503235,149472.67411175],[77.45779628,.16047689],[48.33076593,-.12534081]],
 ve:[[.72333566,.0000039],[.00677672,-.00004107],[3.39467605,-.0007889],[181.9790995,58517.81538729],[131.60246718,.00268329],[76.67984255,-.27769418]],
 ti:[[1.00000261,.00000562],[.01671123,-.00004392],[-.00001531,-.01294668],[100.46457166,35999.37244981],[102.93768193,.32327364],[0,0]],
 ma:[[1.52371034,.00001847],[.0933941,.00007882],[1.84969142,-.00813131],[-4.55343205,19140.30268499],[-23.94362959,.44441088],[49.55953891,-.29257343]],
 ju:[[5.202887,-.00011607],[.04838624,-.00013253],[1.30439695,-.00183714],[34.39644051,3034.74612775],[14.72847983,.21252668],[100.47390909,.20469106]],
 sa:[[9.53667594,-.0012506],[.05386179,-.00050991],[2.48599187,.00193609],[49.95424423,1222.49362201],[92.59887831,-.41897216],[113.66242448,-.28867794]],
 ur:[[19.18916464,-.00196176],[.04725744,-.00004397],[.77263783,-.00242939],[313.23810451,428.48202785],[170.9542763,.40805281],[74.01692503,.04240589]],
 ne:[[30.06992276,.00026291],[.00859048,.00005105],[1.77004347,.00035372],[-55.12002969,218.45945325],[44.96476227,-.32241464],[131.78422574,-.00508664]] };
export const MASA = { me:6023600, ve:408523.71, ti:328900.56, ma:3098708, ju:1047.3486, sa:3497.898, ur:22902.98, ne:19412.24 };
export const SEMI = Object.fromEntries(Object.entries(EL).map(([k, v]) => [k, v[0][0]]));
export function planeta(c, jd){ const T = (jd - 2451545)/36525, [a, e, i, L, p, O] = EL[c].map(([x, y]) => x + y*T), w = (p - O)*D, M = ((L - p) % 360)*D; let E = M + e*Math.sin(M); for (let k = 0; k < 8; k++) E -= (E - e*Math.sin(E) - M)/(1 - e*Math.cos(E));
 const x = a*(Math.cos(E) - e), y = a*Math.sqrt(1 - e*e)*Math.sin(E), cO = Math.cos(O*D), sO = Math.sin(O*D), cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(i*D), si = Math.sin(i*D);
 return [(cO*cw - sO*sw*ci)*x + (-cO*sw - sO*cw*ci)*y, (sO*cw + cO*sw*ci)*x + (-sO*sw + cO*cw*ci)*y, sw*si*x + cw*si*y]; }
const TODOS = Object.keys(EL);
// cuánto corre al Sol cada planeta (apunta al lado contrario del planeta) y la suma. Los apagados no pesan.
export function sol(jd, apagados = []){ const on = TODOS.filter(k => !apagados.includes(k)), M = 1 + on.reduce((s, k) => s + 1/MASA[k], 0), partes = {}, s = [0, 0, 0];
 for (const k of on){ const r = planeta(k, jd), q = r.map(x => -x*UR/MASA[k]/M); partes[k] = q; q.forEach((x, i) => s[i] += x); } return { s, d:Math.hypot(...s), partes }; }
export const rapidez = (jd, ap) => { const a = sol(jd - 5, ap).s, b = sol(jd + 5, ap).s; return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])*RS*1000/864000; };   // m/s
export const JD = (a, m = 1, d = 1) => Date.UTC(a, m - 1, d)/864e5 + 2440587.5, anio = jd => 2000 + (jd - 2451545)/365.25;
