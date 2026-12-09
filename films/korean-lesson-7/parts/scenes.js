// =====================================================================================
// Lesson 7 · reading practice and linking (연음). The key picture: a word written in syllable cells (WRITTEN) above the same
// word as it is said (SAID); the red final consonant lifts out of its cell and drops into the empty ㅇ seat of the next one.
// =====================================================================================
const SEVEN = ['ㅇ', 'ㅁ', 'ㄱ', 'ㅅ', 'ㄴ', 'ㅎ', 'ㅂ'];
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 8 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) { const k = clamp(dp * 3) * (1 - eio(seg(t, b, b + .4)));
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); cons(SEVEN[(n - 1) % 7], -70, -70, 140, { mono: P.red, th: 20 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12, fam: MIX }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 7 · READING PRACTICE', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 7; i++) { const k = back(seg(t, a + i * .03, a + .3 + i * .03)), s = 22 * k;
    rect(1580 + i * 32 + (22 - s) / 2, 74 + (22 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`SOUND ${cur + 1} / 7`, 1580, 136, { size: 22, weight: 700, track: 5 }, p);
}
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
const koOf = (...k) => LKS(...k).find(l => l.voice === 'ko'), enOf = (...k) => LKS(...k).find(l => l.voice === 'en');
// a syllable in a notebook cell, highlighted (yellow) while it is heard
function sCell(t, c, x, y, S, a, h = 0, o = {}) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, o.cellCol || P.grey, !!o.dash); syl3(c, x, y, S, t, a, o);
}
// a consonant alone in a notebook cell
function cCell(t, ch, x, y, S, a, o = {}) {
  if (t < a) return; if (o.h > 0) rect(x - 12, y - 12, S + 24, (S + 24) * eo(o.h), P.yel);
  rect(x, y, S, S, o.fill || P.paper); cell(x, y, S, o.col || P.grey, false); cons(ch, x + S * .12, y + S * .12, S * .76, { ...buildC(t, a, ch, o.sd || .2), mono: o.mono });
}
function vCell(t, v, x, y, S, a, o = {}) {
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); vowel(v, x + S * .1, y + S * .1, S * .8, { ...buildAt(t, a, v), mono: o.mono });
}
function check(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s * .5, y], [x - s * .15, y + s * .35], [x + s * .5, y - s * .4]].map((q, j) => j ? [lerp(x - s * .5, q[0], c), lerp(y, q[1], c)] : q), col, s * .16); }
function cross(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s / 2, y - s / 2], [lerp(x - s / 2, x + s / 2, c), lerp(y - s / 2, y + s / 2, c)]], col, s * .16);
  if (c > .5) line([[x + s / 2, y - s / 2], [lerp(x + s / 2, x - s / 2, (c - .5) * 2), lerp(y - s / 2, y + s / 2, (c - .5) * 2)]], col, s * .16); }
