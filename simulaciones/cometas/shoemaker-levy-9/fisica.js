// Física de Shoemaker-Levy 9: órbita alrededor de Júpiter con el tirón del Sol, ruptura por marea y llegada a Júpiter.
// Sin three.js: sirve igual en el navegador y en Node (tools/hornear_sl9.mjs).
// Unidades: km, s y días julianos (JD) para las órbitas; metros y segundos dentro del cometa.

export const D2R = Math.PI/180, AU = 1.495978707e8, GMS = 1.32712440018e11, GMJ = 1.26686534e8, RJ = 71492, RJP = 66854, J2 = 0.014736, G = 6.674e-11, C_KMS = 299792.458;
export const DIA_J = 9.925/24;                        // día de Júpiter (Sistema III), en días

export function jd(y, m, d, h = 0){ if (m <= 2){ y--; m += 12; } const A = Math.floor(y/100), B = 2 - A + Math.floor(A/4); return Math.floor(365.25*(y + 4716)) + Math.floor(30.6001*(m + 1)) + d + h/24 + B - 1524.5; }
export const fecha = (J) => new Date(Math.round((J - 2440587.5)*86400)*1000);
// ecuación de Kepler E − e·sen E = M, segura incluso con e casi 1 (Newton con un cerco que nunca se pierde)
export function keplerE(M, e){ const k = Math.round(M/(2*Math.PI)); M -= k*2*Math.PI; let lo = -Math.PI, hi = Math.PI, E = Math.abs(M) < .3 && e > .9 ? Math.sign(M)*Math.min(Math.PI, Math.cbrt(6*Math.abs(M))) : M + e*Math.sin(M)*.85;
  for (let it = 0; it < 100; it++){ const f = E - e*Math.sin(E) - M; if (Math.abs(f) < 1e-15) break; if (f > 0) hi = E; else lo = E; let En = E - f/(1 - e*Math.cos(E)); if (!(En > lo && En < hi)) En = (lo + hi)/2; E = En; } return E + k*2*Math.PI; }

/* ---------- planetas: elementos aproximados de JPL (Standish), eclíptica J2000 ---------- */
const JUP = [[5.20288700, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106]];
const EMB = [[1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0], [.00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0]];
function kep([el, ra], J){ const T = (J - 2451545)/36525, [a, e, I, L, w, O] = el.map((v, i) => v + ra[i]*T); const M = (((L - w + 180) % 360 + 360) % 360 - 180)*D2R, E = keplerE(M, e);
  const x = a*(Math.cos(E) - e), y = a*Math.sqrt(1 - e*e)*Math.sin(E), om = (w - O)*D2R, Or = O*D2R, Ir = I*D2R, co = Math.cos(om), so = Math.sin(om), cO = Math.cos(Or), sO = Math.sin(Or), ci = Math.cos(Ir), si = Math.sin(Ir);
  return [((co*cO - so*sO*ci)*x + (-so*cO - co*sO*ci)*y)*AU, ((co*sO + so*cO*ci)*x + (-so*sO + co*cO*ci)*y)*AU, (so*si*x + co*si*y)*AU]; }
export const jupiterSol = (J) => kep(JUP, J), tierraSol = (J) => kep(EMB, J);

// polo de Júpiter (IAU: AR 268,057°, Dec 64,495°) pasado a la eclíptica
const EPS = 23.4392911*D2R, pa = 268.057*D2R, pd = 64.495*D2R, pe = [Math.cos(pd)*Math.cos(pa), Math.cos(pd)*Math.sin(pa), Math.sin(pd)];
export const POLO = [pe[0], Math.cos(EPS)*pe[1] + Math.sin(EPS)*pe[2], -Math.sin(EPS)*pe[1] + Math.cos(EPS)*pe[2]];
// ejes de Júpiter: Y = polo norte, X = nodo de su ecuador sobre la eclíptica. Las escenas 3D usan estos ejes.
const nrm = (v) => { const l = Math.hypot(...v); return v.map(x => x/l); }, cruz = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]], pto = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const EX = nrm(cruz([0, 0, 1], POLO)), EY = POLO, EZ = cruz(EX, EY);
export const aJup = (v) => [pto(v, EX), pto(v, EY), pto(v, EZ)];     // eclíptica → ejes de Júpiter
// ángulo del meridiano cero (Sistema III, IAU) en grados
export const W = (J) => 284.95 + 870.536*(J - 2451545);

