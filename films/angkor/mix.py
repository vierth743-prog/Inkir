"""Mix: lamp hiss under the whole film, a hide thump each time a carved piece presses on, the survey plane's drone and a laser
sweep, rain on the cloth, sand and cracking banks, the elephant's steps + ElevenLabs narration + score (ducked under the
voice) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, compress, limit, clack, thump, whoosh, step
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(5)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.05, b=.1): n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR)); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
def hiss(d): return fade(norm(bp(nz(d), 2000, 7000)) * .03, .5, .8)
def drone(d): q = tt(d); return fade(norm(lp(np.sin(2 * np.pi * 110 * q) * .6 + np.sin(2 * np.pi * 221 * q) * .3 + bp(nz(d), 200, 900) * .4, 1200)) * .25, .8, 1.0)
def rain(d): q = tt(d); return fade(norm(hp(nz(d), 1500) * (.7 + .3 * np.sin(2 * np.pi * .3 * q))) * .16, .6, .8)
def sand(): d = 1.0; q = tt(d); return fade(norm(bp(nz(d), 800, 5000) * np.exp(-q / .5)) * .3, .02, .3)
def scan(d): q = tt(d); return fade(norm(np.sin(2 * np.pi * (900 + 300 * np.sin(2 * np.pi * .7 * q)) * q)) * .06, .3, .5)
add(FX, hiss(DUR - .2), .1, .8)
for e in ev['ev']:
    t, ty = e['t'], e['type']
    if ty == 'press': add(FX, thump(.7, 70), t + .25, .5); add(FX, clack(.5, .6), t + .27, .25)
    elif ty == 'plane': add(FX, drone(e['d']), t, .6)
    elif ty == 'lift': add(FX, whoosh(.8, .6), t, .4)
    elif ty == 'scan': add(FX, scan(e['d']), t, .5)
    elif ty == 'rain': add(FX, rain(e['d'] + .5), t, .6)
    elif ty == 'sand': add(FX, sand(), t, .6)
    elif ty == 'crack':
        for j in range(5): add(FX, clack(rng.uniform(.5, .9), .8), t + j * .03, .4, rng.uniform(-.4, .4))
        add(FX, thump(.6, 80), t, .4)
    elif ty == 'march':
        k = 0
        while k * .6 < e['d']: add(FX, thump(.4, 55), t + k * .6, .35, .3 if k % 2 else -.3); k += 1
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
mix = M * .75 + FX * .55 * (1 - (1 - duck) * .5)[:, None] + VO * .9
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix', mix.shape)
