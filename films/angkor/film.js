// "Angkor: The City the Trees Swallowed" · Vanished Eras Short · Lemo-Opuscar Shadow Puppetry (styles/shadow-puppet), 1080×1920.
// Carved, dyed hide pieces pressed on a lamp-lit cloth (Cambodian sbek-style subject matter, built with the library's hide-carving
// tools and WebGL screen compositor). One timeline (timeline.json, from the ElevenLabs narration clips) drives every piece.
import { makeGL } from '/styles/shadow-puppet/demo/gl.js';
import { piece, drawPiece, fill, cut, cutLine, ink, within, smooth, poly, waves, lattice, beads, beadLine, coin, cloud, meander, strata, cutTaper, DYE, canvas } from '/styles/shadow-puppet/demo/carve.js';
import { clamp, lerp, seg, ss, eio, eo, back, vnoise, hash, mulberry, TAU } from '/core/lib.js';

const W = 1080, H = 1920, Q = new URLSearchParams(location.search), NOSUB = Q.get('subs') === '0';
const TL = await fetch('timeline.json').then(r => r.json());
for (const f of ['600', '700']) await document.fonts.load(`${f} 40px "Cormorant Garamond"`);
await document.fonts.load('italic 600 40px "Cormorant Garamond"');
const [trc, tr] = canvas(W, H), [frc, fr] = canvas(W, H);
const GL = makeGL(document.getElementById('gl'));
const L = TL.lines, T0 = i => L[i].t0, T1 = i => L[i].t0 + L[i].dur, END = TL.end, DUR = TL.dur;
const word = (i, w, k = 0) => { const m = L[i].words.filter(x => x[0] === w); return (m[k] || m[0] || [0, T0(i)])[1]; };

