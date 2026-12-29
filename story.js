// Main story: areas, fights, unlocks, experience. No page access, so tests can use it.
(function (root) {
  const Gear = root.Gear;
  const MAX_LEVEL = 105, PLATEAU = 100, ACT1 = 20, ACT2 = 36, ACT3 = 60, HALF = 80, ACT4 = 99, ACT5 = 132, PRE6 = 140, SEA = 170, THRONE = 195, START = 'alta';
  // Three characters join after a battle, one level above its recommended level. Everybody else is only found in the gacha.
  const JOINS = { liliana: 1, folio: 2, fein: 3 };
  // The Seers Vision: opens after battle SEER. The first win of that battle and of every later story battle gives PER_WIN sight tickets.
  // One banner for each act: who can be found there. All of them are open as soon as The Seers Vision is.
  // Star ratings (gambit's list): SIX and FIVE, every other form is 5 stars, everybody else has 4. Everybody with 6 stars needs a cutscene (seer-cuts.js).
  const SIX = ['will', 'chronos', 'raiden', 'fix', 'nikandra', 'alice', 'valeska', 'ranu', 'rochen', 'dragon', 'seer', 'santa'];
  const FIVE = ['alta', 'fein', 'vanessa', 'lao', 'vartyes', 'callem', 'spectra', 'kharon', 'domino', 'grin', 'marion', 'lucien', 'pim', 'casimir', 'queenHearts', 'kingClubs', 'marlin', 'mantar', 'tifeng', 'giri', 'krampus'];
  for (const k in root.Heroes) root.Heroes[k].stars = SIX.includes(k) ? 6 : root.Heroes[k].form || FIVE.includes(k) ? 5 : 4;
  const starsOf = k => root.Heroes[k].stars, byStars = l => [...l].sort((a, b) => starsOf(b) - starsOf(a)); // keeps the order of equals
  const BANNERS = {
    1: ['liora', 'vanessa', 'callem', 'acyr', 'lucia', 'felis', 'tinkerly', 'fix', 'elsyn', 'lao', 'voditta', 'vartyes'],
    2: ['kallista', 'hestione', 'orphion', 'nikandra', 'athenais', 'pyrrhos', 'sibylla', 'kharon'],
    3: ['alice', 'domino', 'harlo', 'grin', 'barnaby', 'marion', 'theo', 'mabel'],
    4: ['hagen', 'brannoc', 'octavia', 'isaura', 'lucien', 'florian', 'wren', 'pim', 'valeska', 'casimir', 'elowen', 'cipher'],
    5: ['queri', 'rin', 'steph', 'queenHearts', 'kingSpades', 'kingClubs', 'queenDiamonds', 'ranu', 'spectra'],
    6: ['rochen', 'marlin', 'mantar', 'karkin', 'volita', 'murena', 'fugu', 'tifeng', 'giri', 'fubuki', 'hikaru', 'yoru'],
    7: [], // act 7, "What is and is not": placeholder banner, no characters yet
  }, POOL = Object.values(BANNERS).flat(), SEER = 4, GUILD = 5, FATE = 6, PER_WIN = 4, FATES_PER_WIN = 5; // the battles that open The Seers Vision, the Guild boost and Fates will; the tickets for the first win of a story battle from then on
  const areas = [
    { key: 'forest', name: 'Whispering forest', from: 1, to: 4 },
    { key: 'village', name: 'The attacked village', from: 5, to: 9 },
    { key: 'capital', name: 'Knightly capital', from: 10, to: 14 },
    { key: 'void', name: 'Voidspace', from: 15, to: 20 },
    { key: 'coast', name: 'The coast of Thal', from: 21, to: 25 },
    { key: 'maze', name: 'The labyrinth', from: 26, to: 30 },
    { key: 'temple', name: 'The mountain of the gods', from: 31, to: 36 },
    { key: 'truth', name: 'What is and is not', from: 37, to: 36, extra: true }, // no numbered battle, only EX1
    { key: 'candy', name: 'The candylands', from: 37, to: 44 },
    { key: 'laugh', name: 'The capital of laughter', from: 45, to: 52 },
    { key: 'heart', name: 'The heart of joy', from: 53, to: 60 },
    { key: 'fleet', name: 'The Airship Fleet', from: 61, to: 67 },
    { key: 'skycity', name: 'The City in the Sky', from: 68, to: 74 },
    { key: 'clock', name: 'The Clockwork', from: 75, to: 80 },
    { key: 'cyber', name: 'The Cyberse', from: 81, to: 87 },
    { key: 'plague', name: 'The Cyberse (afflicted)', from: 88, to: 94 },
    { key: 'verge', name: 'What is and is not', from: 95, to: 99 }, // and EX2
    { key: 'hamlet', name: 'The village in the past', from: 100, to: 107 },
    { key: 'oldjoy', name: 'Ancient Joyworld', from: 108, to: 116 },
    { key: 'alria', name: 'Al’ria, city in the sand', from: 117, to: 124 },
    { key: 'siege', name: 'Hoperia, out of time', from: 125, to: 132 },
    { key: 'proving', name: 'The proving ground', from: 133, to: 140 }, // act pre-6: the generals train everybody
    { key: 'reef', name: 'The deep reef', from: 141, to: 150 },
    { key: 'aquaria', name: 'Aquaria', from: 151, to: 160 },
    { key: 'trench', name: 'Bottom of the trench', from: 161, to: 170 },
    { key: 'shishu', name: 'Shishu forest', from: 171, to: 180 }, // act 6, part 2
    { key: 'yamato', name: 'Yamato', from: 181, to: 195 }, // and EX3
    { key: 'cliffs', name: 'The thunder cliffs', from: 196, to: 200 },
  ];
  // An area is on the map once the one before it is finished. Two areas are something else first: they are there as a second part of the area before them, until that one's last battle is won.
  const TURNS = { void: 'capital', plague: 'cyber' }, areaOf = key => areas.find(a => a.key === key);
  const turned = (s, key) => s.won >= areaOf(TURNS[key]).to, sees = (s, key) => key === 'candy' ? s.won > ACT2 || !!s.ex.won : key === 'hamlet' ? s.won > ACT4 || !!s.ex2?.won : s.won >= areas[areas.indexOf(areaOf(key)) - (TURNS[key] ? 1 : 0)].from - 1;
  // lvl: recommended level and enemy level. The XP follows from it, see reward below.
  // hp and atk scale the enemies of that fight; they are set by the balance run in test.js.
  const F = (name, lvl, hp, atk, waves, more) => ({ name, lvl, hp, atk, waves, ...more });
  const fights = [
    F('First steps', 1, 1, 0.5, [['raider']], { tutorial: true }),
    F('Goblin ambush', 2, 1.08, 0.71, [['raider', 'archer'], ['raider', 'raider']]),
    F('The Boar King', 3, 0.73, 1.49, [['boar', 'boarking', 'boar']], { boss: true }),
    F('The goblin village', 4, 0.69, 1.64, [['raider', 'boar'], ['archer', 'boar', 'archer'], ['raider', 'shaman', 'raider']]),
    F('Smoke on the road', 5, 1.32, 1.27, [['skeleton', 'wolf'], ['wolf', 'skeleton', 'wolf']]),
    F('Wings in the cold', 6, 1.09, 1.7, [['bat', 'bat', 'bat'], ['wolf', 'bat', 'wolf']]),
    F('The frozen well', 7, 1.05, 1.61, [['skeleton', 'skeleton'], ['bat', 'wyrmling', 'bat']]),
    F('Village square', 8, 0.92, 1.39, [['wolf', 'wolf', 'wolf'], ['skeleton', 'bat', 'skeleton'], ['wyrmling', 'wyrmling']]),
    F('The Medi-wyrm', 9, 1.58, 1.43, [['wyrm']], { boss: true }),
    F('The academy gate', 10, 0.87, 1.7, [['soldier', 'soldier'], ['soldier', 'crossbow', 'soldier']], { ban: ['fein', 'felis'], duel: ['felis', 'fein'] }),
    // a spar: bossHp sets her exact HP, goal ends the fight once she is below that share of it
    F('Spar with Fix', 11, 1, 0.7, [['fixBoss']], { boss: true, ban: ['fix'], bossHp: 50000, goal: 0.9, scene: 'hall' }),
    F('Felis’s knights', 12, 0.6, 1.7, [['lancer', 'crossbow', 'lancer'], ['shield', 'chaplain', 'shield']]),
    F('Parade ground', 13, 0.51, 1.64, [['soldier', 'crossbow', 'soldier'], ['lancer', 'shield', 'lancer'], ['shield', 'captain', 'chaplain']]),
    F('Felis, 5th of the 8 Generals', 14, 1.15, 0.75, [['felisBoss']], { boss: true, big: true, ban: ['felis'] }),
    F('Edge of nothing', 16, 1.01, 1.52, [['v_raider', 'v_archer'], ['v_boar', 'v_shaman', 'v_boar']], { scene: 'ruins' }),
    F('Hollow echoes', 17, 0.78, 1.36, [['v_wolf', 'v_bat', 'v_wolf'], ['v_skeleton', 'v_shaman', 'v_skeleton']], { scene: 'ruins' }),
    F('The Voided Boar King', 18, 1.52, 1.45, [['v_boar', 'v_boarking', 'v_boar']], { boss: true, scene: 'ruins' }),
    F('Shattered path', 19, 0.74, 1.2, [['v_archer', 'v_raider', 'v_archer'], ['v_bat', 'v_wyrmling', 'v_bat'], ['v_skeleton', 'v_wyrmling', 'v_wolf']], { scene: 'ruins' }),
    F('The Voided Medi-wyrm', 20, 1.14, 1.31, [['v_wyrm']], { boss: true, scene: 'ruins' }),
    F('Voided Vartyes', 21, 1.26, 0.59, [['vartyesBoss']], { boss: true, big: true, ban: ['vartyes'] }),
    // act 2, the Thal Kingdom. hole: the red hole of The Will stays open behind the battle
    F('Landing in Thal', 35, 2, 2.2, [['hoplite', 'satyr'], ['satyr', 'hoplite', 'satyr']]),
    F('Songs on the cliffs', 36, 2, 2.2, [['harpy', 'satyr', 'harpy'], ['harpy', 'hoplite', 'harpy']]),
    F('The burned harbour', 37, 2, 2.2, [['hoplite', 'peltast', 'hoplite'], ['peltast', 'harpy', 'peltast']], { scene: 'harbour' }),
    F('One-eyed shepherd', 39, 2, 2.2, [['satyr', 'peltast', 'satyr'], ['satyr', 'cyclops', 'harpy']], { scene: 'valley' }),
    F('The Hydra', 40, 2.2, 3.1, [['hydra']], { boss: true, scene: 'arena' }),
    F('Down the first stairs', 41, 2.1, 2.4, [['shade', 'hoplite', 'shade'], ['shade', 'shade', 'shade']]),
    F('Eyes in the dark', 43, 2.1, 2.4, [['peltast', 'shade', 'peltast'], ['shade', 'gorgon', 'shade']]),
    F('Wrong turn', 44, 2, 2.3, [['hoplite', 'cyclops', 'hoplite'], ['gorgon', 'shade', 'gorgon']]),
    F('Garden of statues', 45, 1.8, 2.2, [['shade', 'peltast', 'shade'], ['gorgon', 'hoplite', 'gorgon'], ['cyclops', 'gorgon']], { scene: 'garden' }),
    F('The Minotaur', 47, 2.2, 2.9, [['minotaur']], { boss: true }),
    F('Foot of the mountain', 48, 2, 2.4, [['hoplite', 'priestess', 'hoplite'], ['harpy', 'peltast', 'harpy']], { scene: 'climb' }),
    F('A thousand steps', 49, 1.9, 2.1, [['harpy', 'cyclops', 'harpy'], ['hoplite', 'priestess', 'peltast']], { scene: 'climb' }),
    F('Trial of the shields', 51, 1.7, 2.05, [['hoplite', 'hoplite', 'hoplite'], ['cyclops', 'priestess', 'cyclops']], { scene: 'climb' }),
    F('Halls of marble', 52, 2, 2.3, [['gorgon', 'priestess', 'gorgon'], ['harpy', 'cyclops', 'harpy']]),
    F('Before the gates', 53, 1.6, 2, [['peltast', 'shade', 'peltast'], ['hoplite', 'gorgon', 'hoplite'], ['cyclops', 'priestess', 'cyclops']], { hole: true }),
    F('Talos, the Bronze Giant', 55, 2, 2.2, [['talos']], { boss: true, big: true, hole: true }),
    // act 3, Joyworld. It continues after EX1. guest: who has to take part joins for this battle even if the player has not found them yet
    F('Sugar in the grass', 56, 2, 2.5, [['gummy', 'gummy'], ['gummy', 'cane', 'gummy']]),
    F('The lollipop woods', 56, 2.1, 2.5, [['cane', 'cotton', 'cane'], ['gummy', 'cane', 'gummy']]),
    F('Gingerbread road', 57, 2.1, 2.6, [['ginger', 'gummy', 'ginger'], ['ginger', 'cotton', 'ginger']]),
    F('An invitation', 58, 2.1, 2.7, [['jelly', 'cotton', 'jelly'], ['cane', 'jelly', 'ginger']]),
    F('The tea party', 58, 1.8, 2.3, [['gummy', 'cotton', 'gummy'], ['ginger', 'cane', 'ginger'], ['jelly', 'choco', 'jelly']], { scene: 'tea' }),
    F('More sugar, please', 59, 1.75, 2.2, [['cane', 'ginger', 'cane'], ['cotton', 'gummy', 'cotton'], ['choco', 'choco']], { scene: 'tea' }),
    F('The chocolate river', 60, 2.2, 2.8, [['choco', 'ginger', 'jelly'], ['cane', 'choco', 'cotton']]),
    F('Grin, the Vanishing Cat', 61, 2.5, 2.8, [['grinBoss']], { boss: true, ban: ['grin'], scene: 'gate' }),
    F('House rules', 61, 2.4, 3.1, [['spades', 'spades'], ['clubs', 'hearts', 'spades']]),
    F('A full hand', 62, 2, 2.7, [['diamonds', 'spades', 'diamonds'], ['clubs', 'spades', 'clubs'], ['hearts', 'jack', 'diamonds']]),
    F('Tonight in the ring', 63, 2.3, 2.8, [['clubs', 'gummy', 'clubs'], ['spades', 'jack', 'hearts']], { scene: 'circus' }),
    F('Behind the big top', 63, 2.2, 2.6, [['diamonds', 'hearts', 'diamonds'], ['clubs', 'jack', 'clubs']], { scene: 'circus' }),
    F('Harlo and Barnaby', 64, 2.1, 2.8, [['harloBoss', 'barnabyBoss']], { boss: true, ban: ['harlo', 'barnaby'], scene: 'circus' }),
    F('A house of cards', 65, 1.9, 2.5, [['spades', 'jack', 'clubs'], ['jack', 'hearts', 'jack']], { scene: 'castle' }),
    F('Domino, the last guard', 66, 2.6, 3.1, [['dominoBoss']], { boss: true, ban: ['domino'], scene: 'castle' }),
    F('The Maxi-wyrm', 67, 2.1, 2.1, [['maxiwyrm']], { boss: true, big: true, scene: 'castle' }),
    F('Below the castle', 67, 2.3, 2.7, [['windup', 'windup'], ['jackbox', 'windup', 'jackbox']]),
    F('Where laughter goes', 68, 2.4, 2.9, [['mask', 'jackbox', 'mask'], ['husk', 'windup', 'husk']]),
    F('777 years', 68, 2, 2.6, [['leech', 'leech', 'leech'], ['husk', 'mask', 'husk'], ['jackbox', 'windup', 'jackbox']]),
    F('The Joy-Eater', 69, 2.4, 2.8, [['joyeater']], { boss: true, scene: 'nest' }),
    F('The silent streets', 70, 2.7, 3.3, [['leech', 'husk', 'leech'], ['mask', 'husk', 'mask']], { scene: 'laugh' }),
    F('Down again', 70, 2.2, 3, [['windup', 'mask', 'windup'], ['leech', 'jackbox', 'leech'], ['husk', 'husk']]),
    F('The last light', 71, 2.1, 2.8, [['leech', 'leech', 'leech'], ['husk', 'jackbox', 'husk'], ['windup', 'mask', 'windup']]),
    F('The Joy-Eater’s true form', 72, 2.4, 2.65, [['joyBoss']], { boss: true, big: true, scene: 'nest', need: 'lao', guest: true, first: 'dragon' }),
    // act 4, Aeria. Part 1: the sky
    F('Above the clouds', 72, 2.97, 3.92, [['deckhand', 'scout'], ['scout', 'deckhand', 'scout']]),
    F('Boarding party', 72, 2.97, 3.92, [['deckhand', 'balloon', 'deckhand'], ['scout', 'crab', 'scout']]),
    F('Rope and rigging', 73, 2.97, 3.92, [['balloon', 'deckhand', 'balloon'], ['crab', 'deckhand', 'crab']]),
    F('Bram, vice captain of the fleet', 73, 2.97, 4.3, [['deckhand', 'bramBoss', 'deckhand']], { boss: true }),
    F('Below deck', 73, 2.84, 3.92, [['boiler', 'deckhand'], ['crab', 'boiler', 'scout']]),
    F('Crossfire', 74, 2.43, 3.33, [['deckhand', 'scout', 'deckhand'], ['crab', 'balloon', 'crab'], ['boiler', 'boiler']]),
    F('Valeska, captain of the fleet', 74, 1, 4, [['valeskaBoss']], { boss: true, big: true, bossHp: 200000, ban: ['valeska'] }),
    F('The silver gate', 75, 2.97, 3.92, [['cloudlancer', 'cloudlancer'], ['cloudlancer', 'skyray', 'cloudlancer']]),
    F('Terraces in the wind', 75, 2.97, 3.92, [['skyray', 'skylamp', 'skyray'], ['belltower', 'cloudlancer', 'skyray']]),
    F('The bridge of light', 76, 2.97, 3.92, [['cloudlancer', 'skylamp', 'cloudlancer'], ['belltower', 'skyray', 'belltower']]),
    F('Bad weather', 76, 2.97, 3.92, [['skyray', 'thunder', 'skyray'], ['thunder', 'skylamp', 'cloudlancer']]),
    F('Ring the bells', 76, 2.84, 3.92, [['belltower', 'skylamp', 'belltower'], ['cloudlancer', 'belltower', 'thunder']]),
    F('The highest street', 77, 2.43, 3.33, [['skyray', 'cloudlancer', 'skyray'], ['belltower', 'skylamp', 'cloudlancer'], ['thunder', 'thunder']]),
    F('The Warden of the Sky', 77, 5.414, 5.3, [['skywarden']], { boss: true, big: true, need: 'liliana', first: 'choir' }),
    F('Behind the dial', 78, 2.97, 3.92, [['cogspider', 'cuckoo', 'cogspider'], ['cogspider', 'pendulum', 'cogspider']]),
    F('Tick, tock', 78, 2.97, 3.92, [['pendulum', 'cuckoo', 'pendulum'], ['hourglass', 'pendulum', 'cuckoo']]),
    F('Casimir, Knight of the Midnight Bell', 79, 1, 4.3, [['casimirBoss']], { boss: true, big: true, bossHp: 300000, ban: ['casimir'] }),
    F('Running late', 79, 2.84, 3.92, [['cuckoo', 'cuckoo', 'cuckoo'], ['pendulum', 'springhound', 'hourglass']]),
    F('One minute left', 80, 2.43, 3.33, [['cogspider', 'pendulum', 'cogspider'], ['cuckoo', 'hourglass', 'cuckoo'], ['springhound', 'springhound']]),
    F('The Master Clock', 80, 5.463, 4.95, [['masterclock']], { boss: true, big: true, need: 'folio', first: 'melody' }),
    // part 2: what lies behind the sky. The Cyberse is one area until its core has fallen
    F('Logging in', 80, 3.71, 5.1, [['byte', 'packet', 'byte'], ['byte', 'wireframe', 'byte']]),
    F('A city made of light', 80, 3.71, 5.1, [['packet', 'wireframe', 'packet'], ['firewall', 'byte', 'firewall']]),
    F('Unknown sender', 81, 3.71, 5.1, [['packet', 'packet', 'packet'], ['wireframe', 'firewall', 'packet']]),
    F('Access denied', 81, 3.71, 5.1, [['firewall', 'byte', 'firewall'], ['wireframe', 'daemon', 'byte']]),
    F('Too many windows', 81, 3.55, 5.1, [['daemon', 'packet'], ['wireframe', 'daemon', 'wireframe']]),
    F('The last login', 82, 3.04, 4.33, [['byte', 'packet', 'byte'], ['firewall', 'wireframe', 'firewall'], ['daemon', 'daemon']]),
    F('ROOT, core of the Cyberse', 82, 1, 6.2, [['rootBoss']], { boss: true, big: true, bossHp: 320000, flee: true }), // flee: the party runs once the first health bar is empty
    F('First symptoms', 82, 3.71, 5.1, [['a_byte', 'bug', 'a_byte'], ['bug', 'a_packet', 'bug']]),
    F('Red light district', 82, 3.71, 5.1, [['a_packet', 'a_wireframe', 'a_packet'], ['bug', 'a_firewall', 'bug']]),
    F('No signal', 83, 3.71, 5.1, [['bug', 'bug', 'bug'], ['a_wireframe', 'a_firewall', 'a_byte']]),
    F('It spreads', 83, 3.71, 5.1, [['a_firewall', 'bug', 'a_firewall'], ['a_daemon', 'a_packet']]),
    F('Nobody is online', 83, 3.55, 5.1, [['a_byte', 'a_wireframe', 'a_byte'], ['bug', 'a_daemon', 'bug']]),
    F('The way to the core', 84, 3.04, 4.33, [['a_packet', 'bug', 'a_packet'], ['a_firewall', 'a_wireframe', 'a_firewall'], ['a_daemon', 'a_daemon']]),
    F('The Affliction', 84, 5.688, 5.3, [['a_rootBoss']], { boss: true, big: true, first: 'dawn' }),
    F('The first line', 85, 3.71, 5.1, [['sketch', 'inkling'], ['inkling', 'sketch', 'inkling']], { scene: 'truth' }),
    F('A world half drawn', 85, 3.71, 5.1, [['eraser', 'sketch', 'eraser'], ['herald', 'inkling', 'sketch']], { scene: 'truth' }),
    F('Never and always', 86, 3.71, 5.1, [['inkling', 'herald', 'inkling'], ['briar', 'eraser']]),
    F('Thorns without a rose', 86, 3.55, 5.1, [['sketch', 'briar', 'sketch'], ['briar', 'herald', 'eraser']]),
    F('The last word', 87, 3.04, 4.33, [['eraser', 'inkling', 'eraser'], ['sketch', 'herald', 'sketch'], ['briar', 'briar']], { hole: true }),
    // act 5, the distant past. It continues after EX2. The enemies that begin with t_ are time-warped (data.js)
    F('A warm welcome', 88, 8.4, 5.3, [['hobbrute', 'hobsling'], ['hobsling', 'hobbrute', 'hobsling']]),
    F('Drums in the smoke', 88, 8.4, 5.3, [['hobdrum', 'hobbrute', 'hobsling'], ['hobbrute', 'hobdrum', 'hobbrute']]),
    F('The Magi-hobgoblin', 88, 1, 5.2, [['magihob']], { boss: true, bars: [350000] }),
    F('The road west', 89, 8.4, 5.3, [['hobsling', 'wisp', 'hobsling'], ['mossbear', 'wisp']], { scene: 'oldwood' }),
    F('Five days of forest', 89, 8.4, 5.3, [['stump', 'wisp', 'stump'], ['stump', 'mossbear', 'wisp']], { scene: 'oldwood' }),
    F('Something is following us', 89, 8, 5.3, [['mossbear', 'stump'], ['wisp', 'mossbear', 'wisp']], { scene: 'oldwood' }),
    F('Where the paths end', 90, 9, 5.9, [['wisp', 'stump', 'wisp'], ['stump', 'wisp', 'stump'], ['mossbear', 'mossbear']], { scene: 'oldwood' }),
    F('The Forest Golem', 90, 1, 7.6, [['forestgolem']], { boss: true, bars: [480000, 520000], big: true, scene: 'oldwood' }),
    F('Sugar before it was sweet', 91, 13, 6.9, [['t_gummy', 't_cane', 't_gummy'], ['t_cane', 't_cotton', 't_cane']]),
    F('Stale gingerbread', 91, 13, 6.9, [['t_ginger', 't_jelly', 't_ginger'], ['t_jelly', 't_choco', 't_cotton']]),
    F('The Joy-Eater Whelp', 91, 1, 7.1, [['whelp']], { boss: true, bars: [700000], scene: 'oldcourt' }),
    F('Four crowns, one road', 92, 13, 6.9, [['t_choco', 't_cotton', 't_gummy'], ['t_cane', 't_ginger', 't_jelly']]),
    F('The King of Spades', 92, 12.5, 6.9, [['t_spades', 't_spades'], ['t_spades', 't_jack', 't_spades']], { scene: 'oldcourt' }),
    F('The King of Clubs', 92, 12.5, 6.9, [['t_clubs', 't_clubs'], ['t_clubs', 't_jack', 't_clubs']], { scene: 'oldcourt' }),
    F('The Queen of Diamonds', 93, 12.5, 6.9, [['t_diamonds', 't_diamonds'], ['t_diamonds', 't_jack', 't_diamonds']], { scene: 'oldcourt' }),
    F('A house with one card', 93, 10, 5.9, [['t_spades', 't_clubs', 't_spades'], ['t_diamonds', 't_hearts', 't_diamonds'], ['t_jack', 't_jack']], { scene: 'hourhall' }),
    F('The Ace of Diamonds', 93, 1, 5.4, [['aceBoss']], { boss: true, bars: [200000, 750000], big: true, scene: 'hourhall', need: 'alta', first: 'echo' }),
    F('Sand in every boot', 93, 13, 6.9, [['scarab', 'cobra', 'scarab'], ['cobra', 'scarab', 'cobra']]),
    F('A city with both feet on the ground', 94, 13, 6.9, [['jackal', 'scarab', 'jackal'], ['jackal', 'cobra', 'jackal']]),
    F('Ra’nu, Pharaoh of Al’ria', 94, 1, 4.55, [['ranuBoss']], { boss: true, bars: [720000, 780000], big: true, ban: ['ranu'], scene: 'sungate' }),
    F('Wheels under the sand', 94, 13, 6.9, [['t_cogspider', 't_pendulum', 't_cogspider'], ['t_hourglass', 't_springhound', 't_cuckoo']], { scene: 'oldclock' }),
    F('The time-warped Master Clock', 94, 1, 4.745, [['t_masterclock']], { boss: true, bars: [800000, 900000], big: true, scene: 'oldclock' }),
    F('Before the first hello', 95, 13, 6.9, [['glyph', 't_byte', 'glyph'], ['t_byte', 'glyph', 't_wireframe']], { scene: 'oldcyber' }),
    F('Carved in light', 95, 12.5, 6.9, [['t_firewall', 'glyph', 't_firewall'], ['t_wireframe', 'glyph', 't_wireframe']], { scene: 'oldcyber' }),
    F('The one who knows', 95, 10, 5.9, [['t_byte', 'glyph', 't_byte'], ['t_firewall', 't_wireframe', 't_firewall'], ['glyph', 't_daemon', 'glyph']], { scene: 'oldcyber' }),
    F('Home, more or less', 96, 13, 6.9, [['hourmoth', 'yesterday', 'hourmoth'], ['yesterday', 'hourmoth', 'yesterday']], { scene: 'patches' }),
    F('Two sides of one meadow', 96, 13, 6.9, [['t_sketch', 'hourmoth', 't_sketch'], ['yesterday', 't_eraser', 'yesterday']], { scene: 'patches' }),
    F('The burning gate', 96, 13, 6.9, [['t_inkling', 't_sketch', 't_inkling'], ['t_herald', 't_eraser', 'yesterday']]),
    F('Every street at once', 97, 13, 6.9, [['t_eraser', 'hourmoth', 't_eraser'], ['t_briar', 't_inkling', 'hourmoth']]),
    F('Hold the square', 97, 12.5, 6.9, [['t_briar', 't_herald', 't_briar'], ['t_sketch', 't_briar', 't_sketch']]),
    F('Thorns on the palace', 97, 12.5, 6.9, [['yesterday', 't_herald', 'yesterday'], ['t_briar', 't_eraser', 't_briar']]),
    F('Five minutes to yesterday', 98, 10, 5.9, [['hourmoth', 'yesterday', 'hourmoth'], ['t_inkling', 't_herald', 't_inkling'], ['t_briar', 't_briar']]),
    F('Fein', 98, 1, 4.225, [['feinPast']], { boss: true, bars: [800000, 800000, 800000], big: true, ban: ['fein'] }),
    // act pre-6: one general in each battle, with one health bar. Chronos has two
    F('Callem, the gentle giant', 99, 1, 5.1, [['callemBoss']], { boss: true, bars: [1200000], big: true, ban: ['callem'] }),
    F('Spectra, half awake', 99, 1, 5.1, [['spectraBoss']], { boss: true, bars: [1300000], big: true, ban: ['spectra'] }),
    F('Elsyn, a surprise test', 99, 1, 4.5, [['elsynBoss']], { boss: true, bars: [1400000], big: true, ban: ['elsyn'] }),
    F('Felis, against the wind', 99, 1, 5.9, [['felisGen']], { boss: true, bars: [1500000], big: true, ban: ['felis'] }),
    F('Vartyes, back from the candylands', 100, 1, 4.8, [['vartyesGen']], { boss: true, bars: [1600000], big: true, ban: ['vartyes'] }),
    F('Fix, no holding back', 100, 1, 5.45, [['fixGen']], { boss: true, bars: [1800000], big: true, ban: ['fix'] }),
    F('Lao, last lesson but one', 100, 1, 5.8, [['laoGen']], { boss: true, bars: [2000000], big: true, ban: ['lao', 'dragon'], scene: 'sundown' }),
    F('Chronos, 1st of the 8 Generals', 100, 1, 4.7, [['chronosBoss']], { boss: true, bars: [1100000, 1100000], big: true, ban: ['chronos'], scene: 'clockyard', first: 'chronos' }),
    // act 6: everybody is at level 100 by now and has weapons, so `arms`, the weapon level it is made for, replaces the recommended level (see below).
    // Their battles give ore. hp and atk were simulated with fully built parties whose weapons have that level (see README.md)
    F('Breathing, for beginners', 100, 66, 11, [['snapper', 'seahorse', 'snapper'], ['seahorse', 'snapper', 'seahorse']]),
    F('Cavalry of the reef', 100, 67, 11.1, [['seahorse', 'barracuda', 'seahorse'], ['snapper', 'urchin', 'snapper']]),
    F('Curtains', 100, 68, 11.2, [['stinger', 'snapper', 'stinger'], ['urchin', 'stinger', 'urchin']]),
    F('Something silver', 100, 69, 11.4, [['barracuda', 'stinger', 'barracuda'], ['seahorse', 'urchin', 'barracuda']]),
    F('The overgrown lobster', 100, 1, 9, [['lobster']], { boss: true, bars: [3e6], big: true }),
    F('The princess knows the way', 100, 71, 11.6, [['snapper', 'barracuda', 'snapper'], ['stinger', 'seahorse', 'stinger']]),
    F('The coral gardens', 100, 72, 11.7, [['urchin', 'seahorse', 'urchin'], ['barracuda', 'snapper', 'barracuda']]),
    F('Where the reef ends', 100, 73, 11.8, [['stinger', 'barracuda', 'stinger'], ['snapper', 'urchin', 'seahorse']]),
    F('Everything is swimming away', 100, 74, 12, [['seahorse', 'barracuda', 'seahorse'], ['barracuda', 'stinger', 'barracuda']]),
    F('The king of all sharks', 100, 1, 6.2, [['megalodon']], { boss: true, bars: [4e6], big: true }),
    F('Outside the walls', 100, 76, 12.2, [['inkspawn', 'cuttler', 'inkspawn'], ['cuttler', 'inkspawn', 'cuttler']]),
    F('The east gate: Karkin', 100, 1, 8.6, [['karkinBoss']], { boss: true, bars: [3.2e6], big: true, ban: ['karkin'] }),
    F('Pests in the kelp fields', 100, 78, 12.4, [['inkspawn', 'snapper', 'inkspawn'], ['cuttler', 'urchin', 'cuttler']]),
    F('The south gate: Volita', 100, 1, 7.8, [['volitaBoss']], { boss: true, bars: [3.4e6], big: true, ban: ['volita'] }),
    F('Lights out in the lower town', 100, 80, 12.7, [['cuttler', 'stinger', 'cuttler'], ['inkspawn', 'barracuda', 'inkspawn']]),
    F('The west gate: Murena', 100, 1, 8.4, [['murenaBoss']], { boss: true, bars: [3.6e6], big: true, ban: ['murena'] }),
    F('Ink in the fountains', 100, 82, 12.9, [['inkspawn', 'cuttler', 'inkspawn'], ['inkspawn', 'cuttler', 'inkspawn']]),
    F('The north gate: Fugu', 100, 1, 8.1, [['fuguBoss']], { boss: true, bars: [3.8e6], big: true, ban: ['fugu'] }),
    F('Something under the palace', 100, 84, 13.2, [['cuttler', 'inkspawn', 'cuttler'], ['inkspawn', 'cuttler', 'inkspawn']]),
    F('The Kraken', 100, 60, 9.3, [['tentacle', 'kraken', 'tentacle']], { boss: true, bars: [5e6], big: true }),
    F('The last lamp', 100, 86, 13.4, [['angler', 'trilobite', 'angler'], ['trilobite', 'angler', 'trilobite']]),
    F('Older than names', 100, 87, 13.5, [['trilobite', 'ammonite', 'trilobite'], ['ammonite', 'angler', 'ammonite']]),
    F('Teeth like doors', 100, 88, 13.6, [['trilobite', 'platehead', 'trilobite'], ['angler', 'platehead', 'angler']]),
    F('It is getting brighter', 100, 89, 13.8, [['ammonite', 'angler', 'ammonite'], ['platehead', 'angler', 'platehead']]),
    F('The moon at the bottom', 100, 1, 7.8, [['moonjelly']], { boss: true, bars: [5.5e6], big: true }),
    F('What are we looking for?', 100, 91, 14, [['angler', 'ammonite', 'angler'], ['trilobite', 'platehead', 'trilobite']]),
    F('Nobody has a map of this', 100, 92, 14.1, [['platehead', 'ammonite', 'platehead'], ['angler', 'ammonite', 'angler']]),
    F('The deepest place', 100, 93, 14.2, [['ammonite', 'platehead', 'ammonite'], ['platehead', 'trilobite', 'platehead']]),
    F('Something red in the distance', 100, 94, 14.4, [['platehead', 'angler', 'platehead'], ['ammonite', 'platehead', 'ammonite']]),
    F('The heart of the ocean', 100, 1, 7, [['watergolem']], { boss: true, bars: [3.3e6, 3.3e6], big: true }),
    // Act 6, part 2. hp and atk were simulated the same way, with weapons from level 20 to 40
    F('A polite forest', 100, 96, 16.4, [['macaque', 'silkmoth', 'macaque'], ['macaque', 'bamboocat', 'macaque']]),
    F('Bamboo grows at night', 100, 98, 16.4, [['jiangshi', 'macaque', 'jiangshi'], ['silkmoth', 'bamboocat', 'silkmoth']]),
    F('You should leave', 100, 100, 16.5, [['bamboocat', 'silkmoth', 'bamboocat'], ['jiangshi', 'macaque', 'jiangshi']]),
    F('We did not leave', 100, 102, 16.6, [['macaque', 'jiangshi', 'macaque'], ['bamboocat', 'macaque', 'bamboocat']]),
    F('The bamboo crane', 100, 1, 10, [['crane']], { boss: true, bars: [6e6], big: true }),
    F('A shortcut, he says', 100, 104, 16.8, [['silkmoth', 'jiangshi', 'silkmoth'], ['macaque', 'bamboocat', 'macaque']]),
    F('Questions he does not hear', 100, 106, 17, [['jiangshi', 'bamboocat', 'jiangshi'], ['silkmoth', 'macaque', 'silkmoth']]),
    F('Somebody has been eating here', 100, 108, 17.1, [['bamboocat', 'macaque', 'bamboocat'], ['jiangshi', 'silkmoth', 'jiangshi']]),
    F('Everything is awake', 100, 110, 17.2, [['bamboocat', 'jiangshi', 'bamboocat'], ['macaque', 'bamboocat', 'macaque']]),
    F('Pandrake', 100, 1, 9.4, [['pandrake']], { boss: true, bars: [7e6], big: true }),
    F('Please take off your shoes', 100, 114, 17.8, [['ashigaru', 'chochin', 'ashigaru'], ['kasa', 'ashigaru', 'kasa']]),
    F('Five coppers a bowl', 100, 116, 18.2, [['kitsune', 'chochin', 'kitsune'], ['chochin', 'kasa', 'chochin']]),
    F('Giri, the fiercest flame', 100, 1, 9, [['giriBoss']], { boss: true, bars: [6.5e6], big: true, ban: ['giri'] }),
    F('The news travels faster', 100, 118, 18.2, [['tengu', 'ashigaru', 'tengu'], ['kitsune', 'tengu', 'kitsune']]),
    F('Umbrellas on a dry day', 100, 120, 18.4, [['kasa', 'chochin', 'kasa'], ['kasa', 'tengu', 'kasa']]),
    F('Fubuki, the raging blizzard', 100, 1, 11, [['fubukiBoss']], { boss: true, bars: [6e6], big: true, ban: ['fubuki'] }),
    F('Snow in the bath house', 100, 124, 18.8, [['chochin', 'ashigaru', 'chochin'], ['ashigaru', 'kitsune', 'ashigaru']], { scene: 'yamatonight' }),
    F('An audience of foxes', 100, 126, 19, [['kitsune', 'kasa', 'kitsune'], ['tengu', 'kitsune', 'tengu']], { scene: 'yamatonight' }),
    F('Hikaru, the bright blade', 100, 1, 9.8, [['hikaruBoss']], { boss: true, bars: [7.5e6], big: true, ban: ['hikaru'], scene: 'yamatonight' }),
    F('Somebody is following you', 100, 128, 19.3, [['ashigaru', 'tengu', 'ashigaru'], ['chochin', 'kitsune', 'chochin']], { scene: 'yamatonight' }),
    F('Letters without a sender', 100, 130, 19.4, [['tengu', 'kasa', 'tengu'], ['kitsune', 'ashigaru', 'kitsune']], { scene: 'yamatonight' }),
    F('Yoru, the silent void', 100, 1, 9.8, [['yoruBoss']], { boss: true, bars: [8e6], big: true, ban: ['yoru'], scene: 'yamatonight' }),
    F('The long stairs', 100, 134, 19.6, [['ashigaru', 'kitsune', 'ashigaru'], ['tengu', 'ashigaru', 'tengu']], { scene: 'palace' }),
    F('The last door but one', 100, 136, 19.8, [['kitsune', 'tengu', 'kitsune'], ['ashigaru', 'tengu', 'ashigaru']], { scene: 'palace' }),
    F('Tifeng, before the throne', 100, 1, 11.4, [['tifengBoss']], { boss: true, bars: [15e6], goal: 0.5, big: true, ban: ['tifeng'], scene: 'palace' }),
    F('Up, then', 100, 140, 18.8, [['stormcrow', 'raiju', 'stormcrow'], ['raiju', 'stonelamp', 'raiju']], { scene: 'gorge' }),
    F('Lightning strikes twice', 100, 142, 19, [['raiju', 'oni', 'raiju'], ['stonelamp', 'raiju', 'stonelamp']], { scene: 'gorge' }),
    F('The drummers', 100, 144, 19.2, [['oni', 'stormcrow', 'oni'], ['stormcrow', 'oni', 'stormcrow']]),
    F('One more ledge', 100, 146, 19.5, [['stonelamp', 'oni', 'stonelamp'], ['oni', 'raiju', 'oni']]),
    F('Raiden Rei', 100, 1, 9.8, [['raidenBoss']], { boss: true, bars: [1.6e8], goal: 0.95, talk: 0.98, big: true, ban: ['raiden'], first: 'raiden', scene: 'summit' }),
  ];
  // Act 6: the weapon level a battle is made for rises from 1 to 15 (gambit's rule), and its first win gives ore: 38,440 in all, enough for about 20 weapons at level 20. Won again it gives a quarter.
  // Part 2 gives as much ore once more, and rare ore beside it: 42,200 in all, enough for another 20 steps with 20 weapons. The weapon level it is made for goes from 20 to 40.
  fights.slice(PRE6).forEach((f, x) => { const i = x % 30; f.arms = x < 30 ? 1 + Math.round(i * 14 / 29) : 20 + Math.floor(i * 20 / 29); f.ore = Math.round(20 + 4 * (i + 1) ** 2); if (x >= 30) f.rare = Math.round(20 + 4.4 * (i + 1) ** 2); });
  fights.forEach((f, i) => { f.n = i + 1; f.unlock = Object.keys(JOINS).find(k => JOINS[k] === f.n); f.area = areas.find(a => f.n >= a.from && f.n <= a.to).key; });

  // Treasure hunts: one stage per equipment set, open after the final battle. Each can be played at four levels;
  // the level decides how many stars the 2 dropped pieces have. Those of act 2 (from: the battle where their area begins) only have the two highest levels. A hunt’s number is 10000 + 100 x stage + level.
  const TIERS = [{ lvl: 20, stars: 1, hp: 1, atk: 1.25 }, { lvl: 30, stars: 2, hp: 1.3, atk: 1.7 }, { lvl: 35, stars: 3, hp: 1.8, atk: 2.2 }, { lvl: 55, stars: 4, hp: 2.5, atk: 2.8 }, { lvl: 70, stars: 5, hp: 3.3, atk: 4.9 }], DROPS = 2;
  const grounds = [
    { set: 'boar', name: 'Old boar trail', scene: 'forest', atk: 1.1, waves: [['raider', 'boar', 'raider'], ['boar', 'shaman', 'boar']] },
    { set: 'frost', name: 'Frozen hollow', scene: 'village', waves: [['wolf', 'bat', 'wolf'], ['skeleton', 'wyrmling', 'skeleton']] },
    { set: 'oath', name: 'Academy cellars', scene: 'hall', hp: 0.75, atk: 1.4, waves: [['soldier', 'shield', 'soldier'], ['shield', 'chaplain', 'shield']] },
    { set: 'banner', name: 'Border war camp', scene: 'capital', hp: 0.9, atk: 0.85, waves: [['crossbow', 'lancer', 'crossbow'], ['soldier', 'captain', 'lancer']] },
    { set: 'smith', name: 'Lost forge', scene: 'ruins', waves: [['v_raider', 'v_skeleton', 'v_raider'], ['v_boar', 'v_shaman', 'v_skeleton']] },
    { set: 'joker', name: 'Last rift', scene: 'void', waves: [['v_archer', 'v_bat', 'v_archer'], ['v_wolf', 'v_wyrmling', 'v_wolf']] },
    { set: 'hydra', name: 'Nest in the reeds', scene: 'coast', from: 21, hp: 0.92, atk: 0.95, waves: [['harpy', 'satyr', 'harpy'], ['hoplite', 'cyclops', 'peltast']] },
    { set: 'labyrinth', name: 'Forgotten corridor', scene: 'maze', from: 26, hp: 0.92, atk: 0.95, waves: [['shade', 'gorgon', 'shade'], ['hoplite', 'cyclops', 'gorgon']] },
    { set: 'olympus', name: 'Garden of the gods', scene: 'temple', from: 31, hp: 0.92, atk: 0.95, waves: [['peltast', 'priestess', 'peltast'], ['hoplite', 'cyclops', 'priestess']] },
  ];
  const tiersOf = stage => grounds[stage - 1].from ? TIERS.slice(-2) : TIERS; // the levels of a hunt
  const hunts = grounds.flatMap((g, i) => tiersOf(i + 1).map(t => ({ ...g, ...t, hp: t.hp * (g.hp || 1), atk: t.atk * (g.atk || 1), n: 10000 + 100 * (i + 1) + t.lvl, stage: i + 1, hunt: true })));
  // Dungeons: one for each element, open after battle DEEP. Two waves and a big boss, at six levels that are open from the start. A dungeon’s number is 20000 + 100 x place + level, or 1000 more at level 105.
  // Every win gives power gems of the element and fate tickets, the first win of every dungeon at every level also DEEP_SIGHTS sight tickets. No equipment, and XP only at level 105.
  // hp and atk of the levels are set by the balance run in test.js: level 5 for a party after battle 6 without equipment, 25 with 1 star pieces, 60 with 4 stars, 90 with 5 stars. Level 100 is a bit harder with 5 stars than 90, although HP, ATK and DEF of the party have jumped by 25% there. Level 105 is meant for level 105, weapons at level 40 and equipment with 6 stars; it alone gives epic ore. Those of a dungeon even out what its enemies can do.
  const DEEP = 6, DEEP_SIGHTS = 10, DEPTHS = [{ lvl: 5, gems: 1, fate: 1, hp: 0.85, atk: 1 }, { lvl: 25, gems: 2, fate: 1, hp: 1.45, atk: 1.4 }, { lvl: 60, gems: 4, fate: 1, hp: 3.3, atk: 2.8 }, { lvl: 90, gems: 8, fate: 2, hp: 7, atk: 6.6 }, { lvl: 100, gems: 16, fate: 4, hp: 10, atk: 11 }, { lvl: 105, gems: 32, fate: 10, epic: 300, xp: 5e7, arms: 40, hp: 50, atk: 38 }];
  const caves = [
    { el: 'fire', name: 'The Flaring Volcano', scene: 'volcano', about: 'Nobody has mapped it. Paper doesn’t last down there.' },
    { el: 'ice', name: 'The Frozen Cavern', scene: 'icecave', hp: 0.92, atk: 1.12, about: 'The ice hums. The miners say it is only the wind. There is no wind.' },
    { el: 'physical', name: 'The Sunken Quarry', scene: 'quarry', hp: 0.85, atk: 1.08, about: 'The workers left a hundred years ago. The work goes on.' },
    { el: 'wind', name: 'The Howling Canyon', scene: 'canyon', atk: 0.9, about: 'Hold on to your hat. Then hold on to everything else.' },
    { el: 'light', name: 'The Blinding Sanctum', scene: 'sanctum', about: 'It was built so that nothing could ever hide in it. That includes you.' },
    { el: 'spectral', name: 'The Whispering Crypt', scene: 'crypt', atk: 1.1, about: 'Please don’t answer. They only want to talk.' },
    { el: 'void', name: 'The Voided Wastelands', scene: 'wastes', atk: 0.93, about: 'There used to be a village here. And a hill. And a here.' },
  ];
  const dungeons = caves.flatMap((c, i) => DEPTHS.map(t => ({ ...c, ...t, hp: t.hp * (c.hp || 1), atk: t.atk * (c.atk || 1), n: (t.lvl > 100 ? 21000 : 20000) + 100 * (i + 1) + t.lvl, stage: 5001 + i, dungeon: true, page: 'dungeons', boss: true, big: true, waves: [[c.el + 'Imp', c.el + 'Imp', c.el + 'Imp'], [c.el + 'Imp', c.el + 'Warden', c.el + 'Imp'], ['dungeon' + c.el[0].toUpperCase() + c.el.slice(1)]] })));
  // Challenges at EX1 level: one boss each, with exactly 150,000 HP in a single health bar. They open after battle 20, or with a win of EX1 (ex).
  // No XP and no equipment, like EX1. atk is set by the balance run in test.js, for level 75 and four 4 or 5 star pieces per character.
  const duels = [
    { name: 'Show Fix everything', scene: 'hall', atk: 2.7, waves: [['x_fixBoss']], about: 'In your spar she held back. This time she doesn’t.' },
    { name: 'What lies in the Void', scene: 'void', atk: 2.2, waves: [['x_vartyesBoss']], about: 'The voided Vartyes, as he would be if nobody had stopped him in time.' },
    { name: 'What could have been', scene: 'truth', atk: 2.7, waves: [['x_seerBoss']], orbs: 'x_seerBoss', ex: true, about: 'In EX1 he only tested you. This is the ending he saw before that.' },
    // The four masters open after battle 140. The first win of each gives a time key and makes a group of characters stronger (gates.js)
    ...[
      { name: 'The guild master', scene: 'guild', atk: 5.7, waves: [['x_vanessa']], master: 'guild', about: 'Vanessa filled in the forms herself. In triplicate.' },
      { name: 'The Draconic general', scene: 'clockyard', atk: 5.8, waves: [['x_dragon']], master: 'draconic', about: 'Lao in his true form. The chains are there to protect you, he says.' },
      { name: 'Bow of Light', scene: 'verge', atk: 6.0, waves: [['x_dawn']], master: 'light', about: 'Voditta without the void in her. She asked twice whether you are really sure.' },
      { name: 'Champion of the Coliseum', scene: 'arena', atk: 5.8, waves: [['x_nikandra']], master: 'arena', about: 'Nikandra has never lost here. She has the wreaths to prove it.' },
    ].map(f => ({ ...f, from: 141, lvl: 100, bossHp: 1500000, code: 'KEY' })),
    // Down the hole: the last key challenge, after battle 200. No time key, but it teaches the Trickstar guild and opens the second floor of the Gates of Time
    { name: 'Down the hole', scene: 'hole', atk: 5.5, waves: [['x_alice']], master: 'wonder', hole: true, from: 201, lvl: 105, arms: 40, bossHp: 10e6, code: 'KEY', grows: { every: 4, atk: 0.08, name: 'Deeper' }, about: 'Alice says it is only a small hole.' },
    // Challenging the shogun, after battle 200: a run of 15 cycles (`limit`) that is measured by its damage. It has a screen of its own (#shogun), and its rewards are PRIZES
    { name: 'Challenging the shogun', scene: 'summit', atk: 6, waves: [['x_raiden']], shogun: true, limit: 15, from: 201, lvl: 105, arms: 60, bossHp: 1e9, code: '???', grows: { every: 3, atk: 0.08, name: 'The storm rises' }, about: 'She has put the tea away.' },
  ].map((f, i) => ({ code: 'EX1', lvl: 75, bossHp: 150000, ...f, n: 4001 + i, stage: 4001 + i, page: 'duels', hp: 1, boss: true, big: true }));
  // EX2, the second difficulty of the three bosses, on the same card (stage): 5 million HP. arms: the weapon level it is made for. grows: how often the boss gains ATK, and how much (`grow` in data.js). It opens with the weapon system, so with all five Gates of Time, and gives nothing.
  // Whoever takes part has everything by then, so atk was simulated with level 100, a full Guild boost, all lessons and weapons at level 1 (see README.md).
  duels.push(...[
    [6, 'She has asked the whole capital to leave the hall. For safety, she says.'],
    [5.6, 'The void has had time to think about last time. It didn’t like last time.'],
    [6.4, 'The same ending, seen from the other side of the crown.'],
  ].map(([atk, about], i) => ({ ...duels[i], code: 'EX2', n: duels[i].n + 10, lvl: 100, arms: 1, grows: { every: 3, atk: 0.1 }, bossHp: 5e6, atk, about })));
  for (const f of fights) { f.tale = true; f.page = f.n > SEA ? 'yamato' : f.n > PRE6 ? 'sea' : f.n > ACT5 ? 'pre6' : f.n > ACT4 ? 'past' : f.n > HALF ? 'aeria2' : f.n > ACT3 ? 'aeria' : f.n > ACT2 ? 'joy' : f.n > ACT1 ? 'thal' : 'story'; } for (const f of hunts) f.page = 'hunts';
  // Extra stages: part of the story, but not numbered with the other battles. They open after battle `after` and give neither XP, tickets nor equipment.
  // need: who has to take part. bossHp: the exact HP of the first health bar. bars: the exact HP of every health bar. first: who joins the gacha after the first win. mark: where the save keeps whether it is won and which of its scenes were seen.
  const extras = [{ n: 3001, code: 'EX1', name: 'The Seer', lvl: 55, hp: 1, atk: 2.1, waves: [['seerBoss']], boss: true, big: true, bossHp: 25000, bars: [25000, 75000], need: 'alta', first: 'blaze', orbs: 'seerBoss', ban: ['seer'], area: 'truth', after: ACT2, page: 'thal', mark: 'ex' },
    { n: 3002, code: 'EX2', name: 'The Will', lvl: 87, hp: 5.191, atk: 5.8, waves: [['willBoss']], boss: true, big: true, hole: true, orbs: 'willBoss', ban: ['will'], first: 'will', area: 'verge', after: ACT4, page: 'aeria2', mark: 'ex2' },
    { n: 3003, code: 'EX3', name: 'The Seer, with five hearts', lvl: 100, arms: 37, hp: 1, atk: 9, waves: [['seerHearts']], boss: true, big: true, bars: [10e6], goal: 0.2, orbs: 'seerHearts', ban: ['seer'], first: 'seer', scene: 'sliced', area: 'yamato', after: THRONE, page: 'yamato', mark: 'ex3' }];
  for (const f of extras) f.tale = f.extra = true;
  // The event “No Holidays for Vanessa”: ten battles with a story of their own (script16.js), open after act 1. Each has a set party (crew) at level 105 with EX 3 equipment and weapons at level 100, whatever the player owns.
  // The first win of each gives EVENT_TICKETS holiday tickets, and nothing else. save.holiday: won, seen and mid as for the story; pulls and swapped are the tickets that were used, dry the counts of its banner.
  // goal: The Will of Krampus stops the battle halfway. hp and atk were simulated on autoplay (see README.md).
  const HAPPY = 8, EVENT = ['santa', 'krampus', 'cocoa'], EVENT_TICKETS = 10, EVENT_NAME = 'No Holidays for Vanessa', G = (name, scene, crew, hp, atk, waves, more) => ({ name, scene, crew, hp, atk, waves, lvl: MAX_LEVEL, ...more });
  const events = [
    G('Somebody has to do it', 'xmasguild', ['santa', 'cocoa', 'lucia', 'liora'], 115, 140, [['snowman', 'snowman'], ['snowman', 'nutcracker', 'snowman']]),
    G('Express to Thal', 'xmasthal', ['santa', 'cocoa', 'orphion', 'hestione'], 150, 150, [['giftmimic', 'snowman', 'giftmimic'], ['nutcracker', 'giftmimic', 'nutcracker']]),
    G('Naughty and nice', 'xmasjoy', ['santa', 'cocoa', 'harlo', 'mabel'], 150, 190, [['wildtree', 'giftmimic', 'wildtree'], ['giftmimic', 'nutcracker', 'giftmimic']]),
    G('No chimneys up here', 'xmassky', ['santa', 'cocoa', 'wren', 'elowen'], 150, 170, [['icewraith', 'snowman', 'icewraith'], ['icewraith', 'wildtree', 'icewraith']]),
    G('The Will of Krampus', 'xmasnight', ['santa', 'cocoa', 'alta', 'folio'], 1, 85, [['krampusWill']], { boss: true, big: true, bars: [9e6], goal: 0.5 }),
    G('Three on one sleigh', 'xmassea', ['santa', 'cocoa', 'krampus', 'mantar'], 150, 230, [['krampling', 'icewraith', 'krampling'], ['krampling', 'snowman', 'krampling']]),
    G('Wrapped in paper', 'xmasyamato', ['santa', 'cocoa', 'krampus', 'fubuki'], 150, 240, [['krampling', 'giftmimic', 'krampling'], ['wildtree', 'krampling', 'nutcracker']]),
    G('Quiet, please', 'xmaspass', ['santa', 'cocoa', 'krampus', 'callem'], 1, 110, [['yeti']], { boss: true, big: true, bars: [7.5e6] }),
    G('The last house on the list', 'xmasgate', ['santa', 'cocoa', 'krampus', 'liora'], 130, 200, [['krampling', 'nutcracker', 'krampling'], ['krampling', 'icewraith', 'krampling'], ['wildtree', 'krampling', 'wildtree']]),
    G('Krampus', 'xmaslair', ['santa', 'cocoa', 'krampus'], 1, 68, [['oldKrampus']], { boss: true, big: true, bars: [3.1e6, 3.1e6] }),
  ];
  events.forEach((f, i) => { f.n = 6001 + i; f.stage = i + 1; f.event = f.tale = true; f.page = 'event'; f.code = 'Event ' + (i + 1); });
  // What the set party brings: four EX 3 pieces of a set that suits the role, the same ones every time, and the weapon at level 100. No Guild boost and no Gates of Time, so everybody plays the same battles.
  const FITS = { dps: ['labyrinth', 'cr', 'spd'], tinkerer: ['heartwood', 'hp', 'spd'], amp: ['banner', 'hp', 'spd'], sustain: ['olympus', 'hp', 'spd'] }, BEST = { cr: 3, cd: 1.5, atk: 1.5, spd: 2, hp: 0.7, def: 0.5, be: 0.3 }, packed = {};
  function crewGear(k) {
    if (packed[k]) return packed[k]; let x = 11 + k.length; const rnd = () => (x = x * 16807 % 2147483647) / 2147483647, [set, body, legs] = FITS[root.Heroes[k].role] || FITS.dps, want = { head: 'hp', gloves: 'atk', body, legs }, good = p => p.subs.reduce((n, [s, v]) => n + BEST[s] * v, 0);
    const pieces = Object.entries(want).map(([slot, main]) => Array.from({ length: 20 }, () => Gear.roll(set, 9, rnd, slot, main)).reduce((a, p) => good(p) > good(a) ? p : a)); return packed[k] = { ...Gear.sum(pieces), weapon: root.Weapons.bonus(k, 100) };
  }
  const crew = f => f.crew.map(k => [k, MAX_LEVEL, 2, crewGear(k)]), eventOpen = save => save.won >= ACT1, holiday = save => Math.max(0, save.holiday.won * EVENT_TICKETS - save.holiday.pulls - save.holiday.swapped), allFound = save => EVENT.every(k => save.chars[k]);
  const fight = n => fights[n - 1] || events[n - 6001] || extras.find(f => f.n === n) || hunts.find(h => h.n === n) || dungeons.find(d => d.n === n) || duels.find(d => d.n === n);

  // The balance level: one level and one XP bar for the whole save (save.lvl, save.xp). Every character always fights with the stats of that level, new ones too.
  // XP from level l to l + 1. The levels in CURVE are set, those between them grow by the same factor each, rounded to two digits. From level 100 on every level costs the same.
  const CURVE = [[1, 15], [10, 200], [20, 2500], [30, 1e4], [40, 5e4], [50, 3e5], [60, 1e6], [70, 2.5e6], [79, 6e6], [89, 5e7], [99, 3e8], [100, 5e8], [104, 5e8]];
  const NEED = Array.from({ length: MAX_LEVEL }, (_, l) => {
    const i = Math.max(1, CURVE.findIndex(c => c[0] >= l)), [a, x] = CURVE[i - 1], [b, y] = CURVE[i];
    const v = x * (y / x) ** ((l - a) / (b - a)), unit = 10 ** Math.max(0, Math.floor(Math.log10(v) + 1e-9) - 1); return Math.round(v / unit) * unit;
  });
  const need = l => NEED[Math.min(l, MAX_LEVEL - 1)];
  // The balance level after story battle n: that of the next battle. The last one of an act gives one level;
  // act 2 starts much higher, and treasure hunts fill that gap.
  // Act 4 begins at the level at which act 3 ends, so battles only share a level within their act.
  const cap = save => save.won >= fights.length ? MAX_LEVEL : PLATEAU; // the highest balance level: the last battle of act 6 makes room for five more (gambit's rule)
  const after = n => n >= SEA ? PLATEAU : n === ACT1 || n === ACT3 ? fights[n - 1].lvl + 1 : fights[n].lvl;
  // A story battle gives exactly the XP from its own level to the next battle's (battles of the same level share it), a treasure hunt one level at its level, a dungeon what DEPTHS says (only level 105 has XP), the challenges and extra stages none.
  // The battles of part 2 of act 6 don't give XP yet (gambit's rule).
  const reward = f => { if (f.extra || f.event || f.tale && f.n > SEA) return 0; if (!f.tale) return f.hunt ? need(f.lvl) : f.xp || 0; const same = fights.filter(x => x.lvl === f.lvl && x.n > ACT3 === f.n > ACT3 && x.n > PRE6 === f.n > PRE6 && x.n <= SEA), last = same.at(-1); let xp = 0; for (let l = f.lvl; l < after(last.n); l++) xp += need(l); return Math.ceil((xp || need(Math.min(f.lvl, PLATEAU - 1))) / same.length); };
  // XP in short: 9500, 12.3k, 300k, 2.5M. Rounded down, so that it never looks like enough when it isn't.
  const short = n => { const cut = (v, u) => (v < 100 ? Math.floor(v * 10 + 1e-6) / 10 : Math.floor(v)) + u; return n >= 2e6 ? cut(n / 1e6, 'M') : n >= 1e4 ? cut(n / 1e3, 'k') : String(n); };
  const fresh = () => ({ v: 1, won: 0, seen: 0, mid: 0, lvl: 1, xp: 0, chars: { [START]: true }, team: [START], bag: [], best: {}, time: 0, pulls: 0, dry: { 4: 0, 5: 0, 6: 0 }, holiday: { won: 0, seen: 0, mid: 0, pulls: 0, swapped: 0, dry: { 4: 0, 5: 0, 6: 0 } }, red: 0, bought: 0, gems: {}, guild: {}, thal: false, joy: false, aeria: false, past: false, ex: { won: 0, seen: 0, mid: 0 }, ex2: { won: 0, seen: 0, mid: 0 }, ex3: { won: 0, seen: 0, mid: 0 }, deep: {}, shogun: { best: 0, paid: [] }, legend: 0, legendary: false, fate: 0, paid: 0, taught: {}, gates: 0, floor: {}, ore: 0, rare: 0, epic: 0, boxes: { 8: 0, 9: 0 }, arms: {} }); // dry: sights since the last character with 4 stars or more, and with exactly 5 and 6. red: unused red shards. bought: sight tickets from the shop. ore, rare and epic: unused ore of each kind. boxes: unopened gear boxes, EX 2 and EX 3. arms: the level of every weapon that is above 1. deep: the dungeons that were beaten, by number. fate: unused fate tickets. paid: the last story battle whose fate tickets were given. gates: how many Gates of Time are open. ex, ex2 and ex3: the same marks as won, seen and mid, for EX1 to EX3
  function addXp(c, n, top = cap(c)) {
    c.xp += n;
    while (c.lvl < top && c.xp >= need(c.lvl)) { c.xp -= need(c.lvl); c.lvl++; }
    if (c.lvl >= top) c.xp = 0;
  }
  // Once the final battle has been won, the balance level is at least the veteran level.
  const VETERAN_LEVEL = 25, veteran = save => save.won >= ACT1;
  function lift(save) { if (veteran(save) && save.lvl < VETERAN_LEVEL) { save.lvl = VETERAN_LEVEL; save.xp = 0; } }
  const beaten = (save, n) => fight(n).event ? fight(n).stage <= save.holiday.won : fight(n).dungeon ? !!save.deep[n] : fight(n).extra ? !!save[fight(n).mark]?.won : n <= save.won;
  const open = (save, n) => fight(n)?.event ? eventOpen(save) && fight(n).stage <= save.holiday.won + 1 : fight(n)?.dungeon ? save.won >= DEEP : fight(n)?.extra ? save.won >= fight(n).after : n > fights.length ? !!fight(n) && veteran(save) && (!fight(n).ex || !!save.ex.won) && (!fight(n).arms || root.Weapons.open(save)) && save.won >= (fight(n).from || 0) - 1 : n >= 1 && n <= fights.length && n <= save.won + 1 && (n <= ACT2 || save.won > ACT2 || !!save.ex.won) && (n <= ACT4 || save.won > ACT4 || !!save.ex2.won) && (n <= THRONE || save.won > THRONE || !!save.ex3.won); // act 3 begins where EX1 ends, act 5 where EX2 does, and nobody reaches the thunder cliffs before EX3
  // The gacha (gambit's rules): a sight shows a character with 4, 5 or 6 stars with the CHANCE of that rating, and the PITY-th sight without one shows one for sure. Every other sight gives GEMS power gems of a random element.
  // The counts (dry) are shared by all banners. The one for 4 stars starts again with every character, those for 5 and 6 only with one of exactly that rating. If two are due, the higher one comes first and the other one with the next sight.
  // A banner only has the ratings of somebody who can still be found there, everybody equally likely. Otherwise that rating can't come up there, and its guarantee waits. Only 4 stars always can: once all of them are found, one of them comes again.
  // Red shards (SHARDS): one with every sight that only brings gems, more for a character with 4 stars or one that was there already. The Seer takes them in his shop (WARES).
  // A form found later (`first` of a stage) joins the pool once that stage is won.
  const FIRSTS = [...extras, ...fights].filter(f => f.first), bannerOf = f => ({ thal: 2, joy: 3, aeria: 4, aeria2: 4, past: 5, pre6: 5, sea: 6, yamato: 6 })[f.page],
    pool = (save, act) => act === HAPPY ? [...EVENT] : act === EVERY ? [START, ...Object.keys(JOINS), ...pool(save)] : [...(act ? BANNERS[act] : POOL), ...FIRSTS.filter(f => beaten(save, f.n) && (!act || bannerOf(f) === act)).map(f => f.first)], FORMS = { blaze: 'alta', dragon: 'lao', choir: 'liliana', melody: 'folio', dawn: 'voditta', echo: 'alta', santa: 'vanessa', cocoa: 'pim', krampus: 'will' },
    selves = k => { const who = FORMS[k] || k; return [who, ...Object.keys(FORMS).filter(x => FORMS[x] === who)]; }; // all forms of one person, the first one in front
  // the looks of The Seers Vision and the battle that has to be won for each: hooded, his real self, and 800 years younger as the Ace of Diamonds. Anybody who has picked nothing sees the newest one
  const SEER_LOOKS = { cloak: 0, true: 34, ace: 116 }, seerLooks = save => Object.keys(SEER_LOOKS).filter(k => save.won >= SEER_LOOKS[k]), seerLook = (save, want) => { const l = seerLooks(save); return l.includes(want) ? want : l.at(-1); };
  // The banner EVERY has all characters, those of the story too, and they can come again and again: somebody who is there already brings power gems of their element instead, REPEAT by stars.
  const EVERY = 50, REPEAT = { 4: 10, 5: 20, 6: 20 }; // 7 is now act 7's banner key
  const unseen = (save, act) => pool(save, act).filter(k => !save.chars[k]), drawable = (save, act) => act === EVERY ? pool(save, act) : unseen(save, act), seerOpen = save => save.won >= SEER;
  const CHANCE = { 4: .034, 5: .01, 6: .006 }, PITY = { 4: 10, 5: 40, 6: 100 }, SHARDS = { gem: 1, 4: 8, again: 20 }, GEMS = 5, ELEMENTS = ['physical', 'fire', 'ice', 'light', 'wind', 'spectral', 'void'];
  // The tutorials (gambit's rules), in this order; what is said is in lessons.js. save.taught: 1 = the present was given, 2 = done, 3 = the save was already further when tutorials came, so no present
  const LESSONS = { seer: { due: s => s.won >= SEER, gives: 10 }, guild: { due: s => s.won >= GUILD, gives: 3 }, dungeon: { due: s => s.won >= DEEP }, fate: { due: s => s.fate > 0 && fateOpen(s), gives: 10 }, gates: { due: s => root.Gates.open(s) }, masters: { due: s => root.Gates.open(s) }, weapons: { due: s => root.Weapons.open(s) }, ore: { due: s => root.Weapons.open(s) && s.won > PRE6 }, rare: { due: s => root.Weapons.open(s) && s.won >= SEA }, epic: { due: s => root.Weapons.open(s) && deepest(s) }, floor2: { due: s => root.Gates.above(s) }, legend: { due: s => root.Weapons.open(s) && root.Weapons.legendary(s) }, event: { due: s => eventOpen(s) } }, GUIDED = 'liora';
  const lesson = save => Object.keys(LESSONS).find(k => !(save.taught[k] > 1) && LESSONS[k].due(save)), guildOpen = save => save.won >= GUILD, learned = (save, k) => { save.taught[k] = 2; };
  function gift(save, k) { // the present of a tutorial, once; sight tickets are counted in `earned`
    if (save.taught[k]) return; save.taught[k] = 1; if (k === 'guild') save.gems.physical = (save.gems.physical || 0) + LESSONS.guild.gives; if (k === 'fate') save.fate += LESSONS.fate.gives;
  }
  function firstTen(save, rnd = Math.random) { // the guided ten sights on the banner of act 1: ordinary ones, but Liora is among them for sure
    const all = []; while (all.length < 9) all.push(sight(save, rnd, 1));
    if (save.chars[GUIDED]) all.push(sight(save, rnd, 1)); else { save.pulls++; save.chars[GUIDED] = true; save.red += SHARDS[4]; count(save, 4); all.push({ k: GUIDED, red: SHARDS[4] }); }
    learned(save, 'seer'); return all;
  }
  const earned = save => (save.taught.seer < 3 ? LESSONS.seer.gives : 0) + Math.max(0, (save.won - SEER + 1) * PER_WIN) + Object.keys(save.deep).length * DEEP_SIGHTS + (save.shogun?.paid.length || 0) * PRIZE_TICKETS + save.bought + save.holiday.swapped, tickets = save => Math.max(0, earned(save) - save.pulls);
  // who can come up on a banner, by stars
  const chances = (save, act) => { const by = l => n => l.filter(k => starsOf(k) === n), left = by(drawable(save, act)), all = by(pool(save, act)); return { 4: left(4).length ? left(4) : all(4), 5: left(5), 6: left(6) }; };
  function count(save, stars, dry = save.dry) { for (const n in PITY) dry[n] = +n === stars || stars && n === '4' ? 0 : Math.min(PITY[n] - 1, dry[n] + 1); }
  const purse = (save, act) => act === HAPPY ? holiday(save) : tickets(save), dryOf = (save, act) => act === HAPPY ? save.holiday.dry : save.dry; // the banner of the event has tickets and counts of its own, so its 100 tickets are always enough for all three
  function swap(save, n = 1) { if (!allFound(save) || !Number.isInteger(n) || n < 1 || holiday(save) < n) return 0; save.holiday.swapped += n; return n; } // once all three are found: one sight ticket for every holiday ticket
  // uses one ticket on a banner: { k } is a character, with { gems } if they were there already (that many of their element), { gem } the element of the power gems of a sight without one. red: the red shards. null: no ticket, or nobody is left there
  function sight(save, rnd = Math.random, act) {
    const l = drawable(save, act), dry = dryOf(save, act); if (!purse(save, act) || !l.length) return null; if (act === HAPPY) save.holiday.pulls++; else save.pulls++;
    const who = chances(save, act), can = [6, 5, 4].filter(n => who[n].length), due = n => dry[n] >= PITY[n] - 1; let luck = rnd();
    const n = can.find(n => n > 4 && due(n)) || can.find(n => (luck -= CHANCE[n]) < 0) || can.find(due) || 0; count(save, n, dry);
    if (!n) { const gem = ELEMENTS[rnd() * ELEMENTS.length | 0]; save.gems[gem] = (save.gems[gem] || 0) + GEMS; save.red += SHARDS.gem; return { gem, red: SHARDS.gem }; }
    const k = who[n][rnd() * who[n].length | 0], el = root.Combat.kin(root.Heroes[k].element), again = !!save.chars[k], red = again ? SHARDS.again : SHARDS[n] || 0; save.red += red;
    if (again) { save.gems[el] = (save.gems[el] || 0) + REPEAT[n]; return { k, gems: REPEAT[n], red }; } save.chars[k] = true; return { k, red };
  }
  // The rewards of the shogun (gambit’s rules), once each: 50 sight and 50 fate tickets every time, and ore or gear boxes (8 = EX 2, 9 = EX 3). at: the damage of one run.
  // save.shogun keeps the best run and the rewards that were paid. A new line here is paid after the next run of anybody who is already past it.
  const SHOGUN = 4009, PRIZE_TICKETS = 50, PRIZES = [{ at: 1e6, epic: 2100 }, { at: 2.5e6, box: 8, n: 4 }, { at: 5e6, box: 9, n: 4 }, { at: 1e7, legend: 5200 }, { at: 2e7, box: 9, n: 8 }];
  function score(save, dmg) { // the end of a run: { dmg, was, prizes }
    const s = save.shogun, was = s.best; s.best = Math.max(was, Math.floor(dmg)); const prizes = PRIZES.filter(p => p.at <= s.best && !s.paid.includes(p.at));
    for (const p of prizes) { s.paid.push(p.at); save.fate += PRIZE_TICKETS; save.epic += p.epic || 0; if (p.legend) { save.legend += p.legend; save.legendary = true; } if (p.box) save.boxes[p.box] += p.n; } return { dmg: Math.floor(dmg), was, prizes };
  }
  // The shop of the Seer: every ware costs `red` shards and gives `n` pieces. Ores are for sale as soon as there are weapons. 20 for a ticket is gambit's rule, the other prices are Claude's.
  const WARES = { ticket: { red: 20, n: 1 }, gems: { red: 1, n: 5 }, ore: { red: 1, n: 100 }, rare: { red: 1, n: 50 }, epic: { red: 1, n: 25 } }, wares = save => Object.keys(WARES).filter(k => !root.Weapons.ORES.includes(k) || root.Weapons.open(save));
  function buy(save, k, times = 1, el) { // el: the element of the power gems. Returns how many pieces it was, or 0
    const w = WARES[k]; if (!wares(save).includes(k) || !Number.isInteger(times) || times < 1 || save.red < w.red * times || k === 'gems' && !ELEMENTS.includes(el)) return 0;
    const n = w.n * times; save.red -= w.red * times; if (k === 'ticket') save.bought += n; else if (k === 'gems') save.gems[el] = (save.gems[el] || 0) + n; else save[k] += n; return n;
  }
  // Fates will, the second gacha (gambit's rules): one fate ticket is one random piece of any of the 15 sets.
  // How many stars it can have depends on the highest dungeon difficulty that was beaten in any dungeon; without a win it is the first one.
  const FATES = [{ 1: 0.9, 2: 0.1 }, { 2: 0.75, 3: 0.2, 4: 0.05 }, { 3: 0.6, 4: 0.3, 5: 0.1 }, { 5: 0.9, 6: 0.1 }, { 5: 0.65, 6: 0.25, 7: 0.1 }, { 5: 0.4, 6: 0.4, 7: 0.189, 8: 0.01, 9: 0.001 }]; // 7 stands for EX 1 star, the rank above 6. 8 and 9 are EX 2 and EX 3, and those come as gear boxes
  const difficulty = save => Math.max(1, ...dungeons.filter(d => save.deep[d.n]).map(d => DEPTHS.findIndex(x => x.lvl === d.lvl) + 1)), deepest = save => difficulty(save) === DEPTHS.length; // deepest: whether a level 105 dungeon was beaten
  const fateOpen = save => save.won >= FATE;
  function fated(save, rnd = Math.random) { // uses one ticket: a new piece, or { box: true, stars } for a gear box; null without a ticket, or when the bag is full
    const odds = FATES[difficulty(save) - 1]; if (!fateOpen(save) || save.fate < 1 || Gear.full(save)) return null;
    let x = rnd(), stars = +Object.keys(odds)[0]; for (const [n, part] of Object.entries(odds)) { stars = +n; if ((x -= part) < 0) break; }
    save.fate--; if (Gear.BOXES.includes(stars)) { save.boxes[stars]++; return { box: true, id: save.fate, stars }; } return Gear.add(save, Gear.roll(Gear.all[rnd() * Gear.all.length | 0], stars, rnd));
  }

  // a save in which the whole story is won and every sight ticket is still there, to try out The Seers Vision
  function cleared() {
    const s = fresh(), n = fights.length; s.won = s.seen = s.mid = n; s.lvl = PLATEAU; for (const m of ['ex', 'ex2', 'ex3']) s[m] = { won: 1, seen: 1, mid: 1 }; s.thal = s.joy = s.aeria = s.past = true;
    for (const k in JOINS) s.chars[k] = true; s.team = [START, ...Object.keys(JOINS)]; s.taught = { seer: 3, guild: 3, dungeon: 3 }; s.fate = FATES_PER_WIN * (n - FATE + 1); s.paid = n; for (const o of ['ore', 'rare']) s[o] = fights.reduce((a, f) => a + (f[o] || 0), 0); return s;
  }
  // The XP goes to the balance level: from and to are the level and XP before and after.
  // Hunts also drop equipment, as far as the bag has room. Story battles don't (gambit's rule); from battle FATE on, their first win gives fate tickets instead.
  const loot = f => f.hunt ? { n: DROPS, stars: f.stars, set: f.set } : null;
  // Challenges remember the fewest cycles they were won in.
  // what a battle gives this player: a story battle that has been won before only gives a quarter
  const oreOf = (save, f, kind = 'ore') => !f[kind] ? 0 : f.n <= save.won ? Math.ceil(f[kind] / 4) : f[kind];
  const gain = (save, f) => f.tale && f.n <= save.won ? Math.ceil(reward(f) / 4) : reward(f);
  function win(save, n, rnd = Math.random, cycles = 1) {
    const f = fight(n), xp = gain(save, f), ore = oreOf(save, f), rare = oreOf(save, f, 'rare'), epic = f.epic || 0, at = () => ({ lvl: save.lvl, xp: save.xp }), from = at(), drops = [];
    addXp(save, xp); save.ore += ore; save.rare += rare; save.epic += epic;
    let joined = null, ticket = false, form = null, deep = null, fates = 0, key = false, gifts = 0; // gifts: holiday tickets. key: a time key, for the Gates of Time (gates.js)
    const L = loot(f);
    if (L) for (let i = 0; i < L.n && !Gear.full(save); i++) drops.push(Gear.add(save, Gear.roll(L.set, L.stars, rnd)));
    if (f.event) { if (f.stage > save.holiday.won) { save.holiday.won = f.stage; gifts = EVENT_TICKETS; } }
    else if (f.extra) { const m = save[f.mark]; if (!m.won) form = f.first; m.won = 1; }
    else if (f.dungeon) { deep = { gem: f.el, gems: f.gems, fate: f.fate, sights: save.deep[n] ? 0 : DEEP_SIGHTS }; save.gems[f.el] = (save.gems[f.el] || 0) + f.gems; save.fate += f.fate; save.deep[n] = 1; }
    else if (f.page === 'duels') { key = !!f.master && !f.hole && !save.best[n]; save.best[n] = Math.min(cycles, save.best[n] || cycles); }
    else if (f.tale && n > save.won) { save.won = n; key = n === root.Gates.OPENS; ticket = n >= SEER; if (n >= FATE) { fates = FATES_PER_WIN; save.fate += fates; save.paid = n; } form = f.first || null; if (f.unlock && !save.chars[f.unlock]) { save.chars[f.unlock] = true; joined = f.unlock; } }
    lift(save);
    return { xp, from, to: at(), joined, drops, ticket, form, deep, fates, key, ore, rare, epic, gifts };
  }
  // Somebody who only helps out in one battle (guest: true) brings four 4 star pieces, the same ones every time.
  function guestGear() {
    let x = 7; const rnd = () => (x = x * 16807 % 2147483647) / 2147483647, want = { head: 'hp', gloves: 'atk', body: 'cr', legs: 'be' };
    return Object.entries(want).map(([slot, main]) => { let p; do p = Gear.roll('smith', 4, rnd); while (p.slot !== slot || p.main !== main); return p; });
  }
  const dated = o => !Number.isInteger(o?.lvl); // a save from before the balance level
  // Checks a save from storage or a save code. Returns null if it is not one.
  function read(o) {
    if (o?.v === 1 && o.won === 100 && !o.ex2) o = { ...o, won: ACT4, ex2: { won: 1, seen: 1, mid: 1 } }; // The Will was battle 100 before it became EX2. Newer saves always have ex2
    if (!o || o.v !== 1 || !Number.isInteger(o.won) || o.won < 0 || o.won > fights.length || !o.chars || typeof o.chars !== 'object') return null;
    const s = fresh(); s.won = o.won; s.seen = Math.min(fights.length, Math.max(0, o.seen | 0)); s.mid = Math.min(fights.length, Math.max(0, o.mid | 0)); // seen: last battle whose opening scene was shown; mid: the same for scenes between boss phases
    if (s.won >= ACT2) for (const k in s.ex) s.ex[k] = s.won > ACT2 || o.ex?.[k] ? 1 : 0;
    if (s.won >= ACT4) for (const k in s.ex2) s.ex2[k] = s.won > ACT4 || o.ex2?.[k] ? 1 : 0;
    if (s.won >= THRONE) for (const k in s.ex3) s.ex3[k] = s.won > THRONE || o.ex3?.[k] ? 1 : 0;
    if (s.won >= DEEP) for (const d of dungeons) if (o.deep?.[d.n]) s.deep[d.n] = 1; // before the tickets, because every first win has given some
    if (o.taught && typeof o.taught === 'object') { for (const k in LESSONS) if ([1, 2, 3].includes(o.taught[k])) s.taught[k] = o.taught[k]; } // older saves skip what they already know
    else { if (s.won > SEER || s.won === SEER && o.pulls > 0) s.taught.seer = 3; if (s.won > GUILD) s.taught.guild = 3; if (s.won > DEEP) s.taught.dungeon = 3; if (Object.keys(s.deep).length) s.taught.fate = 3; }
    if (s.won >= fight(SHOGUN).from - 1 && Number.isInteger(o.shogun?.best) && o.shogun.best > 0) s.shogun = { best: o.shogun.best, paid: PRIZES.map(p => p.at).filter(n => n <= o.shogun.best && Array.isArray(o.shogun.paid) && o.shogun.paid.includes(n)) }; // before the tickets as well
    s.fate = Number.isInteger(o.fate) && o.fate > 0 ? o.fate : 0;
    if (s.won >= FATE) { s.fate += FATES_PER_WIN * Math.max(0, s.won - Math.max(FATE - 1, o.paid | 0)); s.paid = s.won; } // battles that were won before they gave fate tickets
    for (const k of ['red', 'bought']) if (Number.isInteger(o[k]) && o[k] > 0) s[k] = o[k];
    if (veteran(s) && o.holiday && typeof o.holiday === 'object') { // before the sight tickets, because holiday tickets can be exchanged for them. Saves from before the event have none of this
      const h = o.holiday, m = s.holiday, int = (v, top) => Math.min(top, Math.max(0, v | 0)); m.won = int(h.won, events.length); m.seen = int(h.seen, events.length); m.mid = int(h.mid, events.length); const all = m.won * EVENT_TICKETS;
      const got = EVENT.filter(k => o.chars[k]).slice(0, all); m.pulls = Math.max(got.length, int(h.pulls, all)); for (const k of got) s.chars[k] = true; if (allFound(s)) m.swapped = int(h.swapped, all - m.pulls); for (const n in PITY) m.dry[n] = int(h.dry?.[n], PITY[n] - 1);
    }
    const found = pool(s).filter(k => o.chars[k]).slice(0, earned(s)); // never more than there were tickets
    // saves from before the power gems used one ticket for each character
    s.pulls = Number.isInteger(o.pulls) ? Math.min(earned(s), Math.max(found.length, o.pulls)) : found.length; for (const n in PITY) s.dry[n] = Math.min(PITY[n] - 1, Math.max(0, (Number.isInteger(o.dry) ? { 4: o.dry, 5: o.sure === true ? PITY[5] : 0 } : o.dry)?.[n] | 0)); // before the three counts there was one, and `sure` was the promise that 5 stars come next
    for (const e of ELEMENTS) if (Number.isInteger(o.gems?.[e]) && o.gems[e] > 0) s.gems[e] = o.gems[e];
    for (const k of [START, ...Object.keys(JOINS).filter(k => JOINS[k] <= o.won), ...found]) s.chars[k] = true;
    // saves from before the balance level: it starts at the level and XP of their strongest character
    const l = dated(o) ? Object.values(o.chars).map(c => ({ lvl: c?.lvl | 0, xp: c?.xp | 0 })).sort((a, b) => b.lvl - a.lvl || b.xp - a.xp)[0] || s : o;
    s.lvl = Math.min(cap(s), Math.max(1, l.lvl | 0)); s.xp = s.lvl < cap(s) ? Math.min(need(s.lvl) - 1, Math.max(0, l.xp | 0)) : 0;
    lift(s); // saves that won the final battle before this rule existed
    s.guild = root.Guild.clean(o.guild, s.lvl); s.bag = Gear.clean(o.bag, s.chars);
    if (veteran(s)) for (const d of duels) if (Number.isInteger(o.best?.[d.n]) && o.best[d.n] > 0) s.best[d.n] = o.best[d.n];
    s.gates = root.Gates.clean(s, o.gates); for (const d of duels) if (!open(s, d.n)) delete s.best[d.n]; s.floor = root.Gates.tidy(s, o.floor);
    for (const k of root.Weapons.ORES) if (Number.isInteger(o[k]) && o[k] > 0) s[k] = o[k]; s.legendary = o.legendary === true || s.legend > 0 || PRIZES.some(p => p.legend && s.shogun.paid.includes(p.at)); for (const k of Gear.BOXES) if (Number.isInteger(o.boxes?.[k]) && o.boxes[k] > 0) s.boxes[k] = o.boxes[k]; s.arms = root.Weapons.clean(s, o.arms);
    s.thal = veteran(s) && (o.thal === true || s.won > ACT1); // act 2 was started, so its look is not offered again
    s.joy = s.won >= ACT2 && (o.joy === true || s.won > ACT2); // the same for act 3
    s.aeria = s.won >= ACT3 && (o.aeria === true || s.won > ACT3); // and for act 4
    s.past = s.won >= ACT4 && (o.past === true || s.won > ACT4); // and for act 5
    s.time = Number.isFinite(o.time) && o.time > 0 ? Math.floor(o.time) : 0; // seconds played
    s.team = [...new Set(Array.isArray(o.team) ? o.team : [])].filter((k, i, l) => s.chars[k] && !l.slice(0, i).some(x => selves(k).includes(x))).slice(0, 4); if (!s.team.length) s.team = [START];
    return s;
  }
  root.Story = { HAPPY, EVENT, EVENT_NAME, EVENT_TICKETS, events, crew, crewGear, eventOpen, holiday, allFound, purse, dryOf, swap, SHOGUN, PRIZES, PRIZE_TICKETS, score, FATE, FATES_PER_WIN, LESSONS, lesson, gift, learned, firstTen, GUILD, guildOpen, FATES, difficulty, deepest, fateOpen, fated, DEEP, DEEP_SIGHTS, DEPTHS, caves, dungeons, CHANCE, PITY, SHARDS, WARES, wares, buy, chances, GEMS, ELEMENTS, cleared, byStars, guestGear, extras, beaten, pool, START, EVERY, REPEAT, drawable, selves, SEER_LOOKS, seerLooks, seerLook, turned, TURNS, sees, JOINS, POOL, BANNERS, SEER, PER_WIN, unseen, seerOpen, tickets, sight, dated, areas, fights, ACT1, ACT3, HALF, ACT4, ACT5, PRE6, SEA, THRONE, PLATEAU, cap, oreOf, loot, hunts, duels, FIRSTS, ACT2, grounds, TIERS, tiersOf, DROPS, fight, MAX_LEVEL, need, short, after, reward, gain, fresh, win, open, read, addXp, veteran, VETERAN_LEVEL };
})(globalThis);
