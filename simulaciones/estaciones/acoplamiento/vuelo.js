// Física del acercamiento, en metros y segundos, en los ejes de la estación: x = hacia adelante, y = hacia arriba (cenit), z = estribor.
// Dos naves en órbita no se mueven en línea recta una respecto a la otra: se usan las ecuaciones de Hill (Clohessy‑Wiltshire).
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), D2R = Math.PI/180;
export const N_ORB = 2*Math.PI/(92.9*60);   // giro de la órbita: 0,065° por segundo, unos 4° por minuto

export class Vuelo {
  // nave: { cm, punta } en ejes de la nave · puerto: { p, q } en ejes de la estación (q lleva los ejes de la nave acoplada a los de la estación)
  constructor(cfg, puerto, geo){
    this.c = cfg; this.puerto = puerto; this.cm = geo.cm; this.punta = V(0, 0, cfg.punta); this.brazo = this.punta.clone().sub(this.cm);
    this.p = V(0,0,0); this.v = V(0,0,0); this.q = new THREE.Quaternion(); this.w = V(0,0,0);   // w: giro en ejes de la nave, respecto a la estación (rad/s)
    this.F = V(0,0,0); this.T = V(0,0,0); this.colaV = V(0,0,0); this.colaW = V(0,0,0); this.dv = 0; this.t = 0;
    this.orbita = true; this.falla = false; this.palV = V(0,0,0); this.palW = V(0,0,0);
    this.iq = puerto.q.clone().invert(); this.a = V(0,0,0); this.e = {}; this.medir();
  }
  // coloca la nave a «r» metros del puerto, corrida (x, y) y torcida (cabeceo, guiñada, giro en grados)
  situar(r, x = 0, y = 0, cab = 0, gui = 0, giro = 0){
    const rel = new THREE.Quaternion().setFromEuler(new THREE.Euler(cab*D2R, gui*D2R, giro*D2R, 'YXZ')); this.q.copy(this.puerto.q).multiply(rel);
    const tip = V(x, y, r).applyQuaternion(this.puerto.q).add(this.puerto.p); this.p.copy(tip).sub(this.brazo.clone().applyQuaternion(this.q));
    this.v.set(0,0,0); this.w.set(0,0,0); this.colaV.set(0,0,0); this.colaW.set(0,0,0); this.palV.set(0,0,0); this.palW.set(0,0,0); this.medir();
  }
  // toques: cambian la velocidad de una vez (Dragon)
  empuja(x, y, z){ this.colaV.x += x; this.colaV.y += y; this.colaV.z += z; }
  gira(x, y, z){ this.colaW.x += x*D2R; this.colaW.y += y*D2R; this.colaW.z += z*D2R; }
  paso(dt){
    const c = this.c, amax = c.acel, wmax = c.acelGiro*D2R; this.t += dt; this.F.set(0,0,0); this.T.set(0,0,0);
    // empuje en ejes de la nave
    const ab = V(0,0,0);
    for (const k of ['x','y','z']){
      if (this.colaV[k]){ const d = Math.sign(this.colaV[k])*Math.min(Math.abs(this.colaV[k]), amax*dt); this.colaV[k] -= d; if (Math.abs(this.colaV[k]) < 1e-6) this.colaV[k] = 0; ab[k] += d/dt; }
      if (this.palV[k]) ab[k] += this.palV[k]*amax;
      if (this.colaW[k]){ const d = Math.sign(this.colaW[k])*Math.min(Math.abs(this.colaW[k]), wmax*dt); this.colaW[k] -= d; if (Math.abs(this.colaW[k]) < 1e-8) this.colaW[k] = 0; this.w[k] += d; this.T[k] += Math.sign(d); }
    }
    if (c.palancas){ // Soyuz: la palanca pide una velocidad de giro y al soltarla la nave se queda quieta
      for (const k of ['x','y','z']){ const d = this.palW[k]*c.giroMax*D2R - this.w[k], m = Math.min(Math.abs(d), wmax*dt); if (Math.abs(d) > 1e-6){ this.w[k] += Math.sign(d)*m; if (Math.abs(d) > .004*D2R) this.T[k] = Math.sign(d); } }
      if (this.falla && (this.palW.x || this.palW.y)) ab.z -= .006*Math.min(1, Math.hypot(this.palW.x, this.palW.y));   // sin computadora, girar también empuja hacia adelante
    }
    this.F.copy(ab); this.dv += ab.length()*dt; this.a.copy(ab).applyQuaternion(this.q);
    if (this.orbita){ const n = N_ORB; this.a.x += -2*n*this.v.y; this.a.y += 3*n*n*(this.p.y - this.puerto.p.y) + 2*n*this.v.x; this.a.z += -n*n*(this.p.z - this.puerto.p.z); }
    this.v.addScaledVector(this.a, dt); this.p.addScaledVector(this.v, dt);
    const w = this.w.length(); if (w > 1e-9) this.q.multiply(new THREE.Quaternion().setFromAxisAngle(this.w.clone().divideScalar(w), w*dt));
    if (this.falla) this.q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1), N_ORB*dt));   // nadie compensa la vuelta a la Tierra: la estación parece girar
    this.q.normalize(); this.medir();
  }
  // lo que marcan los instrumentos, visto desde el puerto y en ejes de la nave acoplada: x derecha, y arriba, r distancia
  medir(){
    const e = this.e, b = this.brazo.clone().applyQuaternion(this.q), wS = this.w.clone().applyQuaternion(this.q), d = this.p.clone().add(b).sub(this.puerto.p).applyQuaternion(this.iq), vt = this.v.clone().add(wS.cross(b)).applyQuaternion(this.iq);
    e.x = d.x; e.y = d.y; e.r = d.z; e.vx = vt.x; e.vy = vt.y; e.vr = vt.z; e.lat = Math.hypot(d.x, d.y); e.vlat = Math.hypot(vt.x, vt.y);
    const rel = this.iq.clone().multiply(this.q), eu = new THREE.Euler().setFromQuaternion(rel, 'YXZ');
    e.cab = eu.x/D2R; e.gui = eu.y/D2R; e.giro = eu.z/D2R; e.wc = this.w.x/D2R; e.wg = this.w.y/D2R; e.wr = this.w.z/D2R; e.ang = Math.hypot(e.cab, e.gui); e.w = this.w.length()/D2R;
    // dónde tocaría si nadie hace nada
    const tt = e.vr < -.004 ? -e.r/e.vr : 1e9; e.tt = tt; e.ix = tt < 1e8 ? e.x + e.vx*tt : NaN; e.iy = tt < 1e8 ? e.y + e.vy*tt : NaN; return e;
  }
  // ---------- piloto automático: frena y corrige con toques cortos, como la computadora de la nave ----------
  auto(dt, plan){
    const e = this.e, c = this.c, lim = (x, m) => Math.max(-m, Math.min(m, x));
    this.colaV.set(0,0,0); this.colaW.set(0,0,0); this.palV.set(0,0,0); this.palW.set(0,0,0);
    const kl = e.r < 10 ? .14 : e.r < 25 ? .06 : .025, vd = V(lim(-e.x*kl, .12), lim(-e.y*kl, .12), plan).applyQuaternion(this.puerto.q).applyQuaternion(this.q.clone().invert());
    const v = this.v.clone().add(this.w.clone().applyQuaternion(this.q).cross(this.brazo.clone().applyQuaternion(this.q))).applyQuaternion(this.q.clone().invert()), dd = vd.sub(v), g = e.r < 10 ? .0025 : .012;
    this.aut ??= { x:0, y:0, z:0 };
    for (const k of ['x','y','z']){ if (Math.abs(dd[k]) > g*2) this.aut[k] = 1; else if (Math.abs(dd[k]) < g*.3) this.aut[k] = 0; if (this.aut[k]) this.colaV[k] = lim(dd[k], c.acel*dt); }
    const wd = [lim(-e.cab*.18, .8), lim(-e.gui*.18, .8), lim(-e.giro*.18, .8)], w = [e.wc, e.wg, e.wr];
    ['x','y','z'].forEach((k, i) => { const d = wd[i] - w[i]; if (c.palancas) this.palW[k] = lim(wd[i]/c.giroMax, 1); else if (Math.abs(d) > .025) this.colaW[k] = lim(d, c.acelGiro*dt)*D2R; });
  }
}

