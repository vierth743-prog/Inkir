// "5 Facts About Japan That Sound Fake" · Lemo-Opuscar Ukiyo-e, vertical 1080×1920 (TREATMENT.md).
// Six woodblock sheets on one handscroll: each fact is a print that inks itself block by block, then one small action plays.
import { clamp, lerp, seg, ss, eio, eo, hash, mulberry, TAU } from '/core/lib.js';
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, stampFn, drawSeal, cartouche, rgba, mix, bokashi, kasumi, carve, wob, line, fillPath, poly, printTex } from './print.js';
import { mountain, pine } from './nature.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const QS = new URLSearchParams(location.search), FROM = +(QS.get('from') || 0), NOSUB = QS.has('nosub');
const TLJ = await fetch('timeline.json').then(r => r.json());
await document.fonts.load('400 60px Yuji', '日本五つの事実島々電車遅延証明書金剛組創業年自販機四角い西瓜真駅問一二三四五七八');
await Promise.all(['500 40px Shippori', '700 40px Shippori', '800 40px Shippori'].map(f => document.fonts.load(f, 'Aa0123456789')));
buildTextures();
const LN = Object.fromEntries(TLJ.lines.map(l => [l.id, l]));
const T0 = id => LN[id].t0, T1 = id => LN[id].t0 + LN[id].dur, WT = (id, w) => LN[id].t0 + (LN[id].words[w.toLowerCase()] ?? 0);
const DUR = TLJ.dur, END = TLJ.end;
const q12 = t => Math.floor(t * 12) / 12, q8 = t => Math.floor(t * 8) / 8;   // nature steps on 12s / 8s, camera on ones

// ---------- block cache: each colour group is its own canvas, inked once, stamped with a small misregistration ----------
const cache = new Map();
function block(key, draw, o = {}) {
  if (cache.has(key)) return cache.get(key);
  const c = mk(), x = c.getContext('2d'); draw(x);
  const hk = hash(key.length * 3.1 + key.charCodeAt(1));
  inkify(c, { speck: o.speck ?? .3, grain: o.grain ?? 0, gx: hk * 300 - 150, baren: o.baren ?? .25, bx: (hk - .5) * 200, by: (hash(hk) - .5) * 300 });
  cache.set(key, c); return c;
}
const REG = [[0, 0], [2.2, -1.3], [-1.8, 1.9], [1.5, 2.2], [-2, -1.5]], SHIFT = [[4, -5], [-6, 4], [5, 5], [-5, -4], [6, -3]];
function stamp(dst, key, draw, rev, k, o) { stampLayer(dst, block(key, draw, o), rev, REG[k % 5], SHIFT[k % 5]); }
const REV = (t, a) => clamp((t - a) / .32);

// ---------- printed type: a horizontal cartouche (cream slip, thick + thin border, red seal at the left) ----------
function slip(x, cx, cy, lines, p, o = {}) {
  if (p <= 0) return;
  x.save(); const e = ss(clamp(p / .6)); x.globalAlpha = e; x.translate(0, (1 - e) * -18);
  let w = 0; const H0 = lines.map(([s, size, wt]) => { x.font = `${wt || 700} ${size}px Shippori`; w = Math.max(w, x.measureText(s).width); return size * 1.22; });
  const pad = o.pad ?? 34, seal = o.seal ? 70 : 0, h = H0.reduce((a, b) => a + b, 0) + pad * 1.2, ww = w + pad * 2 + seal;
  const sc = Math.min(1, (o.max || 820) / ww); x.translate(cx, cy); x.scale(sc, sc); x.translate(-cx, -cy);
  const x0 = cx - ww / 2, y0 = cy - h / 2;
  x.fillStyle = o.fill || '#f3e7c6'; x.fillRect(x0, y0, ww, h);
  x.strokeStyle = PAL.sumi; x.lineWidth = 3.5; x.strokeRect(x0, y0, ww, h); x.lineWidth = 1.4; x.strokeRect(x0 + 6, y0 + 6, ww - 12, h - 12);
  let y = y0 + pad * .6; x.textAlign = 'center'; x.textBaseline = 'top';
  lines.forEach(([s, size, wt, col], i) => { x.font = `${wt || 700} ${size}px Shippori`; x.fillStyle = col || PAL.sumi; x.fillText(s, x0 + seal + (ww - seal) / 2, y + size * .08); y += H0[i]; });
  x.restore();
  if (o.seal) { const sc = Math.min(1, (o.max || 820) / ww); drawSeal(x, o.seal, cx - ww * sc / 2 + 44 * sc, cy, 52 * sc, clamp((p - .3) / .5), { seed: 3 }); }
}
function vcart(x, cx, y0, title, series, p, seal) {
  if (p <= 0) return; x.save(); const e = ss(clamp(p / .6)); x.globalAlpha = e; x.translate(0, (1 - e) * -14);
  const b = cartouche(x, cx, y0, title, { series, w: 92, size: 58, ssize: 28 }); x.restore();
  if (seal) drawSeal(x, seal, cx, b.y0 + b.h + 50, 64, clamp((p - .5) / .5), { seed: 7 });
}

