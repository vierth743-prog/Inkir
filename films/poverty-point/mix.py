"""Mix: instrument foley + place ambience + ElevenLabs narration + score (ducked) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(13)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.3, b=.6): n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR)); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
def amb(d):   # wind in leaves + a few birds
    q = tt(d); x = bp(nz(d), 300, 3000) * (.6 + .4 * np.sin(2 * np.pi * q / 4.3) ** 2) * .5
    for k in range(int(d / 1.6)):
        t0 = rng.uniform(0, d - .5); L = .18; qq = tt(L); f = rng.uniform(2800, 4200) + 600 * np.sin(2 * np.pi * 18 * qq)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * qq / L) * .25; i = int(t0 * SR); x[i:i + len(s)] += s[:len(x) - i]
    return fade(norm(x) * .1, 1.2, 2)
def sweep(d): q = tt(d); return fade(norm(bp(nz(d), 2000, 7000) * (.4 + .6 * np.sin(np.pi * q / d))) * .12, .3, .5)
def peel(d): q = tt(d); f = 1800 - 1400 * (q / d); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * .06 + bp(nz(d), 3000, 8000) * .03, .1, .4)
def boom(): return np.pad(sfx.thump(1, 42), (0, SR))
def ping(v=1.): q = tt(.5); return norm(np.sin(2 * np.pi * 1760 * q + 2 * np.exp(-q / .03) * np.sin(2 * np.pi * 5280 * q)) * np.exp(-q / .12)) * v
def land(): q = tt(.3); return norm(np.sin(2 * np.pi * 2349 * q) * np.exp(-q / .06)) * .5
def ratchet(d):
    out = np.zeros(int(d * SR) + SR // 4)
    for k in range(int(d * 22)): q = tt(.02); s = hp(nz(.02), 2500) * np.exp(-q / .003) * .5; i = int(k / 22 * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out
for e in ev['ev']:
    t, ty, d, v = e['t'], e['type'], e.get('d', .5), e.get('v', 1.)
    if ty == 'amb': add(FX, amb(d), t, 1.0)
    elif ty == 'sweep': add(FX, sweep(d), t, .8)
    elif ty == 'peel': add(FX, peel(d), t, .8)
    elif ty == 'boom': add(FX, boom(), t, 1.0)
    elif ty == 'ping': add(FX, ping(.4 * v), t, .6, .2)
    elif ty == 'land': add(FX, land(), t, .5, .25)
    elif ty == 'ratchet': add(FX, ratchet(d), t, .5, .3)
vo_spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3); add(VO, y, e['t'], 1.0); vo_spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in vo_spans: duck[max(0, int((a - .15) * SR)):int((b + .25) * SR)] = .32
duck = uniform_filter1d(duck, int(.25 * SR)); M *= duck[:, None]
mix = M * .8 + FX * .6 * (1 - (1 - duck) * .5)[:, None] + VO * .85
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', mix.shape, 'music', rms(M * .8), 'fx', rms(FX * .6), 'vo', rms(VO * .85))
