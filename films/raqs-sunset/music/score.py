"""Original score for "Raqs at Sunset" — an Arabic-style dance tune written for this film (no existing song is quoted).
Maqam Hijaz on D (D Eb F# G A Bb C D), 100 BPM, maqsum rhythm on darbuka (DUM tak - tak DUM - tak -).
Voices: oud (modelled plucked string, darker pipa preset with slides), qanun (đàn tranh tremolo), violins in unison, flute as ney,
darbuka doom/tak/pa, riq (tambourine), finger cymbals (triangle), low drone (cellos + contrabass).
Form (bar = 2.4 s): 0–2 taqsim over a drone · 2–6 maqsum + oud riff · 6–10 melody (qanun + violins) · 10–12 darbuka solo, half a beat of silence ·
12–15 climax, double-time darbuka · 15 the HIT (freeze: one stroke and a held chord) · 16–20 calm return, final chord at bar 19.
Run: $LIB/.venv/bin/python music/score.py  -> music/score.wav"""
import sys, os
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
B = .6; BAR = 4 * B; DUR = 48.0; E8 = B / 2
bt = lambda bar, beat=0: bar * BAR + beat * B
S.seed(5); ev = []
def E(t, inst, pitch, dur=.3, vel=.7, pan=0., gain=1., **k): ev.append(dict(t=t, inst=inst, pitch=pitch, dur=dur, vel=vel, pan=pan, gain=gain, **k))
OUD = []   # (t, pitch, dur, vel, kw)
def oud(t, p, d=.5, v=.7, **kw): OUD.append((t, p, d, v, kw))
def dum(t, v=.85): E(t, 'world_perc', 'darbuka_doom', vel=v, gain=.9, pan=-.05)
def tak(t, v=.6): E(t, 'world_perc', 'darbuka_tak', vel=v, gain=.55, pan=.1)
def pa(t, v=.45): E(t, 'world_perc', 'darbuka_pa', vel=v, gain=.4, pan=.15)
def riq(t, v=.4): E(t, 'world_perc', 'tambourine', vel=v, gain=.25, pan=.35)
def zill(t, v=.5): E(t, 'triangle', 'open', dur=.4, vel=v, gain=.18, pan=-.3)
HIT = bt(15)

# ── drone (cellos + contrabass on D), everywhere except the solo break and the silence
for a, b in [(0, bt(10)), (bt(12), HIT), (bt(16), DUR - 1)]:
    E(a, 'cellos', 'D3', dur=b - a, vel=.45, gain=.35, attack=.6, release=1.2); E(a, 'contrabass', 'D2', dur=b - a, vel=.5, gain=.35, attack=.6, release=1.2)

# ── taqsim (bars 0–2): free oud phrase with slides, ney answers
for t, p, d, kw in [(.3, 'A3', .8, {}), (1.1, 'Bb3', .5, {}), (1.6, 'A3', .4, {}), (2.0, 'G3', .4, {}), (2.4, 'F#3', 1.0, dict(vib=(5.5, .2, .4))),
                    (3.4, 'Eb3', .4, {}), (3.8, 'D3', 1.0, dict(bend=[(0, -1), (.12, 0)]))]:
    oud(t, p, d, .75, **kw)
E(2.4, 'flute', 'D5', dur=1.6, vel=.4, gain=.22, attack=.3); E(4.0, 'flute', 'A4', dur=.8, vel=.35, gain=.18, attack=.2)
zill(4.2, .45); zill(4.5, .45)

# ── maqsum: DUM(1) tak(1&) - tak(2&) DUM(3) - tak(4) -   (eighth grid)
def maqsum(bar, fill=False):
    t0 = bt(bar)
    dum(t0); tak(t0 + E8); tak(t0 + 3 * E8); dum(t0 + 4 * E8, .8); tak(t0 + 6 * E8)
    pa(t0 + 2 * E8, .3); pa(t0 + 5 * E8, .3); pa(t0 + 7 * E8, .3)
    for k in range(8): riq(t0 + k * E8, .45 if k % 2 == 0 else .3)
    if fill: [tak(t0 + 6 * E8 + i * E8 / 2, .5 + .05 * i) for i in range(4)]
def fallahi(bar):   # double time: DUM tak tak tak on every quarter, 16th taks between
    t0 = bt(bar)
    for q in range(4):
        dum(t0 + q * B, .85 if q % 2 == 0 else .7); tak(t0 + q * B + E8 / 2 + E8 / 2, .6)
        tak(t0 + q * B + E8 * 1.5, .45); pa(t0 + q * B + E8 / 2, .35)
    for k in range(16): riq(t0 + k * E8 / 2, .4 if k % 2 == 0 else .25)

for bar in range(2, 10): maqsum(bar, fill=bar in (5, 9))
for bar in range(12, 15): fallahi(bar)
for bar in range(16, 20): maqsum(bar) if bar < 19 else None

# ── oud riff (bars 2–6), the dance groove
RIFF = [('D3', 2), ('D3', 1), ('Eb3', 1), ('F#3', 2), ('Eb3', 1), ('D3', 1)]
RIFF2 = [('G3', 2), ('F#3', 1), ('Eb3', 1), ('F#3', 1), ('G3', 1), ('A3', 2)]
for bar in range(2, 10):
    t = bt(bar)
    for p, n in (RIFF if bar % 2 == 0 else RIFF2):
        oud(t, p, n * E8 * .9, .7 if bar < 6 else .55); t += n * E8