// ¿Cómo salió el contacto? L: límites. Devuelve la lista de medidas con su límite y si se cumplió.
export function juicio(e, L){
  const v = -e.vr, f = (x, d = 2) => x.toFixed(d).replace('.', ',');
  return [
    { id:'v', t:'Velocidad al tocar', val:f(v*100, 1) + ' cm/s', lim:`${f(L.v0*100, 0)} a ${f(L.v1*100, 0)} cm/s`, ok:v >= L.v0 && v <= L.v1, x:v < L.v0 ? 'lento' : 'rapido' },
    { id:'lat', t:'Fuera del centro', val:f(e.lat*100, 1) + ' cm', lim:`hasta ${f(L.lat*100, 0)} cm`, ok:e.lat <= L.lat },
    { id:'vlat', t:'Deslizamiento de lado', val:f(e.vlat*100, 1) + ' cm/s', lim:`hasta ${f(L.vlat*100, 0)} cm/s`, ok:e.vlat <= L.vlat },
    { id:'ang', t:'Inclinación', val:f(e.ang, 1) + '°', lim:`hasta ${f(L.ang, 0)}°`, ok:e.ang <= L.ang },
    { id:'giro', t:'Giro sobre su eje', val:f(Math.abs(e.giro), 1) + '°', lim:`hasta ${f(L.giro, 0)}°`, ok:Math.abs(e.giro) <= L.giro },
    { id:'w', t:'Velocidad de giro', val:f(e.w, 2) + '°/s', lim:`hasta ${f(L.w, 1)}°/s`, ok:e.w <= L.w },
  ];
}
