// "Learn Korean | Lesson 9 – Introduce Yourself in Korean (저는 … 입니다)" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Every syllable is built stroke by stroke;
// a moving final consonant (batchim) is red and flies into the empty ㅇ seat of the next syllable. ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR', '600 40px NotoSansKR'].map(f => document.fonts.load(f,
  'ㄱㄲㄳㄴㄵㄶㄷㄸㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅃㅄㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ가각간감갑개거겁겠계고과괜교구국그귿글금기까께꼬꽃나냉너녕노느는니님다단도드디따라람래료르름리림립마막만많맙머먹모묘무물뭐믄미민바박밖반받발밥방베뵙부블비빠사삼생서선세소손송수습시십싸쌍써씀아악안앞양어엄업에역연영예오옷외요우울웃워원유으은을음읍응읒읓읔읕읖읗의이인일임입있자잘장저제조좋죄주준즈지직집짜차찮채책처치침카캐커퀴키타탁티파페편피하학한함합해호회히')));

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
const KO_TITLE = { 2: '만나서 반갑습니다', 3: '저는 … 입니다', 4: '어느 나라 사람이에요?', 5: '저는 학생입니다', 6: '연습', 7: '퀴즈', 8: '다음 시간에 만나요' };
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
// Lesson 9 · introducing yourself (built on the Lesson 8 engine). Key pictures: phrases built in syllable cells; people as Bauhaus figures who bow, walk and stay;
// speech bubbles; name tags; a formality ladder; written vs said rows for 반갑습니다 [반갑씀니다] and 입니다 [임니다]; the 이름은 [이르믄] link.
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
  rise('LESSON 9 · ABOUT YOU', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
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
// Lesson 9 pictures
// =====================================================================================
// a name tag on a person's chest
function nameTag(x, y, name, p) { if (p <= 0) return; const w = measure(name, 24, 800, SANS, 3) + 30; rect(x - w / 2, y, w * eo(p), 40, P.paper); if (p > .7) text(name, x, y + 29, { size: 24, weight: 800, track: 3, align: 'center' }); }
// the pattern 저는 [NAME] 입니다 with labels; o.slot: the text in the empty box
function pattern(t, x, y, S, a, o = {}) {
  phraseCells(t, '저는', x, y, S, a, { step: .1 });
  const bx = x + 2 * (S + 10) + 40, bw = o.bw || 400, p = back(seg(t, a + .3, a + .7));
  if (p > 0) { rect(bx, y, bw * p, S, P.yel); if (p > .8) text(o.slot || 'YOUR NAME', bx + bw / 2, y + S / 2 + 14, { size: Math.min(44, S * .25), weight: 800, track: 3, align: 'center' }); }
  phraseCells(t, '입니다', bx + bw + 40, y, S, a + .5, { step: .1 });
  if (o.labels) [['I', x + S + 5], [o.slotLab || 'NAME', bx + bw / 2], ['AM', bx + bw + 40 + 1.5 * S + 10]].forEach(([m, cx], k) =>
    rise(m, cx, y + S + 70, { size: 44, weight: 800, track: 4, col: P.blue, align: 'center' }, seg(t, a + .9 + k * .2, a + 1.3 + k * .2)));
}
// a small party: a floor, three guests in grey at the back, two people at the front
function party(t, a) {
  const p = eo(seg(t, a, a + .5)); if (p <= 0) return;
  rect(120, 820, 1680 * p, 8, P.ink);
  [[260, .7], [1640, .62], [1780, .7]].forEach(([x, s]) => person(x, 820, 150 * s, P.tint, { face: 1 }));
}

// =====================================================================================
// SCENE 1 · WELCOME (the hook: Minjun introduces himself at a party — what do you say?)
// =====================================================================================
function scene1(t) {
  const lp = LK('partyko'), tw = T0('wait'), tk = T0('known'), tg = T0('goal'), end = SC(1).t1 - .3;
  wipe(t, .1, tk - .3, 0, 0, W, 900, () => {
    party(t, .2);
    const mx = lerp(1500, 1100, eio(seg(t, .6, 3.0))), bw = .25 * eo(seg(t, lp.t0 - .2, lp.t0 + .1)) * (1 - eio(seg(t, lp.t0 + 1.2, lp.t0 + 1.6)));
    person(mx, 820, 160, P.blue, { face: -1, bow: bw, walk: t > .6 && t < 3 ? (t - .6) * 9 : 0 });
    person(640, 820, 160, P.red, { face: 1 });
    bubble(t, 900, 150, 720, 230, mx, 430, lp.t0 - .2, tk - .5, P.paper, () => {
      line([[900, 150], [1620, 150], [1620, 380], [900, 380], [900, 150]], P.ink, 4);
      kr('안녕하세요.', 940, 240, 62); kr('저는 민준입니다.', 940, 330, 62, P.blue); });
    nameTag(mx, 610, 'MINJUN', seg(t, tw, tw + .4));
    bubble(t, 330, 230, 360, 150, 640, 430, tw + .6, tk - .5, P.yel, () => text('?', 510, 360, { size: 140, weight: 800, align: 'center', col: P.red }));
    rise('YOU', 640, 880, { size: 26, weight: 800, track: 5, align: 'center', col: P.red }, seg(t, tw + .6, tw + 1));
  });
  // the title card
  wipe(t, tk - .3, end, 0, 0, W, 900, () => {
    const out = tk - .3;
    cline(150, 300, 1150, 300, t, out + .1, end - .3); cline(150, 640, 1150, 640, t, out + .2, end - .25); cline(150, 150, 150, 860, t, out, end - .35);
    const ys = back(seg(t, out + .3, out + .8)); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
    rise('LESSON 9', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, out + .5, out + 1.0));
    rise('LEARN KOREAN FROM ZERO', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, out + .8, out + 1.3));
    rise('INTRODUCE', 140, 450, { size: 150, weight: 800, track: -4 }, seg(t, out + 1.0, out + 1.6));
    rise('YOURSELF', 140, 600, { size: 150, weight: 800, track: -4 }, seg(t, out + 1.2, out + 1.8));
    const hp = back(seg(t, out + 1.8, out + 2.3)); if (hp > 0) rect(146, 680, 330 * hp, 104, P.yel);
    rkr('자기소개', 166, 760, 76, seg(t, out + 2.0, out + 2.5));
    rise('= SELF-INTRODUCTION', 510, 758, { size: 46, weight: 300, track: 6 }, seg(t, out + 2.2, out + 2.7));
    [['이름', 'YOUR NAME', P.red], ['나라', 'YOUR COUNTRY', P.yel], ['직업', 'WHAT YOU DO', P.blue], ['만나서 반갑습니다', 'NICE TO MEET YOU', P.ink]].forEach(([w, m, c], k) => {
      const a = tg + .5 + k * .8, y = 250 + k * 150, sq = back(seg(t, a, a + .4));
      if (sq > 0) rect(1260, y - 70, 80 * sq, 80 * sq, c);
      rkr(w, 1370, y, 58, seg(t, a + .1, a + .5)); rise(m, 1374, y + 50, { size: 26, weight: 800, track: 4, col: P.blue }, seg(t, a + .3, a + .7)); });
  });
}

