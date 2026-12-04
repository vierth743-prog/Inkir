// "Football facts" — vertical Short in the Lemo-Opuscar pictogram-motion grammar: square-grid pattern with sliding rows,
// geometric round-capped pictograms on a sun disc, 900-weight titles that slide up from masks, mono broadcast HUD, beat-locked cuts.
// Russian narration (ElevenLabs), captions on a solid band. 1080×1920, 24 fps, 120 BPM (cuts land on beats).
import { clamp, lerp, mulberry, TAU } from '/core/lib.js';
const W = 1080, H = 1920, CELL = 180;
const TL = await fetch('timeline.json').then(r => r.json());
const LN = TL.lines, DUR = TL.dur;
const cv = document.getElementById('c'), X = cv.getContext('2d');

// ───────── easing / colour ─────────
const inv = (a, b, x) => clamp((x - a) / (b - a));
const oExp = t => (t = clamp(t), t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const ioExp = t => (t = clamp(t), t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
const o3 = t => 1 - Math.pow(1 - clamp(t), 3), io = t => .5 - .5 * Math.cos(Math.PI * clamp(t));
const oBack = (t, s = 1.7) => (t = clamp(t) - 1, t * t * ((s + 1) * t + s) + 1);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], t)).toString(16).padStart(2, '0')).join('');
const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

// Five hues + one dark neutral, five tones each (darkest → lightest). Names are ours.
const CREAM = '#fbf6ec', INK = '#111521';
const PAL = {
  pitch: { t: ['#0d4a2c', '#13603a', '#1b7847', '#389360', '#66b084'], fg: CREAM },
  navy:  { t: ['#0f1c3c', '#162858', '#203a77', '#3a5796', '#6279b3'], fg: CREAM },
  sky:   { t: ['#3d8cc2', '#56a0d0', '#73b3dc', '#94c6e6', '#b9dbee'], fg: '#0f2036', light: true },
  gold:  { t: ['#c78d00', '#daa10a', '#eeb620', '#f3c74e', '#f8d880'], fg: '#211801', light: true },
  card:  { t: ['#8c1b1f', '#aa2428', '#c93134', '#d85652', '#e68078'], fg: CREAM },
  night: { t: ['#0b0f17', '#121823', '#1a2230', '#262f40', '#363f54'], fg: CREAM, accent: '#eeb620' },
};
for (const k in PAL) { const P = PAL[k]; P.k = k; P.base = P.t[2]; P.far = mix(P.fg, P.t[2], .45); P.disc = P.light ? P.t[4] : P.t[3]; P.band = P.light ? INK : P.t[0]; }
const YEL = '#f5c21b', RED = '#e3262c';

// ───────── draw helpers ─────────
const disc = (x, y, r, c) => { if (r <= 0) return; X.fillStyle = c; X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); };
const bar = (a, b, w, c) => { X.strokeStyle = c; X.lineWidth = w; X.lineCap = 'round'; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke(); };
const ring = (x, y, r, w, c) => { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.arc(x, y, r, 0, TAU); X.stroke(); };
const rrect = (x, y, w, h, r, c) => { X.fillStyle = c; X.beginPath(); X.roundRect(x, y, w, h, r); X.fill(); };
const poly = (pts, c) => { X.fillStyle = c; X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill(); };

