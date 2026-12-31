#!/usr/bin/env node
// Sombras de las lunas de Galileo sobre Júpiter que se pueden ver de noche desde Guayaquil (idea 589).
// Posiciones: Astronomy Engine (JupiterMoons, teoría de Lieske). Júpiter como esfera de 69 911 km (radio medio): la entrada y la salida pueden variar un par de minutos.
// La sombra cuenta si cae sobre el disco del lado que mira a la Tierra. «Se ve»: Júpiter a más de 15° de altura y el Sol a menos de −12° en Guayaquil.
// Sale en simulaciones/jupiter/sombras/eventos.json. Uso: node tools/hornear_sombras_jupiter.mjs [año]   (AE=<carpeta node_modules/> si hace falta)
import { createRequire } from 'node:module'; import { writeFileSync, mkdirSync } from 'node:fs'; import { dirname, resolve, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), A = createRequire(process.env.AE || import.meta.url)('astronomy-engine');
const KM = 149597870.7, RJ = 69911, LUNAS = [['io', 'Ío'], ['europa', 'Europa'], ['ganymede', 'Ganimedes'], ['callisto', 'Calisto']], GYE = new A.Observer(-2.19, -79.89, 10);
const anio = +(process.argv[2] || 2027), ini = Date.UTC(anio, 0, 1), fin = Date.UTC(anio + 1, 0, 1), paso = 60e3;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], len = a => Math.hypot(...a), mul = (a, k) => a.map(x => x*k);
function sombra(ms){ const t = A.MakeTime(new Date(ms)), J = A.GeoVector(A.Body.Jupiter, t, true), dE = len([J.x, J.y, J.z]), tl = A.MakeTime(new Date(ms - dE*499.004784*1000)), M = A.JupiterMoons(tl), H = A.HelioVector(A.Body.Jupiter, tl);
  const s = mul([H.x, H.y, H.z], -1/len([H.x, H.y, H.z])), e = mul([J.x, J.y, J.z], -1/dE);   // del centro de Júpiter hacia el Sol y hacia la Tierra
  return LUNAS.map(([k]) => { const m = [M[k].x*KM, M[k].y*KM, M[k].z*KM], al = dot(m, s); if (al <= 0) return null; const perp = sub(m, mul(s, al)), d = len(perp); if (d >= RJ) return null;
    const q = sub(m, mul(s, al - Math.sqrt(RJ*RJ - d*d))); return dot(q, e) > 0 ? q : null; }); }
const alt = (b, ms) => { const t = A.MakeTime(new Date(ms)), eq = A.Equator(b, t, GYE, true, true); return A.Horizon(t, GYE, eq.ra, eq.dec, 'normal').altitude; };
const evs = [], abiertos = {};
for (let ms = ini; ms < fin; ms += paso){ const S = sombra(ms); S.forEach((q, i) => { if (q){ const o = abiertos[i] ||= { l:i, ini:ms }; o.fin = ms; } else if (abiertos[i]){ evs.push(abiertos[i]); delete abiertos[i]; } }); }
const out = [];
for (const v of evs){ let vi = null, vf = null, mj = -90; for (let ms = v.ini; ms <= v.fin; ms += 5*60e3){ const aj = alt(A.Body.Jupiter, ms), as = alt(A.Body.Sun, ms); if (aj > 15 && as < -12){ vi ??= ms; vf = ms; mj = Math.max(mj, aj); } }
  if (vi) out.push({ l:v.l, ini:new Date(v.ini).toISOString().slice(0, 16), fin:new Date(v.fin).toISOString().slice(0, 16), vi:new Date(vi).toISOString().slice(0, 16), vf:new Date(vf).toISOString().slice(0, 16), alt:Math.round(mj) }); }
const dir = join(RAIZ, 'simulaciones/jupiter/sombras'); mkdirSync(dir, { recursive:true });
writeFileSync(join(dir, 'eventos.json'), JSON.stringify({ nota:`Hecho con tools/hornear_sombras_jupiter.mjs (Astronomy Engine) para ${anio}. Horas en UTC. l: 0 Ío, 1 Europa, 2 Ganimedes, 3 Calisto. ini y fin: la sombra sobre el disco. vi y vf: la parte que se ve desde Guayaquil (Júpiter a más de 15°, Sol a menos de −12°). alt: altura máxima de Júpiter en ese rato. Puede variar un par de minutos.`, lunas:LUNAS.map(l => l[1]), eventos:out }));
console.log(evs.length, 'sombras en el año,', out.length, 'visibles desde Guayaquil');
