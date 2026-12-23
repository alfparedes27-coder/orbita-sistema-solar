// Centra la cámara en el hueco que dejan los paneles (.top, #ctl, #card, #msg) y aleja un poco si el hueco es pequeño.
const caja = (e) => { if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
export function hueco(){
  const w = innerWidth, h = innerHeight, H = { x0:0, x1:w, y0:0, y1:h }, t = caja(document.querySelector('.top')); if (t) H.y0 = t.bottom;
  const m = caja(document.getElementById('msg')); if (m && m.width) H.y0 = Math.max(H.y0, m.top + 66);   // alto fijo: el texto cambia y la cámara no debe saltar
  for (const e of [document.getElementById('ctl'), document.getElementById('card')]){ const r = caja(e); if (!r) continue;
    if (r.width > w*.7) H.y1 = Math.min(H.y1, r.top); else if (r.height > h*.35){ if (r.left + r.width/2 < w/2) H.x0 = Math.max(H.x0, r.right); else H.x1 = Math.min(H.x1, r.left); } else if (r.top > h/2) H.y1 = Math.min(H.y1, r.top); }
  if (H.y1 - H.y0 < 80){ H.y0 = 0; H.y1 = Math.max(H.y1, 80); } return H; }
export function encuadrar(cam){ const w = innerWidth, h = innerHeight, q = hueco(); cam.aspect = w/h; cam.zoom = Math.max(.4, Math.min(1, (q.y1 - q.y0)/(h*.46), (q.x1 - q.x0)/(Math.min(w, h)*.8))); cam.setViewOffset(w, h, Math.round(w/2 - (q.x0 + q.x1)/2), Math.round(h/2 - (q.y0 + q.y1)/2), w, h); cam.updateProjectionMatrix(); }
// avisa cuando cambian de tamaño los paneles
export function alCambiarPaneles(fn){ const o = new ResizeObserver(fn); for (const e of [document.querySelector('.top'), document.getElementById('ctl'), document.getElementById('card')]) if (e) o.observe(e); }
