# Lesson 10 script: Sino-Korean numbers — 일 to 십, 11–99, 백 · 천 · 만, prices (원, 얼마예요?), phone numbers (공).
# Each line: scene, voice ("en" = the teacher, Hessi, explaining in English; "ko" = Hessi modelling Korean), spoken text, subtitle, gap after (s),
# key (what the picture does), lead (silent seconds before the line, for "say it first" pauses).
# The teacher's lines carry Korean in Hangul, so she says it the Korean way; the subtitle shows the romanisation.
S = []
def en(sc, sub, say=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))
REP = 2.6   # "your turn" time after a model word
YOU = 4.2   # time to say something of your own

# ---- 1 WELCOME (hook: a price at a market, said fast)
en(1, "You're at a market in Seoul. You point at a warm scarf and ask: eolmayeyo? How much is it?", "You're at a market in Seoul. You point at a warm scarf and ask: 얼마예요? How much is it?", gap=.3, k='market')
ko(1, "얼마예요?", "얼마예요? – eolmayeyo? (how much is it?)", gap=.5, k='mko')
en(1, "And the seller answers.", gap=.3, k='sell')
ko(1, "만 오천 원이에요.", "만 오천 원이에요. – man ocheon won-ieyo.", gap=.6, k='sellko')
en(1, "So, how much do you pay? By the end of this lesson, you'll know.", gap=.8, k='wait')
en(1, "Welcome back to our Korean course! Last time you introduced yourself. Today: numbers.", gap=.6, k='known')
en(1, "Korean has two sets of numbers. Today you learn the first set, the Sino-Korean numbers, which came from Chinese.", gap=.4, k='two')
en(1, "You use them for prices, phone numbers and dates.", gap=.7, k='goal')
en(1, "Let's start!", gap=1.4, k='go')

# ---- 2 ONE TO TEN
N10 = [('일', 'il'), ('이', 'i'), ('삼', 'sam'), ('사', 'sa'), ('오', 'o'), ('육', 'yuk'), ('칠', 'chil'), ('팔', 'pal'), ('구', 'gu'), ('십', 'sip')]
en(2, "Here are one to ten. Listen and repeat after each number.", gap=.6, k='ten')
for i, (w, rom) in enumerate(N10):
    ko(2, w, f"{w} – {rom} ({i + 1})", gap=REP - .5, k=('n', i))
en(2, "Careful with one and two. Il ends with an l sound. I is just the vowel.", "Careful with one and two. 일 ends with an l sound. 이 is just the vowel.", gap=.3, k='il')
ko(2, "일, 이", "일, 이 – il, i (1, 2)", gap=REP, k='ilko')
en(2, "And four, sa, sounds just like the Sino-Korean word for death. That's why many Korean lifts show F instead of four!", "And four, 사, sounds just like the Sino-Korean word for death. That's why many Korean lifts show F instead of four!", gap=.8, k='four')
en(2, "Now all ten in a row. Say them with me.", gap=.4, k='all')
ko(2, "일, 이, 삼, 사, 오, 육, 칠, 팔, 구, 십", "일, 이, 삼, 사, 오, 육, 칠, 팔, 구, 십 – il, i, sam, sa, o, yuk, chil, pal, gu, sip", gap=.8, k='allko')
en(2, "Your turn. Count from one to ten on your own!", gap=6.5, k='you')

# ---- 3 ELEVEN TO NINETY-NINE: building blocks
en(3, "Here's the good news: bigger numbers are just building blocks.", gap=.5, k='blocks')
en(3, "Eleven is ten plus one: sip, il. Sibil.", "Eleven is ten plus one: 십, 일. 십일.", gap=.3, k='eleven')
en(3, "Hear it? The ㅂ slides into the empty seat, just like in Lesson Seven. Si-bil.", "Hear it? The ㅂ slides into the empty seat, just like in Lesson Seven. 시-빌.", gap=.3, k='link')
ko(3, "십일", "십일 [시빌] – sibil (11)", gap=REP, k='linkko')
en(3, "Twenty is two tens: i, sip. Isip.", "Twenty is two tens: 이, 십. 이십.", gap=.3, k='twenty')
ko(3, "이십", "이십 – isip (20)", gap=.6, k='twko')
en(3, "And twenty-five is two tens and a five: isibo.", "And twenty-five is two tens and a five: 이십오.", gap=.3, k='tf')
ko(3, "이십오", "이십오 [이시보] – isibo (25)", gap=REP, k='tfko')
en(3, "One rule: ten alone is just sip. Never il-sip.", "One rule: ten alone is just 십. Never 일십.", gap=.6, k='notil')
en(3, "Listen and repeat.", gap=.4, k='list')
X = [('삼십', 'samsip', '30'), ('사십칠', 'sasipchil', '47'), ('육십', 'yuksip', '60'), ('구십구', 'gusipgu', '99')]
for i, (w, rom, n) in enumerate(X):
    ko(3, w, f"{w} – {rom} ({n})", gap=REP, k=('x', i))
