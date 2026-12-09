// "Great Zimbabwe" — vertical Short (1080×1920), Lemo-Opuscar Silhouette Rhythm (TREATMENT.md).
// One shot per narration line. Black silhouettes on the sunset, three layers (F silhouettes, R reflections, X water light)
// composited by sky.js. Poses and stones land on a 96 BPM grid; the sky sinks from gold to violet as the story goes on.
// Page contract: window.READY, render(t), DUR, EV, SUBS; ?subs=0 hides captions. Everything depends on t only.
(async function () {
const W = 1080, H = 1920, K = H / 1920, PI = Math.PI, TAU = PI * 2;
const NOSUB = new URLSearchParams(location.search).get('subs') === '0';
const TL = await (await fetch('timeline.json')).json(), L = TL.lines;
const DUR = TL.dur; window.DUR = DUR;
const BPM = 96, B = 60 / BPM;
const G = document.getElementById('g'); G.width = W; G.height = H;
const O = document.getElementById('o'); O.width = W; O.height = H;
const octx = O.getContext('2d');
function layer() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
const LF = layer(), LR = layer(), LX = layer();
const fctx = LF.getContext('2d'), rctx = LR.getContext('2d'), xctx = LX.getContext('2d');
let draw = null; try { draw = SKY.make(G); } catch (e) { console.warn('no webgl: ' + e.message); }
const { hash, lerp } = SHAPES;

// ------------------------------------------------------------------ easing, timing
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eio = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => 1 - Math.pow(1 - cl(x), 3);
const ein = x => Math.pow(cl(x), 3);
const lin = x => cl(x);
const eback = x => { x = cl(x); const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const env = (t, a, b) => cl((t - a) / (b - a));
function seg(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [a, va, e] = keys[i], [b, vb] = keys[i + 1]; if (t <= b) return lerp(va, vb, (e || eio)((t - a) / (b - a))); }
  return keys[keys.length - 1][1];
}
const snap = t => Math.round(t / B) * B;                       // nearest beat
const T = i => L[i].t0;                                         // line start (0-based)
const WT = (i, w, k = 0) => { const m = L[i].words.filter(x => x[0] === w); return m[k] ? m[k][1] : L[i].t0; };   // word start
// shot cuts: on the beat just before each line
const CUT = L.map((l, i) => i ? Math.floor(l.t0 / B) * B : 0); CUT.push(DUR + 1);
const END = TL.end;

// ------------------------------------------------------------------ camera (same pinhole as the style demo)
function project(cam, x, y, z) {
  const zz = Math.max(.05, z - (cam.cz || 0)), fpx = cam.f * H;
  return [W / 2 + ((x - cam.cx) / zz - cam.yaw) * fpx, cam.hor * H + ((cam.ch - y) / zz) * fpx, fpx / zz];
}
function place(ctx, cam, x, y, z, s, face, refl, rot) {
  const p = project(cam, x, refl ? -y : y, z), sc = p[2] * s;
  const c = Math.cos(rot || 0), sn = Math.sin(rot || 0), ys = refl ? sc : -sc;
  ctx.setTransform(sc * face * c, ys * sn, -sc * face * sn, ys * c, p[0], p[1]);
}
function both(cam, x, y, z, s, face, fn, rot, noRefl) {
  const wl = project(cam, x, 0, z)[1];
  for (const [ctx, refl] of [[fctx, false], [rctx, true]]) {
    if (refl && noRefl) continue;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath();
    if (refl) ctx.rect(-10, wl, W + 20, H - wl + 20); else ctx.rect(-10, -10, W + 20, wl + 10);
    ctx.clip(); ctx.beginPath();
    place(ctx, cam, x, y, z, s, face, refl, rot); fn(ctx); ctx.restore();
  }
}
function clear() {
  for (const c of [fctx, rctx, xctx]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = '#000'; c.strokeStyle = '#000'; c.filter = 'none'; c.globalAlpha = 1; }
  xctx.fillStyle = '#fff'; xctx.strokeStyle = '#fff';
}

// ------------------------------------------------------------------ water light
function ring(cam, x, z, r, al, lw) {
  if (al <= .003 || r <= 0) return;
  const p = project(cam, x, 0, z), rx = r * p[2], ry = Math.max(.5, rx * cam.ch / Math.max(.05, z - (cam.cz || 0)));
  if (p[0] + rx < -50 || p[0] - rx > W + 50 || p[1] - ry > H + 20 || p[1] + ry < cam.hor * H - 4) return;
  xctx.globalAlpha = cl(al); xctx.lineWidth = Math.max(1, lw * K);
  xctx.beginPath(); xctx.ellipse(p[0], p[1], rx, ry, 0, 0, TAU); xctx.stroke(); xctx.globalAlpha = 1;
  const g = Math.max(1.2, lw * 1.1 * K), d = Math.min(rx * .2, g * 1.3);
  rctx.save(); rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.globalAlpha = cl(al * .55); rctx.lineWidth = g; rctx.strokeStyle = '#000';
  rctx.beginPath(); rctx.ellipse(p[0], p[1] + d * .25, Math.max(.5, rx - d), Math.max(.4, ry - d * ry / Math.max(rx, 1)), 0, 0, TAU); rctx.stroke(); rctx.restore();
}
function ripple(cam, x, z, age, big, sc) {
  if (age < 0 || age > 1.8) return; sc = sc || 1;
  for (let j = 0; j < (big ? 3 : 2); j++) {
    const a = age - j * .16; if (a <= 0) continue;
    ring(cam, x, z, (.04 + (big ? .55 : .38) * Math.pow(a, .6)) * sc, Math.pow(1 - a / 1.8, 2) * (big ? .9 : .7) * (j ? .6 : 1), 2.2);
  }
}
function bead(cam, x, y, z, r, al) {   // a bright droplet / glass bead in the light layer
  const p = project(cam, x, y, z), rr = Math.max(1.2, r * p[2]);
  xctx.globalAlpha = al == null ? .95 : al; xctx.beginPath(); xctx.arc(p[0], p[1], rr, 0, TAU); xctx.fill(); xctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ shapes (local metres, y up, filled black)
const J = (s, k) => hash(s * 13.7 + k * 7.1) - .5;   // jitter
// dry-stone edge: a side of a wall made of courses (steps every course, a little in and out)
function courses(ctx, x0, y0, x1, y1, ch, amp, seed, first) {
  const n = Math.max(1, Math.round(Math.abs(y1 - y0) / ch));
  for (let k = 0; k <= n; k++) {
    const u = k / n, x = lerp(x0, x1, u) + (k && k < n ? J(seed, k) * amp : 0), y = lerp(y0, y1, u);
    if (k === 0 && first) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    if (k < n) ctx.lineTo(x, y + (y1 - y0) / n);
  }
}
function tower(ctx, seed) {   // the Conical Tower: ~10 m high, ~5.5 m across at the base, dry stone, slightly rounded top
  ctx.beginPath();
  const lx = y => -(2.75 - 1.55 * Math.pow(y / 10, 1.05)), rx = y => 2.75 - 1.6 * Math.pow(y / 10, 1.05);
  ctx.moveTo(lx(0), -.2);
  for (let y = 0; y <= 9.6; y += .3) { ctx.lineTo(lx(y) + J(seed, y * 3) * .07, y); ctx.lineTo(lx(y) + J(seed, y * 3) * .07, y + .3); }
  // top: a few courses missing, uneven
  const top = [[-1.15, 9.9], [-.8, 10.05], [-.45, 10.0], [-.2, 10.12], [.25, 10.05], [.55, 9.95], [.8, 9.9], [1.1, 9.75]];
  for (const [x, y] of top) { ctx.lineTo(x, y); ctx.lineTo(x + .3, y); }
  for (let y = 9.6; y >= 0; y -= .3) { ctx.lineTo(rx(y) + J(seed + 3, y * 3) * .07, y + .3); ctx.lineTo(rx(y) + J(seed + 3, y * 3) * .07, y); }
  ctx.lineTo(rx(0), -.2); ctx.closePath(); ctx.fill();
}
function boulder(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fill(); }
function kopje(ctx, w, h, seed) {   // granite hill with balanced boulders, base below the waterline
  ctx.beginPath(); ctx.moveTo(-w / 2, -1);
  for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(-w / 2, w / 2, u); ctx.lineTo(x, h * Math.pow(Math.sin(PI * u), .8) * (.75 + .5 * hash(seed + i))); }
  ctx.lineTo(w / 2, -1); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const u = .12 + .76 * hash(seed * 3 + i), x = lerp(-w / 2, w / 2, u), base = h * Math.pow(Math.sin(PI * u), .8) * .8;
    const r = h * (.12 + .16 * hash(seed + i * 5));
    boulder(ctx, x, base + r * .7, r * (1.1 + .5 * hash(i + seed)), r * .8, J(seed, i) * .6);
    if (hash(seed + i * 9) > .55) boulder(ctx, x + J(seed, i + 3) * r, base + r * 1.9, r * .7, r * .55, J(seed, i + 7));
  }
}
// enclosure wall seen side-on: top made of stones, height h(x) — rises course by course in shot 2
function wallStrip(ctx, x0, x1, hAt, seed, sw) {
  sw = sw || .6; ctx.beginPath(); ctx.moveTo(x0, -1);
  for (let x = x0; x < x1; x += sw) { const h = hAt(x) + J(seed, Math.round(x / sw)) * .1; ctx.lineTo(x, h); ctx.lineTo(x + sw * .96, h); }
  ctx.lineTo(x1, -1); ctx.closePath(); ctx.fill();
}
function person(ctx, P) {   // a worker, 1.7 m; P: {la, ra: [shoulder, elbow] angles from straight down (rad, + forward), lean, crouch, stone: [x,y]|null, legs}
  const lean = P.lean || 0, cr = P.crouch || 0, hip = .92 - cr;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // legs
  ctx.lineWidth = .13;
  const lg = P.legs || [-.08, .1];
  for (const fx of lg) { ctx.beginPath(); ctx.moveTo(lean * .1, hip); ctx.lineTo(fx * .7 + cr * .25, hip * .5); ctx.lineTo(fx, .02); ctx.stroke(); }
  // torso
  const sx = Math.sin(lean) * .55, sy = hip + Math.cos(lean) * .55;
  ctx.lineWidth = .26; ctx.beginPath(); ctx.moveTo(0, hip); ctx.lineTo(sx, sy); ctx.stroke();
  ctx.beginPath(); ctx.arc(sx + Math.sin(lean) * .2, sy + Math.cos(lean) * .2, .11, 0, TAU); ctx.fill();
  // arms: a = [shoulder angle, elbow bend] measured from hanging down; positive swings forward (+x)
  ctx.lineWidth = .085;
  const hands = [];
  for (const a of [P.la, P.ra]) {
    const e1 = [sx + Math.sin(a[0]) * .3, sy - Math.cos(a[0]) * .3], b = a[0] + a[1];
    const e2 = [e1[0] + Math.sin(b) * .28, e1[1] - Math.cos(b) * .28];
    ctx.beginPath(); ctx.moveTo(sx, sy - .03); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.stroke(); hands.push(e2);
  }
  ctx.restore();
  return hands;
}
function stone(ctx, x, y, w, h, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2 + .01); ctx.lineTo(w / 2 - .02, h / 2); ctx.lineTo(-w / 2 + .03, h / 2 - .01); ctx.closePath(); ctx.fill(); ctx.restore(); }
function dhow(ctx, sail) {   // a lateen-rigged trading boat, ~15 m, facing +x
  ctx.beginPath();
  ctx.moveTo(-7.2, 2.0); ctx.lineTo(-6.6, 1.2); ctx.quadraticCurveTo(-3, -.6, 3, -.4); ctx.quadraticCurveTo(6.2, -.1, 8.4, 2.3); ctx.lineTo(7.6, 2.3);
  ctx.lineTo(6.5, 1.5); ctx.lineTo(-5.5, 1.5); ctx.lineTo(-6.4, 2.2); ctx.closePath(); ctx.fill();
  ctx.fillRect(-6.9, 1.9, 1.4, .5);                          // stern deck house
  ctx.beginPath(); ctx.moveTo(.6, 1.4); ctx.lineTo(.9, 1.4); ctx.lineTo(1.25, 12.5); ctx.lineTo(1.0, 12.5); ctx.closePath(); ctx.fill();   // mast, raked forward
  // yard: a long spar slanting across the mast, the lateen sail hangs below it
  const y0 = [-5.2, 4.2], y1 = [8.6, 15.2];
  ctx.lineWidth = .22; ctx.beginPath(); ctx.moveTo(y0[0], y0[1]); ctx.lineTo(y1[0], y1[1]); ctx.stroke();
  const bel = sail == null ? 1 : sail;
  ctx.beginPath(); ctx.moveTo(y0[0] + .3, y0[1] + .1); ctx.lineTo(y1[0] - .4, y1[1] - .35);
  ctx.quadraticCurveTo(5.5 + 1.6 * bel, 8, 1.6, 2.2); ctx.quadraticCurveTo(-1.5, 2.6, y0[0] + .3, y0[1] + .1); ctx.closePath(); ctx.fill();
  ctx.lineWidth = .05; ctx.beginPath(); ctx.moveTo(8.4, 2.3); ctx.lineTo(y1[0] - .2, y1[1] - .5); ctx.stroke();   // forestay
}
const MEI = [[.028, .40], [.036, .392], [.034, .372], [.05, .36], [.105, .33], [.128, .29], [.12, .22], [.095, .13], [.07, .05], [.066, .012], [.074, 0]];   // meiping profile (porcelain)
function vase(ctx, prof) {
  ctx.beginPath(); ctx.moveTo(0, prof[0][1]);
  for (const [x, y] of prof) ctx.lineTo(x, y);
  for (let i = prof.length - 1; i >= 0; i--) ctx.lineTo(-prof[i][0], prof[i][1]);
  ctx.closePath(); ctx.fill();
}
const EWER = [[.03, .34], [.034, .30], [.03, .26], [.06, .22], [.1, .16], [.11, .1], [.09, .04], [.06, .012], [.068, 0]];
function ewer(ctx) {   // a Persian glazed jug: body + handle + spout
  vase(ctx, EWER);
  ctx.lineWidth = .018; ctx.beginPath(); ctx.moveTo(-.04, .30); ctx.bezierCurveTo(-.17, .32, -.17, .16, -.09, .12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(.08, .19); ctx.lineTo(.17, .29); ctx.lineTo(.18, .285); ctx.lineTo(.1, .16); ctx.closePath(); ctx.fill();
}
function baobab(ctx, seed) {   // ~16 m, a thick trunk and short twisted branches
  ctx.beginPath(); ctx.moveTo(-2.2, -.5); ctx.bezierCurveTo(-1.6, 3, -1.4, 7, -1.1, 10.5); ctx.lineTo(1.3, 10.5); ctx.bezierCurveTo(1.5, 7, 1.8, 3, 2.4, -.5); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -1.2 + 2.4 * i / 8 + J(seed, i) * .25, l = 2.6 + 2.2 * hash(seed + i);
    const x0 = lerp(-1, 1.2, i / 8), y0 = 10.2, x1 = x0 + Math.sin(a) * l, y1 = y0 + Math.cos(a) * l * .8;
    ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + Math.sin(a) * l * .3 + J(seed, i + 9), y0 + l * .5, x1, y1); ctx.stroke();
    for (let k = 0; k < 3; k++) { const b = a + (k - 1) * .7 + J(seed, i * 3 + k) * .3, m = .8 + hash(i * 7 + k + seed); ctx.lineWidth = .16; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.sin(b) * m, y1 + Math.cos(b) * m * .9); ctx.stroke(); }
  }
}
function birdPillar(ctx) {   // the carved soapstone bird of Great Zimbabwe on its column (column ~1.2 m, bird ~0.4 m)
  // column with a carved chevron band (notched edge) and a ring under the bird
  ctx.beginPath(); ctx.moveTo(-.13, 0);
  for (let y = 0; y <= 1.2; y += .06) { const n = y > .55 && y < .95 ? (Math.round(y / .06) % 2 ? .02 : 0) : 0; ctx.lineTo(-.13 + n, y); }
  ctx.lineTo(-.16, 1.2); ctx.lineTo(-.16, 1.25); ctx.lineTo(.16, 1.25); ctx.lineTo(.16, 1.2);
  for (let y = 1.2; y >= 0; y -= .06) { const n = y > .55 && y < .95 ? (Math.round(y / .06) % 2 ? .02 : 0) : 0; ctx.lineTo(.13 - n, y); }
  ctx.closePath(); ctx.fill();
  // the bird: upright body, folded wings, a short beak; legs fused to a block (as carved), facing +x
  ctx.beginPath();
  ctx.moveTo(-.06, 1.25); ctx.lineTo(.07, 1.25); ctx.lineTo(.07, 1.33);           // feet block
  ctx.bezierCurveTo(.13, 1.36, .14, 1.48, .11, 1.56);                               // breast
  ctx.bezierCurveTo(.1, 1.6, .1, 1.63, .115, 1.655);                                // neck
  ctx.lineTo(.17, 1.64); ctx.lineTo(.12, 1.68);                                     // beak
  ctx.bezierCurveTo(.1, 1.71, .05, 1.71, .04, 1.67);                                // head
  ctx.bezierCurveTo(.0, 1.6, -.03, 1.56, -.07, 1.5);                                // back
  ctx.lineTo(-.16, 1.31); ctx.lineTo(-.13, 1.29); ctx.lineTo(-.05, 1.36);          // tail down to the ring
  ctx.closePath(); ctx.fill();
}
function rockSlab(ctx, w) { ctx.beginPath(); ctx.moveTo(-w / 2, -.3); ctx.lineTo(-w / 2 + .05, 0); for (let i = 0; i <= 12; i++) ctx.lineTo(lerp(-w / 2 + .05, w / 2 - .05, i / 12), .004 * J(3, i)); ctx.lineTo(w / 2, -.3); ctx.closePath(); ctx.fill(); }
function gulls(cam, t, list) {   // [x, y, z, s, vx, phase]
  for (const [x, y, z, s, vx, ph] of list) both(cam, x + vx * t, y + .3 * Math.sin(t * 1.3 + ph), z, s, vx < 0 ? -1 : 1, c => SHAPES.gull(c, t * 3.2 + ph), 0, true);
}

