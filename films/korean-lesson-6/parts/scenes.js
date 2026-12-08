// =====================================================================================
// lesson data: the seven end sounds
// =====================================================================================
const FN = [   // batchim, sound, model syllable, word, romanised word, meaning, kind, mouth (tongue: rest/tip/back; lips; nose)
  { ch: 'ㄴ', snd: 'N', syl: '안', rom: 'an', w: '산', wr: 'san', mean: 'MOUNTAIN', hum: 1, tongue: 'tip', lips: 0, nose: 1, where: 'TONGUE TIP ON THE RIDGE' },
  { ch: 'ㅁ', snd: 'M', syl: '암', rom: 'am', w: '밤', wr: 'bam', mean: 'NIGHT', hum: 1, tongue: 'rest', lips: 1, nose: 1, where: 'LIPS CLOSED · HUM' },
  { ch: 'ㅇ', snd: 'NG', syl: '앙', rom: 'ang', w: '방', wr: 'bang', mean: 'ROOM', hum: 1, tongue: 'back', lips: 0, nose: 1, where: 'BACK OF THE TONGUE UP' },
  { ch: 'ㄹ', snd: 'L', syl: '알', rom: 'al', w: '물', wr: 'mul', mean: 'WATER', hum: 1, tongue: 'tip', lips: 0, nose: 0, side: 1, where: 'TONGUE TIP UP, AIR AROUND IT' },
  { ch: 'ㄱ', snd: 'K', syl: '악', rom: 'ak', w: '책', wr: 'chaek', mean: 'BOOK', hum: 0, tongue: 'back', lips: 0, nose: 0, where: 'BACK OF THE TONGUE CLOSES' },
  { ch: 'ㄷ', snd: 'T', syl: '앋', rom: 'at', w: '곧', wr: 'got', mean: 'SOON', hum: 0, tongue: 'tip', lips: 0, nose: 0, where: 'TONGUE TIP CLOSES' },
  { ch: 'ㅂ', snd: 'P', syl: '압', rom: 'ap', w: '밥', wr: 'bap', mean: 'RICE · A MEAL', hum: 0, tongue: 'rest', lips: 1, nose: 0, where: 'LIPS CLOSE AND STAY CLOSED' },
];
const SEVEN = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅇ'], SEVENR = ['K', 'N', 'T', 'L', 'M', 'P', 'NG'];
const BOTTOM16 = [...'ㄱㄲㄴㄷㄹㅁㅂㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const FAM = [{ letters: ['ㄱ', 'ㅋ', 'ㄲ'], to: 'ㄱ', snd: 'K', words: [['부엌', 'bueok', 'KITCHEN'], ['밖', 'bak', 'OUTSIDE']] },
  { letters: ['ㅂ', 'ㅍ'], to: 'ㅂ', snd: 'P', words: [['앞', 'ap', 'FRONT']] },
  { letters: ['ㄷ', 'ㅌ', 'ㅅ', 'ㅆ', 'ㅈ', 'ㅊ', 'ㅎ'], to: 'ㄷ', snd: 'T', words: [['옷', 'ot', 'CLOTHES'], ['꽃', 'kkot', 'FLOWER'], ['낮', 'nat', 'DAYTIME']] }];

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
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); cons(SEVEN[(n - 1) % 7], -70, -70, 140, { mono: P.red, th: 20 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12, fam: MIX }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 6 · HANGUL PART 5', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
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
// the mouth from the front: lips (yellow) around the opening (ink)
function mouthG(x, y, s, m0, m1, f, p = 1) {
  if (p <= 0) return; const [w0, h0] = MOUTH[m0], [w1, h1] = MOUTH[m1], w = lerp(w0, w1, f), h = lerp(h0, h1, f), k = back(p, 1.2);
  g.fillStyle = P.yel; g.beginPath(); g.ellipse(x, y, (w * s / 2 + s * .12) * k, (h * s / 2 + s * .1) * k, 0, 0, TAU); g.fill();
  g.fillStyle = P.ink; g.beginPath(); g.ellipse(x, y, w * s / 2 * k, Math.max(1, h * s / 2 * k), 0, 0, TAU); g.fill();
}
MOUTH.shut = [1.0, .02];
// the mouth from the side (facing right): palate, teeth, lips, tongue; nose air for humming sounds; a red dot where it closes
const TONGUE = { rest: [[30, 250], [120, 205], [250, 205], [330, 238]], tip: [[30, 250], [130, 215], [250, 170], [305, 128]], back: [[30, 250], [110, 140], [240, 195], [330, 238]] };
function mouthSide(t, x, y, s, f, p, a, d) {
  if (p <= 0) return; g.save(); g.translate(x, y); g.scale(s * eo(p), s * eo(p));
  // the face in profile (tint), then palate line, nose channel, throat
  g.fillStyle = P.tint; g.beginPath(); g.moveTo(-10, -20); g.lineTo(300, -20); g.quadraticCurveTo(340, 0, 345, 30); g.lineTo(440, 80); g.lineTo(372, 98);
  g.quadraticCurveTo(410, 105, 410, 132); g.lineTo(398, 154); g.quadraticCurveTo(414, 170, 408, 200); g.quadraticCurveTo(400, 290, 300, 330); g.lineTo(-10, 330); g.closePath(); g.fill();
  g.strokeStyle = P.ink; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(20, 330); g.lineTo(20, 150); g.quadraticCurveTo(30, 110, 110, 112); g.quadraticCurveTo(220, 96, 300, 112); g.lineTo(350, 118); g.stroke();
  g.beginPath(); g.moveTo(60, 104); g.quadraticCurveTo(80, 40, 220, 42); g.lineTo(370, 62); g.lineTo(400, 86); g.stroke();   // nasal cavity
  // upper lip and teeth
  rect(334, 112, 18, 26, P.light); line([[334, 112], [334, 138], [352, 138], [352, 112]], P.ink, 4);
  const lc = f.lips ? 1 : 0; g.fillStyle = P.yel; g.beginPath(); g.ellipse(386, 132, 26, 22, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(386, lerp(220, 176, lc), 26, 22, 0, 0, TAU); g.fill();
  // lower jaw
  g.strokeStyle = P.ink; g.lineWidth = 10; g.beginPath(); g.moveTo(20, 330); g.quadraticCurveTo(200, 300, 360, lerp(250, 210, lc)); g.stroke();
  // tongue: moves from rest to its place
  const T = TONGUE[f.tongue], R = TONGUE.rest, m = eio(seg(t, a, a + .6)), P4 = T.map((q, i) => [lerp(R[i][0], q[0], m), lerp(R[i][1], q[1], m)]);
  g.fillStyle = P.blue; g.beginPath(); g.moveTo(30, 300); g.lineTo(P4[0][0], P4[0][1]); g.bezierCurveTo(P4[1][0], P4[1][1], P4[2][0], P4[2][1], P4[3][0], P4[3][1]);
  g.quadraticCurveTo(P4[3][0] + 20, P4[3][1] + 30, 330, 290); g.closePath(); g.fill();
  // contact point
  const cp = f.lips ? [386, 154] : f.tongue === 'tip' ? [306, 120] : f.tongue === 'back' ? [112, 122] : null;
  if (cp && m > .9) disc(cp[0], cp[1], 15 + 4 * Math.sin(t * 6), P.red);
  // air: through the nose for ㄴ ㅁ ㅇ, around the tongue for ㄹ, none for the stops
  if (f.nose) for (let k = 0; k < 4; k++) { const ph = ((t - a) * .9 - k * .25) % 1; if (t < a + .4 || ph < 0) continue; g.globalAlpha = 1 - ph; disc(lerp(120, 430, ph), lerp(72, 96, ph), 9, P.red); g.globalAlpha = 1; }
  if (f.side) for (let k = 0; k < 3; k++) { const ph = ((t - a) * .9 - k * .33) % 1; if (t < a + .4 || ph < 0) continue; g.globalAlpha = 1 - ph; disc(lerp(220, 440, ph), lerp(185, 175, ph), 8, P.red); g.globalAlpha = 1; }
  g.restore();
}

// =====================================================================================
// SCENE 1 · WELCOME (the hook first: 가 → 각 간 감)
// =====================================================================================
function scene1(t) {
  const L1 = sceneLines(1), out = L1[L1.length - 1].t0 + .6;
  const tl = T0('listen'), th = T0('hook'), tk = T0('known'), ts = T0('seven'), tg = T0('goal'), tp = T0('pen');
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  rise('LESSON 6', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('5', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  const hp = back(seg(t, th + .4, th + .9)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 220 * hp, 104, P.yel);
  rise('받침', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, th + .6, th + 1.2), seg(t, out + .2, out + .7));
  rise('= FINAL CONSONANTS', 390, 768, { size: 50, weight: 300, track: 6 }, seg(t, th + .9, th + 1.4), seg(t, out + .2, out + .7));
  // right page: 가, then one letter underneath: 각 간 감
  const lga = LK('hga'), seq = [['가', lga], ['각', LK('hgak')], ['간', LK('hgan')], ['감', LK('hgam')]];
  wipe(t, .4, th - .3, 1060, 120, 820, 760, () => {
    let k = 0; seq.forEach(([, l], j) => { if (j && t >= l.t0 - .45) k = j; });
    const [c, l] = seq[k], S = 380, x = 1240, y = 170;
    rect(x - 16, y - 16, S + 32, (S + 32) * eo(hlOf(t, l)), P.yel); rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
    syl3(c, x, y, S, t, k ? -1e9 : tl + .3, { tb: l.t0 - .45 });
    if (k === 0) rise('ONE SYLLABLE', x, y - 30, { size: 26, weight: 800, track: 5 }, seg(t, tl, tl + .5));
    else rise('+ ONE LETTER UNDERNEATH', x, y - 30, { size: 26, weight: 800, track: 5, col: P.red }, seg(t, seq[1][1].t0 - .6, seq[1][1].t0 - .1));
    seq.forEach(([cc, ll], j) => { const xx = 1100 + j * 190, on = t >= ll.t0 - .1; rise(cc, xx, 700, { size: 70, weight: 700, fam: KR, col: j === k ? P.red : P.ink }, seg(t, ll.t0 - .1, ll.t0 + .3));
      rise(ll.sub.split('– ')[1], xx + 4, 760, { size: 32, weight: 700, col: P.blue }, seg(t, ll.t0, ll.t0 + .4)); if (j) arrow(xx - 60, 676, xx - 22, 676, P.grey, on ? 1 : 0); });
  });
  wipe(t, th - .3, tk - .3, 1060, 120, 820, 760, () => {
    const a = th + .1, S = 420, x = 1240, y = 150; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
    syl3('간', x, y, S, t, a, { tb: a + 2.2 });
    const fp = eio(seg(t, a + 2.7, a + 3.3)); rect(x - 40, y + S + 14, (S + 80) * fp, 18, P.red);
    rise('THE BOTTOM LETTER = 받침', x - 40, y + S + 110, { size: 34, weight: 800, track: 3, fam: KR }, seg(t, a + 3, a + 3.5));
    rise('BATCHIM', x - 40, y + S + 170, { size: 30, weight: 700, track: 8, col: P.red }, seg(t, a + 3.3, a + 3.8));
  });
  wipe(t, tk - .3, ts - .3, 1060, 150, 820, 700, () => {
    ALL19.forEach((ch, i) => { const x = 1090 + (i % 10) * 76, y = 200 + ((i / 10) | 0) * 86, a = tk + .3 + i * .05;
      if (t > a) { cell(x, y, 64, P.tint, false); cons(ch, x + 8, y + 8, 48, { ...buildC(t, a, ch, .08), mono: P.grey }); } });
    ALL21.forEach((v, i) => { const x = 1090 + (i % 10) * 76, y = 400 + ((i / 10) | 0) * 86, a = tk + 1.2 + i * .05;
      if (t > a) { cell(x, y, 64, P.tint, false); vowel(v, x + 8, y + 8, 48, { ...buildAt(t, a, v), mono: P.grey }); } });
    rise('ALL 40 LETTERS', 1090, 720, { size: 28, weight: 800, track: 4 }, seg(t, tk + 1, tk + 1.5));
    check(1700, 690, 70, P.red, seg(t, tk + 3, tk + 3.6));
  });
  wipe(t, ts - .3, tg - .3, 1060, 150, 820, 700, () => {
    rise('AT THE BOTTOM: ONLY 7 SOUNDS', 1090, 250, { size: 30, weight: 800, track: 4, col: P.red }, seg(t, ts + 2.2, ts + 2.7));
    SEVEN.forEach((ch, i) => { const x = 1090 + (i % 4) * 190, y = 300 + ((i / 4) | 0) * 230, a = ts + 2.4 + i * .15;
      cCell(t, ch, x, y, 160, a, { mono: P.red }); rise(SEVENR[i], x + 80, y + 205, { size: 34, weight: 800, align: 'center' }, seg(t, a + .2, a + .6)); });
  });
  wipe(t, tg - .3, tp - .3, 1060, 150, 820, 700, () => {
    [['한국', 'KOREA'], ['사랑', 'LOVE'], ['김치', 'KIMCHI']].forEach(([w, m], k) => {
      const y = 180 + k * 220, a = tg + 1.8 + k * .5; wordCells(t, w, 1100, y, 170, a, 12);
      rise(w, 1490, y + 100, { size: 64, weight: 700, fam: KR }, seg(t, a + .4, a + .8)); rise(m, 1494, y + 150, { size: 28, weight: 800, track: 3, col: P.blue }, seg(t, a + .5, a + .9)); });
  });
  wipe(t, tp - .3, out, 1060, 120, 820, 760, () => {
    const a = tp + .2, x = 1120, y = 170, S = 560; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, true);
    syl3('각', x, y, S, t, a, { mono: P.ink, tb: a + 1.8 });
    g.save(); g.translate(x + S * .78, y + S * .9); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE EACH SYLLABLE AS YOU HEAR IT', x, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
}

// =====================================================================================
// SCENE 2 · THE THIRD PART
// =====================================================================================
function scene2(t) {
  const s = SC(2), t2 = T0('two'), t3 = T0('three'), tst = T0('stack'), tf = T0('floor'), t7 = T0('only7'), tg = T0('groups'), out = s.t1 - .5;
  wipe(t, t2 - .3, t3 - .3, 0, 60, W, 900, () => {
    rise('TWO PARTS', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, t2, t2 + .5));
    const a = t2 + 2.2, S = 230; cCell(t, 'ㄱ', 200, 300, S, a); plus(200 + S + 70, 300 + S / 2, 60, P.ink, seg(t, a + .5, a + .8));
    vCell(t, 'ㅏ', 200 + S + 140, 300, S, a + .6); equals(200 + 2 * S + 210, 300 + S / 2, 60, P.red, seg(t, a + 1.2, a + 1.5));
    if (t > a + 1.5) { rect(200 + 2 * S + 270, 290, S + 20, S + 20, P.yel); sCell(t, '가', 210 + 2 * S + 270, 300, S, a + 1.5); }
    rise('CONSONANT', 200, 300 + S + 70, { size: 26, weight: 700, track: 4 }, seg(t, a + .2, a + .6));
    rise('VOWEL', 200 + S + 140, 300 + S + 70, { size: 26, weight: 700, track: 4 }, seg(t, a + .8, a + 1.2));
    rise('가 · GA', 210 + 2 * S + 270, 300 + S + 70, { size: 34, weight: 700, fam: KR, col: P.red }, seg(t, a + 1.8, a + 2.2));
  });
  wipe(t, t3 - .3, tst - .3, 0, 60, W, 900, () => {
    rise('+ A THIRD PART UNDERNEATH', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, t3, t3 + .5));
    const le = enOf('three'), a = le.t0 + le.dur * .45, S = 260;
    sCell(t, '가', 200, 300, S, t3); plus(200 + S + 80, 300 + S / 2, 60, P.ink, seg(t, a, a + .3));
    cCell(t, 'ㄴ', 200 + S + 160, 300, S, a + .2, { mono: P.red }); equals(200 + 2 * S + 240, 300 + S / 2, 60, P.ink, seg(t, a + .8, a + 1.1));
    if (t > a + 1.1) { rect(200 + 2 * S + 310, 290, S + 20, S + 20, P.yel); sCell(t, '간', 210 + 2 * S + 310, 300, S, a + 1.1, 0, { tb: a + 1.6 }); }
    rise('간 · GAN', 210 + 2 * S + 310, 300 + S + 80, { size: 40, weight: 700, fam: KR, col: P.red }, seg(t, a + 2, a + 2.4));
    rise('THE BATCHIM ALWAYS GOES AT THE BOTTOM', 200, 820, { size: 30, weight: 700, track: 4 }, seg(t, a + 2.4, a + 2.9));
  });
  wipe(t, tst - .3, tf - .3, 0, 60, W, 900, () => {
    rise('A FLAT VOWEL: THREE HIGH', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tst, tst + .5));
    const a = tst + .4, S = 560, x = 300, y = 250; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
    syl3('국', x, y, S, t, a, { tb: a + 2.6 });
    [['ㄱ  CONSONANT', .14, a + .6, P.ink], ['ㅜ  VOWEL', .44, a + 1.6, P.blue], ['ㄱ  BATCHIM', .8, a + 2.8, P.red]].forEach(([lab, v, aa, col]) => {
      const yy = y + S * v; cline(x + S + 20, yy, x + S + 160, yy, t, aa, 1e9, col, 4);
      rise(lab, x + S + 180, yy + 14, { size: 40, weight: 800, track: 3, fam: MIX, col }, seg(t, aa + .3, aa + .7)); });
    rise('국 · GUK · SOUP', x + S + 180, y + S + 40, { size: 44, weight: 700, fam: KR }, seg(t, a + 3.6, a + 4.1));
  });
  wipe(t, tf - .3, t7 - .3, 0, 60, W, 900, () => {
    const a = tf + .3, S = 380, x = 1020, y = 180;
    rise('받침 = SUPPORT', 200, 260, { size: 70, weight: 800, fam: KR }, seg(t, a, a + .5));
    rise('THE FLOOR UNDER THE BLOCK', 204, 330, { size: 30, weight: 700, track: 5, col: P.red }, seg(t, a + .4, a + .9));
    const fp = back(seg(t, a + .6, a + 1.1)); rect(x - 60, y + S + 30, (S + 120) * fp, 44, P.red);
    for (let k = 0; k < 4; k++) { const pp = back(seg(t, a + 1 + k * .1, a + 1.4 + k * .1)); rect(x - 40 + k * (S + 20) / 3, y + S + 74, 24, 60 * pp, P.red); }
    const dp = seg(t, a + 1.2, a + 1.8), yy = lerp(y - 500, y, back(dp, 1.2)); if (dp > 0) { rect(x, yy, S, S, P.paper); cell(x, yy, S, P.grey); syl3('밥', x, yy, S); }
    rise('밥 · BAP', x + S + 120, y + S - 40, { size: 44, weight: 700, fam: KR }, seg(t, a + 1.8, a + 2.2));
  });
  wipe(t, t7 - .3, tg - .3, 0, 60, W, 900, () => {
    const le = enOf('only7'), a = t7 + .3, b = le.t0 + le.dur * .55;
    rise('MANY LETTERS AT THE BOTTOM', 200, 200, { size: 30, weight: 800, track: 5 }, seg(t, a, a + .5));
    BOTTOM16.forEach((ch, i) => cCell(t, ch, 200 + (i % 4) * 130, 260 + ((i / 4) | 0) * 130, 110, a + .2 + i * .06, { mono: P.grey, sd: .08 }));
    arrow(780, 520, 1000, 520, P.ink, eio(seg(t, b - .3, b + .3)));
    rise('ONLY 7 SOUNDS', 1060, 200, { size: 30, weight: 800, track: 5, col: P.red }, seg(t, b, b + .5));
    SEVEN.forEach((ch, i) => { const x = 1060 + (i % 4) * 170, y = 260 + ((i / 4) | 0) * 240, aa = b + .2 + i * .12;
      cCell(t, ch, x, y, 140, aa, { mono: P.red }); rise(SEVENR[i], x + 70, y + 190, { size: 34, weight: 800, align: 'center' }, seg(t, aa + .2, aa + .6)); });
  });
  wipe(t, tg - .3, out, 0, 60, W, 900, () => {
    rise('TWO GROUPS', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tg, tg + .5));
    [['HUM', 'THE SOUND KEEPS GOING', ['ㄴ', 'ㅁ', 'ㅇ', 'ㄹ'], 1], ['STOP', 'THE SOUND JUST STOPS', ['ㄱ', 'ㄷ', 'ㅂ'], 0]].forEach(([h, sub, ls, hum], k) => {
      const x = 200 + k * 800, a = tg + .5 + k * .7, p = back(seg(t, a, a + .4)); if (p <= 0) return;
      rect(x, 260, 700 * p, 520, k ? P.tint : P.yel); if (p < .95) return;
      rise(`GROUP ${k + 1} · ${h}`, x + 40, 330, { size: 44, weight: 800, track: 3 }, seg(t, a + .2, a + .6));
      rise(sub, x + 40, 380, { size: 24, weight: 700, track: 4 }, seg(t, a + .3, a + .7));
      ls.forEach((ch, j) => cCell(t, ch, x + 40 + j * 150, 420, 130, a + .4 + j * .1, { mono: P.red }));
      wave(t, x + 40, 680, 620, 110, hum, a + .8, 1.4, seg(t, a + .8, a + 1));
    });
  });
}

