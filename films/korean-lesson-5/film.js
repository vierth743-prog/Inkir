// "Learn Korean Alphabet | Hangul Part 4 – Compound Vowels" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Each vowel is built stroke by stroke:
// long upright strokes in ink, long flat bars blue, the short strokes red (each drops in as a dot and stretches). ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR', '600 40px NotoSansKR'].map(f => document.fonts.load(f,
  '한글ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㅐㅔㅘ기역니은디귿리을미음비읍시옷이응지읒치읓키읔티읕피읖히읗쌍가나다라마바사아자차카타파하까따빠싸짜뼈꼬토끼리오저씨쓰된소리비교단어연습퀴즈다음시간에만요감사합니애와이중모음에얘예워왜웨외위의희히개게과돼회뭐귀계얘웨터받침한국으우어')));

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

// ---------- the vowels from Lesson 2 (needed for syllable blocks) ----------
const pv = (x) => ({ k: 'P', x0: x, y0: .08, x1: x, y1: .92 }), eh = (y) => ({ k: 'E', x0: .08, y0: y, x1: .92, y1: y });
const sh = (x0, x1, y) => ({ k: 'S', x0, y0: y, x1, y1: y }), sv = (x, y0, y1) => ({ k: 'S', x0: x, y0, x1: x, y1 });
const eb = (x0, x1, y) => ({ k: 'E', x0, y0: y, x1, y1: y });   // a shorter long bar (the ㅗ / ㅜ / ㅡ part of a compound vowel)
const GEO = {
  'ㅏ': [pv(.40), sh(.40, .72, .47)], 'ㅓ': [pv(.60), sh(.28, .60, .47)], 'ㅗ': [eh(.70), sv(.50, .40, .70)], 'ㅜ': [eh(.32), sv(.50, .32, .62)],
  'ㅡ': [eh(.50)], 'ㅣ': [pv(.50)], 'ㅑ': [pv(.40), sh(.40, .72, .36), sh(.40, .72, .60)], 'ㅕ': [pv(.60), sh(.28, .60, .36), sh(.28, .60, .60)],
  'ㅛ': [eh(.70), sv(.37, .40, .70), sv(.63, .40, .70)], 'ㅠ': [eh(.32), sv(.37, .32, .62), sv(.63, .32, .62)],
  // the eleven compound vowels: two known vowels written together
  'ㅐ': [pv(.36), sh(.36, .58, .47), pv(.72)], 'ㅔ': [sh(.16, .42, .47), pv(.42), pv(.72)],
  'ㅒ': [pv(.36), sh(.36, .58, .36), sh(.36, .58, .60), pv(.72)], 'ㅖ': [sh(.14, .40, .36), sh(.14, .40, .60), pv(.40), pv(.72)],
  'ㅘ': [eb(.04, .60, .74), sv(.32, .50, .74), pv(.72), sh(.72, .94, .46)], 'ㅙ': [eb(.04, .50, .74), sv(.27, .50, .74), pv(.60), sh(.60, .76, .46), pv(.86)],
  'ㅚ': [eb(.06, .62, .74), sv(.34, .50, .74), pv(.78)], 'ㅝ': [eb(.04, .62, .50), sv(.30, .50, .82), sh(.48, .72, .62), pv(.72)],
  'ㅞ': [eb(.04, .50, .50), sv(.24, .50, .82), sh(.38, .58, .62), pv(.58), pv(.84)], 'ㅟ': [eb(.06, .62, .50), sv(.34, .50, .82), pv(.78)],
  'ㅢ': [eb(.06, .64, .62), pv(.80)],
};
const MIXED = new Set([...'ㅘㅙㅚㅝㅞㅟㅢ']), WIDE = new Set([...'ㅐㅔㅒㅖ']);
const isMixed = ch => MIXED.has(ch), isFlat = ch => !MIXED.has(ch) && GEO[ch][0].k === 'E';
// in a syllable: where the consonant (or the silent ㅇ) goes, and where the vowel goes
function layout(v) {
  if (isMixed(v)) { const p = GEO[v].find(e => e.k === 'P'), w = Math.min(.5, p.x0 * .96 - .1); return { c: [.05, .05, w, .36], v: [.02, .02, .96, .96] }; }
  if (isFlat(v)) return { c: [.2, .02, .6, .44], v: [.04, .42, .92, .58] };
  if (WIDE.has(v)) return { c: [.02, .18, .44, .64], v: [.44, .02, .54, .96] };
  return { c: [.02, .16, .5, .68], v: [.54, .02, .42, .96] };
}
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
  const L = layout(ch), [rx, ry, rw, rh] = L.c, th = s * .085, pr = eo(seg(t, t0, t0 + .5));
  const cx = x + (rx + rw / 2) * s, cy = y + (ry + rh / 2) * s, r = Math.min(rw, rh) * s * .42;
  if (pr > 0) ringS(cx, cy, Math.max(0, r * pr - th), r * pr, o.ringCol || o.mono || P.ink);
  const b = buildAt(t, t0 + .25, ch);
  vowel(ch, x, y, s, { ...b, reg: L.v, th, mono: o.mono });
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

