#!/usr/bin/env node
// Eclipses y ocultaciones entre las lunas de Galileo (temporada 2026-27, equinoccio de Júpiter: 16 dic 2026).
// Posiciones: Astronomy Engine (JupiterMoons, teoría L1.2 de Lieske) y la Tierra y el Sol de la misma librería.
// Ocultación: vista desde la Tierra, una luna pasa delante de otra. Eclipse: la sombra de una luna cae sobre otra (vista desde el Sol).
// Precisión esperada: unos minutos en la hora y algo en lo profundo de cada evento. Sale en simulaciones/jupiter/eclipses-mutuos/eventos.json
// Uso: node tools/hornear_eclipses_jupiter.mjs   (necesita astronomy-engine 2.1.19: npm i astronomy-engine, o AE=<carpeta node_modules/>)
// Comprobado con la BAA: Ío tapa a Europa el 23 sep 2026 a las 04:29 UT durante 3,6 min; aquí sale de 04:30 a 04:33.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs'; import { dirname, resolve, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), A = createRequire(process.env.AE || import.meta.url)('astronomy-engine');
const KM = 149597870.7, LUNAS = [['io', 'Ío', 1821.6], ['europa', 'Europa', 1560.8], ['ganymede', 'Ganimedes', 2631.2], ['callisto', 'Calisto', 2410.3]];
const RSOL = 695700, GYE = new A.Observer(-2.19, -79.89, 10);
const ini = new Date('2026-09-01T00:00:00Z'), fin = new Date('2027-05-01T00:00:00Z'), paso = 60e3;   // cada minuto
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], len = a => Math.hypot(...a), mul = (a, k) => a.map(x => x*k);
// cuánto del disco de B tapa un disco A (radios en ángulo o en km, separación en lo mismo): fracción del área de B
function tapa(rA, rB, d){ if (d >= rA + rB) return 0; if (d <= Math.abs(rA - rB)) return Math.min(1, (rA*rA)/(rB*rB)); const a = rA*rA*Math.acos((d*d + rA*rA - rB*rB)/(2*d*rA)) + rB*rB*Math.acos((d*d + rB*rB - rA*rA)/(2*d*rB)) - .5*Math.sqrt((-d + rA + rB)*(d + rA - rB)*(d - rA + rB)*(d + rA + rB)); return a/(Math.PI*rB*rB); }
function estado(date){ const t = A.MakeTime(date), J = A.GeoVector(A.Body.Jupiter, t, true), dE = len([J.x, J.y, J.z]), tl = A.MakeTime(new Date(date.getTime() - dE*499.004784*1000)),
  M = A.JupiterMoons(tl), H = A.HelioVector(A.Body.Jupiter, tl);
  const pos = LUNAS.map(([k]) => [M[k].x*KM, M[k].y*KM, M[k].z*KM]), ojo = mul([J.x, J.y, J.z], KM), sol = mul([H.x, H.y, H.z], KM);
  return { pos, ojo, sol }; }
const evs = []; let abiertos = {};
for (let ms = ini.getTime(); ms < fin.getTime(); ms += paso){ const d = new Date(ms), E = estado(d);
  for (const [tipo, desde] of [['oc', E.ojo], ['ec', E.sol]]){
    const u = mul(desde, 1/len(desde));   // dirección de mirada (de la Tierra o del Sol hacia Júpiter)
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++){ if (a === b) continue;
      const pa = E.pos[a], pb = E.pos[b], ab = sub(pb, pa), al = dot(ab, u); if (al <= 0) continue;   // b está detrás de a
      const perp = len(sub(ab, mul(u, al))), rA = LUNAS[a][2], rB = LUNAS[b][2];
      let f; if (tipo === 'oc') f = tapa(rA, rB, perp); else { const pen = RSOL/len(desde)*al; f = tapa(rA + pen*.5, rB, perp); }   // eclipse: la sombra se ensancha con la distancia (penumbra); se cuenta la mitad
      const k = tipo + a + b;
      if (f > 0){ const o = abiertos[k] ||= { tipo, a, b, ini:ms, max:0, tmax:ms }; if (f > o.max){ o.max = f; o.tmax = ms; } o.fin = ms; }
      else if (abiertos[k]){ evs.push(abiertos[k]); delete abiertos[k]; } } } }
const visible = ms => { const t = A.MakeTime(new Date(ms)), j = A.Horizon(t, GYE, ...(() => { const e = A.Equator(A.Body.Jupiter, t, GYE, true, true); return [e.ra, e.dec]; })(), 'normal'), s = A.Horizon(t, GYE, ...(() => { const e = A.Equator(A.Body.Sun, t, GYE, true, true); return [e.ra, e.dec]; })(), 'normal'); return { jup:+j.altitude.toFixed(1), sol:+s.altitude.toFixed(1) }; };
// ¿la luna b está detrás de Júpiter (vista desde la Tierra) o dentro de su sombra? Entonces el evento no se puede ver
const RJ = 71492, RJP = 66854;
const tapada = (ms, b) => { const E = estado(new Date(ms)), p = E.pos[b], out = [];
  for (const [k, desde] of [['detras', E.ojo], ['sombra', E.sol]]){ const u = mul(desde, 1/len(desde)), al = dot(p, u); if (al <= 0) continue; const q = sub(p, mul(u, al)); if (Math.hypot(q[0], q[1], q[2]*RJ/RJP) < RJ) out.push(k); }
  return out.join(' y '); };
const salida = evs.filter(e => e.max > .03).map(e => { const v = visible(e.tmax), x = tapada(e.tmax, e.b); return { t:e.tipo, oculta:x || undefined, a:e.a, b:e.b, ini:new Date(e.ini).toISOString().slice(0, 16), max:new Date(e.tmax).toISOString().slice(0, 16), fin:new Date(e.fin).toISOString().slice(0, 16), min:Math.round((e.fin - e.ini)/60e3) + 1, tapa:+e.max.toFixed(2), jup:v.jup, sol:v.sol }; });
writeFileSync(join(RAIZ, 'simulaciones/jupiter/eclipses-mutuos/eventos.json'), JSON.stringify({ nota:'Hecho con tools/hornear_eclipses_jupiter.mjs (Astronomy Engine). Horas en UTC. t: oc = ocultación, ec = eclipse. a tapa (o da sombra) a b: 0 Ío, 1 Europa, 2 Ganimedes, 3 Calisto. tapa = parte del disco de b tapada en lo más hondo. jup y sol: altura en grados vistos desde Guayaquil en el momento más hondo. oculta: la luna b está detrás de Júpiter o en su sombra (no se ve).', lunas:LUNAS.map(x => x[1]), eventos:salida }));
console.log(salida.length, 'eventos'); console.log(salida.filter(e => e.ini.startsWith('2026-09-23')));
