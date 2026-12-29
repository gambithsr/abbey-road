// The three challenge looks: Pyre (Fix), Void (Vartyes) and Truth (the Seer), each won by beating that challenge.
// They share one arrangement of the screens (.duel in style.css) and only differ in colours and pictures (.d-pyre, .d-void, .d-truth).
// skin() paints the backdrop and hands it to style.css, home() draws the home screen: the boss, facing the three travellers.
(function (root) {
  const make = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
  const random = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const LOOKS = {
    pyre: { name: 'Pyre', no: 4001, scene: 'hall', boss: 'x_fixBoss', dim: '#8a4a34', veil: '#140806', dark: .68, bits: ['#ff7a1f', '#ffc24a', '#e23a17'], glow: '#ff8a2a' },
    void: { name: 'Void', no: 4002, scene: 'void', boss: 'x_vartyesBoss', dim: '#7466c8', veil: '#05030d', dark: .58, bits: ['#b06bff', '#ff7be0', '#5a3cff'], glow: '#a05cff' },
    truth: { name: 'Truth', no: 4003, scene: 'truth', boss: 'x_seerBoss', dim: '#ffffff', veil: '#2a0d16', dark: .3, bits: ['#e0203c', '#ffffff', '#ff9db0'], glow: '#ff4d6a' },
  };
  const painted = {};
  // the scene of the challenge in the colour of the look
  function backdrop(k, veil = 1) {
    const L = LOOKS[k], [c, g] = make(400, 225); g.drawImage(root.Scenes.get(L.scene).c, 0, 0);
    if (k !== 'truth') { g.globalCompositeOperation = 'color'; g.globalAlpha = k === 'pyre' ? .8 : .35; g.fillStyle = L.dim; g.fillRect(0, 0, 400, 225); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.fillRect(0, 0, 400, 225); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = veil * L.dark; g.fillStyle = L.veil; g.fillRect(0, 0, 400, 225); g.globalAlpha = 1; return c;
  }
  // embers, shards or petals: a tile that can repeat in both directions
  function bits(k) {
    const [c, g] = make(240, 180), R = random(k.length * 97 + 11), L = LOOKS[k];
    for (let i = 0; i < 26; i++) { const x = R() * 232 | 0, y = R() * 172 | 0, s = 1 + (R() * 3 | 0); g.globalAlpha = .35 + R() * .5; g.fillStyle = L.bits[i % 3]; if (k === 'void') { g.fillRect(x, y, s + 2, s + 2); g.clearRect(x + 1, y + 1, s, s); } else if (k === 'truth') { g.fillRect(x, y, s, 1); g.fillRect(x + 1, y + 1, s, 1); } else g.fillRect(x, y, s > 2 ? 2 : 1, s); }
    return c;
  }
  function skin(k) {
    const s = document.documentElement.style, p = painted[k] ||= [backdrop(k), bits(k)].map(c => `url(${c.toDataURL()})`);
    s.setProperty('--backdrop', p[0]); s.setProperty('--bits', p[1]);
  }

  // ---------- home screen, 400 x 225: the boss stands on the left, twice as big as in battle ----------
  const homes = {};
  function tint(src, col) { const [c, g] = make(src.width, src.height); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function home(g, now, k) {
    const L = LOOKS[k], H = homes[k] ||= { back: backdrop(k, k === 'truth' ? 0 : .55), boss: root.Art.get(L.boss), aura: tint(root.Art.get(L.boss), L.glow) }, t = now / 1000;
    const W = H.boss.width * 2, T = H.boss.height * 2, x = 100 - W / 2, y = Math.round(232 - T + Math.sin(t * 1.3) * 2);
    g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.drawImage(H.back, 0, 0);
    const behind = { pyre: flames, void: orbit, truth: rays }[k]; behind(g, t, 0);
    g.globalAlpha = .22 + .1 * Math.sin(t * 2.2); for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [-2, -2], [2, -2]]) g.drawImage(H.aura, x + dx, y + dy, W, T);
    g.globalAlpha = 1; g.drawImage(H.boss, x, y, W, T); behind(g, t, 1);
    g.fillStyle = '#0a0408'; g.fillRect(0, 0, 400, 9); g.fillRect(0, 216, 400, 9); g.fillStyle = L.glow; g.fillRect(0, 9, 400, 1); g.fillRect(0, 215, 400, 1); // the picture stands between two bars
  }
  // Pyre: tongues of fire along the floor and sparks
  function flames(g, t, front) {
    const cols = ['#a81c10', '#e8481a', '#ff9a2e', '#ffe07a'];
    cols.forEach((c, i) => { g.globalAlpha = front ? .8 : .55; g.fillStyle = c; for (let x = 0; x < 400; x += 4) { const h = (front ? 15 : 46) * (1 - i * .24) * (.55 + .3 * Math.sin(x * .11 + t * 3 + front) + .3 * Math.sin(x * .37 - t * 5 + i)); if (h > 1) g.fillRect(x, Math.round(216 - h), 4, Math.ceil(h)); } });
    for (let i = 0; i < 34; i++) { if (i % 2 === front) continue; const life = (t * (.12 + i % 5 * .03) + i * .618) % 1; g.globalAlpha = 1 - life; g.fillStyle = cols[1 + i % 3]; g.fillRect(Math.round((i * 67 + Math.sin(t + i) * 12) % 400), Math.round(214 - life * 200), 2, 2); }
    g.globalAlpha = 1;
  }
  // Void: stones and light in rings around him, some of them in front
  function orbit(g, t, front) {
    for (let i = 0; i < 64; i++) {
      const ring = i % 3, a = i * 2.399 + t * (.5 - ring * .12), z = Math.sin(a); if ((z > 0) !== !!front) continue;
      const x = 100 + Math.cos(a) * (104 + ring * 34), y = 112 + z * (22 + ring * 12) - Math.cos(a) * 14, s = 2 + (i % 4 === 0) * 2 + (z > .5);
      g.globalAlpha = .5 + z * .4; g.fillStyle = ['#c58bff', '#ff7be0', '#6a4dff', '#f1dcff'][i % 4]; g.fillRect(Math.round(x), Math.round(y), s, s);
    }
    g.globalAlpha = 1;
  }
  // Truth: the crown of thorns turns behind him, petals fall
  function rays(g, t, front) {
    if (!front) { g.save(); g.translate(100, 74); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 + t * .12, r = 62 + (i % 2) * 22 + Math.sin(t * 1.6 + i) * 3; g.fillStyle = i % 2 ? '#e0203c' : '#8f0f26'; for (let q = 56; q < r; q += 2) { const w = Math.max(1, Math.round((r - q) / 7)); g.fillRect(Math.round(Math.cos(a) * q - w / 2), Math.round(Math.sin(a) * q - w / 2), w + 1, w + 1); } } for (let i = 0; i < 150; i++) { const a = i * Math.PI / 75; g.fillStyle = i % 5 ? '#c8182f' : '#ff9db0'; g.fillRect(Math.round(Math.cos(a) * 56) - 1, Math.round(Math.sin(a) * 56) - 1, 4, 4); } g.restore(); return; }
    for (let i = 0; i < 22; i++) { const life = (t * (.05 + i % 4 * .015) + i * .382) % 1, w = Math.abs(Math.cos(t * 1.5 + i)) * 4 + 1; g.globalAlpha = Math.min(1, (1 - life) * 3); g.fillStyle = i % 3 ? '#e0203c' : '#ffffff'; g.fillRect(Math.round((i * 53 + Math.sin(t * .8 + i) * 16 + life * 40) % 400), Math.round(10 + life * 205), Math.round(w), 2); }
    g.globalAlpha = 1;
  }
  root.Duels = { LOOKS, skin, home };
})(globalThis);
