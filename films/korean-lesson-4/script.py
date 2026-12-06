# Lesson 4 script: Hangul Part 3, the five tense consonants (ㄲ ㄸ ㅃ ㅆ ㅉ) and the plain / aspirated / tense contrast.
# Each line: scene, voice ("en" = the teacher, Hessi, explaining in English; "ko" = Hessi modelling Korean), spoken text, subtitle, gap after (s),
# key (what the picture does), lead (silent seconds before the line, for "say it first" pauses).
# The teacher's lines carry Korean words in Hangul, so she says them the Korean way; the subtitle shows the romanisation.
S = []
def en(sc, sub, say=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))

D = [  # letter, Korean name, romanised name, syllable with ㅏ, romanisation, the plain letter it doubles, its name
    ('ㄲ', '쌍기역', 'ssanggiyeok', '까', 'kka', 'ㄱ', '기역'), ('ㄸ', '쌍디귿', 'ssangdigeut', '따', 'tta', 'ㄷ', '디귿'),
    ('ㅃ', '쌍비읍', 'ssangbieup', '빠', 'ppa', 'ㅂ', '비읍'), ('ㅆ', '쌍시옷', 'ssangsiot', '싸', 'ssa', 'ㅅ', '시옷'),
    ('ㅉ', '쌍지읒', 'ssangjieut', '짜', 'jja', 'ㅈ', '지읒')]
TIP = [  # (spoken, subtitle)
    ("Two 기역 letters, side by side. Like the 'k' in 'sky': no puff of air, and a tight throat.",
     "Two giyeok letters, side by side. Like the 'k' in 'sky': no puff of air, and a tight throat."),
    ("Two 디귿 letters. Like the 't' in 'stop': short, sharp, and no air.", "Two digeut letters. Like the 't' in 'stop': short, sharp, and no air."),
    ("Two 비읍 letters. Like the 'p' in 'spy'. Keep your lips tight, and let no air out.", "Two bieup letters. Like the 'p' in 'spy'. Keep your lips tight, and let no air out."),
    ("Two 시옷 letters. A strong, tense 's', like the 's' in 'see', said with a tight throat.", "Two siot letters. A strong, tense 's', like the 's' in 'see', said with a tight throat."),
    ("Two 지읒 letters. Like the 'zz' in 'pizza': tight and sharp.", "Two jieut letters. Like the 'zz' in 'pizza': tight and sharp.")]
LEAD = ['First', 'Next', 'Now', 'Next', 'And finally']

# ---- 1 WELCOME (hook first)
en(1, "Listen to these three sounds.", gap=.5, k='listen')
ko(1, "가, 카, 까", "가 ga – 카 ka – 까 kka", gap=.9, k='hook3')
en(1, "To English ears they sound almost the same. To Koreans, they are three different sounds.", gap=.7, k='hook')
en(1, "Welcome back to our Korean course! Last time, you learned the fourteen basic consonants.", gap=.6, k='cons14')
en(1, "Today, we'll finish the consonants with the five tense consonants.", gap=.6, k='five')
en(1, "By the end of this lesson, you'll hear the difference between 가, 카 and 까, and read words like 아빠 and 토끼.",
   "By the end of this lesson, you'll hear the difference between ga, ka and kka, and read words like appa and tokki.", gap=.7, k='goal')
en(1, "Pen and paper ready? Let's go!", gap=1.4, k='pen')

# ---- 2 SOFT, STRONG, TIGHT: three kinds of sound
en(2, "Korean has three kinds of these sounds.", gap=.6, k='three')
en(2, "Plain: soft and relaxed, like 가.", "Plain: soft and relaxed, like ga.", gap=.3, k=('kind', 0))
ko(2, "가", "가 – ga", gap=.9, k=('kind', 0))
en(2, "Aspirated: with a strong puff of air, like 카.", "Aspirated: with a strong puff of air, like ka.", gap=.3, k=('kind', 1))
ko(2, "카", "카 – ka", gap=.9, k=('kind', 1))
en(2, "And tense: no air at all. Tighten your throat, and the sound comes out short and sharp, like 까.",
   "And tense: no air at all. Tighten your throat, and the sound comes out short and sharp, like kka.", gap=.3, k=('kind', 2))
