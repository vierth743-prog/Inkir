// =====================================================================================
// chapter card at the head of each scene
// =====================================================================================
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 8 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) { const k = clamp(dp * 3) * (1 - eio(seg(t, b, b + .4)));
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); cons('ㄲ', -70, -70, 140, { mono: P.red, th: 22 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12 }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 4 · HANGUL PART 3', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
// progress: five squares, learned ones in ink, the current one red
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 5; i++) { const k = back(seg(t, a + i * .05, a + .3 + i * .05)), s = 26 * k;
    rect(1560 + i * 40 + (26 - s) / 2, 70 + (26 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`TENSE ${String(cur + 1).padStart(2, '0')} / 05`, 1560, 136, { size: 22, weight: 700, track: 5 }, p);
}
// slide a whole screen in from the right at a, out to the left at b
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
const koOf = (...k) => LKS(...k).find(l => l.voice === 'ko'), enOf = (...k) => LKS(...k).find(l => l.voice === 'en');
// the n-th of m parts of a clip (a set like 가, 카, 까 is said in three even parts)
const partHl = (t, l, j, m) => { if (!l) return 0; const a = l.t0 + l.dur * j / m, b = l.t0 + l.dur * (j + 1) / m;
  return eo(seg(t, a - .12, a + .05)) * (1 - eio(seg(t, j < m - 1 ? b : b + .4, (j < m - 1 ? b : b + .4) + .15))); };
// a syllable in a notebook cell, yellow behind it while highlighted
function sylCell(t, ch, v, x, y, S, a, h = 0) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); syl(ch, v, x, y, S, t, a);
}
// a consonant alone in a cell
function consCell(t, ch, x, y, S, a, o = {}) {
  if (t < a) return; if (o.h > 0) rect(x - 12, y - 12, S + 24, (S + 24) * eo(o.h), P.yel);
  rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); cons(ch, x + S * .12, y + S * .12, S * .76, { ...buildC(t, a, ch, o.sd || .14), mono: o.mono, plain: o.plain });
}
// a word made of syllable blocks
function wordBlocks(t, bl, x, y, S, a, gap = 16) { bl.forEach(([ch, v], j) => sylCell(t, ch, v, x + j * (S + gap), y, S, a + j * .25)); }
// a throat drawn tight: two red bars squeezing in (tense, no air)
function tight(t, x, y, a, b, s = 1) {
  const p = eo(seg(t, a, a + .25)) * (1 - eio(seg(t, b, b + .4))); if (p <= 0) return;
  const d = lerp(60, 18, p) * s; rect(x - d - 16 * s, y - 50 * s, 16 * s, 100 * s, P.red); rect(x + d, y - 50 * s, 16 * s, 100 * s, P.red);
  line([[x - 90 * s, y - 70 * s], [x - d - 20 * s, y]], P.red, 4); line([[x + 90 * s, y - 70 * s], [x + d + 20 * s, y]], P.red, 4);
}