// the sound of a syllable as a row of bars: the vowel, then either a steady hum to the end, or a hard stop (a red wall, no puff)
function wave(t, x, y, w, h, hum, a, d, p = 1) {
  if (p <= 0) return; const n = 44, bw = w / n, f = clamp((t - a) / Math.max(.4, d)), cut = .5;
  for (let k = 0; k < n; k++) { const u = k / n; if (u > (t < a ? 1 : f) && t >= a) break;
    let amp = u < cut ? Math.sin(Math.PI * u / cut * .5 + .3) * (.75 + .25 * Math.sin(k * 1.7)) : hum ? .38 + .08 * Math.sin(k * 2.3) : 0;
    if (amp <= 0) continue; const hh = h * amp * eo(p); rect(x + k * bw + 2, y - hh / 2, bw - 4, hh, u < cut ? P.ink : P.blue); }
  if (!hum) { const wp = t < a ? 1 : seg(f, cut, cut + .05); if (wp > 0) rect(x + w * cut + 4, y - h * .55 * wp, 12, h * 1.1 * wp, P.red); }
}
const kr = (s, x, y, size, col = P.ink, align = 'left', weight = 700) => text(s, x, y, { size, weight, fam: KR, col, align });
const rkr = (s, x, y, size, p, q = 0, col = P.ink, align = 'left') => rise(s, x, y, { size, weight: 700, fam: KR, col, align }, p, q);
const fade = (t, a, b, d = .4) => eo(seg(t, a, a + d)) * (1 - eio(seg(t, b - d, b)));
// absolute rectangle of a part of a syllable cell: 'c' the first consonant, 'b' the batchim
function partRect(c, x, y, S, which) {
  const [, v, b] = decomp(c), L = b ? layout3(v) : layout(v), r = which === 'b' ? (b === 'ㅇ' ? [.3, .6, .4, .4] : L.b) : L.c;
  return [x + r[0] * S, y + r[1] * S, r[2] * S, r[3] * S];
}
// ---------- the linking panel ----------
// it: { w: written, said, rom (hyphenated, as said), mean, j: the syllable whose batchim moves, move: the letter that moves (null: none),
//       drop: a letter that goes silent (ㅎ), stay: ㅇ stays (no move) }. a/b: panel on/off, tm: the moment the letter moves, lk: the Korean clip
function linkPanel(t, it, a, b, tm, lk, o = {}) {
  const S = o.S || 210, gap = 22, n = [...it.w].length, x0 = o.x || 170, yW = o.yW || 200, yS = o.yS || 560, th = S * .075;
  wipe(t, a, b, 0, 0, W, 900, () => {
    rise('WRITTEN', x0, yW - 26, { size: 26, weight: 800, track: 6 }, seg(t, a + .1, a + .5));
    [...it.w].forEach((c, k) => { const x = x0 + k * (S + gap), ap = o.fast ? a - 3 : a + .15 + k * .25;
      if (t < ap) return; rect(x, yW, S, S, P.paper); cell(x, yW, S, P.grey, false);
      const isSeat = !it.stay && it.j != null && k === it.j + 1, mv = it.j != null && k === it.j;
      syl3(c, x, yW, S, t, ap, { tb: ap + .5, ccol: isSeat ? P.blue : null, bcol: mv ? P.red : P.ink, nobot: mv && it.move && t >= tm + .05 && false });
      if (isSeat) rise('EMPTY SEAT', x + S / 2, yW + S + 44, { size: 22, weight: 800, track: 3, col: P.blue, align: 'center' }, seg(t, tm - .9, tm - .5), seg(t, b - .4, b));
      if (mv && it.drop) { const [rx, ry, rw, rh] = partRect(c, x, yW, S, 'b'), half = it.move ? .5 : 0; cross(rx + rw * (half ? .75 : .5), ry + rh / 2, rh * .9, P.red, seg(t, tm - .2, tm + .3)); }
      if (mv && it.stay) { const [rx, ry, rw, rh] = partRect(c, x, yW, S, 'b'), p = eo(seg(t, tm - .2, tm + .3)); if (p > 0) line([[rx - 8, ry - 6], [rx + rw + 8, ry - 6], [rx + rw + 8, ry + rh + 6], [rx - 8, ry + rh + 6], [rx - 8, ry - 6]], P.blue, 6 * p); }
    });
    rise(o.wroteLab || it.w, x0 + n * (S + gap) + 30, yW + S * .62, { size: 60, weight: 700, fam: KR, col: P.grey }, seg(t, a + .6, a + 1.0));
    // the said row
    const sp = seg(t, tm - .5, tm);
    if (sp > 0) {
      rise('SAID', x0, yS - 26, { size: 26, weight: 800, track: 6, col: P.red }, sp);
      [...it.said].forEach((c, k) => { const x = x0 + k * (S + gap), ap = tm - .5 + k * .12; if (t < ap) return;
        rect(x, yS, S, S, P.paper); cell(x, yS, S, P.red, false);
        const land = it.j != null && it.move && k === it.j + 1, arrived = t >= tm + .55;
        syl3(c, x, yS, S, 1e9, -1e9, { tb: -1e9, ccol: land ? P.red : (it.stay && k === it.j ? null : null), noc: land && !arrived, bcol: it.stay && k === it.j ? P.blue : P.ink });
      });
      rise(`[${it.said}]`, x0 + n * (S + gap) + 30, yS + S * .62, { size: 60, weight: 700, fam: KR, col: P.red }, seg(t, tm + .5, tm + .9));
    }
    // the flying letter: from the batchim of syllable j (written) to the first-consonant seat of syllable j + 1 (said)
    if (it.move && t >= tm && t < tm + .7) {
      const m = eio(seg(t, tm, tm + .55)), src = partRect([...it.w][it.j], x0 + it.j * (S + gap), yW, S, 'b'), dst = partRect([...it.said][it.j + 1], x0 + (it.j + 1) * (S + gap), yS, S, 'c');
      if (it.w[it.j] && decomp(it.w[it.j])[2] === 'ㄶ') { src[2] *= .5; }
      const r = src.map((v, i) => lerp(v, dst[i], m)); r[1] -= Math.sin(Math.PI * m) * 120;
      cons(it.move, 0, 0, 1, { reg: r, th, mono: P.red });
    }
    if (it.move && t >= tm - .1) { const xs = x0 + it.j * (S + gap) + S * .5, xd = x0 + (it.j + 1) * (S + gap) + S * .3;
      const p = seg(t, tm - .1, tm + .5); if (p > 0) { g.save(); g.globalAlpha = .9; arrow(xs, yW + S + 18, lerp(xs, xd, eio(p)), lerp(yW + S + 18, yS - 70, eio(p)), P.red, 1); g.restore(); } }
    // right column: how it sounds, what it means
    const xr = o.xr || 1240;
    if (lk) speaker(t, xr + 30, yW + 40, lk.t0, lk.t0 + lk.dur);
    rise(it.rom.toUpperCase(), xr, yS + 110, { size: 64, weight: 800, track: 2, col: P.red }, seg(t, tm + .6, tm + 1.0));
    rise(it.mean.toUpperCase(), xr, yS + 180, { size: 34, weight: 700, track: 4, col: P.blue }, seg(t, a + .8, a + 1.2));
    if (o.note) rise(o.note, xr + 100, yW + 52, { size: 30, weight: 800, track: 3, fam: MIX }, seg(t, a + .9, a + 1.3));
  });
}
const LINK = [
  { w: '음악', said: '으막', rom: 'eu-mak', mean: 'music', j: 0, move: 'ㅁ' },
  { w: '한국어', said: '한구거', rom: 'han-gu-geo', mean: 'the Korean language', j: 1, move: 'ㄱ' },
  { w: '직업', said: '지겁', rom: 'ji-geop', mean: 'job', j: 0, move: 'ㄱ' },
  { w: '단어', said: '다너', rom: 'da-neo', mean: 'word', j: 0, move: 'ㄴ' },
];
const L3 = { osi: { w: '옷이', said: '오시', rom: 'o-si', mean: 'the clothes', j: 0, move: 'ㅅ' }, kkochi: { w: '꽃이', said: '꼬치', rom: 'kko-chi', mean: 'the flower', j: 0, move: 'ㅊ' },
  iss: { w: '있어요', said: '이써요', rom: 'i-sseo-yo', mean: 'there is', j: 0, move: 'ㅆ' }, meog: { w: '먹어요', said: '머거요', rom: 'meo-geo-yo', mean: 'I eat', j: 0, move: 'ㄱ' } };
