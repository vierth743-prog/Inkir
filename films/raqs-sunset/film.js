// "Raqs at Sunset" — Lemo-Opuscar Silhouette Rhythm, 1080×1920 vertical, 48 s, 100 BPM (beat 0.6 s, bar 2.4 s). window.render(t).
// A dancer in a long skirt with a chiffon veil dances ankle-deep in a lagoon in front of a huge setting sun. Poses land on the beat
// (hand-keyed, blended with ease-out-back); the darbuka's DUMs ripple the water at her feet; on the HIT (36.0) she throws the veil and
// everything freezes while the sky keeps sinking; she catches it and ends on the last chord. Layers: F silhouettes, R reflections, X water light.
(function () {
const W = innerWidth, H = innerHeight, K = W / 1080;
const DUR = 48.0, B = .6, BAR = 2.4, PI = Math.PI, TAU = PI * 2;
window.DUR = DUR;
const G = document.getElementById('g'); G.width = W; G.height = H;
const O = document.getElementById('o'); O.width = W; O.height = H;
const octx = O.getContext('2d');
function layer() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
const LF = layer(), LR = layer(), LX = layer();
const fctx = LF.getContext('2d'), rctx = LR.getContext('2d'), xctx = LX.getContext('2d');
const draw = SKY.make(G);
const { hash, lerp } = SHAPES;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eio = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => 1 - Math.pow(1 - cl(x), 3);
const eback = x => { x = cl(x); const c1 = 1.8, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const env = (t, a, b) => cl((t - a) / (b - a));
function seg(t, keys) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va, e] = keys[i], [b, vb] = keys[i + 1]; if (t <= b) return lerp(va, vb, (e || eio)((t - a) / (b - a))); } return keys[keys.length - 1][1]; }
const bt = (bar, beat = 0) => bar * BAR + beat * B;
const HIT = bt(15), HITE = bt(16), FIN = bt(19);
const ts = t => t < HIT ? t : t < HITE ? HIT : t - (HITE - HIT);     // subject time: stops during the freeze

// ── camera (as in the style's engine)
function project(cam, x, y, z) { const zz = Math.max(.05, z - (cam.cz || 0)), fpx = cam.f * H; return [W / 2 + ((x - cam.cx) / zz - cam.yaw) * fpx, cam.hor * H + ((cam.ch - y) / zz) * fpx, fpx / zz]; }
function place(ctx, cam, x, y, z, s, face, refl) { const p = project(cam, x, refl ? -y : y, z), sc = p[2] * s; ctx.setTransform(sc * face, 0, 0, refl ? sc : -sc, p[0], p[1]); }
function both(cam, x, y, z, s, face, fn) {
  const wl = project(cam, x, 0, z)[1];
  for (const [ctx, refl] of [[fctx, false], [rctx, true]]) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath();
    if (refl) ctx.rect(-10, wl, W + 20, H - wl + 20); else ctx.rect(-10, -10, W + 20, wl + 10);
    ctx.clip(); ctx.beginPath(); place(ctx, cam, x, y, z, s, face, refl); fn(ctx); ctx.restore();
  }
}
function ring(cam, x, z, r, al, lw) {
  if (al <= .003 || r <= 0) return;
  const p = project(cam, x, 0, z), rx = r * p[2], ry = Math.max(.5, rx * cam.ch / Math.max(.05, z - (cam.cz || 0)));
  if (p[1] - ry > H + 20 || p[1] + ry < cam.hor * H - 4) return;
  xctx.globalAlpha = cl(al); xctx.lineWidth = Math.max(1, lw * K); xctx.beginPath(); xctx.ellipse(p[0], p[1], rx, ry, 0, 0, TAU); xctx.stroke(); xctx.globalAlpha = 1;
  rctx.save(); rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.globalAlpha = cl(al * .5); rctx.lineWidth = Math.max(1.2, lw * 1.1 * K); rctx.strokeStyle = '#000';
  rctx.beginPath(); rctx.ellipse(p[0], p[1] + 2, Math.max(.5, rx * .92), Math.max(.4, ry * .9), 0, 0, TAU); rctx.stroke(); rctx.restore();
}
function ripple(cam, x, z, age, big) { if (age < 0 || age > 2) return; for (let j = 0; j < (big ? 3 : 2); j++) { const a = age - j * .18; if (a <= 0) continue;
  ring(cam, x, z, .18 + (big ? .9 : .6) * Math.pow(a, .6), Math.pow(1 - a / 2, 2) * (big ? .9 : .6) * (j ? .6 : 1), 2.4 * Math.min(1.6, 9 / Math.max(1, z - (cam.cz || 0)))); } }
