"""Original score for «Кымбатчылык»: Art Deco sound palette, a slow 1930s foxtrot / torch-song ballad (84 BPM, F major, ii–V–I turns).
Under the narration only a soft bed plays (strings, brushed snare, walking pizzicato bass, sparse piano chords); between halls, while the
doors close and open, the band answers (a muted-trumpet or clarinet phrase, a harp glissando, a bell on each hall title).
Run: $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, '..', 'timeline.json')))
ev = json.load(open(os.path.join(HERE, '..', 'events.json')))['ev']
S.seed(1930); rng = np.random.default_rng(7)
BPM = 84; B = 60 / BPM; BAR = 4 * B; DUR = TL['dur'] + 1.0; END = TL['end']; EV = []; USED = set()
def n(t, inst, p, d, v, pan=0., **k):
    if 0 <= t < DUR - .3: EV.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **k)); USED.add(inst)
# eight-bar progression: Fmaj7 Dm7 Gm7 C7 | Am7 D7 Gm7 C7  (root, shell voicing, colour tone)
PR = [('F2', ['A3', 'C4', 'E4']), ('D2', ['F3', 'A3', 'C4']), ('G2', ['Bb3', 'D4', 'F4']), ('C2', ['Bb3', 'E4', 'G4']),
      ('A2', ['G3', 'C4', 'E4']), ('D2', ['F#3', 'C4', 'E4']), ('G2', ['Bb3', 'D4', 'F4']), ('C2', ['Bb3', 'E4', 'A4'])]
WALK = {'F2': ['F2', 'A2', 'C3', 'E3'], 'D2': ['D2', 'F2', 'A2', 'C3'], 'G2': ['G2', 'Bb2', 'D3', 'E3'], 'C2': ['C3', 'Bb2', 'G2', 'E2'], 'A2': ['A2', 'C3', 'E3', 'G2']}
spans = [(l['t0'] - .2, l['t0'] + l['dur'] + .3) for l in TL['lines']]
def voiced(t): return any(a <= t < b for a, b in spans)
doors = [e['t'] for e in ev if e['type'] == 'thud']
def near_door(t): return any(d - 2.4 <= t < d + 2.0 for d in doors)
t = 1.0; bar = 0
while t < END - .5:
    root, ch = PR[bar % 8]
    lv = .75 if any(voiced(t + k * B) for k in range(4)) else 1.0
    n(t, 'violins', ch[2], BAR + .3, .14 * lv, .25, attack=.9, release=1.0); n(t, 'violas', ch[0], BAR + .3, .14 * lv, -.15, attack=.9, release=1.0)
    n(t, 'cellos', root.replace('2', '3'), BAR + .3, .14 * lv, -.3, attack=.9, release=1.0)
    for k, p in enumerate(WALK.get(root, [root] * 4)): n(t + k * B, 'jazz_bass', p, B * .95, .48 * lv, -.1)
    # brushes: a soft swish on 2 and 4, light taps in between
    for k in range(4):
        if k % 2: n(t + k * B, 'snare2', 'taps', .4, .22 * lv, .1)
        n(t + k * B + B * .66, 'hihat', 'closed', .2, .1 * lv, .3)
    # piano: a soft chord on beat 1 and an off-beat answer on the "and" of 2
    n(t, 'piano', root.replace('2', '3'), BAR, .26 * lv, -.05); [n(t + .02 * i, 'piano', p, BAR * .9, .22 * lv, .05) for i, p in enumerate(ch)]
    n(t + 1.5 * B, 'piano', ch[1], B, .16 * lv, .1); n(t + 1.5 * B, 'piano', ch[2], B, .16 * lv, .1)
    # an upper-register piano fill when no one is talking
    if not voiced(t + 2 * B) and not voiced(t + 3.5 * B):
        sc = ['F5', 'G5', 'A5', 'C6', 'D6', 'E6'] if bar % 2 == 0 else ['E5', 'F5', 'A5', 'C6']
        for k in range(4): n(t + 2 * B + k * B * .5, 'piano', sc[int(rng.integers(0, len(sc)))], B, .22, .2)
    t += BAR; bar += 1
# the band answers at every door: muted trumpet (odd halls) or clarinet (even) phrase, harp glissando, a bell on the title
PHR = [['A4', 'C5', 'D5', 'F5', 'E5'], ['F4', 'A4', 'C5', 'E5', 'D5']]
for e in ev:
    if e['type'] == 'doors_close':
        for i, p in enumerate(['C4', 'E4', 'G4', 'Bb4', 'C5', 'E5', 'G5', 'Bb5', 'C6']): n(e['t'] + i * .045, 'harp', p, 1.6, .3, .1)
    if e['type'] == 'title':
        k = e.get('n', 0)
        n(e['t'], 'tubular_bells', 'F4', 4, .3, 0)
        ph, inst = PHR[k % 2], ('trumpet_mute' if k % 2 else 'clarinet')
        for i, p in enumerate(ph): n(e['t'] + .3 + i * B * .5, inst, p, B * (.48 if i < len(ph) - 1 else 1.6), .42, -.2)
    if e['type'] == 'open':
        n(e['t'], 'sus_cymbal', 'cresc', 2.5, .4, 0)
        for i, p in enumerate(['F3', 'A3', 'C4', 'E4', 'G4', 'A4', 'C5', 'E5', 'F5']): n(1.0 + i * .06, 'harp', p, 2.0, .34, .1)
    if e['type'] == 'proverb':
        for i, p in enumerate(['F3', 'C4', 'A4']): n(e['t'] + i * .05, 'tubular_bells', p, 5, .32, 0)
# the end: a full F6/9 chord, strings and piano, then a last bell
for i, p in enumerate(['F2', 'C3', 'A3', 'D4', 'G4', 'C5']): n(END + .6 + i * .03, 'piano', p, 5.5, .34, .05)
for p, inst in [('F3', 'cellos'), ('C4', 'violas'), ('A4', 'violins'), ('D5', 'violins')]: n(END + .6, inst, p, 5, .22, 0, attack=.6, release=2.0)
n(END + .6, 'trombone', 'F3', 3, .25, -.2, attack=.3); n(END + .6, 'alto_sax', 'A4', 3, .22, .2, attack=.2)
n(END + 4.2, 'tubular_bells', 'F4', 4, .25, 0)
x = S.render(EV, dur=DUR, master=False).astype(np.float32)
x = S.room(x, size=.45, mix=.16).astype(np.float32)
x *= 10 ** (-3 / 20) / max(1e-9, np.abs(x).max())
sf.write(os.path.join(HERE, 'score.wav'), x, SR, subtype='PCM_24'); print('score.wav', round(len(x) / SR, 1))
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits(sorted(USED))) + '\n')