// =============================== carved pieces ===============================
const rnd = mulberry(7);
const bud = (q, w, h) => smooth(q, [[-w / 2, 0], [-w / 2, -h * .3], [-w * .44, -h * .55], [-w * .3, -h * .8], [-w * .1, -h * .96], [0, -h], [w * .1, -h * .96], [w * .3, -h * .8], [w * .44, -h * .55], [w / 2, -h * .3], [w / 2, 0]], false);
function towerPath(q, x, w, h, base) { q.moveTo(x - w / 2, base); bud({ moveTo: (a, b) => q.lineTo(x + a, base + b), lineTo: (a, b) => q.lineTo(x + a, base + b), quadraticCurveTo: (a, b, c, d) => q.quadraticCurveTo(x + a, base + b, x + c, base + d) }, w, h); q.lineTo(x + w / 2, base); q.closePath(); }
// Angkor Wat seen from the causeway: three terraces and five lotus-bud towers (pivot: bottom centre)
const TEMPLE = piece([-420, -600, 420, 10], g => {
  const tw = [[-300, 90, 260, -150], [-150, 110, 330, -210], [0, 140, 470, -260], [150, 110, 330, -210], [300, 90, 260, -150]];
  const body = q => { q.rect(-410, -150, 820, 150); q.rect(-330, -210, 660, 62); q.rect(-240, -262, 480, 54); for (const [x, w, h, b] of tw) towerPath(q, x, w, h, b); };
  fill(g, DYE.hide, body, 'nonzero');
  within(g, q => { for (const [x, w, h, b] of tw) towerPath(q, x, w, h, b); }, () => {
    for (const [x, w, h, b] of tw) for (let k = 1; k < 9; k++) { const y = b - h * k / 10, ww = w * (1 - k / 11) * .5; cutLine(g, 2.2, q => { q.moveTo(x - ww, y); q.quadraticCurveTo(x, y - 8, x + ww, y); }); }
    for (const [x, w, h, b] of tw) fill(g, DYE.gold, q => towerPath(q, x, w * .22, h * .3, b - h * .62));
  });
  fill(g, DYE.crim, q => { q.rect(-330, -206, 660, 14); q.rect(-240, -258, 480, 12); q.rect(-410, -146, 820, 16); });
  // galleries: rows of arched windows (holes) and a lattice band
  cut(g, q => { for (let x = -390; x < 400; x += 34) { q.moveTo(x, -20); q.lineTo(x, -70); q.arc(x + 11, -70, 11, Math.PI, 0); q.lineTo(x + 22, -20); q.closePath(); } }, 'nonzero');
  within(g, q => q.rect(-330, -192, 660, 40), () => lattice(g, -330, -192, 330, -152, 14, 3));
  cut(g, q => { for (let x = -220; x < 230; x += 40) { q.moveTo(x + 14, -208); q.arc(x, -228, 14, 0, TAU); } });
  for (const [x, w, h, b] of tw) cut(g, q => { q.moveTo(x - 12, b); q.lineTo(x - 12, b - 34); q.arc(x, b - 34, 12, Math.PI, 0); q.lineTo(x + 12, b); q.closePath(); }, 'nonzero');
  ink(g, 2.4, body);
}, { seed: 1 });
// a jungle tree: trunk + leaf canopy carved with leaf holes (pivot: bottom)
const tree = (seed, h, col) => piece([-170, -h - 30, 170, 10], g => {
  const r = mulberry(seed), cy = -h + 120;
  const trunk = q => { q.moveTo(-14, 0); q.quadraticCurveTo(-24, -h * .4, -8, -h + 140); q.lineTo(8, -h + 140); q.quadraticCurveTo(22, -h * .4, 14, 0); q.closePath(); };
  fill(g, DYE.brown, trunk); cutLine(g, 2, q => { for (let y = -30; y > -h + 160; y -= 46) { q.moveTo(-8, y); q.lineTo(6, y - 18); } });
  const blobs = [[0, cy - 40, 120], [-80, cy + 20, 85], [85, cy + 15, 90], [0, cy + 50, 95]];
  const crown = q => { for (const [x, y, rr] of blobs) { q.moveTo(x + rr, y); q.arc(x, y, rr, 0, TAU); } };
  fill(g, col, crown, 'nonzero');
  within(g, crown, () => cut(g, q => { for (let k = 0; k < 46; k++) { const a = r() * TAU, d = r() * 130, x = Math.cos(a) * d * 1.1, y = cy + Math.sin(a) * d * .7, s = 6 + r() * 9, ro = r() * TAU;
    q.moveTo(x + Math.cos(ro) * s, y + Math.sin(ro) * s); q.quadraticCurveTo(x + Math.cos(ro + 1.6) * s * .5, y + Math.sin(ro + 1.6) * s * .5, x - Math.cos(ro) * s, y - Math.sin(ro) * s); q.quadraticCurveTo(x - Math.cos(ro + 1.6) * s * .5, y - Math.sin(ro + 1.6) * s * .5, x + Math.cos(ro) * s, y + Math.sin(ro) * s); } }, 'nonzero'));
  ink(g, 2.2, crown); ink(g, 2, trunk);
}, { seed });
const TREES = [tree(11, 620, DYE.green), tree(12, 520, DYE.jade), tree(13, 700, DYE.green), tree(14, 560, DYE.jade)];
// the forest roof seen from above: one wide sheet of leaves (pivot: centre)
const CANOPY = piece([-560, -520, 560, 520], g => {
  const r = mulberry(21), sh = q => { for (let k = 0; k < 70; k++) { const x = -520 + (k % 10) * 116 + r() * 30, y = -470 + Math.floor(k / 10) * 150 + r() * 30, rr = 90 + r() * 40; q.moveTo(x + rr, y); q.arc(x, y, rr, 0, TAU); } };
  fill(g, DYE.green, sh, 'nonzero');
  within(g, sh, () => { for (let k = 0; k < 40; k++) { const x = -520 + r() * 1040, y = -500 + r() * 1000; cloud(g, x, y, 14 + r() * 10, r() * TAU, 2, r() > .5 ? 1 : -1); }
    cut(g, q => { for (let k = 0; k < 260; k++) { const x = -540 + r() * 1080, y = -510 + r() * 1020, s = 5 + r() * 7; q.moveTo(x + s, y); q.ellipse(x, y, s, s * .45, r() * 3, 0, TAU); } }, 'nonzero'); });
  ink(g, 2, sh);
}, { seed: 21, ss: 2 });
// the city from above: moat and temple, a grid of streets, ponds, canals and two great reservoirs (pivot: centre)
const MAP = piece([-520, -560, 520, 560], g => {
  const r = mulberry(31);
  fill(g, DYE.hide2, q => q.rect(-500, -540, 1000, 1080));
  // street grid: slits
  cutLine(g, 3, q => { for (let x = -480; x <= 480; x += 48) { q.moveTo(x, -520); q.lineTo(x, 520); } for (let y = -520; y <= 520; y += 48) { q.moveTo(-480, y); q.lineTo(480, y); } });
  // ponds (round holes), house mounds
  cut(g, q => { for (let k = 0; k < 90; k++) { const x = -480 + Math.floor(r() * 20) * 48 + 24, y = -520 + Math.floor(r() * 22) * 48 + 24; q.moveTo(x + 9, y); q.arc(x, y, 9, 0, TAU); } });
  // canals: wide winding slits
  for (const yy of [-300, 120, 400]) cutLine(g, 9, q => { q.moveTo(-500, yy); for (let x = -500; x <= 500; x += 40) q.lineTo(x, yy + 18 * Math.sin(x / 90)); });
  // reservoirs
  const bar = [[-380, -470, 520, 110], [140, 220, 330, 90]];
  for (const [x, y, w, h] of bar) { fill(g, DYE.teal, q => q.rect(x, y, w, h)); within(g, q => q.rect(x, y, w, h), () => waves(g, x, y + 8, x + w, y + h, 10, 1.6)); ink(g, 2.4, q => q.rect(x, y, w, h)); }
  // moat and temple enclosure
  const moat = q => { q.rect(-170, -120, 340, 300); q.rect(-130, -80, 260, 220); };
  fill(g, DYE.teal, moat); within(g, moat, () => waves(g, -170, -116, 170, 180, 8, 1.4)); ink(g, 2.4, moat);
  fill(g, DYE.gold, q => { q.rect(-60, -10, 120, 90); }); cut(g, q => { for (const [x, y] of [[-35, 15], [35, 15], [-35, 60], [35, 60], [0, 37]]) { q.moveTo(x + 10, y); q.arc(x, y, 10, 0, TAU); } });
  fill(g, DYE.hide, q => q.rect(-10, 140, 20, 120)); ink(g, 2, q => q.rect(-60, -10, 120, 90));
  ink(g, 3, q => q.rect(-500, -540, 1000, 1080));
}, { seed: 31, ss: 2 });
// a small aeroplane (survey plane) on a rod
const PLANE = piece([-150, -60, 150, 60], g => {
  const b = q => { q.moveTo(-140, 0); q.quadraticCurveTo(-120, -22, 0, -20); q.lineTo(120, -12); q.quadraticCurveTo(146, 0, 120, 12); q.lineTo(0, 20); q.quadraticCurveTo(-120, 22, -140, 0); q.closePath(); };
  fill(g, DYE.blue, b); fill(g, DYE.blue, q => { poly(q, [[-10, -18], [40, -18], [-30, -58], [-60, -58]]); poly(q, [[-10, 18], [40, 18], [-30, 58], [-60, 58]]); poly(q, [[90, -10], [130, -10], [140, -46], [120, -46]]); }, 'nonzero');
  cut(g, q => { for (let x = -90; x < 60; x += 26) { q.moveTo(x + 6, -4); q.arc(x, -4, 6, 0, TAU); } });
  ink(g, 2, b);
}, { seed: 41 });
// the king: one piece with a tall crown (mokot), open-cut face, sampot in red; a separate arm (pivot: feet)
const KING = piece([-110, -560, 110, 10], g => {
  const crown = q => { q.moveTo(-40, -400); q.lineTo(-30, -470); q.quadraticCurveTo(0, -560, 30, -470); q.lineTo(40, -400); q.closePath(); };
  const head = q => { q.ellipse(0, -372, 40, 46, 0, 0, TAU); };
  const torso = q => { q.moveTo(-58, -318); q.quadraticCurveTo(-70, -250, -50, -190); q.lineTo(50, -190); q.quadraticCurveTo(70, -250, 58, -318); q.quadraticCurveTo(0, -340, -58, -318); };
  const sampot = q => { q.moveTo(-56, -196); q.lineTo(-74, -40); q.lineTo(-30, -40); q.lineTo(0, -120); q.lineTo(30, -40); q.lineTo(74, -40); q.lineTo(56, -196); q.closePath(); };
  const legs = q => { q.rect(-46, -44, 26, 40); q.rect(20, -44, 26, 40); q.ellipse(-36, -4, 30, 9, 0, 0, TAU); q.ellipse(36, -4, 30, 9, 0, 0, TAU); };
  fill(g, DYE.skin, q => { head(q); torso(q); legs(q); }, 'nonzero');
  fill(g, DYE.gold, crown); for (let k = 0; k < 5; k++) cutLine(g, 2, q => { const y = -410 - k * 14, w = 34 - k * 4; q.moveTo(-w, y); q.quadraticCurveTo(0, y - 6, w, y); });
  fill(g, DYE.red, sampot); within(g, sampot, () => { lattice(g, -80, -190, 80, -50, 16, 3); });
  fill(g, DYE.gold, q => { q.rect(-60, -206, 120, 14); q.ellipse(0, -318, 60, 12, 0, 0, TAU); }, 'nonzero');
  cut(g, q => { q.moveTo(-20, -380); q.quadraticCurveTo(-8, -388, 4, -380); q.quadraticCurveTo(-8, -374, -20, -380); q.moveTo(30, -366); q.lineTo(40, -350); q.lineTo(28, -350); }, 'nonzero');   // open-cut eye and nose
  cutLine(g, 2, q => { q.moveTo(10, -344); q.quadraticCurveTo(22, -340, 30, -346); });
  for (const p of [crown, head, torso, sampot]) ink(g, 2.2, p); ink(g, 2, legs);
}, { seed: 51 });
const ARM = piece([-20, -20, 30, 170], g => { const a = q => { q.moveTo(-14, 0); q.quadraticCurveTo(-18, 80, -6, 150); q.lineTo(12, 152); q.quadraticCurveTo(18, 80, 14, 0); q.closePath(); }; fill(g, DYE.skin, a); fill(g, DYE.gold, q => q.rect(-14, 60, 30, 10)); ink(g, 2, a); }, { seed: 52 });
// a royal tiered parasol on a long pole (pivot: bottom of the pole)
const PARASOL = piece([-110, -560, 110, 10], g => {
  fill(g, DYE.brown, q => q.rect(-5, -470, 10, 470));
  for (let k = 0; k < 3; k++) { const y = -470 - k * 30, w = 100 - k * 26, p = q => { q.moveTo(-w, y); q.quadraticCurveTo(0, y - 50, w, y); q.lineTo(w - 6, y + 16); q.lineTo(-w + 6, y + 16); q.closePath(); };
    fill(g, k % 2 ? DYE.gold : DYE.red, p); within(g, p, () => beadLine(g, -w + 14, y + 6, w - 14, y + 6, 4, 16)); ink(g, 2, p); }
}, { seed: 53 });
// an elephant with a howdah (pivot: feet line), legs are separate swinging pieces
const ELE = piece([-260, -470, 260, -100], g => {
  const body = q => { q.moveTo(-200, -170); q.quadraticCurveTo(-230, -300, -120, -330); q.quadraticCurveTo(40, -350, 140, -300); q.quadraticCurveTo(210, -290, 230, -220); q.quadraticCurveTo(250, -150, 240, -110);
    q.quadraticCurveTo(232, -100, 226, -112); q.quadraticCurveTo(222, -170, 190, -190); q.quadraticCurveTo(150, -150, 120, -150); q.lineTo(-170, -150); q.closePath(); };
  fill(g, DYE.hide2, body); within(g, body, () => { strata(g, -200, 200, x => -320 + 30 * Math.sin(x / 120), 5, 30, 2.4); });
  const ear = q => { q.moveTo(120, -300); q.quadraticCurveTo(70, -290, 80, -220); q.quadraticCurveTo(110, -190, 150, -230); q.closePath(); }; fill(g, DYE.hide, ear); ink(g, 2, ear);
  cut(g, q => { q.moveTo(188, -262); q.arc(184, -262, 5, 0, TAU); });
  const how = q => { q.rect(-130, -400, 200, 62); q.moveTo(-150, -400); q.lineTo(-30, -460); q.lineTo(90, -400); q.closePath(); };
  fill(g, DYE.red, how, 'nonzero'); within(g, how, () => lattice(g, -130, -400, 70, -340, 16, 3)); fill(g, DYE.gold, q => q.rect(-150, -344, 240, 14)); ink(g, 2.2, how);
  const cloth = q => { q.moveTo(-150, -330); q.lineTo(90, -330); q.lineTo(60, -220); q.lineTo(-120, -220); q.closePath(); }; fill(g, DYE.gold, cloth); within(g, cloth, () => meander(g, -130, -240, 60, 7, 2)); ink(g, 2, cloth);
  ink(g, 2.4, body);
}, { seed: 61 });
const LEG = piece([-30, -10, 30, 160], g => { const l = q => { q.moveTo(-26, 0); q.lineTo(-24, 150); q.lineTo(24, 150); q.lineTo(26, 0); q.closePath(); }; fill(g, DYE.hide2, l); cutLine(g, 2, q => { for (let y = 40; y < 140; y += 30) { q.moveTo(-14, y); q.lineTo(14, y); } }); ink(g, 2, l); }, { seed: 62 });
// a reservoir (baray) from the side with a dyke, a strip of rice fields, a channel
const BARAY = piece([-520, -110, 520, 110], g => {
  const w = q => q.rect(-500, -60, 1000, 90);
  fill(g, DYE.teal, w); within(g, w, () => waves(g, -500, -50, 500, 30, 12, 1.8));
  const dyke = q => { q.moveTo(-520, 30); q.lineTo(520, 30); q.lineTo(500, 100); q.lineTo(-500, 100); q.closePath(); q.moveTo(-520, -60); q.lineTo(-500, -100); q.lineTo(-470, -60); q.moveTo(520, -60); q.lineTo(500, -100); q.lineTo(470, -60); };
  fill(g, DYE.brown, dyke, 'nonzero'); within(g, dyke, () => beadLine(g, -500, 64, 500, 64, 4, 22)); ink(g, 2.4, w); ink(g, 2, dyke);
}, { seed: 71 });
const RICE = piece([-520, -60, 520, 60], g => {
  const f = q => q.rect(-500, -40, 1000, 80); fill(g, DYE.green, f);
  within(g, f, () => cutLine(g, 2.4, q => { for (let x = -496; x < 500; x += 18) for (let y = -32; y < 40; y += 24) { q.moveTo(x, y + 14); q.lineTo(x + 4, y); q.moveTo(x + 6, y + 14); q.lineTo(x + 10, y + 2); } }));
  ink(g, 2, f);
}, { seed: 72 });
const CHANNEL = piece([-520, -30, 520, 30], g => { const c = q => q.rect(-500, -14, 1000, 28); fill(g, DYE.teal, c); within(g, c, () => waves(g, -500, -12, 500, 14, 8, 1.4)); ink(g, 2, c); }, { seed: 73 });
const SAND = piece([-520, -40, 520, 40], g => { const s = q => { q.moveTo(-500, 20); for (let x = -500; x <= 500; x += 50) q.quadraticCurveTo(x + 25, -30 - 10 * hash(x), x + 50, 20); q.lineTo(500, 30); q.lineTo(-500, 30); q.closePath(); };
  fill(g, DYE.yellow, s); within(g, s, () => beads(g, [...Array(120)].map((_, k) => [-500 + hash(k) * 1000, -10 + hash(k + 99) * 35]), 2.4)); ink(g, 2, s); }, { seed: 74 });
