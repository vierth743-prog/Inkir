# Lesson 5 script: Hangul Part 4, the eleven compound vowels (ㅐ ㅔ ㅒ ㅖ ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ).
# Each line: scene, voice ("en" = the teacher, Hessi, explaining in English; "ko" = Hessi modelling Korean), spoken text, subtitle, gap after (s),
# key (what the picture does), lead (silent seconds before the line, for "say it first" pauses).
# The teacher's lines carry Korean in Hangul, so she says it the Korean way; the subtitle shows the romanisation.
S = []
def en(sc, sub, say=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))

# vowel, syllable (with the silent ㅇ), romanisation, its two parts, the parts as syllables, the tip (spoken, subtitle)
V = [
    ('ㅐ', '애', 'ae', 'ㅏㅣ', '아이', ("아 with an extra stroke. Open your mouth a little, like the 'e' in 'bed'.", "ㅏ (a) with an extra stroke. Open your mouth a little, like the 'e' in 'bed'.")),
    ('ㅔ', '에', 'e', 'ㅓㅣ', '어이', ("어 with an extra stroke. Also like the 'e' in 'bed'.", "ㅓ (eo) with an extra stroke. Also like the 'e' in 'bed'.")),
    ('ㅒ', '얘', 'yae', 'ㅑㅣ', '야이', ("Two short strokes, so add a 'y': like the 'ye' in 'yes'.", None)),
    ('ㅖ', '예', 'ye', 'ㅕㅣ', '여이', ("Also like the 'ye' in 'yes'. And 예 is a real word: it means 'yes'!", "Also like the 'ye' in 'yes'. And ye is a real word: it means 'yes'!")),
    ('ㅘ', '와', 'wa', 'ㅗㅏ', '오아', ("오 plus 아. Say them fast, and you get 'wa', as in 'wow'.", "ㅗ (o) plus ㅏ (a). Say them fast, and you get 'wa', as in 'wow'.")),
    ('ㅝ', '워', 'wo', 'ㅜㅓ', '우어', ("우 plus 어. Like the 'wo' in 'won'.", "ㅜ (u) plus ㅓ (eo). Like the 'wo' in 'won'.")),
    ('ㅙ', '왜', 'wae', 'ㅗㅐ', '오애', ("오 plus 애. Like the 'we' in 'wet'. 왜 also means 'why?'", "ㅗ (o) plus ㅐ (ae). Like the 'we' in 'wet'. Wae also means 'why?'")),
    ('ㅞ', '웨', 'we', 'ㅜㅔ', '우에', ("우 plus 에. It sounds just like 왜: 'we', as in 'wet'.", "ㅜ (u) plus ㅔ (e). It sounds just like wae: 'we', as in 'wet'.")),
    ('ㅚ', '외', 'oe', 'ㅗㅣ', '오이', ("오 plus 이. It looks like 'oi', but today most people say 'we' again, as in 'wet'.", "ㅗ (o) plus ㅣ (i). It looks like 'oi', but today most people say 'we' again, as in 'wet'.")),
    ('ㅟ', '위', 'wi', 'ㅜㅣ', '우이', ("우 plus 이. Like 'wee' in 'week'. 위 means 'up'.", "ㅜ (u) plus ㅣ (i). Like 'wee' in 'week'. Wi means 'up'.")),
    ('ㅢ', '의', 'ui', 'ㅡㅣ', '으이', ("으 plus 이, in one quick glide. Keep your lips flat and wide, and slide from 으 to 이.", "ㅡ (eu) plus ㅣ (i), in one quick glide. Keep your lips flat and wide, and slide from eu to i.")),
]
LEAD = ['First', 'Next', 'Now', 'And', 'First', 'Next', 'Now', 'Next', 'Then', 'And finally', 'Here it is']

def vowel(sc, i):
    ch, syl, rom, parts, psyl, (tip, tipsub) = V[i]
    en(sc, f"{LEAD[i]}: {ch}, {rom}.", f"{LEAD[i]}: {syl}.", gap=.45, k=('name', i))
    en(sc, tipsub or tip, tip if tipsub else None, gap=.55, k=('tip', i))
    if i >= 4: ko(sc, f"{psyl[0]}, {psyl[1]}, {syl}.", f"{psyl[0]} – {psyl[1]} – {syl} {rom}", gap=2.4, k=('model', i))
    else: ko(sc, syl, f"{ch} – {syl} {rom}", gap=2.0, k=('model', i))
    ko(sc, syl, f"{syl} – {rom}", gap=2.0, k=('again', i))