// =====================================================================================
// SCENE 1 · WELCOME (the hook first: 가, 카, 까)
// =====================================================================================
const L1 = sceneLines(1);
function scene1(t) {
  const out = L1[L1.length - 1].t0 + .6, L = n => L1[n].t0;
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  rise('LESSON 4', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('3', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  const th = L(4), hp = back(seg(t, th + .4, th + .9)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 240 * hp, 104, P.yel);
  rise('된소리', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, th + .6, th + 1.2), seg(t, out + .2, out + .7));
  rise('= TENSE CONSONANTS', 410, 768, { size: 50, weight: 300, track: 6 }, seg(t, th + .9, th + 1.4), seg(t, out + .2, out + .7));
  // right page: the three sounds, then lesson 3's consonants, then the five tense ones, then the goal, then the pencil
  const lh = LK('hook3');
  wipe(t, .4, L(3) - .3, 1060, 120, 820, 760, () => {
    ['ㄱ', 'ㅋ', 'ㄲ'].forEach((ch, k) => { const x = 1090 + k * 260, y = 260, S = 220;
      sylCell(t, ch, 'ㅏ', x, y, S, .8 + k * .3, partHl(t, lh, k, 3));
      rise(SYLA[ch], x + S / 2, y + S + 96, { size: 80, weight: 700, fam: KR, align: 'center' }, seg(t, lh.t0 + lh.dur * k / 3, lh.t0 + lh.dur * k / 3 + .3));
      rise(ROMA[ch].toUpperCase(), x + S / 2, y + S + 156, { size: 40, weight: 800, align: 'center', col: P.red }, seg(t, lh.t0 + lh.dur * k / 3, lh.t0 + lh.dur * k / 3 + .3));
      rise(KIND[k], x + S / 2, y - 30, { size: 24, weight: 700, track: 4, align: 'center', col: k === 2 ? P.red : P.ink }, seg(t, L(2) + .3 + k * .4, L(2) + .7 + k * .4)); });
    rise('THREE DIFFERENT SOUNDS', 1090, 720, { size: 30, weight: 800, track: 5 }, seg(t, L(2) + 2.4, L(2) + 2.9));
  });
  wipe(t, L(3) - .3, L(4) - .3, 1060, 150, 820, 700, () => {
    CON.forEach((c, i) => { const x = 1090 + (i % 7) * 112, y = 230 + ((i / 7) | 0) * 160, s = 92, a = L(3) + .3 + i * .12;
      if (t > a) { cell(x, y, s, P.tint, false); cons(c.ch, x + 10, y + 10, s - 20, { ...buildC(t, a, c.ch, .12), mono: t > L(3) + 3 ? P.grey : null }); } });
    rise('LESSON 3 · 14 BASIC CONSONANTS', 1090, 620, { size: 26, weight: 700, track: 6 }, seg(t, L(3) + 1, L(3) + 1.5));
    const ck = eio(seg(t, L(3) + 3, L(3) + 3.6)); if (ck > 0) line([[1640, 600], [1660, 620], [1700, 570]].map((p, j) => j ? [lerp(1640, p[0], ck), lerp(600, p[1], ck)] : p), P.red, 8);
  });
  wipe(t, L(4) - .3, L(5) - .3, 1060, 150, 820, 700, () => {
    DCON.forEach((c, i) => { const x = 1090 + i * 150, y = 300, s = 130, a = L(4) + .4 + i * .3;
      if (t > a) { rect(x, y, s, s, P.paper); cell(x, y, s, P.grey, false); cons(c.ch, x + 12, y + 12, s - 24, buildC(t, a, c.ch, .1)); } });
    rise('5 TENSE CONSONANTS', 1090, 540, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, L(4) + 2, L(4) + 2.5));
  });
  wipe(t, L(5) - .3, L(6) - .3, 1060, 150, 820, 700, () => {
    ['ㄱ', 'ㅋ', 'ㄲ'].forEach((ch, k) => sylCell(t, ch, 'ㅏ', 1100 + k * 190, 200, 160, L(5) + 1 + k * .4));
    rise('가 · 카 · 까', 1100, 480, { size: 56, weight: 700, fam: KR }, seg(t, L(5) + 2, L(5) + 2.4));
    wordBlocks(t, [['ㅇ', 'ㅏ'], ['ㅃ', 'ㅏ']], 1100, 540, 140, L(5) + 3.2);
    wordBlocks(t, [['ㅌ', 'ㅗ'], ['ㄲ', 'ㅣ']], 1440, 540, 140, L(5) + 3.8);
    rise('아빠', 1100, 770, { size: 50, weight: 700, fam: KR }, seg(t, L(5) + 4, L(5) + 4.4)); rise('토끼', 1440, 770, { size: 50, weight: 700, fam: KR }, seg(t, L(5) + 4.4, L(5) + 4.8));
  });
  wipe(t, L(6) - .3, out, 1060, 120, 820, 760, () => {
    const a = L(6) + .2; rect(1120, 170, 560, 600, P.paper); cell(1120, 170, 560, P.grey);
    const gr = clamp((t - a - .3) / 1.6); cons('ㄲ', 1176, 226, 448, { grow: gr, mono: P.ink });
    const N = CG['ㄲ'].length, k = Math.min(N - 1, Math.floor(gr * N)), f = clamp(gr * N - k), [u, v] = polyAt(CG['ㄲ'][k].p, f), px = 1176 + u * 448, py = 226 + v * 448;
    g.save(); g.translate(px, py); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE EACH LETTER AS YOU HEAR IT', 1120, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
}

// =====================================================================================
// SCENE 2 · SOFT, STRONG, TIGHT
// =====================================================================================
function kindsScreen(t, a) {
  rise('THREE KINDS OF SOUND', 200, 180, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
  [0, 1, 2].forEach(k => {
    const x = 200 + k * 540, y = 300, S = 280, le = enOf(['kind', k]), lk = koOf(['kind', k]), on = t > le.t0 - .2;
    const h = on ? eo(seg(t, le.t0 - .2, le.t0 + .1)) * (k < 2 ? 1 - eio(seg(t, enOf(['kind', k + 1]).t0 - .3, enOf(['kind', k + 1]).t0)) : 1) : 0;
    rise(KIND[k], x, y - 30, { size: 40, weight: 800, track: 4, col: k === 2 ? P.red : P.ink }, seg(t, a + .3 + k * .2, a + .7 + k * .2));
    sylCell(t, ['ㄱ', 'ㅋ', 'ㄲ'][k], 'ㅏ', x, y, S, le.t0, h);
    rise(['soft, relaxed', 'a strong puff of air', 'no air · a tight throat'][k], x, y + S + 80, { size: 34, weight: 500, col: P.blue }, seg(t, le.t0 + .5, le.t0 + 1));
    if (k < 2) puff(t, x + S + 20, y + S / 2, lk.t0, lk.t0 + lk.dur + (k ? .4 : 0), k ? 200 : 60);
    else tight(t, x + S / 2, y + S + 200, lk.t0 - .1, lk.t0 + lk.dur + .8, .8);
    if (k === 2 && t > le.t0 + 1.5) { rise('AIR: NONE', x, y + S + 140, { size: 26, weight: 700, track: 4, col: P.red }, seg(t, le.t0 + 1.5, le.t0 + 1.9)); }
    else if (k < 2) rise(k ? 'AIR: A LOT' : 'AIR: A LITTLE', x, y + S + 140, { size: 26, weight: 700, track: 4 }, seg(t, le.t0 + 1.2, le.t0 + 1.6));
  });
}
// the paper test: a face in profile, a strip of paper hanging in front of the lips
function paperScreen(t, a) {
  const op = back(seg(t, a, a + .5)); if (op <= 0) return;
  g.save(); g.translate(560, 520); g.scale(op, op);
  disc(0, 0, 230, P.tint); rect(150, 40, 110, 70, P.tint); disc(60, -40, 22, P.ink);
  g.fillStyle = P.yel; g.beginPath(); g.roundRect(210, 60, 60, 46, 20); g.fill(); g.restore();
  let ang = 0, cur = -1;
  for (let k = 0; k < 3; k++) { const l = koOf(['test', k]); if (t > enOf(['test', k]).t0 - .2) cur = k;
    const env = eo(seg(t, l.t0, l.t0 + .12)) * (1 - eio(seg(t, l.t0 + l.dur + .1, l.t0 + l.dur + .9)));
    ang += [.22, .8, .03][k] * env * (.85 + .15 * Math.sin(t * 23)); if (k < 2) puff(t, 850, 600, l.t0, l.t0 + l.dur, k ? 150 : 40); }
  const hx = 900, hy = 330; line([[hx - 80, hy], [hx + 80, hy]], P.ink, 8);
  g.save(); g.translate(hx, hy); g.rotate(-ang); rect(-36, 0, 72, 300 * eo(seg(t, a + .4, a + .9)), P.paper); line([[-36, 0], [-36, 300], [36, 300], [36, 0]].map(p => [p[0], p[1] * eo(seg(t, a + .4, a + .9))]), P.ink, 4); g.restore();
  rise('THE PAPER TEST', 1200, 260, { size: 40, weight: 800, track: 6 }, seg(t, a + .2, a + .7));
  [0, 1, 2].forEach(k => { const l = enOf(['test', k]), y = 400 + k * 150, on = t > l.t0 - .2;
    if (!on) return; const hl = k === cur;
    if (hl) rect(1186, y - 70, 560, 110, P.yel);
    text(SYLA[['ㄱ', 'ㅋ', 'ㄲ'][k]], 1210, y + 10, { size: 80, weight: 700, fam: KR });
    rise(['MOVES A LITTLE', 'FLIES!', 'HARDLY MOVES'][k], 1360, y, { size: 34, weight: 800, track: 3, col: k === 1 ? P.red : P.ink }, seg(t, l.t0 + .4, l.t0 + .8)); });
}
function eqDouble(t, a, base, dbl, label) {
  const y = 300, S = 280;
  consCell(t, base, 160, y, S, a, { sd: .3, plain: true }); plus(530, y + S / 2, 80, P.ink, seg(t, a + .4, a + .7));
  consCell(t, base, 640, y, S, a + .5, { sd: .3, plain: true }); equals(1010, y + S / 2, 80, P.red, seg(t, a + 1, a + 1.3));
  if (t > a + 1.3) { rect(1110, y - 10, S + 20, S + 20, P.yel); consCell(t, dbl, 1120, y, S, a + 1.3, { sd: .25 }); }
  rise(label, 160, y + S + 120, { size: 40, weight: 700, fam: MIX }, seg(t, a + 2, a + 2.5));
}
function scene2(t) {
  const s = SC(2), t3 = T0('three'), tp = T0('paper'), tw = T0('write'), td = T0('double5'), tss = T0('ssang'), ta = T0('withA'), out = s.t1 - .5;
  wipe(t, t3 - .3, tp - .3, 0, 60, W, 900, () => kindsScreen(t, t3));
  wipe(t, tp - .3, tw - .3, 0, 60, W, 900, () => paperScreen(t, tp));
  wipe(t, tw - .3, td - .3, 0, 60, W, 900, () => { eqDouble(t, tw + .3, 'ㄱ', 'ㄲ', 'WRITE IT TWICE, A LITTLE NARROWER');
    rise('ㄱ + ㄱ = ㄲ', 1120, 230, { size: 40, weight: 700, fam: MIX, col: P.red }, seg(t, tw + 2, tw + 2.4)); });
  wipe(t, td - .3, tss - .3, 0, 60, W, 900, () => {
    rise('ONLY FIVE CAN DOUBLE', 200, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, td, td + .5));
    DCON.forEach((c, k) => { const x = 200 + k * 320, a = td + .6 + k * .5, b = CON[c.base];
      consCell(t, b.ch, x, 240, 170, a, { plain: true });
      arrow(x + 85, 440, x + 85, 500, P.ink, eio(seg(t, a + .3, a + .6)));
      consCell(t, c.ch, x, 520, 170, a + .5);
      rise(b.name, x, 760, { size: 40, weight: 700, fam: KR }, seg(t, a, a + .4));
      rise(b.rn, x, 810, { size: 28, weight: 500, col: P.grey }, seg(t, a + .1, a + .5)); });
  });
  wipe(t, tss - .3, ta - .3, 0, 60, W, 900, () => {
    const p = back(seg(t, tss + .3, tss + .8)); if (p > 0) { rect(200, 220, 320 * p, 320 * p, P.red); if (p > .9) text('쌍', 360, 385, { size: 220, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); }
    rise('= TWIN', 600, 420, { size: 120, weight: 800, track: -2 }, seg(t, tss + 1, tss + 1.5));
    rise('SSANG', 606, 490, { size: 40, weight: 500, track: 8, col: P.grey }, seg(t, tss + 1.2, tss + 1.7));
    rise('쌍 + 기역 = 쌍기역', 200, 700, { size: 80, weight: 700, fam: KR }, seg(t, tss + 2.4, tss + 2.9));
    rise('ssang + giyeok = ssanggiyeok', 206, 780, { size: 40, weight: 500, col: P.blue }, seg(t, tss + 2.8, tss + 3.3));
  });
  wipe(t, ta - .3, out, 0, 60, W, 900, () => {
    const y = 260, S = 300, a = ta + .3;
    cell(160, y, S, P.grey); cons('ㄲ', 190, y + 30, S - 60, buildC(t, a, 'ㄲ', .2));
    plus(570, y + S / 2, 90, P.ink, seg(t, a + .4, a + .8));
    cell(680, y, S, P.grey); vowel('ㅏ', 710, y + 30, S - 60, buildAt(t, a + .6, 'ㅏ'));
    equals(1090, y + S / 2, 90, P.red, seg(t, a + 1.6, a + 2));
    if (t > a + 1.9) { rect(1200, y, S, S, P.yel); syl('ㄲ', 'ㅏ', 1200, y, S, t, a + 1.9); }
    rise('까 = KKA', 1200, y + S + 120, { size: 70, weight: 700, fam: MIX }, seg(t, a + 3, a + 3.5));
    rise('EVERY TENSE CONSONANT, SAID WITH ㅏ', 160, y - 60, { size: 28, weight: 700, track: 4, fam: MIX, col: P.red }, seg(t, a + 3.4, a + 3.9));
  });
}

// =====================================================================================
// SCENE 3 · the five tense consonants, one screen each
// =====================================================================================
function consScreen(t, i) {
  const c = DCON[i], b = CON[c.base], tn = T0(['name', i]), tt = T0(['tip', i]), lm = LK(['model', i]), la = LK(['again', i]), N = CG[c.ch].length;
  const CX = 150, CY = 160, CS = 600;
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`TENSE CONSONANT ${String(i + 1).padStart(2, '0')}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  cons(c.ch, CX + CS * .08, CY + CS * .1, CS * .84, buildC(t, tn, c.ch, .3));
  strokeNums(c.ch, CX + CS * .08, CY + CS * .1, CS * .84, seg(t, tn + .3 * N, tn + .3 * N + .4) * (1 - seg(t, tt + 3, tt + 3.4)));
  let rs = 180; const rw = measure(c.rom, rs, 800, SANS, -4); if (rw > 520) rs *= 520 / rw;
  rise(c.rom, 880, 360, { size: rs, weight: 800, track: -4 }, seg(t, tn + .2, tn + .7));
  rise(`${c.name}  ·  ${c.rn}`, 886, 452, { size: 46, weight: 600, fam: MIX }, seg(t, tn + .4, tn + .9));
  rise(c.like, 886, 516, { size: 36, weight: 500, col: P.blue }, seg(t, tt, tt + .5));
  const wr = Math.min(measure(c.rom, rs, 800, SANS, -4), 520);
  for (const l of [lm, la].filter(Boolean)) speaker(t, Math.min(880 + wr + 70, 1480), 300, l.t0, l.t0 + l.dur);
  const pp = back(seg(t, tn + .3 * N, tn + .3 * N + .5)); if (pp > 0) { const s = 200 * pp; rect(1600 + (200 - s), 170, s, s, P.blue);
    if (pp > .9) text(c.ch, 1700, 272, { size: 150, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); rise('IN PRINT', 1600, 410, { size: 22, weight: 700, track: 6 }, seg(t, tn + .3 * N + .3, tn + .3 * N + .7)); }
  // with ㅏ
  const sa = lm.t0 - .9, sp = seg(t, sa, sa + .4);
  if (sp > 0) { rise('WITH ㅏ', 880, 588, { size: 22, weight: 700, track: 5, fam: MIX }, sp);
    const h = hlOf(t, lm) || hlOf(t, la); if (h > 0) rect(866, 606, 228, 228 * eo(h), P.yel);
    rect(880, 620, 200, 200, P.paper); cell(880, 620, 200, P.grey, false); syl(c.ch, 'ㅏ', 880, 620, 200, t, sa);
    rise(`${c.syl}  ${c.sr}`, 880, 900, { size: 50, weight: 700, fam: MIX }, seg(t, lm.t0, lm.t0 + .4));
    for (const l of [lm, la]) tight(t, 1180, 900, l.t0 + l.dur * .4, l.t0 + l.dur + .2, .5); }
  // two of the plain letter
  const ep = seg(t, tt + .2, tt + .6);
  if (ep > 0) { const x0 = 1200, y0 = 640;
    rise('TWO OF ' + b.name, x0, y0 - 16, { size: 22, weight: 700, track: 5, col: P.grey, fam: MIX }, ep);
    cons(b.ch, x0, y0, 90, { mono: P.ink, grow: eo(ep), plain: true }); plus(x0 + 122, y0 + 45, 30, P.ink, seg(t, tt + .4, tt + .8));
    cons(b.ch, x0 + 152, y0, 90, { mono: P.red, grow: eo(seg(t, tt + .6, tt + 1)) }); equals(x0 + 272, y0 + 45, 28, P.ink, seg(t, tt + .8, tt + 1.2));
    cons(c.ch, x0 + 302, y0, 90, { grow: eo(seg(t, tt + 1, tt + 1.6)) });
    text(`${b.rn} → ${c.rn}`, x0, y0 + 136, { size: 26, weight: 600, track: 1 }); }
  const pauses = [[lm.t0 + lm.dur + .15, la.t0 - .1]]; const nx = nextAfter(la); pauses.push([la.t0 + la.dur + .15, nx.t0 - .15]);
  for (const [a, bb] of pauses) countdown(t, 1690, 690, 72, a, bb);
  progress(t, i, tn - .5);
}
function whip(t, tb, drawOld, drawNew) {
  const p = eio(seg(t, tb - .35, tb + .35));
  if (p <= 0) { drawOld(); return; } if (p >= 1) { drawNew(); return; }
  g.save(); g.translate(-W * p, 0); drawOld(); g.restore();
  g.save(); g.translate(W * (1 - p), 0); drawNew(); g.restore();
  for (let k = 0; k < 3; k++) { const y = 300 + k * 190, x = W * (1.2 - p * 1.6) + k * 140; rect(x, y, 700, 4, P.grey); }
}
function consSequence(t, idx) {
  const starts = idx.map(i => T0(['name', i]) - .55);
  let k = starts.findIndex((s, j) => t < (starts[j + 1] ?? 1e9) && t >= s - .35); if (k < 0) k = 0;
  const tb = starts[k + 1];
  if (tb != null && t > tb - .35) { whip(t, tb, () => consScreen(t, idx[k]), () => consScreen(t, idx[k + 1])); return; }
  consScreen(t, idx[k]);
}
function scene3(t) {
  const tAll = T0('all5') - .4;
  stage(t, -1e9, tAll, () => consSequence(t, [0, 1, 2, 3, 4]));
  stage(t, tAll, 1e9, () => { rise('ALL FIVE, WITH ㅏ', 200, 220, { size: 30, weight: 800, track: 5, fam: MIX, col: P.red }, seg(t, tAll, tAll + .5));
    DCON.forEach((c, k) => { const x = 200 + k * 320, y = 300, S = 260, a = tAll + .1 + k * .12, h = hlOf(t, LK(['all5', k]));
      sylCell(t, c.ch, 'ㅏ', x, y, S, a, h);
      rise(c.syl, x + S / 2, y + S + 100, { size: 80, weight: 700, fam: KR, align: 'center' }, seg(t, a + .4, a + .8));
      rise(c.sr.toUpperCase(), x + S / 2, y + S + 170, { size: 46, weight: 800, align: 'center', col: h > .3 ? P.red : P.ink }, seg(t, a + .5, a + .9)); }); });
}

// =====================================================================================
// SCENE 4 · plain, aspirated, tense side by side; one sound changes the meaning
// =====================================================================================
function triScreen(t, a) {
  const S = 120, X = [620, 900, 1180], y0 = 200, RH = 150;
  KIND.forEach((k, j) => rise(k, X[j] + S / 2, y0 - 40, { size: 26, weight: 800, track: 4, align: 'center', col: j === 2 ? P.red : P.ink }, seg(t, a + .2 + j * .15, a + .6 + j * .15)));
  FAM3.forEach((row, r) => {
    const l = koOf(['tri', r]), y = y0 + r * RH, on = t > a + .5 + r * .2, cur = l && t > l.t0 - .4 && t < (r < 4 ? koOf(['tri', r + 1]).t0 - .4 : 1e9);
    if (!on) return;
    if (cur) rect(220, y - 14, 1560, S + 28, P.tint);
    text(CON.find(c => c.ch === row[0]).name + ' family', 240, y + 76, { size: 34, weight: 600, fam: MIX });
    const parts = row.filter(Boolean).length; let j2 = 0;
    row.forEach((ch, j) => { const x = X[j];
      if (!ch) { line([[x + 30, y + S / 2], [x + S - 30, y + S / 2]], P.grey, 6); return; }
      const h = partHl(t, l, j2++, parts);
      sylCell(t, ch, 'ㅏ', x, y, S, a + .5 + r * .2 + j * .1, h);
      text(ROMA[ch], x + S + 18, y + 76, { size: 34, weight: 800, col: h > .3 ? P.red : P.grey }); });
    if (cur && l) { const nx = nextAfter(l); countdown(t, 1640, y + S / 2, 52, l.t0 + l.dur + .2, nx.t0 - .15, ''); }
  });
}
// a small picture for each meaning
function icon(kind, x, y, s, p) {
  if (p <= 0) return; const k = back(p); g.save(); g.translate(x, y); g.scale(k * s, k * s);
  if (kind === 'sleep') { disc(0, 0, 60, P.blue); disc(24, -14, 52, P.paper); text('z', 40, -40, { size: 40, weight: 800 }); text('z', 66, -70, { size: 30, weight: 800 }); }
  else if (kind === 'cold') { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); rect(-64, -6, 128, 12, P.blue); g.restore(); } disc(0, 0, 14, P.blue); }
  else if (kind === 'salty') { g.fillStyle = P.tint; g.beginPath(); g.roundRect(-40, -40, 80, 100, 16); g.fill(); rect(-44, -64, 88, 28, P.ink); for (let i = 0; i < 3; i++) disc(-20 + i * 20, -50, 5, P.paper); for (let i = 0; i < 5; i++) disc(-30 + i * 15, 80 + (i % 2) * 14, 5, P.ink); }
  else if (kind === 'buy') { rect(-50, -30, 100, 90, P.yel); line([[-26, -30], [-26, -60], [26, -60], [26, -30]], P.ink, 8); }
  else if (kind === 'cheap') { poly([[-60, -30], [30, -30], [60, 0], [30, 30], [-60, 30]], P.red); disc(32, 0, 8, P.paper); text('₩', -14, 14, { size: 40, weight: 800, col: P.light, align: 'center' }); }
  g.restore();
}
function meaningScreen(t, a) {
  rise('ONE SOUND CHANGES THE MEANING', 200, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
  const MW = [['자다', 'jada', 'to sleep', 'sleep', [['ㅈ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['차다', 'chada', 'cold', 'cold', [['ㅊ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['짜다', 'jjada', 'salty', 'salty', [['ㅉ', 'ㅏ'], ['ㄷ', 'ㅏ']]],
    ['사다', 'sada', 'to buy', 'buy', [['ㅅ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['싸다', 'ssada', 'cheap', 'cheap', [['ㅆ', 'ㅏ'], ['ㄷ', 'ㅏ']]]];
  const second = t > koOf(['mw', '사다']).t0 - .6;
  const rows = second ? MW.slice(3) : MW.slice(0, 3);
  rows.forEach(([w, rom, mean, ic, bl], k) => {
    const lk = koOf(['mw', w]), le = enOf(['mw', w]), x = 200 + k * 560, y = 260, S = 180, a0 = lk.t0 - .5;
    if (t < a0) return; const h = hlOf(t, lk);
    if (h > 0) rect(x - 14, y - 14, 2 * S + 16 + 28, (S + 28) * eo(h), P.yel);
    wordBlocks(t, bl, x, y, S, a0);
    rise(w, x, y + S + 110, { size: 84, weight: 700, fam: KR }, seg(t, lk.t0, lk.t0 + .4));
    rise(rom, x + measure(w, 84, 700, KR) + 20, y + S + 110, { size: 40, weight: 500, col: P.grey }, seg(t, lk.t0 + .2, lk.t0 + .6));
    rise(mean.toUpperCase(), x, y + S + 180, { size: 44, weight: 800, track: 2, col: P.blue }, seg(t, le.t0 + .3, le.t0 + .7));
    icon(ic, x + 300, y + S + 330, 1, seg(t, le.t0 + .4, le.t0 + .9));
  });
}
function scene4(t) {
  const s = SC(4), tt = T0('triples'), tm = T0('meaning');
  wipe(t, tt - .3, tm - .3, 0, 60, W, 900, () => triScreen(t, tt));
  wipe(t, tm - .3, s.t1 - .4, 0, 60, W, 900, () => meaningScreen(t, tm));
}

// =====================================================================================
// SCENE 5 · real words: read first, then listen
// =====================================================================================
const WORDS = [['아빠', 'appa', 'dad', [['ㅇ', 'ㅏ'], ['ㅃ', 'ㅏ']]], ['오빠', 'oppa', 'older brother', [['ㅇ', 'ㅗ'], ['ㅃ', 'ㅏ']]], ['토끼', 'tokki', 'rabbit', [['ㅌ', 'ㅗ'], ['ㄲ', 'ㅣ']]],
  ['꼬리', 'kkori', 'tail', [['ㄲ', 'ㅗ'], ['ㄹ', 'ㅣ']]], ['가짜', 'gajja', 'fake', [['ㄱ', 'ㅏ'], ['ㅉ', 'ㅏ']]], ['아저씨', 'ajeossi', 'mister', [['ㅇ', 'ㅏ'], ['ㅈ', 'ㅓ'], ['ㅆ', 'ㅣ']]],
  ['꼬마', 'kkoma', 'little kid', [['ㄲ', 'ㅗ'], ['ㅁ', 'ㅏ']]], ['쓰다', 'sseuda', 'to write', [['ㅆ', 'ㅡ'], ['ㄷ', 'ㅏ']]], ['뼈', 'ppyeo', 'bone', [['ㅃ', 'ㅕ']]]];
function scene5(t) {
  const s = SC(5), tw = T0('words');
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
    rise(mean.toUpperCase(), x + 390 - (bl.length > 2 ? 0 : 0), y + 70, { size: 28, weight: 800, track: 2, col: P.blue, align: 'center' }, seg(t, le.t0, le.t0 + .4));
    countdown(t, x + 440, y + 140, 34, a + .2, lk.t0 - .1, '');
  });
}

// =====================================================================================
// SCENE 6 · practice grid: families in columns, the three kinds in rows
// =====================================================================================
function scene6(t) {
  const s = SC(6), tr = T0('rules'), Qs = [...Array(14).keys()].map(i => LK(['quiz', i]));
  const S = 150, GX = 290, GY = 230, x0 = 470, y0 = 190;
  rise('SAY IT FIRST', 160, 130, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', 160 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 130, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  KIND.forEach((k, r) => rise(k, 160, y0 + r * GY + 90, { size: 30, weight: 800, track: 3, col: r === 2 ? P.red : P.ink }, seg(t, tr + .5 + r * .2, tr + .9 + r * .2)));
  let i = 0;
  FAM3.forEach((row, c) => row.forEach((ch, r) => { if (!ch) return; const l = Qs[i++], x = x0 + c * GX, y = y0 + r * GY, a = s.t0 + 4 + (c * 3 + r) * .08;
    const h = eo(seg(t, l.t0 - l.lead, l.t0 - l.lead + .3)) * (1 - eio(seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7)));
    sylCell(t, ch, 'ㅏ', x, y, S, a, h);
    rise(ROMA[ch].toUpperCase(), x + S + 14, y + S - 10, { size: 36, weight: 800, col: t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 4, y + 4, 30, l.t0 - l.lead + .2, l.t0 - .1, ''); }));
}

// =====================================================================================
// SCENE 7 · mini quiz: train your ears
// =====================================================================================
const QUIZ = [{ q: 'Which one did you hear?', opts: [['ㄷ', 'ㅏ'], ['ㅌ', 'ㅏ'], ['ㄸ', 'ㅏ']], ans: 2 }, { q: 'Which one is it?', opts: [['ㅂ', 'ㅏ'], ['ㅍ', 'ㅏ'], ['ㅃ', 'ㅏ']], ans: 1 },
  { q: "Which word means 'salty'?", words: ['자다', '차다', '짜다'], ans: 2 }, { q: "Which word means 'cheap'?", words: ['사다', '싸다', '자다'], ans: 1 }];
function scene7(t) {
  const s = SC(7);
  for (let q = 0; q < 4; q++) {
    const la = LK(['ask', q]), lp = LK(['play', q]), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4, Q7 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 300, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q7.q, 296, 270, { size: 72, weight: 800, track: -1 }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1250, 230, lp.t0, lp.t0 + lp.dur);
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const x = 300 + k * 420, y = 360, S = 260, ok = k === Q7.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, S + 32, (S + 32) * eo(rv), P.yel);
        rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
        const dim = rv > .5 && !ok;
        if (Q7.opts) syl(Q7.opts[k][0], Q7.opts[k][1], x, y, S, 1e9, -1e9, { mono: dim ? P.tint : null });
        else text(Q7.words[k], x + S / 2, y + S / 2 + 4, { size: 96, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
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
// SCENE 8 · ending, and the end screen
// =====================================================================================
const ALL19 = [...CON.map(c => c.ch), ...DCON.map(c => c.ch)];
function scene8(t) {
  const s = SC(8), Ls = sceneLines(8), tn = T0('next'), a = s.t0 + 2.6;
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('19', 120, 640, { size: 460, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('CONSONANTS LEARNED', 140, 740, { size: 32, weight: 700, track: 6 }, seg(t, a + .4, a + .9));
    ALL19.forEach((ch, i) => { const x = 820 + (i % 7) * 140, y = 130 + ((i / 7) | 0) * 140, aa = a + .3 + i * .08, dbl = i >= 14;
      if (dbl) rect(x - 6, y - 6, 112, 112, P.yel); cell(x, y, 100, P.tint, false); cons(ch, x + 12, y + 12, 76, buildC(t, aa, ch, .1)); });
    const pd = Ls[1].t0;
    ['ㄱ', 'ㅋ', 'ㄲ'].forEach((ch, k) => sylCell(t, ch, 'ㅏ', 830 + k * 170, 590, 140, pd + .3 + k * .3));
    const pp = back(seg(t, pd + 1.6, pd + 2.1)); if (pp > 0) { g.save(); g.translate(1520, 660); g.scale(pp, pp); line([[-60, -90], [60, -90]], P.ink, 6); g.rotate(-.2); rect(-24, -90, 48, 170, P.paper); line([[-24, -90], [-24, 80], [24, 80], [24, -90]], P.ink, 3); g.restore(); }
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 5', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('COMPOUND VOWELS', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    ['애', '에', '와'].forEach((c, k) => { const p = back(seg(t, tn + .8 + k * .15, tn + 1.2 + k * .15)), x = 160 + k * 220, y = 430, S = 180 * p;
      rect(x + (180 - S) / 2, y + (180 - S) / 2, S, S, P.yel); if (p > .9) text(c, x + 90, y + 96, { size: 110, weight: 700, fam: KR, align: 'center', base: 'middle' }); });
    rise('ㅐ ㅔ ㅘ AND MORE · TWO VOWELS IN ONE', 160, 700, { size: 26, weight: 700, track: 4, fam: MIX }, seg(t, tn + 2, tn + 2.5));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 430, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 488, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  DCON.forEach((c, i) => cons(c.ch, 150 + i * 160, 150, 120, buildC(t, a + .2 + i * .1, c.ch, .08)));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 5 – COMPOUND VOWELS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 5 – COMPOUND VOWELS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1600, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 감사합니다', 160, 940, { size: 30, weight: 700, fam: MIX, track: 4 }, seg(t, a + 2.4, a + 2.9));
}
