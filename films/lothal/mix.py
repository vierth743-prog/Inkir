"""Mix: print-shop foley (knife scrape + wood chips when a plate carves itself, press thump + paper when a new plate goes on,
paper lifting at the end), water lapping under the hook, rain under the flood + ElevenLabs narration + score (ducked ~8 dB
under narration) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(31)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.05, b=.1): n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR)); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
def scrape(d=1.1):
    q = tt(d); env = (.5 + .5 * np.sin(2 * np.pi * rng.uniform(3, 6) * q)) ** 2 * np.sin(np.pi * q / d) ** .6
    return fade(norm(bp(nz(d), 1800, 7000) * env + bp(nz(d), 300, 900) * env * .3) * .3, .02, .15)
def chips(d=1.0):
    x = np.zeros(int(d * SR))
    for _ in range(9):
        k = int(rng.uniform(0, d - .05) * SR); q = tt(.03); x[k:k + len(q)] += hp(nz(.03), 2500) * np.exp(-q / .004) * rng.uniform(.3, 1)
    return norm(x) * .2
def thump(): d = .5; q = tt(d); return norm(lp(nz(d), 250) * np.exp(-q / .06) + np.sin(2 * np.pi * 70 * q) * np.exp(-q / .09) * .9) * .7
def paper(): d = .5; q = tt(d); return fade(norm(bp(nz(d), 900, 6500) * np.sin(np.pi * q / d) ** 1.5) * .3, .01, .08)
def water(d): q = tt(d); return fade(norm(lp(bp(nz(d), 200, 1400) * (.6 + .4 * np.sin(2 * np.pi * .7 * q)), 1500)) * .18, .8, 1.2)
def rain(d): return fade(norm(bp(nz(d), 2000, 9000) + lp(nz(d), 400) * .5) * .16, .5, 1.0)
plates = {e['i']: e['t'] for e in ev['ev'] if e['type'] == 'carve'}
for e in ev['ev']:
    t, ty = e['t'], e['type']
    if ty == 'carve': add(FX, scrape(), t, .7, rng.uniform(-.3, .3)); add(FX, chips(), t + .2, .6, rng.uniform(-.4, .4))
    elif ty == 'press': add(FX, thump(), t, .9); add(FX, paper(), t - .25, .6, .15)
    elif ty == 'end': add(FX, paper(), t + 1.6, .8, -.15)
add(FX, water(plates[1] - plates[0] + .3), plates[0] + .6, .8)
add(FX, rain(plates[9] - plates[8] + .2), plates[8], .9)
vo_spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    if y.ndim > 1: y = y.mean(1)
    y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3); add(VO, y, e['t'], 1.0); vo_spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in vo_spans: duck[max(0, int((a - .15) * SR)):int((b + .25) * SR)] = .4
duck = uniform_filter1d(duck, int(.25 * SR)); M *= duck[:, None]
mix = M * .8 + FX * .55 * (1 - (1 - duck) * .5)[:, None] + VO * .85
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', mix.shape, 'music', rms(M * .8), 'fx', rms(FX * .55), 'vo', rms(VO * .85))
