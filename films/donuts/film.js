// "Homemade Glazed Donuts" — a recipe card in the Lemo-Opuscar midcentury-toon grammar: off-register cels, breaking ink line,
// colour-plane rooms with a table band, held subjects and working glove hands, numbered medallion irises, round call-outs,
// detail tags, a caption card, and a top-view payoff. 1920×1080, 24 fps (poses on twos).
import { PAL, setClock, shape, ink, plane, text, fit, measure, arrow, star, sparkle, rays, ellipse, rrect, rect, spline, xform, move,
  clamp, lerp, seg, ss, eo, eio, back, TAU, twos, paperFinish, dashed, hash } from './engine/toon.js';
import { drawHand } from './engine/chars.js';
import { icon } from './engine/icons.js';

const W = 1920, H = 1080;
let T = null, LN = [], SC = {}, ORDER = [];
export function setup(tl) {
  T = tl; LN = tl.lines; SC = tl.scenes; ORDER = Object.keys(SC);
}
export const DUR = () => T.dur;

// ───────── timing helpers ─────────
const line = (sc, k) => LN.find(l => l.scene === sc && l.k === k);
const at = (sc, k) => { const l = line(sc, k); if (!l) throw new Error('no line ' + sc + ' ' + k); return l.t0; };
const endOf = (sc, k) => { const l = line(sc, k); return l.t0 + l.dur; };
const wt = (sc, k, w) => { const l = line(sc, k); const v = l.words[w]; if (v == null) throw new Error('word ' + w + ' in ' + sc + '/' + k); return l.t0 + v; };
const pop = (t, t0, d = .28) => back(seg(t, t0, t0 + d), 1.9);
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

// ───────── colours ─────────
const DOUGH = PAL.kraftL, DOUGHD = PAL.kraft, GOLD = '#C8833F', GOLDD = '#9C5E2A', GLAZE = '#FBF3E2', OIL = '#F0C25A';
const ROOM = {
  hook: ['#8ACFC6', '#3FA7A0'], ingr: ['#F3D37F', '#C08A1E'], s1: ['#B5C8DE', '#5B789E'], s2: ['#F0B4A8', '#C9776A'],
  s3: ['#CBD08E', '#7E8538'], s4: ['#8ACFC6', '#3FA7A0'], s5: ['#F3D37F', '#C08A1E'], s6: ['#B5C8DE', '#5B789E'],
  s7: ['#F0B4A8', '#C9776A'], s8: ['#CBD08E', '#7E8538'], tips: [PAL.paper, PAL.paperD], end: ['#8ACFC6', '#3FA7A0'],
};
const STEPS = { s1: 'Wake up the yeast', s2: 'Mix the dough', s3: 'Knead', s4: 'Let it rise', s5: 'Roll and cut', s6: 'The second rise', s7: 'Fry', s8: 'Glaze' };
const MED = [PAL.coral, PAL.mustard, PAL.teal, PAL.pink, PAL.avocado, PAL.blue, PAL.coralL, PAL.mustardL];
const TY = 760; // table top

// ───────── room ─────────
function room(ctx, sc, ty = TY) {
  const [wall, table] = ROOM[sc];
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  plane(ctx, rect(-10, ty, W + 20, H - ty + 10), table, { grain: .35 });
  // horizon line with gaps
  ink(ctx, [[-20, ty], [W + 20, ty]], 5, { breaks: .25, seed: 31, taper: false });
  // a few wall ornaments (boomerang dots / sparkles), very soft
  for (let i = 0; i < 5; i++) sparkle(ctx, 180 + i * 390 + hash(i, 3) * 120, 90 + hash(i, 7) * 160, 16 + hash(i) * 14, { fill: PAL.white, alpha: .55, rot: hash(i, 9) });
}
// ───────── lettering helpers ─────────
function stepHeader(ctx, t, s0, label, num, total = 8) {
  const k = eo(seg(twos(t), s0 + .1, s0 + .5)); if (k <= 0) return;
  ctx.save(); ctx.translate(-(1 - k) * 620, 0);
  shape(ctx, ellipse(128, 132, 54, 54, 40), { fill: PAL.ink, line: 0, seed: 700, grain: .1, off: [0, 0] });
  if (typeof num === 'number') text(ctx, String(num), 128, 154, { font: '62px Slab', fill: PAL.paper, align: 'center' });
  else star(ctx, 128, 132, 40, { n: 12, inner: .6, fill: PAL.coral, off: [0, 0] });
  const small = typeof num === 'number' ? `STEP ${num} OF ${total}` : num;
  text(ctx, small, 206, 104, { font: '600 22px Jost', fill: PAL.ink, track: 6 });
  const f = fit(ctx, label, '{px}px Slab', 64, 1100, 1, 40);
  text(ctx, f.lines[0], 204, 170, { font: f.font, fill: PAL.ink, plate: PAL.white, off: [4, 4] });
  ctx.restore();
}
function tag(ctx, t, t0, str, x, y, o = {}) {
  const k = pop(t, t0); if (k <= 0) return null;
  const f = fit(ctx, str, '500 {px}px Jost', o.px || 36, o.maxW || 560, 2, 24);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 96, h = 30 + f.lines.length * f.px * 1.2;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: PAL.paper, line: 3.6, seed: 710, grain: .15, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 17, { n: 8, inner: .42, fill: o.star || PAL.coral, off: [0, 0], rot: t * .6 });
  f.lines.forEach((l, i) => text(ctx, l, X + 66, y + 15 + f.px * .92 + i * f.px * 1.2, { font: f.font, fill: PAL.ink }));
  ctx.restore(); return { x: X, y, w, h };
}
function callout(ctx, t, t0, cx, cy, r, inner, bgc, leader) {
  const k = back(seg(t, t0, t0 + .32), 1.5); if (k <= 0) return;
  const R = r * k;
  if (leader) { const a = Math.atan2(leader[1] - cy, leader[0] - cx); dashed(ctx, [[cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14)], leader], 4, 14, 10, -t * 40, PAL.ink, clamp(k)); shape(ctx, ellipse(leader[0], leader[1], 9, 9, 12), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); }
  shape(ctx, ellipse(cx, cy, R + 16, R + 16, 72), { fill: PAL.paper, line: 4.5, seed: 720, grain: .15, breaks: .05 });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  ctx.fillStyle = bgc; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.translate(cx, cy); ctx.scale(k, k); inner(ctx); ctx.restore();
  ink(ctx, ellipse(cx, cy, R, R, 72), 4, { closed: true, seed: 721, breaks: .1 });
}
function bigNum(ctx, a, b, y = 0) { // a big slab value with a small second unit line, for call-outs
  text(ctx, a, 0, y + 18, { font: '78px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 4], align: 'center' });
  if (b) text(ctx, b, 0, y + 66, { font: '600 30px Jost', fill: PAL.inkSoft, align: 'center', track: 2 });
}
function medallion(ctx, k, x, y, i, r = 104) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * .4);
  star(ctx, 0, 0, r * 1.2, { n: 16, inner: .84, fill: PAL.white, off: [0, 0], rot: i * .2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: MED[i % MED.length], line: 5, seed: 730 + i, grain: .3 });
  text(ctx, String(i + 1), 0, r * .38, { font: `${Math.round(r * 1.1)}px Slab`, fill: PAL.ink, plate: PAL.white, off: [5, 5], align: 'center' });
  ctx.restore();
}

