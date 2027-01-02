"""Relieve real de la Luna y Marte y rutas de las sondas (ideas 103, 105, 130 y 135). Corre en GitHub: desde el chat no se llega a la NASA ni al USGS."""
import sys, os, json, time, urllib.request, urllib.parse
UA = {'User-Agent': 'Orbita/1.0 (https://alfparedes27-coder.github.io/orbita-sistema-solar/)'}; LOG = []
def di(*a): t = ' '.join(map(str, a)); print(t, flush=True); LOG.append(t)
def baja(u, t=120, r=None):
    h = dict(UA); 
    if r: h['Range'] = r
    return urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=t).read()
def horizons(**q):
    q = {'format': 'text', **q}; return baja('https://ssd.jpl.nasa.gov/api/horizons.api?' + urllib.parse.urlencode(q)).decode()
GEO = 'https://pds-geosciences.wustl.edu/'; USGS = 'https://planetarymaps.usgs.gov/mosaic/'; LROC = 'https://pds.lroc.im-ldi.com/data/LRO-L-LROC-5-RDR-V1.0/LROLRC_2001/'
def tantear():
    import rasterio
    di(horizons(COMMAND="'MB'")[:60000])
    for u in [USGS + 'Lunar_LRO_LOLA_Global_LDEM_118m_Mar2014.tif', USGS + 'Mars_MGS_MOLA_DEM_mosaic_global_463m.tif', USGS + 'Mars/HRSC_MOLA_Blend/Mars_HRSC_MOLA_BlendDEM_Global_200mp_v2.tif', USGS + 'Mars_HRSC_MOLA_BlendDEM_Global_200mp_v2.tif',
              USGS + 'Lunar_LRO_LROC-WAC_Mosaic_global_100m_June2013.tif', USGS + 'Mars_Viking_MDIM21_ClrMosaic_global_232m.tif', USGS + 'Lunar_LRO_LrocKaguya_DEMmerge_60N60S_512ppd.tif', USGS + 'LolaKaguya_Topo/Lunar_LRO_LOLAKaguya_DEMmerge_60N60S_512ppd.tif',
              'https://asc-pds-services.s3.us-west-2.amazonaws.com/mosaic/mars2020_trn/HiRISE/JEZ_hirise_soc_006_DTM_MOLAtopography_DeltaGeoid_1m_Eqc_latTs0_lon0_blend40.tif', USGS + 'mars2020_trn/HiRISE/JEZ_hirise_soc_006_DTM_MOLAtopography_DeltaGeoid_1m_Eqc_latTs0_lon0_blend40.tif',
              USGS + 'mars2020_trn/HiRISE/JEZ_hirise_soc_006_orthoMosaic_25cm_Eqc_latTs0_lon0_first.tif', USGS + 'mars2020_trn/CTX/JEZ_ctx_B_soc_008_DTM_MOLAtopography_DeltaGeoid_20m_Eqc_latTs0_lon0.tif',
              'https://pgda.gsfc.nasa.gov/data/LOLA_20mpp/LDEM_80S_20MPP_ADJ.TIF', 'https://pgda.gsfc.nasa.gov/data/LOLA_5mpp/Site01/Site01_final_adj_5mpp_surf.tif', 'https://pgda.gsfc.nasa.gov/data/LOLA_5mpp/87S/ldem_87s_5mpp.tif',
              GEO + 'lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/polar/jp2/ldem_85s_20m.jp2', GEO + 'lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/polar/img/ldem_80s_80m.lbl',
              LROC + 'DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF', LROC.replace('im-ldi.com', 'asu.edu') + 'DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF', LROC + 'DATA/SDP/NAC_DTM/APOLLO11/NAC_DTM_APOLLO11.TIF']:
        try:
            t = time.time()
            if u.endswith('.lbl'): di('OK', u, len(baja(u))); continue
            with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_TIMEOUT='60', GDAL_HTTP_USERAGENT=UA['User-Agent']):
                with rasterio.open('/vsicurl/' + u) as d: di('OK', u, d.width, d.height, d.count, d.dtypes[0], d.res, d.bounds, d.nodata, d.block_shapes[0], d.overviews(1), str(d.crs)[:300], round(time.time() - t, 1), 's')
        except Exception as e: di('NO', u, repr(e)[:160])
    for u in ['https://pgda.gsfc.nasa.gov/products/78', 'https://pgda.gsfc.nasa.gov/products/90', LROC + 'DATA/SDP/NAC_DTM/APOLLO17/', 'https://planetarymaps.usgs.gov/mosaic/', 'https://astrogeology.usgs.gov/search/map/mars_mgs_mola_mex_hrsc_blended_dem_global_200m', 'https://trek.nasa.gov/moon/TrekWS/rest/cat/metadata/stac/collections']:
        try:
            import re; b = baja(u).decode('utf8', 'replace'); di('PAGINA', u, len(b), sorted(set(re.findall(r'href="([^"]+)"', b)))[:150])
        except Exception as e: di('NO', u, repr(e)[:160])
    os.makedirs('datos', exist_ok=True); open('datos/tanteo.txt', 'w').write('\n'.join(LOG))

