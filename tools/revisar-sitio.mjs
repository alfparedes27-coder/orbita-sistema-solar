#!/usr/bin/env node
// Revisor del sitio: abre todas las páginas en computadora y en teléfono, junta los errores, busca enlaces rotos y datos por poner al día.
//   node tools/revisar-sitio.mjs                       todo; escribe informe.md y sale con 1 si hay algo que arreglar
//   --solo sol/        solo las páginas cuya carpeta contenga ese texto      --sin-enlaces   no prueba los enlaces de afuera
//   --fotos carpeta    guarda una foto de cada página (para las miniaturas)  --three carpeta usa una copia local de three.js
//   --parte 2/6 --json r.json   solo una de seis partes, para repartir el trabajo      --juntar carpeta   une esas partes en un informe
// Lo corre GitHub cada semana (.github/workflows/revisor.yml). Necesita Playwright.
import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'; import { join, extname, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] ?? true); }, hay = n => process.argv.includes('--' + n);
const hoy = new Date().toISOString().slice(0, 10); function informe({ mal, paginas, probados, sinResp, viejos }){ const n = Object.values(mal).reduce((s, x) => s + x.length, 0); let md = `Revisión del ${hoy}: ${paginas} páginas abiertas en computadora y teléfono, ${probados} enlaces de afuera probados.\n\n`;
 md += n ? `## Para arreglar (${n})\n\n` + Object.entries(mal).sort().map(([p, x]) => `**${p}**\n${x.map(t => '- ' + t.replace(/[<>|]/g, ' ')).join('\n')}`).join('\n\n') + '\n\n' : '## Sin errores\n\nTodas las páginas abren bien.\n\n'; if (viejos.length) md += `## Datos por poner al día (${viejos.length})\n\n${viejos.map(d => `- **${d.pagina}** · ${d.que}`).join('\n')}\n\n`; if (sinResp) md += `${sinResp} sitios de afuera no respondieron; puede ser pasajero y no cuenta como error.\n`;
 writeFileSync(arg('informe', 'informe.md'), md.slice(0, 60000)); console.log(md.slice(0, 6000)); process.exit(n || viejos.length ? 1 : 0); }
