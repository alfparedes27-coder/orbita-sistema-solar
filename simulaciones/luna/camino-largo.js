// El camino largo a la Luna (transferencia «balística» o de baja energía), en esquema. Lo usan luna/hiten, luna/capstone y luna/danuri.
// Vista desde arriba, con el Sol siempre a la derecha (marco que gira con la Tierra alrededor del Sol). 1 unidad = 10 000 km.
// La forma es un dibujo: la nave se aleja mucho más allá de la Luna, el Sol la frena y la devuelve, y llega despacio a la Luna sin gastar casi nada.
import { THREE, V, mundo, linea, punto } from '../comun/sondas.js';
const PI = Math.PI, RL = 38.4;
export function caminoLargo(S, { sol = true } = {}){
  const ti = mundo('tierra-dia.webp', 1.2, { seg:48 }); S.add(ti);
  const lu = mundo('luna.webp', .6, { seg:32 }); S.add(lu);
  S.add(linea(Array.from({ length:129 }, (_, k) => V(Math.cos(k/128*2*PI)*RL, 0, Math.sin(k/128*2*PI)*RL)), 0x9a9fb3, .3));
  const fin = -.55;   // ángulo donde se encuentran la nave y la Luna
  const C = new THREE.CatmullRomCurve3([V(1.4, 0, .4), V(12, 0, 8), V(45, 0, 34), V(95, 0, 52), V(140, 0, 30), V(150, 0, -8), V(125, 0, -40), V(80, 0, -48), V(Math.cos(fin)*RL + 6, 0, Math.sin(fin)*RL - 2), V(Math.cos(fin)*RL, 0, Math.sin(fin)*RL)]);
  const largo = linea(C.getPoints(400), 0xffb547, .75); S.add(largo);
  const D = new THREE.QuadraticBezierCurve3(V(1.4, 0, .4), V(20, 0, -30), V(Math.cos(fin)*RL, 0, Math.sin(fin)*RL));
  const corto = linea(D.getPoints(80), 0x7fd8ff, .6, .8); S.add(corto);
  if (sol){ const s = punto(0xffe9b0, 6, true); s.position.set(240, 0, 0); S.add(s); }
  const nave = punto(0xffffff, 5, true); S.add(nave);
  // u de 0 a 1: avance; directo = el camino corto de unos 3 días
  function avanza(u, directo){ const p = (directo ? D : C).getPoint(Math.min(1, u)); nave.position.copy(p); const ul = directo ? u : u; const a = fin - (1 - ul)*(directo ? .7 : 2*PI*3.3); lu.position.set(Math.cos(a)*RL, 0, Math.sin(a)*RL); largo.material.opacity = directo ? .2 : .75; corto.material.opacity = directo ? .9 : .3; }
  return { ti, lu, nave, avanza, etq:[['Tierra', '', V(0, 3, 0), null, 0], ['Luna', '', () => lu.position.clone().add(V(0, 3, 0)), null, 0], ['Sol →', 'mucho más lejos', V(225, 8, 0), null, 0]] };
}
