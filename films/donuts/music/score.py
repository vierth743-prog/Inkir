"""Original cool-jazz combo score, 112 BPM swing, in F: vibraphone comping (Gm7–C7–Fmaj7–Dm7, a new voicing per step), pizzicato
walking bass, brushed snare and closed hats, finger snaps on 2 and 4, a flute tune for the opening and the end, a vibraphone
glissando on every iris, and a quiet bed under the narration. Reads events.json. Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__)); EVJ = json.load(open(os.path.join(HERE, '..', 'events.json')))
DUR = EVJ['dur'] + 2; B = 60 / 112; SW = B * 2 / 3        # swung eighth: long-short
S.seed(11); ev = []
def E(t, inst, pitch, dur=.4, vel=.6, pan=0., gain=1., **kw): ev.append(dict(t=t, inst=inst, pitch=pitch, dur=dur, vel=vel, pan=pan, gain=gain, **kw))
CH = [('G2', ['F3', 'Bb3', 'D4', 'A4']), ('C2', ['E3', 'Bb3', 'D4', 'G4']), ('F2', ['E3', 'A3', 'C4', 'G4']), ('D2', ['F3', 'A3', 'C4', 'E4'])]
WALK = {'G2': ['G2', 'Bb2', 'D3', 'Db3'], 'C2': ['C3', 'E2', 'G2', 'Gb2'], 'F2': ['F2', 'A2', 'C3', 'E3'], 'D2': ['D3', 'C3', 'A2', 'Ab2']}
end = EVJ['dur'] - 1.0; t = .3; bar = 0
while t < end:
    root, ch = CH[bar % 4]
    for b in range(4):
        tb = t + b * B
        E(tb, 'contrabass_pizz', WALK[root][b], dur=B * .9, vel=.7, gain=.8, pan=-.1)
        E(tb, 'drum_kit', 'hi_hat_closed', vel=.35, gain=.18, pan=.3); E(tb + SW, 'drum_kit', 'hi_hat_closed', vel=.25, gain=.12, pan=.3)
        if b in (1, 3): E(tb, 'drum_kit', 'snare_rest_1', vel=.35, gain=.22); E(tb, 'claps', 'solo', vel=.35, gain=.12, pan=-.3)
    for b, d in [(0, B * 1.4), (2 + 2 / 3, B * .9)]:                 # comp: on 1 and on the "and" of 3
        for k, p in enumerate(ch): E(t + b * B + k * .012, 'vibraphone', p, dur=d, vel=.42, gain=.42, pan=.25)
    t += 4 * B; bar += 1
# flute tune: opening and ending
def tune(t0, notes):
    for p, d in notes: E(t0, 'flute', p, dur=d * B * .95, vel=.5, gain=.5, pan=.15, attack=.04, release=.3); t0 += d * B
tune(.3, [('C5', 1), ('D5', .67), ('F5', 1.33), ('A5', 1), ('G5', 2), ('F5', .67), ('D5', .67), ('C5', .67), ('A4', 2)])
te = [e['t'] for e in EVJ['ev'] if e['type'] == 'vo'][-2]
tune(te, [('A5', 1), ('G5', .67), ('F5', 1.33), ('D5', 1), ('C5', 2), ('A4', 1), ('C5', 1), ('F5', 4)])
# vibraphone glissando into each step; a bright chime for the end
for e in EVJ['ev']:
    if e['type'] == 'iris':
        for k, p in enumerate(['F4', 'A4', 'C5', 'E5', 'G5', 'A5']): E(e['t'] - .3 + k * .045, 'vibraphone', p, dur=.5, vel=.5, gain=.38, pan=.3)
    if e['type'] == 'fx' and e['kind'] == 'chime':
        for p in ['F5', 'A5', 'C6']: E(e['t'], 'glockenspiel', p, dur=1.5, vel=.6, gain=.4)
    if e['type'] == 'fx' and e['kind'] == 'tick': E(e['t'], 'glockenspiel', 'C6', dur=.3, vel=.4, gain=.18)
out = S.render(ev, dur=DUR); out = S.room(out, size=.4, mix=.16)
# final held F6/9 chord
out = out / max(1e-9, np.abs(out).max()) * .9
sf.write(os.path.join(HERE, 'score.wav'), out.astype(np.float32), SR); print('score', round(len(out) / SR, 1), 's')