en(3, "Now you. How do you say thirty-three? Say it first, then listen.", gap=.2, k='q33')
ko(3, "삼십삼", "삼십삼 – samsipsam (33)", gap=1.0, k='q33ko', lead=3.6)

# ---- 4 BIG NUMBERS: 백 · 천 · 만
en(4, "Now the big ones. One hundred is baek.", "Now the big ones. One hundred is 백.", gap=.3, k=('big', 0))
ko(4, "백", "백 – baek (100)", gap=.8, k=('bko', 0))
en(4, "One thousand is cheon.", "One thousand is 천.", gap=.3, k=('big', 1))
ko(4, "천", "천 – cheon (1,000)", gap=.8, k=('bko', 1))
en(4, "And ten thousand has its own word: man.", "And ten thousand has its own word: 만.", gap=.3, k=('big', 2))
ko(4, "만", "만 – man (10,000)", gap=.8, k=('bko', 2))
en(4, "This is the big surprise. English counts big numbers in thousands. Korean counts them in ten-thousands.", gap=.4, k='group')
en(4, "So fifty thousand is not fifty cheon. It's five man: oman.", "So fifty thousand is not fifty 천. It's five 만: 오만.", gap=.3, k='oman')
ko(4, "오만", "오만 – oman (50,000)", gap=REP, k='omanko')
en(4, "And just like ten, there's no il in front. A hundred is just baek. A thousand is just cheon.", "And just like ten, there's no 일 in front. A hundred is just 백. A thousand is just 천.", gap=.6, k='noil')
en(4, "Listen and repeat.", gap=.4, k='list2')
B = [('이백', 'ibaek', '200'), ('삼천', 'samcheon', '3,000'), ('이만', 'iman', '20,000'), ('만 오천', 'man ocheon', '15,000')]
for i, (w, rom, n) in enumerate(B):
    ko(4, w, f"{w} – {rom} ({n})", gap=REP, k=('b', i))

# ---- 5 PRICES: 원, 얼마예요?, … 원이에요
en(5, "Korean money is the won. Just say the number, then won.", "Korean money is the 원. Just say the number, then 원.", gap=.3, k='won')
ko(5, "원", "원 – won (Korean money)", gap=.7, k='wonko')
en(5, "Here are the notes you'll use: cheon won, ocheon won, man won and oman won.", "Here are the notes you'll use: 천 원, 오천 원, 만 원 and 오만 원.", gap=.6, k='bills')
en(5, "Listen to man won. The ㄴ slides across into won: ma-nwon.", "Listen to 만 원. The ㄴ slides across into 원: 마-눤.", gap=.3, k='mw')
ko(5, "만 원", "만 원 [마눤] – man won (10,000 won)", gap=REP, k='mwko')
en(5, "To ask the price, point and say: igeo eolmayeyo? How much is this?", "To ask the price, point and say: 이거 얼마예요? How much is this?", gap=.3, k='ask')
ko(5, "이거 얼마예요?", "이거 얼마예요? – igeo eolmayeyo? (how much is this?)", gap=REP, k='askko')
en(5, "The answer ends with ieyo. It is.", "The answer ends with 이에요. It is.", gap=.3, k='ieyo')
ko(5, "삼천 원이에요", "삼천 원이에요 – samcheon won-ieyo (it's 3,000 won)", gap=REP, k='ieko')
en(5, "Now back to the market. The seller said: man ocheon won-ieyo.", "Now back to the market. The seller said: 만 오천 원이에요.", gap=.3, k='hook')
en(5, "Man is ten thousand. Ocheon is five thousand. Fifteen thousand won!", "만 is ten thousand. 오천 is five thousand. Fifteen thousand won!", gap=.3, k='hook2')
ko(5, "만 오천 원이에요", "만 오천 원이에요 – man ocheon won-ieyo (it's 15,000 won)", gap=REP, k='hookko')

