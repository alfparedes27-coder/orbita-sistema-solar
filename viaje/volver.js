// Si alguien llegó desde «El gran viaje» (?viaje=N), el botón de volver lo devuelve a la parada siguiente.
(() => { const n = parseInt(new URLSearchParams(location.search).get('viaje')); if (!(n >= 0)) return; const raiz = new URL('.', document.currentScript.src).href;
  const poner = () => { const a = document.querySelector('a.back, .top a[href]'); if (!a) return; a.href = raiz + '#' + (n + 1); a.textContent = '← Seguir el viaje'; a.style.cssText += ';background:#ffd86a;color:#1c1406;font-weight:600;border-color:#ffd86a'; };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', poner) : poner(); })();
// Si alguien llegó desde un objeto lejano del mapa (?desde=cygx1), el botón de volver lo devuelve a ese objeto.
(() => { const q = new URLSearchParams(location.search), id = q.get('desde'); if (!id || q.has('viaje') || !/^[a-z0-9_]{2,20}$/.test(id)) return; const raiz = new URL('../', document.currentScript.src).href;
  const poner = () => { const a = document.querySelector('a.back, .top a[href]'); if (!a) return; a.href = raiz + '#ver=' + id; a.textContent = '← Volver al mapa'; };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', poner) : poner(); })();
