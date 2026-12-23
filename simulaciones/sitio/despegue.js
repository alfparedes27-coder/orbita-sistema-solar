// Simulación de despegue sobre el mapa real, compartida por los cosmódromos (Vostochny, Jiuquan…).
// Cada página arma su cohete por piezas dentro del grupo de su plataforma y describe el vuelo:
//   perfil [[t s, distancia km, altura km], …] (aproximado), rumbo (grados desde el norte), piezas que se sueltan,
//   llamas y eventos. Este módulo pone el panel, mueve el cohete, suelta las piezas, dibuja humo y estela y sigue con la cámara.
// Ejes del grupo de la plataforma: x = este, y = arriba, z = sur (los del motor de sitio).

const CSS = `
#lsim{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--bot) + 28px);width:min(600px,calc(100% - 24px));padding:14px 16px 12px;z-index:5}
#lsim .kind{font:600 10.5px/1 var(--f-display);letter-spacing:.14em;text-transform:uppercase;color:var(--sol)}
#lsim h2{margin:6px 36px 10px 0;font:600 19px/1.15 var(--f-display)}
#lsim .x{position:absolute;right:10px;top:10px;width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:none;color:var(--dim);font-size:17px;line-height:1;cursor:pointer}
#lsim .lsseg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
#lsim .lsseg button{flex:1;min-width:140px;padding:8px 10px;border-radius:9px;border:1px solid var(--line-strong);background:rgba(255,255,255,.03);color:var(--ink);font:600 12.5px var(--f-display);cursor:pointer}
#lsim .lsseg button[aria-pressed=true]{border-color:var(--sol);background:rgba(255,190,90,.12)}
#lsim .lsread{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 8px}
#lsim .lsread span{display:block;font:500 10px/1.2 var(--f-display);letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}
#lsim .lsread b{display:block;font:500 15px/1.3 var(--f-data, 'IBM Plex Mono', monospace);color:var(--ink);white-space:nowrap}
#lsim .lstrack{height:4px;border-radius:2px;background:rgba(255,255,255,.08);overflow:hidden;margin:0 0 8px}
#lsim .lstrack i{display:block;height:100%;width:0;background:var(--sol)}
#lsim .lsev{margin:0 0 10px;min-height:2.9em;color:#d6dcea;font-size:13.5px;line-height:1.45}
#lsim .lsrow{display:flex;flex-wrap:wrap;gap:6px}
#lsim .lsrow button{padding:8px 12px;border-radius:99px;border:1px solid var(--line-strong);background:rgba(255,255,255,.04);color:var(--ink);font:600 12px var(--f-display);cursor:pointer}
#lsim .lsrow button.main{border-color:var(--sol);background:rgba(255,190,90,.16)}
#lsim .lsrow button[aria-pressed=true]{border-color:var(--sol)}
#lsim .lsnote{margin:10px 0 0;color:var(--dim);font-size:11.5px;line-height:1.45}
.lsim-on #info,.lsim-on #tour{display:none!important}
.lslb{position:absolute;left:0;top:0;z-index:2;pointer-events:none;padding:3px 8px;border-radius:6px;background:rgba(8,10,16,.72);border:1px solid rgba(255,200,120,.5);color:#ffe2b8;font:600 11px/1.2 var(--f-display);letter-spacing:.06em;white-space:nowrap}
#lsim .lsnote summary{cursor:pointer;color:var(--ink);font-weight:600}#lsim .lsnote a{color:#7fd8ff}
.lsim-on #places{display:none}
@media (min-width:901px){#lsim{left:12px;transform:none;width:min(430px,42vw)}#lsim .lsread{grid-template-columns:repeat(2,1fr)}}
@media (max-width:900px){#lsim .lsread{grid-template-columns:repeat(2,1fr)}#lsim{bottom:calc(var(--bot) + 8px);max-height:58vh;overflow:auto}#lsim .lsseg button{min-width:110px}#lsim h2,.lsim-on #tod,.lsim-on #walk-btn,.lsim-on #tour-btn,.lsim-on #places-btn,.lsim-on #foot{display:none}#lsim .kind{margin:0 40px 10px 0}#lsim .lsev{margin-bottom:8px}#lsim .lsrow button{padding:7px 10px}}
@media (max-width:900px) and (orientation:landscape){#lsim{left:8px;transform:none;width:min(370px,48vw);max-height:calc(100% - 66px)}#lsim .lsread{gap:2px 8px}#lsim .lsread span,#lsim .lsread b{display:inline;margin-right:6px}#lsim .lsread b{font-size:13px}}
`;