// ---------- shared motifs ----------
function seaBands(x, y0, y1, seed = 1) {
  x.fillStyle = PAL.prus; x.fillRect(0, y0, W, y1 - y0);
  bokashi(x, 0, y0, W, y0 + (y1 - y0) * .55, PAL.sky, .95, 0, { rough: 30, seed });
  x.strokeStyle = rgba(PAL.prusD, .8); x.lineWidth = 3; x.lineCap = 'round';
  const R = mulberry(seed);
  for (let y = y0 + 40; y < y1; y += 46 + R() * 20) { x.beginPath(); for (let X = -20; X < W + 20; X += 10) { const yy = y + Math.sin(X * .018 + y) * 6; X === -20 ? x.moveTo(X, yy) : x.lineTo(X, yy); } x.stroke(); }
}
function sun(x, cx, cy, r, col = PAL.beni) { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }

// ============ VIEW 0 · hook: the mountain over the sea ============
function view0(x, t) {
  stamp(x, 'v0sky', c => { bokashi(c, 0, 40, W, 900, PAL.sky, 1, 0, { rough: 30, seed: 4, col2: PAL.skyL }); }, REV(t, .05), 0, { grain: .15 });
  stamp(x, 'v0sun', c => sun(c, 760, 520, 120), REV(t, .25), 1, { speck: .2 });
  stamp(x, 'v0mtn', c => mountain(c, 520, 1250, 1180, 780, { body: PAL.prusL, shade: PAL.ai, snow: PAL.white, frac: .3, seed: 3, lines: true, lw: 3, snowLine: PAL.greyD }), REV(t, .45), 2, { grain: .2 });
  stamp(x, 'v0sea', c => seaBands(c, 1250, H, 2), REV(t, .65), 3, { grain: .25 });
  stamp(x, 'v0mist', c => { kasumi(c, 380, 1130, 900, 70, '#f6efdc', .95); kasumi(c, 700, 1320, 760, 60, '#f6efdc', .9); }, REV(t, .8), 4, { speck: .1 });
  stamp(x, 'v0pine', c => pine(c, 150, 1890, 1.7, { seed: 3, lean: .5 }), REV(t, .95), 1, { speck: .25 });
  slip(x, 470, 300, [['5 FACTS ABOUT JAPAN', 66, 800], ['THAT SOUND FAKE', 52, 700, PAL.beni]], seg(t, .9, 1.5), { seal: '真' });
  vcart(x, 975, 90, '日本', '五つの事実', seg(t, 1.2, 1.8), '真');
  // geese crossing (8 fps steps)
  const tt = q8(t); for (let k = 0; k < 4; k++) { const gx = 980 - tt * 60 - k * 46, gy = 700 + k * 22 + Math.sin(tt * 4 + k) * 3; if (gx < 60) continue;
    x.strokeStyle = PAL.sumi; x.lineWidth = 3.5; x.beginPath(); x.moveTo(gx - 16, gy - 6 + Math.sin(tt * 6 + k) * 5); x.lineTo(gx, gy); x.lineTo(gx + 16, gy - 6 + Math.sin(tt * 6 + k) * 5); x.stroke(); }
}

