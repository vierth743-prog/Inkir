"""Voice clips -> timeline.json (scenes, line starts, durations, word onsets from the ElevenLabs alignment) and subs.json.
Extra holds give the hands time to do each action; every scene opens with a short pre-roll for its iris and header."""
import json, re, soundfile as sf
L = json.load(open('lines.json'))
HOLD = dict(foam=2.2, ball=1.6, knead=3.0, smooth=1.6, double=2.6, roll=2.0, cut=2.2, puffy=1.2, flip=2.2, rack=1.0, whisk=1.6, dip=2.2, set=1.2, title=1.2, stack=3.5, heat=1.0, lower=1.2, safety=.8, cover=1.0, tray=1.0)
PRE = 1.8
t = .6; out = []; scenes = {}; prev = None
for l in L:
    if l['scene'] != prev:
        if prev: scenes[prev][1] = round(t, 3)
        if prev: t += PRE
        scenes[l['scene']] = [round(t - (PRE if prev else .6), 3), None]; prev = l['scene']
    d = sf.info(f"voice/{l['id']}.wav").duration; a = json.load(open(f"voice/{l['id']}.align.json"))
    ch, st = a['characters'], a['character_start_times_seconds']; s0 = next(st[i] for i, c in enumerate(ch) if c.strip())
    words = {}; text = ''.join(ch)
    for m in re.finditer(r"[\w']+", text): words.setdefault(m.group(0).lower(), round(max(0, st[m.start()] - s0), 3))
    out.append(dict(id=l['id'], scene=l['scene'], k=l['k'], t0=round(t, 3), dur=round(d, 3), sub=l['sub'], words=words))
    t += d + l['gap'] + HOLD.get(l['k'] or '', 0)
DUR = t + 1.5; scenes[prev][1] = round(DUR, 3)
json.dump(dict(lines=out, scenes=scenes, dur=round(DUR, 3)), open('timeline.json', 'w'), indent=1, ensure_ascii=False)
json.dump([dict(t0=o['t0'], t1=round(o['t0'] + max(o['dur'] + .5, 1.8), 3), text=o['sub']) for o in out], open('subs.json', 'w'), indent=1, ensure_ascii=False)
print('dur', round(DUR, 2)); print({k: v for k, v in scenes.items()})