# ---- 1 WELCOME (hook first)
en(1, "Listen to these two vowels.", gap=.4, k='listen')
ko(1, "오, 아", "오 o – 아 a", gap=.8, k='hook2')
en(1, "Now say them fast, and they melt into one sound.", gap=.4, k='melt')
ko(1, "와", "와 – wa", gap=.9, k='hookwa')
en(1, "That's a compound vowel: two vowels in one letter.", gap=.7, k='hook')
en(1, "Welcome back to our Korean course! You already know all nineteen consonants and the ten basic vowels.", gap=.6, k='known')
en(1, "Today, we'll learn the last eleven vowels, and finish the whole Korean alphabet.", gap=.6, k='eleven')
en(1, "By the end of this lesson, you'll read words like sagwa, dwaeji and uisa.", "By the end of this lesson, you'll read words like 사과, 돼지 and 의사.", gap=.7, k='goal')
en(1, "Pen and paper ready? Let's go!", gap=1.4, k='pen')

# ---- 2 TWO VOWELS IN ONE
en(2, "Every compound vowel is built from vowels you already know.", gap=.6, k='build')
en(2, "Add one more upright stroke, and a becomes ae, and eo becomes e.", "Add one more upright stroke, and 아 becomes 애, and 어 becomes 에.", gap=.7, k='addi')
en(2, "Put o or u in front of another vowel, and you get a 'w' sound: o and a make wa.", "Put 오 or 우 in front of another vowel, and you get a 'w' sound: 오 and 아 make 와.", gap=.7, k='addw')
en(2, "And eu plus i makes ui.", "And 으 plus 이 makes 의.", gap=.8, k='addui')
en(2, "A trick for spelling: o goes with a, and u goes with eo. You will never see o and eo together.", "A trick for spelling: 오 goes with 아, and 우 goes with 어. You will never see 오 and 어 together.", gap=.8, k='harmony')
en(2, "We'll learn them in three groups. Listen, then repeat after me.", gap=1.4, k='groups')

# ---- 3 GROUP 1: the extra stroke
en(3, "Group one: the vowels with an extra upright stroke. After each sound, say it out loud.", gap=.9, k='g1')
for i in range(4): vowel(3, i)
en(3, "Good news: most Koreans today say ae and e the same way. And yae and ye sound the same too.", "Good news: most Koreans today say 애 and 에 the same way. And 얘 and 예 sound the same too.", gap=.6, k='same1')
en(3, "All four together.", gap=.5, k='all4')
for i in range(4): ko(3, V[i][1], f"{V[i][1]} – {V[i][2]}", gap=.5 if i < 3 else 1.4, k=('all4', i))

# ---- 4 GROUP 2: the w vowels
en(4, "Group two: the 'w' vowels. Each one starts with o or u.", "Group two: the 'w' vowels. Each one starts with 오 or 우.", gap=.9, k='g2')
for i in range(4, 10): vowel(4, i)
en(4, "So wae, we and oe all sound like 'we' today. Only the spelling is different.", "So 왜, 웨 and 외 all sound like 'we' today. Only the spelling is different.", gap=.6, k='same2')
en(4, "All six together.", gap=.5, k='all6')
for i in range(4, 10): ko(4, V[i][1], f"{V[i][1]} – {V[i][2]}", gap=.5 if i < 9 else 1.4, k=('all6', i))

# ---- 5 GROUP 3: ㅢ, and same sound, different spelling
en(5, "Group three has just one vowel, and it's a special one.", gap=.9, k='g3')
vowel(5, 10)
en(5, "After a consonant, people usually say just i. So hui is said hi.", "After a consonant, people usually say just 이. So 희 is said 히.", gap=.4, k='hui')
ko(5, "희", "희 – hui, said hi", gap=1.4, k='hui')
en(5, "Because some vowels sound alike, learn each word with its spelling.", gap=.6, k='alike')
en(5, "Gae, with ae, means 'dog'.", "개, with 애, means 'dog'.", gap=.3, k=('alike', 0))
ko(5, "개", "개 (gae) – dog", gap=.8, k=('alike', 0))
en(5, "Ge, with e, means 'crab'.", "게, with 에, means 'crab'.", gap=.3, k=('alike', 1))
ko(5, "게", "게 (ge) – crab", gap=.8, k=('alike', 1))
en(5, "Same sound, different spelling, different meaning!", gap=1.4, k=('alike', 2))