// =====================================================================================
// SCENE 2 · NICE TO MEET YOU: 만나서 반갑습니다 [반갑씀니다], 반가워요, 처음 뵙겠습니다
// =====================================================================================
function scene2(t) {
  const s = SC(2), tn = T0('nice'), ln = LK('niceko'), tp = T0('parts'), ts = T0('said'), tr = T0('rule'), lsd = LK('saidko'), tt = T0('together'), ln2 = LK('niceko2'), l0 = T0(['lad', 0]), tb = T0('bow');
  phraseCard(t, '만나서 반갑습니다', 'mannaseo bangapseumnida', 'nice to meet you', tn - .4, tp - .4, ln, { lab: 'NICE TO MEET YOU', S: 150 });
  // two halves: because we met · I'm glad
  wipe(t, tp - .4, ts - .4, 0, 0, W, 900, () => {
    const le = enOf('parts'), h2 = le.t0 + le.dur * .38, h3 = le.t0 + le.dur * .72, W1 = '만나서 반갑습니다';
    phraseCells(t, W1, 170, 200, 150, tp - .3, { step: .05, hl: t < h2 ? [0, 2] : t < h3 ? [3, 7] : [0, 7] });
    const x0 = 170, x1 = sylX(W1, 170, 150, 2) + 150, x2 = sylX(W1, 170, 150, 3), x3 = sylX(W1, 170, 150, 7) + 150;
    rise('BECAUSE WE MET', (x0 + x1) / 2, 450, { size: 40, weight: 800, track: 3, col: P.blue, align: 'center' }, seg(t, tp + .2, tp + .6));
    rise("I'M GLAD", (x2 + x3) / 2, 450, { size: 40, weight: 800, track: 3, col: P.red, align: 'center' }, seg(t, h2, h2 + .4));
    rise("“BECAUSE WE MET, I'M GLAD!”", 170, 680, { size: 72, weight: 800, track: -1 }, seg(t, h3, h3 + .5));
  });
  changePanel(t, '반갑습니다', '반갑씀니다', 2, ts - .4, tt - .4, tr + .6, lsd, { S: 180, rule: 'ㅅ → ㅆ · ㅂ → ㅁ', rep: repWin(lsd) });
  phraseCard(t, '만나서 반갑습니다', 'mannaseo bangapseumnida', 'say it with me', tt - .4, l0 - .4, ln2, { lab: 'ALL TOGETHER', S: 150, rep: repWin(ln2) });
  ladder(t, [['반가워요', 'FRIENDS · SOFTER', l0 + .1], ['반갑습니다', 'ALMOST EVERYONE', l0 + .5], ['처음 뵙겠습니다', 'FIRST MEETING', T0(['lad', 2]) - .2]], l0 - .4, tb - .4,
    k => { let c = 0; if (t >= T0(['lad', 2]) - .1) c = 2; return k === c; }, { title: 'HOW POLITE?' });
  wipe(t, tb - .4, s.t1 - .3, 0, 0, W, 900, () => {
    rise('WITH A SMALL BOW', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb, tb + .4));
    const bw = .3 * eio(seg(t, tb + .6, tb + 1.0)) * (1 - eio(seg(t, tb + 2.4, tb + 2.8)));
    person(700, 820, 200, P.blue, { bow: bw, face: 1 }); person(1220, 820, 200, P.red, { bow: bw, face: -1 });
    bubble(t, 420, 210, 560, 110, 720, 340, tb + .3, s.t1, P.tint, () => kr('만나서 반갑습니다', 450, 285, 52));
    bubble(t, 1000, 210, 520, 110, 1200, 340, tb + .9, s.t1, P.yel, () => kr('처음 뵙겠습니다', 1030, 285, 52, P.red));
  });
}

