# Lesson 6 script: Hangul Part 5, final consonants (받침, batchim) and the seven end sounds.
# Each line: scene, voice ("en" = the teacher, Hessi, explaining in English; "ko" = Hessi modelling Korean), spoken text, subtitle, gap after (s),
# key (what the picture does), lead (silent seconds before the line, for "say it first" pauses).
# The teacher's lines carry Korean in Hangul, so she says it the Korean way; the subtitle shows the romanisation.
S = []
def en(sc, sub, say=None, gap=.55, k=None, lead=0): S.append(dict(scene=sc, voice='en', text=say or sub, sub=sub, gap=gap, k=k, lead=lead))
def ko(sc, text, sub, gap=.7, k=None, lead=0): S.append(dict(scene=sc, voice='ko', text=text, sub=sub, gap=gap, k=k, lead=lead))

# the seven end sounds: letter, its sound, model syllable, word, word romanisation, meaning, tip (spoken with Hangul, subtitle romanised)
F = [
    ('ㄴ', 'n', '안', 'an', '산', 'san', 'mountain', "A clear 'n', as in 'sun'. The tip of your tongue touches the ridge behind your top teeth."),
    ('ㅁ', 'm', '암', 'am', '밤', 'bam', 'night', "An 'm'. Close your lips and let the sound hum through your nose."),
    ('ㅇ', 'ng', '앙', 'ang', '방', 'bang', 'room', "At the top, 이응 is silent. At the bottom, it says 'ng', as in 'sing'.|At the top, ㅇ is silent. At the bottom, it says 'ng', as in 'sing'."),
    ('ㄹ', 'l', '알', 'al', '물', 'mul', 'water', "An 'l'. The tip of your tongue goes up and stays there."),
    ('ㄱ', 'k', '악', 'ak', '책', 'chaek', 'book', "A 'k' that stops. The back of your tongue closes, and no air comes out."),
    ('ㄷ', 't', '앋', 'at', '곧', 'got', 'soon', "A 't' that stops. Your tongue tip closes behind your teeth, and you hold it there."),
    ('ㅂ', 'p', '압', 'ap', '밥', 'bap', 'rice, a meal', "A 'p' that stops. Your lips close, and they stay closed. No puff of air."),
]
LEAD = ['First', 'Next', 'Now', 'And', 'First', 'Next', 'And']
# letter names: as they are said (pronunciation spelling, for the teacher's voice), and romanised
NM = {'ㄴ': ('니은', 'nieun'), 'ㅁ': ('미음', 'mieum'), 'ㅇ': ('이응', 'ieung'), 'ㄹ': ('리을', 'rieul'), 'ㄱ': ('기역', 'giyeok'), 'ㄷ': ('디귿', 'digeut'), 'ㅂ': ('비읍', 'bieup')}

def final(sc, i):
    ch, snd, syl, srom, w, wrom, mean, tip = F[i]
    tip_say, tip_sub = (tip.split('|') + [None])[:2]
    en(sc, f"{LEAD[i]}: {ch} ({NM[ch][1]}) at the bottom says '{snd}'.", f"{LEAD[i]}: {NM[ch][0]} at the bottom says '{snd}'.", gap=.45, k=('name', i))
    en(sc, tip_sub or tip_say, tip_say if tip_sub else None, gap=.55, k=('tip', i))
    ko(sc, syl, f"아 + {ch} = {syl} {srom}", gap=2.1, k=('model', i))
    en(sc, f"In a word: {w}, '{mean}'.", f"In a word: {wrom}, '{mean}'.", gap=.35, k=('word', i))
    ko(sc, w, f"{w} ({wrom}) – {mean}", gap=2.1, k=('wordko', i))

# ---- 1 WELCOME (hook first)
en(1, "Listen to this syllable.", gap=.35, k='listen')
ko(1, "가", "가 – ga", gap=.8, k='hga')
en(1, "Now I'll add one letter underneath.", gap=.35, k='add')
ko(1, "각", "각 – gak", gap=.6, k='hgak')
ko(1, "간", "간 – gan", gap=.6, k='hgan')
ko(1, "감", "감 – gam", gap=.8, k='hgam')
en(1, "One letter at the bottom, and the sound changes. That bottom letter is called 받침.", "One letter at the bottom, and the sound changes. That bottom letter is called batchim.", gap=.7, k='hook')
en(1, "Welcome back to our Korean course! You already know every letter of Hangul.", gap=.6, k='known')
en(1, "Today you'll learn where letters go at the bottom of a syllable, and the seven sounds they make there.", gap=.6, k='seven')
en(1, "By the end of this lesson, you'll read words like hanguk, sarang and gimchi.", "By the end of this lesson, you'll read words like 한국, 사랑 and 김치.", gap=.7, k='goal')
en(1, "Grab a pen and paper, and let's start!", gap=1.4, k='pen')

