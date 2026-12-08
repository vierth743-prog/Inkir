# Korean grammar lesson: -(으)면 좋겠다, "I wish / I hope". Teacher: Hessi (ElevenLabs), English explanation with Korean in Hangul.
# Each line: scene, voice ("en" teacher in English, "ko" Hessi modelling Korean), spoken text, subtitle, gap after (s), key, lead (silent s before).
S = []
def en(sc, say, sub=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say, sub=sub or say, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.8, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))

# ---- 1 WELCOME (hook first)
en(1, "Listen to this sentence.", gap=.35, k='listen')
ko(1, "일 안 해도 돈이 많으면 좋겠다.", "일 안 해도 돈이 많으면 좋겠다.", gap=.6, k='hook')
en(1, "It means: I wish I had lots of money, without working.", gap=.6, k='hookmean')
en(1, "We all have dreams like that. Today you'll learn how to say 'I wish' and 'I hope' in Korean.", gap=.6, k='today')
en(1, "With one ending: 으면 좋겠다.", "With one ending: -(eu)myeon joketda, -(으)면 좋겠다.", gap=.6, k='ending')
en(1, "Meet the Dreamer. Every time she wishes for something, she uses this grammar.", gap=.6, k='dreamer')
en(1, "By the end, you'll make your own wishes in Korean. Let's start!", gap=1.4, k='start')

# ---- 2 HOW IT WORKS
en(2, "This ending has two parts.", gap=.4, k='two')
en(2, "The first part, 으면, means 'if'.", "The first part, -(eu)myeon, means 'if'.", gap=.5, k='if')
en(2, "The second part, 좋겠다, means 'it would be good'.", "The second part, joketda, means 'it would be good'.", gap=.5, k='good')
en(2, "Put them together: 'if this happens, it would be good.' And that is how Korean says: I wish, or I hope.", gap=.7, k='together')
en(2, "To use it, take a verb or an adjective, and drop the 다 at the end. That's the stem.", "To use it, take a verb or an adjective, and drop the -da at the end. That's the stem.", gap=.4, k='stem')
ko(2, "가다", "가다 (gada) – to go → 가 (stem)", gap=.5, k='stemko')
en(2, "Then look at the last letter of the stem. It tells you which ending to add.", gap=1.2, k='look')

# ---- 3 THREE RULES
en(3, "Rule one: the stem ends in a vowel. Just add 면 좋겠다.", "Rule one: the stem ends in a vowel. Just add myeon joketda.", gap=.4, k=('rule', 0))
ko(3, "가면 좋겠다", "가다 → 가면 좋겠다 (gamyeon joketda)", gap=.5, k=('ex', 0, 0))
ko(3, "자면 좋겠다", "자다 → 자면 좋겠다 (jamyeon joketda)", gap=.9, k=('ex', 0, 1))
en(3, "Rule two: the stem ends in a consonant, a batchim. Add 으 first: 으면 좋겠다.", "Rule two: the stem ends in a consonant, a batchim. Add eu first: eumyeon joketda.", gap=.4, k=('rule', 1))
ko(3, "먹으면 좋겠다", "먹다 → 먹으면 좋겠다 (meogeumyeon joketda)", gap=.5, k=('ex', 1, 0))
ko(3, "많으면 좋겠다", "많다 → 많으면 좋겠다 (maneumyeon joketda)", gap=.9, k=('ex', 1, 1))
en(3, "Rule three: the stem ends in ㄹ. Here, there's no 으. Just add 면.", "Rule three: the stem ends in rieul (ㄹ). Here, there's no eu. Just add myeon.", gap=.4, k=('rule', 2))
ko(3, "살면 좋겠다", "살다 → 살면 좋겠다 (salmyeon joketda)", gap=.5, k=('ex', 2, 0))
ko(3, "만들면 좋겠다", "만들다 → 만들면 좋겠다 (mandeulmyeon joketda)", gap=.9, k=('ex', 2, 1))
en(3, "So: a vowel or ㄹ takes 면. Any other consonant takes 으면.", "So: a vowel or rieul takes myeon. Any other consonant takes eumyeon.", gap=1.4, k='sumrule')

