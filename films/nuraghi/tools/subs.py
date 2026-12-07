"""subs.json from events.json (voice timings) + lines.json (subtitle text), same timing rule as film.js."""
import json, os
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = json.load(open(os.path.join(H, 'events.json')))['ev']; L = {l['id']: l for l in json.load(open(os.path.join(H, 'lines.json')))}
vo = [e for e in ev if e['type'] == 'vo']
out = [dict(t0=round(v['t'] - .1, 3), t1=round(min(v['t'] + v['dur'] + .5, vo[i + 1]['t'] - .12) if i + 1 < len(vo) else v['t'] + v['dur'] + .5, 3), text=L[v['id']]['sub']) for i, v in enumerate(vo)]
json.dump(out, open(os.path.join(H, 'subs.json'), 'w'), indent=1); print('subs', len(out))
