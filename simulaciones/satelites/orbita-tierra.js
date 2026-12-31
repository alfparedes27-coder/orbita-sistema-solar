// Una órbita alrededor de la Tierra con sus números reales (perigeo y apogeo en km, inclinación, período en minutos). La usan satelites/vanguard-1, echo-1, telstar y syncom.
// 1 unidad = 1000 km. La orientación del perigeo es aproximada; la Tierra gira a su ritmo real si se le pasa el tiempo.
import { THREE, V, mundo, linea, punto } from '../comun/sondas.js';
const PI = Math.PI, D = PI/180, RT = 6.371;
export function orbitaTierra(S, { perigeo, apogeo, inc = 0, periodo, color = 0xffb547, tierra = true, w = 0 }){
  const rp = RT + perigeo/1000, ra = RT + apogeo/1000, a = (rp + ra)/2, e = (ra - rp)/(ra + rp);
  const ti = tierra ? mundo('tierra-dia.webp', RT, { seg:96 }) : null; if (ti){ ti.rotation.z = 23.44*D*0; S.add(ti); }
  const p = (th) => { const r = a*(1 - e*e)/(1 + e*Math.cos(th)), u = th + w; return V(r*Math.cos(u), r*Math.sin(u)*Math.sin(inc*D), -r*Math.sin(u)*Math.cos(inc*D)); };
  const lin = linea(Array.from({ length:361 }, (_, k) => p(k/360*2*PI)), color, .7); S.add(lin);
  const kep = (t) => { const M = 2*PI*(t/60/periodo); let E = M; for (let i = 0; i < 30; i++) E -= (E - e*Math.sin(E) - M)/(1 - e*Math.cos(E)); return 2*Math.atan2(Math.sqrt(1 + e)*Math.sin(E/2), Math.sqrt(1 - e)*Math.cos(E/2)); };
  return { ti, lin, p, a, e, rp, ra, en:(t) => p(kep(t)), gira:(t) => { if (ti) ti.rotation.y = t/86164*2*PI; } };
}
export const RTIERRA = RT;
