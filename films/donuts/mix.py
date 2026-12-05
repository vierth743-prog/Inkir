"""Mix: ElevenLabs narration (voice CwhRBWXzGAHq8TQ4Fs17), the jazz score ducked ~8 dB under speech, kitchen foley from the edit list
(pops, paper wipes, rubber stamps, iris shhk, a crunchy bite, yeast pour, plops, flour, knead thuds, cutter clicks, frying sizzle,
flips, whisking, glaze dips, ticks), warm room tone -> out/mix.wav."""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/home/user/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
rng = np.random.default_rng(5)
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur'] + 1.5; N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
tt = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: rng.standard_normal(int(d * SR))
def env(d, a=.005, r=None): q = tt(d); r = r or d * .6; return np.minimum(1, q / a) * np.exp(-q / r)
def tone(f0, f1, d, tau): q = tt(d); f = f1 + (f0 - f1) * np.exp(-q / (d / 4)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q / tau)
SND = {
 'pop': lambda: norm(tone(900, 300, .12, .04) + .2 * bp(nz(.12), 1000, 4000) * env(.12, r=.01)) * .25,
 'wipe': lambda: norm(bp(nz(.4), 800, 6000) * np.sin(np.pi * tt(.4) / .4) ** 2) * .18,
 'stamp': lambda: norm(tone(160, 70, .25, .06) + .5 * lp(nz(.25), 900) * env(.25, r=.02)) * .35,
 'iris': lambda: norm(bp(nz(.35), 2000, 9000) * np.sin(np.pi * tt(.35) / .35) * np.linspace(1, .3, int(.35 * SR))) * .14,
 'bite': lambda: norm(sum(bp(nz(.35), 1500, 7000) * (np.abs(np.sin(tt(.35) * 60 + k)) > .7) * env(.35, r=.12) for k in range(2))) * .3,
 'pour': lambda: norm(bp(nz(1.4), 3000, 9000) * (rng.random(int(1.4 * SR)) > .6) * np.sin(np.pi * tt(1.4) / 1.4)) * .12,
 'plop': lambda: norm(tone(500, 180, .2, .05)) * .3,
 'flour': lambda: norm(bp(nz(.8), 600, 3000) * np.sin(np.pi * tt(.8) / .8) ** 2) * .14,
 'knead': lambda: norm(lp(nz(.3), 400) * env(.3, a=.02, r=.06) + .4 * tone(110, 70, .3, .05)) * .3,
 'punch': lambda: norm(lp(nz(.4), 300) * env(.4, r=.08) + tone(90, 50, .4, .1)) * .4,
 'cut': lambda: norm(tone(2400, 1800, .06, .015) + .3 * bp(nz(.06), 3000, 8000) * env(.06, r=.008)) * .18,
 'sizzle': lambda: norm(hp(nz(9.0), 2500) * (rng.random(int(9 * SR)) > .2) * np.minimum(1, tt(9.0) / .2) * np.minimum(1, (9 - tt(9.0)) / 1.5)) * .1,
 'flip': lambda: norm(tone(700, 400, .1, .03)) * .2,
 'whisk': lambda: norm(bp(nz(2.4), 2500, 8000) * (.5 + .5 * np.sin(2 * np.pi * 9 / 6.28 * 6.28 * tt(2.4) / 1.0 * 1.43)) ** 2 * np.minimum(1, tt(2.4) / .1)) * .12,
 'dip': lambda: norm(tone(300, 120, .3, .08) + .3 * lp(nz(.3), 800) * env(.3, r=.05)) * .25,
 'tick': lambda: norm(tone(2600, 2600, .05, .01)) * .1,
 'chime': lambda: np.zeros(10),
}
for e in ev['ev']:
    if e['type'] == 'fx': add(FX, SND[e['kind']](), e['t'], 1.0, (hash(e['kind']) % 7 - 3) / 10)
    elif e['type'] == 'wipe': add(FX, SND['wipe'](), e['t'] - .05, 1.0, 0)
    elif e['type'] == 'iris': add(FX, SND['iris'](), e['t'], 1.0, 0)
    elif e['type'] == 'stamp': add(FX, SND['stamp'](), e['t'] + .1, 1.0, 0)
spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); assert sr == SR
    y = hp(y, 75); y = compress(norm(y, .9), thr=.3, ratio=3)
    add(VO, y, e['t'], 1.0); spans.append((e['t'], e['t'] + len(y) / SR))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav')); assert msr == SR
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in spans: duck[max(0, int((a - .25) * SR)):int((b + .3) * SR)] = .4
duck = uniform_filter1d(duck, int(.4 * SR)); M *= duck[:, None] * .45
room = lp(rng.standard_normal(N), 300); room = room / np.abs(room).max() * .006
mix = M + FX * .6 + VO * .9 + room[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix = mix / max(1e-9, np.abs(mix).max()) * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); print('mix', round(len(mix) / SR, 1), 's  music', r(M), 'vo', r(VO * .9), 'fx', r(FX * .6))
