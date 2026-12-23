// Trajes con los que se probaron las mochilas de gas. Sale de la sala de trajes del JPL (simulaciones/jpl/trajes), con postura de vuelo y materiales más livianos.
// Miran hacia +z; arriba es +y; su izquierda es +x. Medidas en metros.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function weaveNormal(cells=14,strength=2.2,size=128){
  const H=new Float32Array(size*size), s=size/cells;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=Math.floor(x/s), j=Math.floor(y/s), fx=(x%s)/s, fy=(y%s)/s;
    const horiz=(i+j)%2===0;
    const across=horiz?fy:fx, along=horiz?fx:fy;
    H[y*size+x]=Math.sin(across*Math.PI)*.8*(.65+.35*Math.sin(along*Math.PI));
  }
  const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d'); const img=g.createImageData(size,size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const h=(xx,yy)=>H[((yy+size)%size)*size+((xx+size)%size)];
    const dx=(h(x+1,y)-h(x-1,y))*strength, dy=(h(x,y+1)-h(x,y-1))*strength;
    const l=Math.hypot(dx,dy,1), k=(y*size+x)*4;
    img.data[k]=(-dx/l*.5+.5)*255; img.data[k+1]=(-dy/l*.5+.5)*255; img.data[k+2]=(1/l*.5+.5)*255; img.data[k+3]=255;
  }
  g.putImageData(img,0,0);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t;
}
function grime(base,amount=.05,seed=3,size=128){
  const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,size,size);
  const r=rng(seed);
  for(let i=0;i<70;i++){ const x=r()*size,y=r()*size,rad=10+r()*55, d=r()<.5;
    const gr=g.createRadialGradient(x,y,0,x,y,rad); gr.addColorStop(0,d?`rgba(90,75,50,${amount*r()})`:`rgba(255,255,255,${amount*r()})`); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; for(const ox of[-size,0,size])for(const oy of[-size,0,size]) g.fillRect(x-rad+ox,y-rad+oy,rad*2,rad*2); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
}
const flagTex=(kind)=>{ const c=document.createElement('canvas'); c.width=190; c.height=100; const g=c.getContext('2d');
  if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#f4f1ea':'#b22234'; g.fillRect(0,i*100/13,190,100/13+.5); }
    g.fillStyle='#3c3b6e'; g.fillRect(0,0,76,54); g.fillStyle='#f4f1ea';
    for(let r=0;r<9;r++)for(let k=0;k<(r%2?5:6);k++){ g.beginPath(); g.arc(6+k*12.6+(r%2?6.3:0),4+r*5.6,1.5,0,7); g.fill(); } }
  else if(kind==='cn'){ g.fillStyle='#de2910'; g.fillRect(0,0,190,100); g.fillStyle='#ffde00';
    const star=(x,y,r,a)=>{ g.beginPath(); for(let k=0;k<10;k++){ const q=a+k*Math.PI/5, rr=k%2?r*.382:r; g.lineTo(x+rr*Math.sin(q),y-rr*Math.cos(q)); } g.closePath(); g.fill(); };
    star(32,25,15,0); [[63,10],[76,20],[76,35],[63,45]].forEach(([x,y])=>star(x,y,5,Math.atan2(x-32,25-y)+Math.PI)); }
  else if(kind==='su'){ g.fillStyle='#c8102e'; g.fillRect(0,0,190,100); g.strokeStyle='#ffd100'; g.fillStyle='#ffd100'; g.lineCap='round'; g.lineWidth=4.5;   // bandera de la URSS (hoz y martillo simplificados)
    g.beginPath(); g.arc(35,37,11,-1.9,2.0); g.stroke(); g.lineWidth=4; g.beginPath(); g.moveTo(31,47); g.lineTo(24,54); g.stroke(); g.beginPath(); g.moveTo(28,32); g.lineTo(47,53); g.stroke(); g.lineWidth=7; g.beginPath(); g.moveTo(24,36); g.lineTo(32,28); g.stroke();
    g.beginPath(); for(let k=0;k<10;k++){ const q=k*Math.PI/5, rr=k%2?2.8:7; g.lineTo(35+rr*Math.sin(q),14-rr*Math.cos(q)); } g.closePath(); g.fill(); }
  else { const cs=['#f4f4f4','#0039a6','#d52b1e']; cs.forEach((cl,i)=>{ g.fillStyle=cl; g.fillRect(0,i*100/3,190,100/3+.5); }); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; };
