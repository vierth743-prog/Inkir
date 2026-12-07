// "The Unfinished Obelisk" — a vertical history Short in the Lemo-Opuscar "Copperplate Engraving" style.
// One plate (1080×1920 world units): a plan of the Aswan quarry floor with the obelisk lying in its trench.
// Beats follow the ElevenLabs narration (voice/dur.json): hook on copper → proof → scale → pounders → the crack →
// abandoned → Hatshepsut cartouche → hand colouring → final plate.
import * as B from './engine/burin.js';
import { drawSheet, paperTexture, borderInk, engraveText, writeScript, wrapLines, roundelFrame, PAL, FONTS, measure } from './engine/plate.js';
import { Wash } from './engine/wash.js';
import * as Cu from './engine/copper.js';
import { clamp, eio, eo, ss } from '/core/lib.js';

export const W = 1080, H = 1920;
const PLATE = [44, 56, 1036, 1864], BORDER = [72, 84, 1008, 1836];
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const LV = [-0.55, -0.62];

export function makeFilm(LINES, DURS) {
  // ------------------------------------------------------------ voice plan
  const GAP = 0.42; const vo = []; let tv = 0.5;
  for (const l of LINES) { const d = DURS[l.id] || 4; vo.push({ id: l.id, t0: tv, t1: tv + d, text: l.sub || l.text }); tv += d + GAP; }
  const V = Object.fromEntries(vo.map(v => [v.id, v]));
  const DUR = Math.ceil(vo[vo.length - 1].t1 + 2.6);
  const subs = vo.map((v, i) => ({ t0: v.t0 - 0.1, t1: Math.min(v.t1 + 0.5, vo[i + 1] ? vo[i + 1].t0 - 0.12 : 1e9), text: v.text }));

  const T = {};
  T.lift = 2.3; T.peel = [2.4, 3.1];
  T.build = { ol: [2.7, 4.4], h1: [3.2, 5.4], h2: [4.1, 6.0], h3: [4.6, 6.5], border: [2.9, 5.2] };
  T.title = 4.4;
  T.dim = V.L02.t0 + 0.3; T.tons = V.L02.t0 + 3.6; T.cmp = V.L02.t0 + 4.6; T.burn = V.L03.t0 - 0.5;
  T.trench = [V.L03.t0 + 0.2, V.L03.t0 + 6.5]; T.pound = V.L03.t0 + 3.2;
  T.crack1 = V.L04.t0 + 0.55; T.crack2 = V.L04.t0 + 2.1; T.stop = V.L05.t0 + 2.6;
  T.cart = V.L06.t0 - 0.1; T.colour = V.L07.t0 - 0.2; T.caption = V.L08.t0 + 0.2; T.chan = V.L08.t1 + 0.4;

  // ------------------------------------------------------------ geometry
  const CX = 600;
  const OB = [[CX, 330], [CX + 38, 405], [CX + 56, 1260], [CX - 56, 1260], [CX - 38, 405]];
  const ob = B.ring(OB);
  const trOuter = B.ring(B.offsetRing(B.resample([...OB, OB[0]], 6).slice(0, -1), -30));
  // the quarry floor: an irregular field of granite around the trench
  const R0 = B.RNG(31), rockPts = [];
  for (let i = 0; i < 140; i++) { const a = i / 140 * Math.PI * 2, n = B.noise1(i / 9, 4) * 0.18 + B.noise1(i / 3, 5) * 0.05;
    rockPts.push([CX + Math.cos(a) * (175 + 30 * n * 4), 800 + Math.sin(a) * (530 + 60 * n)]); }
  const rock = B.ring(rockPts);
  const ink = new B.Ink();
  // first cut: the obelisk's long left edge, then the rest of its outline
  ink.group('ol0'); B.outline(ink, [OB[4], OB[0], OB[1], OB[2], OB[3]], { closed: false, w: 2.4, light: LV, seed: 3, run: 400 });
  ink.group('ol'); B.stroke(ink, [OB[3], OB[4]], 2.3, { taper: 20 }); B.stroke(ink, [OB[4], OB[1]], 1.3, { taper: 10 });
  B.outline(ink, rock.polys[0], { w: 1.6, light: LV, seed: 5, run: 160 });
  B.outline(ink, trOuter.polys[0], { w: 1.5, light: LV, seed: 6, run: 220 });
  // obelisk top face: lit, fine lengthwise lines; the pyramidion's two facets take different tones
  const shaft = B.ring([OB[4], OB[1], OB[2], OB[3]]), pyrL = B.ring([OB[0], [CX, 405], OB[4]]), pyrR = B.ring([OB[0], OB[1], [CX, 405]]);
  const shaftT = (x, y) => clamp(0.18 + 0.25 * ((x - CX + 56) / 112) + 0.06 * B.noise2(x / 30, y / 60, 2));
  ink.group('h1'); B.hatch(ink, shaft.polys, { angle: Math.PI / 2, spacing: 4.2, tone: shaftT, thr: 0.14, wMax: 1.1, seed: 7 });
  B.hatch(ink, pyrR.polys, { angle: 0.9, spacing: 3.2, tone: () => 0.6, thr: 0.1, wMax: 1.4, seed: 8 });
  B.hatch(ink, pyrL.polys, { angle: 0.9, spacing: 4.4, tone: () => 0.25, thr: 0.1, wMax: 0.9, seed: 9 });
  // granite: mottled tone, two families + stipple; trench stays empty until the workers dig it
  const rockT = (x, y) => clamp(0.3 + 0.35 * B.noise2(x / 70, y / 70, 11) + 0.2 * B.noise2(x / 16, y / 16, 12) - 0.08);
  ink.group('h1'); B.hatch(ink, rock.polys, { angle: 0.55, spacing: 4.6, tone: rockT, thr: 0.16, wMax: 1.5, seed: 13, excl: trOuter.polys });
  ink.group('h2'); B.hatch(ink, rock.polys, { angle: -0.6, spacing: 5.0, tone: rockT, thr: 0.48, wMax: 1.2, seed: 14, excl: trOuter.polys });
  ink.group('h3'); B.stipple(ink, rock.polys, { density: 0.012, tone: rockT, r: 0.8, seed: 15, thr: 0.45, excl: trOuter.polys });
  B.hatch(ink, shaft.polys, { angle: 0.3, spacing: 5.4, tone: shaftT, thr: 0.4, wMax: 0.8, seed: 16 });
  // the trench: dug during the pounding line, three passes, darkest at the walls
  const trT = (x, y) => { const dx = Math.abs(x - CX); return clamp(0.55 + 0.35 * B.noise2(x / 12, y / 12, 21)); };
  ink.group('tr1'); B.hatch(ink, trOuter.polys, { angle: 0.15, spacing: 3.4, tone: trT, thr: 0.1, wMax: 1.6, seed: 22, excl: ob.polys });
  ink.group('tr2'); B.hatch(ink, trOuter.polys, { angle: -1.2, spacing: 3.8, tone: trT, thr: 0.5, wMax: 1.3, seed: 23, excl: ob.polys });
  ink.group('tr3'); B.stipple(ink, trOuter.polys, { density: 0.05, tone: trT, r: 0.9, seed: 24, thr: 0.6, excl: ob.polys });
  // the cracks: jagged, cut across the shaft and on into the trench wall
  const crack = (y0, x0, x1, seed, amp = 9) => { const R = B.RNG(seed), pts = []; let y = y0; for (let x = x0; x <= x1; x += 7) { y += (R() - 0.5) * amp; pts.push([x, y + Math.sin(x / 11) * 2]); } return pts; };
  const C1 = crack(860, CX - 78, CX + 84, 41), C2 = crack(690, CX - 40, CX + 70, 42, 7), C3 = crack(1030, CX - 70, CX + 30, 43, 7);
  ink.group('cr1'); B.stroke(ink, C1, 3.8, { taper: 14 }); B.stroke(ink, C1.slice(10, 17).map(([x, y], k) => [x + k * 2, y + k * 6]), 1.4, { taper: 8 });
  ink.group('cr2'); B.stroke(ink, C2, 3.0, { taper: 12 }); B.stroke(ink, C3, 3.0, { taper: 12 });
  // dimension line: ≈ 42 m along the right of the trench
  const DX = 805;
  ink.group('dim'); B.stroke(ink, [[DX, 334], [DX, 1256]], 1.0, { taper: 4 }); for (const y of [330, 1260]) B.stroke(ink, [[DX - 14, y], [DX + 14, y]], 1.2, { taper: 3 });
  B.stroke(ink, [[DX - 7, 350], [DX, 334], [DX + 7, 350]], 1.0, { taper: 3 }); B.stroke(ink, [[DX - 7, 1240], [DX, 1256], [DX + 7, 1240]], 1.0, { taper: 3 });
  // the largest obelisk ever raised, standing, at ¾ the length (a third smaller), with a man to scale
  const CMX = 230, cmp = B.ring([[CMX, 560], [CMX + 28, 616], [CMX + 42, 1260], [CMX - 42, 1260], [CMX - 28, 616]]);
  const cmpI = new B.Ink();
  cmpI.group('ol'); B.outline(cmpI, cmp.polys[0], { w: 1.7, light: LV, seed: 51 }); B.stroke(cmpI, [[CMX - 28, 616], [CMX + 28, 616]], 1.0); B.stroke(cmpI, [[CMX - 70, 1262], [CMX + 120, 1262]], 1.4, { taper: 20 });
  cmpI.group('h1'); B.hatch(cmpI, cmp.polys, { angle: Math.PI / 2, spacing: 4.4, tone: (x) => clamp(0.15 + 0.6 * (x - CMX + 42) / 84), thr: 0.2, wMax: 1.2, seed: 52 });
  const MX = 330, man = [[MX, 1262], [MX, 1240], [MX - 4, 1262], [MX, 1240], [MX + 4, 1262]];
  cmpI.group('man'); B.stroke(cmpI, [[MX - 4, 1262], [MX, 1241], [MX + 4, 1262]], 1.1, { taper: 2 }); B.stroke(cmpI, [[MX, 1241], [MX, 1230]], 1.2, { taper: 2 }); B.stroke(cmpI, [[MX - 5, 1240], [MX, 1232], [MX + 5, 1240]], 0.9, { taper: 2 });
  cmpI.dot(MX, 1226, 2.6);

  ink.schedule('ol0', -3.2, 3.2, { conc: 1 });
  ink.schedule('ol', ...T.build.ol, { conc: 6 });
  ink.schedule('h1', ...T.build.h1, { conc: 80 });
  ink.schedule('h2', ...T.build.h2, { conc: 80 });
  ink.schedule('h3', ...T.build.h3, { conc: 120 });
  ink.schedule('tr1', T.trench[0], T.trench[0] + 3.4, { conc: 30 });
  ink.schedule('tr2', T.trench[0] + 2.2, T.trench[1] - 0.6, { conc: 30 });
  ink.schedule('tr3', T.trench[0] + 3.4, T.trench[1], { conc: 60 });
  ink.schedule('cr1', T.crack1, T.crack1 + 0.7, { conc: 1.4 });
  ink.schedule('cr2', T.crack2, T.crack2 + 0.9, { conc: 2 });
  ink.schedule('dim', T.dim, T.dim + 1.0, { conc: 3 });
  ink.build();
  cmpI.schedule('ol', T.cmp, T.cmp + 1.0, { conc: 3 }); cmpI.schedule('h1', T.cmp + 0.5, T.cmp + 1.7, { conc: 40 }); cmpI.schedule('man', T.cmp + 1.9, T.cmp + 2.4, { conc: 3 }); cmpI.build();
  const guide = new B.Ink(); guide.S = ink.S.filter(x => x.g === 'ol0' || x.g === 'ol').map(x => ({ ...x, s0: -20, s1: -19 })); guide.build();
  const frameInk = new B.Ink(); borderInk(frameInk, BORDER); frameInk.schedule('main', ...T.build.border, { conc: 1.2 }); frameInk.build();

  // ------------------------------------------------------------ roundels (content authored at radius 500)
  // FIG. 1: a dolerite pounder over the pounded granite floor
  const pd = new B.Ink(), ball = new B.Ink(), RR = 112;
  const floor = []; for (let x = -520; x <= 520; x += 8) floor.push([x, 170 + 60 * Math.cos(x / 520 * Math.PI / 2) ** 2 * -1 + 60 + 6 * B.noise1(x / 30, 3)]);
  const ground = B.ring([...floor, [520, 560], [-520, 560]]);
  pd.group('ol'); B.stroke(pd, floor, 3.2, { taper: 30 });
  const gT = (x, y) => clamp(0.35 + 0.25 * B.noise2(x / 60, y / 60, 6) + 0.25 * ((y - 170) / 300));
  pd.group('h1'); B.hatch(pd, ground.polys, { angle: 0.5, spacing: 11, tone: gT, thr: 0.1, wMax: 4, seed: 61 });
  pd.group('h2'); B.hatch(pd, ground.polys, { angle: -0.7, spacing: 12, tone: gT, thr: 0.45, wMax: 3, seed: 62 }); B.stipple(pd, ground.polys, { density: 0.0016, tone: gT, r: 2.4, seed: 63, thr: 0.3 });
  for (let k = 0; k < 9; k++) { const R = B.RNG(70 + k), x = -230 + k * 58 + R() * 20, y = 205 + R() * 20; pd.group('h2'); B.stroke(pd, [[x, y], [x + 8 + R() * 10, y - 6 - R() * 8]], 2.4, { taper: 3 }); }
  const bs = B.ellipse(0, -40, 150, 146), bT = B.sphereTone(0, -40, 150, 146, { base: 0.08 });
  ball.group('ol'); B.outline(ball, bs.polys[0], { w: 4.5, light: LV, seed: 64 });
  ball.group('h1'); B.hatch(ball, bs.polys, { angle: 0.45, spacing: 10, tone: bT, thr: 0.14, wMax: 4.2, bend: 0.0016, seed: 65 });
  ball.group('h2'); B.hatch(ball, bs.polys, { angle: -0.9, spacing: 11, tone: bT, thr: 0.5, wMax: 3.4, seed: 66 }); B.stipple(ball, bs.polys, { density: 0.004, tone: bT, r: 2.6, seed: 67, thr: 0.25 });
  // FIG. 2: a cartouche
  const ct = new B.Ink(), cart = B.shape('M-150 -300 C-150 -350 150 -350 150 -300 L150 240 C150 290 -150 290 -150 240 Z'), cartIn = B.shape('M-122 -290 C-122 -326 122 -326 122 -290 L122 232 C122 266 -122 266 -122 232 Z');
  ct.group('ol'); B.outline(ct, cart.polys[0], { w: 7, light: LV, seed: 71 }); B.outline(ct, cartIn.polys[0], { w: 3.5, light: LV, seed: 72 }); B.stroke(ct, [[-170, 312], [170, 312]], 8, { taper: 20 });
  ct.group('h1'); const cbT = (x, y) => clamp(0.3 + 0.3 * ((x + 150) / 300)); B.hatch(ct, cart.polys, { angle: Math.PI / 2, spacing: 11, tone: cbT, thr: 0.1, wMax: 3.4, seed: 73, excl: cartIn.polys });
  const pS = T.pound - 1.4;
  const F1 = { f: [CX - 74, 760], slot: [222, 560], ring: [pS - 0.6, pS - 0.25], travel: [pS - 0.2, pS + 1.0], cont: [pS + 0.1, pS + 1.6], name: pS + 1.3 };
  const F2 = { f: null, slot: [222, 1090], ring: [T.cart, T.cart + 0.5], travel: null, cont: [T.cart + 0.3, T.cart + 1.5], name: T.cart + 1.2 };
  pd.schedule('ol', F1.cont[0], F1.cont[0] + 0.6, { conc: 2 }); pd.schedule('h1', F1.cont[0] + 0.3, F1.cont[1], { conc: 40 }); pd.schedule('h2', F1.cont[0] + 0.7, F1.cont[1] + 0.2, { conc: 40 }); pd.build();
  ball.schedule('ol', F1.cont[0] + 0.2, F1.cont[0] + 0.8, { conc: 1 }); ball.schedule('h1', F1.cont[0] + 0.5, F1.cont[1], { conc: 30 }); ball.schedule('h2', F1.cont[0] + 0.9, F1.cont[1] + 0.2, { conc: 30 }); ball.build();
  ct.schedule('ol', F2.cont[0], F2.cont[0] + 0.7, { conc: 2 }); ct.schedule('h1', F2.cont[0] + 0.4, F2.cont[1], { conc: 30 }); ct.build();
  const bob = t => t < T.pound || t > T.stop + 0.3 ? 0 : Math.abs(Math.sin((t - T.pound) * Math.PI * 2.2)) * 110 * (t > T.stop ? 1 - seg(t, T.stop, T.stop + 0.3) : 1);
  const hits = []; for (let t = T.pound + 1 / 2.2; t < T.stop; t += 1 / 2.2) hits.push(t);

  // ------------------------------------------------------------ hand colouring
  const wash = new Wash({ scale: 1.5 }), dWash = new Wash({ scale: 0.6 });
  const c0 = T.colour;
  wash.add({ path: ob.path, polys: ob.polys, color: '#c4806a', alpha: 0.78, origin: [CX - 20, 520], t0: c0, dur: 1.5, seed: 1, spill: 3.5, lift: 0.5 });
  wash.add({ path: rock.path, polys: rock.polys, color: '#b58f68', alpha: 0.42, origin: [CX + 90, 980], t0: c0 + 0.5, dur: 1.7, seed: 2, spill: 3, lift: 0.6 });
  dWash.add({ path: bs.path, polys: bs.polys, color: '#59665e', alpha: 0.7, t0: c0 + 0.8, dur: 1.3, seed: 4, spill: 12, offset: [7, 5] });

  // ------------------------------------------------------------ camera (portrait; z = 1 frames the plate)
  const first = ink.S.find(x => x.g === 'ol0');
  const tipAt = t => { const f = (first.n - 1) * clamp((t - first.s0) / (first.s1 - first.s0)), j = Math.min(first.n - 2, Math.floor(f)), u = f - j, xy = first.xy;
    const x = xy[2 * j] + (xy[2 * j + 2] - xy[2 * j]) * u, y = xy[2 * j + 1] + (xy[2 * j + 3] - xy[2 * j + 1]) * u;
    const k0 = Math.max(0, j - 3), k1 = Math.min(first.n - 1, j + 4), dx = xy[2 * k1] - xy[2 * k0], dy = xy[2 * k1 + 1] - xy[2 * k0 + 1], L = Math.hypot(dx, dy) || 1;
    return { x, y, dx: dx / L, dy: dy / L }; };
  const followCam = t => { const tp = tipAt(Math.min(t, T.lift)); return { cx: tp.x + 30, cy: tp.y + 60, z: 3.4 * (1 - 0.03 * Math.min(t, 3)), rot: -0.04 + 0.01 * Math.min(t, 3) }; };
  const WIDE = { cx: 540, cy: 900, z: 1, rot: 0 };
  const keys = []; const K = (t, c, e = eio) => keys.push([t, c, e]);
  K(T.peel[1], followCam(T.peel[1]));
  K(6.2, WIDE); K(T.cmp - 0.4, WIDE);
  K(T.cmp + 1.2, { cx: 420, cy: 930, z: 1.12, rot: 0 }); K(T.burn - 0.3, { cx: 420, cy: 930, z: 1.12, rot: 0 }, x => x);
  K(F1.ring[0], { cx: 470, cy: 760, z: 1.25, rot: 0 }); K(F1.travel[1] + 0.8, { cx: 420, cy: 720, z: 1.3, rot: 0 }); K(V.L04.t0 - 0.2, { cx: 430, cy: 760, z: 1.25, rot: 0 }, x => x);
  K(T.crack1 - 0.1, { cx: CX, cy: 860, z: 2.3, rot: 0.01 }); K(T.crack2 + 1.0, { cx: CX - 10, cy: 860, z: 1.9, rot: 0 }, x => x);
  K(V.L05.t0 + 1.4, WIDE); K(T.cart - 0.2, WIDE, x => x);
  K(T.cart + 0.9, { cx: 420, cy: 1040, z: 1.2, rot: 0 }); K(V.L06.t1 + 0.1, { cx: 420, cy: 1040, z: 1.2, rot: 0 }, x => x);
  K(T.colour + 0.6, WIDE); K(T.colour + 3.0, { cx: 541, cy: 904, z: 1.025, rot: -0.0012 }); K(T.caption + 0.4, WIDE); K(DUR + 1, WIDE);
  const camAt = t => {
    if (t <= T.peel[1]) return followCam(t);
    let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
    const [ta, ca] = keys[i], nx = keys[i + 1]; if (!nx || t < ta) return ca;
    const [tb, cb, e] = nx; const u = e(seg(t, ta, tb));
    const za = Math.log(ca.z), zb = Math.log(cb.z), z = Math.exp(lerp(za, zb, u));
    const wa = 1 / ca.z, wb = 1 / cb.z, v = Math.abs(wb - wa) > 1e-6 ? (1 / z - wa) / (wb - wa) : u;
    const k = Math.abs(za - zb) > 0.3 ? clamp(v) : u;
    return { cx: lerp(ca.cx, cb.cx, k), cy: lerp(ca.cy, cb.cy, k), z, rot: lerp(ca.rot || 0, cb.rot || 0, u) };
  };
  function applyCam(ctx, c, pre = null) { ctx.setTransform(1, 0, 0, 1, 0, 0); if (pre) ctx.transform(...pre); ctx.translate(W / 2, H / 2); ctx.rotate(c.rot || 0); ctx.scale(c.z, c.z); ctx.translate(-c.cx, -c.cy); }

  function roundelState(F, t) {
    if (t < F.ring[0]) return null;
    if (!F.travel) return { x: F.slot[0], y: F.slot[1], r: RR, ring: seg(t, ...F.ring), burn: seg(t, F.ring[0] + 0.1, F.ring[1]), travel: 1 };
    const u = eio(seg(t, ...F.travel));
    return { x: lerp(F.f[0], F.slot[0], u), y: lerp(F.f[1], F.slot[1], u) - Math.sin(u * Math.PI) * 30, r: Math.exp(lerp(Math.log(30), Math.log(RR), u)), ring: seg(t, ...F.ring), burn: seg(t, F.ring[0] + 0.1, F.ring[1]), travel: u };
  }
  function drawRoundel(ctx, F, t, cam, art, noColour) {
    const r = roundelState(F, t); if (!r) return;
    if (F.f && r.travel > 0) {               // leader from the trench to the rim
      const dx = F.f[0] - r.x, dy = F.f[1] - r.y, L = Math.hypot(dx, dy) || 1;
      if (L > r.r + 6) { ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 0.95; ctx.beginPath(); ctx.moveTo(F.f[0], F.f[1]); ctx.lineTo(r.x + dx / L * r.r, r.y + dy / L * r.r); ctx.stroke(); ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(F.f[0], F.f[1], 1.8, 0, 7); ctx.fill(); ctx.restore(); }
    }
    ctx.save(); ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.clip();
    ctx.globalAlpha = ss(r.burn); ctx.fillStyle = PAL.paper; ctx.fillRect(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2);
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(paperTexture(W, H), 0, 0, W, H);
    ctx.globalAlpha = 0.55 * ss(r.burn); ctx.fillStyle = PAL.plateTone; ctx.fillRect(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.translate(r.x, r.y); const k = r.r / 500; ctx.scale(k, k);
    art(ctx, t, Math.max(1, 0.55 / (k * cam.z)) ** 0.6);
    ctx.restore();
    roundelFrame(ctx, r.x, r.y, r.r, { p: r.ring, w: 2.0 });
  }
  const label = (ctx, F, t, name, it, note) => {
    if (t < F.name) return; const [lx, ly0] = F.slot, ly = ly0 + RR;
    engraveText(ctx, name, lx, ly + 34, { size: 16, weight: 600, track: 0.12, p: seg(t, F.name, F.name + 0.6) });
    engraveText(ctx, it, lx, ly + 62, { size: 21, italic: true, weight: 400, p: seg(t, F.name + 0.3, F.name + 0.85) });
    if (note) { const ls = wrapLines(ctx, note, 250, { size: 30, font: FONTS.script }), np = seg(t, F.name + 0.6, F.name + 1.6); ls.forEach((ln, q) => writeScript(ctx, ln, lx, ly + 100 + q * 33, { size: 30, p: clamp(np * ls.length - q) })); }
  };

  function drawPaperScene(ctx, t, cam, { noColour = false, pre = null, inkOnly = false } = {}) {
    applyCam(ctx, cam, pre);
    if (!inkOnly) drawSheet(ctx, { W, H, plate: PLATE });
    if (!noColour) wash.draw(ctx, t);
    ink.draw(ctx, t);
    frameInk.draw(ctx, t);
    // the comparison obelisk + man: cut during the scale line, burnished out before the pounders arrive
    const ca = 1 - ss(seg(t, T.burn, T.burn + 0.7));
    if (ca > 0 && t > T.cmp) { ctx.save(); ctx.globalAlpha = ca; cmpI.draw(ctx, t);
      engraveText(ctx, 'THE LARGEST', CMX, 504, { size: 14, weight: 600, track: 0.14, p: seg(t, T.cmp + 1.0, T.cmp + 1.5) });
      engraveText(ctx, 'EVER RAISED', CMX, 526, { size: 14, weight: 600, track: 0.14, p: seg(t, T.cmp + 1.2, T.cmp + 1.7) });
      engraveText(ctx, 'a man', MX + 2, 1290, { size: 17, italic: true, p: seg(t, T.cmp + 2.3, T.cmp + 2.8) });
      ctx.restore();
      if (ca < 1) { ctx.save(); ctx.globalAlpha = (1 - ca) * ca * 2.2; ctx.fillStyle = 'rgba(255,250,236,0.9)'; ctx.fillRect(CMX - 90, 480 + 820 * (1 - ca), 220, 60); ctx.restore(); }
    }
    if (inkOnly) return;
    // titles
    engraveText(ctx, 'THE UNFINISHED OBELISK.', 540, 196, { size: 44, weight: 600, track: 0.12, p: seg(t, T.title, T.title + 1.0) });
    engraveText(ctx, 'Northern quarries, Aswan  ·  plan of the quarry floor', 540, 236, { size: 21, italic: true, p: seg(t, T.title + 0.5, T.title + 1.2) });
    engraveText(ctx, 'PL. I.', BORDER[2] - 18, 128, { size: 17, weight: 600, track: 0.12, align: 'right', p: seg(t, T.title + 0.9, T.title + 1.3) });
    // dimension label, set along the line
    if (t > T.dim + 0.6) {
      ctx.save(); ctx.translate(DX, 795); ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = 'rgba(236,226,202,0.95)'; ctx.fillRect(-64 * seg(t, T.dim + 0.6, T.dim + 0.9), -16, 128 * seg(t, T.dim + 0.6, T.dim + 0.9), 30);
      engraveText(ctx, 'c. 42 M', 0, 9, { size: 22, weight: 600, track: 0.14, p: seg(t, T.dim + 0.8, T.dim + 1.4) });
      engraveText(ctx, 'c. 1,000 tonnes of granite', 0, 54, { size: 22, italic: true, p: seg(t, T.tons, T.tons + 0.9) });
      ctx.restore();
    }
    // pounder roundel + label
    drawRoundel(ctx, F1, t, cam, (c, tt, ws) => { if (!noColour) dWash.draw(c, tt); pd.draw(c, tt, { wScale: ws }); const b = bob(tt); c.save(); c.translate(0, -b); if (!noColour) dWash.draw(c, tt); ball.draw(c, tt, { wScale: ws }); c.restore(); }, noColour);
    label(ctx, F1, t, 'FIG. 1  ·  DOLERITE POUNDER', 'harder than granite', 'pounded, not carved');
    // cartouche roundel + label
    drawRoundel(ctx, F2, t, cam, (c, tt, ws) => { ct.draw(c, tt, { wScale: ws }); 'HATSHEPSUT'.split('').forEach((ch, i) => engraveText(c, ch, 0, -238 + i * 50, { size: 50, weight: 600, p: seg(tt, F2.cont[0] + 0.5 + i * 0.07, F2.cont[0] + 0.8 + i * 0.07) })); }, noColour);
    label(ctx, F2, t, 'FIG. 2  ·  QUEEN HATSHEPSUT ?', 'c. 1500 BC  ·  possibly', null);
    // caption and channel
    engraveText(ctx, 'Never raised. Never moved.', 540, 1350, { size: 32, italic: true, weight: 500, p: seg(t, T.caption, T.caption + 1.0) });
    engraveText(ctx, 'VANISHED ERAS', 540, 1396, { size: 15, weight: 600, track: 0.32, p: seg(t, T.chan, T.chan + 0.6) });
  }

  function screenOf(cam, x, y) { const m = new DOMMatrix().translateSelf(W / 2, H / 2).rotateSelf(cam.rot * 180 / Math.PI).scaleSelf(cam.z, cam.z).translateSelf(-cam.cx, -cam.cy); const p = m.transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }
  function drawCopperScene(ctx, t, cam) {
    applyCam(ctx, cam);
    Cu.drawCopper(ctx, [-300, -300, W + 300, H + 300]);
    Cu.copperLight(ctx, W, H, cam); applyCam(ctx, cam);
    guide.draw(ctx, Infinity, { color: 'rgba(255,226,196,0.4)', wScale: 0.3, dx: -0.25, dy: -0.25 });
    guide.draw(ctx, Infinity, { color: 'rgba(60,24,8,0.25)', wScale: 0.2, dx: 0.2, dy: 0.2 });
    Cu.drawGrooves(ctx, ink, Math.min(t, T.lift + 0.001), { zoom: cam.z });
    const tp = tipAt(Math.min(t, T.lift)), sp = screenOf(cam, tp.x, tp.y), dv = [tp.dx * Math.cos(cam.rot) - tp.dy * Math.sin(cam.rot), tp.dx * Math.sin(cam.rot) + tp.dy * Math.cos(cam.rot)];
    const lift = ss(seg(t, T.lift, T.lift + 0.35)), cut = (Math.min(t, T.lift) + 1.6) * 150;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); Cu.drawSwarf(ctx, sp, dv, cut, { s: 1.25 }); Cu.drawBurin(ctx, sp, dv, { s: 1.1, lift }); ctx.restore();
  }
  function drawPeel(ctx, t, cam) {
    const u = ss(seg(t, ...T.peel)) * 0.7 + seg(t, ...T.peel) * 0.3, dir = [0.6, 0.8], span = 3000, off = lerp(-span / 2 - 260, span / 2 + 260, u);
    const c = [W / 2 - dir[0] * off, H / 2 - dir[1] * off], n = [-dir[1], dir[0]], fw = 380;
    const band = (d0, d1) => { const A = [c[0] + dir[0] * d0, c[1] + dir[1] * d0], Bp = [c[0] + dir[0] * d1, c[1] + dir[1] * d1]; ctx.beginPath(); ctx.moveTo(A[0] + n[0] * 3000, A[1] + n[1] * 3000); ctx.lineTo(A[0] - n[0] * 3000, A[1] - n[1] * 3000); ctx.lineTo(Bp[0] - n[0] * 3000, Bp[1] - n[1] * 3000); ctx.lineTo(Bp[0] + n[0] * 3000, Bp[1] + n[1] * 3000); ctx.closePath(); };
    drawCopperScene(ctx, t, cam);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); band(0, 4000); ctx.clip(); drawPaperScene(ctx, t, cam, { noColour: true }); ctx.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); band(-fw * 0.9, -fw * 2.2); ctx.clip();
    const sg = ctx.createLinearGradient(c[0] - dir[0] * fw * 0.9, c[1] - dir[1] * fw * 0.9, c[0] - dir[0] * fw * 2.2, c[1] - dir[1] * fw * 2.2); sg.addColorStop(0, 'rgba(30,10,2,0.6)'); sg.addColorStop(1, 'rgba(30,10,2,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); band(0, -fw); ctx.clip();
    ctx.fillStyle = '#efe6d0'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(paperTexture(W, H), 0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    const dx = dir[0], dy = dir[1], cd = c[0] * dx + c[1] * dy, M = [1 - 2 * dx * dx, -2 * dx * dy, -2 * dx * dy, 1 - 2 * dy * dy, 2 * cd * dx, 2 * cd * dy];
    ctx.globalAlpha = 0.28; ctx.filter = 'blur(0.8px)'; drawPaperScene(ctx, t, cam, { noColour: true, pre: M, inkOnly: true }); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
    const fg = ctx.createLinearGradient(c[0], c[1], c[0] - dir[0] * fw, c[1] - dir[1] * fw);
    fg.addColorStop(0, 'rgba(70,52,28,0.55)'); fg.addColorStop(0.06, 'rgba(120,96,60,0.2)'); fg.addColorStop(0.22, 'rgba(255,252,242,0.55)'); fg.addColorStop(0.5, 'rgba(255,255,255,0.05)'); fg.addColorStop(0.85, 'rgba(120,96,60,0.25)'); fg.addColorStop(1, 'rgba(80,60,34,0.45)');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function drawSubs(ctx, t) {
    const sb = subs.find(x => t >= x.t0 && t < x.t1); if (!sb) return;
    const a = Math.min(seg(t, sb.t0, sb.t0 + 0.2), 1 - seg(t, sb.t1 - 0.15, sb.t1));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const size = 44, lines = wrapLines(ctx, sb.text, 840, { size, font: FONTS.script }).slice(0, 3);
    const lh = size * 1.1, hgt = lines.length * lh + 26, wid = Math.min(940, Math.max(...lines.map(l => measure(ctx, l, { size, font: FONTS.script, weight: 400 }).tw)) + 70);
    const y0 = 1430, y1 = y0 + hgt, x0 = 540 - wid / 2;
    ctx.globalAlpha = a; ctx.shadowColor = 'rgba(60,40,20,0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; ctx.fillStyle = '#f4eddb'; ctx.beginPath();
    const R = B.RNG(7); ctx.moveTo(x0, y0); for (let x = x0; x <= x0 + wid; x += 14) ctx.lineTo(x, y0 + (R() - 0.5) * 2.2); for (let y = y0; y <= y1; y += 12) ctx.lineTo(x0 + wid + (R() - 0.5) * 2, y); for (let x = x0 + wid; x >= x0; x -= 14) ctx.lineTo(x, y1 + (R() - 0.5) * 2.2); for (let y = y1; y >= y0; y -= 12) ctx.lineTo(x0 + (R() - 0.5) * 2, y); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    lines.forEach((ln, i) => writeScript(ctx, ln, 540, y0 + 13 + lh * (i + 0.78), { size, color: '#2b1e14', p: 1, alpha: a }));
    ctx.restore();
  }
  function render(ctx, t, { nosub = false } = {}) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    const cam = camAt(t);
    if (t < T.peel[0]) drawCopperScene(ctx, t, cam); else if (t < T.peel[1]) drawPeel(ctx, t, cam); else drawPaperScene(ctx, t, cam);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (t >= T.peel[0]) { const vg = ctx.createRadialGradient(W / 2, H * 0.47, H * 0.42, W / 2, H / 2, H * 0.85); vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(120,86,46,0.22)'); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    if (!nosub) drawSubs(ctx, t);
  }

  // ------------------------------------------------------------ sound cues
  const EV = [{ t: 0, type: 'room', d: DUR }, { t: 0, type: 'burin', until: T.lift }, { t: T.lift, type: 'lift' }, { t: T.peel[0] - 0.25, type: 'press' }, { t: T.peel[0], type: 'peel' },
    { t: T.build.ol[0], type: 'hatch', until: T.build.h3[1] }, { t: T.title, type: 'letters', dur: 1.0 }, { t: T.dim, type: 'scribe', dur: 1.0 }, { t: T.dim + 0.8, type: 'letters', dur: 0.6 }, { t: T.tons, type: 'quill', dur: 0.9 },
    { t: T.cmp, type: 'hatch', until: T.cmp + 2.4 }, { t: T.cmp + 1.0, type: 'letters', dur: 0.7 }, { t: T.burn, type: 'burnish', dur: 0.7 },
    { t: F1.ring[0], type: 'ring' }, { t: F1.travel[0], type: 'travel', until: F1.travel[1] }, { t: F1.travel[1], type: 'land' }, { t: F1.cont[0], type: 'hatch', until: F1.cont[1] }, { t: F1.name, type: 'letters', dur: 0.8 }, { t: F1.name + 0.6, type: 'quill', dur: 1.0 },
    { t: T.trench[0], type: 'hatch', until: T.trench[1] },
    ...hits.map(t => ({ t, type: 'pound' })),
    { t: T.crack1, type: 'crack' }, { t: T.crack2, type: 'crack', v: 0.7 }, { t: T.crack2 + 0.45, type: 'crack', v: 0.55 },
    { t: T.stop, type: 'silence', until: T.stop + 1.4 },
    { t: F2.ring[0], type: 'ring' }, { t: F2.cont[0], type: 'hatch', until: F2.cont[1] }, { t: F2.name, type: 'letters', dur: 0.8 },
    { t: T.colour, type: 'drop' }, { t: T.colour + 0.5, type: 'drop' }, { t: T.colour + 0.9, type: 'drop' },
    { t: T.caption, type: 'letters', dur: 1.0 }, { t: T.chan, type: 'letters', dur: 0.6 }];
  vo.forEach(v => EV.push({ t: v.t0, type: 'vo', id: v.id, dur: v.t1 - v.t0 }));
  EV.sort((a, b) => a.t - b.t);
  return { render, DUR, T, EV, subs, vo, cam: camAt };
}