const BANK = piece([-280, -50, 280, 50], g => { const b = q => { poly(q, [[-270, -30], [270, -30], [260, 40], [-260, 40]]); }; fill(g, DYE.brown, b); within(g, b, () => strata(g, -270, 270, x => -40, 3, 18, 2)); ink(g, 2, b); }, { seed: 75 });
// rain: dark slanted strokes (thin things read dark on a bright cloth); drought sun: carved disc with flame-tongue rays
const RAIN = piece([-560, -700, 560, 700], g => { const r = mulberry(81); for (let k = 0; k < 220; k++) { const x = -560 + r() * 1120, y = -700 + r() * 1400, l = 40 + r() * 60; ink(g, 2.4, q => { q.moveTo(x, y); q.lineTo(x - l * .3, y + l); }, '#2a3a4a'); } }, { seed: 81, tex: false });
const SUN = piece([-230, -230, 230, 230], g => {
  const d = q => q.arc(0, 0, 120, 0, TAU), rays = q => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, a1 = a - .12, a2 = a + .12; q.moveTo(Math.cos(a1) * 130, Math.sin(a1) * 130); q.lineTo(Math.cos(a) * 220, Math.sin(a) * 220); q.lineTo(Math.cos(a2) * 130, Math.sin(a2) * 130); q.closePath(); } };
  fill(g, DYE.orange, rays, 'nonzero'); fill(g, DYE.yellow, d); within(g, d, () => { cloud(g, -30, -20, 50, 0, 3, 1); cloud(g, 40, 40, 30, 2, 2.4, -1); });
  ink(g, 2.4, d); ink(g, 2, rays);
}, { seed: 82 });
// a tree-ring disc: wide rings for wet years, a band of thin red rings for the droughts
const RINGS = piece([-300, -300, 300, 300], g => {
  const d = q => q.arc(0, 0, 280, 0, TAU); fill(g, DYE.hide, d);
  let r = 16; const rr = []; while (r < 270) { const dry = r > 150 && r < 215; rr.push([r, dry]); r += dry ? 7 : 16 + 6 * hash(r); }
  for (const [x, dry] of rr) ink(g, dry ? 2.2 : 2.6, q => { for (let a = 0; a <= TAU + .01; a += .05) { const k = x * (1 + .03 * Math.sin(a * 3 + x)); a ? q.lineTo(Math.cos(a) * k, Math.sin(a) * k) : q.moveTo(k, 0); } }, dry ? DYE.crim : DYE.brown);
  fill(g, 'rgba(184,33,26,.35)', q => { q.arc(0, 0, 214, 0, TAU); q.arc(0, 0, 150, 0, TAU, true); });
  cutTaper(g, [[0, 0], [60, 40], [150, 70], [260, 90]], 10); ink(g, 3, d);
}, { seed: 83 });
// carved plaques with letters cut out (titles and labels)
function plaque(w, h, lines, seed) {
  return piece([-w / 2 - 20, -h / 2 - 20, w / 2 + 20, h / 2 + 20], g => {
    const o = q => { const r = 18; q.moveTo(-w / 2 + r, -h / 2); q.lineTo(w / 2 - r, -h / 2); q.quadraticCurveTo(w / 2 + 10, -h / 2 - 10, w / 2, -h / 2 + r); q.lineTo(w / 2, h / 2 - r); q.quadraticCurveTo(w / 2 + 10, h / 2 + 10, w / 2 - r, h / 2); q.lineTo(-w / 2 + r, h / 2); q.quadraticCurveTo(-w / 2 - 10, h / 2 + 10, -w / 2, h / 2 - r); q.lineTo(-w / 2, -h / 2 + r); q.quadraticCurveTo(-w / 2 - 10, -h / 2 - 10, -w / 2 + r, -h / 2); q.closePath(); };
    fill(g, '#3a1a10', o);
    const band = q => { o(q); q.rect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); };
    fill(g, DYE.red, band); within(g, band, () => { meander(g, -w / 2 + 24, -h / 2 + 15, w / 2 - 24, 4, 1.5); meander(g, -w / 2 + 24, h / 2 - 5, w / 2 - 24, 4, 1.5); for (let y = -h / 2 + 34; y < h / 2 - 24; y += 20) { coin(g, -w / 2 + 10, y, 5); coin(g, w / 2 - 10, y, 5); } });
    ink(g, 2.4, o); ink(g, 1.8, q => q.rect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40));
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const l of lines) { g.font = l.font; g.letterSpacing = (l.ls || 0) + 'px'; g.fillText(l.text, 0, l.y); }
    g.restore();
  }, { seed: 90 + seed, ss: 2 });
}
const CG = '"Cormorant Garamond"';
const TITLE = plaque(860, 300, [{ text: 'ANGKOR', font: `700 150px ${CG}`, y: -30, ls: 22 }, { text: 'the city the trees swallowed', font: `italic 600 44px ${CG}`, y: 88 }], 1);
const LAB = {
  lidar: plaque(520, 120, [{ text: '2012 · LIDAR', font: `700 62px ${CG}`, y: 4, ls: 6 }], 2),
  km: plaque(560, 120, [{ text: '≈ 1,000 km²', font: `700 66px ${CG}`, y: 4, ls: 4 }], 3),
  baray: plaque(640, 120, [{ text: 'WEST BARAY · 8 km', font: `700 56px ${CG}`, y: 4, ls: 4 }], 4),
  years: plaque(620, 120, [{ text: '1300s – 1400s', font: `700 64px ${CG}`, y: 4, ls: 4 }], 5),
  south: plaque(440, 120, [{ text: 'SOUTH  →', font: `700 64px ${CG}`, y: 4, ls: 6 }], 6),
  end: plaque(860, 260, [{ text: 'VANISHED ERAS', font: `700 84px ${CG}`, y: -24, ls: 10 }, { text: 'Angkor, Cambodia', font: `italic 600 48px ${CG}`, y: 70 }], 7)
};

