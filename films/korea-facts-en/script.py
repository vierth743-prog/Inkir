# "Korea facts" — English narration (voice: ElevenLabs CwhRBWXzGAHq8TQ4Fs17). (id, spoken text, subtitle)
L = [
 ('hook', "The Korean alphabet was invented on purpose, by a king.", None),
 ('hangul', "In fourteen forty-three, King Sejong created Hangul, so that ordinary people could learn to read. His scholars wrote that a wise person could learn it in a single morning.",
            "In 1443, King Sejong created Hangul, so that ordinary people could learn to read. His scholars wrote that a wise person could learn it in a single morning."),
 ('holiday', "Korea even has a national holiday for its alphabet: Hangul Day, on the ninth of October.", "Korea even has a national holiday for its alphabet: Hangul Day, on October 9."),
 ('age', "In Korea, a baby used to be one year old at birth, and everyone got a year older on New Year's Day. Only in twenty twenty-three did the country officially switch.",
         "In Korea, a baby used to be 1 year old at birth, and everyone got a year older on New Year's Day. Only in 2023 did the country officially switch."),
 ('four', "The number four sounds like the word for death. So many elevators skip it, and show the letter F instead.", "The number 4 sounds like the word for death. So many elevators skip it, and show the letter F instead."),
 ('dmz', "And the border zone between North and South, four kilometres wide, has become an accidental nature reserve, home to rare cranes.",
         "And the border zone between North and South, 4 km wide, has become an accidental nature reserve, home to rare cranes."),
 ('end', "Which fact surprised you the most? Tell me in the comments.", None),
]
if __name__ == '__main__':
    import json; json.dump([dict(id=i, text=t, sub=s or t) for i, t, s in L], open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(L), 'lines', sum(len(t.split()) for _, t, _ in L), 'words')
