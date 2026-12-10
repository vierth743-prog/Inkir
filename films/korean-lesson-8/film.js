// "Learn Korean | Lesson 8 – Korean Greetings (안녕하세요)" · Lemo-Opuscar Bauhaus Shapes, 1920×1080, 30 fps (TREATMENT.md).
// One timeline (timeline.json, built from the ElevenLabs clips) drives every shape. Every syllable is built stroke by stroke;
// a moving final consonant (batchim) is red and flies into the empty ㅇ seat of the next syllable. ?from=s starts later, ?subs=0 hides subtitles.
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0), TEX = Q.get('tex') !== '0';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await fetch('timeline.json').then(r => r.json());
const SANS = 'Jost', KR = 'NotoSansKR', MIX = 'Jost, NotoSansKR';
await Promise.all(['800 100px Jost', '600 40px Jost', '500 40px Jost', '300 100px Jost'].map(f => document.fonts.load(f)));
await Promise.all(['700 100px NotoSansKR', '500 40px NotoSansKR', '600 40px NotoSansKR'].map(f => document.fonts.load(f,
  'ㄱㄲㄳㄴㄵㄶㄷㄸㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅃㅄㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ가각간감개거겁계고과괜구국그귿글금기까께꼬꽃나냉너녕노는니다단도디따라람래료름리마막만많맙머먹모묘무물미바박밖받발밥방베블비빠사서선세소손송수습시십싸쌍써씀아악안앞양어엄업에역연영오옷외요우울웃유으은을음읍응읒읓읔읕읖읗이인일입있자장저조좋죄즈지직집짜차찮채책치침카커퀴키타티파페편피하한함합해히')));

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
const KO_TITLE = { 2: '안녕하세요', 3: '감사합니다', 4: '죄송합니다', 5: '안녕히 가세요 · 계세요', 6: '연습', 7: '퀴즈', 8: '다음 시간에 만나요' };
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
// Lesson 8 · greetings. Key pictures: phrases built in syllable cells; people as Bauhaus figures who bow, walk and stay;
// speech bubbles; a formality ladder; written vs said rows for 감사합니다 [감사함니다] and 괜찮아요 [괜차나요].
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
  rise('LESSON 8 · GREETINGS', 1504, 670, { size: 24, weight: 700, track: 5 }, seg(t, a + .6, a + 1.1), seg(t, b, b + .4));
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
function phraseW(w, S, gap = 10) { let x = 0; for (const c of w) x += c === ' ' ? S * .32 : S + gap; return x - gap; }
function phraseCells(t, w, x, y, S, a, o = {}) {
  const gap = o.gap ?? 10; let xx = x, k = 0;
  for (const c of w) {
    if (c === ' ') { xx += S * .32; continue; }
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
      kr(w, x + 30, y + 98, w.length > 5 ? 62 : 74, on ? P.red : P.ink);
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

// =====================================================================================
// SCENE 1 · WELCOME (the hook: you leave a café, the owner says 안녕히 가세요 — what do you say back?)
// =====================================================================================
function cafeScene(t, a, b, o = {}) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    cafe(t, a + .1);
    // the owner behind the counter (yellow), you walking to the door (blue)
    const ob = o.ownerBow ? .25 * eo(seg(t, o.ownerBow, o.ownerBow + .3)) * (1 - eio(seg(t, o.ownerBow + 1.2, o.ownerBow + 1.6))) : 0;
    person(420, 650, 150, P.yel, { bow: ob, face: 1 });
    rect(180, 650, 520, 170, P.blue);   // the counter hides the owner's legs
    const wx = o.walk ? lerp(900, 1330, eio(seg(t, o.walk[0], o.walk[1]))) : 1050;
    person(wx, 820, 150, P.ink, { walk: o.walk && t > o.walk[0] && t < o.walk[1] ? (t - o.walk[0]) * 9 : 0, face: -1 });
    if (o.owner) bubble(t, 330, 130, 700, 190, 470, 380, o.owner[0], o.owner[1], P.paper, () => {
      g.save(); line([[330, 130], [1030, 130], [1030, 320], [330, 320], [330, 130]], P.ink, 4); g.restore();
      phraseCells(t, o.ownerSays || '안녕히 가세요', 360, 160, 90, o.owner[0] + .2, { step: .08, instant: o.instantOwner });
      text('OWNER', 360, 300, { size: 22, weight: 800, track: 4, col: P.blue }); });
    if (o.you) bubble(t, 1060, 240, 700, 190, wx, 560, o.you[0], o.you[1], P.yel, () => {
      if (o.youSays) phraseCells(t, o.youSays, 1090, 270, 90, o.you[0] + .2, { step: .08 });
      else text('?', 1410, 400, { size: 150, weight: 800, align: 'center', col: P.red });
      text('YOU', 1090, 410, { size: 22, weight: 800, track: 4, col: P.red }); });
  });
}
function scene1(t) {
  const lc = LK('cafeko'), tt = T0('two'), tk = T0('known'), tg = T0('goal'), end = SC(1).t1 - .3;
  cafeScene(t, .1, tt + 2.2, { owner: [lc.t0 - .2, tt + 2.0], you: [tt + .3, tt + 2.0], walk: [.6, 3.4], ownerBow: lc.t0 });
  // two goodbyes, one question
  wipe(t, tt + 2.2, tk - .3, 0, 0, W, 900, () => {
    rise('TWO GOODBYES', 170, 190, { size: 34, weight: 800, track: 8, col: P.red }, seg(t, tt + 2.3, tt + 2.7));
    [['안녕히 가세요', P.blue], ['안녕히 계세요', P.red]].forEach(([w, c], k) => { const y = 280 + k * 260; phraseCells(t, w, 170, y, 150, tt + 2.5 + k * .5, { step: .08, mark: { 3: c } });
      rise('?', 1350, y + 130, { size: 170, weight: 800, col: c }, seg(t, tt + 3.3 + k * .3, tt + 3.7 + k * .3)); });
    rise('WHO IS LEAVING?', 170, 850, { size: 44, weight: 800, track: 4 }, seg(t, tt + 3.6, tt + 4.0));
  });
  // the title card
  wipe(t, tk - .3, end, 0, 0, W, 900, () => {
    const out = tk - .3;
    cline(150, 300, 1000, 300, t, out + .1, end - .3); cline(150, 530, 1000, 530, t, out + .2, end - .25); cline(150, 150, 150, 860, t, out, end - .35);
    const ys = back(seg(t, out + .3, out + .8)); if (ys > 0) rect(96, 96, 160 * ys, 160 * ys, P.yel);
    rise('LESSON 8', 218, 226, { size: 34, weight: 700, track: 8 }, seg(t, out + .5, out + 1.0));
    rise('LEARN KOREAN FROM ZERO', 156, 292, { size: 40, weight: 300, track: 9 }, seg(t, out + .8, out + 1.3));
    rise('GREETINGS', 140, 500, { size: 190, weight: 800, track: -5 }, seg(t, out + 1.0, out + 1.6));
    const hp = back(seg(t, out + 1.6, out + 2.1)); if (hp > 0) rect(146, 570, 200 * hp, 104, P.yel);
    rkr('인사', 166, 650, 76, seg(t, out + 1.8, out + 2.3));
    rise('= GREETING, A BOW', 380, 648, { size: 46, weight: 300, track: 6 }, seg(t, out + 2.0, out + 2.5));
    // the four phrases, one coloured square each
    [['안녕하세요', 'HELLO', P.red], ['감사합니다', 'THANK YOU', P.yel], ['죄송합니다', 'SORRY', P.blue], ['안녕히 가세요', 'GOODBYE', P.ink]].forEach(([w, m, c], k) => {
      const a = tg + .6 + k * .7, y = 250 + k * 150, sq = back(seg(t, a, a + .4));
      if (sq > 0) rect(1300, y - 70, 80 * sq, 80 * sq, c);
      rkr(w, 1410, y, 58, seg(t, a + .1, a + .5)); rise(m, 1414, y + 50, { size: 26, weight: 800, track: 4, col: P.blue }, seg(t, a + .3, a + .7)); });
  });
}