// ============ VIEW 1 · islands ============
const ISL = (() => { const R = mulberry(17), out = [];
  while (out.length < 260) { const px = 70 + R() * 940, py = 560 + R() * 1250; if (py > 1380 && py < 1640) continue;
    const r = 6 + Math.pow(R(), 3) * 46, n = 9, pts = []; for (let k = 0; k < n; k++) { const a = k / n * TAU; pts.push([px + Math.cos(a) * r * (.7 + R() * .5), py + Math.sin(a) * r * .7 * (.7 + R() * .5)]); }
    out.push({ pts, r, o: R() }); }
  return out; })();
function island(x, s) { fillPath(x, s.pts, s.r > 22 ? PAL.green : PAL.greenL, true); if (s.r > 14) { x.fillStyle = PAL.sumi; carve(x, s.pts, 2.4, { closed: true, jit: .3, seed: s.r }); } else line(x, s.pts, 1.6, PAL.sumi, true); }
function view1(x, t) {
  const a = T0('f1'), tn = WT('f1', 'fourteen');
  stamp(x, 'v1sea', c => { c.fillStyle = PAL.prus; c.fillRect(0, 0, W, H); bokashi(c, 0, 0, W, 1100, PAL.sky, .9, 0, { rough: 40, seed: 9 });
    c.strokeStyle = rgba(PAL.prusD, .7); c.lineWidth = 2.6; const R = mulberry(4);
    for (let i = 0; i < 70; i++) { const px = R() * W, py = 500 + R() * 1400; c.beginPath(); c.arc(px, py, 22 + R() * 20, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }, REV(t, a - .2), 0, { grain: .3 });
  // islands print in as the count grows: half before the recount, the rest after
  const nShow = Math.floor(lerp(0, 120, ss(seg(t, a + .3, tn - .3))) + lerp(0, 140, ss(seg(t, tn, tn + 1.8))));
  for (let i = 0; i < nShow; i++) island(x, ISL[i]);
  const val = t < tn ? 6852 : Math.round(lerp(6852, 14125, eio(seg(t, tn, tn + 1.6))));
  slip(x, 470, 300, [['FACT 1 / 5', 36, 700, PAL.beni], [val.toLocaleString('en-US'), 120, 800], ['ISLANDS  ·  2023 RECOUNT', 40, 700]], seg(t, a, a + .5), { seal: '島' });
  if (t > tn + 1.6) slip(x, 540, 1210, [['× 2  THE OLD COUNT', 46, 800, PAL.beni]], seg(t, tn + 1.7, tn + 2.2));
  vcart(x, 975, 90, '島々', '一', seg(t, a + .3, a + .9));
}

// ============ VIEW 2 · the late train and its certificate ============
function view2(x, t) {
  const a = T0('f2'), tc = WT('f2', 'delay'), TRY = 1180;
  stamp(x, 'v2sky', c => { bokashi(c, 0, 40, W, 1000, PAL.ochreL, .95, 0, { rough: 26, seed: 6, col2: PAL.beniP }); }, REV(t, a - .2), 0, { grain: .15 });
  stamp(x, 'v2mtn', c => { mountain(c, 640, 1020, 760, 440, { body: PAL.greyL, snow: PAL.white, frac: .32, seed: 5, lines: true, lw: 2, lineCol: PAL.greyD }); kasumi(c, 560, 960, 900, 60, '#f6efdc', .95); }, REV(t, a), 1, { speck: .2 });
  stamp(x, 'v2field', c => { for (let k = 0; k < 7; k++) { const y = 1040 + k * 120; c.fillStyle = k % 2 ? PAL.green : PAL.greenL; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y - 60); c.lineTo(W, y + 60); c.lineTo(0, y + 120); c.closePath(); c.fill(); line(c, [[0, y], [W, y - 60]], 2.2); }
    c.fillStyle = PAL.woodD; c.fillRect(0, TRY + 38, W, 22); for (let X = 30; X < W; X += 150) c.fillRect(X, TRY + 60, 22, 260); line(c, [[0, TRY + 38], [W, TRY + 38]], 3); }, REV(t, a + .15), 2, { grain: .2 });
  // the train glides right to left (12 fps), a little late
  const tx = lerp(1250, -1500, (q12(t) - a) / 6.5);
  x.save(); x.translate(tx, TRY);
  const body = [[0, 30], [120, -40], [260, -58], [1600, -58], [1600, 34], [0, 34]];
  fillPath(x, body, PAL.white, true); x.fillStyle = PAL.prus; x.fillRect(150, 4, 1450, 14);
  x.fillStyle = PAL.prusL; for (let k = 0; k < 18; k++) x.fillRect(300 + k * 72, -40, 44, 22);
  x.fillStyle = PAL.sumi; carve(x, body, 3.2, { closed: true, jit: .2, seed: 4 }); x.restore();
  // the clock: the minute hand creeps past the hour
  const cx = 230, cy = 640, r = 96; x.fillStyle = '#f3e7c6'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.lineWidth = 4; x.strokeStyle = PAL.sumi; x.stroke();
  for (let k = 0; k < 12; k++) { const an = k / 12 * TAU; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + Math.cos(an) * r * .8, cy + Math.sin(an) * r * .8); x.lineTo(cx + Math.cos(an) * r * .92, cy + Math.sin(an) * r * .92); x.stroke(); }
  const mm = lerp(0, 4, seg(t, a, tc)), am = -Math.PI / 2 + mm / 60 * TAU; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(am) * r * .78, cy + Math.sin(am) * r * .78); x.stroke();
  x.lineWidth = 7; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(-Math.PI / 2 + .02) * r * .5, cy + Math.sin(-Math.PI / 2) * r * .5); x.stroke();
  x.fillStyle = PAL.beni; x.font = '800 40px Shippori'; x.textAlign = 'center'; x.fillText(`+${Math.round(mm)} MIN`, cx, cy + r + 56);
  slip(x, 470, 300, [['FACT 2 / 5', 36, 700, PAL.beni], ['LATE TRAIN?', 96, 800], ['GET A NOTE FOR IT', 40, 700]], seg(t, a, a + .5), { seal: '駅' });
  // the certificate drops in at "delay certificate"
  const cp = seg(t, tc - .1, tc + .5);
  if (cp > 0) { x.save(); const e = eo(cp); x.translate(700, lerp(380, 600, e)); x.rotate(.06); x.globalAlpha = clamp(cp * 3);
    x.fillStyle = '#fbf3dc'; x.fillRect(-120, 0, 240, 560); x.strokeStyle = PAL.sumi; x.lineWidth = 3.5; x.strokeRect(-120, 0, 240, 560); x.lineWidth = 1.4; x.strokeRect(-112, 8, 224, 544);
    x.fillStyle = PAL.sumi; x.font = '400 70px Yuji'; x.textAlign = 'center'; x.textBaseline = 'middle'; [...'遅延証明書'].forEach((ch, k) => x.fillText(ch, 0, 70 + k * 82)); x.restore();
    drawSeal(x, '駅', 760, 1060, 70, seg(t, tc + .5, tc + .9), { seed: 11, rot: .06 });
    slip(x, 700, 1290, [['“DELAY CERTIFICATE”', 38, 700]], seg(t, tc + .6, tc + 1.1)); }
  vcart(x, 975, 90, '電車', '二', seg(t, a + .3, a + .9));
}

