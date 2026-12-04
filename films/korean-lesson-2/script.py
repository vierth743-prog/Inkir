# Lesson 2 script: Hangul Part 1, the ten basic vowels.
# Each line: scene, voice ("en" = teacher Katie, "ko" = native model Hessi), spoken text, subtitle, gap after (s), key (what the picture does).
# Every voice-over line from the brief is kept, verbatim, in the subtitles. Where a line contains a Hangul letter, the teacher speaks
# its sound instead (an English voice cannot read a lone jamo), and the native speaker models the real Korean sound.
S = []
def en(sc, sub, say=None, gap=.55, k=None): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))

V = [  # letter, syllable with silent ㅇ, romanisation, spoken sound
    ('ㅏ', '아', 'A', 'ah'), ('ㅓ', '어', 'EO', 'uh'), ('ㅗ', '오', 'O', 'oh'), ('ㅜ', '우', 'U', 'oo'), ('ㅡ', '으', 'EU', 'eu'),
    ('ㅣ', '이', 'I', 'ee'), ('ㅑ', '야', 'YA', 'yah'), ('ㅕ', '여', 'YEO', 'yuh'), ('ㅛ', '요', 'YO', 'yoh'), ('ㅠ', '유', 'YU', 'yoo')]

# ---- 1 WELCOME
en(1, "Hello, everyone! Welcome back to our Korean language course.")
en(1, "In our first lesson, we introduced the Korean language.")
en(1, "Today, we are going to learn something very important: the Korean alphabet, called Hangul.", gap=.8, k='hangul')
en(1, "By the end of this video, you'll read and pronounce ten basic Korean vowels, and you'll even read your first Korean words.", gap=.7)
en(1, "Grab a pen and some paper. Writing each letter as you learn it helps you remember it much faster.", gap=.7)
en(1, "This lesson is for complete beginners, so we'll go slowly, one vowel at a time.", gap=.7)
en(1, "Let's get started!", gap=1.4)

# ---- 2 WHAT IS HANGUL?
en(2, "Hangul is the Korean writing system.", gap=.4)
ko(2, "한글", "한글 = Hangul", gap=.9, k='model')
en(2, "It has 14 basic consonants and 10 basic vowels.", "It has fourteen basic consonants and ten basic vowels.", gap=.9, k='counts')
en(2, "Here's something beautiful about Hangul: the basic vowels are built from just three simple shapes.", gap=.6, k='three')
en(2, "A dot, for the sky.", gap=.5, k='sky')
en(2, "A flat line, for the earth.", gap=.5, k='earth')
en(2, "And a standing line, for a person.", gap=.8, k='person')
en(2, "Today, the dot is written as a short stroke. Watch how these three shapes build every vowel in this lesson.", gap=.9, k='stroke')
en(2, "When you write Hangul, draw the strokes from top to bottom, and from left to right.", gap=.9, k='order')
en(2, "Today, we will focus on the basic vowels.", gap=.5)
en(2, "Listen carefully and repeat after me.", gap=1.4)

# ---- 3 FIRST FIVE VOWELS
en(3, "Let's learn five basic Korean vowels.", gap=.9)
TIPS3 = [
    ("A standing line with a short stroke on the right. It sounds similar to 'ah'. Open your mouth wide and relaxed.", None),
    ("Now the short stroke moves to the left. It sounds similar to 'uh', with an open mouth, a bit like the 'o' in 'son'.", None),
    ("A flat line with a short stroke pointing up. Say 'oh', with your lips rounded into a small circle.", None),
    ("Flip it over: the short stroke points down. Say 'oo', with your lips rounded and pushed forward, like in 'moon'.", None),
    ("Just one flat line. This is a Korean vowel without a perfect English equivalent. Keep your lips relaxed and spread, like a small smile, and make the sound at the back of your mouth.", None)]
NAME3 = [("First, ㅏ, A.", "First: ah."), ("Next, ㅓ, EO.", "Next: uh."), ("Now, ㅗ, O.", "Now: oh."), ("Next, ㅜ, U.", "Next: oo."),
         ("Finally, ㅡ, EU.", "Finally, the vowel we write E, U.")]
REP3 = [("Repeat after me: A.", "Repeat after me: ah."), ("Repeat: EO.", "Repeat: uh."), ("Repeat: O.", "Repeat: oh."), ("Repeat: U.", "Repeat: oo."),
        ("Repeat: EU.", "Repeat after her.")]
for i in range(5):
    L, syl, rom, snd = V[i]
    en(3, NAME3[i][0], NAME3[i][1], gap=.5, k=('name', i))
    en(3, TIPS3[i][0], gap=.6, k=('tip', i))
    ko(3, syl, f"{L} – {rom}", gap=.9, k=('model', i))
    en(3, REP3[i][0], REP3[i][1], gap=3.4, k=('repeat', i))
    ko(3, syl, f"{L} – {rom}", gap=3.2, k=('again', i))
en(3, "Excellent!", gap=.6)
en(3, "Let's hear all five together.", gap=.5, k='all5')
for i in range(5): ko(3, V[i][1], f"{V[i][0]} – {V[i][2]}", gap=.45 if i < 4 else .9, k=('all5', i))
en(3, "Notice the pattern: in ㅏ and ㅓ, the short stroke sits beside the standing line. In ㅗ and ㅜ, it sits on the flat line.",
   "Notice the pattern: in the first two, the short stroke sits beside the standing line. In the next two, it sits on the flat line.", gap=1.4, k='pattern')

