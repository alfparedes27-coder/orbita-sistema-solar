// Regreso del Super Heavy a la torre. Metros y segundos; x = este (mar), y = arriba, z = sur. El origen es el punto entre los brazos.
const G = 9.81, lim = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI/180;
export const DAT = { seca:255e3, comb:108e3, uno:2.26e6, isp:327, pines:65.3, brazos:98, alto:71, tilt:{ facil:9, real:14 } }, PASOS = [-60, -40, -28, -20, -14, -9, -6, -4, -2.5, -1.5, -.8, 0, 1.5];
export class Propulsor {
  sale(real, r = Math.random){ Object.assign(this, { x:150, y:3300, z:95, vx:0, vy:-345, vz:0, ax:0, az:0, wx:0, wz:0, comb:DAT.comb, mot:0, gas:0, F:0, pide:5, mX:0, mZ:0, obj:null, real, t:0, cierra:0, cerrando:false, fin:null, prende:null, tCambio:null, vien:real ? [(r() - .5)*3.4, (r() - .5)*2.4] : [0, 0] }); }
  get m(){ return DAT.seca + this.comb; } get vPide(){ return PASOS[this.pide]; } get pin(){ return this.y + DAT.pines; } get lejos(){ return Math.hypot(this.x, this.z); } get tilt(){ return Math.hypot(this.ax, this.az)/D; }
  // segundos que quedan flotando con tres motores
  get seg(){ return this.comb/(this.m*G/(DAT.isp*G)); }
  get vmax(){ return this.mot === 0 || this.lejos > 90 ? 12 : this.lejos > 36 ? 7 : 3; } get lat(){ return Math.max(7, this.F/this.m + 41*(this.vy/345)**2*(this.mot ? .14 : 1)); }
  escalon(n){ this.pide = lim(this.pide + n, 0, PASOS.length - 1); }
  enciende(){ if (!this.mot && this.prende === null && this.comb > 0){ this.mot = 13; this.prende = this.y; } }
  get listo(){ return !this.cerrando && Math.abs(this.x) < 2.6 && Math.abs(this.z) < 3 && this.pin > DAT.brazos + .2 && this.pin < DAT.brazos + 11; }
  brazos(){ if (this.listo) this.cerrando = true; }
  paso(dt){ if (this.fin) return; this.t += dt; const M = DAT.tilt[this.real ? 'real' : 'facil']*D, W = 7*D, A = 9*D;
    const eje = (a, w, man, obj) => { let q = obj !== null ? lim((obj - a)*1.6, -W, W) : man ? man*W : this.real ? 0 : lim(-a*1.5, -W, W); w += lim(q - w, -A*dt, A*dt); a += w*dt; if (Math.abs(a) > M){ a = Math.sign(a)*M; if (w*a > 0) w = 0; } return [a, w]; };
    // en Aprendiz los botones piden moverse y el computador inclina y frena; en Astronauta inclinan el cohete
    let O = this.obj; if (!this.real && (!O || this.ayuda)){ const vm = this.vmax, tl = (q) => lim(q*.62/this.lat, -.15, .15); O = [tl(this.mX*vm - this.vx), tl(this.mZ*vm - this.vz)]; }
    [this.ax, this.wx] = eje(this.ax, this.wx, this.mX, O ? O[0] : null); [this.az, this.wz] = eje(this.az, this.wz, this.mZ, O ? O[1] : null);
    if (this.mot === 13 && this.vy > -46){ this.mot = 3; this.tCambio = this.t; } const c = Math.cos(this.ax)*Math.cos(this.az); let F = 0;
    if (this.mot && this.comb > 0){ const T = this.mot*DAT.uno, q = this.m*(G + (this.vPide - this.vy)*(this.mot === 13 ? 2 : 1.1))/Math.max(.6, c); F = lim(q, T*(this.mot === 3 ? .3 : .4), T); this.comb = Math.max(0, this.comb - F/(DAT.isp*G)*dt); } this.F += (F - this.F)*Math.min(1, dt*6); this.gas = this.mot ? this.F/(this.mot*DAT.uno) : 0;
    const a = this.F/this.m, v2 = Math.hypot(this.vx, this.vy, this.vz), k = G/345/345*(this.mot ? .55 : 1), al = this.mot ? .25 : 1, rej = k*v2*v2*4.2*al;   // las rejillas empujan de lado cuando cae rápido
    this.vx += (a*Math.sin(this.ax) + rej*Math.sin(this.ax) - k*v2*(this.vx - this.vien[0]) - (this.vx - this.vien[0])*(this.mot ? .012 : .06))*dt; this.vz += (a*Math.sin(this.az) + rej*Math.sin(this.az) - k*v2*(this.vz - this.vien[1]) - (this.vz - this.vien[1])*(this.mot ? .012 : .06))*dt; this.vy += (a*c - G - k*v2*this.vy)*dt;
    if (this.cerrando){ this.cierra = Math.min(1, this.cierra + dt/2.1); if (this.cierra > .75){ this.x += -this.x*dt*1.4; this.vx *= 1 - dt*1.4; } }
    this.x += this.vx*dt; this.y += this.vy*dt; this.z += this.vz*dt; const vh = Math.hypot(this.vx, this.vz), P = this.pin, B = DAT.brazos, dentro = this.y < B && this.y + DAT.alto > B - 3, res = (f) => this.fin = { falla:f, vv:-this.vy, vh, tilt:this.tilt, x:this.x, z:this.z, lejos:this.lejos, seg:this.seg, t:this.t, prende:this.prende };
    if (this.y < 145 && this.z < -14.5 && Math.abs(this.x) < 12) return res('torre');
    if (dentro && this.z < 22 && Math.abs(this.x) > 5.5 && Math.abs(this.x) < 19 + Math.max(0, this.z)*.2) return res('brazo');
    if (this.cierra >= 1 && P <= B && P > B - 2){ const f = -this.vy > 3.2 ? 'duro' : vh > 1.6 ? 'lado' : this.tilt > 5 ? 'torcido' : null; return res(f); }
    if (P < B - 1.5 && this.lejos < 22) return res('bajo'); if (this.y <= (this.lejos < 14 ? 20 : 0)) return res(this.prende === null ? 'nunca' : this.vy < -46 ? 'tarde' : 'suelo'); if (this.comb <= 0 && this.y < 1500) this.seco = true;
  }
  // a dónde conviene ir: primero alinearse frente a los brazos, luego entrar entre ellos
  plan(demo){ const alin = Math.abs(this.x) < 2.5 && Math.abs(this.vx) < 1.4, mz = this.mot !== 3 ? 44 : alin || this.z < 14 ? 0 : 34, mx = this.mot !== 3 ? 46 : 0, dx = mx - this.x, dz = mz - this.z, u = (d) => Math.sign(d)*Math.min(11, Math.sqrt(2*.42*Math.max(0, Math.abs(d) - .3)), Math.abs(d)*.24), qx = u(dx) - this.vx - this.vien[0]*.1, qz = u(dz) - this.vz - this.vien[1]*.1;
    let vy = 0; const ex = this.pin - DAT.brazos; if (this.mot === 0) vy = -345; else if (this.cierra >= 1) vy = lim(-ex*.7 - .5, -2.4, -.5); else if (this.cerrando) vy = -.8; else if (this.listo && this.lejos < 1.6 && Math.hypot(this.vx, this.vz) < .8) vy = ex < 7 ? 0 : -1.5; else { const alt = 7 + this.lejos*.55; vy = lim((alt - ex)*.35, -42, 1.5); }
    const ae = this.lat, tl = (q) => lim(q*.62/ae, -.15, .15);
    return { dx, dz, qx, qz, vy, cx:tl(qx), cz:tl(qz), cierra:this.listo && Math.hypot(this.vx, this.vz) < 1 && ex < 9, prende:this.mot === 0 && this.y < 1330 }; }
}