// =====================================================================================
// SCENE 2 · HELLO: 안녕하세요 (peace + are you?), three parts, the bow, all day, the ladder
// =====================================================================================
function scene2(t) {
  const s = SC(2), th = T0('hello'), lh = LK('helloko'), tp = T0('peace'), p0 = T0(['part', 0]), tg = T0('together'), lh2 = LK('helloko2'), tb = T0('bow'), ta = T0('allday'), l0 = T0(['lad', 0]);
  phraseCard(t, '안녕하세요', 'annyeonghaseyo', 'hello', th - .4, tp - .4, lh, { lab: 'HELLO', S: 230 });
  // 안녕 = peace
  wipe(t, tp - .4, p0 - .4, 0, 0, W, 900, () => {
    phraseCells(t, '안녕', 170, 200, 220, tp, {});
    rise('= PEACE', 700, 330, { size: 90, weight: 800, col: P.red }, seg(t, tp + .8, tp + 1.2));
    rise('BEING WELL', 706, 400, { size: 40, weight: 700, track: 6, col: P.blue }, seg(t, tp + 1.1, tp + 1.5));
    const a2 = tp + 2.6; phraseCells(t, '안녕하세요', 170, 560, 150, a2, { step: .1, hl: [0, 1] });
    rise('“ARE YOU AT PEACE?”', 1080, 670, { size: 56, weight: 800, track: 1 }, seg(t, a2 + .9, a2 + 1.4));
    // a calm sun: a half disc over a line
    const sp = eo(seg(t, tp + .5, tp + 1.2)); if (sp > 0) { wedge(1560, 330, 110 * sp, Math.PI, TAU, P.yel); rect(1420, 330, 280 * sp, 8, P.ink); }
  });
  // three parts: 안녕 · 하 · 세요
  const RG = [[0, 1], [2, 2], [3, 4]], RM = ['ANNYEONG', 'HA', 'SEYO'];
  wipe(t, p0 - .4, tb - .4, 0, 0, W, 900, () => {
    let k = 0; for (let i = 0; i < 3; i++) if (t >= T0(['part', i]) - .1) k = i;
    const all = t >= tg - .2;
    rise('IN THREE PARTS', 170, 160, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, p0 - .3, p0));
    phraseCells(t, '안녕하세요', 170, 230, 230, p0 - .3, { step: .06, hl: all ? [0, 4] : RG[k] });
    RG.forEach(([a0, a1], i) => { const pl = T0(['part', i]), x0 = sylX('안녕하세요', 170, 230, a0), x1 = sylX('안녕하세요', 170, 230, a1) + 230;
      rise(RM[i], (x0 + x1) / 2, 580, { size: 56, weight: 800, track: 2, col: i === k && !all ? P.red : P.ink, align: 'center' }, seg(t, pl, pl + .3)); });
    rise('ALL TOGETHER', 170, 720, { size: 50, weight: 800, track: 4, col: P.blue }, seg(t, tg, tg + .4));
    const lk = LKS(['partko', k])[0]; if (lk && !all) speaker(t, 1720, 300, lk.t0, lk.t0 + lk.dur);
    speaker(t, 1720, 300, lh2.t0, lh2.t0 + lh2.dur);
    countdown(t, 1700, 690, 70, ...repWin(lh2), 'YOUR TURN');
  });
  // the bow, then all day
  wipe(t, tb - .4, ta - .4, 0, 0, W, 900, () => {
    rise('A SMALL BOW', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb, tb + .4));
    const bw = .3 * eio(seg(t, tb + 1.2, tb + 1.6)) * (1 - eio(seg(t, tb + 3.2, tb + 3.6)));
    person(700, 820, 200, P.blue, { bow: bw, face: 1 }); person(1220, 820, 200, P.red, { bow: bw, face: -1 });
    bubble(t, 560, 160, 440, 120, 740, 330, tb + 1.0, ta - .5, P.yel, () => kr('안녕하세요', 600, 245, 62));
    rise('A NOD OF THE HEAD IS PERFECT', 170, 880, { size: 34, weight: 800, track: 3 }, seg(t, tb + 2.4, tb + 2.8));
  });
  wipe(t, ta - .4, l0 - .4, 0, 0, W, 900, () => {
    rise('ONE HELLO FOR THE WHOLE DAY', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, ta, ta + .4));
    ['MORNING', 'AFTERNOON', 'EVENING'].forEach((m, k) => { const x = 170 + k * 540, a = ta + .3 + k * .5, p = back(seg(t, a, a + .4)); if (p <= 0) return;
      rect(x, 250, 480 * p, 400, k === 2 ? P.ink : P.tint);
      const sy = [470, 330, 560][k]; if (p > .8) { disc(x + 240, sy, 60, k === 2 ? P.paper : P.yel); if (k === 2) disc(x + 270, sy - 14, 52, P.ink); rect(x, 560, 480, 90, k === 2 ? P.blue : P.blue); }
      rise(m, x, 720, { size: 34, weight: 800, track: 5 }, seg(t, a + .2, a + .6)); rkr('안녕하세요', x, 810, 56, seg(t, a + .4, a + .8), 0, P.red); });
  });
  ladder(t, [['안녕', 'FRIENDS · HI!'], ['안녕하세요', 'ALMOST EVERYONE'], ['안녕하십니까', 'NEWS · VERY FORMAL']], l0 - .4, s.t1 - .3,
    k => { const keys = [0, 2, 1].map(i => T0(['lad', i])); let c = 0; [0, 2, 1].forEach((i, j) => { if (t >= keys[j] - .1) c = i; }); return k === c; },
    { title: 'THREE HELLOS' });
}

