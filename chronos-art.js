// Everything drawn for act pre-6: Chronos and his form as the Timekeeper (60 x 56, facing left, see heroes-art.js), their skill icons,
// the emblem of his ultimate (six interlocked cogs), a time key, and the picture behind the Gates of Time (gates.js).
(function (root) {
  const { person, spikes, pauldron } = root.HeroArt.kit, INK = '#1a0e1e', GOLD = '#e3b34c', LITE = '#ffe6a0', GOLDD = '#8f5f14', TAU = Math.PI * 2, BLUE = '#1f3a5e', TEAL = '#7fd8e8';
  const range = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const cog = (p, x, y, n, c = GOLD, d = GOLDD, hole = INK, turn = 0, teeth = 8) => { // a small gear wheel
    range(teeth, i => { const a = i / teeth * TAU + turn, w = n > 5 ? 3 : 2; p.r(d, Math.round(x + Math.cos(a) * (n + 1) - w / 2), Math.round(y + Math.sin(a) * (n + 1) - w / 2), w, w); }); p.e(d, x, y, n, n); p.e(c, x, y, n - 1, n - 1); p.e(d, x, y, Math.max(1, n >> 1), Math.max(1, n >> 1)); p.e(hole, x, y, Math.max(1, (n >> 1) - 1), Math.max(1, (n >> 1) - 1)); };
  const hand = (p, x, y, x2, y2, c, l) => { p.l(INK, x, y, x2, y2, 5); p.l(c, x, y, x2, y2, 3); p.l(l, x, y, x2, y2, 1); }; // his sword is the hand of a clock

  Object.assign(root.HeroArt.list, {
    chronos: p => person(p, { // silver hair, a monocle, blue steel, and a sword that was the hour hand of something big
      hair: ['#d9dde8', '#9aa2b8', '#ffffff'], long: 14, longW: 17, bob: 6, eye: '#3f8fd0', skin: '#f0cdb0', cape: ['#23446e', '#132640'], capeW: 36, capeL: 27, capeTrim: GOLD, legs: '#3c4a62', legs2: '#232c40', boots: ['#2a3448', '#161c2a', GOLD], bootH: 11,
      top: ['#3c4a62', '#232c40'], sleeve: ['#3c4a62', '#232c40'], glove: '#20283a', arm: [17, 31], arm2: [43, 33], belt: GOLD, blush: 0,
      back(p) { cog(p, 45, 17, 11, GOLD, GOLDD, '#132640', .2, 10); cog(p, 53, 33, 5, '#c98a3e', '#7a4a1c', '#132640', .4); p.l(LITE, 45, 17, 45, 9, 1); p.l(LITE, 45, 17, 50, 19, 1); },
      mid(p) { p.t('#5a6c8c', 29, 23, 14, 11, 10); p.r('#8fa3c4', 23, 24, 11, 1); p.r('#232c40', 34, 25, 3, 8); p.e(GOLD, 28, 28, 4, 4); p.e('#fffaf0', 28, 28, 3, 3); p.r(INK, 28, 25, 1, 4); p.r(INK, 28, 28, 3, 1); p.t('#23446e', 29, 34, 11, 15, 8); p.t('#2f5a8e', 28, 34, 6, 8, 8); p.r(GOLD, 24, 41, 12, 1); },
      front(p) {
        spikes(p, '#d9dde8', [[24, 7, 19, 9, 3], [27, 6, 23, 4, 3], [32, 5, 31, 2, 3], [36, 7, 40, 5, 3]]); p.r('#ffffff', 27, 5, 5, 1); p.r('#9aa2b8', 21, 13, 3, 1); p.r('#9aa2b8', 27, 13, 4, 1);
        p.r(GOLD, 26, 14, 5, 1); p.r(GOLD, 26, 18, 5, 1); p.r(GOLD, 25, 15, 1, 3); p.r(GOLD, 31, 15, 1, 3); p.l(GOLD, 31, 18, 34, 24, 1); // the monocle on its chain
        pauldron(p, 21, 25, '#5a6c8c', '#232c40'); pauldron(p, 39, 25, '#5a6c8c', '#232c40'); p.r('#5a6c8c', 14, 30, 5, 4); p.r('#8fa3c4', 14, 30, 1, 3);
        hand(p, 16, 34, 6, 3, '#c9d3e6', '#ffffff'); p.e(INK, 11, 17, 4, 4); p.e(GOLD, 11, 17, 3, 3); p.e('#132640', 11, 17, 1, 1); p.l(GOLD, 12, 36, 20, 33, 2); p.e(GOLD, 18, 40, 2, 2);
      },
    }),
    timekeeper: p => person(p, { // the same man, with every hour he has ever saved up
      hair: ['#ffe9a8', '#d8a03c', '#fffdf0'], long: 22, longW: 24, bob: 7, eye: '#2fb8e0', skin: '#fbe0c4', cape: ['#fff3d0', '#c89a4a'], capeW: 40, capeL: 28, capeTrim: TEAL, legs: '#e8dcc0', legs2: '#a88a54', boots: ['#f6ecd2', '#b08f56', TEAL], bootH: 12,
      top: ['#f6ecd2', '#b08f56'], sleeve: ['#f6ecd2', '#b08f56'], glove: GOLD, arm: [15, 29], arm2: [45, 29], belt: TEAL, blush: 0,
      back(p) { range(72, i => { const a = i / 72 * TAU; p.r(GOLDD, Math.round(31 + Math.cos(a) * 27), Math.round(24 + Math.sin(a) * 23), 2, 2); p.r(i % 2 ? GOLD : LITE, Math.round(31 + Math.cos(a) * 25), Math.round(24 + Math.sin(a) * 21), 1, 1); }); range(6, i => { const a = i / 6 * TAU + .5; cog(p, Math.round(31 + Math.cos(a) * 25), Math.round(24 + Math.sin(a) * 20), 4, i % 2 ? GOLD : '#f0cf7a', GOLDD, '#0e2036', i * .3); }); }, // all six cogs turn behind him now
      mid(p) { p.t('#fffaf0', 29, 23, 14, 11, 10); p.r('#ffffff', 23, 24, 11, 1); p.r('#b08f56', 34, 25, 3, 8); p.e(GOLD, 28, 28, 4, 4); p.e('#bff6ff', 28, 28, 3, 3); p.r('#ffffff', 27, 27, 2, 2); p.t('#f6ecd2', 29, 34, 11, 17, 10); p.t(GOLD, 28, 34, 5, 7, 10); p.r(TEAL, 23, 43, 14, 1); },
      front(p) {
        spikes(p, '#ffe9a8', [[24, 7, 17, 7, 3], [27, 5, 22, 1, 3], [32, 5, 32, 0, 3], [36, 7, 42, 3, 3], [38, 11, 43, 11, 3]]); p.r('#fffdf0', 26, 4, 7, 2); p.r(TEAL, 22, 15, 1, 3); p.r(TEAL, 27, 15, 2, 3);
        pauldron(p, 20, 25, '#fffaf0', '#b08f56'); pauldron(p, 40, 25, '#fffaf0', '#b08f56'); p.r(LITE, 12, 28, 5, 4);
        hand(p, 13, 33, 1, 1, '#7fd8e8', '#ffffff'); p.e(INK, 7, 17, 4, 4); p.e(GOLD, 7, 17, 3, 3); p.e('#bff6ff', 7, 17, 1, 1); hand(p, 47, 32, 57, 15, GOLD, '#fffdf0'); p.l(GOLD, 8, 34, 17, 31, 2); p.l(GOLD, 43, 31, 51, 34, 2); // the hour hand and the minute hand
      },
    }),
  });
  Object.assign(root.EnemyArt.faces, { chronosBoss: [34, 0, 50], timekeeperBoss: [34, 0, 50], callemBoss: [34, 0, 50], spectraBoss: [34, 0, 50], elsynBoss: [34, 0, 50], felisGen: [34, 0, 50], vartyesGen: [34, 0, 50], fixGen: [34, 0, 50], laoGen: [34, 0, 50], vanessa: [34, 0, 50], alice: [34, 0, 50], raiden: [34, 0, 50], dragon: [34, 0, 50], dawn: [34, 0, 50], nikandra: [34, 0, 50] });

  const plate = (p, c, d) => { p.e(d, 12, 12, 11, 11); p.e(c, 12, 12, 10, 10); };
  Object.assign(root.EmberIcons, {
    chronos(p) { plate(p, '#1f3a5e', '#0e2036'); cog(p, 9, 14, 6, GOLD, GOLDD, '#0e2036', .2); cog(p, 17, 7, 4, '#c98a3e', '#7a4a1c', '#0e2036', .5); p.l('#c9d3e6', 21, 12, 12, 22, 3); p.l('#ffffff', 21, 12, 12, 22, 1); }, // Tock
    'chronos+b'(p) { plate(p, '#bff6ff', '#2a6f86'); p.e('#ffffff', 12, 12, 8, 8); range(12, i => { const a = i / 12 * TAU; p.r('#2a6f86', Math.round(12 + Math.cos(a) * 8), Math.round(12 + Math.sin(a) * 8), 1, 1); }); p.l(GOLDD, 5, 19, 19, 5, 4); p.l(LITE, 5, 19, 19, 5, 2); p.e(GOLD, 12, 12, 2, 2); }, // Second hand
    'chronos+'(p) { plate(p, '#0e2036', GOLD); range(12, i => { const a = i / 12 * TAU; p.r(i % 3 ? GOLD : LITE, Math.round(12 + Math.cos(a) * 9) - (i % 3 ? 0 : 1), Math.round(12 + Math.sin(a) * 9) - (i % 3 ? 0 : 1), i % 3 ? 1 : 3, i % 3 ? 1 : 3); }); p.l('#ffffff', 11, 3, 11, 13, 2); p.l(TEAL, 13, 5, 13, 13, 2); p.e(GOLD, 12, 13, 3, 3); p.e('#ffffff', 12, 13, 1, 1); }, // Midnight: both hands point up
  });

  // the emblem of his ultimate: six cogs that hold on to each other in a ring. The first `n` of them are wound up
  const wheel = (cx, cy, r, turn) => { const T = 8; let d = ''; for (let i = 0; i < T; i++) for (const [o, k] of [[-.3, .8], [-.17, 1.12], [.17, 1.12], [.3, .8]]) { const a = (i + o) / T * TAU + turn; d += `${d ? 'L' : 'M'}${(cx + Math.cos(a) * r * k).toFixed(1)} ${(cy + Math.sin(a) * r * k).toFixed(1)}`; } return `${d}ZM${(cx + r * .34).toFixed(1)} ${cy.toFixed(1)}a${(r * .34).toFixed(1)} ${(r * .34).toFixed(1)} 0 1 0 ${(-r * .68).toFixed(1)} 0a${(r * .34).toFixed(1)} ${(r * .34).toFixed(1)} 0 1 0 ${(r * .68).toFixed(1)} 0Z`; };
  const emblem = n => `<svg class="cogs${n >= 6 ? ' full' : ''}" viewBox="0 0 100 100" role="img" aria-label="${n} of 6 cogs">${Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU - Math.PI / 2, x = 50 + Math.cos(a) * 31, y = 50 + Math.sin(a) * 31; return `<path class="${i < n ? 'on' : ''}" fill-rule="evenodd" d="${wheel(x, y, 15.5, a + (i % 2 ? Math.PI / 8 : 0))}" style="transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px;--turn:${i % 2 ? -1 : 1}turn"/>`; }).join('')}</svg>`;

  // a time key, 40 x 40
  function key() {
    const c = document.createElement('canvas'); c.width = c.height = 40; const g = c.getContext('2d'), P = { r(q, x, y, w, h) { g.fillStyle = q; g.fillRect(x, y, w, h); }, e(q, x, y, a, b) { g.fillStyle = q; for (let j = -b; j <= b; j++) { const w = Math.round(a * Math.sqrt(1 - j * j / (b * b + .01))); g.fillRect(x - w, y + j, 2 * w + 1, 1); } } };
    const shape = (o, m) => { cog(P, 13, 13, 9 + o, m[0], m[1], m[2], .2, 9); range(20, i => { const x = 18 + i, y = 18 + i; if (i > 1) P.r(m[1], x - o, y - o, 4 + o * 2, 4 + o * 2); }); for (const k of [11, 16]) { P.r(m[1], 20 + k - o, 16 + k - 4 - o, 4 + 2 * o, 6 + 2 * o); } };
    shape(1, [INK, INK, INK]); shape(0, [GOLD, '#c98a3e', '#bff6ff']); range(17, i => P.r(LITE, 21 + i, 20 + i, 2, 1)); P.r('#ffffff', 8, 7, 4, 2); P.r('#ffffff', 7, 9, 2, 2); P.r('#1f3a5e', 13, 10, 1, 4); P.r('#1f3a5e', 13, 13, 3, 1); return c;
  }

  // The Gates of Time, 400 x 225: five gates in a row in front of a clock as big as the sky. Open ones shine. fresh: seconds since the last one opened
  const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const dot = (g, c, x, y, n) => { g.fillStyle = c; n = Math.round(n); for (let j = -n; j <= n; j++) { const w = Math.round(Math.sqrt(n * n - j * j)); g.fillRect(Math.round(x) - w, Math.round(y) + j, 2 * w + 1, 1); } };
  const glow = (g, c, x, y, n, a) => { const v = g.createRadialGradient(x, y, 0, x, y, n); v.addColorStop(0, c); v.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = v; g.fillRect(x - n, y - n, 2 * n, 2 * n); g.globalAlpha = 1; };
  const gear = (g, x, y, n, a, c, d, hole) => { const t = Math.round(n / 2.6); g.save(); g.translate(x, y); g.rotate(a); range(t, i => { g.rotate(TAU / t); box(g, d, n - 2, -n * .13, n * .22 + 2, n * .26); }); g.restore(); dot(g, d, x, y, n); dot(g, c, x, y, n - 2); dot(g, d, x, y, n * .62); dot(g, hole, x, y, n * .62 - 2); g.save(); g.translate(x, y); g.rotate(a); range(4, i => { g.rotate(TAU / 4); box(g, c, 0, -n * .07, n * .66, n * .14); }); g.restore(); dot(g, c, x, y, n * .2); dot(g, d, x, y, n * .1); };
  function paint(g, t, open, fresh = 9, calm = false) {
    const s = calm ? 0 : t; range(12, i => box(g, ['#0a1024', '#0c142c', '#0f1a36', '#132242', '#182c50', '#1e385e', '#26466c', '#30567a', '#3c6888', '#4c7c96', '#6090a2', '#78a4ae'][i], 0, i * 13, 400, 13));
    range(70, i => { const x = i * 97 % 400, y = i * 53 % 120, on = calm || Math.sin(t * 1.4 + i * 2) > -.4; if (on) box(g, i % 5 ? '#c8dcf0' : '#fff3c0', x, y, 1 + !(i % 9), 1 + !(i % 9)); });
    glow(g, '#ffd98a', 200, 74, 130, .35 + open * .06); dot(g, '#8f6a2a', 200, 74, 66); dot(g, GOLD, 200, 74, 63); dot(g, '#f6ecd2', 200, 74, 58); dot(g, '#fffaf0', 200, 74, 54);
    range(60, i => { const a = i / 60 * TAU, big = !(i % 5); box(g, big ? '#5a3a1a' : '#b08f56', 200 + Math.cos(a) * 49 - big, 74 + Math.sin(a) * 49 - big, big ? 3 : 1, big ? 3 : 1); });
    const h = (a, l, w, c) => { for (let i = -6; i < l; i++) box(g, c, 200 + Math.sin(a) * i - w / 2, 74 - Math.cos(a) * i - w / 2, w, w); }; h(open / 5 * TAU + s * .01, 27, 4, '#3a2418'); h(s * .12, 42, 3, '#3a2418'); h(Math.floor(s) / 60 * TAU, 46, 1, '#c8303c'); dot(g, GOLD, 200, 74, 4);
    for (const [x, y, n, v] of [[36, 52, 34, .1], [92, 22, 21, -.16], [364, 52, 34, -.1], [308, 22, 21, .16], [8, 118, 24, -.14], [392, 118, 24, .14]]) gear(g, x, y, n, s * v, '#3a4e6e', '#26364f', '#101c36');
    range(5, i => box(g, ['#2a3a56', '#34486a', '#405880', '#34486a', '#2a3a56'][i], 0, 148 + i * 2, 400, 80)); range(9, i => box(g, i % 2 ? '#3a5078' : '#304468', 0, 158 + i * i, 400, 2)); range(14, i => { g.fillStyle = '#26364f'; const x = 200 + (i - 6.5) * 30; for (let y = 158; y < 225; y += 2) g.fillRect(Math.round(200 + (x - 200) * (1 + (y - 158) / 60)), y, 1, 2); });
    range(5, i => { const x = 40 + i * 80, y = 176 - (2 - Math.abs(i - 2)) * -6, on = i < open, pop = on && i === open - 1 ? Math.max(0, 1 - fresh / 1.6) : 0, col = on ? ['#ffe6a0', '#ffd05a', '#bff6ff'] : ['#1a2740', '#14203a', '#223353'];
      if (on) glow(g, '#ffe08a', x, y - 34, 46 + 40 * pop, .55 + .4 * pop + (calm ? 0 : .06 * Math.sin(t * 2 + i)));
      box(g, '#0c1428', x - 30, y, 60, 5); box(g, '#5a6c8c', x - 31, y - 3, 62, 5); box(g, '#8fa3c4', x - 31, y - 3, 62, 1); for (const k of [-1, 1]) { const X = x + k * 23; box(g, '#1a2438', X - 6, y - 54, 12, 52); box(g, '#8fa3c4', X - 5, y - 54, 9, 52); box(g, '#d9e4f4', X - 5, y - 54, 3, 52); box(g, GOLD, X - 7, y - 56, 13, 4); box(g, GOLD, X - 7, y - 7, 13, 4); }
      for (let j = 0; j <= 23; j++) { const w = Math.sqrt(23 * 23 - j * j) + 5, q = Math.max(0, Math.sqrt(Math.max(0, 17 * 17 - j * j))); box(g, '#8fa3c4', x - w, y - 55 - j, 2 * w, 1); box(g, '#d9e4f4', x - w, y - 55 - j, 4, 1); if (q) box(g, col[1], x - q, y - 55 - j, 2 * q, 1); }
      box(g, col[1], x - 17, y - 55, 34, 52); if (on) { range(9, j => { const u = calm ? j / 9 : (t * .35 + j / 9) % 1; g.globalAlpha = .8 * Math.sin(u * Math.PI); box(g, col[2], x - 14 + j * 37 % 28, y - 6 - u * 62, 2, 7); }); g.globalAlpha = .7; box(g, '#fffdf0', x - 6, y - 62, 12, 59); g.globalAlpha = .5; box(g, '#ffffff', x - 11, y - 58, 22, 55); g.globalAlpha = 1; }
      else { box(g, col[2], x - 16, y - 54, 15, 51); box(g, col[2], x + 1, y - 54, 15, 51); box(g, '#0c1428', x, y - 70, 1, 67); dot(g, '#8f6a2a', x, y - 30, 7); dot(g, GOLD, x, y - 30, 5); dot(g, '#0c1428', x, y - 32, 2); box(g, '#0c1428', x - 1, y - 31, 3, 5); }
      gear(g, x, y - 80, 9, (on ? s * .8 : 0) * (i % 2 ? -1 : 1) + .2, on ? '#ffe6a0' : '#8f7a4a', on ? '#c98a3e' : '#5a4a2a', on ? '#fffaf0' : '#1a2438');
      if (pop > 0 && !calm) { g.globalAlpha = pop; range(26, j => { const a = j * 2.4, d = (1 - pop) * 90 * (.4 + (j * 37 % 10) / 14); box(g, j % 3 ? '#ffe6a0' : '#bff6ff', x + Math.cos(a) * d, y - 34 + Math.sin(a) * d * .7, 3, 3); }); g.globalAlpha = 1; }
    });
  }
  // The second floor, 400 x 225: a hall behind the face of the great clock, with an hourglass for every element. l: [colour, level] of each; sel: the one that is looked at
  function high(g, t, l, sel, fresh = 9, calm = false) {
    const s = calm ? 0 : t, sum = l.reduce((n, x) => n + x[1], 0); range(12, i => box(g, ['#1c1024', '#22142c', '#2a1a34', '#33213c', '#3e2a42', '#4a3446', '#5a4048', '#6c4e4a', '#80604c', '#967450', '#ac8a58', '#c0a066'][i], 0, i * 12, 400, 12));
    // the clock from behind: the light comes through, and all its numbers are the wrong way round
    glow(g, '#ffe6a0', 200, 66, 170, .4 + sum * .012); dot(g, '#3a2418', 200, 66, 84); dot(g, '#e8c87a', 200, 66, 79); dot(g, '#fff0c4', 200, 66, 74); range(60, i => { const a = i / 60 * TAU, big = !(i % 5); box(g, big ? '#6b4a24' : '#c8a868', 200 + Math.cos(a) * 67 - big * 2, 66 + Math.sin(a) * 67 - big * 2, big ? 5 : 1, big ? 5 : 1); });
    const hand = (a, n, w) => { for (let i = -10; i < n; i++) box(g, '#6b4a24', 200 - Math.sin(a) * i - w / 2, 66 - Math.cos(a) * i - w / 2, w, w); }; hand(s * .01 + 1, 38, 4); hand(s * .12, 58, 3); range(4, i => { box(g, '#8f6a2a', 200 - 82, 25 + i * 27, 164, 1); box(g, '#8f6a2a', 159 + i * 27, -10, 1, 150); });
    for (const [x, y, n, v] of [[60, 34, 40, .1], [118, 84, 24, -.17], [340, 34, 40, -.1], [282, 84, 24, .17], [10, 96, 28, -.14], [390, 96, 28, .14]]) gear(g, x, y, n, s * v, '#a87a3a', '#6b4a24', '#2a1a34'); dot(g, '#8f6a2a', 200, 66, 7); dot(g, GOLD, 200, 66, 5);
    box(g, '#3a2418', 0, 132, 400, 93); box(g, GOLD, 0, 132, 400, 2); range(10, i => box(g, i % 2 ? '#5a3c28' : '#4a3020', 0, 136 + i * i, 400, 2 * i + 2)); range(15, i => { const x = (i - 7) * 32; for (let y = 136; y < 225; y += 1) box(g, '#33200f', 200 + x * (1 + (y - 136) / 70), y, 1, 1); });
    l.forEach(([c, n], i) => {
      const x = 32 + i * 56, y = 208 - Math.abs(i - 3) * 4, on = i === sel, pop = on && fresh < 1.8 ? 1 - fresh / 1.8 : 0, q = n / 5, W = 17, half = 34, mid = y - 11 - half;
      if (n || on) glow(g, c, x, mid, 34 + n * 6 + 40 * pop, .16 + .08 * n + .3 * pop); if (on) { box(g, '#fff6d8', x - 24, y + 5, 48, 2); box(g, c, x - 24, y + 7, 48, 2); }
      box(g, '#1c1024', x - 23, y - 3, 46, 8); box(g, '#8f6a2a', x - 22, y - 9, 44, 11); box(g, GOLD, x - 22, y - 9, 44, 3); box(g, '#ffe6a0', x - 22, y - 9, 44, 1); box(g, '#8f6a2a', x - 22, mid - half - 8, 44, 8); box(g, GOLD, x - 22, mid - half - 8, 44, 3); for (const k of [-1, 1]) { box(g, '#6b4a24', x + k * 19 - 2, mid - half, 4, half * 2 + 2); box(g, '#ffe6a0', x + k * 19 - 2, mid - half, 1, half * 2 + 2); }
      const wide = j => j > half - 4 ? 2 : 2 + (W - 4) * Math.sqrt(Math.max(0, 1 - (j / (half - 3)) ** 2.6)); // j: how far from the outer end of a bulb
      range(half * 2, j => { const w = wide(j < half ? j : half * 2 - 1 - j); g.globalAlpha = .34; box(g, '#dff0ff', x - w, mid - half + j, 2 * w, 1); g.globalAlpha = 1; const low = j >= half && half * 2 - j <= q * (half - 7) + (n ? 1 : 0), up = j < half && half - j <= (1 - q) * (half - 7) + (n < 5 ? 3 : 0); if (low || up) { box(g, c, x - w + 1, mid - half + j, 2 * w - 2, 1); if (j % 3 === i % 3) { g.globalAlpha = .45; box(g, '#ffffff', x - w + 2 + j * 7 % Math.max(1, w * 2 - 5), mid - half + j, 2, 1); g.globalAlpha = 1; } } });
      if (pop && !calm || pop > .5) box(g, c, x - 1, mid - 2, 2, half); box(g, '#ffffff', x - W + 6, mid - half + 5, 2, 14); box(g, '#ffffff', x - W + 6, mid + 13, 2, 11); box(g, GOLD, x - 4, mid - 1, 8, 3);
      const Y = mid - half - 17 + (calm ? 0 : Math.sin(t * 1.6 + i) * 1.5); range(7, j => { const w = 6 - Math.abs(j - 3) * 1.8; box(g, '#1c1024', x - w - 1, Y - 5 + j * 2, 2 * w + 2, 2); box(g, c, x - w, Y - 5 + j * 2, 2 * w, 2); }); box(g, '#ffffff', x - 2, Y - 2, 2, 3);
      if (pop && !calm) { g.globalAlpha = pop; range(26, j => { const a = j * 2.4, d = (1 - pop) * 80 * (.4 + (j * 37 % 10) / 14); box(g, j % 3 ? c : '#fff6d8', x + Math.cos(a) * d, mid + Math.sin(a) * d * .8, 3, 3); }); g.globalAlpha = 1; }
    });
    if (!calm) range(24, i => { const u = (t * .03 + i * .137) % 1; g.globalAlpha = .5 * Math.sin(u * Math.PI); box(g, '#ffe6a0', (i * 83 + t * 3) % 400, 130 - u * 130, 1, 1); }); g.globalAlpha = 1;
  }
  function glass(c) { const o = Object.assign(document.createElement('canvas'), { width: 26, height: 32 }), g = o.getContext('2d'); box(g, '#8f6a2a', 3, 0, 20, 4); box(g, GOLD, 3, 0, 20, 2); box(g, '#8f6a2a', 3, 28, 20, 4); box(g, GOLD, 3, 28, 20, 2); range(24, j => { const w = 1 + 7 * Math.sqrt(Math.max(0, 1 - ((j < 12 ? j : 23 - j) / 12) ** 2.4)); box(g, '#cfe2f4', 13 - w, 4 + j, 2 * w, 1); if (j > 15 || j > 6 && j < 12) box(g, c, 14 - w, 4 + j, 2 * w - 2, 1); }); box(g, '#ffffff', 7, 6, 1, 6); return o; } // one hourglass, for the result window
  root.ChronosArt = { emblem, key, glass, paint, high, cog };
})(globalThis);
