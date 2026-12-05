// Partes interactivas de Tiangong: las tres cabinas de Tianhe, la esclusa de Wentian con trajes Feitian,
// el cultivo de arroz, la «Clase en el espacio» con la bola de agua y la esclusa de carga de Mengtian.
import * as THREE from 'three';
import { canvas, tex, rng } from '../iss/tex.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (k) => k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2;
function doorTex(n){
  const [c, g] = canvas(256, 400); g.fillStyle = '#f2f4f5'; g.fillRect(0, 0, 256, 400); g.strokeStyle = '#a7b0b8'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 388);
  g.fillStyle = '#d9e2ea'; g.fillRect(24, 40, 208, 70); g.fillStyle = '#1d3b5c'; g.font = '600 26px sans-serif'; g.fillText('睡眠区 ' + n, 40, 86);
  g.fillStyle = '#2f6db5'; g.fillRect(70, 170, 116, 40); g.fillStyle = '#fff'; g.font = '600 17px IBM Plex Sans, sans-serif'; g.fillText('CABINA ' + n, 84, 197);
  g.fillStyle = '#8c959d'; for (let i = 0; i < 8; i++) g.fillRect(60, 300 + i*9, 136, 4); g.fillStyle = '#5a646d'; g.fillRect(208, 170, 18, 70); return tex(c);
}
function photoTex(seed){
  const [c, g] = canvas(200, 140), r = rng(seed), sky = g.createLinearGradient(0, 0, 0, 140);
  sky.addColorStop(0, ['#f6a65a','#6fb1e8','#2b3d6b'][seed % 3]); sky.addColorStop(1, ['#f3d28c','#cfe8f7','#6d5a8c'][seed % 3]); g.fillStyle = sky; g.fillRect(0, 0, 200, 140);
  g.fillStyle = ['#3b6b3f','#4d7f5a','#2d3a4f'][seed % 3]; g.beginPath(); g.moveTo(0, 140); for (let x = 0; x <= 200; x += 20) g.lineTo(x, 80 + r()*40); g.lineTo(200, 140); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(0, 0, 200, 140); return tex(c);
}
function gaugeTex(){
  const [c, g] = canvas(256, 160), t = tex(c);
  t.draw = (kPa, label) => { g.fillStyle = '#0d1218'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#3b4a5a'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 156);
    g.fillStyle = '#7fc4ff'; g.font = '500 14px IBM Plex Mono, monospace'; g.fillText('压力 · PRESIÓN', 14, 26);
    g.fillStyle = kPa < 5 ? '#ff8f5a' : '#eaf4ff'; g.font = '600 52px IBM Plex Mono, monospace'; g.fillText(kPa.toFixed(1), 14, 92); g.font = '500 18px IBM Plex Mono, monospace'; g.fillText('kPa', 190, 92);
    g.fillStyle = '#1b2633'; g.fillRect(14, 108, 228, 14); g.fillStyle = kPa < 5 ? '#ff8f5a' : '#7fc4ff'; g.fillRect(14, 108, 228*Math.min(1, kPa/101.3), 14);
    g.fillStyle = '#c3cfdb'; g.font = '500 13px IBM Plex Mono, monospace'; g.fillText(label || '', 14, 145); t.needsUpdate = true; };
  t.draw(101.3, 'CABINA NORMAL'); return t;
}

