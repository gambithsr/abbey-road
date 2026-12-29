// Sprites of the seven dungeons, one for each element: a small creature (Imp), a guard made of the dungeon itself (Warden) and the boss.
// The small ones share their build and get their colours and their crown from the element; the bosses are drawn one by one. Everybody faces right, see enemies-art.js.
(function (root) {
  const INK = '#1a0e1e', GOLD = '#e3b34c', LITE = '#ffe6a0', TAU = Math.PI * 2, range = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  // dark, middle, light, glow
  const PAL = {
    fire: ['#5a1a18', '#c8401c', '#ff9a2e', '#ffe98a'], ice: ['#2a4a78', '#5a98cc', '#a4d8f2', '#ffffff'], physical: ['#4a4048', '#857a80', '#beb2ae', '#ffcf7a'], light: ['#9a6a1c', '#e0ae44', '#fff0b4', '#ffffff'],
    wind: ['#1f5a48', '#3a9c78', '#8ae2b4', '#f0fff4'], spectral: ['#2c1a4c', '#6a43b0', '#b290ff', '#f2e8ff'], void: ['#200c30', '#561f78', '#b848c0', '#ff9af0'],
  };
  const poly = (p, c, pts) => { const ys = pts.map(q => q[1]); for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if (a[1] <= y !== b[1] <= y) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) p.r(c, Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1] - xs[i])), 1); } };
  const curve = (p, c, pts, w0, w1 = w0) => { for (let i = 0; i <= 60; i++) { const t = i / 60, n = pts.length - 1, k = Math.min(n - 1, Math.floor(t * n)), f = t * n - k, P = j => pts[Math.max(0, Math.min(n, j))], q = d => .5 * (2 * P(k)[d] + (P(k + 1)[d] - P(k - 1)[d]) * f + (2 * P(k - 1)[d] - 5 * P(k)[d] + 4 * P(k + 1)[d] - P(k + 2)[d]) * f * f + (3 * P(k)[d] - P(k - 1)[d] - 3 * P(k + 1)[d] + P(k + 2)[d]) * f * f * f), w = Math.round((w0 + (w1 - w0) * t) / 2); if (w < 1) p.r(c, Math.round(q(0)), Math.round(q(1)), 1, 1); else p.e(c, Math.round(q(0)), Math.round(q(1)), w, w); } };
  const tongue = (p, x, y, w, h, cols, lean = 0) => cols.forEach((c, i) => { const k = 1 - i * .3; poly(p, c, [[x - w / 2 * k, y], [x - w * .42 * k, y - h * .4 * k], [x + lean * k, y - h * k], [x + w * .42 * k, y - h * .36 * k], [x + w / 2 * k, y]]); }); // a flame
  const spike = (p, x, y, w, h, lean, C) => { poly(p, C[1], [[x - w / 2, y], [x + lean, y - h], [x + w / 2, y]]); poly(p, C[2], [[x - w / 2, y], [x + lean, y - h], [x, y]]); };
  const eye = (p, x, y, w, h, c = '#ffffff') => { p.r(INK, x, y, w, h); p.r(c, x + (w >> 1), y + (h >> 1) - 1, Math.max(1, w >> 1), Math.max(1, h >> 1)); };
  const rough = (p, c, x, y, n, a = 0) => poly(p, c, Array.from({ length: 7 }, (_, i) => { const b = a + i / 7 * TAU, k = n * (.82 + .2 * Math.sin(i * 2.7 + a * 5)); return [x + Math.cos(b) * k, y + Math.sin(b) * k]; })); // a boulder

  // ---------- what grows on their heads and shoulders ----------
  const CROWN = {
    fire: (p, x, y, s, C) => { tongue(p, x - 5 * s, y, 7 * s, 9 * s, [C[1], C[2], C[3]], -3 * s); tongue(p, x + 5 * s, y, 7 * s, 8 * s, [C[1], C[2], C[3]], 2 * s); tongue(p, x, y, 9 * s, 14 * s, [C[1], C[2], C[3]], -1 * s); },
    ice: (p, x, y, s, C) => { spike(p, x - 6 * s, y + 1, 5 * s, 9 * s, -4 * s, C); spike(p, x + 6 * s, y + 1, 5 * s, 8 * s, 4 * s, C); spike(p, x, y, 6 * s, 13 * s, 0, C); },
    physical: (p, x, y, s, C) => { rough(p, C[0], x - 4 * s, y - 2 * s, 5 * s); rough(p, C[2], x + 3 * s, y - 3 * s, 5 * s, 1); p.r('#8a4a2a', x - 1, y - 7 * s, 2 * s, 3 * s); },
    light: (p, x, y, s, C) => { range(28, i => { const a = i / 28 * TAU; p.r(i % 4 ? C[1] : C[3], Math.round(x + Math.cos(a) * 9 * s), Math.round(y - 5 * s + Math.sin(a) * 3 * s), 2, 2); }); range(3, i => poly(p, C[2], [[x + (i - 1) * 5 * s - 1, y], [x + (i - 1) * 6 * s, y - (i === 1 ? 7 : 5) * s], [x + (i - 1) * 5 * s + 2, y]])); },
    wind: (p, x, y, s, C) => { curve(p, C[2], [[x + 2 * s, y + 2], [x - 5 * s, y - 5 * s], [x - 12 * s, y - 3 * s], [x - 11 * s, y - 9 * s], [x - 6 * s, y - 9 * s]], 5 * s, 2); poly(p, C[1], [[x + 5 * s, y + 2], [x + 2 * s, y - 9 * s], [x, y + 2]]); },
    spectral: (p, x, y, s, C) => { poly(p, C[1], [[x - 9 * s, y + 5 * s], [x - 7 * s, y - 3 * s], [x - 5 * s, y - 11 * s], [x + 4 * s, y - 5 * s], [x + 9 * s, y + 4 * s]]); p.r(C[2], x - 6 * s, y - 4 * s, 2, 4 * s); },
    void: (p, x, y, s, C) => { curve(p, C[0], [[x - 5 * s, y + 1], [x - 10 * s, y - 5 * s], [x - 6 * s, y - 12 * s]], 5 * s, 1); curve(p, C[0], [[x + 5 * s, y + 1], [x + 10 * s, y - 5 * s], [x + 7 * s, y - 12 * s]], 5 * s, 1); p.r(C[3], x - 1, y - 4 * s, 2, 2); },
  };
  const imp = el => [46, 46, p => {
    const C = PAL[el], ghost = el === 'spectral' || el === 'wind';
    if (ghost) { poly(p, C[1], [[12, 28], [30, 28], [26, 37], [17, 40], [6, 43], [12, 36]]); p.r(C[2], 14, 36, 5, 2); }
    else { p.r(C[0], 14, 36, 5, 6); p.r(C[0], 24, 36, 5, 6); p.r(C[0], 14, 40, 7, 3); p.r(C[0], 24, 40, 7, 3); curve(p, C[1], [[12, 32], [5, 30], [4, 22]], 3, 1); p.r(C[3], 3, 20, 3, 3); }
    p.e(C[1], 21, 27, 10, 10); p.e(C[2], 24, 31, 5, 4); p.l(C[1], 29, 29, 36, 25, 3); p.r(C[2], 35, 22, 4, 5); p.l(C[0], 14, 30, 9, 33, 3);
    CROWN[el](p, 21, 18, 1, C);
    eye(p, 21, 22, 4, 5, C[3]); eye(p, 28, 22, 3, 5, C[3]); p.r(INK, 23, 30, 7, 2); p.r('#fff', 24, 30, 1, 1); p.r('#fff', 28, 30, 1, 1);
  }];
  const warden = el => [70, 64, p => {
    const C = PAL[el], hard = el === 'physical' || el === 'ice' || el === 'fire';
    p.l(C[0], 18, 28, 11, 46, 8); p.e(C[0], 13, 49, 7, 7);
    p.r(C[0], 21, 46, 11, 15); p.r(C[1], 37, 46, 11, 15); p.r(C[0], 19, 58, 14, 4); p.r(C[0], 36, 58, 14, 4);
    if (hard) { rough(p, C[1], 34, 35, 19, .4); rough(p, C[0], 30, 41, 10, 1); } else { p.t(C[1], 34, 20, 34, 24, 30); p.t(C[0], 30, 26, 10, 14, 24); }
    CROWN[el](p, 21, 21, 1, C); CROWN[el](p, 49, 21, 1, C); p.e(C[1], 20, 25, 8, 7); p.e(C[1], 49, 25, 9, 7); p.e(C[2], 50, 22, 5, 3);
    p.e(C[0], 37, 17, 8, 8); p.r(C[1], 31, 10, 13, 5); p.r(INK, 36, 15, 10, 4); p.r(C[3], 38, 16, 3, 2); p.r(C[3], 43, 16, 2, 2); p.r(C[2], 33, 10, 9, 1);
    p.e(INK, 38, 36, 7, 7); p.e(C[2], 38, 36, 5, 5); p.e(C[3], 38, 36, 2, 2);
    p.l(C[1], 51, 28, 57, 42, 8); p.e(C[1], 58, 46, 9, 8); p.e(C[2], 60, 43, 5, 3); range(3, i => p.r(C[0], 53 + i * 5, 50, 2, 3));
    range(5, i => p.r(C[2], 24 + (i * 7) % 22, 30 + (i * 11) % 20, 2, 1));
  }];

  const bosses = {
    // the volcano drake: a cooled crust, and under it everything is still liquid
    fire: [150, 124, p => {
      const C = PAL.fire, K = ['#2a1420', '#4a2430', '#74363a'];
      for (const [x, d] of [[18, 0], [-8, 1]]) { const m = d ? '#8a2418' : '#5a1420'; poly(p, m, [[62 + x, 62], [34 + x, 8], [20 + x, 30], [6 + x, 26], [10 + x, 48], [2 + x, 58], [22 + x, 62], [46 + x, 74]]); for (const [a, b] of [[34, 8], [6, 26], [2, 58]]) p.l(K[2], 60 + x, 64, a + x, b, 3); p.r(LITE, 33 + x, 4, 3, 6); }
      curve(p, K[1], [[44, 84], [22, 92], [8, 108], [20, 116]], 16, 3); poly(p, C[2], [[18, 110], [32, 118], [18, 121]]);
      for (const [x, c] of [[52, K[0]], [86, K[0]], [62, K[1]], [96, K[1]]]) { p.t(c, x, 88, 15, 11, 26); p.e(c, x + 2, 115, 8, 4); range(3, i => p.r('#f0dcc0', x + 1 + i * 4, 117, 2, 3)); }
      p.e(K[1], 74, 82, 33, 20); p.e(C[1], 78, 91, 24, 8); p.e(C[2], 80, 93, 18, 5); range(6, i => p.r(K[1], 62 + i * 7, 86, 2, 13));
      curve(p, K[1], [[96, 78], [108, 60], [108, 44], [116, 34]], 26, 17); curve(p, C[2], [[104, 80], [116, 62], [114, 46]], 7, 4);
      p.e(K[1], 121, 32, 13, 11); p.r(K[1], 124, 26, 19, 10); p.e(K[2], 122, 26, 10, 5); p.t(K[2], 135, 25, 14, 17, 5); poly(p, K[1], [[116, 38], [142, 43], [140, 49], [120, 47]]); poly(p, C[2], [[120, 37], [143, 37], [140, 43], [122, 42]]); range(5, i => { poly(p, '#fff4dc', [[122 + i * 5, 36], [125 + i * 5, 36], [123.5 + i * 5, 41]]); }); p.r(INK, 139, 28, 2, 2);
      p.r(INK, 124, 26, 7, 5); p.r(C[3], 126, 27, 4, 3); p.r(INK, 128, 27, 1, 3); curve(p, '#e8d0b0', [[114, 25], [104, 16], [102, 4]], 7, 1); curve(p, '#b89878', [[122, 22], [116, 12], [118, 2]], 6, 1);
      for (const [x, y, w] of [[54, 68, 18], [74, 64, 20], [93, 66, 15]]) { poly(p, K[2], [[x - w / 2, y + 4], [x - 4, y - 10], [x + 4, y - 10], [x + w / 2, y + 4]]); p.r(C[3], x - 3, y - 10, 7, 2); tongue(p, x, y - 10, 10, 15, [C[1], C[2], C[3]], -3); }
      for (const l of [[60, 80, 70, 88], [70, 88, 68, 96], [84, 74, 92, 84], [92, 84, 90, 92], [48, 84, 56, 92], [103, 58, 110, 64]]) p.l(C[2], ...l, 2); range(9, i => p.r(C[3], 52 + (i * 17) % 50, 72 + (i * 7) % 18, 2, 2));
    }],
    // a mammoth that has carried the glacier on its back for so long that nobody can tell them apart
    ice: [156, 126, p => {
      const C = PAL.ice, F = ['#4a3c54', '#6b5668', '#94798a'];
      spike(p, 34, 56, 18, 34, -12, C); spike(p, 50, 46, 20, 40, -5, C); spike(p, 69, 42, 22, 42, 3, C); spike(p, 86, 48, 16, 30, 7, C); spike(p, 24, 66, 14, 22, -12, C);
      for (const [x, c] of [[36, F[0]], [84, F[0]], [48, F[1]], [96, F[1]]]) { p.r(c, x - 9, 84, 18, 36); p.r(C[2], x - 9, 113, 18, 3); range(3, i => p.r('#e8dcd0', x - 8 + i * 6, 118, 4, 3)); }
      p.e(F[1], 64, 72, 42, 28); p.e(F[2], 60, 58, 32, 13); range(22, i => p.l(i % 2 ? F[0] : F[1], 26 + i * 4, 88 + (i % 3), 24 + i * 4, 100 + (i * 7) % 7, 3)); range(16, i => p.r(C[3], 30 + i * 4, 50 + Math.abs(i - 8), 5, 2)); curve(p, F[0], [[24, 68], [14, 80], [16, 96]], 5, 2);
      p.e(F[1], 109, 58, 20, 22); p.e(F[2], 110, 43, 14, 10); range(6, i => p.r(C[3], 100 + i * 4, 35 + (i % 2), 4, 2)); poly(p, F[0], [[95, 48], [84, 42], [80, 64], [92, 78], [101, 68]]); poly(p, F[2], [[94, 52], [87, 48], [84, 63], [93, 72]]);
      curve(p, F[1], [[122, 64], [134, 80], [132, 100], [142, 106], [146, 96]], 18, 7); range(6, i => p.r(F[0], 126 + (i > 2 ? 0 : i * 2), 72 + i * 6, 9, 1));
      curve(p, '#7fc0e4', [[106, 76], [116, 100], [136, 112], [152, 92], [149, 76]], 10, 2); curve(p, '#e6faff', [[116, 74], [126, 92], [142, 100], [153, 84], [150, 66]], 10, 2);
      p.r(INK, 115, 54, 8, 6); p.r('#8ff0ff', 118, 55, 4, 4); p.r('#fff', 119, 55, 2, 2); p.l(F[0], 112, 49, 124, 53, 3); range(4, i => spike(p, 101 + i * 7, 84, 5, -9 - (i % 2) * 5, 0, C));
    }],
    // the quarry stood up: iron, boulders and every tool that was ever left behind
    physical: [140, 128, p => {
      const C = PAL.physical, I = ['#3a3f50', '#6b7288', '#a9b1c4'];
      p.l('#8a5a34', 34, 6, 50, 44, 4); curve(p, I[2], [[22, 16], [33, 5], [48, 8]], 5, 2); p.l('#6b4326', 84, 8, 78, 40, 3); p.r(I[1], 78, 2, 13, 9); // pick and hammer stuck in its back
      curve(p, C[0], [[34, 48], [16, 68], [18, 92]], 24, 18); rough(p, C[0], 18, 104, 18, .6); range(3, i => p.r(I[0], 6 + i * 9, 110, 5, 8));
      rough(p, C[0], 50, 104, 17, .2); rough(p, C[1], 84, 104, 18, 1.1); p.r(I[0], 34, 113, 30, 12); p.r(I[1], 69, 113, 32, 12); p.r(I[2], 69, 113, 32, 2); range(4, i => p.r(GOLD, 72 + i * 7, 118, 3, 3));
      rough(p, C[1], 68, 62, 38, .3); rough(p, C[0], 58, 78, 24, 1.4); rough(p, C[2], 82, 46, 17, 2); rough(p, C[1], 38, 42, 19, .9); rough(p, C[2], 34, 36, 10, .2);
      p.r(I[0], 38, 78, 62, 9); p.r(I[1], 38, 78, 62, 3); range(7, i => p.r(GOLD, 42 + i * 9, 81, 3, 3)); // an iron belt
      p.e(INK, 72, 62, 11, 11); p.e('#c8641c', 72, 62, 9, 9); p.e('#ffb84a', 72, 62, 6, 6); p.e('#fff0b0', 71, 61, 3, 3); range(4, i => p.r(I[1], 63 + i * 6, 51, 2, 23)); p.r(I[2], 60, 51, 25, 2); p.r(I[1], 60, 73, 25, 2); // the furnace in its chest
      p.t(I[1], 82, 18, 18, 24, 20); p.t(I[2], 84, 12, 10, 20, 8); p.r(INK, 82, 26, 16, 6); p.r('#ffb84a', 85, 27, 4, 4); p.r('#ffb84a', 92, 27, 4, 4); p.r(I[0], 80, 34, 18, 5); range(4, i => p.r(I[2], 82 + i * 4, 34, 2, 5)); p.r(GOLD, 80, 21, 6, 2);
      rough(p, C[1], 108, 44, 18, .5); rough(p, C[2], 111, 38, 10, 1.7); curve(p, C[1], [[112, 52], [124, 72], [120, 92]], 22, 18); rough(p, I[1], 118, 102, 20, .3); p.e(I[2], 121, 94, 10, 5); range(4, i => p.r(I[0], 102 + i * 9, 110, 6, 9)); p.r(I[0], 108, 80, 24, 6); range(3, i => p.r(GOLD, 111 + i * 7, 82, 3, 2));
      for (const l of [[52, 58, 60, 66], [60, 66, 56, 74], [92, 60, 98, 68], [40, 46, 46, 54], [104, 40, 110, 50]]) p.l(INK, ...l, 1); range(8, i => curve(p, i % 2 ? I[2] : I[0], [[24 + i * 4, 58 + i * 3], [27 + i * 4, 61 + i * 3]], 3)); range(7, i => p.r('#6f8a4a', 42 + (i * 23) % 60, 40 + (i * 13) % 34, 4, 2));
    }],
    // nobody has ever looked at it for long: wheels in wheels, and all of them look back
    light: [148, 132, p => {
      const C = PAL.light, X = 74, Y = 62, W = ['#c8a868', '#f3e6c4', '#ffffff'];
      for (const s of [-1, 1]) for (const [a0, len, n, w] of [[-1.15, 60, 9, 7], [-.25, 64, 9, 7], [.75, 54, 8, 6]]) range(n, i => { const a = a0 + (i - n / 2) * .085, k = len * (1 - Math.abs(i - n * .4) * .06), x = X + s * Math.cos(a) * 16, y = Y + Math.sin(a) * 16, x2 = X + s * Math.cos(a) * k * 1.12, y2 = Y + Math.sin(a) * k; p.l(i % 2 ? W[0] : W[1], x, y, x2, y2, w); p.l(W[2], x, y, X + (x2 - X) * .82, Y + (y2 - Y) * .82, 2); });
      const hoop = (rx, ry, tilt, w, c) => range(220, i => { const a = i / 220 * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; p.r(c, Math.round(X + x * Math.cos(tilt) - y * Math.sin(tilt) - w / 2), Math.round(Y + x * Math.sin(tilt) + y * Math.cos(tilt) - w / 2), w, w); });
      hoop(46, 15, .55, 7, C[0]); hoop(46, 15, .55, 4, C[1]); hoop(46, 15, -.55, 7, C[0]); hoop(46, 15, -.55, 4, LITE); hoop(35, 35, 0, 8, C[0]); hoop(35, 35, 0, 5, C[1]); hoop(36, 36, 0, 2, LITE);
      range(8, i => { const a = i / 8 * TAU + .2, x = Math.round(X + Math.cos(a) * 35), y = Math.round(Y + Math.sin(a) * 35); p.e(INK, x, y, 5, 4); p.e('#fff', x, y, 4, 3); p.e('#3a86c8', x + 1, y, 2, 2); p.r(INK, x + 1, y, 1, 1); });
      p.e(C[0], X, Y, 22, 22); p.e(C[2], X, Y, 20, 20); p.e('#fff', X, Y, 18, 12); p.e('#c8871c', X + 4, Y, 10, 10); p.e('#ffc94a', X + 4, Y, 8, 8); p.e(INK, X + 5, Y, 3, 7); p.r('#fff', X + 1, Y - 6, 3, 3); range(9, i => p.l(C[0], X - 18 + i * 4.5, Y - 12 + Math.abs(i - 4) * 1.5, X - 22 + i * 5.6, Y - 20 + Math.abs(i - 4) * 2, 2));
      range(5, i => tongue(p, X - 20 + i * 10, 14 + Math.abs(i - 2) * 3, 8, 13 - Math.abs(i - 2) * 2, [C[1], LITE, '#ffffff'], 0)); range(3, i => curve(p, i % 2 ? C[1] : W[1], [[X - 14 + i * 14, 98], [X - 17 + i * 15, 112], [X - 12 + i * 12, 126]], 6, 1));
    }],
    // the roc that the canyon wind comes from: when it is angry, there is a storm above the whole coast
    wind: [160, 130, p => {
      const C = PAL.wind, D = ['#173f3c', '#28685c', '#44957c'];
      const wing = (x, y, s, c, d) => { range(11, i => { const a = -1.75 + s * (.1 + i * .115), k = 74 - i * 3.2, X = x + Math.cos(a) * k, Y = y + Math.sin(a) * k; p.l(i % 2 ? c : d, x + Math.cos(a) * 14, y + Math.sin(a) * 14, X, Y, 8); p.l(C[2], x + Math.cos(a) * 36, y + Math.sin(a) * 36, X, Y, 2); p.r(C[3], Math.round(X) - 1, Math.round(Y) - 1, 4, 4); }); poly(p, d, [[x, y - 14], [x + s * 32, y - 28], [x + s * 36, y - 2], [x, y + 12]]); };
      wing(92, 74, 1, D[1], D[0]); wing(66, 76, -1, D[2], D[1]);
      range(7, i => { const a = 2.55 + i * .11; p.l(i % 2 ? D[1] : D[2], 56, 88, 56 + Math.cos(a) * 52, 88 + Math.sin(a) * 40, 6); p.r(C[3], Math.round(56 + Math.cos(a) * 52), Math.round(88 + Math.sin(a) * 40), 4, 3); });
      p.e(D[1], 78, 84, 27, 20); p.e(D[2], 84, 78, 20, 14); range(5, r0 => range(6 - (r0 > 3), i => { p.r(C[2], 66 + i * 7 + (r0 % 2) * 3, 74 + r0 * 6, 4, 2); p.r(C[3], 67 + i * 7 + (r0 % 2) * 3, 76 + r0 * 6, 2, 1); }));
      curve(p, D[2], [[96, 78], [108, 62], [112, 48]], 24, 16); range(6, i => p.l(C[3], 98 + i * 3, 66 - i, 94 + i * 4, 76 - i, 3)); p.e(D[2], 116, 40, 13, 12); p.e(C[2], 119, 36, 9, 6);
      poly(p, '#8f5f14', [[122, 34], [146, 40], [148, 54], [140, 48], [123, 48]]); poly(p, GOLD, [[122, 34], [144, 39], [147, 50], [138, 45], [123, 43]]); p.r(INK, 130, 40, 3, 1);
      p.r(INK, 116, 35, 8, 6); p.r('#fff6a0', 119, 36, 4, 4); p.r(INK, 121, 37, 1, 2); p.l(D[0], 113, 32, 125, 35, 3); for (const [a, b, w] of [[92, 18, 6], [100, 10, 5], [88, 30, 5]]) curve(p, w === 6 ? C[2] : D[2], [[110, 34], [(110 + a) / 2, (30 + b) / 2 - 3], [a, b]], w, 1);
      for (const [x, c] of [[70, '#a8761c'], [88, GOLD]]) { p.t(D[1], x, 98, 13, 8, 9); p.l(c, x, 106, x + 3, 119, 4); for (const d of [-9, 0, 9]) { p.l(c, x + 3, 119, x + 4 + d, 124, 3); p.r(INK, x + 3 + d, 125, 3, 2); } }
      range(3, i => curve(p, C[2], [[20 + i * 40, 122 - i * 5], [40 + i * 38, 126 - i * 6], [56 + i * 36, 120 - i * 5]], 2, 1));
    }],
    // it lights the way for the dead. It has never said where to
    spectral: [138, 134, p => {
      const C = PAL.spectral, B = ['#8f86a8', '#d8d0e6', '#ffffff'];
      p.l('#4a3460', 38, 10, 24, 128, 4); p.l('#7a5a9a', 38, 10, 24, 128, 1); curve(p, '#8b93b9', [[38, 10], [62, 2], [84, 12], [92, 28]], 9, 1); curve(p, '#e6ecff', [[40, 13], [62, 7], [82, 16], [91, 28]], 3, 1); // the scythe
      poly(p, C[0], [[62, 26], [36, 58], [26, 100], [16, 126], [34, 118], [42, 130], [54, 118], [66, 131], [76, 118], [90, 129], [94, 114], [108, 124], [98, 92], [92, 56], [78, 28]]); poly(p, C[1], [[66, 30], [50, 60], [46, 92], [38, 118], [56, 108], [68, 120], [78, 106], [92, 114], [88, 84], [84, 54], [78, 32]]);
      for (const [x, y] of [[52, 78], [62, 96], [76, 84], [70, 68], [84, 98]]) { p.e(C[2], x, y, 3, 4); p.r(C[0], x - 2, y - 1, 1, 2); p.r(C[0], x + 1, y - 1, 1, 2); p.r(C[0], x - 1, y + 2, 2, 1); } // faces in the cloth
      poly(p, C[0], [[52, 46], [50, 26], [62, 10], [78, 8], [92, 22], [94, 44], [84, 56], [62, 56]]); poly(p, C[1], [[54, 40], [54, 26], [64, 14], [78, 12], [84, 18], [70, 20], [62, 32], [60, 50]]); p.e('#100818', 78, 34, 13, 15);
      p.e(B[1], 80, 33, 10, 10); p.r(B[1], 76, 40, 12, 7); p.r('#100818', 76, 30, 5, 6); p.r('#100818', 85, 30, 5, 6); p.r('#d9a0ff', 78, 32, 2, 3); p.r('#d9a0ff', 87, 32, 2, 3); p.r('#100818', 82, 38, 2, 3); range(4, i => p.r('#100818', 77 + i * 3, 43, 1, 4)); p.r(B[2], 75, 25, 8, 2);
      p.l(C[1], 52, 60, 34, 70, 9); range(4, i => p.l(B[1], 33, 70 + i * 3, 25, 69 + i * 3, 2)); p.l(C[1], 90, 58, 112, 54, 10); poly(p, C[0], [[98, 52], [118, 48], [116, 74], [104, 66]]); range(4, i => p.l(B[1], 114, 51 + i * 2, 122, 52 + i * 3, 2));
      for (let y = 56; y < 72; y += 4) { p.r('#c9973a', 119, y, 3, 3); } p.r('#5a3a1a', 108, 72, 25, 4); p.t('#c9973a', 120, 66, 6, 20, 6); p.r('#fff0ff', 111, 76, 19, 22); p.r('#c890ff', 113, 78, 15, 18); p.e('#ffffff', 120, 88, 5, 6); tongue(p, 120, 95, 11, 17, ['#a855ff', '#e6c8ff', '#ffffff'], 1); range(4, i => p.r('#5a3a1a', 110 + i * 6, 76, 2, 22)); p.r('#5a3a1a', 108, 98, 25, 4); p.r('#c9973a', 108, 98, 25, 1); // the lantern
      for (const [x, y, n] of [[10, 60, 5], [16, 88, 4], [128, 30, 5], [106, 22, 4]]) { p.e(C[2], x, y, n, n); poly(p, C[2], [[x - n, y], [x + n, y], [x - n * 1.4, y + n * 2.6]]); p.r(C[0], x - 2, y - 1, 1, 2); p.r(C[0], x + 1, y - 1, 1, 2); }
    }],
    // where the wastelands were swallowed, something is still hungry
    void: [150, 130, p => {
      const C = PAL.void, X = 74, Y = 62;
      range(9, i => { const a = .35 + i * .3, len = 58 + (i * 17) % 18, x = X + Math.cos(a) * 30, y = Y + Math.sin(a) * 30, bend = (i % 2 ? 1 : -1) * 13; curve(p, i % 2 ? C[1] : C[0], [[x, y], [X + Math.cos(a) * 46 + bend * .6, Y + Math.sin(a) * 46], [X + Math.cos(a) * len + bend, Math.min(125, Y + Math.sin(a) * len + 8)]], 13, 2); range(4, k => p.r(C[2], Math.round(X + Math.cos(a) * (38 + k * 5) + bend * .5), Math.round(Math.min(122, Y + Math.sin(a) * (38 + k * 5) + 2)), 2, 2)); });
      range(6, i => { const a = -2.9 + i * .52; poly(p, C[0], [[X + Math.cos(a - .14) * 36, Y + Math.sin(a - .14) * 36], [X + Math.cos(a + .05) * (54 + (i % 2) * 8), Y + Math.sin(a + .05) * (54 + (i % 2) * 8)], [X + Math.cos(a + .14) * 36, Y + Math.sin(a + .14) * 36]]); });
      p.e(C[0], X, Y, 42, 42); p.e(C[1], X - 3, Y - 4, 35, 33); p.e('#3a1452', X + 1, Y + 1, 34, 33);
      poly(p, '#09030f', [[X - 24, Y + 2], [X - 6, Y - 10], [X + 22, Y - 11], [X + 43, Y - 2], [X + 36, Y + 20], [X + 14, Y + 31], [X - 10, Y + 25]]); p.e(C[2], X + 12, Y + 9, 13, 9); p.e(C[3], X + 12, Y + 9, 8, 6); p.e('#ffffff', X + 12, Y + 9, 4, 3); // what it has eaten still shines
      range(8, i => { const q = i / 7, x = X - 20 + q * 58, y = Y - 1 - Math.sin(q * 3) * 10; poly(p, '#f6e6ff', [[x - 4, y], [x + 4, y], [x + 1, y + 10 + (i % 2) * 5]]); }); range(7, i => { const q = i / 6, x = X - 12 + q * 46, y = Y + 23 + Math.sin(q * 3) * 7 - q * 6; poly(p, '#d0a8e8', [[x - 4, y], [x + 4, y], [x, y - 9 - (i % 2) * 4]]); });
      for (const [x, y, n] of [[-14, -20, 6], [4, -27, 7], [22, -22, 5], [-28, -8, 4], [-20, 16, 4], [12, -17, 3]]) { p.e('#fff0ff', X + x, Y + y, n, n - 1); p.e('#ff3ab0', X + x + 1, Y + y, n - 3 || 1, n - 2); p.r(INK, X + x + 1, Y + y - 1, 2, 3); }
      for (const [x, y, n, a] of [[14, 26, 8, 0], [134, 22, 9, 1], [8, 58, 6, 2], [142, 62, 6, 3], [122, 6, 5, 1], [34, 8, 5, 2]]) { rough(p, '#4a3a5a', x, y, n, a); p.r(C[3], x - 2, y - 2, 3, 1); } // pieces of the land, still falling
    }],
  };
  // a fate ticket: two threads, tied to each other
  root.Fate = () => { const c = Art.canvas(54, 34), g = c.getContext('2d'), r = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, cut = (x, y) => g.clearRect(x, y, 4, 4);
    r('#0c2a30', 1, 3, 52, 28); r('#e3b34c', 2, 4, 50, 26); r('#124a50', 4, 6, 46, 22); r('#1c6a6c', 4, 6, 46, 3); range(6, i => r('#e3b34c', 13, 6 + i * 4, 1, 2)); for (const y of [2, 15, 28]) { cut(0, y); cut(50, y); }
    range(30, i => { const a = Math.sin(i / 29 * Math.PI * 2) * 5; r('#ff6a7a', 17 + i, 17 + Math.round(a), 2, 2); r('#fff0b4', 17 + i, 17 - Math.round(a), 2, 2); }); r('#ffffff', 31, 16, 3, 4); r('#ffe98a', 7, 15, 3, 5); return c; };
  const cap = s => s[0].toUpperCase() + s.slice(1), FACES = { fire: [98, 4, 50], ice: [82, 24, 52], physical: [62, 6, 48], light: [48, 36, 52], wind: [96, 14, 54], spectral: [50, 4, 50], void: [38, 24, 66] };
  for (const el in PAL) { Object.assign(root.EnemyArt.list, { [el + 'Imp']: imp(el), [el + 'Warden']: warden(el), ['dungeon' + cap(el)]: bosses[el] }); Object.assign(root.EnemyArt.faces, { [el + 'Imp']: [8, 8, 28], [el + 'Warden']: [21, 2, 30], ['dungeon' + cap(el)]: FACES[el] }); }
})(globalThis);