function crown(cam, x, z, s, seed, age) {   // drops thrown from her feet; age = time since the kick (frozen during the HIT)
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r = (.25 + hash(i * 3 + seed) * .25) * s, vy = (1.2 + hash(i * 7 + seed) * 1.6) * s;
    const y = vy * age - 4.9 * age * age; if (y < 0) continue;
    const p = project(cam, x + Math.cos(a) * r * (1 + age), y, z + Math.sin(a) * r * .6);
    xctx.globalAlpha = .95; xctx.beginPath(); xctx.arc(p[0], p[1], Math.max(1.2 * K, (.008 + hash(i + seed) * .008) * p[2]), 0, TAU); xctx.fill(); }
  xctx.globalAlpha = 1;
}

// ── poses: hand-keyed, front view (see dancer.js for the parameters)
const PO = {
  stand: { hx: 0, ht: 0, tl: 0, hd: 0, aL: [2.75, .35], aR: [2.75, .35], wr: .4 },
  hipR:  { hx: .05, ht: .15, tl: -.05, hd: -.06, aL: [2.55, .75], aR: [1.45, .35], wr: .6 },
  hipL:  { hx: -.05, ht: -.15, tl: .05, hd: .06, aL: [1.45, .35], aR: [2.55, .75], wr: .6 },
  snA:   { hx: .025, ht: .06, tl: -.03, hd: -.05, aL: [1.75, -.45], aR: [1.3, .55], wr: .7 },
  snB:   { hx: -.025, ht: -.06, tl: .03, hd: .05, aL: [1.3, .55], aR: [1.75, -.45], wr: .7 },
  frame: { hx: 0, ht: 0, tl: 0, hd: 0, aL: [2.35, 1.75], aR: [2.35, 1.75], wr: .9 },
  wide:  { hx: 0, ht: 0, tl: 0, hd: 0, aL: [1.8, .12], aR: [1.8, .12], wr: .3 },
  shim:  { hx: 0, ht: 0, tl: 0, hd: .04, aL: [.95, 1.0], aR: [.95, 1.0], wr: .9 },
  toss:  { hx: 0, ht: 0, tl: 0, hd: -.12, aL: [3.0, .05], aR: [3.0, .05], wr: .2 },
  fin:   { hx: -.04, ht: -.12, tl: .04, hd: .16, aL: [2.95, .2], aR: [.55, 2.0], wr: .5 },
};
const NUM = ['hx', 'ht', 'tl', 'hd', 'wr'];
function mix(a, b, u) { const o = {}; for (const k of NUM) o[k] = lerp(a[k], b[k], u); o.aL = [lerp(a.aL[0], b.aL[0], u), lerp(a.aL[1], b.aL[1], u)]; o.aR = [lerp(a.aR[0], b.aR[0], u), lerp(a.aR[1], b.aR[1], u)]; return o; }
function poseAt(sched, t) { let cur = PO[sched[0][1]]; for (let i = 1; i < sched.length; i++) { const [tk, nm, d] = sched[i]; if (t < tk) break; const u = (t - tk) / (d || .16); cur = u >= 1 ? PO[nm] : mix(cur, PO[nm], eback(u)); } return cur; }
// the whole choreography: [time, pose, blend]
const CH = [[-1, 'stand']];
for (let bar = 2; bar < 4; bar++) ['hipR', 'snA', 'hipL', 'snB'].forEach((p, q) => CH.push([bt(bar, q) - .06, p]));
for (let bar = 4; bar < 6; bar++) ['snA', 'snB', 'snA', 'snB'].forEach((p, q) => CH.push([bt(bar, q) - .06, p, .3]));
CH.push([bt(6) - .1, 'wide', .25]);
for (let bar = 8; bar < 10; bar++) ['stand', 'hipR', 'frame', 'hipL'].forEach((p, q) => CH.push([bt(bar, q) - .06, p, .2]));
CH.push([bt(10) - .1, 'frame', .2]);
CH.push([bt(12) - .06, 'shim', .14]); CH.push([bt(14) - .1, 'wide', .2]); CH.push([bt(14, 3) - .05, 'toss', .14]);
CH.push([HITE + .05, 'stand', .3]);
for (let bar = 17; bar < 19; bar++) [['hipR', 0], ['hipL', 2]].forEach(([p, q]) => CH.push([bt(bar, q) - .1, p, .35]));
CH.push([FIN - .1, 'fin', .3]);