/* ---------- el Sol visto desde Júpiter: tabla cada medio día (sólo se usa para su tirón) ---------- */
const T0 = jd(1992, 6, 1), TP = .5, TN = 1600, SOLT = new Float64Array(TN*3);
for (let i = 0; i < TN; i++){ const p = jupiterSol(T0 + i*TP); SOLT[i*3] = -p[0]; SOLT[i*3+1] = -p[1]; SOLT[i*3+2] = -p[2]; }
function solDesdeJ(J, o){ const f = Math.min(TN - 2.001, Math.max(0, (J - T0)/TP)), i = Math.floor(f), u = f - i; for (let k = 0; k < 3; k++) o[k] = SOLT[i*3 + k]*(1 - u) + SOLT[(i + 1)*3 + k]*u; return o; }

/* ---------- aceleración alrededor de Júpiter: Júpiter (con su achatamiento J2) + tirón del Sol ---------- */
const sv = [0, 0, 0];
export function acel(J, x, y, z, o){ const r2 = x*x + y*y + z*z, r = Math.sqrt(r2), r3 = r2*r; let ax = -GMJ*x/r3, ay = -GMJ*y/r3, az = -GMJ*z/r3;
  const zp = x*POLO[0] + y*POLO[1] + z*POLO[2], k = 1.5*J2*GMJ*RJ*RJ/(r3*r2), f = 5*zp*zp/r2 - 1; ax += k*(f*x - 2*zp*POLO[0]); ay += k*(f*y - 2*zp*POLO[1]); az += k*(f*z - 2*zp*POLO[2]);
  solDesdeJ(J, sv); const qx = sv[0] - x, qy = sv[1] - y, qz = sv[2] - z, q3 = Math.pow(qx*qx + qy*qy + qz*qz, 1.5), s3 = Math.pow(sv[0]*sv[0] + sv[1]*sv[1] + sv[2]*sv[2], 1.5);
  o[0] = ax + GMS*(qx/q3 - sv[0]/s3); o[1] = ay + GMS*(qy/q3 - sv[1]/s3); o[2] = az + GMS*(qz/q3 - sv[2]/s3); return o; }

