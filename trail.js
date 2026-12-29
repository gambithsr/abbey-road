// The long battle map: every area side by side on one road that scrolls sideways. All numbers are art pixels; style.css scales them with --p.
{
  const root = typeof window === 'undefined' ? globalThis : window;
  const H = 170, TOP = 40, STEP = 72, BLEND = 64; // BLEND: how far an area reaches over the one before it
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // where everything is: { key: { x, w, nodes: [[n, x, y]] } }, x is measured from the start of the road, the x of a node too
  function plan(areas, battles) {
    const out = {}; let x = 0, i = 0;
    for (const a of areas) {
      const l = battles.filter(f => f.area === a.key), pad = l.length < 2 ? 90 : 10, first = BLEND + pad, w = first + (l.length - 1) * STEP + pad + BLEND;
      out[a.key] = { x, w, nodes: l.map((f, j) => [f.n, x + first + j * STEP, Math.round(130 + 13 * Math.sin(i++ * 1.25))]) }; x += w - BLEND;
    }
    return out;
  }
  // the scene stands in the middle and is mirrored to both sides, the road lies on top
  function paint(scene, spot, road, blend = true, from = Math.round((spot.w - 400) / 2)) { // from: where the unmirrored scene starts
    const c = Art.canvas(spot.w, H), g = c.getContext('2d');
    for (let k = -2; k <= 2; k++) { g.save(); g.translate(from + k * 400, 0); if (k % 2) { g.translate(400, 0); g.scale(-1, 1); } g.drawImage(scene, 0, TOP, 400, H, 0, 0, 400, H); g.restore(); }
    for (const [color, grow] of [['#1c0a1c', 1], ['#fbeedb', 0]]) { g.fillStyle = color;
      for (let j = 1; j < road.length; j++) { const [, ax, ay] = road[j - 1], [, bx, by] = road[j], n = Math.round((bx - ax) / 9);
        for (let s = 0; s < n; s++) { const x = Math.round(ax + (bx - ax) * s / n - spot.x), y = Math.round(ay + (by - ay) * (1 - Math.cos(Math.PI * s / n)) / 2); if (x > -8 && x < spot.w + 8) { g.fillRect(x - 2 - grow, y - 1, 5 + grow * 2, 2); g.fillRect(x - 1 - grow, y - 1 - grow, 3 + grow * 2, 2 + grow * 2); } } } }
    if (blend) fade(g, BLEND, (x, y) => x / BLEND * 17 - .5 > BAYER[(y >> 1) % 4 * 4 + (x >> 1) % 4]);
    return c;
  }
  function fade(g, w, keep) { for (let y = 0; y < H; y += 2) for (let x = 0; x < w; x += 2) if (!keep(x, y)) g.clearRect(x, y, 2, 2); }
  // the end of what is known so far: the road runs into the dark
  function end(color) { const c = Art.canvas(BLEND + 30, H), g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, c.width, H); fade(g, BLEND, (x, y) => x / BLEND * 17 - .5 > BAYER[(y >> 1) % 4 * 4 + (x >> 1) % 4]); return c; }
  root.Trail = { plan, paint, end, H, BLEND };
}
