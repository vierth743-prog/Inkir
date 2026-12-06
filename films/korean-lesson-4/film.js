// "Learn Korean Alphabet | Hangul Part 3 – Tense Consonants" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Each consonant is drawn stroke by stroke in ink;
// in a tense consonant the second, doubled letter is red (the protagonist), the throat circle is blue. ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR', '600 40px NotoSansKR'].map(f => document.fonts.load(f,
  '한글ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉㅏㅓㅗㅜㅡㅣㅑㅕㅛㅠㅐㅔㅘ기역니은디귿리을미음비읍시옷이응지읒치읓키읔티읕피읖히읗쌍가나다라마바사아자차카타파하까따빠싸짜뼈꼬토끼리오저씨쓰된소리비교단어연습퀴즈다음시간에만요감사합니애와')));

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
const KO_TITLE = { 2: '된소리', 3: '된소리', 4: '비교', 5: '단어', 6: '연습', 7: '퀴즈', 8: '다음 시간에 만나요' };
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
    g.save(); g.translate(1650, lerp(250, 490, back(dp, 1.2))); g.scale(k, k); cons('ㄲ', -70, -70, 140, { mono: P.red, th: 22 }); g.restore(); }
  rise(String(n).padStart(2, '0'), 160, 600, { size: 360, weight: 800, col: P.blue, track: -8 }, seg(t, a + .1, a + .7), seg(t, b, b + .5));
  rise(s.title, 168, 760, { size: 70, weight: 300, track: 12 }, seg(t, a + .35, a + .95), seg(t, b + .05, b + .55));
  if (KO_TITLE[n]) rise(KO_TITLE[n], 172, 850, { size: 50, weight: 700, fam: KR, track: 4, col: P.red }, seg(t, a + .55, a + 1.15), seg(t, b + .1, b + .6));
  rise('LESSON 4 · HANGUL PART 3', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
}
// progress: five squares, learned ones in ink, the current one red
function progress(t, cur, a) {
  const p = seg(t, a, a + .5); if (p <= 0) return;
  for (let i = 0; i < 5; i++) { const k = back(seg(t, a + i * .05, a + .3 + i * .05)), s = 26 * k;
    rect(1560 + i * 40 + (26 - s) / 2, 70 + (26 - s) / 2, s, s, i < cur ? P.ink : i === cur ? P.red : P.tint); }
  rise(`TENSE ${String(cur + 1).padStart(2, '0')} / 05`, 1560, 136, { size: 22, weight: 700, track: 5 }, p);
}
// slide a whole screen in from the right at a, out to the left at b
function stage(t, a, b, fn) {
  if (t < a - .5 || t > b) return; const p = eio(seg(t, a - .5, a)), q = eio(seg(t, b - .5, b));
  g.save(); g.translate(W * (1 - p) - W * q, 0); fn(); g.restore();
}
const hlOf = (t, l) => l ? eo(seg(t, l.t0 - .15, l.t0 + .1)) * (1 - eio(seg(t, l.t0 + l.dur + .25, l.t0 + l.dur + .5))) : 0;
const koOf = (...k) => LKS(...k).find(l => l.voice === 'ko'), enOf = (...k) => LKS(...k).find(l => l.voice === 'en');
// the n-th of m parts of a clip (a set like 가, 카, 까 is said in three even parts)
const partHl = (t, l, j, m) => { if (!l) return 0; const a = l.t0 + l.dur * j / m, b = l.t0 + l.dur * (j + 1) / m;
  return eo(seg(t, a - .12, a + .05)) * (1 - eio(seg(t, j < m - 1 ? b : b + .4, (j < m - 1 ? b : b + .4) + .15))); };
// a syllable in a notebook cell, yellow behind it while highlighted
function sylCell(t, ch, v, x, y, S, a, h = 0) {
  if (h > 0) rect(x - 14, y - 14, S + 28, (S + 28) * eo(h), P.yel);
  if (t < a) return; rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); syl(ch, v, x, y, S, t, a);
}
// a consonant alone in a cell
function consCell(t, ch, x, y, S, a, o = {}) {
  if (t < a) return; if (o.h > 0) rect(x - 12, y - 12, S + 24, (S + 24) * eo(o.h), P.yel);
  rect(x, y, S, S, P.paper); cell(x, y, S, P.grey, false); cons(ch, x + S * .12, y + S * .12, S * .76, { ...buildC(t, a, ch, o.sd || .14), mono: o.mono, plain: o.plain });
}
// a word made of syllable blocks
function wordBlocks(t, bl, x, y, S, a, gap = 16) { bl.forEach(([ch, v], j) => sylCell(t, ch, v, x + j * (S + gap), y, S, a + j * .25)); }
// a throat drawn tight: two red bars squeezing in (tense, no air)
function tight(t, x, y, a, b, s = 1) {
  const p = eo(seg(t, a, a + .25)) * (1 - eio(seg(t, b, b + .4))); if (p <= 0) return;
  const d = lerp(60, 18, p) * s; rect(x - d - 16 * s, y - 50 * s, 16 * s, 100 * s, P.red); rect(x + d, y - 50 * s, 16 * s, 100 * s, P.red);
  line([[x - 90 * s, y - 70 * s], [x - d - 20 * s, y]], P.red, 4); line([[x + 90 * s, y - 70 * s], [x + d + 20 * s, y]], P.red, 4);
}

