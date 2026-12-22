// La tapa del Disco de Oro, redibujada a partir de los datos (no es un calco).
// Coordenadas: círculo de radio 1, x hacia la derecha, y hacia abajo.
export const FH = 1420405751.768;                       // Hz: transición hiperfina del hidrógeno
export const bin = n => BigInt(Math.round(n)).toString(2);
export const GIRO = '100110000110010000000000000000000';  // una vuelta: 3,6 s en unidades del hidrógeno
export const PULS = [ // línea, nombre, dígitos, ángulo desde el centro galáctico (°), longitud (centro = 100), lado
  ['B1727-47', '1000110001111100100011011101010', 17, 27, 1], ['B1451-68', '10110010011000101011101101111', 49, 2, 1],
  ['B1240-64', '100000110110010110001001111000', 58, 56, 1], ['B0833-45', '111100011011011001010100111', 95, 15, 1],
  ['B0950+08', '10101011011001101100101000011', 129, 1, 1], ['B0823+26', '101100111011010101011110001011', 162, 2, 1],
  ['B0531+21', '10110011100000101010000010', 174, 18, 1], ['B0525+21', '100111101000110101000100111000100', 177, 11, -1],
  ['B0329+54', '111100011111100011111000010110', 145, 7, -1], ['B2217+47', '101101100101101001000010110001', 97, 10, -1],
  ['B2016+28', '101111001111001110011000001101', 68, 3, -1], ['B1933+16', '11110010111110001110100011110', 52, 40, -1],
  ['B1929+10', '10011001011010111010010111000', 45, 1, -1], ['B1642-03', '100000110100101010001110101100', 16, 4, -1] ]
  .map(([n, d, a, r, s]) => ({ n, d, a: a * s * Math.PI / 180, r, P: parseInt(d, 2) / FH }));
// zonas que se pueden elegir: centro y medio tamaño
export const ZONAS = { giro: [-.43, -.50, .335, .335], lado: [-.44, -.095, .36, .06], onda: [.38, -.70, .30, .15], lineas: [.44, -.45, .30, .085], trama: [.50, -.235, .25, .115], circulo: [.56, .045, .25, .145], mapa: [-.28, .46, .56, .37], hidrogeno: [.50, .56, .27, .13], uranio: [.13, -.17, .07, .07] };
export const MAPA = { x: -.34, y: .43, k: .0056 };

