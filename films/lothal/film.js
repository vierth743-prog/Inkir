// "Lothal: The 4,000-Year-Old Dockyard" — vertical Short, Lemo-Opuscar Woodcut Print (TREATMENT.md).
// One printed plate per narration line; every plate carves itself in, captions are letterpress in the bottom margin.
// The one colour plate is Prussian blue, kept for water: the sea, the basin, the river that later moved away.
import * as WC from './engine/index.js';
import { clamp, lerp, seg, ss, eio, eo, mulberry } from '/core/lib.js';
const W = 1080, H = 1920, IMG = { x: 44, y: 170, w: 992, h: 1240 }, PW = IMG.w, PH = IMG.h;
export let DUR = 48, EV = [], SUBS = [];
let TL, L = [], P, M, m, C, c, NOSUB = false;
const BLUE = '#1F4E8C';
const light = WC.light(.5, -.7, .55);
const down = (y0 = 0, y1 = PH) => (x, y) => (y - y0) / (y1 - y0);
const from = (cx, cy, r = 900) => (x, y) => Math.hypot(x - cx, y - cy) / r;
const wavy = (k = .12, f = 38) => (x, y) => k * Math.sin(x / f + y / 90);
const PL = [];   // plates: {draw(t, lt), t0, t1}

function water(poly, t0, t1, key, o = {}) {   // carved water: wide wavy cuts, blue plate behind
  const reg = new WC.Region([poly], { res: 2 });
  return WC.hatch(reg, { dir: wavy(o.k ?? .14, o.f ?? 34), tone: () => o.tone ?? .78, sp: o.sp ?? 13, lo: .2, hi: .95, kind: 'u', seg: [50, 140], gap: [6, 16], seed: o.seed ?? 4, reveal: { t0, t1, key: key || down() } });
}
function ground(poly, t0, t1, o = {}) {        // land: sparse hatching in one direction
  const reg = new WC.Region([poly], { res: 3 });
  return WC.hatch(reg, { dir: () => o.ang ?? -.35, tone: o.tone || ((x, y) => .25 + .25 * Math.sin(x / 210 + y / 330)), sp: o.sp ?? 15, lo: .3, hi: .9, kind: 'v', seg: [40, 120], gap: [8, 30], seed: o.seed ?? 9, reveal: { t0, t1, key: o.key || down() } });
}
function text(g, s, x, y, size, o = {}) {      // carved (white on the block) or inked (black) letters
  g.save(); g.font = `400 ${size}px "${o.sc ? 'IM Fell English SC' : 'IM Fell English'}"`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  g.globalAlpha = o.a ?? 1; g.fillStyle = o.ink ? '#000' : '#fff'; if ('letterSpacing' in g) g.letterSpacing = `${o.track ?? 0}px`; g.fillText(s, x, y); g.restore();
}
const rectP = (x, y, w, h) => WC.rect(x, y, w, h);
const ring = (x, y, w, h, d) => [rectP(x, y, w, h), rectP(x + d, y + d, w - 2 * d, h - 2 * d).reverse()];

