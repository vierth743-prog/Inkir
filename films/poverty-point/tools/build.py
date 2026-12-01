"""Build the page's binaries from raw/work (prep.py).  usage: raw/.venv/bin/python -I tools/build.py
assets/points.bin  quantised points (x,y,z u16 + hag, class, intensity, seed bytes)
assets/ground.bin  2 m display surface (local relief x4) + normals + AO + ridge field
assets/facts.json  every number measured here (Mound A height, ring radii, profile, counts)"""
import json, math, os
import numpy as np
from scipy import ndimage
H0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = os.path.join(H0, 'raw/work'); A = os.path.join(H0, 'assets'); os.makedirs(A, exist_ok=True)
M = json.load(open(os.path.join(W, 'meta.json'))); X0, Y0, RES = M['X0'], M['Y0'], M['RES']
z = np.load(os.path.join(W, 'dtm.npy')).astype(np.float64); Ht, Wd = z.shape
P = np.load(os.path.join(W, 'pts.npz'))
x, y, zz, c, it = P['x'].astype(float), P['y'].astype(float), P['z'].astype(float), P['c'], P['i'].astype(float)
def at(g, xx, yy, res=RES): return ndimage.map_coordinates(g, [(yy - Y0) / res, (xx - X0) / res], order=1, mode='nearest')
hag = zz - at(z, x, y)
# image px (rows flipped) -> local metres
def px2loc(col, row): return X0 + col * RES, Y0 + (Ht - 1 - row) * RES
# Mound A: highest ground near the estimated spot
mx, my = px2loc(864, 1145)
r = 120; jj, ii = int((mx - X0) / RES), int((my - Y0) / RES)
sub = z[ii - r:ii + r, jj - r:jj + r]; k = np.unravel_index(np.argmax(sub), sub.shape)
MAy, MAx = Y0 + (ii - r + k[0]) * RES, X0 + (jj - r + k[1]) * RES; top = float(sub.max())
yy, xx = np.mgrid[0:Ht, 0:Wd]; dd = np.hypot(X0 + xx * RES - MAx, Y0 + yy * RES - MAy)
base = float(np.median(z[(dd > 140) & (dd < 220)]))
print('Mound A', MAx, MAy, 'top', top, 'base', base, 'height', top - base)
# ring centre estimate (plaza centre), ridges = positive local relief in the arc annulus west of the centre
cx, cy = px2loc(1534, 1080)
lrm = z - ndimage.gaussian_filter(z, 22)
rr = np.hypot(X0 + xx * RES - cx, Y0 + yy * RES - cy); ang = np.degrees(np.arctan2(Y0 + yy * RES - cy, X0 + xx * RES - cx))
west = (np.abs(ang) > 95)
annulus = (rr > 200) & (rr < 640)
ridge = (lrm > .12) & annulus & west & (np.abs(z - np.median(z[annulus & west])) < 4)
ridge = ndimage.binary_opening(ridge, iterations=1)
ax_, ay_ = px2loc(1272, 564); bx_, by_ = px2loc(1402, 923)
PX_, PY_ = X0 + xx * RES, Y0 + yy * RES; ux_, uy_ = bx_ - ax_, by_ - ay_; Lr = math.hypot(ux_, uy_)
droad = np.abs((PX_ - ax_) * uy_ - (PY_ - ay_) * ux_) / Lr
ridge &= (droad > 18) & (dd > 165) & (rr < 610)
lab, nl = ndimage.label(ridge); sz = ndimage.sum(ridge, lab, range(1, nl + 1)); keep = np.zeros(nl + 1, bool); keep[1:] = sz > 250; ridge = keep[lab]
# radial profile of relief along the west axis: count crests
prof_r = np.arange(150, 700, 2); pv = [float(np.median(lrm[(np.abs(rr - q) < 2) & west & (np.abs(ang) > 140)])) for q in prof_r]
pv = ndimage.gaussian_filter1d(np.array(pv), 2)
crest = [int(prof_r[i]) for i in range(1, len(pv) - 1) if pv[i] > pv[i - 1] and pv[i] > pv[i + 1] and pv[i] > .05]
print('crest radii (m)', crest)
outer = max(crest) if crest else 600
# display surface at 2 m, micro relief x4
EX = 4.0
zd = ndimage.gaussian_filter(z, .6) + (EX - 1) * ndimage.gaussian_filter(np.clip(lrm, -3, 3), .8)
S = 2; zd2 = zd[::S, ::S]; H2, W2 = zd2.shape; R2 = RES * S
gy, gx = np.gradient(ndimage.gaussian_filter(zd2, .6), R2)
n = np.stack([-gx, np.ones_like(zd2), gy], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
ao = np.zeros_like(zd2)
for kk in range(10):
    a = 2 * math.pi * kk / 10; hmax = np.zeros_like(zd2)
    for rad in (1, 2, 4, 7, 11):
        sh = np.roll(np.roll(zd2, -int(round(math.sin(a) * rad)), 0), -int(round(math.cos(a) * rad)), 1)
        hmax = np.maximum(hmax, np.arctan2(sh - zd2, rad * R2))
    ao += 1 - np.sin(np.clip(hmax, 0, math.pi / 2))
ao = ndimage.gaussian_filter(ao / 10, .7)
rid2 = ndimage.binary_dilation(ridge, iterations=1)[::S, ::S].astype(float)
rad2 = rr[::S, ::S]; order2 = np.clip((rad2 - 200) / 440, 0, 1)   # reveal from the inner ridge outward
OZ, SZ = 10.0, .01
with open(os.path.join(A, 'ground.bin'), 'wb') as f:
    f.write(np.array([W2, H2], '<u4').tobytes()); f.write(np.array([X0, Y0, R2, OZ, SZ], '<f4').tobytes())
    f.write(np.round((zd2 - OZ) / SZ).astype('<u2').tobytes())
    f.write(np.clip(np.round(n * 127), -127, 127).astype(np.int8).tobytes())
    light = np.stack([np.clip(ao * 255, 0, 255), rid2 * 255, order2 * 255, np.clip(128 + lrm[::S, ::S] / .8 * 127, 0, 255)], -1).astype(np.uint8)
    f.write(light.tobytes())
# points: keep everything inside the grid, subsample to ~3.2 M
inside = (x > X0) & (x < M['X1']) & (y > Y0) & (y < M['Y1']) & (c != 17)
idx = np.where(inside)[0]; rng = np.random.default_rng(7); rng.shuffle(idx); idx = idx[:3200000]
SXY = .04
cls = np.where(c[idx] == 2, 0, np.where(c[idx] == 9, 2, 1)).astype(np.uint8)
lo, hi = np.percentile(it[idx], [2, 98])
with open(os.path.join(A, 'points.bin'), 'wb') as f:
    f.write(np.array([len(idx)], '<u4').tobytes())
    f.write(np.stack([np.round((x[idx] - X0) / SXY), np.round((y[idx] - Y0) / SXY), np.round((np.clip(zz[idx], OZ, 600) - OZ) / SZ)], 1).astype('<u2').tobytes())
    f.write(np.clip(np.round(np.clip(hag[idx], 0, None) * 6), 0, 255).astype(np.uint8).tobytes())
    f.write(cls.tobytes()); f.write((np.clip((it[idx] - lo) / (hi - lo), 0, 1) * 255).astype(np.uint8).tobytes())
    f.write(rng.integers(0, 256, len(idx)).astype(np.uint8).tobytes())
# section through Mound A (west-east), from the raw ground returns within 3 m of the line
g = (c == 2) & (np.abs(y - MAy) < 3) & (np.abs(x - MAx) < 200)
order = np.argsort(x[g]); sec = np.c_[x[g][order] - MAx, zz[g][order] - base]
bins = np.arange(-200, 201, 4); cen = (bins[:-1] + bins[1:]) / 2
prof = [float(np.median(sec[(sec[:, 0] >= a) & (sec[:, 0] < b), 1])) if ((sec[:, 0] >= a) & (sec[:, 0] < b)).any() else None for a, b in zip(bins[:-1], bins[1:])]
facts = dict(points_total=int(len(zz)), points_shown=int(len(idx)), ground_returns=int((c == 2).sum()),
    area_km2=round((M['X1'] - X0) * (M['Y1'] - Y0) / 1e6, 2), moundA=dict(x=MAx, y=MAy, top=round(top, 1), base=round(base, 1), height=round(top - base, 1), n_section=int(g.sum())),
    centre=dict(x=cx, y=cy), crest_radii=crest, outer_diameter_m=int(2 * outer), exag=EX, profile=dict(x=cen.tolist(), z=prof),
    dataset='USGS 3DEP LA_NortheastDOTD_2_2017 (EPT, public domain)', origin=dict(lat=M['LAT0'], lon=M['LON0']), quant=dict(SXY=SXY, OZ=OZ, SZ=SZ, X0=X0, Y0=Y0))
json.dump(facts, open(os.path.join(A, 'facts.json'), 'w'), indent=1)
print({k: v for k, v in facts.items() if k != 'profile'})