// ───────── pictograms ─────────
// Ball: disc + central pentagon + five clipped edge pentagons. style 1 = laced panels (1930 ball).
function ball(x, y, r, rot, lt, dk, style = 0) {
  disc(x, y, r, lt);
  X.save(); X.beginPath(); X.arc(x, y, r, 0, TAU); X.clip(); X.translate(x, y); X.rotate(rot);
  if (style === 0) {
    const pent = (cx, cy, s, a0) => poly([0, 1, 2, 3, 4].map(i => [cx + Math.cos(a0 + i * TAU / 5) * s, cy + Math.sin(a0 + i * TAU / 5) * s]), dk);
    pent(0, 0, r * .3, -Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5 + Math.PI / 5;
      bar([Math.cos(a - Math.PI / 5) * r * .3, Math.sin(a - Math.PI / 5) * r * .3], [Math.cos(a - Math.PI / 5) * r * .62, Math.sin(a - Math.PI / 5) * r * .62], r * .06, dk);
      pent(Math.cos(a) * r * .98, Math.sin(a) * r * .98, r * .3, a + Math.PI / 5);
    }
  } else {
    for (let i = -2; i <= 2; i++) { const yy = i * r * .42; bar([-r, yy], [r, yy], r * .07, dk); }
    for (let i = -1; i <= 1; i++) bar([i * r * .5, -r], [i * r * .5 + r * .1, r], r * .05, dk);
    rrect(-r * .1, -r * .55, r * .2, r * .5, r * .08, dk);
    for (let i = 0; i < 4; i++) bar([-r * .16, -r * .48 + i * r * .12], [r * .16, -r * .48 + i * r * .12], r * .04, lt);
  }
  X.restore();
}
// Goal, front view. (x, y) = centre of the goal line, w = width; bulge 0..1 pushes the net back.
function goal(x, y, w, col, net, bulge = 0) {
  const h = w * .42, L = x - w / 2, R = x + w / 2, T = y - h, s = w * .045;
  X.save(); X.beginPath(); X.rect(L, T, w, h); X.clip();
  const bx = x, by = y - h * .5, k = bulge * w * .06;
  X.strokeStyle = net; X.lineWidth = w * .008; X.lineCap = 'round';
  for (let i = 1; i < 10; i++) { const xx = L + i * w / 10; X.beginPath(); X.moveTo(xx, T); X.quadraticCurveTo(xx + (xx - bx) * k / w, by, xx, y); X.stroke(); }
  for (let j = 1; j < 5; j++) { const yy = T + j * h / 5; X.beginPath(); X.moveTo(L, yy); X.quadraticCurveTo(bx, yy + (yy - by) * k / h * .6 - k * .3, R, yy); X.stroke(); }
  X.restore();
  bar([L, y], [L, T], s, col); bar([R, y], [R, T], s, col); bar([L, T], [R, T], s, col);
}
// Faceless figure. (x, y) = hip, h = body height, face = ±1, kick 0 (back-swing) → 1 (follow-through), arm = 0..1 raise near arm.
function figure(x, y, h, face, kick, col, far, o = {}) {
  const lw = h * .13, f = face;
  const neck = [x + f * h * .07, y - h * .5], head = [neck[0] + f * h * .02, neck[1] - h * .17];
  const P = (o2, a, l) => [o2[0] + Math.sin(a) * l * f, o2[1] + Math.cos(a) * l];
  // far arm + far (standing) leg
  const sh = [neck[0], neck[1] + h * .05];
  const fa = o.armFar ?? lerp(.9, -.6, kick); const elF = P(sh, fa, h * .2); bar(sh, elF, lw * .85, far); bar(elF, P(elF, fa + .5, h * .19), lw * .8, far);
  const stand = o.stand ?? -.05; const kn0 = P([x, y], stand, h * .27); bar([x, y], kn0, lw, far); bar(kn0, P(kn0, stand - .05, h * .27), lw, far);
  bar([x, y], neck, lw * 1.15, col);
  disc(head[0], head[1], h * .105, col);
  // near (kicking) leg
  const th = o.thigh ?? lerp(-.75, 1.25, kick), knA = th - (o.knee ?? lerp(1.2, .05, kick));
  const kn = P([x, y], th, h * .27); const foot = P(kn, knA, h * .27); bar([x, y], kn, lw, col); bar(kn, foot, lw, col);
  // near arm
  const na = o.arm != null ? lerp(-.5, -2.9, o.arm) : lerp(-.7, .8, kick); const el = P(sh, na, h * .2); bar(sh, el, lw * .85, col);
  bar(el, P(el, o.arm != null ? na + .2 : na - .5, h * .19), lw * .8, col);
  return { foot, hand: P(el, o.arm != null ? na + .2 : na - .5, h * .19) };
}
function stopwatch(x, y, r, sec, face, rim, hand) {
  rrect(x - r * .16, y - r * 1.32, r * .32, r * .2, r * .06, rim); bar([x, y - r * 1.12], [x, y - r * .95], r * .14, rim);
  bar([x + r * .72, y - r * .78], [x + r * .86, y - r * .92], r * .14, rim);
  disc(x, y, r, rim); disc(x, y, r * .86, face);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; bar([x + Math.sin(a) * r * (big ? .66 : .74), y - Math.cos(a) * r * (big ? .66 : .74)], [x + Math.sin(a) * r * .79, y - Math.cos(a) * r * .79], r * (big ? .045 : .02), rim); }
  // the swept wedge of elapsed time
  X.fillStyle = rgba(hand, .22); X.beginPath(); X.moveTo(x, y); X.arc(x, y, r * .6, -Math.PI / 2, -Math.PI / 2 + sec / 60 * TAU); X.closePath(); X.fill();
  const a = sec / 60 * TAU; bar([x - Math.sin(a) * r * .14, y + Math.cos(a) * r * .14], [x + Math.sin(a) * r * .7, y - Math.cos(a) * r * .7], r * .05, hand);
  disc(x, y, r * .07, hand);
}
// Generic trophy cup (not any real trophy): bowl, two loop handles, stem, two-step base. (x, y) = base bottom centre, s = height.
function trophy(x, y, s, col, dk) {
  rrect(x - s * .3, y - s * .14, s * .6, s * .14, s * .03, dk); rrect(x - s * .22, y - s * .24, s * .44, s * .11, s * .03, col);
  bar([x, y - s * .24], [x, y - s * .44], s * .1, col);
  X.strokeStyle = col; X.lineWidth = s * .055; X.beginPath(); X.arc(x - s * .3, y - s * .78, s * .13, Math.PI * .4, Math.PI * 1.6); X.stroke();
  X.beginPath(); X.arc(x + s * .3, y - s * .78, s * .13, -Math.PI * .6, Math.PI * .6); X.stroke();
  X.fillStyle = col; X.beginPath(); X.moveTo(x - s * .32, y - s); X.lineTo(x + s * .32, y - s); X.quadraticCurveTo(x + s * .3, y - s * .5, x, y - s * .46); X.quadraticCurveTo(x - s * .3, y - s * .5, x - s * .32, y - s); X.fill();
  X.fillStyle = dk; X.beginPath(); X.moveTo(x - s * .05, y - s); X.lineTo(x + s * .12, y - s); X.quadraticCurveTo(x + s * .1, y - s * .62, x, y - s * .5); X.fill();
}
// Geometric dog: capsule body, disc head, triangle ear, bar legs, bar tail. (x, y) = feet line under the body centre, s = length.
function dog(x, y, s, face, walk, col, far) {
  const f = face, lw = s * .1, by = y - s * .42, sw = Math.sin(walk * TAU) * .35;
  const leg = (lx, ph, c) => { const a = Math.sin(walk * TAU + ph) * .35; bar([lx, by + s * .05], [lx + Math.sin(a) * s * .36 * f, by + s * .05 + Math.cos(a) * s * .36], lw, c); };
  leg(x - f * s * .3, Math.PI, far); leg(x + f * s * .26, 0, far);
  bar([x - f * s * .34, by], [x + f * s * .3, by], s * .26, col);
  leg(x - f * s * .24, 0, col); leg(x + f * s * .32, Math.PI, col);
  bar([x - f * s * .44, by - s * .06], [x - f * s * .62, by - s * .3 - sw * s * .1], lw * .9, col);
  const hx = x + f * s * .48, hy = by - s * .26; bar([x + f * s * .3, by - s * .02], [hx, hy], s * .17, col);
  disc(hx, hy, s * .15, col); bar([hx, hy + s * .02], [hx + f * s * .22, hy + s * .06], s * .14, col);
  poly([[hx - f * s * .1, hy - s * .1], [hx - f * s * .02, hy - s * .3], [hx + f * s * .08, hy - s * .1]], far);
}
function paw(x, y, s, c) { disc(x, y, s * .32, c); for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * .55; disc(x + Math.cos(a) * s * .48, y + Math.sin(a) * s * .48, s * .13, c); } }
function bush(x, y, s, c, c2) { X.fillStyle = c; X.beginPath(); X.arc(x - s * .3, y, s * .38, Math.PI, 0); X.arc(x + s * .12, y, s * .5, Math.PI, 0); X.arc(x + s * .55, y, s * .3, Math.PI, 0); X.fill(); disc(x + s * .12, y - s * .2, s * .12, c2); disc(x - s * .32, y - s * .1, s * .08, c2); }
function newspaper(x, y, w, h, c, line) { rrect(x - w / 2, y - h / 2, w, h, w * .04, c); bar([x - w * .38, y - h * .3], [x + w * .1, y - h * .3], h * .12, line); for (let i = 0; i < 3; i++) bar([x - w * .38, y - h * .02 + i * h * .16], [x + w * .38, y - h * .02 + i * h * .16], h * .05, line); }
function trafficLight(x, y, s, house, on) { // (x, y) = centre, s = height; on = [r, y, g] 0..1
  rrect(x - s * .2, y - s * .5, s * .4, s, s * .2, house); bar([x, y + s * .5], [x, y + s * .9], s * .08, house);
  const cols = [RED, YEL, '#2fb36a'];
  for (let i = 0; i < 3; i++) { disc(x, y - s * .31 + i * s * .31, s * .12, mix('#3a3f4c', cols[i], .18)); disc(x, y - s * .31 + i * s * .31, s * .12 * on[i], cols[i]); }
}
function playCard(x, y, s, rot, c, edge) { X.save(); X.translate(x, y); X.rotate(rot); rrect(-s * .36 - 4, -s * .5 - 4, s * .72 + 8, s + 8, s * .08, edge); rrect(-s * .36, -s * .5, s * .72, s, s * .07, c); X.restore(); }