// ---------- consonant data and geometry (unit cell; p = a stroke as a polyline, ring = a circle; add = the stroke that adds strength) ----------
const CON = [
  { ch: 'ㄱ', name: '기역', rn: 'giyeok', rom: 'G / K', like: "between 'g' and 'k'", syl: '가', sr: 'ga', organ: 'BACK OF THE TONGUE' },
  { ch: 'ㄴ', name: '니은', rn: 'nieun', rom: 'N', like: "like the 'n' in 'no'", syl: '나', sr: 'na', organ: 'TIP OF THE TONGUE' },
  { ch: 'ㄷ', name: '디귿', rn: 'digeut', rom: 'D / T', like: "between 'd' and 't'", syl: '다', sr: 'da', base: 1 },
  { ch: 'ㄹ', name: '리을', rn: 'rieul', rom: 'R / L', like: "between 'r' and 'l'", syl: '라', sr: 'ra', note: 'A LIGHT FLICK OF THE TONGUE' },
  { ch: 'ㅁ', name: '미음', rn: 'mieum', rom: 'M', like: "like the 'm' in 'mom'", syl: '마', sr: 'ma', organ: 'THE MOUTH' },
  { ch: 'ㅂ', name: '비읍', rn: 'bieup', rom: 'B / P', like: "between 'b' and 'p'", syl: '바', sr: 'ba', note: 'A SQUARE WITH TWO EARS' },
  { ch: 'ㅅ', name: '시옷', rn: 'siot', rom: 'S', like: "like the 's' in 'sun'", syl: '사', sr: 'sa', organ: 'A TOOTH' },
  { ch: 'ㅇ', name: '이응', rn: 'ieung', rom: '– / NG', like: "silent first, 'ng' at the end", syl: '아', sr: 'a', organ: 'THE THROAT' },
  { ch: 'ㅈ', name: '지읒', rn: 'jieut', rom: 'J', like: "a soft 'j', as in 'jam'", syl: '자', sr: 'ja', base: 6 },
  { ch: 'ㅊ', name: '치읓', rn: 'chieut', rom: 'CH', like: "'ch' with a puff of air", syl: '차', sr: 'cha', base: 8, air: 1 },
  { ch: 'ㅋ', name: '키읔', rn: 'kieuk', rom: 'K', like: "a strong 'k' with air", syl: '카', sr: 'ka', base: 0, air: 1 },
  { ch: 'ㅌ', name: '티읕', rn: 'tieut', rom: 'T', like: "a strong 't' with air", syl: '타', sr: 'ta', base: 2, air: 1 },
  { ch: 'ㅍ', name: '피읖', rn: 'pieup', rom: 'P', like: "'p' in 'pop', with air", syl: '파', sr: 'pa', air: 1, note: 'THE STRONG COUSIN OF ㅂ' },
  { ch: 'ㅎ', name: '히읗', rn: 'hieut', rom: 'H', like: "like the 'h' in 'hello'", syl: '하', sr: 'ha', base: 7 },
];
const CG = {
  'ㄱ': [{ p: [[.16, .2], [.8, .2], [.8, .86]] }],
  'ㄴ': [{ p: [[.22, .14], [.22, .8], [.86, .8]] }],
  'ㄷ': [{ p: [[.2, .2], [.82, .2]], add: 1 }, { p: [[.2, .2], [.2, .8], [.86, .8]] }],
  'ㄹ': [{ p: [[.18, .14], [.8, .14], [.8, .48]] }, { p: [[.2, .48], [.8, .48]] }, { p: [[.2, .48], [.2, .84], [.86, .84]] }],
  'ㅁ': [{ p: [[.2, .18], [.2, .82]] }, { p: [[.2, .18], [.8, .18], [.8, .82]] }, { p: [[.2, .82], [.8, .82]] }],
  'ㅂ': [{ p: [[.22, .12], [.22, .84]] }, { p: [[.78, .12], [.78, .84]] }, { p: [[.22, .46], [.78, .46]] }, { p: [[.22, .84], [.78, .84]] }],
  'ㅅ': [{ p: [[.52, .14], [.14, .86]] }, { p: [[.4, .4], [.86, .86]] }],
  'ㅇ': [{ ring: [.5, .5, .33] }],
  'ㅈ': [{ p: [[.2, .2], [.74, .2], [.16, .86]] }, { p: [[.46, .52], [.86, .86]] }],
  'ㅊ': [{ p: [[.5, .02], [.5, .15]], add: 1 }, { p: [[.2, .28], [.74, .28], [.16, .88]] }, { p: [[.46, .6], [.86, .88]] }],
  'ㅋ': [{ p: [[.16, .2], [.8, .2], [.8, .86]] }, { p: [[.2, .52], [.8, .52]], add: 1 }],
  'ㅌ': [{ p: [[.2, .16], [.82, .16]] }, { p: [[.2, .48], [.82, .48]], add: 1 }, { p: [[.2, .16], [.2, .82], [.86, .82]] }],
  'ㅍ': [{ p: [[.14, .18], [.86, .18]] }, { p: [[.36, .18], [.36, .8]] }, { p: [[.64, .18], [.64, .8]] }, { p: [[.1, .8], [.9, .8]] }],
  'ㅎ': [{ p: [[.5, .04], [.5, .16]], add: 1 }, { p: [[.18, .27], [.82, .27]], add: 1 }, { ring: [.5, .62, .24] }],
};
// the five tense consonants: the plain letter written twice, narrower; the second copy is red
const DBL = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
for (const [d, b] of Object.entries(DBL)) {
  const sx = (e, o) => e.p ? { p: e.p.map(([u, v]) => [o + u * .46, v]) } : { ring: [o + e.ring[0] * .46, e.ring[1], e.ring[2] * .46] };
  CG[d] = [...CG[b].map(e => sx(e, .02)), ...CG[b].map(e => ({ ...sx(e, .52), add: 1 }))];
}
const DCON = [
  { ch: 'ㄲ', name: '쌍기역', rn: 'ssanggiyeok', rom: 'KK', like: "like the 'k' in 'sky'", syl: '까', sr: 'kka', base: 0 },
  { ch: 'ㄸ', name: '쌍디귿', rn: 'ssangdigeut', rom: 'TT', like: "like the 't' in 'stop'", syl: '따', sr: 'tta', base: 2 },
  { ch: 'ㅃ', name: '쌍비읍', rn: 'ssangbieup', rom: 'PP', like: "like the 'p' in 'spy'", syl: '빠', sr: 'ppa', base: 5 },
  { ch: 'ㅆ', name: '쌍시옷', rn: 'ssangsiot', rom: 'SS', like: "a strong, tense 's'", syl: '싸', sr: 'ssa', base: 6 },
  { ch: 'ㅉ', name: '쌍지읒', rn: 'ssangjieut', rom: 'JJ', like: "like the 'zz' in 'pizza'", syl: '짜', sr: 'jja', base: 8 },
];
// the three kinds of sound, family by family (null: ㅅ has no aspirated partner)
const FAM3 = [['ㄱ', 'ㅋ', 'ㄲ'], ['ㄷ', 'ㅌ', 'ㄸ'], ['ㅂ', 'ㅍ', 'ㅃ'], ['ㅈ', 'ㅊ', 'ㅉ'], ['ㅅ', null, 'ㅆ']];
const SYLA = { 'ㄱ': '가', 'ㅋ': '카', 'ㄲ': '까', 'ㄷ': '다', 'ㅌ': '타', 'ㄸ': '따', 'ㅂ': '바', 'ㅍ': '파', 'ㅃ': '빠', 'ㅈ': '자', 'ㅊ': '차', 'ㅉ': '짜', 'ㅅ': '사', 'ㅆ': '싸' };
const ROMA = { 'ㄱ': 'ga', 'ㅋ': 'ka', 'ㄲ': 'kka', 'ㄷ': 'da', 'ㅌ': 'ta', 'ㄸ': 'tta', 'ㅂ': 'ba', 'ㅍ': 'pa', 'ㅃ': 'ppa', 'ㅈ': 'ja', 'ㅊ': 'cha', 'ㅉ': 'jja', 'ㅅ': 'sa', 'ㅆ': 'ssa' };
const KIND = ['PLAIN', 'ASPIRATED', 'TENSE'];
const SD = .42;   // seconds per stroke when a letter builds
const plen = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
// the part of a polyline from its start to fraction f of its length
function polyPart(pts, f) {
  const L = plen(pts) * clamp(f), out = [pts[0]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= L) { const u = d ? (L - acc) / d : 0; out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); return out; }
    acc += d; out.push(pts[i]); }
  return out;
}
const polyAt = (pts, f) => { const q = polyPart(pts, f); return q[q.length - 1]; };
// one consonant, built from its strokes. o.grow: 0→1 over all strokes in order; o.reg: sub-rect of the cell; o.mono: one colour;
// o.plain: no red on the strengthening stroke
function cons(ch, x, y, s, o = {}) {
  const { grow = 1, reg = [0, 0, 1, 1], mono = null, th = s * .095, plain = false } = o, G = CG[ch], N = G.length;
  const X = u => x + (reg[0] + u * reg[2]) * s, Y = v => y + (reg[1] + v * reg[3]) * s, sc = Math.min(reg[2], reg[3]);
  G.forEach((e, k) => {
    const f = clamp(grow * N - k); if (f <= 0) return;
    const col = mono || (e.add && !plain ? P.red : e.ring ? P.blue : P.ink);
    if (e.ring) { const [cx, cy, r] = e.ring, R = r * s * sc, a0 = -Math.PI / 2;
      const tr = Math.min(th, R * .45); g.strokeStyle = col; g.lineWidth = tr; g.lineCap = "butt"; g.beginPath(); g.arc(X(cx), Y(cy), R - tr / 2, a0, a0 + TAU * f); g.stroke(); return; }
    const pts = polyPart(e.p, f).map(([u, v]) => [X(u), Y(v)]);
    g.strokeStyle = col; g.lineWidth = th; g.lineCap = 'square'; g.lineJoin = 'miter'; g.setLineDash([]);
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  });
}
const buildC = (t, t0, ch, sd = SD) => ({ grow: clamp((t - t0) / (sd * CG[ch].length)) });
// stroke-order numbers: a disc just before where each stroke starts
function strokeNums(ch, x, y, s, op, from = 0) {
  if (op <= 0) return;
  CG[ch].forEach((e, k) => { if (k < from) return; let u, v;
    if (e.ring) { u = e.ring[0] - e.ring[2] * .95; v = e.ring[1] - e.ring[2] * .95; }
    else { const [a, b] = e.p, d = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d;
      if (dx > .9) { u = a[0] - .11; v = a[1] - .04; } else if (dy > .9 && d > .3) { u = a[0] - .09; v = a[1] + .12; } else { u = a[0] - dx * .11 - dy * .05; v = a[1] - dy * .11 + dx * .05; } }
    const px = x + u * s, py = y + v * s, r = s * .045 * back(op);
    disc(px, py, Math.max(r, 0), P.ink); if (op > .5) text(String(k + 1), px, py + 1, { size: s * .052, weight: 700, col: P.light, align: 'center', base: 'middle' }); });
}
// a syllable block: consonant + vowel, laid out the Korean way (left of a standing vowel, on top of a flat one)
function syl(ch, v, x, y, s, t = 1e9, t0 = -1e9, o = {}) {
  const L = layout(v), th = s * .08;
  cons(ch, x, y, s, { ...buildC(t, t0, ch, .25), reg: L.c, th, mono: o.mono, plain: o.plain });
  const b = buildAt(t, t0 + .25 * CG[ch].length + .1, v);
  vowel(v, x, y, s, { ...b, reg: L.v, th, mono: o.mono });
}
// air: red discs streaming out from (x, y) while a clip plays
function puff(t, x, y, a, b, len = 110) {
  if (t < a || t > b + .6) return;
  for (let k = 0; k < 5; k++) { const ph = ((t - a) * 1.7 - k * .2); if (ph < 0 || ph > 1 || t - a - k * .12 > b - a + .3) continue;
    g.globalAlpha = 1 - ph; disc(x + ph * len, y + Math.sin(k * 2.1) * 14 * ph, 6 + ph * 12, P.red); g.globalAlpha = 1; }
}
const KO_TITLE = { 2: '이중모음', 3: 'ㅐ ㅔ ㅒ ㅖ', 4: 'ㅘ ㅝ ㅙ ㅞ ㅚ ㅟ', 5: 'ㅢ', 6: '단어', 7: '연습', 8: '퀴즈', 9: '다음 시간에 만나요' };
// =====================================================================================
// lesson data: the eleven compound vowels
// =====================================================================================
const VW = [   // vowel, syllable with the silent ㅇ, romanisation, its two parts, sounds like, mouth from → to
  { ch: 'ㅐ', syl: '애', rom: 'ae', parts: 'ㅏㅣ', like: "like the 'e' in 'bed'", m: ['eh', 'eh'] },
  { ch: 'ㅔ', syl: '에', rom: 'e', parts: 'ㅓㅣ', like: "like the 'e' in 'bed'", m: ['eh', 'eh'] },
  { ch: 'ㅒ', syl: '얘', rom: 'yae', parts: 'ㅑㅣ', like: "like the 'ye' in 'yes'", m: ['ee', 'eh'] },
  { ch: 'ㅖ', syl: '예', rom: 'ye', parts: 'ㅕㅣ', like: "like the 'ye' in 'yes'", m: ['ee', 'eh'] },
  { ch: 'ㅘ', syl: '와', rom: 'wa', parts: 'ㅗㅏ', like: "like the 'wa' in 'wow'", m: ['oh', 'ah'] },
  { ch: 'ㅝ', syl: '워', rom: 'wo', parts: 'ㅜㅓ', like: "like the 'wo' in 'won'", m: ['oo', 'uh'] },
  { ch: 'ㅙ', syl: '왜', rom: 'wae', parts: 'ㅗㅐ', like: "like the 'we' in 'wet'", m: ['oh', 'eh'] },
  { ch: 'ㅞ', syl: '웨', rom: 'we', parts: 'ㅜㅔ', like: "the same 'we' as in 'wet'", m: ['oo', 'eh'] },
  { ch: 'ㅚ', syl: '외', rom: 'oe', parts: 'ㅗㅣ', like: "today also 'we', as in 'wet'", m: ['oh', 'eh'] },
  { ch: 'ㅟ', syl: '위', rom: 'wi', parts: 'ㅜㅣ', like: "like the 'wee' in 'week'", m: ['oo', 'ee'] },
  { ch: 'ㅢ', syl: '의', rom: 'ui', parts: 'ㅡㅣ', like: "ㅡ → ㅣ in one quick glide", m: ['eu', 'ee'] },
];
const BASIC = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'];
MOUTH.eh = [.96, .46];
const GROUP = ['THE EXTRA STROKE', 'THE W VOWELS', 'ONE SPECIAL VOWEL'];

