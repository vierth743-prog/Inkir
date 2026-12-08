"""Original score for "Lothal", 72 BPM, D with a Bhairav colour (D Eb F# G A Bb C#).
Woodcut palette (low strings, log drum, frame drum, timpani, tam-tam) plus one Indian colour: a tanpura-like drone of
cellos on Sa-Pa (D-A) and harp figures in the raga's notes; darbuka doom/tak in a 4-beat cycle while the town is described.
Each new plate lands on a log drum; the flood plate gets timpani and a low tam-tam; the question plate drops to pizzicato;
the last plate resolves to D major harp + drone.  Placed from events.json.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, '..', 'events.json'))); DUR = float(EVJ['dur']) + 1.0
E = EVJ['ev']; press = {e['i']: e['t'] for e in E if e['type'] == 'press'}; press[0] = 0.0
end = next(e['t'] for e in E if e['type'] == 'end')
S.seed(23)
BEAT = 60 / 72; E8 = BEAT / 2; BAR = 4 * BEAT
EV = []
def n(t, inst, p, d, v, pan=0., **k):
    if 0 <= t < DUR: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
# drone: Sa-Pa on cellos, re-bowed every 2 bars, through the whole film except under the question
q0, q1 = press[7], press[8]
t = .2
while t < DUR - 1.5:
    d = min(2 * BAR + .4, DUR - t - .3)
    if not (q0 - .2 < t < q1 - .4):
        n(t, 'cellos', 'D2', d, .34, -.25, attack=.7); n(t + .05, 'cellos', 'A2', d, .28, .2, attack=.8)
        if t > press[2]: n(t, 'contrabass', 'D2', d, .3, 0, attack=.9)
    t += 2 * BAR
# harp figures in Bhairav: D Eb F# G A Bb C# D
FIG = [['D4', 'Eb4', 'F#4', 'A4'], ['G4', 'F#4', 'Eb4', 'D4'], ['A4', 'Bb4', 'A4', 'F#4'], ['G4', 'F#4', 'Eb4', 'C#4']]
t = .3; k = 0
while t < press[9] - .2:
    if not (q0 - .2 < t < q1 - .2) and t < press[8] + 1.0:
        for i, p in enumerate(FIG[k % 4]): n(t + i * E8 * (1.5 if i % 2 else 1), 'harp', p, 1.2, .36 - .04 * (i % 2), .25)
    t += BAR; k += 1
# darbuka cycle while the town is described (plates 3-7)
t = press[2]
while t < q0 - .1:
    for b, v, vel in [(0, 'darbuka_doom', .4), (1, 'darbuka_tak', .2), (1.5, 'darbuka_tak', .16), (2.5, 'darbuka_doom', .3), (3, 'darbuka_tak', .22)]:
        n(t + b * BEAT, 'world_perc', v, .3, vel, .1)
    t += BAR
# the question: pizzicato alone
for i, p in enumerate(['D3', 'A2', 'Eb3', 'D3']): n(q0 + .1 + i * BEAT, 'cellos_pizz', p, .6, .4, -.1)
# each plate lands on a log drum; frame drum on the hook
for i, tp in press.items():
    if i: n(tp, 'log_drum', 'lo' if i % 2 else 'hi', .5, .42, -.1)
for i in range(4): n(.3 + i * BEAT, 'frame_drum', 'large' if i % 2 == 0 else 'small_muted', .5, .25, 0)
# the flood: timpani roll-like hits, gran cassa, low tam-tam
f0 = press[8]
for i in range(10): n(f0 + .4 + i * .18, 'timpani', 'D3' if i % 2 else 'A2', .4, .18 + .05 * i, 0)
n(f0 + 2.2, 'gran_cassa', 'hit', 2.0, .6, 0); n(f0 + 2.2, 'gong', 0, 4.0, .45, 0)
# the mound: D major resolution, harp roll + soft drone
tf = press[9] + .3
for i, p in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']): n(tf + .09 * i, 'harp', p, 3.5, .38, -.2 + .08 * i)
n(end + .1, 'harp', 'D5', 3.0, .3, .2); n(end + .25, 'harp', 'A4', 3.0, .26, -.1); n(end, 'log_drum', 'lo', .5, .3, 0)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.45, mix=.18).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 2))
open(os.path.join(HERE, 'CREDITS.txt'), 'w').write('\n'.join(S.credits(sorted({e['inst'] for e in EV}))) + '\n')