// ───────── grid pattern ─────────
function motif(c, kind, x, y, s, [a, b, cc], r) {
  c.save(); c.beginPath(); c.rect(x, y, s, s); c.clip(); c.fillStyle = a; c.fillRect(x, y, s, s);
  c.translate(x + s / 2, y + s / 2); if (kind < 20) c.rotate(Math.floor(r() * 4) * Math.PI / 2); c.translate(-s / 2, -s / 2);
  const D = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const B = (p, q, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
  switch (kind) {
    case 0: D(0, 0, s, b); break;
    case 1: D(s / 2, s, s / 2, b); break;
    case 2: D(s / 2, s / 2, s / 2, b); D(s * .62, s * .42, s * .13, cc); break;
    case 3: for (let i = 5; i >= 1; i--) D(0, s, s * i / 5, i % 2 ? b : a); break;
    case 4: D(0, s / 2, s / 2, b); D(s, s / 2, s / 2, cc); break;
    case 5: { D(s, s, s * .9, b); const k = s / 7; c.fillStyle = cc; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if ((i + j) % 2 === 0) c.fillRect(i * k + k * .2, j * k + k * .2, k * .6, k * .6); break; }
    case 6: D(s / 2, s / 2, s * .46, b); D(s * .66, s * .38, s * .4, a); break;
    case 7: for (let i = 0; i < 6; i++) B([s * (.15 + i * .14), s * .15], [s * (.15 + i * .14), s * .85], s * .035, i % 2 ? b : cc); break; // mown stripes
    case 20: { // ball motif
      const r0 = s * .3; D(s / 2, s / 2, r0, b); c.fillStyle = cc; c.beginPath();
      for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * TAU / 5; c.lineTo(s / 2 + Math.cos(an) * r0 * .36, s / 2 + Math.sin(an) * r0 * .36); } c.fill(); break; }
    case 21: for (let i = 0; i < 5; i++) { B([s * (.1 + i * .2), s * .1], [s * (.1 + i * .2), s * .9], s * .02, b); B([s * .1, s * (.1 + i * .2)], [s * .9, s * (.1 + i * .2)], s * .02, b); } break; // net
    case 22: { c.save(); c.translate(s * .5, s * .5); c.rotate(.2); c.fillStyle = b; c.beginPath(); c.roundRect(-s * .17, -s * .25, s * .34, s * .5, s * .04); c.fill(); c.restore(); break; } // card
    case 23: B([s * .2, s * .5], [s * .8, s * .5], s * .04, b); D(s * .5, s * .5, s * .16, b); D(s * .5, s * .5, s * .1, a); break; // halfway line
  }
  c.restore();
}
const MOT = [0, 1, 2, 3, 4, 5, 6, 7, 7, 20, 20, 21, 22, 23];
const pcache = new Map();
function pattern(pk, seed, spread) {
  const key = pk + seed + spread; if (pcache.has(key)) return pcache.get(key);
  const S = CELL, P = PAL[pk], T = P.t.map(c => mix(P.base, c, spread));
  const cols = W / S + 2, rows = Math.ceil(H / S) + 1;
  const c2 = document.createElement('canvas'); c2.width = cols * S; c2.height = rows * S; const c = c2.getContext('2d');
  const r = mulberry(seed * 7919 + 13);
  c.fillStyle = T[1]; c.fillRect(0, 0, c2.width, c2.height);
  for (let j = -1; j < rows; j++) for (let i = -1; i < cols; i++) {
    const k = r(), cx = i * S, cy = j * S;
    c.fillStyle = T[Math.floor(r() * 4)];
    if (k < .34) { c.beginPath(); c.arc(cx + S, cy + S, S, 0, TAU); c.fill(); }
    else if (k < .5) { c.fillStyle = T[3]; c.beginPath(); c.arc(cx + S, cy + S, S, 0, TAU); c.fill(); c.fillStyle = T[0]; c.beginPath(); c.arc(cx + S, cy + S, S / 2, 0, TAU); c.fill(); }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (r() > .5) continue;
    const pick = () => T[Math.floor(r() * 5)]; let a = pick(), b = pick(); while (b === a) b = pick(); let cc = pick(); while (cc === b) cc = pick();
    motif(c, MOT[Math.floor(r() * MOT.length)], i * S, j * S, S, [a, b, cc], r);
  }
  pcache.set(key, c2); return c2;
}
function drawPattern(pat, offs, rows = [0, Math.ceil(H / CELL)]) {
  for (let j = rows[0]; j < rows[1]; j++) { let dx = offs(j); dx = ((dx % CELL) + CELL) % CELL - CELL; X.drawImage(pat, 0, j * CELL, pat.width, CELL, dx, j * CELL, pat.width, CELL + .5); }
}

