// "Korea facts" (EN and RU versions share this file; lang.json picks the words) — Lemo-Opuscar Risograph Print, 1080×1920 vertical, 24 fps (TREATMENT.md).
// Plates as narrative: blue alone for the cold, thin air at the top; yellow arrives with speed (the needle climbs);
// pink arrives with the thicker, warmer air lower down; all three overprint on the closing sunrise. Every cut lands on a voice line.
import { makeRiso } from './engine/riso.js';
import { W, H, plate, g, clear, rect, rrect, line, curve, circle, ellipse, poly, text, layer, ring } from './engine/draw.js';
import { clamp, lerp, seg, ss, eio, eo, back, hash } from '/core/lib.js';
const out = document.getElementById('c');
const print = makeRiso(out, W, H);
const Q = new URLSearchParams(location.search);
await document.fonts.load('900 100px "Noto Sans KR"', '한글날사死ㄱㄴㄷㅁㅅㅇㅏㅗ');
await Promise.all(['900 100px "Inter Tight"', '800 100px "Inter Tight"', '600 40px Jost', '700 40px Jost', '800 40px Jost'].map(f => document.fonts.load(f, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ abc абв 0123456789,.?/°+≈«»')));
const TL = await (await fetch('timeline.json')).json();
const LN = {}; TL.lines.forEach((l, i) => { LN[l.id] = { ...l, i }; });
const T0 = id => LN[id].t0, Wd = (id, w) => LN[id].t0 + (LN[id].words[w] ?? 0), T1 = id => LN[id].t0 + LN[id].dur;
const DUR = TL.dur, END = TL.end;
const TITLE = '"Inter Tight"', SANS = 'Jost';
const C = (b = 0, y = 0, p = 0) => [b, y, p];
const PAPER = C(0, 0, 0), BLUE = C(1, 0, 0);
const TYEL = T0('holiday'), TPINK = T0('dmz');

function title(s, x, y, size, col, align = 'center', track = -2) { g.font = `900 ${size}px ${TITLE}`; const mw = g.measureText(s).width + Math.abs(track) * s.length; if (mw > 980) size = Math.floor(size * 980 / mw); text(s, x, y, `900 ${size}px ${TITLE}`, col, align, 'alphabetic', track); }
function cap(s, x, y, size, col, align = 'center', w = 700) { text(s, x, y, `${w} ${size}px ${SANS}`, col, align, 'alphabetic', 2); }
function roll(t, a, x, y, wpx, hpx, fn) { const p = eio(seg(t, a, a + .45)); if (p <= 0) return; g.save(); g.beginPath(); g.rect(x, y, wpx * p, hpx); g.clip(); fn(); g.restore(); }
// ───────── language: on-screen words and the spoken cue words per language ─────────
const LANG = (await (await fetch('lang.json')).json()).lang;
const STR = {
  en: { hook1: 'INVENTED', hook2: 'BY A KING', king: 'KING SEJONG', read: 'SO EVERYONE COULD READ', morning: 'LEARN IT IN ONE MORNING', hol1: 'A HOLIDAY', hol2: 'FOR LETTERS', month: 'OCTOBER', holday: 'HANGUL DAY',
        age1: 'ONE YEAR OLD', age2: 'AT BIRTH', ny: '+1 FOR EVERYONE ON NEW YEAR', sw: 'OFFICIAL SWITCH', four1: 'NO 4TH', four2: 'FLOOR', sa: '4 = SA · DEATH = SA', dmz1: 'THE BORDER', dmz2: 'NATURE RESERVE', km: '4 KM WIDE · ~250 KM LONG',
        cranes: 'RED-CROWNED CRANES', N: 'NORTH', S: 'SOUTH', end1: 'WHICH FACT', end2: 'SURPRISED YOU?', endc: 'TELL ME IN THE COMMENTS' },
  ru: { hook1: 'ПРИДУМАЛ', hook2: 'КОРОЛЬ', king: 'КОРОЛЬ СЕДЖОН', read: 'ЧТОБЫ ЧИТАТЬ МОГЛИ ВСЕ', morning: 'ВЫУЧИТЬ ЗА ОДНО УТРО', hol1: 'ПРАЗДНИК', hol2: 'АЛФАВИТА', month: 'ОКТЯБРЯ', holday: 'ДЕНЬ ХАНГЫЛЯ',
        age1: 'ГОД', age2: 'С РОЖДЕНИЯ', ny: '+1 ВСЕМ В НОВЫЙ ГОД', sw: 'ОФИЦИАЛЬНО ОТМЕНИЛИ', four1: 'НЕТ 4-ГО', four2: 'ЭТАЖА', sa: '4 = СА · СМЕРТЬ = СА', dmz1: 'ГРАНИЦА', dmz2: 'ЗАПОВЕДНИК', km: 'ШИРИНА 4 КМ · ДЛИНА ~250 КМ',
        cranes: 'ЯПОНСКИЕ ЖУРАВЛИ', N: 'СЕВЕР', S: 'ЮГ', end1: 'КАКОЙ ФАКТ', end2: 'УДИВИЛ ТЕБЯ?', endc: 'ПИШИ В КОММЕНТАРИЯХ' },
}[LANG];
const CUE = {
  en: { year: ['hangul', 'fourteen'], sejong: ['hangul', 'sejong'], hg: ['hangul', 'hangul'], read: ['hangul', 'read'], morning: ['hangul', 'morning'], hday: ['holiday', 'hangul'], oct: ['holiday', 'october'],
        birth: ['age', 'birth'], all: ['age', 'everyone'], only: ['age', 'only'], death: ['four', 'death'], elev: ['four', 'elevators'], F: ['four', 'f'], km: ['dmz', 'four'], nature: ['dmz', 'nature'], cranes: ['dmz', 'cranes'], tell: ['end', 'tell'] },
  ru: { year: ['hangul', 'тысяча'], sejong: ['hangul', 'седжон'], hg: ['hangul', 'хангыль'], read: ['hangul', 'читать'], morning: ['hangul', 'утро'], hday: ['holiday', 'хангыля'], oct: ['holiday', 'октября'],
        birth: ['age', 'рождении'], all: ['age', 'все'], only: ['age', 'официально'], death: ['four', 'смерть'], elev: ['four', 'лифтах'], F: ['four', 'f'], km: ['dmz', 'четыре'], nature: ['dmz', 'заповедником'], cranes: ['dmz', 'журавли'], tell: ['end', 'пиши'] },
}[LANG];
const Q2 = k => Wd(CUE[k][0], CUE[k][1]);
const KR = '"Noto Sans KR"';
const kr = (s, x, y, size, col, w = 900) => text(s, x, y, `${w} ${size}px ${KR}`, col, 'center');
const TAU = Math.PI * 2;
// ───────── shapes ─────────
function crown(x, y, s, col) { poly([[-1, .5], [-1, -.3], [-.55, .1], [0, -.6], [.55, .1], [1, -.3], [1, .5]].map(([u, v]) => [x + u * s, y + v * s]), col); [[-1, -.3], [0, -.6], [1, -.3]].forEach(([u, v]) => circle(x + u * s, y + v * s - .08 * s, .13 * s, col)); }
function king(x, y, s, robe, face) {   // a seated king, front: crown hat, round face, wide robe
  poly([[-1, 1.6], [-.75, .35], [.75, .35], [1, 1.6]].map(([u, v]) => [x + u * s, y + v * s]), robe);
  rect(x - .12 * s, y + .35 * s, .24 * s, 1.25 * s, face); circle(x, y, .38 * s, face);
  rrect(x - .36 * s, y - .72 * s, .72 * s, .38 * s, .06 * s, robe); rect(x - .55 * s, y - .44 * s, 1.1 * s, .08 * s, robe);
}
function crane(x, y, s, t, ph = 0, col = BLUE) {   // a flying crane, side view: long neck forward, legs trailing, red crown
  const f = Math.sin(t * 5 + ph);
  g.save(); g.translate(x, y); g.scale(s, s);
  ellipse(0, 0, 60, 18, 0, col); line([[50, -4], [120, -14]], 9, col); circle(124, -15, 10, col); line([[124, -15], [150, -10]], 5, col);   // body, neck, head, bill
  circle(122, -22, 5, C(0, 0, 1)); line([[-55, 2], [-140, 10]], 5, col);   // red crown, legs
  poly([[-20, -6], [30, -6], [10 + f * 10, -90 * f - 10]], col); poly([[-20, -6], [30, -6], [0, 70 * -f + 10]].map(([u, v]) => [u, v * .4]), C(.5, 0, 0));
  g.restore();
}
function cake(x, y, s, col, cand) {
  rrect(x - 1.1 * s, y - .5 * s, 2.2 * s, .9 * s, .1 * s, col); rrect(x - .8 * s, y - 1.1 * s, 1.6 * s, .65 * s, .1 * s, col);
  for (let k = 0; k < 7; k++) circle(x - .9 * s + k * .3 * s, y - .5 * s, .12 * s, PAPER);
  if (cand) { rect(x - .06 * s, y - 1.7 * s, .12 * s, .6 * s, C(0, 0, 1)); ellipse(x, y - 1.82 * s, .07 * s, .14 * s, 0, C(0, 1, .2)); }
}
// ───────── scenes ─────────
function sHook(t) {
  const a = T0('hook');
  clear(C(.16, 0, 0));
  roll(t, a, 0, 120, W, 420, () => { title(STR.hook1, W / 2, 270, 140, BLUE); title(STR.hook2, W / 2, 400, 140, BLUE); });
  const p = back(seg(t, a + .3, a + .9)); if (p > 0) { g.save(); g.translate(W / 2, 1000); g.scale(p, p); crown(0, -330, 120, BLUE); kr('한글', 0, 120, 330, BLUE); g.restore(); }
  if (t > a + 1.6) cap('HANGUL', W / 2, 1330, 50, C(.6, 0, 0), 'center', 800);
}
function sHangul(t) {
  const a = T0('hangul'), ty = Q2('year'), tk = Q2('sejong'), th = Q2('hg'), tr = Q2('read'), tm = Q2('morning');
  clear(C(.16, 0, 0));
  if (t < tr - .2) roll(t, ty - .1, 0, 120, W, 340, () => title('1443', W / 2, 330, 190, BLUE));
  else if (t < tm - .3) roll(t, tr - .2, 0, 120, W, 340, () => { cap(STR.read, W / 2, 300, 50, BLUE, 'center', 800); });
  else roll(t, tm - .3, 0, 120, W, 340, () => { cap(STR.morning, W / 2, 300, 50, BLUE, 'center', 800); });
  if (t >= tr - .2) title('1443', W / 2, 230, 110, C(.5, 0, 0));
  const kp = back(seg(t, tk - .2, tk + .4)); if (kp > 0) { g.save(); g.translate(540, 760); g.scale(kp, kp); king(0, 0, 150, BLUE, PAPER); g.restore(); cap(STR.king, 540, 1050, 40, BLUE, 'center', 800); }
  // the letters fly out of his hands, one by one
  const LET = ['ㄱ', 'ㄴ', 'ㄷ', 'ㅁ', 'ㅅ', 'ㅇ', 'ㅏ', 'ㅗ'];
  LET.forEach((ch, k) => { const p = eo(seg(t, th + k * .18, th + .5 + k * .18)); if (p <= 0) return; const an = -Math.PI + k / (LET.length - 1) * Math.PI;
    const x = 540 + Math.cos(an) * 400 * p, y = 1260 + Math.sin(an) * -60 * p - 40; kr(ch, x, y, 110, k % 2 ? C(.6, 0, 0) : BLUE); });
  if (t > tm - .3) { const p = eio(seg(t, tm - .3, tm + .8)); g.save(); g.beginPath(); g.rect(0, 1300, W, 200); g.clip(); circle(540, 1500 - 120 * p, 110, C(.4, 0, 0)); g.restore(); line([[160, 1450], [920, 1450]], 6, BLUE); }
}
function sHoliday(t) {
  const a = T0('holiday'), td = Q2('hday'), to = Q2('oct');
  clear(C(.12, .14, 0));   // yellow arrives: a celebration
  roll(t, a, 0, 120, W, 340, () => { title(STR.hol1, W / 2, 270, 140, BLUE); title(STR.hol2, W / 2, 400, 140, BLUE); });
  for (let k = 0; k < 40; k++) { const y = ((t - a) * (90 + hash(k) * 120) + hash(k * 3) * 1500) % 1500 + 450, x = hash(k * 7) * W; rect(x, y, 16, 26, k % 3 ? C(0, 1, 0) : C(.7, 0, 0)); }
  const p = back(seg(t, a + .5, a + 1)); if (p > 0) { g.save(); g.translate(540, 930); g.scale(p * 1.15, p * 1.15);
    rrect(-300, -300, 600, 640, 40, BLUE); rrect(-270, -170, 540, 480, 26, PAPER); rect(-300, -300, 600, 110, BLUE);
    cap(STR.month, 0, -228, 52, C(0, 1, 0), 'center', 800); if (t > to - .2) text('9', 0, 210, `900 330px ${TITLE}`, BLUE, 'center'); else kr('한글날', 0, 110, 120, BLUE);
    g.restore(); }
  if (t > td) cap(STR.holday + ' · 한글날', W / 2, 1400, 44, BLUE, 'center', 800);
}
function sAge(t) {
  const a = T0('age'), tb = Q2('birth'), tall = Q2('all'), to = Q2('only');
  clear(C(.12, .14, 0));
  if (t < tall - .2) roll(t, a, 0, 120, W, 340, () => { title(STR.age1, W / 2, 270, 140, BLUE); title(STR.age2, W / 2, 400, 140, BLUE); });
  else if (t < to) roll(t, tall - .2, 0, 120, W, 340, () => { cap(STR.ny, W / 2, 300, 46, BLUE, 'center', 800); });
  else roll(t, to, 0, 120, W, 340, () => { title('2023', W / 2, 290, 170, BLUE); cap(STR.sw, W / 2, 370, 44, BLUE, 'center', 800); });
  const cp = back(seg(t, a + .3, a + .8)); if (cp > 0 && t < tall) { g.save(); g.translate(540, 1100); g.scale(cp, cp); cake(0, 0, 220, BLUE, t > tb - .3); g.restore(); if (t > tb - .3) text('1', 540, 800, `900 160px ${TITLE}`, BLUE, 'center'); }
  if (t >= tall) {   // fireworks; three people's ages all tick up together
    for (let k = 0; k < 3; k++) { const fx = 220 + k * 320, fp = seg(t, tall + k * .2, tall + .9 + k * .2); if (fp > 0 && fp < 1) for (let j = 0; j < 12; j++) { const an = j / 12 * TAU; circle(fx + Math.cos(an) * 140 * fp, 640 + Math.sin(an) * 140 * fp, 10 * (1 - fp) + 3, C(0, 1, 0)); } }
    [[220, 12], [540, 34], [860, 70]].forEach(([x, n], k) => { const up = t > tall + .6 ? 1 : 0; circle(x, 960, 60, BLUE); rrect(x - 80, 1030, 160, 220, 50, BLUE);
      text(String(n + up), x, 1400, `900 96px ${TITLE}`, up ? C(.4, 0, 0) : BLUE, 'center'); if (up) cap('+1', x + 90, 1320, 44, BLUE, 'left', 800); });
  }
}
function sFour(t) {
  const a = T0('four'), td = Q2('death'), te = Q2('elev'), tf = Q2('F');
  clear(C(.12, .14, 0));
  roll(t, a, 0, 120, W, 340, () => { title(STR.four1, W / 2, 270, 140, BLUE); title(STR.four2, W / 2, 400, 140, BLUE); });
  if (t < te - .2) {   // 4 and death sound alike: sa
    const p = back(seg(t, a + .3, a + .8)); if (p > 0) { g.save(); g.translate(540, 900); g.scale(p, p); text('4', -230, 120, `900 300px ${TITLE}`, BLUE, 'center'); kr('사', 0, 100, 200, C(.5, 0, 0)); if (t > td - .2) kr('死', 230, 100, 230, BLUE); g.restore(); }
    if (t > td - .2) cap(STR.sa, W / 2, 1250, 42, BLUE, 'center', 800);
  } else {   // an elevator panel: 1 2 3 F 5 6 …
    const p = back(seg(t, te - .2, te + .3)); g.save(); g.translate(540, 950); g.scale(p, p); rrect(-230, -440, 460, 860, 40, C(.35, .2, 0)); rrect(-200, -410, 400, 800, 30, PAPER);
    const labels = ['8', '7', '6', '5', 'F', '3', '2', '1'];
    labels.forEach((s, k) => { const x = (k % 2 ? 80 : -80), y = -330 + Math.floor(k / 2) * 190; const hot = s === 'F' && t > tf - .2;
      circle(x, y, 70, hot ? C(0, 1, 1) : BLUE); circle(x, y, 58, hot ? C(0, 1, 1) : PAPER); text(s, x, y + 26, `900 74px ${TITLE}`, hot ? PAPER : BLUE, 'center'); });
    g.restore();
  }
}
function sDmz(t) {
  const a = T0('dmz'), tk = Q2('km'), tn = Q2('nature'), tc = Q2('cranes');
  clear(C(.1, .1, .12));   // the pink plate arrives with the cranes' red crowns
  roll(t, a, 0, 120, W, 340, () => { title(t < tn - .2 ? STR.dmz1 : STR.dmz2, W / 2, 330, 130, BLUE); });
  // a schematic band across the frame: the North above, the South below, the zone between them going green
  const y0 = 820, bh = 360; rect(0, 520, W, y0 - 520, C(.3, 0, 0)); rect(0, y0 + bh, W, 1480 - y0 - bh, C(.3, 0, 0));
  cap(STR.N, 60, 580, 40, BLUE, 'left', 800); cap(STR.S, 60, 1460, 40, BLUE, 'left', 800);
  const gp = seg(t, tn - .3, tn + 1.2); rect(0, y0, W, bh, gp > 0 ? C(.25, .6 * gp, .1 * gp) : C(.12, 0, 0));
  line([[0, y0], [W, y0]], 8, BLUE); line([[0, y0 + bh], [W, y0 + bh]], 8, BLUE);
  for (let k = 0; k < 9; k++) { const tp = eo(seg(t, tn + k * .1, tn + .4 + k * .1)); if (tp <= 0) continue; const x = 80 + k * 115 + hash(k) * 40, y = y0 + bh - 40 - hash(k * 3) * 120;
    poly([[x - 40 * tp, y], [x, y - 130 * tp], [x + 40 * tp, y]], C(.6, .8, .1)); }
  if (t > tk - .2) { const kp = eo(seg(t, tk - .2, tk + .4)); line([[980, y0], [980, y0 + bh * kp]], 6, BLUE); cap(STR.km, W / 2, y0 - 30, 34, BLUE, 'center', 800); }
  if (t > tc - 1.2) { for (let k = 0; k < 3; k++) { const x = lerp(-200, 1300, seg(t, tc - 1.2 + k * .25, tc + 3.5 + k * .25)); layer(() => crane(x, y0 + 120 + k * 70, .9 - k * .15, t, k * 2), 4); } cap(STR.cranes, W / 2, 1300, 36, BLUE, 'center', 800); }
}
function sEnd(t) {
  const a = T0('end');
  clear(C(0, .35, .6));
  kr('한글', W / 2, 1180 - 40 * ss(seg(t, a, END + 2)), 330, C(1, .2, .5));
  roll(t, a, 0, 120, W, 420, () => { title(STR.end1, W / 2, 280, 130, BLUE); title(STR.end2, W / 2, 410, 120, BLUE); });
  if (t > Q2('tell')) roll(t, Q2('tell'), 0, 440, W, 100, () => cap(STR.endc, W / 2, 510, 46, BLUE, 'center', 800));
}
const SH = [['hook', sHook], ['hangul', sHangul], ['holiday', sHoliday], ['age', sAge], ['four', sFour], ['dmz', sDmz], ['end', sEnd]];
const shotAt = t => { let k = 0; SH.forEach(([id], i) => { if (t >= T0(id) - .02 && i > 0) k = i; }); return k; };

// ───────── subtitles: a paper-white knockout strip, text on the blue plate ─────────
function wrap(s, maxW) { const ws = s.split(' '), o = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (g.measureText(tt).width > maxW && cur) { o.push(cur); cur = w; } else cur = tt; } if (cur) o.push(cur); return o; }
function subs(t) {
  if (Q.get('subs') === '0') return;
  const l = TL.lines.find((x, i) => t >= x.t0 && t < Math.min(x.t0 + x.dur + .5, (TL.lines[i + 1]?.t0 ?? 1e9) - .05)); if (!l) return;
  const sents = l.sub.match(/[^.!?]+[.!?]*/g).map(s => s.trim()).filter(Boolean), lens = sents.map(s => s.length), tot = lens.reduce((a, b) => a + b, 0);
  let acc = 0, k = 0; const f = (t - l.t0) / l.dur; for (; k < sents.length - 1; k++) { acc += lens[k] / tot; if (f < acc) break; }
  g.font = `600 44px ${SANS}`; const ls = wrap(sents[k], 900), lh = 56, h = ls.length * lh + 36, y = 1600 - h / 2;
  const w = Math.max(...ls.map(s => g.measureText(s).width)) + 60;
  rrect(W / 2 - w / 2, y, w, h, 14, PAPER);
  ls.forEach((s, i) => text(s, W / 2, y + 52 + i * lh, `600 44px ${SANS}`, BLUE, 'center'));
}

// ───────── print ─────────
function regist(t) {
  const st = shotAt(t) * 10 + 1, off = [[0, 0], [3, -2], [-3, 2.5]].map((b, i) => [b[0] + (hash(st * 3 + i) - .5) * (i ? 3 : 1), b[1] + (hash(st * 7 + i + 50) - .5) * (i ? 3 : 1)]);
  for (const [id] of SH) { const x = t - T0(id); if (x < 0 || x > .5) continue; const e = Math.exp(-x * 11) * Math.cos(x * 34);
    for (let i = 0; i < 3; i++) { const a = hash(T0(id) * 13 + i * 5) * 6.283; off[i][0] += Math.cos(a) * 10 * e; off[i][1] += Math.sin(a) * 10 * e; } }
  return off;
}
function frame(t) {
  const k = shotAt(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  SH[k][1](t); g.setTransform(1, 0, 0, 1, 0, 0); subs(t);
  const sw = a => t < a + .6 ? lerp(-60, W + 200, eio(seg(t, a, a + .55))) : 1e5;
  print(plate, { seed: k + 1, off: regist(t), gate: [1, t >= TYEL ? 1 : 0, t >= TPINK ? 1 : 0], sweep: [sw(0.02), sw(TYEL), sw(TPINK)], period: 7, boil: .35 });
}
window.DUR = DUR;
window.EV = (() => {
  const ev = [];
  TL.lines.forEach(l => ev.push({ t: l.t0, type: 'vo', id: l.id }));
  SH.forEach(([id], i) => { if (i) ev.push({ t: T0(id), type: 'cut' }); });
  ev.push({ t: .02, type: 'drum' }, { t: TYEL, type: 'drum' }, { t: TPINK, type: 'drum' });
  ev.push({ t: Q2('year') - .1, type: 'stamp' }); for (let k = 0; k < 8; k++) ev.push({ t: Q2('hg') + k * .18, type: 'tick' });
  ev.push({ t: Q2('oct') - .2, type: 'stamp' }, { t: Q2('birth') - .3, type: 'clink' }, { t: Q2('all'), type: 'boom' }, { t: Q2('only'), type: 'stamp' });
  ev.push({ t: Q2('death') - .2, type: 'stamp' }, { t: Q2('F') - .2, type: 'clink' }, { t: Q2('nature') - .3, type: 'wind' }, { t: Q2('cranes') - 1.2, type: 'wind' });
  return ev.sort((a, b) => a.t - b.t);
})();
window.render = t => frame(t);
window.render(0); window.READY = true;
