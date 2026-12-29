// Sprites and skill icons of Valeska, Casimir, Elowen and Cipher. Same rules as in heroes-art.js (60 x 56, facing left).
// An icon with a + belongs to the enhanced action.
(function (root) {
  const { person, spikes } = root.HeroArt.kit, INK = '#1a0e1e', BRASS = '#d9a441', LITE = '#ffe6a0', CYAN = '#38e8ff', MINT = '#8ff0c4';
  const cloud = (p, x, y, k = 1, c = '#ffffff', d = '#b9d3ea') => { p.e(d, x + 1, y + 2, 7 * k, 3 * k); p.e(c, x - 4 * k, y + 1, 3 * k, 2 * k); p.e(c, x + 4 * k, y, 4 * k, 3 * k); p.e(c, x, y - 2 * k, 4 * k, 3 * k); };
  const bell = (p, x, y, w, h) => { p.t('#8a5f22', x + 1, y, 5, w, h); p.t(BRASS, x, y, 4, w - 3, h); p.r('#8a5f22', x - (w >> 1), y + h - 2, w + 1, 2); p.r(LITE, x - 3, y + 2, 1, h - 5); p.e('#5b3a18', x, y + h + 1, 2, 1); };

  Object.assign(root.HeroArt.list, {
    valeska: p => person(p, { // captain: a hat with a feather, a long coat over one shoulder, a sabre
      hair: ['#a83a4a', '#6a1c30', '#e8786a'], long: 30, longW: 24, eye: '#2fa07a', skin: '#e8b890', cape: ['#1f5a5a', '#123a3e'], capeW: 34, capeL: 25, capeTrim: BRASS, skirt: ['#1f5a5a', '#123a3e'], skirtW: 20, skirtL: 11, panel: '#f3ead8', legs: '#f3ead8', legs2: '#c9bba0', boots: ['#4a2a20', '#2c1812', BRASS], bootH: 12,
      top: ['#f3ead8', '#c9bba0'], sleeve: ['#1f5a5a', '#123a3e'], glove: '#4a2a20', belt: '#4a2a20', arm: [16, 27], arm2: [42, 34], smile: 1, blush: 0,
      mid(p) { p.r('#1f5a5a', 24, 23, 2, 9); p.r('#1f5a5a', 33, 23, 3, 9); p.r('#a83a4a', 26, 31, 9, 3); p.r(BRASS, 28, 31, 3, 3); p.l('#a83a4a', 34, 33, 37, 41, 2); for (const y of [25, 28]) { p.r(BRASS, 25, y, 1, 1); p.r(BRASS, 34, y, 1, 1); } },
      front(p) {
        p.e('#e8786a', 36, 1, 5, 1); p.l('#8ff0c4', 37, 4, 47, 0, 3); p.l('#d8fff0', 38, 3, 46, 0, 1); // feather
        p.t('#143f44', 30, 1, 11, 15, 6); p.l('#143f44', 17, 8, 24, 5, 3); p.l('#143f44', 37, 5, 43, 7, 3); p.r('#143f44', 20, 6, 21, 3); p.l(BRASS, 17, 10, 24, 8, 1); p.r(BRASS, 23, 8, 15, 1); p.l(BRASS, 38, 8, 43, 9, 1); p.r('#ffffff', 28, 3, 3, 3); p.r('#143f44', 28, 4, 1, 1); p.r('#143f44', 30, 4, 1, 1);
        p.r('#c0303c', 24, 19, 4, 1); p.r(BRASS, 37, 18, 1, 3); p.e('#1f5a5a', 38, 25, 5, 3); p.r(BRASS, 34, 27, 9, 1); for (let i = 0; i < 4; i++) p.r(BRASS, 35 + i * 2, 28, 1, 2);
        p.r('#e8b890', 27, 23, 2, 3); p.l('#7f94a8', 14, 29, 6, 11, 3); p.l('#eef6ff', 13, 28, 5, 10, 2); p.l('#eef6ff', 5, 10, 5, 6, 2); p.l(BRASS, 11, 31, 19, 26, 2); p.e(BRASS, 18, 31, 2, 2); // sabre
      },
    }),
    casimir: p => person(p, { // knight: black plate, a bell on his back, a clapper as a mace
      hair: ['#3a3f58', '#20243a', '#7f88b0'], long: 15, longW: 18, eye: '#a86af0', skin: '#e0ac8a', cape: ['#33265a', '#1c1438'], capeW: 36, capeL: 27, capeTrim: '#a86af0', legs: '#4a5068', legs2: '#2c3044', boots: ['#2c3044', '#181b2a', BRASS], bootH: 11,
      top: ['#4a5068', '#2c3044'], sleeve: ['#4a5068', '#2c3044'], glove: '#20243a', arm: [15, 32], arm2: [44, 33], belt: BRASS, blush: 0,
      back(p) { p.l('#5b3a18', 38, 6, 54, 6, 3); p.l('#5b3a18', 45, 6, 45, 30, 2); bell(p, 49, 9, 14, 14); },
      mid(p) { p.t('#5c6484', 29, 23, 15, 12, 10); p.r('#7f88b0', 23, 24, 12, 1); p.r('#2c3044', 34, 25, 3, 8); p.e(BRASS, 28, 28, 3, 3); p.e('#fffaf0', 28, 28, 2, 2); p.r(INK, 28, 26, 1, 3); p.r(INK, 28, 28, 2, 1); p.t('#33265a', 29, 34, 12, 15, 6); p.r('#a86af0', 26, 34, 3, 6); },
      front(p) {
        spikes(p, '#3a3f58', [[24, 7, 20, 7, 3], [27, 6, 25, 3, 3], [32, 6, 33, 3, 3], [36, 8, 40, 5, 3]]); p.r('#c9ccdc', 33, 7, 2, 6); p.r('#20243a', 21, 13, 3, 1); p.r('#20243a', 27, 13, 4, 1); p.r('#3a3f58', 24, 20, 6, 2); p.r('#3a3f58', 26, 22, 2, 1); p.r('#b8785a', 25, 19, 3, 1); // short beard
        p.t('#5c6484', 21, 23, 8, 12, 5); p.r('#8f98c0', 16, 23, 8, 1); p.r(BRASS, 15, 28, 11, 1); p.t('#5c6484', 40, 23, 8, 12, 5); p.r('#8f98c0', 37, 23, 6, 1); p.r(BRASS, 35, 28, 11, 1); p.r('#5c6484', 12, 31, 6, 5); p.r('#8f98c0', 12, 31, 1, 4);
        p.l('#5b3a18', 16, 36, 9, 17, 3); p.l('#8a5f22', 15, 35, 9, 17, 1); p.e('#8a5f22', 7, 12, 7, 7); p.e(BRASS, 6, 11, 6, 6); p.e(LITE, 4, 9, 2, 2); p.r('#8a5f22', 1, 13, 11, 1); p.r('#a86af0', 14, 38, 5, 2);
      },
    }),
    elowen: p => person(p, { // shepherd: a crook, a wide shawl and a small rain cloud that follows her
      hair: ['#7fb0e0', '#4f7ab8', '#d6ecff'], long: 33, longW: 26, eye: '#4a6fc0', skin: '#a8714e', cape: ['#e9f3fc', '#a9c4dd'], capeW: 32, capeL: 18, skirt: ['#d3e6f6', '#8fb2d2'], skirtW: 28, skirtL: 19, hem: '#5f8fc8', legs: '#a8714e', legs2: '#7d5036', boots: ['#6b4a34', '#432c1e'], bootH: 3,
      top: ['#d3e6f6', '#8fb2d2'], sleeve: ['#e9f3fc', '#a9c4dd'], glove: '#a8714e', belt: '#5f8fc8', arm: [16, 29], arm2: [42, 30], smile: 1, blush: 0,
      mid(p) { for (const [x, y] of [[22, 42], [28, 45], [34, 41], [39, 46], [25, 38]]) { p.r('#5f8fc8', x, y, 1, 2); p.r('#ffffff', x, y + 2, 1, 1); } }, // rain on the skirt
      front(p) {
        p.t('#ffffff', 30, 22, 16, 24, 6); for (let i = 0; i < 6; i++) p.e('#ffffff', 19 + i * 4, 28, 2, 1); p.r('#b9d3ea', 24, 25, 10, 1); p.e('#5f8fc8', 28, 24, 1, 1); p.l('#7fb0e0', 38, 16, 41, 36, 4); p.l('#d6ecff', 38, 18, 40, 32, 1); p.r('#5f8fc8', 40, 36, 3, 2);
        p.r('#c98a64', 22, 18, 2, 1); p.r('#e9f3fc', 22, 8, 15, 1); p.e('#ffffff', 24, 7, 2, 1); p.e('#ffffff', 34, 6, 2, 1); p.e(LITE, 29, 7, 1, 1);
        p.l('#7a5636', 15, 16, 14, 53, 2); p.l('#a97c50', 15, 16, 14, 53, 1); for (let a = 0; a < 4.4; a += .2) p.r('#a97c50', Math.round(11 + Math.cos(a) * 4), Math.round(13 - Math.sin(a) * 6), 2, 2); p.r('#a8714e', 13, 29, 4, 3); // crook
        cloud(p, 49, 9); p.r('#7a90b0', 46, 9, 1, 2); p.r('#7a90b0', 50, 9, 1, 2); p.r('#ff9ab0', 44, 11, 1, 1); for (const [x, y] of [[44, 15], [48, 17], [52, 15], [50, 21], [45, 21]]) p.r('#7fc4ff', x, y, 1, 3);
      },
    }),
    cipher: p => person(p, { // a program with a face: glowing seams, a visor, hair that dissolves into squares
      hair: ['#e6fdff', '#7ad0e8', '#ffffff'], bob: 9, eye: '#ff5ab0', skin: '#dff2f8', cape: ['#22345a', '#121e3a'], capeW: 25, capeL: 21, legs: '#1a2644', legs2: '#0e1730', boots: ['#e6fdff', '#8fc4d8', CYAN], bootH: 8,
      top: ['#22345a', '#121e3a'], sleeve: ['#22345a', '#121e3a'], glove: '#e6fdff', belt: CYAN, arm: [15, 26], arm2: [43, 27], blush: 0, smile: 1,
      back(p) { for (const [x, y, n] of [[43, 10, 3], [47, 14, 2], [45, 5, 2], [50, 9, 1], [48, 20, 2], [52, 17, 1]]) p.r(n > 1 ? '#7ad0e8' : CYAN, x, y, n, n); },
      mid(p) { p.l(CYAN, 25, 24, 29, 31, 1); p.l(CYAN, 34, 24, 30, 31, 1); p.r('#ffffff', 28, 28, 3, 3); p.r('#ff5ab0', 29, 29, 1, 1); p.r(CYAN, 25, 40, 1, 5); p.r(CYAN, 32, 40, 1, 5); p.r(CYAN, 36, 34, 1, 10); p.r('#22345a', 25, 34, 10, 5); p.r(CYAN, 29, 35, 1, 4); },
      front(p) {
        spikes(p, '#e6fdff', [[24, 7, 21, 4, 3], [29, 6, 27, 1, 3], [34, 7, 36, 2, 3], [38, 10, 42, 7, 2]]); p.r('#7ad0e8', 37, 5, 2, 2); p.r(CYAN, 40, 4, 1, 1); p.r('#1a2644', 38, 13, 4, 6); p.r(CYAN, 39, 15, 2, 2); p.r(CYAN, 33, 12, 5, 1); p.r(CYAN, 20, 12, 13, 1); // headset
        p.t('#e6fdff', 30, 22, 9, 13, 2); p.r(CYAN, 25, 24, 10, 1); p.r(CYAN, 17, 25, 1, 2); p.r(CYAN, 41, 26, 1, 2);
        p.r('#0e3a5a', 2, 14, 12, 15); p.r(CYAN, 2, 14, 12, 1); p.r(CYAN, 2, 28, 12, 1); p.r(CYAN, 2, 14, 1, 15); p.r(CYAN, 13, 14, 1, 15); p.r('#ffffff', 4, 17, 2, 3); p.r('#ffffff', 9, 17, 2, 3); p.r('#ffffff', 4, 23, 1, 1); p.r('#ffffff', 5, 24, 5, 1); p.r('#ffffff', 10, 23, 1, 1); // a window that smiles
        p.r('#ff5ab0', 47, 28, 3, 3); p.r(CYAN, 50, 25, 2, 2); p.r('#ffffff', 46, 33, 2, 2); p.r(CYAN, 5, 33, 2, 2); p.r('#ff5ab0', 9, 36, 1, 1);
      },
    }),
  });

  root.HeroArt.list.valeska = (draw => p => draw(Object.fromEntries(Object.entries({ r: [1], e: [1], l: [1, 3], t: [1] }).map(([k, ys]) => [k, (c, ...n) => { for (const i of ys) n[i]++; p[k](c, ...n); }]))))(root.HeroArt.list.valeska); // one row down: room for the hat

  Object.assign(root.EmberIcons, {
    valeska(p) { p.t('#6b4326', 11, 13, 19, 13, 5); p.r(BRASS, 2, 13, 19, 1); p.t('#1f8a78', 10, 1, 7, 17, 9); p.r(MINT, 4, 4, 3, 5); p.r('#d8fff0', 11, 3, 3, 7); p.l('#5b3a18', 5, 10, 6, 13, 1); p.l('#5b3a18', 16, 10, 15, 13, 1); p.r('#14101c', 5, 15, 2, 2); p.r('#14101c', 10, 15, 2, 2); p.r('#14101c', 15, 15, 2, 2); p.r(MINT, 1, 21, 7, 1); p.r(MINT, 13, 20, 8, 1); }, // an airship opens its gun ports
    'valeska+'(p) { for (const y of [3, 10, 17]) { p.r('#3a3f55', 13, y, 9, 5); p.r('#8f9ab8', 13, y, 9, 1); p.r('#14101c', 12, y - 1, 2, 7); p.e('#ff9a2e', 9, y + 2, 3, 2); p.e('#fff0b0', 9, y + 2, 1, 1); p.e('#14101c', 3 + (y === 10 ? 0 : 1), y + 2, 1, 1); p.r(MINT, 5, y + 1, 2, 1); } },
    casimir(p) { p.l('#5b3a18', 22, 2, 12, 12, 3); p.e('#8a5f22', 8, 15, 7, 7); p.e(BRASS, 7, 14, 6, 6); p.e(LITE, 5, 12, 2, 2); p.r('#8a5f22', 2, 16, 12, 1); p.l('#c89aff', 2, 3, 6, 5, 2); p.l('#c89aff', 1, 6, 3, 8, 1); p.l('#c89aff', 17, 21, 21, 17, 2); },
    'casimir+'(p) { p.e('#6a2fd0', 11, 11, 11, 11); p.e('#1c1438', 11, 11, 9, 9); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.r(i % 3 ? '#c89aff' : LITE, Math.round(11 + Math.cos(a) * 8), Math.round(11 + Math.sin(a) * 8), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } p.r('#ffffff', 11, 4, 2, 9); p.r('#ff8af0', 10, 6, 1, 7); p.e(LITE, 11, 12, 1, 1); }, // both hands on twelve
    elowen(p) { cloud(p, 11, 7, 1.25); for (const [x, y] of [[4, 13], [9, 15], [14, 13], [18, 16], [6, 19], [12, 20]]) { p.r('#7fc4ff', x, y, 2, 3); p.r('#ffffff', x, y + 2, 1, 1); } },
    cipher(p) { p.r('#0e3a5a', 5, 5, 13, 13); p.r(CYAN, 5, 5, 13, 1); p.r(CYAN, 5, 17, 13, 1); p.r(CYAN, 5, 5, 1, 13); p.r(CYAN, 17, 5, 1, 13); for (const i of [7, 11, 15]) { p.r('#7ad0e8', i, 1, 1, 4); p.r('#7ad0e8', i, 18, 1, 4); p.r('#7ad0e8', 1, i, 4, 1); p.r('#7ad0e8', 18, i, 4, 1); } p.t('#ffffff', 11, 7, 1, 9, 5); p.r('#ff5ab0', 10, 12, 3, 4); },
  });
})(globalThis);