// ───────── type ─────────
const F = (w, px) => `${w} ${px}px "Inter Tight"`, MONO = (px, w = 500) => `${w} ${px}px "JetBrains Mono"`;
function fit(text, w, maxPx, maxW, ls = -.03) { let px = maxPx; for (; px > 20; px -= 4) { X.font = F(w, px); X.letterSpacing = (px * ls) + 'px'; if (X.measureText(text).width <= maxW) break; } return px; }
function maskText(text, x, y, font, col, p, ls = '0px') {
  if (p <= 0) return; X.save(); X.font = font; X.letterSpacing = ls; X.textBaseline = 'alphabetic';
  const m = X.measureText(text), asc = m.actualBoundingBoxAscent, h = asc + m.actualBoundingBoxDescent;
  X.beginPath(); X.rect(x - 20, y - asc - 10, m.width + 60, h + 22); X.clip();
  X.fillStyle = col; X.fillText(text, x, y + (1 - oExp(p)) * (h + 24)); X.restore();
}
function typeOn(text, x, y, font, col, p, align = 'left', ls = '3px') { const n = Math.floor(text.length * clamp(p) + .001); X.save(); X.font = font; X.letterSpacing = ls; X.textAlign = align; X.fillStyle = col; X.fillText(text.slice(0, n), x, y); X.restore(); }

// ───────── timeline helpers ─────────
const BYID = Object.fromEntries(LN.map((l, i) => [l.id, { ...l, i }]));
const WT = (id, w) => { const l = BYID[id]; const v = l.words[w]; if (v == null) throw new Error('word ' + w + ' in ' + id); return l.t0 + v; };
const CH = { hook: 'night', f1: 'pitch', f2: 'navy', f3: 'sky', f4: 'gold', f5: 'card', end: 'night' };
const START = LN.map((l, i) => i === 0 ? 0 : l.t0);
const cardAt = t => { let i = 0; for (let k = 0; k < START.length; k++) if (t >= START[k]) i = k; return i; };

// Title states per card: [time, title, second line]
const TITLES = {
  hook: [[WT('hook', 'сто'), '149:0', ''], [WT('hook', 'все'), '149:0', 'ВСЕ ГОЛЫ — В СВОИ ВОРОТА']],
  f1: [[0, 'МАДАГАСКАР', '2002 ГОД · ЧЕМПИОНАТ СТРАНЫ'], [WT('f1', 'так'), 'ПРОТЕСТ', 'ПРОТИВ СУДЬИ — ГОЛЫ В СВОИ ВОРОТА']],
  f2: [[0, 'БЫСТРЕЕ ВСЕХ', 'САМЫЙ БЫСТРЫЙ ГОЛ ЧМ'], [WT('f2', 'хакан'), 'ШЮКЮР', 'ТУРЦИЯ · ЧМ-2002'], [WT('f2', 'одиннадцать'), '11 СЕК', 'ПОСЛЕ СТАРТОВОГО СВИСТКА']],
  f3: [[0, 'ФИНАЛ 1930', 'ПЕРВЫЙ ЧЕМПИОНАТ МИРА'], [WT('f3', 'уругвай'), '2 МЯЧА', 'СПОР: ЧЕЙ МЯЧ?'], [WT('f3', 'каждый'), '2 МЯЧА', 'КАЖДЫЙ ТАЙМ — СВОЙ МЯЧ']],
  f4: [[0, 'УКРАДЕН', 'КУБОК МИРА · АНГЛИЯ, 1966'], [WT('f4', 'через'), 'ПИКЛЗ', 'ПЁС НАШЁЛ КУБОК ЧЕРЕЗ НЕДЕЛЮ'], [WT('f4', 'под'), 'ПИКЛЗ', 'ПОД КУСТОМ, В ГАЗЕТЕ']],
  f5: [[0, 'КАРТОЧКИ', 'ИДЕЯ СУДЬИ КЕНА АСТОНА'], [WT('f5', 'светофоре'), 'СВЕТОФОР', 'ЖЁЛТЫЙ — ВНИМАНИЕ, КРАСНЫЙ — СТОП'], [WT('f5', 'впервые'), 'ЧМ-1970', 'ВПЕРВЫЕ НА ЧЕМПИОНАТЕ МИРА']],
  end: [[0, 'КАКОЙ ФАКТ?', 'ПИШИ В КОММЕНТАРИЯХ']],
};
const TAGS = { hook: 'ОДИН МАТЧ · 2002', f1: 'АДЕМА 149:0 ЭМИРН', f2: 'ТУРЦИЯ — КОРЕЯ · 11 СЕК', f3: 'УРУГВАЙ 4:2 АРГЕНТИНА', f4: 'ЛОНДОН · МАРТ 1966', f5: 'ЖЁЛТАЯ · КРАСНАЯ', end: '5 ФАКТОВ · ВСЕ РЕАЛЬНЫЕ' };
const IDX = { hook: 0, f1: 1, f2: 2, f3: 3, f4: 4, f5: 5, end: 6 };