export function dibujaTapa(cx, R, o = {}){   // o: { ink, hot, sel, pulsar, nums, t }
  const ink = o.ink || '#3a2606', hot = o.hot || ink, L = (id) => { const on = !o.sel || o.sel === id; cx.globalAlpha = on ? 1 : (o.dim ?? .3); cx.strokeStyle = cx.fillStyle = o.sel === id ? hot : ink; };
  const lw = w => { cx.lineWidth = w * R * (o.w || 1); }, line = (...p) => { cx.beginPath(); for (let i = 0; i < p.length; i += 2) i ? cx.lineTo(p[i] * R, p[i + 1] * R) : cx.moveTo(p[0] * R, p[1] * R); cx.stroke(); };
  const circ = (x, y, r) => { cx.beginPath(); cx.arc(x * R, y * R, r * R, 0, 7); cx.stroke(); };
  // un número en binario: | es 1 y — es 0
  const num = (s, x, y, dx, dy, h) => { const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n; for (let i = 0; i < s.length; i++){ const X = x + dx * i, Y = y + dy * i; if (s[i] === '1') line(X - uy * h, Y + ux * h, X + uy * h, Y - ux * h); else line(X - ux * n * .32, Y - uy * n * .32, X + ux * n * .32, Y + uy * n * .32); } };
  cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round';
  // 1 · el disco visto desde arriba, con la aguja
  L('giro'); lw(.007); { const [x, y] = ZONAS.giro; circ(x, y, .25); circ(x, y, .235); circ(x, y, .085); circ(x, y, .012); lw(.0035); for (const r of [.20, .165, .13]) circ(x, y, r);
    lw(.006); cx.save(); cx.translate(x * R, y * R); cx.rotate(-.62); cx.strokeRect(.205 * R, -.035 * R, .085 * R, .07 * R); cx.beginPath(); cx.moveTo(.24 * R, 0); cx.lineTo(.29 * R, 0); cx.stroke(); cx.restore();
    lw(.005); for (let i = 0; i < GIRO.length; i++){ const a = -Math.PI / 2 + i / GIRO.length * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = .31; if (GIRO[i] === '1') line(x + c * (q - .018), y + s * (q - .018), x + c * (q + .018), y + s * (q + .018)); else line(x + c * q + s * .017, y + s * q - c * .017, x + c * q - s * .017, y + s * q + c * .017); } }
  // 2 · el disco visto de lado
  L('lado'); lw(.006); { const [x, y] = ZONAS.lado; line(x - .30, y - .02, x + .30, y - .02); line(x - .30, y - .008, x + .30, y - .008); line(x - .30, y - .02, x - .30, y - .008); line(x + .30, y - .02, x + .30, y - .008); line(x + .24, y - .055, x + .29, y - .055, x + .29, y - .024); line(x + .24, y - .055, x + .24, y - .036, x + .29, y - .036);
    lw(.0045); num(bin(3600 * FH), x - .30, y + .03, .0143, 0, .013); }
  // 3 · la señal con la que empieza una imagen
  L('onda'); lw(.005); { const [x, y] = ZONAS.onda; const w = .175; for (let k = 0; k < 3; k++){ const X = x - .265 + k * w; cx.beginPath(); cx.moveTo(X * R, (y + .03) * R); cx.lineTo(X * R, (y - .09) * R); cx.lineTo((X + .016) * R, (y - .09) * R); cx.lineTo((X + .016) * R, (y + .03) * R); for (let i = 0; i <= 26; i++){ const u = i / 26; cx.lineTo((X + .02 + u * (w - .024)) * R, (y - .005 + .028 * Math.sin(u * 19 + k * 1.7) * Math.sin(u * 7 + k)) * R); } cx.stroke(); num(['1', '10', '11'][k], X + .06, y - .10, .022, 0, .013); }
    lw(.004); line(x - .265, y + .055, x - .265 + w, y + .055); line(x - .265, y + .045, x - .265, y + .065); line(x - .265 + w, y + .045, x - .265 + w, y + .065); num(bin(.008 * FH), x - .262, y + .09, .0125, 0, .012); }
  // 4 · las líneas se trazan de arriba abajo
  L('lineas'); lw(.005); { const [x, y] = ZONAS.lineas; for (let k = 0; k < 9; k++){ const X = x - .20 + k * .05; line(X, y - .055, X, y + .035); if (k < 8){ cx.setLineDash([.006 * R, .008 * R]); lw(.003); line(X, y + .035, X + .05, y - .055); cx.setLineDash([]); lw(.005); } } num('1', x - .20, y + .062, .02, 0, .012); num('10', x - .16, y + .062, .02, 0, .012); num('11', x - .11, y + .062, .02, 0, .012); }
  // 5 · una imagen completa: 512 líneas
  L('trama'); { const [x, y] = ZONAS.trama; lw(.005); cx.strokeRect((x - .17) * R, (y - .10) * R, .34 * R, .16 * R); lw(.0022); for (let k = 1; k < 42; k++) line(x - .17 + k * .34 / 42, y - .10, x - .17 + k * .34 / 42, y + .06); lw(.0045); num('1000000000', x - .10, y + .088, .022, 0, .012); }
  // 6 · la primera imagen es un círculo
  L('circulo'); { const [x, y] = ZONAS.circulo; lw(.005); cx.strokeRect((x - .17) * R, (y - .125) * R, .34 * R, .25 * R); lw(.007); circ(x, y, .085); }
  // 7 · el mapa de 14 púlsares
  L('mapa'); { const { x, y, k } = MAPA; lw(.005); line(x, y, x + 100 * k + .06, y); for (const p of PULS){ const c = Math.cos(p.a), s = Math.sin(p.a), r = Math.max(.018, p.r * k), H = o.pulsar === p.n; if (o.sel === 'mapa' && o.pulsar){ cx.globalAlpha = H ? 1 : .28; } lw(H ? .007 : .0042); line(x, y, x + c * r, y + s * r); lw(.0032); line(x + c * r - s * .012, y + s * r + c * .012, x + c * r + s * .012, y + s * r - c * .012); lw(H ? .0046 : .0032); const n = p.d.length, X = x + c * (r + .02), Y = y + s * (r + .02), B = X * c + Y * s, room = -B + Math.sqrt(Math.max(0, B * B - X * X - Y * Y + .94 * .94)), st = Math.min(.0088, room / n); num(p.d, x + c * (r + .02), y + s * (r + .02), c * st, s * st, .0072); } }
  // 8 · el átomo de hidrógeno: la unidad de medida
  L('hidrogeno'); { const [x, y] = ZONAS.hidrogeno; lw(.006); for (const s of [-1, 1]){ const X = x + s * .15; circ(X, y, .085); lw(.005); line(X, y - .085, X, y - .115); line(X, y + (s < 0 ? -.03 : .03), X, y); cx.beginPath(); cx.arc(X * R, y * R, .012 * R, 0, 7); cx.fill(); cx.beginPath(); cx.arc(X * R, (y - .085) * R, .010 * R, 0, 7); cx.fill(); } line(x - .065, y, x + .065, y); num('1', x, y + .035, .02, 0, .016); }
  // 9 · la mancha de uranio (el dibujo no la señala; el sitio es nuestro)
  if (o.uranio){ L('uranio'); const [x, y] = ZONAS.uranio; lw(.004); cx.setLineDash([.012 * R, .010 * R]); circ(x, y, 2 / 30.5); cx.setLineDash([]); }
  cx.globalAlpha = 1; cx.restore();
}
// fondo dorado, con cepillado circular
export function fondoOro(cx, R){ const g = cx.createRadialGradient(-.35 * R, -.45 * R, .05 * R, 0, 0, R); g.addColorStop(0, '#fff0b8'); g.addColorStop(.35, '#e9c566'); g.addColorStop(.75, '#c4943a'); g.addColorStop(1, '#8e6420'); cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fillStyle = g; cx.fill(); }
