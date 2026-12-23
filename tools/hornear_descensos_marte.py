#!/usr/bin/env python3
"""Hornea los descensos reales en Marte para el simulador «Rumbo a Marte».
Entrada: simulaciones/cabo-canaveral/marte/jpl-descensos.txt, vectores de JPL Horizons (centro de Marte, 500@499; km y km/s; hora TDB).
Salida:  simulaciones/cabo-canaveral/marte/jpl.js, con nodos [s desde la entrada, altura km, vel. vertical km/s, velocidad km/s, km que faltan]
La altura se mide sobre el lugar de aterrizaje y la velocidad es respecto al suelo (se quita el giro de Marte).
Uso: python3 tools/hornear_descensos_marte.py [--ver]"""
import json, os, sys
import numpy as np
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'simulaciones', 'cabo-canaveral', 'marte')
W, GM, R_ENTRADA = 7.088218e-5, 42828.37, 3522.2      # giro de Marte (rad/s), GM (km³/s²) y radio donde se cuenta la entrada (km)
VER = '--ver' in sys.argv
# dTDB: segundos TDB − UTC de esa fecha; lat: latitud del lugar (JPL); abre: hay paracaídas en el archivo
M = {'m2020': dict(dia='2021-02-18', d=69.184, lat=18.4446, tipo='sky', abre=False),
     'msl': dict(dia='2012-08-06', d=67.184, lat=-4.5895, tipo='sky', abre=True),
     'phx': dict(dia='2008-05-25', d=65.184, lat=68.2188, tipo='retro', abre=True, suelta=.94),
     'merb': dict(dia='2004-01-25', d=64.184, lat=-1.9462, tipo='bags', abre=True),
     'mera': dict(dia='2004-01-04', d=64.184, lat=-14.5684, tipo='bags', abre=True),
     'insight': dict(dia='2018-11-26', d=69.184, lat=4.502, tipo='retro', abre=True, suelta=1.1)}
hs = lambda s: sum(float(x)*k for x, k in zip(s.split(':'), (3600, 60, 1)))
crudo, k = {}, None
for l in open(os.path.join(AQUI, 'jpl-descensos.txt'), encoding='utf-8'):
    if l.startswith('//') or not l.strip(): continue
    if l[0] == '#': k, a, b = l[1:].split(); crudo[k] = [hs(a), hs(b), []]
    else: crudo[k][2].append([float(x) for x in l.split()])
u = lambda v: v/np.linalg.norm(v)
def kepler_atras(r, v, dt, n=4000):                     # vacío: solo la gravedad de Marte (RK4)
    h = dt/n; f = lambda r: -GM*r/np.linalg.norm(r)**3
    for _ in range(n):
        k1v = f(r); k1r = v; k2v = f(r+h/2*k1r); k2r = v+h/2*k1v; k3v = f(r+h/2*k2r); k3r = v+h/2*k2v; k4v = f(r+h*k3r); k4r = v+h*k3v
        r = r+h/6*(k1r+2*k2r+2*k3r+k4r); v = v+h/6*(k1v+2*k2v+2*k3v+k4v)
    return r, v
