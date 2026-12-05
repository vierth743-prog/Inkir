"""Voice the lesson with ElevenLabs: teacher = Katie (YyRJWuwyhKdMZRRnm464), Korean model = Hessi (fO7cRyAPqxprQ3ZaVbnt).
usage: python3 -I tools/tts.py lines.json voice/   (the API key is injected by the session proxy)"""
import json, sys, os, base64, urllib.request
V = {'en': 'YyRJWuwyhKdMZRRnm464', 'ko': 'fO7cRyAPqxprQ3ZaVbnt'}
SET = {'en': dict(stability=.5, similarity_boost=.8, style=.25, use_speaker_boost=True), 'ko': dict(stability=.6, similarity_boost=.8, style=.1, use_speaker_boost=True, speed=.8)}
L = json.load(open(sys.argv[1])); out = sys.argv[2]
for i, l in enumerate(L):
    f = os.path.join(out, l['id'] + '.mp3')
    if os.path.exists(f): continue
    body = dict(text=l['text'], model_id='eleven_multilingual_v2', voice_settings=SET[l['voice']])
    if l['voice'] == 'ko': body['language_code'] = 'ko'
    same = [x for x in L if x['voice'] == l['voice']]; j = same.index(l)
    if l['voice'] == 'en':
        if j > 0: body['previous_text'] = same[j - 1]['text']
        if j < len(same) - 1: body['next_text'] = same[j + 1]['text']
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[l['voice']]}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    try: d = json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e:
        if l['voice'] == 'ko' and 'language_code' in body:
            body.pop('language_code'); req.data = json.dumps(body).encode(); d = json.load(urllib.request.urlopen(req))
        else: print(e.read()[:300]); raise
    open(f, 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(os.path.join(out, l['id'] + '.align.json'), 'w'))
    print(l['id'], round(d['alignment']['character_end_times_seconds'][-1], 2), flush=True)
