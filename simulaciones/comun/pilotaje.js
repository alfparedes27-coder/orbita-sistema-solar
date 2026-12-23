// Piezas comunes de los minijuegos de pilotar: tarjeta de instrucciones, mandos, medidores, cámaras, sonido, resultado y ajuste de nitidez.
import * as THREE from 'three';
export const $ = (id) => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), D2R = Math.PI/180, mezcla = (a, b, k) => a + (b - a)*k;
export const suave = (a, b, x) => { const t = lim((x - a)/(b - a), 0, 1); return t*t*(3 - 2*t); };
export const num = (x, d = 1) => (Math.abs(x) < .5*10**-d ? 0 : x).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, d ? '' : ' ');
export const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export function azar(s){ return () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, (s ^ s >>> 7) >>> 0)/4294967296); }
export function lienzo(w, h, f, srgb = true){ const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export class Tablero {
  // o: { teclas:{KeyW:'x+'}, toma():bool, cambia(puls), toque(orden), menu(), camaras:[ids] }
  constructor(o){
    this.o = o; this.puls = new Set(); this.key = ''; this.sg = ''; this.mk = ''; this.son = true; this.minimo = false; this.camara = o.camaras[0]; this.lay = { key:'' }; this.pr = Math.min(devicePixelRatio, 2); this.lento = 0;
    document.querySelectorAll('.cams button').forEach(b => b.onclick = () => this.cam(b.dataset.c, true)); this.cam(this.camara);
    $('bMenu').onclick = () => o.menu(); $('bSon').onclick = () => { this.son = !this.son; $('bSon').textContent = this.son ? '🔊' : '🔇'; $('bSon').setAttribute('aria-pressed', this.son); if (this.son) this.suena(); else this.calla(); };
    addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || $('ctl').hidden) return; const t = o.teclas[e.code]; if (e.code === 'KeyC') return this.cam(o.camaras[(o.camaras.indexOf(this.camara) + 1) % o.camaras.length], true); if (!t) return; e.preventDefault(); if (t[0] === '!') { if (this.vivo()) o.toque(t.slice(1)); } else this.pulsa(t, true); });
    addEventListener('keyup', e => { const t = o.teclas[e.code]; if (t && t[0] !== '!') this.pulsa(t, false); }); addEventListener('blur', () => this.suelta()); addEventListener('resize', () => this.lay.key = '');
    for (const id of ['msg', 'ctl']) new ResizeObserver(() => this.lay.key = '').observe($(id));
  }
  cam(c, mano){ this.camara = c; document.body.dataset.cam = c; document.querySelectorAll('.cams button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c))); this.lay.key = ''; if (mano) this.o.camara?.(c); }
  vivo(){ if (!this.o.toma()) return false; this.suena(); return true; }
  pulsa(m, on){ document.querySelectorAll(`#ctl button[data-m="${m}"]`).forEach(x => x.classList.toggle('on', on)); if (on){ if (this.puls.has(m) || !this.vivo()) return; this.puls.add(m); } else if (!this.puls.delete(m)) return; this.o.cambia(this.puls); }
  suelta(){ for (const m of [...this.puls]) this.pulsa(m, false); document.querySelectorAll('#ctl .on').forEach(x => x.classList.remove('on')); }
  eje(a){ return (this.puls.has(a + '+') ? 1 : 0) - (this.puls.has(a + '-') ? 1 : 0); }
  // data-m = se mantiene apretado · data-o = un toque
  liga(){ document.querySelectorAll('#ctl button').forEach(x => { x.oncontextmenu = e => e.preventDefault(); if (x.dataset.o){ x.onpointerdown = e => { e.preventDefault(); if (this.vivo()) this.o.toque(x.dataset.o); }; return; } x.onpointerdown = e => { e.preventDefault(); x.setPointerCapture?.(e.pointerId); this.pulsa(x.dataset.m, true); }; x.onpointerup = x.onpointercancel = x.onlostpointercapture = () => this.pulsa(x.dataset.m, false); }); }
  tarjeta(k, t, x, bt = [], cl = ''){ const key = k + t + x + bt.map(b => b[0]).join() + cl; if (this.key === key) return; this.key = key; const m = $('msg'); m.hidden = false; m.className = 'panel ' + cl + (this.minimo ? ' min' : '');
    m.innerHTML = `<div class="k"><span>${k}</span><button aria-label="Mostrar u ocultar el texto">${this.minimo ? 'Ver texto ▾' : 'Ocultar ▴'}</button></div><b class="t">${t}</b><p>${x}</p>${bt.length ? '<div class="bt"></div>' : ''}`;
    m.querySelector('.k button').onclick = () => { this.minimo = !this.minimo; this.key = ''; this.tarjeta(k, t, x, bt, cl); }; bt.forEach(([tx, fn, c]) => { const b = document.createElement('button'); b.className = c || 'pri'; b.textContent = tx; b.onclick = fn; m.querySelector('.bt').append(b); }); }
  sugiere(set){ const k = [...set].join(); if (k === this.sg) return; this.sg = k; document.querySelectorAll('#ctl [data-m],#ctl [data-o]').forEach(x => x.classList.toggle('sug', set.has(x.dataset.m || x.dataset.o))); }
  medidor(f){ const k = f.join('|'); if (k === this.mk) return; this.mk = k; $('med').innerHTML = f.map(([t, x, p, q]) => `<div><small>${t}</small><b>${x}</b><i style="--k:${lim(p, 0, 100)}%;--c:${q}"></i></div>`).join(''); }
  // hueco libre entre la tarjeta y los mandos, para centrar la imagen
  medidas(ren, menu){ menu = menu || !$('fin').hidden; const W = innerWidth, H = innerHeight, bajo = H < 480 && W > H, m = $('msg').hidden || bajo ? null : $('msg').getBoundingClientRect(), c = $('ctl').hidden ? null : $('ctl').getBoundingClientRect(), ver = W < H, mb = m ? m.bottom : 56, ct = c ? (ver ? c.top : H - 60) : H - 10, key = [W, H, mb | 0, ct | 0, menu, this.pr].join(); if (key === this.lay.key) return this.lay;
    const md = c ? $('med').getBoundingClientRect().top : ct, d = Math.min(devicePixelRatio, 2), q = $('hud'); Object.assign(this.lay, { key, W, H, mb, ct, md, ver, d, cx:menu && W > 1000 ? W*.7 : W/2, cy:menu ? H*(ver ? .2 : .5) : (mb + ct)/2, alto:ct - mb }); q.width = Math.round(W*d); q.height = Math.round(H*d); ren.setPixelRatio(this.pr); ren.setSize(W, H, false); return this.lay; }
  lente(c, f, near, far){ const { W, H, cx, cy } = this.lay; c.fov = 2*Math.atan(H/2/f)/D2R; c.aspect = W/H; c.near = near; c.far = far; c.setViewOffset(W, H, W/2 - cx, H/2 - cy, W, H); }
  capa(){ const h = $('hud').getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 1e4, 1e4); h.setTransform(this.lay.d, 0, 0, this.lay.d, 0, 0); return h; }
  // si el teléfono no alcanza, baja la nitidez antes que la fluidez
  cuida(real){ if (window.__fija) return; this.lento = this.lento*.95 + (real > .036 ? .05 : 0); if (this.lento > .75 && this.pr > .8){ this.pr = Math.max(.8, this.pr - .25); this.lento = 0; this.lay.key = ''; } }
  sacude(){ const s = $('sacude'); s.classList.remove('s'); void s.offsetWidth; s.classList.add('s'); }
  resultado({ solo, est, t, x, quien, filas, otra, extra = '' }){ const f = $('fin'); f.hidden = false; f.scrollTop = 0; $('ctl').hidden = $('msg').hidden = $('top').hidden = true;
    f.innerHTML = `<div class="res"><h2>${t}</h2>${solo ? '' : `<div class="es" aria-label="${est} de 3 estrellas">${'★'.repeat(est)}<span style="opacity:.28">${'★'.repeat(3 - est)}</span></div>`}<p>${x}</p><table><tr><th></th><th>${solo ? 'Demostración' : 'Tú'}</th><th>${quien}</th></tr>${filas.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>${extra}<div class="bt"><button class="pri" data-a="otra">${solo ? 'Ahora yo' : 'Otra vez'}</button><button class="sec" data-a="menu">Menú</button></div></div>`;
    f.onclick = e => { const a = e.target.dataset?.a; if (a === 'otra') otra(); if (a === 'menu') this.o.menu(); }; }
  // ---------- sonido ----------
  suena(){ if (!this.son) return; if (this.au){ this.au.c.resume?.(); this.au.g.gain.setTargetAtTime(.8, this.au.c.currentTime, .1); return; } try { const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain(); g.gain.value = .8; g.connect(c.destination); const n = c.sampleRate*2, w = c.createBuffer(1, n, c.sampleRate), e = w.getChannelData(0); for (let i = 0; i < n; i++) e[i] = Math.random()*2 - 1; this.au = { c, g, w, v:{} }; for (const [k, [tipo, fr, q]] of Object.entries(this.o.voces || {})){ const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = w; s.loop = true; f.type = tipo; f.frequency.value = fr; f.Q.value = q || .8; a.gain.value = 0; s.connect(f).connect(a).connect(g); s.start(); this.au.v[k] = { a, f }; } } catch { this.au = null; } }
  calla(){ this.au?.g.gain.setTargetAtTime(0, this.au.c.currentTime, .05); }
  voz(k, vol, fr){ const v = this.au?.v[k]; if (!v) return; v.a.gain.setTargetAtTime(this.son ? vol : 0, this.au.c.currentTime, .06); if (fr) v.f.frequency.setTargetAtTime(fr, this.au.c.currentTime, .1); }
  golpe(f = .5, fr = 130, dur = .11){ if (!this.au || !this.son) return; const { c, g, w } = this.au, s = c.createBufferSource(), l = c.createBiquadFilter(), k = c.createGain(), t = c.currentTime; s.buffer = w; l.type = 'lowpass'; l.frequency.value = fr*2.4; k.gain.setValueAtTime(f, t); k.gain.exponentialRampToValueAtTime(.001, t + dur*2); s.connect(l).connect(k).connect(g); s.start(t, Math.random()); s.stop(t + dur*2.2); }
  tono(fr, dur = .14, v = .07){ if (!this.au || !this.son) return; const { c, g } = this.au, o = c.createOscillator(), k = c.createGain(), t = c.currentTime; o.frequency.value = fr; k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(k).connect(g); o.start(t); o.stop(t + dur); }
  acorde(){ [660, 880, 1320].forEach((f, i) => setTimeout(() => this.tono(f, .22), 120 + i*150)); }
}
// arrastrar para girar la cámara y pellizcar para acercar
export function arrastra(gl, mueve, zoom){ const pts = new Map(); let sep = 0; gl.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); gl.setPointerCapture(e.pointerId); sep = 0; });
  gl.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2){ const [p, q] = [...pts.values()], s = Math.hypot(p[0] - q[0], p[1] - q[1]); if (sep) zoom(sep/s); sep = s; return; } mueve(dx, dy); });
  for (const k of ['pointerup', 'pointercancel']) gl.addEventListener(k, e => { pts.delete(e.pointerId); sep = 0; }); gl.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY*.001)); }, { passive:false }); }