# ---- 4 POLITE OR CASUAL
en(4, "좋겠다 is the plain form. You use it when you talk to yourself, or write in a diary.", "Joketda is the plain form. You use it when you talk to yourself, or write in a diary.", gap=.5, k=('lvl', 0))
en(4, "To talk to people politely, change it to 좋겠어요.", "To talk to people politely, change it to jokesseoyo.", gap=.4, k=('lvl', 1))
ko(4, "좋겠어요", "좋겠어요 (jokesseoyo) – polite", gap=.6, k=('lvlko', 1))
en(4, "With close friends, drop the 요: 좋겠어.", "With close friends, drop the yo: jokesseo.", gap=.4, k=('lvl', 2))
ko(4, "좋겠어", "좋겠어 (jokesseo) – casual", gap=.6, k=('lvlko', 2))
en(4, "In this lesson, we'll practise the polite form, 좋겠어요. It's the one you'll use most.", "In this lesson, we'll practise the polite form, jokesseoyo. It's the one you'll use most.", gap=1.2, k='usepolite')

# ---- 5 EVERYDAY WISHES
EX = [("내일 날씨가 좋으면 좋겠어요.", "naeil nalssiga joeumyeon jokesseoyo", "I hope the weather is nice tomorrow.", 'sun'),
      ("한국에 가면 좋겠어요.", "hanguge gamyeon jokesseoyo", "I wish I could go to Korea.", 'plane'),
      ("주말에 푹 쉬면 좋겠어요.", "jumare puk swimyeon jokesseoyo", "I hope I can rest well this weekend.", 'bed'),
      ("내일 눈이 오면 좋겠어요.", "naeil nuni omyeon jokesseoyo", "I hope it snows tomorrow.", 'snow'),
      ("친구랑 같이 살면 좋겠어요.", "chingurang gachi salmyeon jokesseoyo", "I wish I could live with my friend.", 'house')]
en(5, "Now, everyday wishes. Listen to each sentence, then repeat it.", gap=.9, k='ex5')
for i, (k_, r, m, ic) in enumerate(EX):
    ko(5, k_, f"{k_} ({r})", gap=.4, k=('s5', i))
    en(5, m, gap=3.4 if i < len(EX) - 1 else 1.2, k=('s5m', i))
en(5, "One tip: some verbs change a little. 쉽다, 'to be easy', becomes 쉬우면.", "One tip: some verbs change a little. Swipda, 'to be easy', becomes swiumyeon.", gap=.4, k='tip')
ko(5, "시험이 쉬우면 좋겠어요.", "시험이 쉬우면 좋겠어요. (siheomi swiumyeon jokesseoyo) – I hope the test is easy.", gap=1.4, k='tipko')

# ---- 6 A STRONGER WISH
en(6, "Koreans often add the past tense inside: 았으면 or 었으면 좋겠어요.", "Koreans often add the past tense inside: -asseumyeon or -eosseumyeon jokesseoyo.", gap=.5, k='past')
en(6, "It sounds like a stronger, more heartfelt wish. 'I really hope.'", gap=.4, k='strong')
ko(6, "시험에 합격했으면 좋겠어요.", "시험에 합격했으면 좋겠어요. (siheome hapgyeokaesseumyeon jokesseoyo)", gap=.4, k=('pastko', 0))
en(6, "I really hope I pass the exam.", gap=.9, k=('pastm', 0))
ko(6, "빨리 여름이 왔으면 좋겠어요.", "빨리 여름이 왔으면 좋겠어요. (ppalli yeoreumi wasseumyeon jokesseoyo)", gap=.4, k=('pastko', 1))
en(6, "I wish summer would come soon.", gap=1.4, k=('pastm', 1))

