"""Original score for "The Unfinished Obelisk", 84 BPM, D minor: harpsichord + string pizzicato while the plate is cut
(the burin's small precise strokes, and the pounding), a dead stop and silence when the work stops, and the first bowed
strings when the colour arrives.  Placed from events.json.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, '..', 'events.json'))); DUR = float(EVJ['dur']) + 1.0
E = EVJ['ev']; first = lambda ty: next(e['t'] for e in E if e['type'] == ty)
pounds = [e['t'] for e in E if e['type'] == 'pound']; cracks = [e['t'] for e in E if e['type'] == 'crack']
stop = first('silence'); colour = first('drop'); rings = [e['t'] for e in E if e['type'] == 'ring']
S.seed(5)
BEAT = 60 / 84; E8 = BEAT / 2; BAR = 4 * BEAT
EV = []
def n(t, inst, p, d, v, pan=0., **k):
    if t < DUR: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
# 0–2.4 copper: nothing but a harpsichord pickup into the proof
n(1.9, 'harpsichord', 'A4', .3, .5, .1); n(2.15, 'harpsichord', 'D5', .3, .55, .1)
CH = [['D2', 'D3', 'A3', 'F4'], ['A#1', 'A#2', 'F3', 'D4'], ['G1', 'G2', 'D3', 'A#3'], ['A1', 'A2', 'E3', 'C#4']]
# 2.4 → pounding: walking pizz bass + harpsichord broken chords, thinner under the voice
t = 2.4; b = 0
while t < cracks[0] - .2:
    ch = CH[b % 4]
    for i in range(4): n(t + i * BEAT, 'cellos_pizz', ch[1 if i % 2 == 0 else 2], .5, .55, -.25)
    n(t, 'contrabass_pizz', ch[0], .8, .6, -.3)
    for i in range(8): n(t + i * E8, 'harpsichord', ch[1 + (i % 3)] if i % 4 else ch[3], .3, .26 + .04 * (i % 2 == 0), .2)
    t += BAR; b += 1
for r in rings: n(r, 'violin_pizz', 'A6', .5, .4, .3)
for k, tp in enumerate(pounds): n(tp, 'contrabass_pizz', 'D1', .4, .55, -.2)
# the cracks: a high dissonant pizz each, and the texture falls away
for k, tc in enumerate(cracks): n(tc, 'violins_pizz', ['D#6', 'E6', 'A#5'][k % 3], .4, .5, .25); n(tc + .02, 'cellos_pizz', 'D#2', .5, .5, -.2)
t = cracks[0] + 1.6
while t < stop - .3:
    n(t, 'cellos_pizz', 'D2', .5, .45, -.25); n(t + 2 * BEAT, 'cellos_pizz', 'A1', .5, .4, -.25); n(t + E8, 'harpsichord', 'F4', .3, .2, .2); t += BAR
# stop: one low note, then silence until the cartouche ring
n(stop, 'contrabass_pizz', 'D1', 1.6, .6, -.2)
# cartouche → colour: sparse harpsichord
t = rings[-1] + .3
for i, p in enumerate(['D4', 'F4', 'A4', 'D5', 'A4', 'F4', 'E4', 'C#4']): n(t + i * BEAT * .75, 'harpsichord', p, .4, .28, .15)
# colour: the first bowed strings, D minor → B♭ → G minor → A → D
for k, (cell, vla, vln) in enumerate([('D2', 'A3', 'F4'), ('A#1', 'F3', 'D4'), ('G1', 'D3', 'A#4'), ('A1', 'E3', 'C#5')]):
    tb = colour + k * 1.6
    n(tb, 'cellos', cell, 1.9, .42, -.3, attack=.5, release=.8); n(tb, 'violas', vla, 1.9, .34, -.05, attack=.6, release=.8); n(tb, 'violins', vln, 1.9, .3, .25, attack=.6, release=.8)
tf = colour + 6.4
for inst, p, pan in [('cellos', 'D2', -.3), ('violas', 'A3', -.05), ('violins', 'D5', .25), ('violins', 'F4', .15)]: n(tf, inst, p, DUR - tf - .4, .38, pan, attack=.4, release=1.2)
n(tf, 'harpsichord', 'D3', 1.5, .5, 0); 
for i, p in enumerate(['A3', 'D4', 'F4', 'A4', 'D5']): n(tf + .06 * (i + 1), 'harpsichord', p, 1.5, .4, .1)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.38, mix=.18).astype(np.float32)
# true silence after the stop until the cartouche
a, bb = int((stop + 1.4) * SR), int((rings[-1] - .05) * SR)
g = np.ones(len(x)); g[a:bb] = 0; ramp = int(.25 * SR); g[a - ramp:a] = np.linspace(1, 0, ramp)
x *= g[:, None]
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 2))
