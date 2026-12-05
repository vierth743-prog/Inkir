// "What if you fell off Everest?" — Lemo-Opuscar Risograph Print, 1080×1920 vertical, 24 fps (TREATMENT.md).
// Plates as narrative: blue alone for the cold, thin air at the top; yellow arrives with speed (the needle climbs);
// pink arrives with the thicker, warmer air lower down; all three overprint on the closing sunrise. Every cut lands on a voice line.
import { makeRiso } from './engine/riso.js';
import { W, H, plate, g, clear, rect, rrect, line, curve, circle, ellipse, poly, text, layer, ring } from './engine/draw.js';
import { clamp, lerp, seg, ss, eio, eo, back, hash } from '/core/lib.js';
const out = document.getElementById('c');
const print = makeRiso(out, W, H);
const Q = new URLSearchParams(location.search);
await Promise.all(['900 100px "Inter Tight"', '800 100px "Inter Tight"', '600 40px Jost', '700 40px Jost', '800 40px Jost'].map(f => document.fonts.load(f, 'WHAT IF YOU FELL abcdefghijklmnopqrstuvwxyz 0123456789,.?/°+≈↓')));
const TL = await (await fetch('timeline.json')).json();
const LN = {}; TL.lines.forEach((l, i) => { LN[l.id] = { ...l, i }; });
const T0 = id => LN[id].t0, Wd = (id, w) => LN[id].t0 + (LN[id].words[w] ?? 0), T1 = id => LN[id].t0 + LN[id].dur;
const DUR = TL.dur, END = TL.end;
const TITLE = '"Inter Tight"', SANS = 'Jost';
const C = (b = 0, y = 0, p = 0) => [b, y, p];
const PAPER = C(0, 0, 0), BLUE = C(1, 0, 0);
const TYEL = T0('speed'), TPINK = T0('thick');
let NOW = 0;   // before the yellow plate arrives, suits print as a blue tint
const SUIT = (alt) => NOW < TYEL ? (alt ? C(.75, 0, 0) : C(.45, 0, 0)) : alt ? C(0, 1, .4) : C(0, .8, .9);

