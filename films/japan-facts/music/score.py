"""Original score: shamisen ostinato (physically modelled, sawari buzz) in miyako-bushi on D (D Eb G A Bb), koto answers,
a shakuhachi-like flute for the hook and the end, taiko on each reveal, hyoshigi clappers on each scroll. 100 BPM.
Run: $LIB/.venv/bin/python music/score.py  (after events.json exists)"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio import pluck as P
from core.audio.sfx import SR, bp
HERE = os.path.dirname(os.path.abspath(__file__)); EVJ = json.load(open(os.path.join(HERE, '..', 'events.json')))
DUR = EVJ['dur'] + 1.5; N = int(DUR * SR); out = np.zeros((N, 2), np.float32); rng = np.random.default_rng(8)
def put(x, t, g=1., pan=0.):
    i = int(t * SR); x = x[:max(0, N - i)]
    out[i:i + len(x), 0] += x * g * (1 - pan) ** .5; out[i:i + len(x), 1] += x * g * (1 + pan) ** .5
def taiko(v=1.):
    L = int(1.8 * SR); t = np.arange(L) / SR; f = 60 + 60 * np.exp(-t / .04); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / .45) + .3 * np.sin(1.6 * ph) * np.exp(-t / .2) + .6 * bp(rng.standard_normal(L), 90, 900) * np.exp(-t / .02)
    return (y / np.abs(y).max() * v).astype(np.float32)
def hyoshigi(v=1.):
    L = int(.4 * SR); t = np.arange(L) / SR; y = np.zeros(L)
    for f, a, tau in [(1180, 1, .05), (2460, .7, .035), (3870, .45, .02), (760, .35, .07)]: y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
    y += 1.4 * bp(rng.standard_normal(L), 1500, 9000) * np.exp(-t / .002); d = int(.003 * SR); y[d:] += .35 * y[:-d]
    return (y / np.abs(y).max() * v).astype(np.float32)
BPM = 100; B = 60 / BPM
vo = [(e['t'], e['t'] + 6) for e in EVJ['ev'] if e['type'] == 'vo']
END = max(e['t'] for e in EVJ['ev'] if e['type'] == 'vo')
# shamisen ostinato: D - A - D' - A, with an Eb/Bb colour every other bar
pat = [['D3', 'A3', 'D4', 'A3', 'Bb3', 'A3', 'G3', 'A3'], ['D3', 'A3', 'D4', 'Eb4', 'D4', 'A3', 'G3', 'A3']]
t = 1.2; bar = 0
while t < END + 2:
    for k, p in enumerate(pat[bar % 2]):
        put(P.pluck('shamisen', p, None, .55 if k % 2 else .7, buzz=.7), t + k * B / 2, .32, -.2)
    if bar % 2 == 1:
        for k, p in enumerate(['A4', 'Bb4', 'A4', 'G4']): put(P.pluck('koto', p, None, .6), t + 2 * B + k * B / 2, .3, .3)
    t += 4 * B; bar += 1
# flute (shakuhachi stand-in) for the hook and the end
S.seed(3); fl = []
for t0, notes in [(.3, [('A4', 1.4), ('Bb4', .5), ('A4', 1.2)]), (END + .2, [('D5', 1.0), ('A4', .8), ('D4', 2.4)])]:
    tt = t0
    for p, d in notes: fl.append(dict(t=tt, inst='flute', pitch=p, dur=d * .95, vel=.38, pan=.15, attack=.15, release=.6)); tt += d
x = S.render(fl, dur=DUR, master=False).astype(np.float32); out += x * .9
for e in EVJ['ev']:
    if e['type'] == 'hit': put(taiko(.9), e['t'], .7, 0); put(P.pluck('koto', 'D5', None, .7), e['t'] + .05, .35, .3)
    if e['type'] == 'scroll': put(hyoshigi(.8), e['t'], .4, -.2); put(hyoshigi(.7), e['t'] + .14, .35, .2)
    if e['type'] == 'block': put(hyoshigi(.6), e['t'], .25, 0)
for i, p in enumerate(['D3', 'A3', 'D4', 'Eb4', 'A4']): put(P.pluck('koto', p, None, .7), END + 1.5 + i * .09, .4, .1)
put(taiko(1.), END + 1.5, .8)
out = S.room(out, size=.45, mix=.15).astype(np.float32)
out *= 10 ** (-3 / 20) / max(1e-9, np.abs(out).max())
sf.write(os.path.join(HERE, 'score.wav'), out, SR, subtype='PCM_24'); print('score.wav', round(len(out) / SR, 1))
