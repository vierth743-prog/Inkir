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
