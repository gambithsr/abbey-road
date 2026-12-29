// The sprite and the skill icon of Alta's fire form: her white cape burns at the hem, Fein's red is in her hair and his gold on her shoulder.
(function (root) {
  const { person, spikes, flame, pauldron } = root.HeroArt.kit, GOLD = '#e3b34c';
  root.HeroArt.list.blaze = p => person(p, {
    hair: ['#3a2430', '#1c1018', '#d8463c'], long: 26, longW: 21, eye: '#ff7a2a', cape: ['#f7ece0', '#d8a890'], capeW: 31, capeL: 25, legs: '#2b2833', legs2: '#17141f', boots: ['#f4efe6', '#c4b6a2', '#cf2a33'], bootH: 8,
    top: ['#2b2833', '#17141f'], sleeve: ['#cf2a33', '#8a1524'], glove: '#2b2833', arm: [19, 30], arm2: [41, 31], belt: '#cf2a33',
    back(p) { for (const [x, y, x2, y2, c] of [[44, 48, 53, 38, '#e8401c'], [40, 50, 50, 46, '#ff9a2e'], [47, 40, 55, 28, '#e8401c'], [46, 44, 52, 36, '#ff9a2e'], [48, 34, 52, 24, '#ffb84a']]) p.l(c, x, y, x2, y2, 3); }, // the fire streams back from her
    mid(p) { p.l('#f7ece0', 23, 24, 20, 46, 3); p.l('#cf2a33', 24, 25, 22, 47, 1); for (const [x, h] of [[33, 6], [37, 9], [41, 7], [45, 10], [48, 5]]) { p.r('#e8401c', x, 52 - h, 3, h); p.r('#ff9a2e', x, 53 - (h >> 1), 2, h >> 1); p.r('#ffe27a', x, 52, 1, 1); } }, // the burning hem
    front(p) {
      p.r(GOLD, 28, 25, 1, 5); p.r(GOLD, 26, 27, 5, 1); p.r('#ff7a2a', 28, 27, 1, 1); pauldron(p, 38, 25, '#e3b34c', '#a8742a'); p.l(GOLD, 30, 34, 34, 40, 1);
      spikes(p, '#cf2a33', [[24, 9, 23, 6, 2], [36, 8, 40, 5, 2]]); p.l('#cf2a33', 38, 14, 41, 32, 2); p.l('#ff7a4a', 41, 30, 43, 38, 2); p.l('#cf2a33', 22, 11, 21, 17, 1); // Fein's red in her hair
      flame(p, 17, 30, 2); p.r('#fff6d0', 17, 32, 1, 2);
    },
  });
  root.EmberIcons = { blaze(p) {
    p.l('#8a1524', 22, 1, 10, 11, 5); p.l('#e8401c', 22, 2, 11, 12, 4); p.l('#ff9a2e', 22, 5, 13, 13, 3); p.l('#ffe27a', 21, 8, 14, 14, 2); p.e('#e8401c', 8, 15, 6, 6); p.e('#ff9a2e', 8, 16, 4, 4); p.e('#ffe27a', 7, 17, 2, 2); p.r('#fff', 7, 17, 1, 2);
    p.l('#cf2a33', 2, 7, 6, 11, 2); p.l('#ff9a2e', 13, 21, 18, 20, 2);
  } };
})(globalThis);
