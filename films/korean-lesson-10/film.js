// "Learn Korean | Lesson 10 – Korean Numbers (일 이 삼, prices, phone numbers)" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Every syllable is built stroke by stroke;
// a moving final consonant (batchim) is red and flies into the empty ㅇ seat of the next syllable. ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR', '600 40px NotoSansKR'].map(f => document.fonts.load(f,
  'ㄱㄲㄳㄴㄵㄶㄷㄸㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅃㅄㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ가간감거공구귿기까나눤는니다둘디따라리마만미바받백번보부비빌빠사삼세셋숫습시십싸쌍아얼에역연영예오옷요원육은을음읍응읒읓읔읕읖읗이일자전주즈지짜차천치칠침카퀴키타터티파팔피하합호화히')));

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
// compound batchim (only ㄶ in this lesson): the two letters side by side, narrower
for (const [d, a, b] of [['ㄶ', 'ㄴ', 'ㅎ']]) {
  const sx = (e, o) => e.p ? { p: e.p.map(([u, v]) => [o + u * .46, v]) } : { ring: [o + e.ring[0] * .46, e.ring[1], e.ring[2] * .46] };
  CG[d] = [...CG[a].map(e => sx(e, .02)), ...CG[b].map(e => ({ ...sx(e, .52) }))];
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
  if (!o.noc) cons(ch, x, y, s, { ...buildC(t, t0, ch, .25), reg: L.c, th, mono: o.ccol || o.mono, plain: o.plain });
  const b = buildAt(t, t0 + .25 * CG[ch].length + .1, v);
  vowel(v, x, y, s, { ...b, reg: L.v, th, mono: o.mono });
}
// air: red discs streaming out from (x, y) while a clip plays
function puff(t, x, y, a, b, len = 110) {
  if (t < a || t > b + .6) return;
  for (let k = 0; k < 5; k++) { const ph = ((t - a) * 1.7 - k * .2); if (ph < 0 || ph > 1 || t - a - k * .12 > b - a + .3) continue;
    g.globalAlpha = 1 - ph; disc(x + ph * len, y + Math.sin(k * 2.1) * 14 * ph, 6 + ph * 12, P.red); g.globalAlpha = 1; }
}
const KO_TITLE = { 2: '일부터 십까지', 3: '십일 · 이십 · 구십구', 4: '백 · 천 · 만', 5: '얼마예요?', 6: '전화번호', 7: '연습', 8: '퀴즈', 9: '다음 시간에 만나요' };
// ---------- syllables with a final consonant (받침) ----------
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
function decomp(c) { const n = c.charCodeAt(0) - 0xAC00; return [CHO[Math.floor(n / 588)], JUNG[Math.floor(n % 588 / 28)], JONG[n % 28]]; }
// with a batchim the consonant and vowel share the top 60 % of the cell and the batchim sits in a wide band underneath
function layout3(v) { const L = layout(v), sq = r => [r[0], r[1] * .6, r[2], r[3] * .6]; return { c: sq(L.c), v: sq(L.v), b: [.16, .64, .68, .32] }; }
// one syllable (any Hangul character): consonant and vowel build first, then the batchim (red) drops in. o.tb: when the batchim starts;
// o.mono: one colour for everything; o.bcol: the batchim colour; o.nob: draw the top only (the 2-part layout)
function syl3(c, x, y, s, t = 1e9, t0 = -1e9, o = {}) {
  const [ch, v, b] = decomp(c);
  if (!b || o.nob) { syl(ch, v, x, y, s, t, t0, { ...o, mono: o.mono || P.ink, plain: true }); return; }
  if (o.tb === undefined && o.instant) o.tb = -1e9;
  const L = layout3(v), th = s * .075, tv = t0 + .25 * CG[ch].length + .1;
  if (!o.noc) cons(ch, x, y, s, { ...buildC(t, t0, ch, .25), reg: L.c, th, mono: o.ccol || o.mono || P.ink });
  vowel(v, x, y, s, { ...buildAt(t, tv, v), reg: L.v, th, mono: o.mono || P.ink });
  const tb = o.tb ?? tv + 1.5, p = seg(t, tb, tb + .4); if (p <= 0 || o.nobot) return;
  const dy = -(1 - back(p, 1.6)) * s * .18;
  cons(b, x, y + dy, s, { ...buildC(t, tb, b, .16), reg: b === 'ㅇ' ? [.3, .6, .4, .4] : L.b, th, mono: o.mono || o.bcol || P.red });
}
// a word as a row of syllable cells
function wordCells(t, w, x, y, S, a, gap = 12, o = {}) { [...w].forEach((c, j) => { const xx = x + j * (S + gap); if (t < a + j * .3) return;
  rect(xx, y, S, S, P.paper); cell(xx, y, S, o.cellCol || P.grey, false); syl3(c, xx, y, S, t, a + j * .3, o); }); }
// =====================================================================================
// Lesson 10 · Sino-Korean numbers (built on the Lesson 9 engine). Key pictures: number cells with digits; equations of blocks (이 × 십 = 이십);
// the 십일 [시빌] and 만 원 [마눤] links; 50,000 grouped in ten-thousands; a market stall; bank notes; a phone that lights each digit.
// =====================================================================================
const SEVEN = ['ㅇ', 'ㅁ', 'ㄱ', 'ㅅ', 'ㄴ', 'ㅎ', 'ㅂ'];
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 8 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) { const k = clamp(dp * 3) * (1 - eio(seg(t, b, b + .4)));
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); cons(SEVEN[(n - 1) % 7], -70, -70, 140, { mono: P.red, th: 20 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12, fam: MIX }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 10 · NUMBERS', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 7; i++) { const k = back(seg(t, a + i * .03, a + .3 + i * .03)), s = 22 * k;
    rect(1580 + i * 32 + (22 - s) / 2, 74 + (22 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`SOUND ${cur + 1} / 7`, 1580, 136, { size: 22, weight: 700, track: 5 }, p);
}
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
const koOf = (...k) => LKS(...k).find(l => l.voice === 'ko'), enOf = (...k) => LKS(...k).find(l => l.voice === 'en');
// a syllable in a notebook cell, highlighted (yellow) while it is heard
function sCell(t, c, x, y, S, a, h = 0, o = {}) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, o.cellCol || P.grey, !!o.dash); syl3(c, x, y, S, t, a, o);
}
// a consonant alone in a notebook cell
function cCell(t, ch, x, y, S, a, o = {}) {
  if (t < a) return; if (o.h > 0) rect(x - 12, y - 12, S + 24, (S + 24) * eo(o.h), P.yel);
  rect(x, y, S, S, o.fill || P.paper); cell(x, y, S, o.col || P.grey, false); cons(ch, x + S * .12, y + S * .12, S * .76, { ...buildC(t, a, ch, o.sd || .2), mono: o.mono });
}
function vCell(t, v, x, y, S, a, o = {}) {
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); vowel(v, x + S * .1, y + S * .1, S * .8, { ...buildAt(t, a, v), mono: o.mono });
}
function check(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s * .5, y], [x - s * .15, y + s * .35], [x + s * .5, y - s * .4]].map((q, j) => j ? [lerp(x - s * .5, q[0], c), lerp(y, q[1], c)] : q), col, s * .16); }
function cross(x, y, s, col, p) { if (p <= 0) return; const c = eio(p); line([[x - s / 2, y - s / 2], [lerp(x - s / 2, x + s / 2, c), lerp(y - s / 2, y + s / 2, c)]], col, s * .16);
  if (c > .5) line([[x + s / 2, y - s / 2], [lerp(x + s / 2, x - s / 2, (c - .5) * 2), lerp(y - s / 2, y + s / 2, (c - .5) * 2)]], col, s * .16); }
