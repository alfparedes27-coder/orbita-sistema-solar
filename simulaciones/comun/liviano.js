/* Modo liviano automático. Cada página se mide sola en el aparato donde se abre: si va lenta (menos de 25 cuadros por segundo), dibuja con menos puntos hasta que vaya bien.
   Lo recuerda por página en ese navegador y a los 14 días vuelve a probar con toda la calidad. Si bajar los puntos no ayuda, los deja como estaban.
   Va en el <head>, antes de los demás scripts, porque cambia el valor de devicePixelRatio que usan todas las páginas. Al cambiar avisa con «liviano» y «resize».
   ?calidad=alta lo apaga. No envía nada a ninguna parte. */
(function(){
'use strict';
if (window.__liviano) return; const K = 'orbita-liviano', yo = location.pathname.replace(/index\.html$/, ''), alta = /[?&]calidad=alta/.test(location.search);
const real = () => { const d = Object.getOwnPropertyDescriptor(Window.prototype, 'devicePixelRatio') || base; return d && d.get ? d.get.call(window) : 1; }, base = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
const lee = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, guarda = v => { try { const d = lee(); if (v == null) delete d[yo]; else d[yo] = { v, t:Date.now() }; localStorage.setItem(K, JSON.stringify(d)); } catch {} };
const g = lee()[yo]; let tope = !alta && g && Date.now() - g.t < 12096e5 ? g.v : Infinity;
try { Object.defineProperty(window, 'devicePixelRatio', { configurable:true, get:() => Math.min(real(), tope), set(){} }); } catch { return; }
window.__liviano = { get tope(){ return tope; }, real, ms:0 }; if (alta) return;
const pon = v => { tope = v; guarda(v === Infinity ? null : v); dispatchEvent(new Event('liviano')); dispatchEvent(new Event('resize')); };
let a = 0, s = 0, n = 0, malas = 0, espera = 3000, antes = null, pasos = 0;
function paso(t){ const d = t - a; a = t; if (document.hidden || d > 1000 || d <= 0){ s = n = 0; return requestAnimationFrame(paso); } if (espera > 0){ espera -= d; return requestAnimationFrame(paso); }
 s += d; n++; if (s >= 2500){ const m = s/n; s = n = 0; window.__liviano.ms = m; if (antes){ if (m > antes.m*.88){ pon(antes.v); return; } antes = null; }   // bajar los puntos no sirvió: el freno es otro
  if (m > 40){ if (++malas >= 2){ const ya = Math.min(real(), 2, tope); if (ya <= .7 || pasos >= 4) return; antes = { m, v:tope }; pasos++; malas = 1; espera = 700; pon(Math.max(.7, +(ya*.7).toFixed(2))); } } else malas = 0; }
 requestAnimationFrame(paso); }
addEventListener('load', () => requestAnimationFrame(t => { a = t; requestAnimationFrame(paso); }));
})();
/* Modo luz roja (593): para mirar el cielo de noche sin perder la vista acostumbrada a la oscuridad. Toda la página se ve en rojo oscuro.
   Se enciende con ?rojo=1 o con window.luzRoja(true) (botón de la galería) y se recuerda en este navegador. Un botón arriba lo apaga. */
(function(){
'use strict';
const K = 'orbita-rojo', lee = () => { try { return localStorage.getItem(K) === '1'; } catch { return false; } }, pon = v => { try { v ? localStorage.setItem(K, '1') : localStorage.removeItem(K); } catch {} };
if (/[?&]rojo=1/.test(location.search)) pon(true); if (/[?&]rojo=0/.test(location.search)) pon(false);
const css = document.createElement('style'); css.textContent = 'html.luz-roja{filter:url(#filtro-luz-roja);background:#000}#luz-roja{position:fixed;right:8px;top:8px;z-index:2147483647;font:600 12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:99px;border:1px solid #a33;background:#200;color:#f55;cursor:pointer}';
document.head.appendChild(css);
let b = null; const aplica = () => { const on = lee(); document.documentElement.classList.toggle('luz-roja', on); if (on && !document.getElementById('filtro-luz-roja') && document.body){ const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg width="0" height="0" aria-hidden="true"><filter id="filtro-luz-roja" color-interpolation-filters="sRGB"><feColorMatrix values=".19 .38 .06 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter></svg>'; document.body.appendChild(d); }
if (on && !b && document.body){ b = document.createElement('button'); b.id = 'luz-roja'; b.type = 'button'; b.textContent = 'Luz roja · quitar ✕'; b.onclick = () => window.luzRoja(false); document.body.appendChild(b); } if (b) b.hidden = !on; dispatchEvent(new Event('luzroja')); };
window.luzRoja = v => { pon(v ?? !lee()); aplica(); return lee(); };
aplica(); if (!document.body) addEventListener('DOMContentLoaded', aplica);
addEventListener('storage', e => { if (e.key === K) aplica(); });
})();
/* La puerta «Ir a…» y el pasaporte van en puerta.js (ideas M6 y M7). */
(function(){ const s = document.currentScript; if (!s) return; const e = document.createElement('script'); e.src = new URL('puerta.js', s.src).href; e.async = true; document.head.append(e); })();