# ── melody (bars 6–10 and 12–15, 16–19): qanun tremolo + violins in unison, ney an octave up in the climax
M = [  # (pitch or None, eighths)
    [('A4', 2), ('G4', 1), ('F#4', 1), ('G4', 2), ('A4', 2)],
    [('Bb4', 1), ('A4', 1), ('G4', 1), ('F#4', 1), ('Eb4', 2), ('D4', 2)],
    [('D4', 1), ('Eb4', 1), ('F#4', 1), ('G4', 1), ('A4', 2), ('A4', 2)],
    [('Bb4', 1), ('C5', 1), ('Bb4', 1), ('A4', 1), ('G4', 1), ('F#4', 1), ('G4', 2)],
    [('D5', 2), ('C5', 1), ('Bb4', 1), ('A4', 2), ('Bb4', 1), ('A4', 1)],
    [('G4', 1), ('F#4', 1), ('G4', 1), ('A4', 1), ('F#4', 1), ('Eb4', 1), ('D4', 2)],
]
def melody(bar, phrase, vel=.6, ney=False, oct_up=False):
    t = bt(bar)
    for p, n in M[phrase]:
        d = n * E8
        if p:
            pp = p if not oct_up else p[:-1] + str(int(p[-1]) + 1)
            E(t, 'dan_tranh_trem', pp, dur=d * .95, vel=vel, gain=.45, pan=-.25)
            E(t, 'violins', pp, dur=d * .98, vel=vel * .8, gain=.35, pan=.2, attack=.04)
            if ney: E(t, 'flute', p[:-1] + str(int(p[-1]) + 1), dur=d * .95, vel=vel * .7, gain=.2, pan=.05, attack=.05)
        t += d
for i, bar in enumerate(range(6, 10)): melody(bar, i)
for k in range(6, 10): zill(bt(k), .5); zill(bt(k, 2), .4)
melody(12, 4, .7, ney=True); melody(13, 5, .7, ney=True); melody(14, 4, .75, ney=True, oct_up=True)
for bar in range(12, 15):
    for q in range(4): zill(bt(bar, q), .55)
melody(16, 0, .45); melody(17, 1, .45); melody(18, 5, .45)

# ── solo break (bars 10–12): darbuka alone, then a roll, then half a beat of silence before bar 12
t0 = bt(10)
for k, (kind, v) in enumerate([('d', .9), ('t', .6), ('t', .5), ('d', .8), ('p', .4), ('t', .6), ('d', .85), ('t', .6),
                               ('d', .9), ('t', .5), ('d', .8), ('t', .6), ('t', .6), ('d', .85), ('p', .4), ('t', .55)]):
    {'d': dum, 't': tak, 'p': pa}[kind](t0 + k * E8, v)
roll0 = bt(11); [tak(roll0 + i * B / 4, .35 + .5 * i / 13) for i in range(14)]   # stops at bar 11 + 3.5 beats: silence until bar 12

# ── the HIT (bar 15): one stroke and a held chord under the freeze, then the return
dum(HIT, 1.0); E(HIT, 'gran_cassa', None, dur=2, vel=.9, gain=.6); E(HIT, 'sus_cymbal', None, dur=2.4, vel=.6, gain=.3)
for p in ['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4']: E(HIT + .02, 'violins' if p[-1] == '4' else 'cellos', p, dur=2.3, vel=.5, gain=.3, attack=.25, release=.8)
E(HIT, 'dan_tranh_trem', 'D5', dur=2.2, vel=.5, gain=.35)

# ── ending: oud answers, final chord at bar 19, finger cymbals
oud(bt(18, 2), 'A3', .4); oud(bt(18, 2.5), 'G3', .3); oud(bt(18, 3), 'F#3', .3); oud(bt(18, 3.5), 'Eb3', .3)
FIN = bt(19)
dum(FIN, .9); oud(FIN, 'D3', 2.5, .8); oud(FIN + .03, 'A3', 2.5, .6); oud(FIN + .06, 'D4', 2.5, .55)
for p in ['D3', 'F#3', 'A3', 'D4']: E(FIN, 'cellos' if p[-1] == '3' else 'violins', p, dur=3.5, vel=.45, gain=.3, attack=.1, release=1.5)
E(FIN, 'dan_tranh_trem', 'D5', dur=2.5, vel=.45, gain=.3); zill(FIN, .6); zill(FIN + .3, .5); zill(FIN + .6, .4)

out = S.render(ev, dur=DUR)
for t, p, d, v, kw in OUD:   # the oud: modelled string (pipa preset made darker, rounder and longer)
    x = P.pluck('pipa', p, d + .25, vel=v, bright=.42, t60=2.4, damp=.3, bmix=.6, **kw)
    S.add(out, x, t, .55, -.1)
out = S.room(out, size=.45, mix=.14)
out = out / max(1e-9, np.abs(out).max()) * .9
sf.write(os.path.join(HERE, 'score.wav'), out.astype(np.float32), SR); print('score', round(len(out) / SR, 1), 's', len(ev), 'notes', len(OUD), 'oud')
