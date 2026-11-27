// "The City With No Kings" — Blueprint style, vertical 1080×1920, 24 fps.
// One timeline drives drawing, camera, subtitles and sound events (window.EV).
import { W, H, g, f, ov, setCam, clear, nibs, line, text, textW, dim, LW, FONT, rect, circ, ell, fillV, knock, hatch, S, cam, camMatrix, TAU } from './draw.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .45) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export const SW = 2000, SH = 3100;
export const BPM = 96, BEAT = 60 / BPM;
export const DUR = 54.6;

// ——— voice-over placement (seconds) ———
export const VO = { L01: .6, L02: 7.0, L03: 14.6, L04: 17.7, L05: 20.9, L06: 24.8, L07: 28.1, L08: 30.0, L09: 33.1, L10: 37.95, L11: 42.1, L12: 47.3 };

// ——— drawing schedule: key → [t0, t1, sound] ———
const SC = {
  river: [0.05, 2.2, 'pen'], banks: [1.0, 3.0, 'pen'], border: [0.2, 1.4, 'tsquare'],
  header: [0.6, 2.6, 'letter'], sub: [2.3, 3.6, 'letter'],
  citadel: [2.6, 4.0, 'pen'], slope: [3.4, 4.6, 'hatch'], town: [3.4, 4.9, 'pen'], labels: [4.6, 5.8, 'letter'],
  streetsNS: [7.0, 8.6, 'tsquare'], streetsEW: [8.0, 9.6, 'tsquare'], houses: [9.0, 11.6, 'pen'], cbld: [9.4, 11.0, 'pen'],
  drains: [10.0, 12.6, 'pen'], holes: [11.6, 12.6, 'compass'], bath: [12.4, 13.9, 'pen'], bathlab: [13.4, 14.2, 'letter'],
  brick: [14.5, 15.6, 'pen'], brickdim: [15.5, 16.6, 'pen'], bricklab: [16.3, 17.2, 'letter'],
  weights: [17.6, 20.1, 'click'], wlab: [19.4, 20.4, 'letter'],
  tblock: [20.7, 22.2, 'tsquare'], tbtext: [21.6, 23.0, 'letter'],
  palace: [24.9, 26.7, 'pen'], palacelab: [25.8, 26.9, 'letter'], palacedim: [26.6, 27.6, 'pen'],
  tombs: [28.1, 29.1, 'pen'], tombslab: [28.6, 29.6, 'letter'],
  statue: [30.0, 31.4, 'pen'], statuelab: [31.0, 32.2, 'letter'],
  bust: [33.0, 35.6, 'pen'], bustlab: [35.0, 36.0, 'letter'], bustnote: [35.9, 37.2, 'letter'],
  seal: [38.0, 39.7, 'pen'], sealcloud: [39.6, 40.6, 'pen'], seallab: [40.1, 41.0, 'letter'],
  sand: [42.3, 46.8, 'hatch'], revA: [47.8, 49.0, 'letter'], revB: [49.2, 50.8, 'letter'],
};
const U = (k, t) => seg(t, SC[k][0], SC[k][1]);

// ——— notes column (short versions of the voice-over, lettered as the film goes) ———
const NOTES = [
  ['GRID STREETS, COVERED DRAINS.', 12.6], ['BRICK PROPORTIONS 1 : 2 : 4.', 16.6], ['STONE WEIGHTS STANDARDISED.', 20.0],
  ['PALACE: NOT FOUND.', 27.0], ['ROYAL TOMBS: NONE.', 29.3], ['STATUE OF A RULER: NONE.', 31.9], ['SCRIPT: UNDECIPHERED.', 40.6], ['ABANDONED c. 1900 BC.', 46.4],
];

