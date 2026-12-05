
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
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); cons('ㄱ', -70, -70, 140, { mono: P.red, th: 26 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12 }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 3 · HANGUL PART 2', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
// progress: fourteen squares, learned ones in ink, the current one red
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 14; i++) { const k = back(seg(t, a + i * .03, a + .3 + i * .03)), s = 22 * k;
    rect(1440 + i * 29 + (22 - s) / 2, 74 + (22 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`CONSONANT ${String(cur + 1).padStart(2, '0')} / 14`, 1440, 136, { size: 22, weight: 700, track: 5 }, p);
}
// slide a whole screen in from the right at a, out to the left at b
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}

// =====================================================================================
// one consonant lesson screen (scenes 3 and 4)
// =====================================================================================
function consScreen(t, i) {
  const c = CON[i], tn = T0(['name', i]), tt = T0(['tip', i]), lm = LK(['model', i]), la = LK(['again', i]), N = CG[c.ch].length;
  const CX = 150, CY = 160, CS = 600;
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`CONSONANT ${String(i + 1).padStart(2, '0')}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  cons(c.ch, CX + CS * .1, CY + CS * .1, CS * .8, buildC(t, tn, c.ch));
  strokeNums(c.ch, CX + CS * .1, CY + CS * .1, CS * .8, seg(t, tn + SD * N, tn + SD * N + .4) * (1 - seg(t, tt + 3, tt + 3.4)));
  // right page: sound, name, how it sounds
  let rs = 180; const rw = measure(c.rom, rs, 800, SANS, -4); if (rw > 560) rs *= 560 / rw;
  rise(c.rom, 880, 360, { size: rs, weight: 800, track: -4 }, seg(t, tn + .2, tn + .7));
  rise(`${c.name}  ·  ${c.rn}`, 886, 452, { size: 46, weight: 600, fam: MIX }, seg(t, tn + .4, tn + .9));
  rise(c.like, 886, 516, { size: 36, weight: 500, col: P.blue }, seg(t, tt, tt + .5));
  const wr = Math.min(measure(c.rom, rs, 800, SANS, -4), 560);
  for (const l of [lm, la].filter(Boolean)) speaker(t, Math.min(880 + wr + 70, 1500), 300, l.t0, l.t0 + l.dur);
  // in print: the real glyph, set in Noto Sans KR on a blue square
  const pp = back(seg(t, tn + SD * N, tn + SD * N + .5)); if (pp > 0) { const s = 200 * pp; rect(1600 + (200 - s), 170, s, s, P.blue);
    if (pp > .9) text(c.ch, 1700, 272, { size: 150, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); rise('IN PRINT', 1600, 410, { size: 22, weight: 700, track: 6 }, seg(t, tn + SD * N + .3, tn + SD * N + .7)); }
  // with ㅏ: the syllable, built when the native speaker says it
  const sa = lm.t0 - .9, sp = seg(t, sa, sa + .4);
  if (sp > 0) { rise('WITH ㅏ', 880, 588, { size: 22, weight: 700, track: 5, fam: MIX }, sp);
    const h = hlOf(t, lm) || hlOf(t, la); if (h > 0) rect(866, 606, 228, 228 * eo(h), P.yel);
    rect(880, 620, 200, 200, P.paper); cell(880, 620, 200, P.grey, false); syl(c.ch, 'ㅏ', 880, 620, 200, t, sa);
    rise(`${c.syl}  ${c.sr}`, 880, 900, { size: 50, weight: 700, fam: MIX }, seg(t, lm.t0, lm.t0 + .4));
    if (c.air) for (const l of [lm, la]) puff(t, 1092, 720, l.t0 + l.dur * .3, l.t0 + l.dur, 90); }
  // where the shape comes from, or which letter it grows out of
  const ep = seg(t, tt + .2, tt + .6);
  if (ep > 0) {
    if (c.organ) { rise('ITS SHAPE', 1210, 640, { size: 22, weight: 700, track: 5, col: P.grey }, ep); rise(c.organ, 1210, 684, { size: 30, weight: 700, track: 2 }, seg(t, tt + .4, tt + .8)); }
    else if (c.base != null) { const b = CON[c.base], x0 = 1200, y0 = 640;
      rise('ONE MORE STROKE', x0, y0 - 16, { size: 22, weight: 700, track: 5, col: P.grey }, ep);
      cons(b.ch, x0, y0, 90, { mono: P.ink, grow: eo(ep) }); plus(x0 + 122, y0 + 45, 30, P.ink, seg(t, tt + .4, tt + .8));
      rect(x0 + 152, y0 + 39, 40 * eo(seg(t, tt + .6, tt + 1)), 12, P.red); equals(x0 + 222, y0 + 45, 28, P.ink, seg(t, tt + .8, tt + 1.2));
      cons(c.ch, x0 + 252, y0, 90, { grow: eo(seg(t, tt + 1, tt + 1.6)) });
      text(`${b.rn} → ${c.rn}`, x0, y0 + 136, { size: 28, weight: 600, track: 1 }); }
    else if (c.note) rise(c.note, 1210, 684, { size: 28, weight: 700, track: 2, fam: MIX }, seg(t, tt + .4, tt + .8));
  }
  // listening and repeating
  const pauses = [[lm.t0 + lm.dur + .15, la.t0 - .1]]; const nx = nextAfter(la); pauses.push([la.t0 + la.dur + .15, nx.t0 - .15]);
  for (const [a, b] of pauses) countdown(t, 1690, 680, 78, a, b);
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
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
// a row of syllables (recaps)
function sylRow(t, idx, x0, y0, s, gap, a, key) {
  idx.forEach((i, k) => { const x = x0 + k * (s + gap), c = CON[i], h = hlOf(t, LK([key, i]));
    if (t < a + k * .12) return;
    if (h > 0) rect(x - 14, y0 - 14, s + 28, (s + 28) * eo(h), P.yel);
    rect(x, y0, s, s, P.paper); cell(x, y0, s, P.grey, false); syl(c.ch, 'ㅏ', x, y0, s, t, a + k * .12);
    rise(c.syl, x + s / 2, y0 + s + 90, { size: 72, weight: 700, fam: KR, align: 'center' }, seg(t, a + .4 + k * .12, a + .8 + k * .12));
    rise(c.sr, x + s / 2, y0 + s + 150, { size: 44, weight: 800, align: 'center', col: h > .3 ? P.red : P.ink }, seg(t, a + .5 + k * .12, a + .9 + k * .12)); });
}

// =====================================================================================
// SCENE 1 · WELCOME
// =====================================================================================
const L1 = sceneLines(1);
function scene1(t) {
  const out = L1[L1.length - 1].t0 + .6, L = n => L1[n].t0;
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  rise('LESSON 3', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('2', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  const th = T0('hangul'), hp = back(seg(t, th + 1.2, th + 1.7)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 170 * hp, 104, P.yel);
  rise('자음', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, th + 1.4, th + 2), seg(t, out + .2, out + .7));
  rise('= CONSONANTS', 340, 768, { size: 50, weight: 300, track: 6 }, seg(t, th + 1.7, th + 2.2), seg(t, out + .2, out + .7));
  // right page: last lesson's vowels, then the fourteen consonants, then the first syllables, then the pencil
  wipe(t, 3.0, L(2) - .3, 1060, 150, 800, 680, () => {
    const vs = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ', 'ㅑ', 'ㅕ', 'ㅛ', 'ㅠ'];
    vs.forEach((v, i) => { const x = 1110 + (i % 5) * 150, y = 210 + ((i / 5) | 0) * 200, s = 120, a = 3.3 + i * .15;
      cell(x, y, s, P.tint, false); vowel(v, x + 14, y + 14, s - 28, { ...buildAt(t, a, v), mono: t > L(1) + 1.5 ? P.grey : null }); });
    rise('LESSON 2 · 10 VOWELS', 1110, 650, { size: 26, weight: 700, track: 6 }, seg(t, L(1), L(1) + .5));
    const ck = eio(seg(t, L(1) + .6, L(1) + 1.2)); if (ck > 0) line([[1500, 630], [1520, 650], [1560, 600]].map((p, j) => j ? [lerp(1500, p[0], ck), lerp(630, p[1], ck)] : p), P.red, 8);
  });
  wipe(t, L(2) - .3, L(3) - .3, 1060, 150, 820, 700, () => {
    CON.forEach((c, i) => { const x = 1090 + (i % 7) * 112, y = 230 + ((i / 7) | 0) * 160, s = 92, a = L(2) + .3 + i * .18;
      if (t > a) { cell(x, y, s, P.tint, false); cons(c.ch, x + 10, y + 10, s - 20, buildC(t, a, c.ch, .15)); } });
    rise('14 BASIC CONSONANTS', 1090, 620, { size: 26, weight: 700, track: 6, col: P.red }, seg(t, L(2) + 1, L(2) + 1.5));
  });
  wipe(t, L(3) - .3, L(4) - .3, 1060, 150, 820, 700, () => {
    [0, 1, 2].forEach((i, k) => { const x = 1100 + k * 250, y = 260, s = 210, a = L(3) + 1.2 + k * .5, c = CON[i];
      if (t > a) { rect(x, y, s, s, P.paper); cell(x, y, s, P.grey, false); syl(c.ch, 'ㅏ', x, y, s, t, a); }
      rise(c.syl, x + s / 2, y + s + 100, { size: 80, weight: 700, fam: KR, align: 'center' }, seg(t, a + .6, a + 1));
      rise(c.sr, x + s / 2, y + s + 160, { size: 44, weight: 800, align: 'center', col: P.red }, seg(t, a + .7, a + 1.1)); });
  });
  wipe(t, L(4) - .3, out, 1060, 120, 820, 760, () => {
    const a = L(4) + .2; rect(1120, 170, 560, 600, P.paper); cell(1120, 170, 560, P.grey);
    const gr = clamp((t - a - .4) / 1.6); cons('ㄱ', 1176, 226, 448, { grow: gr, mono: P.ink });
    const [u, v] = polyAt(CG['ㄱ'][0].p, gr), px = 1176 + u * 448, py = 226 + v * 448;
    g.save(); g.translate(px, py); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE EACH LETTER AS YOU HEAR IT', 1120, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
}

// =====================================================================================
// SCENE 2 · PICTURES OF YOUR MOUTH
// =====================================================================================
const BASES = [0, 1, 4, 6, 7];
// the mouth seen from the side, facing left: lips, teeth, the roof of the mouth curving down into the throat; the tongue is red
function profile(t, a, mode) {
  const op = eo(seg(t, a, a + .5));
  rect(940, 260, 760 * op, 520, P.tint);
  line([[1010, 330], [1450, 300], [1600, 350], [1650, 470], [1650, 780]].map(p => [p[0], lerp(780, p[1], op)]), P.ink, 14);
  line([[1010, 700], [1420, 720], [1560, 780]], P.ink, 14);
  rect(990, 330, 34, 56 * op, P.paper); rect(990, 644, 34, 56 * op, P.paper);
  g.fillStyle = P.yel; g.beginPath(); g.roundRect(944, 290, 52, 110 * op, 26); g.fill(); g.beginPath(); g.roundRect(944, 630, 52, 110 * op, 26); g.fill();
  const gr = clamp((t - a - .6) / 1.4);
  const pts = mode === 'g' ? [[1250, 352], [1585, 352], [1585, 700]] : [[1060, 372], [1060, 640], [1480, 640]];
  if (gr > 0) { const q = polyPart(pts, gr); line([[1040, 690], [1480, 690]], P.grey, 50); g.strokeStyle = P.red; g.lineWidth = 56; g.lineCap = 'square'; g.lineJoin = 'miter';
    g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  const hp = seg(t, a + 2.1, a + 2.5); if (hp > 0) { const [hx, hy] = mode === 'g' ? [1420, 300] : [1060, 330]; disc(hx, hy, 22 * back(hp), P.ink); }
}
function baseScreen(t, k, a) {
  const c = CON[BASES[k]], CX = 150, CY = 200, CS = 560;
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  cons(c.ch, CX + CS * .1, CY + CS * .1, CS * .8, buildC(t, a + .6, c.ch, 1.4 / CG[c.ch].length));
  rise(c.rn.toUpperCase(), CX, CY - 30, { size: 34, weight: 800, track: 6 }, seg(t, a, a + .4));
  rise(c.name, CX + measure(c.rn.toUpperCase(), 34, 800, SANS, 6) + 24, CY - 30, { size: 34, weight: 700, fam: KR, col: P.red }, seg(t, a + .1, a + .5));
  if (k < 2) profile(t, a, k ? 'n' : 'g');
  else if (k === 2) {   // the mouth from the front: lips round a square opening
    const p = back(seg(t, a, a + .5)); if (p > 0) { g.save(); g.translate(1320, 500); g.scale(p, p);
      g.fillStyle = P.yel; g.beginPath(); g.roundRect(-300, -200, 600, 400, 120); g.fill(); rect(-190, -110, 380, 220, P.ink); g.restore(); }
    cons('ㅁ', 1320 - 210, 500 - 210, 420, { grow: clamp((t - a - .6) / 1.4), mono: P.red, th: 30, reg: [-.02, .18, 1.04, .64] });
  } else if (k === 3) {   // a tooth
    const p = back(seg(t, a, a + .5)); if (p > 0) { g.save(); g.translate(1320, 500); g.scale(p, p);
      poly([[-170, 200], [-190, -40], [0, -230], [190, -40], [170, 200], [60, 200], [0, 120], [-60, 200]], P.paper);
      line([[-170, 200], [-190, -40], [0, -230], [190, -40], [170, 200], [60, 200], [0, 120], [-60, 200], [-170, 200]], P.ink, 10); g.restore(); }
    cons('ㅅ', 1320 - 180, 500 - 200, 360, { grow: clamp((t - a - .6) / 1.4), mono: P.red, th: 30 });
  } else {   // the throat: a round opening
    const p = back(seg(t, a, a + .5)); disc(1320, 500, 250 * p, P.tint); disc(1320, 500, 150 * p, P.ink);
    const gr = clamp((t - a - .6) / 1.4); if (gr > 0) { g.strokeStyle = P.blue; g.lineWidth = 34; g.beginPath(); g.arc(1320, 500, 168, -Math.PI / 2, -Math.PI / 2 + TAU * gr); g.stroke(); }
  }
  rise(c.organ, 940, 880, { size: 52, weight: 800, track: 2 }, seg(t, a + .5, a + 1));
}
const FAM = [['ㄱ', 'ㅋ'], ['ㄴ', 'ㄷ', 'ㅌ'], ['ㅁ', 'ㅂ', 'ㅍ'], ['ㅅ', 'ㅈ', 'ㅊ'], ['ㅇ', 'ㅎ']];
const FAMLAB = ['TONGUE BACK', 'TONGUE TIP', 'MOUTH', 'TOOTH', 'THROAT'];
function scene2(t) {
  const s = SC(2), tp = T0('pictures'), tb = [0, 1, 2, 3, 4].map(k => T0(['base', k])), ta = T0('add'), tf = T0('families'), to = T0('order'), tw = T0('withA'), out = s.t1 - .5;
  wipe(t, tp - .3, tb[0] - .3, 0, 100, W, 820, () => {
    BASES.forEach((i, k) => { const x = 290 + k * 280, y = 330, S = 220, a = tp + .4 + k * .3, c = CON[i];
      cell(x, y, S, P.grey, false); cons(c.ch, x + 26, y + 26, S - 52, buildC(t, a, c.ch, .2));
      rise(FAMLAB[k], x + S / 2, y + S + 70, { size: 26, weight: 700, track: 4, align: 'center' }, seg(t, a + .5, a + .9)); });
    rise('FIVE PICTURES', 290, 260, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tp + .2, tp + .6));
  });
  for (let k = 0; k < 5; k++) wipe(t, tb[k] - .3, (k < 4 ? tb[k + 1] : ta) - .3, 0, 100, W, 860, () => baseScreen(t, k, tb[k]));
  // families: add a stroke, the sound gets stronger
  wipe(t, ta - .3, to - .3, 0, 60, W, 900, () => {
    rise('ADD A STROKE  →  A STRONGER SOUND', 500, 150, { size: 30, weight: 800, track: 4 }, seg(t, ta, ta + .5));
    FAM.forEach((row, r) => { const y = 180 + r * 140, a = r === 0 ? ta + .4 : tf + .2 + (r - 1) * .45;
      rise(FAMLAB[r], 160, y + 76, { size: 26, weight: 700, track: 4, col: P.grey }, seg(t, a, a + .4));
      row.forEach((ch, j) => { const x = 500 + j * 240, aa = a + j * .35; if (t < aa) return;
        if (j === 0) rect(x - 8, y - 8, 136, 136, P.yel); rect(x, y, 120, 120, P.paper); cell(x, y, 120, P.grey, false);
        cons(ch, x + 14, y + 14, 92, buildC(t, aa, ch, .14));
        if (j > 0) arrow(x - 90, y + 60, x - 30, y + 60, P.ink, eio(seg(t, aa - .2, aa + .1))); }); });
    const ra = tf + 2.4; if (t > ra) { const x = 1340, y = 348; cell(x, y, 120, P.grey, false); cons('ㄹ', x + 14, y + 14, 92, { ...buildC(t, ra, 'ㄹ', .14), mono: P.grey });
      rise('+ ㄹ, THE ODD ONE', x + 150, y + 76, { size: 26, weight: 700, track: 3, fam: MIX, col: P.grey }, seg(t, ra + .3, ra + .7)); }
  });
  // stroke order, shown on ㄹ
  wipe(t, to - .3, tw - .3, 0, 60, W, 900, () => {
    const CX = 200, CY = 180, CS = 600, a = to + .4;
    rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
    cons('ㄹ', CX + 60, CY + 60, CS - 120, buildC(t, a, 'ㄹ', 1.0)); strokeNums('ㄹ', CX + 60, CY + 60, CS - 120, seg(t, a, a + .4));
    rise('TOP → BOTTOM', 940, 420, { size: 80, weight: 800, track: -1 }, seg(t, a + .3, a + .8));
    rise('LEFT → RIGHT', 940, 530, { size: 80, weight: 800, track: -1, col: P.red }, seg(t, a + 1.2, a + 1.7));
    rise('ㄹ IS WRITTEN IN THREE STROKES', 946, 610, { size: 28, weight: 700, track: 3, fam: MIX }, seg(t, a + 2, a + 2.5));
  });
  // a consonant needs a vowel: ㄱ + ㅏ = 가
  wipe(t, tw - .3, out, 0, 60, W, 900, () => {
    const y = 260, S = 300, a = tw + .3;
    cell(160, y, S, P.grey); cons('ㄱ', 190, y + 30, S - 60, buildC(t, a, 'ㄱ', .5));
    plus(570, y + S / 2, 90, P.ink, seg(t, a + .4, a + .8));
    cell(680, y, S, P.grey); vowel('ㅏ', 710, y + 30, S - 60, buildAt(t, a + .6, 'ㅏ'));
    equals(1090, y + S / 2, 90, P.red, seg(t, a + 1.6, a + 2));
    if (t > a + 1.9) { rect(1200, y, S, S, P.yel); syl('ㄱ', 'ㅏ', 1200, y, S, t, a + 1.9); }
    rise('가 = GA', 1200, y + S + 120, { size: 70, weight: 700, fam: MIX }, seg(t, a + 3, a + 3.5));
    rise('EVERY CONSONANT, SAID WITH ㅏ', 160, y - 60, { size: 28, weight: 700, track: 4, fam: MIX, col: P.red }, seg(t, a + 3.4, a + 3.9));
  });
}

// =====================================================================================
// SCENE 3 / 4 · the consonants
// =====================================================================================
function scene3(t) {
  const tAll = T0('all7') - .4;
  stage(t, -1e9, tAll, () => consSequence(t, [0, 1, 2, 3, 4, 5, 6]));
  stage(t, tAll, 1e9, () => { rise('ALL SEVEN, WITH ㅏ', 140, 190, { size: 30, weight: 800, track: 5, fam: MIX, col: P.red }, seg(t, tAll, tAll + .5));
    sylRow(t, [0, 1, 2, 3, 4, 5, 6], 140, 260, 200, 41, tAll + .1, 'all7'); });
}
function puffScreen(t, a) {
  const y = 220, S = 420;
  cell(220, y, S, P.grey); cons('ㄱ', 262, y + 42, S - 84, { plain: true });
  rise('ㄱ  G / K  · SOFT', 220, y + S + 90, { size: 50, weight: 700, fam: MIX }, seg(t, a, a + .5));
  arrow(720, y + S / 2, 900, y + S / 2, P.ink, eio(seg(t, a + .5, a + 1)));
  cell(980, y, S, P.grey); cons('ㅋ', 1022, y + 42, S - 84, { grow: .5 + .5 * clamp((t - a - 1) / .6) });
  rise('ㅋ  K  · STRONG + AIR', 980, y + S + 90, { size: 50, weight: 700, fam: MIX, col: P.red }, seg(t, a + 1.4, a + 1.9));
  for (let k = 0; k < 3; k++) puff(t, 1440, y + S / 2 - 40 + k * 40, a + 1.6 + k * .5, a + 2.4 + k * .5, 220);
}
function pairsScreen(t, tp, th) {
  const PR = [[0, 10], [2, 11], [5, 12], [8, 9]];
  rise('SOFT  →  STRONG, WITH AIR', 160, 150, { size: 30, weight: 800, track: 4 }, seg(t, tp, tp + .5));
  PR.forEach(([a, b], k) => { const x = 160 + (k % 2) * 600, y = 210 + ((k / 2) | 0) * 380, l = LK(['pair', a]), ap = tp + .3 + k * .25; if (t < ap) return;
    const h1 = l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur * .45, l.t0 + l.dur * .45 + .2))) : 0;
    const h2 = l ? eo(seg(t, l.t0 + l.dur * .45, l.t0 + l.dur * .45 + .2)) * (1 - eio(seg(t, l.t0 + l.dur + .3, l.t0 + l.dur + .6))) : 0;
    [[a, h1, 0], [b, h2, 1]].forEach(([i, h, j]) => { const xx = x + j * 240, S = 200;
      if (h > 0) rect(xx - 12, y - 12, S + 24, (S + 24) * h, P.yel);
      rect(xx, y, S, S, P.paper); cell(xx, y, S, P.grey, false); syl(CON[i].ch, 'ㅏ', xx, y, S, t, ap + j * .3);
      rise(`${CON[i].syl} ${CON[i].sr}`, xx, y + S + 70, { size: 48, weight: 700, fam: MIX, col: j ? P.red : P.ink }, seg(t, ap + .4 + j * .2, ap + .8 + j * .2)); });
    if (l) puff(t, x + 450, y + 100, l.t0 + l.dur * .5, l.t0 + l.dur, 70); });
  // the hand test
  const hp = back(seg(t, th, th + .5)); if (hp <= 0) return;
  g.save(); g.translate(1560, 480); g.scale(hp, hp);
  disc(-180, 0, 70, P.ink); rect(-215, -12, 70, 24, P.red);
  rect(40, -120, 140, 220, P.yel); for (let f = 0; f < 4; f++) { g.fillStyle = P.yel; g.beginPath(); g.roundRect(40 + f * 36, -230, 30, 120, 15); g.fill(); }
  g.fillStyle = P.yel; g.beginPath(); g.roundRect(-10, -40, 60, 30, 15); g.fill(); g.restore();
  for (let k = 0; k < 3; k++) { const a = th + .6 + k * 1.1; puff(t, 1420, 480, a, a + .6, 160); }
  rise('FEEL THE AIR', 1380, 720, { size: 36, weight: 800, track: 5, col: P.red }, seg(t, th + .4, th + .9));
}
function scene4(t) {
  const tP = T0('puff'), t9 = T0(['name', 9]) - .55, tPr = T0('pairs') - .3, tH = T0('hand');
  stage(t, -1e9, tP - .1, () => consSequence(t, [7, 8]));
  stage(t, tP - .1, t9 + .35, () => puffScreen(t, tP + .2));
  stage(t, t9 + .35, tPr, () => consSequence(t, [9, 10, 11, 12, 13]));
  stage(t, tPr, 1e9, () => pairsScreen(t, tPr + .2, tH));
}

// =====================================================================================
// SCENE 5 · building syllables, reading words
// =====================================================================================
function scene5(t) {
  const s = SC(5), tb = T0('build'), te = T0('eg'), tf = T0('flat'), tr = T0('read'), tw = T0('words');
  wipe(t, tb - .3, te - .4, 100, 100, 1720, 800, () => {
    const bp = back(seg(t, tb, tb + .5)); rect(220, 200, 520 * bp, 520 * bp, P.yel);
    if (bp > .9) { line([[480, 220], [480, 700]], P.ink, 2, [12, 10]); rise('CONSONANT', 240, 760, { size: 24, weight: 700, track: 5 }, seg(t, tb + .5, tb + .9)); rise('VOWEL', 500, 760, { size: 24, weight: 700, track: 5 }, seg(t, tb + .7, tb + 1.1));
      cons('ㄱ', 250, 340, 200, { ...buildC(t, tb + 1.4, 'ㄱ', .4), plain: true }); vowel('ㅏ', 520, 240, 200, buildAt(t, tb + 2, 'ㅏ')); }
    rise('SYLLABLE BLOCK', 860, 300, { size: 80, weight: 800, track: -2 }, seg(t, tb + .3, tb + .8));
    rise('consonant first, then the vowel', 866, 360, { size: 40, weight: 500 }, seg(t, tb + .6, tb + 1.1));
  });
  const eqScreen = (a, ch, v, sy, rom, lk) => {
    const y = 230, S = 300, flat = isFlat(v);
    cell(160, y, S, P.grey); cons(ch, 190, y + 30, S - 60, buildC(t, a, ch, .3));
    plus(570, y + S / 2, 90, P.ink, seg(t, a + .3, a + .6));
    cell(680, y, S, P.grey); vowel(v, 710, y + 30, S - 60, buildAt(t, a + .4, v));
    equals(1090, y + S / 2, 90, P.red, seg(t, a + 1.1, a + 1.4));
    if (t > a + 1.4) { rect(1200, y, S, S, P.yel); syl(ch, v, 1200, y, S, t, a + 1.4); }
    const pr = back(seg(t, a + 2.0, a + 2.4)); if (pr > 0) { rect(1560, y + S - 150 * pr, 150, 150 * pr, P.blue); if (pr > .9) text(sy, 1635, y + S - 72, { size: 110, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); }
    rise(`${sy} = ${rom}`, 1200, y + S + 120, { size: 70, weight: 700, fam: MIX }, seg(t, a + 2.1, a + 2.5));
    rise(flat ? 'FLAT VOWEL: CONSONANT ON TOP' : 'STANDING VOWEL: CONSONANT ON THE LEFT', 160, y + S + 120, { size: 28, weight: 700, track: 3 }, seg(t, a + 1.7, a + 2.1));
    if (lk) speaker(t, 1600, y + S + 96, lk.t0, lk.t0 + lk.dur);
  };
  wipe(t, te - .4, tf - .4, 100, 100, 1720, 800, () => eqScreen(te, 'ㄱ', 'ㅏ', '가', 'GA', LKS('eg').find(l => l.voice === 'ko')));
  wipe(t, tf - .4, tr - .4, 100, 100, 1720, 800, () => eqScreen(tf, 'ㄴ', 'ㅜ', '누', 'NU', LKS('flat').find(l => l.voice === 'ko')));
  const SY = [['도', 'do', 'ㄷ', 'ㅗ'], ['머', 'meo', 'ㅁ', 'ㅓ'], ['수', 'su', 'ㅅ', 'ㅜ'], ['히', 'hi', 'ㅎ', 'ㅣ'], ['코', 'ko', 'ㅋ', 'ㅗ']];
  wipe(t, tr - .4, tw - .4, 100, 100, 1720, 800, () => {
    SY.forEach(([sy, rom, ch, v], k) => { const l = LK(['syl', sy]), x = 190 + k * 320, y = 240, S = 250, a = k === 0 ? tr + .3 : l.t0 - 2.4;
      const h = hlOf(t, l); if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * h, P.yel);
      if (t > a) { rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); syl(ch, v, x, y, S, t, a); }
      rise(sy, x + S / 2, y + S + 110, { size: 90, weight: 700, fam: KR, align: 'center' }, seg(t, a + 1, a + 1.4));
      rise(rom.toUpperCase(), x + S / 2, y + S + 180, { size: 50, weight: 800, align: 'center', col: P.red }, seg(t, l.t0, l.t0 + .3));
      if (k > 0) countdown(t, x + S - 6, y - 6, 36, a + .3, l.t0 - .1, ''); });
    rise('READ IT FIRST, THEN LISTEN', 190, 170, { size: 26, weight: 700, track: 5 }, seg(t, tr + .4, tr + .9));
  });
  const W3 = [['나무', 'namu', 'tree', [['ㄴ', 'ㅏ'], ['ㅁ', 'ㅜ']]], ['바다', 'bada', 'sea', [['ㅂ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['모자', 'moja', 'hat', [['ㅁ', 'ㅗ'], ['ㅈ', 'ㅏ']]]];
  wipe(t, tw - .4, s.t1 - .4, 100, 100, 1720, 800, () => {
    rise('REAL KOREAN WORDS', 190, 190, { size: 26, weight: 700, track: 5, col: P.red }, seg(t, tw, tw + .5));
    W3.forEach(([w, rom, mean, bl], k) => { const kl = LK(['word', w]), a = tw + .5 + k * .6, x = 190 + k * 540, y = 250, S = 200;
      const h = hlOf(t, kl); if (h > 0) rect(x - 14, y - 14, 2 * S + 28 + 20, (S + 28) * h, P.yel);
      bl.forEach(([ch, v], j) => { if (t > a + j * .3) { rect(x + j * (S + 20), y, S, S, P.paper); cell(x + j * (S + 20), y, S, P.grey, false); syl(ch, v, x + j * (S + 20), y, S, t, a + j * .3); } });
      rise(w, x, y + S + 110, { size: 84, weight: 700, fam: KR }, seg(t, a + .8, a + 1.2));
      rise(rom, x + measure(w, 84, 700, KR) + 24, y + S + 110, { size: 44, weight: 500, col: P.grey }, seg(t, a + 1, a + 1.4));
      rise(mean.toUpperCase(), x, y + S + 180, { size: 44, weight: 800, track: 2, col: P.blue }, seg(t, kl.t0 + kl.dur + .2, kl.t0 + kl.dur + .6)); });
  });
}

// =====================================================================================
// SCENE 6 · practice grid
// =====================================================================================
function scene6(t) {
  const s = SC(6), tr = T0('rules'), Qs = [...Array(14).keys()].map(i => LK(['quiz', i]));
  const S = 170, GX = 236, GY = 340, x0 = (W - (6 * GX + S)) / 2, y0 = 200;
  rise('SAY IT FIRST', x0, 130, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', x0 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 130, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  for (let i = 0; i < 14; i++) {
    const x = x0 + (i % 7) * GX, y = y0 + ((i / 7) | 0) * GY, l = Qs[i], a = s.t0 + 4 + i * .1, on = seg(t, l.t0 - l.lead, l.t0 - l.lead + .3), off = seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7);
    const h = eo(on) * (1 - eio(off));
    if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * h, P.yel);
    if (t > a) { rect(x, y, S, S, P.paper); cell(x, y, S, P.grey); syl(CON[i].ch, 'ㅏ', x, y, S, t, a); }
    rise(CON[i].sr.toUpperCase(), x + S / 2, y + S + 62, { size: 46, weight: 800, align: 'center', col: t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 6, y + 6, 36, l.t0 - l.lead + .2, l.t0 - .1, '');
  }
}

// =====================================================================================
// SCENE 7 · mini quiz
// =====================================================================================
const QUIZ = [{ q: "Which consonant sounds like 'm'?", opts: [1, 4, 5, 7], ans: 1 }, { q: 'Which one is a strong k, with air?', opts: [0, 10, 11, 2], ans: 1 },
  { q: 'Which one is silent at the start?', opts: [13, 6, 7, 4], ans: 2 }];
function scene7(t) {
  const s = SC(7);
  for (let q = 0; q < 3; q++) {
    const la = LK(['ask', q]), ln = LK(['ans', q]), a = la.t0 - .9, b = q < 2 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4;
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 3`, 300, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(QUIZ[q].q, 296, 270, { size: 72, weight: 800, track: -1 }, seg(t, a + .4, a + .9));
      const rv = seg(t, ln.t0, ln.t0 + .35);
      QUIZ[q].opts.forEach((i, k) => { const x = 300 + k * 330, y = 360, S = 230, ok = k === QUIZ[q].ans;
        const ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, S + 32, (S + 32) * eo(rv), P.yel);
        rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
        cons(CON[i].ch, x + 34, y + 34, S - 68, { grow: eo(ap), mono: rv > .5 && !ok ? P.tint : P.ink });
        rise('ABCD'[k], x + S / 2, y + S + 70, { size: 44, weight: 800, align: 'center', col: rv > .5 && !ok ? P.grey : P.ink }, ap);
        if (ok && rv > 0) { const c = eio(seg(t, ln.t0 + .2, ln.t0 + .6)); line([[x + S - 60, y + S - 30], [x + S - 30, y + S]].map((p, j) => j ? [lerp(x + S - 60, p[0], c), lerp(y + S - 30, p[1], c)] : p), P.red, 12);
          if (c >= 1) line([[x + S - 30, y + S], [x + S + 30, y + S - 90].map((v, j) => lerp([x + S - 30, y + S][j], v, eio(seg(t, ln.t0 + .6, ln.t0 + .9))))], P.red, 12); }
      });
      countdown(t, 1700, 470, 76, la.t0 + la.dur + .15, ln.t0 - .1, 'THINK');
      for (let k = 0; k < 3; k++) { const done = k < q || (k === q && t > ln.t0); disc(1600 + k * 60, 160, 20, done ? P.red : P.tint); }
    });
  }
}

