"""Korean clips for the lesson, voiced by Hessi (native Seoul speaker, ElevenLabs eleven_multilingual_v2, language_code ko).
Lone syllables and short words are said one after another in a single slow take (speed .7, a long pause between them), so every syllable has the same
voice, pitch and loudness and is said whole; the take is then cut at its pauses. Letter-name lines ("기역... 가.") and minimal pairs
("가... 카.") are voiced one by one. Letter names are spoken from their pronunciation spelling (키읔 → [키윽], 시옷 → [시옫]…).
Every clip is levelled to the same loudness. Writes voice/koNNN.mp3 (trim.py makes the wavs).
usage: $LIB/.venv/bin/python tools/ko_batch.py lines.json voice/   (the API key is injected by the session proxy)"""
import json, sys, os, io, subprocess, urllib.request, numpy as np, soundfile as sf
VOICE = 'fO7cRyAPqxprQ3ZaVbnt'
SAY = {'시옷': '시옫', '지읒': '지읃', '치읓': '치읃', '키읔': '키윽', '티읕': '티읃', '피읖': '피읍', '히읗': '히읃'}
SR = 44100
L = json.load(open(sys.argv[1])); out = sys.argv[2]
K = [l for l in L if l['voice'] == 'ko']

def tts(text, speed=.8):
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

# 1) one take of every lone syllable / word, cut at the pauses
single = sorted({l['text'] for l in K if '.' not in l['text'] and ',' not in l['text']}, key=lambda t: (len(t), t))
clip = {}
for attempt, (sep, sp) in enumerate([('.\n\n\n', .7), ('.\n\n', .75), ('...\n', .8)]):
    y = tts(sep.join(single) + '.', sp); parts = split(y, len(single))
    print('take', attempt, 'pieces', None if parts is None else len(parts), 'expected', len(single), flush=True)
    if parts: clip.update(zip(single, parts)); break
else: sys.exit('could not cut the syllable take cleanly')
# 2) letter names and pairs one by one
for t in sorted({l['text'] for l in K} - set(clip)):
    clip[t] = tts(say(t), .8); print(t, '→', say(t), round(len(clip[t]) / SR, 2), 's', flush=True)
for l in K: write(l['id'], clip[l['text']])
print(len(K), 'Korean clips written')
