"""Mix: water foley (lapping under the whole film, a plop under every word that lands on the water), dry-stone clacks when a
course lands, soft shuffles when the builders pass a stone, a whoosh on each strike, wind over the empty city
+ ElevenLabs narration + score (ducked under the voice) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, compress, limit, clack, thump, whoosh, step, pop
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(17)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.05, b=.1): n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR)); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
def water(d): q = tt(d); return fade(norm(lp(bp(nz(d), 200, 1400) * (.6 + .4 * np.sin(2 * np.pi * .55 * q)), 1500)) * .16, 1.0, 1.5)
def wind(d): q = tt(d); return fade(norm(bp(nz(d), 300, 1800) * (.5 + .5 * np.sin(2 * np.pi * .2 * q))) * .14, .8, 1.0)
def plop(): d = .25; q = tt(d); return norm(np.sin(2 * np.pi * (500 + 900 * np.exp(-q / .02)) * q) * np.exp(-q / .05) + bp(nz(d), 1500, 5000) * np.exp(-q / .02) * .3) * .4
cut = {e['i']: e['t'] for e in ev['ev'] if e['type'] == 'cut'}
add(FX, water(DUR - .2), .1, .8)
add(FX, wind(cut[6] - cut[5] + .6), cut[5] - .2, .8)
for e in ev['ev']:
    t, ty = e['t'], e['type']
    if ty == 'stone':
        for j in range(4): add(FX, clack(rng.uniform(.6, .9), .7), t + j * .025, .45, rng.uniform(-.5, .5))
        add(FX, thump(.6, 90), t, .35)
    elif ty in ('take', 'give'): add(FX, step(.5), t, .3, -.2 if ty == 'take' else .2)
    elif ty in ('word', 'land'): add(FX, plop(), t + .1, .45, -.15)
    elif ty == 'strike': add(FX, whoosh(.25, .8), t - .05, .5, .1)
    elif ty == 'freeze': add(FX, whoosh(.4, .7), t - .3, .35)
vo_spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    if y.ndim > 1: y = y.mean(1)
    y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3); add(VO, y, e['t'], 1.0); vo_spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in vo_spans: duck[max(0, int((a - .15) * SR)):int((b + .25) * SR)] = .42
duck = uniform_filter1d(duck, int(.25 * SR)); M *= duck[:, None]
mix = M * .8 + FX * .55 * (1 - (1 - duck) * .5)[:, None] + VO * .85
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', mix.shape, 'music', rms(M * .8), 'fx', rms(FX * .55), 'vo', rms(VO * .85))
