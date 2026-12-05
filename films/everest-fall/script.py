# "What would happen if you fell off Everest?" — English narration, one clip per beat (voice: ElevenLabs CwhRBWXzGAHq8TQ4Fs17)
# (id, spoken text, subtitle). Numbers are spelled out for the voice and written as digits in the subtitles.
L = [
 ('hook', "What would happen if you fell off the top of Mount Everest?", None),
 ('drop', "Take the East Face. From the summit to the glacier below, it drops about three kilometres. That's ten Eiffel Towers, stacked on top of each other.",
          "Take the East Face. From the summit to the glacier below, it drops about 3 km. That's 10 Eiffel Towers, stacked on top of each other."),
 ('thin', "Up there, the air is so thin that it's only about a third as dense as at sea level. And less air means less drag.",
          "Up there, the air is so thin that it's only about 1/3 as dense as at sea level. And less air means less drag."),
 ('speed', "So you would keep speeding up. Past two hundred kilometres an hour, the top speed of a skydiver. And on, to more than three hundred.",
           "So you would keep speeding up. Past 200 km/h, the top speed of a skydiver. And on, to more than 300 km/h."),
 ('time', "It takes about fifteen seconds to reach that speed. The whole fall would last around forty-five seconds.",
          "It takes about 15 seconds to reach that speed. The whole fall would last around 45 seconds."),
 ('thick', "But on the way down, the air gets thicker, and about twenty degrees warmer. It pushes back harder, and slows you to about two hundred and seventy.",
           "But on the way down, the air gets thicker, and about 20 °C warmer. It pushes back harder, and slows you to about 270 km/h."),
 ('real', "In real life, though, Everest isn't a sheer cliff. Its faces are steep slopes of ice and rock, so a fall is a long slide. That's why climbers clip into fixed ropes, almost all the way up.",
          "In real life, though, Everest isn't a sheer cliff. Its faces are steep slopes of ice and rock, so a fall is a long slide. That's why climbers clip into fixed ropes, almost all the way up."),
 ('end', "Would you ever climb it? Tell me in the comments.", None),
]
if __name__ == '__main__':
    import json; json.dump([dict(id=i, text=t, sub=s or t) for i, t, s in L], open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(L), 'lines', sum(len(t.split()) for _, t, _ in L), 'words')
