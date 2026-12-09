"""Add word start times (film seconds) to timeline.json from the ElevenLabs alignment, corrected for the silence trim.py cut."""
import json, os, subprocess, io, re, numpy as np, soundfile as sf
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(H, 'timeline.json')))
for l in TL['lines']:
    f = os.path.join(H, 'voice', l['id'] + '.mp3')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', '48000', '-ac', '1', '-f', 'wav', '-'], capture_output=True, check=True).stdout
    y, sr = sf.read(io.BytesIO(raw)); h = 480
    e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y), h)]); on = np.where(20 * np.log10(e + 1e-9) > -50)[0]
    off = max(0, (on[0] - 4) * h) / sr
    A = json.load(open(os.path.join(H, 'voice', l['id'] + '.align.json')))
    ch, st = A['characters'], A['character_start_times_seconds']
    words, cur, t0 = [], '', None
    for c, s in zip(ch + [' '], st + [0]):
        if c.isspace():
            if cur: words.append([re.sub(r'[^\w-]', '', cur).lower(), round(l['t0'] + t0 - off, 3)])
            cur, t0 = '', None
        else:
            if t0 is None: t0 = s
            cur += c
    l['words'] = words
json.dump(TL, open(os.path.join(H, 'timeline.json'), 'w'), indent=1)
for l in TL['lines']: print(l['id'], ' '.join(f'{w}@{t}' for w, t in l['words']))
