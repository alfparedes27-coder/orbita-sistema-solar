// Física del transbordador en los últimos minutos: un planeador de 92 toneladas. Metros, segundos y radianes; x = este, y = arriba, z = sur, con el origen en el centro de la pista.
// Sustentación y resistencia ajustadas a cifras publicadas: planea como mucho 4,7 metros por cada metro que baja, y baja a 20° con 300 nudos.
import * as THREE from 'three';
import { V, lim, D2R, mezcla, suave } from '../../comun/pilotaje.js';
export const G = 9.81, NUDO = .514444, RUMBO = 150*D2R, LARGO = 4572, ANCHO = 91.4, U = V(Math.sin(RUMBO), 0, -Math.cos(RUMBO)), R = V(Math.cos(RUMBO), 0, Math.sin(RUMBO));   // U: a lo largo de la pista 15; R: a la derecha
export const DAT = { m:92530, S:249.9, cl:.0455, a0:2, cd0:.062, k:.1826, freno:.058, tren:.02, apunta:-2286, gs:20*D2R, corta:1.5*D2R, vEAS:300*NUDO, hac:6100, sT:-14100, giro:200*D2R };
export const aire = (h) => 1.225*Math.pow(Math.max(.05, 1 - 2.25577e-5*Math.max(0, h)), 4.2559), eas = (v, h) => v*Math.sqrt(aire(h)/1.225);
const ang = (a) => { a = (a + Math.PI) % (2*Math.PI); return (a < 0 ? a + 2*Math.PI : a) - Math.PI; };
export class Planeador {
  constructor(){ this.p = V(); this.q = new THREE.Quaternion(); }
  // «final»: alineado con la pista a 3 km de altura · «completo»: entrando al gran giro a 10,8 km
  sale(modo){ Object.assign(this, { a:4*D2R, ban:0, wb:0, sb:.3, sbP:null, tren:0, trenOn:false, t:0, suelo:null, para:0, paraOn:false, paraT:0, nariz:false, freno:0, mandoP:0, mandoB:0, nivela:false, auto:null, nivel:'facil', viento:0, rachas:0, th:0, nz:1, quieto:false, toque:null });
    if (modo === 'final'){ const h = 3050, s = DAT.apunta - h/Math.tan(DAT.gs); this.p.copy(U).multiplyScalar(s - LARGO/2).addScaledVector(R, -60); this.p.y = h; this.psi = RUMBO; this.g = -20*D2R; this.v = 292*NUDO/Math.sqrt(aire(h)/1.225); }
    else { const c = this.centro(), ps = RUMBO + DAT.giro; this.p.copy(c).add(V(Math.cos(ps), 0, Math.sin(ps)).multiplyScalar(DAT.hac)); this.p.y = 10900; this.psi = ps; this.g = -14*D2R; this.ban = -46*D2R; this.a = 7*D2R; this.v = 270*NUDO/Math.sqrt(aire(10900)/1.225); }
    this.th = this.g + this.a; this.orienta(); }
  centro(){ return U.clone().multiplyScalar(DAT.sT - LARGO/2).addScaledVector(R, -DAT.hac); }
  get s(){ return this.p.dot(U) + LARGO/2; } get c(){ return this.p.dot(R); }   // desde el comienzo de la pista, y a la derecha del eje
  get h(){ return this.suelo ? 0 : Math.max(0, this.p.y - 4.6 - 2*Math.sin(this.pit)); } get kEAS(){ return eas(this.v, this.p.y)/NUDO; }
  get pit(){ return this.suelo ? this.th : Math.asin(lim(V(0, 0, -1).applyQuaternion(this.q).y, -1, 1)); }
  get baja(){ return -this.v*Math.sin(this.g); }
  orienta(){ const e = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); this.q.copy(e(0, -this.psi, 0)).multiply(e(this.suelo ? this.th : this.g, 0, 0)).multiply(e(0, 0, -this.ban)); if (!this.suelo) this.q.multiply(e(this.a, 0, 0)); }
  // ---------- guía: qué trayectoria habría que seguir ----------
  enGiro(){ return this.s < DAT.sT + 900 && Math.abs(ang(this.psi - RUMBO)) > 14*D2R && this.p.y > 3300; }
  guia(){ const h = this.h, s = this.s, c = this.c, v = this.v; let g, ban, ps = RUMBO, fase;
    if (this.enGiro()){ fase = 'giro'; const C = this.centro(), d = this.p.clone().sub(C).setY(0), L = d.length(), vr = (d.x*Math.sin(this.psi) - d.z*Math.cos(this.psi))/L*v, falta = ((this.psi - RUMBO) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI), hr = this.hT + falta*DAT.hac*Math.tan(18.5*D2R); g = -18.5*D2R + lim((hr - this.p.y)*.012, -5, 6)*D2R; ban = -lim(Math.atan(v*v/G/DAT.hac) + ((L - DAT.hac)*.05 + vr*.45)*D2R, 5*D2R, 54*D2R); ps = this.psi; }
    else { ps = RUMBO - lim(c*.022, -28, 28)*D2R; ban = lim(ang(ps - this.psi)*2.1, -38*D2R, 38*D2R)*(h < 60 ? .45 : 1); const hO = (DAT.apunta - s)*Math.tan(DAT.gs);
      if (h > 610){ fase = 'bajada'; g = -DAT.gs + lim((hO - h)*.018, -5, 7)*D2R; if (h < 640 && s > DAT.apunta) g = -8*D2R; }
      else if (h > 45){ fase = 'levanta'; const rr = 565/(Math.cos(DAT.corta) - Math.cos(DAT.gs)); g = -Math.acos(Math.min(1, Math.cos(DAT.corta) - (h - 45)/rr)); }
      else if (h > 16){ fase = 'corta'; g = -DAT.corta + lim(((400 - s)*Math.tan(DAT.corta) - h)*.05, -.9, .9)*D2R; }
      else { fase = 'toque'; g = -(.62 + .113*h + Math.max(0, 181 - this.kEAS)*.05)/v; } }
    return { g, ban, ps, fase }; }
  get hT(){ return (DAT.apunta - DAT.sT)*Math.tan(DAT.gs); }
  paso(dt){
    this.t += dt; if (this.trenOn) this.tren = Math.min(1, this.tren + dt/8); if (this.suelo) return this.rueda(dt); const facil = this.nivel === 'facil', h = this.p.y, ro = aire(h), qd = .5*ro*this.v*this.v, W = DAT.m*G;
    // cabeceo: el piloto pide cuánto curvar la trayectoria; el ángulo de ataque responde con algo de retraso
    const gu = this.auto || facil ? this.guia() : null; let ac; if (this.auto || facil || this.mandoP){ let gp; if (this.auto) gp = lim((gu.g - this.g)*.85, -2.2*D2R, 2.4*D2R); else gp = this.mandoP*(this.h < 60 ? .95 : 1.7)*D2R; if (this.auto || facil){ const n = Math.min(1.85, (Math.cos(this.g) + this.v*gp/G)/Math.max(.5, Math.cos(this.ban))); ac = (n*W/(qd*DAT.S)/DAT.cl/(1 + .07*suave(20, 2, this.h)) - DAT.a0)*D2R; this.th = this.g + this.a; } else { this.th += this.mandoP*2.6*D2R*dt; ac = this.th - this.g; } } else ac = this.th - this.g;
    ac = lim(ac, -4*D2R, 16.5*D2R); this.a += lim((ac - this.a)/.4, -5*D2R, 5*D2R)*dt;
    // alabeo
    const wM = 14*D2R; let wq; if (this.auto) wq = lim((gu.ban - this.ban)*1.2, -wM, wM); else if (this.mandoB){ wq = this.mandoB*wM; const M = (this.h < 80 ? 12 : this.h < 600 ? 28 : 58)*D2R; if (Math.abs(this.ban) > M && this.ban*wq > 0) wq = 0; } else if (this.nivela || (facil && !this.enGiro())) wq = lim(((facil && !this.enGiro() ? lim(gu.ban, -6*D2R, 6*D2R) : 0) - this.ban)*1.3, -wM, wM); else wq = 0; if (this.nivela && Math.abs(this.ban) < .01) this.nivela = false; this.wb += lim(wq - this.wb, -40*D2R*dt, 40*D2R*dt); this.ban += this.wb*dt;
    // freno de aire: automático, salvo que lo tomes tú
    const obj = this.h < 900 ? .16 : lim(.28 + (this.kEAS - (h > 5200 ? 286 : 300))*.035, .12, 1); this.sb += lim((this.sbP ?? obj) - this.sb, -.35*dt, .35*dt);
    const ef = 1 - .28*suave(22, 3, this.h), CL = DAT.cl*(this.a/D2R + DAT.a0)*(1 + .07*suave(20, 2, this.h)), CD = DAT.cd0 + DAT.k*ef*CL*CL + DAT.freno*this.sb + DAT.tren*this.tren, L = qd*DAT.S*CL, D = qd*DAT.S*CD; this.nz = L/W; this.CL = CL; this.LD = CL/CD;
    this.v += (-D/DAT.m - G*Math.sin(this.g))*dt; this.g += (L*Math.cos(this.ban) - W*Math.cos(this.g))/(DAT.m*this.v)*dt; this.psi += L*Math.sin(this.ban)/(DAT.m*this.v*Math.cos(this.g))*dt; const cg = Math.cos(this.g);
    this.p.x += this.v*cg*Math.sin(this.psi)*dt; this.p.z -= this.v*cg*Math.cos(this.psi)*dt; this.p.y += this.v*Math.sin(this.g)*dt;
    if (this.viento){ this.rachas += dt; const w = this.viento*(1 + .35*Math.sin(this.rachas*1.7) + .2*Math.sin(this.rachas*4.1))*lim(.4 + this.h/200, .4, 1.6); this.p.addScaledVector(R, w*dt); if (this.h < 1500){ this.g += Math.sin(this.rachas*2.3)*Math.sin(this.rachas*.9)*.0006; this.ban += Math.sin(this.rachas*1.9 + 1)*.0011; } }
    this.orienta(); if (this.p.y - 4.6 - 2*Math.sin(this.pit) <= 0) this.toca();
  }
  toca(){ const pit = this.pit, x = { baja:this.baja, kt:this.v*Math.cos(this.g)/NUDO, s:this.s, c:this.c, pit:pit/D2R, ban:this.ban/D2R, tren:this.tren, t:this.t, rumbo:ang(this.psi - RUMBO)/D2R };
    x.falla = x.baja > 7 ? 'choque' : Math.abs(x.c) > ANCHO/2 - 4 || x.s > LARGO + 250 || x.s < -305 ? 'fuera' : x.tren < .98 ? 'tren' : x.baja > 2.95 ? 'duro' : x.kt > 225 ? 'llantas' : x.pit > 15 ? 'cola' : Math.abs(x.ban) > 9 ? 'ala' : null;
    this.toque = x; this.th = pit; this.suelo = x; this.v *= Math.cos(this.g); this.g = 0; this.ban *= .3; this.a = 0; this.vz = 0; this.p.y = 4.6 + 2*Math.sin(this.th); }
  // en la pista: la nariz baja despacio, sale el paracaídas y frenan las ruedas
  rueda(dt){ const x = this.toque, kt = this.v/NUDO, roto = x.falla && x.falla !== 'fuera'; this.ban += (0 - this.ban)*Math.min(1, dt*3); const baja = roto || kt < 160 || this.mandoP < 0 || this.t - x.t > 3.4; if (!this.nariz && baja){ this.th -= (1.35 + (this.mandoP < 0 ? .7 : 0) + (roto ? 3 : 0))*D2R*dt*(this.th < 3*D2R ? .75 : 1); if (this.th <= -.4*D2R){ this.th = -.4*D2R; this.nariz = true; this.tNariz = this.t - x.t; } }
    if (this.paraOn){ this.paraT += dt; this.para = kt < 54 ? Math.max(0, this.para - dt*2) : suave(.4, 2.6, this.paraT); } const qd = .6125*this.v*this.v; this.freno = this.nariz && kt < 128 ? Math.min(1, this.freno + dt*.5) : 0; this.sb = Math.min(1, this.sb + dt*.4);
    const ac = qd*DAT.S*(.075 + .058*this.sb + (this.nariz ? 0 : .07))/DAT.m + qd*30*this.para/DAT.m + .15 + this.freno*.85 + (x.falla === 'fuera' ? 1.6 : roto ? 2.4 : 0); this.v = Math.max(0, this.v - ac*dt);
    let d = 0; if (this.auto || (this.nivel === 'facil' && !this.mandoB)) d = lim(-this.c*.09, -5, 5)*D2R + RUMBO - this.psi; else d = this.mandoB*4*D2R; this.psi += lim(ang(d), -3*D2R, 3*D2R)*dt*lim(this.v/20, 0, 1); this.p.x += this.v*Math.sin(this.psi)*dt; this.p.z -= this.v*Math.cos(this.psi)*dt; this.p.y = 4.6 + 2*Math.sin(Math.max(0, this.th)) - (roto ? Math.min(2.2, (this.t - x.t)*2.5) : 0); if (this.v < .05) this.quieto = true; this.orienta(); }
}