// ——— camera (hard cuts between segments) ———
function mono(keys) {
  const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]); const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const al = m[i] / d[i], be = m[i + 1] / d[i], s = al * al + be * be; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * al * d[i]; m[i + 1] = k * be * d[i]; } }
  return t => { if (t <= xs[0]) return ys[0]; if (t >= xs[n - 1]) return ys[n - 1]; let i = 0; while (t > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
const trk = keys => { const fs = [0, 1, 2].map(j => mono(keys.map(k => [k[0], k[1][j]]))); return t => fs.map(q => q(t)); };
const CAMS = [
  [0, trk([[0, [1560, 760, .95]], [2.6, [1380, 900, .82]], [6.9, [1050, 1130, .80]]])],                                                  // 1 push-in on the plan
  [6.9, trk([[6.9, [1220, 1700, 1.15]], [12.2, [1220, 900, 1.2]], [13.0, [700, 800, 1.45]], [14.4, [520, 790, 1.62]]])],  // 2 track north along the drains, land on the bath
  [14.4, trk([[14.4, [400, 2290, 1.95]], [17.5, [400, 2300, 2.0]]])],                                             // 3 brick, locked off
  [17.5, trk([[17.5, [860, 2240, 1.7]], [20.6, [1120, 2240, 1.7]]])],                                             // 4 lateral pan across the weights
  [20.6, trk([[20.6, [1000, 1600, .62]], [21.6, [1000, 1550, .53]], [24.4, [1000, 1550, .535]]])],                  // 5 pull back to the whole sheet
  [24.4, trk([[24.4, [495, 1100, 1.45]], [27.8, [495, 1095, 1.72]]])],                                            // 6 the empty plot (push in)
  [27.8, trk([[27.8, [480, 1490, 2.0]], [29.9, [480, 1490, 2.08]]])],                                             // 7 tombs
  [29.9, trk([[29.9, [1470, 1560, 2.0]], [32.9, [1470, 1555, 2.1]]])],                                            // 8 statue plaza
  [32.9, trk([[32.9, [1590, 2290, 1.65]], [37.4, [1590, 2300, 1.72]], [38.4, [560, 2700, 1.7]], [41.8, [570, 2700, 1.75]]])],  // 9 bust → seal (lateral)
  [41.8, trk([[41.8, [1040, 1220, .74]], [47.1, [1040, 1200, .78]]])],                                            // 10 the plan, sand drifts
  [47.1, trk([[47.1, [1000, 1550, .53]], [48.4, [1000, 1550, .54]], [51.2, [1440, 2690, 1.25]], [DUR, [1450, 2700, 1.3]]])],  // 11 whole sheet → title block
];
function camAt(t) { let c = CAMS[0][1]; for (const [t0, fn] of CAMS) if (t >= t0) c = fn; const [x, y, z] = c(t); return { x, y, z }; }
export const CUTS = CAMS.map(c => c[0]).slice(1);

// ——— geometry ———
const RIVER = (() => { const p = []; for (let y = 360; y <= 1960; y += 20) p.push([1745 + 46 * Math.sin(y / 230) + 18 * Math.sin(y / 97), y]); return p; })();
const offX = (p, dx) => p.map(([x, y]) => [x + dx, y]);
const CIT = [[250, 560], [730, 535], [748, 1290], [240, 1305]];
const TOWN = [[860, 515], [1585, 500], [1600, 1945], [850, 1960]];
const NSX = [1060, 1340], EWY = [900, 1400], SWD = 14;   // street centre lines, half width
const BX = [[872, 1046], [1074, 1326], [1354, 1588]], BY = [[525, 886], [914, 1386], [1414, 1945]];
const PLAZA = [1384, 1444, 1560, 1676];
const BATH = [400, 700, 585, 822];
const PALACE = [300, 945, 690, 1225];
const TOMBS = [270, 1400, 700, 1570];
const CBLD = [rect(300, 600, 385, 670), rect(610, 590, 705, 668), rect(300, 860, 372, 918), rect(625, 850, 705, 920), rect(470, 1250, 560, 1278)];

// houses: each block split into rows and plots (seeded)
const HOUSES = (() => {
  const out = []; const r = rng(17);
  BX.forEach(([x0, x1], i) => BY.forEach(([y0, y1], j) => {
    const lanes = []; let y = y0;
    while (y < y1 - 60) { const h = 70 + r() * 70; const ny = Math.min(y1, y + h); lanes.push([y, ny]); y = ny; }
    lanes.forEach(([a, b]) => {
      let x = x0;
      while (x < x1 - 30) { const w = 45 + r() * 60; const nx = Math.min(x1, x + w); out.push({ p: rect(x + 3, a + 3, nx - 3, b - 3), cx: (x + nx) / 2, cy: (a + b) / 2, i, j }); x = nx; }
    });
  }));
  // leave the plaza empty
  return out.filter(h => !(h.cx > PLAZA[0] - 10 && h.cx < PLAZA[2] + 10 && h.cy > PLAZA[1] - 10 && h.cy < PLAZA[3] + 10));
})();
// drains: street centre lines + a lane drain per block row
const DRAINS = (() => {
  const d = [];
  for (const x of NSX) d.push([[x, 530], [x, 1940]]);
  for (const y of EWY) d.push([[870, y], [1585, y]]);
  BX.forEach(([x0, x1]) => BY.forEach(([y0, y1]) => d.push([[x0 + 8, (y0 + y1) / 2], [x1 - 8, (y0 + y1) / 2]])));
  return d;
})();

// slope ticks along a polygon (mound symbol)
function slopeTicks(poly, u) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
    const nx = -ty, ny = tx;   // outward for clockwise polygon in y-down coords
    for (let s = 20; s < L - 10; s += 26) { const k = (s / 26) % 2 < 1 ? 26 : 13; out.push([[a[0] + tx * s, a[1] + ty * s], [a[0] + tx * s + nx * k, a[1] + ty * s + ny * k]]); }
  }
  out.forEach((p, i) => line(p, { w: LW.hair, u: stag(u, i, out.length, .2), nib: false }));
}

