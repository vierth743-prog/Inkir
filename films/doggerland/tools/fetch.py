"""Fetch elevation + bathymetry for the North Sea (AWS Terrain Tiles, terrarium PNG, z7 ~0.65 km/px at 57°N)
and write the page's height grid.  usage: $LIB/.venv/bin/python -I tools/fetch.py <film dir>
assets/height.bin (float32 m, GW x GH, row 0 = north), assets/meta.json; every URL logged in raw/manifest.jsonl"""
import sys, os, io, json, math, time, datetime, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
D = sys.argv[1]; RAW = os.path.join(D, 'raw'); OUT = os.path.join(D, 'assets')
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)
W, S, E, N = -6.0, 49.0, 12.0, 64.6
Z = 7
LOG = open(os.path.join(RAW, 'manifest.jsonl'), 'a')
def merc(lon, lat, z): n = 2 ** z * 256; return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
def get(url):
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'map-film/1.0'}), timeout=120) as r: b = r.read()
            LOG.write(json.dumps({'url': url, 'bytes': len(b), 'date': datetime.date.today().isoformat()}) + '\n'); return b
        except Exception:
            if k == 4: raise
            time.sleep(2 + 3 * k)
x0, y0 = merc(W, N, Z); x1, y1 = merc(E, S, Z)
tx0, ty0, tx1, ty1 = int(x0 // 256), int(y0 // 256), int(x1 // 256), int(y1 // 256)
dst = os.path.join(RAW, f'terrain_z{Z}.png')
if not os.path.exists(dst):
    im = Image.new('RGB', ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    jobs = [(x, y) for y in range(ty0, ty1 + 1) for x in range(tx0, tx1 + 1)]
    with ThreadPoolExecutor(8) as ex:
        for (x, y), b in ex.map(lambda j: (j, get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{j[0]}/{j[1]}.png')), jobs):
            im.paste(Image.open(io.BytesIO(b)).convert('RGB'), ((x - tx0) * 256, (y - ty0) * 256))
    im.save(dst)
t = np.asarray(Image.open(dst).convert('RGB'), np.float64)
h = t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
h = h[int(y0 - ty0 * 256):int(y1 - ty0 * 256), int(x0 - tx0 * 256):int(x1 - tx0 * 256)].astype(np.float32)
GH, GW = h.shape
lat0 = 56.0
km_px = 40075.016686 / (2 ** Z * 256) * math.cos(math.radians(lat0))
h.astype('<f4').tofile(os.path.join(OUT, 'height.bin'))
meta = {'GW': GW, 'GH': GH, 'bbox': [W, S, E, N], 'z': Z, 'merc': [x0, y0, x1, y1], 'km_px': km_px, 'width_km': GW * km_px, 'height_km': GH * km_px,
        'hmin': float(h.min()), 'hmax': float(h.max()), 'source': 'AWS Terrain Tiles (terrarium): SRTM, GMTED, ETOPO1, GEBCO and others'}
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1); print(meta)