// ------------------------------------------------------------------ the sky clock
const skyPh = t => seg(t, [[0, .02], [CUT[3], .22], [CUT[5], .36], [CUT[6], .5], [CUT[7], .6], [CUT[8], .78], [END, .95], [DUR, 1]]);

// ------------------------------------------------------------------ events (for the score and foley)
const EV = window.EV = [];
const ev = (t, type, o) => EV.push(Object.assign({ t: +t.toFixed(4), type }, o || {}));
L.forEach(l => ev(l.t0, 'vo', { id: l.id, dur: l.dur }));
CUT.slice(1, -1).forEach((c, i) => ev(c, 'cut', { i: i + 1 }));

// ------------------------------------------------------------------ words on the water (screen space)
const CREAM = '#FFF3E4';
const WORDS = [];   // {text, x, y, t0, t1, size, font, strike}
function word(text, x, y, t0, t1, size, font, o) { WORDS.push(Object.assign({ text, x, y, t0, t1, size, font: font || 'Anton' }, o || {})); ev(t0, 'word', { text }); }
function drawWord(w, t) {
  if (t < w.t0 || t >= w.t1) return;
  const u = env(t, w.t0, w.t0 + .22), e = eback(u), out = w.t1 < 900 ? env(t, w.t1 - .25, w.t1) : 0;
  octx.save(); octx.font = `${w.font === 'Anton' ? 400 : 500} ${w.size * K}px ${w.font}`; octx.fillStyle = CREAM; octx.globalAlpha = cl(u * 1.6) * (1 - out);
  octx.textBaseline = 'alphabetic';
  octx.fillText(w.text, w.x * K, (w.y - (1 - e) * 40) * K);
  const tw = octx.measureText(w.text).width;
  if (w.strike != null && t > w.strike) {   // struck through on the beat
    const s = eout(env(t, w.strike, w.strike + .18));
    octx.fillStyle = '#FFD0A0'; octx.fillRect(w.x * K - 8, (w.y - w.size * .36) * K, (tw + 16) * s, Math.max(4, w.size * .09) * K);
  }
  octx.restore();
  const a = t - w.t0 - .12;
  if (a > 0 && a < 1.4 && !w.noRing) {
    octx.save(); octx.strokeStyle = '#FFD9A8'; octx.globalAlpha = .55 * Math.pow(1 - a / 1.4, 2) * (1 - out); octx.lineWidth = 1.8 * K;
    const rx = tw * .35 + 120 * K * Math.pow(a, .6), ry = rx * .09;
    octx.beginPath(); octx.ellipse(w.x * K + tw / 2, (w.y + 26) * K, rx, ry, 0, 0, TAU); octx.stroke(); octx.restore();
  }
}

