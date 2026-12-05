# Lesson 3 script: Hangul Part 2, the fourteen basic consonants.
# Each line: scene, voice ("en" = teacher Katie, "ko" = native model Hessi), spoken text, subtitle, gap after (s), key (what the picture does).
# The teacher never reads a lone jamo: subtitles show the letter, the teacher says its name or sound, the native speaker models it.
S = []
def en(sc, sub, say=None, gap=.55, k=None): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))

C = [  # letter, Korean name, romanised name, teacher's pronunciation of the name, syllable with ㅏ, romanisation
    ('ㄱ', '기역', 'giyeok', 'gee-yuk', '가', 'ga'), ('ㄴ', '니은', 'nieun', 'nee-un', '나', 'na'), ('ㄷ', '디귿', 'digeut', 'dee-gut', '다', 'da'),
    ('ㄹ', '리을', 'rieul', 'ree-ul', '라', 'ra'), ('ㅁ', '미음', 'mieum', 'mee-um', '마', 'ma'), ('ㅂ', '비읍', 'bieup', 'bee-up', '바', 'ba'),
    ('ㅅ', '시옷', 'siot', 'shee-ot', '사', 'sa'), ('ㅇ', '이응', 'ieung', 'ee-ung', '아', 'a'), ('ㅈ', '지읒', 'jieut', 'jee-ut', '자', 'ja'),
    ('ㅊ', '치읓', 'chieut', 'chee-ut', '차', 'cha'), ('ㅋ', '키읔', 'kieuk', 'kee-uk', '카', 'ka'), ('ㅌ', '티읕', 'tieut', 'tee-ut', '타', 'ta'),
    ('ㅍ', '피읖', 'pieup', 'pee-up', '파', 'pa'), ('ㅎ', '히읗', 'hieut', 'hee-ut', '하', 'ha')]
TIP = [
    "Its shape is the back of your tongue, lifted to the roof of your mouth. A soft sound, between 'g' and 'k'.",
    "The tip of your tongue, touching behind your top teeth. It sounds like the 'n' in 'no'.",
    "Nieun with a line on top. A soft sound, between 'd' and 't'.",
    "Three strokes, like a little zigzag. A light flick of the tongue, between 'r' and 'l'.",
    "A square: the shape of your mouth. It sounds like the 'm' in 'mom'.",
    "A square with two little ears. A soft sound, between 'b' and 'p'.",
    "The shape of a tooth. It sounds like the 's' in 'sun'.",
    "The round opening of your throat. You know it: silent at the start of a syllable. At the end, it sounds like the 'ng' in 'sing'.",
    "Siot with a line on top. Like the 'j' in 'jam', but softer.",
    "One more short stroke on top, and a puff of air: 'ch', like in 'church'.",
    "Giyeok with one extra stroke. The same place in your mouth, with a strong puff of air: 'k'.",
    "Digeut with one extra stroke, and a puff of air: a strong 't'.",
    "A stronger cousin of bieup, with a puff of air: 'p', like in 'pop'.",
    "A circle wearing a little hat. It sounds like the 'h' in 'hello'."]
LEAD = ['First', 'Next', 'Now', 'Next', 'Now', 'Next', 'And', 'First', 'Next', 'Now', 'Next', 'Now', 'Next', 'And finally']

# ---- 1 WELCOME
en(1, "Hello, everyone! Welcome back to our Korean course.")
en(1, "Last time, you learned the ten basic Korean vowels.", gap=.6, k='vowels')
en(1, "Today, we'll learn the other half of Hangul: the fourteen basic consonants.", gap=.8, k='hangul')
en(1, "By the end of this lesson, you'll read syllables like ga, na and da, and your first real words with consonants.", gap=.7, k='goal')
en(1, "Keep your pen and paper ready, and write each letter as you hear it.", gap=.7, k='pen')
en(1, "Let's get started!", gap=1.4)

# ---- 2 HOW CONSONANTS WORK
en(2, "Here's the clever part: the basic consonants are pictures of your mouth.", gap=.7, k='pictures')
en(2, "Giyeok is the back of your tongue, lifted toward the roof of your mouth.", gap=.5, k=('base', 0))
en(2, "Nieun is the tip of your tongue, touching behind your top teeth.", gap=.5, k=('base', 1))
en(2, "Mieum is the shape of your mouth.", gap=.5, k=('base', 2))
en(2, "Siot is a tooth.", gap=.5, k=('base', 3))
en(2, "And ieung is the round opening of your throat.", gap=.8, k=('base', 4))
en(2, "Add a stroke, and the sound gets stronger.", gap=.6, k='add')
en(2, "So once you know these five shapes, the other nine are easy to remember.", gap=.8, k='families')
en(2, "Draw the strokes from top to bottom, and from left to right, just like the vowels.", gap=.8, k='order')
en(2, "A consonant needs a vowel to be heard, so we'll say each one with ah. Listen, then repeat.", gap=1.4, k='withA')

