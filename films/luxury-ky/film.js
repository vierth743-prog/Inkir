// «Кымбатчылык» — a 16:9 documentary in Kyrgyz about modern rich life. Lemo-Opuscar Art Deco (TREATMENT.md).
// Structure: an exhibition of eleven halls behind lacquer doors; each hall shows one sign of wealth, numbers carry the plot.
// Gold is everything money buys; the one colour (emerald) is kept for what money cannot buy (the finale).
// One timeline (timeline.json, from the ElevenLabs clips) drives every element. ?subs=0 hides subtitles, ?from=s starts later.
import * as D from './engine/deco.js';
import * as T from './engine/type.js';
const { C, TAU, clamp, lerp, seg, ss, eio, eo, back, hash, rgba, mix } = D;
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0);
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
await Promise.all(['80px CormorantB', '80px Poiret', '600 40px Montserrat', '300 40px Montserrat', '500 40px Montserrat', '80px Forum', '80px Italiana']
  .map(f => document.fonts.load(f, 'ҢӨҮңөү АБВ abc 0123')));
const LINES = TL.lines, SCN = TL.scenes, END = TL.end, DUR = TL.dur;
const EM = '#1d8a6b', EML = '#5fd0a8';                 // the one colour: emerald, only for what money cannot buy
const LS = n => LINES.filter(l => l.scene === n);
const L = (n, k) => LS(n)[k];
const st = (n, k) => L(n, k).t0;                          // start of the k-th line of scene n
const en = (n, k) => L(n, k).t0 + L(n, k).dur;
const ap = (t, a, d = .7) => eo(seg(t, a, a + d));      // appear 0→1
const gone = (t, a, d = .5) => 1 - ss(seg(t, a, a + d)); // disappear 1→0

// ---------------------------------------------------------------- small type helpers
function gt(s, x, y, size, o = {}) { return T.goldText(g, s, x, y, { size, font: o.font || 'CormorantB', track: o.track ?? size * .06, sheen: o.sheen ?? .4, alpha: o.alpha ?? 1, align: o.align || 'center', weight: o.weight || '', sy: o.sy || 1, shadow: o.shadow ?? true }); }
function iv(s, x, y, size, o = {}) {
  g.save(); g.globalAlpha *= o.alpha ?? 1; g.font = `${o.weight || 500} ${size}px ${o.font || 'Montserrat'}`; if ('letterSpacing' in g) g.letterSpacing = `${o.track ?? size * .12}px`;
  g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = o.color || C.ivory; g.fillText(s, x, y); g.restore();
}
const label = (s, x, y, a = 1, size = 30) => iv(s, x, y, size, { alpha: a, weight: 600, color: C.ivoryD });
const big = (s, x, y, size, a = 1) => T.decoDigits(g, s.replace(/(\d) (\d)/g, '$1  $2'), x, y, size * .72, { alpha: a, sy: 1.3, track: size * .02 });
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function at(x, y, s, f) { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); }
const sc = (pts, x, y, s) => pts.map(([a, b]) => [x + a * s, y + b * s]);

// ---------------------------------------------------------------- icons (unit coordinates, drawn gold with D.drawShape)
const ICON = {
  hull: [[-1, -.05], [.8, -.05], [1.1, -.17], [.93, .13], [-.92, .13], [-1, -.05]],
  t1: [[-.76, -.05], [-.76, -.2], [.45, -.2], [.64, -.05]], t2: [[-.6, -.2], [-.6, -.32], [.24, -.32], [.38, -.2]], t3: [[-.42, -.32], [-.42, -.42], [.04, -.42], [.13, -.32]],
  jet: [[-1, -.03], [.72, -.07], [.93, -.045], [1.03, 0], [.93, .045], [.72, .06], [-.88, .06], [-1, .01]],
  fin: [[-.92, -.03], [-1.07, -.38], [-.93, -.38], [-.68, -.05]], wing: [[-.22, .03], [.12, .03], [-.16, .34], [-.34, .34]],
  car: [[-1, .02], [-.99, -.1], [-.62, -.15], [-.34, -.29], [.12, -.3], [.4, -.16], [.93, -.12], [1.03, -.03], [1, .06], [-1, .06]],
  diamond: [[-1, -.3], [-.6, -.72], [.6, -.72], [1, -.3], [0, .85]],
  rocket: [[0, -1], [.22, -.55], [.22, .4], [.46, .72], [.22, .63], [.15, .8], [-.15, .8], [-.22, .63], [-.46, .72], [-.22, .4], [-.22, -.55]],
  heart: (() => { const o = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; o.push([.06 * 16 * Math.sin(a) ** 3, -.06 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); } return o; })(),
  glass: [[-.55, -1], [.55, -1], [.55, -.9], [.08, -.05], [.55, .9], [.55, 1], [-.55, 1], [-.55, .9], [-.08, -.05], [-.55, -.9]],
  burj: [[-.3, 1], [-.22, .3], [-.14, -.2], [-.07, -.6], [-.02, -1], [.02, -1], [.07, -.6], [.14, -.2], [.22, .3], [.3, 1]],
};
function yacht(x, y, s, o = {}) {
  const sh = { lw: 2.2, sheen: o.sheen ?? .4 };
  D.drawShape(g, sc(ICON.hull, x, y, s), sh);
  for (const k of ['t1', 't2', 't3']) D.drawShape(g, sc(ICON[k], x, y, s), { ...sh, lw: 1.6 });
  for (let i = 0; i < 9; i++) { const xx = x + (-.66 + i * .12) * s; g.fillStyle = rgba(C.ink, .85); g.fillRect(xx, y - .16 * s, .07 * s, .06 * s); }
  for (let i = 0; i < 6; i++) { const xx = x + (-.5 + i * .12) * s; g.fillStyle = rgba(C.ink, .85); g.fillRect(xx, y - .285 * s, .07 * s, .05 * s); }
  D.gline(g, [[x - .2 * s, y - .42 * s], [x - .2 * s, y - .6 * s]], { w: 2 });
}
function jet(x, y, s, o = {}) {
  D.drawShape(g, sc(ICON.wing, x, y, s), { lw: 1.6, color: o.color });
  D.drawShape(g, sc(ICON.jet, x, y, s), { lw: 2, color: o.color });
  D.drawShape(g, sc(ICON.fin, x, y, s), { lw: 1.6, color: o.color });
  D.drawShape(g, sc([[-.74, -.13], [-.44, -.13], [-.4, -.06], [-.74, -.06]], x, y, s), { lw: 1.2, color: o.color });
  for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + (-.3 + i * .12) * s, y - .005 * s, .018 * s, 0, TAU); g.fillStyle = rgba(C.ink, .8); g.fill(); }
}
function car(x, y, s, o = {}) {
  D.drawShape(g, sc(ICON.car, x, y, s), { lw: 2, color: o.color });
  D.gline(g, sc([[-.3, -.27], [-.12, -.27], [-.12, -.16], [-.52, -.16]], x, y, s), { w: 1.4 });
  D.gline(g, sc([[-.05, -.27], [.1, -.27], [.3, -.16], [-.05, -.16]], x, y, s), { w: 1.4 });
  D.gline(g, sc([[-1, -.03], [1.02, -.03]], x, y, s), { w: 1.2 });
  const spin = o.spin || 0;
  for (const wx of [-.62, .62]) {
    const cx = x + wx * s, cy = y + .06 * s, r = .15 * s;
    g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = '#080604'; g.fill();
    D.gline(g, D.arcPts(cx, cy, r, 0, TAU, 40), { w: 2.2 }); D.gline(g, D.arcPts(cx, cy, r * .55, 0, TAU, 30), { w: 1.2 });
    for (let k = 0; k < 6; k++) { const a = spin + k * TAU / 6; D.gline(g, [[cx + Math.cos(a) * r * .15, cy + Math.sin(a) * r * .15], [cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55]], { w: 1 }); }
  }
}
function diamond(x, y, s, glint = 0) {
  const P = sc(ICON.diamond, x, y, s); D.drawShape(g, P, { lw: 2.4, sheen: .3 + glint * .6 });
  const top = y - .3 * s;
  D.gline(g, [[x - s, top], [x + s, top]], { w: 1.4 });
  for (const fx of [-.6, -.2, .2, .6]) D.gline(g, [[x + fx * s, y - .72 * s], [x + fx * .5 * s, top], [x, y + .85 * s]], { w: 1 });
  if (glint) D.sparkle(g, x + .45 * s, y - .5 * s, .35 * s * glint);
}
function glassIcon(x, y, s, f, o = {}) {   // hourglass, sand fraction f (top → bottom)
  const P = sc(ICON.glass, x, y, s);
  g.save(); g.fillStyle = '#0a0806'; g.fill(D.toPath(P, true));
  const col = o.color || C.gold1;
  g.beginPath(); const tf = 1 - f; g.moveTo(x - .45 * s * tf, y - .1 * s - .78 * s * tf); g.lineTo(x + .45 * s * tf, y - .1 * s - .78 * s * tf); g.lineTo(x, y - .08 * s); g.closePath(); g.fillStyle = col; g.fill();
  g.beginPath(); g.moveTo(x - .47 * s, y + .9 * s); g.lineTo(x + .47 * s, y + .9 * s); g.lineTo(x + .47 * s * (1 - f * .2), y + .9 * s - .7 * s * f); g.lineTo(x - .47 * s * (1 - f * .2), y + .9 * s - .7 * s * f); g.closePath(); g.fill();
  if (f > 0 && f < 1) { g.fillRect(x - 1.5, y - .08 * s, 3, .95 * s); }
  g.restore();
  D.gline(g, P, { w: 2.2, closed: true, color: o.color ? o.color : null });
}
function person(x, y, s, col) {
  g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y - .62 * s, .22 * s, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(x - .42 * s, y + .4 * s); g.quadraticCurveTo(x - .42 * s, y - .3 * s, x, y - .32 * s); g.quadraticCurveTo(x + .42 * s, y - .3 * s, x + .42 * s, y + .4 * s); g.closePath(); g.fill(); g.restore();
}
function gear(x, y, r, n, rot, a = 1) {
  const P = []; for (let i = 0; i <= n * 4; i++) { const k = i % 4, ang = rot + i / (n * 4) * TAU, rr = k === 1 || k === 2 ? r : r * .82; P.push([x + Math.cos(ang) * rr, y + Math.sin(ang) * rr]); }
  D.gline(g, P, { w: 1.6, alpha: a }); D.gline(g, D.arcPts(x, y, r * .35, 0, TAU, 30), { w: 1.2, alpha: a });
  for (let k = 0; k < 4; k++) { const ang = rot + k * TAU / 4; D.gline(g, [[x + Math.cos(ang) * r * .35, y + Math.sin(ang) * r * .35], [x + Math.cos(ang) * r * .78, y + Math.sin(ang) * r * .78]], { w: 1, alpha: a }); }
}
function coin(x, y, r, a = 1) {
  g.save(); g.globalAlpha *= a; g.beginPath(); g.ellipse(x, y, r, r * .32, 0, 0, TAU); g.fillStyle = D.goldGrad(g, x - r, y - r, x + r, y + r, { sheen: .5 }); g.fill();
  g.beginPath(); g.ellipse(x, y, r * .75, r * .24, 0, 0, TAU); g.strokeStyle = C.gold0; g.lineWidth = 1.4; g.stroke();
  g.fillStyle = C.gold0; g.fillRect(x - r, y, r * 2, r * .14); g.restore();
}
function stack(x, base, r, n, a = 1) { for (let i = 0; i < n; i++) coin(x, base - i * r * .2, r, a); }
// a plaque card: lacquer rectangle with stepped corners, twin gold keyline
function plaque(cx, cy, w, h, a = 1, fill = 'rgba(8,6,4,.92)') {
  if (a <= 0) return;
  const s = Math.min(18, h * .18), x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  const P = [[x0 + s, y0], [x1 - s, y0], [x1 - s, y0 + s], [x1, y0 + s], [x1, y1 - s], [x1 - s, y1 - s], [x1 - s, y1], [x0 + s, y1], [x0 + s, y1 - s], [x0, y1 - s], [x0, y0 + s], [x0 + s, y0 + s]];
  g.save(); g.globalAlpha *= a; g.fillStyle = fill; g.fill(D.toPath(P, true));
  D.gline(g, P, { w: 2, closed: true }); D.gline(g, P.map(([x, y]) => [cx + (x - cx) * (1 - 16 / w), cy + (y - cy) * (1 - 16 / h)]), { w: .9, closed: true });
  g.restore();
}
function medal(cx, cy, r, a, text, sub) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  const k = back(a, 1.2); T.floorMedallion(g, text, cx, cy, r * k, { sub }); g.restore();
}

