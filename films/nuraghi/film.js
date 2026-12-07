// "The Towers Nobody Can Explain" (the nuraghi of Sardinia) — a vertical history Short in the Lemo-Opuscar "Risograph Print" style.
// Three plates: R = Federal Blue (stone, the island, the mystery), G = Red (the people: questions, bronze), B = Sunflower (sun, land).
// Plates are the story: the hook prints in blue alone; the yellow plate rolls in with the sun; the red plate arrives with the questions;
// the bronze warrior is the full red + yellow overprint; at the end the plates lift away until one blue ink is left.
import { W, H, plate, g, clear, over, layer, circle, ellipse, rect, rrect, poly, line, ring, text } from './engine/draw.js';
import { clamp, eio, eo } from '/core/lib.js';

const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const back = (t, s = 1.7) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
export const INKS = [[61, 85, 136], [255, 102, 94], [255, 181, 17]];   // Federal Blue, Red, Sunflower
const BL = (d = 1) => [d, 0, 0], RD = (d = 1) => [0, d, 0], YE = (d = 1) => [0, 0, d], PAPER = [0, 0, 0];
const TITLE = '800 1px Bricolage', CAP = '700 1px Jost';
const F = (f, s) => f.replace('1px', s + 'px');

// Sardinia, roughly (unit box, y down): north coast with the Gallura bump, the Gulf of Oristano on the west, Sulcis in the south-west
const ISL = [[.38, .02], [.52, 0], [.62, .04], [.72, .02], [.8, .07], [.78, .14], [.86, .2], [.84, .3], [.88, .4], [.9, .52], [.86, .62], [.9, .72], [.84, .8], [.78, .86],
  [.66, .9], [.58, .84], [.52, .9], [.4, .96], [.28, .98], [.22, .92], [.12, .86], [.18, .76], [.14, .68], [.22, .6], [.2, .5], [.12, .46], [.18, .38], [.1, .3], [.08, .2], [.16, .12], [.26, .1], [.3, .04]];