// the dancer at subject time s: pose + procedural layers (snake arms, hip circles, shimmy, spin, hair, fringe)
function dancerP(s) {
  const P = Object.assign({}, poseAt(CH, s)); P.aL = P.aL.slice(); P.aR = P.aR.slice(); P.yaw = 0; P.sk = 0; P.hair = 0; P.lift = 0;
  const breathe = Math.sin(s * 1.3) * .01; P.tl += breathe;
  if (s < bt(2)) { P.hx += Math.sin(s * 1.6) * .02; P.hair = Math.sin(s * 1.1) * .03; }                         // taqsim: a slow sway
  if (s >= bt(4) && s < bt(6)) { const w = TAU * s / (2 * B); P.hx = .055 * Math.sin(w); P.ht = .12 * Math.cos(w);     // hip circles + snake arms
    P.aL[1] += .35 * Math.sin(w * 2); P.aR[1] += .35 * Math.sin(w * 2 + 1.6); P.wr += .4 * Math.sin(w * 2 + .8); }
  if (s >= bt(6) && s < bt(8)) { const u = (s - bt(6)) / (2 * B); P.yaw = TAU * u; P.sk = .85 * env(s, bt(6), bt(6) + .5) * (1 - env(s, bt(8) - .3, bt(8))); P.hair = .18 * Math.sin(P.yaw) ; }
  if (s >= bt(12) && s < bt(14)) { const v = Math.sin(TAU * s / (B / 4)); P.hx += .018 * v; P.ht += .07 * v; P.fr = v * .5; P.sw = -.02 * v;   // shimmy on sixteenths
    if (Math.floor((s - bt(12)) / B) % 4 === 3) P.hd += .18 * Math.sin(TAU * (s - bt(12)) / B); }
  if (s >= bt(14) && s < bt(14, 3)) { const u = (s - bt(14)) / B; P.yaw = TAU * u; P.sk = .95 * env(s, bt(14), bt(14) + .3); P.hair = .22 * Math.sin(P.yaw); }   // fast turns
  if (s >= bt(14, 3)) { P.sk = Math.max(P.sk, .8 * (1 - env(s, HIT + .4, HIT + 1.2))); P.hair = -.25 * (1 - env(s, HIT, HIT + 1)); P.lift = .05 * Math.sin(PI * env(s, bt(14, 3), HIT + .3)); }
  if (s < bt(14, 3)) { const hv = poseAt(CH, s + .1).hx - poseAt(CH, s - .1).hx; P.sw = (P.sw || 0) + hv * 1.6; P.fr = (P.fr || 0) + hv * 6; }
  return P;
}
function veilAt(s, P) {
  if (s < bt(6)) return { mode: 'held', billow: s < bt(2) ? .9 : .45, alpha: .5 };
  if (s < bt(8)) return { mode: 'trail', hand: 'R', dir: Math.cos(P.yaw) > 0 ? -1 : 1, len: 1.4, alpha: .5 };
  if (s < bt(10)) return { mode: 'held', billow: .75, alpha: .5 };
  if (s < bt(12)) return { mode: 'held', billow: .3, alpha: .45 };
  if (s < bt(14)) return { mode: 'trail', hand: 'R', dir: 1, len: .9, droop: -.6, alpha: .45 };
  if (s < bt(14, 3)) return { mode: 'trail', hand: 'R', dir: Math.cos(P.yaw) > 0 ? -1 : 1, len: 1.6, alpha: .5 };
  if (s >= HITE + .5) return { mode: 'held', billow: .55, alpha: .5 };   // caught
  return null;   // thrown: drawn free in the shot
}
const TOSS = bt(14, 3.5);   // the veil leaves her hands; it rises to the top during the freeze and comes back down to be caught
function freeVeil(s) { if (s < TOSS || s > HITE + .7) return null; const u = s - TOSS, y = 2.2 + 1.6 * u - 2.2 * u * u; if (u > .5 && y < 2.05) return null;
  return { mode: 'free', c: [.05 + .08 * u, y], r: .55 + .1 * Math.min(u, 1), rot: .3 * Math.sin(u * 2), ph: u * 3, alpha: .5 }; }
