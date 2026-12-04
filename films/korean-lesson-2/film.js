// "Learn Korean Alphabet | Hangul Part 1 – Korean Vowels" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Each vowel is built from the three Hangul shapes:
// the sky dot (red, the protagonist), the earth line (blue) and the standing person line (ink). ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR'].map(f => document.fonts.load(f, '한글ㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠ아어오우이하늘땅사람모음음절연습퀴즈다음시간에만나요ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ유요여야')));

// ---------- palette: obangsaek, the five traditional Korean colours, given Bauhaus roles ----------
const P = { paper: '#F7F4EC', red: '#D7383B', blue: '#2448A8', yel: '#F3BE2E', tint: '#DCE3EC', ink: '#1A2238', light: '#F7F4EC', grey: '#B9C2CF' };
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const back = (t, s = 1.7) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };

// ---------- timeline lookups ----------
const LINES = TL.lines, KEY = k => JSON.stringify(k);
const byKey = {}; for (const l of LINES) { const s = KEY(l.k); (byKey[s] = byKey[s] || []).push(l); }
const LK = (...k) => (byKey[KEY(k.length === 1 ? k[0] : k)] || [])[0];
const LKS = (...k) => byKey[KEY(k.length === 1 ? k[0] : k)] || [];
const T0 = (...k) => { const l = LK(...k); if (!l) throw new Error('no key ' + KEY(k)); return l.t0; };
const T1 = (...k) => { const l = LK(...k); return l.t0 + l.dur; };
const SC = n => TL.scenes[n - 1];
const sceneLines = n => LINES.filter(l => l.scene === n);
const nextAfter = l => LINES[LINES.indexOf(l) + 1];
const DUR = TL.dur, END = TL.end;

// ---------- vowel data and geometry (unit cell; P = person line, E = earth line, S = sky stroke, once a dot) ----------
const VOW = [
  { ch: 'ㅏ', syl: '아', rom: 'A', like: "'ah'", lips: 'OPEN WIDE', m: 'ah' },
  { ch: 'ㅓ', syl: '어', rom: 'EO', like: "'uh'", lips: 'OPEN, RELAXED', m: 'uh' },
  { ch: 'ㅗ', syl: '오', rom: 'O', like: "'oh'", lips: 'ROUNDED', m: 'oh' },
  { ch: 'ㅜ', syl: '우', rom: 'U', like: "'oo'", lips: 'ROUNDED, PUSHED FORWARD', m: 'oo' },
  { ch: 'ㅡ', syl: '으', rom: 'EU', like: 'no perfect English match', lips: 'RELAXED, SPREAD', m: 'eu' },
  { ch: 'ㅣ', syl: '이', rom: 'I', like: "'ee'", lips: 'SPREAD A LITTLE', m: 'ee' },
  { ch: 'ㅑ', syl: '야', rom: 'YA', like: "'ya'", lips: 'OPEN WIDE', m: 'ah', base: 0 },
  { ch: 'ㅕ', syl: '여', rom: 'YEO', like: "'yuh'", lips: 'OPEN, RELAXED', m: 'uh', base: 1 },
  { ch: 'ㅛ', syl: '요', rom: 'YO', like: "'yo'", lips: 'ROUNDED', m: 'oh', base: 2 },
  { ch: 'ㅠ', syl: '유', rom: 'YU', like: "'you'", lips: 'ROUNDED, PUSHED FORWARD', m: 'oo', base: 3 },
];
const pv = (x) => ({ k: 'P', x0: x, y0: .08, x1: x, y1: .92 }), eh = (y) => ({ k: 'E', x0: .08, y0: y, x1: .92, y1: y });
const sh = (x0, x1, y) => ({ k: 'S', x0, y0: y, x1, y1: y }), sv = (x, y0, y1) => ({ k: 'S', x0: x, y0, x1: x, y1 });
const GEO = {
  'ㅏ': [pv(.40), sh(.40, .72, .47)], 'ㅓ': [pv(.60), sh(.28, .60, .47)], 'ㅗ': [eh(.70), sv(.50, .40, .70)], 'ㅜ': [eh(.32), sv(.50, .32, .62)],
  'ㅡ': [eh(.50)], 'ㅣ': [pv(.50)], 'ㅑ': [pv(.40), sh(.40, .72, .36), sh(.40, .72, .60)], 'ㅕ': [pv(.60), sh(.28, .60, .36), sh(.28, .60, .60)],
  'ㅛ': [eh(.70), sv(.37, .40, .70), sv(.63, .40, .70)], 'ㅠ': [eh(.32), sv(.37, .32, .62), sv(.63, .32, .62)],
};
// stroke order (indices into GEO): top to bottom, left to right
const ORDER = { 'ㅏ': [0, 1], 'ㅓ': [1, 0], 'ㅗ': [1, 0], 'ㅜ': [0, 1], 'ㅡ': [0], 'ㅣ': [0], 'ㅑ': [0, 1, 2], 'ㅕ': [1, 2, 0], 'ㅛ': [1, 2, 0], 'ㅠ': [0, 1, 2] };
const isFlat = ch => GEO[ch][0].k === 'E';

// ---------- drawing kit: flat fills, hard edges ----------
function disc(x, y, r, col) { if (r <= 0) return; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ringS(x, y, r0, r1, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r1, 0, TAU); g.arc(x, y, r0, 0, TAU, true); g.fill(); }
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

