// prints.js · the lesson's full-bleed 16:9 screen prints (1920×1080 u). Each returns { parts: [{ pull, ink, path, knock?, lit? }] }
// in print order; `ink` is a palette key (sky1 sky2 far mid near acc lit). Landmarks are generic stylised silhouettes, not traced from photos.
import { mulberry, polyPath, circlePath, ringPath, rectPath, unionPath, bandSteps, ridgeLine, lerp } from './silk.js';
export const AW = 1920, AH = 1080, B = 80;
const FULL = () => rectPath(-B, -B, AW + 2 * B, AH + 2 * B);
const skyBands = (y0, y1, n = 6, curve = 10) => { const p = rectPath(-B, -B, AW + 2 * B, y0 + B); p.addPath(bandSteps(-B, AW + 2 * B, y0, y1, n, curve)); return p; };
function hills(ptsTop, yBot = AH + B) { return polyPath([[-B, yBot], ...ptsTop, [AW + B, yBot]]); }
function ridge(y, rough, seed, depth = 7) { return ridgeLine([-B, y], [AW + B, y], rough, depth, seed); }
// a Korean hip-and-gable roof seen from the front: concave slopes, upturned corners (cx, eave y, half width, ridge y, ridge half width)
export function hanokRoof(cx, ye, w, yr, wr, lift = 26) {
  const L = [], n = 10;
  for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(cx - w, cx - wr, t), y = lerp(ye, yr, Math.pow(t, .7)) - lift * Math.pow(1 - t, 3); L.push([x, y]); }
  const R = L.slice().reverse().map(([x, y]) => [2 * cx - x, y]);
  return polyPath([[cx - w + 30, ye + 18], ...L, ...R, [cx + w - 30, ye + 18]]);
}
const windows = (x, y, w, h, cols, rows, seed, fill = .55) => { const p = new Path2D(), r = mulberry(seed), cw = w / cols, rh = h / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (r() < fill) p.rect(x + i * cw + cw * .22, y + j * rh + rh * .25, cw * .5, rh * .45); return p; };

