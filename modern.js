// The "Modern" look: white and see-through grey over full-size pictures of the world. Its arrangement of the screens is .modern in style.css, and nobody else shares it.
// skin() puts a scene behind every page, ground() continues the floor of a battle below the picture, home() draws the home screen.
(function (root) {
  const make = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; }, urls = {};
  const set = (name, key, draw) => document.documentElement.style.setProperty(name, `url(${urls[name + key] ||= draw().toDataURL()})`);
  const skin = key => set('--view', key, () => { const [c, g] = make(400, 225); g.drawImage(root.Scenes.get(key).c, 0, 0); return c; });
  const FLOOR = 60, ground = key => set('--ground', key, () => { const [c, g] = make(400, FLOOR); g.translate(0, FLOOR); g.scale(1, -1); g.drawImage(root.Scenes.get(key).c, 0, 225 - FLOOR, 400, FLOOR, 0, 0, 400, FLOOR); return c; });

  // ---------- home screen, 400 x 225: one place after the other, each drifting slowly ----------
  const PLACES = ['capital', 'coast', 'temple', 'laugh', 'oldwood'], STAY = 9, BLEND = 1.6;
  function home(g, now) {
    const t = now / 1000, i = Math.floor(t / STAY), part = t - i * STAY, show = (n, time, a) => { const z = 1.05 + time * .006, w = 400 * z, h = 225 * z; g.globalAlpha = a; g.drawImage(root.Scenes.get(PLACES[n % PLACES.length]).c, (400 - w) / 2 + (n % 2 ? 1 : -1) * time * .5, 225 - h, w, h); };
    g.imageSmoothingEnabled = false; show(i, part, 1); if (part > STAY - BLEND) show(i + 1, part - STAY, (part - STAY + BLEND) / BLEND);
    for (let j = 0; j < 40; j++) { const v = (t * (.02 + j % 5 * .007) + j * .618) % 1, s = j % 6 ? 1 : 2; g.globalAlpha = .75 * Math.sin(v * Math.PI); g.fillStyle = '#fff'; g.fillRect(Math.round((j * 71 + Math.sin(t * .5 + j) * 12 + 400) % 400), Math.round(220 - v * 215), s, s); }
    g.globalAlpha = 1;
  }
  root.Modern = { skin, ground, home };
})(globalThis);
