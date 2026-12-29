// Pixel icons: one for each character's skill (24 x 24) and one for each lasting effect (10 x 10 drawings on a plate).
(function (root) {
  const { make, canvas } = root.Art;
  const arc = (p, col, cx, cy, r, a0, a1, t = 2) => { for (let a = a0; a <= a1; a += .06) p.r(col, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), t, t); };
  const card = (p, x, y, col, pip) => { p.r('#fbeedb', x, y, 8, 12); p.r(col, x + 1, y + 1, 6, 10); p.r(pip, x + 3, y + 4, 2, 4); p.r(pip, x + 2, y + 5, 4, 2); };
  const flame = (p, cx, y, a, b, c) => { p.t(a, cx, y + 2, 2, 12, 7); p.e(a, cx, y + 12, 6, 5); p.r(a, cx + 4, y + 3, 2, 5); p.r(a, cx - 1, y, 2, 3); p.t(b, cx, y + 7, 2, 8, 5); p.e(b, cx, y + 13, 4, 3); p.e(c, cx, y + 14, 2, 2); };
  const skills = {
    alta(p) { p.l('#ff7a3c', 20, 1, 9, 9, 3); p.l('#ffb84a', 21, 4, 11, 12, 3); p.l('#fff0b0', 21, 7, 14, 13, 2); p.r('#f4efe4', 7, 8, 6, 9); p.r('#e3b34c', 7, 8, 6, 2); p.r('#f4efe4', 2, 16, 11, 4); p.r('#b8a88c', 2, 19, 11, 2); p.r('#fff', 3, 9, 2, 2); p.r('#ffe07a', 17, 18, 2, 2); },
    callem(p) { p.l('#57b8ec', 7, 15, 19, 3, 4); p.l('#c9f2ff', 8, 15, 20, 3, 2); p.l('#e3b34c', 4, 11, 10, 18, 3); p.l('#24447e', 2, 20, 5, 17, 3); p.t('#bfe9ff', 18, 13, 1, 5, 8); p.t('#8fdcff', 13, 17, 1, 4, 5); p.r('#fff', 18, 15, 1, 3); },
    fein(p) { arc(p, '#e03a1c', 10, 13, 9, -2.2, 1.3, 4); arc(p, '#ff8a2c', 9, 13, 8, -1.9, 1.1, 3); arc(p, '#ffe08a', 8, 13, 8, -1.5, .8, 1); p.l('#eef2f8', 3, 19, 12, 9, 3); p.l('#c22a2a', 4, 18, 12, 10, 1); p.l('#e3b34c', 1, 16, 6, 21, 2); },
    felis(p) { p.l('#2f7a50', 2, 20, 15, 7, 2); p.t('#eef2f8', 18, 2, 2, 7, 6); p.l('#eef2f8', 14, 8, 19, 3, 3); p.l('#e3b34c', 12, 7, 16, 11, 2); arc(p, '#8ff0c4', 10, 13, 9, .1, 1.5, 2); arc(p, '#c9ffe6', 10, 12, 8, 3.3, 4.7, 2); },
    lao(p) { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, x = Math.round(11 + Math.cos(a) * 7), y = Math.round(10 + Math.sin(a) * 7); p.r(i % 2 ? '#fff0a0' : '#e3a82c', x - 1, y - 1, 4, 4); } p.l('#e3a82c', 16, 15, 21, 21, 3); p.r('#fff0a0', 18, 17, 2, 2); p.r('#d8404a', 10, 9, 4, 4); },
    liliana(p) { p.r('#4a2a78', 10, 1, 3, 4); p.r('#6a3fb0', 6, 5, 11, 2); p.r('#e6d4ff', 7, 7, 9, 10); p.r('#6a3fb0', 6, 17, 11, 3); p.r('#6a3fb0', 7, 7, 1, 10); p.r('#6a3fb0', 15, 7, 1, 10); p.t('#a855ff', 11, 9, 1, 5, 4); p.e('#a855ff', 11, 14, 2, 2); p.e('#c08bff', 3, 12, 1, 3); p.e('#c08bff', 20, 9, 1, 3); p.r('#fff', 3, 13, 1, 2); p.r('#fff', 20, 10, 1, 2); },
    vanessa(p) { p.l('#7a35d0', 5, 18, 18, 4, 3); p.l('#e6c8ff', 6, 17, 18, 5, 1); for (const [x, y] of [[8, 11], [12, 7], [13, 15], [17, 10]]) p.r('#a45cf0', x, y, 3, 3); p.l('#e3b34c', 3, 15, 8, 20, 2); p.l('#1c0a3c', 1, 21, 4, 18, 2); arc(p, '#ff9ade', 8, 8, 13, .35, 1.1, 1); },
    vartyes(p) { card(p, 1, 7, '#2a1048', '#ff6bd0'); card(p, 14, 7, '#2a1048', '#ff6bd0'); card(p, 7, 3, '#4a1a80', '#fff'); p.r('#ff6bd0', 4, 21, 15, 1); p.r('#a040ff', 2, 2, 2, 2); p.r('#a040ff', 19, 3, 2, 2); },
    lucia(p) { card(p, 3, 7, '#6a3fd0', '#ffe07a'); card(p, 12, 4, '#3560ac', '#fff'); arc(p, '#ffe07a', 11, 12, 10, 3.5, 5.6, 2); p.t('#ffe07a', 20, 3, 1, 1, 1); p.r('#ffe07a', 16, 2, 6, 2); p.r('#ffe07a', 20, 1, 2, 6); },
    tinkerly(p) { p.r('#5a5f78', 3, 15, 17, 3); p.r('#7d84a0', 3, 14, 17, 2); p.r('#5a5f78', 8, 18, 7, 2); p.r('#5a5f78', 6, 20, 11, 2); p.l('#8a5a34', 8, 9, 2, 4, 2); p.r('#57b8ec', 7, 5, 8, 6); p.r('#c9f2ff', 7, 5, 8, 2); p.r('#ffe07a', 17, 10, 2, 2); p.r('#ffb84a', 20, 7, 2, 2); p.r('#fff', 16, 5, 1, 2); },
    fix(p) { flame(p, 11, 1, '#e8402a', '#ffa03c', '#fff0a0'); p.r('#f0c8a4', 4, 19, 15, 3); p.r('#f0c8a4', 3, 17, 3, 3); p.r('#f0c8a4', 17, 17, 3, 3); p.r('#b8303c', 7, 21, 9, 2); },
    voditta(p) { p.t('#5a6a8a', 13, 3, 14, 14, 9); p.t('#5a6a8a', 13, 12, 14, 2, 8); p.l('#1c0a2c', 13, 3, 10, 9, 2); p.l('#1c0a2c', 10, 9, 15, 13, 2); p.l('#1c0a2c', 15, 13, 12, 19, 2); p.l('#ff6bd0', 1, 21, 15, 7, 2); p.r('#ffd0f0', 14, 5, 4, 4); p.l('#a040ff', 1, 17, 5, 21, 2); },
    acyr(p) { p.t('#24447e', 11, 2, 18, 18, 10); p.t('#24447e', 11, 12, 18, 2, 10); p.t('#8fdcff', 11, 4, 14, 14, 8); p.t('#8fdcff', 11, 12, 14, 2, 8); p.t('#1c1238', 11, 5, 2, 10, 6); p.r('#1c1238', 6, 10, 10, 3); p.r('#1c1238', 10, 12, 2, 4); p.r('#1c1238', 8, 15, 6, 1); },
    folio(p) { p.l('#d9e2ea', 2, 19, 16, 12, 3); p.r('#5a6a7a', 7, 17, 1, 1); p.r('#5a6a7a', 10, 16, 1, 1); p.r('#5a6a7a', 13, 14, 1, 1); p.r('#6fe3ae', 9, 2, 2, 9); p.r('#6fe3ae', 9, 2, 8, 2); p.r('#6fe3ae', 16, 2, 2, 7); p.e('#6fe3ae', 8, 11, 2, 1); p.e('#6fe3ae', 15, 9, 2, 1); p.r('#5fae3c', 19, 16, 3, 5); p.r('#5fae3c', 18, 18, 5, 2); },
    liora(p) { p.t('#ffe98a', 11, 2, 2, 6, 6); p.r('#ffe98a', 2, 8, 19, 3); p.t('#ffe98a', 11, 11, 15, 9, 3); p.r('#ffe98a', 5, 14, 5, 4); p.r('#ffe98a', 13, 14, 5, 4); p.r('#ffe98a', 4, 17, 4, 3); p.r('#ffe98a', 15, 17, 4, 3); p.e('#c08bff', 11, 11, 3, 3); p.r('#fff', 10, 9, 2, 2); },
    elsyn(p) { p.r('#fbf6ff', 10, 1, 3, 14); p.r('#c8c0dc', 12, 1, 1, 14); p.r('#ffe98a', 7, 14, 9, 2); p.r('#e8e4f0', 10, 16, 3, 5); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.r('#ffe98a', 11 + s * (5 + i * 2) - (s < 0 ? 1 : 0), 5 + i * 2, 2, 7 - i * 2); p.r('#fff', 4, 2, 2, 2); p.r('#fff', 18, 2, 2, 2); },
  };

  Object.assign(skills, root.ThalArt?.icons, root.TrickIcons, root.TinkerIcons, root.EmberIcons);

  // effects: a drawing and its colour. # is the colour, o is white, x is dark.
  const G = {
    up: ['....##....', '...####...', '..##oo##..', '.##....##.', '....##....', '...####...', '..##oo##..', '.##....##.', '..........', '..........'],
    cards: ['..........', '.#####....', '.#ooo####.', '.#ooo#oo#.', '.#ooo#oo#.', '.#ooo#oo#.', '.#####oo#.', '....#oo##.', '....####..', '..........'],
    fast: ['..........', '#...#.....', '##..##....', '.##..##...', '..##..##..', '..##..##..', '.##..##...', '##..##....', '#...#.....', '..........'],
    star: ['....##....', '....##....', '...#oo#...', '####oo####', '.##oooo##.', '..#oooo#..', '..######..', '.###..###.', '.##....##.', '..........'],
    hammer: ['..........', '.######...', '.#oooo##..', '.######...', '....##....', '....##....', '....##....', '....##....', '....##....', '..........'],
    anvil: ['..#..#....', '...#...#..', '..........', '#########.', '.oooooo##.', '..#####...', '...###....', '..#####...', '.#######..', '..........'],
    flame: ['....#.....', '....##....', '...###.#..', '..####.##.', '.###o####.', '.##ooo###.', '.##ooo.##.', '..##oo##..', '...####...', '..........'],
    crit: ['....#.....', '...##..o..', '..###.ooo.', '.####..o..', '.##o##....', '##ooo##...', '##ooo##...', '.##o##....', '..###.....', '..........'],
    spade: ['....##....', '...####...', '..######..', '.########.', '##########', '##########', '.##.##.##.', '....##....', '..######..', '..........'],
    vigil: ['....oo....', '....oo....', '#...oo...#', '##..oo..##', '###.oo.###', '.##.oo.##.', '..######..', '....##....', '....##....', '..........'],
    shield: ['.########.', '.#oo#####.', '.#oo#####.', '.#oo#####.', '.########.', '.########.', '..######..', '...####...', '....##....', '..........'],
    broken: ['.###.####.', '.##.#####.', '.###.####.', '.####.###.', '.###.####.', '.##.#####.', '..##.###..', '...#.##...', '....#.....', '..........'],
    drop: ['....#.....', '....##....', '...###....', '..#####...', '..##o###..', '.##oo###..', '.##o####..', '.#######..', '..#####...', '..........'],
    snow: ['....##....', '.#..##..#.', '..#.##.#..', '...####...', '####oo####', '####oo####', '...####...', '..#.##.#..', '.#..##..#.', '....##....'],
    ice: ['...####...', '..#o####..', '.#oo#####.', '.#o######.', '.#o######.', '.#######o.', '.######o#.', '..#######.', '...#####..', '..........'],
    eye: ['..........', '...####...', '..######..', '.##oxxo##.', '##ooxxoo##', '##ooxxoo##', '.##oxxo##.', '..######..', '...####...', '..........'],
    swirl: ['..#####...', '.##...##..', '.......#..', '.######...', '#......##.', '.####...#.', '#...##..#.', '....##.##.', '..####....', '..........'],
    chain: ['.###......', '#...#.....', '#...##....', '.#######..', '...##..##.', '....#...#.', '....##..##', '.....#####', '.......#..', '..........'],
    thorn: ['.......##.', '......##..', '.##..##...', '..####..#.', '...######.', '..###.....', '.##.##....', '##...##...', '#.........', '..........'],
    sun: ['....#.....', '.#..#..#..', '..#####...', '..#ooo#...', '###ooo###.', '..#ooo#...', '..#####...', '.#..#..#..', '....#.....', '..........'],
    rage: ['#........#', '##......##', '.###..###.', '..######..', '.##o##o##.', '.########.', '.##....##.', '..#.##.#..', '...####...', '..........'],
  };
  G.cog = ['...#..#...', '.########.', '.###oo###.', '###o..o###', '.#o....o#.', '.#o....o#.', '###o..o###', '.###oo###.', '.########.', '...#..#...'];
  const FX = {
    tide: ['drop', '#8fd4f4'], parries: ['crit', '#9fc4ff'], ebb: ['swirl', '#8fd4f4'], onguard: ['shield', '#8ff0c4'], shellguard: ['shield', '#f0a07a'], venom: ['drop', '#7dff9a'], current: ['fast', '#ffe83a'], loosened: ['broken', '#ffe83a'], charged: ['up', '#ffe83a'], puffed: ['up', '#ffe08a'], standback: ['hammer', '#ffe08a'], spiky: ['star', '#fff4d0'], wingshade: ['shield', '#8ae0d8'], deepsong: ['star', '#8ae0d8'], pressure: ['broken', '#8a9ae0'], court: ['sun', '#ffd45a'],
    'time-cogs': ['cog', '#ffd86a'],
    snow: ['snow', '#bfe6ff'], snow_: ['snow', '#bfe6ff'], list: ['cards', '#ff8a7a'], list_: ['cards', '#ff8a7a'], cocoa: ['flame', '#ffb07a'], sweet: ['star', '#ff9a8a'], naughty: ['eye', '#ff8a7a'], // the event
    mapped: ['eye', '#ff9a5a'], leftright: ['fast', '#ffb84a'], tactical: ['up', '#ff7a3c'], planb: ['crit', '#8fdcff'], nightwatch: ['shield', '#8fdcff'], openhouse: ['sun', '#ffe9a8'], whosthere: ['hammer', '#e8c89a'], knocks: ['hammer', '#c08a54'],
    heartfelt: ['up', '#ff7a8a'], joyheart: ['sun', '#ff7a8a'], spadeguard: ['shield', '#aab4ff'], sleepless: ['eye', '#cfd8ff'], chorus: ['star', '#8fe09a'], mug: ['star', '#ffc05a'], bestminute: ['sun', '#ffc05a'], secondmug: ['up', '#ffc05a'], jewel: ['crit', '#ff9a7a'], jackpot: ['cards', '#ffe07a'],
    suns: ['sun', '#ffb02e'], awake: ['fast', '#7ff0d8'],
    curious: ['fast', '#ff8ad8'], lead: ['up', '#ff9a3c'], foresight: ['eye', '#ffb3c0'], crowd: ['star', '#ffb84a'], stage: ['star', '#ffe07a'], show: ['up', '#ff7a5a'], applause: ['crit', '#ffe07a'], tangled: ['chain', '#c9a4ff'], strings: ['chain', '#d8b0ff'], puppet: ['eye', '#c9a4ff'], unbirthday: ['cards', '#ffd8b0'], places: ['fast', '#ffd8b0'], mirror: ['shield', '#bfe6ff'],
    sticky: ['swirl', '#ff9ac8'], fade: ['eye', '#d86ab8'], scales: ['up', '#ffe95a'],
    fangs: ['drop', '#6fe3ae'], mantle: ['shield', '#ffe07a'],
    choir: ['up', '#c9a4ff'], firstlight: ['crit', '#ffe08a'], morning: ['sun', '#ffe08a'], melody: ['star', '#ff6bd0'],
    fairwind: ['fast', '#8ff0c4'], dew: ['shield', '#8fd8ff'], overclock: ['up', '#5af0ff'], comet: ['star', '#bff4ff'], sand: ['fast', '#ffe9a8'], rootaccess: ['star', '#5af0ff'], chimes: ['hammer', '#ffe07a'], enhanced: ['star', '#ffe6a0'], 'red moons': ['sun', '#ff5a6a'], tempo: ['up', '#ffe07a'], shuffle: ['fast', '#d8b0ff'], illusion: ['star', '#d8b0ff'], temper: ['hammer', '#8fdcff'], forge: ['anvil', '#8fdcff'], kindle: ['crit', '#ff9a4a'], spade: ['spade', '#9fd4ff'], vigil: ['vigil', '#ffe98a'], ember: ['flame', '#ff5a3c'],
    oath: ['shield', '#ffe07a'], banner: ['up', '#6fe3ae'],
    giant: ['shield', '#8fdcff'], links: ['chain', '#ffe07a'], debt: ['up', '#c08bff'], whetstone: ['hammer', '#ffe07a'], masterwork: ['anvil', '#ffe07a'], tailwind: ['fast', '#6fe3ae'], regular: ['shield', '#c08bff'],
    punchline: ['cards', '#ff8ad8'], exposed: ['eye', '#ff8ad8'],
    quarry: ['eye', '#ffe98a'], stolen: ['flame', '#ffb84a'], ode: ['fast', '#ffe07a'], song: ['star', '#6fe3ae'], laurel: ['crit', '#9df5b4'], triumph: ['up', '#ffe07a'], prophecy: ['eye', '#ffe98a'], vapours: ['broken', '#ffe98a'], smoke: ['snow', '#d9c7b0'], fate: ['star', '#ffe98a'], aegis: ['shield', '#ffe07a'], hearth: ['flame', '#ffe07a'], homefire: ['shield', '#ff9a4a'], styx: ['drop', '#ff8ad8'], obols: ['sun', '#ffe07a'], stone: ['ice', '#d9d3c6'],
    cards: ['cards', '#ff8ad8'], spades: ['spade', '#ffffff'],
    prism: ['sun', '#fff0b0'], peep: ['fast', '#ffd35a'], sugar: ['up', '#ffb07a'], golden: ['sun', '#ffd86a'], aboard: ['fast', '#8ff0c4'], gate: ['shield', '#bfe6ff'], nopass: ['shield', '#8fb4e0'],
    cocoon: ['shield', '#f0e4ff'], dry: ['snow', '#ffb84a'], notes: ['cards', '#d8c0ff'], breath: ['fast', '#8fe8c8'], gust: ['fast', '#c8f8e0'], snowcoat: ['snow', '#eaf6ff'], whiteout: ['broken', '#eaf6ff'], posture: ['star', '#ffe07a'], limelight: ['sun', '#ffe98a'], readit: ['cards', '#fbf4e4'], reign: ['crit', '#c89aff'], thunderheads: ['rage', '#a88aff'], // act 6, part 2
    lownote: ['rage', '#c9a4ff'], highnote: ['broken', '#c9a4ff'], encore: ['eye', '#c9a4ff'], focus: ['crit', '#ffd86a'], coldiron: ['snow', '#bfe6ff'],
    rend: ['drop', '#ff5a5a'], blight: ['drop', '#d0305a'], bleed: ['drop', '#ff5a5a'], burn: ['flame', '#ff9a3c'], palmburn: ['flame', '#ff9a3c'], breakburn: ['flame', '#ff9a3c'], bossburn: ['flame', '#ff9a3c'], scorch: ['crit', '#ff6a3c'],
    chill: ['snow', '#8fdcff'], rime: ['snow', '#8fdcff'], freeze: ['ice', '#8fdcff'], hex: ['eye', '#c08bff'], sunder: ['broken', '#d9c7b0'], unravel: ['broken', '#ff8ad8'], thorns: ['thorn', '#ff8ad8'],
    gale: ['swirl', '#6fe3ae'], shear: ['swirl', '#6fe3ae'], bossgale: ['swirl', '#6fe3ae'], radiance: ['sun', '#ffe98a'], entangle: ['chain', '#c08bff'], imprison: ['chain', '#ff8ad8'], shackle: ['chain', '#ff8ad8'],
    rage: ['rage', '#ff7a5a'], heart: ['shield', '#8fdcff'], squeal: ['up', '#ffb84a'], orders: ['up', '#ffe07a'], wall: ['shield', '#cfe0f0'], stance: ['shield', '#6fe3ae'], reshuffle: ['cards', '#ff8ad8'],
  };
  // equipment: one drawing per slot in the colours of the set [main, dark, trim]
  const gearArt = {
    head(p, [a, d, t]) { p.e(a, 12, 11, 8, 8); p.r(a, 4, 11, 17, 7); p.r(d, 7, 12, 11, 3); p.r('#1c0a1c', 8, 13, 9, 1); p.r(d, 11, 15, 3, 5); p.r(t, 11, 2, 3, 9); p.r(t, 4, 17, 17, 2); },
    gloves(p, [a, d, t]) { p.r(a, 7, 9, 11, 9); p.r(a, 7, 3, 2, 7); p.r(a, 10, 2, 2, 8); p.r(a, 13, 2, 2, 8); p.r(a, 16, 4, 2, 6); p.r(a, 3, 10, 3, 5); p.r(a, 5, 13, 3, 3); p.r(d, 9, 12, 7, 3); p.r(d, 7, 18, 11, 3); p.r(t, 6, 17, 13, 2); },
    body(p, [a, d, t]) { p.r(a, 3, 4, 6, 6); p.r(a, 15, 4, 6, 6); p.r(a, 6, 5, 12, 15); p.e('#2a1028', 12, 4, 2, 2); p.r(d, 7, 14, 10, 5); p.r(t, 11, 8, 2, 11); p.r(t, 6, 13, 12, 2); p.r(t, 3, 9, 5, 1); p.r(t, 16, 9, 5, 1); },
    legs(p, [a, d, t]) { p.r(a, 4, 3, 6, 13); p.r(a, 13, 3, 6, 13); p.r(d, 4, 10, 6, 3); p.r(d, 13, 10, 6, 3); p.r(t, 4, 3, 6, 2); p.r(t, 13, 3, 6, 2); p.r(a, 2, 16, 8, 4); p.r(a, 13, 16, 8, 4); p.r(d, 2, 19, 8, 2); p.r(d, 13, 19, 8, 2); },
  };
  const own = {}; // sets with four drawings of their own, by set and slot (fate-gear.js)
  const urls = {};
  const gear = (set, slot) => urls['g' + set + slot] ||= make(24, 24, p => (own[set] || gearArt)[slot](p, set ? root.Gear.sets[set].col : ['#5a2c50', '#42203c', '#6b3a60'])).toDataURL(); // no set: an empty slot
  const skill = k => urls['s' + k] ||= make(24, 24, skills[k]).toDataURL();
  function fx(k, good) { // green plate for buffs, red for debuffs
    return urls[k + good] ||= (() => {
      const [name, col] = FX[k] || [good ? 'up' : 'eye', good ? '#ffe07a' : '#ff8a8a'], c = canvas(14, 14), g = c.getContext('2d'), r = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
      r('#1c0a1c', 0, 1, 14, 12); r('#1c0a1c', 1, 0, 12, 14); r(good ? '#4fd07c' : '#e8405a', 1, 1, 12, 12); r(good ? '#143a30' : '#48142a', 2, 2, 10, 10);
      G[name].forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') r(ch === 'o' ? '#ffffff' : ch === 'x' ? '#1c0a1c' : col, x + 2, y + 2, 1, 1); })); return c.toDataURL();
    })();
  }
  // stats on the status sheet: 12 x 12. # is the colour, + its shade, o is white, every drawing gets a dark outline
  const S = {
    hp: ['#ff5a6a', '#b0263e', '..##...##...', '.#oo#.####..', '#o#########.', '#o#########.', '##########+.', '.########+..', '..######+...', '...####+....', '....##+.....', '.....+......'],
    atk: ['#e6ecf8', '#8f9ab8', '..........##', '.........##+', '........##+.', '.......##+..', '......##+...', '.+...##+....', '.++.##+.....', '..+++o......', '...++.......', '..+.++......', '.+...++.....'],
    def: ['#7ab8ff', '#3560ac', '.####+++++..', '.#oo#+++++..', '.#o##+++++..', '.####+++++..', '.####+++++..', '.####+++++..', '..###++++...', '..###++++...', '...##+++....', '....#++.....'],
    spd: ['#8ff0b4', '#2f9a6a', '..####......', '..#oo##.....', '..####+.....', '.#####+.....', '#..###+.....', '..####++....', '.#.#####++..', '#..#######+.', '...++++++++.', '...++.....+.'],
    cr: ['#ffd84a', '#c08a1c', '....###.....', '..##.#.##...', '.#...#...#..', '.#...#...#..', '#....o....#.', '####ooo####.', '#....o....#.', '.#...#...#..', '.#...#...#..', '..##.#.##...', '....###.....'],
    cd: ['#ff9a3c', '#d0402a', '.....#......', '#....#....#.', '.##..#..##..', '.+##.##.#+..', '..+#oo##+...', '####ooo####.', '..+#oo##+...', '.+#.##.##+..', '.##..#..##..', '#....#....#.', '.....#......'],
    be: ['#f0c890', '#a06a3a', '.###..###...', '.####..###..', '.###..####..', '.##..#####..', '.###..####..', '.####..###..', '..##..###+..', '..###..#+...', '...#..#+....', '....#.+.....'],
    ehr: ['#e08aff', '#8a3fc0', '........#...', '.......###..', '......#####.', '.......###..', '..#.....#...', '..#...#.....', '#####.#.....', '..#..###....', '..#...#.....', '......#.....'],
    res: ['#8fe6ee', '#3a90a8', '....##......', '..######....', '.##oo####...', '##o......##.', '##.####+.##.', '##.#oo#+.##.', '##.####+.##.', '##..++++.##.', '.##.....##..', '..#######...', '....###.....'],
    energy: ['#ffe07a', '#d09a2c', '......##....', '.....##.....', '....##+.....', '...##+......', '..#o#####...', '..######+...', '.....##+....', '....##+.....', '....#+......', '...#+.......', '...+........'],
    tough: ['#f7f4ee', '#a8a4b0', '............', '###########.', '#ooooooo..#.', '#ooooooo..#.', '###########.', '............', '..##..##....', '...##..##...', '..##..##....', '............'],
    level: ['#ffe07a', '#c08a1c', '.....#......', '.....#......', '....#o#.....', '....#o#.....', '####ooo####.', '.##ooooo#+..', '..##ooo#+...', '..#o###o+...', '.##+...+#+..', '.#+.....++..'],
    power: ['#ff9a6a', '#c8402c', '.....#......', '....##......', '....###..#..', '...####.##..', '..#########.', '..###oo####.', '.###oooo###.', '.##oooooo##.', '.##oo++oo##.', '..##++++##..'],
    xp: ['#9df5b4', '#3f9a5e', '.....#......', '....###.....', '...#####....', '..##.#.##...', '.....#......', '....###.....', '...#####....', '..##+#+##...', '.....#......', '.....+......'],
    gate: ['#ffd86a', '#a8742c', '...######...', '..##oooo##..', '.##oooooo##.', '.#oooo+ooo#.', '.#oooo+ooo#.', '.#oooo+++o#.', '.#oooooooo#.', '.##oooooo##.', '..##oooo##..', '...######...'],
    spike: ['#ff8ad8', '#a03a90', '.........##.', '........###.', '.......#o##.', '......##.##.', '..#..##...#.', '.###.#......', '.#.##.......', '##..........', '............', '++++++++++++'],
  };
  const stat = k => urls['t' + k] ||= (() => {
    const [col, shade, ...rows] = S[k], c = canvas(14, 14), g = c.getContext('2d'), y0 = 1 + (12 - rows.length >> 1), cells = rows.flatMap((row, y) => [...row].flatMap((ch, x) => ch === '.' ? [] : [[ch, x + 1, y + y0]]));
    g.fillStyle = '#1c0a1c'; for (const [, x, y] of cells) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } for (const [ch, x, y] of cells) { g.fillStyle = ch === 'o' ? '#ffffff' : ch === '+' ? shade : col; g.fillRect(x, y, 1, 1); } return c.toDataURL();
  })();
  const ORE = p => { p.e('#1c2a4a', 12, 13, 10, 9); p.e('#3a5488', 12, 12, 9, 8); p.e('#4f70ac', 10, 10, 6, 5); p.t('#1c2a4a', 7, 1, 1, 11, 6); p.t('#8fd8ff', 7, 2, 1, 9, 4); p.t('#1c2a4a', 14, 3, 1, 11, 8); p.t('#6fb8f4', 14, 4, 1, 9, 6); p.r('#eaffff', 6, 5, 1, 4); p.r('#eaffff', 13, 7, 1, 4); p.t('#1c2a4a', 19, 9, 1, 8, 5); p.t('#a8e8ff', 19, 10, 1, 6, 3); p.r('#ffffff', 16, 2, 1, 3); p.r('#ffffff', 15, 3, 3, 1); p.r('#2a3e68', 6, 17, 8, 1); p.r('#2a3e68', 15, 19, 4, 1); };
  const draw = (id, f) => urls[id] ||= make(24, 24, f).toDataURL(); // any other 24 x 24 drawing, like the weapons
  const RARE = p => { p.e('#2a1030', 12, 15, 11, 7); p.e('#6a2a58', 12, 14, 10, 6); p.e('#9a4478', 10, 13, 6, 3); p.t('#2a1030', 12, 0, 1, 15, 10); p.t('#ff9a5a', 12, 1, 1, 13, 7); p.t('#ffe08a', 11, 3, 1, 9, 3); p.t('#2a1030', 5, 6, 1, 10, 6); p.t('#e85a8a', 5, 7, 1, 8, 4); p.t('#2a1030', 19, 5, 1, 11, 6); p.t('#ff7a7a', 19, 6, 1, 9, 4); p.r('#fff6d0', 10, 6, 1, 4); p.r('#ffd0e0', 4, 10, 1, 3); p.r('#ffe0d0', 18, 9, 1, 3); p.r('#ffffff', 17, 1, 1, 5); p.r('#ffffff', 15, 3, 5, 1); p.r('#3c1838', 6, 18, 8, 1); p.r('#3c1838', 14, 20, 5, 1); };
  const EPIC = p => { p.e('#160a34', 12, 15, 11, 7); p.e('#3a2a78', 12, 14, 10, 6); p.e('#5a48b0', 10, 13, 6, 3); p.t('#160a34', 12, 0, 1, 16, 10); p.t('#b05aff', 12, 1, 1, 14, 7); p.t('#7af0ff', 11, 3, 1, 10, 3); p.t('#160a34', 5, 5, 1, 11, 7); p.t('#4ab7e9', 5, 6, 1, 9, 5); p.t('#160a34', 19, 5, 1, 12, 7); p.t('#e05aff', 19, 6, 1, 10, 5); p.t('#160a34', 9, 12, 1, 7, 4); p.t('#ffe08a', 9, 13, 1, 5, 2); p.r('#eaffff', 10, 6, 1, 4); p.r('#d0f8ff', 4, 9, 1, 3); p.r('#ffe0ff', 18, 9, 1, 3); for (const [x, y] of [[17, 2], [3, 3]]) { p.r('#ffffff', x, y - 1, 1, 5); p.r('#ffffff', x - 2, y + 1, 5, 1); } p.r('#241660', 6, 19, 8, 1); p.r('#241660', 14, 21, 5, 1); };
  const LEGEND = p => { p.e('#2a1004', 12, 15, 11, 7); p.e('#5c1c14', 12, 14, 10, 6); p.e('#8c2c1c', 10, 13, 6, 3); p.t('#2a1004', 12, 0, 1, 17, 11); p.t('#ffb01c', 12, 1, 1, 15, 8); p.t('#fff2a8', 11, 2, 1, 12, 4); p.t('#2a1004', 4, 6, 1, 11, 7); p.t('#ff5a3c', 4, 7, 1, 9, 5); p.t('#ffc07a', 3, 8, 1, 5, 2); p.t('#2a1004', 20, 6, 1, 11, 7); p.t('#ff5a3c', 20, 7, 1, 9, 5); p.t('#ffc07a', 19, 8, 1, 5, 2); p.t('#2a1004', 8, 12, 1, 8, 5); p.t('#ffe07a', 8, 13, 1, 6, 3); p.t('#2a1004', 16, 12, 1, 8, 5); p.t('#ffe07a', 16, 13, 1, 6, 3); p.r('#ffffff', 10, 5, 1, 6); for (const [x, y] of [[18, 2], [4, 3]]) { p.r('#ffffff', x, y - 2, 1, 5); p.r('#ffffff', x - 2, y, 5, 1); } p.r('#3c1208', 6, 20, 8, 1); p.r('#3c1208', 14, 21, 5, 1); };
  const BOX = rim => p => { const [light, mid, dark] = rim; p.r('#120c26', 2, 4, 20, 18); p.r('#120c26', 1, 6, 22, 14); p.r(dark, 3, 5, 18, 16); p.r(dark, 2, 7, 20, 12); p.r(mid, 3, 5, 18, 6); p.r(light, 4, 5, 16, 1); p.r('#120c26', 2, 11, 20, 1); p.r(mid, 4, 13, 16, 6); for (const x of [5, 17]) { p.r('#ffd45a', x, 5, 2, 16); p.r('#fff3b0', x, 5, 1, 6); p.r('#a86a1c', x + 1, 12, 1, 9); } p.r('#120c26', 8, 8, 8, 9); p.r('#ffd45a', 9, 9, 6, 7); p.r('#ffffff', 11, 10, 2, 5); p.r('#ffffff', 10, 11, 4, 3); }; // a gear box, in the colour of its rank
  const BOXES = { 8: BOX(['#a8dcff', '#2f8cff', '#174a9c']), 9: BOX(['#e8b8ff', '#a030ff', '#5a1c9c']),
    10: p => { p.t('#120c26', 4, 0, 1, 6, 5); p.t('#120c26', 19, 0, 1, 6, 5); p.t('#120c26', 12, 0, 1, 6, 7); BOX(['#ffb0a8', '#ff2a4a', '#8c0c28'])(p); for (const x of [4, 19]) p.t('#ffd45a', x, 1, 1, 5, 3); p.t('#ffd45a', 12, 1, 1, 5, 5); p.r('#fff3b0', 12, 2, 1, 3); p.r('#ffd45a', 3, 20, 18, 1); p.r('#ff2a4a', 10, 10, 4, 5); p.r('#ffd0d0', 10, 10, 2, 2); }, // red, with a crown
    11: p => { p.r('#120c26', 6, 0, 12, 4); BOX(['#ffffff', '#efe8ff', '#a898d8'])(p); p.r('#ffe07a', 7, 0, 10, 1); p.r('#ffe07a', 6, 1, 2, 1); p.r('#ffe07a', 16, 1, 2, 1); p.r('#fff6d0', 8, 2, 8, 1); ['#ff5a7a', '#ffb03c', '#ffe95a', '#5ae08a', '#4ac8ff', '#7a7aff', '#d05aff'].forEach((c, i) => { p.r(c, 3 + i * 3 - (i > 3), 11, 2, 1); p.r(c, 3 + i * 3 - (i > 3), 20, 2, 1); }); p.r('#ffffff', 9, 9, 6, 7); p.r('#4ac8ff', 10, 10, 2, 2); p.r('#ff5a7a', 12, 10, 2, 2); p.r('#ffe95a', 10, 12, 2, 2); p.r('#b05aff', 12, 12, 2, 2); } }; // white, with a halo and all colours. These two can't be pulled yet
  root.Icons = { draw, box: stars => draw('box' + stars, BOXES[stars]), get legend() { return draw('legendore', LEGEND); }, get epic() { return draw('epicore', EPIC); }, get ore() { return draw('ore', ORE); }, get rare() { return draw('rareore', RARE); }, gear, own, stat, stats: S, skill, fx, skills, FX };
})(globalThis);
