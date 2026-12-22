// Mueve los puntos de una línea reescribiendo siempre la misma memoria de la GPU.
// geometry.setFromPoints() crea un atributo nuevo en cada llamada: usado en cada cuadro, la memoria crece sin parar
// hasta que el navegador la recoge de golpe (y se nota como un tirón).
import { BufferAttribute, DynamicDrawUsage } from 'three';

// pts: arreglo de Vector3 o de números seguidos (x, y, z, x, y, z…). guiones: recalcula también las distancias de LineDashedMaterial.
export function moverLinea(geo, pts, guiones = false) {
  const plano = typeof pts[0] === 'number', n = plano ? pts.length / 3 : pts.length;
  let a = geo.getAttribute('position');
  if (!a || a.usage !== DynamicDrawUsage || a.count < n) {
    const cap = Math.max(n, 2, a && a.usage === DynamicDrawUsage ? a.count * 2 : 0);
    if (a) geo.dispose();
    a = new BufferAttribute(new Float32Array(cap * 3), 3).setUsage(DynamicDrawUsage); geo.setAttribute('position', a);
    if (guiones) geo.setAttribute('lineDistance', new BufferAttribute(new Float32Array(cap), 1).setUsage(DynamicDrawUsage));
  }
  const p = a.array;
  if (plano) p.set(pts); else for (let i = 0; i < n; i++) { const q = pts[i]; p[i * 3] = q.x; p[i * 3 + 1] = q.y; p[i * 3 + 2] = q.z; }
  for (let i = n * 3; n && i < p.length; i++) p[i] = p[i - 3];   // lo que sobra repite el último punto: no estorba al calcular el tamaño
  a.needsUpdate = true; geo.setDrawRange(0, n); geo.boundingSphere = null;
  if (guiones) {
    const d = geo.getAttribute('lineDistance'), w = d.array;
    for (let i = 1; i < n; i++) w[i] = w[i - 1] + Math.hypot(p[i * 3] - p[i * 3 - 3], p[i * 3 + 1] - p[i * 3 - 2], p[i * 3 + 2] - p[i * 3 - 1]);
    d.needsUpdate = true;
  }
}

// Suelta de la GPU lo que ocupaba un modelo que ya no se va a ver: quitarlo de la escena no libera su memoria.
// Si algo todavía se usa en otra parte, three.js lo vuelve a subir solo. texturas: también las del modelo (solo si son suyas).
export function soltar(o, texturas = false) {
  o.traverse(x => {
    x.geometry?.dispose();
    x.shadow?.map?.dispose();
    if (texturas) for (const m of [x.material].flat()) if (m) {
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      for (const u of Object.values(m.uniforms || {})) if (u.value?.isTexture) u.value.dispose();
    }
  });
}
// quita y suelta todo lo que hay dentro de un grupo, menos «salvo»
export function vaciar(g, salvo = null) { for (const h of [...g.children]) if (h !== salvo) { g.remove(h); soltar(h); } }

// El mapa de sombras vuelve a dibujar la escena entera desde la luz, aunque nada se haya movido.
// Aquí se compara lo que da sombra (qué piezas se ven, dónde están y su forma) y la luz con la última vez: si todo sigue igual,
// se reutiliza la sombra ya dibujada y la imagen es idéntica. eps: giro (en radianes) que se deja pasar sin rehacerla; 0 = ninguno.
export function sombraPerezosa(scene, luces, eps = 0) {
  const L = [luces].flat(); let antes = new Float64Array(1024), ahora = new Float64Array(1024), n = 0, total = -1, cambio = false;
  const LEJOS = eps * 60;   // lo que se desplaza con ese giro una pieza a 60 m
  const pon = (v, tol = 0) => {
    if (n === ahora.length) [antes, ahora] = [antes, ahora].map(a => { const b = new Float64Array(a.length * 2); b.set(a); return b; });
    if (!(Math.abs(antes[n] - v) <= tol)) cambio = true;
    ahora[n++] = v;
  };
  const pieza = o => {
    if (!o.castShadow || !o.geometry || o.material?.visible === false) return;
    const e = o.matrixWorld.elements, g = o.geometry;
    for (let i = 0; i < 15; i++) if (i % 4 < 3) pon(e[i], i < 12 ? eps : LEJOS);
    pon(g.id); pon(g.drawRange.start); pon(Math.min(g.drawRange.count, 1e9)); pon(g.attributes.position?.version ?? 0);
    if (o.isInstancedMesh) { pon(o.count); pon(o.instanceMatrix.version); }
  };
  const luz = l => {
    const a = l.matrixWorld.elements, b = l.target?.matrixWorld.elements, c = l.shadow.camera, x = a[12] - (b?.[12] ?? 0), y = a[13] - (b?.[13] ?? 0), z = a[14] - (b?.[14] ?? 0);
    const d = eps && l.isDirectionalLight ? Math.hypot(x, y, z) || 1 : 1;   // con tolerancia, del Sol solo importa la dirección
    pon(x / d, eps); pon(y / d, eps); pon(z / d, eps); pon(b?.[12] ?? 0); pon(b?.[13] ?? 0); pon(b?.[14] ?? 0);
    pon(l.castShadow ? 1 : 0); pon(l.angle ?? 0); pon(l.distance ?? 0); pon(c.near); pon(c.far); pon(c.right ?? 0); pon(c.top ?? 0); pon(l.shadow.normalBias); pon(l.shadow.mapSize.x);
  };
  for (const l of L) l.shadow.autoUpdate = false;
  scene.onBeforeRender = () => {   // three.js lo llama con las posiciones ya al día y antes de dibujar las sombras
    n = 0; cambio = false; L.forEach(luz); scene.traverseVisible(pieza);
    if (!cambio && n === total && L.every(l => l.shadow.map || !l.castShadow)) return;   // sin mapa (se borra al cambiar la calidad) hay que dibujarla
    [antes, ahora] = [ahora, antes]; total = n;
    for (const l of L) l.shadow.needsUpdate = true;
  };
}