function drawDancer(cam, x, z, s, scale = 1) {
  const P = dancerP(s); P.veil = veilAt(s, P);
  both(cam, x, -.04, z, scale, 1, ctx => { DANCER.draw(ctx, P, s); const fv = freeVeil(s); if (fv) { ctx.save(); ctx.globalAlpha = fv.alpha; ctx.beginPath(); const [cx, cy] = fv.c, n = 18;
    const top = [], bot = []; for (let k = 0; k <= n; k++) { const u = k / n - .5, x = cx + u * 2.0 * (fv.r / .55), arc = -1.1 * u * u + Math.sin(u * 9 + fv.ph) * .05 + fv.rot * u, w = .22 * (1 - 1.6 * u * u) + .04 * Math.sin(u * 13 + fv.ph);
      top.push([x, cy + arc + w]); bot.push([x + .04 * Math.sin(u * 7), cy + arc - w * .6]); }
    ctx.moveTo(top[0][0], top[0][1]); top.forEach(p => ctx.lineTo(p[0], p[1])); bot.reverse().forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.closePath(); ctx.fill(); ctx.restore(); } });
  // the water: a ripple on every DUM (beats 1 and 3) while the darbuka plays; a big one on the HIT
  const dums = []; for (let bar = 2; bar < 10; bar++) dums.push(bt(bar), bt(bar, 2)); for (let bar = 12; bar < 15; bar++) for (let q = 0; q < 4; q++) dums.push(bt(bar, q));
  for (let bar = 16; bar < 19; bar++) dums.push(bt(bar)); dums.push(FIN);
  for (const d of dums) ripple(cam, x, z, s - d, false);
  ripple(cam, x, z, s - TOSS, true);
  if (s > TOSS - .02) crown(cam, x, z, .9, 7, Math.min(s - TOSS, .9));
}
function palms(cam, t) {
  for (const [x, z, h, sd] of [[-4.6, 16, 5.6, 3], [-6.2, 20, 5, 4], [5.0, 17, 6, 5], [6.6, 21, 5.2, 6]])
    both(cam, x, 0, z, 1, x < 0 ? 1 : -1, ctx => { SHAPES.palm(ctx, sd, Math.sin(t * .9 + sd) * .25, h); });
}

// ── the sky clock: colour phase and how far the sun has set
const skyPh = t => seg(t, [[0, 0], [14.4, .25], [24, .45], [36, .62], [38.4, .75], [48, 1]]);
const pulseAt = t => { const playing = (t >= bt(2) && t < bt(11, 3.5)) || (t >= bt(12) && t < HIT) || (t >= HITE && t < FIN + .6); if (!playing) return 0; const b = ((t % B) + B) % B; return Math.exp(-b / .12); };

