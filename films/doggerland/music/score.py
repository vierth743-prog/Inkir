"""Original score for "Doggerland", 84 BPM, A minor / modal. Harp + pizzicato pulse, vibraphone air, horn swell under the
draining sea, a low pedal under the tsunami, silence before the last line, an open chord under the title.
Run: $LIB/.venv/bin/python music/score.py"""
import sys, os
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
S.seed(11)
BEAT = 60 / 84; E8 = BEAT / 2; BAR = 4 * BEAT
DUR = 52.5
EV = []
def n(t, inst, p, d, v, pan=0., **k): EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
# 0–15.8: harp pulse in A minor, contrabass pizz on bar downbeats, vibraphone shimmer
HARP = [['A2', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3', 'E3'], ['F2', 'C3', 'F3', 'A3', 'C4', 'A3', 'F3', 'C3'], ['G2', 'D3', 'G3', 'B3', 'D4', 'B3', 'G3', 'D3'], ['E2', 'B2', 'E3', 'G3', 'B3', 'G3', 'E3', 'B2']]
t = 0.0; b = 0
while t < 15.6:
    for i, p in enumerate(HARP[b % 4]): n(t + i * E8, 'harp', p, 1.0, .48 if i else .58, -.15 + .04 * i)
    n(t, 'contrabass_pizz', HARP[b % 4][0], .6, .6, -.3)
    if b % 2 == 1: n(t + 2 * BEAT, 'vibraphone', HARP[b % 4][4], 2.0, .35, .3)
    t += BAR; b += 1
n(.6, 'glockenspiel', 'E6', 1.5, .4, .3); n(2.0, 'glockenspiel', 'A6', 1.5, .3, .3); n(9.0, 'glockenspiel', 'C7', 1.5, .3, .3)
# 15.8–24.6: the sea drains — horn swell + strings bed, harp continues brighter
for inst, p, pan in [('cellos', 'A2', -.3), ('violas', 'E3', 0), ('violins', 'A4', .3), ('violins', 'C5', .35)]: n(15.8, inst, p, 8.6, .5, pan, attack=1.6, release=1.0)
n(16.2, 'horn', 'E3', 4.0, .55, -.1, attack=1.2, release=.8); n(20.2, 'horn', 'A3', 4.2, .5, -.1, attack=.8, release=1.0)
t = 15.8; b = 0
while t < 30.0:
    ch = [['A3', 'E4', 'A4', 'C5'], ['F3', 'C4', 'F4', 'A4'], ['C4', 'G4', 'C5', 'E5'], ['G3', 'D4', 'G4', 'B4']][b % 4]
    for i in range(8): n(t + i * E8, 'harp', ch[i % 4], .9, .42, -.1)
    n(t, 'cellos_pizz', ch[0][:-1] + str(int(ch[0][-1]) - 1), .5, .6, -.3)
    t += BAR; b += 1
# 24.6–30: the sea rises — pizz quickening, vibraphone
for k in range(10): n(24.6 + k * E8 * .75, 'violins_pizz', ['E5', 'C5', 'A4', 'E4'][k % 4], .3, .4, .3)
n(27.4, 'vibraphone', 'E5', 2.5, .35, .25)
# 30–38.6: low pedal under the slide and the tsunami
for inst, p, pan in [('cellos', 'A1' if False else 'C2', -.3), ('contrabass', 'A1', -.2), ('violas', 'E3', 0)]: n(30.2, inst, p, 8.4, .5, pan, attack=1.2, release=1.2)
n(33.4, 'contrabass_pizz', 'A1', .8, .9, -.2); n(33.4, 'cellos_pizz', 'A2', .8, .8, -.3)
n(33.6, 'horn', 'A2', 3.6, .6, -.1, attack=.3, release=1.2)
for k in range(8): n(34.2 + k * BEAT * .9, 'cellos_spic', ['A2', 'E3', 'A2', 'F3', 'A2', 'E3', 'A2', 'G3'][k], .2, .55, -.3)
# 38.6–42.5: thinning; Britain an island — harp alone, slowing
for k, (dt, p) in enumerate(zip([0, .4, .85, 1.35, 1.95, 2.65], ['E4', 'C4', 'A3', 'E3', 'C3', 'A2'])): n(38.8 + dt, 'harp', p, 1.4, .45 - .04 * k, -.1)
# 42.5–43.6 silence; 43.6–: glockenspiel per find point, then open chord under the title
for k in range(12): n(44.4 + k * .27, 'glockenspiel', ['A5', 'C6', 'E6', 'G6', 'A6', 'E6'][k % 6], 1.2, .28 + .02 * k, .3 - .05 * (k % 6))
for inst, p, pan in [('cellos', 'A2', -.3), ('violas', 'E3', 0), ('violins', 'B4', .3), ('violins', 'E5', .35)]: n(47.8, inst, p, 4.2, .48, pan, attack=.6, release=1.5)
for i, p in enumerate(['A2', 'E3', 'B3', 'E4', 'A4', 'B4']): n(47.8 + i * .09, 'harp', p, 3.5, .5, -.15 + .05 * i)
n(47.8, 'vibraphone', 'B4', 3.5, .35, .3)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.6, mix=.22).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 2))
