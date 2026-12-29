// The Seers Vision: the seer's chamber (`cloak`: hidden until the party has met him, `true`: his real self after that, `ace`: 800 years younger, in seer-ace.js) and the animation of a sight. Everything is drawn on 400 x 225 with the shapes of moves.js.
(function (root) {
  const K = Moves.kit, { PI, at, mix, out, into, bump, R, range, alpha, r, light, spun, poly, line, glow, disc, ring, flame, star, spark, leaf, feather, shards, wave, flash } = K;
  const OX = 200, OY = 136; // the crystal ball
  // seconds of a sight: the ticket arrives, the ball is charged, zoom into it, the eye opens, characters rush by, the last one stays, the reveal, its end
  const T = { ticket: .7, zoom: 2.1, eye: 2.75, rush: 3.4, hold: 5.1, show: 5.6, end: 6.7 };
  const GEM = { show: 2.1, end: 2.9 }; // power gems come straight out of the ball, without the zoom and the eye
  let g, view = 'cloak'; const still = {}, extra = {}; // extra: looks that are drawn in a file of their own
  // colours of the hidden Seer and of the Seer as he really is; C is the set in use
  const HID = { back: '#0c0620', room: '#120a24', a: '#c9a4ff', b: '#ffe07a', glow: '#8f6bff', lid: '#e3a82c', rim: '#2a1040', white: '#efe2ff', vein: '#c9a4e0', iris: ['#2a1040', '#5a1fa8', '#8f4be0'], ray: ['#c9a4ff', '#ffe07a', '#6a2fc0'], pupil: '#ffe07a' };
  const TRUE = { back: '#1a060e', room: '#1c0a12', a: '#ff8a9a', b: '#ffffff', glow: '#ff6ad0', lid: '#c8203a', rim: '#1c0a12', white: '#fbf7ff', vein: '#e8a0b0', iris: ['#3a0610', '#8a1024', '#d8263e'], ray: ['#ff8a9a', '#ffd0d8', '#7a1024'], pupil: '#ff8ae0' };
  // the orb belongs to the banner that is open: its colours also fill the air during a sight
  const ACTS = { 1: { a: '#c9a4ff', b: '#ffe07a', glow: '#8f6bff' }, 2: { a: '#ffd27a', b: '#fff3c0', glow: '#ffb02e' }, 3: { a: '#ff6a7a', b: '#ffffff', glow: '#ff3d5a' }, 4: { a: '#8fd0ff', b: '#eaf6ff', glow: '#5ab4f0' }, 5: { a: '#e8c078', b: '#fff3d0', glow: '#d99a3c' }, 6: { a: '#8fe0ff', b: '#ffd0d0', glow: '#2fa8e0' }, 7: { a: '#8ff0cf', b: '#ffffff', glow: '#3fd0a0' }, 8: { a: '#ff8a8a', b: '#f4fbff', glow: '#e0485a' } };
  ACTS[50] = ACTS[7]; // the Everybody banner moved to key 50 so act 7 can use key 7
  const looks = {}, colours = (view, act) => looks[act + view] ||= { ...(extra[view]?.colours || (view === 'true' ? TRUE : HID)), ...ACTS[act] };
  let C = HID, act = 1, since = 9; // since: seconds since this banner was opened

  function ticket(x, y, z = 1, a = 0, sx = 1) {
    spun(x, y, a, () => { r('#1c0a1c', -13, -8, 26, 16); r('#8f5f14', -12, -7, 24, 14); r('#e3a82c', -11, -6, 22, 12); r('#fff0a0', -11, -6, 22, 2); range(3, i => { r('#1c0a1c', -13, -5 + i * 4, 2, 2); r('#1c0a1c', 11, -5 + i * 4, 2, 2); });
      r('#5a1fa8', -7, -4, 14, 9); r('#fff', -5, -1, 10, 3); r('#fff', -3, -2, 6, 5); r('#2a1040', -1, -2, 3, 5); r('#8fdcff', -1, -1, 1, 1); }, z * sx, z);
  }
  // the chamber without anything that moves
  function chamber() {
    const c = Art.canvas(400, 225), old = g; Moves.paint(g = c.getContext('2d'), { t: 0, E: null, move: { dur: 1, draw() {
      ['#0b0a24', '#100e30', '#17123d', '#20174b', '#2c1c59', '#3b2266', '#4d2a70', '#643478'].forEach((q, i) => { r(q, 0, i * 19, 400, 20); if (i) for (let x = i % 2; x < 400; x += 2) r(['#0b0a24', '#100e30', '#17123d', '#20174b', '#2c1c59', '#3b2266', '#4d2a70'][i - 1], x, i * 19, 1, 1); });
      range(26, i => { const x = R(i, 7) * 400, y = 20 + R(i, 8) * 70 + Math.sin(x / 50) * 18; glow(i % 3 ? '#6a3fb0' : '#c0509a', x, y, 22 + R(i, 9) * 26, .16); }); // nebula
      range(190, i => { r(['#fff', '#cfe3ff', '#ffe9a8', '#c9a4ff'][i % 4], R(i, 1) * 400, R(i, 2) * 145, 1, 1); }); range(12, i => spark(i % 2 ? '#fff' : '#ffe9a8', R(i, 3) * 400, R(i, 4) * 110, 2 + i % 2));
      // round hall that is open to the sky
      const st = ['#241a3e', '#33264f', '#463564', '#5d4a7c'];
      r(st[0], 0, 142, 400, 83); for (const [x, w] of [[14, 30], [76, 22], [302, 22], [356, 30]]) { r(st[1], x, 16, w, 134); r(st[2], x + 2, 16, w * .45, 134); r(st[3], x + 3, 16, 3, 134); range(4, i => r(st[0], x + w * (.3 + i * .2), 26, 1, 114)); r(st[2], x - 5, 12, w + 10, 8); r(st[3], x - 5, 12, w + 10, 2); r(st[2], x - 5, 142, w + 10, 9); r(st[3], x - 5, 142, w + 10, 2); }
      r(st[1], 0, 0, 400, 12); r(st[3], 0, 10, 400, 2); r('#c9973a', 0, 4, 400, 1); range(26, i => r('#c9973a', i * 16 + 4, 2, 5, 5));
      for (const [x, w, s] of [[0, 62, 1], [400, 62, -1]]) range(w, i => { const y = 118 - 104 * (i / w) ** .55, X = x + s * i; r(['#5a1d5c', '#7a2a72', '#6a2366', '#48174c'][(i / 5 | 0) % 4], X, 12, 1, y); r('#e3a82c', X, 12 + y, 1, 2); });
      for (let y = 151, k = 0; y < 225; k++) { const h = 6 + k * 2.4; for (let x = -R(k) * 40, j = 0; x < 400; j++) { const w = 26 + R(k, j) * 20 + k * 6; r(['#3a2c58', '#33264f', '#413262', '#382a55'][R(j, k) * 4 | 0], x, y, w - 1, h - 1); r('#53417a', x, y, w - 1, 1); x += w; } y += h; }
      for (const [q, x, y] of [['#a07ad0', 158, 31], ['#4a386e', 150, 28], ['#c9973a', 128, 23]]) ring(q, 200, 196, x, y, 1);
      range(24, i => { const a = i * PI / 12; r('#c9973a', 200 + Math.cos(a) * 143, 196 + Math.sin(a) * 26, 3, 2); });
      const v = g.createLinearGradient(0, 150, 0, 225); v.addColorStop(0, 'rgba(16,8,36,0)'); v.addColorStop(1, 'rgba(16,8,36,.75)'); g.fillStyle = v; g.fillRect(0, 150, 400, 75);
    } } }, 'draw'); g = old; return c;
  }
  // his real hall: white marble, red cloth, and a night of white dots
  function hall() {
    const c = Art.canvas(400, 225), old = g; Moves.paint(g = c.getContext('2d'), { t: 0, E: null, move: { dur: 1, draw() {
      r('#0d0a12', 0, 0, 400, 225); for (let y = 0; y < 26; y++) for (let x = 0; x < 50; x++) { const X = x * 8 + (y % 2) * 4, Y = y * 6 + 2, d = Math.hypot(X - 200, (Y - 70) * 1.3) / 200, n = d > .9 ? 3 : d > .55 ? 2 : 1; r(d > .9 ? '#4a4256' : d > .55 ? '#39323f' : '#2a2430', X, Y, n, n); }
      glow('#a01a34', 200, 78, 150, .5); glow('#ff6ad0', 200, 70, 80, .18);
      const m = ['#8d86a6', '#c3bdd6', '#e6e2f0', '#ffffff'];
      for (const [x, w] of [[12, 32], [80, 22], [298, 22], [356, 32]]) { r('#1c0a12', x - 1, 12, w + 2, 140); r(m[1], x, 12, w, 140); r(m[2], x + 2, 12, w * .5, 140); r(m[3], x + 3, 12, 4, 140); r(m[0], x + w - 5, 12, 5, 140); range(4, i => r(m[0], x + w * (.28 + i * .19), 26, 1, 114)); for (const y of [10, 142]) { r('#1c0a12', x - 6, y - 1, w + 12, 11); r(m[2], x - 5, y, w + 10, 9); r(m[3], x - 5, y, w + 10, 2); r('#c8203a', x - 5, y + 5, w + 10, 2); }
        range(7, i => { const y = 34 + i * 15, q = x + w / 2 + Math.sin(i * 1.1) * w * .42, p = x + w / 2 + Math.sin((i + 1) * 1.1) * w * .42; line('#7a1024', q, y, p, y + 15, 3); line('#c8203a', q, y, p, y + 15, 1); line('#c8203a', q, y, q + (i % 2 ? 5 : -5), y - 5, 1); }); }
      r(m[1], 0, 0, 400, 11); r(m[3], 0, 0, 400, 2); r('#c8203a', 0, 5, 400, 2); r('#1c0a12', 0, 11, 400, 1);
      for (const [x, s] of [[0, 1], [400, -1]]) range(64, i => { const y = 122 - 106 * (i / 64) ** .55, X = x + s * i, f = (i / 6 | 0) % 4; r(['#ffffff', '#e6e2f0', '#c3bdd6', '#f3f0fa'][f], X, 12, 1, y); r('#c8203a', X, 9 + y, 1, 4); r('#7a1024', X, 13 + y, 1, 1); }); // white cloth with a red hem
      for (let y = 151, k = 0; y < 225; k++) { const h = 6 + k * 2.6, w = 26 + k * 9; for (let j = -9; j < 10; j++) { r((j + k) % 2 ? '#d9d4e6' : '#f6f3fb', 200 + j * w, y, w, h); r((j + k) % 2 ? '#c3bdd6' : '#ffffff', 200 + j * w, y, w, 1); } y += h; }
      poly('#7a1024', [[166, 151], [234, 151], [284, 225], [116, 225]]); poly('#b01c34', [[170, 151], [230, 151], [276, 225], [124, 225]]);
      const v = g.createLinearGradient(0, 150, 0, 225); v.addColorStop(0, 'rgba(40,8,24,.42)'); v.addColorStop(.3, 'rgba(40,8,24,.12)'); v.addColorStop(1, 'rgba(28,6,18,.7)'); g.fillStyle = v; g.fillRect(0, 150, 400, 75);
    } } }, 'draw'); g = old; return c;
  }
  // one of his six stars: a glowing orb with a ring around it. The back half of the ring is drawn first
  function planet(x, y, n, t, k, tilt = -.22) {
    const half = up => range(Math.ceil(n * 6), i => { const a = i / (n * 6) * PI + (up ? PI : 0), X = Math.cos(a) * n * 2.1, Y = Math.sin(a) * n * .55; r('#ffb0ee', x + X, y + Y + X * tilt, 2, 2); r('#fff', x + X, y + Y + X * tilt, 2, 1); });
    light(() => glow('#ff6ad0', x, y, n * (3 + 1.4 * k), .6 + .3 * k)); half(true); disc('#3a0a2c', x, y, n + 1); disc('#a03a90', x, y, n); disc('#e070c8', x - n * .1, y - n * .15, n * .78); disc('#ffb8f0', x - n * .2, y - n * .3, n * .45);
    range(5, i => { let X = x, Y = y; const a = i * 2 * PI / 5 + t * .7; range(3, j => { const q = n * (.3 + j * .28), b = a + (R(i, j + Math.floor(t * 8)) - .5) * .9, X2 = x + Math.cos(b) * q, Y2 = y + Math.sin(b) * q; line('#fff', X, Y, X2, Y2, 1); X = X2; Y = Y2; }); }); r('#fff', x - n * .6, y - n * .6, Math.max(1, n * .25), Math.max(1, n * .2)); half(false);
  }
  const stars = (t, k) => range(6, i => { const a = i * PI / 3 + t * .16 + k * k * 4, x = 200 + Math.cos(a) * 128, y = 74 + Math.sin(a) * 42; planet(x, y, 7 + 1.6 * Math.sin(a) + 2 * k, t + i, k, i % 2 ? -.22 : .18); });
  function crown(t, k) { // the crown of thorns behind his head, and a wide ring of thorns that turns
    const spin = t * .06 + k * k * 3; light(() => glow('#c8203a', 200, 72, 120, .35 + .35 * k)); alpha(.5 + .5 * k); ring('#7a1024', 200, 78, 84, 84, 3); ring('#c8203a', 200, 78, 84, 84, 1); range(24, i => { const a = spin + i * PI / 12, d = i % 2 ? 98 : 92; line('#c8203a', 200 + Math.cos(a) * 84, 78 + Math.sin(a) * 84, 200 + Math.cos(a + .06) * d, 78 + Math.sin(a + .06) * d, 2); }); alpha(1);
    const y = Math.sin(t * 1.5) * 1.2; ring('#1c0a12', 200, 47 + y, 31, 13, 5); ring('#7a1024', 200, 47 + y, 30, 12, 3); ring('#d8263e', 200, 46 + y, 30, 12, 1); range(9, i => { const a = PI + (i + .5) * PI / 9, X = 200 + Math.cos(a) * 30, Y = 47 + y + Math.sin(a) * 12, h = 13 + 9 * Math.sin((i + .5) * PI / 9); poly('#1c0a12', [[X - 4, Y + 1], [X + 4, Y + 1], [X + Math.cos(a) * 9, Y - h - 2]]); poly('#a81830', [[X - 3, Y], [X + 3, Y], [X + Math.cos(a) * 8, Y - h]]); line('#ff6a7a', X - 1, Y - 1, X + Math.cos(a) * 7, Y - h + 3, 1); });
  }
  // the Seer without his cloak, from the waist up
  function self(t, k) {
    const y = Math.sin(t * 1.5) * 1.2, O = '#2a1220', p = (c, l, s = 1) => poly(c, l.map(q => [200 + s * q[0], q[1] + y])), b = (c, x, Y, w, h = 1) => r(c, 200 + x, Y + y, w, h);
    for (const s of [-1, 1]) { const w = Math.sin(t * 1.1 + s) * 4; range(34, i => { const q = i / 34, X = 200 + s * (30 + 70 * q), Y = 118 + y - 26 * Math.sin(q * 3.4 + t * .8) * q + q * 34 + w * q; r('#b9b2d0', X, Y + 3, 3, 1); r('#ffffff', X, Y, 3, 3); }); } // ribbons
    for (const s of [-1, 1]) { p(O, [[4, 91], [22, 74], [66, 38], [75, 50], [62, 88], [34, 116], [12, 118]], s); p('#7a1024', [[5, 91], [22, 76], [64, 41], [58, 66], [30, 98], [10, 108]], s); p('#a81830', [[8, 92], [24, 78], [56, 51], [48, 68], [26, 92]], s); } // red inside of the collar
    for (const s of [-1, 1]) { p(O, [[24, 104], [46, 100], [50, 126], [40, 148], [24, 146]], s); p('#eec4b4', [[27, 105], [44, 101], [47, 126], [38, 145], [27, 143]], s); p('#fbe4d8', s < 0 ? [[36, 104], [44, 101], [47, 126], [40, 140]] : [[27, 105], [34, 104], [36, 130], [28, 141]], s); line('#c8203a', 200 + s * 30, 122 + y, 200 + s * 46, 118 + y, 2); line('#c8203a', 200 + s * 32, 128 + y, 200 + s * 45, 126 + y, 1); line('#c8203a', 200 + s * 38, 128 + y, 200 + s * 36, 138 + y, 1); } // bare arms with red marks
    p(O, [[-29, 100], [29, 100], [25, 160], [-25, 160]]); p('#e6e2f0', [[-28, 100], [28, 100], [24, 160], [-24, 160]]); p('#ffffff', [[-27, 100], [-4, 100], [-6, 160], [-22, 160]]); p('#b9b2d0', [[16, 100], [28, 100], [24, 160], [15, 160]]);
    p('#eec4b4', [[-9, 88], [9, 88], [13, 100], [0, 122], [-13, 100]]); p('#fbe4d8', [[-9, 88], [3, 88], [2, 116], [-12, 100]]); b('#d09a8c', -7, 101, 6); b('#d09a8c', 2, 101, 6); b('#d09a8c', 0, 103, 1, 11); b('#c8203a', -2, 122, 5, 40); b('#7a1024', 2, 122, 1, 40);
    for (const s of [-1, 1]) { p(O, [[14, 99], [34, 86], [70, 42], [77, 54], [66, 92], [34, 122], [8, 134], [4, 124]], s); p(s < 0 ? '#ffffff' : '#e6e2f0', [[16, 100], [36, 87], [70, 46], [74, 55], [63, 91], [33, 119], [10, 131], [7, 124]], s); p(s < 0 ? '#dcd6ea' : '#b9b2d0', [[74, 56], [63, 91], [33, 119], [10, 131], [9, 127], [31, 113], [57, 87]], s); line('#c8203a', 200 + s * 17, 101 + y, 200 + s * 37, 88 + y, 2); line('#c8203a', 200 + s * 37, 88 + y, 200 + s * 70, 47 + y, 2); } // the collar, wide like wings
    for (const [X, Y] of [[-17, 108], [-11, 115], [17, 108], [11, 115]]) { b(O, X - 7, Y - 3, 14, 6); b('#ffffff', X - 6, Y - 2, 12, 4); b('#b9b2d0', X - 6, Y + 1, 12); b('#c8203a', X - 1, Y - 1, 3, 2); } // straps
    // head: one eye is behind his hair
    b('#d09a8c', -6, 80, 12, 10); b('#eec4b4', -6, 84, 9, 6);
    p(O, [[-13, 58], [13, 58], [13, 75], [6, 85], [0, 88], [-6, 85], [-13, 75]]); p('#fbe4d8', [[-12, 58], [12, 58], [12, 74], [5, 84], [0, 86], [-5, 84], [-12, 74]]); p('#eec4b4', [[7, 60], [12, 60], [12, 74], [5, 84], [1, 86], [6, 78]]);
    const shut = k < .1 && t % 5.3 < .13; b('#c9c2dc', 3, 65, 8); if (shut) b('#7a1024', 3, 71, 7); else { b(O, 2, 68, 9, 2); b('#fff', 3, 70, 7, 4); b('#7a1024', 5, 70, 4, 4); b('#ff2a4a', 5, 71, 3, 3); b('#fff', 5, 70, 1, 2); b('#d09a8c', 4, 74, 5); light(() => { glow('#ff2a4a', 206.5, 72 + y, 6 + 16 * k, .35 + .6 * k); }); }
    b('#d09a8c', 0, 77, 2); b('#a04a50', -3, 81, 7); b('#a04a50', 4, 80, 2); // a small smile
    const h = (c, l) => p(c, l); h(O, [[-16, 76], [-19, 62], [-15, 47], [-6, 39], [2, 35], [3, 39], [11, 41], [18, 50], [19, 63], [16, 75], [13, 64], [10, 58], [1, 66], [-3, 79], [-8, 82], [-11, 75], [-13, 82]]);
    h('#ffffff', [[-15, 74], [-17, 62], [-14, 48], [-5, 41], [1, 38], [2, 41], [10, 43], [16, 51], [17, 63], [15, 70], [12, 60], [9, 55], [0, 64], [-4, 77], [-8, 79], [-10, 71], [-13, 78]]);
    h('#dcd6ea', [[10, 43], [16, 51], [17, 63], [15, 70], [12, 59], [8, 51]]); line('#c9c2dc', 197, 46 + y, 192, 60 + y, 1); line('#c9c2dc', 201, 46 + y, 197, 66 + y, 1); line('#c9c2dc', 189, 52 + y, 187, 70 + y, 1); line('#c9c2dc', 205, 46 + y, 208, 53 + y, 1); line(O, 199, 39 + y, 195, 34 + y, 1); line('#fff', 200, 40 + y, 196, 35 + y, 1);
    for (const s of [-1, 1]) line('#c8203a', 200 + s * 15, 76 + y, 200 + s * 15, 86 + y, 1);
  }
  function apple(x, y) { disc('#3a0610', x, y, 8); disc('#b01c34', x, y, 7); disc('#e8364e', x - 2, y - 1, 5); r('#ffb0b8', x - 5, y - 4, 2, 3); r('#5a3a20', x, y - 10, 2, 4); r('#4a8a3a', x + 2, y - 10, 4, 2); }
  function arms(t, k) { for (const s of [-1, 1]) { const X = OX + s * (29 - 3 * k), Y = OY + 6 + Math.sin(t * 2 + s) * 1.5 - 5 * k; poly('#2a1220', [[X + s * 21, Y + 1], [X + s * 17, Y + 14], [X + s * 1, Y + 10], [X + s * 1, Y - 3]]); poly('#eec4b4', [[X + s * 20, Y + 2], [X + s * 16, Y + 12], [X + s * 2, Y + 8], [X + s * 2, Y - 2]]); line('#c8203a', X + s * 15, Y + 1, X + s * 13, Y + 11, 2); line('#c8203a', X + s * 11, Y, X + s * 9, Y + 9, 1); r('#ffffff', X + s * 5 - 1, Y - 2, 3, 11); r('#b9b2d0', X + s * 5 + 1, Y - 2, 1, 11); r('#fbe4d8', X - 4, Y - 1, 8, 8); range(4, i => r('#fbe4d8', X - 5 + i * 2.6, Y - 6 + (i === 0 || i === 3 ? 2 : 0), 2, 7)); r('#d09a8c', X - 4, Y + 6, 8, 1); } }
  const candles = [[104, 178, 15], [122, 190, 10], [89, 194, 19], [296, 178, 15], [278, 190, 10], [311, 194, 19]];
  // the seer: a hooded figure whose face stays in the dark, apart from the glowing eyes
  function seer(t, k) {
    const y = Math.sin(t * 1.5) * 1.2, row = (col, Y, w) => r(col, 200 - w, Y + y, w * 2, 1);
    for (let i = 0; i < 86; i++) { const w = 21 + 38 * (i / 86) ** .7 + (i > 30 ? 3 * Math.sin(i / 11) : 0), Y = 96 + i; row('#120a2a', Y, w + 1); row('#34206a', Y, w); r('#4c3190', 200 - w + 2, Y + y, w * .34, 1); r('#271650', 200 + w * .45, Y + y, w * .5, 1); if (i > 8) for (const s of [-1, 1]) r('#271650', 200 + s * w * .55, Y + y, 2, 1); }
    for (let i = 0; i < 62; i++) { const q = i / 62, w = i < 34 ? 25 * Math.sqrt(q * 1.82) : 25 - 3 * Math.sin((i - 34) / 9), Y = 47 + i; row('#120a2a', Y, w + 1); row('#4c3190', Y, w); r('#6a49b8', 200 - w + 1, Y + y, w * .3, 1); r('#34206a', 200 + w * .45, Y + y, w * .5, 1); }
    for (let i = 0; i < 40; i++) { const q = i / 40, w = 15 * Math.sin(Math.min(1, q * 1.7) * PI / 2) - (q > .75 ? (q - .75) * 22 : 0), Y = 63 + i; row('#e3a82c', Y, w + 2); row('#0c0620', Y, w); }
    const e = .55 + .45 * k + .12 * Math.sin(t * 3); light(() => { for (const s of [-1, 1]) { glow('#b98bff', 200 + s * 6, 81 + y, 9 + 12 * k, e); alpha(e); r('#f2e6ff', 200 + s * 6 - 2, 80 + y, 5, 2); r('#fff', 200 + s * 6 - 1, 80 + y, 2, 2); } });
    r('#8f5f14', 194, 55 + y, 13, 5); r('#ffe07a', 195, 56 + y, 11, 3); disc('#5a1fa8', 200, 57 + y, 2); r('#fff', 200, 56 + y, 1, 1); // third eye on the hood
    for (const s of [-1, 1]) { poly('#e3a82c', [[200, 108 + y], [200 + s * 23, 101 + y], [200 + s * 22, 105 + y], [200, 113 + y]]); range(4, i => r('#ffe07a', 200 + s * (6 + i * 5), 110 - i * 1.6 + y, 2, 2)); }
    star('#ffe07a', 200, 114 + y, 5, 0, 4, .35);
  }
  function table() {
    for (let i = 0; i < 52; i++) { const w = 40 + i * .35, Y = 160 + i; r('#1c0a2c', 200 - w - 1, Y, w * 2 + 2, 1); range(9, j => { const a = 200 - w + j * w * 2 / 9; r(['#8a2a5e', '#a63a6e', '#6e2050'][(j + (i > 6 ? 1 : 0)) % 3], a, Y, w * 2 / 9 + 1, 1); }); }
    r('#c4508a', 160, 158, 80, 3); r('#e3a82c', 158, 164, 84, 2); range(14, i => r('#e3a82c', 160 + i * 6, 166, 2, 3)); r('#1c0a2c', 142, 211, 116, 2);
    r('#8f5f14', 188, 153, 25, 6); r('#e3a82c', 190, 153, 21, 3); r('#fff0a0', 191, 153, 8, 1);
  }
  function desk() {
    for (let i = 0; i < 52; i++) { const w = 46 + i * .35, Y = 160 + i; r('#2a1220', 200 - w - 1, Y, w * 2 + 2, 1); range(9, j => r(['#ffffff', '#e6e2f0', '#c9c2dc'][(j + (i > 6 ? 1 : 0)) % 3], 200 - w + j * w * 2 / 9, Y, w * 2 / 9 + 1, 1)); }
    poly('#7a1024', [[186, 160], [214, 160], [217, 211], [183, 211]]); poly('#c8203a', [[188, 160], [212, 160], [214, 211], [186, 211]]); r('#ffffff', 154, 158, 92, 3); r('#c8203a', 152, 164, 96, 2); r('#2a1220', 136, 211, 128, 2); range(9, i => line('#c8203a', 156 + i * 11, 166, 160 + i * 11, 171, 1));
    r('#7a1024', 188, 153, 25, 6); r('#c8203a', 190, 153, 21, 3); r('#ff8a9a', 191, 153, 8, 1);
  }
  function hands(t, k) { for (const s of [-1, 1]) { const X = OX + s * (27 - 3 * k), Y = OY + 6 + Math.sin(t * 2 + s) * 1.5 - 5 * k; poly('#4c3190', [[X + s * 22, Y + 13], [X + s * 26, Y - 6], [X + s * 4, Y - 2], [X + s * 3, Y + 8]]); poly('#34206a', [[X + s * 22, Y + 13], [X + s * 25, Y + 5], [X + s * 3, Y + 6], [X + s * 3, Y + 9]]); poly('#e3a82c', [[X + s * 5, Y - 3], [X + s * 5, Y + 10], [X + s * 2, Y + 9], [X + s * 2, Y - 2]]); r('#e6c4b0', X - 4, Y - 1, 8, 8); range(4, i => r('#e6c4b0', X - 5 + i * 2.6, Y - 6 + (i === 0 || i === 3 ? 2 : 0), 2, 7)); r('#b88a88', X - 4, Y + 6, 8, 1); } }
  // ---------- the orb: one design for each act ----------
  const round = (n, draw) => { g.save(); g.beginPath(); g.arc(OX, OY, n, 0, 2 * PI); g.clip(); draw(); g.restore(); };
  const KEY = ['#######.', '#.....#.', '#.###.#.', '#.#.#.#.', '#.#...#.', '#.#####.'], SUITS = ['.#.#.##########.###...#..', '..#...###.#####.###...#..', '..#...###.#####..#...###.', '..#...###.##.##..#...###.'];
  let cogs;
  const orbs = {
    // Hoperia: a night above the capital, caught in crystal
    1(t) {
      disc('#1c0a3c', OX, OY, 18); round(17, () => {
        ['#241a66', '#32248a', '#4a35ad', '#6a4fce', '#8f70e0'].forEach((q, i) => r(q, OX - 18, OY - 18 + i * 6, 36, 7)); range(14, i => { alpha(.45 + .55 * Math.sin(t * 2.4 + i * 1.7)); r(i % 3 ? '#fff' : '#ffe9a8', OX - 16 + R(i, 5) * 32, OY - 17 + R(i, 6) * 19, 1, 1); }); alpha(1);
        disc('#fff3c8', OX + 8, OY - 9, 3); disc('#32248a', OX + 9.5, OY - 10, 2.4);
        const v = (t * .22) % 1; if (v < .3) line('#fff', OX - 14 + v * 90, OY - 14 + v * 34, OX - 18 + v * 90, OY - 15.5 + v * 34, 1); // a falling star
        for (const [x, w, h] of [[-13, 5, 9], [-7, 4, 15], [-2, 6, 20], [5, 4, 13], [10, 5, 8]]) { r('#1c0a3c', OX + x, OY + 13 - h, w, h + 6); range(4, i => r('#1c0a3c', OX + x + w / 2 - .5 - i / 2, OY + 9 - h + i, 1 + i, 1)); r('#ffe07a', OX + x + (w / 2 | 0), OY + 17 - h, 1, 2); }
        r('#1c0a3c', OX - 18, OY + 10, 36, 9); r('#ffe07a', OX - 9, OY + 12, 1, 1); r('#ffe07a', OX + 8, OY + 12, 1, 1);
      });
    },
    // Thal: gold, with the meander running around it, between two laurel branches
    2(t) {
      range(16, i => { const a = i * PI / 8 + t * .25, n = i % 2 ? 27 : 31; line(i % 2 ? '#c9861f' : '#ffe07a', OX + Math.cos(a) * 22, OY + Math.sin(a) * 22, OX + Math.cos(a) * n, OY + Math.sin(a) * n, 1); });
      disc('#3c2408', OX, OY, 18); disc('#a8701c', OX, OY, 17); disc('#dba032', OX - 1, OY - 2, 15); disc('#ffd766', OX - 3, OY - 5, 10);
      round(17, () => { r('#3c2408', OX - 18, OY - 5, 36, 12); r('#ffe9a0', OX - 18, OY - 5, 36, 1); r('#ffe9a0', OX - 18, OY + 6, 36, 1); const o = Math.floor(t * 5) % 8; for (let x = -24; x < 20; x += 8) KEY.forEach((l, y) => [...l].forEach((c, i) => { if (c === '#') r('#ffd05a', OX + x + i + o, OY - 2 + y, 1, 1); })); });
      for (const s of [-1, 1]) range(8, i => { const a = PI / 2 - s * (.35 + i * .3), X = OX + Math.cos(a) * 21, Y = OY + Math.sin(a) * 21; poly(i % 2 ? '#6fa84a' : '#4a8038', [[X, Y], [X + Math.cos(a - s * .9) * 7, Y + Math.sin(a - s * .9) * 7], [X + Math.cos(a - s * 1.7) * 4, Y + Math.sin(a - s * 1.7) * 4]]); });
    },
    // Joyworld: a striped sweet that spins, with the four suits around it
    3(t) {
      disc('#1a1216', OX, OY, 19); round(17, () => { r('#fff6ea', OX - 18, OY - 18, 36, 36); const c = 3.4, spin = t * 1.1; range(6, i => range(5, j => { const a = n => spin + i * PI / 3 + n * .3, p = (n, w) => [OX - 2 + Math.cos(a(n) + w) * n * c * 1.25, OY - 3 + Math.sin(a(n) + w) * n * c * 1.25]; poly(i % 2 ? '#d8263e' : '#c01c34', [p(j, 0), p(j + 1, 0), p(j + 1, PI / 6), p(j, PI / 6)]); })); alpha(.3); disc('#7a1024', OX + 7, OY + 9, 9); alpha(1); }); ring('#ffd05a', OX, OY, 18, 18, 1);
      range(4, i => { const a = i * PI / 2 - t * .7, X = OX + Math.cos(a) * 30, Y = OY - 1 + Math.sin(a) * 22; for (const [q, d] of [['#1a1216', 1], [i < 2 ? '#ff4a5e' : '#ffffff', 0]]) [...SUITS[i]].forEach((c, j) => { if (c === '#') r(q, X - 4 + (j % 5) * 1.6 - d, Y - 4 + (j / 5 | 0) * 1.6 - d, 2 + d * 2, 2 + d * 2); }); });
    },
    // Aeria: a sky behind glass, held by turning cogwheels
    4(t) {
      cogs ||= [root.Aeria.gear(27, 14, ['#22364c', '#6f88a3', '#a9bccf', '#dbe6f0', '#ffffff'], 0, 5), root.Aeria.gear(10, 8, ['#4a3520', '#a07a3c', '#cfa75a', '#f0d08a', '#fff3c8'])];
      const cog = (c, x, y, a) => spun(x, y, a, () => g.drawImage(c, -c.width / 2, -c.height / 2)); cog(cogs[1], OX + 28, OY - 21, -t * .9 + .2); cog(cogs[1], OX - 29, OY - 18, -t * .9); cog(cogs[0], OX, OY, t * .5);
      disc('#22364c', OX, OY, 19); ring('#eef4f9', OX, OY, 18, 18, 1); round(17, () => {
        ['#2f6fa8', '#4288c0', '#5aa2d6', '#7dbbe4', '#a9d6f0'].forEach((q, i) => r(q, OX - 18, OY - 18 + i * 7, 36, 8));
        range(4, i => { const X = OX - 30 + ((t * (3 + i) + i * 17) % 60), Y = OY - 8 + i * 6; for (const [q, d] of [['#b4cde2', 1.5], ['#ffffff', 0]]) { disc(q, X, Y + d, 3); disc(q, X + 4, Y - 2 + d, 4); disc(q, X + 8.5, Y + d, 3); } });
      });
      range(8, i => { const a = i * PI / 4 + t * .5; r('#22364c', OX + Math.cos(a) * 20.5 - 1, OY + Math.sin(a) * 20.5 - 1, 2, 2); });
    },
    // the distant past: a dial whose hands run backwards, sand below it and the hours falling out of their places
    5(t) {
      range(12, i => { const a = i * PI / 6 - t * .3, n = 25 + 3 * Math.sin(t * 1.6 + i * 2), X = OX + Math.cos(a) * n, Y = OY + Math.sin(a) * n; r('#5a3a1a', X - 1.5, Y - 1.5, i % 3 ? 3 : 5, i % 3 ? 3 : 5); r(i % 3 ? '#d9a441' : '#fff3d0', X - .5, Y - .5, i % 3 ? 2 : 3, i % 3 ? 2 : 3); });
      disc('#3c2410', OX, OY, 19); disc('#8f5f22', OX, OY, 18); disc('#d9a441', OX, OY, 17); disc('#f4e2b8', OX, OY, 15);
      round(15, () => { const s = 7 + 2 * Math.sin(t * .5); range(9, i => r(i % 2 ? '#d8a85a' : '#c8944a', OX - 16, OY + s + i + Math.sin(i + t) * .5, 32, 1)); range(16, i => r('#d8a85a', OX - 15 + i * 2, OY + s - 1 - Math.sin(i * .8 + t * .7) * 1.4, 2, 3)); range(7, i => { const u = (t * .5 + i / 7) % 1; alpha(1 - u); r('#c8944a', OX - 9 + R(i, 3) * 18, OY + s - u * 18, 1, 2); }); alpha(1); }); // the sand rises
      range(12, i => { const a = i * PI / 6; r(i % 3 ? '#a8874e' : '#5a3a1a', OX + Math.cos(a) * 12.5 - .5, OY + Math.sin(a) * 12.5 - .5, i % 3 ? 1 : 2, i % 3 ? 1 : 2); });
      for (const [n, v, w] of [[7, -.25, 3], [11, -1.5, 2]]) line('#3c2410', OX, OY, OX + Math.cos(t * v - 1) * n, OY + Math.sin(t * v - 1) * n, w); disc('#c8402e', OX, OY, 2);
    },
    // Aquaria: a piece of the sea with the city in it, bubbles all around, and something red at the bottom
    6(t) {
      range(9, i => { const u = (t * .16 + R(i, 4)) % 1, a = i * 2.4, X = OX + Math.cos(a) * 25 + Math.sin(t * 2 + i) * 2, Y = OY + 22 - u * 46; if (Math.hypot(X - OX, Y - OY) > 20) { alpha(bump(u)); ring('#bfeeff', X, Y, 1.5 + R(i, 5) * 2.5, 1.5 + R(i, 5) * 2.5, 1); } }); alpha(1);
      disc('#06182e', OX, OY, 19); round(18, () => {
        ['#4fc0e4', '#2f9ad0', '#2278b4', '#1a5a94', '#123f72', '#0c2850'].forEach((q, i) => r(q, OX - 18, OY - 18 + i * 6, 36, 7)); range(4, i => { alpha(.16); const X = OX - 14 + i * 9 + Math.sin(t * .6 + i) * 2; poly('#eaffff', [[X, OY - 18], [X + 4, OY - 18], [X - 4, OY + 12], [X - 10, OY + 12]]); }); alpha(1);
        for (const [x, w, h] of [[-12, 6, 8], [-5, 5, 14], [1, 7, 18], [9, 5, 11]]) { r('#ffe0c0', OX + x, OY + 13 - h, w, h + 4); r('#e8a08a', OX + x + w * .6, OY + 13 - h, w * .4, h + 4); disc('#ff9a8a', OX + x + w / 2, OY + 13 - h, w / 2); r('#fff6d0', OX + x + 1, OY + 16 - h, 1, 3); }
        r('#0a1c3c', OX - 18, OY + 12, 36, 8); const k = .6 + .4 * Math.sin(t * 3); alpha(k); disc('#ff3a50', OX - 1, OY + 15, 3); alpha(1); r('#ffd0d0', OX - 2, OY + 14, 1, 1); const f = (t * 7) % 52 - 26; range(3, i => { const X = OX + f - i * 5, Y = OY - 8 + (i % 2) * 3 + Math.sin(t * 3 + i); r('#ffd45a', X, Y, 3, 2); r('#ffd45a', X - 1, Y - 1, 1, 4); });
      });
      alpha(.75); r('#fff', OX - 11, OY - 12, 5, 2); r('#fff', OX - 13, OY - 9, 2, 4); alpha(1);
    },
    // everybody: a clear ball with a star in it, and the small worlds of the six acts on their way around it
    7(t) {
      const worlds = [['#6a4fce', '#c9a4ff'], ['#dba032', '#fff3c0'], ['#d8263e', '#ffffff'], ['#5aa2d6', '#eaf6ff'], ['#a8874e', '#f4e2b8'], ['#2278b4', '#bfeeff']].map((c, i) => { const a = t * .7 + i * PI / 3; return [c, OX + Math.cos(a) * 29, OY + Math.sin(a) * 11, Math.sin(a)]; });
      const world = ([[c, l], x, y, z]) => { const n = 4 + z; disc('#08201c', x, y, n + 1); disc(c, x, y, n); disc(l, x - 1, y - 1.5, n * .45); };
      ring('#3f8f7a', OX, OY, 29, 11, 1); worlds.filter(w => w[3] < 0).forEach(world);
      disc('#08201c', OX, OY, 19); round(18, () => {
        ['#0c3a38', '#125450', '#1c736a', '#2f9686', '#5fc4ac'].forEach((c, i) => r(c, OX - 18, OY - 18 + i * 7.4, 36, 8)); range(18, i => { alpha(.3 + .5 * Math.abs(Math.sin(t * 1.5 + i * 1.3))); r('#eafff8', OX - 16 + R(i, 7) * 32, OY - 16 + R(i, 8) * 32, 1, 1); }); alpha(1);
        star('#ffffff', OX, OY, 11 + Math.sin(t * 2), t * .3); star('#ffe9a8', OX, OY, 7, t * .3);
      });
      alpha(.7); r('#fff', OX - 11, OY - 12, 5, 2); r('#fff', OX - 13, OY - 9, 2, 4); alpha(1); worlds.filter(w => w[3] >= 0).forEach(world);
    },
    // the event Happy Holidays: a snow globe with a tree in it, and red and white sweets around it
    8(t) {
      range(8, i => { const a = i * PI / 4 + t * .5, X = OX + Math.cos(a) * 28, Y = OY + Math.sin(a) * 24; if (i % 2) { line('#2a1018', X - 3.5, Y, X + 3.5, Y, 3); line('#2a1018', X, Y - 3.5, X, Y + 3.5, 3); line('#f4fbff', X - 3, Y, X + 3, Y, 1); line('#f4fbff', X, Y - 3, X, Y + 3, 1); } else { disc('#2a1018', X, Y, 4); disc('#ffffff', X, Y, 3); range(3, j => { const b = t * 2 + j * PI * 2 / 3; poly('#e0304a', [[X, Y], [X + Math.cos(b) * 3, Y + Math.sin(b) * 3], [X + Math.cos(b + 1) * 3, Y + Math.sin(b + 1) * 3]]); }); } });
      disc('#1a1030', OX, OY, 19); round(18, () => {
        ['#141c4a', '#1f2f6e', '#2f4a96', '#5272bc', '#8aa8dc'].forEach((c, i) => r(c, OX - 18, OY - 18 + i * 6, 36, 7)); disc('#fff6dc', OX + 9, OY - 10, 3);
        disc('#dfeaf6', OX - 11, OY + 21, 14); disc('#ffffff', OX + 9, OY + 24, 15);
        r('#5a3420', OX - 3, OY + 7, 3, 5); [[9, 8], [7, 2], [5, -4]].forEach(([w, y]) => { poly('#1c5a3c', [[OX - 1.5 - w, OY + y], [OX - 1.5 + w, OY + y], [OX - 1.5, OY + y - 9]]); poly('#ffffff', [[OX - 1.5 - w, OY + y], [OX - 1.5 - w * .5, OY + y - 4], [OX - 1.5 - w * .1, OY + y - 1]]); });
        range(7, i => { alpha(.5 + .5 * Math.sin(t * 4 + i * 2)); r(['#ff5a6a', '#ffe07a', '#8fdcff'][i % 3], OX - 6 + (i * 5) % 9, OY - 4 + i * 1.7, 1.5, 1.5); }); alpha(1); star('#ffe07a', OX - 1.5, OY - 13, 4 + Math.sin(t * 3) * .5, 0);
        r('#7a2a30', OX + 7, OY + 5, 8, 6); poly('#ffffff', [[OX + 5, OY + 5], [OX + 17, OY + 5], [OX + 11, OY]]); r('#ffe07a', OX + 10, OY + 7, 2, 3);
        range(20, i => { const u = (t * (.14 + R(i, 3) * .1) + R(i, 4)) % 1; r('#ffffff', OX - 18 + R(i, 5) * 36 + Math.sin(t * 1.4 + i) * 2, OY - 18 + u * 37, 1 + i % 2 * .5, 1 + i % 2 * .5); });
      });
      alpha(.7); r('#fff', OX - 11, OY - 12, 5, 2); r('#fff', OX - 13, OY - 9, 2, 4); alpha(1);
    },
  };
  orbs[50] = orbs[7]; // the Everybody banner moved to key 50 so act 7 can use key 7
  function ball(t, k) {
    const q = out(at(since, 0, .45)), z = .55 + .45 * q + .12 * bump(at(since, .1, .5)), col = C.glow;
    light(() => { glow(col, OX, OY, 42 + 44 * k + 4 * Math.sin(t * 2.4) + 30 * (1 - q), .55 + .4 * k); }); g.save(); g.translate(OX, OY); g.scale(z, z); g.translate(-OX, -OY); orbs[act](t); alpha(1);
    r('#fff', OX - 10, OY - 11, 5, 2); r('#fff', OX - 12, OY - 9, 2, 4); alpha(.45); r(C.a, OX + 6, OY + 10, 5, 1); alpha(1); g.restore();
    if (k) light(() => { range(12, i => { const a = t * (.5 + k * 5) * (i % 2 ? 1 : -1) + i, d = 3 + R(i) * 11; alpha(k); r(i % 3 ? '#fff' : C.b, OX + Math.cos(a) * d, OY + Math.sin(a) * d * .8, 1 + i % 2, 1); }); alpha(k); disc('#fff', OX, OY, 15 * k); alpha(1); });
    if (since < .8) { wave(C.b, OX, OY, at(since, 0, .7), 70, 2); shards([C.b, '#fff', C.a], OX, OY, at(since, 0, .8), 18, 60, 2); alpha(1); }
  }
  // golden rings with signs of the stars, turning behind the seer
  function heavens(t, k) {
    const cx = 200, cy = 78, z = t * .12 + k * k * 5; light(() => glow('#6a3fb0', cx, cy, 120, .35 + .4 * k));
    range(3, i => { const rad = 60 + i * 15, a0 = z * (i % 2 ? -1 : 1) * (1 + i * .4); alpha(.55 + .45 * k); ring(i === 1 ? '#ffe9a8' : '#c9973a', cx, cy, rad, rad, 1); range(i === 1 ? 12 : 8, j => { const a = a0 + j * 2 * PI / (i === 1 ? 12 : 8), X = cx + Math.cos(a) * rad, Y = cy + Math.sin(a) * rad; if (i === 1) star('#ffe07a', X, Y, 4 + 2 * k, a, 4, .35); else if (j % 2) disc('#e3a82c', X, Y, 2); else r('#fff0a0', X - 1, Y - 1, 3, 3); }); }); alpha(1);
    // a constellation in the shape of an eye
    const pts = [[-46, 0], [-24, -15], [0, -20], [24, -15], [46, 0], [24, 13], [0, 17], [-24, 13]]; alpha(.25 + .6 * k); pts.forEach((p, i) => { const q = pts[(i + 1) % 8]; line('#c9a4ff', cx + p[0] * 2.6, cy - 34 + p[1] * 1.6, cx + q[0] * 2.6, cy - 34 + q[1] * 1.6, 1); }); alpha(1); pts.forEach((p, i) => spark(i % 2 ? '#fff' : '#ffe9a8', cx + p[0] * 2.6, cy - 34 + p[1] * 1.6, 2 + Math.round(1.4 * Math.abs(Math.sin(t * 1.3 + i)) + k)));
  }
  function room(t, k) {
    g.drawImage(still[view], 0, 0); if (extra[view]) return extra[view].room(t, k);
    if (view === 'true') { crown(t, k); stars(t, k); self(t, k); desk(); ball(t, k); arms(t, k); apple(268, 116 + 3 * Math.sin(t * 1.3));
      light(() => range(22, i => { const v = (t * (.06 + R(i) * .05) + R(i, 1)) % 1; alpha(.7 * Math.sin(v * PI)); r(i % 2 ? '#ff9ade' : '#fff', R(i, 2) * 400 + Math.sin(t + i) * 8, 205 - v * 170, 1 + i % 2, 1 + i % 2); })); return; }
    heavens(t, k); seer(t, k);
    candles.forEach(([x, y, h], i) => { r('#1c0a2c', x - 3, y - 1, 8, 3); r('#e8dcc8', x - 2, y - h, 5, h); r('#fff', x - 2, y - h, 1, h); flame(x + .5, y - h - 1, 5, 8 + 4 * k + 2 * Math.sin(t * 9 + i), t, i, k > .5 ? ['#a855ff', '#d9b8ff', '#fff'] : ['#e8702a', '#ffc04c', '#fff6c0']); light(() => glow(k > .5 ? '#a855ff' : '#ff9a3c', x, y - h - 4, 24, .4)); });
    table(); ball(t, k); hands(t, k);
    light(() => range(22, i => { const v = (t * (.06 + R(i) * .05) + R(i, 1)) % 1; alpha(.7 * Math.sin(v * PI)); r(i % 2 ? '#d9b8ff' : '#ffe9a8', R(i, 2) * 400 + Math.sin(t + i) * 8, 205 - v * 170, 1 + i % 2, 1 + i % 2); }));
  }
  function tunnel(t, col = C.a, fast = 1) { r(C.back, 0, 0, 400, 225); light(() => { glow(col, 200, 112, 190, .45); range(90, i => { const v = (t * fast * (.5 + R(i) * .6) + R(i, 1)) % 1, a = R(i, 2) * 2 * PI, d = 20 + 240 * v * v; alpha(v); line(i % 3 ? '#fff' : col, 200 + Math.cos(a) * d, 112 + Math.sin(a) * d, 200 + Math.cos(a) * (d + 22 * v * fast), 112 + Math.sin(a) * (d + 22 * v * fast), v > .7 ? 2 : 1); }); }); }
  function big(pic, x, y, z) { g.imageSmoothingEnabled = false; g.drawImage(pic, Math.round(x - pic.width * z / 2), Math.round(y - pic.height * z), Math.round(pic.width * z), Math.round(pic.height * z)); }
  // which silhouette is seen at time t: they change fast at first, then slower and slower
  const flips = (() => { const l = []; let t = T.rush, d = .055; while (t < T.hold) { l.push(t); t += d; d *= 1.13; } return l; })();

  function eye(t, f) {
    tunnel(t, C.glow, 1.2); const open = out(at(t, T.eye, T.rush)), wide = out(at(t, T.rush - .2, T.rush + .5)), end = into(at(t, T.hold + .25, T.show)), W = 176, H = 92 * open, P = 24 + 52 * wide + 240 * end;
    const lid = x => H * (1 - (x / W) ** 2);
    alpha(1); for (let x = -W; x <= W; x += 2) { const h = lid(x); r(C.lid, 200 + x, 112 - h - 5, 2, h * 2 + 9); r(C.rim, 200 + x, 112 - h - 2, 2, h * 2 + 4); }
    range(13, i => { const x = (i - 6) * 25, h = lid(x), n = (13 - Math.abs(i - 6)) * open; line(C.lid, 200 + x, 112 - h - 4, 200 + x * 1.13, 112 - h - 5 - n, 2); });
    g.save(); g.beginPath(); for (let x = -W; x <= W; x += 4) g.lineTo(200 + x, 112 - lid(x)); for (let x = W; x >= -W; x -= 4) g.lineTo(200 + x, 112 + lid(x)); g.clip();
    r(C.white, 0, 0, 400, 225); range(16, i => { const s = i % 2 ? 1 : -1; line(C.vein, 200 + s * 176, 112 + (i - 8) * 6, 200 + s * (112 + R(i) * 20), 112 + (i - 8) * 4 + Math.sin(i) * 6, 1); });
    disc(C.iris[0], 200, 112, 92); disc(C.iris[1], 200, 112, 89); disc(C.iris[2], 200, 112, 82); range(56, i => { const a = i * PI / 28 + t * .4; line(C.ray[i % 3], 200 + Math.cos(a) * 40, 112 + Math.sin(a) * 40, 200 + Math.cos(a) * (72 + R(i) * 14), 112 + Math.sin(a) * (72 + R(i) * 14), 2); });
    disc(C.pupil, 200, 112, P + 2); disc(C.back, 200, 112, P); g.restore();
    if (t > T.rush && t < T.show) {
      const n = flips.filter(x => x <= t).length - 1, last = n >= flips.length - 1, k = last ? f.k : f.others[(n * 7 + 3) % f.others.length], age = t - flips[Math.max(0, n)], z = last ? 2 + into(at(t, T.hold + .25, T.show)) * 1.4 : 2;
      light(() => glow(f.hex(k), 200, 118, 88, .75)); alpha(1); big(f.flat(k, last ? '#ffffff' : f.hex(k)), 200 + (age < .04 ? 5 : 0), 168 + (z - 2) * 30, z); if (last) { alpha(1 - at(t, flips.at(-1), flips.at(-1) + .3)); ring('#fff', 200, 112, 60 + 200 * (t - flips.at(-1)), 60 + 200 * (t - flips.at(-1)), 3); alpha(1); }
    }
    if (t > T.hold) range(9, i => { const q = at(t, T.hold + .1 + i * .035, T.show), a = i * 2.4 + 1; if (q) line('#fff', 200, 112, 200 + Math.cos(a) * 250 * q, 112 + Math.sin(a) * 250 * q, 1 + (q * 3 | 0)); }); // cracks of light
    flash(at(t, T.eye - .1, T.eye + .35), '#fff', 1); alpha(at(t, T.hold + .3, T.show)); r('#fff', 0, 0, 400, 225); alpha(1);
  }
  // small things in the air, by element
  const airs = {
    thunder: (x, y, i, v, t, c) => { const s = i % 2 ? 1 : -1; if ((t * 3 + i * .37) % 1 > .35) return; line(c, x, y - 9, x + 4 * s, y - 2, 3); line(c, x + 4 * s, y - 2, x - 2 * s, y + 1, 3); line(c, x - 2 * s, y + 1, x + 3 * s, y + 10, 3); line('#fff', x, y - 9, x + 4 * s, y - 2, 1); line('#fff', x + 4 * s, y - 2, x - 2 * s, y + 1, 1); line('#fff', x - 2 * s, y + 1, x + 3 * s, y + 10, 1); },
    physical: (x, y, i, v, t, c) => spark(i % 2 ? c : '#fff', x, y, 2 + i % 3), fire: (x, y, i, v, t) => flame(x, y, 6 * (1 - v) + 2, 12 * (1 - v) + 3, t, i, K.FIRE), wind: (x, y, i, v, t, c) => leaf(x + Math.sin(t * 2 + i) * 14, y, t * 3 + i, i % 2 ? c : '#8fdc5a'),
    ice: (x, y, i, v, t, c) => { line(i % 2 ? '#eaffff' : c, x - 3, y - 3, x + 3, y + 3); line(i % 2 ? '#eaffff' : c, x + 3, y - 3, x - 3, y + 3); spark('#fff', x, y, 3); }, light: (x, y, i, v, t) => i % 2 ? feather(x + Math.sin(t * 2 + i) * 9, y, Math.sin(t * 2 + i)) : star('#ffe98a', x, y, 4, t + i, 4, .3),
    spectral: (x, y, i, v, t, c) => { disc(i % 2 ? c : '#e6d4ff', x + Math.sin(t * 3 + i) * 8, y, 3); r(i % 2 ? c : '#e6d4ff', x + Math.sin(t * 3 + i) * 8 - 2, y, 4, 7); }, void: (x, y, i, v, t, c) => { disc('#1c0a1c', x, y, 4); ring(i % 2 ? c : '#ff6bd0', x, y, 4, 4, 1); },
  };
  function reveal(t, f) {
    const q = t - (f.gem ? GEM.show : T.show), c = f.hex(f.k), el = f.element, x = f.x, y = 203, s = out(at(q, 0, .5));
    r(C.room, 0, 0, 400, 225); alpha(.5); r(c, 0, 0, 400, 225); alpha(1);
    if (extra[view]) extra[view].halo(t, x, s, c, q); else { range(16, i => { const a = i * PI / 8 + t * .16, w = .11 + .035 * (i % 2); alpha(i % 2 ? .34 : .2); poly(i % 2 ? c : '#fff', [[x, 118], [x + Math.cos(a - w) * 420 * s, 118 + Math.sin(a - w) * 420 * s], [x + Math.cos(a + w) * 420 * s, 118 + Math.sin(a + w) * 420 * s]]); });
    light(() => { glow('#fff', x, 118, 120, .5); glow(c, x, 118, 170 + 6 * Math.sin(t * 2), .8); }); alpha(.7); ring('#fff', x, 118, 96 * s, 96 * s, 1); ring(c, x, 118, 103 * s, 103 * s, 3); range(12, i => { const a = i * PI / 6 - t * .3; star(i % 3 ? '#ffe9a8' : '#fff', x + Math.cos(a) * 103 * s, 118 + Math.sin(a) * 103 * s, 5, a, 4, .35); }); alpha(1); }
    const some = front => range(26, i => { if ((i % 3 === 0) !== front) return; const v = (q * (.14 + R(i) * .12) + R(i, 1)) % 1, down = el === 'ice' || el === 'wind' || el === 'light'; alpha(Math.sin(v * PI) * s); airs[el](R(i, 2) * 400, down ? v * 225 : 225 - v * 225, i, v, t, c); alpha(1); });
    some(false); alpha(.55); g.fillStyle = C.room; g.beginPath(); g.ellipse(x, y, 62, 9, 0, 0, 7); g.fill(); alpha(1);
    const pic = f.art(f.k), flat = f.flat(f.k, '#ffffff'), z = 3, full = at(q, .3, .95), h = pic.height * z, top = Math.round(y - h), cut = y - Math.round(h * full), hop = full < 1 ? 0 : Math.round(Math.sin(t * 2.6) * (f.gem ? 3 : 1) - (f.gem ? 3 : 0));
    if (full < 1) { for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3]]) { alpha(.6); big(f.flat(f.k, c), x + dx, y + dy, z); } alpha(1); big(flat, x, y, z); }
    g.save(); g.beginPath(); g.rect(0, full < 1 ? cut : 0, 400, 225); g.clip(); big(pic, x, y + hop, z); g.restore();
    if (full > 0 && full < 1) light(() => { glow(c, x, cut, 80, .8); alpha(1); r('#fff', x - 80, cut - 1, 160, 2); });
    some(true); range(3, i => wave([c, '#fff', C.b][i], x, y, at(q, .05 + i * .12, .9 + i * .14), 230 - i * 40, 4)); shards([c, '#fff', C.b], x, 118, at(q, 0, 1.3), 90, 260, 4, 40); flash(at(q, -.01, .5), '#fff', 1);
  }
  function sight(t, f) {
    if (t >= (f.gem ? GEM.show : T.show)) return reveal(t, f); if (t >= T.eye) return (extra[view]?.eye || eye)(t, f);
    const k = into(at(t, T.ticket, T.zoom)) * .75 + .25 * at(t, T.ticket, T.ticket + .2), z = 1 + 11 * into(at(t, T.zoom, T.eye)); // everything grows around the ball
    g.save(); g.translate(OX, OY); g.scale(z, z); g.translate(-OX, -OY); if (t > T.ticket && t < T.zoom) g.translate(Math.round(Math.sin(t * 60) * k * 1.6), Math.round(Math.cos(t * 47) * k * 1.2));
    alpha(1); room(t + 40, k); if (k > 0) { alpha(.45 * k); r(C.back, 0, 0, 400, 225); alpha(1); ball(t, k); }
    if (t > T.ticket && extra[view]) extra[view].pull(t, k); else if (t > T.ticket) light(() => { // stars are pulled in
      range(60, i => { const v = (at(t, T.ticket, T.eye) * 2.4 + R(i)) % 1, a = R(i, 1) * 2 * PI + v * 3.4, d = 230 * (1 - v); alpha(v * k + .15); const X = OX + Math.cos(a) * d, Y = OY + Math.sin(a) * d * .8; line(['#fff', C.b, C.a][i % 3], X, Y, X + Math.cos(a + .5) * 9 * (1 - v), Y + Math.sin(a + .5) * 8 * (1 - v), i % 4 ? 1 : 2); });
      range(4, i => { const v = (t * 1.6 + i / 4) % 1; alpha((1 - v) * k); ring(i % 2 ? C.b : C.a, OX, OY, 20 + 90 * v, 20 + 90 * v, 1); }); });
    g.restore(); alpha(1);
    if (t < T.ticket) { const q = at(t, 0, T.ticket), X = OX + 70 * Math.sin(q * PI) * (1 - q), Y = mix(236, OY, out(q)); range(9, i => { alpha(1 - i / 9); spark(i % 2 ? '#fff' : C.b, X + (R(i) - .5) * 16, Y + 6 + i * 6 * (1 - q), 2); }); alpha(1); ticket(X, Y, 1.8 - 1.3 * into(q), q * 9, Math.cos(q * 14)); }
    range(2, i => wave(i ? '#fff' : C.b, OX, OY + 6, at(t, T.ticket - .02 + i * .1, T.ticket + .6 + i * .1), 150 - 50 * i, 3)); shards([C.b, '#fff', C.a], OX, OY, at(t, T.ticket, T.ticket + .7), 26, 80, 2);
    const cut = f.gem ? GEM.show : T.eye; alpha(at(t, cut - .2, cut)); r('#fff', 0, 0, 400, 225); alpha(1);
  }
  // ---------- power gems: one cut for each element ----------
  const wheel = (n, near = 1, a0 = 0) => range2(n, i => { const a = a0 + i * 2 * PI / n, d = i % 2 ? near : 1; return [Math.sin(a) * d, -Math.cos(a) * d]; }), range2 = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const CUTS = {
    physical: [[-.5, -.95], [.5, -.95], [.9, -.55], [.9, .55], [.5, .95], [-.5, .95], [-.9, .55], [-.9, -.55]], fire: [[0, -1], [.5, -.25], [.78, .3], [.5, .85], [0, 1], [-.5, .85], [-.78, .3], [-.5, -.25]],
    ice: [[0, -1], [.62, -.6], [.62, .6], [0, 1], [-.62, .6], [-.62, -.6]], light: wheel(16, .74), wind: [[.85, -.9], [.8, .1], [.3, .7], [-.85, .9], [-.8, -.1], [-.3, -.7]],
    spectral: [[-.45, -.95], [.45, -.95], [.85, -.4], [0, 1], [-.85, -.4]], void: wheel(12),
  };
  const mixed = (a, b, q) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - q) + parseInt(b.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  // one gem, n pixels from its middle to its edge
  function stone(el, col, n) {
    const c = Art.canvas(2 * n + 3, 2 * n + 3), q = c.getContext('2d'), P = CUTS[el], m = n + 1;
    const facet = (x, y) => { let hit = -1; P.forEach((a, i) => { const b = P[(i + 1) % P.length], d = a[0] * b[1] - a[1] * b[0], u = (x * b[1] - y * b[0]) / d, v = (a[0] * y - a[1] * x) / d; if (u >= -1e-9 && v >= -1e-9 && u + v <= 1) hit = i; }); return hit; }; // which triangle between the middle and an edge
    const inside = (x, y) => facet((x - m) / n, (y - m) / n) >= 0, dark = mixed(col, '#1c0a2c', .78);
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = facet((x - m) / n, (y - m) / n); if (i < 0) { if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) { q.fillStyle = dark; q.fillRect(x, y, 1, 1); } continue; }
      const a = P[i], b = P[(i + 1) % P.length], ex = a[0] + b[0], ey = a[1] + b[1], lit = -(ex * .55 + ey * .83) / Math.hypot(ex, ey), top = facet((x - m) / n / .52, (y - m) / n / .52) >= 0;
      q.fillStyle = top ? el === 'void' ? mixed(col, '#1c0a2c', .72) : mixed(col, '#ffffff', x + y < 2 * m ? .5 : .28) : lit > 0 ? mixed(col, '#ffffff', lit * .45) : mixed(col, '#1c0a2c', -lit * .55); q.fillRect(x, y, 1, 1);
    }
    q.fillStyle = '#ffffff'; const s = Math.max(1, Math.round(n / 7)); q.fillRect(m - Math.round(n * .3), m - Math.round(n * .36), s * 2, s); q.fillRect(m - Math.round(n * .3), m - Math.round(n * .36), s, s * 2); return c;
  }
  // a red shard: a splinter of something that was round once
  const shard = (z = 1) => { const c = Art.canvas(16 * z, 18 * z), q = c.getContext('2d'); ['......kk........', '.....kwrk.......', '.....kwrrk......', '....kwrrrk......', '....kwrrdk..kk..', '...kwrrrdk.kwrk.', '...kwrrrddkkwrk.', '..kwrrrrddkkrdk.', '..kwrrrrddkrrdk.', '..kprrrrddkrdk..', '...kprrrddkrdk..', '...kprrrddkdk...', '....kprrddkk....', '....kprrddk.....', '.....kprdk......', '.....kprdk......', '......kdk.......', '.......k........'].forEach((l, y) => [...l].forEach((p, x) => { if (p === '.') return; q.fillStyle = { k: '#2a0410', w: '#ffd0d4', p: '#ff7a88', r: '#e0283f', d: '#8f1028' }[p]; q.fillRect(x * z, y * z, z, z); })); return c; };
  // the five that a sight gives, in a heap
  const heaps = {}, heap = (el, col) => heaps[el] ||= (() => { const c = Art.canvas(58, 50), q = c.getContext('2d'); for (const [x, y, n] of [[9, 30, 8], [48, 30, 8], [19, 38, 9], [39, 38, 9], [29, 18, 16]]) q.drawImage(stone(el, col, n), x - n - 1, y - n - 1); return c; })();
  const show = { dur: Infinity, draw: (t, f) => f ? sight(t, f) : room(t, 0) };
  // t: seconds; f: null for the waiting room, otherwise what the sight shows:
  // k (character, or anything if gem is set), gem (true: power gems instead of a character), element, x (where they stand), others (who rushes by), and art(k), flat(k, colour), hex(k)
  // scene, cutAt and show: the scene of seer-cuts.js that plays from cutAt until the character is shown at show, see `timing`
  // look: cloak, true or ace, see the top
  // banner: the act whose orb is shown, fresh: seconds since it was picked
  const drawn = draw => { const c = Art.canvas(400, 225), old = g; Moves.paint(g = c.getContext('2d'), { t: 0, E: null, move: { dur: 1, draw } }, 'draw'); g = old; return c; }; // something that never moves
  const timing = (scene, open = null) => { const cutAt = open ? root.SeerCuts.DUR[open] : flips.at(-1) - .01, show = scene ? cutAt + root.SeerCuts.DUR[scene] : T.show; return { scene, open, cutAt: scene ? cutAt : Infinity, show, end: show + T.end - T.show }; }; // the scene takes the place of the last silhouette. open: an opening of seer-cuts4.js takes the place of everything before the scene
  const paint = (ctx, t, f = null, look = 'cloak', banner = 1, fresh = 9) => {
    if (f?.open && t < f.cutAt) return root.SeerCuts.draw(ctx, f, Math.max(0, t), f.open);
    if (f?.scene && t >= f.cutAt) { if (t < f.show) return root.SeerCuts.draw(ctx, f, t - f.cutAt); t += T.show - f.show; }
    view = look; act = banner; since = fresh; C = colours(view, act); still[view] ||= extra[view] ? drawn(extra[view].still) : view === 'true' ? hall() : chamber(); g = ctx; Moves.paint(ctx, { t, E: f, move: show }, 'draw');
  };
  // the orb alone, for the list of banners
  const orb = banner => { const c = Art.canvas(72, 66), o = [g, act, C, since]; g = c.getContext('2d'); g.imageSmoothingEnabled = false; act = banner; C = colours('cloak', act); since = 9; Moves.paint(g, { t: 0, E: null, move: { dur: 1, draw: () => { g.save(); g.translate(36 - OX, 34 - OY); orbs[act](2); r('#fff', OX - 10, OY - 11, 5, 2); r('#fff', OX - 12, OY - 9, 2, 4); g.restore(); } } }, 'draw'); [g, act, C, since] = o; return c; };
  const pass = (c = Art.canvas(54, 34)) => { const o = g; g = c.getContext('2d'); g.imageSmoothingEnabled = false; Moves.paint(g, { t: 0, E: null, move: { dur: 1, draw: () => ticket(27, 17, 2) } }, 'draw'); g = o; return c; };
  // a holiday ticket: red, with holes at both ends and a snowflake
  const gladPass = () => { const c = Art.canvas(54, 34), p = c.getContext('2d'), b = (q, x, y, w, h) => { p.fillStyle = q; p.fillRect(x, y, w, h); }; b('#3a0c18', 3, 4, 48, 26); b('#c02a3c', 5, 6, 44, 22); b('#e84a58', 5, 6, 44, 5); b('#fff4e2', 7, 8, 40, 1); b('#fff4e2', 7, 25, 40, 1); b('#fff4e2', 7, 8, 1, 18); b('#fff4e2', 46, 8, 1, 18); for (const x of [3, 47]) p.clearRect(x === 3 ? 1 : 49, 14, 4, 6); b('#2c8a5a', 9, 14, 6, 6); b('#2c8a5a', 39, 14, 6, 6); b('#ffe07a', 11, 16, 2, 2); b('#ffe07a', 41, 16, 2, 2);
    b('#fff', 26, 10, 2, 14); b('#fff', 20, 16, 14, 2); for (let i = 1; i < 6; i++) for (const [x, y] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) b('#cfeaff', 26.5 + x * i | 0, 16.5 + y * i | 0, 1, 1); for (const [x, y] of [[24, 11], [28, 11], [24, 21], [28, 21], [21, 14], [21, 18], [31, 14], [31, 18]]) b('#fff', x, y, 1, 1); return c; };
  root.Seer = { gladPass, paint, stone, heap, GEM, shard, timing, orb, pass, T, flips, extra, kit: { OX, OY, T, flips, ball, big, ctx: () => g } };
})(globalThis);
