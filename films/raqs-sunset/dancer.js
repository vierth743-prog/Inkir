// The dancer: one black silhouette in local metres (y up, feet at 0), front view; `yaw` turns her (the upper body narrows toward profile,
// the skirt stays round). Hand-keyed poses are blended in film.js; this file only draws a pose. The veil is chiffon: drawn at partial alpha.
window.DANCER = (function () {
  const lerp = (a, b, u) => a + (b - a) * u;
  // P: hx hip shift, ht hip tilt, tl torso lean, hd head tilt, aL/aR [shoulder from straight down (outward +), elbow bend (+ = keeps turning up)],
  //    wr wrist curl, sk skirt flare 0..1, sw skirt swing (m), yaw, hair (sideways fling, m), fr fringe swing, lift (whole body rise, m)
  function joints(P) {
    const cy = Math.max(.4, Math.abs(Math.cos(P.yaw || 0))), lift = P.lift || 0;
    const hip = [P.hx || 0, .98 + lift], tl = P.tl || 0;
    const up = (d, a) => [Math.sin(a) * d, Math.cos(a) * d];             // a vector of length d, tilted a from vertical
    const chest = [hip[0] + up(.36, tl)[0] - (P.hx || 0) * .55, hip[1] + up(.36, tl)[1]];
    const sh = .19 * cy, sL = [chest[0] - sh, chest[1] + .07], sR = [chest[0] + sh, chest[1] + .07];
    const neck = [chest[0] + up(.16, tl * 1.3)[0], chest[1] + .16];
    const head = [neck[0] + Math.sin(P.hd || 0) * .1, neck[1] + .1];
    const arm = (s, A, side) => {
      const a1 = A[0], a2 = A[0] + A[1];
      const e = [s[0] + side * Math.sin(a1) * .29 * cy, s[1] - Math.cos(a1) * .29];
      const h = [e[0] + side * Math.sin(a2) * .26 * cy, e[1] - Math.cos(a2) * .26];
      const f = [h[0] + side * Math.sin(a2 + (P.wr || .5)) * .09 * cy, h[1] - Math.cos(a2 + (P.wr || .5)) * .09];
      return { s, e, h, f };
    };
    return { cy, hip, chest, sL, sR, neck, head, L: arm(sL, P.aL, -1), R: arm(sR, P.aR, 1) };
  }
  function limb(ctx, a, b, w0, w1) {   // a tapered limb as a filled quad with round ends
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, nx = -dy / d, ny = dx / d;
    ctx.moveTo(a[0] + nx * w0, a[1] + ny * w0); ctx.lineTo(b[0] + nx * w1, b[1] + ny * w1); ctx.lineTo(b[0] - nx * w1, b[1] - ny * w1); ctx.lineTo(a[0] - nx * w0, a[1] - ny * w0); ctx.closePath();
    ctx.fill(); ctx.beginPath(); ctx.arc(a[0], a[1], w0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(b[0], b[1], w1, 0, Math.PI * 2);   // separate fills: no winding holes
  }
  function body(ctx, P, t) {
    const J = joints(P), { cy, hip, chest, neck, head } = J, ht = P.ht || 0, sk = P.sk || 0, sw = P.sw || 0;
    const part = fn => { ctx.beginPath(); fn(); ctx.fill(); };   // every part is filled on its own: overlaps stay solid black
    const hw = .2 * Math.max(cy, .7), ww = .105 * Math.max(cy, .6), hl = [hip[0] - hw, hip[1] - Math.sin(ht) * hw], hr = [hip[0] + hw, hip[1] + Math.sin(ht) * hw];
    const wy = hip[1] + .17, wx = lerp(hip[0], chest[0], .5), by = chest[1] - .02, bw = .15 * Math.max(cy, .6);
    // torso: shoulders → bust → narrow waist → hips (the hips tilt with ht)
    part(() => { ctx.moveTo(neck[0] - .04, neck[1] - .03); ctx.quadraticCurveTo(J.sL[0] + .03, J.sL[1] + .02, J.sL[0], J.sL[1] - .01);
      ctx.quadraticCurveTo(J.sL[0] - .01, by + .04, wx - bw, by); ctx.quadraticCurveTo(wx - ww - .01, wy + .08, wx - ww, wy);
      ctx.quadraticCurveTo(hl[0] - .02, lerp(wy, hl[1], .6), hl[0], hl[1]); ctx.lineTo(hr[0], hr[1]);
      ctx.quadraticCurveTo(hr[0] + .02, lerp(wy, hr[1], .6), wx + ww, wy); ctx.quadraticCurveTo(wx + ww + .01, wy + .08, wx + bw, by);
      ctx.quadraticCurveTo(J.sR[0] + .01, by + .04, J.sR[0], J.sR[1] - .01); ctx.quadraticCurveTo(J.sR[0] - .03, J.sR[1] + .02, neck[0] + .04, neck[1] - .03); ctx.closePath(); });
    part(() => limb(ctx, [chest[0], chest[1] + .02], [neck[0], neck[1] + .01], .037, .031));
    // long hair: a mass behind the head falling to the shoulder blades; it flings sideways on turns
    const hs = P.hair || 0, tip = [head[0] + hs * 1.8, head[1] - .05 - .22 * (1 - Math.min(1, Math.abs(hs) * 5))];
    part(() => ctx.ellipse(head[0] + .02, head[1] + .02, .085, .07, 0, 0, Math.PI * 2));   // the bun behind the head
    if (Math.abs(hs) > .02) part(() => { ctx.moveTo(head[0], head[1] + .05); ctx.quadraticCurveTo(head[0] + hs * .8, head[1] + .02, tip[0], tip[1] + .03);
      ctx.lineTo(tip[0], tip[1] - .03); ctx.quadraticCurveTo(head[0] + hs * .8, head[1] - .06, head[0], head[1] - .02); ctx.closePath(); });
    part(() => ctx.ellipse(head[0], head[1], .072, .095, P.hd || 0, 0, Math.PI * 2));
    // arms: upper arm, forearm, hand (each its own fill; round joints)
    for (const A of [J.L, J.R]) { part(() => limb(ctx, A.s, A.e, .036, .03)); part(() => limb(ctx, A.e, A.h, .029, .02)); part(() => limb(ctx, A.h, A.f, .02, .007)); }
    // skirt: from the hips to the hem (into the water); the hem flares and swings
    const n = 18, hwid = .3 + .5 * sk, hemY = -.04 + .25 * sk * sk, cx = hip[0] + sw;
    part(() => { ctx.moveTo(hl[0] + .01, hl[1] - .02);
      ctx.quadraticCurveTo(lerp(hl[0], cx - hwid, .4) - .03, lerp(hl[1], hemY, .55), cx - hwid, hemY);
      for (let k = 1; k <= n; k++) { const u = k / n, x = cx - hwid + 2 * hwid * u, y = hemY + Math.sin(u * 9 + t * 7 + sw * 12) * (.015 + .05 * sk) - Math.sin(Math.PI * u) * .04 * sk; ctx.lineTo(x, y); }
      ctx.quadraticCurveTo(lerp(hr[0], cx + hwid, .4) + .03, lerp(hr[1], hemY, .55), hr[0] - .01, hr[1] - .02); ctx.closePath(); });
    // hip scarf with a tassel fringe that swings
    const fr = P.fr || 0;
    part(() => { ctx.moveTo(hl[0] - .02, hl[1] + .02); ctx.lineTo(hr[0] + .02, hr[1] + .02); ctx.lineTo(hr[0] + .01, hr[1] - .05); ctx.quadraticCurveTo(hip[0], hip[1] - .12, hl[0] - .01, hl[1] - .05); ctx.closePath(); });
    for (let k = 1; k < 14; k++) { const u = k / 14, x = lerp(hl[0] - .01, hr[0] + .01, u), y = lerp(hl[1], hr[1], u) - .04 - Math.sin(Math.PI * u) * .06;
      const L = .07 + .03 * Math.sin(k * 2.3), a = fr * 1.2 + Math.sin(k * 1.7) * .1 + sk * (u - .5) * 2.4;
      part(() => { ctx.moveTo(x - .013, y + .01); ctx.lineTo(x + .013, y + .01); ctx.lineTo(x + Math.sin(a) * L, y - Math.cos(a) * L); ctx.closePath(); }); }
    return J;
  }
  // the veil. held: a sheet between the two hands, billowing; trail: a ribbon streaming from one hand; free: flying in the air
  function veil(ctx, J, V, t) {
    if (!V) return;
    ctx.save(); ctx.globalAlpha = V.alpha ?? .55; ctx.beginPath();
    if (V.mode === 'held') {
      const a = J.L.f, b = J.R.f, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, span = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const bl = V.billow ?? .6, wv = Math.sin(t * 3.1) * .06, up = .18 + .25 * bl + wv, sag = .5 + .6 * bl - span * .25;
      ctx.moveTo(a[0], a[1]);
      ctx.bezierCurveTo(a[0] - .15, a[1] + up, b[0] + .15, b[1] + up + wv, b[0], b[1]);
      ctx.bezierCurveTo(b[0] + .2 + wv, my - sag * .6, mx + .3, my - sag, mx, my - sag * (1 + wv));
      ctx.bezierCurveTo(mx - .3, my - sag, a[0] - .2 - wv, my - sag * .6, a[0], a[1]);
    } else if (V.mode === 'trail') {
      const h = (V.hand === 'L' ? J.L : J.R).f, dir = V.dir || 1, L = V.len || 1.3, n = 14, top = [], bot = [];
      for (let k = 0; k <= n; k++) { const u = k / n, x = h[0] + dir * L * u, w = Math.sin(u * 7 - t * 9) * .08 * u, y = h[1] - .05 * u + w + (V.droop || 0) * u * u;
        top.push([x, y + .03 + .16 * u]); bot.push([x, y - .03 - .16 * u + Math.sin(u * 5 - t * 7) * .04 * u]); }
      ctx.moveTo(top[0][0], top[0][1]); top.forEach(p => ctx.lineTo(p[0], p[1])); bot.reverse().forEach(p => ctx.lineTo(p[0], p[1]));
    } else if (V.mode === 'free') {
      const [x, y] = V.c, r = V.r || .6, rot = V.rot || 0, n = 16;
      for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, rr = r * (1 + .18 * Math.sin(a * 3 + (V.ph || 0))) , px = x + Math.cos(a + rot) * rr * 1.4, py = y + Math.sin(a + rot) * rr * .45;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function draw(ctx, P, t) { const J = body(ctx, P, t); veil(ctx, J, P.veil, t); return J; }
  return { draw, joints };
})();