sal = {}
for k, c in M.items():
    a, b, F = crudo[k]; F = np.array(F); n = len(F); T = np.linspace(a, b, n) - c['d']; r, v = F[:, :3], F[:, 3:]; h = T[1]-T[0]
    # copia fiel: el salto entre filas debe ser la velocidad media por el tiempo
    e = np.linalg.norm(np.diff(r, axis=0) - (v[1:]+v[:-1])*h/2, axis=1); assert e.max() < 3, (k, e.max())
    # polo de Marte en este marco: sale de cómo gira el suelo ya aterrizado y de la latitud conocida
    up = u(r[-1]); este = u(v[-1] - up*np.dot(v[-1], up)); norte = np.cross(up, este); f = np.radians(c['lat'])
    polo = np.sin(f)*up + np.cos(f)*norte; Rs = np.linalg.norm(r[-1])
    vr = lambda r, v: v - W*np.cross(polo, r)
    def fijo(r, t):                                      # al marco que gira con Marte (tiempo 0 = última fila)
        w = -W*(t-T[-1]); return r*np.cos(w) + np.cross(polo, r)*np.sin(w) + polo*np.dot(polo, r)*(1-np.cos(w))
    alt = np.linalg.norm(r, axis=1) - Rs; V = np.array([vr(r[i], v[i]) for i in range(n)]); s = np.linalg.norm(V, axis=1); vz = np.array([np.dot(V[i], u(r[i])) for i in range(n)])
    i = next(i for i in range(n) if alt[i] < R_ENTRADA-Rs) - 1; te = T[i] + (alt[i]-(R_ENTRADA-Rs))/(alt[i]-alt[i+1])*h
    G = np.array([u(fijo(r[i], T[i])) for i in range(n)]); suelo = u(fijo(r[-1], T[-1]))
    falta = np.array([np.arccos(np.clip(np.dot(g, suelo), -1, 1))*Rs for g in G])
    nod = [[T[i]-te, alt[i], vz[i], s[i], falta[i]] for i in range(n)]
    j = next(i for i in range(n) if alt[i] < .012 and s[i] < .02); vuelo = nod[:j] if k != 'msl' else nod[:j]
    if k == 'm2020': vuelo = [x for x in nod if x[0] < 239]
    # antes de la primera fila: caída en el vacío
    antes = []
    for t in (-960, -840, -720, -600, -480, -360, -240, -150):
        if t < nod[0][0]-20:
            ra, va = kepler_atras(r[0], v[0], t-nod[0][0]); A = vr(ra, va); ta = te+t
            antes.append([t, np.linalg.norm(ra)-Rs, np.dot(A, u(ra)), np.linalg.norm(A), np.arccos(np.clip(np.dot(u(fijo(ra, ta)), suelo), -1, 1))*Rs])
    # apertura del paracaídas: dónde cae el salto de velocidad entre dos filas
    if c['abre']:
        q = max(range(8, len(vuelo)-1), key=lambda i: (s[i]-s[i+1]) - (s[i-1]-s[i]) if s[i] < .6 else -9)
        A0 = (s[q]-s[q-1])/h; av = (vz[q]-vz[q-1])/h; ds = np.linalg.norm(fijo(r[q+1], T[q+1])-fijo(r[q], T[q])); mejor = None   # abierto, frena como v²: 1/v crece en línea recta
        for tc in np.arange(.1, h, .05):
            vc = s[q]+A0*tc; res = h-tc; kk = (1/s[q+1]-1/vc)/res; L = s[q]*tc+A0*tc*tc/2 + np.log(vc/s[q+1])/kk
            if mejor is None or abs(L-ds) < mejor[0]: mejor = (abs(L-ds), tc, vc)
        _, tc, vc = mejor; f2 = tc/h; zc = alt[q]+vz[q]*tc+av*tc*tc/2
        chute = vuelo[q][0]+tc; vuelo.insert(q+1, [chute, zc, vz[q]+av*tc, vc, falta[q]+(falta[q+1]-falta[q])*min(1, f2*1.25)])
        res = h-tc; kk = (1/s[q+1]-1/vc)/res; a1, b1 = vuelo[q+1], vuelo[q+2]; x = .3; hh = lambda i, j: (2*x**3-3*x*x+1)*a1[i]+(x**3-2*x*x+x)*res*a1[j]+(3*x*x-2*x**3)*b1[i]+(x**3-x*x)*res*b1[j]
        vm = 1/(1/vc+kk*x*res); vuelo.insert(q+2, [chute+x*res, hh(1, 2), a1[2]+(b1[2]-a1[2])*(vc-vm)/(vc-s[q+1]), vm, a1[4]+(b1[4]-a1[4])*np.log(vc/vm)/np.log(vc/s[q+1])])
    else:
        chute = 240.; l = vuelo[-1]; dt = chute-l[0]; vuelo.append([chute, l[1]+l[2]*dt, l[2]-.0002*dt, l[3]-.0031*dt, l[4]-np.sqrt(l[3]**2-l[2]**2)*dt])
    cruza = lambda z: next(p[0]+((p[1]-z)/(p[1]-q[1])*(q[0]-p[0]) if q else (p[1]-z)/-p[2]) for p, q in zip(vuelo[4:], vuelo[5:]+[None]) if p[1] >= z and (not q or z > q[1]))
    fin, ev = [], {'chute': chute, 'shield': chute+(15 if c['tipo'] == 'retro' else 20)}
    if k == 'msl':
        td = 431.6; ev |= dict(backshell=375.9, crane=412.5, touch=td); vuelo = [x for x in vuelo if x[0] < 409]; fin = [[412.5, .0143, -.00075, .00075, 0], [td, 0, -.00075, .00075, 0]]
    elif k == 'm2020':                                   # el archivo del JPL no trae el paracaídas: de aquí al suelo, valores publicados
        td = 411; ev |= dict(backshell=351, crane=399, touch=td); z = vuelo[-1][4]
        fin = [[246, 11.55, -.105, .20, max(.3, z-1.4)], [261, 10.1, -.092, .13, max(.2, z-2.6)], [300, 6.6, -.09, .092, .1], [351, 2.1, -.088, .088, .02], [375, .55, -.04, .042, 0], [392, .04, -.009, .009, 0], [399, .0093, -.00075, .00075, 0], [td, 0, -.00075, .00075, 0]]
    elif c['tipo'] == 'retro':
        ev['backshell'] = cruza(c['suelta']); l = vuelo[-1]
        if l[1] > .06: fin = [[l[0]+8, .017, -.0024, .0026, 0]]; td = l[0]+8+.017/.0024
        else: td = l[0]+l[1]/.0024*.8
        fin.append([td, 0, -.0024, .0024, 0]); ev['touch'] = td
    else:
        rad = cruza(.134); td = min(rad+5.6, nod[j][0]-.3); ev |= dict(bags=cruza(.284), rad=rad, cut=rad+(td-rad)*.55, touch=td, bridle=chute+30)
        vuelo = [x for x in vuelo if x[1] > .15]; fin = [[rad, .134, -.072, .073, .03], [ev['cut'], .012, -.0005, .003, .01], [td, 0, -.0095, .010, 0]]
    m = min(range(len(vuelo)-1), key=lambda i: (vuelo[i+1][3]-vuelo[i][3])/(vuelo[i+1][0]-vuelo[i][0]) if vuelo[i][0] < 200 else 9)
    ev['freno'] = (vuelo[m][0]+vuelo[m+1][0])/2; cal = max((x for x in vuelo if x[0] < 200), key=lambda x: x[3]**3*np.exp(-x[1]/21)); ev['calor'] = cal[0]
    # rumbo de llegada: desde dónde venía al entrar
    g = u(fijo(r[4], T[4])); t = u(g - suelo*np.dot(g, suelo)); pf = polo; Ef = u(np.cross(pf, suelo)); Nf = np.cross(suelo, Ef); rumbo = (np.degrees(np.arctan2(np.dot(t, Ef), np.dot(t, Nf)))+180) % 360
    seg = c['dia']+'T%02d:%02d:%06.3fZ' % (te//3600, te % 3600//60, te % 60)
    sal[k] = dict(entrada=seg, rumbo=round(rumbo, 1), hasta=None if c['abre'] else 240, ev={a: round(float(b), 1) for a, b in ev.items()},
                  nodos=[[round(float(x[0]), 1), round(max(0, float(x[1])), 4), round(float(x[2]), 5), round(float(x[3]), 5), round(max(0, float(x[4])), 2)] for x in antes+vuelo+fin])
    if VER:
        f = lambda x: '%02d:%02d:%04.1f' % ((te+x)//3600, (te+x) % 3600//60, (te+x) % 60)
        print(k, 'entrada', seg, '%.0f km/h' % (3600*np.interp(0, [x[0] for x in nod], s)), 'rumbo %.1f' % rumbo, 'polo a %.2f° del eje z' % np.degrees(np.arccos(polo[2])), 'error máx. entre filas %.2f km' % e.max(), 'paracaídas %.1f km a %.0f m/s' % (vuelo and next(x[1] for x in vuelo if x[0] >= chute-.01), 1000*next(x[3] for x in vuelo if x[0] >= chute-.01)), 'recorrido %.0f km' % np.interp(0, [x[0] for x in nod], falta))
        print('   ', {a: (round(float(b), 1), f(b)) for a, b in ev.items()})
crucero = json.load(open(os.path.join(AQUI, 'jpl-viaje.json'), encoding='utf-8'))
with open(os.path.join(AQUI, 'jpl.js'), 'w', encoding='utf-8') as o:
    o.write('// Generado con tools/hornear_descensos_marte.py a partir de JPL Horizons. No editar a mano.\n// DESCENSO: nodos [s desde la entrada, altura km, velocidad vertical km/s, velocidad respecto al suelo km/s, km que faltan hasta el sitio]\nexport const DESCENSO = {\n')
    o.write(',\n'.join(f" {k}:"+json.dumps(x, separators=(',', ':')) for k, x in sal.items()))
    o.write('\n};\n// VIAJE: [día juliano TDB, x, y, z (UA), vx, vy, vz (UA/día)], Sol al centro, eclíptica J2000\nexport const VIAJE = '+json.dumps(crucero, separators=(',', ':'))+';\n')
print('jpl.js', os.path.getsize(os.path.join(AQUI, 'jpl.js'))//1024, 'KB')