// ───────── shapes ─────────
function mountain(cx, by, h, w, o = {}) {
  const top = [cx, by - h], L = [cx - w / 2, by], R = [cx + w / 2, by], ridge = [cx + w * .07, by - h * .55], mid = [cx - w * .12, by - h * .48];
  const lit = o.lit || C(.45, 0, 0), dark = o.dark || BLUE;
  poly([L, mid, top, ridge, [cx + w * .02, by]], lit);
  poly([top, ridge, [cx + w * .02, by], R, [cx + w * .3, by - h * .32]], dark);
  if (o.snow === false) return;
  const s = o.snowLine ?? .33, P = (u, v) => [lerp(top[0], u, v), lerp(top[1], by, v)], sn = [top], n = 9;
  for (let k = 0; k <= n; k++) { const u = lerp(L[0] + w * .2, R[0] - w * .14, k / n); sn.push(P(u, s * (k % 2 ? .62 : 1) * (1 - .25 * Math.abs(k / n - .5)))); }
  poly(sn, o.snowCol || PAPER);
  poly([top, ...sn.slice(Math.ceil(n * .55) + 1)], o.snowShadeCol || C(.15, 0, 0));
}
function range(by, h, x0, x1, col, seed = 1) { const pts = [[x0, by]]; for (let k = 0; k <= 12; k++) { const x = lerp(x0, x1, k / 12); pts.push([x, by - h * (.35 + .65 * hash(seed + k * 3.1))]); } pts.push([x1, by]); poly(pts, col); }
// a skydiver, belly-down, seen from the side-front: arms and legs spread (a friendly, toy-like figure)
function faller(x, y, s, o = {}) {
  const suit = o.suit || SUIT(), dark = BLUE, wob = o.wob || 0;
  g.save(); g.translate(x, y); g.rotate(Math.sin(wob) * .08); g.scale(s, s);
  line([[-18, 10], [-60, 52 + Math.sin(wob * 1.3) * 6]], 16, dark); line([[18, 10], [60, 52 - Math.sin(wob * 1.3) * 6]], 16, dark);   // legs
  line([[-20, -26], [-70, -58 - Math.sin(wob) * 6]], 13, suit); line([[20, -26], [70, -58 + Math.sin(wob) * 6]], 13, suit);         // arms
  rrect(-24, -40, 48, 62, 16, suit); rrect(-18, -34, 36, 22, 8, dark);                                                             // body, pack
  circle(0, -58, 17, suit); rrect(-11, -64, 22, 10, 5, PAPER);                                                                     // helmet, goggles
  g.restore();
}
function climber(x, y, s, o = {}) {
  const suit = o.suit || SUIT(), dark = BLUE, st = o.step || 0;
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  line([[0, -60], [-14 + Math.sin(st) * 10, 0]], 16, dark); line([[0, -60], [14 - Math.sin(st) * 10, 0]], 16, dark);
  rrect(-20, -118, 40, 64, 14, suit); rrect(-30, -112, 16, 44, 6, dark);
  circle(4, -134, 15, suit); circle(8, -134, 9, PAPER);
  line([[10, -100], [34, -76]], 10, suit);
  g.restore();
}
function eiffel(x, by, h, col, wr = .56) {   // a little Eiffel Tower, base centre (x, by), height h
  const w = h * wr;
  poly([[x - w / 2, by], [x - w * .1, by - h * .62], [x - w * .04, by - h * .97], [x, by - h], [x + w * .04, by - h * .97], [x + w * .1, by - h * .62], [x + w / 2, by]], col);
  g.beginPath(); g.ellipse(x, by, w * .26, h * .2, 0, Math.PI, 0); g.closePath(); g.fillStyle = 'rgb(0,0,0)'; g.fill();   // the arch
  rect(x - w * .3, by - h * .32, w * .6, h * .05, col); rect(x - w * .16, by - h * .64, w * .32, h * .04, col);
}
function speedlines(x, y, n, len, t, col, sp = 1) { for (let k = 0; k < n; k++) { const ph = (t * 3 * sp + hash(k * 7.3)) % 1, xx = x + (hash(k * 3.1) - .5) * 200; line([[xx, y - 120 + ph * 360], [xx, y - 120 + ph * 360 - len]], 5, col); } }
// a speedometer: 0..350 km/h over a 240° arc; v is the needle value
function gauge(cx, cy, r, v, o = {}) {
  const a0 = Math.PI * .83, span = Math.PI * 1.34, A = q => a0 + span * clamp(q / 350);
  g.beginPath(); g.arc(cx, cy, r, a0, a0 + span); g.lineWidth = 26; g.strokeStyle = 'rgb(76,0,0)'; g.lineCap = 'butt'; g.stroke();
  if (o.mark != null) { g.beginPath(); g.arc(cx, cy, r, A(o.mark - 4), A(o.mark + 4)); g.strokeStyle = 'rgb(0,0,255)'; g.stroke(); }
  g.beginPath(); g.arc(cx, cy, r, a0, A(v)); g.strokeStyle = o.fillCol || 'rgb(255,0,0)'; g.stroke();
  for (let q = 0; q <= 350; q += 50) { const a = A(q), c = Math.cos(a), s = Math.sin(a); line([[cx + c * (r - 40), cy + s * (r - 40)], [cx + c * (r - 64), cy + s * (r - 64)]], 6, BLUE, 'butt');
    text(String(q), cx + c * (r - 100), cy + s * (r - 100) + 12, `700 32px ${SANS}`, BLUE, 'center'); }
  const a = A(v); line([[cx, cy], [cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30)]], 12, BLUE); circle(cx, cy, 24, BLUE);
}
function title(s, x, y, size, col, align = 'center', track = -2) { text(s, x, y, `900 ${size}px ${TITLE}`, col, align, 'alphabetic', track); }
function cap(s, x, y, size, col, align = 'center', w = 700) { text(s, x, y, `${w} ${size}px ${SANS}`, col, align, 'alphabetic', 2); }
function roll(t, a, x, y, wpx, hpx, fn) { const p = eio(seg(t, a, a + .45)); if (p <= 0) return; g.save(); g.beginPath(); g.rect(x, y, wpx * p, hpx); g.clip(); fn(); g.restore(); }