ko(2, "까", "까 – kka", gap=1.1, k=('kind', 2))
en(2, "Try the paper test: hold a strip of paper in front of your lips.", gap=.6, k='paper')
en(2, "On 가, it moves a little.", "On ga, it moves a little.", gap=.3, k=('test', 0))
ko(2, "가", "가 – ga", gap=.8, k=('test', 0))
en(2, "On 카, it flies.", "On ka, it flies.", gap=.3, k=('test', 1))
ko(2, "카", "카 – ka", gap=.8, k=('test', 1))
en(2, "On 까, it hardly moves at all.", "On kka, it hardly moves at all.", gap=.3, k=('test', 2))
ko(2, "까", "까 – kka", gap=1.2, k=('test', 2))
en(2, "Writing them is easy: write the plain consonant twice, a little narrower.", gap=.6, k='write')
en(2, "Only five consonants can double: 기역, 디귿, 비읍, 시옷 and 지읒.", "Only five consonants can double: giyeok, digeut, bieup, siot and jieut.", gap=.6, k='double5')
en(2, "The names are easy too. Just add 쌍, which means 'twin', in front of the name.", "The names are easy too. Just add ssang, which means 'twin', in front of the name.", gap=.6, k='ssang')
en(2, "We'll say each one with 아. Listen, then repeat.", "We'll say each one with a. Listen, then repeat.", gap=1.4, k='withA')

# ---- 3 THE FIVE TENSE CONSONANTS
def letter(sc, i):
    L, name, rn, syl, rom, base, bname = D[i]
    en(sc, f"{LEAD[i]}: {L}, {rn}.", f"{LEAD[i]}: {name}.", gap=.45, k=('name', i))
    en(sc, TIP[i][1], TIP[i][0], gap=.55, k=('tip', i))
    ko(sc, f"{name}. {syl}.", f"{L} {rn} – {syl} {rom}", gap=2.6, k=('model', i))
    ko(sc, syl, f"{syl} – {rom}", gap=2.2, k=('again', i))
en(3, "Here are the five tense consonants. After each sound, say it out loud.", gap=.9)
for i in range(5): letter(3, i)
en(3, "Great! All five together.", gap=.5, k='all5')
for i in range(5): ko(3, D[i][3], f"{D[i][3]} – {D[i][4]}", gap=.5 if i < 4 else 1.5, k=('all5', i))

# ---- 4 PLAIN, ASPIRATED, TENSE side by side; one sound changes the meaning
en(4, "Now let's hear the three kinds side by side: plain, aspirated, then tense. Repeat each set.", gap=.8, k='triples')
TRI = [("가, 카, 까", "가 ga – 카 ka – 까 kka"), ("다, 타, 따", "다 da – 타 ta – 따 tta"), ("바, 파, 빠", "바 ba – 파 pa – 빠 ppa"), ("자, 차, 짜", "자 ja – 차 cha – 짜 jja")]
for k, (say, sub) in enumerate(TRI): ko(4, say, sub, gap=3.6, k=('tri', k))
en(4, "시옷 has only two: plain 사, and tense 싸.", "Siot has only two: plain sa, and tense ssa.", gap=.4, k=('tri', 4))
ko(4, "사, 싸", "사 sa – 싸 ssa", gap=2.6, k=('tri', 4))
en(4, "Listen closely, because one sound can change the meaning of a word.", gap=.7, k='meaning')
MW = [("자다", "jada", "to sleep", "자다 means 'to sleep'."), ("차다", "chada", "cold", "차다 means 'cold'."), ("짜다", "jjada", "salty", "And 짜다 means 'salty'!"),
      ("사다", "sada", "to buy", "사다 means 'to buy'."), ("싸다", "ssada", "cheap", "And 싸다 means 'cheap'. So buy it when it's cheap!")]
for w, rom, mean, say in MW:
    ko(4, w, f"{w} ({rom}) – {mean}", gap=.4, k=('mw', w))
    en(4, say.replace(w, rom.capitalize() if say.startswith(w) else rom), say, gap=1.0 if w != '짜다' else 1.4, k=('mw', w))