// ---------------------------------------------------------------- background of every hall
function hall(t, n) {
  D.ground(g, W, H, { top: '#120e0a', bot: C.ink, vig: 0 });
  const rot = t * .01 + n;
  D.sunburst(g, 960, 1180, { rays: 64, r0: 0, r1: 2200, mode: 'wedges', colorA: 'rgba(201,162,75,.05)', rot });
  D.sunburst(g, 960, 1180, { rays: 64, r0: 380, r1: 2200, mode: 'lines', w: 1.2, alpha: .14, rot });
  // the frame: twin gold rules with stepped corners
  const m = 34, s = 26;
  const F = [[m + s, m], [W - m - s, m], [W - m - s, m + s], [W - m, m + s], [W - m, H - m - s], [W - m - s, H - m - s], [W - m - s, H - m], [m + s, H - m], [m + s, H - m - s], [m, H - m - s], [m, m + s], [m + s, m + s]];
  D.gline(g, F, { w: 1.6, closed: true, alpha: .8 }); D.gline(g, F.map(([x, y]) => [960 + (x - 960) * .985, 540 + (y - 540) * .975]), { w: .8, closed: true, alpha: .6 });
  D.vignette(g, W, H, .5);
}
function chapterTag(t, s) {   // small plaque at the top: hall number and name
  if (!s.title) return;
  const a = ap(t, s.t0 + 2.4, .6) * gone(t, s.t1 - .6, .4); if (a <= 0) return;
  const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][s.n];
  iv(`${R} · ${s.title}`, 960, 92, 24, { alpha: a * .9, weight: 600, color: C.gold1, track: 6 });
  D.gline(g, [[960 - 300, 106], [960 - 40, 106]], { w: 1, alpha: a * .7 }); D.gline(g, [[960 + 40, 106], [960 + 300, 106]], { w: 1, alpha: a * .7 });
}
function chapterTitle(t, s) { // big title bar while the doors open
  if (!s.title) return;
  const p = seg(t, s.t0 + .35, s.t0 + 1.5), out = seg(t, s.t0 + 2.1, s.t0 + 2.6);
  if (out >= 1) return;
  const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][s.n];
  T.titleBar(g, s.title, 960, 470, { p, out, size: s.title.length > 16 ? 70 : 90, sub: `ЗАЛ ${R}` });
}

// ---------------------------------------------------------------- the halls
function s0(t) {
  const n = 0, t0 = st(n, 0);
  // opening flourish: a gold point explodes into rays
  const o = seg(t, .1, 1.6);
  D.glow(g, 960, 470, 40 + 600 * eo(o), '#ffcf7a', .35 * (1 - o * .5));
  D.sunburst(g, 960, 470, { rays: 72, r0: 30, r1: 1400 * eo(o), mode: 'lines', w: 1.4, alpha: .5 * gone(t, st(n, 1), 1) + .1, rot: t * .02 });
  if (o < 1) D.sparkle(g, 960, 470, 60 * (1 - o) + 10);
  // line 0: the 100 000 $ night
  const a0 = ap(t, t0, 1) * gone(t, st(n, 1) - .3, .5);
  if (a0 > 0) {
    D.archFrame(g, 960, 820, 760, 640, { part: a0, rings: 3, fill: 'rgba(5,4,3,.9)' });
    g.save(); g.globalAlpha *= a0;
    big('100 000 $', 960, 640, 88); label('БИР ТҮН', 960, 706, 1, 32);
    // a key on the pillow: a small bed in deco lines
    D.gline(g, [[830, 790], [1090, 790], [1090, 760], [830, 760], [830, 790]], { w: 1.6 }); D.gline(g, [[830, 760], [830, 735], [880, 735], [880, 760]], { w: 1.4 });
    g.restore();
  }
  // line 1: yacht, jet, car light up one by one
  const t1 = st(n, 1), d1 = L(n, 1).dur, out1 = gone(t, st(n, 2) - .2, .6);
  const icons = [[0, (x, y, s) => yacht(x, y, s)], [.42, (x, y, s) => jet(x, y, s)], [.72, (x, y, s) => car(x, y, s)]];
  icons.forEach(([f, fn], i) => {
    const a = ap(t, t1 + f * d1, .7) * out1; if (a <= 0) return;
    const x = 420 + i * 540, y = 520 + (1 - a) * 40;
    g.save(); g.globalAlpha *= a; fn(x, y, 220); g.restore();
    D.sparkle(g, x + 120, y - 90, 30 * Math.max(0, 1 - Math.abs(seg(t, t1 + f * d1, t1 + f * d1 + .8) - .5) * 2));
  });
  // line 2-3: the title
  const p = seg(t, st(n, 2) + .2, st(n, 2) + 1.6), out = seg(t, st(n, 4) - .2, st(n, 4) + .4);
  if (p > 0 && out < 1) {
    D.archFrame(g, 960, 760, 1180 + 0 * p, 600, { part: ss(seg(t, st(n, 3), st(n, 3) + 1.4)), rings: 2, burst: true });
    T.titleBar(g, 'КЫМБАТЧЫЛЫК', 960, 470, { p, out, size: 120, sub: 'БАЙ ЖАШООНУН СЫРЛАРЫ', track: 10 });
  }
  // line 4: the question that the film will answer
  const a4 = ap(t, st(n, 4) + .2, .8);
  if (a4 > 0) { medal(960, 450, 150, a4, '?', null); label('ЧЫНЫГЫ БАЙЛЫК ЭМНЕДЕ?', 960, 700, a4, 36); }
}

