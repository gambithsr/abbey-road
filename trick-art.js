// Sprites and skill icons of the eight characters of the Trickstar guild. Same rules as in heroes-art.js (60 x 56, facing left).
(function (root) {
  const { person, spikes, flame, pauldron } = root.HeroArt.kit;
  const INK = '#1a0e1e', GOLD = '#e3b34c', LITE = '#ffe6a0', WHITE = ['#fbf6ff', '#c9c0dc'];
  const heart = (p, x, y, c = '#e8405a') => { p.r(c, x, y, 2, 2); p.r(c, x + 3, y, 2, 2); p.r(c, x, y + 1, 5, 2); p.r(c, x + 1, y + 3, 3, 1); p.r(c, x + 2, y + 4, 1, 1); };
  const spade = (p, x, y, c = INK) => { p.r(c, x + 2, y, 1, 1); p.r(c, x + 1, y + 1, 3, 1); p.r(c, x, y + 2, 5, 2); p.r(c, x + 2, y + 4, 1, 2); };
  const card = (p, x, y, pip, c) => { p.r('#d9cbe6', x + 1, y, 8, 11); p.r('#fffaf4', x, y, 8, 11); pip(p, x + 2, y + 3, c); };
  const tile = (p, x, y, w, h, a, b) => { p.r('#d5dbe8', x + 1, y, w, h); p.r('#f7f9ff', x, y, w, h); const m = y + (h >> 1); p.r('#8c96ae', x + 1, m, w - 2, 1); const pips = (n, y0) => { const k = [[1], [0, 2], [0, 1, 2]][n - 1] || [0, 2], q = Math.max(2, (h / 2 - 3) / 2 | 0); for (const i of k) p.r(INK, x + 1 + Math.round(i * (w - 4) / 2), y0 + 1 + Math.round(i * q * .8), 2, 2); if (n > 3) for (const i of k) p.r(INK, x + 1 + Math.round((2 - i) * (w - 4) / 2), y0 + 1 + Math.round(i * q * .8), 2, 2); }; pips(a, y); pips(b, m + 1); };
  const stripes = (p, x, y, w, h, a, b) => { for (let i = 0; i < h; i += 2) p.r((i >> 1) % 2 ? a : b, x, y + i, w, 2); };

  Object.assign(root.HeroArt.list, {
    alice: p => person(p, { // blue dress, white apron, a sword out of a nonsense poem
      hair: ['#f7d774', '#c9962f', '#fff3b8'], long: 26, longW: 21, eye: '#d23fa8', skin: '#f9dcc6', skirt: ['#4f86e0', '#2c4f9e'], skirtW: 28, skirtL: 13, hem: '#cfe0ff', panel: '#ffffff', legs: '#ffffff', legs2: '#6a4a9a', boots: ['#2a2038', '#150f20', '#5a4a7a'], bootH: 5,
      top: ['#4f86e0', '#2c4f9e'], sleeve: ['#8ab4f7', '#4f86e0'], belt: '#ffffff', arm: [17, 27], arm2: [43, 29], smile: 1,
      mid(p) { p.t('#ffffff', 27, 24, 6, 6, 9); p.t('#ffffff', 26, 33, 8, 14, 10); p.r('#cfd8ea', 30, 35, 1, 8); p.r('#ffffff', 36, 32, 5, 4); p.r('#cfd8ea', 38, 35, 3, 4); stripes(p, 24, 46, 4, 3, '#ffffff', '#8a5fd0'); stripes(p, 31, 46, 4, 3, '#ffffff', '#8a5fd0'); heart(p, 24, 37, '#ff6bd0'); },
      front(p) { p.r(INK, 22, 6, 16, 2); for (let i = 0; i < 5; i++) { p.r(INK, 30 + i, 1 + i, 1, 7 - i); p.r(INK, 41 - i, 1 + i, 1, 7 - i); } p.r('#5a4a7a', 35, 4, 2, 3); p.r('#5a4a7a', 31, 3, 1, 3);
        p.l('#9a86c8', 16, 25, 7, 3, 3); p.l('#ffffff', 15, 24, 6, 3, 2); p.l('#ff9ae0', 17, 24, 9, 5, 1); p.t('#ffffff', 7, 0, 1, 5, 5); p.l(GOLD, 12, 28, 21, 24, 2); p.r('#d23fa8', 16, 25, 2, 2); p.l('#6a3f8a', 17, 27, 18, 32, 2);
        card(p, 45, 12, heart, '#ff4a9a'); card(p, 49, 27, spade, '#4a1a80'); card(p, 1, 36, spade, '#d23fa8'); p.r('#ff9ae0', 12, 10, 1, 1); p.r('#ff9ae0', 3, 14, 2, 2); p.r('#fff', 14, 17, 1, 1); },
    }),
    domino: p => person(p, { // black and white, with a tile as tall as he is
      hair: ['#f1f4fb', '#8c96ae', '#ffffff'], bob: 7, eye: '#3f8ad0', skin: '#efd0ba', cape: ['#2a2f42', '#161a28'], capeW: 32, capeL: 26, capeTrim: '#f1f4fb', skirt: ['#f1f4fb', '#b9c2d6'], skirtW: 20, skirtL: 12, hem: '#2a2f42', legs: '#2a2f42', legs2: '#161a28', boots: ['#f1f4fb', '#9aa4bc', '#6cc4f0'], bootH: 8,
      top: ['#2a2f42', '#161a28'], shirt: '#f1f4fb', sleeve: ['#f1f4fb', '#2a2f42'], glove: '#161a28', belt: '#6cc4f0', arm: [18, 29], arm2: [43, 25], blush: 0,
      mid(p) { for (const [x, y] of [[36, 36], [40, 41], [37, 45]]) p.r('#f1f4fb', x, y, 2, 2); p.r('#6cc4f0', 26, 24, 5, 2); p.r('#6cc4f0', 27, 26, 2, 4); },
      front(p) { p.e('#1f2434', 34, 9, 5, 5); p.t('#1f2434', 37, 9, 6, 5, 11); p.r('#1f2434', 30, 5, 8, 3); p.r('#4a5470', 33, 5, 4, 1); spikes(p, '#f1f4fb', [[24, 8, 21, 3], [27, 6, 26, 2]]); spikes(p, '#1f2434', [[33, 6, 35, 2], [37, 8, 42, 5]]);
        tile(p, 6, 14, 12, 39, 5, 3); p.r('#161a28', 17, 29, 3, 3); tile(p, 46, 8, 7, 13, 2, 1); tile(p, 51, 24, 6, 11, 1, 2); p.r('#8fdcff', 3, 10, 2, 2); p.r('#8fdcff', 44, 3, 1, 3); p.r('#8fdcff', 43, 4, 3, 1); p.r('#fff', 21, 12, 1, 1); },
    }),
    harlo: p => person(p, { // jester's cap with bells, torches in the air
      hair: ['#e8602a', '#a33718', '#ffb46a'], bob: 7, eye: '#7a35d0', skin: '#f3c9a6', cape: ['#7a3fc0', '#4a2280'], capeW: 26, capeL: 18, skirt: ['#ff9a2e', '#c2601a'], skirtW: 21, skirtL: 9, legs: '#7a3fc0', legs2: '#ff9a2e', boots: ['#ffce5a', '#c98a2a', '#7a3fc0'], bootH: 5,
      top: ['#ff9a2e', '#c2601a'], shirt: '#7a3fc0', sleeve: ['#7a3fc0', '#ff9a2e'], glove: '#ffffff', belt: '#ffe07a', arm: [14, 23], arm2: [46, 23], smile: 1,
      mid(p) { for (let i = 0; i < 4; i++) p.t(i % 2 ? '#7a3fc0' : '#ffce5a', 22 + i * 5, 40, 5, 1, 5); p.r('#ffffff', 23, 22, 14, 3); for (let i = 0; i < 4; i++) p.r('#ffce5a', 24 + i * 3, 24, 2, 2); p.r('#7a3fc0', 24, 39, 4, 9); p.r('#ff9a2e', 31, 39, 4, 9); },
      front(p) { p.t('#7a3fc0', 26, 2, 5, 13, 8); p.t('#ff9a2e', 35, 2, 5, 11, 8); p.l('#7a3fc0', 25, 3, 18, 1, 4); p.l('#7a3fc0', 18, 2, 14, 8, 3); p.l('#ff9a2e', 36, 3, 43, 2, 4); p.l('#ff9a2e', 43, 3, 47, 10, 3); p.r('#ffffff', 21, 9, 19, 2); p.e('#ffe07a', 15, 11, 1, 1); p.e('#ffe07a', 48, 13, 1, 1);
        for (const [x, y] of [[8, 13], [4, 32], [54, 18]]) { p.l('#8a5a34', x, y, x + 2, y + 9, 2); p.r('#ffce5a', x - 1, y, 4, 2); flame(p, x + 1, y - 5, 1); } p.r('#ffce5a', 10, 4, 1, 1); p.r('#ff9a2e', 50, 6, 1, 2); p.r('#ffce5a', 3, 24, 1, 1); },
    }),
    grin: p => person(p, { // the cat: striped hair and tail, and one grin too many
      hair: ['#5fc7a4', '#2f7f74', '#b8ffe0'], bob: 9, eye: '#ffd84a', skin: '#efcdb6', skirt: ['#6a3f9a', '#432468'], skirtW: 19, skirtL: 8, legs: '#432468', legs2: '#2b1546', boots: ['#2f7f74', '#1d544e', '#b8ffe0'], bootH: 8,
      top: ['#6a3f9a', '#432468'], shirt: '#b8ffe0', sleeve: ['#8a5cc0', '#6a3f9a'], glove: '#2f7f74', belt: '#ffd84a', arm: [15, 29], arm2: [42, 34], smile: 1,
      back(p) { const pts = [[36, 40], [44, 44], [51, 42], [55, 35], [54, 27], [49, 23]]; for (let i = 0; i < 5; i++) p.l(i % 2 ? '#b05cc8' : '#5fc7a4', ...pts[i], ...pts[i + 1], 5); p.e('#b8ffe0', 50, 23, 2, 2); },
      mid(p) { p.r('#ffd84a', 27, 22, 6, 2); p.e('#ffe98a', 28, 25, 1, 1); p.l('#b05cc8', 34, 24, 38, 37, 3); p.r('#5fc7a4', 35, 28, 4, 2); p.r('#5fc7a4', 36, 33, 4, 2); },
      front(p) { for (const x of [24, 37]) { p.t('#5fc7a4', x, 1, 2, 10, 7); p.t('#f0a0b8', x, 3, 1, 6, 5); } for (const [x, y, w] of [[28, 6, 2], [32, 6, 2], [35, 10, 4], [35, 15, 4]]) p.r('#b05cc8', x, y, w, 3); p.r('#8a2a4a', 22, 19, 6, 1); p.r('#8a2a4a', 21, 18, 1, 1); p.r('#8a2a4a', 28, 18, 1, 1); p.r('#ffffff', 23, 20, 1, 1);
        for (let i = 0; i < 3; i++) p.l('#ffffff', 13, 28 + i * 2, 7, 25 + i * 3, 1);
        for (let i = 0; i < 13; i++) { const y = 9 + Math.round(3.6 * Math.sin(Math.PI * i / 12)); p.r('#ffffff', 2 + i, y, 1, i > 1 && i < 11 ? 4 : 2); if (i % 3 === 1) p.r('#5a7a8a', 2 + i, y, 1, 3); } p.r('#ffd84a', 4, 3, 2, 3); p.r('#ffd84a', 11, 3, 2, 3); },
    }),
    barnaby: p => person(p, { // master of the ring: top hat, red tailcoat, whip
      hair: ['#3a2430', '#22131c', '#7a5462'], bob: 6, eye: '#7a4a2a', skin: '#e2ad88', cape: ['#c22a3a', '#7a1626'], capeW: 26, capeL: 25, capeTrim: GOLD, skirt: ['#c22a3a', '#7a1626'], skirtW: 21, skirtL: 10, legs: '#fbf3e4', legs2: '#cbbfa8', boots: ['#22131c', '#120a10', GOLD], bootH: 10,
      top: ['#c22a3a', '#7a1626'], shirt: '#fbf3e4', sleeve: ['#c22a3a', '#7a1626'], glove: '#ffffff', belt: GOLD, arm: [16, 20], arm2: [43, 28], blush: 0, smile: 1,
      mid(p) { p.r(INK, 26, 23, 4, 2); for (let i = 0; i < 3; i++) p.r(GOLD, 25 + (i % 1), 26 + i * 2, 1, 1); for (let i = 0; i < 3; i++) p.r(GOLD, 31, 26 + i * 2, 1, 1); },
      front(p) { p.r('#1f1622', 20, 7, 21, 3); p.r('#1f1622', 24, 1, 13, 7); p.r('#4a3850', 25, 2, 2, 4); p.r('#c22a3a', 24, 5, 13, 2); p.r(GOLD, 33, 3, 3, 4); p.r('#3a2430', 21, 18, 4, 2); p.r('#3a2430', 26, 18, 4, 2); p.r('#3a2430', 20, 17, 1, 2); p.r('#3a2430', 30, 17, 1, 2);
        pauldron(p, 38, 25, GOLD, '#a07428'); pauldron(p, 21, 25, GOLD, '#a07428'); p.l('#6b4326', 16, 20, 12, 12, 2); p.r(GOLD, 15, 20, 3, 2); const w = [[12, 12], [6, 6], [2, 14], [7, 22], [3, 31], [8, 40], [4, 48]]; for (let i = 0; i < 6; i++) p.l(i % 2 ? '#9a6a3c' : '#6b4326', ...w[i], ...w[i + 1], 2); p.r('#ffe07a', 2, 48, 3, 3); p.e('#ffe07a', 50, 22, 2, 2); p.r('#ffffff', 50, 16, 1, 3); p.r('#ffffff', 55, 22, 3, 1); p.r('#ffffff', 53, 18, 2, 1); },
    }),
    marion: p => person(p, { // puppeteer with a small wooden friend
      hair: ['#8a86a8', '#565272', '#cfcbe6'], long: 14, longW: 17, eye: '#a855ff', skin: '#f3d6cc', skirt: ['#3a2a5a', '#22163a'], skirtW: 27, skirtL: 17, panel: '#c9a4ff', hem: '#a855ff', legs: '#22163a', legs2: '#160d28', boots: ['#22163a', '#160d28', '#a855ff'], bootH: 4,
      top: ['#3a2a5a', '#22163a'], shirt: '#e6d4ff', sleeve: ['#5a4488', '#3a2a5a'], glove: '#e6d4ff', belt: '#a855ff', arm: [13, 21], arm2: [44, 21], blush: 0,
      mid(p) { for (let i = 0; i < 6; i++) p.r(i % 2 ? '#c9a4ff' : '#22163a', 18 + i * 4, 44, 3, 3); p.r('#ffffff', 26, 22, 7, 3); p.r('#a855ff', 28, 24, 2, 3); },
      front(p) { p.e('#8a86a8', 23, 4, 4, 4); p.e('#8a86a8', 38, 4, 4, 4); p.r('#cfcbe6', 21, 2, 3, 1); p.r('#cfcbe6', 36, 2, 3, 1); p.r('#a855ff', 22, 8, 4, 2); p.r('#a855ff', 36, 8, 4, 2);
        p.l('#8a5a34', 5, 19, 16, 19, 2); p.l('#8a5a34', 10, 16, 11, 23, 2); for (const [x, x2, y] of [[5, 5, 36], [10, 10, 30], [16, 15, 36]]) p.l('#e6d4ff', x, 21, x2, y, 1); p.e('#e0b483', 10, 33, 4, 4); p.r('#c0523f', 6, 28, 9, 2); p.t('#c0523f', 10, 24, 2, 7, 4); p.r(INK, 8, 32, 1, 2); p.r(INK, 11, 32, 1, 2); p.r('#c0523f', 8, 35, 4, 1); p.t('#4f86b0', 10, 38, 5, 9, 8); p.l('#e0b483', 6, 39, 4, 35, 2); p.l('#e0b483', 14, 39, 16, 35, 2); p.r('#e0b483', 7, 46, 2, 5); p.r('#e0b483', 11, 46, 2, 5); p.r('#6b4326', 5, 50, 4, 2); p.r('#6b4326', 10, 50, 4, 2);
        p.l('#e6d4ff', 45, 24, 47, 46, 1); p.l('#e6d4ff', 47, 23, 52, 40, 1); p.e('#c08bff', 53, 42, 1, 1); p.e('#c08bff', 47, 47, 1, 1); },
    }),
    theo: p => person(p, { // the host of a tea party that never ends
      hair: ['#e88a3a', '#a8561c', '#ffc88a'], bob: 9, eye: '#3f9a5a', skin: '#f6d3ba', cape: ['#2f7a6a', '#1c4d46'], capeW: 28, capeL: 25, capeTrim: '#f0c04a', skirt: ['#2f7a6a', '#1c4d46'], skirtW: 22, skirtL: 12, panel: '#f3e6c4', legs: '#8a4a7a', legs2: '#5c2c52', boots: ['#5b3a22', '#38220f', '#f0c04a'], bootH: 6,
      top: ['#f0c04a', '#b8862a'], shirt: '#f3e6c4', sleeve: ['#2f7a6a', '#1c4d46'], glove: '#f6d3ba', belt: '#8a4a7a', arm: [16, 26], arm2: [44, 29], smile: 1,
      mid(p) { p.r('#8a4a7a', 24, 22, 4, 4); p.r('#8a4a7a', 30, 22, 4, 4); p.r('#e88ac0', 28, 23, 2, 2); p.l('#2f7a6a', 35, 24, 36, 33, 3); },
      front(p) { p.r('#2c5a3c', 19, 7, 24, 3); p.t('#3f8a56', 32, 1, 18, 14, 7); p.r('#6fbf7a', 25, 2, 2, 4); p.r('#8a4a7a', 25, 5, 14, 3); p.r('#fffaf0', 34, 2, 6, 6); p.r(INK, 35, 4, 1, 3); p.r(INK, 37, 4, 2, 1); p.r(INK, 38, 5, 1, 2); p.l('#e8405a', 23, 6, 20, 2, 1); spikes(p, '#e88a3a', [[22, 12, 19, 15], [38, 14, 43, 16], [38, 18, 42, 21]]);
        p.e('#f7f2ff', 9, 27, 6, 5); p.r('#f7f2ff', 6, 21, 7, 2); p.r('#e88ac0', 8, 19, 3, 2); p.l('#f7f2ff', 4, 28, 0, 22, 2); p.r('#c9bfe0', 7, 32, 5, 1); heart(p, 7, 25, '#e88ac0'); for (let i = 0; i < 12; i++) p.r(i % 3 ? '#ffffff' : '#ffd8b0', Math.round(2 + Math.sin(i / 2) * 1.6), 19 - i, 1, 1);
        p.r('#f7f2ff', 45, 27, 8, 5); p.r('#f7f2ff', 53, 28, 2, 3); p.r('#a8562a', 46, 27, 6, 1); p.r('#e8c9f0', 43, 32, 12, 1); for (let i = 0; i < 8; i++) p.r('#ffffff', Math.round(48 + Math.sin(i / 1.6) * 1.4), 25 - i, 1, 1); },
    }),
    mabel: p => person(p, { // stage magician with a mirror and doves
      hair: ['#f6e3ee', '#c9a0bc', '#ffffff'], long: 18, longW: 18, eye: '#d8902a', skin: '#fbe0d0', cape: ['#f0c85a', '#b8862a'], capeW: 32, capeL: 24, capeTrim: '#ffffff', skirt: ['#ffffff', '#cfc4e0'], skirtW: 23, skirtL: 9, hem: '#f0c85a', legs: '#4a3a5a', legs2: '#33263f', boots: ['#ffffff', '#cfc4e0', '#f0c85a'], bootH: 8,
      top: ['#4a3a5a', '#33263f'], shirt: '#ffffff', sleeve: ['#ffffff', '#cfc4e0'], glove: '#f0c85a', belt: '#f0c85a', arm: [15, 27], arm2: [43, 19], smile: 1,
      mid(p) { p.r('#f0c85a', 26, 23, 4, 2); p.r('#ffffff', 27, 25, 2, 7); },
      front(p) { p.t('#4a3a5a', 36, 1, 8, 9, 5); p.r('#4a3a5a', 30, 5, 13, 2); p.r('#f0c85a', 32, 4, 9, 1); p.t('#ffe07a', 24, 6, 1, 5, 3); p.t('#ffe07a', 24, 8, 5, 1, 3);
        p.e('#b8862a', 9, 22, 7, 9); p.e('#ffe07a', 9, 22, 6, 8); p.e('#9fd4f0', 9, 22, 5, 7); p.l('#ffffff', 6, 24, 11, 17, 2); p.l('#dff4ff', 8, 28, 13, 21, 1); p.r('#b8862a', 9, 31, 2, 8); p.r('#ffe07a', 8, 12, 3, 2);
        p.l('#2a2038', 44, 19, 49, 9, 1); p.r('#ffffff', 49, 7, 2, 3); p.r('#ffe98a', 53, 6, 1, 3); p.r('#ffe98a', 52, 7, 3, 1); p.r('#ffffff', 48, 26, 6, 4); p.e('#ffffff', 47, 25, 2, 2); p.l('#ffffff', 50, 27, 56, 20, 3); p.l('#cfc4e0', 52, 28, 57, 24, 2); p.r(INK, 46, 24, 1, 1); p.r('#e8a03a', 44, 25, 2, 1); p.r('#cfc4e0', 53, 29, 4, 1); },
    }),
  });

  // skill icons, 24 x 24
  Object.assign(root.TrickIcons = {}, {
    alice(p) { for (let i = 0; i < 4; i++) { const x = 1 + i * 5, y = 8 - Math.round(4 * Math.sin((i + .5) / 4 * Math.PI)); p.r('#fffaf4', x, y + 2, 7, 13); p.r('#c9b6e0', x + 6, y + 3, 1, 12); if (i % 2) spade(p, x + 1, y + 6, '#4a1a80'); else heart(p, x + 1, y + 6, '#ff4a9a'); } p.l('#ff6bd0', 2, 21, 20, 18, 2); p.r('#fff', 20, 17, 2, 2); },
    domino(p) { tile(p, 14, 2, 8, 19, 3, 2); for (let i = 0; i < 13; i++) p.r(i % 5 ? '#f7f9ff' : '#d5dbe8', 5 + Math.round(i * .55), 7 + i, 7, 1); p.r(INK, 7, 9, 2, 2); p.r(INK, 9, 12, 2, 2); p.r(INK, 11, 16, 2, 2); for (let i = 0; i < 9; i++) p.r('#d5dbe8', 1 + i, 14 + Math.round(i * .55), 6, 3); p.r('#8fdcff', 2, 3, 2, 2); p.r('#8fdcff', 6, 1, 1, 3); p.r('#3a86c8', 1, 21, 21, 2); },
    harlo(p) { for (const [x, y] of [[3, 9], [7, 3], [12, 1], [17, 4], [20, 10]]) { p.r('#e8402a', x - 1, y + 1, 4, 4); p.r('#ffa03c', x, y, 2, 4); p.r('#fff0a0', x, y + 2, 2, 2); p.r('#8a5a34', x, y + 5, 2, 4); } p.r('#ffffff', 5, 18, 5, 3); p.r('#ffffff', 14, 18, 5, 3); p.r('#7a3fc0', 5, 21, 5, 2); p.r('#ff9a2e', 14, 21, 5, 2); },
    grin(p) { for (let i = 0; i < 3; i++) { p.l('#2f7f74', 5 + i * 6, 2, 1 + i * 6, 20, 4); p.l('#6fe3ae', 5 + i * 6, 2, 1 + i * 6, 20, 3); p.l('#ffffff', 6 + i * 6, 4, 3 + i * 6, 17, 1); } p.r('#ffd84a', 20, 3, 2, 3); p.r('#b05cc8', 19, 17, 3, 3); },
    barnaby(p) { p.t('#fff6c0', 12, 0, 4, 20, 19); p.t('#ffe07a', 12, 0, 2, 12, 19); p.e('#c22a3a', 12, 20, 10, 2); p.e('#ffe07a', 12, 19, 8, 1); p.t('#c22a3a', 12, 9, 1, 3, 3); p.t('#ffffff', 12, 7, 2, 7, 5); p.t('#ffffff', 12, 11, 7, 3, 4); p.r('#c22a3a', 10, 10, 4, 3); },
    marion(p) { p.l('#8a5a34', 3, 4, 19, 4, 3); p.l('#8a5a34', 11, 1, 11, 8, 3); p.r('#c08a50', 4, 4, 15, 1); for (const x of [4, 11, 19]) p.l('#e6d4ff', x, 7, x === 11 ? 11 : x < 11 ? 7 : 16, x === 11 ? 11 : 16, 1); p.e('#e0b483', 11, 13, 3, 3); p.r(INK, 10, 12, 1, 2); p.r(INK, 13, 12, 1, 2); p.t('#a855ff', 11, 16, 4, 10, 6); p.r('#e0b483', 6, 16, 2, 2); p.r('#e0b483', 16, 16, 2, 2); },
    theo(p) { p.e('#f7f2ff', 11, 13, 7, 6); p.r('#f7f2ff', 7, 6, 9, 2); p.r('#e88ac0', 10, 4, 3, 2); p.l('#f7f2ff', 5, 14, 1, 8, 2); p.l('#f7f2ff', 18, 10, 21, 13, 2); p.l('#f7f2ff', 21, 13, 18, 17, 2); heart(p, 9, 11, '#e8405a'); p.r('#c9bfe0', 7, 19, 9, 2); p.r('#ffd8b0', 1, 5, 1, 2); p.r('#ffffff', 2, 3, 1, 2); p.r('#ffd8b0', 1, 1, 1, 2); },
    mabel(p) { for (const [x, c] of [[4, '#7fb8dc'], [18, '#7fb8dc'], [11, '#9fd4f0']]) { const m = x === 11, h = m ? 20 : 15, y = m ? 2 : 5; p.r('#e3b34c', x - (m ? 5 : 3), y, m ? 11 : 7, h); p.r(c, x - (m ? 3 : 2), y + 2, m ? 7 : 5, h - 4); p.l('#ffffff', x - (m ? 2 : 1), y + 9, x + (m ? 2 : 1), y + 4, m ? 2 : 1); } p.r('#ffe98a', 10, 0, 3, 2); },
  });
})(globalThis);