// =====================================================================================
// SCENE 3 · THANK YOU: 감사합니다 [감사함니다] (ㅂ before ㄴ sounds ㅁ), 고맙습니다, the answer 아니에요
// =====================================================================================
// written row over said row: the batchim at index j changes letter (red cross on the written one, the new one red in the said row)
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
function scene3(t) {
  const s = SC(3), tt = T0('thanks'), lt = LK('thanksko'), th = T0('hap'), tn = T0('nasal'), lt2 = LK('thanksko2'), tgm = T0('goma'), lg = LK('gomako'), tb = T0('both'), ta = T0('anie'), la = LK('anieko');
  phraseCard(t, '감사합니다', 'gamsahamnida', 'thank you', tt - .4, th - .4, lt, { lab: 'THANK YOU' });
  changePanel(t, '감사합니다', '감사함니다', 2, th - .4, tgm - .4, tn + 1.0, lt2, { rule: 'ㅂ → ㅁ', rep: repWin(lt2) });
  phraseCard(t, '고맙습니다', 'gomapseumnida', 'thank you', tgm - .4, tb - .4, lg, { lab: 'ANOTHER WAY', said: '고맙씀니다', saidAt: lg.t0, rep: repWin(lg) });
  wipe(t, tb - .4, ta - .4, 0, 0, W, 900, () => {
    rise('BOTH ARE POLITE', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb, tb + .4));
    [['감사합니다', 'A LITTLE MORE FORMAL', P.blue], ['고맙습니다', 'A LITTLE WARMER', P.red]].forEach(([w, lab, c], k) => { const x = 170 + k * 820, a = tb + .3 + k * 1.8;
      const p = back(seg(t, a, a + .4)); if (p > 0) rect(x, 260, 720 * p, 420, P.tint);
      rkr(w, x + 50, 450, 110, seg(t, a + .2, a + .6)); rise(lab, x + 54, 560, { size: 36, weight: 800, track: 3, col: c }, seg(t, a + .5, a + .9)); });
  });
  // the answer: 감사합니다 → 아니에요
  wipe(t, ta - .4, s.t1 - .3, 0, 0, W, 900, () => {
    rise('THE ANSWER', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, ta, ta + .4));
    person(420, 860, 170, P.blue, { face: 1 }); person(1500, 860, 170, P.red, { face: -1 });
    bubble(t, 260, 230, 560, 150, 430, 520, ta + .3, s.t1, P.tint, () => kr('감사합니다', 300, 330, 66));
    bubble(t, 1080, 360, 560, 150, 1480, 520, ta + 1.4, s.t1, P.yel, () => kr('아니에요', 1120, 460, 66, P.red));
    rise('ANIEYO', 1084, 580, { size: 48, weight: 800, track: 2, col: P.red }, seg(t, ta + 1.8, ta + 2.2));
    rise('= NOT AT ALL', 1084, 640, { size: 34, weight: 700, track: 4, col: P.blue }, seg(t, ta + 2.0, ta + 2.4));
    speaker(t, 1720, 240, la.t0, la.t0 + la.dur); countdown(t, 1000, 760, 56, ...repWin(la), 'YOUR TURN');
  });
}