// Dormand–Prince 5(4) con paso variable. s = [x,y,z,vx,vy,vz] en km y km/s, t en s desde J0.
const A21 = 1/5, A3 = [3/40, 9/40], A4 = [44/45, -56/15, 32/9], A5 = [19372/6561, -25360/2187, 64448/6561, -212/729], A6 = [9017/3168, -355/33, 46732/5247, 49/176, -5103/18656], B5 = [35/384, 0, 500/1113, 125/192, -2187/6784, 11/84], E5 = [71/57600, 0, -71/16695, 71/1920, -17253/339200, 22/525, -1/40], CC = [0, 1/5, 3/10, 4/5, 8/9, 1, 1];
export function integra(J0, s, t1, { rtol = 1e-11, alto = null, cada = null } = {}){
  // alto(J, s) > 0 mientras sigue; cuando cambia de signo se busca el cruce (choque). cada(J, s) se llama en cada paso aceptado.
  const K = Array.from({ length:7 }, () => new Float64Array(6)), y = Float64Array.from(s), yt = new Float64Array(6), yn = new Float64Array(6), a = [0, 0, 0]; let t = 0, h = Math.sign(t1)*60, dir = Math.sign(t1);
  const f = (tt, Y, o) => { acel(J0 + tt/86400, Y[0], Y[1], Y[2], a); o[0] = Y[3]; o[1] = Y[4]; o[2] = Y[5]; o[3] = a[0]; o[4] = a[1]; o[5] = a[2]; };
  const etapa = (tt, hh) => { f(tt, y, K[0]); const comb = (cs, k) => { for (let i = 0; i < 6; i++){ let v = y[i]; for (let j = 0; j < cs.length; j++) v += hh*cs[j]*K[j][i]; yt[i] = v; } f(tt + CC[k]*hh, yt, K[k]); }; comb([A21], 1); comb(A3, 2); comb(A4, 3); comb(A5, 4); comb(A6, 5); for (let i = 0; i < 6; i++){ let v = y[i]; for (let j = 0; j < 6; j++) v += hh*B5[j]*K[j][i]; yn[i] = v; } f(tt + hh, yn, K[6]); let err = 0; for (let i = 0; i < 6; i++){ let e = 0; for (let j = 0; j < 7; j++) e += hh*E5[j]*K[j][i]; const sc = 1e-6*(i < 3 ? 1 : 1e-4) + rtol*Math.max(Math.abs(y[i]), Math.abs(yn[i])); err = Math.max(err, Math.abs(e)/sc); } return err; };
  let gAnt = alto ? alto(J0, y) : 1;
  for (let n = 0; n < 2e6 && dir*(t1 - t) > 1e-9; n++){ if (dir*(t + h - t1) > 0) h = t1 - t; const err = etapa(t, h);
    if (err <= 1){ const ya = Float64Array.from(y), ta = t; t += h; y.set(yn);
      if (alto){ const g = alto(J0 + t/86400, y); if (g < 0 && gAnt >= 0){ // buscar el cruce con bisección sobre pasos cortos
          let lo = 0, hi = t - ta; const keep = Float64Array.from(y); for (let it = 0; it < 40; it++){ const mid = (lo + hi)/2; y.set(ya); let tt = ta, rest = mid; while (Math.abs(rest) > 1e-9){ const hh = Math.sign(rest)*Math.min(Math.abs(rest), 20); etapa(tt, hh); y.set(yn); tt += hh; rest -= hh; } if (alto(J0 + tt/86400, y) < 0) hi = mid; else lo = mid; } y.set(ya); let tt = ta, rest = hi; while (Math.abs(rest) > 1e-9){ const hh = Math.sign(rest)*Math.min(Math.abs(rest), 20); etapa(tt, hh); y.set(yn); tt += hh; rest -= hh; } keep.set(y); return { t:ta + hi, s:keep, choque:true }; }
        gAnt = g; }
      if (cada) cada(J0 + t/86400, y); }
    h *= Math.min(5, Math.max(.2, .9*Math.pow(Math.max(err, 1e-12), -.2))); }
  return { t, s:y, choque:false };
}
// superficie de Júpiter (1 bar), achatada
export function sobreNubes(r){ const d = Math.hypot(r[0], r[1], r[2]), sl = (r[0]*POLO[0] + r[1]*POLO[1] + r[2]*POLO[2])/d; return d - 1/Math.sqrt((1 - sl*sl)/(RJ*RJ) + sl*sl/(RJP*RJP)); }

/* ---------- el fragmento Q: elementos de Yeomans y Chodas (JPL), época 15 jul. 1994, eclíptica J2000, alrededor de Júpiter ---------- */
export const QEL = { q:34776.7, e:.9987338, i:94.23333, w:43.47999, O:290.87450, tp:jd(1994, 7, 20.7846), epoca:jd(1994, 7, 15) };
export function deElementos({ q, e, i, w, O, tp }, J, GM = GMJ){ const a = q/(1 - e), n = Math.sqrt(GM/a**3), M = n*(J - tp)*86400, E = keplerE(M, e);
  const x = a*(Math.cos(E) - e), y = a*Math.sqrt(1 - e*e)*Math.sin(E), r = a*(1 - e*Math.cos(E)), vx = -Math.sqrt(GM*a)/r*Math.sin(E), vy = Math.sqrt(GM*a)/r*Math.sqrt(1 - e*e)*Math.cos(E); const [ir, wr, Or] = [i*D2R, w*D2R, O*D2R], co = Math.cos(wr), so = Math.sin(wr), cO = Math.cos(Or), sO = Math.sin(Or), ci = Math.cos(ir), si = Math.sin(ir);
  const P = [co*cO - so*sO*ci, co*sO + so*cO*ci, so*si], Q = [-so*cO - co*sO*ci, -so*sO + co*cO*ci, co*si]; return [x*P[0] + y*Q[0], x*P[1] + y*Q[1], x*P[2] + y*Q[2], vx*P[0] + vy*Q[0], vx*P[1] + vy*Q[1], vx*P[2] + vy*Q[2]]; }
// elementos de dos cuerpos a partir de posición y velocidad (para la «próxima pasada»)
export function osculante(s, GM = GMJ){ const r = Math.hypot(s[0], s[1], s[2]), v2 = s[3]**2 + s[4]**2 + s[5]**2, h = cruz([s[0], s[1], s[2]], [s[3], s[4], s[5]]), hh = Math.hypot(...h), a = 1/(2/r - v2/GM), e = Math.sqrt(Math.max(0, 1 - hh*hh/(GM*a))); return { a, e, q:a*(1 - e), Q:a*(1 + e), P:2*Math.PI*Math.sqrt(Math.abs(a)**3/GM)/86400 }; }