// one Hangul vowel, built from its strokes. o.grow: long line drawn (0→1); o.dot[k]: sky element k (0 nothing, 0→.5 dot drops in,
// .5→1 dot stretches into a short stroke); o.reg: sub-rect [rx, ry, rw, rh] of the cell; o.mono: one colour; o.th: stroke thickness
function vowel(ch, x, y, s, o = {}) {
  const { grow = 1, dot = null, reg = [0, 0, 1, 1], mono = null, th = s * .095 } = o;
  const X = u => x + (reg[0] + u * reg[2]) * s, Y = v => y + (reg[1] + v * reg[3]) * s;
  let si = 0;
  for (const e of GEO[ch]) {
    if (e.k !== 'S') {
      const col = mono || (e.k === 'P' ? P.ink : P.blue), gr = clamp(grow); if (gr <= 0) continue;
      if (e.k === 'P') rect(X(e.x0) - th / 2, Y(e.y0), th, (Y(e.y1) - Y(e.y0)) * gr, col);
      else rect(X(e.x0), Y(e.y0) - th / 2, (X(e.x1) - X(e.x0)) * gr, th, col);
      continue;
    }
    const m = dot ? clamp(dot[si] ?? dot[0]) : 1; si++;
    if (m <= 0) continue;
    const col = mono || P.red, cx = (X(e.x0) + X(e.x1)) / 2, cy = (Y(e.y0) + Y(e.y1)) / 2, hor = e.y0 === e.y1;
    const L = hor ? X(e.x1) - X(e.x0) : Y(e.y1) - Y(e.y0);
    if (m < .5) {   // the dot drops in from above and lands with a small squash
      const p = m / .5, yy = cy - (1 - back(p, 1.2)) * s * .35, r = th * .78;
      disc(cx, yy, r * clamp(p * 3), col);
    } else {       // the dot stretches along the stroke and its ends turn square
      const p = eio((m - .5) / .5), len = lerp(th * 1.56, L, p), thk = lerp(th * 1.56, th, p), rad = lerp(thk / 2, 0, p);
      g.fillStyle = col; g.beginPath();
      if (hor) g.roundRect(cx - len / 2, cy - thk / 2, len, thk, rad); else g.roundRect(cx - thk / 2, cy - len / 2, thk, len, rad);
      g.fill();
    }
  }
}
// the dot→stroke morph for a vowel that starts at time t0 (long line first, then each sky dot drops and stretches)
function buildAt(t, t0, ch) {
  const n = GEO[ch].filter(e => e.k === 'S').length, dot = [];
  for (let k = 0; k < n; k++) dot.push(seg(t, t0 + .55 + k * .22, t0 + .95 + k * .22) * .5 + seg(t, t0 + 1.15 + k * .1, t0 + 1.6 + k * .1) * .5);
  return { grow: eio(seg(t, t0, t0 + .55)), dot };
}
// a syllable block: the silent ㅇ (a ring) and a vowel, laid out the Korean way (circle left of a standing vowel, on top of a flat one)
function block(ch, x, y, s, t = 1e9, t0 = -1e9, o = {}) {
  const flat = isFlat(ch), th = s * .085, pr = eo(seg(t, t0, t0 + .5));
  const cx = flat ? x + s * .5 : x + s * .3, cy = flat ? y + s * .27 : y + s * .5, r = flat ? s * .19 : s * .2;
  if (pr > 0) ringS(cx, cy, Math.max(0, r * pr - th), r * pr, o.ringCol || P.ink);
  const b = buildAt(t, t0 + .25, ch);
  vowel(ch, x, y, s, { ...b, reg: flat ? [.04, .42, .92, .58] : [.5, .02, .46, .96], th, mono: o.mono });
}
// the Korean practice-notebook cell: a square with a dashed cross guide
function cell(x, y, s, col = P.tint, dash = true) {
  line([[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]], col, 3);
  if (dash) { line([[x + s / 2, y + 8], [x + s / 2, y + s - 8]], col, 2, [12, 10]); line([[x + 8, y + s / 2], [x + s - 8, y + s / 2]], col, 2, [12, 10]); }
}
// mouth shape: the lips (yellow) around the opening (ink), morphing between vowels
const MOUTH = { ah: [1, .78], uh: [.82, .58], oh: [.5, .5], oo: [.34, .34], eu: [1.06, .15], ee: [1, .24] };
function mouth(x, y, s, m, p = 1) {
  const [w, h] = MOUTH[m]; if (p <= 0) return; const k = back(p, 1.2);
  g.fillStyle = P.yel; g.beginPath(); g.ellipse(x, y, (w * s / 2 + s * .12) * k, (h * s / 2 + s * .1) * k, 0, 0, TAU); g.fill();
  g.fillStyle = P.ink; g.beginPath(); g.ellipse(x, y, w * s / 2 * k, h * s / 2 * k, 0, 0, TAU); g.fill();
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
// chapter card at the head of each scene: the number climbs out of its slot, the title follows, construction lines frame it
// =====================================================================================
const KO_TITLE = { 2: '한글', 3: '모음', 4: '모음', 5: '음절', 6: '연습', 7: '퀴즈', 8: '다음 시간에 만나요' };
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 8 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) disc(1650, lerp(250, 490, back(dp, 1.2)), 70 * clamp(dp * 3) * (1 - eio(seg(t, b, b + .4))), P.red);
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12 }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise(`LESSON 2 · HANGUL PART 1`, 1504, 610 + 60, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}