// =============================== staging ===============================
// put a piece on the cloth: x, y = pivot; o.s scale, o.r rotation, o.a opacity; o.p press-on (0→1: arrives large and blurred, snaps sharp);
// o.q lift-off (0→1: grows, blurs, fades). Every piece trembles a little in the puppeteer's hand.
let NOW = 0;
function put(p, x, y, o = {}) {
  const pi = o.p ?? 1, qi = o.q ?? 0; if (pi <= 0 || qi >= 1) return;
  const pe = eo(pi), qe = eio(qi), k = (o.s ?? 1) * (1 + (1 - pe) * .35 + qe * .3), a = (o.a ?? 1) * clamp(pi * 2.5) * (1 - qe), blur = (1 - pe) * 14 + qe * 18;
  const sd = (o.seed ?? x) * .013, tx = (vnoise(NOW * .9 + sd) - .5) * 5, ty = (vnoise(NOW * .8 + sd + 7) - .5) * 4, tr0 = (vnoise(NOW * .7 + sd + 3) - .5) * .02;
  tr.save(); tr.translate(x + tx, y + ty); tr.rotate((o.r ?? 0) + tr0); tr.scale(k * (o.fx ?? 1), k); tr.globalAlpha = a; if (blur > .4) tr.filter = `blur(${blur.toFixed(1)}px)`;
  drawPiece(tr, p); tr.restore();
}
const W_ = (t, a, b, fi = .5, fo = .8) => ({ p: seg(t, a, a + fi), q: seg(t, b - fo, b) });
// a light beam on the front layer (the scanner's laser), additive warm red
function beam(x0, y0, x1, y1, a) { if (a <= 0) return; fr.save(); fr.globalCompositeOperation = 'lighter'; fr.strokeStyle = `rgba(255,70,40,${.55 * a})`; fr.lineWidth = 3; fr.shadowColor = 'rgba(255,80,40,.9)'; fr.shadowBlur = 16;
  fr.beginPath(); fr.moveTo(x0, y0); fr.lineTo(x1, y1); fr.stroke(); fr.restore(); }