// the sound of a syllable as a row of bars: the vowel, then either a steady hum to the end, or a hard stop (a red wall, no puff)
function wave(t, x, y, w, h, hum, a, d, p = 1) {
  if (p <= 0) return; const n = 44, bw = w / n, f = clamp((t - a) / Math.max(.4, d)), cut = .5;
  for (let k = 0; k < n; k++) { const u = k / n; if (u > (t < a ? 1 : f) && t >= a) break;
    let amp = u < cut ? Math.sin(Math.PI * u / cut * .5 + .3) * (.75 + .25 * Math.sin(k * 1.7)) : hum ? .38 + .08 * Math.sin(k * 2.3) : 0;
    if (amp <= 0) continue; const hh = h * amp * eo(p); rect(x + k * bw + 2, y - hh / 2, bw - 4, hh, u < cut ? P.ink : P.blue); }
  if (!hum) { const wp = t < a ? 1 : seg(f, cut, cut + .05); if (wp > 0) rect(x + w * cut + 4, y - h * .55 * wp, 12, h * 1.1 * wp, P.red); }
}
const kr = (s, x, y, size, col = P.ink, align = 'left', weight = 700) => text(s, x, y, { size, weight, fam: KR, col, align });
const rkr = (s, x, y, size, p, q = 0, col = P.ink, align = 'left') => rise(s, x, y, { size, weight: 700, fam: KR, col, align }, p, q);
const fade = (t, a, b, d = .4) => eo(seg(t, a, a + d)) * (1 - eio(seg(t, b - d, b)));
// absolute rectangle of a part of a syllable cell: 'c' the first consonant, 'b' the batchim
function partRect(c, x, y, S, which) {
  const [, v, b] = decomp(c), L = b ? layout3(v) : layout(v), r = which === 'b' ? (b === 'ㅇ' ? [.3, .6, .4, .4] : L.b) : L.c;
  return [x + r[0] * S, y + r[1] * S, r[2] * S, r[3] * S];
}
// ---------- the linking panel ----------
// it: { w: written, said, rom (hyphenated, as said), mean, j: the syllable whose batchim moves, move: the letter that moves (null: none),
//       drop: a letter that goes silent (ㅎ), stay: ㅇ stays (no move) }. a/b: panel on/off, tm: the moment the letter moves, lk: the Korean clip
function linkPanel(t, it, a, b, tm, lk, o = {}) {
  const S = o.S || 210, gap = 22, n = [...it.w].length, x0 = o.x || 170, yW = o.yW || 200, yS = o.yS || 560, th = S * .075;
  wipe(t, a, b, 0, 0, W, 900, () => {
    rise('WRITTEN', x0, yW - 26, { size: 26, weight: 800, track: 6 }, seg(t, a + .1, a + .5));
    [...it.w].forEach((c, k) => { const x = x0 + k * (S + gap), ap = o.fast ? a - 3 : a + .15 + k * .25;
      if (t < ap) return; rect(x, yW, S, S, P.paper); cell(x, yW, S, P.grey, false);
      const isSeat = !it.stay && it.j != null && k === it.j + 1, mv = it.j != null && k === it.j;
      syl3(c, x, yW, S, t, ap, { tb: ap + .5, ccol: isSeat ? P.blue : null, bcol: mv ? P.red : P.ink, nobot: mv && it.move && t >= tm + .05 && false });
      if (isSeat) rise('EMPTY SEAT', x + S / 2, yW + S + 44, { size: 22, weight: 800, track: 3, col: P.blue, align: 'center' }, seg(t, tm - .9, tm - .5), seg(t, b - .4, b));
      if (mv && it.drop) { const [rx, ry, rw, rh] = partRect(c, x, yW, S, 'b'), half = it.move ? .5 : 0; cross(rx + rw * (half ? .75 : .5), ry + rh / 2, rh * .9, P.red, seg(t, tm - .2, tm + .3)); }
      if (mv && it.stay) { const [rx, ry, rw, rh] = partRect(c, x, yW, S, 'b'), p = eo(seg(t, tm - .2, tm + .3)); if (p > 0) line([[rx - 8, ry - 6], [rx + rw + 8, ry - 6], [rx + rw + 8, ry + rh + 6], [rx - 8, ry + rh + 6], [rx - 8, ry - 6]], P.blue, 6 * p); }
    });
    rise(o.wroteLab || it.w, x0 + n * (S + gap) + 30, yW + S * .62, { size: 60, weight: 700, fam: KR, col: P.grey }, seg(t, a + .6, a + 1.0));
    // the said row
    const sp = seg(t, tm - .5, tm);
    if (sp > 0) {
      rise('SAID', x0, yS - 26, { size: 26, weight: 800, track: 6, col: P.red }, sp);
      [...it.said].forEach((c, k) => { const x = x0 + k * (S + gap), ap = tm - .5 + k * .12; if (t < ap) return;
        rect(x, yS, S, S, P.paper); cell(x, yS, S, P.red, false);
        const land = it.j != null && it.move && k === it.j + 1, arrived = t >= tm + .55;
        syl3(c, x, yS, S, 1e9, -1e9, { tb: -1e9, ccol: land ? P.red : (it.stay && k === it.j ? null : null), noc: land && !arrived, bcol: it.stay && k === it.j ? P.blue : P.ink });
      });
      rise(`[${it.said}]`, x0 + n * (S + gap) + 30, yS + S * .62, { size: 60, weight: 700, fam: KR, col: P.red }, seg(t, tm + .5, tm + .9));
    }
    // the flying letter: from the batchim of syllable j (written) to the first-consonant seat of syllable j + 1 (said)
    if (it.move && t >= tm && t < tm + .7) {
      const m = eio(seg(t, tm, tm + .55)), src = partRect([...it.w][it.j], x0 + it.j * (S + gap), yW, S, 'b'), dst = partRect([...it.said][it.j + 1], x0 + (it.j + 1) * (S + gap), yS, S, 'c');
      if (it.w[it.j] && decomp(it.w[it.j])[2] === 'ㄶ') { src[2] *= .5; }
      const r = src.map((v, i) => lerp(v, dst[i], m)); r[1] -= Math.sin(Math.PI * m) * 120;
      cons(it.move, 0, 0, 1, { reg: r, th, mono: P.red });
    }
    if (it.move && t >= tm - .1) { const xs = x0 + it.j * (S + gap) + S * .5, xd = x0 + (it.j + 1) * (S + gap) + S * .3;
      const p = seg(t, tm - .1, tm + .5); if (p > 0) { g.save(); g.globalAlpha = .9; arrow(xs, yW + S + 18, lerp(xs, xd, eio(p)), lerp(yW + S + 18, yS - 70, eio(p)), P.red, 1); g.restore(); } }
    // right column: how it sounds, what it means
    const xr = o.xr || 1240;
    if (lk) speaker(t, xr + 30, yW + 40, lk.t0, lk.t0 + lk.dur);
    rise(it.rom.toUpperCase(), xr, yS + 110, { size: o.romSize || 64, weight: 800, track: 2, col: P.red }, seg(t, tm + .6, tm + 1.0));
    rise(it.mean.toUpperCase(), xr, yS + 180, { size: 34, weight: 700, track: 4, col: P.blue }, seg(t, a + .8, a + 1.2));
    if (o.note) rise(o.note, xr + 100, yW + 52, { size: 30, weight: 800, track: 3, fam: MIX }, seg(t, a + .9, a + 1.3));
  });
}

// =====================================================================================
// Lesson 8 helpers: phrases in syllable cells (spaces kept), people as Bauhaus figures, speech bubbles, a formality ladder
// =====================================================================================
// a phrase as a row of notebook cells; a space leaves a narrow gap. o.hl = [i0, i1] syllables lit yellow; o.col: cell outline;
// o.bcol: batchim colour; o.mark = {i: colour} a syllable drawn in one colour
function phraseW(w, S, gap = 10) { let x = 0; for (const c of w) x += c === ' ' ? S * .32 : c === '?' ? S * .6 : S + gap; return x - gap; }
function phraseCells(t, w, x, y, S, a, o = {}) {
  const gap = o.gap ?? 10; let xx = x, k = 0;
  for (const c of w) {
    if (c === ' ') { xx += S * .32; continue; }
    if (c === '?') { if (t >= a + k * (o.step ?? .18)) text('?', xx + S * .05, y + S * .82, { size: S * .9, weight: 800, col: P.red }); xx += S * .6; k++; continue; }
    const ap = a + k * (o.step ?? .18), lit = o.hl && k >= o.hl[0] && k <= o.hl[1];
    if (t >= ap) {
      if (lit) rect(xx - 10, y - 10, S + 20, S + 20, P.yel);
      rect(xx, y, S, S, P.paper); cell(xx, y, S, o.col || P.grey, false);
      const mc = o.mark && o.mark[k];
      syl3(c, xx, y, S, o.instant ? 1e9 : t, o.instant ? -1e9 : ap, { tb: o.instant ? -1e9 : ap + .35, mono: mc || o.mono, bcol: o.bcol });
    }
    xx += S + gap; k++;
  }
}
// x of syllable k (spaces skipped) in a phrase row
function sylX(w, x, S, k, gap = 10) { let xx = x, i = 0; for (const c of w) { if (c === ' ') { xx += S * .32; continue; } if (i === k) return xx; xx += S + gap; i++; } return xx; }
// a person: a disc head on a rounded body; bow tilts the upper body from the hip (radians); walk: legs apart; o.arm: a raised hand
function person(x, y, s, col, o = {}) {
  const bow = o.bow || 0, step = o.walk ? Math.sin(o.walk) * .18 : 0;
  g.save(); g.translate(x, y);
  // legs
  rect(-s * .17 + step * s * .5, -s * .9, s * .14, s * .9, col); rect(s * .03 - step * s * .5, -s * .9, s * .14, s * .9, col);
  g.translate(0, -s * .86); g.rotate(bow * (o.face || 1));
  g.fillStyle = col; g.beginPath(); g.roundRect(-s * .24, -s * 1.0, s * .48, s * 1.04, s * .2); g.fill();
  disc(0, -s * 1.28, s * .22, col);
  if (o.arm) { g.save(); g.translate(s * .2 * (o.face || 1), -s * .9); g.rotate(-(o.face || 1) * (1.9 + .35 * Math.sin(o.arm))); rect(-s * .06, 0, s * .12, s * .62, col); g.restore(); }
  g.restore();
}
// a speech bubble: a rounded box with a tail towards (tx, ty); content drawn by fn inside a pop
function bubble(t, x, y, w, h, tx, ty, a, b, col, fn) {
  const p = back(seg(t, a, a + .35), 1.4) * (1 - eio(seg(t, b - .25, b))); if (p <= 0) return;
  g.save(); g.translate(tx, ty); g.scale(p, p); g.translate(-tx, -ty);
  g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, 26); g.fill();
  const bx = clamp(tx, x + 40, x + w - 40), by = ty < y ? y : y + h;
  poly([[bx - 22, by], [bx + 22, by], [tx, ty]], col);
  if (p > .6) fn();
  g.restore();
}
// the formality ladder: three steps, the current one red; items [[ko, label, key?], ...] from low (friends) to high (very formal)
function ladder(t, items, a, b, cur, o = {}) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    const x0 = o.x || 170, y0 = 820, sw = 520, sh = 170;
    rise(o.title || 'HOW POLITE?', x0, 150, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
    arrow(1700, 800, 1700, 240, P.grey, eio(seg(t, a + .2, a + .9)));
    rise('MORE FORMAL', 1660, 210, { size: 24, weight: 800, track: 4, align: 'right' }, seg(t, a + .6, a + 1.0));
    items.forEach(([w, lab, at], k) => {
      const x = x0 + k * (sw - 30), y = y0 - (k + 1) * sh, ap = at ?? a + .3 + k * .25, on = cur(k);
      const p = back(seg(t, ap, ap + .4)); if (p <= 0) return;
      rect(x, y + sh * (1 - p), sw - 50, y0 - y - sh * (1 - p), on ? P.yel : P.tint);
      kr(w, x + 30, y + 98, Math.min(74, 420 / [...w].length), on ? P.red : P.ink);
      text(lab, x + 32, y + 146, { size: 26, weight: 800, track: 3, col: on ? P.red : P.blue });
    });
  });
}
// a café: a counter, a cup, a door at the right
function cafe(t, a, x = 120, y = 820) {
  const p = eo(seg(t, a, a + .5)); if (p <= 0) return;
  rect(x, y, 1650 * p, 8, P.ink);
  rect(x + 60, y - 170, 520 * p, 170, P.blue);                       // counter
  rect(x + 120, y - 215, 46, 45, P.paper); ringS(x + 176, y - 192, 8, 16, P.paper);   // a cup on it
  rect(x + 1400, y - 420, 230, 420, P.tint); rect(x + 1400, y - 420, 230, 14, P.ink); rect(x + 1400, y - 420, 14, 420, P.ink); rect(x + 1616, y - 420, 14, 420, P.ink);
  disc(x + 1450, y - 210, 10, P.ink);
  rise('CAFÉ', x + 1515, y - 445, { size: 26, weight: 800, track: 6, align: 'center' }, seg(t, a + .3, a + .7));
}
// a big phrase card: cells, romanisation, meaning, speaker for the clip; o.said shows the pronunciation under it in red
function phraseCard(t, w, rom, mean, a, b, lk, o = {}) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    const S = o.S || ([...w.replace(/ /g, '')].length > 4 ? 200 : 230), x = o.x || 170, y = o.y || 190;
    if (o.lab) rise(o.lab, x, y - 34, { size: 28, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
    phraseCells(t, w, x, y, S, a + .2, { hl: o.hl });
    const yr = y + S + 110;
    if (o.said) rkr(`[${o.said}]`, x, yr, 76, seg(t, (o.saidAt ?? a + 1.2), (o.saidAt ?? a + 1.2) + .4), 0, P.red);
    const xr = o.said ? x + measure(`[${o.said}]`, 76, 700, KR) + 40 : x;
    rise(rom.toUpperCase(), xr, yr - 4, { size: 64, weight: 800, track: 2, col: P.red }, seg(t, a + 1.0, a + 1.4));
    rise(mean.toUpperCase(), x + 2, yr + 80, { size: 40, weight: 700, track: 5, col: P.blue }, seg(t, a + 1.3, a + 1.7));
    if (lk) speaker(t, o.spx || 1720, y + 60, lk.t0, lk.t0 + lk.dur);
    if (o.rep) countdown(t, 1700, 560, 70, o.rep[0], o.rep[1], 'YOUR TURN');
    if (o.note) rise(o.note, o.nx || 1100, o.ny || y + S + 260, { size: 32, weight: 800, track: 3, fam: MIX }, seg(t, o.noteAt ?? a + 1.5, (o.noteAt ?? a + 1.5) + .4));
  });
}
// the "your turn" window after a clip: from the clip's end to the next line
function repWin(l) { const nx = nextAfter(l); return [l.t0 + l.dur + .15, nx ? nx.t0 - nx.lead - .15 : l.t0 + l.dur + 2]; }

