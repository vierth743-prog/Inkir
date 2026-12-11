# Lesson 9 script: introducing yourself — 만나서 반갑습니다, 저는 … 입니다, 제 이름은 …, 나라 + 사람, jobs, 잘 부탁드립니다.
# Each line: scene, voice ("en" = the teacher, Hessi, explaining in English; "ko" = Hessi modelling Korean), spoken text, subtitle, gap after (s),
# key (what the picture does), lead (silent seconds before the line, for "say it first" pauses).
# The teacher's lines carry Korean in Hangul, so she says it the Korean way; the subtitle shows the romanisation.
S = []
def en(sc, sub, say=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))
REP = 2.6   # "your turn" time after a model phrase
YOU = 4.2   # time to say your own sentence

# ---- 1 WELCOME (hook first: someone introduces himself)
en(1, "You're at a party in Seoul. A young man walks up to you, bows a little, and says this.", gap=.35, k='party')
ko(1, "안녕하세요. 저는 민준입니다.", "안녕하세요. 저는 민준입니다. – annyeonghaseyo. jeoneun minjun-imnida.", gap=.6, k='partyko')
en(1, "Hello, I'm Minjun. Now he's waiting for you. What do you say?", gap=.8, k='wait')
en(1, "Welcome back to our Korean course! Last time you learned hello, thank you and goodbye. Today, you'll introduce yourself.", gap=.6, k='known')
en(1, "Your name, your country, and what you do. And the words Koreans always say when they meet someone new.", gap=.7, k='goal')
en(1, "Let's start!", gap=1.4, k='go')

# ---- 2 NICE TO MEET YOU: 만나서 반갑습니다
en(2, "When you meet someone for the first time, say: mannaseo bangapseumnida. Nice to meet you.", "When you meet someone for the first time, say: 만나서 반갑습니다. Nice to meet you.", gap=.35, k='nice')
ko(2, "만나서 반갑습니다", "만나서 반갑습니다 – mannaseo bangapseumnida (nice to meet you)", gap=.7, k='niceko')
en(2, "Mannaseo means: because we met. Bangapseumnida means: I'm glad. Because we met, I'm glad!", "만나서 means: because we met. 반갑습니다 means: I'm glad. Because we met, I'm glad!", gap=.6, k='parts')
en(2, "Listen to the end. It's written bangap-seup-nida, but you hear bangap-sseum-nida.", "Listen to the end. It's written 반갑-습-니다, but you hear 반갑-씀-니다.", gap=.3, k='said')
en(2, "The ㅂ makes the next ㅅ sound hard, and the second ㅂ turns into ㅁ before ㄴ, just like in gamsahamnida.", "The ㅂ makes the next ㅅ sound hard, and the second ㅂ turns into ㅁ before ㄴ, just like in 감사합니다.", gap=.3, k='rule')
ko(2, "반갑습니다", "반갑습니다 [반갑씀니다] – bangapseumnida", gap=REP, k='saidko')
en(2, "All together now. Say it with me.", gap=.3, k='together')
ko(2, "만나서 반갑습니다", "만나서 반갑습니다 – mannaseo bangapseumnida", gap=REP, k='niceko2')
en(2, "With friends your own age, it's softer: bangawoyo.", "With friends your own age, it's softer: 반가워요.", gap=.3, k=('lad', 0))
ko(2, "반가워요", "반가워요 – bangawoyo (nice to meet you, softer)", gap=.6, k=('ladko', 0))
en(2, "And at a very polite first meeting, Koreans say cheoeum boepgetseumnida. Literally: I see you for the first time.", "And at a very polite first meeting, Koreans say 처음 뵙겠습니다. Literally: I see you for the first time.", gap=.3, k=('lad', 2))
ko(2, "처음 뵙겠습니다", "처음 뵙겠습니다 – cheoeum boepgetseumnida (how do you do)", gap=.7, k=('ladko', 2))
en(2, "Both come with a small bow, like annyeonghaseyo.", "Both come with a small bow, like 안녕하세요.", gap=1.0, k='bow')

