"""Mix: sea/air foley + ElevenLabs narration + score (ducked under narration) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(5)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.3, b=.6): n = len(x); e = np.ones(n); ia, ib = int(a * SR), int(b * SR); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.linspace(1, 0, ib); return x * e
def seabed(d):   # low sea wash with slow swells
    q = tt(d); x = lp(nz(d), 500) * (.6 + .4 * np.sin(2 * np.pi * q / 7.3) ** 2) + bp(nz(d), 800, 3000) * .15 * (.5 + .5 * np.sin(2 * np.pi * q / 5.1))
    return fade(norm(x) * .14, 1.5, 2)
def air(d): q = tt(d); return fade(norm(hp(nz(d), 2500) * (.6 + .4 * np.sin(2 * np.pi * q / 3.7))) * .07, 1.5, 2)
def drain(d): q = tt(d); x = bp(nz(d), 300, 2000) * (1 - q / d) ** 1.5 + lp(nz(d), 200) * .4 * np.sin(np.pi * q / d); return fade(norm(x) * .35, .2, .8)
def rise(d): q = tt(d); x = bp(nz(d), 200, 1500) * (q / d) ** 1.2 * (.7 + .3 * np.sin(2 * np.pi * q / 1.3)); return fade(norm(x) * .3, .3, .8)
def wash(d): q = tt(d); x = lp(nz(d), 900) * (.5 + .5 * np.sin(2 * np.pi * q / 4.2) ** 2); return fade(norm(x) * .18, 1.0, 2.0)
def tear(d): q = tt(d); f = 120 + 500 * (q / d); x = bp(nz(d), 80, 900) * np.sin(np.pi * q / d) * (1 + .5 * np.sin(2 * np.pi * 23 * q)); return fade(norm(x) * .6, .05, .4)
def surge(d): q = tt(d); x = lp(nz(d), 400) * np.exp(-q / (d * .5)) + bp(nz(d), 400, 2500) * .3 * np.exp(-q / (d * .35)); return fade(norm(x) * .5, .3, 1.5)
def tick(v=1.):
    d = .08; q = tt(d); return norm(np.sin(2 * np.pi * 2200 * q) * np.exp(-q / .012) + hp(nz(d), 3000) * np.exp(-q / .003) * .4) * v
for e in ev['ev']:
    t, ty, d, v = e['t'], e['type'], e.get('d', .5), e.get('v', 1.)
    if ty == 'seabed': add(FX, seabed(d), t, 1.0)
    elif ty == 'air': add(FX, air(d), t, 1.0)
    elif ty == 'drain': add(FX, drain(d), t, .9)
    elif ty == 'rise': add(FX, rise(d), t, .8)
    elif ty == 'wash': add(FX, wash(d), t, 1.0)
    elif ty == 'whoosh': add(FX, lp(sfx.whoosh(max(.4, d), .6), 2500), t, .45)
    elif ty == 'tear': add(FX, tear(d), t, .9)
    elif ty == 'thump': add(FX, np.pad(sfx.thump(1, 45), (0, SR)), t, 1.0)
    elif ty == 'surge': add(FX, surge(d), t, .9)
    elif ty == 'tick': add(FX, tick(.5), t, .5, .2)
    elif ty == 'ping': add(FX, tick(.35 * v), t, .4, rng.uniform(-.5, .5))
vo_spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3)
    add(VO, y, e['t'], 1.0); vo_spans.append((e['t'], e['t'] + len(y) / SR))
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