/* ---------- el camino de vuelta: de 1994 a la pasada de 1992 ---------- */
export function pasada1992(){ const s0 = deElementos(QEL, QEL.epoca), muestras = []; let k0 = -1, rm = 1e30;
  // se integra hacia atrás guardando cada paso; luego se afina el punto más cercano con la sección áurea
  integra(QEL.epoca, s0, (jd(1992, 7, 5) - QEL.epoca)*86400, { cada:(J, y) => { muestras.push([J, ...y]); const r = Math.hypot(y[0], y[1], y[2]); if (J < jd(1993, 1, 1) && r < rm){ rm = r; k0 = muestras.length - 1; } } });
  const m = muestras[k0], h = Math.abs(muestras[k0 + 1][0] - muestras[k0 - 1][0])*86400, est = (dt) => integra(m[0], m.slice(1), dt, {}).s, R = (dt) => { const y = est(dt); return Math.hypot(y[0], y[1], y[2]); };
  let a = -h, b = h; const g = (Math.sqrt(5) - 1)/2; let c = b - g*(b - a), d = a + g*(b - a), fc = R(c), fd = R(d); for (let it = 0; it < 60; it++){ if (fc < fd){ b = d; d = c; fd = fc; c = b - g*(b - a); fc = R(c); } else { a = c; c = d; fc = fd; d = a + g*(b - a); fd = R(d); } }
  const dt = (a + b)/2, s = Array.from(est(dt)); let ka = 0; muestras.forEach((q, i) => { if (Math.hypot(q[1], q[2], q[3]) > Math.hypot(muestras[ka][1], muestras[ka][2], muestras[ka][3])) ka = i; }); const ma = muestras[ka], ha = Math.abs(muestras[ka + 1][0] - muestras[ka - 1][0])*86400, Ra = (t) => { const y = integra(ma[0], ma.slice(1), t, {}).s; return -Math.hypot(y[0], y[1], y[2]); };
  a = -ha; b = ha; c = b - g*(b - a); d = a + g*(b - a); fc = Ra(c); fd = Ra(d); for (let it = 0; it < 50; it++){ if (fc < fd){ b = d; d = c; fd = fc; c = b - g*(b - a); fc = Ra(c); } else { a = c; c = d; fc = fd; d = a + g*(b - a); fd = Ra(d); } } const apo = { r:-Ra((a + b)/2), J:ma[0] + (a + b)/2/86400 };
  return { J:m[0] + dt/86400, r:Math.hypot(s[0], s[1], s[2]), s, apo, muestras };
}

/* ---------- la marea: el cometa como un montón de piedras sueltas ---------- */
// Malla compacta de esferas (empaquetado hexagonal) dentro de una esfera de radio Rb (m).
export function montón(Rb, N){ let s = Rb*Math.cbrt(.74/N), P = [];
  for (let intento = 0; intento < 40; intento++){ P = []; const n = Math.ceil(Rb/(2*s)) + 3; for (let k = -n; k <= n; k++) for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++){ const x = (2*i + ((j + k) & 1 ? 1 : 0))*s, y = Math.sqrt(3)*(j + ((k & 1) ? 1/3 : 0))*s, z = 2*Math.sqrt(6)/3*k*s; if (x*x + y*y + z*z <= (Rb - s)**2) P.push([x, y, z]); } if (P.length >= N) break; s *= .97; }
  P.sort((a, b) => (a[0]**2 + a[1]**2 + a[2]**2) - (b[0]**2 + b[1]**2 + b[2]**2)); P = P.slice(0, N); return { P, s }; }

