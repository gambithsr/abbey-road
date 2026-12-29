// The two scenes that play in Fates will before a gear box is revealed: a cut-in for EX 2 and a whole cutscene for EX 3.
// The scenes of EX 4 and EX 5 are in fate-cuts2.js. They only draw (400 x 225, with the shapes of moves.js). fates.js calls them with u, the seconds since the scene began; sound.js follows the same times.
(function (root) {
  const K = Moves.kit, { PI, at, mix, out, into, bump, R, range, alpha, r, light, poly, line, glow, ring, star, spark, shards, wave, flash } = K;
  const DUR = { 8: 2.5, 9: 6.6 }; // seconds, by rank
  // when things happen in the scenes
  const TWO = { band: .22, eyes: .85, away: 1.6, cut: 1.9 }, THREE = { face: 1.45, eyes: 2.05, sky: 3.1, pull: 4.1, fall: 4.75, crack: 5.75, white: 6.25 };
  const RAMP = [[46, 211, 219], [74, 183, 233], [119, 146, 239], [167, 109, 247], [207, 75, 254]], ramp = q => { q = Math.max(0, Math.min(.999, q)) * 4; const i = q | 0; return `rgb(${RAMP[i].map((v, j) => Math.round(mix(v, RAMP[i + 1][j], q - i))).join()})`; };
  const oval = (col, x, y, rx, ry) => { for (let i = -Math.round(ry); i <= ry; i++) { const w = rx * Math.sqrt(Math.max(0, 1 - (i / (ry || 1)) ** 2)); r(col, x - w, y + i, 2 * w, 1); } };
  let g, lens = null;

  // ---------- The Will from up close: only the eyes, the hair and the light of the halo ----------
  // open: 0 closed to 1 wide open. glowing: how far the gold of the eyes has turned into the colours of the box
  function eye(x, y, side, open, glowing, tone) {
    const RX = 33, RY = 22 * open, I = 19;
    if (open < .08) { range(67, i => { const k = (i - 33) / 33, h = 7 * (1 - k * k); r('#4a3a5c', x - 33 + i, y + 3 + h, 1, 4); }); for (const k of [-30, -22, 24, 31]) line('#4a3a5c', x + k, y + 8 - Math.abs(k) / 8, x + k * 1.18, y + 14 - Math.abs(k) / 8, 2); return; }
    for (let i = -Math.round(RY); i <= RY; i++) {
      const w = RX * Math.sqrt(1 - (i / (RY + .5)) ** 2), Y = y + i; r(i < -RY + 6 ? '#cfc6e0' : '#ffffff', x - w, Y, 2 * w, 1);
      const k = Math.sqrt(Math.max(0, I * I - i * i)), q = (i + I) / (2 * I); if (!k) continue; const span = (col, a) => { const n = Math.min(a, w); r(col, x - n, Y, 2 * n, 1); };
      span('#5a3410', k); span(q < .35 ? '#a8641a' : q < .7 ? '#e6a62c' : '#ffd968', k - 2); if (glowing) { alpha(glowing); span(tone(q), k - 2); alpha(1); }
      if (Math.abs(i) < 14) { alpha(.75); span(glowing > .5 ? '#ffffff' : '#fff0b0', Math.sqrt(196 - i * i)); alpha(1); span(glowing > .5 ? tone(1 - q) : '#c8821c', Math.sqrt(196 - i * i) - 2); } if (Math.abs(i) < 9) span('#1c0e22', Math.sqrt(81 - i * i) * .62);
    }
    if (open > .5) { r('#fff', x - 12, y - 12, 7, 7); r('#fff', x - 14, y - 10, 11, 3); r('#fff', x + 8, y + 7, 4, 4); }
    range(75, i => { const k = (i - 37) / 37, h = RY * Math.sqrt(Math.max(0, 1 - k * k)); r('#33244a', x - 37 + i, y - h - 4, 1, 6 - Math.abs(k) * 2); if (i % 3) r('#b9a6c8', x - 37 + i, y + h + 1, 1, 1); }); // the lids
    for (const [k, l] of [[34, 10], [28, 8], [21, 6]]) line('#33244a', x + side * k, y - RY * .55 - (34 - k) * .4, x + side * (k + l), y - RY * .55 - l * .7 - (34 - k) * .6, 3);
  }
  function face(t, open, glowing, tone, dark = 0) {
    r('#fde8dc', 0, 0, 400, 225); r('#fff4ec', 150, 60, 100, 165); r('#f3cfc6', 0, 40, 74, 185); r('#f3cfc6', 326, 40, 74, 185); // skin
    alpha(.35); oval('#f59aa0', 118, 158, 30, 9); oval('#f59aa0', 282, 158, 30, 9); alpha(1); r('#f0c4ba', 196, 164, 9, 2); r('#e3aca4', 197, 166, 6, 1); r('#d08a90', 180, 200, 40, 2); r('#b86a78', 188, 201, 24, 2);
    for (const s of [-1, 1]) { eye(200 + s * 74, 118, s, open, glowing, tone); line('#c9c0dc', 200 + s * 40, 80 - open * 5, 200 + s * 108, 74 - open * 8, 4); }
    const wind = i => Math.sin(t * 1.7 + i * .8) * 5; // the hair: long strands at both sides, short ones over the forehead
    range(9, i => { for (const s of [-1, 1]) { const x = 200 + s * (206 - i * 11), b = 200 + s * (214 - i * 13) + wind(i + s), c = ['#a9a1c4', '#cfc9e2', '#ece9f6', '#ffffff'][(i * 3 + (s > 0)) % 4]; poly(c, [[x - 14, -4], [x + 14, -4], [b + 9, 232], [b - 9, 232]]); } });
    range(13, i => { const x = 34 + i * 28, h = 58 + 30 * R(i, 3) + (i === 6 ? 34 : 0) - Math.abs(i - 6) * 2, w = wind(i) * .7; poly('#a9a1c4', [[x - 23, -4], [x + 23, -4], [x + 5 + w, h + 6]]); poly(i % 2 ? '#f4f1fb' : '#ddd8ec', [[x - 20, -4], [x + 19, -4], [x + 3 + w, h]]); poly('#ffffff', [[x - 9, -4], [x + 1, -4], [x + 1 + w * .6, h * .6]]); });
    light(() => { glow('#ffd45a', 200, -26, 190, .55); if (glowing) for (const s of [-1, 1]) glow(tone(.7), 200 + s * 74, 118, 62, .4 * glowing); }); if (dark) { alpha(dark); r('#0a0614', 0, 0, 400, 225); alpha(1); }
  }
  // a gleam that runs over an eye
  const gleam = (x, y, q, n) => { if (q <= 0 || q >= 1) return; const z = n * bump(q); light(() => { glow('#fff', x, y, z * .8, .8); line('#fff', x - z * 1.6, y, x + z * 1.6, y, 2); line('#fff', x, y - z, x, y + z, 2); }); };

  // ---------- EX 2: a slanted window with The Will's eyes cuts through the picture, then two blue cuts free the box ----------
  function two(u, x, y) {
    const tone = q => ['#1a5ae0', '#2f8cff', '#8fd0ff'][Math.min(2, Math.max(0, q) * 3 | 0)], dark = at(u, 0, .2) * (1 - at(u, 2.3, 2.5)); alpha(.78 * dark); r('#040a1e', -6, -6, 412, 237); alpha(1);
    light(() => range(40, i => { const v = (u * (1.6 + R(i)) + R(i, 1)) % 1; alpha(.5 * dark); r(i % 3 ? '#2f8cff' : '#d8f0ff', 420 - v * 520, R(i, 2) * 225, 30 + R(i, 3) * 60, 1); }));
    const a = out(at(u, TWO.band, TWO.band + .22)), z = into(at(u, TWO.away, TWO.away + .22)), H = 47 * a * (1 - z), X = mix(420, 0, a) - 430 * z;
    if (H > 1) {
      const lean = 26, box = n => [[X - 40 + lean, 112 - H - n], [X + 440 + lean, 112 - H - n - 14], [X + 440 - lean, 112 + H + n - 14], [X - 40 - lean, 112 + H + n]];
      poly('#ffffff', box(6)); poly('#2f8cff', box(4)); poly('#0a1c4a', box(1)); g.save(); g.beginPath(); box(-1).forEach(([p, q], i) => i ? g.lineTo(p, q) : g.moveTo(p, q)); g.clip(); g.translate(Math.round(X + 14 * (1 - at(u, .3, 1.7)) - 7), -11);
      const open = out(at(u, TWO.eyes, TWO.eyes + .16)); face(u, open, at(u, TWO.eyes + .1, TWO.eyes + .4), tone, .3 * (1 - open)); g.restore(); if (u > TWO.eyes) { gleam(X + 274, 100, at(u, TWO.eyes + .12, TWO.eyes + .6), 60); }
    }
    flash(at(u, TWO.eyes, TWO.eyes + .22), '#8fd0ff', .7);
    if (u > TWO.cut) { for (const [t0, d, s] of [[TWO.cut, .5, 1], [TWO.cut + .17, -.5, -1]]) { const q = at(u, t0, t0 + .34); K.slash(['#2f8cff', '#e8f8ff', '#fff'], x, y, 230, d, q, 13); shards(['#2f8cff', '#fff', '#8fd0ff'], x, y, q, 20, 120, s * 7, 10); } flash(at(u, TWO.cut + .05, TWO.cut + .25), '#fff', .5); }
    if (u > 2.3) { alpha(into(at(u, 2.3, 2.5))); r('#e8f6ff', -6, -6, 412, 237); alpha(1); }
  }

  // ---------- EX 3: the picture goes out, one thread is left, the eyes open, the whole sky is pulled down ----------
  const cracks = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 2 * PI + R(i) * .3; let x = 200, y = 112; return Array.from({ length: 7 }, (_, j) => { const b = a + (R(i, j + 2) - .5) * .9, l = 18 + j * 9; const p = [x, y]; x += Math.cos(b) * l; y += Math.sin(b) * l * .8; return [...p, x, y]; }); });
  function three(u, wide) {
    const tone = q => ramp(q); r('#06030e', -6, -6, 412, 237);
    if (u < THREE.face) { // darkness, and one red thread that is pulled tight with two heartbeats
      const last = at(u, 0, .5); range(70, i => { if (R(i, 3) < last) return; r('#cfe3ff', R(i) * 400, R(i, 1) * 225, 1 + i % 2, 1 + i % 2); });
      const q = out(at(u, .1, .55)), tight = at(u, .7, 1.1), shake = tight > 0 ? Math.sin(u * 90) * 3 * (1 - at(u, 1.05, 1.45)) : 0; light(() => { for (const t0 of [.35, .95]) { const h = at(u, t0, t0 + .6); if (h > 0 && h < 1) { glow('#ff2a48', 200, 112, 170 * (.4 + h), .5 * (1 - h)); alpha(1 - h); ring('#ff4a62', 200, 112, 30 + h * 190, 14 + h * 90, 2); alpha(1); } } });
      range(Math.floor(420 * q), i => { const k = i / 400, y = 112 + bump(k) * 30 * (1 - tight) + Math.sin(k * 9 + u * 3) * 5 * (1 - tight) + shake * bump(k); r('#6a0a20', i - 5, y + 2, 1, 1); r(i % 11 ? '#ff3a56' : '#ffd0d8', i - 5, y, 1, 2); });
      gleam(200, 112, at(u, 1.05, 1.45), 90); flash(at(u, 1.33, 1.5), '#fff', .9);
    } else if (u < THREE.sky) { // the eyes. The picture moves closer all the time and ends inside the left one
      const v = u - THREE.face, open = u < THREE.eyes ? 0 : out(at(u, THREE.eyes, THREE.eyes + .22)), near = into(at(u, THREE.eyes + .35, THREE.sky)), z = 1.02 + .07 * v + 9 * near, fx = mix(200, 126, Math.min(1, near * 6)), fy = mix(112, 118, near);
      face(u, open, at(u, THREE.eyes + .15, THREE.eyes + .5), tone, .5 * (1 - open)); lens ||= Art.canvas(400, 225); lens.getContext('2d').drawImage(g.canvas, 0, 0); g.drawImage(lens, fx - 200 / z, fy - 112 / z, 400 / z, 225 / z, 0, 0, 400, 225); // enlarged from a copy, so that the pixels stay square
      if (u > THREE.eyes) { flash(at(u, THREE.eyes, THREE.eyes + .3), '#d8a0ff', .9); if (near < .05) { gleam(126, 116, at(u, THREE.eyes + .15, THREE.eyes + .45), 60); gleam(274, 116, at(u, THREE.eyes + .22, THREE.eyes + .52), 60); } }
      light(() => range(26, i => { const q = (u * (.35 + R(i) * .4) + R(i, 1)) % 1; alpha(open * bump(q) * .9); spark(ramp(R(i, 2)), R(i, 4) * 400, 225 - q * 240, 1 + i % 3); })); if (near > .7) { alpha(at(near, .7, 1)); r('#0b0416', -6, -6, 412, 237); alpha(1); }
    } else if (u < THREE.fall) { // The Will in front of the eclipse, all wings open, every star of the sky on a thread
      const v = u - THREE.sky, pull = into(at(u, THREE.pull, THREE.fall)), wing = out(at(v, .15, .85)), z = 1 + .06 * v; g.save(); g.translate(200, 118); g.scale(z, z); g.translate(-200, -118);
      range(113, i => r(['#0c0520', '#150832', '#220d4c', '#341468', '#4b1c80', '#6a2a92'][Math.min(5, i / 19 | 0)], -20, i * 2, 440, 2)); range(190, i => { alpha(.4 + .6 * R(i, 6)); r(['#fff', '#d8c4ff', '#9fe8ff'][i % 3], R(i, 7) * 400, R(i, 8) * 225 + pull * 14, 1 + (i % 9 === 0), 1 + (i % 9 === 0)); }); alpha(1);
      light(() => { glow('#a040ff', 200, 92, 190, .75); range(28, i => { const a = i / 28 * 2 * PI + v * .25, l = 92 + 40 * R(i) + 24 * Math.sin(v * 5 + i); alpha(.45 * wing); line(ramp(i / 28), 200 + Math.cos(a) * 66, 92 + Math.sin(a) * 66, 200 + Math.cos(a) * l * 1.4, 92 + Math.sin(a) * l, 2); }); }); for (let i = -68; i <= 68; i++) { const w = Math.sqrt(68 * 68 - i * i); r(ramp((i + 68) / 136), 200 - w, 92 + i, 2 * w, 1); } K.disc('#08030f', 200, 92, 62); // the eclipse
      const hand = [200 + 34, 78 + pull * 26]; range(26, i => { const a = -PI + (i + .5) / 26 * PI, q = out(at(v, .35 + i * .014, .85 + i * .014)), X = 200 + Math.cos(a) * (150 + 60 * R(i, 1)), Y = 88 + Math.sin(a) * (62 + 26 * R(i, 2)) + pull * 46; alpha(.9); const slack = 9 * (1 - at(u, THREE.pull - .1, THREE.pull)), n = Math.hypot(X - hand[0], Y - hand[1]) / 2 | 0; range(n * q | 0, j => { const k = j / n; r(j % 8 ? '#ff3a56' : '#ffd0d8', mix(hand[0], X, k), mix(hand[1], Y, k) + bump(k) * slack, 1, 1); }); if (q > .9) { alpha(1); star('#1c0a3c', X, Y, 6, u, 4, .36); star('#fff', X, Y, 4.5, u, 4, .34); light(() => glow(ramp(i / 26), X, Y, 18, .8)); } }); alpha(1);
      const wings = Art.get('will3back'), w = wings.width * 1.25 * wing, h = wings.height * 1.25; if (w > 2) g.drawImage(wings, Math.round(200 - w / 2), Math.round(18 + 12 * (1 - wing) + pull * 8), Math.round(w), Math.round(h)); light(() => glow('#ffffff', 200, 130, 60, .3)); const s = Art.get('willBoss'); g.drawImage(s, 140, Math.round(60 + pull * 9)); g.restore();
      if (pull) light(() => range(30, i => { alpha(pull * .6); r(ramp(R(i)), R(i, 1) * 400, (R(i, 2) * 260 + u * 700) % 260 - 30, 2, 30 + 40 * pull); })); flash(at(u, THREE.pull, THREE.pull + .25), '#ff6a80', .6); alpha(1 - at(v, 0, .25)); r('#0b0416', -6, -6, 412, 237); alpha(1);
    } else { // the biggest star falls towards the picture, until the picture itself breaks
      const q = at(u, THREE.fall, THREE.crack), near = into(q), n = 6 + 58 * near, x = 200 + Math.sin(u * 47) * 3 * q, y = mix(20, 112, out(q)), broken = at(u, THREE.crack, THREE.crack + .18);
      range(60, i => { const a = R(i) * 2 * PI, v = (u * (1.4 + R(i, 1)) + R(i, 2)) % 1, d = 20 + 260 * v * v; alpha(Math.min(1, v * 1.5)); line(ramp(R(i, 3)), x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * d * 1.22, y + Math.sin(a) * d * 1.22, 1 + (v > .6)); }); alpha(1);
      light(() => { glow('#a030ff', x, y, n * 4.4, .9); glow('#2ed3db', x, y, n * 2.4, .7); range(14, i => { const a = i / 14 * 2 * PI + u * 2, l = n * (1.8 + .9 * R(i) + .5 * Math.sin(u * 30 + i)); alpha(.7); line(ramp(i / 14), x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 3); }); }); star('#14062a', x, y, n + 4, u * 3, 5, .5); star('#a030ff', x, y, n + 1, u * 3, 5, .5); star('#e8c8ff', x, y, n * .8, u * 3, 5, .5); star('#ffffff', x, y, n * .5, u * 3, 5, .5);
      if (broken) { const more = at(u, THREE.crack + .05, THREE.white); alpha(1); cracks.forEach(l => l.forEach(([a, b, c, d], j) => { if (j / 7 > broken) return; line('#14062a', a + 1, b + 1, c + 1, d + 1, 3); line('#ffffff', a, b, c, d, 1 + (j < 3) + more); })); for (const k of [26, 58, 104]) if (broken > k / 130) range(15, i => { const a = i / 15 * 2 * PI, b = (i + 1) / 15 * 2 * PI; if (R(i, k) > .35) line('#f0d8ff', 200 + Math.cos(a) * k, 112 + Math.sin(a) * k * .8, 200 + Math.cos(b) * k, 112 + Math.sin(b) * k * .8, 1); }); flash(at(u, THREE.crack, THREE.crack + .2), '#fff', .9); alpha(into(more)); r('#fff', -6, -6, 412, 237); alpha(1); }
    }
    const bar = 20 * out(at(u, 0, .3)); r('#000', -6, -6, 412, 6 + bar); r('#000', -6, 225 - bar, 412, 6 + bar); // the bars of a film
  }
  // the picture that broke falls apart, with the box behind it. v: seconds since the box is shown
  const pieces = Array.from({ length: 34 }, (_, i) => ({ x: R(i, 21) * 400, y: R(i, 22) * 225, n: 12 + R(i, 23) * 22, a: R(i, 24) * 6 }));
  function broken(v) { if (v < 0 || v > 1.3) return; pieces.forEach((p, i) => { const k = out(at(v, 0, 1.3)), dx = (p.x - 200) * .9 * k, dy = (p.y - 112) * .6 * k + 210 * v * v, a = p.a + v * (R(i) - .5) * 9; alpha((1 - at(v, .6, 1.3)) * .85); g.save(); g.translate(p.x + dx, p.y + dy); g.rotate(a); g.scale(Math.max(.15, Math.abs(Math.cos(v * 5 + i))), 1); poly(ramp(R(i, 5)), [[-p.n, -p.n * .5], [p.n * .7, -p.n * .8], [p.n * .3, p.n]]); poly('#ffffff', [[-p.n * .7, -p.n * .4], [p.n * .4, -p.n * .6], [0, p.n * .2]]); g.restore(); }); alpha(1); }
  // which: the rank of the best box. x, y: where the box hangs
  root.FateCuts = { parts: { face: (...a) => face(...a), gleam, ramp }, DUR, TWO, THREE, draw(ctx, which, u, x, y) { g = ctx; which > 8 ? three(u) : two(u, x, y); alpha(1); }, broken(ctx, v) { g = ctx; broken(v); } };
})(globalThis);
