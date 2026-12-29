// The Seer as a playable character: the sprite is the one from the story (npc-art.js), here are the icon of his skill and the emblem on his ultimate button.
(function (root) {
  const TAU = Math.PI * 2, range = (n, f) => Array.from({ length: n }, (_, i) => f(i)), f1 = x => x.toFixed(1), path = l => 'M' + l.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L') + 'Z';

  // The emblem: a ring of thorns with the six hearts in it, each in the colour of its land. The first `n` of them are awake, and with every one the great eye in the middle opens a little further
  const HEART = [[0, -4], [4, -9], [9, -9], [12, -5], [12, 0], [0, 13], [-12, 0], [-12, -5], [-9, -9], [-4, -9]], LEFT = [[0, -4], [-4, -9], [-9, -9], [-12, -5], [-12, 0], [-5, 0]], TOP = [[-9, -9], [-4, -9], [-6, -4], [-11, -4]], LOW = [[-5, 0], [5, 0], [0, 13]];
  const THORNS = path(range(48, i => { const a = i / 48 * TAU, k = [37.2, 45, 37.2, 38.4][i % 4]; return [50 + Math.cos(a + (i % 4 === 1 ? .05 : 0)) * k, 50 + Math.sin(a + (i % 4 === 1 ? .05 : 0)) * k]; })) + path(range(40, i => { const a = -i / 40 * TAU; return [50 + Math.cos(a) * 34.6, 50 + Math.sin(a) * 34.6]; }));
  function emblem(n) {
    const full = n >= 6, h = full ? 15 : 1.2 + n * 2.1, lid = s => `Q50 ${f1(50 + s * h * 2)}`, eye = `M28 50${lid(-1)} 72 50${lid(1)} 28 50Z`, id = 'eye' + n;
    const stones = root.Hearts.list.map(({ land, cols }, i) => { const a = i / 6 * TAU - Math.PI / 2, on = i < n; return `<g class="stone${on ? ' on' : ''}" transform="translate(${f1(50 + Math.cos(a) * 36)} ${f1(50 + Math.sin(a) * 36)})" style="--dark:${cols[0]};--main:${cols[1]};--lite:${cols[2]};--n:${i}"><g><path class="b" d="${path(HEART)}"/><path class="l" d="${path(LEFT)}"/><path class="t" d="${path(TOP)}"/><path class="d" d="${path(LOW)}"/></g></g>`; }).join('');
    return `<svg class="six${full ? ' full' : ''}" viewBox="0 0 100 100" role="img" aria-label="${n} of 6 hearts"><circle class="dark" cx="50" cy="50" r="36"/><path class="thorns" fill-rule="evenodd" d="${THORNS}"/><clipPath id="${id}"><path d="${eye}"/></clipPath><path class="white" d="${eye}"/><g clip-path="url(#${id})"><circle class="iris" cx="50" cy="50" r="11"/><circle class="iris2" cx="50" cy="50" r="7.5"/><path class="slit" d="M50 40L53 50L50 60L47 50Z"/><circle cx="46" cy="45.5" r="2" fill="#fff"/></g><path class="lid" d="${eye}"/>${range(5, i => { const x = 34 + i * 8, y = 50 - h * (1 - ((x - 50) / 22) ** 2); return `<path class="lid" d="M${x} ${f1(y)}L${f1(x + (x - 50) * .18)} ${f1(y - 4 - (full ? 2 : 0))}"/>`; }).join('')}${stones}</svg>`;
  }

  Object.assign(root.EmberIcons, {
    seer(p) { // a crown of thorns, and under it the ground breaks open
      p.e('#7a1024', 12, 10, 10, 5); p.e('#e0304a', 12, 9, 10, 4); p.e('#ff9aa8', 12, 9, 9, 3); p.e('#3a0c1c', 12, 9, 8, 2);
      for (const [x, y, X, Y] of [[3, 7, 0, 1], [7, 4, 5, 0], [12, 3, 12, 0], [17, 4, 19, 0], [21, 7, 23, 1]]) { p.l('#7a1024', x, y, X, Y, 3); p.l('#ff8a9a', x, y, X, Y, 1); }
      for (const [x, h] of [[4, 6], [9, 9], [14, 8], [19, 6]]) { p.t('#fff0f2', x, 23 - h, 2, 7, h + 1); p.t('#e0304a', x, 24 - h, 1, 5, h); p.r('#ffb0bc', x, 25 - h, 1, 3); }
      p.r('#ffffff', 5, 7, 3, 1); p.r('#ff5a7a', 11, 11, 3, 2);
    },
  });
  root.HeartsArt = { emblem };
})(globalThis);
