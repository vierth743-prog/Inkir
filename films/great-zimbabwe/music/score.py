"""Original score for "Great Zimbabwe", 96 BPM, G with a Shona colour: an mbira (thumb piano) ostinato in interlocking
eighths over a four-chord cycle (G - Em - C - D), marimba bass, conga + shaker groove. Stones and passed blocks land on a
log drum; freezes get one hit and a bowed chord; the empty city has no beat; the myth sinks to low strings in E minor;
half a beat of silence, then the strikes; 1905 and 1980 bring the groove back in G.  Placed from events.json.
Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, '..', 'events.json'))); DUR = float(EVJ['dur']) + 1.0
E = EVJ['ev']
def ts(tp, **k): return [e['t'] for e in E if e['type'] == tp and all(e.get(a) == b for a, b in k.items())]
CUT = {e['i']: e['t'] for e in E if e['type'] == 'cut'}; CUT[0] = 0.0
FZ1, FZ5, FZ8 = ts('freeze', i=1)[0], ts('freeze', i=5)[0], ts('freeze', i=8)[0]
END = ts('end')[0]
S.seed(41)
B = 60 / 96; E8 = B / 2; BAR = 4 * B
EV = []
def n(t, inst, p, d, v, pan=0., **k):
    if 0 <= t < DUR: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
CH = {'G': (['G4', 'B4', 'D5', 'G5', 'B5'], 'G2'), 'Em': (['E4', 'G4', 'B4', 'E5', 'G5'], 'E2'),
      'C': (['E4', 'G4', 'C5', 'E5', 'G5'], 'C2'), 'D': (['F#4', 'A4', 'D5', 'F#5', 'A5'], 'D2'),
      'Am': (['E4', 'A4', 'C5', 'E5', 'A5'], 'A2'), 'B7': (['F#4', 'A4', 'B4', 'D#5', 'F#5'], 'B1')}
PAT = [0, 2, 1, 3, 2, 4, 1, 3]                   # interlocking mbira eighths (left/right thumb alternate)
CYC = ['G', 'Em', 'C', 'D']
def mbira(t0, t1, cyc=CYC, vel=.42, sparse=False):
    k = 0; t = t0
    while t < t1 - 1e-6:
        tones, _ = CH[cyc[(k // 8) % len(cyc)]]
        if not sparse or k % 2 == 0:
            n(t, 'mbira', tones[PAT[k % 8]], .9, vel * (1.0 if k % 2 == 0 else .8), -.2 if k % 2 == 0 else .25)
        t += E8; k += 1
def bass(t0, t1, cyc=CYC, vel=.5):
    k = 0; t = t0
    while t < t1 - 1e-6:
        _, r = CH[cyc[(k // 4) % len(cyc)]]
        if k % 4 in (0, 2): n(t, 'marimba', r, .5, vel * (1 if k % 4 == 0 else .8), 0)
        if k % 4 == 3: n(t + E8, 'marimba', r, .3, vel * .6, 0)
        t += B; k += 1
def groove(t0, t1, vel=1.0):
    t = t0
    while t < t1 - 1e-6:
        b = round((t - t0) / B) % 4
        n(t, 'world_perc', 'low_conga' if b in (0, 2) else 'conga', .3, .38 * vel, -.1)
        n(t + E8, 'world_perc', 'muted_conga', .2, .22 * vel, .1)
        n(t, 'shaker', 'down', .2, .22 * vel, .3); n(t + E8, 'shaker', 'up', .2, .16 * vel, .3)
        t += B
def chord(t, name, d, v=.32):
    tones, r = CH[name]
    for i, p in enumerate(tones[:4]): n(t + .02 * i, 'vibraphone_bowed', p, d, v, -.3 + .2 * i, attack=.3)
    n(t, 'cellos', r, d, v * .9, 0, attack=.4)
# 1: hook — mbira alone, shaker in on bar 2; freeze hit + bowed chord on "this"
mbira(.2, FZ1, ['G', 'G', 'Em', 'Em'], .4)
for t in np.arange(.2 + BAR, FZ1, B): n(t, 'shaker', 'down', .2, .18, .3)
n(FZ1, 'log_drum', 'lo', .6, .55, 0); n(FZ1, 'gong', 0, 3.0, .3, 0); chord(FZ1, 'Em', CUT[1] - FZ1 + .3)
# 2-4: the groove
mbira(CUT[1], CUT[4]); bass(CUT[1], CUT[4]); groove(CUT[1] + BAR / 2 * 0, CUT[4])
for t in ts('stone'): n(t, 'log_drum', 'lo', .5, .5, -.1)
for t in ts('take'): n(t, 'log_drum', 'hi', .4, .3, -.2)
for t in ts('give'): n(t, 'log_drum', 'lo', .4, .3, .2)
for t in ts('gold'):
    for i, p in enumerate(['D5', 'G5', 'B5', 'D6']): n(t + .07 * i, 'glockenspiel', p, 1.2, .3, .2)
# 5: lighter (mbira + bass only), each object a marimba chord; beads = glockenspiel sparkle; freeze = hit + chord
mbira(CUT[4], FZ5, ['C', 'D', 'G', 'Em']); bass(CUT[4], FZ5, ['C', 'D', 'G', 'Em'], .4)
for t in ts('land', what='vase') + ts('land', what='ewer'): n(t, 'log_drum', 'hi', .5, .45, 0)
for t in ts('beads'):
    for i in range(7): n(t + .045 * i, 'glockenspiel', ['G6', 'D6', 'B5', 'E6', 'A5', 'G5', 'D6'][i], .8, .26, -.4 + .12 * i)
n(FZ5, 'log_drum', 'lo', .6, .5, 0); chord(FZ5, 'C', CUT[5] - FZ5 + 1.0, .28)
# 6: the empty city — no beat: a few mbira notes, far apart
for i, p in enumerate(['B4', 'G4', 'E4', 'D4']): n(CUT[5] + .3 + i * 2 * B, 'mbira', p, 1.6, .3, .1 - .1 * i)
n(CUT[5] + .2, 'cellos', 'E2', CUT[6] - CUT[5] + .6, .26, 0, attack=1.0)
# 7: the myth — low strings in E minor, pizzicato pulse, a log drum under each wrong name
for t, nm in [(CUT[6], 'Em'), (CUT[6] + 2 * BAR, 'C'), (CUT[6] + 4 * BAR, 'B7')]:
    d = min(2 * BAR, CUT[7] - B / 2 - t)
    if d > 0: n(t, 'cellos', CH[nm][1], d, .34, -.2, attack=.6); n(t, 'contrabass', CH[nm][1], d, .3, 0, attack=.6)
for t in np.arange(CUT[6], CUT[7] - B / 2 - 1e-6, B): n(t, 'cellos_pizz', 'E2' if round((t - CUT[6]) / B) % 2 == 0 else 'B2', .4, .3, -.1)
for w in [e for e in E if e['type'] == 'word' and e['t'] > CUT[6] and e['t'] < CUT[7]]: n(w['t'], 'log_drum', 'lo', .5, .45, 0)
# 8: half a beat of silence, then strike, strike, strike (claps + log drum); 1905 = hit + G chord, groove builds back
for i, t in enumerate(ts('strike')): n(t, 'claps', 'group', .3, .5, -.2 + .2 * i); n(t, 'log_drum', 'hi', .4, .45, 0)
mbira(ts('strike')[-1] + B, FZ8, ['G'], .3, sparse=True)
n(FZ8, 'gran_cassa', 'hit', 2.0, .55, 0); n(FZ8, 'gong', 0, 3.0, .35, 0); chord(FZ8, 'G', CUT[8] - FZ8 + .4, .34)
# 9: the name — full groove in G, a word = a log drum; end card: last chord, the mbira alone
mbira(CUT[8], END + .1, ['G', 'C', 'Em', 'D']); bass(CUT[8], END + .1, ['G', 'C', 'Em', 'D']); groove(CUT[8], END + .1)
for w in ts('land', what='1980') + ts('land', what='zim') + ts('land', what='houses'): n(w, 'log_drum', 'lo', .5, .5, 0)
chord(END + .3, 'G', 3.0, .3); n(END + .3, 'log_drum', 'lo', .6, .45, 0)
for i, p in enumerate(['G4', 'B4', 'D5', 'G5']): n(END + .3 + i * E8, 'mbira', p, 2.0, .36, -.2 + .15 * i)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.42, mix=.16).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 2))
open(os.path.join(HERE, 'CREDITS.txt'), 'w').write('\n'.join(S.credits(sorted({e['inst'] for e in EV}))) + '\n')