// ───────── scenes ─────────
function sHook(t) {
  const a = T0('hook'), k = 1 + .08 * ss(seg(t, a, T1('hook') + .5));
  clear(C(.16, 0, 0));
  g.setTransform(k, 0, 0, k, W / 2 * (1 - k), 640 * (1 - k));
  range(1180, 260, -100, 1180, C(.3, 0, 0), 3);
  mountain(540, 1500, 900, 1300, {});
  rect(-100, 1500, 1300, 500, BLUE);
  layer(() => climber(540, 602, .9, { step: 0, rot: Math.sin(t * 5) * .06 * seg(t, a + 1.2, a + 1.6) }), 4);   // a wobble on "fell"
  g.setTransform(1, 0, 0, 1, 0, 0);
  roll(t, a, 0, 120, W, 340, () => { title('WHAT IF YOU', W / 2, 230, 116, BLUE); title('FELL OFF', W / 2, 345, 116, BLUE); });
  if (t > a + 1.4) roll(t, a + 1.4, 0, 355, W, 130, () => title('EVEREST?', W / 2, 460, 116, C(1, 0, 0)));
}
function sDrop(t) {
  const a = T0('drop'), t3 = Wd('drop', 'three'), t10 = Wd('drop', 'ten');
  clear(C(.16, 0, 0));
  const top = 560, base = 1400, KM = (base - top) / 3.3;   // the East (Kangshung) Face: ~3.3 km from summit to glacier
  // the face, seen side-on: steep, jagged, falling to the glacier on the right
  const edge = [[150, top]]; for (let k = 1; k <= 12; k++) { const v = k / 12; edge.push([150 + 470 * Math.pow(v, 1.6) + (k % 2 ? 26 : -8) * (1 - v * .5), top + (base - top) * v]); }
  poly([[-40, base], [-40, top + 120], [60, top + 40], ...edge, [660, base]], C(.5, 0, 0));
  poly([[-40, top + 120], [60, top + 40], [150, top], [210, top + 110], [150, top + 150], [100, top + 230], [30, top + 190], [-40, top + 260]], PAPER);
  poly([[150, top], [210, top + 110], [150, top + 150], [180, top + 60]], C(.15, 0, 0));
  for (let k = 0; k < 5; k++) line([[edge[3 + k * 2][0] - 40, edge[3 + k * 2][1]], [edge[4 + k * 2][0] - 120, edge[4 + k * 2][1] + 40]], 6, C(.7, 0, 0));
  rect(-40, base, W + 80, H - base, BLUE); poly([[560, base], [1120, base - 30], [1120, base]], C(.3, 0, 0)); cap('GLACIER', 860, base + 70, 34, PAPER, 'center', 800);
  climber(150, top + 2, .55);
  // the height bracket
  const bp = eo(seg(t, t3 - .2, t3 + .6)); if (bp > 0) { const x = 730; line([[x, top], [x, lerp(top, base, bp)]], 6, BLUE); line([[x - 20, top], [x + 20, top]], 6, BLUE);
    if (bp >= 1) line([[x - 20, base], [x + 20, base]], 6, BLUE); }
  if (t > t3 - .2) roll(t, t3 - .2, 0, 120, W, 300, () => { title('≈ 3 KM', W / 2, 300, 170, BLUE); cap('STRAIGHT DOWN THE EAST FACE', W / 2, 380, 36, BLUE, 'center', 800); });
  else roll(t, a, 0, 120, W, 300, () => { title('THE EAST', W / 2, 260, 120, BLUE); title('FACE', W / 2, 380, 120, BLUE); });
  // ten Eiffel Towers, stacked one by one (330 m each)
  if (t > t10 - .3) for (let k = 0; k < 10; k++) { const kp = back(seg(t, t10 - .3 + k * .12, t10 - .05 + k * .12)); if (kp <= 0) continue;
    const h = .33 * KM, by = base - k * h; g.save(); g.translate(880, by); g.scale(kp, kp); eiffel(0, 0, h, BLUE, .95); g.restore(); }
  if (t > t10 + 1.2) { const n = Math.min(10, Math.floor((t - t10 + .3) / .12)); rrect(680, 450, 360, 80, 14, PAPER); cap(`${n} × EIFFEL TOWER`, 860, 504, 38, BLUE, 'center', 800); }
}
// air: sea level vs. summit, then "less drag"
function sThin(t) {
  const a = T0('thin'), t3 = Wd('thin', 'third'), tl = Wd('thin', 'less');
  clear(C(.16, 0, 0));
  if (t < tl) roll(t, a, 0, 120, W, 300, () => title('THIN AIR', W / 2, 330, 160, BLUE));
  else roll(t, tl, 0, 120, W, 300, () => { title('LESS AIR =', W / 2, 270, 120, BLUE); title('LESS DRAG', W / 2, 390, 120, BLUE); });
  const boxes = [[290, 'SEA LEVEL', 36], [790, 'SUMMIT', 12]];
  boxes.forEach(([x, lab, n], j) => { const ap = back(seg(t, a + .3 + j * .4, a + .8 + j * .4)); if (ap <= 0) return;
    const bw = 380 * ap, bh = 520 * ap, y = 980; rrect(x - bw / 2 - 12, y - bh / 2 - 12, bw + 24, bh + 24, 28, C(.4, 0, 0)); rrect(x - bw / 2, y - bh / 2, bw, bh, 20, PAPER);
    const show = j === 0 ? n : Math.round(lerp(36, 12, eio(seg(t, t3 - .4, t3 + .6)))), dp = seg(t, tl - .1, tl + .5);
    if (dp > 0) { faller(x, y - 90, 1.1 * ap, { wob: t * 3 }); const L = (j ? 70 : 200) * eo(dp), xs = j ? [x] : [x - 80, x, x + 80];
      xs.forEach(xx => { line([[xx, y + 230], [xx, y + 230 - L]], 14, BLUE); poly([[xx - 24, y + 230 - L], [xx + 24, y + 230 - L], [xx, y + 230 - L - 36]], BLUE); });
      cap(j ? 'LITTLE DRAG' : 'LOTS OF DRAG', x, y - 200, 34, BLUE, 'center', 800); return cap(lab, x, y + bh / 2 + 66, 40, BLUE, 'center', 800); }
    for (let k = 0; k < show; k++) { const px = x + (hash(k * 1.7) - .5) * (bw - 60) + Math.sin(t * 2.3 + k) * 10, py = y + (hash(k * 2.9 + 4) - .5) * (bh - 60) + Math.cos(t * 1.9 + k * 1.3) * 10; circle(px, py, 18 * ap, BLUE); }
    cap(lab, x, y + bh / 2 + 66, 40, BLUE, 'center', 800); });
  if (t > t3 - .2) roll(t, t3 - .2, 0, 520, W, 120, () => title('≈ 1/3 AS DENSE', W / 2, 600, 80, BLUE));
}
function sSpeed(t) {
  const a = T0('speed'), tp = Wd('speed', 'past'), ts = Wd('speed', 'skydiver'), t3 = Wd('speed', 'three');
  clear(C(.16, .12, 0));   // the yellow plate arrives: the fall heats up
  speedlines(W / 2, 1100, 18, 140, t, C(.35, .3, 0), 1.6);
  // needle: up to 200 on "past", holds at the skydiver mark, then on past 300
  const v = t < ts ? 200 * eio(seg(t, a, tp + .9)) : 200 + 125 * eio(seg(t, t3 - .4, t3 + 1));
  gauge(W / 2, 960, 330, v + Math.sin(t * 40) * 1.5, { mark: t > ts - .2 ? 200 : null, fillCol: 'rgb(255,255,0)' });
  text(String(Math.round(v)), W / 2, 1140, `900 120px ${TITLE}`, BLUE, 'center'); cap('KM/H', W / 2, 1200, 36, BLUE, 'center', 800);
  if (t > ts - .2) { const sp = back(seg(t, ts - .2, ts + .3)); g.save(); g.translate(250, 1330); g.scale(sp, sp); rrect(-150, -46, 300, 92, 18, C(0, 1, 0)); cap('SKYDIVER: 200', 0, 14, 38, BLUE, 'center', 800); g.restore(); }
  layer(() => faller(W / 2 + 330, 1300 + Math.sin(t * 2) * 12, .9, { wob: t * 3 }), 4);
  if (t > t3 - .2) roll(t, t3 - .2, 0, 120, W, 340, () => { title('300+ KM/H', W / 2, 300, 150, BLUE); cap('THAT IS ABOUT 190 MPH', W / 2, 380, 40, BLUE, 'center', 800); });
  else roll(t, a, 0, 120, W, 300, () => { title('FASTER', W / 2, 260, 120, BLUE); title('AND FASTER', W / 2, 380, 120, BLUE); });
}
function sTime(t) {
  const a = T0('time'), t15 = Wd('time', 'fifteen'), tw = Wd('time', 'whole'), t45 = Wd('time', 'forty');
  clear(C(.16, .12, 0));
  // a stopwatch runs fast: to 15 s on "fifteen", then on to 45 s on "forty-five"
  const sec = t < tw ? 15 * eio(seg(t, a, t15 + .5)) : 15 + 30 * eio(seg(t, tw, t45 + .6)), x = 600, y = 900, r = 270;
  rrect(x - 40, y - r - 80, 80, 60, 12, BLUE); circle(x, y, r + 22, BLUE); circle(x, y, r, PAPER);
  g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sec / 60); g.closePath(); g.fillStyle = 'rgb(0,255,0)'; g.fill();
  for (let k = 0; k < 12; k++) { const an = k / 12 * Math.PI * 2 - Math.PI / 2; line([[x + Math.cos(an) * (r - 10), y + Math.sin(an) * (r - 10)], [x + Math.cos(an) * (r - 46), y + Math.sin(an) * (r - 46)]], 8, BLUE, 'butt'); }
  const an = -Math.PI / 2 + Math.PI * 2 * sec / 60; line([[x, y], [x + Math.cos(an) * (r - 30), y + Math.sin(an) * (r - 30)]], 12, BLUE); circle(x, y, 22, BLUE);
  // the fall column on the left: the figure goes down as the clock runs (fraction of 3.3 km)
  const top = 600, bot = 1360, frac = sec < 15 ? .25 * (sec / 15) ** 2 : .25 + .75 * (sec - 15) / 30;
  rect(120, top, 10, bot - top, C(.5, 0, 0)); rect(120, top, 10, (bot - top) * frac, BLUE);
  cap('TOP', 160, top + 12, 30, BLUE, 'left', 800); cap('GLACIER', 160, bot + 12, 30, BLUE, 'left', 800);
  layer(() => faller(125, top + (bot - top) * frac, .55, { wob: t * 3 }), 4);
  const s = Math.round(sec); roll(t, a, 0, 120, W, 320, () => title(`${s} S`, W / 2, 330, 190, BLUE));
  if (t > t15 && t < tw + .2) cap('TO REACH TOP SPEED', W / 2, 420, 40, BLUE, 'center', 800);
  if (t > t45) cap('THE WHOLE FALL', W / 2, 420, 40, BLUE, 'center', 800);
}
function sThick(t) {
  const a = T0('thick'), tt = Wd('thick', 'thicker'), t20 = Wd('thick', 'twenty'), tsl = Wd('thick', 'slows'), t270 = Wd('thick', 'seventy');
  clear(C(.12, 0, .14));   // the pink plate arrives: warmer air
  // air layers: denser (more dots, more pink) lower down
  for (let r = 0; r < 6; r++) { const y = 620 + r * 130; rect(0, y, W, 130, C(.12, 0, .1 + r * .08)); const n = 3 + r * 3;
    for (let k = 0; k < n; k++) circle(((hash(r * 9 + k) * W + t * 40 * (1 + r * .2)) % (W + 40)) - 20, y + 30 + hash(k * 5 + r) * 70, 12, C(.4, 0, .3 + r * .08)); }
  // the falling figure (it stays in frame; the layers stream up past it)
  layer(() => faller(560, 900 + Math.sin(t * 2) * 10, 1, { wob: t * 3 }), 4);
  const dp = seg(t, tsl - .2, tsl + .6); if (dp > 0) for (let k = 0; k < 3; k++) { const x = 470 + k * 90; line([[x, 1080], [x, 1080 - 90 * dp]], 12, BLUE); poly([[x - 22, 1080 - 90 * dp], [x + 22, 1080 - 90 * dp], [x, 1080 - 90 * dp - 34]], BLUE); }
  // thermometer, left
  const th = eio(seg(t, t20 - .3, t20 + 1.2)), tx = 130, ty0 = 680, ty1 = 1260;
  rrect(tx - 30, ty0, 60, ty1 - ty0, 30, PAPER); circle(tx, ty1 + 20, 56, PAPER); circle(tx, ty1 + 20, 40, C(0, 0, 1)); rect(tx - 14, lerp(ty1 - 120, ty0 + 160, th), 28, ty1 - lerp(ty1 - 120, ty0 + 160, th) + 20, C(0, 0, 1));
  if (t > t20) cap('+20 °C', tx + 60, ty0 + 160, 40, BLUE, 'left', 800);
  // speed readout, right
  const v = t < tsl ? 325 : lerp(325, 270, eio(seg(t, tsl, t270 + .6)));
  rrect(740, 1150, 300, 150, 20, PAPER); text(String(Math.round(v)), 890, 1250, `900 90px ${TITLE}`, BLUE, 'center'); cap('KM/H', 890, 1290, 28, BLUE, 'center', 800);
  if (t < tsl) roll(t, a, 0, 120, W, 340, () => { title('THICKER,', W / 2, 270, 130, BLUE); title('WARMER AIR', W / 2, 400, 120, BLUE); });
  else roll(t, tsl, 0, 120, W, 340, () => { title('SLOWS YOU', W / 2, 270, 130, BLUE); title('TO ≈ 270', W / 2, 400, 130, BLUE); });
}
function sReal(t) {
  const a = T0('real'), tsh = Wd('real', 'sheer'), tsl = Wd('real', 'slide'), tr = Wd('real', 'clip');
  clear(C(.12, 0, .2));
  // a true-to-life profile: steep slopes, not a wall
  const slope = [[-40, 1420], [-40, 1300], [180, 1180], [330, 1010], [470, 900], [600, 760], [720, 640], [800, 600], [900, 660], [1120, 820], [1120, 1420]];
  const SY = x => { for (let i = 2; i < 8; i++) { const [x0, y0] = slope[i], [x1, y1] = slope[i + 1]; if (x <= x1) return lerp(y0, y1, (x - x0) / (x1 - x0)); } return 600; };
  poly(slope, C(.5, 0, 0)); poly([[600, 760], [720, 640], [800, 600], [900, 660], [960, 720], [820, 700], [700, 760], [560, 820]], PAPER);
  rect(-40, 1420, W + 80, H - 1420, BLUE);
  // first: the wall we imagined, crossed out
  const xp = seg(t, a, tsh + .8), gone = 1 - seg(t, tsh + 1.4, tsh + 2);
  if (gone > 0 && xp > 0) { g.globalAlpha = gone; rect(130, 600, 40, 820, C(0, 0, 1)); const c = eo(seg(t, tsh, tsh + .5)); line([[60, 820], [lerp(60, 240, c), lerp(820, 1000, c)]], 18, BLUE); line([[240, 820], [lerp(240, 60, c), lerp(820, 1000, c)]], 18, BLUE); g.globalAlpha = 1; }
  // fixed rope along the ridge, with anchors; climbers clipped in
  const rp = eo(seg(t, tr - .4, tr + 1)); if (rp > 0) { const pts = [200, 330, 460, 590, 720].map(x => [x, SY(x) - 40]), n = Math.max(2, Math.ceil(pts.length * rp));
    line(pts.slice(0, n), 8, C(0, 0, 1)); pts.slice(0, n).forEach(([x, y]) => { line([[x, y], [x, y + 40]], 6, BLUE); circle(x, y, 13, BLUE); }); }
  layer(() => { const cx1 = 400 + 20 * ss(seg(t, a, a + 12)), cx2 = 270 + 20 * ss(seg(t, a, a + 12)); climber(cx1, SY(cx1) + 4, .8, { step: t * 4 }); climber(cx2, SY(cx2) + 4, .8, { step: t * 4 + 1.3, suit: SUIT(1) });
    if (rp > .5) { line([[cx1 + 4, SY(cx1) - 70], [cx1 + 4, SY(cx1) - 40]], 4, BLUE); line([[cx2 + 4, SY(cx2) - 70], [cx2 + 4, SY(cx2) - 40]], 4, BLUE); } }, 4);
  if (t < tsl) roll(t, a, 0, 120, W, 340, () => { title('NOT A', W / 2, 270, 130, BLUE); title('SHEER CLIFF', W / 2, 400, 120, BLUE); });
  else if (t < tr - .3) roll(t, tsl, 0, 120, W, 340, () => { title('A FALL IS', W / 2, 270, 130, BLUE); title('A LONG SLIDE', W / 2, 400, 120, BLUE); });
  else roll(t, tr - .3, 0, 120, W, 340, () => { title('SO: CLIP IN', W / 2, 270, 130, BLUE); title('FIXED ROPES', W / 2, 400, 120, C(0, 0, 1)); });
}
function sEnd(t) {
  const a = T0('end');
  clear(C(0, .35, .6));
  circle(540, 880 - 60 * ss(seg(t, a, END + 2)), 220, C(0, 1, .2));
  range(1150, 300, -50, 1130, C(.4, .2, .5), 21);
  mountain(540, 1600, 950, 1300, { lit: C(.5, .2, .3), dark: C(1, .2, .5), snowCol: C(0, .25, .15), snowShadeCol: C(.15, .2, .4) });
  rect(0, 1600, W, 320, C(1, .3, .6));
  roll(t, a, 0, 120, W, 420, () => { title('WOULD YOU', W / 2, 280, 130, BLUE); title('CLIMB IT?', W / 2, 410, 130, BLUE); });
  if (t > Wd('end', 'tell')) roll(t, Wd('end', 'tell'), 0, 440, W, 100, () => cap('TELL ME IN THE COMMENTS', W / 2, 510, 46, BLUE, 'center', 800));
}
const SH = [['hook', sHook], ['drop', sDrop], ['thin', sThin], ['speed', sSpeed], ['time', sTime], ['thick', sThick], ['real', sReal], ['end', sEnd]];
const shotAt = t => { let k = 0; SH.forEach(([id], i) => { if (t >= T0(id) - .02 && i > 0) k = i; }); return k; };

