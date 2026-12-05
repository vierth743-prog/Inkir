// "Эверест: факты" — Lemo-Opuscar Risograph Print, 1080×1920 vertical, 24 fps (TREATMENT.md).
// Plates as narrative: blue alone for the mountain; yellow arrives with the ancient sea; pink arrives with the first ascent (sunrise);
// all three overprint only on the closing sunrise. Every cut lands on a voice line (beat-aligned in timeline.json).
import { makeRiso } from './engine/riso.js';
import { W, H, plate, g, clear, rect, rrect, line, curve, circle, ellipse, poly, text, over, layer, ring } from './engine/draw.js';
import { clamp, lerp, seg, ss, eio, eo, back, hash } from '/core/lib.js';
const out = document.getElementById('c');
const print = makeRiso(out, W, H);
const Q = new URLSearchParams(location.search);
await Promise.all(['900 100px "Inter Tight"', '800 100px "Inter Tight"', '600 40px Jost', '700 40px Jost', '500 40px Jost'].map(f => document.fonts.load(f, 'ЭВЕРЕСТ абвгдеёжзийклмнопрстуфхцчшщъыьэюя 0123456789,.«»')));
const TL = await (await fetch('timeline.json')).json();
const LN = {}; TL.lines.forEach((l, i) => { LN[l.id] = { ...l, i }; });
const T0 = id => LN[id].t0, Wd = (id, w) => LN[id].t0 + (LN[id].words[w] ?? 0);
const DUR = TL.dur, END = TL.end;
const TITLE = '"Inter Tight"', SANS = 'Jost';
const C = (b = 0, y = 0, p = 0) => [b, y, p];
const PAPER = C(0, 0, 0);
const TPINK = T0('first'), TYEL = T0('sea');

// ───────── shapes ─────────
// the mountain: a lit face (blue tint) and a shadow face (solid blue), snow in paper with a ragged lower edge
function mountain(cx, by, h, w, o = {}) {
  const top = [cx, by - h], L = [cx - w / 2, by], R = [cx + w / 2, by], ridge = [cx + w * .07, by - h * .55], mid = [cx - w * .12, by - h * .48];
  const lit = o.lit || C(.45, 0, 0), dark = o.dark || C(1, 0, 0);
  poly([L, mid, top, ridge, [cx + w * .02, by]], lit);
  poly([top, ridge, [cx + w * .02, by], R, [cx + w * .3, by - h * .32]], dark);
  if (o.snow === false) return;
  const sh = h * (o.snowLine ?? .33), s = sh / h;   // snow cap down to a fraction of the height
  const P = (u, v) => [lerp(top[0], u, v), lerp(top[1], by, v)];
  const sn = [top]; const n = 9;
  for (let k = 0; k <= n; k++) { const u = lerp(L[0] + w * .2, R[0] - w * .14, k / n); sn.push(P(u, s * (k % 2 ? .62 : 1) * (1 - .25 * Math.abs(k / n - .5)))); }
  poly(sn, o.snowCol || PAPER);
  if (o.snowShade !== false) poly([top, ...sn.slice(Math.ceil(n * .55) + 1)], o.snowShadeCol || C(.15, 0, 0));
}
function range(by, h, x0, x1, col, seed = 1) {   // a far ridge line, flat colour
  const pts = [[x0, by]]; for (let k = 0; k <= 12; k++) { const x = lerp(x0, x1, k / 12); pts.push([x, by - h * (.35 + .65 * hash(seed + k * 3.1))]); } pts.push([x1, by]); poly(pts, col);
}
function cloud(x, y, s, col = PAPER) { [[0, 0, 1], [-.9, .25, .7], [.9, .2, .75], [-.4, -.35, .7], [.45, -.3, .65]].forEach(([dx, dy, r]) => circle(x + dx * s, y + dy * s, r * s, col)); rect(x - 1.5 * s, y + .1 * s, 3 * s, .8 * s, col); }
function trilobite(x, y, s, a, col) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  ellipse(0, 0, 34, 50, 0, col); ellipse(0, -46, 38, 18, 0, col);
  for (let k = 0; k < 6; k++) rect(-34, -26 + k * 11, 68, 3, PAPER);
  rect(-6, -40, 12, 82, PAPER); rect(-4, -40, 8, 82, col);
  g.restore();
}
function crinoid(x, y, h, t, ph, col) {   // a sea lily swaying: a travelling sine up the stalk
  const pts = []; for (let k = 0; k <= 10; k++) { const v = k / 10; pts.push([x + Math.sin(t * 1.6 - v * 3 + ph) * 26 * v, y - h * v]); }
  curve(pts, 9, col); const [tx, ty] = pts[10];
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .32 + Math.sin(t * 2 + k + ph) * .08; curve([[tx, ty], [tx + Math.cos(a) * 40, ty + Math.sin(a) * 40 - 10], [tx + Math.cos(a) * 70, ty + Math.sin(a) * 60 + 10]], 7, col); }
}
function climber(x, y, s, o = {}) {   // a small figure, side view; pink+yellow suit when the pink plate is on
  const suit = o.suit || C(0, .7, .9), dark = C(1, 0, 0), st = o.step || 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  line([[0, -60], [-14 + Math.sin(st) * 10, 0]], 16, dark); line([[0, -60], [14 - Math.sin(st) * 10, 0]], 16, dark);
  rrect(-20, -118, 40, 64, 14, suit); rrect(-30, -112, 16, 44, 6, dark);   // body, backpack
  circle(4, -134, 15, suit); circle(8, -134, 9, PAPER);
  line([[10, -100], [34, -76]], 10, suit); if (o.axe !== false) line([[34, -100], [34, -40]], 5, dark);
  g.restore();
}
function plane(x, y, s, col = C(1, 0, 0)) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(-120, -14, 240, 28, 14, col); poly([[-20, -6], [30, -6], [-30, 60], [-60, 60]], col); poly([[-100, -10], [-80, -10], [-112, -50], [-126, -50]], col);
  for (let k = 0; k < 8; k++) rect(-70 + k * 20, -6, 8, 6, PAPER);
  g.restore();
}
// type: titles on one plate; the double-hit prints the same word twice out of register
function title(s, x, y, size, col, align = 'center', track = -2) { text(s, x, y, `900 ${size}px ${TITLE}`, col, align, 'alphabetic', track); }
function cap(s, x, y, size, col, align = 'center', w = 700) { text(s, x, y, `${w} ${size}px ${SANS}`, col, align, 'alphabetic', 2); }
function roll(t, a, x, y, wpx, hpx, fn) {   // a roller wipe: the print arrives behind a moving edge
  const p = eio(seg(t, a, a + .45)); if (p <= 0) return; g.save(); g.beginPath(); g.rect(x, y, wpx * p, hpx); g.clip(); fn(); g.restore();
}