// =====================================================================================
// SCENE 4 · SORRY: 죄송합니다, the ㅚ mouth, the sorry ladder, the answer 괜찮아요 (linking callback)
// =====================================================================================
function scene4(t) {
  const s = SC(4), ts = T0('sorry'), ls = LK('sorryko'), tj = T0('joe'), ls2 = LK('sorryko2'), s0 = T0(['sor', 0]), tw = T0('gwaen'), lw = LK('gwaenko'), tr = T0('gwaenrule'), lw2 = LK('gwaenko2');
  phraseCard(t, '죄송합니다', 'joesonghamnida', "I'm sorry", ts - .4, tj - .4, ls, { lab: "I'M SORRY", said: '죄송함니다', saidAt: ls.t0 });
  wipe(t, tj - .4, s0 - .4, 0, 0, W, 900, () => {
    rise('ㅚ · ROUND, THEN OPEN', 170, 170, { size: 30, weight: 800, track: 6, col: P.red, fam: MIX }, seg(t, tj, tj + .4));
    sCell(t, '죄', 170, 240, 360, tj + .1);
    const mm = seg(t, tj + 2.2, tj + 2.8); mouth(820, 420, 220, mm < .5 ? 'oo' : 'uh', 1);
    rise(mm < .5 ? 'ROUND' : 'OPEN', 820, 640, { size: 40, weight: 800, track: 4, align: 'center', col: P.blue }, 1);
    arrow(1000, 420, 1120, 420, P.red, eio(seg(t, tj + 1.6, tj + 2.0)));
    rise('JOE', 1180, 450, { size: 110, weight: 800, col: P.red }, seg(t, tj + 2.6, tj + 3.0));
    phraseCells(t, '죄송합니다', 170, 700, 120, tj + 3.4, { step: .06, hl: [2, 4] });
    rkr('[죄송함니다]', 900, 790, 64, seg(t, tj + 4.0, tj + 4.4), 0, P.red);
    speaker(t, 1720, 260, ls2.t0, ls2.t0 + ls2.dur); countdown(t, 1720, 560, 64, ...repWin(ls2), 'YOUR TURN');
  });
  ladder(t, [['미안해', 'FRIENDS', T0(['sor', 2]) - .2], ['미안해요', 'EVERYDAY', T0(['sor', 1]) - .2], ['죄송합니다', 'VERY POLITE', s0 + .2]], s0 - .4, tw - .4,
    k => { const st = [T0(['sor', 2]), T0(['sor', 1]), s0]; let c = 2; if (t >= st[1] - .1) c = 1; if (t >= st[0] - .1) c = 0; return k === c; }, { title: 'THREE SORRYS' });
  linkPanel(t, { w: '괜찮아요', said: '괜차나요', rom: 'gwaen-cha-na-yo', mean: "it's okay", j: 1, move: 'ㄴ', drop: 'ㅎ' }, tw - .4, s.t1 - .3, tr + 2.4, lw2,
    { S: 160, xr: 1250, romSize: 52, note: 'ㅎ SILENT · ㄴ MOVES' });
  if (t > lw2.t0 + lw2.dur && t < s.t1 - .3) countdown(t, 1720, 470, 56, ...repWin(lw2), 'YOUR TURN');
}

