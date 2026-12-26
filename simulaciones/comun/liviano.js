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
