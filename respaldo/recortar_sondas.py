"""Deja de cada ruta de JPL Horizons (salida de hornear_relieve_y_sondas.py sonda) solo el viaje hasta que la nave llega a su mundo. python3 tools/recortar_sondas.py entrada.json"""
import json, sys, datetime as D
d = json.load(open(sys.argv[1])); J = lambda s: (D.datetime.fromisoformat(s) - D.datetime(2000, 1, 1, 12)).total_seconds()/86400 + 2451545
# llegada (fecha, mundo) → desde ahí la nave se dibuja con su planeta
L = dict(juno=('2016-07-05', 'Jupiter'), galileo=('1995-12-07', 'Jupiter'), cassini=('2004-07-01', 'Saturn'), messenger=('2011-03-18', 'Mercury'), bepi=('2026-11-21', 'Mercury'), akatsuki=('2015-12-07', 'Venus'), venusExpress=('2006-04-11', 'Venus'),
  mom=('2014-09-24', 'Mars'), mro=('2006-03-10', 'Mars'), odyssey=('2001-10-24', 'Mars'), tgo=('2016-10-19', 'Mars'), maven=('2014-09-22', 'Mars'), emm=('2021-02-09', 'Mars'), marsExpress=('2003-12-25', 'Mars'), pathfinder=('1997-07-04', 'Mars'), phoenix=('2008-05-25', 'Mars'),
  curiosity=('2012-08-06', 'Mars'), perseverance=('2021-02-18', 'Mars'), insight=('2018-11-26', 'Mars'), opportunity=('2004-01-25', 'Mars'), spirit=('2004-01-04', 'Mars'), escapadeAzul=('2027-09-11', 'Mars'), escapadeOro=('2027-09-09', 'Mars'), juice=('2031-07-20', 'Jupiter'), clipper=('2030-04-11', 'Jupiter'))
FUERA = 'apolo8 apolo10 apolo10LM apolo11 webb euclid roman soho aditya chandra biosentinel'.split(); o = {}
for k, v in d['v'].items():
    if k in FUERA: continue
    f = J(L[k][0]) if k in L else 2467000; f = min(f, 2466200); q = [r for r in v if r[0] <= f]; n = next((r for r in v if r[0] > f), None)
    if n and k not in L: q.append(n)
    o[k] = dict(l=[round(J(L[k][0]), 1), L[k][1]] if k in L else None, v=[x for r in q for x in [round(r[0] - 2451545, 2)] + [round(y, 5) for y in r[1:4]] + [round(y, 7) for y in r[4:7]]])
    print(k, len(v), '->', len(q), q[0][0], q[-1][0])
orb = {k: {**{a: round(x, 4) if isinstance(x, float) else x for a, x in v.items()}} for k, v in d['orb'].items() if v['e'] < 1}
json.dump(dict(fuente=d['fuente'], v=o, orb=orb), open('simulaciones/sondas/rutas.json', 'w'), separators=(',', ':'))
