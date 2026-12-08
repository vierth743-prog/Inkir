"""Voice clips → timeline.json: each line's start, duration and plate (one plate per line), and the film length."""
import json, os, glob, soundfile as sf
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = json.load(open(os.path.join(H, 'lines.json'))); t = .7; out = []
for l in L:
    y, sr = sf.read(os.path.join(H, 'voice', l['id'] + '.wav')); d = len(y) / sr
    out.append(dict(id=l['id'], t0=round(t, 3), dur=round(d, 3), sub=l['sub'])); t += d + .42
end = t - .42 + .4
json.dump(dict(lines=out, end=round(end, 3), dur=round(end + 2.6, 3)), open(os.path.join(H, 'timeline.json'), 'w'), indent=1)
print('dur', round(end + 2.6, 2))
