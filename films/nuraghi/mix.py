"""Mix: print-shop foley (paper feed between shots, the drum "ka-chunk" when a plate goes on, the roller lifting off at the
end, ink ticks for the tower dots), stone foley (blocks, the giants' fragments), question pops, a scratch, a bronze clink
+ ElevenLabs narration + score (ducked under narration) -> out/mix.wav.  Run: $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(17)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def fade(x, a=.05, b=.1): n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR)); e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
def room(d): return fade(norm(lp(sfx.brown(d), 240)) * .03, 1, 1.5)
def feed(): d = .45; q = tt(d); return fade(norm(bp(nz(d), 900, 6000) * np.sin(np.pi * q / d) ** 1.5 + lp(nz(d), 200) * .3) * .35, .01, .08)
def chunk(): d = .5; q = tt(d); x = lp(nz(d), 300) * np.exp(-q / .05) + np.sin(2 * np.pi * 95 * q) * np.exp(-q / .07) * .8; x[int(.11 * SR):] += (lp(nz(d - .11), 500) * np.exp(-tt(d - .11) / .04) + np.sin(2 * np.pi * 120 * tt(d - .11)) * np.exp(-tt(d - .11) / .05))[:len(x) - int(.11 * SR)] * .8; return norm(x) * .7
def lift(): d = .6; q = tt(d); return fade(norm(bp(nz(d), 1200, 7000) * (q / d) ** .5 * np.exp(-q / .3)) * .3, .02, .1)
def tick(): d = .04; q = tt(d); return norm(hp(nz(d), 2500) * np.exp(-q / .004)) * .25
def block(): d = .35; q = tt(d); return norm(lp(nz(d), 500) * np.exp(-q / .035) + np.sin(2 * np.pi * 80 * q) * np.exp(-q / .05) * .7 + hp(nz(d), 3000) * np.exp(-q / .004) * .25) * .6
def pop(): d = .15; q = tt(d); f = 500 + 900 * np.exp(-q / .01); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q / .03)) * .4
def scratch(): d = .5; q = tt(d); return fade(norm(bp(nz(d), 1500, 6000) * (.5 + .5 * np.sin(2 * np.pi * 7 * q)) ** 2) * .4, .02, .1)
def clink(): d = 1.0; q = tt(d); x = sum(np.sin(2 * np.pi * f * q) * np.exp(-q / dd) * a for f, dd, a in [(1870, .35, 1), (2950, .2, .6), (4410, .12, .4)]) + hp(nz(d), 4000) * np.exp(-q / .003) * .5; return norm(x) * .3
def stone(): d = .25; q = tt(d); return norm(lp(nz(d), 1200) * np.exp(-q / .02) + hp(nz(d), 2500) * np.exp(-q / .006) * .4) * .4
sil = []
for e in ev['ev']:
    t, ty = e['t'], e['type']; d = (e['until'] - t) if 'until' in e else e.get('dur', e.get('d', .5))
    if ty == 'room': add(FX, room(d), t, 1.0)
    elif ty == 'feed': add(FX, feed(), t - .15, .7, .1)
    elif ty == 'chunk': add(FX, chunk(), t, .9)
    elif ty == 'lift': add(FX, lift(), t, .7, .2)
    elif ty == 'tick': add(FX, tick(), t, .5, rng.uniform(-.5, .5))
    elif ty == 'block': add(FX, block(), t, .6, rng.uniform(-.2, .2))
    elif ty == 'pop': add(FX, pop(), t, .6, rng.uniform(-.3, .3))
    elif ty == 'scratch': add(FX, scratch(), t, .6)
    elif ty == 'clink': add(FX, clink(), t, .7, -.2)
    elif ty == 'stone': add(FX, stone(), t, .5, rng.uniform(-.3, .3))
    elif ty == 'silence': sil.append((t + .3, t + d))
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
for a, b in sil: g[int(a * SR):int(b * SR)] = .3
g = uniform_filter1d(g, int(.2 * SR)); FX *= g[:, None]
mix = M * .8 + FX * .6 * (1 - (1 - duck) * .5)[:, None] + VO * .85
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', mix.shape, 'music', rms(M * .8), 'fx', rms(FX * .6), 'vo', rms(VO * .85))