function s1(t) {
  const n = 1;
  // 0: count to 3 000
  const a0 = gone(t, st(n, 1) - .2, .4), c0 = ss(seg(t, st(n, 0), en(n, 0) - .4));
  if (t >= st(n, 0) - .3 && a0 > 0) { big('≈ ' + fmt(3000 * c0), 960, 470, 170, ap(t, st(n, 0) - .3) * a0); label('МИЛЛИАРДЕР', 960, 590, ap(t, st(n, 0) + .5) * a0, 44); }
  // 1: what is a billion
  const a1 = ap(t, st(n, 1)) * gone(t, st(n, 2) - .2, .4);
  if (a1 > 0) { big('1 000 000 000 $', 960, 450, 120, a1); gt('= 1 000 × 1 000 000', 960, 580, 56, { alpha: a1, font: 'Forum' }); label('БИР МИЛЛИАРД', 960, 660, a1, 32); }
  // 2: spending 1 000 a day
  const a2 = ap(t, st(n, 2)) * gone(t, st(n, 3) - .2, .4);
  if (a2 > 0) {
    plaque(520, 450, 400, 200, a2); big('1 000 $', 520, 470, 90, a2); label('КҮН САЙЫН', 520, 530, a2, 26);
    const f = ss(seg(t, st(n, 2) + 1.2, en(n, 2) - .3));
    g.save(); g.globalAlpha *= a2; glassIcon(960, 450, 150, f); g.restore();
    big(fmt(2738 * f), 1400, 470, 130, a2); label('ЖЫЛ', 1400, 560, a2, 36);
  }
  // 3: how they made it
  const a3 = gone(t, st(n, 4) - .2, .4), d3 = L(n, 3).dur, t3 = st(n, 3);
  const NM = ['ТЕХНОЛОГИЯ', 'СООДА', 'АВТОУНАА'];
  NM.forEach((nm, i) => {
    const a = ap(t, t3 + d3 * (.38 + i * .2), .6) * a3; if (a <= 0) return;
    const x = 480 + i * 480, y = 430;
    D.archFrame(g, x, y + 170, 300, 360, { part: a, rings: 2, fill: 'rgba(5,4,3,.85)' });
    g.save(); g.globalAlpha *= a;
    if (i === 0) { D.drawShape(g, D.rectPts(x - 60, y - 60, 120, 120), { lw: 2 }); for (let k = 0; k < 5; k++) for (const sgn of [-1, 1]) { D.gline(g, [[x - 48 + k * 24, y + sgn * 62], [x - 48 + k * 24, y + sgn * 88]], { w: 2 }); D.gline(g, [[x + sgn * 62, y - 48 + k * 24], [x + sgn * 88, y - 48 + k * 24]], { w: 2 }); } }
    if (i === 1) { D.drawShape(g, [[x - 70, y - 30], [x + 70, y - 30], [x + 85, y + 80], [x - 85, y + 80]], { lw: 2 }); D.gline(g, D.arcPts(x, y - 30, 38, Math.PI, TAU, 24), { w: 3 }); }
    if (i === 2) car(x, y + 20, 120);
    label(nm, x, y + 150, 1, 28); g.restore();
  });
  // 4: the money is not in a bank
  const a4 = ap(t, st(n, 4));
  if (a4 > 0) {
    const t4 = st(n, 4), d4 = L(n, 4).dur;
    // bank with a cross
    const ab = a4 * gone(t, t4 + d4 * .32, .5);
    if (ab > 0) {
      g.save(); g.globalAlpha *= ab;
      D.drawShape(g, [[760, 380], [960, 280], [1160, 380]], { lw: 2 }); for (let k = 0; k < 5; k++) D.drawShape(g, D.rectPts(790 + k * 76, 400, 30, 200), { lw: 1.4 });
      D.drawShape(g, D.rectPts(750, 610, 420, 30), { lw: 1.6 }); label('БАНК', 960, 700, 1, 34);
      const xx = ss(seg(t, t4 + .8, t4 + 1.4)); D.gline(g, [[740, 270], [740 + 440 * xx, 270 + 400 * xx]], { w: 6, color: C.burgL }); D.gline(g, [[1180, 270], [1180 - 440 * xx, 270 + 400 * xx]], { w: 6, color: C.burgL });
      g.restore();
    }
    const NM2 = ['АКЦИЯЛАР', 'КОМПАНИЯЛАР', 'ЖЕР'], cols = [C.gold1, '#a8823a', '#7d5f28'];
    NM2.forEach((nm, i) => {
      const a = ap(t, t4 + d4 * (.36 + i * .18), .6); if (a <= 0) return;
      const a0 = Math.PI + i * Math.PI / 3, a1 = a0 + Math.PI / 3;
      g.save(); g.globalAlpha *= a; D.fan(g, 960, 640, 360 * back(a, 1.1), { a0, a1, ribs: 4, fill: cols[i], ring: .3 }); g.restore();
      const am = (a0 + a1) / 2; label(nm, 960 + Math.cos(am) * 470, 640 + Math.sin(am) * 430, a, 30);
    });
  }
}