// ============ VIEW 3 · the pagoda of the 578 company ============
function tier(x, cx, by, w, k) {
  const wallH = 70, roofH = 52, ww = w * .62;
  x.fillStyle = PAL.beni; x.fillRect(cx - ww / 2, by - wallH, ww, wallH);
  x.fillStyle = PAL.white; for (let i = 0; i < 3; i++) x.fillRect(cx - ww / 2 + ww * (.15 + i * .3), by - wallH + 14, ww * .1, wallH - 28);
  const roof = [[cx - w / 2 - 30, by - wallH - 18], [cx - w / 2 + 16, by - wallH], [cx + w / 2 - 16, by - wallH], [cx + w / 2 + 30, by - wallH - 18], [cx + w * .3, by - wallH - roofH], [cx - w * .3, by - wallH - roofH]];
  fillPath(x, roof, PAL.sumiL, true); x.fillStyle = PAL.sumi; carve(x, roof, 3, { closed: true, seed: k + 2 });
  line(x, [[cx - ww / 2, by], [cx - ww / 2, by - wallH], [cx + ww / 2, by - wallH], [cx + ww / 2, by]], 2.4);
}
function view3(x, t) {
  const a = T0('f3'), ty = WT('f3', '578'), tb = WT('f3', 'It');
  stamp(x, 'v3sky', c => { bokashi(c, 0, 40, W, 1300, PAL.beniP, .9, 0, { rough: 30, seed: 12, col2: PAL.paper }); }, REV(t, a - .2), 0, { grain: .15 });
  stamp(x, 'v3ground', c => { c.fillStyle = PAL.ochreL; c.fillRect(0, 1500, W, 400); bokashi(c, 0, 1500, W, 1650, PAL.ochre, .7, 0, { seed: 3 }); line(c, [[0, 1500], [W, 1500]], 3);
    pine(c, 930, 1540, 1.2, { seed: 5, lean: -.4 }); pine(c, 110, 1560, .9, { seed: 8, lean: .3 }); kasumi(c, 540, 1460, 1000, 60, '#f6efdc', .9); }, REV(t, a), 1, { grain: .15 });
  // five storeys rise one after another, then the spire
  const cx = 520, base = 1500;
  for (let k = 0; k < 5; k++) { const p = seg(t, a + .4 + k * .55, a + .75 + k * .55); if (p <= 0) break; stampFn(x, c => tier(c, cx, base - k * 122, 430 - k * 50, k), p, SHIFT[k]); }
  const sp = seg(t, a + 3.2, a + 3.6); if (sp > 0) stampFn(x, c => { c.fillStyle = PAL.sumi; c.fillRect(cx - 7, base - 5 * 122 - 260, 14, 260); for (let k = 0; k < 7; k++) c.fillRect(cx - 24, base - 5 * 122 - 60 - k * 28, 48, 7); }, sp);
  const yr = t < ty - 1.2 ? 2026 : Math.round(lerp(2026, 578, eio(seg(t, ty - 1.2, ty + .1))));
  slip(x, 470, 300, [['FACT 3 / 5', 36, 700, PAL.beni], [`FOUNDED ${yr}`, 92, 800], ['KONGŌ GUMI · TEMPLE BUILDERS', 36, 700]], seg(t, a, a + .5), { seal: '組' });
  if (t > tb) slip(x, 540, 1690, [['STILL BUILDING TODAY', 48, 800, PAL.beni]], seg(t, tb, tb + .5));
  vcart(x, 975, 90, '金剛組', '創業五七八年', seg(t, a + .3, a + .9));
}

