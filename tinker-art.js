// Sprites and skill icons of the eight Tinkerers of Aeria, and the sprites of their machines. Same rules as in heroes-art.js.
// The characters are 60 x 56 and the machines [width, height, drawing]; everybody faces left.
(function (root) {
  const { person, spikes, flame } = root.HeroArt.kit;
  const INK = '#1a0e1e', BRASS = '#d9a441', LITE = '#ffe6a0', DARK = '#8a5f22', STEEL = ['#c3cde0', '#7f8ca8', '#eef4ff'], SKY = '#8fd8ff';
  // a cogwheel: a disc with teeth and a hole
  const cog = (p, x, y, n, c = BRASS, hole = '#5b3a18') => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.r(c, Math.round(x + Math.cos(a) * (n + 1)) - (n > 3 ? 1 : 0), Math.round(y + Math.sin(a) * (n + 1)) - (n > 3 ? 1 : 0), n > 3 ? 3 : 1, n > 3 ? 3 : 1); } p.e(c, x, y, n, n); if (n > 1) p.e(hole, x, y, Math.max(0, (n >> 1) - 1), Math.max(0, (n >> 1) - 1)); };
  const goggles = (p, x, y, c = SKY, strap = '#4a2f20') => { p.r(strap, x - 3, y + 1, 20, 2); for (const i of [0, 7]) { p.e(BRASS, x + i, y + 1, 3, 3); p.e(c, x + i, y + 1, 2, 2); p.r('#ffffff', x + i - 1, y, 1, 1); } };
  const bolt = (p, x, y, c = '#fff', s = 1) => { p.l(c, x + 2 * s, y, x, y + 3 * s, 1); p.l(c, x, y + 3 * s, x + 2 * s, y + 3 * s, 1); p.l(c, x + 2 * s, y + 3 * s, x - s, y + 7 * s, 1); };
  const plane = (p, x, y, c = '#ffffff', d = '#b9cbe6') => { p.l(c, x, y + 3, x + 9, y, 2); p.l(d, x + 1, y + 4, x + 9, y + 5, 1); p.l(c, x, y + 3, x + 8, y + 7, 1); };
  // a broad man: wide chest and shoulders, thick bare arms and heavy legs over the shared body
  const broad = (p, sk, skd, o) => {
    p.r(o.legs[0], 21, 38, 8, 13); p.r(o.legs[0], 31, 38, 8, 13); p.r(o.legs[1], 27, 39, 2, 12); p.r(o.legs[1], 37, 39, 2, 12); p.r(o.boots[0], 19, 45, 10, 8); p.r(o.boots[0], 30, 45, 10, 8); p.r(o.boots[1], 27, 46, 2, 7); p.r(o.boots[1], 38, 46, 2, 7); p.r(o.boots[2], 19, 45, 10, 1); p.r(o.boots[2], 30, 45, 10, 1);
    p.t(sk, 30, 22, 24, 17, 11); p.r(sk, 21, 32, 18, 6); p.r(skd, 35, 26, 4, 10); // chest
    p.e(sk, 42, 26, 5, 4); p.l(skd, 42, 27, 45, 36, 5); // back arm
  };
  const strongArm = (p, sk, skd, x, y) => { p.e(sk, 18, 26, 6, 5); p.l(sk, 15, 27, x, y, 6); p.r(skd, 20, 29, 3, 2); };

  Object.assign(root.HeroArt.list, {
    // ---------- the two giants (rows are doubled in sprites.js) ----------
    hagen: p => person(p, { // cannon master: bare arms, leather apron, a beard like a chimney brush
      hair: ['#5a2f1c', '#371a10', '#94583a'], bob: 4, eye: '#3f7a4a', skin: '#dba27a', legs: '#4a3a36', boots: ['#3a2820', '#241812', BRASS], bootH: 8, top: ['#7a4a2c', '#51301c'], sleeve: ['#dba27a', '#b87c58'], arm: [16, 32], arm2: [45, 33], belt: '#3a2820', blush: 0,
      back(p) { p.l('#6b4326', 50, 4, 43, 52, 3); p.r('#c3cde0', 47, 1, 8, 5); p.r('#7f8ca8', 47, 5, 8, 2); }, // the ramrod
      mid(p) { broad(p, '#dba27a', '#b87c58', { legs: ['#4a3a36', '#2f2422'], boots: ['#3a2820', '#241812', BRASS] }); p.t('#7a4a2c', 28, 26, 13, 15, 8); p.t('#7a4a2c', 28, 34, 15, 17, 11); p.r('#51301c', 33, 27, 2, 17); p.l('#51301c', 23, 22, 25, 27, 2); p.l('#51301c', 34, 22, 33, 27, 2); p.r('#3a2820', 20, 33, 19, 3); p.r(BRASS, 26, 33, 4, 3); p.r('#c3cde0', 22, 37, 2, 5); p.r(INK, 27, 38, 4, 1); p.r('#e8602a', 24, 43, 9, 1); },
      front(p) { p.r('#dba27a', 24, 7, 11, 4); p.r('#5a2f1c', 22, 5, 16, 3); spikes(p, '#5a2f1c', [[24, 6, 21, 4, 4], [27, 5, 24, 2, 4], [31, 5, 29, 1, 4], [35, 6, 36, 2, 4]]); // brow, short wild hair
        p.t('#5a2f1c', 27, 18, 13, 11, 4); p.t('#5a2f1c', 26, 22, 11, 4, 6); p.r('#94583a', 22, 20, 2, 5); p.r('#371a10', 23, 20, 6, 1); p.r('#dba27a', 24, 21, 3, 1); p.r('#5a2f1c', 21, 13, 3, 1); p.r('#5a2f1c', 27, 13, 4, 1); p.r('#5a2f1c', 34, 12, 3, 9); p.r('#c98a64', 20, 17, 2, 2);
        strongArm(p, '#dba27a', '#b87c58', 11, 35); p.l('#51301c', 13, 31, 17, 34, 2); p.r('#dba27a', 8, 35, 8, 6); p.r('#b87c58', 8, 39, 8, 2); // fist
        p.r('#3a4668', 16, 24, 1, 4); p.r('#3a4668', 14, 26, 5, 1); p.e('#2b2a36', 7, 46, 6, 6); p.r('#5d5c70', 3, 42, 3, 2); p.r('#8f8ea6', 4, 42, 1, 1); p.l('#c9a06a', 8, 40, 10, 37, 1); p.e('#ff9a2e', 11, 36, 1, 1); p.r('#ffe27a', 11, 34, 1, 1); },
    }),
    brannoc: p => person(p, { // gatekeeper: frost-grey hair, square jaw, gauntlets as big as his head
      hair: ['#8fa3bd', '#5d708c', '#dbe8f7'], long: 16, longW: 19, eye: '#3f9ad0', skin: '#c98d68', legs: '#38455f', boots: ['#7f8ca8', '#55617c', '#dbe8f7'], bootH: 9, top: ['#c98d68', '#a26a4a'], arm: [16, 32], arm2: [45, 34], belt: '#4a2f20', blush: 0, cape: ['#e9f1fa', '#a9bdd6'], capeW: 34, capeL: 14,
      mid(p) { broad(p, '#c98d68', '#a26a4a', { legs: ['#38455f', '#253047'], boots: ['#7f8ca8', '#55617c', '#dbe8f7'] }); p.r('#a26a4a', 29, 25, 1, 11); p.r('#a26a4a', 23, 28, 5, 1); p.r('#a26a4a', 31, 28, 5, 1); p.r('#a26a4a', 25, 32, 9, 1); p.l('#4a2f20', 21, 23, 37, 34, 3); p.r(BRASS, 27, 26, 4, 4); p.r('#4a2f20', 20, 35, 19, 4); cog(p, 29, 37, 2); p.t('#5d7ba6', 29, 39, 15, 18, 6); p.r('#8fb4e0', 23, 39, 2, 6); },
      front(p) { p.t('#e9f1fa', 30, 21, 21, 27, 4); for (let i = 0; i < 6; i++) p.r('#a9bdd6', 18 + i * 5, 24, 2, 2); // fur collar
        p.r('#8fa3bd', 22, 5, 16, 4); spikes(p, '#8fa3bd', [[24, 7, 20, 5, 4], [27, 5, 24, 2, 4], [31, 4, 30, 2, 4], [35, 6, 38, 4, 4]]); p.r('#c98d68', 20, 18, 12, 4); p.r('#5d708c', 21, 21, 10, 2); p.r('#5d708c', 20, 19, 1, 3); p.r('#5d708c', 31, 18, 2, 4); p.r('#7a4a34', 23, 19, 5, 1); p.r('#5d708c', 21, 13, 3, 1); p.r('#5d708c', 27, 13, 4, 1); p.l('#8a5a40', 25, 12, 27, 18, 1); // jaw, stubble, scar
        strongArm(p, '#c98d68', '#a26a4a', 12, 33); p.t('#7f8ca8', 11, 33, 9, 12, 8); p.r('#dbe8f7', 6, 33, 3, 8); p.e('#7f8ca8', 10, 44, 6, 5); p.r('#dbe8f7', 6, 41, 4, 2); p.r(SKY, 9, 36, 3, 3); p.r(INK, 6, 45, 8, 1);
        p.t('#7f8ca8', 47, 34, 8, 11, 7); p.e('#7f8ca8', 47, 43, 5, 4); p.r('#dbe8f7', 44, 35, 2, 5); p.r(SKY, 47, 37, 3, 3); },
    }),
    // ---------- two women ----------
    octavia: p => person(p, { // organ builder: opera gown, long gloves, organ pipes on her shoulder
      hair: ['#7a2f52', '#4a1733', '#c0648a'], long: 30, longW: 23, eye: '#8f5fe0', cape: ['#3f2a63', '#22153a'], capeW: 38, skirt: ['#5a3a8a', '#2c1b4a'], skirtW: 27, skirtL: 19, panel: '#c9b4f0', hem: '#d9c8ff', legs: '#22153a', boots: ['#22153a', '#140c24', BRASS], bootH: 4,
      top: ['#5a3a8a', '#2c1b4a'], glove: '#e9defa', sleeve: ['#e9defa', '#b9a6da'], belt: BRASS, arm: [15, 27], arm2: [43, 32], blush: 0,
      back(p) { for (const [x, h] of [[43, 20], [47, 26], [51, 17]]) { p.r('#e8edf8', x, 38 - h, 3, h); p.r('#8f9ab8', x + 2, 38 - h, 1, h); p.r('#3f2a63', x, 42 - h, 3, 2); } },
      mid(p) { p.r('#c9b4f0', 27, 24, 3, 8); for (let i = 0; i < 4; i++) p.r(INK, 20 + i * 6, 49, 3, 3); },
      front(p) { p.e('#7a2f52', 35, 5, 6, 4); p.r('#c0648a', 32, 3, 5, 1); p.l('#e9defa', 38, 6, 45, 1, 2); p.l('#c9a4ff', 39, 7, 46, 5, 1); p.r(BRASS, 29, 6, 3, 2); p.r('#e8408a', 26, 19, 3, 1); p.r(BRASS, 37, 18, 1, 3); p.r('#d9c8ff', 26, 22, 7, 2); p.r('#8f5fe0', 28, 23, 2, 2);
        p.l('#c3cde0', 14, 27, 10, 17, 1); p.l('#eef4ff', 10, 18, 8, 7, 1); p.l('#eef4ff', 10, 18, 14, 6, 1); p.r('#c3cde0', 9, 16, 4, 2); for (const [x, y] of [[4, 12], [2, 22], [6, 33]]) { p.r('#c9a4ff', x, y, 2, 2); p.r('#c9a4ff', x + 2, y - 5, 1, 6); p.r('#c9a4ff', x + 2, y - 5, 3, 1); } },
    }),
    isaura: p => person(p, { // keeper of the storm: a jar full of weather and hair that never quite settles
      hair: ['#b9e0e8', '#6fa3b8', '#f2fdff'], long: 31, longW: 27, eye: '#d050d8', cape: ['#2b3457', '#171c36'], capeW: 36, capeTrim: '#c08bff', skirt: ['#39406e', '#1e2344'], skirtW: 23, skirtL: 17, panel: '#8a5fd0', legs: '#1e2344', boots: ['#1e2344', '#10132a', BRASS], bootH: 8,
      top: ['#39406e', '#1e2344'], shirt: '#f0eaf8', sleeve: ['#39406e', '#1e2344'], glove: '#171c36', belt: BRASS, arm: [13, 27], arm2: [42, 33], blush: 0,
      mid(p) { p.l(BRASS, 25, 25, 33, 31, 1); cog(p, 33, 36, 2); p.r(BRASS, 24, 39, 1, 9); },
      front(p) { spikes(p, '#b9e0e8', [[38, 16, 44, 13, 2], [39, 24, 46, 23, 2], [24, 7, 21, 3, 2], [33, 6, 36, 2, 2]]); goggles(p, 25, 7, '#d6a0ff'); p.r('#c0408a', 26, 19, 3, 1); p.r(BRASS, 37, 19, 1, 3); p.r('#c08bff', 27, 24, 3, 2);
        p.r(BRASS, 4, 12, 12, 3); p.e('#4a3a80', 10, 22, 7, 7); p.e('#7a55c8', 9, 21, 5, 5); p.e('#c9a4ff', 8, 19, 3, 1); bolt(p, 9, 18, '#ffffff'); p.r('#e8f8ff', 4, 18, 1, 6); p.r(BRASS, 5, 29, 11, 2); p.r('#c08bff', 1, 9, 1, 3); p.r('#c08bff', 18, 11, 2, 1); p.r('#c08bff', 2, 33, 2, 1); },
    }),
    // ---------- two slender young men ----------
    lucien: p => person(p, { // duelist: tailcoat, watch chain, rapier
      hair: ['#d8c9ee', '#9a86c2', '#ffffff'], bob: 9, eye: '#4f8fd0', skin: '#f9dcca', cape: ['#2f3a5c', '#1c2440'], capeW: 19, capeL: 24, legs: '#262b42', legs2: '#171a2b', boots: ['#171a2b', '#0e101c', STEEL[0]], bootH: 12, top: ['#f4f2fa', '#c2c0d6'], shirt: '#5f86c8', sleeve: ['#2f3a5c', '#1c2440'], glove: '#f4f2fa', belt: STEEL[0], arm: [17, 28], arm2: [40, 35], smile: 1,
      fringe: [[-9, 3], [-7, 5], [-5, 3], [-1, 3], [1, 7], [3, 9]],
      mid(p) { p.r('#2f3a5c', 34, 23, 3, 10); p.l(STEEL[2], 25, 30, 31, 31, 1); p.e(STEEL[0], 31, 32, 1, 1); p.r('#262b42', 25, 34, 9, 5); },
      front(p) { p.l('#d8c9ee', 24, 8, 20, 12, 2); p.l('#d8c9ee', 30, 6, 26, 3, 2); p.l('#ffffff', 31, 5, 28, 3, 1); p.r('#9a86c2', 36, 20, 3, 5); p.r('#5f86c8', 36, 24, 3, 2); p.r(LITE, 36, 18, 1, 2); p.r('#7a5aa0', 21, 13, 3, 1); p.r('#7a5aa0', 27, 13, 3, 1); // lashes
        p.r('#ffffff', 27, 22, 5, 3); p.r('#5f86c8', 28, 24, 2, 2); p.l(STEEL[1], 20, 32, 14, 26, 2); p.e(BRASS, 16, 28, 2, 2); p.l(STEEL[2], 14, 26, 1, 9, 1); p.l(STEEL[0], 15, 26, 2, 9, 1); p.r('#fff', 1, 7, 1, 2); cog(p, 49, 14, 3, STEEL[0], '#4a5674'); cog(p, 54, 22, 2, BRASS); },
    }),
    florian: p => person(p, { // lens grinder: curls, open shirt, short jacket, light in every colour
      hair: ['#f6c27a', '#cf8a4a', '#fff0c0'], bob: 7, eye: '#3fa07a', skin: '#fbdcc4', legs: '#f1ece2', legs2: '#c4bba8', boots: ['#9a6a44', '#6b4528', '#f6d9a0'], bootH: 7, top: ['#ffffff', '#d3dcec'], sleeve: ['#7fc4e8', '#4f94c0'], glove: '#fbdcc4', belt: '#9a6a44', arm: [16, 24], arm2: [42, 30], smile: 1, cape: ['#7fc4e8', '#4f94c0'], capeW: 15, capeL: 10,
      mid(p) { p.r('#7fc4e8', 23, 23, 3, 7); p.r('#4f94c0', 33, 23, 4, 7); p.r('#fbdcc4', 27, 23, 3, 3); p.r('#f1ece2', 25, 33, 10, 6); p.r('#9a6a44', 25, 32, 10, 1); p.r('#ff9ab0', 24, 35, 2, 4); },
      front(p) { for (const [x, y, n] of [[23, 7, 3], [28, 5, 3], [33, 5, 3], [37, 8, 3], [39, 13, 2], [38, 18, 2], [21, 11, 1]]) p.e('#f6c27a', x, y, n, n - (n > 2 ? 1 : 0)); for (const [x, y] of [[22, 6], [27, 4], [32, 4]]) p.r('#fff0c0', x, y, 3, 1); p.r('#cf8a4a', 36, 10, 2, 2); p.r('#a8653a', 21, 13, 3, 1); p.r('#a8653a', 27, 13, 3, 1); p.r('#7fc4e8', 38, 21, 1, 2); p.r('#ff9ab0', 26, 20, 2, 1);
        p.l(BRASS, 15, 26, 14, 33, 2); p.e(BRASS, 13, 19, 6, 6); p.e('#bfeaff', 13, 19, 4, 4); p.l('#ffffff', 11, 20, 14, 16, 1); ['#ff8a8a', '#ffd86a', '#8fe08a', '#7fb8ff', '#c79aff'].forEach((c, i) => p.l(c, 6, 18 + i, 0, 12 + i * 4, 1)); },
    }),
    // ---------- two girls ----------
    wren: p => person(p, { // pilot: a cap and a scarf that are both too big
      dy: 5, hair: ['#a8744a', '#744a2c', '#dba87a'], bob: 8, eye: '#3f8ad0', cape: ['#a8744a', '#744a2c'], capeW: 22, capeL: 15, skirt: ['#e2c08a', '#b08a54'], skirtW: 19, skirtL: 8, legs: '#5f7a9a', legs2: '#435a76', boots: ['#7a4a2c', '#51301c', '#f3e6c4'], bootH: 6, top: ['#d9995a', '#a86c38'], sleeve: ['#d9995a', '#a86c38'], glove: '#7a4a2c', belt: '#7a4a2c', arm: [17, 25], arm2: [43, 24], smile: 1,
      mid(p) { p.r('#f3e6c4', 28, 30, 2, 8); for (const y of [31, 34]) p.r(BRASS, 26, y, 1, 1); },
      front(p) { p.e('#7a4a2c', 31, 12, 10, 6); p.r('#7a4a2c', 21, 13, 19, 3); p.r('#7a4a2c', 36, 16, 5, 8); p.r('#f3e6c4', 22, 16, 15, 1); p.r('#f3e6c4', 37, 23, 4, 2); p.r('#a86c38', 27, 7, 6, 1); goggles(p, 25, 11);
        p.t('#e0485a', 29, 27, 15, 13, 4); p.l('#e0485a', 36, 28, 47, 33, 4); p.l('#e0485a', 47, 33, 55, 29, 3); p.r('#ffb0a8', 24, 28, 8, 1); p.r('#fff', 52, 29, 2, 2); // scarf
        plane(p, 7, 22); p.r(SKY, 19, 22, 2, 1); p.r(SKY, 3, 34, 3, 1); p.r(SKY, 6, 37, 5, 1); },
    }),
    pim: p => person(p, { // apprentice: two buns, a leather apron down to her knees, a spoon
      dy: 6, hair: ['#f08a4a', '#b8562a', '#ffc79a'], bob: 9, eye: '#4a9a6a', skirt: ['#fff2dc', '#d8c0a0'], skirtW: 21, skirtL: 9, hem: '#7fc0b0', legs: '#fff2dc', legs2: '#d8c0a0', boots: ['#4a7a72', '#2f524c', '#fff2dc'], bootH: 5, top: ['#7fc0b0', '#4f8f80'], sleeve: ['#7fc0b0', '#4f8f80'], glove: '#8a5a34', belt: '#8a5a34', arm: [17, 24], arm2: [42, 30], smile: 1,
      mid(p) { p.t('#a8703e', 28, 30, 8, 10, 9); p.t('#a8703e', 28, 38, 11, 14, 8); p.r('#7a4e28', 26, 41, 6, 4); p.r(BRASS, 27, 39, 1, 3); p.r(STEEL[0], 30, 39, 1, 3); },
      front(p) { p.e('#f08a4a', 21, 8, 4, 4); p.e('#f08a4a', 39, 8, 4, 4); p.r('#ffc79a', 19, 6, 3, 1); p.r('#ffc79a', 37, 6, 3, 1); p.r('#7fc0b0', 22, 12, 4, 2); p.r('#7fc0b0', 36, 12, 4, 2); p.r('#f0a08e', 22, 24, 1, 1); p.r('#e08a6a', 24, 23, 1, 1); p.r('#e08a6a', 29, 23, 1, 1);
        p.l(BRASS, 16, 33, 11, 15, 2); p.e(BRASS, 11, 13, 3, 4); p.e(LITE, 10, 12, 1, 2); // a spoon nearly as long as she is
        p.r('#ffffff', 42, 31, 8, 5); p.r('#d9dcea', 49, 32, 3, 2); p.r('#e0485a', 43, 33, 5, 1); p.r('#d9dcea', 41, 36, 10, 1); p.r('#ffffff', 45, 27, 1, 2); p.r('#ffffff', 47, 25, 1, 2); },
    }),
  });

  // ---------- machines ----------
  const rivets = (p, l, c = LITE) => { for (const [x, y] of l) p.r(c, x, y, 1, 1); };
  const list = {
    grumble: [46, 36, p => { // steam cannon on wheels with a grumpy face
      p.r('#6b4326', 16, 22, 24, 5); p.l('#5a6078', 10, 13, 34, 17, 9); p.t('#5a6078', 34, 11, 14, 14, 13); p.r('#3a3f55', 2, 10, 6, 13); p.r('#7f8ca8', 6, 9, 3, 15); p.r('#14101c', 1, 13, 3, 7); p.r('#7f8ca8', 20, 13, 3, 11); p.r(BRASS, 28, 11, 3, 14); p.r('#8f9ab8', 11, 13, 9, 2);
      p.r('#5a6078', 34, 3, 5, 9); p.r(BRASS, 33, 2, 7, 2); p.e('#e6ecf8', 41, 3, 3, 2); p.r('#ffb84a', 12, 16, 3, 3); p.r('#ffb84a', 17, 16, 3, 3); p.l(INK, 11, 14, 15, 16, 1); p.l(INK, 20, 14, 17, 16, 1); cog(p, 18, 28, 5); cog(p, 35, 28, 5); }],
    tick: [34, 44, p => { // fencing automaton with a clock for a face
      p.t('#2f3a5c', 21, 18, 7, 18, 16); p.r('#7f8ca8', 15, 30, 3, 11); p.r('#7f8ca8', 21, 30, 3, 11); p.r(STEEL[2], 15, 31, 1, 9); p.r('#4a5674', 12, 40, 6, 2); p.r('#4a5674', 19, 40, 5, 2); p.t(STEEL[0], 19, 17, 10, 7, 13); p.r(STEEL[1], 21, 18, 3, 10); cog(p, 18, 23, 2); p.r('#5f86c8', 14, 29, 10, 2);
      p.e(BRASS, 18, 9, 7, 7); p.e('#fffaf0', 17, 9, 5, 5); p.l(INK, 17, 9, 17, 6, 1); p.l(INK, 17, 9, 14, 10, 1); p.r('#5f86c8', 16, 0, 5, 2); p.l('#e0485a', 21, 2, 28, 5, 2); p.r(INK, 15, 13, 5, 1);
      p.l(STEEL[1], 14, 19, 9, 23, 2); p.e(BRASS, 8, 23, 2, 2); p.l(STEEL[2], 7, 22, 0, 12, 1); p.l(STEEL[1], 24, 19, 28, 26, 2); p.r(BRASS, 27, 26, 3, 2); }],
    prisma: [36, 40, p => { // floating lens in a turning ring
      p.e(BRASS, 18, 18, 15, 15); p.e('#6a7fa8', 18, 18, 12, 12); p.e('#a9dcf5', 17, 17, 11, 11); p.e('#e2f7ff', 15, 15, 7, 7); p.r('#ffffff', 10, 9, 5, 2); p.r('#ffffff', 9, 11, 2, 4); p.r(INK, 11, 17, 3, 4); p.r(INK, 18, 17, 3, 4); p.r('#fff', 11, 17, 1, 1); p.r('#fff', 18, 17, 1, 1); p.r('#ff9ab0', 8, 22, 3, 1); p.r('#ff9ab0', 21, 22, 3, 1); p.r(INK, 14, 23, 3, 1);
      cog(p, 18, 2, 1); p.r(DARK, 16, 33, 5, 3); ['#ff8a8a', '#ffd86a', '#8fe08a', '#7fb8ff'].forEach((c, i) => p.r(c, 11 + i * 4, 37, 2, 2)); p.r(LITE, 2, 17, 2, 3); p.r(LITE, 32, 17, 2, 3); }],
    peep: [32, 30, p => { // round wind-up bird with its key
      p.e('#ffd35a', 15, 15, 10, 9); p.e('#fff0b0', 12, 18, 6, 5); p.e('#e8a63a', 19, 15, 5, 4); p.l('#c07f24', 17, 17, 22, 17, 1); p.l('#c07f24', 17, 14, 22, 14, 1); p.t('#ff8a3c', 4, 12, 1, 5, 4); p.r('#e2602a', 2, 15, 5, 1); p.e('#ffffff', 10, 11, 2, 2); p.r(INK, 9, 10, 2, 3); p.r('#ff9ab0', 11, 15, 2, 1);
      p.l('#ff8a3c', 14, 6, 12, 1, 2); p.l('#ff8a3c', 16, 6, 17, 2, 2); p.r(BRASS, 24, 12, 4, 2); p.e(BRASS, 29, 10, 1, 2); p.e(BRASS, 29, 16, 1, 2); p.r('#c07f24', 12, 24, 2, 4); p.r('#c07f24', 18, 24, 2, 4); p.r('#e2602a', 9, 27, 5, 1); p.r('#e2602a', 15, 27, 5, 1); }],
    requiem: [42, 48, p => { // walking organ
      [[6, 20], [11, 13], [16, 6], [21, 2], [26, 6], [31, 13]].forEach(([x, y]) => { p.r('#dfe5f4', x, y, 4, 30 - y); p.r('#96a0bd', x + 3, y, 1, 30 - y); p.r('#3a2458', x + 1, y + 4, 2, 2); p.r(BRASS, x, y, 4, 1); });
      p.r('#4a2f6e', 4, 24, 34, 14); p.r('#6a479a', 4, 24, 34, 3); p.r('#2c1b4a', 6, 38, 30, 3); p.r('#fffaf0', 3, 31, 20, 4); for (let i = 0; i < 6; i++) p.r(INK, 5 + i * 3, 31, 1, 2); p.r('#c98aff', 9, 27, 3, 3); p.r('#c98aff', 18, 27, 3, 3); p.r('#fff', 9, 27, 1, 1); p.r('#fff', 18, 27, 1, 1); cog(p, 31, 31, 3);
      p.l(DARK, 8, 40, 6, 45, 3); p.l(DARK, 18, 40, 17, 45, 3); p.l(DARK, 32, 40, 34, 45, 3); }],
    rampart: [48, 48, p => { // a castle gate that learned to walk
      p.r('#7387a3', 5, 9, 38, 31); for (let i = 0; i < 4; i++) p.r('#7387a3', 5 + i * 11, 3, 6, 7); p.r('#dbe8f7', 5, 9, 38, 2); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) p.r('#5b6d88', 6 + x * 9 + (y % 2) * 4, 13 + y * 6, 5, 1); p.r('#4a3322', 13, 18, 22, 22); p.t('#4a3322', 24, 13, 12, 22, 6); for (let i = 0; i < 4; i++) p.r('#6e4c30', 14 + i * 5, 17, 3, 23); p.r('#aab7cc', 12, 24, 24, 2); p.r('#aab7cc', 12, 34, 24, 2);
      p.r(SKY, 16, 28, 5, 4); p.r(SKY, 27, 28, 5, 4); p.r('#fff', 16, 28, 2, 2); p.r('#fff', 27, 28, 2, 2); p.r('#dbe8f7', 14, 26, 8, 1); p.r('#dbe8f7', 26, 26, 8, 1); p.r('#55617c', 8, 40, 10, 6); p.r('#55617c', 29, 40, 10, 6); p.r('#aab7cc', 8, 40, 10, 1); p.r('#aab7cc', 29, 40, 10, 1); rivets(p, [[13, 24], [34, 24], [13, 34], [34, 34]], '#fff'); cog(p, 40, 14, 3); }],
    kettle: [44, 40, p => { // teapot with a moustache on four short legs
      p.r(DARK, 12, 32, 4, 6); p.r(DARK, 19, 33, 4, 5); p.r(DARK, 26, 33, 4, 5); p.r(DARK, 32, 32, 4, 6); p.l('#e8743a', 11, 24, 2, 13, 5); p.r(BRASS, 0, 11, 6, 3); p.e('#e8743a', 24, 22, 13, 11); p.e('#ffb07a', 19, 17, 6, 4); p.r(BRASS, 13, 12, 22, 2); p.e('#c4552a', 24, 10, 9, 3); p.e(BRASS, 24, 5, 2, 2);
      for (let a = -1.2; a < 1.3; a += .1) p.r(BRASS, Math.round(36 + Math.cos(a) * 6), Math.round(21 + Math.sin(a) * 8), 2, 2); p.r(INK, 16, 20, 2, 4); p.r(INK, 24, 20, 2, 4); p.r('#fff', 16, 20, 1, 1); p.r('#fff', 24, 20, 1, 1); p.l('#fff7ea', 20, 26, 13, 28, 2); p.l('#fff7ea', 21, 26, 28, 28, 2); p.r('#fff7ea', 12, 26, 2, 2); p.r('#fff7ea', 28, 26, 2, 2); p.e('#f2f6ff', 3, 5, 2, 2); p.e('#f2f6ff', 7, 2, 1, 1); }],
    stormglass: [36, 46, p => { // a tall jar with a thunderstorm in it
      p.r(BRASS, 9, 3, 18, 5); p.r(DARK, 9, 7, 18, 1); p.r('#fff', 11, 4, 4, 1); cog(p, 28, 6, 2); p.t('#3a2f6e', 18, 8, 18, 26, 7); p.r('#3a2f6e', 5, 15, 26, 21); p.t('#5a48a0', 17, 10, 12, 19, 6); p.r('#5a48a0', 8, 16, 18, 14); p.e('#c9b8f0', 14, 17, 7, 3); p.e('#c9b8f0', 22, 19, 6, 3); p.e('#efe6ff', 13, 15, 4, 2); bolt(p, 13, 21, '#ffe98a'); bolt(p, 22, 22, '#ff9af0');
      p.r('#eaf6ff', 6, 14, 1, 15); p.r('#ff8af0', 10, 30, 3, 3); p.r('#ff8af0', 18, 30, 3, 3); p.r('#fff', 10, 30, 1, 1); p.r('#fff', 18, 30, 1, 1); p.r(BRASS, 4, 35, 28, 4); p.r(DARK, 4, 38, 28, 1); p.l(DARK, 7, 39, 4, 43, 3); p.l(DARK, 18, 39, 17, 43, 3); p.l(DARK, 28, 39, 30, 43, 3); }],
  };
  root.MachineArt = { list };

  // ---------- skill icons ----------
  root.TinkerIcons = {
    hagen(p) { p.l('#5a6078', 3, 7, 16, 12, 7); p.r('#14101c', 2, 7, 3, 6); p.r('#8f9ab8', 7, 7, 8, 2); cog(p, 15, 18, 3); p.e('#ff9a3c', 2, 4, 1, 1); p.r('#ffe07a', 5, 2, 2, 2); p.e('#ffe07a', 20, 4, 1, 1); },
    lucien(p) { p.e(BRASS, 10, 13, 8, 8); p.e('#fffaf0', 10, 13, 6, 6); p.l(INK, 10, 13, 10, 8, 1); p.l(INK, 10, 13, 14, 15, 1); p.r(BRASS, 8, 2, 5, 3); p.l('#8fb4ff', 2, 22, 21, 3, 1); p.l('#eef4ff', 3, 22, 22, 3, 1); },
    florian(p) { p.t('#bfeaff', 11, 4, 2, 15, 13); p.t('#ffffff', 9, 7, 1, 6, 9); p.l('#ffffff', 1, 13, 7, 11, 2); ['#ff8a8a', '#ffd86a', '#8fe08a', '#7fb8ff'].forEach((c, i) => p.l(c, 16, 11 + i, 22, 9 + i * 4, 2)); },
    wren(p) { p.e('#ffd35a', 11, 13, 7, 7); p.e('#fff0b0', 9, 15, 4, 4); p.t('#ff8a3c', 3, 11, 1, 4, 4); p.r(INK, 7, 9, 2, 3); p.r(BRASS, 18, 11, 3, 2); p.e(BRASS, 21, 9, 1, 2); p.e(BRASS, 21, 14, 1, 2); p.l('#ff8a3c', 11, 5, 10, 1, 2); p.r(SKY, 1, 20, 5, 1); p.r(SKY, 14, 21, 6, 1); },
    octavia(p) { [[2, 10], [6, 6], [10, 2], [14, 6], [18, 10]].forEach(([x, y]) => { p.r('#dfe5f4', x, y, 3, 17 - y); p.r('#5a3a8a', x + 1, y + 3, 1, 2); }); p.r('#6a479a', 1, 16, 21, 5); p.r('#fffaf0', 2, 18, 19, 2); for (let i = 0; i < 6; i++) p.r(INK, 4 + i * 3, 18, 1, 1); },
    brannoc(p) { p.r('#7387a3', 2, 5, 19, 16); for (let i = 0; i < 3; i++) p.r('#7387a3', 2 + i * 7, 2, 5, 4); p.t('#4a3322', 11, 9, 5, 11, 4); p.r('#4a3322', 6, 12, 11, 9); for (let i = 0; i < 3; i++) p.r('#dbe8f7', 7 + i * 4, 10, 1, 11); p.r('#dbe8f7', 6, 14, 11, 1); p.r(SKY, 3, 7, 2, 2); p.r(SKY, 18, 7, 2, 2); },
    pim(p) { p.l('#e8743a', 6, 14, 1, 8, 3); p.e('#e8743a', 12, 14, 7, 6); p.e('#ffb07a', 9, 11, 3, 2); p.r(BRASS, 6, 8, 13, 1); p.e('#c4552a', 12, 7, 5, 1); p.e(BRASS, 12, 4, 1, 1); p.r(BRASS, 19, 11, 3, 1); p.r(BRASS, 21, 12, 1, 5); p.r(BRASS, 19, 17, 3, 1); p.r('#9df5b4', 11, 11, 2, 6); p.r('#9df5b4', 9, 13, 6, 2); p.r('#fff', 2, 3, 1, 3); p.r('#fff', 4, 1, 1, 3); },
    isaura(p) { p.r(BRASS, 6, 2, 11, 3); p.t('#4a3a80', 11, 5, 10, 17, 5); p.r('#4a3a80', 3, 9, 17, 11); p.e('#c9b8f0', 9, 10, 4, 2); p.e('#c9b8f0', 14, 11, 4, 2); p.l('#ffe98a', 12, 12, 9, 15, 2); p.l('#ffe98a', 9, 15, 13, 15, 1); p.l('#ffe98a', 13, 15, 10, 19, 2); p.r(BRASS, 3, 20, 17, 2); p.r('#ff8af0', 5, 15, 2, 2); p.r('#ff8af0', 16, 16, 2, 2); },
  };
})(globalThis);