# ---- 3 I AM …: 저는 … 입니다
en(3, "Now the most useful sentence in this lesson: jeoneun, your name, imnida. I am...", "Now the most useful sentence in this lesson: 저는, your name, 입니다. I am...", gap=.6, k='pat')
en(3, "Jeo means I. It's the polite, humble word for I.", "저 means I. It's the polite, humble word for I.", gap=.3, k='jeo')
ko(3, "저", "저 – jeo (I, polite)", gap=.6, k='jeoko')
en(3, "Neun marks the topic. Jeoneun: as for me.", "는 marks the topic. 저는: as for me.", gap=.3, k='neun')
ko(3, "저는", "저는 – jeoneun (as for me)", gap=.6, k='neunko')
en(3, "Imnida means am, or is. Look closely: it's written ip, but you say im. The ㅂ before ㄴ becomes ㅁ, again!", "입니다 means am, or is. Look closely: it's written 입, but you say 임. The ㅂ before ㄴ becomes ㅁ, again!", gap=.3, k='imnida')
ko(3, "입니다", "입니다 [임니다] – imnida (am, is)", gap=REP, k='imko')
en(3, "So Minjun says: jeoneun Minjun-imnida.", "So Minjun says: 저는 민준입니다.", gap=.3, k='ex')
ko(3, "저는 민준입니다", "저는 민준입니다 – jeoneun minjun-imnida (I'm Minjun)", gap=.6, k='exko')
en(3, "And Sarah says: jeoneun Sara-imnida.", "And Sarah says: 저는 사라입니다.", gap=.3, k='ex2')
ko(3, "저는 사라입니다", "저는 사라입니다 – jeoneun sara-imnida (I'm Sarah)", gap=.6, k='ex2ko')
en(3, "In Hangul, imnida is joined to the name. No space.", "In Hangul, 입니다 is joined to the name. No space.", gap=.5, k='glue')
en(3, "Now you. Say jeoneun, your own name, imnida.", "Now you. Say 저는, your own name, 입니다.", gap=YOU, k='you')
en(3, "You can also say: je ireumeun, your name, imnida. My name is...", "You can also say: 제 이름은, your name, 입니다. My name is...", gap=.3, k='name')
ko(3, "제 이름은 사라입니다", "제 이름은 사라입니다 – je ireumeun sara-imnida (my name is Sarah)", gap=.6, k='nameko')
en(3, "Hear the linking from Lesson Seven? Ireumeun is said i-reu-meun. The ㅁ slides into the empty seat.", "Hear the linking from Lesson Seven? 이름은 is said 이-르-믄. The ㅁ slides into the empty seat.", gap=.3, k='link')
ko(3, "이름은", "이름은 [이르믄] – ireumeun", gap=REP, k='linkko')
en(3, "And to ask someone's name: ireumi mwoyeyo? What's your name?", "And to ask someone's name: 이름이 뭐예요? What's your name?", gap=.3, k='ask')
ko(3, "이름이 뭐예요?", "이름이 뭐예요? – ireumi mwoyeyo? (what's your name?)", gap=REP, k='askko')

# ---- 4 WHERE ARE YOU FROM: 나라 + 사람
en(4, "Next, your country. In Korean this is easy: the country, plus saram. Person.", "Next, your country. In Korean this is easy: the country, plus 사람. Person.", gap=.3, k='country')
ko(4, "사람", "사람 – saram (person)", gap=.6, k='saramko')
en(4, "Miguk is America. Miguk saram: an American.", "미국 is America. 미국 사람: an American.", gap=.3, k='eq')
ko(4, "미국 사람", "미국 사람 – miguk saram (American)", gap=.7, k='eqko')
en(4, "Listen and repeat after each one.", gap=.5, k='list')
C = [('영국 사람', 'yeongguk saram', 'British'), ('캐나다 사람', 'kaenada saram', 'Canadian'), ('호주 사람', 'hoju saram', 'Australian'),
     ('인도 사람', 'indo saram', 'Indian'), ('한국 사람', 'hanguk saram', 'Korean')]
for i, (w, rom, m) in enumerate(C):
    ko(4, w, f"{w} – {rom} ({m})", gap=REP, k=('c', i))
