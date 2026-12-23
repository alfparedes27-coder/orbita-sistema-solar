// Lo que se dibuja encima de la cámara: la mira de la Dragon y el periscopio de la Soyuz. Sirve igual para la pantalla completa y para las pantallas de la cabina.
const F = '"IBM Plex Mono",ui-monospace,Menlo,monospace', FD = '"Jost","Futura",system-ui,sans-serif';
const OK = '#7ee2a8', AV = '#ffb547', MAL = '#ff8a7a', INK = '#eef4fb', DIM = '#a9b6c9';
export const num = (x, d = 1) => { const s = (Math.abs(x) < .5*10**-d ? 0 : x).toFixed(d).replace('.', ','); return s.startsWith('-') ? '−' + s.slice(1) : s; };
export const dist = (r) => r >= 100 ? num(r, 0) + ' m' : r >= 1 ? num(r, 1) + ' m' : num(Math.max(0, r)*100, 0) + ' cm';
function txt(g, s, x, y, px, col = INK, al = 'center', fam = F, w = 500){ g.font = `${w} ${px}px ${fam}`; g.textAlign = al; g.lineWidth = px*.22; g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); }

// o: { W, H, cx, cy, R, f, e, L, port:[x,y,z], esc, llega:[x,y]|null, vmax, ayuda, k }  (k = tamaño de letra; f = píxeles por radián)
export function miraDragon(g, o){
  const { cx, cy, R, e, L, k } = o; g.save(); g.lineCap = 'round';
  // anillo con marcas y la aguja del giro
  g.strokeStyle = 'rgba(190,215,240,.5)'; g.lineWidth = 1.2*k; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  for (let i = 0; i < 36; i++){ const a = i*Math.PI/18, l = i % 9 ? 5 : 11; g.beginPath(); g.moveTo(cx + Math.cos(a)*R, cy + Math.sin(a)*R); g.lineTo(cx + Math.cos(a)*(R - l*k), cy + Math.sin(a)*(R - l*k)); g.stroke(); }
  const ga = Math.PI*1.5 + e.giro*Math.PI/180, gc = Math.abs(e.giro) <= L.giro ? OK : AV; g.fillStyle = gc; g.beginPath(); g.moveTo(cx + Math.cos(ga)*(R + 2*k), cy + Math.sin(ga)*(R + 2*k)); g.lineTo(cx + Math.cos(ga - .035)*(R + 13*k), cy + Math.sin(ga - .035)*(R + 13*k)); g.lineTo(cx + Math.cos(ga + .035)*(R + 13*k), cy + Math.sin(ga + .035)*(R + 13*k)); g.closePath(); g.fill();
  // cruz fija de la nave
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.6*k; for (const [x, y] of [[1,0],[-1,0],[0,1],[0,-1]]){ g.beginPath(); g.moveTo(cx + x*9*k, cy + y*9*k); g.lineTo(cx + x*34*k, cy + y*34*k); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 1.8*k, 0, 7); g.fill();
  // cuadro del puerto (gira con el error de giro) o flecha si quedó fuera de la vista
  const [px, py, pz] = o.port, dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy), fuera = pz <= 0 || d > R*1.02, col = e.lat <= L.lat ? OK : e.lat < L.lat*4 ? '#c9e89a' : AV;
  if (fuera){ const a = Math.atan2(pz <= 0 ? -dy : dy, pz <= 0 ? -dx : dx); g.fillStyle = AV; g.beginPath(); g.moveTo(cx + Math.cos(a)*(R - 8*k), cy + Math.sin(a)*(R - 8*k)); g.lineTo(cx + Math.cos(a - .09)*(R - 28*k), cy + Math.sin(a - .09)*(R - 28*k)); g.lineTo(cx + Math.cos(a + .09)*(R - 28*k), cy + Math.sin(a + .09)*(R - 28*k)); g.closePath(); g.fill(); }
  else { const s = Math.max(13*k, Math.min(R*.9, o.esc*.95)); g.save(); g.translate(px, py); g.rotate(e.giro*Math.PI/180); g.strokeStyle = col; g.lineWidth = 2.4*k; const l = s*.36;
    for (const [x, y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ g.beginPath(); g.moveTo(x*s, y*(s - l)); g.lineTo(x*s, y*s); g.lineTo(x*(s - l), y*s); g.stroke(); } g.restore(); }
  // a dónde vas a llegar si no tocas nada
  if (o.llega){ const [x, y] = o.llega, q = Math.hypot(x - cx, y - cy); if (q < R){ g.strokeStyle = '#7cc4ff'; g.lineWidth = 2*k; const s = 6*k; g.beginPath(); g.arc(x, y, s, 0, 7); g.moveTo(x - s*1.7, y); g.lineTo(x - s, y); g.moveTo(x + s*1.7, y); g.lineTo(x + s, y); g.moveTo(x, y - s*1.7); g.lineTo(x, y - s); g.stroke(); } }
  // números
  const c1 = (v, l) => Math.abs(v) <= l ? OK : AV, vv = -e.vr, vc = vv > o.vmax*1.6 ? MAL : vv > o.vmax*1.1 ? AV : OK;
  const A = [['GIRO', num(e.giro) + '°', num(e.wr, 2) + '°/s', c1(e.giro, L.giro/2)], ['CABECEO', num(e.cab) + '°', num(e.wc, 2) + '°/s', c1(e.cab, L.ang/2)], ['GUIÑADA', num(e.gui) + '°', num(e.wg, 2) + '°/s', c1(e.gui, L.ang/2)]];
  const B = [['LADO', num(e.x, e.lat < 10 ? 2 : 1) + ' m', num(e.vx*100, 0) + ' cm/s', c1(e.x, L.lat)], ['ALTO', num(e.y, e.lat < 10 ? 2 : 1) + ' m', num(e.vy*100, 0) + ' cm/s', c1(e.y, L.lat)], ['DISTANCIA', dist(e.r), num(vv*100, vv < .1 ? 1 : 0) + ' cm/s', vc]];
  const cel = ([t, a, b, c], x, y, al) => { txt(g, t, x, y, 9.5*k, DIM, al); txt(g, a, x, y + 17*k, 16*k, t === 'DISTANCIA' ? INK : c, al, F, 600); txt(g, b, x, y + 31*k, 10.5*k, t === 'DISTANCIA' ? c : '#9fc9ee', al); };
  const fondo = (x, y, w, h) => { g.fillStyle = 'rgba(5,9,16,.62)'; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 9*k) : g.rect(x, y, w, h); g.fill(); };
  if (o.ancho){ fondo(cx - R - 114*k, cy - 94*k, 98*k, 192*k); fondo(cx + R + 16*k, cy - 94*k, 98*k, 192*k); } else fondo(o.W*.02, cy + R + 9*k, o.W*.96, 92*k);
  if (o.ancho){ A.forEach((a, i) => cel(a, cx - R - 26*k, cy - 78*k + i*62*k, 'right')); B.forEach((a, i) => cel(a, cx + R + 26*k, cy - 78*k + i*62*k, 'left')); }
  else { A.forEach((a, i) => cel(a, cx + (i - 1)*o.W*.32, cy + R + 22*k, 'center')); B.forEach((a, i) => cel(a, cx + (i - 1)*o.W*.32, cy + R + 66*k, 'center')); }
  g.restore();
}

