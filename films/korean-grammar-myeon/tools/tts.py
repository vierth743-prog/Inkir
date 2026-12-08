"""Voice the lesson with ElevenLabs, teacher Hessi (fO7cRyAPqxprQ3ZaVbnt), a native Seoul speaker.
English lines: eleven_v3, with every Korean ending and word written in Hangul so she says it the Korean way.
Korean model sentences: eleven_multilingual_v2, language_code ko, normal speed.
usage: python3 -I tools/tts.py lines.json voice/   (the API key is injected by the session proxy)"""
import json, sys, os, urllib.request
VOICE = 'fO7cRyAPqxprQ3ZaVbnt'
L = json.load(open(sys.argv[1])); out = sys.argv[2]
for l in L:
    f = os.path.join(out, l['id'] + '.mp3')
    if os.path.exists(f): continue
    if l['voice'] == 'ko':
        t = l['text'] if l['text'].endswith('.') else l['text'] + '.'
        body = dict(text=t, model_id='eleven_multilingual_v2', language_code='ko', voice_settings=dict(stability=.7, similarity_boost=.85, style=0, use_speaker_boost=True, speed=1.0))
    else:
        body = dict(text=l['text'], model_id='eleven_v3', voice_settings=dict(stability=.5, similarity_boost=.85, style=.1, use_speaker_boost=True))
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    for attempt in range(3):
        try: open(f, 'wb').write(urllib.request.urlopen(req, timeout=120).read()); break
        except Exception as e:
            print(l['id'], 'retry', e, flush=True)
            if attempt == 2: raise
    print(l['id'], flush=True)