# ---- 4 NEXT FIVE VOWELS
en(4, "Great job! Now let's learn five more vowels.", gap=.4)
en(4, "Listen and repeat each sound carefully.", gap=.9)
NAME4 = [("ㅣ, I.", "Ee."), ("ㅑ, YA.", "Yah."), ("ㅕ, YEO.", "Yuh."), ("ㅛ, YO.", "Yoh."), ("And ㅠ, YU.", "And yoo.")]
TIPS4 = [("The standing line by itself. It sounds similar to 'ee', like in 'see'. Spread your lips a little.", None),
         ("ㅏ was 'ah'. With two short strokes, it becomes 'ya'.", "Ah had one short stroke. With two short strokes, it becomes yah."),
         ("ㅓ, 'uh', becomes 'yeo'. Keep your mouth open.", "Uh becomes yuh. Keep your mouth open."),
         ("ㅗ, 'oh', becomes 'yo'. Keep your lips rounded.", "Oh becomes yoh. Keep your lips rounded."),
         ("ㅜ, 'oo', becomes 'yu', just like the English word 'you'.", "Oo becomes yoo, just like the English word, you.")]
for j in range(5):
    i = 5 + j; L, syl, rom, snd = V[i]
    if j == 1: en(4, "Now watch what happens when we add a second short stroke. The vowel gets a 'y' sound in front.", gap=.8, k='ystroke')
    en(4, NAME4[j][0], NAME4[j][1], gap=.5, k=('name', i))
    en(4, TIPS4[j][0], TIPS4[j][1], gap=.6, k=('tip', i))
    ko(4, syl, f"{L} – {rom}", gap=3.4, k=('model', i))
    ko(4, syl, f"{L} – {rom}", gap=3.0, k=('again', i))
en(4, "Let's hear these five together.", gap=.5, k='all5b')
for i in range(5, 10): ko(4, V[i][1], f"{V[i][0]} – {V[i][2]}", gap=.45 if i < 9 else .9, k=('all5b', i))
en(4, "Wonderful! One extra stroke, one extra 'y' sound. That's how logical Hangul is.", gap=1.4, k='pairs')

# ---- 5 HOW TO COMBINE VOWELS
en(5, "In Korean, vowels are often combined with consonants to form syllable blocks.", gap=.6, k='blocks')
en(5, "The letter ㅇ at the beginning of a syllable is silent.", "The letter ieung, at the beginning of a syllable, is silent.", gap=.6, k='ieung')
en(5, "A written syllable always starts with a consonant letter, so when it begins with a vowel sound, we write this silent circle first.", gap=.7)
en(5, "For example, ㅇ plus ㅏ becomes 아, pronounced A.", "For example, the circle plus ah becomes one block, pronounced: ah.", gap=.3, k='eg')
ko(5, "아", "아 – A", gap=.9, k='eg')
en(5, "With standing vowels, the circle goes on the left. With flat vowels, it goes on top.", gap=.8, k='place')
en(5, "Let's practice!", gap=.9)
for i in (0, 1, 2, 3, 5):
    L, syl, rom, snd = V[i]
    ko(5, syl, f"{syl} – {rom}", gap=3.0, k=('syl', i))
en(5, "You can already read real Korean words!", gap=.6, k='words')
for w, rom, mean in [("아이", "ai", "child"), ("오이", "oi", "cucumber"), ("우유", "uyu", "milk")]:
    ko(5, w, f"{w} ({rom}) – {mean}", gap=.5, k=('word', w))
    en(5, mean.capitalize() + ".", gap=1.4, k=('word', w))

# ---- 6 PRONUNCIATION PRACTICE
en(6, "Now it's your turn! Look at the screen and pronounce each vowel.", gap=.6)
en(6, "When a vowel lights up, say it out loud first. Then listen and check.", gap=3.4, k='rules')
for i in range(10):
    L, syl, rom, snd = V[i]
    ko(6, syl, f"{L} – {rom}", gap=3.4 if i < 9 else 1.2, k=('quiz', i), lead=3.0)
en(6, "Try to remember all ten vowels.", gap=.4)
en(6, "Pause the video if you need more time.", gap=.5)
en(6, "One more time, all ten, together.", gap=.5, k='all10')
for i in range(10): ko(6, V[i][1], f"{V[i][0]} – {V[i][2]}", gap=.4 if i < 9 else .9, k=('all10', i))
en(6, "Practice makes progress!", gap=1.4)

# ---- 7 MINI QUIZ
en(7, "Let's test what you have learned!", gap=.8)
QZ = [("Question one: Which vowel sounds like ee?", "That's right, ㅣ!", "That's right!", 5),
      ("Question two: Which vowel sounds like yo?", "Correct, ㅛ!", "Correct!", 8),
      ("Question three: Which vowel sounds like ah?", "Excellent, ㅏ!", "Excellent!", 0)]
for q, (ask, ans, say, i) in enumerate(QZ):
    en(7, ask, gap=5.0, k=('ask', q))
    en(7, ans, say, gap=.2, k=('ans', q))
    ko(7, V[i][1], f"{V[i][0]} – {V[i][2]}", gap=1.3, k=('ans', q))

# ---- 8 ENDING
en(8, "Congratulations! Today, you learned ten basic Korean vowels.", gap=.6)
en(8, "Practice them every day. Write each one five times, and say it out loud as you write.", gap=.7)
en(8, "In our next lesson, we will learn the basic Korean consonants.", gap=.6, k='next')
en(8, "Don't forget to subscribe, like this video, and join us for Lesson Three. See you next time!", gap=1.0, k='bye')

for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'English words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
