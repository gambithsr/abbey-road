// Sprites of characters who only appear in the story, based on gambit's art. Same rules as in heroes-art.js (60 x 56, facing left).
// Their names are in script.js (Npcs). The six orbs are drawn by ui.js, because they move on their own.
(function (root) {
  const { person, spikes } = root.HeroArt.kit, RED = '#c8203a', DEEP = '#7a1024', GOLD = '#e3b34c', LITE = '#ffe6a0', WHITE = ['#fbf9ff', '#c9c5dc'];

  Object.assign(root.HeroArt.list, {
    seer: p => person(p, { // without his cloak: a red crown of thorns, a collar like two wings and an apple
      hair: ['#f7f5fb', '#c4bfd6', '#ffffff'], bob: 6, eye: '#e0203c', skin: '#f7dfd2', skirt: WHITE, skirtW: 25, skirtL: 18, panel: RED, legs: '#f3f0fa', legs2: '#c9c5dc', boots: ['#f3f0fa', '#b9b4cc', RED], bootH: 4,
      top: ['#f7dfd2', '#e0b7a4'], sleeve: ['#f7dfd2', '#e0b7a4'], belt: RED, arm: [14, 32], arm2: [47, 28], blush: 0, smile: 1,
      back(p) {
        for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI, x = 31 + Math.cos(a) * 14, y = 12 + Math.sin(a) * 10; p.r(RED, Math.round(x), Math.round(y), 2, 2); } // the crown behind his head
        spikes(p, RED, [[17, 10, 13, 7, 1], [20, 5, 17, 1, 1], [27, 2, 26, 0, 1], [36, 2, 37, 0, 1], [42, 5, 46, 1, 1], [45, 10, 50, 7, 1]]);
        p.t(DEEP, 31, 8, 8, 26, 18); p.t(RED, 31, 10, 6, 20, 15);
        for (const [x, y, x2, y2] of [[20, 27, 5, 38], [5, 38, 1, 48], [41, 27, 52, 40], [52, 40, 57, 51]]) { p.l(WHITE[1], x, y + 1, x2, y2 + 1, 2); p.l(WHITE[0], x, y, x2, y2, 2); } // ribbons
      },
      mid(p) { p.r('#e0b7a4', 28, 26, 1, 5); p.l(WHITE[1], 36, 24, 32, 33, 3); p.l(WHITE[0], 24, 24, 26, 33, 3); p.l(WHITE[0], 35, 26, 26, 32, 2); p.r(RED, 28, 34, 2, 17); p.r(DEEP, 30, 36, 1, 15); p.l(WHITE[1], 22, 38, 19, 50, 1); p.l(WHITE[1], 36, 38, 40, 50, 1); },
      front(p) {
        for (let i = 0; i < 13; i++) { p.r(WHITE[0], 15 + i * .45, 14 + i, 7 - i * .2, 1); p.r(RED, 21 + i * .25, 15 + i, 1, 1); p.r(WHITE[0], 40 - i * .35, 12 + i, 9 - i * .4, 1); p.r(WHITE[1], 46 - i * .55, 13 + i, 2, 1); p.r(RED, 39 - i * .3, 13 + i, 1, 1); } // the collar
        for (const [x, y] of [[20, 24], [22, 27], [41, 21], [39, 24]]) p.r(RED, x, y, 1, 1);
        spikes(p, '#f7f5fb', [[24, 8, 20, 5], [27, 6, 25, 2], [32, 6, 35, 2], [37, 8, 41, 6], [33, 12, 34, 18, 2]]); spikes(p, '#c4bfd6', [[37, 13, 40, 17, 2]]); p.r(RED, 21, 19, 1, 1); // one eye stays behind the hair
        p.r(RED, 15, 29, 3, 1); p.r(RED, 17, 27, 2, 1); p.r(RED, 44, 27, 1, 3); p.e(RED, 48, 25, 2, 2); p.r('#ff8a94', 47, 24, 1, 1); p.r('#4a2a1a', 48, 22, 1, 1);
      },
    }),
    will: p => person(p, { // a halo, one black wing and a banner on a golden staff
      hair: ['#eceaf4', '#8f8aa4', '#ffffff'], long: 36, longW: 30, eye: '#e0a02c', skin: '#f9e6dc', skirt: WHITE, skirtW: 30, skirtL: 13, legs: '#1c1826', legs2: '#0f0c16', boots: ['#2a2434', '#14101c', GOLD], bootH: 6,
      top: WHITE, sleeve: ['#ffffff', '#d5d1e4'], belt: '#d23a5c', arm: [17, 29], arm2: [42, 33], blush: 0,
      back(p) { p.l('#1c1826', 38, 25, 50, 15, 3); for (let i = 0; i < 5; i++) p.l('#1c1826', 40 + i * 2, 24 - i, 51 + i, 22 + i * 4, 2); p.l('#4a4258', 40, 24, 50, 15, 1);
        p.t('#3a3546', 13, 0, 12, 22, 7); for (let i = 0; i < 25; i++) { const w = 14 - Math.abs(i - 7) * .45; p.r(i < 5 ? '#4c4658' : '#f3f0fa', 1 + Math.round(Math.sin(i / 5) * 2), 3 + i, Math.max(4, w), 1); } p.l(RED, 4, 11, 9, 17, 2); p.l(RED, 9, 17, 5, 22, 2); p.l(RED, 10, 10, 6, 15, 1); p.t(GOLD, 6, 26, 9, 3, 3); }, // the banner
      mid(p) { p.r('#1c1826', 22, 44, 6, 2); p.r('#1c1826', 33, 44, 8, 2); p.l('#d23a5c', 26, 24, 29, 32, 1); p.l('#d23a5c', 34, 24, 30, 32, 1); p.l('#c9c5dc', 27, 34, 25, 45, 1); p.l('#c9c5dc', 35, 34, 37, 45, 1); },
      front(p) {
        for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; p.r(i % 5 ? GOLD : LITE, Math.round(30 + Math.cos(a) * 9), Math.round(3 + Math.sin(a) * 2), 2, 1); } // the halo
        for (let i = 0; i < 5; i++) { p.r('#ffffff', 16 - i * .4, 28 + i, 7, 1); p.r('#ffffff', 40, 31 + i, 7 + i * .3, 1); } p.r('#1c1826', 15, 33, 7, 1); p.r('#1c1826', 41, 36, 7, 1); p.r('#d23a5c', 40, 30, 6, 1);
        p.l('#a87a28', 13, 3, 23, 53, 2); p.l(GOLD, 13, 3, 23, 53, 1); p.t(GOLD, 13, 0, 1, 7, 5); p.r(LITE, 13, 0, 1, 3); p.e(GOLD, 23, 50, 3, 3); p.r('#ffffff', 23, 50, 1, 1); p.r('#f9e6dc', 16, 28, 3, 3);
        p.l('#eceaf4', 22, 20, 21, 33, 2); p.l('#8f8aa4', 38, 20, 40, 44, 2);
      },
    }),
  });
})(globalThis);