export class Cometa {
  // rho: densidad en kg/m³; Rb: radio en m; centro(t) → posición del centro respecto de Júpiter en km (t en s)
  constructor({ N = 400, rho = 500, Rb = 750, centro }){ const { P, s } = montón(Rb, N); this.n = P.length; this.s = s; this.m = rho*4/3*Math.PI*Rb**3/this.n; this.rho = rho; this.Rb = Rb; this.centro = centro;
    this.x = new Float64Array(this.n*3); this.v = new Float64Array(this.n*3); this.a = new Float64Array(this.n*3); P.forEach((p, i) => this.x.set(p, i*3));
    const w2 = (2*Math.PI/300)**2; this.k = w2*this.m; this.c = 2*.25*Math.sqrt(this.k*this.m); this.t = 0; this.dt = 10; this.R = [0, 0, 0];
    this.asienta(); }
  propia(){ // gravedad entre piedras + choques blandos (resorte con freno)
    const { n, x, v, a, m, s, k, c } = this, Gm = G*m, e2 = (.5*s)**2, d2 = 4*s*s; a.fill(0);
    for (let i = 0; i < n; i++){ const xi = x[i*3], yi = x[i*3+1], zi = x[i*3+2]; let ax = 0, ay = 0, az = 0;
      for (let j = i + 1; j < n; j++){ const dx = x[j*3] - xi, dy = x[j*3+1] - yi, dz = x[j*3+2] - zi, r2 = dx*dx + dy*dy + dz*dz, rs = r2 + e2, g = Gm/(rs*Math.sqrt(rs)); let fx = dx*g, fy = dy*g, fz = dz*g;
        if (r2 < d2){ const r = Math.sqrt(r2), nx = dx/r, ny = dy/r, nz = dz/r, vn = (v[j*3] - v[i*3])*nx + (v[j*3+1] - v[i*3+1])*ny + (v[j*3+2] - v[i*3+2])*nz, f = (-k*(2*s - r) + c*vn)/m; fx += f*nx; fy += f*ny; fz += f*nz; }
        ax += fx; ay += fy; az += fz; a[j*3] -= fx; a[j*3+1] -= fy; a[j*3+2] -= fz; }
      a[i*3] += ax; a[i*3+1] += ay; a[i*3+2] += az; } }
  marea(){ // tirón de Júpiter en cada piedra menos el tirón en el centro (m/s²)
    const R = this.centro(this.t), Rm = [R[0]*1e3, R[1]*1e3, R[2]*1e3], GM = GMJ*1e9, r0 = Math.hypot(...Rm), c0 = GM/r0**3; this.R = R; const { n, x, a } = this;
    for (let i = 0; i < n; i++){ const X = Rm[0] + x[i*3], Y = Rm[1] + x[i*3+1], Z = Rm[2] + x[i*3+2], r2 = X*X + Y*Y + Z*Z, g = GM/(r2*Math.sqrt(r2)); a[i*3] += -X*g + Rm[0]*c0; a[i*3+1] += -Y*g + Rm[1]*c0; a[i*3+2] += -Z*g + Rm[2]*c0; } }
  asienta(){ const { n, x, v, a } = this, h = 30; for (let it = 0; it < 400; it++){ this.propia(); for (let i = 0; i < n*3; i++){ v[i] = .9*(v[i] + a[i]*h); x[i] += v[i]*h; } } v.fill(0); let cx = 0, cy = 0, cz = 0; for (let i = 0; i < n; i++){ cx += x[i*3]; cy += x[i*3+1]; cz += x[i*3+2]; } for (let i = 0; i < n; i++){ x[i*3] -= cx/n; x[i*3+1] -= cy/n; x[i*3+2] -= cz/n; } this.propia(); this.marea(); }
  paso(){ const { n, x, v, a, dt } = this; for (let i = 0; i < n*3; i++){ v[i] += .5*dt*a[i]; x[i] += dt*v[i]; } this.t += dt; this.propia(); this.marea(); for (let i = 0; i < n*3; i++) v[i] += .5*dt*a[i]; }
  // cuántos pedazos (grupos de 3 piedras o más que se tocan) y el largo del collar
  pedazos(){ const { n, x, s } = this, p = Int32Array.from({ length:n }, (_, i) => i), raiz = (i) => { while (p[i] !== i){ p[i] = p[p[i]]; i = p[i]; } return i; }, L2 = (3*s)**2;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){ const dx = x[j*3] - x[i*3], dy = x[j*3+1] - x[i*3+1], dz = x[j*3+2] - x[i*3+2]; if (dx*dx + dy*dy + dz*dz < L2){ const a = raiz(i), b = raiz(j); if (a !== b) p[a] = b; } }
    const cnt = new Map(); for (let i = 0; i < n; i++){ const r = raiz(i); cnt.set(r, (cnt.get(r) || 0) + 1); } const grupo = new Int32Array(n), id = new Map(); let k = 0; [...cnt.entries()].sort((a, b) => b[1] - a[1]).forEach(([r, c]) => id.set(r, c >= 3 ? k++ : -1)); for (let i = 0; i < n; i++) grupo[i] = id.get(raiz(i));
    let mx = 0; for (let i = 0; i < n; i += 3) for (let j = i + 3; j < n; j += 3){ const d = (x[j*3] - x[i*3])**2 + (x[j*3+1] - x[i*3+1])**2 + (x[j*3+2] - x[i*3+2])**2; if (d > mx) mx = d; } return { pedazos:k, grupo, largo:Math.sqrt(mx) + 2*s }; }
  // tirón que lo estira (diferencia entre la cara cercana y el centro) frente a su propia gravedad en la superficie
  tirones(){ const d = Math.hypot(...this.R)*1e3; return { estira:2*GMJ*1e9*this.Rb/d**3, junta:G*this.m*this.n/this.Rb**2 }; }
}
// centro del cometa en una órbita de dos cuerpos con perijovio q (km) y la misma energía que la real
export function centroKepler(base, q){ const a = base.a, e = 1 - q/a, n = Math.sqrt(GMJ/Math.abs(a)**3), P = base.P, Q = base.Q; // P y Q: vectores unitarios del plano de la órbita real
  return (t, t0) => { const E = keplerE(n*(t - t0), e); const x = a*(Math.cos(E) - e), y = a*Math.sqrt(1 - e*e)*Math.sin(E); return [x*P[0] + y*Q[0], x*P[1] + y*Q[1], x*P[2] + y*Q[2]]; }; }
