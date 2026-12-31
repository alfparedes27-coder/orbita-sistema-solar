#!/usr/bin/env node
// Prueba de fluidez como en un teléfono (idea 543): abre cada página en pantalla de teléfono con el procesador 4 veces más lento
// y mide, durante unos segundos, cuánto trabajo de JavaScript y de dibujo le pide al procesador por segundo y cuántos cuadros salen.
//   node tools/fluidez.mjs [--solo texto] [--lento 4] [--seg 6] [--three carpeta] [--salida fluidez.md]
// OJO: aquí el dibujo 3D lo hace el procesador (no hay tarjeta de video), así que los cuadros por segundo salen más bajos que en un
// teléfono de verdad. Lo que sí sirve es COMPARAR páginas entre sí: las que más trabajo piden son las primeras que hay que aligerar.
// Se ordena por «solo JavaScript»: la fracción del tiempo que el procesador pasa en el código de la página. Sin tarjeta de video,
// «ocupado» (todo el trabajo, con el dibujo) sale casi siempre en 1 y no sirve para comparar; el JavaScript sí.
import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, writeFileSync } from 'node:fs'; import { join, extname, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const { chromium } = createRequire(process.env.PLAYWRIGHT_DESDE || import.meta.url)('playwright');
const TIPO = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.glb':'model/gltf-binary', '.bin':'application/octet-stream' };
const archivo = u => { let p = join(RAIZ, decodeURIComponent(u.split(/[?#]/)[0])); if (!p.startsWith(RAIZ)) return null; if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html'); return existsSync(p) ? p : null; };
const srv = createServer((q, r) => { const f = archivo(q.url); if (!f){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type':TIPO[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
const solo = arg('solo', ''), lento = +arg('lento', 4), seg = +arg('seg', 6), three = arg('three', null);
const paginas = execSync('git ls-files "*index.html"', { cwd:RAIZ }).toString().trim().split('\n').map(f => f.replace(/index\.html$/, '')).filter(p => p.includes(solo) && !/^(medidor|tools)\//.test(p));
const nav = await chromium.launch({ args:['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const res = []; let i = 0;
async function mide(p){
  const cx = await nav.newContext({ viewport:{ width:390, height:780 }, isMobile:true, hasTouch:true, deviceScaleFactor:2 }), pg = await cx.newPage();
  if (three) await pg.route(/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\//, r => r.fulfill({ path:join(three, new URL(r.request().url()).pathname.replace(/^\/npm\/three@[\d.]+\//, '')), contentType:'text/javascript', headers:{ 'access-control-allow-origin':'*' } }));
  await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  try {
    const cdp = await cx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate:lento }); await cdp.send('Performance.enable');
    await pg.goto(BASE + p + '?calidad=alta', { waitUntil:'load', timeout:90000 }); await pg.waitForTimeout(5000);   // calidad=alta: se mide la página entera, sin el modo liviano
    const met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const a = await met();
    await pg.evaluate(s => { window.__n = 0; window.__t0 = performance.now(); const f = () => { window.__n++; requestAnimationFrame(f); }; requestAnimationFrame(f); }, seg);
    await pg.waitForTimeout(seg*1000);
    const b = await met(), cuadros = await pg.evaluate(() => window.__n/((performance.now() - window.__t0)/1000));
    const dur = b.Timestamp - a.Timestamp, ocupado = (b.TaskDuration - a.TaskDuration)/dur, js = (b.ScriptDuration - a.ScriptDuration)/dur;
    res.push({ p:p || '(mapa principal)', ocupado, js, cuadros, mem:b.JSHeapUsedSize/1048576 });
  } catch (e){ res.push({ p:p || '(mapa principal)', error:String(e.message).slice(0, 120) }); }
  await cx.close(); process.stdout.write('.');
}
await Promise.all([0, 1].map(async () => { while (i < paginas.length) await mide(paginas[i++]); }));
await nav.close(); srv.close();
const ok = res.filter(r => !r.error).sort((x, y) => y.js - x.js), mal = res.filter(r => r.error);
const f = (x, d = 2) => x.toFixed(d).replace('.', ',');
let md = `# Fluidez como en un teléfono (${new Date().toISOString().slice(0, 10)})\n\nPantalla de 390 × 780, procesador ${lento} veces más lento, ${seg} s por página, ${ok.length} páginas medidas.\n` +
  `Aquí el dibujo 3D lo hace el procesador: los cuadros por segundo son más bajos que en un teléfono real. Sirve para comparar páginas, no como cifra absoluta. Ordenadas por «solo JavaScript», la parte que más depende del código de cada página.\n\n` +
  `| # | Página | ocupado | solo JavaScript | cuadros/s | memoria (MB) |\n|---|---|---|---|---|---|\n` + ok.map((r, k) => `| ${k + 1} | ${r.p} | ${f(r.ocupado)} | ${f(r.js)} | ${f(r.cuadros, 1)} | ${Math.round(r.mem)} |`).join('\n') +
  (mal.length ? `\n\n## No se pudieron medir\n\n` + mal.map(r => `- ${r.p}: ${r.error}`).join('\n') : '') + '\n';
writeFileSync(arg('salida', 'fluidez.md'), md); console.log('\n' + md.split('\n').slice(0, 20).join('\n'));
