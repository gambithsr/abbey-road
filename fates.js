// Fates will: the second gacha. The Will stands above the clouds and pulls down stars on red threads; every star is a piece of equipment.
// This file only draws (400 x 225, with the shapes of moves.js). Which pieces come down is decided in story.js, the page around it is in ui.js.
(function (root) {
  const K = Moves.kit, { PI, at, mix, out, into, bump, R, range, alpha, r, light, poly, line, glow, ring, star, spark, shards, wave, flash } = K;
  const COL = ['#c3c8d0', '#79d886', '#66acff', '#bb86ff', '#ffc75a', '#ff4256', '#7fb4ff', '#4aa0ff', '#c070ff', '#ff4a64', '#fff6dc'], DEEP = ['#4a4f59', '#1f5c36', '#1d3f86', '#452383', '#8a5210', '#7a0a20', '#5b2fb0', '#174a9c', '#5a1c9c', '#8c0c28', '#7a6aa8']; // by stars, the last five are EX 1 to 5
  // seconds of a pull: the ticket turns into thread, the threads fly up, the stars come down and take on one colour after the other
  const T = { ticket: .55, tie: 1.35, drop: 2.05, step: .3 }, CUT = root.FateCuts, cutAt = best => T.drop + best * T.step, showAt = best => cutAt(best) + (CUT.DUR[best] || 0), endAt = best => showAt(best) + (best > 9 ? 3.2 : best > 8 ? 2.6 : best > 6 ? 1.8 : best > 5 ? 1.5 : best > 4 ? 1.1 : .75);
  // EX 1 star: gambit's gradient, from top to bottom, and slanted pixel letters for "EX"
  const RAMP = [[46, 211, 219], [74, 183, 233], [119, 146, 239], [167, 109, 247], [207, 75, 254]], ramp = q => { const i = Math.min(3, q * 4 | 0), k = q * 4 - i; return `rgb(${RAMP[i].map((v, j) => Math.round(mix(v, RAMP[i + 1][j], k))).join()})`; };
  const seal = (x, y, n) => { n = Math.round(n); for (let i = -n; i <= n; i++) { const w = Math.round(Math.sqrt(n * n - i * i)); r(ramp((i + n) / (2 * n || 1)), Math.round(x) - w, Math.round(y) + i, 2 * w, 1); } };
  const LETTERS = ['####.#..#', '#....#..#', '###...##.', '#....#..#', '####.#..#'], letters = (x, y, z) => { for (const [col, d] of [['#160c24', 1], ['#fff', 0]]) LETTERS.forEach((l, j) => [...l].forEach((c, i) => { const X = x + (i + (4 - j) * .4) * z, Y = y + j * z; if (c === '#') d ? r(col, X - 1, Y - 1, z + 2, z + 2) : r(col, X, Y, z, z); })); };
  const WX = 200, FEET = 172; // where The Will stands
  let g, still = null;

  function sky() {
    const c = Art.canvas(400, 225), old = g; Moves.paint(g = c.getContext('2d'), { t: 0, E: null, move: { dur: 1, draw() {
      const N = ['#050512', '#080a1e', '#0c102c', '#12163c', '#1b1c4c', '#29225a', '#3c2964', '#55326a']; N.forEach((q, i) => { r(q, 0, i * 22, 400, i === 7 ? 90 : 23); if (i) for (let x = i % 2; x < 400; x += 2) r(N[i - 1], x, i * 22, 1, 1); });
      range(60, i => { const x = R(i, 1) * 440 - 20, y = 96 - x * .16 + (R(i, 2) - .5) * 46; glow(['#4a3fa0', '#7a3f8c', '#2f5aa0'][i % 3], x, y, 14 + R(i, 3) * 30, .16); }); // the milky way
      range(330, i => { const band = i % 3, x = R(i, 4) * 400, y = band ? 96 - x * .16 + (R(i, 5) - .5) * 62 : R(i, 5) * 165; alpha(.35 + .65 * R(i, 6)); r(['#fff', '#cfe3ff', '#ffe9c8', '#d8c4ff'][i % 4], x, y, 1, 1); }); alpha(1);
      for (const [n, dx] of [[64, 0], [96, .4], [130, .9]]) { alpha(.2); ring('#c8203a', WX, 78, n * 1.5, n * .8, 1); alpha(.55); range(12, i => { const a = i * PI / 6 + dx; r('#ff8a9a', WX + Math.cos(a) * n * 1.5, 78 + Math.sin(a) * n * .8, 2, 2); }); } alpha(1); // the paths that the stars should have taken
    } } }, 'draw'); g = old; return c;
  }
  const cloud = (col, x, y, n, seed) => range(9, i => { const k = (i - 4) / 4, h = n * (.55 + .5 * R(i, seed)) * (1 - k * k * .7), X = x + k * n * 2.1; for (let j = 0; j < h; j += 2) { const w = Math.sqrt(1 - (j / h) ** 2) * n * .62; r(col, X - w, y - j, 2 * w, 2); } });
  function clouds(t, front) { // a floor of clouds; the front half hides The Will's feet
    const rows = front ? [['#8f7fb8', 186, 24, 9, 5], ['#c3b6de', 200, 28, 14, 6], ['#efe6fa', 219, 32, 20, 7]] : [['#3f3468', 164, 18, 4, 1], ['#5e4d8c', 176, 22, 6, 2]];
    for (const [col, y, n, v, s] of rows) { range(8, i => { const x = ((i * 66 + R(i, s) * 40 + t * v) % 528) - 64; cloud(col, x, y + (R(i, s + 9) - .5) * 6, n, s * 10 + i); }); r(col, 0, y, 400, 225 - y); }
  }
  // the stars that hang in the sky, waiting. Those that a pull has caught are drawn by `falling`
  const HANG = Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1, k = i >> 1; return [WX + s * (26 + k * 22 + R(i, 1) * 12), 24 + R(i, 2) * 44 + k * 5, 3.5 + R(i, 3) * 2.5]; });
  const small = (x, y, n, t, i) => { const k = .7 + .3 * Math.sin(t * 2.4 + i * 1.7); light(() => glow('#a8c4ff', x, y, n * 3.4 * k, .5)); star('#1a1438', x, y, n + 1.5, 0, 4, .36); star('#eaf2ff', x, y, n, 0, 4, .34); if (k > .93) spark('#fff', x, y, 3); };
  // a red thread, slack or taut
  function thread(x1, y1, x2, y2, slack, t, q = 1, a = 1) { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2); alpha(a); range(Math.floor(n * q) + 1, i => { const k = i / n, x = mix(x1, x2, k) + Math.sin(k * 7 + t * 2.2) * slack * bump(k) * .4, y = mix(y1, y2, k) + bump(k) * slack; r('#5a0a1c', x, y + 1, 2, 1); r(i % 9 ? '#e0304a' : '#ff9aa8', x, y, 1.6, 1); }); alpha(1); }

  function will(x, t, lift, wings) { // wings: 0 none, 1 black, 2 one white with eyes
    const s = Art.get('willBoss'), y = FEET + Math.sin(t * 1.3) * 2.5 - lift * 7; light(() => { glow('#c8203a', x, y - 62, 86 + 14 * lift, .22 + .2 * lift); glow('#ffffff', x, y - 70, 54, .14 + .16 * lift); });
    if (wings[0] > 0) { const w = Art.get(wings[1] > 1 ? 'will3back' : 'will2back'), q = out(wings[0]); alpha(q); g.drawImage(w, Math.round(x - w.width / 2 * q), Math.round(y - 140 + 18 * (1 - q)), Math.round(w.width * q), w.height); alpha(1); }
    g.drawImage(s, Math.round(x - 60), Math.round(y - 112)); return [x + 26, y - 92]; // the tip of the staff
  }
  // one caught star, the i-th of n. A gear box is only shown after the scene of the best one (fate-cuts.js). It grows on its way down; its colour climbs from one star to its own
  const colourAt = (t, stars) => Math.max(0, Math.min(stars - 1, Math.floor((t - T.drop) / T.step)));
  function falling(t, p, i, x0, y0, x1, y1, big, icon, gap, best) {
    const late = i * gap, d = out(at(t, T.tie + late, T.drop + late)), x = mix(x0, x1, d), y = mix(y0, y1, into(d) * .4 + d * .6), n = mix(5, big, d), k = colourAt(t, p.stars), col = COL[k], hit = showAt(p.stars > 7 ? best : p.stars), since = (t - T.drop) % T.step / T.step, beat = t > T.drop && t < hit ? 1 - since : 0;
    if (t < T.drop) light(() => range(16, j => { const q = Math.max(0, d - j * .022); alpha((1 - j / 16) * .6 * bump(d)); r(j % 3 ? '#cfe3ff' : '#fff', mix(x0, x1, q) + (R(j, i) - .5) * n, mix(y0, y1, into(q) * .4 + q * .6) - 2, 3, 3); }));
    if (t < hit) { const z = n * (1 + .28 * beat) + (t > hit - .12 ? 3 : 0), a = Math.sin(t * 3 + i) * .12; light(() => glow(col, x, y, z * 3, .65 + .3 * beat)); star('#160c24', x, y, z + 2, a, 5, .5); star(col, x, y, z, a, 5, .5); star('#ffffff', x - z * .08, y - z * .1, z * .48, a, 5, .5); if (beat > .2) { alpha(beat); ring(col, x, y, z * (2.6 - beat), z * (2.6 - beat), 2); alpha(1); } return; }
    const ex = p.stars > 6, u = t - hit, f = Math.min(1, u / .22), z = big * (1.15 + .25 * bump(f)); light(() => glow(col, x, y, big * 3.4, .7 + .15 * Math.sin(t * 4 + i))); // the piece itself, on a seal of its colour
    light(() => { alpha(.5); range(p.stars * 2, j => { const a = j * PI / p.stars + t * .35, q = big * (1.7 + (j % 2) * (.3 + p.stars * .1)); line(ex ? ramp(j / (p.stars * 2)) : col, x + Math.cos(a) * big, y + Math.sin(a) * big, x + Math.cos(a) * q, y + Math.sin(a) * q, 2); }); });
    K.disc('#160c24', x, y, z + (p.stars > 7 ? 5 : 2)); if (p.stars > 7) K.disc(col, x, y, z + 3); if (p.stars > 10) range(72, j => { const a = j / 72 * 2 * PI; for (const n of [1, 3]) r(CUT.hue(j / 72 + t * .4, 60), x + Math.cos(a) * (z + n) - 1, y + Math.sin(a) * (z + n) - 1, 3, 3); }); K.disc(DEEP[k], x, y, z); if (ex) seal(x, y, z * .94); else K.disc(col, x, y - 1, z * .84); K.disc('#fff', x - z * .2, y - z * .28, z * .4); const w = icon.width * (big > 20 ? 2 : 1); g.drawImage(icon, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    if (ex) { const q = big > 20 ? 2 : 1; const n = p.stars - 6, X = x - 3.5 * q * (n - 1), Y = y + z + (n > 1 ? 8 : 5); letters(X - 11 * q, Y - 2.5 * q, q); range(n, j => { star('#160c24', X + (6 + 7 * j) * q, Y, 3.5 * q + 1, 0, 5, .5); star('#fff', X + (6 + 7 * j) * q, Y, 3.5 * q - .5, 0, 5, .5); }); } else range(p.stars, j => { const X = x + (j - (p.stars - 1) / 2) * (big > 20 ? 11 : 6); star('#160c24', X, y + z + 5, big > 20 ? 7 : 4, 0, 5, .5); star(COL[k], X, y + z + 5, big > 20 ? 5 : 3, 0, 5, .5); });
    shards(ex ? ['#2ed3db', '#fff', '#cf4bfe', col] : [col, '#fff', DEEP[k]], x, y, at(u, 0, .9), big > 20 ? 14 + p.stars * 7 : 6 + p.stars * 2, big * (big > 20 ? 4 : 2.6), i, 20);
  }
  // f: null while waiting, otherwise { list: pieces, icons: their pictures, x: where the middle of the stars is }
  function scene(t, f, calm) {
    g.drawImage(still, 0, 0); range(26, i => { alpha(.3 + .7 * Math.abs(Math.sin(t * (.6 + R(i)) + i))); spark(i % 3 ? '#fff' : '#ffd8e0', R(i, 7) * 400, R(i, 8) * 130, 1 + i % 2); }); alpha(1);
    const list = f?.list || [], best = f ? Math.max(...list.map(p => p.stars)) : 0, show = f ? showAt(best) : 0, side = f && list.length < 2 ? 1 : 0, X = f ? mix(WX, f.x - side * 46, out(at(t, 0, .5))) : WX, SX = f ? f.x + side * 44 : 0,  held = f ? at(t, T.tie - .15, T.tie) * (1 - at(t, T.drop, T.drop + .3)) : 0, quake = f && !calm ? (t > T.tie && t < T.drop ? 1.5 : best > 4 && t > show && t < show + .4 ? 3 : 0) : 0;
    g.save(); g.translate(Math.round(Math.sin(t * 71) * quake), Math.round(Math.cos(t * 57) * quake)); clouds(t);
    const wings = !f || best < 5 ? [0, 0] : [at(t, T.drop + (best - 1) * T.step, show + .25), best > 5 ? 2 : 1], ten = list.length > 1, lots = list.length > 10, gap = lots ? .35 / list.length : .035, dim = f ? at(t, T.drop - .2, T.drop + .2) : 0;
    const [hx, hy] = will(X, t, f ? held + .5 * bump(at(t, .1, T.tie)) : 0, wings);
    const place = i => HANG[(ten ? i : 4 + list[0].id % 5) % HANG.length];
    HANG.forEach(([x, y, n], i) => { if (!f || t < T.tie || !list.some((_, j) => place(j) === HANG[i])) small(X + x - WX, y + Math.sin(t * .9 + i) * 1.5, n, t, i); });
    if (!f) HANG.slice(0, 7).forEach(([x, y], i) => thread(hx, hy, x, y + Math.sin(t * .9 + i) * 1.5, 12 + 4 * Math.sin(t * .8 + i), t + i, 1, .5));
    clouds(t, true);
    if (dim) { alpha(.5 * dim); r('#070414', -4, -4, 408, 233); alpha(1); }
    if (f) {
      if (t < T.ticket) { const q = out(at(t, 0, T.ticket)), x = mix(X - 90, hx, q), y = mix(240, hy, q), c = root.Fate(), z = 1 - .5 * into(q); g.save(); g.translate(x, y); g.rotate(q * 9); g.drawImage(c, -27 * z, -17 * z, 54 * z, 34 * z); g.restore(); light(() => range(8, i => { alpha(.6 * q); r('#ff8a9a', x - 20 * q + R(i) * 20, y + R(i, 1) * 26, 2, 2); })); }
      const burst = at(t, T.ticket - .05, T.ticket + .45); shards(['#ff4256', '#fff', '#c8203a'], hx, hy, burst, 22, 44, 3, 0); wave('#ff8a9a', hx, hy, burst, 60);
      list.forEach((p, i) => {
        const [sx, sy] = place(i), x0 = X + sx - WX, up = out(at(t, T.ticket + i * gap * .8, T.tie - .2 + i * gap * .3)), row = i % (lots ? 10 : 5), x1 = lots ? f.x + (row - 4.5) * 38 : ten ? f.x + (row - 2) * 62 : SX, y1 = lots ? 44 + (i / 10 | 0) * 66 + (row % 2) * 6 : ten ? 62 + (i > 4 ? 78 : 0) + (row % 2) * 8 : 104, d = out(at(t, T.tie + i * gap, T.drop + i * gap));
        if (t > T.ticket && t < T.drop + .25) thread(hx, hy, mix(x0, x1, d), mix(sy, y1, into(d) * .4 + d * .6), 20 * (1 - at(t, T.tie - .25, T.tie)), t + i, up, 1 - at(t, T.drop, T.drop + .25));
        if (t >= T.tie) falling(t, p, i, x0, sy, x1, y1, lots ? 11 : ten ? 15 : 27, f.icons[i], gap, best); else if (up >= 1) { light(() => glow('#ff4256', x0, sy, 20, .8)); ring('#ff8a9a', x0, sy, 8, 8, 1); }
      });
      if (t > show) { flash(at(t, show, show + .35), COL[best - 1], best > 4 ? .85 : .5); if (!ten) wave(COL[best - 1], SX, 108, at(t, show, show + .8), 190, 4); if (best > 6 && !ten) { wave('#2ed3db', SX, 108, at(t, show + .12, show + .95), 230, 4); wave('#cf4bfe', SX, 108, at(t, show + .24, show + 1.1), 260, 4); } if (best > 5) light(() => range(18, i => { const q = (t * .5 + R(i)) % 1; alpha((1 - q) * at(t, show, show + .4)); r(i % 3 ? best > 6 ? ramp(q) : '#ff4256' : '#fff', R(i, 2) * 400, 225 - q * 230, 2, 5); })); }
    }
    if (CUT.DUR[best]) { if (!calm && t >= cutAt(best) && t < show) CUT.draw(g, best, t - cutAt(best), ten ? f.x : SX, 104); if (best > 8 && !calm) CUT.broken(g, t - show, best); }
    g.restore();
  }
  let calm = false; const move = { dur: Infinity, draw: (t, f) => scene(t, f, calm) };
  const paint = (ctx, t, f = null, quiet = false) => { still ||= sky(); g = ctx; g.imageSmoothingEnabled = false; calm = quiet; Moves.paint(ctx, { t, E: f, move }, 'draw'); };
  root.Fates = { T, COL, cutAt, showAt, endAt, paint };
})(globalThis);
