"""Place every narration clip on the film's clock → timeline.json (lines with subtitle chunks, scenes, end, dur).
Scene 0 opens with a short gold flourish; every later scene starts with a door transition and its chapter title.
usage: $LIB/.venv/bin/python tools/timeline.py"""
import json, os, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = json.load(open(os.path.join(HERE, 'lines.json')))
GAP, LEAD0, LEAD, TAIL, ENDHOLD = .55, 1.6, 2.6, 1.2, 7.0
TITLES = ['', 'МИЛЛИАРДЕРЛЕР', 'ҮЙЛӨР', 'ЯХТАЛАР', 'УЧАКТАР ЖАНА МАШИНАЛАР', 'СААТТАР', 'ТАЖРЫЙБА', 'ТЫНЧ ЛЮКС', 'БАЙЛЫКТЫН СЫРЫ', 'АКЧА ЖАНА БАКЫТ', 'ЧЫНЫГЫ БАЙЛЫК']
def chunks(sub, text, align, dur, maxc=52):
    w = sub.split(); out = []; cur = ''
    for x in w:
        if cur and len(cur) + 1 + len(x) > maxc: out.append(cur); cur = x
        else: cur = (cur + ' ' + x).strip()
    if cur: out.append(cur)
    # balance the last two chunks
    if len(out) >= 2 and len(out[-1]) < 18:
        ww = (out[-2] + ' ' + out[-1]).split(); k = len(ww) // 2; out[-2:] = [' '.join(ww[:k]), ' '.join(ww[k:])]
    ce = align['character_end_times_seconds']; n = len(ce); res = []; acc = 0; tot = sum(len(c) + 1 for c in out)
    for c in out:
        a = acc / tot; acc += len(c) + 1; b = acc / tot
        t0 = 0 if a == 0 else ce[min(n - 1, int(a * n))]; t1 = dur if b >= .999 else ce[min(n - 1, int(b * n))]
        res.append(dict(text=c, t0=round(t0, 3), t1=round(t1, 3)))
    return res
t = 0.0; scenes = []; lines = []; cur = -1
for l in L:
    if l['scene'] != cur:
        if cur >= 0: t += TAIL; scenes[-1]['t1'] = round(t, 3)
        cur = l['scene']; scenes.append(dict(n=cur, t0=round(t, 3), title=TITLES[cur])); t += LEAD0 if cur == 0 else LEAD
    y, sr = sf.read(os.path.join(HERE, 'voice', l['id'] + '.wav')); d = len(y) / sr
    al = json.load(open(os.path.join(HERE, 'voice', l['id'] + '.align.json')))
    # trimmed wav starts slightly later than the mp3; shift the alignment so the first char sits at 0
    off = al['character_start_times_seconds'][0]; al = {k: [max(0, v - off) for v in vs] for k, vs in al.items() if k.endswith('seconds')}
    lines.append(dict(id=l['id'], scene=cur, t0=round(t, 3), dur=round(d, 3), sub=chunks(l['sub'], l['text'], al, d)))
    t += d + GAP
end = round(t - GAP + TAIL, 3); scenes[-1]['t1'] = end
json.dump(dict(lines=lines, scenes=scenes, end=end, dur=round(end + ENDHOLD, 3)), open(os.path.join(HERE, 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
print('dur', round(end + ENDHOLD, 1), [s['t0'] for s in scenes])
