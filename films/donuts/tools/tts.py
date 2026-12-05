"""Voice every line with ElevenLabs (voice CwhRBWXzGAHq8TQ4Fs17, eleven_multilingual_v2); key injected by the session proxy.
usage: python3 -I tools/tts.py lines.json voice/"""
import json, sys, os, base64, urllib.request
VOICE = 'CwhRBWXzGAHq8TQ4Fs17'; L = json.load(open(sys.argv[1])); out = sys.argv[2]
for i, l in enumerate(L):
    f = os.path.join(out, l['id'] + '.mp3')
    if os.path.exists(f): continue
    body = dict(text=l['text'], model_id='eleven_multilingual_v2', voice_settings=dict(stability=.55, similarity_boost=.8, style=.2, use_speaker_boost=True))
    if i > 0: body['previous_text'] = L[i - 1]['text']
    if i < len(L) - 1: body['next_text'] = L[i + 1]['text']
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    d = json.load(urllib.request.urlopen(req))
    open(f, 'wb').write(base64.b64decode(d['audio_base64'])); json.dump(d['alignment'], open(f[:-4] + '.align.json', 'w'))
    print(l['id'], round(d['alignment']['character_end_times_seconds'][-1], 2), flush=True)