// ===== SEOUL at dawn: Bukhansan ridges, Namsan hill + tower, city, the Han with a bridge, a hanok eave in the foreground =====
export function seoul() {
  const SUN = [1420, 430];
  const sky2 = skyBands(150, 470, 6, 12);
  const sunP = unionPath([circlePath(...SUN, 92), ringPath(...SUN, 122, 132), ringPath(...SUN, 158, 165)]);
  const far = hills(ridge(470, 230, 11).map(([x, y]) => [x, y + 30]));
  const nx = 760, ny = 640;
  const nam = polyPath([[nx - 420, 760], [nx - 240, 650], [nx - 90, ny - 30], [nx, ny - 48], [nx + 110, ny - 22], [nx + 260, 660], [nx + 470, 760]]);
  const tower = unionPath([rectPath(nx - 10, ny - 260, 20, 220), polyPath([[nx - 46, ny - 300], [nx + 46, ny - 300], [nx + 30, ny - 262], [nx - 30, ny - 262]]), rectPath(nx - 34, ny - 318, 68, 18), rectPath(nx - 4, ny - 420, 8, 104), rectPath(nx - 22, ny - 48, 44, 12)]);
  const city = new Path2D(); const r = mulberry(5); const winL = new Path2D();
  for (let x = -B; x < AW + B;) { const w = 50 + r() * 90, h = 70 + r() * (x > 1200 && x < 1700 ? 260 : 150); city.rect(x, 800 - h, w - 8, h + 60); winL.addPath(windows(x, 800 - h + 10, w - 8, h - 10, 3, Math.max(2, Math.floor(h / 28)), x | 0, .45)); x += w; }
  const river = rectPath(-B, 852, AW + 2 * B, 120);
  const glint = new Path2D(); for (let i = 0; i < 14; i++) glint.rect(140 + i * 128 + (i % 3) * 20, 878 + (i % 4) * 18, 60 + (i % 3) * 30, 5);
  const bridge = new Path2D(); bridge.rect(-B, 836, AW + 2 * B, 16); for (let x = 30; x < AW; x += 190) { bridge.rect(x, 852, 16, 60); }
  const bank = polyPath([[-B, 960], [AW + B, 940], [AW + B, AH + B], [-B, AH + B]]);
  const eave = unionPath([hanokRoof(1760, 190, 520, 30, 300, 60), rectPath(1400, 190, 600, 22)]);
  const eaveLit = polyPath([[1300, 150], [1600, 60], [1760, 64], [1560, 170]]);
  return { focus: [960, 600], parts: [
    { pull: 'sky1', ink: 'sky1', path: FULL() }, { pull: 'sky2', ink: 'sky2', path: sky2 }, { pull: 'sun', ink: 'acc', path: sunP },
    { pull: 'far', ink: 'far', path: far }, { pull: 'mid', ink: 'mid', path: unionPath([nam, tower]) }, { pull: 'mid', ink: 'mid', path: city, knock: winL },
    { pull: 'river', ink: 'far', path: river }, { pull: 'river', ink: 'sky1', path: glint, lit: 1 }, { pull: 'near', ink: 'near', path: unionPath([bridge, bank]) },
  ] };
}
// ===== a PALACE gate under the mountains (Joseon) =====
export function palace() {
  const sky2 = skyBands(120, 420, 5, 8);
  const mtn = polyPath([[-B, 640], [300, 520], [620, 330], [820, 270], [1000, 300], [1300, 470], [1620, 540], [AW + B, 600], [AW + B, AH + B], [-B, AH + B]]);
  const pines = new Path2D(); { const r = mulberry(9); for (let x = -B; x < AW + B; x += 34 + r() * 30) { const h = 40 + r() * 50, y = 640 - (x > 400 && x < 1500 ? 0 : 0); pines.moveTo(x, y + 30); pines.lineTo(x + 18, y - h); pines.lineTo(x + 36, y + 30); } pines.rect(-B, 640, AW + 2 * B, 60); }
  const CX = 960;
  const base = rectPath(CX - 480, 760, 960, 170);
  const arches = new Path2D(); for (const dx of [-260, 0, 260]) { arches.moveTo(CX + dx - 70, 930); arches.lineTo(CX + dx - 70, 840); arches.arc(CX + dx, 840, 70, Math.PI, 0); arches.lineTo(CX + dx + 70, 930); arches.closePath(); }
  const wall = unionPath([rectPath(-B, 820, CX - 480 + B, 110), rectPath(CX + 480, 820, AW + B - CX - 480, 110)]);
  const pillars = new Path2D(); for (let i = -4; i <= 4; i++) pillars.rect(CX + i * 92 - 12, 600, 24, 160);
  const hall = rectPath(CX - 400, 600, 800, 160);
  const roof1 = hanokRoof(CX, 600, 560, 470, 330, 40), roof2 = hanokRoof(CX, 452, 420, 330, 220, 34);
  const dan = new Path2D(); dan.rect(CX - 410, 586, 820, 14); dan.rect(CX - 300, 440, 600, 12); for (let i = -9; i <= 9; i++) dan.rect(CX + i * 44 - 6, 600, 12, 8);
  const ground = rectPath(-B, 930, AW + 2 * B, 200);
  const stones = new Path2D(); for (let i = 0; i < 9; i++) { const y = 950 + i * 16 + i * i * 2; stones.rect(-B, y, AW + 2 * B, 3); }
  const lit = unionPath([polyPath([[CX - 560, 584], [CX - 330, 470], [CX - 120, 470], [CX - 330, 584]]), polyPath([[CX - 420, 436], [CX - 220, 330], [CX - 60, 330], [CX - 230, 436]])]);
  return { focus: [960, 600], parts: [
    { pull: 'sky1', ink: 'sky1', path: FULL() }, { pull: 'sky2', ink: 'sky2', path: sky2 }, { pull: 'far', ink: 'far', path: mtn },
    { pull: 'far2', ink: 'near', path: pines }, { pull: 'mid', ink: 'mid', path: unionPath([hall, wall]), knock: null },
    { pull: 'base', ink: 'sky1', path: base, knock: arches, lit: 1 }, { pull: 'near', ink: 'near', path: unionPath([roof1, roof2, pillars]) },
    { pull: 'acc', ink: 'acc', path: dan, lit: 1 }, { pull: 'lit', ink: 'lit', path: lit, lit: 1 }, { pull: 'ground', ink: 'far', path: ground }, { pull: 'ground', ink: 'sky2', path: stones, lit: 1 },
  ] };
}
// ===== the Korean peninsula on the sea (no borders; land north of ~39.5°N fades into paper; China not drawn) =====
export function koreaMap(K) {
  const land = new Path2D(); for (const p of K.polys) land.addPath(polyPath(p));
  const deep = new Path2D(); deep.rect(-B, -B, AW + 2 * B, AH + 2 * B);
  const shelf = new Path2D(); for (let i = 0; i < 8; i++) shelf.rect(-B, 60 + i * 130, AW + 2 * B, 18 - i * 1.5);
  const fade = new Path2D(); const n = 6, y0 = K.fade1 - 40, y1 = K.fade0; fade.rect(-B, -B, AW + 2 * B, y0 + B); fade.addPath(bandSteps(-B, AW + 2 * B, y0, y1, n, 0));
  const left = rectPath(-B, -B, K.clipx + B, AH + 2 * B);
  const mtn = new Path2D(); { const r = mulberry(4); for (let i = 0; i < 70; i++) { const y = 380 + i * 7.5, x = 1300 + Math.sin(i * .21) * 30 - i * 1.6 + r() * 18; mtn.moveTo(x, y); mtn.lineTo(x + 12, y - 16 - r() * 10); mtn.lineTo(x + 24, y); mtn.closePath(); } }
  return { focus: [K.seoul[0], 560], parts: [
    { pull: 'sea', ink: 'sky1', path: deep }, { pull: 'sea2', ink: 'sky2', path: shelf, lit: 1 },
    { pull: 'land', ink: 'far', path: land, cut: unionPath([left]) }, { pull: 'mtn', ink: 'mid', path: mtn, cut: null },
    { pull: 'fade', ink: 'paper', path: fade, lit: 1 },
  ] };
}
// ===== a SEOUL STREET at night (generic Hangul signs: 카페 café, 서점 bookshop, 식당 restaurant, 영화 movie, 노래방 karaoke) =====
export function street() {
  const sky2 = skyBands(60, 380, 5, 0);
  const r = mulberry(21), bl = new Path2D(), win = new Path2D();
  for (let x = -B; x < AW + B;) { const w = 160 + r() * 160, h = 380 + r() * 380; bl.rect(x, AH - 180 - h, w - 14, h + 200); win.addPath(windows(x, AH - 180 - h + 20, w - 14, h - 140, 4, Math.floor(h / 46), x | 0, .5)); x += w; }
  const signs = [[120, 420, 220, 90, '카페'], [520, 360, 120, 300, '서점'], [900, 470, 300, 100, '식당'], [1330, 330, 120, 320, '영화'], [1610, 450, 260, 96, '노래방']];
  const sg = new Path2D(); for (const [x, y, w, h] of signs) sg.rect(x, y, w, h);
  const street = polyPath([[-B, 900], [AW + B, 900], [AW + B, AH + B], [-B, AH + B]]);
  const lines = new Path2D(); for (let i = 0; i < 7; i++) lines.rect(120 + i * 270, 990, 140, 12);
  const lamps = new Path2D(); for (const x of [380, 1180]) { lamps.rect(x, 560, 12, 340); lamps.rect(x - 60, 556, 72, 12); } lamps.addPath(circlePath(330, 584, 16)); lamps.addPath(circlePath(1130, 584, 16));
  const notes = new Path2D(); for (const [x, y, s] of [[1250, 250, 1], [1500, 210, .8], [1390, 160, .7]]) { notes.addPath(circlePath(x, y, 16 * s)); notes.rect(x + 12 * s, y - 70 * s, 6 * s, 70 * s); notes.rect(x + 12 * s, y - 70 * s, 30 * s, 10 * s); }
  return { signs, focus: [960, 540], parts: [
    { pull: 'sky1', ink: 'sky1', path: FULL() }, { pull: 'sky2', ink: 'sky2', path: sky2 }, { pull: 'far', ink: 'far', path: bl, knock: win },
    { pull: 'win', ink: 'mid', path: win, lit: 1 }, { pull: 'signs', ink: 'acc', path: sg }, { pull: 'near', ink: 'near', path: unionPath([street, lamps]) },
    { pull: 'lines', ink: 'mid', path: lines, lit: 1 }, { pull: 'notes', ink: 'lit', path: notes, lit: 1 },
  ] };
}
// ===== BIBIMBAP from above =====
export function food() {
  const CX = 1180, CY = 520, R = 330;
  const table = FULL(); const grain = new Path2D(); for (let i = 0; i < 14; i++) grain.rect(-B, 40 + i * 78 + (i % 3) * 9, AW + 2 * B, 4);
  const bowl = circlePath(CX, CY, R + 34), rim = ringPath(CX, CY, R, R + 34);
  const seg = (a0, a1, r0, r1) => { const p = new Path2D(); p.arc(CX, CY, r1, a0, a1); p.arc(CX, CY, r0, a1, a0, true); p.closePath(); return p; };
  const carrot = new Path2D(), spinach = new Path2D(), sprout = new Path2D(), beef = new Path2D();
  const r = mulberry(3);
  const sticks = (p, a0, a1, color, n, len) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, r()), d = 120 + r() * 170, x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d, ang = a + Math.PI / 2 + (r() - .5); const ux = Math.cos(ang) * len, uy = Math.sin(ang) * len; p.addPath(polyPath([[x - ux, y - uy], [x + ux, y + uy], [x + ux + 6, y + uy + 6], [x - ux + 6, y - uy + 6]])); } };
  sticks(carrot, -1.4, -.2, '', 60, 34); sticks(spinach, 0, 1.3, '', 50, 30); sticks(sprout, 1.6, 2.9, '', 50, 36);
  for (let i = 0; i < 40; i++) { const a = lerp(3.2, 4.6, r()), d = 120 + r() * 170; beef.addPath(circlePath(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 14 + r() * 10)); }
  const egg = circlePath(CX + 10, CY - 10, 90), yolk = circlePath(CX + 22, CY - 18, 44), sauce = circlePath(CX - 90, CY + 60, 46);
  const spoon = unionPath([polyPath([[300, 930], [760, 640], [776, 664], [318, 952]]), circlePath(790, 630, 50)]);
  const chop = unionPath([polyPath([[1640, 980], [1820, 160], [1834, 162], [1660, 982]]), polyPath([[1700, 990], [1880, 170], [1894, 172], [1720, 992]])]);
  return { focus: [CX, CY], parts: [
    { pull: 'table', ink: 'sky1', path: table }, { pull: 'table', ink: 'sky2', path: grain, lit: 1 },
    { pull: 'bowl', ink: 'near', path: bowl }, { pull: 'rice', ink: 'paper', path: circlePath(CX, CY, R), lit: 1 },
    { pull: 'veg', ink: 'acc', path: carrot }, { pull: 'veg', ink: 'mid', path: spinach }, { pull: 'veg', ink: 'sky2', path: sprout, lit: 1 }, { pull: 'veg', ink: 'near', path: beef },
    { pull: 'egg', ink: 'paper', path: egg, lit: 1 }, { pull: 'egg', ink: 'lit', path: yolk }, { pull: 'egg', ink: 'red', path: sauce },
    { pull: 'tools', ink: 'far', path: unionPath([spoon, chop]) },
  ] };
}
// ===== a UNIVERSITY campus gate =====
export function campus() {
  const sky2 = skyBands(120, 420, 5, 6);
  const far = hills(ridge(560, 150, 33).map(([x, y]) => [x, y]));
  const bld = unionPath([rectPath(220, 430, 560, 420), rectPath(1160, 470, 560, 380), polyPath([[200, 430], [500, 300], [800, 430]]), polyPath([[1140, 470], [1440, 350], [1740, 470]])]);
  const bwin = unionPath([windows(250, 470, 500, 340, 8, 5, 4, .9), windows(1190, 500, 500, 300, 8, 4, 5, .9)]);
  const gate = unionPath([rectPath(820, 520, 70, 380), rectPath(1030, 520, 70, 380), rectPath(780, 470, 360, 60)]);
  const trees = new Path2D(); { const r = mulberry(7); for (const x of [90, 700, 1240, 1820]) { trees.rect(x - 8, 720, 16, 200); for (let i = 0; i < 5; i++) trees.addPath(circlePath(x + (r() - .5) * 90, 650 - i * 40 + r() * 20, 70 - i * 8)); } }
  const ground = rectPath(-B, 880, AW + 2 * B, 300); const path = polyPath([[880, 880], [1040, 880], [1300, AH + B], [620, AH + B]]);
  return { focus: [960, 600], parts: [
    { pull: 'sky1', ink: 'sky1', path: FULL() }, { pull: 'sky2', ink: 'sky2', path: sky2 }, { pull: 'far', ink: 'far', path: far },
    { pull: 'mid', ink: 'mid', path: bld, knock: bwin }, { pull: 'near', ink: 'near', path: gate }, { pull: 'trees', ink: 'lit', path: trees },
    { pull: 'ground', ink: 'near', path: ground, knock: path }, { pull: 'acc', ink: 'acc', path: rectPath(800, 486, 320, 30) },
  ] };
}
// ===== a volcanic island COAST at sunset =====
export function coast() {
  const SUN = [560, 520];
  const sky2 = skyBands(160, 500, 6, 10);
  const sun = unionPath([circlePath(...SUN, 80), ringPath(...SUN, 108, 116)]);
  const volcano = polyPath([[-B, 640], [300, 560], [700, 420], [900, 360], [1060, 352], [1240, 410], [1640, 560], [AW + B, 620], [AW + B, AH + B], [-B, AH + B]]);
  const sea = rectPath(-B, 640, AW + 2 * B, 500);
  const glint = new Path2D(); for (let i = 0; i < 9; i++) glint.rect(SUN[0] - 140 + (i % 2) * 40, 670 + i * 30, 280 - i * 18, 8);
  const rocks = polyPath([[1100, AH + B], [1180, 860], [1300, 820], [1420, 780], [1600, 800], [1760, 760], [AW + B, 780], [AW + B, AH + B]]);
  const fields = polyPath([[-B, 900], [300, 860], [700, 880], [900, AH + B], [-B, AH + B]]);
  const lit = polyPath([[700, 420], [900, 360], [960, 358], [820, 470], [600, 560], [420, 560]]);
  return { focus: [900, 560], parts: [
    { pull: 'sky1', ink: 'sky1', path: FULL() }, { pull: 'sky2', ink: 'sky2', path: sky2 }, { pull: 'sun', ink: 'acc', path: sun },
    { pull: 'far', ink: 'far', path: volcano }, { pull: 'lit', ink: 'sky2', path: lit, lit: 1 }, { pull: 'sea', ink: 'mid', path: sea }, { pull: 'sea', ink: 'acc', path: glint, lit: 1 },
    { pull: 'near', ink: 'near', path: rocks }, { pull: 'fields', ink: 'lit', path: fields },
  ] };
}
// ===== a cozy CLASSROOM at dusk: window with the city, blackboard with Hangul, desks =====
export function classroom() {
  const wall = FULL();
  const win = rectPath(1260, 140, 520, 420), wsky = bandSteps(1260, 520, 300, 520, 4, 0);
  const wcity = new Path2D(); { const r = mulberry(13); for (let x = 1260; x < 1780;) { const w = 40 + r() * 60, h = 60 + r() * 140; wcity.rect(x, 560 - h, w - 6, h); x += w; } }
  const frame = new Path2D(); frame.rect(1240, 120, 560, 20); frame.rect(1240, 560, 560, 24); frame.rect(1240, 120, 20, 460); frame.rect(1780, 120, 20, 460); frame.rect(1510, 120, 14, 460); frame.rect(1240, 340, 560, 12);
  const board = rectPath(140, 150, 960, 480), bframe = ringPathRect(122, 132, 996, 516, 18);
  const floor = rectPath(-B, 820, AW + 2 * B, 400);
  const desks = new Path2D(); for (const [x, y, w] of [[120, 860, 520], [760, 860, 520], [1400, 860, 520]]) { desks.rect(x, y, w, 34); desks.rect(x + 30, y + 34, 22, 200); desks.rect(x + w - 52, y + 34, 22, 200); }
  const lamp = unionPath([rectPath(1500, -B, 8, 140), polyPath([[1430, 120], [1578, 120], [1540, 70], [1468, 70]])]);
  const glow = polyPath([[1440, 122], [1568, 122], [1760, 820], [1250, 820]]);
  return { focus: [800, 480], parts: [
    { pull: 'wall', ink: 'sky1', path: wall }, { pull: 'window', ink: 'sky2', path: win }, { pull: 'window', ink: 'far', path: wsky, lit: 1 }, { pull: 'window', ink: 'near', path: wcity },
    { pull: 'board', ink: 'mid', path: board }, { pull: 'wood', ink: 'wood', path: unionPath([bframe, frame, floor]) }, { pull: 'near', ink: 'near', path: unionPath([desks, lamp]) },
    { pull: 'glow', ink: 'lit', path: glow, lit: 1, alpha: .35 },
  ] };
}
function ringPathRect(x, y, w, h, t) { const p = new Path2D(); p.rect(x, y, w, h); p.rect(x + t, y + t, w - 2 * t, h - 2 * t); p.addPath(new Path2D()); const q = new Path2D(); q.rect(x, y, w, t); q.rect(x, y + h - t, w, t); q.rect(x, y, t, h); q.rect(x + w - t, y, t, h); q.rect(x - 20, y + h, w + 40, 16); return q; }