let TX = null, M = null;
// tela y metales en versión liviana (sin transparencias físicas, que obligan a dibujar todo dos veces)
function mats(){
  if (M) return; TX = { weave:weaveNormal(14, 2.2), fine:weaveNormal(22, 1.6) };
  const std = (o) => new THREE.MeshStandardMaterial(o), tela = (c, seed, n = .5, g = .06, w = TX.weave) => std({ color:0xffffff, map:grime(c, g, seed), roughness:.88, normalMap:w, normalScale:new THREE.Vector2(n, n), side:THREE.DoubleSide });
  M = { alu:std({ color:0xd6d9de, metalness:.95, roughness:.25 }), anoBlue:std({ color:0x2a63c9, metalness:.8, roughness:.3 }), anoRed:std({ color:0xc4262b, metalness:.75, roughness:.32 }), bubble:std({ color:0xcfe0f2, roughness:.05, metalness:.1, transparent:true, opacity:.16, depthWrite:false }),
    dial:std({ color:0xf2f2ee, roughness:.4 }), emuW:tela('#f0eee9', 51), gem:tela('#ecebe6', 91), gemGlove:tela('#dcdad2', 92, .4), glove:tela('#e9e9e6', 23, .35), gold:std({ color:0xe2b050, metalness:1, roughness:.07, envMapIntensity:1.6 }), mannequin:std({ color:0x2a2d33, roughness:.55 }),
    mirror:std({ color:0xffffff, metalness:1, roughness:.03 }), orlanW:tela('#eeede8', 41, .45), plasticDark:std({ color:0x2c3036, roughness:.4 }), plasticGray:std({ color:0x8c9097, roughness:.45 }), red:tela('#b8302d', 7, .5, .03), azul:tela('#2f59b8', 8, .5, .03), rubberDark:std({ color:0x1b1d22, roughness:.6 }),
    shellWhite:std({ color:0xf0eee8, roughness:.35 }), snoopyW:tela('#efece6', 11, .3), visorClear:std({ color:0x9fb6cc, roughness:.05, metalness:.3, transparent:true, opacity:.28, depthWrite:false }), webBlue:tela('#3d5fa0', 22, .8, .02, TX.fine),
    pint:std({ color:0xf3f4f2, roughness:.42 }), pint2:std({ color:0xdfe2e0, roughness:.5 }), negro:std({ color:0x121417, roughness:.7 }), acero:std({ color:0x9aa1a9, roughness:.3, metalness:.9 }), amar:std({ color:0xe0b62a, roughness:.5 }), verde:std({ color:0x4a9a62, roughness:.5 }), manta:tela('#e4e2d8', 131, .7, .08), oroM:std({ color:0xd8a64a, metalness:.95, roughness:.3 }), tanque:std({ color:0xc9b36a, roughness:.45, metalness:.35 }) };
}
export const materiales = () => { mats(); return M; };
function sweep(pts,{nT=56,nR=44,r,ref=V3(0,0,1),wr=.012,seed=1,ribs=[],uvs=.04}={}){
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'centripetal');
  const L=curve.getLength(), ra=rng(seed), ph=Array.from({length:8},()=>ra()*6.283);
  const pos=[],uv=[],idx=[];
  for(let i=0;i<=nT;i++){
    const t=i/nT, P=curve.getPointAt(t), T=curve.getTangentAt(t);
    const B=ref.clone().sub(T.clone().multiplyScalar(ref.dot(T))).normalize(), N=V3().crossVectors(T,B).normalize();
    const [rx,rz]=r(t); let rf=1;
    for(const [a,b,n,amp] of ribs) if(t>a&&t<b){ const s=(t-a)/(b-a); rf+=amp*Math.pow(Math.sin(s*Math.PI*n),2)*Math.sin(s*Math.PI); }
    const d=t*L;
    for(let j=0;j<=nR;j++){
      const a=j/nR*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
      const w=1+wr*(Math.sin(a*3+d*9+ph[0])*Math.sin(d*23+ph[1])+.6*Math.sin(a*7-d*31+ph[2])*Math.sin(a*2+ph[3])+.35*Math.sin(d*61+a*5+ph[4]));
      const k=rf*w;
      pos.push(P.x+(N.x*c*rx+B.x*s*rz)*k, P.y+(N.y*c*rx+B.y*s*rz)*k, P.z+(N.z*c*rx+B.z*s*rz)*k);
      uv.push(j/nR*(Math.PI*(rx+rz))/uvs, d/uvs);
    }
  }
  for(let i=0;i<nT;i++)for(let j=0;j<nR;j++){ const a=i*(nR+1)+j,b=a+nR+1; idx.push(a,b,a+1,b,b+1,a+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
const prof=(k)=>t=>{ for(let i=1;i<k.length;i++) if(t<=k[i][0]){ const s=(t-k[i-1][0])/(k[i][0]-k[i-1][0]); return lerp(k[i-1][1],k[i][1],smooth(s)); } return k[k.length-1][1]; };
function mesh(geo,mat,parent,{x=0,y=0,z=0,rx=0,ry=0,rz=0,cast=true}={}){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.castShadow=cast; m.receiveShadow=true; parent.add(m); return m; }
const tube=(pts,r,seg=40)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V3(...p))),seg,r,12,false);
// Cuerpo base con traje. «mandos»: codos doblados con las manos adelante, sobre los apoyabrazos; piernas algo recogidas, como flotan de verdad.
const BR = { mandos:[[0,.02,0],[.006,-.13,-.006],[.008,-.26,.0],[.0,-.325,.09],[-.012,-.325,.2],[-.02,-.315,.3]], recto:[[0,.02,0],[.008,-.14,.005],[.01,-.29,.02],[.005,-.44,.06],[0,-.56,.085]] };
const PI_ = [[0,.04,0],[.008,-.2,.055],[.012,-.42,.12],[.018,-.63,.045],[.022,-.82,-.05]];
function body(o){
  const g=new THREE.Group(), P={}, inflate=[], W=o.bulk||1, mat=o.mat;
  const torso=mesh(sweep([[0,.86,0],[0,1.05,.005],[0,1.3,.012],[0,1.5,0],[0,1.57,0]],{nT:30,nR:32,seed:o.seed,wr:o.wr??.012,r:t=>[prof([[0,.12],[.12,.19],[.3,.18],[.6,.215],[.82,.22],[1,.12]])(t)*W, prof([[0,.1],[.12,.135],[.35,.13],[.6,.15],[.85,.14],[1,.11]])(t)*W]}),mat,g); P.torso=torso;
  for(const s of[-1,1]){ const sh=mesh(new THREE.SphereGeometry(.098*W,28,18),mat,g,{x:s*.215*W,y:1.45,z:0}); sh.scale.set(1,.9,1.05); }
  P.legs=[]; P.pies=[]; for(const s of[-1,1]){ const lg=new THREE.Group(); lg.position.set(s*.112*W,.98,0); lg.rotation.x=-.12; lg.rotation.z=s*.05; g.add(lg);
    mesh(sweep(PI_.map(([x,y,z])=>[x*s,y,z]),{nT:44,nR:30,seed:o.seed+s*3,wr:o.wr??.014,ribs:o.kneeRibs||[],r:t=>{ const v=prof([[0,.11],[.25,.102],[.5,.09],[.56,.092],[.75,.08],[1,.07]])(t)*W; return [v,v*1.05]; }}),mat,lg);
    const pie=new THREE.Group(); pie.position.set(s*.022,-.82,-.05); pie.rotation.x=.45; const p2=new THREE.Group(); p2.position.set(-s*.02,.86,-.03); pie.add(p2); lg.add(pie); P.legs.push(lg); P.pies.push(p2); }
  P.arms=[]; P.wrists=[]; for(const s of[-1,1]){ const k=(o.brazos||['mandos','mandos'])[s>0?1:0], pts=BR[k].map(([x,y,z])=>[x*s,y,z]), ag=new THREE.Group(); ag.position.set(s*.25*W,1.45,0); ag.rotation.z=s*.1; g.add(ag);
    mesh(sweep(pts,{nT:44,nR:28,seed:o.seed+s*7,wr:o.wr??.014,ribs:o.elbowRibs||[],ref:V3(1,0,0),r:t=>{ const v=prof([[0,.085],[.45,.072],[.55,.074],[1,.056]])(t)*W; return [v*1.02,v]; }}),mat,ag);
    const wr=new THREE.Group(), e=pts.at(-1); wr.position.set(...e); wr.rotation.x=k==='mandos'?-Math.PI/2+.05:-.18; ag.add(wr); P.arms.push(ag); P.wrists.push(wr); }
  P.neck=new THREE.Group(); P.neck.position.set(0,1.56,0); g.add(P.neck); return {g,P,inflate};
}