// ——— sheet furniture ———
function border(u) {
  line(rect(46, 46, SW - 46, SH - 46), { w: LW.hair, closed: true, u: stag(u, 0, 2) });
  line(rect(80, 80, SW - 80, SH - 80), { w: LW.out * 1.3, closed: true, u: stag(u, 1, 2) });
}
function header(u1, u2) {
  text('MOHENJO-DARO', 150, 240, { size: 128, font: FONT.hand, ls: 12, u: u1 });
  const w = textW('MOHENJO-DARO', 128, FONT.hand, 12);
  line([[150, 268], [150 + w, 268]], { w: LW.out, u: u2 }); line([[150, 278], [150 + w, 278]], { w: LW.hair, u: u2 });
  text('SITE PLAN  ·  INDUS VALLEY  ·  c. 2500 BC', 152, 326, { size: 32, font: FONT.tech, weight: 700, ls: 5, u: clamp(u2 * 1.6) });
  text('SCHEMATIC — NOT TO SCALE', 1848, 326, { size: 22, font: FONT.tech, ls: 3, align: 'right', v: .75, u: clamp(u2 * 2 - 1) });
}
const TB = { x0: 1060, y0: 2500, x1: 1880, y1: 2920 };
function titleBlock(u, ut, t) {
  const { x0, y0, x1, y1 } = TB, r = [y0, y0 + 100, y0 + 196, y0 + 274, y1], cm = x0 + 470;
  line(rect(x0, y0, x1, y1), { w: LW.out * 1.2, closed: true, u: stag(u, 0, 4) });
  for (let i = 1; i < r.length - 1; i++) line([[x0, r[i]], [x1, r[i]]], { w: LW.det, u: stag(u, i, 4) });
  line([[cm, r[1]], [cm, r[3]]], { w: LW.det, u: stag(u, 3, 4) });
  const lab = (s, x, y) => text(s, x + 12, y + 24, { size: 17, font: FONT.tech, v: .78, u: clamp(u * 3 - 1.4), ls: 2, nib: false });
  lab('TITLE', x0, r[0]); lab('COMMISSIONED BY', x0, r[1]); lab('DATE', cm, r[1]); lab('DRAWN BY', x0, r[2]); lab('SHEET', cm, r[2]); lab('REVISIONS', x0, r[3]);
  text('MOHENJO-DARO', x0 + 22, r[0] + 80, { size: 52, font: FONT.hand, ls: 4, u: ut });
  text('c. 2500 BC', cm + 22, r[1] + 74, { size: 38, font: FONT.hand, u: ut });
  text('—', x0 + 26, r[2] + 64, { size: 38, font: FONT.hand, u: ut });
  text('1 OF 1', cm + 22, r[2] + 64, { size: 34, font: FONT.hand, u: ut });
  // revision rows
  const ra = U('revA', t), rb = U('revB', t);
  text('A', x0 + 30, r[3] + 72, { size: 30, font: FONT.tech, weight: 700, u: ra }); text('c. 2500 BC — BUILT', x0 + 90, r[3] + 72, { size: 32, font: FONT.hand, u: ra });
  text('B', x0 + 30, r[3] + 124, { size: 30, font: FONT.tech, weight: 700, u: rb }); text('c. 1900 BC — ABANDONED', x0 + 90, r[3] + 124, { size: 32, font: FONT.hand, u: rb });
  return { cmY: r[1], cm };
}
function notesCol(t) {
  const x0 = 160, y0 = 2770;
  const uh = seg(t, 20.9, 22.0);
  text('GENERAL NOTES', x0, y0, { size: 26, font: FONT.tech, weight: 700, ls: 3, u: uh, nib: false });
  line([[x0, y0 + 12], [x0 + 300, y0 + 12]], { w: LW.thin, u: uh, nib: false });
  NOTES.forEach(([s, t0], i) => {
    const u = seg(t, t0, t0 + .9); if (u <= 0) return;
    const col = i < 4 ? 0 : 1, row = i % 4, x = x0 + col * 430, y = y0 + 50 + row * 47;
    text((i + 1) + '.', x, y, { size: 24, font: FONT.hand, u: clamp(u * 4), nib: false });
    text(s, x + 36, y, { size: 24, font: FONT.hand, u });
  });
}