// ───────── stages (the hero pictogram on its disc) ─────────
const SX = 540, SY = 640, SR = 360;
function kickLoop(t, t0, per) { // → {k: kick pose, b: ball progress 0..1 (flight), u: phase}
  const u = ((t - t0) % per + per) % per / per;
  return { u, k: u < .35 ? lerp(0, .55, io(u / .35)) : u < .45 ? lerp(.55, 1, (u - .35) / .1) : lerp(1, 0, io((u - .45) / .55)), b: inv(.4, .62, u), net: Math.sin(Math.PI * inv(.6, .9, u)) };
}
const STAGE = {
  hook(t, P, l) { // ball pounding the net on every beat-pair; counter in the title
    const g = kickLoop(t, l.t0 - .1, 1.0);
    goal(SX, SY + 170, 560, P.fg, P.far, g.net);
    const bx = lerp(SX + 260, SX + lerp(-120, 140, ((Math.floor((t - l.t0 + .1) / 1) * 37) % 9) / 9), o3(g.b)), by = lerp(SY + 300, SY + 40, o3(g.b)) - Math.sin(Math.PI * g.b) * 90;
    if (g.u > .02 && g.u < .9) ball(bx, by, lerp(56, 38, g.b), t * 6, CREAM, INK);
    // the shots, counted
    const n = Math.min(149, Math.floor(inv(l.t0, WT('hook', 'голов'), t) * 149));
    X.save(); X.font = MONO(30); X.letterSpacing = '4px'; X.textAlign = 'center'; X.fillStyle = P.accent;
    X.fillText(`ГОЛ № ${String(Math.max(1, n)).padStart(3, '0')}`, SX, SY - 230); X.restore();
  },
  f1(t, P, l) { // a player kicking into his own goal, again and again; the referee at the side
    const tb = WT('f1', 'так') - .2, g = kickLoop(t, tb, 1.0), on = t > tb;
    goal(SX - 120, SY + 40, 420, P.fg, P.far, on ? g.net : 0);
    typeOn('СВОИ ВОРОТА', SX - 120, SY - 160, MONO(26), P.fg, inv(l.t0 + .3, l.t0 + 1, t), 'center');
    const r = figure(SX + 190, SY + 140, 300, -1, on ? g.k : .1, P.fg, P.far);
    if (on) { if (g.u < .4) ball(r.foot[0] - 30 * (g.u < .35 ? 1 : 0), SY + 290, 34, 0, CREAM, INK); else if (g.u < .9) ball(lerp(r.foot[0] - 30, SX - 120 + 40, o3(g.b)), lerp(SY + 290, SY - 60, o3(g.b)) - Math.sin(Math.PI * g.b) * 60, lerp(34, 24, g.b), t * 7, CREAM, INK); }
    else ball(SX + 130, SY + 290, 34, 0, CREAM, INK);
    // referee, small and far, arm raised on "судьи"
    const ra = inv(WT('f1', 'судьи') - .2, WT('f1', 'судьи') + .2, t);
    figure(SX + 300, SY - 120, 150, -1, .2, P.far, mix(P.far, P.base, .4), { arm: ra, thigh: .1, knee: .05 });
    // scoreboard counting the own goals
    const n = on ? Math.min(149, Math.floor(inv(tb, l.t0 + l.dur, t) * 149)) : 0;
    rrect(SX - 250, SY - 330, 500, 84, 14, P.t[0]);
    X.save(); X.font = F(900, 54); X.textAlign = 'center'; X.fillStyle = P.fg; X.fillText(`${n} : 0`, SX, SY - 270); X.restore();
  },
  f2(t, P, l) { // stopwatch sweeping to 11 s on the word; the ball crosses at the same instant
    const t11 = WT('f2', 'одиннадцать'), ts = WT('f2', 'хакан');
    const sec = 11 * io(inv(ts - .4, t11, t));
    stopwatch(SX, SY - 20, 270, sec, P.t[0], P.fg, YEL);
    X.save(); X.font = F(900, 74); X.textAlign = 'center'; X.fillStyle = P.fg; X.fillText(`0:${String(Math.round(sec)).padStart(2, '0')}`, SX, SY + 120); X.restore();
    const p = inv(t11 - .5, t11, t); ball(lerp(SX - 420, SX + 320, o3(p)), SY + 300 - Math.sin(Math.PI * p) * 60, 44, t * 8, CREAM, INK);
    if (t > t11) { const k = inv(t11, t11 + .5, t); ring(SX, SY - 20, 270 + k * 120, 10 * (1 - k), rgba(YEL, 1 - k)); }
    // whistle blast lines at the card start
    const w = inv(l.t0 + .1, l.t0 + .6, t); if (w > 0 && w < 1) for (let i = -1; i <= 1; i++) bar([SX - 330, SY - 330 + i * 40], [SX - 330 - 80 * o3(w), SY - 330 + i * 40 - i * 20 * o3(w)], 10, rgba(P.fg, 1 - w));
  },
  f3(t, P, l) { // one ball splits into two: first half, second half
    const ts = WT('f3', 'уругвай'), p = oBack(inv(ts, ts + .45, t), 1.2);
    const lab = inv(WT('f3', 'каждый') - .1, WT('f3', 'каждый') + .5, t);
    const bob = k => Math.sin((t - l.t0) * Math.PI * 2 + k) * 6;
    if (p <= 0) ball(SX, SY + bob(0), 190, Math.sin(t) * .2, CREAM, INK);
    else {
      ball(SX - 190 * p, SY + bob(0), lerp(190, 150, p), -.2, CREAM, INK, 0);
      ball(SX + 190 * p, SY + bob(1.5), lerp(190, 150, p), .2, '#e9d6b0', '#6b4a2a', 1);
      X.save(); X.font = MONO(26); X.textAlign = 'center'; X.letterSpacing = '3px'; X.fillStyle = P.fg;
      typeOn('1-Й ТАЙМ', SX - 190, SY + 220, MONO(28, 700), P.fg, lab, 'center'); typeOn('МЯЧ АРГЕНТИНЫ', SX - 190, SY + 262, MONO(22), P.fg, lab, 'center');
      typeOn('2-Й ТАЙМ', SX + 190, SY + 220, MONO(28, 700), P.fg, lab - .2, 'center'); typeOn('МЯЧ УРУГВАЯ', SX + 190, SY + 262, MONO(22), P.fg, lab - .2, 'center'); X.restore();
      bar([SX, SY - 200], [SX, SY - 200 + 400 * o3(p)], 6, rgba(P.fg, .5));
    }
  },
  f4(t, P, l) { // trophy lifted away → the dog walks in → the trophy comes out of the bush, wrapped in newspaper
    const tu = WT('f4', 'украли'), td = WT('f4', 'через'), tb = WT('f4', 'под');
    const gnd = SY + 250; bar([SX - 330, gnd], [SX + 330, gnd], 8, rgba(P.fg, .35));
    if (t < td) {
      const up = io(inv(tu, tu + .8, t));
      rrect(SX - 120, gnd - 40, 240, 40, 8, P.t[0]);
      X.save(); X.beginPath(); X.rect(0, 0, W, gnd - 40); X.clip(); trophy(SX, gnd - 40 - up * 520, 330, P.fg, P.far); X.restore();
      if (up > .6) { X.save(); X.font = F(900, 220); X.textAlign = 'center'; X.fillStyle = rgba(P.fg, (up - .6) / .4 * .9); X.fillText('?', SX, gnd - 110); X.restore(); }
    } else {
      bush(SX + 190, gnd, 260, P.t[0], P.t[1]);
      const wk = inv(td, tb, t), dx = lerp(SX - 520, SX - 40, o3(wk));
      for (let i = 0; i < 6; i++) { const px = SX - 480 + i * 90; if (px < dx - 120) paw(px, gnd + 40 + (i % 2) * 22, 26, rgba(P.fg, .45)); }
      dog(dx, gnd, 260, 1, (t - td) * 1.6 * (wk < 1 ? 1 : .0), P.fg, P.far);
      const out = io(inv(tb, tb + .7, t));
      if (out > 0) { const x = lerp(SX + 190, SX + 150, out), y = lerp(gnd - 40, gnd - 260, out); X.save(); X.translate(x, y); X.rotate(lerp(.5, -.12, out)); newspaper(0, 0, 210, 260, CREAM, rgba(INK, .55)); X.restore(); trophy(x, y + 70, 150 * out, P.t[0], INK); }
    }
  },
  f5(t, P, l) { // traffic light: amber and red lamps fly out and become the two cards held up by the referee
    const tl = WT('f5', 'светофоре'), tv = WT('f5', 'впервые');
    const cyc = (t - l.t0) % 1.5, pre = t < tl;
    const fly = io(inv(tl, tl + .7, t));
    trafficLight(SX - 200 - fly * 40, SY - 10, 470, INK, pre ? [cyc > 1 ? 1 : 0, cyc > .5 && cyc <= 1 ? 1 : 0, cyc <= .5 ? 1 : 0] : [1 - fly, 1 - fly, 0]);
    const r = figure(SX + 200, SY + 160, 300, -1, .25, P.fg, P.far, { arm: inv(tl + .3, tl + .8, t), thigh: .05, knee: 0, stand: -.05 });
    if (fly > 0) {
      const hy = r.hand; const yx = lerp(SX - 200, hy[0] - 50, fly), yy = lerp(SY - 10, hy[1] - 70, fly), rx = lerp(SX - 200, hy[0] + 40, fly), ry = lerp(SY - 155, hy[1] - 85, fly);
      const s = lerp(110, 170, fly);
      const swap = inv(tv - .1, tv + .2, t);
      playCard(yx, yy, s, lerp(0, -.25, fly), YEL, INK); playCard(rx, ry, s, lerp(0, .18, fly) + swap * .05, RED, CREAM);
    }
  },
  end(t, P, l) { // pull back to a wall of all five
    const tiles = [
      (x, y, s) => { goal(x, y + s * .25, s * 1.2, P.fg, P.far, .4); ball(x + s * .1, y, s * .16, 0, CREAM, INK); },
      (x, y, s) => { stopwatch(x, y, s * .45, 11, P.t[0], P.fg, YEL); },
      (x, y, s) => { ball(x - s * .25, y, s * .26, 0, CREAM, INK); ball(x + s * .25, y, s * .26, .2, '#e9d6b0', '#6b4a2a', 1); },
      (x, y, s) => { trophy(x - s * .2, y + s * .4, s * .7, P.accent, P.t[0]); dog(x + s * .2, y + s * .4, s * .5, -1, 0, P.fg, P.far); },
      (x, y, s) => { playCard(x - s * .15, y, s * .55, -.2, YEL, INK); playCard(x + s * .15, y, s * .55, .15, RED, CREAM); },
      (x, y, s) => { figure(x, y + s * .1, s * .7, 1, .9, P.fg, P.far); },
    ];
    const s = 250;
    for (let i = 0; i < 6; i++) {
      const c = i % 3, r = Math.floor(i / 3), x = SX + (c - 1) * 300, y = SY - 150 + r * 330;
      const p = oExp(inv(l.t0 + .05 + i * .08, l.t0 + .5 + i * .08, t));
      if (p <= 0) continue;
      X.save(); X.translate(x, y); X.scale(p, p); rrect(-140, -150, 280, 300, 26, i % 2 ? P.t[1] : P.t[3]); tiles[i](0, 0, s * .8); X.restore();
      X.save(); X.font = MONO(22); X.fillStyle = P.far; X.textAlign = 'left'; X.fillText(String(i).padStart(2, '0'), x - 120, y - 118); X.restore();
    }
  },
};