// =====================================================================================
// one screen per end sound (scenes 3 and 4)
// =====================================================================================
function finalScreen(t, i) {
  const f = FN[i], tn = T0(['name', i]), tt = T0(['tip', i]), lm = koOf(['model', i]), lw = enOf(['word', i]), lk = koOf(['wordko', i]);
  const CX = 150, CY = 160, CS = 600;
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  const h = hlOf(t, lm); if (h > 0) rect(CX - 16, CY - 16, CS + 32, (CS + 32) * eo(h), P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`END SOUND ${i + 1} · ${f.hum ? 'HUM' : 'STOP'}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  syl3(f.syl, CX, CY, CS, t, tn - .4, { tb: tn + .6 });
  // the letter and its sound
  const sp = back(seg(t, tn + .1, tn + .5)); if (sp > 0) { const s = 170 * sp; rect(900 + (170 - s) / 2, 160 + (170 - s) / 2, s, s, P.red);
    if (sp > .9) cons(f.ch, 920, 180, 130, { mono: P.light, th: 16 }); }
  rise(`→ ${f.snd}`, 1100, 300, { size: 150, weight: 800, track: -2 }, seg(t, tn + .4, tn + .9));
  rise(`아 + ${f.ch} = ${f.syl}  ·  ${f.rom}`, 906, 410, { size: 44, weight: 600, fam: KR }, seg(t, lm.t0 - .2, lm.t0 + .2));
  speaker(t, 1560, 250, lm.t0, lm.t0 + lm.dur); speaker(t, 1560, 250, lk.t0, lk.t0 + lk.dur);
  // the mouth and the sound shape
  const mp = seg(t, tt - .2, tt + .3);
  mouthSide(t, 860, 430, .95, f, mp, tt + .3, 1);
  rise(f.where, 870, 800, { size: 24, weight: 800, track: 3, col: P.blue }, seg(t, tt + .6, tt + 1));
  wave(t, 1340, 540, 440, 120, f.hum, lm.t0, lm.dur, seg(t, tt + .4, tt + .8));
  rise(f.hum ? 'KEEPS GOING' : 'STOPS · NO PUFF', 1340, 650, { size: 24, weight: 800, track: 4, col: f.hum ? P.ink : P.red }, seg(t, tt + .8, tt + 1.2));
  // the word
  const wp = seg(t, lw.t0 - .2, lw.t0 + .2);
  if (wp > 0) { const hw = hlOf(t, lk); if (hw > 0) rect(1326, 706, 168, 168 * eo(hw), P.yel);
    rect(1340, 720, 140, 140, P.paper); cell(1340, 720, 140, P.grey, false); syl3(f.w, 1340, 720, 140, t, lw.t0 - .2);
    rise(`${f.w}  ${f.wr}`, 1510, 786, { size: 52, weight: 700, fam: MIX }, seg(t, lw.t0, lw.t0 + .4));
    rise(f.mean, 1512, 840, { size: 28, weight: 800, track: 3, col: P.blue }, seg(t, lw.t0 + .3, lw.t0 + .7)); }
  const pauses = [[lm.t0 + lm.dur + .15, lw.t0 - .1]]; const nx = nextAfter(lk); pauses.push([lk.t0 + lk.dur + .15, nx.t0 - .15]);
  for (const [a, bb] of pauses) countdown(t, 1770, 300, 56, a, bb);
  progress(t, i, tn - .5);
}
function whip(t, tb, drawOld, drawNew) {
  const p = eio(seg(t, tb - .35, tb + .35));
  if (p <= 0) { drawOld(); return; } if (p >= 1) { drawNew(); return; }
  g.save(); g.translate(-W * p, 0); drawOld(); g.restore();
  g.save(); g.translate(W * (1 - p), 0); drawNew(); g.restore();
  for (let k = 0; k < 3; k++) { const y = 300 + k * 190, x = W * (1.2 - p * 1.6) + k * 140; rect(x, y, 700, 4, P.grey); }
}
function finalSequence(t, idx) {
  const starts = idx.map(i => T0(['name', i]) - .55);
  let k = starts.findIndex((s, j) => t < (starts[j + 1] ?? 1e9) && t >= s - .35); if (k < 0) k = 0;
  const tb = starts[k + 1];
  if (tb != null && t > tb - .35) { whip(t, tb, () => finalScreen(t, idx[k]), () => finalScreen(t, idx[k + 1])); return; }
  finalScreen(t, idx[k]);
}
function groupIntro(t, a, k, idx) {
  rise(`GROUP ${k + 1}`, 200, 300, { size: 160, weight: 800, track: -4, col: P.blue }, seg(t, a, a + .5));
  rise(k ? 'THREE SOUNDS THAT STOP' : 'FOUR SOUNDS THAT HUM', 206, 380, { size: 50, weight: 300, track: 8, fam: MIX }, seg(t, a + .3, a + .8));
  idx.forEach((i, j) => cCell(t, FN[i].ch, 200 + j * 190, 470, 160, a + .6 + j * .15, { mono: P.red }));
  wave(t, 200, 760, 720, 120, !k, a + 1.4, 1.6, seg(t, a + 1.2, a + 1.5));
}
// =====================================================================================
// SCENE 3 · ㄴ ㅁ ㅇ ㄹ, then 반 · 밤 · 방
// =====================================================================================
function rowWords(t, a, items, key, title, sub) {
  rise(title, 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
  const n = items.length, S = 300, gap = n === 2 ? 300 : 180, x0 = (W - (n * S + (n - 1) * gap)) / 2;
  items.forEach(([w, r, m], k) => { const l = LK([key, k]), x = x0 + k * (S + gap), hh = hlOf(t, l);
    sCell(t, w, x, 300, S, a + .3 + k * .3, hh, { tb: a + 1 + k * .3 });
    rise(r, x + S / 2, 300 + S + 90, { size: 56, weight: 800, align: 'center', col: hh > .3 ? P.red : P.ink }, seg(t, a + .8 + k * .3, a + 1.2 + k * .3));
    rise(m, x + S / 2, 300 + S + 150, { size: 32, weight: 800, track: 3, align: 'center', col: P.blue }, seg(t, l.t0, l.t0 + .4)); });
  if (sub) rise(sub, W / 2, 900, { size: 30, weight: 700, track: 3, align: 'center', fam: MIX }, seg(t, a + 1.5, a + 2));
}
function scene3(t) {
  const tg = T0('g1'), t0 = T0(['name', 0]) - .55, tr = T0('trio') - .4;
  stage(t, -1e9, t0, () => groupIntro(t, tg, 0, [0, 1, 2, 3]));
  stage(t, t0, tr, () => finalSequence(t, [0, 1, 2, 3]));
  stage(t, tr, 1e9, () => rowWords(t, tr + .4, [['반', 'ban', 'HALF'], ['밤', 'bam', 'NIGHT'], ['방', 'bang', 'ROOM']], 'trio', 'ONE BOTTOM LETTER · A NEW WORD', 'ㄴ  ·  ㅁ  ·  ㅇ'));
}
// =====================================================================================
// SCENE 4 · ㄱ ㄷ ㅂ, then no puff: 박 · 밥
// =====================================================================================
function scene4(t) {
  const tg = T0('g2'), t0 = T0(['name', 4]) - .55, tp = T0('puff') - .4;
  stage(t, -1e9, t0, () => groupIntro(t, tg, 1, [4, 5, 6]));
  stage(t, t0, tp, () => finalSequence(t, [4, 5, 6]));
  stage(t, tp, 1e9, () => { const a = tp + .4, le = enOf('puff');
    // English: a puff of air at the end; Korean: the mouth stays closed
    rise('ENGLISH', 200, 230, { size: 30, weight: 800, track: 6 }, seg(t, a, a + .4));
    rise('"CAP"', 200, 360, { size: 110, weight: 800 }, seg(t, a + .2, a + .7));
    const pa = a + .8; if (t > pa) for (let k = 0; k < 5; k++) { const ph = ((t - pa) * .8 - k * .2) % 1; if (ph < 0) continue; g.globalAlpha = 1 - ph; disc(560 + ph * 260, 320 + Math.sin(k * 2) * 20 * ph, 8 + ph * 16, P.red); g.globalAlpha = 1; }
    rise('+ A PUFF OF AIR', 200, 430, { size: 30, weight: 700, track: 4, col: P.red }, seg(t, a + .9, a + 1.3));
    const kb = le.t0 + le.dur * .45;
    rise('KOREAN', 1060, 230, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, kb, kb + .4));
    rise('MOUTH STAYS CLOSED', 1060, 430, { size: 30, weight: 700, track: 4 }, seg(t, kb + .5, kb + .9));
    mouthG(1260, 320, 150, 'shut', 'shut', 1, seg(t, kb + .2, kb + .6)); cross(1500, 320, 90, P.red, seg(t, kb + .7, kb + 1.2));
    [['박', 'bak', 'GOURD'], ['밥', 'bap', 'RICE']].forEach(([w, r, m], k) => { const l = LK(['pair', k]), x = 360 + k * 800, hh = hlOf(t, l), aa = le.t0 + le.dur * .8;
      sCell(t, w, x, 520, 240, aa + k * .3, hh, { tb: aa + .7 + k * .3 });
      rise(`${r} · ${m}`, x + 280, 680, { size: 44, weight: 800, col: hh > .3 ? P.red : P.ink }, seg(t, aa + .6 + k * .3, aa + 1 + k * .3)); });
  });
}
// =====================================================================================
// SCENE 5 · many letters, seven sounds
// =====================================================================================
function scene5(t) {
  const s = SC(5), tf = T0('fam'), t1 = T0(['fam', 0]) - .3, tsp = T0('spell') - .4, t7 = T0('seven7') - .4;
  stage(t, -1e9, t1, () => { const a = tf + .3;
    rise('THE OTHER CONSONANTS', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    BOTTOM16.filter(c => !SEVEN.includes(c)).forEach((ch, i) => cCell(t, ch, 200 + i * 190, 300, 160, a + .3 + i * .1, { mono: P.grey }));
    rise('EACH ONE BORROWS ONE OF THE 7 SOUNDS', 200, 600, { size: 44, weight: 300, track: 4 }, seg(t, a + 2, a + 2.5));
    SEVEN.forEach((ch, i) => cCell(t, ch, 200 + i * 130, 660, 110, a + 2.6 + i * .08, { mono: P.red }));
  });
  stage(t, t1, tsp, () => {
    rise('MANY LETTERS → ONE SOUND', 160, 130, { size: 30, weight: 800, track: 5, col: P.red }, seg(t, t1 + .3, t1 + .8));
    FAM.forEach((fm, r) => { const le = enOf(['fam', r]), a = le.t0 - .1, y = 180 + r * 230; if (t < a) return;
      const S = 100; fm.letters.forEach((ch, j) => cCell(t, ch, 160 + j * 110, y + 20, S, a + .1 + j * .12, { mono: ch === fm.to ? P.ink : P.grey, sd: .1 }));
      const ax = 950; arrow(ax, y + 70, ax + 60, y + 70, P.ink, eio(seg(t, a + .6, a + 1)));
      cCell(t, fm.to, ax + 80, y + 10, 120, a + .9, { mono: P.light, fill: P.red, col: P.red });
      rise(fm.snd, ax + 215, y + 100, { size: 70, weight: 800, col: P.red }, seg(t, a + 1.1, a + 1.5));
      fm.words.forEach(([w, rom, m], j) => { const lk = koOf(['famw', r, j]), x = 1270 + j * 190, hh = hlOf(t, lk); if (t < lk.t0 - .5) return;
        if (hh > 0) rect(x - 10, y + 2, 196, 150 * eo(hh), P.yel);
        if (w.length > 1) wordCells(t, w, x, y + 20, 84, lk.t0 - .5, 8); else wordCells(t, w, x + 28, y + 12, 120, lk.t0 - .5);
        rise(rom, x + 88, y + 175, { size: 30, weight: 800, align: 'center', col: P.red }, seg(t, lk.t0, lk.t0 + .4));
        rise(m, x + 88, y + 205, { size: 20, weight: 800, track: 2, align: 'center', col: P.blue }, seg(t, lk.t0 + .2, lk.t0 + .6)); });
    });
  });
  stage(t, tsp, t7, () => { const a = tsp + .4, S = 420, x = 240, y = 220;
    rise('WRITTEN ㅅ · SAID T', 200, 170, { size: 30, weight: 800, track: 6, col: P.red, fam: KR }, seg(t, a, a + .5));
    rect(x, y, S, S, P.paper); cell(x, y, S, P.grey); syl3('옷', x, y, S, t, a + .1, { tb: a + 1.2 });
    rise('옷', x, y + S + 120, { size: 90, weight: 700, fam: KR }, seg(t, a + .4, a + .8)); rise('CLOTHES', x + 110, y + S + 110, { size: 34, weight: 800, track: 3, col: P.blue }, seg(t, a + .6, a + 1));
    arrow(740, 430, 960, 430, P.ink, eio(seg(t, a + 1.6, a + 2.1)));
    rise('[옫]', 1010, 500, { size: 200, weight: 700, fam: KR, col: P.red }, seg(t, a + 2, a + 2.5));
    rise('OT', 1460, 480, { size: 120, weight: 800 }, seg(t, a + 2.3, a + 2.8));
    rise('THE SPELLING KEEPS THE LETTER · THE SOUND CHANGES', 1010, 640, { size: 26, weight: 700, track: 3 }, seg(t, a + 3.5, a + 4));
  });
  stage(t, t7, 1e9, () => { const a = t7 + .4, n = 7, S = 200, gap = 40, x0 = (W - (n * S + (n - 1) * gap)) / 2;
    rise('EVERY BATCHIM: ONE OF 7 SOUNDS', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    ['악', '안', '앋', '알', '암', '압', '앙'].forEach((c, k) => { const l = LK(['s7', k]), x = x0 + k * (S + gap), hh = hlOf(t, l);
      sCell(t, c, x, 330, S, a + .2 + k * .12, hh, { tb: a + .9 + k * .12 });
      rise(SEVENR[k], x + S / 2, 330 + S + 90, { size: 56, weight: 800, align: 'center', col: hh > .3 ? P.red : P.ink }, seg(t, a + .6 + k * .1, a + 1 + k * .1)); });
    rise('K · N · T · L · M · P · NG', W / 2, 820, { size: 40, weight: 300, track: 8, align: 'center' }, seg(t, a + 1.6, a + 2.1));
  });
}

// =====================================================================================
// SCENE 6 · real words: read first, then listen
// =====================================================================================
const WORDS = [['한국', 'hanguk', 'Korea'], ['사랑', 'sarang', 'love'], ['김치', 'gimchi', 'kimchi'], ['친구', 'chingu', 'friend'], ['학교', 'hakgyo', 'school'],
  ['공항', 'gonghang', 'airport'], ['음식', 'eumsik', 'food'], ['시간', 'sigan', 'time'], ['선생님', 'seonsaengnim', 'teacher']];
function scene6(t) {
  const tw = T0('words');
  rise('READ IT FIRST, THEN LISTEN', 160, 150, { size: 28, weight: 800, track: 5 }, seg(t, tw, tw + .5));
  WORDS.forEach(([w, rom, mean], k) => {
    const lk = koOf(['word6', w]), le = enOf(['word6', w]), x = 160 + (k % 3) * 560, y = 210 + ((k / 3) | 0) * 250, a = lk.t0 - lk.lead, S = w.length > 2 ? 96 : 110;
    if (t < a - .2) return;
    const cur = t < le.t0 + le.dur + .6, h = eo(seg(t, a - .2, a + .1)) * (cur ? 1 : 1 - eio(seg(t, le.t0 + le.dur + .4, le.t0 + le.dur + .8)));
    if (h > 0) rect(x - 16, y - 16, 520, 222 * eo(h), P.yel);
    rect(x, y, 488, 190, P.paper);
    wordCells(t, w, x + 14, y + 14, S, a, 10);
    text(w, x + 14, y + 178, { size: 50, weight: 700, fam: KR });
    rise(rom, x + 14 + measure(w, 50, 700, KR) + 16, y + 176, { size: w.length > 2 ? 30 : 36, weight: 800, col: P.red }, seg(t, lk.t0, lk.t0 + .3));
    rise(mean.toUpperCase(), w.length > 2 ? x + 432 : x + 380, y + 70, { size: w.length > 2 ? 22 : 28, weight: 800, track: 2, col: P.blue, align: 'center' }, seg(t, le.t0, le.t0 + .4));
    countdown(t, x + 440, y + 140, 34, a + .2, lk.t0 - .1, '');
  });
}

// =====================================================================================
// SCENE 7 · practice grid
// =====================================================================================
const GRID = [['각', 'gak'], ['간', 'gan'], ['갇', 'gat'], ['갈', 'gal'], ['감', 'gam'], ['갑', 'gap'], ['강', 'gang'], ['옷', 'ot'], ['앞', 'ap'], ['밖', 'bak']];
function scene7(t) {
  const s = SC(7), tr = T0('rules'), S = 150, GX = 236, x0 = 160, ys = [260, 600];
  rise('SAY IT FIRST', 160, 130, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', 160 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 130, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  rise('THE 7 END SOUNDS', 160, 225, { size: 26, weight: 800, track: 4 }, seg(t, tr + .5, tr + .9));
  rise('SPELLED ANOTHER WAY', 160, 565, { size: 26, weight: 800, track: 4, col: P.red }, seg(t, tr + .7, tr + 1.1));
  GRID.forEach(([c, r], i) => { const l = LK(['quiz', i]), row = i < 7 ? 0 : 1, col = i < 7 ? i : i - 7, x = x0 + col * GX, y = ys[row], a = s.t0 + 4 + i * .08;
    const h = eo(seg(t, l.t0 - l.lead, l.t0 - l.lead + .3)) * (1 - eio(seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7)));
    sCell(t, c, x, y, S, a, h, { tb: a + .9 });
    rise(r.toUpperCase(), x + S / 2, y + S + 60, { size: 34, weight: 800, align: 'center', col: t < l.t0 ? P.tint : t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 4, y + 4, 30, l.t0 - l.lead + .2, l.t0 - .1, ''); });
}

// =====================================================================================
// SCENE 8 · mini quiz
// =====================================================================================
const QUIZ = [{ q: 'Which word did you hear?', syl: ['반', '밤', '방'], ans: 2 }, { q: 'Which one is it?', syl: ['박', '받', '밥'], ans: 2 },
  { q: 'How do you say 옷?', txt: ['OS', 'OT', 'O'], ans: 1, show: '옷' }, { q: "Which word means 'friend'?", words: ['친구', '한국', '사랑'], ans: 0 }];
function scene8(t) {
  const s = SC(8);
  for (let q = 0; q < 4; q++) {
    const la = LK(['ask', q]), lp = LK(['play', q]), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4, Q8 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 300, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q8.q, 296, 270, { size: 72, weight: 800, track: -1, fam: Q8.show ? KR : SANS }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1350, 230, lp.t0, lp.t0 + lp.dur);
      if (Q8.show) { rect(1380, 130, 180, 180, P.paper); cell(1380, 130, 180, P.grey, false); syl3(Q8.show, 1380, 130, 180, t, a + .6); }
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const x = 300 + k * 420, y = 360, S = 260, ok = k === Q8.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, S + 32, (S + 32) * eo(rv), P.yel);
        rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
        const dim = rv > .5 && !ok;
        if (Q8.syl) syl3(Q8.syl[k], x, y, S, 1e9, -1e9, { mono: dim ? P.tint : null });
        else if (Q8.txt) text(Q8.txt[k], x + S / 2, y + S / 2 + 6, { size: 110, weight: 800, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        else text(Q8.words[k], x + S / 2, y + S / 2 + 4, { size: 96, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        rise('ABC'[k], x + S / 2, y + S + 70, { size: 44, weight: 800, align: 'center', col: dim ? P.grey : P.ink }, ap);
        if (ok && rv > 0) { const c = eio(seg(t, ln.t0 + .2, ln.t0 + .6)); line([[x + S - 60, y + S - 30], [x + S - 30, y + S]].map((p, j) => j ? [lerp(x + S - 60, p[0], c), lerp(y + S - 30, p[1], c)] : p), P.red, 12);
          if (c >= 1) line([[x + S - 30, y + S], [x + S + 30, y + S - 90].map((v, j) => lerp([x + S - 30, y + S][j], v, eio(seg(t, ln.t0 + .6, ln.t0 + .9))))], P.red, 12); }
      });
      const c0 = lp ? lp.t0 + lp.dur + .15 : la.t0 + la.dur + .15;
      countdown(t, 1700, 490, 76, c0, ln.t0 - .1, 'THINK');
      for (let k = 0; k < 4; k++) { const done = k < q || (k === q && t > ln.t0); disc(1600 + k * 60, 120, 20, done ? P.red : P.tint); }
    });
  }
}

// =====================================================================================
// SCENE 9 · ending, and the end screen
// =====================================================================================
const ALL19 = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ'];
const ALL21 = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔㅒㅖㅘㅙㅚㅝㅞㅟㅢ'];
function scene9(t) {
  const s = SC(9), tn = T0('next'), a = s.t0 + 2.6, t2 = T0('sum2');
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('7', 140, 620, { size: 480, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('END SOUNDS', 150, 720, { size: 40, weight: 700, track: 8 }, seg(t, a + .4, a + .9));
    [['HUM', ['ㄴ', 'ㅁ', 'ㅇ', 'ㄹ'], ['N', 'M', 'NG', 'L'], t2], ['STOP', ['ㄱ', 'ㄷ', 'ㅂ'], ['K', 'T', 'P'], t2 + enOf('sum2').dur * .5]].forEach(([lab, ls, rs, aa], k) => {
      const y = 150 + k * 340; rise(lab, 700, y + 60, { size: 44, weight: 800, track: 4, col: k ? P.red : P.ink }, seg(t, aa, aa + .4));
      ls.forEach((ch, j) => { cCell(t, ch, 700 + j * 230, y + 90, 170, aa + .2 + j * .15, { mono: P.red });
        rise(rs[j], 700 + j * 230 + 85, y + 310, { size: 40, weight: 800, align: 'center' }, seg(t, aa + .4 + j * .15, aa + .8 + j * .15)); }); });
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 7', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('READING PRACTICE', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    rise('30 REAL WORDS · LINKING', 160, 410, { size: 36, weight: 300, track: 6 }, seg(t, tn + .6, tn + 1.1));
    const le = enOf('next'), b = le.t0 + le.dur * .7;
    wordCells(t, '음악', 160, 480, 200, b - .6, 14);
    const mp = eio(seg(t, b + 1.2, b + 2)); if (mp > 0) { arrow(160 + 160, 700, 160 + 160 + 160 * mp, 700, P.red, 1); }
    rise('→ [으막] EU-MAK', 640, 620, { size: 80, weight: 700, fam: KR, col: P.red }, seg(t, b + 1.6, b + 2.1));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 760, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 818, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  ['각', '간', '갈', '감', '갑', '강'].forEach((c, i) => syl3(c, 150 + i * 160, 150, 120, t, a + .2 + i * .1, { tb: a + .8 + i * .1 }));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 7 – READING PRACTICE', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 7 – READING PRACTICE', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1600, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 감사합니다', 160, 940, { size: 30, weight: 700, fam: KR, track: 4 }, seg(t, a + 2.4, a + 2.9));
}
