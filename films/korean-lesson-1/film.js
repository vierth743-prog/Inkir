// "Learn Korean From Zero — Lesson 1" · Silkscreen Travel Poster style, 1920×1080, 24 fps (TREATMENT.md).
// One timeline (timeline.json, from the voice clips) drives the prints, the text pulls, the word cards and the subtitles.
import { makeTextures, paperSheet, ink, wipeRegion, wipeFront, squeegee, inkFinish, rectPath, circlePath, ringPath, polyPath, unionPath, clamp, lerp, hash, mix } from './engine/silk.js';
import { AW, AH, B, seoul, palace, koreaMap, street, food, campus, coast, classroom } from './engine/prints.js';
const W = 1920, H = 1080, Q = new URLSearchParams(location.search), FROM = +(Q.get('from') || 0);
const cv = document.getElementById('c'); const ctx = cv.getContext('2d');
const [TL, K] = await Promise.all([fetch('timeline.json').then(r => r.json()), fetch('assets/korea.json').then(r => r.json())]);
await Promise.all(['900 80px BigShoulders', '700 40px Outfit', '500 40px Outfit', '700 80px NotoSansKR', '500 40px NotoSansKR', '700 80px NotoSerifKR'].map(f => document.fonts.load(f, f.includes('Noto') ? '한글안녕하세요감사합니다네아니요가세요저는밥을먹어요漢字훈민정음' : 'AB')));
const PAPER = '#F2E8D2', T = makeTextures(PAPER, 11);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const L = id => TL.lines.find(l => l.id === id);
const at = id => L(id).t0, endOf = id => L(id).t0 + L(id).dur;
const SC = n => TL.scenes[n - 1];
const DUR = TL.dur;
const FD = 'BigShoulders', FT = 'Outfit', FK = 'NotoSansKR', FS = 'NotoSerifKR';

// ---------- palettes (≤ 6 inks + paper; one accent each) ----------
const PAL = {
  dawn: { sky1: '#F6D7A7', sky2: '#EE9F7A', far: '#9C86AE', mid: '#4E6E8A', near: '#1F3346', acc: '#F7C64F', lit: '#E8A07E', paper: PAPER },
  dusk: { sky1: '#F3B98C', sky2: '#C76F7E', far: '#6F5E8E', mid: '#3B4E73', near: '#1A2338', acc: '#FBD46A', lit: '#B9697A', paper: PAPER },
  palace: { sky1: '#EAF1EE', sky2: '#9CC7C0', far: '#7E9AA0', mid: '#C2483B', near: '#22343C', acc: '#E8B04A', lit: '#3E6A70', paper: PAPER },
  map: { sky1: '#A9CCD3', sky2: '#8FBAC4', far: '#EDE0C0', mid: '#5F8A6E', near: '#1D3340', acc: '#D9493B', paper: PAPER },
  paper: { sky1: PAPER, sky2: '#E2D3B4', far: '#9DB7B3', mid: '#3F6E8C', near: '#1E2A3A', acc: '#C8443A', lit: '#E2B04A', paper: PAPER },
  night: { sky1: '#2A2F55', sky2: '#3D4A7A', far: '#5C6B9C', mid: '#EBA857', near: '#141829', acc: '#F05A5A', lit: '#F6D27A', paper: PAPER },
  food: { sky1: '#E6CFA1', sky2: '#D2B582', far: '#8E6A4A', mid: '#3F7A52', near: '#24262E', acc: '#E07B39', lit: '#F2B63C', red: '#C8442E', paper: '#F7F1E3' },
  campus: { sky1: '#EAF0F4', sky2: '#B9CFDF', far: '#8FA6BC', mid: '#A0563F', near: '#23303F', acc: '#F1B442', lit: '#5E8C61', paper: PAPER },
  coast: { sky1: '#F5E1C0', sky2: '#E9A07D', far: '#7C9AA6', mid: '#3C6E78', near: '#1D3531', acc: '#F6D47A', lit: '#C9B34E', paper: PAPER },
  class: { sky1: '#EFE0C2', sky2: '#F2A66B', far: '#9D7BA6', mid: '#2F4A44', near: '#2A2A30', acc: '#F2C14E', lit: '#FFE7A8', wood: '#A86E45', paper: PAPER },
  end: { sky1: '#1E2630', sky2: '#2C3846', near: '#F2E8D2', acc: '#F2C14E', mid: '#7FA9B5', paper: PAPER },
};
const P_SEOUL = seoul(), P_PALACE = palace(), P_MAP = koreaMap(K), P_STREET = street(), P_FOOD = food(), P_CAMPUS = campus(), P_COAST = coast(), P_CLASS = classroom();

