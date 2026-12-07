// =====================================================================================
// lesson data: the eleven compound vowels
// =====================================================================================
const VW = [   // vowel, syllable with the silent ㅇ, romanisation, its two parts, sounds like, mouth from → to
  { ch: 'ㅐ', syl: '애', rom: 'ae', parts: 'ㅏㅣ', like: "like the 'e' in 'bed'", m: ['eh', 'eh'] },
  { ch: 'ㅔ', syl: '에', rom: 'e', parts: 'ㅓㅣ', like: "like the 'e' in 'bed'", m: ['eh', 'eh'] },
  { ch: 'ㅒ', syl: '얘', rom: 'yae', parts: 'ㅑㅣ', like: "like the 'ye' in 'yes'", m: ['ee', 'eh'] },
  { ch: 'ㅖ', syl: '예', rom: 'ye', parts: 'ㅕㅣ', like: "like the 'ye' in 'yes'", m: ['ee', 'eh'] },
  { ch: 'ㅘ', syl: '와', rom: 'wa', parts: 'ㅗㅏ', like: "like the 'wa' in 'wow'", m: ['oh', 'ah'] },
  { ch: 'ㅝ', syl: '워', rom: 'wo', parts: 'ㅜㅓ', like: "like the 'wo' in 'won'", m: ['oo', 'uh'] },
  { ch: 'ㅙ', syl: '왜', rom: 'wae', parts: 'ㅗㅐ', like: "like the 'we' in 'wet'", m: ['oh', 'eh'] },
  { ch: 'ㅞ', syl: '웨', rom: 'we', parts: 'ㅜㅔ', like: "the same 'we' as in 'wet'", m: ['oo', 'eh'] },
  { ch: 'ㅚ', syl: '외', rom: 'oe', parts: 'ㅗㅣ', like: "today also 'we', as in 'wet'", m: ['oh', 'eh'] },
  { ch: 'ㅟ', syl: '위', rom: 'wi', parts: 'ㅜㅣ', like: "like the 'wee' in 'week'", m: ['oo', 'ee'] },
  { ch: 'ㅢ', syl: '의', rom: 'ui', parts: 'ㅡㅣ', like: "ㅡ → ㅣ in one quick glide", m: ['eu', 'ee'] },
];
const BASIC = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'];
MOUTH.eh = [.96, .46];
const GROUP = ['THE EXTRA STROKE', 'THE W VOWELS', 'ONE SPECIAL VOWEL'];

// =====================================================================================
// chapter card at the head of each scene
// =====================================================================================
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 9 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) { const k = clamp(dp * 3) * (1 - eio(seg(t, b, b + .4)));
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); vowel('ㅘ', -70, -70, 140, { mono: P.red, th: 20 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12, fam: MIX }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 5 · HANGUL PART 4', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
// progress: eleven squares, learned ones in ink, the current one red
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 11; i++) { const k = back(seg(t, a + i * .03, a + .3 + i * .03)), s = 22 * k;
    rect(1420 + i * 32 + (22 - s) / 2, 74 + (22 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`VOWEL ${String(cur + 1).padStart(2, '0')} / 11`, 1420, 136, { size: 22, weight: 700, track: 5 }, p);
}
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
const koOf = (...k) => LKS(...k).find(l => l.voice === 'ko'), enOf = (...k) => LKS(...k).find(l => l.voice === 'en');
const partHl = (t, l, j, m) => { if (!l) return 0; const a = l.t0 + l.dur * j / m, b = l.t0 + l.dur * (j + 1) / m;
  return eo(seg(t, a - .12, a + .05)) * (1 - eio(seg(t, j < m - 1 ? b : b + .4, (j < m - 1 ? b : b + .4) + .15))); };
function sylCell(t, ch, v, x, y, S, a, h = 0) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); syl(ch, v, x, y, S, t, a);
}
// a vowel with the silent ㅇ in a cell
function blockCell(t, v, x, y, S, a, h = 0, o = {}) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); block(v, x, y, S, t, a, o);
}
// a vowel alone in a notebook cell
function vowelCell(t, v, x, y, S, a, o = {}) {
  if (t < a) return; if (o.h > 0) rect(x - 12, y - 12, S + 24, (S + 24) * eo(o.h), P.yel);
  rect(x, y, S, S, P.paper); cell(x, y, S, o.col || P.grey, !!o.dash); vowel(v, x + S * .1, y + S * .1, S * .8, { ...buildAt(t, a, v), mono: o.mono });
}
function wordBlocks(t, bl, x, y, S, a, gap = 16) { bl.forEach(([ch, v], j) => sylCell(t, ch, v, x + j * (S + gap), y, S, a + j * .25)); }
// A + B = C, three vowels in cells
function eqV(t, a, A, B, C, x, y, S, hs = [0, 0, 0]) {
  vowelCell(t, A, x, y, S, a, { h: hs[0] }); plus(x + S + S * .3, y + S / 2, S * .28, P.ink, seg(t, a + .4, a + .7));
  vowelCell(t, B, x + S * 1.6, y, S, a + .5, { h: hs[1] }); equals(x + S * 2.6 + S * .3, y + S / 2, S * .28, P.red, seg(t, a + 1, a + 1.3));
  if (t > a + 1.3) { rect(x + S * 3.2 - 10, y - 10, S + 20, S + 20, P.yel); if (hs[2] > 0) rect(x + S * 3.2 - 16, y - 16, S + 32, S + 32, P.red); vowelCell(t, C, x + S * 3.2, y, S, a + 1.3); }
}
// mouth that glides from one shape to another (f: 0→1)
function mouthG(x, y, s, m0, m1, f, p = 1) {
  if (p <= 0) return; const [w0, h0] = MOUTH[m0], [w1, h1] = MOUTH[m1], w = lerp(w0, w1, f), h = lerp(h0, h1, f), k = back(p, 1.2);
  g.fillStyle = P.yel; g.beginPath(); g.ellipse(x, y, (w * s / 2 + s * .12) * k, (h * s / 2 + s * .1) * k, 0, 0, TAU); g.fill();
  g.fillStyle = P.ink; g.beginPath(); g.ellipse(x, y, w * s / 2 * k, h * s / 2 * k, 0, 0, TAU); g.fill();
}
function check(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s * .5, y], [x - s * .15, y + s * .35], [x + s * .5, y - s * .4]].map((q, j) => j ? [lerp(x - s * .5, q[0], c), lerp(y, q[1], c)] : q), col, s * .16); }
function cross(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s / 2, y - s / 2], [lerp(x - s / 2, x + s / 2, c), lerp(y - s / 2, y + s / 2, c)]], col, s * .16);
  if (c > .5) line([[x + s / 2, y - s / 2], [lerp(x + s / 2, x - s / 2, (c - .5) * 2), lerp(y - s / 2, y + s / 2, (c - .5) * 2)]], col, s * .16); }

