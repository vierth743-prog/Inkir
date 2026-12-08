"""Lay the voice clips on one timeline -> timeline.json (scenes, lines with keys). usage: python3 -I tools/timeline.py"""
import json, os, soundfile as sf
L = json.load(open('lines.json'))
D = {l['id']: round(sf.info(f"voice/{l['id']}.wav").duration, 3) for l in L}
json.dump(D, open('voice/dur.json', 'w'), indent=0)
TITLES = {1: 'WELCOME', 2: 'THE THIRD PART', 3: 'FOUR SOUNDS THAT HUM', 4: 'THREE SOUNDS THAT STOP', 5: 'MANY LETTERS, SEVEN SOUNDS', 6: 'REAL WORDS',
          7: 'PRONUNCIATION PRACTICE', 8: 'MINI QUIZ', 9: 'SEE YOU NEXT TIME'}
HOLD = {1: 7.5, 2: 4.0, 3: 4.0, 4: 4.0, 5: 4.0, 6: 4.0, 7: 4.0, 8: 4.0, 9: 3.0}
t = 0.0; scenes = []; lines = []
for sc in range(1, 10):
    s0 = t; t += HOLD[sc]
    for l in [x for x in L if x['scene'] == sc]:
        lines.append(dict(id=l['id'], voice=l['voice'], scene=sc, t0=round(t, 3), dur=D[l['id']], text=l['text'], sub=l['sub'], k=l['k'], lead=l.get('lead', 0)))
        t += D[l['id']] + l['gap']
    t += 0.8
    scenes.append(dict(n=sc, t0=round(s0, 3), t1=round(t, 3), title=TITLES[sc]))
END = t; t += 14.0
json.dump(dict(scenes=scenes, lines=lines, end=round(END, 3), dur=round(t, 3)), open('timeline.json', 'w'), indent=1, ensure_ascii=False)
print('duration', round(t, 1), 's =', round(t / 60, 2), 'min'); [print(s['n'], s['title'], s['t0'], s['t1'], round(s['t1']-s['t0'],1)) for s in scenes]
json.dump([dict(t0=l['t0'], t1=round(l['t0'] + max(l['dur'] + .5, 1.8), 3), text=l['sub']) for l in lines], open('subs.json', 'w'), indent=1, ensure_ascii=False)