# ---------------- sondas: vectores heliocéntricos (UA, UA/día, eclíptica J2000), adelgazados para que la curva entre puntos falle menos de TOL
SONDAS = dict(mariner2=-2, mom=-3, akatsuki=-5, pioneer6=-6, pioneer8=-20, escapadeAzul=-9, escapadeOro=-10, pioneer10=-23, pioneer11=-24, juice=-28, stardust=-29, ds1=-30, voyager1=-31, voyager2=-32, hayabusa2=-37, genesis=-47,
  lucy=-49, pathfinder=-530, ulysses=-55, juno=-61, emm=-62, apex=-64, marcoA=-65, marcoB=-66, curiosity=-76, mro=-74, galileo=-77, spitzer=-79, cassini=-82, phoenix=-84, hera=-91, near=-93, parker=-96, newhorizons=-98,
  equuleus=-101, ice=-111, bepi=-121, hayabusa=-130, dart=-135, epoxi=-140, tgo=-143, solo=-144, clipper=-159, perseverance=-168, nozomi=-178, neascout=-182, insight=-189, maven=-202, dawn=-203, contour=-204, rosetta=-226,
  kepler=-227, stereoA=-234, stereoB=-235, messenger=-236, mmx=-239, trailblazer=-242, venusExpress=-248, opportunity=-253, spirit=-254, psyche=-255, marsExpress=-41, odyssey=-53, herschel=-486, planck=-489, biosentinel=-70007,
  starman=-143205, omotenashi=-75, flashlight=-164, apolo8=-399080, apolo10=-399100, apolo10LM=-399101, apolo11=-399110, lucyCentaur=-490, webb=-170, euclid=-680, roman=-211, soho=-21, aditya=-156, chandra=-151)
ORBITAS = dict(marsExpress=(-41, 499), odyssey=(-53, 499), mro=(-74, 499), tgo=(-143, 499), maven=(-202, 499), emm=(-62, 499), escapadeAzul=(-9, 499), escapadeOro=(-10, 499), lro=(-85, 301), danuri=(-155, 301), chandrayaan2=(-152, 301), chandrayaan3P=(-169, 399),
  themisB=(-192, 301), themisC=(-193, 301), capstone=(-1176, 301), juno=(-61, 599), bepi=(-121, 199), akatsuki=(-5, 299), mmx=(-239, 499), chandra=(-151, 399), tess=(-95, 399), hubble=(-48, 399))