// ───────── subtitles: a paper-white knockout strip, text on the blue plate ─────────
function wrap(s, maxW) { const ws = s.split(' '), o = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { o.push(cur); cur = w; } else cur = tt; } if (cur) o.push(cur); return o; }
function subs(t) {
  if (Q.get('subs') === '0') return;
  const l = TL.lines.find((x, i) => t >= x.t0 && t < Math.min(x.t0 + x.dur + .5, (TL.lines[i + 1]?.t0 ?? 1e9) - .05)); if (!l) return;
  const sents = l.sub.match(/[^.!?]+[.!?]*/g).map(s => s.trim()).filter(Boolean), lens = sents.map(s => s.length), tot = lens.reduce((a, b) => a + b, 0);
  let acc = 0, k = 0; const f = (t - l.t0) / l.dur; for (; k < sents.length - 1; k++) { acc += lens[k] / tot; if (f < acc) break; }
  g.font = `600 44px ${SANS}`; const ls = wrap(sents[k], 900), lh = 56, h = ls.length * lh + 36, y = 1600 - h / 2;
  const w = Math.max(...ls.map(s => g.measureText(s).width)) + 60;
  rrect(W / 2 - w / 2, y, w, h, 14, PAPER);
  ls.forEach((s, i) => text(s, W / 2, y + 52 + i * lh, `600 44px ${SANS}`, BLUE, 'center'));
}