en(4, "Now in the sentence: jeoneun miguk saram-imnida. I'm American.", "Now in the sentence: 저는 미국 사람입니다. I'm American.", gap=.3, k='sent')
ko(4, "저는 미국 사람입니다", "저는 미국 사람입니다 – jeoneun miguk saram-imnida (I'm American)", gap=REP, k='sentko')
en(4, "Koreans will often ask you: eoneu nara saramieyo? Which country are you from?", "Koreans will often ask you: 어느 나라 사람이에요? Which country are you from?", gap=.3, k='from')
ko(4, "어느 나라 사람이에요?", "어느 나라 사람이에요? – eoneu nara saramieyo? (which country are you from?)", gap=.6, k='fromko')
en(4, "Answer with your own country. Your turn!", gap=YOU, k='yours')

# ---- 5 WHAT DO YOU DO: jobs
en(5, "Last: what you do. Same sentence, new word. Here are four jobs.", gap=.5, k='job')
J = [('학생', 'haksaeng', 'student'), ('회사원', 'hoesawon', 'office worker'), ('의사', 'uisa', 'doctor'), ('교사', 'gyosa', 'teacher')]
for i, (w, rom, m) in enumerate(J):
    en(5, f"{'An' if m[0] in 'aeiou' else 'A'} {m}: {rom}.", f"{'An' if m[0] in 'aeiou' else 'A'} {m}: {w}.", gap=.3, k=('j', i))
    ko(5, w, f"{w} – {rom} ({m})", gap=REP - .4, k=('jko', i))
en(5, "Careful! Seonsaengnim also means teacher, but nim is a title of respect. Use it for your teacher, never for yourself.", "Careful! 선생님 also means teacher, but 님 is a title of respect. Use it for your teacher, never for yourself.", gap=.7, k='trap')
en(5, "So a student says: jeoneun haksaeng-imnida. I'm a student.", "So a student says: 저는 학생입니다. I'm a student.", gap=.3, k='jsent')
ko(5, "저는 학생입니다", "저는 학생입니다 – jeoneun haksaeng-imnida (I'm a student)", gap=REP, k='jsentko')
en(5, "Finish your introduction like Koreans do: jal butakdeurimnida.", "Finish your introduction like Koreans do: 잘 부탁드립니다.", gap=.3, k='end')
ko(5, "잘 부탁드립니다", "잘 부탁드립니다 – jal butakdeurimnida (I look forward to knowing you)", gap=.6, k='endko')
en(5, "Word for word: please treat me well. It means: I look forward to knowing you. Say it with me.", gap=.3, k='endmean')
ko(5, "잘 부탁드립니다", "잘 부탁드립니다 – jal butakdeurimnida", gap=REP, k='endko2')

# ---- 6 PRACTICE: a whole introduction, then prompts: say it first, then listen
DIA = [('min', '처음 뵙겠습니다', 'cheoeum boepgetseumnida', 'How do you do?'), ('sara', '저는 사라입니다', 'jeoneun sara-imnida', "I'm Sarah."),
       ('min', '저는 민준입니다', 'jeoneun minjun-imnida', "I'm Minjun."), ('min', '어느 나라 사람이에요?', 'eoneu nara saramieyo?', 'Where are you from?'),
       ('sara', '캐나다 사람입니다', 'kaenada saram-imnida', "I'm Canadian."), ('min', '만나서 반갑습니다', 'mannaseo bangapseumnida', 'Nice to meet you.'),
       ('sara', '잘 부탁드립니다', 'jal butakdeurimnida', 'Please treat me well.')]
en(6, "Let's hear a whole introduction. Sarah meets Minjun. Listen and follow.", gap=.8, k='dia')
for i, (who, w, rom, note) in enumerate(DIA):
    ko(6, w, f"{'MINJUN' if who == 'min' else 'SARAH'}: {w} – {rom}", gap=.9, k=('dia', i), lead=.6)
