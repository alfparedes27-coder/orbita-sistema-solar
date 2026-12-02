// Cohetes y naves soviéticas a Venus, en metros. Los usan simulaciones/venus/ y el Baikonur 3D.
// Medidas generales de los cohetes: Molniya‑M (8K78M) 43,4 m; Protón‑K con Bloque D ≈ 57 m y 7,4 m de ancho.
// Las naves son modelos aproximados hechos a partir de fotos y dibujos de NPO Lavochkin: forma y tamaño general, no planos exactos.

export function materiales(THREE) {
  const std = (color, rough = 0.6, metal = 0.15, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  return {
    gris: std(0xd9dcd8), verde: std(0x5d6a58, 0.7, 0.1), blanco: std(0xf2f3f1, 0.45, 0.05), oscuro: std(0x2b2e31, 0.6, 0.5),
    acero: std(0x9aa0a6, 0.4, 0.7), tobera: std(0x3a3532, 0.5, 0.6), oro: std(0xc8a24a, 0.35, 0.8), panel: std(0x1d2a4a, 0.35, 0.4),
    plata: std(0xc9ccd2, 0.3, 0.8), crema: std(0xe9e2cf, 0.55, 0.1), rejilla: std(0x2b2e31, 0.6, 0.5, { wireframe: true }),
  };
}

const lathe = (THREE, pts, seg = 40) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
function adder(THREE, g) {
  return (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
}

/* Molniya‑M (8K78M): la familia del R‑7 de Gagarin con dos etapas más arriba.
   Núcleo (bloque A) + 4 laterales cónicos, 3.ª etapa (bloque I) y, bajo la cofia, el bloque L que enciende ya en órbita para salir hacia Venus. */
export function makeMolniya(THREE, M, nave) {
  const g = new THREE.Group(), add = adder(THREE, g);
  add(lathe(THREE, [[1.0, 0], [1.03, 2], [1.15, 8], [1.35, 16], [1.47, 21], [1.475, 28], [0, 28]]), M.gris);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, b = new THREE.Group();
    b.add(new THREE.Mesh(lathe(THREE, [[1.34, 0], [1.3, 4], [1.05, 10], [0.72, 15], [0.42, 18.6], [0, 19.6]]), M.gris));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 1.2, 40, 1, true), M.verde); band.position.y = 3; b.add(band);
    b.position.set(Math.cos(a) * 2.25, 0, Math.sin(a) * 2.25); b.rotation.set(Math.sin(a) * 0.035, 0, -Math.cos(a) * 0.035);
    b.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.add(b);
  }
  // 4 + 4 toberas abajo de cada bloque (RD‑107 / RD‑108)
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.22, 0.35, 0.9, 16), M.tobera, Math.cos(i * Math.PI / 2) * 0.45, -0.45, Math.sin(i * Math.PI / 2) * 0.45);
  add(new THREE.CylinderGeometry(1.33, 1.42, 1.3, 16, 1, true), M.rejilla, 0, 28.65);       // celosía
  add(new THREE.CylinderGeometry(1.33, 1.33, 7.2, 40), M.gris, 0, 29.3 + 3.6);            // bloque I
  add(new THREE.CylinderGeometry(1.36, 1.36, 0.5, 40), M.verde, 0, 36.7);
  add(lathe(THREE, [[1.38, 0], [1.38, 3.6], [1.2, 5.0], [0.75, 6.0], [0.3, 6.5], [0, 6.7]]), M.blanco, 0, 36.7); // cofia con el bloque L y la nave
  if (nave) { const n = makeVenera(THREE, M, nave); n.scale.setScalar(0.62); n.position.y = 38.6; n.visible = false; n.name = 'carga'; g.add(n); }
  g.userData = { alto: 43.4, nombre: 'Molniya‑M' };
  return g;
}

/* Protón‑K con Bloque D (8K82K): 1.ª etapa con un tanque central de oxidante y 6 tanques de combustible alrededor,
   cada uno con su motor RD‑253; 2.ª y 3.ª etapas de 4,15 m; el Bloque D y la nave van bajo la cofia. */