function tower(x, base, floors, f, s = 1) {   // Antilia: stacked offset slabs, built floor by floor
  const fh = 20 * s, nb = Math.floor(floors * f), frac = floors * f - nb;
  for (let i = 0; i < Math.min(floors, nb + 1); i++) {
    const k = i < nb ? 1 : frac; if (k <= 0) continue;
    const off = [0, 30, -20, 45, -35, 10, 25, -40, 15][i % 9] * s, w = (190 + ((i * 37) % 70)) * s;
    const y = base - (i + 1) * fh;
    g.save(); g.globalAlpha *= k;
    D.airbrush(g, D.rectPts(x - w / 2 + off, y, w, fh - 3 * s), { base: '#2a2014', dir: -2.3 });
    D.gline(g, D.rectPts(x - w / 2 + off, y, w, fh - 3 * s), { w: 1.2, closed: true });
    for (let j = 0; j < w / (16 * s) - 1; j++) if (hash(i * 13 + j) > .45) { g.fillStyle = rgba('#ffd98a', .55 + .4 * hash(i + j * 3)); g.fillRect(x - w / 2 + off + 8 * s + j * 16 * s, y + 5 * s, 8 * s, fh - 13 * s); }
    g.restore();
  }
  return base - floors * fh;
}
function s2(t) {
  const n = 2;
  const out = gone(t, st(n, 3) - .3, .6), sx = 960, base = 860;
  if (out > 0) {
    g.save(); g.globalAlpha *= out;
    const f = ss(seg(t, st(n, 0), en(n, 1)));
    const top = tower(sx, base, 27, f, 1);
    D.gline(g, [[500, base], [1420, base]], { w: 2 });
    // 1: measure + counters
    const a1 = ap(t, st(n, 1));
    if (a1 > 0) {
      const yTop = base - 27 * 20 * ss(seg(t, st(n, 1), en(n, 1)));
      D.gline(g, [[700, base], [700, yTop]], { w: 2, alpha: a1 }); D.gline(g, [[685, yTop], [715, yTop]], { w: 2, alpha: a1 }); D.gline(g, [[685, base], [715, base]], { w: 2, alpha: a1 });
      big(fmt(173 * ss(seg(t, st(n, 1), en(n, 1)))) + ' М', 540, 520, 80, a1);
      medal(1450, 420, 120, ap(t, st(n, 1) + 1.5), String(Math.round(27 * ss(seg(t, st(n, 1) + 1.5, en(n, 1))))), 'КАБАТ');
      label('АНТИЛИЯ · МУМБАЙ', 1450, 640, ap(t, st(n, 1) + 2), 28);
    }
    // 2: helipads, cinema, garden, garage
    const a2 = ap(t, st(n, 2));
    if (a2 > 0) {
      const yy = top - 6; g.save(); g.globalAlpha *= a2; g.beginPath(); g.ellipse(sx, yy, 90, 16, 0, 0, TAU); g.fillStyle = '#0c0a07'; g.fill(); D.gline(g, D.arcPts(sx, yy, 90, 0, TAU, 40, 16), { w: 2 }); gt('H', sx, yy + 10, 30, { font: 'Poiret' }); g.restore();
      const NM = ['ВЕРТОЛЕТ', 'КИНОТЕАТР', 'БАКЧА', 'ГАРАЖ'], d2 = L(n, 2).dur;
      NM.forEach((nm, i) => { const a = ap(t, st(n, 2) + d2 * (.05 + i * .2), .5); label(nm, i < 2 ? 420 : 1450, 760 + (i % 2) * 56, a, 28); });
    }
    g.restore();
  }
  // 3: three cities
  const a3 = ap(t, st(n, 3)) * gone(t, st(n, 4) - .2, .5);
  if (a3 > 0) {
    const CT = [['НЬЮ-ЙОРК', [[-1, 1], [-1, -.5], [-.7, -.5], [-.7, -.9], [-.4, -.9], [-.4, -.2], [0, -.2], [0, -1.2], [.1, -1.4], [.2, -1.2], [.2, -.4], [.6, -.4], [.6, -.7], [1, -.7], [1, 1]]],
      ['ЛОНДОН', [[-1, 1], [-1, -.3], [-.6, -.3], [-.6, -.6], [-.45, -.9], [-.3, -.6], [-.3, -.3], [.2, -.3], [.2, -.8], [.45, -1.1], [.7, -.8], [.7, -.2], [1, -.2], [1, 1]]],
      ['МОНАКО', [[-1, 1], [-1, .1], [-.6, .1], [-.6, -.4], [-.2, -.4], [-.2, -.1], [.2, -.1], [.2, -.6], [.6, -.6], [.6, -.2], [1, -.2], [1, 1]]]];
    CT.forEach(([nm, P], i) => {
      const a = ap(t, st(n, 3) + i * .7, .7) * a3; if (a <= 0) return;
      const x = 480 + i * 480, y = 560;
      g.save(); g.globalAlpha *= a; D.drawShape(g, sc(P, x, y, 160), { lw: 2 }); g.restore();
      label(nm, x, 780, a, 32); gt('10 000 000 $ +', x, 330, 46, { alpha: a, font: 'Forum' });
    });
  }
  // 4: one square metre in Monaco
  const a4 = ap(t, st(n, 4));
  if (a4 > 0) {
    const k = back(a4, 1.2), s = 300 * k;
    D.drawShape(g, D.rectPts(560 - s / 2, 470 - s / 2, s, s), { lw: 3, halo: .4 * a4 });
    gt('1 М²', 560, 490, 80 * k, { font: 'Poiret', alpha: a4, sheen: .2 });
    big('> 100 000 $', 1260, 500, 110, ap(t, st(n, 4) + .8)); label('МОНАКО', 1260, 600, ap(t, st(n, 4) + 1.2), 34);
  }
}

function waves(t, y0, a = 1) {
  for (let r = 0; r < 4; r++) {
    const y = y0 + r * 26, ph = (t * (40 + r * 12)) % 120;
    g.save(); g.globalAlpha *= a * (1 - r * .18);
    const pts = []; for (let x = -120 + ph - 120; x < W + 120; x += 60) pts.push([x, y + (Math.round((x - ph) / 60) % 2 ? 14 : 0)]);
    D.gline(g, pts, { w: 1.6 }); g.restore();
  }
}
function s3(t) {
  const n = 3, t0 = st(n, 0);
  const sail = eo(seg(t, t0 - .5, t0 + 3)), small = ss(seg(t, st(n, 2) - .3, st(n, 2) + .6));
  const yx = lerp(2300, 960, sail), yy = lerp(560, 330, small) + Math.sin(t * 1.3) * 5, ys = lerp(440, 260, small);
  waves(t, lerp(640, 390, small) + 0, 1);
  yacht(yx, yy, ys);
  if (small < 1) {
    // 0: 180 m
    const a0 = ap(t, t0 + 2.5) * (1 - small);
    if (a0 > 0) { D.gline(g, [[yx - ys, 760], [yx + ys * 1.1, 760]], { w: 2, alpha: a0 }); for (const x of [yx - ys, yx + ys * 1.1]) D.gline(g, [[x, 745], [x, 775]], { w: 2, alpha: a0 }); big('180 М', 960, 850, 70, a0); label('АЗЗАМ', 960, 260, a0, 34); }
    // 1: one and a half football pitches
    const a1 = ap(t, st(n, 1)) * (1 - small);
    if (a1 > 0) {
      const pw = ys * 2.1 * 105 / 180, x0 = yx - ys, y = 790;
      for (let i = 0; i < 2; i++) {
        const w = i ? pw * .5 : pw, x = x0 + i * pw, k = ap(t, st(n, 1) + i * .6, .6);
        g.save(); g.globalAlpha *= a1 * k; g.fillStyle = '#123d2c'; g.fillRect(x, y, w, 60); g.strokeStyle = C.ivory; g.lineWidth = 2; g.strokeRect(x + 4, y + 4, w - 8, 52);
        if (!i) { g.beginPath(); g.moveTo(x + w / 2, y + 4); g.lineTo(x + w / 2, y + 56); g.stroke(); g.beginPath(); g.arc(x + w / 2, y + 30, 16, 0, TAU); g.stroke(); }
        g.restore();
      }
      label('1,5 ФУТБОЛ ТАЛААСЫ', 960, 900, a1 * ap(t, st(n, 1) + 1), 30);
    }
  }
  // 2: 10 % a year
  const a2 = ap(t, st(n, 2) + .4) * gone(t, st(n, 4) - .2, .5);
  if (a2 > 0) {
    g.save(); g.globalAlpha *= a2;
    T.dial(g, 620, 760, 190, .5 * ss(seg(t, st(n, 2) + 1, st(n, 2) + 3)), { labels: ['0', '5', '10', '15', '20 %'] });
    g.restore();
    big('10 % / ЖЫЛ', 620, 900, 60, a2);
    const NM = ['ЭКИПАЖ', 'ОТУН', 'ПОРТ'], d2 = L(n, 2).dur;
    NM.forEach((nm, i) => label(nm, 1000 + i * 230, 620, ap(t, st(n, 2) + d2 * (.35 + i * .12), .5) * a2, 30));
    // 3: 100 m → −10 m a year, coins falling
    const a3 = ap(t, st(n, 3));
    if (a3 > 0) {
      gt('100 000 000 $', 1230, 720, 60, { alpha: a3, font: 'Forum' });
      gt('− 10 000 000 $ / ЖЫЛ', 1230, 800, 46, { alpha: ap(t, st(n, 3) + 1.4), font: 'Forum' });
      for (let i = 0; i < 8; i++) { const ph = ((t - st(n, 3)) * .9 + i / 8) % 1; coin(1020 + i * 60, 840 + ph * 160, 18, a3 * (1 - ph)); }
    }
  }
  // 4: the two happiest days
  const a4 = ap(t, st(n, 4) + .3);
  if (a4 > 0) {
    const d4 = L(n, 4).dur;
    [['1', 'САТЫП АЛГАН КҮН', .45], ['2', 'САТКАН КҮН', .78]].forEach(([k, nm, f], i) => {
      const a = ap(t, st(n, 4) + d4 * f - .4, .6); if (a <= 0) return;
      const x = 660 + i * 600, y = 690;
      plaque(x, y, 420, 260, a); gt(k, x, y + 10, 110, { font: 'Poiret', alpha: a, sy: 1.2 }); label(nm, x, y + 95, a, 26);
      D.sparkle(g, x + 170, y - 100, 34 * a * (.7 + .3 * Math.sin(t * 5 + i)));
    });
  }
}