def tabla(t): return [l.split(',') for l in t.split('$$SOE')[1].split('$$EOE')[0].strip().split('\n')]
def rango(i, c='500@10', tipo='VECTORS', a='1960-01-02', b='2049-12-30', paso='1 d', extra=None):
    import re
    for _ in range(5):
        t = horizons(COMMAND=f"'{i}'", OBJ_DATA="'NO'", MAKE_EPHEM="'YES'", EPHEM_TYPE=f"'{tipo}'", CENTER=f"'{c}'", START_TIME=f"'{a}'", STOP_TIME=f"'{b}'", STEP_SIZE=f"'{paso}'", REF_PLANE="'ECLIPTIC'", OUT_UNITS="'AU-D'" if tipo == 'VECTORS' else "'KM-D'", CSV_FORMAT="'YES'", **(extra or {}))
        if '$$SOE' in t: return tabla(t), a, b
        m = re.search(r'(prior to|after) A\.D\. (\d{4}-[A-Z]{3}-\d+ [\d:.]+)', t)
        if not m: return None, t[-400:], ''
        import datetime as D
        x = D.datetime.strptime(m[2].split('.')[0], '%Y-%b-%d %H:%M:%S')
        if m[1] == 'after': b = (x - D.timedelta(minutes=2)).strftime('%Y-%b-%d %H:%M')
        else: a = (x + D.timedelta(minutes=2)).strftime('%Y-%b-%d %H:%M')
    return None, 'sin rango', ''
def sonda():
    import numpy as np
    out = {}
    for k, i in SONDAS.items():
        try:
            f, a, b = rango(i, extra={'VEC_TABLE': "'2'"})
            if not f: di('NO', k, i, a); continue
            M = np.array([[float(x) for x in [r[0]] + r[2:8]] for r in f]); n = len(M)
            # codicioso: el tramo más largo cuya curva de Hermite no se aparte más de TOL
            def err(p, q):
                if q - p < 2: return 0
                h = M[q, 0] - M[p, 0]; s = ((M[p + 1:q, 0] - M[p, 0])/h)[:, None]
                H = (1 + 2*s)*(1 - s)**2*M[p, 1:4] + s*(1 - s)**2*h*M[p, 4:7] + s*s*(3 - 2*s)*M[q, 1:4] + s*s*(s - 1)*h*M[q, 4:7]
                return (np.linalg.norm(H - M[p + 1:q, 1:4], axis=1)/np.maximum(.3, np.linalg.norm(M[p + 1:q, 1:4], axis=1))).max()
            K = [0]; p = 0
            while p < n - 1:
                lo, hi = 1, 2
                while p + hi < n and err(p, p + hi) < 3e-4: lo = hi; hi *= 2
                hi = min(hi, n - 1 - p)
                while lo < hi:
                    m = (lo + hi + 1)//2
                    if err(p, p + m) < 3e-4: lo = m
                    else: hi = m - 1
                p += max(1, lo); K.append(p)
            out[k] = [[round(float(M[j, 0]), 3)] + [float('%.6g' % x) for x in M[j, 1:]] for j in K]
            di('OK', k, i, a, b, n, '->', len(K))
        except Exception as e: di('NO', k, i, repr(e)[:200])
        time.sleep(.5)
    orb = {}
    for k, (i, c) in ORBITAS.items():
        for a, b in (('2026-12-20', '2026-12-21'), ('2025-11-20', '2025-11-21'), ('2024-12-20', '2024-12-21'), ('2023-09-20', '2023-09-21'), ('2026-04-01', '2026-04-02'), ('2027-12-20', '2027-12-21'), ('2028-03-20', '2028-03-21')):
            try:
                f, x, y = rango(i, f'500@{c}', 'ELEMENTS', a, b, '1 d')
                if f: r = f[0]; orb[k] = dict(c=c, jd=float(r[0]), e=float(r[2]), i=float(r[4]), O=float(r[5]), w=float(r[6]), ma=float(r[9]), a=float(r[11]), P=float(r[13]), fecha=a); di('ORB', k, orb[k]); break
                di('sin', k, a, x[-160:].replace('\n', ' '))
            except Exception as e: di('NO', k, repr(e)[:200])
    os.makedirs('simulaciones/sondas', exist_ok=True); json.dump(dict(fuente='NASA/JPL Horizons', v=out, orb=orb), open('simulaciones/sondas/rutas.json', 'w'), separators=(',', ':')); open('datos/tanteo.txt', 'w').write('\n'.join(LOG))

