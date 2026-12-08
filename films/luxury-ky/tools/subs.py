"""timeline.json → subs.json (one cue per narration line, full sentence) for core/render/srt.py."""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(HERE, 'timeline.json'))); L = {l['id']: l for l in json.load(open(os.path.join(HERE, 'lines.json')))}
json.dump([dict(t0=l['t0'], t1=round(l['t0'] + l['dur'] + .3, 3), text=L[l['id']]['sub']) for l in TL['lines']], open(os.path.join(HERE, 'subs.json'), 'w'), ensure_ascii=False, indent=1)