// ——— the plan ———
function plan(t, dimK = 1) {
  const v = dimK;
  // river: centre line first (the hook), then banks
  line(RIVER, { w: LW.thin, dash: 'center', u: U('river', t), v });
  line(offX(RIVER, -62), { w: LW.det, u: U('banks', t), v }); line(offX(RIVER, 62), { w: LW.det, u: U('banks', t), v });
  const ul = U('labels', t);
  if (ul > 0) text('INDUS RIVER', 1745, 1170, { size: 30, font: FONT.tech, ls: 6, rot: -Math.PI / 2, align: 'center', u: ul, v: .9 });
  // citadel mound
  line(CIT, { w: LW.out, closed: true, u: U('citadel', t), v });
  slopeTicks(CIT, U('slope', t));
  text('CITADEL MOUND', 495, 520, { size: 30, font: FONT.tech, weight: 700, ls: 4, align: 'center', u: ul });
  // lower town
  line(TOWN, { w: LW.out, closed: true, u: U('town', t), v });
  text('LOWER TOWN', 1222, 478, { size: 30, font: FONT.tech, weight: 700, ls: 4, align: 'center', u: ul });
  // streets (double lines), N–S then E–W
  const un = U('streetsNS', t), ue = U('streetsEW', t);
  NSX.forEach((x, i) => { line([[x - SWD, 520], [x - SWD, 1950]], { w: LW.det, u: stag(un, i, 2), v }); line([[x + SWD, 520], [x + SWD, 1950]], { w: LW.det, u: stag(un, i, 2), v }); });
  EWY.forEach((y, i) => { line([[862, y - SWD], [1590, y - SWD]], { w: LW.det, u: stag(ue, i, 2), v }); line([[862, y + SWD], [1590, y + SWD]], { w: LW.det, u: stag(ue, i, 2), v }); });
  // houses
  const uh = U('houses', t);
  HOUSES.forEach((h, k) => { const uu = stag(uh, (h.j * 3 + h.i), 9, .5); if (uu > 0) line(h.p, { w: LW.hair, closed: true, u: uu, v: .8 * v, nib: k % 7 === 0 }); });
  // drains (hidden lines) + manholes
  const ud = U('drains', t);
  DRAINS.forEach((p, i) => line(p, { w: LW.thin, dash: 'hidden', u: stag(ud, i, DRAINS.length, .5), v }));
  const uo = U('holes', t);
  NSX.forEach((x, i) => EWY.forEach((y, j) => { const uu = stag(uo, i * 2 + j, 4); if (uu > 0) line(circ(x, y, 9, 20), { w: LW.thin, u: uu, v, nib: false }); }));
  if (uo > .5) text('DRAINS (COVERED)', 1074, 1394, { size: 20, font: FONT.tech, ls: 2, u: clamp(uo * 2 - 1), v: .85, nib: false });
  // citadel buildings
  const ub = U('cbld', t);
  CBLD.forEach((p, i) => line(p, { w: LW.thin, closed: true, u: stag(ub, i, CBLD.length), v: .85 * v }));
  // Great Bath
  const uba = U('bath', t);
  line(rect(...BATH), { w: LW.out, closed: true, u: stag(uba, 0, 3), v });
  line(rect(BATH[0] + 30, BATH[1] + 26, BATH[2] - 30, BATH[3] - 26), { w: LW.det, closed: true, u: stag(uba, 1, 3), v });
  if (uba > .6) {
    hatch(rect(BATH[0] + 30, BATH[1] + 26, BATH[2] - 30, BATH[3] - 26), { ang: 0, sp: 9, u: clamp(uba * 2.5 - 1.5), v: .7 * v });
    for (let k = 0; k < 4; k++) { line([[BATH[0] + 44 + k * 7, BATH[1] + 26], [BATH[0] + 44 + k * 7, BATH[3] - 26]], { w: LW.hair, u: clamp(uba * 2.5 - 1.5), nib: false, v }); line([[BATH[2] - 44 - k * 7, BATH[1] + 26], [BATH[2] - 44 - k * 7, BATH[3] - 26]], { w: LW.hair, u: clamp(uba * 2.5 - 1.5), nib: false, v }); }
  }
  text('GREAT BATH', (BATH[0] + BATH[2]) / 2, BATH[1] - 16, { size: 24, font: FONT.tech, weight: 700, ls: 3, align: 'center', u: U('bathlab', t) });
}