// =====================================================================================
// SCENE 3 · I AM …: 저 + 는 + 입니다 [임니다], names, no space, your turn, 제 이름은 [이르믄], 이름이 뭐예요?
// =====================================================================================
function scene3(t) {
  const s = SC(3), tpat = T0('pat'), tj = T0('jeo'), lj = LK('jeoko'), tne = T0('neun'), lne = LK('neunko'), ti = T0('imnida'), li = LK('imko'), te = T0('ex'), le1 = LK('exko'), te2 = T0('ex2'), le2 = LK('ex2ko'),
    tgl = T0('glue'), ty = T0('you'), tnm = T0('name'), lnm = LK('nameko'), tl = T0('link'), ll = LK('linkko'), ta = T0('ask'), la = LK('askko');
  wipe(t, tpat - .4, tj - .4, 0, 0, W, 900, () => {
    rise('THE MOST USEFUL SENTENCE', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tpat, tpat + .4));
    pattern(t, 170, 260, 190, tpat + .2, { labels: true });
    rise('I AM …', 170, 720, { size: 110, weight: 800, track: -2 }, seg(t, tpat + 2.4, tpat + 2.9));
  });
  // 저 = I, 는 = topic
  wipe(t, tj - .4, ti - .4, 0, 0, W, 900, () => {
    phraseCells(t, '저', 170, 200, 260, tj);
    rise('JEO', 300, 560, { size: 60, weight: 800, track: 2, col: P.red, align: 'center' }, seg(t, tj + .5, tj + .9));
    rise('I · POLITE', 300, 620, { size: 32, weight: 800, track: 4, col: P.blue, align: 'center' }, seg(t, tj + .8, tj + 1.2));
    if (t >= tne - .2) { phraseCells(t, '는', 450, 200, 260, tne - .2, { mark: { 0: P.red } });
      rise('NEUN', 580, 560, { size: 60, weight: 800, track: 2, col: P.red, align: 'center' }, seg(t, tne + .2, tne + .6));
      rise('TOPIC', 580, 620, { size: 32, weight: 800, track: 4, col: P.blue, align: 'center' }, seg(t, tne + .4, tne + .8)); }
    rise('저는 = “AS FOR ME”', 900, 380, { size: 70, weight: 800, fam: MIX }, seg(t, tne + 1.0, tne + 1.5));
    speaker(t, 1720, 260, lj.t0, lj.t0 + lj.dur); speaker(t, 1720, 260, lne.t0, lne.t0 + lne.dur);
  });
  changePanel(t, '입니다', '임니다', 0, ti - .4, te - .4, ti + enOf('imnida').dur * .5, li, { S: 220, rule: 'ㅂ → ㅁ · = AM / IS', rep: repWin(li) });
  // two people, two names
  wipe(t, te - .4, tgl - .4, 0, 0, W, 900, () => {
    person(520, 860, 170, P.blue, { face: 1 }); person(1400, 860, 170, P.red, { face: -1 });
    nameTag(520, 670, 'MINJUN', seg(t, te, te + .4)); nameTag(1400, 670, 'SARAH', seg(t, te2, te2 + .4));
    bubble(t, 170, 170, 660, 190, 520, 450, le1.t0 - .2, tgl, P.tint, () => { kr('저는 민준입니다', 210, 262, 62, P.blue); text('JEONEUN MINJUN-IMNIDA', 212, 322, { size: 28, weight: 800, track: 2, col: P.red }); });
    bubble(t, 1060, 170, 660, 190, 1400, 450, le2.t0 - .2, tgl, P.yel, () => { kr('저는 사라입니다', 1100, 262, 62, P.red); text('JEONEUN SARA-IMNIDA', 1102, 322, { size: 28, weight: 800, track: 2, col: P.ink }); });
    speaker(t, 960, 240, le1.t0, le1.t0 + le1.dur); speaker(t, 960, 240, le2.t0, le2.t0 + le2.dur);
  });
  // joined, no space
  wipe(t, tgl - .4, ty - .4, 0, 0, W, 900, () => {
    rise('NAME + 입니다 · NO SPACE', 170, 170, { size: 30, weight: 800, track: 6, col: P.red, fam: MIX }, seg(t, tgl, tgl + .4));
    phraseCells(t, '민준입니다', 170, 220, 190, tgl + .1, { step: .06, hl: [2, 4] });
    check(1250, 320, 110, P.blue, seg(t, tgl + 1.2, tgl + 1.6));
    phraseCells(t, '민준 입니다', 170, 560, 130, tgl + 1.6, { step: .05, col: P.tint });
    cross(sylX('민준 입니다', 170, 130, 1) + 130 + 22, 625, 90, P.red, seg(t, tgl + 2.2, tgl + 2.6));
  });
  // your turn
  wipe(t, ty - .4, tnm - .4, 0, 0, W, 900, () => {
    rise('NOW YOU', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, ty, ty + .4));
    pattern(t, 170, 260, 190, ty + .1, { labels: true });
    const le = enOf('you'); countdown(t, 960, 720, 70, le.t0 + le.dur + .1, tnm - .5, 'SAY YOUR NAME');
  });
  phraseCard(t, '제 이름은 사라입니다', 'je ireumeun sara-imnida', 'my name is Sarah', tnm - .4, tl - .4, lnm, { lab: 'MY NAME IS …', S: 140, hl: [0, 2] });
  linkPanel(t, { w: '이름은', said: '이르믄', rom: 'i-reu-meun', mean: 'my name (topic)', j: 1, move: 'ㅁ' }, tl - .4, ta - .4, tl + enOf('link').dur * .55, ll, { S: 210, note: 'ㅁ MOVES · LESSON 7' });
  if (t > ll.t0 + ll.dur && t < ta - .4) countdown(t, 1720, 470, 56, ...repWin(ll), 'YOUR TURN');
  phraseCard(t, '이름이 뭐예요?', 'ireumi mwoyeyo?', "what's your name?", ta - .4, s.t1 - .3, la, { lab: 'ASKING', S: 190, said: '이르미 뭐예요', saidAt: la.t0, rep: repWin(la) });
}

