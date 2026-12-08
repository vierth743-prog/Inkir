// "Korean Grammar: -(으)면 좋겠다 – How to Say 'I Wish' and 'I Hope'" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Same visual system as the course's Hangul lessons;
// the ending is always red, 좋겠다 always blue. ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost', '700 40px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR', '600 40px NotoSansKR', '800 40px NotoSansKR'].map(f => document.fonts.load(f, 'ㄱㄹ가같겠격고구국나날내놀눈다당댓도돈들랑름리만많말먹면바반받복빨살쉬쉽시식신싶씨안았약어었에여예오왔요우으음의이일읽자작존좋주친푹하한합해했행험→✓✗?')));
const P = { paper: '#F7F4EC', red: '#D7383B', blue: '#2448A8', yel: '#F3BE2E', tint: '#DCE3EC', ink: '#1A2238', light: '#F7F4EC', grey: '#B9C2CF' };
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const back = (t, s = 1.7) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const LINES = TL.lines, KEY = k => JSON.stringify(k);
const byKey = {}; for (const l of LINES) { const s = KEY(l.k); (byKey[s] = byKey[s] || []).push(l); }
const LK = (...k) => (byKey[KEY(k.length === 1 ? k[0] : k)] || [])[0];
const LKS = (...k) => byKey[KEY(k.length === 1 ? k[0] : k)] || [];
const T0 = (...k) => { const l = LK(...k); if (!l) throw new Error('no key ' + KEY(k)); return l.t0; };
const T1 = (...k) => { const l = LK(...k); return l.t0 + l.dur; };
const SC = n => TL.scenes[n - 1];
const DUR = TL.dur, END = TL.end;
const MOUTH = {};
// ---------- drawing kit: flat fills, hard edges ----------
function disc(x, y, r, col) { if (r <= 0) return; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ringS(x, y, r0, r1, col) { if (r1 <= 0) return; r0 = Math.max(0, r0); g.fillStyle = col; g.beginPath(); g.arc(x, y, r1, 0, TAU); g.arc(x, y, r0, 0, TAU, true); g.fill(); }
function rect(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
function poly(pts, col) { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
function line(pts, col, w = 3, dash = null) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; g.setLineDash(dash || []); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
function wedge(x, y, r, a0, a1, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath(); g.fill(); }
function font(size, weight, fam, track) { g.font = `${weight} ${size}px ${fam}`; g.letterSpacing = track ? `${track}px` : '0px'; }
function measure(str, size, weight = 800, fam = SANS, track = 0) { font(size, weight, fam, track); return g.measureText(str).width; }
function text(str, x, y, o = {}) {
  const { size = 40, weight = 800, fam = SANS, col = P.ink, align = 'left', base = 'alphabetic', track = 0 } = o;
  font(size, weight, fam, track); g.fillStyle = col; g.textAlign = align; g.textBaseline = base; g.fillText(str, x, y);
}
// type rises out of a slot on its baseline (p: 0→1 in), and leaves upward through the same slot (q: 0→1 out)
function rise(str, x, y, o, p, q = 0) {
  if (p <= 0 || q >= 1) return; const s = o.size || 40;
  g.save(); g.beginPath(); g.rect(x - 3000, y - s * 1.12, 6000, s * 1.46); g.clip();
  text(str, x, y + (1 - eo(p)) * s * 1.35 - eio(q) * s * 1.35, o); g.restore();
}
// construction line drawn from one end and retracted from the same end
function cline(x0, y0, x1, y1, t, a, b, col = P.grey, w = 2) {
  const p = eio(seg(t, a, a + .7)), q = eio(seg(t, b, b + .6)); if (p <= q) return;
  line([[lerp(x0, x1, q), lerp(y0, y1, q)], [lerp(x0, x1, p), lerp(y0, y1, p)]], col, w);
}
// a clip that wipes a region in from the left and out to the right
function wipe(t, a, b, x, y, w, h, fn, dur = .5) {
  const p = eio(seg(t, a, a + dur)), q = eio(seg(t, b, b + dur)); if (p <= 0 || q >= 1) return;
  g.save(); g.beginPath(); g.rect(x + w * q, y, w * (p - q), h); g.clip(); fn(); g.restore();
}

// the Korean practice-notebook cell: a square with a dashed cross guide
function cell(x, y, s, col = P.tint, dash = true) {
  line([[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]], col, 3);
  if (dash) { line([[x + s / 2, y + 8], [x + s / 2, y + s - 8]], col, 2, [12, 10]); line([[x + 8, y + s / 2], [x + s - 8, y + s / 2]], col, 2, [12, 10]); }
}
// the speaker: a square and a triangle, with sound arcs while a clip plays
function speaker(t, x, y, a, b, col = P.ink) {
  const p = eo(seg(t, a - .25, a)), q = seg(t, b + .2, b + .45); if (p <= 0 || q >= 1) return;
  const k = p * (1 - q); g.save(); g.translate(x, y); g.scale(k, k);
  rect(-26, -14, 18, 28, col); poly([[-8, -14], [14, -32], [14, 32], [-8, 14]], col);
  for (let i = 0; i < 3; i++) { const ph = ((t - a) * 1.6 - i * .33) % 1; if (t < a || t > b + .1) continue; const r = 30 + ph * 40;
    g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.arc(14, 0, r, -.6, .6); g.stroke(); }
  g.restore();
}
// the countdown: a swept area turns over the time to repeat
function countdown(t, x, y, r, a, b, label = 'YOUR TURN') {
  if (b - a < .8) return; const p = seg(t, a, b), on = eo(seg(t, a, a + .3)) * (1 - eio(seg(t, b, b + .3))); if (on <= 0) return;
  const rr = r * on; disc(x, y, rr, P.tint); wedge(x, y, rr, -Math.PI / 2, -Math.PI / 2 + TAU * p, P.red);
  disc(x, y, rr * .62, P.paper);
  if (t < b) text(String(Math.max(1, Math.ceil(b - t))), x, y + rr * .02, { size: rr * .62, weight: 700, align: 'center', base: 'middle' });
  rise(label, x, y + r + 54, { size: 26, weight: 700, track: 5, align: 'center', col: P.red }, seg(t, a, a + .35), seg(t, b, b + .3));
}
// a rule with an arrow head (stroke-order arrows)
function arrow(x0, y0, x1, y1, col, p = 1) {
  if (p <= 0) return; const xe = lerp(x0, x1, p), ye = lerp(y0, y1, p), a = Math.atan2(y1 - y0, x1 - x0);
  line([[x0, y0], [xe, ye]], col, 5);
  poly([[xe + Math.cos(a) * 16, ye + Math.sin(a) * 16], [xe + Math.cos(a + 2.3) * 16, ye + Math.sin(a + 2.3) * 16], [xe + Math.cos(a - 2.3) * 16, ye + Math.sin(a - 2.3) * 16]], col);
}
// + and = built from bars
function plus(x, y, s, col, p = 1) { const k = back(p); if (k <= 0) return; rect(x - s / 2 * k, y - s * .07, s * k, s * .14, col); rect(x - s * .07, y - s / 2 * k, s * .14, s * k, col); }
function equals(x, y, s, col, p = 1) { const k = eo(p); if (k <= 0) return; rect(x - s / 2, y - s * .25, s * k, s * .13, col); rect(x - s / 2, y + s * .12, s * k, s * .13, col); }

// ---------- material: opaque ink on matte card (fine tooth, very slow density drift) ----------
let TOOTH = null;
function buildTooth() {
  let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const N = new Float32Array(W * H), gw = 48, gh = 28, grid = Array.from({ length: (gw + 1) * (gh + 1) }, () => rnd() * 2 - 1);
  const vn = (x, y) => { const fx = x / W * gw, fy = y / H * gh, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, s = t => t * t * (3 - 2 * t);
    const a = grid[iy * (gw + 1) + ix], b = grid[iy * (gw + 1) + ix + 1], c = grid[(iy + 1) * (gw + 1) + ix], d = grid[(iy + 1) * (gw + 1) + ix + 1];
    return lerp(lerp(a, b, s(tx)), lerp(c, d, s(tx)), s(ty)); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const fibre = Math.sin(x * .013 + y * .0035 + Math.sin(y * .002) * 3) * .5 + Math.sin(x * .0021 - y * .011) * .5;
    N[y * W + x] = (rnd() - .5) + fibre * .14 + vn(x, y) * .22;
  }
  return N;
}
function finish() {
  if (!TEX) return; if (!TOOTH) TOOTH = buildTooth();
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0, p = 0; i < d.length; i += 4, p++) { const n = TOOTH[p], lum = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, a = 7 - lum * 2.5;
    d[i] += n * a; d[i + 1] += n * a; d[i + 2] += n * a * .85; }
  g.putImageData(img, 0, 0);
}
// =====================================================================================
// helpers for a grammar lesson: typeset Hangul, coloured parts, the Dreamer and her thought cloud
// =====================================================================================
const koOf = (...k) => LKS(...k).find(l => l.voice === 'ko'), enOf = (...k) => LKS(...k).find(l => l.voice === 'en');
const nextLine = l => LINES[LINES.indexOf(l) + 1];
const vis = (t, a, b, di = .4, dout = .4) => eo(seg(t, a, a + di)) * (1 - eio(seg(t, b - dout, b)));
const lend = l => l.t0 + l.dur;
const KO_TITLE = { 2: '구조', 3: '세 가지 규칙', 4: '존댓말 · 반말', 5: '예문', 6: '더 강한 소원', 7: '-고 싶다 · -(으)면 좋겠다', 8: '연습', 9: '퀴즈', 10: '다음 시간에 만나요' };

// a line of coloured parts, centred on cx (align 'left' starts at cx). parts: [str, colour, underline?]
function rich(parts, cx, y, size, o = {}) {
  const fam = o.fam || KR, wt = o.weight || 700, a = o.a ?? 1; if (a <= 0) return;
  font(size, wt, fam, 0); const ws = parts.map(p => g.measureText(p[0]).width), tw = ws.reduce((s, w) => s + w, 0);
  let x = o.align === 'left' ? cx : cx - tw / 2; const dy = (1 - eo(a)) * size * .5;
  g.save(); g.globalAlpha = clamp(a);
  parts.forEach((p, i) => { text(p[0], x, y + dy, { size, weight: wt, fam, col: p[1] });
    if (p[2]) rect(x + 4, y + dy + size * .2, (ws[i] - 8) * eo(clamp(a * 1.4 - .3)), size * .08, p[1]); x += ws[i]; });
  g.restore(); return tw;
}
// split a wish sentence: everything before the verb, the verb stem, its ending (면 / 으면), and 좋겠어요
function wishParts(s, u = true) {
  s = s.replace(/\.$/, ''); const w = s.split(' '), last = w.pop(), verb = w.pop(), pre = w.length ? w.join(' ') + ' ' : '';
  const end = verb.endsWith('으면') ? '으면' : '면', stem = verb.slice(0, verb.length - end.length);
  return [[pre, P.ink], [stem, P.ink], [end, P.red, u], [' ' + last, P.blue, u]];
}
function formParts(stem, end, tail = ' 좋겠어요') { return [[stem, P.ink], [end, P.red, true], [tail, P.blue, true]]; }
function card(x, y, w, h, col, p) { if (p <= 0) return; const k = back(p, 1.2); g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); rect(-w / 2, -h / 2, w, h, col); g.restore(); }
function frameBox(x, y, w, h, col, th = 4) { line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], col, th); }
function check(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s * .5, y], [x - s * .15, y + s * .35], [x + s * .5, y - s * .4]].map((q, j) => j ? [lerp(x - s * .5, q[0], c), lerp(y, q[1], c)] : q), col, s * .16); }
function cross(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s / 2, y - s / 2], [lerp(x - s / 2, x + s / 2, c), lerp(y - s / 2, y + s / 2, c)]], col, s * .16);
  if (c > .5) line([[x + s / 2, y - s / 2], [lerp(x + s / 2, x - s / 2, (c - .5) * 2), lerp(y - s / 2, y + s / 2, (c - .5) * 2)]], col, s * .16); }