function s4(t) {
  const n = 4;
  const outJ = gone(t, st(n, 3) - .3, .5);
  if (outJ > 0) {
    // 0: time — a clock spins; a jet crosses
    const a0 = ap(t, st(n, 0)) * outJ;
    const m = (t - st(n, 0)) * 40;
    if (a0 > 0) { g.save(); g.globalAlpha *= a0; T.clockFace(g, 480, 470, 170, { h: 9 + m / 60, m: m % 60 }); g.restore(); label('УБАКЫТ', 480, 720, a0, 34); }
    const fx = eio(seg(t, st(n, 0) + .8, st(n, 1) + 1.5)), jx = lerp(-400, 1300, fx), jy = lerp(470, 380, fx);
    if (fx > 0) { D.speedLines(g, jx - 260, jy, Math.PI, { n: 5, len: 420, spread: 70, w: 5, alpha: outJ }); g.save(); g.globalAlpha *= outJ; jet(jx, jy, 300); g.restore(); }
    // 1: price
    const a1 = ap(t, st(n, 1) + .3) * outJ;
    if (a1 > 0) { big('70 000 000 $ +', 1300, 640, 84, a1); label('ЖЕКЕ УЧАК', 1300, 720, a1, 30); }
    // 2: no queue, no waiting
    const a2 = ap(t, st(n, 2)) * outJ;
    if (a2 > 0) { const d2 = L(n, 2).dur; ['КЕЗЕКСИЗ', 'КҮТҮҮСҮЗ'].forEach((nm, i) => { const a = ap(t, st(n, 2) + d2 * i * .2, .5) * a2; plaque(1080 + i * 380, 820, 320, 76, a); label(nm, 1080 + i * 380, 832, a, 28); }); }
  }
  // 3: the car
  const a3 = ap(t, st(n, 3) - .2);
  if (a3 > 0) {
    const cx = lerp(2400, 960, eo(seg(t, st(n, 3) - .3, st(n, 3) + 2.2))), roll = (2400 - cx) / 90;
    const up = ss(seg(t, st(n, 4) - .3, st(n, 4) + .5)), cy = lerp(600, 520, up), cs = lerp(520, 400, up);
    D.glow(g, cx, cy, 600, '#ffcf7a', .12 * a3, .35);
    car(cx, cy, cs, { spin: roll });
    D.gline(g, [[200, cy + .21 * cs], [1720, cy + .21 * cs]], { w: 1.4, alpha: a3 });
    const ap3 = ap(t, st(n, 3) + 1.6) * gone(t, st(n, 5) - .3, .4);
    if (ap3 > 0) { big('≈ 28 000 000 $', 960, 270, 90, ap3); gt('ROLLS-ROYCE BOAT TAIL', 960, 340 + 0, 34, { alpha: ap3, font: 'Forum', track: 6 }); }
    // 4: a few copies
    const a4 = ap(t, st(n, 4)) * gone(t, st(n, 5) - .3, .4);
    if (a4 > 0) { for (let i = 0; i < 3; i++) { const a = ap(t, st(n, 4) + .3 + i * .35, .5) * a4; g.save(); g.globalAlpha *= a; car(660 + i * 300, 830, 110); g.restore(); } label('ЗАКАЗ МЕНЕН · БИР НЕЧЕ НУСКА', 960, 920, a4, 28); }
    // 5: by invitation only — velvet rope
    const a5 = ap(t, st(n, 5));
    if (a5 > 0) {
      for (const x of [520, 1400]) { D.drawShape(g, D.rectPts(x - 10, 690, 20, 200), { lw: 1.4 }); D.drawShape(g, D.rectPts(x - 40, 880, 80, 16), { lw: 1.4 }); g.beginPath(); g.arc(x, 684, 18, 0, TAU); g.fillStyle = D.goldGrad(g, x - 18, 666, x + 18, 702); g.fill(); }
      const sag = 60 * back(a5, 1.4);
      g.save(); g.strokeStyle = C.burg; g.lineWidth = 16; g.lineCap = 'round'; g.globalAlpha *= a5; g.beginPath(); g.moveTo(520, 700); g.quadraticCurveTo(960, 700 + sag * 2, 1400, 700); g.stroke(); g.strokeStyle = C.burgL; g.lineWidth = 4; g.stroke(); g.restore();
      plaque(960, 290, 640, 110, ap(t, st(n, 5) + .8)); label('ЧАКЫРУУ МЕНЕН ГАНА', 960, 302, ap(t, st(n, 5) + .8), 34);
    }
  }
}

function s5(t) {
  const n = 5;
  const sh = ss(seg(t, st(n, 2) - .2, st(n, 2) + .8)), out = gone(t, st(n, 4) - .3, .5);
  const cx = lerp(960, 560, sh), cy = 470, r = lerp(250, 190, sh);
  if (out > 0) {
    const a0 = ap(t, st(n, 0), 1) * out, m = (t - st(n, 0)) * 3;
    g.save(); g.globalAlpha *= a0;
    gear(cx - r * 1.05, cy - r * .6, r * .5, 12, t * .4, .8); gear(cx + r * 1.1, cy + r * .4, r * .42, 10, -t * .5, .8); gear(cx + r * .8, cy - r * .9, r * .3, 8, t * .7, .7);
    T.clockFace(g, cx, cy, r, { h: 10 + m / 60, m: (10 + m) % 60, s: ((t - st(n, 0)) * 6) % 60 });
    g.restore();
    const a1 = ap(t, st(n, 1)) * out * (1 - sh * 0);
    if (a1 > 0) { const x = sh > .5 ? 1300 : 960, y = sh > .5 ? 300 : 820; gt('PATEK PHILIPPE', x, y, 52, { alpha: a1, font: 'Forum', track: 8 }); gt('GRANDMASTER CHIME', x, y + 56, 36, { alpha: a1, font: 'Forum', track: 6 }); }
    const a2 = ap(t, st(n, 2) + .4) * out;
    if (a2 > 0) {
      T.yearBadge(g, '2019', 960, 560, 100, { p: a2 });
      big(fmt(31e6 * ss(seg(t, st(n, 2) + 1.4, en(n, 2) - .3))), 1440, 590, 84, a2); label('ШВЕЙЦАР ФРАНКЫ · АУКЦИОН', 1440, 670, a2, 26);
    }
    const a3 = ap(t, st(n, 3)) * out;
    if (a3 > 0) {
      const NG = 9; for (let i = 0; i < NG; i++) { const ang = i / NG * TAU, k = ss(seg(t, st(n, 3) + .2 + i * .08, st(n, 3) + 1.4 + i * .08)); gear(cx + Math.cos(ang) * r * 1.6 * k, cy + Math.sin(ang) * r * 1.4 * k, 26 + (i % 3) * 10, 8 + i % 4, t * (i % 2 ? .8 : -.8), a3); }
      big('1 000 +', 1440, 860, 80, a3); label('МАЙДА БӨЛҮК', 1440, 930, a3, 28);
    }
  }
  // 4: diamonds, stones, paintings
  const a4 = ap(t, st(n, 4));
  if (a4 > 0) {
    const d4 = L(n, 4).dur;
    const items = [['БРИЛЛИАНТ', .0, (x, y) => diamond(x, y, 110, .6 + .4 * Math.sin(t * 3))],
      ['АСЫЛ ТАШ', .14, (x, y) => { D.drawShape(g, [[x - 80, y - 20], [x - 40, y - 80], [x + 40, y - 80], [x + 80, y - 20], [x + 40, y + 70], [x - 40, y + 70]], { color: C.burgL, lw: 2 }); D.sparkle(g, x + 30, y - 50, 26); }],
      ['СҮРӨТ', .26, (x, y) => { D.drawShape(g, D.rectPts(x - 110, y - 90, 220, 170), { lw: 3 }); g.fillStyle = '#16120c'; g.fillRect(x - 94, y - 74, 188, 138); D.sunburst(g, x, y + 60, { rays: 14, r0: 10, r1: 110, a0: Math.PI, a1: TAU, mode: 'lines', w: 1.2, alpha: .8 }); g.beginPath(); g.arc(x, y + 60, 30, Math.PI, TAU); g.fillStyle = C.burg; g.fill(); }]];
    items.forEach(([nm, f, fn], i) => { const a = ap(t, st(n, 4) + d4 * f, .6); if (a <= 0) return; const x = 480 + i * 480, y = 430; g.save(); g.globalAlpha *= a; fn(x, y + (1 - a) * 30); g.restore(); label(nm, x, 620, a, 30); });
    const ak = ap(t, st(n, 4) + d4 * .62); if (ak > 0) { plaque(960, 770, 760, 100, ak); label('АКЧАНЫ САКТООНУН ЖОЛУ', 960, 782, ak, 32); }
  }
}