en(6, "Short and polite. Now you!", gap=1.0, k='diadone')
SIT = [("Say: nice to meet you.", "만나서 반갑습니다", "mannaseo bangapseumnida"), ("Say: I'm a student.", "저는 학생입니다", "jeoneun haksaeng-imnida"),
       ("Ask: what's your name?", "이름이 뭐예요?", "ireumi mwoyeyo?"), ("Say: I'm Korean.", "저는 한국 사람입니다", "jeoneun hanguk saram-imnida"),
       ("Say: my name is Sarah.", "제 이름은 사라입니다", "je ireumeun sara-imnida"), ("Say: I'm an office worker.", "저는 회사원입니다", "jeoneun hoesawon-imnida"),
       ("End your introduction politely.", "잘 부탁드립니다", "jal butakdeurimnida")]
en(6, "Your turn. Read the task, say it first, then listen and check.", gap=1.4, k='rules')
for i, (s, w, rom) in enumerate(SIT):
    en(6, s, gap=.2, k=('sit', i))
    ko(6, w, f"{w} – {rom}", gap=1.4 if i < len(SIT) - 1 else 1.0, k=('sitko', i), lead=3.6)
en(6, "Great! Pause the video and try your own introduction.", gap=1.4, k='done')

# ---- 7 MINI QUIZ
en(7, "Let's test what you learned!", gap=.8)
en(7, "Question one: what does jeo mean?", "Question one: what does 저 mean?", gap=5.0, k=('ask', 0))
en(7, "I! The polite word for I.", gap=1.3, k=('ans', 0))
en(7, "Question two: how do Koreans say this word?", gap=5.0, k=('ask', 1))
en(7, "Im-nida! The ㅂ sounds like ㅁ.", "임-니다! The ㅂ sounds like ㅁ.", gap=.2, k=('ans', 1)); ko(7, "입니다", "입니다 [임니다] – imnida", gap=1.3, k=('ans', 1))
en(7, "Question three: you're a teacher. How do you introduce yourself?", gap=5.0, k=('ask', 2))
en(7, "Jeoneun gyosa-imnida! Never seonsaengnim for yourself.", "저는 교사입니다! Never 선생님 for yourself.", gap=.2, k=('ans', 2)); ko(7, "저는 교사입니다", "저는 교사입니다 – jeoneun gyosa-imnida", gap=1.3, k=('ans', 2))
en(7, "Last one. Listen. What is she asking?", gap=.4, k=('ask', 3)); ko(7, "어느 나라 사람이에요?", "?", gap=4.5, k=('play', 3))
en(7, "Your country! Eoneu nara saramieyo: which country are you from?", "Your country! 어느 나라 사람이에요: which country are you from?", gap=1.3, k=('ans', 3))

# ---- 8 ENDING
en(8, "Great job! Now you can say who you are, where you're from and what you do.", gap=.6, k='sum')
en(8, "So next time someone says jeoneun Minjun-imnida, you'll know exactly what to answer.", "So next time someone says 저는 민준입니다, you'll know exactly what to answer.", gap=.7, k='sum2')
en(8, "In our next lesson: numbers! Il, i, sam. And how to say prices and phone numbers.", "In our next lesson: numbers! 일, 이, 삼. And how to say prices and phone numbers.", gap=.6, k='next')
en(8, "Don't forget to subscribe, like this video, and join us for Lesson Ten. Jal butakdeurimnida!", "Don't forget to subscribe, like this video, and join us for Lesson Ten. 잘 부탁드립니다!", gap=1.0, k='bye')

import re
HG = re.compile('[ㄱ-ㆎ가-힣]')
for s in S:
    if s['voice'] == 'en' and HG.search(s['sub']) and not HG.search(s['text']): s['text'], s['sub'] = s['sub'], s['text']
NAMES = {'ㅁ': '미음', 'ㄱ': '기역', 'ㄴ': '니은', 'ㅅ': '시옷', 'ㅇ': '이응', 'ㅎ': '히읗', 'ㅊ': '치읓', 'ㅂ': '비읍'}
for s in S:
    if s['voice'] == 'en': s['text'] = re.sub('[ㄱ-ㅎ]', lambda m: NAMES[m.group(0)], s['text'])
for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'teacher words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