// ───────── props ─────────
function arm(ctx, wrist, a, kind = 'open', side = 1, k = 2.6, from = null, col = PAL.coral) {
  const f = from || [wrist[0] - Math.cos(a) * 520, wrist[1] - Math.sin(a) * 520];
  const mid = [(f[0] + wrist[0]) / 2, (f[1] + wrist[1]) / 2];
  const P = spline([f, mid, wrist], false, 6);
  ink(ctx, P, 30 * k / 2.6 + 12, { seed: 501, taper: false, wob: .08 });
  ink(ctx, move(P, 4, 3), 30 * k / 2.6, { seed: 502, taper: false, wob: .05, color: col });
  drawHand(ctx, wrist[0], wrist[1], a, kind, side, k);
}
function blobPts(cx, cy, rx, ry, seed, lump = .06, n = 14) {
  const P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 1 + (hash(seed, i) - .5) * 2 * lump; P.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); }
  return spline(P, true, 6);
}
function dough(ctx, cx, by, rx, ry, seed = 3, lump = .06, col = DOUGH) { // a dough ball resting on y = by
  shape(ctx, blobPts(cx, by - ry, rx, ry, seed, lump), { fill: col, line: 4.2, seed, grain: .45, breaks: .15,
    shade: [{ pts: rect(cx - rx * 1.3, by - ry * .55, rx * 2.6, ry * 1.4), color: DOUGHD, alpha: .45 }] });
  ink(ctx, spline([[cx - rx * .55, by - ry * 1.5], [cx - rx * .2, by - ry * 1.78], [cx + rx * .15, by - ry * 1.8]], false, 6), 4, { color: PAL.white, seed: seed + 9, alpha: .7 });
}
function bowl(ctx, cx, by, w, h, fill = PAL.white, inside = null, seed = 40) { // side view; inside(ctx, rimY) draws the contents
  const rimY = by - h;
  if (inside) { ctx.save(); ctx.beginPath(); ctx.rect(cx - w, rimY - 400, w * 2, 400 + h * .4); ctx.clip(); inside(ctx, rimY); ctx.restore(); }
  const body = spline([[cx - w / 2, rimY], [cx - w * .46, rimY + h * .55], [cx - w * .3, by - 4], [cx + w * .3, by - 4], [cx + w * .46, rimY + h * .55], [cx + w / 2, rimY]], true, 6);
  shape(ctx, body, { fill, line: 4.5, seed, grain: .3, shade: [{ pts: rect(cx + w * .1, rimY, w, h), color: mix(fill, PAL.ink, .15), alpha: .6 }] });
  shape(ctx, rrect(cx - w * .52, rimY - 8, w * 1.04, 18, 9), { fill: mix(fill, PAL.white, .3), line: 3.5, seed: seed + 1, grain: .2 });
  shape(ctx, rrect(cx - w * .18, by - 6, w * .36, 12, 5), { fill: mix(fill, PAL.ink, .2), line: 3, seed: seed + 2, grain: .2 });
}
function jug(ctx, cx, by, s, level, liquid = PAL.white, seed = 60) {
  const w = 150 * s, h = 190 * s, x0 = cx - w / 2, top = by - h;
  shape(ctx, [[x0 + 10 * s, top], [x0 + w - 10 * s, top], [x0 + w, by], [x0, by]], { fill: '#DCE8EE', line: 4, seed, grain: .1, alpha: .95 });
  const ly = by - h * level;
  shape(ctx, [[x0 + 4 + (1 - level) * 10 * s, ly], [x0 + w - 4 - (1 - level) * 10 * s, ly], [x0 + w - 4, by - 4], [x0 + 4, by - 4]], { fill: liquid, line: 0, seed: seed + 1, grain: .1 });
  for (let i = 1; i < 4; i++) ink(ctx, [[x0 + 18 * s, by - h * i / 4], [x0 + 44 * s, by - h * i / 4]], 3, { seed: seed + 2 + i, color: PAL.blueD, taper: false });
  ink(ctx, spline([[x0 + w - 6 * s, top + 30 * s], [x0 + w + 46 * s, top + 50 * s], [x0 + w + 40 * s, top + 130 * s], [x0 + w - 2 * s, top + 150 * s]], false, 6), 12 * s, { seed: seed + 9, taper: false });
  ink(ctx, [[x0 + 8 * s, top], [x0 - 14 * s, top - 14 * s]], 6, { seed: seed + 10 });
}
function thermo(ctx, x, y, deg, s = 1, probe = 220, seed = 80) { // dial on top, probe down from (x, y)
  ink(ctx, [[x, y], [x, y + probe * s]], 10 * s, { seed, taper: false, color: PAL.chromeD });
  shape(ctx, ellipse(x, y - 52 * s, 56 * s, 56 * s, 40), { fill: PAL.white, line: 4.5, seed: seed + 1, grain: .1 });
  for (let i = 0; i <= 8; i++) { const a = Math.PI * .75 + i / 8 * Math.PI * 1.5; ink(ctx, [[x + Math.cos(a) * 38 * s, y - 52 * s + Math.sin(a) * 38 * s], [x + Math.cos(a) * 47 * s, y - 52 * s + Math.sin(a) * 47 * s]], 3, { seed: seed + 2 + i, taper: false }); }
  const a = Math.PI * .75 + clamp(deg / 400) * Math.PI * 1.5;
  ink(ctx, [[x, y - 52 * s], [x + Math.cos(a) * 40 * s, y - 52 * s + Math.sin(a) * 40 * s]], 5, { seed: seed + 20, color: PAL.coralD, taper: false });
  shape(ctx, ellipse(x, y - 52 * s, 7 * s, 7 * s, 12), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
}
function bag(ctx, cx, by, w, h, col, label, seed = 90) {
  const top = by - h;
  shape(ctx, [[cx - w / 2, top + 20], [cx - w * .42, top], [cx + w * .42, top], [cx + w / 2, top + 20], [cx + w / 2, by], [cx - w / 2, by]], { fill: col, line: 4, seed, grain: .45, shade: [{ pts: rect(cx + w * .2, top, w, h), color: mix(col, PAL.ink, .2), alpha: .6 }] });
  for (let i = 0; i < 3; i++) ink(ctx, [[cx - w * .36 + i * w * .08, top + 4], [cx - w * .34 + i * w * .08, top + 18]], 2.5, { seed: seed + 5 + i });
  shape(ctx, rrect(cx - w * .38, top + h * .38, w * .76, h * .3, 8), { fill: PAL.white, line: 3, seed: seed + 1, grain: .1 });
  const f = fit(ctx, label, '{px}px Slab', 30, w * .66, 1, 14);
  text(ctx, f.lines[0], cx, top + h * .53 + f.px * .35, { font: f.font, fill: PAL.ink, align: 'center' });
}
function bottle(ctx, cx, by, w, h, col, label, seed = 100, cap = PAL.coralD) {
  const top = by - h;
  shape(ctx, spline([[cx - w * .16, top], [cx + w * .16, top], [cx + w * .18, top + h * .25], [cx + w / 2, top + h * .4], [cx + w / 2, by], [cx - w / 2, by], [cx - w / 2, top + h * .4], [cx - w * .18, top + h * .25]], true, 4), { fill: col, line: 4, seed, grain: .2, alpha: .95 });
  shape(ctx, rrect(cx - w * .2, top - 26, w * .4, 30, 6), { fill: cap, line: 3.5, seed: seed + 1, grain: .2 });
  if (label) { shape(ctx, rrect(cx - w * .4, top + h * .55, w * .8, h * .25, 6), { fill: PAL.white, line: 3, seed: seed + 2, grain: .1 }); const f = fit(ctx, label, '{px}px Slab', 24, w * .7, 1, 12); text(ctx, f.lines[0], cx, top + h * .675 + f.px * .35, { font: f.font, fill: PAL.ink, align: 'center' }); }
}
function egg(ctx, cx, by, s = 1, seed = 110) { shape(ctx, spline([[cx, by - 92 * s], [cx + 34 * s, by - 60 * s], [cx + 38 * s, by - 24 * s], [cx, by], [cx - 38 * s, by - 24 * s], [cx - 34 * s, by - 60 * s]], true, 6), { fill: '#FBF1DE', line: 4, seed, grain: .2 }); }
function butter(ctx, cx, by, w = 130, seed = 120) {
  shape(ctx, [[cx - w / 2, by - 60], [cx + w / 2 - 20, by - 60], [cx + w / 2, by - 44], [cx + w / 2, by], [cx - w / 2, by]], { fill: '#F6DC7E', line: 4, seed, grain: .3, shade: [{ pts: rect(cx + w / 2 - 22, by - 64, 40, 70), color: '#D8B54E', alpha: .8 }] });
  shape(ctx, rect(cx - w / 2 - 6, by - 34, w * .55, 34), { fill: PAL.white, line: 3, seed: seed + 1, grain: .1 });
}
function shaker(ctx, cx, by, seed = 130) { shape(ctx, rrect(cx - 26, by - 90, 52, 90, 12), { fill: PAL.white, line: 4, seed, grain: .15 }); shape(ctx, rrect(cx - 28, by - 108, 56, 22, 8), { fill: PAL.chrome, line: 3.5, seed: seed + 1, grain: .1 }); for (let i = -1; i <= 1; i++) shape(ctx, ellipse(cx + i * 12, by - 97, 3, 3, 8), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); text(ctx, 'S', cx, by - 34, { font: '34px Slab', fill: PAL.ink, align: 'center' }); }
function packet(ctx, cx, cy, w = 110, h = 80, rot = 0, seed = 140) {
  const P = xform([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], cx, cy, rot);
  shape(ctx, P, { fill: PAL.coral, line: 4, seed, grain: .3 });
  text(ctx, 'YEAST', cx, cy + 8, { font: '24px Slab', fill: PAL.white, align: 'center', rot });
}
function sugarBowl(ctx, cx, by, s = 1, fill = PAL.blue, heap = PAL.white, seed = 150) {
  bowl(ctx, cx, by, 150 * s, 70 * s, fill, (c, rimY) => shape(c, spline([[cx - 60 * s, rimY + 8], [cx, rimY - 34 * s], [cx + 60 * s, rimY + 8]], true, 6), { fill: heap, line: 3.5, seed: seed + 3, grain: .3 }), seed);
}
function whisk(ctx, x, y, a, s = 1, seed = 160) { // handle end at (x, y), pointing along angle a
  const c = Math.cos(a), si = Math.sin(a);
  ink(ctx, [[x, y], [x + c * 120 * s, y + si * 120 * s]], 18 * s, { seed, taper: false, color: PAL.ink });
  ink(ctx, [[x + 3, y + 3], [x + c * 118 * s + 3, y + si * 118 * s + 3]], 11 * s, { seed: seed + 1, taper: false, color: PAL.coral });
  for (let i = -2; i <= 2; i++) { const L = 160 * s, w = i * 14 * s; const pts = spline([[x + c * 120 * s, y + si * 120 * s], [x + c * (120 * s + L * .6) - si * w * 1.4, y + si * (120 * s + L * .6) + c * w * 1.4], [x + c * (120 * s + L), y + si * (120 * s + L)]], false, 6); ink(ctx, pts, 3.5, { seed: seed + 3 + i, taper: false, color: PAL.chromeD }); }
}
function spoon(ctx, x, y, a, s = 1, seed = 170) {
  const c = Math.cos(a), si = Math.sin(a);
  ink(ctx, [[x, y], [x + c * 200 * s, y + si * 200 * s]], 14 * s, { seed, taper: false, color: PAL.kraftD });
  shape(ctx, ellipse(x + c * 240 * s, y + si * 240 * s, 48 * s, 30 * s, 24, 0, TAU, a), { fill: PAL.kraftD, line: 4, seed: seed + 1, grain: .3 });
}
// donut, side view (a soft pillow with a glaze cap). golden 0..1 browns it; glaze 0..1 coats the top.
function donutSide(ctx, cx, cy, rx, golden = 0, glaze = 0, seed = 200, puff = 1) {
  const ry = rx * .42 * puff;
  const col = mix(DOUGH, GOLD, golden), dk = mix(DOUGHD, GOLDD, golden);
  const body = spline([[cx - rx, cy], [cx - rx * .92, cy - ry * .8], [cx - rx * .4, cy - ry], [cx + rx * .4, cy - ry], [cx + rx * .92, cy - ry * .8], [cx + rx, cy], [cx + rx * .9, cy + ry * .75], [cx + rx * .4, cy + ry], [cx - rx * .4, cy + ry], [cx - rx * .9, cy + ry * .75]], true, 6);
  shape(ctx, body, { fill: col, line: 4.2, seed, grain: .45, shade: [{ pts: rect(cx - rx * 1.2, cy + ry * .2, rx * 2.4, ry * 1.2), color: dk, alpha: .5 }] });
  if (golden > .5) ink(ctx, spline([[cx - rx * .96, cy + ry * .05], [cx, cy + ry * .2], [cx + rx * .96, cy + ry * .05]], false, 6), 6, { seed: seed + 3, color: mix(DOUGH, PAL.white, .4), taper: true, alpha: .9 });
  if (glaze > 0) {
    const g = spline([[cx - rx * .98, cy - ry * .1], [cx - rx * .9, cy - ry * .82], [cx - rx * .4, cy - ry * 1.02], [cx + rx * .4, cy - ry * 1.02], [cx + rx * .9, cy - ry * .82], [cx + rx * .98, cy - ry * .1],
      [cx + rx * .7, cy + ry * .05], [cx + rx * .55, cy + ry * .3 * glaze], [cx + rx * .4, cy], [cx + rx * .05, cy - ry * .05], [cx - rx * .2, cy + ry * .35 * glaze], [cx - rx * .35, cy], [cx - rx * .7, cy + ry * .1]], true, 5);
    ctx.save(); ctx.globalAlpha *= clamp(glaze * 1.5); shape(ctx, g, { fill: GLAZE, line: 3.2, seed: seed + 5, grain: .1, breaks: .3 }); ctx.restore();
    if (glaze > .7) sparkle(ctx, cx - rx * .35, cy - ry * .65, 14, { fill: PAL.white, rot: .3 });
  }
}
// donut, top view. hole colour = what's under it.
function donutTop(ctx, cx, cy, r, under, golden = .8, glaze = 1, seed = 300, hole = true) {
  const col = mix(DOUGH, GOLD, golden);
  shape(ctx, blobPts(cx, cy, r, r, seed, .03), { fill: col, line: 4.2, seed, grain: .45, shade: [{ pts: ellipse(cx + r * .2, cy + r * .2, r, r, 30), color: mix(DOUGHD, GOLDD, golden), alpha: .35 }] });
  if (glaze > 0) {
    const P = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, rr = r * (.82 + (hash(seed, i) - .5) * .14); P.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    ctx.save(); ctx.globalAlpha *= glaze; shape(ctx, spline(P, true, 5), { fill: GLAZE, line: 3, seed: seed + 1, grain: .1, breaks: .3 }); ctx.restore();
    sparkle(ctx, cx - r * .45, cy - r * .45, r * .18, { fill: PAL.white, rot: hash(seed) });
  }
  if (hole) shape(ctx, ellipse(cx, cy, r * .3, r * .3, 24), { fill: under, line: 3.5, seed: seed + 2, grain: .2, off: [0, 0] });
}
function clockIcon(ctx, cx, cy, r, frac, seed = 400) {
  shape(ctx, ellipse(cx, cy, r, r, 40), { fill: PAL.white, line: 4.5, seed, grain: .1 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ink(ctx, [[cx + Math.cos(a) * r * .78, cy + Math.sin(a) * r * .78], [cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9]], 3, { seed: seed + i, taper: false }); }
  const a = -Math.PI / 2 + frac * TAU, b = -Math.PI / 2 + frac * TAU / 12;
  ink(ctx, [[cx, cy], [cx + Math.cos(a) * r * .72, cy + Math.sin(a) * r * .72]], 5, { seed: seed + 20, taper: false, color: PAL.coralD });
  ink(ctx, [[cx, cy], [cx + Math.cos(b) * r * .48, cy + Math.sin(b) * r * .48]], 7, { seed: seed + 21, taper: false });
}
function rack(ctx, x0, x1, y, seed = 450) {
  ink(ctx, [[x0, y], [x1, y]], 6, { seed, taper: false, color: PAL.chromeD });
  for (let x = x0 + 30; x < x1; x += 46) ink(ctx, [[x, y - 3], [x, y + 3]], 4, { seed: seed + x, taper: false, color: PAL.chromeD });
  ink(ctx, [[x0 + 20, y], [x0 + 10, y + 34]], 5, { seed: seed + 1, color: PAL.chromeD }); ink(ctx, [[x1 - 20, y], [x1 - 10, y + 34]], 5, { seed: seed + 2, color: PAL.chromeD });
}
function towel(ctx, cx, top, w, h, seed = 470) {
  const P = spline([[cx - w / 2, top + h], [cx - w * .45, top + 20], [cx, top], [cx + w * .45, top + 20], [cx + w / 2, top + h], [cx + w * .2, top + h * .9], [cx - w * .2, top + h * .95]], true, 6);
  shape(ctx, P, { fill: PAL.white, line: 4.2, seed, grain: .2 });
  ctx.save(); const off = [6, 4]; ctx.beginPath(); move(P, ...off).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip();
  for (let i = -6; i < 6; i++) { ctx.fillStyle = 'rgba(228,97,63,.55)'; ctx.fillRect(cx + i * w / 9, top - 10, w / 30, h + 20); ctx.fillRect(cx - w, top + 20 + (i + 6) * h / 7, w * 2, h / 28); }
  ctx.restore();
}
const X_ = (ctx, x, y, r, col = PAL.coralD) => { ink(ctx, [[x - r, y - r], [x + r, y + r]], 12, { seed: 1, color: col, taper: false }); ink(ctx, [[x + r, y - r], [x - r, y + r]], 12, { seed: 2, color: col, taper: false }); };
const V_ = (ctx, x, y, r, col = PAL.tealD, u = 1) => ink(ctx, [[x - r, y], [x - r * .3, y + r * .7], [x + r, y - r * .8]], 12, { seed: 3, color: col, taper: false, upto: u });

// ───────── scenes ─────────
// each returns { focus: [x, y] } — the subject the next medallion lands on
const SCENES = {
  hook(ctx, t, s0) {
    room(ctx, 'hook', 820);
    const tt = at('hook', 'title');
    rays(ctx, 960, 560, 30, 1400, PAL.white, { alpha: .25, rot: t * .03 });
    // a plate and a stack of glazed donuts, side view
    shape(ctx, ellipse(960, 830, 330, 40, 48), { fill: PAL.white, line: 4.5, seed: 10, grain: .15 });
    const n = 5;
    for (let i = 0; i < n; i++) {
      const k = pop(t, s0 + .3 + i * .22, .3); if (k <= 0) continue;
      const y = 780 - i * 92 - (1 - k) * 60;
      ctx.save(); ctx.translate(960, y); ctx.scale(k, k); ctx.translate(-960, -y);
      donutSide(ctx, 960 + (i % 2 ? 14 : -10), y, 210 - i * 4, .85, 1, 210 + i); ctx.restore();
    }
    // the bite in the top donut
    const tb = wt('hook', null, 'bite');
    if (t > tb) { const k = pop(t, tb, .2); const y = 780 - 4 * 92, x = 960 - 10 + 160; for (let j = 0; j < 3; j++) shape(ctx, ellipse(x + 40 - j * 2, y - 56 + j * 38, 44 * k, 30 * k, 20), { fill: '#8ACFC6', line: 0, off: [0, 0], grain: 0 });
      ink(ctx, spline([[x, y - 92], [x - 30, y - 60], [x - 24, y - 20], [x - 34, y + 20], [x - 4, y + 56]], false, 6), 4, { seed: 19, upto: k }); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * .4; sparkle(ctx, 960 + Math.cos(a) * 420, 440 + Math.sin(a) * 260, 22 + 8 * Math.sin(t * 3 + i), { fill: PAL.white, rot: t + i }); }
    // title card
    const k = pop(t, tt - .3, .4);
    if (k > 0) {
      ctx.save(); ctx.translate(960, 150); ctx.scale(k, k);
      text(ctx, 'Homemade', 0, -10, { font: '700 74px Oleo', fill: PAL.coral, plate: PAL.white, off: [4, 4], align: 'center' });
      text(ctx, 'GLAZED DONUTS', 0, 92, { font: '104px Slab', fill: PAL.ink, plate: PAL.white, off: [6, 6], align: 'center' });
      ctx.restore();
    }
    return { focus: [960, 500] };
  },

  ingr(ctx, t, s0) {
    const tg = at('ingr', 'glaze') - .3, second = t >= tg;
    if (!second) {
      room(ctx, 'ingr', 860);
      stepHeader(ctx, t, s0, 'The dough', 'INGREDIENTS');
      // shelf for the back row
      shape(ctx, rrect(120, 520, 1680, 26, 10), { fill: PAL.kraftD, line: 4, seed: 11, grain: .4 });
      const items = [
        ['milk', 260, 520, c => jug(c, 260, 520, .9, .5), '¾ cup warm milk'],
        ['yeast', 560, 520, c => packet(c, 560, 480, 120, 86, -.08), '1 packet yeast'],
        ['sugar', 860, 520, c => sugarBowl(c, 860, 520, 1), '¼ cup sugar'],
        ['sugar', 1160, 520, c => { egg(c, 1130, 520); egg(c, 1200, 520, .95, 111); }, '2 eggs'],
        ['sugar', 1480, 520, c => butter(c, 1480, 520), '6 tbsp butter'],
        ['flour', 360, 860, c => bottle(c, 360, 860, 80, 150, '#8B5A33', 'VANILLA', 101, PAL.ink), '1 tsp vanilla'],
        ['flour', 700, 860, c => shaker(c, 700, 860), '½ tsp salt'],
        ['flour', 1100, 860, c => bag(c, 1100, 860, 230, 270, PAL.white, 'FLOUR', 91), '3 cups flour'],
      ];
      const keyT = { milk: at('ingr', 'milk') + .2, yeast: at('ingr', 'yeast') + .2, sugar: at('ingr', 'sugar'), flour: at('ingr', 'flour') };
      const sub = { sugar: [wt('ingr', 'sugar', 'sugar'), wt('ingr', 'sugar', 'eggs'), wt('ingr', 'sugar', 'butter')], flour: [wt('ingr', 'flour', 'vanilla'), wt('ingr', 'flour', 'salt'), wt('ingr', 'flour', 'flour')] };
      const cnt = { sugar: 0, flour: 0 };
      for (const [k, x, by, draw, lab] of items) {
        const t0 = sub[k] ? sub[k][cnt[k]++] - .1 : keyT[k];
        const p = pop(t, t0, .3); if (p <= 0) continue;
        ctx.save(); ctx.translate(x, by); ctx.scale(p * 1.35, p * 1.35); ctx.translate(-x, -by); draw(ctx); ctx.restore();
        text(ctx, lab, x, by + 52, { font: '600 32px Jost', fill: PAL.ink, align: 'center', alpha: clamp((p - .5) * 2) });
      }
      return { focus: [960, 520] };
    }
    room(ctx, 'ingr', 860);
    stepHeader(ctx, t, tg, 'The glaze & frying', 'INGREDIENTS');
    const g = [[360, c => bag(c, 360, 860, 230, 270, '#F0B4A8', 'POWDERED SUGAR', 92), '2 cups powdered sugar', at('ingr', 'glaze') + .3],
      [680, c => jug(c, 680, 860, .7, .4), '¼ cup milk', wt('ingr', 'glaze', 'milk')],
      [930, c => bottle(c, 930, 860, 80, 150, '#8B5A33', 'VANILLA', 102, PAL.ink), '1 tsp vanilla', wt('ingr', 'glaze', 'vanilla')],
      [1300, c => bottle(c, 1300, 860, 150, 330, OIL, 'OIL', 103), 'neutral oil', at('ingr', 'oil') + .2],
      [1600, c => thermo(c, 1600, 600, 120, 1.1, 230, 81), 'thermometer', wt('ingr', 'oil', 'thermometer')]];
    for (const [x, draw, lab, t0] of g) { const p = pop(t, t0, .3); if (p <= 0) continue; ctx.save(); ctx.translate(x, 860); ctx.scale(p * 1.25, p * 1.25); ctx.translate(-x, -860); draw(ctx); ctx.restore(); text(ctx, lab, x, 912, { font: '600 32px Jost', fill: PAL.ink, align: 'center', alpha: clamp((p - .5) * 2) }); }
    return { focus: [1300, 640] };
  },

  s1(ctx, t, s0) {
    room(ctx, 's1'); stepHeader(ctx, t, s0, STEPS.s1, 1);
    const tT = at('s1', 'temp'), tW = at('s1', 'warn'), tF = at('s1', 'foam');
    const cx = 820;
    // milk warms: steam lines after temp
    jug(ctx, cx, TY + 20, 1.3, .55);
    const deg = lerp(60, 110, ss(seg(t, tT, tT + 2.2)));
    thermo(ctx, cx + 30, TY - 330, deg, 1.1, 200);
    if (t > tT + .6) for (let i = 0; i < 3; i++) { const ph = (t * .7 + i / 3) % 1; ink(ctx, spline([[cx - 60 + i * 50, TY - 270 - ph * 120], [cx - 40 + i * 50, TY - 300 - ph * 120], [cx - 60 + i * 50, TY - 330 - ph * 120]], false, 6), 5, { seed: 600 + i, color: PAL.white, alpha: 1 - ph }); }
    callout(ctx, t, tT + .4, 1480, 380, 180, c => { thermo(c, 0, 150, deg, .9, 30, 85); bigNum(c, `${Math.round(deg)}°F`, '43 °C · WARM BATH', -70); }, PAL.white, [cx + 30, TY - 400]);
    // warning tags
    tag(ctx, t, tW + .1, 'Too hot: yeast dies', 1260, 640, { star: PAL.coralD, px: 32 });
    tag(ctx, t, wt('s1', 'warn', 'cold') - .1, 'Too cold: yeast sleeps', 1260, 720, { star: PAL.blueD, px: 32 });
    // yeast poured, stir, foam
    if (t > tF - .2) {
      const pour = seg(t, tF, tF + 1.4), lift = ss(seg(t, tF - .2, tF + .3)) * (1 - ss(seg(t, tF + 1.6, tF + 2.1)));
      const px = cx - 20, py = TY - 380 + (1 - lift) * -400;
      if (lift > 0) { packet(ctx, px, py, 120, 86, -1.0 * lift, 141); arm(ctx, [px + 90, py - 10], -2.6, 'grip', 1, 2.4, [px + 600, -60]); }
      if (pour > 0 && pour < 1) for (let i = 0; i < 14; i++) { const ph = (i / 14 + t * 2) % 1; shape(ctx, ellipse(px - 30 + Math.sin(i * 7) * 14, py + 40 + ph * 260, 4, 4, 6), { fill: PAL.kraftD, line: 0, off: [0, 0], grain: 0 }); }
      const foam = ss(seg(t, wt('s1', 'foam', 'wait'), endOf('s1', 'foam') + 1.5));
      for (let i = 0; i < 9; i++) { const fx = cx - 85 + i * 21, fr = (10 + hash(i) * 12) * foam; if (fr > 1) shape(ctx, ellipse(fx, TY + 20 - 1.3 * 190 * .55 - fr * .4, fr, fr * .8, 12), { fill: '#FFF6DE', line: 2.5, seed: 620 + i, grain: .1 }); }
      if (foam > 0) { ctx.save(); clockIcon(ctx, 560, 420, 70 * pop(t, wt('s1', 'foam', 'wait'), .3), foam * 2, 401); ctx.restore(); tag(ctx, t, wt('s1', 'foam', 'wait') + .2, '5–10 min, until foamy', 380, 520, { px: 30 }); }
    }
    return { focus: [cx, TY - 120] };
  },

  s2(ctx, t, s0) {
    room(ctx, 's2'); stepHeader(ctx, t, s0, STEPS.s2, 2);
    const cx = 900, by = TY + 40, tw = at('s2', 'wet'), tf = at('s2', 'flour'), tb = at('s2', 'ball');
    const drops = [wt('s2', 'wet', 'sugar'), wt('s2', 'wet', 'eggs'), wt('s2', 'wet', 'butter'), wt('s2', 'wet', 'vanilla')];
    const fill = clamp(drops.filter(d => t > d + .4).length / 4 * .35 + seg(t, tf, tf + 3) * .45);
    const ballK = ss(seg(t, tb, tb + 1.2));
    bowl(ctx, cx, by, 520, 250, PAL.white, (c, rimY) => {
      const top = rimY + 60 - fill * 110;
      if (fill > .02 && ballK < 1) shape(c, spline([[cx - 240, top + 30], [cx - 120, top - 6], [cx, top + 8], [cx + 120, top - 8], [cx + 240, top + 30], [cx + 240, rimY + 260], [cx - 240, rimY + 260]], true, 6), { fill: mix('#F6E3B0', DOUGH, seg(t, tf, tf + 3)), line: 3.5, seed: 640, grain: .4, alpha: 1 - ballK });
      if (ballK > 0) { c.save(); c.globalAlpha *= ballK; dough(c, cx, rimY + 120, 200, 120, 5, .1); c.restore(); }
    }, 41);
    // things dropping in
    const items = [c => sugarBowl(c, 0, 0, .7), c => egg(c, 0, 0, 1, 112), c => butter(c, 0, 0, 110, 121), c => bottle(c, 0, 0, 60, 110, '#8B5A33', '', 104, PAL.ink)];
    drops.forEach((d, i) => { const u = seg(t, d - .35, d + .35); if (u <= 0 || u >= 1) return; const x = cx - 150 + i * 100, y = lerp(TY - 620, TY - 240, u * u); ctx.save(); ctx.translate(x, y); if (i === 0) ctx.rotate(-1.2 * u); items[i](ctx); ctx.restore(); });
    // flour scoops
    for (let k = 0; k < 3; k++) { const d = tf + .2 + k * 1.0, u = seg(t, d, d + .8); if (u <= 0 || u >= 1) continue;
      const x = cx + 60, y = TY - 520; ctx.save(); ctx.translate(x, y); ctx.rotate(-.6 - u * .9); shape(ctx, rrect(-60, -40, 120, 70, 14), { fill: PAL.chrome, line: 4, seed: 650, grain: .1 }); ctx.restore();
      for (let i = 0; i < 18; i++) { const ph = (i / 18 + t * 2.5) % 1; shape(ctx, ellipse(x - 50 + Math.sin(i * 3.1) * 20, y + 30 + ph * 220, 6, 6, 6), { fill: PAL.white, line: 0, off: [0, 0], grain: 0 }); } }
    // stirring hand with a spoon
    const stir = t > drops[1] && t < tb + 1.5;
    if (stir) { const a = (t - drops[1]) * 5.5, hx = cx + Math.cos(a) * 90, hy = TY - 330 + Math.sin(a) * 24; spoon(ctx, hx, hy, 1.35, 1.1, 171); arm(ctx, [hx + 6, hy - 14], 1.3, 'grip', 1, 2.4, [hx + 380, -60]); }
    callout(ctx, t, tf + .4, 1500, 400, 170, c => { bag(c, 0, 130, 170, 190, PAL.white, 'FLOUR', 93); text(c, 'a little at a time', 0, -88, { font: '600 28px Jost', fill: PAL.ink, align: 'center' }); }, '#FBE6DE');
    if (ballK > 0) { arrow(ctx, [cx - 330, TY - 330], [cx - 200, TY - 250], { u: ss(seg(t, tb + 1, tb + 1.6)), bend: -.3, fill: PAL.coral }); arrow(ctx, [cx + 330, TY - 330], [cx + 200, TY - 250], { u: ss(seg(t, tb + 1.1, tb + 1.7)), bend: .3, fill: PAL.coral }); }
    tag(ctx, t, wt('s2', 'ball', 'soft') - .1, 'Soft and a little sticky', 1260, 640, { px: 32 });
    return { focus: [cx, TY - 160] };
  },

  s3(ctx, t, s0) {
    room(ctx, 's3'); stepHeader(ctx, t, s0, STEPS.s3, 3);
    const cx = 900, by = TY + 90, tk = at('s3', 'knead'), ts = at('s3', 'smooth'), tp = at('s3', 'poke');
    shape(ctx, rrect(cx - 470, by - 26, 940, 46, 12), { fill: PAL.kraft, line: 4.5, seed: 660, grain: .5 });
    for (let i = 0; i < 26; i++) shape(ctx, ellipse(cx - 400 + hash(i, 1) * 800, by - 30 - hash(i, 2) * 6, 5, 2.5, 6), { fill: PAL.white, line: 0, off: [0, 0], grain: 0, alpha: .8 });
    // knead cycle (1.6 s): push (stretch), fold back, quarter turn
    const kneading = t > tk && t < tp - .3;
    const ph = kneading ? ((twos(t) - tk) % 1.6) / 1.6 : 0;
    const push = kneading ? (ph < .45 ? ss(ph / .45) : ph < .7 ? 1 - ss((ph - .45) / .25) : 0) : 0;
    const smooth = ss(seg(t, ts, ts + 2));
    const rx = 180 + push * 90, ry = 100 - push * 26;
    const pk = t > tp ? seg(t, tp + .6, tp + .9) * (1 - seg(t, tp + 1.3, tp + 3.2)) : 0;
    dough(ctx, cx + push * 50, by - 26, rx, ry, 7, lerp(.12, .02, smooth));
    if (smooth > .3) sparkle(ctx, cx - 60, by - 26 - ry * 1.7, 22 * smooth, { fill: PAL.white, rot: t });
    if (pk > 0) shape(ctx, ellipse(cx + 20, by - 26 - ry * 1.88, 26 * pk, 9 * pk, 18), { fill: DOUGHD, line: 3, seed: 670, grain: .3 });
    if (kneading) {
      const fold = ph > .45 && ph < .7;
      arm(ctx, [cx - 60 + push * 160, by - 26 - ry * 1.6], .35, fold ? 'grip' : 'flat', 1, 2.6, [cx - 650, by - 500]);
      arm(ctx, [cx + 260 + push * 40, by - 26 - ry * 1.2], 2.9, 'open', -1, 2.6, [cx + 800, by - 520]);
      if (ph > .7) { const u = (ph - .7) / .3; arrow(ctx, [cx + 230, by - 260], [cx + 120, by - 300], { u: ss(u), bend: .6, fill: PAL.mustard, w: 6, head: 28 }); }
    }
    if (t > tp) { const d = seg(t, tp, tp + .6); arm(ctx, [cx + 20 - 44, by - 26 - ry * 1.9 - 120 * (1 - d) - 40 + pk * 20], 1.4, 'point', 1, 2.6, [cx + 180, -40]); }
    tag(ctx, t, ts + .3, '5–8 minutes: smooth & springy', 1180, 300, { px: 32 });
    callout(ctx, t, tp + 1.2, 1500, 560, 150, c => { bigNum(c, 'Bounces', 'back slowly = ready', -10); }, '#EEF0D6');
    return { focus: [cx, by - 140] };
  },

  s4(ctx, t, s0) {
    room(ctx, 's4'); stepHeader(ctx, t, s0, STEPS.s4, 4);
    const cx = 880, by = TY + 50, tc = at('s4', 'cover'), td = at('s4', 'double');
    const grow = ss(seg(t, td, td + 3.4));
    bowl(ctx, cx, by, 480, 230, PAL.blue, (c, rimY) => dough(c, cx, rimY + 120, 150 + grow * 70, 70 + grow * 90, 9, .04), 42);
    const cov = ss(seg(t, tc + .4, tc + 1.4)), rim = by - 230;
    if (cov > 0) { ctx.save(); ctx.translate((1 - cov) * 900, -grow * 70); towel(ctx, cx, rim - 70, 560, 120); ctx.restore(); }
    const cp = pop(t, td, .3);
    if (cp > 0) { clockIcon(ctx, 1450, 360, 110 * cp, seg(t, td, td + 3.4) * 1.5, 402); tag(ctx, t, td + .5, '1 – 1½ hours, somewhere warm', 1220, 520, { px: 30 }); }
    if (grow > .9) { const k = pop(t, td + 3.2, .3); ctx.save(); ctx.translate(cx + 330, rim - 210); ctx.scale(k, k); star(ctx, 0, 0, 90, { n: 14, inner: .7, fill: PAL.mustard, line: 4, seed: 690 }); text(ctx, '×2', 0, 22, { font: '62px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
    return { focus: [cx, by - 260] };
  },

  s5(ctx, t, s0) {
    const tr = at('s5', 'roll'), tc = at('s5', 'cut'), th = at('s5', 'holes');
    if (t < tc - .25) { // side view: punch, roll
      room(ctx, 's5'); stepHeader(ctx, t, s0, STEPS.s5, 5);
      const cx = 900, by = TY + 90;
      shape(ctx, rrect(cx - 520, by - 26, 1040, 46, 12), { fill: PAL.kraft, line: 4.5, seed: 661, grain: .5 });
      const punch = t > tr - .2 && t < tr + .9, pu = punch ? Math.sin(seg(t, tr - .2, tr + .4) * Math.PI) : 0;
      const roll = ss(seg(t, wt('s5', 'roll', 'roll'), endOf('s5', 'roll') + 1.6));
      const w = lerp(200, 430, roll), h = lerp(110, 34, roll) - pu * 30;
      shape(ctx, spline([[cx - w, by - 26], [cx - w * .9, by - 26 - h * .9], [cx - w * .5, by - 26 - h], [cx + w * .5, by - 26 - h], [cx + w * .9, by - 26 - h * .9], [cx + w, by - 26]], true, 6), { fill: DOUGH, line: 4.2, seed: 680, grain: .45, shade: [{ pts: rect(cx - w, by - 26 - h * .4, w * 2, h), color: DOUGHD, alpha: .4 }] });
      if (punch) arm(ctx, [cx - 40, by - 26 - h - 70 + (1 - pu) * -120], 1.57, 'grip', 1, 2.8, [cx - 40, -40]);
      if (roll > 0 && roll < 1.02 && t > wt('s5', 'roll', 'roll') - .2) {
        const px = cx + Math.sin((t - tr) * 3.2) * w * .55, py = by - 26 - h - 46;
        shape(ctx, rrect(px - 230, py - 40, 460, 80, 40), { fill: PAL.kraftL, line: 4.5, seed: 690, grain: .4, shade: [{ pts: rect(px - 240, py + 6, 480, 50), color: PAL.kraft, alpha: .6 }] });
        ink(ctx, [[px - 330, py], [px - 236, py]], 26, { seed: 691, taper: false, color: PAL.kraftD }); ink(ctx, [[px + 236, py], [px + 330, py]], 26, { seed: 692, taper: false, color: PAL.kraftD });
        arm(ctx, [px - 300, py - 10], 1.3, 'flat', 1, 2.3, [px - 520, -40]); arm(ctx, [px + 300, py - 10], 1.84, 'flat', -1, 2.3, [px + 520, -40]);
      }
      callout(ctx, t, endOf('s5', 'roll') - 1.2, 1530, 420, 160, c => {
        shape(c, rrect(-110, 50, 220, 30, 6), { fill: DOUGH, line: 3.5, seed: 693, grain: .3 });
        ink(c, [[124, 50], [124, 80]], 4, { seed: 694 }); ink(c, [[112, 50], [136, 50]], 4, { seed: 695 }); ink(c, [[112, 80], [136, 80]], 4, { seed: 696 });
        bigNum(c, '½ inch', '1.3 cm THICK', -60); }, '#FBEFC9', [cx + 300, by - 50]);
      return { focus: [cx, by - 60] };
    }
    // top view: the cutter stamps circles, then holes
    room(ctx, 's5', 2000); stepHeader(ctx, t, s0, STEPS.s5, 5);
    const sheet = spline([[420, 300], [1500, 280], [1560, 620], [1480, 960], [440, 980], [380, 640]], true, 6);
    shape(ctx, sheet, { fill: DOUGH, line: 4.5, seed: 697, grain: .45 });
    const pos = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) pos.push([560 + i * 260 + (j ? 120 : 0), 470 + j * 300]);
    const t0 = tc - .1, dt = .38;
    pos.forEach(([x, y], i) => {
      const d = t0 + i * dt;
      if (t > d + .15) { ink(ctx, ellipse(x, y, 110, 110, 48), 4.5, { closed: true, seed: 700 + i, breaks: .1 });
        if (t > wt('s5', 'cut', 'hole') + i * .12) { const hk = th <= t ? pop(t, th + i * .1, .3) : 0;
          shape(ctx, ellipse(x, y, 36, 36, 24), { fill: mix(DOUGH, DOUGHD, .3), line: 3.5, seed: 710 + i, grain: .3 });
          if (hk > 0) { ctx.save(); ctx.translate(x, y - hk * 30); shape(ctx, ellipse(0, 0, 38 * hk, 38 * hk, 24), { fill: GOLD, line: 4, seed: 720 + i, grain: .4 }); ctx.restore(); } } }
    });
    const ci = clamp(Math.floor((t - t0) / dt), 0, pos.length - 1), cu = ((t - t0) / dt) % 1, [cxp, cyp] = pos[ci];
    if (t < t0 + pos.length * dt + .4) { const lift = t < t0 ? 1 : Math.abs(Math.cos(cu * Math.PI)); ctx.save(); ctx.translate(cxp, cyp - lift * 50); ink(ctx, ellipse(0, 0, 112, 112, 48), 16, { closed: true, color: PAL.chromeD, seed: 730 }); ctx.restore(); arm(ctx, [cxp + 70, cyp - 140 - lift * 50], 2.2, 'grip', 1, 2.4, [cxp + 600, cyp - 900]); }
    tag(ctx, t, tc + .3, '3-inch circles, 1-inch holes', 1180, 110, { px: 30 });
    tag(ctx, t, th + .4, 'Donut holes!', 1380, 870, { px: 34, star: PAL.mustard });
    return { focus: [960, 620] };
  },

  s6(ctx, t, s0) {
    room(ctx, 's6', 2000); stepHeader(ctx, t, s0, STEPS.s6, 6);
    const tt = at('s6', 'tray'), tp = at('s6', 'puffy');
    shape(ctx, rrect(300, 250, 1320, 760, 26), { fill: PAL.chrome, line: 5, seed: 740, grain: .2 });
    shape(ctx, rrect(330, 280, 1260, 700, 10), { fill: '#FBF6EA', line: 3, seed: 741, grain: .3 });
    const puff = ss(seg(t, tt + 1.4, tp + 1.2));
    const pos = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) pos.push([450 + i * 300, 460 + j * 320]);
    pos.forEach(([x, y], i) => { const p = pop(t, s0 + .6 + i * .12, .3); if (p <= 0) return; donutTop(ctx, x, y, 104 * p * (1 + puff * .16), '#FBF6EA', puff * .15, 0, 760 + i); });
    for (let i = 0; i < 6; i++) { const p = pop(t, s0 + 1.6 + i * .08, .3); if (p > 0) shape(ctx, ellipse(1520, 370 + i * 105, 30 * p * (1 + puff * .16), 30 * p * (1 + puff * .16), 20), { fill: mix(DOUGH, '#F6E6C4', puff * .5), line: 3.5, seed: 780 + i, grain: .4 }); }
    const ck = pop(t, wt('s6', 'tray', 'wait'), .3);
    if (ck > 0) { clockIcon(ctx, 1700, 200, 90 * ck, seg(t, wt('s6', 'tray', 'wait'), tp + 1) * .75, 403); tag(ctx, t, wt('s6', 'tray', 'wait') + .3, '30–45 minutes', 1420, 300, { px: 30 }); }
    if (puff > .6) for (let i = 0; i < 5; i++) sparkle(ctx, pos[i][0] + 70, pos[i][1] - 80, 20 * puff, { fill: PAL.white, rot: t * 2 + i });
    tag(ctx, t, tp + .2, 'Puffy & light = ready', 760, 1000 - 100, { px: 32, align: 'left' });
    return { focus: [960, 620] };
  },

  s7(ctx, t, s0) {
    const tsf = at('s7', 'safety');
    if (t >= tsf - .3) return safety(ctx, t, tsf - .3);
    room(ctx, 's7'); stepHeader(ctx, t, s0, STEPS.s7, 7);
    const th = at('s7', 'heat'), tth = at('s7', 'therm'), tl = at('s7', 'lower'), tf = at('s7', 'flip'), tr = at('s7', 'rack');
    const px = 760, py = TY + 30, pw = 620, ph = 280, oilY = py - ph;
    // burner + flames
    shape(ctx, rrect(px - 360, py - 6, 720, 40, 10), { fill: PAL.ink, line: 0, seed: 800, off: [0, 0], grain: .2 });
    for (let i = 0; i < 9; i++) { const fl = .8 + .3 * Math.sin(twos(t) * 13 + i * 2); shape(ctx, [[px - 260 + i * 65, py - 6], [px - 240 + i * 65, py - 6 - 40 * fl], [px - 220 + i * 65, py - 6]], { fill: i % 2 ? PAL.blue : PAL.blueL, line: 0, off: [0, 0], grain: 0 }); }
    const deg = lerp(80, 350, ss(seg(t, th + .3, th + 3.4)));
    // the open top: an oil surface seen slightly from above
    shape(ctx, ellipse(px, oilY, pw / 2, 46, 60), { fill: OIL, line: 4, seed: 805, grain: .25 });
    const ds = [px - 160, px, px + 160];
    ds.forEach((x, i) => {
      const d = tl + .5 + i * .45; if (t < d) return;
      const y = lerp(oilY - 170, oilY + 2, ss(seg(t, d, d + .4)));
      const flipT = tf + .6 + i * .35, gold = ss(seg(t, d, flipT)) * .8 + ss(seg(t, flipT, flipT + 2)) * .2;
      const out = seg(t, tr + .2 + i * .3, tr + .9 + i * .3); if (out >= 1) return;
      ctx.save(); const fy = t > flipT && t < flipT + .3 ? Math.cos(seg(t, flipT, flipT + .3) * Math.PI) : 1;
      ctx.translate(x, y - out * 300); ctx.scale(1, fy); donutSide(ctx, 0, 0, 70, gold, 0, 820 + i); ctx.restore();
      if (out <= 0) for (let b = 0; b < 4; b++) { const bp = (t * 1.7 + b / 4 + i * .3) % 1; shape(ctx, ellipse(x - 66 + b * 44, oilY + 10 - bp * 30, 6 * (1 - bp), 6 * (1 - bp), 8), { fill: PAL.white, line: 0, off: [0, 0], grain: 0, alpha: 1 - bp }); }
    });
    // pot body (front wall) covers the lower half of the oil ellipse and the donuts
    shape(ctx, [[px + pw / 2, oilY], ...ellipse(px, oilY, pw / 2, 46, 30, 0, Math.PI), [px - pw / 2, oilY], [px - pw / 2 + 20, py - 30], [px - pw / 2 + 60, py - 8], [px + pw / 2 - 60, py - 8], [px + pw / 2 - 20, py - 30]],
      { fill: PAL.teal, line: 5, seed: 801, grain: .35, shade: [{ pts: rect(px + 120, oilY, 300, ph + 60), color: PAL.tealD, alpha: .6 }] });
    ink(ctx, ellipse(px, oilY, pw / 2, 46, 60), 6, { closed: true, seed: 802, breaks: .1 });
    ink(ctx, [[px - pw / 2 - 4, oilY + 60], [px - pw / 2 - 80, oilY + 50]], 22, { seed: 803, taper: false });
    ink(ctx, [[px + pw / 2 + 4, oilY + 60], [px + pw / 2 + 80, oilY + 50]], 22, { seed: 804, taper: false });
    // heat shimmer before frying
    if (t > th && t < tl) for (let i = 0; i < 4; i++) { const ph2 = (t * .8 + i / 4) % 1; ink(ctx, spline([[px - 150 + i * 100, oilY - 30 - ph2 * 120], [px - 130 + i * 100, oilY - 60 - ph2 * 120], [px - 150 + i * 100, oilY - 90 - ph2 * 120]], false, 6), 4, { seed: 810 + i, color: PAL.white, alpha: (1 - ph2) * .8 }); }
    // clip-on thermometer
    thermo(ctx, px + 230, py - ph - 80, deg, 1, 230, 86);
    callout(ctx, t, th + .6, 1520, 380, 190, c => { thermo(c, 0, 150, deg, .9, 30, 87); bigNum(c, `${Math.round(deg)}°F`, '175 °C', -70); }, PAL.white, [px + 230, py - ph - 140]);
    if (t > tth && t < tr) { const k = pop(t, wt('s7', 'therm', 'secret') - .2, .3); if (k > 0) { ctx.save(); ctx.translate(1520, 640); ctx.scale(k, k); star(ctx, 0, 0, 70, { n: 14, inner: .72, fill: PAL.mustard, line: 4, seed: 830 }); text(ctx, 'KEY', 0, 12, { font: '34px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); } }
    // hand with a spider lowers / flips / lifts
    let hand = null;
    if (t > tl && t < tl + 2.2) { const i = clamp(Math.floor((t - tl - .3) / .45), 0, 2), u = ((t - tl - .3) / .45) % 1; hand = [ds[i] + 40, oilY - 220 + Math.sin(u * Math.PI) * 60]; }
    if (t > tf + .3 && t < tf + 1.9) { const i = clamp(Math.floor((t - tf - .5) / .35), 0, 2); hand = [ds[i] + 40, oilY - 150]; }
    if (t > tr && t < tr + 1.6) { const i = clamp(Math.floor((t - tr - .2) / .3), 0, 2), u = seg(t, tr + .2 + i * .3, tr + .9 + i * .3); hand = [ds[i] + 40 + u * 120, oilY - 160 - u * 200]; }
    if (hand) { ink(ctx, [[hand[0] - 40, hand[1] + 120], [hand[0] + 50, hand[1] - 40]], 9, { seed: 840, taper: false, color: PAL.chromeD }); ink(ctx, ellipse(hand[0] - 50, hand[1] + 136, 60, 16, 24), 4, { closed: true, seed: 841, color: PAL.chromeD }); arm(ctx, [hand[0] + 50, hand[1] - 40], -1.0, 'grip', 1, 2.3, [hand[0] + 600, -40]); }
    if (t < tr) tag(ctx, t, wt('s7', 'lower', 'crowd') - .1, "2–3 at a time — don't crowd", 1180, 720, { px: 30 });
    // rack with drained donuts
    if (t > tr) { rack(ctx, 1240, 1760, TY - 60); for (let i = 0; i < 3; i++) { const k = seg(t, tr + .9 + i * .3, tr + 1.1 + i * .3); if (k > 0) donutSide(ctx, 1340 + i * 160, TY - 90, 70, 1, 0, 850 + i); } }
    if (t > tf && t < tr) tag(ctx, t, tf + .2, '~1 minute per side, golden', 1180, 820, { px: 30, star: PAL.mustard });
    if (t >= tr) tag(ctx, t, tr + .2, 'Drain on a wire rack', 1300, 820, { px: 30 });
    return { focus: [px, oilY] };
  },

  s8(ctx, t, s0) {
    room(ctx, 's8'); stepHeader(ctx, t, s0, STEPS.s8, 8);
    const tw = at('s8', 'whisk'), td = at('s8', 'dip'), ts = at('s8', 'set');
    const cx = 640, by = TY + 50;
    bowl(ctx, cx, by, 460, 210, PAL.white, (c, rimY) => shape(c, rect(cx - 230, rimY + 40, 460, 300), { fill: GLAZE, line: 3, seed: 860, grain: .1 }), 43);
    const wh = t > tw - .2 && t < td;
    if (wh) { const a = (t - tw) * 9, hx = cx + Math.cos(a) * 70, hy = by - 450 + Math.sin(a) * 14; whisk(ctx, hx, hy, 1.45, 1.2, 161); arm(ctx, [hx - 6, hy - 10], 1.45, 'grip', 1, 2.3, [hx + 260, -60]); }
    // rack on the right with glazed donuts
    rack(ctx, 1080, 1760, TY - 40);
    const dips = [td + .2, td + 1.4, td + 2.6];
    dips.forEach((d, i) => {
      const done = t > d + 1.1;
      const x = 1200 + i * 210;
      if (!done && t > d) {
        const u = seg(t, d, d + 1.1);
        const dip = Math.sin(clamp(u / .6) * Math.PI);
        const hx = lerp(cx, x, ss(seg(u, .6, 1))), hy = lerp(by - 300, TY - 90, ss(seg(u, .6, 1))) + dip * 70;
        ctx.save(); ctx.translate(hx, hy); if (u > .6 && u < .8) ctx.scale(1, Math.cos(seg(u, .6, .8) * Math.PI)); donutSide(ctx, 0, 0, 82, 1, u > .35 ? 1 : 0, 870 + i); ctx.restore();
        arm(ctx, [hx + 70, hy - 40], -2.4, 'grip', 1, 2.2, [hx + 500, -60]);
        if (u > .35 && u < .7) for (let k = 0; k < 3; k++) { const dp = (t * 2 + k / 3) % 1; shape(ctx, ellipse(hx - 30 + k * 30, hy + 30 + dp * 60, 6, 9, 10), { fill: GLAZE, line: 2, seed: 880 + k, grain: 0 }); }
      } else if (done) donutSide(ctx, x, TY - 70, 82, 1, 1, 870 + i);
    });
    tag(ctx, t, wt('s8', 'dip', 'warm') - .1, 'Dip while still warm', 1120, 260, { px: 32 });
    const k = pop(t, ts, .3);
    if (k > 0) { clockIcon(ctx, 1600, 520, 80 * k, seg(t, ts, ts + 4) * .17, 404); tag(ctx, t, ts + .4, '~10 minutes to set', 1180, 360, { px: 30, star: PAL.mustard }); for (let i = 0; i < 3; i++) sparkle(ctx, 1170 + i * 210, TY - 130, 18 + 6 * Math.sin(t * 4 + i), { fill: PAL.white, rot: t + i }); }
    return { focus: [1400, TY - 120] };
  },

  tips(ctx, t, s0) {
    room(ctx, 'tips', 2000); stepHeader(ctx, t, s0, 'A few quick fixes', 'TROUBLESHOOTING');
    rays(ctx, 1600, 600, 30, 900, PAL.white, { alpha: .4, rot: t * .04 });
    const rows = [['greasy', 'Greasy?', 'The oil was too cool.', 260, PAL.blue], ['raw', 'Dark outside, raw inside?', 'The oil was too hot.', 400, PAL.coral], ['dense', 'Dense and heavy?', 'Give them more time to rise.', 0, PAL.avocado]];
    rows.forEach(([k, q, a, deg, col], i) => {
      const t0 = at('tips', k), p = pop(t, t0 - .1, .35); if (p <= 0) return;
      const y = 340 + i * 220;
      ctx.save(); ctx.translate(200, y); ctx.scale(p, p);
      shape(ctx, ellipse(0, 0, 80, 80, 48), { fill: col, line: 4.5, seed: 900 + i, grain: .3 });
      if (k === 'dense') clockIcon(ctx, 0, 0, 50, t * .2, 405); else thermo(ctx, 0, 30, deg, .8, 30, 88 + i);
      ctx.restore();
      text(ctx, q, 320, y - 6, { font: '54px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 4], alpha: clamp(p) });
      text(ctx, a, 322, y + 50, { font: '500 38px Jost', fill: PAL.inkSoft, alpha: clamp(seg(t, wt('tips', k, k === 'raw' ? 'the' : k === 'greasy' ? 'the' : 'give'), wt('tips', k, k === 'raw' ? 'the' : k === 'greasy' ? 'the' : 'give') + .3)) });
    });
    return { focus: [960, 540] };
  },

  end(ctx, t, s0) {
    room(ctx, 'end', 2000);
    rays(ctx, 1240, 540, 30, 1300, PAL.white, { alpha: .3, rot: t * .05 });
    // top view platter of twelve
    shape(ctx, ellipse(1240, 560, 420, 420, 80), { fill: PAL.white, line: 5, seed: 950, grain: .15 });
    for (let i = 0; i < 12; i++) {
      const ring = i < 8, a = ring ? i / 8 * TAU : (i - 8) / 4 * TAU + .4, r = ring ? 270 : 110;
      const p = pop(t, s0 + .3 + i * .1, .3); if (p <= 0) continue;
      donutTop(ctx, 1240 + Math.cos(a) * r, 560 + Math.sin(a) * r, (ring ? 92 : 78) * p, PAL.white, .85, 1, 960 + i);
    }
    // checklist ticking itself
    const st = Object.values(STEPS);
    st.forEach((s, i) => { const t0 = s0 + .6 + i * .32, p = pop(t, t0, .25); if (p <= 0) return; const y = 180 + i * 84;
      shape(ctx, rrect(110, y - 34, 50, 50, 10), { fill: PAL.paper, line: 3.5, seed: 970 + i, grain: .1 });
      V_(ctx, 137, y - 12, 18, PAL.tealD, seg(t, t0 + .15, t0 + .35));
      text(ctx, `${i + 1}. ${s}`, 186, y + 4, { font: '600 36px Jost', fill: PAL.ink, alpha: clamp(p) }); });
    const tb = at('end', 'bye'), k = pop(t, tb, .4);
    if (k > 0) { ctx.save(); ctx.translate(1240, 560); ctx.scale(k, k); shape(ctx, rrect(-250, -70, 500, 140, 30), { fill: PAL.coral, line: 5, seed: 990, grain: .3 }); text(ctx, 'Enjoy!', 0, 34, { font: '700 96px Oleo', fill: PAL.white, align: 'center', plate: PAL.ink, off: [5, 5] }); ctx.restore(); }
    text(ctx, 'Makes about 12', 135, 900, { font: '700 52px Oleo', fill: PAL.coralD, plate: PAL.white, off: [3, 3], alpha: clamp(seg(t, s0 + 3.4, s0 + 3.8)) });
    return { focus: [1240, 560] };
  },
};
function safety(ctx, t, s0) { // a split card: never leave hot oil · never water, use a lid
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H);
  plane(ctx, rect(0, 0, W / 2, H), '#F0B4A8', { grain: .3 }); plane(ctx, rect(W / 2, 0, W / 2, H), '#8ACFC6', { grain: .3 });
  ink(ctx, [[W / 2, -10], [W / 2, H + 10]], 6, { seed: 1000 });
  stepHeader(ctx, t, s0, 'Safety first', 'HOT OIL');
  const tw = wt('s7', 'safety', 'water'), tl = wt('s7', 'safety', 'lid');
  // left: pot alone + clock, crossed figure walking away
  const pl = pop(t, s0 + .3, .3);
  if (pl > 0) { ctx.save(); ctx.translate(480, 600); ctx.scale(pl, pl);
    shape(ctx, [[-180, -120], [180, -120], [160, 80], [-160, 80]], { fill: PAL.teal, line: 5, seed: 1001, grain: .3 }); shape(ctx, rrect(-196, -134, 392, 24, 10), { fill: PAL.tealL, line: 4, seed: 1002, grain: .2 });
    for (let i = 0; i < 3; i++) ink(ctx, spline([[-80 + i * 80, -160], [-60 + i * 80, -200], [-80 + i * 80, -240]], false, 6), 6, { seed: 1003 + i, color: PAL.coralD });
    ctx.restore(); text(ctx, 'Never leave hot oil alone', 480, 860, { font: '46px Slab', fill: PAL.ink, plate: PAL.white, off: [3, 3], align: 'center', alpha: clamp(pl) }); }
  // right: water glass crossed out → lid with a tick
  const pr = pop(t, tw - .2, .3);
  if (pr > 0) { ctx.save(); ctx.translate(1240, 560); ctx.scale(pr, pr);
    shape(ctx, [[-60, -110], [60, -110], [48, 100], [-48, 100]], { fill: PAL.blueL, line: 4.5, seed: 1010, grain: .2 }); X_(ctx, 0, 0, 90); ctx.restore();
    text(ctx, 'No water!', 1240, 760, { font: '42px Slab', fill: PAL.coralD, align: 'center', alpha: clamp(pr) }); }
  const pq = pop(t, tl - .2, .3);
  if (pq > 0) { ctx.save(); ctx.translate(1640, 560); ctx.scale(pq, pq);
    shape(ctx, spline([[-150, 40], [-140, -40], [0, -80], [140, -40], [150, 40]], true, 6), { fill: PAL.chrome, line: 5, seed: 1011, grain: .2 }); shape(ctx, rrect(-30, -120, 60, 40, 14), { fill: PAL.ink, line: 0, seed: 1012, off: [0, 0] }); V_(ctx, 0, 140, 60, PAL.tealD, seg(t, tl, tl + .4)); ctx.restore();
    text(ctx, 'Cover with a lid', 1640, 860, { font: '42px Slab', fill: PAL.ink, plate: PAL.white, off: [3, 3], align: 'center', alpha: clamp(pq) }); }
  return { focus: [960, 540] };
}

// ───────── captions ─────────
function caption(ctx, t) {
  const l = LN.find(l => t >= l.t0 - .05 && t < l.t0 + Math.max(l.dur + .5, 1.8)); if (!l) return;
  const t1 = l.t0 + Math.max(l.dur + .5, 1.8), a = Math.min(ss(seg(t, l.t0 - .05, l.t0 + .12)), 1 - ss(seg(t, t1 - .16, t1)));
  const f = fit(ctx, l.sub, '500 {px}px Jost', 40, 1400, 2, 30);
  const w = Math.max(...f.lines.map(s => measure(ctx, s, f.font))) + 120, h = 34 + f.lines.length * f.px * 1.22, x = W / 2 - w / 2, y = H - 46 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 14), { fill: PAL.paper, line: 3.2, seed: 901, grain: .15, breaks: .08, off: [5, 5] });
  star(ctx, x + 30, y + h / 2, 13, { n: 8, inner: .4, fill: PAL.coral, off: [0, 0], rot: t * .8 });
  star(ctx, x + w - 30, y + h / 2, 13, { n: 8, inner: .4, fill: PAL.coral, off: [0, 0], rot: -t * .8 });
  f.lines.forEach((s, i) => text(ctx, s, W / 2, y + 17 + f.px * .92 + i * f.px * 1.22, { font: f.font, fill: PAL.ink, align: 'center' }));
  ctx.restore();
}

// ───────── transitions + render ─────────
const sceneAt = t => { let k = ORDER[0]; for (const s of ORDER) if (t >= SC[s][0]) k = s; return k; };
function draw(ctx, sc, t) { ctx.save(); const r = SCENES[sc](ctx, t, SC[sc][0]) || {}; ctx.restore(); return r; }
export function renderFilm(ctx, t, Q) {
  setClock(t);
  const sc = sceneAt(t), i = ORDER.indexOf(sc), nx = ORDER[i + 1];
  const tN = nx ? SC[nx][0] : 1e9;
  const isStep = s => s && s[0] === 's';
  // medallion iris into the next step: stamp at tN-.55, iris open over [tN-.15, tN+.45]
  if (nx && isStep(nx) && t > tN - .6 && t < tN) {
    const f = draw(ctx, sc, t).focus || [W / 2, H / 2];
    medallion(ctx, pop(t, tN - .55, .26), f[0], f[1], +nx.slice(1) - 1);
  } else if (isStep(sc) && i > 0 && t < SC[sc][0] + .5) {
    const pv = ORDER[i - 1], t0 = SC[sc][0], k = eio(seg(t, t0, t0 + .5));
    const f = draw(ctx, pv, t0 - 1e-3).focus || [W / 2, H / 2];
    medallion(ctx, 1, f[0], f[1], +sc.slice(1) - 1);
    const cx = lerp(f[0], W / 2, k), cy = lerp(f[1], H / 2, k), r = lerp(104, 1250, k * k);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); draw(ctx, sc, t); ctx.restore();
    ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 960 });
  } else if (!isStep(sc) && i > 0 && t < SC[sc][0] + .35) {
    // colour-block wipe from the right (or bottom for the end card)
    const pv = ORDER[i - 1], t0 = SC[sc][0], k = eio(seg(t, t0, t0 + .35));
    draw(ctx, pv, t0 - 1e-3);
    ctx.save(); ctx.beginPath(); if (sc === 'end') ctx.rect(0, H * (1 - k), W, H); else ctx.rect(W * (1 - k), 0, W, H); ctx.clip(); draw(ctx, sc, t); ctx.restore();
    if (sc === 'end') ink(ctx, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 6, { seed: 963 }); else ink(ctx, [[W * (1 - k), -10], [W * (1 - k), H + 10]], 6, { seed: 962 });
  } else draw(ctx, sc, t);
  // in-scene wipes (ingredients page 2, safety card, cut top view)
  paperFinish(ctx, W, H, 1);
  if (!(Q && Q.has('nosubs'))) caption(ctx, t);
  const f = seg(t, T.dur - .8, T.dur); if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}

export function events() {
  const E = [];
  for (const l of LN) E.push({ t: l.t0, type: 'vo', id: l.id });
  ORDER.forEach((s, i) => { if (i) E.push({ t: SC[s][0], type: s[0] === 's' && s !== 'safety' ? 'iris' : 'wipe', scene: s }); if (s[0] === 's') E.push({ t: SC[s][0] - .55, type: 'stamp' }); });
  const P = (t, kind) => E.push({ t, type: 'fx', kind });
  P(wt('hook', null, 'bite'), 'bite');
  ['milk', 'yeast'].forEach(k => P(at('ingr', k) + .2, 'pop'));
  [['sugar', 'sugar'], ['sugar', 'eggs'], ['sugar', 'butter'], ['flour', 'vanilla'], ['flour', 'salt'], ['flour', 'flour'], ['glaze', 'milk'], ['glaze', 'vanilla'], ['oil', 'thermometer']].forEach(([k, w]) => P(wt('ingr', k, w) - .1, 'pop'));
  P(at('ingr', 'glaze') - .3, 'wipe'); P(at('ingr', 'glaze') + .3, 'pop'); P(at('ingr', 'oil') + .2, 'pop');
  P(at('s1', 'foam') + .1, 'pour');
  [wt('s2', 'wet', 'sugar'), wt('s2', 'wet', 'eggs'), wt('s2', 'wet', 'butter'), wt('s2', 'wet', 'vanilla')].forEach(d => P(d + .3, 'plop'));
  for (let k = 0; k < 3; k++) P(at('s2', 'flour') + .5 + k, 'flour');
  for (let tt = at('s3', 'knead') + .7; tt < at('s3', 'poke') - .3; tt += 1.6) P(tt, 'knead');
  P(at('s5', 'roll') + .1, 'punch');
  for (let i = 0; i < 8; i++) P(at('s5', 'cut') - .1 + i * .38 + .19, 'cut');
  P(at('s7', 'lower') + .9, 'sizzle');
  for (let i = 0; i < 3; i++) P(at('s7', 'flip') + .75 + i * .35, 'flip');
  P(at('s7', 'safety') - .3, 'wipe');
  P(at('s8', 'whisk'), 'whisk');
  for (let i = 0; i < 3; i++) P(at('s8', 'dip') + .2 + i * 1.2 + .35, 'dip');
  ['greasy', 'raw', 'dense'].forEach(k => P(at('tips', k) - .1, 'pop'));
  for (let i = 0; i < 8; i++) P(SC.end[0] + .75 + i * .32, 'tick');
  P(at('end', 'bye'), 'chime');
  return E.sort((a, b) => a.t - b.t);
}
export function srtCues() { return LN.map(l => ({ t0: l.t0, t1: l.t0 + Math.max(l.dur + .5, 1.8), text: l.sub })); }
