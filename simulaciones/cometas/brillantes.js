// Piezas de las páginas de los cometas brillantes (Hale-Bopp, McNaught, ISON): el viaje alrededor del Sol con la Tierra
// (órbita parabólica, ecuación de Barker; la Tierra con Astronomy Engine) y el cometa de cerca, con sus colas.
import { THREE, $, V, num, kv, lim, linea, punto, chips, alElegir } from '../comun/sondas.js';
const AE = window.Astronomy, PI = Math.PI, D = PI/180, K = .01720209895, OBL = 23.4392911*D, DIA = 864e5;
export const fecha = (ms) => new Date(ms - 5*3600e3).toLocaleDateString('es-EC', { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' });
export function orbita({ q, i, O, w, T }){
  const I = i*D, Om = O*D, W = w*D;
  return (ms) => { const dt = (ms - T)/DIA, x0 = 3*K*Math.sqrt(1/(2*q*q*q))*dt, Y = Math.cbrt(x0/2 + Math.sqrt(x0*x0/4 + 1)), s = Y - 1/Y, nu = 2*Math.atan(s), r = q*(1 + s*s), u = W + nu;
    return { e:[r*(Math.cos(Om)*Math.cos(u) - Math.sin(Om)*Math.sin(u)*Math.cos(I)), r*(Math.sin(Om)*Math.cos(u) + Math.cos(Om)*Math.sin(u)*Math.cos(I)), r*Math.sin(u)*Math.sin(I)], r }; }; }
export const tierra = (ms) => { const h = AE.HelioVector(AE.Body.Earth, AE.MakeTime(new Date(ms))); return [h.x, h.y*Math.cos(OBL) + h.z*Math.sin(OBL), -h.y*Math.sin(OBL) + h.z*Math.cos(OBL)]; };
const aS = (e) => V(e[0], e[2], -e[1]);

/* El viaje: Sol, órbita de la Tierra, camino del cometa, fecha con barra. E = unidades por UA. */
export function viaje(S, { orb, ini, fin, hoy, E = 10, extra }){
  S.add(punto(0xffe9b0, 2.2, true));
  S.add(linea(Array.from({ length:181 }, (_, k) => aS(tierra(Date.parse('2000-01-01') + k*2.03*DIA)).multiplyScalar(E)), 0x6fa8ff, .5));
  const tramo = Array.from({ length:401 }, (_, k) => aS(orb(ini + (fin - ini)*(k/400*1.4 - .2)).e).multiplyScalar(E)); S.add(linea(tramo, 0xffb547, .55));
  const ti = punto(0x6fa8ff, .9, true), co = punto(0xffffff, .7, true); S.add(ti, co);
  const cola = new THREE.Mesh(new THREE.ConeGeometry(.35, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color:0xbfe6ff, transparent:true, opacity:.35, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide })); S.add(cola);
  const l = linea([V(), V()], 0xffffff, .4, .2); l.frustumCulled = false; S.add(l);
  let t = hoy, corre = false;
  return { mandos:`<input type="range" id="d1" min="${ini}" max="${fin}" step="3600000" value="${t}" aria-label="Fecha" style="width:100%"><button class="chip" id="p1">▶ Andar</button>`,
    liga(){ $('d1').oninput = () => { t = +$('d1').value; corre = false; }; $('p1').onclick = () => { corre = !corre; }; },
    paso(dt, s, a){ if (corre){ t += dt*(fin - ini)/40; if (t > fin) t = ini; $('d1').value = t; } $('p1').textContent = corre ? '❚❚ Pausa' : '▶ Andar';
      const c = orb(t), e = tierra(t), pc = aS(c.e).multiplyScalar(E), pe = aS(e).multiplyScalar(E); co.position.copy(pc); ti.position.copy(pe);
      const largo = lim(2.2/c.r, .3, 7)*E/10, dir = pc.clone().normalize(); cola.scale.set(E/10, largo, E/10); cola.position.copy(pc).addScaledVector(dir, largo/2); cola.quaternion.setFromUnitVectors(V(0, -1, 0), dir); cola.visible = c.r < 4;
      l.geometry.setFromPoints([pc, pe]); l.computeLineDistances();
      const g = Math.hypot(c.e[0] - e[0], c.e[1] - e[1], c.e[2] - e[2]); a.msg(fecha(t), `Del Sol: ${num(c.r, c.r < .1 ? 3 : 2)} UA${c.r < .1 ? ` (${num(c.r*149.6e6/696000, 1)} radios del Sol)` : ''}. De la Tierra: ${num(g*149.6, 0)} millones de km.${extra ? extra(t, c) : ''}`); },
    etq:[['Sol', '', V(0, 1.4, 0), null, 0], ['Tierra', '', () => ti.position.clone().add(V(0, .9, 0)), null, 0], ['Cometa', '', () => co.position.clone().add(V(0, .9, 0)), null, 0]] };
}

/* El cometa de cerca: coma, cola de polvo curva (amarillenta), cola de iones recta (azul) y, si se pide, estrías en el polvo. */
const mat = (col, k = 1) => new THREE.ShaderMaterial({ transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, uniforms:{ uK:{ value:k }, uC:{ value:new THREE.Color(col) }, uE:{ value:0 }, uT:{ value:0 } },
  vertexShader:`varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
  fragmentShader:`uniform float uK, uE, uT; uniform vec3 uC; varying vec2 vU; void main(){ float x = vU.x, y = vU.y - .5, an = .04 + .42*x;
    float a = pow(1. - x, 1.4)*exp(-pow(y/an, 2.)*2.5); if (uE > 0.) a *= .55 + .45*pow(abs(sin((y/an)*uE + x*3. + uT*.05)), 3.);
    gl_FragColor = vec4(uC*a*uK, a*uK); }` });
export function cerca(S, { estrias = 0, iones = 1, polvo = 1, curva = .35 } = {}){
  const g = new THREE.Group(); S.add(g);
  const coma = punto(0xf4f8ff, 7, true); g.add(coma);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), mat(0xcfe6ff, .9)); halo.material.fragmentShader = halo.material.fragmentShader.replace('float a = pow(1. - x, 1.4)*exp(-pow(y/an, 2.)*2.5);', 'float a = exp(-dot(vU - .5, vU - .5)*40.);'); g.add(halo);
  // cola de polvo: tira doblada en arco
  const pg = new THREE.PlaneGeometry(1, 1, 40, 1); pg.translate(.5, 0, 0); const pp = pg.attributes.position; for (let k = 0; k < pp.count; k++){ const x = pp.getX(k); pp.setY(k, pp.getY(k) + curva*x*x); } pp.needsUpdate = true;
  const pol = new THREE.Mesh(pg, mat(0xffe6b0, polvo)); pol.material.uniforms.uE.value = estrias; pol.scale.set(40, 10, 1); g.add(pol);
  const ig = new THREE.PlaneGeometry(1, 1); ig.translate(.5, 0, 0); const ion = new THREE.Mesh(ig, mat(0x6fb6ff, iones)); ion.scale.set(46, 3, 1); g.add(ion);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color:0xffd27a, transparent:true, opacity:0 })); g.add(sol);
  return { g, coma, halo, pol, ion, paso(s){ halo.quaternion.copy(S.userData.cam?.quaternion || halo.quaternion); pol.material.uniforms.uT.value = s; } };
}
export { kv, chips, alElegir };