# ---- 6 REAL WORDS
en(6, "Now let's read real words. Read each one first, then listen and check.", gap=2.8, k='words')
WORDS = [("사과", "sagwa", "apple"), ("돼지", "dwaeji", "pig"), ("회사", "hoesa", "company"), ("뭐", "mwo", "what?"), ("귀", "gwi", "ear"),
         ("의사", "uisa", "doctor"), ("시계", "sigye", "clock"), ("얘기", "yaegi", "a talk, a story"), ("웨이터", "weiteo", "waiter")]
for w, rom, mean in WORDS:
    ko(6, w, f"{w} ({rom}) – {mean}", gap=.4, k=('word', w), lead=2.6)
    en(6, mean[0].upper() + mean[1:] + ('' if mean.endswith('?') else '.'), gap=2.8, k=('word', w))

# ---- 7 PRACTICE GRID: say it first, then listen
en(7, "Your turn. When a vowel lights up, say it first. Then listen and check.", gap=3.0, k='rules')
GRID = [(v[1], v[2]) for v in V]
for i, (s, r) in enumerate(GRID): ko(7, s, f"{s} – {r}", gap=2.6 if i < len(GRID) - 1 else 1.2, k=('quiz', i), lead=2.3)
en(7, "Well done! Pause the video and go through them again if you need more time.", gap=1.4)

# ---- 8 MINI QUIZ: train your eyes and ears
en(8, "Let's test your ears!", gap=.8)
en(8, "Question one: listen, and choose what you hear.", gap=.4, k=('ask', 0)); ko(8, "워", "?", gap=4.5, k=('play', 0))
en(8, "It was wo: u plus eo!", "It was 워: 우 plus 어!", gap=.2, k=('ans', 0)); ko(8, "워", "워 – wo", gap=1.3, k=('ans', 0))
en(8, "Question two: listen again. Which one is it?", gap=.4, k=('ask', 1)); ko(8, "의", "?", gap=4.5, k=('play', 1))
en(8, "It was ui, the quick glide from eu to i!", "It was 의, the quick glide from 으 to 이!", gap=.2, k=('ans', 1)); ko(8, "의", "의 – ui", gap=1.3, k=('ans', 1))
en(8, "Question three: which word means 'apple'?", gap=5.0, k=('ask', 2))
en(8, "Sagwa! With the 'w' vowel wa.", "사과! With the 'w' vowel 와.", gap=.2, k=('ans', 2)); ko(8, "사과", "사과 – sagwa", gap=1.3, k=('ans', 2))
en(8, "Last one. Which word means 'ear'?", gap=5.0, k=('ask', 3))
en(8, "Gwi, with wi!", "귀, with 위!", gap=.2, k=('ans', 3)); ko(8, "귀", "귀 – gwi", gap=1.3, k=('ans', 3))

# ---- 9 ENDING
en(9, "Congratulations! You now know every letter of Hangul: nineteen consonants and twenty-one vowels.", gap=.6)
en(9, "Remember the trick: o goes with a, u goes with eo, and say the two parts fast.", "Remember the trick: 오 goes with 아, 우 goes with 어, and say the two parts fast.", gap=.7)
en(9, "In our next lesson, we'll learn the final consonants, called batchim, so you can read words like 한국.", "In our next lesson, we'll learn the final consonants, called 받침, so you can read words like 한국.", gap=.6, k='next')
en(9, "Don't forget to subscribe, like this video, and join us for Lesson Six. See you next time!", gap=1.0, k='bye')

# the teacher always speaks the Hangul version, the subtitle always shows the romanised one
import re
HG = re.compile('[ㄱ-ㆎ가-힣]')
for s in S:
    if s['voice'] == 'en' and HG.search(s['sub']) and not HG.search(s['text']): s['text'], s['sub'] = s['sub'], s['text']
for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'teacher words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
