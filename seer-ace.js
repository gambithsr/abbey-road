// The third look of The Seers Vision: the Seer 800 years earlier, as the Ace of Diamonds, in his house of clocks and cards. It opens with the win of battle 116.
// It replaces the room and the middle of a sight, everything else is in seer.js: still (what doesn't move), room (what does), pull (what flies into the orb),
// eye (from the zoom to the reveal: a card is dealt, turned over and over, and the last one stays) and halo (the light behind the character that was found).
(function (root) {
  const { PI, at, mix, out, into, bump, R, range, alpha, r, light, spun, poly, line, glow, disc, ring, flame, spark, shards, flash } = Moves.kit, { OX, OY, T, flips, ctx, ball, big } = root.Seer.kit;
  const GOLD = ['#7a4a14', '#d9a441', '#ffe9a8'], RED = ['#5a0a18', '#a8182e', '#e0344a'], PAPER = ['#cbb48c', '#efe0c0', '#fffaf0'], INK = '#1e0a10';
  const colours = { back: '#2a0810', room: '#2e0c14', a: '#ff8a7a', b: '#ffe9b0', glow: '#ff5a4a' };
  const gem = (c, x, y, n, w = .72) => poly(c, [[x, y - n], [x + n * w, y], [x, y + n], [x - n * w, y]]);

  // ---------- cards ----------
  const back = (w, h) => { r(RED[1], -w / 2 + w * .07, -h / 2 + w * .07, w * .86, h - w * .14); if (w < 9) return; const n = w * .14; for (let y = -h / 2 + w * .2; y < h / 2 - w * .1; y += n * 1.5) for (let x = -w * .32; x <= w * .33; x += n * 1.14) gem(RED[2], x, y, n * .5); if (w < 30) return; gem(RED[0], 0, 0, w * .36, .9); disc(GOLD[0], 0, 0, w * .23); disc(GOLD[1], 0, 0, w * .21); disc(PAPER[2], 0, 0, w * .17); range(12, i => { const a = i * PI / 6; r(INK, Math.cos(a) * w * .14 - 1, Math.sin(a) * w * .14 - 1, 2, 2); }); line(INK, 0, 0, w * .05, -w * .08, 2); line(INK, 0, 0, -w * .1, -w * .05, 2); };
  const front = (w, h, c = RED[2]) => { gem(c, 0, 0, w * .32); if (w < 16) return; for (const s of [-1, 1]) gem(c, s * w * .36, s * h * .38, w * .09); };
  // sx: how far it is turned, below 0 the back is up
  function card(x, y, w, a = 0, sx = 1, face = null, edge = PAPER[2]) {
    const h = w * 1.42; if (Math.abs(sx) < .06) return spun(x, y, a, () => r(PAPER[0], -1, -h / 2, 2, h));
    spun(x, y, a, () => { r(INK, -w / 2 - 1, -h / 2 - 1, w + 2, h + 2); r(edge, -w / 2, -h / 2, w, h); if (sx < 0) back(w, h); else (face || front)(w, h); }, Math.abs(sx), 1);
  }
  function dial(x, y, n, m, h, face = PAPER[1]) { // m and h: the angles of the hands
    disc(INK, x, y, n + 3); disc(GOLD[0], x, y, n + 2); disc(GOLD[1], x, y, n + 1); disc(face, x, y, n * .9);
    range(12, i => { const a = i * PI / 6, k = i % 3 ? 1 : 2; line(i % 3 ? GOLD[0] : INK, x + Math.cos(a) * n * .74, y + Math.sin(a) * n * .74, x + Math.cos(a) * n * .84, y + Math.sin(a) * n * .84, n > 30 ? k + 1 : k); });
    const w = n > 30 ? 3 : 1; line(INK, x, y, x + Math.sin(h) * n * .46, y - Math.cos(h) * n * .46, w); line(INK, x, y, x + Math.sin(m) * n * .7, y - Math.cos(m) * n * .7, Math.max(1, w - 1)); disc(RED[1], x, y, n > 30 ? 4 : 1);
  }
  const CLOCKS = [[122, 34, 12, 1], [104, 74, 8, 2.3], [128, 106, 9, .6], [278, 34, 11, 3], [297, 72, 9, 1.7], [273, 108, 8, 4], [318, 38, 7, 5.2], [321, 112, 10, .2]]; // none of them agree

  // ---------- the house with one card ----------
  function still() {
    range(8, i => r(['#1e060e', '#2a0a14', '#380e1a', '#461220', '#541626', '#461220', '#380e1a', '#2a0a14'][i], 0, i * 20, 400, 21));
    for (let y = 0; y < 12; y++) for (let x = 0; x < 22; x++) { const X = x * 19 + (y % 2) * 9.5, Y = y * 13 + 14; gem((x + y) % 3 ? '#651a2c' : '#7a2436', X, Y, 5); r('#c08a3a', X, Y, 1, 1); } // wallpaper
    glow('#ff9a4a', 200, 74, 165, .4);
    for (const [x, w] of [[20, 26], [82, 14], [338, 14], [354, 26]]) { r(INK, x - 1, 10, w + 2, 142); r('#4a2414', x, 10, w, 142); r('#6e3a20', x + 1, 10, w * .5, 142); r('#94552e', x + 2, 10, 2, 142); for (const y of [12, 141]) { r(INK, x - 5, y - 1, w + 10, 11); r(GOLD[0], x - 4, y, w + 8, 9); r(GOLD[1], x - 4, y, w + 8, 4); r(GOLD[2], x - 4, y, w + 8, 1); } range(4, i => { gem(GOLD[0], x + w / 2, 40 + i * 27, w * .34); gem(GOLD[1], x + w / 2, 39 + i * 27, w * .26); }); }
    r('#4a2414', 0, 0, 400, 11); r(GOLD[1], 0, 8, 400, 3); r(GOLD[2], 0, 8, 400, 1); range(34, i => gem(GOLD[1], i * 12 + 4, 14, 4));
    for (const [x, s] of [[0, 1], [400, -1]]) range(58, i => { const y = 134 - 116 * (i / 58) ** .6, X = x + s * i; r([RED[1], '#c8263c', RED[1], '#7a1022', RED[0]][(i / 4 | 0) % 5], X, 11, 1, y); r(GOLD[1], X, 9 + y, 1, 4); if (i % 3 === 0) r(GOLD[2], X, 13 + y, 1, 3); }); // velvet
    for (let y = 151, k = 0; y < 225; k++) { const h = 6 + k * 2.6, w = 26 + k * 9; for (let j = -9; j < 10; j++) { r((j + k) % 2 ? '#8a1c30' : '#efe0c0', 200 + j * w, y, w, h); r((j + k) % 2 ? '#a83046' : '#fffaf0', 200 + j * w, y, w, 1); } r(GOLD[0], 0, y + h - 1, 400, 1); y += h; }
    for (const [x, z] of [[92, 1], [312, .86]]) for (let row = 0; row < 3; row++) range(3 - row, i => { const X = x + (i * 19 + row * 9.5) * z, Y = 176 - row * 21 * z, h = 20 * z; for (const s of [-1, 1]) { poly(INK, [[X - 1.5, Y - h - 1], [X + 1.5, Y - h - 1], [X + s * 8 * z + 2, Y], [X + s * 8 * z - 2, Y]]); line(s < 0 ? PAPER[2] : PAPER[0], X, Y - h, X + s * 8 * z, Y - 1, 2); } if (i < 2 - row) r(PAPER[2], X, Y - h - 1, 19 * z, 2); }); // houses of cards
    const v = ctx().createLinearGradient(0, 150, 0, 225); v.addColorStop(0, 'rgba(40,8,16,.4)'); v.addColorStop(.3, 'rgba(40,8,16,.14)'); v.addColorStop(1, 'rgba(30,6,12,.78)'); ctx().fillStyle = v; ctx().fillRect(0, 150, 400, 75);
  }
  // the great dial behind him runs backwards, and a pack of cards walks around it
  function wheel(t, k) {
    CLOCKS.forEach(([x, y, n, a], i) => dial(x, y + Math.sin(t * 1.1 + i) * 1.5, n, a - t * (.5 + R(i) * 1.4) - k * k * 30, a * 2 - t * .12));
    light(() => glow('#ffb04a', 200, 76, 128, .35 + .4 * k)); dial(200, 76, 62, -t * .9 - k * k * 40, -t * .1 - k * k * 6, '#f4e2bc'); alpha(.5); ring(GOLD[0], 200, 76, 34, 34, 1); alpha(1);
    range(14, i => { const a = -t * .16 - k * k * 5 + i * PI / 7, d = 84 + 3 * Math.sin(t * 1.4 + i * 2) + 8 * k; card(200 + Math.cos(a) * d, 76 + Math.sin(a) * d * .86, 13, a + PI / 2, Math.cos(t * .8 + i * 1.9)); });
  }

  // ---------- the Ace of Diamonds, from the waist up ----------
  function self(t, k) {
    const y = Math.sin(t * 1.7) * 1.2, p = (c, l, s = 1) => poly(c, l.map(q => [200 + s * q[0], q[1] + y])), b = (c, x, Y, w, h = 1) => r(c, 200 + x, Y + y, w, h);
    for (const s of [-1, 1]) { p(INK, [[6, 94], [25, 92], [43, 104], [58, 142], [55, 164], [4, 164]], s); p(s < 0 ? RED[1] : '#8a1226', [[6, 95], [24, 93], [42, 105], [56, 142], [54, 164], [4, 164]], s); p(s < 0 ? '#c8263c' : RED[1], [[10, 96], [24, 95], [38, 106], [44, 128], [30, 118]], s); p(RED[0], [[30, 118], [40, 130], [44, 164], [36, 164]], s); line(GOLD[1], 200 + s * 24, 94 + y, 200 + s * 42, 105 + y, 1); } // the robe
    p(PAPER[0], [[-10, 98], [10, 98], [8, 164], [-8, 164]]); p(PAPER[2], [[-9, 98], [6, 98], [5, 164], [-7, 164]]); for (const s of [-1, 1]) { line(GOLD[0], 200 + s * 11, 98 + y, 200 + s * 9, 164 + y, 3); line(GOLD[1], 200 + s * 11, 98 + y, 200 + s * 9, 164 + y, 1); } range(2, i => gem(RED[2], 200, 111 + i * 13 + y, 4));
    for (const s of [-1, 1]) { p(INK, [[2, 104], [27, 97], [29, 78], [21, 67], [15, 84], [3, 94]], s); p(s < 0 ? RED[2] : RED[1], [[3, 102], [25, 96], [27, 79], [21, 70], [16, 85], [4, 95]], s); p(s < 0 ? RED[1] : RED[0], [[8, 95], [18, 87], [22, 76], [24, 92], [14, 98]], s); line(GOLD[1], 200 + s * 21, 69 + y, 200 + s * 28, 79 + y, 2); line(GOLD[1], 200 + s * 28, 79 + y, 200 + s * 26, 96 + y, 2); } // a high collar with a golden edge
    gem(INK, 200, 100 + y, 7); gem(GOLD[1], 200, 100 + y, 6); gem(RED[2], 200, 100 + y, 4); b('#ffd0c8', -2, 98, 1, 2);
    b('#d09a8c', -5, 82, 11, 11); b('#eec4b4', -5, 86, 8, 6);
    p(INK, [[-14, 58], [14, 58], [14, 74], [7, 85], [0, 89], [-7, 85], [-14, 74]]); p('#fbe4d8', [[-13, 58], [13, 58], [13, 73], [6, 84], [0, 87], [-6, 84], [-13, 73]]); p('#eec4b4', [[8, 60], [13, 60], [13, 73], [6, 84], [1, 87], [7, 78]]);
    const shut = k < .1 && t % 4.1 < .13; for (const s of [-1, 1]) { const x = s < 0 ? -10 : 3; line(INK, 200 + x, 65 + y - (s > 0 ? 2 : 0), 200 + x + 7, 65 + y - (s > 0 ? 1 : 0), 1); if (shut) b(RED[0], x, 71, 7); else { b(INK, x - (s < 0), 68, 8, 2); b('#fff', x, 70, 7, 4); b(RED[0], x + 2, 70, 4, 4); b('#ff2a4a', x + 2, 71, 3, 3); b('#fff', x + 2, 70, 1, 2); b('#d09a8c', x + 1, 74, 5); light(() => glow('#ff2a4a', 200 + x + 3.5, 72 + y, 4 + 15 * k, .25 + .6 * k)); } } // both eyes are free, and one eyebrow is always up
    b('#d09a8c', 0, 77, 2); b('#8a2a34', -4, 81, 7); b('#8a2a34', 3, 80, 3); b('#8a2a34', 6, 79, 1); b('#ffffff', -1, 82, 4); // a grin instead of a smile
    const sway = Math.sin(t * 1.9) * .8, tufts = [[-13, 60, -29, 56, 7], [-13, 52, -30, 42, 8], [-9, 45, -21, 27, 8], [-2, 42, -5, 20, 8], [6, 43, 14, 23, 8], [11, 48, 28, 33, 8], [14, 55, 31, 50, 8], [14, 62, 26, 67, 6], [-13, 66, -24, 72, 6]];
    for (const [d, e] of [[INK, 1.6], ['#cfc8e0', 0]]) { for (const [x0, y0, x1, y1, w] of tufts) { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * (w / 2 + e), ny = Math.cos(a) * (w / 2 + e), X = x1 + Math.cos(a) * e * 1.6 + sway * (y0 < 50 ? 1 : .4), Y = y1 + Math.sin(a) * e * 1.6; p(d, [[x0 + nx, y0 + ny], [X, Y], [x0 - nx, y0 - ny]]); } p(d, [[-16 - e, 60], [-13 - e, 46 - e], [-3, 38 - e], [6, 38 - e], [14 + e, 47 - e], [17 + e, 61], [13, 66 + e], [-13, 68 + e]]); }
    for (const [x0, y0, x1, y1, w] of tufts) p('#ffffff', [[x0 - 1, y0 - w * .4], [x1 + (x0 - x1) * .14 + sway * (y0 < 50 ? 1 : .4), y1 + (y0 - y1) * .14 - .5], [x0, y0 + w * .16]]);
    p('#fbe4d8', [[-12, 63], [12, 63], [12, 69], [-12, 69]].map(([x, Y]) => [x, Y - 0])); p('#ffffff', [[-15, 60], [-12, 47], [-3, 40], [6, 40], [12, 47], [12, 58], [-2, 60]]);
    for (const l of [[[-15, 56], [-6, 56], [-13, 70]], [[-8, 55], [0, 55], [-6, 66]], [[-2, 54], [6, 54], [2, 64]], [[4, 54], [12, 54], [9, 63]], [[10, 55], [16, 57], [14, 71]]]) p('#ffffff', l); p('#cfc8e0', [[10, 47], [14, 50], [16, 60], [13, 66], [12, 57]]); for (const [x, Y, X, Z] of [[-6, 44, -10, 56], [0, 43, -2, 56], [6, 44, 6, 55]]) line('#cfc8e0', 200 + x, Y + y, 200 + X, Z + y, 1);
    if (!shut) for (const x of [-10, 3]) { b('#fff', x, 70, 7, 4); b(RED[0], x + 2, 70, 4, 4); b('#ff2a4a', x + 2, 71, 3, 3); b('#fff', x + 2, 70, 1, 2); b(INK, x - (x < 0), 69, 8, 1); }
  }
  function table(t) {
    for (let i = 0; i < 52; i++) { const w = 50 + i * .35, Y = 160 + i; r(INK, 200 - w - 1, Y, w * 2 + 2, 1); range(9, j => r([RED[1], '#8e1428', '#c0243a'][(j + (i > 6 ? 1 : 0)) % 3], 200 - w + j * w * 2 / 9, Y, w * 2 / 9 + 1, 1)); }
    r(INK, 147, 156, 106, 8); r('#1f6a44', 148, 157, 104, 5); r('#3f9a68', 148, 157, 104, 1); r(GOLD[1], 146, 163, 108, 3); r(GOLD[2], 146, 163, 108, 1); range(18, i => { r(GOLD[1], 148 + i * 6, 166, 2, 4); r(GOLD[2], 148 + i * 6, 170, 2, 1); }); range(5, i => { gem(GOLD[0], 160 + i * 20, 187, 7); gem(PAPER[1], 160 + i * 20, 187, 5); }); r(INK, 131, 211, 138, 2);
    range(5, i => { r(INK, 153, 156 - i * 2, 14, 2); r(i % 2 ? PAPER[0] : PAPER[2], 154, 155 - i * 2, 12, 2); }); r(RED[2], 154, 145, 12, 2); // the rest of the pack
    r(GOLD[0], 235, 138, 14, 3); r(GOLD[1], 235, 137, 14, 2); r(GOLD[0], 235, 156, 14, 3); poly('#fff6e0', [[237, 140], [247, 140], [243, 148], [247, 156], [237, 156], [241, 148]]); const q = (t * .09) % 1; poly('#d8a04a', [[241.5, 148], [242.5, 148], [247 - 4 * q, 141 + 6 * q], [237 + 4 * q, 141 + 6 * q]]); r('#d8a04a', 238, 156 - 5 * q, 8, 5 * q); r('#e8c078', 242, 148, 1, 8); // its sand falls upwards
    r(GOLD[0], 187, 153, 27, 7); r(GOLD[1], 189, 153, 23, 4); r(GOLD[2], 190, 153, 9, 1); gem(RED[2], 200, 157, 3);
  }
  // his hands: a fan of cards in one of them, and the pack that jumps from hand to hand above the orb
  function hands(t, k) {
    const place = s => [OX + s * (34 - 3 * k), OY + 5 + Math.sin(t * 2 + s) * 1.5 - 5 * k];
    for (const s of [-1, 1]) { const [X, Y] = place(s); if (s < 0) range(4, i => card(X - 5 + i * 2.6, Y - 11 - Math.sin(i / 3 * PI) * 2, 10, -.55 + i * .3)); poly(INK, [[X + s * 23, Y + 19], [X + s * 26, Y - 4], [X + s * 3, Y - 5], [X + s * 2, Y + 11]]); poly(s < 0 ? RED[2] : RED[1], [[X + s * 22, Y + 18], [X + s * 25, Y - 3], [X + s * 4, Y - 4], [X + s * 3, Y + 10]]); poly(RED[0], [[X + s * 22, Y + 18], [X + s * 24, Y + 9], [X + s * 3, Y + 7], [X + s * 3, Y + 10]]); poly(GOLD[1], [[X + s * 7, Y - 5], [X + s * 7, Y + 12], [X + s * 3, Y + 11], [X + s * 3, Y - 4]]); r(GOLD[2], X + s * 4, Y - 4, 1, 14); r('#fbe4d8', X - 4, Y - 1, 8, 8); range(4, i => r('#fbe4d8', X - 5 + i * 2.6, Y - 6 + (i === 0 || i === 3 ? 2 : 0), 2, 7)); r('#d09a8c', X - 4, Y + 6, 8, 1); }
    const [A, B] = [place(1), place(-1)], beat = (t * (.42 + k)) % 1.35; range(9, i => { const u = at(beat, i * .055, i * .055 + .6); if (u > 0 && u < 1) card(mix(A[0], B[0], u), mix(A[1], B[1], u) - 6 - (34 + 10 * k) * bump(u), 10, -u * PI * 1.5, Math.cos(u * PI * 3 + i)); });
  }
  function room(t, k) {
    wheel(t, k); self(t, k); table(t); ball(t, k); hands(t, k);
    range(16, i => { const v = (t * (.045 + R(i) * .04) + R(i, 1)) % 1, x = R(i, 2) * 400 + Math.sin(t + i) * 10, y = 215 - v * 200; alpha(.85 * Math.sin(v * PI)); if (i % 4) gem(i % 2 ? '#ff8a7a' : GOLD[2], x, y, 2 + i % 2); else card(x, y, 8, t * .7 + i, Math.cos(t * 1.6 + i)); }); alpha(1);
  }

  // ---------- a sight ----------
  const pull = (t, k) => range(40, i => { const v = (at(t, T.ticket, T.eye) * 2.2 + R(i)) % 1, a = R(i, 1) * 2 * PI - v * 4.2, d = 235 * (1 - v); alpha(Math.min(1, v * k * 1.6 + .1)); const x = OX + Math.cos(a) * d, y = OY + Math.sin(a) * d * .8; if (i % 3) card(x, y, 14 - 9 * v, a + PI / 2, Math.cos(v * 14 + i)); else gem(i % 2 ? '#fff' : GOLD[2], x, y, 5 - 3 * v); alpha(1); });
  function storm(t) { // cards fly past on all sides
    r(colours.back, 0, 0, 400, 225); light(() => { glow('#ff5a3a', 200, 112, 210, .5); glow('#ffc05a', 200, 112, 110, .4); });
    range(18, i => { const a = i * PI / 9 - t * .25; alpha(.12); poly(i % 2 ? '#ff9a5a' : '#ffe9b0', [[200, 112], [200 + Math.cos(a - .07) * 280, 112 + Math.sin(a - .07) * 280], [200 + Math.cos(a + .07) * 280, 112 + Math.sin(a + .07) * 280]]); });
    range(46, i => { const v = (t * (.5 + R(i) * .5) + R(i, 1)) % 1, a = R(i, 2) * 2 * PI + v * .7, d = 30 + 240 * v * v; alpha(Math.min(1, v * 2)); card(200 + Math.cos(a) * d, 112 + Math.sin(a) * d, 4 + 24 * v * v, a + t * 2 + i, Math.cos(t * 7 + i * 2)); }); alpha(1);
  }
  function eye(t, f) {
    storm(t); const W = 116, n = flips.filter(x => x <= t).length - 1, final = n >= flips.length - 1, gone = into(at(t, T.hold + .25, T.show)), rise = out(at(t, T.eye, T.eye + .4));
    const who = i => i >= flips.length - 1 ? f.k : f.others[(i * 7 + 3) % f.others.length];
    const face = i => (w, h) => { const k = who(i), c = f.hex(k), end = i >= flips.length - 1; r(end ? GOLD[1] : c, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8); r(PAPER[2], -w / 2 + 6, -h / 2 + 6, w - 12, h - 12); alpha(.35); gem(c, 0, 0, h * .42, .66); alpha(1); for (const s of [-1, 1]) { gem(c, s * (w / 2 - 14), s * (h / 2 - 17), 7); gem(end ? GOLD[1] : c, s * (w / 2 - 14), -s * (h / 2 - 17), 4); } big(f.flat(k, end ? INK : c), 0, 56, 2); };
    light(() => glow(n < 0 ? '#ffc05a' : f.hex(who(n)), 200, 112, 130, .7)); alpha(1);
    if (n < 0) { const q = at(t, T.eye + .4, T.rush); card(200, 112 + 150 * (1 - rise), W * (.4 + .6 * rise), (1 - rise) * 5 + Math.sin(t * 40) * .02 * q, -1 + .92 * into(q)); } // it is dealt face down, and he takes his time
    else {
      for (let j = Math.max(0, n - 3); j < n; j++) { const u = (t - flips[j + 1]) / .34, s = j % 2 ? 1 : -1; if (u < 1) card(200 + s * 330 * u, 112 - 60 * bump(u) + 40 * u, W, s * u * 2.6, Math.cos(u * 3), face(j)); } // the ones that were not meant fly off
      const age = t - flips[n], turn = final ? .24 : Math.min(.12, (flips[n + 1] - flips[n]) * .7), z = final ? 1 + .1 * bump(at(age, 0, .4)) + 1.6 * gone : 1, shake = final ? at(t, T.hold, T.show) * 3 : 0;
      card(200 + Math.sin(t * 70) * shake, 112 + Math.cos(t * 57) * shake, W * z, final ? 0 : (n % 2 ? .05 : -.05), Math.sin(at(age, 0, turn) * PI / 2) || .02, z === 1 || !final ? face(n) : (w, h) => spun(0, 0, 0, () => face(n)(W, W * 1.42), z, z));
      if (final) { const u = at(age, 0, .45); if (u < 1) { alpha(1 - u); for (const q of [1, .8]) { const m = (90 + 190 * u) * q; for (const [a, c, d, e] of [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1]]) line(q === 1 ? '#fff' : GOLD[2], 200 + a * m, 112 + c * m, 200 + d * m, 112 + e * m, 3); } alpha(1); } }
    }
    if (t > T.hold) range(9, i => { const q = at(t, T.hold + .1 + i * .035, T.show), a = i * 2.4 + 1; if (q) line('#fff', 200, 112, 200 + Math.cos(a) * 250 * q, 112 + Math.sin(a) * 250 * q, 1 + (q * 3 | 0)); });
    flash(at(t, T.eye - .1, T.eye + .35), '#fff', 1); alpha(at(t, T.hold + .3, T.show)); r('#fff', 0, 0, 400, 225); alpha(1);
  }
  // s: how far it has opened, from 0 to 1
  function halo(t, x, s, c, q) {
    range(7, i => { const n = (300 - i * 40) * s, a = i % 2; alpha(a ? .3 : .16); gem(a ? c : '#fff', x, 112, n, .8); }); alpha(1); light(() => { glow('#fff', x, 118, 120, .4); glow(c, x, 118, 170 + 6 * Math.sin(t * 2), .7); });
    alpha(.75); dial(x, 108, 88 * s + 1, -t * 1.3, -t * .16, '#f7e8c8'); alpha(1); range(16, i => { const a = -t * .22 + i * PI / 8, d = 108 * s; card(x + Math.cos(a) * d, 108 + Math.sin(a) * d, 17, a + PI / 2, i % 4 ? 1 : Math.cos(t * 2 + i)); });
    range(30, i => { const u = at(q, 0, 1.1 + R(i) * .8); if (u > 0 && u < 1) { const a = R(i, 1) * 2 * PI, d = out(u) * (110 + 200 * R(i, 2)); alpha(1 - u * u); card(x + Math.cos(a) * d, 108 + Math.sin(a) * d + 60 * u * u, 13, a + q * 6, Math.cos(q * 9 + i)); } }); alpha(1); // the pack bursts
  }
  root.Seer.extra.ace = { colours, still, room, pull, eye, halo };
})(globalThis);
