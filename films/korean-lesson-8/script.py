# Lesson 8 script: greetings — 안녕하세요, 감사합니다, 죄송합니다, and the two goodbyes 안녕히 가세요 / 안녕히 계세요.
# Each line: scene, voice ("en" = the teacher, Hessi, explaining in English; "ko" = Hessi modelling Korean), spoken text, subtitle, gap after (s),
# key (what the picture does), lead (silent seconds before the line, for "say it first" pauses).
# The teacher's lines carry Korean in Hangul, so she says it the Korean way; the subtitle shows the romanisation.
S = []
def en(sc, sub, say=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))
REP = 2.6   # "your turn" time after a model phrase

# ---- 1 WELCOME (hook first: two goodbyes)
en(1, "You're leaving a café in Seoul. The owner smiles and says this.", gap=.35, k='cafe')
ko(1, "안녕히 가세요", "안녕히 가세요 – annyeonghi gaseyo (goodbye: go in peace)", gap=.6, k='cafeko')
en(1, "What do you say back? Not the same words! Korean has two goodbyes, and the right one depends on who is leaving.", gap=.7, k='two')
en(1, "Welcome back to our Korean course! You can read Hangul now. Today, you'll start speaking.", gap=.6, k='known')
en(1, "Four phrases you'll use every single day in Korea: hello, thank you, sorry, and goodbye. And you'll know exactly when to use each one.", gap=.7, k='goal')
en(1, "Let's start!", gap=1.4, k='go')

# ---- 2 HELLO: 안녕하세요
en(2, "The first word every learner needs: annyeonghaseyo. Hello.", "The first word every learner needs: 안녕하세요. Hello.", gap=.35, k='hello')
ko(2, "안녕하세요", "안녕하세요 – annyeonghaseyo (hello)", gap=.7, k='helloko')
en(2, "Annyeong means peace, or being well. So annyeonghaseyo really asks: are you at peace?", "안녕 means peace, or being well. So 안녕하세요 really asks: are you at peace?", gap=.6, k='peace')
en(2, "Let's build it in three parts. Annyeong.", "Let's build it in three parts. 안녕.", gap=.3, k=('part', 0))
ko(2, "안녕", "안녕 – annyeong (peace, being well)", gap=.5, k=('partko', 0))
en(2, "Ha.", "하.", gap=.3, k=('part', 1))
ko(2, "하", "하 – ha", gap=.5, k=('partko', 1))
en(2, "Seyo.", "세요.", gap=.3, k=('part', 2))
ko(2, "세요", "세요 – seyo", gap=.6, k=('partko', 2))
en(2, "Now all together. Say it with me.", gap=.3, k='together')
ko(2, "안녕하세요", "안녕하세요 – annyeonghaseyo", gap=REP, k='helloko2')
en(2, "Koreans often bow a little when they say it. A small nod of the head is perfect.", gap=.6, k='bow')
en(2, "It works morning, afternoon and evening. One hello for the whole day.", gap=.6, k='allday')
en(2, "With close friends, keep only the first part: annyeong. Hi!", "With close friends, keep only the first part: 안녕. Hi!", gap=.3, k=('lad', 0))
ko(2, "안녕", "안녕 – annyeong (hi, to friends)", gap=.6, k=('ladko', 0))
en(2, "And on the news, or in a very formal speech, you'll hear annyeonghasimnikka.", "And on the news, or in a very formal speech, you'll hear 안녕하십니까.", gap=.3, k=('lad', 2))
ko(2, "안녕하십니까", "안녕하십니까 – annyeonghasimnikka (very formal hello)", gap=.7, k=('ladko', 2))
en(2, "But annyeonghaseyo, in the middle, is right with almost everyone. Use it.", "But 안녕하세요, in the middle, is right with almost everyone. Use it.", gap=1.0, k=('lad', 1))