if (hay('juntar')){ const d = arg('juntar'), P = readdirSync(d).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(d, f)))), T = { mal:{}, paginas:0, probados:0, sinResp:0, viejos:[] }; for (const x of P){ for (const [k, v] of Object.entries(x.mal)) T.mal[k] = [...new Set([...(T.mal[k] || []), ...v])]; for (const k of ['paginas', 'probados', 'sinResp']) T[k] += x[k]; T.viejos.push(...x.viejos); } if (P.length < +arg('esperadas', 0)) T.mal['el revisor'] = [`Solo terminaron ${P.length} de ${arg('esperadas')} partes: algunas páginas quedaron sin revisar`]; informe(T); }
const { chromium } = createRequire(process.env.PLAYWRIGHT_DESDE || import.meta.url)('playwright');
const TIPO = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.glb':'model/gltf-binary', '.wasm':'application/wasm', '.mp3':'audio/mpeg' };
const archivo = u => { let p = join(RAIZ, decodeURIComponent(u.split(/[?#]/)[0])); if (!p.startsWith(RAIZ)) return null; if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html'); return existsSync(p) ? p : null; };
const srv = createServer((q, r) => { const f = archivo(q.url); if (!f){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type':TIPO[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }); await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
const [PK, PN] = String(arg('parte', '1/1')).split('/').map((x, i) => i ? +x : x - 1); const git = c => execSync('git ' + c, { cwd:RAIZ, maxBuffer:1e9 }).toString().trim().split('\n').filter(Boolean), solo = arg('solo', ''), three = arg('three', null), fotos = arg('fotos', null); if (fotos) mkdirSync(fotos, { recursive:true });
const paginas = git('ls-files -co --exclude-standard "*index.html"').map(f => f.replace(/index\.html$/, '')).filter(p => p.includes(solo)).filter((_, i) => i % PN === PK), mal = {}, anota = (p, t) => { (mal[p || 'mapa principal'] ||= new Set()).add(t); };

/* ---------- 1 · abrir cada página ---------- */
const nav = await chromium.launch({ args:['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const RED = /Failed to load resource|net::ERR|ERR_|WebSocket|CORS policy|Access to fetch/i, AVISO = /GL Driver Message|swiftshader|software WebGL|AudioContext|GPU stall/i;
async function abre(p, tel){ const cx = await nav.newContext(tel ? { viewport:{ width:390, height:780 }, isMobile:true, hasTouch:true, deviceScaleFactor:1 } : { viewport:{ width:1200, height:750 } }), pg = await cx.newPage(), donde = tel ? ' (teléfono)' : '';
 pg.on('pageerror', e => anota(p, `Error del código${donde}: ${String(e.message).slice(0, 220)}`)); pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !RED.test(t) && !AVISO.test(t)) anota(p, `Error${donde}: ${t.replace(/\s+/g, ' ').slice(0, 220)}`); });
 pg.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400) anota(p, `Falta un archivo: ${r.url().slice(BASE.length)}`); });
 if (three) await pg.route(/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\//, r => r.fulfill({ path:join(three, new URL(r.request().url()).pathname.replace(/^\/npm\/three@[\d.]+\//, '')), contentType:'text/javascript', headers:{ 'access-control-allow-origin':'*' } }));
 else pg.on('requestfailed', r => { if (/cdn\.jsdelivr\.net/.test(r.url())) anota(p, `No cargó una pieza de afuera: ${r.url().slice(0, 140)}`); });
 try { await pg.goto(BASE + p, { waitUntil:'load', timeout:90000 }); await pg.waitForTimeout(tel ? 2500 : 4500);
  const e = await pg.evaluate(() => ({ alto:document.body.innerText.trim().length, ancho:document.documentElement.scrollWidth - innerWidth })); if (e.alto < 20) anota(p, `La página sale vacía${donde}`); if (tel && e.ancho > 4) anota(p, `Se sale de la pantalla del teléfono por ${e.ancho} px`);
  if (fotos && !tel) await pg.screenshot({ path:join(fotos, (p.replace(/\/$/, '').replace(/\//g, '__') || 'mapa') + '.png'), timeout:90000 }); }
 catch (e){ anota(p, `No terminó de abrir${donde}: ${String(e.message).split('\n')[0].slice(0, 160)}`); }
 await cx.close().catch(() => {}); }
const cola = async (L, n, f) => { let i = 0; await Promise.all(Array.from({ length:n }, async () => { while (i < L.length){ const k = i++; await f(L[k], k); } })); };
const tope = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms, 'tarde'))]);
await cola(paginas.flatMap(p => fotos ? [[p, false]] : [[p, false], [p, true]]), +arg('a-la-vez', 3), async ([p, t], k) => { if (await tope(abre(p, t), 150000) === 'tarde') anota(p, 'Tardó más de dos minutos y medio en revisarse'); if (k % 20 === 0) console.log(`${k} …`); }); await tope(nav.close(), 15000);

/* ---------- 2 · enlaces ---------- */
const afuera = new Map(); if (!fotos && !PK) for (const f of git('ls-files -co --exclude-standard "*.html" "*.js"')){ if (!f.includes(solo) || /^datos\/|\.min\.js$/.test(f)) continue; const s = readFileSync(join(RAIZ, f), 'utf8'), car = dirname(f) === '.' ? '' : dirname(f) + '/';
 if (f.endsWith('.html')) for (const m of s.matchAll(/<(?:a|link|script|img)\b[^>]*?\b(?:href|src)="([^"#?$`{}]+)[^"]*"/g)) if (!/^(https?:|data:|mailto:|\/\/|javascript:|blob:)/.test(m[1]) && !m[1].includes("'") && !archivo(join('/', car, m[1]))) anota(car, `Enlace roto dentro del sitio: ${m[1]}`);
 for (const m of s.matchAll(/["'](https?:\/\/[^"'`\s<>${}\\]+)["']/g)) if (!/jsdelivr|googleapis|gstatic|w3\.org\/(1999|2000)|localhost|127\.0\.0/.test(m[1])) (afuera.get(m[1]) || afuera.set(m[1], new Set()).get(m[1])).add(car); }
for (const [t, ds] of Object.entries({ 'datos/historia.json':['pasos', 'rutas'] })) if (!fotos && !PK && existsSync(join(RAIZ, t))){ const h = JSON.parse(readFileSync(join(RAIZ, t))); for (const x of [...h.pasos, ...h.rutas.flatMap(r => r.pasos.map(q => ({ ir:q[0] })))]) if (!archivo('/' + x.ir)) anota('linea-de-tiempo/', `Lleva a una página que no existe: ${x.ir}`); }
let probados = 0, sinResp = 0; if (!fotos && !hay('sin-enlaces')) await cola([...afuera.keys()], 12, async u => { probados++; for (let k = 0; k < 2; k++) try { const r = await fetch(u, { redirect:'follow', signal:AbortSignal.timeout(25000), headers:{ 'user-agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36', accept:'text/html,*/*' } }); r.body?.cancel(); if (r.status === 404 || r.status === 410) for (const p of afuera.get(u)) anota(p, `Fuente que ya no existe (${r.status}): ${u}`); return; } catch { if (k) sinResp++; } });

/* ---------- 3 · datos que envejecen ---------- */
const V = join(RAIZ, 'datos/vigencia.json'), viejos = !fotos && !PK && !solo && existsSync(V) ? JSON.parse(readFileSync(V)).datos.filter(d => d.revisar <= hoy) : [];

srv.close(); const X = { mal:Object.fromEntries(Object.entries(mal).map(([k, v]) => [k, [...v]])), paginas:paginas.length, probados, sinResp, viejos };
if (hay('json')){ writeFileSync(arg('json'), JSON.stringify(X)); process.exit(0); } if (fotos){ console.log(X.mal); process.exit(0); } informe(X);
