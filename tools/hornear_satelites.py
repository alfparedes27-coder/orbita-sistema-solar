#!/usr/bin/env python3
"""Baja de CelesTrak las órbitas de los satélites y el catálogo histórico, y los guarda compactos para simulaciones/satelites/.
Se corre en GitHub (satelites.yml). Datos: Fuerza Espacial de Estados Unidos, a través de CelesTrak.

Formato de cada .bin (gzip): uint32 = largo de la cabecera, cabecera JSON {fecha, n, cols:[[nombre, tipo]], …} y las columnas seguidas."""
import array, csv, datetime as dt, gzip, io, json, os, struct, sys, time, urllib.request

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'simulaciones', 'satelites')
GP, DIA0 = 'https://celestrak.org/NORAD/elements/gp.php?GROUP=%s&FORMAT=csv', dt.date(1957, 1, 1)
# el primero que coincide manda
TIPOS = [('estaciones', ['stations']), ('starlink', ['starlink']), ('internet', ['oneweb', 'kuiper', 'qianfan', 'hulianwang']), ('gps', ['gps-ops', 'glo-ops', 'galileo', 'beidou', 'sbas']),
         ('clima', ['weather', 'resource', 'sarsat', 'dmc', 'planet', 'spire']), ('ciencia', ['science', 'geodetic', 'education', 'engineering']), ('geo', ['geo', 'intelsat', 'ses'])]
BASURA = [('fengyun', ['fengyun-1c-debris', '1999-025']), ('iridium', ['iridium-33-debris']), ('cosmos2251', ['cosmos-2251-debris']), ('cosmos1408', ['cosmos-1408-debris', '1982-092'])]


def baja(u, intentos=3):
    for k in range(intentos):
        try:
            r = urllib.request.Request(u, headers={'User-Agent': 'orbita-sistema-solar (proyecto educativo; github.com/alfparedes27-coder)'})
            t = urllib.request.urlopen(r, timeout=120).read().decode('utf8', 'replace')
            if ',' in t[:200]: return list(csv.DictReader(io.StringIO(t)))
            print('sin datos', u, t[:120]); return []
        except Exception as x: print('fallo', u, x); time.sleep(8*(k + 1))
    return []


def dia(s):
    try: return max(0, (dt.date.fromisoformat(s[:10]) - DIA0).days)
    except ValueError: return 0