export function planoDe(s){ const r = [s[0], s[1], s[2]], v = [s[3], s[4], s[5]], h = nrm(cruz(r, v)), P = nrm(r), Q = cruz(h, P), o = osculante(s); return { P, Q, h, a:o.a, e:o.e }; }

/* ---------- los choques de julio de 1994 (NSSDC, horas aceptadas, UTC en la Tierra) ---------- */
export const CHOQUES = [['A','1994-07-16T20:11:00Z',3],['B','1994-07-17T02:50:00Z',6],['C','1994-07-17T07:12:00Z',4],['D','1994-07-17T11:54:00Z',3],['E','1994-07-17T15:11:00Z',3],['F','1994-07-18T00:33:00Z',5],['G','1994-07-18T07:32:00Z',2],['H','1994-07-18T19:31:59Z',1],['K','1994-07-19T10:21:00Z',4],['L','1994-07-19T22:16:48Z',1],['N','1994-07-20T10:31:00Z',4],['P2','1994-07-20T15:23:00Z',7],['Q2','1994-07-20T19:44:00Z',6],['Q1','1994-07-20T20:12:00Z',4],['R','1994-07-21T05:33:00Z',3],['S','1994-07-21T15:15:00Z',5],['T','1994-07-21T18:10:00Z',7],['U','1994-07-21T21:55:00Z',7],['V','1994-07-22T04:22:00Z',5],['W','1994-07-22T08:05:30Z',3]].map(([f, t, e]) => ({ f, J:Date.parse(t)/864e5 + 2440587.5, err:e }));
export const PERDIDOS = [['J', 'se perdió en diciembre de 1993'], ['M', 'se perdió en julio de 1993'], ['P1', 'se perdió en marzo de 1994']];

/* ---------- el collar: cada piedra sigue su propia órbita (Júpiter + Sol) hasta que choca ---------- */
// datos: collar.json. salidas: lista de JD (crecientes). Devuelve posiciones (km, eclíptica, centradas en Júpiter) y el JD del choque de cada piedra.
export function sigue(datos, salidas, i){ const s0 = datos.d[i].slice(0, 6).map((v, k) => datos.com[k] + v), pos = new Float32Array(salidas.length*3).fill(NaN); let J = datos.J, s = s0, choque = NaN;
  for (let k = 0; k < salidas.length; k++){ if (salidas[k] <= J){ continue; } const r = integra(J, s, (salidas[k] - J)*86400, { alto:(JJ, y) => sobreNubes(y), rtol:1e-10 }); if (r.choque){ choque = J + r.t/86400; break; } J = salidas[k]; s = Array.from(r.s); pos[k*3] = s[0]; pos[k*3+1] = s[1]; pos[k*3+2] = s[2]; }
  if (isNaN(choque)){ const r = integra(J, s, 30*86400, { alto:(JJ, y) => sobreNubes(y), rtol:1e-10 }); if (r.choque) choque = J + r.t/86400; }
  return { pos, choque }; }