// ============ VIEW 4 · vending machines at night (alternate impression) ============
function machine(x, X, Y, s, k) {
  const w = 150 * s, h = 300 * s; x.fillStyle = [PAL.beni, PAL.prusL, PAL.white, PAL.ochre][k % 4]; x.fillRect(X, Y - h, w, h);
  x.fillStyle = '#fff4cf'; x.fillRect(X + 12 * s, Y - h + 16 * s, w - 24 * s, h * .52);
  const cols = [PAL.beni, PAL.green, PAL.prus, PAL.ochre, PAL.sumiL];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { x.fillStyle = cols[(r * 5 + c + k) % 5]; x.fillRect(X + (20 + c * 23) * s, Y - h + (30 + r * 48) * s, 14 * s, 32 * s); }
  x.fillStyle = PAL.sumi; x.fillRect(X + 20 * s, Y - 60 * s, w - 40 * s, 22 * s);
  x.strokeStyle = PAL.sumi; x.lineWidth = Math.max(1.5, 3 * s); x.strokeRect(X, Y - h, w, h);
}
function view4(x, t) {
  const a = T0('f4'), tr = WT('f4', 'roughly');
  stamp(x, 'v4sky', c => { c.fillStyle = PAL.prusD; c.fillRect(0, 0, W, H); bokashi(c, 0, 300, W, 1500, PAL.ai, 0, 1, { rough: 30, seed: 21 }); sun(c, 820, 560, 70, PAL.white); }, REV(t, a - .2), 0, { grain: .3 });
  stamp(x, 'v4street', c => { c.fillStyle = PAL.greyD; c.fillRect(0, 1460, W, 460); line(c, [[0, 1460], [W, 1460]], 3);
    for (let k = 0; k < 3; k++) { const X = -40 + k * 380; c.fillStyle = PAL.woodD; c.fillRect(X, 780, 360, 690); c.fillStyle = PAL.sumi; c.fillRect(X - 20, 760, 400, 40); } }, REV(t, a), 1, { grain: .2 });
  // the camera pulls back as the row of machines multiplies
  const z = lerp(1, .62, eio(seg(t, a + 1.5, tr))), n = Math.ceil(7 / z) + 2;
  x.save(); x.translate(540, 1460); x.scale(z, z); x.translate(-540, -1460);
  for (let k = -n; k <= n; k++) { const X = 540 - 75 + k * 170; if (X < 540 - 75 + -3 * 170 && t < a + 1.5) continue; machine(x, X, 1460, 1, k + 40); }
  x.restore();
  // glow: a pale bokashi above the row
  const g = x.createLinearGradient(0, 1460 - 360 * z, 0, 1460); g.addColorStop(0, 'rgba(255,244,207,0)'); g.addColorStop(1, 'rgba(255,244,207,.18)'); x.fillStyle = g; x.fillRect(0, 1460 - 360 * z, W, 360 * z);
  const v = Math.round(lerp(0, 4e6, eio(seg(t, a + .8, a + 3.2))) / 1e5) * 1e5;
  slip(x, 470, 300, [['FACT 4 / 5', 36, 700, PAL.beni], [`≈ ${v.toLocaleString('en-US')}`, 96, 800], ['VENDING MACHINES', 40, 700]], seg(t, a, a + .5), { seal: '機' });
  if (t > tr) slip(x, 540, 620, [['1 FOR EVERY 30 PEOPLE', 50, 800, PAL.beni]], seg(t, tr, tr + .5));
  vcart(x, 975, 90, '自販機', '四', seg(t, a + .3, a + .9));
}

