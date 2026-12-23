// Hornea el «collar» de Shoemaker-Levy 9 para la pestaña 2 de simulaciones/cometas/shoemaker-levy-9/.
// Rompe el cometa con la misma física de la pestaña 1 (400 piedras, 0,5 g/cm³, 1,5 km, pasada real de 1992)
// y guarda dónde quedó cada piedra 3 días después. La página sigue cada piedra hasta 1994.
// Uso (desde la raíz): node tools/hornear_sl9.mjs
import { writeFileSync } from 'node:fs';
import * as F from '../simulaciones/cometas/shoemaker-levy-9/fisica.js';
const p = F.pasada1992(), pl = F.planoDe(p.s), cen = F.centroKepler(pl, p.r), t0 = .5*86400, DIAS = 3;
const C = new F.Cometa({ N:400, rho:500, centro:(t) => cen(t, t0) });
while (C.t < t0 + DIAS*86400) C.paso();
const com = F.integra(p.J, p.s, DIAS*86400, {}).s, P = C.pedazos();
const d = Array.from({ length:C.n }, (_, i) => [...[0, 1, 2].map(k => +(C.x[i*3 + k]/1e3).toFixed(4)), ...[0, 1, 2].map(k => +(C.v[i*3 + k]/1e3).toExponential(6)), P.grupo[i]]);
writeFileSync(new URL('../simulaciones/cometas/shoemaker-levy-9/collar.json', import.meta.url), JSON.stringify({ nota:'Hecho con tools/hornear_sl9.mjs', J:p.J + DIAS, com:Array.from(com), pedazos:P.pedazos, d }));
console.log('perijove', F.fecha(p.J).toISOString(), Math.round(p.r), 'km; pedazos', P.pedazos, 'largo', Math.round(P.largo/1e3), 'km');