// =====================================================================================
// SCENE 1 · WELCOME (the hook first: 가, 카, 까)
// =====================================================================================
const L1 = sceneLines(1);
function scene1(t) {
  const out = L1[L1.length - 1].t0 + .6, L = n => L1[n].t0;
  cline(150, 300, 1000, 300, t, .2, out - .3); cline(150, 530, 1000, 530, t, .3, out - .25); cline(150, 655, 1000, 655, t, .4, out - .2);
  cline(150, 150, 150, 860, t, .1, out - .35);
  const ys = back(seg(t, .6, 1.1)) * (1 - eio(seg(t, out, out + .5))); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
  rise('LESSON 4', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, 1.2, 1.7), seg(t, out, out + .5));
  rise('LEARN THE KOREAN ALPHABET', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, 1.6, 2.2), seg(t, out + .05, out + .55));
  rise('HANGUL', 140, 522, { size: 200, weight: 800, track: -5 }, seg(t, 2.0, 2.7), seg(t, out + .1, out + .6));
  const wP = measure('PART ', 118, 300, SANS, 16);
  rise('PART', 152, 650, { size: 118, weight: 300, track: 16 }, seg(t, 2.6, 3.2), seg(t, out + .15, out + .65));
  rise('3', 152 + wP, 650, { size: 118, weight: 800, col: P.red }, seg(t, 2.9, 3.4), seg(t, out + .15, out + .65));
  const th = L(4), hp = back(seg(t, th + .4, th + .9)) * (1 - eio(seg(t, out, out + .4)));
  if (hp > 0) rect(146, 690, 240 * hp, 104, P.yel);
  rise('된소리', 160, 770, { size: 76, weight: 700, fam: KR, track: 4 }, seg(t, th + .6, th + 1.2), seg(t, out + .2, out + .7));
  rise('= TENSE CONSONANTS', 410, 768, { size: 50, weight: 300, track: 6 }, seg(t, th + .9, th + 1.4), seg(t, out + .2, out + .7));
  // right page: the three sounds, then lesson 3's consonants, then the five tense ones, then the goal, then the pencil
  const lh = LK('hook3');
  wipe(t, .4, L(3) - .3, 1060, 120, 820, 760, () => {
    ['ㄱ', 'ㅋ', 'ㄲ'].forEach((ch, k) => { const x = 1090 + k * 260, y = 260, S = 220;
      sylCell(t, ch, 'ㅏ', x, y, S, .8 + k * .3, partHl(t, lh, k, 3));
      rise(SYLA[ch], x + S / 2, y + S + 96, { size: 80, weight: 700, fam: KR, align: 'center' }, seg(t, lh.t0 + lh.dur * k / 3, lh.t0 + lh.dur * k / 3 + .3));
      rise(ROMA[ch].toUpperCase(), x + S / 2, y + S + 156, { size: 40, weight: 800, align: 'center', col: P.red }, seg(t, lh.t0 + lh.dur * k / 3, lh.t0 + lh.dur * k / 3 + .3));
      rise(KIND[k], x + S / 2, y - 30, { size: 24, weight: 700, track: 4, align: 'center', col: k === 2 ? P.red : P.ink }, seg(t, L(2) + .3 + k * .4, L(2) + .7 + k * .4)); });
    rise('THREE DIFFERENT SOUNDS', 1090, 720, { size: 30, weight: 800, track: 5 }, seg(t, L(2) + 2.4, L(2) + 2.9));
  });
  wipe(t, L(3) - .3, L(4) - .3, 1060, 150, 820, 700, () => {
    CON.forEach((c, i) => { const x = 1090 + (i % 7) * 112, y = 230 + ((i / 7) | 0) * 160, s = 92, a = L(3) + .3 + i * .12;
      if (t > a) { cell(x, y, s, P.tint, false); cons(c.ch, x + 10, y + 10, s - 20, { ...buildC(t, a, c.ch, .12), mono: t > L(3) + 3 ? P.grey : null }); } });
    rise('LESSON 3 · 14 BASIC CONSONANTS', 1090, 620, { size: 26, weight: 700, track: 6 }, seg(t, L(3) + 1, L(3) + 1.5));
    const ck = eio(seg(t, L(3) + 3, L(3) + 3.6)); if (ck > 0) line([[1640, 600], [1660, 620], [1700, 570]].map((p, j) => j ? [lerp(1640, p[0], ck), lerp(600, p[1], ck)] : p), P.red, 8);
  });
  wipe(t, L(4) - .3, L(5) - .3, 1060, 150, 820, 700, () => {
    DCON.forEach((c, i) => { const x = 1090 + i * 150, y = 300, s = 130, a = L(4) + .4 + i * .3;
      if (t > a) { rect(x, y, s, s, P.paper); cell(x, y, s, P.grey, false); cons(c.ch, x + 12, y + 12, s - 24, buildC(t, a, c.ch, .1)); } });
    rise('5 TENSE CONSONANTS', 1090, 540, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, L(4) + 2, L(4) + 2.5));
  });
  wipe(t, L(5) - .3, L(6) - .3, 1060, 150, 820, 700, () => {
    ['ㄱ', 'ㅋ', 'ㄲ'].forEach((ch, k) => sylCell(t, ch, 'ㅏ', 1100 + k * 190, 200, 160, L(5) + 1 + k * .4));
    rise('가 · 카 · 까', 1100, 480, { size: 56, weight: 700, fam: KR }, seg(t, L(5) + 2, L(5) + 2.4));
    wordBlocks(t, [['ㅇ', 'ㅏ'], ['ㅃ', 'ㅏ']], 1100, 540, 140, L(5) + 3.2);
    wordBlocks(t, [['ㅌ', 'ㅗ'], ['ㄲ', 'ㅣ']], 1440, 540, 140, L(5) + 3.8);
    rise('아빠', 1100, 770, { size: 50, weight: 700, fam: KR }, seg(t, L(5) + 4, L(5) + 4.4)); rise('토끼', 1440, 770, { size: 50, weight: 700, fam: KR }, seg(t, L(5) + 4.4, L(5) + 4.8));
  });
  wipe(t, L(6) - .3, out, 1060, 120, 820, 760, () => {
    const a = L(6) + .2; rect(1120, 170, 560, 600, P.paper); cell(1120, 170, 560, P.grey);
    const gr = clamp((t - a - .3) / 1.6); cons('ㄲ', 1176, 226, 448, { grow: gr, mono: P.ink });
    const N = CG['ㄲ'].length, k = Math.min(N - 1, Math.floor(gr * N)), f = clamp(gr * N - k), [u, v] = polyAt(CG['ㄲ'][k].p, f), px = 1176 + u * 448, py = 226 + v * 448;
    g.save(); g.translate(px, py); g.rotate(-.7); poly([[0, 0], [-16, -40], [16, -40]], P.ink); rect(-16, -260, 32, 220, P.yel); rect(-16, -300, 32, 40, P.red); g.restore();
    rise('WRITE EACH LETTER AS YOU HEAR IT', 1120, 830, { size: 26, weight: 700, track: 5 }, seg(t, a + .3, a + .8));
  });
}