def escribe(nombre, cab, cols):
    n = len(cols[0][2]); cab = {'n': n, 'cols': [[c, t] for c, t, _ in cols], **cab}; h = json.dumps(cab, ensure_ascii=False, separators=(',', ':')).encode(); h += b' '*(-(len(h) + 4) % 4)
    b = struct.pack('<I', len(h)) + h
    for _, t, v in cols:
        a = array.array({'u8': 'B', 'u16': 'H', 'u32': 'I', 'i16': 'h'}[t], v).tobytes(); b += a + b'\0'*(-len(a) % 4)
    g = gzip.compress(b, 9, mtime=0); open(os.path.join(OUT, nombre), 'wb').write(g); print(nombre, n, 'objetos', len(g)//1024, 'KB')


def main():
    os.makedirs(OUT, exist_ok=True); cat = baja('https://celestrak.org/pub/satcat.csv'); print('catálogo', len(cat))
    if len(cat) < 50000: sys.exit('catálogo incompleto')
    paises = sorted({c['OWNER'] for c in cat}); ip = {p: i for i, p in enumerate(paises)}; de = {c['NORAD_CAT_ID']: c for c in cat}
    ob, tipo = {}, {}; nombres = [t for t, _ in TIPOS] + ['otros'] + [b for b, _ in BASURA]
    act = baja(GP % 'active'); print('activos', len(act)); time.sleep(3)
    if len(act) < 8000: sys.exit('lista de activos incompleta')
    for o in act: ob[o['NORAD_CAT_ID']] = o
    for k, (t, gs) in enumerate(TIPOS):
        for g in gs:
            L = baja(GP % g, 2); print(t, g, len(L)); time.sleep(3)
            for o in L:
                i = o['NORAD_CAT_ID']; ob.setdefault(i, o); tipo.setdefault(i, k)
    for k, (t, gs) in enumerate(BASURA):
        for g in gs:
            L = baja(GP % g, 2); print(t, g, len(L)); time.sleep(3)
            for o in L: ob[o['NORAD_CAT_ID']] = o; tipo[o['NORAD_CAT_ID']] = len(TIPOS) + 1 + k
            if L: break
    for i in (39151, 39441, 5, 27386):      # Pegaso y Krysaor (Ecuador), Vanguard 1 (el más antiguo) y Envisat: ya no funcionan, pero siguen arriba
        for o in baja('https://celestrak.org/NORAD/elements/gp.php?CATNR=%d&FORMAT=csv' % i, 2): ob.setdefault(o['NORAD_CAT_ID'], o); print('especial', o['OBJECT_NAME'])
        time.sleep(3)
    L = sorted(ob.values(), key=lambda o: (tipo.get(o['NORAD_CAT_ID'], len(TIPOS)), int(o['NORAD_CAT_ID'])))
    e0 = dt.datetime(2020, 1, 1); ang = lambda s: round(float(s) % 360/360*65536) % 65536; c = lambda o: de.get(o['NORAD_CAT_ID'], {})
    escribe('vivos.bin', {'fecha': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'tipos': nombres, 'paises': paises, 'nombres': '\n'.join(o['OBJECT_NAME'].strip() for o in L)}, [
        ('id', 'u32', [int(o['NORAD_CAT_ID']) for o in L]), ('epoca', 'u32', [int((dt.datetime.fromisoformat(o['EPOCH'][:26]) - e0).total_seconds()) for o in L]), ('n', 'u32', [round(float(o['MEAN_MOTION'])*1e8) for o in L]), ('e', 'u32', [round(float(o['ECCENTRICITY'])*1e9) for o in L]),
        ('i', 'u16', [round(float(o['INCLINATION'])/180*65535) for o in L]), ('O', 'u16', [ang(o['RA_OF_ASC_NODE']) for o in L]), ('w', 'u16', [ang(o['ARG_OF_PERICENTER']) for o in L]), ('M', 'u16', [ang(o['MEAN_ANOMALY']) for o in L]), ('nd', 'i16', [max(-32767, min(32767, round(float(o['MEAN_MOTION_DOT'])*1e6))) for o in L]),
        ('dia', 'u16', [dia(c(o).get('LAUNCH_DATE', '')) for o in L]), ('tipo', 'u8', [tipo.get(o['NORAD_CAT_ID'], len(TIPOS)) for o in L]), ('pais', 'u8', [ip.get(c(o).get('OWNER'), 255) for o in L])])
    H = [c for c in cat if c.get('LAUNCH_DATE') and c.get('ORBIT_CENTER', 'EA') in ('EA', '') and c.get('INCLINATION') and c.get('APOGEE') and c.get('PERIGEE')]; km = lambda s: max(0, min(65535, round(float(s)))); K = {'PAY': 0, 'R/B': 1, 'DEB': 2}
    escribe('historia.bin', {'fecha': dt.date.today().isoformat(), 'paises': paises, 'total': len(cat)}, [('sube', 'u16', [dia(c['LAUNCH_DATE']) for c in H]), ('baja', 'u16', [dia(c['DECAY_DATE']) if c['DECAY_DATE'] else 65535 for c in H]), ('i', 'u16', [round(float(c['INCLINATION'])*100) for c in H]), ('ap', 'u16', [km(c['APOGEE']) for c in H]), ('pe', 'u16', [km(c['PERIGEE']) for c in H]),
        ('clase', 'u8', [K.get(c['OBJECT_TYPE'], 3) for c in H]), ('pais', 'u8', [ip[c['OWNER']] for c in H])])
    ec = [(c['OBJECT_NAME'], c['NORAD_CAT_ID'], c['LAUNCH_DATE'], c['DECAY_DATE'], c['OWNER']) for c in cat if c['OWNER'] in ('ECU', 'ECUA') or 'PEGASO' in c['OBJECT_NAME'] or 'KRYSAOR' in c['OBJECT_NAME']]; print('Ecuador', ec)


if __name__ == '__main__': main()
