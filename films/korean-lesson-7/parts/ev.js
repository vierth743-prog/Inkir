window.EV = (() => {
  const ev = [];
  for (const l of LINES) ev.push({ t: l.t0, type: 'vo', id: l.id });
  for (let n = 2; n <= NS; n++) ev.push({ t: SC(n).t0 - .4, type: 'whoosh' }, { t: SC(n).t0 + .5, type: 'clack' });
  ev.push({ t: END - .4, type: 'whoosh' });
  for (let i = 0; i < GRID.length; i++) { const l = LK(['quiz', i]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  for (let q = 0; q < 4; q++) ev.push({ t: enOf(['ans', q]).t0, type: 'chime' });
  SETS.forEach((st, si) => st.ws.forEach((w, j) => { const l = koOf(['w', si, j]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }));
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
