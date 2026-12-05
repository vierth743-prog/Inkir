"""Mix: ElevenLabs narration (voice CwhRBWXzGAHq8TQ4Fs17, English), the score ducked ~9 dB under speech, and riso foley:
the drum "ka-chunk" when a plate arrives, a paper "shhk" on every cut, waves, wind rushes for the fall,
a breath, stopwatch ticks, rubber stamps, a carabiner clink -> out/mix.wav."""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(4)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def shhk(d=.35):
    q = tt(d); return norm(bp(rng.standard_normal(len(q)), 1200, 6000) * np.sin(np.pi * q / d) ** 1.5) * .14
def chunk():
    q = tt(.35); x = np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-q * 30)) / SR) * np.exp(-q * 14) + .5 * bp(rng.standard_normal(len(q)), 300, 2500) * np.exp(-q * 40)
    q2 = tt(.12); y = bp(rng.standard_normal(len(q2)), 1500, 5000) * np.exp(-q2 * 50); x[int(.12 * SR):int(.12 * SR) + len(y)] += y * .6; return norm(x) * .3
def wave():
    q = tt(2.2); x = lp(rng.standard_normal(len(q)), 1800) * np.sin(np.pi * q / 2.2) ** 2 * (1 + .4 * np.sin(2 * np.pi * .9 * q)); return norm(x) * .18
def boom():
    q = tt(1.6); x = np.sin(2 * np.pi * np.cumsum(45 + 50 * np.exp(-q * 8)) / SR) * np.exp(-q * 2.5) + .3 * lp(rng.standard_normal(len(q)), 400) * np.exp(-q * 3); return norm(x) * .4
def rumble():
    q = tt(2.4); x = lp(rng.standard_normal(len(q)), 160) * np.sin(np.pi * q / 2.4); return norm(x) * .3
def jet():
    q = tt(3.6); f = 900 - 300 * q / 3.6; x = bp(rng.standard_normal(len(q)), 300, 3000) * np.sin(np.pi * q / 3.6) ** 2 + .2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * q / 3.6) ** 2; return norm(x) * .16
def breath():
    q = tt(1.2); return norm(bp(rng.standard_normal(len(q)), 500, 3000) * np.sin(np.pi * q / 1.2) ** 2) * .1
def wind():
    q = tt(2.0); f = 400 + 1600 * (q / 2.0); x = bp(rng.standard_normal(len(q)), 300, 4000) * np.sin(np.pi * q / 2.0) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 3 * q)); return norm(x) * .16
def clink():
    q = tt(.4); x = (np.sin(2 * np.pi * 2900 * q) + .6 * np.sin(2 * np.pi * 4150 * q)) * np.exp(-q * 18); return norm(x) * .14
def tick():
    q = tt(.05); return norm(np.sin(2 * np.pi * 2400 * q) * np.exp(-q * 90)) * .1
def stamp():
    q = tt(.2); x = np.sin(2 * np.pi * np.cumsum(140 + 200 * np.exp(-q * 60)) / SR) * np.exp(-q * 25) + .4 * bp(rng.standard_normal(len(q)), 800, 4000) * np.exp(-q * 60); return norm(x) * .26
for e in ev['ev']:
    k = e['type']
    if k == 'cut': add(FX, shhk(), e['t'] - .12, .8, .0)
    elif k == 'drum': add(FX, chunk(), e['t'], .9, -.1)
    elif k == 'wave': add(FX, wave(), e['t'] - .3, .9, .1)
    elif k == 'boom': add(FX, boom(), e['t'], 1., 0)
    elif k == 'rumble': add(FX, rumble(), e['t'], 1., 0)
    elif k == 'jet': add(FX, jet(), e['t'], .9, .3)
    elif k == 'breath': add(FX, breath(), e['t'], .8, 0)
    elif k == 'tick': add(FX, tick(), e['t'], .7, .2)
    elif k == 'stamp': add(FX, stamp(), e['t'], .9, .1)
    elif k == 'wind': add(FX, wind(), e['t'], .9, -.1)
    elif k == 'clink': [add(FX, clink(), e['t'] + i * .35, .8, .2) for i in range(2)]
spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 75); y = compress(norm(y, .9), thr=.3, ratio=3)
    add(VO, y, e['t'], 1.0); spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in spans: duck[max(0, int((a - .2) * SR)):int((b + .3) * SR)] = .35
duck = uniform_filter1d(duck, int(.35 * SR)); M *= duck[:, None] * .7
mix = M + FX * .55 + VO * .9
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', round(len(mix) / SR, 1), 's  music', rms(M), 'vo', rms(VO * .9))
