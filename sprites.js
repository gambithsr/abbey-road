// Turns the drawings in heroes-art.js and enemies-art.js into finished sprites: light, shade, outline and variants.
(function (root) {
  const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  function brush(g) {
    return {
      r: (col, x, y, a, b) => { g.fillStyle = col; g.fillRect(x, y, a, b); },
      e: (col, cx, cy, rx, ry) => { g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const k = Math.round(rx * Math.sqrt(1 - (y * y) / ((ry + .4) ** 2))); g.fillRect(cx - k, cy + y, 2 * k + 1, 1); } },
      l: (col, x0, y0, x1, y1, t = 1) => { g.fillStyle = col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t); },
      t: (col, cx, y, w0, w1, h0) => { g.fillStyle = col; for (let i = 0; i < h0; i++) { const k = Math.round((w0 + (w1 - w0) * i / (h0 - 1)) / 2); g.fillRect(cx - k, y + i, 2 * k, 1); } }, // robes, cloaks, torsos
    };
  }
  function pixels(c, f) { const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height); f(im.data, new Uint8ClampedArray(im.data), c.width, c.height); g.putImageData(im, 0, 0); return c; }
  // light from the upper left, shade at the lower right, then a dark outline
  const finish = c => pixels(c, (d, src, w, h) => {
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (on(x, y)) { const thin = (!on(x - 1, y) && !on(x + 2, y)) || (!on(x, y - 1) && !on(x, y + 2)), k = thin ? 1 : !on(x + 1, y) || !on(x + 2, y) || !on(x, y + 1) ? .66 : !on(x - 1, y) || !on(x, y - 1) ? 1.28 : 1; for (let j = 0; j < 3; j++) d[i + j] = src[i + j] * k; }
      else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { d[i] = 26; d[i + 1] = 14; d[i + 2] = 30; d[i + 3] = 255; }
    }
  });
  const make = (w, h, draw) => { const c = cv(w, h); draw(brush(c.getContext('2d'))); return finish(c); };
  // voided variant: brightness mapped to a purple ramp, vivid eye colours turned pink
  const RAMP = [[14, 5, 24], [36, 14, 60], [74, 30, 122], [132, 62, 206], [200, 136, 255], [246, 222, 255]];
  function voided(src) {
    const c = cv(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0);
    return pixels(c, d => { for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const [r, g, b] = [d[i], d[i + 1], d[i + 2]], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx > 225 && mx - mn > 105) { d[i] = 255; d[i + 1] = 90; d[i + 2] = 208; continue; } const t = Math.min(.999, (r * .3 + g * .59 + b * .11) / 235) * 5, k = t | 0, f = t - k; for (let j = 0; j < 3; j++) d[i + j] = RAMP[k][j] * (1 - f) + RAMP[k + 1][j] * f; } });
  }
  // afflicted variant: a red ramp instead of the purple one, torn rows and dead pixels. What glowed blue before glows white hot
  const SICK = [[16, 4, 12], [58, 10, 28], [126, 18, 40], [214, 40, 58], [255, 138, 112], [255, 238, 206]];
  function afflicted(src) {
    const w = src.width, h = src.height, c = cv(w, h), g = c.getContext('2d'), R = i => { const v = Math.sin(i * 91.7 + w) * 43758.5; return v - Math.floor(v); };
    for (let y = 0; y < h;) { const n = 2 + R(y) * 5 | 0, off = R(y + 9) > .72 ? Math.round((R(y + 5) - .5) * 9) : 0; g.drawImage(src, 0, y, w, n, off, y, w, n); y += n; }
    pixels(c, d => { for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const t = Math.min(.999, (d[i] * .34 + d[i + 1] * .4 + d[i + 2] * .26) / 240) * 5, k = t | 0, f = t - k; for (let j = 0; j < 3; j++) d[i + j] = SICK[k][j] * (1 - f) + SICK[k + 1][j] * f; } });
    for (let i = 0; i < w * h / 190; i++) { const x = R(i) * w | 0, y = R(i + 300) * h | 0; if (!g.getImageData(x, y, 1, 1).data[3]) continue; g.fillStyle = i % 3 ? '#1a0610' : '#ff3a4a'; g.fillRect(x, y, 2 + i % 3, 2); }
    return c;
  }
  // time-warped variant (act 5): faded to sepia like an old photograph, with the moment before still visible behind it and rows that slipped sideways
  const SEPIA = [[30, 18, 12], [82, 50, 26], [146, 98, 50], [208, 158, 84], [244, 212, 140], [255, 246, 214]];
  const toned = (src, cols, keep, a = 1) => { const c = cv(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0); return pixels(c, d => { for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const t = Math.min(.999, (d[i] * .34 + d[i + 1] * .5 + d[i + 2] * .16) / 240) * 5, k = t | 0, f = t - k; for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * keep + (cols[k][j] * (1 - f) + cols[k + 1][j] * f) * (1 - keep); d[i + 3] *= a; } }); };
  function warped(src) {
    const w = src.width, h = src.height, off = Math.max(3, w / 22 | 0), c = cv(w, h), g = c.getContext('2d'), s = toned(src, SEPIA, .34), before = toned(src, SEPIA, 0, .4); g.drawImage(before, -off, 0); g.drawImage(before, -2 * off, 0);
    for (let y = 0; y < h;) { const v = Math.sin(y * 91.7 + w) * 43758.5, q = v - Math.floor(v), n = 3 + q * 8 | 0; g.drawImage(s, 0, y, w, n, q > .84 ? 2 : q < .1 ? -2 : 0, y, w, n); y += n; } return c;
  }
  // a ghost: cold light instead of colours, and nothing left below the knees
  const BLUE = [[16, 34, 62], [36, 84, 122], [70, 150, 184], [136, 214, 232], [206, 248, 255], [255, 255, 255]];
  const ghostly = src => { const c = toned(src, BLUE, .22), h = src.height; return pixels(c, (d, _, w) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4 + 3, k = y / h; d[i] *= k > .72 ? ((x + y) % 2 && k > .86 ? 0 : 1 - (k - .72) * 2.6) : .88; } }); };
  // twice the size with smooth pixel edges (Scale2x), mirrored to face right: used for heroes met as big bosses
  function boss(src) {
    const w = src.width, h = src.height, s = src.getContext('2d').getImageData(0, 0, w, h), a = new Uint32Array(s.data.buffer), c = cv(w * 2, h * 2), g = c.getContext('2d'), im = g.createImageData(w * 2, h * 2), o = new Uint32Array(im.data.buffer), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1), q = [C === A && C !== D && A !== B ? A : P, A === B && A !== C && B !== D ? B : P, D === C && D !== B && C !== A ? C : P, B === D && B !== A && D !== C ? D : P]; for (let i = 0; i < 4; i++) o[(y * 2 + (i >> 1)) * w * 2 + (w * 2 - 1 - (x * 2 + (i & 1)))] = q[i]; }
    g.putImageData(im, 0, 0); return c;
  }
  const cache = {}, defs = {};
  for (const k in HeroArt.list) defs[k] = () => make(HeroArt.W, HeroArt.H, HeroArt.list[k]);
  for (const k in EnemyArt.list) defs[k] = () => make(...EnemyArt.list[k]);
  for (const k in MachineArt.list) defs[k] = () => make(...MachineArt.list[k]);
  for (const k of EnemyArt.voided) defs['v_' + k] = () => voided(get(k));
  defs.felisBoss = () => boss(get('felis')); defs.v_felisBoss = () => voided(get('felisBoss')); defs.fixBoss = () => boss(get('fix')); defs.seerBoss = () => boss(get('seer')); for (const k of ['harlo', 'barnaby', 'domino', 'bram', 'valeska', 'casimir', 'alice', 'rochen']) defs[k + 'Boss'] = () => boss(get(k)); defs.joyBoss = () => get('joyeater');
  for (const k of ['byte', 'firewall', 'packet', 'wireframe', 'daemon', 'rootBoss']) defs['a_' + k] = () => afflicted(get(k));
  defs.willBoss = () => boss(get('will')); for (const n of [2, 3]) defs['willBoss' + n] = () => { const c = cv(176, 136), g = c.getContext('2d'), w = get('willBoss'); g.drawImage(get(`will${n}back`), 0, 0); g.drawImage(w, 88 - w.width / 2, 136 - w.height); return c; };
  for (const k of ['fixBoss', 'vartyesBoss', 'seerBoss']) defs['x_' + k] = () => get(k); // the challenges: same drawing, the glow is added in ui.js
  for (const k in EnemyArt.list) defs['t_' + k] = () => warped(get(k)); defs.aceBoss = () => boss(get('ace')); defs.ranuBoss = () => boss(get('ranu')); defs.feinPast = () => warped(boss(get('fein'))); defs.feinVoid = () => voided(boss(get('fein'))); defs.feinghost = () => ghostly(get('fein'));
  for (const [k, who] of Object.entries({ chronosBoss: 'chronos', timekeeperBoss: 'timekeeper', callemBoss: 'callem', spectraBoss: 'spectra', elsynBoss: 'elsyn', felisGen: 'felis', vartyesGen: 'vartyes', fixGen: 'fix', laoGen: 'lao', x_vanessa: 'vanessa', x_dragon: 'dragon', x_dawn: 'dawn', x_nikandra: 'nikandra', x_alice: 'alice', x_raiden: 'raiden', krampusWill: 'krampus' })) defs[k] = () => boss(get(who)); // the generals and the masters as opponents
  for (const k of [...Sea.guards, ...Yamato.list]) defs[k + 'Boss'] = () => boss(get(k)); defs.seerHearts = () => get('seerBoss'); // the king’s guards, the Wu Xing and the shogun, and the Seer once more
  // three giants: rows of their chest, legs and clothes are doubled, their heads stay the same
  const BIG = [24, 28, 31, 34, 40, 43, 46, 49], TALL = { callem: BIG, hagen: BIG, brannoc: BIG };
  for (const k in TALL) { const plain = defs[k]; defs[k + 'Card'] = plain; defs[k] = () => { const s = get(k + 'Card'), rows = TALL[k], c = cv(s.width, s.height + rows.length), g = c.getContext('2d'); for (let y = 0, o = 0; y < s.height; y++) for (let n = rows.includes(y) ? 2 : 1; n--; o++) g.drawImage(s, 0, y, s.width, 1, 0, o, s.width, 1); return c; }; }
  function get(k) { return cache[k] ||= defs[k](); }
  const tints = {};
  function tint(k, col) { // flat silhouette in one colour
    return (tints[k + col] ||= (() => { const s = get(k), c = cv(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; })());
  }
  function face(k) {
    if (MachineArt.list[k]) { const s = get(k), n = Math.max(s.width, s.height), c = cv(n, n); c.getContext('2d').drawImage(s, (n - s.width) >> 1, n - s.height); return c; } // machines are shown whole
    const hero = HeroArt.list[k], [x, y, n] = hero ? [17, 2, 26] : EnemyArt.faces[k.replace(/^[xat]_/, '').replace('v_', '')], z = n > 34 ? 26 : n, c = cv(z, z), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(get(k), x, y, n, n, 0, 0, z, z); return c;
  }
  const copy = k => { const s = get(TALL[k] ? k + 'Card' : k), // cards keep the common size
      c = cv(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); return c; };
  root.Art = { make, get, tint, face, copy, canvas: cv, keys: Object.keys(defs) };
})(globalThis);
