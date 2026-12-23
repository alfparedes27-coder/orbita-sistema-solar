// Las cuentas del reabastecimiento, sin gráficos (se prueban en Node). Toneladas, metros y segundos.
export const LLENA = 1600, OX = 1.14, CH = .423, AREA = Math.PI*4.45**2, MEZCLA = 3.6;   // t de propelente en una nave V3; densidades en t/m³; oxígeno/metano por masa
export const TQ = { ox:{ y:3.6, h:18.2 }, ch:{ y:22.2, h:13.6 } };                        // tanques dibujados: con sus densidades caben ≈ 1 290 + 355 t
export const parte = (t) => ({ ox:t*MEZCLA/(1 + MEZCLA), ch:t/(1 + MEZCLA) });
export const alto = (t, k) => Math.max(0, t/((k === 'ox' ? OX : CH)*AREA));
// ecuación del cohete: cambio de velocidad con m0 al empezar y m1 al terminar (km/s), escape de un Raptor de vacío
export const dv = (prop, seca, carga, isp = 375) => isp*9.80665*Math.log((seca + carga + prop)/(seca + carga))/1000;
// viajes de los tanqueros: t por viaje, días entre viajes y % que se evapora cada día en el depósito
export function viajes(meta, porViaje, dias, pct){ let q = 0, n = 0; const L = [0]; while (q < meta && n < 60){ if (n) q *= Math.pow(1 - pct/100, dias); const a = q; q += porViaje; n++; L.push(Math.min(q, meta)); if (n > 1 && q <= a + .01) break; if (n > 3 && Math.abs(L[n] - L[n - 1]) < .05 && q < meta) return { n:Infinity, L, tope:q, dias:Infinity }; } return { n:q >= meta ? n : Infinity, L, tope:q, dias:(n - 1)*dias }; }
