"""Mix: ElevenLabs teacher (Hessi) + native model (Hessi), the score ducked under speech (bed ~10 dB under the voice, dipped while a
line plays), geometric foley (whoosh on colour sweeps, clack on squares, soft tick when a practice vowel lights up) -> out/mix.wav."""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(3)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def whoosh(d=.8):
    q = tt(d); x = bp(rng.standard_normal(len(q)), 300, 3000) * np.sin(np.pi * q / d) ** 2; return norm(x) * .2
def clack():
    q = tt(.08); x = np.sin(2 * np.pi * 1400 * q) * np.exp(-q * 70) + bp(rng.standard_normal(len(q)), 1500, 5000) * np.exp(-q * 120) * .4; return norm(x) * .22
def tick():
    q = tt(.05); return norm(np.sin(2 * np.pi * 2200 * q) * np.exp(-q * 90)) * .12
for e in ev['ev']:
    if e['type'] == 'whoosh': add(FX, whoosh(), e['t'], .6, .0)
    elif e['type'] == 'swish': add(FX, whoosh(.5) * .6, e['t'] + .5, .5, .2)
    elif e['type'] == 'clack': add(FX, clack(), e['t'], .5, .3)
    elif e['type'] == 'pop': add(FX, tick() * .8, e['t'], .4, -.2)
    elif e['type'] == 'tick': add(FX, tick(), e['t'], .5, .2)
spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 75); y = compress(norm(y, .9), thr=.3, ratio=3)
    add(VO, y, e['t'], 1.0 if e['id'].startswith('en') else 1.1); spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in spans: duck[max(0, int((a - .2) * SR)):int((b + .3) * SR)] = .3
duck = uniform_filter1d(duck, int(.35 * SR)); M *= duck[:, None] * .7
mix = M + FX * .5 + VO * .9
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', round(len(mix) / SR, 1), 's  music', rms(M), 'vo', rms(VO * .9))