const L4 = { cat: { w: '고양이', said: '고양이', rom: 'go-yang-i', mean: 'cat', j: 1, stay: 1 }, eng: { w: '영어', said: '영어', rom: 'yeong-eo', mean: 'English', j: 0, stay: 1 },
  joa: { w: '좋아요', said: '조아요', rom: 'jo-a-yo', mean: "it's good", j: 0, drop: 'ㅎ' }, mani: { w: '많이', said: '마니', rom: 'ma-ni', mean: 'a lot', j: 0, move: 'ㄴ', drop: 'ㅎ' } };

// =====================================================================================
// SCENE 1 · WELCOME (the hook: 음악 is said [으막])
// =====================================================================================
function scene1(t) {
  const L1 = sceneLines(1), out = T0('known') - .3, tl = T0('look'), lk = LK('hko'), ts = T0('slide'), tk = T0('known'), tg = T0('goal'), tg2 = T0('goal2'), end = SC(1).t1 - .3;
  // the hook: the word, then how it is said
  linkPanel(t, { ...LINK[0] }, .1, out, ts + .9, lk, { S: 230, yW: 190, yS: 560, xr: 1150 });
  const sp = T0('spell'); if (t < out) { rise('EUM', 170 + 115, 190 + 230 + 64, { size: 40, weight: 800, align: 'center', col: P.blue, track: 4 }, seg(t, sp, sp + .3), seg(t, ts - .3, ts));
    rise('AK', 170 + 252 + 115, 190 + 230 + 64, { size: 40, weight: 800, align: 'center', col: P.blue, track: 4 }, seg(t, sp + .6, sp + .9), seg(t, ts - .3, ts)); }
  // the title card
  wipe(t, out, end, 0, 0, W, 900, () => {
    cline(150, 300, 1000, 300, t, out + .1, end - .3); cline(150, 530, 1000, 530, t, out + .2, end - .25); cline(150, 150, 150, 860, t, out, end - .35);
    const ys = back(seg(t, out + .3, out + .8)); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
    rise('LESSON 7', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, out + .5, out + 1.0));
    rise('LEARN KOREAN FROM ZERO', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, out + .8, out + 1.3));
    rise('READING', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, out + 1.0, out + 1.6));
    rise('PRACTICE', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, out + 1.3, out + 1.9));
    const hp = back(seg(t, tg + .4, tg + .9)); if (hp > 0) rect(146, 690, 230 * hp, 104, P.yel);
    rkr('연음', 166, 770, 76, seg(t, tg + .6, tg + 1.2));
    rise('= LINKING', 400, 768, { size: 50, weight: 300, track: 6 }, seg(t, tg + .9, tg + 1.4));
    // right: 1 rule + 30 words, then the two goal words
    rise('1', 1150, 400, { size: 300, weight: 800, col: P.red }, seg(t, tg + .3, tg + .8));
    rise('SOUND RULE', 1330, 230, { size: 40, weight: 700, track: 6 }, seg(t, tg + .5, tg + 1.0));
    rise('30', 1150, 760, { size: 300, weight: 800, col: P.blue, track: -10 }, seg(t, tg + 2.6, tg + 3.1));
    rise('REAL WORDS', 1540, 680, { size: 40, weight: 700, track: 6 }, seg(t, tg + 2.8, tg + 3.3));
    [['한국어', '[한구거]'], ['일요일', '[이료일]']].forEach(([w, s], k) => { const a = tg2 + 1.6 + k * .9, y = 330 + k * 80;
      rkr(w, 1330, y, 54, seg(t, a, a + .4)); rkr(s, 1560, y, 54, seg(t, a + .3, a + .7), 0, P.red); });
  });
}

