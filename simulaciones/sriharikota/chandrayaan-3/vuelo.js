// Física del Vikram en los últimos 150 metros. El computador mueve los motores para cumplir la rapidez de bajada que se pide; para moverse de lado, la nave se inclina.
import * as THREE from 'three';
import { V, lim, D2R } from '../../comun/pilotaje.js';
export const G = 1.62, DATOS = { alto:150, masa:800, ve:2845, min:300, max:2000, comb:46, giro:10, giroAc:22 }, PIES = [0, 1, 2, 3].map(i => V(Math.cos(i*Math.PI/2 + Math.PI/4)*2.05, 0, Math.sin(i*Math.PI/2 + Math.PI/4)*2.05));
// adelante es −z (norte), derecha es +x (este, de donde viene el Sol)
export class Vikram {
  constructor(s){ this.s = s; this.p = V(); this.v = V(); this.q = new THREE.Quaternion(); }
  sale(x, z){ this.p.set(x, this.s.alto(x, z) + DATOS.alto, z); this.v.set(0, 0, 0); Object.assign(this, { cab:0, lad:0, wc:0, wl:0, pide:0, comb:DATOS.comb, m:DATOS.masa, t:0, suelo:null, emp:0, obj:null, mandoC:0, mandoL:0, nivel:'facil', motor:true }); this.orienta(); }
  orienta(){ this.q.setFromEuler(new THREE.Euler(-this.cab, 0, -this.lad, 'XYZ')); }
  get seg(){ return this.comb/(this.m*G/DATOS.ve); }
  get altura(){ return this.p.y - this.s.alto(this.p.x, this.p.z); } get avance(){ return -this.v.z; } get lado(){ return this.v.x; }
  escalon(n){ this.pide = lim(this.pide + n*.5, -7, 1.5); }
  paso(dt){ if (this.suelo) return this.asienta(dt); this.t += dt; const M = (this.nivel === 'facil' ? 5 + 11*lim((this.altura - 4)/18, 0, 1) : 25)*D2R, W = DATOS.giro*D2R, A = DATOS.giroAc*D2R;
    const eje = (a, w, mando, obj) => { const wq = obj !== null ? lim((obj - a)*1.6, -W, W) : mando ? mando*W : this.nivel === 'facil' ? lim(-a*1.5, -W, W) : 0; w += lim(wq - w, -A*dt, A*dt); a += w*dt; if (Math.abs(a) > M){ a = Math.sign(a)*M; if (w*a > 0) w = 0; } return [a, w]; };
    [this.cab, this.wc] = eje(this.cab, this.wc, this.mandoC, this.obj ? this.obj[0] : null); [this.lad, this.wl] = eje(this.lad, this.wl, this.mandoL, this.obj ? this.obj[1] : null); this.orienta();
    const up = V(0, 1, 0).applyQuaternion(this.q); let F = 0; if (this.comb > 0){ F = lim(this.m*(G + (this.pide - this.v.y)*1.1)/Math.max(.5, up.y), DATOS.min, DATOS.max); const g = F/DATOS.ve*dt; this.comb = Math.max(0, this.comb - g); this.m -= g; } this.emp += (F - this.emp)*Math.min(1, dt*7);
    this.v.addScaledVector(up, this.emp/this.m*dt); this.v.y -= G*dt; this.p.addScaledVector(this.v, dt); this.toca(); }
  toca(){ const h = PIES.map(p => { const w = p.clone().applyQuaternion(this.q).add(this.p); return w.y - this.s.alto(w.x, w.z); }); if (Math.min(...h) > 0) return; const { x, z } = this.p, vh = Math.hypot(this.v.x, this.v.z), vv = -this.v.y, tilt = Math.acos(lim(V(0, 1, 0).applyQuaternion(this.q).y, -1, 1))/D2R, pend = this.s.pend(x, z), roca = this.s.roca(x, z, 2.1);
    this.suelo = { vv, vh, vx:this.v.x, vz:this.v.z, tilt, pend, roca, falla:vh > 1 ? 'lado' : vv > 3 ? 'duro' : roca > .3 ? 'roca' : pend > 12 ? 'pendiente' : tilt > 7 + pend ? 'inclinado' : null }; this.emp = 0; this.ta = 0; }
  asienta(dt){ this.ta += dt; const S = this.suelo, { x, z } = this.p, R = 2, gx = Math.atan((this.s.alto(x + R, z) - this.s.alto(x - R, z))/(2*R)), gz = Math.atan((this.s.alto(x, z + R) - this.s.alto(x, z - R))/(2*R)), k = 1 - Math.exp(-dt*3); let c = -gz, l = -gx; const vuelca = ['lado', 'inclinado', 'pendiente'].includes(S.falla); if (vuelca){ const f = Math.min(1, this.ta/2.4)*1.35; if (Math.abs(S.vz) > Math.abs(S.vx)) c += Math.sign(-S.vz || 1)*f; else l += Math.sign(S.vx || 1)*f; } else if (S.falla){ c += .2; l += .15; } this.cab += (c - this.cab)*k; this.lad += (l - this.lad)*k; const y = Math.max(...PIES.map(p => this.s.alto(x + p.x, z + p.z)))*.5 + this.s.alto(x, z)*.5 + (vuelca ? .9*Math.min(1, this.ta/2) : S.falla === 'duro' ? -.5 : S.falla ? .3 : 0); this.p.y += (y - this.p.y)*k; this.orienta(); }
}
