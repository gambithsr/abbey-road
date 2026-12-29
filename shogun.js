// The picture of the challenge "Challenging the shogun": Raiden Rei on the summit at night, with purple rain and lightning. The rules are in story.js (PRIZES, score), the page is in ui.js.
(function (root) {
  'use strict';
  const BOLT = [[0, 0], [7, 16], [1, 30], [11, 47], [4, 62], [15, 84]], EVERY = 5.5; // a lightning, and the seconds between two of them
  const wave = (n, k) => { const x = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; // the same "random" number for the same n
  // g: a canvas of 800 x 450, drawn as 400 x 225, t: seconds, pic: her sprite, aura: the same in one colour, won: how many rewards were reached, still: no movement
  function paint(g, t, pic, aura, won, still) {
    const n = Math.floor(t / EVERY), since = still ? 9 : t - n * EVERY, lit = since < .5 ? Math.max(0, 1 - since * 2) * (since > .1 && since < .17 ? .3 : 1) : 0;
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.drawImage(Scenes.get('summit').c, 0, 0); g.fillStyle = `rgba(12,4,38,${.62 - .4 * lit})`; g.fillRect(0, 0, 400, 225);
    if (lit) { const x = 20 + wave(n, 1) * 340; for (const [w, c] of [[5, '#a070ff80'], [2, '#f4ecff']]) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = lit; g.beginPath(); BOLT.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * (n % 2 ? 1 : -1), b * 1.3)); g.stroke(); } g.globalAlpha = 1; }
    const S = 1.5, w = pic.width * S, h = pic.height * S, X = 118 - w / 2 | 0, Y = 214 - h + (still ? 0 : Math.round(Math.sin(t * 1.6))), glow = g.createRadialGradient(118, 150, 8, 118, 150, 120);
    glow.addColorStop(0, `rgba(150,90,255,${.3 + won * .07 + (still ? 0 : .06 * Math.sin(t * 2.1))})`); glow.addColorStop(1, 'rgba(150,90,255,0)'); g.fillStyle = glow; g.fillRect(0, 20, 260, 205);
    g.fillStyle = '#07021acc'; g.beginPath(); g.ellipse(118, 215, w * .34, 7, 0, 0, 7); g.fill();
    g.globalAlpha = .55 + .45 * lit; for (const [x, y] of [[-2, 0], [2, 0], [0, -2]]) g.drawImage(aura, X + x, Y + y, w, h); g.globalAlpha = 1; g.drawImage(pic, X, Y, w, h);
    g.fillStyle = '#c0a0ff'; for (let i = 0; i < 90; i++) { const v = 150 + wave(i, 2) * 130, y = still ? wave(i, 3) * 225 : (wave(i, 3) * 260 + t * v) % 260 - 20, x = (wave(i, 4) * 460 - y * .22 + 460) % 460 - 30; g.globalAlpha = .16 + wave(i, 5) * .34; g.fillRect(x | 0, y | 0, 1, 5 + wave(i, 6) * 7 | 0); }
    for (let i = 0; !still && i < 4 + won * 2; i++) { const a = t * (1.4 + i * .23) + i * 2.1, k = (t * .5 + wave(i, 7)) % 1; g.globalAlpha = (1 - k) * .9; g.fillStyle = i % 2 ? '#ffffff' : '#c89aff'; g.fillRect(118 + Math.cos(a) * (w * .5) | 0, 208 - k * 130 | 0, 1 + (i % 3 === 0), 3); } // sparks that rise around her, more with every reward
    g.globalAlpha = 1;
  }
  root.ShogunArt = { paint };
})(globalThis);
