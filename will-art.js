// The Will as a playable character: the sprite is the one from the story (npc-art.js), here are only the icons of the skill and of the enhanced skill ("will+").
(function (root) {
  const ring = (p, col, cx, cy, rx, ry, n, w = 2) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; p.r(col, Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), w, w); } };
  Object.assign(root.EmberIcons, {
    will(p) { // a halo comes down like a weight
      for (const x of [4, 8, 14, 18]) p.r('#ff8a94', x, x % 8 ? 1 : 0, 1, 7);
      ring(p, '#a87a28', 10, 11, 9, 4, 40, 3); ring(p, '#ffe6a0', 10, 10, 9, 4, 40, 2); p.r('#e0304a', 10, 1, 3, 10); p.t('#e0304a', 11, 16, 9, 1, 5); p.r('#ffb0b8', 11, 2, 1, 12);
      p.r('#c9c5dc', 3, 21, 18, 2); p.r('#fbf9ff', 5, 21, 6, 1); p.r('#1a0e1e', 11, 20, 2, 3);
    },
    'will+'(p) { // an eye between white and black, with six red moons
      p.r('#f4eef6', 0, 0, 12, 24); p.r('#0d0a13', 12, 0, 12, 24);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .52, x = Math.round(12 + Math.cos(a) * 9), y = Math.round(12 + Math.sin(a) * 9); p.e('#e0304a', x, y, 2, 2); p.r('#ffb0b8', x - 1, y - 1, 1, 1); }
      p.e('#e3b34c', 12, 12, 7, 4); p.e('#ffffff', 12, 12, 6, 3); p.e('#e0304a', 12, 12, 3, 3); p.r('#1a0e1e', 11, 10, 2, 5);
    },
  });
})(globalThis);
