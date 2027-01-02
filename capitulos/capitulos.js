// Órbita por capítulos. Nada se anota a mano: «Por sitios» sale de datos/catalogo.js (carpeta o mundo de cada página) y «Cronológico» de datos/historia.json.
// Una página nueva entra sola: si su mundo no está en SITIOS cae en la última temporada; si no tiene fecha, en «Sin fecha».
// Enlaces: #sitios · #tiempo · #sitios/<página> · #tiempo/<página>
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c])), foto = ir => '../datos/fotos/' + (ir.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'mapa') + '.webp';
const guarda = { lee(k, d){ try { return JSON.parse(localStorage.getItem('orbita-' + k)) ?? d; } catch { return d; } }, pon(k, v){ try { localStorage.setItem('orbita-' + k, JSON.stringify(v)); } catch {} } };
try { sessionStorage.setItem('mundo', 'natural'); } catch {}   // dentro de un episodio, el mapa no vuelve a preguntar por dónde entrar
const H = await (await fetch('../datos/historia.json', { cache:'no-cache' })).json(), CAT = window.ORBITA_CATALOGO, base = ir => ir.split(/[?#]/)[0];
// listas y herramientas: no son episodios
const NO = new Set(['.', 'capitulos', 'linea-de-tiempo', 'medidor', 'simulaciones', 'simulaciones/fichas', 'simulaciones/ciencia', 'simulaciones/spacex', 'simulaciones/tesla', 'simulaciones/estaciones', 'simulaciones/taller', 'simulaciones/y-si', 'simulaciones/laboratorio']);
// Del Sol hacia afuera. g: grupos en orden, cada uno [nombre, regla sobre la página]; gana la primera temporada que la acepta.
const m = (...w) => p => w.includes(p.mundo), c = re => p => re.test(p.id);
const SITIOS = [
 ['El Sol, Mercurio y Venus', 'La estrella y los dos mundos más calientes.', 'simulaciones/sol/', [['El Sol', m('sol')], ['Mercurio', m('mercurio')], ['Venus', m('venus')]]],
 ['La Tierra y sus puertos espaciales', 'Nuestro planeta, los satélites y los lugares de donde salen los cohetes.', 'simulaciones/cabo-canaveral/', [['El planeta', c(/^simulaciones\/tierra(\/|$)/)], ['Satélites', c(/^simulaciones\/(satelites|starlink)/)], ['América', c(/^simulaciones\/(puerto-espacial|cabo-|kourou|vandenberg|starbase|wallops|kodiak)/)], ['Europa, Asia y Oceanía', c(/^simulaciones\/(baikonur|vostochny|plesetsk|jiuquan|wenchang|taiyuan|xichang|tanegashima|uchinoura|sriharikota|naro|sohae|palmachim|semnan|andoya|esrange|mahia)/)], ['Cohetes y vuelos', m('tierra')]]],
 ['Cosmonautas y estaciones', 'Las primeras personas arriba y las casas en órbita.', 'simulaciones/cosmonautas/gagarin/', [['Cosmonautas', m('cosmonautas')], ['Estaciones', m('estaciones')]]],
 ['La Luna', 'Robots, astronautas, fases y eclipses.', 'simulaciones/luna/', [['', m('luna')]]],
 ['Marte', 'Llegar, aterrizar y recorrer.', 'simulaciones/marte/', [['', m('marte')]]],
 ['Asteroides, cometas y meteoros', 'Las rocas y el hielo entre los planetas.', 'simulaciones/asteroides/', [['Asteroides', c(/asteroides|apophis$|cinturon/)], ['Cometas', c(/cometas/)], ['Meteoros y choques', m('asteroides')], ['¿Y si…? (hipotético)', m('y-si')]]],
 ['Júpiter y Saturno', 'Los dos gigantes, sus lunas y sus anillos.', 'simulaciones/jupiter/', [['Júpiter', m('jupiter')], ['Saturno y Titán', m('saturno')]]],
 ['Urano, Neptuno y Plutón', 'Los mundos del borde.', 'simulaciones/urano/', [['Urano', m('urano')], ['Neptuno', m('neptuno')], ['Plutón y más lejos', m('pluton')]]],
 ['SpaceX y Tesla', 'Fábricas, cohetes que vuelven y autos.', 'simulaciones/spacex/falcon-heavy/', [['SpaceX', c(/^simulaciones\/spacex\//)], ['Tesla', c(/^simulaciones\/tesla\//)]]],
 ['Más allá del sistema solar', 'Estrellas, agujeros negros, galaxias y el borde del universo.', 'andromeda/', [['', m('mas-alla')]]],
 ['Ciencia de vanguardia', 'Átomos, aceleradores, fusión y detectores.', 'simulaciones/ciencia/lhc/', [['', c(/^simulaciones\/ciencia\//)]]],
 ['Laboratorio', 'Arma algo, cámbiale los números y mira si funciona.', 'simulaciones/laboratorio/arma-cohete/', [['', m('laboratorio')]]],
 ['Naves, telescopios y museo', 'Las máquinas por dentro, los telescopios y las salas del JPL.', 'simulaciones/taller/merlin/', [['Museo JPL · NASA', c(/^simulaciones\/jpl/)], ['Taller de objetos', c(/^simulaciones\/taller\//)], ['Telescopios', c(/telescopios/)], ['Naves y más', () => true]]]
];
const limpio = t => t.replace(/\s+·\s+(Simulaciones|Más allá|Taller( de objetos)?|SpaceX|Tesla|Starbase|Satélites|Cabo Cañaveral|Sol|Mercurio|Venus|La Luna|Marte|Júpiter|Saturno|Titán|Urano|Neptuno|Plutón|Estaciones|JPL|Telescopios|Pioneer 10|Europa Clipper|Simulación hipotética)$/, '');
const pags = CAT.paginas.filter(p => !NO.has(p.id)), fecha = new Map(); for (const x of H.pasos){ const b = base(x.ir); if (!fecha.has(b)) fecha.set(b, x); }
const ep = p => ({ ir:p.ruta, t:limpio(p.titulo), f:'' });
function porSitios(){ const r = SITIOS.map(([t, d, im, g]) => ({ t, d, im, g:g.map(([n]) => ({ n, e:[] })) }));
 for (const p of pags) fuera: for (let i = 0; i < SITIOS.length; i++) for (let j = 0; j < SITIOS[i][3].length; j++) if (SITIOS[i][3][j][1](p)){ r[i].g[j].e.push(p); break fuera; }
 // en cada grupo: primero la página principal, luego lo que no tiene fecha (el mundo en sí) y después su historia en orden
 const peso = p => p.tipo === 'indice' ? -2e10 : fecha.get(p.ruta)?.a ?? -1.9e10;
 for (const s of r) for (const g of s.g) g.e = g.e.sort((a, b) => peso(a) - peso(b) || a.titulo.localeCompare(b.titulo, 'es')).map(ep);
 return r; }
function porTiempo(){ const r = H.eras.map(e => { const p = H.pasos.filter(x => x.e === e.id); return { t:e.t, d:e.d, im:p[0].ir, g:[{ n:'', e:p.map(x => ({ ir:x.ir, t:x.t, f:x.f })) }] }; });
 const sin = porSitios().map(s => ({ n:s.t, e:s.g.flatMap(g => g.e).filter(x => !fecha.has(x.ir)) })).filter(g => g.e.length);
 return [...r, { t:'Sin fecha', d:'Cómo funcionan las cosas: no pasaron un día, pasan siempre. Van del Sol hacia afuera.', im:'simulaciones/jupiter/', g:sin }]; }
const MODOS = { sitios:porSitios(), tiempo:porTiempo() }, TODOS = {};
for (const k in MODOS){ TODOS[k] = []; MODOS[k] = MODOS[k].map(s => ({ ...s, g:s.g.filter(g => g.e.length) })).filter(s => s.g.length); MODOS[k].forEach((s, i) => { let n = 0; for (const g of s.g) for (const e of g.e){ e.s = i; e.n = ++n; e.k = TODOS[k].push(e) - 1; } s.total = n; }); }
let modo = guarda.lee('cap-modo', 'sitios'), faltan = false, abierta = null, abiertas = new Set();
const leeVistos = () => new Set(guarda.lee('vistos', [])); let vistos = leeVistos(), bases = new Set([...vistos].map(base));
const visto = e => vistos.has(e.ir) || (e.ir === base(e.ir) && bases.has(e.ir)), marca = e => `T${e.s + 1} · E${e.n}`;
const donde = k => { const ir = guarda.lee('cap-' + k, ''); return TODOS[k].find(e => e.ir === ir); };

function lista(){ const L = MODOS[modo], T = TODOS[modo], hechos = T.filter(visto).length, d = donde(modo), e0 = d || T[0];
 document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-selected', b.dataset.p === modo));
 $('lista').innerHTML = `<button class="sigue" data-k="${e0.k}"><span><small>${d ? 'Sigue donde quedaste' : 'Empieza por aquí'} · ${marca(e0)}</small><b>${esc(e0.t)}</b></span><i class="pri" style="font-style:normal">${d ? 'Seguir' : 'Empezar'}</i></button>
 <div class="cuenta"><b>${hechos} de ${T.length} vistos</b><div class="avance"><i style="width:${hechos/T.length*100}%"></i></div><label><input type="checkbox" id="falta"${faltan ? ' checked' : ''}>Solo lo que me falta</label></div>`
 + L.map((s, i) => { const E = s.g.flatMap(g => g.e), v = E.filter(visto).length; if (faltan && v === E.length) return '';
  return `<details class="temp" data-s="${i}"${abiertas.has(modo + i) ? ' open' : ''}><summary><img src="${foto(s.im)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div class="tt"><small>Temporada ${i + 1}</small><h2>${esc(s.t)}</h2><p>${esc(s.d)}</p><div class="avance"><i style="width:${v/E.length*100}%"></i></div><p style="margin:5px 0 0">${v} de ${E.length} episodios</p></div><span class="fl"></span></summary>`
  + s.g.map(g => { const q = g.e.filter(e => !faltan || !visto(e)); return q.length ? `${g.n ? `<h3 class="grupo">${esc(g.n)}</h3>` : ''}<div class="eps">${q.map(e => `<button class="ep${visto(e) ? ' ya' : ''}${d === e ? ' aqui' : ''}" data-k="${e.k}"><em>${e.n}</em><span>${e.f ? `<time>${esc(e.f)}</time>` : ''}<b>${esc(e.t)}</b></span>${visto(e) ? '<span class="visto" title="Ya lo viste">✓</span>' : ''}</button>`).join('')}</div>` : ''; }).join('') + `</details>`; }).join('')
 + (faltan && hechos === T.length ? '<p class="vacio">Ya viste todo.</p>' : '');
 document.querySelectorAll('.temp').forEach(x => x.ontoggle = () => abiertas[x.open ? 'add' : 'delete'](modo + x.dataset.s));
 document.documentElement.style.setProperty('--cab', $('cab').offsetHeight + 'px'); }

/* ---------- el episodio abierto: la página va en un marco y la barra queda siempre debajo, aunque se entre en otros sitios ---------- */
function apaga(){ const f = $('marco').firstChild; if (!f) return; try { f.contentDocument.querySelectorAll('canvas').forEach(c => (c.getContext('webgl2') || c.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext()); } catch {} f.remove(); }
function fuera(si){ $('regresa').hidden = !si; $('barra').classList.toggle('fuera', si); }
function muestra(e){ abierta = e; apaga(); fuera(false); $('cine').hidden = false; document.body.style.overflow = 'hidden'; const T = TODOS[modo], s = MODOS[modo][e.s], otro = T[e.k + 1];
 const f = document.createElement('iframe'), casa = new URL('../' + e.ir, location.href).pathname; f.title = e.t; f.allow = 'fullscreen; autoplay; gyroscope; accelerometer; microphone; gamepad'; f.src = '../' + e.ir;
 f.onload = () => { try { fuera(f.contentWindow.location.pathname.replace(/index\.html$/, '') !== casa); f.contentDocument.addEventListener('click', enMarco, true); f.contentWindow.focus(); } catch { fuera(true); } }; $('marco').append(f);
 $('donde').innerHTML = `<b>${esc(e.t)}</b><small>${marca(e)} de ${s.total} · ${esc(e.f || s.t)}</small>`; $('ant').disabled = !e.k; $('sig').innerHTML = !otro ? 'Terminar' : otro.s !== e.s ? `Temporada ${otro.s + 1} ›` : '<span>Siguiente </span>›'; $('sig').setAttribute('aria-label', otro ? 'Episodio siguiente: ' + otro.t : 'Terminar'); document.title = e.t + ' · Órbita por capítulos';
 vistos.add(e.ir); bases.add(base(e.ir)); guarda.pon('vistos', [...leeVistos().add(e.ir)]); guarda.pon('cap-' + modo, e.ir); abiertas = new Set([modo + e.s]); }
// los enlaces de una simulación a otra que abren pestaña aparte se quedan en el marco: así no se pierde el capítulo
function enMarco(ev){ const a = ev.target.closest?.('a[target="_blank"]'); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return; const u = new URL(a.href), raiz = new URL('../', location.href); if (u.origin === raiz.origin && u.pathname.startsWith(raiz.pathname)) a.target = '_self'; }
function cierra(){ if (!abierta) return; const e = abierta; apaga(); abierta = null; $('cine').hidden = true; document.body.style.overflow = ''; document.title = 'Órbita por capítulos'; vistos = leeVistos(); bases = new Set([...vistos].map(base)); lista(); document.querySelector(`.ep[data-k="${e.k}"]`)?.scrollIntoView({ block:'center' }); }
const abre = e => { location.replace('#' + modo + '/' + e.ir); };
function salir(){ location.replace('#' + modo); }
function lee(){ const h = decodeURIComponent(location.hash.slice(1)), k = h.indexOf('/'), a = k < 0 ? h : h.slice(0, k), b = k < 0 ? '' : h.slice(k + 1); if (MODOS[a] && a !== modo){ modo = a; guarda.pon('cap-modo', a); }
 const e = b && TODOS[modo].find(x => x.ir === b); if (e){ if (abierta !== e) muestra(e); } else if (abierta) cierra(); else lista(); }
$('salir').onclick = salir; $('ant').onclick = () => abierta.k && abre(TODOS[modo][abierta.k - 1]); $('sig').onclick = () => { const o = TODOS[modo][abierta.k + 1]; o ? abre(o) : salir(); }; $('regresa').onclick = () => muestra(abierta);
document.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.p){ location.replace('#' + b.dataset.p); scrollTo(0, 0); } else if (b.dataset.k) abre(TODOS[modo][+b.dataset.k]); });
document.addEventListener('change', ev => { if (ev.target.id === 'falta'){ faltan = ev.target.checked; lista(); } });
addEventListener('hashchange', lee); addEventListener('resize', () => document.documentElement.style.setProperty('--cab', $('cab').offsetHeight + 'px'));
window.capitulos = { MODOS, TODOS }; lista(); lee();