def dart():
    t = horizons(COMMAND="'-135'", OBJ_DATA="'NO'", MAKE_EPHEM="'YES'", EPHEM_TYPE="'VECTORS'", CENTER="'500@10'", START_TIME="'2021-11-24 08:00'", STOP_TIME="'2022-09-26 22:00'", STEP_SIZE="'60'", REF_PLANE="'ECLIPTIC'", OUT_UNITS="'AU-D'", CSV_FORMAT="'YES'", VEC_TABLE="'2'"); open('datos/dart.txt', 'w').write(t)

# ---------------- relieve: cuadrados encajados, cada uno la mitad del anterior, 1025 x 1025 alturas
R_ = dict(luna=1737400., marte=3396190.); N = 1024
def capas():
    L = LROC + 'DATA/SDP/NAC_DTM/'
    return dict(
      luna=dict(dem=[USGS + 'Lunar_LRO_LOLA_Global_LDEM_118m_Mar2014.tif', USGS + 'LolaKaguya_Topo/Lunar_LRO_LOLAKaguya_DEMmerge_60N60S_512ppd.tif'], img=[USGS + 'Lunar_LRO_LROC-WAC_Mosaic_global_100m_June2013.tif']),
      marte=dict(dem=[USGS + 'Mars/HRSC_MOLA_Blend/Mars_HRSC_MOLA_BlendDEM_Global_200mp_v2.tif'], img=[USGS + 'Mars_Viking_MDIM21_ClrMosaic_global_232m.tif']))
PG = 'https://pgda.gsfc.nasa.gov/data/'; PD = GEO + 'lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/polar/'
P20 = [PG + 'LOLA_20mpp/LDEM_80S_20MPP_ADJ.TIF', PD + 'jp2/ldem_80s_20m.jp2']; P5 = [PG + 'LOLA_5mpp/Site01/Site01_final_adj_5mpp_surf.tif', PD + 'jp2/ldem_875s_5m.jp2']
LUGARES = dict(
  apolo17=dict(m='luna', lat=20.1908, lon=30.7717, km=2048, n=12, dem=[[LROC + 'DATA/SDP/NAC_DTM/APOLLO17/NAC_DTM_APOLLO17.TIF']]),
  apolo11=dict(m='luna', lat=.67416, lon=23.47314, km=2048, n=12, dem=[[LROC + 'DATA/SDP/NAC_DTM/APOLLO11/NAC_DTM_APOLLO11.TIF']]),
  tycho=dict(m='luna', lat=-43.34195, lon=-11.35587, km=2048, n=11, dem=[[LROC + 'DATA/SDP/NAC_DTM/TYCHOPK/NAC_DTM_TYCHOPK.TIF']]),
  jezero=dict(m='marte', lat=18.4447, lon=77.4508, km=4096, n=13, dem=[USGS + 'mars2020_trn/CTX/JEZ_ctx_B_soc_008_DTM_MOLAtopography_DeltaGeoid_20m_Eqc_latTs0_lon0.tif', USGS + 'mars2020_trn/HiRISE/JEZ_hirise_soc_006_DTM_MOLAtopography_DeltaGeoid_1m_Eqc_latTs0_lon0_blend40.tif'], img=[USGS + 'mars2020_trn/HiRISE/JEZ_hirise_soc_006_orthoMosaic_25cm_Eqc_latTs0_lon0_first.tif']),
  gale=dict(m='marte', lat=-4.5895, lon=137.4417, km=4096, n=13, pag=('mars_msl_gale_merged_dem_1m', 'mars_msl_gale_merged_orthophoto_mosaic_25cm')),
  polosur=dict(m='luna', lat=-90, lon=0, km=512, n=3, dem=[P20], sinimg=True),
  shackleton=dict(m='luna', lat=-89.45, lon=222.7, km=512, n=9, dem=[P20, P5], sinimg=True))
