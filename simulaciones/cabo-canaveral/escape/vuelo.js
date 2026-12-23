// Escape de la Crew Dragon: subida del Falcon 9, encendido de los 8 SuperDraco, vuelo sin motor y paracaídas. Metros, segundos, plano vertical (x hacia el mar, y arriba).
// Datos publicados: 8 × 71 kN, escape a los 84 s, punto más alto 42 km, al agua a los 8 min 54 s y a unos 32 km de la costa; ensayo de 2015 desde el suelo: ≈ 1 190 m y 99 s.
const G = 9.80665, lim = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI/180;
export const DAT = { f9:549e3, empuje:7607e3*.965, flujo:2560, area9:10.5, sd:8*71e3*.9, isp:235, prop:1390, seca:10.1e3, tronco:1.0e3, area:12.4 };
export const rho = (h) => h < 11000 ? 1.225*Math.pow(1 - 2.2558e-5*h, 4.2559) : .3639*Math.exp(-(h - 11000)/6341.6), son = (h) => Math.sqrt(401.87*(h < 11000 ? 288.15 - .0065*h : h < 20000 ? 216.65 : Math.min(270, 216.65 + (h - 20000)*.001*(h < 32000 ? 1 : 2) )));
const cdM = (m, a, b) => a + (b - a)*Math.exp(-((m - 1.15)**2)/.35)*.9 + (m > 1.15 ? (b - a)*.45*(1 - Math.exp(-(m - 1.15))) : 0);
export class Escape {
  constructor(){ this.reinicia(); }
  reinicia(){ Object.assign(this, { t:-8, fase:'espera', x:0, y:0, vx:0, vy:0, m9:DAT.f9, ang:90*D, tE:null, eq:0, prop:DAT.prop, g:1, max:0, tMax:0, tTr:null, tDr:null, tPr:null, tAg:null, b:null, tB:null, pico:0, conT:true, hE:0, vE:0, abre:0 }); }
  get v(){ return Math.hypot(this.vx, this.vy); } get mach(){ return this.v/son(this.y); } get masa(){ return DAT.seca + this.prop + (this.conT ? DAT.tronco : 0); }
  // inclinación de la subida, en grados sobre el horizonte
  static sube(t){ return t < 9 ? 90 : 90 - 38*Math.pow(lim((t - 9)/140, 0, 1), 1.12); }
  escapa(){ if (this.tE !== null || this.fase === 'espera' && this.t < -3) return; this.tE = this.t; this.fase = 'escape'; this.hE = this.y; this.vE = this.v; /* cerca del suelo empuja también hacia el mar */ this.dir = this.y < 60 ? 78*D : Math.max(20*D, Math.min(this.ang + 3*D, (55 + this.y/300)*D)); this.b = { x:this.x, y:this.y, vx:this.vx, vy:this.vy, ang:this.ang }; }
  paso(dt){ if (this.fase === 'agua') return; this.t += dt; const h = Math.max(0, this.y), r = rho(h);
    if (this.fase === 'espera' && this.t >= 0) this.fase = 'sube';
    if (this.fase === 'sube'){ this.ang = Escape.sube(this.t)*D; const v = this.v, F = DAT.empuje*(this.t > 48 && this.t < 66 ? .76 : 1)*(1 + .09*(1 - r/1.225)), dr = .5*r*v*v*cdM(this.mach, .28, .55)*DAT.area9, a = (F - dr)/this.m9 - G*Math.sin(this.ang), nv = Math.max(0, v + a*dt); this.g = (F - dr)/this.m9/G; this.vx = nv*Math.cos(this.ang); this.vy = nv*Math.sin(this.ang); this.x += this.vx*dt; this.y += this.vy*dt; this.m9 -= DAT.flujo*dt; if (this.t > 150) this.escapa(); return; }
    if (this.fase === 'espera') return;
    // el cohete, ya sin control
    if (this.b && this.tB === null){ const b = this.b, v = Math.hypot(b.vx, b.vy), k = .5*rho(Math.max(0, b.y))*v*1.1*DAT.area9/2.6e5; b.vx -= b.vx*k*dt; b.vy -= (b.vy*k + G)*dt; b.x += b.vx*dt; b.y += b.vy*dt; const e = this.t - this.tE; if (this.hE < 60){ b.x = b.y = b.vx = b.vy = 0; } if (e > (this.hE < 60 ? 4 : 10)) this.tB = this.t; }
    const e = this.t - this.tE, v = this.v; let ax = 0, ay = -G; const on = this.prop > 0 && e < 7; this.eq = 0; if (on){ const F = DAT.sd*Math.min(1, e/.12); this.eq = F/DAT.sd; this.prop = Math.max(0, this.prop - F/(DAT.isp*G)*dt); const dir = this.hE < 60 ? (e < 1.2 ? 88*D : 70*D) : this.dir; ax += F/this.masa*Math.cos(dir); ay += F/this.masa*Math.sin(dir); }
    let CA = DAT.area*(this.conT ? cdM(this.mach, .66, 1.15) : 1.3); if (this.tDr !== null && this.tPr === null) CA += 2*.75*24*lim((this.t - this.tDr)/2.5, 0, 1); if (this.tPr !== null){ this.abre = .12*lim((this.t - this.tPr)/2, 0, 1) + .88*lim((this.t - this.tPr - 6)/6, 0, 1); CA += 4*.8*860*this.abre; }
    const q = .5*r*v*CA/this.masa; ax -= this.vx*q; ay -= this.vy*q; this.g = Math.hypot(ax, ay + G)/G; if (this.fase !== 'agua') this.pico = Math.max(this.pico, on ? this.g : 0);
    // el arrastre con paracaídas es muy fuerte: paso implícito para que no oscile
    this.vx = (this.vx + (ax + this.vx*q)*dt)/(1 + q*dt); this.vy = (this.vy + (ay + this.vy*q)*dt)/(1 + q*dt); this.x += this.vx*dt; this.y += this.vy*dt; if (e < 1 && this.hE < 1){ this.y = Math.max(0, this.y); this.vy = Math.max(0, this.vy); } if (this.y > this.max){ this.max = this.y; this.tMax = this.t; }
    const baja = this.vy < 0; if (this.conT && !on && (this.hE < 1500 ? this.vy < 25 : baja && this.y < this.max - 60 || this.t - this.tE > 40 && this.vy < 120)){ this.conT = false; this.tTr = this.t; } if (!this.conT && this.tDr === null && baja && (this.max < 6500 ? this.t > this.tTr + 1.5 : this.y < 5500)) this.tDr = this.t; if (this.tDr !== null && this.tPr === null && (this.max < 4200 ? this.t > this.tDr + 5 : this.y < 1850)) this.tPr = this.t;
    this.fase = this.tPr !== null ? 'principal' : this.tDr !== null ? 'freno' : on ? 'escape' : 'vuela'; if (this.y <= 0 && baja){ this.y = 0; this.vAg = -this.vy; this.vx = this.vy = 0; this.fase = 'agua'; this.tAg = this.t; } } }
