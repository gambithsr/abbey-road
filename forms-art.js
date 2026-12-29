// Sprites and skill icons of the three forms found in Aeria (forms.js), and of Bram, who is only met as an enemy. Same rules as in heroes-art.js
// (60 x 56, facing left). An icon with a + belongs to the enhanced action.
(function (root) {
  const { person, spikes } = root.HeroArt.kit, INK = '#1a0e1e', GOLD = '#e3b34c', LITE = '#ffe6a0', PINK = '#ff6bd0', STEEL = ['#6f849e', '#a9bbce', '#e2ebf4'];
  const spirit = (p, x, y, n, flip, c = '#cdb0ff', l = '#f3eaff') => { // a small ghost with a tail
    p.e(c, x, y, n, n); p.t(c, x, y, n * 2, n * 2, n + 2); for (let i = 0; i < 3; i++) p.r(c, x - n + i * n, y + n + 1, Math.max(1, n - 1), 2 + (i + (flip ? 1 : 0)) % 2); p.e(l, x - 1, y - 1, Math.max(1, n - 2), Math.max(1, n - 2)); p.r('#4a1f86', x - (n > 3 ? 2 : 1), y, 1, 2); p.r('#4a1f86', x + 1, y, 1, 2); if (n > 3) p.r('#4a1f86', x - 1, y + 3, 2, 1); };
  const note = (p, x, y, c, two) => { p.r(c, x, y - 6, 1, 7); p.r(c, x - 2, y, 3, 2); if (two) { p.r(c, x, y - 7, 6, 2); p.r(c, x + 5, y - 6, 1, 6); p.r(c, x + 3, y - 1, 3, 2); } else p.r(c, x + 1, y - 6, 2, 2); };

  Object.assign(root.HeroArt.list, {
    staffless: p => { // Liliana right after her staff broke: the same drawing without it, a half in each hand
      const gone = ['#3a2a48', '#9a5cf0', '#e9d4ff', '#c9a2ff'], keep = f => (c, ...n) => { if (!gone.includes(c) && !(c === GOLD && n[0] === 13 && n[1] === 13)) f(c, ...n); };
      root.HeroArt.list.liliana({ r: keep(p.r), e: keep(p.e), l: keep(p.l), t: keep(p.t) }); p.l('#3a2a48', 15, 24, 9, 41, 2); p.r('#8a6a9a', 15, 23, 2, 1); p.l('#3a2a48', 41, 30, 47, 44, 2); p.r(GOLD, 45, 42, 5, 2); p.t('#6a5a80', 48, 45, 5, 1, 7); p.r('#8a7a9a', 40, 29, 2, 1); },
    choir: p => person(p, { // no staff any more: her hands are free, and those who used to live in it stand around her
      hair: ['#d9c4ff', '#9a78dc', '#ffffff'], long: 30, longW: 28, eye: '#8f4fe8', cape: ['#8f63dc', '#5a35a0'], capeW: 38, capeL: 27, capeTrim: '#e6d4ff', skirt: ['#fbf8ff', '#cfc0ea'], skirtW: 26, skirtL: 18, hem: '#a884ee', legs: '#e9def7', legs2: '#bfaedb', boots: ['#d9cdec', '#8a68c8', '#8f63dc'], bootH: 3,
      top: ['#fbf8ff', '#a884ee'], sleeve: ['#8f63dc', '#5a35a0'], arm: [14, 21], arm2: [46, 21], belt: '#a884ee', smile: 1,
      back(p) { for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; p.r(i % 4 ? '#a884ee' : '#f3eaff', Math.round(30 + Math.cos(a) * 20), Math.round(15 + Math.sin(a) * 13), 2, 1); } spirit(p, 49, 12, 5, true); spirit(p, 53, 32, 4); },
      mid(p) { p.l('#8f63dc', 24, 25, 20, 48, 3); p.l('#8f63dc', 36, 27, 41, 48, 3); p.l('#a884ee', 30, 36, 30, 50, 1); },
      front(p) { p.l('#d9c4ff', 28, 5, 23, 1, 1); p.r('#d9c4ff', 28, 4, 2, 2); p.l('#d9c4ff', 33, 5, 37, 1, 1); p.r('#ffffff', 23, 8, 12, 1); p.e('#a884ee', 29, 8, 1, 1); p.r('#ffffff', 29, 7, 1, 1); p.e('#a884ee', 29, 25, 2, 2); p.r('#ffffff', 29, 24, 1, 1);
        p.l('#d9c4ff', 21, 13, 18, 29, 2); p.l('#d9c4ff', 38, 17, 43, 38, 3); p.l('#ffffff', 39, 20, 42, 33, 1);
        spirit(p, 8, 13, 5); spirit(p, 6, 36, 4, true); spirit(p, 19, 3, 2); for (const [x, y] of [[14, 45], [3, 25], [47, 44], [42, 3], [54, 22]]) { p.r('#e6d4ff', x, y, 1, 3); p.r('#e6d4ff', x - 1, y + 1, 3, 1); } },
    }),
    melody: p => person(p, { // half of him is still the Folio who owns a clean cape. The other half has heard the song
      hair: ['#d8b88e', '#6a4a8a', '#f5dfb8'], eye: PINK, bob: 6, cape: ['#2a1440', '#6a2a9a'], capeW: 42, capeL: 27, capeTrim: PINK, legs: '#3a2a50', legs2: '#241838', boots: ['#241236', '#140a20', PINK], bootH: 10,
      top: ['#f3f0e6', '#8a7aa8'], shirt: '#3a1a5a', arm: [16, 23], arm2: [22, 24], belt: PINK, smile: 1, blush: 0,
      back(p) { for (const [x, x2, y2] of [[41, 53, 45], [44, 57, 36], [40, 47, 53]]) { p.l('#2a1440', x, 28, x2, y2, 3); p.l('#8a3fc0', x, 28, x2, y2, 1); } },
      mid(p) { p.t('#3a1a5a', 28, 33, 5, 8, 12); p.t('#2a1440', 37, 23, 8, 15, 8); p.r(PINK, 33, 30, 9, 1); },
      front(p) { spikes(p, '#d8b88e', [[23, 8, 20, 4], [28, 7, 25, 2]]); spikes(p, '#8a5aa8', [[33, 7, 36, 2], [38, 11, 42, 7], [37, 14, 41, 13, 2]]); p.r(PINK, 36, 5, 1, 4); p.r('#6a4a8a', 24, 9, 2, 5); p.l('#a040ff', 34, 17, 37, 21, 1); p.r('#a040ff', 35, 20, 1, 2);
        p.l('#1a0a2c', 4, 23, 25, 19, 3); p.l('#a855ff', 4, 23, 25, 19, 1); for (const x of [8, 12, 16, 20]) p.r('#ffd0f4', x, 23 - ((x - 4) / 5 | 0), 1, 1); p.r(PINK, 2, 22, 3, 3); p.r('#6fe3ae', 37, 24, 2, 2);
        note(p, 6, 14, PINK, true); note(p, 4, 38, '#c08bff'); note(p, 50, 12, '#c08bff', true); note(p, 13, 45, PINK); p.l('#8a3fc0', 1, 30, 11, 32, 1); p.l('#8a3fc0', 3, 7, 13, 5, 1); },
    }),
    dawn: p => person(p, { // the hood is down. Brown hair, freckles: that is how she looked the whole time
      hair: ['#8a5434', '#5a3220', '#d09058'], long: 25, longW: 21, eye: '#d8861c', skin: '#f3cba8', cape: ['#fff6e0', '#e6b860'], capeW: 38, capeL: 25, capeTrim: GOLD, skirt: ['#fffaf0', '#e8d0a0'], skirtW: 23, skirtL: 15, panel: '#ffd878', hem: GOLD, legs: '#7a5238', legs2: '#543624', boots: ['#8a5a34', '#5c3a20', GOLD], bootH: 9,
      top: ['#fffaf0', '#e6b860'], glove: '#8a5a34', arm: [15, 28], belt: '#8a5a34', smile: 1,
      back(p) { p.e('#ffe9a8', 31, 13, 14, 13); p.e('#fff6d8', 31, 13, 11, 10); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.l('#ffd878', Math.round(31 + Math.cos(a) * 14), Math.round(13 + Math.sin(a) * 13), Math.round(31 + Math.cos(a) * 17), Math.round(13 + Math.sin(a) * 15), 1); } p.t('#e6b860', 34, 22, 14, 20, 6); p.l('#6b4326', 42, 22, 47, 10, 4); for (const [x, y] of [[45, 8], [48, 9], [50, 12]]) { p.r('#ffffff', x, y - 3, 2, 4); p.r(GOLD, x, y + 1, 1, 3); } },
      mid(p) { p.l('#8a5a34', 24, 25, 36, 32, 2); p.e(GOLD, 30, 28, 2, 2); p.r('#ffffff', 29, 27, 1, 1); },
      front(p) { p.t('#fff6e0', 31, 22, 15, 21, 3); p.r(GOLD, 22, 24, 17, 1); p.r('#c98a64', 22, 18, 1, 1); p.r('#c98a64', 24, 19, 1, 1); p.r('#c98a64', 28, 18, 1, 1); p.r('#c98a64', 30, 19, 1, 1); p.l('#8a5434', 38, 17, 41, 34, 3); p.l('#d09058', 38, 18, 40, 30, 1); p.r(GOLD, 40, 34, 3, 2); p.r(GOLD, 23, 8, 12, 1); p.e('#ffffff', 34, 7, 2, 1); p.r('#ffd878', 34, 7, 1, 1);
        for (let i = 0; i < 46; i++) { const t = i / 45 * 2 - 1, x = 11 + t * t * 9 - (Math.abs(t) < .12 ? 1 : 0), y = 29 + t * 23; p.r(i % 6 < 2 ? '#fff6d8' : GOLD, Math.round(x) - 1, Math.round(y), 3, 1); } p.l('#ffffff', 20, 7, 20, 51, 1); p.l('#ffe98a', 4, 29, 22, 29, 1); p.r('#ffffff', 2, 28, 3, 3); for (const [x, y] of [[6, 18], [5, 41], [14, 5], [50, 36]]) { p.r('#ffe98a', x, y - 1, 1, 3); p.r('#ffe98a', x - 1, y, 3, 1); } },
    }),
    bram: p => person(p, { // vice captain: a beard in two braids, one eye, and an anchor on a chain that is his own
      hair: ['#c0c4cc', '#7f8494', '#ffffff'], bob: 5, eye: '#3a6fa8', skin: '#d79a74', cape: ['#234a5c', '#142e3c'], capeW: 40, capeL: 24, capeTrim: GOLD, legs: '#4a4038', legs2: '#2e2722', boots: ['#3a2a20', '#20160f', GOLD], bootH: 10, skirt: ['#234a5c', '#142e3c'], skirtW: 22, skirtL: 9,
      top: ['#e8dcc4', '#b8a888'], sleeve: ['#d79a74', '#a86c4c'], glove: '#5c3a24', arm: [14, 27], arm2: [46, 32], belt: '#5c3a24', blush: 0,
      back(p) { for (let i = 0; i < 9; i++) p.e(STEEL[i % 2], 46 + (i % 2), 8 + i * 3, 2, 2); },
      mid(p) { p.t('#e8dcc4', 30, 23, 18, 14, 10); for (let i = 0; i < 4; i++) p.r('#3a6f8a', 22, 24 + i * 3, 16, 1); p.l('#5c3a24', 22, 24, 37, 33, 2); p.e(GOLD, 29, 33, 2, 2); p.r('#7a1f2c', 36, 25, 1, 6); },
      front(p) {
        p.t('#a03040', 30, 4, 14, 20, 6); p.r('#7a1f2c', 20, 9, 20, 2); p.l('#a03040', 39, 9, 46, 13, 3); p.l('#a03040', 39, 10, 44, 17, 2); for (const [x, y] of [[25, 6], [31, 7], [35, 5]]) p.r('#f0d0c8', x, y, 1, 1); // headscarf
        p.r(INK, 26, 14, 5, 4); p.l(INK, 21, 11, 38, 15, 1); p.r('#7f8494', 21, 13, 4, 1); // eye patch
        p.t('#c0c4cc', 26, 19, 12, 9, 7); p.r('#ffffff', 22, 19, 8, 1); p.r('#8a4a3a', 24, 21, 3, 1); p.l('#c0c4cc', 24, 25, 22, 34, 3); p.l('#c0c4cc', 29, 25, 30, 34, 3); p.r(GOLD, 22, 31, 3, 2); p.r(GOLD, 29, 31, 3, 2); p.r('#c0c4cc', 32, 15, 3, 7);
        p.e('#d79a74', 20, 25, 4, 3); p.e('#d79a74', 41, 26, 4, 4); p.l('#3a6f8a', 42, 25, 44, 28, 1); p.l('#3a6f8a', 44, 25, 42, 28, 1); // a tattoo of the only thing he trusts
        p.l(STEEL[0], 12, 9, 12, 45, 5); p.l(STEEL[1], 11, 9, 11, 45, 3); p.r(STEEL[2], 10, 11, 1, 30); p.r(STEEL[0], 4, 14, 17, 4); p.r(STEEL[1], 4, 14, 17, 2); for (let a = .15; a < 3; a += .06) { p.r(STEEL[0], Math.round(11 + Math.cos(a) * 10), Math.round(38 + Math.sin(a) * 9), 4, 4); p.r(STEEL[1], Math.round(11 + Math.cos(a) * 10), Math.round(38 + Math.sin(a) * 9), 2, 2); } spikes(p, STEEL[1], [[1, 40, 0, 34, 3], [21, 40, 24, 34, 3]]); p.e(STEEL[0], 12, 6, 4, 4); p.e(INK, 12, 6, 1, 1); p.r('#5c3a24', 9, 26, 7, 4);
      },
    }),
  });

  Object.assign(root.EmberIcons, {
    choir(p) { p.e('#6a3fb0', 11, 11, 11, 11); p.e('#3a1f70', 11, 11, 9, 9); spirit(p, 5, 13, 4, true); spirit(p, 17, 13, 4); spirit(p, 11, 8, 5, false, '#e0ccff', '#ffffff'); p.r('#fff', 11, 0, 1, 2); note(p, 4, 6, LITE); note(p, 19, 6, LITE); },
    melody(p) { p.l('#1a0a2c', 1, 20, 17, 11, 4); p.l('#a855ff', 1, 20, 17, 11, 2); for (const x of [5, 9, 13]) p.r('#ffd0f4', x, 18 - ((x - 1) >> 1), 1, 1); note(p, 8, 9, PINK, true); note(p, 19, 8, '#e6c8ff'); p.r(PINK, 18, 17, 2, 2); p.r('#c08bff', 21, 20, 2, 2); },
    'melody+'(p) { p.e('#6a1f9a', 11, 11, 11, 11); p.e('#12061e', 11, 11, 8, 8); for (let i = 0; i < 5; i++) p.r('#a855ff', 0, 5 + i * 3, 23, 1); p.r('#fff', 9, 3, 2, 14); p.r('#fff', 9, 2, 9, 3); p.r('#fff', 17, 3, 2, 11); p.e(PINK, 7, 17, 3, 2); p.e(PINK, 15, 14, 3, 2); p.r('#fff', 6, 16, 2, 1); p.r('#fff', 14, 13, 2, 1); }, // the last two notes, over the hole
    dawn(p) { p.e('#ffb84a', 11, 22, 11, 9); p.e('#fff0a8', 11, 23, 7, 6); for (const [x, y] of [[4, 9], [11, 5], [18, 9]]) { p.l('#8a5a34', x, y + 9, x, y, 1); p.t('#ffffff', x, y - 4, 1, 6, 5); p.r(GOLD, x - 2, y + 7, 2, 3); p.r(GOLD, x + 1, y + 7, 2, 3); } },
  });
})(globalThis);