// interpolación cúbica monótona (no se pasa de los puntos dados)
export function pchip(keys) {
  const n = keys.length, T = keys.map(k => k[0]);
  const make = j => {
    const y = keys.map(k => k[j]), h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h[i] = T[i + 1] - T[i]; d[i] = (y[i + 1] - y[i]) / h[i]; }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
    return t => {
      if (t <= T[0]) return y[0]; if (t >= T[n - 1]) return y[n - 1] + m[n - 1] * (t - T[n - 1]);
      let i = 0; while (t > T[i + 1]) i++;
      const s = (t - T[i]) / h[i], s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * h[i] * m[i + 1];
    };
  };
  const fx = make(1), fh = make(2);
  return t => [fx(t), fh(t)];
}

// recursos gráficos comunes (se crean una vez por página)
export function recursos(THREE, canvasTex) {
  const flameTex = canvasTex(8, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,90,20,0)'); gr.addColorStop(0.45, 'rgba(255,140,40,.55)'); gr.addColorStop(0.85, 'rgba(255,220,160,.95)'); gr.addColorStop(1, 'rgba(255,255,240,1)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const soft = canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  // llama: cono que brilla, con un núcleo más claro; userData.L = largo a pleno empuje
  const flame = (r, L, tint = 0xffffff) => {
    const geo = new THREE.ConeGeometry(r, 1, 28, 1, true); geo.rotateX(Math.PI); geo.translate(0, -0.5, 0);
    const mat = new THREE.MeshBasicMaterial({ map: flameTex, color: tint, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const m = new THREE.Mesh(geo, mat); const core = new THREE.Mesh(geo, mat); core.scale.set(0.45, 0.6, 0.45); m.add(core);
    m.userData.L = L; m.visible = false; m.renderOrder = 5; m.frustumCulled = false; return m;
  };
  return { flameTex, soft, flame };
}

const sm = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const fmtT = t => { const s = Math.abs(Math.round(t)), m = Math.floor(s / 60), r = s % 60; return `T${t < 0 ? '−' : '+'}${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`; };
const nf = (x, d = 0) => x.toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d });

/**
 * crearDespegue({ THREE, CFG, sitio, escenas })
 *   fuentes (opcional, por escena): [[título, enlace], …] que se listan bajo «¿Qué es exacto?».
 *   sitio: texto corto para el panel (p. ej. 'Vostochny').
 *   escenas: { id: { boton, titulo, nota, t0, t1, perfil, rumbo, eventos, vista:{az,el} } }  (vista: cámara al abrir)
 *   tam (opcional): tamaño para la cámara; 0,4 la acerca a un cohete pequeño. cerca (opcional): [[t0, t1], …] ratos con la cámara cerca.
 *   Cada escena se completa desde CFG.models con escena.montar = { pad (Group de la plataforma), pila (Group del cohete,
 *   hijo de pad, con su base en y = base), base, piezas:[{obj, t, empuje:[x,y,z] m/s, giro}], llamas:[{obj, on:(t)=>0..1}],
 *   alPaso(t) (opcional: brazos, torres), rec (lo que devuelve recursos()), humoDir [x, z] (hacia donde sale el foso) }
 *   llamando a registrarMontaje(id, montaje).
 *   foco(t) (opcional; con dist, la cámara va pegada a esa distancia en metros): { obj, h, d, v, etiqueta, dist } de lo que hay que seguir en ese momento, si no es la pila (p. ej. un propulsor que vuelve).
 */
