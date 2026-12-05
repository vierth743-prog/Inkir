// "Learn Korean Alphabet | Hangul Part 2 – Korean Consonants" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Each consonant is drawn stroke by stroke in ink;
// the stroke that makes a sound stronger is red (the protagonist), the throat circle is blue. ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR', '600 40px NotoSansKR'].map(f => document.fonts.load(f,
  '한글ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠ기역니은디귿리을미음비읍시옷이응지읒치읓키읔티읕피읖히읗가나다라마바사아자차카타파하누도머수히코무모자음절연습퀴즈다시간에만요감사합니')));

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
      g.strokeStyle = col; g.lineWidth = th; g.lineCap = 'butt'; g.beginPath(); g.arc(X(cx), Y(cy), R - th / 2, a0, a0 + TAU * f); g.stroke(); return; }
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
  const flat = isFlat(v), th = s * .08;
  cons(ch, x, y, s, { ...buildC(t, t0, ch, .25), reg: flat ? [.2, .02, .6, .44] : [.02, .16, .5, .68], th, mono: o.mono, plain: o.plain });
  const b = buildAt(t, t0 + .25 * CG[ch].length + .1, v);
  vowel(v, x, y, s, { ...b, reg: flat ? [.04, .42, .92, .58] : [.54, .02, .42, .96], th, mono: o.mono });
}
// air: red discs streaming out from (x, y) while a clip plays
function puff(t, x, y, a, b, len = 110) {
  if (t < a || t > b + .6) return;
  for (let k = 0; k < 5; k++) { const ph = ((t - a) * 1.7 - k * .2); if (ph < 0 || ph > 1 || t - a - k * .12 > b - a + .3) continue;
    g.globalAlpha = 1 - ph; disc(x + ph * len, y + Math.sin(k * 2.1) * 14 * ph, 6 + ph * 12, P.red); g.globalAlpha = 1; }
}
const KO_TITLE = { 2: '자음', 3: '자음', 4: '자음', 5: '음절', 6: '연습', 7: '퀴즈', 8: '다음 시간에 만나요' };