function changePanel(t, w, said, j, a, b, tm, lk, o = {}) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    const S = o.S || 190, x0 = 170, yW = 200, yS = 560, gap = 18;
    rise('WRITTEN', x0, yW - 26, { size: 26, weight: 800, track: 6 }, seg(t, a + .1, a + .5));
    [...w].forEach((c, k) => { const x = x0 + k * (S + gap), ap = a + .15 + k * .15; if (t < ap) return;
      rect(x, yW, S, S, P.paper); cell(x, yW, S, P.grey, false); syl3(c, x, yW, S, t, ap, { tb: ap + .4, bcol: k === j ? P.red : P.ink, ccol: k === j + 1 ? P.blue : null });
      if (k === j) { const [rx, ry, rw, rh] = partRect(c, x, yW, S, 'b'); cross(rx + rw / 2, ry + rh / 2, rh * .9, P.red, seg(t, tm - .2, tm + .3)); }
      if (k === j + 1) rise('BEFORE ㄴ', x + S / 2, yW + S + 44, { size: 22, weight: 800, track: 3, col: P.blue, align: 'center', fam: MIX }, seg(t, tm - 1.2, tm - .8)); });
    const sp = seg(t, tm - .3, tm + .2);
    if (sp > 0) { rise('SAID', x0, yS - 26, { size: 26, weight: 800, track: 6, col: P.red }, sp);
      [...said].forEach((c, k) => { const x = x0 + k * (S + gap), ap = tm - .3 + k * .1; if (t < ap) return;
        rect(x, yS, S, S, P.paper); cell(x, yS, S, P.red, false); syl3(c, x, yS, S, 1e9, -1e9, { tb: -1e9, bcol: k === j ? P.red : P.ink }); });
      rise(`[${said}]`, x0 + [...w].length * (S + gap) + 20, yS + S * .62, { size: 56, weight: 700, fam: KR, col: P.red }, seg(t, tm + .4, tm + .8)); }
    if (lk) speaker(t, 1720, yW + 40, lk.t0, lk.t0 + lk.dur);
    if (o.rule) rise(o.rule, 1270, yW + S * .6, { size: 44, weight: 800, track: 2, fam: MIX, col: P.red }, seg(t, tm + .3, tm + .8));
    if (o.rep) countdown(t, 1720, 820 - 100, 64, o.rep[0], o.rep[1], 'YOUR TURN');
  });
}

// =====================================================================================
// =====================================================================================
function nameTag(x, y, name, p) { if (p <= 0) return; const w = measure(name, 24, 800, SANS, 3) + 30; rect(x - w / 2, y, w * eo(p), 40, P.paper); if (p > .7) text(name, x, y + 29, { size: 24, weight: 800, track: 3, align: 'center' }); }

