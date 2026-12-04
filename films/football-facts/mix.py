"""Mix: ElevenLabs narration (voice CwhRBWXzGAHq8TQ4Fs17, Russian), the score ducked under speech, pitch foley from the edit list
(ball thumps, net swishes, referee whistles, the stopwatch boom, pops, swishes, ticks) -> out/mix.wav."""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(3)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def whoosh(d=.6):
    q = tt(d); x = bp(rng.standard_normal(len(q)), 400, 4000) * np.sin(np.pi * q / d) ** 2; return norm(x) * .2
def thump():
    q = tt(.18); f = 90 + 140 * np.exp(-q * 40); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 22) + .4 * bp(rng.standard_normal(len(q)), 800, 4000) * np.exp(-q * 160); return norm(x) * .3
def net():
    q = tt(.45); x = bp(rng.standard_normal(len(q)), 1500, 7000) * np.exp(-q * 8) * (1 - np.exp(-q * 60)); return norm(x) * .14
def whistle(d=.55):
    q = tt(d); f = 2900 + 120 * np.sin(2 * np.pi * 34 * q); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.75 + .25 * np.sin(2 * np.pi * 34 * q))
    x += .15 * bp(rng.standard_normal(len(q)), 2000, 6000); env = np.minimum(1, q / .02) * np.minimum(1, (d - q) / .06); return norm(x * env) * .13
def boom():
    q = tt(1.2); f = 50 + 70 * np.exp(-q * 12); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 3.5); return norm(x) * .35
def pop():
    q = tt(.12); f = 500 + 700 * np.exp(-q * 50); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 30)) * .2
def tick():
    q = tt(.05); return norm(np.sin(2 * np.pi * 2200 * q) * np.exp(-q * 90)) * .12
FXF = dict(kick=(thump, .9, .1), net=(net, .8, -.2), whistle=(whistle, .9, .0), boom=(boom, 1., 0), pop=(pop, .9, .1), swish=(lambda: whoosh(.7), 1., 0), tick=(tick, .8, .2))
for e in ev['ev']:
    if e['type'] == 'cut': add(FX, whoosh(.5), e['t'] - .1, .7, .0)
    elif e['type'] == 'hit': f, g, pn = FXF[e['kind']]; add(FX, f(), e['t'], g, pn)
spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 75); y = compress(norm(y, .9), thr=.3, ratio=3)
    add(VO, y, e['t'], 1.0); spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in spans: duck[max(0, int((a - .2) * SR)):int((b + .3) * SR)] = .32
duck = uniform_filter1d(duck, int(.35 * SR)); M *= duck[:, None] * .7
mix = M + FX * .5 + VO * .9
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', round(len(mix) / SR, 1), 's  music', rms(M), 'vo', rms(VO * .9))
