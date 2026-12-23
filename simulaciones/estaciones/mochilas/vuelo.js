// Física de una persona con motores de gas frío. Metros y segundos, en los ejes de la nave o estación en órbita: x = hacia adelante, y = hacia arriba (cenit), z = estribor.
// El astronauta mira a −z, su cabeza está en +y y su derecha en +x; el origen es su centro de masa.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D2R = Math.PI/180, EJ = ['x', 'y', 'z'], lim = (x, a, b) => Math.max(a, Math.min(b, x));
export const N_ORB = 2*Math.PI/(92*60);   // las cuatro órbitas tardaban entre 89 y 94 minutos
const CUERPO = [[0, .3, .05, .42], [0, -.3, .1, .42], [0, -.85, -.05, .26]];   // esferas para los golpes: x, y, z, radio

export class Paseo {
  constructor(u){
    this.u = u; this.p = V(); this.v = V(); this.q = new THREE.Quaternion(); this.w = V();   // w: giro en ejes del cuerpo (rad/s)
    this.mv = V(); this.gi = V(); this.mira = { x:0, y:0 }; this.tiro = 0; this.wObj = null; this.fuerte = false; this.frenaGiro = true;
    this.F = V(); this.T = V(); this.gas = 1; this.t = 0; this.orbita = false; this.cable = null; this.tension = 0; this.choques = []; this.golpe = 0; this.wing = [];
  }
  situar(p, q){ this.p.copy(p); this.q.copy(q); for (const k of ['v','w','mv','gi','F','T']) this[k].set(0, 0, 0); this.tiro = 0; this.mira.x = this.mira.y = 0; this.gas = 1; this.t = 0; this.wObj = null; this.golpe = 0; this.fuerte = false; }
  get acel(){ return this.u.acel*(this.fuerte && this.u.forzado ? this.u.forzado.acel : 1); }
  get giro(){ return (this.fuerte && this.u.forzado ? this.u.forzado.giro : this.u.giro)*D2R; }
  gasta(dv){ this.gas = Math.max(0, this.gas - dv/this.u.dv); }
  paso(dt){
    const u = this.u, a = V(), hay = this.gas > 0; this.t += dt; this.F.set(0, 0, 0); this.T.set(0, 0, 0);
    if (u.pistola){ // la fuerza sale por la mano: si la pistola no apunta por el centro del cuerpo, además de moverte te hace girar
      if (this.tiro && hay){ const m = u.desvio*D2R, d = V(Math.sin(this.mira.x*m), Math.sin(this.mira.y*m), -1).normalize(), f = d.multiplyScalar(this.tiro); a.copy(f).multiplyScalar(this.acel); this.F.copy(f);
        const t = V(0, 0, -u.brazo).cross(f).multiplyScalar(u.empuje/u.inercia); this.w.addScaledVector(t, dt); this.T.copy(t); this.gas = Math.max(0, this.gas - dt/u.segundos); } }
    else {
      for (const k of EJ) if (this.mv[k] && hay){ a[k] = this.mv[k]*this.acel; this.F[k] = this.mv[k]; this.gasta(Math.abs(a[k])*dt); }
      const al = this.giro, wm = (this.fuerte && u.forzado ? u.forzado.giroMax : u.giroMax)*D2R;
      for (const k of EJ){ let d = 0; if (this.wObj) d = lim(this.wObj[k] - this.w[k], -al*dt, al*dt); else if (this.gi[k]) d = lim(this.gi[k]*wm - this.w[k], -al*dt, al*dt); else if (this.frenaGiro) d = lim(-this.w[k], -al*dt, al*dt);
        if (hay && d){ this.w[k] += d; if (Math.abs(d) > al*dt*.3) this.T[k] = Math.sign(d); this.gasta(Math.abs(d)*u.gastoGiro); } }
    }
    a.applyQuaternion(this.q);
    if (this.orbita){ const n = N_ORB, v = this.v, p = this.p; a.x += -2*n*v.y; a.y += 3*n*n*p.y + 2*n*v.x; a.z += -n*n*p.z; this.q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), n*dt)); }
    if (this.cable) this.tira(a, dt);
    this.v.addScaledVector(a, dt); this.p.addScaledVector(this.v, dt);
    const w = this.w.length(); if (w > 1e-9) this.q.multiply(new THREE.Quaternion().setFromAxisAngle(this.w.clone().divideScalar(w), w*dt)); this.q.normalize(); this.toca();
  }
  // línea de vida: el torno la recoge con un tirón suave y constante; al acabarse, frena de golpe y te voltea si el enganche no está en el centro
  tira(a, dt){
    const c = this.cable, r = c.gancho.clone().applyQuaternion(this.q), h = this.p.clone().add(r).sub(c.p), L = h.length(); this.largo = L; if (L < .05) return; h.divideScalar(L);
    const vh = this.v.clone().add(this.w.clone().applyQuaternion(this.q).cross(r)), vr = vh.dot(h); let T = L > c.min ? c.suave : 0; if (L > c.max) T += Math.max(0, c.k*(L - c.max) + c.c*vr); this.tension = T; if (!T) return;
    const f = h.multiplyScalar(-T); a.addScaledVector(f, 1/this.u.masa); const t = r.cross(f).applyQuaternion(this.q.clone().invert()); this.w.addScaledVector(t, dt/this.u.inercia); if (L > c.max) this.w.multiplyScalar(1 - .5*dt);
  }
  // golpes contra la nave: cápsulas [a, b, radio]
  toca(){
    for (const [x, y, z, r] of CUERPO){ const o = V(x, y, z).applyQuaternion(this.q), s = o.clone().add(this.p);
      for (const [A, B, R] of this.choques){ const ab = B.clone().sub(A), t = lim(s.clone().sub(A).dot(ab)/Math.max(1e-6, ab.lengthSq()), 0, 1), n = s.clone().sub(A.clone().addScaledVector(ab, t)), d = n.length(); if (d >= R + r || d < 1e-6) continue;
        n.divideScalar(d); this.p.addScaledVector(n, R + r - d); const vn = this.v.dot(n); if (vn < 0){ this.v.addScaledVector(n, -1.25*vn); this.v.multiplyScalar(.96); if (-vn > .06) this.w.add(o.cross(n).multiplyScalar(-vn*.5).applyQuaternion(this.q.clone().invert())); this.golpe = Math.max(this.golpe, -vn); } } }
  }
  adelante(){ return V(0, 0, -1).applyQuaternion(this.q); }
  // lo que falta para mirar hacia un punto (o para quedar en una postura exacta), en ejes del cuerpo y en radianes
  falta(m){
    if (m.q){ const e = this.q.clone().invert().multiply(m.q); if (e.w < 0) e.set(-e.x, -e.y, -e.z, -e.w); const s = Math.hypot(e.x, e.y, e.z), an = 2*Math.atan2(s, e.w); return s < 1e-7 ? V() : V(e.x, e.y, e.z).multiplyScalar(an/s); }
    const d = m.p.clone().sub(this.p).normalize().applyQuaternion(this.q.clone().invert()), an = Math.acos(lim(-d.z, -1, 1)), ax = V(0, 0, -1).cross(d); if (ax.length() < 1e-4) return an > 1 ? V(0, an, 0) : V(); return ax.normalize().multiplyScalar(an);
  }
}