// =====================================================================================
// SCENE 2 · THE EMPTY SEAT (the rule, then four words)
// =====================================================================================
function seatDemo(t, a, b) {
  const tr = T0('rule'), tw = T0('write');
  wipe(t, a, b, 0, 0, W, 900, () => {
    // the silent ㅇ: a seat
    const S = 300, x = 200, y = 220;
    rect(x, y, S, S, P.paper); cell(x, y, S, P.grey); syl3('아', x, y, S, t, a + .3, { ccol: P.blue });
    rise('ㅇ AT THE START = SILENT', x, y + S + 70, { size: 34, weight: 800, track: 3, fam: MIX }, seg(t, a + 1.0, a + 1.5));
    rise('IT JUST HOLDS THE SEAT', x, y + S + 120, { size: 30, weight: 500, track: 3, col: P.blue }, seg(t, a + 1.6, a + 2.1));
    // the rule as an equation: (syllable + batchim) + (ㅇ + vowel) → the batchim takes the seat
    const xe = 760; rise('RULE', xe, 200, { size: 28, weight: 800, track: 6, col: P.red }, seg(t, tr, tr + .4));
    const S2 = 170;
    [['악', xe, 'b'], ['아', xe + 380, 'c']].forEach(([c, xx], k) => { if (t < tr + .3 + k * .4) return; rect(xx, 250, S2, S2, P.paper); cell(xx, 250, S2, P.grey, false);
      syl3(c === '악' ? '각' : c, xx, 250, S2, t, tr + .3 + k * .4, { tb: tr + .9, ccol: k ? P.blue : null }); });
    plus(xe + 275, 335, 60, P.ink, seg(t, tr + .6, tr + 1.0));
    rise('ENDS IN A CONSONANT', xe, 470, { size: 22, weight: 800, track: 2 }, seg(t, tr + 1.0, tr + 1.4));
    rise('STARTS WITH SILENT ㅇ', xe + 380, 470, { size: 22, weight: 800, track: 2, col: P.blue, fam: MIX }, seg(t, tr + 1.4, tr + 1.8));
    const mv = tr + 3.4, m = eio(seg(t, mv, mv + .7));
    if (t >= mv) { const r0 = [xe + .16 * S2, 250 + .64 * S2, .68 * S2, .32 * S2], r1 = [xe + 380 + .02 * S2, 250 + .16 * S2, .5 * S2, .68 * S2];
      const r = r0.map((v, i) => lerp(v, r1[i], m)); r[1] -= Math.sin(Math.PI * m) * 110; if (m < 1) cons('ㄱ', 0, 0, 1, { reg: r, th: S2 * .075, mono: P.red }); }
    equals(xe + 640, 335, 60, P.ink, seg(t, mv + .6, mv + 1.0));
    if (t > mv + .8) { [['가', 0], ['가', 1]].forEach(([c, k]) => { const xx = xe + 720 + k * (S2 * .62 + 10), s2 = S2 * .62; rect(xx, 280, s2, s2, P.paper); cell(xx, 280, s2, P.red, false);
      syl3(k ? '가' : '아', xx, 280, s2, 1e9, -1e9, { ccol: k ? P.red : null }); }); }
    rise('THE CONSONANT MOVES INTO THE EMPTY SEAT', xe, 580, { size: 34, weight: 800, track: 2, col: P.red }, seg(t, mv + 1.0, mv + 1.5));
    rise('WRITTEN THE SAME · SAID SMOOTHLY', xe, 660, { size: 34, weight: 300, track: 4 }, seg(t, tw, tw + .5));
  });
}
function scene2(t) {
  const s = SC(2), a0 = s.t0 + 3.6, l0 = enOf(['link', 0]);
  seatDemo(t, a0, l0.t0 - .5);
  LINK.forEach((it, i) => { const le = enOf(['link', i]), lk = koOf(['linkko', i]), a = le.t0 - .5, b = i < 3 ? enOf(['link', i + 1]).t0 - .5 : s.t1 - .3;
    linkPanel(t, it, a, b, le.t0 + Math.min(1.6, le.dur * .45), lk, { note: `${i + 1} / 4` }); });
}

