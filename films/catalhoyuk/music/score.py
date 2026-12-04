"""Event-driven score for "Çatalhöyük": every house landing and hill tile plays a pentatonic marimba note at its exact time
(the picture writes the tune); a kalimba ostinato, a soft synth pad, light shaker; a warm vibraphone for the cutaway and the end.
No piano, no strings.  Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR, add, lp
HERE = os.path.dirname(os.path.abspath(__file__)); ev = json.load(open(os.path.join(HERE, '..', 'events.json')))
S.seed(8); DUR = ev['dur'] + 1.2; N = int(DUR * SR)
BEAT = 60 / 100; E8 = BEAT / 2; BASE = 62   # D4
EV = []
def n(t, inst, p, d, v, pan=0., **k):
    if 0 <= t < DUR - .3: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k))
name = lambda m: S.name(int(m))
for e in ev['ev']:
    if e['type'] == 'land': n(e['t'], 'marimba', name(BASE + 12 + e['note']), .8, .55, (e['note'] % 5 - 2) * .15)
    if e['type'] == 'tile': n(e['t'], 'marimba', name(BASE + e['note']), .8, .5, -.2)
# kalimba ostinato (D pentatonic), thinning in the cutaway, back for the time-lapse
OST = [0, 7, 12, 9, 14, 9, 12, 7]
t = 0.0; i = 0
while t < 46.4:
    lv = .35 if 21.2 <= t < 31.2 else .5
    if not (44.6 <= t < 46.0): n(t, 'kalimba', name(BASE + OST[i % 8]), .5, lv, .25)
    t += E8; i += 1
for k in range(int(46 / E8)):
    tk = k * E8 + E8 * .5
    if 3.8 <= tk < 21 or 31.4 <= tk < 44.6: n(tk, 'shaker', None, .1, .14, .3)
# vibraphone colour: hook, cutaway, end
for t0, ch in [(.8, ['D4', 'A4', 'E5']), (21.4, ['B3', 'F#4', 'D5']), (27.9, ['G3', 'D4', 'B4']), (46.4, ['D4', 'A4', 'F#5', 'E5'])]:
    for j, p in enumerate(ch): n(t0 + j * .12, 'vibraphone', p, 3.0, .38, .1)
x = S.render(EV, dur=DUR, master=False).astype(np.float64)
# soft synth pad (detuned saws, low-passed) following D – Bm – G – A every 2 bars
pad = np.zeros(N); chords = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]
seg = 8 * BEAT
for k in range(int(DUR / seg) + 1):
    t0 = k * seg; L = int(seg * SR); q = np.arange(L) / SR
    env = np.minimum(1, q / 1.2) * np.minimum(1, (seg - q) / 1.2)
    s = sum(((q * 440 * 2 ** ((m - 69) / 12) * (1 + dt)) % 1 * 2 - 1) for m in chords[k % 4] for dt in (-.003, .004)) * env * .03
    i0 = int(t0 * SR); i1 = min(N, i0 + L); pad[i0:i1] += s[:i1 - i0]
pad = lp(pad, 900); pad = np.stack([pad, pad], 1)
M = np.zeros((N, 2)); M[:len(x)] += x[:N]; M += pad[:N]
M = S.room(M.astype(np.float32), size=.45, mix=.18)
M *= 10 ** (-3 / 20) / max(1e-9, np.abs(M).max())
sf.write(os.path.join(HERE, 'score.wav'), M.astype(np.float32), SR, subtype='PCM_24'); print('score.wav', round(len(M) / SR, 1), 'notes', len(EV))