// ───────── print ─────────
function regist(t) {
  const st = shotAt(t) * 10 + 1, off = [[0, 0], [3, -2], [-3, 2.5]].map((b, i) => [b[0] + (hash(st * 3 + i) - .5) * (i ? 3 : 1), b[1] + (hash(st * 7 + i + 50) - .5) * (i ? 3 : 1)]);
  for (const [id] of SH) { const x = t - T0(id); if (x < 0 || x > .5) continue; const e = Math.exp(-x * 11) * Math.cos(x * 34);
    for (let i = 0; i < 3; i++) { const a = hash(T0(id) * 13 + i * 5) * 6.283; off[i][0] += Math.cos(a) * 10 * e; off[i][1] += Math.sin(a) * 10 * e; } }
  return off;
}
function frame(t) {
  NOW = t; const k = shotAt(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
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
  ev.push({ t: T0('hook') + 1.2, type: 'wind' }, { t: Wd('drop', 'three') - .2, type: 'stamp' });
  for (let k = 0; k < 10; k++) ev.push({ t: Wd('drop', 'ten') - .3 + k * .12, type: 'tick' });
  ev.push({ t: Wd('thin', 'third'), type: 'breath' }, { t: T0('speed') + .2, type: 'wind' }, { t: Wd('speed', 'three') - .4, type: 'wind' }, { t: Wd('speed', 'skydiver'), type: 'stamp' });
  for (let k = 0; k < 10; k++) ev.push({ t: T0('time') + .2 + k * .5, type: 'tick' });
  ev.push({ t: Wd('thick', 'slows'), type: 'wind' }, { t: Wd('thick', 'twenty'), type: 'stamp' }, { t: Wd('real', 'sheer') + .1, type: 'stamp' }, { t: Wd('real', 'clip'), type: 'clink' });
  return ev.sort((a, b) => a.t - b.t);
})();
window.render = t => frame(t);
window.render(0); window.READY = true;
