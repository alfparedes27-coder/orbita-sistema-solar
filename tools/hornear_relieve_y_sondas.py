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
if __name__ == '__main__': globals()[sys.argv[1]]()
