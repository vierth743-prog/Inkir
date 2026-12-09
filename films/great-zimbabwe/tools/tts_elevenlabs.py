import json, sys, base64, urllib.request, os
VOICE="CwhRBWXzGAHq8TQ4Fs17"
lines=json.load(open(sys.argv[1])); out=sys.argv[2]
for i,l in enumerate(lines):
    body={"text":l["text"],"model_id":"eleven_multilingual_v2",
          "voice_settings":{"stability":0.55,"similarity_boost":0.8,"style":0.15,"use_speaker_boost":True}}
    if i>0: body["previous_text"]=lines[i-1]["text"]
    if i<len(lines)-1: body["next_text"]=lines[i+1]["text"]
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(),headers={"Content-Type":"application/json","xi-api-key":"proxy-injected"})
    d=json.load(urllib.request.urlopen(req))
    open(f"{out}/{l['id']}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"],open(f"{out}/{l['id']}.align.json","w"))
    print(l["id"],"ok",d["alignment"]["character_end_times_seconds"][-1])
