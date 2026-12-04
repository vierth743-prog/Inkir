"""Original score, 120 BPM, Am–F–C–G: pop drum kit (kick on 1/3, snare + claps on 2/4, eighth hats), electric bass, marimba ostinato,
staccato trumpet stabs and a crash on every cut (cuts sit on beats), stadium-chant tom fill before each fact. Reads events.json.
Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__)); EVJ = json.load(open(os.path.join(HERE, '..', 'events.json')))
DUR = EVJ['dur'] + 1.5; B = .5; T0 = .5
END = [e['t'] for e in EVJ['ev'] if e['type'] == 'vo'][-1]          # the closing line
CUTS = [e['t'] + .2 for e in EVJ['ev'] if e['type'] == 'cut']        # cut instants (on beats)
S.seed(5); ev = []
def E(t, inst, pitch, dur=.3, vel=.7, pan=0., gain=1.): ev.append(dict(t=t, inst=inst, pitch=pitch, dur=dur, vel=vel, pan=pan, gain=gain))
PROG = [('A2', ['A3', 'C4', 'E4']), ('F2', ['F3', 'A3', 'C4']), ('C3', ['G3', 'C4', 'E4']), ('G2', ['G3', 'B3', 'D4'])]
ARP = [0, 1, 2, 1, 2, 1, 0, 1]
bar = 0; t = T0
while t < END + 1.0:
    root, ch = PROG[bar % 4]; quiet = t < 1.0
    for b in range(4):
        tb = t + b * B
        if b in (0, 2): E(tb, 'drum_kit', 'kick_drum_left', vel=.9, gain=.9)
        if b == 3 and bar % 2: E(tb + B / 2, 'drum_kit', 'kick_drum_right', vel=.6, gain=.6)
        if b in (1, 3): E(tb, 'drum_kit', 'snare_1', vel=.75, gain=.55); E(tb, 'claps', 'group', vel=.7, gain=.35, pan=.2)
        for h in range(2): E(tb + h * B / 2, 'drum_kit', 'hi_hat_closed', vel=.5 if h else .65, gain=.28, pan=-.3)
        E(tb, 'electric_bass', root, dur=B * .8, vel=.75, gain=.7)
        if b == 1: E(tb + B / 2, 'electric_bass', root, dur=B * .4, vel=.6, gain=.55)
    for k in range(8): E(t + k * B / 2, 'marimba', ch[ARP[k]].replace('3', '4') if k % 2 else ch[ARP[k]], dur=.3, vel=.55, pan=.25, gain=.45)
    t += 4 * B; bar += 1
# every cut: crash + stab chord; a tom fill on the two beats before it
for c in CUTS:
    i = int(round((c - T0) / (4 * B))) % 4; root, ch = PROG[i]
    E(c, 'drum_kit', 'crash_left', vel=.8, gain=.5, pan=-.2)
    for p in ch: E(c, 'trumpet_stac', p.replace('3', '4'), dur=.25, vel=.8, gain=.35, pan=.1)
    for k, tom in enumerate(['tom_1', 'tom_2', 'tom_3', 'tom_4']): E(c - 1.0 + k * B / 2, 'drum_kit', tom, vel=.6 + k * .08, gain=.45)
# intro: whistle-length pickup, and a held final chord with crash
E(T0, 'drum_kit', 'crash_right', vel=.85, gain=.5)
tf = T0 + np.ceil((END + 1.0 - T0) / (4 * B)) * 4 * B
E(tf, 'drum_kit', 'kick_drum_left', vel=1.); E(tf, 'drum_kit', 'crash_left', vel=.9, gain=.6)
E(tf, 'electric_bass', 'A1', dur=2.0, vel=.8, gain=.7)
for p in ['A3', 'C4', 'E4', 'A4']: E(tf, 'trumpet', p, dur=1.6, vel=.6, gain=.3, pan=.1); E(tf, 'marimba', p, dur=1, vel=.6, gain=.4)
out = S.render(ev, dur=DUR)
out = S.room(out, size=.45, mix=.14)
out = out / max(1e-9, np.abs(out).max()) * .9
sf.write(os.path.join(HERE, 'score.wav'), out.astype(np.float32), SR); print('score', round(len(out) / SR, 1), 's, final chord at', tf)