# rectángulos en latitud y longitud para volar: puntos por grado
CAMPOS = dict(valles=dict(m='marte', lon=-100, lat=0, w=72, h=18, ppd=64), vallesfino=dict(m='marte', lon=-80, lat=-4, w=16, h=12, ppd=256), olimpo=dict(m='marte', lon=-142, lat=27, w=16, h=16, ppd=128), caldera=dict(m='marte', lon=-135, lat=20, w=4, h=4, ppd=256))
ABIERTOS = {}
def abre(u):
    import rasterio, subprocess
    if isinstance(u, list):   # archivo que no se deja leer por pedazos: se baja entero; si falla, la copia del PDS
        for x in u:
            f = '/tmp/' + x.split('/')[-1]
            if os.path.exists(f) or subprocess.run(['curl', '-fsSL', '--retry', '4', '--retry-delay', '20', '-A', UA['User-Agent'], '-o', f, x]).returncode == 0: di('bajado', f, os.path.getsize(f)); return abre(f)
            di('NO bajó', x)
        raise OSError('no se pudo bajar')
    if u not in ABIERTOS:
        d = rasterio.open(u if u[0] == '/' else '/vsicurl/' + u); c = d.crs.to_dict() if d.crs else {}; w = d.crs.to_wkt() if d.crs else ''
        deg = d.res[0] < .05 and d.bounds.right <= 361
        import re
        def par(n, z=0):
            m = re.search(r'PARAMETER\["' + n + r'",\s*([-\d.]+)', w, re.I); return float(m[1]) if m else z
        ABIERTOS[u] = (d, 'deg' if deg else 'polo' if 'tereographic' in w else 'eqc', par('standard_parallel_1') if not c.get('lat_ts') else c['lat_ts'], par('central_meridian'))
        di('abre', u.split('/')[-1], ABIERTOS[u][1:], d.res, d.nodata, d.scales, d.offsets)
    return ABIERTOS[u]
