// The look "Distant past", for act 5 (about 800 years ago): sepia and gold, and everything in it is about time.
// It is worn together with the Aeria look, which arranges the screens (classes "aeria past"); the colours are in style.css (.past).
// skin() paints the clock faces, hourglasses and dunes once and hands them to style.css, home() draws the home screen.
// Time runs backwards here: hands turn to the left, the sun sets in the east and sand rises.
(function (root) {
  const make = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
  const random = s => () => (s = (s * 16807) % 2147483647) / 2147483647, TAU = Math.PI * 2;
  const box = (g, q, x, y, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (g, q, x, y, r) => { for (let i = -r; i <= r; i++) { const k = Math.round(Math.sqrt((r + .4) ** 2 - i * i)); box(g, q, x - k, y + i, k * 2 + 1, 1); } };
  const ring = (g, q, x, y, r) => { const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) box(g, q, x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r, 1, 1); };
  const line = (g, q, x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) box(g, q, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1); };

  // Roman numerals, five pixels high; x, y is the middle
  const GLYPH = { I: ['1', '1', '1', '1', '1'], V: ['101', '101', '101', '101', '010'], X: ['101', '101', '010', '101', '101'] }, HOURS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  function numeral(g, q, text, x, y) {
    const w = [...text].reduce((s, k) => s + GLYPH[k][0].length + 1, -1); let X = Math.round(x - w / 2);
    for (const k of text) { GLYPH[k].forEach((row, j) => [...row].forEach((on, i) => { if (+on) box(g, q, X + i, Math.round(y) - 2 + j, 1, 1); })); X += GLYPH[k][0].length + 1; }
  }
  // a clock face with a sun in the middle, without hands. cols: line, rim, light rim, face, ring of hours, writing
  function dial(R, [edge, rim, lit, face, hours, ink]) {
    const S = R * 2 + 3, m = R + 1, [c, g] = make(S, S);
    disc(g, edge, m, m, R); disc(g, rim, m, m, R - 1); disc(g, lit, m, m - 1, R - 3); disc(g, edge, m, m, R - 4); disc(g, hours, m, m, R - 5); disc(g, edge, m, m, Math.round(R * .6)); disc(g, face, m, m, Math.round(R * .6) - 1);
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, x = m + Math.cos(a) * (R - 2), y = m + Math.sin(a) * (R - 2); if (i % 5) box(g, edge, x, y, 1, 1); }
    HOURS.forEach((t, i) => { const a = (i / 12 - .25) * TAU, r = R * .775; numeral(g, ink, t, m + Math.cos(a) * r + .5, m + Math.sin(a) * r); });
    const s = Math.round(R * .42); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(g, rim, m, m, m + Math.cos(a) * s * (i % 2 ? .75 : 1), m + Math.sin(a) * s * (i % 2 ? .75 : 1)); } disc(g, rim, m, m, Math.round(s * .5)); disc(g, lit, m, m, Math.round(s * .5) - 1);
    return c;
  }
  // the hand of a one-handed clock, on a square as big as its dial, pointing up
  function hand(R, dark, lit) { const S = R * 2 + 3, m = R + 1, [c, g] = make(S, S), L = Math.round(R * .82); box(g, dark, m - 1, m - L, 3, L + Math.round(R * .25)); box(g, lit, m, m - L + 1, 1, L); for (let i = 0; i < 5; i++) box(g, dark, m - i, m - L - 2 + i, i * 2 + 1, 1); disc(g, dark, m, m, 4); disc(g, lit, m, m, 2); disc(g, dark, m, m + Math.round(R * .25), 3); return c; }
  // shapes that style.css cuts out of a plain colour: an hourglass, and a sundial for battles
  function glass() { const [c, g] = make(14, 16); box(g, '#fff', 1, 0, 12, 2); box(g, '#fff', 1, 14, 12, 2); for (let i = 0; i < 6; i++) { const w = [10, 10, 8, 6, 4, 2][i]; box(g, '#fff', 7 - w / 2, 2 + i, w, 1); box(g, '#fff', 7 - w / 2, 13 - i, w, 1); } return c; }
  function sundial() {
    const R = 25, S = 52, m = 25.5, [c, g] = make(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x - m, y - m), a = Math.atan2(y - m, x - m), k = Math.abs(((a / TAU * 12 + 12.5) % 1) - .5) * 2, long = Math.round(a / TAU * 12) % 3 === 0; if (d < R - 5 || d < (long ? R + .5 : R - 2) && k < .92 - (d - R + 5) * (long ? .15 : .28)) box(g, '#fff', x, y, 1, 1); }
    return c;
  }
  // dunes that repeat after W pixels. each layer: height above the bottom, size of the waves, shade, body, crest
  function dunes(g, W, H, layers) { layers.forEach(([up, size, shade, body, crest], n) => { for (let x = 0; x < W; x++) { const a = x / W * TAU, wave = q => Math.sin(q * 2 + n * 2) * .6 + Math.sin(q * 3 + n) * .4 + Math.abs(Math.sin(q * 2.5 + n)) * .5, y = Math.round(H - up - wave(a) * size), falls = wave(a + .02) < wave(a); box(g, falls ? shade : body, x, y, 1, H - y); box(g, crest, x, y, 1, 1); if (!falls && x % 3) box(g, crest, x, y + 4 + (x % 5), 1, 1); } }); }
  // an old drawing of the sky: circles, spokes and stars
  function chart(g, q, x, y, R) { for (const k of [1, .93, .66, .4]) ring(g, q, x, y, R * k); ring(g, q, x + R * .16, y - R * .1, R * .5); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? .93 : .66; line(g, q, x + Math.cos(a) * R * r, y + Math.sin(a) * R * r, x + Math.cos(a) * R, y + Math.sin(a) * R); } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = R * (.15 + i * .085); box(g, q, x + Math.cos(a) * r - 1, y + Math.sin(a) * r, 3, 1); box(g, q, x + Math.cos(a) * r, y + Math.sin(a) * r - 1, 1, 3); } }

  const FACE = ['#4a3114', '#c8952f', '#f6d982', '#f3e3bd', '#fbf2d8', '#5b3c17'];
  let worn = false;
  function skin() {
    if (worn) return; worn = true; const s = document.documentElement.style, set = (k, c) => s.setProperty('--' + k, `url(${c.toDataURL()})`), R = random(17);
    { const [c, g] = make(480, 270); chart(g, '#d3b987', 118, 118, 92); chart(g, '#d8c091', 366, 160, 70); for (let i = 0; i < 40; i++) box(g, '#d3b987', R() * 480, R() * 270, 1, 1); set('past-far', c); }
    { const [c, g] = make(640, 270); for (let i = 0; i < 70; i++) box(g, i % 3 ? '#f9efd6' : '#c39f5f', R() * 640, R() * 220, 1 + i % 2, 1 + i % 2); dunes(g, 640, 270, [[34, 9, '#cfae76', '#dcc08c', '#efdcb2'], [14, 7, '#bd9759', '#cfac70', '#ecd39d']]); set('past-near', c); }
    { const [c, g] = make(160, 16); dunes(g, 160, 16, [[7, 3, '#b48d50', '#cba769', '#f0d9a4'], [3, 2, '#d0ae72', '#e6cd99', '#fff3d2']]); set('past-puffs', c); }
    set('past-dial', dial(46, FACE)); set('past-hand', hand(46, '#4a2413', '#d08a2a')); set('past-node', sundial()); set('past-glass', glass());
  }

  // ---------- home screen, 400 x 225 ----------
  let back, face, needle, ground, sand;
  function prepare() {
    const [c, g] = make(400, 225), R = random(23), r = (...a) => box(g, ...a);
    const sky = ['#8a6331', '#a0773f', '#b68d50', '#caa365', '#dbb97c', '#e8cd95', '#f2dfb0']; sky.forEach((q, i) => { r(q, 0, i * 24, 400, 90); if (i) for (let x = 0; x < 400; x += 2) { r(sky[i - 1], x, i * 24, 1, 1); r(sky[i - 1], x + 1, i * 24 + 1, 1, 1); } });
    g.globalAlpha = .35; chart(g, '#f8e2a8', 200, 86, 122); g.globalAlpha = 1; for (let i = 0; i < 40; i++) r('#f3dca0', R() * 400, R() * 70, 1, 1);
    const hill = (q, lit, y, h, f, o) => { for (let x = 0; x < 400; x++) { const Y = Math.round(y - h * (Math.sin(x * f + o) * .6 + Math.sin(x * f * 2.3 + o * 2) * .4)); r(q, x, Y, 1, 225 - Y); r(lit, x, Y, 1, 1); } };
    hill('#cda86c', '#e6c98f', 128, 13, .02, 1); hill('#b28a4f', '#d3ae72', 144, 9, .027, 3.4);
    // the castle of the capital, still being built: walls that end in steps, scaffolding and a treadwheel crane
    const wall = (x, y, w, top) => { for (let i = 0; i < w; i++) { const Y = top + (i * 7 % w > w * .6 ? 4 : 0) + (i > w * .7 ? 3 : 0); r(i < w * .3 ? '#dcbc84' : i > w * .8 ? '#8a6434' : '#bd9659', x + i, Y, 1, y - Y); } for (let Y = top + 9; Y < y; Y += 5) for (let i = Y % 2 * 4; i < w; i += 8) { r('#9c7640', x + i, Y, 4, 1); } };
    const beams = (x, y, w, h) => { for (let i = 0; i <= w; i += 9) r('#5a3d1c', x + i, y - h, 1, h); for (let i = 0; i <= h; i += 11) { r('#7a5526', x - 2, y - i, w + 4, 1); if (i + 11 <= h) line(g, '#6b4a22', x, y - i, x + w, y - i - 11); } };
    wall(12, 160, 22, 92); wall(30, 160, 62, 124); wall(58, 160, 26, 78); wall(88, 160, 18, 112); for (const [x, y] of [[21, 106], [21, 124], [69, 94], [69, 110], [95, 126]]) { r('#5a3d1c', x, y, 3, 6); r('#5a3d1c', x + 1, y - 1, 1, 1); }
    r('#5a3d1c', 42, 144, 12, 16); r('#5a3d1c', 44, 141, 8, 3); beams(34, 160, 27, 44); beams(86, 160, 22, 55);
    r('#5a3d1c', 70, 52, 2, 27); line(g, '#5a3d1c', 71, 53, 40, 44); line(g, '#5a3d1c', 71, 54, 41, 45); line(g, '#7a5526', 71, 64, 52, 48); r('#7a5526', 42, 46, 1, 44); r('#e3c791', 38, 90, 9, 7); r('#8a6434', 38, 96, 9, 1); ring(g, '#5a3d1c', 71, 72, 6); ring(g, '#5a3d1c', 71, 72, 4);
    // an hourglass as tall as a tower on the other side; its sand is drawn in home()
    for (const [y, w] of [[62, 66], [160, 72]]) { r('#4a3114', 330 - w / 2 - 1, y - 1, w + 2, 9); r('#c8952f', 330 - w / 2, y, w, 7); r('#f6d982', 330 - w / 2, y, w, 2); r('#8f631b', 330 - w / 2, y + 5, w, 2); }
    for (let i = 0; i < 91; i++) { const k = glassAt(i); r('#4a3114', 330 - k - 1, 69 + i, k * 2 + 2, 1); r('#e9d2a0', 330 - k, 69 + i, k * 2, 1); }
    for (const x of [300, 357]) { r('#4a3114', x - 1, 69, 5, 91); r('#c8952f', x, 69, 3, 91); r('#f6d982', x, 69, 1, 91); for (let y = 76; y < 156; y += 13) r('#8f631b', x, y, 3, 2); }
    hill('#8f6a37', '#b98f52', 170, 4, .03, .4); for (let i = 0; i < 90; i++) r(i % 2 ? '#b98f52' : '#75542a', R() * 400, 170 + R() * 12, 1 + i % 2, 1);
    // the stone floor the three stand on is a sundial
    const [d, q] = make(400, 50), b = (...a) => box(q, ...a); b('#4a3114', 0, 0, 400, 50); b('#f6e3b4', 0, 1, 400, 1); b('#d9b97f', 0, 2, 400, 11); b('#c8952f', 0, 13, 400, 2); b('#f6d982', 0, 13, 400, 1); b('#7a5628', 0, 15, 400, 35); b('#4a3114', 0, 15, 400, 1);
    for (let i = -14; i <= 14; i++) line(q, '#9c7640', 200 + i * 13, 2, 200 + i * 17, 12); for (let y = 0; y < 3; y++) for (let x = (y % 2) * 20 - 20; x < 400; x += 40) { b('#8f6935', x + 1, 17 + y * 11, 38, 9); b('#a57c42', x + 1, 17 + y * 11, 38, 1); } for (let i = 0; i < 12; i++) numeral(q, '#f0cf80', HOURS[i], 18 + i * 33, 32);
    // the edges darken like an old photograph
    const v = g.createRadialGradient(200, 105, 110, 200, 105, 250); v.addColorStop(0, '#3a220800'); v.addColorStop(1, '#3a2208b0'); g.fillStyle = v; g.fillRect(0, 0, 400, 225);
    back = c; ground = d; face = dial(68, ['#4a3114', '#c8952f', '#f6d982', '#c79d58', '#b08443', '#4a2f10']); needle = hand(68, '#4a2413', '#d08a2a'); sand = Array.from({ length: 60 }, () => ({ x: R() * 400, y: R() * 180, v: 4 + R() * 10, p: R() * 6 }));
  }
  const glassAt = i => { const t = Math.abs(i - 45) / 45; return Math.round(2 + 21 * Math.min(1, Math.sqrt(t) * 1.05)); }; // half the width of the big hourglass, 0 to 90 from top to bottom
  function home(g, now) {
    if (!back) prepare(); const t = now / 1000; g.imageSmoothingEnabled = false; g.drawImage(back, 0, 0);
    // sun and moon cross the sky from right to left, behind the clock
    for (const o of [0, .5]) { const u = ((t / 80 + .22 + o) % 1) * 2, a = u * Math.PI, x = 200 + Math.cos(a) * 150, y = 122 - Math.sin(a) * 92; if (u > 1) continue; if (o) { disc(g, '#fbf0cf', x, y, 9); disc(g, '#b68d50', x + 4, y - 2, 7); } else { for (let i = 0; i < 12; i++) { const b = i / 12 * TAU - t * .2; line(g, '#f6d982', x + Math.cos(b) * 13, y + Math.sin(b) * 13, x + Math.cos(b) * (i % 2 ? 15 : 18), y + Math.sin(b) * (i % 2 ? 15 : 18)); } disc(g, '#e2a93a', x, y, 11); disc(g, '#fbe39a', x, y, 9); } }
    g.drawImage(face, 200 - 69, 86 - 69); g.save(); g.translate(200.5, 86.5); g.rotate(-Math.floor(t) / 60 * TAU + .6); g.drawImage(needle, -69.5, -69.5); g.restore();
    // the sand rises from the lower half into the upper one, then the glass is ready to begin again
    const f = (t / 60 + .35) % 1, low = 45 + 40 * f, high = 42 * (1 - f); for (let i = 3; i < 90; i++) { const k = glassAt(i) - 1; if (i < 45 ? i >= high : i > low) { box(g, i % 4 ? '#c98f2e' : '#dba546', 330 - k, 69 + i, k * 2, 1); } } for (let y = 0; y < 44; y += 2) box(g, '#dba546', 330, 69 + 45 + (y - t * 24 % 2 + 2) % 44 - 2, 1, 1); box(g, '#fff6dc', 314, 76, 2, 16); box(g, '#fff6dc', 314, 138, 2, 14);
    for (const m of sand) { g.globalAlpha = .35 + .35 * Math.sin(t * 1.5 + m.p); box(g, '#fff0bd', (m.x + Math.sin(t * .4 + m.p) * 8 + 400) % 400, ((m.y - t * m.v) % 180 + 180) % 180, m.v > 9 ? 2 : 1, m.v > 9 ? 2 : 1); } g.globalAlpha = 1;
    g.drawImage(ground, 0, 176);
  }
  root.Past = { skin, home };
})(this);
