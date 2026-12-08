"""Original score for the grammar lesson "-(으)면 좋겠다" (dreamy: a brighter 96 BPM D major pentatonic loop): Bauhaus Shapes sound palette (marimba, vibraphone, kalimba, harp, pizzicato) on a steady 96 BPM grid,
D major pentatonic for a Korean colour (dan tranh standing in for a gayageum on the phrase tops). Density follows the lesson: the
repeat-after-me and practice pauses keep only a soft pad, so the viewer's own voice has room.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, '..', 'timeline.json')))
S.seed(29)
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT; E8 = BEAT / 2
DUR = TL['dur'] + 1.5; EV = []
def n(t, inst, p, d, v, pan=0., **k):
    if t < DUR - .5: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
CH = [['D3', 'A3', 'D4', 'F#4', 'A4'], ['B2', 'F#3', 'B3', 'D4', 'F#4'], ['G2', 'D3', 'G3', 'B3', 'D4'], ['A2', 'E3', 'A3', 'C#4', 'E4']]
PENT = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6']
L = TL['lines']; quiet = []
for i, l in enumerate(L[:-1]):
    a, b = l['t0'] + l['dur'] + .1, L[i + 1]['t0'] - .1
    if b - a > 2.0: quiet.append((a, b))
def is_quiet(t): return any(a <= t < b for a, b in quiet)
def level(t):
    for s in TL['scenes']:
        if s['t0'] <= t < s['t1']: return {1: 1.0, 2: .7, 3: .6, 4: .65, 5: .6, 6: .7, 7: .6, 8: .5, 9: .8, 10: .95}[s['n']]
    return 1.0
rng = np.random.default_rng(5); t = 0.0; bar = 0
while t < DUR - 1:
    ch = CH[bar % 4]; lv = level(t)
    n(t, 'violas', ch[1], BAR + .2, .2 * (.7 + .3 * lv), -.1, attack=1.0, release=1.2)
    n(t, 'cellos', ch[0], BAR + .2, .2 * (.7 + .3 * lv), -.3, attack=1.0, release=1.2)
    for k, idx in enumerate([0, 2, 3, 4, 3, 2, 1, 2]):
        tk = t + k * E8
        if not is_quiet(tk): n(tk, 'marimba', ch[idx], .8, (.3 if k % 2 else .38) * lv, .15)
    for k in (0, 2):
        tk = t + k * BEAT
        if not is_quiet(tk): n(tk, 'cellos_pizz', ch[0], .5, .36 * lv, -.2)
    if bar % 2 == 0 and lv >= .6:
        for k in range(4):
            tk = t + k * BEAT + (E8 if k == 3 else 0)
            if not is_quiet(tk): n(tk, 'dan_tranh' if k == 0 else 'kalimba', PENT[int(rng.integers(0, 5))], 1.4, .3 * lv, .25)
    if bar % 4 == 0 and not is_quiet(t): [n(t + i * .08, 'harp', p, 2.0, .24 * lv, .1) for i, p in enumerate(ch[2:])]
    t += BAR; bar += 1
# vibraphone on each new vowel, kalimba on each stroke, glockenspiel on quiz answers, a big chord at the end
ev = json.load(open(os.path.join(HERE, '..', 'events.json')))['ev']
for e in ev:
    if e['type'] == 'swish': n(e['t'] + .9, 'vibraphone', 'A4', 1.6, .3, .1)
    if e['type'] == 'pop': n(e['t'], 'vibraphone', 'A5', 1.4, .26, .2)
    if e['type'] == 'drop': n(e['t'], 'kalimba', ['D6', 'F#6', 'A6'][e.get('i', 0) % 3], 1.0, .34, .2)
    if e['type'] == 'chime': [n(e['t'] + i * .07, 'glockenspiel', p, 1.5, .3, .2) for i, p in enumerate(['D6', 'F#6', 'A6'])]
for i, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'E5']): n(TL['end'] + .3 + i * .1, 'harp', p, 5, .32, .1)
for i, p in enumerate(['D5', 'F#5', 'A5']): n(TL['end'] + .3, 'vibraphone', p, 5, .26, .1)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.5, mix=.18).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 1))
open(os.path.join(HERE, 'CREDITS.txt'), 'w').write('\n'.join(S.credits(sorted({e['inst'] for e in EV}))) + '\n')