// =====================================================================================
// SCENE 4 · WHERE ARE YOU FROM: country + 사람, six countries, in the sentence, 어느 나라 사람이에요?
// =====================================================================================
const CTRY = [['미국 사람', 'miguk saram', 'AMERICAN'], ['영국 사람', 'yeongguk saram', 'BRITISH'], ['캐나다 사람', 'kaenada saram', 'CANADIAN'],
  ['호주 사람', 'hoju saram', 'AUSTRALIAN'], ['인도 사람', 'indo saram', 'INDIAN'], ['한국 사람', 'hanguk saram', 'KOREAN']];
function globe(x, y, r, p) { if (p <= 0) return; disc(x, y, r * p, P.blue); if (p > .8) { [-.5, 0, .5].forEach(k => rect(x - r * Math.sqrt(1 - k * k), y + k * r - 3, 2 * r * Math.sqrt(1 - k * k), 6, P.tint)); g.save(); g.strokeStyle = P.tint; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, r * .45, r, 0, 0, TAU); g.stroke(); g.restore(); } }
function scene4(t) {
  const s = SC(4), tc = T0('country'), lsr = LK('saramko'), teq = T0('eq'), leq = LK('eqko'), tl = T0('list'), tse = T0('sent'), lse = LK('sentko'), tf = T0('from'), lf = LK('fromko'), tyo = T0('yours');
  wipe(t, tc - .4, teq - .4, 0, 0, W, 900, () => {
    rise('YOUR COUNTRY', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tc, tc + .4));
    globe(1400, 420, 200, back(seg(t, tc + .2, tc + .7)));
    phraseCells(t, '사람', 170, 230, 220, tc + 1.0);
    rise('SARAM', 170, 560, { size: 64, weight: 800, track: 2, col: P.red }, seg(t, lsr.t0, lsr.t0 + .4));
    rise('= PERSON', 170, 630, { size: 40, weight: 800, track: 5, col: P.blue }, seg(t, lsr.t0 + .3, lsr.t0 + .7));
    rise('COUNTRY + 사람', 170, 790, { size: 56, weight: 800, track: 2, fam: MIX }, seg(t, lsr.t0 + 1.0, lsr.t0 + 1.4));
    speaker(t, 1720, 230, lsr.t0, lsr.t0 + lsr.dur);
  });
  // 미국 + 사람 = AMERICAN
  wipe(t, teq - .4, tl - .4, 0, 0, W, 900, () => {
    phraseCells(t, '미국', 170, 260, 190, teq);
    plus(680, 355, 70, P.red, seg(t, teq + .6, teq + 1.0));
    phraseCells(t, '사람', 780, 260, 190, teq + 1.0);
    equals(1300, 355, 70, P.red, seg(t, teq + 1.5, teq + 1.9));
    rise('AMERICAN', 1380, 380, { size: 80, weight: 800, col: P.blue }, seg(t, leq.t0 + .2, leq.t0 + .6));
    rise('AMERICA', 265, 540, { size: 34, weight: 800, track: 4, col: P.blue, align: 'center' }, seg(t, teq + .4, teq + .8));
    rise('PERSON', 875, 540, { size: 34, weight: 800, track: 4, col: P.blue, align: 'center' }, seg(t, teq + 1.2, teq + 1.6));
    rise('MIGUK SARAM', 170, 680, { size: 64, weight: 800, track: 2, col: P.red }, seg(t, leq.t0, leq.t0 + .4));
    speaker(t, 1720, 230, leq.t0, leq.t0 + leq.dur);
  });
  // six countries
  wipe(t, tl - .4, tse - .4, 0, 0, W, 900, () => {
    rise('LISTEN AND REPEAT', 170, 150, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tl, tl + .4));
    let cur = -1; for (let i = 0; i < 5; i++) if (t >= LK(['c', i]).t0 - .3) cur = i + 1;
    CTRY.forEach(([w, rom, m], i) => {
      const x = 170 + (i % 2) * 800, y = 190 + ((i / 2) | 0) * 220, a = i ? LK(['c', i - 1]).t0 - .3 : tl, p = back(seg(t, a, a + .35)); if (p <= 0) return;
      rect(x, y, 740 * p, 190, i === cur ? P.yel : P.tint); if (p < .8) return;
      kr(w, x + 34, y + 92, 64, i === cur ? P.red : P.ink);
      text(rom.toUpperCase(), x + 36, y + 150, { size: 28, weight: 800, track: 2, col: P.red });
      text(m, x + 700, y + 150, { size: 28, weight: 800, track: 3, col: P.blue, align: 'right' });
      if (i === cur && i > 0) { const l = LK(['c', i - 1]); speaker(t, x + 660, y + 60, l.t0, l.t0 + l.dur); countdown(t, x + 640, y + 82, 46, ...repWin(l), ''); }
    });
  });
  phraseCard(t, '저는 미국 사람입니다', 'jeoneun miguk saram-imnida', "I'm American", tse - .4, tf - .4, lse, { lab: 'IN THE SENTENCE', S: 140, rep: repWin(lse) });
  // which country? your turn
  wipe(t, tf - .4, s.t1 - .3, 0, 0, W, 900, () => {
    person(470, 860, 170, P.blue, { face: 1 }); person(1450, 860, 170, P.red, { face: -1 });
    nameTag(470, 670, 'MINJUN', seg(t, tf, tf + .4)); nameTag(1450, 670, 'YOU', seg(t, tf, tf + .4));
    bubble(t, 170, 150, 760, 230, 470, 450, lf.t0 - .2, s.t1, P.tint, () => { kr('어느 나라 사람이에요?', 205, 240, 58, P.blue);
      text('EONEU NARA SARAMIEYO?', 207, 300, { size: 28, weight: 800, track: 2, col: P.red }); text('WHICH COUNTRY ARE YOU FROM?', 207, 348, { size: 26, weight: 800, track: 3, col: P.ink }); });
    bubble(t, 1000, 290, 740, 130, 1450, 450, tyo, s.t1, P.yel, () => kr('저는 ______ 사람입니다', 1030, 375, 52, P.red));
    speaker(t, 960, 230, lf.t0, lf.t0 + lf.dur);
    const le = enOf('yours'); countdown(t, 960, 560, 60, le.t0 + le.dur + .1, s.t1 - .5, 'YOUR TURN');
  });
}