export async function init(g, qs) {
  NOSUB = qs && qs.get('subs') === '0'; TL = await (await fetch('timeline.json')).json(); L = TL.lines; DUR = TL.dur;
  P = WC.makePrinter(W, H); [M, m] = WC.canvas(W, H); [C, c] = WC.canvas(W, H);
  SUBS = L.map((l, i) => ({ id: l.id, t0: l.t0 - .05, t1: Math.min(l.t0 + Math.max(1.8, l.dur + .6), L[i + 1] ? L[i + 1].t0 - .08 : 1e9), text: l.sub }));
  const T = i => L[i].t0, E = i => (L[i + 1] ? L[i + 1].t0 : TL.end + 2.6);

  // 1 — the hook: a basin as long as two football fields, the sea let in (aerial)
  { const t0 = T(0) - .5, bx = 200, by = 300, bw = 600, bh = 800, d = 46;
    const land = ground(rectP(0, 0, PW, PH), t0, t0 + 1.4, { ang: -.6 });
    const wall = WC.shape(ring(bx, by, bw, bh, d), { light, sp: 7, halo: 6, dir: 0, reveal: { t0: t0 + .2, t1: t0 + 1.6, key: down() } });
    const courses = []; for (let y = by + 12; y < by + bh; y += 22) courses.push(...WC.cutAlong([[bx + 6, y], [bx + d - 6, y]], { w: 2, kind: 'k', seed: y }), ...WC.cutAlong([[bx + bw - d + 6, y], [bx + bw - 6, y]], { w: 2, kind: 'k', seed: y + 1 }));
    const inlet = [[470, 0], [530, 0], [530, by + d], [470, by + d]], basin = rectP(bx + d, by + d, bw - 2 * d, bh - 2 * d);
    const wIn = water(inlet, T(0) + .4, T(0) + 1.4, down(0, by + d)), wB = water(basin, T(0) + 1.3, T(0) + 4.6, down(by, by + bh), { seed: 6 });
    PL.push({ t0: T(0) - .7, t1: E(0), cam: [1.0, 1.06], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); WC.drawStrokes(m, land, { t }); m.fillStyle = '#000'; m.fillRect(bx - 10, by - 10, bw + 20, bh + 20); m.fillRect(460, 0, 80, by);
      wall.draw(m, t); WC.drawStrokes(m, courses, { t: t - 1.4 }); WC.drawStrokes(m, wIn, { t }); WC.drawStrokes(m, wB, { t });
      const f = ss(seg(t, T(0) + 1.3, T(0) + 4.6)); WC.plate(c, [inlet], ss(seg(t, T(0) + .4, T(0) + 1.4))); WC.plate(c, [rectP(bx + d, by + d, bw - 2 * d, (bh - 2 * d) * f)], 1);
      // two football fields, scratched beside the basin
      const a = seg(t, T(0) + 2.4, T(0) + 3.2); if (a > 0) { for (let k = 0; k < 2; k++) { m.save(); m.globalAlpha = a; m.strokeStyle = '#fff'; m.lineWidth = 3; m.strokeRect(850, by + k * 400 + 10, 110, 380); m.beginPath(); m.moveTo(850, by + k * 400 + 200); m.lineTo(960, by + k * 400 + 200); m.stroke(); m.beginPath(); m.arc(905, by + k * 400 + 200, 30, 0, 7); m.stroke(); m.restore(); } text(m, '× 2', 905, by + bh + 50, 46, { a }); }
    } }); }

  // 2 — the map: Lothal at the head of the Gulf of Khambhat, Gujarat
  { const t0 = T(1) - .45;
    const land = [[0, 0], [PW, 0], [PW, PH], [760, PH], [700, 980], [640, 760], [600, 640], [560, 700], [530, 900], [470, 1060], [330, 1130], [170, 1090], [70, 960], [40, 800], [110, 720], [40, 640], [0, 610]];
    const L2 = WC.shape([land], { light, sp: 11, halo: 7, R: 80, reveal: { t0, t1: t0 + 1.3, key: from(600, 640, 900) } });
    const sea = water([[0, 610], [40, 640], [110, 720], [40, 800], [70, 960], [170, 1090], [330, 1130], [470, 1060], [530, 900], [560, 700], [600, 640], [640, 760], [700, 980], [760, PH], [0, PH]], t0 + .3, t0 + 1.6, from(600, 640, 900), { sp: 15 });
    const pin = WC.rays(598, 628, { n: 16, r0: 22, r1: [50, 90], w: 5, seed: 3, reveal: { t0: T(1) + .6, t1: T(1) + 1.2 } });
    PL.push({ t0, t1: E(1), cam: [1.08, 1.0], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); L2.draw(m, t); WC.drawStrokes(m, sea, { t });
      c.save(); WC.plate(c, [[[0, 610], [40, 640], [110, 720], [40, 800], [70, 960], [170, 1090], [330, 1130], [470, 1060], [530, 900], [560, 700], [600, 640], [640, 760], [700, 980], [760, PH], [0, PH]]], ss(seg(t, t0 + .3, t0 + 1.6))); c.restore();
      WC.drawStrokes(m, pin, { t }); const a = ss(seg(t, T(1) + .5, T(1) + 1)); m.fillStyle = `rgba(255,255,255,${a})`; m.beginPath(); m.arc(598, 628, 14, 0, 7); m.fill();
      const a2 = ss(seg(t, T(1) + 1.6, T(1) + 2.2)); m.fillStyle = '#000'; if (a > 0) m.fillRect(290, 520, 290, 80); if (a2 > 0) m.fillRect(580, 255, 360, 90); text(m, 'LOTHAL', 570, 560, 64, { sc: true, a, align: 'right', track: 4 }); text(m, 'GUJARAT', 760, 300, 54, { sc: true, a: a2, track: 8 });
      text(m, 'Gulf of Khambhat', 560, 1190, 40, { a: ss(seg(t, T(1) + 2, T(1) + 2.6)) }); text(m, 'Arabian Sea', 230, 1210, 40, { a: ss(seg(t, T(1) + 2.2, T(1) + 2.8)) });
    } }); }

  // 3 — fired brick, about 214 metres
  { const t0 = T(2) - .45, wy = 520;
    const wallP = rectP(0, wy, PW, PH - wy), wallS = WC.shape([wallP], { light, sp: 8, dir: 0, tone: reg => (x, y) => .35 + .3 * Math.sin(y / 30) ** 2, reveal: { t0, t1: t0 + 1.2, key: down(wy, PH) } });
    const mortar = []; let row = 0; for (let y = wy + 70; y < PH; y += 70, row++) { mortar.push(...WC.cutAlong([[0, y], [PW, y]], { w: 6, kind: 'v', seed: y, seg: [80, 220], gap: [2, 6], reveal: { t0: t0 + .4 + row * .08, t1: t0 + 1.4 + row * .08, speed: 1600 } })); for (let x = (row % 2) * 80; x < PW; x += 160) mortar.push(...WC.cutAlong([[x, y - 70], [x, y]], { w: 5, kind: 'v', seed: x + y, reveal: { t0: t0 + .6 + row * .08, t1: t0 + .9 + row * .08, speed: 600 } })); }
    const wtr = water(rectP(0, 0, PW, wy - 30), t0 + .3, t0 + 1.4, down(0, wy), { sp: 14 });
    const arrow = WC.cutAlong([[90, 420], [PW - 90, 420]], { w: 8, kind: 'u', seed: 5, seg: [900, 1000], reveal: { t0: T(2) + .8, t1: T(2) + 2.2, speed: 700 } });
    PL.push({ t0, t1: E(2), cam: [1.0, 1.05], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); WC.drawStrokes(m, wtr, { t }); WC.plate(c, [rectP(0, 0, PW, wy - 30)], ss(seg(t, t0 + .3, t0 + 1.4)));
      wallS.draw(m, t); WC.drawStrokes(m, mortar, { t });
      m.fillStyle = '#000'; m.fillRect(0, 330, PW, 170); WC.drawStrokes(m, arrow, { t });
      const a = ss(seg(t, T(2) + 1.8, T(2) + 2.4)); for (const [x, s] of [[90, 1], [PW - 90, -1]]) { m.save(); m.globalAlpha = a; m.fillStyle = '#fff'; m.beginPath(); m.moveTo(x - s * 4, 420); m.lineTo(x + s * 40, 395); m.lineTo(x + s * 40, 445); m.fill(); m.restore(); }
      text(m, '≈ 214 m', PW / 2, 372, 66, { a, sc: true });
    } }); }

  // 4 — section: the channel, the spillway, the tide going out while the basin stays full
  { const t0 = T(3) - .45, gy = 760;
    const groundP = [[0, gy], [180, gy], [180, 1060], [640, 1060], [640, gy], [PW, gy], [PW, PH], [0, PH]];
    const G = WC.shape([groundP], { light, sp: 10, halo: 6, dir: -.2, reveal: { t0, t1: t0 + 1.1, key: down(gy, PH) } });
    const basinW = water(rectP(180, 820, 460, 240), t0 + .5, t0 + 1.5, down(820, 1060)), seaW = water(rectP(700, 560, PW - 700, 500), t0 + .5, t0 + 1.5, down(560, 1060), { seed: 8 });
    const sky = WC.rays(PW * .5, 140, { n: 26, r0: 70, r1: [300, 560], w: 10, seed: 6, a0: 0, a1: Math.PI, reveal: { t0, t1: t0 + 1.2 } });
    PL.push({ t0, t1: E(3), cam: [1.05, 1.0], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); WC.drawStrokes(m, sky, { t }); m.fillStyle = '#fff'; m.beginPath(); m.arc(PW * .5, 140, 56 * ss(seg(t, t0, t0 + .8)), 0, 7); m.fill();
      const tide = ss(seg(t, T(3) + 2.2, T(3) + 4.6)), seaTop = lerp(800, 1000, tide);
      m.save(); m.beginPath(); m.rect(700, seaTop, PW - 700, 1060 - seaTop); m.clip(); WC.drawStrokes(m, seaW, { t }); m.restore();
      WC.drawStrokes(m, basinW, { t }); WC.plate(c, [rectP(180, 820, 460, 240)], ss(seg(t, t0 + .5, t0 + 1.5))); WC.plate(c, [rectP(700, seaTop, PW - 700, 1060 - seaTop)], ss(seg(t, t0 + .5, t0 + 1.5)));
      // the sea floor beyond the wall, the spillway gate in the wall
      m.fillStyle = '#000'; m.fillRect(640, gy, 60, 300); m.fillRect(700, 1060, PW - 700, PH - 1060);
      G.draw(m, t);
      const ga = ss(seg(t, T(3) + 1.6, T(3) + 2.2)); m.save(); m.globalAlpha = ga; m.fillStyle = '#fff'; m.fillRect(655, 830, 30, 120); m.fillStyle = '#000'; for (let k = 0; k < 4; k++) m.fillRect(655, 845 + k * 28, 30, 6); m.restore();
      text(m, 'BASIN', 410, 715, 46, { sc: true, a: ss(seg(t, T(3) + .2, T(3) + .7)), track: 6 }); text(m, 'SPILLWAY', 640, 640, 40, { sc: true, a: ga, track: 4 });
      text(m, tide < .5 ? 'HIGH TIDE' : 'LOW TIDE', 850, 500, 46, { sc: true, a: ss(seg(t, T(3) + 1, T(3) + 1.5)), track: 4 });
    } }); }

  // 5 — a ship in the dock, "the oldest dockyard on Earth"
  { const t0 = T(4) - .45;
    const hull = [[150, 760], [250, 820], [750, 820], [850, 760], [900, 640], [860, 700], [760, 740], [240, 740], [140, 700], [100, 640]];
    const H5 = WC.shape([hull], { light, sp: 7, halo: 7, R: 40, reveal: { t0: t0 + .2, t1: t0 + 1.2, key: from(500, 780, 500) } });
    const sail = [[340, 330], [660, 330], [640, 680], [360, 680]], S5 = WC.shape([sail], { light: WC.light(-.6, -.4, .6), sp: 9, halo: 6, dir: Math.PI / 2, reveal: { t0: t0 + .6, t1: t0 + 1.6, key: down(330, 680) } });
    const mast = WC.cutAlong([[500, 260], [500, 740]], { w: 4, kind: 'k', seg: [600, 700], reveal: { t0: t0 + .4, t1: t0 + .8, speed: 1200 } });
    const wW = water(rectP(0, 800, PW, PH - 800), t0, t0 + 1.2, down(800, PH)), sky = WC.rays(500, 300, { n: 40, r0: 260, r1: [600, 900], w: 12, seed: 9, reveal: { t0: t0 + .8, t1: t0 + 2 } });
    PL.push({ t0, t1: E(4), cam: [1.0, 1.07], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); WC.drawStrokes(m, sky, { t }); WC.drawStrokes(m, wW, { t }); WC.plate(c, [rectP(0, 800, PW, PH - 800)], ss(seg(t, t0, t0 + 1.2)));
      const bob = Math.sin(t * 1.6) * 6; m.save(); m.translate(0, bob); c.save(); c.translate(0, bob); S5.draw(m, t); WC.drawStrokes(m, mast, { t }); H5.draw(m, t); m.restore(); c.restore();
      text(m, 'S. R. RAO · 1950s', PW / 2, 1120, 44, { sc: true, a: ss(seg(t, T(4) + .6, T(4) + 1.2)), track: 6 });
      const ta = ss(seg(t, T(4) + 3, T(4) + 3.6)); if (ta > 0) { m.fillStyle = '#000'; m.fillRect(0, 110, PW, 100); }
      text(m, 'THE OLDEST DOCKYARD?', PW / 2, 160, 58, { sc: true, a: ss(seg(t, T(4) + 3, T(4) + 3.6)), track: 4 });
    } }); }

  // 6 — warehouse platform and carnelian beads
  { const t0 = T(5) - .45, beads = [];
    for (let i = 0; i < 9; i++) { const u = i / 8, x = 120 + u * 760, y = 820 + Math.sin(u * Math.PI) * 170, rx = i % 3 === 1 ? 70 : 46, ry = 34;
      beads.push(WC.shape([WC.ellipse(x, y, rx, ry, 40, Math.sin(u * Math.PI) * .0)], { light, sp: 6, halo: 5, R: 30, dir: WC.dirRing(x, y, ry / rx), reveal: { t0: T(5) + 1.4 + i * .12, t1: T(5) + 2.0 + i * .12, key: from(x, y, 80) } })); }
    const string = WC.cutAlong(Array.from({ length: 40 }, (_, k) => { const u = k / 39; return [100 + u * 800, 820 + Math.sin(u * Math.PI) * 170]; }), { w: 3, kind: 'k', seg: [900, 1000], reveal: { t0: T(5) + 1.2, t1: T(5) + 1.8, speed: 1400 } });
    const blocks = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) blocks.push(WC.shape([rectP(80 + k * 145 + (r % 2) * 30, 230 + r * 110, 120, 90)], { light, sp: 7, halo: 5, dir: 0, seed: r * 9 + k, reveal: { t0: t0 + .1 + (r * 6 + k) * .04, t1: t0 + .7 + (r * 6 + k) * .04, key: down(230, 560) } }));
    const fl = WC.flecks(Array.from({ length: 30 }, (_, k) => { const R = mulberry(k + 3); return [80 + R() * 840, 1060 + R() * 150, 3 + R() * 4]; }), { seed: 4 });
    PL.push({ t0, t1: E(5), cam: [1.06, 1.0], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); for (const b of blocks) b.draw(m, t);
      text(m, 'WAREHOUSE', PW / 2, 620, 46, { sc: true, a: ss(seg(t, T(5) + .4, T(5) + .9)), track: 6 });
      WC.drawStrokes(m, string, { t }); for (const b of beads) b.draw(m, t); if (t > T(5) + 2.2) WC.drawStrokes(m, fl, { t: 1e9 });
      text(m, 'carnelian beads', PW / 2, 1150, 48, { a: ss(seg(t, T(5) + 2.4, T(5) + 3)) });
    } }); }

  // 7 — a seal from the Persian Gulf, a route across the sea
  { const t0 = T(6) - .45, cx = 496, cy = 520, R = 230;
    const seal = WC.shape([WC.ellipse(cx, cy, R, R, 80)], { light, sp: 8, halo: 8, R: 90, dir: WC.dirRing(cx, cy), reveal: { t0, t1: t0 + 1.1, key: from(cx, cy, R) } });
    const motif = []; for (const r of [70, 140, 200]) motif.push(...WC.cutAlong(WC.ellipse(cx, cy, r, r, 60), { closed: true, w: r === 140 ? 10 : 5, kind: 'v', seed: r, seg: [40, 90], gap: [10, 18], reveal: { t0: t0 + .7, t1: t0 + 1.5, speed: 900 } }));
    const dots = WC.flecks(Array.from({ length: 12 }, (_, k) => [cx + Math.cos(k / 12 * 6.283) * 105, cy + Math.sin(k / 12 * 6.283) * 105, 8]), { seed: 2 });
    const sea = water(rectP(0, 880, PW, PH - 880), t0 + .2, t0 + 1.2, down(880, PH), { sp: 15 });
    const route = WC.cutAlong(Array.from({ length: 30 }, (_, k) => { const u = k / 29; return [900 - u * 820, 1060 - Math.sin(u * Math.PI) * 120]; }), { w: 9, kind: 'u', seg: [40, 70], gap: [22, 30], reveal: { t0: T(6) + .8, t1: T(6) + 2.6, speed: 500 } });
    PL.push({ t0, t1: E(6), cam: [1.0, 1.06], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); WC.drawStrokes(m, sea, { t }); WC.plate(c, [rectP(0, 880, PW, PH - 880)], ss(seg(t, t0 + .2, t0 + 1.2)));
      seal.draw(m, t); WC.drawStrokes(m, motif, { t }); if (t > t0 + 1.4) WC.drawStrokes(m, dots, { t: 1e9 });
      m.fillStyle = '#000'; m.fillRect(0, 1000, PW, 90); WC.drawStrokes(m, route, { t });
      text(m, 'PERSIAN GULF', 60, 830, 42, { sc: true, a: ss(seg(t, T(6) + 2.2, T(6) + 2.8)), align: 'left', track: 4 }); text(m, 'LOTHAL', 940, 830, 42, { sc: true, a: ss(seg(t, T(6) + .6, T(6) + 1.1)), align: 'right', track: 4 });
    } }); }

  // 8 — dock, or a giant water tank?
  { const t0 = T(7) - .45, bx = 220, by = 360, bw = 560, bh = 640, d = 40;
    const wall = WC.shape(ring(bx, by, bw, bh, d), { light, sp: 7, halo: 6, dir: 0, reveal: { t0, t1: t0 + 1, key: down(by, by + bh) } });
    const wB = water(rectP(bx + d, by + d, bw - 2 * d, bh - 2 * d), t0 + .3, t0 + 1.2, down(by, by + bh));
    PL.push({ t0, t1: E(7), cam: [1.04, 1.0], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); wall.draw(m, t); WC.drawStrokes(m, wB, { t }); WC.plate(c, [rectP(bx + d, by + d, bw - 2 * d, bh - 2 * d)], ss(seg(t, t0 + .3, t0 + 1.2)));
      const flip = (t - T(7)) % 1.6 < .8; const a = ss(seg(t, T(7) + .2, T(7) + .6));
      text(m, 'DOCK', 300, 220, 70, { sc: true, a: a * (flip ? 1 : .35), track: 6 }); text(m, 'TANK', 700, 220, 70, { sc: true, a: a * (flip ? .35 : 1), track: 6 });
      text(m, '?', PW / 2, 680, 260, { a: ss(seg(t, T(7) + .8, T(7) + 1.2)), ink: true });
    } }); }

  // 9 — floods, the river moves, the port is buried
  { const t0 = T(8) - .45, bx = 220, by = 520, bw = 560, d = 40;
    const rain = []; const R = mulberry(7); for (let k = 0; k < 70; k++) { const x = R() * (PW + 300), y = R() * 700, Lr = 60 + R() * 80; rain.push(...WC.cutAlong([[x, y], [x - Lr * .45, y + Lr]], { w: 3 + R() * 3, kind: 'v', seed: k, seg: [200, 300] })); }
    const wall = WC.shape(ring(bx, by, bw, 420, d), { light, sp: 7, halo: 6, dir: 0 });
    PL.push({ t0, t1: E(8), cam: [1.0, 1.05], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); const fall = (t * 900) % 700;
      m.save(); m.translate(0, fall - 700); WC.drawStrokes(m, rain, { t: 1e9 }); m.translate(0, 700); WC.drawStrokes(m, rain, { t: 1e9 }); m.restore();
      m.fillStyle = '#000'; m.fillRect(0, by - 20, PW, PH); wall.draw(m, 1e9);
      // the river swings away across the plate (blue), then the mud rises in layers over the basin
      const sw = ss(seg(t, T(8) + .8, T(8) + 2.4)); const riv = []; for (let k = 0; k <= 30; k++) { const u = k / 30; riv.push([lerp(500, 900, sw) + Math.sin(u * 6 + sw * 2) * 60, 900 + u * 340]); }
      m.save(); m.strokeStyle = '#fff'; m.lineWidth = 46; m.lineCap = 'round'; m.beginPath(); riv.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); m.restore();
      c.save(); c.strokeStyle = '#000'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); riv.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();
      const mud = ss(seg(t, T(8) + 2, T(8) + 4.2)), top = lerp(PH, by - 40, mud);
      m.fillStyle = '#000'; m.fillRect(0, top, PW, PH - top);
      for (let k = 0; k < 9; k++) { const y = top + 20 + k * 52; if (y > PH) break; m.save(); m.strokeStyle = '#fff'; m.lineWidth = 3 + (k % 3) * 2; m.beginPath(); for (let x = 0; x <= PW; x += 40) m.lineTo(x, y + Math.sin(x / 70 + k) * 6); m.stroke(); m.restore(); }
    } }); }

  // 10 — the mound of the dead
  { const t0 = T(9) - .45;
    const mound = [[0, 980], [160, 900], [380, 820], [620, 830], [820, 900], [PW, 960], [PW, PH], [0, PH]];
    const Mo = WC.shape([mound], { light: WC.light(.7, -.3, .5), sp: 9, halo: 7, R: 120, dir: -.15, reveal: { t0, t1: t0 + 1.2, key: down(820, PH) } });
    const sun = WC.rays(500, 830, { n: 46, r0: 150, r1: [500, 900], w: 13, seed: 12, a0: Math.PI, a1: Math.PI * 2, reveal: { t0: t0 + .4, t1: t0 + 2 } });
    PL.push({ t0, t1: TL.dur + 1, cam: [1.07, 1.0], draw(t) {
      m.fillStyle = '#000'; m.fillRect(0, 0, PW, PH); WC.drawStrokes(m, sun, { t }); m.fillStyle = '#fff'; m.beginPath(); m.arc(500, 830, 120 * ss(seg(t, t0 + .2, t0 + 1)), Math.PI, 0); m.fill();
      Mo.draw(m, t);
      const ma = ss(seg(t, T(9) + 2.4, T(9) + 3)); m.fillStyle = '#000'; if (ma > 0) m.fillRect(150, 430, PW - 300, 80); if (ss(seg(t, T(9) + 1.6, T(9) + 2.2)) > 0) m.fillRect(80, 250, PW - 160, 160);
      text(m, 'LOTHAL', PW / 2, 330, 150, { sc: true, a: ss(seg(t, T(9) + 1.6, T(9) + 2.2)), track: 10 });
      text(m, 'the mound of the dead', PW / 2, 470, 60, { a: ss(seg(t, T(9) + 2.4, T(9) + 3)) });
      const a = ss(seg(t, TL.end + .2, TL.end + .8)); if (a > 0) { m.fillStyle = '#000'; m.fillRect(250, 1075, PW - 500, 70); } text(m, 'VANISHED ERAS', PW / 2, 1110, 44, { sc: true, a, track: 10 });
    } }); }

  EV = L.map(l => ({ t: l.t0, type: 'vo', id: l.id, dur: l.dur }));
  PL.forEach((p, i) => { if (i) EV.push({ t: p.t0, type: 'press', i }); EV.push({ t: p.t0 + .15, type: 'carve', i }); });
  EV.push({ t: TL.end + .2, type: 'end' }); EV.sort((a, b) => a.t - b.t);
}