// =====================================================================================
// SCENE 5 · THE TWO GOODBYES: 가세요 (go) to the one leaving, 계세요 (stay) to the one staying
// =====================================================================================
function goStay(t, a, b, which, lk) {
  wipe(t, a, b, 0, 0, W, 900, () => {
    const go = which === 'go', col = go ? P.blue : P.red;
    rise(go ? 'TO THE PERSON WHO IS LEAVING' : 'TO THE PERSON WHO IS STAYING', 170, 170, { size: 30, weight: 800, track: 5, col }, seg(t, a + .1, a + .5));
    // a house; the person walks away from it (go) or stands in its door (stay)
    const hx = 1240; poly([[hx, 440], [hx + 200, 300], [hx + 400, 440]], P.ink); rect(hx + 30, 440, 340, 380, P.tint); rect(hx + 150, 620, 100, 200, P.ink);
    if (go) { const wx = lerp(hx + 200, 1760, eio(seg(t, a + .6, a + 3.2))); person(wx, 820, 130, col, { walk: t > a + .6 && t < a + 3.2 ? (t - a) * 9 : 0 }); arrow(hx + 420, 860, 1780, 860, col, eio(seg(t, a + .6, a + 1.4))); }
    else person(hx + 200, 820, 130, col, { arm: (t - a) * 6 });
    phraseCells(t, go ? '안녕히 가세요' : '안녕히 계세요', 170, 280, 150, a + .5, { step: .08, mark: { 3: col } });
    rise(go ? 'ANNYEONGHI GASEYO' : 'ANNYEONGHI GYESEYO', 170, 560, { size: 56, weight: 800, track: 2, col }, seg(t, a + 1.2, a + 1.6));
    rise(go ? 'GO IN PEACE' : 'STAY IN PEACE', 172, 640, { size: 44, weight: 700, track: 5, col: P.ink }, seg(t, a + 1.5, a + 1.9));
    rise(go ? '가다 = TO GO' : '계시다 = TO STAY (POLITE)', 172, 720, { size: 30, weight: 700, track: 3, col: P.grey, fam: MIX }, seg(t, a + 1.9, a + 2.3));
    speaker(t, 1100, 200, lk.t0, lk.t0 + lk.dur); countdown(t, 1000, 760, 56, ...repWin(lk), 'YOUR TURN');
  });
}
function scene5(t) {
  const s = SC(5), tb = T0('bye'), g1 = T0('go1'), s1 = T0('stay1'), d0 = T0(['diff', 0]), c2 = T0('cafe2'), c3 = T0('cafe3'), lc3 = LK('cafe3ko'), ts = T0('street'), tb2 = T0('bye2');
  wipe(t, tb - .4, g1 - .4, 0, 0, W, 900, () => {
    rise('TWO GOODBYES', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb, tb + .4));
    phraseCells(t, '안녕히', 170, 260, 230, tb + .2, {});
    rise('= IN PEACE', 960, 420, { size: 90, weight: 800, col: P.red }, seg(t, tb + 1.4, tb + 1.8));
    rise('+ GO  OR  + STAY', 172, 660, { size: 56, weight: 800, track: 3, col: P.blue }, seg(t, tb + 2.4, tb + 2.8));
  });
  goStay(t, g1 - .4, s1 - .4, 'go', LK('go1ko'));
  goStay(t, s1 - .4, d0 - .4, 'stay', LK('stay1ko'));
  wipe(t, d0 - .4, c2 - .4, 0, 0, W, 900, () => {
    rise('LISTEN TO THE DIFFERENCE', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, d0, d0 + .4));
    [['가세요', 'GASEYO', 'GO', P.blue], ['계세요', 'GYESEYO', 'STAY', P.red]].forEach(([w, r, m, c], k) => { const x = 170 + k * 820, l = T0(['diff', k]), lk = LKS(['diffko', k])[0];
      phraseCells(t, w, x, 260, 200, l - .1, { step: .1, mark: { 0: c } });
      rise(r, x, 580, { size: 60, weight: 800, track: 2, col: c }, seg(t, l + .2, l + .6)); rise(m, x, 650, { size: 44, weight: 800, track: 6 }, seg(t, l + .4, l + .8));
      if (lk) speaker(t, x + 680, 360, lk.t0, lk.t0 + lk.dur); });
  });
  cafeScene(t, c2 - .4, ts - .4, { owner: [c2 + 3.0, ts - .5], you: [c3 + .3, ts - .5], youSays: '안녕히 계세요', walk: [c2 + .2, c2 + 2.6], instantOwner: false });
  if (t > lc3.t0 - .2 && t < ts - .4) speaker(t, 1720, 120, lc3.t0, lc3.t0 + lc3.dur);
  wipe(t, ts - .4, tb2 - .4, 0, 0, W, 900, () => {
    rise('IN THE STREET · BOTH LEAVING', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, ts, ts + .4));
    rect(120, 820, 1680, 8, P.ink);
    const u = eio(seg(t, ts + 1.6, ts + 4.0)), wv = t > ts + 1.6 && t < ts + 4 ? (t - ts) * 9 : 0;
    person(lerp(820, 300, u), 820, 140, P.blue, { walk: wv, face: -1 }); person(lerp(1100, 1620, u), 820, 140, P.red, { walk: wv, face: 1 });
    bubble(t, 170, 280, 560, 130, 600, 520, ts + .6, tb2 - .5, P.tint, () => kr('안녕히 가세요', 205, 370, 60, P.blue));
    bubble(t, 1190, 280, 560, 130, 1300, 520, ts + 1.0, tb2 - .5, P.tint, () => kr('안녕히 가세요', 1225, 370, 60, P.red));
  });
  wipe(t, tb2 - .4, s.t1 - .3, 0, 0, W, 900, () => {
    rise('WITH FRIENDS', 170, 170, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, tb2, tb2 + .4));
    phraseCells(t, '안녕', 170, 260, 260, tb2 + .2, {});
    rise('HELLO', 900, 380, { size: 90, weight: 800, col: P.blue }, seg(t, tb2 + 1.4, tb2 + 1.8));
    equals(860, 470, 60, P.ink, seg(t, tb2 + 2.0, tb2 + 2.4));
    rise('GOODBYE', 900, 590, { size: 90, weight: 800, col: P.red }, seg(t, tb2 + 2.4, tb2 + 2.8));
  });
}