// =====================================================================================
// SCENE 5 · WHAT DO YOU DO: four jobs with pictures, the 선생님 trap, 저는 학생입니다, 잘 부탁드립니다
// =====================================================================================
const JOBS = [['학생', 'haksaeng', 'STUDENT'], ['회사원', 'hoesawon', 'OFFICE WORKER'], ['의사', 'uisa', 'DOCTOR'], ['교사', 'gyosa', 'TEACHER']];
function jobIcon(k, x, y, s) {
  if (k === 0) { rect(x - s * .5, y - s * .35, s * .48, s * .7, P.blue); rect(x + s * .02, y - s * .35, s * .48, s * .7, P.blue); rect(x - s * .02, y - s * .35, s * .04, s * .7, P.paper); }  // an open book
  if (k === 1) { rect(x - s * .5, y - s * .25, s, s * .6, P.ink); rect(x - s * .18, y - s * .4, s * .36, s * .1, P.ink); rect(x - s * .5, y, s, s * .05, P.yel); }   // a briefcase
  if (k === 2) { rect(x - s * .14, y - s * .45, s * .28, s * .9, P.red); rect(x - s * .45, y - s * .14, s * .9, s * .28, P.red); }   // a red cross
  if (k === 3) { rect(x - s * .55, y - s * .4, s * 1.1, s * .7, P.ink); rect(x - s * .4, y - s * .2, s * .5, s * .05, P.paper); rect(x - s * .4, y, s * .3, s * .05, P.paper); rect(x - s * .1, y + s * .3, s * .2, s * .2, P.ink); }   // a blackboard
}
function scene5(t) {
  const s = SC(5), tj = T0('job'), ttr = T0('trap'), tjs = T0('jsent'), ljs = LK('jsentko'), te = T0('end'), lek = LK('endko'), tm = T0('endmean'), le2 = LK('endko2');
  wipe(t, tj - .4, ttr - .4, 0, 0, W, 900, () => {
    rise('FOUR JOBS', 170, 150, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tj, tj + .4));
    let cur = -1; for (let i = 0; i < 4; i++) if (t >= T0(['j', i]) - .3) cur = i;
    JOBS.forEach(([w, rom, m], i) => {
      const x = 170 + i * 400, a = T0(['j', i]) - .3, p = back(seg(t, a, a + .35)); if (p <= 0) return;
      rect(x, 200, 360, 470 * p, i === cur ? P.yel : P.tint); if (p < .8) return;
      jobIcon(i, x + 180, 330, 150);
      kr(w, x + 180, 530, 84, i === cur ? P.red : P.ink, 'center');
      text(rom.toUpperCase(), x + 180, 590, { size: 30, weight: 800, track: 2, col: P.red, align: 'center' });
      text(m, x + 180, 640, { size: 24, weight: 800, track: 3, col: P.blue, align: 'center' });
      if (i === cur) { const l = LK(['jko', i]); speaker(t, x + 310, 240, l.t0, l.t0 + l.dur); countdown(t, x + 180, 770, 50, ...repWin(l), 'YOUR TURN'); }
    });
  });
  // the 선생님 trap
  wipe(t, ttr - .4, tjs - .4, 0, 0, W, 900, () => {
    const le = enOf('trap'), r1 = le.t0 + le.dur * .55, r2 = le.t0 + le.dur * .8;
    rise('CAREFUL!', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, ttr, ttr + .4));
    phraseCells(t, '선생님', 170, 210, 170, ttr + .1, { mark: { 2: P.red } });
    rise('님 = A TITLE OF RESPECT', 760, 320, { size: 50, weight: 800, track: 2, fam: MIX, col: P.red }, seg(t, ttr + 1.6, ttr + 2.1));
    rise('FOR YOUR TEACHER, NOT FOR YOU', 760, 380, { size: 30, weight: 800, track: 3, col: P.blue }, seg(t, ttr + 2.2, ttr + 2.6));
    phraseCells(t, '저는 선생님입니다', 170, 480, 110, r1, { step: .05, col: P.tint });
    cross(1250, 535, 90, P.red, seg(t, r1 + .6, r1 + 1.0));
    phraseCells(t, '저는 교사입니다', 170, 650, 110, r2, { step: .05 });
    check(1250, 705, 100, P.blue, seg(t, r2 + .6, r2 + 1.0));
  });
  phraseCard(t, '저는 학생입니다', 'jeoneun haksaeng-imnida', "I'm a student", tjs - .4, te - .4, ljs, { lab: "I'M A STUDENT", S: 170, rep: repWin(ljs) });
  // 잘 부탁드립니다
  wipe(t, te - .4, s.t1 - .3, 0, 0, W, 900, () => {
    rise('THE KOREAN WAY TO FINISH', 170, 160, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, te, te + .4));
    phraseCells(t, '잘 부탁드립니다', 170, 210, 170, te + .1, { step: .06 });
    rkr('[잘 부탁드림니다]', 170, 510, 64, seg(t, lek.t0, lek.t0 + .4), 0, P.red);
    rise('JAL BUTAKDEURIMNIDA', 820, 506, { size: 52, weight: 800, track: 2, col: P.red }, seg(t, lek.t0 + .3, lek.t0 + .7));
    rise('WORD FOR WORD: “PLEASE TREAT ME WELL”', 170, 620, { size: 36, weight: 700, track: 3, col: P.grey }, seg(t, tm, tm + .4));
    rise('= I LOOK FORWARD TO KNOWING YOU', 170, 690, { size: 46, weight: 800, track: 2, col: P.blue }, seg(t, tm + 1.6, tm + 2.0));
    const bw = .3 * eio(seg(t, le2.t0, le2.t0 + .4)) * (1 - eio(seg(t, le2.t0 + 1.6, le2.t0 + 2.0)));
    person(1680, 880, 130, P.blue, { bow: bw, face: -1 });
    speaker(t, 1720, 260, lek.t0, lek.t0 + lek.dur); speaker(t, 1720, 260, le2.t0, le2.t0 + le2.dur);
    countdown(t, 1350, 770, 56, ...repWin(le2), 'YOUR TURN');
  });
}

