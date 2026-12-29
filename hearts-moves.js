// The moves of the Seer as a playable character. How a move works is explained at the top of moves.js. Basic attack and skill are the ones from EX1 (ex-moves.js).
// His ultimate is the one from EX1 too, but with the six hearts of the story in place of the orbs. They fall afterwards, one for every hit (`each`).
(function (root) {
  const { PI, at, mix, out, into, bump, R, range, alpha, r, light, poly, line, glow, disc, ring, shards, wave, flash, pillar, mid } = root.Moves.kit, F = root.Moves.foes;
  const RED = ['#7a1024', '#c8203a', '#ff8a9a'];
  // one of the hearts: a stone cut like a heart, n wide to each side
  const heart = (x, y, n, [dark, main, lite], beat = 0) => {
    const k = n * (1 + .16 * beat), p = (c, l) => poly(c, l.map(([a, b]) => [x + a * k, y + b * k])); light(() => glow(main, x, y, k * 3.4, .55 + .3 * beat));
    p(dark, [[0, -.5], [.4, -1.05], [1, -1.05], [1.3, -.55], [1.25, .05], [0, 1.4], [-1.25, .05], [-1.3, -.55], [-1, -1.05], [-.4, -1.05]]); p(main, [[0, -.3], [.42, -.85], [.88, -.85], [1.08, -.45], [1, .05], [0, 1.12], [-1, .05], [-1.08, -.45], [-.88, -.85], [-.42, -.85]]);
    p(lite, [[-.85, -.75], [-.45, -.75], [-.2, -.35], [-.55, 0], [-.95, -.3]]); p(dark, [[.1, .25], [.85, .1], [0, 1]]); if (n > 5) r('#fff', x - k * .72, y - k * .68, Math.max(1, k * .22), Math.max(1, k * .22));
  };
  const place = (E, i, t, q = 1) => { const a = i * PI / 3 - PI / 2 + t * .9; return [E.s.x + Math.cos(a) * 58 * q, E.s.y - 58 + Math.sin(a) * 38 * q]; }, list = root.Hearts.list;
  function eye(x, y, W, o, look, t) { // the great eye: o is how far it is open
    const H = W * .38 * o; if (o <= 0) return; light(() => glow('#ff3a5a', x, y, W * 1.5, .5 * o));
    for (let d = -W; d <= W; d += 2) { const h = H * (1 - (d / W) ** 2); r(RED[0], x + d, y - h - 4, 2, h * 2 + 8); r('#f7f2fb', x + d, y - h, 2, h * 2); if (Math.abs(d) > W * .6) r('#e6c8d8', x + d, y - h, 2, h * 2); }
    if (o > .15) { const n = W * .29 * o, X = x + look; disc(RED[0], X, y, n); disc(RED[1], X, y, n - 3); range(24, i => { const a = i * PI / 12 + t; line(RED[2], X + Math.cos(a) * n * .5, y + Math.sin(a) * n * .5, X + Math.cos(a) * n * .85, y + Math.sin(a) * n * .85, 1); }); poly('#15111c', [[X, y - n * .8], [X + n * .3, y], [X, y + n * .8], [X - n * .3, y]]); r('#fff', X - n * .45, y - n * .5, 5, 5); }
    range(13, i => { const d = (i - 6) * W * .158, h = H * (1 - (d / W) ** 2); line(RED[1], x + d, y - h - 3, x + d * 1.16, y - h - 16 * o, 3); });
  }

  root.Moves.moves.seer = {
    basic: F['Crimson thorn'], skill: F['Crown of thorns'],
    ult: { hit: 1.75, dur: 2.7, dim: .8, move: t => [0, -20 * bump(at(t, 0, 2.5))], // As I have seen it: six hearts wake, one eye opens, and what it looks at has already happened
      back(t, E) { const f = at(t, .1, .5) * (1 - at(t, 2.3, 2.65)); light(() => { range(18, i => { const a = i / 18 * 2 * PI + t * .25; alpha(.09 * f); poly('#ff5a7a', [[200, 62], [200 + Math.cos(a - .06) * 420, 62 + Math.sin(a - .06) * 420], [200 + Math.cos(a + .06) * 420, 62 + Math.sin(a + .06) * 420]]); }); }); },
      draw(t, E) {
        const f = 1 - at(t, 2.35, 2.65), o = out(at(t, .85, 1.25)) * (1 - into(at(t, 2.2, 2.6))); eye(200, 62, 124, o, mix(40, -34, at(t, 1.25, 1.5)), t);
        list.forEach(({ cols }, i) => { const a = .08 + i * .11, q = out(at(t, a, a + .3)); if (q <= 0) return; const [x, y] = place(E, i, t, q), b = bump(at(t, a, a + .4)) + Math.max(0, Math.sin(t * 9)) * .6; alpha(f); if (t < .95) line(cols[1], E.s.x, E.s.c, x, y, 1); wave(cols[1], x, y, at(t, a + .1, a + .5), 34, 2); alpha(f); heart(x, y, 7, cols, b); alpha(1); });
        const u = at(t, 1.6, 1.78), g = 1 - at(t, 1.95, 2.25); if (u > 0 && g > 0) E.T.forEach((p, j) => { light(() => { alpha(.8 * g); poly('#ff4a6a', [[180, 62], [160, 62], [mix(160, p.x - 15, u), mix(62, p.y, u)], [mix(180, p.x + 15, u), mix(62, p.y, u)]]); alpha(g); poly('#fff', [[173, 62], [167, 62], [mix(167, p.x - 5, u), mix(62, p.y, u)], [mix(173, p.x + 5, u), mix(62, p.y, u)]]); }); alpha(1); });
        flash(at(t, 1.73, 2), '#ffd0dc', .85); E.T.forEach((p, j) => { shards([...RED, '#fff'], p.x, p.c, at(t, 1.75 + j * .03, 2.5), 24, 84, j); wave(RED[1], p.x, p.y, at(t, 1.75 + j * .03, 2.35), 90, 4); });
      },
      stars: true, // only the falling hearts play this one, not the look of the eye
      each: { hit: .3, dur: .85, draw(t, E) { const T = E.T[0], i = ((E.seed || 1) - 1) % 6, { cols } = list[i], q = into(at(t, 0, .3)), [x, y] = place(E, i, 0), X = mix(x, T.x, q), Y = mix(y - 20, T.c, q) - 46 * bump(q);
        if (q < 1) { range(7, j => { const u = Math.max(0, q - j * .05); alpha((1 - j / 7) * .6); disc(cols[1], mix(x, T.x, u), mix(y - 20, T.c, u) - 46 * bump(u), 7 - j * .8); }); alpha(1); heart(X, Y, 9, cols, 1); }
        const u = at(t, .29, .8); if (u > 0 && u < 1) { pillar(cols[1], T.x, T.y + 3, 34 * (1 - u), .8 * (1 - u), cols[2]); alpha(1 - u); ring(cols[2], T.x, T.c, 34 * out(u), 34 * out(u), 3); alpha(1); } flash(at(t, .29, .42), cols[2], .25); shards([...cols, '#fff'], T.x, T.c, at(t, .29, .85), 22, 72, i, 10); } } },
  };
  Object.assign(root.Moves.kit, { heart, greatEye: eye }); // for his cutscene
})(globalThis);
