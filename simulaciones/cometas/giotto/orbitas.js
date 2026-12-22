// Órbitas del encuentro con Halley: la Tierra (elementos medios de JPL), el cometa (elementos de su paso de 1986) y Giotto,
// calculada como la única órbita que sale de la Tierra el 3 jul 1985 y llega a Halley el 14 mar 1986 (problema de Lambert).
// Comprobación: el choque de velocidades sale en 68,39 km/s (publicado: 68,4) y Halley a 0,792 UA del Sol el 6 mar (publicado: 0,792).
const D = Math.PI/180;
export const MU = 2.9591220828559e-4, KMS = 149597870.7/86400;   // UA³/día² · km/s por UA/día
export const jd=(s)=>Date.parse(s)/864e5+2440587.5;
const kep=(M,e)=>{M=((M+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;let E=e>.8?Math.sign(M)*Math.PI*.8:M;for(let i=0;i<60;i++){const d=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-13)break;}return E;};
const rot=(x,y,i,om,w)=>{const c=Math.cos,s=Math.sin;return [x*(c(om)*c(w)-s(om)*s(w)*c(i))-y*(c(om)*s(w)+s(om)*c(w)*c(i)), x*(s(om)*c(w)+c(om)*s(w)*c(i))-y*(s(om)*s(w)-c(om)*c(w)*c(i)), x*s(w)*s(i)+y*c(w)*s(i)];};
export const earth=(t)=>{const T=(t-2451545)/36525,a=1.00000261,e=.01671123-.00004392*T,L=(100.46457166+35999.37244981*T)*D,wb=(102.93768193+.32327364*T)*D,E=kep(L-wb,e);return rot(a*(Math.cos(E)-e),a*Math.sqrt(1-e*e)*Math.sin(E),0,0,wb);};
export const H={q:.5871036,e:.9672766,i:162.23925,om:58.14397+.6983,w:111.84664,tp:2446470.95892}; const a=H.q/(1-H.e);
export const halley=(t)=>{const E=kep(Math.sqrt(MU/a**3)*(t-H.tp),H.e);return rot(a*(Math.cos(E)-H.e),a*Math.sqrt(1-H.e**2)*Math.sin(E),H.i*D,H.om*D,H.w*D);};
const n=v=>Math.hypot(...v),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const C=z=>z>1e-6?(1-Math.cos(Math.sqrt(z)))/z:z<-1e-6?(Math.cosh(Math.sqrt(-z))-1)/-z:.5-z/24, S=z=>z>1e-6?(Math.sqrt(z)-Math.sin(Math.sqrt(z)))/Math.sqrt(z)**3:z<-1e-6?(Math.sinh(Math.sqrt(-z))-Math.sqrt(-z))/Math.sqrt(-z)**3:1/6-z/120;
const lam=(r1,r2,t)=>{const R1=n(r1),R2=n(r2);let th=Math.acos(dot(r1,r2)/R1/R2);if(r1[0]*r2[1]-r1[1]*r2[0]<0)th=2*Math.PI-th;const A=Math.sin(th)*Math.sqrt(R1*R2/(1-Math.cos(th))),y=z=>R1+R2+A*(z*S(z)-1)/Math.sqrt(C(z)),F=z=>(y(z)/C(z))**1.5*S(z)+A*Math.sqrt(y(z))-Math.sqrt(MU)*t;let lo=-20,hi=4*Math.PI**2-1e-6;while(y(lo)<0)lo+=.05;for(let k=0;k<200;k++){const m=(lo+hi)/2;F(m)>0?hi=m:lo=m;}const z=(lo+hi)/2,Y=y(z),f=1-Y/R1,g=A*Math.sqrt(Y/MU),gd=1-Y/R2;return{v1:mul(sub(r2,mul(r1,f)),1/g),v2:mul(sub(mul(r2,gd),r1),1/g),th:th/D};};
export const T1 = jd('1985-07-03T19:30:00Z'), T2 = jd('1986-03-14T00:03:02Z');
const LA = lam(earth(T1), halley(T2), T2 - T1), ve = mul(sub(earth(T1 + .01), earth(T1 - .01)), 50), vh = mul(sub(halley(T2 + .01), halley(T2 - .01)), 50);
export const VREL = n(sub(LA.v2, vh))*KMS, VSAL = n(sub(LA.v1, ve))*KMS;
// camino de Giotto, paso a paso con la gravedad del Sol
export const CAMINO = (() => { const N = 520, h = (T2 - T1)/N, ac = (r) => mul(r, -MU/n(r)**3), S = (a, b, k) => a.map((x, i) => x + b[i]*k); let r = earth(T1), v = LA.v1; const L = [r]; for (let i = 0; i < N + 60; i++){ const k1 = ac(r), v2 = S(v, k1, h/2), k2 = ac(S(r, v, h/2)), v3 = S(v, k2, h/2), k3 = ac(S(r, v2, h/2)), v4 = S(v, k3, h), k4 = ac(S(r, v3, h)); r = r.map((x, j) => x + h/6*(v[j] + 2*v2[j] + 2*v3[j] + v4[j])); v = v.map((x, j) => x + h/6*(k1[j] + 2*k2[j] + 2*k3[j] + k4[j])); L.push(r); } return { L, h }; })();
export const giotto = (t) => { const k = Math.max(0, Math.min(CAMINO.L.length - 1.001, (t - T1)/CAMINO.h)), i = Math.floor(k), f = k - i; return CAMINO.L[i].map((x, j) => x + (CAMINO.L[i+1][j] - x)*f); };
export const dist = (a, b) => n(sub(a, b)), largo = n;
// el siguiente viaje: del perihelio de 1986 al del 28 jul 2061
export const T61 = jd('2061-07-28T00:00:00Z'); const a2 = Math.cbrt(MU*((T61 - H.tp)/2/Math.PI)**2), e2 = 1 - H.q/a2; export const LEJOS = a2*(1 + e2);
export const halleyLargo = (t) => { const E = kep(Math.sqrt(MU/a2**3)*(t - H.tp), e2); return rot(a2*(Math.cos(E) - e2), a2*Math.sqrt(1 - e2*e2)*Math.sin(E), H.i*D, H.om*D, H.w*D); };
