// How the seven power trees of the Guild boost look: all have the same nodes, but every element bends them into a shape of its own.
// The picture behind the nodes is 380 x 316; ui.js puts the buttons on top of it.
(function (root) {
  const K = Moves.kit, { PI, mix, R, range, alpha, r, light, line, glow, ring, spark, disc } = K, W = 380, H = 316, CX = 190, CY = 160, RX = 172, RY = 143;
  const tri = (a, n) => Math.abs(((a / (2 * PI) * n) % 1 + 1) % 1 * 2 - 1); // 1 at n directions, 0 between them
  const TOP = -PI / 2, arm = a => TOP + PI / 5 + a * 2 * PI / 5;
  // out: how far the ring goes in a direction (counted from the top), turn: how the arms bend on their way out (0 to 1)
  const FORM = {
    physical: { out: a => .85 + .15 * tri(a + PI, 5), turn: () => 0 }, // a five pointed star
    fire: { out: a => 1 - .13 * Math.sin(a / 2) ** 4 + .04 * Math.sin(a * 9), turn: q => .2 * Math.sin(q * 7) }, // flames
    ice: { out: a => .87 + .13 * tri(a, 6), turn: () => 0 }, // a snow crystal
    light: { out: a => .94 + .06 * Math.cos(a * 25), turn: () => 0 }, // rays
    wind: { out: () => .98, turn: q => .85 * q }, // a whirl
    spectral: { out: a => .95 + .05 * Math.cos(a * 8), turn: q => .2 * Math.sin(q * 11) }, // smoke
    void: { out: a => .88 + .12 * Math.abs(Math.cos(a * 2)), turn: q => -.75 * q * q }, // something that pulls the other way
  };
  const spots = {};
  // the middle of every node, by its number
  const place = el => spots[el] ||= Guild.nodes.map(n => {
    const f = FORM[el], end = f.turn(1); if (n.ring) { const a = arm(0) - PI / 5 + (n.id - 50 + .5) * PI / 25 + end, q = f.out(a - TOP); return [CX + Math.cos(a) * RX * q, CY + Math.sin(a) * RY * q]; }
    const q = n.major ? [.35, .64][n.major - 1] : .2 + (n.id % 10) * .073, a = (n.major ? TOP : arm(n.arm)) + f.turn(q), z = q * f.out(a - TOP), side = n.major ? 0 : n.id % 2 ? 6.5 : -6.5;
    return [CX + Math.cos(a) * RX * z - Math.sin(a) * side, CY + Math.sin(a) * RY * z + Math.cos(a) * side];
  });
  const mixed = (a, b, q) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - q) + parseInt(b.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  let g; const still = {};
  function night(el, col) { // the sky of an element, with its sign far behind the tree
    const c = Art.canvas(W, H), old = g; Moves.paint(g = c.getContext('2d'), { t: 0, E: null, move: { dur: 1, draw() {
      range(12, i => r(mixed('#08070f', mixed('#08070f', col, .2), 1 - Math.abs(i - 5.5) / 6), 0, i * 27, W, 27)); glow(mixed(col, '#08070f', .45), CX, CY, 190, .55); range(20, i => glow(col, R(i, 1) * W, R(i, 2) * H, 20 + R(i, 3) * 40, .05));
      g.fillStyle = col; alpha(.09); const p = new Path2D(root.Tree.glyph[el]); g.save(); g.translate(CX - 120, CY - 120); g.scale(12, 12); g.fill(p, 'evenodd'); g.restore();
      range(190, i => { alpha(.25 + .6 * R(i, 6)); r(i % 3 ? '#ffffff' : mixed(col, '#ffffff', .4), R(i, 4) * W, R(i, 5) * H, 1, 1); }); alpha(.16); for (const q of [.32, .6, .88]) ring(col, CX, CY, RX * q, RY * q, 1);
    } } }, 'draw'); g = old; return c;
  }
  // have: the unlocked nodes, way: those that would be unlocked next, open: the balance level
  function paint(ctx, el, col, have, way, lvl, t) {
    const P = place(el), sky = still[el] ||= night(el, col), L = new Set(way), on = id => have.has(id), dark = mixed(col, '#0a0814', .74); g = ctx; g.imageSmoothingEnabled = false;
    Moves.paint(ctx, { t: 0, E: null, move: { dur: 1, draw() {
      g.drawImage(sky, 0, 0); range(14, i => { alpha(.5 + .5 * Math.sin(t * 1.6 + i * 2)); spark('#ffffff', R(i, 11) * W, R(i, 12) * H, 1); }); alpha(1);
      const wire = (x1, y1, x2, y2, state, i) => { const c = state === 2 ? col : state === 1 ? '#ffffff' : state ? dark : '#2c2838'; line('#0a0814', x1, y1, x2, y2, 4); line(c, x1, y1, x2, y2, state === 2 ? 2 : 1); if (state === 2) { const q = (t * .55 + R(i)) % 1; r('#ffffff', mix(x1, x2, q) - 1, mix(y1, y2, q) - 1, 2, 2); } };
      for (const n of Guild.nodes) {
        const [x, y] = P[n.id]; if (!n.ring && !n.major && n.id % 10 === 0) wire(CX, CY, x, y, on(n.id) ? 2 : L.has(n.id) ? 1 : .5, n.id);
        for (const m of n.next) if (m > n.id) { const both = on(n.id) && on(m), next = (L.has(n.id) || on(n.id)) && (L.has(m) || on(m)); wire(x, y, ...P[m], both ? 2 : next ? 1 : Math.max(n.lvl, Guild.nodes[m].lvl) <= lvl ? .5 : 0, n.id + m); }
      }
      light(() => { glow(col, CX, CY, 44 + 3 * Math.sin(t * 2), .75); for (const id of have) glow(col, ...P[id], id > 99 ? 30 : 13, .4); }); disc('#0a0814', CX, CY, 20); disc(dark, CX, CY, 18); ring(col, CX, CY, 18, 18, 1);
      const s = root.Seer.stone(el, col, 12); g.drawImage(s, CX - (s.width >> 1), CY - (s.height >> 1) + Math.round(Math.sin(t * 1.7)));
    } } }, 'draw');
  }
  root.Tree = { W, H, place, paint, glyph: {} }; // glyph: the signs of the elements, from ui.js
})(globalThis);
