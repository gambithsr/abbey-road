// The cutscene of the Seer in The Seers Vision, see seer-cuts.js: six lands, six stones, one eye, and somebody who is very pleased with all of it.
(function (root) {
  const K = Moves.kit, C = root.SeerCuts.kit, { PI, at, mix, out, into, bump, R, range, alpha, r, light, poly, line, glow, disc, ring, shards, wave, flash, heart, greatEye } = K, TAU = 2 * PI;
  const { all, fade, pic, bars, shaken, word, petals } = C, list = root.Hearts.list, LANDS = ['capital', 'temple', 'circus', 'skycity', 'yamatonight', 'aquaria'], RED = ['#7a1024', '#c8203a', '#ff8a9a'];
  root.SeerCuts.DUR.seer = 8.8;
  const T = root.SeerCuts.TIMES.seer = { beats: [.5, .98, 1.42, 1.82, 2.18, 2.5], ring: 2.95, eye: 4.3, white: 5.6, nice: 6.35, one: 7.6 };
  let g; const S = 'seerBoss', spin = (u, i, x, y, rx, ry, v) => { const a = i / 6 * TAU - PI / 2 + u * v; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, Math.sin(a)]; };
  const thorn = (x, y, h, lean, w) => { if (h <= 1) return; poly('#1c0a1c', [[x - w / 2 - 2, y + 1], [x + w / 2 + 2, y + 1], [x + lean, y - h - 4]]); poly(RED[0], [[x - w / 2, y], [x + w / 2, y], [x + lean, y - h]]); poly(RED[1], [[x - w / 2, y], [x + w * .1, y], [x + lean, y - h]]); line(RED[2], x - w * .25, y - 3, x + lean * .8, y - h * .8, 1); };
  const crown = (x, y, n, q, u) => { const m = Math.ceil(72 * q); range(m, i => { const a = -PI / 2 + i / 72 * TAU, X = x + Math.cos(a) * n, Y = y + Math.sin(a) * n; r(RED[0], X - 3, Y - 3, 7, 7); r(RED[1], X - 2, Y - 2, 4, 4); if (i % 4 === 0) { const b = a + (i % 8 ? .5 : -.5), l = 15 + 4 * Math.sin(u * 4 + i); line(RED[0], X, Y, X + Math.cos(b) * l, Y + Math.sin(b) * l, 4); line(RED[2], X, Y, X + Math.cos(b) * (l - 2), Y + Math.sin(b) * (l - 2), 1); } }); };

  function seer(u) {
    if (u < T.ring) { // one heartbeat for every land, and after it one light less
      const n = T.beats.filter(b => u >= b).length, i = n - 1, v = n ? u - T.beats[i] : 0, left = n < 6 ? (T.beats[n] || T.ring) - T.beats[Math.max(0, i)] : T.ring - T.beats[5]; all('#05020a');
      if (n) { const { cols } = list[i], lit = 1 - at(v, left * .3, left), z = 1.06 + .3 * v; shaken(5 * (1 - at(v, 0, .2)), u, () => {
        g.save(); g.translate(200, 112); g.scale(z, z); g.translate(-200, -112); alpha(lit); g.drawImage(Scenes.get(LANDS[i]).c, 0, 0); alpha(lit * .35); all(cols[0]); alpha(1); g.restore();
        light(() => glow(cols[1], 200, 92, 220 * lit + 40, .75 * lit)); range(2, k => wave(k ? '#fff' : cols[1], 200, 92, at(v, .02 + k * .07, .4 + k * .07), 210 - k * 60, 4)); heart(200, 92, 30 + 9 * (1 - out(at(v, 0, .25))), cols, 1 - at(v, 0, .3)); // the stone in the middle of it
        alpha(1); for (const s of [-1, 1]) { const q = out(at(v, .04, .2)); range(4, k => { const y = 74 + k * 12; line('#05020a', 200 + s * 260, y + 40, 200 + s * mix(150, 38 + Math.abs(k - 1.5) * 4, q), y, 15); line(RED[1], 200 + s * mix(150, 38 + Math.abs(k - 1.5) * 4, q) + s * 8, y, 200 + s * mix(150, 34 + Math.abs(k - 1.5) * 4, q), y, 3); }); } // two hands close around it
      }); flash(at(v, 0, .16), cols[2], .85); }
      range(n - 1, k => heart(135 + k * 26, 190, 6, list[k].cols, Math.max(0, Math.sin(u * 7 - k)))); fade('#000', 1 - at(u, 0, .4)); fade('#000', into(at(u, T.ring - .16, T.ring)));
    } else if (u < T.eye) { // nothing around him. The six hearts find one beat
      const v = u - T.ring, q = at(v, 0, T.eye - T.ring), k = 1 + .08 * v, rad = mix(170, 74, out(at(v, 0, .8))), b = Math.max(0, Math.sin(u * 13)); all('#05020a'); light(() => { glow('#c8203a', 200, 104, 190, .3 + .35 * q); list.forEach(({ cols }, i) => { const [x, y] = spin(v * (1 + v), i, 200, 100, rad, rad, 1.3); glow(cols[1], x, y, 70, .5); }); });
      crown(200, 100, 92, out(at(v, .25, 1.05)), u); pic(Art.tint(S, '#c8203a'), 202, 200, k * 1.25); pic(Art.tint(S, '#0a0410'), 200, 200, k * 1.25); light(() => { alpha(.9 * at(v, .5, .6)); r('#ff4a6a', 200 - 6 * k, 200 - 82 * k * 1.25, 4, 3); }); alpha(1);
      list.forEach(({ cols }, i) => { const [x, y] = spin(v * (1 + v), i, 200, 100, rad, rad, 1.3); line(cols[1], x, y, 200, 110, 1); heart(x, y, 11, cols, b); }); if (q > .8) flash(1 - at(v, 1.1, T.eye - T.ring), '#fff', .9); fade('#fff', into(at(u, T.eye - .22, T.eye)));
    } else if (u < T.white) { // left. Right. And then it has found whoever is watching
      const v = u - T.eye, o = out(at(v, .04, .2)) * (1 - bump(at(v, .5, .62))), look = v < .36 ? mix(0, -92, out(at(v, .2, .28))) : v < .56 ? mix(-92, 92, out(at(v, .36, .44))) : mix(92, 0, out(at(v, .57, .66))), z = 1 + 9 * into(at(v, .82, T.white - T.eye)); all('#12040c');
      range(22, i => { const a = i / 22 * TAU + u * .2; alpha(.5); poly(i % 2 ? '#2c0814' : '#1c050e', [[200, 112], [200 + Math.cos(a - .15) * 420, 112 + Math.sin(a - .15) * 420], [200 + Math.cos(a + .15) * 420, 112 + Math.sin(a + .15) * 420]]); }); alpha(1);
      shaken(v > .6 ? 2 + 4 * at(v, .6, 1.2) : 0, u, () => { g.save(); g.translate(200, 112); g.scale(z, z); g.translate(-200, -112); greatEye(200, 112, 186, o, look, u); g.restore(); if (v > .6 && z < 2) list.forEach(({ cols }, i) => { const [x, y] = spin(u, i, 200, 112, 168, 92, .8); heart(x, y, 9, cols, Math.max(0, Math.sin(u * 13))); }); });
      flash(at(v, 0, .16), '#fff', 1); flash(at(v, .58, .74), '#ff8aa4', .7); fade('#fff', into(at(u, T.white - .14, T.white)));
    } else { // what is and is not, and in the middle of it the only one who has ever looked up from the page
      const v = u - T.white, one = u - T.one, up = out(at(v, 0, .5)), join = into(at(one, 0, .62)), b = Math.max(0, Math.sin(u * 11)); shaken(4 * (1 - at(v, .2, .6)) * (v > .2) + (one > 0 ? 3 : 0), u, () => {
        ['#ffffff', '#fdf4fa', '#f8e6f0', '#f2d4e4', '#eac0d6'].forEach((c, i) => r(c, -8, -8 + i * 32, 416, 33)); light(() => range(20, i => { const a = i / 20 * TAU + u * .12; alpha(.14); poly(i % 2 ? '#ff7a9a' : '#ffd0dc', [[200, 96], [200 + Math.cos(a - .08) * 430, 96 + Math.sin(a - .08) * 430], [200 + Math.cos(a + .08) * 430, 96 + Math.sin(a + .08) * 430]]); })); alpha(1);
        for (let y = 150, k = 0; y < 233; k++) { const h = 5 + k * 2.8, w = 24 + k * 9.5; for (let j = -10; j < 11; j++) r((j + k) % 2 ? '#241028' : '#fbf6fd', 200 + j * w - w / 2, y, w + 1, h + 1); y += h; }
        range(16, i => { const s = i % 2 ? 1 : -1, d = 60 + (i >> 1) * 24, q = out(at(v, .22 + (i >> 1) * .035, .42 + (i >> 1) * .035)); thorn(200 + s * d, 206 + (i % 3) * 7, (60 + 74 * R(i, 4)) * q, s * (10 + 14 * R(i, 5)), 17); });
        crown(200, 92, 84 + 2 * b, 1, u); light(() => glow('#ff5a7a', 200, 92, 120, .5)); const y = 205 - 16 * up - 3 * Math.sin(u * 2.4), z = 1.36; list.forEach(({ cols }, i) => { const [x, Y, far] = spin(u, i, 200, 104, 112 * (1 - join), 34 * (1 - join), 1.5); if (far < 0) heart(x, mix(Y, 34, join), 11, cols, b); });
        pic(Art.tint(S, '#ff9ab0'), 203, y + 1, z * 1.02); pic(Art.get(S), 200, y, z); list.forEach(({ cols }, i) => { const [x, Y, far] = spin(u, i, 200, 104, 112 * (1 - join), 34 * (1 - join), 1.5); if (far >= 0) heart(x, mix(Y, 34, join), 11, cols, b); }); petals(u, 18, 2);
        if (join >= 1) { const q = one - .62; light(() => { glow('#fff', 200, 34, 260 * out(at(q, 0, .3)), 1); range(18, i => { const a = i / 18 * TAU + u; alpha(.35); poly(list[i % 6].cols[1], [[200, 34], [200 + Math.cos(a - .05) * 460, 34 + Math.sin(a - .05) * 460], [200 + Math.cos(a + .05) * 460, 34 + Math.sin(a + .05) * 460]]); }); }); alpha(1); heart(200, 34, 22 + 40 * at(q, 0, .5), ['#e8b0c8', '#ffffff', '#ffffff'], b); range(3, i => wave(list[i * 2].cols[1], 200, 34, at(q, i * .06, .5 + i * .06), 330, 5)); }
      }); { const q = out(at(u, T.nice - .1, T.nice + .12)); alpha(.86 * q); r('#2a0410', 200 - 208 * q, 154, 416 * q, 47); alpha(q); r('#e0304a', 200 - 208 * q, 154, 416 * q, 2); r('#e0304a', 200 - 208 * q, 199, 416 * q, 2); alpha(1); } word('HOW NICE!', 200, 178, 6, u - T.nice, ['#7a1024', '#ffffff', '#ffe0e8'], .06); flash(at(v, 0, .3), '#fff', 1); fade('#fff', into(at(u, T.one + .72, root.SeerCuts.DUR.seer)));
    }
    bars(u);
  }
  root.SeerCuts.SCENES.seer = (u, f) => { g = C.ctx(); seer(u, f); };
})(globalThis);
