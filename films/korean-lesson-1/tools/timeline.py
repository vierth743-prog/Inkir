"""Lay the voice clips on one timeline -> timeline.json (scenes, lines, word cards). usage: python3 -I tools/timeline.py"""
import json
L = json.load(open('lines.json')); D = json.load(open('voice/dur.json'))
TITLES = {1: 'WELCOME', 2: 'WHAT IS KOREAN?', 3: 'HANGUL', 4: 'WHAT WILL YOU LEARN?', 5: 'WHY LEARN KOREAN?', 6: 'YOUR FIRST KOREAN WORDS', 7: 'CONCLUSION'}
HOLD = {1: 7.0, 2: 4.5, 3: 4.5, 4: 4.5, 5: 4.5, 6: 4.5, 7: 4.5}
t = 0.0; scenes = []; lines = []
for sc in range(1, 8):
    s0 = t; t += HOLD[sc]
    for l in [x for x in L if x['scene'] == sc]:
        lines.append(dict(id=l['id'], voice=l['voice'], scene=sc, t0=round(t, 3), dur=D[l['id']], text=l['text'], sub=l['sub'])); t += D[l['id']] + l['gap']
    t += 1.0
    scenes.append(dict(n=sc, t0=round(s0, 3), t1=round(t, 3), title=TITLES[sc]))
END = t; t += 16.0
json.dump(dict(scenes=scenes, lines=lines, end=round(END, 3), dur=round(t, 3)), open('timeline.json', 'w'), indent=1, ensure_ascii=False)
print('duration', round(t, 1), 's =', round(t / 60, 2), 'min'); [print(s['n'], s['title'], s['t0'], s['t1']) for s in scenes]