// =====================================================================================
// SCENE 3 · THE HIDDEN SOUND COMES BACK (옷 → 옷이 [오시], 꽃이 [꼬치], 있어요, 먹어요)
// =====================================================================================
function solo(t, c, rom, mean, note, a, b, lk) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    const S = 380, x = 220, y = 200; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey); syl3(c, x, y, S, t, a + .2, { tb: a + .8 });
    rise(note, 760, 300, { size: 44, weight: 800, track: 2, fam: MIX }, seg(t, a + .8, a + 1.3));
    rise(rom, 760, 470, { size: 120, weight: 800, col: P.red }, seg(t, a + 1.1, a + 1.6));
    rise(mean, 760, 550, { size: 36, weight: 700, track: 5, col: P.blue }, seg(t, a + 1.3, a + 1.8));
    wave(t, 1260, 430, 420, 120, 0, lk.t0, lk.dur, seg(t, lk.t0 - .2, lk.t0));
    if (lk) speaker(t, 1700, 260, lk.t0, lk.t0 + lk.dur);
  });
}
function scene3(t) {
  const s = SC(3), tot = T0('ot'), tos = T0('osi'), tk = T0('kkot'), lkk = LK('kkotko'), tkc = LK('kkochiko'), ti = T0('iss'), tm = T0('meog');
  solo(t, '옷', 'OT', 'CLOTHES', 'ㅅ AT THE BOTTOM SAYS  T', tot - .4, tos - .4, LK('otko'));
  linkPanel(t, L3.osi, tos - .4, tk - .4, tos + LK('osi').dur * .62, LK('osiko'), { note: "ㅅ GETS ITS 'S' BACK" });
  solo(t, '꽃', 'KKOT', 'FLOWER', 'ㅊ AT THE BOTTOM SAYS  T', tk - .4, lkk.t0 + lkk.dur + .35, lkk);
  linkPanel(t, L3.kkochi, lkk.t0 + lkk.dur + .35, ti - .4, lkk.t0 + lkk.dur + .9, tkc, { note: "ㅊ GETS ITS 'CH' BACK", fast: 1 });
  linkPanel(t, L3.iss, ti - .4, tm - .4, ti + LK('iss').dur * .5, LK('issko'), { note: 'ㅆ MOVES AS ONE' });
  linkPanel(t, L3.meog, tm - .4, s.t1 - .3, tm + LK('meog').dur * .5, LK('meogko'), { note: 'IN EVERY SENTENCE' });
}

// =====================================================================================
// SCENE 4 · TWO EXCEPTIONS: ㅇ stays, ㅎ goes silent
// =====================================================================================
function exHead(t, a, b, num, ch, title, sub) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    rise('EXCEPTION', 170, 200, { size: 34, weight: 800, track: 8, col: P.red }, seg(t, a + .1, a + .5));
    rise(String(num), 160, 600, { size: 420, weight: 800, col: P.blue, track: -10 }, seg(t, a + .2, a + .8));
    cCell(t, ch, 640, 240, 300, a + .5, { mono: num === 1 ? P.blue : P.red });
    rise(title, 1020, 360, { size: 80, weight: 800, track: -1 }, seg(t, a + .8, a + 1.3));
    rise(sub, 1024, 440, { size: 34, weight: 500, track: 3, col: P.blue }, seg(t, a + 1.2, a + 1.7));
  });
}
function scene4(t) {
  const s = SC(4), e1 = T0('ex1'), tc = T0('cat'), le = LK('engko'), e2 = T0('ex2'), tj = T0('joa'), tmn = T0('mani');
  exHead(t, e1 - .4, tc - .4, 1, 'ㅇ', 'ㅇ AT THE BOTTOM', 'STAYS WHERE IT IS · NG');
  linkPanel(t, L4.cat, tc - .4, le.t0 - .5, tc + 1.8, LK('catko'), { note: "THE 'NG' STAYS" });
  linkPanel(t, L4.eng, le.t0 - .5, e2 - .4, le.t0 - .1, le, { note: "THE 'NG' STAYS" });
  exHead(t, e2 - .4, tj - .4, 2, 'ㅎ', 'ㅎ AT THE BOTTOM', 'GOES SILENT BEFORE A VOWEL');
  linkPanel(t, L4.joa, tj - .4, tmn - .4, tj + 1.4, LK('joako'), { note: 'ㅎ IS SILENT' });
  linkPanel(t, L4.mani, tmn - .4, s.t1 - .3, tmn + LK('mani').dur * .6, LK('maniko'), { note: 'ㅎ SILENT · ㄴ MOVES' });
}

