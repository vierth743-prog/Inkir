# "5 facts about Japan that sound fake but are real" — narration, one clip per beat (voice: ElevenLabs CwhRBWXzGAHq8TQ4Fs17)
L = [
 ('hook', "Japan sounds made up. Here are five facts that are completely real.", None),
 ('f1', "One: in 2023, Japan recounted its islands and found fourteen thousand, one hundred and twenty-five. That's more than double the old count.",
        "One: in 2023, Japan recounted its islands and found 14,125. That's more than double the old count."),
 ('f2', "Two: if your train runs late, the station can hand you a delay certificate, a note to show your boss or your teacher.", None),
 ('f3', "Three: one of the oldest companies on Earth, the temple builder Kongō Gumi, was founded in the year 578. It still builds temples today.", None),
 ('f4', "Four: Japan has around four million vending machines, roughly one for every thirty people.", None),
 ('f5', "Five: farmers grow square watermelons inside glass boxes. They're mostly for display, and one can cost over a hundred dollars.", None),
 ('end', "Which one surprised you most? Follow for another country next.", None),
]
if __name__ == '__main__':
    import json; json.dump([dict(id=i, text=t, sub=s or t) for i, t, s in L], open('lines.json', 'w'), indent=1, ensure_ascii=False)