// =====================================================================================
// SCENE 6 · PRACTICE: a café visit in eight lines, then eight situations (say it first, then listen)
// =====================================================================================
const DIA = [['you', '안녕하세요', 'annyeonghaseyo', 'You walk in.'], ['owner', '안녕하세요', 'annyeonghaseyo', 'Hello!'],
  ['you', '감사합니다', 'gamsahamnida', 'You get your coffee.'], ['owner', '아니에요', 'anieyo', 'Not at all.'],
  ['you', '죄송합니다', 'joesonghamnida', 'Oops! A cup falls.'], ['owner', '괜찮아요', 'gwaenchanayo', "It's okay."],
  ['you', '안녕히 계세요', 'annyeonghi gyeseyo', 'You leave.'], ['owner', '안녕히 가세요', 'annyeonghi gaseyo', 'The owner stays.']];
const SIT = [['You meet your teacher in the morning.', '안녕하세요', 'annyeonghaseyo'], ['A shop assistant gives you your change.', '감사합니다', 'gamsahamnida'],
  ["You step on someone's foot on the subway.", '죄송합니다', 'joesonghamnida'], ['A guest is leaving your home.', '안녕히 가세요', 'annyeonghi gaseyo'],
  ["You leave your friend's parents' home.", '안녕히 계세요', 'annyeonghi gyeseyo'], ['Someone says sorry to you.', '괜찮아요', 'gwaenchanayo'],
  ['You see your best friend at school.', '안녕', 'annyeong'], ['A friend thanks you for your help.', '아니에요', 'anieyo']];
