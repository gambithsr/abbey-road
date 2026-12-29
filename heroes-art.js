// Pixel sprites for the 16 playable characters, based on gambit's character art. All face left.
// Canvas 60x56, feet on row 53. Colours: [main, shade, light].
(function (root) {
  const INK = '#1a0e1e', GOLD = '#e3b34c';
  // shared chibi body; every character passes colours and draws their own extras around it
  function person(p, o) {
    const dy = o.dy || 0, X = 30, sk = o.skin || '#f6d3ba', skd = '#dfa98e';
    o.back?.(p);
    if (o.cape) { p.t(o.cape[1], X + 4, 25 + dy, 14, o.capeW || 30, (o.capeL || 26) - dy); p.t(o.cape[0], X + 6, 25 + dy, 10, (o.capeW || 30) - 6, (o.capeL || 26) - dy - 2); if (o.capeTrim) for (let i = 0; i < 3; i++) p.r(o.capeTrim, X + 4 + i * 5, 47 + (i % 2), 3, 1); }
    if (o.long) { p.t(o.hair[1], X + 5, 13 + dy, 14, o.longW || 20, o.long); p.t(o.hair[0], X + 6, 13 + dy, 11, (o.longW || 20) - 5, o.long - 3); for (let i = 0; i < 3; i++) p.l(o.hair[1], X + 4 + i * 3, 20 + dy, X + 5 + i * 4, 9 + dy + o.long, 1); }
    // legs and boots
    const lg = o.legs || sk, b = o.boots, by = 53 - (o.bootH || 6);
    p.r(lg, X - 6, 38, 4, 14); p.r(lg, X + 1, 38, 4, 14); p.r(o.legs2 || skd, X - 3, 39, 1, 12); p.r(o.legs2 || skd, X + 4, 39, 1, 12);
    p.r(b[0], X - 7, by, 5, 53 - by); p.r(b[0], X, by, 5, 53 - by); p.r(b[0], X - 9, 51, 3, 2); p.r(b[0], X - 2, 51, 3, 2); p.r(b[1], X - 3, by + 1, 1, 52 - by); p.r(b[1], X + 4, by + 1, 1, 52 - by); if (b[2]) { p.r(b[2], X - 7, by, 5, 1); p.r(b[2], X, by, 5, 1); }
    // skirt or coat, then torso
    if (o.skirt) { p.t(o.skirt[1], X, 33 + dy, 11, o.skirtW || 20, o.skirtL || 12); p.t(o.skirt[0], X - 1, 33 + dy, 9, (o.skirtW || 20) - 5, o.skirtL || 12); if (o.panel) p.t(o.panel, X - 2, 33 + dy, 4, 6, (o.skirtL || 12) - 1); if (o.hem) p.t(o.hem, X, 32 + dy + (o.skirtL || 12), (o.skirtW || 20) - 1, (o.skirtW || 20), 2); }
    p.t(o.top[0], X, 23 + dy, 12, 10, 11); p.r(o.top[1], X + 3, 24 + dy, 2, 9); if (o.shirt) p.t(o.shirt, X - 2, 23 + dy, 5, 4, 10);
    p.r(o.belt || GOLD, X - 5, 32 + dy, 10, 2);
    o.mid?.(p);
    // arms: [shoulder to hand] for the front (left) and back arm
    const A = o.arm || [22, 32], B = o.arm2 || [40, 32], sl = o.sleeve || o.top;
    p.l(sl[1], X + 4, 24 + dy, B[0], B[1] + dy, 3); p.r(o.glove || sk, B[0], B[1] + dy, 3, 3);
    p.l(sl[0], X - 7, 24 + dy, A[0], A[1] + dy, 3); p.r(o.glove || sk, A[0] - 1, A[1] + dy, 3, 3);
    // head
    const h = o.hair;
    p.e(h[0], X, 13 + dy, 9, 8); p.t(h[1], X + 6, 12 + dy, 6, 5, o.bob || 8); p.e(sk, X - 3, 16 + dy, 6, 5); p.r(skd, X - 3, 21 + dy, 5, 1);
    p.r('#fff', X - 8, 15 + dy, 2, 3); p.r('#fff', X - 3, 15 + dy, 3, 3); p.r(o.eye, X - 8, 15 + dy, 1, 3); p.r(o.eye, X - 3, 15 + dy, 2, 3); p.r(INK, X - 8, 14 + dy, 2, 1); p.r(INK, X - 3, 14 + dy, 3, 1);
    if (o.blush !== 0) { p.r('#f0a08e', X - 9, 18 + dy, 1, 1); p.r('#f0a08e', X - 1, 18 + dy, 2, 1); } p.r(o.smile ? '#b8434a' : skd, X - 6, 19 + dy, 2, 1);
    // fringe and highlight
    p.r(h[0], X - 9, 8 + dy, 17, 4); for (const [x, l] of o.fringe || [[-9, 4], [-6, 2], [-5, 3], [-1, 2], [1, 5], [3, 8]]) p.r(h[0], X + x, 11 + dy, 2, l); p.r(h[2], X - 6, 7 + dy, 7, 1); p.r(h[2], X - 7, 8 + dy, 3, 1); p.r(h[1], X + 1, 12 + dy, 1, 3);
    o.front?.(p);
  }
  const spikes = (p, c, pts) => { for (const [x, y, x2, y2, t] of pts) p.l(c, x, y, x2, y2, t || 3); };
  const card = (p, x, y, c = '#f7f4ff', m = '#2b2a66') => { p.r(c, x, y, 5, 7); p.r(m, x + 2, y + 1, 1, 5); p.r(m, x + 1, y + 2, 3, 2); };
  const shard = (p, x, y, h, c = '#8fd8ff', l = '#e6f8ff') => { for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round(Math.min(i, h - i) * .7)); p.r(c, x - (w >> 1), y + i, w, 1); } p.r(l, x, y + 1, 1, h >> 1); };
  const flame = (p, x, y, s = 1) => { p.e('#e8401c', x, y, 3 * s, 4 * s); p.l('#e8401c', x + 1, y - 7 * s, x + 1, y, 2); p.l('#e8401c', x - 2 * s, y - 5 * s, x - 1, y, 2); p.e('#ff9a2e', x, y + 1, 2 * s, 2 * s + 1); p.e('#ffe27a', x, y + 2, 1, s); };
  const pauldron = (p, x, y, c = '#c8cede', d = '#8b93a9') => { p.e(d, x, y + 1, 4, 3); p.e(c, x, y, 4, 2); p.r(GOLD, x - 3, y + 3, 7, 1); };
  const plate = (p, c = '#d4d9e6', d = '#969eb4') => { p.t(c, 29, 24, 11, 9, 8); p.r(d, 31, 25, 3, 7); p.l(d, 25, 29, 33, 29, 1); };

  const list = {
    acyr: p => person(p, {
      hair: ['#dcdcf4', '#a9a8dc', '#ffffff'], long: 32, longW: 30, eye: '#4f7fe0', cape: ['#262b5e', '#171a40'], capeW: 38, capeTrim: '#a8d8ff', skirt: ['#c9c4ee', '#262b5e'], skirtW: 24, skirtL: 15, panel: '#20244f',
      top: ['#2a2a4a', '#15152c'], sleeve: ['#2a2a4a', '#15152c'], glove: '#1c1c30', boots: ['#24243c', '#12121f', GOLD], bootH: 8, arm: [20, 33],
      front(p) { p.r('#1c1c30', 22, 6, 17, 2); for (const [x, h] of [[22, 4], [26, 3], [30, 6], [34, 3], [38, 4]]) p.r('#1c1c30', x, 7 - h, 1, h); p.r('#6fb6ff', 30, 5, 1, 2); p.r(GOLD, 27, 24, 5, 1); p.r('#6fb6ff', 29, 33, 2, 2); card(p, 9, 20, '#2b2f66', '#e8ecff'); card(p, 12, 31); card(p, 7, 40, '#2b2f66', '#e8ecff'); shard(p, 21, 45, 9); shard(p, 44, 44, 10); },
    }),
    alta: p => person(p, {
      hair: ['#2e2a38', '#17141f', '#6d6580'], long: 25, longW: 19, eye: '#8b7aa0', cape: ['#f4efe6', '#cbbfae'], capeW: 27, capeL: 24, capeTrim: GOLD, legs: '#2b2833', legs2: '#17141f', boots: ['#f4efe6', '#c4b6a2', GOLD], bootH: 8,
      top: ['#2b2833', '#17141f'], sleeve: ['#f4efe6', '#cbbfae'], glove: '#2b2833', arm: [20, 31], arm2: [38, 32],
      mid(p) { p.l('#f4efe6', 23, 24, 21, 44, 3); p.l(GOLD, 24, 25, 23, 45, 1); }, front(p) { p.r(GOLD, 28, 25, 1, 5); p.r(GOLD, 26, 27, 5, 1); p.l(GOLD, 30, 34, 34, 40, 1); p.r(GOLD, 38, 19, 1, 3); p.e('#ffe9a8', 18, 33, 2, 2); p.r('#ffe9a8', 14, 33, 9, 1); p.r('#ffe9a8', 18, 29, 1, 9); },
    }),
    callem: p => person(p, {
      hair: ['#a9caf4', '#6f98d8', '#e2f0ff'], long: 33, longW: 25, eye: '#3f7fd6', cape: ['#2c4fa6', '#1a3070'], capeW: 38, capeTrim: '#cfeaff', legs: '#c3cadb', legs2: '#858fa8', boots: ['#aab3c9', '#717b95', '#5fc0ff'], bootH: 10,
      top: ['#d4d9e6', '#969eb4'], glove: '#1f3170', arm: [18, 30], arm2: [23, 31], belt: '#2c4fa6', blush: 0,
      mid(p) { plate(p); }, front(p) { pauldron(p, 38, 25); pauldron(p, 23, 25); shard(p, 41, 13, 10); shard(p, 45, 17, 9, '#5fb8f5'); shard(p, 37, 17, 7);
        p.r('#2f3f78', 16, 24, 2, 9); p.e(GOLD, 17, 23, 1, 1); p.r(GOLD, 11, 33, 13, 2); p.r('#5fc0ff', 16, 32, 3, 4); p.t('#57aef0', 17, 35, 7, 5, 14); p.t('#57aef0', 17, 49, 5, 1, 5); p.r('#d8f4ff', 15, 35, 2, 14); p.r('#2f7fd0', 18, 36, 1, 14); },
    }),
    elsyn: p => person(p, {
      hair: ['#f4f3f8', '#c3c3d6', '#ffffff'], long: 27, longW: 21, eye: '#a5a3bc', cape: ['#f0eff6', '#c9c8da'], capeW: 34, skirt: ['#fbfaff', '#cfcee0'], skirtW: 23, skirtL: 16, panel: '#e2e0ee',
      top: ['#fbfaff', '#cfcee0'], sleeve: ['#ffffff', '#d5d4e4'], boots: ['#eceaf5', '#b8b6cc'], bootH: 4, belt: '#c9bfae', arm: [18, 32],
      front(p) { p.e('#f4f3f8', 35, 5, 4, 3); p.r('#c3c3d6', 36, 7, 3, 1); p.r('#d8cba8', 31, 6, 2, 2); p.r('#d8cba8', 28, 24, 2, 3); p.r('#d8cba8', 31, 34, 2, 2);
        for (const [x, y] of [[13, 32], [6, 36], [12, 42], [3, 43], [8, 48]]) { p.l('#fff3d0', x, y, x + 1, y - 5, 2); } p.l('#a7a5bd', 18, 31, 14, 37, 2); p.l('#e9e6f5', 14, 38, 4, 52, 4); p.l('#ffffff', 14, 38, 4, 52, 1); p.l('#bcb7cf', 11, 34, 18, 39, 2); },
    }),
    fein: p => person(p, {
      hair: ['#cf2a33', '#8a1524', '#ff7a66'], eye: '#c23030', bob: 5, cape: ['#a81f2b', '#6d1220'], capeW: 32, capeL: 24, legs: '#c3cadb', legs2: '#858fa8', boots: ['#aab3c9', '#717b95', '#b3222d'], bootH: 10, skirt: ['#b3222d', '#7a1420'], skirtW: 15, skirtL: 12, panel: '#f3ece6',
      top: ['#d4d9e6', '#969eb4'], glove: '#8a1524', arm: [19, 33], belt: '#5a3426', blush: 0,
      mid(p) { plate(p); p.r('#cf2a33', 27, 26, 3, 1); p.r('#cf2a33', 28, 25, 1, 4); }, front(p) { spikes(p, '#cf2a33', [[23, 9, 20, 5], [27, 7, 26, 2], [32, 7, 35, 2], [37, 9, 41, 6], [38, 13, 42, 13]]); p.r('#cf2a33', 24, 22, 11, 2); pauldron(p, 38, 25); pauldron(p, 23, 25);
        p.l('#8a1524', 19, 28, 18, 34, 2); p.r(GOLD, 18, 26, 3, 2); p.l(GOLD, 12, 33, 23, 38, 2); p.l('#c9cedb', 15, 38, 5, 51, 6); p.l('#5b1420', 17, 39, 8, 50, 3); p.l('#ff5a4a', 17, 40, 10, 49, 1); p.r('#c9cedb', 4, 52, 3, 2); },
    }),
    felis: p => person(p, {
      hair: ['#7a3340', '#4a1c28', '#b05a5e'], eye: '#8a5a3a', skin: '#efc3a0', bob: 4, cape: ['#2f7355', '#1b4a38'], capeW: 36, capeTrim: '#e6dcc0', skirt: ['#f1eee4', '#2f7355'], skirtW: 24, skirtL: 15, panel: '#2f7355', legs: '#1f4f3b', legs2: '#133526', boots: ['#2a5a44', '#173a2b', GOLD],
      top: ['#f1eee4', '#c4c3b2'], sleeve: ['#2f7355', '#1b4a38'], glove: '#1f3f32', arm: [17, 28], blush: 0,
      mid(p) { p.r('#2f7355', 27, 24, 3, 8); }, front(p) { p.r('#7a3340', 23, 20, 3, 2); p.r('#7a3340', 22, 18, 1, 1); spikes(p, '#7a3340', [[24, 9, 22, 6], [29, 7, 30, 3], [34, 8, 38, 4]]); p.t('#f1eee4', 32, 22, 16, 12, 4); p.r('#3fc48a', 28, 24, 2, 2);
        p.r('#2f7355', 16, 14, 2, 38); p.r(GOLD, 14, 13, 6, 2); p.r('#3fc48a', 16, 11, 2, 2); for (let i = 0; i < 10; i++) { const w = i < 7 ? 1 + (i >> 1) : 10 - i; p.r('#e8edf0', 17 - (w >> 1), 1 + i, w + 1, 1); } p.l('#a6ecc8', 7, 40, 12, 46, 1); p.l('#a6ecc8', 12, 46, 24, 53, 1); p.l('#a6ecc8', 9, 22, 13, 17, 1); p.l('#a6ecc8', 9, 22, 11, 28, 1); },
    }),
    fix: p => person(p, {
      hair: ['#f6eef0', '#c9b4bf', '#ffffff'], eye: '#c8322e', bob: 9, skirt: ['#b3202a', '#3a1420'], skirtW: 25, skirtL: 15, panel: '#26161c', hem: GOLD, cape: ['#8d1822', '#4d0f1a'], capeW: 30, capeL: 22,
      top: ['#26161c', '#8d1822'], sleeve: ['#8d1822', '#4d0f1a'], boots: ['#2a161c', '#150a0e', '#d23a34'], bootH: 7, arm: [15, 29], arm2: [43, 28], smile: 1,
      mid(p) { p.l('#d23a34', 26, 24, 33, 30, 2); p.l(GOLD, 26, 26, 32, 31, 1); }, front(p) { p.r('#d3303a', 21, 10, 2, 9); p.r('#d3303a', 33, 11, 2, 9); p.r('#d3303a', 28, 7, 3, 2); p.e('#f6eef0', 33, 4, 5, 3); p.r('#d3303a', 31, 3, 4, 1); p.l(GOLD, 38, 6, 43, 2, 2); p.l(GOLD, 38, 7, 43, 7, 1); p.r(GOLD, 41, 9, 1, 5); p.r(GOLD, 28, 35, 1, 6); flame(p, 12, 24); flame(p, 47, 21, 2); },
    }),
    folio: p => person(p, {
      hair: ['#d8b88e', '#a07f5c', '#f5dfb8'], eye: '#4f9e8c', bob: 5, cape: ['#f3f0e6', '#238a80'], capeW: 38, capeTrim: GOLD, legs: '#e4e2dc', legs2: '#b3b0ab', boots: ['#1f6b64', '#12433f', GOLD], bootH: 9,
      top: ['#f3f0e6', '#c8c5bb'], shirt: '#238a80', arm: [16, 23], arm2: [22, 24], belt: '#6b4a30', smile: 1,
      mid(p) { p.t('#238a80', 28, 33, 5, 7, 10); p.t('#f3f0e6', 37, 23, 8, 14, 7); }, front(p) { spikes(p, '#d8b88e', [[23, 8, 21, 5], [28, 7, 26, 3], [33, 7, 36, 3], [38, 11, 41, 9]]); p.l('#8f9bb0', 6, 23, 25, 19, 3); p.l('#eef3fa', 6, 23, 25, 19, 1); for (const x of [10, 14, 18]) p.r('#4b5670', x, 23 - ((x - 6) / 5 | 0), 1, 1);
        p.r('#3fbfae', 37, 24, 2, 2); p.l('#6fae5a', 8, 12, 11, 9, 2); p.l('#6fae5a', 5, 36, 8, 38, 2); p.l('#6fae5a', 50, 18, 52, 15, 2); p.l('#a8e8d8', 8, 44, 16, 50, 1); p.l('#a8e8d8', 10, 30, 6, 28, 1); },
    }),
    lao: p => person(p, {
      hair: ['#f1f0f3', '#b4b1c0', '#ffffff'], eye: '#d99a2a', bob: 4, cape: ['#8f8636', '#4b3a63'], capeW: 38, capeTrim: '#f0cf45', legs: '#e6e1d6', legs2: '#b1aa9c', boots: ['#35313a', '#1c1920', '#7a7285'], bootH: 7,
      top: ['#2f2b35', '#1a171f'], sleeve: ['#2f2b35', '#1a171f'], arm: [14, 22], arm2: [42, 28], smile: 1, blush: 0,
      mid(p) { p.l('#efe9d8', 34, 24, 37, 45, 5); p.l('#efe9d8', 23, 25, 21, 41, 4); p.l('#f0cf45', 25, 26, 23, 42, 1); p.l('#f0cf45', 40, 30, 41, 46, 1); }, front(p) { p.t('#8f8636', 30, 22, 14, 17, 4); p.r('#f0cf45', 23, 22, 14, 1); spikes(p, '#f1f0f3', [[23, 9, 19, 6], [27, 7, 25, 2], [32, 6, 34, 1], [36, 8, 41, 4], [38, 13, 43, 11]]);
        for (let i = 0; i < 26; i++) { const t = i / 25, x = 12 - Math.sin(t * 3.1) * 8 + t * 32, y = 21 + t * 9 + Math.sin(t * 3.1) * 17; p.r(i % 2 ? '#ffe27a' : '#c08a24', Math.round(x), Math.round(y), 2, 2); } for (let i = 0; i < 12; i++) { const a = i / 11 * 5; p.r(i % 2 ? '#ffe27a' : '#e0a92e', Math.round(8 + Math.cos(a) * 6), Math.round(15 + Math.sin(a) * 6), 2, 1); } },
    }),
    liliana: p => person(p, {
      hair: ['#bda2ec', '#8a68c8', '#e6d8ff'], eye: '#7a3fc0', bob: 11, cape: ['#6b40ad', '#432377'], capeW: 36, capeTrim: GOLD, skirt: ['#f6f1fa', '#cbbbe2'], skirtW: 19, skirtL: 11, hem: '#e3d6f2', legs: '#e9def7', legs2: '#bfaedb', boots: ['#d9cdec', '#8a68c8', '#6b40ad'],
      top: ['#f6f1fa', '#6b40ad'], sleeve: ['#6b40ad', '#432377'], arm: [17, 27], smile: 1,
      mid(p) { p.l('#6b40ad', 23, 24, 20, 42, 4); }, front(p) { p.l('#bda2ec', 28, 5, 24, 1, 1); p.r('#bda2ec', 28, 4, 2, 2); p.e('#8f5fe0', 37, 10, 3, 3); p.r('#ffe6a0', 37, 10, 1, 1); p.l('#8f5fe0', 38, 13, 41, 19, 2); p.r(GOLD, 28, 23, 3, 2); p.r('#8f5fe0', 29, 25, 1, 2);
        p.l('#3a2a48', 15, 14, 18, 52, 2); p.r(GOLD, 13, 13, 6, 2); shard(p, 15, 2, 12, '#9a5cf0', '#e9d4ff'); p.e('#c9a2ff', 8, 25, 2, 2); p.l('#c9a2ff', 8, 19, 9, 24, 1); p.e('#c9a2ff', 46, 16, 2, 2); p.l('#c9a2ff', 47, 10, 46, 15, 1); },
    }),
    liora: p => person(p, {
      dy: 5, hair: ['#f4a9c8', '#cf749f', '#ffdcea'], eye: '#8a4fc8', bob: 10, cape: ['#cbb6ea', '#9d85cb'], capeW: 32, capeL: 27, skirt: ['#f8eadf', '#e3aecb'], skirtW: 24, skirtL: 9, hem: '#ffffff', legs: '#fbf3f4', legs2: '#dcc8d2', boots: ['#f6e6d6', '#cfae97', '#b48be0'], bootH: 5,
      top: ['#cbb6ea', '#9d85cb'], sleeve: ['#fbf3ea', '#d8c8c0'], arm: [17, 28], smile: 1,
      front(p) { p.r('#d9a94a', 21, 19, 1, 4); p.r('#d9a94a', 24, 19, 3, 1); p.r('#d9a94a', 26, 23, 4, 1); p.r('#d9a94a', 30, 20, 1, 3); p.r('#d9a94a', 21, 23, 3, 1); p.e('#b58be6', 38, 13, 3, 3); p.r('#efe0ff', 37, 12, 2, 2); p.l('#fff', 39, 9, 42, 6, 2); p.r('#b48be0', 26, 28, 6, 2); p.r('#8a4fc8', 28, 28, 2, 3);
        p.r('#e6b9a6', 15, 20, 2, 33); for (let a = 0; a < 28; a++) p.r(GOLD, Math.round(15.5 + Math.cos(a / 4.45) * 7), Math.round(12 + Math.sin(a / 4.45) * 7), 1, 1); p.e('#9a5cf0', 16, 12, 3, 3); p.r('#efe0ff', 14, 10, 2, 2); p.r(GOLD, 15, 1, 2, 4); p.r(GOLD, 6, 12, 3, 1); p.r(GOLD, 23, 12, 3, 1); p.r('#b48be0', 13, 21, 6, 2); },
    }),
    lucia: p => person(p, {
      hair: ['#f0d594', '#c29a58', '#fff3cc'], eye: '#6a62c8', bob: 12, skirt: ['#f7f4fa', '#25222e'], skirtW: 25, skirtL: 9, hem: '#7d86e6', legs: '#f3e6ea', legs2: '#cdb9c6', boots: ['#25222e', '#121018', '#3f57c8'], bootH: 5, cape: ['#a9b4f2', '#7480d4'], capeW: 24, capeL: 22,
      top: ['#25222e', '#121018'], shirt: '#f7f4fa', sleeve: ['#f7f4fa', '#cbc6d8'], arm: [16, 24], arm2: [43, 24], smile: 1,
      mid(p) { p.r('#25222e', 31, 40, 4, 8); p.r('#f7f4fa', 32, 43, 1, 1); p.r('#f7f4fa', 33, 46, 1, 1); }, front(p) { p.e('#f0d594', 39, 17, 3, 4); p.e('#f0d594', 21, 9, 2, 2); p.l('#fff', 29, 5, 28, 0, 2); p.l('#fff', 33, 5, 35, 0, 2); p.r('#f7b7c4', 29, 1, 1, 3); p.e('#fff', 31, 6, 3, 2); p.r(INK, 30, 6, 1, 1); p.t('#25222e', 24, 4, 7, 3, 4); p.t('#3f57c8', 38, 6, 3, 8, 4); p.t('#3f57c8', 32, 34, 9, 5, 4); p.r('#3f57c8', 28, 22, 5, 2);
        p.e('#8f6ae8', 12, 19, 5, 6); card(p, 10, 16, '#efe4ff', '#6a3fd0'); p.e('#8f6ae8', 49, 19, 4, 5); card(p, 47, 16, '#efe4ff', '#d03a5a'); p.l('#a98af5', 13, 27, 8, 38, 2); card(p, 5, 38, '#f7f4fa', '#25222e'); },
    }),
    tinkerly: p => person(p, {
      hair: ['#9cc6f3', '#6593d2', '#ddf0ff'], eye: '#3a78d8', bob: 10, skirt: ['#efece8', '#46506e'], skirtW: 25, skirtL: 12, hem: '#3a4562', legs: '#34364a', legs2: '#1f2130', boots: ['#3b4a74', '#222c4a', '#eef2f8'], bootH: 9,
      top: ['#efece8', '#5a6480'], sleeve: ['#5a6480', '#3a4562'], glove: '#4a3428', belt: '#6b4630', arm: [17, 33], smile: 1,
      mid(p) { p.r('#6b4630', 25, 34, 14, 3); p.r('#4a2f20', 34, 36, 6, 5); p.r('#7fd0ff', 35, 34, 1, 3); p.r('#d0d6e2', 37, 34, 1, 3); shard(p, 27, 37, 7); }, front(p) { p.e('#5a6480', 23, 26, 3, 3); p.e('#5a6480', 38, 26, 3, 3); p.r('#dff4ff', 36, 7, 1, 7); p.r('#dff4ff', 33, 10, 7, 1); p.r('#dff4ff', 34, 8, 1, 1); p.r('#dff4ff', 38, 12, 1, 1); p.r('#3a78d8', 28, 23, 3, 2);
        p.l('#7f889c', 18, 34, 10, 40, 2); p.e('#6fc4f5', 8, 42, 5, 4); p.l('#6fc4f5', 4, 35, 8, 41, 4); p.l('#6fc4f5', 11, 50, 9, 44, 4); p.l('#e2f7ff', 4, 36, 7, 41, 1); p.r('#e2f7ff', 7, 40, 3, 2); shard(p, 48, 14, 9); shard(p, 52, 26, 7); },
    }),
    vanessa: p => person(p, {
      hair: ['#cbbbe6', '#9382bf', '#f1e8ff'], long: 28, longW: 26, eye: '#8f4fd0', cape: ['#6a3fb0', '#2a1c3c'], capeW: 40, skirt: ['#2c2438', '#17111f'], skirtW: 22, skirtL: 16, panel: '#6a3fb0', legs: '#231b2e', legs2: '#120c19', boots: ['#2a2036', '#130d1a', GOLD], bootH: 8,
      top: ['#2c2438', '#17111f'], glove: '#17111f', arm: [18, 32], blush: 0,
      front(p) { spikes(p, '#2a1c3c', [[37, 9, 41, 2, 2], [38, 10, 45, 6, 2], [35, 7, 36, 1, 1]]); p.r('#a35cff', 37, 9, 2, 2); spikes(p, '#3a2a4c', [[37, 25, 45, 20, 2], [38, 26, 47, 25, 2], [36, 24, 41, 18, 2]]); p.r('#a35cff', 29, 25, 1, 3); p.r('#a35cff', 29, 33, 2, 2); p.r(GOLD, 26, 23, 7, 1); for (const x of [16, 22, 40, 46]) p.l('#8a55d8', x, 48, x - 1, 53, 2);
        p.l('#17111f', 19, 30, 14, 35, 2); p.l(GOLD, 11, 33, 17, 38, 2); p.l('#7a3fd8', 13, 37, 3, 52, 4); p.l('#d6a8ff', 14, 38, 4, 52, 1); for (const [x, y] of [[8, 39], [5, 43], [13, 44], [9, 49]]) p.r('#7a3fd8', x, y, 3, 2); },
    }),
    vartyes: p => person(p, {
      hair: ['#2b2533', '#15111b', '#5b4f70'], eye: '#a04ff0', bob: 6, cape: ['#2a2036', '#5a2fa0'], capeW: 42, capeL: 26, capeTrim: '#b9b4c8', legs: '#231d2c', legs2: '#5a2fa0', boots: ['#2d2638', '#15111b', '#b9b4c8'], bootH: 9,
      top: ['#2a2433', '#15111b'], shirt: '#e2dfe8', glove: '#f0cdb2', arm: [15, 24], arm2: [43, 32], belt: '#b9b4c8', smile: 1, blush: 0,
      front(p) { p.t('#241c2e', 31, 7, 20, 26, 4); p.r('#5a2fa0', 21, 7, 19, 1); p.t('#241c2e', 31, 0, 8, 17, 8); p.l('#241c2e', 26, 2, 17, 3, 4); p.l('#241c2e', 17, 4, 14, 9, 3); p.l('#241c2e', 35, 2, 44, 3, 4); p.l('#241c2e', 45, 4, 48, 9, 3); p.r('#a04ff0', 14, 12, 2, 3); p.r('#a04ff0', 48, 12, 2, 3); p.r('#e2dfe8', 30, 3, 2, 2); p.l('#2a2036', 24, 23, 21, 19, 2); p.l('#2a2036', 37, 23, 41, 18, 3);
        for (let i = 0; i < 3; i++) card(p, 8 + i * 3, 17 - i, '#2b2338', ['#c98aff', '#e2dfe8', '#c98aff'][i]); for (let i = 0; i < 22; i++) { const a = i / 4, r = 1 + i * .32; p.r(i % 3 ? '#7a3fd8' : '#d6a8ff', Math.round(47 + Math.cos(a) * r), Math.round(37 + Math.sin(a) * r), 2, 2); } card(p, 5, 41, '#2b2338', '#c98aff'); },
    }),
    voditta: p => person(p, {
      hair: ['#38294e', '#1d142b', '#7a5fa5'], long: 27, longW: 22, eye: '#b35cff', cape: ['#46307a', '#231736'], capeW: 40, skirt: ['#2a2038', '#161020'], skirtW: 22, skirtL: 16, panel: '#5a3a9a', legs: '#241b31', legs2: '#120c19', boots: ['#2a2036', '#130d1a', GOLD], bootH: 9,
      top: ['#2f2342', '#17111f'], glove: '#17111f', arm: [15, 28], blush: 0, back(p) { p.e('#2a1d42', 32, 13, 11, 11); },
      front(p) { p.t('#2a1d42', 32, 1, 10, 22, 6); p.r('#2a1d42', 38, 6, 5, 15); p.r('#2a1d42', 20, 6, 2, 5); p.r(GOLD, 23, 7, 14, 1); p.r('#b35cff', 29, 6, 2, 2); spikes(p, '#3a2a4c', [[37, 25, 44, 21, 2], [38, 26, 46, 26, 2]]); p.r('#b35cff', 29, 25, 1, 3); p.r('#b35cff', 29, 33, 2, 2); for (const x of [16, 23, 40, 46]) p.l('#5a3a9a', x, 48, x - 1, 53, 2);
        for (let i = 0; i < 46; i++) { const t = i / 45 * 2 - 1, x = 11 + t * t * 9 - (Math.abs(t) < .12 ? 1 : 0), y = 29 + t * 23; p.r(i % 6 < 2 ? '#a65cff' : '#2c2040', Math.round(x) - 1, Math.round(y), 3, 1); } p.l('#d9b0ff', 20, 7, 20, 51, 1); for (const [x, y] of [[7, 20], [7, 37], [14, 9], [13, 48]]) p.l('#8a45e8', x, y, x - 3, y - 4, 2); p.l('#e8ccff', 4, 29, 22, 29, 1); p.r('#e8ccff', 3, 28, 2, 3); },
    }),
  };
  root.HeroArt = { list, W: 60, H: 56, kit: { person, spikes, shard, flame, pauldron, plate } };
})(globalThis);
