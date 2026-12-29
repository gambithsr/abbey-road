// The weapon system: open as soon as all five Gates of Time are open. No page access, so tests can use it.
// Every character has one weapon. It gives flat HP, ATK and DEF, and the one stat (crit rate, crit damage, speed or Break Effect) that brings the character the most.
// Combat.heroStats adds all of it to the character's own stats first, so equipment, passives and buffs multiply the weapon too.
// Ore from the battles of act 6 levels them up to HALF. After battle FURTHER, rare ore does the same from there up to RARE, and after a level 105 dungeon epic ore up to EPIC, and with the first legendary ore (from the shogun, or from dismantled EX 2 and EX 3 gear; save.legendary remembers it) that takes them up to CAP (gambit's rules). From then on, two ores can also be made into one of the next kind (fuse). The save has the unused ore (save.ore, save.rare, save.epic, save.legend) and the level of every weapon above 1 (save.arms).
(function (root) {
  const HALF = 20, RARE = 40, EPIC = 60, CAP = 100, FURTHER = 170, legendary = save => !!save.legendary, cap = save => legendary(save) ? CAP : save.won < FURTHER ? HALF : root.Story.deepest(save) ? EPIC : RARE, open = save => save.gates >= root.Gates.MOST, level = (save, k) => save.arms?.[k] || 1;
  // [at level 1, at level HALF], in even steps, and it goes on like that up to CAP
  const FLAT = {
    dps: { hp: [180, 900], atk: [100, 500], def: [55, 275] }, tinkerer: { hp: [200, 1000], atk: [90, 450], def: [60, 300] },
    amp: { hp: [230, 1150], atk: [75, 375], def: [70, 350] }, sustain: { hp: [300, 1500], atk: [55, 275], def: [85, 425] },
  };
  const BEST = { cr: [0.04, 0.12], cd: [0.08, 0.24], spd: [3, 10], be: [0.12, 0.4] };
  // name, drawing (weapons-art.js), its colours [main, dark, trim], the stat, a line about it.
  // The stat of everybody who deals damage was simulated (each of the four in turn, see README.md). Lao, his dragon form and Alta with Fein’s ghost are built on Break Effect and get so much of it
  // that it is worth about as much to them as crit rate would be. Whoever helps the others is best off with speed.
  const W = (name, look, col, stat, about) => ({ name, look, col, stat, about });
  const list = {
    alta: W('Quiet palms', 'gauntlet', ['#3a3444', '#1e1a28', '#ffd86a'], 'cd', 'Wrapped once, years ago. She has never said by whom.'),
    blaze: W('Second heart', 'flame', ['#ff6a2a', '#c02a1c', '#ffe07a'], 'cd', 'It’s warm, it’s loud, and it always wants to go first.'),
    echo: W('His other sword', 'greatsword', ['#e4e8f4', '#8f98b4', '#ffd86a'], 'be', 'Eight hundred years old. He still says he only lent it to her.'),
    liliana: W('Festival lantern', 'staff', ['#4a3a5c', '#2a1e38', '#b58cff'], 'cr', 'The ghosts take turns carrying it. She thinks it floats.'),
    choir: W('Everybody’s bell', 'bell', ['#e8dcff', '#a88ad8', '#ffe08a'], 'spd', 'One ring, and forty voices ask who it is.'),
    folio: W('Contrary wind', 'flute', ['#c8d4dc', '#7d8c9a', '#5ac8a0'], 'spd', 'Plays the right note, and then argues about it.'),
    melody: W('Definitely a flute', 'flute', ['#c83a9a', '#6a1a68', '#ff9ae0'], 'cr', 'Not a stick. Please stop asking.'),
    fein: W('Boar King’s regret', 'greatsword', ['#e8ecf6', '#98a2ba', '#e03a3a'], 'cr', 'The dent is from the Boar King. He’ll tell you about the dent.'),
    liora: W('Counter staff', 'orbstaff', ['#d8a890', '#9a6a5c', '#a86aff'], 'spd', 'She works at the counter. She’s staff. She has made this joke every day.'),
    vanessa: W('Overdue notice', 'sword', ['#a46aff', '#5a2ea8', '#ffd86a'], 'cr', 'The last reminder. There was no first one.'),
    tinkerly: W('First try', 'hammer', ['#9fdcff', '#4a94cc', '#e8f8ff'], 'spd', 'She made it on her first try. All the others say so too.'),
    voditta: W('Counted thorns', 'bow', ['#7a4ab8', '#3a2064', '#d8a0ff'], 'spd', 'Every arrow has a number. Nobody’s ever come back to complain about theirs.'),
    dawn: W('Good morning', 'bow', ['#ffe08a', '#c89a3c', '#ffffff'], 'spd', 'Shoots sunrise. Some people would’ve liked another hour.'),
    queri: W('Plan A', 'sword', ['#dfe6f0', '#8c98ac', '#e08a3a'], 'spd', 'There’s a map on the back of the blade. It’s of a different place.'),
    rin: W('Plan C', 'spear', ['#c4ccda', '#7a849a', '#c83a3a'], 'spd', 'For when plan A has charged ahead and plan B is on fire.'),
    steph: W('The door', 'door', ['#a8683a', '#6e3f20', '#b8c0d0'], 'cd', 'Opens inwards, outwards and, if necessary, skulls.'),
    chronos: W('Hour hand', 'clocksword', ['#eef2fa', '#9aa4bc', '#ffc64a'], 'spd', 'Lucien has the minute hand. They have never once agreed on the time.'),
    lao: W('Loose end', 'chain', ['#ffd45a', '#b0801c', '#fff2b0'], 'be', 'He’s been meaning to tie it up for four hundred years.'),
    dragon: W('Unlocked thunder', 'bolt', ['#ffe64a', '#c8961c', '#ffffff'], 'be', 'It used to be the lock.'),
    fix: W('Phoenix feather', 'feather', ['#ff7a3a', '#c02a2a', '#ffe07a'], 'spd', 'Regrows whenever it’s plucked. The bird has stopped complaining.'),
    vartyes: W('Marked hand', 'cards', ['#5a3a8a', '#2a1a48', '#c88aff'], 'cd', 'Four aces. A fifth one, if you look away.'),
    felis: W('Fifth wind', 'spear', ['#dff4e8', '#8ab8a0', '#2f9a6a'], 'cr', 'Most people are happy with a second one.'),
    elsyn: W('Pale vow', 'sword', ['#ffffff', '#b8bcd0', '#ffe98a'], 'spd', 'Sworn once and never cleaned. It has never had to be.'),
    callem: W('Long winter', 'greatsword', ['#8fd4ff', '#3a7ac8', '#ffd86a'], 'spd', 'Heavy enough for two. He calls it light exercise.'),
    spectra: W('Sleepless edge', 'sword', ['#9ff0e0', '#4aa89c', '#e8fffa'], 'cd', 'One of them has to stay awake, and it isn’t Spectra.'),
    kallista: W('Silver crescent', 'bow', ['#dfe6f4', '#8c98b8', '#a8c8ff'], 'cd', 'The moon asked for it back once. Politely.'),
    orphion: W('What the stones heard', 'lyre', ['#ffd45a', '#b0801c', '#fff2b0'], 'spd', 'The stones liked it. The stones are easy to please.'),
    hestione: W('Hearth to go', 'brazier', ['#c87a4a', '#7e4426', '#ffb03a'], 'spd', 'Still has soup on it from this morning.'),
    pyrrhos: W('Borrowed fire', 'torch', ['#9a5a32', '#5e3218', '#ff8a2a'], 'cr', 'He’ll give it back when they’ve finished asking.'),
    nikandra: W('Lap of honour', 'spear', ['#ffe08a', '#c0923a', '#ffffff'], 'spd', 'The confetti is built in.'),
    sibylla: W('Vague prophecy', 'crystal', ['#e0c8ff', '#8a68c0', '#ffe08a'], 'spd', 'You will hit something. Or someone. Or a Tuesday.'),
    kharon: W('Exact change', 'oar', ['#9a6a42', '#5c3a22', '#ff8ad8'], 'spd', 'One oar, one river, two coins. No, he can’t break a gem.'),
    athenais: W('Owl’s opinion', 'shield', ['#3a5ca8', '#22386c', '#ffd45a'], 'spd', 'It disagrees with most swords.'),
    acyr: W('The real ace', 'cards', ['#2a3a6a', '#141c3c', '#9fd4ff'], 'spd', 'She has the certificate. Vartyes has a copy.'),
    lucia: W('Pick a card', 'cards', ['#8a5ad8', '#4c2c8a', '#ffffff'], 'spd', 'Any card. No, not that one.'),
    alice: W('Vorpal butter knife', 'rapier', ['#e8d8f4', '#a488c0', '#5a9aff'], 'cd', 'Goes snicker-snack. Also very good with jam.'),
    domino: W('Double six', 'domino', ['#f6f6ff', '#a8acc4', '#1c1c2c'], 'cr', 'The heaviest one in the box. It’s always the last to fall.'),
    harlo: W('Torch number five', 'torch', ['#7a4ac8', '#46288a', '#ff9a2a'], 'cd', 'He’s only ever caught four at once. He keeps this one for hope.'),
    grin: W('Five little smiles', 'claws', ['#eafff4', '#8ac8b4', '#c86ae0'], 'cr', 'You see the claws first, and the cat much later.'),
    barnaby: W('Ladies and gentlemen', 'whip', ['#a8683a', '#64381c', '#ffd45a'], 'spd', 'It has never touched a lion. The lion writes its jokes.'),
    marion: W('The understudy', 'puppet', ['#c87a4a', '#7e4426', '#a070f0'], 'spd', 'Knows everybody’s lines, and is waiting for you to trip.'),
    theo: W('Unbirthday pot', 'teapot', ['#f8f0f4', '#c0a8bc', '#ff8ab0'], 'spd', 'Always full. Nobody has the heart to look inside.'),
    mabel: W('Seven years’ luck', 'mirror', ['#ffd45a', '#b0801c', '#a8e4ff'], 'spd', 'As long as nobody drops it.'),
    queenHearts: W('Heart of the house', 'heartstaff', ['#ff4a62', '#a81c38', '#ffd45a'], 'spd', 'It fits the lock of a very old door.'),
    kingSpades: W('Night watch', 'greatsword', ['#aab4c8', '#5c667e', '#4a4a68'], 'spd', 'It doesn’t blink either.'),
    kingClubs: W('Bottomless mug', 'mug', ['#a8683a', '#6a3c1e', '#ffd46a'], 'spd', 'Somebody once looked for the bottom. He’s still singing.'),
    queenDiamonds: W('Price of admiration', 'fan', ['#e8404a', '#961c2c', '#ffd45a'], 'spd', 'Admiring it costs extra.'),
    hagen: W('Handle with care', 'bomb', ['#4a4e62', '#24263a', '#ff9a3a'], 'cr', 'The label fell off. He knows what it said, roughly.'),
    lucien: W('Minute hand', 'rapier', ['#e8f0fa', '#94a4bc', '#ffc64a'], 'cd', 'Sixty thrusts an hour. He says it’s about the rhythm.'),
    florian: W('Rose-tinted lens', 'lens', ['#ffd45a', '#b0801c', '#ffb8d8'], 'spd', 'Everybody looks better through it, even goblins.'),
    wren: W('Flight one', 'plane', ['#f4f8ff', '#a8b8d0', '#e04a5a'], 'spd', 'Folded from a flying licence. Not her own.'),
    octavia: W('Concert pitch', 'fork', ['#dfe0f0', '#8c8cac', '#b58cff'], 'cr', 'Hit it once and the whole wall apologises for being flat.'),
    brannoc: W('Left and right', 'gauntlet', ['#a8bcd4', '#5e7492', '#dff4ff'], 'cr', 'He named them himself. It took him a week.'),
    pim: W('One big sugar', 'spoon', ['#ffd45a', '#b0801c', '#ffffff'], 'cr', 'She was told to take one spoon. Nobody said which.'),
    isaura: W('Weather, bottled', 'jar', ['#7a4ad8', '#40248a', '#fff08a'], 'cr', 'Do not shake. It knows.'),
    will: W('The last word', 'scroll', ['#fff8ea', '#cbb894', '#e0304a'], 'cr', 'It is already written. You may read it afterwards.'),
    valeska: W('Captain’s argument', 'sabre', ['#e4ecf6', '#94a0b8', '#ffd45a'], 'cr', 'She has never lost one.'),
    casimir: W('Five to midnight', 'mace', ['#ffc64a', '#a8701c', '#7a4ad8'], 'cr', 'It’s been five to midnight for twenty years.'),
    elowen: W('Rain check', 'crook', ['#a8744a', '#664226', '#a8dcff'], 'spd', 'The clouds follow it. The sheep were less trouble.'),
    cipher: W('Hello, world', 'screen', ['#2ac8e0', '#0e4a66', '#d8ffff'], 'spd', 'The first thing it ever said. It meant it.'),
    rochen: W('Tide caller', 'trident', ['#8fd4f4', '#3a7ab8', '#ffd45a'], 'cr', 'She hums at it. Twice a day, the sea hums back.'),
    marlin: W('Point of order', 'rapier', ['#dff0ff', '#6a94c8', '#ffd45a'], 'cd', 'Seventy knots, one point. The meeting is over.'),
    karkin: W('East and west', 'claws', ['#f0704a', '#a83a20', '#ffd8a8'], 'spd', 'East pinches first. West has filed a complaint.'),
    volita: W('Eighteen reasons', 'fan', ['#e84a3a', '#8a1c24', '#ffe8c8'], 'cd', 'She’ll count them for you. You’ll have lost by six.'),
    murena: W('Extension cord', 'whip', ['#5a9a5a', '#2a5a34', '#ffe83a'], 'spd', 'Please don’t touch the other end. Or this one.'),
    fugu: W('Sorry in advance', 'mace', ['#e8c45a', '#a8822c', '#fff4d0'], 'spd', 'The apology is engraved. It saves time.'),
    mantar: W('Peace, mostly', 'trident', ['#8ae0d8', '#3a8a94', '#ffd45a'], 'spd', 'It hasn’t been lifted in anger for two hundred years. He uses it to reach the top shelf.'),
    tifeng: W('A light breeze', 'fan', ['#a8e8d0', '#2f8a74', '#ffd45a'], 'spd', 'One flick and your hat is gone. Two, and so is the hill.'),
    giri: W('Hot temper', 'sword', ['#ff8a4a', '#b8281c', '#ffe07a'], 'cr', 'Forged at a thousand degrees. It’s never quite cooled down.'),
    fubuki: W('First snow', 'fan', ['#eaf6ff', '#8ab4dc', '#6a8ad8'], 'spd', 'She fans herself with it. Everybody else puts on a coat.'),
    hikaru: W('Exhibit A', 'greatsword', ['#fff8dc', '#d8b45a', '#ffffff'], 'cd', 'He polishes it four times a day. He’d like you to know that.'),
    yoru: W('Nothing at all', 'claws', ['#6a5a9a', '#1c1430', '#c8a8ff'], 'spd', 'There’s a note on the handle. It says: “No.”'),
    raiden: W('Yamato', 'lightblade', ['#e6d8ff', '#7a4ae0', '#d83a4a'], 'cd', 'It carries the name of the land. Or the land carries the name of the sword. Nobody has dared to ask.'),
    seer: W('The seventh ticket', 'crystal', ['#ff5a7a', '#7a1024', '#ffe6a0'], 'cd', 'It’s punched six times. The seventh corner is still whole. He’s in no hurry.'),
    santa: W('Overtime', 'greatsword', ['#ff5a5a', '#c01c30', '#ffffff'], 'cd', 'Striped like a candy cane. It has never once been licked. Twice, maybe.'),
    cocoa: W('Extra large, please', 'mug', ['#a8683a', '#6a3c1e', '#fff4e8'], 'spd', 'The mug holds four litres. The marshmallows are load-bearing.'),
    krampus: W('Bells for the naughty', 'chain', ['#8a8498', '#4a4458', '#e3b34c'], 'spd', 'If you can hear it, it is about you.'),
    ranu: W('High noon', 'crook', ['#ffd45a', '#b0801c', '#3a5cd8'], 'cd', 'Casts no shadow. The sun is polite to it.'),
  };
  const at = ([a, z], lv) => a + (z - a) * (Math.max(1, Math.min(CAP, lv)) - 1) / (HALF - 1);
  function bonus(k, lv = 1) { // everything the weapon adds at a level: { hp, atk, def and its own stat }
    const o = {}, f = FLAT[root.Heroes[k].role], s = list[k].stat; for (const x in f) o[x] = Math.round(at(f[x], lv));
    o[s] = s === 'spd' ? Math.round(at(BEST.spd, lv)) : Math.round(at(BEST[s], lv) * 1000) / 1000; return o;
  }
  const held = (save, k) => open(save) ? bonus(k, level(save, k)) : undefined; // what a character of this save gets from it, nothing before the system is open
  // From level l to l + 1 it takes 10 x l ore, so 1,900 for one weapon at HALF. From there on it takes 10, 20, 30 and so on rare ore, 2,100 up to RARE, and then the same in epic ore up to EPIC. A legendary level takes 40, and 20 more after every fourth one, 5,200 up to CAP: as much as the shogun gives.
  const ORES = ['ore', 'rare', 'epic', 'legend'], price = l => l < HALF ? ['ore', 10 * l] : l < RARE ? ['rare', 10 * (l - HALF + 1)] : l < EPIC ? ['epic', 10 * (l - RARE + 1)] : ['legend', 40 + 20 * Math.floor((l - EPIC) / 4)];
  const cost = (from, to = from + 1) => { const n = { ore: 0, rare: 0, epic: 0, legend: 0 }; for (let l = from; l < Math.min(CAP, to); l++) { const [k, x] = price(l); n[k] += x; } return n; }, pays = (save, n) => ORES.every(k => n[k] <= (save[k] || 0));
  const reach = (save, k) => { let l = level(save, k); while (l < cap(save) && pays(save, cost(level(save, k), l + 1))) l++; return l; }; // the highest level the ore is enough for
  function forge(save, k, to = level(save, k) + 1) { // pays for it and returns the new level, or null if it can't be done
    const from = level(save, k), n = cost(from, to); if (!open(save) || !save.chars[k] || to <= from || to > cap(save) || !pays(save, n)) return null; for (const o of ORES) save[o] -= n[o]; save.arms[k] = to; return to;
  }
  const FUSE = 2, fusable = (save, k) => legendary(save) && ORES.indexOf(k) < ORES.length - 1 && ORES.includes(k) ? Math.floor(save[k] / FUSE) : 0; // how many of the next kind the ore k can become
  function fuse(save, k, n) { if (!Number.isInteger(n) || n < 1 || n > fusable(save, k)) return 0; save[k] -= FUSE * n; save[ORES[ORES.indexOf(k) + 1]] += n; return n; }
  const clean = (save, o) => { const a = {}; if (open(save) && o && typeof o === 'object') for (const k in list) if (save.chars[k] && Number.isInteger(o[k]) && o[k] > 1) a[k] = Math.min(cap(save), o[k]); return a; };
  root.Weapons = { CAP, EPIC, FUSE, legendary, fusable, fuse, RARE, HALF, FURTHER, ORES, cap, FLAT, BEST, list, open, level, bonus, held, cost, reach, forge, clean };
})(globalThis);