POOL = None; DIR = {}
def directo(u, d, b, c0, f0, W0, H0, H, W):
    """TIFF sin comprimir, un renglón por tira: pide solo los bytes que hacen falta, muchos a la vez. None si el archivo no es así"""
    import numpy as np, urllib3
    from concurrent.futures import ThreadPoolExecutor
    global POOL
    if (u, b) not in DIR:
        of = lambda y: int(d.get_tag_item(f'BLOCK_OFFSET_0_{y}', 'TIFF', bidx=b) or -1); pix = d.count if d.interleaving is not None and 'pixel' in str(d.interleaving).lower() else 1; rb = d.width*pix*np.dtype(d.dtypes[b - 1]).itemsize
        a, m, z = of(0), of(d.height//2), of(d.height - 1); DIR[u, b] = (a, rb, pix) if d.compression is None and d.block_shapes[b - 1] == (1, d.width) and a > 0 and m - a == rb*(d.height//2) and z - a == rb*(d.height - 1) else None; di('directo', u.split('/')[-1], b, DIR[u, b], d.compression, a, m, z)
    if not DIR[u, b]: return None
    o0, rb, pix = DIR[u, b]; t = np.dtype(d.dtypes[b - 1]); ys = np.minimum(f0 + ((np.arange(H) + .5)*H0/H).astype(int), d.height - 1); xs = np.minimum(((np.arange(W) + .5)*W0/W).astype(int), W0 - 1)*pix + (b - 1 if pix > 1 else 0)
    POOL = POOL or urllib3.PoolManager(maxsize=48, retries=urllib3.Retry(8, backoff_factor=.6, status_forcelist=(429, 500, 502, 503, 504)), headers=UA, timeout=60); A = np.zeros((H, W), 'f4')
    def una(k):
        a = o0 + int(ys[k])*rb + c0*pix*t.itemsize; n = W0*pix*t.itemsize
        for z in range(6):
            q = POOL.request('GET', u, headers={**UA, 'Range': f'bytes={a}-{a + n - 1}'})
            if q.status == 206 and len(q.data) == n: A[k] = np.frombuffer(q.data, t)[xs]; return
            time.sleep(1 + z)
        raise OSError(f'renglón {ys[k]}: {q.status}')
    with ThreadPoolExecutor(40) as E: list(E.map(una, range(H)))
    return A
def muestra(u, lat, lon, R, paso, bandas=1):
    """valores de la fuente u en lat/lon (grados), suavizados al tamaño paso (m). NaN donde no hay"""
    import numpy as np, rasterio
    from rasterio.windows import Window
    from scipy.ndimage import map_coordinates
    d, tipo, sp, lc = abre(u); u = str(u); g = np.pi/180
    if tipo == 'deg': x = (lon + 180) % 360 - 180; y = lat; px = d.res[0]*g*R
    elif tipo == 'eqc': x = R*np.cos(sp*g)*((lon - lc + 180) % 360 - 180)*g; y = R*lat*g; px = d.res[0]
    else: r = 2*R*np.tan((90 + lat)*g/2); x = r*np.sin(lon*g); y = r*np.cos(lon*g); px = d.res[0]
    b = d.bounds; c = (x - b.left)/d.res[0] - .5; f = (b.top - y)/d.res[1] - .5
    k = max(1, paso/px); c0, c1 = int(max(0, np.floor(c.min()) - 2*k - 2)), int(min(d.width, np.ceil(c.max()) + 2*k + 3)); f0, f1 = int(max(0, np.floor(f.min()) - 2*k - 2)), int(min(d.height, np.ceil(f.max()) + 2*k + 3))
    sal = np.full((bandas,) + lat.shape, np.nan, 'f4')
    if c1 - c0 < 4 or f1 - f0 < 4: return sal
    so = 3 if k > 1.5 else 1; W = max(2, min(c1 - c0, int(round((c1 - c0)/k*so)))); H = max(2, min(f1 - f0, int(round((f1 - f0)/k*so))))
    for bi in range(bandas):
        for z in range(4):
            try:
                A = directo(u, d, min(bi, d.count - 1) + 1, c0, f0, c1 - c0, f1 - f0, H, W) if u[0] == 'h' else None
                if A is None: A = d.read(min(bi, d.count - 1) + 1, window=Window(c0, f0, c1 - c0, f1 - f0), out_shape=(H, W)).astype('f4')
                break
            except Exception as e: di('reintento', u.split('/')[-1], repr(e)[:120]); time.sleep(4)
        nd = d.nodata; mal = ~np.isfinite(A) | (A < -3e4) | (A > 3e4)
        if nd is not None and np.isfinite(nd): mal |= A == nd
        sc, of = d.scales[0], d.offsets[0]; A = A*sc + of
        A[mal] = 0; w = (~mal).astype('f4')
        if so == 3:
            from scipy.ndimage import uniform_filter
            A = uniform_filter(A, 3); w = uniform_filter(w, 3)
        cc = [(f - f0 + .5)*H/(f1 - f0) - .5, (c - c0 + .5)*W/(c1 - c0) - .5]
        a = map_coordinates(A, cc, order=1, cval=0); q = map_coordinates(w, cc, order=1, cval=0)
        sal[bi] = np.where(q > .6, a/np.maximum(q, .01), np.nan)
    return sal
def junta(S, lat, lon, R, paso, bandas=1, igualar=False):
    """capas de la más gruesa a la más fina; la fina entra con borde suave y corregida de altura media"""
    import numpy as np
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    B = None
    for u in S:
        if 'LOLAKaguya' in str(u) and paso > 130 or 'global_ldem_118m' in str(u).lower() and paso < 50 or paso > 300 and any(x in str(u) for x in ('NAC_DTM', 'mars2020', 'MSL_')): continue   # cada fuente solo donde aporta
        t0 = time.time()
        try: A = muestra(u, lat, lon, R, paso, bandas)
        except Exception as e: di('NO', u, repr(e)[:200]); continue
        di('   ', str(u).split('/')[-1], round(time.time() - t0), 's')
        if B is None: B = A; continue
        ok = np.isfinite(A).all(0)
        if igualar: ok &= A[0] > 1
        if ok.sum() < 400: continue
        o2 = ok.copy(); o2[0, :] |= ok[0, :]; d = distance_transform_edt(np.pad(ok, 1, constant_values=True))[1:-1, 1:-1]; w = np.clip(d/30, 0, 1); w = w*w*(3 - 2*w)
        for b in range(bandas):
            a = np.where(ok, A[b], 0)
            if igualar:   # foto fina en gris: detalle sobre el color grueso
                s = 24; m = gaussian_filter(a, s)/np.maximum(.01, gaussian_filter(ok.astype('f4'), s)); a = B[b]*np.clip(a/np.maximum(8, .5*m + .5*a[ok].mean()), .3, 2)
            else: a = a + np.nanmedian((B[b] - A[b])[ok])*(1 if abs(np.nanmedian((B[b] - A[b])[ok])) > 0 else 0)
            B[b] = np.where(ok, np.where(np.isfinite(B[b]), B[b]*(1 - w) + a*w, a), B[b])
        di('   entra', str(u).split('/')[-1], 'cubre', round(float(ok.mean()), 2))
    return B
def rellena(a):
    import numpy as np
    from scipy.ndimage import distance_transform_edt
    m = ~np.isfinite(a)
    if m.any() and not m.all(): i = distance_transform_edt(m, return_distances=False, return_indices=True); a = a[tuple(i)]
    return a
def empaca(h, ruta, q):
    import numpy as np, gzip
    b = float(np.floor(h.min())); q = max(q, (h.max() - h.min())/65000); v = np.round((h - b)/q).astype('i4'); p = v.copy(); p[:, 1:] -= v[:, :-1]; p[1:, :] -= v[:-1, :]; p[1:, 1:] += v[:-1, :-1]
    z = ((p << 1) ^ (p >> 31)).astype('u4'); z = np.minimum(z, 2**17 - 1); z = (p & 65535).astype('u2'); by = np.concatenate([(z & 255).astype('u1').ravel(), (z >> 8).astype('u1').ravel()]).tobytes()
    open(ruta, 'wb').write(gzip.compress(by, 9, mtime=0)); return b, q
def azi(x, y, lat0, lon0, R):
    import numpy as np
    g = np.pi/180; rho = np.hypot(x, y); c = rho/R; r = np.maximum(rho, 1e-6); s, k = np.sin(lat0*g), np.cos(lat0*g)
    la = np.arcsin(np.clip(np.cos(c)*s + y*np.sin(c)*k/r, -1, 1)); lo = lon0*g + np.arctan2(x*np.sin(c), r*k*np.cos(c) - y*s*np.sin(c)); return la/g, lo/g
def foto(I, ruta, gris):
    import numpy as np
    from PIL import Image
    I = np.stack([rellena(x) for x in I]); J = np.clip(I, 0, 255).astype('u1'); Image.fromarray(J[0]).convert('RGB').save(ruta, quality=72, method=6) if gris else Image.fromarray(J.transpose(1, 2, 0)).save(ruta, quality=74, method=6)
def relieve(cuales=None):
    import numpy as np, rasterio
    from scipy.ndimage import zoom
    D0 = 'simulaciones/relieve/datos/'; os.makedirs(D0, exist_ok=True); G = capas()
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_TIMEOUT='120', GDAL_HTTP_MAX_RETRY='5', GDAL_HTTP_RETRY_DELAY='3', GDAL_HTTP_USERAGENT=UA['User-Agent'], GDAL_CACHEMAX=2 << 30, VSI_CACHE='TRUE', CPL_VSIL_CURL_CACHE_SIZE='200000000'):
        for k, L in LUGARES.items():
            if cuales and k not in cuales: continue
            try:
                if 'pag' in L:
                    import re
                    U = [sorted(set(re.findall(r'https?://[^"\' <>]+?\.tif\b', baja('https://astrogeology.usgs.gov/search/map/' + x).decode('utf8', 'replace'))), key=len) for x in L['pag']]; di('páginas', U); L['dem'], L['img'] = [U[0][:1]], U[1][:1]
                R = R_[L['m']]; S = ([] if k in ('polosur', 'shackleton') else G[L['m']]['dem']) + L['dem']; I = G[L['m']]['img'] + L.get('img', []); pad = None; niv = []
                for n in range(L['n']):
                    T = L['km']*1000/2**n; e = (np.arange(N + 1)/N - .5)*T; x, y = np.meshgrid(e, -e); la, lo = azi(x, y, L['lat'], L['lon'], R); paso = T/N; t = time.time()
                    h = rellena(junta(S, la, lo, R, paso)[0]).astype('f8')
                    if pad is not None:   # el borde se pega al nivel de afuera
                        q = pad[N//4:3*N//4 + 1, N//4:3*N//4 + 1]; i = np.arange(N + 1)/2; i0 = np.minimum(i.astype(int), N//2 - 1); f = i - i0; q = q[i0]*(1 - f)[:, None] + q[i0 + 1]*f[:, None]; q = q[:, i0]*(1 - f) + q[:, i0 + 1]*f
                        u = np.abs(np.arange(N + 1)/N*2 - 1); m = np.maximum(u[None], u[:, None]); w = np.clip((1 - m)/.12, 0, 1); w = w*w*(3 - 2*w); h = q*(1 - w) + h*w
                    b, qz = empaca(h, f'{D0}{k}-{n}.gz', max(.01, paso/60)); pad = np.round((h - b)/qz)*qz + b
                    if not L.get('sinimg'): c = (np.arange(N)+.5)/N - .5; x, y = np.meshgrid(c*T, -c*T); la, lo = azi(x, y, L['lat'], L['lon'], R); foto(junta(I, la, lo, R, paso, 1 if L['m'] == 'luna' else 3, True), f'{D0}{k}-{n}.webp', L['m'] == 'luna')
                    niv.append(dict(T=T, b=b, q=qz)); di(k, n, round(T), 'm; paso', round(paso, 2), 'alturas', round(h.min(), 1), round(h.max(), 1), 'centro', round(h[N//2, N//2], 1), os.path.getsize(f'{D0}{k}-{n}.gz')//1000, 'KB', round(time.time() - t), 's')
                json.dump(dict(tipo='azi', mundo=L['m'], lat=L['lat'], lon=L['lon'], R=R, N=N, niv=niv, foto=not L.get('sinimg')), open(f'{D0}{k}.json', 'w'))
            except Exception as e: import traceback; di('FALLA', k, traceback.format_exc()[-900:])
        for k, L in CAMPOS.items():
            if cuales and k not in cuales: continue
            try:
                t = time.time(); R = R_[L['m']]; nx, ny = L['w']*L['ppd'], L['h']*L['ppd']; lo, la = np.meshgrid(L['lon'] + np.arange(nx + 1)/L['ppd'], L['lat'] - np.arange(ny + 1)/L['ppd']); paso = np.pi/180*R/L['ppd']
                h = rellena(junta(G['marte']['dem'], la, lo, R, paso)[0]); b, q = empaca(h, f'{D0}{k}.gz', paso/80); di(k, h.shape, h.min(), h.max(), os.path.getsize(f'{D0}{k}.gz')//1000, 'KB')
                lo, la = np.meshgrid(L['lon'] + (np.arange(nx)+.5)/L['ppd'], L['lat'] - (np.arange(ny)+.5)/L['ppd']); foto(junta(G['marte']['img'], la, lo, R, paso, 3), f'{D0}{k}.webp', False)
                json.dump(dict(tipo='grados', mundo='marte', R=R, lon=L['lon'], lat=L['lat'], ppd=L['ppd'], nx=nx, ny=ny, b=b, q=q), open(f'{D0}{k}.json', 'w')); di(k, round(time.time() - t), 's')
            except Exception as e: import traceback; di('FALLA', k, traceback.format_exc()[-900:])
    open('datos/tanteo-' + (cuales or ['todo'])[0] + '.txt', 'w').write('\n'.join(LOG))
if __name__ == '__main__': a = sys.argv[1].split(':'); globals()[a[0]](*([a[1].split(',')] if len(a) > 1 else []))