// =====================================================================================
// SCENE 1 · WELCOME (the hook first: 오 + 아 = 와)
// =====================================================================================
function scene1(t) {
  const L1 = sceneLines(1), out = L1[L1.length - 1].t0 + .6;
  const tl = T0('listen'), tm = T0('melt'), th = T0('hook'), tk = T0('known'), te = T0('eleven'), tg = T0('goal'), tp = T0('pen');
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  rise('LESSON 5', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('4', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  const hp = back(seg(t, th + .4, th + .9)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 300 * hp, 104, P.yel);
  rise('이중모음', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, th + .6, th + 1.2), seg(t, out + .2, out + .7));
  rise('= COMPOUND VOWELS', 470, 768, { size: 50, weight: 300, track: 6 }, seg(t, th + .9, th + 1.4), seg(t, out + .2, out + .7));
  // right page: 오 and 아 melt into 와; then the big ㅘ; known letters; the eleven; the goal; the pencil
  const l2 = LK('hook2'), lw = LK('hookwa');
  wipe(t, .4, th - .3, 1060, 120, 820, 760, () => {
    const p = eio(seg(t, tm + .3, tm + 1.3)), S = 240;
    if (p < 1) { blockCell(t, 'ㅗ', lerp(1090, 1350, p), 300, S, tl + .3, partHl(t, l2, 0, 2) * (1 - p));
      plus(1470, 420, 70 * (1 - p), P.ink, seg(t, tl + .8, tl + 1.1));
      blockCell(t, 'ㅏ', lerp(1610, 1350, p), 300, S, tl + .6, partHl(t, l2, 1, 2) * (1 - p)); }
    else blockCell(t, 'ㅘ', 1350, 300, S, tm + 1.3, hlOf(t, lw));
    rise('오 + 아', 1090, 660, { size: 56, weight: 700, fam: KR }, seg(t, l2.t0, l2.t0 + .4));
    rise('→ 와  WA', 1330, 660, { size: 56, weight: 700, fam: MIX, col: P.red }, seg(t, lw.t0, lw.t0 + .4));
    rise('SAY THEM FAST', 1090, 230, { size: 28, weight: 800, track: 5 }, seg(t, tm, tm + .5));
  });
  wipe(t, th - .3, tk - .3, 1060, 120, 820, 760, () => {
    const a = th + .1; rect(1180, 160, 520, 520, P.paper); cell(1180, 160, 520, P.grey);
    vowel('ㅘ', 1232, 212, 416, buildAt(t, a, 'ㅘ'));
    rise('TWO VOWELS · ONE LETTER', 1180, 760, { size: 30, weight: 800, track: 5 }, seg(t, a + 1, a + 1.5));
  });
  wipe(t, tk - .3, te - .3, 1060, 150, 820, 700, () => {
    ALL19.forEach((ch, i) => { const x = 1090 + (i % 10) * 76, y = 200 + ((i / 10) | 0) * 86, a = tk + .3 + i * .05;
      if (t > a) { cell(x, y, 64, P.tint, false); cons(ch, x + 8, y + 8, 48, { ...buildC(t, a, ch, .08), mono: P.grey }); } });
    BASIC.forEach((v, i) => { const x = 1090 + i * 76, y = 420, a = tk + 1.4 + i * .08;
      if (t > a) { cell(x, y, 64, P.tint, false); vowel(v, x + 8, y + 8, 48, { ...buildAt(t, a, v), mono: P.grey }); } });
    rise('19 CONSONANTS + 10 VOWELS', 1090, 590, { size: 28, weight: 800, track: 4 }, seg(t, tk + 1, tk + 1.5));
    check(1700, 560, 70, P.red, seg(t, tk + 3, tk + 3.6));
  });
  wipe(t, te - .3, tg - .3, 1060, 150, 820, 700, () => {
    VW.forEach((w, i) => { const x = 1090 + (i % 6) * 130, y = 220 + ((i / 6) | 0) * 160, a = te + .3 + i * .15;
      vowelCell(t, w.ch, x, y, 110, a); });
    rise('THE LAST 11 VOWELS', 1090, 620, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, te + 1.6, te + 2.1));
  });
  wipe(t, tg - .3, tp - .3, 1060, 150, 820, 700, () => {
    [[[['ㅅ', 'ㅏ'], ['ㄱ', 'ㅘ']], '사과', 'APPLE'], [[['ㄷ', 'ㅙ'], ['ㅈ', 'ㅣ']], '돼지', 'PIG'], [[['ㅇ', 'ㅢ'], ['ㅅ', 'ㅏ']], '의사', 'DOCTOR']].forEach(([bl, w, m], k) => {
      const y = 180 + k * 220, a = tg + 1.6 + k * .5; wordBlocks(t, bl, 1100, y, 170, a, 12);
      rise(w, 1490, y + 100, { size: 64, weight: 700, fam: KR }, seg(t, a + .4, a + .8)); rise(m, 1494, y + 150, { size: 28, weight: 800, track: 3, col: P.blue }, seg(t, a + .5, a + .9)); });
  });
  wipe(t, tp - .3, out, 1060, 120, 820, 760, () => {
    const a = tp + .2; rect(1120, 170, 560, 600, P.paper); cell(1120, 170, 560, P.grey);
    const gr = eio(seg(t, a + .2, a + 1.4)); vowel('ㅘ', 1176, 226, 448, { grow: gr, dot: [seg(t, a + 1.4, a + 2), seg(t, a + 1.8, a + 2.4)], mono: P.ink });
    const px = 1176 + 448 * lerp(.04, .6, gr), py = 226 + 448 * .74;
    g.save(); g.translate(px, py); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE EACH VOWEL AS YOU HEAR IT', 1120, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
}

// =====================================================================================
// SCENE 2 · TWO VOWELS IN ONE
// =====================================================================================
function scene2(t) {
  const s = SC(2), tb = T0('build'), ti = T0('addi'), tw = T0('addw'), tu = T0('addui'), th = T0('harmony'), tg = T0('groups'), out = s.t1 - .5;
  wipe(t, tb - .3, ti - .3, 0, 60, W, 900, () => {
    rise('THE TEN VOWELS YOU KNOW', 200, 230, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb, tb + .5));
    BASIC.forEach((v, i) => vowelCell(t, v, 200 + i * 152, 320, 128, tb + .3 + i * .12));
    rise('+ ONE MORE STROKE, OR TWO TOGETHER', 200, 600, { size: 44, weight: 300, track: 4 }, seg(t, tb + 2, tb + 2.5));
  });
  wipe(t, ti - .3, tw - .3, 0, 60, W, 900, () => {
    rise('ADD ONE MORE UPRIGHT STROKE', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, ti, ti + .5));
    eqV(t, ti + .3, 'ㅏ', 'ㅣ', 'ㅐ', 200, 270, 180); eqV(t, ti + 2.2, 'ㅓ', 'ㅣ', 'ㅔ', 200, 560, 180);
    rise('아 → 애', 1100, 380, { size: 70, weight: 700, fam: KR }, seg(t, ti + 2, ti + 2.4)); rise('a → ae', 1104, 440, { size: 36, weight: 500, col: P.blue }, seg(t, ti + 2.1, ti + 2.5));
    rise('어 → 에', 1100, 670, { size: 70, weight: 700, fam: KR }, seg(t, ti + 3.9, ti + 4.3)); rise('eo → e', 1104, 730, { size: 36, weight: 500, col: P.blue }, seg(t, ti + 4, ti + 4.4));
  });
  wipe(t, tw - .3, tu - .3, 0, 60, W, 900, () => {
    rise('ㅗ OR ㅜ FIRST = A "W" SOUND', 200, 200, { size: 30, weight: 800, track: 6, col: P.red, fam: MIX }, seg(t, tw, tw + .5));
    eqV(t, tw + .3, 'ㅗ', 'ㅏ', 'ㅘ', 200, 270, 180); eqV(t, tw + 2.6, 'ㅜ', 'ㅓ', 'ㅝ', 200, 560, 180);
    const lw = enOf('addw'); rise('오 + 아 = 와', 1100, 380, { size: 70, weight: 700, fam: KR }, seg(t, lw.t0 + lw.dur * .7, lw.t0 + lw.dur * .7 + .4));
    rise('o + a = wa', 1104, 440, { size: 36, weight: 500, col: P.blue }, seg(t, lw.t0 + lw.dur * .75, lw.t0 + lw.dur * .75 + .4));
    rise('우 + 어 = 워', 1100, 670, { size: 70, weight: 700, fam: KR }, seg(t, tw + 4.4, tw + 4.8)); rise('u + eo = wo', 1104, 730, { size: 36, weight: 500, col: P.blue }, seg(t, tw + 4.5, tw + 4.9));
  });
  wipe(t, tu - .3, th - .3, 0, 60, W, 900, () => {
    rise('AND ONE MORE', 200, 260, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tu, tu + .5));
    eqV(t, tu + .2, 'ㅡ', 'ㅣ', 'ㅢ', 200, 330, 240);
    rise('으 + 이 = 의', 200, 760, { size: 80, weight: 700, fam: KR }, seg(t, tu + 1.4, tu + 1.8)); rise('eu + i = ui', 760, 760, { size: 40, weight: 500, col: P.blue }, seg(t, tu + 1.6, tu + 2));
  });
  wipe(t, th - .3, tg - .3, 0, 60, W, 900, () => {
    rise('A TRICK FOR SPELLING', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, th, th + .5));
    const lh = enOf('harmony'), d = lh.dur;
    [[['ㅗ', 'ㅏ', 'ㅘ'], '오 + 아 = 와', 0, .1], [['ㅜ', 'ㅓ', 'ㅝ'], '우 + 어 = 워', 0, .32], [['ㅗ', 'ㅓ', null], '오 + 어', 1, .62]].forEach(([vs, label, bad, f], k) => {
      const x = 200 + k * 540, y = 300, a = lh.t0 + d * f;
      vowelCell(t, vs[0], x, y, 150, a); plus(x + 195, y + 75, 40, P.ink, seg(t, a + .3, a + .5)); vowelCell(t, vs[1], x + 240, y, 150, a + .3);
      rise(label, x, y + 260, { size: 52, weight: 700, fam: KR, col: bad ? P.grey : P.ink }, seg(t, a + .5, a + .9));
      if (bad) cross(x + 195, y + 75, 220, P.red, seg(t, a + .8, a + 1.4)); else check(x + 195, y + 380, 70, P.red, seg(t, a + .8, a + 1.4)); });
    rise('NEVER TOGETHER', 1280, 700, { size: 30, weight: 800, track: 5, col: P.red }, seg(t, lh.t0 + d * .75, lh.t0 + d * .75 + .4));
  });
  wipe(t, tg - .3, out, 0, 60, W, 900, () => {
    rise('THREE GROUPS', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tg, tg + .5));
    [[0, 4], [4, 10], [10, 11]].forEach(([i0, i1], k) => { const x = [200, 760, 1500][k], a = tg + .4 + k * .5, n = i1 - i0, w = k === 1 ? 640 : k === 0 ? 470 : 220;
      if (t < a) return; const p = back(seg(t, a, a + .4)); rect(x, 280, w * p, 360, k === 0 ? P.tint : k === 1 ? P.yel : P.tint);
      if (p < .95) return; rise(`GROUP ${k + 1}`, x + 24, 330, { size: 26, weight: 800, track: 5 }, seg(t, a + .2, a + .5));
      VW.slice(i0, i1).forEach((w2, j) => vowelCell(t, w2.ch, x + 24 + (j % (k === 1 ? 4 : 4)) * 106, 370 + ((j / 4) | 0) * 120, 96, a + .3 + j * .08));
      rise(GROUP[k], x + 24, 700, { size: 30, weight: 800, track: 3, fam: MIX }, seg(t, a + .4, a + .8)); });
  });
}

