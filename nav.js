/* Órbita · puerta única «Ir a…»: un botón que abre el buscador y los mundos.
   Se alimenta de datos/catalogo.js (generado por tools/generar-catalogo.py) y, en el mapa principal,
   también de los objetos, lugares y momentos que la página le pasa. Ver OrbitaNav.crear() al final. */
(function(){
'use strict';
const RAIZ = new URL('.', document.currentScript.src).href;
const ico = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  lupa: ico('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>'), x: ico('<path d="M5 5l14 14M19 5 5 19"/>'),
  atras: ico('<path d="M15 5l-7 7 7 7"/>'), ir: ico('<path d="M9 5l7 7-7 7"/>').replace('<svg', '<svg class="nv-ir"'),
  cielo: ico('<path d="M3 18h18"/><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 4v2M5 7l1.4 1.4M19 7l-1.4 1.4"/>'),
  herramientas: ico('<path d="M14.5 6.5a4 4 0 0 1 5-1l-2.600 2.600 1.500 1.500L21 7a4 4 0 0 1-5.500 4.700L8 19.200a2 2 0 0 1-2.800-2.800L12.700 9a4 4 0 0 1 1.800-2.500z"/>'),
  momentos: ico('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>'),
  eclipses: ico('<circle cx="12" cy="12" r="8.5"/><path d="M15 4.1a8.5 8.5 0 0 0 0 15.8" fill="currentColor"/>'),
  capas: ico('<path d="M12 4 3 9l9 5 9-5z"/><path d="M3 14l9 5 9-5"/>'),
  estacion: ico('<rect x="9.5" y="8" width="5" height="8" rx="1"/><path d="M3 9.5h4v5H3zM17 9.5h4v5h-4zM7 12h2.5M14.5 12H17"/>'),
  nave: ico('<path d="M12 2.5c3 2.5 4.2 6 4.2 10L12 17l-4.2-4.5c0-4 1.2-7.500 4.200-10z"/><circle cx="12" cy="9" r="1.500"/><path d="M8 13l-2.500 2.500L8 18M16 13l2.500 2.500L16 18"/>'),
  galaxia: ico('<ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(-20 12 12)"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/>'),
  sputnik: ico('<circle cx="9" cy="9" r="4.6"/><path d="M12.400 12.200 21 18.500M11.200 13.100 17.500 21M13.400 10.200 21.500 13M9.600 13.600 12.500 21.500"/>'),
  linea: ico('<path d="M3 12h18"/><circle cx="6" cy="12" r="2.2" fill="currentColor"/><circle cx="13" cy="12" r="2.2" fill="currentColor"/><path d="M6 9V5M13 15v4M19.5 9.5 22 12l-2.5 2.5"/>'),
  ruta: ico('<circle cx="5" cy="18.500" r="2.200"/><circle cx="19" cy="5.500" r="2.200"/><path d="M7.200 18.500H15a3.250 3.250 0 0 0 0-6.500H9a3.250 3.250 0 0 1 0-6.500h7.800"/>'),
  ysi: ico('<path d="M9 9a3 3 0 1 1 4.200 2.750c-.750.330-1.200 1.070-1.200 1.900V14.500"/><circle cx="12" cy="18" r=".700" fill="currentColor"/>')
};
// aspecto de cada mundo: [degradado, color de acento, clase, icono]
const ASTRO = {
  sol:['radial-gradient(circle at 40% 38%,#fff3c4,#ffc14d 45%,#f08a1d)','#ffb547','brilla'], mercurio:['radial-gradient(circle at 34% 32%,#d8cfc4,#8f867c 60%,#5d564f)','#b6aca0'],
  venus:['radial-gradient(circle at 34% 32%,#fff0c9,#e2bd78 55%,#a9803f)','#e8c98a'], tierra:['radial-gradient(circle at 34% 32%,#bfe2ff,#3f86d6 45%,#1c4a8f)','#6fb1ff'],
  luna:['radial-gradient(circle at 34% 32%,#f3f1ec,#b9b6ae 60%,#7c7a75)','#cfccc4'], marte:['radial-gradient(circle at 34% 32%,#f6b48a,#c8603a 55%,#7d3219)','#e07a4f'],
  asteroides:['radial-gradient(circle at 34% 32%,#c3b8a5,#7f7566 60%,#4a4339)','#b9a6ff'], jupiter:['linear-gradient(172deg,#b98a63 0 16%,#ecd9b8 18% 32%,#c08a5c 34% 44%,#f1e0c4 46% 60%,#b17a50 62% 72%,#e2c8a0 74%)','#dcb894'],
  saturno:['linear-gradient(165deg,#cdb27a,#f1e2ba 40%,#bf9f66 70%,#e3cc97)','#ecd9a6','anillo'], urano:['radial-gradient(circle at 34% 32%,#e2fbfb,#9fdcdc 55%,#5b9aa4)','#9fdcdc'],
  neptuno:['radial-gradient(circle at 34% 32%,#d9f0f8,#8fbcd4 55%,#4c7d99)','#a9d0e6'], pluton:['radial-gradient(circle at 60% 62%,#fbf1e2 0 22%,#d8b594 40%,#8a644c)','#e6c8a6'],
  estaciones:['#0f1a2e','#8fd8ff','ico','estacion'], laboratorio:['#0f2620','#7dffb0','ico','herramientas'], naves:['#1c1526','#ffc9a3','ico','nave'], cosmonautas:['#2a0f0d','#ff8a78','ico','sputnik'], 'mas-alla':['radial-gradient(circle,#3a2f63,#120f26 75%)','#c9b6ff','ico','galaxia'], 'y-si':['#241336','#d99cff','ico','ysi'], inicio:['#0f1a2e','#ffb547','ico','lupa']
};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const corto = t => t.split(' · ')[0];

/* ---------- buscador tolerante ---------- */
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// cómo suena en español: Apophis = apofis = apophys; Vostok = bostok; Kwiper ≈ kuiper
const fon = w => /^\d+$/.test(w) ? w : w.replace(/ph/g,'f').replace(/th/g,'t').replace(/sh/g,'s').replace(/ck/g,'k').replace(/qu/g,'k').replace(/c([ei])/g,'s$1').replace(/c(?!h)/g,'k').replace(/z/g,'s').replace(/x/g,'ks').replace(/g([ei])/g,'j$1')
  .replace(/v/g,'b').replace(/w/g,'u').replace(/ll/g,'i').replace(/y/g,'i').replace(/([^c]|^)h/g,'$1').replace(/^e?s(?=[ptk])/,'es').replace(/(.)\1+/g,'$1');
function dist(a, b, max){ // Damerau–Levenshtein con corte
  if (Math.abs(a.length - b.length) > max) return 9;
  let p2 = null, p = Array.from({ length:b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++){ const c = [i]; let m = i;
    for (let j = 1; j <= b.length; j++){ let v = Math.min(p[j] + 1, c[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
      if (p2 && i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) v = Math.min(v, p2[j-2] + 1); c[j] = v; if (v < m) m = v; }
    if (m > max) return 9; p2 = p; p = c; }
  return p[b.length];
}
const maxErr = n => n < 4 ? 0 : n < 6 ? 1 : n < 9 ? 2 : 3;
function parecido(q, qf, t, tf){ // 0…1 entre dos palabras
  if (q === t) return 1; if (/^\d+$/.test(q) || /^\d+$/.test(t)) return t.startsWith(q) && q.length > 2 ? .8 : 0;
  if (qf === tf && q.length > 2) return .95;
  if (t.startsWith(q)) return q.length < 2 ? .35 : .74 + .24*q.length/t.length;
  if (tf.startsWith(qf) && qf.length > 2) return .7 + .22*qf.length/tf.length;
  if (q.length > 3 && t.includes(q)) return .62;
  const m = maxErr(Math.min(q.length, t.length)); if (!m) return 0;
  const d = Math.min(dist(q, t, m), dist(qf, tf, m)); if (d <= m) return Math.max(0, .96 - d*1.55/Math.max(q.length, t.length));
  if (q.length >= 4 && t.length > q.length + 1){ const c = t.slice(0, q.length); const e = dist(q, c, 1); if (e <= 1) return .6; } // mal escrito y a medias
  return 0;
}
const tri = s => { const x = '  ' + s + ' ', o = new Set(); for (let i = 0; i < x.length - 2; i++) o.add(x.slice(i, i + 3)); return o; };
const dice = (a, b) => { let n = 0; a.forEach(x => b.has(x) && n++); return 2*n/(a.size + b.size || 1); };
const VACIAS = new Set('de del la las el los lo un una unos y o a al en con que como cual por para se me mi ir quiero ver mira mostrar muestra llevame busca buscar donde esta es son simulacion simulaciones'.split(' '));
const palabrasDe = s => { const t = norm(s).split(' ').filter(Boolean), u = t.filter(w => !VACIAS.has(w)); return (u.length ? u : t).map(w => [w, fon(w)]); };
function preparar(x){
  const campo = (s, k) => s ? norm(s).split(' ').filter(w => w && !VACIAS.has(w)).map(w => [w, fon(w), k]) : [];
  x._n = norm(x.t); x._c = [...campo(x.t, 1), ...campo((x.p || []).join(' '), .93), ...campo(x.tipo, .62), ...campo(x._mundo, .66), ...campo(x.d, .5)]; x._tri = tri(fon(norm(corto(x.t)))); return x;
}
function puntos(q, x, nq){
  let s = 0, W = 0, mejor = 0, faltan = 0;
  for (const [w, f] of q){ const num = /^\d{1,2}$/.test(w), k = num ? .3 : 1; let b = 0; for (const [t, tf, c] of x._c){ if (c <= b) continue; const v = c*parecido(w, f, t, tf); if (v > b) b = v; } s += k*b; W += k; if (!num){ if (b > mejor) mejor = b; if (b < .4) faltan++; } }
  let r = s/W; if (mejor < .5) return 0; if (faltan) r *= .8;
  if (x._n === nq) r += .3; else if (x._n.startsWith(nq)) r += .12;
  return r + (x.peso || 0);
}

/* ---------- puerta ---------- */
function crear(cfg){
  const CAT = window.ORBITA_CATALOGO || { mundos:[], paginas:[], parecidos:[] };
  const local = location.protocol === 'file:';
  const url = cfg.url || (r => RAIZ + r + (local ? 'index.html' : '')), destino = cfg.destino || '_self';
  const mundos = [...CAT.mundos].filter(m => m.id !== 'inicio').sort((a, b) => a.orden - b.orden), M = Object.fromEntries(CAT.mundos.map(m => [m.id, m]));
  const aqui = CAT.paginas.find(p => p.ruta && location.pathname.endsWith('/' + p.ruta));
  const items = [], porId = {};
  const meter = x => { x._mundo = M[x.m]?.nombre || ''; preparar(x); items.push(x); if (x.id) porId[x.id] = x; };
  for (const p of CAT.paginas){ if (p.id === '.') continue;
    meter({ id:p.id, k:'sim', t:p.titulo, d:p.resumen, m:p.mundo, p:p.palabras, tipo:'Simulación', href:url(p.ruta), peso:.03, pag:p });
    for (const [t, h, w] of p.anclas || []) meter({ k:'ancla', t, d:'En «' + corto(p.titulo) + '»', m:p.mundo, p:[w], tipo:'Simulación', href:url(p.ruta) + (h[0] === '?' ? h : '#' + h), de:p.id, peso:.01 }); }
  (cfg.items || []).forEach(meter);
  for (const v of cfg.vistas || []) meter({ id:'vista:' + v.id, k:'vista', t:v.t, d:v.d, m:'inicio', p:v.p, tipo:'Atajo', ir:() => abrir('v:' + v.id), queda:true });
  for (const a of cfg.acciones || []) meter({ id:'accion:' + a.id, k:'accion', t:a.t, d:a.d, m:a.m || 'inicio', p:a.p, tipo:'Atajo', ir:a.ir });

  const el = document.createElement('div'); el.className = 'nv'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Ir a…');
  el.innerHTML = `<div class="nv-velo"></div><div class="nv-caja"><div class="nv-top"><div class="nv-q">${I.lupa}<input type="search" enterkeyhint="go" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Busca un planeta, una nave, un cohete…" aria-label="Buscar en todo el simulador"><button type="button" class="nv-x nv-borra" aria-label="Borrar" hidden>${I.x}</button></div><button type="button" class="nv-x nv-cerrar" aria-label="Cerrar">${I.x}</button></div><div class="nv-cuerpo" tabindex="-1"></div></div>`;
  document.body.appendChild(el);
  const $ = s => el.querySelector(s), inp = $('input'), cuerpo = $('.nv-cuerpo');
  const almacen = document.createElement('div'); almacen.hidden = true; el.appendChild(almacen); // aquí descansan los paneles que presta la página
  for (const v of cfg.vistas || []) almacen.appendChild(v.el);
  let nivel = 0, vista = '', dibujado = [], antes = null;

  const astro = (id, cl = '') => { const a = ASTRO[id] || ASTRO.inicio; return `<span class="nv-astro ${a[2] || ''} ${cl}" style="--g:${a[0]};color:${a[1]}">${a[3] ? I[a[3]] : ''}</span>`; };
  const punto = x => x.color ? `<span class="nv-punto" style="color:${x.color}"></span>` : astro(x.m, 'chico');
  const reg = x => dibujado.push(x) - 1;
  const etq = x => x.href ? ['a', `href="${esc(x.href)}" target="${destino}"${destino === '_blank' ? ' rel="noopener"' : ''}`] : ['button', 'type="button"'];
  const fila = (x, conMundo) => { const [e, at] = etq(x); return `<${e} class="nv-fila" ${at} data-i="${reg(x)}">${punto(x)}<span><b>${esc(x.t)}</b><small>${esc(conMundo ? (x.m === 'inicio' ? x.d || 'Mapa' : x._mundo + ' · ' + x.tipo) : x.d || x.tipo)}</small></span></${e}>`; };
  const tarjeta = x => { const [e, at] = etq(x), an = items.filter(y => y.k === 'ancla' && y.de === x.id);
    return `<${e} class="nv-fila sim" ${at} data-i="${reg(x)}"><span hidden></span><span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span>${I.ir}</${e}>` + (an.length ? `<div class="nv-anclas">${an.map(y => `<a href="${esc(y.href)}" target="${destino}" data-i="${reg(y)}">${esc(y.t)}</a>`).join('')}</div>` : ''); };
  const nSim = id => items.filter(x => x.k === 'sim' && x.m === id).length;
  const cuenta = id => { const s = nSim(id); return `${s} ${s === 1 ? 'simulación' : 'simulaciones'}`; };

  function guardarPaneles(){ for (const v of cfg.vistas || []) if (v.el.parentNode !== almacen){ v.el.hidden = true; almacen.appendChild(v.el); } }
  function pintar(v){
    guardarPaneles(); dibujado = []; vista = v; el.classList.remove('media');
    const volver = `<button type="button" class="nv-atras" data-atras>${I.atras}Todos los mundos</button>`;
    if (v.startsWith('m:') && M[v.slice(2)]){
      const id = v.slice(2), sims = items.filter(x => x.k === 'sim' && x.m === id), objs = items.filter(x => x.k === 'obj' && x.m === id), sit = items.filter(x => x.k === 'sitio' && x.m === id), acc = items.filter(x => x.k === 'accion' && x.m === id);
      sims.sort((a, b) => (b.pag.tipo === 'indice') - (a.pag.tipo === 'indice'));
      cuerpo.innerHTML = volver + `<div class="nv-cab">${astro(id, 'grande')}<h1>${esc(M[id].nombre)}</h1></div>`
        + (sims.length ? `<h2>Simulaciones</h2>` + sims.map(tarjeta).join('') : '')
        + (acc.length || objs.length ? `<h2>En el mapa</h2>` + acc.map(x => fila(x)).join('') + objs.map(x => fila(x)).join('') : '')
        + (sit.length ? `<details${sit.length < 7 ? ' open' : ''}><summary>${id === 'marte' ? 'Las' : 'Los'} ${sit.length} ${id === 'marte' ? 'naves que llegaron al suelo' : id === 'luna' ? 'lugares donde llegó una nave' : 'lugares'}</summary>${sit.map(x => fila(x)).join('')}</details>` : '');
    } else if (v.startsWith('v:') && (cfg.vistas || []).some(x => 'v:' + x.id === v)){
      const w = cfg.vistas.find(x => 'v:' + x.id === v); cuerpo.innerHTML = volver.replace('Todos los mundos', w.media ? 'Volver' : 'Todos los mundos') + `<div class="nv-cab"><h1>${esc(w.t)}</h1></div><div class="nv-pane"></div>`;
      cuerpo.querySelector('.nv-pane').appendChild(w.el); w.el.hidden = false; el.classList.toggle('media', !!w.media); w.al && w.al();
    } else {
      vista = ''; const at = [...(cfg.acciones || []).filter(a => a.atajo).map(a => ({ ico:a.ico, t:a.corto || a.t, x:porId['accion:' + a.id] })), ...(cfg.vistas || []).map(w => ({ ico:w.id, t:w.t, x:porId['vista:' + w.id] }))];
      const LT = porId['linea-de-tiempo'];
      cuerpo.innerHTML = (LT ? `<div class="nv-orden"><a href="${esc(LT.href)}" target="${destino}">${I.linea}<span><b>Línea de tiempo</b><small>Todo en orden, del principio a este mes</small></span></a><a href="${esc(LT.href)}#rutas" target="${destino}">${I.ruta}<span><b>Rutas</b><small>Páginas en orden, con «Siguiente»</small></span></a></div>` : '')
        + (at.length ? `<div class="nv-atajos">${at.map(a => `<button type="button" data-i="${reg(a.x)}">${I[a.ico] || ''}${esc(a.t)}</button>`).join('')}</div>` : '')
        + `<h2>Mundos</h2><div class="nv-mundos">${mundos.map(m => `<button type="button" class="nv-mundo" data-m="${m.id}">${astro(m.id)}<span><b>${esc(m.nombre)}</b><small>${cuenta(m.id)}</small></span></button>`).join('')}</div>`
        + (RAIZ && porId.simulaciones ? `<a class="nv-todas" href="${esc(porId.simulaciones.href)}" target="${destino}">Lista completa de simulaciones</a>` : '')
        + (porId.medidor ? `<a class="nv-todas" style="margin-top:0" href="${esc(porId.medidor.href)}" target="${destino}">Medir qué tan fluidas van en este aparato</a>` : '');
    }
    cuerpo.scrollTop = 0;
  }
  function buscar(txt){
    const q = palabrasDe(txt), nq = norm(txt); if (!q.length) return { r:[], p:[], dato:null };
    if (cfg.alBuscar) for (const x of cfg.alBuscar(nq) || []) if (!porId[x.id]) meter(x);
    const L = items.map(x => [puntos(q, x, nq), x]).sort((a, b) => b[0] - a[0]);
    let r = L.filter(a => a[0] >= .6); if (r.length) r = r.filter(a => a[0] >= Math.max(.6, r[0][0]*.62));
    // ¿es algo que el sitio todavía no tiene pero sabemos con qué se relaciona?
    let dic = null, mejor = 0;
    const util = q.filter(([w]) => !/^\d{1,2}$/.test(w)), solo = util.map(a => a[0]).join(' ');
    if (solo.length > 2) for (const e of CAT.parecidos || []) for (const c of e.claves){ const ks = palabrasDe(c); let s = 0; for (const [w, f] of ks) s += Math.max(...util.map(([a, b]) => a.length < 4 && a !== w ? 0 : w.length > a.length + 2 ? 0 : parecido(a, b, w, f)), 0); s /= ks.length; if (ks.length === 1 && util.length > 1) s *= .97; if (s > mejor){ mejor = s; dic = e; } }
    if (mejor < .72) dic = null;
    const ids = new Set(r.map(a => a[1])), tq = tri(fon(solo || nq));
    let p = dic ? dic.ids.map(i => porId[i]).filter(x => x && !ids.has(x)) : [];
    if (p.length < 3 && (!r.length || (r[0][0] < .7 && !dic))){ // completar por parecido de letras, luego por lo más visitado de cada mundo
      const extra = items.filter(x => x.k !== 'ancla').map(x => [dice(tq, x._tri) + .5*(L.find(a => a[1] === x)?.[0] || 0) + (x.k === 'sim' ? .02 : 0), x]).sort((a, b) => b[0] - a[0]).filter(a => a[0] > .12).map(a => a[1]);
      for (const x of [...extra, ...mundos.map(m => items.find(y => y.k === 'sim' && y.m === m.id))]) if (x && p.length < 8 && !p.includes(x) && !ids.has(x)) p.push(x);
    }
    return { r:r.map(a => a[1]).slice(0, 30), p, dato:dic, fuerte:r.length ? r[0][0] : 0 };
  }
  function pintarBusqueda(){
    const txt = inp.value.trim(); $('.nv-borra').hidden = !inp.value;
    if (!txt){ pintar(vista); return; }
    guardarPaneles(); el.classList.remove('media'); dibujado = [];
    const { r, p, dato } = buscar(txt); let h = '';
    if (r.length) h += `<h2>${r.length === 1 ? 'Esto' : 'Lo más cercano a lo que escribiste'}</h2>` + r.map(x => fila(x, true)).join('');
    if (p.length && (dato || !r.length)) h += (r.length ? '<h2>También te puede servir</h2>' : '') + `<div class="nv-dato"><b>Lo más parecido a «${esc(txt)}»</b>${esc(dato?.dato || 'Estas son las opciones que más se le acercan, de la más parecida a la menos.')}</div>` + p.map(x => fila(x, true)).join('');
    cuerpo.innerHTML = h; cuerpo.scrollTop = 0; cuerpo.querySelector('.nv-fila')?.classList.add('act');
  }
  function ejecutar(i, ev){
    const x = dibujado[i]; if (!x) return;
    if (x.href){ if (ev && destino === '_self') return; cerrar(); return; }
    if (!x.queda) cerrar(); inp.value = ''; x.ir && x.ir();
  }
  // historial: el botón «atrás» del teléfono cierra la puerta en vez de salir del simulador
  const empujar = v => { nivel++; try { history.pushState({ ...(history.state || {}), nv:nivel, v }, ''); } catch {} };
  function mostrar(v){ antes = antes || document.activeElement; el.hidden = false; cfg.boton && cfg.boton.setAttribute('aria-expanded', true); pintar(v); if (innerWidth > 720 && !v) inp.focus(); else cuerpo.focus({ preventScroll:true }); cfg.alAbrir && cfg.alAbrir(); }
  function abrir(v = ''){ if (el.hidden || v !== vista || !nivel){ inp.value = ''; $('.nv-borra').hidden = true; empujar(v); mostrar(v); } }
  function ocultar(){ if (el.hidden) return; guardarPaneles(); el.hidden = true; vista = ''; inp.value = ''; cfg.boton && cfg.boton.setAttribute('aria-expanded', false); antes && antes.focus && antes.focus({ preventScroll:true }); antes = null; }
  function cerrar(){ const n = nivel; nivel = 0; ocultar(); if (n) try { history.go(-n); } catch {} }
  addEventListener('popstate', e => { const s = e.state; if (s && s.nv){ nivel = s.nv; inp.value = ''; mostrar(s.v || ''); } else { nivel = 0; ocultar(); } });
  inp.addEventListener('input', pintarBusqueda);
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter'){ e.preventDefault(); const f = cuerpo.querySelector('.nv-fila'); f && inp.value.trim() && f.click(); } if (e.key === 'Escape'){ if (inp.value){ inp.value = ''; pintarBusqueda(); } else cerrar(); } if (e.key === 'ArrowDown'){ e.preventDefault(); cuerpo.querySelector('.nv-fila,.nv-mundo')?.focus(); } });
  el.addEventListener('keydown', e => { if (e.target === inp) return; e.stopPropagation(); if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ const L = [...cuerpo.querySelectorAll('.nv-fila,.nv-mundo')], i = L.indexOf(document.activeElement); if (i >= 0){ e.preventDefault(); (L[i + (e.key === 'ArrowDown' ? 1 : -1)] || inp).focus(); } } });
  $('.nv-borra').onclick = () => { inp.value = ''; pintarBusqueda(); inp.focus(); };
  $('.nv-cerrar').onclick = cerrar; $('.nv-velo').onclick = cerrar;
  cuerpo.addEventListener('click', e => {
    const a = e.target.closest('[data-atras]'); if (a){ history.back(); return; }
    const m = e.target.closest('[data-m]'); if (m){ abrir('m:' + m.dataset.m); return; }
    const f = e.target.closest('[data-i]'); if (f) ejecutar(+f.dataset.i, e);
  });
  if (cfg.boton){ cfg.boton.classList.add('nv-btn'); cfg.boton.setAttribute('aria-expanded', false); cfg.boton.innerHTML = I.lupa + '<span>Ir a…</span>'; cfg.boton.onclick = () => abrir(''); }
  // enlaces directos: …/#ir  ·  …/#ir=saturno   (y al volver con «atrás» desde una simulación se reabre el mismo mundo)
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has('ir')){ const w = h.get('ir'); try { history.replaceState(null, '', location.pathname + location.search); } catch {} abrir(''); if (w && M[w]) abrir('m:' + w); }
  else if (history.state && history.state.nv){ nivel = history.state.nv; mostrar(history.state.v || ''); }
  return { abrir, cerrar, buscar, items, get abierta(){ return !el.hidden; } };
}
window.OrbitaNav = { crear, raiz:RAIZ };
})();