# ---- 5 REAL WORDS
en(5, "Now let's read real words. Read each one first, then listen and check.", gap=2.8, k='words')
WORDS = [("아빠", "appa", "dad", [('ㅇ', 'ㅏ'), ('ㅃ', 'ㅏ')]), ("오빠", "oppa", "older brother, when a girl is speaking", [('ㅇ', 'ㅗ'), ('ㅃ', 'ㅏ')]),
         ("토끼", "tokki", "rabbit", [('ㅌ', 'ㅗ'), ('ㄲ', 'ㅣ')]), ("꼬리", "kkori", "tail", [('ㄲ', 'ㅗ'), ('ㄹ', 'ㅣ')]),
         ("가짜", "gajja", "fake", [('ㄱ', 'ㅏ'), ('ㅉ', 'ㅏ')]), ("아저씨", "ajeossi", "mister, for a grown man", [('ㅇ', 'ㅏ'), ('ㅈ', 'ㅓ'), ('ㅆ', 'ㅣ')]),
         ("꼬마", "kkoma", "little kid", [('ㄲ', 'ㅗ'), ('ㅁ', 'ㅏ')]), ("쓰다", "sseuda", "to write", [('ㅆ', 'ㅡ'), ('ㄷ', 'ㅏ')]), ("뼈", "ppyeo", "bone", [('ㅃ', 'ㅕ')])]
for w, rom, mean, bl in WORDS:
    ko(5, w, f"{w} ({rom}) – {mean}", gap=.4, k=('word', w), lead=2.6)
    en(5, mean[0].upper() + mean[1:] + ".", gap=2.8, k=('word', w))

# ---- 6 PRACTICE GRID: say it first, then listen
en(6, "Your turn. When a syllable lights up, say it first. Then listen and check.", gap=3.0, k='rules')
GRID = [('가', 'ga'), ('카', 'ka'), ('까', 'kka'), ('다', 'da'), ('타', 'ta'), ('따', 'tta'), ('바', 'ba'), ('파', 'pa'), ('빠', 'ppa'),
        ('자', 'ja'), ('차', 'cha'), ('짜', 'jja'), ('사', 'sa'), ('싸', 'ssa')]
for i, (s, r) in enumerate(GRID): ko(6, s, f"{s} – {r}", gap=2.6 if i < 13 else 1.2, k=('quiz', i), lead=2.3)
en(6, "Well done! Pause the video and go through them again if you need more time.", gap=1.4)

# ---- 7 MINI QUIZ: train your ears
en(7, "Let's test your ears!", gap=.8)
en(7, "Question one: listen, and choose what you hear.", gap=.4, k=('ask', 0)); ko(7, "따", "?", gap=4.5, k=('play', 0))
en(7, "It was 따, the tense one!", "It was tta, the tense one!", gap=.2, k=('ans', 0)); ko(7, "따", "따 – tta", gap=1.3, k=('ans', 0))
en(7, "Question two: listen again. Which one is it?", gap=.4, k=('ask', 1)); ko(7, "파", "?", gap=4.5, k=('play', 1))
en(7, "It was 파, with a puff of air!", "It was pa, with a puff of air!", gap=.2, k=('ans', 1)); ko(7, "파", "파 – pa", gap=1.3, k=('ans', 1))
en(7, "Question three: which word means 'salty'?", gap=5.0, k=('ask', 2))
en(7, "짜다! Tense and sharp, just like a salty taste.", "Jjada! Tense and sharp, just like a salty taste.", gap=.2, k=('ans', 2)); ko(7, "짜다", "짜다 – jjada", gap=1.3, k=('ans', 2))
en(7, "Last one. Which word means 'cheap'?", gap=5.0, k=('ask', 3))
en(7, "싸다, with a tense 쌍시옷!", "Ssada, with a tense ssangsiot!", gap=.2, k=('ans', 3)); ko(7, "싸다", "싸다 – ssada", gap=1.3, k=('ans', 3))

# ---- 8 ENDING
en(8, "Congratulations! You now know all nineteen Korean consonants: fourteen basic, and five tense.", gap=.6)
en(8, "Practise the sets every day, like 가, 카, 까, and use the paper test to check your air.", "Practise the sets every day, like ga, ka, kka, and use the paper test to check your air.", gap=.7)
en(8, "In our next lesson, we'll learn the compound vowels, like 애, 에 and 와.", "In our next lesson, we'll learn the compound vowels, like ae, e and wa.", gap=.6, k='next')
en(8, "Don't forget to subscribe, like this video, and join us for Lesson Five. See you next time!", gap=1.0, k='bye')

# the teacher always speaks the Hangul version, the subtitle always shows the romanised one
import re
HG = re.compile('[\u3131-\u318e\uac00-\ud7a3]')
for s in S:
    if s['voice'] == 'en' and HG.search(s['sub']) and not HG.search(s['text']): s['text'], s['sub'] = s['sub'], s['text']
for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'teacher words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