export function makeFilm(LINES, DURS, ALIGN) {
  const GAP = .42; const vo = []; let tv = .5;
  for (const l of LINES) { const d = DURS[l.id]; vo.push({ id: l.id, t0: tv, t1: tv + d, text: l.sub }); tv += d + GAP; }
  const V = Object.fromEntries(vo.map(v => [v.id, v]));
  const DUR = Math.ceil(vo[vo.length - 1].t1 + 2.8);
  const subs = vo.map((v, i) => ({ t0: v.t0 - .1, t1: Math.min(v.t1 + .5, vo[i + 1] ? vo[i + 1].t0 - .12 : 1e9), text: v.text }));
  // time of a word inside a line, from the ElevenLabs character alignment
  const wordT = (id, w) => { const a = ALIGN[id], s = a.characters.join(''), i = s.indexOf(w); return V[id].t0 + (i >= 0 ? a.character_start_times_seconds[i] : 0); };

  const T = {
    yellow: V.L02.t0 - .1, red: V.L05.t0 - .35,
    q: [wordT('L05', 'forts'), wordT('L05', 'Chiefs'), wordT('L05', 'Grain'), wordT('L05', 'Temples')],
    bronze: wordT('L07', 'bronze'), giants: wordT('L07', 'thousands'), lift: [V.L08.t0 + 1.2, V.L08.t0 + 2.2],
    seven: wordT('L01', 'seven'), dome: wordT('L04', 'pointed'), tall: wordT('L04', 'tallest'), noW: wordT('L06', 'no writing'),
  };
  // shots: [start, draw function, registration offsets]
  const SH = [
    [0, island, [[0, 0], [5, -3], [-4, 4]]], [V.L02.t0 - .2, landscape, [[0, 0], [-4, 3], [4, -2]]], [V.L03.t0 - .2, building, [[0, 0], [3, 4], [-5, -2]]],
    [V.L04.t0 - .2, section, [[0, 0], [-3, -4], [5, 2]]], [V.L05.t0 - .2, questions, [[0, 0], [4, 3], [-3, -4]]], [V.L06.t0 - .2, tablet, [[0, 0], [-5, 2], [3, 4]]],
    [V.L07.t0 - .2, finds, [[0, 0], [4, -4], [-4, 3]]], [V.L08.t0 - .2, field, [[0, 0], [-3, 3], [4, -3]]]];
  const shotAt = t => { let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][0]) k = i; return k; };
  const KICKS = [T.seven, V.L02.t0 + .3, ...T.q, T.noW, T.bronze, T.giants, V.L08.t0];

  // ------------------------------------------------------------ shapes
  function islandPath(x, y, w, h) { const p = new Path2D(); ISL.forEach(([u, v], i) => i ? p.lineTo(x + u * w, y + v * h) : p.moveTo(x + u * w, y + v * h)); p.closePath(); return p; }
  // a nuraghe: a truncated cone of dry stone, slightly curved sides, a low door; courses as paper lines
  function tower(cx, by, h, wb, wt, c = BL(), o = {}) {
    const k = .08 * (wb - wt); g.beginPath(); g.moveTo(cx - wb / 2, by);
    g.quadraticCurveTo(cx - (wb + wt) / 4 - k, by - h / 2, cx - wt / 2, by - h); g.lineTo(cx + wt / 2, by - h);
    g.quadraticCurveTo(cx + (wb + wt) / 4 + k, by - h / 2, cx + wb / 2, by); g.closePath(); g.fillStyle = `rgb(${c.map(v => Math.round(v * 255)).join(',')})`; g.fill();
    if (o.courses !== false) { g.save(); g.clip(); const n = o.n || 9; for (let i = 1; i < n; i++) { const y = by - h * i / n; line([[cx - wb, y], [cx + wb, y]], Math.max(1.5, h * .006), PAPER, 'butt'); } g.restore(); }
    if (o.door !== false) { const dw = wb * .13, dh = h * .16; poly([[cx - dw / 2, by], [cx - dw * .38, by - dh], [cx + dw * .38, by - dh], [cx + dw / 2, by]], PAPER); }
  }
  function person(x, y, s, c = BL()) { circle(x, y - 62 * s, 11 * s, c); line([[x, y - 50 * s], [x, y - 20 * s]], 12 * s, c); line([[x, y - 22 * s], [x - 8 * s, y]], 8 * s, c); line([[x, y - 22 * s], [x + 8 * s, y]], 8 * s, c); line([[x, y - 44 * s], [x - 14 * s, y - 28 * s]], 7 * s, c); line([[x, y - 44 * s], [x + 14 * s, y - 28 * s]], 7 * s, c); }
  function title(s, x, y, size, p, c = BL(), align = 'center') {
    if (p <= 0) return; g.save(); g.beginPath(); g.rect(0, y - size * 1.05, W, size * 1.3); g.clip();
    text(s, x, y + (1 - eo(p)) * size * 1.2, F(TITLE, size), c, align, 'alphabetic', 2); g.restore();
  }
  function cap(s, x, y, size, p, c = BL(), align = 'center', track = 6) { if (p <= 0) return; g.save(); g.beginPath(); g.rect(0, y - size * 1.1, W, size * 1.4); g.clip(); text(s, x, y + (1 - eo(p)) * size * 1.3, F(CAP, size), c, align, 'alphabetic', track); g.restore(); }

  // ------------------------------------------------------------ shot 1 · the island, towers appearing everywhere (blue alone)
  const R1 = rng(7), DOTS = [];
  { const P = islandPath(0, 0, 1, 1); const tc = document.createElement('canvas').getContext('2d');
    while (DOTS.length < 620) { const u = R1(), v = R1(); if (tc.isPointInPath(P, u, v)) DOTS.push([u, v, R1()]); } }
  function island(t) {
    clear(); const z = 1 + .55 * eio(seg(t, V.L01.t1 - 1.2, V.L01.t1 + .5)), fx = 610, fy = 900;
    g.setTransform(z, 0, 0, z, fx * (1 - z), fy * (1 - z));
    rect(-400, -400, W + 800, H + 800, BL(.18));                 // sea: a 18 % tint
    const X = 230, Y = 300, IW = 640, IH = 1120, ip = eo(seg(t, .2, 1.2));
    g.save(); g.translate(540, Y + IH / 2); g.scale(ip, ip); g.translate(-540, -(Y + IH / 2));
    g.fillStyle = 'rgb(0,0,0)'; g.lineWidth = 16; g.strokeStyle = 'rgb(0,0,0)'; g.stroke(islandPath(X, Y, IW, IH));      // paper coast halo
    g.fillStyle = `rgb(${Math.round(.55 * 255)},0,0)`; g.fill(islandPath(X, Y, IW, IH)); g.restore();
    const n = Math.floor(DOTS.length * eio(seg(t, 1.0, T.seven + 1.2)));
    for (let i = 0; i < n; i++) { const [u, v, r] = DOTS[i], s = 4 + r * 3; poly([[X + u * IW - s, Y + v * IH + s], [X + u * IW - s * .6, Y + v * IH - s], [X + u * IW + s * .6, Y + v * IH - s], [X + u * IW + s, Y + v * IH + s]], BL()); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const cp = seg(t, T.seven - .2, T.seven + .3), num = Math.round(7000 * eio(seg(t, T.seven - .2, T.seven + 1.1)));
    if (cp > 0) { rrect(140, 70, 800, 230, 18, PAPER); title(num.toLocaleString('en-US') + '+', 540, 230, 170, cp); cap('STONE TOWERS · ONE ISLAND', 540, 280, 34, seg(t, T.seven + .3, T.seven + .8)); }
  }
  // ------------------------------------------------------------ shot 2 · a nuraghe on its hill, the yellow plate rolls in with the sun
  function landscape(t) {
    clear(); const a = SH[1][0], z = 1 + .05 * seg(t, a, a + 7); g.setTransform(z, 0, 0, z, 540 * (1 - z), 1100 * (1 - z));
    const sy = lerp(1000, 800, eo(seg(t, T.yellow, T.yellow + 2.2)));
    circle(720, sy, 230, YE());                                    // the sun: yellow alone
    rect(0, 1080, W, 900, YE(.85)); over(() => rect(0, 1080, W, 900, BL(.35)));            // land: yellow + a blue tint = olive
    g.beginPath(); g.moveTo(-50, 1120); g.quadraticCurveTo(380, 860, 820, 1000); g.quadraticCurveTo(1000, 1060, 1150, 1040); g.lineTo(1150, 1920); g.lineTo(-50, 1920); g.closePath(); g.fillStyle = 'rgb(115,0,217)'; g.fill();  // the hill (blue .45 + yellow .85)
    layer(() => tower(400, 950, 330, 270, 170, BL(), { n: 8 }), 5);
    for (let i = 0; i < 3; i++) layer(() => tower(860 + i * 70, 1030 - i * 6, 60 - i * 10, 48 - i * 8, 30 - i * 5, BL(.8), { courses: false, door: false }), 2);
    g.setTransform(1, 0, 0, 1, 0, 0);
    title('NURAGHI', 540, 330, 190, seg(t, a + .5, a + 1.1));
    cap('SARDINIA · FROM ABOUT 1700 BC', 540, 400, 36, seg(t, a + 1.2, a + 1.7));
    cap('THE BRONZE AGE', 540, 460, 30, seg(t, wordT('L02', 'Bronze'), wordT('L02', 'Bronze') + .5), BL(.8));
  }
  // ------------------------------------------------------------ shot 3 · ring on ring, no mortar
  const NR = 10, RINGS = [...Array(NR)].map((_, k) => ({ t: V.L03.t0 + .3 + k * (V.L03.t1 - V.L03.t0 - .4) / NR }));
  function building(t) {
    clear(); rect(0, 1220, W, 700, YE(.85)); over(() => rect(0, 1220, W, 700, BL(.35)));
    const cx = 540, by = 1220, h = 760, wb = 640, wt = 380, rh = h / NR, R = rng(3);
    for (let k = 0; k < NR; k++) { const p = seg(t, RINGS[k].t, RINGS[k].t + .45); if (p <= 0) break;
      const y = by - (k + 1) * rh - (1 - back(p, 1.3)) * 240, w = lerp(wb, wt, (k + 1) / NR), wl = lerp(wb, wt, k / NR), nb = 5 + (k % 2);
      for (let b = 0; b < nb; b++) { const x0 = cx - wl / 2 + (b / nb) * wl + 3, x1 = cx - wl / 2 + ((b + 1) / nb) * wl - 3, j = (R() - .5) * 6;
        const top0 = lerp(cx - w / 2, cx + w / 2, b / nb) + 3, top1 = lerp(cx - w / 2, cx + w / 2, (b + 1) / nb) - 3;
        poly([[x0, y + rh - 3], [top0 + j, y + 3], [top1 + j, y + 3], [x1, y + rh - 3]], BL()); } }
    // leaning in: small red arrows once the red plate exists? (not yet: blue arrows)
    const ap = seg(t, V.L03.t0 + 3.6, V.L03.t0 + 4.2); if (ap > 0) { for (const s of [-1, 1]) { const x = cx + s * 380, x2 = cx + s * 300; line([[x, 1150], [x2, 560 + (1 - eo(ap)) * 400]], 8, BL(.7)); } }
    rrect(150, 150, 780, 230, 16, PAPER);
    title('NO MORTAR', 540, 300, 150, seg(t, V.L03.t0 + .2, V.L03.t0 + .8));
    cap('RING ON RING · EACH ONE A LITTLE FURTHER IN', 540, 360, 28, seg(t, V.L03.t0 + 2.5, V.L03.t0 + 3), BL(), 'center', 3);
  }
  // ------------------------------------------------------------ shot 4 · the section: a corbelled dome inside, a person for scale
  function section(t) {
    clear(); rect(0, 1300, W, 700, YE(.85)); over(() => rect(0, 1300, W, 700, BL(.35)));
    const cx = 500, by = 1300, h = 950, wb = 640, wt = 400;
    tower(cx, by, h, wb, wt, BL(), { n: 12, door: false });
    // the chamber: courses stepping inward until they meet (a corbelled "tholos" dome), closing from the bottom up
    const n = 12, ch = h * .62, cw = 330, cp = eio(seg(t, T.dome - .6, T.dome + 1.8)), shown = Math.ceil(n * cp);
    const pts = []; for (let i = 0; i <= n; i++) { const y = by - ch * i / n, hw = cw / 2 * Math.cos(Math.PI / 2 * Math.pow(i / n, 1.25)); pts.push([hw, y]); }
    for (let i = 0; i < n; i++) { const [hw, y] = pts[i], y2 = pts[i + 1][1]; rect(cx - hw, y2, hw * 2, y - y2 + 1, PAPER); }
    if (cp > 0) for (let i = 0; i < shown; i++) { const [hw, y] = pts[i]; line([[cx - hw, y], [cx + hw, y]], 3, BL(.6), 'butt'); }
    over(() => { for (let i = 0; i < n; i++) { const [hw, y] = pts[i], y2 = pts[i + 1][1]; if (i < shown) rect(cx - hw, y2, hw * 2, y - y2, BL(.22)); } });
    layer(() => person(cx - 40, by - 4, 1.15), 4);
    // height bar
    const hp = eo(seg(t, T.tall - .2, T.tall + .8)); if (hp > 0) { const x = 900; line([[x, by], [x, by - h * hp]], 6, BL()); line([[x - 24, by], [x + 24, by]], 6, BL()); if (hp > .98) line([[x - 24, by - h], [x + 24, by - h]], 6, BL());
      cap('20 M+?', x, by - h - 30, 40, seg(t, T.tall + .6, T.tall + 1), BL(), 'center', 2); }
    cap('A STONE DOME, NO ARCH, NO MORTAR', 540, 220, 34, seg(t, T.dome + .4, T.dome + .9), BL(), 'center', 4);
  }
  // ------------------------------------------------------------ shot 5 · four guesses (the red plate arrives)
  function icon(k, x, y, s) {
    if (k === 0) { g.beginPath(); g.moveTo(x - 60 * s, y - 70 * s); g.lineTo(x + 60 * s, y - 70 * s); g.lineTo(x + 60 * s, y); g.quadraticCurveTo(x + 50 * s, y + 60 * s, x, y + 90 * s); g.quadraticCurveTo(x - 50 * s, y + 60 * s, x - 60 * s, y); g.closePath(); g.fillStyle = 'rgb(0,255,0)'; g.fill(); line([[x, y - 50 * s], [x, y + 60 * s]], 12 * s, PAPER); line([[x - 38 * s, y - 10 * s], [x + 38 * s, y - 10 * s]], 12 * s, PAPER); }
    else if (k === 1) { poly([[x - 80 * s, y - 10 * s], [x, y - 80 * s], [x + 80 * s, y - 10 * s]], RD()); rect(x - 62 * s, y - 10 * s, 124 * s, 90 * s, RD()); rect(x - 16 * s, y + 30 * s, 32 * s, 50 * s, PAPER); }
    else if (k === 2) { for (let i = -1; i <= 1; i++) { line([[x + i * 34 * s, y + 80 * s], [x + i * 26 * s, y - 50 * s]], 7 * s, RD()); for (let j = 0; j < 4; j++) { ellipse(x + i * 26 * s - 10 * s, y - 50 * s + j * 22 * s, 9 * s, 16 * s, .5, RD()); ellipse(x + i * 26 * s + 10 * s, y - 50 * s + j * 22 * s, 9 * s, 16 * s, -.5, RD()); } } }
    else { rect(x - 70 * s, y + 30 * s, 140 * s, 50 * s, RD()); g.beginPath(); g.moveTo(x, y - 90 * s); g.quadraticCurveTo(x + 55 * s, y - 20 * s, x + 30 * s, y + 25 * s); g.lineTo(x - 30 * s, y + 25 * s); g.quadraticCurveTo(x - 55 * s, y - 20 * s, x, y - 90 * s); g.fillStyle = 'rgb(0,255,0)'; g.fill(); circle(x, y, 18 * s, PAPER); }
  }
  function questions(t) {
    clear(); rect(0, 1240, W, 700, YE(.85)); over(() => rect(0, 1240, W, 700, BL(.35)));
    layer(() => tower(540, 1240, 330, 280, 180, BL(), { n: 6 }), 5);
    const L = ['FORT?', "CHIEF'S HOME?", 'GRAIN STORE?', 'TEMPLE?'], P = [[270, 330], [810, 330], [270, 700], [810, 700]];
    L.forEach((s, k) => { const p = back(seg(t, T.q[k] - .1, T.q[k] + .35)); if (p <= 0) return; const [x, y] = P[k];
      g.save(); g.translate(x, y); g.scale(p, p); g.translate(-x, -y); rrect(x - 200, y - 150, 400, 330, 20, PAPER); icon(k, x, y - 30, 1.35); g.restore();
      cap(s, x, y + 150, 38, seg(t, T.q[k] + .1, T.q[k] + .5), BL(), 'center', 3); });
    const qm = seg(t, T.q[3] + .8, T.q[3] + 1.3); if (qm > 0) { g.save(); g.translate(540, 560); g.scale(back(qm), back(qm)); text('?', 0, 90, F(TITLE, 260), RD(), 'center'); g.restore(); }
  }
  // ------------------------------------------------------------ shot 6 · no writing: an empty tablet
  function tablet(t) {
    clear(); const a = SH[5][0];
    rrect(190, 360, 700, 820, 30, BL(.3));
    const R = rng(5); for (let r = 0; r < 9; r++) { const y = 480 + r * 78, p = 1 - seg(t, T.noW - .2 + r * .05, T.noW + .4 + r * .05); if (p <= 0) continue;
      let x = 260; while (x < 820) { const w = 30 + R() * 70; if (x + w > 820) break; rrect(x, y, w * p, 22, 8, BL(.75)); x += w + 18; } }
    const xp = eio(seg(t, T.noW + .5, T.noW + 1.0)); if (xp > 0) { line([[260, 430], [lerp(260, 820, xp), lerp(430, 1110, xp)]], 26, RD(), 'butt'); line([[820, 430], [lerp(820, 260, xp), lerp(430, 1110, xp)]], 26, RD(), 'butt'); }
    title('NO WRITING', 540, 300, 140, seg(t, T.noW - .1, T.noW + .4), RD());
    cap('NOT ONE INSCRIPTION FROM THE BUILDERS', 540, 1260, 30, seg(t, T.noW + 1, T.noW + 1.5), BL(), 'center', 3);
  }
  // ------------------------------------------------------------ shot 7 · what they left: a bronze warrior, and the stone giants
  function warrior(x, y, s) {   // red + yellow solid = bronze
    const B = 'rgb(0,255,255)';
    g.fillStyle = B; g.beginPath(); g.ellipse(x, y - 300 * s, 26 * s, 30 * s, 0, 0, Math.PI * 2); g.fill();           // head
    line([[x - 24 * s, y - 318 * s], [x - 70 * s, y - 380 * s]], 9 * s, [0, 1, 1]); line([[x + 24 * s, y - 318 * s], [x + 70 * s, y - 380 * s]], 9 * s, [0, 1, 1]);   // horned helmet
    poly([[x - 36 * s, y - 270 * s], [x + 36 * s, y - 270 * s], [x + 30 * s, y - 120 * s], [x - 30 * s, y - 120 * s]], [0, 1, 1]);   // body
    poly([[x - 44 * s, y - 125 * s], [x + 44 * s, y - 125 * s], [x + 56 * s, y - 40 * s], [x - 56 * s, y - 40 * s]], [0, 1, 1]);   // tunic
    line([[x - 18 * s, y - 40 * s], [x - 20 * s, y]], 14 * s, [0, 1, 1]); line([[x + 18 * s, y - 40 * s], [x + 20 * s, y]], 14 * s, [0, 1, 1]);
    line([[x + 34 * s, y - 250 * s], [x + 84 * s, y - 330 * s]], 12 * s, [0, 1, 1]); line([[x + 84 * s, y - 330 * s], [x + 92 * s, y - 470 * s]], 8 * s, [0, 1, 1]);   // raised sword
    circle(x - 66 * s, y - 190 * s, 60 * s, [0, 1, 1]); ring(x - 66 * s, y - 190 * s, 36 * s, 5 * s, PAPER); circle(x - 66 * s, y - 190 * s, 9 * s, PAPER);   // round shield
    rect(x - 60 * s, y, 120 * s, 24 * s, [0, 1, 1]);
  }
  const FR = (() => { const R = rng(11), out = []; for (let i = 0; i < 14; i++) out.push({ a: R() * 6.28, d: 500 + R() * 400, r: (R() - .5) * 2.5, k: i }); return out; })();
  function giant(cx, cy, s, t, t0) {   // a stone head with the giants' concentric-ring eyes, assembled from fragments
    g.save(); g.beginPath(); g.ellipse(cx, cy, 170 * s, 220 * s, 0, 0, Math.PI * 2); g.clip();
    FR.forEach((f, i) => { const p = eio(seg(t, t0 + i * .1, t0 + .7 + i * .1)); if (p <= 0) return; const a0 = i / FR.length * Math.PI * 2, a1 = (i + 1) / FR.length * Math.PI * 2;
      const ox = Math.cos(f.a) * f.d * (1 - p), oy = Math.sin(f.a) * f.d * (1 - p);
      g.save(); g.translate(cx + ox, cy + oy); g.rotate(f.r * (1 - p)); poly([[0, 0], [Math.cos(a0) * 300 * s, Math.sin(a0) * 300 * s], [Math.cos(a1) * 300 * s, Math.sin(a1) * 300 * s]], BL(.55)); g.restore(); });
    g.restore();
    const e = seg(t, t0 + 1.8, t0 + 2.3); if (e > 0) for (const sx of [-1, 1]) { const ex = cx + sx * 70 * s, ey = cy - 30 * s; ring(ex, ey, 46 * s * e, 10 * s, BL()); ring(ex, ey, 24 * s * e, 9 * s, BL()); circle(ex, ey, 7 * s * e, BL()); }
    if (e > 0) { line([[cx, cy - 10 * s], [cx, cy + 70 * s]], 14 * s, BL(.9)); line([[cx - 50 * s, cy + 120 * s], [cx + 50 * s, cy + 120 * s]], 12 * s, BL(.9)); }
  }
  function finds(t) {
    clear();
    const wp = back(seg(t, T.bronze - .2, T.bronze + .4)); if (wp > 0) layer(() => { g.save(); g.translate(300, 1000); g.scale(wp, wp); g.translate(-300, -1000); warrior(300, 1000, 1.55); g.restore(); }, 5);
    cap('BRONZE FIGURINES', 300, 1110, 32, seg(t, T.bronze + .3, T.bronze + .8), BL(), 'center', 3);
    if (t > T.giants - .3) giant(790, 900, 1.2, t, T.giants - .3);
    cap("MONT'E PRAMA GIANTS", 790, 1220, 32, seg(t, T.giants + 1.6, T.giants + 2.1), BL(), 'center', 3);
    title('WHAT THEY LEFT', 540, 250, 110, seg(t, V.L07.t0 + .1, V.L07.t0 + .6), BL());
  }
  // ------------------------------------------------------------ shot 8 · seven thousand towers; the plates lift away
  function field(t) {
    clear(); const a = SH[7][0];
    rect(0, 0, W, 1060, YE(.35)); circle(540, 1000, 220, YE()); over(() => circle(540, 1000, 220, RD(.5)));
    rect(0, 1060, W, 900, BL(.3));
    const R = rng(21); for (let row = 0; row < 5; row++) { const y = 1080 + row * row * 34 + row * 30, s = .22 + row * .2, n = 8 - row;
      layer(() => { for (let i = 0; i < n; i++) { const x = (i + .5 + (R() - .5) * .5) / n * W; tower(x, y, 300 * s, 230 * s, 140 * s, BL(), { courses: row > 2, n: 6, door: row > 1 }); } }, row > 1 ? 5 : 2); }
    rrect(110, 170, 860, 300, 18, PAPER);
    title('7,000 TOWERS', 540, 300, 120, seg(t, a + .3, a + .8));
    title('0 WRITTEN WORDS', 540, 420, 96, seg(t, a + 1.4, a + 1.9), RD());
    { const vp = seg(t, V.L08.t1 + .4, V.L08.t1 + .9); if (vp > 0) { rrect(330, 1780, 420, 70, 10, PAPER); cap('VANISHED ERAS', 540, 1830, 34, vp, BL(), 'center', 8); } }
  }

  // ------------------------------------------------------------ subtitles: a paper knockout strip, text on the blue plate
  function wrap(s, maxW, font) { g.font = font; const ws = s.split(' '), out = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { out.push(cur); cur = w; } else cur = tt; } if (cur) out.push(cur); return out; }
  function drawSubs(t) {
    const sb = subs.find(x => t >= x.t0 && t < x.t1); if (!sb) return; g.setTransform(1, 0, 0, 1, 0, 0);
    const font = '600 44px Jost', ls = wrap(sb.text, 860, font), lh = 56, h = ls.length * lh + 30, w = Math.max(...ls.map(l => g.measureText(l).width)) + 64, y0 = 1500;
    rrect(540 - w / 2, y0, w, h, 14, PAPER); ls.forEach((l, i) => text(l, 540, y0 + 50 + i * lh, font, BL(), 'center'));
  }
  function render(t, { nosub = false } = {}) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
    const k = shotAt(t); SH[k][1](t); g.setTransform(1, 0, 0, 1, 0, 0);
    if (!nosub) drawSubs(t);
    // registration: fixed per shot, a kick on accents, a drift through the "no writing" hold that snaps back on the cut
    let kick = 0; for (const tk of KICKS) { const d = t - tk; if (d >= 0 && d < .4) kick = Math.max(kick, Math.exp(-d * 12) * Math.cos(d * 40)); }
    const drift = 22 * eio(seg(t, T.noW, SH[6][0] - .05)) * (t < SH[6][0] ? 1 : 0);
    const off = SH[k][2].map(([x, y], i) => [x + (i ? kick * 11 * (i === 1 ? 1 : -1) : 0) + (i === 1 ? drift : i === 2 ? -drift * .6 : 0), y + (i ? kick * 6 : 0)]);
    const sw = (t0) => lerp(-220, W + 260, eio(seg(t, t0, t0 + .9)));
    const gate = [1, t >= T.red ? 1 - eio(seg(t, T.lift[0], T.lift[0] + .7)) : 0, t >= T.yellow ? 1 - eio(seg(t, T.lift[1], T.lift[1] + .7)) : 0];
    return { inks: INKS, paper: [244, 238, 226], off, gate, sweep: [1e5, sw(T.red), sw(T.yellow)], seed: Math.floor(t * 12), sheet: k * 3.7 + 1, period: 6.5, ang: [.2618, 1.309, 0] };
  }
  // ------------------------------------------------------------ sound cues
  const EV = [{ t: 0, type: 'room', d: DUR }];
  SH.forEach(([t0], i) => { if (i) EV.push({ t: t0, type: 'feed' }); });
  EV.push({ t: T.yellow, type: 'chunk' }, { t: T.red, type: 'chunk' }, { t: T.lift[0], type: 'lift' }, { t: T.lift[1], type: 'lift' });
  DOTS.forEach((_, i) => { if (i % 40 === 0) EV.push({ t: lerp(1.0, T.seven + 1.2, eio(i / DOTS.length)), type: 'tick' }); });
  RINGS.forEach(r => EV.push({ t: r.t + .38, type: 'block' }));
  T.q.forEach(tq => EV.push({ t: tq, type: 'pop' }));
  EV.push({ t: T.noW + .5, type: 'scratch' }, { t: T.noW, type: 'silence', until: SH[6][0] - .1 }, { t: T.bronze, type: 'clink' });
  FR.forEach((_, i) => EV.push({ t: T.giants - .3 + .7 + i * .1, type: 'stone' }));
  vo.forEach(v => EV.push({ t: v.t0, type: 'vo', id: v.id, dur: v.t1 - v.t0 }));
  EV.sort((a, b) => a.t - b.t);
  return { render, DUR, EV, subs, T, V };
}