// ── shots
const SHOTS = []; const shot = (t0, t1, fn) => SHOTS.push({ t0, t1, fn });
const wideCam = (f, cx = 0) => ({ f, ch: 1.2, hor: .56, cx, cz: 0, yaw: 0 });
// 1 — taqsim: wide, a huge low sun, palms, the veil lifted by the wind
shot(0, bt(2), t => { const cam = wideCam(lerp(1.0, 1.25, eio(t / bt(2)))); palms(cam, t); drawDancer(cam, 0, 9, t);
  return { cam, vs: 1.3, rays: 1, sun: [0, .085 - .004 * t / bt(2)], sunR: .07 }; });
// 2 — the groove: medium, full body against the disc; hip drops on the DUMs
shot(bt(2), bt(4), t => { const cam = { f: lerp(1.85, 1.95, env(t, bt(2), bt(4))), ch: .9, hor: .47, cx: 0, cz: 0, yaw: 0 }; drawDancer(cam, 0, 6, t);
  return { cam, vs: 2.2, rays: 1, sun: [0, .045], sunR: .11 }; });
// 3 — snake arms and hip circles: closer, the sun fills the frame behind her
shot(bt(4), bt(6), t => { const cam = { f: 4.0, ch: 1.15, hor: .56, cx: .05 * Math.sin(t * .7), cz: 0, yaw: 0 }; drawDancer(cam, 0, 6, t);
  return { cam, vs: 3.0, rays: 1, sun: [0, .05], sunR: .068 }; });
// 4 — the spin: low side track, skirt flared, the veil streaming; reflections under her
shot(bt(6), bt(8), t => { const cx = lerp(-.8, .8, eio(env(t, bt(6), bt(8)))), cam = { f: 1.45, ch: .45, hor: .52, cx, cz: 0, yaw: -cx / 7 * .6 }; palms(cam, t); drawDancer(cam, 0, 7, t);
  return { cam, vs: 1.8, rays: 1, sun: [.02, .035], sunR: .075 }; });
// 5 — veil play: medium, the veil a canopy overhead
shot(bt(8), bt(10), t => { const cam = { f: 2.1, ch: 1.0, hor: .5, cx: 0, cz: 0, yaw: 0 }; drawDancer(cam, 0, 6, t);
  return { cam, vs: 2.2, rays: 1, sun: [0, .038], sunR: .1 }; });
// 6 — the darbuka solo: a close shot, hands framing her face, head slides on every tak; half a beat of stillness at the end
shot(bt(10), bt(12), t => { const cam = { f: 3.3, ch: 1.25, hor: .55, cx: 0, cz: 0, yaw: 0 };
  const s = t < bt(11, 3.5) ? t : bt(11, 3.5); drawDancerHeadSlide(cam, s); return { cam, vs: 3.6, rays: 1, sun: [0, .03], sunR: .05 }; });
function drawDancerHeadSlide(cam, s) {   // the solo: the head slides left/right on the eighths
  const P = dancerP(s); P.veil = veilAt(s, P); const k = Math.floor((s - bt(10)) / (B / 2)); P.hd = (k % 2 ? 1 : -1) * .2 * eout(((s - bt(10)) % (B / 2)) / .1); P.hx += (k % 2 ? 1 : -1) * .015;
  both(cam, 0, -.04, 6, 1, 1, ctx => DANCER.draw(ctx, P, s));
}
// 7 — the climax: medium full, shimmy, then fast turns and the throw
shot(bt(12), HIT, t => { const cam = { f: lerp(1.75, 1.95, env(t, bt(12), HIT)), ch: .95, hor: .5, cx: 0, cz: 0, yaw: 0 }; drawDancer(cam, 0, 6, t);
  return { cam, vs: 2.0, rays: 1, sun: [0, .03], sunR: .1 }; });
// 8 — the HIT: everything frozen (veil in the air, drops hanging); the camera orbits, the sky keeps sinking
shot(HIT, HITE, t => { const u = eio(env(t, HIT, HITE)), cx = lerp(-.9, .9, u), cam = { f: 1.6, ch: .8, hor: .52, cx, cz: 0, yaw: -cx / 6.5 };
  drawDancer(cam, 0, 6.5, ts(t)); return { cam, vs: 1.9, rays: 1, sun: [-cx / 6.5 * .2, .022 - .01 * u], sunR: .09, frozen: true }; });
