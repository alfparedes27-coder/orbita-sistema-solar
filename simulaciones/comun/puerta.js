/* La misma puerta en todas las páginas del mundo natural (idea M6): junto al «← volver» hay un botón «Ir a…» que abre el buscador del sitio.
   Lo carga liviano.js; las páginas sin dibujo lo piden directo. El buscador (nav.js y su catálogo) solo se descarga al tocarlo.
   También anota qué páginas se abrieron (idea M7, el pasaporte): queda solo en este navegador, en «orbita-visitas» = { ruta: fecha }. */
(function(){
'use strict';
if (window.__puerta || window.top !== window) return; window.__puerta = 1;
const RAIZ = new URL('../../', document.currentScript ? document.currentScript.src : document.querySelector('script[src*="comun/puerta.js"]').src).href, yo = location.href.split(/[?#]/)[0].replace(/index\.html$/, '').replace(RAIZ, '');
if (yo.startsWith('ficcion')) return;
const anota = () => { try { const K = 'orbita-visitas', d = JSON.parse(localStorage.getItem(K)) || {}; if (!d[yo]){ d[yo] = Date.now(); localStorage.setItem(K, JSON.stringify(d)); } } catch {} };
if (yo) setTimeout(function ve(){ document.hidden ? setTimeout(ve, 4000) : anota(); }, 8000);
if (!yo) return;   // el mapa principal ya tiene su puerta
const LUPA = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="display:block;flex:none"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
let nav = null, pide = null; const trae = s => new Promise(ok => { const e = document.createElement('script'); e.src = RAIZ + s; e.onload = e.onerror = ok; document.head.append(e); });
function abre(){ if (nav) return nav.abrir(''); pide ||= (() => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = RAIZ + 'nav.css'; document.head.append(l); return new Promise(ok => { l.onload = l.onerror = ok; }).then(() => trae('datos/catalogo.js')).then(() => window.OrbitaNav ? 0 : trae('nav.js')).then(() => { nav = window.OrbitaNav.crear({}); }); })(); pide.then(() => nav.abrir('')); }
const visto = e => e && e.getClientRects().length && /←|volver|back/i.test(e.textContent + ' ' + e.id + ' ' + e.className + ' ' + (e.title || ''));
function pon(){ const V = [...document.querySelectorAll('.top>.back, a.back, #back, a.volver, a.btn-back, a.ib, a.bt, a.pill, a.cab')].find(visto); if (!V || V.parentElement.querySelector('.ir-a')) return !!V;
  const b = document.createElement('button'); b.type = 'button'; b.className = V.className.replace(/\bback\b/, '') + ' ir-a'; b.setAttribute('aria-label', 'Ir a… Buscar en todo el sitio'); b.title = 'Ir a…'; b.innerHTML = LUPA; b.onclick = e => { e.stopPropagation(); abre(); };
  b.style.cssText = 'cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none;color:inherit;pointer-events:auto;font-size:0;min-width:40px;min-height:' + Math.round(Math.max(34, V.getBoundingClientRect().height)) + 'px;padding:0 10px' + (getComputedStyle(V.parentElement).display.includes('flex') ? '' : ';vertical-align:middle;margin-left:8px');
  if (!/panel|btn|ib|bt|pill|cab/.test(b.className)) b.style.cssText += ';border:1px solid #2d3c5a;border-radius:99px;background:rgba(10,14,24,.8);color:#e8ecf4';
  const col = getComputedStyle(V.parentElement); if (col.display.includes('flex') && col.flexDirection === 'column'){ const f = document.createElement('div'); f.style.cssText = 'display:flex;gap:8px;align-items:center;align-self:flex-start'; V.before(f); f.append(V, b); } else V.after(b); return true; }
let n = 0; const mira = () => { pon(); if (n++ < 400) setTimeout(mira, n < 15 ? 350 : 1500); };   // los juegos vuelven a dibujar su menú
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', mira) : mira();
})();