// =====================================================================================
// SCENE 5 · 30 REAL WORDS: read it first, then listen
// =====================================================================================
const SETS = [
  { lab: 'NO FINAL CONSONANT', ws: [['우유', 'uyu', 'milk'], ['커피', 'keopi', 'coffee'], ['바나나', 'banana', 'banana'], ['사과', 'sagwa', 'apple'], ['나무', 'namu', 'tree'], ['바다', 'bada', 'sea'], ['모자', 'moja', 'hat'], ['노래', 'norae', 'song'], ['머리', 'meori', 'head'], ['지도', 'jido', 'map']] },
  { lab: 'WITH FINAL CONSONANTS', ws: [['사람', 'saram', 'person'], ['이름', 'ireum', 'name'], ['엄마', 'eomma', 'mom'], ['가방', 'gabang', 'bag'], ['선물', 'seonmul', 'gift'], ['서울', 'Seoul', 'Seoul'], ['한글', 'Hangeul', 'Korean alphabet'], ['수박', 'subak', 'watermelon'], ['편지', 'pyeonji', 'letter'], ['냉장고', 'naengjanggo', 'fridge']] },
  { lab: 'WITH LINKING', ws: [['음악', 'eumak', 'music'], ['한국어', 'hangugeo', 'Korean'], ['직업', 'jigeop', 'job'], ['단어', 'daneo', 'word'], ['발음', 'bareum', 'pronunciation'], ['일요일', 'iryoil', 'Sunday'], ['금요일', 'geumyoil', 'Friday'], ['웃어요', 'useoyo', 'laugh'], ['먹어요', 'meogeoyo', 'eat'], ['있어요', 'isseoyo', 'there is']] },
];
const SAID = { '음악': '으막', '한국어': '한구거', '직업': '지겁', '단어': '다너', '발음': '바름', '일요일': '이료일', '금요일': '그묘일', '웃어요': '우서요', '먹어요': '머거요', '있어요': '이써요' };
function scene5(t) {
  const s = SC(5), tw = T0('words'), ts0 = T0(['set', 0]);
  // intro: 30 · read → listen → check
  wipe(t, tw - .3, ts0 - .3, 0, 0, W, 900, () => {
    rise('30', 160, 640, { size: 480, weight: 800, col: P.blue, track: -16 }, seg(t, tw, tw + .6));
    rise('REAL WORDS', 170, 740, { size: 44, weight: 700, track: 8 }, seg(t, tw + .3, tw + .8));
    ['READ IT', 'LISTEN', 'CHECK'].forEach((w, k) => { const a = tw + 1.2 + k * .6, y = 330 + k * 130; const sq = back(seg(t, a, a + .4));
      if (sq > 0) rect(900, y - 70, 80 * sq, 80 * sq, [P.red, P.yel, P.blue][k]); rise(w, 1010, y, { size: 70, weight: 800 }, seg(t, a + .1, a + .5)); });
  });
  SETS.forEach((st, si) => {
    const ls = LK(['set', si]), a = ls.t0 - .3, b = si < 2 ? LK(['set', si + 1]).t0 - .3 : s.t1 - .3;
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`SET ${si + 1} / 3`, 170, 140, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
      rise(st.lab, 170 + measure(`SET ${si + 1} / 3`, 30, 800, SANS, 6) + 30, 140, { size: 30, weight: 500, track: 6 }, seg(t, a + .3, a + .7));
      // the word list on the right
      st.ws.forEach(([w], j) => { const lk = koOf(['w', si, j]), x = 1330 + (j >= 5 ? 280 : 0), y = 250 + (j % 5) * 100, on = lk.t0 - lk.lead - .2, nx = j < 9 ? koOf(['w', si, j + 1]) : null;
        const cur = t >= on && (!nx || t < nx.t0 - nx.lead - .2), done = !cur && t >= on;
        if (cur) rect(x - 14, y - 58, 250, 76, P.yel);
        rkr(w, x, y, 46, seg(t, a + .4 + j * .05, a + .8 + j * .05), 0, cur ? P.red : done ? P.ink : P.grey); });
      // the current word, big
      st.ws.forEach(([w, rom, mean], j) => {
        const lk = koOf(['w', si, j]), lm = enOf(['wm', si, j]), on = lk.t0 - lk.lead - .2, nx = j < 9 ? koOf(['w', si, j + 1]) : null, off = nx ? nx.t0 - nx.lead - .2 : b;
        if (t < on - .1 || t > off + .1) return;
        const p = seg(t, on, on + .3), q = seg(t, off - .25, off);
        rise(`WORD ${si * 10 + j + 1} / 30`, 170, 230, { size: 26, weight: 800, track: 5 }, p, q);
        const big = [...w].length > 2 ? 210 : 250;
        rkr(w, 160, 500, big, p, q);
        countdown(t, 1090, 330, 64, on + .25, lk.t0 - .1, 'READ IT');
        speaker(t, 1090, 330, lk.t0, lk.t0 + lk.dur);
        if (SAID[w]) rkr(`[${SAID[w]}]`, 170, 640, 90, seg(t, lk.t0, lk.t0 + .3), q, P.red);
        rise(rom.toUpperCase(), SAID[w] ? 170 + measure(`[${SAID[w]}]`, 90, 700, KR) + 40 : 170, 630, { size: 64, weight: 800, track: 2, col: P.red }, seg(t, lk.t0 + .05, lk.t0 + .35), q);
        rise(mean.toUpperCase(), 172, 730, { size: 50, weight: 700, track: 5, col: P.blue }, seg(t, lm.t0, lm.t0 + .3), q);
      });
    });
  });
}