function s6(t) {
  const n = 6;
  // 0: things vs experiences
  const a0 = ap(t, st(n, 0)) * gone(t, st(n, 1) - .3, .5);
  if (a0 > 0) {
    const d0 = L(n, 0).dur, f = ss(seg(t, st(n, 0) + d0 * .45, st(n, 0) + d0 * .8));
    g.save(); g.globalAlpha *= a0 * (1 - f * .6);
    D.drawShape(g, [[550, 400], [770, 400], [790, 600], [530, 600]], { lw: 2 }); D.gline(g, D.arcPts(660, 400, 55, Math.PI, TAU, 24), { w: 3 }); g.restore();
    label('БУЮМ', 660, 680, a0 * (1 - f * .6), 34);
    D.drawShape(g, D.starPts(1260, 490, 130 * (1 + .25 * f), .3, 0, 4), { lw: 2, halo: f * .8 }); label('ОКУЯ', 1260, 680, a0, 34);
    gt('<', 960, 530, 90, { alpha: a0 * f, font: 'Forum' });
  }
  // 1: an island villa
  const a1 = ap(t, st(n, 1)) * gone(t, st(n, 2) - .3, .5);
  if (a1 > 0) {
    g.save(); g.globalAlpha *= a1;
    D.glow(g, 960, 620, 500, '#ffcf7a', .25); g.beginPath(); g.arc(960, 640, 160, Math.PI, TAU); g.fillStyle = D.goldGrad(g, 800, 480, 1120, 640, { sheen: .3 }); g.fill();
    waves(t, 650, .9);
    D.drawShape(g, [[620, 650], [620, 560], [760, 520], [900, 560], [900, 650]], { lw: 2 }); for (let k = 0; k < 4; k++) { g.fillStyle = rgba('#ffd98a', .8); g.fillRect(650 + k * 62, 585, 30, 40); }
    // palm
    D.gline(g, [[1300, 650], [1290, 560], [1270, 470]], { w: 6 });
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .55; D.gline(g, [[1270, 470], [1270 + Math.cos(a) * 70, 470 + Math.sin(a) * 40], [1270 + Math.cos(a) * 130, 470 + Math.sin(a) * 40 + 40]], { w: 3 }); }
    g.restore();
    const d1 = L(n, 1).dur; ['ДУБАЙ', 'МОНАКО', 'МАЛЬДИВ'].forEach((nm, i) => label(nm, 560 + i * 400, 330, ap(t, st(n, 1) + d1 * (.02 + i * .14), .5) * a1, 34));
  }
  // 2: the suite
  const a2 = ap(t, st(n, 2)) * gone(t, st(n, 3) - .3, .5);
  if (a2 > 0) {
    D.archFrame(g, 600, 800, 420, 560, { part: a2, rings: 3, fill: 'rgba(5,4,3,.9)' });
    g.save(); g.globalAlpha *= a2; D.drawShape(g, D.rectPts(520, 470, 160, 330), { lw: 2 }); g.beginPath(); g.arc(650, 640, 9, 0, TAU); g.fillStyle = C.gold2; g.fill(); g.restore();
    big('100 000 $', 1260, 500, 110, a2); label('БИР ТҮН · ЛАС-ВЕГАС', 1260, 600, a2, 32);
  }
  // 3: gold dessert, truffle, caviar
  const a3 = ap(t, st(n, 3)) * gone(t, st(n, 4) - .3, .5);
  if (a3 > 0) {
    const lift = eo(seg(t, st(n, 3) + .6, st(n, 3) + 1.6));
    g.save(); g.globalAlpha *= a3;
    g.beginPath(); g.ellipse(960, 640, 300, 40, 0, 0, TAU); g.fillStyle = '#f2e8d5'; g.fill(); D.gline(g, D.arcPts(960, 640, 300, 0, TAU, 60, 40), { w: 2 });
    D.drawShape(g, [[880, 630], [890, 560], [960, 530], [1030, 560], [1040, 630]], { lw: 2 }); D.sparkle(g, 990, 545, 30 * lift);
    const cy = 630 - lift * 260;
    D.drawShape(g, D.arcPts(960, cy, 230, Math.PI, TAU, 40, 190).concat([[1190, cy]]), { lw: 2.4 }); g.beginPath(); g.arc(960, cy - 200, 16, 0, TAU); g.fillStyle = C.gold2; g.fill();
    g.restore();
    const d3 = L(n, 3).dur; ['АЛТЫН', 'АК ТРЮФЕЛЬ', 'КАРА ИКРА'].forEach((nm, i) => label(nm, 560 + i * 400, 820, ap(t, st(n, 3) + d3 * (.2 + i * .1), .5) * a3, 32));
  }
  // 4: space
  const a4 = ap(t, st(n, 4));
  if (a4 > 0) {
    for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = hash(i + 50) * 700 + 60, tw = .5 + .5 * Math.sin(t * 2 + i); g.fillStyle = rgba(C.goldHi, a4 * tw * .8); g.fillRect(x, y, 2.5, 2.5); }
    g.save(); g.globalAlpha *= a4; g.beginPath(); g.arc(960, 1900, 1100, 0, TAU); g.fillStyle = '#0f1a24'; g.fill(); D.gline(g, D.arcPts(960, 1900, 1100, Math.PI * 1.15, Math.PI * 1.85, 80), { w: 2.4, glow: .5 }); g.restore();
    const rise = eio(seg(t, st(n, 4) + 1, en(n, 4) + 1)), ry = lerp(760, 220, rise);
    D.speedLines(g, 960, ry + 160, Math.PI / 2, { n: 5, len: 320 * rise + 40, spread: 60, w: 8, alpha: a4 });
    g.save(); g.globalAlpha *= a4; D.drawShape(g, sc(ICON.rocket, 960, ry, 150), { lw: 2 }); g.restore();
    label('КОСМОС', 1400, 520, ap(t, st(n, 4) + .5), 40);
  }
}

function s7(t) {
  const n = 7;
  // 0: loud gold fades to quiet ivory
  const d0 = L(n, 0).dur, q = ss(seg(t, st(n, 0) + d0 * .55, st(n, 0) + d0 * .9));
  const loud = ap(t, st(n, 0) - .2) * (1 - q);
  for (let i = 0; i < 14; i++) {
    const x = 260 + (i % 7) * 233, y = 330 + Math.floor(i / 7) * 300 + Math.sin(t * 2 + i) * 8;
    if (loud > 0) { g.save(); g.globalAlpha *= loud; D.drawShape(g, D.starPts(x, y, 60, .35, t * .3 + i, 4), { lw: 1.6, halo: .3 }); g.restore(); }
  }
  if (q > 0) {
    g.save(); g.globalAlpha = q * gone(t, st(n, 2) - .2, .5); g.fillStyle = 'rgba(242,232,213,.04)'; g.fillRect(0, 0, W, H); g.restore();
    iv('ТЫНЧ ЛЮКС', 960, 300, 96, { alpha: q * gone(t, st(n, 2) - .2, .5), weight: 300, track: 30 });
  }
  // 1: no logos — a plain coat
  const a1 = ap(t, st(n, 1)) * gone(t, st(n, 2) - .2, .5);
  if (a1 > 0) {
    const d1 = L(n, 1).dur, x = 960, y = 640;
    g.save(); g.globalAlpha *= a1;
    g.beginPath(); g.moveTo(x - 60, y - 170); g.lineTo(x - 190, y - 120); g.lineTo(x - 250, y + 120); g.lineTo(x - 190, y + 130); g.lineTo(x - 150, y - 10); g.lineTo(x - 150, y + 200); g.lineTo(x + 150, y + 200); g.lineTo(x + 150, y - 10); g.lineTo(x + 190, y + 130); g.lineTo(x + 250, y + 120); g.lineTo(x + 190, y - 120); g.lineTo(x + 60, y - 170); g.lineTo(x, y - 110); g.closePath();
    const gr = g.createLinearGradient(x - 250, y - 170, x + 250, y + 200); gr.addColorStop(0, '#e9dfcc'); gr.addColorStop(1, '#b9ad94'); g.fillStyle = gr; g.fill();
    g.strokeStyle = '#8f846d'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 110); g.lineTo(x, y + 200); g.stroke();
    g.restore();
    const xl = ss(seg(t, st(n, 1) + .2, st(n, 1) + d1 * .3));
    [['LOGO', 470], ['★★★', 1450]].forEach(([s, lx]) => { gt(s, lx, 640, 56, { alpha: a1 * (1 - .5 * xl), font: 'Forum' }); D.gline(g, [[lx - 110, 660], [lx - 110 + 220 * xl, 600]], { w: 4, color: C.burgL, alpha: a1 }); });
    label('САПАТ', 960, 900, ap(t, st(n, 1) + d1 * .6) * a1, 34);
  }
  // 2: the rule
  const a2 = ap(t, st(n, 2) + .2);
  if (a2 > 0) {
    D.gline(g, [[660, 420], [1260, 420]], { w: 1, alpha: a2 }); D.gline(g, [[660, 640], [1260, 640]], { w: 1, alpha: a2 });
    iv('«ЧЫНЫГЫ БАЙЛЫК', 960, 510, 64, { alpha: a2, weight: 300, track: 10 }); iv('КЫЙКЫРБАЙТ»', 960, 590, 64, { alpha: ap(t, st(n, 2) + 1.4), weight: 300, track: 10 });
  }
}