# ---- 3 FIRST SEVEN CONSONANTS / 4 LAST SEVEN CONSONANTS
def letter(sc, i):
    L, name, rn, say, syl, rom = C[i]
    en(sc, f"{LEAD[i]}, {L}, {rn}.", f"{LEAD[i]}: {say}.", gap=.45, k=('name', i))
    en(sc, TIP[i], gap=.55, k=('tip', i))
    ko(sc, f"{name}. {syl}.", f"{L} {rn} – {syl} {rom}", gap=2.8, k=('model', i))
    ko(sc, syl, f"{syl} – {rom}", gap=2.3, k=('again', i))

en(3, "Let's learn the first seven consonants. After each sound, say it out loud.", gap=.9)
for i in range(7): letter(3, i)
en(3, "Great! All seven together.", gap=.5, k='all7')
for i in range(7): ko(3, C[i][4], f"{C[i][4]} – {C[i][5]}", gap=.4 if i < 6 else 1.4, k=('all7', i))

en(4, "Now the last seven. Listen for the puff of air in some of them.", gap=.9)
for i in range(7, 14):
    if i == 9: en(4, "Now watch: add a stroke, add a puff of air.", gap=.7, k='puff')
    letter(4, i)
en(4, "Now the pairs: soft, then strong with air.", gap=.6, k='pairs')
for a, b in [(0, 10), (2, 11), (5, 12), (8, 9)]:
    ko(4, f"{C[a][4]}, {C[b][4]}", f"{C[a][4]} {C[a][5]} – {C[b][4]} {C[b][5]}", gap=1.2, k=('pair', a))
en(4, "Hold your hand in front of your mouth. On the strong ones, you'll feel the air.", gap=1.4, k='hand')

# ---- 5 BUILDING SYLLABLES
en(5, "Now let's build syllables. The consonant comes first, then the vowel.", gap=.6, k='build')
en(5, "ㄱ + ㅏ = 가: giyeok plus ah makes ga.", "Giyeok plus ah makes ga.", gap=.3, k='eg')
ko(5, "가", "가 – ga", gap=.9, k='eg')
en(5, "With a flat vowel, the consonant sits on top. ㄴ + ㅜ = 누: nu.", "With a flat vowel, the consonant sits on top. Nieun plus oo makes nu.", gap=.3, k='flat')
ko(5, "누", "누 – nu", gap=.9, k='flat')
en(5, "Read these first, then listen.", gap=.9, k='read')
SYL = [('도', 'do', 'ㄷ', 'ㅗ'), ('머', 'meo', 'ㅁ', 'ㅓ'), ('수', 'su', 'ㅅ', 'ㅜ'), ('히', 'hi', 'ㅎ', 'ㅣ'), ('코', 'ko', 'ㅋ', 'ㅗ')]
for s, r, c, v in SYL: ko(5, s, f"{s} – {r}", gap=2.8, k=('syl', s))
en(5, "And now, real Korean words!", gap=.6, k='words')
for w, rom, mean in [("나무", "namu", "tree"), ("바다", "bada", "sea"), ("모자", "moja", "hat")]:
    ko(5, w, f"{w} ({rom}) – {mean}", gap=.5, k=('word', w))
    en(5, mean.capitalize() + ".", gap=1.3, k=('word', w))

# ---- 6 PRONUNCIATION PRACTICE
en(6, "Now it's your turn. When a syllable lights up, say it first. Then listen and check.", gap=3.0, k='rules')
for i in range(14): ko(6, C[i][4], f"{C[i][4]} – {C[i][5]}", gap=2.6 if i < 13 else 1.2, k=('quiz', i), lead=2.4)
en(6, "Well done! Pause the video and go through them again if you need more time.", gap=1.4)

# ---- 7 MINI QUIZ
en(7, "Let's test what you have learned!", gap=.8)
QZ = [("Question one: Which consonant sounds like m?", "That's right, mieum!", 4),
      ("Question two: Which one is a strong k, with a puff of air?", "Correct, kieuk!", 10),
      ("Question three: Which consonant is silent at the start of a syllable?", "Excellent, ieung!", 7)]
for q, (ask, ans, i) in enumerate(QZ):
    en(7, ask, gap=5.0, k=('ask', q))
    en(7, ans.replace(ans.split(', ')[1][:-1], C[i][0] + ' ' + C[i][2]), ans, gap=.2, k=('ans', q))
    ko(7, C[i][4], f"{C[i][4]} – {C[i][5]}", gap=1.3, k=('ans', q))

# ---- 8 ENDING
en(8, "Congratulations! You now know all fourteen basic consonants and all ten basic vowels.", gap=.6)
en(8, "Practice every day: write each consonant five times, and say it out loud with ah.", gap=.7)
en(8, "In our next lesson, we'll learn the five tense consonants: double letters with a tight, sharp sound.", gap=.6, k='next')
en(8, "Don't forget to subscribe, like this video, and join us for Lesson Four. See you next time!", gap=1.0, k='bye')

import re
PH = {c[2]: c[3] for c in C}
for s in S:
    if s['voice'] == 'en': s['text'] = re.sub(r"\b(" + '|'.join(PH) + r")\b", lambda m: PH[m.group(1).lower()], s['text'], flags=re.I); s['text'] = s['text'][0].upper() + s['text'][1:]
for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'English words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