function scene6(t) {
  const s = SC(6), td = T0('dia'), tdd = T0('diadone'), tr = T0('rules');
  // the chat: YOU on the left (blue), OWNER on the right (yellow); the last four lines stay on screen
  const d0 = LK(['dia', 0]).t0 - .7;
  wipe(t, td - .4, d0, 0, 0, W, 900, () => {
    cafe(t, td - .2, 120, 820);
    person(420, 650, 150, P.yel, { face: 1 }); person(1320, 820, 150, P.blue, { face: -1 });
    rise('8 LINES', 760, 330, { size: 120, weight: 800, track: -2, col: P.red }, seg(t, td + .3, td + .8));
    rise('A WHOLE CAFÉ VISIT', 766, 400, { size: 34, weight: 700, track: 6 }, seg(t, td + .5, td + 1.0));
    for (let k = 0; k < 8; k++) { const p = back(seg(t, td + 1 + k * .12, td + 1.4 + k * .12)); if (p > 0) rect(766 + k * 54, 440, 40 * p, 40 * p, k % 2 ? P.yel : P.tint); }
  });
  wipe(t, d0, tr - .4, 0, 0, W, 900, () => {
    rise('A WHOLE CAFÉ VISIT', 170, 140, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, td, td + .4));
    rise('LISTEN AND FOLLOW', 170 + measure('A WHOLE CAFÉ VISIT', 30, 800, SANS, 6) + 30, 140, { size: 30, weight: 500, track: 6 }, seg(t, td + .3, td + .7));
    let cur = -1; DIA.forEach((_, i) => { if (t >= LK(['dia', i]).t0 - .3) cur = i; });
    const first = Math.max(0, cur - 3), sc = cur > 3 ? eio(seg(t, LK(['dia', cur]).t0 - .3, LK(['dia', cur]).t0)) : 1;
    g.save(); g.beginPath(); g.rect(0, 175, W, 715); g.clip();
    DIA.forEach(([who, w, rom, note], i) => {
      if (i > cur || i < first - 1) return;
      const l = LK(['dia', i]), slot = i - first, y = 200 + slot * 170 + (cur > 3 ? (1 - sc) * 170 : 0), you = who === 'you';
      const bw = 760, x = you ? 170 : 1750 - bw, p = back(seg(t, l.t0 - .3, l.t0), 1.3); if (p <= 0) return;
      rect(x, y, bw * p, 140, you ? P.tint : P.yel);
      if (p > .8) { kr(w, x + 30, y + 78, 56, you ? P.blue : P.ink); text(rom.toUpperCase(), x + 32, y + 120, { size: 24, weight: 800, track: 2, col: P.red });
        text(note.toUpperCase(), x + bw - 24, y + 120, { size: 20, weight: 700, track: 2, col: P.grey, align: 'right' });
        text(you ? 'YOU' : 'OWNER', you ? x + bw + 20 : x - 20, y + 80, { size: 22, weight: 800, track: 3, col: you ? P.blue : P.red, align: you ? 'left' : 'right' }); }
      if (i === cur) speaker(t, x + bw - 60, y + 50, l.t0, l.t0 + l.dur, you ? P.blue : P.red);
    });
    g.restore();
  });
  // the rules card
  const s0 = LK(['sit', 0]).t0 - .4;
  wipe(t, tr - .4, s0, 0, 0, W, 900, () => {
    rise('YOUR TURN', 170, 300, { size: 150, weight: 800, track: -3, col: P.red }, seg(t, tr, tr + .5));
    [['1', 'READ THE SITUATION'], ['2', 'SAY THE PHRASE OUT LOUD'], ['3', 'LISTEN AND CHECK']].forEach(([n, m], k) => {
      const aa = tr + .6 + k * .5, y = 470 + k * 120, p = back(seg(t, aa, aa + .4));
      if (p > 0) { disc(220, y - 18, 40 * p, [P.blue, P.yel, P.red][k]); if (p > .8) text(n, 220, y - 4, { size: 44, weight: 800, align: 'center', col: k === 1 ? P.ink : P.paper }); }
      rise(m, 300, y, { size: 52, weight: 700, track: 3 }, seg(t, aa + .1, aa + .5)); });
  });
  // situations
  SIT.forEach(([sit, w, rom], i) => {
    const le = LK(['sit', i]), lk = LK(['sitko', i]), a = le.t0 - .4, b = i < SIT.length - 1 ? LK(['sit', i + 1]).t0 - .4 : T0('done') - .4;
    wipe(t, a, b, 0, 0, W, 900, () => {
      rise(`SITUATION ${i + 1} / ${SIT.length}`, 170, 160, { size: 30, weight: 800, track: 6, col: P.red }, seg(t, a + .1, a + .5));
      rise('SAY IT FIRST → THEN LISTEN', 1750, 160, { size: 26, weight: 700, track: 4, align: 'right' }, seg(t, a + .2, a + .6));
      font(68, 800, SANS, 0); const ls = wrap(sit.toUpperCase(), 1300);
      ls.forEach((ln, k) => rise(ln, 170, 300 + k * 84, { size: 68, weight: 800, track: -1 }, seg(t, a + .2 + k * .1, a + .6 + k * .1)));
      countdown(t, 1640, 560, 80, le.t0 + le.dur + .1, lk.t0 - .1, 'SAY IT');
      const rp = seg(t, lk.t0 - .1, lk.t0 + .25);
      if (rp > 0) { const yy = 420 + ls.length * 84; rect(160, yy, (phraseW(w, 130) + 40) * eo(rp), 170, P.yel);
        phraseCells(t, w, 180, yy + 20, 130, lk.t0 - .1, { step: .05 }); rise(rom.toUpperCase(), 180, yy + 240, { size: 50, weight: 800, track: 2, col: P.red }, seg(t, lk.t0 + .1, lk.t0 + .5)); }
      speaker(t, 1640, 300, lk.t0, lk.t0 + lk.dur);
      for (let k = 0; k < SIT.length; k++) rect(170 + k * 34, 860, 22, 22, k < i ? P.ink : k === i ? P.red : P.tint);
    });
  });
  const tdn = T0('done');
  wipe(t, tdn - .4, s.t1 - .3, 0, 0, W, 900, () => { rise('GREAT!', 170, 460, { size: 220, weight: 800, col: P.red }, seg(t, tdn, tdn + .5)); rise('PAUSE AND PRACTISE AGAIN', 180, 560, { size: 44, weight: 300, track: 6 }, seg(t, tdn + .4, tdn + .9)); });
}