// icons for the thought cloud, drawn around (0,0), about 120 px
function icon(name, t) {
  if (name === 'coin') { disc(0, 0, 54, P.yel); ringS(0, 0, 40, 46, P.ink); text('₩', 0, 22, { size: 60, weight: 800, fam: KR, align: 'center' }); }
  else if (name === 'sun') { for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8 + t * .3); rect(46, -6, 22, 12, P.yel); g.restore(); } disc(0, 0, 38, P.yel); }
  else if (name === 'plane') { poly([[-62, 8], [58, -6], [70, 0], [58, 6], [-62, 8]], P.blue); poly([[-6, 2], [22, 2], [-20, 46]], P.blue); poly([[-6, -2], [22, -2], [-20, -40]], P.blue); poly([[-60, 4], [-44, 4], [-58, -22]], P.red); }
  else if (name === 'bed') { rect(-64, 0, 128, 30, P.blue); rect(-64, -34, 14, 70, P.ink); rect(-46, -18, 40, 18, P.paper); frameBox(-46, -18, 40, 18, P.ink, 3); rect(-6, -14, 70, 14, P.red); text('z', 30, -34, { size: 34, weight: 800, col: P.ink }); text('z', 52, -58, { size: 26, weight: 800, col: P.ink }); }
  else if (name === 'snow') { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3 + Math.sin(t) * .1); rect(-50, -5, 100, 10, P.blue); g.restore(); } disc(0, 0, 12, P.blue); }
  else if (name === 'house') { rect(-46, -6, 92, 60, P.blue); poly([[-60, -4], [0, -56], [60, -4]], P.red); rect(-12, 20, 24, 34, P.yel); }
  else if (name === 'heart') { disc(-22, -10, 28, P.red); disc(22, -10, 28, P.red); poly([[-48, 2], [48, 2], [0, 52]], P.red); }
  else if (name === 'exam') { rect(-40, -52, 80, 104, P.paper); frameBox(-40, -52, 80, 104, P.ink, 4); for (let i = 0; i < 3; i++) rect(-26, -32 + i * 20, 52, 6, P.grey); check(4, 26, 40, P.red, 1); }
  else if (name === 'summer') { disc(0, -10, 30, P.yel); for (let i = 0; i < 8; i++) { g.save(); g.translate(0, -10); g.rotate(i * TAU / 8); rect(36, -4, 16, 8, P.yel); g.restore(); } rect(-64, 34, 128, 14, P.blue); }
  else if (name === 'star') { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 54, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(pts, P.yel); }
}
// the Dreamer: yellow circle head with closed, smiling eyes, blue triangle body, hands together; her thought cloud holds an icon
function dreamer(t, x, y, s, ic, p, o = {}) {
  if (p <= 0) return; const k = s * back(p, 1.1), bob = Math.sin(t * 1.4) * 5;
  g.save(); g.translate(x, y + bob); g.scale(k, k);
  poly([[-120, 270], [120, 270], [0, 30]], P.blue);
  wedge(0, -6, 92, Math.PI * .92, Math.PI * 2.08, P.red);   // hair
  disc(0, 0, 80, P.yel);
  g.strokeStyle = P.ink; g.lineWidth = 7; g.lineCap = 'round';
  for (const ex of [-30, 30]) { g.beginPath(); g.arc(ex, 0, 15, Math.PI * .15, Math.PI * .85); g.stroke(); }
  disc(-46, 26, 10, '#F0A0A0'); disc(46, 26, 10, '#F0A0A0');
  g.beginPath(); g.arc(0, 36, 12, Math.PI * .2, Math.PI * .8); g.stroke(); g.lineCap = 'butt';
  disc(-16, 102, 18, P.yel); disc(16, 102, 18, P.yel);
  if (ic) {   // thought cloud
    const c = eo(seg(o.ct ?? 1, 0, 1)); const cx = o.cx ?? 210, cy = o.cy ?? -230;
    disc(86, -92, 10 * c, P.tint); disc(124, -136, 16 * c, P.tint);
    for (const [dx, dy, r] of [[-70, 10, 62], [-20, -40, 74], [50, -30, 70], [80, 26, 58], [0, 40, 66], [-60, 50, 46]]) disc(cx + dx, cy + dy, r * c, P.tint);
    if (c > .5) { g.save(); g.translate(cx, cy + 6); const ik = back(seg(o.ip ?? 1, 0, 1), 1.3); g.scale(ik * .95, ik * .95); icon(ic, t); g.restore(); }
  }
  g.restore();
}
function label(str, x, y, p, col = P.ink, size = 26) { rise(str, x, y, { size, weight: 700, track: 5, col, align: 'center' }, p); }

