"""Mix: drafting/stone foley + ElevenLabs narration + score (ducked under narration) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(9)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.3, b=.6): n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR)); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
def room(d): return fade(norm(lp(sfx.brown(d), 300)) * .02, 1, 2)
def cave(d): q = tt(d); return fade(norm(lp(nz(d), 220) * (.7 + .3 * np.sin(2 * np.pi * q / 6.1)) + bp(nz(d), 600, 1400) * .08) * .06, 2, 2)
def crack(): d = .35; q = tt(d); return norm(hp(nz(d), 900) * np.exp(-q / .03) + lp(nz(d), 300) * np.exp(-q / .08) * .6)
def tumble():
    out = np.zeros(int(1.4 * SR))
    for k in range(9):
        d = .25; q = tt(d); s = norm(lp(nz(d), rng.uniform(500, 1500)) * np.exp(-q / .04)) * rng.uniform(.4, 1) * (1 - k / 11)
        i = int((k * .11 + rng.uniform(0, .05)) * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out + np.pad(sfx.thump(1, 55), (0, len(out)))[:len(out)] * .8
def tick(v=1.): d = .06; q = tt(d); return norm(np.sin(2 * np.pi * 2600 * q) * np.exp(-q / .008) + hp(nz(d), 3000) * np.exp(-q / .002) * .5) * v
def sweep(d): q = tt(d); x = np.zeros(len(q)); f0 = 1200 + 2400 * (q / d); x = bp(nz(d), 1500, 4000) * (.5 + .5 * np.sin(2 * np.pi * q * 3)); return fade(norm(x) * .18, .3, .6)
def ratchet(d):
    out = np.zeros(int(d * SR) + SR // 4); n_ = int(d * 18)
    for k in range(n_): s = tick(.5 + .3 * rng.random()); i = int(k / 18 * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out * .6
def rise(d): q = tt(d); f = 300 + 900 * (q / d) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR; return fade(np.sin(ph) * .12 + bp(nz(d), 2000, 6000) * .03 * (q / d), .2, .3)
def swell(d): q = tt(d); return fade(norm(bp(nz(d), 300, 2500) * np.sin(np.pi * q / d)) * .3, .1, .4)
def roll(d): q = tt(d); x = lp(nz(d), 260) * (1 + .6 * np.sin(2 * np.pi * 7 * q)) + bp(nz(d), 300, 900) * .3 * (1 + np.sin(2 * np.pi * 11 * q)); return fade(norm(x) * .55, .2, .2)
def knock(): return norm(np.pad(sfx.thump(1, 48), (0, SR // 2)) + np.pad(lp(nz(.2), 900) * np.exp(-tt(.2) / .03), (0, SR // 2 + len(sfx.thump(1, 48)) - int(.2 * SR)))[:len(np.pad(sfx.thump(1, 48), (0, SR // 2)))] * .5)
def fall(d): q = tt(d); f = 1100 - 800 * (q / d) ** .8; ph = 2 * np.pi * np.cumsum(f) / SR; return fade(np.sin(ph) * .1, .2, .6)
for e in ev['ev']:
    t, ty, d, v = e['t'], e['type'], e.get('d', .5), e.get('v', 1.)
    if ty == 'room': add(FX, room(d), t, 1.0)
    elif ty == 'cave': add(FX, cave(d), t, 1.0)
    elif ty == 'crack': add(FX, crack(), t, .8)
    elif ty == 'tumble': add(FX, tumble(), t, .8, .2)
    elif ty == 'tick': add(FX, tick(.5 * v), t, .5, .2)
    elif ty == 'sweep': add(FX, sweep(d), t, .7)
    elif ty == 'ratchet': add(FX, ratchet(d), t, .45, .3)
    elif ty == 'rise': add(FX, rise(d), t, .7)
    elif ty == 'swell': add(FX, swell(d), t, .7)
    elif ty == 'roll': add(FX, roll(d), t, .9, -.1)
    elif ty == 'knock': add(FX, knock(), t, 1.0)
    elif ty == 'fall': add(FX, fall(d), t, .7)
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