// ---------- printing ----------
const R2 = (s, a) => [(hash(s * 3.1 + 1) - .5) * 2 * a, (hash(s * 7.7 + 1.3) - .5) * 2 * a];
const BOX = [-400, -400, AW + 800, AH + 800];
function tiltRegion(p, ang, seed) { if (p >= 1) return null; const m = new DOMMatrix().translate(AW / 2, AH / 2).rotate(ang * 57.2958).translate(-AW / 2, -AH / 2); const o = new Path2D(); o.addPath(wipeRegion(BOX, 'down', p, seed, 34, 6), m); return o; }
function inverse(p) { const q = new Path2D(); q.rect(-1e4, -1e4, 2e4, 2e4); q.addPath(p); return q; }
function drawPrint(scene, pal, prog, seed = 1, ang = -.08) {
  paperSheet(ctx, T, -B, -B, AW + 2 * B, AH + 2 * B, .6);
  scene.parts.forEach((pt, j) => {
    const p = prog(pt.pull); if (p <= 0) return;
    ctx.save(); if (pt.cut) ctx.clip(inverse(pt.cut), 'evenodd');
    ink(ctx, pt, { color: pal[pt.ink], reg: R2(seed + j * 5, 2.2), clip: tiltRegion(p, ang, seed + j * 3), sheen: 1, trap: pt.lit ? 0 : 1, lw: 1.8, alpha: pt.alpha });
    ctx.restore();
  });
}
// pulls in order from t0, each `d` long (linear, like a squeegee)
const pulls = (t, t0, names, d = .55) => k => { const i = names.indexOf(k); return i < 0 ? 1 : seg(t, t0 + i * d, t0 + (i + 1) * d); };
// printed text: wiped on left → right over [t0, t0+d]
function txt(t, t0, s, x, y, o = {}) {
  const d = o.d ?? .45, p = seg(t, t0, t0 + d); if (p <= 0) return 0;
  const size = o.size || 60, font = `${o.w || 800} ${size}px ${o.f || FD}`;
  ctx.save(); ctx.font = font; ctx.letterSpacing = (o.ls ?? 0) + 'px'; const w = ctx.measureText(s).width; ctx.restore();
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  const clip = p < 1 ? wipeRegion([x0 - 20, y - size * 1.2, w + 40, size * 1.6], 'right', p, (s.length * 7) % 97, 30) : null;
  ink(ctx, { paint: c => { c.font = font; c.letterSpacing = (o.ls ?? 0) + 'px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x0, y); } }, { color: o.color || '#1E2A3A', reg: R2(s.length + (o.seed || 0), 1.3), clip });
  TXT.push({ id: s, text: s, x0, y0: y - size, x1: x0 + w, y1: y + size * .2 });
  return w;
}
function panel(t, t0, x, y, w, h, color, seed = 3, d = .5) { const p = seg(t, t0, t0 + d); if (p <= 0) return; ink(ctx, { path: rectPath(x, y, w, h) }, { color, reg: R2(seed, 1.6), clip: p < 1 ? wipeRegion([x - 20, y - 20, w + 40, h + 40], 'down', p, seed, 30) : null, sheen: 1, trap: 1 }); }
let CAM = [960, 540, 1];
function camS(cx, cy, z) { CAM = [cx, cy, z]; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function screenS() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
const TXT = [];

// ---------- scene 1: welcome (Seoul) ----------
function sc1(t) {
  const s = SC(1); camS(lerp(960, 905, ss(seg(t, 0, s.t1))), lerp(540, 525, ss(seg(t, 0, s.t1))), lerp(1, 1.07, ss(seg(t, 0, s.t1))));
  const reink = seg(t, at('en03') - .2, at('en03') + .35);
  const order = ['sky1', 'sky2', 'sun', 'far', 'mid', 'river', 'near'];
  const draw = pal => drawPrint(P_SEOUL, pal, pulls(t, .3, order, .62), 5);
  if (reink <= 0) draw(PAL.dawn); else if (reink >= 1) draw(PAL.dusk); else sweepIn(reink, -.5, () => draw(PAL.dawn), () => draw(PAL.dusk), [PAL.dusk.sky2, PAL.dusk.acc]);
  const pal = reink > .5 ? PAL.dusk : PAL.dawn;
  txt(t, 5.4, 'WELCOME TO KOREAN LANGUAGE!', 110, 230, { size: 112, ls: 5, color: pal.near, d: .8 });
  txt(t, 6.3, 'LESSON 1 – INTRODUCTION', 116, 300, { f: FT, w: 700, size: 46, ls: 8, color: pal.near });
  // today's lesson: a dark info panel printed last
  const t0 = at('en04') + .3;
  panel(t, t0, 1350, 400, 460, 430, pal.near, 7);
  const lc = pal.acc, wc = PAL.dawn.sky1;
  txt(t, t0 + .5, 'TODAY', 1390, 470, { f: FT, w: 700, size: 32, ls: 8, color: lc });
  ['WHAT IS KOREAN?', 'HANGUL', 'WHAT YOU WILL LEARN', 'WHY LEARN KOREAN?', 'YOUR FIRST WORDS'].forEach((x, i) => { txt(t, t0 + .8 + i * .35, `${i + 1}`, 1390, 540 + i * 58, { size: 44, color: lc }); txt(t, t0 + .9 + i * .35, x, 1440, 540 + i * 58, { f: FT, w: 600, size: 32, ls: 2, color: wc }); });
}
// ---------- scene 2: what is Korean? (map, then a grammar sheet) ----------
function sc2(t) {
  const s = SC(2), g0 = at('en10') - .4;
  if (t < g0 + .5) {
    camS(lerp(1000, 1080, ss(seg(t, s.t0, g0))), 540, lerp(1, 1.06, ss(seg(t, s.t0, g0))));
    const draw = () => mapState(t);
    if (t < g0) draw(); else sweepIn(seg(t, g0, g0 + .5), .35, draw, () => { camS(960, 540, 1); grammarState(t); }, [PAL.paper.mid]);
  } else { camS(960, 540, lerp(1, 1.03, ss(seg(t, g0, s.t1)))); grammarState(t); }
}
function mapState(t) {
  const s = SC(2), pal = PAL.map;
  drawPrint(P_MAP, pal, pulls(t, s.t0 + .3, ['sea', 'sea2', 'land', 'mtn', 'fade'], .6), 9, -.05);
  txt(t, s.t0 + 3.4, '한국어', 110, 300, { f: FK, w: 700, size: 150, color: pal.near });
  txt(t, s.t0 + 3.9, 'KOREAN', 116, 380, { f: FT, w: 700, size: 52, ls: 14, color: pal.near });
  const t1 = at('en06') + 1.4;
  txt(t, t1, 'NORTH KOREA', 1130, 470, { f: FT, w: 700, size: 30, ls: 6, color: pal.near, align: 'center' });
  txt(t, t1 + .6, 'SOUTH KOREA', 1250, 700, { f: FT, w: 700, size: 30, ls: 6, color: pal.near, align: 'center' });
  const sp = seg(t, t1 + 1.2, t1 + 1.5);
  if (sp > 0) { ink(ctx, { path: unionPath([circlePath(K.seoul[0], K.seoul[1], 12 * sp), ringPath(K.seoul[0], K.seoul[1], 20, 26)]) }, { color: pal.acc, reg: [1, -1], sheen: 1 }); txt(t, t1 + 1.4, 'SEOUL · 서울', K.seoul[0] - 30, K.seoul[1] - 30, { f: FT, w: 700, size: 30, ls: 3, color: pal.near, align: 'right' }); }
  const f1 = at('en08') + .4; panel(t, f1, 110, 470, 560, 200, pal.near, 11);
  txt(t, f1 + .4, '≈ 80 MILLION', 140, 580, { size: 92, color: pal.acc }); txt(t, f1 + .8, 'NATIVE SPEAKERS WORLDWIDE', 144, 636, { f: FT, w: 600, size: 28, ls: 3, color: PAPER });
  const f2 = at('en09') + .3; panel(t, f2, 110, 700, 560, 160, pal.near, 13);
  txt(t, f2 + .4, 'A LANGUAGE ISOLATE', 140, 780, { size: 64, color: PAPER }); txt(t, f2 + .8, 'NO CLEARLY PROVEN RELATIVES', 144, 830, { f: FT, w: 600, size: 26, ls: 3, color: pal.acc });
}
function grammarState(t) {
  const pal = PAL.paper, g0 = at('en10');
  drawPrint({ parts: [{ pull: 'p', ink: 'sky1', path: rectPath(-B, -B, AW + 2 * B, AH + 2 * B) }, { pull: 'band', ink: 'near', path: rectPath(-B, -B, AW + 2 * B, 190 + B) }] }, pal, pulls(t, g0 - .2, ['p', 'band'], .4), 21);
  txt(t, g0 + .4, 'KOREAN GRAMMAR', 110, 128, { size: 92, ls: 4, color: PAPER });
  // English order → Korean order
  const words = [['I', '저는', 'jeoneun'], ['EAT', '먹어요', 'meogeoyo'], ['RICE', '밥을', 'babeul']];
  txt(t, g0 + 1.4, 'ENGLISH', 110, 330, { f: FT, w: 700, size: 30, ls: 8, color: pal.mid });
  words.forEach((w, i) => { panel(t, g0 + 1.8 + i * .3, 330 + i * 330, 260, 300, 110, pal.mid, 30 + i); txt(t, g0 + 2.0 + i * .3, w[0], 480 + i * 330, 340, { size: 76, color: PAPER, align: 'center' }); });
  const k0 = g0 + 5.0;
  txt(t, k0, 'KOREAN', 110, 540, { f: FT, w: 700, size: 30, ls: 8, color: pal.acc });
  const order = [0, 2, 1];
  order.forEach((wi, j) => { const w = words[wi], x = 330 + j * 330; panel(t, k0 + .3 + j * .35, x, 470, 300, 210, j === 2 ? pal.acc : pal.near, 40 + j);
    txt(t, k0 + .5 + j * .35, w[0], x + 150, 545, { size: 60, color: PAPER, align: 'center' }); txt(t, k0 + .8 + j * .35, w[1], x + 150, 625, { f: FK, w: 700, size: 58, color: PAPER, align: 'center' }); txt(t, k0 + 1.0 + j * .35, w[2], x + 150, 664, { f: FT, w: 500, size: 26, color: PAPER, align: 'center' }); });
  txt(t, k0 + 2.2, 'THE VERB COMES LAST', 1370, 600, { size: 54, color: pal.acc });
  // politeness
  const p0 = at('en11') + .5;
  panel(t, p0, 330, 740, 520, 150, pal.near, 51); txt(t, p0 + .3, '안녕하세요', 590, 820, { f: FK, w: 700, size: 64, color: PAPER, align: 'center' }); txt(t, p0 + .6, 'POLITE · STRANGERS & ELDERS', 590, 866, { f: FT, w: 600, size: 24, ls: 3, color: pal.lit, align: 'center' });
  panel(t, p0 + 1.4, 990, 740, 520, 150, pal.mid, 52); txt(t, p0 + 1.7, '안녕', 1250, 820, { f: FK, w: 700, size: 64, color: PAPER, align: 'center' }); txt(t, p0 + 2.0, 'CASUAL · CLOSE FRIENDS', 1250, 866, { f: FT, w: 600, size: 24, ls: 3, color: PAPER, align: 'center' });
}
// ---------- scene 3: Hangul (palace → letters on paper) ----------
const CONS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'], VOW = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'];
function sc3(t) {
  const s = SC(3), h0 = at('en17') - .6;
  if (t < h0 + .5) {
    camS(lerp(960, 960, 0), lerp(560, 520, ss(seg(t, s.t0, h0))), lerp(1.0, 1.08, ss(seg(t, s.t0, h0))));
    const draw = () => palaceState(t);
    if (t < h0) draw(); else sweepIn(seg(t, h0, h0 + .5), -.3, draw, () => { camS(960, 540, 1); lettersState(t); }, [PAL.paper.near]);
  } else { camS(960, 540, 1); lettersState(t); }
}
function palaceState(t) {
  const s = SC(3), pal = PAL.palace;
  drawPrint(P_PALACE, pal, pulls(t, s.t0 + .3, ['sky1', 'sky2', 'far', 'far2', 'mid', 'base', 'near', 'acc', 'lit', 'ground'], .42), 15);
  txt(t, at('en13') + .2, '한글', 120, 300, { f: FS, w: 800, size: 190, color: pal.near });
  txt(t, at('en13') + .9, '– HANGUL', 420, 300, { size: 120, ls: 6, color: pal.near });
  txt(t, at('en14') + .6, 'KING SEJONG THE GREAT · JOSEON DYNASTY', 126, 372, { f: FT, w: 700, size: 34, ls: 4, color: pal.near });
  const c0 = at('en15') + .8; panel(t, c0, 1300, 160, 520, 330, pal.near, 61);
  txt(t, c0 + .4, '1443', 1340, 270, { size: 96, color: pal.acc }); txt(t, c0 + .7, 'COMPLETED', 1560, 262, { f: FT, w: 700, size: 30, ls: 4, color: PAPER });
  txt(t, c0 + 2.4, '1446', 1340, 380, { size: 96, color: pal.acc }); txt(t, c0 + 2.7, 'PROCLAIMED', 1560, 372, { f: FT, w: 700, size: 30, ls: 4, color: PAPER });
  txt(t, c0 + 4.2, '훈민정음 · HUNMINJEONGEUM', 1340, 450, { f: FK, w: 700, size: 30, color: PAPER });
  const h1 = at('en16') + .4; panel(t, h1, 1300, 520, 520, 120, PAPER, 62);
  txt(t, h1 + .3, '漢字', 1340, 610, { f: FS, w: 700, size: 70, color: pal.near }); txt(t, h1 + 1.2, '→', 1500, 605, { size: 70, color: pal.mid }); txt(t, h1 + 2.0, '한글', 1580, 610, { f: FK, w: 700, size: 70, color: pal.mid });
}
function lettersState(t) {
  const pal = PAL.paper, h0 = at('en17') - .4;
  drawPrint({ parts: [{ pull: 'p', ink: 'sky1', path: rectPath(-B, -B, AW + 2 * B, AH + 2 * B) }, { pull: 'band', ink: 'near', path: rectPath(-B, -B, AW + 2 * B, 170 + B) }] }, pal, pulls(t, h0, ['p', 'band'], .4), 23);
  txt(t, h0 + .5, '한글 · THE KOREAN ALPHABET', 110, 120, { f: FK, w: 700, size: 70, color: PAPER });
  const assemble = at('en20') - .2;
  if (t < assemble + .3) {
    // consonants row(s), then vowels
    const c0 = at('en17') + .3, v0 = at('en19') + 1.0, basic = at('en18') + .3;
    txt(t, c0, '14 CONSONANTS', 110, 260, { f: FT, w: 700, size: 30, ls: 6, color: pal.mid });
    CONS.forEach((c, i) => { const x = 150 + (i % 7) * 240, y = 400 + Math.floor(i / 7) * 170, hi = ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ'].includes(c) && t > basic && t < at('en18') + 7.5;
      txt(t, c0 + .2 + i * .22, c, x, y, { f: FK, w: 700, size: 140, color: hi ? pal.acc : pal.near, seed: i }); });
    if (t > basic && t < at('en18') + 7.5) txt(t, basic + .4, 'SHAPED LIKE THE MOUTH & TONGUE', 1300, 260, { f: FT, w: 700, size: 30, ls: 3, color: pal.acc });
    const vi = at('en18') + 7.2;
    if (t > vi && t < v0) { ['SKY', 'EARTH', 'PERSON'].forEach((lab, i) => { const x = 330 + i * 450, y = 615; panel(t, vi + i * .9, x, y, 380, 230, i === 0 ? pal.acc : pal.mid, 70 + i);
      const gp = seg(t, vi + .2 + i * .9, vi + .5 + i * .9); if (gp > 0) { const cx = x + 190, cy = y + 95, g = i === 0 ? circlePath(cx, cy, 28) : i === 1 ? rectPath(cx - 110, cy - 14, 220, 28) : rectPath(cx - 14, cy - 75, 28, 150); ink(ctx, { path: g }, { color: PAPER, reg: [1, -1] }); }
      txt(t, vi + .5 + i * .9, lab, x + 190, y + 205, { f: FT, w: 700, size: 30, ls: 6, color: PAPER, align: 'center' }); }); }
    if (t >= v0) { txt(t, v0, '10 VOWELS', 110, 680, { f: FT, w: 700, size: 30, ls: 6, color: pal.acc }); VOW.forEach((v, i) => txt(t, v0 + .2 + i * .18, v, 150 + i * 168, 820, { f: FK, w: 700, size: 120, color: pal.mid, seed: 30 + i }));
      txt(t, v0 + 2.6, '14 + 10 = 24 BASIC LETTERS', 1180, 900, { size: 56, color: pal.near }); }
  } else {
    // syllable blocks: ㅎ+ㅏ+ㄴ → 한, ㄱ+ㅡ+ㄹ → 글, then 한글
    const a = assemble + .4, b = a + 4.6, c = at('ko21') - .3;
    const row = (t0, parts, block, y) => { parts.forEach((p, i) => { txt(t, t0 + i * .5, p, 260 + i * 220, y, { f: FK, w: 700, size: 130, color: pal.near }); if (i < 2) txt(t, t0 + i * .5 + .25, '+', 370 + i * 220, y - 20, { size: 90, color: pal.mid }); });
      txt(t, t0 + 1.6, '=', 920, y - 20, { size: 100, color: pal.mid }); txt(t, t0 + 2.0, block, 1020, y + 10, { f: FK, w: 800, size: 170, color: pal.acc }); };
    row(a, ['ㅎ', 'ㅏ', 'ㄴ'], '한', 420); txt(t, a + 2.3, 'h + a + n = han', 1250, 400, { f: FT, w: 600, size: 40, color: pal.mid });
    row(b, ['ㄱ', 'ㅡ', 'ㄹ'], '글', 680); txt(t, b + 2.3, 'g + eu + l = geul', 1250, 660, { f: FT, w: 600, size: 40, color: pal.mid });
    if (t > c) { panel(t, c, 1220, 760, 560, 230, pal.near, 81); txt(t, c + .3, '한글', 1300, 920, { f: FK, w: 800, size: 140, color: PAPER }); txt(t, c + .6, 'HANGUL', 1580, 900, { size: 64, color: pal.lit }); }
    const d0 = at('en22') + .5; if (t > d0) { panel(t, d0, 160, 780, 900, 210, pal.acc, 82); txt(t, d0 + .3, '한글날 · HANGUL DAY', 200, 870, { f: FK, w: 700, size: 60, color: PAPER }); txt(t, d0 + .7, 'OCTOBER 9 · SOUTH KOREA', 204, 940, { f: FT, w: 700, size: 34, ls: 4, color: PAPER }); }
  }
}
// ---------- scene 4: what will you learn? ----------
const TOPICS = [['KOREAN ALPHABET', 'Read every Hangul letter'], ['VOCABULARY', 'Food, family, numbers, places'], ['GRAMMAR', 'How sentences are built'], ['PRONUNCIATION', 'Clear, natural sounds'], ['DAILY CONVERSATIONS', 'Greet, order, ask, introduce']];
const TOPIC_LINE = ['en25', 'en26', 'en27', 'en28', 'en29'];
function icon(i, cx, cy, col, t, t0) {
  const p = seg(t, t0, t0 + .4); if (p <= 0) return;
  const clip = p < 1 ? wipeRegion([cx - 110, cy - 110, 220, 220], 'down', p, 90 + i, 24) : null;
  const paint = c => { c.textAlign = 'center'; c.textBaseline = 'middle';
    if (i === 0) { c.font = `700 120px ${FK}`; c.fillText('ㄱㅏ', cx, cy); }
    if (i === 1) { c.fillRect(cx - 80, cy - 70, 160, 140); c.globalCompositeOperation = 'destination-out'; c.font = `700 80px ${FK}`; c.fillText('밥', cx, cy - 5); c.globalCompositeOperation = 'source-over'; }
    if (i === 2) { for (let k = 0; k < 3; k++) c.fillRect(cx - 100 + k * 72, cy - 30 + (k === 1 ? -26 : 0), 56, 56); }
    if (i === 3) { for (let k = 0; k < 7; k++) { const h = [30, 70, 110, 150, 110, 70, 30][k]; c.fillRect(cx - 98 + k * 28, cy - h / 2, 16, h); } }
    if (i === 4) { c.beginPath(); c.ellipse(cx - 30, cy - 20, 70, 48, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(cx - 70, cy + 10); c.lineTo(cx - 90, cy + 50); c.lineTo(cx - 40, cy + 20); c.fill(); c.beginPath(); c.ellipse(cx + 50, cy + 30, 56, 38, 0, 0, 7); c.fill(); }
  };
  ink(ctx, { paint }, { color: col, reg: R2(i + 9, 1.2), clip });
}
function sc4(t) {
  const s = SC(4), pal = PAL.paper, t0 = s.t0 + .2;
  camS(lerp(960, 960, 0), 540, lerp(1, 1.03, ss(seg(t, s.t0, s.t1))));
  drawPrint({ parts: [{ pull: 'p', ink: 'sky1', path: rectPath(-B, -B, AW + 2 * B, AH + 2 * B) }, { pull: 'band', ink: 'near', path: rectPath(-B, -B, AW + 2 * B, 190 + B) }, { pull: 'stripe', ink: 'far', path: rectPath(-B, 870, AW + 2 * B, 24) }] }, pal, pulls(t, t0, ['p', 'band', 'stripe'], .4), 31);
  txt(t, t0 + 1.3, 'WHAT WILL YOU LEARN?', 110, 130, { size: 100, ls: 4, color: PAPER });
  const active = TOPIC_LINE.findIndex((id, i) => t >= at(id) - .2 && (i === 4 ? t < at('en30') : t < at(TOPIC_LINE[i + 1]) - .2));
  TOPICS.forEach((tp, i) => {
    const x = 90 + i * 352, y = 270, w = 330, h = 520, tt = t0 + 2.2 + i * .5, on = active === i;
    panel(t, tt, x, y + (on ? -24 : 0), w, h, on ? pal.acc : pal.near, 100 + i);
    txt(t, tt + .2, String(i + 1), x + 30, y + 110 + (on ? -24 : 0), { size: 110, color: on ? PAPER : pal.lit });
    icon(i, x + w / 2, y + 260 + (on ? -24 : 0), PAPER, t, tt + .4);
    const words = tp[0].split(' ');
    words.forEach((wd, k) => txt(t, tt + .5, wd, x + 30, y + 420 + k * 46 + (on ? -24 : 0), { size: 46, color: PAPER }));
    if (t > at(TOPIC_LINE[i]) + .6) txt(t, at(TOPIC_LINE[i]) + .6, tp[1], x + w / 2, 846, { f: FT, w: 600, size: 26, color: pal.near, align: 'center' });
  });
  // the route through the course: a dashed accent line stamped tile to tile
  const r0 = at('en30'), rp = seg(t, r0, r0 + 2.4);
  if (rp > 0) { const n = Math.floor(rp * 40); const p = new Path2D(); for (let k = 0; k < n; k++) p.rect(240 + k * 36, 214, 22, 12); ink(ctx, { path: p }, { color: pal.acc, reg: [1, 0] }); }
}
// ---------- scene 5: why learn Korean? (street → food → campus → coast) ----------
function sc5(t) {
  const s = SC(5), f0 = at('en34') - .5, c0 = at('en35') - .5, k0 = at('en36') - .5;
  const st = [[s.t0, () => streetState(t)], [f0, () => foodState(t, f0)], [c0, () => campusState(t, c0)], [k0, () => coastState(t, k0)]];
  let i = 0; for (let j = 0; j < st.length; j++) if (t >= st[j][0]) i = j;
  const sw = i > 0 ? seg(t, st[i][0], st[i][0] + .55) : 1;
  const zoom = (t0, t1) => camS(960, 540, lerp(1, 1.06, ss(seg(t, t0, t1))));
  if (sw < 1) sweepIn(sw, .3 * (i % 2 ? 1 : -1), () => { zoom(st[i - 1][0], st[i][0] + 6); st[i - 1][1](); }, () => { zoom(st[i][0], st[i][0] + 10); st[i][1](); }, [['#E07B39'], ['#A0563F'], ['#E9A07D']][i - 1] || ['#333']);
  else { zoom(st[i][0], (st[i + 1] || [s.t1])[0]); st[i][1](); }
}
function streetState(t) {
  const s = SC(5), pal = PAL.night;
  drawPrint(P_STREET, pal, pulls(t, s.t0 + .2, ['sky1', 'sky2', 'far', 'win', 'signs', 'near', 'lines', 'notes'], .45), 41);
  P_STREET.signs.forEach(([x, y, w, h, word], i) => { const vert = h > w; const p = seg(t, s.t0 + 3 + i * .2, s.t0 + 3.4 + i * .2); if (p <= 0) return;
    ink(ctx, { paint: c => { c.font = `700 ${vert ? 74 : 60}px ${FK}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (vert) [...word].forEach((ch, k) => c.fillText(ch, x + w / 2, y + 70 + k * 92)); else c.fillText(word, x + w / 2, y + h / 2 + 4); } }, { color: PAPER, reg: R2(i, 1) }); });
  txt(t, s.t0 + 1.0, 'WHY LEARN KOREAN?', 110, 170, { size: 120, ls: 4, color: pal.lit });
  const tags = ['MOVIES & MUSIC', 'TRAVEL', 'LOCAL PEOPLE', 'STUDY & WORK'], g0 = at('en32') + .6;
  tags.forEach((tg, i) => { panel(t, g0 + i * 1.6, 110 + i * 440, 230, 410, 70, i === 0 ? pal.acc : pal.mid, 120 + i); txt(t, g0 + i * 1.6 + .2, tg, 315 + i * 440, 280, { f: FT, w: 800, size: 34, ls: 3, color: pal.near, align: 'center' }); });
}
function foodState(t, t0) { const pal = PAL.food; drawPrint(P_FOOD, pal, pulls(t, t0 + .5, ['table', 'bowl', 'rice', 'veg', 'egg', 'tools'], .4), 51); txt(t, t0 + 3, '비빔밥', 110, 230, { f: FK, w: 800, size: 130, color: pal.near }); txt(t, t0 + 3.5, 'BIBIMBAP', 116, 310, { size: 72, ls: 6, color: pal.red }); txt(t, t0 + 3.9, 'MIXED RICE WITH VEGETABLES', 118, 360, { f: FT, w: 700, size: 30, ls: 3, color: pal.near }); }
function campusState(t, t0) { const pal = PAL.campus; drawPrint(P_CAMPUS, pal, pulls(t, t0 + .5, ['sky1', 'sky2', 'far', 'mid', 'near', 'trees', 'ground', 'acc'], .4), 61); txt(t, t0 + 3.2, 'STUDY & WORK IN KOREA', 110, 200, { size: 104, ls: 4, color: pal.near }); txt(t, t0 + 3.8, '대학교 · UNIVERSITY', 116, 270, { f: FK, w: 700, size: 44, color: pal.mid }); }
function coastState(t, t0) { const pal = PAL.coast; drawPrint(P_COAST, pal, pulls(t, t0 + .5, ['sky1', 'sky2', 'sun', 'far', 'lit', 'sea', 'near', 'fields'], .4), 71); txt(t, t0 + 3.2, 'CONNECT WITH PEOPLE', 1810, 200, { size: 104, ls: 4, color: pal.near, align: 'right' }); txt(t, t0 + 3.8, 'AND A WHOLE NEW CULTURE', 1810, 260, { f: FT, w: 700, size: 36, ls: 5, color: pal.near, align: 'right' }); }
// ---------- scene 6: your first Korean words ----------
const WORDS = [['안녕하세요', 'Annyeonghaseyo', 'Hello', 38], ['감사합니다', 'Gamsahamnida', 'Thank you', 42], ['네', 'Ne', 'Yes', 46], ['아니요', 'Aniyo', 'No', 50], ['안녕히 가세요', 'Annyeonghi gaseyo', 'Goodbye', 54]];
const kid = n => 'ko' + String(n).padStart(2, '0'), eid = n => 'en' + String(n).padStart(2, '0');
function ring(t, cx, cy, t0, t1, col) { const p = seg(t, t0, t1); if (p <= 0 || p >= 1) return; const a0 = -Math.PI / 2; const path = new Path2D(); path.arc(cx, cy, 54, a0, a0 + p * Math.PI * 2); path.arc(cx, cy, 40, a0 + p * Math.PI * 2, a0, true); path.closePath(); ink(ctx, { path: ringPath(cx, cy, 40, 54) }, { color: mix(col, PAPER, .7) }); ink(ctx, { path }, { color: col }); txt(t, t0, 'YOUR TURN', cx, cy + 100, { f: FT, w: 800, size: 30, ls: 4, color: col, align: 'center', d: .2 }); }
function sc6(t) {
  const s = SC(6), pal = PAL.paper, t0 = s.t0 + .2, rv = at('en58');
  camS(960, 540, 1);
  drawPrint({ parts: [{ pull: 'p', ink: 'sky1', path: rectPath(-B, -B, AW + 2 * B, AH + 2 * B) }, { pull: 'band', ink: 'near', path: rectPath(-B, -B, AW + 2 * B, 170 + B) }] }, pal, pulls(t, t0, ['p', 'band'], .4), 81);
  txt(t, t0 + 1.0, 'YOUR FIRST KOREAN WORDS', 110, 120, { size: 96, ls: 4, color: PAPER });
  if (t < rv) {
    // progress dots
    WORDS.forEach((w, i) => { const done = t >= at(kid(w[3])) - .3; ink(ctx, { path: circlePath(1540 + i * 56, 90, done ? 16 : 10) }, { color: done ? pal.acc : PAPER }); });
    const cur = WORDS.reduce((a, w, i) => t >= at(kid(w[3])) - .4 ? i : a, -1);
    if (cur < 0) { WORDS.forEach((w, i) => { panel(t, at('en37') + .8 + i * .4, 110 + i * 350, 360, 320, 400, pal.near, 140 + i); txt(t, at('en37') + 1 + i * .4, String(i + 1), 270 + i * 350, 600, { size: 150, color: pal.lit, align: 'center' }); }); return; }
    const w = WORDS[cur], n = w[3], c0 = at(kid(n)) - .4;
    const cp = seg(t, c0, c0 + .45);
    ink(ctx, { path: rectPath(260, 230, 1400, 640) }, { color: pal.near, reg: R2(n, 1.6), clip: cp < 1 ? wipeRegion([240, 210, 1440, 680], 'right', cp, n, 40) : null, sheen: 1, trap: 1 });
    txt(t, c0 + .3, w[0], 960, 520, { f: FK, w: 800, size: w[0].length > 5 ? 170 : 210, color: PAPER, align: 'center', d: .5 });
    txt(t, at(eid(n + 1)) - .1, w[1], 960, 650, { f: FT, w: 700, size: 76, ls: 2, color: pal.lit, align: 'center' });
    txt(t, at(eid(n + 1)) + .5, w[2], 960, 780, { size: 92, ls: 6, color: pal.acc, align: 'center' });
    txt(t, c0 + .2, `${cur + 1} / 5`, 300, 300, { f: FT, w: 700, size: 30, ls: 4, color: pal.far });
    // repeat pauses
    ring(t, 1790, 520, endOf(eid(n + 1)) + .1, at(kid(n + 2)) - .1, pal.acc);
    ring(t, 1790, 520, endOf(kid(n + 2)) + .1, at(eid(n + 3)) - .1, pal.acc);
  } else {
    // review: five cards, the current one in the accent
    WORDS.forEach((w, i) => { const id = kid(59 + i), on = t >= at(id) - .2 && t < at(id) + 3.2, x = 90 + i * 352;
      panel(t, rv + .5 + i * .3, x, 300 + (on ? -30 : 0), 330, 470, on ? pal.acc : pal.near, 160 + i);
      txt(t, rv + .7 + i * .3, w[0], x + 165, 520 + (on ? -30 : 0), { f: FK, w: 800, size: w[0].length > 4 ? (w[0].length > 5 ? 50 : 62) : 96, color: PAPER, align: 'center' });
      txt(t, rv + .9 + i * .3, w[1], x + 165, 620 + (on ? -30 : 0), { f: FT, w: 700, size: w[1].length > 12 ? 26 : 32, color: PAPER, align: 'center' });
      txt(t, rv + 1.1 + i * .3, w[2].toUpperCase(), x + 165, 700 + (on ? -30 : 0), { size: 48, color: on ? pal.near : pal.lit, align: 'center' });
      if (on) ring(t, x + 165, 880, endOf(id) + .1, at(id) + 3.2, pal.acc); });
    txt(t, at('en64') + .2, 'WONDERFUL! YOU JUST SPOKE KOREAN.', 960, 960, { size: 70, ls: 3, color: pal.acc, align: 'center' });
  }
}
// ---------- scene 7: conclusion (classroom) + end screen ----------
function chalk(t, t0, s, x, y, size, f = FK) { return txt(t, t0, s, x, y, { f, w: 600, size, color: '#F4EFE2', d: .7 }); }
function sc7(t) {
  const s = SC(7), pal = PAL.class;
  camS(lerp(860, 760, ss(seg(t, s.t0, s.t1))), lerp(520, 470, ss(seg(t, s.t0, s.t1))), lerp(1, 1.12, ss(seg(t, s.t0, s.t1))));
  drawPrint(P_CLASS, pal, pulls(t, s.t0 + .3, ['wall', 'window', 'board', 'wood', 'near', 'glow'], .5), 91);
  chalk(t, s.t0 + 3.2, '안녕하세요!', 200, 260, 70); chalk(t, s.t0 + 3.8, 'LESSON 1 ✓', 760, 260, 52, FD);
  const r0 = at('en66') + .5;
  [['한국어', 'Korean · ≈ 80 million speakers'], ['한글', 'Hangul · King Sejong'], ['5 words', 'Annyeonghaseyo … Annyeonghi gaseyo']].forEach((x, i) => { chalk(t, r0 + i * 2.6, x[0], 200, 370 + i * 80, 52, i === 2 ? FD : FK); chalk(t, r0 + i * 2.6 + .4, x[1], 470, 370 + i * 80, 34, FT); });
  const h0 = at('en67') + .3; panel(t, h0, 1090, 610, 500, 200, pal.acc, 171);
  txt(t, h0 + .3, 'HOMEWORK', 1120, 670, { f: FT, w: 800, size: 30, ls: 6, color: pal.near });
  txt(t, h0 + .6, '안녕하세요 in the mirror', 1120, 728, { f: FK, w: 700, size: 34, color: pal.near }); txt(t, h0 + 1.0, '감사합니다 every thank you', 1120, 780, { f: FK, w: 700, size: 34, color: pal.near });
  const n0 = at('en69') + .3; panel(t, n0, 160, 690, 900, 110, pal.near, 172); txt(t, n0 + .3, 'NEXT: HANGUL – PART 1', 200, 770, { size: 68, ls: 4, color: pal.acc });
}
function endScreen(t) {
  const e0 = TL.end, pal = PAL.end;
  camS(960, 540, lerp(1.04, 1, ss(seg(t, e0, e0 + 3))));
  drawPrint({ parts: [{ pull: 'wall', ink: 'sky1', path: rectPath(-B, -B, AW + 2 * B, AH + 2 * B) }, { pull: 'band', ink: 'sky2', path: rectPath(-B, 640, AW + 2 * B, 600) }] }, pal, pulls(t, e0, ['wall', 'band'], .35), 99);
  // the series wall: thumbnails of the lesson's prints
  const thumbs = [[P_SEOUL, PAL.dawn], [P_PALACE, PAL.palace], [P_MAP, PAL.map], [P_STREET, PAL.night], [P_FOOD, PAL.food], [P_CLASS, PAL.class]];
  thumbs.forEach(([sc, pl], i) => { const p = seg(t, e0 + .6 + i * .25, e0 + .9 + i * .25); if (p <= 0) return; const x = 120 + i * 285, y = 120, s = 250 / 1920;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, 250, 141); ctx.clip(); if (p < 1) ctx.clip(wipeRegion([x - 10, y - 10, 270, 161], 'down', p, i, 20)); ctx.translate(x, y); ctx.scale(s, s); drawPrint(sc, pl, () => 1, 3 + i); ctx.restore();
    ink(ctx, { path: unionPath([rectPath(x - 8, y - 8, 266, 8), rectPath(x - 8, y + 141, 266, 8), rectPath(x - 8, y, 8, 141), rectPath(x + 250, y, 8, 141)]) }, { color: PAPER }); });
  txt(t, e0 + 2.4, 'THANK YOU FOR WATCHING!', 960, 450, { size: 120, ls: 6, color: PAPER, align: 'center', d: .7 });
  txt(t, e0 + 3.3, 'SUBSCRIBE FOR MORE KOREAN LESSONS!', 960, 560, { size: 64, ls: 4, color: pal.acc, align: 'center' });
  panel(t, e0 + 4.2, 560, 700, 800, 150, PAPER, 199);
  txt(t, e0 + 4.5, 'NEXT LESSON', 960, 755, { f: FT, w: 800, size: 30, ls: 8, color: pal.sky1, align: 'center' });
  txt(t, e0 + 4.8, 'HANGUL – PART 1', 960, 830, { size: 76, ls: 4, color: pal.sky1, align: 'center' });
  txt(t, e0 + 5.6, '감사합니다!', 960, 960, { f: FK, w: 700, size: 60, color: pal.mid, align: 'center' });
}
// ---------- the scene-to-scene sweep: everything behind the blade is the next print ----------
const SW_BOX = [-500, -500, W + 1000, H + 1000];
function sweepIn(p, ang, drawA, drawB, beads, seed = 3) {
  if (p <= 0) { drawA(); return; } if (p >= 1) { drawB(); return; }
  ctx.save(); drawA(); ctx.restore();
  const m = new DOMMatrix().translate(W / 2, H / 2).rotate(ang * 57.2958).translate(-W / 2, -H / 2);
  const reg = new Path2D(); reg.addPath(wipeRegion(SW_BOX, 'down', p, seed, 50, 7), m);
  const keep = [...CAM];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(reg); drawB(); ctx.restore(); CAM = keep;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const y = -550 + p * (H + 1100), a = m.transformPoint(new DOMPoint(-500, y)), b = m.transformPoint(new DOMPoint(W + 500, y)), d = m.transformPoint(new DOMPoint(0, 1)), o = m.transformPoint(new DOMPoint(0, 0)), lead = [d.x - o.x, d.y - o.y];
  const bd = beads.map((c, i) => ({ t0: i / beads.length + .004, t1: (i + 1) / beads.length, color: c }));
  squeegee(ctx, [a.x + lead[0] * 22, a.y + lead[1] * 22], [b.x + lead[0] * 22, b.y + lead[1] * 22], lead, { beads: bd, seed, roll: p * 40, scale: 1.6, handle: .35, shadow: .16 });
  ctx.restore();
}
const SCENES = [sc1, sc2, sc3, sc4, sc5, sc6, sc7];
function sceneAt(t) { if (t >= TL.end) return 7; let n = 0; TL.scenes.forEach((s, i) => { if (t >= s.t0) n = i; }); return n; }
function drawScene(n, t) { if (n === 7) endScreen(t); else SCENES[n](t); }
// ---------- subtitles: a printed paper strip at the foot ----------
function wrap(s, maxW) { const ws = s.split(' '), out = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > maxW && cur) { out.push(cur); cur = w; } else cur = tt; } if (cur) out.push(cur); return out; }
function subtitles(t) {
  if (Q.get('subs') === '0') return;
  const l = TL.lines.find(l => t >= l.t0 - .05 && t < l.t0 + Math.max(l.dur + .5, 1.8)); if (!l) return;
  screenS(); ctx.save(); ctx.font = `600 40px ${l.voice === 'ko' ? FK : FT}`;
  const ls = wrap(l.sub, 1480), w = Math.max(...ls.map(x => ctx.measureText(x).width)) + 70, h = ls.length * 52 + 28, x = (W - w) / 2, y = H - 40 - h;
  ctx.fillStyle = 'rgba(242,232,210,.94)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#1E2A3A'; ctx.fillRect(x, y, 8, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ls.forEach((s, i) => ctx.fillText(s, W / 2 + 4, y + 52 + i * 52)); ctx.restore();
}
// ---------- frame ----------
function frame(t) {
  TXT.length = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const n = sceneAt(t), nb = n + 1, tb = nb === 7 ? TL.end : (TL.scenes[nb] || {}).t0;
  // a sweep straddles each boundary: it starts .3 s before the next scene
  if (tb != null && t > tb - .35 && n < 7) { sweepIn(seg(t, tb - .35, tb + .25), [-.35, .3, -.25, .35, -.3, .25, -.2][n], () => drawScene(n, t), () => drawScene(nb, t), [[PAL.map.sky1], [PAL.palace.mid], [PAL.paper.near], [PAL.night.sky2], [PAL.paper.acc], [PAL.class.mid], [PAL.end.sky1]][n]); }
  else if (n > 0 && t < (n === 7 ? TL.end : TL.scenes[n].t0) + .25) { const t0 = n === 7 ? TL.end : TL.scenes[n].t0; sweepIn(seg(t, t0 - .35, t0 + .25), [-.35, .3, -.25, .35, -.3, .25, -.2][n - 1], () => drawScene(n - 1, t), () => drawScene(n, t), [[PAL.map.sky1], [PAL.palace.mid], [PAL.paper.near], [PAL.night.sky2], [PAL.paper.acc], [PAL.class.mid], [PAL.end.sky1]][n - 1]); }
  else drawScene(n, t);
  screenS(); inkFinish(ctx, T, 0, 0, W, H, .6, .8);
  subtitles(t);
}
window.render = t => frame(t + FROM);
window.TEXTS = t => { frame(t + FROM); return TXT.map(o => ({ ...o })); };
window.DUR = DUR - FROM;
window.EV = (() => {
  const ev = [];
  for (const l of TL.lines) ev.push({ t: l.t0, type: 'vo', id: l.id });
  for (const s of TL.scenes.slice(1)) ev.push({ t: s.t0 - .35, type: 'sweep' });
  ev.push({ t: TL.end - .35, type: 'sweep' });
  for (const w of WORDS) ev.push({ t: at(kid(w[3])) - .4, type: 'card' });
  return ev.sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