// ───────── card ─────────
function card(t, id) {
  const l = BYID[id], P = PAL[CH[id]], i = IDX[id], t0 = id === 'hook' ? 0 : l.t0;
  X.fillStyle = P.base; X.fillRect(0, 0, W, H);
  drawPattern(pattern(CH[id], 3 + i, .32), j => (j % 2 ? 1 : -1) * (t - t0) * 22 + j * 37);
  // stage disc + light sweep
  const dp = oExp(inv(t0, t0 + .45, t));
  X.save(); X.beginPath(); X.rect(0, 0, W, 1060); X.clip();
  // stage arrives as bands sliding into register
  for (let b = 0; b < 4; b++) {
    const off = (1 - oExp(inv(t0 + b * .04, t0 + .45 + b * .04, t))) * (b % 2 ? 1 : -1) * 700;
    X.save(); X.beginPath(); X.rect(0, SY - SR + b * SR / 2, W, SR / 2 + 1); X.clip(); X.translate(off, 0);
    disc(SX, SY, SR, P.disc);
    X.restore();
  }
  X.save(); X.beginPath(); X.arc(SX, SY, SR, 0, TAU); X.clip();
  const sw = ((t - t0) * .25) % 1.6 - .3, g = X.createLinearGradient(SX - SR + sw * 2 * SR - 200, SY - SR, SX - SR + sw * 2 * SR + 200, SY + SR);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
  if (dp > .2) STAGE[id](t, P, l);
  X.restore();
  // HUD
  const fg = P.fg;
  typeOn('ФУТБОЛ · РЕАЛЬНЫЕ ФАКТЫ', 60, 112, MONO(24), fg, inv(t0 + .05, t0 + .6, t));
  typeOn(id === 'hook' ? 'ВВОДНАЯ' : id === 'end' ? 'ФИНАЛ' : `${String(i).padStart(2, '0')} / 05`, 1020, 112, MONO(24, 700), fg, inv(t0 + .05, t0 + .4, t), 'right');
  for (let k = 1; k <= 5; k++) { const cur = k === i, done = k < i || id === 'end'; X.fillStyle = rgba(fg, cur ? 1 : done ? .55 : .2); X.fillRect(60 + (k - 1) * 46, cur ? 134 : 140, 36, cur ? 16 : 6); }
  // titles (each state slides up; the previous one slides out upward)
  const st = TITLES[id];
  for (let s = 0; s < st.length; s++) {
    const [ts0, ti, se] = st[s], ta = ts0 || (t0 + .12);
    const next = st[s + 1] ? st[s + 1][0] : 1e9, sameTitle = st[s + 1] && st[s + 1][1] === ti, prevSame = s > 0 && st[s - 1][1] === ti;
    if (t < ta || t >= next + (sameTitle ? 0 : .3)) continue;
    const pin = inv(ta, ta + .45, t), pout = st[s + 1] && !sameTitle ? inv(next - .05, next + .25, t) : 0;
    const px = fit(ti, 900, 300, 920);
    X.save(); X.beginPath(); X.rect(0, 1000, W, 440); X.clip();
    X.translate(0, oExp(pout) * -340);
    maskText(ti, 56, 1250, F(900, px), fg, prevSame ? 1 : pin, (px * -.03) + 'px');
    if (se) { const sp = fit(se, 800, 52, 900, 0); maskText(se, 60, 1330, F(800, sp), id === 'hook' ? P.accent : fg, inv(ta + .08, ta + .53, t)); }
    X.restore();
  }
  // tag chip
  const tg = TAGS[id], tp = inv(t0 + .4, t0 + .9, t);
  if (tp > 0) { X.font = MONO(24, 700); X.letterSpacing = '3px'; const tw = X.measureText(tg).width; rrect(60, 1372, (tw + 40) * oExp(tp), 50, 25, rgba(fg, .14)); typeOn(tg, 80, 1406, MONO(24, 700), fg, tp); }
  return P;
}