// the theatre frame (front layer): lacquered top and bottom bars, gold lines, warm spill
function frame() {
  const lac = '#2a0d08', gold = '#8a6430';
  fr.fillStyle = lac; fr.fillRect(0, 0, W, 120); fr.fillRect(0, 1800, W, 120); fr.fillRect(0, 0, 28, H); fr.fillRect(W - 28, 0, 28, H);
  fr.strokeStyle = gold; fr.lineWidth = 2.5; fr.beginPath(); fr.moveTo(28, 104); fr.lineTo(W - 28, 104); fr.moveTo(28, 1816); fr.lineTo(W - 28, 1816); fr.stroke();
  fr.strokeStyle = gold; fr.lineWidth = 2; for (let x = 70; x < W - 40; x += 90) { fr.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU * 1.05, r = 22 * (1 - i / 24 * .7); i ? fr.lineTo(x + Math.cos(a) * r, 54 + Math.sin(a) * r * .7) : fr.moveTo(x + r, 54); } fr.stroke(); }
}
// subtitles: the storyteller's placard, cream letters on dark lacquer, above the Shorts interface
function wrapT(s, mw) { const ws = s.split(' '), out = []; let c = ''; for (const w of ws) { const t = c ? c + ' ' + w : w; if (fr.measureText(t).width > mw && c) { out.push(c); c = w; } else c = t; } if (c) out.push(c); return out; }
function subs(t) {
  if (NOSUB) return;
  const i = L.findIndex((l, k) => t >= l.t0 - .05 && t < Math.min(l.t0 + Math.max(1.8, l.dur + .6), L[k + 1] ? L[k + 1].t0 - .08 : 1e9)); if (i < 0) return;
  const l = L[i], a = eo(seg(t, l.t0 - .05, l.t0 + .2)), sl = 1 - a;
  fr.save(); fr.globalAlpha = a; fr.font = `600 50px ${CG}`; const ls = wrapT(l.sub, 860), lw = Math.max(...ls.map(x => fr.measureText(x).width)), w = lw + 80, h = ls.length * 60 + 40, x = W / 2 - w / 2, y = 1290 + sl * 16;
  fr.shadowColor = 'rgba(0,0,0,.55)'; fr.shadowBlur = 18; fr.fillStyle = 'rgba(32,14,9,.93)'; fr.beginPath(); fr.roundRect(x, y, w, h, 8); fr.fill(); fr.shadowColor = 'transparent';
  fr.strokeStyle = 'rgba(168,129,63,.8)'; fr.lineWidth = 1.5; fr.beginPath(); fr.roundRect(x + 7, y + 7, w - 14, h - 14, 4); fr.stroke();
  fr.fillStyle = '#b3261b'; fr.fillRect(x + w / 2 - 9, y - 9, 18, 18);
  fr.fillStyle = '#f3e2bf'; fr.textAlign = 'center'; fr.textBaseline = 'middle'; ls.forEach((s, k) => fr.fillText(s, W / 2, y + 20 + 30 + k * 60));
  fr.restore();
}