// progress: ten squares, learned ones in ink, the current one red
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 10; i++) { const k = back(seg(t, a + i * .04, a + .3 + i * .04)), s = 26 * k;
    rect(1468 + i * 34 + (26 - s) / 2, 74 + (26 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`VOWEL ${String(cur + 1).padStart(2, '0')} / 10`, 1468, 140, { size: 22, weight: 700, track: 5 }, p);
}

// =====================================================================================
// one vowel lesson screen (scenes 3 and 4)
// =====================================================================================
function vowelScreen(t, i, opt = {}) {
  const v = VOW[i], tn = T0(['name', i]), tt = T0(['tip', i]), lm = LK(['model', i]), la = LK(['again', i]), lr = LK(['repeat', i]);
  const CX = 150, CY = 160, CS = 600;
  // the notebook cell and the yellow square tucked behind its corner
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`VOWEL ${String(i + 1).padStart(2, '0')}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  vowel(v.ch, CX + CS * .1, CY + CS * .1, CS * .8, { ...buildAt(t, tn, v.ch) });
  // stroke-order numbers on the first build of each letter
  const op = seg(t, tn + 1.7, tn + 2.1) * (1 - seg(t, tt + 3, tt + 3.4));
  if (op > 0) ORDER[v.ch].forEach((ei, k) => { const e = GEO[v.ch][ei], U = u => CX + CS * (.1 + .8 * u), V = w => CY + CS * (.1 + .8 * w);
    let x, y;
    if (e.k === 'P') { x = U(e.x0) - 46; y = V(e.y0) + 10; }
    else if (e.k === 'E') { x = U(e.x0) - 10; y = V(e.y0) - 44; }
    else if (e.y0 === e.y1) { if (e.x1 > (GEO[v.ch][0].x0 + .01)) { x = U((e.x0 + e.x1) / 2) + 20; y = V(e.y0) - 42; } else { x = U(e.x0) - 40; y = V(e.y0); } }
    else { if (e.y0 < GEO[v.ch][0].y0 - .01) { x = U(e.x0); y = V(e.y0) - 42; } else { x = U(e.x0) - 42; y = V((e.y0 + e.y1) / 2) + 20; } }
    disc(x, y, 22 * back(op), P.ink); if (op > .5) text(String(k + 1), x, y + 1, { size: 26, weight: 700, col: P.light, align: 'center', base: 'middle' }); });
  // right page: romanisation, the sound, the lips
  rise(v.rom, 880, 400, { size: 250, weight: 800, track: -6 }, seg(t, tn + .2, tn + .7));
  rise(`sounds like ${v.like}`, 888, 478, { size: 44, weight: 500 }, seg(t, tt, tt + .5));
  const mp = seg(t, tt + .3, tt + .8);
  if (mp > 0) { mouth(1010, 640, 200, v.m, mp); rise('LIPS', 1150, 610, { size: 22, weight: 700, track: 6, col: P.grey }, mp); rise(v.lips, 1150, 652, { size: 30, weight: 600, track: 2 }, seg(t, tt + .5, tt + 1)); }
  // in print: the real glyph, set in Noto Sans KR on a blue square
  const pp = back(seg(t, tn + 1.6, tn + 2.1)); if (pp > 0) { const s = 200 * pp; rect(1600 + (200 - s), 160, s, s, P.blue);
    if (pp > .9) text(v.ch, 1700, 262, { size: 150, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); rise('IN PRINT', 1600, 400, { size: 22, weight: 700, track: 6 }, seg(t, tn + 1.9, tn + 2.3)); }
  // the y-vowels: one more stroke, a y in front
  if (v.base != null) { const rp = seg(t, tt, tt + .4); if (rp > 0) {
    const b = VOW[v.base], x0 = 1560, y0 = 470; rise('ONE MORE STROKE', x0, y0, { size: 22, weight: 700, track: 5, col: P.grey }, rp);
    vowel(b.ch, x0, y0 + 20, 90, { mono: P.ink, grow: eo(rp) }); plus(x0 + 120, y0 + 65, 34, P.ink, seg(t, tt + .2, tt + .6));
    disc(x0 + 168, y0 + 65, 11 * back(seg(t, tt + .4, tt + .8)), P.red); equals(x0 + 214, y0 + 65, 30, P.ink, seg(t, tt + .6, tt + 1));
    vowel(v.ch, x0 + 240, y0 + 20, 90, { mono: P.ink, grow: eo(seg(t, tt + .8, tt + 1.2)) });
    text(`${b.rom} → ${v.rom}`, x0, y0 + 160, { size: 30, weight: 600, track: 2, col: P.ink }); } }
  // listening and repeating
  const wr = measure(v.rom, 250, 800, SANS, -6);
  for (const l of [lm, la].filter(Boolean)) speaker(t, 880 + wr + 70, 300, l.t0, l.t0 + l.dur);
  const pauses = [];
  if (lr) pauses.push([lr.t0 + lr.dur + .15, la.t0 - .1]);
  if (!lr && lm) pauses.push([lm.t0 + lm.dur + .15, la.t0 - .1]);
  if (la) { const nx = nextAfter(la); pauses.push([la.t0 + la.dur + .15, nx.t0 - .15]); }
  for (const [a, b] of pauses) countdown(t, 1690, 640, 78, a, b);
  progress(t, i, tn - .5);
}
// a whip between vowel screens: the old screen leaves left, the new arrives from the right, long construction lines carry the speed
function whip(t, tb, drawOld, drawNew) {
  const p = eio(seg(t, tb - .35, tb + .35));
  if (p <= 0) { drawOld(); return; } if (p >= 1) { drawNew(); return; }
  g.save(); g.translate(-W * p, 0); drawOld(); g.restore();
  g.save(); g.translate(W * (1 - p), 0); drawNew(); g.restore();
  for (let k = 0; k < 3; k++) { const y = 300 + k * 190, x = W * (1.2 - p * 1.6) + k * 140; rect(x, y, 700, 4, P.grey); }
}

// row of letters (recaps): highlight per clip
function letterRow(t, idx, x0, y0, s, gap, a, hl = [], o = {}) {
  idx.forEach((i, k) => { const x = x0 + k * (s + gap), v = VOW[i], h = hl[k] || 0;
    const ap = seg(t, a + k * .12, a + .4 + k * .12); if (ap <= 0) return;
    if (h > 0) rect(x - 14, y0 - 14, s + 28, (s + 28) * eo(h), P.yel);
    rect(x, y0, s, s, P.paper); cell(x, y0, s, P.grey, true);
    vowel(v.ch, x + s * .12, y0 + s * .12, s * .76, { grow: eo(ap), dot: [seg(t, a + .2 + k * .12, a + .9 + k * .12)], mono: o.dim && o.dim(k) ? P.grey : null });
    rise(v.rom, x + s / 2, y0 + s + 76, { size: 56, weight: 800, align: 'center', col: o.dim && o.dim(k) ? P.grey : P.ink }, seg(t, a + .3 + k * .12, a + .7 + k * .12));
  });
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;

// =====================================================================================
// SCENE 1 · WELCOME
// =====================================================================================
const L1 = sceneLines(1);
function scene1(t) {
  const out = L1[L1.length - 1].t0 + .6;            // after "Let's get started!" everything leaves
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  disc(186, lerp(120, 214, back(seg(t, 1.0, 1.5), 1.2)), 18 * clamp(seg(t, 1.0, 1.2) * 3) * (1 - eio(seg(t, out, out + .3))), P.red);
  rise('LESSON 2', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('1', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  // 한글 sits on a yellow square when the teacher names it
  const th = T0('hangul'), hp = back(seg(t, th + 3.0, th + 3.5)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 230 * hp, 104, P.yel);
  rise('한글', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, 3.2, 3.8), seg(t, out + .2, out + .7));
  // right page: the ten vowels build themselves, one cell at a time, then the page changes with the narration
  const L = n => L1[n].t0;
  wipe(t, 3.0, L(4) - .3, 1060, 150, 800, 680, () => {
    for (let i = 0; i < 10; i++) { const c = i % 5, r = (i / 5) | 0, x = 1110 + c * 150, y = 210 + r * 230, s = 128, a = 3.3 + i * .32;
      const h = seg(t, L(3) + .4 + i * .45, L(3) + .7 + i * .45) * (1 - seg(t, L(3) + 1 + i * .45, L(3) + 1.4 + i * .45));
      if (h > 0) rect(x - 10, y - 10, s + 20, (s + 20) * h, P.yel);
      cell(x, y, s, P.tint, false); vowel(VOW[i].ch, x + 14, y + 14, s - 28, buildAt(t, a, VOW[i].ch));
      rise(VOW[i].rom, x + s / 2, y + s + 52, { size: 34, weight: 700, align: 'center' }, seg(t, a + 1.2, a + 1.6)); }
    rise('10 BASIC VOWELS', 1110, 720, { size: 26, weight: 700, track: 6, col: P.red }, seg(t, L(3) + .2, L(3) + .7));
  });
  // a sheet of paper and a pencil (a yellow bar, a red cap, an ink tip) writing ㅏ
  wipe(t, L(4) - .3, L(5) - .3, 1060, 120, 820, 760, () => {
    const a = L(4) + .2; rect(1120, 170, 560, 600, P.paper); cell(1120, 170, 560, P.grey);
    const wr = { grow: eio(seg(t, a + .5, a + 2.0)), dot: [seg(t, a + 2.2, a + 2.6) * .5 + seg(t, a + 2.7, a + 3.4) * .5] };
    vowel('ㅏ', 1176, 226, 448, { ...wr, mono: P.ink });
    // pencil tip follows the stroke being drawn
    const e = GEO['ㅏ'], s = 448, X = u => 1176 + u * s, Y = v => 226 + v * s;
    let px = X(e[0].x0), py = lerp(Y(e[0].y0), Y(e[0].y1), wr.grow);
    if (t > a + 2.2) { px = lerp(X(e[1].x0), X(e[1].x1), eio(seg(t, a + 2.7, a + 3.4))); py = Y(e[1].y0); }
    g.save(); g.translate(px, py); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE IT AS YOU LEARN IT', 1120, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
  // one vowel at a time: ten squares, one red
  wipe(t, L(5) - .3, out, 1060, 200, 820, 560, () => {
    const a = L(5) + .2;
    for (let i = 0; i < 10; i++) { const k = back(seg(t, a + i * .06, a + .4 + i * .06)), s = 96 * k, x = 1090 + (i % 5) * 140, y = 300 + ((i / 5) | 0) * 160;
      rect(x + (96 - s) / 2, y + (96 - s) / 2, s, s, i === 0 ? P.red : P.tint); }
    rise('ONE VOWEL AT A TIME', 1090, 680, { size: 26, weight: 700, track: 5 }, seg(t, a + .5, a + 1));
  });
}

// =====================================================================================
// SCENE 2 · WHAT IS HANGUL?
// =====================================================================================
function scene2(t) {
  const s = SC(2), a = s.t0 + 3.6, th3 = T0('three'), Ls = sceneLines(2);
  // the textbook: a blue cover, two pages, 한 and 글
  wipe(t, a, th3 - .4, 100, 120, 900, 760, () => {
    const op = eio(seg(t, a, a + .8)), cx = 560, w = 360 * op;
    rect(cx - w - 24, 180, (w + 24) * 2, 500, P.blue);
    rect(cx - w, 200, w, 460, P.paper); rect(cx + 4, 200, w - 4, 460, P.paper); rect(cx - 2, 200, 4, 460, P.tint);
    for (let k = 0; k < 6; k++) { rect(cx - w + 40, 520 + k * 22, (w - 80) * seg(t, a + .8 + k * .05, a + 1.2 + k * .05), 6, P.tint); rect(cx + 44, 520 + k * 22, (w - 84) * seg(t, a + .9 + k * .05, a + 1.3 + k * .05), 6, P.tint); }
    rise('한', cx - w / 2, 470, { size: 230, weight: 700, fam: KR, align: 'center' }, seg(t, a + .7, a + 1.2));
    rise('글', cx + w / 2, 470, { size: 230, weight: 700, fam: KR, align: 'center', col: P.red }, seg(t, a + .9, a + 1.4));
    const wk = measure('한글', 92, 700, KR, 2);
    rise('한글', 200, 800, { size: 92, weight: 700, fam: KR, track: 2 }, seg(t, a + 1.3, a + 1.8));
    rise('= HANGUL', 200 + wk + 28, 800, { size: 92, weight: 800, track: -2 }, seg(t, a + 1.5, a + 2));
    const lm = LK('model'); speaker(t, 900, 760, lm.t0, lm.t0 + lm.dur);
  });
  // 14 squares and 10 discs: the counts are amounts
  const tc = T0('counts');
  wipe(t, tc - .2, th3 - .4, 1060, 120, 800, 760, () => {
    rise('14', 1090, 330, { size: 200, weight: 800, track: -6 }, seg(t, tc + .2, tc + .7));
    for (let k = 0; k < 14; k++) { const p = back(seg(t, tc + .5 + k * .07, tc + .8 + k * .07)), x = 1340 + (k % 7) * 62, y = 190 + ((k / 7) | 0) * 62, s2 = 48 * p; rect(x + (48 - s2) / 2, y + (48 - s2) / 2, s2, s2, P.yel); }
    rise('BASIC CONSONANTS', 1096, 384, { size: 26, weight: 700, track: 6 }, seg(t, tc + .6, tc + 1));
    rise('10', 1090, 640, { size: 200, weight: 800, track: -6, col: P.red }, seg(t, tc + 1.6, tc + 2.1));
    for (let k = 0; k < 10; k++) { const p = back(seg(t, tc + 1.9 + k * .07, tc + 2.2 + k * .07)); disc(1364 + (k % 5) * 62, 524 + ((k / 5) | 0) * 62, 24 * p, P.red); }
    rise('BASIC VOWELS', 1096, 694, { size: 26, weight: 700, track: 6, col: P.red }, seg(t, tc + 2, tc + 2.4));
  });
  // sky, earth, person
  const tsky = T0('sky'), tea = T0('earth'), tpe = T0('person'), tst = T0('stroke'), tor = T0('order'), out = SC(2).t1 - .5;
  if (t > th3 - .4) {
    const PX = 1000, EY = 690;
    const gp = back(seg(t, th3 + .6, th3 + 1.1)), gq = (a) => 1 - clamp(seg(t, a - .2, a));
    if (gp > 0) { disc(400, 320, 44 * gp * gq(tsky), P.tint); rect(160, EY + 20, 1500 * eo(seg(t, th3 + 1, th3 + 1.6)) * gq(tea), 50, P.tint); rect(PX - 22, EY - 440 * eo(seg(t, th3 + 1.4, th3 + 2)) * gq(tpe), 44, 440 * eo(seg(t, th3 + 1.4, th3 + 2)) * gq(tpe), P.tint); }
    cline(160, EY, 1800, EY, t, th3, tea + .3); cline(PX, 200, PX, EY, t, th3 + .15, tpe + .3); cline(400, 120, 400, 520, t, th3 + .3, tsky + .3);
    // earth: the blue field swings in from the left
    const ep = eio(seg(t, tea - .1, tea + .7)) * (1 - eio(seg(t, out, out + .5)));
    if (ep > 0) rect(0, EY, W * ep, 90, P.blue);
    rise('EARTH · 땅', 170, EY + 62, { size: 40, weight: 700, fam: MIX, track: 3, col: P.light }, seg(t, tea + .5, tea + 1), seg(t, out, out + .4));
    // person: the ink bar stands up on the earth
    const pp = eio(seg(t, tpe - .1, tpe + .6)), PH = 440;
    if (pp > 0) rect(PX - 22, EY - PH * pp, 44, PH * pp, P.ink);
    rise('PERSON · 사람', PX + 50, EY - 30, { size: 36, weight: 700, fam: MIX, track: 3 }, seg(t, tpe + .4, tpe + .9), seg(t, tst, tst + .4));
    // sky: the red dot drops and lands; on "stroke" it flies to the person line and becomes the short stroke of ㅏ
    const sp = seg(t, tsky - .1, tsky + .5); const fly = eio(seg(t, tst + .3, tst + 1.3)), str = eio(seg(t, tst + 1.4, tst + 2.1));
    if (sp > 0) {
      const x = lerp(400, PX + 22 + 30, fly), y = lerp(lerp(60, 320, back(sp, 1.2)), EY - PH * .53, fly), r = 44;
      if (str <= 0) disc(x, y, r * clamp(sp * 3), P.red);
      else { const len = lerp(88, 150, str), th = lerp(88, 44, str); g.fillStyle = P.red; g.beginPath(); g.roundRect(PX + 22 - 2 + (1 - str) * (x - PX - 22 - 44), y - th / 2, len, th, lerp(44, 0, str)); g.fill(); }
    }
    rise('SKY · 하늘', 470, 336, { size: 36, weight: 700, fam: MIX, track: 3, col: P.red }, seg(t, tsky + .3, tsky + .8), seg(t, tst + .2, tst + .6));
    // what they make: ㅏ, in print, and the stroke order
    rise('THE DOT BECOMES A SHORT STROKE', 1240, 330, { size: 28, weight: 700, track: 4 }, seg(t, tst + 2, tst + 2.5), seg(t, out, out + .4));
    const pr = back(seg(t, tst + 2.6, tst + 3.1)) * (1 - eio(seg(t, out, out + .4)));
    if (pr > 0) { rect(1240, 380, 200 * pr, 200 * pr, P.yel); if (pr > .9) text('ㅏ', 1340, 482, { size: 150, weight: 700, fam: KR, align: 'center', base: 'middle' }); }
    rise('ㅏ = PERSON + SKY', 1470, 500, { size: 30, weight: 700, fam: MIX, track: 2 }, seg(t, tst + 3, tst + 3.4), seg(t, out, out + .4));
    const op = seg(t, tor, tor + .5) * (1 - seg(t, out, out + .3));
    if (op > 0) {
      disc(PX - 70, EY - PH + 30, 24 * back(op), P.ink); text('1', PX - 70, EY - PH + 31, { size: 28, weight: 700, col: P.light, align: 'center', base: 'middle' });
      arrow(PX - 70, EY - PH + 80, PX - 70, EY - 60, P.ink, eio(seg(t, tor + .3, tor + 1.2)));
      const sy = EY - PH * .53; disc(PX + 52, sy - 74, 24 * back(seg(t, tor + 1.2, tor + 1.6)), P.ink);
      if (t > tor + 1.4) text('2', PX + 52, sy - 73, { size: 28, weight: 700, col: P.light, align: 'center', base: 'middle' });
      arrow(PX + 90, sy - 74, PX + 190, sy - 74, P.ink, eio(seg(t, tor + 1.5, tor + 2.2)));
      rise('TOP → BOTTOM · LEFT → RIGHT', 1240, 650, { size: 28, weight: 700, track: 4, col: P.red }, seg(t, tor + 1, tor + 1.5), seg(t, out, out + .4));
    }
  }
}

// =====================================================================================
// SCENE 3 / 4 · the vowels, the recaps, the patterns
// =====================================================================================
function vowelSequence(t, idx, fallbackStart) {
  const starts = idx.map(i => T0(['name', i]) - .55);
  let k = starts.findIndex((s, j) => t < (starts[j + 1] ?? 1e9) && t >= s - .35);
  if (k < 0) k = 0;
  const tb = starts[k + 1];
  if (tb != null && t > tb - .35) { whip(t, tb, () => vowelScreen(t, idx[k]), () => vowelScreen(t, idx[k + 1])); return; }
  vowelScreen(t, idx[k]);
}
function scene3(t) {
  const tAll = T0('all5') - .4, tPat = T0('pattern');
  if (t < tAll) { g.save(); const q = eio(seg(t, tAll - .5, tAll)); g.translate(-W * q, 0); vowelSequence(t, [0, 1, 2, 3, 4]); g.restore(); if (q <= 0) return; }
  g.save(); g.translate(W * (1 - eio(seg(t, tAll - .5, tAll))), 0);
  const hl = [0, 1, 2, 3, 4].map(i => hlOf(t, LK(['all5', i])));
  const pp = seg(t, tPat, tPat + .5);
  // the pattern: ㅏㅓ beside the standing line, ㅗㅜ on the flat line
  if (pp > 0) { const p1 = eo(pp); rect(250, 180, (2 * 240 + 40 + 60) * p1, 320, P.tint); rect(1010, 180, (2 * 240 + 40 + 60) * eo(seg(t, tPat + 2.5, tPat + 3)), 320, P.tint); }
  letterRow(t, [0, 1, 2, 3, 4], 280, 210, 240, 40, tAll - .3, hl, { dim: k => pp > 0 && k === 4 });
  if (pp > 0) {
    rise('BESIDE THE STANDING LINE', 280, 680, { size: 28, weight: 700, track: 4 }, seg(t, tPat + .3, tPat + .8));
    rise('ON THE FLAT LINE', 1040, 680, { size: 28, weight: 700, track: 4, col: P.blue }, seg(t, tPat + 2.8, tPat + 3.3));
  }
  g.restore();
}
function scene4(t) {
  const tY = T0('ystroke'), t6 = T0(['name', 6]) - .55, tAll = T0('all5b') - .4, tPair = T0('pairs');
  const slideOut = (a, fn) => { const q = eio(seg(t, a - .5, a)); if (q >= 1) return; g.save(); g.translate(-W * q, 0); fn(); g.restore(); };
  const slideIn = (a, fn) => { const p = eio(seg(t, a - .5, a)); if (p <= 0) return; g.save(); g.translate(W * (1 - p), 0); fn(); g.restore(); };
  if (t < tY) { slideOut(tY - .1, () => vowelScreen(t, 5)); }
  if (t > tY - .6 && t < t6 + .4) {
    const draw = () => {   // ㅏ and ㅑ side by side: the second dot drops and stretches
      const a = tY + .3; cell(220, 200, 480, P.grey); vowel('ㅏ', 268, 248, 384, {});
      rise('ㅏ  A', 220, 780, { size: 60, weight: 700, fam: MIX }, seg(t, a, a + .5));
      plus(870, 440, 90, P.ink, seg(t, a + .8, a + 1.3)); disc(870, 600, 30 * back(seg(t, a + 1, a + 1.5)), P.red);
      cell(1040, 200, 480, P.grey);
      vowel('ㅑ', 1088, 248, 384, { dot: [1, seg(t, a + 1.8, a + 2.3) * .5 + seg(t, a + 2.5, a + 3.1) * .5] });
      rise('ㅑ  YA', 1040, 780, { size: 60, weight: 700, fam: MIX, col: P.red }, seg(t, a + 3, a + 3.5));
      rise('+1 STROKE = A “Y” IN FRONT', 1040, 150, { size: 28, weight: 700, track: 4 }, seg(t, a + 3.2, a + 3.7));
    };
    if (t < t6) slideIn(tY - .1, draw); else slideOut(t6 + .35, draw);
  }
  if (t > t6 - .2 && t < tAll) { const q = eio(seg(t, tAll - .5, tAll)); g.save(); g.translate(-W * q + W * (1 - eio(seg(t, t6 - .2, t6 + .35))), 0); vowelSequence(t, [6, 7, 8, 9]); g.restore(); }
  if (t > tAll - .5 && t < tPair - .1) {
    g.save(); g.translate(W * (1 - eio(seg(t, tAll - .5, tAll))) - W * eio(seg(t, tPair - .6, tPair - .1)), 0);
    letterRow(t, [5, 6, 7, 8, 9], 280, 210, 240, 40, tAll - .3, [5, 6, 7, 8, 9].map(i => hlOf(t, LK(['all5b', i]))));
    g.restore();
  }
  if (t > tPair - .6) {
    g.save(); g.translate(W * (1 - eio(seg(t, tPair - .6, tPair - .1))), 0);
    const a = tPair;
    letterRow(t, [0, 1, 2, 3], 420, 120, 190, 90, a, []);
    for (let k = 0; k < 4; k++) arrow(420 + 95 + k * 280, 420, 420 + 95 + k * 280, 470, P.red, eio(seg(t, a + 1 + k * .15, a + 1.4 + k * .15)));
    const tmp = (x, y) => [6, 7, 8, 9].forEach((i, k) => { const xx = x + k * 280, ap = seg(t, a + 1.3 + k * .15, a + 1.8 + k * .15); if (ap <= 0) return;
      rect(xx, y, 190, 190, P.paper); cell(xx, y, 190, P.grey); vowel(VOW[i].ch, xx + 23, y + 23, 144, { grow: eo(ap), dot: [1, seg(t, a + 1.6 + k * .15, a + 2.4 + k * .15)] });
      rise(VOW[i].rom, xx + 95, y + 260, { size: 50, weight: 800, align: 'center', col: P.red }, seg(t, a + 1.8 + k * .15, a + 2.2 + k * .15)); });
    tmp(420, 500);
    g.restore();
  }
}

// =====================================================================================
// SCENE 5 · syllable blocks
// =====================================================================================
function scene5(t) {
  const s = SC(5), tb = T0('blocks'), ti = T0('ieung'), te = T0('eg'), tp = T0('place'), sylL = [0, 1, 2, 3, 5].map(i => LK(['syl', i])), tw = T0('words');
  const tPrac = sylL[0].t0 - 2.2;
  // A: the block and the silent circle
  wipe(t, tb - .3, te - .4, 100, 100, 1720, 800, () => {
    const bp = back(seg(t, tb, tb + .5)); rect(220, 200, 520 * bp, 520 * bp, P.yel);
    if (bp > .9) { line([[480, 220], [480, 700]], P.ink, 2, [12, 10]); rise('CONSONANT', 240, 760, { size: 24, weight: 700, track: 5 }, seg(t, tb + .5, tb + .9)); rise('VOWEL', 500, 760, { size: 24, weight: 700, track: 5 }, seg(t, tb + .7, tb + 1.1)); }
    rise('SYLLABLE BLOCK', 860, 300, { size: 80, weight: 800, track: -2 }, seg(t, tb + .3, tb + .8));
    rise('one block = one syllable', 866, 360, { size: 40, weight: 500 }, seg(t, tb + .6, tb + 1.1));
    const ip = seg(t, ti, ti + .5);
    if (ip > 0) { const r = 90, y = lerp(120, 460, back(ip, 1.2)); ringS(350, y, r - 30, r, P.ink);
      rise('ㅇ', 870, 560, { size: 120, weight: 700, fam: KR }, seg(t, ti + .4, ti + .9));
      rise('IEUNG', 1010, 520, { size: 40, weight: 800, track: 6 }, seg(t, ti + .5, ti + 1));
      rise('SILENT AT THE START OF A SYLLABLE', 1010, 566, { size: 26, weight: 700, track: 4, col: P.red }, seg(t, ti + .7, ti + 1.2)); }
  });
  // B: ㅇ + ㅏ = 아, and where the circle goes
  wipe(t, te - .4, tp - .4, 100, 100, 1720, 800, () => {
    const y = 230, S = 300;
    cell(160, y, S, P.grey); ringS(160 + S / 2, y + S / 2, 70, 100 * eo(seg(t, te, te + .4)), P.ink);
    plus(570, y + S / 2, 90, P.ink, seg(t, te + .4, te + .8));
    cell(680, y, S, P.grey); vowel('ㅏ', 680 + 30, y + 30, S - 60, buildAt(t, te + .6, 'ㅏ'));
    equals(1090, y + S / 2, 90, P.red, seg(t, te + 1.6, te + 2));
    rect(1200, y, S, S, P.yel); block('ㅏ', 1200, y, S, t, te + 2);
    const pr = back(seg(t, te + 2.8, te + 3.2)); if (pr > 0) { rect(1560, y + S - 150 * pr, 150, 150 * pr, P.blue); if (pr > .9) text('아', 1635, y + S - 72, { size: 110, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); }
    rise('아 = A', 1200, y + S + 120, { size: 70, weight: 700, fam: MIX }, seg(t, te + 3, te + 3.5));
    const lk = LKS('eg').find(l => l.voice === 'ko'); speaker(t, 1600, y + S + 96, lk.t0, lk.t0 + lk.dur);
  });
  // C: where the circle goes
  wipe(t, tp - .4, tPrac, 100, 100, 1720, 800, () => {
    const S = 360, y = 210;
    cell(260, y, S, P.grey); block('ㅏ', 260, y, S, t, tp + .2);
    cline(260 + S * .5, y - 30, 260 + S * .5, y + S + 30, t, tp + .8, 1e9, P.red, 3);
    rise('STANDING VOWEL', 260, y + S + 80, { size: 30, weight: 700, track: 4 }, seg(t, tp + .8, tp + 1.2));
    rise('circle on the left', 260, y + S + 130, { size: 36, weight: 500 }, seg(t, tp + 1, tp + 1.4));
    cell(1060, y, S, P.grey); block('ㅗ', 1060, y, S, t, tp + 2.6);
    cline(1060 - 30, y + S * .42, 1060 + S + 30, y + S * .42, t, tp + 3.2, 1e9, P.red, 3);
    rise('FLAT VOWEL', 1060, y + S + 80, { size: 30, weight: 700, track: 4 }, seg(t, tp + 3.2, tp + 3.6));
    rise('circle on top', 1060, y + S + 130, { size: 36, weight: 500 }, seg(t, tp + 3.4, tp + 3.8));
  });
  // D: five syllables to read, then three real words
  wipe(t, tPrac, tw - .4, 100, 100, 1720, 800, () => {
    sylL.forEach((l, k) => { const i = [0, 1, 2, 3, 5][k], x = 190 + k * 320, y = 240, S = 250, a = k === 0 ? tPrac + .3 : l.t0 - 2.0;
      const h = hlOf(t, l); if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * h, P.yel);
      if (t > a) { rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); block(VOW[i].ch, x, y, S, t, a); }
      rise(VOW[i].syl, x + S / 2, y + S + 110, { size: 90, weight: 700, fam: KR, align: 'center' }, seg(t, a + 1, a + 1.4));
      rise(VOW[i].rom, x + S / 2, y + S + 180, { size: 50, weight: 800, align: 'center', col: P.red }, seg(t, l.t0, l.t0 + .3));
      if (k > 0) countdown(t, x + S - 6, y - 6, 36, a + .3, l.t0 - .1, '');
    });
    rise('READ IT FIRST, THEN LISTEN', 190, 170, { size: 26, weight: 700, track: 5 }, seg(t, tPrac + .4, tPrac + .9));
  });
  // E: words
  const W3 = [['아이', 'ai', 'child', ['ㅏ', 'ㅣ']], ['오이', 'oi', 'cucumber', ['ㅗ', 'ㅣ']], ['우유', 'uyu', 'milk', ['ㅜ', 'ㅠ']]];
  wipe(t, tw - .4, s.t1 - .4, 100, 100, 1720, 800, () => {
    rise('REAL KOREAN WORDS', 190, 190, { size: 26, weight: 700, track: 5, col: P.red }, seg(t, tw, tw + .5));
    W3.forEach(([w, rom, mean, chs], k) => { const kl = LK(['word', w]), a = tw + .5 + k * .6, x = 190 + k * 540, y = 250, S = 200;
      const h = hlOf(t, kl); if (h > 0) rect(x - 14, y - 14, 2 * S + 28 + 20, (S + 28) * h, P.yel);
      chs.forEach((ch, j) => { if (t > a + j * .2) { rect(x + j * (S + 20), y, S, S, P.paper); cell(x + j * (S + 20), y, S, P.grey, false); block(ch, x + j * (S + 20), y, S, t, a + j * .2); } });
      rise(w, x, y + S + 110, { size: 84, weight: 700, fam: KR }, seg(t, a + .8, a + 1.2));
      rise(rom, x + measure(w, 84, 700, KR) + 24, y + S + 110, { size: 44, weight: 500, col: P.grey }, seg(t, a + 1, a + 1.4));
      rise(mean.toUpperCase(), x, y + S + 180, { size: 44, weight: 800, track: 2, col: P.blue }, seg(t, kl.t0 + kl.dur + .2, kl.t0 + kl.dur + .6));
    });
  });
}

// =====================================================================================
// SCENE 6 · practice grid
// =====================================================================================
function scene6(t) {
  const s = SC(6), tr = T0('rules'), Q = [...Array(10).keys()].map(i => LK(['quiz', i])), tAll = T0('all10');
  const x0 = 360, S = 190, GX = 250, GY = 330, y0 = 170;
  rise('SAY IT FIRST', x0, 120, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', x0 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 120, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  for (let i = 0; i < 10; i++) {
    const x = x0 + (i % 5) * GX, y = y0 + ((i / 5) | 0) * GY, l = Q[i], a = s.t0 + 4 + i * .1, on = seg(t, l.t0 - l.lead, l.t0 - l.lead + .3), off = seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7);
    const h = Math.max(eo(on) * (1 - eio(off)), hlOf(t, LK(['all10', i])));
    if (h > 0) rect(x - 16, y - 16, S + 32, (S + 32) * h, P.yel);
    if (t > a) { rect(x, y, S, S, P.paper); cell(x, y, S, P.grey); vowel(VOW[i].ch, x + 22, y + 22, S - 44, buildAt(t, a, VOW[i].ch)); }
    rise(VOW[i].rom, x + S / 2, y + S + 64, { size: 50, weight: 800, align: 'center', col: t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 10, y + 6, 40, l.t0 - l.lead + .2, l.t0 - .1, '');
  }
}

// =====================================================================================
// SCENE 7 · mini quiz
// =====================================================================================
const QUIZ = [{ q: "Which vowel sounds like 'ee'?", opts: [4, 5, 3, 1], ans: 1 }, { q: "Which vowel sounds like 'yo'?", opts: [2, 8, 9, 6], ans: 1 }, { q: "Which vowel sounds like 'ah'?", opts: [1, 2, 0, 7], ans: 2 }];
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
        vowel(VOW[i].ch, x + 28, y + 28, S - 56, { grow: eo(ap), dot: [seg(t, a + .9 + k * .15, a + 1.6 + k * .15)], mono: rv > .5 && !ok ? P.tint : null });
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
const CONS = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ';
function scene8(t) {
  const s = SC(8), Ls = sceneLines(8), tn = T0('next'), a = s.t0 + 2.6;
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('10', 120, 640, { size: 460, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('BASIC VOWELS LEARNED', 140, 740, { size: 32, weight: 700, track: 6 }, seg(t, a + .4, a + .9));
    for (let i = 0; i < 10; i++) { const x = 820 + (i % 5) * 190, y = 170 + ((i / 5) | 0) * 230, aa = a + .3 + i * .12; cell(x, y, 150, P.tint, false); vowel(VOW[i].ch, x + 18, y + 18, 114, buildAt(t, aa, VOW[i].ch)); }
    const pd = Ls[1].t0;
    'MTWTFSS'.split('').forEach((d, k) => { const p = back(seg(t, pd + .3 + k * .25, pd + .6 + k * .25)); rect(830 + k * 130, 700, 90, 90, P.tint); if (p > 0) disc(875 + k * 130, 745, 30 * p, P.red);
      rise(d, 875 + k * 130, 840, { size: 28, weight: 700, align: 'center', track: 3 }, seg(t, pd + k * .1, pd + .4 + k * .1)); });
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 3', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('KOREAN CONSONANTS', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    CONS.split('').forEach((c, k) => { const p = back(seg(t, tn + .8 + k * .08, tn + 1.2 + k * .08)), x = 160 + (k % 7) * 160, y = 420 + ((k / 7) | 0) * 160, S = 128 * p;
      rect(x + (128 - S) / 2, y + (128 - S) / 2, S, S, k === 7 ? P.red : P.yel); if (p > .9) text(c, x + 64, y + 66, { size: 84, weight: 700, fam: KR, align: 'center', base: 'middle', col: k === 7 ? P.light : P.ink }); });
    rise('14 BASIC CONSONANTS · ㅇ YOU ALREADY KNOW', 160, 800, { size: 26, weight: 700, fam: MIX, track: 4 }, seg(t, tn + 2, tn + 2.5));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 430, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 488, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  for (let i = 0; i < 10; i++) { const x = 160 + i * 164, y = 120, aa = a + .2 + i * .1; vowel(VOW[i].ch, x, y, 120, buildAt(t, aa, VOW[i].ch)); }
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 3 – KOREAN CONSONANTS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 3 – KOREAN CONSONANTS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1600, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 감사합니다', 160, 940, { size: 30, weight: 700, fam: MIX, track: 4 }, seg(t, a + 2.4, a + 2.9));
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
const SCENES = [null, scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
const SWEEP = [null, P.blue, P.yel, P.red, P.blue, P.yel, P.red, P.blue, P.yel];
function sceneAt(t) { if (t >= END) return 9; for (let n = 8; n >= 1; n--) if (t >= SC(n).t0) return n; return 1; }
function drawScene(n, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); rect(0, 0, W, H, P.paper);
  if (n === 9) { endScreen(t); return; }
  const s = SC(n), k = 1 + .02 * eio(seg(t, s.t0, s.t1));
  g.setTransform(k, 0, 0, k, W / 2 * (1 - k), H * .42 * (1 - k));
  if (n >= 2) chapter(t, n);
  SCENES[n](t);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function frame(t) {
  const n = sceneAt(t);
  const tb = n < 9 ? (n < 8 ? SC(n + 1).t0 : END) : null, ta = n > 1 ? (n === 9 ? END : SC(n).t0) : null;
  if (tb != null && t > tb - .45) sweep(t, tb, n, n + 1);
  else if (ta != null && t < ta + .45) sweep(t, ta, n - 1, n);
  else drawScene(n, t);
  g.setTransform(1, 0, 0, 1, 0, 0); finish(); subtitles(t);
}
// through a shape: a band of colour crosses the frame; the next scene is behind it
function sweep(t, tb, nOld, nNew) {
  const p = seg(t, tb - .45, tb + .45), col = SWEEP[Math.min(8, nNew)] || P.blue;
  if (p < .5) { drawScene(nOld, t); rect(0, 0, W * eio(p * 2), H, col); }
  else { drawScene(nNew, t); const q = eio((p - .5) * 2); rect(W * q, 0, W * (1 - q), H, col); }
}
window.render = t => frame(t + FROM);
window.DUR = DUR - FROM;
window.EV = (() => {
  const ev = [];
  for (const l of LINES) ev.push({ t: l.t0, type: 'vo', id: l.id });
  for (let n = 2; n <= 8; n++) ev.push({ t: SC(n).t0 - .4, type: 'whoosh' }, { t: SC(n).t0 + .5, type: 'clack' });
  ev.push({ t: END - .4, type: 'whoosh' });
  for (let i = 0; i < 10; i++) { const tn = T0(['name', i]); ev.push({ t: tn - .9, type: 'swish' }); const n = GEO[VOW[i].ch].filter(e => e.k === 'S').length;
    for (let k = 0; k < n; k++) ev.push({ t: tn + .85 + k * .22, type: 'drop', i: k }); }
  for (let i = 0; i < 10; i++) { const l = LK(['quiz', i]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  for (let q = 0; q < 3; q++) ev.push({ t: LK(['ans', q]).t0, type: 'chime' });
  for (const k of ['sky', 'stroke']) ev.push({ t: T0(k) + .3, type: 'drop', i: 0 });
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
