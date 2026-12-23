// Los cohetes de India, por piezas y a escala (1 unidad = 1 metro). Los usan el puerto (index.html) y la galería (cohetes/).
// Alto, diámetro y peso: ISRO y Skyroot. El reparto exacto entre etapas, los colores y los detalles son aproximados.
export function materiales(THREE) {
  const m = (color, roughness, metalness = 0.1, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  return { blanco: m(0xf1f2ef, 0.5), hueso: m(0xd9d5c8, 0.6), negro: m(0x24272c, 0.6, 0.3), gris: m(0x8b9299, 0.55, 0.35), rojo: m(0xb8402c, 0.6), oliva: m(0x6f7461, 0.7), carbono: m(0x1b1d21, 0.35, 0.35),
    oro: m(0xd9a23a, 0.35, 0.75), panel: m(0x1d2f6b, 0.35, 0.4), tobera: m(0x3b3f45, 0.45, 0.6, { side: THREE.DoubleSide }), reja: m(0x5a6067, 0.5, 0.6, { wireframe: true }) };
}
const LAT = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + i * 2 * Math.PI / n) * r, Math.sin(a0 + i * 2 * Math.PI / n) * r, a0 + i * 2 * Math.PI / n]);

/* Devuelve { pila, alto, partes:[{obj, tipo:'etapa'|'lateral'|'cofia'|'carga', n, x, z, k}], bocas:[{obj, r, L}] } */
export function cohete(THREE, id, M) {
  const pila = new THREE.Group(), partes = [], bocas = [];
  const mesh = (geo, mat, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const cil = (p, r, y, h, mat, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, 40), mat, p, 0, y + h / 2, 0);
  const torno = (p, pts, mat, y = 0) => mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 36), mat, p, 0, y, 0);
  const tob = (p, r, x = 0, z = 0) => { const o = torno(p, [[r * 0.4, 0], [r * 0.75, -r * 0.7], [r, -r * 1.7]], M.tobera); o.position.set(x, 0, z); return o; };
  const etapa = (y, n) => { const g = new THREE.Group(); g.position.y = y; pila.add(g); partes.push({ obj: g, tipo: 'etapa', n }); return g; };
  const lateral = (x, z, n, a) => { const g = new THREE.Group(); g.position.set(x, 0, z); pila.add(g); partes.push({ obj: g, tipo: 'lateral', n, x, z, a }); return g; };
  const punta = r => [[r, 0], [r * 0.86, r * 0.9], [r * 0.5, r * 2], [r * 0.15, r * 2.65], [0, r * 2.75]];
  const cofia = (y, r, L, base, n = 'Cofia') => [0, 1].map(k => { const g = new THREE.Group(); g.position.y = y; pila.add(g);
    const pts = [[base, 0], [r, L * 0.1], [r, L * 0.52], [r * 0.86, L * 0.7], [r * 0.55, L * 0.87], [r * 0.2, L * 0.975], [0, L]].map(q => new THREE.Vector2(q[0], q[1]));
    mesh(new THREE.LatheGeometry(pts, 24, k * Math.PI, Math.PI), M.blanco2 || (M.blanco2 = Object.assign(M.blanco.clone(), { side: THREE.DoubleSide })), g); partes.push({ obj: g, tipo: 'cofia', n, k }); return g; });
  const carga = (y, n, fn) => { const g = new THREE.Group(); g.position.y = y; pila.add(g); fn(g); partes.push({ obj: g, tipo: 'carga', n }); return g; };
  const boca = (obj, r, L) => bocas.push({ obj, r, L });
  let alto = 22;

  if (id === 'slv3' || id === 'aslv') {
    const A = id === 'aslv', z = etapa(0, '1.ª etapa: combustible sólido');
    cil(z, 0.5, 0, 10, M.blanco); cil(z, 0.51, 7.6, 0.8, M.negro); cil(z, 0.51, 1.4, 0.5, M.negro); tob(z, 0.42); boca(z, 0.55, 14);
    for (const [x, zz, a] of LAT(4, 0.95, Math.PI / 4)) { const f = mesh(new THREE.BoxGeometry(0.9, 1.5, 0.06), M.negro, z, x, 0.8, zz); f.rotation.y = -a; }
    const b = etapa(10, '2.ª etapa'); cil(b, 0.5, 0, 0.9, M.reja, 0.4); cil(b, 0.4, 0.9, 5.4, M.blanco); cil(b, 0.41, 5.2, 0.5, M.negro); boca(b, 0.4, 9);
    const c = etapa(16.3, '3.ª etapa'); cil(c, 0.4, 0, 2.4, M.hueso); boca(c, 0.32, 7);
    carga(18.7, A ? 'Satélite SROSS y 4.ª etapa' : 'Satélite Rohini y 4.ª etapa', g => { cil(g, 0.3, 0, 1.2, M.gris); mesh(new THREE.SphereGeometry(0.3, 20, 14), M.oro, g, 0, 1.6, 0); });
    if (A) { cofia(18.7, 0.52, 4.8, 0.4); alto = 23.5; for (const [x, zz, a] of LAT(2, 1.05)) { const l = lateral(x, zz, 'Dos cohetes laterales', a); cil(l, 0.5, 0, 9.4, M.blanco); torno(l, punta(0.5), M.negro, 9.4); tob(l, 0.42); boca(l, 0.55, 14); } }
    else cofia(18.7, 0.42, 3.3, 0.4);
  }
  if (id === 'pslv' || id === 'gslv') {
    const P = id === 'pslv', a = etapa(0, '1.ª etapa: 139 toneladas de combustible sólido');
    cil(a, 1.4, 0, 20, M.blanco); for (const y of [3.4, 6.8, 10.2, 13.6]) cil(a, 1.41, y, 0.14, M.gris); cil(a, 1.415, 18.2, 1.8, M.negro); tob(a, 1.1); boca(a, 1.5, 34);
    const b = etapa(20, '2.ª etapa: motor Vikas, líquido'); cil(b, 1.4, 0, 1.4, M.reja); cil(b, 1.4, 1.4, P ? 10.4 : 9.2, M.blanco); cil(b, 1.41, P ? 11.0 : 9.8, 0.8, M.negro); boca(b, 1.0, 20);
    if (P) {
      const c = etapa(31.8, '3.ª etapa: sólida, la que falló en 2025 y 2026'); cil(c, 1.4, 0, 1.2, M.negro, 1.0); cil(c, 1.0, 1.2, 2.8, M.hueso); boca(c, 0.7, 14);
      carga(35.8, '4.ª etapa y satélites', g => { cil(g, 0.67, 0, 2.6, M.oro); mesh(new THREE.BoxGeometry(1.5, 2.2, 1.5), M.gris, g, 0, 3.9, 0); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.06, 1.9, 1.2), M.panel, g, s * 0.82, 3.9, 0); });
      cofia(35.8, 1.6, 8.6, 1.0); alto = 44.4;
      for (const [x, z, an] of LAT(6, 1.95)) { const l = lateral(x, z, 'Seis cohetes laterales', an); cil(l, 0.5, 0, 12, M.oliva); torno(l, punta(0.5), M.blanco, 12); tob(l, 0.42); boca(l, 0.6, 18); }
    } else {
      const c = etapa(31.6, '3.ª etapa: hidrógeno y oxígeno a −250 °C'); cil(c, 1.4, 0, 1.4, M.negro); cil(c, 1.4, 1.4, 8.4, M.hueso); boca(c, 0.8, 16);
      carga(41.4, 'Satélite', g => { mesh(new THREE.BoxGeometry(2, 3, 2), M.oro, g, 0, 2.4, 0); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.08, 2.6, 1.7), M.panel, g, s * 1.1, 2.4, 0); });
      cofia(41.4, 2.0, 10.3, 1.4); alto = 51.7;
      for (const [x, z, an] of LAT(4, 2.6, Math.PI / 4)) { const l = lateral(x, z, 'Cuatro laterales líquidos, con motor Vikas', an); cil(l, 1.05, 0, 17, M.blanco); cil(l, 1.06, 1.2, 0.9, M.negro); torno(l, punta(1.05), M.blanco, 17); tob(l, 0.85); boca(l, 1.1, 26); }
    }
  }
  if (id === 'lvm3') {
    const a = etapa(0.6, 'Núcleo L110: dos motores Vikas'); cil(a, 2, 0, 19.6, M.blanco); cil(a, 2.01, 9.4, 0.4, M.gris); cil(a, 2.015, 17.6, 2, M.negro); for (const s of [-1, 1]) tob(a, 0.85, 0, s * 0.95); boca(a, 1.5, 30);
    const c = etapa(20.2, 'Etapa C25: hidrógeno y oxígeno a −250 °C'); cil(c, 2, 0, 1.8, M.reja); cil(c, 2, 1.8, 10.2, M.blanco); cil(c, 2.01, 10.6, 0.7, M.negro); boca(c, 1.1, 24);
    carga(32.4, 'Chandrayaan‑3: propulsión, módulo Vikram y rover', g => { mesh(new THREE.BoxGeometry(2.3, 2.2, 2.3), M.oro, g, 0, 1.8, 0); mesh(new THREE.BoxGeometry(0.08, 2, 1.8), M.panel, g, 1.24, 1.8, 0); mesh(new THREE.BoxGeometry(1.7, 1.2, 1.7), M.oro, g, 0, 4.1, 0);
      for (const [x, z] of LAT(4, 1.45, Math.PI / 4)) { const p = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), M.gris, g, x, 3.7, z); p.rotation.set(z * 0.28, 0, -x * 0.28); } mesh(new THREE.BoxGeometry(1.3, 0.05, 1.3), M.panel, g, 0, 4.76, 0); });
    cofia(32.4, 2.5, 11.1, 2.0); alto = 43.5;
    for (const s of [-1, 1]) { const l = lateral(s * 3.75, 0, 'Dos S200: 205 toneladas de combustible sólido cada uno', s > 0 ? 0 : Math.PI); cil(l, 1.6, 0, 21, M.blanco); for (const y of [2.2, 10.4, 18.4]) cil(l, 1.61, y, 0.2, M.gris); cil(l, 1.615, 0.2, 1.4, M.negro); torno(l, punta(1.6), M.blanco, 21); tob(l, 1.35); boca(l, 1.9, 44); }
  }
  if (id === 'sslv') {
    const a = etapa(0, '1.ª etapa: sólida'); cil(a, 1, 0, 17, M.blanco); cil(a, 1.01, 15.4, 1.6, M.negro); cil(a, 1.01, 4, 0.2, M.gris); tob(a, 0.8); boca(a, 1.1, 24);
    const b = etapa(17, '2.ª etapa: sólida'); cil(b, 1, 0, 1, M.reja); cil(b, 1, 1, 3.6, M.blanco); boca(b, 0.7, 12);
    const c = etapa(21.6, '3.ª etapa: sólida'); cil(c, 1, 0, 3.8, M.blanco); cil(c, 1.01, 3.2, 0.5, M.negro); boca(c, 0.6, 10);
    carga(25.4, 'Etapa final de precisión y satélites', g => { cil(g, 0.8, 0, 0.9, M.oro); mesh(new THREE.BoxGeometry(1, 1.5, 1), M.gris, g, 0, 1.8, 0); }); cofia(25.4, 1.25, 8.6, 1.0); alto = 34;
  }
  if (id === 'vikram1') {
    const a = etapa(0, '1.ª etapa: sólida, de fibra de carbono'); cil(a, 0.85, 0, 10.4, M.carbono); cil(a, 0.86, 9.6, 0.5, M.blanco); tob(a, 0.7); boca(a, 0.9, 18);
    const b = etapa(10.4, '2.ª etapa'); cil(b, 0.85, 0, 0.7, M.reja); cil(b, 0.85, 0.7, 3.6, M.carbono); boca(b, 0.6, 11);
    const c = etapa(14.7, '3.ª etapa'); cil(c, 0.85, 0, 2, M.carbono, 0.7); boca(c, 0.45, 8);
    carga(16.7, 'Etapa final y satélites', g => { cil(g, 0.5, 0, 0.8, M.oro); mesh(new THREE.BoxGeometry(0.7, 1, 0.7), M.gris, g, 0, 1.5, 0); }); cofia(16.7, 0.86, 5.3, 0.7);
  }
  return { pila, alto, partes, bocas };
}
