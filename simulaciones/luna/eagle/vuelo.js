// Física del Eagle en los últimos 125 metros. El computador (programa P66) mueve el acelerador para cumplir la rapidez de bajada que pide el piloto;
// el piloto la cambia de a un pie por segundo y, para avanzar o frenar, inclina la nave. Así se manejaba de verdad.
import * as THREE from 'three';
import { V, lim, D2R } from '../../comun/pilotaje.js';
import { PATAS } from './lm.js';
export const G_LUNA = 1.62, PIE = .3048, YAW = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI/2);   // mira al oeste
export const DATOS = { alto:125, avance:-15.2, bajada:-4, masa:7960, ve:304*9.81, empMin:4700, empMax:28000, giro:9, giroAc:18, tiltMax:{ facil:16, real:30 }, comb:692 };
export class Eagle {
  constructor(suelo){ this.s = suelo; this.p = V(); this.v = V(); this.q = new THREE.Quaternion(); }
  sale(x, z){ this.p.set(x, this.s.alto(x, z) + 3 + DATOS.alto, z); this.v.set(DATOS.avance, DATOS.bajada, 0); Object.assign(this, { cab:10*D2R, lad:0, wc:0, wl:0, pide:-4, comb:DATOS.comb, m:DATOS.masa, t:0, motor:true, contacto:false, suelo:null, emp:0, obj:null, mandoC:0, mandoL:0, nivel:'facil', aj:0 }); this.orienta(); }
  orienta(){ this.q.copy(YAW).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(this.cab, 0, this.lad, 'XYZ'))); }
  // segundos de vuelo quieto que quedan antes de tener que abortar
  get seg(){ return this.comb/(this.m*G_LUNA/DATOS.ve); }
  get altura(){ return this.p.y - 3 - this.s.alto(this.p.x, this.p.z); }
  get avance(){ return -this.v.x; } get lado(){ return -this.v.z; }   // hacia adelante (oeste) y hacia la derecha (norte)
  escalon(n){ this.pide = lim(this.pide + n*PIE, -6.1, 2.4); }
  paso(dt){
    if (this.suelo) return this.asienta(dt); this.t += dt; const M = (this.nivel === 'facil' ? 5 + 11*lim((this.altura - 3)/16, 0, 1) : DATOS.tiltMax.real)*D2R, W = DATOS.giro*D2R, A = DATOS.giroAc*D2R;
    const eje = (a, w, mando, obj) => { let wq; if (obj !== null) wq = lim((obj - a)*1.6, -W, W); else if (mando) wq = mando*W; else wq = this.nivel === 'facil' ? lim(-a*1.5, -W, W) : 0; w += lim(wq - w, -A*dt, A*dt); a += w*dt; if (Math.abs(a) > M){ a = Math.sign(a)*M; if (w*a > 0) w = 0; } return [a, w]; };
    [this.cab, this.wc] = eje(this.cab, this.wc, this.mandoC, this.obj ? this.obj[0] : null); [this.lad, this.wl] = eje(this.lad, this.wl, this.mandoL, this.obj ? this.obj[1] : null); this.orienta();
    const up = V(0, 1, 0).applyQuaternion(this.q); let F = 0; if (this.motor && this.comb > 0){ F = lim(this.m*(G_LUNA + (this.pide - this.v.y)*1.1)/Math.max(.5, up.y), DATOS.empMin, DATOS.empMax); const g = F/DATOS.ve*dt; this.comb = Math.max(0, this.comb - g); this.m -= g; } this.emp += (F - this.emp)*Math.min(1, dt*7);
    this.v.addScaledVector(up, this.emp/this.m*dt); this.v.y -= G_LUNA*dt; this.p.addScaledVector(this.v, dt); this.toca();
  }
  puntas(){ return PATAS.map(p => p.clone().applyQuaternion(this.q).add(this.p)); }
  toca(){ const P = this.puntas(), h = P.map(p => p.y - this.s.alto(p.x, p.z)); if (!this.contacto && Math.min(h[1], h[2], h[3]) < 1.7) this.contacto = true; if (Math.min(...h) > 0) return; const v = this.v, vh = Math.hypot(v.x, v.z), vv = -v.y, x = this.p.x, z = this.p.z, tilt = Math.acos(lim(V(0, 1, 0).applyQuaternion(this.q).y, -1, 1))/D2R, pend = this.s.pendiente(x, z)/D2R, roca = this.s.roca(x, z);
    // límites publicados del tren: 3 m/s hacia abajo sin moverse de lado; 2,1 m/s si además se va a 1,2 m/s de lado; 6° de inclinación; pendiente de 12°; piedras de hasta 60 cm
    const max = vh <= 1.22 ? 3.05 - .92*vh/1.22 : 0; this.suelo = { vv, vh, vx:v.x, vz:v.z, tilt, pend, roca, falla:vh > 1.22 ? 'lado' : vv > max ? 'duro' : roca > .61 ? 'roca' : pend > 12 ? 'pendiente' : tilt > 6.5 + pend ? 'inclinado' : null }; this.motor = false; this.emp = 0; this.ta = 0; this.v0 = vv; }
  asienta(dt){ this.ta += dt; const S = this.suelo, x = this.p.x, z = this.p.z, R = 4.2, ax = Math.atan((this.s.alto(x + R, z) - this.s.alto(x - R, z))/(2*R)), az = Math.atan((this.s.alto(x, z + R) - this.s.alto(x, z - R))/(2*R)), k = 1 - Math.exp(-dt*3);
    // avanzar es ir a −x: si el suelo sube hacia el oeste, la nariz queda arriba
    let c = -ax, l = -az; if (S.falla === 'lado' || S.falla === 'inclinado' || S.falla === 'pendiente'){ const f = Math.min(1, this.ta/2.4); if (Math.abs(S.vx) >= Math.abs(S.vz)) c += Math.sign(S.vx || -1)*f*1.25; else l += Math.sign(S.vz || 1)*f*1.25; } else if (S.falla){ c += .16; l += .12; } this.cab += (c - this.cab)*k; this.lad += (l - this.lad)*k; const y = this.s.alto(x, z) + 3 - Math.min(.45, this.v0*.12) - (S.falla ? .5 : 0) + (Math.abs(this.cab) + Math.abs(this.lad) > .5 ? .4 : 0); this.p.y += (y - this.p.y)*k; this.orienta(); }
}