// ───────── captions: two lines max, on a band in the chapter's darkest tone ─────────
const CAPS = [];
for (const l of LN) {
  const words = l.sub.split(' '), chunks = []; let cur = [];
  for (const w of words) { if (cur.length && (cur.join(' ') + ' ' + w).length > 34) { chunks.push(cur.join(' ')); cur = []; } cur.push(w); }
  if (cur.length) chunks.push(cur.join(' '));
  // pair chunks into 2-line cards, timed by character share
  const cards = []; for (let k = 0; k < chunks.length; k += 2) cards.push(chunks.slice(k, k + 2));
  const tot = cards.reduce((a, c) => a + c.join(' ').length, 0); let acc = 0;
  for (const c of cards) { const a = l.t0 + l.dur * acc / tot; acc += c.join(' ').length; CAPS.push({ t0: a, t1: Math.min(l.t0 + l.dur * acc / tot + .25, l.t0 + l.dur + .35), lines: c, id: l.id }); }
}
function captions(t, P) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const p = oExp(inv(c.t0, c.t0 + .2, t));
  const pc = PAL[CH[c.id]], band = pc.band;
  X.font = F(800, 48); X.letterSpacing = '0px';
  let px = 48; for (; px > 30; px -= 2) { X.font = F(800, px); if (Math.max(...c.lines.map(s => X.measureText(s).width)) <= 860) break; }
  const w = Math.max(...c.lines.map(s => X.measureText(s).width)) + 56, h = c.lines.length * px * 1.25 + 34;
  X.save(); X.beginPath(); X.rect(0, 1470, W, 300); X.clip();
  X.translate(0, (1 - p) * 40);
  rrect(48, 1480, w, h, 12, band);
  X.fillStyle = CREAM; c.lines.forEach((s, k) => X.fillText(s, 76, 1480 + 17 + px * .95 + k * px * 1.25));
  X.restore();
}

