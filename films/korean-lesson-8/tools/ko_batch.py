"""Korean clips for the lesson, voiced by Hessi (native Seoul speaker, ElevenLabs eleven_multilingual_v2, language_code ko).
Lone syllables are voiced one by one at normal speed and checked (one burst of speech, the whole syllable), and voiced again if not. Words, letter-name lines ("기역... 가.") and minimal sets
("가... 카.") are voiced one by one. Letter names are spoken from their pronunciation spelling (키읔 → [키윽], 시옷 → [시옫]…).
Every clip is levelled to the same loudness. Writes voice/koNNN.mp3 (trim.py makes the wavs).
usage: $LIB/.venv/bin/python tools/ko_batch.py lines.json voice/   (the API key is injected by the session proxy)"""
import json, sys, os, io, subprocess, urllib.request, numpy as np, soundfile as sf
VOICE = 'fO7cRyAPqxprQ3ZaVbnt'
SAY = {'시옷': '시옫', '지읒': '지읃', '치읓': '치읃', '키읔': '키윽', '티읕': '티읃', '피읖': '피읍', '히읗': '히읃'}
SR = 44100
L = json.load(open(sys.argv[1])); out = sys.argv[2]
K = [l for l in L if l['voice'] == 'ko']

def tts(text, speed=1.):
    body = dict(text=text, model_id='eleven_multilingual_v2', language_code='ko',
                voice_settings=dict(stability=.75, similarity_boost=.85, style=0, use_speaker_boost=True, speed=speed))
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    mp3 = urllib.request.urlopen(req).read()
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ar', str(SR), '-ac', '1', '-f', 'wav', '-'], input=mp3, capture_output=True, check=True).stdout
    return sf.read(io.BytesIO(raw))[0]

def frames(y, h=441):
    return 20 * np.log10(np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y), h)]) + 1e-9)

def split(y, n, min_gap=.16):
    db = frames(y); act = db > db.max() - 32; h = 441
    segs, s, gap = [], None, 0
    for i, a in enumerate(act):
        if a:
            if s is None: s = i
            gap = 0; e = i
        elif s is not None:
            gap += 1
            if gap * h / SR >= min_gap: segs.append((s, e)); s = None
    if s is not None: segs.append((s, e))
    segs = [g for g in segs if (g[1] - g[0]) * h / SR > .08]   # drop clicks and breaths
    return [y[max(0, (a - 4) * h):(b + 6) * h] for a, b in segs] if len(segs) == n else None

def level(z, target=-19.):
    db = frames(z); act = db > db.max() - 30
    rms = np.sqrt(np.mean(np.concatenate([z[i * 441:(i + 1) * 441] for i in np.where(act)[0]]) ** 2))
    z = z * 10 ** ((target - 20 * np.log10(rms + 1e-9)) / 20)
    return z / max(1., np.abs(z).max() / .97)

def write(id, z):
    buf = io.BytesIO(); sf.write(buf, level(z).astype(np.float32), SR, format='WAV')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'wav', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(out, id + '.mp3')], input=buf.getvalue(), check=True)

def say(t):
    for a, b in SAY.items(): t = t.replace(a, b)
    return t.replace('. ', '... ').replace(', ', '... ').rstrip('.') + '.'

# 1) every lone syllable on its own, checked: one burst of speech, long enough to be the whole syllable; otherwise voiced again
def burst(z):
    db = frames(z); act = db > db.max() - 32; on = np.where(act)[0]; n, gap = 0, 99
    for x in act:
        if x:
            if gap >= 8: n += 1
            gap = 0
        else: gap += 1
    return n, (on[-1] - on[0]) * 441 / SR
clip = {}
def single(t):
    for txt in [t + '.', t + '...', t + '!']:
        z = tts(txt); n, act = burst(z)
        print(t, repr(txt), n, 'burst', round(act, 2), 's', flush=True)
        if n == 1 and act >= .18: break
    return z
def trimz(z):
    db = frames(z); on = np.where(db > db.max() - 40)[0]; return z[max(0, (on[0] - 3) * 441):(on[-1] + 6) * 441]
ONLY = sys.argv[3] if len(sys.argv) > 3 else None   # 'parts': only the lines made of single syllables separated by commas
for t in sorted({l['text'] for l in K if len(l['text']) == 1}):
    if ONLY: continue
    clip[t] = single(t)
# 2) a set of single syllables ("오, 아, 와."): each voiced alone, levelled, joined with clear pauses
for t in sorted({l['text'] for l in K if ',' in l['text']}):
    ps = [p.strip(' .') for p in t.split(',')]
    if not all(len(p) == 1 for p in ps): continue
    gap = np.zeros(int(.45 * SR)); parts = []
    for p in ps: parts += [level(trimz(clip[p] if p in clip else clip.setdefault(p, single(p)))), gap]
    clip[t] = np.concatenate(parts[:-1]); print(t, 'joined', round(len(clip[t]) / SR, 2), 's', flush=True)
# 3) words and letter-name lines one by one
for t in sorted({l['text'] for l in K} - set(clip)):
    if ONLY: continue
    clip[t] = tts(say(t)); print(t, '→', say(t), round(len(clip[t]) / SR, 2), 's', flush=True)
for l in K:
    if l['text'] in clip and (not ONLY or ',' in l['text']): write(l['id'], clip[l['text']])
print('Korean clips written')