// =====================================================================================
// chapter card at the head of each scene
// =====================================================================================
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 9 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) { const k = clamp(dp * 3) * (1 - eio(seg(t, b, b + .4)));
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); vowel('ㅘ', -70, -70, 140, { mono: P.red, th: 20 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12, fam: MIX }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 5 · HANGUL PART 4', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
// progress: eleven squares, learned ones in ink, the current one red
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 11; i++) { const k = back(seg(t, a + i * .03, a + .3 + i * .03)), s = 22 * k;
    rect(1420 + i * 32 + (22 - s) / 2, 74 + (22 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`VOWEL ${String(cur + 1).padStart(2, '0')} / 11`, 1420, 136, { size: 22, weight: 700, track: 5 }, p);
}
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
const koOf = (...k) => LKS(...k).find(l => l.voice === 'ko'), enOf = (...k) => LKS(...k).find(l => l.voice === 'en');
const partHl = (t, l, j, m) => { if (!l) return 0; const a = l.t0 + l.dur * j / m, b = l.t0 + l.dur * (j + 1) / m;
  return eo(seg(t, a - .12, a + .05)) * (1 - eio(seg(t, j < m - 1 ? b : b + .4, (j < m - 1 ? b : b + .4) + .15))); };
function sylCell(t, ch, v, x, y, S, a, h = 0) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); syl(ch, v, x, y, S, t, a);
}
// a vowel with the silent ㅇ in a cell
function blockCell(t, v, x, y, S, a, h = 0, o = {}) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); block(v, x, y, S, t, a, o);
}
// a vowel alone in a notebook cell
function vowelCell(t, v, x, y, S, a, o = {}) {
  if (t < a) return; if (o.h > 0) rect(x - 12, y - 12, S + 24, (S + 24) * eo(o.h), P.yel);
  rect(x, y, S, S, P.paper); cell(x, y, S, o.col || P.grey, !!o.dash); vowel(v, x + S * .1, y + S * .1, S * .8, { ...buildAt(t, a, v), mono: o.mono });
}
function wordBlocks(t, bl, x, y, S, a, gap = 16) { bl.forEach(([ch, v], j) => sylCell(t, ch, v, x + j * (S + gap), y, S, a + j * .25)); }
// A + B = C, three vowels in cells
function eqV(t, a, A, B, C, x, y, S, hs = [0, 0, 0]) {
  vowelCell(t, A, x, y, S, a, { h: hs[0] }); plus(x + S + S * .3, y + S / 2, S * .28, P.ink, seg(t, a + .4, a + .7));
  vowelCell(t, B, x + S * 1.6, y, S, a + .5, { h: hs[1] }); equals(x + S * 2.6 + S * .3, y + S / 2, S * .28, P.red, seg(t, a + 1, a + 1.3));
  if (t > a + 1.3) { rect(x + S * 3.2 - 10, y - 10, S + 20, S + 20, P.yel); if (hs[2] > 0) rect(x + S * 3.2 - 16, y - 16, S + 32, S + 32, P.red); vowelCell(t, C, x + S * 3.2, y, S, a + 1.3); }
}
// mouth that glides from one shape to another (f: 0→1)
function mouthG(x, y, s, m0, m1, f, p = 1) {
  if (p <= 0) return; const [w0, h0] = MOUTH[m0], [w1, h1] = MOUTH[m1], w = lerp(w0, w1, f), h = lerp(h0, h1, f), k = back(p, 1.2);
  g.fillStyle = P.yel; g.beginPath(); g.ellipse(x, y, (w * s / 2 + s * .12) * k, (h * s / 2 + s * .1) * k, 0, 0, TAU); g.fill();
  g.fillStyle = P.ink; g.beginPath(); g.ellipse(x, y, w * s / 2 * k, h * s / 2 * k, 0, 0, TAU); g.fill();
}
function check(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s * .5, y], [x - s * .15, y + s * .35], [x + s * .5, y - s * .4]].map((q, j) => j ? [lerp(x - s * .5, q[0], c), lerp(y, q[1], c)] : q), col, s * .16); }
function cross(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s / 2, y - s / 2], [lerp(x - s / 2, x + s / 2, c), lerp(y - s / 2, y + s / 2, c)]], col, s * .16);
  if (c > .5) line([[x + s / 2, y - s / 2], [lerp(x + s / 2, x - s / 2, (c - .5) * 2), lerp(y - s / 2, y + s / 2, (c - .5) * 2)]], col, s * .16); }

