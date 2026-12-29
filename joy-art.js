// Sprites of act 3, Joyworld: candy, card soldiers, what lives below the castle, the bosses, and Lao's true form.
// Enemies face right and heroes left, see enemies-art.js and heroes-art.js.
(function (root) {
  const { person, spikes } = root.HeroArt.kit, INK = '#1a0e1e', GOLD = '#e3b34c', RED = '#d8344a', DEEP = '#8a1a30';

  // ---------- Lao, true form: horns, loose white hair, bare chest, broken golden chains and lightning ----------
  root.HeroArt.list.dragon = p => person(p, {
    hair: ['#f4f3f8', '#a9a6bc', '#ffffff'], long: 33, longW: 34, eye: '#ffb61e', skin: '#f3cfb4', cape: ['#ddd3ac', '#a3965e'], capeW: 40, capeL: 25, capeTrim: '#f0cf45', legs: '#ece6d8', legs2: '#b7ae9a', boots: ['#f3cfb4', '#dfa98e'], bootH: 3,
    top: ['#f3cfb4', '#dfa98e'], sleeve: ['#221d28', '#110d16'], glove: '#221d28', belt: '#e3b34c', arm: [16, 21], arm2: [44, 33], blush: 0, smile: 1,
    back(p) {
      for (let i = 0; i < 9; i++) p.l('#ddd3ac', 44 + i, 28 + i * 2, 50 + i, 20 + i * 3, 2); p.l('#f0cf45', 50, 19, 58, 42, 1); // torn cloth in the wind
      for (const [x, y, x2, y2] of [[4, 40, 9, 33], [9, 33, 6, 30], [6, 30, 12, 22], [52, 6, 48, 11], [48, 11, 53, 13], [53, 13, 49, 19]]) p.l('#ffe95a', x, y, x2, y2, 2); // lightning
    },
    mid(p) { p.l('#dfa98e', 28, 26, 28, 31, 1); p.r('#dfa98e', 26, 29, 5, 1); p.l('#221d28', 34, 23, 36, 32, 3); p.l('#221d28', 23, 23, 24, 30, 2); p.l('#f0cf45', 36, 24, 37, 33, 1); p.l('#ddd3ac', 36, 34, 41, 50, 4); p.l('#ddd3ac', 23, 34, 19, 48, 3); p.l('#f0cf45', 40, 38, 43, 51, 1); },
    front(p) {
      for (const [x, y, x2, y2, x3, y3] of [[25, 7, 20, 3, 21, -1], [35, 6, 40, 2, 39, -2]]) { p.l('#2a2230', x, y, x2, y2, 4); p.l('#2a2230', x2, y2, x3, y3, 3); p.r('#7a6a84', x2, y2, 1, 2); } // horns
      spikes(p, '#f4f3f8', [[23, 10, 17, 9], [22, 13, 17, 17, 2], [28, 6, 27, 2, 2], [32, 6, 34, 2, 2], [38, 9, 44, 7], [39, 14, 47, 17], [40, 20, 49, 26], [40, 28, 48, 36, 2]]); p.l('#f4f3f8', 24, 9, 22, 19, 2);
      p.r('#c8344a', 20, 19, 2, 1); p.l('#f0cf45', 38, 18, 40, 28, 2);
      for (let i = 0; i < 34; i++) { const t = i / 33, x = 10 + t * 42, y = 37 + Math.sin(t * 6.6 + .8) * 8 - t * 8; if (i % 9 !== 8) p.r(i % 2 ? '#ffe27a' : '#c08a24', Math.round(x), Math.round(y), 2, 2); } // chains, torn in several places
      p.r('#ffe27a', 14, 19, 4, 2); p.r('#ffe27a', 43, 31, 5, 2); p.e('#fff6b0', 13, 17, 2, 2); p.l('#ffe95a', 12, 15, 8, 11, 1); p.l('#ffe95a', 8, 11, 11, 9, 1); p.l('#ffe95a', 11, 9, 7, 4, 1);
    },
  });
  root.HeroArt.list.dragon = (draw => p => draw({ r: (c, x, y, a, b) => p.r(c, x, y + 1, a, b), e: (c, x, y, a, b) => p.e(c, x, y + 1, a, b), l: (c, x, y, a, b, t) => p.l(c, x, y + 1, a, b + 1, t), t: (c, x, y, a, b, h) => p.t(c, x, y + 1, a, b, h) }))(root.HeroArt.list.dragon); // room for the horns

  // ---------- candy ----------
  const eyes = (p, x, y, d = 6, c = INK) => { p.r(c, x, y, 2, 3); p.r(c, x + d, y, 2, 3); p.r('#fff', x, y, 1, 1); p.r('#fff', x + d, y, 1, 1); };
  const gummy = (p, c, d, l) => { p.e(d, 14, 40, 6, 4); p.e(d, 28, 40, 6, 4); p.e(c, 21, 31, 12, 11); p.e(l, 24, 32, 6, 7); p.e(c, 9, 27, 4, 4); p.e(c, 34, 26, 4, 4); p.e(c, 21, 14, 11, 9); p.e(c, 12, 6, 4, 4); p.e(c, 30, 6, 4, 4); p.e(l, 12, 6, 2, 2); p.e(l, 30, 6, 2, 2); p.e(l, 26, 17, 5, 3); p.r(INK, 26, 15, 3, 2); eyes(p, 21, 11, 9); p.r('#fff', 14, 9, 3, 2); p.r('#fff', 13, 11, 1, 3); p.r('#fff', 13, 26, 2, 4); };
  const icing = (p, pts, c = '#fff6ee') => pts.forEach(([x, y, x2, y2]) => p.l(c, x, y, x2, y2, 1));
  // ---------- cards ----------
  const pip = { // the four suits, n is about half the height
    spades(p, x, y, n, c) { p.t(c, x, y - n, 1, n * 2, n + 1); p.r(c, x - n, y + 1, n * 2, Math.ceil(n / 2)); p.t(c, x, y + 1, 2, n + 2, n); }, hearts(p, x, y, n, c) { p.e(c, x - Math.ceil(n / 2), y - Math.ceil(n / 3), Math.ceil(n / 2), Math.ceil(n / 2)); p.e(c, x + Math.floor(n / 2), y - Math.ceil(n / 3), Math.ceil(n / 2), Math.ceil(n / 2)); p.t(c, x, y, n * 2 + 1, 1, n + 1); },
    diamonds(p, x, y, n, c) { p.t(c, x, y - n, 1, n * 2, n + 1); p.t(c, x, y, n * 2, 1, n + 1); }, clubs(p, x, y, n, c) { const k = Math.ceil(n / 2); p.e(c, x, y - k, k, k); p.e(c, x - k, y + 1, k, k); p.e(c, x + k, y + 1, k, k); p.t(c, x, y, 2, n + 2, n + 1); },
  };
  const cardman = (p, suit, c, d, o) => {
    p.r('#2e2636', 16, 40, 4, 9); p.r('#2e2636', 26, 40, 4, 9); p.r(c, 15, 47, 7, 4); p.r(c, 25, 47, 7, 4); o.back?.(p);
    p.r('#c9bfd0', 12, 17, 24, 25); p.r('#fffaf0', 11, 16, 23, 25); p.r(d, 12, 17, 21, 1); p.r(d, 12, 39, 21, 1); p.r(d, 12, 17, 1, 23); p.r(d, 32, 17, 1, 23); pip[suit](p, 22, 28, 6, c); pip[suit](p, 15, 21, 1, c); pip[suit](p, 30, 36, 1, c);
    p.e('#f3d3ba', 22, 10, 6, 6); p.r(INK, 23, 9, 1, 3); p.r(INK, 27, 9, 1, 3); p.r(d, 24, 14, 4, 1); p.t(c, 21, 1, 10, 15, 6); p.r(d, 13, 7, 16, 2); p.r(c, 13, 8, 4, 8); pip[suit](p, 21, 3, 2, '#fffaf0'); o.gear(p);
  };
  const mail = '#c3c9d9';

  // ---------- the bosses ----------
  function cat(p) { // Grin as he really is: half of him is already gone
    const A = '#5b2f86', B = '#d86ab8', D = '#3a1c5c', L = '#f0a8dc';
    for (let i = 0; i < 26; i++) { const a = i / 25, x = 34 - Math.sin(a * 3.4) * 30, y = 74 - a * 62; p.e(i % 4 < 2 ? A : B, Math.round(x), Math.round(y), 6 - (a * 2 | 0), 5); } // the tail
    p.e(A, 52, 62, 27, 18); for (const [x, w] of [[34, 5], [46, 5], [58, 5]]) for (let i = 0; i < 26; i++) p.r(B, x + Math.round(Math.sin(i / 6) * 3), 47 + i, w, 1); p.e(L, 62, 72, 14, 7);
    for (const x of [30, 44, 66, 78]) { p.r(x % 4 ? D : A, x, 70, 9, 17); p.e(x % 4 ? D : A, x + 5, 87, 7, 4); for (let i = 0; i < 3; i++) p.r('#fff', x + 3 + i * 4, 89, 1, 3); }
    for (const [x, y, w] of [[24, 56, 5], [20, 64, 3], [28, 70, 4], [22, 74, 2]]) p.r(L, x, y, w, 2); // where he fades
    p.e(A, 82, 36, 25, 20); p.t(A, 66, 6, 2, 20, 16); p.t(A, 98, 6, 2, 20, 16); p.t(L, 67, 11, 1, 10, 9); p.t(L, 97, 11, 1, 10, 9); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.l(B, 82 + s * 23, 28 + i * 7, 82 + s * 13, 30 + i * 5, 3); p.r(B, 80, 16, 4, 9); p.r(B, 74, 17, 3, 6); p.r(B, 87, 17, 3, 6);
    for (const x of [72, 93]) { p.e('#ffe95a', x, 32, 7, 6); p.e('#fff8b0', x, 30, 5, 3); p.r(INK, x, 26, 2, 12); p.r('#fff', x - 3, 28, 2, 2); } p.t('#ff8ad0', 83, 38, 6, 1, 3);
    for (let i = 0; i <= 44; i++) { const x = 60 + i, y = 42 + Math.sin(i / 44 * Math.PI) * 9; p.r(INK, x, Math.round(y) - 1, 1, 8); } for (let i = 0; i < 11; i++) { const x = 62 + i * 4, y = 42 + Math.sin((i * 4 + 2) / 44 * Math.PI) * 9; p.r('#fffef0', x, Math.round(y), 3, 6); p.r(i % 2 ? '#e8dcc8' : '#fffef0', x, Math.round(y) + 3, 3, 1); } // the smile
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.l('#f6e6ff', 82 + s * 20, 39 + i * 3, 82 + s * 34, 35 + i * 6, 1);
    for (const [x, y] of [[46, 40], [54, 46]]) p.e(D, x, y, 6, 4);
  }
  function maxiwyrm(p) { // the same family as the baby and the Medi-wyrm, only very much older
    const A = '#5f8fc4', D = '#38608e', L = '#a8d4f0', W = '#eefaff', M = '#24466c';
    p.l(M, 62, 56, 34, 10, 6); for (let i = 0; i < 14; i++) p.l(i % 4 === 3 ? M : '#42709f', 34 + i * 2, 12 + i * 3.4, 6 + i * 3.6, 44 + i * 2.6, 5); p.l(M, 34, 10, 4, 44, 4); p.l(W, 34, 10, 30, 1, 3);
    p.l(D, 44, 96, 14, 108, 13); p.l(D, 15, 109, 3, 92, 8); p.l(W, 3, 92, 0, 80, 3); p.l(W, 5, 92, 10, 82, 3); p.e(A, 66, 82, 34, 24); p.e(L, 78, 90, 23, 16); for (let i = 0; i < 7; i++) p.l('#86b8dc', 60, 80 + i * 4.4, 98, 80 + i * 4.4, 1);
    for (const [x, c, d] of [[34, D, M], [78, A, D]]) { p.e(c, x + 9, 98, 12, 10); p.r(c, x, 98, 19, 19); p.r(d, x + 14, 100, 5, 17); for (let i = 0; i < 4; i++) p.l(W, x + i * 6, 115, x + 3 + i * 6, 119, 3); }
    p.l(A, 84, 72, 98, 42, 21); p.l(L, 98, 74, 110, 48, 8); for (let i = 0; i < 5; i++) p.l('#86b8dc', 96 + i * 3, 72 - i * 6, 104 + i * 2.6, 71 - i * 6, 1); for (let i = 0; i < 10; i++) p.l(W, 88 - i * 6 + (i < 5 ? i * 2 : 6), 36 + i * 4.6, 80 - i * 6.4 + (i < 5 ? i * 2 : 6), 26 + i * 4.8, 4);
    p.e(A, 112, 32, 18, 13); p.r(A, 120, 27, 24, 12); p.r(D, 116, 42, 25, 6); p.r(INK, 122, 40, 22, 2); for (let i = 0; i < 7; i++) { p.t('#fff', 125 + i * 3, 39, 3, 1, 5); } p.r(L, 122, 28, 18, 2); p.r(INK, 139, 29, 3, 2); p.r(D, 108, 22, 20, 4); p.r('#101c30', 113, 26, 11, 6); p.r('#ffd23a', 116, 27, 6, 4); p.r(INK, 119, 27, 1, 4); p.r('#fff', 117, 28, 1, 1);
    for (const [x, y, a, b, w] of [[106, 22, 84, 4, 6], [116, 20, 102, -2, 6], [98, 30, 80, 24, 4], [122, 21, 118, 6, 3]]) { p.l(W, x, y, a, b, w); p.l('#b8dcf0', x, y + 2, a, b + 2, 2); } for (let i = 0; i < 6; i++) p.l(W, 118 + i * 3, 47, 115 + i * 3, 55 + (i % 3) * 3, 2); // a beard of ice
    p.l(D, 58, 66, 66, 6, 7); for (let i = 0; i < 18; i++) p.l(i % 5 === 4 ? D : i % 2 ? L : '#96c8e8', 65 - i, 10 + i * 3.2, 22 + i * 2, 46 + i * 2.4, 5); p.l(D, 66, 6, 20, 44, 4); p.l(W, 66, 6, 71, -2, 4); for (const [x, y] of [[50, 74], [62, 70], [74, 76], [44, 84]]) p.r('#7cacd6', x, y, 5, 3);
    for (const [x, y, h] of [[24, 48, 9], [38, 57, 7], [52, 61, 8]]) p.t(W, x, y, 4, 1, h);
  }
  // a long snout, no eyes, and a black that swallows every colour next to it
  const N = ['#17131c', '#0b080e', '#2d2636', '#463b54'], GUM = '#8a2a52';
  function joyeater(p) {
    for (let i = 0; i < 9; i++) p.l(N[1], 40 - i * 2, 76, 10 - i, 56 + i * 5, 5); p.l(N[0], 30, 70, 4, 46, 7); p.l(N[0], 4, 46, 0, 32, 4);
    for (const [x, x2] of [[34, 26], [74, 82]]) { p.l(N[1], x + 6, 74, x2, 88, 9); p.l(N[1], x2, 88, x2 + 6, 98, 7); for (let i = 0; i < 4; i++) p.l('#d8ccd8', x2 + i * 4, 100, x2 + 4 + i * 4, 103, 2); }
    p.e(N[0], 54, 62, 30, 20); p.e(N[2], 50, 52, 22, 8); for (let i = 0; i < 9; i++) p.l(i % 2 ? N[2] : N[0], 30 + i * 5, 46 - Math.sin(i / 2.6) * 5, 23 + i * 5, 33 - Math.sin(i / 2.6) * 8, 4); for (let i = 0; i < 6; i++) p.l(N[3], 38 + i * 7, 58, 35 + i * 7, 74, 1); // ribs
    for (const [x, x2] of [[46, 40], [66, 74]]) { p.l(N[0], x, 70, x2, 88, 10); p.l(N[0], x2, 88, x2 + 7, 98, 8); for (let i = 0; i < 4; i++) p.l('#d8ccd8', x2 + 1 + i * 4, 100, x2 + 5 + i * 4, 103, 2); }
    p.l(N[0], 74, 54, 90, 34, 17); p.e(N[0], 94, 30, 13, 11); p.l(N[2], 84, 32, 92, 21, 5); // no eyes: only smooth skin
    for (let i = 0; i < 40; i++) { const k = i / 40, w = 11 - k * 6; p.r(N[0], 98 + i, Math.round(27 + k * k * 22), 2, Math.round(w)); p.r(N[2], 98 + i, Math.round(27 + k * k * 22), 2, 2); if (i % 6 === 3) p.r(N[1], 98 + i, Math.round(28 + k * k * 22), 1, Math.round(w) - 1); } p.e(GUM, 139, 52, 3, 4); p.r(INK, 139, 50, 2, 4);
    p.l(INK, 92, 40, 116, 50, 3); for (let i = 0; i < 7; i++) p.t('#efe6ea', 95 + i * 3, 40 + i * 1.2, 3, 1, 4); p.l(GUM, 96, 44, 108, 60, 2); p.l(GUM, 108, 60, 104, 70, 2); // the jaw below the snout
    for (const [x, y, c] of [[48, 66, '#ff8ad0'], [58, 60, '#ffd84a'], [64, 70, '#7ae0ff'], [42, 60, '#9df07a']]) { p.r(c, x, y, 2, 2); } // joy that it has not digested yet
    p.l(N[0], 86, 24, 76, 10, 5); p.l(N[0], 76, 10, 80, 4, 3); p.l(N[0], 96, 20, 92, 6, 4);
  }
  function joytrue(p) { // the skin is gone: seven mouths, seven snouts
    const V = '#6a2a8a', H = '#ff6ac8';
    for (let i = 0; i < 12; i++) p.l(i % 2 ? N[1] : N[2], 66, 92, 8 + i * 11, 128 - (i % 3) * 3, 6); p.t(N[1], 68, 100, 60, 108, 27); for (let i = 0; i < 14; i++) p.e(N[i % 2], 16 + i * 8, 124, 7, 4);
    p.t(N[0], 68, 40, 56, 66, 64); p.e(N[0], 68, 44, 32, 18); p.e(N[2], 58, 36, 20, 9); for (let i = 0; i < 6; i++) { p.l(N[3], 46, 58 + i * 7, 64, 62 + i * 7, 2); p.l(N[3], 90, 58 + i * 7, 72, 62 + i * 7, 2); }
    const snout = (x, y, dx, dy, n, w) => { for (let i = 0; i < n; i++) { const k = i / n, X = x + dx * k, Y = y + dy * k + Math.sin(k * 3) * 6, h = w * (1 - k * .55); p.r(N[0], Math.round(X), Math.round(Y - h / 2), 3, Math.round(h)); p.r(N[2], Math.round(X), Math.round(Y - h / 2), 3, 1); if (i % 7 === 4) p.r(N[1], Math.round(X), Math.round(Y - h / 2) + 1, 1, Math.round(h) - 1); } const X = Math.round(x + dx), Y = Math.round(y + dy + Math.sin(3) * 6); p.e(GUM, X, Y, 3, 3); p.r(INK, X, Y - 1, 2, 3); };
    snout(44, 48, -40, -14, 44, 10); snout(42, 66, -36, 14, 40, 9); snout(92, 70, 38, 26, 44, 9); snout(52, 32, -26, -26, 36, 9);
    p.e(N[0], 84, 26, 17, 14); p.l(N[2], 72, 22, 86, 13, 5); snout(96, 24, 48, 18, 54, 14); snout(90, 44, 44, 6, 48, 11); snout(80, 14, 30, -12, 34, 8); // the head has no eyes either
    const mouth = (x, y, w, h) => { p.e(V, x, y, w + 2, h + 2); p.e(INK, x, y, w, h); for (let i = -w + 1; i < w; i += 3) { const k = Math.round(h * Math.sqrt(Math.max(0, 1 - (i / w) ** 2))); p.t('#f4eaf0', x + i, y - k, 3, 1, Math.max(2, k - 1)); if (k > 2) p.t('#f4eaf0', x + i + 1, y + 1, 1, 3, k - 1); } p.r(H, x - 1, y, 3, 1); };
    mouth(68, 70, 14, 10); mouth(56, 94, 8, 5); mouth(84, 96, 9, 6); mouth(54, 48, 7, 4); mouth(84, 52, 6, 4); mouth(70, 112, 11, 5); mouth(88, 31, 9, 4);
    for (const [x, y, c] of [[64, 82, '#ffd84a'], [74, 84, '#ff8ad0'], [68, 86, '#7ae0ff'], [44, 84, '#9df07a'], [94, 84, '#ffd84a'], [66, 58, '#7ae0ff'], [78, 60, '#ff8ad0'], [50, 108, '#ff8ad0'], [90, 112, '#7ae0ff']]) { p.r(c, x, y, 2, 2); p.r('#fff', x, y, 1, 1); }
    for (let i = 0; i < 7; i++) p.l(N[0], 50 + i * 6, 32 - (i % 2) * 6, 44 + i * 7, 12 - (i % 3) * 5, 4);
  }

  const list = {
    gummy: [42, 46, p => gummy(p, '#e8475f', '#b02a44', '#ff96a4')],
    cane: [48, 54, p => { for (let i = 0; i < 38; i++) { const y = 14 + i; p.r((i >> 2) % 2 ? RED : '#fff6f2', 15, y, 8, 1); } for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI, c = (i >> 2) % 2 ? RED : '#fff6f2'; p.r(c, Math.round(25 + Math.cos(a) * 10) - 3, Math.round(14 + Math.sin(a) * 9) - 2, 7, 6); } p.r(RED, 32, 13, 7, 6);
      p.r(DEEP, 13, 48, 5, 5); p.r(DEEP, 21, 48, 5, 5); eyes(p, 17, 24, 4); p.r(INK, 18, 29, 4, 1); p.t('#3a9a5a', 19, 33, 14, 9, 4); p.r('#2a7a44', 13, 36, 4, 6); p.l('#fff6f2', 23, 36, 33, 35, 3); p.l('#fff6f2', 14, 37, 9, 42, 3); p.l('#c9d2e0', 34, 44, 42, 16, 3); p.l('#fff', 41, 20, 43, 12, 2); p.r(GOLD, 31, 41, 7, 2); }],
    ginger: [42, 46, p => { const G = '#b8692e', D = '#8a4a1c'; p.l(D, 17, 30, 13, 41, 7); p.l(G, 22, 30, 26, 41, 7); p.t(G, 21, 19, 14, 13, 14); p.l(G, 15, 21, 7, 27, 6); p.l(G, 26, 21, 34, 15, 6); p.e(G, 21, 11, 9, 8); icing(p, [[12, 41, 18, 41], [26, 43, 32, 43], [7, 25, 10, 31], [33, 14, 38, 17], [15, 31, 20, 33], [20, 33, 26, 31]]); p.r('#fff6ee', 21, 9, 2, 3); p.r('#fff6ee', 27, 9, 2, 3); p.r(INK, 22, 10, 1, 1); p.r(INK, 28, 10, 1, 1); for (let i = 0; i < 7; i++) p.r('#fff6ee', 20 + i, 14 + (i > 0 && i < 6 ? 1 : 0), 1, 1); p.r(RED, 21, 21, 3, 3); p.r('#5ad07a', 21, 26, 3, 3); for (const [x, c] of [[14, RED], [19, '#ffd84a'], [24, '#5ab0ff']]) p.r(c, x, 4, 2, 2); }],
    cotton: [52, 50, p => { p.r('#e8d8b8', 25, 34, 3, 14); p.r('#fff6e0', 25, 34, 1, 14); for (const [x, y, n, c] of [[13, 22, 10, '#e07ab4'], [39, 22, 10, '#e07ab4'], [26, 28, 12, '#e07ab4'], [16, 14, 10, '#f7a8d0'], [36, 14, 10, '#f7a8d0'], [26, 11, 11, '#ffc4e2'], [26, 21, 13, '#f7a8d0'], [18, 10, 5, '#ffdff0'], [31, 7, 5, '#ffdff0']]) p.e(c, x, y, n, Math.round(n * .85)); for (let i = 0; i < 14; i++) p.r(i % 2 ? '#ffe9f5' : '#d868a4', 8 + (i * 17) % 36, 8 + (i * 11) % 24, 3, 1); eyes(p, 26, 18, 8); p.r('#b04880', 29, 24, 4, 2); p.r('#ff6aa8', 22, 22, 3, 2); p.r('#ff6aa8', 37, 22, 3, 2); }],
    jelly: [52, 44, p => { p.e('#3f9a58', 26, 40, 23, 3); for (let i = 0; i < 30; i++) { const w = 20 + 17 * Math.sqrt(i / 30) + (i % 10 > 6 ? 2 : 0); p.r(i < 5 ? '#c8ffd0' : '#6fdc84', Math.round(26 - w / 2), 10 + i, Math.round(w), 1); p.r('#4cb866', Math.round(26 + w / 2 - w * .22), 10 + i, Math.round(w * .22), 1); p.r('#aaf5b4', Math.round(26 - w / 2 + 3), 12 + i, 2, 1); } p.e('#fff', 26, 9, 9, 3); p.e(RED, 26, 5, 4, 4); p.r('#fff', 24, 3, 2, 1); p.l('#3a7a3a', 27, 1, 30, -1, 1); eyes(p, 27, 21, 9); p.r('#1f6a36', 30, 28, 6, 2); p.r('#e86ad0', 16, 30, 3, 3); p.r('#ffd84a', 23, 34, 3, 3); }],
    choco: [64, 64, p => { const C = '#6a3a22', D = '#472212', L = '#9a6040'; for (const x of [16, 34]) { p.r(D, x, 46, 13, 15); p.r(C, x, 46, 9, 15); p.r(L, x + 1, 47, 6, 1); } p.t(C, 31, 20, 38, 32, 28); p.r(D, 42, 22, 7, 25); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { p.r(D, 15 + x * 10, 22 + y * 8, 9, 7); p.r(L, 15 + x * 10, 22 + y * 8, 8, 1); p.r(C, 16 + x * 10, 23 + y * 8, 7, 5); } p.r(C, 3, 22, 10, 21); p.r(D, 9, 24, 4, 19); p.r(C, 1, 40, 13, 11); p.r(L, 2, 41, 10, 1); p.r(C, 48, 22, 11, 16); p.r(C, 48, 34, 14, 11); p.r(L, 49, 35, 11, 1); p.r(D, 60, 36, 2, 9);
      p.r(C, 22, 5, 21, 16); p.r(D, 38, 7, 5, 14); p.r(L, 23, 5, 18, 1); p.r('#ffce5a', 29, 11, 4, 3); p.r('#ffce5a', 37, 11, 4, 3); p.r(INK, 31, 12, 2, 2); p.r(INK, 39, 12, 2, 2); p.r(INK, 30, 17, 9, 1); for (const [x, h] of [[23, 5], [28, 3], [34, 6], [40, 4]]) { p.r('#f6e6d0', x, 3, 5, h); p.e('#f6e6d0', x + 2, 3 + h, 2, 1); } p.r('#f6e6d0', 21, 2, 23, 3); p.e(RED, 32, 1, 3, 2); }],
    grinBoss: [120, 94, cat],
    spades: [52, 54, p => cardman(p, 'spades', '#3a3550', '#1f1a30', { gear(p) { p.l(mail, 34, 24, 39, 27, 3); p.l('#8a5a34', 40, 50, 44, 8, 2); p.t('#e8edf5', 45, -1, 1, 9, 9); p.r('#e8edf5', 43, 8, 3, 3); p.l(mail, 11, 24, 7, 32, 3); } })],
    hearts: [50, 54, p => cardman(p, 'hearts', RED, DEEP, { gear(p) { p.l(mail, 11, 24, 7, 30, 3); p.l(mail, 34, 24, 39, 24, 3); p.l(GOLD, 41, 46, 41, 14, 2); pip.hearts(p, 41, 10, 5, '#ff6a80'); p.r('#fff', 38, 7, 2, 2); } })],
    diamonds: [54, 54, p => cardman(p, 'diamonds', '#e8762a', '#a8481a', { gear(p) { p.l(mail, 11, 24, 7, 32, 3); p.l(mail, 34, 26, 38, 28, 3); p.t('#a8481a', 42, 16, 1, 20, 14); p.t('#a8481a', 42, 30, 20, 1, 14); p.t('#ffb45a', 42, 18, 1, 15, 12); p.t('#ffb45a', 42, 30, 15, 1, 12); p.t('#fff0c0', 41, 22, 1, 6, 8); } })],
    clubs: [54, 54, p => cardman(p, 'clubs', '#2f7a4a', '#1c5230', { gear(p) { p.l(mail, 11, 24, 7, 32, 3); p.l(mail, 34, 24, 40, 28, 3); p.l('#6b4326', 38, 38, 44, 16, 3); p.e('#2f7a4a', 45, 10, 5, 5); p.e('#2f7a4a', 41, 15, 4, 4); p.e('#2f7a4a', 49, 15, 4, 4); for (const [x, y] of [[45, 6], [39, 15], [51, 14], [45, 13]]) p.r('#c8f0d0', x, y, 2, 2); } })],
    jack: [58, 58, p => { const V = '#6a2f9a', D = '#43186a'; p.t(D, 18, 20, 14, 28, 32); p.r('#2e2636', 17, 43, 5, 10); p.r('#2e2636', 27, 43, 5, 10); p.r(GOLD, 16, 51, 8, 4); p.r(GOLD, 26, 51, 8, 4); p.r('#c9bfd0', 13, 19, 25, 27); p.r('#fffaf0', 12, 18, 24, 27); p.r(GOLD, 13, 19, 22, 1); p.r(GOLD, 13, 43, 22, 1); p.r(GOLD, 13, 19, 1, 25); p.r(GOLD, 34, 19, 1, 25); for (let i = 0; i < 24; i++) p.r(i % 4 < 2 ? V : RED, 14 + i * .8, 41 - i * .85, 5, 3); pip.hearts(p, 17, 25, 2, RED); pip.spades(p, 31, 38, 2, INK);
      p.e('#f3d3ba', 24, 12, 7, 6); p.r(INK, 25, 11, 1, 3); p.r(INK, 29, 11, 1, 3); p.l(INK, 25, 16, 30, 15, 1); p.t(V, 23, 1, 12, 18, 7); p.r(GOLD, 14, 8, 18, 2); p.l('#ff6ac8', 16, 5, 6, 1, 3); p.l('#ff6ac8', 6, 1, 3, 6, 2); p.r('#e8b04a', 15, 9, 3, 10); p.l(mail, 36, 25, 42, 24, 3); p.l(mail, 12, 26, 8, 34, 3); p.l('#eef2f8', 42, 24, 54, 6, 2); p.l('#ffffff', 48, 15, 54, 6, 1); p.r(GOLD, 40, 23, 6, 2); p.e(GOLD, 41, 27, 2, 2); }],
    maxiwyrm: [146, 122, maxiwyrm],
    windup: [48, 54, p => { const T = '#7a8a9a', D = '#525f70', R = '#a85a34'; p.l(GOLD, 11, 26, 5, 26, 2); p.e(GOLD, 3, 22, 2, 3); p.e(GOLD, 3, 30, 2, 3); p.r(D, 15, 38, 7, 13); p.r(T, 24, 38, 7, 13); p.r(INK, 13, 49, 10, 4); p.r(INK, 23, 49, 10, 4); p.t('#8a3a3a', 22, 20, 17, 19, 20); p.r('#6a2828', 27, 21, 5, 19); p.l('#e8d8b0', 15, 21, 28, 38, 2); p.l('#e8d8b0', 28, 21, 15, 38, 2); p.r(GOLD, 13, 36, 19, 2); p.r(T, 9, 21, 5, 14); p.r(T, 30, 21, 5, 11); p.r(D, 31, 30, 6, 4); p.r('#d8c0a8', 15, 9, 15, 11); p.r(R, 16, 15, 4, 3); p.r(INK, 22, 12, 3, 3); p.r(INK, 27, 12, 2, 3); p.r('#ffce5a', 23, 13, 1, 1); p.r(INK, 22, 17, 6, 2); p.r('#d8c0a8', 24, 17, 2, 1); p.r('#2e2636', 15, 0, 15, 10); p.r(RED, 15, 8, 16, 2); p.r(GOLD, 22, 3, 3, 3); p.l('#c9d0dc', 36, 40, 40, 8, 2); p.l('#8a5a34', 35, 44, 37, 30, 3); for (const [x, y, w] of [[13, 24, 4], [25, 34, 5], [30, 24, 3], [16, 42, 4], [19, 3, 4]]) p.r(R, x, y, w, 2); }],
    jackbox: [52, 58, p => { p.r('#4a3a7a', 8, 34, 28, 21); p.r('#33265a', 30, 35, 7, 20); p.r('#d8b04a', 8, 34, 28, 2); p.r('#d8b04a', 8, 53, 28, 2); p.r('#d8b04a', 8, 34, 2, 21); pip.diamonds(p, 20, 44, 5, '#c8486a'); p.l('#6a58a0', 4, 30, 30, 36, 3); p.l('#6a58a0', 5, 22, 7, 33, 3); p.l('#8a8494', 37, 45, 43, 45, 2); p.l('#8a8494', 43, 45, 43, 39, 2); for (let i = 0; i < 9; i++) p.l(i % 2 ? '#c9d0dc' : '#7a8494', 18 + (i % 2) * 8 + i * .8, 33 - i * 1.6, 26 - (i % 2) * 8 + i * .8, 31 - i * 1.6, 2); p.t('#c8486a', 30, 17, 16, 10, 5); p.t('#f0c04a', 30, 19, 18, 14, 2); p.e('#e8dcd0', 31, 11, 7, 7); p.r(INK, 31, 8, 3, 3); p.l(INK, 36, 8, 38, 11, 1); p.l(INK, 38, 8, 36, 11, 1); p.e(RED, 37, 13, 2, 2); p.r(INK, 30, 15, 7, 2); p.r('#fff', 31, 15, 1, 1); p.r('#fff', 34, 15, 1, 1); p.l('#4a8a5a', 26, 6, 17, 3, 4); p.l('#c8486a', 32, 4, 34, -1, 4); p.r('#f0c04a', 14, 2, 3, 3); }],
    mask: [46, 48, p => { for (let i = 0; i < 6; i++) p.l(i % 2 ? '#4a3a72' : '#5e4a8c', 14 + i * 4, 28, 8 + i * 5, 44 - (i % 3) * 3, 4); p.e('#c9bfd8', 24, 18, 15, 16); p.e('#f3eef8', 22, 17, 14, 15); p.l(INK, 15, 14, 21, 12, 2); p.l(INK, 27, 12, 33, 14, 2); p.r(INK, 16, 16, 5, 3); p.r(INK, 27, 16, 5, 3); for (let i = 0; i < 11; i++) p.r(INK, 19 + i, 27 - Math.round(Math.sin(i / 10 * Math.PI) * 3), 1, 2); p.r('#5ab0ff', 17, 19, 2, 11); p.r('#5ab0ff', 29, 19, 2, 13); p.e('#5ab0ff', 18, 31, 2, 2); p.e('#5ab0ff', 30, 33, 2, 2); p.r('#d86ab8', 12, 21, 3, 2); p.r('#d86ab8', 33, 22, 3, 2); p.t(GOLD, 23, 0, 3, 14, 4); p.l('#8a7a9a', 30, 3, 26, 11, 1); p.l('#8a7a9a', 26, 11, 28, 14, 1); }],
    husk: [44, 52, p => { const C = '#565068', D = '#3a3548'; p.r(D, 15, 38, 5, 12); p.r(C, 24, 38, 5, 12); p.e(D, 18, 50, 4, 1); p.e(D, 28, 50, 4, 1); p.t(C, 21, 19, 13, 19, 21); p.t(D, 26, 20, 5, 9, 20); for (let i = 0; i < 4; i++) p.r(i % 2 ? '#6e4a6a' : '#4a4a6e', 14 + i * 4, 30, 4, 8); p.l(C, 14, 21, 8, 38, 4); p.l(C, 27, 21, 35, 27, 4); p.l('#8a8498', 36, 26, 39, 23, 1); p.l('#8a8498', 37, 28, 41, 28, 1); p.l('#8a8498', 36, 30, 39, 32, 1); p.e('#8a8498', 21, 12, 7, 7); p.e(INK, 23, 11, 2, 2); p.e(INK, 28, 11, 1, 2); p.e(INK, 26, 17, 2, 2); p.l(D, 15, 7, 6, 9, 4); p.l(D, 22, 4, 27, 0, 4); p.l(D, 6, 9, 5, 15, 3); p.r('#7a7488', 4, 15, 3, 3); p.r('#7a7488', 28, 0, 3, 3); p.r(D, 14, 6, 14, 3); }],
    leech: [50, 34, p => { for (let i = 0; i < 22; i++) { const a = i / 21; p.e(N[i % 5 === 4 ? 2 : 0], Math.round(5 + a * 26), Math.round(24 - Math.sin(a * 5) * 5), Math.round(3 + a * 5), Math.round(3 + a * 4)); } for (let i = 0; i < 4; i++) { p.l(N[1], 12 + i * 6, 26, 9 + i * 6, 32, 2); } p.e(N[0], 32, 16, 8, 7); for (let i = 0; i < 14; i++) p.r(N[i % 5 === 3 ? 2 : 0], 36 + i, 13 + Math.round(i * i * .05), 1, 6 - (i >> 2)); p.e(GUM, 48, 23, 1, 2); p.l('#efe6ea', 34, 22, 40, 23, 1); p.r('#ff8ad0', 18, 21, 2, 2); p.r('#ffd84a', 25, 20, 2, 2); p.l(N[2], 28, 10, 24, 5, 2); }],
    joyeater: [144, 106, joyeater], joytrue: [152, 130, joytrue],
  };
  // things that reach above the drawing get extra rows on top
  for (const [k, n] of Object.entries({ jelly: 3, jackbox: 3, spades: 3, maxiwyrm: 5, joytrue: 14, choco: 3 })) { const [w, h, draw] = list[k]; list[k] = [w, h + n, p => draw({ r: (c, x, y, a, b) => p.r(c, x, y + n, a, b), e: (c, x, y, a, b) => p.e(c, x, y + n, a, b), l: (c, x, y, a, b, t) => p.l(c, x, y + n, a, b + n, t), t: (c, x, y, a, b, h) => p.t(c, x, y + n, a, b, h) })]; }
  Object.assign(root.EnemyArt.list, list);
  Object.assign(root.EnemyArt.faces, { gummy: [8, 1, 26], cane: [10, 6, 28], ginger: [9, 0, 24], cotton: [12, 4, 30], jelly: [13, 8, 30], choco: [18, 0, 30], grinBoss: [56, 6, 52], spades: [9, 2, 24], hearts: [10, 0, 24], diamonds: [10, 0, 24], clubs: [10, 0, 24], jack: [11, 0, 26], harloBoss: [34, 4, 50], barnabyBoss: [34, 4, 50], dominoBoss: [34, 4, 50], maxiwyrm: [92, 8, 52], windup: [10, 0, 24], jackbox: [18, 0, 26], mask: [9, 2, 28], husk: [9, 0, 24], leech: [22, 3, 26], joyeater: [76, 6, 52], joyBoss: [76, 6, 52], joytrue: [62, 20, 60] });

  root.EmberIcons.dragon = p => { // a dragon's head in a ring of lightning
    for (const [x, y, a, b] of [[2, 4, 7, 9], [7, 9, 3, 11], [3, 11, 8, 18], [21, 2, 17, 7], [17, 7, 21, 9], [21, 9, 17, 14]]) p.l('#ffe95a', x, y, a, b, 2); p.e('#2a2230', 13, 13, 6, 5); p.r('#2a2230', 5, 13, 9, 6); p.r('#463b54', 5, 13, 8, 2); p.l('#2a2230', 15, 9, 19, 3, 3); p.l('#2a2230', 11, 8, 12, 2, 2); p.r('#ffb61e', 10, 11, 3, 2); p.r('#fff', 11, 11, 1, 1); p.r('#fff', 6, 18, 2, 2); p.r('#fff', 10, 18, 2, 2); p.l('#e3a82c', 14, 20, 21, 17, 2); p.l('#fff0a0', 15, 21, 20, 20, 1);
  };
})(globalThis);