// =====================================================================================
// SCENE 2 · SOFT, STRONG, TIGHT
// =====================================================================================
function kindsScreen(t, a) {
  rise('THREE KINDS OF SOUND', 200, 180, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
  [0, 1, 2].forEach(k => {
    const x = 200 + k * 540, y = 300, S = 280, le = enOf(['kind', k]), lk = koOf(['kind', k]), on = t > le.t0 - .2;
    const h = on ? eo(seg(t, le.t0 - .2, le.t0 + .1)) * (k < 2 ? 1 - eio(seg(t, enOf(['kind', k + 1]).t0 - .3, enOf(['kind', k + 1]).t0)) : 1) : 0;
    rise(KIND[k], x, y - 30, { size: 40, weight: 800, track: 4, col: k === 2 ? P.red : P.ink }, seg(t, a + .3 + k * .2, a + .7 + k * .2));
    sylCell(t, ['ㄱ', 'ㅋ', 'ㄲ'][k], 'ㅏ', x, y, S, le.t0, h);
    rise(['soft, relaxed', 'a strong puff of air', 'no air · a tight throat'][k], x, y + S + 80, { size: 34, weight: 500, col: P.blue }, seg(t, le.t0 + .5, le.t0 + 1));
    if (k < 2) puff(t, x + S + 20, y + S / 2, lk.t0, lk.t0 + lk.dur + (k ? .4 : 0), k ? 200 : 60);
    else tight(t, x + S / 2, y + S + 200, lk.t0 - .1, lk.t0 + lk.dur + .8, .8);
    if (k === 2 && t > le.t0 + 1.5) { rise('AIR: NONE', x, y + S + 140, { size: 26, weight: 700, track: 4, col: P.red }, seg(t, le.t0 + 1.5, le.t0 + 1.9)); }
    else if (k < 2) rise(k ? 'AIR: A LOT' : 'AIR: A LITTLE', x, y + S + 140, { size: 26, weight: 700, track: 4 }, seg(t, le.t0 + 1.2, le.t0 + 1.6));
  });
}
// the paper test: a face in profile, a strip of paper hanging in front of the lips
function paperScreen(t, a) {
  const op = back(seg(t, a, a + .5)); if (op <= 0) return;
  g.save(); g.translate(560, 520); g.scale(op, op);
  disc(0, 0, 230, P.tint); rect(150, 40, 110, 70, P.tint); disc(60, -40, 22, P.ink);
  g.fillStyle = P.yel; g.beginPath(); g.roundRect(210, 60, 60, 46, 20); g.fill(); g.restore();
  let ang = 0, cur = -1;
  for (let k = 0; k < 3; k++) { const l = koOf(['test', k]); if (t > enOf(['test', k]).t0 - .2) cur = k;
    const env = eo(seg(t, l.t0, l.t0 + .12)) * (1 - eio(seg(t, l.t0 + l.dur + .1, l.t0 + l.dur + .9)));
    ang += [.22, .8, .03][k] * env * (.85 + .15 * Math.sin(t * 23)); if (k < 2) puff(t, 850, 600, l.t0, l.t0 + l.dur, k ? 150 : 40); }
  const hx = 900, hy = 330; line([[hx - 80, hy], [hx + 80, hy]], P.ink, 8);
  g.save(); g.translate(hx, hy); g.rotate(-ang); rect(-36, 0, 72, 300 * eo(seg(t, a + .4, a + .9)), P.paper); line([[-36, 0], [-36, 300], [36, 300], [36, 0]].map(p => [p[0], p[1] * eo(seg(t, a + .4, a + .9))]), P.ink, 4); g.restore();
  rise('THE PAPER TEST', 1200, 260, { size: 40, weight: 800, track: 6 }, seg(t, a + .2, a + .7));
  [0, 1, 2].forEach(k => { const l = enOf(['test', k]), y = 400 + k * 150, on = t > l.t0 - .2;
    if (!on) return; const hl = k === cur;
    if (hl) rect(1186, y - 70, 560, 110, P.yel);
    text(SYLA[['ㄱ', 'ㅋ', 'ㄲ'][k]], 1210, y + 10, { size: 80, weight: 700, fam: KR });
    rise(['MOVES A LITTLE', 'FLIES!', 'HARDLY MOVES'][k], 1360, y, { size: 34, weight: 800, track: 3, col: k === 1 ? P.red : P.ink }, seg(t, l.t0 + .4, l.t0 + .8)); });
}
function eqDouble(t, a, base, dbl, label) {
  const y = 300, S = 280;
  consCell(t, base, 160, y, S, a, { sd: .3, plain: true }); plus(530, y + S / 2, 80, P.ink, seg(t, a + .4, a + .7));
  consCell(t, base, 640, y, S, a + .5, { sd: .3, plain: true }); equals(1010, y + S / 2, 80, P.red, seg(t, a + 1, a + 1.3));
  if (t > a + 1.3) { rect(1110, y - 10, S + 20, S + 20, P.yel); consCell(t, dbl, 1120, y, S, a + 1.3, { sd: .25 }); }
  rise(label, 160, y + S + 120, { size: 40, weight: 700, fam: MIX }, seg(t, a + 2, a + 2.5));
}
function scene2(t) {
  const s = SC(2), t3 = T0('three'), tp = T0('paper'), tw = T0('write'), td = T0('double5'), tss = T0('ssang'), ta = T0('withA'), out = s.t1 - .5;
  wipe(t, t3 - .3, tp - .3, 0, 60, W, 900, () => kindsScreen(t, t3));
  wipe(t, tp - .3, tw - .3, 0, 60, W, 900, () => paperScreen(t, tp));
  wipe(t, tw - .3, td - .3, 0, 60, W, 900, () => { eqDouble(t, tw + .3, 'ㄱ', 'ㄲ', 'WRITE IT TWICE, A LITTLE NARROWER');
    rise('ㄱ + ㄱ = ㄲ', 1120, 230, { size: 40, weight: 700, fam: MIX, col: P.red }, seg(t, tw + 2, tw + 2.4)); });
  wipe(t, td - .3, tss - .3, 0, 60, W, 900, () => {
    rise('ONLY FIVE CAN DOUBLE', 200, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, td, td + .5));
    DCON.forEach((c, k) => { const x = 200 + k * 320, a = td + .6 + k * .5, b = CON[c.base];
      consCell(t, b.ch, x, 240, 170, a, { plain: true });
      arrow(x + 85, 440, x + 85, 500, P.ink, eio(seg(t, a + .3, a + .6)));
      consCell(t, c.ch, x, 520, 170, a + .5);
      rise(b.name, x, 760, { size: 40, weight: 700, fam: KR }, seg(t, a, a + .4));
      rise(b.rn, x, 810, { size: 28, weight: 500, col: P.grey }, seg(t, a + .1, a + .5)); });
  });
  wipe(t, tss - .3, ta - .3, 0, 60, W, 900, () => {
    const p = back(seg(t, tss + .3, tss + .8)); if (p > 0) { rect(200, 220, 320 * p, 320 * p, P.red); if (p > .9) text('쌍', 360, 385, { size: 220, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); }
    rise('= TWIN', 600, 420, { size: 120, weight: 800, track: -2 }, seg(t, tss + 1, tss + 1.5));
    rise('SSANG', 606, 490, { size: 40, weight: 500, track: 8, col: P.grey }, seg(t, tss + 1.2, tss + 1.7));
    rise('쌍 + 기역 = 쌍기역', 200, 700, { size: 80, weight: 700, fam: KR }, seg(t, tss + 2.4, tss + 2.9));
    rise('ssang + giyeok = ssanggiyeok', 206, 780, { size: 40, weight: 500, col: P.blue }, seg(t, tss + 2.8, tss + 3.3));
  });
  wipe(t, ta - .3, out, 0, 60, W, 900, () => {
    const y = 260, S = 300, a = ta + .3;
    cell(160, y, S, P.grey); cons('ㄲ', 190, y + 30, S - 60, buildC(t, a, 'ㄲ', .2));
    plus(570, y + S / 2, 90, P.ink, seg(t, a + .4, a + .8));
    cell(680, y, S, P.grey); vowel('ㅏ', 710, y + 30, S - 60, buildAt(t, a + .6, 'ㅏ'));
    equals(1090, y + S / 2, 90, P.red, seg(t, a + 1.6, a + 2));
    if (t > a + 1.9) { rect(1200, y, S, S, P.yel); syl('ㄲ', 'ㅏ', 1200, y, S, t, a + 1.9); }
    rise('까 = KKA', 1200, y + S + 120, { size: 70, weight: 700, fam: MIX }, seg(t, a + 3, a + 3.5));
    rise('EVERY TENSE CONSONANT, SAID WITH ㅏ', 160, y - 60, { size: 28, weight: 700, track: 4, fam: MIX, col: P.red }, seg(t, a + 3.4, a + 3.9));
  });
}

// =====================================================================================
// SCENE 3 · the five tense consonants, one screen each
// =====================================================================================
function consScreen(t, i) {
  const c = DCON[i], b = CON[c.base], tn = T0(['name', i]), tt = T0(['tip', i]), lm = LK(['model', i]), la = LK(['again', i]), N = CG[c.ch].length;
  const CX = 150, CY = 160, CS = 600;
  const ys = back(seg(t, tn - .6, tn - .2)); if (ys > 0) rect(CX - 50, CY - 50, 230 * ys, 230 * ys, P.yel);
  rect(CX, CY, CS, CS, P.paper); cell(CX, CY, CS, P.grey);
  rise(`TENSE CONSONANT ${String(i + 1).padStart(2, '0')}`, CX, CY - 24, { size: 26, weight: 700, track: 6 }, seg(t, tn - .5, tn - .1));
  cons(c.ch, CX + CS * .08, CY + CS * .1, CS * .84, buildC(t, tn, c.ch, .3));
  strokeNums(c.ch, CX + CS * .08, CY + CS * .1, CS * .84, seg(t, tn + .3 * N, tn + .3 * N + .4) * (1 - seg(t, tt + 3, tt + 3.4)));
  let rs = 180; const rw = measure(c.rom, rs, 800, SANS, -4); if (rw > 520) rs *= 520 / rw;
  rise(c.rom, 880, 360, { size: rs, weight: 800, track: -4 }, seg(t, tn + .2, tn + .7));
  rise(`${c.name}  ·  ${c.rn}`, 886, 452, { size: 46, weight: 600, fam: MIX }, seg(t, tn + .4, tn + .9));
  rise(c.like, 886, 516, { size: 36, weight: 500, col: P.blue }, seg(t, tt, tt + .5));
  const wr = Math.min(measure(c.rom, rs, 800, SANS, -4), 520);
  for (const l of [lm, la].filter(Boolean)) speaker(t, Math.min(880 + wr + 70, 1480), 300, l.t0, l.t0 + l.dur);
  const pp = back(seg(t, tn + .3 * N, tn + .3 * N + .5)); if (pp > 0) { const s = 200 * pp; rect(1600 + (200 - s), 170, s, s, P.blue);
    if (pp > .9) text(c.ch, 1700, 272, { size: 150, weight: 700, fam: KR, col: P.light, align: 'center', base: 'middle' }); rise('IN PRINT', 1600, 410, { size: 22, weight: 700, track: 6 }, seg(t, tn + .3 * N + .3, tn + .3 * N + .7)); }
  // with ㅏ
  const sa = lm.t0 - .9, sp = seg(t, sa, sa + .4);
  if (sp > 0) { rise('WITH ㅏ', 880, 588, { size: 22, weight: 700, track: 5, fam: MIX }, sp);
    const h = hlOf(t, lm) || hlOf(t, la); if (h > 0) rect(866, 606, 228, 228 * eo(h), P.yel);
    rect(880, 620, 200, 200, P.paper); cell(880, 620, 200, P.grey, false); syl(c.ch, 'ㅏ', 880, 620, 200, t, sa);
    rise(`${c.syl}  ${c.sr}`, 880, 900, { size: 50, weight: 700, fam: MIX }, seg(t, lm.t0, lm.t0 + .4));
    for (const l of [lm, la]) tight(t, 1180, 900, l.t0 + l.dur * .4, l.t0 + l.dur + .2, .5); }
  // two of the plain letter
  const ep = seg(t, tt + .2, tt + .6);
  if (ep > 0) { const x0 = 1200, y0 = 640;
    rise('TWO OF ' + b.name, x0, y0 - 16, { size: 22, weight: 700, track: 5, col: P.grey, fam: MIX }, ep);
    cons(b.ch, x0, y0, 90, { mono: P.ink, grow: eo(ep), plain: true }); plus(x0 + 122, y0 + 45, 30, P.ink, seg(t, tt + .4, tt + .8));
    cons(b.ch, x0 + 152, y0, 90, { mono: P.red, grow: eo(seg(t, tt + .6, tt + 1)) }); equals(x0 + 272, y0 + 45, 28, P.ink, seg(t, tt + .8, tt + 1.2));
    cons(c.ch, x0 + 302, y0, 90, { grow: eo(seg(t, tt + 1, tt + 1.6)) });
    text(`${b.rn} → ${c.rn}`, x0, y0 + 136, { size: 26, weight: 600, track: 1 }); }
  const pauses = [[lm.t0 + lm.dur + .15, la.t0 - .1]]; const nx = nextAfter(la); pauses.push([la.t0 + la.dur + .15, nx.t0 - .15]);
  for (const [a, bb] of pauses) countdown(t, 1690, 690, 72, a, bb);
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
function scene3(t) {
  const tAll = T0('all5') - .4;
  stage(t, -1e9, tAll, () => consSequence(t, [0, 1, 2, 3, 4]));
  stage(t, tAll, 1e9, () => { rise('ALL FIVE, WITH ㅏ', 200, 220, { size: 30, weight: 800, track: 5, fam: MIX, col: P.red }, seg(t, tAll, tAll + .5));
    DCON.forEach((c, k) => { const x = 200 + k * 320, y = 300, S = 260, a = tAll + .1 + k * .12, h = hlOf(t, LK(['all5', k]));
      sylCell(t, c.ch, 'ㅏ', x, y, S, a, h);
      rise(c.syl, x + S / 2, y + S + 100, { size: 80, weight: 700, fam: KR, align: 'center' }, seg(t, a + .4, a + .8));
      rise(c.sr.toUpperCase(), x + S / 2, y + S + 170, { size: 46, weight: 800, align: 'center', col: h > .3 ? P.red : P.ink }, seg(t, a + .5, a + .9)); }); });
}

// =====================================================================================
// SCENE 4 · plain, aspirated, tense side by side; one sound changes the meaning
// =====================================================================================
function triScreen(t, a) {
  const S = 120, X = [620, 900, 1180], y0 = 200, RH = 150;
  KIND.forEach((k, j) => rise(k, X[j] + S / 2, y0 - 40, { size: 26, weight: 800, track: 4, align: 'center', col: j === 2 ? P.red : P.ink }, seg(t, a + .2 + j * .15, a + .6 + j * .15)));
  FAM3.forEach((row, r) => {
    const l = koOf(['tri', r]), y = y0 + r * RH, on = t > a + .5 + r * .2, cur = l && t > l.t0 - .4 && t < (r < 4 ? koOf(['tri', r + 1]).t0 - .4 : 1e9);
    if (!on) return;
    if (cur) rect(220, y - 14, 1560, S + 28, P.tint);
    text(CON.find(c => c.ch === row[0]).name + ' family', 240, y + 76, { size: 34, weight: 600, fam: MIX });
    const parts = row.filter(Boolean).length; let j2 = 0;
    row.forEach((ch, j) => { const x = X[j];
      if (!ch) { line([[x + 30, y + S / 2], [x + S - 30, y + S / 2]], P.grey, 6); return; }
      const h = partHl(t, l, j2++, parts);
      sylCell(t, ch, 'ㅏ', x, y, S, a + .5 + r * .2 + j * .1, h);
      text(ROMA[ch], x + S + 18, y + 76, { size: 34, weight: 800, col: h > .3 ? P.red : P.grey }); });
    if (cur && l) { const nx = nextAfter(l); countdown(t, 1640, y + S / 2, 52, l.t0 + l.dur + .2, nx.t0 - .15, ''); }
  });
}
// a small picture for each meaning
function icon(kind, x, y, s, p) {
  if (p <= 0) return; const k = back(p); g.save(); g.translate(x, y); g.scale(k * s, k * s);
  if (kind === 'sleep') { disc(0, 0, 60, P.blue); disc(24, -14, 52, P.paper); text('z', 40, -40, { size: 40, weight: 800 }); text('z', 66, -70, { size: 30, weight: 800 }); }
  else if (kind === 'cold') { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); rect(-64, -6, 128, 12, P.blue); g.restore(); } disc(0, 0, 14, P.blue); }
  else if (kind === 'salty') { g.fillStyle = P.tint; g.beginPath(); g.roundRect(-40, -40, 80, 100, 16); g.fill(); rect(-44, -64, 88, 28, P.ink); for (let i = 0; i < 3; i++) disc(-20 + i * 20, -50, 5, P.paper); for (let i = 0; i < 5; i++) disc(-30 + i * 15, 80 + (i % 2) * 14, 5, P.ink); }
  else if (kind === 'buy') { rect(-50, -30, 100, 90, P.yel); line([[-26, -30], [-26, -60], [26, -60], [26, -30]], P.ink, 8); }
  else if (kind === 'cheap') { poly([[-60, -30], [30, -30], [60, 0], [30, 30], [-60, 30]], P.red); disc(32, 0, 8, P.paper); text('₩', -14, 14, { size: 40, weight: 800, col: P.light, align: 'center' }); }
  g.restore();
}
function meaningScreen(t, a) {
  rise('ONE SOUND CHANGES THE MEANING', 200, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a, a + .5));
  const MW = [['자다', 'jada', 'to sleep', 'sleep', [['ㅈ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['차다', 'chada', 'cold', 'cold', [['ㅊ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['짜다', 'jjada', 'salty', 'salty', [['ㅉ', 'ㅏ'], ['ㄷ', 'ㅏ']]],
    ['사다', 'sada', 'to buy', 'buy', [['ㅅ', 'ㅏ'], ['ㄷ', 'ㅏ']]], ['싸다', 'ssada', 'cheap', 'cheap', [['ㅆ', 'ㅏ'], ['ㄷ', 'ㅏ']]]];
  const second = t > koOf(['mw', '사다']).t0 - .6;
  const rows = second ? MW.slice(3) : MW.slice(0, 3);
  rows.forEach(([w, rom, mean, ic, bl], k) => {
    const lk = koOf(['mw', w]), le = enOf(['mw', w]), x = 200 + k * 560, y = 260, S = 180, a0 = lk.t0 - .5;
    if (t < a0) return; const h = hlOf(t, lk);
    if (h > 0) rect(x - 14, y - 14, 2 * S + 16 + 28, (S + 28) * eo(h), P.yel);
    wordBlocks(t, bl, x, y, S, a0);
    rise(w, x, y + S + 110, { size: 84, weight: 700, fam: KR }, seg(t, lk.t0, lk.t0 + .4));
    rise(rom, x + measure(w, 84, 700, KR) + 20, y + S + 110, { size: 40, weight: 500, col: P.grey }, seg(t, lk.t0 + .2, lk.t0 + .6));
    rise(mean.toUpperCase(), x, y + S + 180, { size: 44, weight: 800, track: 2, col: P.blue }, seg(t, le.t0 + .3, le.t0 + .7));
    icon(ic, x + 300, y + S + 330, 1, seg(t, le.t0 + .4, le.t0 + .9));
  });
}
function scene4(t) {
  const s = SC(4), tt = T0('triples'), tm = T0('meaning');
  wipe(t, tt - .3, tm - .3, 0, 60, W, 900, () => triScreen(t, tt));
  wipe(t, tm - .3, s.t1 - .4, 0, 60, W, 900, () => meaningScreen(t, tm));
}

// =====================================================================================
// SCENE 5 · real words: read first, then listen
// =====================================================================================
const WORDS = [['아빠', 'appa', 'dad', [['ㅇ', 'ㅏ'], ['ㅃ', 'ㅏ']]], ['오빠', 'oppa', 'older brother', [['ㅇ', 'ㅗ'], ['ㅃ', 'ㅏ']]], ['토끼', 'tokki', 'rabbit', [['ㅌ', 'ㅗ'], ['ㄲ', 'ㅣ']]],
  ['꼬리', 'kkori', 'tail', [['ㄲ', 'ㅗ'], ['ㄹ', 'ㅣ']]], ['가짜', 'gajja', 'fake', [['ㄱ', 'ㅏ'], ['ㅉ', 'ㅏ']]], ['아저씨', 'ajeossi', 'mister', [['ㅇ', 'ㅏ'], ['ㅈ', 'ㅓ'], ['ㅆ', 'ㅣ']]],
  ['꼬마', 'kkoma', 'little kid', [['ㄲ', 'ㅗ'], ['ㅁ', 'ㅏ']]], ['쓰다', 'sseuda', 'to write', [['ㅆ', 'ㅡ'], ['ㄷ', 'ㅏ']]], ['뼈', 'ppyeo', 'bone', [['ㅃ', 'ㅕ']]]];
function scene5(t) {
  const s = SC(5), tw = T0('words');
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
    rise(mean.toUpperCase(), x + 390 - (bl.length > 2 ? 0 : 0), y + 70, { size: 28, weight: 800, track: 2, col: P.blue, align: 'center' }, seg(t, le.t0, le.t0 + .4));
    countdown(t, x + 440, y + 140, 34, a + .2, lk.t0 - .1, '');
  });
}