// Con o.tapa dibuja solo la plancha metálica (no cambia: se dibuja una vez). Sin ella, la cuadrícula y las ayudas.
// Periscopio: pantalla redonda de 15° con cuadrícula de 1°, y ocho ventanitas alrededor
let marco = null;
export function periscopio(g, o){
  const { cx, cy, R, W, H, k, e, L } = o; g.save();
  if (o.tapa){ // plancha metálica con el hueco de la pantalla
    const key = [W, H, cx, cy, R].map(Math.round).join(); if (!marco || marco.key !== key){ const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height; const m = c.getContext('2d'), s = c.width/W; m.scale(s, s); marco = c; marco.key = key;
      const gr = m.createLinearGradient(0, 0, W*.3, H); gr.addColorStop(0, '#2c312f'); gr.addColorStop(.5, '#1c201f'); gr.addColorStop(1, '#101312'); m.fillStyle = gr; m.fillRect(0, 0, W, H);
      let z = 5; const r = () => (z = z*16807 % 2147483647)/2147483647; for (let i = 0; i < W*H/90; i++){ m.fillStyle = r() < .5 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,0,.05)'; m.fillRect(r()*W, r()*H, 1.4, 1.4); }
      const bz = m.createRadialGradient(cx, cy - R*.3, R*.9, cx, cy, R*1.32); bz.addColorStop(0, '#0a0b0b'); bz.addColorStop(.18, '#3d4341'); bz.addColorStop(.5, '#262b29'); bz.addColorStop(1, '#141716'); m.fillStyle = bz; m.beginPath(); m.arc(cx, cy, R*1.29, 0, 7); m.fill(); m.strokeStyle = 'rgba(200,214,205,.16)'; m.lineWidth = 1.5; m.stroke();
      for (let i = 0; i < 8; i++){ const a = i*Math.PI/4 + Math.PI/8, x = cx + Math.cos(a)*R*1.235, y = cy + Math.sin(a)*R*1.235; m.fillStyle = '#6b726e'; m.beginPath(); m.arc(x, y, R*.018, 0, 7); m.fill(); m.strokeStyle = '#202423'; m.lineWidth = 1; m.beginPath(); m.moveTo(x - R*.012, y - R*.008); m.lineTo(x + R*.012, y + R*.008); m.stroke(); }
      m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(cx, cy, R, 0, 7); m.fill(); m.globalCompositeOperation = 'source-over'; }
    g.drawImage(marco, 0, 0, W, H); g.restore(); return; }
  if (o.bordes){
    for (let i = 0; i < 8; i++){ const a = i*Math.PI/4, x = cx + Math.cos(a)*R*1.14, y = cy + Math.sin(a)*R*1.14, q = o.bordes[i]; g.fillStyle = `rgb(${8 + q*70},${12 + q*120},${18 + q*190})`; g.beginPath(); g.arc(x, y, R*.055, 0, 7); g.fill(); g.strokeStyle = '#55605b'; g.lineWidth = 1.4*k; g.stroke(); }
  }
  // vidrio: borde oscuro
  const vg = g.createRadialGradient(cx, cy, R*.72, cx, cy, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,4,3,.62)'); g.fillStyle = vg; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  // cuadrícula de 1 grado
  const u = o.f*Math.PI/180; for (let i = -7; i <= 7; i++){ const c = i === 0; g.strokeStyle = c ? 'rgba(10,18,14,.95)' : 'rgba(10,18,14,.62)'; g.lineWidth = (c ? 1.9 : .9)*k; g.beginPath(); g.moveTo(cx + i*u, cy - R); g.lineTo(cx + i*u, cy + R); g.moveTo(cx - R, cy + i*u); g.lineTo(cx + R, cy + i*u); g.stroke();
    g.strokeStyle = c ? 'rgba(214,255,228,.6)' : 'rgba(214,255,228,.17)'; g.lineWidth = (c ? 1 : .7)*k; g.beginPath(); g.moveTo(cx + i*u + k, cy - R); g.lineTo(cx + i*u + k, cy + R); g.moveTo(cx - R, cy + i*u + k); g.lineTo(cx + R, cy + i*u + k); g.stroke(); }
  // ayuda: dónde está el blanco y a dónde llegarás
  if (o.ayuda){ const [x, y, z] = o.port, d = Math.hypot(x - cx, y - cy); if (z <= 0 || d > R*.96){ const a = Math.atan2(z <= 0 ? cy - y : y - cy, z <= 0 ? cx - x : x - cx); g.fillStyle = AV; g.beginPath(); g.moveTo(cx + Math.cos(a)*R*.95, cy + Math.sin(a)*R*.95); g.lineTo(cx + Math.cos(a - .1)*R*.82, cy + Math.sin(a - .1)*R*.82); g.lineTo(cx + Math.cos(a + .1)*R*.82, cy + Math.sin(a + .1)*R*.82); g.closePath(); g.fill(); }
    else { const s = Math.max(9*k, o.esc*1.15); g.save(); g.translate(x, y); g.rotate(e.giro*Math.PI/180); g.strokeStyle = e.lat <= L.lat ? OK : AV; g.lineWidth = 1.8*k; g.beginPath(); g.moveTo(0, -s); g.lineTo(s, 0); g.lineTo(0, s); g.lineTo(-s, 0); g.closePath(); g.stroke(); g.restore(); }
    if (o.llega){ const [a, b] = o.llega; g.strokeStyle = '#7cc4ff'; g.lineWidth = 2*k; g.beginPath(); g.arc(a, b, 6*k, 0, 7); g.moveTo(a - 10*k, b); g.lineTo(a - 6*k, b); g.moveTo(a + 10*k, b); g.lineTo(a + 6*k, b); g.stroke(); } }
  g.restore(); g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 3*k; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  if (o.ayuda && o.numeros){ const vv = -e.vr, vc = vv > o.vmax*1.6 ? MAL : vv > o.vmax*1.1 ? AV : OK, y = cy + R*(o.ancho ? 0 : o.bz || 1.29) + 20*k;
    const c = [['DISTANCIA', dist(e.r), INK], ['VELOCIDAD', num(vv*100, vv < .1 ? 1 : 0) + ' cm/s', vc], ['FUERA DEL EJE', e.lat < 1 ? num(e.lat*100, 0) + ' cm' : num(e.lat, 1) + ' m', e.lat <= L.lat ? OK : AV]];
    g.fillStyle = 'rgba(5,9,16,.62)'; g.beginPath(); if (o.ancho) g.rect(cx + R*1.36 - 10*k, cy - 78*k, 122*k, 156*k); else g.rect(W*.02, y - 14*k, W*.96, 40*k); g.fill();
    c.forEach(([t, a, b], i) => { const x = o.ancho ? cx + R*1.36 : cx + (i - 1)*W*.32, yy = o.ancho ? cy - 60*k + i*56*k : y; txt(g, t, x, yy, 9.5*k, DIM, o.ancho ? 'left' : 'center'); txt(g, a, x, yy + 18*k, 16*k, b, o.ancho ? 'left' : 'center', F, 600); }); }
  g.restore();
}

// pantallas secundarias de la cabina
export function tablero(g, W, H, d){
  g.fillStyle = '#070b12'; g.fillRect(0, 0, W, H); g.fillStyle = '#122033'; g.fillRect(0, 0, W, H*.12); g.textBaseline = 'alphabetic'; txt(g, d.t, W*.04, H*.085, H*.055, '#7cc4ff', 'left', FD, 600); txt(g, d.hora || '', W*.96, H*.085, H*.05, DIM, 'right');
  d.filas.forEach(([a, b, c], i) => { const y = H*(.24 + i*.135); txt(g, a, W*.05, y, H*.05, DIM, 'left'); txt(g, b, W*.95, y, H*.068, c || INK, 'right', F, 600); g.fillStyle = 'rgba(120,150,190,.2)'; g.fillRect(W*.05, y + H*.03, W*.9, 1.5); });
}