// ───────── scenes (each a full sheet) ─────────
const SKY = t => C(.16, 0, t >= TPINK ? .22 : 0);
function sHook(t) {
  const a = T0('hook'), k = 1 + .06 * ss(seg(t, a, a + 3.5));
  clear(C(.16, 0, 0));
  g.setTransform(k, 0, 0, k, W / 2 * (1 - k), 900 * (1 - k));
  range(1180, 260, -100, 1180, C(.3, 0, 0), 3);
  mountain(560, 1500, 900, 1300, {});
  rect(-100, 1500, 1300, 500, C(1, 0, 0));
  // "the floor of an ancient ocean": the summit turns into waves
  const wv = seg(t, Wd('hook', 'дно') - .1, Wd('hook', 'дно') + .5);
  if (wv > 0) { g.save(); g.beginPath(); g.moveTo(560, 600); g.lineTo(560 - 400, 1000); g.lineTo(560 + 420, 1000); g.closePath(); g.clip();
    for (let r = 0; r < 9; r++) { const y = 640 + r * 42, pts = []; for (let x = 100; x <= 1020; x += 20) pts.push([x, y + Math.sin(x * .03 + t * 4 + r) * 9]); if (r / 9 < wv) curve(pts, 9, PAPER); }
    g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  title('ЭВЕРЕСТ', W / 2 + 6, 330, 190, C(1, 0, 0));
  cap('ФАКТЫ, В КОТОРЫЕ ТРУДНО ПОВЕРИТЬ', W / 2, 410, 34, C(1, 0, 0));
}
function sSea(t) {
  const a = T0('sea'), yb = Wd('sea', 'около');
  clear(C(.55, .35, 0));   // sea: blue tint over yellow tint = green water
  for (let k = 0; k < 6; k++) { const y = 260 + k * 150 + Math.sin(t * .8 + k) * 10; rect(0, y, W, 6, C(.4, .2, 0)); }   // light bands
  // the sea floor: layers of limestone
  const fy = 1330; rect(0, fy, W, H - fy, C(.35, 1, 0));
  for (let k = 0; k < 5; k++) rect(0, fy + 60 + k * 90, W, 34, C(.6, 1, 0));
  crinoid(170, fy + 10, 300, t, 0, C(1, .6, 0)); crinoid(860, fy + 10, 360, t, 1.7, C(1, .6, 0)); crinoid(980, fy + 10, 220, t, 3.1, C(1, .6, 0));
  // trilobites crawling, knocked out with a paper halo
  layer(() => { for (let k = 0; k < 3; k++) { const x = ((t - a) * (40 + k * 12) + k * 380) % 1300 - 110; trilobite(x, fy - 26 - k * 4, .9 - k * .15, Math.PI / 2 + Math.sin(t * 3 + k) * .05, C(1, 1, 0)); } }, 4);
  // fossil in the rock, close-up, on "окаменелостями"
  const fp = back(seg(t, Wd('sea', 'окаменелостями') - .2, Wd('sea', 'окаменелостями') + .3));
  if (fp > 0) { g.save(); g.translate(790, 860); g.scale(fp, fp); circle(0, 0, 190, PAPER); circle(0, 0, 175, C(.6, 1, 0)); trilobite(0, 0, 1.7, .3, C(0, 0, 0)); g.restore(); cap('ОКАМЕНЕЛОСТЬ', 790, 1100, 34, C(1, 0, 0), 'center', 800); }
  const yp = seg(t, yb - .1, yb + .3);
  if (yp > 0) { roll(t, yb - .1, 0, 300, W, 260, () => { title('450 000 000', W / 2, 470, 140, C(1, 0, 0)); title('ЛЕТ НАЗАД', W / 2, 570, 70, C(1, 0, 0)); }); }
  else { title('ИЗВЕСТНЯК', W / 2, 470, 130, C(1, 0, 0)); title('С ОКАМЕНЕЛОСТЯМИ', W / 2, 560, 64, C(1, 0, 0)); }
}
function sPush(t) {
  const a = T0('push'), tc = Wd('push', 'врезалась'), tm = Wd('push', 'смяла'), tg = Wd('push', 'растут');
  clear(SKY(t));
  const p = eio(seg(t, a, tc + .4)), crush = eio(seg(t, tm - .2, tm + 1.6)), gy = 1260;
  // Asia (blue) is fixed on the right; India (yellow) slides in from the left
  rect(560, gy, 600, 420, C(1, 0, 0)); cap('АЗИЯ', 820, gy + 150, 54, PAPER);
  const ix = lerp(-560, 0, p); rect(ix, gy, 520, 420, C(.2, 1, 0)); cap('ИНДИЯ', ix + 260, gy + 150, 54, C(1, 0, 0));
  // the sea floor between them, crumpled into a mountain
  const sx0 = lerp(ix + 520, 330, crush), sx1 = lerp(560, 770, crush), cx = (sx0 + sx1) / 2, hh = 30 + crush * 620 + (t > tg ? 26 * ss(seg(t, tg, tg + 2.4)) : 0);
  const pts = [[sx0 - 40, gy]]; for (let k = 0; k <= 16; k++) { const u = k / 16, x = lerp(sx0 - 40, sx1 + 40, u); pts.push([x, gy - hh * Math.pow(Math.sin(Math.PI * u), 1.4) * (1 + .08 * Math.sin(k * 2.7))]); } pts.push([sx1 + 40, gy]);
  poly(pts, C(.55, .4, 0));
  for (let r = 1; r < 5; r++) { const q = pts.map(([x, y]) => [x, lerp(y, gy, r / 5)]); curve(q.slice(1, -1), 6, C(.85, .4, 0)); }
  if (crush > .6) { const top = pts[9]; poly([[top[0], top[1]], [top[0] - 90, top[1] + 150], [top[0] + 80, top[1] + 140]], PAPER); }
  // arrows of force
  const ap = seg(t, a + .2, a + .6) * (1 - seg(t, tm + 1.6, tm + 2)); if (ap > 0) for (let k = 0; k < 2; k++) { const y = gy + 120 + k * 160, x = ix + 340; line([[x, y], [x + 140 * ap, y]], 18, C(1, 0, 0)); poly([[x + 140 * ap + 40, y], [x + 140 * ap, y - 30], [x + 140 * ap, y + 30]], C(1, 0, 0)); }
  // still growing: a ruler and a red tick
  if (t > tg - .2) { const rp = eo(seg(t, tg - .2, tg + .3)), rx = 960, ry0 = gy - hh - 120;
    rect(rx, ry0, 34 * rp, 300, C(1, 0, 0)); for (let k = 0; k < 10; k++) rect(rx - 20, ry0 + k * 30, 20 * rp, 5, C(1, 0, 0));
    roll(t, tg, 0, 200, W, 360, () => { title('+ ЕЩЁ НЕСКОЛЬКО', W / 2, 380, 92, C(1, 0, 0)); title('ММ В ГОД', W / 2, 480, 92, C(1, 0, 0)); }); }
  else roll(t, tm, 0, 200, W, 360, () => { title('ГИМАЛАИ', W / 2, 420, 150, C(1, 0, 0)); });
}
function sHeight(t) {
  const a = T0('height'), tp = Wd('height', 'полёта');
  clear(C(.16, 0, 0));
  const KM = 118, by = 1700;   // 1 km = 118 px
  rect(0, by, W, H - by, C(1, 0, 0));
  range(by, 300, -50, 1130, C(.3, 0, 0), 7);
  mountain(640, by, 8.849 * KM * eo(seg(t, a, a + 1)), 980, {});
  // altitude scale
  for (let k = 0; k <= 10; k++) { const y = by - k * KM; rect(40, y - 2, k % 5 ? 30 : 60, 5, C(1, 0, 0)); if (k % 2 === 0) cap(`${k} КМ`, 120, y + 12, 30, C(1, 0, 0), 'left', 600); }
  rect(40, by - 10 * KM, 6, 10 * KM, C(1, 0, 0));
  const sy = by - 8.849 * KM, lp = seg(t, Wd('height', 'восемь') - .1, Wd('height', 'восемь') + .3);
  if (lp > 0) { line([[300, sy], [600, sy]], 4, C(1, 0, 0)); roll(t, Wd('height', 'восемь') - .1, 0, 140, W, 320, () => { title('8848,86 М', W / 2, 300, 150, C(1, 0, 0)); }); }
  // an airliner crosses at ~10 km, just above the summit
  if (t > tp - 1.2) { const x = lerp(1300, -300, seg(t, tp - 1.2, tp + 2.6)), y = by - 10 * KM + 20; layer(() => plane(x, y, 1), 4);
    line([[x + 130, y], [1300, y]], 3, C(.5, 0, 0)); cap('≈ 10 КМ: ВЫСОТА ПОЛЁТА', W / 2 + 80, y + 110, 34, C(1, 0, 0), 'center', 800); }
}
function sAir(t) {
  const a = T0('air'), t3 = Wd('air', 'три');
  clear(C(.16, 0, 0));
  roll(t, a, 0, 120, W, 360, () => { title('ВДОХ', W / 2, 330, 170, C(1, 0, 0)); });
  // two breaths: at the sea and on the summit
  const cols = [[300, 'У МОРЯ', 9], [780, 'НА ВЕРШИНЕ', 3]];
  cols.forEach(([x, lab, n], j) => { const ap = back(seg(t, a + .4 + j * .5, a + .9 + j * .5)); if (ap <= 0) return;
    circle(x, 900, 210 * ap, C(.35, 0, 0)); circle(x, 900, 190 * ap, PAPER);
    const show = j === 0 ? 9 : Math.round(lerp(9, 3, eio(seg(t, t3 - .3, t3 + .6))));
    for (let k = 0; k < show; k++) { const ang = k * 2.4, r = 40 + (k % 3) * 46; circle(x + Math.cos(ang) * r, 900 + Math.sin(ang) * r, 30 * ap, C(1, 0, 0)); }
    cap(lab, x, 1180, 42, C(1, 0, 0)); });
  cap('O₂ — КИСЛОРОД', W / 2, 560, 36, C(1, 0, 0), 'center', 600);
  if (t > t3) roll(t, t3, 0, 1240, W, 200, () => title('В 3 РАЗА МЕНЬШЕ', W / 2, 1380, 96, C(1, 0, 0)));
  // the summit silhouette under the right circle
  mountain(780, 1700, 360, 700, { snowLine: .3 }); mountain(300, 1700, 120, 700, { snow: false });
  rect(0, 1700, W, 220, C(1, 0, 0));
}
function sFirst(t) {
  const a = T0('first'), td = Wd('first', 'двадцать'), tm = Wd('first', 'наверху');
  clear(C(.12, 0, .35));   // sunrise: the pink plate arrives
  circle(780, 640, 170, C(0, .5, .6));
  range(1250, 200, -50, 1130, C(.45, 0, .2), 11);
  // the summit ridge, close: a snow wedge, the two first climbers
  poly([[-50, 1900], [520, 900], [1130, 1500], [1130, 1920], [-50, 1920]], C(1, 0, 0));
  poly([[-50, 1500], [520, 900], [1130, 1300], [1130, 1460], [520, 1080], [-50, 1700]], PAPER);
  poly([[520, 900], [1130, 1300], [1130, 1460], [520, 1080]], C(.15, 0, .1));
  const wk = ss(seg(t, a, a + 4));
  layer(() => { climber(lerp(260, 470, wk), lerp(1250, 1020, wk) - 4, 1.4, { step: t * 6 * (wk < 1 ? 1 : 0) }); climber(lerp(160, 380, wk), lerp(1340, 1100, wk), 1.4, { step: t * 6 * (wk < 1 ? 1 : 0) + 1.5, suit: C(0, 1, .4) }); }, 5);
  const fp = eo(seg(t, a + 4, a + 4.6)); if (fp > 0) { line([[520, 900], [520, 900 - 200 * fp]], 8, C(1, 0, 0)); poly([[520, 700], [640, 730 + Math.sin(t * 5) * 8], [520, 770]].map(([x, y]) => [x, lerp(900, y, fp)]), C(0, 1, 1)); }
  roll(t, a, 0, 120, W, 300, () => { title('ХИЛЛАРИ', W / 2, 270, 110, C(1, 0, 0)); title('И ТЕНЦИНГ', W / 2, 380, 110, C(1, 0, 0)); });
  if (t > td) roll(t, td, 0, 410, W, 140, () => title('29.05.1953', W / 2, 520, 100, C(0, 0, 1)));
  if (t > tm - .2) { const sp = back(seg(t, tm - .2, tm + .3)), x = 850, y = 1170, r = 120 * sp;
    circle(x, y, r + 16, PAPER); circle(x, y, r, C(1, 0, 0)); circle(x, y, r * .82, PAPER);
    const sw = clamp((t - tm) / 2.2); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * .25 * sw); g.closePath(); g.fillStyle = 'rgb(0,0,255)'; g.fill();
    cap('15 МИН', x, y + 14, 44, C(1, 0, 0), 'center', 800); }
}
function sName(t) {
  const a = T0('name'), tn = Wd('name', 'никогда'), tp = Wd('name', 'произносил');
  clear(C(.12, 0, .2));
  // the mountain hidden by a bank of cloud; a surveyor's theodolite looks at it from far away
  mountain(700, 1300, 650, 900, { lit: C(.3, 0, 0), dark: C(.6, 0, 0) });
  for (let k = 0; k < 6; k++) cloud(140 + k * 180 + Math.sin(t * .5 + k) * 20, 1000 + (k % 2) * 60, 110, PAPER);
  rect(0, 1300, W, 620, C(1, 0, 0));
  layer(() => { const x = 230, y = 1330; line([[x, y], [x - 90, y + 300]], 12, C(.2, .9, .9)); line([[x, y], [x + 90, y + 300]], 12, C(.2, .9, .9)); line([[x, y], [x, y + 300]], 12, C(.2, .9, .9));
    rrect(x - 60, y - 70, 120, 70, 10, C(0, .7, .9)); g.save(); g.translate(x, y - 90); g.rotate(-.35); rrect(-80, -20, 200, 40, 16, C(1, 0, 0)); g.restore(); }, 5);
  roll(t, a, 0, 120, W, 300, () => { title('ДЖОРДЖ', W / 2, 270, 120, C(1, 0, 0)); title('ЭВЕРЕСТ', W / 2, 390, 120, C(1, 0, 0)); });
  if (t > tn) roll(t, tn, 0, 430, W, 120, () => cap('НИКОГДА ЕЁ НЕ ВИДЕЛ', W / 2, 510, 48, C(0, 0, 1), 'center', 800));
  if (t > tp) { const bp = back(seg(t, Wd('name', 'ив') - .2, Wd('name', 'ив') + .3)); if (bp > 0) { g.save(); g.translate(720, 1230); g.scale(bp, bp);
    rrect(-300, -90, 600, 180, 24, PAPER); title('«ИВ-РЕСТ»', 0, 40, 100, C(0, 0, 1)); g.restore(); } }
}
function sMauna(t) {
  const a = T0('mauna'), tf = Wd('mauna', 'если'), tm = Wd('mauna', 'мауна'), t10 = Wd('mauna', 'десяти');
  clear(C(.12, 0, .2));
  const KM = 82, sea = 1180, fl = sea + 6 * KM;   // 1 km = 82 px; ocean floor 6 km down
  rect(0, sea, W, H - sea, C(.55, .25, 0));   // ocean
  for (let k = 0; k < 4; k++) rect(0, sea + 40 + k * 70, W, 4, C(.4, .15, 0));
  rect(0, fl, W, H - fl, C(1, .6, 0));
  // Everest: on land, from sea level
  const ep = eo(seg(t, a, a + .9)); rect(0, sea - 60, 520, fl - sea + 60, C(1, .3, 0)); mountain(270, sea - 60, (8.849 * KM - 60) * ep, 480, { snowLine: .3 });
  cap('ЭВЕРЕСТ', 270, sea + 80, 40, PAPER); cap('8,8 КМ НАД МОРЕМ', 270, sea + 130, 32, PAPER, 'center', 600);
  // Mauna Kea rises from the ocean floor; most of it under water
  const mp = eo(seg(t, tf, tf + 1.4)), mh = 10.21 * KM * mp, mx = 800;
  if (mp > 0) { poly([[mx - 300, fl], [mx - 60, fl - mh], [mx + 60, fl - mh], [mx + 300, fl]], C(1, 0, .5));
    g.save(); g.beginPath(); g.rect(0, 0, W, sea); g.clip(); poly([[mx - 300, fl], [mx - 60, fl - mh], [mx + 60, fl - mh], [mx + 300, fl]], C(1, 0, .9)); g.restore(); }
  line([[0, sea], [W, sea]], 5, PAPER); cap('УРОВЕНЬ МОРЯ', 1060, sea - 16, 26, C(1, 0, 0), 'right', 700);
  if (t > tm) { cap(t > t10 - .3 ? 'МАУНА-КЕА · 10,2 КМ' : 'МАУНА-КЕА', mx - 40, fl - mh - 30, 40, C(1, 0, 0), 'center', 800); }
  if (t > t10 - .3) { const bp = eo(seg(t, t10 - .3, t10 + .4)), bx = 1020; rect(bx, fl - 10.21 * KM * bp, 26, 10.21 * KM * bp, C(0, 0, 1)); }
  roll(t, a, 0, 120, W, 300, () => { title('САМАЯ ВЫСОКАЯ?', W / 2, 300, 104, C(1, 0, 0)); });
  if (t > tf) roll(t, tf, 0, 330, W, 120, () => cap('ЕСЛИ МЕРИТЬ ОТ ПОДНОЖИЯ — НЕТ', W / 2, 400, 40, C(1, 0, 0), 'center', 800));
}
function sEnd(t) {
  const a = T0('end');
  clear(C(0, .35, .6));   // full overprint: yellow + pink sky
  circle(540, 760 - 60 * ss(seg(t, a, END + 2)), 230, C(0, 1, .2));
  range(1150, 300, -50, 1130, C(.4, .2, .5), 21);
  mountain(540, 1600, 950, 1300, { lit: C(.5, .2, .3), dark: C(1, .2, .5), snowCol: C(0, .25, .15), snowShadeCol: C(.15, .2, .4) });
  rect(0, 1600, W, 320, C(1, .3, .6));
  roll(t, a, 0, 120, W, 420, () => { title('КАКОЙ ФАКТ', W / 2, 280, 130, C(1, 0, 0)); title('УДИВИЛ ТЕБЯ?', W / 2, 410, 130, C(1, 0, 0)); });
  if (t > Wd('end', 'пиши')) roll(t, Wd('end', 'пиши'), 0, 440, W, 100, () => cap('ПИШИ В КОММЕНТАРИЯХ ↓', W / 2, 510, 46, C(1, 0, 0), 'center', 800));
}
const SH = [['hook', sHook], ['sea', sSea], ['push', sPush], ['height', sHeight], ['air', sAir], ['first', sFirst], ['name', sName], ['mauna', sMauna], ['end', sEnd]];
const shotAt = t => { let k = 0; SH.forEach(([id], i) => { if (t >= T0(id) - .02 && i > 0) k = i; }); return k; };

