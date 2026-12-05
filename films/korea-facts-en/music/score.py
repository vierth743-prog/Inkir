"""Original score for "Korea facts" (en), Risograph sound palette: warm, dry, handmade. 120 BPM half-time, Dm–B♭–F–C.
Layers arrive like plates: contrabass pizzicato + vibraphone with the blue plate; brushed kit + marimba with the yellow plate (the ancient sea);
flute melody + glockenspiel with the pink plate (the first ascent). Cuts get a soft crash; the end holds an F-major chord.
Run: $LIB/.venv/bin/python music/score.py"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__)); EVJ = json.load(open(os.path.join(HERE, '..', 'events.json')))
DUR = EVJ['dur'] + 1.5; B = .5
drums = sorted(e['t'] for e in EVJ['ev'] if e['type'] == 'drum'); TYEL, TPINK = drums[1], drums[2]
END = [e['t'] for e in EVJ['ev'] if e['type'] == 'vo'][-1]
CUTS = [e['t'] for e in EVJ['ev'] if e['type'] == 'cut']
S.seed(8); ev = []
def E(t, inst, pitch, dur=.3, vel=.7, pan=0., gain=1.): ev.append(dict(t=t, inst=inst, pitch=pitch, dur=dur, vel=vel, pan=pan, gain=gain))
PROG = [('D2', ['D4', 'F4', 'A4']), ('A#1', ['D4', 'F4', 'A#4']), ('F2', ['C4', 'F4', 'A4']), ('C2', ['C4', 'E4', 'G4'])]
MEL = ['A5', 'G5', 'F5', 'D5', 'F5', 'G5', 'A5', 'C6']
bar = 0; t = 0.0
while t < END + 2:
    root, ch = PROG[bar % 4]
    E(t, 'contrabass_pizz', root, dur=1.2, vel=.8, gain=.8); E(t + 3 * B, 'contrabass_pizz', root, dur=.6, vel=.6, gain=.6)
    E(t + 5 * B, 'contrabass_pizz', root.replace('2', '3').replace('1', '2'), dur=.6, vel=.55, gain=.55)
    for k, p in enumerate(ch): E(t + k * .06, 'vibraphone', p, dur=3.2, vel=.45, pan=-.15, gain=.4)
    if t >= TYEL:
        for b in range(8):
            tb = t + b * B
            if b in (0, 5): E(tb, 'drum_kit', 'kick_drum_left', vel=.6, gain=.55)
            if b in (2, 6): E(tb, 'drum_kit', 'snare_rest_1', vel=.55, gain=.4)
            E(tb, 'drum_kit', 'hi_hat_closed', vel=.4 if b % 2 else .5, gain=.2, pan=.3)
        for k in range(8): E(t + k * B, 'marimba', ch[[0, 1, 2, 1, 2, 0, 1, 2][k]], dur=.3, vel=.45, pan=.25, gain=.35)
    if t >= TPINK:
        for k in range(4): E(t + k * 2 * B, 'flute', MEL[(bar * 4 + k) % 8], dur=.9, vel=.5, pan=.1, gain=.35)
        E(t, 'glockenspiel', ch[2].replace('4', '6'), dur=1.2, vel=.4, pan=.3, gain=.25)
    t += 8 * B; bar += 1
for c in CUTS: E(c, 'drum_kit', 'crash_left', vel=.45, gain=.3, pan=-.2)
for d in drums: E(d, 'drum_kit', 'tom_4', vel=.7, gain=.5)
tf = END + 3.0
E(tf, 'contrabass_pizz', 'F1', dur=2.5, vel=.9); E(tf, 'drum_kit', 'crash_right', vel=.6, gain=.4)
for p in ['F4', 'A4', 'C5', 'F5']: E(tf, 'vibraphone', p, dur=3, vel=.6, gain=.45); E(tf, 'glockenspiel', p.replace('4', '6').replace('5', '6'), dur=2, vel=.4, gain=.2)
out = S.render(ev, dur=DUR)
out = S.room(out, size=.35, mix=.1)
out = out / max(1e-9, np.abs(out).max()) * .9
sf.write(os.path.join(HERE, 'score.wav'), out.astype(np.float32), SR); print('score', round(len(out) / SR, 1), 's')