// =====================================================================================
// SCENE 6 · PRACTICE: say it first, then listen
// =====================================================================================
const GRID = [['집에', '지베', 'jibe', 'at home'], ['밖에', '바께', 'bakke', 'outside'], ['앞에', '아페', 'ape', 'in front'], ['책을', '채글', 'chaegeul', 'the book'],
  ['물이', '무리', 'muri', 'the water'], ['손이', '소니', 'soni', 'the hand'], ['밥을', '바블', 'babeul', 'the rice'], ['좋아해요', '조아해요', 'joahaeyo', 'I like it']];
function scene6(t) {
  const s = SC(6), tr = T0('rules');
  rise('SAY IT FIRST', 160, 140, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', 160 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 140, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  GRID.forEach(([w, said, rom, mean], i) => {
    const l = LK(['quiz', i]), x = 160 + (i % 4) * 410, y = 220 + ((i / 4) | 0) * 330, a = s.t0 + 4 + i * .1, W4 = 370, H4 = 300;
    if (t < a) return;
    const h = eo(seg(t, l.t0 - l.lead, l.t0 - l.lead + .3)) * (1 - eio(seg(t, l.t0 + l.dur + .5, l.t0 + l.dur + .8)));
    if (h > 0) rect(x - 14, y - 14, W4 + 28, (H4 + 28) * eo(h), P.yel);
    rect(x, y, W4, H4, P.paper); line([[x, y], [x + W4, y], [x + W4, y + H4], [x, y + H4], [x, y]], P.grey, 3);
    const sz = [...w].length > 2 ? 78 : 96;
    rkr(w, x + 30, y + 120, sz, seg(t, a, a + .4));
    rkr(`[${said}]`, x + 30, y + 200, 52, seg(t, l.t0, l.t0 + .3), 0, P.red);
    rise(rom.toUpperCase(), x + 30, y + 246, { size: 28, weight: 800, track: 2, col: P.red }, seg(t, l.t0 + .1, l.t0 + .4));
    rise(mean.toUpperCase(), x + 30, y + 282, { size: 22, weight: 700, track: 3, col: P.blue }, seg(t, l.t0 + .3, l.t0 + .6));
    countdown(t, x + W4 - 50, y + 60, 32, l.t0 - l.lead + .2, l.t0 - .1, '');
  });
}

// =====================================================================================
// SCENE 7 · mini quiz
// =====================================================================================
const QUIZ = [{ q: "How do Koreans say it?", show: '음악', txt: ['EUM-AK', 'EU-MAK', 'EUNG-AK'], ans: 1 }, { q: "How do you say it?", show: '옷이', txt: ['O-DI', 'O-SI', 'OT-I'], ans: 1 },
  { q: 'Which word did you hear?', words: ['좋아요', '고양이', '먹어요'], ans: 0 }, { q: "Which word means 'cat'?", words: ['영어', '고양이', '편지'], ans: 1 }];