# ---- 3 THANK YOU: 감사합니다
en(3, "Next: thank you. Gamsahamnida.", "Next: thank you. 감사합니다.", gap=.35, k='thanks')
ko(3, "감사합니다", "감사합니다 – gamsahamnida (thank you)", gap=.7, k='thanksko')
en(3, "Look closely. It's written hap, with ㅂ at the bottom. But you hear ham.", "Look closely. It's written 합, with 비읍 at the bottom. But you hear 함.", gap=.4, k='hap')
en(3, "Before ㄴ, the ㅂ turns into ㅁ. It's easier to say. Gamsa-ham-nida.", "Before 니은, the 비읍 turns into 미음. It's easier to say. 감사-함-니다.", gap=.35, k='nasal')
ko(3, "감사합니다", "감사합니다 [감사함니다] – gamsahamnida", gap=REP, k='thanksko2')
en(3, "You'll hear this in every 'hamnida' and 'seumnida' ending. Here's another way to say thank you: gomapseumnida.", "You'll hear this in every '합니다' and '습니다' ending. Here's another way to say thank you: 고맙습니다.", gap=.35, k='goma')
ko(3, "고맙습니다", "고맙습니다 [고맙씀니다] – gomapseumnida (thank you)", gap=REP, k='gomako')
en(3, "Both are polite. Gamsahamnida is a little more formal. Gomapseumnida sounds a little warmer.", "Both are polite. 감사합니다 is a little more formal. 고맙습니다 sounds a little warmer.", gap=.6, k='both')
en(3, "When someone thanks you, smile and say anieyo. It means 'no, not at all'.", "When someone thanks you, smile and say 아니에요. It means 'no, not at all'.", gap=.3, k='anie')
ko(3, "아니에요", "아니에요 – anieyo (not at all)", gap=REP, k='anieko')

# ---- 4 SORRY: 죄송합니다
en(4, "Bumped into someone? Late for class? You need: joesonghamnida. I'm sorry.", "Bumped into someone? Late for class? You need: 죄송합니다. I'm sorry.", gap=.35, k='sorry')
ko(4, "죄송합니다", "죄송합니다 [죄송함니다] – joesonghamnida (I'm sorry)", gap=.6, k='sorryko')
en(4, "The first syllable has the compound vowel ㅚ. Round your lips, then open: joe. And again, ham-nida.", "The first syllable has the compound vowel 외. Round your lips, then open: 죄. And again, 함-니다.", gap=.35, k='joe')
ko(4, "죄송합니다", "죄송합니다 – joesonghamnida", gap=REP, k='sorryko2')
en(4, "Joesonghamnida is the very polite sorry: to a teacher, a boss, a stranger.", "죄송합니다 is the very polite sorry: to a teacher, a boss, a stranger.", gap=.4, k=('sor', 0))
en(4, "Mianhaeyo is a softer, everyday sorry.", "미안해요 is a softer, everyday sorry.", gap=.3, k=('sor', 1))
ko(4, "미안해요", "미안해요 – mianhaeyo (sorry)", gap=.6, k=('sorko', 1))
en(4, "And with friends: mianhae.", "And with friends: 미안해.", gap=.3, k=('sor', 2))
ko(4, "미안해", "미안해 – mianhae (sorry, to friends)", gap=.8, k=('sorko', 2))
en(4, "If someone says sorry to you, answer: gwaenchanayo. It's okay.", "If someone says sorry to you, answer: 괜찮아요. It's okay.", gap=.3, k='gwaen')
ko(4, "괜찮아요", "괜찮아요 [괜차나요] – gwaenchanayo (it's okay)", gap=.5, k='gwaenko')
en(4, "Remember the last lesson? The ㅎ goes silent, and the ㄴ slides over. Gwaen-cha-na-yo.", "Remember the last lesson? The 히읗 goes silent, and the 니은 slides over. 괜-차-나-요.", gap=.3, k='gwaenrule')
ko(4, "괜찮아요", "괜찮아요 – gwaenchanayo", gap=REP, k='gwaenko2')

