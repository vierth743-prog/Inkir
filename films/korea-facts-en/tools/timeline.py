"""Voice clips -> timeline.json (line starts, durations, word onsets from the ElevenLabs alignment) and subs.json."""
import json, re, math, soundfile as sf
B = .5  # 120 BPM: every line (= every cut) starts on a beat
L = json.load(open('lines.json')); t = .5; out = []
for l in L:
    d = sf.info(f"voice/{l['id']}.wav").duration; a = json.load(open(f"voice/{l['id']}.align.json"))
    ch, st = a['characters'], a['character_start_times_seconds']; s0 = next(st[i] for i, c in enumerate(ch) if c.strip())
    words = {}; text = ''.join(ch)
    for m in re.finditer(r"[\w']+", text):
        w = m.group(0).lower(); words.setdefault(w, round(max(0, st[m.start()] - s0), 3))
    out.append(dict(id=l['id'], t0=round(t, 3), dur=round(d, 3), sub=l['sub'], words=words)); t = math.ceil((t + d + .3) / B) * B
END = t; DUR = t + 2.5
json.dump(dict(lines=out, end=round(END, 3), dur=round(DUR, 3)), open('timeline.json', 'w'), indent=1, ensure_ascii=False)
json.dump([dict(t0=o['t0'], t1=round(o['t0'] + o['dur'] + .4, 3), text=o['sub']) for o in out], open('subs.json', 'w'), indent=1, ensure_ascii=False)
print('dur', round(DUR, 2))
