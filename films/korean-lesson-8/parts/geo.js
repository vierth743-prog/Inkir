const pv = (x) => ({ k: 'P', x0: x, y0: .08, x1: x, y1: .92 }), eh = (y) => ({ k: 'E', x0: .08, y0: y, x1: .92, y1: y });
const sh = (x0, x1, y) => ({ k: 'S', x0, y0: y, x1, y1: y }), sv = (x, y0, y1) => ({ k: 'S', x0: x, y0, x1: x, y1 });
const eb = (x0, x1, y) => ({ k: 'E', x0, y0: y, x1, y1: y });   // a shorter long bar (the ㅗ / ㅜ / ㅡ part of a compound vowel)
const GEO = {
  'ㅏ': [pv(.40), sh(.40, .72, .47)], 'ㅓ': [pv(.60), sh(.28, .60, .47)], 'ㅗ': [eh(.70), sv(.50, .40, .70)], 'ㅜ': [eh(.32), sv(.50, .32, .62)],
  'ㅡ': [eh(.50)], 'ㅣ': [pv(.50)], 'ㅑ': [pv(.40), sh(.40, .72, .36), sh(.40, .72, .60)], 'ㅕ': [pv(.60), sh(.28, .60, .36), sh(.28, .60, .60)],
  'ㅛ': [eh(.70), sv(.37, .40, .70), sv(.63, .40, .70)], 'ㅠ': [eh(.32), sv(.37, .32, .62), sv(.63, .32, .62)],
  // the eleven compound vowels: two known vowels written together
  'ㅐ': [pv(.36), sh(.36, .58, .47), pv(.72)], 'ㅔ': [sh(.16, .42, .47), pv(.42), pv(.72)],
  'ㅒ': [pv(.36), sh(.36, .58, .36), sh(.36, .58, .60), pv(.72)], 'ㅖ': [sh(.14, .40, .36), sh(.14, .40, .60), pv(.40), pv(.72)],
  'ㅘ': [eb(.04, .60, .74), sv(.32, .50, .74), pv(.72), sh(.72, .94, .46)], 'ㅙ': [eb(.04, .50, .74), sv(.27, .50, .74), pv(.60), sh(.60, .76, .46), pv(.86)],
  'ㅚ': [eb(.06, .62, .74), sv(.34, .50, .74), pv(.78)], 'ㅝ': [eb(.04, .62, .50), sv(.30, .50, .82), sh(.48, .72, .62), pv(.72)],
  'ㅞ': [eb(.04, .50, .50), sv(.24, .50, .82), sh(.38, .58, .62), pv(.58), pv(.84)], 'ㅟ': [eb(.06, .62, .50), sv(.34, .50, .82), pv(.78)],
  'ㅢ': [eb(.06, .64, .62), pv(.80)],
};
const MIXED = new Set([...'ㅘㅙㅚㅝㅞㅟㅢ']), WIDE = new Set([...'ㅐㅔㅒㅖ']);
const isMixed = ch => MIXED.has(ch), isFlat = ch => !MIXED.has(ch) && GEO[ch][0].k === 'E';
// in a syllable: where the consonant (or the silent ㅇ) goes, and where the vowel goes
function layout(v) {
  if (isMixed(v)) { const p = GEO[v].find(e => e.k === 'P'), w = Math.min(.5, p.x0 * .96 - .1); return { c: [.05, .05, w, .36], v: [.02, .02, .96, .96] }; }
  if (isFlat(v)) return { c: [.2, .02, .6, .44], v: [.04, .42, .92, .58] };
  if (WIDE.has(v)) return { c: [.02, .18, .44, .64], v: [.44, .02, .54, .96] };
  return { c: [.02, .16, .5, .68], v: [.54, .02, .42, .96] };
}
