// page contract for core/render: window.READY, window.render(t), window.DUR, window.EV, window.SUBS.  ?subs=0 hides the subtitles.
import { makeRiso } from './engine/riso.js';
import { W, H, plate } from './engine/draw.js';
import { makeFilm } from './film.js';
const q = new URLSearchParams(location.search);
const print = makeRiso(document.getElementById('c'), W, H);
await Promise.all(['400 40px Jost', '600 40px Jost', '700 40px Jost', '800 40px Bricolage'].map(f => document.fonts.load(f)));
const LINES = await (await fetch('lines.json')).json();
const DURS = await (await fetch('voice/dur.json')).json();
const ALIGN = Object.fromEntries(await Promise.all(LINES.map(async l => [l.id, await (await fetch(`voice/${l.id}.align.json`)).json()])));
const film = makeFilm(LINES, DURS, ALIGN);
const nosub = q.get('subs') === '0';
window.DUR = film.DUR; window.EV = film.EV; window.SUBS = film.subs;
window.render = t => print(plate, film.render(t, { nosub }));
window.render(0); window.READY = true;
