"""Mix: foley (knocks, clacks, hearth crackle, digging) + ElevenLabs narration + event-driven score (ducked) -> out/mix.wav."""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(6)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.2; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def nz(d): return rng.standard_normal(int(d * SR))
def knock(f=180, v=1.): d = .18; q = tt(d); return norm(np.sin(2 * np.pi * f * q) * np.exp(-q / .03) + lp(nz(d), 1200) * np.exp(-q / .01) * .5) * v
def wind(d): q = tt(d); return norm(bp(nz(d), 200, 1400) * (.6 + .4 * np.sin(2 * np.pi * q / 6.3) ** 2)) * .06
def fire(d):
    q = tt(d); x = lp(nz(d), 500) * .4
    for k in range(int(d * 14)): i = int(rng.uniform(0, d - .05) * SR); c = hp(nz(.02), 2000) * np.exp(-tt(.02) / .004) * rng.uniform(.3, 1); x[i:i + len(c)] += c[:len(x) - i]
    return norm(x) * .2 * np.minimum(1, np.minimum(q / .5, (d - q) / .8))
def slide(): d = .5; q = tt(d); return norm(lp(nz(d), 700) * np.sin(np.pi * q / d)) * .4
def dig(d): out = np.zeros(int(d * SR) + SR // 3); [add_(out, norm(bp(nz(.12), 200, 2500) * np.exp(-tt(.12) / .04)) * .6, k * .25) for k in range(int(d / .25))]; return out
def add_(buf, x, t): i = int(t * SR); buf[i:i + len(x)] += x[:len(buf) - i]
for e in ev['ev']:
    t, ty = e['t'], e['type']
    if ty == 'amb': add(FX, wind(e['d']), t, 1.0)
    elif ty == 'land': add(FX, knock(140 + 30 * (e.get('k', 0) % 3), .5), t, .5, rng.uniform(-.4, .4))
    elif ty == 'tile': add(FX, knock(220, .35), t, .4, -.2)
    elif ty == 'lift': add(FX, sfx.whoosh(.4, .5), t, .4)
    elif ty == 'fire': add(FX, fire(e['d']), t, .8, -.2)
    elif ty == 'slide': add(FX, slide(), t, .7)
    elif ty == 'dig': add(FX, dig(e['d']), t, .7, .2)
    elif ty == 'cut': add(FX, lp(sfx.whoosh(.3, .4), 2500), t - .1, .25)
spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 80); y = compress(norm(y, .9), thr=.3, ratio=3); add(VO, y, e['t'], 1.0); spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in spans: duck[max(0, int((a - .15) * SR)):int((b + .25) * SR)] = .4
duck = uniform_filter1d(duck, int(.25 * SR)); M *= duck[:, None]
mix = M * .85 + FX * .55 + VO * .85
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def rms(x): return round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1)
print('mix', round(len(mix) / SR, 1), 'music', rms(M * .85), 'fx', rms(FX * .55), 'vo', rms(VO * .85))