// =====================================================================================
// chapter card at the head of each scene
// =====================================================================================
function chapter(t, n) {
  const s = SC(n), a = s.t0, b = s.t0 + (n === 8 ? 3.0 : 4.0) - .55;
  if (t > b + .7) return;
  cline(140, 640, 1780, 640, t, a, b, P.grey); cline(140, 200, 140, 900, t, a + .1, b + .05, P.grey);
  const sq = back(seg(t, a + .15, a + .6)) * (1 - eio(seg(t, b, b + .5)));
  if (sq > 0) rect(1500, 640 - 300 * sq, 300, 300 * sq, P.yel);
  const dp = seg(t, a + .5, a + 1.0); if (dp > 0 && t < b + .5) { const k = clamp(dp * 3) * (1 - eio(seg(t, b, b + .4)));
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); cons('ㄱ', -70, -70, 140, { mono: P.red, th: 26 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12 }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 3 · HANGUL PART 2', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
// progress: fourteen squares, learned ones in ink, the current one red
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 14; i++) { const k = back(seg(t, a + i * .03, a + .3 + i * .03)), s = 22 * k;
    rect(1440 + i * 29 + (22 - s) / 2, 74 + (22 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`CONSONANT ${String(cur + 1).padStart(2, '0')} / 14`, 1440, 136, { size: 22, weight: 700, track: 5 }, p);
}
// slide a whole screen in from the right at a, out to the left at b
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}

// =====================================================================================
// one consonant lesson screen (scenes 3 and 4)
// =====================================================================================
function consScreen(t, i) {
  const c = CON[i], tn = T0(['name', i]), tt = T0(['tip', i]), lm = LK(['model', i]), la = LK(['again', i]), N = CG[c.ch].length;
  const CX = 150, CY = 160, CS = 600;
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`CONSONANT ${String(i + 1).padStart(2, '0')}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  cons(c.ch, CX + CS * .1, CY + CS * .1, CS * .8, buildC(t, tn, c.ch));
  strokeNums(c.ch, CX + CS * .1, CY + CS * .1, CS * .8, seg(t, tn + SD * N, tn + SD * N + .4) * (1 - seg(t, tt + 3, tt + 3.4)));
  // right page: sound, name, how it sounds
  let rs = 180; const rw = measure(c.rom, rs, 800, SANS, -4); if (rw > 560) rs *= 560 / rw;
  rise(c.rom, 880, 360, { size: rs, weight: 800, track: -4 }, seg(t, tn + .2, tn + .7));
  rise(`${c.name}  ·  ${c.rn}`, 886, 452, { size: 46, weight: 600, fam: MIX }, seg(t, tn + .4, tn + .9));
  rise(c.like, 886, 516, { size: 36, weight: 500, col: P.blue }, seg(t, tt, tt + .5));
  const wr = Math.min(measure(c.rom, rs, 800, SANS, -4), 560);
  for (const l of [lm, la].filter(Boolean)) speaker(t, Math.min(880 + wr + 70, 1500), 300, l.t0, l.t0 + l.dur);
  // in print: the real glyph, set in Noto Sans KR on a blue square
  const pp = back(seg(t, tn + SD * N, tn + SD * N + .5)); if (pp > 0) { const s = 200 * pp; rect(1600 + (200 - s), 170, s, s, P.blue);
    if (pp > .9) text(c.ch, 1700, 272, { size: 150, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); rise('IN PRINT', 1600, 410, { size: 22, weight: 700, track: 6 }, seg(t, tn + SD * N + .3, tn + SD * N + .7)); }
  // with ㅏ: the syllable, built when the native speaker says it
  const sa = lm.t0 - .9, sp = seg(t, sa, sa + .4);
  if (sp > 0) { rise('WITH ㅏ', 880, 588, { size: 22, weight: 700, track: 5, fam: MIX }, sp);
    const h = hlOf(t, lm) || hlOf(t, la); if (h > 0) rect(866, 606, 228, 228 * eo(h), P.yel);
    rect(880, 620, 200, 200, P.paper); cell(880, 620, 200, P.grey, false); syl(c.ch, 'ㅏ', 880, 620, 200, t, sa);
    rise(`${c.syl}  ${c.sr}`, 880, 900, { size: 50, weight: 700, fam: MIX }, seg(t, lm.t0, lm.t0 + .4));
    if (c.air) for (const l of [lm, la]) puff(t, 1092, 720, l.t0 + l.dur * .3, l.t0 + l.dur, 90); }
  // where the shape comes from, or which letter it grows out of
  const ep = seg(t, tt + .2, tt + .6);
  if (ep > 0) {
    if (c.organ) { rise('ITS SHAPE', 1210, 640, { size: 22, weight: 700, track: 5, col: P.grey }, ep); rise(c.organ, 1210, 684, { size: 30, weight: 700, track: 2 }, seg(t, tt + .4, tt + .8)); }
    else if (c.base != null) { const b = CON[c.base], x0 = 1200, y0 = 640;
      rise('ONE MORE STROKE', x0, y0 - 16, { size: 22, weight: 700, track: 5, col: P.grey }, ep);
      cons(b.ch, x0, y0, 90, { mono: P.ink, grow: eo(ep) }); plus(x0 + 122, y0 + 45, 30, P.ink, seg(t, tt + .4, tt + .8));
      rect(x0 + 152, y0 + 39, 40 * eo(seg(t, tt + .6, tt + 1)), 12, P.red); equals(x0 + 222, y0 + 45, 28, P.ink, seg(t, tt + .8, tt + 1.2));
      cons(c.ch, x0 + 252, y0, 90, { grow: eo(seg(t, tt + 1, tt + 1.6)) });
      text(`${b.rn} → ${c.rn}`, x0, y0 + 136, { size: 28, weight: 600, track: 1 }); }
    else if (c.note) rise(c.note, 1210, 684, { size: 28, weight: 700, track: 2, fam: MIX }, seg(t, tt + .4, tt + .8));
  }
  // listening and repeating
  const pauses = [[lm.t0 + lm.dur + .15, la.t0 - .1]]; const nx = nextAfter(la); pauses.push([la.t0 + la.dur + .15, nx.t0 - .15]);
  for (const [a, b] of pauses) countdown(t, 1690, 680, 78, a, b);
  progress(t, i, tn - .5);
}
function whip(t, tb, drawOld, drawNew) {
  const p = eio(seg(t, tb - .35, tb + .35));
  if (p <= 0) { drawOld(); return; } if (p >= 1) { drawNew(); return; }
  g.save(); g.translate(-W * p, 0); drawOld(); g.restore();
  g.save(); g.translate(W * (1 - p), 0); drawNew(); g.restore();
  for (let k = 0; k < 3; k++) { const y = 300 + k * 190, x = W * (1.2 - p * 1.6) + k * 140; rect(x, y, 700, 4, P.grey); }
}
function consSequence(t, idx) {
  const starts = idx.map(i => T0(['name', i]) - .55);
  let k = starts.findIndex((s, j) => t < (starts[j + 1] ?? 1e9) && t >= s - .35); if (k < 0) k = 0;
  const tb = starts[k + 1];
  if (tb != null && t > tb - .35) { whip(t, tb, () => consScreen(t, idx[k]), () => consScreen(t, idx[k + 1])); return; }
  consScreen(t, idx[k]);
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
// a row of syllables (recaps)
function sylRow(t, idx, x0, y0, s, gap, a, key) {
  idx.forEach((i, k) => { const x = x0 + k * (s + gap), c = CON[i], h = hlOf(t, LK([key, i]));
    if (t < a + k * .12) return;
    if (h > 0) rect(x - 14, y0 - 14, s + 28, (s + 28) * eo(h), P.yel);
    rect(x, y0, s, s, P.paper); cell(x, y0, s, P.grey, false); syl(c.ch, 'ㅏ', x, y0, s, t, a + k * .12);
    rise(c.syl, x + s / 2, y0 + s + 90, { size: 72, weight: 700, fam: KR, align: 'center' }, seg(t, a + .4 + k * .12, a + .8 + k * .12));
    rise(c.sr, x + s / 2, y0 + s + 150, { size: 44, weight: 800, align: 'center', col: h > .3 ? P.red : P.ink }, seg(t, a + .5 + k * .12, a + .9 + k * .12)); });
}

// =====================================================================================
// SCENE 1 · WELCOME
// =====================================================================================
const L1 = sceneLines(1);
function scene1(t) {
  const out = L1[L1.length - 1].t0 + .6, L = n => L1[n].t0;
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  rise('LESSON 3', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('2', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  const th = T0('hangul'), hp = back(seg(t, th + 1.2, th + 1.7)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 170 * hp, 104, P.yel);
  rise('자음', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, th + 1.4, th + 2), seg(t, out + .2, out + .7));
  rise('= CONSONANTS', 340, 768, { size: 50, weight: 300, track: 6 }, seg(t, th + 1.7, th + 2.2), seg(t, out + .2, out + .7));
  // right page: last lesson's vowels, then the fourteen consonants, then the first syllables, then the pencil
  wipe(t, 3.0, L(2) - .3, 1060, 150, 800, 680, () => {
    const vs = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ', 'ㅑ', 'ㅕ', 'ㅛ', 'ㅠ'];
    vs.forEach((v, i) => { const x = 1110 + (i % 5) * 150, y = 210 + ((i / 5) | 0) * 200, s = 120, a = 3.3 + i * .15;
      cell(x, y, s, P.tint, false); vowel(v, x + 14, y + 14, s - 28, { ...buildAt(t, a, v), mono: t > L(1) + 1.5 ? P.grey : null }); });
    rise('LESSON 2 · 10 VOWELS', 1110, 650, { size: 26, weight: 700, track: 6 }, seg(t, L(1), L(1) + .5));
    const ck = eio(seg(t, L(1) + .6, L(1) + 1.2)); if (ck > 0) line([[1500, 630], [1520, 650], [1560, 600]].map((p, j) => j ? [lerp(1500, p[0], ck), lerp(630, p[1], ck)] : p), P.red, 8);
  });
  wipe(t, L(2) - .3, L(3) - .3, 1060, 150, 820, 700, () => {
    CON.forEach((c, i) => { const x = 1090 + (i % 7) * 112, y = 230 + ((i / 7) | 0) * 160, s = 92, a = L(2) + .3 + i * .18;
      if (t > a) { cell(x, y, s, P.tint, false); cons(c.ch, x + 10, y + 10, s - 20, buildC(t, a, c.ch, .15)); } });
    rise('14 BASIC CONSONANTS', 1090, 620, { size: 26, weight: 700, track: 6, col: P.red }, seg(t, L(2) + 1, L(2) + 1.5));
  });
  wipe(t, L(3) - .3, L(4) - .3, 1060, 150, 820, 700, () => {
    [0, 1, 2].forEach((i, k) => { const x = 1100 + k * 250, y = 260, s = 210, a = L(3) + 1.2 + k * .5, c = CON[i];
      if (t > a) { rect(x, y, s, s, P.paper); cell(x, y, s, P.grey, false); syl(c.ch, 'ㅏ', x, y, s, t, a); }
      rise(c.syl, x + s / 2, y + s + 100, { size: 80, weight: 700, fam: KR, align: 'center' }, seg(t, a + .6, a + 1));
      rise(c.sr, x + s / 2, y + s + 160, { size: 44, weight: 800, align: 'center', col: P.red }, seg(t, a + .7, a + 1.1)); });
  });
  wipe(t, L(4) - .3, out, 1060, 120, 820, 760, () => {
    const a = L(4) + .2; rect(1120, 170, 560, 600, P.paper); cell(1120, 170, 560, P.grey);
    const gr = clamp((t - a - .4) / 1.6); cons('ㄱ', 1176, 226, 448, { grow: gr, mono: P.ink });
    const [u, v] = polyAt(CG['ㄱ'][0].p, gr), px = 1176 + u * 448, py = 226 + v * 448;
    g.save(); g.translate(px, py); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE EACH LETTER AS YOU HEAR IT', 1120, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
}

// =====================================================================================
// SCENE 2 · PICTURES OF YOUR MOUTH
// =====================================================================================
const BASES = [0, 1, 4, 6, 7];
// the mouth seen from the side, facing left: lips, teeth, the roof of the mouth curving down into the throat; the tongue is red
function profile(t, a, mode) {
  const op = eo(seg(t, a, a + .5));
  rect(940, 260, 760 * op, 520, P.tint);
  line([[1010, 330], [1450, 300], [1600, 350], [1650, 470], [1650, 780]].map(p => [p[0], lerp(780, p[1], op)]), P.ink, 14);
  line([[1010, 700], [1420, 720], [1560, 780]], P.ink, 14);
  rect(990, 330, 34, 56 * op, P.paper); rect(990, 644, 34, 56 * op, P.paper);
  g.fillStyle = P.yel; g.beginPath(); g.roundRect(944, 290, 52, 110 * op, 26); g.fill(); g.beginPath(); g.roundRect(944, 630, 52, 110 * op, 26); g.fill();
  const gr = clamp((t - a - .6) / 1.4);
  const pts = mode === 'g' ? [[1250, 352], [1585, 352], [1585, 700]] : [[1060, 372], [1060, 640], [1480, 640]];
  if (gr > 0) { const q = polyPart(pts, gr); line([[1040, 690], [1480, 690]], P.grey, 50); g.strokeStyle = P.red; g.lineWidth = 56; g.lineCap = 'square'; g.lineJoin = 'miter';
    g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  const hp = seg(t, a + 2.1, a + 2.5); if (hp > 0) { const [hx, hy] = mode === 'g' ? [1420, 300] : [1060, 330]; disc(hx, hy, 22 * back(hp), P.ink); }
}
function baseScreen(t, k, a) {
  const c = CON[BASES[k]], CX = 150, CY = 200, CS = 560;
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  cons(c.ch, CX + CS * .1, CY + CS * .1, CS * .8, buildC(t, a + .6, c.ch, 1.4 / CG[c.ch].length));
  rise(c.rn.toUpperCase(), CX, CY - 30, { size: 34, weight: 800, track: 6 }, seg(t, a, a + .4));
  rise(c.name, CX + measure(c.rn.toUpperCase(), 34, 800, SANS, 6) + 24, CY - 30, { size: 34, weight: 700, fam: KR, col: P.red }, seg(t, a + .1, a + .5));
  if (k < 2) profile(t, a, k ? 'n' : 'g');
  else if (k === 2) {   // the mouth from the front: lips round a square opening
    const p = back(seg(t, a, a + .5)); if (p > 0) { g.save(); g.translate(1320, 500); g.scale(p, p);
      g.fillStyle = P.yel; g.beginPath(); g.roundRect(-300, -200, 600, 400, 120); g.fill(); rect(-190, -110, 380, 220, P.ink); g.restore(); }
    cons('ㅁ', 1320 - 210, 500 - 210, 420, { grow: clamp((t - a - .6) / 1.4), mono: P.red, th: 30, reg: [-.02, .18, 1.04, .64] });
  } else if (k === 3) {   // a tooth
    const p = back(seg(t, a, a + .5)); if (p > 0) { g.save(); g.translate(1320, 500); g.scale(p, p);
      poly([[-170, 200], [-190, -40], [0, -230], [190, -40], [170, 200], [60, 200], [0, 120], [-60, 200]], P.paper);
      line([[-170, 200], [-190, -40], [0, -230], [190, -40], [170, 200], [60, 200], [0, 120], [-60, 200], [-170, 200]], P.ink, 10); g.restore(); }
    cons('ㅅ', 1320 - 180, 500 - 200, 360, { grow: clamp((t - a - .6) / 1.4), mono: P.red, th: 30 });
  } else {   // the throat: a round opening
    const p = back(seg(t, a, a + .5)); disc(1320, 500, 250 * p, P.tint); disc(1320, 500, 150 * p, P.ink);
    const gr = clamp((t - a - .6) / 1.4); if (gr > 0) { g.strokeStyle = P.blue; g.lineWidth = 34; g.beginPath(); g.arc(1320, 500, 168, -Math.PI / 2, -Math.PI / 2 + TAU * gr); g.stroke(); }
  }
  rise(c.organ, 940, 880, { size: 52, weight: 800, track: 2 }, seg(t, a + .5, a + 1));
}
const FAM = [['ㄱ', 'ㅋ'], ['ㄴ', 'ㄷ', 'ㅌ'], ['ㅁ', 'ㅂ', 'ㅍ'], ['ㅅ', 'ㅈ', 'ㅊ'], ['ㅇ', 'ㅎ']];
const FAMLAB = ['TONGUE BACK', 'TONGUE TIP', 'MOUTH', 'TOOTH', 'THROAT'];
function scene2(t) {
  const s = SC(2), tp = T0('pictures'), tb = [0, 1, 2, 3, 4].map(k => T0(['base', k])), ta = T0('add'), tf = T0('families'), to = T0('order'), tw = T0('withA'), out = s.t1 - .5;
  wipe(t, tp - .3, tb[0] - .3, 0, 100, W, 820, () => {
    BASES.forEach((i, k) => { const x = 290 + k * 280, y = 330, S = 220, a = tp + .4 + k * .3, c = CON[i];
      cell(x, y, S, P.grey, false); cons(c.ch, x + 26, y + 26, S - 52, buildC(t, a, c.ch, .2));
      rise(FAMLAB[k], x + S / 2, y + S + 70, { size: 26, weight: 700, track: 4, align: 'center' }, seg(t, a + .5, a + .9)); });
    rise('FIVE PICTURES', 290, 260, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tp + .2, tp + .6));
  });
  for (let k = 0; k < 5; k++) wipe(t, tb[k] - .3, (k < 4 ? tb[k + 1] : ta) - .3, 0, 100, W, 860, () => baseScreen(t, k, tb[k]));
  // families: add a stroke, the sound gets stronger
  wipe(t, ta - .3, to - .3, 0, 60, W, 900, () => {
    rise('ADD A STROKE  →  A STRONGER SOUND', 500, 150, { size: 30, weight: 800, track: 4 }, seg(t, ta, ta + .5));
    FAM.forEach((row, r) => { const y = 180 + r * 140, a = r === 0 ? ta + .4 : tf + .2 + (r - 1) * .45;
      rise(FAMLAB[r], 160, y + 76, { size: 26, weight: 700, track: 4, col: P.grey }, seg(t, a, a + .4));
      row.forEach((ch, j) => { const x = 500 + j * 240, aa = a + j * .35; if (t < aa) return;
        if (j === 0) rect(x - 8, y - 8, 136, 136, P.yel); rect(x, y, 120, 120, P.paper); cell(x, y, 120, P.grey, false);
        cons(ch, x + 14, y + 14, 92, buildC(t, aa, ch, .14));
        if (j > 0) arrow(x - 90, y + 60, x - 30, y + 60, P.ink, eio(seg(t, aa - .2, aa + .1))); }); });
    const ra = tf + 2.4; if (t > ra) { const x = 1340, y = 348; cell(x, y, 120, P.grey, false); cons('ㄹ', x + 14, y + 14, 92, { ...buildC(t, ra, 'ㄹ', .14), mono: P.grey });
      rise('+ ㄹ, THE ODD ONE', x + 150, y + 76, { size: 26, weight: 700, track: 3, fam: MIX, col: P.grey }, seg(t, ra + .3, ra + .7)); }
  });
  // stroke order, shown on ㄹ
  wipe(t, to - .3, tw - .3, 0, 60, W, 900, () => {
    const CX = 200, CY = 180, CS = 600, a = to + .4;
    rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
    cons('ㄹ', CX + 60, CY + 60, CS - 120, buildC(t, a, 'ㄹ', 1.0)); strokeNums('ㄹ', CX + 60, CY + 60, CS - 120, seg(t, a, a + .4));
    rise('TOP → BOTTOM', 940, 420, { size: 80, weight: 800, track: -1 }, seg(t, a + .3, a + .8));
    rise('LEFT → RIGHT', 940, 530, { size: 80, weight: 800, track: -1, col: P.red }, seg(t, a + 1.2, a + 1.7));
    rise('ㄹ IS WRITTEN IN THREE STROKES', 946, 610, { size: 28, weight: 700, track: 3, fam: MIX }, seg(t, a + 2, a + 2.5));
  });
  // a consonant needs a vowel: ㄱ + ㅏ = 가
  wipe(t, tw - .3, out, 0, 60, W, 900, () => {
    const y = 260, S = 300, a = tw + .3;
    cell(160, y, S, P.grey); cons('ㄱ', 190, y + 30, S - 60, buildC(t, a, 'ㄱ', .5));
    plus(570, y + S / 2, 90, P.ink, seg(t, a + .4, a + .8));
    cell(680, y, S, P.grey); vowel('ㅏ', 710, y + 30, S - 60, buildAt(t, a + .6, 'ㅏ'));
    equals(1090, y + S / 2, 90, P.red, seg(t, a + 1.6, a + 2));
    if (t > a + 1.9) { rect(1200, y, S, S, P.yel); syl('ㄱ', 'ㅏ', 1200, y, S, t, a + 1.9); }
    rise('가 = GA', 1200, y + S + 120, { size: 70, weight: 700, fam: MIX }, seg(t, a + 3, a + 3.5));
    rise('EVERY CONSONANT, SAID WITH ㅏ', 160, y - 60, { size: 28, weight: 700, track: 4, fam: MIX, col: P.red }, seg(t, a + 3.4, a + 3.9));
  });
}

// =====================================================================================
// SCENE 3 / 4 · the consonants
// =====================================================================================
function scene3(t) {
  const tAll = T0('all7') - .4;
  stage(t, -1e9, tAll, () => consSequence(t, [0, 1, 2, 3, 4, 5, 6]));
  stage(t, tAll, 1e9, () => { rise('ALL SEVEN, WITH ㅏ', 140, 190, { size: 30, weight: 800, track: 5, fam: MIX, col: P.red }, seg(t, tAll, tAll + .5));
    sylRow(t, [0, 1, 2, 3, 4, 5, 6], 140, 260, 200, 41, tAll + .1, 'all7'); });
}
function puffScreen(t, a) {
  const y = 220, S = 420;
  cell(220, y, S, P.grey); cons('ㄱ', 262, y + 42, S - 84, { plain: true });
  rise('ㄱ  G / K  · SOFT', 220, y + S + 90, { size: 50, weight: 700, fam: MIX }, seg(t, a, a + .5));
  arrow(720, y + S / 2, 900, y + S / 2, P.ink, eio(seg(t, a + .5, a + 1)));
  cell(980, y, S, P.grey); cons('ㅋ', 1022, y + 42, S - 84, { grow: .5 + .5 * clamp((t - a - 1) / .6) });
  rise('ㅋ  K  · STRONG + AIR', 980, y + S + 90, { size: 50, weight: 700, fam: MIX, col: P.red }, seg(t, a + 1.4, a + 1.9));
  for (let k = 0; k < 3; k++) puff(t, 1440, y + S / 2 - 40 + k * 40, a + 1.6 + k * .5, a + 2.4 + k * .5, 220);
}
function pairsScreen(t, tp, th) {
  const PR = [[0, 10], [2, 11], [5, 12], [8, 9]];
  rise('SOFT  →  STRONG, WITH AIR', 160, 150, { size: 30, weight: 800, track: 4 }, seg(t, tp, tp + .5));
  PR.forEach(([a, b], k) => { const x = 160 + (k % 2) * 600, y = 210 + ((k / 2) | 0) * 380, l = LK(['pair', a]), ap = tp + .3 + k * .25; if (t < ap) return;
    const h1 = l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur * .45, l.t0 + l.dur * .45 + .2))) : 0;
    const h2 = l ? eo(seg(t, l.t0 + l.dur * .45, l.t0 + l.dur * .45 + .2)) * (1 - eio(seg(t, l.t0 + l.dur + .3, l.t0 + l.dur + .6))) : 0;
    [[a, h1, 0], [b, h2, 1]].forEach(([i, h, j]) => { const xx = x + j * 240, S = 200;
      if (h > 0) rect(xx - 12, y - 12, S + 24, (S + 24) * h, P.yel);
      rect(xx, y, S, S, P.paper); cell(xx, y, S, P.grey, false); syl(CON[i].ch, 'ㅏ', xx, y, S, t, ap + j * .3);
      rise(`${CON[i].syl} ${CON[i].sr}`, xx, y + S + 70, { size: 48, weight: 700, fam: MIX, col: j ? P.red : P.ink }, seg(t, ap + .4 + j * .2, ap + .8 + j * .2)); });
    if (l) puff(t, x + 450, y + 100, l.t0 + l.dur * .5, l.t0 + l.dur, 70); });
  // the hand test
  const hp = back(seg(t, th, th + .5)); if (hp <= 0) return;
  g.save(); g.translate(1560, 480); g.scale(hp, hp);
  disc(-180, 0, 70, P.ink); rect(-215, -12, 70, 24, P.red);
  rect(40, -120, 140, 220, P.yel); for (let f = 0; f < 4; f++) { g.fillStyle = P.yel; g.beginPath(); g.roundRect(40 + f * 36, -230, 30, 120, 15); g.fill(); }
  g.fillStyle = P.yel; g.beginPath(); g.roundRect(-10, -40, 60, 30, 15); g.fill(); g.restore();
  for (let k = 0; k < 3; k++) { const a = th + .6 + k * 1.1; puff(t, 1420, 480, a, a + .6, 160); }
  rise('FEEL THE AIR', 1380, 720, { size: 36, weight: 800, track: 5, col: P.red }, seg(t, th + .4, th + .9));
}
function scene4(t) {
  const tP = T0('puff'), t9 = T0(['name', 9]) - .55, tPr = T0('pairs') - .3, tH = T0('hand');
  stage(t, -1e9, tP - .1, () => consSequence(t, [7, 8]));
  stage(t, tP - .1, t9 + .35, () => puffScreen(t, tP + .2));
  stage(t, t9 + .35, tPr, () => consSequence(t, [9, 10, 11, 12, 13]));
  stage(t, tPr, 1e9, () => pairsScreen(t, tPr + .2, tH));
}

// =====================================================================================
// SCENE 5 · building syllables, reading words
// =====================================================================================
function scene5(t) {
  const s = SC(5), tb = T0('build'), te = T0('eg'), tf = T0('flat'), tr = T0('read'), tw = T0('words');
  wipe(t, tb - .3, te - .4, 100, 100, 1720, 800, () => {
    const bp = back(seg(t, tb, tb + .5)); rect(220, 200, 520 * bp, 520 * bp, P.yel);
    if (bp > .9) { line([[480, 220], [480, 700]], P.ink, 2, [12, 10]); rise('CONSONANT', 240, 760, { size: 24, weight: 700, track: 5 }, seg(t, tb + .5, tb + .9)); rise('VOWEL', 500, 760, { size: 24, weight: 700, track: 5 }, seg(t, tb + .7, tb + 1.1));
      cons('ㄱ', 250, 340, 200, { ...buildC(t, tb + 1.4, 'ㄱ', .4), plain: true }); vowel('ㅏ', 520, 240, 200, buildAt(t, tb + 2, 'ㅏ')); }
    rise('SYLLABLE BLOCK', 860, 300, { size: 80, weight: 800, track: -2 }, seg(t, tb + .3, tb + .8));
    rise('consonant first, then the vowel', 866, 360, { size: 40, weight: 500 }, seg(t, tb + .6, tb + 1.1));
  });
  const eqScreen = (a, ch, v, sy, rom, lk) => {
    const y = 230, S = 300, flat = isFlat(v);
    cell(160, y, S, P.grey); cons(ch, 190, y + 30, S - 60, buildC(t, a, ch, .3));
    plus(570, y + S / 2, 90, P.ink, seg(t, a + .3, a + .6));
    cell(680, y, S, P.grey); vowel(v, 710, y + 30, S - 60, buildAt(t, a + .4, v));
    equals(1090, y + S / 2, 90, P.red, seg(t, a + 1.1, a + 1.4));
    if (t > a + 1.4) { rect(1200, y, S, S, P.yel); syl(ch, v, 1200, y, S, t, a + 1.4); }
    const pr = back(seg(t, a + 2.0, a + 2.4)); if (pr > 0) { rect(1560, y + S - 150 * pr, 150, 150 * pr, P.blue); if (pr > .9) text(sy, 1635, y + S - 72, { size: 110, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); }
    rise(`${sy} = ${rom}`, 1200, y + S + 120, { size: 70, weight: 700, fam: MIX }, seg(t, a + 2.1, a + 2.5));
    rise(flat ? 'FLAT VOWEL: CONSONANT ON TOP' : 'STANDING VOWEL: CONSONANT ON THE LEFT', 160, y + S + 120, { size: 28, weight: 700, track: 3 }, seg(t, a + 1.7, a + 2.1));
    if (lk) speaker(t, 1600, y + S + 96, lk.t0, lk.t0 + lk.dur);
  };
  wipe(t, te - .4, tf - .4, 100, 100, 1720, 800, () => eqScreen(te, 'ㄱ', 'ㅏ', '가', 'GA', LKS('eg').find(l => l.voice === 'ko')));
  wipe(t, tf - .4, tr - .4, 100, 100, 1720, 800, () => eqScreen(tf, 'ㄴ', 'ㅜ', '누', 'NU', LKS('flat').find(l => l.voice === 'ko')));
  const SY = [['도', 'do', 'ㄷ', 'ㅗ'], ['머', 'meo', 'ㅁ', 'ㅓ'], ['수', 'su', 'ㅅ', 'ㅜ'], ['히', 'hi', 'ㅎ', 'ㅣ'], ['코', 'ko', 'ㅋ', 'ㅗ']];
  wipe(t, tr - .4, tw - .4, 100, 100, 1720, 800, () => {
    SY.forEach(([sy, rom, ch, v], k) => { const l = LK(['syl', sy]), x = 190 + k * 320, y = 240, S = 250, a = k === 0 ? tr + .3 : l.t0 - 2.4;
      const h = hlOf(t, l); if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * h, P.yel);
      if (t > a) { rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); syl(ch, v, x, y, S, t, a); }
      rise(sy, x + S / 2, y + S + 110, { size: 90, weight: 700, fam: KR, align: 'center' }, seg(t, a + 1, a + 1.4));
      rise(rom.toUpperCase(), x + S / 2, y + S + 180, { size: 50, weight: 800, align: 'center', col: P.red }, seg(t, l.t0, l.t0 + .3));
      if (k > 0) countdown(t, x + S - 6, y - 6, 36, a + .3, l.t0 - .1, ''); });
    rise('READ IT FIRST, THEN LISTEN', 190, 170, { size: 26, weight: 700, track: 5 }, seg(t, tr + .4, tr + .9));
  });
  const W3 = [['나무', 'namu', 'tree', [['ㄴ', 'ㅏ'], ['ㅁ', 'ㅜ']]], ['바다', 'bada', 'sea', [['ㅂ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['모자', 'moja', 'hat', [['ㅁ', 'ㅗ'], ['ㅈ', 'ㅏ']]]];
  wipe(t, tw - .4, s.t1 - .4, 100, 100, 1720, 800, () => {
    rise('REAL KOREAN WORDS', 190, 190, { size: 26, weight: 700, track: 5, col: P.red }, seg(t, tw, tw + .5));
    W3.forEach(([w, rom, mean, bl], k) => { const kl = LK(['word', w]), a = tw + .5 + k * .6, x = 190 + k * 540, y = 250, S = 200;
      const h = hlOf(t, kl); if (h > 0) rect(x - 14, y - 14, 2 * S + 28 + 20, (S + 28) * h, P.yel);
      bl.forEach(([ch, v], j) => { if (t > a + j * .3) { rect(x + j * (S + 20), y, S, S, P.paper); cell(x + j * (S + 20), y, S, P.grey, false); syl(ch, v, x + j * (S + 20), y, S, t, a + j * .3); } });
      rise(w, x, y + S + 110, { size: 84, weight: 700, fam: KR }, seg(t, a + .8, a + 1.2));
      rise(rom, x + measure(w, 84, 700, KR) + 24, y + S + 110, { size: 44, weight: 500, col: P.grey }, seg(t, a + 1, a + 1.4));
      rise(mean.toUpperCase(), x, y + S + 180, { size: 44, weight: 800, track: 2, col: P.blue }, seg(t, kl.t0 + kl.dur + .2, kl.t0 + kl.dur + .6)); });
  });
}

// =====================================================================================
// SCENE 6 · practice grid
// =====================================================================================
function scene6(t) {
  const s = SC(6), tr = T0('rules'), Qs = [...Array(14).keys()].map(i => LK(['quiz', i]));
  const S = 170, GX = 236, GY = 340, x0 = (W - (6 * GX + S)) / 2, y0 = 200;
  rise('SAY IT FIRST', x0, 130, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', x0 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 130, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  for (let i = 0; i < 14; i++) {
    const x = x0 + (i % 7) * GX, y = y0 + ((i / 7) | 0) * GY, l = Qs[i], a = s.t0 + 4 + i * .1, on = seg(t, l.t0 - l.lead, l.t0 - l.lead + .3), off = seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7);
    const h = eo(on) * (1 - eio(off));
    if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * h, P.yel);
    if (t > a) { rect(x, y, S, S, P.paper); cell(x, y, S, P.grey); syl(CON[i].ch, 'ㅏ', x, y, S, t, a); }
    rise(CON[i].sr.toUpperCase(), x + S / 2, y + S + 62, { size: 46, weight: 800, align: 'center', col: t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 6, y + 6, 36, l.t0 - l.lead + .2, l.t0 - .1, '');
  }
}

// =====================================================================================
// SCENE 7 · mini quiz
// =====================================================================================
const QUIZ = [{ q: "Which consonant sounds like 'm'?", opts: [1, 4, 5, 7], ans: 1 }, { q: 'Which one is a strong k, with air?', opts: [0, 10, 11, 2], ans: 1 },
  { q: 'Which one is silent at the start?', opts: [13, 6, 7, 4], ans: 2 }];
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
        cons(CON[i].ch, x + 34, y + 34, S - 68, { grow: eo(ap), mono: rv > .5 && !ok ? P.tint : P.ink });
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
function scene8(t) {
  const s = SC(8), Ls = sceneLines(8), tn = T0('next'), a = s.t0 + 2.6;
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('14', 120, 640, { size: 460, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('BASIC CONSONANTS LEARNED', 140, 740, { size: 32, weight: 700, track: 6 }, seg(t, a + .4, a + .9));
    CON.forEach((c, i) => { const x = 820 + (i % 7) * 140, y = 170 + ((i / 7) | 0) * 170, aa = a + .3 + i * .1; cell(x, y, 120, P.tint, false); cons(c.ch, x + 14, y + 14, 92, buildC(t, aa, c.ch, .15)); });
    const pd = Ls[1].t0;
    'MTWTFSS'.split('').forEach((d, k) => { const p = back(seg(t, pd + .3 + k * .25, pd + .6 + k * .25)); rect(830 + k * 130, 600, 90, 90, P.tint); if (p > 0) disc(875 + k * 130, 645, 30 * p, P.red);
      rise(d, 875 + k * 130, 740, { size: 28, weight: 700, align: 'center', track: 3 }, seg(t, pd + k * .1, pd + .4 + k * .1)); });
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 4', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('TENSE CONSONANTS', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    'ㄲㄸㅃㅆㅉ'.split('').forEach((c, k) => { const p = back(seg(t, tn + .8 + k * .12, tn + 1.2 + k * .12)), x = 160 + k * 200, y = 430, S = 160 * p;
      rect(x + (160 - S) / 2, y + (160 - S) / 2, S, S, P.yel); if (p > .9) text(c, x + 80, y + 84, { size: 110, weight: 700, fam: KR, align: 'center', base: 'middle' }); });
    rise('DOUBLE LETTERS · A TIGHT, SHARP SOUND', 160, 700, { size: 26, weight: 700, track: 4 }, seg(t, tn + 2, tn + 2.5));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 430, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 488, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  CON.forEach((c, i) => cons(c.ch, 150 + i * 118, 150, 96, buildC(t, a + .2 + i * .08, c.ch, .12)));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 4 – TENSE CONSONANTS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 4 – TENSE CONSONANTS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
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
  for (let i = 0; i < 14; i++) { const tn = T0(['name', i]); ev.push({ t: tn - .9, type: 'swish' });
    CG[CON[i].ch].forEach((e, k) => ev.push({ t: tn + k * SD + .05, type: 'drop', i: k })); }
  for (let i = 0; i < 14; i++) { const l = LK(['quiz', i]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  for (let q = 0; q < 3; q++) ev.push({ t: LK(['ans', q]).t0, type: 'chime' });
  for (let k = 0; k < 5; k++) ev.push({ t: T0(['base', k]) + .6, type: 'drop', i: k });
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
