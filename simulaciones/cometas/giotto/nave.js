// Giotto en 3D (metros): cilindro de ≈ 2 m con celdas solares, escudo doble adelante (+x) y antena atrás. Gira sobre x a 15 vueltas por minuto.
import * as THREE from 'three';
export function giottoNave(){
  const std = (c, r = .5, me = .3, o = {}) => new THREE.MeshStandardMaterial({ color:c, roughness:r, metalness:me, side:THREE.DoubleSide, ...o }), M = { alu:std(0xd6dade, .3, .85), kev:std(0xc9a94e, .7, .1), neg:std(0x1b1d21, .6, .4), bla:std(0xe9e7e0, .55, .1), oro:std(0xd3a54c, .35, .8) }, g = new THREE.Group(), rota = new THREE.Group(); g.add(rota);
  const cel = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#101a3c'; x.fillRect(0,0,1024,256); for (let i = 0; i < 48; i++) for (let j = 0; j < 14; j++){ x.fillStyle = ['#2a3f8f','#3550a8','#26397f'][(i*5 + j*3) % 3]; x.fillRect(2 + i*21.3, 2 + j*18.2, 18.5, 15.5); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return std(0xffffff, .3, .45, { map:t }); })();
  const cx = (r1, r2, a, b, m, p = rota, open = false) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, b - a, 56, 1, open).rotateZ(-Math.PI/2), m); o.position.x = (a + b)/2; o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  cx(.93, .93, -.45, .3, cel, rota, true); cx(.92, .92, -.46, -.44, M.oro); cx(.9, .9, .3, .32, M.oro); cx(.93, .93, .34, .352, M.kev); const placa = cx(.94, .94, .582, .588, M.alu); for (let i = 0; i < 12; i++){ const a = i*Math.PI/6, s = cx(.012, .012, .35, .585, M.neg); s.position.y = Math.cos(a)*.85; s.position.z = Math.sin(a)*.85; }
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .34, 20), M.neg); b.position.set(.12, 1.02, 0); rota.add(b); const v = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .02, 20), M.bla); v.position.set(.12, 1.2, 0); rota.add(v); }  // cámara HMC
  // antena: no gira con la nave, siempre mira a la Tierra
  const an = new THREE.Group(); an.position.set(-1.36, .74, 0); g.add(an); const pl = new THREE.Mesh(new THREE.SphereGeometry(1.05, 40, 12, 0, Math.PI*2, 0, .79), M.bla); pl.rotation.z = -Math.PI*.75; an.add(pl); for (let i = 0; i < 3; i++){ const a = i*2.09, s = cx(.014, .014, -1.05, -.45, M.neg, g); s.position.y = Math.cos(a)*.42; s.position.z = Math.sin(a)*.42; } cx(.3, .3, -.62, -.45, M.neg, g);
  { const t = cx(.02, .012, -1.9, -1.0, M.alu, g); t.position.y = 0; }
  g.userData = { rota, placa }; return g;
}
