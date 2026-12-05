// "Country facts that sound fake" — Lemo-Opuscar Risograph Print, 1080×1920 vertical, 24 fps (TREATMENT.md).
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
const TYEL = T0('moon'), TPINK = T0('nepal');

function title(s, x, y, size, col, align = 'center', track = -2) { text(s, x, y, `900 ${size}px ${TITLE}`, col, align, 'alphabetic', track); }
function cap(s, x, y, size, col, align = 'center', w = 700) { text(s, x, y, `${w} ${size}px ${SANS}`, col, align, 'alphabetic', 2); }
function roll(t, a, x, y, wpx, hpx, fn) { const p = eio(seg(t, a, a + .45)); if (p <= 0) return; g.save(); g.beginPath(); g.rect(x, y, wpx * p, hpx); g.clip(); fn(); g.restore(); }
// ───────── scenes ─────────
function clock(x, y, r, t, col = BLUE, face = PAPER, ph = 0) {   // a little clock: face, two hands
  circle(x, y, r, col); circle(x, y, r * .8, face);
  const a1 = t * .6 + ph, a2 = t * 4 + ph * 3; line([[x, y], [x + Math.sin(a1) * r * .45, y - Math.cos(a1) * r * .45]], r * .14, col); line([[x, y], [x + Math.sin(a2) * r * .65, y - Math.cos(a2) * r * .65]], r * .09, col);
}
function globe(x, y, r, col, land) {
  circle(x, y, r, col);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  [[-.3, -.35, .45, .3], [.25, -.1, .35, .5], [-.35, .35, .3, .25], [.45, .5, .2, .15]].forEach(([u, v, a, b], k) => ellipse(x + u * r, y + v * r, a * r, b * r, k * .7, land));
  for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x, y, Math.abs(k) * r * .3 + 1, r, 0, 0, TAU); g.lineWidth = 3; g.strokeStyle = 'rgb(0,0,0)'; g.globalAlpha = .35; g.stroke(); g.globalAlpha = 1; }
  g.restore();
}
const TAU = Math.PI * 2;
function sHook(t) {
  const a = T0('hook');
  clear(C(.16, 0, 0));
  roll(t, a, 0, 120, W, 420, () => { title('MORE TIME', W / 2, 270, 150, BLUE); title('ZONES?', W / 2, 410, 150, BLUE); });
  const ap = back(seg(t, a + .3, a + .8)), bp = back(seg(t, a + .7, a + 1.2));
  if (ap > 0) { g.save(); g.translate(300, 900); g.scale(ap, ap); clock(0, 0, 190, t); g.restore(); cap('FRANCE', 300, 1180, 56, BLUE, 'center', 800); }
  if (bp > 0) { g.save(); g.translate(780, 900); g.scale(bp, bp); clock(0, 0, 150, t, C(.5, 0, 0)); g.restore(); cap('RUSSIA', 780, 1180, 56, C(.5, 0, 0), 'center', 800); }
  if (t > a + 1.2) title('>', W / 2, 950, 140, BLUE);
}
function sZones(t) {
  const a = T0('zones'), t11 = Wd('zones', 'eleven'), tf = Wd('zones', 'france'), t12 = Wd('zones', 'twelve');
  clear(C(.16, 0, 0));
  // Russia: one long band, 11 clocks along it
  const rp = seg(t, a, t11 + .6);
  rrect(60, 560, 960 * eio(rp), 150, 30, C(.4, 0, 0)); cap('RUSSIA', 80, 530, 40, BLUE, 'left', 800);
  for (let k = 0; k < 11; k++) { const kp = back(seg(t, a + .2 + k * .09, a + .5 + k * .09)); if (kp > 0) { g.save(); g.translate(115 + k * 85, 635); g.scale(kp, kp); clock(0, 0, 34, t, BLUE, PAPER, k); g.restore(); } }
  if (t > t11 - .1) text('11', 1000, 530, `900 64px ${TITLE}`, BLUE, 'right');
  // France: a globe with its territories, 12 clocks around it
  const gp = back(seg(t, tf - .2, tf + .4));
  if (gp > 0) { g.save(); g.translate(540, 1110); g.scale(gp, gp); globe(0, 0, 210, C(.35, 0, 0), C(.7, 0, 0)); g.restore(); cap('FRANCE + ITS TERRITORIES', W / 2, 1490, 36, BLUE, 'center', 800);
    for (let k = 0; k < 12; k++) { const kp = back(seg(t, tf + .3 + k * .14, tf + .6 + k * .14)); if (kp <= 0) continue; const an = k / 12 * TAU - Math.PI / 2;
      g.save(); g.translate(540 + Math.cos(an) * 300, 1110 + Math.sin(an) * 300); g.scale(kp, kp); clock(0, 0, 38, t, BLUE, PAPER, k * 2); g.restore(); } }
  roll(t, a, 0, 120, W, 340, () => { title(t > t12 - .1 ? '12 BEATS 11' : 'TIME ZONES', W / 2, 330, 140, BLUE); });
}
function sLakes(t) {
  const a = T0('lakes'), tc = Wd('lakes', 'combined'), t60 = Wd('lakes', 'sixty');
  clear(C(.16, 0, 0));
  roll(t, a, 0, 120, W, 340, () => { title('CANADA', W / 2, 270, 150, BLUE); cap('VS THE REST OF THE WORLD', W / 2, 350, 40, BLUE, 'center', 800); });
  // two fields of lakes: Canada's dense, the rest of the world's sparser
  const field = (x0, n, seed, t0) => { for (let k = 0; k < n; k++) { const kp = back(seg(t, t0 + k * .025, t0 + .25 + k * .025)); if (kp <= 0) continue;
    const x = x0 + hash(seed + k * 1.3) * 400, y = 520 + hash(seed + k * 2.7) * 760, r = 14 + hash(seed + k * 4.1) * 24; ellipse(x, y, r * 1.5 * kp, r * kp, hash(k + seed) * 3, BLUE); } };
  rrect(50, 480, 470, 860, 30, PAPER); rrect(560, 480, 470, 860, 30, PAPER);
  field(85, 62, 3, a + .3); field(595, 40, 9, a + .6);
  cap('CANADA', 285, 1390, 44, BLUE, 'center', 800); cap('EVERYWHERE ELSE', 795, 1390, 44, BLUE, 'center', 800);
  if (t > t60 - .2) { const p = back(seg(t, t60 - .2, t60 + .3)); g.save(); g.translate(W / 2, 900); g.scale(p, p); circle(0, 0, 150, PAPER); circle(0, 0, 135, BLUE); text('≈60%', 0, 24, `900 76px ${TITLE}`, PAPER, 'center'); g.restore(); }
  else if (t > tc) text('>', W / 2, 930, `900 120px ${TITLE}`, BLUE, 'center');
}
// Australia, simplified outline from real coordinates (lon, lat); equirectangular at ~27°S so 1 unit of width = 4,000 km
const AUSLL = [[113.6,-22],[114.2,-26.5],[115,-29.5],[115,-33.5],[117.9,-35.1],[121,-33.8],[124,-33],[126,-32.3],[129,-31.6],[131.5,-31.5],[134,-32.5],[135.5,-34.8],[137.5,-33],[138,-35.5],[140,-37.5],[143.5,-38.8],[146.3,-39.1],[148,-37.8],[150,-37.4],[150.8,-34.5],[152.5,-32],[153.6,-28.2],[153,-25],[150.8,-22.5],[148.8,-20.2],[146,-18.5],[145.4,-15],[143.5,-14],[142.5,-10.7],[141.6,-12.8],[141.5,-16.5],[140,-17.7],[137.7,-16],[135.9,-14.5],[136.8,-12.2],[134,-11.9],[132.5,-11.4],[131,-12.2],[129.5,-14.9],[128,-15.5],[126,-14],[124.5,-16.4],[122.2,-17.9],[121,-19.6],[118.8,-20.3],[116.7,-20.6],[114.6,-21.8]];
const TASLL = [[144.6,-40.7],[148.3,-40.9],[148,-43.2],[146,-43.6],[144.7,-41.5]];
const ausXY = (ll, cx, cy, w) => ll.map(([lo, la]) => [cx + ((lo - 113.2) / 40.5 - .5) * w, cy + ((-la - 10.6) / 40.5 * 1.12 - .44) * w]);
function sMoon(t) {
  const a = T0('moon'), tm = Wd('moon', 'three'), t4 = Wd('moon', 'four');
  clear(C(.14, .14, 0));   // the yellow plate arrives
  roll(t, a, 0, 120, W, 340, () => { title('WIDER THAN', W / 2, 270, 140, BLUE); title('THE MOON', W / 2, 400, 140, BLUE); });
  const S = 820 / 4000, cy = 960, mr = 3500 / 2 * S;   // same scale for both: 4,000 km = 820 px
  const mp = back(seg(t, a + .4, a + .9));
  if (mp > 0) { circle(W / 2, cy, mr * mp, C(.3, .9, 0)); [[-.3, -.2, .2], [.25, .15, .14], [-.1, .35, .1], [.35, -.35, .09]].forEach(([u, v, r]) => circle(W / 2 + u * mr * mp, cy + v * mr * mp, r * mr * mp, C(.45, 1, 0))); }
  if (t > tm - .2) { const w = 3500 * S * eio(seg(t, tm - .2, tm + .5)); line([[W / 2 - mr, cy - mr - 30], [W / 2 - mr + w, cy - mr - 30]], 6, BLUE); cap('MOON ≈ 3,500 KM', W / 2, cy - mr - 52, 38, BLUE, 'center', 800); }
  const ap = eio(seg(t, t4 - .6, t4 + .3));
  if (ap > 0) { const w = 820; g.save(); g.globalAlpha = 1; const dy = (1 - ap) * 500;
    poly(ausXY(AUSLL, W / 2, cy + dy, w), C(1, .55, 0)); poly(ausXY(TASLL, W / 2, cy + dy, w), C(1, .55, 0)); g.restore();
    if (ap > .95) { line([[W / 2 - w / 2, cy + mr + 40], [W / 2 + w / 2, cy + mr + 40]], 6, BLUE); cap('AUSTRALIA ≈ 4,000 KM', W / 2, cy + mr + 92, 38, BLUE, 'center', 800); } }
}
function sVatican(t) {
  const a = T0('vatican'), tw = Wd('vatican', 'walk'), t15 = Wd('vatican', 'fifteen');
  clear(C(.14, .14, 0));
  roll(t, a, 0, 120, W, 340, () => { title('THE SMALLEST', W / 2, 270, 130, BLUE); title('COUNTRY', W / 2, 400, 130, BLUE); });
  // Rome as a big tinted disc, the Vatican a tiny walled shape inside
  const z = 1 + 2.2 * eio(seg(t, a + 1, a + 3)), cx = 540, cy = 930;
  g.save(); g.beginPath(); g.rect(40, 500, W - 80, 860); g.clip();
  circle(cx + 120 * z, cy + 60 * z, 360 * z, C(.3, .3, 0)); cap('ROME', cx + 260 * z, cy + 320 * z, 30 * Math.min(z, 1.6), BLUE, 'center', 800);
  for (let k = 0; k < 6; k++) line([[cx - 400 * z, cy + (k - 3) * 90 * z], [cx + 600 * z, cy + (k - 3) * 90 * z + 40 * z]], 6, C(.45, .45, 0));
  const vp = [[-.5, -.3], [.1, -.5], [.55, -.2], [.45, .35], [-.1, .5], [-.55, .2]].map(([u, v]) => [cx + u * 60 * z, cy + v * 60 * z]); poly(vp, BLUE);
  // the walk across: a figure dot with a dashed path
  if (t > tw - .2) { const wp = seg(t, tw, tw + 2.4), x = lerp(cx - 30 * z, cx + 30 * z, wp); line([[cx - 30 * z, cy], [x, cy]], 5, PAPER); circle(x, cy, 9, C(0, 1, 0)); }
  g.restore();
  cap('VATICAN CITY · 0.44 KM²', W / 2, 1420, 42, BLUE, 'center', 800);
  if (t > t15 - .2) { const p = back(seg(t, t15 - .2, t15 + .3)); g.save(); g.translate(860, 640); g.scale(p, p); circle(0, 0, 110, PAPER); clock(0, 0, 95, t, BLUE); g.restore(); cap('≈ 15 MIN', 860, 800, 44, BLUE, 'center', 800); }
}
function nepalFlag(x, y, s, p = 1) {   // two stacked pennants (crimson field with a blue border), white moon and sun; s = height
  const B = [[0, 0], [.75, .42], [.25, .42], [.75, 1], [0, 1]].map(([u, v]) => [x + u * s * .82, y + v * s * p + (1 - p) * s * .5]);
  poly(B, C(1, 0, 0)); const I = [[.04, .07], [.62, .39], [.16, .39], [.62, .955], [.04, .955]].map(([u, v]) => [x + u * s * .82, y + v * s * p + (1 - p) * s * .5]); poly(I, C(0, 0, 1));
  if (p > .95) { const mx = x + .17 * s, my = y + .3 * s; circle(mx, my, .085 * s, PAPER); circle(mx, my - .03 * s, .08 * s, C(0, 0, 1)); circle(mx, my + .03 * s, .05 * s, PAPER);
    const sx = x + .17 * s, sy = y + .73 * s; for (let k = 0; k < 12; k++) { const an = k / 12 * TAU; poly([[sx + Math.cos(an) * .1 * s, sy + Math.sin(an) * .1 * s], [sx + Math.cos(an + .26) * .06 * s, sy + Math.sin(an + .26) * .06 * s], [sx + Math.cos(an - .26) * .06 * s, sy + Math.sin(an - .26) * .06 * s]], PAPER); } circle(sx, sy, .06 * s, PAPER); }
}
function sNepal(t) {
  const a = T0('nepal'), tr = Wd('nepal', 'rectangle'), tt = Wd('nepal', 'triangles');
  clear(C(.1, .1, .12));   // the pink plate arrives
  roll(t, a, 0, 120, W, 340, () => { title('NOT A', W / 2, 270, 150, BLUE); title('RECTANGLE', W / 2, 400, 140, BLUE); });
  // a row of rectangles (every other flag), then Nepal's
  for (let k = 0; k < 5; k++) { const kp = back(seg(t, a + .2 + k * .1, a + .5 + k * .1)); if (kp <= 0) continue; g.save(); g.translate(130 + k * 205, 580); g.scale(kp, kp); rrect(-80, -50, 160, 100, 6, C(.35, .25, .2)); g.restore(); }
  if (t > tr - .3) { const p = eo(seg(t, tr - .3, tr + .5)); nepalFlag(330, 760, 600, p); }
  if (t > tt) { const p = seg(t, tt, tt + .6); line([[880, 820], [880, 1000]], 6, BLUE); line([[880, 1080], [880, 1300]], 6, BLUE); cap('1', 930, 930, 44, BLUE, 'left', 800); if (p > .5) cap('2', 930, 1210, 44, BLUE, 'left', 800); }
  cap('NEPAL', W / 2, 1440, 48, BLUE, 'center', 800);
}
function sSaudi(t) {
  const a = T0('saudi'), tn = Wd('saudi', 'no');
  clear(C(.08, .3, .1));
  roll(t, a, 0, 120, W, 340, () => { title(t > tn - .2 ? 'ZERO RIVERS' : 'SAUDI ARABIA', W / 2, 330, 130, BLUE); });
  // dunes
  for (let r = 0; r < 4; r++) { const y = 900 + r * 120, pts = [[-20, H]]; for (let x = -20; x <= W + 20; x += 30) pts.push([x, y + Math.sin(x * .006 + r * 1.7 + t * .2) * 50]); pts.push([W + 20, H]); poly(pts, C(.1 + r * .06, .6 + r * .1, .25 + r * .05)); }
  circle(820, 640, 110, C(0, 1, .2));
  // a river being drawn... then crossed out on "no"
  const rp = seg(t, a + .4, tn); if (rp > 0) { const pts = []; for (let k = 0; k <= 20 * rp; k++) { const u = k / 20; pts.push([lerp(120, 960, u), 1050 + Math.sin(u * 8) * 70]); } if (pts.length > 1) curve(pts, 22, C(1, 0, 0)); }
  if (t > tn) { const c = eo(seg(t, tn, tn + .4)); line([[300, 900], [lerp(300, 780, c), lerp(900, 1220, c)]], 26, C(0, 0, 1)); line([[780, 900], [lerp(780, 300, c), lerp(900, 1220, c)]], 26, C(0, 0, 1)); cap('NO PERMANENT RIVERS', W / 2, 1360, 44, BLUE, 'center', 800); }
}
function sEnd(t) {
  const a = T0('end');
  clear(C(0, .35, .6));
  g.save(); g.translate(540, 1050 - 40 * ss(seg(t, a, END + 2))); globe(0, 0, 330, C(.6, .2, 0), C(.2, .9, .5)); g.restore();
  roll(t, a, 0, 120, W, 420, () => { title('WHICH ONE', W / 2, 280, 130, BLUE); title('SURPRISED YOU?', W / 2, 410, 120, BLUE); });
  if (t > Wd('end', 'tell')) roll(t, Wd('end', 'tell'), 0, 440, W, 100, () => cap('TELL ME IN THE COMMENTS', W / 2, 510, 46, BLUE, 'center', 800));
}
const SH = [['hook', sHook], ['zones', sZones], ['lakes', sLakes], ['moon', sMoon], ['vatican', sVatican], ['nepal', sNepal], ['saudi', sSaudi], ['end', sEnd]];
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
  const k = shotAt(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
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
  for (let k = 0; k < 11; k++) ev.push({ t: T0('zones') + .2 + k * .09, type: 'tick' });
  for (let k = 0; k < 12; k++) ev.push({ t: Wd('zones', 'france') + .3 + k * .14, type: 'tick' });
  ev.push({ t: Wd('lakes', 'sixty') - .2, type: 'stamp' }, { t: Wd('moon', 'four') - .6, type: 'wind' }, { t: Wd('vatican', 'fifteen') - .2, type: 'stamp' });
  ev.push({ t: Wd('nepal', 'rectangle') - .3, type: 'wind' }, { t: Wd('saudi', 'no'), type: 'stamp' }, { t: Wd('saudi', 'no') + .1, type: 'clink' });
  return ev.sort((a, b) => a.t - b.t);
})();
window.render = t => frame(t);
window.render(0); window.READY = true;