# ---- 2 THE THIRD PART
en(2, "Until now, every syllable had two parts: a consonant and a vowel. Ga is g plus a.", "Until now, every syllable had two parts: a consonant and a vowel. 가 is ㄱ plus ㅏ.", gap=.6, k='two')
en(2, "A batchim is a third part, written underneath. Add n under ga, and you get gan.", "A 받침 is a third part, written underneath. Add ㄴ under 가, and you get 간.", gap=.7, k='three')
en(2, "With a flat vowel, the block stacks three high: g, u, and k at the bottom make guk, as in soup.", "With a flat vowel, the block stacks three high: ㄱ, ㅜ, and ㄱ at the bottom make 국, as in soup.", gap=.7, k='stack')
en(2, "Batchim means 'support', like the floor that holds the whole block up.", "받침 means 'support', like the floor that holds the whole block up.", gap=.7, k='floor')
en(2, "Here's the good news. Almost any consonant can sit at the bottom, but there, they make only seven sounds.", gap=.7, k='only7')
en(2, "Learn these seven, and you can read every final consonant. We'll take them in two groups.", gap=1.4, k='groups')

# ---- 3 THE HUMMING FOUR
en(3, "Group one: four sounds that keep going. You can hold them as long as you like.", gap=.9, k='g1')
for i in range(4): final(3, i)
en(3, "Listen to how one bottom letter changes the word.", gap=.4, k='trio')
for j, (w, r, m) in enumerate([('반', 'ban', 'half'), ('밤', 'bam', 'night'), ('방', 'bang', 'room')]):
    ko(3, w, f"{w} ({r}) – {m}", gap=.6 if j < 2 else 1.4, k=('trio', j))

# ---- 4 THE STOPPED THREE
en(4, "Group two: three sounds that stop. Your mouth gets ready for the sound, and then it just stops.", gap=.9, k='g2')
for i in range(4, 7): final(4, i)
en(4, "In English you often let a little puff out at the end. In Korean, keep your mouth closed. Listen.", gap=.4, k='puff')
for j, (w, r, m) in enumerate([('박', 'bak', 'gourd'), ('밥', 'bap', 'rice')]):
    ko(4, w, f"{w} ({r}) – {m}", gap=.6 if j < 1 else 1.4, k=('pair', j))

# ---- 5 MANY LETTERS, SEVEN SOUNDS
en(5, "So what happens to all the other consonants? At the bottom, each one borrows one of the seven sounds.", gap=.8, k='fam')
en(5, "ㄱ, ㅋ and ㄲ all sound like ㄱ: 'k'.", "기역, 키윽 and 쌍기역 all sound like 기역: 'k'.", gap=.35, k=('fam', 0))
ko(5, "부엌", "부엌 (bueok) – kitchen", gap=.5, k=('famw', 0, 0))
ko(5, "밖", "밖 (bak) – outside", gap=1.0, k=('famw', 0, 1))
en(5, "ㅂ and ㅍ sound like ㅂ: 'p'.", "비읍 and 피읍 sound like 비읍: 'p'.", gap=.35, k=('fam', 1))
ko(5, "앞", "앞 (ap) – front", gap=1.0, k=('famw', 1, 0))
en(5, "And seven letters all sound like ㄷ, 't': ㄷ, ㅌ, ㅅ, ㅆ, ㅈ, ㅊ and ㅎ.", "And seven letters all sound like 디귿, 't': 디귿, 티읃, 시옫, 쌍시옫, 지읃, 치읃 and 히읃.", gap=.35, k=('fam', 2))
ko(5, "옷", "옷 (ot) – clothes", gap=.5, k=('famw', 2, 0))
ko(5, "꽃", "꽃 (kkot) – flower", gap=.5, k=('famw', 2, 1))
ko(5, "낮", "낮 (nat) – daytime", gap=.9, k=('famw', 2, 2))
en(5, "옷 (ot) is written with ㅅ, but at the end, it says 't'. The spelling keeps the letter; the sound changes.", "옷 is written with 시옫, but at the end, it says 't'. The spelling keeps the letter; the sound changes.", gap=.7, k='spell')
en(5, "So every batchim lands on one of seven sounds: k, n, t, l, m, p and ng.", gap=.4, k='seven7')
for j, s in enumerate(['악', '안', '앋', '알', '암', '압', '앙']):
    ko(5, s, f"{s} – {['ak', 'an', 'at', 'al', 'am', 'ap', 'ang'][j]}", gap=.5 if j < 6 else 1.4, k=('s7', j))

