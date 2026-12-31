/* Tres mapas de Marte y una lupa (F2 y F3, 31 dic 2026).
   - Tianwen‑1 (China): NAOC/GRAS, Liu et al. 2024; 76 m por punto. De lejos, la copia de 4096 × 2048 del sitio; de cerca, un recorte nítido de lo que
     se está mirando, que sirve el CDS de Estrasburgo (hips2fits, licencia ODbL). Si ese servidor no contesta, sigue el mapa normal.
   - Mars Express (Europa): ESA/DLR/FU Berlin, CC BY‑SA 3.0 IGO; las franjas que fotografió, con sus huecos.
   - El de siempre: Viking y otros, de la NASA. Las copias las hace tools/hornear_marte_hd.py. */
import * as THREE from 'three';
const CDS = 'https://alasky.cds.unistra.fr/hips-image-services/hips2fits?hips=CDS%2FP%2FMars%2FTianwen1-MoRIC&projection=TAN&coordsys=icrs&format=jpg';
const MAPAS = { china:['China', 'marte-tianwen.webp', 'Tianwen‑1 · NAOC/GRAS · CDS'], europa:['Europa', 'marte-hrsc.webp', 'Mars Express, franja por franja: lo negro son huecos · ESA/DLR/FU Berlin'], nasa:['NASA', 'marte.webp', 'Viking · NASA/USGS'] };
export function mapas({ scene, cam, ctl, mars, ll }){
  const G = Math.PI/180, L = new THREE.TextureLoader(), T = {}, caja = document.querySelector('.mapas'), pie = caja.querySelector('small'); let cual = 'nasa', parche = null, pedido = 0, quieto = 0, ult = new THREE.Vector3(), clave = '', falla = 0;
  const dice = t => { pie.textContent = t || MAPAS[cual][2]; };
  const lee = k => T[k] || (T[k] = new Promise((si, no) => L.load('../tex/' + MAPAS[k][1], t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; si(t); }, undefined, no)));
  const quita = () => { pedido++; if (parche){ scene.remove(parche); parche.geometry.dispose(); parche.material.map.dispose(); parche.material.dispose(); parche = null; } clave = ''; };
  const pon = async (k, callado) => { let t; try { t = await lee(k); } catch { delete T[k]; if (!callado) dice('Ese mapa no llegó.'); return false; } cual = k; quita(); mars.material.map = t; mars.material.color.setScalar(k === 'china' ? 1.45 : 1);   // el color natural es oscuro: aquí con más luz
    mars.material.needsUpdate = true; caja.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k)); dice(); return true; };
  caja.querySelectorAll('button').forEach(b => { b.onclick = () => pon(b.dataset.m); }); pon('china', true);
  /* borde suave del recorte */
  const c = document.createElement('canvas'); c.width = c.height = 128; { const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 44, 64, 64, 63); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } const borde = new THREE.CanvasTexture(c);
  function recorta(lat, lon, fov){
    const n = ++pedido, px = innerWidth < 700 ? 1024 : 1536; dice('Acercando la lupa…');
    L.load(`${CDS}&width=${px}&height=${px}&fov=${fov.toFixed(3)}&ra=${lon.toFixed(4)}&dec=${lat.toFixed(4)}`, t => {
      if (n !== pedido || cual !== 'china'){ t.dispose(); return; } t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const viejo = parche;
      /* proyección gnomónica: un cuadrado tangente al globo; cada punto baja a la esfera */
      const C = ll(lat, lon, 1), E = ll(0, lon + 90, 1), N = new THREE.Vector3().crossVectors(C, E).normalize(), S = 32, P = [], U = [], I = [], v = new THREE.Vector3(); if (N.y < 0) N.negate();
      for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++){ v.copy(C).addScaledVector(E, (i/S - .5)*fov*G).addScaledVector(N, (j/S - .5)*fov*G).normalize().multiplyScalar(1.0008); P.push(v.x, v.y, v.z); U.push(i/S, j/S); }
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++){ const a = j*(S + 1) + i, b = a + S + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
      parche = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map:t, color:new THREE.Color(1.45, 1.45, 1.45), alphaMap:borde, transparent:true, roughness:1, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2, depthWrite:false })); scene.add(parche);
      if (viejo){ scene.remove(viejo); viejo.geometry.dispose(); viejo.material.map.dispose(); viejo.material.dispose(); } const m = fov*59270/px; dice(`Lupa: ${Math.max(76, Math.round(m))} m por punto · Tianwen‑1 · CDS`);
    }, undefined, () => { if (n !== pedido) return; falla++; clave = ''; dice(falla > 1 ? 'La lupa no responde hoy. Sigue el mapa normal.' : ''); });
  }
  /* se llama en cada cuadro */
  return () => {
    if (cual !== 'china' || falla > 1) return; const d = cam.position.length(); if (d > 2.05){ if (parche) { quita(); dice(); } return; }
    if (ult.distanceTo(cam.position) > .0015){ ult.copy(cam.position); quieto = performance.now(); return; } if (performance.now() - quieto < 450) return;
    const u = cam.position.clone().normalize(), lat = Math.asin(u.y)/G, lon = ((Math.atan2(u.z, -u.x)/G) + 360) % 360, alto = 2*(d - 1)*Math.tan(cam.fov/2*G)*Math.max(1, cam.aspect)/G, fov = Math.min(55, Math.max(1.2, alto*1.45));
    const k = [lat.toFixed(1), lon.toFixed(1), fov.toFixed(1)].join(); if (k === clave) return; clave = k; recorta(lat, lon, fov);
  };
}
