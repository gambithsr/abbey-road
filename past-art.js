// Sprites of act 5, the distant past: the village that will be Hoperia, the young forest, old Joyworld, Al’ria in the sand, and Alta’s third form.
// People: 60 x 56, facing left, see heroes-art.js. Enemies face right, see enemies-art.js. What is time-warped is made from the normal sprite in sprites.js.
(function (root) {
  const { person, spikes, flame, pauldron } = root.HeroArt.kit, INK = '#1a0e1e', GOLD = '#e3b34c', LITE = '#ffe6a0', GOLDD = '#8f5f14', TAU = Math.PI * 2;
  const range = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const orbit = (p, c, x, y, rx, ry, n, z = 1) => range(n, i => p.r(c, Math.round(x + Math.cos(i / n * TAU) * rx), Math.round(y + Math.sin(i / n * TAU) * ry), z, z));
  const crown = (p, x, y, w, c = GOLD, gem = '#e0304a') => { p.r(c, x, y, w, 3); range(5, i => p.r(c, x + Math.round(i * (w - 2) / 4), y - (i % 2 ? 2 : 4), 2, 4)); p.r(LITE, x, y, w, 1); p.r(gem, x + (w >> 1) - 1, y, 2, 2); };
  const SUIT = { heart: ['.#.#.', '#####', '#####', '.###.', '..#..'], spade: ['..#..', '.###.', '#####', '##.##', '..#..'], diamond: ['..#..', '.###.', '#####', '.###.', '..#..'], club: ['.###.', '.###.', '##.##', '#####', '..#..'] };
  const suit = (p, k, c, x, y, z = 1) => SUIT[k].forEach((l, j) => [...l].forEach((q, i) => q === '#' && p.r(c, x + i * z, y + j * z, z, z)));
  const card = (p, x, y, k, c) => { p.r(INK, x - 1, y - 1, 9, 12); p.r('#fbf6ea', x, y, 7, 10); suit(p, k, c, x + 1, y + 2); };

  // ---------- people ----------
  const royal = (o, k, col) => p => person(p, { eye: col, boots: ['#2a2028', '#17101a', GOLD], blush: 0, belt: GOLD, ...o, front(p) { crown(p, 23, 3, 15, GOLD, col); o.front?.(p); suit(p, k, col, 27, 25); } });
  Object.assign(root.HeroArt.list, {
    haru: p => person(p, { // about nine years old; white hair, golden eyes, a tunic with a patch
      dy: 8, hair: ['#f3f1f9', '#bdb8d0', '#ffffff'], bob: 9, eye: '#e0a02c', skin: '#f9e6dc', skirt: ['#8fa08a', '#5f705e'], skirtW: 17, skirtL: 6, legs: '#8a7360', legs2: '#5e4c40', boots: ['#6b4a34', '#432d20'], bootH: 5,
      top: ['#8fa08a', '#5f705e'], sleeve: ['#efe6d6', '#c4b8a4'], belt: '#6b4a34', arm: [20, 30], arm2: [38, 30], smile: 1,
      front(p) { spikes(p, '#f3f1f9', [[25, 16, 22, 12, 2], [30, 14, 31, 10, 2], [35, 16, 39, 13, 2]]); p.r('#c9a45a', 31, 41, 3, 3); p.r('#8a6a34', 31, 41, 1, 1); p.r('#8a5a34', 17, 30, 2, 15); p.r('#c89a6a', 17, 30, 1, 15); p.r('#8a5a34', 14, 33, 8, 2); }, // a wooden sword
    }),
    queri: p => person(p, { // the one with the map: red scarf, big boots, a sword that is too long
      hair: ['#d8803a', '#94501f', '#ffb870'], bob: 6, eye: '#3f8f5a', skin: '#f0c49c', legs: '#6a5240', legs2: '#46352a', boots: ['#5a3a26', '#38241a', '#c89a5a'], bootH: 11, skirt: ['#a8743c', '#6e4a24'], skirtW: 16, skirtL: 7,
      top: ['#a8743c', '#6e4a24'], sleeve: ['#f3ead8', '#c9bba0'], belt: '#46291a', arm: [18, 30], arm2: [42, 30], smile: 1,
      back(p) { p.l('#8b93a9', 45, 8, 38, 46, 3); p.l('#d4dbe8', 45, 8, 38, 46, 1); p.l(GOLD, 41, 12, 49, 14, 2); p.l('#5a3426', 46, 2, 45, 9, 2); },
      front(p) { spikes(p, '#d8803a', [[24, 8, 20, 5], [29, 6, 28, 2], [35, 7, 39, 3]]); p.t('#c8303c', 30, 22, 11, 14, 4); p.l('#c8303c', 36, 24, 44, 33, 3); p.r('#ff7a6a', 25, 22, 6, 1); p.r('#f3e3bc', 8, 28, 13, 9); p.r('#c8ab74', 8, 36, 13, 1); p.l('#a8743c', 10, 34, 14, 30, 1); p.l('#a8743c', 14, 30, 18, 33, 1); p.r('#c8303c', 17, 30, 2, 2); }, // the map
    }),
    rin: p => person(p, { // the one who does the work: a black braid, a spear, no patience
      hair: ['#2c3448', '#161b2a', '#5e6c90'], bob: 9, eye: '#5a86d8', skin: '#e8b890', cape: ['#4a6a8a', '#2e465f'], capeW: 26, capeL: 22, legs: '#38404f', legs2: '#232936', boots: ['#4a3a34', '#2c211e', '#9aa6b8'], bootH: 9, skirt: ['#5c7ea0', '#3a546e'], skirtW: 17, skirtL: 9,
      top: ['#5c7ea0', '#3a546e'], sleeve: ['#e6e9f0', '#b4bccb'], belt: '#2c211e', arm: [17, 28], arm2: [40, 32], blush: 0,
      front(p) { p.l('#2c3448', 37, 15, 41, 38, 4); range(4, i => p.r('#5e6c90', 38 + i, 19 + i * 5, 3, 1)); p.r('#c8303c', 40, 38, 4, 2); p.l('#7a5434', 16, 9, 16, 52, 2); p.t('#d4dbe8', 17, 0, 1, 7, 6); p.t('#8b93a9', 17, 6, 7, 3, 4); p.r('#c8303c', 15, 10, 4, 3); p.r('#e6e9f0', 23, 9, 14, 1); },
    }),
    steph: p => person(p, { // the one who carries everything: huge, gentle, a shield made of a door
      hair: ['#8a5a34', '#5a3820', '#c08a58'], bob: 4, eye: '#6a4a34', skin: '#e2a87c', cape: ['#6f7f4a', '#4a5630'], capeW: 34, capeL: 20, legs: '#5a4a3a', legs2: '#3a2f26', boots: ['#4a3426', '#2c1e16', '#8a6a4a'], bootH: 10, skirt: ['#8a9a5a', '#5c6a3a'], skirtW: 22, skirtL: 10,
      top: ['#8a9a5a', '#5c6a3a'], sleeve: ['#e2a87c', '#b87e56'], belt: '#4a3426', arm: [18, 32], arm2: [43, 32], smile: 1,
      back(p) { p.e('#a8865a', 44, 20, 10, 9); p.e('#c8a878', 42, 17, 7, 5); p.r('#5a3820', 36, 26, 17, 2); p.r('#8b93a9', 50, 26, 5, 6); p.r('#d4dbe8', 50, 26, 5, 1); p.r('#c8303c', 38, 9, 12, 3); }, // the backpack
      front(p) { p.t('#8a5a34', 30, 20, 12, 14, 5); p.r('#5a3820', 25, 22, 11, 1); pauldron(p, 39, 25, '#a8865a', '#6b4a30'); p.r('#6b4228', 6, 24, 17, 28); p.r('#94623c', 8, 26, 13, 24); range(3, i => p.r('#6b4228', 11 + i * 4, 26, 1, 24)); p.r('#8b93a9', 6, 29, 17, 2); p.r('#8b93a9', 6, 45, 17, 2); p.r(GOLD, 18, 37, 2, 3); }, // the door
    }),
    harumom: p => person(p, { // Haru’s mother: white hair pinned up, an apron, flour on the sleeves
      hair: ['#e8e4f0', '#aaa4c0', '#ffffff'], bob: 8, eye: '#b8862c', skin: '#f6dccb', skirt: ['#7a5a7a', '#523a54'], skirtW: 25, skirtL: 19, panel: '#f3ead8', boots: ['#5a4034', '#38261e'], bootH: 3,
      top: ['#7a5a7a', '#523a54'], sleeve: ['#efe6d6', '#c4b8a4'], belt: '#f3ead8', arm: [21, 27], arm2: [36, 27], blush: 0,
      front(p) { p.e('#e8e4f0', 38, 6, 5, 4); p.e('#aaa4c0', 39, 8, 3, 2); p.r('#c8303c', 33, 7, 3, 2); p.r('#f3ead8', 25, 23, 8, 2); p.r('#dcd0ba', 24, 41, 3, 5); },
    }),
    queenHearts: royal({ hair: ['#8a2a34', '#561520', '#d8606a'], long: 27, longW: 24, skin: '#f7dfd2', cape: ['#b8203a', '#701022'], capeW: 40, capeL: 27, capeTrim: '#ffffff', skirt: ['#fbf3ee', '#d8bfc0'], skirtW: 30, skirtL: 19, panel: '#d8263e', hem: '#d8263e', bootH: 3, top: ['#d8263e', '#8a1424'], sleeve: ['#fbf3ee', '#d8bfc0'], arm: [17, 28], arm2: [44, 30],
      front(p) { p.t('#ffffff', 30, 21, 16, 22, 4); p.r('#f0c8c8', 20, 24, 21, 1); p.l(GOLD, 14, 10, 17, 50, 2); suit(p, 'heart', '#e0304a', 9, 2, 2); p.r('#ff9aa6', 11, 3, 2, 2); } }, 'heart', '#d8263e'),
    kingSpades: royal({ hair: ['#3a3a48', '#1f1f2a', '#6a6a80'], bob: 6, skin: '#c89470', cape: ['#2a2a3a', '#15151f'], capeW: 40, capeL: 27, capeTrim: '#b8bccc', skirt: ['#3f3f55', '#262636'], skirtW: 24, skirtL: 16, legs: '#262636', bootH: 7, top: ['#4a4a62', '#2c2c3e'], sleeve: ['#4a4a62', '#2c2c3e'], glove: '#15151f', arm: [17, 32], arm2: [43, 32],
      front(p) { p.t('#3a3a48', 26, 19, 9, 4, 9); p.r('#6a6a80', 24, 20, 2, 5); pauldron(p, 39, 25); pauldron(p, 22, 25); p.l('#8b93a9', 15, 33, 15, 51, 4); p.l('#e6ecf6', 15, 33, 15, 51, 1); p.r(GOLD, 11, 31, 11, 2); p.r('#5a3426', 15, 26, 3, 5); } }, 'spade', '#b8bccc'),
    queenDiamonds: royal({ hair: ['#f0d078', '#b08a34', '#fff3c0'], long: 33, longW: 28, skin: '#f3cfa8', cape: ['#e8a83a', '#a86a18'], capeW: 38, capeL: 27, capeTrim: '#fff3c0', skirt: ['#fff6e0', '#e0c890'], skirtW: 28, skirtL: 19, panel: '#c83a2a', bootH: 3, top: ['#c83a2a', '#84201a'], sleeve: ['#fff6e0', '#e0c890'], arm: [18, 24], arm2: [44, 30], smile: 1,
      front(p) { range(5, i => { const a = -2.5 + i * .33; p.l('#c83a2a', 17, 24, Math.round(17 + Math.cos(a) * 11), Math.round(24 + Math.sin(a) * 11), 3); p.r(LITE, Math.round(17 + Math.cos(a) * 11), Math.round(24 + Math.sin(a) * 11), 2, 2); }); p.r('#f3cfa8', 16, 24, 3, 3); p.r('#ff7a5a', 38, 18, 2, 3); } }, 'diamond', '#e0503a'), // a fan
    kingClubs: royal({ hair: ['#5a7a4a', '#38502e', '#8fb070'], bob: 5, skin: '#e8b48c', cape: ['#3f6a44', '#264028'], capeW: 42, capeL: 27, capeTrim: LITE, skirt: ['#e6dcc0', '#b4a67e'], skirtW: 30, skirtL: 15, legs: '#4a3a2a', bootH: 6, top: ['#4f8054', '#305036'], sleeve: ['#e6dcc0', '#b4a67e'], arm: [16, 29], arm2: [45, 31], smile: 1,
      mid(p) { p.e('#4f8054', 29, 31, 9, 6); p.r(GOLD, 20, 32, 19, 2); },
      front(p) { p.t('#5a7a4a', 26, 19, 13, 9, 6); p.r('#8fb070', 22, 19, 4, 1); p.e('#a8743c', 14, 25, 4, 4); p.r('#e8c890', 11, 20, 8, 3); p.r('#ffffff', 11, 19, 7, 2); p.r(GOLD, 17, 23, 3, 5); } }, 'club', '#9ad07a'), // a mug
    ace: p => person(p, { // the Seer, 800 years younger: messy white hair, a long red robe, no crown yet
      hair: ['#f7f5fb', '#b9b2cc', '#ffffff'], bob: 9, eye: '#e0203c', skin: '#f7dfd2', cape: ['#a8182e', '#5e0c1c'], capeW: 40, capeL: 28, capeTrim: GOLD, skirt: ['#d8263e', '#8a1024'], skirtW: 26, skirtL: 19, panel: '#fbf6ea', legs: '#2a1a22', boots: ['#2a1a22', '#160c12', GOLD], bootH: 4,
      top: ['#d8263e', '#8a1024'], sleeve: ['#c8203a', '#7a1024'], belt: GOLD, arm: [15, 27], arm2: [45, 26], blush: 0, smile: 1,
      mid(p) { p.l(GOLD, 25, 24, 27, 33, 1); p.l(GOLD, 34, 24, 31, 33, 1); suit(p, 'diamond', '#d8263e', 26, 42); },
      front(p) { spikes(p, '#f7f5fb', [[24, 9, 18, 8, 3], [25, 7, 20, 2, 3], [30, 6, 29, 0, 3], [35, 7, 40, 2, 3], [38, 10, 44, 9, 3], [38, 15, 43, 18, 2], [23, 14, 19, 18, 2]]); spikes(p, '#b9b2cc', [[36, 11, 41, 13, 2]]);
        p.t('#8a1024', 30, 21, 10, 15, 3); p.r(GOLD, 24, 24, 13, 1); card(p, 4, 13, 'diamond', '#d8263e'); card(p, 9, 24, 'diamond', '#d8263e'); card(p, 47, 13, 'diamond', '#d8263e'); },
    }),
    ranu: p => person(p, { // the pharaoh: a striped cloth, a golden collar, a crook
      hair: ['#2f5fa8', '#1d3c70', GOLD], bob: 12, eye: '#e0902c', skin: '#b07a4c', cape: ['#f3ead8', '#c9bba0'], capeW: 34, capeL: 24, capeTrim: GOLD, skirt: ['#fbf6ea', '#d3c6aa'], skirtW: 20, skirtL: 13, panel: GOLD, legs: '#b07a4c', legs2: '#80522e', boots: ['#d9a441', '#8a5f22'], bootH: 3,
      top: ['#b07a4c', '#80522e'], sleeve: ['#b07a4c', '#80522e'], belt: GOLD, arm: [18, 27], arm2: [42, 30], blush: 0, fringe: [[-9, 3], [3, 8], [5, 11]],
      front(p) { p.t('#2f5fa8', 31, 4, 14, 19, 6); range(4, i => p.r(GOLD, 22 + i, 5 + i * 2, 18, 1)); p.t('#2f5fa8', 37, 12, 6, 9, 15); range(5, i => p.r(GOLD, 33, 14 + i * 3, 9, 1)); p.t('#2f5fa8', 21, 17, 3, 4, 10); range(3, i => p.r(GOLD, 19, 19 + i * 3, 4, 1)); p.r(GOLD, 21, 8, 16, 2); p.l(GOLD, 23, 8, 21, 3, 2); p.r('#e0304a', 21, 2, 2, 2);
        p.t(GOLD, 29, 23, 13, 17, 5); range(5, i => p.r(i % 2 ? '#3fa8a0' : '#d8344a', 22 + i * 3, 25, 2, 2)); p.r(GOLD, 26, 21, 2, 4); p.l(GOLD, 16, 13, 18, 48, 2); range(12, i => p.r(GOLD, Math.round(13 + Math.cos(-.1 - i * .3) * 4), Math.round(13 + Math.sin(-.1 - i * .3) * 4), 2, 2)); range(6, i => p.r('#2f5fa8', 16, 18 + i * 5, 2, 2)); p.r(GOLD, 41, 27, 3, 2); },
    }),
    casimirBoy: p => person(p, { // Casimir long before the bell: a prince of about ten with a very big book bag
      dy: 7, hair: ['#3a3f58', '#20243a', '#7f88b0'], bob: 7, eye: '#a86af0', skin: '#b07a4c', skirt: ['#fbf6ea', '#d3c6aa'], skirtW: 18, skirtL: 8, legs: '#b07a4c', legs2: '#80522e', boots: ['#d9a441', '#8a5f22'], bootH: 2,
      top: ['#fbf6ea', '#d3c6aa'], sleeve: ['#b07a4c', '#80522e'], belt: GOLD, arm: [20, 30], arm2: [38, 31],
      back(p) { p.r('#6b4a34', 37, 30, 14, 14); p.r('#94704f', 38, 31, 12, 5); p.r(GOLD, 43, 36, 3, 3); p.r('#f3e3bc', 40, 26, 4, 6); p.r('#e6cf9a', 45, 25, 4, 7); },
      front(p) { p.l('#6b4a34', 25, 31, 37, 39, 1); p.r(GOLD, 22, 15, 16, 2); p.l(GOLD, 23, 15, 21, 11, 1); p.l('#3a3f58', 37, 15, 42, 26, 3); p.r(GOLD, 41, 26, 3, 2); p.t(GOLD, 29, 30, 9, 12, 3); p.e(GOLD, 18, 40, 3, 3); p.r('#fffaf0', 17, 39, 3, 3); p.r(INK, 18, 39, 1, 2); }, // and already a watch that nobody has invented
    }),
    spectra: p => person(p, { // the 7th general: a knight half here and half asleep
      hair: ['#a9d8d4', '#6a9ca0', '#e6fffa'], long: 34, longW: 26, eye: '#5ac8b8', skin: '#e0ece8', cape: ['#4a6f7c', '#2c4654'], capeW: 40, capeL: 28, capeTrim: '#b8fff0', legs: '#8fb0b8', legs2: '#5c7c88', boots: ['#7f9ca8', '#4c6674', '#b8fff0'], bootH: 10, skirt: ['#cfe8e4', '#8fb4b4'], skirtW: 20, skirtL: 13,
      top: ['#a8c4cc', '#6c8a98'], sleeve: ['#cfe8e4', '#8fb4b4'], glove: '#5c7c88', belt: '#5ac8b8', arm: [19, 31], arm2: [41, 32], blush: 0,
      back(p) { for (const [x, y, n] of [[52, 12, 4], [9, 10, 3], [54, 30, 3]]) { p.e('#b8fff0', x, y, n, n); p.l('#b8fff0', x, y + n, x + 3, y + n + 6, 2); p.r('#2c6a64', x - 2, y, 1, 2); p.r('#2c6a64', x + 1, y, 1, 2); } },
      mid(p) { p.t('#c3dce2', 29, 24, 12, 9, 8); p.l('#6c8a98', 25, 29, 33, 29, 1); },
      front(p) { pauldron(p, 39, 25, '#c3dce2', '#6c8a98'); pauldron(p, 22, 25, '#c3dce2', '#6c8a98'); p.r('#e0ece8', 27, 15, 3, 2); p.r(INK, 27, 17, 3, 1); p.r('#7fb0a8', 21, 19, 1, 3); // one eye is still closed
        p.t('#e6fffa', 31, 1, 12, 17, 5); p.r('#b8fff0', 22, 5, 17, 1); p.e('#ffffff', 41, 6, 3, 3); p.l('#7fdccb', 18, 32, 8, 51, 4); p.l('#e6fffa', 18, 32, 8, 51, 1); p.l('#5c7c88', 14, 30, 23, 35, 2); p.r('#5ac8b8', 20, 28, 3, 3); }, // a nightcap, and a sword of light
    }),
    echo: p => person(p, { // Alta, time-warped: half of her cape is older than the other half, and there is a second fire in her
      hair: ['#3a3040', '#1c1622', '#d8b46a'], long: 28, longW: 23, eye: '#ffb84a', cape: ['#efe0bc', '#b08f56'], capeW: 34, capeL: 26, capeTrim: '#ffd05a', legs: '#2f2a34', legs2: '#17141f', boots: ['#efe0bc', '#a8874e', GOLD], bootH: 8,
      top: ['#33293a', '#17141f'], sleeve: ['#efe0bc', '#b08f56'], glove: '#33293a', arm: [18, 30], arm2: [41, 31], belt: GOLD,
      back(p) { orbit(p, '#8f6a2a', 32, 24, 24, 22, 60, 2); orbit(p, '#ffd98a', 32, 24, 24, 22, 60); range(12, i => { const a = i / 12 * TAU, x = 32 + Math.cos(a) * 20, y = 24 + Math.sin(a) * 18; p.r(i % 3 ? '#c9983e' : '#ffe6a0', Math.round(x) - 1, Math.round(y) - 1, i % 3 ? 2 : 3, i % 3 ? 2 : 3); }); }, // the dial behind her, with its hours running the other way
      mid(p) { p.l('#efe0bc', 23, 24, 20, 46, 3); p.l(GOLD, 24, 25, 22, 47, 1); for (const [x, h] of [[36, 6], [40, 9], [44, 7], [47, 5]]) { p.r('#7fd8e8', x, 52 - h, 3, h); p.r('#d8fbff', x, 53 - (h >> 1), 2, h >> 1); } }, // the hem fades into ghost fire
      front(p) { p.r(GOLD, 28, 25, 1, 5); p.r(GOLD, 26, 27, 5, 1); p.r('#d8fbff', 28, 27, 1, 1); pauldron(p, 39, 25, '#efc860', '#a8742a'); p.l('#d8b46a', 37, 13, 42, 34, 2); p.l('#cf2a33', 22, 11, 21, 18, 1); p.r(GOLD, 37, 19, 2, 4); p.r('#d8fbff', 37, 21, 2, 1);
        p.l('#c9cedb', 17, 33, 6, 51, 4); p.l('#eef4ff', 17, 33, 6, 51, 1); p.l('#ffd05a', 13, 38, 14, 42, 2); p.l(GOLD, 13, 30, 21, 35, 2); p.r('#8a1524', 18, 28, 2, 4); }, // Fein’s sword with the golden seam
    }),
  });

  // ---------- Fein’s ghost: his own drawing, sprites.js makes it see-through ----------
  root.MachineArt.list.feinghost = [60, 56, p => root.HeroArt.list.fein(p)];

  // ---------- enemies ----------
  const SK = '#c8683a', SKD = '#8a4022', SKL = '#e8925a', EYE = '#ffe066';
  // hobgoblins: bigger than goblins, orange, and convinced that they are dressed well
  const hob = (p, x, y, o) => { // x: middle, y: top of the head
    p.r('#5b3b2a', x - 8, y + 34, 6, 9); p.r('#5b3b2a', x + 3, y + 34, 6, 9); p.r('#38241a', x - 9, y + 41, 8, 3); p.r('#38241a', x + 3, y + 41, 8, 3);
    p.t(o.cloth, x, y + 17, 21, 18, 19); p.t(o.clothD, x - 5, y + 18, 6, 7, 18); p.r('#4a2c1c', x - 10, y + 29, 20, 3); p.r(GOLD, x + 1, y + 29, 4, 3); if (o.fur) range(7, i => p.r(i % 2 ? '#a88a64' : '#c8ac84', x - 11 + i * 3, y + 16, 4, 4 + i % 2));
    p.e(SK, x + 2, y + 9, 9, 8); p.r(SKL, x - 2, y + 2, 7, 1); p.l(SK, x - 5, y + 8, x - 15, y + 3, 4); p.l(SKD, x - 5, y + 10, x - 13, y + 5, 1); p.l(SK, x + 10, y + 7, x + 16, y + 3, 3); p.r('#7a3018', x + 2, y + 5, 9, 2); p.r(EYE, x + 3, y + 7, 3, 2); p.r(EYE, x + 8, y + 7, 2, 2); p.r(INK, x + 5, y + 7, 1, 2); p.r(INK, x + 9, y + 7, 1, 2); p.e(SKD, x + 8, y + 11, 2, 1); p.r(INK, x + 1, y + 14, 8, 1); p.r('#fbf3dc', x + 1, y + 11, 2, 3); p.r('#fbf3dc', x + 7, y + 12, 2, 2);
  };
  const cogEye = (p, x, y, c) => { p.r(INK, x - 1, y - 1, 5, 4); p.r(c, x, y, 3, 2); p.r('#fff', x + 2, y, 1, 1); };
  const leafs = (p, l, cs = ['#4f8a3e', '#74b050', '#386a34']) => l.forEach(([x, y, n], i) => { p.e(cs[i % 3], x, y, n, Math.max(1, Math.round(n * .75))); p.r('#a8d870', x - (n >> 1), y - (n >> 1), Math.max(1, n >> 1), 1); });

  const list = {
    hobbrute: [58, 58, p => { hob(p, 22, 12, { cloth: '#6a5a4a', clothD: '#4a3e34', fur: 1 }); p.t('#8b93a9', 24, 8, 9, 17, 6); p.r('#5f677c', 15, 13, 19, 2); p.l('#e6dcc0', 17, 11, 12, 3, 2); p.l('#e6dcc0', 31, 11, 36, 3, 2); p.l(SK, 12, 31, 7, 40, 5); p.l(SK, 31, 31, 41, 32, 5); p.e(SKD, 42, 33, 3, 3); p.l('#6b4228', 41, 37, 49, 10, 5); p.l('#94623c', 41, 37, 49, 10, 2); p.e('#6b4228', 50, 10, 6, 9); p.e('#94623c', 49, 8, 4, 5); for (const [x, y] of [[55, 5], [56, 12], [45, 3], [51, 0], [44, 13]]) p.r('#d4dbe8', x, y, 2, 2); }],
    hobsling: [50, 54, p => { hob(p, 20, 9, { cloth: '#8a4a34', clothD: '#5e3022' }); p.t('#7a3a2a', 21, 4, 8, 20, 7); p.r('#a85a40', 13, 9, 17, 1); p.l('#7a3a2a', 11, 10, 6, 18, 3); p.l(SK, 29, 28, 38, 20, 4); p.l(SK, 10, 28, 8, 37, 4); p.r('#4a2c1c', 5, 36, 9, 9); p.e('#e8401c', 9, 36, 3, 2); p.r('#ffb84a', 8, 35, 3, 1); p.l('#c8ac84', 39, 19, 44, 5, 1); p.l('#c8ac84', 41, 19, 48, 6, 1); flame(p, 45, 6, 1); }],
    hobdrum: [62, 54, p => { hob(p, 22, 9, { cloth: '#5a4a7a', clothD: '#3c3054', fur: 1 }); p.l('#e8d8a0', 22, 8, 17, 0, 2); p.l('#d8344a', 24, 8, 23, 0, 2); p.l('#3fa8a0', 26, 8, 30, 1, 2); p.e('#6b2a2a', 45, 38, 14, 12); p.r('#8a3a34', 32, 27, 27, 14); range(5, i => { p.l('#e8d8a0', 33 + i * 5, 28, 36 + i * 5, 46, 1); p.l('#e8d8a0', 37 + i * 5, 28, 34 + i * 5, 46, 1); }); p.e('#d8c8a0', 45, 27, 14, 4); p.e('#f6ecd0', 45, 26, 12, 3); p.e('#c8683a', 45, 26, 3, 1); p.l(SK, 31, 27, 36, 17, 4); p.l('#c8a070', 37, 17, 45, 8, 2); p.e('#f6ecd0', 46, 7, 2, 2); p.l(SK, 13, 28, 27, 33, 4); p.l('#c8a070', 28, 33, 38, 25, 2); p.e('#f6ecd0', 39, 24, 2, 2); }],
    magihob: [100, 100, p => { // twice as tall, in a wizard’s robe that somebody else paid for, with a staff made of a street sign
      p.t('#2c2350', 44, 44, 36, 62, 52); p.t('#4a3a86', 46, 44, 26, 46, 52); p.t('#6a56b4', 52, 46, 8, 20, 50); for (const [x, y] of [[30, 66], [40, 82], [56, 62], [64, 86], [46, 56], [26, 88]]) { p.r(GOLD, x, y - 1, 1, 3); p.r(GOLD, x - 1, y, 3, 1); } p.r(GOLD, 14, 93, 60, 2);
      p.r('#38241a', 26, 94, 13, 5); p.r('#38241a', 54, 94, 14, 5); p.r('#6b4228', 28, 66, 38, 5); p.r(GOLD, 48, 65, 8, 7); range(3, i => { p.r(['#3f9a6a', '#d8344a', '#5a86d8'][i], 31 + i * 6, 71, 5, 7); p.r('#e6ecf6', 32 + i * 6, 69, 3, 2); });
      p.l(SK, 26, 48, 14, 62, 9); p.e(SKD, 14, 64, 5, 5); p.r('#f3e3bc', 0, 56, 20, 15); p.r('#8a2a34', -1, 55, 22, 2); p.r('#8a2a34', -1, 70, 22, 2); p.r('#8a2a34', 9, 56, 2, 15); range(4, i => { p.r('#6a5a4a', 2, 59 + i * 3, 5, 1); p.r('#6a5a4a', 12, 59 + i * 3, i % 2 ? 4 : 6, 1); }); p.e(SK, 14, 66, 3, 2); // the book
      p.t('#d8d0c0', 48, 40, 26, 34, 9); range(9, i => p.r(i % 2 ? '#b8ae9a' : '#f3ecdc', 31 + i * 4, 44, 4, 6 + i % 2 * 2));
      p.e(SK, 50, 31, 17, 13); p.e(SKL, 48, 26, 10, 5); p.e(SK, 50, 31, 15, 9); p.l(SK, 36, 30, 16, 20, 7); p.l(SKD, 34, 33, 19, 24, 2); p.l(SK, 64, 28, 76, 20, 5); p.r(GOLD, 21, 27, 3, 5);
      p.r('#6a2a14', 48, 25, 17, 3); p.r(INK, 49, 28, 8, 6); p.r(INK, 60, 28, 6, 6); p.r('#7dff9a', 51, 29, 4, 4); p.r('#7dff9a', 61, 29, 3, 4); p.r('#fff', 53, 30, 2, 2); p.r('#fff', 62, 30, 2, 2); p.e(SKD, 62, 36, 5, 3); p.r(SKL, 60, 34, 4, 1); p.r(INK, 49, 41, 17, 2); p.r('#fbf3dc', 50, 37, 3, 5); p.r('#fbf3dc', 62, 38, 3, 4); p.t('#e8e0d0', 58, 44, 10, 3, 16); p.r('#b8ae9a', 58, 46, 1, 11); // tusks and a proud little beard
      p.t('#2c2350', 48, 8, 14, 42, 15); p.e('#2c2350', 48, 22, 26, 3); p.e('#4a3a86', 47, 21, 20, 1); p.l('#2c2350', 44, 9, 32, 1, 9); p.l('#2c2350', 32, 2, 24, 7, 6); p.r(GOLD, 31, 17, 34, 3); p.r('#7dff9a', 45, 16, 5, 5); p.e(GOLD, 24, 10, 3, 3);
      p.l(SK, 66, 48, 80, 56, 9); p.e(SKD, 82, 58, 5, 5); p.l('#5a3a26', 84, 16, 84, 98, 4); p.l('#94623c', 84, 16, 84, 98, 1); p.r('#94623c', 76, 40, 20, 7); p.r('#5a3a26', 78, 43, 13, 1); p.t('#94623c', 97, 38, 1, 1, 11); p.e('#1f6a44', 85, 12, 9, 9); p.e('#3fc070', 84, 11, 7, 7); p.e('#b8ffc8', 82, 9, 3, 3); p.l(GOLD, 77, 20, 82, 25, 2); p.l(GOLD, 93, 20, 88, 25, 2); p.e(SK, 84, 58, 4, 4); }],
    stump: [54, 48, p => { const W = '#7a5434', D = '#4e3420', L = '#a87a4c'; for (const [x, X] of [[14, 6], [22, 18], [32, 34], [39, 47]]) { p.l(D, x, 32, X, 44, 6); p.r(D, X - 2, 43, 9, 3); } p.t(W, 27, 12, 27, 33, 26); p.t(D, 18, 14, 8, 11, 24); p.t(L, 34, 14, 4, 5, 22); p.e(L, 27, 11, 14, 5); p.e('#d8b080', 27, 11, 11, 3); p.e(L, 27, 11, 7, 2); p.e('#d8b080', 27, 11, 3, 1);
      p.r(INK, 27, 20, 6, 5); p.r(INK, 37, 20, 5, 5); p.r('#ffd05a', 29, 21, 3, 3); p.r('#ffd05a', 38, 21, 3, 3); p.l(D, 25, 17, 33, 19, 2); p.l(D, 43, 17, 37, 19, 2); p.r(INK, 27, 30, 14, 4); range(4, i => p.r('#d8b080', 28 + i * 4, 30 + i % 2 * 2, 2, 2)); p.l(W, 12, 22, 3, 14, 4); p.l(W, 3, 14, 5, 7, 2); p.l(W, 42, 24, 51, 19, 4); leafs(p, [[13, 8, 4], [6, 5, 3], [39, 7, 3], [50, 17, 3]]); p.r('#f1e4cf', 20, 6, 2, 4); p.r('#d2443a', 18, 4, 6, 3); }],
    wisp: [42, 50, p => { p.l('#3f6a8a', 19, 30, 12, 46, 7); p.l('#5f9ab8', 21, 28, 17, 45, 5); p.e('#3f7fa8', 21, 21, 14, 14); p.e('#7fd0e8', 21, 22, 11, 11); p.e('#d8fbff', 22, 23, 7, 7); spikes(p, '#7fd0e8', [[15, 10, 12, 1, 4], [22, 8, 24, 0, 4], [29, 12, 34, 5, 4]]); p.r('#183a50', 21, 20, 3, 6); p.r('#183a50', 28, 20, 3, 6); p.r('#183a50', 24, 29, 4, 2); p.l('#8a5f22', 32, 28, 37, 30, 2); p.r('#4a3420', 33, 31, 8, 2); p.r(GOLD, 33, 33, 8, 9); p.r('#fff6c0', 35, 35, 4, 5); p.r('#4a3420', 33, 42, 8, 2); }],
    mossbear: [82, 60, p => { const F = '#6a4c34', D = '#46301f', M = '#5f9a48', ML = '#8fc860'; for (const [x, c] of [[14, D], [50, D], [22, F], [57, F]]) { p.r(c, x, 38, 11, 19); p.e(c, x + 5, 38, 7, 7); range(3, i => p.r('#f1e4cf', x + 4 + i * 3, 56, 2, 2)); } p.e(F, 36, 28, 28, 15); p.e(D, 34, 37, 22, 6);
      p.e(M, 32, 19, 25, 9); range(12, i => p.r(i % 2 ? M : '#4a7f3a', 8 + i * 4, 24 + (i * 7) % 5, 4, 6)); p.e(ML, 28, 14, 14, 3); for (const [x, y, c] of [[18, 12, '#ffe27a'], [36, 10, '#ff9ac0'], [46, 15, '#ffffff'], [27, 17, '#ffffff']]) { p.r(c, x - 1, y, 3, 1); p.r(c, x, y - 1, 1, 3); } p.l('#4f8a3e', 24, 10, 22, 2, 2); leafs(p, [[20, 2, 3], [26, 5, 3]]);
      p.e(F, 63, 25, 12, 11); p.e(D, 56, 15, 4, 4); p.e(D, 67, 13, 4, 4); p.e('#c89a6a', 67, 13, 2, 2); p.e('#94704f', 72, 29, 8, 6); p.r(INK, 76, 24, 5, 4); p.r('#fff', 77, 24, 2, 1); p.r(INK, 67, 21, 3, 3); p.r('#fff', 69, 21, 1, 1); p.r(INK, 70, 33, 8, 1); p.r('#fbf3dc', 72, 33, 2, 3); p.e(ML, 60, 14, 5, 2); }],
    forestgolem: [160, 138, p => { // an Ent: old even now, with a whole small forest on its shoulders
      const W = '#6b4c32', D = '#412b1c', L = '#94704a', G = ['#3f7a3a', '#5fa04a', '#2e5c30'];
      leafs(p, [[36, 26, 17], [58, 14, 15], [84, 12, 17], [108, 20, 15], [124, 32, 12], [24, 42, 12], [46, 34, 14]], G);
      for (const [x, y, X, Y, t] of [[56, 40, 38, 18, 6], [70, 34, 68, 10, 6], [92, 38, 108, 14, 6], [38, 22, 30, 12, 3], [106, 18, 118, 10, 3]]) p.l(W, x, y, X, Y, t);
      for (const [x, X, t] of [[56, 40, 19], [94, 98, 20]]) { p.l(D, x, 90, X, 122, t); p.l(W, x + 4, 90, X + 4, 122, t - 8); range(4, i => p.l(D, X + i * 6, 126, X - 12 + i * 13, 134, 5)); }
      p.t(W, 79, 40, 46, 60, 58); p.t(D, 61, 44, 14, 20, 54); p.t(L, 90, 44, 8, 12, 50); range(9, i => p.l(D, 66 + i * 5, 48 + (i * 13) % 11, 64 + i * 5, 88 + (i * 7) % 9, 1));
      p.e(INK, 86, 78, 11, 9); p.e('#c8f060', 86, 78, 7, 6); p.e('#f8ffd0', 86, 78, 3, 3); range(8, i => p.r('#c8f060', 74 + (i * 11) % 27, 64 + (i * 17) % 30, 2, 2)); // the heartwood shines through a crack
      p.l(W, 56, 50, 28, 70, 17); p.l(D, 52, 58, 28, 78, 6); p.l(W, 28, 72, 22, 96, 17); p.l(L, 32, 74, 27, 94, 3); range(4, i => p.l(D, 18 + i * 6, 104, 14 + i * 7, 119, 5)); p.e(W, 30, 104, 14, 9);
      p.l(W, 104, 48, 128, 58, 17); p.l(D, 106, 60, 128, 70, 5); p.l(W, 130, 58, 142, 80, 17); p.l(L, 134, 60, 147, 80, 3); p.e(W, 148, 92, 12, 11); p.e(L, 146, 87, 7, 3); range(3, i => p.l(D, 142 + i * 5, 92, 141 + i * 5, 101, 1));
      p.t(W, 86, 24, 28, 38, 32); p.t(D, 74, 26, 9, 12, 30); p.r(L, 92, 28, 4, 20); p.r(INK, 80, 34, 10, 7); p.r(INK, 95, 34, 8, 7); p.e('#ffcf4a', 85, 37, 3, 2); p.e('#ffcf4a', 99, 37, 2, 2); p.r('#fff', 86, 36, 1, 1); p.r('#fff', 100, 36, 1, 1); p.l(D, 76, 29, 91, 33, 4); p.l(D, 106, 28, 95, 33, 4); p.l(W, 94, 38, 104, 48, 5); p.r(INK, 82, 50, 20, 3); // brow, nose, mouth
      p.t('#5f9a48', 92, 53, 26, 8, 22); p.t('#8fc860', 90, 53, 12, 4, 16); leafs(p, [[74, 24, 9], [90, 19, 10], [104, 25, 8], [54, 46, 9], [112, 46, 9], [32, 66, 6], [138, 56, 6]], G);
      p.r('#c8a070', 118, 38, 13, 4); p.r('#94704a', 116, 41, 17, 2); p.e('#f1e4cf', 122, 37, 2, 3); p.e('#f1e4cf', 127, 37, 2, 3); for (const [x, y] of [[62, 100], [100, 96], [44, 60]]) { p.r('#f1e4cf', x, y, 2, 4); p.r('#d2443a', x - 2, y - 2, 6, 3); p.r('#fff', x - 1, y - 2, 1, 1); } }], // a nest with two eggs: be careful
    whelp: [107, 84, p => { // the Joy-Eater as a pup: big feet, big ears, milk teeth
      const B = '#241d2e', D = '#110c18', L = '#453a56', S = '#d6a85a'; p.l(D, 22, 48, 8, 30, 8); p.l(D, 8, 30, 12, 16, 5); p.l('#7a4a8a', 12, 16, 15, 11, 3);
      for (const [x, c] of [[24, D], [58, D], [34, B], [66, B]]) { p.r(c, x, 56, 12, 20); p.e(c, x + 7, 76, 10, 5); range(3, i => p.r('#f1e4f6', x + 6 + i * 4, 79, 3, 3)); }
      p.e(B, 46, 50, 28, 17); p.e(D, 44, 60, 22, 7); p.e(L, 40, 40, 15, 4); range(5, i => p.t(D, 24 + i * 9, 24 + Math.abs(i - 2) * 3, 2, 8, 12)); for (const [x, y, c] of [[34, 50, '#ffd05a'], [46, 55, '#ffd05a'], [54, 47, '#ffd05a'], [26, 54, '#ffe6a0']]) p.r(c, x, y, 2, 2);
      p.e(B, 76, 36, 19, 17); p.e(L, 72, 25, 10, 4); p.l(B, 64, 26, 52, 6, 8); p.l(B, 78, 22, 82, 2, 8); p.l('#7a4a8a', 63, 23, 55, 10, 3); p.l('#7a4a8a', 81, 19, 84, 6, 3);
      p.l(B, 88, 36, 99, 40, 9); p.e('#c84a7a', 100, 43, 3, 3); p.r(INK, 72, 28, 9, 9); p.r('#ffd05a', 73, 29, 7, 7); p.r(INK, 77, 30, 3, 5); p.r('#fff', 74, 29, 2, 2); p.r(INK, 88, 28, 6, 7); p.r('#ffd05a', 89, 29, 4, 5); p.r(INK, 91, 30, 2, 3);
      p.t('#5a1a34', 82, 45, 22, 14, 7); range(5, i => p.t('#fff', 74 + i * 5, 45, 3, 1, 4)); p.e('#e06a94', 84, 52, 5, 3); p.r('#e06a94', 86, 53, 5, 7); p.r('#a83a64', 88, 54, 1, 6);
      p.r(S, 58, 48, 21, 4); p.r('#8f5f14', 58, 51, 21, 1); p.e(GOLD, 68, 56, 5, 5); p.e('#fffaf0', 68, 56, 3, 3); p.r(INK, 68, 53, 1, 4); p.r(INK, 68, 56, 3, 1); }], // somebody gave it a collar with a clock
    scarab: [66, 46, p => { const G = '#d9a02c', D = '#8a5a14', L = '#ffe08a', T = '#2f8f9a'; for (const [x, X] of [[14, 6], [24, 20], [36, 38], [46, 54]]) { p.l(D, x, 30, X, 38, 4); p.l(D, X, 38, X + 3, 43, 3); } p.e(D, 28, 25, 23, 14); p.e(G, 28, 22, 22, 13); p.e(L, 22, 15, 11, 3); p.l(D, 27, 9, 29, 35, 2); p.l(D, 8, 26, 26, 30, 1); p.e(T, 18, 23, 4, 4); p.e('#8fe8e0', 17, 22, 1, 1); p.e(T, 38, 23, 4, 4); p.e('#8fe8e0', 37, 22, 1, 1); p.e(D, 50, 26, 8, 8); p.e(T, 50, 24, 6, 5); cogEye(p, 51, 24, '#ff7a3a'); p.l(D, 53, 18, 60, 10, 3); p.l(D, 57, 30, 61, 27, 3); p.e('#ffb02e', 28, 5, 6, 4); p.e('#fff3c0', 27, 4, 3, 2); }],
    cobra: [54, 62, p => { const S = '#c8a05a', D = '#8a6430', L = '#f0d898'; p.e(D, 24, 52, 21, 8); p.e(S, 24, 49, 20, 7); p.e(D, 24, 46, 13, 5); p.e(S, 25, 43, 13, 5); range(6, i => p.r(D, 8 + i * 6, 49, 3, 5)); p.l(S, 24, 42, 30, 20, 10); p.l(L, 32, 42, 38, 22, 4); range(5, i => p.r(D, 33, 38 - i * 5, 6, 1)); p.e(D, 32, 18, 16, 13); p.e(S, 33, 18, 13, 11); p.e(L, 37, 21, 7, 9); p.e('#2f8f9a', 25, 17, 3, 5); p.e(GOLD, 25, 17, 1, 2);
      p.e(S, 38, 9, 10, 6); p.r(S, 40, 9, 11, 5); p.r(INK, 40, 6, 5, 3); p.r('#ff5a3a', 42, 6, 2, 3); p.r(INK, 41, 14, 10, 1); p.r('#fff', 46, 14, 1, 4); p.r('#fff', 49, 14, 1, 3); p.l('#e0304a', 51, 13, 53, 16, 1); p.r(GOLD, 30, 2, 12, 2); p.r('#2f8f9a', 35, 0, 3, 3); }],
    jackal: [60, 60, p => { const F = '#2a2430', L = '#4c4456', S = '#b07a4c'; p.t('#b8303c', 14, 24, 8, 18, 28); p.r(F, 16, 42, 7, 14); p.r(F, 27, 42, 7, 14); p.r(GOLD, 15, 54, 10, 3); p.r(GOLD, 26, 54, 10, 3); p.t('#fbf6ea', 25, 36, 16, 20, 10); p.t(GOLD, 27, 36, 5, 6, 12); p.t(F, 25, 22, 19, 14, 15); p.r(L, 28, 25, 4, 9); p.t(GOLD, 25, 20, 15, 21, 5); range(5, i => p.r(i % 2 ? '#2f8f9a' : '#d8344a', 17 + i * 4, 22, 2, 2)); p.r(GOLD, 17, 35, 17, 2);
      p.e(F, 25, 12, 8, 7); p.l(F, 29, 13, 40, 16, 6); p.r(INK, 42, 15, 4, 3); p.t(F, 19, 0, 1, 7, 9); p.t(F, 28, 0, 1, 7, 9); p.r('#8a5a5a', 19, 4, 1, 4); p.r('#8a5a5a', 28, 4, 1, 4); p.r(EYE, 28, 11, 4, 2); p.r(INK, 30, 11, 1, 2); p.l(GOLD, 27, 10, 33, 10, 1); p.r('#fff', 38, 21, 1, 2); p.t('#2f5fa8', 17, 9, 6, 9, 14); range(4, i => p.r(GOLD, 13, 11 + i * 3, 8, 1));
      p.l(F, 34, 25, 43, 30, 5); p.l(F, 16, 25, 12, 34, 5); p.l('#6b4228', 46, 6, 44, 56, 2); range(16, i => { const a = -1.9 + i * .22; p.l('#e6ecf6', Math.round(46 + Math.cos(a) * 9), Math.round(9 + Math.sin(a) * 9), Math.round(46 + Math.cos(a) * 12), Math.round(9 + Math.sin(a) * 9), 2); }); p.r(GOLD, 43, 8, 6, 3); }], // a curved blade on a pole
    glyph: [52, 60, p => { const S = '#c8a878', D = '#94744a', L = '#ecd4a4', B = '#38e8ff'; p.r(D, 8, 6, 36, 48); p.r(S, 8, 6, 32, 46); p.r(L, 8, 6, 32, 2); p.r(L, 8, 6, 2, 46); p.r(D, 34, 6, 6, 5); p.r(S, 34, 10, 6, 2); p.r(D, 8, 46, 5, 8); // a slab whose pictures have started to move
      p.e(D, 24, 21, 11, 7); p.e('#fff6dc', 24, 21, 9, 5); p.e(B, 26, 21, 4, 4); p.r(INK, 26, 19, 2, 4); p.l('#4a3420', 12, 15, 36, 14, 2); p.l('#4a3420', 22, 28, 18, 35, 2); p.l('#4a3420', 27, 28, 34, 34, 2); p.l('#4a3420', 34, 34, 31, 36, 2);
      for (const [x, y, w, h] of [[13, 39, 8, 1], [13, 41, 8, 1], [13, 43, 8, 1], [25, 39, 1, 6], [28, 39, 5, 1], [28, 39, 1, 4], [32, 42, 1, 4], [36, 40, 2, 5]]) p.r(B, x, y, w, h); p.r(D, 14, 53, 7, 6); p.r(D, 28, 53, 7, 6); p.l(S, 41, 26, 49, 22, 4); p.l(S, 8, 28, 2, 34, 4); p.r(B, 48, 18, 2, 3); p.r(B, 2, 10, 2, 2); p.r(B, 4, 2, 3, 3); p.r(B, 46, 8, 3, 3); }],
    hourmoth: [68, 54, p => { const W = '#d8bc84', D = '#8a6a3c', L = '#f6e6b8'; for (const s of [-1, 1]) { const X = 34; p.e(D, X + s * 17, 17, 15, 14); p.e(W, X + s * 17, 17, 13, 12); p.e(L, X + s * 19, 14, 7, 5); p.e(D, X + s * 13, 36, 11, 10); p.e(W, X + s * 13, 35, 9, 8); p.e(D, X + s * 17, 17, 6, 6); p.e('#fffaf0', X + s * 17, 17, 5, 5); p.l(INK, X + s * 17, 17, X + s * 17, 13, 1); p.l(INK, X + s * 17, 17, X + s * 17 + s * 3, 18, 1); range(4, i => p.r(D, X + s * (24 + i * 2) - 1, 24 + i, 2, 2)); }
      p.e('#5a4030', 34, 28, 5, 13); p.e('#a88458', 34, 17, 6, 5); range(4, i => p.r('#c8a878', 30, 26 + i * 4, 9, 1)); p.r('#7a2434', 35, 14, 3, 3); p.r('#7a2434', 30, 14, 3, 3); p.r('#ffb0a0', 37, 14, 1, 1); p.l('#5a4030', 32, 12, 25, 2, 1); p.l('#5a4030', 36, 12, 44, 2, 1); p.r(L, 23, 1, 3, 2); p.r(L, 43, 1, 3, 2); }],
    yesterday: [46, 60, p => { // whoever this was yesterday
      const A = '#6a5a4a', B = '#9a8664', L = '#d8c498'; p.t('#4a3e34', 17, 22, 13, 24, 33); p.t(A, 21, 20, 13, 22, 34); p.t(B, 25, 21, 7, 12, 32); range(6, i => p.r(i % 2 ? A : '#4a3e34', 8 + i * 5, 52 + i % 3 * 2, 4, 6)); p.e(A, 23, 12, 9, 9); p.e('#2a2018', 25, 13, 6, 7); p.r(EYE, 25, 11, 2, 3); p.r(EYE, 29, 11, 2, 3); p.r('#d8c498', 26, 17, 4, 1); p.r(L, 17, 4, 9, 1); p.l(A, 31, 26, 41, 31, 5); p.l(L, 41, 30, 44, 27, 1); p.l(L, 42, 32, 45, 32, 1); p.l(L, 41, 34, 44, 37, 1); p.l(A, 14, 26, 8, 38, 4);
      p.r('#f3e3bc', 27, 32, 9, 11); p.r('#c8303c', 27, 32, 9, 3); range(4, i => p.r('#8a7a5a', 29 + i % 2 * 3, 37 + (i >> 1) * 3, 2, 1)); }], // it still wears yesterday’s page of the calendar
  };
  Object.assign(root.EnemyArt.list, list);
  Object.assign(root.EnemyArt.faces, { hobbrute: [10, 4, 26], hobsling: [8, 2, 26], hobdrum: [9, 0, 26], magihob: [24, 2, 50], stump: [16, 6, 28], wisp: [9, 8, 26], mossbear: [52, 8, 28], forestgolem: [62, 14, 50], whelp: [54, 2, 48], aceBoss: [34, 0, 50], scarab: [32, 8, 28], cobra: [26, 0, 26], jackal: [14, 0, 28], ranuBoss: [34, 0, 50], glyph: [10, 6, 28], hourmoth: [20, 4, 28], yesterday: [10, 2, 26], feinPast: [34, 4, 50], feinVoid: [34, 4, 50] });

  // ---------- skill icons ----------
  Object.assign(root.EmberIcons, {
    echo(p) { // a ghostly flame steps out of a dial
      p.e('#8f6a2a', 12, 12, 11, 11); p.e('#f0dcae', 12, 12, 9, 9); range(12, i => { const a = i / 12 * TAU; p.r(i % 3 ? '#a8874e' : '#5a3a1a', Math.round(12 + Math.cos(a) * 8), Math.round(12 + Math.sin(a) * 8), 1 + !(i % 3), 1 + !(i % 3)); });
      p.l('#2a6f86', 12, 3, 13, 9, 3); p.l('#2a6f86', 8, 6, 9, 11, 3); p.l('#2a6f86', 17, 6, 16, 11, 3); p.e('#2a6f86', 12, 15, 7, 6); p.e('#7fd8e8', 12, 15, 5, 5); p.l('#7fd8e8', 12, 6, 12, 11, 2); p.e('#e6fdff', 12, 17, 3, 3); p.r('#16323e', 10, 14, 1, 3); p.r('#16323e', 14, 14, 1, 3);
    },
    'echo+'(p) { // two swords, one of steel and one that is not quite there
      p.l('#7f8aa0', 3, 3, 18, 18, 4); p.l('#eef4ff', 3, 3, 18, 18, 2); p.l('#ffd05a', 10, 9, 12, 12, 2); p.l(GOLD, 14, 20, 21, 14, 2); p.r('#8a1524', 19, 19, 3, 3);
      p.l('#2a6f86', 20, 3, 5, 18, 4); p.l('#b8f6ff', 20, 3, 5, 18, 2); p.l('#7fd8e8', 2, 14, 9, 20, 2); p.r('#7fd8e8', 2, 19, 3, 3); p.r('#ffffff', 11, 10, 3, 3);
    },
  });
})(globalThis);
