"""Voice the narration with ElevenLabs (default voice CwhRBWXzGAHq8TQ4Fs17, eleven_v3, language ky), one clip per line, with character timestamps.
usage: python3 -I tools/tts.py lines.json voice/   (the API key is injected by the session proxy)"""
import json, sys, os, base64, urllib.request
VOICE = 'CwhRBWXzGAHq8TQ4Fs17'
SET = dict(stability=.5, similarity_boost=.8, style=.25, use_speaker_boost=True)
L = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
for l in L:
    f = os.path.join(out, l['id'] + '.mp3')
    if os.path.exists(f): continue
    body = dict(text=l['text'], model_id='eleven_v3', language_code='ky', voice_settings=SET)
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    try: d = json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e: print(l['id'], e.read()[:300]); raise
    open(f, 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(os.path.join(out, l['id'] + '.align.json'), 'w'))
    print(l['id'], round(d['alignment']['character_end_times_seconds'][-1], 2), flush=True)