// ============ VIEW 5 · the square watermelon ============
function view5(x, t) {
  const a = T0('f5'), tp = WT('f5', 'cost');
  stamp(x, 'v5sky', c => { bokashi(c, 0, 40, W, 1300, PAL.greenL, .7, 0, { rough: 30, seed: 31, col2: PAL.paper }); }, REV(t, a - .2), 0, { grain: .15 });
  stamp(x, 'v5table', c => { c.fillStyle = PAL.woodL; c.fillRect(0, 1340, W, 580); for (let k = 0; k < 9; k++) line(c, [[0, 1360 + k * 60], [W, 1350 + k * 64]], 1.8, PAL.woodD); line(c, [[0, 1340], [W, 1340]], 3.2); }, REV(t, a), 1, { grain: .4 });
  // the melon grows into its glass box
  const gp = eio(seg(t, a + .3, a + 2.6)), cx = 540, by = 1330, S = lerp(200, 520, gp), rr = lerp(100, 70, gp);
  x.fillStyle = PAL.green; x.beginPath(); x.roundRect(cx - S / 2, by - S, S, S, rr); x.fill();
  x.save(); x.beginPath(); x.roundRect(cx - S / 2, by - S, S, S, rr); x.clip(); x.fillStyle = PAL.greenD;
  for (let k = -3; k <= 3; k++) { const X = cx + k * S / 6; x.beginPath(); for (let y = by - S; y <= by; y += 8) { const xx = X + Math.sin(y * .06 + k) * 12; y === by - S ? x.moveTo(xx - 10, y) : x.lineTo(xx - 10, y); } for (let y = by; y >= by - S; y -= 8) x.lineTo(X + Math.sin(y * .06 + k) * 12 + 10, y); x.fill(); }
  printTex(x, .12, .35); x.restore();
  x.strokeStyle = PAL.sumi; x.lineWidth = 3.4; x.beginPath(); x.roundRect(cx - S / 2, by - S, S, S, rr); x.stroke();
  x.fillStyle = PAL.greenD; x.fillRect(cx - 8, by - S - 40, 16, 44);
  // glass box: pale lines that the melon fills
  const B = 540; x.strokeStyle = rgba(PAL.skyL, .95); x.lineWidth = 6; x.strokeRect(cx - B / 2, by - B, B, B); x.strokeStyle = rgba(PAL.prusL, .6); x.lineWidth = 2; x.strokeRect(cx - B / 2 + 8, by - B + 8, B - 16, B - 16);
  line(x, [[cx - B / 2, by - B], [cx - B / 2 + 60, by - B - 50], [cx + B / 2 + 60, by - B - 50], [cx + B / 2, by - B]], 2, rgba(PAL.prusL, .7));
  slip(x, 470, 300, [['FACT 5 / 5', 36, 700, PAL.beni], ['SQUARE', 104, 800], ['WATERMELONS', 56, 800]], seg(t, a, a + .5), { seal: '瓜' });
  if (t > tp) { const p = seg(t, tp, tp + .5); x.save(); x.translate(820, 1450); x.rotate(-.08 + Math.sin(q8(t) * 3) * .02); x.globalAlpha = clamp(p * 3);
    x.fillStyle = '#f3e7c6'; x.fillRect(-110, 0, 220, 130); x.strokeStyle = PAL.sumi; x.lineWidth = 3; x.strokeRect(-110, 0, 220, 130); x.fillStyle = PAL.beni; x.font = '800 66px Shippori'; x.textAlign = 'center'; x.fillText('$100+', 0, 90); x.restore(); line(x, [[820, 1450], [720, 1320]], 2); }
  vcart(x, 975, 90, '四角い西瓜', '五', seg(t, a + .3, a + .9));
}