// ——— the absences ———
function palace(t) {
  const u = U('palace', t);
  if (u > 0) line(rect(...PALACE), { w: LW.det, dash: 'phantom', closed: true, u });
  text('PALACE ?', (PALACE[0] + PALACE[2]) / 2, (PALACE[1] + PALACE[3]) / 2 + 14, { size: 52, font: FONT.hand, ls: 6, align: 'center', u: U('palacelab', t) });
  const ud = U('palacedim', t);
  if (ud > 0) dim([PALACE[0], PALACE[3]], [PALACE[2], PALACE[3]], 46, '— NOT FOUND —', { u: ud, size: 26 });
}
function tombs(t) {
  const u = U('tombs', t);
  if (u > 0) line(rect(...TOMBS), { w: LW.det, dash: 'phantom', closed: true, u });
  const ul = U('tombslab', t);
  text('ROYAL TOMBS', (TOMBS[0] + TOMBS[2]) / 2, TOMBS[1] + 74, { size: 40, font: FONT.hand, ls: 4, align: 'center', u: ul });
  text('— NONE —', (TOMBS[0] + TOMBS[2]) / 2, TOMBS[1] + 128, { size: 30, font: FONT.tech, ls: 5, align: 'center', u: clamp(ul * 2 - 1) });
}
function statue(t) {
  const u = U('statue', t), cx = (PLAZA[0] + PLAZA[2]) / 2, cy = (PLAZA[1] + PLAZA[3]) / 2;
  if (u > 0) {
    line(rect(PLAZA[0], PLAZA[1], PLAZA[2], PLAZA[3]), { w: LW.thin, closed: true, u: stag(u, 0, 3), v: .8 });
    line(rect(cx - 34, cy - 10, cx + 34, cy + 40), { w: LW.det, dash: 'phantom', closed: true, u: stag(u, 1, 3) });
    // figure outline in phantom line, standing on nothing
    const fig = [[cx - 12, cy - 10], [cx - 16, cy - 64], [cx - 26, cy - 70], [cx - 14, cy - 92], [cx - 9, cy - 112], [cx, cy - 120], [cx + 9, cy - 112], [cx + 14, cy - 92], [cx + 26, cy - 70], [cx + 16, cy - 64], [cx + 12, cy - 10]];
    line(fig, { w: LW.thin, dash: 'phantom', u: stag(u, 2, 3), v: .8 });
  }
  const ul = U('statuelab', t);
  text('STATUE OF', cx, PLAZA[3] - 70, { size: 24, font: FONT.tech, ls: 3, align: 'center', u: ul });
  text('A RULER: —', cx, PLAZA[3] - 34, { size: 24, font: FONT.tech, ls: 3, align: 'center', u: ul });
}
// FIG. 2 brick (cabinet oblique), ratio 1 : 2 : 4
function brick(t) {
  const u = U('brick', t), ud = U('brickdim', t), ul = U('bricklab', t);
  const x = 230, y = 2290, L = 300, Hh = 75, Dp = 150, k = .55, a = Math.PI / 4, dx = Dp * k * Math.cos(a), dy = -Dp * k * Math.sin(a);
  const front = rect(x, y - Hh, x + L, y);
  const top = [[x, y - Hh], [x + dx, y - Hh + dy], [x + L + dx, y - Hh + dy], [x + L, y - Hh]];
  const side = [[x + L, y - Hh], [x + L + dx, y - Hh + dy], [x + L + dx, y + dy], [x + L, y]];
  line(front, { w: LW.out, closed: true, u: stag(u, 0, 3) });
  line(top, { w: LW.out, closed: true, u: stag(u, 1, 3) });
  line(side, { w: LW.out, closed: true, u: stag(u, 2, 3) });
  if (u > .8) hatch(side, { sp: 9, u: clamp(u * 5 - 4), v: .7 });
  if (ud > 0) {
    dim([x, y], [x + L, y], 44, '4', { u: stag(ud, 0, 3), size: 34 });
    dim([x, y - Hh], [x, y], 44, '1', { u: stag(ud, 1, 3), size: 34 });
    dim([x + L, y], [x + L + dx, y + dy], -40, '2', { u: stag(ud, 2, 3), size: 34 });
  }
  text('FIG. 2', 380, 2440, { size: 44, font: FONT.hand, ls: 4, align: 'center', u: ul });
  text('STANDARD BRICK  ·  1 : 2 : 4', 380, 2478, { size: 22, font: FONT.tech, ls: 3, align: 'center', u: ul });
  line([[260, 2452], [500, 2452]], { w: LW.det, u: ul, nib: false });
}
// FIG. 3 weights: cubes doubling in mass (side ∝ ∛m)
function weights(t) {
  const u = U('weights', t), ul = U('wlab', t), base = 2330; let x = 700;
  const ms = [1, 2, 4, 8, 16, 32];
  ms.forEach((m, i) => {
    const s = 34 * Math.cbrt(m), uu = clamp((u * 6 - i) * 1.25);
    if (uu > 0) {
      const d = s * .45, f1 = rect(x, base - s, x + s, base), tp = [[x, base - s], [x + d, base - s - d], [x + s + d, base - s - d], [x + s, base - s]], sd = [[x + s, base - s], [x + s + d, base - s - d], [x + s + d, base - d], [x + s, base]];
      line(f1, { w: LW.det, closed: true, u: uu }); line(tp, { w: LW.det, closed: true, u: clamp(uu * 1.4 - .2) }); line(sd, { w: LW.det, closed: true, u: clamp(uu * 1.4 - .3) });
      if (uu >= 1) hatch(sd, { sp: 7, v: .6 });
      text(String(m), x + s / 2, base + 42, { size: 30, font: FONT.hand, align: 'center', u: clamp(uu * 2 - 1), nib: false });
    }
    x += s + s * .45 + 26;
  });
  text('FIG. 3', 970, 2440, { size: 44, font: FONT.hand, ls: 4, align: 'center', u: ul });
  text('STANDARD STONE WEIGHTS  ·  RATIOS', 970, 2478, { size: 22, font: FONT.tech, ls: 3, align: 'center', u: ul });
  line([[850, 2452], [1090, 2452]], { w: LW.det, u: ul, nib: false });
}
// FIG. 4 the "Priest-King" (a small bust, drawn in hair line: a schematic, not a portrait)
function bust(t) {
  const u = U('bust', t), cx = 1590, cy = 2140;
  const head = ell(cx, cy, 62, 80, 0, 64, -Math.PI / 2, -Math.PI / 2 + TAU);
  const band = [[cx - 60, cy - 30], [cx + 60, cy - 30]];
  const beard = [[cx - 52, cy + 20], [cx - 46, cy + 70], [cx - 22, cy + 104], [cx, cy + 110], [cx + 22, cy + 104], [cx + 46, cy + 70], [cx + 52, cy + 20]];
  const body = [[cx - 40, cy + 96], [cx - 150, cy + 150], [cx - 172, cy + 230], [cx + 172, cy + 230], [cx + 150, cy + 150], [cx + 40, cy + 96]];
  const robe = [[cx - 150, cy + 150], [cx + 60, cy + 228]];
  line(head, { w: LW.det, u: stag(u, 0, 6) });
  line(band, { w: LW.thin, u: stag(u, 1, 6) });
  line(circ(cx, cy - 30, 9, 20), { w: LW.thin, u: stag(u, 1, 6), nib: false });
  line([[cx - 30, cy - 4], [cx - 10, cy - 2]], { w: LW.thin, u: stag(u, 2, 6) }); line([[cx + 10, cy - 2], [cx + 30, cy - 4]], { w: LW.thin, u: stag(u, 2, 6) });
  line(beard, { w: LW.det, u: stag(u, 3, 6) });
  if (u > .55) hatch(beard.concat([[cx + 40, cy + 24], [cx, cy + 34], [cx - 40, cy + 24]]), { ang: Math.PI / 2, sp: 8, u: clamp(u * 3 - 1.65), v: .6 });
  line(body, { w: LW.det, u: stag(u, 4, 6) });
  line(robe, { w: LW.thin, u: stag(u, 5, 6) });
  // trefoil pattern on the robe
  if (u > .8) { const r = rng(5); for (let i = 0; i < 9; i++) { const px = cx - 130 + r() * 240, py = cy + 150 + r() * 70; if (py < cy + 150 + (px - cx + 150) * .37 - 8 || px > cx + 140) continue; for (let k = 0; k < 3; k++) line(circ(px + 7 * Math.cos(k * TAU / 3), py + 7 * Math.sin(k * TAU / 3), 6, 12), { w: LW.hair, u: clamp(u * 5 - 4), nib: false, v: .75 }); } }
  const ul = U('bustlab', t), un = U('bustnote', t);
  text('“PRIEST-KING”', cx, 2440, { size: 44, font: FONT.hand, ls: 3, align: 'center', u: ul });
  text('FIG. 4  ·  NAME GIVEN BY EXCAVATORS', cx, 2478, { size: 20, font: FONT.tech, ls: 2, align: 'center', u: un });
  line([[cx - 160, 2452], [cx + 160, 2452]], { w: LW.det, u: ul, nib: false });
}
// FIG. 5 an inscription strip of invented, generic signs (not real Indus signs), unreadable
const SIGNS = [
  [[[0, -30], [0, 30]], [[-14, -30], [-14, 30]], [[14, -30], [14, 30]]],
  [[[-20, -26], [20, -26], [12, 30], [-12, 30], [-20, -26]], [[-20, -10], [20, -10]]],
  [[[0, -32], [0, 32]], [[-18, -14], [0, -32], [18, -14]], [[-18, 14], [0, 32], [18, 14]]],
  [[[-22, 0], [-4, -18], [22, 0], [-4, 18], [-22, 0]], [[22, 0], [30, -12]], [[22, 0], [30, 12]]],
  [[[-20, -30], [-20, 30], [20, 30]], [[-20, -6], [10, -6]]],
  [[[-24, -24], [24, 24]], [[24, -24], [-24, 24]], [[0, -32], [0, 32]]],
  [[[-16, -30], [-16, 30]], [[16, -30], [16, 30]], [[-16, 0], [16, 0]], [[-6, -30], [-6, -14]]],
];
function seal(t) {
  const u = U('seal', t), x0 = 170, y0 = 2600, x1 = 950, y1 = 2690;
  line(rect(x0, y0, x1, y1), { w: LW.det, closed: true, u: stag(u, 0, 8, .3) });
  SIGNS.forEach((sg, i) => { const cx = x1 - 70 - i * 104, cy = (y0 + y1) / 2, uu = stag(u, i + 1, 8, .3); sg.forEach(p => line(p.map(([x, y]) => [cx + x, cy + y]), { w: LW.det, u: uu, nib: uu < 1 })); });
  // revision cloud (scallops) around the strip
  const uc = U('sealcloud', t);
  if (uc > 0) {
    const pts = []; const per = [[x0 - 20, y0 - 22], [x1 + 20, y0 - 22], [x1 + 20, y1 + 22], [x0 - 20, y1 + 22]];
    for (let e = 0; e < 4; e++) { const a = per[e], b = per[(e + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 46)); for (let k = 0; k < n; k++) { const p0 = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)], p1 = [lerp(a[0], b[0], (k + 1) / n), lerp(a[1], b[1], (k + 1) / n)]; const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, r = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2, ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); pts.push(circ(mx, my, r, 12, ang + Math.PI, ang + TAU)); } }
    pts.forEach((p, i) => line(p, { w: LW.det, u: clamp(uc * pts.length - i), nib: i === Math.floor(uc * pts.length) }));
  }
  const ul = U('seallab', t);
  text('INSCRIPTION — UNDECIPHERED', (x0 + x1) / 2, y0 - 44, { size: 28, font: FONT.tech, weight: 700, ls: 4, align: 'center', u: ul });
}
// sand drifting over the plan (diagonal hatching sweeping NE → SW)
function sand(t) {
  const u = U('sand', t); if (u <= 0) return;
  const r = rng(29);
  for (let i = 0; i < 70; i++) {
    const cx = 250 + r() * 1400, cy = 450 + r() * 1500, rr = 70 + r() * 120, delay = (cx + (1950 - cy)) / 3300 * .6;
    const uu = clamp((u - delay) / .4); if (uu <= 0) continue;
    const blob = []; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, q = rr * (.7 + .3 * Math.sin(k * 2.1 + i)) * eio(uu); blob.push([cx + Math.cos(a) * q * 1.6, cy + Math.sin(a) * q * .7]); }
    knock(blob); hatch(blob, { sp: 13, ang: -Math.PI / 5, v: .5 });
  }
}
// rubber stamp (fx B channel), sized to its word
function stamp(x, y, s, a, word) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter'; camMatrix(f, x, y, -.12); f.scale(s, s);
  f.font = `700 64px B612`; f.letterSpacing = '8px'; const w = f.measureText(word).width + 60;
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineWidth = 8; f.strokeRect(-w / 2, -58, w, 116); f.lineWidth = 3; f.strokeRect(-w / 2 + 13, -45, w - 26, 90);
  f.fillStyle = `rgba(0,0,255,${a})`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.fillText(word, 4, 3); f.letterSpacing = '0px';
  f.setTransform(1, 0, 0, 1, 0, 0);
}