// ───────── transitions: rows of the next chapter's full-contrast pattern slide across (snap to the grid) ─────────
function transition(t) {
  for (let k = 1; k < START.length; k++) {
    const tc = START[k]; if (t < tc - .4 || t > tc + .45) continue;
    const id = LN[k].id, pat = pattern(CH[id], 11 + k, 1), rows = Math.ceil(H / CELL);
    for (let j = 0; j < rows; j++) {
      const d = j * .012, pin = ioExp(inv(tc - .36 + d, tc - .06 + d, t)), pout = ioExp(inv(tc + .06 + d, tc + .36 + d, t));
      if (pin <= 0 || pout >= 1) continue;
      const dir = (j + k) % 2 ? 1 : -1, x = pout > 0 ? -dir * pout * W : dir * (1 - pin) * W;
      X.save(); X.beginPath(); X.rect(0, j * CELL, W, CELL + 1); X.clip(); X.translate(x, 0);
      X.drawImage(pat, CELL * ((j * 3) % 2), j * CELL, W, CELL, 0, j * CELL, W, CELL + 1); X.restore();
    }
  }
}

function frame(t) {
  const i = cardAt(t), id = LN[i].id;
  const P = card(t, id);
  captions(t, P);
  transition(t);
  // fade the very end to the night tone
  const f = inv(DUR - .6, DUR, t); if (f > 0) { X.fillStyle = rgba(PAL.night.t[0], f); X.fillRect(0, 0, W, H); }
}

const Q = new URLSearchParams(location.search), FROM = +(Q.get('a') || 0);
window.render = t => frame(t + FROM);
window.DUR = DUR - FROM;
window.EV = (() => {
  const E = [];
  for (const l of LN) E.push({ t: l.t0, type: 'vo', id: l.id });
  for (let k = 1; k < START.length; k++) E.push({ t: START[k] - .2, type: 'cut', ch: CH[LN[k].id], k });
  E.push({ t: .5, type: 'hit', kind: 'whistle' });
  const h = BYID.hook; for (let tt = h.t0 - .1 + .45; tt < h.t0 + h.dur + .4; tt += 1) E.push({ t: tt, type: 'hit', kind: 'kick' }), E.push({ t: tt + .2, type: 'hit', kind: 'net' });
  const f1 = BYID.f1, tb = WT('f1', 'так') - .2; for (let tt = tb + .45; tt < f1.t0 + f1.dur; tt += 1) E.push({ t: tt, type: 'hit', kind: 'kick' }), E.push({ t: tt + .2, type: 'hit', kind: 'net' });
  E.push({ t: WT('f1', 'судьи'), type: 'hit', kind: 'whistle' });
  E.push({ t: BYID.f2.t0 + .1, type: 'hit', kind: 'whistle' });
  E.push({ t: WT('f2', 'одиннадцать'), type: 'hit', kind: 'boom' });
  E.push({ t: WT('f3', 'уругвай'), type: 'hit', kind: 'pop' });
  E.push({ t: WT('f4', 'украли'), type: 'hit', kind: 'swish' });
  E.push({ t: WT('f4', 'под'), type: 'hit', kind: 'pop' });
  E.push({ t: WT('f5', 'светофоре'), type: 'hit', kind: 'swish' });
  E.push({ t: WT('f5', 'впервые'), type: 'hit', kind: 'whistle' });
  for (let i = 0; i < 6; i++) E.push({ t: BYID.end.t0 + .05 + i * .08, type: 'hit', kind: 'tick' });
  return E.sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