// =====================================================================================
// Lesson 10 pictures: number cells with digits, equations of blocks, a market stall, bank notes, a phone, a lift panel
// =====================================================================================
const N10 = [['일', 'il'], ['이', 'i'], ['삼', 'sam'], ['사', 'sa'], ['오', 'o'], ['육', 'yuk'], ['칠', 'chil'], ['팔', 'pal'], ['구', 'gu'], ['십', 'sip']];
// a market stall: awning, poles, counter, a scarf with a price tag; the seller behind the counter, you in front
function market(t, a, o = {}) {
  const p = eo(seg(t, a, a + .5)); if (p <= 0) return;
  rect(120, 820, 1680 * p, 8, P.ink);
  rect(990, 360, 10, 460 * p, P.ink); rect(1700, 360, 10, 460 * p, P.ink);
  for (let k = 0; k < 8; k++) { const q = back(seg(t, a + .2 + k * .05, a + .5 + k * .05)); if (q > 0) rect(980 + k * 92, 300, 92, 64 * q, k % 2 ? P.paper : P.red); }
  line([[980, 300], [1716, 300]], P.ink, 4);
  person(1350, 820, 160, P.red, { face: -1, arm: o.sellArm });
  rect(1010, 620, 690, 200, P.blue);
  rect(1070, 586, 210, 34, P.yel); for (let k = 0; k < 4; k++) rect(1090 + k * 50, 586, 14, 34, P.red);
  line([[1176, 520], [1176, 586]], P.ink, 2, [6, 5]);
  const tg = back(seg(t, a + .6, a + 1.0)); if (tg > 0) { g.save(); g.translate(1176, 520); g.rotate(Math.sin((t - a) * 2) * .06); rect(-70 * tg, -60, 140 * tg, 60, P.paper); line([[-70, -60], [70, -60], [70, 0], [-70, 0], [-70, -60]], P.ink, 3);
    if (tg > .9) text(o.tag || '?', 0, -18, { size: o.tag ? 30 : 44, weight: 800, align: 'center', col: P.red }); g.restore(); }
  const yx = o.youX ?? 640; person(yx, 820, 160, P.blue, { face: 1, walk: o.walk, arm: o.youArm });
}
// the Korean won sign drawn from a W and two bars (no font needed)
function wonSign(x, y, s, col, p = 1) { if (p <= 0) return; text('W', x, y, { size: s, weight: 800, align: 'center', col }); rect(x - s * .5, y - s * .42, s * p, s * .07, col); rect(x - s * .5, y - s * .26, s * p, s * .07, col); }
// a numbers card: the Korean in cells, the romanisation, a blue block with the digits
function numCard(t, w, rom, num, a, b, lk, o = {}) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    if (o.lab) rise(o.lab, 170, 150, { size: 28, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
    const n = [...w.replace(/[ ?]/g, '')].length, S = o.S || (n > 4 ? 150 : n > 3 ? 170 : 220);
    phraseCells(t, w, 170, 200, S, a + .2, { hl: o.hl, step: .12 });
    if (o.said) rkr(`[${o.said}]`, 170, 200 + S + 100, 64, seg(t, a + .8, a + 1.2), 0, P.red);
    const rx = o.said ? 190 + measure(`[${o.said}]`, 64, 700, KR) : 170;
    rise(rom.toUpperCase(), rx, 200 + S + 100, { size: 60, weight: 800, track: 2, col: P.red }, seg(t, a + .9, a + 1.3));
    if (o.mean) rise(o.mean.toUpperCase(), 172, 200 + S + 170, { size: 36, weight: 700, track: 5, col: P.blue }, seg(t, a + 1.1, a + 1.5));
    const p = back(seg(t, a + .4, a + .9)); if (p > 0) { const bw = Math.max(420, measure(num, 140, 800) + 120); rect(1740 - bw * p, 600, bw * p, 230, P.blue);
      if (p > .9) text(num, 1740 - bw / 2, 718, { size: num.length > 6 ? 110 : 140, weight: 800, col: P.paper, align: 'center', base: 'middle' }); }
    if (lk) speaker(t, 1720, 260, lk.t0, lk.t0 + lk.dur);
    if (o.rep) countdown(t, 1000, 730, 64, o.rep[0], o.rep[1], 'YOUR TURN');
    if (o.dots) for (let k = 0; k < o.dots[1]; k++) rect(170 + k * 34, 860, 22, 22, k < o.dots[0] ? P.ink : k === o.dots[0] ? P.red : P.tint);
  });
}
// an equation of number words: terms are {w, n} (cells with digits under) or an operator string
function eqPanel(t, a, b, terms, lk, o = {}) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    if (o.lab) rise(o.lab, 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
    const S = o.S || 160, y = o.y || 270; let x = 170;
    terms.forEach((tm, i) => {
      const ap = (o.at && o.at[i] != null) ? o.at[i] : a + .3 + i * .3;
      if (typeof tm === 'string') { rise(tm, x + 45, y + S * .72, { size: 110, weight: 800, col: P.red, align: 'center' }, seg(t, ap, ap + .3)); x += 100; return; }
      const wd = phraseW(tm.w, S);
      if (tm.res && t >= ap) { const q = eo(seg(t, ap, ap + .3)); rect(x - 16, y - 16, (wd + 32) * q, S + 32, P.yel); }
      phraseCells(t, tm.w, x, y, S, ap, { step: .12 });
      rise(tm.n, x + wd / 2, y + S + 90, { size: tm.res ? 76 : 60, weight: 800, align: 'center', col: tm.res ? P.red : P.blue }, seg(t, ap + .2, ap + .6));
      if (tm.r) rise(tm.r.toUpperCase(), x + wd / 2, y + S + 150, { size: 30, weight: 700, track: 3, align: 'center' }, seg(t, ap + .4, ap + .8));
      x += wd + 30;
    });
    if (o.note) rise(o.note, 170, 760, { size: 40, weight: 800, track: 2, fam: MIX }, seg(t, o.noteAt ?? a + 1.2, (o.noteAt ?? a + 1.2) + .4));
    if (lk) speaker(t, 1720, 170, lk.t0, lk.t0 + lk.dur);
    if (o.rep) countdown(t, 1650, 720, 64, o.rep[0], o.rep[1], 'YOUR TURN');
  });
}
// the 1–10 grid: two rows of five cells, digit and romanisation under each
function grid10(t, at, hl, o = {}) {
  N10.forEach(([w, rom], i) => {
    const S = 170, x = 170 + (i % 5) * 230, y = i < 5 ? 170 : 520, a = at(i); if (t < a) return;
    sCell(t, w, x, y, S, o.instant ? -1e9 : a, hl(i), { tb: o.instant ? -1e9 : a + .3 });
    rise(String(i + 1), x + S / 2, y + S + 64, { size: 54, weight: 800, align: 'center', col: P.blue }, o.instant ? 1 : seg(t, a + .1, a + .4));
    rise(rom.toUpperCase(), x + S / 2, y + S + 112, { size: 30, weight: 800, track: 3, align: 'center', col: P.red }, o.instant ? 1 : seg(t, a + .2, a + .5));
  });
}
// a phone: an ink body, a paper screen showing a string; o.lit: index of the lit character
function phone(t, x, y, a, str, o = {}) {
  const p = back(seg(t, a, a + .45)); if (p <= 0) return;
  g.save(); g.translate(x + 200, y + 360); g.scale(p, p); g.translate(-x - 200, -y - 360);
  g.fillStyle = P.ink; g.beginPath(); g.roundRect(x, y, 400, 720, 50); g.fill();
  rect(x + 26, y + 90, 348, 140, P.paper); disc(x + 200, y + 660, 26, P.grey); rect(x + 160, y + 40, 80, 12, P.grey);
  font(str.length > 9 ? 40 : 62, 800, SANS, 0); const wd = g.measureText(str).width; let cx = x + 200 - wd / 2;
  [...str].forEach((ch, k) => { const cw = g.measureText(ch).width; if (o.lit != null && k === o.lit) rect(cx - 2, y + 112, cw + 4, 96, P.yel);
    text(ch, cx, y + 182, { size: str.length > 9 ? 40 : 62, weight: 800, col: o.lit != null && k === o.lit ? P.red : P.ink }); cx += cw; });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const k = r * 3 + c, lab = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''][k]; if (!lab) continue;
    const bx = x + 90 + c * 110, by = y + 290 + r * 90, on = o.key === lab; disc(bx, by, 34, on ? P.red : P.paper); text(lab, bx, by + 2, { size: 34, weight: 800, align: 'center', base: 'middle', col: on ? P.paper : P.ink }); }
  g.restore();
}
// a lift panel: floor buttons, 4 is written F
function liftPanel(t, x, y, a, p4) {
  const p = back(seg(t, a, a + .45)); if (p <= 0) return;
  rect(x, y, 360, 640 * p, P.tint); line([[x, y], [x + 360, y], [x + 360, y + 640 * p], [x, y + 640 * p], [x, y]], P.ink, 4);
  if (p < .9) return; rise('LIFT', x + 180, y - 24, { size: 26, weight: 800, track: 6, align: 'center' }, 1);
  ['1', '2', '3', 'F', '5', '6', '7', '8'].forEach((lab, k) => { const bx = x + 110 + (k % 2) * 140, by = y + 560 - Math.floor(k / 2) * 140, f = lab === 'F';
    const q = f ? back(seg(t, p4, p4 + .4)) : 1; disc(bx, by, 50 * (f ? Math.max(1, 1 + .2 * q * (1 - seg(t, p4 + .4, p4 + .8))) : 1), f && q > 0 ? P.red : P.paper);
    text(f && q <= 0 ? '4' : lab, bx, by + 2, { size: 48, weight: 800, align: 'center', base: 'middle', col: f && q > 0 ? P.paper : P.ink }); });
}

// =====================================================================================
// SCENE 1 · WELCOME (the hook: a price at a Seoul market, said fast)
// =====================================================================================
function scene1(t) {
  const lm = LK('mko'), ls = LK('sellko'), tw = T0('wait'), tk = T0('known'), tt = T0('two'), tg = T0('goal'), end = SC(1).t1 - .3;
  wipe(t, .1, tk - .3, 0, 0, W, 900, () => {
    const wk = seg(t, .4, 2.4);
    market(t, .2, { youX: lerp(300, 640, eio(wk)), walk: wk > 0 && wk < 1 ? t * 9 : 0, youArm: t > lm.t0 - .3 && t < lm.t0 + 1.5 ? t * 6 : 0 });
    bubble(t, 330, 160, 520, 150, 640, 420, lm.t0 - .2, tk - .5, P.paper, () => { line([[330, 160], [850, 160], [850, 310], [330, 310], [330, 160]], P.ink, 4); kr('얼마예요?', 370, 262, 72, P.blue); });
    bubble(t, 940, 80, 780, 150, 1330, 300, ls.t0 - .2, tk - .5, P.yel, () => kr('만 오천 원이에요.', 980, 182, 68, P.red));
    const wp = back(seg(t, tw, tw + .5)); if (wp > 0) { rect(170, 520, 380 * wp, 220, P.red); if (wp > .9) { wonSign(280, 690, 150, P.paper); text('?', 450, 690, { size: 150, weight: 800, align: 'center', col: P.paper }); } }
    rise('HOW MUCH?', 176, 800, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tw + .3, tw + .7));
  });
  wipe(t, tk - .3, end, 0, 0, W, 900, () => {
    const out = tk - .3;
    cline(150, 300, 1100, 300, t, out + .1, end - .3); cline(150, 640, 1100, 640, t, out + .2, end - .25); cline(150, 150, 150, 860, t, out, end - .35);
    const ys = back(seg(t, out + .3, out + .8)); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
    rise('LESSON 10', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, out + .5, out + 1.0));
    rise('LEARN KOREAN FROM ZERO', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, out + .8, out + 1.3));
    rise('KOREAN', 140, 450, { size: 150, weight: 800, track: -4 }, seg(t, out + 1.0, out + 1.6));
    rise('NUMBERS', 140, 600, { size: 150, weight: 800, track: -4 }, seg(t, out + 1.2, out + 1.8));
    const hp = back(seg(t, out + 1.8, out + 2.3)); if (hp > 0) rect(146, 680, 220 * hp, 104, P.yel);
    rkr('숫자', 166, 760, 76, seg(t, out + 2.0, out + 2.5));
    rise('= NUMBERS', 400, 758, { size: 46, weight: 300, track: 6 }, seg(t, out + 2.2, out + 2.7));
    // two sets of numbers
    [['SET 1 · SINO-KOREAN', '일 · 이 · 삼', 'TODAY', P.red, tt + .4], ['SET 2 · NATIVE KOREAN', '하나 · 둘 · 셋', 'LESSON 11', P.grey, tt + 1.2]].forEach(([h, w, tag, c, a], k) => {
      const y = 150 + k * 230, p = back(seg(t, a, a + .4)); if (p <= 0) return;
      rect(1200, y, 560 * p, 190, k ? P.tint : P.paper); rect(1200, y, 12, 190, c);
      if (p > .9) { text(h, 1236, y + 50, { size: 26, weight: 800, track: 3, col: k ? P.ink : P.red }); kr(w, 1236, y + 140, 66, k ? P.grey : P.ink);
        text(tag, 1740, y + 176, { size: 22, weight: 800, track: 3, align: 'right', col: k ? P.grey : P.blue }); } });
    // where you use them
    [['PRICES', 0], ['PHONE NUMBERS', 1], ['DATES', 2]].forEach(([m, k]) => { const a = tg + .3 + k * .5, y = 690 + k * 62, sq = back(seg(t, a, a + .3));
      if (sq > 0) rect(1210, y - 34, 36 * sq, 36 * sq, [P.red, P.blue, P.yel][k]); rise(m, 1270, y, { size: 36, weight: 800, track: 4 }, seg(t, a + .1, a + .5)); });
  });
}