// ───────── subtitles: a paper-white knockout strip, text on the blue plate ─────────
function wrap(s, maxW) { const ws = s.split(' '), o = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { o.push(cur); cur = w; } else cur = tt; } if (cur) o.push(cur); return o; }
function subs(t) {
  if (Q.get('subs') === '0') return;
  const l = TL.lines.find((x, i) => t >= x.t0 && t < Math.min(x.t0 + x.dur + .5, (TL.lines[i + 1]?.t0 ?? 1e9) - .05)); if (!l) return;
  // show the sentence that is being spoken: split the subtitle into sentences and pick by elapsed time
  const sents = l.sub.match(/[^.!?]+[.!?»]*/g).map(s => s.trim()).filter(Boolean), lens = sents.map(s => s.length), tot = lens.reduce((a, b) => a + b, 0);
  let acc = 0, k = 0; const f = (t - l.t0) / l.dur; for (; k < sents.length - 1; k++) { acc += lens[k] / tot; if (f < acc) break; }
  g.font = `600 44px ${SANS}`; const ls = wrap(sents[k], 900), lh = 56, h = ls.length * lh + 36, y = 1560 - h / 2;
  const w = Math.max(...ls.map(s => g.measureText(s).width)) + 60;
  rrect(W / 2 - w / 2, y, w, h, 14, PAPER);
  ls.forEach((s, i) => text(s, W / 2, y + 52 + i * lh, `600 44px ${SANS}`, C(1, 0, 0), 'center'));
}