# ---- 7 WANT OR WISH
en(7, "You may know 고 싶어요, 'I want to'. How is it different?", "You may know -go sipeoyo, 'I want to'. How is it different?", gap=.5, k='vs')
en(7, "고 싶어요 is about what you want to do yourself.", "-go sipeoyo is about what you want to do yourself.", gap=.3, k=('vs', 0))
ko(7, "한국에 가고 싶어요.", "한국에 가고 싶어요. (hanguge gago sipeoyo) – I want to go to Korea.", gap=.6, k=('vsko', 0))
en(7, "으면 좋겠어요 is for things you can't fully control, like the weather, luck, or other people.", "-(eu)myeon jokesseoyo is for things you can't fully control, like the weather, luck, or other people.", gap=.3, k=('vs', 1))
ko(7, "당신이 행복하면 좋겠어요.", "당신이 행복하면 좋겠어요. (dangsini haengbokamyeon jokesseoyo) – I hope you're happy.", gap=.6, k=('vsko', 1))
en(7, "And you can't say 'I want you to be happy' with 고 싶어요. For wishes about other people, use 으면 좋겠어요.", "And you can't say 'I want you to be happy' with -go sipeoyo. For wishes about other people, use -(eu)myeon jokesseoyo.", gap=1.4, k='vs2')

# ---- 8 PRACTICE: make the form first, then listen
en(8, "Your turn! When a verb appears, make the wish form yourself. Then listen and check.", gap=3.0, k='rules')
PR = [("오다", "come", "오면 좋겠어요", "omyeon jokesseoyo"), ("읽다", "read", "읽으면 좋겠어요", "ilgeumyeon jokesseoyo"),
      ("놀다", "play", "놀면 좋겠어요", "nolmyeon jokesseoyo"), ("받다", "receive", "받으면 좋겠어요", "badeumyeon jokesseoyo"),
      ("만나다", "meet", "만나면 좋겠어요", "mannamyeon jokesseoyo"), ("작다", "be small", "작으면 좋겠어요", "jageumyeon jokesseoyo")]
for i, (v, m, f, r) in enumerate(PR):
    ko(8, f, f"{v} → {f} ({r})", gap=2.4 if i < len(PR) - 1 else 1.2, k=('pr', i), lead=3.4)
en(8, "Well done! Pause the video and try them again if you need more time.", gap=1.4)

# ---- 9 MINI QUIZ
en(9, "Quiz time!", gap=.8)
en(9, "Question one: 먹다, to eat. Which is right?", "Question one: meokda, to eat. Which is right?", gap=4.5, k=('ask', 0))
en(9, "먹으면 좋겠어요! The stem ends in ㄱ, so we add 으.", "Meogeumyeon jokesseoyo! The stem ends in giyeok, so we add eu.", gap=1.0, k=('ans', 0))
en(9, "Question two: 살다, to live. Which is right?", "Question two: salda, to live. Which is right?", gap=4.5, k=('ask', 1))
en(9, "살면 좋겠어요! With ㄹ, there's no 으.", "Salmyeon jokesseoyo! With rieul, there's no eu.", gap=1.0, k=('ans', 1))
en(9, "Last one. How do you say: 'I hope it snows tomorrow'?", gap=5.5, k=('ask', 2))
en(9, "Like this:", gap=.2, k=('ans', 2))
ko(9, "내일 눈이 오면 좋겠어요.", "내일 눈이 오면 좋겠어요. (naeil nuni omyeon jokesseoyo)", gap=1.4, k=('ansko', 2))

# ---- 10 ENDING
en(10, "Great job! Let's sum up.", gap=.4, k='sum')
en(10, "Verb stem, plus 면 after a vowel or ㄹ, or 으면 after any other consonant, then 좋겠어요. That's 'I wish' or 'I hope'.", "Verb stem, plus -myeon after a vowel or rieul, or -eumyeon after any other consonant, then jokesseoyo. That's 'I wish' or 'I hope'.", gap=.6, k='sum2')
en(10, "Now it's your turn: write your own wish in the comments, with 으면 좋겠어요. I'll read them!", "Now it's your turn: write your own wish in the comments, with -(eu)myeon jokesseoyo. I'll read them!", gap=.6, k='comment')
en(10, "Don't forget to subscribe and like this video. See you in the next lesson!", gap=1.0, k='bye')

for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'teacher words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