# ---- 6 REAL WORDS
en(6, "Now let's read real words. Read each one first, then listen and check.", gap=2.8, k='words')
WORDS = [("한국", "hanguk", "Korea"), ("사랑", "sarang", "love"), ("김치", "gimchi", "kimchi"), ("친구", "chingu", "friend"), ("학교", "hakgyo", "school"),
         ("공항", "gonghang", "airport"), ("음식", "eumsik", "food"), ("시간", "sigan", "time"), ("선생님", "seonsaengnim", "teacher")]
for w, rom, mean in WORDS:
    ko(6, w, f"{w} ({rom}) – {mean}", gap=.4, k=('word6', w), lead=2.6)
    en(6, mean[0].upper() + mean[1:] + '.', gap=2.8, k=('word6', w))

# ---- 7 PRACTICE GRID: say it first, then listen
en(7, "Your turn. When a syllable lights up, say it first. Then listen and check.", gap=3.0, k='rules')
GRID = [('각', 'gak'), ('간', 'gan'), ('갇', 'gat'), ('갈', 'gal'), ('감', 'gam'), ('갑', 'gap'), ('강', 'gang'), ('옷', 'ot'), ('앞', 'ap'), ('밖', 'bak')]
for i, (s, r) in enumerate(GRID): ko(7, s, f"{s} – {r}", gap=2.6 if i < len(GRID) - 1 else 1.2, k=('quiz', i), lead=2.3)
en(7, "Well done! Pause the video and go through them again if you need more time.", gap=1.4)

# ---- 8 MINI QUIZ
en(8, "Let's test your ears!", gap=.8)
en(8, "Question one: listen, and choose the word you hear.", gap=.4, k=('ask', 0)); ko(8, "방", "?", gap=4.5, k=('play', 0))
en(8, "It was bang, with 'ng' at the bottom: room!", "It was 방, with 'ng' at the bottom: room!", gap=.2, k=('ans', 0)); ko(8, "방", "방 – bang", gap=1.3, k=('ans', 0))
en(8, "Question two: listen again. Which one is it?", gap=.4, k=('ask', 1)); ko(8, "밥", "?", gap=4.5, k=('play', 1))
en(8, "It was bap, with the lips closed at the end!", "It was 밥, with the lips closed at the end!", gap=.2, k=('ans', 1)); ko(8, "밥", "밥 – bap", gap=1.3, k=('ans', 1))
en(8, "Question three: how do you say this word, 'clothes'?", gap=5.0, k=('ask', 2))
en(8, "Ot! The ㅅ at the bottom sounds like 't'.", "옷! The 시옫 at the bottom sounds like 't'.", gap=.2, k=('ans', 2)); ko(8, "옷", "옷 – ot", gap=1.3, k=('ans', 2))
en(8, "Last one. Which word means 'friend'?", gap=5.0, k=('ask', 3))
en(8, "Chingu!", "친구!", gap=.2, k=('ans', 3)); ko(8, "친구", "친구 – chingu", gap=1.3, k=('ans', 3))

# ---- 9 ENDING
en(9, "Great job! Remember: many letters can sit at the bottom, but they make only seven sounds.", gap=.6, k='sum')
en(9, "Four that hum: n, m, ng and l. And three that stop: k, t and p.", gap=.7, k='sum2')
en(9, "In our next lesson, we'll read thirty real words, and learn what happens when a batchim meets a vowel: eumak is said eu-mak.", "In our next lesson, we'll read thirty real words, and learn what happens when a batchim meets a vowel: 음악 is said 으막.", gap=.6, k='next')
en(9, "Don't forget to subscribe, like this video, and join us for Lesson Seven. See you next time!", gap=1.0, k='bye')

# the teacher always speaks the Hangul version, the subtitle always shows the romanised one
import re
HG = re.compile('[ㄱ-ㆎ가-힣]')
for s in S:
    if s['voice'] == 'en' and HG.search(s['sub']) and not HG.search(s['text']): s['text'], s['sub'] = s['sub'], s['text']
for i, s in enumerate(S): s['id'] = f"{s['voice']}{i:03d}"
if __name__ == '__main__':
    import json; json.dump(S, open('lines.json', 'w'), indent=1, ensure_ascii=False)
    print(len(S), 'lines', sum(len(s['text'].split()) for s in S if s['voice'] == 'en'), 'teacher words', sum(1 for s in S if s['voice'] == 'ko'), 'Korean clips')
