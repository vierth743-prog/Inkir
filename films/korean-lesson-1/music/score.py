"""Original gentle score for "Learn Korean From Zero — Lesson 1": D major pentatonic, 76 BPM.
Plucked zither (dan tranh, standing in for a gayageum), nylon guitar and harp in a slow pulse; soft string pads; a flute line in the
intro and the ending; hand chimes on each word card; a light shaker only in the upbeat scenes. Density follows the lesson's scenes;
the repeat-after-me pauses keep only a pad.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, '..', 'timeline.json')))
S.seed(19)
BPM = 76; BEAT = 60 / BPM; BAR = 4 * BEAT; E8 = BEAT / 2
DUR = TL['dur'] + 1.5
EV = []
def n(t, inst, p, d, v, pan=0., **k):
    if t < DUR - .5: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
# progression (4 bars each): D – Bm – G – A  (pentatonic melody tones D E F# A B)
CH = [('D', ['D3', 'A3', 'D4', 'F#4', 'A4']), ('Bm', ['B2', 'F#3', 'B3', 'D4', 'F#4']), ('G', ['G2', 'D3', 'G3', 'B3', 'D4']), ('A', ['A2', 'E3', 'A3', 'C#4', 'E4'])]
PENT = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6']
scenes = {s['n']: s for s in TL['scenes']}
def level(t):
    for s in TL['scenes']:
        if s['t0'] <= t < s['t1']: return {1: 1.0, 2: .7, 3: .75, 4: .85, 5: 1.0, 6: .45, 7: .8}[s['n']]
    return .9
# repeat pauses (scene 6): keep only the pad
L = TL['lines']; quiet = []
for i, l in enumerate(L):
    if l['scene'] == 6 and i + 1 < len(L): quiet.append((l['t0'] + l['dur'] + .1, L[i + 1]['t0'] - .1))
def is_quiet(t): return any(a <= t < b for a, b in quiet if b - a > 2.0)
rng = np.random.default_rng(4)
t = 0.0; bar = 0
while t < DUR - 1:
    name, ch = CH[(bar // 1) % 4]; lv = level(t)
    # pad (always)
    for inst, p, pan in [('violas', ch[1], -.1), ('cellos', ch[0], -.3)]: n(t, inst, p, BAR + .2, .26 * (0.7 + .3 * lv), pan, attack=1.0, release=1.2)
    if not is_quiet(t + BAR / 2):
        # guitar: gentle arpeggio on eighths
        pat = [0, 2, 3, 4, 3, 2, 1, 2]
        for k, idx in enumerate(pat):
            tk = t + k * E8
            if not is_quiet(tk): n(tk, 'guitar_nylon', ch[idx], 1.2, (.34 if k % 2 else .42) * lv, .15)
        # zither: a pentatonic phrase every other bar
        if bar % 2 == 0 and lv >= .7:
            for k in range(4):
                tk = t + k * BEAT + (E8 if k == 3 else 0)
                if not is_quiet(tk): n(tk, 'dan_tranh', PENT[int(rng.integers(0, 5))], 1.6, .36 * lv, -.2)
        # harp shimmer on chord changes
        if bar % 4 == 0: [n(t + i * .09, 'harp', p, 2.0, .26 * lv, .1) for i, p in enumerate(ch[2:])]
        # light shaker in the upbeat scenes (1, 4, 5)
        sc = next((s['n'] for s in TL['scenes'] if s['t0'] <= t < s['t1']), 0)
        if sc in (4, 5): [n(t + k * E8 + E8 * .5, 'shaker', None, .1, .16, .25) for k in range(8)]
    t += BAR; bar += 1
# flute melody: intro and ending
for t0 in (1.0, TL['end'] - 1.0):
    for k, (p, d) in enumerate([('A5', 2), ('F#5', 1), ('E5', 1), ('D5', 2), ('B4', 2), ('D5', 1), ('E5', 1), ('F#5', 4)]):
        n(t0 + sum(x[1] for x in [('A5', 2), ('F#5', 1), ('E5', 1), ('D5', 2), ('B4', 2), ('D5', 1), ('E5', 1), ('F#5', 4)][:k]) * BEAT, 'flute', p, d * BEAT * .95, .34, .2, attack=.12, release=.5)
# chimes on each word card
for l in L:
    if l['voice'] == 'ko' and l['scene'] == 6: n(l['t0'] - .4, 'hand_chimes', 'A5', 1.5, .3, .3)
# final chord
for i, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'E5']): n(TL['end'] + 6 + i * .12, 'harp', p, 5, .32, .1)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.55, mix=.2).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 1))