// ------------------------------------------------------------------ subtitles (cream, left, on the lower water)
const SUBS = window.SUBS = L.map((l, i) => ({ id: l.id, t0: l.t0 - .05, t1: Math.min(l.t0 + Math.max(1.8, l.dur + .6), L[i + 1] ? L[i + 1].t0 - .08 : 1e9), text: l.sub }));
const SX = 72, SY = 1560, SW = 900, SLH = 58;
function wrap(text, font, maxW) { octx.font = font; const out = []; let cur = ''; for (const w of text.split(' ')) { const n = cur ? cur + ' ' + w : w; if (octx.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; }
function drawSubs(t) {
  if (NOSUB) return; const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const f = `500 ${50 * K}px BarlowC`, lines = wrap(s.text, f, SW * K);
  const a = Math.min(env(t, s.t0, s.t0 + .12), 1 - env(t, s.t1 - .12, s.t1));
  octx.save(); octx.font = f; octx.fillStyle = CREAM; octx.globalAlpha = a; octx.textBaseline = 'alphabetic';
  lines.forEach((ln, i) => octx.fillText(ln, SX * K, (SY + i * SLH) * K)); octx.restore();
}

// ------------------------------------------------------------------ the shots
const SHOTS = [];
const shot = (i, fn) => SHOTS.push({ t0: CUT[i], t1: CUT[i + 1], fn });
const sunAt = (u, v, R) => ({ sun: [u, v], sunR: R });
const beatsIn = (a, b) => { const o = []; for (let k = Math.ceil(a / B - 1e-6); k * B < b - 1e-6; k++) o.push(k * B); return o; };
const lastBeat = t => Math.floor(t / B + 1e-6) * B;
const bob = (t, a) => a * Math.exp(-((t % B) + B) % B / .14);   // a small push on every beat

// ---- 1: telephoto, the Conical Tower against a huge sun; on "this" everything freezes
const FZ1 = WT(0, 'this');
ev(FZ1, 'freeze', { i: 1 });
const G1 = [[-60, 26, 300, 1.4, 6, 0], [-75, 30, 320, 1.2, 6.5, 2], [-50, 22, 280, 1.1, 5.5, 4]];
shot(0, t => {
  const tf = Math.min(t, FZ1), f = lerp(3.5, 3.9, eio(t / CUT[1]));
  const cam = { f, ch: 1.5, hor: .6, cx: 0, cz: 0, yaw: 0 };
  both(cam, 0, 0, 130, 1, 1, c => kopje(c, 120, 5, 3));
  both(cam, .5, 3.2, 120, 1, 1, c => tower(c, 1));
  gulls(cam, tf, G1);
  for (const b of beatsIn(.6, tf + .001)) ripple(cam, 3 + 6 * hash(b * 3), 60 + 30 * hash(b), tf - b, false, 2.5);
  return Object.assign({ cam, rays: 1, frozen: t >= FZ1, T: tf, vs: 2 }, sunAt(0, .052, .062));
});

// ---- 2: lateral track along the Great Enclosure wall; one course of stones lands on every beat until it is 11 m high
const S2 = CUT[1], S2E = CUT[2], C0 = S2 + B, NC = 8, CH2 = .5;
const C_T = [...Array(NC)].map((_, k) => C0 + k * B);
C_T.forEach((tt, k) => ev(tt, 'stone', { k }));
const H11 = C_T[NC - 1] + .15, Z2 = 60;
word('GREAT', 72, 1400, snap(WT(1, 'great')), S2E - .05, 128);
word('ZIMBABWE', 72 + 330, 1400, snap(WT(1, 'zimbabwe')), S2E - .05, 128);
shot(1, t => {
  const cx = lerp(-6, 6, (t - S2) / (S2E - S2));
  const cam = { f: 1.55, ch: 1.6, hor: .62, cx, cz: 0, yaw: 0 };
  const done = C_T.filter(c => c <= t).length;
  const base = 11 - NC * CH2;                       // ~6.8 m before the first course of this shot
  const hAt = x => base + 0.4 * Math.sin(x * .09) * 0;
  both(cam, 0, 0, Z2, 1, 1, c => {
    // the wall: full height in the middle, an entrance gap with rounded ends on the left, falling away on the right
    const top = Math.min(base + done * CH2, 11);
    wallStrip(c, -60, -9, x => top - Math.max(0, -x - 30) * .12 + .25 * Math.sin(x * .2), 5, .62);
    wallStrip(c, -6.5, 60, x => top - Math.max(0, x - 18) * .1 + .25 * Math.sin(x * .2), 6, .62);
  });
  // the course in the air: stones dropping onto the wall top, a little staggered across the width
  if (done < NC) {
    const k = done, tl = C_T[k], h0 = base + k * CH2;
    both(cam, 0, 0, Z2, 1, 1, c => {
      for (let x = -40; x < 40; x += .62) {
        const d = (x + 40) / 80 * .1, u = env(t, tl - .32 + d, tl + d);
        if (u <= 0) continue;
        const y = h0 + .25 * Math.sin(x * .2) + CH2 / 2 + (1 - u * u) * 3.2;
        stone(c, x + .3, y, .58, CH2 * .92, J(k, x) * .15 * (1 - u));
      }
    }, 0, true);
  }
  both(cam, 40, 0, 160, 1, 1, c => kopje(c, 50, 16, 8));
  both(cam, 38, 15, 160, 1, 1, c => tower(c, 6));
  for (const tt of C_T) if (tt <= t) ripple(cam, cx + 2 * J(tt, 1), 30, t - tt, true, 2.2);
  return Object.assign({ cam, rays: 1, vs: 1.8, T: t, h11: t > H11 ? { t0: H11, wall: [cx, Z2, cam] } : null }, sunAt(.03, .2, .058));
});

// ---- 3: the builders — a line of workers passes stones along in unison (each stone moves one place every two beats)
const S3 = CUT[2], S3E = CUT[3], NW = 9, SP = .9, ZW = 12;
beatsIn(S3, S3E).forEach((b, k) => ev(b, k % 2 ? 'give' : 'take', { k }));
const armsT = { take: { la: [-1.35, -.25], ra: [-1.2, -.35], lean: -.22, crouch: .06 }, give: { la: [1.35, .25], ra: [1.2, .35], lean: .22, crouch: .02 },
  lift: { la: [2.9, .2], ra: [2.9, -.2], lean: 0, crouch: 0 } };
function workerLine(cam, t, z, mode, tfreeze) {
  const tt = tfreeze != null ? Math.min(t, tfreeze) : t;
  const kb = Math.floor(tt / B + 1e-6), even = kb % 2 === 0;
  const u = eback(((tt - kb * B) / .26));          // snap into the pose on the beat
  const from = even ? armsT.give : armsT.take, to = even ? armsT.take : armsT.give;
  let P = { la: [lerp(from.la[0], to.la[0], u), lerp(from.la[1], to.la[1], u)], ra: [lerp(from.ra[0], to.ra[0], u), lerp(from.ra[1], to.ra[1], u)], lean: lerp(from.lean, to.lean, u), crouch: lerp(from.crouch, to.crouch, u) };
  if (mode === 'lift') { const v = eback(env(t, tfreeze - .26, tfreeze)); P = { la: [lerp(P.la[0], 2.9, v), lerp(P.la[1], .2, v)], ra: [lerp(P.ra[0], 2.9, v), lerp(P.ra[1], -.2, v)], lean: P.lean * (1 - v), crouch: P.crouch * (1 - v) }; }
  for (let i = 0; i < NW; i++) {
    const x = (i - (NW - 1) / 2) * SP;
    both(cam, x, 0, z, 1, 1, c => {
      const hands = person(c, Object.assign({ legs: [-.16, .16] }, P));
      const hx = (hands[0][0] + hands[1][0]) / 2, hy = (hands[0][1] + hands[1][1]) / 2;
      if (mode === 'lift' || i < NW - 1 || !even) stone(c, hx, hy + .06, .4, .2, P.lean * .3);
    });
  }
}
shot(2, t => {
  const cam = { f: 1.6, ch: .5, hor: .52, cx: lerp(-.3, .3, (t - S3) / (S3E - S3)), cz: 0, yaw: 0 };
  both(cam, -40, 0, 420, 1, 1, c => wallStrip(c, -60, 30, x => 6 + .3 * Math.sin(x * .3), 2, .7));
  both(cam, 60, 0, 360, 1, 1, c => kopje(c, 120, 30, 4));
  both(cam, 70, 30, 360, 1, 1, c => tower(c, 2));
  workerLine(cam, t, ZW);
  for (const b of beatsIn(S3, t + .001)) for (let i = 0; i < NW; i += 2) ripple(cam, (i - 4) * SP, ZW, t - b, false, .5);
  return Object.assign({ cam, rays: 1, vs: 1.6, T: t }, sunAt(0, .06, .07));
});

// ---- 4: gold to the coast — a dhow crosses the sun on the Indian Ocean
const S4 = CUT[3], S4E = CUT[4];
const tGold = snap(WT(3, 'gold')); ev(tGold, 'gold');
word('GOLD', 72, 1400, tGold, S4E - .05, 150);
shot(3, t => {
  const cam = { f: 3.3, ch: 1.4, hor: .62, cx: 0, cz: 0, yaw: 0 };
  const u = (t - S4) / (S4E - S4), x = lerp(-11, 9, u);
  const kb = lastBeat(t), up = bob(t, 1);
  both(cam, x, -.25 + .12 * up, 150, 1, 1, c => dhow(c, .9 + .1 * Math.sin(t * 1.4)), -.02 + .025 * Math.sin(t * 2.4) + .01 * up);
  gulls(cam, t - S4, [[-20, 24, 260, 1.6, 4, 1], [-30, 28, 280, 1.3, 4.6, 3]]);
  // bow spray on the beat: bright droplets
  for (const b of beatsIn(S4, t + .001)) {
    const a = t - b; if (a > .7) continue;
    const bx = lerp(-11, 9, (b - S4) / (S4E - S4)) + 8.2;
    for (let i = 0; i < 14; i++) { const vx = 1 + 2 * hash(b * 9 + i), vy = 1.5 + 2.5 * hash(b * 5 + i), y = vy * a - 4.9 * a * a; if (y > 0) bead(cam, bx + vx * a, y, 150, .1 + .05 * hash(i)); }
    ripple(cam, bx, 150, a, true, 5);
  }
  // gold glints on the water after "gold"
  if (t > tGold) for (let i = 0; i < 26; i++) { const a = t - tGold - i * .03; if (a < 0 || a > 2) continue; bead(cam, J(i, 1) * 50, .0, 60 + 120 * hash(i * 3), .09, .9 * Math.pow(1 - a / 2, 2)); }
  return Object.assign({ cam, rays: 1, vs: 2, T: t }, sunAt(.0, .034, .07));
});

// ---- 5: in the ruins — porcelain, pottery, beads land on their words; the beads freeze in the air
const S5 = CUT[4], S5E = CUT[5];
const tV = snap(WT(4, 'chinese')), tE = snap(WT(4, 'persian')), tB = snap(WT(4, 'beads')), FZ5 = tB + .25;
ev(tV, 'land', { what: 'vase' }); ev(tE, 'land', { what: 'ewer' }); ev(tB, 'beads'); ev(FZ5, 'freeze', { i: 5 });
word('CHINA', 72, 1400, tV, S5E - .05, 92); word('PERSIA', 72 + 270, 1400, tE, S5E - .05, 92);
shot(4, t => {
  const tf = Math.min(t, FZ5);
  const cam = { f: 2.2, ch: .16, hor: .6, cx: 0, cz: 0, yaw: 0 };
  both(cam, 0, 0, 3, 1, 1, c => rockSlab(c, 3));
  const pop = (t0) => t < t0 ? 0 : eback(env(t, t0, t0 + .22));
  const sv = pop(tV), se = pop(tE);
  if (sv > 0) both(cam, -.17, (1 - sv) * .05, 3, sv, 1, c => vase(c, MEI));
  if (se > 0) both(cam, .19, (1 - se) * .05, 3, se, 1, c => ewer(c));
  if (t >= tB) {   // a handful of glass beads thrown up from the slab between them, frozen at the top of their arc
    const a = tf - tB + .05;
    for (let i = 0; i < 40; i++) {
      const vx = (hash(i * 3) - .5) * .9, vy = .9 + 1.1 * hash(i * 7), vz = (hash(i * 11) - .5) * .4;
      const y = .02 + vy * a - 4.9 * a * a; if (y < 0) continue;
      bead(cam, .01 + vx * a, y, 3 + vz * a, .0045 + .004 * hash(i), 1);
    }
  }
  for (const tt of [tV, tE]) ripple(cam, tt === tV ? -.17 : .19, 3.05, tf - tt - .1, false, .4);
  return Object.assign({ cam, rays: 1, vs: 1.6, frozen: t >= FZ5, T: tf }, sunAt(0, .03, .05));
});

// ---- 6: high and wide — the walls stand empty, the sun touches the horizon; no beat
const S6 = CUT[5], S6E = CUT[6];
word('EMPTY', 72, 1400, snap(WT(5, 'empty')), S6E - .05, 128, 'Anton', { noRing: false });
shot(5, t => {
  const u = (t - S6) / (S6E - S6);
  const cam = { f: lerp(1.25, 1.08, eio(u)), ch: 22, hor: .5, cx: 0, cz: lerp(0, -25, eio(u)), yaw: 0 };
  both(cam, 25, 0, 520, 1, 1, c => kopje(c, 160, 26, 6));
  both(cam, 34, 26, 520, 1, 1, c => tower(c, 4));
  both(cam, -35, 0, 460, 1, 1, c => wallStrip(c, -45, 45, x => 10 + 1.5 * Math.sin(x * .07), 7, 1.2));
  both(cam, -80, 0, 470, 1, 1, c => kopje(c, 140, 18, 9));
  both(cam, -20, 0, 150, 1.1, 1, c => baobab(c, 2));
  gulls(cam, t - S6, [[-10, 60, 300, 3, 2, 0], [-4, 64, 310, 2.6, 2.2, 2.4]]);
  return Object.assign({ cam, rays: .8, vs: 1.4, T: t }, sunAt(.02, .004, .03));
});

// ---- 7: the myth — the tower again, sun half gone; the wrong names land on the water one by one
const S7 = CUT[6], S7E = CUT[7];
const tPh = snap(WT(6, 'phoenicians')), tAr = snap(WT(6, 'arabs')), tAn = snap(WT(6, 'anyone'));
const S8 = CUT[7], S8E = CUT[8];
const STR = [S8, S8 + B, S8 + 2 * B];
STR.forEach((s, i) => ev(s, 'strike', { i }));
word('PHOENICIANS?', 72, 1180, tPh, S8E - .05, 96, 'Anton', { strike: STR[0] });
word('ARABS?', 72, 1290, tAr, S8E - .05, 96, 'Anton', { strike: STR[1] });
word('ANYONE ELSE?', 72, 1400, tAn, S8E - .05, 96, 'Anton', { strike: STR[2] });
shot(6, t => {
  const u = (t - S7) / (S7E - S7);
  const cam = { f: 2.6, ch: 1.5, hor: .52, cx: lerp(-3, 3, u), cz: 0, yaw: lerp(.012, -.008, u) };
  both(cam, 0, 0, 120, 1, 1, c => kopje(c, 140, 6, 12));
  both(cam, -6, 3.4, 110, 1, 1, c => tower(c, 5));
  both(cam, 30, 0, 180, 1, 1, c => wallStrip(c, -20, 40, x => 6 + Math.min(4.5, Math.max(0, x + 12) * .3) + .3 * Math.sin(x * .3), 11, .7));
  return Object.assign({ cam, rays: 1, vs: 1.8, T: t }, sunAt(-.035, .012, .05));
});

// ---- 8: the answer — strike, strike, strike; the builders raise their stones together on "1905" and freeze
const t1905 = snap(WT(7, 'nineteen-oh-five')); ev(t1905, 'freeze', { i: 8 });
word('1905', 620, 1290, t1905, S8E - .05, 150, 'Anton');
word('BUILT BY AFRICANS', 624, 1350, t1905 + B, S8E - .05, 42, 'BarlowC', { noRing: true });
shot(7, t => {
  const cam = { f: 1.6, ch: .5, hor: .5, cx: 0, cz: 0, yaw: 0 };
  both(cam, -40, 0, 420, 1, 1, c => wallStrip(c, -60, 30, x => 6 + .3 * Math.sin(x * .3), 2, .7));
  both(cam, 60, 0, 360, 1, 1, c => kopje(c, 120, 30, 4));
  both(cam, 70, 30, 360, 1, 1, c => tower(c, 2));
  workerLine(cam, t, ZW, 'lift', t1905);
  if (t > t1905) ripple(cam, 0, ZW, t - t1905, true, 2);
  return Object.assign({ cam, rays: 1, vs: 1.6, frozen: t >= t1905 + .26, T: Math.min(t, t1905 + .26) }, sunAt(0, .004, .07));
});

// ---- 9: the bird on its pillar against the last of the sun; 1980, ZIMBABWE, HOUSES OF STONE; end card
const S9 = CUT[8];
const t80 = snap(WT(8, 'nineteen-eighty')), tZ = snap(WT(8, 'zimbabwe')), tHo = snap(WT(8, 'houses'));
ev(t80, 'land', { what: '1980' }); ev(tZ, 'land', { what: 'zim' }); ev(tHo, 'land', { what: 'houses' });
const CARD = END + .3; ev(CARD, 'end');
word('1980', 72, 1180, t80, CARD - .1, 110);
word('ZIMBABWE', 72, 1300, tZ, CARD - .1, 128);
word('HOUSES OF STONE', 76, 1362, tHo, CARD - .1, 46, 'BarlowC', { noRing: true });
shot(8, t => {
  const u = (t - S9) / (DUR - S9);
  const cam = { f: lerp(2.9, 3.1, eio(u)), ch: 1.95, hor: .6, cx: 0, cz: 0, yaw: 0 };
  both(cam, .8, 0, 16, 1, 1, c => { boulder(c, 0, -.2, 1.0, .65, 0); boulder(c, .7, -.1, .6, .4, .3); });
  both(cam, .8, .3, 16, 1.25, 1, c => birdPillar(c));
  both(cam, -40, 0, 300, 1, 1, c => kopje(c, 80, 14, 21));
  for (const tt of [t80, tZ, tHo]) ripple(cam, .2, 12, t - tt, true, 1.2);
  return Object.assign({ cam, rays: 1, vs: 1.6, T: t }, sunAt(.04, -.014, .055));
});

// ------------------------------------------------------------------ end card
function drawCard(t) {
  if (t < CARD) return;
  const u = eout(env(t, CARD, CARD + .4));
  octx.save(); octx.fillStyle = CREAM; octx.textBaseline = 'alphabetic';
  octx.globalAlpha = u; octx.font = `400 ${128 * K}px Anton`; octx.fillText('GREAT', 72 * K, (1180 - (1 - u) * 30) * K); octx.fillText('ZIMBABWE', 72 * K, (1300 - (1 - u) * 30) * K);
  const v = eout(env(t, CARD + .6, CARD + 1));
  octx.globalAlpha = v; octx.font = `500 ${44 * K}px BarlowC`; octx.fillText('dzimba dza mabwe  ·  houses of stone', 76 * K, 1356 * K);
  const w = eout(env(t, CARD + 1.2, CARD + 1.6));
  octx.globalAlpha = w * .9; octx.font = `500 ${34 * K}px BarlowC`;
  const s = 'VANISHED ERAS'; let x = 76 * K; for (const ch of s) { octx.fillText(ch, x, 1440 * K); x += octx.measureText(ch).width + 8 * K; }
  octx.restore();
}
// the 11 m mark next to the finished wall (shot 2)
function drawH11(r, t) {
  if (!r.h11) return;
  const [, z, cam] = r.h11.wall, u = eout(env(t, r.h11.t0, r.h11.t0 + .3));
  const xw = cam.cx + 5.2, p0 = project(cam, xw, 0, z), p1 = project(cam, xw, 11 + .25 * Math.sin(xw * .2), z);
  const x = p0[0] + 40 * K;
  octx.save(); octx.strokeStyle = CREAM; octx.fillStyle = CREAM; octx.lineWidth = 3 * K; octx.globalAlpha = u;
  const y1 = lerp(p0[1], p1[1], u);
  octx.beginPath(); octx.moveTo(x, p0[1]); octx.lineTo(x, y1); octx.moveTo(x - 14 * K, p0[1]); octx.lineTo(x + 14 * K, p0[1]); octx.moveTo(x - 14 * K, y1); octx.lineTo(x + 14 * K, y1); octx.stroke();
  octx.font = `500 ${44 * K}px BarlowC`; octx.fillText('11 m', x + 22 * K, (p0[1] + p1[1]) / 2);
  octx.restore();
}

// ------------------------------------------------------------------ frame
let pulseBeats = true;
window.render = function (t) {
  t = cl(t, 0, DUR - 1e-4);
  let S = SHOTS[0]; for (const s of SHOTS) if (t >= s.t0 && t < s.t1) S = s;
  clear();
  const r = S.fn(t), cam = r.cam;
  const quiet = (t >= CUT[5] && t < CUT[6]) || t >= CARD;
  const pulse = r.frozen || quiet ? 0 : Math.exp(-(((t % B) + B) % B) / .12) * .6;
  const fl = [FZ1, FZ5, t1905].reduce((a, f) => a + (t >= f && t < f + 1 ? Math.exp(-(t - f) / .18) : 0), 0);
  if (draw) draw({ T: r.T, hor: cam.hor * H, fpx: cam.f * H, yaw: cam.yaw, cx: cam.cx, ch: cam.ch, sun: r.sun, sunR: r.sunR,
    ph: skyPh(t), pulse, flash: fl * .8, rays: r.rays, vs: r.vs }, [LF, LR, LX]);
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H);
  const gr = octx.createLinearGradient(0, 1440 * K, 0, H); gr.addColorStop(0, 'rgba(9,3,7,0)'); gr.addColorStop(.35, 'rgba(9,3,7,.42)'); gr.addColorStop(1, 'rgba(9,3,7,.55)');
  octx.fillStyle = gr; octx.fillRect(0, 1440 * K, W, H - 1440 * K);
  drawH11(r, t);
  for (const w of WORDS) drawWord(w, t);
  drawCard(t);
  drawSubs(t);
};
EV.sort((a, b) => a.t - b.t);
await Promise.all([document.fonts.load(`400 40px Anton`, 'GREAT ZIMBABWE 1905'), document.fonts.load(`500 40px BarlowC`, 'Houses of stone 11 m')]);
window.render(0); window.READY = true;
})();