// ============ END · paper, a red sun, a seal ============
function viewEnd(x, t) {
  const a = T0('end');
  stamp(x, 'veSun', c => { sun(c, 540, 820, 230); }, REV(t, a), 1, { speck: .25, grain: .2 });
  stamp(x, 'veMist', c => { kasumi(c, 540, 900, 900, 70, '#f6efdc', .95); seaBands(c, 1120, 1260, 7); }, REV(t, a + .2), 2, { grain: .2 });
  slip(x, 470, 340, [['WHICH ONE', 80, 800], ['SURPRISED YOU?', 80, 800, PAL.beni]], seg(t, a + .2, a + .7), { seal: '問' });
  slip(x, 540, 1400, [['FOLLOW FOR ANOTHER COUNTRY', 46, 800]], seg(t, a + 1.6, a + 2.1));
  vcart(x, 975, 90, '日本', '五つの事実', seg(t, a + .3, a + .9), '真');
}

// ---------- the sheet: paper, the print, the double border; the handscroll slides sheet to sheet ----------
const VIEWS = [view0, view1, view2, view3, view4, view5, viewEnd];
const STARTS = [0, T0('f1') - .35, T0('f2') - .35, T0('f3') - .35, T0('f4') - .35, T0('f5') - .35, T0('end') - .35];
const SHEET = [mk(), mk()];
function drawSheet(i, t) {
  const c = SHEET[i % 2], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0);
  x.drawImage(TX.paper, 0, 0); x.save(); x.beginPath(); x.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.clip();
  const k = 1 + .035 * ss(seg(t, STARTS[i], STARTS[i + 1] ?? DUR)); x.translate(W / 2, H * .45); x.scale(k, k); x.translate(-W / 2, -H * .45);
  VIEWS[i](x, t); x.restore();
  x.globalAlpha = .9; x.drawImage(TX.fiber, 0, 0); x.globalAlpha = 1;
  x.strokeStyle = PAL.sumi; x.lineWidth = 6; x.strokeRect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0); x.lineWidth = 2; x.strokeRect(FR.x0 - 12, FR.y0 - 12, FR.x1 - FR.x0 + 24, FR.y1 - FR.y0 + 24);
  return c;
}
function subtitle(t) {
  if (NOSUB) return; const l = TLJ.lines.find((l, i) => t >= l.t0 - .05 && t < Math.min(l.t0 + Math.max(l.dur + .6, 1.8), (TLJ.lines[i + 1] || { t0: 1e9 }).t0 - .05)); if (!l) return;
  // the line is split into short chunks that follow the voice (from the alignment)
  const words = l.sub.split(' '), n = Math.ceil(words.length / 6), per = Math.ceil(words.length / n), k = Math.min(n - 1, Math.floor((t - l.t0) / (l.dur / n)));
  const s = words.slice(k * per, (k + 1) * per).join(' ');
  ctx.save(); let fs = 44; ctx.font = `500 ${fs}px Shippori`; while (ctx.measureText(s).width > 780 && fs > 30) { fs -= 2; ctx.font = `500 ${fs}px Shippori`; } const w = ctx.measureText(s).width + 110, h = 92, x0 = 520 - w / 2, y0 = 1470;
  ctx.fillStyle = '#f3e7c6'; ctx.fillRect(x0, y0, w, h); ctx.strokeStyle = PAL.sumi; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, w, h); ctx.lineWidth = 1.2; ctx.strokeRect(x0 + 5, y0 + 5, w - 10, h - 10);
  ctx.fillStyle = PAL.beni; ctx.fillRect(x0 + 18, y0 + 30, 26, 32);
  ctx.fillStyle = PAL.sumi; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x0 + w / 2 + 16, y0 + h / 2 + 2); ctx.restore();
}
function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAL.mount; ctx.fillRect(0, 0, W, H);
  let i = 0; for (let k = 1; k < STARTS.length; k++) if (t >= STARTS[k] - .3) i = k;
  const tb = STARTS[i], p = i > 0 ? eio(seg(t, tb - .3, tb + .3)) : 1;
  if (p < 1) { const GAP = 70; ctx.drawImage(drawSheet(i - 1, t), -(W + GAP) * p, 0); ctx.drawImage(drawSheet(i, t), (W + GAP) * (1 - p), 0); }
  else ctx.drawImage(drawSheet(i, t), 0, 0);
  subtitle(t);
}
window.render = t => frame(t + FROM);
window.DUR = DUR - FROM;
window.EV = (() => {
  const ev = TLJ.lines.map(l => ({ t: l.t0, type: 'vo', id: l.id }));
  STARTS.slice(1).forEach(s => ev.push({ t: s - .3, type: 'scroll' }));
  [['f1', 'fourteen'], ['f2', 'delay'], ['f3', '578'], ['f4', 'roughly'], ['f5', 'cost']].forEach(([id, w]) => ev.push({ t: WT(id, w), type: 'hit' }));
  for (let k = 0; k < 5; k++) ev.push({ t: T0('f3') + .4 + k * .55, type: 'block' });
  STARTS.forEach((s, i) => ev.push({ t: s + (i ? .6 : 1.4), type: 'seal' }));
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
