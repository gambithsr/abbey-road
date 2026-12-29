// Enemy sprites: [width, height, draw]. All face right, feet near the bottom edge.
(function (root) {
  const INK = '#1a0e1e', GOLD = '#e3b34c';
  const crown = (p, x, y, w) => { p.r(GOLD, x, y, w, 3); for (let i = 0; i < 5; i++) p.r(GOLD, x + Math.round(i * (w - 2) / 4), y - 4 + (i % 2), 2, 5); p.r('#e0405a', x + (w >> 1) - 1, y, 2, 2); };
  // goblin body shared by raider and archer
  const goblin = (p, cloth, clothD) => { p.r('#5b3b2a', 14, 30, 5, 7); p.r('#5b3b2a', 22, 30, 5, 7); p.t(cloth, 20, 18, 15, 13, 13); p.r(clothD, 24, 20, 3, 10); p.r('#d6b25a', 13, 26, 14, 2); p.e('#7ea04a', 21, 12, 7, 6); p.l('#7ea04a', 14, 11, 8, 7, 3); p.l('#7ea04a', 27, 10, 33, 6, 3); p.r('#ffe066', 22, 11, 2, 2); p.r('#ffe066', 26, 11, 2, 2); p.r('#f5efd6', 23, 16, 1, 2); p.r('#f5efd6', 26, 16, 1, 2); };
  const boar = (p, s, fur, dark, mane) => { // s = scale; the king is a bigger, richer version
    const q = n => Math.round(n * s);
    for (const [x, c] of [[12, dark], [32, dark], [17, fur], [37, fur]]) { p.r(c, q(x), q(26), q(5), q(9)); p.r(INK, q(x), q(33), q(5), q(2)); }
    p.e(fur, q(24), q(20), q(16), q(9)); p.e(dark, q(22), q(25), q(12), q(4)); p.e(fur, q(39), q(20), q(9), q(8)); p.r(fur, q(44), q(20), q(8), q(6)); p.r('#d99a8c', q(50), q(20), q(3), q(5)); p.r(INK, q(51), q(21), 1, q(1.5)); p.r(INK, q(51), q(23), 1, q(1));
    for (let i = 0; i < 9; i++) p.l(mane, q(10 + i * 3.4), q(13 - Math.sin(i / 2.6) * 3), q(8 + i * 3.4), q(8 - Math.sin(i / 2.6) * 4), Math.max(2, q(2)));
    p.l(fur, q(35), q(13), q(33), q(8), q(3)); p.l(fur, q(7), q(17), q(3), q(13), Math.max(1, q(1))); p.r('#ffcf4a', q(42), q(17), q(2), q(2)); p.l('#f7efdc', q(46), q(25), q(49), q(19), q(2));
  };
  const bones = (p, B, metal, blade) => {
    p.r(B, 15, 30, 3, 10); p.r(B, 22, 30, 3, 10); p.r(metal, 13, 38, 6, 3); p.r(metal, 21, 38, 6, 3); p.t(metal, 20, 18, 14, 10, 12); for (let i = 0; i < 3; i++) p.r(B, 17, 21 + i * 3, 7, 1);
    p.e(B, 21, 11, 6, 6); p.r('#1c0f22', 20, 10, 3, 3); p.r('#1c0f22', 25, 10, 2, 3); p.r('#7ff0ff', 21, 11, 1, 1); p.r('#7ff0ff', 25, 11, 1, 1); p.r(B, 19, 16, 7, 3); p.t(metal, 20, 3, 8, 14, 5); p.l(B, 26, 21, 31, 25, 2); p.l(blade, 31, 26, 37, 7, 3); p.r(GOLD, 29, 26, 6, 2);
  };
  const soldier = (p, o) => {
    if (o.cape) p.t(o.cape, 14, 18, 8, 18, 20);
    p.r('#4a4f63', 14, 32, 5, 8); p.r('#4a4f63', 22, 32, 5, 8); p.r('#2e3142', 13, 39, 7, 3); p.r('#2e3142', 21, 39, 7, 3);
    p.t(o.cloth, 20, 18, 13, 17, 16); p.t(o.trim, 21, 18, 4, 6, 16); p.r('#3a3042', 13, 27, 15, 2); p.e('#c3c9d9', 13, 20, 3, 3); p.e('#c3c9d9', 28, 20, 3, 3);
    if (o.robe) { p.e('#e8b48c', 21, 12, 6, 6); p.r(INK, 23, 11, 1, 2); p.r(INK, 26, 11, 1, 2); p.t(o.cloth, 19, 4, 8, 15, 6); p.r(o.trim, 13, 9, 15, 2); p.r(o.cloth, 12, 9, 4, 9); }
    else { p.e('#c3c9d9', 21, 11, 7, 7); p.r('#8d95ac', 14, 12, 4, 6); p.r(INK, 20, 10, 8, 3); p.r('#ffe9a8', 22, 11, 1, 1); p.r('#ffe9a8', 26, 11, 1, 1); p.r('#8d95ac', 23, 13, 1, 5); p.t(o.plume, 17, 0, 4, 9, 6); p.r(o.plume, 11, 3, 5, 7); }
    o.gear(p);
  };
  // ice wyrm: a serpent neck, wings and plated belly; the baby is a small one without the extras
  const wyrmling = p => {
    p.l('#7fb6d8', 14, 34, 3, 38, 5); p.l('#7fb6d8', 3, 38, 2, 32, 2); p.e('#8fc6e6', 22, 30, 11, 8); p.e('#dff3fb', 25, 33, 7, 5); p.r('#5f96bd', 14, 36, 6, 6); p.r('#8fc6e6', 26, 36, 6, 6); p.r('#eafaff', 30, 40, 3, 2);
    p.l('#8fc6e6', 28, 26, 32, 17, 7); p.e('#8fc6e6', 36, 13, 9, 7); p.r('#8fc6e6', 40, 13, 10, 6); p.r('#dff3fb', 40, 17, 9, 3); p.r(INK, 47, 13, 1, 1); p.r('#fff', 38, 9, 4, 5); p.r('#e0405a', 40, 10, 2, 4); p.l('#eafaff', 32, 7, 28, 1, 2); p.l('#eafaff', 37, 5, 35, 0, 2); p.r('#fff', 44, 19, 1, 2); p.r('#fff', 47, 19, 1, 2);
    p.l('#5f96bd', 18, 24, 8, 14, 3); p.l('#5f96bd', 8, 14, 12, 26, 2); p.t('#a9dcf2', 13, 17, 4, 12, 9); for (let i = 0; i < 4; i++) p.l('#eafaff', 25 + i * 2, 24 - i * 3, 22 + i * 2, 21 - i * 3, 2);
  };
  const wyrm = p => {
    // far wing, tail
    p.l('#3f6f98', 44, 44, 26, 8, 4); for (let i = 0; i < 9; i++) p.l('#5688b3', 26 + i * 2, 8 + i * 4, 8 + i * 3, 26 + i * 3, 4); p.l('#3f6f98', 26, 8, 6, 26, 3); p.l('#5f96bd', 30, 72, 8, 80, 9); p.l('#5f96bd', 10, 80, 2, 66, 5); p.l('#eafaff', 1, 62, 4, 68, 3);
    p.e('#7fb6d8', 46, 62, 24, 17); p.e('#cfeaf6', 54, 67, 16, 12); for (let i = 0; i < 5; i++) p.l('#8fbfd8', 42, 60 + i * 4, 66, 60 + i * 4, 1);
    for (const [x, c] of [[24, '#5f96bd'], [52, '#7fb6d8']]) { p.r(c, x, 72, 13, 16); p.e(c, x + 6, 72, 8, 6); for (let i = 0; i < 3; i++) p.l('#eafaff', x + 3 + i * 5, 86, x + 5 + i * 5, 89, 2); }
    // neck and head
    p.l('#7fb6d8', 58, 54, 68, 34, 15); p.l('#cfeaf6', 68, 56, 77, 38, 5); p.e('#7fb6d8', 80, 25, 14, 10); p.r('#7fb6d8', 86, 22, 20, 9); p.r('#5f96bd', 84, 32, 20, 4); p.r(INK, 88, 31, 17, 1); for (let i = 0; i < 5; i++) p.r('#ffffff', 89 + i * 4, 31, 2, 3); p.r(INK, 102, 23, 2, 2);
    p.r('#1a2a40', 82, 20, 8, 5); p.r('#ff5a5a', 85, 21, 4, 3); p.r('#ffe0a0', 87, 22, 1, 1); p.l('#5f96bd', 80, 18, 90, 17, 3);
    p.l('#eafaff', 76, 17, 62, 3, 4); p.l('#eafaff', 84, 15, 76, 0, 4); p.l('#cfeaf6', 70, 24, 60, 20, 3); for (let i = 0; i < 7; i++) p.l('#eafaff', 64 - i * 5, 32 + i * 5, 58 - i * 6, 25 + i * 5, 3);
    // near wing
    p.l('#5f96bd', 40, 50, 44, 6, 5); for (let i = 0; i < 12; i++) p.l(i % 4 === 3 ? '#5f96bd' : '#a9dcf2', 44 - i, 8 + i * 4, 18 + i * 2, 34 + i * 2, 4); p.l('#5f96bd', 44, 6, 16, 32, 3); p.l('#eafaff', 45, 6, 49, 0, 3);
  };
  // Vartyes in his purple demon form
  const demon = p => {
    const D = '#2a1640', M = '#5b2c96', L = '#9a55ea', S = '#8f6bc0', H = '#f0c8ff';
    // wings
    for (const [a, b] of [[1, 0], [-1, 1]]) { const X = n => 62 + a * n; p.l(D, X(10), 46, X(44), 8, 5); for (let i = 0; i < 14; i++) p.l(i % 5 === 4 ? D : b ? '#47217a' : '#3b1b68', X(44 - i * 2), 10 + i * 3, X(54 - i * 3), 44 + i * 3 + (i % 5) * 2, 4); p.l(D, X(44), 8, X(56), 40, 3); p.l(H, X(44), 8, X(47), 0, 2); }
    // tail, legs
    p.l(D, 48, 86, 22, 98, 5); p.l(D, 22, 98, 10, 84, 4); p.t(L, 9, 76, 2, 10, 8);
    for (const x of [46, 68]) { p.l(D, x + 4, 78, x, 98, 10); p.l(D, x, 98, x + 4, 112, 8); p.r(M, x + 1, 80, 3, 16); for (let i = 0; i < 3; i++) p.l(H, x + 2 + i * 5, 113, x + 5 + i * 5, 117, 2); }
    // coat tatters, body
    p.t('#1f1030', 60, 62, 26, 48, 34); for (let i = 0; i < 6; i++) p.t('#1f1030', 40 + i * 8, 95, 8, 2, 10); p.t(M, 60, 66, 8, 26, 28);
    p.t(S, 61, 42, 34, 20, 26); p.t(D, 61, 42, 12, 6, 26); p.l(L, 61, 46, 61, 64, 2); p.l(L, 54, 50, 68, 50, 1); p.l(L, 55, 57, 67, 57, 1); p.r(GOLD, 50, 66, 22, 3); p.e(L, 61, 67, 3, 3); p.r(H, 60, 66, 2, 2);
    p.e(D, 42, 45, 8, 7); p.e(D, 80, 45, 8, 7); for (const [x, d] of [[38, -1], [84, 1]]) { p.l(H, x, 41, x + d * 6, 31, 3); p.l(L, x + d * 2, 44, x + d * 12, 39, 3); }
    // arms and claws
    p.l(S, 40, 50, 30, 70, 7); p.l(D, 30, 66, 28, 80, 8); for (let i = 0; i < 4; i++) p.l(H, 26 + i * 4, 86, 24 + i * 4, 93, 2);
    p.l(S, 82, 50, 98, 60, 7); p.l(D, 96, 60, 106, 48, 8); for (let i = 0; i < 4; i++) p.l(H, 104 + i * 3, 46, 107 + i * 4, 37 + i * 2, 2);
    // fan of cards in the raised claw
    for (let i = 0; i < 4; i++) { const x = 97 + i * 7, y = 20 + i * i * 2; p.l('#1f1030', 104 + i * 2, 42, x - 1, y - 1, 8); p.l('#f3e6ff', 104 + i * 2, 42, x, y, 6); p.r(i % 2 ? '#e0405a' : '#8a2be2', x + 2, y + 3, 2, 4); p.r(i % 2 ? '#e0405a' : '#8a2be2', x + 1, y + 4, 4, 2); }
    // head, jester horns, grin
    p.e(S, 63, 28, 11, 11); p.t('#1f1030', 62, 14, 14, 28, 9); p.l('#1f1030', 52, 16, 36, 10, 6); p.l('#1f1030', 36, 10, 28, 24, 5); p.l('#1f1030', 72, 16, 88, 8, 6); p.l('#1f1030', 88, 8, 97, 21, 5); p.r(L, 27, 26, 5, 5); p.r(L, 96, 22, 5, 5); p.t('#1f1030', 62, 4, 4, 14, 11); p.r(L, 48, 22, 29, 2); p.l(H, 55, 13, 50, 1, 3); p.l(H, 70, 13, 77, 1, 3);
    p.r('#1a0a26', 57, 26, 6, 4); p.r('#1a0a26', 67, 26, 6, 4); p.r('#ff5ad0', 58, 27, 4, 2); p.r('#ff5ad0', 68, 27, 4, 2); p.r('#fff', 60, 27, 1, 1); p.r('#fff', 70, 27, 1, 1); p.l('#1a0a26', 56, 33, 62, 36, 2); p.l('#1a0a26', 62, 36, 72, 32, 2); for (let i = 0; i < 5; i++) p.r('#fff', 58 + i * 3, 34 + (i === 2 ? 1 : 0), 1, 2);
    for (let i = 0; i < 5; i++) p.l('#1f1030', 52 + i * 2, 24, 49 + i, 32 + i * 2, 2);
  };
  const list = {
    raider: [40, 40, p => { goblin(p, '#7a4b2c', '#5b3520'); p.l('#7a4b2c', 15, 6, 26, 5, 3); p.l('#7ea04a', 26, 21, 31, 23, 3); p.l('#6b4a30', 32, 30, 32, 10, 2); p.e('#aeb4c0', 35, 12, 2, 4); }],
    archer: [40, 40, p => { goblin(p, '#3f6b4a', '#2c4d36'); p.t('#3f6b4a', 20, 2, 5, 17, 7); p.r('#3f6b4a', 12, 7, 4, 9); p.l('#7ea04a', 26, 21, 32, 21, 3); p.l('#8a5a34', 31, 9, 35, 16, 2); p.l('#8a5a34', 35, 16, 35, 26, 2); p.l('#8a5a34', 35, 26, 31, 33, 2); p.l('#f1ead6', 30, 10, 30, 33, 1); p.l('#d8d2c0', 22, 21, 38, 21, 1); p.l('#8a5a34', 10, 14, 14, 25, 3); p.r('#d2443a', 9, 12, 3, 2); }],
    shaman: [40, 44, p => { p.t('#4a3560', 19, 17, 11, 22, 24); p.t('#6f8f5a', 19, 19, 5, 8, 14); p.e('#8f7a5a', 20, 11, 7, 7); p.r('#1c0f22', 18, 10, 9, 5); p.r('#b7ff6a', 20, 11, 2, 2); p.r('#b7ff6a', 24, 11, 2, 2); p.l('#efe6cf', 14, 7, 9, 1, 2); p.l('#efe6cf', 25, 6, 30, 1, 2); p.l('#6b4a30', 32, 10, 32, 41, 2); p.e('#a06ae0', 32, 7, 3, 3); p.l('#4a3560', 25, 22, 32, 23, 3); }],
    boar: [56, 37, p => boar(p, 1, '#8a5f45', '#64432f', '#3f2a22')],
    boarking: [100, 65, p => { boar(p, 1.78, '#7a4a38', '#553026', '#2f1c1c'); p.t('#8f2433', 38, 14, 26, 44, 22); p.r(GOLD, 17, 34, 43, 2); for (let i = 0; i < 6; i++) p.r('#f3ece0', 18 + i * 7, 36, 4, 2); p.l('#c9a08a', 70, 28, 76, 38, 1); p.l('#f7efdc', 84, 46, 92, 31, 4); crown(p, 62, 18, 18); }],
    skeleton: [42, 44, p => { bones(p, '#cdeaf5', '#4b7390', '#a5e6ff'); p.e('#3c5f7c', 11, 24, 5, 7); p.r('#d8f6ff', 10, 21, 2, 6); for (const [x, y] of [[13, 15], [27, 14], [18, 33]]) p.l('#e9fbff', x, y, x, y + 4, 1); }],
    squire: [42, 44, p => bones(p, '#ddd3bd', '#5a6470', '#9a7a62')],
    wolf: [48, 34, p => { p.e('#5d5a6e', 20, 16, 13, 6); p.e('#736f88', 28, 14, 7, 6); p.l('#5d5a6e', 8, 14, 1, 8, 4); for (const x of [10, 15, 27, 32]) p.r(x % 2 ? '#4a4759' : '#5d5a6e', x, 20, 3, 11); p.e('#736f88', 36, 11, 5, 5); p.r('#736f88', 39, 11, 7, 4); p.r('#2a1526', 45, 11, 2, 2); p.l('#736f88', 33, 3, 34, 7, 2); p.l('#736f88', 38, 3, 38, 7, 2); p.r('#ff5a4a', 38, 9, 2, 2); p.r('#fff', 41, 15, 1, 2); p.r('#fff', 44, 15, 1, 1); }],
    bat: [52, 56, p => { for (const a of [-1, 1]) { const X = n => 26 + a * n; p.l('#3f6a94', X(5), 17, X(18), 6, 3); p.l('#3f6a94', X(18), 6, X(24), 18, 2); for (let i = 0; i < 6; i++) p.l(i % 2 ? '#6fa6cf' : '#5b90bb', X(17 - i * 2), 8 + i, X(21 - i * 3), 22 + (i % 2) * 4, 3); } p.e('#cfe9f6', 26, 19, 6, 7); p.e('#8fc0de', 26, 23, 4, 4); p.l('#cfe9f6', 22, 13, 20, 7, 2); p.l('#cfe9f6', 30, 13, 32, 7, 2); p.r('#ff5a7a', 24, 17, 2, 2); p.r('#ff5a7a', 29, 17, 2, 2); p.r('#fff', 26, 22, 1, 2); p.r('#fff', 28, 22, 1, 2); }],
    wyrmling: [54, 44, wyrmling], wyrm: [110, 92, wyrm],
    soldier: [42, 44, p => soldier(p, { cloth: '#3a63b0', trim: '#f2ead6', plume: '#3a63b0', gear(p) { p.l('#c3c9d9', 29, 22, 32, 26, 3); p.l('#e8edf5', 33, 25, 38, 7, 2); p.r(GOLD, 30, 25, 7, 2); p.t('#f2ead6', 12, 21, 10, 5, 13); p.r('#3a63b0', 11, 22, 3, 9); } })],
    crossbow: [44, 44, p => soldier(p, { cloth: '#7a5a34', trim: '#e6d2a0', plume: '#8f2f38', gear(p) { p.l('#c3c9d9', 28, 22, 32, 23, 3); p.l('#6b4326', 24, 24, 38, 21, 3); p.l('#4a4f63', 36, 14, 38, 29, 2); p.l('#e8edf5', 30, 21, 42, 19, 1); p.l('#6b4326', 9, 20, 12, 31, 4); } })],
    shield: [46, 44, p => soldier(p, { cloth: '#4c4a66', trim: '#c9c2da', plume: '#e0c04a', gear(p) { p.t('#8f9ab4', 34, 14, 17, 12, 26); p.t('#3a63b0', 34, 17, 12, 8, 20); p.r(GOLD, 33, 19, 2, 14); p.r(GOLD, 30, 24, 8, 2); } })],
    lancer: [56, 44, p => soldier(p, { cloth: '#2f7a66', trim: '#e6f0dc', plume: '#2f7a66', gear(p) { p.l('#c3c9d9', 28, 22, 31, 26, 3); p.l('#8a5a34', 12, 34, 44, 20, 2); p.l('#e8edf5', 44, 19, 53, 15, 3); p.t('#e0c04a', 40, 21, 3, 9, 6); } })],
    chaplain: [42, 44, p => soldier(p, { cloth: '#f0ead8', trim: '#c89a3a', robe: 1, plume: '#fff', gear(p) { p.l('#f0ead8', 27, 22, 32, 24, 4); p.l('#c89a3a', 34, 8, 34, 41, 2); p.e('#ffe98a', 34, 7, 4, 4); p.r('#fff', 33, 5, 2, 3); p.r('#c89a3a', 28, 7, 13, 1); } })],
    captain: [50, 44, p => soldier(p, { cape: '#b03040', cloth: '#f2ead6', trim: '#c89a3a', plume: '#d8404a', gear(p) { p.l('#e0c04a', 14, 5, 27, 5, 1); p.l('#c3c9d9', 29, 22, 34, 24, 4); p.l('#fff2c0', 36, 24, 45, 2, 3); p.r(GOLD, 32, 24, 9, 2); p.e(GOLD, 21, 22, 2, 2); } })],
    vartyesBoss: [124, 118, demon],
  };
  // where the face is, for small portraits: x, y, size
  const faces = { raider: [9, 0, 24], archer: [9, 0, 24], shaman: [8, 0, 24], boar: [28, 6, 28], boarking: [54, 10, 46], skeleton: [9, 0, 24], squire: [9, 0, 24], wolf: [24, 0, 24], bat: [12, 2, 28], wyrmling: [24, 0, 28], wyrm: [66, 2, 42], soldier: [9, 0, 24], crossbow: [9, 0, 24], shield: [9, 0, 24], lancer: [9, 0, 24], chaplain: [9, 0, 24], captain: [9, 0, 24], vartyesBoss: [40, 0, 46], felisBoss: [36, 2, 50], fixBoss: [34, 2, 50], seerBoss: [34, 6, 50] };
  root.EnemyArt = { list, faces, voided: ['raider', 'archer', 'shaman', 'boar', 'boarking', 'skeleton', 'wolf', 'bat', 'wyrmling', 'wyrm'] };
})(globalThis);