function s8(t) {
  const n = 8;
  const pos = [[480, 400], [960, 400], [1440, 400]], NM = ['АКЧА ИШТЕЙТ', 'УБАКЫТ', 'ЭМГЕК'];
  const head = ap(t, st(n, 0)) * gone(t, st(n, 1) - .2, .4);
  if (head > 0) { gt('КАНТИП?', 960, 500, 130, { alpha: head }); }
  // three medallions stay along the top once named
  for (let i = 0; i < 3; i++) {
    const tk = st(n, [1, 3, 4][i]), a = ap(t, tk, .7); if (a <= 0) continue;
    const cur = LS(n).findIndex(l => t >= l.t0 - .1 && t < l.t0 + l.dur + .55), on = (i === 0 && (cur === 1 || cur === 2)) || (i === 1 && cur === 3) || (i === 2 && cur === 4);
    const [x, y] = pos[i];
    medal(x, 230, 80, a, ['I', 'II', 'III'][i], null); label(NM[i], x, 370, a * (on ? 1 : .55), 30);
    if (on) D.glow(g, x, 230, 220, '#ffcf7a', .2);
  }
  // 1-2: money works — coins grow, doubling bar chart
  const a1 = ap(t, st(n, 1) + .3) * gone(t, st(n, 3) - .3, .5);
  if (a1 > 0) {
    const d1 = L(n, 1).dur, f = seg(t, st(n, 1) + d1 * .5, st(n, 1) + d1);
    if (t < st(n, 2)) {
      stack(700, 780, 60, 4, a1); gt('→', 960, 720, 90, { alpha: a1 * f, font: 'Forum' }); stack(1220, 780, 60, Math.round(4 + 8 * ss(f)), a1 * (f > 0 ? 1 : 0));
      label('АКЦИЯ · КОМПАНИЯ · ЖЕР', 960, 880, a1, 28);
    } else {
      const g2 = ss(seg(t, st(n, 2) + .3, en(n, 2) - .2));
      for (let y = 0; y <= 7; y++) {
        const v = Math.pow(1.1, y), h = 50 * v * 2.2, k = ss(clamp(g2 * 8 - y)), x = 560 + y * 110;
        if (k <= 0) continue;
        D.drawShape(g, D.rectPts(x - 34, 860 - h * k, 68, h * k), { lw: 1.6 });
        label(String(y), x, 905, a1 * k, 24);
      }
      label('ЖЫЛ', 1440, 905, a1, 24);
      const ax = ap(t, en(n, 2) - 1.4); if (ax > 0) { gt('× 2', 1400, 640, 110, { alpha: ax * a1, font: 'Poiret', sy: 1.2 }); label('10 % / ЖЫЛ', 1400, 720, ax * a1, 28); }
    }
  }
  // 3: time — hourglass
  const a3 = ap(t, st(n, 3) + .2) * gone(t, st(n, 4) - .3, .5);
  if (a3 > 0) {
    const f = seg(t, st(n, 3) + .3, en(n, 3) + .5);
    g.save(); g.globalAlpha *= a3; glassIcon(960, 680, 190, f); g.restore();
    stack(600, 800, 55, 6, a3 * (.6 + .4 * Math.sin(t * 2))); label('КАЙРА ТАБЫЛАТ', 600, 880, a3, 26);
    label('КАЙТПАЙТ', 1320, 880, ap(t, st(n, 3) + L(n, 3).dur * .55) * a3, 26);
  }
  // 4: work — a staircase of years
  const a4 = ap(t, st(n, 4) + .2);
  if (a4 > 0) {
    const f = ss(seg(t, st(n, 4) + .3, en(n, 4)));
    const P = [[440, 880]]; for (let i = 0; i < 10; i++) { const x = 440 + i * 104, y = 880 - i * 44; P.push([x, y - 44], [x + 104, y - 44]); }
    D.gline(g, P, { w: 3, part: f, glow: .3 });
    const tip = D.polyPart(P, Math.max(.01, f)).slice(-1)[0];
    D.sparkle(g, tip[0], tip[1] - 20, 30 * a4);
    label('ОНДОГОН ЖЫЛ', 1400, 880, a4, 28);
  }
}

function s9(t) {
  const n = 9;
  const a0 = ap(t, st(n, 0)) * gone(t, st(n, 1) - .2, .4);
  if (a0 > 0) { gt('АКЧА = БАКЫТ ?', 960, 520, 110, { alpha: a0 }); }
  // 1-2: the curve
  const ag = ap(t, st(n, 1)) * gone(t, st(n, 3) - .3, .5);
  if (ag > 0) {
    const x0 = 520, y0 = 840, w = 900, h = 560;
    D.gline(g, [[x0, y0 - h - 20], [x0, y0], [x0 + w + 20, y0]], { w: 2, alpha: ag });
    label('АКЧА', x0 + w, y0 + 50, ag, 28); label('БАКЫТ', x0 - 10, y0 - h - 40, ag, 28);
    const f = .45 * ss(seg(t, st(n, 1) + .5, en(n, 1))) + .55 * ss(seg(t, st(n, 2), en(n, 2)));
    const P = []; for (let i = 0; i <= 80; i++) { const u = i / 80; P.push([x0 + u * w, y0 - h * Math.log(1 + 18 * u) / Math.log(19)]); }
    D.gline(g, P, { w: 4, part: f, glow: .4, alpha: ag });
    if (f > .5) { label('ЖАЙ ӨСӨТ', x0 + w * .8, y0 - h - 10, ag * seg(f, .6, .8), 28); }
    if (f < .5 && f > 0) { label('ТЕЗ ӨСӨТ', x0 + 230, y0 - 200, ag * seg(f, .1, .3), 28); }
  }
  // 3: the new car becomes just a car
  const a3 = ap(t, st(n, 3)) * gone(t, st(n, 4) - .1, .5);
  if (a3 > 0) {
    const d3 = L(n, 3).dur, f = ss(seg(t, st(n, 3) + d3 * .35, st(n, 3) + d3 * .85));
    g.save(); g.globalAlpha *= a3; g.filter = `saturate(${1 - f}) brightness(${1 - .45 * f})`; car(960, 560, 420); g.restore();
    D.sparkle(g, 1180, 430, 40 * (1 - f) * a3);
    label(f < .5 ? 'ЖАҢЫ!' : 'КАДИМКИ', 960, 760, a3, 40);
    big(`${Math.max(1, Math.round(1 + 5 * f))} АЙ`, 960, 300, 70, a3);
  }
  // 4: hedonic adaptation
  const a4 = ap(t, st(n, 4));
  if (a4 > 0) { T.titleBar(g, 'ГЕДОНИКАЛЫК АДАПТАЦИЯ', 960, 480, { p: seg(t, st(n, 4), st(n, 4) + 1.2), size: 70, sub: 'АДАМ БААРЫНА КӨНӨТ' }); }
}