// =====================================================================================
// SCENE 2 · ONE TO TEN: 일 … 십, 일 vs 이, 사 and the lift, all ten, your turn
// =====================================================================================
function scene2(t) {
  const s = SC(2), tten = T0('ten'), til = T0('il'), tf = T0('four'), ta = T0('all'), ty = T0('you'), lil = LK('ilko'), lall = LK('allko'), ly = enOf('you');
  wipe(t, tten - .4, til - .4, 0, 0, W, 900, () => {
    rise('LISTEN AND REPEAT', 170, 120, { size: 28, weight: 800, track: 6, col: P.red }, seg(t, tten, tten + .4));
    let cur = -1; N10.forEach((_, i) => { if (t >= LK('n', i).t0 - .2) cur = i; });
    grid10(t, i => LK('n', i).t0 - .25, i => hlOf(t, LK('n', i)));
    if (cur >= 0) { const l = LK('n', cur), p = back(seg(t, l.t0 - .2, l.t0 + .1));
      if (p > 0) { rect(1440, 170, 300 * p, 300, P.blue); if (p > .9) text(String(cur + 1), 1590, 330, { size: 200, weight: 800, align: 'center', base: 'middle', col: P.paper }); }
      speaker(t, 1590, 560, l.t0, l.t0 + l.dur); const r = repWin(l); countdown(t, 1590, 720, 60, r[0], r[1], 'YOUR TURN'); }
  });
  wipe(t, til - .4, tf - .4, 0, 0, W, 900, () => {
    rise('CAREFUL!', 170, 150, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, til, til + .4));
    [['일', 'IL', '1', 'ENDS WITH AN L SOUND'], ['이', 'I', '2', 'JUST THE VOWEL']].forEach(([w, r, n, note], k) => {
      const x = 170 + k * 620, a = til + .2 + k * .6, h = lil && t >= lil.t0 ? (k === 0 ? hlOf(t, { t0: lil.t0, dur: lil.dur * .45 }) : hlOf(t, { t0: lil.t0 + lil.dur * .5, dur: lil.dur * .5 })) : 0;
      sCell(t, w, x, 200, 300, a, h, { tb: a + .6 });
      rise(n, x + 400, 330, { size: 160, weight: 800, col: P.blue }, seg(t, a + .3, a + .7));
      rise(r, x + 400, 440, { size: 60, weight: 800, track: 3, col: P.red }, seg(t, a + .4, a + .8));
      rise(note, x, 620, { size: 30, weight: 800, track: 3, col: k ? P.ink : P.red }, seg(t, a + 1.0, a + 1.4)); });
    if (lil) { speaker(t, 1720, 260, lil.t0, lil.t0 + lil.dur); const r = repWin(lil); countdown(t, 1650, 720, 64, r[0], r[1], 'YOUR TURN'); }
  });
  wipe(t, tf - .4, ta - .4, 0, 0, W, 900, () => {
    const le = enOf('four'), tl = le.t0 + le.dur * .45;
    sCell(t, '사', 170, 200, 280, tf, 0, { tb: tf + .5 });
    rise('4 = SA', 520, 330, { size: 90, weight: 800, col: P.blue }, seg(t, tf + .3, tf + .7));
    rise('SOUNDS LIKE “DEATH”', 176, 620, { size: 54, weight: 800, track: 1, col: P.red }, seg(t, le.t0 + le.dur * .2, le.t0 + le.dur * .2 + .4));
    rise('SO MANY LIFTS SHOW F FOR FLOOR 4', 176, 700, { size: 34, weight: 500, track: 4 }, seg(t, tl, tl + .4));
    liftPanel(t, 1300, 170, tl - .3, tl + .5);
  });
  wipe(t, ta - .4, ty - .4, 0, 0, W, 900, () => {
    rise('ALL TEN · SAY THEM WITH ME', 170, 120, { size: 28, weight: 800, track: 6, col: P.red }, seg(t, ta, ta + .4));
    const idx = lall && t >= lall.t0 ? Math.min(9, Math.floor((t - lall.t0) / lall.dur * 10)) : -1;
    grid10(t, () => -1e9, i => i === idx && t < lall.t0 + lall.dur + .3 ? 1 : 0, { instant: true });
    if (lall) speaker(t, 1590, 300, lall.t0, lall.t0 + lall.dur);
  });
  wipe(t, ty - .4, s.t1 - .3, 0, 0, W, 900, () => {
    rise('YOUR TURN', 170, 330, { size: 170, weight: 800, track: -3, col: P.red }, seg(t, ty, ty + .5));
    rise('COUNT FROM 1 TO 10 ON YOUR OWN', 176, 440, { size: 50, weight: 300, track: 5 }, seg(t, ty + .4, ty + .9));
    for (let k = 0; k < 10; k++) { const p = back(seg(t, ty + .8 + k * .08, ty + 1.1 + k * .08)); if (p > 0) { rect(176 + k * 120, 540, 90 * p, 90 * p, k % 3 === 0 ? P.blue : k % 3 === 1 ? P.yel : P.red); if (p > .9) text(String(k + 1), 221 + k * 120, 600, { size: 40, weight: 800, align: 'center', col: k % 3 === 1 ? P.ink : P.paper }); } }
    countdown(t, 1600, 330, 90, ly.t0 + ly.dur + .1, s.t1 - .5, 'COUNT!');
  });
}

// =====================================================================================
// SCENE 3 · ELEVEN TO 99: building blocks, 십일 [시빌], 이십, 이십오, never 일십, practice, 33
// =====================================================================================
function scene3(t) {
  const s = SC(3), tb = T0('blocks'), te = T0('eleven'), tl = T0('link'), ttw = T0('twenty'), ttf = T0('tf'), tn = T0('notil'), tli = T0('list'), tq = T0('q33'), lq = LK('q33ko');
  wipe(t, tb - .4, te - .4, 0, 0, W, 900, () => {
    rise('BIGGER NUMBERS =', 170, 330, { size: 110, weight: 800, track: -2 }, seg(t, tb, tb + .5));
    rise('BUILDING BLOCKS', 170, 470, { size: 110, weight: 800, track: -2, col: P.red }, seg(t, tb + .3, tb + .8));
    [P.blue, P.yel, P.red, P.ink].forEach((c, k) => { const p = back(seg(t, tb + .6 + k * .2, tb + 1.0 + k * .2)); if (p > 0) rect(1300 + (k % 2) * 200, 640 - Math.floor(k / 2) * 200 - 180 * p + 180 - 180, 180, 180 * p, c); });
  });
  eqPanel(t, te - .4, tl - .4, [{ w: '십', n: '10', r: 'sip' }, '+', { w: '일', n: '1', r: 'il' }, '=', { w: '십일', n: '11', r: 'sibil', res: 1 }], null,
    { lab: 'TEN + ONE', S: 200, at: [te + .2, te + .5, te + 1.0, te + 1.6, te + 2.0] });
  const ll = LK('linkko');
  linkPanel(t, { w: '십일', said: '시빌', rom: 'si-bil', mean: 'eleven · 11', j: 0, move: 'ㅂ' }, tl - .4, ttw - .4, tl + enOf('link').dur * .45, ll, { S: 240, note: 'ㅂ MOVES · LESSON 7' });
  if (ll) { const r = repWin(ll); wipe(t, tl - .4, ttw - .4, 0, 0, W, 900, () => countdown(t, 1650, 790, 56, r[0], r[1], 'YOUR TURN')); }
  eqPanel(t, ttw - .4, ttf - .4, [{ w: '이', n: '2', r: 'i' }, '×', { w: '십', n: '10', r: 'sip' }, '=', { w: '이십', n: '20', r: 'isip', res: 1 }], LK('twko'),
    { lab: 'TWO TENS', S: 200, at: [ttw + .3, ttw + .6, ttw + 1.0, ttw + 1.5, ttw + 1.9] });
  const ltf = LK('tfko');
  eqPanel(t, ttf - .4, tn - .4, [{ w: '이', n: '2' }, '×', { w: '십', n: '10' }, '+', { w: '오', n: '5' }, '=', { w: '이십오', n: '25', r: 'isibo', res: 1 }], ltf,
    { lab: 'TWO TENS AND A FIVE', S: 170, at: [ttf + .2, ttf + .4, ttf + .7, ttf + 1.0, ttf + 1.3, ttf + 1.7, ttf + 2.0], rep: repWin(ltf) });
  wipe(t, tn - .4, tli - .4, 0, 0, W, 900, () => {
    rise('ONE RULE', 170, 150, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tn, tn + .4));
    const le = enOf('notil'), tx = le.t0 + le.dur * .55;
    phraseCells(t, '십', 170, 220, 260, tn + .2); rise('10 = SIP', 170, 580, { size: 64, weight: 800, col: P.blue }, seg(t, tn + .5, tn + .9));
    check(560, 330, 120, P.blue, seg(t, tn + .8, tn + 1.2));
    phraseCells(t, '일십', 900, 220, 260, tx - .4, { mono: P.grey }); rise('NEVER IL-SIP', 900, 580, { size: 64, weight: 800, col: P.red }, seg(t, tx, tx + .4));
    cross(1170, 350, 300, P.red, seg(t, tx, tx + .5));
  });
  const X = [['삼십', 'samsip', '30'], ['사십칠', 'sasipchil', '47'], ['육십', 'yuksip', '60'], ['구십구', 'gusipgu', '99']];
  X.forEach(([w, rom, n], i) => { const l = LK('x', i), a = i ? l.t0 - .4 : tli - .4, b = i < 3 ? LK('x', i + 1).t0 - .4 : tq - .4;
    numCard(t, w, rom, n, a, b, l, { lab: 'LISTEN AND REPEAT', rep: repWin(l), dots: [i, 4] }); });
  wipe(t, tq - .4, s.t1 - .3, 0, 0, W, 900, () => {
    rise('NOW YOU', 170, 150, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tq, tq + .4));
    rise('HOW DO YOU SAY', 170, 290, { size: 90, weight: 800, track: -1 }, seg(t, tq + .2, tq + .6));
    const p = back(seg(t, tq + .5, tq + .9)); if (p > 0) { rect(1010, 190, 300 * p, 140, P.yel); if (p > .9) text('33?', 1160, 300, { size: 110, weight: 800, align: 'center', col: P.red }); }
    countdown(t, 1600, 300, 80, enOf('q33').t0 + enOf('q33').dur + .1, lq.t0 - .1, 'SAY IT');
    const rp = seg(t, lq.t0 - .1, lq.t0 + .25);
    if (rp > 0) { rect(160, 420, 640 * eo(rp), 220, P.yel); phraseCells(t, '삼십삼', 180, 440, 180, lq.t0 - .1, { instant: true });
      rise('SAMSIPSAM', 180, 740, { size: 60, weight: 800, track: 2, col: P.red }, seg(t, lq.t0 + .1, lq.t0 + .5));
      rise('3 × 10 + 3', 900, 580, { size: 80, weight: 800, col: P.blue }, seg(t, lq.t0 + .3, lq.t0 + .7)); }
    speaker(t, 1600, 560, lq.t0, lq.t0 + lq.dur);
  });
}