export function crearDespegue({ THREE, CFG, sitio, escenas }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const $ = id => document.getElementById(id);
  // botón en la barra de arriba
  const btn = document.createElement('button'); btn.className = 'hudbtn'; btn.id = 'lsim-btn'; btn.type = 'button'; btn.title = 'Ver un despegue sobre el mapa real';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2.5 2 4 5.5 4 10v5H8v-5c0-4.5 1.5-8 4-10z"/><path d="M10 21c.5-1.2 1.2-2 2-2s1.5.8 2 2"/></svg><span class="t">Despegue</span>';
  const tb = document.querySelector('#tour-btn'); tb.parentNode.insertBefore(btn, tb);
  // panel
  const ids = Object.keys(escenas);
  const sec = document.createElement('section'); sec.id = 'lsim'; sec.className = 'panel'; sec.setAttribute('aria-live', 'polite'); sec.hidden = true;
  sec.innerHTML = `<button class="x" id="ls-close" type="button" aria-label="Cerrar la simulación">×</button>
    <div class="kind">Despegue sobre el mapa real · ${sitio}</div><h2 id="ls-title"></h2>
    <div class="lsseg">${ids.map(k => `<button type="button" data-sc="${k}" aria-pressed="false"></button>`).join('')}</div>
    <div class="lsread"><div><span>Tiempo</span><b id="ls-t">T−00:10</b></div><div><span>Altura</span><b id="ls-alt">0 m</b></div><div><span>Velocidad</span><b id="ls-v">0 km/h</b></div><div><span>Distancia</span><b id="ls-d">0 m</b></div></div>
    <div class="lstrack"><i id="ls-bar"></i></div><p class="lsev" id="ls-ev"></p>
    <div class="lsrow"><button type="button" class="main" id="ls-play">▶ Lanzar</button><button type="button" id="ls-reset">Reiniciar</button><button type="button" id="ls-speed">Velocidad ×1</button><button type="button" id="ls-follow" aria-pressed="true">Seguir al cohete</button></div>
    <details class="lsnote"><summary>¿Qué es exacto?</summary><span id="ls-note"></span></details>`;
  document.querySelector('#app').appendChild(sec);
  sec.querySelectorAll('[data-sc]').forEach(b => { b.textContent = escenas[b.dataset.sc].boton; });
  const lb = document.createElement('div'); lb.className = 'lslb'; lb.hidden = true; document.querySelector('#app').appendChild(lb);

  const SIM = { open: false, play: false, sc: ids[0], t: 0, speed: 1, zoomK: 1, lastDist: 0, follow: true };
  const M = {};      // montajes por escena
  for (const k of ids) { const e = escenas[k]; e.ruta = pchip(e.perfil); }
  let R = null, API = null;
  const _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _ax = new THREE.Vector3();

  function registrarMontaje(id, m) {
    const e = escenas[id]; if (!e) return;
    R = R || m.rec;
    m.dir = new THREE.Vector3(Math.sin(e.rumbo * Math.PI / 180), 0, -Math.cos(e.rumbo * Math.PI / 180));
    m.pila0 = { p: m.pila.position.clone(), q: m.pila.quaternion.clone() };
    for (const pz of m.piezas) { pz.padre = pz.obj.parent; pz.p0 = pz.obj.position.clone(); pz.q0 = pz.obj.quaternion.clone(); pz.suelta = false; }
    // humo, estela y brillo
    const n = 320, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(-500), 3));
    m.humo = new THREE.Points(sg, new THREE.PointsMaterial({ size: 26, map: R.soft, color: 0xd9d6d0, transparent: true, opacity: 0, depthWrite: false }));
    m.humo.frustumCulled = false; m.pad.add(m.humo); m.humoV = [];
    for (let i = 0; i < n; i++) m.humoV.push({ t0: Math.random() * 12 - 0.5, ang: Math.random() * Math.PI * 2, sp: 0.5 + Math.random(), up: 0.3 + Math.random() });
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 4000), 3)); tg.setDrawRange(0, 0);
    m.estela = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.85, depthWrite: false })); m.estela.frustumCulled = false; m.estela.userData.n = 0; m.pad.add(m.estela);
    m.brillo = new THREE.Sprite(new THREE.SpriteMaterial({ map: R.soft, color: 0xffc070, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false, toneMapped: false }));
    m.brillo.scale.set(0.035, 0.035, 1); m.brillo.position.y = -4; m.brillo.visible = false; m.pila.add(m.brillo);
    M[id] = m; aplicar(id, escenas[id].t0, true);
  }

  // posición del cohete: perfil (distancia, altura) a lo largo del rumbo; actitud: hacia donde va
  function estado(id, t) {
    const e = escenas[id], [d, h] = e.ruta(Math.max(0, t)), [d2, h2] = e.ruta(Math.max(0, t) + 0.5);
    const vx = (d2 - d) / 0.5, vh = (h2 - h) / 0.5;
    const th = t < 6 ? 0 : Math.atan2(vx, Math.max(vh, 1e-4)) * sm((t - 6) / 10) + 0;
    return { d, h, th, v: t <= 0 ? 0 : Math.hypot(vx, vh) * 3600 };
  }
  function aplicar(id, t, reset) {
    const e = escenas[id], m = M[id]; if (!m) return null;
    const s = estado(id, t);
    m.pila.position.copy(m.pila0.p).addScaledVector(m.dir, s.d * 1000); m.pila.position.y = m.pila0.p.y + s.h * 1000;
    _ax.set(m.dir.z, 0, -m.dir.x);   // eje horizontal perpendicular al rumbo: inclina la punta hacia el rumbo
    _q.setFromAxisAngle(_ax, -s.th); m.pila.quaternion.copy(m.pila0.q).premultiply(_q);
    // piezas que se sueltan
    for (const pz of m.piezas) {
      if (reset || t < pz.t) {
        if (pz.suelta) { pz.padre.add(pz.obj); pz.obj.position.copy(pz.p0); pz.obj.quaternion.copy(pz.q0); pz.suelta = false; pz.obj.visible = true; }
        continue;
      }
      if (!pz.suelta) {
        m.pad.attach(pz.obj); pz.suelta = true; pz.ts = t; pz.x0 = pz.obj.position.clone(); pz.q1 = pz.obj.quaternion.clone();
        const a = estado(id, pz.t), b = estado(id, pz.t + 0.5);
        pz.v0 = m.dir.clone().multiplyScalar((b.d - a.d) * 2000); pz.v0.y = (b.h - a.h) * 2000;
        const push = new THREE.Vector3(...(pz.empuje || [0, 0, 0])).applyQuaternion(m.pila.quaternion); pz.v0.add(push);
        pz.tau = 25 + a.h * 8;   // cuanto más alto, menos aire que la frene
        pz.w = new THREE.Vector3((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).normalize().multiplyScalar(pz.giro ?? 0.6);
      }
      const dt = t - pz.ts, T = pz.tau, drag = Math.exp(-dt / T);
      pz.obj.position.set(pz.x0.x + pz.v0.x * T * (1 - drag), pz.x0.y + pz.v0.y * T * (1 - drag) - 4.9 * dt * dt * 0.6, pz.x0.z + pz.v0.z * T * (1 - drag));
      _q.setFromAxisAngle(_w.copy(pz.w).normalize(), pz.w.length() * dt); pz.obj.quaternion.copy(pz.q1).premultiply(_q);
      pz.obj.visible = dt < (pz.vida || 45);
    }
    // llamas
    for (const f of m.llamas) { const k = f.on(t); f.obj.visible = k > 0.01; if (f.obj.visible) f.obj.scale.set(0.6 + 0.4 * k, f.obj.userData.L * Math.sqrt(k) * (0.9 + Math.random() * 0.2), 0.6 + 0.4 * k); }
    if (m.alPaso) m.alPaso(t);
    return s;
  }
  function humoPaso(m, t) {
    const a = m.humo.geometry.attributes.position.array, on = t > -1.5 && t < 70;
    m.humo.material.opacity = on ? 0.55 * sm((t + 1.5) / 3) * (1 - sm((t - 35) / 35)) : 0;
    if (!on) return;
    const sx = m.humoDir ? m.humoDir[0] : 0, sz = m.humoDir ? m.humoDir[1] : 1;
    for (let i = 0; i < m.humoV.length; i++) {
      const v = m.humoV[i], age = t - v.t0;
      if (age < 0) { a[i * 3 + 1] = -500; continue; }
      const r = 6 + v.sp * Math.sqrt(age) * 16;
      // la mitad del humo sale por el foso de llamas; el resto se abre en círculo
      const foso = i % 2 === 0, d = foso ? 20 + v.sp * Math.sqrt(age) * 40 : r;
      a[i * 3] = m.pila0.p.x + (foso ? sx * d + Math.cos(v.ang) * r * 0.3 : Math.cos(v.ang) * r);
      a[i * 3 + 2] = m.pila0.p.z + (foso ? sz * d + Math.sin(v.ang) * r * 0.3 : Math.sin(v.ang) * r * 0.8);
      a[i * 3 + 1] = m.pila0.p.y + 2 + v.up * Math.sqrt(age) * 8;
    }
    m.humo.geometry.attributes.position.needsUpdate = true;
  }
  function estelaPaso(m, s, ob = m.pila) {
    if (SIM.t < 1 || s.h < 0.05) return;
    const l = m.estela, n = l.userData.n, a = l.geometry.attributes.position.array; if (n >= 4000) return;
    ob.getWorldPosition(_w); m.pad.worldToLocal(_w);
    if (n > 0 && Math.hypot(a[n * 3 - 3] - _w.x, a[n * 3 - 2] - _w.y, a[n * 3 - 1] - _w.z) < 30 + s.d) return;   // lejos, puntos más separados: la estela alcanza para vuelos largos
    a[n * 3] = _w.x; a[n * 3 + 1] = _w.y; a[n * 3 + 2] = _w.z; l.userData.n = n + 1; l.geometry.setDrawRange(0, n + 1); l.geometry.attributes.position.needsUpdate = true;
  }
  function limpiar(m) { m.estela.userData.n = 0; m.estela.geometry.setDrawRange(0, 0); m.humo.material.opacity = 0; m.brillo.visible = false; const a = m.humo.geometry.attributes.position.array; for (let i = 1; i < a.length; i += 3) a[i] = -500; m.humo.geometry.attributes.position.needsUpdate = true; }

  function ui(s) {
    const e = escenas[SIM.sc];
    $('ls-title').textContent = e.titulo; if (SIM._nota !== SIM.sc) { SIM._nota = SIM.sc; $('ls-note').textContent = e.nota; if (e.fuentes) $('ls-note').insertAdjacentHTML('beforeend', ' Fuentes: ' + e.fuentes.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(' · ') + '.'); }
    sec.querySelectorAll('[data-sc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sc === SIM.sc)));
    $('ls-play').textContent = SIM.play ? '❚❚ Pausa' : (SIM.t > e.t0 + 0.1 && SIM.t < e.t1 ? '▶ Seguir' : '▶ Lanzar');
    $('ls-speed').textContent = 'Velocidad ×' + SIM.speed;
    $('ls-follow').setAttribute('aria-pressed', String(SIM.follow));
    if (!s) return;
    $('ls-t').textContent = fmtT(SIM.t);
    const alt = s.h * 1000; $('ls-alt').textContent = alt >= 1000 ? nf(alt / 1000, 1) + ' km' : nf(alt) + ' m';
    $('ls-v').textContent = nf(s.v) + ' km/h';
    $('ls-d').textContent = s.d >= 1 ? nf(s.d, 1) + ' km' : nf(s.d * 1000) + ' m';
    let ev = e.eventos[0][1]; for (const [te, tx] of e.eventos) if (SIM.t >= te) ev = tx;
    $('ls-ev').textContent = ev;
    $('ls-bar').style.width = (100 * (SIM.t - e.t0) / (e.t1 - e.t0)).toFixed(1) + '%';
  }
  function abrir(id) {
    if (!M[id]) return;
    for (const k in M) if (k !== id) { aplicar(k, escenas[k].t0, true); limpiar(M[k]); }
    SIM.open = true; SIM._ob = null; SIM.sc = id; SIM.play = false; SIM.zoomK = 1; SIM.lastDist = 0; SIM.follow = true; SIM.t = escenas[id].t0;
    sec.hidden = false; document.body.classList.add('lsim-on');
    if (API) API.exitWalk();
    limpiar(M[id]); ui(aplicar(id, SIM.t, true));
    if (API) { API.CAM.fly = null; const v = escenas[id].vista || {}; API.CAM.el = v.el ?? 0.2; API.CAM.az = v.az ?? 3.4; }
    try { history.replaceState(null, '', '#despegue-' + id); } catch (e) {}
  }
  function cerrar() {
    SIM.open = false; SIM.play = false; sec.hidden = true; lb.hidden = true; document.body.classList.remove('lsim-on');
    for (const k in M) { aplicar(k, escenas[k].t0, true); limpiar(M[k]); }
    try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    const e = escenas[SIM.sc]; if (API && e.vuelta) API.flyTo(e.vuelta.lat, e.vuelta.lon, 0, e.vuelta.view);
  }
  btn.addEventListener('click', () => SIM.open ? cerrar() : abrir(SIM.sc));
  $('ls-close').addEventListener('click', cerrar);
  sec.querySelectorAll('[data-sc]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.sc)));
  $('ls-play').addEventListener('click', () => { const e = escenas[SIM.sc]; if (SIM.t >= e.t1) { SIM.t = e.t0; limpiar(M[SIM.sc]); aplicar(SIM.sc, SIM.t, true); } SIM.play = !SIM.play; ui(); });
  $('ls-reset').addEventListener('click', () => { SIM.play = false; SIM.t = escenas[SIM.sc].t0; limpiar(M[SIM.sc]); ui(aplicar(SIM.sc, SIM.t, true)); });
  $('ls-speed').addEventListener('click', () => { SIM.speed = SIM.speed === 1 ? 5 : SIM.speed === 5 ? 20 : 1; ui(); });
  $('ls-follow').addEventListener('click', () => { SIM.follow = !SIM.follow; SIM._ob = null; SIM.lastDist = 0; ui(); });
  const desdeHash = () => { const h = location.hash.slice(1); if (h.startsWith('despegue')) { const id = h.split('-')[1] || ids[0]; if (M[id]) abrir(id); } };
  addEventListener('hashchange', desdeHash);

  const prevFrame = CFG.onFrame, prevBusy = CFG.busy;
  CFG.busy = () => SIM.open || (prevBusy ? prevBusy() : false);
  CFG.onFrame = (dt, now, api) => {
    if (prevFrame) prevFrame(dt, now, api);
    if (!API) { API = api; setTimeout(desdeHash, 1500); }
    if (!SIM.open || !M[SIM.sc]) { if (SIM.corrida) { api.cam.clearViewOffset(); SIM.corrida = false; } return; }
    { // el cohete queda centrado en la parte de la pantalla que el panel deja libre
      const W = innerWidth, H = innerHeight, c = sec.getBoundingClientRect(), a = document.getElementById('hud').getBoundingClientRect(), z = W > H ? [Math.min(a.bottom, H * 0.3), H - 10, c.right, W] : [a.bottom, Math.max(a.bottom + 120, c.top), 0, W];
      api.cam.setViewOffset(W, H, Math.round(W / 2 - (z[2] + z[3]) / 2), Math.round(H / 2 - (z[0] + z[1]) / 2), W, H); SIM.corrida = true; }
    const e = escenas[SIM.sc], m = M[SIM.sc];
    if (SIM.play) { SIM.t += dt * SIM.speed; if (SIM.t >= e.t1) { SIM.t = e.t1; SIM.play = false; } }
    const s0 = aplicar(SIM.sc, SIM.t), F = m.foco && m.foco(SIM.t), s = F || s0, ob = F ? F.obj : m.pila; humoPaso(m, SIM.t); estelaPaso(m, s, ob);
    const lejos = s.h > 1.5 || s.d > 1.5; m.brillo.visible = lejos && api.CAM.dist > 1500;
    // etiqueta sobre el cohete
    ob.getWorldPosition(_w); _w.project(api.cam);
    const ok = lejos && _w.z < 1 && Math.abs(_w.x) < 1.05 && Math.abs(_w.y) < 1.05;
    lb.hidden = !ok; if (ok) { lb.textContent = (F && F.etiqueta) || e.etiqueta || 'Cohete'; lb.style.transform = `translate(${((_w.x + 1) / 2 * innerWidth + 12).toFixed(0)}px,${((1 - _w.y) / 2 * innerHeight - 26).toFixed(0)}px)`; }
    // cámara: sigue al cohete y se aleja con la altura; respeta el acercamiento de la persona
    if (SIM.follow) {
      ob.getWorldPosition(_w); _w.y += 25 * (e.tam || 1);
      const C = api.CAM; C.fly = null;
      // avanza con el cohete: a varios km/s, solo perseguirlo lo dejaba fuera de la pantalla
      if (SIM.play && SIM._ob === ob && SIM._lw) C.tgt.add(_w).sub(SIM._lw); SIM._ob = ob; (SIM._lw || (SIM._lw = new THREE.Vector3())).copy(_w);
      if (F && F.dist) C.tgt.copy(_w); else C.tgt.lerp(_w, 1 - Math.exp(-dt * (SIM.play ? 12 : 5)));
      if (SIM.lastDist && Math.abs(C.dist - SIM.lastDist) > 0.5) SIM.zoomK *= C.dist / SIM.lastDist;
      // cerca de cada separación la cámara se acerca para que se vea cómo se sueltan las piezas
      let cerca = 0; for (const pz of m.piezas || []) { const u = SIM.t - pz.t; if (u > -6 && u < 14) cerca = Math.max(cerca, u < -3 ? (u + 6) / 3 : u > 9 ? (14 - u) / 5 : 1); }
      for (const [a, b] of e.cerca || []) if (SIM.t > a && SIM.t < b) cerca = 1;
      if (F && F.dist) cerca = 0;
      const tam = e.tam || 1, lejosD = F && F.dist ? F.dist : Math.min(160000, Math.max(220 * tam, 240 * tam + s.h * 550 + s.d * 160));
      const want = lejosD * Math.pow(260 * tam / lejosD, cerca) * SIM.zoomK;
      C.dist += (want - C.dist) * (1 - Math.exp(-dt * (SIM.play ? 3 : 5))); SIM.lastDist = C.dist;
    }
    if (!SIM._ui || now - SIM._ui > 120) { ui(s); SIM._ui = now; }
  };
  return { registrarMontaje, abrir, cerrar, SIM, M };
}
