// Regreso de la nave Starship a la torre: caída de panza, giro y captura. Metros y segundos; x = norte, y = arriba, z = este (mar).
// El origen es el punto entre los brazos; la torre está al oeste (z = −27). «y» es la altura de los motores.
const G = 9.81, lim = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI/180, VT = 84;
export const DAT = { seca:165e3, comb:34e3, uno:2.45e6, isp:330, pines:40.5, brazos:98, alto:52, vt:VT, tilt:{ facil:10, real:15 }, mira:140, gira:680, ventana:[470, 780] }, PASOS = [-60, -40, -28, -20, -14, -9, -6, -4, -2.5, -1.5, -.8, 0, 1.5];
export class Nave {
  sale(real, r = Math.random){ Object.assign(this, { x:real ? (r() < .5 ? -1 : 1)*(110 + r()*50) : 110, y:2650, z:290, vx:0, vy:-VT, vz:-9, ax:0, dz:0, wx:0, wz:0, base:-90*D, wb:0, comb:DAT.comb, mot:0, gas:0, F:0, pide:4, mX:0, mZ:0, obj:null, real, t:0, cierra:0, cerrando:false, fin:null, prende:null, tMot:0, vien:real ? [(r() - .5)*4, (r() - .5)*3] : [0, 0] }); }
  get m(){ return DAT.seca + this.comb; } get az(){ return this.base + this.dz; } get vPide(){ return PASOS[this.pide]; } get pin(){ return this.y + DAT.pines; } get lejos(){ return Math.hypot(this.x, this.z); } get tilt(){ return Math.hypot(this.ax, this.az)/D; } get cae(){ return !this.mot; } get girando(){ return !!this.mot && this.base < -4*D; }
  // segundos que quedan flotando con un motor
  get seg(){ return this.comb/(this.m/DAT.isp); }
  get vmax(){ return this.cae ? (Math.hypot(this.x, this.z - DAT.mira) > 45 ? 14 : 7) : this.lejos > 90 ? 12 : this.lejos > 34 ? 7 : 3; } get lat(){ return this.cae ? 2.6*G*(this.vy/VT)**2 : Math.max(6, this.F/this.m); }
  escalon(n){ this.pide = lim(this.pide + n, !this.real && (this.cerrando || this.lejos < 6 && this.pin < DAT.brazos + 9) ? 8 : 0, PASOS.length - 1); }   // en Aprendiz, cerca de los brazos no deja pedir más de 2,5 m/s
  gira(){ if (!this.mot && this.comb > 0){ this.mot = 3; this.prende = this.y; this.tMot = 0; } }
  get listo(){ return !this.cerrando && !this.cae && !this.girando && Math.abs(this.x) < 2.6 && Math.abs(this.z) < 3 && this.pin > DAT.brazos + .2 && this.pin < DAT.brazos + 11; }
  brazos(){ if (this.listo) this.cerrando = true; }
  paso(dt){ if (this.fin) return; this.t += dt; const M = (DAT.tilt[this.real ? 'real' : 'facil'] + (this.lejos > 30 || this.y > 150 ? 6 : 0))*D, W = 15*D, A = 34*D;
    const eje = (a, w, man, obj) => { let q = obj !== null ? lim((obj - a)*2.6, -W, W) : man ? man*W : this.real ? 0 : lim(-a*1.5, -W, W); w += lim(q - w, -A*dt, A*dt); a += w*dt; if (Math.abs(a) > M){ a = Math.sign(a)*M; if (w*a > 0) w = 0; } return [a, w]; };
    let O = this.obj; if (!this.real && (!O || this.ayuda)){ const vm = this.vmax, tl = (q) => lim(q*.9/this.lat, -(Math.abs(q) > 9 ? .27 : .2), Math.abs(q) > 9 ? .27 : .2); O = [tl(this.mX*vm - this.vx), tl(this.mZ*vm - this.vz)]; }
    [this.ax, this.wx] = eje(this.ax, this.wx, this.mX, O ? O[0] : null); [this.dz, this.wz] = eje(this.dz, this.wz, this.girando ? 0 : this.mZ, this.girando ? 0 : O ? O[1] : null);
    // el giro: los motores de la cola la empujan hacia abajo y la nave se pone de pie en unos 4 segundos
    let F = 0; if (this.mot){ this.tMot += dt; if (this.base < 0){ const w = Math.min(44*D, Math.sqrt(2*26*D*Math.max(0, -this.base))); this.wb += lim(w - this.wb, -40*D*dt, 34*D*dt); this.base = Math.min(0, this.base + this.wb*dt); if (this.base === 0) this.wb = 0; }
      if (this.mot === 3 && !this.girando && this.vy > -46) this.mot = 2; if (this.mot === 2 && this.vy > -10) this.mot = 1; }
    const c = Math.max(.02, Math.cos(this.ax)*Math.cos(this.az)); if (this.mot && this.comb > 0){ const T = this.mot*DAT.uno, k = this.mot === 1 ? 1.1 : .9, q = this.girando ? T*.4 : this.m*(G + (this.vPide - this.vy)*k)/Math.max(.6, c); F = lim(q, T*(this.mot === 1 ? .32 : .4), T); this.comb = Math.max(0, this.comb - F/(DAT.isp*G)*dt); }
    this.F += (F - this.F)*Math.min(1, dt*(this.tMot < 1.6 ? 1.5 : 6)); if (!F) this.F = 0; this.gas = this.mot ? this.F/(this.mot*DAT.uno) : 0;
    const a = this.F/this.m, v2 = Math.hypot(this.vx, this.vy, this.vz), pl = Math.sin(this.az)**2, k = G/VT/VT*(.1 + .9*pl), L = this.cae ? 2.6*G*(v2/VT)**2 : 0;   // de panza el aire la frena; de pie, casi nada
    const vx = this.vx - this.vien[0], vz = this.vz - this.vien[1]; this.vx += (a*Math.sin(this.ax) + L*Math.sin(this.ax) - k*v2*vx*.6 - vx*(this.mot ? .012 : .05))*dt; this.vz += (a*Math.cos(this.ax)*Math.sin(this.az) + L*Math.sin(this.dz) - k*v2*vz*.6 - vz*(this.mot ? .012 : .05))*dt; this.vy += (a*c - G - k*v2*this.vy)*dt;
    if (this.cerrando){ this.cierra = Math.min(1, this.cierra + dt/2.1); if (this.cierra > .75){ this.x += -this.x*dt*1.4; this.vx *= 1 - dt*1.4; } }
    this.x += this.vx*dt; this.y += this.vy*dt; this.z += this.vz*dt; const vh = Math.hypot(this.vx, this.vz), P = this.pin, B = DAT.brazos, dentro = this.y < B && this.y + DAT.alto > B - 3, res = (f) => this.fin = { falla:f, vv:-this.vy, vh, tilt:this.tilt, x:this.x, z:this.z, lejos:this.lejos, seg:this.seg, t:this.t, prende:this.prende, dura:this.tMot };
    if (this.y < 145 && this.z < -14.5 && this.z > -42 && Math.abs(this.x) < 12) return res('torre');
    if (dentro && this.z < 22 && this.z > -20 && Math.abs(this.x) > 5.5 && Math.abs(this.x) < 19 + Math.max(0, this.z)*.2) return res('brazo');
    if (this.cierra >= 1 && P <= B && P > B - 2){ const f = -this.vy > 3.2 ? 'duro' : vh > 1.6 ? 'lado' : this.tilt > 5 ? 'torcido' : null; return res(f); }
    if (P < B - 1.5 && this.lejos < 22) return res('bajo'); if (this.y <= (this.lejos < 14 ? 20 : this.girando || this.cae ? 5 : 0)) return res(this.prende === null ? 'nunca' : this.vy < -30 ? 'tarde' : 'suelo'); }
  // a dónde conviene ir: cayendo, al punto desde donde el giro la deja frente a los brazos; ya de pie, alinearse y entrar
  plan(){ const alin = Math.abs(this.x) < 2.5 && Math.abs(this.vx) < 1.4, mz = this.cae ? DAT.mira : alin || this.z < 14 ? 0 : 32, mx = 0, dx = mx - this.x, dz = mz - this.z, ac = this.cae ? .9 : .42, u = (d) => Math.sign(d)*Math.min(this.cae ? 14 : 11, Math.sqrt(2*ac*Math.max(0, Math.abs(d) - .3)), Math.abs(d)*.24), qx = u(dx) - this.vx - this.vien[0]*.1, qz = u(dz) - this.vz - this.vien[1]*.1;
    let vy = 0; const ex = this.pin - DAT.brazos; if (this.cae) vy = -VT; else if (this.cierra >= 1) vy = lim(-ex*.7 - .5, -2.4, -.5); else if (this.cerrando) vy = -.8; else if (this.listo && this.lejos < 1.6 && Math.hypot(this.vx, this.vz) < .8) vy = ex < 7 ? 0 : -1.5; else { const alt = 7 + this.lejos*.4; const h = ex - alt; vy = h > 12 ? -Math.min(60, 3.6 + Math.sqrt(2*2*(h - 12))) : lim(-h*.3, -3.6, 1.5); }
    const tl = (q) => lim(q*.62/this.lat, -.27, .27);
    return { dx, dz, qx, qz, vy, cx:tl(qx), cz:tl(qz), cierra:this.listo && Math.hypot(this.vx, this.vz) < 1 && ex < 9, gira:this.cae && this.y < DAT.gira }; }
}
// el escalón de bajada que más se acerca a v, y los botones que conviene tocar ahora (Aprendiz)
export function mejor(b, v){ const i = b.pide, d = (k) => Math.abs(PASOS[k] - v); let m = 0; PASOS.forEach((q, k) => { if (d(k) < d(m)) m = k; }); return Math.abs(d(i) - d(m)) < .15 ? 0 : Math.sign(m - i); }
const pulso = (d, v, a, r, tol) => { const q = d - Math.sign(v)*(v*v/2/a + Math.abs(v)*r); return Math.abs(d) < tol && Math.abs(v) < .5 ? 0 : q*d > 0 && Math.abs(q) > tol*.6 ? Math.sign(d) : 0; };
export function consejo(b){ const R = new Set(), p = b.plan(); if (p.gira){ R.add('gira'); return R; } if (b.girando) return R; if (b.mot){ const e = mejor(b, p.vy); if (e) R.add(e > 0 ? 'd+' : 'd-'); } if (p.cierra) R.add('brazos'); if (!b.cerrando){ const t = b.cae ? 12 : b.lejos < 12 ? .9 : 2, a = b.cae ? 1.6 : 1, x = pulso(p.dx, b.vx, a, 1, t), z = pulso(p.dz, b.vz, a, 1, t); if (x) R.add(x > 0 ? 'l+' : 'l-'); if (z) R.add(z > 0 ? 'a-' : 'a+'); } return R; }