// =====================================================================================
// SCENE 6 · PRACTICE: Sarah meets Minjun (seven chat lines), then seven tasks: say it first, then listen
// =====================================================================================
const DIA = [['min', '처음 뵙겠습니다', 'cheoeum boepgetseumnida', 'How do you do?'], ['sara', '저는 사라입니다', 'jeoneun sara-imnida', "I'm Sarah."],
  ['min', '저는 민준입니다', 'jeoneun minjun-imnida', "I'm Minjun."], ['min', '어느 나라 사람이에요?', 'eoneu nara saramieyo?', 'Where are you from?'],
  ['sara', '캐나다 사람입니다', 'kaenada saram-imnida', "I'm Canadian."], ['min', '만나서 반갑습니다', 'mannaseo bangapseumnida', 'Nice to meet you.'],
  ['sara', '잘 부탁드립니다', 'jal butakdeurimnida', 'Please treat me well.']];
const SIT = [['Say: nice to meet you.', '만나서 반갑습니다', 'mannaseo bangapseumnida'], ["Say: I'm a student.", '저는 학생입니다', 'jeoneun haksaeng-imnida'],
  ["Ask: what's your name?", '이름이 뭐예요?', 'ireumi mwoyeyo?'], ["Say: I'm Korean.", '저는 한국 사람입니다', 'jeoneun hanguk saram-imnida'],
  ['Say: my name is Sarah.', '제 이름은 사라입니다', 'je ireumeun sara-imnida'], ["Say: I'm an office worker.", '저는 회사원입니다', 'jeoneun hoesawon-imnida'],
  ['End your introduction politely.', '잘 부탁드립니다', 'jal butakdeurimnida']];