// =====================================================================================
// SCENE 4 · BIG NUMBERS: 백 · 천 · 만, counting in ten-thousands, 오만, no 일, practice
// =====================================================================================
function scene4(t) {
  const s = SC(4), tg = T0('group'), to = T0('oman'), tn = T0('noil'), tl = T0('list2');
  wipe(t, T0('big', 0) - .4, tg - .4, 0, 0, W, 900, () => {
    rise('THE BIG ONES', 170, 140, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, T0('big', 0), T0('big', 0) + .4));
    [['백', 'BAEK', '100', P.yel], ['천', 'CHEON', '1,000', P.blue], ['만', 'MAN', '10,000', P.red]].forEach(([w, r, n, c], k) => {
      const a = T0('big', k), lk = LK('bko', k), x = 170 + k * 540, sq = back(seg(t, a, a + .4)); if (sq <= 0) return;
      rect(x, 200, 440, 300 * sq, k === 2 ? P.tint : P.paper); rect(x, 200, 440, 14 * sq, c);
      sCell(t, w, x + 120, 250, 200, a + .1, hlOf(t, lk));
      rise(n, x + 220, 600, { size: 80, weight: 800, align: 'center', col: k === 2 ? P.red : P.ink }, seg(t, a + .3, a + .7));
      rise(r, x + 220, 670, { size: 40, weight: 800, track: 4, align: 'center', col: P.blue }, seg(t, a + .4, a + .8));
      rise(`${n.replace(/[^0]/g, '').length} ZEROS`, x + 220, 730, { size: 26, weight: 700, track: 4, align: 'center', col: P.grey }, seg(t, a + .6, a + 1.0));
      if (lk) speaker(t, x + 400, 250, lk.t0, lk.t0 + lk.dur); });
    rise('ITS OWN WORD!', 1250, 820, { size: 40, weight: 800, track: 3, col: P.red }, seg(t, T0('big', 2) + 1.4, T0('big', 2) + 1.8));
  });
  wipe(t, tg - .4, to - .4, 0, 0, W, 900, () => {
    const le = enOf('group'), tk = le.t0 + le.dur * .5, D = [...'50000'], dx = 120;
    const row = (y, lab, col, split, a, name) => {
      rise(lab, 170, y - 120, { size: 28, weight: 800, track: 6, col }, seg(t, a, a + .4));
      D.forEach((d, k) => rise(d, 200 + k * dx + (k >= split ? 60 : 0), y, { size: 150, weight: 800, col: k >= split ? col : P.ink }, seg(t, a + .1 + k * .06, a + .5 + k * .06)));
      const x0 = 200 + split * dx + 60 - 10, x1 = 200 + 5 * dx + 60, p = eio(seg(t, a + .6, a + 1.1));
      if (p > 0) { rect(x0, y + 30, (x1 - x0) * p, 10, col); rect(x0, y + 10, 10, 30, col); if (p > .95) rect(x1 - 10, y + 10, 10, 30, col); }
      rise(name, x1 + 50, y - 30, { size: 46, weight: 800, track: 2, col, fam: MIX }, seg(t, a + 1.0, a + 1.4));
    };
    row(330, 'ENGLISH', P.blue, 2, tg, 'FIFTY THOUSAND');
    if (t > tk - .3) row(700, 'KOREAN', P.red, 1, tk, 'FIVE 만 = 오만');
  });
  const lo = LK('omanko');
  eqPanel(t, to - .4, tn - .4, [{ w: '오', n: '5', r: 'o' }, '×', { w: '만', n: '10,000', r: 'man' }, '=', { w: '오만', n: '50,000', r: 'oman', res: 1 }], lo,
    { lab: 'FIVE TEN-THOUSANDS', S: 210, at: [to + .5, to + .8, to + 1.1, to + 1.6, to + 2.0], rep: repWin(lo) });
  wipe(t, tn - .4, tl - .4, 0, 0, W, 900, () => {
    rise('NO 일 IN FRONT', 170, 150, { size: 30, weight: 800, track: 6, col: P.red, fam: MIX }, seg(t, tn, tn + .4));
    const le = enOf('noil');
    [['일십', '십', '10'], ['일백', '백', '100'], ['일천', '천', '1,000']].forEach(([bad, ok, n], k) => {
      const a = tn + .3 + k * le.dur * .25, y = 210 + k * 220;
      phraseCells(t, bad, 170, y, 160, a, { mono: P.grey }); cross(330, y + 80, 200, P.red, seg(t, a + .4, a + .8));
      arrow(560, y + 80, 700, y + 80, P.ink, eio(seg(t, a + .6, a + .9)));
      phraseCells(t, ok, 760, y, 160, a + .7); check(1000, y + 80, 90, P.blue, seg(t, a + .9, a + 1.2));
      rise(n, 1100, y + 110, { size: 80, weight: 800, col: P.blue }, seg(t, a + 1.0, a + 1.4)); });
  });
  const B = [['이백', 'ibaek', '200'], ['삼천', 'samcheon', '3,000'], ['이만', 'iman', '20,000'], ['만 오천', 'man ocheon', '15,000']];
  B.forEach(([w, rom, n], i) => { const l = LK('b', i), a = i ? l.t0 - .4 : tl - .4, b = i < 3 ? LK('b', i + 1).t0 - .4 : s.t1 - .3;
    numCard(t, w, rom, n, a, b, l, { lab: 'LISTEN AND REPEAT', rep: repWin(l), dots: [i, 4] }); });
}

// =====================================================================================
// SCENE 5 · PRICES: 원, the notes, 만 원 [마눤], 이거 얼마예요?, … 원이에요, back to the market
// =====================================================================================
function scene5(t) {
  const s = SC(5), tw = T0('won'), tb = T0('bills'), tm = T0('mw'), ta = T0('ask'), ti = T0('ieyo'), th = T0('hook'), th2 = T0('hook2'), lhk = LK('hookko');
  wipe(t, tw - .4, tb - .4, 0, 0, W, 900, () => {
    const lw = LK('wonko');
    const p = back(seg(t, tw + .1, tw + .5)); if (p > 0) { disc(470, 470, 260 * p, P.yel); if (p > .9) wonSign(470, 560, 260, P.ink); }
    sCell(t, '원', 900, 260, 260, tw + .5, hlOf(t, lw));
    rise('WON', 1220, 400, { size: 110, weight: 800, col: P.red }, seg(t, tw + .8, tw + 1.2));
    rise('KOREAN MONEY', 1226, 470, { size: 36, weight: 700, track: 5, col: P.blue }, seg(t, tw + 1.0, tw + 1.4));
    rise('NUMBER + 원', 906, 680, { size: 60, weight: 800, track: 2, fam: MIX }, seg(t, tw + 1.5, tw + 1.9));
    if (lw) speaker(t, 1720, 260, lw.t0, lw.t0 + lw.dur);
  });
  wipe(t, tb - .4, tm - .4, 0, 0, W, 900, () => {
    const le = enOf('bills');
    rise('THE NOTES', 170, 140, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb, tb + .4));
    [['천 원', '1,000', P.blue], ['오천 원', '5,000', P.red], ['만 원', '10,000', P.yel], ['오만 원', '50,000', P.ink]].forEach(([w, n, c], k) => {
      const a = le.t0 + le.dur * (.35 + k * .15), x = 170 + (k % 2) * 800, y = 190 + Math.floor(k / 2) * 330, p = back(seg(t, a - .2, a + .2)); if (p <= 0) return;
      const fg = c === P.yel ? P.ink : P.paper;
      g.save(); g.translate(x + 350, y + 140); g.rotate((k % 2 ? 1 : -1) * .02); g.scale(p, p); g.translate(-x - 350, -y - 140);
      rect(x, y, 700, 280, c); line([[x + 20, y + 20], [x + 680, y + 20], [x + 680, y + 260], [x + 20, y + 260], [x + 20, y + 20]], fg, 3);
      ringS(x + 560, y + 140, 60, 80, fg); kr(w, x + 50, y + 150, 76, fg); text(n, x + 50, y + 225, { size: 48, weight: 800, col: fg }); g.restore(); });
  });
  const lmw = LK('mwko');
  linkPanel(t, { w: '만원', said: '마눤', rom: 'ma-nwon', mean: '10,000 won', j: 0, move: 'ㄴ' }, tm - .4, ta - .4, tm + enOf('mw').dur * .45, lmw, { S: 240, note: 'ㄴ SLIDES ACROSS' });
  if (lmw) { const r = repWin(lmw); wipe(t, tm - .4, ta - .4, 0, 0, W, 900, () => countdown(t, 1650, 790, 56, r[0], r[1], 'YOUR TURN')); }
  const lak = LK('askko');
  numCard(t, '이거 얼마예요?', 'igeo eolmayeyo?', '?', ta - .4, ti - .4, lak, { lab: 'ASK THE PRICE', mean: 'how much is this?', S: 170, rep: repWin(lak) });
  const lie = LK('ieko');
  numCard(t, '삼천 원이에요', 'samcheon won-ieyo', '3,000', ti - .4, th - .4, lie, { lab: '… 이에요 = IT IS …', mean: "it's 3,000 won", S: 160, hl: [3, 5], rep: repWin(lie) });
  wipe(t, th - .4, th2 - .4, 0, 0, W, 900, () => {
    market(t, th - .2, { tag: '15,000', sellArm: t * 6 });
    bubble(t, 940, 80, 780, 150, 1330, 300, th + .3, th2 - .4, P.yel, () => kr('만 오천 원이에요.', 980, 182, 68, P.red));
    rise('BACK TO THE MARKET', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, th, th + .4));
  });
  const le2 = enOf('hook2');
  eqPanel(t, th2 - .4, s.t1 - .3, [{ w: '만', n: '10,000', r: 'man' }, '+', { w: '오천', n: '5,000', r: 'ocheon' }, '=', { w: '만 오천 원', n: '15,000 WON', res: 1 }], lhk,
    { lab: 'SO HOW MUCH?', S: 150, at: [th2 + .2, le2.t0 + le2.dur * .3, le2.t0 + le2.dur * .35, le2.t0 + le2.dur * .65, le2.t0 + le2.dur * .7], rep: repWin(lhk) });
}

