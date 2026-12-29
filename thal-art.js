// Act 2: sprites of the eight Thal characters and of the placeholder enemies, plus the characters' skill icons.
// Same rules as in heroes-art.js (60 x 56, facing left) and enemies-art.js (facing right).
(function (root) {
  const { person, spikes, flame, pauldron } = root.HeroArt.kit;
  const INK = '#1a0e1e', GOLD = '#e3b34c', LITE = '#ffe6a0', MARBLE = ['#f7f2e6', '#cfc4ae'], SKIN = '#e9b894', BRONZE = ['#c8873e', '#8a5522', '#f0c078'];
  const wreath = (p, c = '#7fae4a', d = '#4f7d34') => { for (let i = 0; i < 7; i++) { p.r(i % 2 ? c : d, 21 + i * 3, 9 - (i === 3 ? 1 : 0), 3, 2); p.r(c, 22 + i * 3, 8 - (i % 2), 1, 1); } };
  const sandals = ['#b98a4a', '#7d5a2c', GOLD], drape = (p, c, d) => { p.l(c, 24, 24, 35, 33, 3); p.l(d, 25, 27, 34, 34, 1); };
  const keyHem = (p, x, y, w, c = GOLD) => { for (let i = 0; i < w; i += 4) { p.r(c, x + i, y, 3, 1); p.r(c, x + i, y + 1, 1, 1); } };

  Object.assign(root.HeroArt.list, {
    kallista: p => person(p, { // moon huntress with a silver bow
      hair: ['#e9eef6', '#aab6cf', '#ffffff'], long: 24, longW: 18, eye: '#5a7fd0', skin: '#f3d0b4', cape: ['#7d93c4', '#4f6296'], capeW: 26, capeL: 20, skirt: [MARBLE[0], MARBLE[1]], skirtW: 21, skirtL: 10, hem: '#b9c7e6', boots: ['#d9dfec', '#96a1ba', '#fff'], bootH: 9,
      top: MARBLE, sleeve: ['#f3d0b4', '#d9a78a'], glove: '#96a1ba', belt: '#b9c7e6', arm: [15, 27], arm2: [22, 27],
      mid(p) { p.l('#7d93c4', 35, 24, 26, 33, 2); }, front(p) { p.r('#dfe7f6', 22, 9, 16, 1); for (let i = 0; i < 7; i++) p.r('#ffffff', 27 + (i < 4 ? 3 - i : i - 3), 2 + i, 2, 1); p.r('#8a5a34', 39, 18, 5, 16); p.r('#6b4326', 42, 18, 2, 16); for (const [x, c] of [[39, '#ffe98a'], [41, '#fff'], [43, '#ffe98a']]) { p.l(c, x, 12, x, 18, 1); p.r(c, x - 1, 12, 3, 2); }
        for (let i = 0; i <= 44; i++) { const t = i / 22 - 1, x = 7 + t * t * 9; p.r(i % 9 < 2 ? '#8fa4cc' : '#f4f8ff', Math.round(x), Math.round(28 + t * 22), 3, 1); } p.l('#dfe7f6', 17, 6, 17, 50, 1); p.l('#ffe98a', 2, 28, 22, 28, 1); p.r('#fff6c0', 1, 27, 3, 3); p.e('#fff6c0', 5, 14, 1, 1); p.e('#fff6c0', 49, 10, 1, 1); },
    }),
    pyrrhos: p => person(p, { // the fire thief: broken chains, a torch that does not go out
      hair: ['#7a3a22', '#4a2014', '#c0693a'], eye: '#e8702a', skin: '#d99f78', bob: 6, cape: ['#a8482a', '#6b2a1c'], capeW: 32, capeL: 25, capeTrim: '#ff9a2e', skirt: ['#efe3cc', '#c0a988'], skirtW: 19, skirtL: 12, hem: '#a8482a', legs: '#d99f78', legs2: '#b07652', boots: ['#8a5a34', '#5b3a22', BRONZE[0]], bootH: 7,
      top: ['#d99f78', '#b07652'], sleeve: ['#d99f78', '#b07652'], glove: '#6f7484', belt: BRONZE[0], arm: [15, 24], arm2: [42, 32], blush: 0,
      mid(p) { p.l('#a8482a', 25, 23, 35, 33, 4); p.l('#6b2a1c', 27, 26, 35, 34, 1); p.r('#8a4a30', 27, 28, 2, 1); }, front(p) { spikes(p, '#7a3a22', [[23, 8, 20, 4], [27, 6, 26, 1], [32, 6, 35, 1], [37, 8, 42, 5], [38, 13, 43, 14]]); spikes(p, '#ff9a2e', [[24, 7, 21, 4, 1], [28, 5, 27, 1, 1], [36, 7, 41, 5, 1]]);
        p.l('#8a5a34', 17, 38, 12, 20, 3); p.r(BRONZE[0], 9, 18, 7, 3); flame(p, 12, 13, 2); for (let i = 0; i < 4; i++) p.r(i % 2 ? '#b7bccb' : '#6f7484', 43 + (i % 2), 36 + i * 3, 3, 3); for (let i = 0; i < 3; i++) p.r(i % 2 ? '#b7bccb' : '#6f7484', 16 + (i % 2), 28 + i * 3, 3, 3); p.r('#ffce5a', 6, 6, 1, 2); p.r('#ff9a2e', 20, 3, 1, 2); p.r('#ffce5a', 4, 17, 1, 1); },
    }),
    orphion: p => person(p, { // singer with the golden lyre
      hair: ['#d9a53e', '#a06f22', '#ffe08a'], eye: '#3f9a78', bob: 9, cape: ['#4fa88a', '#2c6f5c'], capeW: 34, capeTrim: GOLD, skirt: [MARBLE[0], MARBLE[1]], skirtW: 22, skirtL: 17, hem: '#4fa88a', boots: sandals, bootH: 4,
      top: MARBLE, sleeve: MARBLE, belt: GOLD, arm: [17, 27], arm2: [22, 29], smile: 1,
      mid(p) { drape(p, '#4fa88a', '#2c6f5c'); keyHem(p, 20, 47, 20); }, front(p) { wreath(p); p.r('#d9a53e', 20, 13, 2, 6);
        p.l(GOLD, 6, 14, 5, 26, 3); p.l(GOLD, 18, 14, 18, 26, 3); p.l(GOLD, 4, 11, 7, 15, 2); p.l(GOLD, 20, 11, 17, 15, 2); p.t(GOLD, 12, 26, 15, 10, 7); p.t('#a06f22', 12, 28, 9, 6, 4); p.r(LITE, 6, 17, 13, 2); for (let i = 0; i < 4; i++) p.r('#fff6d8', 8 + i * 3, 19, 1, 9); p.r('#8ff0c4', 3, 6, 2, 5); p.r('#8ff0c4', 1, 10, 3, 2); p.r('#8ff0c4', 25, 2, 1, 4); p.r('#8ff0c4', 23, 5, 3, 1); },
    }),
    nikandra: p => person(p, { // herald of victory: wings and a laurel wreath
      hair: ['#b5552e', '#7a331c', '#ea9a5e'], long: 20, longW: 17, eye: '#c08a2a', skirt: ['#fbf4e2', '#d3c19a'], skirtW: 24, skirtL: 13, hem: GOLD, legs: SKIN, legs2: '#c98f6a', skin: '#efc3a0', boots: [GOLD, '#a87a28', LITE], bootH: 9,
      top: [GOLD, '#a87a28'], sleeve: ['#efc3a0', '#c98f6a'], glove: '#a87a28', arm: [17, 26], arm2: [42, 26], smile: 1,
      back(p) { for (let i = 0; i < 9; i++) { p.l(i % 2 ? '#f4ead0' : '#fffaf0', 35, 26, 58 - i * 1.6, 5 + i * 5, 3); } p.l('#d9c48a', 36, 24, 56, 5, 2); for (let i = 0; i < 6; i++) p.l(i % 2 ? '#e6d8b4' : '#f4ead0', 27, 26, 5 + i * 2, 12 + i * 5, 3); },
      mid(p) { p.t(LITE, 28, 24, 7, 5, 5); p.r('#a87a28', 27, 29, 5, 1); p.l('#c8402e', 35, 24, 37, 44, 2); }, front(p) { wreath(p, '#e8c65a', '#b88a2c'); p.l('#8a5a34', 12, 8, 16, 52, 2); p.t('#f6f2e4', 12, 0, 2, 7, 6); p.t('#f6f2e4', 12, 5, 7, 2, 4); p.l('#c8402e', 14, 12, 7, 15, 3); p.l('#c8402e', 7, 15, 4, 21, 2); p.r(GOLD, 11, 10, 4, 2); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.3; p.r(i % 2 ? '#e8c65a' : '#7fae4a', Math.round(44 + Math.cos(a) * 5), Math.round(23 + Math.sin(a) * 5), 2, 2); } },
    }),
    sibylla: p => person(p, { // the oracle: blindfold, veil and temple smoke
      hair: ['#4b3560', '#2c1e3c', '#8a6fae'], long: 28, longW: 20, eye: '#ffe98a', skin: '#e4b594', cape: ['#f3e6b8', '#c9b06a'], capeW: 34, skirt: ['#fbf6e2', '#d8c998'], skirtW: 23, skirtL: 17, panel: '#8a6fae', hem: GOLD, boots: sandals, bootH: 3,
      top: ['#fbf6e2', '#d8c998'], sleeve: ['#f3e6b8', '#c9b06a'], arm: [15, 26], arm2: [43, 24], blush: 0, back(p) { p.e('#e6d391', 32, 13, 12, 11); },
      front(p) { p.t('#f3e6b8', 32, 2, 12, 21, 5); p.r('#f3e6b8', 38, 6, 4, 18); p.r(GOLD, 22, 7, 17, 1); p.r('#f7f0d8', 20, 14, 15, 4); p.r('#cdb673', 20, 17, 15, 1); p.r('#cdb673', 34, 15, 4, 2); p.e(GOLD, 26, 16, 2, 1); p.r('#8a4fd0', 26, 15, 1, 2); p.r(GOLD, 29, 2, 2, 4); p.r('#fff6c0', 29, 1, 2, 2);
        p.t(BRONZE[0], 11, 30, 13, 6, 4); p.r(BRONZE[2], 5, 29, 13, 1); p.l(BRONZE[1], 8, 34, 5, 52, 1); p.l(BRONZE[1], 14, 34, 17, 52, 1); p.l(BRONZE[1], 11, 34, 11, 51, 1); for (let i = 0; i < 24; i++) { const x = 11 + Math.sin(i / 3.2) * (2 + i * .14); p.r(i % 4 ? '#cdb6ea' : '#ffffff', Math.round(x), 28 - i, i < 14 ? 3 : 2, 1); } p.e('#fff0a0', 47, 21, 3, 3); p.r('#ffffff', 46, 19, 2, 2); p.r('#ffe98a', 47, 14, 1, 3); p.r('#ffe98a', 52, 21, 3, 1); },
    }),
    athenais: p => person(p, { // crested helmet, round shield with an owl
      hair: ['#8a6a44', '#5c4328', '#c4a070'], long: 22, longW: 17, eye: '#6a8fa8', skin: '#efc8a8', cape: ['#3f5f9a', '#263c6a'], capeW: 34, capeTrim: GOLD, skirt: ['#f3ead4', '#c4b28c'], skirtW: 22, skirtL: 13, hem: '#3f5f9a', legs: '#c9a24a', legs2: '#8a6a2a', boots: [GOLD, '#a07428', LITE], bootH: 10,
      top: [GOLD, '#a07428'], sleeve: ['#efc8a8', '#c99a78'], glove: '#a07428', arm: [19, 28], arm2: [42, 25], blush: 0,
      mid(p) { p.t(LITE, 28, 24, 8, 5, 4); for (let i = 0; i < 4; i++) p.r(i % 2 ? '#8a5a34' : GOLD, 24 + i * 3, 33, 2, 6); }, front(p) { p.e(GOLD, 31, 7, 9, 4); p.r('#a07428', 23, 10, 17, 1); p.r(GOLD, 36, 10, 5, 8); p.r(LITE, 26, 5, 7, 1); for (let i = 0; i < 12; i++) p.l(i % 2 ? '#2f4a86' : '#5b7fc4', 24 + i * 1.6, 4 - Math.sin(i / 4) * 2, 25 + i * 1.8, -1 + i * .35, 2); p.l('#3f5f9a', 42, 3, 45, 16, 3); pauldron(p, 38, 25, GOLD, '#a07428');
        p.l('#8a5a34', 46, 6, 44, 52, 2); p.t('#f6f2e4', 46, 0, 1, 5, 6); p.e('#8a5522', 14, 34, 11, 13); p.e(GOLD, 14, 34, 10, 12); p.e('#2f4a86', 14, 34, 8, 9); p.e('#f3ead4', 14, 35, 4, 6); p.r('#f3ead4', 10, 28, 2, 3); p.r('#f3ead4', 17, 28, 2, 3); p.r(INK, 11, 32, 2, 2); p.r(INK, 15, 32, 2, 2); p.r(GOLD, 13, 34, 2, 2); p.r('#b9a67e', 12, 38, 1, 1); p.r('#b9a67e', 15, 38, 1, 1); p.r(LITE, 7, 26, 3, 2); },
    }),
    hestione: p => person(p, { // keeper of the hearth with a warm bowl of fire
      hair: ['#5b3626', '#38201a', '#9a6444'], bob: 11, eye: '#b8602a', skin: '#e9b894', cape: ['#d9744a', '#a04a2e'], capeW: 32, capeTrim: LITE, skirt: ['#f6e6c8', '#cfae84'], skirtW: 25, skirtL: 16, panel: '#d9744a', hem: GOLD, boots: sandals, bootH: 4,
      top: ['#f6e6c8', '#cfae84'], sleeve: ['#f6e6c8', '#cfae84'], arm: [16, 30], arm2: [21, 31], smile: 1,
      mid(p) { drape(p, '#d9744a', '#a04a2e'); }, front(p) { p.e('#5b3626', 38, 6, 5, 4); p.r('#9a6444', 36, 3, 4, 1); p.r(GOLD, 34, 7, 2, 3); p.t('#d9744a', 31, 4, 9, 17, 4); p.r(LITE, 22, 8, 17, 1); p.r(GOLD, 35, 18, 1, 3);
        p.t(BRONZE[0], 12, 32, 17, 7, 7); p.r(BRONZE[2], 3, 31, 18, 2); p.r(BRONZE[1], 9, 39, 6, 3); keyHem(p, 5, 34, 13, BRONZE[2]); flame(p, 12, 25, 2); flame(p, 6, 28, 1); flame(p, 18, 28, 1); p.r('#ffce5a', 4, 14, 1, 2); p.r('#ff9a2e', 20, 12, 1, 2); p.r('#ffce5a', 14, 8, 1, 1); },
    }),
    kharon: p => person(p, { // ferryman: hood, oar and a lantern
      hair: ['#8d94a8', '#5a6076', '#cfd5e4'], bob: 8, eye: '#ff6bd0', skin: '#c9c0cc', cape: ['#2f3a52', '#1a2134'], capeW: 40, capeL: 27, capeTrim: '#8a5fc0', skirt: ['#3f4a66', '#232b40'], skirtW: 24, skirtL: 18, panel: '#5a3a86', legs: '#232b40', legs2: '#161b2a', boots: ['#4a3a34', '#2c211e', GOLD], bootH: 4,
      top: ['#3f4a66', '#232b40'], sleeve: ['#2f3a52', '#1a2134'], belt: GOLD, arm: [16, 28], arm2: [43, 30], blush: 0, back(p) { p.e('#1f283c', 32, 13, 12, 11); },
      front(p) { p.t('#2f3a52', 32, 1, 9, 22, 6); p.r('#2f3a52', 39, 6, 5, 16); p.r('#2f3a52', 20, 6, 2, 6); p.r('#8a5fc0', 22, 7, 16, 1); p.r(GOLD, 27, 25, 4, 4); p.r('#fff2c0', 28, 26, 1, 2);
        p.l('#6b4a30', 13, 2, 16, 40, 2); p.l('#a57a4c', 13, 2, 16, 40, 1); p.e('#6b4a30', 17, 46, 3, 7); p.e('#a57a4c', 16, 46, 1, 5); p.l('#5a5f78', 45, 33, 47, 37, 1); p.r('#5a5f78', 44, 36, 8, 2); p.r('#ff9ae0', 45, 38, 6, 7); p.r('#fff', 47, 40, 2, 3); p.r('#5a5f78', 44, 45, 8, 2); p.e(GOLD, 6, 44, 2, 2); p.e(GOLD, 9, 49, 2, 2); p.r('#fff2c0', 5, 43, 1, 1); for (const [x, y] of [[4, 20], [8, 30], [50, 18]]) { p.r('#c98aff', x, y, 2, 2); p.r('#8a5fc0', x + 1, y + 2, 1, 2); } },
    }),
  });

  // ---------- placeholder enemies ----------
  // a bare or armoured human, facing right
  const man = (p, o) => {
    o.back?.(p); const S = o.skin || '#cf9a72', D = o.skinD || '#a57250';
    p.r(D, 14, 31, 4, 9); p.r(S, 22, 31, 4, 9); p.r(o.feet || BRONZE[0], 14, 35, 5, 7); p.r(o.feet || BRONZE[0], 22, 35, 5, 7);
    p.t(o.cloth[0], 20, 18, 12, 17, 16); p.t(o.cloth[1], 16, 19, 3, 6, 15); if (o.chest) { p.t(o.chest[0], 20, 18, 13, 11, 9); p.r(o.chest[1], 15, 25, 11, 1); p.r(o.chest[2], 20, 20, 4, 1); } p.r(GOLD, 14, 27, 13, 2);
    p.l(S, 14, 20, 11, 27, 3); p.e(S, 21, 11, 6, 6); p.r(INK, 23, 10, 1, 3); p.r(INK, 26, 10, 1, 3); p.r(D, 24, 15, 3, 1); o.gear(p);
  };
  const helmet = (p, c, d, crest) => { p.e(c, 20, 8, 7, 6); p.r(c, 13, 8, 5, 9); p.r(d, 13, 14, 5, 3); p.r(c, 23, 9, 1, 6); p.r(INK, 20, 10, 3, 2); p.r(INK, 25, 10, 2, 2); p.r(c, 20, 13, 3, 4); for (let i = 0; i < 9; i++) p.l(crest, 12 + i * 1.6, 4 - Math.sin(i / 3) * 2, 10 + i * 1.9, 0 - Math.sin(i / 3), 2); };
  const wingF = (p, x, y, s, c, d, n = 8, len = 20) => { for (let i = 0; i < n; i++) p.l(i % 2 ? c : d, x, y, x + s * (len - i * 1.2), y - len * .8 + i * len * .24, 3); };
  const snake = (p, x, y, x2, y2, c, eye = '#ffe066') => { p.l(c, x, y, x2, y2, 2); p.r(c, x2 - 1, y2 - 1, 4, 3); p.r(eye, x2 + 1, y2, 1, 1); };
  function hydra(p) {
    const A = '#3f8f7a', B = '#2a6658', C = '#bfe6b8', heads = [[34, 26, 12, 14], [44, 22, 38, 3], [58, 26, 66, 8], [62, 36, 92, 24], [60, 46, 88, 50]];
    p.l(B, 24, 70, 6, 78, 9); p.l(B, 7, 78, 2, 62, 4); p.e(A, 40, 62, 24, 15); p.e(C, 50, 66, 14, 10); for (let i = 0; i < 5; i++) p.l('#8fc79a', 40, 60 + i * 4, 62, 60 + i * 4, 1);
    for (const [x, c] of [[22, B], [48, A]]) { p.r(c, x, 70, 12, 14); for (let i = 0; i < 3; i++) p.l('#f3ecd0', x + 2 + i * 5, 82, x + 4 + i * 5, 85, 2); }
    heads.forEach(([mx, my, x, y], i) => { const c = i % 2 ? A : '#37806d'; p.l(B, 44 + i * 3, 56, mx, my + 8, 11); p.l(c, 44 + i * 3, 54, mx, my + 6, 9); p.l(c, mx, my + 6, x, y + 4, 8); for (let k = 0; k < 4; k++) p.r(C, Math.round(mx + (x - mx) * k / 4) + 1, Math.round(my + 7 + (y - my) * k / 4), 3, 2);
      p.e(c, x + 4, y + 4, 7, 5); p.r(c, x + 6, y + 3, 12, 5); p.r(B, x + 5, y + 9, 12, 3); p.r(INK, x + 8, y + 8, 10, 1); for (let k = 0; k < 3; k++) p.r('#fff', x + 9 + k * 3, y + 8, 1, 2); p.r('#ffd24a', x + 5, y + 2, 3, 2); p.r(INK, x + 7, y + 2, 1, 2); p.l(C, x - 1, y + 1, x - 6, y - 3, 2); p.l(C, x + 2, y - 1, x - 1, y - 5, 2); });
  }
  function minotaur(p) {
    const F = '#7a4a32', D = '#54301f', L = '#a26a48';
    for (const x of [30, 52]) { p.l(D, x + 6, 66, x + 2, 84, 11); p.l(F, x + 5, 66, x + 4, 82, 7); p.r(INK, x - 2, 90, 14, 6); p.r('#4a3a34', x - 1, 86, 12, 5); }
    p.t('#b8402e', 46, 58, 32, 38, 18); p.t('#8a2a22', 46, 58, 10, 12, 20); for (let i = 0; i < 7; i++) p.r(GOLD, 28 + i * 5, 73, 3, 1); p.r(GOLD, 30, 57, 33, 4); p.e(LITE, 48, 59, 3, 2);
    p.t(F, 46, 30, 40, 28, 28); p.e(L, 40, 40, 8, 6); p.e(L, 56, 40, 8, 6); p.l(D, 48, 38, 48, 56, 1); for (let i = 0; i < 2; i++) p.l(D, 41, 48 + i * 5, 55, 48 + i * 5, 1);
    p.e(F, 26, 36, 9, 8); p.e(L, 25, 33, 5, 3); p.l(F, 22, 40, 16, 60, 9); p.e(F, 16, 62, 5, 5); p.e(F, 68, 36, 9, 8); p.l(F, 71, 40, 82, 52, 9); p.e(F, 83, 54, 5, 5); p.r(BRONZE[0], 12, 53, 10, 5); p.r(BRONZE[0], 74, 45, 9, 5);
    for (let i = 0; i < 7; i++) p.l(D, 38 + i * 2, 12 + (i % 2) * 2, 34 + i * 2, 30 + (i % 3) * 2, 4);
    p.e(F, 54, 21, 12, 11); p.r(F, 56, 14, 11, 13); p.r(L, 57, 13, 9, 3); p.t('#d9a58c', 69, 22, 11, 13, 11); p.r('#b9826c', 63, 31, 13, 2); p.r(INK, 72, 25, 2, 2); p.r(INK, 66, 25, 2, 2); p.r(INK, 65, 30, 10, 1); p.r(GOLD, 68, 28, 4, 1); p.r(GOLD, 67, 29, 1, 3); p.r(GOLD, 72, 29, 1, 3); p.r(GOLD, 68, 32, 4, 1);
    p.r(INK, 57, 17, 6, 4); p.r('#ff5a3a', 58, 18, 5, 3); p.r('#ffe066', 60, 18, 2, 2); p.r(INK, 66, 17, 4, 4); p.r('#ff5a3a', 66, 18, 4, 3); p.r('#ffe066', 67, 18, 2, 2); p.l(D, 55, 14, 63, 17, 2); p.l(D, 71, 14, 66, 17, 2); p.l(F, 44, 18, 36, 21, 4); p.r('#d9a58c', 37, 21, 5, 2);
    p.l('#efe3c4', 49, 10, 34, 7, 6); p.l('#efe3c4', 34, 7, 29, -3, 4); p.l('#c9b78e', 49, 14, 36, 12, 2); p.l('#efe3c4', 64, 9, 78, 6, 6); p.l('#efe3c4', 79, 6, 83, -4, 4); p.l('#c9b78e', 66, 13, 78, 11, 2); p.r(GOLD, 47, 9, 4, 7); p.r(GOLD, 64, 8, 4, 7); p.t(D, 57, 7, 6, 12, 7);
    p.l('#6b4326', 74, 82, 94, 16, 4); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) p.l(i > 9 ? '#f4f6fa' : '#b9c0cc', 91 + s * 2, 26, 91 + s * (5 + i), 14 + i * 2.2, 3); p.r(GOLD, 88, 22, 7, 3);
  }
  function talos(p) {
    const [B, D, L] = BRONZE, V = '#5fa890', H = '#ff9a3a';
    for (const x of [36, 64]) { p.t(D, x + 9, 72, 20, 17, 34); p.t(B, x + 7, 72, 13, 11, 34); p.r(L, x + 3, 76, 2, 22); p.r(D, x - 1, 88, 20, 3); p.r(D, x - 3, 106, 25, 9); p.r(B, x - 3, 106, 25, 4); } p.e(H, 42, 108, 3, 2);
    p.t(D, 60, 62, 40, 50, 18); for (let i = 0; i < 6; i++) { p.r(B, 38 + i * 8, 64, 6, 17); p.r(L, 38 + i * 8, 64, 1, 15); }
    p.t(B, 60, 28, 56, 38, 36); p.t(D, 72, 30, 14, 10, 34); p.e(L, 49, 39, 9, 5); p.e(B, 49, 41, 9, 5); p.e(L, 69, 39, 8, 5); p.e(B, 69, 41, 8, 5); p.r(D, 59, 34, 2, 28); p.e('#5a2a14', 60, 52, 7, 7); p.e(H, 60, 52, 5, 5); p.e('#fff0b0', 60, 52, 2, 2); p.r(GOLD, 40, 61, 41, 4); for (let i = 0; i < 9; i++) p.r(D, 42 + i * 4, 62, 2, 2);
    p.e(D, 31, 34, 12, 10); p.e(B, 30, 33, 11, 8); p.e(L, 27, 29, 5, 3); p.e(D, 90, 34, 12, 10); p.e(B, 89, 33, 11, 8); p.l(B, 25, 40, 17, 62, 11); p.l(D, 20, 60, 18, 78, 13); p.e(B, 18, 80, 9, 8); for (let i = 0; i < 4; i++) p.r(D, 12 + i * 4, 82, 1, 6); p.l(B, 95, 40, 106, 54, 11); p.l(D, 104, 54, 110, 38, 12); p.e(B, 111, 32, 9, 8); for (let i = 0; i < 3; i++) p.r(D, 113, 28 + i * 4, 7, 1);
    p.t(D, 61, 20, 18, 22, 9); p.e(B, 62, 15, 13, 11); p.r(B, 50, 12, 10, 16); p.r(D, 50, 24, 10, 4); p.r(B, 69, 14, 4, 13); p.r(INK, 61, 14, 13, 5); p.r(H, 63, 15, 4, 3); p.r(H, 70, 15, 4, 3); p.r('#fff0b0', 65, 16, 1, 1); p.r('#fff0b0', 72, 16, 1, 1); p.r(L, 54, 6, 12, 1); for (let i = 0; i < 14; i++) p.l(i % 2 ? '#a83a2a' : '#d2553a', 48 + i * 1.8, 6 - Math.sin(i / 4.4) * 4, 45 + i * 2, -2 - Math.sin(i / 4.4) * 3, 3); p.l('#a83a2a', 48, 6, 42, 26, 4);
    for (const [x, y, w] of [[38, 56, 5], [78, 46, 6], [50, 100, 5], [14, 66, 4], [84, 30, 4], [70, 84, 4]]) { p.r(V, x, y, w, 2); p.r(V, x + 1, y + 2, w - 2, 2); }
    p.l(H, 44, 48, 52, 51, 1); p.l(H, 68, 52, 76, 60, 1); p.l(H, 60, 60, 58, 70, 1);
  }
  Object.assign(root.EnemyArt.list, {
    hoplite: [48, 44, p => man(p, { cloth: ['#b8402e', '#8a2a22'], chest: BRONZE, gear(p) { helmet(p, BRONZE[0], BRONZE[1], '#c8402e'); p.l('#8a5a34', 28, 40, 40, 2, 2); p.t('#eef2f8', 41, 0, 1, 4, 5); p.e(BRONZE[1], 31, 27, 8, 9); p.e(BRONZE[0], 31, 27, 7, 8); p.e('#b8402e', 31, 27, 5, 6); p.t(LITE, 31, 23, 1, 7, 8); p.t('#b8402e', 31, 26, 1, 4, 5); } })],
    peltast: [50, 44, p => man(p, { cloth: ['#d9c08a', '#a88a54'], gear(p) { p.t('#8a5a34', 20, 2, 5, 16, 6); p.r('#8a5a34', 13, 7, 4, 8); p.r('#a57a4c', 13, 7, 14, 1); p.l('#cf9a72', 26, 21, 32, 14, 3); p.l('#8a5a34', 17, 20, 44, 9, 2); p.l('#eef2f8', 43, 9, 48, 7, 2); p.t('#a57a4c', 12, 22, 9, 13, 5); p.t('#a57a4c', 12, 27, 13, 5, 6); p.e('#d2553a', 12, 27, 2, 2); p.l('#8a5a34', 9, 16, 6, 4, 1); p.l('#8a5a34', 11, 16, 10, 3, 1); } })],
    satyr: [42, 46, p => { const F = '#7a5638', S = '#d19c74'; for (const x of [14, 22]) { p.l(F, x + 2, 28, x, 36, 5); p.l(F, x, 36, x + 3, 41, 3); p.r(INK, x + 1, 42, 5, 3); } p.l(F, 12, 30, 6, 26, 2); p.t(S, 20, 19, 13, 10, 11); p.e(F, 20, 30, 7, 4); p.e(S, 21, 12, 6, 6); p.e('#5b3a22', 18, 8, 6, 4); p.r('#5b3a22', 22, 17, 5, 5); p.r(INK, 23, 11, 1, 3); p.r(INK, 26, 11, 1, 3); p.l('#e6d8b4', 17, 6, 12, 2, 2); p.l('#e6d8b4', 12, 2, 14, -1, 2); p.l('#e6d8b4', 23, 5, 28, 1, 2); p.l(S, 14, 13, 10, 11, 2); p.l(S, 25, 21, 32, 18, 3); for (let i = 0; i < 5; i++) p.r(i % 2 ? '#c89a5a' : '#e0bd7a', 29 + i * 2, 13, 2, 9 - i); p.r('#8a5a34', 29, 16, 10, 1); p.l('#7fae4a', 15, 8, 26, 7, 1); }],
    harpy: [56, 50, p => { wingF(p, 22, 22, -1, '#8a5fa0', '#6a4584', 8, 21); wingF(p, 30, 22, 1, '#a57abd', '#7d539a', 8, 24); p.e('#c9a2d6', 26, 27, 6, 8); p.t('#7d539a', 25, 32, 10, 5, 9); for (const x of [22, 28]) { p.l(GOLD, x, 38, x, 44, 2); p.l(GOLD, x, 44, x + 4, 46, 1); p.l(GOLD, x, 44, x - 2, 46, 1); } p.e('#efc8a8', 27, 14, 5, 5); p.e('#4a2f5c', 24, 10, 6, 5); p.l('#4a2f5c', 20, 12, 15, 20, 4); p.r('#ff5a7a', 28, 13, 1, 2); p.r('#ff5a7a', 31, 13, 1, 2); p.l(GOLD, 31, 16, 35, 17, 2); p.r(INK, 30, 18, 2, 1); }],
    cyclops: [62, 62, p => { const S = '#a8a06a', D = '#7c7548', L = '#c9c28a'; for (const x of [18, 34]) { p.r(D, x, 42, 9, 16); p.r(S, x, 42, 6, 16); p.r(D, x - 1, 56, 12, 4); } p.t('#7a5638', 30, 36, 28, 32, 13); p.r('#5b3a22', 17, 36, 27, 3); p.t(S, 30, 19, 32, 26, 19); p.e(L, 25, 27, 5, 3); p.e(L, 36, 27, 5, 3); p.e(S, 14, 25, 6, 6); p.l(S, 12, 28, 9, 41, 6); p.e(S, 9, 43, 3, 3); p.e(S, 32, 12, 10, 9); p.e('#fff', 36, 11, 5, 4); p.e('#c8402e', 37, 11, 2, 2); p.r(INK, 38, 11, 1, 2); p.l(D, 30, 6, 41, 6, 2); p.r(INK, 33, 18, 7, 1); p.r('#fff', 34, 17, 1, 2); p.r('#fff', 38, 17, 1, 2); p.l('#efe3c4', 32, 4, 33, 0, 3); p.e(S, 46, 25, 6, 6); p.l(S, 48, 28, 52, 36, 6); p.l('#6b4326', 50, 40, 58, 8, 5); p.e('#8a5a34', 57, 9, 4, 8); for (const [x, y] of [[54, 5], [59, 9], [55, 13]]) p.r('#c9d0dc', x, y, 2, 2); }],
    shade: [42, 48, p => { p.t('#5a6f9a', 21, 16, 12, 24, 20); for (let i = 0; i < 5; i++) p.t(i % 2 ? '#48598a' : '#5a6f9a', 11 + i * 5, 34, 6, 1, 9 + (i % 2) * 3); p.e('#48598a', 21, 12, 8, 8); p.e('#1a1f3a', 23, 13, 5, 5); p.r('#a8f0ff', 21, 12, 2, 2); p.r('#a8f0ff', 26, 12, 2, 2); p.l('#7f97c4', 27, 22, 35, 20, 3); for (let i = 0; i < 3; i++) p.l('#cfe0ff', 36, 18 + i * 2, 39, 17 + i * 3, 1); p.e(GOLD, 21, 24, 2, 2); p.l('#8fa8d6', 15, 8, 14, 30, 1); }],
    gorgon: [50, 54, p => { const S = '#8fb07a', D = '#5f8050'; p.l(D, 24, 46, 8, 48, 8); p.l(D, 8, 48, 3, 40, 4); p.e(D, 26, 44, 11, 6); p.e(S, 28, 42, 9, 5); p.l('#cfe0a8', 24, 46, 34, 46, 2); p.t('#5a3a86', 25, 21, 11, 16, 18); p.r(GOLD, 19, 32, 13, 2); p.l(S, 29, 23, 38, 28, 3); p.l(S, 21, 23, 16, 31, 3); p.e(S, 27, 14, 6, 6); for (const [x, y, a, c] of [[22, 12, 12, 8], [23, 9, 14, 2], [25, 8, 22, -1], [28, 8, 30, 0], [31, 9, 37, 3], [21, 15, 11, 16]]) snake(p, x, y, a, c, a % 2 ? '#4f8a4a' : '#6fae58'); p.r('#ffe066', 27, 13, 2, 2); p.r('#ffe066', 31, 13, 2, 2); p.r(INK, 28, 13, 1, 2); p.r(INK, 32, 13, 1, 2); p.r('#c8402e', 29, 18, 4, 1); p.l('#c9d0dc', 39, 29, 44, 14, 2); p.r(GOLD, 37, 28, 5, 2); }],
    priestess: [44, 46, p => man(p, { skin: '#efc8a8', skinD: '#c99a78', cloth: MARBLE, feet: '#b98a4a', back(p) { p.t('#e6d391', 18, 6, 13, 18, 30); }, gear(p) { p.t(MARBLE[0], 20, 18, 11, 19, 22); p.t(MARBLE[1], 16, 20, 3, 6, 20); p.r(GOLD, 14, 27, 13, 2); p.t('#f3e6b8', 19, 2, 9, 16, 6); p.r('#f3e6b8', 12, 7, 5, 14); p.r(GOLD, 14, 7, 13, 1); p.l(MARBLE[0], 26, 21, 33, 23, 4); p.t(BRONZE[0], 36, 20, 10, 5, 4); p.e('#e8401c', 36, 15, 3, 4); p.r('#e8401c', 36, 8, 1, 4); p.e('#ffce5a', 36, 17, 1, 2); } })],
    hydra: [112, 88, hydra], minotaur: [106, 98, minotaur], talos: [124, 118, talos],
  });
  // crests, horns and snakes that reach above the drawing get extra rows on top
  for (const [k, n] of Object.entries({ hoplite: 5, satyr: 3, gorgon: 4, minotaur: 7, talos: 9, cyclops: 2, hydra: 4 })) { const [w, h, draw] = root.EnemyArt.list[k]; root.EnemyArt.list[k] = [w, h + n, p => draw({ r: (c, x, y, a, b) => p.r(c, x, y + n, a, b), e: (c, x, y, a, b) => p.e(c, x, y + n, a, b), l: (c, x, y, a, b, t) => p.l(c, x, y + n, a, b + n, t), t: (c, x, y, a, b, h) => p.t(c, x, y + n, a, b, h) })]; }
  Object.assign(root.EnemyArt.faces, { hoplite: [9, 1, 24], peltast: [9, 0, 24], satyr: [8, 0, 24], harpy: [15, 3, 24], cyclops: [18, 1, 28], shade: [9, 2, 24], gorgon: [13, 2, 26], priestess: [9, 0, 24], hydra: [84, 22, 28], minotaur: [36, 13, 42], talos: [40, 3, 44] });

  const arc = (p, col, cx, cy, r, a0, a1, t = 2) => { for (let a = a0; a <= a1; a += .06) p.r(col, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), t, t); };
  const fire = (p, cx, y) => { p.t('#e8402a', cx, y + 1, 2, 12, 7); p.e('#e8402a', cx, y + 11, 6, 5); p.t('#ffa03c', cx, y + 6, 2, 8, 5); p.e('#ffa03c', cx, y + 12, 4, 3); p.e('#fff0a0', cx, y + 13, 2, 2); };
  root.ThalArt = { icons: {
    kallista(p) { arc(p, '#dfe7f6', 14, 12, 10, 1.7, 4.6, 2); p.l('#8fa4cc', 12, 2, 12, 21, 1); p.l('#ffe98a', 2, 12, 21, 12, 2); p.t('#fff', 3, 9, 1, 1, 1); p.l('#fff6c0', 2, 12, 6, 8, 2); p.l('#fff6c0', 2, 12, 6, 16, 2); p.r('#fff', 18, 4, 2, 2); p.r('#fff', 20, 18, 2, 2); },
    pyrrhos(p) { fire(p, 12, 0); p.l('#8a5a34', 9, 22, 14, 16, 3); p.r('#c8873e', 7, 15, 10, 3); p.r('#b7bccb', 3, 18, 4, 3); p.r('#6f7484', 1, 20, 3, 3); p.r('#b7bccb', 17, 19, 4, 3); },
    orphion(p) { p.l('#e3b34c', 5, 3, 6, 15, 3); p.l('#e3b34c', 17, 3, 17, 15, 3); p.t('#e3b34c', 12, 15, 15, 9, 6); p.r('#ffe6a0', 5, 6, 15, 2); for (let i = 0; i < 4; i++) p.r('#fff6d8', 8 + i * 3, 8, 1, 9); p.r('#6fe3ae', 1, 9, 2, 6); p.r('#6fe3ae', 21, 7, 2, 6); },
    nikandra(p) { for (let i = 0; i < 9; i++) { const a = 1.9 + i * .34; for (const s of [-1, 1]) { const x = Math.round(12 + s * -Math.cos(a) * 8), y = Math.round(12 + Math.sin(a) * 8); p.r(i % 2 ? '#e8c65a' : '#9ccf5a', x - 1, y - 1, 3, 3); } } p.t('#ffe07a', 12, 7, 2, 7, 5); p.r('#ffe07a', 11, 11, 3, 6); p.r('#c8402e', 9, 20, 7, 2); },
    sibylla(p) { p.e('#ffe98a', 12, 11, 9, 6); p.e('#fffdf0', 12, 11, 7, 4); p.e('#8a4fd0', 12, 11, 3, 3); p.r('#1c0a1c', 12, 10, 1, 3); p.r('#fff', 13, 9, 1, 1); for (let i = 0; i < 5; i++) p.r('#ffe98a', 4 + i * 4, 1 + Math.abs(2 - i), 1, 3); p.l('#cdb6ea', 6, 20, 10, 18, 2); p.l('#cdb6ea', 10, 18, 16, 21, 2); },
    athenais(p) { p.e('#8a5522', 12, 12, 10, 10); p.e('#e3b34c', 12, 12, 9, 9); p.e('#2f4a86', 12, 12, 7, 7); p.e('#f3ead4', 12, 13, 4, 5); p.r('#f3ead4', 8, 6, 2, 3); p.r('#f3ead4', 15, 6, 2, 3); p.r('#1c0a1c', 9, 10, 2, 2); p.r('#1c0a1c', 13, 10, 2, 2); p.r('#e3b34c', 11, 12, 2, 2); },
    hestione(p) { fire(p, 12, 0); p.t('#c8873e', 12, 14, 20, 9, 7); p.r('#f0c078', 2, 13, 21, 2); p.r('#8a5522', 9, 20, 7, 2); p.r('#ffe6a0', 5, 16, 2, 1); p.r('#ffe6a0', 11, 16, 2, 1); p.r('#ffe6a0', 17, 16, 2, 1); },
    kharon(p) { p.l('#a57a4c', 18, 1, 9, 15, 2); p.e('#6b4a30', 7, 17, 2, 4); for (let i = 0; i < 22; i++) { p.r('#7a45c0', 1 + i, 18 + Math.round(Math.sin(i / 2) * 1.2), 1, 4); p.r('#ff9ae0', 1 + i, 17 + Math.round(Math.sin(i / 2) * 1.2), 1, 1); } p.e('#e3b34c', 17, 11, 3, 3); p.r('#fff2c0', 16, 9, 2, 2); },
  } };
})(globalThis);
