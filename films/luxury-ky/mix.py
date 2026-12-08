"""Mix «Кымбатчылык»: ElevenLabs narration + the score ducked under speech (bed about 10 dB under the voice) + door foley
(a heavy swing as the lacquer doors close, a bronze thud when they meet, an airy whoosh as they open) -> out/mix.wav."""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(11)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.0; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def swing(d=.6):
    q = tt(d); x = bp(rng.standard_normal(len(q)), 120, 900) * np.sin(np.pi * q / d) ** 2; return norm(x) * .22
def thud():
    q = tt(.9); x = np.sin(2 * np.pi * (70 + 20 * np.exp(-q * 9)) * q) * np.exp(-q * 6) + .35 * np.sin(2 * np.pi * 311 * q) * np.exp(-q * 5) * np.sin(2 * np.pi * 3 * q) ** 2
    x += bp(rng.standard_normal(len(q)), 200, 2500) * np.exp(-q * 40) * .5; return norm(x) * .3
def whoosh(d=.9):
    q = tt(d); x = bp(rng.standard_normal(len(q)), 400, 5000) * np.sin(np.pi * q / d) ** 2; return norm(x) * .14
for e in ev['ev']:
    if e['type'] == 'doors_close': add(FX, swing(), e['t'], .5, -.0)
    elif e['type'] == 'thud': add(FX, thud(), e['t'], .6, 0)
    elif e['type'] == 'doors_open': add(FX, whoosh(), e['t'], .5, 0)
spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 70); y = compress(norm(y, .9), thr=.3, ratio=3)
    add(VO, y, e['t'], 1.0); spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in spans: duck[max(0, int((a - .25) * SR)):int((b + .35) * SR)] = .32
duck = uniform_filter1d(duck, int(.4 * SR)); M *= duck[:, None] * .75
mix = M + FX * .6 + VO * .9
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', round(len(mix) / SR, 1), 's  music', rms(M), 'vo', rms(VO * .9))