function caption(t) {
  if (NOSUB) return; const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const a = Math.min(seg(t, s.t0, s.t0 + .1), 1 - seg(t, s.t1 - .15, s.t1));
  m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.font = '400 56px "IM Fell English"'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillStyle = `rgba(0,0,0,${a})`;
  const words = s.text.split(' '), lines = []; let cur = '';
  for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (m.measureText(tt).width > 940 && cur) { lines.push(cur); cur = w; } else cur = tt; } if (cur) lines.push(cur);
  const y0 = IMG.y + IMG.h + 250 - (lines.length - 1) * 36; lines.forEach((ln, i) => m.fillText(ln, W / 2, y0 + i * 72));
  m.restore();
}
export function render(g, t) {
  const k = Math.max(0, PL.findIndex((p, i) => t >= p.t0 && (i === PL.length - 1 || t < PL[i + 1].t0)));
  const p = PL[k];
  m.setTransform(1, 0, 0, 1, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); c.clearRect(0, 0, W, H);
  // top margin: a letterpress running head
  m.save(); m.font = '400 40px "IM Fell English SC"'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillStyle = '#000'; if ('letterSpacing' in m) m.letterSpacing = '6px'; m.fillText('LOTHAL · GUJARAT · c. 2400–1900 BCE', W / 2, 100); m.restore();
  const z = lerp(p.cam[0], p.cam[1], eio(seg(t, p.t0, p.t1)));
  for (const g2 of [m, c]) { g2.save(); g2.beginPath(); g2.rect(IMG.x, IMG.y, IMG.w, IMG.h); g2.clip(); g2.translate(IMG.x + PW / 2, IMG.y + PH / 2); g2.scale(z, z); g2.translate(-PW / 2, -PH / 2); }
  p.draw(t, t - p.t0);
  m.restore(); c.restore();
  caption(t);
  const fresh = t - p.t0 < 2 / 24, out = P.render(M, C, { seed: 7, inkSeed: 3 + k * 1.7, plate: BLUE, reg: fresh ? [9, -6] : [3, 2] });
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(out, 0, 0);
  if (t > DUR - .8) { g.fillStyle = `rgba(239,232,216,${seg(t, DUR - .8, DUR)})`; g.fillRect(0, 0, W, H); }
}