// =====================================================================================
// SCENE 7 · mini quiz
// =====================================================================================
const QUIZ = [{ q: "What does 안녕 mean?", txt: ['THANK YOU', 'PEACE', 'SORRY'], ans: 1 }, { q: 'How do Koreans say it?', show: '감사합니다', txt: ['GAMSA-HAP-NIDA', 'GAMSA-HAM-NIDA', 'GAMSA-HAN-NIDA'], ans: 1 },
  { q: 'Leaving a shop. You say…', words: ['안녕히 가세요', '안녕히 계세요', '안녕하세요'], ans: 1 }, { q: 'When do you say it?', txt: ['SOMEONE THANKS YOU', 'SOMEONE SAYS SORRY', 'YOU MEET A FRIEND'], ans: 1 }];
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
        else text(Q7.words[k], x + BW / 2, y + BH / 2 + 4, { size: 58, weight: 700, fam: KR, align: 'center', base: 'middle', col: dim ? P.tint : P.ink });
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
    [['안녕하세요', 'HELLO', P.red], ['감사합니다', 'THANK YOU', P.yel], ['죄송합니다', 'SORRY', P.blue], ['안녕히 가세요', 'GOODBYE · YOU STAY', P.ink], ['안녕히 계세요', 'GOODBYE · YOU LEAVE', P.ink]].forEach(([w, m, c], k) => {
      const aa = a + .3 + k * .5, x = 170 + (k % 2) * 820, y = 300 + ((k / 2) | 0) * 170, sq = back(seg(t, aa, aa + .4));
      if (sq > 0) rect(x, y - 60, 60 * sq, 60 * sq, c);
      rkr(w, x + 90, y, 64, seg(t, aa + .1, aa + .5)); rise(m, x + 94, y + 48, { size: 24, weight: 800, track: 3, col: P.blue }, seg(t, aa + .3, aa + .7)); });
    const p = back(seg(t, t2 + 1.4, t2 + 1.8)); if (p > 0) { rect(1000, 640, 720 * p, 120, P.yel); if (p > .9) { text('LEAVING THE CAFÉ?', 1030, 690, { size: 28, weight: 800, track: 3 }); kr('안녕히 계세요', 1030, 745, 46, P.red); } }
  });
  wipe(t, tn - .4, END - .4, 0, 0, W, 900, () => {
    rise('NEXT · LESSON 9', 160, 220, { size: 32, weight: 700, track: 6, col: P.red }, seg(t, tn, tn + .5));
    rise('INTRODUCE YOURSELF', 152, 360, { size: 120, weight: 800, track: -3 }, seg(t, tn + .2, tn + .8));
    rise('YOUR NAME AND WHERE YOU ARE FROM', 160, 430, { size: 36, weight: 300, track: 6 }, seg(t, tn + .6, tn + 1.1));
    const le = enOf('next'), b = le.t0 + le.dur * .4;
    [['저는', 'I'], ['… 입니다', 'AM …']].forEach(([w, m], k) => { const aa = b + k * .8, y = 580 + k * 100;
      rkr(w, 160, y, 64, seg(t, aa, aa + .4)); rise(m, 520, y - 4, { size: 36, weight: 800, track: 4, col: P.blue }, seg(t, aa + .2, aa + .6)); });
    const tb = T0('bye'), bp = back(seg(t, tb + .5, tb + 1));
    if (bp > 0) { rect(1380, 640, 380 * bp, 110, P.red); if (bp > .9) text('SUBSCRIBE', 1570, 698, { size: 46, weight: 800, track: 4, col: P.light, align: 'center', base: 'middle' }); }
  });
}
function endScreen(t) {
  const a = END;
  cline(140, 300, 1780, 300, t, a, 1e9, P.grey); cline(140, 860, 1780, 860, t, a + .1, 1e9, P.grey);
  ['안', '녕', '히'].forEach((c, i) => syl3(c, 150 + i * 160, 150, 120, t, a + .2 + i * .1, { tb: a + .8 + i * .1 }));
  rise('THANK YOU FOR LEARNING WITH US!', 152, 450, { size: 92, weight: 800, track: -2 }, seg(t, a + .6, a + 1.2));
  rise('SUBSCRIBE FOR MORE KOREAN LESSONS!', 156, 560, { size: 56, weight: 300, track: 6, col: P.blue }, seg(t, a + 1.0, a + 1.6));
  const bp = back(seg(t, a + 1.4, a + 1.9)); if (bp > 0) rect(160, 640, (measure('NEXT: LESSON 9 – INTRODUCE YOURSELF', 50, 800, SANS, 1) + 60) * bp, 120, P.yel);
  rise('NEXT: LESSON 9 – INTRODUCE YOURSELF', 190, 720, { size: 50, weight: 800, track: 1 }, seg(t, a + 1.8, a + 2.3));
  disc(1700, lerp(560, 700, back(seg(t, a + 1.6, a + 2.1), 1.2)), 60 * clamp(seg(t, a + 1.6, a + 1.8) * 3), P.red);
  rise('LEARN KOREAN FROM ZERO · 감사합니다', 160, 940, { size: 30, weight: 700, fam: KR, track: 4 }, seg(t, a + 2.4, a + 2.9));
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
