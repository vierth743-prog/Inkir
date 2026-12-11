"""Voice the lesson with ElevenLabs. The teacher is Hessi (fO7cRyAPqxprQ3ZaVbnt), a native Seoul speaker, on eleven_v3: she explains in English,
and every Korean letter name, syllable and word inside her English lines is written in Hangul (TEACH), so she says it the Korean way.
The isolated Korean model clips (koNNN) come from tools/ko_batch.py.
Korean clips use eleven_v3 and are spoken from a pronunciation spelling (SAY): letter names as they are actually said (키읔 → [키윽], 시옷 → [시옫]…),
a pause between a letter name and its syllable, and a full stop after a lone syllable so it is said whole, not clipped.
usage: python3 -I tools/tts.py lines.json voice/   (the API key is injected by the session proxy)"""
import json, sys, os, base64, urllib.request
V = {'en': 'fO7cRyAPqxprQ3ZaVbnt', 'ko': 'fO7cRyAPqxprQ3ZaVbnt'}
import re
TEACH = [(r'gee-yuk', '기역'), (r'nee-un', '니은'), (r'dee-gut', '디귿'), (r'ree-ul', '리을'), (r'mee-um', '미음'), (r'bee-up', '비읍'), (r'shee-ot', '시옫'),
         (r'chee-ut', '치읃'), (r'jee-ut', '지읃'), (r'kee-uk', '키윽'), (r'tee-ut', '티읃'), (r'pee-up', '피읍'), (r'hee-ut', '히읃'), (r'ee-ung', '이응'),
         (r'plus ah makes ga', 'plus 아 makes 가'), (r'plus oo makes nu', 'plus 우 makes 누'), (r'with ah\b', 'with 아'), (r'like ga, na and da', 'like 가, 나 and 다')]
def teach(t):
    for a, b in TEACH: t = re.sub(a, b, t, flags=re.I)
    for a, b in SAY.items(): t = t.replace(a, b)
    return t
SET = {'en': dict(stability=.5, similarity_boost=.85, style=.1, use_speaker_boost=True), 'ko': dict(stability=.5, similarity_boost=.85, style=0, use_speaker_boost=True)}
SAY = {'디귿': '디귿', '시옷': '시옫', '지읒': '지읃', '치읓': '치읃', '키읔': '키윽', '티읕': '티읃', '피읖': '피읍', '히읗': '히읃'}
def say(t):
    for a, b in SAY.items(): t = t.replace(a, b)
    t = t.replace('. ', '... ').replace(', ', '... ')
    return t if t.endswith('.') else t + '.'
L = json.load(open(sys.argv[1])); out = sys.argv[2]
for i, l in enumerate(L):
    f = os.path.join(out, l['id'] + '.mp3')
    if os.path.exists(f) or l['voice'] == 'ko': continue   # Korean model clips: tools/ko_batch.py
    if l['voice'] == 'ko': body = dict(text=say(l['text']), model_id='eleven_v3', language_code='ko', voice_settings=SET['ko'])
    else: body = dict(text=teach(l['text']), model_id='eleven_v3', voice_settings=SET['en'])
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[l['voice']]}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    try: d = json.load(urllib.request.urlopen(req))
    except urllib.error.HTTPError as e:
        print(l['id'], e.read()[:300]); raise
    open(f, 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(os.path.join(out, l['id'] + '.align.json'), 'w'))
    print(l['id'], round(d['alignment']['character_end_times_seconds'][-1], 2), flush=True)
