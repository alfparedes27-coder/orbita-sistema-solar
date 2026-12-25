/* En el teléfono, los textos no tapan la escena: empiezan plegados en una barra que se toca para abrir. Para páginas con diseño propio (las que usan cometas/comun.js ya lo traen).
   <script src="…/comun/plegar.js" data-texto=".card" data-mandos=".side" defer></script>
   data-texto   panel de lectura: empieza plegado      data-mandos  panel de controles: empieza abierto si es bajo; si ocupa más de un cuarto de la pantalla, plegado
   data-boton   páginas que ya tienen su botón (#mini, #c-min): solo se arranca con la ficha plegada
   data-abierto  la lectura empieza abierta (solo se agrega el botón)
   window.pliegue: de 0 (todo plegado) a 1 (todo abierto), por si la página corre la cámara según los paneles. Al cambiar se avisa con «resize». */
(function(){
'use strict';
const D = document.currentScript.dataset, tel = matchMedia('(max-width:980px)'), P = [];
const css = document.createElement('style'); css.textContent = `
.plg-b,#plg-m{display:none}
@media (max-width:980px){
.plg-b{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:34px;margin:0 0 4px;padding:0 2px 0 4px;border:0;background:none;color:inherit;font:600 13px/1.2 "Jost","Futura",system-ui,sans-serif;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;grid-column:1/-1;flex:none;order:-99}
.plg-b span{opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.plg-b i{flex:none;font-style:normal;border:1px solid rgba(255,255,255,.24);border-radius:8px;padding:7px 12px}
.plg-min{height:auto!important;min-height:0!important;max-height:none!important;overflow:hidden!important;padding:5px 8px!important;background:rgba(10,12,20,.88)!important;border-radius:10px}
.plg-min>*:not(.plg-b){display:none!important}.plg-min>.plg-b{margin:0;min-height:38px}.plg-min>.plg-b span{opacity:1}
.plg-abajo{top:auto!important}.plg-arriba{bottom:auto!important}
@media (max-height:500px) and (orientation:landscape){.plg-min{width:auto!important}.plg-min.plg-abajo{left:auto!important}.plg-min.plg-arriba{right:auto!important}}
body.plg-c .top .views{flex-wrap:nowrap!important;overflow-x:auto;max-width:100%;scrollbar-width:none}body.plg-c .top .views::-webkit-scrollbar{display:none}body.plg-c .top .views>*{flex:none}
}
@media (max-width:900px){
body.plg-c #card.card.min{height:auto!important;top:auto!important;bottom:calc(10px + env(safe-area-inset-bottom,0px))!important}body.plg-c #card.card.min .chead{padding-bottom:9px}body.plg-c:has(#card.card.min) .ctl{bottom:calc(68px + env(safe-area-inset-bottom,0px))!important}
#plg-m{margin-left:auto;margin-right:6px;background:transparent;border:1px solid rgba(255,255,255,.2);border-radius:7px;color:inherit;font:inherit;font-size:12.5px;padding:0 10px;height:32px;white-space:nowrap}#card.min #plg-m{display:block}body.plg-c #card.min .chead b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}body.plg-sin:has(#card.min) #ctl{visibility:hidden!important;height:0!important;min-height:0!important;padding:0!important;border:0!important;overflow:hidden!important}
body.plg-c #mini{width:auto;padding:0 12px;height:32px;white-space:nowrap}
}`; document.head.append(css);
let espera = 0; const avisa = () => { let n = 0, a = 0; for (const p of P) if (visible(p.e)){ n++; if (!p.e.classList.contains('plg-min')) a++; } const c = D.boton && document.getElementById('card'); window.pliegue = !tel.matches ? 1 : c ? (c.classList.contains('min') ? .3 : 1) : n ? a/n : 1; clearTimeout(espera); espera = setTimeout(() => dispatchEvent(new Event('resize')), 30); };
const visible = e => e.isConnected && e.getClientRects().length > 0;
function pinta(p){ const m = p.e.classList.contains('plg-min'); p.b.setAttribute('aria-expanded', !m); p.b.innerHTML = `<span>${p.n}</span><i>${m ? p.abre : 'Ocultar'}</i>`; }
function pon(p, min){ const e = p.e; if (min && visible(e)){ const r = e.getBoundingClientRect(), bajo = r.top + r.height/2 > innerHeight*.5; e.classList.toggle('plg-abajo', bajo); e.classList.toggle('plg-arriba', !bajo); } if (!min) e.classList.remove('plg-abajo', 'plg-arriba'); e.classList.toggle('plg-min', min); pinta(p); if (!min) e.scrollTop = 0; avisa(); }
function agrega(e, n, abre, tipo){ if (!e || P.some(p => p.e === e)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'plg-b'; const p = { e, b, n, abre, tipo, visto:false }; e.prepend(b); P.push(p); pinta(p);
 b.addEventListener('click', ev => { ev.stopPropagation(); pon(p, !e.classList.contains('plg-min')); }); for (const t of ['pointerdown', 'touchstart']) b.addEventListener(t, ev => ev.stopPropagation(), { passive:true });
 new MutationObserver(() => { if (b.parentNode !== e || e.firstChild !== b) e.prepend(b); }).observe(e, { childList:true });
 const arranca = () => { if (p.visto || !tel.matches || !visible(e)) return; p.visto = true; if (tipo === 'texto' ? !('abierto' in D) : e.getBoundingClientRect().height > innerHeight*.25) pon(p, true); }; arranca(); new ResizeObserver(arranca).observe(e); tel.addEventListener('change', () => { if (!tel.matches) pon(p, false); else { p.visto = false; arranca(); } }); }
function empieza(){ for (const [k, n, a] of [['texto', D.nombre || 'La historia', D.nombre ? 'Abrir' : 'Leer'], ['mandos', D.nombreMandos || 'Mandos', 'Abrir']]) if (D[k]) document.querySelectorAll(D[k]).forEach(e => agrega(e, n, a, k));
 if (D.boton){ document.body.classList.add('plg-c'); const b = document.querySelector(D.boton), c = document.getElementById('card'); if (b && c){ if (b.id === 'mini' && document.getElementById('ctl')){ const m = document.createElement('button'); m.type = 'button'; m.id = 'plg-m'; m.textContent = 'Ocultar mandos'; m.onclick = () => { m.textContent = document.body.classList.toggle('plg-sin') ? 'Mandos' : 'Ocultar mandos'; avisa(); }; b.before(m); } const r = () => { if (b.id === 'mini' && matchMedia('(max-width:900px)').matches) b.textContent = c.classList.contains('min') ? 'Leer la historia' : 'Cerrar'; }; b.addEventListener('click', () => { setTimeout(() => { r(); avisa(); }, 0); }); // Apophis: la ficha se apoya encima de la barra de mandos, que cambia de alto
   const ba = document.getElementById('bar'); if (ba && b.id === 'c-min') new ResizeObserver(() => { c.style.bottom = matchMedia('(max-width:760px)').matches ? innerHeight - ba.getBoundingClientRect().top + 8 + 'px' : ''; }).observe(ba);
   // algunas páginas abren su ficha al terminar de cargar: se insiste hasta que la persona toque algo
   let mano = false; addEventListener('pointerdown', () => mano = true, { capture:true, once:true }); const cierra = () => { if (!mano && tel.matches && !c.classList.contains('min')) b.click(); r(); }; for (const t of [0, 400, 1200, 2500]) setTimeout(cierra, t); } } }
document.readyState === 'complete' ? empieza() : addEventListener('load', () => setTimeout(empieza, 0));
})();
