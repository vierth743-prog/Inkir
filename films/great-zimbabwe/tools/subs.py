"""subs.json from timeline.json, same timing rule as film.js SUBS."""
import json, os
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = json.load(open(os.path.join(H, 'timeline.json')))['lines']
out = [dict(t0=round(l['t0'] - .05, 3), t1=round(min(l['t0'] + max(1.8, l['dur'] + .6), L[i + 1]['t0'] - .08 if i + 1 < len(L) else 1e9), 3), text=l['sub']) for i, l in enumerate(L)]
json.dump(out, open(os.path.join(H, 'subs.json'), 'w'), indent=1); print('subs', len(out))
