// page contract for core/render: window.READY, window.render(t), window.DUR, window.EV.  ?subs=0 hides the subtitles.
import { makeFilm } from './film.js';
const q = new URLSearchParams(location.search);
const ctx = document.getElementById('c').getContext('2d');
const LINES = await (await fetch('lines.json')).json();
const DURS = await (await fetch('voice/dur.json')).json();
await Promise.all(['600 40px "Bodoni Moda"', 'italic 400 40px "Bodoni Moda"', '400 40px "Pinyon Script"'].map(f => document.fonts.load(f)));
const film = makeFilm(LINES, DURS);
const nosub = q.get('subs') === '0';
window.DUR = film.DUR; window.EV = film.EV; window.SUBS = film.subs;
window.render = t => film.render(ctx, t, { nosub });
window.render(0); window.READY = true;