// 9 — the catch and the ending: wide, the sun goes down to a sliver; the title lands on the water
shot(HITE, DUR, t => { const cam = wideCam(lerp(1.3, 1.0, eio(env(t, HITE, DUR)))); palms(cam, t); drawDancer(cam, 0, 9, ts(t));
  return { cam, vs: 1.3, rays: 1, sun: [0, seg(t, [[HITE, .03], [DUR, -.058]])], sunR: .07 }; });

// ── end card: cream on the dark lower water, bottom left, words on the beat
const CARD = [[bt(19, 1), 'RAQS', 'title'], [bt(19, 2), 'رقص الغروب', 'ar'], [bt(19, 3), 'A DANCE AT SUNSET · ORIGINAL MUSIC', 'small']];
function card(t) {
  const x = 80 * K; let y = 1560 * K;
  for (const [t0, s, kind] of CARD) { if (t < t0) continue; const u = eout(env(t, t0, t0 + .3));
    octx.save(); octx.globalAlpha = u; octx.fillStyle = '#FFF3E4'; octx.textAlign = 'left';
    if (kind === 'title') { octx.font = `900 ${150 * K}px "Inter Tight"`; octx.fillText(s, x - (1 - u) * 30 * K, y); }
    if (kind === 'ar') { octx.font = `700 ${66 * K}px ArabicT`; octx.direction = 'rtl'; octx.textAlign = 'left'; octx.fillText(s, x + 520 * K - (1 - u) * 30 * K, y - 4 * K); }
    if (kind === 'small') { octx.font = `600 ${32 * K}px Jost`; octx.letterSpacing = `${3 * K}px`; octx.fillText(s, x, y + 70 * K); }
    octx.restore(); }
}
window.TEXTS = t => { const o = []; if (t >= CARD[0][0]) o.push({ id: 'title', text: 'RAQS', x0: 80 * K, y0: 1440 * K, x1: 500 * K, y1: 1570 * K }); return o; };

// ── events for the mix: ripples on the DUMs are in the score; the film adds the water and the veil
const EV = window.EV = [];
EV.push({ t: 0, type: 'wind' }, { t: TOSS, type: 'splash' }, { t: HIT, type: 'freeze' }, { t: HITE, type: 'unfreeze' }, { t: HITE + .55, type: 'catch' });
for (let k = 0; k < 4; k++) EV.push({ t: bt(6, k * 2), type: 'swish' }); for (let k = 0; k < 3; k++) EV.push({ t: bt(14, k), type: 'swish' });

function clear() { for (const c of [fctx, rctx, xctx]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = '#000'; c.strokeStyle = '#000'; c.globalAlpha = 1; } xctx.fillStyle = '#fff'; xctx.strokeStyle = '#fff'; }
window.render = function (t) {
  t = cl(t, 0, DUR - 1e-4);
  let S = SHOTS[0]; for (const s of SHOTS) if (t >= s.t0 && t < s.t1) S = s;
  clear(); const r = S.fn(t), cam = r.cam;
  const flash = t >= HIT && t < HIT + 1 ? Math.exp(-(t - HIT) / .18) : 0;
  draw({ T: ts(t), hor: cam.hor * H, fpx: cam.f * H, yaw: cam.yaw, cx: cam.cx, ch: cam.ch, sun: r.sun, sunR: r.sunR, ph: skyPh(t), pulse: r.frozen ? 0 : pulseAt(t) * .6, flash, rays: r.rays, vs: r.vs }, [LF, LR, LX]);
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); card(t);
};
Promise.all([document.fonts.load(`900 40px "Inter Tight"`, 'RAQS'), document.fonts.load(`600 40px Jost`, 'A DANCE'), document.fonts.load(`700 40px ArabicT`, 'رقص الغروب')]).then(() => { window.render(0); window.READY = true; });
})();