# ---- 5 THE TWO GOODBYES
en(5, "Now, the two goodbyes. Both start with annyeonghi: in peace.", "Now, the two goodbyes. Both start with 안녕히: in peace.", gap=.4, k='bye')
en(5, "To the person who is leaving, you say annyeonghi gaseyo. Go in peace.", "To the person who is leaving, you say 안녕히 가세요. Go in peace.", gap=.3, k='go1')
ko(5, "안녕히 가세요", "안녕히 가세요 – annyeonghi gaseyo (go in peace)", gap=REP, k='go1ko')
en(5, "To the person who is staying, you say annyeonghi gyeseyo. Stay in peace.", "To the person who is staying, you say 안녕히 계세요. Stay in peace.", gap=.3, k='stay1')
ko(5, "안녕히 계세요", "안녕히 계세요 – annyeonghi gyeseyo (stay in peace)", gap=REP, k='stay1ko')
en(5, "Listen to the difference: gaseyo, go.", "Listen to the difference: 가세요, go.", gap=.3, k=('diff', 0))
ko(5, "가세요", "가세요 – gaseyo (go)", gap=.5, k=('diffko', 0))
en(5, "Gyeseyo, stay.", "계세요, stay.", gap=.3, k=('diff', 1))
ko(5, "계세요", "계세요 – gyeseyo (stay)", gap=.9, k=('diffko', 1))
en(5, "So, back to the café. You are leaving, and the owner stays. The owner says annyeonghi gaseyo to you.", "So, back to the café. You are leaving, and the owner stays. The owner says 안녕히 가세요 to you.", gap=.4, k='cafe2')
en(5, "And you say annyeonghi gyeseyo to the owner.", "And you say 안녕히 계세요 to the owner.", gap=.3, k='cafe3')
ko(5, "안녕히 계세요", "안녕히 계세요 – annyeonghi gyeseyo", gap=1.0, k='cafe3ko')
en(5, "And if you both walk away, in the street, you both say annyeonghi gaseyo.", "And if you both walk away, in the street, you both say 안녕히 가세요.", gap=.6, k='street')
en(5, "With friends, it's easy: annyeong, again! Hello and goodbye are the same word.", "With friends, it's easy: 안녕, again! Hello and goodbye are the same word.", gap=1.0, k='bye2')

# ---- 6 PRACTICE: a whole café visit (every phrase in one scene), then situations: say it first, then listen
DIA = [('you', '안녕하세요', 'annyeonghaseyo', 'You walk in.'), ('owner', '안녕하세요', 'annyeonghaseyo', 'The owner greets you.'),
       ('you', '감사합니다', 'gamsahamnida', 'You get your coffee.'), ('owner', '아니에요', 'anieyo', 'Not at all.'),
       ('you', '죄송합니다', 'joesonghamnida', 'Oops! You knock over a cup.'), ('owner', '괜찮아요', 'gwaenchanayo', "It's okay."),
       ('you', '안녕히 계세요', 'annyeonghi gyeseyo', 'You leave.'), ('owner', '안녕히 가세요', 'annyeonghi gaseyo', 'The owner stays.')]
en(6, "Let's put it all together. A whole visit to a café, in eight lines. Listen and follow.", gap=.8, k='dia')
for i, (who, w, rom, note) in enumerate(DIA):
    ko(6, w, f"{'YOU' if who == 'you' else 'OWNER'}: {w} – {rom}", gap=.9, k=('dia', i), lead=.6)
en(6, "Every phrase from today, in one short visit. Now you!", gap=1.0, k='diadone')
SIT = [("You meet your teacher in the morning.", "안녕하세요", "annyeonghaseyo"), ("A shop assistant gives you your change.", "감사합니다", "gamsahamnida"),
       ("You step on someone's foot on the subway.", "죄송합니다", "joesonghamnida"), ("A guest is leaving your home.", "안녕히 가세요", "annyeonghi gaseyo"),
       ("You leave your friend's parents' home.", "안녕히 계세요", "annyeonghi gyeseyo"), ("Someone says sorry to you.", "괜찮아요", "gwaenchanayo"),
       ("You see your best friend at school.", "안녕", "annyeong"), ("A friend thanks you for your help.", "아니에요", "anieyo")]