export function addInteractive(ctx){
  const { M, local, vols, solids, info, ruMat, hatchRing, MOD } = ctx;
  const acts = [], tweens = [], std = (o) => new THREE.MeshStandardMaterial(o);
  const W = (id, v) => v.clone().applyMatrix4(local[id].mat);
  const anim = (o, dur, fn) => { o.k ??= 0; o.target = o.k > .5 ? 0 : 1; o.dur = dur; o.fn = fn; if (!tweens.includes(o)) tweens.push(o); };
  const mats = { bag: std({ color:0x3e5f86, roughness:.9 }), lamp: std({ color:0xffffff, emissive:0xf3f8ff, emissiveIntensity:1.8 }),
    suit: std({ color:0xf3f3ef, roughness:.75 }), red: std({ color:0xc8202a, roughness:.6 }), blue: std({ color:0x2457a8, roughness:.6 }), visor: std({ color:0xd4a64a, roughness:.08, metalness:1 }),
    leaf: std({ color:0x6fae3c, roughness:.7, side:THREE.DoubleSide }), grain: std({ color:0xd8c06a, roughness:.6 }), soil: std({ color:0x7a6a4c, roughness:1 }) };

  // ===== tres cabinas en Tianhe (dos a estribor, una a babor) =====
  const tm = MOD.tianhe, gt = info.tianhe;
  [[1, -.5, 1], [1, -1.35, 2], [-1, -.5, 3]].forEach(([s, cx, n]) => {
    const a = ctx.apo(tm, cx), zIn = s*(a - .75), zOut = s*a;
    const front = ctx.holed(.8, 1.7, { w:.6, h:1.32, k:.05 }, ruMat('wall')); front.rotation.y = s > 0 ? Math.PI : 0; front.position.set(cx, 0, zIn); gt.add(front);
    for (const x of [cx - .4, cx + .4]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.7), ruMat('wall')); p.rotation.y = Math.PI/2; p.position.set(x, 0, (zIn + zOut)/2); gt.add(p); }
    for (const y of [-.85, .85]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(.8, .75), ruMat('wall')); p.rotation.x = Math.PI/2; p.position.set(cx, y, (zIn + zOut)/2); gt.add(p); }
    const sb = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .9, 6, 16), mats.bag); sb.scale.set(.45, 1, 1); sb.position.set(cx - .31, -.1, (zIn + zOut)/2 + s*.08); gt.add(sb);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(.25, .07), mats.lamp); lamp.rotation.x = Math.PI/2; lamp.position.set(cx, .83, (zIn + zOut)/2); gt.add(lamp);
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(.18, .13), std({ map:photoTex(n), roughness:.5 })); ph.rotation.y = -Math.PI/2; ph.position.set(cx + .39, .35, (zIn + zOut)/2); gt.add(ph);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.34), std({ map:doorTex(n), roughness:.6, side:THREE.DoubleSide }));
    door.rotation.y = s > 0 ? Math.PI : 0; const d0 = V(cx, 0, zIn + s*.01); door.position.copy(d0); gt.add(door);
    const st = { k:0, open:false };
    solids.push({ kind:'box', inv:local.tianhe.inv, min:V(cx - .38, -.82, Math.min(zIn, zOut) - .02), max:V(cx + .38, .82, Math.max(zIn, zOut) + .02), enabled:() => st.k < .8 });
    vols.push({ m:'tianhe', kind:'box', inv:local.tianhe.inv, min:V(cx - .3, -.7, Math.min(zIn, zOut) - .1), max:V(cx + .3, .7, Math.max(zIn, zOut) - .12), enabled:() => st.k > .8, cabin:'c' + n });
    const C = V(cx, 0, (zIn + zOut)/2), out = V(cx, 0, zIn - s*.5), slide = n === 2 ? -1 : 1;
    acts.push({ id:'cabina' + n, m:'tianhe', p:W('tianhe', out), icon:'🛏️', t:'Cabina ' + n,
      x:'Cada astronauta tiene la suya: saco de dormir amarrado a la pared para no salir flotando, luz, ventilador para que el aire que exhala no se quede alrededor de su cara, una ventanita y fotos de la familia.',
      label:() => st.open ? 'Salir y cerrar' : 'Abrir y entrar',
      run(){ st.open = !st.open; anim(st, 1.0, (k) => door.position.copy(d0).add(V(slide*.66*k, 0, 0)));
        return st.open ? { fly:W('tianhe', C), look:W('tianhe', V(cx, 0, zOut + s)) } : { fly:W('tianhe', out), look:W('tianhe', V(cx, 0, -s*3)), after:true }; } });
  });

  // ===== «Clase en el espacio»: la bola de agua =====
  const bx = -1.3, ball = new THREE.Mesh(new THREE.SphereGeometry(.11, 32, 24), std({ color:0xdff2ff, roughness:.05, metalness:.1, transparent:true, opacity:.55 })); ball.position.set(bx, .15, 0); gt.add(ball);
  const bubbles = []; for (let i = 0; i < 26; i++){ const b = new THREE.Mesh(new THREE.SphereGeometry(.008 + Math.random()*.012, 8, 6), std({ color:0xffffff, roughness:.1, transparent:true, opacity:.8 })); b.visible = false; ball.add(b); bubbles.push({ b, d:V(Math.random()-.5, Math.random()-.5, Math.random()-.5).normalize(), r:Math.random()*.07 }); }
  const clase = { on:false, t0:0 };
  acts.push({ id:'clase', m:'tianhe', p:W('tianhe', V(bx, .5, .5)), icon:'💧', t:'Clase en el espacio',
    x:'Desde Tiangong los astronautas dan clases en vivo a escuelas de China. En la primera, en diciembre de 2021, Wang Yaping formó una bola de agua flotando, le echó colorante azul y una pastilla efervescente: las burbujas se quedaron adentro porque sin gravedad no suben.',
    label:() => clase.on ? 'Repetir' : 'Hacer el experimento',
    run(){ clase.on = true; clase.t0 = performance.now()/1000; return { fly:W('tianhe', V(bx + .55, .25, .25)), look:W('tianhe', V(bx, .15, 0)) }; } });
  tweens.push({ always:true, fn:(k, t) => { const e = clase.on ? t - clase.t0 : -1, blue = Math.min(1, Math.max(0, (e - 1.5)/2));
    ball.material.color.setRGB(.87 - .75*blue, .95 - .45*blue, 1); ball.material.opacity = .55 + .3*blue;
    ball.position.y = .15 + Math.sin(t*1.3)*.015; ball.scale.setScalar(1 + Math.sin(t*3.1)*.02);
    for (const q of bubbles){ q.b.visible = e > 4.5; if (q.b.visible) q.b.position.copy(q.d).multiplyScalar(Math.min(.09, q.r + (e - 4.5)*.01)); } } });

  // ===== esclusa de Wentian (extremo de afuera; la escotilla mira hacia arriba) =====
  const wt = MOD.wentian, gw = info.wentian, XB = -4.2, XH = -5.7, A = ctx.apo(wt, XH);
  const sh = new THREE.Shape(); for (let k = 0; k < 8; k++){ const an = (k + .5)*Math.PI/4, rr = ctx.apo(wt, XB)/Math.cos(Math.PI/8); k ? sh.lineTo(Math.sin(an)*rr, Math.cos(an)*rr) : sh.moveTo(Math.sin(an)*rr, Math.cos(an)*rr); } sh.closePath();
  const hp = new THREE.Path(); hp.absarc(0, 0, .42, 0, Math.PI*2, true); sh.holes.push(hp);
  const bulk = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), ruMat('green')); bulk.rotation.y = Math.PI/2; bulk.position.x = XB; gw.add(bulk);
  const br = hatchRing({ r:.42 }, M.ring); br.rotation.y = Math.PI/2; br.position.x = XB; gw.add(br);
  const innerHinge = new THREE.Group(); innerHinge.position.set(XB + .03, 0, .43); gw.add(innerHinge);
  const innerDoor = new THREE.Mesh(new THREE.CylinderGeometry(.43, .43, .06, 32), std({ color:0xd7dee4, roughness:.45, metalness:.3 })); innerDoor.rotation.z = Math.PI/2; innerDoor.position.set(0, 0, -.43); innerHinge.add(innerDoor);
  const outerHinge = new THREE.Group(); outerHinge.position.set(XH, A + .03, .45); gw.add(outerHinge);
  const outerDoor = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .08, 32), std({ color:0xd0d4d6, roughness:.4, metalness:.6 })); outerDoor.position.set(0, .04, -.45); outerHinge.add(outerDoor);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.15, .025, 8, 24), M.dark); wheel.rotation.x = Math.PI/2; wheel.position.set(0, -.02, -.45); outerHinge.add(wheel);
  // dos trajes Feitian: se entra por la espalda
  const suits = [];
  for (const [x, stripe] of [[-6.4, mats.red], [-5.0, mats.blue]]){ const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CapsuleGeometry(.27, .45, 6, 16), mats.suit));
    const helm = new THREE.Mesh(new THREE.SphereGeometry(.21, 20, 14), mats.suit); helm.position.y = .55; g.add(helm);
    const vis = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14, -.9, 1.8, .9, 1.1), mats.visor); vis.position.set(0, .55, .03); vis.rotation.y = Math.PI/2; g.add(vis);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(.56, .75, .3), mats.suit); pack.position.set(0, .05, -.32); g.add(pack);
    for (const a of [-1, 1]){ const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.08, .5, 4, 10), mats.suit); arm.position.set(a*.38, .05, 0); arm.rotation.z = a*.25; g.add(arm);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .55, 4, 10), mats.suit); leg.position.set(a*.13, -.72, 0); g.add(leg);
      const st = new THREE.Mesh(new THREE.BoxGeometry(.05, .6, .02), stripe); st.position.set(a*.2, 0, .27); g.add(st); }
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(.14, .09), mats.red); fl.position.set(-.38, .3, .09); fl.rotation.y = -Math.PI/2; g.add(fl);
    g.position.set(x, -.1, -.72); gw.add(g); suits.push(g); }
  const gtx = gaugeTex(); const gauge = new THREE.Mesh(new THREE.PlaneGeometry(.42, .26), std({ map:gtx, emissiveMap:gtx, emissive:0xffffff, emissiveIntensity:1, roughness:.3 }));
  gauge.position.set(-4.7, .3, A - .03); gauge.rotation.y = Math.PI; gw.add(gauge);
  const lockState = { inner:{ k:0 }, outer:{ k:0 }, kPa:101.3, inLock:false };
  solids.push({ kind:'box', inv:local.wentian.inv, min:V(XB - .06, -2, -2), max:V(XB + .06, 2, 2), enabled:() => lockState.inner.k < .8 && !lockState.inLock });
  const quest = {
    lockCenter:W('wentian', V(XH, -.2, 0)), lockLook:W('wentian', V(XH + .4, A + 2, 0)), eqCenter:W('wentian', V(-2.6, 0, 0)), backLook:W('wentian', V(4, 0, 0)),
    hatchOut:W('wentian', V(XH, A + .9, 0)), outLook:W('wentian', V(6, 0, 0)), hatchDir:W('wentian', V(0, 1, 0)).sub(W('wentian', V(0, 0, 0))).normalize(), state:lockState,
    inner(open){ const o = lockState.inner; if ((o.k > .5) === open) return; anim(o, 1.6, (k) => innerHinge.rotation.y = 1.7*ease(k)); },
    outer(open){ const o = lockState.outer; if ((o.k > .5) === open) return; anim(o, 2.2, (k) => outerHinge.rotation.x = 1.9*ease(k)); },
    press(kPa, label){ lockState.kPa = kPa; gtx.draw(kPa, label); },
    suit(visible){ suits[1].visible = visible; },
  };
  acts.push({ id:'eva', m:'wentian', p:W('wentian', V(-3.2, .3, .3)), icon:'👨‍🚀', t:'Salir a caminar al espacio',
    x:'Al fondo de Wentian está la esclusa grande. Los trajes chinos Feitian («volar al cielo») se entran por una puerta en la espalda, como los Orlan rusos de los que nacieron. Sigue los pasos para salir.',
    label:() => 'Empezar la caminata', run:() => ({ special:'eva' }) });

  // ===== arroz en Wentian: de semilla a semilla =====
  const xs = -1.0, ay = ctx.apo(wt, xs), gh = new THREE.Group(); gh.position.set(xs, -ay + .3, 0); gw.add(gh);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(.7, .12, .45), mats.soil); soil.position.y = -.05; gh.add(soil);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(.72, .55, .47), std({ color:0xffffff, roughness:.1, transparent:true, opacity:.15, side:THREE.DoubleSide, depthWrite:false })); hood.position.y = .27; gh.add(hood);
  const lampG = new THREE.Mesh(new THREE.PlaneGeometry(.66, .4), std({ color:0x222222, emissive:0xffe2f2, emissiveIntensity:0 })); lampG.rotation.x = Math.PI/2; lampG.position.y = .54; gh.add(lampG);
  const blades = [], heads = [], R = rng(8);
  for (let i = 0; i < 36; i++){ const b = new THREE.Mesh(new THREE.PlaneGeometry(.014, .34), mats.leaf); b.geometry.translate(0, .17, 0); b.position.set((R()-.5)*.62, .01, (R()-.5)*.38); b.rotation.set((R()-.5)*.3, R()*6.3, (R()-.5)*.35); b.scale.y = .05; gh.add(b); blades.push(b);
    if (i % 3 === 0){ const h = new THREE.Mesh(new THREE.CapsuleGeometry(.012, .06, 3, 6), mats.grain); h.position.set(0, .34, 0); h.rotation.z = .5; h.visible = false; b.add(h); heads.push(h); } }
  const arroz = { on:false, t0:0 };
  acts.push({ id:'arroz', m:'wentian', p:W('wentian', V(xs, -ay + .8, .4)), icon:'🌾', t:'Arroz del espacio',
    x:'En 2022, en un gabinete de Wentian, se sembró arroz y una plantita llamada arabidopsis. Crecieron con luz artificial, florecieron y dieron semillas nuevas: el primer ciclo completo del arroz en el espacio. Aquí ves 120 días en 12 segundos.',
    label:() => arroz.on ? 'Volver a sembrar' : 'Encender la luz',
    run(){ arroz.on = true; arroz.t0 = performance.now()/1000; return { fly:W('wentian', V(xs, -ay + 1.0, .95)), look:W('wentian', V(xs, -ay + .3, 0)) }; } });
  tweens.push({ always:true, fn:(k, t) => { const e = arroz.on ? t - arroz.t0 : 0, g = arroz.on ? Math.min(1, Math.max(0, (e - 1)/9)) : 0;
    lampG.material.emissiveIntensity = arroz.on ? Math.min(2, e*2) : 0; for (const b of blades) b.scale.y = .05 + .95*g; for (const h of heads) h.visible = e > 10; } });

  // ===== esclusa de carga de Mengtian =====
  const mt = MOD.mengtian, gm = info.mengtian, xc = -3.9, am = ctx.apo(mt, xc);
  const lockBox = new THREE.Mesh(new THREE.BoxGeometry(.9, .9, .06), ruMat('green')); lockBox.position.set(xc, 0, -am + .05); gm.add(lockBox);
  const ld = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), std({ color:0xb9c3cb, roughness:.4, metalness:.5 })); ld.position.set(xc, 0, -am + .09); gm.add(ld);
  const tray = new THREE.Group(); const tb = new THREE.Mesh(new THREE.BoxGeometry(.55, .03, .5), M.alu); tray.add(tb);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .3), std({ color:0x2a3340, roughness:.4, metalness:.4 })); cube.position.y = .12; tray.add(cube);
  for (const s of [-1, 1]){ const pnl = new THREE.Mesh(new THREE.PlaneGeometry(.2, .3), std({ color:0x1e2e5a, roughness:.3, metalness:.5, side:THREE.DoubleSide })); pnl.position.set(s*.1, .12, 0); pnl.rotation.y = Math.PI/2; tray.add(pnl); }
  tray.position.set(xc, -.25, -am + .35); gm.add(tray);
  const carga = { k:0 };
  acts.push({ id:'carga', m:'mengtian', p:W('mengtian', V(xc, .1, -am + .7)), icon:'📦', t:'La esclusa de carga',
    x:'Por esta puerta los astronautas pasan experimentos al exterior sin salir ellos. Afuera, el brazo pequeño los toma y los instala en las plataformas. También puede soltar satélites de hasta 100 kg.',
    label:() => carga.k > .5 ? 'Cerrar' : 'Abrir y sacar un experimento',
    run(){ anim(carga, 3, (k) => { ld.position.x = xc + .62*Math.min(1, k*2); tray.position.z = -am + .35 - .95*Math.max(0, (k - .5)*2); });
      return { fly:W('mengtian', V(xc + .3, .35, -am + 1.4)), look:W('mengtian', V(xc, -.1, -am)) }; } });

  const update = (t, dt) => { for (const o of tweens){ if (o.always){ o.fn(0, t); continue; } if (o.k === o.target) continue;
    o.k = o.target > o.k ? Math.min(o.target, o.k + dt/o.dur) : Math.max(o.target, o.k - dt/o.dur); o.fn(o.k, t); } };
  return { acts, update, quest };
}
