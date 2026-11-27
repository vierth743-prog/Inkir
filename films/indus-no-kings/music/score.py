"""Original score for "The City With No Kings": a two-part invention in D minor, 96 BPM.
Harpsichord + bassoon canon + pizzicato strings; drops to silence before the turn; a lone figure under the blanks;
the theme in augmentation for the abandonment; an unresolved chord on the stamp.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
S.seed(7)
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4; E8 = BEAT / 2
DUR = 55.6
EV = []
def seq(inst, t0, notes, step, vel=.7, pan=0., dur=None, accent=True, g=1.0):
    for i, n in enumerate(notes):
        if n is None: continue
        v = vel * (1.08 if accent and i % 4 == 0 else .92)
        EV.append((t0 + i * step, inst, n, dur or step * 1.1, min(1, v), pan, g))
def tr(ns, k): return [None if n is None else S.name(S.midi(n) + k) for n in ns]
THEME = ['D4', 'E4', 'F4', 'G4', 'A4', 'F4', 'D4', 'F4', 'G4', 'A4', 'A#4', 'C5', 'D5', 'A4', 'F4', 'D4']
ANSW  = ['A3', 'C4', 'D4', 'E4', 'F4', 'E4', 'D4', 'C#4', 'D4', 'E4', 'F4', 'G4', 'A4', 'E4', 'C#4', 'A3']
SEQ2  = ['F4', 'G4', 'A4', 'A#4', 'C5', 'A4', 'F4', 'A4', 'A#4', 'C5', 'D5', 'E5', 'F5', 'C5', 'A4', 'F4']
# bars 1–3 (0–7.5): harpsichord alone, the "draft line"
seq('harpsichord', .0, THEME, S16, .70, .15)
seq('harpsichord', BAR, ANSW, S16, .68, .15)
seq('harpsichord', 2 * BAR, SEQ2, S16, .70, .15)
# bars 4–9 (7.5–22.5): bassoon in canon, pizzicato grid on eighths
for b in range(3, 9):
    t = b * BAR; m = [THEME, ANSW, SEQ2, THEME, ANSW, SEQ2][b - 3]
    seq('harpsichord', t, m, S16, .72, .15)
    seq('bassoon_stac', t + BEAT, tr([THEME, SEQ2, ANSW, SEQ2, THEME, ANSW][b - 3], -24)[::2], E8, .62, -.25)
    root = ['D3', 'A2', 'F3', 'D3', 'A2', 'F3'][b - 3]
    seq('cellos_pizz', t, [root, None, root, None, root, None, root, None], E8, .62, -.3, dur=.3, accent=False)
    if b >= 5: seq('violins_pizz', t + E8, ['A4', 'D5', 'F5', 'D5', 'A4', 'D5', 'F5', 'A5'][::1], E8, .5, .35, dur=.25, accent=False, g=.7)
# 22.5–24.8: written-out ritardando, instruments drop out → silence
rit = [0, .17, .36, .58, .84, 1.16, 1.55]
for k, (dt, n) in enumerate(zip(rit, ['D5', 'C5', 'A#4', 'A4', 'G4', 'F4', 'E4'])): EV.append((9 * BAR + dt, 'harpsichord', n, .25, .6 - .06 * k, .15, 1))
EV.append((9 * BAR + .2, 'bassoon_stac', 'A2', .25, .5, -.25, 1))
# 24.8–41.7: a lone questioning figure; a held low note under each "No…"
def ask(t, notes=('A4', 'D5', 'E5'), v=.42):
    for k, n in enumerate(notes): EV.append(dict(t=t + k * .3, inst='harpsichord', pitch=n, dur=.2, vel=v, pan=.1, release=.1))
ask(25.1); ask(27.0, ('A4', 'D5', 'F5'))
for t, n in [(28.1, 'D2'), (30.0, 'C#2'), (33.1, 'A#1')]:
    EV.append(dict(t=t, inst='bassoon', pitch=n, dur=1.8, vel=.5, pan=-.2, attack=.2, release=.5))
for inst, n, pan in [('cellos', 'D3', -.3), ('violas', 'A3', -.05), ('violins', 'E4', .3)]:
    EV.append(dict(t=33.1, inst=inst, pitch=n, dur=8.4, vel=.45, pan=pan, attack=1.2, release=.8))
ask(35.2, ('E5', 'A4', 'D5'), .36); ask(38.2, ('D5', 'E5', 'G5'), .36); ask(40.2, ('G5', 'E5', 'A4'), .34)
# 41.7–47: theme in augmentation, thinning
seq('harpsichord', 41.8, THEME[:12], E8, .52, .15)
seq('bassoon', 41.8, tr(['D4', 'A3', 'F3', 'D3'], -12), BEAT * 1.5, .42, -.25, dur=BEAT * 1.5)
seq('cellos_pizz', 41.8, ['D3', None, None, None, 'A2', None, None, None, 'D3'], E8, .45, -.3, dur=.3, accent=False)
# 47–52: very sparse pizzicato, then the stamp chord at 52.1 (Dm add9, unresolved)
seq('violins_pizz', 47.3, ['D5', None, 'A4', None, 'F4', None, 'E4', None], BEAT, .38, .3, dur=.3, accent=False)
for n in ['D2', 'A2', 'D3', 'F3', 'A3', 'E4']: EV.append((52.1, 'harpsichord', n, 1.6, .72, .05, 1))
EV.append(dict(t=52.1, inst='bassoon', pitch='D2', dur=1.0, vel=.55, pan=-.2, attack=.01, release=.5))
for inst, n, pan in [('cellos', 'D3', -.3), ('violins', 'E5', .3)]: EV.append(dict(t=52.1, inst=inst, pitch=n, dur=.9, vel=.5, pan=pan, attack=.02, release=.5))
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.45, mix=.18).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24')
print('score.wav', x.shape, round(len(x) / SR, 2))
