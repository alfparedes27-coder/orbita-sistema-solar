/* Compara las posiciones del mapa principal con las del Observatorio de París (servicio Miriade del IMCCE, teorías INPOP y NOE).
   Idea F5 (31 dic 2026): así se habría visto antes que las lunas de Júpiter estaban corridas.
   Saca las funciones de index.html (las mismas que usa la página), pide a París las posiciones vistas desde el centro de la Tierra
   y mide la diferencia: en los planetas, grados en el cielo; en las lunas, grados de su propia órbita.
   Uso: node tools/comparar-paris.mjs [salida.json]   Sale con código 1 si algo pasa su límite. */
import fs from 'fs'; import { createRequire } from 'module';
const ASTRO = createRequire(import.meta.url)('../vendor/astronomy-engine/astronomy.browser.min.js');
const s = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const c = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('No encuentro en index.html: ' + a); return s.slice(i, j); };
export const M = new Function('ASTRO', `const DEG=Math.PI/180,TAU=2*Math.PI,J2000=2451545,OBL=23.4392911*DEG,AU_KM=149597870.7,K_GAUSS=.01720209895,MU=K_GAUSS**2,flybyOverride=()=>null,dateOf=j=>new Date((j-2440587.5)*864e5);
const ROT_EQJ_ECL=ASTRO.Rotation_EQJ_ECL(),moonDispDist=()=>1;let moonMemoT=NaN,moonMemoV=null;` + c('const V = {', '/* ====') + c('function solveKepler', '// curva de la órbita') + c('const PLANETS = [', '// Naves: vectores')
  + `const bodies=[...PLANETS,...SMALL],byId={};PLANETS.forEach((b,i)=>b.index=i);for(const b of bodies)byId[b.id]=b;for(const m of MOONS)m.parentBody=byId[m.parent];`
  + c('function moonGeo(t){', 'function moonMeeus') + c('const POLE = {}, NODE', '// órbita alargada (Chandra)') + c('const VSOP = {', 'const gmst') + c('function moonRel(', '/* ====') + `return {V,PLANETS,SMALL,MOONS,byId,planetPos,plutoPos:typeof plutonPos==='function'?plutonPos:t=>posSmall(byId.pluton.el,t),moonRel,AU_KM,DEG,OBL};`)(ASTRO);