// ───────── print: fixed registration per shot, kicks on cuts, gates and roller sweeps for plate arrivals ─────────
function regist(t) {
  const st = shotAt(t) * 10 + 1, off = [[0, 0], [3, -2], [-3, 2.5]].map((b, i) => [b[0] + (hash(st * 3 + i) - .5) * (i ? 3 : 1), b[1] + (hash(st * 7 + i + 50) - .5) * (i ? 3 : 1)]);
  for (const [id] of SH) { const x = t - T0(id); if (x < 0 || x > .5) continue; const e = Math.exp(-x * 11) * Math.cos(x * 34);
    for (let i = 0; i < 3; i++) { const a = hash(T0(id) * 13 + i * 5) * 6.283; off[i][0] += Math.cos(a) * 10 * e; off[i][1] += Math.sin(a) * 10 * e; } }
  return off;
}
function frame(t) {
  const k = shotAt(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  SH[k][1](t); g.setTransform(1, 0, 0, 1, 0, 0); subs(t);
  const sw = a => t < a + .6 ? lerp(-60, W + 200, eio(seg(t, a, a + .55))) : 1e5;
  print(plate, { seed: k + 1, off: regist(t), gate: [1, t >= TYEL ? 1 : 0, t >= TPINK ? 1 : 0], sweep: [sw(0.02), sw(TYEL), sw(TPINK)], period: 7, boil: .35 });
}
window.DUR = DUR;
window.EV = (() => {
  const ev = [];
  TL.lines.forEach(l => ev.push({ t: l.t0, type: 'vo', id: l.id }));
  SH.forEach(([id], i) => { if (i) ev.push({ t: T0(id), type: 'cut' }); });
  ev.push({ t: .02, type: 'drum' }, { t: TYEL, type: 'drum' }, { t: TPINK, type: 'drum' });
  ev.push({ t: Wd('hook', 'дно'), type: 'wave' }, { t: Wd('push', 'врезалась') + .3, type: 'boom' }, { t: Wd('push', 'смяла'), type: 'rumble' });
  ev.push({ t: Wd('height', 'полёта') - 1.2, type: 'jet' }, { t: Wd('air', 'вдохе'), type: 'breath' }, { t: Wd('first', 'наверху'), type: 'tick' });
  ev.push({ t: Wd('first', 'двадцать'), type: 'stamp' }, { t: Wd('name', 'ив'), type: 'stamp' }, { t: Wd('mauna', 'десяти'), type: 'stamp' });
  return ev.sort((a, b) => a.t - b.t);
})();
window.render = t => frame(t);
window.render(0); window.READY = true;