function hand(wr,s,{shell,tips,ring,cuff}){
  const h=new THREE.Group(); wr.add(h);
  const ringM=mesh(new THREE.CylinderGeometry(.063,.063,.026,40),ring,h,{y:.0});
  mesh(new THREE.TorusGeometry(.063,.006,10,40),M.alu,h,{y:-.014,rx:Math.PI/2});
  const c=mesh(new THREE.CylinderGeometry(.058,.05,.075,32,1,true),cuff||shell,h,{y:-.05});
  const palm=mesh(new RoundedBoxGeometry(.05,.1,.095,4,.022),shell,h,{y:-.13,z:.005});
  const parts=[ringM,c,palm];
  for(let i=0;i<4;i++){ const f=mesh(new THREE.CapsuleGeometry(.0125,.045,6,12),shell,h,{y:-.205+Math.abs(i-1.5)*.006,z:-.033+i*.022,rz:-s*.25}); f.position.x=s*-.004;
    const tp=mesh(new THREE.SphereGeometry(.0135,14,10),tips||shell,h,{y:f.position.y-.033,z:f.position.z}); tp.scale.set(1,1.25,1); tp.position.x=f.position.x-s*.008; parts.push(f,tp); }
  const th=mesh(new THREE.CapsuleGeometry(.014,.04,6,12),shell,h,{x:-s*.016,y:-.12,z:.06,rx:.6}); parts.push(th);
  if(tips){ const tt=mesh(new THREE.SphereGeometry(.015,14,10),tips,h,{x:-s*.018,y:-.15,z:.085}); parts.push(tt); }
  return {h,parts,ring:ringM};
}

