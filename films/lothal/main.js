// Lothal — Woodcut Print Short (entry). Page contract: window.READY, render(t), DUR, EV, SUBS; ?subs=0 hides captions.
const qs = new URLSearchParams(location.search);
const cv = document.getElementById('cv'), g = cv.getContext('2d');
await document.fonts.load('400 40px "IM Fell English"'); await document.fonts.load('400 40px "IM Fell English SC"');
const m = await import('./film.js');
await m.init(g, qs);
window.DUR = m.DUR; window.EV = m.EV; window.SUBS = m.SUBS; window.render = t => m.render(g, t); window.render(0); window.READY = true;