// =====================================================================================
// SCENE 6 · PHONE NUMBERS: one digit at a time, 공 (not 영), 공일공, a whole number, yours
// =====================================================================================
function scene6(t) {
  const s = SC(6), tp = T0('phone'), tg = T0('gong'), tye = T0('yeong'), t10 = T0('010'), tf = T0('full'), tag = T0('again'), ty = T0('yours');
  wipe(t, tp - .4, tg - .4, 0, 0, W, 900, () => {
    rise('PHONE NUMBERS', 170, 300, { size: 120, weight: 800, track: -2 }, seg(t, tp, tp + .5));
    rise('ONE DIGIT AT A TIME', 176, 400, { size: 50, weight: 300, track: 6, col: P.red }, seg(t, tp + .4, tp + .9));
    const k = Math.floor(clamp((t - tp - 1) / 2.4) * 4); phone(t, 1250, 110, tp + .3, '2345', { lit: t > tp + 1 ? Math.min(3, k) : null });
  });
  const lg = LK('gongko');
  numCard(t, '공', 'gong', '0', tg - .4, tye - .4, lg, { lab: 'ZERO IN A PHONE NUMBER', S: 260 });
  wipe(t, tye - .4, t10 - .4, 0, 0, W, 900, () => {
    [['IN MATHS', '영', 'YEONG', P.tint, P.ink], ['IN PHONE NUMBERS', '공', 'GONG', P.yel, P.red]].forEach(([h, w, r, bg, c], k) => {
      const a = tye + .2 + k * (enOf('yeong').dur * .5), x = 170 + k * 800, p = back(seg(t, a, a + .4)); if (p <= 0) return;
      rect(x, 180, 700, 600 * p, bg);
      if (p > .9) { text(h, x + 40, 240, { size: 30, weight: 800, track: 5, col: c }); text('0', x + 520, 520, { size: 260, weight: 800, align: 'center', col: P.blue }); text(r, x + 40, 720, { size: 50, weight: 800, track: 3, col: c }); }
      sCell(t, w, x + 50, 300, 260, a + .3, 0); });
  });
  const l10 = LK('010ko');
  wipe(t, t10 - .4, tf - .4, 0, 0, W, 900, () => {
    rise('KOREAN MOBILES START WITH', 170, 150, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, t10, t10 + .4));
    const k = l10 && t >= l10.t0 ? Math.min(2, Math.floor((t - l10.t0) / l10.dur * 3)) : null;
    phraseCells(t, '공일공', 170, 260, 230, t10 + .3, { hl: k != null && t < l10.t0 + l10.dur + .2 ? [k, k] : null });
    rise('GONG-IL-GONG', 170, 640, { size: 70, weight: 800, track: 2, col: P.red }, seg(t, t10 + .9, t10 + 1.3));
    phone(t, 1250, 110, t10 + .2, '010', { lit: k != null && t < l10.t0 + l10.dur + .2 ? k : null });
    if (l10) { const r = repWin(l10); countdown(t, 1000, 760, 60, r[0], r[1], 'YOUR TURN'); }
  });
  const ROWS = ['공일공에', '이삼사오에', '육칠팔구'], NUM = '010-2345-6789';
  const whole = (a, b, l, lab, rep) => wipe(t, a, b, 0, 0, W, 900, () => {
    rise(lab, 170, 140, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a + .4, a + .8));
    // which syllable is heard (13 syllables, the dash 에 included), spread over the clip
    const k = l && t >= l.t0 && t < l.t0 + l.dur + .1 ? Math.min(12, Math.floor((t - l.t0) / l.dur * 13)) : -1;
    let base = 0; ROWS.forEach((w, r) => { const n = [...w].length, hl = k >= base && k < base + n ? [k - base, k - base] : null;
      phraseCells(t, w, 170, 190 + r * 200, 150, a + .5 + r * .3, { hl, step: .06, mark: w.endsWith('에') ? { [n - 1]: P.blue } : null }); base += n; });
    const map = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ch = k < 0 ? null : map[k];
    phone(t, 1300, 110, a + .4, NUM, { lit: ch, key: ch != null && NUM[ch] !== '-' ? NUM[ch] : null });
    rise('에 = THE DASH', 1000, 830, { size: 34, weight: 800, track: 3, col: P.blue, fam: MIX }, seg(t, a + 1.2, a + 1.6));
    if (l) speaker(t, 1180, 190, l.t0, l.t0 + l.dur);
    if (rep) countdown(t, 1000, 700, 56, rep[0], rep[1], 'YOUR TURN');
  });
  whole(tf - .4, tag - .4, LK('fullko'), 'A WHOLE NUMBER', null);
  const l2 = LK('fullko2'); whole(tag - .4, ty - .4, l2, 'SAY IT WITH ME', repWin(l2));
  wipe(t, ty - .4, s.t1 - .3, 0, 0, W, 900, () => {
    const le = enOf('yours');
    rise('YOUR TURN', 170, 330, { size: 170, weight: 800, track: -3, col: P.red }, seg(t, ty, ty + .5));
    rise('SAY YOUR OWN PHONE NUMBER IN KOREAN', 176, 440, { size: 44, weight: 300, track: 5 }, seg(t, ty + .4, ty + .9));
    rkr('공일공에 …', 176, 600, 80, seg(t, ty + .8, ty + 1.2), 0, P.blue);
    phone(t, 1300, 110, ty + .3, '010-____-____');
    countdown(t, 1000, 700, 70, le.t0 + le.dur + .1, s.t1 - .5, 'SAY IT');
  });
}

// =====================================================================================
// SCENE 7 · PRACTICE: shopping at the market (dialogue), then seven tasks: say it first, then listen
// =====================================================================================
const DIA = [['you', '이거 얼마예요?', 'igeo eolmayeyo?', 'How much is this?'], ['sel', '만 오천 원이에요', 'man ocheon won-ieyo', "It's 15,000 won."],
  ['you', '이거는요?', 'igeoneunyo?', 'And this one?'], ['sel', '오천 원이에요', 'ocheon won-ieyo', "It's 5,000 won."],
  ['you', '이거 주세요', 'igeo juseyo', 'This one, please.'], ['sel', '감사합니다', 'gamsahamnida', 'Thank you.']];
const SIT = [['Say: seven.', '칠', 'chil'], ['Say: eleven.', '십일', 'sibil'], ['Say: forty-seven.', '사십칠', 'sasipchil'],
  ['Say: one hundred.', '백', 'baek'], ['Say: twenty thousand.', '이만', 'iman'],
  ['Ask: how much is this?', '이거 얼마예요?', 'igeo eolmayeyo?'], ['Read the start of a phone number: 010.', '공일공', 'gong-il-gong']];
