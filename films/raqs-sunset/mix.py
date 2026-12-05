"""Mix for "Raqs at Sunset": the original score (music/score.wav) + foley from the film's events (events.json):
an evening wind bed, veil swishes on the turns, a splash on the throw, the freeze (score ducked to its held chord, a soft whoosh), a catch.
No voice. -> out/mix.wav (48.0 s). Mastered by mux.sh to -14 LUFS."""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, limit
rng = np.random.default_rng(9)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = 48.0; N = int(DUR * SR)
def tt(d): return np.arange(int(d * SR)) / SR
FX = np.zeros((N, 2))
def wind(d):
    q = tt(d); x = lp(rng.standard_normal(len(q)), 700) * (.6 + .4 * np.sin(2 * np.pi * .13 * q) * np.sin(2 * np.pi * .07 * q + 1)); return norm(x) * .07
def swish():
    q = tt(.7); x = bp(rng.standard_normal(len(q)), 600, 5000) * np.sin(np.pi * q / .7) ** 2; return norm(x) * .09
def splash():
    q = tt(1.2); x = bp(rng.standard_normal(len(q)), 400, 7000) * np.exp(-q * 4) * (1 + .5 * rng.standard_normal(len(q)) * np.exp(-q * 9)); return norm(x) * .22
def catch():
    q = tt(.4); return norm(bp(rng.standard_normal(len(q)), 1500, 7000) * np.exp(-q * 12)) * .07
for e in ev['ev']:
    k, t = e['type'], e['t']
    if k == 'wind': add(FX, wind(DUR), 0, 1., 0)
    elif k == 'swish': add(FX, swish(), t - .2, 1., .3)
    elif k == 'splash': add(FX, splash(), t, 1., 0)
    elif k == 'catch': add(FX, catch(), t, 1., -.1)
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
mix = M * .9 + FX
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR); print('mix', round(len(mix) / SR, 1), 's')