export function makeProton(THREE, M, nave) {
  const g = new THREE.Group(), add = adder(THREE, g);
  add(new THREE.CylinderGeometry(2.075, 2.075, 20.5, 48), M.blanco, 0, 0.5 + 10.25);
  add(new THREE.SphereGeometry(2.075, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.blanco, 0, 21);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, x = Math.cos(a) * 2.875, z = Math.sin(a) * 2.875;
    add(new THREE.CylinderGeometry(0.8, 0.8, 18.2, 28), M.blanco, x, 1.0 + 9.1, z);
    add(new THREE.SphereGeometry(0.8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.blanco, x, 19.2, z);
    add(new THREE.CylinderGeometry(0.82, 0.82, 0.8, 28), M.oscuro, x, 1.4, z);
    add(new THREE.CylinderGeometry(0.35, 0.6, 1.4, 20), M.tobera, x, 0.1, z);                 // RD‑253
  }
  add(new THREE.CylinderGeometry(2.075, 2.075, 1.2, 16, 1, true), M.rejilla, 0, 21.6);       // armazón abierto entre etapas
  add(new THREE.CylinderGeometry(2.075, 2.075, 13.3, 48), M.blanco, 0, 22.2 + 6.65);        // 2.ª etapa
  add(new THREE.CylinderGeometry(2.09, 2.09, 0.6, 48), M.oscuro, 0, 35.5);
  add(new THREE.CylinderGeometry(2.075, 2.075, 6.0, 48), M.blanco, 0, 35.8 + 3.0);          // 3.ª etapa
  add(new THREE.CylinderGeometry(2.09, 2.09, 0.5, 48), M.oscuro, 0, 42.0);
  add(lathe(THREE, [[2.2, 0], [2.2, 9.5], [1.85, 11.6], [1.1, 13.6], [0.35, 14.8], [0, 15.0]]), M.blanco, 0, 42.2); // cofia: Bloque D + nave
  if (nave) { const n = makeVenera(THREE, M, nave); n.position.y = 47.0; n.visible = false; n.name = 'carga'; g.add(n); }
  g.userData = { alto: 57.2, nombre: 'Protón‑K / Bloque D' };
  return g;
}

/* Naves (modelos aproximados):
   3MV  · Venera 3 a 8: compartimento orbital cilíndrico, 2 paneles solares, antena parabólica y cápsula esférica de ~1 m abajo.
   4V1  · Venera 9 a 14: plataforma con tanque toroidal, 2 paneles grandes y, encima, la esfera de 2,4 m que protege al módulo de aterrizaje.
   4V2  · Venera 15 y 16: misma plataforma, sin módulo de aterrizaje; antena de radar de 6 × 1,4 m.
   5VK  · Vega 1 y 2: como la 4V1, con paneles más grandes y escudos contra el polvo del cometa Halley. */
export function makeVenera(THREE, M, tipo) {
  const g = new THREE.Group(), add = adder(THREE, g);
  const panel = (w, h, x, y, rotZ = 0) => {
    const p = new THREE.Group();
    const cells = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, h), M.panel); p.add(cells);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.03, h + 0.06), M.plata); frame.position.y = -0.03; p.add(frame);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, Math.abs(x) - w / 2, 8), M.plata); arm.rotation.z = Math.PI / 2; arm.position.x = -Math.sign(x) * (Math.abs(x) - w / 2) / 2 - Math.sign(x) * w / 2; p.add(arm);
    p.position.set(x, y, 0); p.rotation.z = rotZ; p.traverse(o => o.castShadow = true); g.add(p); return p;
  };
  const dish = (r, x, y, z, look) => {   // paraboloide de radio r que mira hacia «look»
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * r; pts.push([u, u * u / (1.6 * r)]); }
    const d = new THREE.Mesh(lathe(THREE, pts, 36), new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.35, metalness: 0.6, side: THREE.DoubleSide }));
    const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, r * 0.5, 6), M.plata); feed.position.y = r * 0.25; d.add(feed);
    d.position.set(x, y, z); d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...look).normalize());
    d.castShadow = true; g.add(d); return d;
  };
  if (tipo === '3MV') {
    add(new THREE.CylinderGeometry(0.55, 0.55, 2.0, 32), M.oro, 0, 1.6);
    add(new THREE.SphereGeometry(0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.plata, 0, 2.6);
    add(new THREE.CylinderGeometry(0.35, 0.55, 0.4, 24), M.oscuro, 0, 0.4);
    add(new THREE.SphereGeometry(0.5, 32, 20), M.crema, 0, -0.2);                             // cápsula de descenso (~1 m)
    panel(1.25, 0.95, 1.4, 1.9); panel(1.25, 0.95, -1.4, 1.9);
    dish(0.55, 0, 2.6, -0.62, [0, 0.2, -1]);
    add(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6), M.plata, 0.4, 3.4, 0.3);
    g.userData = { alto: 3.6, nombre: 'Venera (3MV)' };
  } else {
    // plataforma común 4V1 / 4V2 / 5VK
    add(new THREE.TorusGeometry(0.9, 0.35, 16, 40), M.oro, 0, 1.0).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.75, 0.75, 1.6, 32), M.oro, 0, 1.6);
    add(new THREE.CylinderGeometry(0.4, 0.75, 0.6, 24), M.oscuro, 0, 0.3);
    add(new THREE.CylinderGeometry(0.25, 0.4, 0.6, 16), M.tobera, 0, -0.2);
    const span = tipo === '5VK' ? 2.9 : 2.3;
    panel(span, 1.35, span / 2 + 1.0, 1.6); panel(span, 1.35, -(span / 2 + 1.0), 1.6);
    if (tipo === '4V2') {
      add(new THREE.CylinderGeometry(0.7, 0.75, 1.4, 32), M.oro, 0, 3.1);
      // radar de apertura sintética: antena de cilindro parabólico de 6 × 1,4 m, de lado
      const rad = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 6.0, 32, 1, true, -0.8, 1.6), M.plata);
      rad.rotation.z = Math.PI / 2; rad.position.set(0, 4.3, 0.9); rad.rotation.y = 0; g.add(rad);
      dish(0.5, 0, 4.0, -0.9, [0, 0.3, -1]);
    } else {
      add(new THREE.CylinderGeometry(0.65, 0.75, 0.5, 32), M.oscuro, 0, 2.6);
      add(new THREE.SphereGeometry(1.2, 40, 24), M.crema, 0, 4.0);                              // escudo esférico del módulo de aterrizaje (2,4 m)
      add(new THREE.TorusGeometry(1.21, 0.05, 8, 60), M.plata, 0, 4.0).rotation.x = Math.PI / 2;
      dish(0.6, 0, 2.0, -1.0, [0, 0.2, -1]);
      if (tipo === '5VK') { for (const k of [-1, 1]) add(new THREE.BoxGeometry(0.06, 1.1, 1.3), M.plata, k * 0.95, 2.2, 0.6); }
    }
    g.userData = { alto: tipo === '4V2' ? 5.0 : 5.3, nombre: { '4V1': 'Venera (4V‑1)', '4V2': 'Venera (4V‑2, radar)', '5VK': 'Vega (5VK)' }[tipo] };
  }
  return g;
}