# ---- 6 PHONE NUMBERS: 공, one digit at a time
en(6, "Phone numbers are read one digit at a time, with these same numbers.", gap=.4, k='phone')
en(6, "Zero in a phone number is gong.", "Zero in a phone number is 공.", gap=.3, k='gong')
ko(6, "공", "공 – gong (0 in phone numbers)", gap=.6, k='gongko')
en(6, "In maths, zero is yeong. But for phones, say gong.", "In maths, zero is 영. But for phones, say 공.", gap=.6, k='yeong')
en(6, "Korean mobile numbers start with gong il gong.", "Korean mobile numbers start with 공일공.", gap=.3, k='010')
ko(6, "공일공", "공일공 – gong-il-gong (010)", gap=REP, k='010ko')
en(6, "Here's a whole number. Many Koreans say e for the dash.", "Here's a whole number. Many Koreans say 에 for the dash.", gap=.3, k='full')
ko(6, "공일공에 이삼사오에 육칠팔구", "공일공에 이삼사오에 육칠팔구 – gong-il-gong-e i-sam-sa-o-e yuk-chil-pal-gu", gap=1.0, k='fullko')
en(6, "Once more. This time, say it along with me.", gap=.3, k='again')
ko(6, "공일공에 이삼사오에 육칠팔구", "공일공에 이삼사오에 육칠팔구 – 010-2345-6789", gap=REP + 1.5, k='fullko2')
en(6, "Now you. Say your own phone number in Korean!", gap=YOU + 2.5, k='yours')

# ---- 7 PRACTICE: shopping at the market, then prompts: say it first, then listen
DIA = [('you', '이거 얼마예요?', 'igeo eolmayeyo?', 'How much is this?'), ('sel', '만 오천 원이에요', 'man ocheon won-ieyo', "It's 15,000 won."),
       ('you', '이거는요?', 'igeoneunyo?', 'And this one?'), ('sel', '오천 원이에요', 'ocheon won-ieyo', "It's 5,000 won."),
       ('you', '이거 주세요', 'igeo juseyo', 'This one, please.'), ('sel', '감사합니다', 'gamsahamnida', 'Thank you.')]
en(7, "Let's go shopping! You're back at the market. Listen and follow.", gap=.8, k='dia')
for i, (who, w, rom, note) in enumerate(DIA):
    ko(7, w, f"{'YOU' if who == 'you' else 'SELLER'}: {w} – {rom}", gap=.9, k=('dia', i), lead=.6)
en(7, "Two prices, and you bought the cheaper one. Now you!", gap=1.0, k='diadone')
SIT = [("Say: seven.", "칠", "chil"), ("Say: eleven.", "십일", "sibil"), ("Say: forty-seven.", "사십칠", "sasipchil"),
       ("Say: one hundred.", "백", "baek"), ("Say: twenty thousand.", "이만", "iman"),
       ("Ask: how much is this?", "이거 얼마예요?", "igeo eolmayeyo?"), ("Read the start of a phone number: 010.", "공일공", "gong-il-gong")]
en(7, "Your turn. Read the task, say it first, then listen and check.", gap=1.4, k='rules')
for i, (s, w, rom) in enumerate(SIT):
    en(7, s, gap=.2, k=('sit', i))
    ko(7, w, f"{w} – {rom}", gap=1.4 if i < len(SIT) - 1 else 1.0, k=('sitko', i), lead=3.4)
en(7, "Great! Today, try counting everything you see in Korean.", gap=1.4, k='done')

# ---- 8 MINI QUIZ
en(8, "Let's test what you learned!", gap=.8)
en(8, "Question one: what number is pal?", "Question one: what number is 팔?", gap=5.0, k=('ask', 0))
en(8, "Eight! Pal is eight.", "Eight! 팔 is eight.", gap=1.3, k=('ans', 0))
en(8, "Question two: how do you say ten thousand?", gap=5.0, k=('ask', 1))
en(8, "Man! Korean counts big numbers in ten-thousands.", "만! Korean counts big numbers in ten-thousands.", gap=.2, k=('ans', 1)); ko(8, "만", "만 – man (10,000)", gap=1.3, k=('ans', 1))
en(8, "Question three. Listen. What's the price?", gap=.4, k=('ask', 2)); ko(8, "삼천 원이에요", "?", gap=4.5, k=('play', 2))
en(8, "Three thousand won! Samcheon won.", "Three thousand won! 삼천 원.", gap=1.3, k=('ans', 2))
en(8, "Last one. In a phone number, zero is...", gap=5.0, k=('ask', 3))
en(8, "Gong! Gong il gong.", "공! 공일공.", gap=1.3, k=('ans', 3))

# ---- 9 ENDING
en(9, "Great job! Now you can count to ninety-nine, say big numbers, prices and phone numbers.", gap=.6, k='sum')
en(9, "So next time a seller says man ocheon won-ieyo, you'll know: fifteen thousand won.", "So next time a seller says 만 오천 원이에요, you'll know: fifteen thousand won.", gap=.7, k='sum2')
en(9, "In our next lesson: the second set of numbers, native Korean! Hana, dul, set. For counting things and saying your age.", "In our next lesson: the second set of numbers, native Korean! 하나, 둘, 셋. For counting things and saying your age.", gap=.6, k='next')
en(9, "Don't forget to subscribe, like this video, and join us for Lesson Eleven. Gamsahamnida!", "Don't forget to subscribe, like this video, and join us for Lesson Eleven. 감사합니다!", gap=1.0, k='bye')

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