// =====================================================================================
// chapter card at the head of each scene
// =====================================================================================
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 10 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) { const k = clamp(dp * 3) * (1 - eio(seg(t, b, b + .4)));
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); text('면', 0, 50, { size: 150, weight: 800, fam: KR, col: P.red, align: 'center' }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12, fam: MIX }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('GRAMMAR · -(으)면 좋겠다', 1504, 670, { size: 22, weight: 700, track: 3, fam: MIX }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
const after = n => SC(n).t0 + (n === 10 ? 3.0 : 4.0) - .2;   // when the chapter card has gone
function dots(t, cur, n, a, txt) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < n; i++) { const k = back(seg(t, a + i * .03, a + .3 + i * .03)), s = 22 * k;
    rect(1560 + i * 32 + (22 - s) / 2, 74 + (22 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(txt || `${cur + 1} / ${n}`, 1560, 136, { size: 22, weight: 700, track: 5 }, p);
}

// =====================================================================================
// 1 WELCOME
// =====================================================================================
function scene1(t) {
  const hk = LK('hook'), e1 = SC(1).t1;
  speaker(t, 720, 300, hk.t0, lend(hk));
  const sA = vis(t, hk.t0 - .2, T0('today'));
  rich([['일 안 해도 돈이 ', P.ink], ['많으면', P.red, true], [' 좋겠다', P.blue, true]], 720, 500, 84, { a: sA });
  rise('“I wish I had lots of money, without working.”', 720, 600, { size: 44, weight: 500, align: 'center', col: P.ink }, seg(t, T0('hookmean'), T0('hookmean') + .4), seg(t, T0('today') - .4, T0('today')));
  // title
  rise('I WISH · I HOPE', 720, 420, { size: 120, weight: 800, align: 'center', track: 4 }, seg(t, T0('today') + .2, T0('today') + .8), seg(t, e1 - .6, e1));
  const ep = vis(t, T0('ending'), e1);
  rich([['-(으)면', P.red], [' 좋겠다', P.blue]], 720, 640, 140, { a: ep, weight: 800 });
  rise('-(eu)myeon joketda', 720, 730, { size: 40, weight: 500, align: 'center', col: P.ink, track: 2 }, seg(t, T0('ending') + .3, T0('ending') + .8), seg(t, e1 - .6, e1));
  // the dreamer, from the hook on
  const dp = eo(seg(t, .05, .5)) * (1 - eio(seg(t, e1 - .5, e1)));
  rise('LISTEN', 720, 520, { size: 110, weight: 800, align: 'center', track: 14, col: P.red }, seg(t, .1, .5), seg(t, hk.t0 - .5, hk.t0 - .2));
  const dm = T0('dreamer'); if (t > dm) { const k = back(seg(t, dm, dm + .6)); ringS(1500, 520, 230 * k - 10, 230 * k, P.yel); }
  dreamer(t, 1500, 470, 1.05, 'coin', dp, { ct: seg(t, hk.t0, hk.t0 + .6), ip: seg(t, hk.t0 + .4, hk.t0 + .9) });
  label('THE DREAMER', 1500, 860, seg(t, dm + .2, dm + .7) * (1 - seg(t, e1 - .5, e1)), P.red, 30);
  rise('LET\'S START!', 720, 860, { size: 44, weight: 800, align: 'center', track: 6, col: P.red }, seg(t, T0('start') + 1.5, T0('start') + 2), seg(t, e1 - .5, e1));
}

// =====================================================================================
// 2 HOW IT WORKS
// =====================================================================================
function scene2(t) {
  const st = T0('stem'), e2 = SC(2).t1, a = T0('two');
  if (t < st + .5) {
    const q = eio(seg(t, st - .3, st + .2));
    g.save(); g.translate(0, -q * 60); g.globalAlpha = 1 - q;
    card(330, 220, 560, 220, P.red, seg(t, a, a + .5)); card(1030, 220, 560, 220, P.blue, seg(t, a + .3, a + .8));
    if (t > a + .3) text('-(으)면', 610, 365, { size: 120, weight: 800, fam: KR, col: P.paper, align: 'center' });
    if (t > a + .6) text('좋겠다', 1310, 365, { size: 120, weight: 800, fam: KR, col: P.paper, align: 'center' });
    plus(960, 330, 70, P.ink, seg(t, a + .5, a + .9));
    rise('IF', 610, 530, { size: 64, weight: 800, align: 'center', track: 6 }, seg(t, T0('if'), T0('if') + .4));
    rise('-(eu)myeon', 610, 580, { size: 32, weight: 500, align: 'center' }, seg(t, T0('if') + .2, T0('if') + .6));
    rise('IT WOULD BE GOOD', 1310, 530, { size: 64, weight: 800, align: 'center', track: 6 }, seg(t, T0('good'), T0('good') + .4));
    rise('joketda', 1310, 580, { size: 32, weight: 500, align: 'center' }, seg(t, T0('good') + .2, T0('good') + .6));
    const tg = T0('together'), tp = seg(t, tg, tg + .5);
    rise('“IF THIS HAPPENS, IT WOULD BE GOOD”', 960, 690, { size: 46, weight: 500, align: 'center', track: 2 }, tp);
    const yp = seg(t, tg + 2.6, tg + 3.1); if (yp > 0) { rect(960 - 330, 730, 660 * eo(yp), 96, P.yel); }
    rise('= I WISH · I HOPE', 960, 805, { size: 64, weight: 800, align: 'center', track: 4 }, seg(t, tg + 2.8, tg + 3.3));
    g.restore();
  }
  if (t >= st) {
    const p = seg(t, st, st + .5), out = 1 - eio(seg(t, e2 - .5, e2));
    g.save(); g.globalAlpha = out;
    rise('VERB / ADJECTIVE', 960, 250, { size: 34, weight: 700, track: 6, align: 'center', col: P.ink }, p);
    font(240, 800, KR); const wGa = g.measureText('가').width, wDa = g.measureText('다').width, x0 = 960 - (wGa + wDa) / 2;
    const sk = koOf('stemko'), fall = eio(seg(t, sk.t0 + .6, sk.t0 + 1.4));
    if (p > 0) {
      g.globalAlpha = out * clamp(p * 2);
      text('가', x0, 560, { size: 240, weight: 800, fam: KR, col: P.ink });
      g.save(); g.translate(x0 + wGa + wDa / 2, 480 + fall * 420); g.rotate(fall * .6); g.globalAlpha = out * (1 - seg(t, sk.t0 + 1.1, sk.t0 + 1.4));
      text('다', 0, 80, { size: 240, weight: 800, fam: KR, col: P.red, align: 'center' }); g.restore();
    }
    const sp = seg(t, sk.t0 + 1.3, sk.t0 + 1.8); if (sp > 0) { rect(x0, 610, wGa * eo(sp), 14, P.blue); }
    rise('STEM', x0 + wGa / 2, 690, { size: 40, weight: 800, track: 8, align: 'center', col: P.blue }, sp);
    rise('가다 (gada) – to go', 1380, 470, { size: 40, weight: 500, fam: MIX, align: 'center' }, seg(t, sk.t0, sk.t0 + .4));
    const lk = T0('look'), lp = seg(t, lk, lk + .6);
    if (lp > 0) { const r = 170 * back(lp); ringS(x0 + wGa / 2, 480, r - 12, r, P.yel); }
    rise('WHAT IS THE LAST LETTER?', 960, 860, { size: 44, weight: 800, track: 4, align: 'center', col: P.red }, seg(t, lk + .4, lk + .9));
    g.restore();
  }
}

// =====================================================================================
// 3 THREE RULES
// =====================================================================================
const RULES = [
  { head: 'VOWEL', end: '+ 면 좋겠다', col: P.blue, ex: [['가다', '가', '면'], ['자다', '자', '면']] },
  { head: 'BATCHIM', end: '+ 으면 좋겠다', col: P.red, ex: [['먹다', '먹', '으면'], ['많다', '많', '으면']] },
  { head: 'ㄹ BATCHIM', end: '+ 면 좋겠다', col: P.ink, ex: [['살다', '살', '면'], ['만들다', '만들', '면']] }];
function scene3(t) {
  const e3 = SC(3).t1, out = 1 - eio(seg(t, e3 - .5, e3));
  g.save(); g.globalAlpha = out;
  RULES.forEach((r, i) => {
    const a = T0('rule', i), x = 120 + i * 580, w = 520, p = seg(t, a, a + .5); if (p <= 0) return;
    rect(x, 150, w, 620 * eo(p), P.paper); frameBox(x, 150, w, 620 * eo(p), P.tint, 4);
    card(x, 150, w, 110, r.col, p);
    if (p > .5) text(r.head, x + w / 2, 222, { size: 44, weight: 800, fam: MIX, col: P.paper, align: 'center', track: 4 });
    rise(r.end, x + w / 2, 330, { size: 52, weight: 800, fam: KR, align: 'center', col: r.col === P.ink ? P.ink : r.col }, seg(t, a + .4, a + .9));
    if (i === 2) { const z = seg(t, a + 1.6, a + 2.1); if (z > 0) { cross(x + w - 60, 330 - 18, 34, P.red, z); text('NO 으', x + w - 60, 380, { size: 22, weight: 700, fam: MIX, align: 'center', col: P.red }); } }
    r.ex.forEach((e, j) => {
      const l = koOf('ex', i, j); if (!l) return; const q = seg(t, l.t0 - .3, l.t0 + .2), y = 470 + j * 160;
      if (q <= 0) return;
      if (t > l.t0 - .3 && t < lend(l) + .3) rect(x + 16, y - 70, w - 32, 140, '#FBEFC4');
      rise(e[0] + ' →', x + w / 2, y - 18, { size: 34, weight: 500, fam: KR, align: 'center', col: '#69738A' }, q);
      rich(formParts(e[1], e[2], ' 좋겠다'), x + w / 2, y + 48, 54, { a: q });
    });
  });
  const sr = T0('sumrule'), sp = seg(t, sr, sr + .5);
  if (sp > 0) {
    rich([['VOWEL / ㄹ  →  ', P.ink], ['면', P.red, true]], 420, 870, 46, { a: sp, fam: MIX, weight: 800 });
    rich([['OTHER BATCHIM  →  ', P.ink], ['으면', P.red, true]], 420, 950, 46, { a: seg(t, sr + 1.4, sr + 1.9), fam: MIX, weight: 800 });
  }
  g.restore();
}

// =====================================================================================
// 4 POLITE OR CASUAL
// =====================================================================================
function people(x, y, s, close) {
  for (const [dx, col] of [[-1, P.blue], [1, P.red]]) { const xx = x + dx * (close ? 42 : 70) * s; disc(xx, y - 70 * s, 26 * s, P.yel); poly([[xx - 40 * s, y + 30 * s], [xx + 40 * s, y + 30 * s], [xx, y - 40 * s]], col); }
  if (close) { g.save(); g.translate(x, y - 140 * s); g.scale(.4 * s, .4 * s); icon('heart', 0); g.restore(); }
}
function scene4(t) {
  const e4 = SC(4).t1, out = 1 - eio(seg(t, e4 - .5, e4));
  const L4 = [{ ko: '좋겠다', r: 'joketda', tag: 'PLAIN', use: 'TO YOURSELF · DIARY', ic: 'diary' }, { ko: '좋겠어요', r: 'jokesseoyo', tag: 'POLITE', use: 'MOST PEOPLE', ic: 'polite' },
    { ko: '좋겠어', r: 'jokesseo', tag: 'CASUAL', use: 'CLOSE FRIENDS', ic: 'friends' }];
  g.save(); g.globalAlpha = out;
  L4.forEach((c, i) => {
    const a = T0('lvl', i), x = 150 + i * 570, w = 480, y = 200, h = 560, p = seg(t, a, a + .5); if (p <= 0) return;
    card(x, y, w, h, P.tint, p);
    if (p < .5) return;
    text(c.tag, x + w / 2, y + 70, { size: 34, weight: 800, track: 8, align: 'center', col: i === 1 ? P.red : P.ink });
    g.save(); g.translate(x + w / 2, y + 220);
    if (c.ic === 'diary') { g.scale(1.1, 1.1); icon('exam', t); } else people(0, 30, .9, c.ic === 'friends');
    g.restore();
    rich([[c.ko.slice(0, 2), P.blue], [c.ko.slice(2), i ? P.red : P.blue]], x + w / 2, y + 420, 76, { a: seg(t, a + .2, a + .6), weight: 800 });
    text(c.r, x + w / 2, y + 470, { size: 30, weight: 500, align: 'center' });
    text(c.use, x + w / 2, y + 525, { size: 24, weight: 700, track: 4, align: 'center', col: '#69738A' });
    const kl = koOf('lvlko', i); if (kl) speaker(t, x + w - 50, y + 60, kl.t0, lend(kl), P.ink);
  });
  const up = seg(t, T0('usepolite'), T0('usepolite') + .5);
  if (up > 0) { frameBox(720 - 12, 200 - 12, 504, 584, P.red, 10 * eo(up)); label('★ THIS LESSON', 960, 850, up, P.red, 34); }
  g.restore();
}

// =====================================================================================
// sentence card (scenes 5, 6): the Dreamer on the left, the sentence on the right
// =====================================================================================
function sentence(t, kl, el, ic, nextT, o = {}) {
  const a = kl.t0 - .5, b = nextT; if (t < a - .1 || t > b + .1) return;
  const p = vis(t, a, b, .45, .4), cx = o.cx ?? 1150;
  const S = kl.text.replace(/\.$/, '');
  rich(wishParts(S), cx, 430, o.size ?? 72, { a: p, weight: 700 });
  const rom = (kl.sub.match(/\(([^)]+)\)/) || [])[1] || '';
  rise(rom, cx, 520, { size: 34, weight: 500, align: 'center', col: '#69738A' }, seg(t, kl.t0, kl.t0 + .4) * p);
  if (el) rise(el.text, cx, 620, { size: 48, weight: 600, align: 'center' }, seg(t, el.t0, el.t0 + .4) * p);
  speaker(t, cx - 40, 270, kl.t0, lend(kl));
  if (el && o.cd !== false) { const n = nextLine(el); countdown(t, cx, 790, 64, lend(el) + .15, n ? n.t0 - .2 : lend(el) + 2, 'REPEAT'); }
  dreamer(t, 360, 560, .95, ic, p, { ct: seg(t, a, a + .5), ip: seg(t, a + .3, a + .8) });
}
const IC5 = ['sun', 'plane', 'bed', 'snow', 'house'];
function scene5(t) {
  const e5 = SC(5).t1, i5 = T0('ex5');
  rise('LISTEN · REPEAT', 960, 520, { size: 96, weight: 800, align: 'center', track: 8 }, seg(t, i5, i5 + .5), seg(t, koOf('s5', 0).t0 - .9, koOf('s5', 0).t0 - .5));
  for (let i = 0; i < 5; i++) {
    const kl = koOf('s5', i), el = enOf('s5m', i), nx = i < 4 ? koOf('s5', i + 1).t0 - .55 : T0('tip') - .3;
    sentence(t, kl, el, IC5[i], nx);
    if (t >= kl.t0 - .5 && t < nx) dots(t, i, 5, kl.t0 - .5, `WISH ${i + 1} / 5`);
  }
  // the tip: 쉽다 → 쉬우면
  const tp = T0('tip'), tk = koOf('tipko'), p = vis(t, tp, e5);
  if (p > 0) {
    rise('TIP', 960, 220, { size: 34, weight: 800, track: 10, align: 'center', col: P.red }, p);
    rich([['쉽다', P.ink], ['  →  ', '#69738A'], ['쉬우', P.ink], ['면', P.red, true]], 960, 380, 110, { a: p, weight: 800 });
    rise('“to be easy”   ㅂ → 우', 960, 470, { size: 40, weight: 500, fam: MIX, align: 'center' }, seg(t, tp + 1.5, tp + 2));
    const q = seg(t, tk.t0 - .3, tk.t0 + .2) * p;
    rich([['시험이 ', P.ink], ['쉬우', P.ink], ['면', P.red, true], [' 좋겠어요', P.blue, true]], 960, 650, 70, { a: q });
    rise('I hope the test is easy.', 960, 740, { size: 42, weight: 600, align: 'center' }, q);
    speaker(t, 520, 625, tk.t0, lend(tk));
  }
}

// =====================================================================================
// 6 A STRONGER WISH: 았/었으면 좋겠어요
// =====================================================================================
function scene6(t) {
  const e6 = SC(6).t1, a = T0('past'), out = 1 - eio(seg(t, e6 - .5, e6));
  g.save(); g.globalAlpha = out;
  const k0 = koOf('pastko', 0);
  const fp = vis(t, a, k0.t0 - .6);
  if (fp > 0) {
    rich([['STEM + ', P.ink], ['았/었으면', P.red, true], [' 좋겠어요', P.blue, true]], 960, 420, 96, { a: fp, weight: 800, fam: MIX });
    rise('PAST TENSE INSIDE  =  A STRONGER WISH', 960, 530, { size: 40, weight: 700, track: 4, align: 'center' }, seg(t, a + 1, a + 1.5) * fp);
    // the meter: one heart grows into three
    const sp = seg(t, T0('strong'), T0('strong') + 1.6);
    for (let i = 0; i < 3; i++) { const k = back(seg(sp, i / 3, i / 3 + .35)); if (k <= 0) continue; g.save(); g.translate(840 + i * 120, 690); g.scale(k * .8, k * .8); g.globalAlpha = fp * out; icon('heart', t); g.restore(); }
    rise('“I REALLY HOPE”', 960, 820, { size: 48, weight: 800, track: 4, align: 'center', col: P.red }, seg(t, T0('strong') + 1.2, T0('strong') + 1.7) * fp);
  }
  sentence(t, k0, enOf('pastm', 0), 'exam', koOf('pastko', 1).t0 - .55, { cd: false, size: 64 });
  sentence(t, koOf('pastko', 1), enOf('pastm', 1), 'summer', e6 - .3, { cd: false, size: 64 });
  g.restore();
}

// =====================================================================================
// 7 WANT OR WISH?
// =====================================================================================
function scene7(t) {
  const e7 = SC(7).t1, a = T0('vs'), out = 1 - eio(seg(t, e7 - .5, e7)), v2 = T0('vs2');
  g.save(); g.globalAlpha = out;
  const panels = [{ x: 100, col: P.blue, h: '-고 싶어요', s: 'I WANT TO', d: 'WHAT I DO MYSELF' }, { x: 1000, col: P.red, h: '-(으)면 좋겠어요', s: 'I WISH · I HOPE', d: 'WEATHER · LUCK · OTHER PEOPLE' }];
  panels.forEach((pn, i) => {
    const pa = i ? T0('vs', 1) : a, p = seg(t, pa, pa + .5); if (p <= 0) return;
    const w = 820; rect(pn.x, 150, w, 640 * eo(p), P.paper); frameBox(pn.x, 150, w, 640 * eo(p), P.tint, 4);
    card(pn.x, 150, w, 130, pn.col, p);
    if (p > .5) text(pn.h, pn.x + w / 2, 236, { size: 60, weight: 800, fam: KR, col: P.paper, align: 'center' });
    rise(pn.s, pn.x + w / 2, 350, { size: 50, weight: 800, align: 'center', track: 4 }, seg(t, pa + .3, pa + .8));
    rise(pn.d, pn.x + w / 2, 400, { size: 24, weight: 700, align: 'center', track: 4, col: '#69738A' }, seg(t, pa + .5, pa + 1));
    // icons
    const ip = seg(t, pa + .6, pa + 1.1);
    if (ip > 0) { g.save(); g.translate(pn.x + w / 2, 500); g.scale(back(ip), back(ip));
      if (!i) { disc(0, -30, 30, P.yel); poly([[-44, 60], [44, 60], [0, -6]], P.blue); arrow(60, 20, 170, 20, P.ink, 1); }
      else { for (const [dx, nm] of [[-150, 'sun'], [0, 'star'], [150, 'heart']]) { g.save(); g.translate(dx, 10); g.scale(.7, .7); icon(nm, t); g.restore(); } }
      g.restore(); }
    const kl = koOf('vsko', i), q = seg(t, kl.t0 - .3, kl.t0 + .2) * (1 - eio(seg(t, v2 - .3, v2)));
    if (q > 0) {
      if (!i) rich([['한국에 ', P.ink], ['가', P.ink], ['고 싶어요', P.blue, true]], pn.x + w / 2, 650, 52, { a: q });
      else rich(wishParts(kl.text), pn.x + w / 2, 650, 52, { a: q });
      const m = (kl.sub.split(' – ')[1] || ''); rise(m, pn.x + w / 2, 720, { size: 34, weight: 600, align: 'center' }, q);
      speaker(t, pn.x + w - 60, 560, kl.t0, lend(kl));
    }
  });
  const p2 = seg(t, v2 + 1.2, v2 + 1.7), p3 = seg(t, v2 + 4.2, v2 + 4.7);
  if (p2 > 0) {
    g.save(); g.globalAlpha = out * eo(p2); rect(100, 590, 1720, 200, P.paper); g.restore();
    rich([['당신이 행복하', '#8A93A6'], ['고 싶어요', '#8A93A6']], 140, 660, 50, { a: p2, align: 'left' });
    const wX = measure('당신이 행복하고 싶어요', 50, 700, KR); if (p2 > .5) rect(136, 642, (wX + 8) * eio(seg(t, v2 + 1.6, v2 + 2.2)), 7, P.red);
    cross(140 + wX + 60, 645, 40, P.red, seg(t, v2 + 1.8, v2 + 2.3));
    rich(wishParts('당신이 행복하면 좋겠어요'), 140, 760, 50, { a: p3, align: 'left' });
    check(140 + measure('당신이 행복하면 좋겠어요', 50, 700, KR) + 60, 745, 44, P.blue, seg(t, v2 + 4.5, v2 + 5));
  }
  g.restore();
}

// =====================================================================================
// 8 YOUR TURN: make the form, then listen
// =====================================================================================
const PR = [['오다', 'to come', '오', '면'], ['읽다', 'to read', '읽', '으면'], ['놀다', 'to play', '놀', '면'], ['받다', 'to receive', '받', '으면'], ['만나다', 'to meet', '만나', '면'], ['작다', 'to be small', '작', '으면']];
function scene8(t) {
  const e8 = SC(8).t1, r = T0('rules');
  const k0 = koOf('pr', 0), ip = vis(t, r, k0.t0 - k0.lead - .2);
  if (ip > 0) {
    g.save(); g.globalAlpha = ip;
    const xs = [420, 960, 1500], lab = ['SEE THE VERB', 'SAY THE WISH', 'LISTEN · CHECK'];
    xs.forEach((x, i) => { const p = seg(t, r + .3 + i * .4, r + .8 + i * .4); card(x - 170, 380, 340, 220, [P.tint, P.yel, P.tint][i], p);
      if (p > .5) { text(['가다', '가면 좋겠어요', ''][i], x, 505, { size: i === 1 ? 40 : 72, weight: 800, fam: KR, align: 'center', col: i === 1 ? P.red : P.ink }); if (i === 2) { g.save(); g.translate(x - 10, 490); speaker(1e9, 0, 0, -1, 1e9); g.restore(); } }
      label(lab[i], x, 670, p, P.ink, 30); if (i < 2) arrow(x + 190, 490, x + 350, 490, P.ink, seg(t, r + .7 + i * .4, r + 1 + i * .4)); });
    g.restore();
  }
  PR.forEach((v, i) => {
    const kl = koOf('pr', i), a = kl.t0 - kl.lead, b = i < PR.length - 1 ? (koOf('pr', i + 1).t0 - koOf('pr', i + 1).lead) : e8 - .4;
    if (t < a - .4 || t > b + .1) return;
    const p = vis(t, a - .3, b, .4, .35);
    dots(t, i, PR.length, a - .3, `VERB ${i + 1} / ${PR.length}`);
    g.save(); g.globalAlpha = p;
    rise(v[0], 760, 470, { size: 190, weight: 800, fam: KR, align: 'center' }, p);
    rise(v[1], 760, 560, { size: 48, weight: 500, align: 'center' }, p);
    countdown(t, 1400, 400, 90, a + .2, kl.t0 - .15, 'MAKE THE WISH');
    const q = seg(t, kl.t0 - .15, kl.t0 + .3);
    if (q > 0) { rect(160, 640, 1600 * eo(q), 200, '#FBEFC4'); rich(formParts(v[2], v[3]), 960, 775, 96, { a: q, weight: 800 }); speaker(t, 260, 740, kl.t0, lend(kl)); check(1660, 740, 60, P.blue, seg(t, kl.t0 + .4, kl.t0 + .8)); }
    g.restore();
  });
}

// =====================================================================================
// 9 MINI QUIZ
// =====================================================================================
const QZ = [{ v: '먹다', m: 'to eat', opt: [['먹', '면'], ['먹', '으면']], ans: 1 }, { v: '살다', m: 'to live', opt: [['살', '면'], ['살', '으면']], ans: 0 }];
function scene9(t) {
  const e9 = SC(9).t1;
  for (let q = 0; q < 3; q++) {
    const ask = enOf('ask', q), ans = enOf('ans', q), a = ask.t0 - .3, b = q < 2 ? enOf('ask', q + 1).t0 - .4 : e9 - .4;
    if (t < a - .3 || t > b + .1) continue;
    const p = vis(t, a, b, .4, .35); g.save(); g.globalAlpha = p;
    dots(t, q, 3, a, `QUESTION ${q + 1} / 3`);
    countdown(t, 1700, 300, 80, lend(ask) + .1, ans.t0 - .15, 'THINK');
    const done = seg(t, ans.t0, ans.t0 + .4);
    if (q < 2) {
      const Z = QZ[q];
      rich([[Z.v, P.ink]], 960, 290, 130, { a: p, weight: 800 }); rise(Z.m, 960, 360, { size: 44, weight: 500, align: 'center' }, p);
      Z.opt.forEach((o, j) => { const x = 260 + j * 760, ok = j === Z.ans, c = seg(t, a + .4 + j * .2, a + .9 + j * .2);
        card(x, 470, 640, 240, done > 0 && ok ? P.yel : P.tint, c);
        if (c > .5) { text(j ? 'B' : 'A', x + 50, 530, { size: 36, weight: 800, col: P.red });
          g.save(); g.globalAlpha = p * (done > 0 && !ok ? 1 - .6 * done : 1); rich(formParts(o[0], o[1]), x + 320, 625, 64, { a: 1, weight: 800 }); g.restore(); }
        if (ok) check(x + 580, 530, 50, P.blue, done); else cross(x + 580, 530, 40, P.red, done);
      });
    } else {
      rise('“I hope it snows tomorrow.”', 960, 330, { size: 70, weight: 600, align: 'center' }, p);
      g.save(); g.translate(960, 520); g.scale(1.1 * eo(p), 1.1 * eo(p)); icon('snow', t); g.restore();
      const kl = koOf('ansko', 2), r = seg(t, kl.t0 - .3, kl.t0 + .2);
      if (r > 0) { rect(160, 640, 1600 * eo(r), 200, '#FBEFC4'); rich(wishParts(kl.text), 960, 770, 76, { a: r }); rise('naeil nuni omyeon jokesseoyo', 960, 820, { size: 30, weight: 500, align: 'center', col: '#69738A' }, r); speaker(t, 260, 740, kl.t0, lend(kl)); }
    }
    g.restore();
  }
  const qa = SC(9).t0 + 4; rise('QUIZ TIME!', 960, 540, { size: 130, weight: 800, align: 'center', track: 8, col: P.red }, seg(t, qa, qa + .4), seg(t, enOf('ask', 0).t0 - .7, enOf('ask', 0).t0 - .3));
}

// =====================================================================================
// 10 SUMMARY · COMMENTS · BYE
// =====================================================================================
function scene10(t) {
  const s = T0('sum'), c = T0('comment'), by = T0('bye');
  const p = seg(t, s, s + .5);
  const blocks = [[120, 470, P.ink, 'STEM', 'VERB − 다'], [690, 470, P.red, '면 / 으면', 'VOWEL·ㄹ → 면 · OTHERS → 으면'], [1260, 540, P.blue, '좋겠어요', '= I WISH · I HOPE']];
  blocks.forEach(([x, w, col, k, cap], i) => { const q = seg(t, s + .4 + i * .5, s + .9 + i * .5); card(x, 180, w, 170, col, q);
    if (q > .5) text(k, x + w / 2, 290, { size: i ? 70 : 60, weight: 800, fam: MIX, col: P.paper, align: 'center', track: i ? 0 : 6 });
    rise(cap, x + w / 2, 410, { size: 24, weight: 700, fam: MIX, align: 'center', track: 2 }, q);
    if (i < 2) plus(x + w + 50, 265, 50, P.ink, q); });
  // the comment card
  const cp = seg(t, c, c + .5);
  if (cp > 0) {
    card(140, 520, 1040, 300, P.tint, cp); poly([[300, 820], [380, 820], [280, 900]], P.tint);
    if (cp > .5) { text('YOUR WISH IN THE COMMENTS', 190, 600, { size: 30, weight: 800, track: 4, col: P.red });
      rich([['_____ ', P.ink], ['(으)면', P.red, true], [' 좋겠어요!', P.blue, true]], 190, 730, 80, { a: 1, align: 'left', weight: 800 }); }
  }
  dreamer(t, 1560, 690, .8, 'star', seg(t, c, c + .6), { ct: seg(t, c + .3, c + .9), ip: seg(t, c + .6, c + 1.1) });
  const bp = seg(t, by, by + .5); if (bp > 0) { card(140, 860, 420, 100, P.red, bp); if (bp > .5) text('SUBSCRIBE', 350, 928, { size: 46, weight: 800, track: 6, col: P.paper, align: 'center' }); }
}
function endScreen(t) {
  const a = END, p = seg(t, a, a + .6);
  rise('KOREAN GRAMMAR', 960, 200, { size: 40, weight: 700, track: 10, align: 'center' }, p);
  rich([['-(으)면', P.red], [' 좋겠다', P.blue]], 960, 330, 110, { a: p, weight: 800 });
  rise('I WISH · I HOPE', 960, 420, { size: 48, weight: 800, track: 6, align: 'center' }, seg(t, a + .3, a + .9));
  const q = seg(t, a + .6, a + 1.2); card(260, 520, 640, 360, P.tint, q); card(1020, 520, 640, 360, P.tint, seg(t, a + .8, a + 1.4));
  label('NEXT LESSON', 580, 920, q); label('SUBSCRIBE', 1340, 920, seg(t, a + .8, a + 1.4));
}
// =====================================================================================
// subtitles: a paper block fixed to the bottom-right corner, a red bar on its left edge
// =====================================================================================
function wrap(s, maxW) { const ws = s.split(' '), out = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { out.push(cur); cur = w; } else cur = tt; } if (cur) out.push(cur); return out; }
function subtitles(t) {
  if (Q.get('subs') === '0' || t >= END) return;
  const i = LINES.findIndex(l => t >= l.t0 - .05 && t < l.t0 + Math.max(l.dur + .5, 1.8)); if (i < 0) return;
  const l = LINES[i], nx = LINES[i + 1]; if (nx && t >= nx.t0 - .05) return;
  font(36, 500, MIX, 0); const ls = wrap(l.sub, 1060), w = Math.max(...ls.map(x => g.measureText(x).width)) + 64, h = ls.length * 48 + 34, x = W - 60 - w, y = H - 52 - h;
  rect(x, y, w, h, P.paper); rect(x, y, 8, h, P.red);
  g.fillStyle = P.ink; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; ls.forEach((s, k) => g.fillText(s, x + 36, y + 50 + k * 48));
}

