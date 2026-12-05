// Partes interactivas de la Mir: las dos kayutas, la esclusa de Kvant‑2 con trajes Orlan, el invernadero Svet,
// el incendio de 1997 en Kvant‑1 y el choque de 1997 en Spektr.
import * as THREE from 'three';
import { canvas, tex, rng } from '../iss/tex.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (k) => k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2;
function doorTex(name){
  const [c, g] = canvas(256, 400); g.fillStyle = '#e6dfc8'; g.fillRect(0, 0, 256, 400); g.strokeStyle = '#9a8f70'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 388);
  g.fillStyle = '#c9c0a0'; g.fillRect(24, 40, 208, 70); g.fillStyle = '#222'; g.font = '600 24px IBM Plex Sans, sans-serif'; g.fillText(name, 36, 86);
  g.fillStyle = '#b22'; g.fillRect(70, 170, 116, 40); g.fillStyle = '#fff'; g.font = '600 18px IBM Plex Sans, sans-serif'; g.fillText('КАЮТА', 92, 197);
  g.fillStyle = '#7a8086'; for (let i = 0; i < 8; i++) g.fillRect(60, 300 + i*9, 136, 4); g.fillStyle = '#3a3f44'; g.fillRect(208, 170, 18, 70); return tex(c);
}
function photoTex(seed){
  const [c, g] = canvas(200, 140), r = rng(seed), sky = g.createLinearGradient(0, 0, 0, 140);
  sky.addColorStop(0, ['#f6a65a','#6fb1e8','#2b3d6b'][seed % 3]); sky.addColorStop(1, ['#f3d28c','#cfe8f7','#6d5a8c'][seed % 3]); g.fillStyle = sky; g.fillRect(0, 0, 200, 140);
  g.fillStyle = ['#3b6b3f','#4d7f5a','#2d3a4f'][seed % 3]; g.beginPath(); g.moveTo(0, 140); for (let x = 0; x <= 200; x += 20) g.lineTo(x, 80 + r()*40); g.lineTo(200, 140); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(0, 0, 200, 140); return tex(c);
}
function gaugeTex(){
  const [c, g] = canvas(256, 160), t = tex(c);
  t.draw = (kPa, label) => { g.fillStyle = '#10140e'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#4a5540'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 156);
    g.fillStyle = '#ffcf6b'; g.font = '500 14px IBM Plex Mono, monospace'; g.fillText('ДАВЛЕНИЕ · PRESIÓN', 14, 26);
    g.fillStyle = kPa < 5 ? '#ff8f5a' : '#fff6dc'; g.font = '600 52px IBM Plex Mono, monospace'; g.fillText(kPa.toFixed(1), 14, 92); g.font = '500 18px IBM Plex Mono, monospace'; g.fillText('kPa', 190, 92);
    g.fillStyle = '#20281c'; g.fillRect(14, 108, 228, 14); g.fillStyle = kPa < 5 ? '#ff8f5a' : '#ffcf6b'; g.fillRect(14, 108, 228*Math.min(1, kPa/101.3), 14);
    g.fillStyle = '#c8c0a8'; g.font = '500 13px IBM Plex Mono, monospace'; g.fillText(label || '', 14, 145); t.needsUpdate = true; };
  t.draw(101.3, 'CABINA NORMAL'); return t;
}
function smokeTex(){ const [c, g] = canvas(64, 64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

export function addInteractive(ctx){
  const { M, local, vols, solids, info, ruMat, handrail, hatchRing, MOD } = ctx;
  const acts = [], tweens = [], std = (o) => new THREE.MeshStandardMaterial(o);
  const W = (id, v) => v.clone().applyMatrix4(local[id].mat);
  const anim = (o, dur, fn) => { o.k ??= 0; o.target = o.k > .5 ? 0 : 1; o.dur = dur; o.fn = fn; if (!tweens.includes(o)) tweens.push(o); };
  const mats = { bag: std({ color:0x5e6b45, roughness:.9 }), lamp: std({ color:0xffffff, emissive:0xfff1d6, emissiveIntensity:1.8 }),
    suit: std({ color:0xf1efe8, roughness:.8 }), red: std({ color:0xb8262a, roughness:.6 }), blue: std({ color:0x2f5aa8, roughness:.6 }), visor: std({ color:0xd4a64a, roughness:.08, metalness:1 }),
    leaf: std({ color:0x7fa83a, roughness:.7, side:THREE.DoubleSide }), soil: std({ color:0x6b5a3e, roughness:1 }), flame: new THREE.MeshBasicMaterial({ color:0xffa040, transparent:true, opacity:.9, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide }) };

  // ===== kayutas del módulo base =====
  const bm = MOD.base, gb = info.base;
  for (const s of [-1, 1]){
    const a = ctx.apo(bm, -.5), zIn = s*(a - .75), zOut = s*a, cx = -.5;
    const front = ctx.holed(.8, 1.7, { w:.6, h:1.32, k:.05 }, ruMat('wall')); front.rotation.y = s > 0 ? Math.PI : 0; front.position.set(cx, 0, zIn); gb.add(front);
    for (const x of [cx - .4, cx + .4]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.7), ruMat('wall')); p.rotation.y = Math.PI/2; p.position.set(x, 0, (zIn + zOut)/2); gb.add(p); }
    for (const y of [-.85, .85]){ const p = new THREE.Mesh(new THREE.PlaneGeometry(.8, .75), ruMat('wall')); p.rotation.x = Math.PI/2; p.position.set(cx, y, (zIn + zOut)/2); gb.add(p); }
    const sb = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .9, 6, 16), mats.bag); sb.scale.set(.45, 1, 1); sb.position.set(cx - .31, -.1, (zIn + zOut)/2 + s*.08); gb.add(sb);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(.25, .07), mats.lamp); lamp.rotation.x = Math.PI/2; lamp.position.set(cx, .83, (zIn + zOut)/2); gb.add(lamp);
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(.18, .13), std({ map:photoTex(4 + s), roughness:.5 })); ph.rotation.y = -Math.PI/2; ph.position.set(cx + .39, .35, (zIn + zOut)/2); gb.add(ph);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.34), std({ map:doorTex('Каюта ' + (s > 0 ? '1' : '2')), roughness:.6, side:THREE.DoubleSide }));
    door.rotation.y = s > 0 ? Math.PI : 0; const d0 = V(cx, 0, zIn + s*.01); door.position.copy(d0); gb.add(door);
    const st = { k:0, open:false };
    solids.push({ kind:'box', inv:local.base.inv, min:V(cx - .38, -.82, Math.min(zIn, zOut) - .02), max:V(cx + .38, .82, Math.max(zIn, zOut) + .02), enabled:() => st.k < .8 });
    vols.push({ m:'base', kind:'box', inv:local.base.inv, min:V(cx - .3, -.7, Math.min(zIn, zOut) - .1), max:V(cx + .3, .7, Math.max(zIn, zOut) - .12), enabled:() => st.k > .8, cabin:'k' + s });
    const C = V(cx, 0, (zIn + zOut)/2), out = V(cx, 0, zIn - s*.5);
    acts.push({ id:'kayuta' + (s > 0 ? 1 : 2), m:'base', p:W('base', out), icon:'🛏️', t:'Kayuta ' + (s > 0 ? '1' : '2'),
      x:'Las dos cabinas de la Mir, con su ventanita redonda. Medían apenas lo justo para un saco de dormir amarrado a la pared, una lámpara y algunas fotos de la familia. Cuando había visitas, el resto dormía donde encontrara un rincón.',
      label:() => st.open ? 'Salir y cerrar' : 'Abrir y entrar',
      run(){ st.open = !st.open; anim(st, 1.0, (k) => door.position.copy(d0).add(V(.66*k, 0, 0)));
        return st.open ? { fly:W('base', C), look:W('base', V(cx, 0, zOut + s)) } : { fly:W('base', out), look:W('base', V(cx, 0, -s*3)), after:true }; } });
  }

  // ===== esclusa de Kvant‑2 (extremo de afuera) =====
  const k2 = MOD.kvant2, g2 = info.kvant2, XB = -3.4, XH = -4.6, A = ctx.apo(k2, XH);
  // mamparo con escotilla redonda entre la parte de instrumentos y la esclusa
  const sh = new THREE.Shape(); for (let k = 0; k < 8; k++){ const an = (k + .5)*Math.PI/4, rr = ctx.apo(k2, XB)/Math.cos(Math.PI/8); k ? sh.lineTo(Math.sin(an)*rr, Math.cos(an)*rr) : sh.moveTo(Math.sin(an)*rr, Math.cos(an)*rr); } sh.closePath();
  const hp = new THREE.Path(); hp.absarc(0, 0, .42, 0, Math.PI*2, true); sh.holes.push(hp);
  const bulk = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), ruMat('green')); bulk.rotation.y = Math.PI/2; bulk.position.x = XB; g2.add(bulk);
  const br = hatchRing({ r:.42 }, M.ring); br.rotation.y = Math.PI/2; br.position.x = XB; g2.add(br);
  const innerHinge = new THREE.Group(); innerHinge.position.set(XB + .03, 0, .43); g2.add(innerHinge);
  const innerDoor = new THREE.Mesh(new THREE.CylinderGeometry(.43, .43, .06, 32), std({ color:0xa9b49c, roughness:.5, metalness:.3 })); innerDoor.rotation.z = Math.PI/2; innerDoor.position.set(0, 0, -.43); innerHinge.add(innerDoor);
  // escotilla exterior (en la pared, hacia +z) que se abre hacia afuera
  const outerHinge = new THREE.Group(); outerHinge.position.set(XH, .42, A + .03); g2.add(outerHinge);
  const outerDoor = new THREE.Mesh(new THREE.CylinderGeometry(.44, .44, .08, 32), std({ color:0xcfd2cc, roughness:.4, metalness:.6 })); outerDoor.rotation.x = Math.PI/2; outerDoor.position.set(0, -.42, .04); outerHinge.add(outerDoor);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.15, .025, 8, 24), M.dark); wheel.position.set(0, -.42, -.02); outerHinge.add(wheel);
  // dos trajes Orlan: se entra por una puerta en la espalda
  const suits = [];
  for (const s of [-1, 1]){ const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CapsuleGeometry(.27, .45, 6, 16), mats.suit));
    const helm = new THREE.Mesh(new THREE.SphereGeometry(.21, 20, 14), mats.suit); helm.position.y = .55; g.add(helm);
    const vis = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14, -.9, 1.8, .9, 1.1), mats.visor); vis.position.set(0, .55, .03); vis.rotation.y = Math.PI/2; g.add(vis);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(.56, .75, .3), mats.suit); pack.position.set(0, .05, -.32); g.add(pack);
    for (const a of [-1, 1]){ const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.08, .5, 4, 10), mats.suit); arm.position.set(a*.38, .05, 0); arm.rotation.z = a*.25; g.add(arm);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .55, 4, 10), mats.suit); leg.position.set(a*.13, -.72, 0); g.add(leg);
      const st = new THREE.Mesh(new THREE.BoxGeometry(.05, .6, .02), s > 0 ? mats.red : mats.blue); st.position.set(a*.2, .0, .27); g.add(st); }
    g.position.set(s > 0 ? -5.05 : -5.85, 0, -.72); g2.add(g); suits.push(g); }
  const gt = gaugeTex(); const gauge = new THREE.Mesh(new THREE.PlaneGeometry(.42, .26), std({ map:gt, emissiveMap:gt, emissive:0xffffff, emissiveIntensity:1, roughness:.3 }));
  gauge.position.set(-4.0, .3, -A + .03); g2.add(gauge);
  const lockState = { inner:{ k:0 }, outer:{ k:0 }, kPa:101.3, inLock:false };
  solids.push({ kind:'box', inv:local.kvant2.inv, min:V(XB - .06, -2, -2), max:V(XB + .06, 2, 2), enabled:() => lockState.inner.k < .8 && !lockState.inLock });
  const quest = {
    lockCenter:W('kvant2', V(XH, 0, .2)), lockLook:W('kvant2', V(XH, 0, A + 2)), eqCenter:W('kvant2', V(-1.8, 0, 0)), backLook:W('kvant2', V(4, 0, 0)),
    hatchOut:W('kvant2', V(XH, 0, A + .9)), outLook:W('kvant2', V(3, 0, 0)), hatchDir:W('kvant2', V(0, 0, 1)).sub(W('kvant2', V(0, 0, 0))).normalize(), state:lockState,
    inner(open){ const o = lockState.inner; if ((o.k > .5) === open) return; anim(o, 1.6, (k) => innerHinge.rotation.y = 1.7*ease(k)); },
    outer(open){ const o = lockState.outer; if ((o.k > .5) === open) return; anim(o, 2.2, (k) => outerHinge.rotation.x = -1.9*ease(k)); },
    press(kPa, label){ lockState.kPa = kPa; gt.draw(kPa, label); },
    suit(visible){ suits[0].visible = visible; },
  };
  acts.push({ id:'eva', m:'kvant2', p:W('kvant2', V(-2.6, .3, .3)), icon:'👨‍🚀', t:'Salir a caminar al espacio',
    x:'En el extremo de Kvant‑2 está la esclusa. Los trajes rusos Orlan no se visten por partes: se entra por una puerta en la espalda, como a un armario, y en pocos minutos estás listo. Sigue los pasos para salir.',
    label:() => 'Empezar la caminata', run:() => ({ special:'eva' }) });

  // ===== invernadero Svet en Kristall =====
  const kr = MOD.kristall, gk = info.kristall, xs = -2.1, ay = ctx.apo(kr, xs);
  const gh = new THREE.Group(); gh.position.set(xs, -ay + .3, 0); gk.add(gh);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(.7, .12, .45), mats.soil); soil.position.y = -.05; gh.add(soil);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(.72, .5, .47), std({ color:0xffffff, roughness:.1, transparent:true, opacity:.15, side:THREE.DoubleSide, depthWrite:false })); hood.position.y = .25; gh.add(hood);
  const lampG = new THREE.Mesh(new THREE.PlaneGeometry(.66, .4), std({ color:0x222222, emissive:0xfff2d0, emissiveIntensity:0 })); lampG.rotation.x = Math.PI/2; lampG.position.y = .49; gh.add(lampG);
  const blades = []; const R = rng(8);
  for (let i = 0; i < 40; i++){ const b = new THREE.Mesh(new THREE.PlaneGeometry(.012, .3), mats.leaf); b.geometry.translate(0, .15, 0); b.position.set((R()-.5)*.62, .01, (R()-.5)*.38); b.rotation.set((R()-.5)*.3, R()*6.3, (R()-.5)*.3); b.scale.y = .05; gh.add(b); blades.push(b); }
  const svet = { on:false, t0:0 };
  acts.push({ id:'svet', m:'kristall', p:W('kristall', V(xs, -ay + .75, .4)), icon:'🌾', t:'Invernadero Svet',
    x:'Un invernadero del tamaño de una caja, hecho por Bulgaria y Rusia. Ahí se cultivó trigo enano, rábanos y repollo. En 1997 se logró algo inédito: plantas nacidas de semillas que ya se habían producido en el espacio. Aquí ves semanas de crecimiento en 10 segundos.',
    label:() => svet.on ? 'Volver a sembrar' : 'Encender la luz',
    run(){ svet.on = true; svet.t0 = performance.now()/1000; return { fly:W('kristall', V(xs, -ay + .95, .95)), look:W('kristall', V(xs, -ay + .3, 0)) }; } });
  tweens.push({ always:true, fn:(k, t) => { const e = svet.on ? t - svet.t0 : 0, g = svet.on ? Math.min(1, Math.max(0, (e - 1)/10)) : 0;
    lampG.material.emissiveIntensity = svet.on ? Math.min(2, e*2) : 0; for (const b of blades) b.scale.y = .05 + .95*g; } });

  // ===== el incendio de 1997 en Kvant‑1 =====
  const g1 = info.kvant1, a1 = ctx.apo(MOD.kvant1, 0), src = V(-1.0, -.4, -a1 + .25);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .35, 16), M.alu); can.position.copy(src); g1.add(can);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.09, .5, 16, 1, true), mats.flame); flame.position.copy(src).add(V(0, 0, .35)); flame.rotation.x = Math.PI/2; flame.visible = false; g1.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(.04, .28, 12, 1, true), new THREE.MeshBasicMaterial({ color:0xfff4d0, transparent:true, opacity:.95, blending:THREE.AdditiveBlending, depthWrite:false })); core.position.set(0, -.08, 0); flame.add(core);
  const fireLight = new THREE.PointLight(0xff7a2a, 0, 6, 1.6); fireLight.position.copy(src).add(V(0, 0, .5)); g1.add(fireLight);
  const N = 260, pos = new Float32Array(N*3), vel = new Float32Array(N*3), age = new Float32Array(N).fill(-1);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const smoke = new THREE.Points(sg, new THREE.PointsMaterial({ map:smokeTex(), size:.55, color:0x8f8881, transparent:true, opacity:.4, depthWrite:false })); smoke.frustumCulled = false; g1.add(smoke);
  const fire = { on:false, t0:0, i:0 };
  acts.push({ id:'fuego', m:'kvant1', p:W('kvant1', V(-1.0, -.1, -a1 + .8)), icon:'🔥', t:'El incendio del 23 de febrero de 1997',
    x:'Había seis personas a bordo. Al encender un cartucho que fabrica oxígeno quemando un químico (la «vela» Vika), salió una llama de casi un metro. El humo llenó la estación en segundos; se pusieron máscaras de oxígeno, una no funcionó y otra se tuvo que cambiar, y apagaron el fuego con extintores. Según Rusia la llama duró unos 90 segundos; el astronauta Jerry Linenger dijo que fueron unos 14 minutos. El humo tardó como 45 minutos en despejarse. Nadie salió herido.',
    label:() => 'Ver lo que pasó', run(){ fire.on = true; fire.t0 = performance.now()/1000; age.fill(-1); return { fly:W('kvant1', V(1.6, .3, .6)), look:W('kvant1', src), special:'fuego' }; } });
  tweens.push({ always:true, fn:(k, t) => {
    const e = fire.on ? t - fire.t0 : 99, burning = e > 1.5 && e < 14;
    flame.visible = burning; flame.scale.set(1, .7 + Math.random()*.6, 1); fireLight.intensity = burning ? 6 + Math.random()*4 : 0;
    if (burning) for (let n = 0; n < 4; n++){ const i = fire.i++ % N; pos.set([src.x, src.y, src.z + .4], i*3); vel.set([(Math.random()-.5)*.6, (Math.random()-.3)*.5, .3 + Math.random()*.5], i*3); age[i] = 0; }
    for (let i = 0; i < N; i++){ if (age[i] < 0){ pos[i*3+1] = -999; continue; } age[i] += .016; for (let c = 0; c < 3; c++){ pos[i*3+c] += vel[i*3+c]*.016; vel[i*3+c] *= .985; }
      if (age[i] > 40) age[i] = -1; }
    smoke.material.opacity = e < 30 ? .4 : Math.max(0, .4 - (e - 30)/15*.4); sg.attributes.position.needsUpdate = true;
    if (e > 46) fire.on = false; } });
  // ===== el choque de 1997 (escena por fuera) =====
  acts.push({ id:'choque', m:'spektr', p:W('spektr', V(0, 0, .6)), icon:'💥', t:'Ver el choque del 25 de junio de 1997',
    x:'Mira desde afuera cómo la Progress M‑34 se acerca, golpea un ala solar de Spektr y perfora su casco.', label:() => 'Ver desde afuera', run:() => ({ special:'choque' }) });

  const update = (t, dt) => { for (const o of tweens){ if (o.always){ o.fn(0, t); continue; } if (o.k === o.target) continue;
    o.k = o.target > o.k ? Math.min(o.target, o.k + dt/o.dur) : Math.max(o.target, o.k - dt/o.dur); o.fn(o.k, t); } };
  return { acts, update, quest };
}