// =====================================================================================
// SCENE 8 · ending, and the end screen
// =====================================================================================
function scene8(t) {
  const s = SC(8), Ls = sceneLines(8), tn = T0('next'), a = s.t0 + 2.6;
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('14', 120, 640, { size: 460, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('BASIC CONSONANTS LEARNED', 140, 740, { size: 32, weight: 700, track: 6 }, seg(t, a + .4, a + .9));
    CON.forEach((c, i) => { const x = 820 + (i % 7) * 140, y = 170 + ((i / 7) | 0) * 170, aa = a + .3 + i * .1; cell(x, y, 120, P.tint, false); cons(c.ch, x + 14, y + 14, 92, buildC(t, aa, c.ch, .15)); });
    const pd = Ls[1].t0;
    'MTWTFSS'.split('').forEach((d, k) => { const p = back(seg(t, pd + .3 + k * .25, pd + .6 + k * .25)); rect(830 + k * 130, 600, 90, 90, P.tint); if (p > 0) disc(875 + k * 130, 645, 30 * p, P.red);
      rise(d, 875 + k * 130, 740, { size: 28, weight: 700, align: 'center', track: 3 }, seg(t, pd + k * .1, pd + .4 + k * .1)); });
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 4', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('TENSE CONSONANTS', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    'ㄲㄸㅃㅆㅉ'.split('').forEach((c, k) => { const p = back(seg(t, tn + .8 + k * .12, tn + 1.2 + k * .12)), x = 160 + k * 200, y = 430, S = 160 * p;
      rect(x + (160 - S) / 2, y + (160 - S) / 2, S, S, P.yel); if (p > .9) text(c, x + 80, y + 84, { size: 110, weight: 700, fam: KR, align: 'center', base: 'middle' }); });
    rise('DOUBLE LETTERS · A TIGHT, SHARP SOUND', 160, 700, { size: 26, weight: 700, track: 4 }, seg(t, tn + 2, tn + 2.5));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 430, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 488, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  CON.forEach((c, i) => cons(c.ch, 150 + i * 118, 150, 96, buildC(t, a + .2 + i * .08, c.ch, .12)));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 4 – TENSE CONSONANTS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 4 – TENSE CONSONANTS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1600, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 감사합니다', 160, 940, { size: 30, weight: 700, fam: MIX, track: 4 }, seg(t, a + 2.4, a + 2.9));
}