en(6, "Your turn. I'll give you a situation. Say the right phrase first, then listen and check.", gap=1.4, k='rules')
for i, (s, w, rom) in enumerate(SIT):
    en(6, s, gap=.2, k=('sit', i))
    ko(6, w, f"{w} – {rom}", gap=1.4 if i < len(SIT) - 1 else 1.0, k=('sitko', i), lead=3.2)
en(6, "Great! Pause the video and practise them again if you like.", gap=1.4, k='done')

# ---- 7 MINI QUIZ
en(7, "Let's test what you learned!", gap=.8)
en(7, "Question one: what does annyeong mean?", "Question one: what does 안녕 mean?", gap=5.0, k=('ask', 0))
en(7, "Peace, or being well! Annyeonghaseyo asks: are you at peace?", "Peace, or being well! 안녕하세요 asks: are you at peace?", gap=1.3, k=('ans', 0))
en(7, "Question two: how do Koreans say this word?", gap=5.0, k=('ask', 1))
en(7, "Gamsa-ham-nida! The ㅂ sounds like ㅁ.", "감사-함-니다! The 비읍 sounds like 미음.", gap=.2, k=('ans', 1)); ko(7, "감사합니다", "감사합니다 [감사함니다] – gamsahamnida", gap=1.3, k=('ans', 1))
en(7, "Question three: you're leaving a shop. What do you say to the shopkeeper?", gap=5.0, k=('ask', 2))
en(7, "Annyeonghi gyeseyo! The shopkeeper is staying.", "안녕히 계세요! The shopkeeper is staying.", gap=.2, k=('ans', 2)); ko(7, "안녕히 계세요", "안녕히 계세요 – annyeonghi gyeseyo", gap=1.3, k=('ans', 2))
en(7, "Last one. Listen. When do you say this?", gap=.4, k=('ask', 3)); ko(7, "괜찮아요", "?", gap=4.5, k=('play', 3))
en(7, "When someone says sorry to you. Gwaenchanayo: it's okay.", "When someone says sorry to you. 괜찮아요: it's okay.", gap=1.3, k=('ans', 3))

# ---- 8 ENDING
en(8, "Great job! You can now say hello, thank you, and sorry, and you know which goodbye to use.", gap=.6, k='sum')
en(8, "Next time you leave a Korean café, you'll know: annyeonghi gyeseyo.", "Next time you leave a Korean café, you'll know: 안녕히 계세요.", gap=.7, k='sum2')
en(8, "In our next lesson, you'll introduce yourself: jeoneun, your name, imnida. And where you're from.", "In our next lesson, you'll introduce yourself: 저는, your name, 입니다. And where you're from.", gap=.6, k='next')
en(8, "Don't forget to subscribe, like this video, and join us for Lesson Nine. Annyeonghi gyeseyo!", "Don't forget to subscribe, like this video, and join us for Lesson Nine. 안녕히 계세요!", gap=1.0, k='bye')

import re
HG = re.compile('[ㄱ-ㆎ가-힣]')
for s in S:
    if s['voice'] == 'en' and HG.search(s['sub']) and not HG.search(s['text']): s['text'], s['sub'] = s['sub'], s['text']
NAMES = {'ㅁ': '미음', 'ㄱ': '기역', 'ㄴ': '니은', 'ㅅ': '시옷', 'ㅇ': '이응', 'ㅎ': '히읗', 'ㅊ': '치읓', 'ㅂ': '비읍', 'ㅚ': '외'}
for s in S:
    if s['voice'] == 'en': s['text'] = re.sub('[ㄱ-ㅎㅚ]', lambda m: NAMES[m.group(0)], s['text'])
for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'teacher words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