export function orlan(o={}){ mats();
  const {g,P,inflate}=body({brazos:o.brazos,mat:M.orlanW,seed:41,bulk:1.05,kneeRibs:[[.42,.6,3,.05]],elbowRibs:[[.42,.6,3,.05]],wr:.01});
  const add=()=>{};
  // torso rígido de aluminio, cubierto de tela blanca
  const shellT=mesh(new RoundedBoxGeometry(.46,.42,.32,6,.1),M.orlanW,g,{y:1.33,z:-.01});
  const shellB=mesh(new RoundedBoxGeometry(.4,.14,.28,5,.06),M.orlanW,g,{y:1.08,z:0});
  add('torso',[shellT,shellB],g,V3(-.16,1.2,.17));
  // casco integrado al torso: no se quita, es parte de la «carcasa»
  const helm=mesh(new THREE.SphereGeometry(.19,48,32,Math.PI*.82,Math.PI*1.36,0,Math.PI*.62),M.orlanW,g,{y:1.6,z:.02}); helm.scale.set(1,1.05,1.05);
  const hTop=mesh(new THREE.SphereGeometry(.19,48,12,0,Math.PI*2,0,Math.PI*.24),M.orlanW,g,{y:1.6,z:.02}); hTop.scale.copy(helm.scale);
  const hLow=mesh(new THREE.SphereGeometry(.19,48,6,0,Math.PI*2,Math.PI*.54,Math.PI*.08),M.orlanW,g,{y:1.6,z:.02}); hLow.scale.copy(helm.scale);
  const hring=mesh(new THREE.CylinderGeometry(.2,.21,.06,48),M.orlanW,g,{y:1.56,z:.02});
  const win=mesh(new THREE.SphereGeometry(.193,48,24,Math.PI*.18,Math.PI*.64,Math.PI*.24,Math.PI*.3),M.visorClear,g,{y:1.6,z:.02,cast:false}); win.scale.set(1,1.05,1.05);
  const face=mesh(new THREE.SphereGeometry(.09,32,24),M.mannequin,g,{y:1.63,z:.04}); face.scale.set(.9,1.1,1);
  const winRim=mesh(new THREE.TorusGeometry(.16,.01,8,48,Math.PI*1.1),M.plasticGray,g,{y:1.6,z:.15,rx:-.25,rz:-Math.PI*.05}); winRim.scale.set(1,.62,1);
  const topWin=mesh(new THREE.CircleGeometry(.05,32),M.visorClear,g,{y:1.78,z:.09,rx:-1.05,cast:false});
  const topRim=mesh(new THREE.TorusGeometry(.05,.008,8,32),M.plasticGray,g,{y:1.78,z:.09,rx:-1.05});
  add('casco',[helm,hTop,hLow,hring,winRim],g,V3(-.15,1.72,.06));
  add('ventana',[win,topWin,topRim],g,V3(.07,1.66,.2));
  const filtVis=new THREE.Group(); filtVis.position.set(0,1.6,.02); g.add(filtVis);
  const filt=mesh(new THREE.SphereGeometry(.198,48,24,Math.PI*.2,Math.PI*.6,Math.PI*.24,Math.PI*.29),M.gold,filtVis);
  add('filtro',[filt],g,V3(.12,1.75,.15));
  // luces a los lados del casco
  const lamps=[]; const lampL=[];
  for(const s of[-1,1]){ const b=mesh(new RoundedBoxGeometry(.05,.06,.08,2,.012),M.plasticGray,g,{x:s*.2,y:1.62,z:.06});
    const lens=mesh(new THREE.CircleGeometry(.02,20),new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xfff2c8,emissiveIntensity:0}),g,{x:s*.2,y:1.62,z:.101}); lamps.push(b,lens); lampL.push(lens); }
  add('luces',lamps,g,V3(.24,1.64,.08));
  // panel de control del pecho
  const pan=mesh(new RoundedBoxGeometry(.24,.12,.07,3,.012),M.plasticGray,g,{y:1.24,z:.2,rx:-.25});
  const scr=mesh(new THREE.PlaneGeometry(.09,.05),new THREE.MeshStandardMaterial({color:0x0c1a14,emissive:0x2c8f5c,emissiveIntensity:.5,roughness:.3}),g,{x:-.05,y:1.25,z:.236,rx:-.25});
  const kn=[]; for(let i=0;i<3;i++) kn.push(mesh(new THREE.CylinderGeometry(.013,.013,.02,16),M.plasticDark,g,{x:.035+i*.032,y:1.25,z:.24,rx:Math.PI/2-.25}));
  add('panel',[pan,scr,...kn],g,V3(0,1.3,.25));
  // mochila = puerta de entrada (bisagra a la izquierda del traje)
  const door=new THREE.Group(); door.position.set(.23,1.02,-.17); g.add(door);
  const pack=mesh(new RoundedBoxGeometry(.46,.62,.24,6,.06),M.orlanW,door,{x:-.23,y:.31,z:-.12});
  const pRim=mesh(new THREE.TorusGeometry(.27,.008,8,40),M.alu,door,{x:-.23,y:.31,z:.0}); pRim.scale.set(.85,1.1,1);
  const lever=mesh(tube([[-.47,.25,-.1],[-.5,.3,-.08],[-.5,.38,-.08]],.012),M.alu,door);
  add('mochila',[pack,pRim,lever],g,V3(.0,1.4,-.38));
  const hatch=mesh(new THREE.CircleGeometry(.24,40),M.rubberDark,g,{y:1.33,z:-.172,ry:Math.PI}); hatch.scale.set(.85,1.1,1);
  add('entrada',[hatch],g,V3(-.08,1.33,-.2));
  const fr=o.franja==='azul'?M.azul:M.red;
  for(const ag of P.arms) mesh(sweep([[0,-.17,-.004],[0,-.23,0]],{nT:4,wr:0,r:()=>[.093,.09],ref:V3(1,0,0)}),fr,ag);
  for(const lg of P.legs) mesh(sweep([[.009,-.24,.066],[.01,-.31,.09]],{nT:4,wr:0,r:()=>[.119,.126]}),fr,lg);
  mesh(new THREE.SphereGeometry(.1915,48,8,Math.PI*1.2,Math.PI*.6,Math.PI*.05,Math.PI*.08),fr,g,{y:1.6,z:.02});
  // guantes y anillos
  const gl=[], rings=[];
  P.wrists.forEach((wr,i)=>{ const s=i?1:-1; const hh=hand(wr,s,{shell:M.glove,tips:M.rubberDark,ring:M.alu}); gl.push(...hh.parts.filter(p=>p!==hh.ring)); rings.push(hh.ring); });
  add('guantes',[...gl,...rings],P.wrists[0],V3(0,-.14,.06));
  // cuerdas de seguridad (dos ganchos en la cintura)
  const teth=[]; for(const s of[-1,1]){ teth.push(mesh(tube([[s*.12,1.02,.14],[s*.16,.9,.17],[s*.15,.8,.15]],.006,16),M.webBlue,g)); teth.push(mesh(new THREE.TorusGeometry(.025,.006,8,20),M.alu,g,{x:s*.15,y:.78,z:.15,ry:Math.PI/2})); }
  add('cuerdas',teth,g,V3(-.17,.84,.19));
  // botas
  const boots=[];
  P.legs.forEach((lg,i)=>{ const s=i?1:-1; const b=new THREE.Group(); b.position.set(s*.02,-.86,.03); P.pies[i].add(b);
    boots.push(mesh(new RoundedBoxGeometry(.14,.13,.29,4,.05),M.orlanW,b,{y:-.045,z:.03}));
    boots.push(mesh(new RoundedBoxGeometry(.145,.028,.3,3,.012),M.rubberDark,b,{y:-.108,z:.03})); });
  add('botas',boots,P.legs[0],V3(-.03,-.92,.2));
  const flag=mesh(new THREE.PlaneGeometry(.085,.05),new THREE.MeshPhysicalMaterial({map:flagTex('su'),roughness:.8,sheen:.6}),P.arms[1],{x:.093,y:-.06,z:.01,ry:Math.PI/2-.1});
  add('bandera',[flag],P.arms[1],V3(.1,-.04,.01));
  return {g,P,y0:1.18};
}
export function emu(o={}){ mats();
  const {g,P,inflate}=body({brazos:o.brazos,mat:M.emuW,seed:51,bulk:1.06,kneeRibs:[[.4,.62,4,.05]],elbowRibs:[[.42,.6,3,.04]],wr:.01});
  const add=()=>{};
  // torso superior rígido (HUT) y parte inferior (LTA)
  const hut=mesh(new RoundedBoxGeometry(.5,.4,.33,6,.11),M.emuW,g,{y:1.36,z:-.01});
  const waist=mesh(new THREE.TorusGeometry(.18,.016,10,48),M.alu,g,{y:.99,rx:Math.PI/2}); waist.scale.set(1,.75,1);
  add('hut',[hut],g,V3(-.19,1.42,.15));
  add('lta',[P.torso,waist],g,V3(.12,.96,.15));
  // cojinetes del brazo (permiten girar sin que el traje se resista)
  const brg=[]; for(const ag of P.arms){ brg.push(mesh(new THREE.TorusGeometry(.088,.012,10,40),M.alu,ag,{y:-.04,rx:Math.PI/2})); brg.push(mesh(new THREE.TorusGeometry(.08,.01,10,40),M.alu,ag,{y:-.16,rx:Math.PI/2})); }
  add('cojinetes',brg,P.arms[0],V3(-.06,-.1,.06));
  // casco: burbuja + EVVA con visor dorado, persianas, 2 lámparas y cámara
  const ring=mesh(new THREE.CylinderGeometry(.14,.145,.04,48),M.alu,P.neck,{y:0});
  const head=new THREE.Group(); head.position.y=.16; P.neck.add(head);
  const man=mesh(new THREE.SphereGeometry(.095,32,24),M.mannequin,head,{y:-.005}); man.scale.set(.9,1.12,1);
  const cap=mesh(new THREE.SphereGeometry(.1,32,20,0,Math.PI*2,0,Math.PI*.5),M.snoopyW,head,{y:.012}); cap.scale.set(.93,1.12,1.03);
  const bubble=mesh(new THREE.SphereGeometry(.172,64,40,0,Math.PI*2,0,Math.PI*.78),M.bubble,P.neck,{y:.15,cast:false});
  const ev=new THREE.Group(); ev.position.y=.15; P.neck.add(ev);
  const shell=mesh(new THREE.SphereGeometry(.186,64,40,Math.PI*1.1,Math.PI*.8,0,Math.PI*.72),M.shellWhite,ev);
  const crown=mesh(new THREE.SphereGeometry(.188,64,20,0,Math.PI*2,0,Math.PI*.18),M.shellWhite,ev);
  const vp=new THREE.Group(); ev.add(vp);
  const visor=mesh(new THREE.SphereGeometry(.183,64,40,Math.PI*.12,Math.PI*.76,Math.PI*.2,Math.PI*.44),M.gold,vp);
  add('casco',[bubble,ring,cap],P.neck,V3(-.13,.2,.1));
  add('evva',[visor,shell,crown],P.neck,V3(.06,.26,.16));
  const lamps=[], lampL=[];
  for(const s of[-1,1]){ const b=mesh(new RoundedBoxGeometry(.06,.05,.1,2,.012),M.plasticDark,ev,{x:s*.2,y:.06,z:.03});
    const lens=mesh(new THREE.CircleGeometry(.018,20),new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xfff2c8,emissiveIntensity:0}),ev,{x:s*.2,y:.06,z:.081}); lamps.push(b,lens); lampL.push(lens); }
  const camB=mesh(new RoundedBoxGeometry(.05,.05,.07,2,.01),M.plasticDark,ev,{x:-.205,y:-.01,z:.04});
  const camL=mesh(new THREE.CircleGeometry(.014,20),M.mirror,ev,{x:-.205,y:-.01,z:.076});
  add('luces',[...lamps,camB,camL],P.neck,V3(.22,.22,.08));
  // módulo de pantalla y control (DCM) en el pecho
  const dcm=mesh(new RoundedBoxGeometry(.24,.13,.09,3,.012),M.plasticGray,g,{y:1.25,z:.22,rx:-.3});
  const dsp=mesh(new THREE.PlaneGeometry(.1,.035),new THREE.MeshStandardMaterial({color:0x0b1410,emissive:0xd23a2a,emissiveIntensity:.6}),g,{y:1.272,z:.262,rx:-.3});
  const dk=[]; [[-.08,M.anoBlue],[-.03,M.plasticDark],[.03,M.plasticDark],[.08,M.anoRed]].forEach(([x,m])=>dk.push(mesh(new THREE.CylinderGeometry(.013,.013,.022,16),m,g,{x,y:1.225,z:.268,rx:Math.PI/2-.3})));
  add('dcm',[dcm,dsp,...dk],g,V3(0,1.31,.27));
  // mochila PLSS y SAFER debajo
  const plss=mesh(new RoundedBoxGeometry(.52,.66,.24,6,.05),M.emuW,g,{y:1.29,z:-.3});
  const plssTop=mesh(new RoundedBoxGeometry(.48,.08,.2,4,.03),M.emuW,g,{y:1.65,z:-.3});
  add('plss',[plss,plssTop],g,V3(.22,1.45,-.34));
  // guantes con calentadores, espejo y lista en la muñeca izquierda
  const gl=[], rings=[];
  P.wrists.forEach((wr,i)=>{ const s=i?1:-1; const hh=hand(wr,s,{shell:M.glove,tips:M.rubberDark,ring:M.alu}); gl.push(...hh.parts.filter(p=>p!==hh.ring)); rings.push(hh.ring);
    gl.push(mesh(tube([[s*-.02,-.08,.04],[s*-.03,-.13,.05],[s*-.02,-.18,.045]],.0035,10),M.anoRed,wr)); });
  add('guantes',[...gl,...rings],P.wrists[0],V3(0,-.14,.06));
  // cuerdas de seguridad (anillos en D de la cintura)
  const teth=[]; for(const s of[-1,1]){ teth.push(mesh(new THREE.TorusGeometry(.022,.005,8,20,Math.PI*1.4),M.alu,g,{x:s*.17,y:.96,z:.1,ry:Math.PI/2})); }
  teth.push(mesh(tube([[.17,.95,.11],[.22,.8,.14],[.18,.66,.12]],.006,16),M.webBlue,g));
  add('cuerdas',teth,g,V3(.2,.84,.17));
  if(o.franja) for(const lg of P.legs) mesh(sweep([[.007,-.2,.055],[.01,-.29,.082]],{nT:4,wr:0,r:()=>[.121,.128]}),M.red,lg);
  // botas
  const boots=[];
  P.legs.forEach((lg,i)=>{ const s=i?1:-1; const b=new THREE.Group(); b.position.set(s*.02,-.86,.03); P.pies[i].add(b);
    boots.push(mesh(new RoundedBoxGeometry(.14,.13,.3,4,.05),M.emuW,b,{y:-.045,z:.03}));
    boots.push(mesh(new RoundedBoxGeometry(.145,.03,.31,3,.012),M.plasticGray,b,{y:-.108,z:.03})); });
  add('botas',boots,P.legs[0],V3(-.03,-.92,.2));
  const flag=mesh(new THREE.PlaneGeometry(.1,.053),new THREE.MeshPhysicalMaterial({map:flagTex('us'),roughness:.8,sheen:.6}),P.arms[1],{x:.095,y:-.07,z:.01,ry:Math.PI/2-.1});
  add('bandera',[flag],P.arms[1],V3(.1,-.04,.01));
  return {g,P,y0:1.18};
}
export function g4c(o={}){ mats();
  const {g,P,inflate}=body({brazos:o.brazos,mat:M.gem,seed:91,bulk:1.0,wr:.02,kneeRibs:[[.42,.6,3,.04]]});
  const add=()=>{};
  add('cubierta',[P.torso],g,V3(.12,1.0,.14));
  const ring=mesh(new THREE.CylinderGeometry(.13,.135,.05,40),M.alu,P.neck,{y:0});
  const head=new THREE.Group(); head.position.y=.16; P.neck.add(head); const man=mesh(new THREE.SphereGeometry(.095,32,24),M.mannequin,head,{y:-.005}); man.scale.set(.9,1.12,1);
  const helm=mesh(new THREE.SphereGeometry(.165,56,36,Math.PI*1.08,Math.PI*.84,0,Math.PI*.84),M.shellWhite,P.neck,{y:.15}); helm.scale.set(1,1.05,1.08);
  const crown=mesh(new THREE.SphereGeometry(.166,56,14,0,Math.PI*2,0,Math.PI*.2),M.shellWhite,P.neck,{y:.15}); crown.scale.set(1,1.05,1.08);
  const visor=mesh(new THREE.SphereGeometry(.166,48,28,Math.PI*.12,Math.PI*.76,Math.PI*.24,Math.PI*.44),M.visorClear,P.neck,{y:.15,cast:false}); visor.scale.set(1,1.05,1.08);
  const vp=new THREE.Group(); vp.position.y=.15; P.neck.add(vp); const gold=mesh(new THREE.SphereGeometry(.172,48,28,Math.PI*.12,Math.PI*.76,Math.PI*.2,Math.PI*.46),M.gold,vp); gold.scale.set(1,1.05,1.08);
  add('casco',[helm,crown,ring,visor],P.neck,V3(-.14,.22,.06)); add('visorOro',[gold],P.neck,V3(.06,.27,.16));
  // conectores y módulo de ventilación en el pecho
  const ch=[]; ch.push(mesh(new RoundedBoxGeometry(.16,.12,.06,3,.012),M.plasticGray,g,{y:1.2,z:.155}));
  for(const [x,m] of [[-.05,M.anoBlue],[.05,M.anoRed]]) ch.push(mesh(new THREE.CylinderGeometry(.022,.022,.04,18),m,g,{x,y:1.1,z:.15,rx:Math.PI/2}));
  add('pecho',ch,g,V3(0,1.24,.2));
  // guantes (sobreguantes) y botas
  const gl=[], rings=[]; P.wrists.forEach((wr,i)=>{ const s=i?1:-1; const hh=hand(wr,s,{shell:M.gemGlove,ring:M.alu}); gl.push(...hh.parts.filter(p=>p!==hh.ring)); rings.push(hh.ring); });
  add('guantes',[...gl,...rings],P.wrists[1],V3(0,-.14,.06));
  const boots=[]; P.legs.forEach((lg,i)=>{ const s=i?1:-1; const b=new THREE.Group(); b.position.set(s*.02,-.86,.02); P.pies[i].add(b);
    boots.push(mesh(new RoundedBoxGeometry(.11,.12,.27,4,.04),M.gem,b,{y:-.05,z:.035})); boots.push(mesh(new THREE.CylinderGeometry(.07,.074,.18,28),M.gem,b,{y:.06})); boots.push(mesh(new RoundedBoxGeometry(.115,.025,.28,3,.01),M.rubberDark,b,{y:-.108,z:.035})); });
  add('botas',boots,P.legs[0],V3(-.03,-.9,.2));
  const flag=mesh(new THREE.PlaneGeometry(.09,.048),new THREE.MeshPhysicalMaterial({map:flagTex('us'),roughness:.8}),P.arms[1],{x:.088,y:-.08,z:.01,ry:Math.PI/2-.1});
  add('bandera',[flag],P.arms[1],V3(.09,-.06,.01));
  return {g,P,y0:1.18};
}