// =====================================================================================
// SCENE 6 · practice grid: families in columns, the three kinds in rows
// =====================================================================================
function scene6(t) {
  const s = SC(6), tr = T0('rules'), Qs = [...Array(14).keys()].map(i => LK(['quiz', i]));
  const S = 150, GX = 290, GY = 230, x0 = 470, y0 = 190;
  rise('SAY IT FIRST', 160, 130, { size: 30, weight: 800, track: 4 }, seg(t, tr, tr + .5));
  rise('→ THEN LISTEN AND CHECK', 160 + measure('SAY IT FIRST', 30, 800, SANS, 4) + 20, 130, { size: 30, weight: 500, track: 4, col: P.red }, seg(t, tr + .4, tr + .9));
  KIND.forEach((k, r) => rise(k, 160, y0 + r * GY + 90, { size: 30, weight: 800, track: 3, col: r === 2 ? P.red : P.ink }, seg(t, tr + .5 + r * .2, tr + .9 + r * .2)));
  let i = 0;
  FAM3.forEach((row, c) => row.forEach((ch, r) => { if (!ch) return; const l = Qs[i++], x = x0 + c * GX, y = y0 + r * GY, a = s.t0 + 4 + (c * 3 + r) * .08;
    const h = eo(seg(t, l.t0 - l.lead, l.t0 - l.lead + .3)) * (1 - eio(seg(t, l.t0 + l.dur + .4, l.t0 + l.dur + .7)));
    sylCell(t, ch, 'ㅏ', x, y, S, a, h);
    rise(ROMA[ch].toUpperCase(), x + S + 14, y + S - 10, { size: 36, weight: 800, col: t < l.t0 + 1 ? P.red : P.ink }, seg(t, l.t0, l.t0 + .3));
    countdown(t, x + S + 4, y + 4, 30, l.t0 - l.lead + .2, l.t0 - .1, ''); }));
}

