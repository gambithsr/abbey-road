// Draws the battle and turns clicks into engine calls. Plays the engine's events one after another.
{
  const { Battle, ELEMENTS } = Combat, $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GLYPH = {
    physical: 'M4 16 13 3l3-1-1 3-9 12zM3 12l5 5', fire: 'M10 1c1 4 6 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 2 2 3 3 1-2 1-4 0-7z', ice: 'M9 1h2v18H9zM1.7 6.4l1-1.7 15.6 9-1 1.7zM1.7 13.6l15.6-9 1 1.7-15.6 9z',
    thunder: 'M12 0 3 11h5l-2 9 11-12h-6l4-8z', light: 'M9 0h2v5H9zM9 15h2v5H9zM0 9h5v2H0zM15 9h5v2h-5zM3 1.6 6.6 5.200 5.200 6.600 1.600 3zM17 1.600 18.400 3 14.800 6.600 13.400 5.200zM5.200 13.400 6.600 14.800 3 18.400 1.600 17zM14.800 13.400 18.400 17 17 18.400 13.400 14.800zM10 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', wind: 'M2 6h10a2 2 0 1 0-2-2H8a4 4 0 1 1 4 4H2zM2 11h13a3 3 0 1 1-3 3h2a1 1 0 1 0 1-1H2z', spectral: 'M10 1a7 7 0 0 0-7 7v11l2.300-2 2.300 2 2.400-2 2.400 2 2.300-2 2.300 2V8a7 7 0 0 0-7-7zM7.500 6.500a1.500 2 0 1 1 0 4 1.500 2 0 0 1 0-4zM12.500 6.500a1.500 2 0 1 1 0 4 1.500 2 0 0 1 0-4z', void: 'M10 1a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6zM10 6.500a3.500 3.500 0 1 0 3.500 3.500h7A9 9 0 0 0 12 1.200z',
  };
  const icon = el => `<svg class="ico" viewBox="0 0 20 20" role="img" aria-label="${ELEMENTS[el].name}"><path d="${GLYPH[el]}" fill-rule="evenodd" fill="var(--${el})"/></svg>`;
  const HEX = Object.fromEntries(Object.keys(GLYPH).map(k => [k, getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim()]));

  const lazy = f => new Proxy({}, { get: (_, k) => f(k) });
  const being = k => Heroes[k] || Npcs[k] || GameData.enemies[k] || GameData.machines[k], drawn = k => Heroes[k] || Npcs[k]; // drawn: has a small sprite looking left
  const art = lazy(k => Art.get(k)), white = lazy(k => Art.tint(k, '#ffffff')), ice = lazy(k => Art.tint(k, '#8fdcff')), aura = lazy(k => Art.tint(k, HEX[being(k).element]));
  const { face, copy } = Art;
  const mirrors = {}; // sprites looking the other way, or lying on their back
  function turned(v) { return mirrors[v.key + !!v.flip + !!v.down + !!v.lies] ||= (() => { const s = art[v.key]; if (v.lies) { const c = Art.canvas(s.height, s.width - 14), g = c.getContext('2d'); g.translate(0, s.width - 6); g.rotate(-Math.PI / 2); g.drawImage(s, 0, 0); return c; }
    const c = Art.canvas(s.width, s.height), g = c.getContext('2d'); g.translate(v.flip ? s.width : 0, v.down ? s.height : 0); g.scale(v.flip ? -1 : 1, v.down ? -1 : 1); g.drawImage(s, 0, 0); return c; })(); }

  const flippedAuras = {}, auraFlipped = lazy(k => flippedAuras[k] ||= (() => { const s = aura[k], c = Art.canvas(s.width, s.height), g = c.getContext('2d'); g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return c; })());
  const HERO_POS = [[250, 162], [288, 178], [326, 194], [364, 210]], FOE_POS = [[48, 166], [122, 186], [198, 168]];
  let b, save = Story.fresh(), fightNo = 1, scene = Scenes.get('forest'), view, sel, target, ally, queue, busy, casting = null, aimed = null, byHand = new Set(), gen = 0, auto = false, speed = 1, telling = false, voice = null;

  const spot = (key, slot, king) => { const d = GameData.enemies[key]; return key === 'harloBoss' ? [60, 176] : key === 'tentacle' ? { 0: [38, 213], .5: [76, 222], 1.5: [160, 222], 2: [200, 213] }[slot] : key === 'barnabyBoss' ? [148, 206] : d.big ? [112, 208] : d.elite ? [120, 192] : king ? [[36, 164], , [204, 166]][slot] : FOE_POS[slot]; };
  const counted = d => d.hearts ? 'hearts' : d.cogs ? 'cogs' : 'energy'; // what an ultimate needs
  const looksLike = u => u.form || u.key; // the Timekeeper is still Chronos
  const wideModern = () => opts.style === 'modern' && document.documentElement.classList.contains('wide'); // the turn order stands on the left of the picture there, so the enemies move aside
  const pos = u => { const [x, y] = place(u); return u.side === 'enemy' && wideModern() ? [Math.round(30 + x * .88), y] : [x, y]; };
  const place = u => u.machine ? (([x, y]) => [x - 26, Math.min(221, y + 24)])(HERO_POS[Math.floor(u.slot)]) : u.side === 'hero' ? HERO_POS[u.slot] : spot(u.key, u.slot, b.S.units.some(x => x.side === 'enemy' && GameData.enemies[x.key].elite));
  const nap = ms => new Promise(r => setTimeout(r, ms)), reading = () => !!document.querySelector('dialog[open]');
  const wait = async ms => { await nap(ms / speed); while (reading()) await nap(80); }; // the battle pauses while a window is open
  const heroes = () => b.S.units.filter(u => u.side === 'hero' && !u.machine);
  const nameOf = id => view[id]?.name || '';

  // ---------- canvas ----------
  const ctx = $('#scene').getContext('2d'); ctx.imageSmoothingEnabled = false;
  let parts = [], shake = 0, last = performance.now(), lives = [], dim = 0; // lives: move animations that are playing (moves.js)
  const spotOf = v => { const s = art[v.key], hero = v.side === 'hero'; return { x: v.x, y: v.y, w: hero ? 34 : Math.min(s.width, 84), h: s.height, c: v.y - s.height / 2 }; };
  function launch(move, v, T, seed = 0) { const alive = side => Object.values(view).filter(x => x.side === side && !x.dead).sort((x, y) => x.x - y.x).map(spotOf), foe = v.side === 'enemy' && GameData.enemies[v.key], f = { move, t: 0, v, E: { s: spotOf(v), T: T.map(spotOf), A: alive('hero'), F: alive('enemy'), v: foe.element === 'void', ill: foe && v.key.startsWith('a_'), p: v.phase, col: HEX[foe.element], seed } }; if (f.E.T.length) lives.push(f); return f; }
  function animate(dt) { // moves the clock of every animation, and the characters who jump or run in one
    const k = reading() ? 0 : dt * speed; for (const v of Object.values(view || {})) { v.ox = v.oy = 0; v.seen = 1; const p = v.power; if (p) { p.t += k; p.k += (p.to - p.k) * Math.min(1, k * 9); if (!p.to && p.k < .02) v.power = null; } }
    let to = dark ? .82 : Object.values(view || {}).some(v => v.power?.to === 1) ? .5 : 0;
    lives = lives.filter(f => { f.t += k; if (f.t >= f.move.dur) return false; if (f.move.move) { const [x, y, a = 1] = f.move.move(f.t, f.E); f.v.ox = x; f.v.oy = y; f.v.seen = a; } to = Math.max(to, f.t < f.move.dur - .3 ? f.move.dim || 0 : 0); return true; });
    if (b && !telling) for (const el of $('#units').children) { const v = view[el.dataset.id], at = v && (v.ox || v.oy) ? `${v.ox / 4}cqw ${v.oy / 4}cqw` : ''; if (el._at !== at) el.style.translate = el._at = at; } // bars and icons go along
    dim += (to - dim) * Math.min(1, dt * 8);
  }
  const paint = layer => { for (const f of lives) Moves.paint(ctx, f, layer); };
  const power = behind => { for (const v of Object.values(view || {})) if (v.power && !v.dead) Moves.aura(ctx, v.power.t, v.power.k * v.seen, { x: v.x + v.ox, y: v.y + v.oy, c: v.y + v.oy - art[v.key].height / 2 }, HEX[being(v.key).element], aura[v.key], behind); };
  const motes = Array.from({ length: 26 }, (_, i) => ({ x: (i * 97) % 400, y: 60 + (i * 53) % 150, p: i }));
  const glow = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1; };
  // the music that fits the screen: battles and story scenes have the music of their area, everything else that of the map
  const TUNE = { volcano: 'siege', icecave: 'village', quarry: 'clock', canyon: 'fleet', sanctum: 'temple', crypt: 'maze', wastes: 'void', hall: 'capital', ruins: 'void', rift: 'void', ship: 'coast', arena: 'coast', harbour: 'coast', valley: 'coast', river: 'maze', garden: 'maze', climb: 'temple', tea: 'candy', gate: 'candy', circus: 'laugh', castle: 'laugh', nest: 'heart', oldwood: 'hamlet', oldcourt: 'oldjoy', hourhall: 'oldjoy', sungate: 'alria', oldclock: 'alria', oldcyber: 'alria', patches: 'siege', clockyard: 'proving', sundown: 'proving', northsea: 'coast', redglow: 'trench', yamatonight: 'yamato', palace: 'shogun', sliced: 'shogun', summit: 'shogun', gorge: 'cliffs', xmaslair: 'siege', falling: '', hole: 'heart', guild: null, camp: null };
  const music = () => { if (!$('#bye').hidden) return null; if (!$('#seer').hidden || !$('#fates').hidden) return !$('#seer').hidden && actPick === Story.HAPPY ? 'xmas' : 'seer'; if (!$('#gates').hidden) return 'proving'; if (!$('#shogun').hidden) return 'shogun'; if ($('#game').hidden) return !$('#map').hidden && page === 'events' ? 'xmas' : 'map'; if (/^xmas/.test(scene.key)) return TUNE[scene.key] || 'xmas'; return TUNE[scene.key] ?? (Sound.TRACKS[scene.key] ? scene.key : fight(fightNo).area || 'map'); };
  let zone = 0; // the snow zone of Santa Vanessa lies on the ground for as long as she has it
  function snowZone(dt, now) {
    const on = !telling && b && b.S.units.some(u => u.hp > 0 && u.fx.some(f => f.k === 'snow')); zone = Math.min(1, Math.max(0, zone + (on ? dt : -dt) * 1.5)); if (!zone) return;
    Moves.paint(ctx, { t: 0, E: null, move: { dur: 1, draw: () => Moves.holiday.groundOf(calm ? 0 : now / 1000, zone) } }, 'draw');
  }
  function frame(now) {
    const dt = Math.min(50, now - last) / 1000; last = now; Sound.play(music());
    if (!$('#guild').hidden) { drawTree(now); return requestAnimationFrame(frame); } if (!$('#gates').hidden) { drawGates(now); return requestAnimationFrame(frame); } if (!$('#shogun').hidden) { ShogunArt.paint($('#shoView').getContext('2d'), now / 1000, art.x_raiden, aura.x_raiden, reached(), calm); return requestAnimationFrame(frame); } if (!$('#home').hidden) { drawHome(now); return requestAnimationFrame(frame); } if (!$('#seer').hidden) { drawSeer(now); return requestAnimationFrame(frame); } if (!$('#fates').hidden) { drawFates(now); return requestAnimationFrame(frame); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (shake > 0 && !calm) { ctx.translate(Math.round(Math.sin(now / 17) * shake), Math.round(Math.cos(now / 13) * shake * .6)); shake = Math.max(0, shake - dt * 14); }
    ctx.drawImage(scene.c, 0, 0); animate(dt);
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, c, a] of scene.glows) glow(x, y, r, c, a + (calm ? 0 : Math.sin(now / 260 + x) * a * .14));
    ctx.globalCompositeOperation = 'source-over';
    for (const v of Object.values(view || {})) { // story: walking and fading in
      if (v.grow && !v.dead) { v.fade = Math.min(1, v.fade + dt * 4); if (v.fade === 1) v.grow = false; }
      if (v.toX === undefined) continue; const dx = v.toX - v.x, dy = v.toY - v.y, d = Math.hypot(dx, dy), k = d < .5 ? 1 : Math.min(1, dt * v.pace / d); v.x += dx * k; v.y += dy * k; v.walks = d > 1;
    }
    if (dive) drawDive(now); if (anchor) drawAnchor(dt); if (hole) drawHole(now, dt); if (crack) drawCracks(now);
    if (duel && b && !telling) drawDuel(now, dt);
    if (dim > .01) { ctx.globalAlpha = dim; ctx.fillStyle = '#0a0414'; ctx.fillRect(-12, -12, 424, 249); ctx.globalAlpha = 1; }
    snowZone(dt, now); if (orbs) drawOrbs(now, dt, true); paint('back'); power(true);
    let front = scene.front; const cover = () => { ctx.globalAlpha = 1; ctx.drawImage(front.c, 0, 0); front = null; };
    const list = Object.values(view || {}).filter(v => v.fade > 0).sort((p, q) => p.y - q.y);
    for (const v of list) {
      if (front && v.y > front.y) cover();
      const s = v.flip || v.down || v.lies ? turned(v) : art[v.key], big = s.width > 60, dir = v.side === 'hero' ? -1 : 1;
      v.lunge += (v.lungeTo - v.lunge) * Math.min(1, dt * 14); v.flash = Math.max(0, v.flash - dt * 6);
      if (v.dead) v.fade = Math.max(0, v.fade - dt * 1.8);
      const bob = calm || v.frozen || v.dead || v.down || v.lies ? 0 : v.walks ? -Math.round(Math.abs(Math.sin(now / 80)) * 3) : Math.round(Math.sin(now / 420 + v.slot * 1.7 + (dir > 0 ? 2 : 0)) * .9);
      const hero = v.side === 'hero', el = hero && being(v.key).element, full = hero && !v.machine && !v.dead && v.energy >= v.maxEnergy;
      if (full && !v.full) { v.readyAt = now; float(v, 'Ultimate ready', 'word', HEX[el]); } v.full = full;
      const x = Math.round(v.x + dir * v.lunge - s.width / 2 - (v.flash > 0 ? dir * v.flash * 4 : 0) + v.ox), y = Math.round(v.y - s.height + (v.broken ? 3 : 0) + v.oy);
      ctx.globalAlpha = v.oy < -150 || v.air || dive ? 0 : .4 * v.fade * v.seen; ctx.fillStyle = '#1c0a1c'; ctx.beginPath(); ctx.ellipse(v.x + dir * v.lunge + v.ox, v.y - 1, s.width * .36, big ? 7 : 4, 0, 0, 7); ctx.fill();
      if (full) readyAura(v, el, now, dt, x, y + bob);
      if (!hero && (v.phase > 1 || /^[vx]_/.test(v.key))) { ctx.globalAlpha = v.fade * (v.phase > 1 ? .75 : .45); const o = v.phase > 1 ? 2 : 1; for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o]]) ctx.drawImage(aura[v.key], x + dx, y + bob + dy, s.width, s.height - bob); if (v.phase > 1 && !calm && Math.random() < dt * 24) parts.push({ x: v.x + (Math.random() - .5) * s.width * .8, y: v.y - Math.random() * 30, vx: 0, vy: -40 - Math.random() * 40, life: .5 + Math.random() * .6, s: 2, c: HEX[GameData.enemies[v.key].element] }); }
      if (v.ghost) { ctx.globalAlpha = v.fade * .5; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) ctx.drawImage(v.flip ? auraFlipped[v.key] : aura[v.key], x + dx, y + bob + dy); }
      ctx.globalAlpha = v.fade * v.seen * (v.ghost ? .7 : 1); if (dive) tumble(v, s, x, y, now); else ctx.drawImage(s, x, y + bob, s.width, s.height - bob);
      if (v.flash > 0) { ctx.globalAlpha = v.flash * .8 * v.fade; ctx.drawImage(white[v.key], x, y + bob, s.width, s.height - bob); }
      ctx.globalAlpha = 1;
      if (v.frozen) { ctx.globalAlpha = .55; ctx.drawImage(ice[v.key], x, y, s.width, s.height); ctx.globalAlpha = 1; }
      if (v.shield > 0) { ctx.globalAlpha = .5; ctx.strokeStyle = '#d9f4ff'; ctx.beginPath(); ctx.ellipse(v.x + dir * v.lunge + v.ox, v.y + v.oy - s.height / 2, s.width * .5, s.height * .58, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      if ((telling ? voice === v : b?.S.turn === v.id) && !v.dead) { ctx.fillStyle = '#fbeedb'; const t = Math.round(v.y - s.height - 7 + (calm ? 0 : Math.sin(now / 160))); if (v.side === 'hero' || telling) for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(v.x) - 3 + i, t + i, 7 - 2 * i, 1); }
    }
    if (front) cover(); if (orbs) drawOrbs(now, dt, false);
    power(false); paint('draw');
    ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter(p => (p.life -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; ctx.globalAlpha = Math.min(1, p.life * 3); ctx.fillStyle = p.c; if (p.len) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.len / 2, -1, p.len, p.s); ctx.restore(); } else ctx.fillRect(p.x | 0, p.y | 0, p.s, p.s); }
    if (!calm) for (const m of motes) { ctx.globalAlpha = .25 + .25 * Math.sin(now / 700 + m.p); ctx.fillStyle = scene.mote; if (scene.snow) ctx.fillRect(((m.x + now / 60) % 400) | 0, ((m.y * 3 + now / 34 + m.p * 9) % 225) | 0, 2, 2); else ctx.fillRect(((m.x + now / 90) % 400) | 0, (m.y + Math.sin(now / 900 + m.p) * 6) | 0, 1, 1); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }
  // two people sparring behind the battle
  let duel = null;
  let hole = null, crack = null, orbs = null, dark = false, anchor = null, dive = 0; // orbs: the six orbs of The Will; dark: the fires are out; anchor: the one that comes out of the sky; dive: everybody falls; story: the hole in the sky, and the cracks when the void shatters
  const redHole = r => ({ x: 200, y: 84, r, to: 30, red: true }), sky = n => { const f = fight(n); hole = f.hole ? redHole(30) : null; crack = null; orbs = f.orbs ? circle(f.orbs) : null; dark = false; anchor = null; dive = 0; };
  const circle = at => ({ k: orbs?.k || 0, p: orbs?.p || Array.from({ length: 6 }, () => ({})), at });
  function drawOrbs(now, dt, behind) { // drawn in two halves, so that they pass behind whoever they circle
    const o = orbs, name = typeof o.at === 'string' && o.at !== 'hole', v = name ? who(o.at) : null; if (name && !v) return; // whoever they circle is not here yet
    const t = calm ? 0 : now / 1000, [cx, cy, rx, ry, spin] = v ? art[v.key].height > 70 ? [v.x, v.y - 58, 68, 20, .8] : [v.x, v.y - 30, 38, 11, 1.1] : o.at === 'hole' ? [200, 84, 42, 42, .5] : [...o.at, 46, 16, .35];
    if (behind) { o.k += ((o.out ? 0 : 1) - o.k) * Math.min(1, dt * (o.out ? 5 : 2.5)); if (o.out && o.k < .03) { orbs = null; return; } }
    o.p.forEach((q, i) => {
      if (behind) { const a = t * spin + i * Math.PI / 3, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; if (q.x === undefined) Object.assign(q, { x, y }); const k = calm ? 1 : Math.min(1, dt * 4); q.x += (x - q.x) * k; q.y += (y - q.y) * k; q.far = Math.sin(a) < 0 && !!v; }
      if (q.far !== behind) return; const x = Math.round(q.x), y = Math.round(q.y), red = !v; glow(x, y, 15, red ? '#ff3a5a' : '#e07aff', .8 * o.k); ctx.globalAlpha = o.k;
      const half = up => { ctx.fillStyle = red ? '#ffc0c8' : '#ffd6ff'; for (let j = 0; j < 22; j++) { const b = j / 21 * Math.PI + (up ? Math.PI : 0); ctx.fillRect(Math.round(x + Math.cos(b) * 10), Math.round(y + Math.sin(b) * 3 - Math.cos(b)), 1, 1); } };
      half(true); for (const [c, n] of [['#2a0a24', 5], [red ? '#b01838' : '#a04cc0', 4], [red ? '#ff6a80' : '#e6a0ff', 2]]) { ctx.fillStyle = c; for (let j = -n; j <= n; j++) { const w = Math.round(Math.sqrt(n * n - j * j)); ctx.fillRect(x - w - (n < 3 ? 1 : 0), y + j - (n < 3 ? 1 : 0), 2 * w + 1, 1); } } ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, y - 2, 1, 1); half(false);
    }); ctx.globalAlpha = 1;
  }
  function drawHole(now, dt) {
    hole.r += (hole.to - hole.r) * (calm ? 1 : Math.min(1, dt * 2.2)); const { x, y, red } = hole, tone = red ? ['#ff2a44', '#a01028', '#ffb0a0', '#1c0206', '#ff6a7a'] : ['#a040ff', '#7a2fc8', '#ff9af0', '#05020c', '#c080ff'], n = Math.round(hole.r), row = (c, k) => { ctx.fillStyle = c; for (let i = -k; i <= k; i++) { const w = Math.round(Math.sqrt(k * k - i * i)); if (y + i >= 0 && y + i < 225) ctx.fillRect(x - w, y + i, 2 * w, 1); } };
    glow(x, y, n * 2 + 12, tone[0], .5); ctx.globalAlpha = 1; row(tone[1], n + Math.ceil(n / 9)); row(tone[2], n + (n > 5 ? 1 : 0)); row(tone[3], n); if (red && !calm) for (let i = 0; i < 40; i++) { const t = (i / 40 + now / 5200) % 1, a = i * .52 + now / 900 + t * 5; ctx.fillStyle = i % 3 ? '#8a1024' : '#e0405a'; ctx.fillRect(Math.round(x + Math.cos(a) * n * (1 - t) * .94), Math.round(y + Math.sin(a) * n * (1 - t) * .94), 2, 1); }
    ctx.fillStyle = tone[4]; for (let i = 0; i < 26; i++) { const t = calm ? .5 : (now / 1400 + i / 26) % 1, a = i * 2.4 + t * 2.5, k = n + (1 - t) * (10 + n * .7); ctx.fillRect(Math.round(x + Math.cos(a) * k), Math.round(y + Math.sin(a) * k), 2, 2); }
  }
  function drawAnchor(dt) { // falls until it sticks in the ground, its chain leads up into the clouds
    anchor.y = Math.min(anchor.to, anchor.y + dt * 620); const { x, y } = anchor, box = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(a), Math.round(b), w, h); }; ctx.globalAlpha = 1;
    for (let i = 0; y - 74 - i * 9 > -12; i++) { const Y = y - 74 - i * 9; if (i % 2) { box('#1a0e1e', x - 2, Y, 5, 12); box('#8fa3bb', x - 1, Y + 1, 3, 10); } else { box('#1a0e1e', x - 5, Y, 11, 11); box('#c3d0de', x - 4, Y + 1, 9, 9); box('#566a84', x - 1, Y + 3, 3, 5); } }
    const part = grow => { const c = grow ? ['#1a0e1e', '#1a0e1e'] : ['#6f849e', '#a9bbce'], g = grow; box(c[0], x - 5 - g, y - 62 - g, 11 + 2 * g, 70 + 2 * g); box(c[1], x - 5, y - 62, 4, 70); box(c[0], x - 24 - g, y - 50 - g, 49 + 2 * g, 8 + 2 * g); box(c[1], x - 24, y - 50, 49, 3); for (let i = 0; i <= 40; i++) { const a = Math.PI * (.08 + .84 * i / 40), k = 34; box(c[i > 24 ? 1 : 0], x + Math.cos(a) * k - 5 - g, y - 20 + Math.sin(a) * k * .8 - 5 - g, 10 + 2 * g, 10 + 2 * g); } for (const d of [-1, 1]) for (let i = 0; i < 12; i++) box(c[d < 0 ? 1 : 0], x + d * 34 - (12 - i) - g, y - 32 + i - g, (12 - i) * 2 + 2 * g, 1 + 2 * g); };
    part(1); part(0); box('#d3dfec', x - 4, y - 72, 9, 3); if (y < anchor.to) return; box('#3f7a3a', x - 46, y + 6, 92, 4); for (let i = 0; i < 16; i++) box(i % 2 ? '#6b4a34' : '#4f3526', x - 48 + i * 6, y + 2 + (i * 7) % 6, 8, 8);
  }
  function drawDive(now) { // clouds and wind rush upwards
    const t = calm ? 0 : (now - dive) / 1000; ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const z = .4 + (i * 37 % 10) / 8, x = i * 71 % 430 - 15, y = 300 - (t * 210 * z + i * 83) % 380, w = 26 * z; ctx.fillStyle = i % 3 ? '#ffffff' : '#dcebf8'; ctx.globalAlpha = .35 + .3 * z; for (const [dx, dy, a, b] of [[-w, 0, w * 2, 9 * z], [-w * .7, -7 * z, w * 1.1, 8 * z], [-w * .1, -11 * z, w * .7, 12 * z]]) ctx.fillRect(Math.round(x + dx), Math.round(y + dy), Math.round(a), Math.round(b)); }
    ctx.globalAlpha = .55; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 34; i++) { const y = 240 - (t * (520 + i % 5 * 60) + i * 53) % 300; ctx.fillRect(i * 47 % 400, Math.round(y), 1, 16 + i % 4 * 8); } ctx.globalAlpha = 1;
  }
  function tumble(v, s, x, y, now) { // somebody who falls: turning slowly, up and down in the wind
    const t = calm ? 0 : now / 1000, i = v.slot; ctx.save(); ctx.translate(Math.round(x + s.width / 2 + Math.sin(t * 1.3 + i * 2) * 7), Math.round(y + s.height / 2 + Math.cos(t * 1.7 + i * 1.6) * 8)); ctx.rotate(Math.sin(t * .9 + i * 1.9) * .7 + (i % 2 ? .5 : -.6)); ctx.drawImage(s, -s.width / 2, -s.height / 2); ctx.restore();
  }
  function drawCracks(now) {
    const t = calm ? 1 : Math.min(1, (now - crack.at) / 1600); ctx.lineCap = 'round';
    for (const [c, w] of [['#ffb84a', 5], ['#fff6d0', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.globalAlpha = w > 2 ? .5 : 1; for (const l of crack.lines) { ctx.beginPath(); l.slice(0, 1 + Math.ceil((l.length - 1) * t)).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } }
    ctx.globalAlpha = .16 * t; ctx.fillStyle = '#fff0b0'; ctx.fillRect(0, 0, 400, 225); ctx.globalAlpha = 1;
  }
  const cracks = () => Array.from({ length: 15 }, (_, i) => { let a = i / 15 * 6.28 + Math.random() * .3, x = 206, y = 56; const l = [[x, y]]; for (let j = 0; j < 13; j++) { a += (Math.random() - .5) * .9; x += Math.cos(a) * 24; y += Math.sin(a) * 20; l.push([x, y]); a += ((i / 15 * 6.28) - a) * .5; } return l; });
  function drawDuel(now, dt) {
    const t = now / 1000 % 1.5, hit = calm ? 0 : Math.max(0, 1 - Math.abs(t - .3) * 6), [l, r] = duel;
    ctx.globalAlpha = 1; ctx.drawImage(turned({ key: l, flip: true }), Math.round(286 + hit * 5), 92); ctx.drawImage(art[r], Math.round(338 - hit * 17), 92);
    if (hit > .8 && Math.random() < dt * 40) for (let i = 0; i < 4; i++) parts.push({ x: 340, y: 124, vx: (Math.random() - .5) * 90, vy: -Math.random() * 70, g: 120, life: .35, s: 2, c: i % 2 ? '#ffb84a' : '#fff' });
  }
  function shoot(v) { // the void arrow
    const x = v.x - 10, y = v.y - art[v.key].height * .6; parts.push({ x: x - 190, y: y - 80, vx: 760, vy: 320, life: .25, len: 34, a: .4, s: 3, c: '#ff6bd0' });
    return nap(calm ? 0 : 230).then(() => { v.flash = 1; shake = 9; burst(v, 'void', 60, 170); });
  }
  // an ultimate is ready: a pillar of light once, then a turning rune, rising sparks and a glowing outline
  function readyAura(v, el, now, dt, x, y) {
    const c = HEX[el], t = (now - v.readyAt) / 700, cx = v.x - v.lunge, spin = calm ? 0 : now / 900;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (t < 1 && !calm) { const w = 34 * (1 - t) + 4; ctx.globalAlpha = .75 * (1 - t); ctx.fillStyle = c; ctx.fillRect(Math.round(cx - w / 2), 0, Math.round(w), v.y); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(cx - w / 6), 0, Math.round(w / 3), v.y); ctx.globalAlpha = 1 - t; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, v.y - 1, 60 * t, 18 * t, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = .75; ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(cx, v.y - 1, 25, 8, 0, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = spin + i * Math.PI / 4; ctx.fillRect(Math.round(cx + Math.cos(a) * 20) - 1, Math.round(v.y - 1 + Math.sin(a) * 6), i % 2 ? 2 : 4, 1); }
    ctx.restore();
    ctx.globalAlpha = calm ? .8 : .6 + .4 * Math.sin(now / 180); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0], [0, -2]]) ctx.drawImage(aura[v.key], x + dx, y + dy);
    ctx.globalAlpha = 1;
    if (!calm && Math.random() < dt * 16) parts.push({ x: cx + (Math.random() - .5) * 44, y: v.y - 2, vx: 0, vy: -30 - Math.random() * 40, life: .5 + Math.random() * .5, s: 1 + (Math.random() * 2 | 0), c });
  }
  function burst(v, el, n = 16, power = 70) {
    if (calm) n = 4; const c = HEX[el] || '#fff', y = v.y - art[v.key].height / 2;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = power * (.3 + Math.random()); parts.push({ x: v.x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 90, life: .3 + Math.random() * .4, s: 1 + (Math.random() * 3 | 0), c: i % 4 ? c : '#fff' }); }
    parts.push({ x: v.x, y, vx: 0, vy: 0, life: .22, s: 3, len: power * .7, a: -.8 + Math.random() * .5, c: '#fff' });
  }

  // ---------- page ----------
  function toView(u) { const [x, y] = pos(u); return { id: u.id, key: looksLike(u), side: u.side, away: !!u.away, machine: u.machine, slot: u.slot, name: u.name, maxEnergy: u.maxEnergy, x, y, lunge: 0, lungeTo: 0, flash: 0, fade: u.hp > 0 && !u.away ? 1 : 0, dead: u.hp <= 0 || !!u.away }; }
  function sync() { // copy the engine's current state onto the screen
    for (const id in view) if (!b.unit(id)) delete view[id];
    for (const u of b.S.units) { const v = view[u.id] ||= toView(u); Object.assign(v, { key: looksLike(u), away: !!u.away, name: u.name, hp: u.hp, max: b.stat(u, 'hp'), shield: b.shieldOf(u), tough: u.tough, cata: u.cata, broken: u.broken, energy: u.energy, frozen: u.fx.some(f => f.skip), phase: u.phase, fx: u.fx }); v.dead = u.hp <= 0 || v.away; }
  }
  // every lasting effect as an icon, buffs first; the number counts stacks
  const badge = (k, good, n, name) => `<span class="fi" title="${name}"><img src="${Icons.fx(k, good)}" alt="${name}">${n > 1 ? `<em>${n}</em>` : ''}</span>`;
  const ability = (u, k) => { const a = b.move(u, k); return a.again && b.machineOf(u) ? a.again : a; }; // a tinkerer's skill reads differently while the machine stands
  const better = (u, k) => ability(u, k) === b.def(u).enhanced || u.shifted && b.def(u).shift[k] === ability(u, k), sharp = (u, k) => Icons.skill(looksPlus(u.key, k, better(u, k))), looksPlus = (key, k, plus) => key + (plus ? k === 'basic' && Heroes[key].shift ? '+b' : '+' : ''); // better: an enhanced action is ready
  const spoken = (u, kind, a = ability(u, kind)) => Gates.reword(a.desc, b.taught(u, kind)); // with the numbers a lesson of the masters has changed
  const pointText = (u, k) => { const d = b.def(u), a = ability(u, k); if (u.shifted && d.shift[k] === a) return k === 'basic' ? 'Enhanced, +1 point' : `${u.mem.marks || 0} of ${Chronos.COST} cogs`; if (d.enhanced?.second && a === d.enhanced) return 'Skill 2, 1 point'; if (d.skill.free && a === d.skill) return 'Skill, free, one more turn'; if (a === d.enhanced) return d.enhanced.free ? 'Enhanced, free' : d.enhanced.when ? 'Enhanced, +1 point' : `Enhanced, ${k === 'basic' ? 'no' : '1'} point, ${b.fx(u, 'enhanced').stacks} left`; return k === 'basic' ? 'Basic, +1 point' : d.skill.quick ? `Skill, 1 point, ${b.canUse(u, k) || b.S.sp < 1 ? 'the turn goes on' : 'in use'}` : 'Skill, 1 point'; };
  const fxIcons = v => { const l = (v.fx || []).filter(f => f.name).sort((x, y) => (y.kind === 'buff') - (x.kind === 'buff')).map(f => badge(f.k, f.kind === 'buff', f.stacks, f.name)), d = being(v.key), n = b.unit(v.id)?.mem.marks; if (v.side === 'hero' && d.markName && n) l.unshift(badge(d.markName.toLowerCase(), true, n, d.markName)); return l.join(''); };
  const fxTags = v => (v.fx || []).filter(f => f.name).map(f => `<b class="${f.kind === 'buff' ? 'good' : ''}" title="${f.name}"><img src="${Icons.fx(f.k, f.kind === 'buff')}" alt=""><span>${f.name}</span>${f.stacks > 1 ? ' ×' + f.stacks : ''}${f.turns ? ' ' + f.turns : ''}</b>`).join('');
  const pct = (a, m) => `transform:scaleX(${m ? Math.max(0, Math.min(1, a / m)) : 0})`;
  const filled = (e, v) => { e.firstChild.style.cssText = pct(v.cata, Combat.CATA.full); e.classList.toggle('full', v.cata >= Combat.CATA.full); };
  const hpText = v => v.key === 'x_raiden' ? '???' : `${Math.ceil(v.hp)} / ${Math.round(v.max)}`;
  const actor = () => b.S.phase === 'input' ? b.unit(b.S.turn) : null;
  const aiming = () => { const u = casting ? null : actor(); return u && b.move(u, sel).target === 'ally' ? 'ally' : 'enemy'; };
  function fixTargets() {
    const foes = b.side('enemy').sort((x, y) => x.slot - y.slot);
    if (!foes.some(e => e.id === target)) target = (foes.find(e => b.def(e).elite) || foes[0])?.id;
    const u = actor(); if (u && b.move(u, sel).target === 'ally') { const l = b.targets(u, sel); if (!l.some(x => x.id === ally)) ally = b.move(u, sel).pick(b, u)?.id; }
  }
  function marked() {
    const u = actor(); if (b.over()) return [null, []];
    if (aiming() === 'ally') return [ally, []];
    if (!casting && u && b.move(u, sel).target === 'machine') return [b.machineOf(u)?.id, []];
    const t = b.unit(target); if (!t) return [null, []];
    const shape = casting ? b.def(casting).ult.target : u && b.move(u, sel).target;
    return [target, shape === 'blast' ? b.adjacent(t).map(x => x.id) : []];
  }
  let unitsKey = '', partyKey = '';
  function html(el, s) { if (el._h !== s) { el._h = s; el.innerHTML = s; } }
  function render() {
    fixTargets();
    const S = b.S, u = actor(), [main, side] = marked(), waves = GameData.encounters[S.encounter].waves.length, big = S.units.find(x => x.side === 'enemy' && b.def(x).big && view[x.id]); // in a later wave, he is only seen once that wave begins
    $('#progress').textContent = `${title(Story.fight(fightNo))}. Wave ${S.wave + 1} of ${waves}, cycle ${S.cycle + 1}`; const run = Story.fight(fightNo).limit; if (run) $('#progress').textContent = `${title(Story.fight(fightNo))}. Cycle ${Math.min(run, S.cycle + 1)} of ${run}`;
    // units on the stage: elements are kept so bars can animate
    const key = S.units.map(x => x.id).join();
    if (key !== unitsKey) {
      unitsKey = key;
      $('#units').innerHTML = S.units.map(x => { const [px, py] = pos(x), s = art[x.key], w = x.side === 'hero' ? 34 : Math.min(s.width, 84);
        return `<button data-id="${x.id}" style="left:${px / 4}%;top:${py / 2.25}%;width:${w / 4}%;height:${s.height / 2.25}%"><span class="mark"></span>${x.side === 'enemy' && !b.def(x).big ? `<span class="hud${x.slot % 1 ? ' low' : ''}">` + '<span class="fx"></span><span class="row"><span class="weak">' + b.def(x).weak.map(icon).join('') + '</span><span class="num"></span></span><span class="bar ehp"><i></i></span><span class="bar tough"><i></i></span><span class="bar cata"><i></i></span></span>' : x.machine ? '<span class="hud mach"><span class="fx"></span><span class="bar ehp"><i></i></span></span>' : x.side === 'hero' ? '<span class="hud buffs"><span class="fx"></span></span>' : ''}</button>`; }).join('');
    }
    for (const el of $('#units').children) {
      const v = view[el.dataset.id]; if (!v) { el.hidden = true; continue; } // a machine that is still being built
      el.className = (v.id === main ? 'main ' : side.includes(v.id) ? 'side ' : '') + (v.broken ? 'broken' : ''); el.hidden = v.dead; el.tabIndex = v.side === (aiming() === 'ally' ? 'hero' : 'enemy') ? 0 : -1;
      el.setAttribute('aria-label', `${v.name}, ${Math.round(v.hp)} HP`);
      if (v.side === 'hero') html(el.querySelector('.fx'), fxIcons(v)); if (v.machine) el.querySelector('.ehp i').style.cssText = pct(v.hp, v.max);
      if (v.side === 'enemy' && el.querySelector('.hud')) { el.querySelector('.num').textContent = hpText(v); el.querySelector('.ehp i').style.cssText = pct(v.hp, v.max); el.querySelector('.tough i').style.cssText = pct(v.tough, b.unit(v.id)?.maxTough); filled(el.querySelector('.cata'), v); html(el.querySelector('.fx'), (v.broken ? '<b>Broken</b>' : '') + fxIcons(v)); }
    }
    $('#stage').classList.toggle('meters', heroes().some(h => b.def(h).cataclysm)); // the cataclysm meter is only there with a cataclysm character in the party
    // big bosses: a wide bar at the top of the stage, one diamond per phase
    $('#stage').classList.toggle('big', !!big); $('#boss').hidden = !big; $('#boss').classList.toggle('sho', !!run); $('#boss .run').hidden = !run;
    if (big) { const v = view[big.id], d = GameData.enemies[v.key], goal = Story.fight(fightNo).goal, left = (d.phases || 1) - v.phase + (v.dead ? 0 : 1); html($('#boss .who'), `<span class="weak">${d.weak.map(icon).join('')}</span><strong>${d.name.replace(/,.*/, '<i>$&</i>')}</strong>${goal ? `<span class="aim">Goal: below ${goal * 100}%</span>` : `<span class="pips" aria-label="${left} health bars left">${'<b></b>'.repeat(left)}</span>`}<span class="num">${hpText(v)}</span>`); $('#boss').classList.toggle('broken', !!v.broken); $('#boss').classList.toggle('goal', !!goal); $('#boss .ehp b').style.left = goal * 100 + '%'; $('#boss .ehp i').style.cssText = pct(v.hp, v.max); $('#boss .tough i').style.cssText = pct(v.tough, big.maxTough); if (run) { // challenging the shogun: the bar counts her damage up to the next reward, five steps of the same length
      const dealt = Math.round(v.max - v.hp), P = Story.PRIZES, i = P.findIndex(p => p.at > dealt), next = P[i], from = P[i - 1]?.at || 0; $('#boss .ehp i').style.cssText = pct(next ? (i + (dealt - from) / (next.at - from)) / P.length : 1, 1); $('#boss .ehp').style.setProperty('--n', P.length);
      html($('#boss .who'), `<span class="weak">${d.weak.map(icon).join('')}</span><strong>${d.name.replace(/,.*/, '<i>$&</i>')}</strong><span class="aim">Level ???</span>`);
      html($('#boss .run'), `<b>${dealt.toLocaleString('en-US')}</b><span>${next ? `Next reward at ${mil(next.at)}` : 'All rewards reached'}</span><em>${cyc(Math.max(1, run - S.cycle))} left</em>`);
    }
    filled($('#boss .cata'), v); html($('#boss .fx'), (v.broken ? '<b>Broken</b>' : '') + fxIcons(v)); }
    if (partyKey !== gen + '') {
      partyKey = gen + '';
      $('#party').innerHTML = heroes().map((h, i) => `<div class="hero" data-id="${h.id}" style="--el:var(--${b.def(h).element})"><h3>${h.name}${icon(b.def(h).element)}</h3><div class="bar hp"><i class="h"></i><i class="sh"></i></div><small></small><button class="ult" data-ult="${h.id}" title="${spoken(h, 'ult')}"><canvas></canvas><i></i>${b.def(h).cogs ? '<span class="cogring"></span>' : ''}<span class="sig">${icon(b.def(h).element)}</span><kbd>${i + 1}</kbd><span class="en"></span><span class="nm">${b.def(h).ult.name}</span></button><div class="fx"></div></div>`).join('');
      heroes().forEach((h, i) => bust($('#party').children[i].querySelector('canvas'), looksLike(h)));
    }
    for (const el of $('#party').children) {
      const v = view[el.dataset.id], h = b.unit(v.id), full = v.energy >= h.maxEnergy && !v.dead;
      el.className = 'hero' + (S.turn === v.id ? ' now' : '') + (v.dead ? ' dead' : '') + (b.def(h).cogs ? b.def(h).hearts ? ' winds sees' : ' winds' : '') + (h.shifted ? ' shifted' : '');
      const hp = el.querySelector('.h'); hp.style.cssText = pct(v.hp, v.max); hp.classList.toggle('low', v.hp < v.max * .35); el.querySelector('.sh').style.cssText = pct(v.shield, v.max);
      el.querySelector('small').textContent = v.away ? 'Away' : v.dead ? 'Fallen' : `${Math.round(v.hp)}/${Math.round(v.max)}${v.shield ? ' +' + Math.round(v.shield) : ''}`;
      const q = el.querySelector('.ult'); q.className = 'ult' + (full ? ' ready' : '') + (queue.includes(v.id) ? ' queued' : ''); q.disabled = !full || b.over() || (S.lesson > 0 && S.lesson < 4); q.classList.toggle('hint', S.lesson === 4); q.querySelector('.en').textContent = h.shifted ? `${h.mem.hours} ${h.mem.hours === 1 ? 'turn' : 'turns'}` : full ? 'Ready' : b.def(h).cogs ? `${v.energy}/${h.maxEnergy}` : Math.floor(v.energy / h.maxEnergy * 100) + '%'; if (b.def(h).cogs) html(q.querySelector('.cogring'), (b.def(h).hearts ? HeartsArt : ChronosArt).emblem(h.shifted ? h.maxEnergy : v.energy)); q.querySelector('i').style.transform = `scaleY(${v.energy / h.maxEnergy})`; q.style.setProperty('--en', v.energy / h.maxEnergy);
      q.setAttribute('aria-label', h.shifted ? `${b.def(h).ult.name}, locked. ${h.mem.hours} turns as the ${b.def(h).shift.name} left` : `${b.def(h).ult.name}, ${counted(b.def(h))} ${Math.floor(v.energy)} of ${h.maxEnergy}`);
      html(el.querySelector('.fx'), fxTags(v) + (b.def(h).markName ? `<b class="good">${b.def(h).markName} ${h.mem.marks || 0}/${b.def(h).markMax}</b>` : ''));
    }
    const li = b.over() ? [] : b.order(12);
    const o = $('#order'), ok = li.map(x => x.id + x.av + (x.now ? 'n' : '')).join();
    if (o._k !== ok) { o._k = ok; o.replaceChildren(...li.map(x => { const w = b.unit(x.id), e = document.createElement('li'); e.className = (w.side === 'enemy' ? 'foe' : '') + (x.now ? ' now' : ''); e.title = w.name; e.append(face(looksLike(w))); const s = document.createElement('span'); s.textContent = x.now ? 'Now' : x.av; e.append(s); return e; })); }
    // commands
    const free = u && !busy && !auto;
    $('#stage').classList.toggle('aim', !!casting);
    if (casting) { // choosing the target of an ultimate
      const d = b.def(casting); $('#acts').style.setProperty('--el', `var(--${d.element})`);
      html($('#acts'), `<button id="castNo"><kbd>Esc</kbd><strong>Cancel</strong><small>Keep the energy</small></button><button id="castGo" class="cast"><kbd>${heroes().indexOf(casting) + 1}</kbd><strong>${d.ult.name}</strong><small>Use on ${nameOf(target)}</small></button>`);
      $('#info').textContent = `Choose a target for ${d.name}’s ultimate: click an enemy, then click it again to use it. ${spoken(casting, 'ult', d.ult)}`;
    } else if (u) {
      const d = b.def(u);
      $('#acts').style.setProperty('--el', `var(--${d.element})`);
      html($('#acts'), ['basic', 'skill'].map(k => { const plus = better(u, k); return `<button id="act-${k}" data-act="${k}" class="${k} ${sel === k ? 'sel' : ''}${plus ? ' enhanced' : ''}${free && taught(k) && S.lesson && S.lesson < 4 && k === (S.lesson === 1 ? 'basic' : 'skill') ? ' hint' : ''}" ${!free || !b.canUse(u, k) || !taught(k) ? 'disabled' : ''}>${k === 'skill' || plus ? `<img src="${sharp(u, k)}" alt="">` : `<span class="sig">${icon(d.element)}</span>`}<kbd>${k === 'skill' ? 'E' : 'Q'}</kbd><strong>${ability(u, k).name}</strong><small>${sel === k && free ? 'Press again to use' : pointText(u, k)}</small></button>`; }).join(''));
      $('#info').textContent = spoken(u, sel) + (ability(u, sel).target === 'machine' ? '' : ' Target: ' + (nameOf(main) || 'none') + '.');
    } else {
      html($('#acts'), '<button disabled><kbd>Q</kbd><strong>Basic</strong><small>+1 point</small></button><button class="skill" disabled><kbd>E</kbd><strong>Skill</strong><small>1 point</small></button>');
      const w = b.unit(S.turn); $('#info').textContent = w ? w.name + ' is acting.' : 'Ultimates can be used at any time once their energy is full.';
    }
    const sp = S.sp; html($('#sp'), 'Skill points' + Array.from({ length: S.maxSp }, (_, i) => `<i class="${i < sp ? 'on' : ''}"></i>`).join('') + `<span>${sp} / ${S.maxSp}</span>`);
  }
  function bust(c, k) { c.width = 38; c.height = 38; c.getContext('2d').drawImage(art[k], -10, ['liora', 'wren', 'pim'].includes(k) ? -6 : -2); }
  function float(v, text, cls, col) {
    const e = document.createElement('span'); e.textContent = text; e.className = cls || ''; e.style.cssText = `left:${(v.x + (Math.random() - .5) * 26) / 4}%;top:${(v.y - art[v.key].height * (.45 + Math.random() * .35)) / 2.25}%;color:${col || '#fff'}`;
    $('#floats').append(e); setTimeout(() => e.remove(), 1000);
  }
  // The sum of everything one attack of the party deals: all hits, all enemies, break damage.
  let sums = {}, tally = null;
  function count(e) {
    if (!e.of || view[e.src]?.side !== 'hero' || view[e.id].side !== 'enemy') return;
    const box = $('#total'), sum = sums[e.of] = (sums[e.of] || 0) + e.amount;
    if (tally?.of !== e.of) { cancelAnimationFrame(tally?.raf); tally = { of: e.of, shown: sum - e.amount }; }
    const t = tally, from = t.shown, began = performance.now(); cancelAnimationFrame(t.raf); clearTimeout(t.off);
    const step = now => { const k = calm ? 1 : Math.min(1, Math.max(0, now - began) / 220); t.shown = Math.round(from + (sum - from) * k); box.querySelector('b').textContent = t.shown.toLocaleString('en-US'); if (k < 1) t.raf = requestAnimationFrame(step); };
    step(began); box.classList.add('on'); t.off = setTimeout(() => box.classList.remove('on'), 2200);
  }
  function uncount() { cancelAnimationFrame(tally?.raf); clearTimeout(tally?.off); sums = {}; tally = null; $('#total').classList.remove('on'); }
  let bannerT; function banner(t, ms = 1000) { const e = $('#banner'); e.textContent = t; e.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => e.classList.remove('on'), ms / speed); }
  function log(t) { const e = document.createElement('li'); e.textContent = t; $('#log').prepend(e); while ($('#log').children.length > 150) $('#log').lastChild.remove(); }

  // ---------- event playback ----------
  async function play(events, my) {
    let lunged = null, move = null, hits = 0;
    const home = () => { if (lunged) { lunged.lungeTo = 0; if (lunged.power) lunged.power.to = 0; } lunged = null; };
    const settle = async () => { const ms = Math.max(0, ...lives.map(f => f.move.dur - f.t - .1)) * 1000; if (ms) await wait(ms); }; // lets the animation end first
    const targets = (e, i) => { // who an action is aimed at, main target first
      if (e.shape === 'ally' || e.shape === 'machine') return [view[e.target]]; const mine = view[e.id].side, all = Object.values(view).filter(x => !x.dead && (x.side === mine) === (e.shape === 'team')); if (e.shape === 'team' || e.shape === 'aoe') return all;
      const ids = [e.target]; for (const x of events.slice(i + 1)) { if (x.t === 'act') break; if (x.t === 'hit' && x.kind === e.kind) ids.push(x.id); } return [...new Set(ids)].map(id => view[id]).filter(Boolean);
    };
    for (const [i, e] of events.entries()) {
      if (my !== gen) return;
      if (e.t === 'summon') Object.assign(view[e.id] ||= toView(b.unit(e.id)), { key: e.key, fade: 0, grow: true, dead: false, fx: [] });
      const v = view[e.id]; if (v && e.hp !== undefined) Object.assign(v, { hp: e.hp, max: e.max, shield: e.shield, tough: e.tough, cata: e.cata, energy: e.energy });
      switch (e.t) {
        case 'wave': home(); sync(); banner('Wave ' + e.wave, 1400); log('Wave ' + e.wave + ' begins.'); render(); await wait(900); break;
        case 'turn': if (v.side === 'enemy' || v.machine) render(); break;
        case 'summon': unitsKey = ''; float(v, v.name, 'word', HEX[being(v.key).element]); log(`${nameOf(e.owner)} ${v.side === 'enemy' ? 'calls' : 'builds'} ${v.name}.`); render(); await wait(350); break;
        case 'act': {
          await settle(); home(); await wait(120); if (my !== gen) return; log(`${v.name} uses ${e.name}${/[!?]$/.test(e.name) ? '' : '.'}`); move = calm ? null : (v.side === 'hero' ? Moves.moves[being(v.key).hero || v.key][e.move || e.kind] : Moves.foes[e.name]) || null; hits = 0;
          if (e.kind === 'ult') { v.power = { t: calm ? 9 : 0, k: v.power?.k || .5, to: 1 }; lunged = v; shake = 9; await wait(calm ? 200 : 680); } if (my !== gen) return; banner(e.kind === 'cataclysm' ? `Cataclysm: ${e.name}` : e.name, e.kind === 'cataclysm' ? 1600 : 1000);
          if (e.kind === 'cataclysm') { const t = view[e.target]; shake = 8; if (t) { t.flash = 1; float(t, 'Cataclysm!', 'crit', '#ff6a8a'); } }
          if (e.kind === 'ult') { const c = $('#cutin'); c.style.setProperty('--el', `var(--${e.el})`); c.querySelector('strong').textContent = e.name; const g = c.querySelector('canvas').getContext('2d'); g.clearRect(0, 0, 40, 26); g.drawImage(art[v.key], -9, -1); c.classList.remove('on'); void c.offsetWidth; c.style.animationDuration = .85 / speed + 's'; c.classList.add('on'); await wait(800); c.classList.remove('on'); }
          if (my !== gen) return; if (move) { lunged = v; launch(move, v, targets(e, i)); await wait(move.hit * 1000); break; }
          v.lungeTo = e.kind === 'talent' ? 0 : 22; lunged = v; await wait(e.kind === 'follow' ? 180 : 300); break; }
        case 'hit':
          if (move?.each && e.kind === 'ult' && (!move.stars || e.star)) { launch(move.each, view[e.src], [v], ++hits); await wait(move.each.hit * 1000); if (my !== gen) return; }
          const great = ['ult', 'break', 'cataclysm'].includes(e.kind); v.flash = 1; burst(v, e.el, e.crit || great ? 30 : 14, great ? 120 : 70); shake = Math.max(shake, great ? 6 : e.crit ? 4 : 2);
          float(v, e.amount, e.crit || e.kind === 'break' ? 'crit' : '', HEX[e.el]); count(e);
          log(`${v.name} takes ${e.amount} ${ELEMENTS[e.el]?.name || ''} damage${e.crit ? ' (critical)' : ''}${e.kind === 'break' ? ' from the break' : e.kind === 'super' ? ' from super break' : e.kind === 'dot' ? ' from ' + e.name : ''}${e.absorbed ? `, ${e.absorbed} absorbed by a shield` : ''}.`);
          render(); await wait(e.kind === 'dot' ? 320 : 170); break;
        case 'marks': break;
        case 'cata': render(); break;
        case 'phase': home(); v.broken = false; v.flash = 1; shake = 10; burst(v, GameData.enemies[v.key].element, 60, 190); render(); await wait(500);
          if (Script[fightNo]?.mid && !beaten(fightNo) && !told(fightNo, 'mid')) { if (!await interlude(my)) return; } else if (e.key.startsWith('v_')) await shoot(v);
          v.key = e.key; v.name = GameData.enemies[e.key].name; v.phase = e.phase; banner(e.text, 1800); log(`${v.name}: ${e.text}`); render(); await wait(1300); break;
        case 'become': v.key = e.key; v.dead = false; v.fade = 1; v.maxEnergy = Heroes[e.key].maxEnergy; v.flash = 1; shake = 10; burst(v, Heroes[e.key].element, 70, 170); partyKey = unitsKey = ''; $('#order')._k = ''; float(v, 'New form', 'crit', HEX[Heroes[e.key].element]); log(`${v.name} takes on a new form.`); render(); await wait(900); break;
        case 'shift': { // the clocks stop for everybody but him, and later they go on
          const back = !!e.back; v.key = e.key; v.flash = 1; shake = 10; burst(v, being(e.key).element, 70, 170); partyKey = unitsKey = ''; $('#order')._k = '';
          for (const id of e.gone || []) { const w = view[id]; w.away = w.dead = true; if (w.power) w.power = null; } for (const id of e.back || []) { const w = view[id]; if (w) { w.away = w.dead = false; w.fade = 0; w.grow = true; } }
          float(v, back ? 'Time goes on' : 'Time stands still', 'crit', back ? '#ffe6a0' : '#7fd8e8'); log(back ? `${v.name} is himself again, and the others come back.` : `${v.name} becomes the Timekeeper. The others leave the battle.`); render(); await wait(900); break; }
        case 'break': v.broken = true; float(v, 'Break!', 'crit', '#fff'); burst(v, e.el, 44, 150); shake = 8; log(`${v.name} is broken.`); render(); await wait(380); break;
        case 'recover': v.broken = false; render(); await wait(150); break;
        case 'death': if (v.dead && !v.fade) break; v.dead = true; burst(v, 'shadow', 30, 60); log(`${v.name} falls.`); render(); await wait(300); break;
        case 'revive': v.dead = false; v.fade = 1; float(v, 'Revived', 'crit', '#fff3c0'); log(`${v.name} is back on their feet.`); render(); await wait(400); break;
        case 'heal': if (e.amount > 0) { float(v, '+' + e.amount, '', '#9df5b4'); log(`${v.name} recovers ${e.amount} HP.`); render(); await wait(90); } break;
        case 'fx': if (e.name) { float(v, e.name, 'word', e.good ? '#b9f5cf' : '#ffb3a0'); log(`${v.name} gains ${e.name}.`); await wait(110); } break;
        case 'resist': float(v, 'Resisted', 'word', '#d9b3bb'); break;
        case 'skip': v.frozen = false; banner(`${v.name} is frozen`); await wait(600); break;
        case 'advance': float(v, 'Moved forward', 'word', '#ffe07a'); await wait(200); break;
        case 'note': if (e.charge && !calm) launch(Moves.foes[e.text] || Moves.foes.charge, v, [v]); banner(e.text, 1600); log(`${v.name}: ${e.text}`); await wait(900); break;
        case 'talk': home(); if (Script[fightNo]?.mid && !beaten(fightNo) && !told(fightNo, 'mid')) { await wait(500); if (!await interlude(my)) return; render(); } break;
        case 'won': case 'lost': await wait(600); break;
      }
    }
    await settle(); if (my !== gen) return; home(); if (events.some(e => e.t === 'act')) await wait(move ? 120 : 260);
    if (my === gen) { sync(); render(); }
  }

  // ---------- flow ----------
  async function run() { // advances the battle until it needs the player
    if (busy) return; busy = true; const my = gen;
    while (my === gen && !b.over()) {
      if (auto) { const h = b.autoUlt(); if (h) { const t = b.autoTarget(h); if (t) target = t.id; if (!queue.includes(h.id)) queue.push(h.id); } }
      const q = queue.shift();
      if (!q && b.S.lesson === 4) break; // the tutorial waits for the ultimate
      if (q) {
        fixTargets(); const hand = byHand.delete(q), h = b.unit(q); if (!b.canUse(h, 'ult')) continue;
        if (hand && ['enemy', 'blast'].includes(b.def(h).ult.target) && b.side('enemy').length > 1) { const go = await aim(h); if (my !== gen) return; if (!go) continue; }
        const e = b.use(q, 'ult', target); render(); await play(e, my); if (b.S.lesson === 4) b.S.lesson = 5; coach(); continue; }
      if (b.S.phase === 'ready') { const e = b.next(); if (b.S.phase === 'input') { sel = 'basic'; ally = null; } render(); await play(e, my); if (my !== gen) return; await wait(b.S.phase === 'enemy' ? 260 : 60); }
      else if (b.S.phase === 'enemy') await play(b.enemyAct(), my);
      else if (auto) { const u = actor(), m = b.autoMove(u); sel = m.kind; if (b.move(u, sel).target === 'ally') ally = m.target; else target = m.target; render(); await wait(220); if (my !== gen) return; if (!auto) break; if (queue.length) continue; await play(b.use(u.id, m.kind, m.target), my); }
      else break;
    }
    if (my !== gen) return;
    busy = false; render(); if (b.over()) finish();
  }
  // the battle waits while the player picks who an ultimate hits
  async function aim(h) {
    casting = h; view[h.id].power = { t: 9, k: 0, to: .45 }; banner('Choose a target', 6e5); render();
    const go = await new Promise(r => aimed = r); if (casting !== h) return false;
    casting = aimed = null; view[h.id].power.to = 0; banner('', 0); $('#banner').classList.remove('on'); render(); return go;
  }
  async function confirm() {
    if (casting) return aimed(true);
    const u = actor(); if (!u || busy || auto || !b.canUse(u, sel) || !taught(sel)) return;
    busy = true; const my = gen, k = sel, t = aiming() === 'ally' ? ally : target;
    const e = b.use(u.id, k, t); render(); await play(e, my); if (my !== gen) return; learn(k); if (b.S.turn === u.id) sel = 'basic'; busy = false; run(); // the turn goes on after a quick skill
  }
  function choose(k) { const u = actor(); if (!u || busy || auto || !b.canUse(u, k) || !taught(k)) return; if (sel === k) return confirm(); sel = k; render(); }
  function ult(id) { const u = b.unit(id); if (casting && casting.id === id) return aimed(true); if (!u || b.over() || u.energy < u.maxEnergy || u.hp <= 0 || queue.includes(id) || (b.S.lesson && b.S.lesson < 4)) return; queue.push(id); byHand.add(id); render(); run(); }
  function pick(id) { const v = view[id]; if (!v || v.dead) return; if (v.side === 'enemy') { if (casting && target === id) return aimed(true); target = id; } else { const u = actor(); if (u && aiming() === 'ally' && b.targets(u, sel).some(x => x.id === id)) ally = id; } render(); }
  function shift(d) { const al = aiming() === 'ally', l = (al ? b.targets(actor(), sel) : b.side('enemy')).sort((x, y) => x.slot - y.slot), i = l.findIndex(x => x.id === (al ? ally : target)); if (l.length) pick(l[(i + d + l.length) % l.length].id); }
  function start(n, state) {
    fightNo = n; const f = Story.fight(n); scene = Scenes.get(f.scene || f.area); if (opts.style === 'modern') Modern.ground(f.scene || f.area); duel = f.duel; show('game'); const cast = telling ? Object.values(view).filter(v => v.fade > 0 && !v.dead) : null; hush();
    gen++; busy = false; casting = aimed = null; byHand.clear(); lives = []; queue = []; sel = 'basic'; target = ally = null; view = {}; parts = []; unitsKey = ''; uncount(); $('#floats').replaceChildren();
    $('#log').replaceChildren(); $('#cutin').classList.remove('on'); $('#order')._k = ''; $('#stage').className = '';
    let first = [];
    if (state) b = new Battle(GameData, state);
    else { const lesson = f.tutorial && save.won === 0 ? 1 : 0; b = Battle.create(GameData, 'f' + n, Date.now(), f.event ? Story.crew(f) : fighters(f).map(k => [k, save.lvl, save.chars[k] ? Guild.passives(save, Heroes[k].element) : undefined, Guild.boosted(save, k, Gear.sum(save.chars[k] ? Gear.worn(save, k) : Story.guestGear()))]), lesson); first = b.flush(); }
    if (b.S.lesson) setAuto(false, false); $('#auto').hidden = b.S.lesson > 0; $('#game .repeat').hidden = !farm(f);
    sync(); coach(); render(); const my = gen; busy = true;
    if (cast) for (const v of Object.values(view)) { const i = cast.findIndex(o => o.key === v.key); if (i < 0) { v.fade = 0; v.grow = true; } else { const [o] = cast.splice(i, 1); Object.assign(v, { toX: v.x, toY: v.y, x: o.x, y: o.y, pace: 160 }); } } // the scene flows into the battle
    play(first, my).then(() => { if (my === gen) { busy = false; run(); } });
  }

  // ---------- story scenes (script.js) ----------
  let tapped = null, skipping = false;
  const tap = () => skipping ? Promise.resolve() : new Promise(r => tapped = r), next = () => { const f = tapped; tapped = null; f?.(); };
  const beat = ms => skipping ? Promise.resolve() : nap(ms);
  function hush() { telling = false; sky(fightNo); voice = null; $('#game').classList.remove('telling'); $('#intro').hidden = true; $('#fade').classList.remove('on'); next(); }
  function put(key, x, y, more) { const id = more?.id || key; return view[id] = { id, key, side: drawn(key) ? 'hero' : 'enemy', slot: Object.keys(view).length, energy: 0, maxEnergy: 1, x, y, toX: x, toY: y, pace: 120, lunge: 0, lungeTo: 0, flash: 0, fade: 0, grow: true, ...more }; }
  const who = key => Object.values(view).find(v => v.key === key && !v.dead);
  async function walk(v, [x, y], pace = 120) { Object.assign(v, { toX: x, toY: y, pace }); if (skipping) { v.x = x; v.y = y; } else await beat(Math.hypot(x - v.x, y - v.y) / pace * 1000); }
  function mug(g, key, hidden) { // the head of whoever speaks, 38 x 38
    if (key) { const pic = hidden ? Art.tint(key, '#120610') : art[key]; if (drawn(key)) g.drawImage(pic, -10, key === 'liora' ? -6 : -2); else { const f = face(key); g.drawImage(f, 4, 4, 30, 30); if (hidden) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#120610'; g.fillRect(0, 0, 38, 38); g.globalCompositeOperation = 'source-over'; } } }
  }
  async function say(from, text, my) {
    const off = from[0] === '@', key = off ? '' : from.replace('?', ''), hidden = from.endsWith('?'), d = being(key), T = $('#talk'), line = $('#talk .line');
    voice = key && !hidden ? who(key) : null; T.className = off ? 'plain' : key ? '' : 'told'; T.style.setProperty('--el', d && !hidden ? `var(--${d.element})` : 'var(--ink)');
    $('#talk strong').textContent = off ? from.slice(1) : hidden ? '???' : d?.name.split(',')[0] || '';
    const c = $('#talk canvas'), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 38, 38); mug(g, key, hidden);
    const shown = document.createElement('span'), rest = document.createElement('span'); rest.className = 'rest'; line.replaceChildren(shown, rest);
    let typing = !calm && !opts.instant; const first = tap().then(() => { typing = false; });
    let spoke = 0; const speaker = key && !hidden ? key : from.replace('?', ''); // the narrator has no voice
    for (let i = 0; typing && my === gen && i < text.length; i++) { shown.textContent = text.slice(0, i); if (from && /[\p{L}\p{N}]/u.test(text[i]) && performance.now() - spoke > 64) { spoke = performance.now(); Sound.talk(hidden ? '???' : speaker, i); } rest.textContent = text.slice(i); await nap(/[.!?,]/.test(text[i - 1]) && text[i] === ' ' ? 110 : 17); }
    const cut = !typing && !calm && !opts.instant; shown.textContent = text; rest.textContent = ''; T.classList.add('ready');
    if (cut) await tap(); else await first;
  }
  async function introduce(key, line, my) {
    if (skipping) return; const d = being(key), e = $('#intro'), g = e.querySelector('canvas').getContext('2d'); g.clearRect(0, 0, 60, 56); g.drawImage(copy(key), 0, 0);
    e.style.setProperty('--el', `var(--${d.element})`); e.querySelector('strong').textContent = d.name; e.querySelector('span').textContent = d.title; e.hidden = false; await say('', line, my); e.hidden = true;
  }
  // plays one scene; false means the player left it
  async function tell(n, part) {
    const f = fight(n), sc = Script[n][part], my = ++gen, old = view || {};
    if (tapped) next(); skipping = false; busy = true; telling = true; voice = null; fightNo = n; scene = Scenes.get(sc.scene || f.scene || f.area); if (opts.style === 'modern') Modern.ground(sc.scene || f.scene || f.area); sky(n); parts = []; lives = []; for (const v of Object.values(old)) v.power = null; $('#floats').replaceChildren(); $('#banner').classList.remove('on'); $('#stage').className = '';
    show('game'); $('#game').classList.add('telling'); $('#progress').textContent = title(f); $('#place span').textContent = sc.place; $('#talk').className = 'told'; $('#talk .line').textContent = ''; $('#talk').focus({ preventScroll: true });
    // whoever is already on the stage walks to their place, everyone else fades in or out
    const stay = Object.values(old).filter(v => v.fade > 0 && !v.dead); view = {};
    for (const [k, [x, y, pose]] of Object.entries(sc.cast)) { const o = stay.find(v => v.key === k); put(k, x, y, { [pose]: true, ...(o && { x: o.x, y: o.y, fade: 1 }) }); }
    for (const v of Object.values(old)) if (v.fade > 0 && !view[v.key]) view['old' + v.id] = { ...v, dead: true, energy: 0 };
    await beat(500);
    for (const s of sc.steps) {
      if (my !== gen) return false;
      if (Array.isArray(s)) await say(s[0], s[1], my);
      else if (s.enter) { const [x, y] = s.at, at = { left: [-30, y], right: [430, y], top: [x, -10], below: [x, y + 26], deep: [x, y + 150] }[s.from] || s.at; await walk(put(s.enter, ...at, { flip: s.flip, down: s.down, ghost: s.ghost, fade: s.from ? 1 : 0 }), s.at, s.from === 'top' ? 420 : s.from === 'below' ? 40 : s.pace); }
      else if (s.move) await walk(who(s.move), s.at, s.pace);
      else if (s.turn) who(s.turn).flip = s.flip;
      else if (s.exit || s.leave) await Promise.all([s.exit || s.leave].flat().map(async (k, i) => {
        const v = who(k); if (s.into) { await walk(v, [hole.x, hole.y + 26], 170); v.flash = 1; burst(v, 'fire', 24, 90); } if (!s.to) { v.dead = true; return; }
        v.flip = v.side === 'enemy'; await walk(v, [(s.to === 'left' ? -40 : 440) - i * 44 * (s.to === 'left' ? 1 : -1), v.y], s.pace); v.fade = 0; v.dead = true;
      }));
      else if (s.emote) { float(who(s.emote), s.text, 'crit', '#ffe07a'); await beat(500); }
      else if (s.duel) { const [l, r] = f.duel.map(who); r.flip = false; await Promise.all([walk(l, [316, 148], 190), walk(r, [368, 148], 190)]); duel = f.duel; }
      else if (s.arrow) { if (!skipping) await shoot(who(s.arrow)); }
      else if (s.become) { const v = who(s.become); v.key = s.as; v.flash = 1; await beat(700); }
      else if (s.strike) { const v = who(s.strike), t = who(s.hits); if (!skipping) { v.lungeTo = v.side === 'hero' ? 20 : 62; await beat(170); shake = 9; if (!s.soft) t.flash = 1; burst(t, s.soft ? 'fire' : 'void', 40, 130); await beat(260); v.lungeTo = 0; } }
      else if (s.fall) { who(s.fall).lies = true; await beat(500); }
      else if (s.back) { const f = $('#fade'); if (!skipping) { f.querySelector('span').textContent = ''; f.classList.add('white', 'on'); await beat(350); } scene = Scenes.get(s.back); f.classList.remove('on'); await beat(500); f.classList.remove('white'); }
      else if (s.up) { who(s.up).lies = false; await beat(400); }
      else if (s.shake) { if (!skipping) shake = s.shake; await beat(350); }
      else if (s.orbs !== undefined) { if (!s.orbs) { if (orbs) orbs.out = true; } else orbs = circle(s.orbs); await beat(s.orbs === 'seer' ? 0 : 900); }
      else if (s.anchor) { anchor = { x: s.anchor[0], y: skipping ? s.anchor[1] : -70, to: s.anchor[1] }; await beat(420); if (!skipping) shake = 15; for (let i = 0; i < 46 && !calm; i++) parts.push({ x: anchor.x + (Math.random() - .5) * 60, y: anchor.to, vx: (Math.random() - .5) * 170, vy: -Math.random() * 150, g: 260, life: .5 + Math.random() * .5, s: 2 + (Math.random() * 3 | 0), c: ['#6b4a34', '#8fb46a', '#4f3526'][i % 3] }); await beat(700); }
      else if (s.climb) await Promise.all(s.climb.map(async (k, i) => { const v = who(k); await beat(i * 520); await walk(v, [anchor.x + 4, anchor.to - 4], 130); v.air = true; await walk(v, [anchor.x + 4, -30], 95); v.fade = 0; v.dead = true; }))
      else if (s.dive) { dive = performance.now(); await beat(500); }
      else if (s.black) { $('#fade span').textContent = ''; $('#fade').classList.add('on'); voice = null; $('#talk').className = 'told'; $('#talk .line').textContent = ''; await beat(2200); }
      else if (s.lights !== undefined) { dark = !s.lights; await beat(500); }
      else if (s.hole) { hole ||= s.red ? redHole(0) : { x: 200, y: 34, r: 0 }; hole.to = s.hole; await beat(s.hole > 100 ? 1500 : 700); }
      else if (s.shatter) { crack = { at: performance.now(), lines: cracks() }; shake = skipping ? 0 : 10; await beat(1200); }
      else if (s.curtain) { if (!skipping) { voice = null; $('#fade span').textContent = s.curtain; $('#fade').classList.add('on'); await beat(700); await say('', s.line, my); if (my === gen) $('#fade').classList.remove('on'); } }
      else if (s.intro) await introduce(s.intro, s.line, my);
      else if (s.foes) { const w = f.waves[0], king = w.some(k => GameData.enemies[k].elite); await Promise.all(w.map((k, i) => { const [x, y] = spot(k, w.length === 1 ? 1 : i, king); return walk(put(k, x - 210, y, { id: 'foe' + i, fade: 1 }), [x, y], 190); })); }
      else if (s.scene) {
        voice = null; $('#fade span').textContent = s.place; $('#fade').classList.toggle('white', !!s.white); $('#fade').classList.add('on'); $('#talk').className = 'told'; $('#talk .line').textContent = ''; await beat(450); if (my !== gen) return false;
        view = {}; hole = crack = orbs = anchor = null; dark = false; dive = 0; scene = Scenes.get(s.scene); $('#place span').textContent = s.place; for (const [k, [x, y, pose]] of Object.entries(s.cast)) put(k, x, y, { fade: 1, [pose]: true });
        await beat(1300); $('#fade').classList.remove('on'); await beat(400); $('#fade').classList.remove('white');
      }
    }
    voice = null; return my === gen;
  }
  // starts a battle, with its opening scene the first time
  // the first time act 2 or 3 is entered, its look is offered
  const WORLDS = { thal: ['Welcome to the Thal Kingdom', 'Act 2 has its own look: golden colours and Greek patterns.', 'Use the Thal look', 'thal'], joy: ['Welcome to Joyworld', 'Act 3 has its own look: playing cards in black, white and red.', 'Use the Joyworld look', 'joyworld'], aeria: ['Welcome to Aeria', 'Act 4 has its own look: silver, clouds and cogwheels. It also moves things around.', 'Use the Aeria look', 'aeria'], past: ['Welcome to the distant past', 'Act 5 has its own look: sepia, gold and clocks that run backwards.', 'Use the Distant past look', 'past'] };
  function enter(world, n) {
    save[world] = true; store(); const d = $('#thalAsk'), [title, text, yes, style] = WORLDS[world], pick = v => () => { if (v) setStyle(v); d.close(); begin(n); };
    $('#thalTitle').textContent = title; d.querySelector('p').textContent = `${text} Would you like to use it? You can switch at any time in the settings.`; $('#thalYes').textContent = yes; $('#thalNo').textContent = `Keep the ${looks() ? 'current' : 'regular'} look`;
    $('#thalYes').onclick = pick(style); $('#thalNo').onclick = pick(); d.oncancel = e => { e.preventDefault(); $('#thalNo').click(); }; d.showModal();
  }
  const beaten = n => Story.beaten(save, n); // told, note: which scenes the player has seen, k is seen or mid
  const told = (n, k) => fight(n).event ? save.holiday[k] >= fight(n).stage : fight(n).extra ? !!save[fight(n).mark][k] : save[k] >= n, note = (n, k) => { if (fight(n).event) save.holiday[k] = fight(n).stage; else if (fight(n).extra) save[fight(n).mark][k] = 1; else save[k] = n; store(); };
  async function begin(n) {
    if (actOf(n) === 2 && fight(n).tale && !save.thal) { if (!looks()) return enter('thal', n); save.thal = true; store(); } // the offer is only for the regular look
    if (actOf(n) === 3 && fight(n).tale && !save.joy) { if (looks() !== 'joy') return enter('joy', n); save.joy = true; store(); }
    if (actOf(n) === 4 && fight(n).tale && !save.aeria) { if (!looks().startsWith('aeria')) return enter('aeria', n); save.aeria = true; store(); }
    if (actOf(n) === 5 && fight(n).tale && !save.past) { if (opts.style !== 'past') return enter('past', n); save.past = true; store(); }
    if (Script[n] && !beaten(n) && !told(n, 'seen')) { if (!await tell(n, 'before')) return; note(n, 'seen'); }
    start(n);
  }
  async function watch(n) { view = {}; if (await tell(n, 'before') && (!beaten(n) || ((!Script[n].mid || await tell(n, 'mid')) && await tell(n, 'after')))) openMap(n); }
  // a scene in the middle of a battle: the stage is put back as it was afterwards
  async function interlude(my) {
    const stage = view; if (!await tell(fightNo, 'mid')) return false;
    note(fightNo, 'mid'); hush(); view = stage; gen = my; for (const v of Object.values(view)) if (b.unit(v.id)?.gone) { v.dead = true; v.fade = 0; }
    return true;
  }
  $('#talk').onclick = next; $('#skip').onclick = () => { skipping = true; next(); };
  addEventListener('keydown', e => { if (telling && !reading() && !e.repeat && [' ', 'Enter', 'ArrowRight'].includes(e.key) && (e.key === 'ArrowRight' || !e.target.closest('#talk,#skip'))) { e.preventDefault(); next(); } });

  // ---------- tutorial: S.lesson is 1 basic, 2 skill, 3 break, 4 ultimate, 5 finish; 0 means no tutorial ----------
  const LESSONS = [
    ['Basic attack', () => 'Press <b>Star palm</b> to strike the goblin. A basic attack is free and gives your party 1 skill point.'],
    ['Skill', () => 'Skills hit harder but cost 1 skill point. Press <b>Comet kick</b> to select it, then press it again to use it.'],
    ['Break', () => `The icons above the goblin are its weaknesses. ${icon('physical')} is Physical, Alta’s element, so her hits wear down the white bar. Empty it with one more <b>Comet kick</b> to break the goblin.`],
    ['Ultimate', () => 'It broke! A broken enemy is knocked back in the turn order and takes more damage. Alta’s energy is full too. Ultimates work at any time, even off turn: press her glowing portrait.'],
    ['Finish it', () => 'You know the basics. Finish the goblin any way you like.'],
  ];
  const taught = k => !b.S.lesson || b.S.lesson > 4 || (b.S.lesson === 1 ? k === 'basic' : b.S.lesson === 2 ? k === 'skill' : b.S.lesson === 3);
  function learn(k) {
    const S = b.S; if (!S.lesson) return;
    if (S.lesson === 1 && k === 'basic') S.lesson = 2; else if (S.lesson === 2 && k === 'skill') S.lesson = 3;
    if (S.lesson === 3 && S.stats.breaks > 0) { S.lesson = 4; for (const h of heroes()) h.energy = h.maxEnergy; sync(); }
    coach(); render();
  }
  function coach() { const n = b?.S.lesson, e = $('#coach'); e.hidden = !n; if (n) { html(e, `<strong>${LESSONS[n - 1][0]}</strong><p>${LESSONS[n - 1][1]()}</p><span>${n < 5 ? n + ' of 4' : ''}</span>`); } }
  // options: kept in this browser, separate from the progress
  const OPT_KEY = 'abbey-road-options', opts = { speed: 1, auto: false, repeat: false, instant: false, style: 'regular', map: 'areas', slot: 1, seer: '', music: 60, sounds: 80 }; // seer: '' is the newest look; the volumes go from 0 to 100
  const keep = () => { try { localStorage.setItem(OPT_KEY, JSON.stringify(opts)); } catch {} };
  const toggle = (e, v) => { e.setAttribute('aria-pressed', v); if (e.id.startsWith('opt')) e.textContent = v ? 'On' : 'Off'; };
  function setAuto(v, own = true) { auto = v; if (own) { opts.auto = v; keep(); } toggle($('#auto'), v); toggle($('#optAuto'), v); }
  function setSpeed(n) { speed = opts.speed = n; keep(); $('#speed').textContent = `Speed ${n}×`; for (const e of $('#optSpeed').children) toggle(e, +e.dataset.s === n); }
  function setVolume() { Sound.volume({ music: opts.music / 100, sounds: opts.sounds / 100 }); for (const k of ['music', 'sounds']) { $('#opt-' + k).value = opts[k]; $('#opt-' + k + ' + output').textContent = opts[k] ? opts[k] + '%' : 'Off'; } }
  for (const k of ['music', 'sounds']) $('#opt-' + k).oninput = e => { opts[k] = +e.target.value; keep(); setVolume(); };
  function setInstant(v) { opts.instant = v; keep(); toggle($('#optText'), v); }
  // auto-repeat stays on until it is switched off by hand; the countdown only runs on the result window
  let repeatTimer, rerun = null;
  function setRepeat(v) { opts.repeat = v; keep(); toggle($('#optRepeat'), v); for (const e of document.querySelectorAll('.repeat')) toggle(e, v); countdown(); }
  function countdown() {
    clearInterval(repeatTimer); const note = $('#repeatNote'); if (!note) return; note.textContent = ''; if (!opts.repeat || !rerun || !$('#result').open) return;
    let s = 3; const tell = () => { note.textContent = `Starts again in ${s}…`; }; tell(); repeatTimer = setInterval(() => { if (--s > 0) tell(); else { clearInterval(repeatTimer); rerun?.(); } }, 1000);
  }

  // ---------- status sheets ----------
  const STATS = [['hp', 'Max HP'], ['atk', 'ATK'], ['def', 'DEF'], ['spd', 'Speed'], ['cr', 'Crit rate', 1], ['cd', 'Crit damage', 1], ['be', 'Break Effect', 1], ['ehr', 'Effect hit rate', 1], ['res', 'Effect resistance', 1]], stat = (k, name) => `<dt><img src="${Icons.stat(k)}" alt="">${name}</dt>`;
  const MODS = { atk: 'ATK', def: 'DEF', spd: 'speed', dmg: 'damage dealt', cr: 'crit rate', cd: 'crit damage', be: 'Break Effect', vuln: 'damage taken', superBreak: 'super break damage', wear: 'toughness damage', skillDmg: 'skill damage', ultDmg: 'ultimate damage', followDmg: 'follow-up damage', followCr: 'crit rate of follow-ups', followCd: 'crit damage of follow-ups', cataDmg: 'cataclysm damage' };
  const p100 = n => Math.round(n * 100) + '%', tenth = n => +(n * 100).toFixed(1) + '%', ROLE = { dps: 'DPS', amp: 'Amp', sustain: 'Sustain', tinkerer: 'Tinkerer' };
  const spikeRow = lvl => { const at = Object.keys(Combat.SPIKES).find(l => l > lvl); return at ? `<div>${stat('spike', `Spike at Lv ${at}`)}<dd>+${p100(Combat.SPIKES[at])}</dd></div>` : ''; }; // HP, ATK and DEF jump at these levels
  const typeChip = d => d.machine ? `<span class="type">Machine: ${GameData.machines[d.machine].kind}</span>` : d.type ? `<span class="type">${d.type}</span>` : '';
  function fxText(f) {
    const n = f.stacks || 1, l = Object.entries(f.mods || {}).map(([k, m]) => k === 'dr' ? `${p100(m * n)} less damage taken` : k === 'weaken' ? `${p100(m * n)} less damage dealt` : `${p100(Math.abs(m * n))} ${m > 0 ? 'more' : 'less'} ${MODS[k] || k}`);
    if (f.shield) l.push(`absorbs ${Math.round(f.shield)} damage`); if (f.dot) l.push(ELEMENTS[f.el].name + ' damage at the start of each turn'); if (f.skip) l.push('cannot act'); return l.join(', ');
  }
  const xpText = c => c.lvl >= Story.cap(save) ? 'Max' : Story.short(c.xp) + ' / ' + Story.short(Story.need(c.lvl)); // of the balance level
  const extra = d => d.trait ? `<div class="abil trait"><h3>${d.trait.name}</h3><p>${d.trait.desc}</p></div>` : '';
  function sheet(el, key, u) { // u is the unit in battle; without it the sheet shows the plain character
    const hero = !!Heroes[key], made = GameData.machines[key], d = hero ? Heroes[key] : made || GameData.enemies[key], lvl = u ? u.lvl : save.lvl, base = u ? u.base : hero ? Combat.heroStats(d, lvl, Guild.passives(save, d.element), Guild.boosted(save, key, Gear.sum(Gear.worn(save, key)))) : Combat.heroStats(d, lvl), owned = u ? u.passives : hero ? Guild.passives(save, d.element) : 0;
    const rows = STATS.filter(([k]) => !(key === 'x_raiden' && k === 'hp')).filter(([k]) => hero || made || !['cr', 'cd', 'be', 'ehr'].includes(k)).map(([k, n, pc]) => { const v = u && u.hp > 0 ? b.stat(u, k) : base[k], c = v > base[k] + .001 ? 'up' : v < base[k] - .001 ? 'down' : ''; return `<div>${stat(k, n)}<dd class="${c}">${pc ? p100(v) : Math.round(v)}</dd></div>`; });
    if (u) rows.unshift(`<div>${stat('hp', 'HP')}<dd>${key === 'x_raiden' ? '???' : `${Math.round(u.hp)} / ${Math.round(b.stat(u, 'hp'))}`}</dd></div>`, made ? '' : hero ? `<div>${stat('energy', d.hearts ? 'Hearts' : d.cogs ? 'Cogs' : 'Energy')}<dd>${Math.floor(u.energy)} / ${u.maxEnergy}</dd></div>` : `<div>${stat('tough', 'Toughness')}<dd>${u.broken ? 'Broken' : u.tough + ' / ' + u.maxTough}</dd></div>`);
    else if (save.chars[key]) rows.unshift(`<div class="power">${stat('power', 'Power level')}<dd>${might(Power.of(save, key))}</dd></div>`, `<div>${stat('level', 'Balance level')}<dd>${lvl}</dd></div>`, `<div>${stat('xp', 'XP')}<dd>${xpText(save)}</dd></div>`, spikeRow(lvl), save.gates ? `<div>${stat('gate', 'Gates of Time')}<dd>+${p100(Gates.times(save, key) - 1)}</dd></div>` : '');
    if (!u) rows.push(`<div>${stat('energy', 'Ultimate cost')}<dd>${d.maxEnergy}${d.cogs ? ' ' + counted(d) : ''}</dd></div>`);
    const list = u ? u.fx.filter(f => f.name) : [], kindOf = n => /basic/i.test(n) ? 'basic' : /skill/i.test(n) ? 'skill' : n === 'Ultimate' ? 'ult' : '', learnt = (n, a) => !kindOf(n) ? a.desc : u ? Gates.reword(a.desc, b.taught(u, kindOf(n))) : Gates.words(save, key, kindOf(n), a), lesson = hero && (u ? u.masters?.includes(Gates.lessons[key]?.by) : Gates.taught(save, key));
    el.style.setProperty('--el', `var(--${d.element})`); const rate = hero ? Heroes[key].stars : 0; el.style.setProperty('--st', hero ? `var(--s${rate})` : 'var(--el)');
    el.innerHTML = `<div class="col"><div class="top"><div class="pic"></div><div><h2>${d.name}</h2><p>${made ? `Machine built by ${b.unit(u.owner).name}` : d.title || (d.elite ? 'Boss' : 'Enemy')}</p><div class="chips"><span>${icon(d.element)}${ELEMENTS[d.element].name}</span>${hero ? `<span>${ROLE[d.role]}</span>${typeChip(d)}` : ''}${made ? `<span>${d.kind}</span>` : ''}${u ? `<span>Level ${key === 'x_raiden' ? '???' : lvl}</span>` : ''}${rate ? `<span class="stars" aria-label="${rate} stars">${'★'.repeat(rate)}</span>` : ''}</div>${hero || made ? '' : `<div class="chips"><span>Weak to ${d.weak.map(icon).join('')}</span></div>`}</div></div>
      <dl>${rows.join('')}</dl>${u ? `<div class="abil"><h3>Active effects</h3>${list.map(f => `<div><em>${f.turns ? f.turns + (f.turns > 1 ? ' turns' : ' turn') : 'Lasting'}</em><strong>${f.name}${f.stacks > 1 ? ' ×' + f.stacks : ''}</strong><p>${fxText(f)}</p></div>`).join('') || '<p>None right now.</p>'}</div>` : ''}
      ${hero && save.chars[key] && (Story.veteran(save) || save.bag.length) ? wornView(key, !u) : ''}${hero && (u ? u.weapon : save.chars[key] && Gates.open(save)) ? armView(key, u) : ''}${extra(d)}</div>
      ${hero ? `<div class="col abil">${lesson ? `<p class="learned">Stronger since the challenge “${fight(Gates.TEACHERS[Gates.lessons[key].by]).name}”.</p>` : ''}${[['Basic', d.basic], ...(d.enhanced?.of === 'basic' ? [['Enhanced basic', d.enhanced]] : []), ['Skill', d.skill], ...(d.enhanced && d.enhanced.of !== 'basic' ? [[d.enhanced.second ? 'Second skill' : 'Enhanced skill', d.enhanced]] : []), ['Ultimate', d.ult], ...(d.shift ? [['Enhanced basic', d.shift.basic], ['Enhanced skill', d.shift.skill]] : []), ...(d.cataclysm ? [['Cataclysm', d.cataclysm]] : []), ['Passive 1', d.talent], ...d.passives.map((p, i) => ['Passive ' + (i + 2), p, i + 1])].map(([n, a, at]) => `<div class="${owned < at ? 'shut' : ''}"><em>${n}</em><strong>${n === 'Skill' || /^Enh|^Second/.test(n) ? `<img src="${Icons.skill(looksPlus(key, /basic/.test(n) ? 'basic' : 'skill', n !== 'Skill'))}" alt="">` : ''}${a.name}</strong>${owned < at ? `<span class="lock">Locked. The ${ELEMENTS[d.element].name} tree of the Guild boost unlocks it${lvl < Guild.MAJORS[at - 1].lvl ? `, from balance level ${Guild.MAJORS[at - 1].lvl} on` : ''}.</span>` : ''}<p>${learnt(n, a)}</p></div>`).join('')}</div>` : made ? `<div class="col abil"><div><em>Machine</em><strong>${d.kind}</strong><p>${d.desc}</p></div></div>` : ''}`;
    el.querySelector('.pic').append(copy(u ? looksLike(u) : key));
  }
  // ---------- equipment ----------
  const stars = n => n > 6 ? `<span class="stars ex" role="img" aria-label="EX, ${n - 6} ${n > 7 ? 'stars' : 'star'}">EX ${'★'.repeat(n - 6)}</span>` : `<span class="stars" aria-label="${n} ${n > 1 ? 'stars' : 'star'}">${'★'.repeat(n)}</span>`; // 7, 8 and 9 stand for EX 1, 2 and 3 (10 and 11 for 4 and 5, which nobody can have yet)
  const plus = (s, v) => `+${p100(v)} ${Gear.NAMES[s]}`, statList = o => Object.entries(o).map(([s, v]) => plus(s, v)).join(', ');
  const pieceIcon = p => `<img class="r${p.stars}" src="${p.box ? Icons.box(p.stars) : Icons.gear(p.set, p.slot)}" alt="">`, boxName = n => `EX ${n - 6} gear box`; // what Fates will brings is a piece or a gear box
  const piece = p => `${pieceIcon(p)}<div><strong>${Gear.sets[p.set].name}</strong><span>${Gear.SLOTS[p.slot].name} ${stars(p.stars)}</span><b>${plus(p.main, Gear.mainValue(p))}</b><small>${p.subs.map(([s, v]) => plus(s, v)).join(', ')}</small></div>`;
  const setLines = (k, n = 0) => { const s = Gear.sets[k]; return `<li class="${n >= 2 ? 'in' : ''}"><b>2 pieces</b> ${statList(s.two)}</li><li class="${n >= 4 ? 'in' : ''}"><b>4 pieces</b> ${s.four.desc}</li>`; };
  function wornView(k, edit) { // the four slots and set bonuses on the status sheet; buttons only outside of battle
    const l = Gear.worn(save, k), n = Gear.counts(l), tag = edit ? 'button' : 'div';
    return `<div class="worn"><h3>Equipment</h3><div class="slots">${Object.entries(Gear.SLOTS).map(([s, d]) => { const p = l.find(x => x.slot === s); return `<${tag} data-slot="${s}"><img class="${p ? 'r' + p.stars : ''}" src="${Icons.gear(p?.set || '', s)}" alt=""><span>${d.name}</span>${p ? `${stars(p.stars)}<b>${plus(p.main, Gear.mainValue(p))}</b>` : '<small>Empty</small>'}</${tag}>`; }).join('')}</div>${Object.keys(n).filter(s => n[s] >= 2).map(s => `<div class="set"><strong>${Gear.sets[s].name}, ${n[s]} of 4</strong><ul>${setLines(s, n[s])}</ul></div>`).join('')}</div>`;
  }
  const armStat = (s, v) => `<div>${stat(s, { hp: 'HP', atk: 'ATK', def: 'DEF', spd: 'Speed', cr: 'Crit rate', cd: 'Crit damage', be: 'Break Effect' }[s])}<dd>+${v < 1 ? p100(v) : v}</dd></div>`;
  const oreText = n => `${n.toLocaleString('en-US')} ore`, rareText = n => `${n.toLocaleString('en-US')} rare ore`, epicText = n => `${n.toLocaleString('en-US')} epic ore`, legendText = n => `${n.toLocaleString('en-US')} legendary ore`, priceText = n => [n.ore && oreText(n.ore), n.rare && rareText(n.rare), n.epic && epicText(n.epic), n.legend && legendText(n.legend)].filter(Boolean).join(' and ');
  function forgeView(k) { // what the next level costs, and the highest one the ore is enough for
    const l = Weapons.level(save, k), top = Weapons.reach(save, k), next = Weapons.cost(l), all = Weapons.cost(l, top);
    const purse = `<p class="ore"><img src="${Icons.ore}" alt="">You have <b>${oreText(save.ore)}</b></p>${save.won >= Weapons.FURTHER ? `<p class="ore"><img src="${Icons.rare}" alt="">and <b>${rareText(save.rare)}</b></p>` : ''}${Story.deepest(save) ? `<p class="ore"><img src="${Icons.epic}" alt="">and <b>${epicText(save.epic)}</b></p>` : ''}${Weapons.legendary(save) ? `<p class="ore"><img src="${Icons.legend}" alt="">and <b>${legendText(save.legend)}</b></p>` : ''}`;
    if (l >= Weapons.cap(save)) return `<div class="forge">${purse}<p>This weapon is at the highest level${l < Weapons.CAP ? ' for now' : ''}.${l === Weapons.RARE ? ' Beat a dungeon at level 105 to go on with epic ore.' : l === Weapons.EPIC ? ' Legendary ore takes it further. The shogun pays 5,200 for 10,000,000 damage, and dismantled EX 2 and EX 3 equipment gives some.' : ''}</p></div>`;
    return `<div class="forge">${purse}<div class="tools"><button data-forge="${l + 1}" class="go"${top > l ? '' : ' disabled'}>Level ${l + 1}<small>${priceText(next)}</small></button>${top > l + 1 ? `<button data-forge="${top}">Up to level ${top}<small>${priceText(all)}</small></button>` : ''}</div>${top > l ? '' : `<p>${l < Weapons.RARE ? `The battles of act 6 bring more ${l < Weapons.HALF ? 'ore' : 'rare ore, from 171 on'}` : l < Weapons.EPIC ? 'The dungeons at level 105 bring more epic ore' : 'More legendary ore can be synthesized from epic ore in the inventory, or comes from dismantled EX 2 and EX 3 equipment'}.</p>`}</div>`;
  }
  function armView(k, u) { // the weapon on the status sheet; before the fifth gate only a hint that there will be one
    const w = Weapons.list[k]; if (!u && !Weapons.open(save)) return `<div class="arm shut"><h3>Weapon</h3><p>Opens once all ${Gates.MOST} Gates of Time are open. ${save.gates} of ${Gates.MOST} so far.</p></div>`;
    return `<div class="arm"><h3>Weapon</h3><div class="held"><span class="pic2"><img src="${Icons.weapon(k)}" alt=""></span><div><strong>${w.name}</strong><em>Level ${Weapons.level(save, k)} of ${Weapons.cap(save)}</em><p>${w.about}</p></div></div><dl>${Object.entries(u ? u.weapon : Weapons.held(save, k)).map(([s, v]) => armStat(s, v)).join('')}</dl><small>Counted before equipment and buffs, so their percentages raise it too.</small>${u ? '' : forgeView(k)}</div>`;
  }
  const label = k => Heroes[k].name + (Heroes[k].form ? ` (${Heroes[k].form})` : ''); // tells two forms of one person apart in lists
  // The equipment screen: tiles of one slot on the left, the open piece large in the middle above the hero's stats, its details on the right.
  let slot = 'head', open = 0, versus = false; // open: id of the piece looked at, versus: the worn piece is shown for comparison
  const ORDER = { stars: (a, b) => b.stars - a.stars || a.set.localeCompare(b.set) || b.id - a.id, fresh: (a, b) => b.id - a.id, set: (a, b) => a.set.localeCompare(b.set) || b.stars - a.stars || b.id - a.id, main: (a, b) => a.main.localeCompare(b.main) || Gear.mainValue(b) - Gear.mainValue(a) || b.id - a.id };
  const row = (s, v, main) => `<div class="${main ? 'main' : ''}">${stat(s, Gear.NAMES[s])}<dd>+${p100(v)}</dd></div>`;
  function pieceCard(p, k) { // everything about one piece; the set lines count it as if the hero wore it
    const l = Gear.worn(save, k).filter(x => x.slot !== p.slot), n = Gear.counts([...l, p])[p.set];
    return `<h3>${Gear.sets[p.set].name}</h3><p class="kind">${Gear.SLOTS[p.slot].name} ${stars(p.stars)}</p><dl>${row(p.main, Gear.mainValue(p), true)}${p.subs.map(([s, v]) => row(s, v)).join('')}</dl><div class="set"><h4><span>Set effect</span></h4><strong>${Gear.sets[p.set].name} (${n})</strong><ul>${setLines(p.set, n)}</ul></div>`;
  }
  function drawGear(k = viewed) {
    const only = $('#gearSet').value, now = save.bag.find(p => p.on === k && p.slot === slot), list = save.bag.filter(p => p.slot === slot && (!only || p.set === only)).sort((a, b) => (b === now) - (a === now) || ORDER[$('#gearSort').value](a, b));
    let p = list.find(x => x.id === open); if (!p) { p = list[0]; open = p?.id || 0; } if (!now || p === now) versus = false;
    $('#gear h2').innerHTML = `${label(k)} <span>/ ${Gear.SLOTS[slot].name}</span>`;
    $('#gearSlots').innerHTML = Object.entries(Gear.SLOTS).map(([s, d]) => { const w = save.bag.find(x => x.on === k && x.slot === s); return `<button role="tab" data-slot="${s}" aria-selected="${s === slot}" aria-label="${d.name}" title="${d.name}" class="${s === slot ? 'on' : ''}"><img class="${w ? 'r' + w.stars : 'none'}" src="${Icons.gear(w?.set || '', s)}" alt=""></button>`; }).join('');
    $('#gearList').innerHTML = list.map(x => `<li><button class="tile r${x.stars}${x === p ? ' on' : ''}" data-id="${x.id}" aria-pressed="${x === p}" aria-label="${Gear.sets[x.set].name}, ${x.stars > 6 ? `EX ${x.stars - 6}` : `${x.stars} ${x.stars > 1 ? 'stars' : 'star'}`}, ${plus(x.main, Gear.mainValue(x))}${x.on ? `, worn by ${label(x.on)}` : ''}${x.lock ? ', locked' : ''}">${pieceIcon(x)}${stars(x.stars)}<b>+${p100(Gear.mainValue(x))} ${SHORT[x.main]}</b>${x.on ? `<i data-face="${x.on}"></i>` : ''}${x.lock ? '<em class="padlock"></em>' : ''}</button></li>`).join('') || `<li class="none">${only ? 'No pieces of this set for this slot.' : 'No pieces for this slot yet. Treasure hunts on the map drop them.'}</li>`;
    for (const e of $('#gearList').querySelectorAll('[data-face]')) e.append(face(e.dataset.face));
    $('#gearCount').textContent = `${save.bag.length} of ${Gear.LIMIT}`; $('#gearMany').disabled = !Gear.upTo(save, 7).length;
    $('#gearShow').className = p ? 'r' + p.stars : 'none'; $('#gearShow').innerHTML = versus ? `<div class="worse"><p>Worn now</p>${pieceCard(now, k)}</div>` : `<div class="ring"><img src="${Icons.gear(p?.set || '', slot)}" alt=""></div><p>${!p ? 'Nothing here yet' : p === now ? `Worn by ${label(k)}` : p.on ? `Worn by ${label(p.on)}` : 'Not worn'}</p>`;
    { // the hero's full stats, with what the open piece would change
      const d = Heroes[k], lvl = save.lvl, l = Gear.worn(save, k), of = x => Combat.heroStats(d, lvl, Guild.passives(save, d.element), Guild.boosted(save, k, Gear.sum(x))), a = of(l), next = p && p !== now ? [...l.filter(x => x !== now), p] : null, z = next && of(next), pow = Power.of(save, k), then = next ? Power.of(save, k, next) : pow, text = (v, pc) => pc ? p100(v) : Math.round(v), n = Gear.counts(l), sets = Object.keys(n).filter(x => n[x] > 1);
      $('#gearStats').innerHTML = `<h3><span class="who"></span>${label(k)}<small>Balance level ${lvl}</small></h3><dl><div class="power">${stat('power', 'Power level')}<dd>${might(pow)}${might(then) === might(pow) ? '' : ` <span class="${then > pow ? 'up' : 'down'}"><span class="to" role="img" aria-label="would become"></span>${might(then)}</span>`}</dd></div>${STATS.map(([s, name, pc]) => { const v = text(a[s], pc), w = z ? text(z[s], pc) : v; return `<div>${stat(s, name)}<dd>${v}${w === v ? '' : ` <span class="${z[s] > a[s] ? 'up' : 'down'}"><span class="to" role="img" aria-label="would become"></span>${w}</span>`}</dd></div>`; }).join('')}<div>${stat('energy', 'Ultimate cost')}<dd>${d.maxEnergy}</dd></div></dl><p>${sets.length ? 'Active sets: ' + sets.map(x => `${Gear.sets[x].name} (${n[x]})`).join(', ') : 'No set bonus active.'}</p>`; $('#gearStats .who').append(face(k));
    }
    $('#gearInfo').innerHTML = p ? `<div class="top2"><button data-do="versus" aria-pressed="${versus}" ${now && p !== now ? '' : 'disabled'}>Compare</button><button data-do="lock" aria-pressed="${!!p.lock}"><em class="${p.lock ? 'padlock' : 'padlock off'}"></em>${p.lock ? 'Locked' : 'Lock'}</button></div><div class="about">${pieceCard(p, k)}</div>
      <div class="do">${p.on ? '' : `<button data-do="bin" ${p.lock ? 'disabled title="Unlock it first"' : ''}>Dismantle<small>${gems(Gear.YIELD[p.stars])}${Gear.MELT[p.stars] ? `, ${legendText(Gear.MELT[p.stars])}` : ''}</small></button>`}${p === now ? '<button data-do="off">Take off</button>' : `<button class="go" data-do="on">${p.on ? `Take from ${Heroes[p.on].name}` : now ? 'Switch' : 'Equip'}</button>`}</div>` : `<div class="about"><h3>${Gear.SLOTS[slot].name}</h3><p>The main stat of this slot is ${Gear.SLOTS[slot].main.map(s => Gear.NAMES[s]).join(' or ')}.</p></div>`;
  }
  const SHORT = { hp: 'HP', atk: 'ATK', def: 'DEF', spd: 'SPD', cr: 'CR', cd: 'CD', be: 'BE' }; // for the narrow tiles
  $('#gearSet').innerHTML = '<option value="">All sets</option>' + Object.entries(Gear.sets).map(([k, s]) => `<option value="${k}">${s.name}</option>`).join('');
  $('#gearSet').onchange = $('#gearSort').onchange = () => { drawGear(); $('#gearList').scrollTop = 0; };
  $('#gear').onclick = e => {
    const x = e.target.closest('button'), d = x?.dataset; if (!x) return;
    if (x.id === 'gearMany') return askBin(); if (d.slot) { slot = d.slot; open = 0; drawGear(); $('#gearList').scrollTop = 0; $(`#gearSlots [data-slot="${slot}"]`).focus(); return; }
    if (d.id) { open = +d.id; drawGear(); $(`#gearList [data-id="${open}"]`).focus({ preventScroll: true }); return; }
    if (!d.do) return; const p = save.bag.find(q => q.id === open);
    if (d.do === 'versus') versus = !versus; if (d.do === 'on') Gear.equip(save, open, viewed); if (d.do === 'off') Gear.unequip(save, open); if (d.do === 'lock') { if (p.lock) delete p.lock; else p.lock = true; }
    if (d.do === 'bin') { const l = [...$('#gearList').querySelectorAll('[data-id]')].map(q => +q.dataset.id), i = l.indexOf(open); got(Gear.dismantle(save, [open]), Gear.MELT[p.stars]); open = l[i + 1] || l[i - 1] || 0; } // the next piece opens
    store(); drawGear(); ($(`#gearInfo [data-do="${d.do}"]:not(:disabled)`) || $('#gearInfo button:not(:disabled)') || $('#gearClose')).focus({ preventScroll: true }); if (d.do === 'bin' && Story.lesson(save) === 'legend') teach(); // the first legendary ore
  };
  $('#gearClose').onclick = () => $('#gear').close(); $('#gear').onclose = () => drawParty();
  // the power gems that dismantling has brought, for a few seconds on top of the equipment screen
  const gems = n => `${n} ${n === 1 ? 'gem' : 'gems'}`; let gotOff;
  function got(l, ore) {
    const e = $('#gearGot'); e.replaceChildren(...Object.entries(l).map(([el, n]) => { const x = document.createElement('span'); x.title = gemText(n, el); x.append(Seer.stone(el, HEX[el], 11), `+${n} ${ELEMENTS[el].name}`); return x; })); if (ore) { const x = document.createElement('span'); x.append(image(Icons.legend), `+${legendText(ore)}`); e.append(x); }
    e.hidden = !e.children.length; clearTimeout(gotOff); gotOff = setTimeout(() => { e.hidden = true; }, 4500);
  }
  // dismantling many pieces at once: everything up to a number of stars, except worn and locked pieces. EX 2 and 3 are too rare for that and only go one by one. The second press does it
  let limit = 1, sure = false;
  const levelOf = n => TIERS.find(t => t.stars === n)?.lvl;
  function drawBin() {
    const l = Gear.upTo(save, limit), kept = save.bag.filter(p => p.stars <= limit).length - l.length, many = n => `${n} ${n === 1 ? 'piece' : 'pieces'}`;
    $('#binTiers').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n => `<button data-n="${n}" class="r${n}${n <= limit ? ' in' : ''}" aria-pressed="${n === limit}">${stars(n)}<b>${n > 5 ? 'Fates will' : `Level ${levelOf(n)}`}</b><small>${many(save.bag.filter(p => p.stars === n && !p.on && !p.lock).length)}</small><small>${gems(Gear.YIELD[n])} each</small></button>`).join('');
    $('#binText').innerHTML = `${l.length ? `<b>${many(l.length)}</b> with ${limit > 6 ? 'EX 1 star or less' : limit > 1 ? `${limit} stars or less` : '1 star'} will be dismantled, from all slots. That gives <b>${Gear.worth(l)} power ${Gear.worth(l) === 1 ? 'gem' : 'gems'}</b> of random elements.` : 'There is nothing to dismantle here.'}${kept ? ` ${many(kept)} ${kept === 1 ? 'is' : 'are'} worn or locked and will stay.` : ''}${limit > 4 && l.length ? ' That includes the best equipment in the game.' : ''}`;
    $('#binGo').disabled = !l.length; $('#binGo').textContent = !l.length ? 'Dismantle' : sure ? `Really dismantle ${l.length}?` : `Dismantle ${l.length}`; $('#binGo').classList.toggle('bad', sure);
  }
  function askBin() { limit = 1; sure = false; drawBin(); $('#bin').showModal(); }
  $('#binTiers').onclick = e => { const n = +e.target.closest('[data-n]')?.dataset.n; if (!n) return; limit = n; sure = false; drawBin(); $(`#binTiers [data-n="${n}"]`).focus(); };
  $('#binGo').onclick = () => { if (!sure) { sure = true; return drawBin(); } const l = Gear.dismantle(save, Gear.upTo(save, limit).map(p => p.id)); store(); got(l); $('#bin').close(); drawGear(); $('#gearMany').focus(); };
  $('#binNo').onclick = () => $('#bin').close();
  $('#detail').onclick = e => { const to = +e.target.closest('[data-forge]')?.dataset.forge; if (to) { if (!Weapons.forge(save, viewed, to)) return; store(); Sound.chime(Math.ceil(to / 4)); const y = $('#detail .col').scrollTop; drawParty(); $('#detail .col').scrollTop = y; $('#detail .arm .held').classList.add('done'); $('#detail [data-forge]')?.focus({ preventScroll: true }); return; } const x = e.target.closest('[data-slot]'); if (!x) return; slot = x.dataset.slot; open = 0; versus = false; $('#gearSet').value = ''; drawGear(); $('#gear').showModal(); $('#gearList').scrollTop = $('#gear').scrollTop = 0; $(`#gearSlots [data-slot="${slot}"]`).focus(); };

  let tab;
  function showStatus(id) {
    const l = b.S.units.filter(u => u.side === 'hero' && !u.machine || u.hp > 0); tab = l.find(u => u.id === id) || l[0];
    $('#tabs').replaceChildren(...l.map(u => { const e = document.createElement('button'); e.className = (u.side === 'enemy' ? 'foe' : '') + (u === tab ? ' on' : ''); e.setAttribute('aria-label', u.name); e.append(face(u.key)); e.onclick = () => showStatus(u.id); return e; }));
    sheet($('#sheet'), tab.key, tab); if (!$('#status').open) $('#status').showModal();
  }

  // ---------- saving ----------
  // three save files; the first one has the name the only save had before. An erased file is an empty text.
  const SLOTS = [1, 2, 3], keyOf = n => 'abbey-road-save' + (n > 1 ? '-' + n : ''), peek = n => { try { return Story.read(JSON.parse(localStorage.getItem(keyOf(n)))); } catch { return null; } };
  const store = () => { try { localStorage.setItem(keyOf(opts.slot), JSON.stringify(save)); } catch {} };
  // Playtime: counts while the game is visible. Every 10 seconds only the time is written into the stored save,
  // so a second window that is still open can't overwrite progress with an old state.
  const clock = s => `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  let ticked = performance.now(), spare = 0;
  const keepTime = () => { try { const o = JSON.parse(localStorage.getItem(keyOf(opts.slot))); if (!o) return; o.time = Math.max(o.time || 0, save.time); localStorage.setItem(keyOf(opts.slot), JSON.stringify(o)); } catch {} };
  const drawTime = () => { for (const e of document.querySelectorAll('.clock')) e.textContent = clock(save.time); };
  function tick() {
    const now = performance.now(), d = now - ticked; ticked = now; if (document.hidden || !$('#bye').hidden) return;
    spare += Math.min(d, 2000); const n = spare / 1000 | 0; if (!n) return; // at most 2 seconds at once, so a sleeping computer doesn't count
    spare -= n * 1000; const before = save.time; save.time += n; if ((before / 10 | 0) !== (save.time / 10 | 0)) keepTime(); drawTime();
  }
  const encode = () => btoa(JSON.stringify(save)), decode = t => { try { return Story.read(JSON.parse(atob(t.trim()))); } catch { return null; } };

  // ---------- screens ----------
  const { fights, areas, fight, grounds, TIERS, tiersOf } = Story;
  const huntNo = (s, i = tier) => { const l = tiersOf(s); return 10000 + 100 * s + l[Math.max(0, i - TIERS.length + l.length)].lvl; }; // the number of a treasure hunt at the level picked last (i: place in TIERS)
  const same = Story.selves; // all forms of one person
  const fighters = f => { if (f.event) return f.crew; const l = save.team.filter(k => !f.ban?.includes(k)); return f.need && !l.some(k => same(f.need).includes(k)) ? [f.need, ...l.slice(0, 3)] : l; }; // somebody who has to take part steps in
  function show(id) { for (const m of ['home', 'bye', 'map', 'select', 'seer', 'fates', 'guild', 'gates', 'shogun', 'game']) $('#' + m).hidden = m !== id; scrollTo(0, 0); }
  function leave() { hush(); gen++; b = null; view = {}; busy = false; queue = []; lives = []; casting = aimed = null; byHand.clear(); $('#banner').classList.remove('on'); }

  // Joyworld: small playing cards that drift down in front of the home screen
  const SUITS = ['.#.#.##########.###...#..', '..#...###.#####.###...#..', '..#...###.#####..#...###.', '..#...###.##.##..#...###.']; // 5 x 5: heart, diamond, spade, club
  function drawSuits(g, now) {
    for (let i = 0; i < 22; i++) {
      const y = (i * 61 + now / (45 + i % 5 * 9)) % 260 - 20, x = (i * 89 + Math.sin(now / 1500 + i) * 9 + 400) % 400, turn = calm ? 1 : Math.cos(Math.sin(now / 900 + i * 1.7) * 1.9), w = Math.max(1, Math.abs(turn) * 13), red = i % 2 === 0;
      g.save(); g.translate(Math.round(x), Math.round(y)); g.fillStyle = '#101114'; g.fillRect(-w / 2 - 1, -10, w + 2, 20); g.fillStyle = turn > 0 ? '#fbf7ea' : '#b3202c'; g.fillRect(-w / 2, -9, w, 18);
      if (turn > .3) { g.fillStyle = red ? '#c8202f' : '#22252a'; [...SUITS[red ? i / 2 % 2 : 2 + (i >> 1) % 2]].forEach((c, j) => { if (c === '#') g.fillRect((j % 5 - 2.5) * 1.6 * turn, ((j / 5 | 0) - 2.5) * 1.6, 1.7 * turn, 1.7); }); }
      g.restore();
    }
  }
  // home screen: slices of the story's areas side by side, with the road and the three travellers in front
  function drawHome(now) {
    const c = $('#mash'), g = c.getContext('2d'), look = looks(), greek = look === 'thal', joy = look === 'joy'; if (look === 'aeria') return Aeria.home(g, calm ? 0 : now); if (opts.style === 'past') return Past.home(g, calm ? 0 : now); if (look === 'modern') return Modern.home(g, calm ? 0 : now); if (Duels.LOOKS[opts.style]) return Duels.home(g, calm ? 0 : now, opts.style);
    if (!c._done || c._look !== look) { c._look = look;
      const parts = greek ? [['coast', 0], ['maze', 130], ['temple', 190]] : joy ? [['candy', 10], ['laugh', 90], ['circus', 200], ['heart', 230]] : [['forest', 0], ['village', 40], ['capital', 118], ['hall', 200], ['void', 162]], n = parts.length, W = 400, step = W / n, base = c._done = Art.canvas(W, 225), q = base.getContext('2d');
      for (let y = 0; y < 225; y++) { const lean = Math.round((112 - y) * .22); parts.forEach(([k, sx], i) => { const x0 = i ? Math.round(i * step) + lean : 0, x1 = i < n - 1 ? Math.round((i + 1) * step) + lean : W; q.drawImage(Scenes.get(k).c, Math.max(0, Math.min(W - (x1 - x0), sx + (x0 - i * step))), y, x1 - x0, 1, x0, y, x1 - x0, 1); if (i) { q.fillStyle = '#1c0a1c'; q.fillRect(x0 - 2, y, 4, 1); q.fillStyle = '#fbeedb'; q.fillRect(x0 - 1, y, 2, 1); } }); }
      q.drawImage(Scenes.get('camp').c, 0, 138, W, 47, 0, 178, W, 47); q.fillStyle = '#1c0a1c'; q.fillRect(0, 176, W, 2);
    }
    if (joy && !c._joy) { c._joy = c._done; const q = c._done.getContext('2d'); for (const [m, f] of [['color', '#565b64'], ['multiply', '#8d929c']]) { q.globalCompositeOperation = m; q.fillStyle = f; q.fillRect(0, 0, 400, 225); } q.globalCompositeOperation = 'source-over'; } if (!joy) c._joy = null;
    g.drawImage(c._done, 0, 0); if (joy) return drawSuits(g, calm ? 0 : now); if (calm) return;
    for (const m of motes) { g.globalAlpha = .3 + .3 * Math.sin(now / 700 + m.p); g.fillStyle = greek ? '#ffe9a8' : ['#f4ffb0', '#ffffff', '#ffe9a8', '#c98aff', '#d9a0ff'][Math.min(4, m.x / 80 | 0)]; g.fillRect(((m.x + Math.sin(now / 2600 + m.p) * 12) + 400) % 400 | 0, (m.y - now / 130 + 2250) % 176 | 0, 2, 2); } g.globalAlpha = 1;
  }
  for (const k of ['folio', 'alta', 'liliana']) $('#trio').append(copy(k));
  // how far the story is, for the act that is open or being looked at
  const ACT1 = Story.ACT1, title = f => (f.tale ? (f.code || f.n) + '. ' : '') + f.name;
  const [EX, EX2, EX3] = Story.extras, ACT2 = Story.ACT2, ACT3 = Story.ACT3, ACT4 = Story.ACT4, ACT5 = Story.ACT5, PRE6 = Story.PRE6, SEA = Story.SEA, THRONE = Story.THRONE, nextNo = () => save.won === ACT2 && !save.ex.won ? EX.n : save.won === ACT4 && !save.ex2.won ? EX2.n : save.won === THRONE && !save.ex3.won ? EX3.n : Math.min(fights.length, save.won + 1); // where the story goes on
  const actOf = n => ({ thal: 2, joy: 3, aeria: 4, aeria2: 4, past: 5, pre6: 6, sea: 7, yamato: 7 })[fight(n).page] || 1, actNow = (s = save) => s.won >= PRE6 ? 7 : s.won >= ACT5 ? 6 : s.won > ACT4 || s.ex2.won ? 5 : s.won >= ACT3 ? 4 : s.won > ACT2 || s.ex.won ? 3 : Story.veteran(s) ? 2 : 1;
  const progress = (act, s = save) => { const from = [0, ACT1, ACT2, ACT3, ACT4, ACT5, PRE6][act - 1], all = [ACT1, ACT2, ACT3, ACT4 + 1, ACT5, PRE6, fights.length + 1][act - 1] - from, n = Math.min(all, Math.max(0, s.won - from + (act === 4 ? s.ex2.won : act === 7 ? s.ex3.won : 0))); return `Act ${act > 6 ? 6 : act > 5 ? 'pre-6' : act}: ${n < all ? `${n} of ${all} battles won` : 'complete'}`; };
  // the look of the interface: regular, the golden "Thal" one, "Joyworld" with its playing cards or silver "Aeria" (a teaser for act 4, which also arranges the screens differently) and the sepia "Distant past", which uses the arrangement of Aeria and is a teaser for act 5; all can be picked from the start
  const LOOKS = { regular: '', thal: 'thal', joyworld: 'joy', aeria: 'aeria', past: 'aeria past', modern: 'modern', pyre: 'duel d-pyre', void: 'duel d-void', truth: 'duel d-truth' }, looks = () => LOOKS[opts.style] || '';
  // the challenge looks have to be won first. Options are shared by all save files, so a win in any of them counts
  const wonLook = v => !Duels.LOOKS[v] || [save, ...SLOTS.map(peek)].some(s => s?.best[Duels.LOOKS[v].no]), lookOf = n => Object.keys(Duels.LOOKS).find(k => Duels.LOOKS[k].no === n);
  const sceneOf = n => fight(n).scene || fight(n).area;
  function dress() {
    if (!wonLook(opts.style)) { opts.style = 'regular'; keep(); }
    const on = looks().split(' '), v = opts.style; if (v === 'aeria') Aeria.skin(); if (v === 'past') Past.skin(); if (v === 'modern') Modern.skin(sceneOf(nextNo())); if (Duels.LOOKS[v]) Duels.skin(v);
    for (const c of ['thal', 'joy', 'aeria', 'past', 'modern', 'duel', 'd-pyre', 'd-void', 'd-truth']) document.documentElement.classList.toggle(c, on.includes(c));
    for (const e of $('#optStyle').children) { const k = e.dataset.v, ok = wonLook(k); toggle(e, k === v); e.disabled = !ok; if (Duels.LOOKS[k]) { e.innerHTML = (ok ? '' : '<i class="padlock"></i>') + Duels.LOOKS[k].name; e.title = ok ? '' : `Beat the challenge “${fight(Duels.LOOKS[k].no).name}”`; } }
    $('#styleNote').textContent = Object.keys(Duels.LOOKS).every(wonLook) ? 'Some also move things.' : 'Three from challenges.';
  }
  function setStyle(v) { opts.style = v; keep(); dress(); }
  function openHome() { leave(); dress(); $('#homeNote').textContent = peek(opts.slot) ? `Save file ${opts.slot}. ${progress(actNow())}` : ''; show('home'); }
  function openSettings() { drawFull(); drawSeerLooks(); $('#settings').showModal(); }
  function drawFull() { const can = document.fullscreenEnabled; toggle($('#optFull'), !!document.fullscreenElement); $('#optFull').disabled = !can; $('#fullNote').textContent = can ? '' : 'Press F11 to use the browser’s full screen.'; }
  // save files: play, start or erase one of three
  function pickFile(n) { // changes to another file, which may still be empty
    keepTime(); opts.slot = n; keep(); save = peek(n) || Story.fresh(); viewed = 'alta'; tier = depth = 0; shownAt = -1; actPick = 0; page = 'story'; for (const k in left) delete left[k];
    for (const e of document.querySelectorAll('.falls')) e.classList.remove('falls'); drawTime();
  }
  function drawFiles() {
    $('#fileList').innerHTML = SLOTS.map(n => { const s = peek(n), now = n === opts.slot, l = s && Object.keys(s.chars);
      return `<li class="${now ? 'on' : ''}${s ? '' : ' empty'}" data-n="${n}"><h3>Save file ${n}${now && s ? ' <small>in use</small>' : ''}</h3>${s ? `<div class="crew"></div><p><strong>${progress(actNow(s), s)}</strong><span>${l.length} ${l.length > 1 ? 'characters' : 'character'}, balance level ${s.lvl}</span><span>Playtime ${clock(s.time)}</span></p>` : '<p><strong>Empty</strong><span>A new adventure begins with Alta at balance level 1.</span></p>'}<div class="tools">${s ? `<button data-do="erase" aria-label="Erase save file ${n}">Erase</button>` : ''}<button data-do="play" class="go">${s ? now ? 'Continue' : 'Play' : 'New game'}</button></div></li>`; }).join('');
    for (const e of $('#fileList').children) { const s = peek(+e.dataset.n); if (s) for (const k of s.team) e.querySelector('.crew').append(face(k)); }
  }
  function openFiles() { keepTime(); drawFiles(); $('#files').showModal(); }
  function goOn() { if (!peek(opts.slot)) { save = Story.fresh(); store(); } openMap(); }
  $('#fileList').onclick = e => { const d = e.target.closest('[data-do]')?.dataset.do, n = +e.target.closest('li')?.dataset.n; if (!d) return; if (d === 'erase') return askReset(0, n); if (n !== opts.slot) pickFile(n); $('#files').close(); $('#settings').close(); goOn(); };
  $('#homeFiles').onclick = $('#filesBtn').onclick = openFiles; $('#filesClose').onclick = () => $('#files').close();
  $('#homeGo').onclick = goOn; $('#homeSettings').onclick = $('#mapSettings').onclick = openSettings; $('#mapHome').onclick = openHome; $('#settingsClose').onclick = () => $('#settings').close();
  $('#optFull').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { $('#fullNote').textContent = 'Not possible here. Press F11 instead.'; });
  document.addEventListener('fullscreenchange', drawFull);
  $('#optSpeed').onclick = e => { const n = +e.target.dataset.s; if (n) setSpeed(n); }; $('#optAuto').onclick = () => setAuto(!auto); $('#optRepeat').onclick = () => setRepeat(!opts.repeat); $('#optText').onclick = () => setInstant(!opts.instant);
  function setMap(v) { opts.map = v; keep(); for (const e of $('#optMap').children) toggle(e, e.dataset.v === v); if (!$('#map').hidden) { drawMap(); reveal(); } }
  // The Seers Vision: which of the Seer's looks it shows. Looks that this save file hasn't reached yet stay locked, and don't say what they are
  const SEER_NAMES = { cloak: 'Hooded', true: 'The Seer', ace: 'Ace of Diamonds' }, seerLook = () => Story.seerLook(save, opts.seer);
  function drawSeerLooks() { const l = Story.seerLooks(save), all = l.length === $('#optSeer').children.length; for (const e of $('#optSeer').children) { const k = e.dataset.v, ok = l.includes(k); toggle(e, k === seerLook()); e.disabled = !ok; e.innerHTML = ok ? SEER_NAMES[k] : `<i class="padlock"></i>Battle ${Story.SEER_LOOKS[k]}`; e.title = ok ? '' : `Win battle ${Story.SEER_LOOKS[k]} to unlock this look`; } $('#seerLookNote').textContent = all ? 'Who sits at the table, and his animation.' : 'Win the battle on a button to unlock that look.'; }
  $('#optSeer').onclick = e => { const v = e.target.dataset.v; if (v) { opts.seer = v; keep(); drawSeerLooks(); } };
  $('#optMap').onclick = e => { const v = e.target.dataset.v; if (v) setMap(v); };
  $('#optStyle').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v) setStyle(v); };
  // browsers only let a page close a tab that a page has opened, so a farewell stays behind if it is refused
  $('#homeExit').onclick = async () => { keepTime(); if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); show('bye'); window.close(); }; $('#byeBack').onclick = openHome;

  // wide windows: every screen is laid out for 1280 x 720 and scaled up or down to fit, so nothing scrolls
  function fit() {
    const w = innerWidth, h = innerHeight, on = w >= 900 && w / h >= 1.25, z = on ? Math.min(w / 1280, h / 720) : 1, R = document.documentElement;
    R.classList.toggle('wide', on); document.body.style.zoom = z; R.style.setProperty('--W', w / z + 'px'); R.style.setProperty('--H', h / z + 'px'); if (on) $('#logBox').open = true;
  }
  addEventListener('resize', fit); fit();

  // battle map
  let page = 'story'; // the open tab
  const TABS = { story: 'Story', dungeons: 'Dungeons', challenges: 'Challenges', events: 'Events' }, AFTER = { dungeons: Story.DEEP, challenges: ACT1, events: ACT1 }, tabOf = f => f.event ? 'events' : f.tale ? 'story' : f.page === 'duels' ? 'challenges' : 'dungeons'; // AFTER: the battle that opens a tab
  const PAGES = { story: 'Act 1: Hoperia', thal: 'Act 2: the Thal Kingdom', joy: 'Act 3: Joyworld', aeria: 'Act 4: Aeria, part 1', aeria2: 'Act 4: Aeria, part 2', past: 'Act 5: the distant past', pre6: 'Act pre-6: the first general', sea: 'Act 6, part 1: the Deep Sea Kingdom Aquaria', yamato: 'Act 6, part 2: Yamato', dungeons: 'Dungeons', hunts: 'Treasure hunts', duels: 'Challenges' }; // headings inside the tabs, by a fight's page in story.js
  let chosen = 1, tier = 0, depth = 0, hard = false, shownAt = -1; // shownAt: battles won when the map was last shown. tier and depth: the level last picked for a treasure hunt and a dungeon
  const duelNo = (stage, on = hard) => on && Story.open(save, stage + 10) ? stage + 10 : stage; // a challenge, or its EX2 if that is the difficulty last picked
  $('#areas').innerHTML = areas.map(a => `${[1, ACT1 + 1, ACT2 + 1, ACT3 + 1, Story.HALF + 1, ACT4 + 1, ACT5 + 1, PRE6 + 1, SEA + 1].includes(a.from) && a.key !== 'truth' ? `<h2 class="act" data-act="${a.key}">${PAGES[fight(a.from).page]}</h2>` : ''}<section class="area" data-a="${a.key}"><h2>${a.name}</h2><div class="nodes">${[...fights, ...Story.extras].filter(f => f.area === a.key).map(f => `<button data-n="${f.n}" class="node${f.big ? ' huge' : f.boss ? ' boss' : ''}"><span>${f.code || f.n}</span></button>`).join('')}</div></section>`).join('');
  const strip = (key, mirrored) => { const c = Art.canvas(400, 104), g = c.getContext('2d'); if (mirrored) { g.translate(400, 0); g.scale(-1, 1); } g.drawImage(Scenes.get(key).c, 0, 62, 400, 104, 0, 0, 400, 104); return c; };
  for (const el of document.querySelectorAll('.area')) { el.prepend(strip(el.dataset.a)); const was = Story.TURNS[el.dataset.a]; if (was) { const c = strip(was, true); c.className = 'before'; el.prepend(c); } } // the capital lies over the void until it is swallowed, and the healthy Cyberse over the afflicted one
  const dungeonNo = (stage, i = depth) => Story.dungeons.filter(f => f.stage === stage)[i].n;
  { // the dungeons, one card for each element, and a last one with what they have brought so far
    const e = document.createElement('section'); e.id = 'dungeons'; e.className = 'grounds'; e.innerHTML = `<h2>${PAGES.dungeons}</h2><div>${Story.caves.map((c, i) => `<button data-h="${5001 + i}" style="--el:var(--${c.el})"><span class="pic"></span><strong>${c.name}</strong><small></small></button>`).join('')}<div class="tally"><span class="pic"></span><p></p></div></div>`;
    for (const x of e.querySelectorAll('[data-h]')) {
      const f = fight(dungeonNo(+x.dataset.h)), c = Art.canvas(200, 130), g = c.getContext('2d'), k = f.waves[2][0], s = art[k], X = 100 - s.width / 2 | 0, Y = 127 - s.height; g.drawImage(Scenes.get(f.scene).c, 60, 60, 200, 130, 0, 0, 200, 130);
      g.fillStyle = '#1c0a1c80'; g.beginPath(); g.ellipse(100, 126, s.width * .36, 5, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) g.drawImage(aura[k], X + dx, Y + dy); g.drawImage(s, X, Y); x.querySelector('.pic').replaceWith(c);
    }
    e.querySelector('.tally .pic').append(Fate()); $('#areas').append(e);
  }
  { // treasure hunts, below the dungeons; closed until the final battle of act 1 is won
    const e = document.createElement('section'); e.id = 'hunts'; e.className = 'grounds'; e.innerHTML = `<h2>Treasure hunts</h2><div>${grounds.map((g, i) => `<button data-h="${i + 1}"><span class="pic"></span><strong>${g.name}</strong><small><img src="${Icons.gear(g.set, 'body')}" alt="">${Gear.sets[g.set].name}</small></button>`).join('')}</div>`;
    for (const x of e.querySelectorAll('[data-h]')) { const c = Art.canvas(200, 70); c.getContext('2d').drawImage(Scenes.get(grounds[x.dataset.h - 1].scene).c, 60, 90, 200, 70, 0, 0, 200, 70); x.querySelector('.pic').replaceWith(c); }
    $('#areas').append(e);
  }
  { // the challenges: three large cards with the boss on them
    const e = document.createElement('section'); e.id = 'duels'; e.className = 'grounds'; e.innerHTML = `<h2>${PAGES.duels}</h2><div>${Story.duels.filter(f => f.n === f.stage).map(f => `<button data-h="${f.n}"><span class="pic"></span><strong>${f.name}</strong><small></small></button>`).join('')}</div>`;
    for (const x of e.querySelectorAll('[data-h]')) {
      const f = fight(+x.dataset.h), c = Art.canvas(200, 130), g = c.getContext('2d'), k = f.waves[0][0], s = art[k], X = 100 - s.width / 2 | 0, Y = 126 - s.height; g.drawImage(Scenes.get(f.scene).c, 40, 78, 200, 130, 0, 0, 200, 130);
      g.fillStyle = '#1c0a1c80'; g.beginPath(); g.ellipse(100, 125, s.width * .36, 5, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) g.drawImage(aura[k], X + dx, Y + dy); g.drawImage(s, X, Y); x.querySelector('.pic').replaceWith(c);
    }
    $('#areas').append(e);
  }
  { // the event: a banner with the holiday tickets, and its ten battles with the teams that fight them
    const e = document.createElement('section'); e.id = 'events'; e.className = 'grounds'; e.innerHTML = `<header><div><small>Event</small><h2>${Story.EVENT_NAME}</h2><p>Ten battles with fixed teams, all of them ready to go. Each first win brings ${holidayText(Story.EVENT_TICKETS)}.</p></div><button id="eventSeer"><span class="pic"></span><b></b><small>Happy Holidays</small></button></header><div>${Story.events.map(f => `<button data-h="${f.n}"><span class="pic"></span><strong>${f.name}</strong><small></small></button>`).join('')}</div>`;
    const top = Art.canvas(620, 110), tg = top.getContext('2d'); tg.drawImage(Scenes.get('xmasnight').c, 0, 40, 400, 71, 0, 0, 620, 110); top.className = 'back'; [['krampus', 350], ['santa', 415], ['cocoa', 468]].forEach(([k, x]) => tg.drawImage(art[k], x - art[k].width / 2 | 0, 108 - art[k].height)); e.firstChild.prepend(top); e.querySelector('#eventSeer .pic').append(Seer.gladPass());
    for (const x of e.querySelectorAll('[data-h]')) {
      const f = fight(+x.dataset.h), c = Art.canvas(200, 130), g = c.getContext('2d'), k = f.boss ? f.waves.at(-1)[0] : f.waves.at(-1).at(-1), s = art[k], X = 100 - s.width / 2 | 0, Y = 126 - s.height; g.drawImage(Scenes.get(f.scene).c, 100, 78, 200, 130, 0, 0, 200, 130);
      g.fillStyle = '#1c0a1c80'; g.beginPath(); g.ellipse(100, 125, s.width * .36, 5, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) g.drawImage(aura[k], X + dx, Y + dy); g.drawImage(s, X, Y); x.querySelector('.pic').replaceWith(c);
    }
    e.querySelector('#eventSeer').onclick = () => openSeer(Story.HAPPY); $('#areas').append(e);
  }
  // the long map: the same areas and battles, but side by side on one road (trail.js); Settings switches between the two
  const road = Trail.plan(areas, [EX, ...fights, EX2, EX3]), stops = Object.values(road).flatMap(a => a.nodes), box = $('#areas'), wide = () => document.documentElement.classList.contains('wide'), isLong = () => $('#map').classList.contains('long'), isWorld = () => $('#map').classList.contains('world');
  const walker = Art.canvas(60, 70); walker.id = 'walker'; box.append(walker);
  for (const a of areas) { const el = $(`[data-a="${a.key}"]`), p = road[a.key]; el.style.setProperty('--w', p.w); el.querySelector('h2').dataset.act = PAGES[fight(p.nodes[0][0]).page]; for (const [n, x, y] of p.nodes) { const e = $(`.node[data-n="${n}"]`); e.style.setProperty('--x', x - p.x); e.style.setProperty('--y', y); } }
  function pave() { // draws the backgrounds, once they are needed
    if (pave.done) return; pave.done = true;
    for (const a of areas) { const el = $(`[data-a="${a.key}"]`), add = (key, name, from) => { const c = Trail.paint(Scenes.get(key).c, road[a.key], stops, a.from > 1, from); c.className = name; el.prepend(c); }; const was = Story.TURNS[a.key]; if (was) add(was, 'far before', road[was].x + Math.round((road[was].w - 400) / 2) - road[a.key].x); add(a.key, 'far'); }
    const c = Trail.end('#0d060f'); c.id = 'roadEnd'; box.append(c);
  }
  // the adventure map (world.js): the same battles again, on paths through one drawing of the whole world
  const land = { key: '', at: 0, stop: 0 }, places = World.STOPS.map(p => [road[p.k].nodes[p.i][0], p.x, p.y]); // at: the place where the hero stands. stop: the running walk
  for (const a of areas) { const el = $(`[data-a="${a.key}"]`), [x, y] = World.PLACES[a.key].at; el.querySelector('h2').style.cssText += `--nx:${x};--ny:${y}`; } for (const [n, x, y] of places) { const e = $(`.node[data-n="${n}"]`); e.style.setProperty('--mx', x); e.style.setProperty('--my', y); }
  function travel() { // draws the world when something new can be seen, and lets the hero walk to the chosen battle
    const seen = areas.filter(a => Story.sees(save, a.key)).map(a => a.key), turned = Object.keys(Story.TURNS).filter(k => Story.turned(save, k)), key = [...seen, ...turned].join(), fresh = key !== land.key;
    if (fresh) { land.key = key; $('#earth')?.remove(); const c = World.paint({ seen, turned }); c.id = 'earth'; box.prepend(c); }
    const to = places.findIndex(p => p[0] === chosen), set = ([x, y]) => { walker.style.setProperty('--mx', x); walker.style.setProperty('--my', y); }, way = World.walk(land.at, to), from = land.at; cancelAnimationFrame(land.stop); land.at = to;
    if (calm || fresh || from === to || $('#map').hidden) return set(way.at(-1));
    const start = performance.now(), time = Math.min(1500, 300 + way.length * 9); walker.classList.toggle('back', World.STOPS[to].x < World.STOPS[from].x);
    const step = now => { const t = Math.min(1, Math.max(0, (now - start) / time)), i = Math.min(way.length - 1, Math.round((t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2) * (way.length - 1))); set([way[i][0], way[i][1] - (t < 1 ? Math.abs(Math.sin(t * time / 90)) * 3 : 0)]); if (t < 1) land.stop = requestAnimationFrame(step); }; land.stop = requestAnimationFrame(step);
  }
  const scaleOf = () => $('.area .far').offsetWidth / road[areas[0].key].w; // CSS pixels for one art pixel
  function reveal(smooth) { // brings the chosen battle into view
    if (isWorld()) { const [, x, y] = places.find(s => s[0] === chosen), p = $('#earth').offsetWidth / World.W; return box.scrollTo({ left: x * p - box.clientWidth / 2, top: y * p - box.clientHeight / 2, behavior: smooth && !calm ? 'smooth' : 'instant' }); }
    if (isLong()) return box.scrollTo({ left: stops.find(s => s[0] === chosen)[1] * scaleOf() - box.clientWidth / 2, behavior: smooth && !calm ? 'smooth' : 'instant' });
    box.scrollLeft = 0; if (!wide()) return; const el = nodeOf(chosen), a = areas.find(x => x.key === el.dataset.a); box.scrollTop = a?.from === 1 ? 0 : el.offsetTop - (box.clientHeight - el.offsetHeight) / 2;
  }
  function drawRoad() {
    const on = opts.map === 'road' && page === 'story', all = opts.map === 'world' && page === 'story'; $('#map').classList.toggle('long', on); $('#map').classList.toggle('world', all); if (opts.style === 'modern') { Modern.skin(sceneOf(chosen)); if (!on) columns(); } if (!on && !all) return;
    const [, x, y] = stops.find(s => s[0] === chosen), k = save.team[0] || 'alta', g = walker.getContext('2d'); g.clearRect(0, 0, 60, 70); g.drawImage(art[k], Math.round(30 - art[k].width / 2), 70 - art[k].height); if (all) return travel();
    pave(); walker.style.setProperty('--x', x); walker.style.setProperty('--y', y); columns();
  }
  function columns() {
    const parts = [0, 1, 2].map(() => { const e = document.createElement('div'); e.className = 'part'; return e; }); // the sheet lies below the road, in three columns, and in the modern look always
    [...$('#fight').children].forEach(e => parts[e.matches(".foes,.warn,.set,.repeat") ? 1 : e.matches(".team,.tools") ? 2 : 0].append(e)); $('#fight').replaceChildren(...parts);
  }
  box.addEventListener('wheel', e => { if (!isLong() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const was = box.scrollLeft; box.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : 1); if (box.scrollLeft !== was || wide()) e.preventDefault(); }, { passive: false });
  let grip = null, dragged = false; // the road can be pulled with the mouse; touch screens scroll by themselves
  box.addEventListener('pointerdown', e => { dragged = false; if ((isLong() || isWorld()) && e.pointerType === 'mouse' && e.button === 0 && e.clientX < box.getBoundingClientRect().right - 14 && (e.target !== box || e.offsetY < box.clientHeight)) grip = { x: e.clientX, y: e.clientY, left: box.scrollLeft, top: box.scrollTop, z: parseFloat(document.body.style.zoom) || 1 }; });
  addEventListener('pointermove', e => { if (!grip) return; const d = e.clientX - grip.x, dy = isWorld() ? e.clientY - grip.y : 0; if (!dragged && Math.hypot(d, dy) < 6) return; dragged = true; box.classList.add('pulled'); box.scrollLeft = grip.left - d / grip.z; if (dy) box.scrollTop = grip.top - dy / grip.z; });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { grip = null; box.classList.remove('pulled'); });
  box.addEventListener('dragstart', e => e.preventDefault());
  $('#mapTabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button role="tab" data-page="${k}">${v}</button>`).join('');
  const nextEvent = () => Story.events[Math.min(Story.events.length - 1, save.holiday.won)].n;
  const nodeOf = n => fight(n).event ? $(`[data-h="${n}"]`) : fight(n).tale ? $(`[data-n="${n}"]`).closest('.area') : $(`[data-h="${fight(n).stage}"]`);
  function openMap(n) { toShogun = false;
    if (n === Story.SHOGUN) return openShogun();
    leave(); dress(); chosen = n || nextNo(); show('map'); drawMap();
    reveal(); const r = nodeOf(chosen).getBoundingClientRect(); if (r.bottom > innerHeight && !wide() && !isLong() && !isWorld()) scrollTo(0, Math.max(0, r.top - 80));
    teach();
  }
  const farm = f => f.hunt || f.dungeon, fateText = n => `${n} fate ${n === 1 ? 'ticket' : 'tickets'}`; // farm: the stages that can repeat by themselves
  const might = n => Math.round(n).toLocaleString('en-US'), partyPower = f => Power.party(save, fighters(f)); // power levels, see power.js
  const cyc = n => `${n} ${n > 1 ? 'cycles' : 'cycle'}`, wonIn = n => save.best[n] ? `Beaten in ${cyc(save.best[n])}` : '';
  function drawMap() {
    drawTime(); const n = Story.tickets(save); if (chosen === Story.SHOGUN) chosen = Story.duels[0].n; $('#mapSeer').hidden = !Story.seerOpen(save); { const e = $('#mapFate'); e.hidden = !Story.fateOpen(save); e.innerHTML = `Fates will${save.fate ? ` <b aria-label="${fateText(save.fate)}">${save.fate}</b>` : ''}`; } $('#mapGuild').hidden = !Story.guildOpen(save); $('#mapGuild').textContent = 'Guild boost'; { const e = $('#mapGates'), n = Gates.keys(save); e.hidden = !Gates.open(save); e.innerHTML = `Gates of Time${n ? ` <b aria-label="${keyText(n)}">${n}</b>` : ''}`; } $('#mapSeer').innerHTML = `The Seers Vision${n ? ` <b aria-label="${ticketText(n)}">${n}</b>` : ''}`;
    const f = fight(chosen), duel = f.page === 'duels', loot = Story.loot(f), opened = Story.veteran(save); page = tabOf(f);
    for (const el of document.querySelectorAll('.area,.act')) el.hidden = page !== 'story' || !Story.sees(save, el.dataset.a || el.dataset.act);
    for (const [key, was] of Object.entries(Story.TURNS)) { const el = $(`[data-a="${key}"]`), now = Story.turned(save, key), before = el.classList.contains('voided'); el.classList.toggle('falls', now && (before ? el.classList.contains('falls') : shownAt === areas.find(a => a.key === was).to - 1)); el.classList.toggle('voided', now); el.querySelector('h2').textContent = areas.find(a => a.key === (now ? key : was)).name; }
    shownAt = save.won;
    for (const e of document.querySelectorAll('.node')) { const n = +e.dataset.n, ok = Story.open(save, n); e.disabled = !ok; e.classList.toggle('won', beaten(n)); e.classList.toggle('next', ok && !beaten(n)); e.classList.toggle('on', n === chosen); e.setAttribute('aria-label', `Battle ${fight(n).code || n}, ${ok ? fight(n).name + (beaten(n) ? ', won' : '') : 'locked'}`); }
    $('#where').textContent = f.event ? `Event: ${save.holiday.won} of ${Story.events.length} won` : progress(f.tale ? actOf(f.n) : actNow()).replace(' battles', ''); $('#level').innerHTML = `Balance level <b>${save.lvl}</b>`; $('#level').title = save.lvl >= Story.cap(save) ? 'The highest level' : `XP: ${xpText(save)}`; for (const e of document.querySelectorAll('.grounds')) e.hidden = page !== ({ duels: 'challenges', events: 'events' }[e.id] || 'dungeons');
    Story.caves.forEach((c, i) => { const e = $(`[data-h="${5001 + i}"]`), l = Story.dungeons.filter(d => d.stage === 5001 + i), n = l.filter(d => beaten(d.n)).length; e.disabled = !Story.open(save, l[0].n); e.lastChild.innerHTML = `${icon(c.el)}<span class="marks" role="img" aria-label="${n} of ${l.length} levels beaten">${l.map(d => `<i${beaten(d.n) ? ' class="on"' : ''} title="Level ${d.lvl}${beaten(d.n) ? ', beaten' : ''}"></i>`).join('')}</span>`; });
    $('.tally p').innerHTML = `<b>${fateText(save.fate)}</b>${Object.keys(save.deep).length} of ${Story.dungeons.length} first wins`;
    grounds.forEach((g, i) => { const e = $(`[data-h="${i + 1}"]`), ok = Story.open(save, huntNo(i + 1)); e.disabled = !ok; e.lastChild.innerHTML = ok ? `<img src="${Icons.gear(g.set, 'body')}" alt="">${Gear.sets[g.set].name}` : opened ? `Opens with battle ${g.from}` : `Opens after battle ${ACT1}`; });
    for (const d of Story.duels.filter(d => d.n === d.stage)) { const e = $(`[data-h="${d.n}"]`), x = fight(d.n + 10), ok = Story.open(save, d.n); e.disabled = !ok; e.classList.toggle('secret', !ok); if (d.shogun) { e.classList.add('sho'); e.lastChild.innerHTML = `<b class="tag">Level ???</b>${!ok ? `Opens after battle ${d.from - 1}` : save.shogun.best ? `Best: ${Story.short(save.shogun.best)}` : 'How much can you do?'}`; continue; } e.lastChild.innerHTML = `<b class="tag">${d.code}</b>${ok ? wonIn(d.n) || 'Not beaten yet' : d.master ? `Opens after battle ${d.from - 1}` : 'Opens with a win of stage EX1'}${x && Story.open(save, x.n) ? `<span class="ex2"><b class="tag">${x.code}</b>${wonIn(x.n) || 'Not beaten yet'}</span>` : ''}`; }
    for (const d of Story.events) { const e = $(`[data-h="${d.n}"]`), ok = Story.open(save, d.n); e.disabled = !ok; e.classList.toggle('secret', !ok); e.classList.toggle('won', beaten(d.n)); e.firstChild.nextSibling.textContent = ok ? `${d.stage}. ${d.name}` : `Event battle ${d.stage}`; e.lastChild.textContent = beaten(d.n) ? wonIn(d.n) || 'Beaten' : ok ? holidayText(Story.EVENT_TICKETS) : `Win battle ${d.stage - 1} first`; }
    { const n = Story.holiday(save); $('#eventSeer b').textContent = n; $('#eventSeer').setAttribute('aria-label', `Banner Happy Holidays, ${holidayText(n)}`); }
    for (const e of $('#mapTabs').children) { const k = e.dataset.page, need = AFTER[k]; if (need) { e.disabled = save.won < need; e.innerHTML = e.disabled ? `${TABS[k]} <small>after battle ${need}</small>` : TABS[k]; } e.setAttribute('aria-selected', e.dataset.page === page); e.classList.toggle('on', e.dataset.page === page); }
    const kinds = [...new Set(f.waves.flat())], hp = Combat.Battle.sizeUp(GameData, 'f' + chosen), bars = Object.values(hp).flat(), found = k => Heroes[k].form ? `${Heroes[k].name}’s new form` : Heroes[k].name;
    const team = fighters(f), out = save.team.filter(k => f.ban?.includes(k)), low = !f.event && (!f.arms || f.dungeon || f.hole) && save.lvl < f.lvl, power = f.event ? 0 : partyPower(f), rate = Power.rate(power, f.n);
    const armed = Weapons.open(save) ? Math.min(...team.map(k => Weapons.level(save, k))) : 0; $('#fight').classList.toggle('hunt', !!farm(f) || kinds.length > 4); $('#fight').classList.toggle('deep', !!f.dungeon); $('#fight').classList.toggle('hole', !!f.hole); $('#fight').innerHTML = `<div><h2>${title(f)}</h2><div class="chips">${f.event ? `<span>Level ${f.lvl}</span><span>EX 3 equipment</span><span>Weapon level 100</span>` : ''}${f.arms ? `<span${armed < f.arms ? ' class="low"' : ''}>${Weapons.open(save) ? `Weapon level ${armed}` : 'No weapons yet'}, recommended ${f.arms}</span>` : ''}${f.event || f.arms && !f.dungeon && !f.hole ? '' : `<span${low ? ' class="low"' : ''}>Balance level ${save.lvl}, recommended ${f.lvl}</span>`}${f.hole ? '' : `<span>${f.waves.length} ${f.waves.length > 1 ? 'waves' : 'wave'}</span>`}${f.event ? '' : `<span class="power ${rate}">Power level ${might(power)}, recommended ${might(Power.need(f.n))}</span>`}${f.boss && !f.master ? `<span class="tag">${f.big ? 'Big boss' : 'Boss'}</span>` : ''}${duel && (f.master || !Gates.open(save)) ? `<span class="tag">${f.hole ? 'Opens floor 2' : f.master ? 'Time key' : `${f.code} level`}</span>` : ''}${f.goal ? `<span>Goal: below ${f.goal * 100}% HP</span>` : ''}${save.best[f.n] ? `<span class="won">${wonIn(f.n)}</span>` : ''}</div></div>
      ${f.hunt ? `<div class="tiers" role="group" aria-label="Level">${tiersOf(f.stage).map((t, i) => `<button data-t="${i}" aria-pressed="${t.lvl === f.lvl}" class="r${t.stars}${t.lvl === f.lvl ? ' on' : ''}"><b>Level ${t.lvl}</b>${stars(t.stars)}</button>`).join('')}</div>` : ''}${f.dungeon ? `<div class="tiers" role="group" aria-label="Level">${Story.dungeons.filter(d => d.stage === f.stage).map((d, i) => `<button data-t="${i}" aria-pressed="${d === f}"${d === f ? ' class="on"' : ''}><b>Level ${d.lvl}</b><small>${d.gems} ${d.gems > 1 ? 'gems' : 'gem'}${beaten(d.n) ? ' ✓' : ''}</small></button>`).join('')}</div>` : ''}
      ${duel && !f.master && Gates.open(save) ? `<div class="tiers two" role="group" aria-label="Difficulty">${Story.duels.filter(d => d.stage === f.stage).map((d, i) => { const ok = Story.open(save, d.n); return `<button data-t="${i}" aria-pressed="${d === f}"${d === f ? ' class="on"' : ''}${ok ? '' : ' disabled'}><b>${d.code}</b><small>${ok ? d.arms ? `Weapon level ${d.arms}` : `Level ${d.lvl}` : `Needs all ${Gates.MOST} Gates of Time`}</small></button>`; }).join('')}</div>` : ''}
      <ul class="foes n${kinds.length}">${kinds.map(k => { const d = GameData.enemies[k], n = f.waves.flat().filter(x => x === k).length; return `<li data-f="${k}"><span class="pic"></span><div><strong>${d.name}${n > 1 ? ` <small title="${n} in this battle">×${n}</small>` : ''}</strong><span class="ehp"><img src="${Icons.stat('hp')}" alt="">${hp[k].map(x => x.toLocaleString('en-US')).join(' + ')} HP</span><span class="weak" title="Weaknesses">${d.weak.map(icon).join('')}</span></div></li>`; }).join('')}</ul>
      ${duel ? `<p>${f.about}</p>${f.master ? '' : f.arms ? `<p>One health bar with ${Story.short(f.bossHp)} HP. Every ${f.grows.every} turns the boss gains ${p100(f.grows.atk)} ATK, for good. There are no rewards yet, only the challenge.</p>` : `<p>One health bar with ${Story.short(f.bossHp)} HP. No XP and no equipment. Four pieces with 4 or 5 stars for each character are a good idea.</p>`}${f.hole ? `<p>Every ${f.grows.every} turns Alice gains ${p100(f.grows.atk)} ATK, for good. The first win ${beaten(f.n) ? 'has opened' : 'opens'} <b>floor 2 of the Gates of Time</b> and ${beaten(f.n) ? 'made' : 'makes'} these stronger:</p><div class="pupils">${pupilRow(f.master)}</div>` : f.master ? `<p>No XP and no equipment. ${beaten(f.n) ? 'Its first win gave you a <b>time key</b> and made these characters stronger:' : 'The first win gives a <b>time key</b> and makes these characters stronger:'}</p><div class="pupils">${pupilRow(f.master)}</div>` : f.arms ? '' : `<p>${beaten(f.n) ? 'Its first win has unlocked' : 'The first win unlocks'} the interface style <b>${Duels.LOOKS[lookOf(f.n)].name}</b>.</p>`}` : ''}
      ${f.dungeon ? `<p>${f.about}</p><p>Reward: <b>${gemText(f.gems, f.el)}</b>${f.epic ? `, <b>${epicText(f.epic)}</b>` : ''} and <b>${fateText(f.fate)}</b>${beaten(f.n) ? '. You have the sight tickets of this level already.' : `, plus <b>${ticketText(Story.DEEP_SIGHTS)}</b> for the first win at this level.`} ${f.xp ? `Every win also gives <b>${Story.short(f.xp)} XP</b> for your balance level.` : 'No XP and no equipment.'}</p>` : ''}
      ${f === EX3 ? `<p>One health bar with ${Story.short(bars[0])} HP. The battle ends as soon as ${100 - f.goal * 100}% of it are gone. No XP, no equipment and nothing to win, but the way to the thunder cliffs leads through here.</p>` : f.extra ? `<p>${bars.length} health bars, with ${bars.slice(0, -1).map(Story.short).join(', ')} and ${Story.short(bars.at(-1))} HP. No XP and no equipment, but ${beaten(f.n) ? `its first win has added ${found(f.first)} to The Seers Vision` : 'the first win adds something new to The Seers Vision'}.</p>` : duel || f.dungeon ? '' : f.event ? `<p>Reward: <b>${holidayText(Story.EVENT_TICKETS)}</b> for the first win${beaten(f.n) ? ', which you have already' : ''}. No XP and no equipment.</p><p>This team is fixed and brings everything it needs. Your own party can stay at home.</p>` : `<p>Reward: ${f.ore ? `<b>${oreText(Story.oreOf(save, f))}</b>${f.rare ? ` and <b>${rareText(Story.oreOf(save, f, 'rare'))}</b>` : ' and '}` : ''}${f.rare ? '' : `${Story.short(Story.gain(save, f))} XP for your balance level`}${f.tale && beaten(f.n) ? ' (a quarter of the first win)' : ''}${loot ? ` and ${loot.n} random pieces with ${loot.stars} ${loot.stars > 1 ? 'stars' : 'star'} of this set` : ''}${f.tale && f.n >= Story.SEER && f.n > save.won ? `, and <b>${ticketText(Story.PER_WIN)}</b>${f.n >= Story.FATE ? ` and <b>${fateText(Story.FATES_PER_WIN)}</b>` : ''} for the first win` : ''}.${f.n === Gates.OPENS ? beaten(f.n) ? ' The first win has opened the Gates of Time.' : ' The first win opens the <b>Gates of Time</b> and gives a time key.' : ''}${f.first && !f.extra ? ` ${beaten(f.n) ? `The first win has added ${found(f.first)} to The Seers Vision.` : 'The first win also adds something new to The Seers Vision.'}` : ''}${f.unlock ? f.n > save.won ? ` <b>${Heroes[f.unlock].name}</b> becomes playable.` : ` ${Heroes[f.unlock].name} is playable.` : ''}</p>`}
      ${f.hunt ? `<div class="set"><strong>${Object.keys(Gear.SLOTS).map(s => `<img src="${Icons.gear(f.set, s)}" alt="">`).join('')}${Gear.sets[f.set].name}</strong><ul>${setLines(f.set)}</ul></div>` : ''}${loot && save.bag.length > Gear.LIMIT - loot.n ? '<p class="warn">Your bag is full. Dismantle some equipment in the character menu, or you will miss drops.</p>' : ''}
      <div class="team">${team.map(k => `<div data-m="${k}" style="--st:var(--s${Heroes[k].stars})"><span>${Heroes[k].name}</span><small>${ROLE[Heroes[k].role]}</small></div>`).join('')}</div>
      ${f.need ? `<p class="warn">${Heroes[f.need].name} has to take part in this battle${save.team.some(k => same(f.need).includes(k)) ? '' : save.team.length > 3 ? ` and takes the place of ${Heroes[save.team[3]].name}` : ' and joins your party for it'}.${f.guest && !save.chars[f.need] && !fighters(f).some(k => k !== f.need && same(f.need).includes(k)) ? ' He brings his own equipment.' : ''}</p>` : ''}
      ${f.ban && !(f.first === f.ban[0] && !beaten(f.n)) ? `<p class="warn">${f.ban.map(k => Heroes[k].name).join(' and ')} can’t join this battle${out.length ? ' and will sit out' : ''}.</p>` : ''}${low ? `<p class="warn">Your balance level is too low. ${Story.veteran(save) ? 'Treasure hunts give XP too' : 'Winning earlier battles again gives some XP too'}.</p>` : !f.event && rate === 'low' && team.length ? '<p class="warn">Your power level is far too low. Equipment and the Guild boost raise it.</p>' : ''}
      ${farm(f) ? `<button class="repeat" aria-pressed="${opts.repeat}">Auto-repeat stage after 3 seconds</button>` : ''}
      <div class="tools">${f.event ? '' : '<button id="editTeam">Edit party</button>'}${Script[f.n] && (beaten(f.n) || told(f.n, 'seen')) ? '<button id="watch">Watch story</button>' : ''}<button id="fightGo" class="go" ${team.length ? '' : 'disabled'}>Start battle</button></div>`;
    facesIn($('#fight')); for (const e of $('#fight').querySelectorAll('[data-f]')) e.querySelector('.pic').append(copy(e.dataset.f)); for (const e of $('#fight').querySelectorAll('[data-m]')) e.prepend(face(e.dataset.m));
    if (!f.event) $('#editTeam').onclick = openParty; $('#fightGo').onclick = () => begin(chosen); if ($('#watch')) $('#watch').onclick = () => watch(chosen);
    for (const e of document.querySelectorAll('[data-h]')) { const on = (f.event ? f.n : f.stage) === +e.dataset.h; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); }
    for (const e of $('#fight').querySelectorAll('[data-t]')) e.onclick = () => { const i = +e.dataset.t; if (f.dungeon) chosen = dungeonNo(f.stage, depth = i); else if (duel) chosen = duelNo(f.stage, hard = i > 0); else { tier = i + TIERS.length - tiersOf(f.stage).length; chosen = huntNo(f.stage, tier); } drawMap(); $(`[data-t="${i}"]`).focus(); };
    drawRoad();
  }
  const pupilRow = by => Gates.pupils(by).filter(k => !Story.FIRSTS.some(f => f.first === k) || Story.pool(save).includes(k)).map(k => `<span data-face="${k}" title="${label(k)}"></span>`).join(''), facesIn = box => { for (const e of box.querySelectorAll('[data-face]')) e.replaceChildren(face(e.dataset.face)); }; // who learns something from a master; new forms stay a secret until they are found
  const left = {}; // the battle last looked at in each tab
  $('#mapTabs').onclick = e => { const p = e.target.closest('[data-page]')?.dataset.page; if (!p || p === page) return; left[page] = chosen; openMap(p === 'story' ? left.story && Story.open(save, left.story) ? left.story : nextNo() : left[p] || (p === 'dungeons' ? dungeonNo(5001) : p === 'events' ? nextEvent() : Story.duels[0].n)); };
  $('#areas').onclick = e => { if (dragged) return; const h = +e.target.closest('[data-h]')?.dataset.h, n = h ? h > 6000 ? h : h > 5000 ? dungeonNo(h) : h > 1000 ? duelNo(h) : huntNo(h) : +e.target.closest('.node')?.dataset.n; if (!n) return; if (n === Story.SHOGUN) return openShogun(); chosen = n; drawMap(); if (isLong() || isWorld()) reveal(true); const r = $('#fight').getBoundingClientRect(); if (r.top > innerHeight - 160 && !document.documentElement.classList.contains('wide')) $('#fight').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); };

  // The character menu. A click on a card shows the character; only while the party is being edited does it also choose them.
  let viewed = 'alta', editing = false, direct = false; // direct: opened only to edit the party, so Done leaves the menu
  const roster = $('#roster');
  const rated = box => { // colors and order by stars
    const now = [...box.children], l = box._first ||= now, to = Story.byStars(l.map(e => e.dataset.k)).map(k => l.find(e => e.dataset.k === k)); for (const e of l) e.style.setProperty('--st', `var(--s${Heroes[e.dataset.k].stars})`); if (to.some((e, i) => e !== now[i])) box.append(...to);
  };
  const GROUPS = { // shown by stars, equals stay in this order; on the wide "Edit party" screen each group has its place in style.css (.g1 to .g10)
    'The Guild': ['alta', 'blaze', 'echo', 'liliana', 'choir', 'folio', 'melody', 'fein', 'liora', 'vanessa'],
    'Citizens of Hoperia': ['tinkerly', 'voditta', 'dawn', ...Crowns.trio],
    'The 8 Generals': ['chronos', 'lao', 'dragon', 'fix', 'vartyes', 'felis', 'elsyn', 'callem', 'spectra'], // by rank
    'The Legends of Thal': ['kallista', 'orphion', 'hestione', 'pyrrhos', 'nikandra', 'sibylla', 'kharon', 'athenais'], // as they are met
    'The Trickstar guild': ['acyr', 'lucia', 'alice', 'domino', 'harlo', 'grin', 'barnaby', 'marion', 'theo', 'mabel', 'queenHearts', 'kingSpades', 'kingClubs', 'queenDiamonds'],
    'The Tinkerers of Aeria': Tinker.keys,
    'The people of Aeria': [...Skyfolk.keys, 'ranu'],
    'What is and is not': ['seer', 'will'],
    'The people of Yamato': ['raiden', ...Yamato.xing],
    'The people of Aquaria': ['rochen', 'marlin', 'mantar', ...Sea.guards],
    'Happy Holidays': Story.EVENT,
  };
  roster.innerHTML = Object.entries(GROUPS).map(([name, l], i) => `<section class="g${i + 1}"><h2>${name} <small></small></h2><div>${l.map(k => `<button data-k="${k}">${icon(Heroes[k].element)}<strong>${Heroes[k].name}</strong><small></small></button>`).join('')}</div></section>`).join('');
  roster.insertAdjacentHTML('beforeend', '<div id="flat" hidden></div><p id="nobody" hidden>Nobody fits these filters.</p>');
  const cards = [...roster.querySelectorAll('button')], homes = new Map(cards.map(e => [e, e.parentNode])); for (const e of cards) e.prepend(copy(e.dataset.k));
  // Edit party: everybody in one list, rows of five, with filters. Inside one filter group any of the picked ones is enough, but every group has to fit
  const FILTERS = { role: ['Role', { dps: 'DPS', amp: 'Amp', sustain: 'Sustain' }, d => [d.role]], type: ['Type', Object.fromEntries(['Striker', 'Buster', 'Caster', 'Cataclysm', 'Tinkerer', 'Duelist', 'Hexer', 'Shielder', 'Healer'].map(x => [x, x])), d => [d.type, d.role === 'tinkerer' && 'Tinkerer']], rank: ['Rank', { 6: '6 stars', 5: '5 stars', 4: '4 stars' }, d => [String(d.stars)]] };
  const filter = { role: new Set(), type: new Set(), rank: new Set() }, fits = (k, but) => Object.entries(FILTERS).every(([g, [, , of]]) => g === but || !filter[g].size || of(Heroes[k]).some(x => filter[g].has(x))); // but: a group that does not count
  $('#filters').innerHTML = `<header><h2>Filter</h2><span id="fitting" role="status"></span><button id="noFilter">Clear</button></header>` + Object.entries(FILTERS).map(([g, [name, l]]) => `<div role="group" aria-label="${name}"><h3>${name}</h3><p>${Object.entries(l).sort(([a], [b]) => g === 'rank' ? b - a : 0).map(([v, t]) => `<button data-g="${g}" data-v="${v}"${g === 'rank' ? ` style="--st:var(--s${v})"` : ''}>${t}<small></small></button>`).join('')}</p></div>`).join('');
  $('#filters').onclick = e => { const b = e.target.closest('[data-g]'); if (e.target.closest('#noFilter')) for (const s of Object.values(filter)) s.clear(); else if (b) { const s = filter[b.dataset.g]; s.delete(b.dataset.v) || s.add(b.dataset.v); } else return; roster.scrollTop = 0; drawParty(); };
  const alphabet = (a, b) => Heroes[a].name.localeCompare(Heroes[b].name);
  function drawEdit(shown) { // shown: the cards that are no secret. Found characters first, then by stars
    const flat = $('#flat'), all = Story.byStars(shown.map(e => e.dataset.k).sort(alphabet)), order = [...all.filter(k => save.chars[k]), ...all.filter(k => !save.chars[k])].map(k => shown.find(e => e.dataset.k === k));
    if (order.some((e, i) => flat.children[i] !== e)) flat.append(...order); let n = 0; for (const e of order) { e.style.setProperty('--st', `var(--s${Heroes[e.dataset.k].stars})`); e.hidden = !fits(e.dataset.k); n += !e.hidden; }
    $('#nobody').hidden = n > 0; $('#fitting').textContent = n === order.length ? `All ${n} characters` : `${n} of ${order.length} characters`; $('#noFilter').disabled = !Object.values(filter).some(s => s.size);
    for (const b of $('#filters').querySelectorAll('[data-g]')) { const { g, v } = b.dataset, on = filter[g].has(v), m = order.filter(e => fits(e.dataset.k, g) && FILTERS[g][2](Heroes[e.dataset.k]).includes(v)).length; b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); b.classList.toggle('none', !m); b.lastChild.textContent = m; }
    $('#slots').innerHTML = [0, 1, 2, 3].map(i => { const k = save.team[i], d = Heroes[k]; return k ? `<li><button data-k="${k}" style="--st:var(--s${d.stars})" title="Take ${d.name} out of the party">${icon(d.element)}<i aria-hidden="true">×</i><strong>${d.name}</strong><small>${ROLE[d.role]} ${might(Power.of(save, k))}</small></button></li>` : '<li class="free">Free place</li>'; }).join('');
  }
  $('#slots').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; save.team = save.team.filter(x => x !== k); store(); drawParty(); };
  function drawParty() {
    const t = save.team; if (!editing) for (const e of cards) if (e.parentNode !== homes.get(e)) homes.get(e).append(e); for (const s of roster.querySelectorAll('section')) if (!editing) rated(s.lastElementChild);
    const known = k => !(Story.FIRSTS.some(f => f.first === k) && !Story.pool(save).includes(k)) && (!Story.EVENT.includes(k) || Story.eventOpen(save)); for (const e of cards) e.hidden = !known(e.dataset.k);
    $('#flat').hidden = $('#picks').hidden = !editing; $('#nobody').hidden = true; if (editing) drawEdit(cards.filter(e => !e.hidden));
    for (const s of roster.querySelectorAll('section')) { if (editing) { s.hidden = true; continue; } const l = [...s.querySelectorAll('button:not([hidden])')]; s.hidden = !l.length; s.querySelector('h2 small').textContent = `${l.filter(e => save.chars[e.dataset.k]).length} of ${l.length}`; }
    for (const e of cards) { const k = e.dataset.k, i = t.indexOf(k), have = !!save.chars[k]; e.className = (i >= 0 ? 'on' : '') + (viewed === k && !editing ? ' view' : '') + (have ? '' : ' locked'); e.setAttribute('aria-pressed', editing ? i >= 0 : viewed === k); e.querySelector('small').textContent = have ? `${ROLE[Heroes[k].role]} ${might(Power.of(save, k))}` : Story.JOINS[k] ? `Win battle ${Story.JOINS[k]}` : editing ? '' : 'Not seen yet'; e.querySelector('b')?.remove(); if (i >= 0) { const n = document.createElement('b'); n.textContent = i + 1; e.append(n); } }
    const met = Object.keys(save.chars).length, max = Math.min(4, met);
    $('#select').classList.toggle('edit', editing); $('#selectTitle').textContent = editing ? 'Edit party' : 'Characters';
    $('#count').textContent = editing ? `${t.length} of ${max} chosen. ${t.length < max ? 'Click a character to add them.' : 'Click a chosen one to take them out.'} Power level ${might(Power.party(save, t))}` : `${met} of ${cards.filter(e => known(e.dataset.k)).length} found. Balance level ${save.lvl}. Power level of your party ${might(Power.party(save, t))}`;
    $('#partyEdit').hidden = editing; $('#partyDone').textContent = editing ? 'Done' : 'Back'; $('#partyDone').disabled = !t.length;
    $('#detail').hidden = editing; if (!editing) sheet($('#detail'), viewed);
    const g = $('#camp').getContext('2d'); g.globalAlpha = 1; g.drawImage(Scenes.get('camp').c, 0, 82, 400, 92, 0, 0, 400, 92);
    for (let i = 0; i < 4; i++) { const x = 92 + i * 72; g.fillStyle = '#1c0a1c'; g.globalAlpha = .45; g.beginPath(); g.ellipse(x, 84, 20, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; if (t[i]) g.drawImage(art[t[i]], x - 30, 86 - art[t[i]].height); }
  }
  roster.addEventListener('wheel', e => { if (e.ctrlKey || roster.scrollWidth <= roster.clientWidth + 1 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; roster.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : 1); e.preventDefault(); }, { passive: false }); // one long row in the challenge looks
  function openMenu(edit) { editing = direct = edit; show('select'); viewed = save.team[0] || 'alta'; drawParty(); roster.scrollTop = roster.scrollLeft = 0; }
  let toShogun = false; // the party screen was opened from the shogun's page and leads back there
  const openParty = () => openMenu(true);
  roster.onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; viewed = k; const t = save.team; if (editing && save.chars[k]) { const twin = t.findIndex(x => x !== k && same(k).includes(x)); if (t.includes(k)) save.team = t.filter(x => x !== k); else if (twin >= 0) t[twin] = k; else if (t.length < 4) t.push(k); store(); } drawParty(); if (!editing && $('#detail').getBoundingClientRect().top > innerHeight - 160 && !document.documentElement.classList.contains('wide')) $('#detail').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); };
  $('#partyEdit').onclick = () => { editing = true; drawParty(); $('#partyDone').focus(); };
  $('#partyDone').onclick = () => { if (editing && !direct) { editing = false; drawParty(); $('#partyEdit').focus(); return; } if (toShogun) return openShogun(); show('map'); drawMap(); reveal(); }; $('#mapParty').onclick = () => openMenu(false);

  // The Seers Vision (gacha). The character is drawn and saved as soon as the ticket is used; seer.js shows it.
  const redText = n => `${n.toLocaleString('en-US')} red ${n === 1 ? 'shard' : 'shards'}`, redLine = n => `<p class="red"><img src="${RED}" alt=""><b>${redText(n)}</b> You have ${save.red.toLocaleString('en-US')} now, for the Seer’s shop.</p>`, RED = Seer.shard(2).toDataURL(), kin = k => Combat.kin(Heroes[k].element);
  const ticketText = n => `${n} sight ${n === 1 ? 'ticket' : 'tickets'}`; function holidayText(n) { return `${n} holiday ${n === 1 ? 'ticket' : 'tickets'}`; } const festive = () => actPick === Story.HAPPY, purse = () => Story.purse(save, actPick); // the event’s banner takes tickets of its own
  let vision = null, began = 0; // vision: what the running or finished sight shows
  const gemText = (n, el) => `${n} power ${n === 1 ? 'gem' : 'gems'} of ${ELEMENTS[el].name}`, bare = k => FLAT[k] ||= (([el, col]) => { const s = Seer.heap(el, HEX[el]), c = Art.canvas(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; })(k.split(' ')), FLAT = {}; // the heap of gems in one colour, for example 'fire #ffffff'
  $('#seerGems').innerHTML = Story.ELEMENTS.map(el => `<li data-el="${el}"><b></b></li>`).join(''); for (const e of $('#seerGems').children) e.prepend(Seer.stone(e.dataset.el, HEX[e.dataset.el], 9));
  let actPick = 0, pickedAt = -1e4; // the act whose banner is open (0: not picked yet), and when it was picked
  const BANNERS = { 1: ['Hoperia', 'capital', 30], 2: ['The Thal Kingdom', 'temple', 40], 3: ['Joyworld', 'laugh', 60], 4: ['Aeria'], 5: ['The distant past'], 6: ['Aquaria and Yamato', 'aquaria', 100], 7: ['What is and is not'], [Story.EVERY]: ['Everybody'], [Story.HAPPY]: ['Happy Holidays', 'xmasnight', 100] }, actName = n => n === Story.HAPPY ? 'Event' : n === Story.EVERY ? 'All acts' : `Act ${n}`;
  const EVENTS = [Story.HAPPY], banners = {}, kindOf = n => EVENTS.includes(n) ? 'Event' : 'Perm', shown = { Perm: 0, Event: EVENTS.at(-1) }; // the banners lie in two menus; shown: the one each menu shows while it is closed
  for (const [n, [name]] of Object.entries(BANNERS)) { const e = banners[n] = document.createElement('button'); e.dataset.b = n; e.className = 'b' + n; e.innerHTML = `<span class="pic"></span><span class="t"><small>${actName(+n)}</small><strong>${name}</strong><small class="n"></small></span>`; $(`#drop${kindOf(+n)} .list`).append(e); }
  for (const e of Object.values(banners)) { const [, key, sx] = BANNERS[e.dataset.b], c = Art.canvas(200, 78), g = c.getContext('2d'); if (+e.dataset.b === Story.EVERY) [...$('#dropPerm').querySelectorAll('.back')].forEach((x, i) => { for (let y = 0; y < 78; y++) { const a = i ? Math.round(i * 40 + (39 - y) * .3) : 0; g.drawImage(x, a, y, 200 - a, 1, a, y, 200 - a, 1); } }); /* slanted slices of all others */ else if (key) g.drawImage(Scenes.get(key).c, sx, 58, 200, 78, 0, 0, 200, 78); else { const a = Art.canvas(400, 225), past = e.dataset.b === '5'; (past ? Past : Aeria).home(a.getContext('2d'), 0); g.drawImage(a, past ? 100 : 200, 42, 200, 78, 0, 0, 200, 78); } c.className = 'back'; e.prepend(c); e.querySelector('.pic').append(Seer.orb(+e.dataset.b)); }
  function unfold(kind) { for (const k of ['Perm', 'Event']) { const d = $('#drop' + k), on = k === kind; d.querySelector('.list').hidden = !on; d.firstChild.setAttribute('aria-expanded', on); } } // opens one menu and closes the other
  const unfolded = () => $('#seerMenus').querySelector('.list:not([hidden])');
  $('#seerMenus').onclick = e => {
    const open = e.target.closest('.open'); if (open) { const kind = open.parentNode.id.slice(4); return unfold(open.getAttribute('aria-expanded') === 'true' ? '' : kind); }
    const n = +e.target.closest('[data-b]')?.dataset.b; if (!n) return; unfold(); $(`#drop${kindOf(n)} .open`).focus(); if (n === actPick) return; actPick = n; pickedAt = performance.now(); drawSeerPage();
  };
  document.addEventListener('pointerdown', e => { if (unfolded() && !e.target.closest('#seerMenus,#guide')) unfold(); });
  document.addEventListener('keydown', e => { const l = unfolded(); if (e.key === 'Escape' && l) { unfold(); l.previousElementSibling.focus(); } });
  function drawMenus() {
    shown[kindOf(actPick)] = actPick; shown.Perm ||= [1, 2, 3, 4, 5, 5, 6][actNow() - 1];
    for (const e of Object.values(banners)) { const k = +e.dataset.b, l = Story.pool(save, k); e.classList.toggle('on', k === actPick); e.setAttribute('aria-pressed', k === actPick); e.querySelector('.n').textContent = `${l.filter(x => save.chars[x]).length} of ${l.length} found`; }
    for (const k of ['Perm', 'Event']) { // a closed menu looks like the banner that was picked in it last
      const d = $('#drop' + k), from = banners[shown[k]], o = d.firstChild; d.hidden = k === 'Event' && !Story.eventOpen(save); d.classList.toggle('now', kindOf(actPick) === k); o.className = 'open ' + 'b' + shown[k];
      if (o.dataset.shows !== String(shown[k])) { o.dataset.shows = shown[k]; o.innerHTML = '<span class="pic"></span><span class="t"><small></small><strong></strong><small></small></span><i></i>'; const c = copyOf(from.querySelector('.back')); c.className = 'back'; o.prepend(c); o.querySelector('.pic').append(copyOf(from.querySelector('.pic canvas'))); }
      const t = o.querySelector('.t').children; t[0].textContent = k === 'Event' ? 'Event' : 'Permanent'; t[1].textContent = BANNERS[shown[k]][0]; t[2].textContent = from.querySelector('.n').textContent;
    }
  }
  $('#seerPool').innerHTML = [Story.START, ...Object.keys(Story.JOINS), ...Story.POOL, ...Story.FIRSTS.map(f => f.first), ...Story.EVENT].map(k => `<li data-k="${k}"></li>`).join(''); for (const e of $('#seerPool').children) { const s = document.createElement('span'); s.textContent = Heroes[e.dataset.k].name; e.append(face(e.dataset.k), s); }
  function openSeer(act) { vision = null; if (act === Story.HAPPY) { if (actPick !== act) pickedAt = performance.now(); actPick = act; } actPick ||= [1, 2, 3, 4, 5, 5, 6][actNow() - 1]; Sound.prepare(seerLook(), true); Sound.prepare(seerLook()); if (!calm) for (const s of ['duo', 'duel']) Sound.prepare('cut', s); Sound.duck(false); show('seer'); drawSeerPage(); }
  // the three ratings: their chance, and when one of them comes for sure
  const promise = n => { const dry = Story.dryOf(save, actPick), m = Story.PITY[n] - dry[n], wait = n === 5 && m === 1 && dry[6] === Story.PITY[6] - 1 && Story.chances(save, actPick)[6].length ? 2 : m; return wait === 1 ? 'next sight for sure' : `for sure within ${wait}`; };
  const oddsLine = () => { const who = Story.chances(save, actPick), here = Story.pool(save, actPick).map(k => Heroes[k].stars); return `<span class="odds">${[4, 5, 6].map(n => `<span class="${who[n].length ? '' : 'off'}" style="--st:var(--s${n})"><b class="n">${n}★</b><b>${tenth(Story.CHANCE[n])}</b><i>${who[n].length ? promise(n) : here.includes(n) ? 'all found here' : 'nobody here'}</i></span>`).join('')}</span>`; };
  function drawSeerPage() {
    rated($('#seerPool'));
    const n = purse(), glad = festive(), here = Story.pool(save, actPick), every = actPick === Story.EVERY, left = Story.drawable(save, actPick).length, own = here.filter(k => save.chars[k]).length, busy = !!vision && $('#seerCard').hidden; if (!vision) $('#seerCard').hidden = true;
    $('#seer').classList.toggle('sees', !!vision); $('#seer').classList.toggle('every', every); $('#seerSkip').hidden = !busy; $('#seerAsk').hidden = $('#seerMenus').hidden = !!vision; $('#seerTickets').textContent = glad ? holidayText(n) : ticketText(n);
    for (const e of $('#seerGems').children) { const m = save.gems[e.dataset.el] || 0; e.lastChild.textContent = m; e.title = gemText(m, e.dataset.el); e.classList.toggle('none', !m); }
    $('#seerGo').disabled = !n || !left; $('#seerTen').disabled = n < 10 || !left;
    $('#seerNote').innerHTML = !here.length ? 'Nobody is on this banner yet. Your tickets stay safe until somebody arrives.' : !left ? glad ? `You have found all three. ${n ? 'The shop turns the tickets that are left into sight tickets.' : 'Happy holidays!'}` : `You have found everybody on this banner.${n && Story.unseen(save).length ? ' Your tickets work on the other banners too.' : ' The banner Everybody still takes your tickets.'}` : `${oddsLine()}<span class="rest">${n ? '' : glad ? `Win the next battle of the event to get ${Story.EVENT_TICKETS} holiday tickets. ` : 'Win your next story battle for the first time to get 4 tickets. '}Every other sight: ${Story.GEMS} power gems, ${Story.SHARDS.gem} red shard.${every || !here.some(k => Heroes[k].stars === 4 && !save.chars[k]) ? ` Already yours: ${Story.SHARDS.again} red shards and ${Story.REPEAT[4]}${every ? ` or ${Story.REPEAT[5]}` : ''} power gems.` : ''}</span>`; $('#seerShop b').textContent = save.red.toLocaleString('en-US'); $('#seerShop').title = redText(save.red); $('#seerShop').hidden = !!vision;
    drawMenus(); if (vision) unfold();
    const t = $('#seerTitle').children, total = here.length; t[0].textContent = actName(actPick); t[1].textContent = BANNERS[actPick][0]; t[2].textContent = `${own} of ${total} found`; $('#seerTitle').style.setProperty('--part', total ? own / total : 0);
    $('#seer').classList.toggle('unmasked', seerLook() === 'true'); $('#seer').classList.toggle('ace', seerLook() === 'ace');
    for (const e of $('#seerPool').children) { e.hidden = !here.includes(e.dataset.k); const have = !!save.chars[e.dataset.k], t = `${label(e.dataset.k)}${have ? ', found' : ''}`; e.classList.toggle('have', have); e.title = t; e.firstChild.setAttribute('role', 'img'); e.firstChild.setAttribute('aria-label', t); }
  }
  // one sight, or ten at once: then every character found is shown in turn, the most stars first, because they decide how the pull opens, and all ten results at the end. `ten` holds them until then
  let ten = null; const look = () => cast(1), lookTen = () => cast(10);
  function cast(n) {
    const others = Story.drawable(save, actPick), all = lesson?.key === 'seer' ? Story.firstTen(save) : []; for (let r; all.length < n && (r = Story.sight(save, Math.random, actPick));) all.push(r); if (!all.length) return; store(); // a banner that is complete before the tenth keeps the other tickets
    const who = all.filter(r => r.k).sort((a, b) => Heroes[b.k].stars - Heroes[a.k].stars); for (const s of new Set(who.map(r => SeerCuts.sceneOf(r.k, Heroes[r.k].stars)))) if (s && !calm) Sound.prepare('cut', s); ten = n > 1 ? { all, left: who.slice(1), others } : null; see(who[0] || all[0], others);
  }
  function see({ k, gem, gems, red }, others, again = false) { // again: the next one of ten sights, so the way to the reveal is skipped
    const stars = gem || calm ? 0 : Heroes[k].stars, open = again ? null : SeerCuts.openingOf(stars), time = Seer.timing(stars ? SeerCuts.sceneOf(k, stars) : null, open), late = !again ? 0 : time.scene ? time.cutAt : Seer.T.hold;
    vision = gem ? { gem: true, red, k: gem, element: gem, x: 200, art: x => Seer.heap(x, HEX[x]), flat: (x, col) => bare(x + ' ' + col), hex: x => HEX[x], show: Seer.GEM.show, end: Seer.GEM.end } : { k, gems, red, element: Heroes[k].element, ...time, x: 200, others: others.length > 1 ? others : Story.pool(save, actPick), art: x => art[x], flat: Art.tint, hex: x => HEX[Heroes[x].element] }; began = performance.now() - late * 1000; $('#seerCard').hidden = true; $('#seerCard').classList.remove('ten'); if (calm) began = performance.now() - (vision.show + .1) * 1000; Sound.duck(true); open ? Sound.sight(() => (performance.now() - began) / 1000, 'cut', open) : Sound.sight(() => (performance.now() - began) / 1000, seerLook(), !!gem);
    drawSeerPage(); if (!calm) $('#seerSkip').focus();
  }
  function drawSeer(now) {
    const t = (now - began) / 1000; if (vision?.scene && !vision.heard && t >= vision.cutAt && t < vision.show) { vision.heard = true; Sound.sight(() => (performance.now() - began) / 1000 - vision.cutAt, 'cut', vision.scene); } if (vision) vision.x = document.documentElement.classList.contains('wide') ? 128 : 200;
    Seer.paint($('#orb').getContext('2d'), vision ? calm ? 60 : t : calm ? 0 : now / 1000, vision, seerLook(), actPick, vision || calm ? 9 : (now - pickedAt) / 1000); if (vision && $('#seerCard').hidden && t >= vision.end) showSeen();
  }
  function showGems() {
    const el = vision.k, n = purse(); $('#seerCard').style.setProperty('--el', `var(--${el})`);
    $('#seerCard').innerHTML = `<p>${seerLook() === 'ace' ? 'The Ace of Diamonds has drawn' : 'The Seer has found'}</p><h2 class="gems">${gemText(Story.GEMS, el)}</h2><p>You have ${gemText(save.gems[el], el)} now, for the Guild boost.</p>${redLine(vision.red)}<p>${oddsLine()}</p>
      <div class="tools"><button id="seenDone">Done</button>${n ? `<button id="seenMore" class="go">Look again (${n} left)</button>` : ''}</div>`;
    $('#seerCard').hidden = false; Sound.duck(false); drawSeerPage(); (n ? $('#seenMore') : $('#seenDone')).focus(); $('#seenDone').onclick = openSeer; if (n) $('#seenMore').onclick = look;
  }
  // the overview of ten sights
  function showTen() {
    const n = purse(), { all } = ten, card = $('#seerCard'), found = all.filter(r => r.k && !r.gems).length, again = all.filter(r => r.gems).length, more = n >= 10 && Story.drawable(save, actPick).length; ten = null; card.classList.add('ten'); card.style.setProperty('--el', 'var(--s5)');
    card.innerHTML = `<h2>${all.length} sights</h2><p>${found ? `${found} new ${found === 1 ? 'character' : 'characters'}` : again ? 'No new character' : 'No character'}${again ? `, ${again} you had already` : ''}${all.length < 10 ? '. You have found everybody on this banner, so the other tickets were not used.' : '.'}</p>${redLine(all.reduce((n, r) => n + r.red, 0))}${all.length < 10 ? '' : `<p>${oddsLine()}</p>`}<ul>${all.map(r => r.k ? `<li class="who" data-k="${r.k}" style="--st:var(--s${Heroes[r.k].stars})"><span>${Heroes[r.k].name}</span>${stars(Heroes[r.k].stars)}${r.gems ? `<b class="plus" title="${gemText(r.gems, kin(r.k))}">+${r.gems}</b>` : ''}</li>` : `<li style="--st:var(--${r.gem})" title="${gemText(Story.GEMS, r.gem)}"><span>${ELEMENTS[r.gem].name}</span><b>×${Story.GEMS}</b></li>`).join('')}</ul>
      <div class="tools"><button id="seenParty">Edit party</button><button id="seenDone"${more ? '' : ' class="go"'}>Done</button>${more ? `<button id="seenMore" class="go">10 more (${n} left)</button>` : ''}</div>`;
    card.querySelectorAll('li').forEach((e, i) => { const { k, gem, gems } = all[i]; e.prepend(k ? face(k) : Seer.stone(gem, HEX[gem], 14)); if (gems) e.querySelector('.plus').prepend(Seer.stone(kin(k), HEX[kin(k)], 8)); });
    card.hidden = false; Sound.duck(false); drawSeerPage(); $(more ? '#seenMore' : '#seenDone').focus(); $('#seenDone').onclick = openSeer; if (more) $('#seenMore').onclick = lookTen; $('#seenParty').onclick = openParty;
  }
  function showSeen() {
    if (ten && vision.gem) return showTen(); if (vision.gem) return showGems();
    const k = vision.k, d = Heroes[k], n = purse(), room = save.team.length < 4 && !same(k).some(x => save.team.includes(x)), more = n && Story.drawable(save, actPick).length;
    $('#seerCard').style.setProperty('--el', `var(--${d.element})`);
    $('#seerCard').innerHTML = `<p>${seerLook() === 'ace' ? 'The Ace of Diamonds has drawn' : 'The Seer has found'}</p><h2>${d.name}</h2><p class="as">${d.title}</p>${vision.gems ? `<p class="again"><b>You have this character already</b>${gemText(vision.gems, kin(k))} for the Guild boost and ${redText(vision.red)} instead. You have ${gemText(save.gems[kin(k)], kin(k))} now.</p>` : vision.red ? redLine(vision.red) : ''}<div class="chips"><span>${icon(d.element)}${ELEMENTS[d.element].name}</span><span>${ROLE[d.role]}</span>${typeChip(d)}${stars(Heroes[k].stars)}</div>
      <p><b>${d.skill.name}</b>${d.skill.desc}</p><p><b>${d.ult.name}</b>${d.ult.desc}</p>
      <div class="tools">${ten ? `${ten.left.length ? '<button id="seenAll">Show all results</button>' : ''}<button id="seenNext" class="go">${ten.left.length ? 'Next character' : 'All results'}</button></div>` : `<button id="seenParty">${room ? 'Add to party' : 'Edit party'}</button>${more ? `<button id="seenMore">Look again (${n} left)</button>` : ''}<button id="seenDone" class="go">Done</button></div>`}`;
    $('#seerCard').hidden = false; Sound.duck(false); drawSeerPage(); $(ten ? '#seenNext' : '#seenDone').focus();
    if (ten) { if (ten.left.length) $('#seenAll').onclick = showTen; $('#seenNext').onclick = () => ten.left.length ? see(ten.left.shift(), ten.others, true) : showTen(); return; }
    $('#seenDone').onclick = openSeer; if (more) $('#seenMore').onclick = look; $('#seenParty').onclick = () => { if (room) { save.team.push(k); store(); } openParty(); viewed = k; drawParty(); };
  }
  $('#seerGo').onclick = look; $('#seerTen').onclick = lookTen; $('#mapSeer').onclick = () => openSeer(); $('#seerBack').onclick = () => { Sound.hush(); Sound.duck(false); show('map'); drawMap(); reveal(); };
  $('#seerSkip').onclick = $('#orb').onclick = () => { if (!vision || !$('#seerCard').hidden) return; if (vision.open && performance.now() - began < vision.cutAt * 1000) { began = performance.now() - vision.cutAt * 1000; return; } /* first over the opening, then over the scene of the character */ const to = performance.now() - (vision.show + .15) * 1000; if (to < began) { began = to; const v = vision; v.heard = true; if (v.scene) Sound.sight(() => (performance.now() - began) / 1000 - v.cutAt, 'cut', v.scene); else Sound.sight(() => (performance.now() - began) / 1000 - .15, seerLook(), !!v.gem); } };

  // ---------- the shop of the Seer ----------
  // Every ware can be bought once, ten times, or as often as the red shards allow
  let shopGem = 'fire', bought = ''; const WARE = {
    ticket: { name: 'Sight ticket', pic: () => Seer.pass(), unit: n => ticketText(n), have: () => Story.tickets(save) },
    gems: { name: 'Power gems', pic: () => copyOf(Seer.heap(shopGem, HEX[shopGem])), unit: n => gemText(n, shopGem), have: () => save.gems[shopGem] || 0 },
    ore: { name: 'Ore', about: 'Weapons from level 1 to 20', pic: () => image(Icons.ore), unit: n => `${n.toLocaleString('en-US')} ore`, have: () => save.ore },
    rare: { name: 'Rare ore', about: 'Weapons from level 20 to 40', pic: () => image(Icons.rare), unit: n => `${n.toLocaleString('en-US')} rare ore`, have: () => save.rare },
    epic: { name: 'Epic ore', about: 'Weapons from level 40 to 60', pic: () => image(Icons.epic), unit: n => `${n.toLocaleString('en-US')} epic ore`, have: () => save.epic },
  };
  const HAWKS = { cloak: 'I take what is left over when a future does not happen. It is red, and it is sharp.', true: 'Shards of futures that nobody will need any more. I collect them. Do not ask what for.', ace: 'Red is my favourite colour, and you brought some! Go on, pick a card. I mean, a ware.' };
  function drawShop() {
    const list = Story.wares(save), num = n => n.toLocaleString('en-US'); $('#shopRed').innerHTML = `<img src="${RED}" alt=""><b>${num(save.red)}</b> red ${save.red === 1 ? 'shard' : 'shards'}`; $('#shopSays').textContent = bought || HAWKS[seerLook()];
    const swaps = Story.allFound(save) ? Story.holiday(save) : 0;
    $('#shopList').innerHTML = (swaps ? `<li class="swap"><span class="pic"></span><div class="what"><h3>Holiday tickets for sight tickets</h3><p>You have found everybody on the banner Happy Holidays. ${swaps > 1 ? `Your last ${holidayText(swaps)} are` : 'Your last holiday ticket is'} worth just as many sight tickets.</p></div><div class="buy">${[1, 10, swaps > 1 && swaps !== 10 ? swaps : 0].map((n, i) => i < 2 || n ? `<button data-swap="${n}" data-i="${i}"${n > swaps ? ' disabled' : ''} aria-label="Exchange ${holidayText(n)} for ${ticketText(n)}"><b>+${n}</b><small>${i > 1 ? 'All: ' : ''}${n} holiday</small></button>` : '<span></span>').join('')}</div></li>` : '') + list.map(k => { const w = Story.WARES[k], x = WARE[k], most = Math.floor(save.red / w.red); return `<li data-ware="${k}"><span class="pic"></span><div class="what"><h3>${x.name}</h3><p>${x.about ? x.about + '. ' : ''}You have ${num(x.have())}.</p>${k === 'gems' ? `<div class="els" role="group" aria-label="Element">${Story.ELEMENTS.map(el => `<button data-el="${el}" class="${el === shopGem ? 'on' : ''}" aria-pressed="${el === shopGem}" title="${ELEMENTS[el].name}" aria-label="${ELEMENTS[el].name}"></button>`).join('')}</div>` : ''}</div><div class="buy">${[1, 10, most > 1 && most !== 10 ? most : 0].map((n, i) => i < 2 || n ? `<button data-n="${n}" data-i="${i}"${n > most ? ' disabled' : ''} aria-label="Buy ${x.unit(w.n * n)} for ${redText(w.red * n)}"><b>+${num(w.n * n)}</b><small>${i > 1 ? 'All: ' : ''}${num(w.red * n)}<img src="${RED}" alt=""></small></button>` : '<span></span>').join('')}</div></li>`; }).join('') + (list.length < 5 ? '<li class="later">Ores for weapons are for sale as soon as all five Gates of Time are open.</li>' : '');
    $('#shopList .swap .pic')?.append(Seer.gladPass()); for (const e of $('#shopList').querySelectorAll('[data-ware]')) e.querySelector('.pic').append(WARE[e.dataset.ware].pic()); for (const e of $('#shopList').querySelectorAll('.els button')) e.append(Seer.stone(e.dataset.el, HEX[e.dataset.el], 9));
  }
  function openShop() { bought = ''; shopGem = [...save.team.map(kin), 'fire'][0]; drawShop(); $('#shop').showModal(); }
  $('#seerShop').prepend(Seer.shard(1)); $('#seerShop').onclick = openShop; $('#shopClose').onclick = () => $('#shop').close(); $('#shop').onclose = () => { if (!$('#seer').hidden) drawSeerPage(); if ($('#inv').open) drawInv(); };
  $('#shopList').onclick = e => {
    const s = e.target.closest('[data-swap]'); if (s) { const n = Story.swap(save, +s.dataset.swap); if (!n) return; store(); bought = `Yours: ${ticketText(n)}.`; Sound.chime(2); drawShop(); ($(`#shopList [data-swap][data-i="${s.dataset.i}"]:not(:disabled)`) || $('#shopClose')).focus(); return; }
    const el = e.target.closest('[data-el]')?.dataset.el, b = e.target.closest('[data-n]'); if (el) { shopGem = el; drawShop(); return $(`#shopList [data-el="${el}"]`).focus(); } if (!b) return;
    const k = b.closest('[data-ware]').dataset.ware, n = Story.buy(save, k, +b.dataset.n, shopGem); if (!n) return; store(); bought = `Yours: ${WARE[k].unit(n)}.`; Sound.chime(2); drawShop(); const again = $(`#shopList [data-ware="${k}"] [data-i="${b.dataset.i}"]:not(:disabled)`) || $('#shopClose'); again.focus();
  };

  // ---------- Fates will ----------
  // The second gacha: one fate ticket is one piece of equipment. The pieces are in the bag as soon as the tickets are used; fates.js shows how they come down.
  let fall = null, fellAt = 0, shownSet = Gear.all[0]; const room = () => Gear.LIMIT - save.bag.length;
  $('#fateSets div').innerHTML = Gear.all.map(k => `<button data-k="${k}"><span>${Object.keys(Gear.SLOTS).map(s => `<img src="${Icons.gear(k, s)}" alt="">`).join('')}</span><b>${Gear.sets[k].name}</b></button>`).join('');
  $('#fateSets div').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { shownSet = k; drawFatePage(); } };
  function openFates() { fall = null; Sound.duck(false); show('fates'); drawFatePage(); }
  function drawFatePage() {
    const n = save.fate, best = Story.difficulty(save), free = room(), pulls = !!fall; if (!fall) $('#fateCard').hidden = true;
    $('#fates').classList.toggle('pulls', pulls); $('#fateSkip').hidden = !pulls || !$('#fateCard').hidden; for (const q of ['#fateAsk', '#fateOdds', '#fateSets']) $(q).hidden = pulls;
    $('#fateTickets').textContent = fateText(n); $('#fateGo').disabled = !n || !free; $('#fateTen').disabled = n < 10 || free < 10; $('#fateThirty').disabled = n < 30 || free < 30;
    $('#fateNote').textContent = !free ? 'Your bag is full. Dismantle some equipment in the character menu first.' : free < 30 && n > free ? `Your bag has room for ${free} more pieces.` : !n ? 'A new story battle gives 5 fate tickets, and every win in a dungeon gives 1 to 10.' : best < Story.DEPTHS.length ? `Beat any dungeon at level ${Story.DEPTHS[best].lvl} for better stars.` : 'You pull at the highest difficulty.';
    $('#fateOdds').innerHTML = `<h2>Dungeon difficulty</h2>${Story.FATES.map((odds, i) => `<div class="${i + 1 === best ? 'on' : ''}"${i + 1 === best ? ' aria-current="true"' : ''}><h3>Level ${Story.DEPTHS[i].lvl}<small>${i + 1 === best ? 'Yours' : i + 1 < best ? 'Beaten' : 'Not beaten yet'}</small></h3>${Object.entries(odds).map(([s, q]) => `<p class="r${s}">${stars(+s)}${Gear.BOXES.includes(+s) ? '<span>gear box</span>' : ''}<b>${tenth(q)}</b></p>`).join('')}</div>`).join('')}`;
    for (const e of $('#fateSets div').children) { const on = e.dataset.k === shownSet; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); } $('#fateSets ul').innerHTML = setLines(shownSet);
  }
  const wish = n => { const list = []; for (let p; list.length < n && (p = Story.fated(save));) list.push(p); if (!list.length) return; store(); fallNow(list); };
  function fallNow(list) {
    const best = Math.max(...list.map(p => p.stars)); if (best > 10) FateCuts.ready(); fall = { list, icons: list.map(p => { const i = new Image(); i.src = p.box ? Icons.box(p.stars) : Icons.gear(p.set, p.slot); return i; }), x: 200, show: Fates.showAt(best), end: Fates.endAt(best), best };
    fellAt = performance.now() - (calm ? (fall.show + 1) * 1000 : 0); $('#fateCard').hidden = true; Sound.duck(true); Sound.sight(() => (performance.now() - fellAt) / 1000, 'fate', best); drawFatePage(); if (!calm) $('#fateSkip').focus();
  }
  function drawFates(now) {
    const t = (now - fellAt) / 1000; if (fall) fall.x = document.documentElement.classList.contains('wide') && fall.list.length < 2 ? 122 : 200;
    Fates.paint($('#heaven').getContext('2d'), calm ? fall ? fall.show + 1 : 1 : fall ? t : now / 1000, fall, calm); if (fall && $('#fateCard').hidden && t >= fall.end) showFell();
  }
  function showFell() {
    const { list } = fall, n = save.fate, free = room(), size = list.length, many = size > 1, more = n >= size && free >= size, c = $('#fateCard'), p = list[0], top = [...list].sort((a, b) => b.stars - a.stars);
    c.className = many ? size > 10 ? 'ten lots' : 'ten' : 'r' + p.stars; c.innerHTML = `${many ? `<h2>${list.length} stars came down</h2><ul>${top.map(x => x.box ? `<li class="r${x.stars}">${pieceIcon(x)}${stars(x.stars)}<b>Gear box</b><small>Any piece you like</small></li>` : `<li class="r${x.stars}" title="${Gear.sets[x.set].name}">${pieceIcon(x)}${stars(x.stars)}<b>${Gear.sets[x.set].name}</b><small>${Gear.SLOTS[x.slot].name}</small><span>${plus(x.main, Gear.mainValue(x))}</span></li>`).join('')}</ul>` : p.box ? `<p>The Will has pulled down</p><h2>${boxName(p.stars)}</h2><p class="kind">${stars(p.stars)}</p><p>Pick any piece of any set, and this box turns into it. It waits for you in the inventory.</p>` : `<p>The Will has pulled down</p><h2>${Gear.sets[p.set].name}</h2><p class="kind">${Gear.SLOTS[p.slot].name} ${stars(p.stars)}</p><dl>${row(p.main, Gear.mainValue(p), true)}${p.subs.map(([s, v]) => row(s, v)).join('')}</dl><ul class="lines">${setLines(p.set)}</ul>`}
      <div class="tools">${list.some(x => x.box) ? '<button id="fellBox">Open the box</button>' : '<button id="fellGear">Characters</button>'}<button id="fellDone"${more ? '' : ' class="go"'}>Done</button>${more ? `<button id="fellMore" class="go">${many ? `${size} more` : 'Pull again'} (${n} left)</button>` : ''}</div>`;
    c.hidden = false; Sound.duck(false); drawFatePage(); $(more ? '#fellMore' : '#fellDone').focus(); $('#fellDone').onclick = openFates; if ($('#fellGear')) $('#fellGear').onclick = () => openMenu(false); if ($('#fellBox')) $('#fellBox').onclick = () => openBox(top[0].stars); if (more) $('#fellMore').onclick = () => wish(size);
  }
  $('#fateGo').onclick = () => wish(1); $('#fateTen').onclick = () => wish(10); $('#fateThirty').onclick = () => wish(30); $('#mapFate').onclick = openFates; $('#fateBack').onclick = () => { fall = null; Sound.hush(); Sound.duck(false); show('map'); drawMap(); reveal(); };
  $('#fateSkip').onclick = $('#heaven').onclick = () => { if (!fall || !$('#fateCard').hidden) return; const to = performance.now() - (fall.show + .1) * 1000; if (to < fellAt) { fellAt = to; Sound.sight(() => (performance.now() - fellAt) / 1000 - .1, 'fate', fall.best); } };

  // ---------- inventory ----------
  // Everything that is owned beside the equipment, which has its own screen in the character menu. The picked item is explained on the right.
  let held = 'physical'; const image = src => Object.assign(new Image(), { src, alt: '' }), SHELVES = [
    ['Power gems and red shards', [...Story.ELEMENTS.map(el => ({ id: el, name: ELEMENTS[el].name, title: `Power gems of ${ELEMENTS[el].name}`, have: () => save.gems[el] || 0, pic: () => copyOf(Seer.heap(el, HEX[el])), about: `They unlock nodes in the Guild boost, which make every ${ELEMENTS[el].name} character stronger for good.`, from: `${Story.caves.find(c => c.el === el).name}, The Seers Vision and dismantled equipment. The Seer sells them too.`, go: ['Guild boost', () => openGuild(el), () => Story.guildOpen(save)] })), { id: 'red', name: 'Red shards', have: () => save.red, pic: () => Seer.shard(3), about: 'The Seer takes them in his shop, for sight tickets, power gems and, once there are weapons, ores.', from: `The Seers Vision: ${Story.SHARDS.gem} with every sight that shows power gems, ${Story.SHARDS[4]} for a new character with 4 stars, ${Story.SHARDS.again} for one you have already.`, go: ['The Seer’s shop', () => { openSeer(); openShop(); }, () => Story.seerOpen(save)] }]],
    ['Ores', [
      { id: 'ore', name: 'Ore', have: () => save.ore, pic: () => image(Icons.ore), about: 'It takes weapons from level 1 to 20. One weapon needs 1,900 of it.', from: 'The battles of act 6 and the Seer’s shop.' },
      { id: 'rare', name: 'Rare ore', have: () => save.rare, pic: () => image(Icons.rare), about: 'It takes weapons from level 20 to 40. One weapon needs 2,100 of it.', from: 'The battles of act 6 from 171 on and the Seer’s shop.' },
      { id: 'epic', name: 'Epic ore', have: () => save.epic, pic: () => image(Icons.epic), about: 'It takes weapons from level 40 to 60. One weapon needs 2,100 of it.', from: 'The dungeons at level 105, the shogun and the Seer’s shop.' },
      { id: 'legend', name: 'Legendary', title: 'Legendary ore', have: () => save.legend, pic: () => image(Icons.legend), about: 'It takes weapons from level 60 to 100. One weapon needs 5,200 of it.', from: 'Dealing 10,000,000 damage in the challenge Challenging the shogun, dismantling equipment with EX 2 (20) or EX 3 (100), and synthesizing. Nobody sells it.' },
    ].map(x => ({ ...x, go: ['Characters', () => openMenu(false), () => Weapons.open(save)] }))],
    ['Tickets', [
      { id: 'sight', name: 'Sight tickets', have: () => Story.tickets(save), pic: () => Seer.pass(), about: 'One ticket is one look into The Seers Vision, where new characters are found.', from: `Story battles from ${Story.SEER} on, the first win in every dungeon at each level, and the Seer’s shop.`, go: ['The Seers Vision', () => openSeer(), () => Story.seerOpen(save)] },
      { id: 'fate', name: 'Fate tickets', have: () => save.fate, pic: () => Fate(), about: 'For one ticket, The Will pulls down one star in Fates will. It is a piece of equipment, or a gear box if you are very lucky.', from: `Story battles from ${Story.FATE} on, and every win in a dungeon.`, go: ['Fates will', () => openFates(), () => Story.fateOpen(save)] },
      { id: 'holiday', name: 'Holiday tickets', when: () => Story.eventOpen(save), have: () => Story.holiday(save), pic: () => Seer.gladPass(), about: 'One ticket is one look at the banner Happy Holidays in The Seers Vision. Once you have found all three characters there, the Seer’s shop exchanges what is left for sight tickets.', from: `The first win in every battle of the event ${Story.EVENT_NAME}, ${Story.EVENT_TICKETS} each time.`, go: ['Happy Holidays', () => openSeer(Story.HAPPY), () => true] },
    ]],
    ['Gear boxes', Gear.BOXES.map(n => ({ id: 'box' + n, name: `EX ${n - 6}`, title: boxName(n), rank: n, have: () => save.boxes[n], pic: () => image(Icons.box(n)), about: `Open it and pick any piece of any set. You get it as EX ${n - 6}, with ${Gear.subCount(n) === 3 ? 'three' : 'four'} bonus stats.`, from: `Fates will, once you have beaten a dungeon at level 105. The chance is ${tenth(Story.FATES.at(-1)[n])}.`, open: n }))],
  ];
  const copyOf = c => { const e = Art.canvas(c.width, c.height); e.getContext('2d').drawImage(c, 0, 0); return e; };
  function openInv(id) { if (typeof id === 'string') held = id; drawInv(); $('#inv').showModal(); $('#invList .on').focus({ preventScroll: true }); }
  function drawInv() {
    $('#invList').innerHTML = SHELVES.map(([name, l]) => `<section><h3>${name}</h3><div>${l.filter(x => !x.when || x.when()).map(x => { const n = x.have(); return `<button data-id="${x.id}" class="${[x.rank ? 'r' + x.rank : '', n ? '' : 'none', x.id === held ? 'on' : ''].join(' ')}" aria-pressed="${x.id === held}"><span class="pic"></span><b>${n.toLocaleString('en-US')}</b><small>${x.name}</small></button>`; }).join('')}</div></section>`).join('');
    const all = SHELVES.flatMap(s => s[1]), x = all.find(q => q.id === held), n = x.have(); for (const e of $('#invList').querySelectorAll('[data-id]')) e.firstChild.append(all.find(q => q.id === e.dataset.id).pic());
    const does = x.open ? n ? `Open ${n > 1 ? 'one' : 'it'}` : '' : x.go[2]() ? x.go[0] : ''; $('#invInfo').className = x.rank ? 'r' + x.rank : '';
    $('#invInfo').innerHTML = `<span class="pic"></span><h3>${x.title || x.name}</h3><p class="have">You have <b>${n.toLocaleString('en-US')}</b></p><p>${x.about}</p><h4>Where it comes from</h4><p>${x.from}</p>${does ? `<div class="tools"><button id="invGo" class="go">${does}</button></div>` : ''}${Weapons.ORES.includes(x.id) && Weapons.legendary(save) ? '<div class="tools"><button id="invFuse">Synthesize</button></div>' : ''}`; $('#invInfo .pic').append(x.pic()); if ($('#invFuse')) $('#invFuse').onclick = openFuse;
    if (does) $('#invGo').onclick = () => { if (x.open) return openBox(x.open); $('#inv').close(); x.go[1](); };
  }
  // Synthesizing: two ores for one of the next rarity, as many at once as the slider says
  const ORE = { ore: oreText, rare: rareText, epic: epicText, legend: legendText }, NEXT = { ore: 'rare', rare: 'epic', epic: 'legend' };
  function openFuse() { drawFuse(); $('#fuseAsk').showModal(); }
  function drawFuse(at = {}) {
    $('#fuseList').innerHTML = Object.keys(NEXT).map(k => { const max = Weapons.fusable(save, k), n = Math.min(max, at[k] ?? max); return `<li data-k="${k}"${max ? '' : ' class="none"'}><div class="side"><img src="${Icons[k]}" alt=""><b></b><small>You have ${ORE[k](save[k])}</small></div><div class="mid"><input type="range" min="${max ? 1 : 0}" max="${max}" value="${n}" aria-label="How many ${ORE[NEXT[k]](0).slice(2)}"${max ? '' : ' disabled'}><button class="go"${max ? '' : ' disabled'}>Synthesize</button></div><div class="side"><img src="${Icons[NEXT[k]]}" alt=""><b></b><small>You have ${ORE[NEXT[k]](save[NEXT[k]])}</small></div></li>`; }).join('');
    for (const e of $('#fuseList').children) {
      const k = e.dataset.k, r = e.querySelector('input'), [a, z] = e.querySelectorAll('.side b'), say = () => { a.textContent = `− ${(r.value * Weapons.FUSE).toLocaleString('en-US')}`; z.textContent = `+ ${(+r.value).toLocaleString('en-US')}`; }; r.oninput = say; say();
      e.querySelector('button').onclick = () => { if (!Weapons.fuse(save, k, +r.value)) return; store(); Sound.chime(4); const keep = Object.fromEntries([...$('#fuseList').children].filter(x => x !== e).map(x => [x.dataset.k, +x.querySelector('input').value || undefined])); drawFuse(keep); const q = $(`#fuseList [data-k="${NEXT[k]}"]`) || $(`#fuseList [data-k="${k}"]`); q.classList.add('new'); $('#fuseClose').focus(); };
    }
  }
  $('#fuseClose').onclick = () => $('#fuseAsk').close(); $('#fuseAsk').onclose = () => { if ($('#inv').open) drawInv(); };
  $('#mapInv').onclick = openInv; $('#invClose').onclick = () => $('#inv').close();
  $('#invList').onclick = e => { const id = e.target.closest('[data-id]')?.dataset.id; if (!id) return; held = id; drawInv(); $(`#invList [data-id="${id}"]`).focus({ preventScroll: true }); };
  // A gear box: the player picks set, slot and main stat, only the bonus stats are left to chance.
  let chest = null; // rank, set, slot, main, and got: the piece, once the box is open
  function openBox(rank) { chest = { rank, set: shownSet, slot: 'head', main: Gear.SLOTS.head.main[0], got: null }; drawBox(); $('#boxAsk').showModal(); $('#boxBody .on').focus({ preventScroll: true }); }
  function drawBox() {
    const { rank, set, slot, main, got } = chest, n = save.boxes[rank], full = Gear.full(save), p = got || { stars: rank, set, slot, main }, count = Gear.subCount(rank) === 3 ? 'three' : 'four';
    $('#boxPic').src = Icons.box(rank); $('#boxAsk').className = 'r' + rank; $('#boxTitle').textContent = got ? 'The box is open' : boxName(rank); $('#boxLeft').textContent = got ? `It is in your bag now. ${n ? `You have ${n} more of these boxes.` : ''}` : full ? 'Your bag is full. Dismantle some equipment in the character menu first.' : `Pick the piece you want. You have ${n} of these.`;
    const pick = (name, l, now) => `<div class="pick" role="group" aria-label="${name}">${l.map(([k, html]) => `<button data-${name}="${k}" class="${k === now ? 'on' : ''}" aria-pressed="${k === now}">${html}</button>`).join('')}</div>`;
    const card = `<div class="card"><div class="top">${pieceIcon(p)}<div><h3>${Gear.sets[p.set].name}</h3><p class="kind">${Gear.SLOTS[p.slot].name} ${stars(rank)}</p></div></div><dl>${row(p.main, Gear.mainValue(p), true)}${got ? got.subs.map(([s, v]) => row(s, v)).join('') : ''}</dl>${got ? '' : `<p>And ${count} random bonus stats, all with rolls that only EX ${rank - 6} has.</p>`}<ul>${setLines(p.set)}</ul></div>`;
    $('#boxBody').className = got ? 'done' : ''; $('#boxBody').innerHTML = got ? card : `<div class="sets">${pick('set', Gear.all.map(k => [k, `<img src="${Icons.gear(k, slot)}" alt=""><b>${Gear.sets[k].name}</b>`]), set)}</div><div class="rest">${pick('slot', Object.entries(Gear.SLOTS).map(([k, d]) => [k, `<img src="${Icons.gear(set, k)}" alt=""><b>${d.name}</b>`]), slot)}${pick('main', Gear.SLOTS[slot].main.map(s => [s, plus(s, Gear.mainValue({ main: s, stars: rank }))]), main)}${card}</div>`;
    $('#boxNo').textContent = got ? 'Done' : 'Not now'; $('#boxGo').hidden = got && !n; $('#boxGo').disabled = !got && (full || !n); $('#boxGo').textContent = got ? 'Open another' : 'Take this piece';
  }
  $('#boxBody').onclick = e => { const d = e.target.closest('.pick button')?.dataset; if (!d) return; const [k] = Object.keys(d); chest[k] = d[k]; if (k === 'slot') chest.main = Gear.SLOTS[chest.slot].main[0]; const y = $('#boxBody .sets').scrollTop; drawBox(); $('#boxBody .sets').scrollTop = y; $(`#boxBody [data-${k}="${d[k]}"]`).focus({ preventScroll: true }); };
  $('#boxGo').onclick = () => { if (chest.got) { chest.got = null; drawBox(); return; } chest.got = Gear.unbox(save, chest.rank, chest.set, chest.slot, chest.main); if (!chest.got) return; store(); Sound.chime(5); drawBox(); $('#boxNo').focus(); };
  $('#boxNo').onclick = () => $('#boxAsk').close(); $('#boxAsk').onclose = () => { if ($('#inv').open) drawInv(); if ($('#fellBox') && !Gear.BOXES.some(n => save.boxes[n])) $('#fellBox').remove(); if (!$('#fates').hidden) drawFatePage(); };

  // ---------- Guild boost ----------
  // Seven power trees. The rules are in guild.js, the shapes and the picture behind the nodes in tree.js.
  Object.assign(Tree.glyph, GLYPH); let grove = 'physical', picked = null, treeWay = []; const points = (s, v) => `+${['hp', 'atk', 'def', 'spd'].includes(s) ? +v.toFixed(1) : tenth(v)} ${STATS.find(x => x[0] === s)[1].replace('Max ', '')}`;
  $('#guildTabs').innerHTML = Story.ELEMENTS.map(el => `<button data-el="${el}" style="--el:var(--${el})"><span class="gem"></span><span><b>${ELEMENTS[el].name}</b><small></small></span></button>`).join(''); for (const e of $('#guildTabs').children) e.firstChild.append(Seer.stone(e.dataset.el, HEX[e.dataset.el], 11));
  $('#tree').insertAdjacentHTML('beforeend', Guild.nodes.map(n => `<button data-id="${n.id}" class="${n.major ? 'major' : ''}">${n.major ? n.major + 1 : `<img src="${Icons.stat(n.stat)}" alt="">`}</button>`).join(''));
  const treeNodes = [...$('#tree').querySelectorAll('button')], nodeName = n => n.major ? `Passive ${n.major + 1}` : points(n.stat, n.add);
  function openGuild(el = grove) { if (el !== grove) picked = null; grove = el; show('guild'); drawGuild(); const x = $('#treeBox'); x.scrollLeft = (x.scrollWidth - x.clientWidth) / 2; }
  function drawGuild() {
    const el = grove, have = new Set(Guild.own(save, el)), gems = save.gems[el] || 0, name = ELEMENTS[el].name, n = picked === null ? null : Guild.nodes[picked], P = Tree.place(el); $('#guild').style.setProperty('--el', `var(--${el})`);
    treeWay = n && Guild.path(save, el, n.id) || []; const cost = Guild.price(treeWay), way = new Set(treeWay);
    $('#guildLevel').innerHTML = `Balance level <b>${save.lvl}</b>`;
    for (const e of $('#guildTabs').children) { const k = e.dataset.el, on = k === el; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); e.querySelector('small').textContent = `${save.gems[k] || 0} ${save.gems[k] === 1 ? 'gem' : 'gems'}, ${Guild.own(save, k).length} of ${Guild.nodes.length}`; }
    treeNodes.forEach((e, i) => { const m = Guild.nodes[i], own = have.has(i), shut = m.lvl > save.lvl; e.style.left = P[i][0] / Tree.W * 100 + '%'; e.style.top = P[i][1] / Tree.H * 100 + '%'; e.className = [m.major ? 'major' : '', own ? 'own' : shut ? 'shut' : way.has(i) ? 'way' : '', i === picked ? 'on' : ''].join(' '); e.setAttribute('aria-pressed', i === picked); e.setAttribute('aria-label', `${nodeName(m)}, ${own ? 'unlocked' : shut ? `opens at balance level ${m.lvl}` : `${m.cost} gems`}`); });
    const text = n?.major ? `Unlocks the ${['second', 'third'][n.major - 1]} passive of every ${name} character.` : n ? `For every ${name} character, on top of their equipment.` : '';
    $('#nodeInfo').innerHTML = `<p class="purse"><span></span><b>${gems}</b> ${gems === 1 ? 'gem' : 'gems'} of ${name}</p>${!n ? '<h2>Pick a node</h2><p>Power gems come from the dungeon of this element, from The Seers Vision and from dismantled equipment.</p>' : `<h2>${nodeName(n)}</h2><p>${text}</p>${have.has(n.id) ? '<p class="done">Unlocked</p>' : n.lvl > save.lvl ? `<p class="warn">Opens at balance level ${n.lvl}. Costs ${n.cost} gems.</p>` : `<p>${treeWay.length > 1 ? `The way there: <b>${treeWay.length} nodes</b> for <b>${cost} gems</b>.` : `Costs <b>${cost} gems</b>.`}${cost > gems ? ` You need ${cost - gems} more.` : ''}</p><button id="nodeGo" class="go"${cost > gems ? ' disabled' : ''}>${treeWay.length > 1 ? `Unlock ${treeWay.length} nodes` : 'Unlock'}</button>`}`}`;
    $('#nodeInfo .purse span').append(Seer.stone(el, HEX[el], 9)); if ($('#nodeGo')) $('#nodeGo').onclick = () => { if (!Guild.unlock(save, el, picked)) return; store(); drawGuild(); treeNodes[picked].focus({ preventScroll: true }); };
    const sum = Guild.flat(save, el), l = Object.keys(sum), folk = Object.keys(save.chars).filter(k => Heroes[k].element === el), major = Guild.passives(save, el);
    $('#guildSum').innerHTML = `<h3>${name} characters gain</h3>${l.length ? `<dl>${STATS.filter(([s]) => sum[s]).map(([s, t]) => `<div>${stat(s, { hp: 'HP', cd: 'Crit dmg', be: 'Break', ehr: 'Hit rate', res: 'Resistance' }[s] || t)}<dd>${points(s, sum[s]).split(' ')[0]}</dd></div>`).join('')}</dl>` : '<p>Nothing yet.</p>'}<p>${major ? `Passive${major > 1 ? 's 2 and 3 are' : ' 2 is'} unlocked.` : 'Passives 2 and 3 are still locked.'}</p><div class="folk" aria-label="Your ${name} characters">${folk.map(k => `<span data-k="${k}" title="${label(k)}"></span>`).join('') || '<p>You have no character of this element yet.</p>'}</div>`;
    for (const e of $('#guildSum .folk').querySelectorAll('[data-k]')) e.append(face(e.dataset.k));
    $('#guildSteps').innerHTML = `<h3>Steps</h3><ul>${Guild.STEPS.map((s, i) => { const all = Guild.nodes.filter(m => !m.major && m.step === i), m = Guild.MAJORS.findIndex(x => x.lvl === s.lvl); return `<li class="${s.lvl <= save.lvl ? 'in' : ''}"><b>Level ${s.lvl}</b><span>${all.filter(x => have.has(x.id)).length} of ${s.n}${m < 0 ? '' : `, passive ${m + 2}`}</span><span>${s.cost} gems each</span></li>`; }).join('')}</ul>`;
  }
  function drawTree(now) { Tree.paint($('#tree canvas').getContext('2d'), grove, HEX[grove], new Set(Guild.own(save, grove)), treeWay, save.lvl, calm ? 0 : now / 1000); }
  $('#tree').onclick = e => { const id = e.target.closest('[data-id]')?.dataset.id; if (id === undefined) return; picked = +id; drawGuild(); };
  $('#guildTabs').onclick = e => { const el = e.target.closest('[data-el]')?.dataset.el; if (el) openGuild(el); };
  $('#mapGuild').onclick = () => openGuild(); $('#guildBack').onclick = () => { show('map'); drawMap(); reveal(); };

  // ---------- challenging the shogun ----------
  // Her own page instead of the panel next to the challenges: she stands in the rain, and the rewards are a ladder. The rules are in story.js (PRIZES, score), the picture is in shogun.js.
  const mil = n => `${n / 1e6}M`, reached = () => Story.PRIZES.filter(p => p.at <= save.shogun.best).length;
  const prizeIcons = p => [[Seer.pass, Story.PRIZE_TICKETS, ticketText], [Fate, Story.PRIZE_TICKETS, fateText], p.epic && [() => image(Icons.epic), p.epic, epicText], p.legend && [() => image(Icons.legend), p.legend, legendText], p.box && [() => image(Icons.box(p.box)), p.n, n => `${n} EX ${p.box - 6} gear boxes`]].filter(Boolean);
  function fillPrizes(box, p) { box.replaceChildren(...prizeIcons(p).map(([pic, n, say]) => { const e = document.createElement('span'), b = document.createElement('b'); e.title = say(n); b.textContent = n.toLocaleString('en-US'); b.setAttribute('aria-label', say(n)); e.append(pic(), b); return e; })); }
  function ladder(box, fresh = []) { // the rewards, the largest on top; fresh: the ones a run has just brought
    const s = save.shogun; box.innerHTML = [...Story.PRIZES].reverse().map(p => { const i = Story.PRIZES.indexOf(p), from = Story.PRIZES[i - 1]?.at || 0, got = s.paid.includes(p.at), k = Math.max(0, Math.min(1, (s.best - from) / (p.at - from))); return `<li class="${[got ? 'got' : '', !got && s.best >= from ? 'next' : '', fresh.includes(p) ? 'fresh' : ''].join(' ')}" data-i="${i}"><i class="rail"><u style="height:${k * 100}%"></u></i><strong>${mil(p.at)}</strong><div></div><small>${got ? 'Received' : ''}</small></li>`; }).join('');
    for (const e of box.children) fillPrizes(e.querySelector('div'), Story.PRIZES[e.dataset.i]);
  }
  function openShogun() { leave(); dress(); toShogun = false; chosen = Story.duels[0].n; page = 'challenges'; show('shogun'); drawShogun(); teach(); }
  function drawShogun() {
    const f = fight(Story.SHOGUN), d = GameData.enemies.x_raiden, team = fighters(f), best = save.shogun.best;
    $('#shoHer').innerHTML = `<span class="lv">Level ???</span><h2>Raiden Rei</h2><p>${f.about} She can’t be beaten. Deal as much damage as you can in <b>${f.limit} cycles</b>. Every ${f.grows.every} of her turns she gains ${p100(f.grows.atk)} ATK, and if your party falls, the damage still counts.</p><span class="weak" title="Weaknesses">${d.weak.map(icon).join('')}</span>`;
    $('#shoLadder').innerHTML = `<p class="best"><small>Your best run</small><b>${best ? best.toLocaleString('en-US') : 'None yet'}</b></p><ol></ol><p class="note">Each reward once. One strong run can reach several.</p>`; ladder($('#shoLadder ol'));
    $('#shoTeam').innerHTML = `${team.map(k => `<span data-face="${k}" title="${label(k)}"></span>`).join('')}<small>Power level <b>${might(partyPower(f))}</b></small>`; facesIn($('#shoTeam')); $('#shoGo').disabled = !team.length;
  }
  $('#shoBack').onclick = () => openMap(Story.duels[0].n); $('#shoGo').onclick = () => start(Story.SHOGUN); $('#shoParty').onclick = () => { openParty(); toShogun = true; };
  function finishShogun() { // the end of a run, whether the time was up or the party has fallen
    const S = b.S, team = heroes(), sum = Object.values(S.stats.dealt).reduce((x, y) => x + y, 0) || 1, r = Story.score(save, b.scored()), D = $('#result'), next = Story.PRIZES.find(p => p.at > r.dmg); store(); rerun = null;
    D.innerHTML = `<div class="sho"><h2>${S.phase === 'won' ? `${fight(fightNo).limit} cycles are over` : 'The party has fallen'}</h2><p class="best"><small>Damage</small><b>${r.dmg.toLocaleString('en-US')}</b></p><p>${r.dmg > r.was ? r.was ? `A new best! Before, it was ${r.was.toLocaleString('en-US')}.` : 'Your first run is on the list.' : `Your best is ${r.was.toLocaleString('en-US')}.`} ${next ? `${(next.at - r.dmg).toLocaleString('en-US')} more would have been ${mil(next.at)}.` : 'She looks at you for a long time, and nods.'}</p><ul class="who">${team.map(h => `<li><span data-face="${h.key}"></span><b>${Math.round((S.stats.dealt[h.key] || 0) / sum * 100)}%</b></li>`).join('')}</ul><ol></ol></div>
      <div class="tools"><button id="again">Fight again</button><button id="resParty">Edit party</button><button id="resMap" class="go">Continue</button></div>`;
    ladder(D.querySelector('ol'), r.prizes); facesIn(D); if (r.prizes.length) Sound.chime(5);
    const done = go => () => { D.close(); go(); }; $('#again').onclick = done(() => start(Story.SHOGUN)); $('#resMap').onclick = done(openShogun); $('#resParty').onclick = done(() => { openShogun(); if (!lesson) { openParty(); toShogun = true; } }); D.showModal(); D.scrollTop = 0;
  }

  // ---------- Gates of Time ----------
  // Floor 1: five gates, one time key each. Floor 2: seven hourglasses, one for each element, filled with power gems. The rules are in gates.js, the pictures are in chronos-art.js.
  let gateAt = -1e4, gateFloor = 1, gateEl = 'fire'; const keyText = n => `${n} time ${n === 1 ? 'key' : 'keys'}`;
  $('#gateKeys').before(ChronosArt.key());
  function openGates() { gateFloor = 1; show('gates'); drawGatePage(); }
  function drawFloorTwo() {
    const el = gateEl, l = Gates.level(save, el), cost = Gates.cost(save, el), have = save.gems[el] || 0, name = ELEMENTS[el].name, up = n => `+${p100(Gates.STEP * (save.gates + n))}`, dots = (n, tag) => `<em role="img" aria-label="Level ${n} of ${Gates.FLOOR}"${tag || ''}>${Array.from({ length: Gates.FLOOR }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</em>`;
    $('#gateKeys').textContent = ''; $('#gateSum').innerHTML = `<b>${up(l)}</b><span>damage of all your ${name} characters, for good</span>${dots(l)}`;
    $('#gateGo').disabled = !cost || have < cost; $('#gateGo').textContent = cost ? `Use ${cost} gems` : 'Level 5 of 5';
    $('#gateNote').textContent = !cost ? `The hourglass is full. Your ${name} characters can’t get any more out of time.` : `${have < cost ? 'You need' : 'Uses'} ${gemText(cost, el)} for ${up(l + 1)}, and you have ${have.toLocaleString('en-US')}.${have < cost ? ` The dungeons bring more.` : ''}`;
    $('#gateList h2').textContent = 'The seven hourglasses';
    $('#gateList ul').innerHTML = Story.ELEMENTS.map(k => { const n = Gates.level(save, k), c = Gates.cost(save, k); return `<li class="glass${n === Gates.FLOOR ? ' in' : ''}"><button data-el="${k}" aria-pressed="${k === el}" style="--el:var(--${k})">${icon(k)}<span><strong>${ELEMENTS[k].name}</strong><small>${c ? `Needs ${c}, you have ${(save.gems[k] || 0).toLocaleString('en-US')}` : 'Full'}</small></span>${dots(n)}<b>${up(n)}</b></button></li>`; }).join('');
    const who = Object.keys(Heroes).filter(k => save.chars[k] && Combat.kin(Heroes[k].element) === el); $('#gateWho').hidden = !who.length; $('#gateWho').innerHTML = who.length ? `<p>Your ${name} characters:</p><div class="pupils">${who.map(k => `<span data-face="${k}" title="${label(k)}"></span>`).join('')}</div>` : ''; facesIn($('#gateWho'));
  }
  function drawGatePage() {
    const up = Gates.above(save); if (!up) gateFloor = 1; $('#gateFloors').hidden = !Story.open(save, Gates.HOLE); $('#gateFloors').innerHTML = [1, 2].map(i => `<button data-floor="${i}" aria-pressed="${i === gateFloor}"${i > 1 && !up ? ' disabled title="Opens with a win in the challenge Down the hole"' : ''}>Floor ${i}</button>`).join('');
    $('#gates').classList.toggle('high', gateFloor > 1); $('#gateView canvas').setAttribute('aria-label', gateFloor > 1 ? 'Seven hourglasses in a hall behind the clock' : 'Five gates in front of a clock as big as the sky'); if (gateFloor > 1) return drawFloorTwo(); $('#gateWho').hidden = true; $('#gateList h2').textContent = 'Where the keys are';
    const n = Gates.keys(save), full = save.gates >= Gates.MOST, item = (no, by) => { const f = fight(no), won = by ? !!save.best[no] : beaten(no), open = Story.open(save, no); return `<li class="${won ? 'in' : ''}"><button data-n="${no}"${open ? '' : ' disabled'}><i></i><span><small>${by ? 'Challenge' : `Battle ${no}`}</small><strong>${f.name}</strong></span><b>${won ? 'Won' : open ? 'Go there' : 'Locked'}</b></button>${by ? `<p>${won ? 'These are stronger now:' : 'Makes these stronger:'}</p><div class="pupils">${pupilRow(by)}</div>` : '<p>Opened the Gates of Time.</p>'}</li>`; };
    $('#gateKeys').textContent = keyText(n); $('#gateSum').innerHTML = `<b>+${p100(Gates.times(save) - 1)}</b><span>damage of all your characters, for good</span><em role="img" aria-label="${save.gates} of ${Gates.MOST} gates open">${Array.from({ length: Gates.MOST }, (_, i) => `<i${i < save.gates ? ' class="on"' : ''}></i>`).join('')}</em>`;
    $('#gateGo').disabled = !n || full; $('#gateGo').textContent = full ? 'All gates are open' : 'Open a gate';
    $('#gateNote').textContent = full ? up ? 'There is nothing left to unlock on this floor. The stairs are behind the clock.' : 'There is nothing left to unlock here. Chronos says he is almost impressed. Every character has a weapon now, see the character menu.' : n ? 'Uses 1 time key. All damage rises by another 10%.' : 'You have no time key right now. Win one of the challenges on this list for the first time.';
    $('#gateList ul').innerHTML = item(Gates.OPENS) + Object.entries(Gates.MASTERS).map(([by, no]) => item(no, by)).join(''); facesIn($('#gateList'));
  }
  function drawGates(now) { if (gateFloor > 1) return ChronosArt.high($('#gateView canvas').getContext('2d'), now / 1000, Story.ELEMENTS.map(k => [HEX[k], Gates.level(save, k)]), Story.ELEMENTS.indexOf(gateEl), (now - gateAt) / 1000, calm); ChronosArt.paint($('#gateView canvas').getContext('2d'), now / 1000, save.gates, (now - gateAt) / 1000, calm); }
  $('#gateFloors').onclick = e => { const n = +e.target.closest('[data-floor]')?.dataset.floor; if (!n) return; gateFloor = n; gateAt = -1e4; const l = Story.ELEMENTS.filter(k => Gates.cost(save, k)); if (n > 1 && l.length && !l.includes(gateEl)) gateEl = l[0]; drawGatePage(); $(`[data-floor="${n}"]`).focus(); };
  $('#gateGo').onclick = () => {
    if (gateFloor > 1) { if (!Gates.raise(save, gateEl)) return; store(); gateAt = performance.now(); Sound.chime(Gates.level(save, gateEl)); return drawGatePage(); }
    if (!Gates.unlock(save)) return; store(); gateAt = performance.now(); Sound.chime(save.gates); drawGatePage(); if (!lesson && Weapons.open(save)) nap(calm ? 0 : 2600).then(() => { if (!$('#gates').hidden) teach(); }); };
  $('#gateList').onclick = e => { const el = e.target.closest('[data-el]')?.dataset.el; if (el) { gateEl = el; gateAt = -1e4; drawGatePage(); $(`#gateList [data-el="${el}"]`).focus(); return; } const n = +e.target.closest('[data-n]')?.dataset.n; if (n) openMap(n); };
  $('#mapGates').onclick = openGates; $('#gatesBack').onclick = () => { show('map'); drawMap(); reveal(); };
  // ---------- tutorials ----------
  // They start on the battle map. A box with somebody talking, and a light on what is meant; everything else can't be pressed meanwhile. The steps are in lessons.js.
  let lesson = null; // the one that is running: key, on (what may be pressed), aim (what ends the step), at (what is lit), poke (goes on talking), fast (the talking is skipped)
  const POPUPS = { dungeon: ['#deepAsk', '#deepGo', () => $('#mapTabs [data-page="dungeons"]').click()], masters: ['#keyAsk', '#keyGo', () => openMap(Gates.MASTERS.guild)], weapons: ['#armAsk', '#armGo', () => openMenu(false)], ore: ['#oreAsk', '#oreGo', () => openMenu(false)], rare: ['#rareAsk', '#rareGo', () => openMenu(false)], epic: ['#epicAsk', '#epicGo', () => openMenu(false)], legend: ['#legendAsk', '#legendGo', () => { openInv('legend'); openFuse(); }] }; // the tutorials that are a window: its id, its button, and where it leads
  function drawRise() { // two characters before and after a key challenge, with their real numbers, and who learns from which master. Their stars stay the same
    const num = t => t.match(/\d+%/)[0], card = (k, text, up) => `<div class="riser" data-k="${k}" style="--st:var(--s${Heroes[k].stars})"><span class="pic"></span><strong>${Heroes[k].name}</strong>${stars(Heroes[k].stars)}<small>${text}</small>${up ? `<em>${up}</em>` : ''}</div>`;
    $('#keyShow').innerHTML = [['fein', 'skill', 'ATK damage'], ['liora', 'skill', 'healing']].map(([k, m, what]) => { const d = Heroes[k], t = d[m].desc, more = Gates.reword(t, Gates.lessons[k][m]); return `<figure aria-label="${d.name} before and after">${card(k, `${d[m].name}<b>${num(t)} ${what}</b>`)}<i class="via"></i>${card(k, `${d[m].name}<b>${num(more)} ${what}</b>`, `+${p100(Gates.lessons[k][m] - 1)}`)}</figure>`; }).join('');
    for (const e of $('#keyShow').querySelectorAll('.riser')) e.querySelector('.pic').append(copy(e.dataset.k)); for (const e of $('#keyShow').querySelectorAll('.via')) e.append(ChronosArt.key());
    $('#keyList').innerHTML = Object.entries(Gates.MASTERS).map(([by, no]) => `<li><strong>${fight(no).name}</strong><div class="pupils">${pupilRow(by)}</div></li>`).join(''); facesIn($('#keyList'));
  }
  function drawArms() { // the weapons of the party in use
    $('#armShow').innerHTML = save.team.filter(k => save.chars[k]).slice(0, 4).map(k => `<li><span class="pic2"><img src="${Icons.weapon(k)}" alt=""></span><strong>${Weapons.list[k].name}</strong><small><span data-face="${k}"></span>${label(k)}</small><dl>${Object.entries(Weapons.held(save, k)).map(([s, v]) => armStat(s, v)).join('')}</dl></li>`).join(''); facesIn($('#armShow'));
  }
  const armCard = (k, l) => `<div class="riser" data-k="${k}" style="--st:var(--${Heroes[k].element})"><span class="pic2"><img src="${Icons.weapon(k)}" alt=""></span><strong>${Weapons.list[k].name}</strong><small>Level ${l}</small><dl>${Object.entries(Weapons.bonus(k, l)).map(([s, v]) => armStat(s, v)).join('')}</dl></div>`;
  function drawRare() { $('#rareShow').innerHTML = `${armCard(save.team[0], Weapons.HALF)}<i class="via"><img src="${Icons.rare}" alt=""></i>${armCard(save.team[0], Weapons.RARE)}`; } // the same between level 20 and 40
  function drawEpic() { $('#epicShow').innerHTML = `${armCard(save.team[0], Weapons.RARE)}<i class="via"><img src="${Icons.epic}" alt=""></i>${armCard(save.team[0], Weapons.EPIC)}`; $('#epicHave').textContent = epicText(save.epic); } // and between 40 and 60
  function drawLegend() { $('#legendShow').innerHTML = `${armCard(save.team[0], Weapons.EPIC)}<i class="via"><img src="${Icons.legend}" alt=""></i>${armCard(save.team[0], Weapons.CAP)}`; $('#legendHave').textContent = legendText(save.legend); } // and between 60 and 100
  function drawOre() { // the first weapon of the party before and after
    const k = save.team[0], card = l => armCard(k, l);
    $('#oreShow').innerHTML = `${card(1)}<i class="via"><img src="${Icons.ore}" alt=""></i>${card(Weapons.HALF)}`; $('#oreHave').textContent = oreText(save.ore);
  }
  const visible = q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length);
  function teach() {
    const key = Story.lesson(save); if (!key || lesson) return;
    const pop = POPUPS[key]; if (!pop) { lesson = { key }; follow(); guideOn(lesson); return; }
    const [box, go, then] = pop, D = $(box); lesson = { key, on: box }; if (key === 'masters') drawRise(); if (key === 'weapons') drawArms(); if (key === 'ore') drawOre(); if (key === 'rare') drawRare(); if (key === 'epic') drawEpic(); if (key === 'legend') drawLegend(); $(go).onclick = () => D.close();
    D.onclose = () => { Story.learned(save, key); store(); lesson = null; then(); teach(); }; D.showModal(); D.scrollTop = 0;
  }
  async function guideOn(my) {
    const key = my.key, G = $('#guide'), present = { seer: () => [Seer.pass(), ticketText(10)], guild: () => [Seer.heap('physical', HEX.physical), gemText(3, 'physical')], fate: () => [Fate(), fateText(10)] }[key];
    for (const step of Lessons[key]) {
      const s = Array.isArray(step) ? { say: step } : step; if (s.when && !s.when(save)) continue;
      my.on = [s.go, s.also].filter(Boolean).join(); my.at = s.go || s.at || ''; my.aim = s.go || ''; G.classList.toggle('off', !s.say); G.classList.toggle('asks', !!s.go);
      if (s.wait) { await new Promise(r => { my.until = () => visible(s.wait).length && r(); }); my.until = null; continue; }
      if (s.gift) { Story.gift(save, key); store(); drawMap(); }
      if (s.go) my.fast = false; if (my.at && !wide()) visible(my.at)[0]?.scrollIntoView({ block: 'center', inline: 'center' });
      const gain = $('#guide .gain'); gain.replaceChildren(...s.gift ? [present()[0], 'You got ' + present()[1]] : []); $('#guide .todo').textContent = s.hint || '';
      const pressed = s.go && new Promise(r => my.done = r), said = speak(my, ...s.say, !!s.go);
      if (s.go) { await pressed; my.done = null; my.line = {}; if (s.mark) { Story.learned(save, key); store(); } } else await said;
    }
    Story.learned(save, key); store(); lesson = null; G.hidden = true; if (!$('#map').hidden) drawMap(); if (POPUPS[Story.lesson(save)]) teach(); // a window can follow anywhere, the others begin on the map
  }
  // one line; stays is true if it waits for a press somewhere else
  async function speak(my, from, text, stays) {
    const now = my.line = {}, d = being(from), T = $('#guideLine'), g = T.querySelector('canvas').getContext('2d'), line = T.querySelector('.line'), poke = () => my.fast && !stays ? Promise.resolve() : new Promise(r => my.poke = r);
    T.className = from ? '' : 'told'; $('#guide').style.setProperty('--el', d ? `var(--${d.element})` : 'var(--ink)'); $('#guide').hidden = false; T.querySelector('strong').textContent = d ? d.name.split(',')[0] : '';
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 76, 76); if (from === 'seer') { const c = Art.canvas(400, 225); Seer.paint(c.getContext('2d'), 1, null, 'cloak', 1, 9); g.drawImage(c, 162, 42, 76, 76, 0, 0, 76, 76); } else if (from) { g.save(); g.scale(2, 2); mug(g, from); g.restore(); }
    const shown = document.createElement('span'), rest = document.createElement('span'); rest.className = 'rest'; line.replaceChildren(shown, rest); if (!stays) T.focus({ preventScroll: true });
    let typing = !calm && !opts.instant && !(my.fast && !stays), spoke = 0; const first = poke().then(() => { typing = false; });
    for (let i = 0; typing && my.line === now && i < text.length; i++) { shown.textContent = text.slice(0, i); if (from && /[\p{L}\p{N}]/u.test(text[i]) && performance.now() - spoke > 64) { spoke = performance.now(); Sound.talk(from, i); } rest.textContent = text.slice(i); await nap(/[.!?,]/.test(text[i - 1]) && text[i] === ' ' ? 110 : 17); }
    if (my.line !== now) return; const cut = !typing && !calm && !opts.instant; shown.textContent = text; rest.textContent = ''; if (stays) return; T.classList.add('ready'); if (cut) await poke(); else await first;
  }
  function follow() { // keeps the light on its place and the box out of the way
    const my = lesson; if (!my || POPUPS[my.key]) return; my.until?.(); const G = $('#guide'), L = $('#guideLight'), B = $('#guideBox');
    if (!G.hidden) {
      const all = G.getBoundingClientRect(), z = all.width / G.offsetWidth || 1, H = G.offsetHeight, r = my.at ? visible(my.at).map(e => e.getBoundingClientRect()) : []; L.classList.toggle('none', !r.length); let up = false;
      if (r.length) { const x = Math.min(...r.map(q => q.left)) / z - 8, y = Math.min(...r.map(q => q.top)) / z - 8, w = Math.max(...r.map(q => q.right)) / z + 8 - x, h = Math.max(...r.map(q => q.bottom)) / z + 8 - y; Object.assign(L.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); const b = B.offsetHeight + 24; up = y + h > H - b && H - (y + h) < y; }
      B.classList.toggle('up', up);
    }
    requestAnimationFrame(follow);
  }
  document.addEventListener('click', e => {
    const my = lesson; if (!my || e.target.closest('#guide')) return;
    if (my.on && e.target.closest(my.on)) { if (my.aim && e.target.closest(my.aim)) setTimeout(() => my.done?.()); return; }
    e.preventDefault(); e.stopPropagation(); my.poke?.();
  }, true);
  $('#guideLine').onclick = () => lesson?.poke?.(); $('#guideSkip').onclick = () => { if (!lesson) return; lesson.fast = true; lesson.poke?.(); };
  $('#deepRow').innerHTML = Story.caves.map(c => `<li style="--el:var(--${c.el})"></li>`).join(''); Story.caves.forEach((c, i) => $('#deepRow').children[i].append(Seer.stone(c.el, HEX[c.el], 14)));
  $('#deepList').innerHTML = [['Power gems', 'Every win gives gems of the dungeon’s element, for the Guild boost.'], ['Fate tickets', 'Every win gives at least one. Somebody is about to tell you what they are for.'], [`${Story.DEEP_SIGHTS} sight tickets`, 'For the first win in every dungeon, at each of its levels.'], ['Six levels', `Level ${Story.DEPTHS.map(d => d.lvl).join(', ').replace(/, (\d+)$/, ' and $1')}. All of them are open. The higher the level, the more gems.`]].map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`).join('');

  $('#result').onclose = () => { rerun = null; clearInterval(repeatTimer); };
  document.addEventListener('click', e => { if (e.target.closest('.repeat')) setRepeat(!opts.repeat); });
  // result: experience, level-ups and the new ally
  async function finish() {
    if (fight(fightNo).shogun) return finishShogun();
    const was = save.best[fightNo], fresh = fight(fightNo).tale && !beaten(fightNo), S = b.S, team = heroes(), won = S.phase === 'won', f = fight(fightNo), sum = Object.values(S.stats.dealt).reduce((x, y) => x + y, 0) || 1, r = won ? Story.win(save, fightNo, Math.random, b.S.cycle + 1) : null;
    const newSeer = r && fresh && Object.values(Story.SEER_LOOKS).includes(fightNo); if (newSeer) { opts.seer = ''; keep(); } // his new look shows by itself
    if (r) { if (r.joined && save.team.length < 4) save.team.push(r.joined); store(); }
    // the balance level before and after, and what it brought
    const rise = ({ from, to }) => {
      const up = to.lvl > from.lvl, part = to.lvl >= Story.cap(save) ? 1 : to.xp / Story.need(to.lvl), got = l => from.lvl < l && to.lvl >= l, at = Object.keys(Combat.SPIKES).filter(got);
      const news = [...Guild.STEPS.filter(s => s.lvl > 1 && got(s.lvl)).map(s => { const i = Guild.MAJORS.findIndex(m => m.lvl === s.lvl); return `${s.n} new nodes in every tree of the Guild boost${i < 0 ? '.' : `, and the one that unlocks passive ${i + 2}!`}`; }), at.length ? `Stat spike! HP, ATK and DEF of all characters jump by ${at.map(l => p100(Combat.SPIKES[l])).join(' and ')}.` : ''].filter(Boolean);
      return `<div class="rise"><h3>Balance level <b class="${up ? 'up' : ''}">${up ? `${from.lvl} to ${to.lvl}` : to.lvl}</b><small>${xpText(to)}${to.lvl >= Story.cap(save) ? '' : ' XP'}</small></h3><span class="bar"><i style="transform:scaleX(${part})"></i></span>${news.map(t => `<p>${t}</p>`).join('')}</div>`;
    }, lifted = r && fresh && fightNo === ACT1;
    $('#result').innerHTML = `<h2>${won ? (fightNo === ACT1 ? 'The void falls silent' : fightNo === ACT2 ? 'Act 2 is won' : fightNo === ACT3 ? 'Joyworld laughs again' : fightNo === ACT5 ? 'Act 5 is won' : fightNo === PRE6 ? 'The first general nods' : fightNo === SEA ? 'This time, you were first' : fightNo === THRONE ? 'Interrupted' : fightNo === Story.events.at(-1).n ? 'The holidays are saved' : f.event && f.goal ? 'Wait a moment' : fightNo === fights.length ? 'Exactly once' : f === EX3 ? 'Five hearts, and one more' : f === EX2 ? 'The Will is silent' : f.flee ? 'You got away' : f.extra ? 'The test is over' : 'Victory') : 'The party has fallen'}</h2><p>${f.name}, ${S.cycle + 1} ${S.cycle ? 'cycles' : 'cycle'}. Damage: ${team.map(h => `${h.name} ${Math.round((S.stats.dealt[h.key] || 0) / sum * 100)}%`).join(', ')}.</p>
      ${r && f.page === 'duels' ? `<p><b>${was ? save.best[f.n] < was ? `New best: ${cyc(save.best[f.n])}, before it was ${was}.` : `Your best is ${cyc(save.best[f.n])}.` : 'Beaten for the first time!'}</b></p>${was || f.master || f.arms ? '' : `<div class="join found look"><div class="pic"></div><div><h3>New interface style: ${Duels.LOOKS[lookOf(f.n)].name}</h3><p>It also moves things around. You can switch at any time in the settings.</p></div><button id="resLook">Use it</button></div>`}` : ''}
      ${r?.key ? `<div class="join found gatekey" style="--el:#c98a3e"><div class="pic"></div><div><h3>A time key</h3><p>${f.master ? 'It opens one of the Gates of Time.' : 'The Gates of Time are open. Four new challenges bring the other keys.'}</p></div><button id="resGates">Gates of Time</button></div>` : ''}${r && f.hole && !was ? `<div class="join found gatekey" style="--el:#c98a3e"><div class="pic"></div><div><h3>Floor 2 is open</h3><p>Somebody with a pocket watch is waiting for you on the map.</p></div></div>` : ''}${r && f.master && !was ? `<div class="lesson"><h3>Something was learned</h3><p>The basic attacks, skills and ultimates of these characters are stronger from now on:</p><div class="pupils">${pupilRow(f.master)}</div></div>` : ''}
      ${r?.joined ? `<div class="join" style="--el:var(--${Heroes[r.joined].element})"><div class="pic"></div><div><h3>${Heroes[r.joined].name} is now playable</h3><p>${Heroes[r.joined].title}, ${{ dps: 'a DPS', amp: 'an amp', sustain: 'a sustain' }[Heroes[r.joined].role]}. Fights at your balance level like everybody else.</p></div></div>` : ''}
      ${r?.deep?.sights ? `<div class="join found"><div class="pic"></div><div><h3>${ticketText(r.deep.sights)}</h3><p>For your first win here at level ${f.lvl}. You have ${ticketText(Story.tickets(save))}.</p></div><button id="resSeer">The Seers Vision</button></div>` : ''}
      ${r?.deep ? `<div class="join" style="--el:var(--${r.deep.gem})"><div class="pic"></div><div><h3>${gemText(r.deep.gems, r.deep.gem)}</h3><p>You have ${gemText(save.gems[r.deep.gem], r.deep.gem)} for the Guild boost.</p></div></div><div class="join found fate" style="--el:#1c8a8c"><div class="pic"></div><div><h3>${fateText(r.deep.fate)}</h3><p>You have ${fateText(save.fate)} for Fates will.</p></div><button id="resFate">Fates will</button></div>` : ''}
      ${r?.gifts ? `<div class="join found glad" style="--el:#e0485a"><div class="pic"></div><div><h3>${holidayText(r.gifts)}</h3><p>You have ${holidayText(Story.holiday(save))} for the banner Happy Holidays.</p></div><button id="resGlad">Happy Holidays</button></div>` : ''}
      ${r?.ticket ? `<div class="join found"><div class="pic"></div><div><h3>${ticketText(Story.PER_WIN)}</h3><p>${fightNo === Story.SEER ? 'The Seers Vision is open. Every new character is found there from now on.' : `You have ${ticketText(Story.tickets(save))}.`}</p></div><button id="resSeer">The Seers Vision</button></div>` : ''}
      ${r?.fates ? `<div class="join found fate" style="--el:#1c8a8c"><div class="pic"></div><div><h3>${fateText(r.fates)}</h3><p>${fightNo === Story.FATE ? 'Somebody will tell you what they are for.' : `You have ${fateText(save.fate)} for Fates will.`}</p></div><button id="resFate">Fates will</button></div>` : ''}
      ${r?.ore ? `<div class="join found ore" style="--el:#5a8ad8"><div class="pic"></div><div><h3>${oreText(r.ore)}</h3><p>${Weapons.open(save) ? `You have ${oreText(save.ore)} to level up weapons.` : 'It levels up weapons, once all five Gates of Time are open.'}</p></div>${Weapons.open(save) ? '<button id="resArms">Weapons</button>' : ''}</div>` : ''}${r?.rare ? `<div class="join found ore" style="--el:#e85a8a"><div class="pic"></div><div><h3>${rareText(r.rare)}</h3><p>You have ${rareText(save.rare)} to bring weapons from level 20 to 40.</p></div></div>` : ''}${r?.epic ? `<div class="join found ore" style="--el:#a05aff"><div class="pic"></div><div><h3>${epicText(r.epic)}</h3><p>You have ${epicText(save.epic)} to bring weapons from level 40 to 60.</p></div>${Weapons.open(save) ? '<button id="resArms">Weapons</button>' : ''}</div>` : ''}
      ${r?.form ? `<div class="join${r.ticket ? '' : ' found'}" style="--el:var(--${Heroes[r.form].element})"><div class="pic"></div><div><h3>${Heroes[r.form].name}${Heroes[r.form].form ? `: ${Heroes[r.form].form}` : ''}</h3><p>${!Heroes[r.form].form ? Heroes[r.form].name : ['dragon', 'melody'].includes(r.form) ? 'His new form' : 'Her new form'} can now be found in The Seers Vision${bannerNote(r.form)}.${r.ticket ? '' : ` You have ${ticketText(Story.tickets(save))}.`}</p></div>${r.ticket ? '' : '<button id="resSeer">The Seers Vision</button>'}</div>` : ''}
      ${newSeer ? `<p>The Seers Vision looks different from now on${fightNo === 116 ? ': the Ace of Diamonds deals the cards there' : ', because the Seer has nothing to hide anymore'}. You can switch back in the settings.</p>` : ''}
      ${r?.drops.length ? `<ul class="drops">${r.drops.map(p => `<li class="piece">${piece(p)}</li>`).join('')}</ul>` : ''}${r && r.drops.length < (Story.loot(f)?.n || 0) ? '<p class="warn">Your bag is full, so not everything could be picked up. Dismantle some equipment in the character menu.</p>' : ''}
      ${r && f.n === fights.length && fresh ? `<p>The highest balance level is <b>${Story.MAX_LEVEL}</b> now. HP, ATK and DEF jump by ${p100(Combat.SPIKES[Story.MAX_LEVEL])} at every level from ${Story.PLATEAU + 1} on.</p>` : ''}${r && !r.xp ? '' : r ? `<p><b>${Story.short(r.xp)} XP</b> for your balance level${lifted ? `. For winning the final battle, it rises to at least ${Story.VETERAN_LEVEL}.` : ''}</p>${rise(r)}` : f.event ? '<p>The team stays the same, so try to use the skills and ultimates at better moments. Breaking the enemies buys time.</p>' : `<p>Try another party${f.n > 1000 ? Story.veteran(save) ? ' or better equipment' : ', or raise your balance level first' : ', or win earlier battles again for a quarter of their XP'}. Your power level is ${might(partyPower(f))}, recommended is ${might(Power.need(f.n))}.</p>`}
      <div class="tools">${farm(f) ? `<span id="repeatNote" role="status"></span><button class="repeat" aria-pressed="${opts.repeat}">Auto-repeat</button>` : ''}<button id="again">${won ? 'Fight again' : 'Try again'}</button>${f.event ? '' : '<button id="resParty">Edit party</button>'}<button id="resMap" class="go">${won ? 'Continue' : 'Battle map'}</button></div>`;
    if (r && fresh && Script[fightNo]?.after && !await tell(fightNo, 'after')) return;
    { facesIn($('#result')); const pics = [r?.key && ChronosArt.key(), r && f.hole && !was && ChronosArt.glass(HEX.void), r?.joined && copy(r.joined), r?.deep?.sights && Seer.pass(), r?.deep && Seer.heap(r.deep.gem, HEX[r.deep.gem]), r?.deep && Fate(), r?.gifts && Seer.gladPass(), r?.ticket && Seer.pass(), r?.fates && Fate(), r?.ore && Object.assign(new Image(), { src: Icons.ore, alt: '' }), r?.rare && Object.assign(new Image(), { src: Icons.rare, alt: '' }), r?.epic && Object.assign(new Image(), { src: Icons.epic, alt: '' }), $('#resLook') && copy(f.waves[0][0]), r?.form && copy(r.form)].filter(Boolean); $('#result').querySelectorAll('.join .pic').forEach((e, i) => e.append(pics[i])); } // in the order of the boxes above 
    const n = fightNo, next = f.event ? won ? nextEvent() : n : won && f.tale ? nextNo() === n + 1 || f.extra ? nextNo() : n === ACT2 ? EX.n : n === ACT4 ? EX2.n : n === THRONE ? EX3.n : Math.min(fights.length, n + 1) : n, done = go => () => { $('#result').close(); if (won && n === ACT1) whatsNext(go); else go(); };
    $('#again').onclick = done(() => start(n)); $('#resMap').onclick = done(() => openMap(next)); if ($('#resSeer')) $('#resSeer').onclick = done(() => { openMap(next); if (!lesson) openSeer(); }); if ($('#resGlad')) $('#resGlad').onclick = done(() => { openMap(next); if (!lesson) openSeer(Story.HAPPY); }); if ($('#resParty')) $('#resParty').onclick = done(() => { openMap(next); if (!lesson) openParty(); });
    if ($('#resArms')) $('#resArms').onclick = done(() => { openMap(next); if (!lesson) openMenu(false); });
    if ($('#resGates')) $('#resGates').onclick = done(() => { openMap(next); if (!lesson) openGates(); }); if ($('#resFate')) $('#resFate').onclick = done(() => { openMap(next); if (!lesson) openFates(); }); if ($('#resLook')) $('#resLook').onclick = e => { setStyle(lookOf(n)); e.target.disabled = true; e.target.textContent = 'In use'; };
    rerun = farm(f) ? $('#again').onclick : null; $('#result').showModal(); $('#result').scrollTop = 0; countdown();
  }
  const bannerNote = k => k === 'chronos' ? ', on the banner of act 5' : '';
  // after every win of battle 20: what there is to do now
  function whatsNext(go) {
    const all = Object.values(save.chars), beaten = l => `${l.filter(f => save.best[f.n]).length} of ${l.length} beaten`;
    $('#next ul').innerHTML = [
      ['Act 2: the Thal Kingdom', 'Sixteen battles in three areas with their own story, with 4 sight tickets and 5 fate tickets for each first win. Battle 21 is made for level 35.', progress(2).slice(7)],
      ...(actNow() > 2 ? [['Act 3: Joyworld', 'Twenty-four battles in three areas about the Trickstar guild, with 4 sight tickets and 5 fate tickets for each first win. Battle 37 is made for level 56.', progress(3).slice(7)]] : []),
      ...(actNow() > 3 ? [['Act 4: Aeria', 'Thirty-nine battles and the stage EX2, in two parts with three areas each, with 4 sight tickets and 5 fate tickets for each first win. Battle 61 is made for level 72.', progress(4).slice(7)]] : []),
      ...(actNow() > 4 ? [['Act 5: the distant past', 'Thirty-three battles in four areas, with 4 sight tickets and 5 fate tickets for each first win. Battle 100 is made for level 88.', progress(5).slice(7)]] : []),
      ...(actNow() > 5 ? [['Act pre-6: the first general', 'Eight battles, one against each of the 8 Generals, with 4 sight tickets and 5 fate tickets for each first win. Battle 133 is made for level 99.', progress(6).slice(11)]] : []),
      ...(actNow() > 6 ? [['Act 6: Aquaria and Yamato', 'Sixty battles and the stage EX3, in two parts with three areas each, made for level 100 and for weapons from level 1 to 40. Besides the tickets, every battle brings ore to level them up.', progress(7).slice(7)]] : []),
      ...(Gates.open(save) ? [['Gates of Time', 'Five gates, and every open one makes all damage of your characters 10% stronger. Battle 140 and four of the challenges each give one time key.' + (Gates.above(save) ? ' On floor 2, power gems raise that further for one element at a time, up to 100%.' : ''), `${save.gates} of ${Gates.MOST} gates open${Gates.above(save) ? `, ${Story.ELEMENTS.reduce((n, el) => n + Gates.level(save, el), 0)} of ${7 * Gates.FLOOR} levels on floor 2` : ''}`]] : []),
      ['The Seers Vision', 'Use your sight tickets to find the characters you don’t have yet, and power gems.', `${all.length} of ${Object.keys(Heroes).length} characters, ${ticketText(Story.tickets(save))}`],
      ['Guild boost', 'Seven power trees, one for each element. Your power gems unlock small bonuses for all characters of that element, and their second and third passives.', `${Story.ELEMENTS.reduce((n, el) => n + Guild.own(save, el).length, 0)} of ${7 * Guild.nodes.length} nodes`],
      ['Raise your balance level', `All characters share it. Level ${Story.cap(save)} is the limit${Story.cap(save) < Story.MAX_LEVEL ? '' : `, and every win in a dungeon at level 105 gives ${Story.short(Story.DEPTHS.at(-1).xp)} XP`}. HP, ATK and DEF jump by 15% at levels 60, 70 and 80, by 25% at levels 90 and 100${Story.cap(save) < Story.MAX_LEVEL ? '' : ', and by 5% at every level from 101 to 105'}.`, `Level ${save.lvl} of ${Story.cap(save)}`],
      ['Dungeons', 'Seven dungeons, one for each element, at six levels up to 105. They bring power gems, fate tickets, epic ore and XP at level 105, and 10 sight tickets for each first win.', `${Object.keys(save.deep).length} of ${Story.dungeons.length} first wins`],
      ['Fates will', 'The Will pulls down a star for every fate ticket: one piece of any of the 15 sets, and six of those come from nowhere else. How many stars it has depends on the hardest dungeon level you have beaten. Level 90 can bring 6, level 100 the rank above them, EX 1 star, and level 105 gear boxes with EX 2 and EX 3, for a piece of your choice.', fateText(save.fate)],
      ['Treasure hunts', 'Nine stages that drop equipment, with up to 5 stars at level 70. Four pieces of the same set give the full set bonus.', `${save.bag.length} ${save.bag.length === 1 ? 'piece' : 'pieces'} in your bag`],
      ['Challenges', `Three bosses with 150,000 HP each, made for level 75. The third one opens later in the story.${Gates.open(save) ? ' Four more with 1,500,000 HP, made for level 100, each give a time key and make older characters stronger.' : ''}${Weapons.open(save) ? ' And the first three again at EX2, with 5,000,000 HP.' : ''}${Story.open(save, Gates.HOLE) ? ' Another one leads down the hole: Alice at level 105, with 10,000,000 HP. And the shogun waits for whoever deals the most damage in 15 cycles.' : ''}`, beaten(Story.duels.filter(f => !f.shogun).filter(f => f.hole ? Story.open(save, f.n) : f.arms ? Weapons.open(save) : !f.master || Gates.open(save)))],
    ].map(([t, d, s]) => `<li><strong>${t}</strong><span>${d}</span><b>${s}</b></li>`).join('');
    $('#nextGo').onclick = () => $('#next').close(); $('#next').onclose = go; $('#next').showModal();
  }
  $('#result').oncancel = e => e.preventDefault();

  // save window
  $('#saveBtn').onclick = () => { $('#saveMsg').textContent = `A loaded code replaces save file ${opts.slot}, which is in use.`; $('#code').value = encode(); $('#saves').showModal(); };
  $('#copyCode').onclick = async () => { $('#code').value = encode(); $('#code').select(); try { await navigator.clipboard.writeText($('#code').value); $('#saveMsg').textContent = 'Copied.'; } catch { $('#saveMsg').textContent = 'Press Ctrl+C to copy the selected code.'; } };
  $('#loadCode').onclick = () => { const s = decode($('#code').value); if (!s) { $('#saveMsg').textContent = 'That is not a valid save code.'; return; } save = s; store(); $('#saves').close(); $('#settings').close(); openMap(); };
  // reset: three questions, and the buttons swap sides so that fast clicking can't get through
  const ASK = [
    ['Erase save file ', s => `It has ${s.won} won battles and ${Object.keys(s.chars).length} ${Object.keys(s.chars).length === 1 ? 'character' : 'characters'}. The other save files stay as they are.`, 'Erase it'],
    ['Are you sure?', () => 'The balance level, equipment and unlocked characters will be gone. If you might want them back, close this, play this file and copy its save code in the settings first.', 'Yes, I am sure'],
    ['Really, really sure?', () => 'This is the last question. After this, the save file is erased and can’t be brought back without a save code.', 'Erase everything'],
  ];
  function askReset(i, n = opts.slot) {
    const old = peek(n); if (i === ASK.length || !old) { $('#reset').close(); try { localStorage.setItem(keyOf(n), ''); } catch {} if (n === opts.slot) { pickFile(n); $('#settings').close(); openHome(); } if ($('#files').open) drawFiles(); return; }
    const [title, text, yes] = ASK[i], box = $('#reset .tools'), no = document.createElement('button'), go = document.createElement('button');
    $('#reset h2').textContent = title + (i ? '' : n + '?'); $('#reset p').textContent = `${text(old)} (${i + 1} of ${ASK.length})`; no.textContent = 'Keep it'; no.id = 'resetNo'; go.textContent = yes; go.id = 'resetYes'; go.className = 'bad';
    no.onclick = () => $('#reset').close(); go.onclick = () => askReset(i + 1, n); box.replaceChildren(...(i % 2 ? [go, no] : [no, go])); if (!$('#reset').open) $('#reset').showModal(); no.focus();
  }
  $('#resetBtn').onclick = () => askReset(0);
  $('#savesClose').onclick = () => $('#saves').close();
  $('#leave').onclick = () => openMap(fightNo);
  $('#statusBtn').onclick = () => showStatus(b.S.phase === 'input' ? b.S.turn : null); $('#statusClose').onclick = () => $('#status').close();

  $('#acts').onclick = e => { if (casting) { if (e.target.closest('#castGo')) aimed(true); else if (e.target.closest('#castNo')) aimed(false); return; } const x = e.target.closest('[data-act]'); if (x) choose(x.dataset.act); };
  $('#party').onclick = e => { const x = e.target.closest('[data-ult]'), c = e.target.closest('.hero'); if (x) ult(x.dataset.ult); else if (c) { const u = actor(); if (u && aiming() === 'ally' && !busy) pick(c.dataset.id); else showStatus(c.dataset.id); } };
  $('#units').onclick = e => { const x = e.target.closest('button'); if (x) pick(x.dataset.id); };
  $('#auto').onclick = () => { setAuto(!auto); render(); run(); };
  $('#speed').onclick = () => setSpeed(speed % 3 + 1);
  addEventListener('keydown', e => {
    if (!b || telling || reading() || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const k = e.key.toLowerCase();
    if (k === 'escape') { if (casting) aimed(false); } else if (k === 'c') showStatus(b.S.phase === 'input' ? b.S.turn : null); else if (k === 'q') choose('basic'); else if (k === 'e') choose('skill'); else if ('1234'.includes(k)) ult(heroes()[k - 1]?.id);
    else if (k === 'a' || k === 'arrowleft') shift(-1); else if (k === 'd' || k === 'arrowright') shift(1);
    else if (k === ' ' && !e.target.closest('button,summary')) { e.preventDefault(); confirm(); }
  });
  requestAnimationFrame(frame);
  // keep a running battle when the page is updated
  document.addEventListener('visibilitychange', () => { if (document.hidden) keepTime(); ticked = performance.now(); });
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ battle: b && !b.over() ? b.S : null, fightNo, speed, auto }));
  const boot = d => {
    try { const o = JSON.parse(localStorage.getItem(OPT_KEY)); for (const k in opts) if (typeof o?.[k] === typeof opts[k]) opts[k] = o[k]; } catch {}
    // gambit's wish: file 3 of the browser version starts with the story won and all sight tickets left. A file that is in use stays; once it is erased, the next start fills it. The .exe has nativeStore
    const GIFT = 'abbey-road-file-3'; if (!window.nativeStore) try { if (!localStorage.getItem(GIFT) && !localStorage.getItem(keyOf(3))) { localStorage.setItem(keyOf(3), JSON.stringify(Story.cleared())); localStorage.setItem(GIFT, 'done'); } } catch {}
    if (!SLOTS.includes(opts.slot)) opts.slot = 1; save = peek(opts.slot) || save;
    // gambit's wish when the balance level came: the save in use then starts at 72. The other files start at their strongest character's level (Story.read)
    for (const n of SLOTS) try {
      const raw = localStorage.getItem(keyOf(n)), old = JSON.parse(raw), s = Story.dated(old) && Story.read(old); if (!s) continue;
      localStorage.setItem(keyOf(n) + '-before-balance', raw); if (n === opts.slot) { s.lvl = 72; s.xp = 0; save = s; } localStorage.setItem(keyOf(n), JSON.stringify(s));
    } catch {}
    setSpeed([1, 2, 3].includes(d?.speed) ? d.speed : [1, 2, 3].includes(opts.speed) ? opts.speed : 1); setAuto(d?.auto ?? opts.auto); setRepeat(opts.repeat); setInstant(opts.instant); setMap(['road', 'world'].includes(opts.map) ? opts.map : 'areas'); for (const k of ['music', 'sounds']) opts[k] = Math.max(0, Math.min(100, opts[k])) || 0; setVolume(); drawTime(); ticked = performance.now(); setInterval(tick, 1000);
    const S = d?.battle; if (S && S.encounter === 'f' + d.fightNo && Story.fight(d.fightNo) && S.units.every(u => (u.side === 'hero' ? Heroes : GameData.enemies)[u.key])) start(d.fightNo, S); else openHome();
  };
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
