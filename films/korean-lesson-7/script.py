# Lesson 7 script: reading practice — 30 real words, and the first sound rule, linking (연음).
# Each line: scene, voice ("en" = the teacher, Hessi, explaining in English; "ko" = Hessi modelling Korean), spoken text, subtitle, gap after (s),
# key (what the picture does), lead (silent seconds before the line, for "read it first" pauses).
# The teacher's lines carry Korean in Hangul, so she says it the Korean way; the subtitle shows the romanisation.
S = []
def en(sc, sub, say=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))

# ---- 1 WELCOME (hook first)
en(1, "Here's a word you already know how to read.", gap=.35, k='look')
en(1, "Eum, ak. Two syllables, music. But listen to how a Korean says it.", "음, 악. Two syllables, music. But listen to how a Korean says it.", gap=.4, k='spell')
ko(1, "음악", "음악 – eumak (music)", gap=.7, k='hko')
en(1, "Not eum-ak. Eu-mak. The m slid over into the next syllable.", "Not 음-악. 으-막. The ㅁ slid over into the next syllable.", gap=.7, k='slide')
en(1, "Welcome back to our Korean course! You can now read every letter of Hangul, including the final consonants.", gap=.6, k='known')
en(1, "Today you'll learn the most important sound rule in Korean, called linking, and then read thirty real words.", gap=.6, k='goal')
en(1, "By the end, you'll read words like hangugeo and iryoil the way Koreans say them.", "By the end, you'll read words like 한국어 and 일요일 the way Koreans say them.", gap=.7, k='goal2')
en(1, "Let's start!", gap=1.4, k='go')

# ---- 2 THE EMPTY SEAT: the linking rule
LINK = [('음악', '으막', 'eumak', 'music'), ('한국어', '한구거', 'hangugeo', 'the Korean language'), ('직업', '지겁', 'jigeop', 'job'), ('단어', '다너', 'daneo', 'word')]
en(2, "Remember: at the start of a syllable, ㅇ is silent. It just holds the seat.", "Remember: at the start of a syllable, 이응 is silent. It just holds the seat.", gap=.6, k='seat')
en(2, "So when a syllable ends in a consonant, and the next one starts with that silent ㅇ, the consonant moves into the empty seat.", "So when a syllable ends in a consonant, and the next one starts with that silent 이응, the consonant moves into the empty seat.", gap=.7, k='rule')
en(2, "That's linking. You still write it the same way. You just say it smoothly.", gap=.9, k='write')
for i, (w, said, rom, mean) in enumerate(LINK):
    en(2, ["Eumak: the m moves over. Eu-mak.", "Hangugeo, Korean: the k moves. Han-gu-geo.", "Jigeop, a job: ji-geop.", "Daneo, a word: da-neo."][i],
       ["음악: the ㅁ moves over. 으막.", "한국어, Korean: the ㄱ moves. 한구거.", "직업, a job: 지겁.", "단어, a word: 다너."][i], gap=.35, k=('link', i))
    ko(2, w, f"{w} [{said}] – {rom} ({mean})", gap=1.9, k=('linkko', i))

# ---- 3 THE HIDDEN SOUND COMES BACK
en(3, "Here's the best part. In the last lesson, ㅅ at the bottom sounded like 't'. Ot, clothes.", "Here's the best part. In the last lesson, 시옷 at the bottom sounded like 't'. 옷, clothes.", gap=.35, k='ot')
ko(3, "옷", "옷 – ot (clothes)", gap=.7, k='otko')
en(3, "But add a vowel after it, and the letter gets its real sound back. Os-i becomes o-si.", "But add a vowel after it, and the letter gets its real sound back. 옷이 becomes 오시.", gap=.35, k='osi')
ko(3, "옷이", "옷이 [오시] – osi (the clothes)", gap=1.2, k='osiko')
en(3, "The same with ㅊ. Kkot is a flower. Kkot-i becomes kko-chi.", "The same with 치읓. 꽃 is a flower. 꽃이 becomes 꼬치.", gap=.35, k='kkot')
ko(3, "꽃", "꽃 – kkot (flower)", gap=.6, k='kkotko')
ko(3, "꽃이", "꽃이 [꼬치] – kkochi (the flower)", gap=1.2, k='kkochiko')
en(3, "And a double letter moves as one. Isseoyo, 'there is', is said i-sseo-yo.", "And a double letter moves as one. 있어요, 'there is', is said 이써요.", gap=.35, k='iss')
ko(3, "있어요", "있어요 [이써요] – isseoyo (there is)", gap=1.2, k='issko')
en(3, "You'll hear linking in almost every Korean sentence. Meogeoyo, 'I eat'.", "You'll hear linking in almost every Korean sentence. 먹어요, 'I eat'.", gap=.35, k='meog')
ko(3, "먹어요", "먹어요 [머거요] – meogeoyo (I eat)", gap=1.4, k='meogko')