// =====================================================================================
// frame: scene, camera push, colour sweep at each scene change, paper finish, subtitles
// =====================================================================================
const SCENES = [null, scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9, scene10], NS = 10;
const SWEEP = [null, P.blue, P.yel, P.red, P.blue, P.yel, P.red, P.blue, P.yel, P.red, P.blue, P.yel];
function sceneAt(t) { if (t >= END) return NS + 1; for (let n = NS; n >= 1; n--) if (t >= SC(n).t0) return n; return 1; }
function drawScene(n, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); rect(0, 0, W, H, P.paper);
  if (n === NS + 1) { endScreen(t); return; }
  const s = SC(n), k = 1 + .02 * eio(seg(t, s.t0, s.t1));
  g.setTransform(k, 0, 0, k, W / 2 * (1 - k), H * .42 * (1 - k));
  if (n >= 2) chapter(t, n);
  SCENES[n](t);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function frame(t) {
  const n = sceneAt(t);
  const tb = n <= NS ? (n < NS ? SC(n + 1).t0 : END) : null, ta = n > 1 ? (n === NS + 1 ? END : SC(n).t0) : null;
  if (tb != null && t > tb - .45) sweep(t, tb, n, n + 1);
  else if (ta != null && t < ta + .45) sweep(t, ta, n - 1, n);
  else drawScene(n, t);
  g.setTransform(1, 0, 0, 1, 0, 0); finish(); subtitles(t);
}
// through a shape: a band of colour crosses the frame; the next scene is behind it
function sweep(t, tb, nOld, nNew) {
  const p = seg(t, tb - .45, tb + .45), col = SWEEP[Math.min(NS + 1, nNew)] || P.blue;
  if (p < .5) { drawScene(nOld, t); rect(0, 0, W * eio(p * 2), H, col); }
  else { drawScene(nNew, t); const q = eio((p - .5) * 2); rect(W * q, 0, W * (1 - q), H, col); }
}
window.render = t => frame(t + FROM);
window.DUR = DUR - FROM;
window.EV = (() => {
  const ev = [];
  for (const l of LINES) ev.push({ t: l.t0, type: 'vo', id: l.id });
  for (let n = 2; n <= NS; n++) ev.push({ t: SC(n).t0 - .4, type: 'whoosh' }, { t: SC(n).t0 + .5, type: 'clack' });
  ev.push({ t: END - .4, type: 'whoosh' });
  for (let i = 0; i < 6; i++) { const l = koOf('pr', i); ev.push({ t: l.t0 - l.lead, type: 'tick' }, { t: l.t0 + .5, type: 'chime' }); }
  for (let q = 0; q < 3; q++) ev.push({ t: enOf('ans', q).t0, type: 'chime' });
  for (let i = 0; i < 5; i++) ev.push({ t: koOf('s5', i).t0 - .5, type: 'pop' });
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