function scene6(t) {
  const s = SC(6), td = T0('dia'), tr = T0('rules');
  const d0 = LK(['dia', 0]).t0 - .7;
  wipe(t, td - .4, d0, 0, 0, W, 900, () => {
    party(t, td - .2);
    person(620, 820, 160, P.red, { face: 1 }); person(1150, 820, 160, P.blue, { face: -1 });
    nameTag(620, 610, 'SARAH', seg(t, td + .2, td + .6)); nameTag(1150, 610, 'MINJUN', seg(t, td + .4, td + .8));
    rise(`${DIA.length} LINES`, 760, 300, { size: 110, weight: 800, track: -2, col: P.red }, seg(t, td + .3, td + .8));
    rise('A WHOLE INTRODUCTION', 766, 370, { size: 34, weight: 700, track: 6 }, seg(t, td + .5, td + 1.0));
  });
  wipe(t, d0, tr - .4, 0, 0, W, 900, () => {
    rise('SARAH MEETS MINJUN', 170, 140, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, d0 + .4, d0 + .8));
    rise('LISTEN AND FOLLOW', 170 + measure('SARAH MEETS MINJUN', 30, 800, SANS, 6) + 30, 140, { size: 30, weight: 500, track: 6 }, seg(t, d0 + .6, d0 + 1.0));
    let cur = -1; DIA.forEach((_, i) => { if (t >= LK(['dia', i]).t0 - .3) cur = i; });
    const first = Math.max(0, cur - 3), sc = cur > 3 ? eio(seg(t, LK(['dia', cur]).t0 - .3, LK(['dia', cur]).t0)) : 1;
    g.save(); g.beginPath(); g.rect(0, 175, W, 715); g.clip();
    DIA.forEach(([who, w, rom, note], i) => {
      if (i > cur || i < first - 1) return;
      const l = LK(['dia', i]), slot = i - first, y = 200 + slot * 170 + (cur > 3 ? (1 - sc) * 170 : 0), sa = who === 'sara';
      const bw = 820, x = sa ? 170 : 1750 - bw, p = back(seg(t, l.t0 - .3, l.t0), 1.3); if (p <= 0) return;
      rect(x, y, bw * p, 140, sa ? P.yel : P.tint);
      if (p > .8) { kr(w, x + 30, y + 78, 56, sa ? P.red : P.blue); text(rom.toUpperCase(), x + 32, y + 120, { size: 24, weight: 800, track: 2, col: P.ink });
        text(note.toUpperCase(), x + bw - 24, y + 120, { size: 22, weight: 700, track: 2, col: P.grey, align: 'right' });
        text(sa ? 'SARAH' : 'MINJUN', sa ? x + bw + 20 : x - 20, y + 80, { size: 22, weight: 800, track: 3, col: sa ? P.red : P.blue, align: sa ? 'left' : 'right' }); }
      if (i === cur) speaker(t, x + bw - 60, y + 50, l.t0, l.t0 + l.dur, sa ? P.red : P.blue);
    });
    g.restore();
  });
  const s0 = LK(['sit', 0]).t0 - .4;
  wipe(t, tr - .4, s0, 0, 0, W, 900, () => {
    rise('YOUR TURN', 170, 300, { size: 150, weight: 800, track: -3, col: P.red }, seg(t, tr, tr + .5));
    [['1', 'READ THE TASK'], ['2', 'SAY IT OUT LOUD'], ['3', 'LISTEN AND CHECK']].forEach(([n, m], k) => {
      const aa = tr + .6 + k * .5, y = 470 + k * 120, p = back(seg(t, aa, aa + .4));
      if (p > 0) { disc(220, y - 18, 40 * p, [P.blue, P.yel, P.red][k]); if (p > .8) text(n, 220, y - 4, { size: 44, weight: 800, align: 'center', col: k === 1 ? P.ink : P.paper }); }
      rise(m, 300, y, { size: 52, weight: 700, track: 3 }, seg(t, aa + .1, aa + .5)); });
  });
  SIT.forEach(([sit, w, rom], i) => {
    const le = LK(['sit', i]), lk = LK(['sitko', i]), a = le.t0 - .4, b = i < SIT.length - 1 ? LK(['sit', i + 1]).t0 - .4 : T0('done') - .4;
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`TASK ${i + 1} / ${SIT.length}`, 170, 160, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
      rise('SAY IT FIRST → THEN LISTEN', 1750, 160, { size: 26, weight: 700, track: 4, align: 'right' }, seg(t, a + .2, a + .6));
      font(76, 800, SANS, 0); const ls = wrap(sit.toUpperCase(), 1300);
      ls.forEach((ln, k) => rise(ln, 170, 300 + k * 90, { size: 76, weight: 800, track: -1 }, seg(t, a + .2 + k * .1, a + .6 + k * .1)));
      countdown(t, 1640, 560, 80, le.t0 + le.dur + .1, lk.t0 - .1, 'SAY IT');
      const rp = seg(t, lk.t0 - .1, lk.t0 + .25);
      if (rp > 0) { const yy = 420 + ls.length * 90, S2 = phraseW(w, 120) > 1300 ? 100 : 120; rect(160, yy, (phraseW(w, S2) + 40) * eo(rp), S2 + 40, P.yel);
        phraseCells(t, w, 180, yy + 20, S2, lk.t0 - .1, { step: .05 }); rise(rom.toUpperCase(), 180, yy + S2 + 110, { size: 50, weight: 800, track: 2, col: P.red }, seg(t, lk.t0 + .1, lk.t0 + .5)); }
      speaker(t, 1640, 300, lk.t0, lk.t0 + lk.dur);
      for (let k = 0; k < SIT.length; k++) rect(170 + k * 34, 860, 22, 22, k < i ? P.ink : k === i ? P.red : P.tint);
    });
  });
  const tdn = T0('done');
  wipe(t, tdn - .4, s.t1 - .3, 0, 0, W, 900, () => { rise('GREAT!', 170, 460, { size: 220, weight: 800, col: P.red }, seg(t, tdn, tdn + .5)); rise('NOW TRY YOUR OWN INTRODUCTION', 180, 560, { size: 44, weight: 300, track: 6 }, seg(t, tdn + .4, tdn + .9)); });
}

// =====================================================================================
// SCENE 7 · mini quiz
// =====================================================================================
const QUIZ = [{ q: 'What does 저 mean?', txt: ['I', 'YOU', 'NAME'], ans: 0 }, { q: 'How do Koreans say it?', show: '입니다', txt: ['IP-NIDA', 'IN-NIDA', 'IM-NIDA'], ans: 2 },
  { q: "You're a teacher. You say…", words: ['저는 선생님입니다', '저는 교사입니다', '저는 학생입니다'], ans: 1 }, { q: 'What is she asking?', txt: ['YOUR NAME', 'YOUR JOB', 'YOUR COUNTRY'], ans: 2 }];