// ——— subtitles: drawing notes on the overlay ———
export let LINES = [], DURS = {};
export function setLines(l, d) { LINES = l; DURS = d; }
export function subs() {
  const ids = Object.keys(VO);
  return ids.map((id, i) => { const t0 = VO[id]; let t1 = Math.max(t0 + DURS[id] + .6, t0 + 1.8); const nx = ids[i + 1]; if (nx) t1 = Math.min(t1, VO[nx] - .08); const L = LINES.find(l => l.id === id); return { id, n: i + 1, t0, t1, text: L ? L.sub : '' }; });
}
function wrapW(c, str, maxW) { const ws = str.split(' '), out = []; let cur = ''; for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; }
function subtitle(n, str, u, a, y0) {
  if (a <= 0) return;
  const c = ov; c.setTransform(1, 0, 0, 1, 0, 0); c.font = `400 46px Architects`;
  const ls = wrapW(c, str, 780), tw = Math.max(...ls.map(l => c.measureText(l).width));
  const w = 118 + tw + 40, h = 50 + ls.length * 56, x0 = Math.round((W - w) / 2);
  c.globalAlpha = a;
  c.fillStyle = 'rgba(12,28,62,.72)'; c.fillRect(x0, y0, w, h);
  c.strokeStyle = 'rgba(232,240,250,.92)'; c.lineWidth = 1.6; c.strokeRect(x0 + .5, y0 + .5, w, h);
  c.lineWidth = 1; c.strokeRect(x0 + 6.5, y0 + 6.5, w - 13, h - 13);
  c.beginPath(); c.moveTo(x0 + 100, y0 + 16); c.lineTo(x0 + 100, y0 + h - 16); c.stroke();
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 - 18, y0 - 18); c.stroke();
  c.fillStyle = 'rgba(234,241,250,1)'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 17px B612`; c.letterSpacing = '3px'; c.fillText('NOTE', x0 + 52, y0 + 30);
  c.font = `700 32px B612`; c.letterSpacing = '0px'; c.fillText(String(n), x0 + 51, y0 + 64);
  c.textAlign = 'left'; c.font = `400 46px Architects`;
  const total = ls.reduce((s, l) => s + l.length, 0); let acc = 0;
  ls.forEach((l, i) => { const uu = clamp((u * total - acc) / l.length); acc += l.length; if (uu <= 0) return; const lw2 = c.measureText(l).width; c.save(); c.beginPath(); c.rect(x0 + 110, y0, (lw2 + 16) * uu, h); c.clip(); c.fillText(l, x0 + 120, y0 + 25 + 28 + i * 56); c.restore(); });
  c.globalAlpha = 1; c.textBaseline = 'alphabetic';
}
// subtitle vertical position per line (empty part of the frame, above the Shorts UI)
const SUBY = { L01: 1330, L02: 1330, L03: 1470, L04: 1460, L05: 1430, L06: 1400, L07: 1400, L08: 1400, L09: 1420, L10: 1420, L11: 1380, L12: 1380 };

// ——— the frame ———
export function renderFilm(t, opts = {}) {
  const c = camAt(t); setCam(c); clear();
  border(U('border', t));
  header(U('header', t), U('sub', t));
  const sandK = 1 - .4 * ss(seg(t, 42.6, 46.6));
  plan(t, sandK);
  sand(t);
  palace(t); tombs(t); statue(t);
  brick(t); weights(t); bust(t); seal(t);
  titleBlock(U('tblock', t), U('tbtext', t), t);
  notesCol(t);
  nibs();
  // stamp: CLIENT UNKNOWN on COMMISSIONED BY (the only colour in the film)
  const st = t >= 52.1 ? 1 : 0;
  if (st) stamp(TB.x0 + 235, TB.y0 + 150, .62 * (1 + .25 * Math.exp(-(t - 52.1) * 30)), 1, 'CLIENT UNKNOWN');
  if (!opts.nosub) for (const sb of subs()) {
    if (t < sb.t0 || t > sb.t1 + .25) continue;
    subtitle(sb.n, sb.text, seg(t, sb.t0, sb.t0 + .35), 1 - seg(t, sb.t1, sb.t1 + .25), SUBY[sb.id]);
  }
  // camera bump on the stamp
  if (t >= 52.1 && t < 52.4) { const k = Math.exp(-(t - 52.1) * 18); cam.y += 6 * k * Math.sin((t - 52.1) * 90); }
  return { sheet: [SW, SH], cam, seed: 11, dark: ss(seg(t, 53.0, 54.2)), fade: ss(seg(t, 54.25, DUR)) * .9, wetBlur: 1 };
}

// ——— sound events ———
export const EV = (() => {
  const ev = [{ t: 0, type: 'room', d: DUR }];
  for (const [k, [t0, t1, ty]] of Object.entries(SC)) {
    if (ty === 'click') { for (let i = 0; i < 6; i++) ev.push({ t: t0 + (t1 - t0) * i / 6 + .05, type: 'click', v: .6 + i * .07 }); continue; }
    ev.push({ t: t0, type: ty, d: t1 - t0, v: .8 });
  }
  for (const [id, t] of Object.entries(VO)) ev.push({ t, type: 'vo', id });
  for (const t of CUTS) ev.push({ t, type: 'whoosh', v: .5 });
  ev.push({ t: 20.65, type: 'slap' }, { t: 47.15, type: 'slap' });
  ev.push({ t: 42.3, type: 'sandbed', d: 5.0 });
  ev.push({ t: 51.9, type: 'stampair' }, { t: 52.1, type: 'stamp' }, { t: 53.0, type: 'switch' });
  return ev.sort((a, b) => a.t - b.t);
})();
