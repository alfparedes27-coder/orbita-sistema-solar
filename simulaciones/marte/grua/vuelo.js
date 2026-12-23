// Bajada del Perseverance: paracaídas, cohetes y grúa. Metros y segundos; x = este, y = arriba, z = sur.
export const G = 3.71; const lim = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI/180;
export const DAT = { capsula:3350, escudo:440, espalda:600, comb:387, isp:215, F:24800, cable:6.4, rover:2.1, chuteA:262, alturaGrua:21 }, PASOS = [-80, -60, -45, -32, -22, -14, -8, -4, -2, -.75, 0, 2];
const aire = (h) => .0148*Math.exp(-h/11100);
export class Descenso {
  constructor(alto){ this.alto = alto; }
  sale(corto, real){ Object.assign(this, { x:0, z:0, y:0, vx:0, vy:0, vz:0, ax:0, az:0, wx:0, wz:0, m:DAT.capsula, comb:DAT.comb, fase:'entrada', pide:4, mX:0, mZ:0, obj:null, F:0, real, t:0, cable:0, tFase:0, sigue:null, fin:null, sep:null, chuteEn:null, escudoEn:null, toque:null, vien:real ? 7 : 3 });
    const c = { y:13600, vx:372, vy:-222 }; if (corto) Object.assign(this, { y:2900, vx:9, vy:-88, fase:'chute', chuteEn:11.8, escudoEn:9.7, m:DAT.capsula - DAT.escudo, x:-430, z:190 }); else { Object.assign(this, c); const q = new Descenso(() => 0); Object.assign(q, { ...this }); q.alto = () => 0; for (let i = 0; i < 9e3 && q.y > 2150; i++){ if (q.fase === 'entrada' && q.y < 11800) q.chute(); if (q.fase === 'chute' && q.y < 9700) q.escudo(); q.paso(.05); } this.x = -380 - q.x; this.z = 190; } }
  get h(){ return this.y - this.alto(this.x, this.z); } get hR(){ return this.h - this.cable - DAT.rover; } get vh(){ return Math.hypot(this.vx, this.vz); } get v(){ return Math.hypot(this.vx, this.vy, this.vz); } get vPide(){ return PASOS[this.pide]; } get tilt(){ return Math.hypot(this.ax, this.az)/D; }
  get seg(){ return this.comb/(this.m*G/(DAT.isp*9.81)); }
  get vmax(){ return this.h > 300 ? 24 : this.h > 60 ? 12 : 3; }
  pon(f){ this.fase = f; this.tFase = 0; }
  escalon(n){ this.pide = lim(this.pide + n, 0, PASOS.length - 1); }
  chute(){ if (this.fase !== 'entrada') return; this.chuteEn = this.y/1000; this.pon('chute'); }
  escudo(){ if (this.fase !== 'chute' || this.escudoEn || this.tFase < 6) return; this.escudoEn = this.y/1000; this.m -= DAT.escudo; }
  suelta(){ if (this.fase !== 'chute' || !this.escudoEn) return; this.sep = this.h; this.m = DAT.capsula - DAT.escudo - DAT.espalda; this.pon('cohetes'); this.pide = 3; }
  get puedeGrua(){ return this.fase === 'cohetes' && this.h < 34 && this.h > 11 && this.vh < 1.6 && this.vy > -5; }
  grua(){ if (this.puedeGrua){ this.pon('grua'); this.pide = 9; } }
  corta(){ if (this.fase === 'toco') this.pon('ida'); }
  paso(dt){ if (this.fin) return; this.t += dt; this.tFase += dt; const h = this.h, ro = aire(this.y), v = this.v;
    if (this.fase === 'entrada' || this.fase === 'chute'){ const A = 19.5*1.45 + (this.fase === 'chute' ? DAT.chuteA*lim(this.tFase/1.6, 0, 1) : 0), a = .5*ro*v*A/this.m, w = this.vien*lim(this.y/5000, .3, 1); this.vx -= a*(this.vx - (this.fase === 'chute' ? w : 0))*dt; this.vy += (-a*this.vy - G)*dt; this.vz -= a*this.vz*dt; if (this.fase === 'chute' && this.tFase < 1 && v > 560) this.rota = true; }
    else { const M = (this.real ? 30 : 22)*D*(h < 40 ? .5 : 1), W = 16*D, A = 34*D, eje = (a, w, man, obj) => { let q = obj !== null ? lim((obj - a)*2, -W, W) : man ? man*W : this.real ? 0 : lim(-a*2, -W, W); w += lim(q - w, -A*dt, A*dt); a += w*dt; if (Math.abs(a) > M){ a = Math.sign(a)*M; if (w*a > 0) w = 0; } return [a, w]; };
      // en Aprendiz los botones piden moverse y el computador inclina y frena
      let O = this.obj; if (!this.real && !O){ const vm = this.vmax, tl = (q) => lim(q*.3, -M, M); O = [tl(this.mX*vm - this.vx), tl(this.mZ*vm - this.vz)]; } [this.ax, this.wx] = eje(this.ax, this.wx, this.mX, O ? O[0] : null); [this.az, this.wz] = eje(this.az, this.wz, this.mZ, O ? O[1] : null); const c = Math.cos(this.ax)*Math.cos(this.az), masa = this.m - (this.cortado ? 1025 : 0); let q = this.fase === 'ida' ? masa*(G + 6) : masa*(G + (this.vPide - this.vy)*1.3); if (this.fase === 'toco') q = masa*G*.55 + 200; let F = this.comb > 0 ? lim(q/Math.max(.6, c), 1200, DAT.F) : 0; if (this.fase === 'cohetes' && this.tFase < .9) F = 0; this.F += (F - this.F)*Math.min(1, dt*9); const g = F/(DAT.isp*9.81)*dt; this.comb = Math.max(0, this.comb - g); this.m -= g;
      if (this.fase === 'toco'){ this.vx *= 1 - dt*3; this.vz *= 1 - dt*3; this.vy = 0; if (this.tFase > 4){ this.solo = true; this.corta(); } } else { const a = this.F/masa, k = .5*ro*v*7/this.m; if (this.fase === 'ida'){ this.vx += 3.2*dt; } this.vx += (a*Math.sin(this.ax) - k*this.vx)*dt; this.vz += (a*Math.sin(this.az) - k*this.vz)*dt; this.vy += (a*c - G - k*this.vy)*dt; }
      if (this.fase === 'grua') this.cable = Math.min(DAT.cable, this.cable + dt*.95); }
    this.x += this.vx*dt; this.y += this.vy*dt; this.z += this.vz*dt; const R = (f) => this.fin = { falla:f, vv:-this.vy, vh:this.vh, seg:this.seg, h:this.h, x:this.x, z:this.z, sep:this.sep, solo:!!this.solo, ...this.toque };
    if (this.rota) return R('rota'); if (this.fase === 'ida'){ if (this.tFase > 5.5) R(null); return; }
    if (this.fase === 'grua' && this.hR <= 0){ this.toque = { vv:-this.vy, vh:this.vh, cable:this.cable, seg:this.seg }; const f = this.cable < DAT.cable - .2 ? 'corto' : -this.vy > 1.7 ? 'duro' : this.vh > 1 ? 'lado' : this.riesgo?.(this.x, this.z) || null; if (f) return R(f); this.pon('toco'); }
    else if (this.fase !== 'toco' && this.h <= (this.fase === 'cohetes' ? DAT.rover : 1)) return R(this.fase === 'cohetes' ? (-this.vy > 12 ? 'choque' : 'singrua') : 'nunca'); if (this.fase !== 'toco' && this.comb <= 0 && !this.seco && this.h > 0) this.seco = true; }
  plan(M){ const dx = M[0] - this.x, dz = M[1] - this.z, L = Math.hypot(dx, dz), am = G*Math.tan(17*D), s = Math.min(38, Math.sqrt(2*am*.5*Math.max(0, L - 1)), L*.22), qx = (L > .4 ? dx/L*s : 0) - this.vx, qz = (L > .4 ? dz/L*s : 0) - this.vz, h = this.h; let vy; if (this.fase === 'grua') vy = -.75; else if (L > 25 && h < 60) vy = 0; else vy = -Math.min(80, Math.sqrt(2*2.6*Math.max(0, h - 24)) + .6, (h - 18)*.35 + L*.12 + .4); if (h < 21) vy = 0; return { qx, qz, vy, L }; }
}
