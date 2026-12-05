window.EV = (() => {
  const ev = [];
  for (const l of LINES) ev.push({ t: l.t0, type: 'vo', id: l.id });
  for (let n = 2; n <= 8; n++) ev.push({ t: SC(n).t0 - .4, type: 'whoosh' }, { t: SC(n).t0 + .5, type: 'clack' });
  ev.push({ t: END - .4, type: 'whoosh' });
  for (let i = 0; i < 14; i++) { const tn = T0(['name', i]); ev.push({ t: tn - .9, type: 'swish' });
    CG[CON[i].ch].forEach((e, k) => ev.push({ t: tn + k * SD + .05, type: 'drop', i: k })); }
  for (let i = 0; i < 14; i++) { const l = LK(['quiz', i]); ev.push({ t: l.t0 - l.lead, type: 'tick' }); }
  for (let q = 0; q < 3; q++) ev.push({ t: LK(['ans', q]).t0, type: 'chime' });
  for (let k = 0; k < 5; k++) ev.push({ t: T0(['base', k]) + .6, type: 'drop', i: k });
  return ev.filter(e => e.t >= FROM).map(e => ({ ...e, t: e.t - FROM })).sort((a, b) => a.t - b.t);
})();
window.render(0); window.READY = true;