// =============================== the play ===============================
const GROUND = 1180;
function lampsAt(t) {
  const fl = k => 1 + .06 * (vnoise(t * 7 + k * 13) - .5) * 2 + .03 * Math.sin(t * 23 + k);
  const on = eo(seg(t, .05, .6)), heat = ss(seg(t, T0(6) - .2, T0(6) + 1.2)) * (1 - ss(seg(t, T0(8), T0(8) + 1))), dim = ss(seg(t, T0(10), T1(10)));
  return [[540, 760, on * (1 + .6 * heat) * fl(0) * (1 - .35 * dim), .95], [250, 1250, on * .7 * fl(1), .6], [830, 1250, on * .7 * fl(2), .6]];
}
function play(t) {
  // --- 1 · from the ground: the temple in the jungle; title plaque
  const a1 = 0, b1 = T0(1) + .2;
  { const w = W_(t, a1 + .2, b1, .6, .7); put(TREES[0], 120, GROUND + 40, { ...w, seed: 1 }); put(TREES[2], 960, GROUND + 60, { ...w, seed: 2 }); put(TEMPLE, 540, GROUND, { ...w, s: 1.05, seed: 3 });
    put(TREES[1], 330, GROUND + 120, { ...w, s: .8, seed: 4 }); put(TREES[3], 790, GROUND + 140, { ...w, s: .85, seed: 5 });
    put(TITLE, 540, 380, W_(t, .5, b1 - .2, .6, .6)); }
  // --- 2 · from the air: the map; 3 · lasers over the forest roof; 4 · the roof lifts off: streets, ponds, canals
  const a2 = T0(1) - .1, b4 = T0(4) - .1, tc = T0(2) - .2, tl = T0(3) + .2;
  { const zoom = lerp(.55, .92, eio(seg(t, a2, T0(3) + 2))); put(MAP, 540, 760, { ...W_(t, a2, b4, .6, .7), s: zoom, seed: 6 });
    put(CANOPY, 540, 760, { p: seg(t, tc, tc + .5), q: seg(t, tl, tl + 1.2), s: .9, seed: 7 });
    put(LAB.lidar, 540, 250, W_(t, word(2, 'twenty') - .1, T0(3) + 1, .4, .5)); put(LAB.km, 540, 250, W_(t, word(3, 'thousand') - .2, b4, .4, .6)); }
  // --- 5 · the king beside the water; 6 · the baray, rice fields, monsoon rain
  const a5 = T0(4) - .2, b6 = T0(6) - .1;
  { const w = W_(t, a5, b6, .6, .7), kx = lerp(-100, 300, eo(seg(t, a5, a5 + 1.6))), wk = t < a5 + 1.6 ? Math.sin(t * 9) * 6 : 0;
    put(BARAY, 540, 1000, { ...w, s: .98, seed: 8 }); put(CHANNEL, 540, 1130, { ...W_(t, T0(5) + .6, b6, .5, .7), s: .98, seed: 9 }); put(RICE, 540, 1200, { ...W_(t, word(5, 'rice') - .3, b6, .5, .7), s: .98, seed: 10 });
    put(PARASOL, kx - 70, 940 - wk, { ...w, s: .9, seed: 11, r: -.05 }); put(KING, kx, 940 - wk, { ...w, s: .9, seed: 12 });
    put(ARM, kx + 40, 940 - 0.9 * 300 - wk, { ...w, s: .9, r: -.6 - .25 * eo(seg(t, T0(4) + 2, T0(4) + 2.6)), seed: 13 });
    put(RAIN, 540 + ((t * 120) % 60), 520 + ((t * 700) % 140) - 70, { ...W_(t, word(5, 'monsoon') - .4, b6, .4, .6), s: .8, seed: 14 });
    put(LAB.baray, 540, 250, W_(t, word(5, 'west') - .2, b6, .4, .6)); }
  // --- 7 · the climate turns: the sun rises, the lamp burns hotter; 8 · tree rings, drought and storm in turn
  const a7 = T0(6) - .2, b8 = T0(8) - .1;
  { put(SUN, 540, lerp(1100, 520, eo(seg(t, a7, a7 + 1.4))), { ...W_(t, a7, T0(7) + 1.4, .5, .7), r: t * .2, seed: 15 });
    const w = W_(t, T0(7) - .2, b8, .6, .7); put(RINGS, 540, 860, { ...w, r: t * .05, seed: 16 }); put(LAB.years, 540, 250, W_(t, word(7, 'fourteenth') - .2, b8, .4, .6));
    const st = word(7, 'violent') - .2; put(RAIN, 540 + ((t * 160) % 60), 820 + ((t * 900) % 140) - 70, { ...W_(t, st, b8, .3, .5), s: 1.0, r: .1, seed: 17 }); }
  // --- 9 · the water machine fails: the channel sinks, sand slides in, a bank breaks
  const a9 = T0(8) - .2, b9 = T0(9) - .1;
  { const w = W_(t, a9, b9, .5, .7), tf = word(8, 'filled'), tb = word(8, 'banks'), tm = word(8, 'failed');
    put(CHANNEL, 540, 980 + 30 * eio(seg(t, tf, tf + 1.2)), { ...w, a: 1 - .6 * seg(t, tf, tf + 1.2), seed: 18 });
    put(SAND, lerp(-600, 540, eo(seg(t, tf, tf + 1.0))), 968, { ...w, seed: 19 });
    put(BANK, 330, 900, { ...w, seed: 20 }); put(BANK, 750, 900, { ...w, r: .35 * back(seg(t, tb, tb + .6)), seed: 21 });
    put(BANK, 330, 1060, { ...w, r: -.05, seed: 22 }); put(BANK, 750, 1060, { ...w, r: -.3 * back(seg(t, tm - .2, tm + .4)), seed: 23 });
    put(RICE, 540, 1200, { ...w, a: 1 - .7 * seg(t, tm - .4, tm + .6), seed: 24 }); }
  // --- 10 · the court leaves south on an elephant; the temple stays
  const a10 = T0(9) - .2, b10 = T0(10) + .4;
  { const w = W_(t, a10, b10, .6, .7), ex = lerp(200, 1400, ss(seg(t, a10 + .2, T1(9) + .5))), sw = Math.sin(t * 6);
    put(TEMPLE, 540, GROUND, { ...W_(t, a10, END + 3, .6, .1), s: 1.05, seed: 25 });
    for (const [dx, ph] of [[-170, 0], [-110, Math.PI], [140, Math.PI], [200, 0]]) put(LEG, ex + dx, GROUND - 160, { ...w, s: .7, r: .22 * Math.sin(t * 6 + ph), seed: 26 + dx });
    put(ELE, ex, GROUND - 40 - Math.abs(sw) * 4, { ...w, s: .7, seed: 30 }); put(PARASOL, ex - 20, GROUND - 300, { ...w, s: .5, seed: 31 });
    put(LAB.south, 540, 250, W_(t, word(9, 'south') - .3, word(9, 'temples') + .4, .4, .5)); }
  // --- 11 · trees close over the city; the lasers find it again; end plaque
  const a11 = T0(10) - .3, tlz = word(10, 'lasers');
  { [[120, 0], [960, 1], [330, 2], [780, 3], [540, 0]].forEach(([x, k], j) => { const ap = a11 + j * .35; put(TREES[k], x, GROUND + 60 + (j === 4 ? 40 : 0), { p: seg(t, ap, ap + .6), s: j === 4 ? 1.15 : .95, seed: 40 + j }); });
    put(MAP, 540, 700, { p: seg(t, tlz - .1, tlz + .8), a: .55 * (1 - seg(t, END - .2, END + .6)), s: .7, seed: 46 });
    put(LAB.end, 540, 400, W_(t, END - .1, DUR + 2, .6, .1)); }
}
function lasers(t) {
  // 3 · the survey plane crosses and fans its beams over the forest roof
  const a = T0(2) - .1, b = T0(3) + .4, px = lerp(-200, 1300, seg(t, a, b)), on = seg(t, a + .3, a + .6) * (1 - seg(t, b - .4, b));
  put(PLANE, px, 200, { p: seg(t, a, a + .3), q: seg(t, b - .2, b + .2), seed: 50 });
  for (let k = 0; k < 9; k++) { const ang = (k - 4) * .09 + Math.sin(t * 3 + k) * .03; beam(px, 220, px + Math.tan(ang) * 1000 - 120, 1220, on); }
  // 11 · beams return over the trees
  const a2 = word(10, 'lasers') - .15, on2 = seg(t, a2, a2 + .3) * (1 - seg(t, END - .3, END + .4)), sx = lerp(100, 980, seg(t, a2, END));
  for (let k = 0; k < 7; k++) beam(sx + (k - 3) * 30, 130, sx + (k - 3) * 140, 1250, on2);
}
function render(t) {
  NOW = t;
  tr.setTransform(1, 0, 0, 1, 0, 0); tr.globalCompositeOperation = 'source-over'; tr.globalAlpha = 1; tr.filter = 'none'; tr.fillStyle = '#fff'; tr.fillRect(0, 0, W, H);
  tr.globalCompositeOperation = 'multiply';
  fr.setTransform(1, 0, 0, 1, 0, 0); fr.clearRect(0, 0, W, H);
  play(t); lasers(t);
  frame(); subs(t);
  const heat = ss(seg(t, T0(6) - .2, T0(6) + 1.2)) * (1 - ss(seg(t, T0(8), T0(8) + 1)));
  GL.render(trc, frc, { cam: [540, 960, 1], rect: [28, 120, W - 28, 1800], lamps: lampsAt(t), sigB: 700, sigC: 160, expo: 1.15, haze: heat * 2.2, time: t,
    fade: Math.max(1 - seg(t, 0, .35), seg(t, DUR - .5, DUR)), bloom: .35, vign: .35 });
}
window.render = render; window.DUR = DUR;
window.EV = (() => {
  const ev = L.map(l => ({ t: l.t0, type: 'vo', id: l.id }));
  const pr = (t, k = 'press') => ev.push({ t, type: k });
  pr(.5); pr(T0(1) - .1); pr(T0(2) - .2); pr(T0(4) - .2); pr(T0(6) - .2); pr(T0(7) - .2); pr(T0(8) - .2); pr(T0(9) - .2); pr(END - .1, 'gong');
  ev.push({ t: T0(2) - .1, type: 'plane', d: T1(3) - T0(2) }, { t: T0(3) + .2, type: 'lift' }, { t: word(10, 'lasers') - .15, type: 'scan', d: END - word(10, 'lasers') });
  ev.push({ t: word(5, 'monsoon') - .4, type: 'rain', d: T0(6) - word(5, 'monsoon') }, { t: word(7, 'violent') - .2, type: 'rain', d: T0(8) - word(7, 'violent') });
  ev.push({ t: word(8, 'filled'), type: 'sand' }, { t: word(8, 'banks'), type: 'crack' }, { t: word(8, 'failed') - .2, type: 'crack' }, { t: T0(9), type: 'march', d: T1(9) - T0(9) + .6 });
  ev.push({ t: T0(6), type: 'turn' }, { t: END, type: 'end' });
  return ev.sort((a, b) => a.t - b.t);
})();
render(0); window.READY = true;
