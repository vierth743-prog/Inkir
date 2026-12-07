"""Original score for "The Nuraghi", 90 BPM, A dorian, built plate by plate like the print: blue = upright bass + vibraphone
alone under the hook; the yellow plate brings marimba ostinato and a soft frame drum; the red plate brings kalimba hits on
each question; near silence at "no writing"; glockenspiel and log drum for the bronze and the giants; at the end the layers
lift away until the vibraphone is alone again.  Placed from events.json.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, '..', 'events.json'))); DUR = float(EVJ['dur']) + 1.0
E = EVJ['ev']; first = lambda ty: next(e['t'] for e in E if e['type'] == ty)
chunks = [e['t'] for e in E if e['type'] == 'chunk']; lifts = [e['t'] for e in E if e['type'] == 'lift']
pops = [e['t'] for e in E if e['type'] == 'pop']; clink = first('clink'); sil = next(e for e in E if e['type'] == 'silence')
stones = [e['t'] for e in E if e['type'] == 'stone']
yellow, red = chunks; s0, s1 = sil['t'], sil['until']
S.seed(9)
BEAT = 60 / 90; E8 = BEAT / 2; BAR = 4 * BEAT
EV = []
def n(t, inst, p, d, v, pan=0., **k):
    if 0 <= t < DUR: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
CH = [['A1', 'A3', 'C4', 'E4', 'G4'], ['F1', 'F3', 'A3', 'C4', 'E4'], ['D2', 'D3', 'F3', 'A3', 'C4'], ['E1', 'E3', 'G3', 'B3', 'D4']]
def bar_of(t): return int((t - .3) / BAR)
t = .3
while t < DUR - 3:
    k = bar_of(t) % 4; ch = CH[k]; quiet = s0 - .3 < t < s1 - .2; end = t > lifts[1] + .4
    if quiet:
        if abs(t - (s0 - .3)) < BAR: n(t, 'jazz_bass', 'A1', 3.0, .5, -.2)
        t += BAR; continue
    # blue: bass + vibraphone, always (until the very end, where the bass stops)
    if not end:
        n(t, 'jazz_bass', ch[0], BEAT * 1.6, .58, -.2); n(t + 2.5 * BEAT, 'jazz_bass', ch[0] if k % 2 else ch[1][:-1] + '2', BEAT * .9, .42, -.2)
    n(t, 'vibraphone', ch[2], BAR * .9, .3, .15); n(t + .03, 'vibraphone', ch[3], BAR * .9, .26, .2); n(t + .06, 'vibraphone', ch[4], BAR * .9, .22, .25)
    # yellow: marimba ostinato + soft frame drum
    if yellow <= t < lifts[1]:
        for i in range(8):
            if i in (0, 3, 5, 6): n(t + i * E8, 'marimba', [ch[1], ch[3], ch[2], ch[4]][i % 4], .4, .24 + .06 * (i == 0), -.25)
        n(t, 'frame_drum', 'large', .5, .3, 0); n(t + 2 * BEAT, 'frame_drum', 'small_muted', .5, .22, 0)
        for i in range(8): n(t + i * E8, 'shaker', 'down' if i % 2 == 0 else 'up', .1, .07 + .04 * (i % 2), .3)
    # red: kalimba line on the off-beats
    if red <= t < lifts[0]:
        for i, p in enumerate([ch[3], ch[4], ch[3], ch[2]]): n(t + (2 * i + 1) * E8, 'kalimba', p[:-1] + str(int(p[-1]) + 1), .5, .2, .3)
    t += BAR
for tp in pops: n(tp, 'kalimba', 'E6', .6, .45, .3); n(tp, 'glockenspiel', 'A6', .5, .22, -.2)
n(clink, 'glockenspiel', 'E6', 1.2, .4, .2); n(clink + .12, 'glockenspiel', 'A6', 1.2, .32, .25)
for i, ts in enumerate(stones[::2]): n(ts, 'log_drum', 'hi' if i % 2 else 'lo', .4, .32, -.1)
for tl in lifts: n(tl, 'vibraphone', 'A5', 1.5, .3, .3)
tf = lifts[1] + 2.0   # last chord: A minor add9 on vibraphone, alone
for i, p in enumerate(['A2', 'E3', 'B3', 'C4', 'E4']): n(tf + .05 * i, 'vibraphone', p, DUR - tf - .3, .32, -.2 + .1 * i)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.35, mix=.16).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 2))
