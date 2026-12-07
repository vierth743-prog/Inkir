"""Mix: engraving foley (burin, press, peel, hatching, lettering, roundels), stone foley (pounding, cracks, water drops)
+ ElevenLabs narration + score (ducked under narration) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(11)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.05, b=.1): n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR)); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
def room(d): q = tt(d); clock = np.zeros(len(q)); [clock.__setitem__(slice(int(k * SR), int(k * SR) + 300), hp(nz(300 / SR), 2500) * np.exp(-np.arange(300) / 60) * .25) for k in np.arange(.5, d - .1, 1.0)]; return fade(norm(lp(sfx.brown(d), 260)) * .025 + clock * .08, 1, 1.5)
def burin(d): q = tt(d); x = bp(nz(d), 2600, 9000) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 13 * q))); chat = np.zeros(len(q)); [chat.__setitem__(int(r * len(q)), 1) for r in rng.random(int(d * 30))]; x += bp(chat, 3000, 8000) * 3; return fade(norm(x) * .35, .1, .2)
def tick(v=1., f=2600): d = .05; q = tt(d); return norm(np.sin(2 * np.pi * f * q) * np.exp(-q / .006) + hp(nz(d), 3000) * np.exp(-q / .002) * .5) * v
def press(): d = .9; q = tt(d); return fade(norm(lp(nz(d), 120) * (1 + .5 * np.sin(2 * np.pi * 9 * q))) * .5, .2, .3)
def peel(d=.7): q = tt(d); x = hp(nz(d), 1500) * (rng.random(len(q)) > .97) * 4 + bp(nz(d), 800, 4000) * .3; return fade(norm(x) * .4, .05, .2)
def hatch(d): q = tt(d); x = bp(nz(d), 3000, 9000) * (rng.random(len(q)) > .985) * 3 + bp(nz(d), 4000, 8000) * .08; return fade(norm(x) * .22, .3, .4)
def letters(d): out = np.zeros(int((d + .1) * SR)); [add1(out, tick(.35 + .2 * rng.random(), 3200), k) for k in np.arange(0, d, .06)]; return out
def add1(buf, x, t): i = int(t * SR); buf[i:i + len(x)] += x[:len(buf) - i]
def quill(d): q = tt(d); return fade(norm(bp(nz(d), 1800, 6000) * (.5 + .5 * np.sin(2 * np.pi * 4.2 * q)) ** 2) * .25, .05, .2)
def scribe(d): q = tt(d); return fade(norm(bp(nz(d), 2000, 7000)) * .18, .1, .2)
def burnish(d): q = tt(d); return fade(norm(bp(nz(d), 300, 1800) * (.6 + .4 * np.sin(2 * np.pi * 6 * q))) * .3, .1, .2)
def ring(): d = .6; q = tt(d); return fade(norm(bp(nz(d), 2500, 7000) * np.sin(np.pi * q / d)) * .2, .02, .1)
def whoosh(d): q = tt(d); return fade(norm(bp(nz(d), 400, 3000) * np.sin(np.pi * q / d) ** 2) * .3, .02, .1)
def land(): d = .12; q = tt(d); return norm(lp(nz(d), 1500) * np.exp(-q / .015)) * .4
def pound(): d = .35; q = tt(d); return norm(lp(nz(d), 400) * np.exp(-q / .03) + np.sin(2 * np.pi * 70 * q) * np.exp(-q / .06) * .8 + hp(nz(d), 2500) * np.exp(-q / .004) * .3) * .7
def crack(v=1.): d = .5; q = tt(d); x = hp(nz(d), 1200) * np.exp(-q / .02) + bp(nz(d), 300, 1200) * np.exp(-q / .12) * .5; x += np.concatenate([np.zeros(int(.04 * SR)), hp(nz(d - .04), 2000) * np.exp(-tt(d - .04) / .01) * .6]); return norm(x) * v
def drop(): d = .6; q = tt(d); f = 900 + 1400 * np.exp(-q / .02); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q / .08) * .3 + bp(nz(d), 500, 3000) * np.exp(-q / .2) * .05, .001, .1)
sil = []
for e in ev['ev']:
    t, ty = e['t'], e['type']; d = e.get('until', t + e.get('dur', e.get('d', .5))) - t if 'until' in e else e.get('dur', e.get('d', .5))
    if ty == 'room': add(FX, room(d), t, 1.0)
    elif ty == 'burin': add(FX, burin(d + .1), t, .8, .1)
    elif ty == 'lift': add(FX, tick(.6, 4200), t, .7)
    elif ty == 'press': add(FX, press(), t, .9)
    elif ty == 'peel': add(FX, peel(), t, .8, -.1)
    elif ty == 'hatch': add(FX, hatch(d), t, .55, .15)
    elif ty == 'letters': add(FX, letters(d), t, .5, .1)
    elif ty == 'quill': add(FX, quill(d), t, .6, .1)
    elif ty == 'scribe': add(FX, scribe(d), t, .5, .2)
    elif ty == 'burnish': add(FX, burnish(d), t, .6, -.2)
    elif ty == 'ring': add(FX, ring(), t, .6, -.2)
    elif ty == 'travel': add(FX, whoosh(d), t, .7, -.2)
    elif ty == 'land': add(FX, land(), t, .7, -.2)
    elif ty == 'pound': add(FX, pound(), t, .55, -.15)
    elif ty == 'crack': add(FX, crack(e.get('v', 1.)), t, 1.0)
    elif ty == 'drop': add(FX, drop(), t, .7)
    elif ty == 'silence': sil.append((t + .9, t + d))
vo_spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3); add(VO, y, e['t'], 1.0); vo_spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in vo_spans: duck[max(0, int((a - .15) * SR)):int((b + .25) * SR)] = .34
duck = uniform_filter1d(duck, int(.25 * SR)); M *= duck[:, None]
g = np.ones(N)
for a, b in sil: g[int(a * SR):int(b * SR)] = .15
g = uniform_filter1d(g, int(.2 * SR)); FX *= g[:, None]
mix = M * .8 + FX * .6 * (1 - (1 - duck) * .5)[:, None] + VO * .85
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', mix.shape, 'music', rms(M * .8), 'fx', rms(FX * .6), 'vo', rms(VO * .85))