function s10(t) {
  const n = 10;
  // 0: yacht? jet? watch?
  const a0 = ap(t, st(n, 0)) * gone(t, st(n, 1) - .2, .5);
  if (a0 > 0) {
    const d0 = L(n, 0).dur;
    [(x, y) => yacht(x, y, 200), (x, y) => jet(x, y, 200), (x, y) => T.clockFace(g, x, y, 100, { h: 10, m: 10 })].forEach((fn, i) => {
      const a = ap(t, st(n, 0) + d0 * (.45 + i * .15), .5) * a0; if (a <= 0) return;
      g.save(); g.globalAlpha *= a; fn(480 + i * 480, 480); g.restore(); gt('?', 480 + i * 480, 720, 80, { alpha: a, font: 'Forum' });
    });
  }
  // 1-2: the balance — gold on the left, emerald on the right; the right side is heavier
  const ab = ap(t, st(n, 1)) * gone(t, st(n, 3) - .3, .5);
  if (ab > 0) {
    const d1 = L(n, 1).dur, tilt = .16 * ss(seg(t, st(n, 1) + d1 * .5, en(n, 1))), px = 960, py = 330, arm = 480;
    g.save(); g.globalAlpha *= ab;
    D.drawShape(g, [[px - 16, py], [px + 16, py], [px + 40, 860], [px - 40, 860]], { lw: 1.6 }); D.drawShape(g, D.rectPts(px - 160, 860, 320, 24), { lw: 1.6 });
    const lx = px - Math.cos(tilt) * arm, ly = py - Math.sin(tilt) * arm, rx = px + Math.cos(tilt) * arm, ry = py + Math.sin(tilt) * arm;
    D.gline(g, [[lx, ly], [rx, ry]], { w: 5 }); D.sparkle(g, px, py, 24);
    for (const [x, y, side] of [[lx, ly, 0], [rx, ry, 1]]) {
      D.gline(g, [[x, y], [x - 150, y + 260]], { w: 1.4 }); D.gline(g, [[x, y], [x + 150, y + 260]], { w: 1.4 });
      g.beginPath(); g.ellipse(x, y + 268, 175, 26, 0, 0, Math.PI); g.fillStyle = side ? '#0f2c23' : '#2a2014'; g.fill(); D.gline(g, D.arcPts(x, y + 262, 175, 0, Math.PI, 30, 32), { w: 2, color: side ? EML : null });
      if (!side) { yacht(x - 60, y + 225, 95); stack(x + 95, y + 255, 36, 6); diamond(x + 20, y + 190, 38, .4); }
      else {
        const NM = ['УБАКЫТ', 'ДЕН СООЛУК', 'ЖАКЫН АДАМДАР'];
        [() => glassIcon(x - 110, y + 190, 66, (t * .1) % 1, { color: EML }), () => D.drawShape(g, sc(ICON.heart, x, y + 190, 85), { color: EM, gold: false }), () => { person(x + 100, y + 205, 62, EML); person(x + 145, y + 222, 48, EM); }]
          .forEach((fn, i) => { const a = ap(t, st(n, 1) + d1 * (.5 + i * .13), .5); g.save(); g.globalAlpha *= a; fn(); g.restore(); iv(NM[i], x - 110 + i * 110, y + 340 + (i % 2) * 34, 22, { alpha: a, weight: 600, color: EML, track: 2 }); });
      }
    }
    g.restore();
    // 2: not for sale
    const a2 = ap(t, st(n, 2) + .3);
    if (a2 > 0) { g.save(); g.translate(rx + 40, ry - 30); g.rotate(-.12); const k = back(a2, 2); g.scale(k, k); g.strokeStyle = EML; g.lineWidth = 5; g.globalAlpha *= a2; g.strokeRect(-190, -50, 380, 100); iv('САТЫЛБАЙТ', 0, 16, 44, { color: EML, weight: 700, track: 8 }); g.restore(); }
  }
  // 3: the proverb
  const p3 = seg(t, st(n, 3) + .1, st(n, 3) + 1.4), o3 = seg(t, st(n, 4) - .2, st(n, 4) + .4);
  if (p3 > 0 && o3 < 1) {
    D.glow(g, 960, 470, 600, EM, .18 * p3);
    T.titleBar(g, 'ДЕН СООЛУК — ЗОР БАЙЛЫК', 960, 470, { p: p3, out: o3, size: 76, sub: 'ЭЛ МАКАЛЫ' });
  }
  // 4: like, subscribe, comment
  const a4 = ap(t, st(n, 4) + .2);
  if (a4 > 0) {
    const d4 = L(n, 4).dur;
    [['ЛАЙК', 0], ['ЖАЗЫЛЫҢЫЗ', .2]].forEach(([nm, f], i) => { const a = ap(t, st(n, 4) + d4 * f, .5) * gone(t, END + .5, .6); plaque(700 + i * 520, 420, 420, 110, a); iv(nm, 700 + i * 520, 436, 40, { alpha: a, weight: 700, color: C.gold2, track: 6 }); });
    const ac = ap(t, st(n, 4) + d4 * .45) * gone(t, END + .5, .6);
    plaque(960, 640, 1100, 130, ac); iv('СИЗ ҮЧҮН КЫМБАТЧЫЛЫК ДЕГЕН ЭМНЕ?', 960, 654, 38, { alpha: ac, weight: 600 });
  }
}

function endCard(t) {   // the lights go out until one emerald point remains
  const a = ap(t, END + .6, 1.2);
  if (a <= 0) return;
  T.titleBar(g, 'КЫМБАТЧЫЛЫК', 960, 470, { p: seg(t, END + .6, END + 2), out: seg(t, DUR - 1.6, DUR - .6), size: 110, sub: 'БАЙ ЖАШООНУН СЫРЛАРЫ' });
  const f = seg(t, DUR - .9, DUR);
  D.sparkle(g, 960, 700, 26 * a * (1 - f * .5), { color: EML });
  g.fillStyle = `rgba(0,0,0,${f})`; g.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- doors between halls
function doors(t) {
  for (const s of SCN) {
    if (s.n === 0) continue;
    const T0 = s.t0, close = seg(t, T0 - .55, T0), open = seg(t, T0 + .05, T0 + .95);
    const c = t < T0 ? eio(close) : 1 - eio(open);
    if (c <= 0) continue;
    const w = W / 2 * c;
    for (const sg of [-1, 1]) {
      const x0 = sg < 0 ? 0 : W - w;
      const gr = g.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, '#0a0806'); gr.addColorStop(.5, '#1c150d'); gr.addColorStop(1, '#0a0806');
      g.fillStyle = gr; g.fillRect(x0, 0, w, H);
      g.save(); g.beginPath(); g.rect(x0, 0, w, H); g.clip();
      const ex = sg < 0 ? w : W - w;   // the leaf's inner (seam) edge
      D.sunburst(g, ex, 540, { rays: 26, r0: 60, r1: 900, a0: sg < 0 ? Math.PI / 2 : -Math.PI / 2, a1: sg < 0 ? Math.PI * 1.5 : Math.PI / 2, mode: 'lines', w: 1.4, alpha: .5 });
      D.gline(g, D.rectPts(x0 + 30, 40, w - 60, H - 80), { w: 1.6, closed: true });
      D.chevrons(g, x0 + 40, x0 + w - 40, 120, { n: 8, h: 18, rows: 2 });
      D.chevrons(g, x0 + 40, x0 + w - 40, H - 170, { n: 8, h: 18, rows: 2 });
      g.restore();
      D.gline(g, [[ex, 0], [ex, H]], { w: 3, glow: .6 });
    }
    if (c > .9) D.glow(g, 960, 540, 300, '#ffcf7a', .3 * (c - .9) * 10);
  }
}

// ---------------------------------------------------------------- subtitles
function subtitles(t) {
  if (Q.get('subs') === '0') return;
  const i = LINES.findIndex(l => t >= l.t0 - .08 && t < l.t0 + l.dur + .35); if (i < 0) return;
  const l = LINES[i], nx = LINES[i + 1]; if (nx && t >= nx.t0 - .08) return;
  const lt = t - l.t0; let c = l.sub.findIndex(c => lt < c.t1 + .05); if (c < 0) c = l.sub.length - 1;
  T.subtitleCard(g, l.sub[c].text, { p: seg(t, l.t0 - .08, l.t0 + .22), out: seg(t, l.t0 + l.dur + .15, l.t0 + l.dur + .35), size: 38, maxW: 1700, cy: 990 });
}

// ---------------------------------------------------------------- frame
const HALLS = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
function sceneAt(t) { let k = 0; for (let i = 0; i < SCN.length; i++) if (t >= SCN[i].t0) k = i; return k; }
function frame(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
  let k = sceneAt(t); if (k < SCN.length - 1 && t >= SCN[k + 1].t0 - .55) k = k; // old scene shows until the doors meet
  const s = SCN[k];
  hall(t, k);
  // a slow push inside each hall
  const z = 1 + .03 * eio(seg(t, s.t0, s.t1));
  g.save(); g.translate(960, 500); g.scale(z, z); g.translate(-960, -500);
  HALLS[k](t);
  g.restore();
  chapterTag(t, s);
  if (k === SCN.length - 1) endCard(t);
  doors(t);
  chapterTitle(t, s);
  subtitles(t);
}
window.render = t => frame(t + FROM);
window.DUR = DUR - FROM;
window.EV = (() => {
  const ev = [];
  for (const l of LINES) ev.push({ t: l.t0, type: 'vo', id: l.id });
  for (const s of SCN) if (s.n > 0) ev.push({ t: s.t0 - .55, type: 'doors_close' }, { t: s.t0, type: 'thud' }, { t: s.t0 + .05, type: 'doors_open' }, { t: s.t0 + .6, type: 'title', n: s.n });
  ev.push({ t: .1, type: 'open' }, { t: st(0, 2) + .2, type: 'title', n: 0 }, { t: st(10, 3) + .1, type: 'proverb' }, { t: END + .6, type: 'end' });
  return ev;
})();
window.render(0); window.READY = true;