# ---- 4 TWO EXCEPTIONS
en(4, "Two letters don't follow the rule. Number one: ㅇ at the bottom stays where it is.", "Two letters don't follow the rule. Number one: 이응 at the bottom stays where it is.", gap=.4, k='ex1')
en(4, "Goyangi, a cat, is said go-yang-i. The 'ng' stays.", "고양이, a cat, is said 고-양-이. The 'ng' stays.", gap=.35, k='cat')
ko(4, "고양이", "고양이 – goyangi (cat)", gap=.7, k='catko')
ko(4, "영어", "영어 – yeongeo (English)", gap=1.2, k='engko')
en(4, "Number two: ㅎ at the bottom goes silent before a vowel. It doesn't move. It just disappears.", "Number two: 히읗 at the bottom goes silent before a vowel. It doesn't move. It just disappears.", gap=.4, k='ex2')
en(4, "Joayo, 'it's good', is said jo-a-yo.", "좋아요, 'it's good', is said 조아요.", gap=.35, k='joa')
ko(4, "좋아요", "좋아요 [조아요] – joayo (it's good)", gap=.7, k='joako')
en(4, "And mani, 'a lot': the ㅎ is silent, and the n moves over.", "And 많이, 'a lot': the 히읗 is silent, and the ㄴ moves over.", gap=.35, k='mani')
ko(4, "많이", "많이 [마니] – mani (a lot)", gap=1.4, k='maniko')

# ---- 5 THIRTY REAL WORDS (three sets of ten): read it first, then listen
SETS = [
    ("Set one: ten words with no final consonant. Easy start.", [("우유", "uyu", "milk"), ("커피", "keopi", "coffee"), ("바나나", "banana", "banana"), ("사과", "sagwa", "apple"),
        ("나무", "namu", "tree"), ("바다", "bada", "sea"), ("모자", "moja", "hat"), ("노래", "norae", "song"), ("머리", "meori", "head"), ("지도", "jido", "map")]),
    ("Set two: ten words with final consonants.", [("사람", "saram", "person"), ("이름", "ireum", "name"), ("엄마", "eomma", "mom"), ("가방", "gabang", "bag"),
        ("선물", "seonmul", "gift"), ("서울", "Seoul", "Seoul"), ("한글", "Hangeul", "the Korean alphabet"), ("수박", "subak", "watermelon"), ("편지", "pyeonji", "letter"), ("냉장고", "naengjanggo", "fridge")]),
    ("Set three: ten words with linking. Remember to slide the consonant over!", [("음악", "eumak", "music"), ("한국어", "hangugeo", "Korean"), ("직업", "jigeop", "job"), ("단어", "daneo", "word"),
        ("발음", "bareum", "pronunciation"), ("일요일", "iryoil", "Sunday"), ("금요일", "geumyoil", "Friday"), ("웃어요", "useoyo", "laugh"), ("먹어요", "meogeoyo", "eat"), ("있어요", "isseoyo", "there is")]),
]
SAID = {'음악': '으막', '한국어': '한구거', '직업': '지겁', '단어': '다너', '발음': '바름', '일요일': '이료일', '금요일': '그묘일', '웃어요': '우서요', '먹어요': '머거요', '있어요': '이써요'}
en(5, "Now, thirty real words. Read each one out loud first. Then listen and check.", gap=1.0, k='words')
for si, (intro, ws) in enumerate(SETS):
    en(5, intro, gap=1.0, k=('set', si))
    for j, (w, rom, mean) in enumerate(ws):
        sub = f"{w}{' [' + SAID[w] + ']' if w in SAID else ''} ({rom}) – {mean}"
        ko(5, w, sub, gap=.3, k=('w', si, j), lead=2.4)
        en(5, mean[0].upper() + mean[1:] + '.', gap=1.1 if j < 9 else 1.6, k=('wm', si, j))

