// The Aeria look: pixel gears and clouds. skin() paints them once and hands them to style.css (.aeria) as CSS variables,
// home() draws the home screen: a city of silver floating above the clouds.
(function (root) {
  const make = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
  const random = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const STEEL = ['#2b4059', '#6f88a3', '#a9bccf', '#dbe6f0', '#ffffff'], SLATE = ['#1f3147', '#4a6480', '#6c87a3', '#93abc2', '#c4d4e2'], BRASS = ['#4a3520', '#a07a3c', '#cfa75a', '#f0d08a', '#fff3c8'];

  // a cogwheel, worked out pixel by pixel. R outer radius, n teeth, holes: number of round openings, bite: depth of the teeth
  function gear(R, n, [line, dark, mid, lit, shine], holes = 0, bite = Math.max(2, R * .17), turn = 0) {
    const S = R * 2 + 2, [c, g] = make(S, S), m = S / 2, body = R - bite;
    const solid = (x, y) => {
      const dx = x + .5 - m, dy = y + .5 - m, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + turn; if (d > R || d < R * .17) return 0;
      if (d > body) return Math.cos(a * n) > -.1 + (d - body) / bite * .35 ? 1 : 0;
      if (holes) { const q = Math.round(a / (Math.PI * 2 / holes)) * Math.PI * 2 / holes - turn; if (Math.hypot(dx - Math.cos(q) * body * .57, dy - Math.sin(q) * body * .57) < body * Math.min(.25, 1.1 / holes)) return 0; }
      return 1;
    };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (!solid(x, y)) continue;
      const d = Math.hypot(x + .5 - m, y + .5 - m), edge = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
      g.fillStyle = edge ? line : d > body - 1 ? mid : d > body - 3 ? lit : !solid(x - 2, y - 2) ? shine : !solid(x + 2, y + 2) ? dark : d < R * .34 ? lit : mid; g.fillRect(x, y, 1, 1);
    }
    return c;
  }
  // a cloud with a flat bottom, w wide and about h high; wrap: also drawn at the other edge, so that the picture can repeat
  function cloud(g, R, x, y, w, h, [shade, body, lit], wrap = 0) {
    const l = []; for (let i = 0; i < w; i += h * .42) { const k = Math.sin((i + h * .3) / w * Math.PI); l.push([i, h * (.22 + .4 * k * (.7 + R() * .5))]); }
    for (const o of wrap ? [0, -wrap, wrap] : [0]) for (const [col, up, cut] of [[shade, 0, 0], [body, Math.max(1, h * .1), h * .12], [lit, h * .24, h * .34]]) {
      g.fillStyle = col; for (const [i, r] of l) for (let q = -Math.ceil(r); q <= r; q++) { const yy = Math.round(y - r * .55 + q - up); if (yy > y - cut) continue; const k = Math.sqrt(Math.max(0, r * r - q * q)) * (col === lit ? .72 : 1); g.fillRect(Math.round(x + o + i - k - (col === lit ? r * .15 : 0)), yy, Math.round(k * 2), 1); }
    }
  }
  function tile(seed, W, H, n, h, cols) { const [c, g] = make(W, H), R = random(seed); for (let i = 0; i < n; i++) cloud(g, R, i * W / n + R() * 30, H * ((i * .618 + .3) % 1) * .82 + h, h * (2 + R() * 2.4), h * (.7 + R() * .5), cols, W); return c; }
  // a bank of clouds along the bottom of a card
  function bank(seed, W, H, cols) { const [c, g] = make(W, H), R = random(seed); for (let i = 0; i < 7; i++) cloud(g, R, i * W / 7, H + 3, W / 5, H * (.6 + R() * .5), cols, W); return c; }
  const url = c => `url(${c.toDataURL()})`;
  let worn = false;
  function skin() {
    if (worn) return; worn = true; const s = document.documentElement.style, set = (k, c) => s.setProperty('--' + k, url(c));
    set('far', tile(7, 480, 270, 7, 20, ['#b4c8dc', '#c9d9e8', '#d9e5f0'])); set('near', tile(29, 640, 270, 4, 34, ['#bccfe1', '#e2ecf5', '#f8fbfe'])); set('puffs', bank(5, 160, 16, ['#a9bfd5', '#dfe9f3', '#ffffff']));
    set('cog', gear(46, 14, STEEL, 6)); set('wheel', gear(125, 26, STEEL, 0, 10)); set('cog2', gear(31, 10, SLATE, 4)); set('cog3', gear(20, 8, BRASS, 0)); set('teeth', gear(24, 10, ['#fff', '#fff', '#fff', '#fff', '#fff'], 0, 4)); set('nut', gear(8, 6, ['#fff', '#fff', '#fff', '#fff', '#fff'], 0, 2));
  }

  // ---------- home screen, 400 x 225 ----------
  let back, parts;
  function prepare() {
    const [c, g] = make(400, 225), R = random(41), r = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const sky = ['#5f86b3', '#7599c1', '#8dadcf', '#a7c1dc', '#c0d4e7', '#d7e4f0', '#e9f1f7']; sky.forEach((q, i) => { r(q, 0, i * 26, 400, 50); if (i) for (let x = 0; x < 400; x += 2) { r(sky[i - 1], x, i * 26, 1, 1); r(sky[i - 1], x + 1, i * 26 + 1, 1, 1); } });
    g.globalAlpha = .5; for (const [n, q] of [[30, '#c9dcee'], [23, '#e4eff8'], [16, '#ffffff']]) { g.fillStyle = q; for (let i = -n; i <= n; i++) { const k = Math.sqrt(n * n - i * i); g.fillRect(Math.round(200 - k), 50 + i, Math.round(k * 2), 1); } } g.globalAlpha = 1;
    // a great wheel stands behind the city, faint in the haze
    g.globalAlpha = .3; g.drawImage(gear(74, 24, ['#6d8cad', '#7f9dbc', '#8fabc7', '#9db7d0', '#b3c9dd'], 8, 7), 125, -24); g.globalAlpha = 1;
    // an island of rock and plates with silver towers on it: x, y is the middle of its ground
    const island = (x, y, w, towers) => {
      for (let i = 0; i < w * .42; i++) { const k = w / 2 * Math.pow(1 - i / (w * .42), .75) + Math.sin(i * 1.7) * 2; r(i % 5 === 4 ? '#4f6a87' : '#6a86a3', x - k, y + i, k * 2, 1); r('#8ba4bd', x - k, y + i, k * .5, 1); r('#48617c', x + k * .6, y + i, k * .4, 1); }
      r('#2f4660', x - w / 2 - 2, y + 4, w + 4, 1); r('#a9bccf', x - w / 2 - 2, y - 1, w + 4, 5); r('#eef4f9', x - w / 2 - 2, y - 1, w + 4, 1); for (let i = 3; i < w; i += 7) r('#5d7690', x - w / 2 + i, y + 1, 1, 1);
      for (const [dx, tw, th, top] of towers) {
        const X = x + dx, Y = y - th; r('#2f4660', X - 1, Y, tw + 2, th - 1); r('#b4c5d6', X, Y, tw, th - 1); r('#e6eef5', X, Y, tw * .35, th - 1); r('#8299b2', X + tw - 2, Y, 2, th - 1);
        for (let q = Y + 5; q < y - 6; q += 8) { r('#8299b2', X, q + 5, tw, 1); if (tw > 7) r(R() > .35 ? '#4fc6e8' : '#3b5570', X + tw / 2 - 1, q, 2, 3); }
        if (top === 'dome') for (let i = 0; i < tw * .6; i++) { const k = Math.sqrt(1 - (i / (tw * .6)) ** 2) * (tw / 2 + 1); r('#4a7099', X + tw / 2 - k, Y - i, k * 2, 1); r('#8fb4d6', X + tw / 2 - k + 1, Y - i, k * .6, 1); }
        else if (top === 'spire') for (let i = 0; i < tw * 1.8; i++) { const k = (1 - i / (tw * 1.8)) * (tw / 2 + 1); r('#4a7099', X + tw / 2 - k, Y - i, k * 2, 1); r('#8fb4d6', X + tw / 2 - k, Y - i, k * .7, 1); }
        else { r('#2f4660', X - 2, Y - 2, tw + 4, 3); r('#dbe6f0', X - 2, Y - 2, tw + 4, 1); }
      }
    };
    const far = [['#b5cade', '#cddcea', '#dfe9f2'], ['#a8c0d7', '#d5e2ee', '#f1f6fa']];
    for (let i = 0; i < 6; i++) cloud(g, R, i * 76 - 20, 118 + (i % 2) * 7, 84, 22, far[0]);
    island(66, 104, 84, [[-34, 9, 26, 'spire'], [-22, 13, 44, 'dome'], [-6, 10, 62, 'spire'], [7, 15, 34, 'flat'], [25, 9, 22, 'dome']]);
    island(334, 96, 92, [[-40, 10, 24, 'dome'], [-27, 9, 50, 'spire'], [-15, 18, 36, 'dome'], [6, 11, 68, 'spire'], [20, 9, 40, 'flat'], [32, 8, 20, 'dome']]);
    island(262, 58, 26, [[-9, 6, 16, 'spire'], [0, 7, 9, 'dome']]); island(140, 66, 22, [[-6, 7, 14, 'dome'], [3, 5, 8, 'flat']]);
    for (let i = 0; i < 7; i++) cloud(g, R, i * 68 - 26, 166 + (i % 3) * 4, 88, 30, far[1]);
    // the deck of an airship that the three stand on
    const [d, q] = make(400, 50), b = (col, x, y, w, h) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
    b('#24384f', 0, 0, 400, 50); b('#f4f8fb', 0, 1, 400, 1); b('#c3d1de', 0, 2, 400, 9); b('#8299b2', 0, 11, 400, 2); for (let x = 0; x < 400; x += 40) { b('#8299b2', x, 2, 1, 9); b('#f4f8fb', x + 1, 2, 1, 9); b('#5d7690', x + 5, 6, 2, 2); b('#5d7690', x + 34, 6, 2, 2); }
    for (let x = 0; x < 400; x += 2) b(x % 8 ? '#4a6480' : '#354c66', x, 14, 2, 36); b('#93abc2', 0, 16, 400, 3); b('#dbe6f0', 0, 16, 400, 1); b('#1f3147', 0, 19, 400, 1);
    back = c; parts = { deck: d, wheel: gear(18, 12, STEEL, 0), small: gear(11, 8, BRASS, 0), slate: gear(14, 10, SLATE, 0) };
    const [s1, g1] = make(500, 40), [s2, g2] = make(560, 60), R2 = random(77); for (let i = 0; i < 5; i++) cloud(g1, R2, i * 100 + 10, 34, 60 + R2() * 30, 22, ['#b9ccde', '#dce7f1', '#f7fafd'], 500); for (let i = 0; i < 4; i++) cloud(g2, R2, i * 140 + 20, 52, 90 + R2() * 40, 34, ['#b3c8dc', '#e6eef6', '#ffffff'], 560); parts.mid = s1; parts.front = s2;
    const [ship, h] = make(64, 40), k = (col, x, y, w, t) => { h.fillStyle = col; h.fillRect(x, y, w, t); }; // the airship
    for (let i = -9; i <= 9; i++) { const e = Math.round(Math.sqrt(1 - (i / 9.6) ** 2) * 27); k('#2f4660', 32 - e - 1, 11 + i, e * 2 + 2, 1); k(i < -5 ? '#ffffff' : i < 1 ? '#d3dfe9' : i < 6 ? '#a3b7cb' : '#7690aa', 32 - e, 11 + i, e * 2, 1); } for (const x of [16, 32, 47]) k('#4a7099', x, 2, 1, 18); k('#4a7099', 3, 6, 7, 2); k('#4a7099', 3, 14, 7, 2);
    for (const x of [22, 41]) k('#2f4660', x, 20, 1, 7); k('#2f4660', 17, 26, 30, 8); k('#93abc2', 18, 27, 28, 3); k('#5d7690', 18, 30, 28, 3); for (let x = 21; x < 44; x += 5) k('#ffe39a', x, 28, 2, 2); parts.ship = ship;
  }
  const spin = (g, c, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); };
  const slide = (g, c, y, x) => { const W = c.width, o = Math.round(((x % W) + W) % W); g.drawImage(c, -o, y); g.drawImage(c, W - o, y); };
  function rotor(g, x, y, t) { const w = Math.round(Math.abs(Math.cos(t)) * 13) + 2; g.fillStyle = '#2f4660'; g.fillRect(x - 1, y, 2, 6); g.fillStyle = '#5d7690'; g.fillRect(x - w, y + 5, w * 2, 2); g.fillStyle = '#e6eef5'; g.fillRect(x - w, y + 5, w * 2, 1); }
  function home(g, now) {
    if (!back) prepare(); const t = now / 1000, bob = Math.sin(t * .7) * 3;
    g.imageSmoothingEnabled = false; g.drawImage(back, 0, 0);
    rotor(g, 66, 138, t * 9); rotor(g, 334, 133, t * 8 + 1);
    spin(g, parts.wheel, 38, 112, t * .5); spin(g, parts.small, 62, 114, -t * .75 + .2); spin(g, parts.slate, 362, 106, -t * .6);
    const x = (t * 6 + 230) % 520 - 80; g.drawImage(parts.ship, Math.round(x), Math.round(60 + bob)); g.fillStyle = '#5d7690'; { const w = Math.round(Math.abs(Math.sin(t * 12)) * 5) + 1; g.fillRect(Math.round(x) + 15, Math.round(60 + bob) + 30 - w, 1, w * 2); }
    slide(g, parts.mid, 128, t * 5); slide(g, parts.front, 138, t * 11 + 90);
    g.drawImage(parts.deck, 0, 176); for (let i = 0; i < 9; i++) spin(g, i % 2 ? parts.small : parts.wheel, 8 + i * 48, 211, (i % 2 ? -1.5 : 1) * t * .5);
  }
  root.Aeria = { skin, home, gear };
})(this);
