# "Country facts that sound fake" — English narration, one clip per beat (voice: ElevenLabs CwhRBWXzGAHq8TQ4Fs17)
# (id, spoken text, subtitle). Numbers are spelled out for the voice and written as digits in the subtitles.
L = [
 ('hook', "France has more time zones than Russia.", None),
 ('zones', "Russia stretches across eleven of them. But France, counting all its islands and territories around the world, has twelve.",
           "Russia stretches across 11 of them. But France, counting all its islands and territories around the world, has 12."),
 ('lakes', "Canada has more lakes than the rest of the world combined. By most counts, it holds about sixty percent of all the lakes on Earth.",
           "Canada has more lakes than the rest of the world combined. By most counts, it holds about 60% of all the lakes on Earth."),
 ('moon', "Australia is wider than the Moon. The Moon is about three thousand, five hundred kilometres across. Australia is about four thousand.",
          "Australia is wider than the Moon. The Moon is about 3,500 km across. Australia is about 4,000."),
 ('vatican', "Vatican City is the smallest country in the world. You can walk all the way across it in about fifteen minutes.",
             "Vatican City is the smallest country in the world. You can walk all the way across it in about 15 minutes."),
 ('nepal', "Nepal has the only national flag that isn't a rectangle. It's two triangles, stacked one on top of the other.",
           "Nepal has the only national flag that isn't a rectangle. It's two triangles, stacked one on top of the other."),
 ('saudi', "And Saudi Arabia, one of the biggest countries on the planet, has no permanent rivers at all.",
           "And Saudi Arabia, one of the biggest countries on the planet, has no permanent rivers at all."),
 ('end', "Which fact surprised you the most? Tell me in the comments.", None),
]
if __name__ == '__main__':
    import json; json.dump([dict(id=i, text=t, sub=s or t) for i, t, s in L], open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(L), 'lines', sum(len(t.split()) for _, t, _ in L), 'words')