# ---- 6 PRACTICE: say it first, then listen
GRID = [('집에', '지베', 'jibe', 'at home'), ('밖에', '바께', 'bakke', 'outside'), ('앞에', '아페', 'ape', 'in front'), ('책을', '채글', 'chaegeul', 'the book'),
        ('물이', '무리', 'muri', 'the water'), ('손이', '소니', 'soni', 'the hand'), ('밥을', '바블', 'babeul', 'the rice'), ('좋아해요', '조아해요', 'joahaeyo', 'I like it')]
en(6, "Your turn. Each word links into a little ending. Say it first, then listen and check.", gap=3.0, k='rules')
for i, (w, said, rom, mean) in enumerate(GRID):
    ko(6, w, f"{w} [{said}] – {rom} ({mean})", gap=2.4 if i < len(GRID) - 1 else 1.2, k=('quiz', i), lead=2.4)
en(6, "Well done! Pause and try them again if you need more time.", gap=1.4, k='done')

# ---- 7 MINI QUIZ
en(7, "Let's test what you learned!", gap=.8)
en(7, "Question one: how do Koreans say this word, 'music'?", gap=5.0, k=('ask', 0))
en(7, "Eu-mak! The m slides over.", "으막! The ㅁ slides over.", gap=.2, k=('ans', 0)); ko(7, "음악", "음악 [으막] – eumak", gap=1.3, k=('ans', 0))
en(7, "Question two: how do you say 'the clothes'?", gap=5.0, k=('ask', 1))
en(7, "O-si! The ㅅ gets its real sound back.", "오시! The 시옷 gets its real sound back.", gap=.2, k=('ans', 1)); ko(7, "옷이", "옷이 [오시] – osi", gap=1.3, k=('ans', 1))
en(7, "Question three: listen. Which word did you hear?", gap=.4, k=('ask', 2)); ko(7, "좋아요", "?", gap=4.5, k=('play', 2))
en(7, "Joayo! The ㅎ is silent.", "좋아요! The 히읗 is silent.", gap=.2, k=('ans', 2)); ko(7, "좋아요", "좋아요 [조아요] – joayo", gap=1.3, k=('ans', 2))
en(7, "Last one. Which word means 'cat'?", gap=5.0, k=('ask', 3))
en(7, "Goyangi! And the 'ng' stays.", "고양이! And the 'ng' stays.", gap=.2, k=('ans', 3)); ko(7, "고양이", "고양이 – goyangi", gap=1.3, k=('ans', 3))

# ---- 8 ENDING
en(8, "Great job! One rule today: a final consonant slides into the empty ㅇ seat.", "Great job! One rule today: a final consonant slides into the empty 이응 seat.", gap=.6, k='sum')
en(8, "Except ㅇ, which stays, and ㅎ, which goes silent. And you read thirty real words!", "Except 이응, which stays, and 히읗, which goes silent. And you read thirty real words!", gap=.7, k='sum2')
en(8, "In our next lesson, you'll start speaking: annyeonghaseyo, gamsahamnida, and how to say goodbye.", "In our next lesson, you'll start speaking: 안녕하세요, 감사합니다, and how to say goodbye.", gap=.6, k='next')
en(8, "Don't forget to subscribe, like this video, and join us for Lesson Eight. See you next time!", gap=1.0, k='bye')

import re
HG = re.compile('[ㄱ-ㆎ가-힣]')
for s in S:
    if s['voice'] == 'en' and HG.search(s['sub']) and not HG.search(s['text']): s['text'], s['sub'] = s['sub'], s['text']
NAMES = {'ㅁ': '미음', 'ㄱ': '기역', 'ㄴ': '니은', 'ㅅ': '시옷', 'ㅇ': '이응', 'ㅎ': '히읗', 'ㅊ': '치읓'}
for s in S:
    if s['voice'] == 'en': s['text'] = re.sub('[ㄱ-ㅎ]', lambda m: NAMES[m.group(0)], s['text'])
for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'teacher words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