// =====================================================================================
// SCENE 1 · WELCOME (the hook first: 오 + 아 = 와)
// =====================================================================================
function scene1(t) {
  const L1 = sceneLines(1), out = L1[L1.length - 1].t0 + .6;
  const tl = T0('listen'), tm = T0('melt'), th = T0('hook'), tk = T0('known'), te = T0('eleven'), tg = T0('goal'), tp = T0('pen');
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  rise('LESSON 5', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('4', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  const hp = back(seg(t, th + .4, th + .9)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 300 * hp, 104, P.yel);
  rise('이중모음', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, th + .6, th + 1.2), seg(t, out + .2, out + .7));
  rise('= COMPOUND VOWELS', 470, 768, { size: 50, weight: 300, track: 6 }, seg(t, th + .9, th + 1.4), seg(t, out + .2, out + .7));
  // right page: 오 and 아 melt into 와; then the big ㅘ; known letters; the eleven; the goal; the pencil
  const l2 = LK('hook2'), lw = LK('hookwa');
  wipe(t, .4, th - .3, 1060, 120, 820, 760, () => {
    const p = eio(seg(t, tm + .3, tm + 1.3)), S = 240;
    if (p < 1) { blockCell(t, 'ㅗ', lerp(1090, 1350, p), 300, S, tl + .3, partHl(t, l2, 0, 2) * (1 - p));
      plus(1470, 420, 70 * (1 - p), P.ink, seg(t, tl + .8, tl + 1.1));
      blockCell(t, 'ㅏ', lerp(1610, 1350, p), 300, S, tl + .6, partHl(t, l2, 1, 2) * (1 - p)); }
    else blockCell(t, 'ㅘ', 1350, 300, S, tm + 1.3, hlOf(t, lw));
    rise('오 + 아', 1090, 660, { size: 56, weight: 700, fam: KR }, seg(t, l2.t0, l2.t0 + .4));
    rise('→ 와  WA', 1330, 660, { size: 56, weight: 700, fam: MIX, col: P.red }, seg(t, lw.t0, lw.t0 + .4));
    rise('SAY THEM FAST', 1090, 230, { size: 28, weight: 800, track: 5 }, seg(t, tm, tm + .5));
  });
  wipe(t, th - .3, tk - .3, 1060, 120, 820, 760, () => {
    const a = th + .1; rect(1180, 160, 520, 520, P.paper); cell(1180, 160, 520, P.grey);
    vowel('ㅘ', 1232, 212, 416, buildAt(t, a, 'ㅘ'));
    rise('TWO VOWELS · ONE LETTER', 1180, 760, { size: 30, weight: 800, track: 5 }, seg(t, a + 1, a + 1.5));
  });
  wipe(t, tk - .3, te - .3, 1060, 150, 820, 700, () => {
    ALL19.forEach((ch, i) => { const x = 1090 + (i % 10) * 76, y = 200 + ((i / 10) | 0) * 86, a = tk + .3 + i * .05;
      if (t > a) { cell(x, y, 64, P.tint, false); cons(ch, x + 8, y + 8, 48, { ...buildC(t, a, ch, .08), mono: P.grey }); } });
    BASIC.forEach((v, i) => { const x = 1090 + i * 76, y = 420, a = tk + 1.4 + i * .08;
      if (t > a) { cell(x, y, 64, P.tint, false); vowel(v, x + 8, y + 8, 48, { ...buildAt(t, a, v), mono: P.grey }); } });
    rise('19 CONSONANTS + 10 VOWELS', 1090, 590, { size: 28, weight: 800, track: 4 }, seg(t, tk + 1, tk + 1.5));
    check(1700, 560, 70, P.red, seg(t, tk + 3, tk + 3.6));
  });
  wipe(t, te - .3, tg - .3, 1060, 150, 820, 700, () => {
    VW.forEach((w, i) => { const x = 1090 + (i % 6) * 130, y = 220 + ((i / 6) | 0) * 160, a = te + .3 + i * .15;
      vowelCell(t, w.ch, x, y, 110, a); });
    rise('THE LAST 11 VOWELS', 1090, 620, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, te + 1.6, te + 2.1));
  });
  wipe(t, tg - .3, tp - .3, 1060, 150, 820, 700, () => {
    [[[['ㅅ', 'ㅏ'], ['ㄱ', 'ㅘ']], '사과', 'APPLE'], [[['ㄷ', 'ㅙ'], ['ㅈ', 'ㅣ']], '돼지', 'PIG'], [[['ㅇ', 'ㅢ'], ['ㅅ', 'ㅏ']], '의사', 'DOCTOR']].forEach(([bl, w, m], k) => {
      const y = 180 + k * 220, a = tg + 1.6 + k * .5; wordBlocks(t, bl, 1100, y, 170, a, 12);
      rise(w, 1490, y + 100, { size: 64, weight: 700, fam: KR }, seg(t, a + .4, a + .8)); rise(m, 1494, y + 150, { size: 28, weight: 800, track: 3, col: P.blue }, seg(t, a + .5, a + .9)); });
  });
  wipe(t, tp - .3, out, 1060, 120, 820, 760, () => {
    const a = tp + .2; rect(1120, 170, 560, 600, P.paper); cell(1120, 170, 560, P.grey);
    const gr = eio(seg(t, a + .2, a + 1.4)); vowel('ㅘ', 1176, 226, 448, { grow: gr, dot: [seg(t, a + 1.4, a + 2), seg(t, a + 1.8, a + 2.4)], mono: P.ink });
    const px = 1176 + 448 * lerp(.04, .6, gr), py = 226 + 448 * .74;
    g.save(); g.translate(px, py); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE EACH VOWEL AS YOU HEAR IT', 1120, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
}

// =====================================================================================
// SCENE 2 · TWO VOWELS IN ONE
// =====================================================================================
function scene2(t) {
  const s = SC(2), tb = T0('build'), ti = T0('addi'), tw = T0('addw'), tu = T0('addui'), th = T0('harmony'), tg = T0('groups'), out = s.t1 - .5;
  wipe(t, tb - .3, ti - .3, 0, 60, W, 900, () => {
    rise('THE TEN VOWELS YOU KNOW', 200, 230, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb, tb + .5));
    BASIC.forEach((v, i) => vowelCell(t, v, 200 + i * 152, 320, 128, tb + .3 + i * .12));
    rise('+ ONE MORE STROKE, OR TWO TOGETHER', 200, 600, { size: 44, weight: 300, track: 4 }, seg(t, tb + 2, tb + 2.5));
  });
  wipe(t, ti - .3, tw - .3, 0, 60, W, 900, () => {
    rise('ADD ONE MORE UPRIGHT STROKE', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, ti, ti + .5));
    eqV(t, ti + .3, 'ㅏ', 'ㅣ', 'ㅐ', 200, 270, 180); eqV(t, ti + 2.2, 'ㅓ', 'ㅣ', 'ㅔ', 200, 560, 180);
    rise('아 → 애', 1100, 380, { size: 70, weight: 700, fam: KR }, seg(t, ti + 2, ti + 2.4)); rise('a → ae', 1104, 440, { size: 36, weight: 500, col: P.blue }, seg(t, ti + 2.1, ti + 2.5));
    rise('어 → 에', 1100, 670, { size: 70, weight: 700, fam: KR }, seg(t, ti + 3.9, ti + 4.3)); rise('eo → e', 1104, 730, { size: 36, weight: 500, col: P.blue }, seg(t, ti + 4, ti + 4.4));
  });
  wipe(t, tw - .3, tu - .3, 0, 60, W, 900, () => {
    rise('ㅗ OR ㅜ FIRST = A "W" SOUND', 200, 200, { size: 30, weight: 800, track: 6, col: P.red, fam: MIX }, seg(t, tw, tw + .5));
    eqV(t, tw + .3, 'ㅗ', 'ㅏ', 'ㅘ', 200, 270, 180); eqV(t, tw + 2.6, 'ㅜ', 'ㅓ', 'ㅝ', 200, 560, 180);
    const lw = enOf('addw'); rise('오 + 아 = 와', 1100, 380, { size: 70, weight: 700, fam: KR }, seg(t, lw.t0 + lw.dur * .7, lw.t0 + lw.dur * .7 + .4));
    rise('o + a = wa', 1104, 440, { size: 36, weight: 500, col: P.blue }, seg(t, lw.t0 + lw.dur * .75, lw.t0 + lw.dur * .75 + .4));
    rise('우 + 어 = 워', 1100, 670, { size: 70, weight: 700, fam: KR }, seg(t, tw + 4.4, tw + 4.8)); rise('u + eo = wo', 1104, 730, { size: 36, weight: 500, col: P.blue }, seg(t, tw + 4.5, tw + 4.9));
  });
  wipe(t, tu - .3, th - .3, 0, 60, W, 900, () => {
    rise('AND ONE MORE', 200, 260, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tu, tu + .5));
    eqV(t, tu + .2, 'ㅡ', 'ㅣ', 'ㅢ', 200, 330, 240);
    rise('으 + 이 = 의', 200, 760, { size: 80, weight: 700, fam: KR }, seg(t, tu + 1.4, tu + 1.8)); rise('eu + i = ui', 760, 760, { size: 40, weight: 500, col: P.blue }, seg(t, tu + 1.6, tu + 2));
  });
  wipe(t, th - .3, tg - .3, 0, 60, W, 900, () => {
    rise('A TRICK FOR SPELLING', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, th, th + .5));
    const lh = enOf('harmony'), d = lh.dur;
    [[['ㅗ', 'ㅏ', 'ㅘ'], '오 + 아 = 와', 0, .1], [['ㅜ', 'ㅓ', 'ㅝ'], '우 + 어 = 워', 0, .32], [['ㅗ', 'ㅓ', null], '오 + 어', 1, .62]].forEach(([vs, label, bad, f], k) => {
      const x = 200 + k * 540, y = 300, a = lh.t0 + d * f;
      vowelCell(t, vs[0], x, y, 150, a); plus(x + 195, y + 75, 40, P.ink, seg(t, a + .3, a + .5)); vowelCell(t, vs[1], x + 240, y, 150, a + .3);
      rise(label, x, y + 260, { size: 52, weight: 700, fam: KR, col: bad ? P.grey : P.ink }, seg(t, a + .5, a + .9));
      if (bad) cross(x + 195, y + 75, 220, P.red, seg(t, a + .8, a + 1.4)); else check(x + 195, y + 380, 70, P.red, seg(t, a + .8, a + 1.4)); });
    rise('NEVER TOGETHER', 1280, 700, { size: 30, weight: 800, track: 5, col: P.red }, seg(t, lh.t0 + d * .75, lh.t0 + d * .75 + .4));
  });
  wipe(t, tg - .3, out, 0, 60, W, 900, () => {
    rise('THREE GROUPS', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tg, tg + .5));
    [[0, 4], [4, 10], [10, 11]].forEach(([i0, i1], k) => { const x = [200, 760, 1500][k], a = tg + .4 + k * .5, n = i1 - i0, w = k === 1 ? 640 : k === 0 ? 470 : 220;
      if (t < a) return; const p = back(seg(t, a, a + .4)); rect(x, 280, w * p, 360, k === 0 ? P.tint : k === 1 ? P.yel : P.tint);
      if (p < .95) return; rise(`GROUP ${k + 1}`, x + 24, 330, { size: 26, weight: 800, track: 5 }, seg(t, a + .2, a + .5));
      VW.slice(i0, i1).forEach((w2, j) => vowelCell(t, w2.ch, x + 24 + (j % (k === 1 ? 4 : 4)) * 106, 370 + ((j / 4) | 0) * 120, 96, a + .3 + j * .08));
      rise(GROUP[k], x + 24, 700, { size: 30, weight: 800, track: 3, fam: MIX }, seg(t, a + .4, a + .8)); });
  });
}

