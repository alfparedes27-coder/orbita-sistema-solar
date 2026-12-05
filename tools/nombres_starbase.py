"""Uso único: lista los elementos con nombre de Starbase en OpenStreetMap (centro y etiquetas) para ubicar los lugares de la simulación."""
import json, urllib.request, urllib.parse, sys
BOX = '25.955,-97.215,26.012,-97.14'
Q = f'[out:json][timeout:120];(nwr["name"]({BOX});nwr["man_made"]({BOX});nwr["aeroway"]({BOX});nwr["landuse"="industrial"]({BOX}););out center tags;'
for url in ['https://overpass-api.de/api/interpreter', 'https://lz4.overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter']:
    try:
        req = urllib.request.Request(url, data=urllib.parse.urlencode({'data': Q}).encode(), headers={'User-Agent': 'orbita-sistema-solar (educational project)'})
        d = json.load(urllib.request.urlopen(req, timeout=200))
        out = []
        for x in d['elements']:
            c = x.get('center') or {'lat': x.get('lat'), 'lon': x.get('lon')}
            out.append([x['type'], x['id'], round(c['lat'], 6) if c['lat'] else None, round(c['lon'], 6) if c['lon'] else None, x.get('tags', {})])
        json.dump(out, open('tools/nombres-starbase.json', 'w'), ensure_ascii=False, indent=0); print(len(out)); sys.exit(0)
    except Exception as e: print('falla', url, e)
