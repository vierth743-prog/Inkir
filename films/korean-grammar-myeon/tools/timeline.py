"""Lay the voice clips on one timeline -> timeline.json (scenes, lines with keys) and subs.json. usage: python tools/timeline.py"""
import json, os, soundfile as sf
L = json.load(open('lines.json'))
D = {l['id']: round(sf.info(f"voice/{l['id']}.wav").duration, 3) for l in L}
TITLES = {1: 'WELCOME', 2: 'HOW IT WORKS', 3: 'THREE RULES', 4: 'POLITE OR CASUAL', 5: 'EVERYDAY WISHES', 6: 'A STRONGER WISH',
          7: 'WANT OR WISH?', 8: 'YOUR TURN', 9: 'MINI QUIZ', 10: 'SEE YOU NEXT TIME'}
HOLD = {1: 1.0, 10: 3.0}
t = 0.0; scenes = []; lines = []
for sc in range(1, 11):
    s0 = t; t += HOLD.get(sc, 4.0)
    for l in [x for x in L if x['scene'] == sc]:
        t += l.get('lead', 0)
        lines.append(dict(id=l['id'], voice=l['voice'], scene=sc, t0=round(t, 3), dur=D[l['id']], text=l['text'], sub=l['sub'], k=l['k'], lead=l.get('lead', 0)))
        t += D[l['id']] + l['gap']
    t += 0.8
    scenes.append(dict(n=sc, t0=round(s0, 3), t1=round(t, 3), title=TITLES[sc]))
END = t; t += 12.0
json.dump(dict(scenes=scenes, lines=lines, end=round(END, 3), dur=round(t, 3)), open('timeline.json', 'w'), indent=1, ensure_ascii=False)
print('duration', round(t, 1), 's =', round(t / 60, 2), 'min'); [print(s['n'], s['title'], s['t0'], s['t1'], round(s['t1']-s['t0'],1)) for s in scenes]
json.dump([dict(t0=l['t0'], t1=round(min(l['t0'] + max(l['dur'] + .5, 1.8), lines[i + 1]['t0'] - .05) if i + 1 < len(lines) else l['t0'] + l['dur'] + .5, 3), text=l['sub']) for i, l in enumerate(lines)], open('subs.json', 'w'), indent=1, ensure_ascii=False)
