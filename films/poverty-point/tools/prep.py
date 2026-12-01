"""Local frame + DTM for the Poverty Point box (USGS 3DEP LA_NortheastDOTD_2_2017, public domain).
usage: raw/.venv/bin/python -I tools/prep.py  -> raw/work/{pts.npz, dtm.npy, meta.json, hill.png}"""
import json, math, os, sys
import numpy as np
from scipy import ndimage
from scipy.interpolate import LinearNDInterpolator
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOX = (-91.4205, -91.3985, 32.6265, 32.6455); LAT0, LON0 = 32.6360, -91.4095; R = 6378137.0
def local(lon, lat): return ((lon - LON0) * math.cos(math.radians(LAT0)) * math.pi / 180 * R, (lat - LAT0) * math.pi / 180 * R)
d = load(os.path.join(HERE, 'raw/ept'))
m = (d['lon'] > BOX[0]) & (d['lon'] < BOX[1]) & (d['lat'] > BOX[2]) & (d['lat'] < BOX[3]) & ~np.isin(d['c'], [7, 18])
for k in d: d[k] = d[k][m]
d['x'], d['y'] = local(d['lon'], d['lat'])
print('points', len(d['z']), 'classes', {int(c): int((d['c'] == c).sum()) for c in np.unique(d['c'])})
x0, y0 = local(BOX[0], BOX[2]); x1, y1 = local(BOX[1], BOX[3])
X0, X1, Y0, Y1 = math.ceil(x0) + 5, math.floor(x1) - 5, math.ceil(y0) + 5, math.floor(y1) - 5
RES = 1.0
g = d['c'] == 2
Wd = int((X1 - X0) / RES) + 1; Ht = int((Y1 - Y0) / RES) + 1
gx, gy = np.meshgrid(X0 + np.arange(Wd) * RES, Y0 + np.arange(Ht) * RES)
z = LinearNDInterpolator(np.c_[d['x'][g], d['y'][g]], d['z'][g])(gx, gy)
_, (ii, jj) = ndimage.distance_transform_edt(np.isnan(z), return_indices=True); z = z[ii, jj]
os.makedirs(os.path.join(HERE, 'raw/work'), exist_ok=True)
np.save(os.path.join(HERE, 'raw/work/dtm.npy'), z.astype(np.float32))
np.savez(os.path.join(HERE, 'raw/work/pts.npz'), x=d['x'].astype(np.float32), y=d['y'].astype(np.float32), z=d['z'].astype(np.float32), c=d['c'], i=d['i'], rn=d['rn'], nr=d['nr'])
json.dump(dict(X0=X0, X1=X1, Y0=Y0, Y1=Y1, RES=RES, LAT0=LAT0, LON0=LON0, BOX=BOX, zmin=float(z.min()), zmax=float(z.max())), open(os.path.join(HERE, 'raw/work/meta.json'), 'w'), indent=1)
lrm = z - ndimage.gaussian_filter(z, 25)
gyy, gxx = np.gradient(z, RES); hs = np.clip((-gxx * -.6 + gyy * .6 + 1) / np.sqrt(gxx ** 2 + gyy ** 2 + 1) * .6, 0, 1)
img = np.clip(hs * .5 + .5 * (lrm + 1.5) / 3, 0, 1)
from PIL import Image
Image.fromarray((img[::-1] * 255).astype(np.uint8)).save(os.path.join(HERE, 'raw/work/hill.png'))
print('grid', Wd, Ht, 'z', float(z.min()), float(z.max()))
