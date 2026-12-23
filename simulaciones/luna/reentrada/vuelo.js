// Reentrada del módulo de mando del Apolo 11. Kilómetros y segundos; el movimiento es en el plano de la trayectoria.
export const RT = 6371, MU = 398600; const lim = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI/180;
export const DAT = { m:5510, A:12.02, cd:1.29, ld:.29, h0:121.92, v0:11.032, ang:-6.48, barco:2772, gmax:12, gir:18 };
const T = [[0, 1.225, 7.2], [25, .0399, 6.35], [30, .01774, 6.7], [40, .003972, 7.55], [50, .001057, 8.38], [60, 3.206e-4, 7.71], [70, 8.77e-5, 6.55], [80, 1.905e-5, 5.8], [90, 3.396e-6, 5.38], [100, 5.297e-7, 5.88], [110, 9.661e-8, 7.26], [120, 2.438e-8, 9.47], [130, 8.484e-9, 12.6], [150, 2.076e-9, 22.5]];
export const aire = (h) => { let q = T[0]; for (const t of T) if (h >= t[0]) q = t; return q[1]*Math.exp(-(h - q[0])/q[2]); };
// c: seno y coseno hacen que la sustentación tire hacia arriba (0°) o hacia abajo (180°)
export function avanza(e, ban, dt){ const r = RT + e.h, g = MU/r/r, vm = e.v*1000, q = .5*aire(e.h)*vm*vm*DAT.A*(e.cdA || DAT.cd)/DAT.m/1000, L = e.cdA ? 0 : q*DAT.ld*Math.cos(ban); e.g = q*(e.cdA ? 1 : Math.hypot(1, DAT.ld))/.00981; e.q = q; const dv = -q - g*Math.sin(e.y), dy = (L + (e.v*e.v/r - g)*Math.cos(e.y))/Math.max(.02, e.v); e.v = Math.max(.004, e.v + dv*dt); e.y = Math.max(-Math.PI/2, e.y + dy*dt); e.h += e.v*Math.sin(e.y)*dt; e.s += e.v*Math.cos(e.y)*RT/r*dt; e.t += dt; return e; }
export class Capsula {
  sale(ang = DAT.ang, real = false){ Object.assign(this, { h:DAT.h0, v:DAT.v0, y:ang*D, s:0, t:0, g:0, q:0, ban:0, mB:0, obj:null, real, fase:'cae', cdA:0, gm:0, tg:0, fin:null, chis:0, calor:0, pil:null, prin:null, mapa:[[0, DAT.h0]], ang, rebota:false }); }
  piloto(){ if (this.fase !== 'cae' || this.h > 9 || this.v > .75) return; this.fase = 'piloto'; this.pil = this.h; }
  principal(){ if (this.fase !== 'piloto' || this.h > 5.5) return; this.fase = 'principal'; this.prin = this.h; this.tP = this.t; }
  paso(dt){ if (this.fin) return; const W = DAT.gir*D; if (this.obj !== null) this.ban += lim(this.obj - this.ban, -W*dt, W*dt); else if (this.mB) this.ban += this.mB*(this.gp ?? DAT.gir)*D*dt; this.ban = lim(this.ban, 0, Math.PI);
    this.cdA = this.fase === 'piloto' ? 9 : this.fase === 'principal' ? 9 + 86*lim((this.t - this.tP)/8, 0, 1) : 0; avanza(this, this.ban, dt); this.gm = Math.max(this.gm, this.fase === 'cae' ? this.g : 0); this.calor = this.v > 2 ? Math.min(1.4, Math.sqrt(aire(this.h)*1e5)*Math.pow(this.v/11, 3)*.9) : 0; const u = this.mapa[this.mapa.length - 1]; if (Math.abs(this.s - u[0]) + Math.abs(this.h - u[1])*4 > 8) this.mapa.push([this.s, this.h]);
    const R = (f) => this.fin = { falla:f, s:this.s, d:this.s - DAT.barco, gm:this.gm, t:this.t, v:this.v*1000, pil:this.pil, prin:this.prin };
    if (this.g > DAT.gmax && this.fase === 'cae') return R('g'); if (this.y > 0 && this.h > 118 && this.t > 20) return R('rebote'); if (this.h <= 0){ this.h = 0; return R(this.v > .0125 ? 'golpe' : null); } }
  // hasta dónde llega si mantiene este giro
  llega(ban, cam){ const e = { h:this.h, v:this.v, y:this.y, s:this.s, t:0, g:0 }; let gm = 0; for (let i = 0; i < 900 && e.h > 7; i++){ avanza(e, ban, e.v > 3 ? 1.5 : 2.5); if (cam && i % 3 === 0) cam.push([e.s, e.h]); gm = Math.max(gm, e.g); if (e.h > 125 && e.y > 0) return { s:1e5, gm, sale:true }; } return { s:e.s, gm }; }
  guia(){ if (this.fase !== 'cae' || this.v < .5) return this.ban; if (this.y < 0 && this.s < 800 && this.ang < -5.6) return 0; let a = 0, b = Math.PI; const q0 = this.llega(0), q1 = this.llega(Math.PI); if (q0.s < DAT.barco) return 0; if (q1.s > DAT.barco) return Math.PI; for (let i = 0; i < 9; i++){ const m = (a + b)/2; if (this.llega(m).s > DAT.barco) a = m; else b = m; } let r = (a + b)/2; if (this.g > 6.6 && this.v > 4) r = Math.min(r, .6); return r; }
}