// =====================================================================================
// one screen per vowel (scenes 3, 4, 5)
// =====================================================================================
function vowelScreen(t, i) {
  const w = VW[i], tn = T0(['name', i]), tt = T0(['tip', i]), lm = LK(['model', i]), la = LK(['again', i]);
  const CX = 150, CY = 160, CS = 600;
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`COMPOUND VOWEL ${String(i + 1).padStart(2, '0')}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  vowel(w.ch, CX + CS * .1, CY + CS * .1, CS * .8, buildAt(t, tn, w.ch));
  rise(w.rom.toUpperCase(), 880, 360, { size: 180, weight: 800, track: -4 }, seg(t, tn + .2, tn + .7));
  rise(`${w.syl}  ·  ${w.rom}`, 886, 452, { size: 46, weight: 600, fam: MIX }, seg(t, tn + .4, tn + .9));
  rise(w.like, 886, 516, { size: 36, weight: 500, col: P.blue, fam: MIX }, seg(t, tt, tt + .5));
  const wr = measure(w.rom.toUpperCase(), 180, 800, SANS, -4);
  for (const l of [lm, la]) speaker(t, Math.min(880 + wr + 70, 1360), 300, l.t0, l.t0 + l.dur);
  const pp = back(seg(t, tn + 1.2, tn + 1.7)); if (pp > 0) { const s = 200 * pp; rect(1600 + (200 - s), 170, s, s, P.blue);
    if (pp > .9) text(w.ch, 1700, 272, { size: 150, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); rise('IN PRINT', 1600, 410, { size: 22, weight: 700, track: 6 }, seg(t, tn + 1.5, tn + 1.9)); }
  // the mouth glides from the first part to the second while the clip plays
  const mp = seg(t, tn + .8, tn + 1.3); let f = 1;
  for (const l of [lm, la]) { if (t < l.t0 || t > l.t0 + l.dur + .3) continue;
    if (l === lm && i >= 4) { const j = Math.min(2, Math.floor((t - l.t0) / l.dur * 3)), u = (t - l.t0) / l.dur * 3 - j; f = j === 0 ? 0 : j === 1 ? 1 : eio(seg(u, 0, .6)); }
    else f = eio(seg(t, l.t0, l.t0 + Math.min(.35, l.dur))); }
  if (w.m[0] === w.m[1]) f = 1;
  mouthG(1700, 520, 110, w.m[0], w.m[1], f, mp);
  // with the silent ㅇ
  const sa = lm.t0 - .9, sp = seg(t, sa, sa + .4);
  if (sp > 0) { rise('WITH ㅇ', 880, 588, { size: 22, weight: 700, track: 5, fam: MIX }, sp);
    const h = (i >= 4 ? partHl(t, lm, 2, 3) : hlOf(t, lm)) || hlOf(t, la); if (h > 0) rect(866, 606, 228, 228 * eo(h), P.yel);
    rect(880, 620, 200, 200, P.paper); cell(880, 620, 200, P.grey, false); block(w.ch, 880, 620, 200, t, sa);
    rise(`${w.syl}  ${w.rom}`, 880, 900, { size: 50, weight: 700, fam: MIX }, seg(t, lm.t0, lm.t0 + .4)); }
  // its two parts
  const ep = seg(t, tt + .2, tt + .6);
  if (ep > 0) { const x0 = 1180, y0 = 640, [A, B] = [...w.parts], hs = i >= 4 ? [0, 1, 2].map(j => partHl(t, lm, j, 3)) : [0, 0, 0];
    rise('TWO PARTS', x0, y0 - 16, { size: 22, weight: 700, track: 5, col: P.grey }, ep);
    for (let j = 0; j < 2; j++) if (hs[j] > 0) rect(x0 + j * 150 - 8, y0 - 8, 106, 106 * eo(hs[j]), P.yel);
    if (hs[2] > 0) rect(x0 + 300 - 8, y0 - 8, 106, 106 * eo(hs[2]), P.yel);
    vowel(A, x0, y0, 90, { grow: eo(ep), mono: P.ink }); plus(x0 + 120, y0 + 45, 30, P.ink, seg(t, tt + .4, tt + .8));
    vowel(B, x0 + 150, y0, 90, { grow: eo(seg(t, tt + .6, tt + 1)), mono: P.red }); equals(x0 + 270, y0 + 45, 28, P.ink, seg(t, tt + .8, tt + 1.2));
    vowel(w.ch, x0 + 300, y0, 90, { grow: eo(seg(t, tt + 1, tt + 1.6)) });
    rise(i >= 4 ? `${[...'오우으'][['ㅗ', 'ㅜ', 'ㅡ'].indexOf(A)]} → ${w.syl}` : 'ONE MORE STROKE', x0, y0 + 136, { size: 26, weight: 600, track: 1, fam: MIX }, seg(t, tt + 1, tt + 1.4)); }
  const pauses = [[lm.t0 + lm.dur + .15, la.t0 - .1]]; const nx = nextAfter(la); pauses.push([la.t0 + la.dur + .15, nx.t0 - .15]);
  for (const [a, bb] of pauses) countdown(t, 1690, 720, 64, a, bb);
  progress(t, i, tn - .5);
}
function whip(t, tb, drawOld, drawNew) {
  const p = eio(seg(t, tb - .35, tb + .35));
  if (p <= 0) { drawOld(); return; } if (p >= 1) { drawNew(); return; }
  g.save(); g.translate(-W * p, 0); drawOld(); g.restore();
  g.save(); g.translate(W * (1 - p), 0); drawNew(); g.restore();
  for (let k = 0; k < 3; k++) { const y = 300 + k * 190, x = W * (1.2 - p * 1.6) + k * 140; rect(x, y, 700, 4, P.grey); }
}
function vowelSequence(t, idx) {
  const starts = idx.map(i => T0(['name', i]) - .55);
  let k = starts.findIndex((s, j) => t < (starts[j + 1] ?? 1e9) && t >= s - .35); if (k < 0) k = 0;
  const tb = starts[k + 1];
  if (tb != null && t > tb - .35) { whip(t, tb, () => vowelScreen(t, idx[k]), () => vowelScreen(t, idx[k + 1])); return; }
  vowelScreen(t, idx[k]);
}
// sound-alikes: syllables joined by red = signs
function sameScreen(t, a, vs, label) {
  rise('SAME SOUND TODAY', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
  const n = vs.length, S = 280, gap = n === 2 ? 260 : 170, x0 = (W - (n * S + (n - 1) * gap)) / 2;
  vs.forEach((v, k) => { const x = x0 + k * (S + gap); blockCell(t, v, x, 320, S, a + .3 + k * .4);
    rise(VW.find(w => w.ch === v).rom, x + S / 2, 320 + S + 90, { size: 54, weight: 800, align: 'center', col: P.blue }, seg(t, a + .6 + k * .4, a + 1 + k * .4));
    if (k) equals(x - gap / 2, 320 + S / 2, 70, P.red, seg(t, a + .6 + k * .4, a + .9 + k * .4)); });
  rise(label, W / 2, 860, { size: 34, weight: 700, track: 3, align: 'center', fam: MIX }, seg(t, a + 2, a + 2.5));
}
function allRow(t, a, idx, key) {
  rise(`ALL ${idx.length} TOGETHER`, 200, 260, { size: 30, weight: 800, track: 5, col: P.red }, seg(t, a, a + .5));
  const n = idx.length, S = n > 4 ? 210 : 280, gap = n > 4 ? 46 : 80, x0 = (W - (n * S + (n - 1) * gap)) / 2;
  idx.forEach((i, k) => { const x = x0 + k * (S + gap), h = hlOf(t, LK([key, i]));
    blockCell(t, VW[i].ch, x, 330, S, a + .1 + k * .12, h);
    rise(VW[i].rom.toUpperCase(), x + S / 2, 330 + S + 100, { size: 50, weight: 800, align: 'center', col: h > .3 ? P.red : P.ink }, seg(t, a + .5 + k * .1, a + .9 + k * .1)); });
}
function groupIntro(t, a, k, idx) {
  rise(`GROUP ${k + 1}`, 200, 300, { size: 160, weight: 800, track: -4, col: P.blue }, seg(t, a, a + .5));
  rise(GROUP[k], 206, 380, { size: 50, weight: 300, track: 8, fam: MIX }, seg(t, a + .3, a + .8));
  idx.forEach((i, j) => vowelCell(t, VW[i].ch, 200 + j * 190, 480, 160, a + .6 + j * .15));
}
// =====================================================================================
// SCENE 3 · group 1: ㅐ ㅔ ㅒ ㅖ
// =====================================================================================
function scene3(t) {
  const tg = T0('g1'), t0 = T0(['name', 0]) - .55, ts = T0('same1') - .4, ta = T0('all4') - .4;
  stage(t, -1e9, t0, () => groupIntro(t, tg, 0, [0, 1, 2, 3]));
  stage(t, t0, ts, () => vowelSequence(t, [0, 1, 2, 3]));
  stage(t, ts, ta, () => { const a = ts + .4, h2 = enOf('same1'), b = h2.t0 + h2.dur * .55;
    rise('SAME SOUND TODAY', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    [[['ㅐ', 'ㅔ'], a + .3, '"E" AS IN "BED"'], [['ㅒ', 'ㅖ'], b, '"YE" AS IN "YES"']].forEach(([vs, aa, lab], k) => { const x0 = 200 + k * 820, S = 240;
      vs.forEach((v, j) => { const x = x0 + j * 400; blockCell(t, v, x, 330, S, aa + j * .4);
        rise(VW.find(w => w.ch === v).rom, x + S / 2, 330 + S + 90, { size: 54, weight: 800, align: 'center', col: P.blue }, seg(t, aa + .3 + j * .4, aa + .7 + j * .4)); });
      equals(x0 + 320, 450, 70, P.red, seg(t, aa + .7, aa + 1));
      rise(lab, x0, 800, { size: 34, weight: 700, track: 3 }, seg(t, aa + 1.2, aa + 1.7)); }); });
  stage(t, ta, 1e9, () => allRow(t, ta, [0, 1, 2, 3], 'all4'));
}
// =====================================================================================
// SCENE 4 · group 2: the w vowels
// =====================================================================================
function scene4(t) {
  const tg = T0('g2'), t0 = T0(['name', 4]) - .55, ts = T0('same2') - .4, ta = T0('all6') - .4;
  stage(t, -1e9, t0, () => groupIntro(t, tg, 1, [4, 5, 6, 7, 8, 9]));
  stage(t, t0, ts, () => vowelSequence(t, [4, 5, 6, 7, 8, 9]));
  stage(t, ts, ta, () => sameScreen(t, ts + .4, ['ㅙ', 'ㅞ', 'ㅚ'], 'ALL THREE SAY "WE" · ONLY THE SPELLING CHANGES'));
  stage(t, ta, 1e9, () => allRow(t, ta, [4, 5, 6, 7, 8, 9], 'all6'));
}
// =====================================================================================
// SCENE 5 · group 3: ㅢ, then same sound, different spelling (개 / 게)
// =====================================================================================
function icon(kind, x, y, s, p) {
  if (p <= 0) return; const k = back(p); g.save(); g.translate(x, y); g.scale(k * s, k * s);
  if (kind === 'dog') { for (const sx of [-1, 1]) { g.fillStyle = P.ink; g.beginPath(); g.ellipse(sx * 66, 4, 24, 52, sx * .35, 0, TAU); g.fill(); } disc(0, 0, 70, P.yel);
    disc(-26, -12, 9, P.ink); disc(26, -12, 9, P.ink); disc(0, 22, 14, P.ink); rect(-4, 30, 8, 18, P.ink); }
  else if (kind === 'crab') { g.fillStyle = P.red; g.beginPath(); g.ellipse(0, 10, 80, 50, 0, 0, TAU); g.fill();
    for (const sx of [-1, 1]) { wedge(sx * 100, -60, 34, sx > 0 ? Math.PI * .9 : -Math.PI * .1, sx > 0 ? Math.PI * 2.4 : Math.PI * 1.4, P.red);
      line([[sx * 60, -10], [sx * 92, -40]], P.red, 12); for (let j = 0; j < 3; j++) line([[sx * 60, 20 + j * 16], [sx * 110, 30 + j * 26]], P.red, 8); }
    disc(-22, -44, 10, P.ink); disc(22, -44, 10, P.ink); }
  g.restore();
}
function scene5(t) {
  const s = SC(5), tg = T0('g3'), t0 = T0(['name', 10]) - .55, th = T0('hui') - .4, tl = T0('alike') - .4;
  stage(t, -1e9, t0, () => { groupIntro(t, tg, 2, [10]); rise('A SPECIAL ONE', 420, 600, { size: 40, weight: 800, track: 5, col: P.red }, seg(t, tg + 1.5, tg + 2)); });
  stage(t, t0, th, () => vowelScreen(t, 10));
  stage(t, th, tl, () => { const a = th + .4, lk = koOf('hui');
    rise('AFTER A CONSONANT', 200, 220, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    sylCell(t, 'ㅎ', 'ㅢ', 260, 320, 320, a + .3, hlOf(t, lk));
    arrow(700, 480, 900, 480, P.ink, eio(seg(t, a + 2.2, a + 2.7)));
    rise('[히]', 960, 540, { size: 150, weight: 700, fam: KR, col: P.red }, seg(t, a + 2.6, a + 3.1));
    rise('희 is said hi', 260, 760, { size: 50, weight: 700, fam: MIX }, seg(t, lk.t0, lk.t0 + .4));
    rise('AT THE START OF A WORD: 의 = UI', 260, 840, { size: 28, weight: 700, track: 4, fam: MIX, col: P.blue }, seg(t, lk.t0 + .5, lk.t0 + 1)); });
  stage(t, tl, 1e9, () => { const a = tl + .4;
    rise('SAME SOUND · DIFFERENT SPELLING', 200, 200, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
    [['ㅐ', 'gae', 'DOG', 'dog'], ['ㅔ', 'ge', 'CRAB', 'crab']].forEach(([v, rom, mean, ic], k) => {
      const le = enOf(['alike', k]), lk = koOf(['alike', k]), x = 240 + k * 760, y = 290, S = 280; if (t < le.t0 - .3) return;
      sylCell(t, 'ㄱ', v, x, y, S, le.t0 - .2, hlOf(t, lk));
      rise(['개', '게'][k], x, y + S + 110, { size: 84, weight: 700, fam: KR }, seg(t, le.t0, le.t0 + .4));
      rise(rom, x + 110, y + S + 108, { size: 40, weight: 500, col: P.grey }, seg(t, le.t0 + .2, le.t0 + .6));
      rise(mean, x, y + S + 180, { size: 44, weight: 800, track: 2, col: P.blue }, seg(t, le.t0 + .6, le.t0 + 1));
      icon(ic, x + S + 190, y + 150, 1, seg(t, le.t0 + .7, le.t0 + 1.2)); });
    const l3 = enOf(['alike', 2]); if (t > l3.t0 - .2) { rect(240, 860, 1440 * eio(seg(t, l3.t0, l3.t0 + .6)), 10, P.yel); }
  });
}

// =====================================================================================
// SCENE 6 · real words: read first, then listen
// =====================================================================================
const WORDS = [['사과', 'sagwa', 'apple', [['ㅅ', 'ㅏ'], ['ㄱ', 'ㅘ']]], ['돼지', 'dwaeji', 'pig', [['ㄷ', 'ㅙ'], ['ㅈ', 'ㅣ']]], ['회사', 'hoesa', 'company', [['ㅎ', 'ㅚ'], ['ㅅ', 'ㅏ']]],
  ['뭐', 'mwo', 'what?', [['ㅁ', 'ㅝ']]], ['귀', 'gwi', 'ear', [['ㄱ', 'ㅟ']]], ['의사', 'uisa', 'doctor', [['ㅇ', 'ㅢ'], ['ㅅ', 'ㅏ']]],
  ['시계', 'sigye', 'clock', [['ㅅ', 'ㅣ'], ['ㄱ', 'ㅖ']]], ['얘기', 'yaegi', 'story', [['ㅇ', 'ㅒ'], ['ㄱ', 'ㅣ']]], ['웨이터', 'weiteo', 'waiter', [['ㅇ', 'ㅞ'], ['ㅇ', 'ㅣ'], ['ㅌ', 'ㅓ']]]];
function scene6(t) {
  const tw = T0('words');
  rise('READ IT FIRST, THEN LISTEN', 160, 150, { size: 28, weight: 800, track: 5 }, seg(t, tw, tw + .5));
  WORDS.forEach(([w, rom, mean, bl], k) => {
    const lk = koOf(['word', w]), le = enOf(['word', w]), x = 160 + (k % 3) * 560, y = 210 + ((k / 3) | 0) * 250, a = lk.t0 - lk.lead, S = 110;
    if (t < a - .2) return;
    const cur = t < le.t0 + le.dur + .6, h = eo(seg(t, a - .2, a + .1)) * (cur ? 1 : 1 - eio(seg(t, le.t0 + le.dur + .4, le.t0 + le.dur + .8)));
    if (h > 0) rect(x - 16, y - 16, 520, 222 * eo(h), P.yel);
    rect(x, y, 488, 190, P.paper);
    wordBlocks(t, bl, x + 14, y + 14, S, a, 10);
    text(w, x + 14, y + 178, { size: 50, weight: 700, fam: KR });
    rise(rom, x + 14 + measure(w, 50, 700, KR) + 16, y + 176, { size: 36, weight: 800, col: P.red }, seg(t, lk.t0, lk.t0 + .3));
    rise(mean.toUpperCase(), bl.length > 2 ? x + 430 : x + 380, y + 70, { size: bl.length > 2 ? 24 : 28, weight: 800, track: 2, col: P.blue, align: 'center' }, seg(t, le.t0, le.t0 + .4));
    countdown(t, x + 440, y + 140, 34, a + .2, lk.t0 - .1, '');
  });
}

// =====================================================================================
// SCENE 7 · practice grid: the three groups in rows
// =====================================================================================
function scene7(t) {
  const s = SC(7), tr = T0('rules'), S = 132, GX = 226, x0 = 470, ys = [200, 430, 660];
  rise('SAY IT FIRST', 160, 130, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', 160 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 130, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  ['GROUP 1', 'GROUP 2', 'GROUP 3'].forEach((k, r) => rise(k, 160, ys[r] + 90, { size: 30, weight: 800, track: 3, col: r === 1 ? P.red : P.ink }, seg(t, tr + .5 + r * .2, tr + .9 + r * .2)));
  VW.forEach((w, i) => { const l = LK(['quiz', i]), r = i < 4 ? 0 : i < 10 ? 1 : 2, c = i < 4 ? i : i < 10 ? i - 4 : 0, x = x0 + c * GX, y = ys[r], a = s.t0 + 4 + i * .08;
    const h = eo(seg(t, l.t0 - l.lead, l.t0 - l.lead + .3)) * (1 - eio(seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7)));
    blockCell(t, w.ch, x, y, S, a, h);
    rise(w.rom.toUpperCase(), x + S + 10, y + S - 8, { size: 28, weight: 800, col: t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 4, y + 4, 30, l.t0 - l.lead + .2, l.t0 - .1, ''); });
}

// =====================================================================================
// SCENE 8 · mini quiz
// =====================================================================================
const QUIZ = [{ q: 'Which one did you hear?', opts: ['ㅘ', 'ㅝ', 'ㅟ'], ans: 1 }, { q: 'Which one is it?', opts: ['ㅚ', 'ㅟ', 'ㅢ'], ans: 2 },
  { q: "Which word means 'apple'?", words: ['사과', '시계', '회사'], ans: 0 }, { q: "Which word means 'ear'?", words: ['뭐', '개', '귀'], ans: 2 }];
function scene8(t) {
  const s = SC(8);
  for (let q = 0; q < 4; q++) {
    const la = LK(['ask', q]), lp = LK(['play', q]), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4, Q8 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 300, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q8.q, 296, 270, { size: 72, weight: 800, track: -1 }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1250, 230, lp.t0, lp.t0 + lp.dur);
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const x = 300 + k * 420, y = 360, S = 260, ok = k === Q8.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, S + 32, (S + 32) * eo(rv), P.yel);
        rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
        const dim = rv > .5 && !ok;
        if (Q8.opts) block(Q8.opts[k], x, y, S, 1e9, -1e9, { mono: dim ? P.tint : null });
        else text(Q8.words[k], x + S / 2, y + S / 2 + 4, { size: Q8.words[k].length > 1 ? 96 : 140, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        rise('ABC'[k], x + S / 2, y + S + 70, { size: 44, weight: 800, align: 'center', col: dim ? P.grey : P.ink }, ap);
        if (ok && rv > 0) { const c = eio(seg(t, ln.t0 + .2, ln.t0 + .6)); line([[x + S - 60, y + S - 30], [x + S - 30, y + S]].map((p, j) => j ? [lerp(x + S - 60, p[0], c), lerp(y + S - 30, p[1], c)] : p), P.red, 12);
          if (c >= 1) line([[x + S - 30, y + S], [x + S + 30, y + S - 90].map((v, j) => lerp([x + S - 30, y + S][j], v, eio(seg(t, ln.t0 + .6, ln.t0 + .9))))], P.red, 12); }
      });
      const c0 = lp ? lp.t0 + lp.dur + .15 : la.t0 + la.dur + .15;
      countdown(t, 1700, 490, 76, c0, ln.t0 - .1, 'THINK');
      for (let k = 0; k < 4; k++) { const done = k < q || (k === q && t > ln.t0); disc(1560 + k * 60, 160, 20, done ? P.red : P.tint); }
    });
  }
}

// =====================================================================================
// SCENE 9 · ending, and the end screen
// =====================================================================================
const ALL19 = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ'];
const ALL21 = [...BASIC, ...VW.map(w => w.ch)];
function scene9(t) {
  const s = SC(9), Ls = sceneLines(9), tn = T0('next'), a = s.t0 + 2.6;
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('40', 120, 600, { size: 420, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('LETTERS: 19 + 21', 140, 700, { size: 32, weight: 700, track: 6 }, seg(t, a + .4, a + .9));
    rise('THE WHOLE ALPHABET', 140, 750, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, a + .6, a + 1.1));
    ALL21.forEach((ch, i) => { const x = 820 + (i % 7) * 140, y = 110 + ((i / 7) | 0) * 140, aa = a + .3 + i * .08, nw = i >= 10;
      if (t < aa) return; if (nw) rect(x - 6, y - 6, 112, 112, P.yel); cell(x, y, 100, P.tint, false); vowel(ch, x + 12, y + 12, 76, buildAt(t, aa, ch)); });
    const pd = Ls[1].t0;
    [['ㅗ', 'ㅏ', 'ㅘ'], ['ㅜ', 'ㅓ', 'ㅝ']].forEach((e, k) => { const y = 560 + k * 150; if (t < pd + .3 + k * .6) return;
      rise(`${e[0]} + ${e[1]} = ${e[2]}`, 830, y + 100, { size: 80, weight: 700, fam: KR }, seg(t, pd + .3 + k * .6, pd + .7 + k * .6));
      check(1330, y + 70, 60, P.red, seg(t, pd + .8 + k * .6, pd + 1.3 + k * .6)); });
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 6', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('FINAL CONSONANTS', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    ['받', '침'].forEach((c, k) => { const p = back(seg(t, tn + .8 + k * .15, tn + 1.2 + k * .15)), x = 160 + k * 220, y = 430, S = 180 * p;
      rect(x + (180 - S) / 2, y + (180 - S) / 2, S, S, P.yel); if (p > .9) text(c, x + 90, y + 96, { size: 110, weight: 700, fam: KR, align: 'center', base: 'middle' }); });
    rise('= BATCHIM', 640, 550, { size: 60, weight: 300, track: 6 }, seg(t, tn + 1.4, tn + 1.9));
    rise('READ WORDS LIKE 한국 · KOREA', 160, 700, { size: 30, weight: 700, track: 4, fam: MIX }, seg(t, tn + 2.6, tn + 3.1));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 430, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 488, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  ['ㅐ', 'ㅔ', 'ㅘ', 'ㅝ', 'ㅟ', 'ㅢ'].forEach((v, i) => vowel(v, 150 + i * 160, 150, 120, buildAt(t, a + .2 + i * .1, v)));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 6 – FINAL CONSONANTS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 6 – FINAL CONSONANTS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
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
const SCENES = [null, scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9], NS = 9;
const SWEEP = [null, P.blue, P.yel, P.red, P.blue, P.yel, P.red, P.blue, P.yel, P.red, P.blue];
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
  for (let i = 0; i < VW.length; i++) { const tn = T0(['name', i]); ev.push({ t: tn - .9, type: 'swish' });
    GEO[VW[i].ch].filter(e => e.k === 'S').forEach((e, k) => ev.push({ t: tn + .95 + k * .22, type: 'drop', i: k })); }
  for (let i = 0; i < VW.length; i++) { const l = LK(['quiz', i]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  for (let q = 0; q < 4; q++) ev.push({ t: enOf(['ans', q]).t0, type: 'chime' });
  for (const w of WORDS) { const l = koOf(['word', w[0]]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
