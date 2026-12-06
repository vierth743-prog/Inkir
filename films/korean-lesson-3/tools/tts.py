"""Voice the lesson with ElevenLabs: teacher = Katie (YyRJWuwyhKdMZRRnm464), Korean model = Hessi (fO7cRyAPqxprQ3ZaVbnt, native Seoul speaker).
Korean clips use eleven_v3 and are spoken from a pronunciation spelling (SAY): letter names as they are actually said (키읔 → [키윽], 시옷 → [시옫]…),
a pause between a letter name and its syllable, and a full stop after a lone syllable so it is said whole, not clipped.
usage: python3 -I tools/tts.py lines.json voice/   (the API key is injected by the session proxy)"""
import json, sys, os, base64, urllib.request
V = {'en': 'YyRJWuwyhKdMZRRnm464', 'ko': 'fO7cRyAPqxprQ3ZaVbnt'}
SET = {'en': dict(stability=.5, similarity_boost=.8, style=.25, use_speaker_boost=True), 'ko': dict(stability=.5, similarity_boost=.85, style=0, use_speaker_boost=True)}
SAY = {'디귿': '디귿', '시옷': '시옫', '지읒': '지읃', '치읓': '치읃', '키읔': '키윽', '티읕': '티읃', '피읖': '피읍', '히읗': '히읃'}
def say(t):
    for a, b in SAY.items(): t = t.replace(a, b)
    t = t.replace('. ', '... ').replace(', ', '... ')
    return t if t.endswith('.') else t + '.'
L = json.load(open(sys.argv[1])); out = sys.argv[2]
for i, l in enumerate(L):
    f = os.path.join(out, l['id'] + '.mp3')
    if os.path.exists(f): continue
    if l['voice'] == 'ko': body = dict(text=say(l['text']), model_id='eleven_v3', language_code='ko', voice_settings=SET['ko'])
    else: body = dict(text=l['text'], model_id='eleven_multilingual_v2', voice_settings=SET['en'])
    same = [x for x in L if x['voice'] == l['voice']]; j = same.index(l)
    if l['voice'] == 'en':
        if j > 0: body['previous_text'] = same[j - 1]['text']
        if j < len(same) - 1: body['next_text'] = same[j + 1]['text']
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[l['voice']]}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    try: d = json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e:
        print(l['id'], e.read()[:300]); raise
    open(f, 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(os.path.join(out, l['id'] + '.align.json'), 'w'))
    print(l['id'], round(d['alignment']['character_end_times_seconds'][-1], 2), flush=True)
