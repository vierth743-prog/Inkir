"""Original score for "Angkor", 100 BPM, a pentatonic colour in the spirit of a Khmer court ensemble (not a transcription of any piece):
a xylophone ostinato in interlocking eighths over a marimba bass, frame-drum pulse and small bells; a big gong on every carved
piece that presses on. When the climate turns the beat stops: low gongs, a held oboe line and bowed vibraphone; the march south
brings back a slow drum; the ending is one gong and a fading bell.  Placed from events.json.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, '..', 'events.json'))); DUR = float(EVJ['dur']) + 1.0; E = EVJ['ev']
def ts(tp): return [e['t'] for e in E if e['type'] == tp]
TURN, END = ts('turn')[0], ts('end')[0]; MARCH = [e for e in E if e['type'] == 'march'][0]
S.seed(23); B = .6; E8 = B / 2
EV = []
def n(t, inst, p, d, v, pan=0.):
    if 0 <= t < DUR: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan))
PENT = ['D4', 'E4', 'G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5']
CYC = [[0, 2, 4, 3, 5, 4, 2, 3], [1, 3, 5, 4, 6, 5, 3, 4], [2, 4, 6, 5, 7, 6, 4, 5], [0, 2, 4, 3, 5, 4, 2, 1]]
ROOT = ['G2', 'A2', 'B2', 'D2']
def ost(t0, t1, vel=.4):
    k = 0; t = t0
    while t < t1 - 1e-6:
        c = CYC[(k // 8) % 4]; n(t, 'xylophone', PENT[c[k % 8]], .4, vel * (1 if k % 2 == 0 else .75), -.25 if k % 2 == 0 else .25)
        if k % 4 == 0: n(t, 'marimba', ROOT[(k // 8) % 4], .8, .5)
        if k % 2 == 0: n(t, 'frame_drum', 'large' if k % 8 == 0 else 'small', .3, .35 if k % 8 == 0 else .2, .1)
        if k % 8 == 4: n(t, 'nepal_bells', None, 1.2, .18, .3)
        t += E8; k += 1
ost(.4, TURN - .3)
for t in ts('press'):
    if t < TURN + 8: n(t, 'gong2', 'small', 3.0, .5)
# the climate turns: no beat, low gong strokes, oboe line, bowed vibraphone
n(TURN, 'gong', None, 5.0, .7); n(TURN, 'vibraphone_bowed', 'E4', 4, .35, -.2); n(TURN, 'vibraphone_bowed', 'B4', 4, .3, .2)
line = [('B4', 1.2), ('A4', .6), ('G4', 1.8), ('E4', 1.2), ('D4', 2.4), ('E4', .6), ('G4', .6), ('A4', 2.4), ('G4', 1.2), ('E4', 3.0)]
t = TURN + 1.2
for p, d in line:
    n(t, 'oboe', p, d * .95, .38, .1); t += d
for k in range(int((MARCH['t'] - TURN) / 2.4)): n(TURN + 2.4 + k * 2.4, 'gong2', 'big' if k % 2 else 'small', 3.5, .35)
# the march south: slow drum, low marimba
t = MARCH['t']
while t < END - .3:
    n(t, 'frame_drum', 'large', .3, .4); n(t, 'marimba', 'G2', .9, .4); n(t + B, 'frame_drum', 'small_muted', .3, .22); t += 2 * B
n(END, 'gong', None, 6.0, .8); n(END + .02, 'xylophone', 'G5', .6, .3); n(END + .6, 'nepal_bells', None, 2.5, .2)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.5, mix=.2).astype(np.float32)
x = x / max(1e-9, np.abs(x).max()) * .9
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 2))
open(os.path.join(HERE, 'CREDITS.txt'), 'w').write('\n'.join(S.credits(sorted({e['inst'] for e in EV}))) + '\n')