const { V, DEG, OBL } = M;
const P = { mercurio:'Mercury', venus:'Venus', marte:'Mars', jupiter:'Jupiter', saturno:'Saturn', urano:'Uranus', neptuno:'Neptune', pluton:'Pluto' };
const L = { fobos:'Phobos', deimos:'Deimos', metis:'Metis', adrastea:'Adrastea', amaltea:'Amalthea', tebe:'Thebe', io:'Io', europa:'Europa', ganimedes:'Ganymede', calisto:'Callisto', mimas:'Mimas', encelado:'Enceladus', tetis:'Tethys', dione:'Dione', rea:'Rhea', titan:'Titan', japeto:'Iapetus', miranda:'Miranda', ariel:'Ariel', umbriel:'Umbriel', titania:'Titania', oberon:'Oberon', triton:'Triton' };
const LIM = { planeta:.02, pluton:.1, io:1, europa:1, ganimedes:1, calisto:1, luna:12 };   // grados
const ec2eq = v => [v[0], v[1]*Math.cos(OBL) - v[2]*Math.sin(OBL), v[1]*Math.sin(OBL) + v[2]*Math.cos(OBL)];
const pos = (id, t) => id === 'pluton' ? M.plutoPos(t) : M.planetPos(M.byId[id], t);
function vista(id, t, luna){ const E = pos('tierra', t); let lt = 0, v; for (let k = 0; k < 4; k++){ v = V.sub(luna ? V.add(pos(id, t - lt), M.moonRel(luna, t - lt, true)) : pos(id, t - lt), E); lt = V.len(v)*499.004784/86400; } return ec2eq(v); }
const num = (x, h) => { if (typeof x === 'number') return x; const m = String(x).trim().match(/^([+-]?)(\d+)[ :](\d+)[ :]([\d.]+)$/); return m ? (m[1] === '-' ? -1 : 1)*(+m[2] + m[3]/60 + m[4]/3600)*(h ? 15 : 1) : +x; };
const uv = (ra, de) => [Math.cos(de*DEG)*Math.cos(ra*DEG), Math.cos(de*DEG)*Math.sin(ra*DEG), Math.sin(de*DEG)];
const espera = ms => new Promise(r => setTimeout(r, ms));
async function paris(n, jd, nbd, paso){
  const u = `https://ssp.imcce.fr/webservices/miriade/api/ephemcc.php?-name=${encodeURIComponent(n)}&-ep=${jd}&-nbd=${nbd}&-step=${paso}d&-tscale=UTC&-observer=500&-theory=INPOP&-teph=1&-tcoor=1&-rplane=1&-mime=json&-output=--jd&-from=Orbita`;
  for (let k = 0; ; k++) try { const r = await fetch(u, { signal:AbortSignal.timeout(60000) }), t = await r.text(); const j = JSON.parse(t); if (!j.data?.length) throw Error(t.slice(0, 200)); return j.data.map(d => { const g = k => d[Object.keys(d).find(x => x.toLowerCase() === k)]; return { u:uv(num(g('ra'), true), num(g('dec'))), d:+(g('dobs') ?? g('dg') ?? g('distance')) }; }); }
    catch (e){ if (k >= 2) return { error:String(e.message || e).slice(0, 200) }; await espera(4000); }
}
if (process.argv[1]?.endsWith('comparar-paris.mjs')){
  const hoy = Math.floor(Date.now()/864e5 + 2440587.5) + .5, N = 6, PASO = 61, F = Array.from({ length:N }, (_, i) => hoy + i*PASO), R = [], pl = {};
  for (const [id, n] of Object.entries(P)){ const q = await paris((id === 'pluton' ? 'dp:' : 'p:') + n, hoy, N, PASO); await espera(400); if (q.error){ R.push({ id, error:q.error }); continue; } pl[id] = q;
    const e = q.map((x, i) => Math.acos(Math.min(1, V.dot(V.norm(vista(id, F[i])), x.u)))/DEG), m = Math.max(...e), lim = LIM[id] || LIM.planeta; R.push({ id, dif:+m.toFixed(5), lim, bien:m <= lim }); }
  for (const [id, n] of Object.entries(L)){ const l = M.MOONS.find(m => m.id === id), q = await paris('s:' + n, hoy, N, PASO); await espera(400); if (q.error || !pl[l.parent]){ R.push({ id, error:q.error || 'sin planeta' }); continue; }
    const e = q.map((x, i) => { const a = V.norm(vista(l.parent, F[i])), b = V.norm(vista(l.parent, F[i], l)), z = pl[l.parent][i], d = V.sub(V.sub(b, a), V.sub(x.u, z.u)), D = V.len(vista(l.parent, F[i])); return V.len(d)*D/(l.a/M.AU_KM)/DEG; }), m = Math.max(...e), lim = LIM[id] || LIM.luna;
    R.push({ id, dif:+m.toFixed(2), lim, bien:m <= lim }); }
  const mal = R.filter(r => r.bien === false), err = R.filter(r => r.error); for (const r of R) console.log(r.error ? `?  ${r.id}: ${r.error}` : `${r.bien ? 'ok' : 'MAL'} ${r.id}: ${r.dif}° (límite ${r.lim}°)`);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ fecha:new Date().toISOString().slice(0, 10), fuente:'IMCCE, Observatorio de París · Miriade (INPOP)', desde:hoy, fechas:N, cadaDias:PASO, resultados:R }, null, 1) + '\n');
  if (mal.length || err.length > 12) process.exitCode = 1;
}