function scene7(t) {
  const s = SC(7);
  const q0 = LK(['ask', 0]).t0 - .9, qi = s.t0 + 3.5;
  wipe(t, qi, q0, 0, 0, W, 900, () => {
    rise('4 QUESTIONS', 170, 430, { size: 150, weight: 800, track: -3 }, seg(t, qi + .1, qi + .6));
    for (let k = 0; k < 4; k++) { const p = back(seg(t, qi + .5 + k * .15, qi + .9 + k * .15)); if (p > 0) disc(220 + k * 110, 560, 36 * p, P.tint); }
    rise('PAUSE THE VIDEO IF YOU NEED MORE TIME', 176, 700, { size: 36, weight: 500, track: 5, col: P.blue }, seg(t, qi + .9, qi + 1.4));
  });
  for (let q = 0; q < 4; q++) {
    const la = LK(['ask', q]), lp = LK(['play', q]), ln = enOf(['ans', q]), a = la.t0 - .9, b = q < 3 ? LK(['ask', q + 1]).t0 - .9 : s.t1 - .4, Q7 = QUIZ[q];
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`QUESTION ${q + 1} / 4`, 200, 170, { size: 28, weight: 700, track: 6, col: P.red }, seg(t, a + .2, a + .6));
      rise(Q7.q, 196, 270, { size: 72, weight: 800, track: -1, fam: MIX }, seg(t, a + .4, a + .9));
      if (lp) speaker(t, 1450, 230, lp.t0, lp.t0 + lp.dur);
      if (Q7.show) { const p = back(seg(t, a + .5, a + .9)); if (p > 0) { rect(1230, 165, 470 * p, 150, P.yel); if (p > .9) kr(Q7.show, 1465, 275, 90, P.ink, 'center'); } }
      const rv = seg(t, ln.t0, ln.t0 + .35);
      [0, 1, 2].forEach(k => { const BW = 470, BH = 220, x = 200 + k * (BW + 40), y = 340, ok = k === Q7.ans, ap = seg(t, a + .7 + k * .15, a + 1.1 + k * .15); if (ap <= 0) return;
        if (ok && rv > 0) rect(x - 16, y - 16, BW + 32, (BH + 32) * eo(rv), P.yel);
        rect(x, y, BW, BH, P.paper); line([[x, y], [x + BW, y], [x + BW, y + BH], [x, y + BH], [x, y]], P.grey, 3);
        const dim = rv > .5 && !ok;
        if (Q7.txt) { font(40, 800, SANS, 0); const ls = wrap(Q7.txt[k], BW - 60); ls.forEach((ln2, j) => text(ln2, x + BW / 2, y + BH / 2 + 14 + (j - (ls.length - 1) / 2) * 50, { size: 40, weight: 800, align: 'center', col: dim ? P.tint : P.ink })); }
        else text(Q7.words[k], x + BW / 2, y + BH / 2 + 4, { size: Math.min(58, 400 / [...Q7.words[k]].length), weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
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
// SCENE 8 · ending, and the end screen
// =====================================================================================
function scene8(t) {
  const s = SC(8), tn = T0('next'), a = s.t0 + 2.6, t2 = T0('sum2');
  wipe(t, a, tn - .4, 0, 0, W, 900, () => {
    rise('TODAY', 170, 170, { size: 30, weight: 800, track: 8, col: P.red }, seg(t, a + .1, a + .5));
    [['만나서 반갑습니다', 'NICE TO MEET YOU', P.red], ['저는 … 입니다', 'I AM …', P.yel], ['제 이름은 …', 'MY NAME IS …', P.blue], ['미국 사람', 'COUNTRY + 사람 = AMERICAN', P.ink], ['학생 · 의사 · 교사', 'STUDENT · DOCTOR · TEACHER', P.ink], ['잘 부탁드립니다', 'PLEASE TREAT ME WELL', P.red]].forEach(([w, m, c], k) => {
      const aa = a + .3 + k * .45, x = 170 + (k % 2) * 820, y = 300 + ((k / 2) | 0) * 160, sq = back(seg(t, aa, aa + .4));
      if (sq > 0) rect(x, y - 56, 56 * sq, 56 * sq, c);
      rkr(w, x + 86, y, 56, seg(t, aa + .1, aa + .5)); rise(m, x + 90, y + 46, { size: 24, weight: 800, track: 3, col: P.blue, fam: MIX }, seg(t, aa + .3, aa + .7)); });
    const p = back(seg(t, t2 + 1.4, t2 + 1.8)); if (p > 0) { rect(990, 730, 760 * p, 120, P.yel); if (p > .9) { kr('저는 민준입니다.', 1020, 778, 36, P.blue); kr('→ 만나서 반갑습니다!', 1020, 830, 40, P.red); } }
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 10', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('NUMBERS', 152, 360, { size: 150, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    rise('SINO-KOREAN NUMBERS · PRICES · PHONE NUMBERS', 160, 430, { size: 34, weight: 300, track: 5 }, seg(t, tn + .6, tn + 1.1));
    const le = enOf('next'), b = le.t0 + le.dur * .3;
    [['일', '1'], ['이', '2'], ['삼', '3']].forEach(([w, n], k) => { const aa = b + k * .5, x = 160 + k * 220;
      const p = back(seg(t, aa, aa + .4)); if (p > 0) rect(x, 500, 180 * p, 180, P.tint);
      rkr(w, x + 90, 630, 110, seg(t, aa + .1, aa + .5), 0, P.ink, 'center'); rise(n, x + 90, 740, { size: 44, weight: 800, align: 'center', col: P.blue }, seg(t, aa + .3, aa + .7)); });
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 640, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 698, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  ['반', '가', '워', '요'].forEach((c, i) => syl3(c, 150 + i * 160, 150, 120, t, a + .2 + i * .1, { tb: a + .8 + i * .1 }));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 88, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 10 – NUMBERS', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 10 – NUMBERS', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1700, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 잘 부탁드립니다', 160, 940, { size: 30, weight: 700, fam: KR, track: 4 }, seg(t, a + 2.4, a + 2.9));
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
const SCENES = [null, scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8], NS = 8;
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
