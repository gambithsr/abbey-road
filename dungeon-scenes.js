// The backgrounds of the seven dungeons. Same rules as in scenes.js: 400 x 225, the floor starts at y = 132, glows are lights that flicker on top.
(function (root) {
  const { painter } = root.Scenes.kit, W = 400, H = 225, G = 132, TAU = Math.PI * 2, range = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  // rows of stones hanging from the ceiling or standing on the floor
  const teeth = (p, cols, y, n, h, dir) => range(n, i => { const x = (i + p.R() * .8) * W / n, k = h * (.35 + p.R() * .75), w = 5 + k * .22; for (let j = 0; j < k; j++) { const q = w * (1 - j / k); p.r(cols[0], x - q, y + dir * j, q * 2, 1); p.r(cols[1], x - q, y + dir * j, q * .7, 1); } });
  const rough = (p, base, cols, y0 = G + 6) => { p.r(base, 0, y0 - 4, W, H); for (let x = 0; x < W; x += 3) p.r(base, x, y0 - 4 - p.R() * 5, 3, 6); range(420, i => { const y = y0 + p.R() ** .8 * (H - y0), k = (y - y0) / 90; p.r(cols[i % cols.length], p.R() * W, y, 4 + p.R() * 12 * (1 + k), 1 + k * 1.5); }); };
  const vein = (p, col, core, x, y, n, dx, dy) => range(n, i => { x += dx + (p.R() - .5) * 5; y += dy + (p.R() - .5) * 2; p.r(col, x - 2, y - 1, 6, 4); p.r(core, x, y, 3, 2); });

  Object.assign(root.Scenes.list, {
    volcano() {
      const p = painter(501), { r, R, disc, tri } = p, glows = [];
      p.sky(['#1c0a14', '#2e0e18', '#4a141a', '#74201a', '#a8361a', '#d85a1c']); range(9, i => { p.g.globalAlpha = .5; range(5, k => disc(['#241018', '#34161e'][k % 2], i * 52 + k * 12 - 20, 12 + (i % 3) * 9 + (k % 2) * 5, 15)); p.g.globalAlpha = 1; });
      const cone = (x, h, w, top, c, d) => { const y = 136 - h; for (let i = 0; i < h; i++) { const q = top + (w - top) * (i / h) ** 1.25; r(c, x - q, y + i, q * 2, 1); r(d, x - q, y + i, q * .7, 1); } r('#ffcf5a', x - top, y - 1, top * 2, 3); range(4, k => { let X = x + (k - 1.5) * top * .7; range(h * .8 | 0, i => { X += (k - 1.5) * .35 + (R() - .5) * 1.6; r('#e8501c', X - 1, y + i, 4 - i / h * 2, 1); if (i % 3) r('#ffb84a', X, y + i, 1, 1); }); }); range(30, i => { const a = R(); r(['#ffe98a', '#ff9a2e', '#e8501c'][i % 3], x + (R() - .5) * (14 + a * 60), y - a * 46, 2, 2 + R() * 3); }); glows.push([x, y - 4, 60, '#ff7a2a', .5]); };
      cone(70, 78, 92, 11, '#2c141c', '#40202a'); cone(334, 92, 108, 14, '#241018', '#381a24'); p.ridge('#1c0c14', 124, 8, .05);
      r('#e8501c', 0, 128, W, 14); range(120, i => r(['#ff9a2e', '#ffcf5a', '#c8401c'][i % 3], R() * W, 128 + R() * 13, 4 + R() * 16, 1)); teeth(p, ['#1c0c14', '#34181e'], 140, 9, 26, -1);
      rough(p, '#34202a', ['#402832', '#2a1822', '#4c303a']); range(7, i => vein(p, '#8a2418', '#ff9a2e', R() * W, 146 + i * 11, 12 + i * 2, 5, (R() - .5) * 2)); for (const [x, y, n] of [[44, 206, 26], [352, 212, 30], [204, 150, 16]]) range(n * .5 | 0, i => { const q = Math.sqrt(1 - ((i - n / 4) / (n / 4)) ** 2) * n; r(i < 2 ? '#1c0c14' : i % 3 ? '#ff7a2a' : '#ffb84a', x - q, y + i - n / 4, q * 2, 1); }); glows.push([44, 206, 50, '#ff7a2a', .35], [352, 212, 56, '#ff7a2a', .35]);
      p.fade('40,8,8', .3); return { c: p.c, glows, mote: '#ff9a3a' };
    },
    icecave() {
      const p = painter(502), { r, R, disc } = p;
      p.sky(['#0e1c3c', '#152a52', '#1f3f70', '#2e5a90', '#4480b0'], 140); range(70, i => { const x = R() * W, y = R() * 130, n = 8 + R() * 26; p.g.globalAlpha = .16; for (let k = 0; k < n; k++) r(i % 2 ? '#a4d8f2' : '#0a1430', x + k, y + k * .6, n * .7, 1); }); p.g.globalAlpha = 1;
      range(3, i => { p.g.globalAlpha = .16; disc('#bff0ff', 206, 78, 62 - i * 15); }); p.g.globalAlpha = 1; range(40, i => r('#dff8ff', 176 + R() * 60, 40 + R() * 80, 1, 1)); // light falls through a hole in the ceiling
      const crystal = (x, y, h, w, lean, c) => { for (let i = 0; i < h; i++) { const q = i > h * .8 ? w * (1 - (i - h * .8) / (h * .2)) : w * (.7 + .3 * i / h / .8), X = x + lean * i / h; r(c[0], X - q, y - i, q * 2, 1); r(c[1], X - q, y - i, q * .8, 1); r(c[2], X - q, y - i, 1, 1); } }, A = ['#3a7ab4', '#7fc4e8', '#e6faff'], B = ['#24508a', '#4a8cc0', '#a4d8f2'];
      for (const [x, h, w, l] of [[20, 78, 11, 14], [48, 56, 8, 22], [96, 44, 7, -8], [286, 48, 7, 9], [338, 66, 10, -14], [376, 88, 13, -20]]) crystal(x, 140, h, w, l, B); for (const [x, h, w, l] of [[2, 60, 12, 20], [70, 36, 7, 12], [312, 38, 8, -10], [398, 58, 12, -18]]) crystal(x, 142, h, w, l, A);
      teeth(p, ['#4a8cc0', '#c8ecfa'], 0, 22, 52, 1); r('#a4d8f2', 0, 0, W, 4);
      p.floor(['#5a98c4', '#6cabd2', '#4c88b6'], '#a4d8f2', .4, '#e6faff', '#3a70a4'); range(26, i => { const x = R() * W, y = 146 + R() * 74; p.g.globalAlpha = .5; range(16, k => r('#e6faff', x + k * 2, y - k * .4, 3, 1)); }); p.g.globalAlpha = 1; range(9, i => r('#dff2fc', R() * W, 140 + R() * 6, 22 + R() * 30, 3));
      p.fade('10,24,60', .4); return { c: p.c, glows: [[206, 70, 90, '#a8ecff', .28], [376, 70, 40, '#8fe0ff', .25], [20, 80, 36, '#8fe0ff', .25]], mote: '#e6faff' };
    },
    quarry() {
      const p = painter(503), { r, R, disc } = p, glows = [];
      p.sky(['#8a8296', '#a2989e', '#bcaea6', '#d4c2ae', '#e6d4b8']); disc('#f8ecd0', 90, 30, 11);
      range(5, i => { const y = 34 + i * 21, c = ['#8a7a78', '#7c6c6c', '#6e6062', '#605458', '#54484e'][i]; for (let x = 0; x < W; x++) { const k = Math.abs(x - 210) / 210, Y = y + (1 - k) ** 1.5 * 62 + Math.sin(x * .3 + i) * 1.5; r(c, x, Y, 1, H); r('#a8988e', x, Y, 1, 2); } range(24, k => r('#4a4048', R() * W, y + 30 + R() * 30, 5 + R() * 9, 1)); });
      const post = (x, y, h) => { r('#5a3a24', x, y, 6, h); r('#8a6238', x, y, 2, h); }; post(286, 24, 118); post(330, 24, 118); range(8, i => range(44, k => r('#7a5230', 288 + (i % 2 ? k : 44 - k), 26 + i * 14 + k * 14 / 44, 2, 2))); r('#7a5230', 250, 22, 124, 6); r('#a87a48', 250, 22, 124, 2); range(62, i => r('#3a3038', 256, 28 + i, 1, 1)); r('#4a4f63', 246, 90, 21, 13); r('#8d95ac', 246, 90, 21, 3); disc('#6b7288', 256, 24, 5); // a crane that still holds a load
      r('#241a20', 30, 86, 44, 56); post(26, 82, 60); post(72, 82, 60); r('#7a5230', 22, 80, 60, 7); r('#a87a48', 22, 80, 60, 2); r('#ffe08a', 49, 92, 5, 7); glows.push([51, 95, 34, '#ffc860', .5]);
      rough(p, '#7a6a64', ['#8a7a72', '#6a5c5a', '#9a8a7e']); for (const y of [152, 164]) { r('#4a4f63', 0, y, W, 2); r('#a9b1c4', 0, y, W, 1); } range(20, i => r('#5a3a24', i * 21, 149, 6, 20)); r('#4a4f63', 0, 152, W, 1); r('#4a4f63', 0, 164, W, 1);
      r('#3a3f50', 116, 126, 38, 20); r('#6b7288', 116, 126, 38, 4); range(5, i => disc(['#beb2ae', '#857a80'][i % 2], 121 + i * 7, 124 - (i % 2) * 3, 5)); disc('#241a20', 124, 149, 5); disc('#241a20', 146, 149, 5); disc('#8d95ac', 124, 149, 2); disc('#8d95ac', 146, 149, 2); range(16, i => { const x = R() * W, y = 176 + R() * 44; disc('#5a4e50', x, y + 1, 4); disc('#a89a90', x, y - 1, 3); });
      p.fade('40,28,30', .35); return { c: p.c, glows, mote: '#e6d4b8' };
    },
    canyon() {
      const p = painter(504), { r, R, disc } = p;
      p.sky(['#2f8a8a', '#48a69a', '#6cc0a8', '#98d8b8', '#c8ecc8', '#eef8d8'], 142); range(16, i => { const y = 10 + R() * 90, x = R() * W; range(70, k => r('#ffffff', x + k * 1.4, y + Math.sin(k / 9 + i) * 4, 3, k % 3 ? 1 : 2)); });
      const mesa = (x, w, y, c) => { for (let j = y; j < 150; j++) { const o = Math.sin(j * .25 + x) * 3 + (j - y) * .12; r(c[(j / 7 | 0) % c.length], x - w - o, j, (w + o) * 2, 1); r(c[3], x - w - o, j, 3, 1); } r(c[3], x - w - 2, y - 2, w * 2 + 4, 3); }, C = ['#c88a58', '#b87848', '#d49a68', '#f0c08a'], D = ['#a8906c', '#98805e', '#b4a07a', '#d8c498'];
      mesa(150, 20, 66, D); mesa(236, 28, 54, D); mesa(290, 14, 80, D); mesa(20, 56, 22, C); mesa(384, 60, 14, C); mesa(104, 16, 92, C); mesa(312, 15, 96, C); p.ridge('#c8986a', 131, 4, .05);
      range(46, i => { const x = 76 + i * 5.4, y = 62 + Math.sin(i / 45 * Math.PI) * 26; r('#6b4326', x, y, 5, 3); r('#a87a48', x, y, 4, 1); if (i % 3 === 0) r('#6b4326', x, y - 9, 1, 9); r('#8a6238', x, y - 9 + (i % 3) * .6, 6, 1); }); // the rope bridge
      for (const [x, y] of [[70, 38], [346, 34]]) { r('#5a3a24', x, y - 20, 2, 26); range(16, k => r(k % 4 < 2 ? '#e05a4a' : '#f6e6c8', x + 2 + k * 1.6, y - 20 + Math.sin(k / 3) * 2, 2, 7 - k * .3)); }
      r('#c8986a', 0, G + 4, W, 95); range(480, i => r(['#d8aa7a', '#b88858', '#e6bc8c'][i % 3], R() * W, G + 6 + R() * 86, 6 + R() * 20, 1)); range(11, i => { const x = R() * W, y = 142 + R() * 70; disc('#8a5a3a', x, y + 1, 5); disc('#c88a58', x, y - 1, 5); r('#f0c08a', x - 3, y - 5, 5, 1); }); range(22, i => { const x = R() * W, y = 142 + R() * 74; range(4, k => r(k % 2 ? '#7a9a4a' : '#a8c060', x + k * 2, y - 4 - k % 3, 1, 5)); });
      p.fade('70,40,24', .3); return { c: p.c, glows: [[196, 40, 90, '#f0ffd8', .2]], mote: '#e6fff4' };
    },
    sanctum() {
      const p = painter(505), { r, R, disc } = p, glows = [[200, 56, 84, '#fff6c0', .35]];
      p.sky(['#e8cf94', '#f0dca8', '#f6e6bc', '#fbf0d2', '#fff8e6'], 144); p.g.globalAlpha = .35; range(24, i => { const a = i / 24 * TAU; if (i % 2) { p.g.fillStyle = '#ffffff'; p.g.beginPath(); p.g.moveTo(200, 56); p.g.lineTo(200 + Math.cos(a) * 330, 56 + Math.sin(a) * 330); p.g.lineTo(200 + Math.cos(a + .13) * 330, 56 + Math.sin(a + .13) * 330); p.g.fill(); } }); p.g.globalAlpha = 1;
      disc('#c8963c', 200, 56, 41); disc('#ffe6a0', 200, 56, 38); range(16, i => { const a = i / 16 * TAU; range(16, k => r('#c8963c', 200 + Math.cos(a) * (20 + k), 56 + Math.sin(a) * (20 + k), 1, 1)); disc(['#fff', '#ffc94a', '#a4d8f2', '#ffb0a0'][i % 4], 200 + Math.cos(a + .2) * 29, 56 + Math.sin(a + .2) * 29, 3); }); disc('#c8963c', 200, 56, 18); disc('#fffdf0', 200, 56, 16); disc('#e0901c', 200, 56, 8); disc('#1a0e1e', 200, 56, 3); // the window is an eye, of course
      const pillar = (x, w, c) => { r(c[0], x, 0, w, 140); r(c[1], x, 0, w * .35, 140); range(3, i => r(c[2], x + w * (.4 + i * .2), 12, 1, 116)); r(c[3], x - 4, 10, w + 8, 5); r(c[3], x - 4, 126, w + 8, 14); r(c[1], x - 4, 126, w + 8, 3); }, P = ['#dcc48c', '#fff4d4', '#b89a5c', '#e3b34c'], Q = ['#c8ae78', '#ecd8a4', '#a88a50', '#c89a3c'];
      for (const x of [104, 280]) pillar(x, 14, Q); for (const x of [52, 326]) pillar(x, 22, P); for (const x of [-8, 380]) pillar(x, 30, P); range(5, i => { const x = 78 + i * 61; r('#8f5f14', x, 0, 1, 22 + (i % 2) * 14); disc('#e3b34c', x, 26 + (i % 2) * 14, 5); disc('#fff', x, 26 + (i % 2) * 14, 3); glows.push([x, 26 + (i % 2) * 14, 24, '#fff0a0', .3]); });
      p.floor(['#f4e6c0', '#e8d6a8', '#fbf2d8'], '#c8ac6c', .1, '#ffffff', '#d4bc84'); range(48, y => r(y % 9 ? '#fff6da' : '#e3b34c', 168 - y * 1.1, 140 + y * 1.8, 64 + y * 2.2, 2)); for (const x of [146, 250]) { r('#8f5f14', x, 112, 4, 30); r('#e3b34c', x - 7, 108, 18, 5); range(3, i => { r('#fff', x - 6 + i * 6, 101, 3, 7); r('#ffc94a', x - 5 + i * 6, 97, 1, 4); }); glows.push([x + 2, 100, 30, '#ffd070', .45]); }
      p.fade('150,100,40', .28); return { c: p.c, glows, mote: '#ffffff' };
    },
    crypt() {
      const p = painter(506), { r, R, disc } = p, glows = [];
      r('#17102a', 0, 0, W, H); for (let y = 0; y < 140; y += 9) for (let x = (y / 9 % 2) * 9 - 9; x < W; x += 18) { r(['#251a40', '#2c204a', '#221838'][R() * 3 | 0], x, y, 17, 8); r('#3a2c5c', x, y, 17, 1); }
      const nook = (x, y, full) => { r('#0c0818', x, y, 40, 26); r('#4a3a70', x - 2, y - 3, 44, 3); r('#4a3a70', x - 2, y + 26, 44, 4); if (full) { disc('#c8bcd8', x + 9, y + 16, 5); r('#c8bcd8', x + 7, y + 19, 5, 4); r('#0c0818', x + 6, y + 15, 2, 3); r('#0c0818', x + 10, y + 15, 2, 3); range(4, i => r('#a89cc0', x + 17 + i * 5, y + 19 - i % 2, 4, 2)); r('#c8bcd8', x + 16, y + 23, 20, 2); } else { r('#5a4a78', x + 5, y + 15, 30, 11); r('#7a68a0', x + 5, y + 15, 30, 3); r('#a890d0', x + 18, y + 18, 3, 7); r('#a890d0', x + 16, y + 20, 7, 2); } };
      range(3, i => range(2, k => { nook(14 + i * 48, 26 + k * 46, (i + k) % 2); nook(252 + i * 48, 26 + k * 46, (i + k + 1) % 2); }));
      for (let i = 0; i < 40; i++) r('#0a0616', 200 - 28 * Math.sqrt(Math.max(0, 1 - (1 - i / 40) ** 2)), 22 + i, 56 * Math.sqrt(Math.max(0, 1 - (1 - i / 40) ** 2)), 1); r('#0a0616', 172, 62, 56, 80); range(24, i => { const a = Math.PI + i / 23 * Math.PI; r('#6a58a0', 197 + Math.cos(a) * 32, 58 + Math.sin(a) * 38, 7, 6); }); r('#6a58a0', 164, 60, 8, 80); r('#6a58a0', 228, 60, 8, 80); range(6, i => r('#2a1f48', 178 - i * 1.5, 136 - i * 7, 44 + i * 3 - i * 6, 3)); r('#c890ff', 194, 84, 3, 4); r('#c890ff', 203, 84, 3, 4); // something is already waiting on the stairs
      const candle = (x, y) => { r('#e6dcc8', x, y, 4, 12); r('#b8a890', x + 3, y, 1, 12); r('#b48aff', x, y - 6, 4, 6); r('#fff', x + 1, y - 4, 2, 4); glows.push([x + 2, y - 4, 30, '#a870ff', .5]); }; for (const [x, y] of [[156, 128], [148, 132], [240, 128], [248, 133], [8, 124], [388, 124], [62, 13 + 4], [336, 17]]) candle(x, y);
      p.floor(['#3a2c5c', '#443468', '#322650'], '#5a4a80', .25, '#6a8a6a', '#241a3c'); for (const [x, w] of [[30, 46], [322, 50]]) { r('#1c1230', x, 176, w + 10, 26); r('#5a4a80', x, 170, w, 24); r('#7a68a8', x, 170, w, 4); range(3, i => r('#a890d0', x + 8, 178 + i * 4, w - 16, 1)); } range(14, i => { p.g.globalAlpha = .1; range(9, k => disc('#c8b0ff', (i * 61 + k * 14) % 430 - 14, 136 + (i % 4) * 12 + (k % 2) * 3, 9)); }); p.g.globalAlpha = 1;
      p.fade('10,4,30', .4); return { c: p.c, glows, mote: '#c8a4ff' };
    },
    wastes() {
      const p = painter(507), { r, R, disc } = p, glows = [];
      p.sky(['#12061e', '#240c38', '#3e1456', '#642070', '#94347e', '#c8588c']); range(90, i => r(['#ffd0f8', '#c890ff'][i % 2], R() * W, R() * 90, 1, 1));
      range(260, i => { const a = i * .16, k = 6 + i * .32; p.g.globalAlpha = .75; r(['#ff9af0', '#b848c0', '#7a2a9a'][i % 3], 292 + Math.cos(a) * k, 48 + Math.sin(a) * k * .5, 5, 2); }); p.g.globalAlpha = 1; range(12, i => r('#08020e', 292 - Math.sqrt(144 - i * i) * 1.5, 48 - i * .6, Math.sqrt(144 - i * i) * 3, 1)); range(12, i => r('#08020e', 292 - Math.sqrt(144 - i * i) * 1.5, 48 + i * .6, Math.sqrt(144 - i * i) * 3, 1)); glows.push([292, 48, 80, '#ff6bd0', .35]); // the hole in the sky
      const isle = (x, y, w, top) => { for (let i = 0; i < w * .6; i++) { const q = w * (1 - i / (w * .6)) ** .7 + Math.sin(i * 1.3 + x) * 2; r('#3a2448', x - q, y + i, q * 2, 1); r('#58386a', x - q, y + i, q * .6, 1); } r('#8a5a88', x - w, y - 2, w * 2, 3); top(x, y - 2); };
      const house = (x, y) => { r('#6a4a70', x - 9, y - 14, 18, 14); r('#8a6488', x - 9, y - 14, 5, 14); range(9, i => r('#b8486a', x - 12 + i * 1.2, y - 14 - i, 24 - i * 2.4, 1)); r('#ffd0f8', x + 1, y - 9, 4, 5); }, tree = (x, y) => { r('#2a1830', x - 1, y - 24, 3, 24); range(5, i => range(9, k => r('#2a1830', x + (i % 2 ? k : -k), y - 9 - i * 4 - k * .8, 2, 1))); };
      isle(70, 62, 34, (x, y) => { house(x - 8, y); tree(x + 18, y); }); isle(160, 34, 17, tree); isle(362, 92, 26, (x, y) => house(x, y)); isle(214, 82, 13, (x, y) => r('#8a7a98', x - 4, y - 12, 8, 12)); range(30, i => { const x = R() * W, y = 16 + R() * 106, n = 2 + R() * 4; r('#3a2448', x, y, n * 2, n); r('#8a5a88', x, y, n * 2, 1); });
      p.ridge('#2c1438', 122, 6, .035); p.ridge('#3c1e48', 131, 4, .06, 2); for (const x of [18, 118, 268, 386]) { r('#1c0c26', x, 104, 4, 34); range(4, i => range(12, k => r('#1c0c26', x + 1 + (i % 2 ? k : -k), 122 - i * 6 - k * .9, 2, 1))); }
      rough(p, '#4a2a54', ['#5a3664', '#3c2046', '#6a4474']); range(6, i => vein(p, '#2a0e38', '#ff6bd0', R() * W, 148 + i * 12, 11 + i * 2, 5, (R() - .5) * 2)); for (const [x, y] of [[52, 178], [338, 190]]) { r('#8a7a98', x, y - 15, 13, 17); r('#b8a8c4', x, y - 15, 4, 17); r('#3c2046', x + 4, y - 10, 6, 1); r('#3c2046', x + 4, y - 7, 6, 1); }
      p.fade('26,4,40', .4); return { c: p.c, glows, mote: '#ff9af0' };
    },
  });
})(globalThis);
