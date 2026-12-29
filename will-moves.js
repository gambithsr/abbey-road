// The moves of The Will as a playable character. How a move works is explained at the top of moves.js. The skill is the one from battle 100;
// `enhanced` belongs to the enhanced skill (`move` of the action in will.js).
(function (root) {
  const { PI, at, mix, out, into, bump, R, range, alpha, r, light, line, glow, ring, shards, wave, flash, pillar, goes, mid } = root.Moves.kit;
  const { decree, orb, eyeAt, pen, black, boom, RUBY } = root.Moves.willKit, GILT = '#ffe6a0', INK = '#1a0e1e';

  root.Moves.moves.will = {
    skill: root.Moves.foes['You will kneel'],
    ult: { hit: 1.5, dur: 2.5, dim: .72, // So be it: the moons rise around The Will, and it is so everywhere at once
      move: t => [0, -30 * out(at(t, .1, .7)) * (1 - at(t, 2.05, 2.45))],
      back(t, E) { const s = E.s, q = out(at(t, .15, .8)), f = 1 - at(t, 2, 2.4), y = s.c - 34; if (q <= 0 || f <= 0) return; light(() => glow('#ff4a5a', s.x, y, 110 * q, .55 * f)); alpha(f); range(3, i => { const n = (34 + i * 15) * q; range(44, k => { const a = k / 44 * 2 * PI + (i % 2 ? -1 : 1) * t * 1.5; r(k % 7 ? i === 1 ? '#e0304a' : GILT : '#fff', s.x + Math.cos(a) * n, y + Math.sin(a) * n, 3, 3); }); }); alpha(1); },
      draw(t, E) { const s = E.s, q = out(at(t, .3, 1)), y = s.c - 34, f = 1 - at(t, 2, 2.4), [mx, my] = mid(E); decree(E, t, .05);
        range(6, i => { const a = i * PI / 3 + t * 2.2, k = 58 * q; if (q > 0 && f > 0) orb(s.x + Math.cos(a) * k, y + Math.sin(a) * k * .8, 7, q * f); });
        if (t > .2 && t < 2.2) range(16, i => { const u = (t * .9 + R(i)) % 1; black(s.x + (R(i, 1) - .5) * 130, s.y - 130 + 130 * u, u * 5 + i, 6, bump(u) * f); });
        E.T.forEach((p, j) => { const a = .95 + j * .05, u = at(t, a, 1.5), v = at(t, 1.48 + j * .03, 2.15); if (u > 0 && u < 1) { alpha(u); ring('#e0304a', p.x, p.y, mix(60, 22, u), mix(18, 7, u), 2); ring(GILT, p.x, p.y - 90 * (1 - u), 20, 6, 2); alpha(1); } if (v > 0 && v < 1) pillar('#ff4a5a', p.x, p.y + 3, 74 * (1 - v * v), 1 - v, '#fff6e0'); shards([...RUBY, GILT, '#fff'], p.x, p.c, at(t, 1.5 + j * .03, 2.4), 30, 100, j, -30); });
        flash(at(t, 1.48, 1.8), '#ffe6d8', .85); range(3, i => wave(['#e0304a', GILT, '#fff'][i], mx, my, at(t, 1.5 + i * .09, 2.35), 240 - i * 50, 5)); } },
    enhanced: { hit: 2, dur: 3.2, dim: .5, // What is and is not: the side of The Will is, the other side is not
      move: t => [0, -26 * bump(at(t, .05, 2.95))],
      back(t) { const f = 1 - at(t, 2.2, 2.7), q = Math.min(1, out(at(t, .08, .6))); alpha(f); r('#0d0a13', 200 - 200 * q, 0, 200 * q, 225); r('#f4eef6', 200, 0, 200 * q, 225); alpha(f * at(t, .5, .9)); range(13, i => line('#4a4258', 100 + (i - 6) * 8, 134, 100 + (i - 6) * 26, 225, 1)); range(6, i => r('#4a4258', 0, 136 + i * i * 3.4, 200, 1)); alpha(1); },
      draw(t, E) { const [mx, my] = mid(E), X = 200, Y = 70, f = 1 - at(t, 2.2, 2.7), o = out(at(t, .55, .95));
        decree(E, t, .02); eyeAt(X, Y, 42, o * (t > 1.86 ? 1 : .92 + .08 * Math.sin(t * 18)), f);
        if (o > 0) { alpha(f); range(24, i => { const a = i / 24 * 2 * PI + t * .6, n = i % 3 ? 1.16 : 1.42; line(Math.cos(a) > 0 ? '#7a1024' : GILT, X + Math.cos(a) * 66 * o, Y + Math.sin(a) * 46 * o, X + Math.cos(a) * 66 * n * o, Y + Math.sin(a) * 46 * n * o, 3); }); alpha(1); }
        range(6, i => { const a = i * PI / 3 + t * .8, s = 1.15 + i * .1, u = at(t, s, s + .26), T = E.T[i % E.T.length]; if (t > .65 && u < 1) orb(mix(X + Math.cos(a) * 88 * o, T.x, into(u)), mix(Y + Math.sin(a) * 54 * o, T.c, into(u)), 8, at(t, .65, .85)); boom(T, t, s + .26, RUBY, 22, i); }); // one moon after the other falls
        E.T.forEach(p => { if (t > 1.45 && t < 2.02) { pen('#fff', [[p.x - 32, p.c - 32], [p.x + 32, p.c + 32]], at(t, 1.5, 1.7), 8); pen('#fff', [[p.x + 32, p.c - 32], [p.x - 32, p.c + 32]], at(t, 1.72, 1.92), 8); pen('#e0304a', [[p.x - 32, p.c - 32], [p.x + 32, p.c + 32]], at(t, 1.5, 1.7), 4); pen('#e0304a', [[p.x + 32, p.c - 32], [p.x - 32, p.c + 32]], at(t, 1.72, 1.92), 4); } }); // crossed out
        const u = at(t, 2, 2.75); if (u > 0 && u < 1) { pillar('#ff2a44', mx, my + 4, 220 * (1 - u * u), 1 - u, '#fff'); range(18, i => { const a = i * PI / 9 + .15, n = 280 * out(u); alpha(1 - u); line(i % 2 ? INK : '#fff', mx + Math.cos(a) * n * .3, my - 24 + Math.sin(a) * n * .3, mx + Math.cos(a) * n, my - 24 + Math.sin(a) * n, 4); }); alpha(1); }
        flash(at(t, 1.98, 2.35), '#fff', 1); E.T.forEach((p, j) => shards([...RUBY, '#fff', INK, GILT], p.x, p.c, at(t, 2.02 + j * .04, 3), 44, 140, j, -20)); range(5, i => wave(['#7a1024', '#fff', '#e0304a', INK, GILT][i], mx, my, at(t, 2.02 + i * .09, 3), 310 - i * 50, 6)); } },
  };
})(globalThis);