// =====================================================================================
// one screen per vowel (scenes 3, 4, 5)
// =====================================================================================
function vowelScreen(t, i) {
  const w = VW[i], tn = T0(['name', i]), tt = T0(['tip', i]), lm = LK(['model', i]), la = LK(['again', i]);
  const CX = 150, CY = 160, CS = 600;
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`COMPOUND VOWEL ${String(i + 1).padStart(2, '0')}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  vowel(w.ch, CX + CS * .1, CY + CS * .1, CS * .8, buildAt(t, tn, w.ch));
  rise(w.rom.toUpperCase(), 880, 360, { size: 180, weight: 800, track: -4 }, seg(t, tn + .2, tn + .7));
  rise(`${w.syl}  ·  ${w.rom}`, 886, 452, { size: 46, weight: 600, fam: MIX }, seg(t, tn + .4, tn + .9));
  rise(w.like, 886, 516, { size: 36, weight: 500, col: P.blue, fam: MIX }, seg(t, tt, tt + .5));
  const wr = measure(w.rom.toUpperCase(), 180, 800, SANS, -4);
  for (const l of [lm, la]) speaker(t, Math.min(880 + wr + 70, 1360), 300, l.t0, l.t0 + l.dur);
  const pp = back(seg(t, tn + 1.2, tn + 1.7)); if (pp > 0) { const s = 200 * pp; rect(1600 + (200 - s), 170, s, s, P.blue);
    if (pp > .9) text(w.ch, 1700, 272, { size: 150, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); rise('IN PRINT', 1600, 410, { size: 22, weight: 700, track: 6 }, seg(t, tn + 1.5, tn + 1.9)); }
  // the mouth glides from the first part to the second while the clip plays
  const mp = seg(t, tn + .8, tn + 1.3); let f = 1;
  for (const l of [lm, la]) { if (t < l.t0 || t > l.t0 + l.dur + .3) continue;
    if (l === lm && i >= 4) { const j = Math.min(2, Math.floor((t - l.t0) / l.dur * 3)), u = (t - l.t0) / l.dur * 3 - j; f = j === 0 ? 0 : j === 1 ? 1 : eio(seg(u, 0, .6)); }
    else f = eio(seg(t, l.t0, l.t0 + Math.min(.35, l.dur))); }
  if (w.m[0] === w.m[1]) f = 1;
  mouthG(1700, 520, 110, w.m[0], w.m[1], f, mp);
  // with the silent ㅇ
  const sa = lm.t0 - .9, sp = seg(t, sa, sa + .4);
  if (sp > 0) { rise('WITH ㅇ', 880, 588, { size: 22, weight: 700, track: 5, fam: MIX }, sp);
    const h = (i >= 4 ? partHl(t, lm, 2, 3) : hlOf(t, lm)) || hlOf(t, la); if (h > 0) rect(866, 606, 228, 228 * eo(h), P.yel);
    rect(880, 620, 200, 200, P.paper); cell(880, 620, 200, P.grey, false); block(w.ch, 880, 620, 200, t, sa);
    rise(`${w.syl}  ${w.rom}`, 880, 900, { size: 50, weight: 700, fam: MIX }, seg(t, lm.t0, lm.t0 + .4)); }
  // its two parts
  const ep = seg(t, tt + .2, tt + .6);
  if (ep > 0) { const x0 = 1180, y0 = 640, [A, B] = [...w.parts], hs = i >= 4 ? [0, 1, 2].map(j => partHl(t, lm, j, 3)) : [0, 0, 0];
    rise('TWO PARTS', x0, y0 - 16, { size: 22, weight: 700, track: 5, col: P.grey }, ep);
    for (let j = 0; j < 2; j++) if (hs[j] > 0) rect(x0 + j * 150 - 8, y0 - 8, 106, 106 * eo(hs[j]), P.yel);
    if (hs[2] > 0) rect(x0 + 300 - 8, y0 - 8, 106, 106 * eo(hs[2]), P.yel);
    vowel(A, x0, y0, 90, { grow: eo(ep), mono: P.ink }); plus(x0 + 120, y0 + 45, 30, P.ink, seg(t, tt + .4, tt + .8));
    vowel(B, x0 + 150, y0, 90, { grow: eo(seg(t, tt + .6, tt + 1)), mono: P.red }); equals(x0 + 270, y0 + 45, 28, P.ink, seg(t, tt + .8, tt + 1.2));
    vowel(w.ch, x0 + 300, y0, 90, { grow: eo(seg(t, tt + 1, tt + 1.6)) });
    rise(i >= 4 ? `${[...'오우으'][['ㅗ', 'ㅜ', 'ㅡ'].indexOf(A)]} → ${w.syl}` : 'ONE MORE STROKE', x0, y0 + 136, { size: 26, weight: 600, track: 1, fam: MIX }, seg(t, tt + 1, tt + 1.4)); }
  const pauses = [[lm.t0 + lm.dur + .15, la.t0 - .1]]; const nx = nextAfter(la); pauses.push([la.t0 + la.dur + .15, nx.t0 - .15]);
  for (const [a, bb] of pauses) countdown(t, 1690, 720, 64, a, bb);
  progress(t, i, tn - .5);
}
function whip(t, tb, drawOld, drawNew) {
  const p = eio(seg(t, tb - .35, tb + .35));
  if (p <= 0) { drawOld(); return; } if (p >= 1) { drawNew(); return; }
  g.save(); g.translate(-W * p, 0); drawOld(); g.restore();
  g.save(); g.translate(W * (1 - p), 0); drawNew(); g.restore();
  for (let k = 0; k < 3; k++) { const y = 300 + k * 190, x = W * (1.2 - p * 1.6) + k * 140; rect(x, y, 700, 4, P.grey); }
}
function vowelSequence(t, idx) {
  const starts = idx.map(i => T0(['name', i]) - .55);
  let k = starts.findIndex((s, j) => t < (starts[j + 1] ?? 1e9) && t >= s - .35); if (k < 0) k = 0;
  const tb = starts[k + 1];
  if (tb != null && t > tb - .35) { whip(t, tb, () => vowelScreen(t, idx[k]), () => vowelScreen(t, idx[k + 1])); return; }
  vowelScreen(t, idx[k]);
}
// sound-alikes: syllables joined by red = signs
function sameScreen(t, a, vs, label) {
  rise('SAME SOUND TODAY', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
  const n = vs.length, S = 280, gap = n === 2 ? 260 : 170, x0 = (W - (n * S + (n - 1) * gap)) / 2;
  vs.forEach((v, k) => { const x = x0 + k * (S + gap); blockCell(t, v, x, 320, S, a + .3 + k * .4);
    rise(VW.find(w => w.ch === v).rom, x + S / 2, 320 + S + 90, { size: 54, weight: 800, align: 'center', col: P.blue }, seg(t, a + .6 + k * .4, a + 1 + k * .4));
    if (k) equals(x - gap / 2, 320 + S / 2, 70, P.red, seg(t, a + .6 + k * .4, a + .9 + k * .4)); });
  rise(label, W / 2, 860, { size: 34, weight: 700, track: 3, align: 'center', fam: MIX }, seg(t, a + 2, a + 2.5));
}
function allRow(t, a, idx, key) {
  rise(`ALL ${idx.length} TOGETHER`, 200, 260, { size: 30, weight: 800, track: 5, col: P.red }, seg(t, a, a + .5));
  const n = idx.length, S = n > 4 ? 210 : 280, gap = n > 4 ? 46 : 80, x0 = (W - (n * S + (n - 1) * gap)) / 2;
  idx.forEach((i, k) => { const x = x0 + k * (S + gap), h = hlOf(t, LK([key, i]));
    blockCell(t, VW[i].ch, x, 330, S, a + .1 + k * .12, h);
    rise(VW[i].rom.toUpperCase(), x + S / 2, 330 + S + 100, { size: 50, weight: 800, align: 'center', col: h > .3 ? P.red : P.ink }, seg(t, a + .5 + k * .1, a + .9 + k * .1)); });
}
function groupIntro(t, a, k, idx) {
  rise(`GROUP ${k + 1}`, 200, 300, { size: 160, weight: 800, track: -4, col: P.blue }, seg(t, a, a + .5));
  rise(GROUP[k], 206, 380, { size: 50, weight: 300, track: 8, fam: MIX }, seg(t, a + .3, a + .8));
  idx.forEach((i, j) => vowelCell(t, VW[i].ch, 200 + j * 190, 480, 160, a + .6 + j * .15));
}
// =====================================================================================
// SCENE 3 · group 1: ㅐ ㅔ ㅒ ㅖ
// =====================================================================================
function scene3(t) {
  const tg = T0('g1'), t0 = T0(['name', 0]) - .55, ts = T0('same1') - .4, ta = T0('all4') - .4;
  stage(t, -1e9, t0, () => groupIntro(t, tg, 0, [0, 1, 2, 3]));
  stage(t, t0, ts, () => vowelSequence(t, [0, 1, 2, 3]));
  stage(t, ts, ta, () => { const a = ts + .4, h2 = enOf('same1'), b = h2.t0 + h2.dur * .55;
    rise('SAME SOUND TODAY', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    [[['ㅐ', 'ㅔ'], a + .3, '"E" AS IN "BED"'], [['ㅒ', 'ㅖ'], b, '"YE" AS IN "YES"']].forEach(([vs, aa, lab], k) => { const x0 = 200 + k * 820, S = 240;
      vs.forEach((v, j) => { const x = x0 + j * 400; blockCell(t, v, x, 330, S, aa + j * .4);
        rise(VW.find(w => w.ch === v).rom, x + S / 2, 330 + S + 90, { size: 54, weight: 800, align: 'center', col: P.blue }, seg(t, aa + .3 + j * .4, aa + .7 + j * .4)); });
      equals(x0 + 320, 450, 70, P.red, seg(t, aa + .7, aa + 1));
      rise(lab, x0, 800, { size: 34, weight: 700, track: 3 }, seg(t, aa + 1.2, aa + 1.7)); }); });
  stage(t, ta, 1e9, () => allRow(t, ta, [0, 1, 2, 3], 'all4'));
}
// =====================================================================================
// SCENE 4 · group 2: the w vowels
// =====================================================================================
function scene4(t) {
  const tg = T0('g2'), t0 = T0(['name', 4]) - .55, ts = T0('same2') - .4, ta = T0('all6') - .4;
  stage(t, -1e9, t0, () => groupIntro(t, tg, 1, [4, 5, 6, 7, 8, 9]));
  stage(t, t0, ts, () => vowelSequence(t, [4, 5, 6, 7, 8, 9]));
  stage(t, ts, ta, () => sameScreen(t, ts + .4, ['ㅙ', 'ㅞ', 'ㅚ'], 'ALL THREE SAY "WE" · ONLY THE SPELLING CHANGES'));
  stage(t, ta, 1e9, () => allRow(t, ta, [4, 5, 6, 7, 8, 9], 'all6'));
}
// =====================================================================================
// SCENE 5 · group 3: ㅢ, then same sound, different spelling (개 / 게)
// =====================================================================================
function icon(kind, x, y, s, p) {
  if (p <= 0) return; const k = back(p); g.save(); g.translate(x, y); g.scale(k * s, k * s);
  if (kind === 'dog') { for (const sx of [-1, 1]) { g.fillStyle = P.ink; g.beginPath(); g.ellipse(sx * 66, 4, 24, 52, sx * .35, 0, TAU); g.fill(); } disc(0, 0, 70, P.yel);
    disc(-26, -12, 9, P.ink); disc(26, -12, 9, P.ink); disc(0, 22, 14, P.ink); rect(-4, 30, 8, 18, P.ink); }
  else if (kind === 'crab') { g.fillStyle = P.red; g.beginPath(); g.ellipse(0, 10, 80, 50, 0, 0, TAU); g.fill();
    for (const sx of [-1, 1]) { wedge(sx * 100, -60, 34, sx > 0 ? Math.PI * .9 : -Math.PI * .1, sx > 0 ? Math.PI * 2.4 : Math.PI * 1.4, P.red);
      line([[sx * 60, -10], [sx * 92, -40]], P.red, 12); for (let j = 0; j < 3; j++) line([[sx * 60, 20 + j * 16], [sx * 110, 30 + j * 26]], P.red, 8); }
    disc(-22, -44, 10, P.ink); disc(22, -44, 10, P.ink); }
  g.restore();
}
function scene5(t) {
  const s = SC(5), tg = T0('g3'), t0 = T0(['name', 10]) - .55, th = T0('hui') - .4, tl = T0('alike') - .4;
  stage(t, -1e9, t0, () => { groupIntro(t, tg, 2, [10]); rise('A SPECIAL ONE', 420, 600, { size: 40, weight: 800, track: 5, col: P.red }, seg(t, tg + 1.5, tg + 2)); });
  stage(t, t0, th, () => vowelScreen(t, 10));
  stage(t, th, tl, () => { const a = th + .4, lk = koOf('hui');
    rise('AFTER A CONSONANT', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    sylCell(t, 'ㅎ', 'ㅢ', 260, 320, 320, a + .3, hlOf(t, lk));
    arrow(700, 480, 900, 480, P.ink, eio(seg(t, a + 2.2, a + 2.7)));
    rise('[히]', 960, 540, { size: 150, weight: 700, fam: KR, col: P.red }, seg(t, a + 2.6, a + 3.1));
    rise('희 is said hi', 260, 760, { size: 50, weight: 700, fam: MIX }, seg(t, lk.t0, lk.t0 + .4));
    rise('AT THE START OF A WORD: 의 = UI', 260, 840, { size: 28, weight: 700, track: 4, fam: MIX, col: P.blue }, seg(t, lk.t0 + .5, lk.t0 + 1)); });
  stage(t, tl, 1e9, () => { const a = tl + .4;
    rise('SAME SOUND · DIFFERENT SPELLING', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    [['ㅐ', 'gae', 'DOG', 'dog'], ['ㅔ', 'ge', 'CRAB', 'crab']].forEach(([v, rom, mean, ic], k) => {
      const le = enOf(['alike', k]), lk = koOf(['alike', k]), x = 240 + k * 760, y = 290, S = 280; if (t < le.t0 - .3) return;
      sylCell(t, 'ㄱ', v, x, y, S, le.t0 - .2, hlOf(t, lk));
      rise(['개', '게'][k], x, y + S + 110, { size: 84, weight: 700, fam: KR }, seg(t, le.t0, le.t0 + .4));
      rise(rom, x + 110, y + S + 108, { size: 40, weight: 500, col: P.grey }, seg(t, le.t0 + .2, le.t0 + .6));
      rise(mean, x, y + S + 180, { size: 44, weight: 800, track: 2, col: P.blue }, seg(t, le.t0 + .6, le.t0 + 1));
      icon(ic, x + S + 190, y + 150, 1, seg(t, le.t0 + .7, le.t0 + 1.2)); });
    const l3 = enOf(['alike', 2]); if (t > l3.t0 - .2) { rect(240, 860, 1440 * eio(seg(t, l3.t0, l3.t0 + .6)), 10, P.yel); }
  });
}

// =====================================================================================
// SCENE 6 · real words: read first, then listen
// =====================================================================================
const WORDS = [['사과', 'sagwa', 'apple', [['ㅅ', 'ㅏ'], ['ㄱ', 'ㅘ']]], ['돼지', 'dwaeji', 'pig', [['ㄷ', 'ㅙ'], ['ㅈ', 'ㅣ']]], ['회사', 'hoesa', 'company', [['ㅎ', 'ㅚ'], ['ㅅ', 'ㅏ']]],
  ['뭐', 'mwo', 'what?', [['ㅁ', 'ㅝ']]], ['귀', 'gwi', 'ear', [['ㄱ', 'ㅟ']]], ['의사', 'uisa', 'doctor', [['ㅇ', 'ㅢ'], ['ㅅ', 'ㅏ']]],
  ['시계', 'sigye', 'clock', [['ㅅ', 'ㅣ'], ['ㄱ', 'ㅖ']]], ['얘기', 'yaegi', 'story', [['ㅇ', 'ㅒ'], ['ㄱ', 'ㅣ']]], ['웨이터', 'weiteo', 'waiter', [['ㅇ', 'ㅞ'], ['ㅇ', 'ㅣ'], ['ㅌ', 'ㅓ']]]];
function scene6(t) {
  const tw = T0('words');
  rise('READ IT FIRST, THEN LISTEN', 160, 150, { size: 28, weight: 800, track: 5 }, seg(t, tw, tw + .5));
  WORDS.forEach(([w, rom, mean, bl], k) => {
    const lk = koOf(['word', w]), le = enOf(['word', w]), x = 160 + (k % 3) * 560, y = 210 + ((k / 3) | 0) * 250, a = lk.t0 - lk.lead, S = 110;
    if (t < a - .2) return;
    const cur = t < le.t0 + le.dur + .6, h = eo(seg(t, a - .2, a + .1)) * (cur ? 1 : 1 - eio(seg(t, le.t0 + le.dur + .4, le.t0 + le.dur + .8)));
    if (h > 0) rect(x - 16, y - 16, 520, 222 * eo(h), P.yel);
    rect(x, y, 488, 190, P.paper);
    wordBlocks(t, bl, x + 14, y + 14, S, a, 10);
    text(w, x + 14, y + 178, { size: 50, weight: 700, fam: KR });
    rise(rom, x + 14 + measure(w, 50, 700, KR) + 16, y + 176, { size: 36, weight: 800, col: P.red }, seg(t, lk.t0, lk.t0 + .3));
    rise(mean.toUpperCase(), bl.length > 2 ? x + 430 : x + 380, y + 70, { size: bl.length > 2 ? 24 : 28, weight: 800, track: 2, col: P.blue, align: 'center' }, seg(t, le.t0, le.t0 + .4));
    countdown(t, x + 440, y + 140, 34, a + .2, lk.t0 - .1, '');
  });
}

// =====================================================================================
// SCENE 7 · practice grid: the three groups in rows
// =====================================================================================
function scene7(t) {
  const s = SC(7), tr = T0('rules'), S = 132, GX = 226, x0 = 470, ys = [200, 430, 660];
  rise('SAY IT FIRST', 160, 130, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', 160 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 130, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  ['GROUP 1', 'GROUP 2', 'GROUP 3'].forEach((k, r) => rise(k, 160, ys[r] + 90, { size: 30, weight: 800, track: 3, col: r === 1 ? P.red : P.ink }, seg(t, tr + .5 + r * .2, tr + .9 + r * .2)));
  VW.forEach((w, i) => { const l = LK(['quiz', i]), r = i < 4 ? 0 : i < 10 ? 1 : 2, c = i < 4 ? i : i < 10 ? i - 4 : 0, x = x0 + c * GX, y = ys[r], a = s.t0 + 4 + i * .08;
    const h = eo(seg(t, l.t0 - l.lead, l.t0 - l.lead + .3)) * (1 - eio(seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7)));
    blockCell(t, w.ch, x, y, S, a, h);
    rise(w.rom.toUpperCase(), x + S + 10, y + S - 8, { size: 28, weight: 800, col: t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 4, y + 4, 30, l.t0 - l.lead + .2, l.t0 - .1, ''); });
}

// =====================================================================================
// SCENE 8 · mini quiz
// =====================================================================================
const QUIZ = [{ q: 'Which one did you hear?', opts: ['ㅘ', 'ㅝ', 'ㅟ'], ans: 1 }, { q: 'Which one is it?', opts: ['ㅚ', 'ㅟ', 'ㅢ'], ans: 2 },
  { q: "Which word means 'apple'?", words: ['사과', '시계', '회사'], ans: 0 }, { q: "Which word means 'ear'?", words: ['뭐', '개', '귀'], ans: 2 }];
function scene8(t) {
  const s = SC(8);
  for (let q = 0; q < 4; q++) {
    const la = LK(['ask', q]), lp = LK(['play', q]), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4, Q8 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 300, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q8.q, 296, 270, { size: 72, weight: 800, track: -1 }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1250, 230, lp.t0, lp.t0 + lp.dur);
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const x = 300 + k * 420, y = 360, S = 260, ok = k === Q8.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, S + 32, (S + 32) * eo(rv), P.yel);
        rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
        const dim = rv > .5 && !ok;
        if (Q8.opts) block(Q8.opts[k], x, y, S, 1e9, -1e9, { mono: dim ? P.tint : null });
        else text(Q8.words[k], x + S / 2, y + S / 2 + 4, { size: Q8.words[k].length > 1 ? 96 : 140, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        rise('ABC'[k], x + S / 2, y + S + 70, { size: 44, weight: 800, align: 'center', col: dim ? P.grey : P.ink }, ap);
        if (ok && rv > 0) { const c = eio(seg(t, ln.t0 + .2, ln.t0 + .6)); line([[x + S - 60, y + S - 30], [x + S - 30, y + S]].map((p, j) => j ? [lerp(x + S - 60, p[0], c), lerp(y + S - 30, p[1], c)] : p), P.red, 12);
          if (c >= 1) line([[x + S - 30, y + S], [x + S + 30, y + S - 90].map((v, j) => lerp([x + S - 30, y + S][j], v, eio(seg(t, ln.t0 + .6, ln.t0 + .9))))], P.red, 12); }
      });
      const c0 = lp ? lp.t0 + lp.dur + .15 : la.t0 + la.dur + .15;
      countdown(t, 1700, 490, 76, c0, ln.t0 - .1, 'THINK');
      for (let k = 0; k < 4; k++) { const done = k < q || (k === q && t > ln.t0); disc(1560 + k * 60, 160, 20, done ? P.red : P.tint); }
    });
  }
}

// =====================================================================================
// SCENE 9 · ending, and the end screen
// =====================================================================================
const ALL19 = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ'];
const ALL21 = [...BASIC, ...VW.map(w => w.ch)];
function scene9(t) {
  const s = SC(9), Ls = sceneLines(9), tn = T0('next'), a = s.t0 + 2.6;
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('40', 120, 600, { size: 420, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('LETTERS: 19 + 21', 140, 700, { size: 32, weight: 700, track: 6 }, seg(t, a + .4, a + .9));
    rise('THE WHOLE ALPHABET', 140, 750, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, a + .6, a + 1.1));
    ALL21.forEach((ch, i) => { const x = 820 + (i % 7) * 140, y = 110 + ((i / 7) | 0) * 140, aa = a + .3 + i * .08, nw = i >= 10;
      if (t < aa) return; if (nw) rect(x - 6, y - 6, 112, 112, P.yel); cell(x, y, 100, P.tint, false); vowel(ch, x + 12, y + 12, 76, buildAt(t, aa, ch)); });
    const pd = Ls[1].t0;
    [['ㅗ', 'ㅏ', 'ㅘ'], ['ㅜ', 'ㅓ', 'ㅝ']].forEach((e, k) => { const y = 560 + k * 150; if (t < pd + .3 + k * .6) return;
      rise(`${e[0]} + ${e[1]} = ${e[2]}`, 830, y + 100, { size: 80, weight: 700, fam: KR }, seg(t, pd + .3 + k * .6, pd + .7 + k * .6));
      check(1330, y + 70, 60, P.red, seg(t, pd + .8 + k * .6, pd + 1.3 + k * .6)); });
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 6', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('FINAL CONSONANTS', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    ['받', '침'].forEach((c, k) => { const p = back(seg(t, tn + .8 + k * .15, tn + 1.2 + k * .15)), x = 160 + k * 220, y = 430, S = 180 * p;
      rect(x + (180 - S) / 2, y + (180 - S) / 2, S, S, P.yel); if (p > .9) text(c, x + 90, y + 96, { size: 110, weight: 700, fam: KR, align: 'center', base: 'middle' }); });
    rise('= BATCHIM', 640, 550, { size: 60, weight: 300, track: 6 }, seg(t, tn + 1.4, tn + 1.9));
    rise('READ WORDS LIKE 한국 · KOREA', 160, 700, { size: 30, weight: 700, track: 4, fam: MIX }, seg(t, tn + 2.6, tn + 3.1));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 430, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 488, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  ['ㅐ', 'ㅔ', 'ㅘ', 'ㅝ', 'ㅟ', 'ㅢ'].forEach((v, i) => vowel(v, 150 + i * 160, 150, 120, buildAt(t, a + .2 + i * .1, v)));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 6 – FINAL CONSONANTS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 6 – FINAL CONSONANTS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1600, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 감사합니다', 160, 940, { size: 30, weight: 700, fam: MIX, track: 4 }, seg(t, a + 2.4, a + 2.9));
}