function scene7(t) {
  const s = SC(7);
  for (let q = 0; q < 4; q++) {
    const la = LK(['ask', q]), lp = LK(['play', q]), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4, Q7 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 300, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q7.q, 296, 270, { size: 72, weight: 800, track: -1, fam: MIX }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1350, 230, lp.t0, lp.t0 + lp.dur);
      if (Q7.show) { const p = back(seg(t, a + .5, a + .9)); if (p > 0) { rect(1300, 120, 420 * p, 190, P.yel); if (p > .9) kr(Q7.show, 1510, 255, 120, P.ink, 'center'); } }
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const x = 300 + k * 420, y = 360, S = 260, ok = k === Q7.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, S + 32, (S + 32) * eo(rv), P.yel);
        rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
        const dim = rv > .5 && !ok;
        if (Q7.txt) text(Q7.txt[k], x + S / 2, y + S / 2 + 6, { size: 50, weight: 800, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        else text(Q7.words[k], x + S / 2, y + S / 2 + 4, { size: 72, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        rise('ABC'[k], x + S / 2, y + S + 70, { size: 44, weight: 800, align: 'center', col: dim ? P.grey : P.ink }, ap);
        if (ok && rv > 0) check(x + S - 20, y + S - 30, 90, P.red, seg(t, ln.t0 + .2, ln.t0 + .7));
      });
      const c0 = lp ? lp.t0 + lp.dur + .15 : la.t0 + la.dur + .15;
      countdown(t, 1700, 490, 76, c0, ln.t0 - .1, 'THINK');
      for (let k = 0; k < 4; k++) { const done = k < q || (k === q && t > ln.t0); disc(1600 + k * 60, 120, 20, done ? P.red : P.tint); }
    });
  }
}

// =====================================================================================
// SCENE 8 · ending, and the end screen
// =====================================================================================
function scene8(t) {
  const s = SC(8), tn = T0('next'), a = s.t0 + 2.6, t2 = T0('sum2');
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('TODAY', 170, 170, { size: 30, weight: 800, track: 8, col: P.red }, seg(t, a + .1, a + .5));
    // the rule, small: 음악 → [으막]
    rkr('음악', 170, 330, 110, seg(t, a + .4, a + .9)); arrow(470, 295, 590, 295, P.red, eio(seg(t, a + .9, a + 1.3))); rkr('[으막]', 640, 330, 110, seg(t, a + 1.2, a + 1.7), 0, P.red);
    rise('THE CONSONANT SLIDES INTO THE EMPTY ㅇ SEAT', 172, 410, { size: 32, weight: 800, track: 2, fam: MIX }, seg(t, a + 1.5, a + 2.0));
    [['ㅇ STAYS', '고양이', '[고양이]', P.blue], ['ㅎ GOES SILENT', '좋아요', '[조아요]', P.red]].forEach(([lab, w, sd, col], k) => {
      const aa = t2 + k * 1.6, x = 170 + k * 820, y = 540;
      const sq = back(seg(t, aa, aa + .4)); if (sq > 0) rect(x, y - 50, 22 * sq, 22 * sq, col);
      rise(lab, x + 40, y - 28, { size: 36, weight: 800, track: 3, fam: MIX, col }, seg(t, aa + .1, aa + .5));
      rkr(w, x, y + 110, 90, seg(t, aa + .3, aa + .7)); rkr(sd, x + 330, y + 110, 90, seg(t, aa + .5, aa + .9), 0, col); });
    rise('+ 30 REAL WORDS', 172, 820, { size: 40, weight: 800, track: 4, col: P.blue }, seg(t, t2 + 3.4, t2 + 3.9));
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 8', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('GREETINGS', 152, 360, { size: 140, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    rise('YOUR FIRST KOREAN PHRASES', 160, 430, { size: 36, weight: 300, track: 6 }, seg(t, tn + .6, tn + 1.1));
    const le = enOf('next'), b = le.t0 + le.dur * .35;
    [['안녕하세요', 'HELLO'], ['감사합니다', 'THANK YOU'], ['안녕히 가세요', 'GOODBYE']].forEach(([w, m], k) => { const aa = b + k * .6, y = 560 + k * 100;
      rkr(w, 160, y, 64, seg(t, aa, aa + .4)); rise(m, 640, y - 4, { size: 36, weight: 800, track: 4, col: P.blue }, seg(t, aa + .2, aa + .6)); });
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 640, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 698, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  ['음', '악', '한', '국', '어'].forEach((c, i) => syl3(c, 150 + i * 160, 150, 120, t, a + .2 + i * .1, { tb: a + .8 + i * .1 }));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 8 – GREETINGS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 8 – GREETINGS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1600, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 감사합니다', 160, 940, { size: 30, weight: 700, fam: KR, track: 4 }, seg(t, a + 2.4, a + 2.9));
}
