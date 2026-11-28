"""Original score for "Derinkuyu", 90 BPM, D dorian. Tuned mallets and plucks: vibraphone pulse, glockenspiel ticks,
a harp sweep for each level, jazz-bass pizzicato for the descent, bowed pads in the near-silences.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
S.seed(3)
BEAT = 60 / 90; E8 = BEAT / 2; S16 = BEAT / 4; BAR = 4 * BEAT
DUR = 56.5
EV = []
def n(t, inst, p, d, v, pan=0., **k): EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
# 0–7: pad only (the wall), one glock on the crack
for inst, p, pan in [('violas', 'D3', -.1), ('violins', 'A3', .2)]: n(.2, inst, p, 6.8, .38, pan, attack=1.5, release=1.0)
n(3.9, 'glockenspiel', 'A6', 1.2, .35, .3)
# 7–21: vibraphone pulse on eighths, jazz bass on beats, harp sweep per level during the sweep
CH = [['D3', 'A3', 'C4', 'F4'], ['C3', 'G3', 'A#3', 'E4'], ['A#2', 'F3', 'A3', 'D4'], ['C3', 'G3', 'C4', 'E4']]
t = 7.2; b = 0
while t < 28.2:
    ch = CH[b % 4]
    for i in range(8): n(t + i * E8, 'vibraphone', ch[1 + i % 3], .45, .34 if i % 2 else .42, .2)
    for i in range(4): n(t + i * BEAT, 'jazz_bass', ch[0][:-1] + str(int(ch[0][-1]) - 1), .5, .62, -.25)
    t += BAR; b += 1
for l in range(8):
    t0 = 14.4 + l * .72
    for k, p in enumerate(['D4', 'F4', 'A4', 'C5', 'D5'][::-1]): n(t0 + k * .05, 'harp', S.name(S.midi(p) - 2 * l), 1.2, .38, -.2)
# 21–28: glockenspiel per label, a rising line with the air
for t0, p in [(21.6, 'D6'), (22.6, 'F6'), (23.6, 'A6'), (24.6, 'C7'), (25.8, 'D7')]: n(t0, 'glockenspiel', p, 1.2, .32, .3)
for k in range(12): n(22.2 + k * .28, 'vibraphone', ['D4', 'E4', 'F4', 'G4', 'A4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'C6'][k], .4, .3 + .02 * k, .1)
# 28.6–35.5: bass only under the door, knock on the close
for k in range(8): n(28.9 + k * BEAT, 'jazz_bass', ['D2', 'D2', 'C2', 'A1', 'D2', 'D2', 'A#1', 'A1'][k], .6, .6, -.2)
n(33.4, 'jazz_bass', 'D1', 1.2, .8, -.2)
# 35.8–41.2: vibraphone pulse returns for the count
t = 35.9
for i in range(14): n(t + i * E8, 'vibraphone', ['D4', 'A4', 'F4', 'A4'][i % 4], .45, .36, .2)
# 41.5–48.3: thinner, harp arpeggios slowing
for k, dt in enumerate([0, .45, .95, 1.5, 2.15, 2.9, 3.8, 4.8]): n(41.6 + dt, 'harp', ['D5', 'A4', 'F4', 'D4', 'A3', 'F3', 'D3', 'A2'][k], 1.6, .4 - .02 * k, -.15)
# 48.3–49.6 near-silence: a bowed pad only
for inst, p, pan in [('violas', 'D3', -.1), ('cellos', 'D2', -.3)]: n(47.6, inst, p, 4.5, .32, pan, attack=1.2, release=1.2)
# title: a last open chord
for i, p in enumerate(['D3', 'A3', 'E4', 'A4', 'D5']): n(52.0 + i * .08, 'harp', p, 3.5, .42, -.1 + .05 * i)
n(52.0, 'vibraphone', 'E5', 3.0, .34, .25); n(52.4, 'glockenspiel', 'A6', 1.5, .3, .3)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.55, mix=.2).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 2))