// =====================================================================================
// SCENE 7 · mini quiz: train your ears
// =====================================================================================
const QUIZ = [{ q: 'Which one did you hear?', opts: [['ㄷ', 'ㅏ'], ['ㅌ', 'ㅏ'], ['ㄸ', 'ㅏ']], ans: 2 }, { q: 'Which one is it?', opts: [['ㅂ', 'ㅏ'], ['ㅍ', 'ㅏ'], ['ㅃ', 'ㅏ']], ans: 1 },
  { q: "Which word means 'salty'?", words: ['자다', '차다', '짜다'], ans: 2 }, { q: "Which word means 'cheap'?", words: ['사다', '싸다', '자다'], ans: 1 }];
function scene7(t) {
  const s = SC(7);
  for (let q = 0; q < 4; q++) {
    const la = LK(['ask', q]), lp = LK(['play', q]), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4, Q7 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 300, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q7.q, 296, 270, { size: 72, weight: 800, track: -1 }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1250, 230, lp.t0, lp.t0 + lp.dur);
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const x = 300 + k * 420, y = 360, S = 260, ok = k === Q7.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, S + 32, (S + 32) * eo(rv), P.yel);
        rect(x, y, S, S, P.paper); cell(x, y, S, P.grey);
        const dim = rv > .5 && !ok;
        if (Q7.opts) syl(Q7.opts[k][0], Q7.opts[k][1], x, y, S, 1e9, -1e9, { mono: dim ? P.tint : null });
        else text(Q7.words[k], x + S / 2, y + S / 2 + 4, { size: 96, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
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
// SCENE 8 · ending, and the end screen
// =====================================================================================
const ALL19 = [...CON.map(c => c.ch), ...DCON.map(c => c.ch)];
function scene8(t) {
  const s = SC(8), Ls = sceneLines(8), tn = T0('next'), a = s.t0 + 2.6;
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('19', 120, 640, { size: 460, weight: 800, track: -16, col: P.blue }, seg(t, a + .1, a + .7));
    rise('CONSONANTS LEARNED', 140, 740, { size: 32, weight: 700, track: 6 }, seg(t, a + .4, a + .9));
    ALL19.forEach((ch, i) => { const x = 820 + (i % 7) * 140, y = 130 + ((i / 7) | 0) * 140, aa = a + .3 + i * .08, dbl = i >= 14;
      if (dbl) rect(x - 6, y - 6, 112, 112, P.yel); cell(x, y, 100, P.tint, false); cons(ch, x + 12, y + 12, 76, buildC(t, aa, ch, .1)); });
    const pd = Ls[1].t0;
    ['ㄱ', 'ㅋ', 'ㄲ'].forEach((ch, k) => sylCell(t, ch, 'ㅏ', 830 + k * 170, 590, 140, pd + .3 + k * .3));
    const pp = back(seg(t, pd + 1.6, pd + 2.1)); if (pp > 0) { g.save(); g.translate(1520, 660); g.scale(pp, pp); line([[-60, -90], [60, -90]], P.ink, 6); g.rotate(-.2); rect(-24, -90, 48, 170, P.paper); line([[-24, -90], [-24, 80], [24, 80], [24, -90]], P.ink, 3); g.restore(); }
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 5', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('COMPOUND VOWELS', 152, 340, { size: 110, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    ['애', '에', '와'].forEach((c, k) => { const p = back(seg(t, tn + .8 + k * .15, tn + 1.2 + k * .15)), x = 160 + k * 220, y = 430, S = 180 * p;
      rect(x + (180 - S) / 2, y + (180 - S) / 2, S, S, P.yel); if (p > .9) text(c, x + 90, y + 96, { size: 110, weight: 700, fam: KR, align: 'center', base: 'middle' }); });
    rise('ㅐ ㅔ ㅘ AND MORE · TWO VOWELS IN ONE', 160, 700, { size: 26, weight: 700, track: 4, fam: MIX }, seg(t, tn + 2, tn + 2.5));
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 430, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 488, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  DCON.forEach((c, i) => cons(c.ch, 150 + i * 160, 150, 120, buildC(t, a + .2 + i * .1, c.ch, .08)));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 5 – COMPOUND VOWELS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 5 – COMPOUND VOWELS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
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
  for (let i = 0; i < 5; i++) { const tn = T0(['name', i]); ev.push({ t: tn - .9, type: 'swish' });
    CG[DCON[i].ch].forEach((e, k) => ev.push({ t: tn + k * .3 + .05, type: 'drop', i: k })); }
  for (let i = 0; i < 14; i++) { const l = LK(['quiz', i]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  for (let q = 0; q < 4; q++) ev.push({ t: LK(['ans', q]).t0, type: 'chime' });
  for (const w of WORDS) { const l = LKS(['word', w[0]]).find(x => x.voice === 'ko'); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