function scene7(t) {
  const s = SC(7), td = T0('dia'), tdd = T0('diadone'), tr = T0('rules');
  const d0 = LK('dia', 0).t0 - .7;
  wipe(t, td - .4, d0, 0, 0, W, 900, () => {
    market(t, td - .2, {});
    rise('SHOPPING!', 170, 300, { size: 130, weight: 800, track: -2, col: P.red }, seg(t, td + .3, td + .8));
    rise('LISTEN AND FOLLOW', 176, 370, { size: 34, weight: 700, track: 6 }, seg(t, td + .5, td + 1.0));
  });
  wipe(t, d0, tr - .4, 0, 0, W, 900, () => {
    rise('AT THE MARKET', 170, 140, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, d0 + .4, d0 + .8));
    let cur = -1; DIA.forEach((_, i) => { if (t >= LK('dia', i).t0 - .3) cur = i; });
    const first = Math.max(0, cur - 3), sc = cur > 3 ? eio(seg(t, LK('dia', cur).t0 - .3, LK('dia', cur).t0)) : 1;
    g.save(); g.beginPath(); g.rect(0, 175, W, 715); g.clip();
    DIA.forEach(([who, w, rom, note], i) => {
      if (i > cur || i < first - 1) return;
      const l = LK('dia', i), slot = i - first, y = 200 + slot * 170 + (cur > 3 ? (1 - sc) * 170 : 0), me = who === 'you';
      const bw = 820, x = me ? 170 : 1750 - bw, p = back(seg(t, l.t0 - .3, l.t0), 1.3); if (p <= 0) return;
      rect(x, y, bw * p, 140, me ? P.tint : P.yel);
      if (p > .8) { kr(w, x + 30, y + 78, 56, me ? P.blue : P.red); text(rom.toUpperCase(), x + 32, y + 120, { size: 24, weight: 800, track: 2, col: P.ink });
        text(note.toUpperCase(), x + bw - 24, y + 120, { size: 22, weight: 700, track: 2, col: P.grey, align: 'right' });
        text(me ? 'YOU' : 'SELLER', me ? x + bw + 20 : x - 20, y + 80, { size: 22, weight: 800, track: 3, col: me ? P.blue : P.red, align: me ? 'left' : 'right' }); }
      if (i === cur) speaker(t, x + bw - 60, y + 50, l.t0, l.t0 + l.dur, me ? P.blue : P.red);
    });
    g.restore();
    const dp = back(seg(t, tdd + .3, tdd + .7)); if (dp > 0) { rect(1180, 90, 560 * dp, 80, P.red); if (dp > .9) { wonSign(1240, 152, 56, P.paper); text('5,000 · SOLD!', 1290, 150, { size: 44, weight: 800, col: P.paper }); } }
  });
  const s0 = LK('sit', 0).t0 - .4;
  wipe(t, tr - .4, s0, 0, 0, W, 900, () => {
    rise('YOUR TURN', 170, 300, { size: 150, weight: 800, track: -3, col: P.red }, seg(t, tr, tr + .5));
    [['1', 'READ THE TASK'], ['2', 'SAY IT OUT LOUD'], ['3', 'LISTEN AND CHECK']].forEach(([n, m], k) => {
      const aa = tr + .6 + k * .5, y = 470 + k * 120, p = back(seg(t, aa, aa + .4));
      if (p > 0) { disc(220, y - 18, 40 * p, [P.blue, P.yel, P.red][k]); if (p > .8) text(n, 220, y - 4, { size: 44, weight: 800, align: 'center', col: k === 1 ? P.ink : P.paper }); }
      rise(m, 300, y, { size: 52, weight: 700, track: 3 }, seg(t, aa + .1, aa + .5)); });
  });
  SIT.forEach(([sit, w, rom], i) => {
    const le = LK('sit', i), lk = LK('sitko', i), a = le.t0 - .4, b = i < SIT.length - 1 ? LK('sit', i + 1).t0 - .4 : T0('done') - .4;
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`TASK ${i + 1} / ${SIT.length}`, 170, 160, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
      rise('SAY IT FIRST → THEN LISTEN', 1750, 160, { size: 26, weight: 700, track: 4, align: 'right' }, seg(t, a + .2, a + .6));
      font(76, 800, SANS, 0); const ls = wrap(sit.toUpperCase(), 1300);
      ls.forEach((ln, k) => rise(ln, 170, 300 + k * 90, { size: 76, weight: 800, track: -1 }, seg(t, a + .2 + k * .1, a + .6 + k * .1)));
      countdown(t, 1640, 560, 80, le.t0 + le.dur + .1, lk.t0 - .1, 'SAY IT');
      const rp = seg(t, lk.t0 - .1, lk.t0 + .25);
      if (rp > 0) { const yy = 420 + ls.length * 90, S2 = 120; rect(160, yy, (phraseW(w, S2) + 40) * eo(rp), S2 + 40, P.yel);
        phraseCells(t, w, 180, yy + 20, S2, lk.t0 - .1, { instant: true }); rise(rom.toUpperCase(), 180, yy + S2 + 110, { size: 50, weight: 800, track: 2, col: P.red }, seg(t, lk.t0 + .1, lk.t0 + .5)); }
      speaker(t, 1640, 300, lk.t0, lk.t0 + lk.dur);
      for (let k = 0; k < SIT.length; k++) rect(170 + k * 34, 860, 22, 22, k < i ? P.ink : k === i ? P.red : P.tint);
    });
  });
  const tdn = T0('done');
  wipe(t, tdn - .4, s.t1 - .3, 0, 0, W, 900, () => { rise('GREAT!', 170, 460, { size: 220, weight: 800, col: P.red }, seg(t, tdn, tdn + .5)); rise('TODAY: COUNT EVERYTHING YOU SEE IN KOREAN', 180, 560, { size: 44, weight: 300, track: 5 }, seg(t, tdn + .4, tdn + .9)); });
}

// =====================================================================================
// SCENE 8 · mini quiz
// =====================================================================================
const QUIZ = [{ q: 'What number is it?', show: '팔', txt: ['6', '8', '9'], ans: 1 }, { q: 'How do you say 10,000?', words: ['천', '만', '백'], ans: 1 },
  { q: 'Listen. What is the price?', txt: ['300 WON', '3,000 WON', '30,000 WON'], ans: 1 }, { q: 'Zero in a phone number is…', words: ['영', '공', '일'], ans: 1 }];
function scene8(t) {
  const s = SC(8);
  const q0 = LK('ask', 0).t0 - .9, qi = s.t0 + 3.5;
  wipe(t, qi, q0, 0, 0, W, 900, () => {
    rise('4 QUESTIONS', 170, 430, { size: 150, weight: 800, track: -3 }, seg(t, qi + .1, qi + .6));
    for (let k = 0; k < 4; k++) { const p = back(seg(t, qi + .5 + k * .15, qi + .9 + k * .15)); if (p > 0) disc(220 + k * 110, 560, 36 * p, P.tint); }
    rise('PAUSE THE VIDEO IF YOU NEED MORE TIME', 176, 700, { size: 36, weight: 500, track: 5, col: P.blue }, seg(t, qi + .9, qi + 1.4));
  });
  for (let q = 0; q < 4; q++) {
    const la = LK('ask', q), lp = LK('play', q), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK('ask', q + 1).t0 - .9 : s.t1 - .4, Q8 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 200, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q8.q, 196, 270, { size: 72, weight: 800, track: -1, fam: MIX }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1450, 230, lp.t0, lp.t0 + lp.dur);
      if (Q8.show) { const p = back(seg(t, a + .5, a + .9)); if (p > 0) { rect(1230, 140, 470 * p, 170, P.yel); if (p > .9) kr(Q8.show, 1465, 265, 110, P.ink, 'center'); } }
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const BW = 470, BH = 220, x = 200 + k * (BW + 40), y = 340, ok = k === Q8.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, BW + 32, (BH + 32) * eo(rv), P.yel);
        rect(x, y, BW, BH, P.paper); line([[x, y], [x + BW, y], [x + BW, y + BH], [x, y + BH], [x, y]], P.grey, 3);
        const dim = rv > .5 && !ok;
        if (Q8.txt) text(Q8.txt[k], x + BW / 2, y + BH / 2 + 4, { size: Q8.txt[k].length > 3 ? 54 : 110, weight: 800, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        else text(Q8.words[k], x + BW / 2, y + BH / 2 + 4, { size: 110, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
        rise('ABC'[k], x + BW / 2, y + BH + 70, { size: 44, weight: 800, align: 'center', col: dim ? P.grey : P.ink }, ap);
        if (ok && rv > 0) check(x + BW - 30, y + BH - 30, 80, P.red, seg(t, ln.t0 + .2, ln.t0 + .7));
      });
      const c0 = lp ? lp.t0 + lp.dur + .15 : la.t0 + la.dur + .15;
      countdown(t, 960, 760, 56, c0, ln.t0 - .1, 'THINK');
      for (let k = 0; k < 4; k++) { const done = k < q || (k === q && t > ln.t0); disc(1560 + k * 60, 120, 20, done ? P.red : P.tint); }
    });
  }
}

// =====================================================================================
// SCENE 9 · ending, and the end screen
// =====================================================================================
function scene9(t) {
  const s = SC(9), tn = T0('next'), a = s.t0 + 2.6, t2 = T0('sum2');
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('TODAY', 170, 170, { size: 30, weight: 800, track: 8, col: P.red }, seg(t, a + .1, a + .5));
    [['일 이 삼 … 십', '1 – 10', P.red], ['십일 · 이십오 · 구십구', '11 – 99', P.yel], ['백 · 천 · 만', '100 · 1,000 · 10,000', P.blue], ['얼마예요?', 'HOW MUCH IS IT?', P.ink], ['… 원이에요', "IT'S … WON", P.ink], ['공일공', 'PHONE NUMBERS · 공 = 0', P.red]].forEach(([w, m, c], k) => {
      const aa = a + .3 + k * .45, x = 170 + (k % 2) * 820, y = 300 + ((k / 2) | 0) * 160, sq = back(seg(t, aa, aa + .4));
      if (sq > 0) rect(x, y - 56, 56 * sq, 56 * sq, c);
      rkr(w, x + 86, y, 56, seg(t, aa + .1, aa + .5)); rise(m, x + 90, y + 46, { size: 24, weight: 800, track: 3, col: P.blue, fam: MIX }, seg(t, aa + .3, aa + .7)); });
    const p = back(seg(t, t2 + .2, t2 + .6)); if (p > 0) { rect(990, 730, 760 * p, 120, P.yel); if (p > .9) { kr('만 오천 원이에요', 1020, 778, 36, P.blue); text('= 15,000 WON', 1020, 830, { size: 40, weight: 800, col: P.red }); } }
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 11', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('NATIVE NUMBERS', 152, 360, { size: 150, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    rise('COUNTING THINGS · SAYING YOUR AGE', 160, 430, { size: 34, weight: 300, track: 5 }, seg(t, tn + .6, tn + 1.1));
    const le = enOf('next'), b = le.t0 + le.dur * .45;
    [['하나', '1'], ['둘', '2'], ['셋', '3']].forEach(([w, n], k) => { const aa = b + k * .5, x = 160 + k * 260;
      const p = back(seg(t, aa, aa + .4)); if (p > 0) rect(x, 500, 220 * p, 180, P.tint);
      rkr(w, x + 110, 630, 96, seg(t, aa + .1, aa + .5), 0, P.ink, 'center'); rise(n, x + 110, 740, { size: 44, weight: 800, align: 'center', col: P.blue }, seg(t, aa + .3, aa + .7)); });
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 640, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 698, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  ['감', '사', '합', '니', '다'].forEach((c, i) => syl3(c, 150 + i * 160, 150, 120, t, a + .2 + i * .1, { tb: a + .8 + i * .1 }));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 88, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 11 – NATIVE NUMBERS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 11 – NATIVE NUMBERS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1700, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 하나 둘 셋', 160, 940, { size: 30, weight: 700, fam: KR, track: 4 }, seg(t, a + 2.4, a + 2.9));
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
  SIT.forEach((_, i) => { const l = LK(['sitko', i]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); });
  for (let q = 0; q < 4; q++) ev.push({ t: enOf(['ans', q]).t0, type: 'chime' });
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