// cuerda que flota sin peso: cadena de puntos con largo fijo entre ellos (integración de Verlet)
export class Cuerda {
  constructor(n, largo){ this.n = n; this.L = largo; this.p = Array.from({ length:n }, () => V()); this.o = Array.from({ length:n }, () => V()); }
  tiende(a, b, giro = 1.2){ const d = b.clone().sub(a), falta = Math.max(0, this.L - d.length()), l = V(d.z + .3, .2, -d.x + .1).normalize(), m = d.clone().cross(l).normalize(); this.p.forEach((p, i) => { const k = i/(this.n - 1), s = Math.sin(k*Math.PI)*falta*.16; p.copy(a).addScaledVector(d, k).addScaledVector(l, Math.cos(k*9*giro)*s).addScaledVector(m, Math.sin(k*9*giro)*s); this.o[i].copy(p); }); for (let i = 0; i < 40; i++) this.ajusta(a, b); this.p.forEach((p, i) => this.o[i].copy(p)); }
  ajusta(a, b){ const s = this.L/(this.n - 1), d = V(); this.p[0].copy(a); this.p[this.n - 1].copy(b); for (let i = 1; i < this.n; i++){ const p = this.p[i - 1], q = this.p[i]; d.subVectors(q, p); const l = d.length() || 1e-6; if (l <= s*.98 && l >= s*.6) continue; const f = (l - (l > s ? s : s*.6))/l*.5; p.addScaledVector(d, f); q.addScaledVector(d, -f); } this.p[0].copy(a); this.p[this.n - 1].copy(b); }
  // la misma cuerda con el triple de puntos, para que no se vean las esquinas
  suave(){ const n = this.n, P = (i) => this.p[Math.max(0, Math.min(n - 1, i))]; this.s ??= Array.from({ length:n*3 - 2 }, () => V()); for (let k = 0; k < this.s.length; k++){ const i = Math.floor(k/3), t = k/3 - i, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), t2 = t*t, t3 = t2*t; for (const e of EJ) this.s[k][e] = .5*(2*b[e] + (c[e] - a[e])*t + (2*a[e] - 5*b[e] + 4*c[e] - d[e])*t2 + (3*b[e] - a[e] - 3*c[e] + d[e])*t3); } return this.s; }
  paso(a, b){ for (let i = 1; i < this.n - 1; i++){ const p = this.p[i], o = this.o[i], x = p.x, y = p.y, z = p.z; p.x += (p.x - o.x)*.985; p.y += (p.y - o.y)*.985; p.z += (p.z - o.z)*.985; o.set(x, y, z); } for (let k = 0; k < 8; k++) this.ajusta(a, b); }
}
// tubo que sigue a la cuerda; nunca se dibuja más fino que un punto de la pantalla
export class Tubo {
  constructor(n, r, mat){ this.n = n; this.r = r; const R = this.R = 6, g = new THREE.BufferGeometry(), ix = []; this.a = new Float32Array(n*R*3); this.b = new Float32Array(n*R*3); g.setAttribute('position', new THREE.BufferAttribute(this.a, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.b, 3).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < n - 1; i++) for (let j = 0; j < R; j++){ const a = i*R + j, b = i*R + (j + 1) % R; ix.push(a, a + R, b, b, a + R, b + R); } g.setIndex(ix); this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; this.m.castShadow = true; }
  sigue(pts, ojo, px){ const t = V(), u = V(0, 1, .13).normalize(), w = V(), n = V(); for (let i = 0; i < this.n; i++){ const p = pts[i]; t.subVectors(pts[Math.min(this.n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); if (Math.abs(t.dot(u)) > .98) u.set(1, .1, 0).normalize(); w.crossVectors(t, u).normalize(); u.crossVectors(w, t).normalize(); const r = Math.max(this.r, p.distanceTo(ojo)*px*.75); for (let j = 0; j < this.R; j++){ const a = j/this.R*Math.PI*2, c = Math.cos(a), s = Math.sin(a), k = (i*this.R + j)*3; n.set(u.x*c + w.x*s, u.y*c + w.y*s, u.z*c + w.z*s); this.a[k] = p.x + n.x*r; this.a[k+1] = p.y + n.y*r; this.a[k+2] = p.z + n.z*r; this.b[k] = n.x; this.b[k+1] = n.y; this.b[k+2] = n.z; } } this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.normal.needsUpdate = true; }
}
