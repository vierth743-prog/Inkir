"""Original score for "Poverty Point", 92 BPM, E minor. Electronics while the subject is points (FM pings, a pulse bass with
harmonics, divided ticks), one organic timbre (marimba / vibraphone) once the ridges exist, timpani-like hits from low
synthesis on the condensation and the section, a near silence before the pull-back.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add
HERE = os.path.dirname(os.path.abspath(__file__))
S.seed(5)
BEAT = 60 / 92; E8 = BEAT / 2; S16 = BEAT / 4; BAR = 4 * BEAT
DUR = 56.5; N = int(DUR * SR)
EL = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def hz(p): return 440 * 2 ** ((S.midi(p) - 69) / 12)
def fm(p, d=.35, v=.3, idx=2.5):
    q = tt(d); f = hz(p); return v * np.sin(2 * np.pi * f * q + idx * np.exp(-q / .05) * np.sin(2 * np.pi * f * 3.5 * q)) * np.exp(-q / (d * .35))
def pulse(p, d, v=.25):
    q = tt(d); f = hz(p); x = np.sin(2 * np.pi * f * q) + .5 * np.sin(4 * np.pi * f * q) + .3 * np.sin(6 * np.pi * f * q); return v * x * np.exp(-q / (d * .6)) * np.minimum(1, q / .005)
def pad(p, d, v=.06):
    q = tt(d); f = hz(p); x = sum(np.sign(np.sin(2 * np.pi * f * (1 + dt) * q)) * .3 for dt in (-.004, 0, .005))
    from scipy.signal import butter, sosfilt
    x = sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), x); e = np.minimum(1, q / 1.2) * np.minimum(1, (d - q) / 1.0); return v * x * e
def boom(v=1.):
    q = tt(1.6); f = 55 * np.exp(-q / .4) + 38; return v * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q / .45)
def tick(v=.2): q = tt(.03); return v * np.random.default_rng(int(v * 1e4)).standard_normal(len(q)) * np.exp(-q / .004)
# 0–9: points arrive — FM pings on a slow grid, ticks dividing, pad
add(EL, pad('E2', 9.5, .05), .0, 1.0); add(EL, pad('B2', 9.5, .04), .0, 1.0)
for i, t in enumerate(np.arange(.4, 9.0, E8)):
    add(EL, fm(['E5', 'B5', 'G5', 'D6'][i % 4], .3, .18), t, .7, .3 * ((i % 2) * 2 - 1))
for t in np.arange(.4, 9.0, S16 if True else E8): add(EL, tick(.12), t, .6, .2)
# 9–11: peel — descending blips
for i in range(8): add(EL, fm(S.name(S.midi('E6') - i * 2), .2, .2, 1.5), 9.2 + i * .3, .7, -.2)
# 11–15: condensation — boom, pulse bass
add(EL, boom(1.0), 11.0, 1.0)
for i, t in enumerate(np.arange(11.0, 32.4, E8)):
    add(EL, pulse(['E2', 'E2', 'G2', 'D2'][int(i / 8) % 4], E8 * .9, .16), t, 1.0, -.1)
add(EL, pad('E3', 21, .045), 11.0, 1.0); add(EL, pad('G3', 21, .035), 11.0, 1.0)
for t in np.arange(11.0, 32.4, S16): add(EL, tick(.08), t, .5, .25)
add(EL, boom(.9), 34.6, 1.0)
for i, t in enumerate(np.arange(34.6, 44.6, BEAT)): add(EL, pulse('E1' if i % 4 == 0 else 'E2', BEAT * .9, .14), t, 1.0, -.1)
add(EL, pad('E2', 10, .05), 34.6, 1.0); add(EL, pad('B2', 10, .04), 34.6, 1.0)
for t in np.arange(38.6, 40.4, 1 / 32 * 4): add(EL, tick(.14), t, .7, .3)
# organic layer: marimba once the ridges exist
EV = []
def n(t, inst, p, d, v, pan=0., **k): EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
for i in range(6): n(12.6 + i * .5, 'marimba', ['E4', 'G4', 'B4', 'D5', 'E5', 'G5'][i], .8, .55, .2)
M = [['E4', 'B4', 'G4', 'B4'], ['C4', 'G4', 'E4', 'G4'], ['D4', 'A4', 'F#4', 'A4'], ['B3', 'F#4', 'D4', 'F#4']]
t = 15.0; b = 0
while t < 32.2:
    for i in range(8): n(t + i * E8, 'marimba', M[b % 4][i % 4], .5, .4 if i % 2 else .5, .15)
    t += BAR; b += 1
for i, t in enumerate([33.4, 38.4]): n(t, 'vibraphone', 'B4', 2.5, .4, .2)
n(40.4, 'vibraphone', 'E5', 2.5, .42, .2)
# 44.7–45.9 near silence; pull-back: bowed strings + vibraphone, final open chord
for inst, p, pan in [('cellos', 'E2', -.3), ('violas', 'B2', 0), ('violins', 'F#4', .3)]: n(45.9, inst, p, 9.5, .42, pan, attack=1.6, release=1.5)
for i, p in enumerate(['E3', 'B3', 'F#4', 'B4', 'E5']): n(51.6 + i * .12, 'vibraphone', p, 3.5, .4, .2)
for i, p in enumerate(['E4', 'B4', 'E5']): n(46.2 + i * 1.6, 'marimba', p, 1.0, .35, .1)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
mix = x + EL[:len(x)].astype(np.float32)
mix = S.room(mix, size=.5, mix=.18).astype(np.float32)
mix *= 10 ** (-3 / 20) / max(1e-9, np.abs(mix).max())
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24'); print('score.wav', round(len(mix) / SR, 2))
