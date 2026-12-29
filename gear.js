// Equipment: 15 sets, 4 slots, 1 to 6 stars and above them EX 1, 2 and 3, which are `stars: 7`, 8 and 9 in the code. All of them come from Fates will, the only place for 6 stars and EX; EX 2 and 3 as gear boxes, where the player picks the piece (`unbox`). Those without `fate` also drop in the treasure hunts. No page access, so tests can use it.
// A piece is plain JSON: { id, set, slot, stars, main, subs: [[stat, value], ...], on, lock } where on is the hero wearing it; a locked piece can't be dismantled.
(function (root) {
  // possible main stats of each slot
  const SLOTS = {
    head: { name: 'Head', main: ['def', 'hp'] }, gloves: { name: 'Gloves', main: ['atk', 'cd'] },
    body: { name: 'Body', main: ['hp', 'cr'] }, legs: { name: 'Legs', main: ['spd', 'be'] },
  };
  const NAMES = { hp: 'HP', atk: 'ATK', def: 'DEF', spd: 'Speed', cr: 'Crit rate', cd: 'Crit damage', be: 'Break Effect', basicDmg: 'Basic attack damage', skillDmg: 'Skill damage' }; // the last two only come from sets
  // HP, ATK, DEF and speed are shares of the hero's own stat; the others are added as they are.
  const MAIN = { hp: [0.1, 0.16, 0.24, 0.32, 0.4, 0.5, 0.62], atk: [0.1, 0.16, 0.24, 0.32, 0.4, 0.5, 0.62], def: [0.12, 0.2, 0.3, 0.4, 0.5, 0.62, 0.76], spd: [0.04, 0.07, 0.1, 0.13, 0.16, 0.19, 0.22], cr: [0.06, 0.1, 0.15, 0.2, 0.25, 0.3, 0.36], cd: [0.12, 0.2, 0.3, 0.4, 0.5, 0.62, 0.76], be: [0.12, 0.2, 0.3, 0.4, 0.5, 0.62, 0.76] }; // by stars; EX 1 has that of 6 stars, EX 2 and 3 share the last one (gambit's rule)
  const SUB = { hp: [2, 4], atk: [2, 4], def: [2, 5], spd: [1, 2], cr: [1, 3], cd: [3, 6], be: [3, 6] }; // lowest and highest roll in %, up to 4 stars
  // 5 stars: no fifth bonus stat, but every roll beats the best one of a 4 star piece
  const HIGH = { hp: [5, 7], atk: [5, 7], def: [6, 9], spd: [3, 4], cr: [4, 5], cd: [7, 10], be: [7, 10] };
  const TOP = { hp: [8, 10], atk: [8, 10], def: [10, 13], spd: [5, 6], cr: [6, 7], cd: [11, 14], be: [11, 14] }; // 6 stars: the same again, one step higher
  const EX = { hp: [11, 13], atk: [11, 13], def: [14, 17], spd: [7, 8], cr: [8, 9], cd: [15, 18], be: [15, 18] }; // EX 1 star: the main stat of 6 stars, but better bonus stats (gambit's rule)
  const EX2 = { hp: [14, 16], atk: [14, 16], def: [18, 21], spd: [9, 10], cr: [10, 11], cd: [19, 22], be: [19, 22] }, EX3 = { hp: [17, 19], atk: [17, 19], def: [22, 25], spd: [11, 12], cr: [12, 13], cd: [23, 26], be: [23, 26] };
  const RARITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9], BOXES = [8, 9], range = (s, stars) => [SUB, SUB, SUB, SUB, HIGH, TOP, EX, EX2, EX3][stars - 1][s], subCount = stars => stars === 8 ? 3 : Math.min(4, stars); // EX 2 has only three bonus stats (gambit's rule)
  const LIMIT = 2000;

  const buff = (b, t, k, name, turns, mods, more) => b.addFx(t, { k, name, kind: 'buff', turns, mods, ...more });
  const party = (b, f) => b.side('hero').forEach(f);
  // two: stats for wearing 2 pieces. four: what 4 pieces add, with the same hooks as a passive (see passives.js).
  const sets = {
    boar: { name: 'Boar King’s hide', col: ['#a86a3c', '#6e3f28', '#ffd08a'], two: { hp: 0.12 },
      four: { desc: 'The wearer takes 10% less damage, or 25% less while below half HP.', live: (b, me) => ({ dr: me.hp < me.base.hp / 2 ? 0.25 : 0.1 }) } },
    frost: { name: 'Frostfang', col: ['#6cc4f0', '#2f6fae', '#e2f8ff'], two: { atk: 0.12 },
      four: { desc: 'The wearer deals 20% more damage to enemies with a debuff.', dmgVs: (b, me, u) => u.fx.some(f => f.kind !== 'buff') ? 0.2 : 0 } },
    oath: { name: 'Knight’s oath', col: ['#d9e0ee', '#7d88a8', '#ffe07a'], two: { def: 0.15 },
      four: { desc: 'After the wearer’s skill, all allies get a shield worth 20% of the wearer’s DEF for 2 turns.',
        onAllyAct(b, me, src, kind) { if (src === me && kind === 'skill') party(b, h => buff(b, h, 'oath', 'Knight’s oath', 2, undefined, { shield: Math.round(b.stat(me, 'def') * 0.2) })); } } },
    banner: { name: 'General’s banner', col: ['#4fae78', '#23684a', '#ffe07a'], two: { spd: 0.06 },
      four: { desc: 'After the wearer’s ultimate, all allies deal 12% more damage for 2 turns.',
        onAllyAct(b, me, src, kind) { if (src === me && kind === 'ult') party(b, h => buff(b, h, 'banner', 'General’s banner', 2, { dmg: 0.12 })); } } },
    smith: { name: 'Blacksmith’s pride', col: ['#e08a3c', '#7a4030', '#fff0a0'], two: { be: 0.2 },
      four: { desc: 'The wearer wears down 25% more toughness and gains 10 energy when any ally breaks an enemy.', live: () => ({ wear: 0.25 }), onBreak: (b, me) => b.gain(me, 10) } },
    joker: { name: 'Joker’s motley', col: ['#a04cf0', '#4a1a80', '#ff8ad8'], two: { cr: 0.1 },
      four: { desc: 'The wearer’s ultimate and follow-ups deal 25% more damage.', dmgVs: (b, me, u, o) => o.kind === 'ult' || o.kind === 'follow' ? 0.25 : 0 } },
    // the sets of act 2
    hydra: { name: 'Hydra’s fangs', col: ['#5fb06a', '#2c6a4a', '#e6f08a'], two: { cd: 0.18 },
      four: { desc: 'Each attack of the wearer gives them 4% more damage, up to 6 times, for the rest of the battle.',
        onAllyAttack(b, me, src) { if (src === me && (b.fx(me, 'fangs')?.stacks || 0) < 6) buff(b, me, 'fangs', 'Hydra’s fangs', undefined, { dmg: 0.04 }, { stacks: 1, maxStacks: 6 }); } } },
    labyrinth: { name: 'Heart of the labyrinth', col: ['#b8583a', '#6a2a20', '#ffd27a'], two: { atk: 0.12 },
      four: { desc: 'The wearer’s cataclysm skill and follow-ups deal 30% more damage. Their hits fill cataclysm meters 20% faster.', live: () => ({ charge: 0.2 }), dmgVs: (b, me, u, o) => o.kind === 'cataclysm' || o.kind === 'follow' ? 0.3 : 0 } },
    olympus: { name: 'Mantle of the mountain', col: ['#f3ead4', '#a8946a', '#ffd24a'], two: { hp: 0.12 },
      four: { desc: 'After the wearer’s skill or ultimate, all allies gain 10% ATK and take 6% less damage for 2 turns.',
        onAllyAct(b, me, src, kind) { if (src === me && (kind === 'skill' || kind === 'ult')) party(b, h => buff(b, h, 'mantle', 'Mountain’s blessing', 2, { atk: 0.1, dr: 0.06 })); } } },
    // the sets that only come from Fates will. Their pictures are in fate-gear.js, those of the others in old-gear.js
    comet: { fate: true, name: 'Stray comet', col: ['#3f6fe0', '#1f2f7a', '#bff4ff'], two: { basicDmg: 0.16 },
      four: { desc: 'The wearer’s basic attacks deal 35% more damage, enhanced ones too. Each of them gives the wearer 6% more ATK, up to 3 times, for the rest of the battle.', dmgVs: (b, me, u, o) => o.kind === 'basic' ? 0.35 : 0,
        onAllyAct(b, me, src, kind) { if (src === me && kind === 'basic') buff(b, me, 'comet', 'Stray comet', undefined, { atk: 0.06 }, { stacks: 1, maxStacks: 3 }); } } },
    page: { fate: true, name: 'Unwritten page', col: ['#f2e6c8', '#4a3a6a', '#d23a5a'], two: { skillDmg: 0.16 },
      four: { desc: 'The wearer’s skill deals 35% more damage, enhanced or not. After using it, they gain 8 energy.', dmgVs: (b, me, u, o) => o.kind === 'skill' ? 0.35 : 0,
        onAllyAct(b, me, src, kind) { if (src === me && kind === 'skill') b.gain(me, 8); } } },
    hourglass: { fate: true, name: 'Broken hourglass', col: ['#c9963c', '#5a3418', '#ffe9a8'], two: { spd: 0.06 },
      four: { desc: 'After the wearer’s ultimate, their next turn comes 35% sooner, and they deal 20% more damage for 2 turns.', // during the wearer's own turn the push waits for its end
        onAllyAct(b, me, src, kind) { if (src !== me || kind !== 'ult') return; buff(b, me, 'sand', 'Broken hourglass', 2, { dmg: 0.2 }); if (b.S.turn === me.id) me.mem.sand = true; else b.advance(me, 0.35); },
        onTurnEnd(b, me) { if (me.mem.sand) { me.mem.sand = false; b.advance(me, 0.35); } } } },
    heartwood: { fate: true, name: 'Heartwood', col: ['#8a5a34', '#4a2f1e', '#7ad05a'], two: { hp: 0.12 },
      four: { desc: 'The wearer’s machine has 50% more max HP and takes 15% less damage.', machine: { hp: 0.5, dr: 0.15 } } },
    boiler: { fate: true, name: 'Red-hot boiler', col: ['#4a4f60', '#23262f', '#ff6a2c'], two: { atk: 0.12 },
      four: { desc: 'The wearer’s machine has 35% more ATK.', machine: { atk: 0.35 } } },
    crown: { fate: true, name: 'Shattered crown', col: ['#b06af0', '#4a1f86', '#ffd6ff'], two: { be: 0.2 },
      four: { desc: 'The wearer’s break and super break damage can crit. They have 10% more crit rate and 20% more crit damage, and wear down 25% more toughness.', breakCrit: true, live: () => ({ cr: 0.1, cd: 0.2, wear: 0.25 }) } },
  };

  const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1)), pickOne = (rnd, l) => l[int(rnd, 0, l.length - 1)];
  // Rolls a new piece: random slot, one of that slot's main stats, then as many different small bonus stats as it has stars, at most 4.
  // slot and main can be given, as for a gear box.
  function roll(set, stars, rnd = Math.random, slot = pickOne(rnd, Object.keys(SLOTS)), main = pickOne(rnd, SLOTS[slot].main)) {
    const pool = Object.keys(SUB).filter(s => s !== main), subs = [];
    while (subs.length < subCount(stars)) { const [s] = pool.splice(int(rnd, 0, pool.length - 1), 1); subs.push([s, int(rnd, ...range(s, stars)) / 100]); }
    return { set, slot, stars, main, subs };
  }
  const mainValue = p => MAIN[p.main][p.stars > 7 ? 6 : Math.min(6, p.stars) - 1];
  const full = save => save.bag.length >= LIMIT, add = (save, p) => { const q = { id: Math.max(0, ...save.bag.map(x => x.id)) + 1, ...p }; save.bag.push(q); return q; }; // a new piece for the bag
  // Opens a gear box: the player picks set, slot and main stat, the bonus stats are random. null if there is no box or no room
  function unbox(save, stars, set, slot, main, rnd = Math.random) {
    if (!(save.boxes[stars] > 0) || full(save) || !sets[set] || !SLOTS[slot]?.main.includes(main)) return null;
    save.boxes[stars]--; return add(save, roll(set, stars, rnd, slot, main));
  }
  const worn = (save, k) => save.bag.filter(p => p.on === k);
  const counts = l => l.reduce((n, p) => { n[p.set] = (n[p.set] || 0) + 1; return n; }, {});
  // What a hero's pieces add up to: summed stats (2-piece bonuses included) and the sets worn with 4 pieces.
  function sum(l) {
    const stats = {}, add = (s, v) => { stats[s] = Math.round(((stats[s] || 0) + v) * 1000) / 1000; }, n = counts(l);
    for (const p of l) { add(p.main, mainValue(p)); for (const [s, v] of p.subs) add(s, v); }
    for (const k in n) if (n[k] >= 2) for (const s in sets[k].two) add(s, sets[k].two[s]);
    return { stats, sets: Object.keys(n).filter(k => n[k] >= 4) };
  }
  // Puts a piece on a hero. What the hero wore there goes back into the bag; a piece worn by someone else moves over.
  function equip(save, id, k) {
    const p = save.bag.find(x => x.id === id); if (!p || !save.chars[k]) return false;
    for (const x of save.bag) if (x.on === k && x.slot === p.slot) delete x.on;
    p.on = k; return true;
  }
  function unequip(save, id) { const p = save.bag.find(x => x.id === id); if (p) delete p.on; }
  const safe = p => !!(p.on || p.lock); // worn and locked pieces can't be dismantled
  // Dismantling turns pieces into power gems of random elements, YIELD by stars, and EX 2 and EX 3 into legendary ore as well, MELT (gambit's rules). Returns how many gems of which element
  const YIELD = [0, 1, 1, 2, 2, 2, 4, 6, 12, 24], MELT = { 8: 20, 9: 100 }, melted = l => l.reduce((n, p) => n + (MELT[p.stars] || 0), 0), worth = l => l.reduce((n, p) => n + YIELD[p.stars], 0);
  function dismantle(save, ids, rnd = Math.random) {
    const out = new Set(ids), gone = save.bag.filter(p => out.has(p.id) && !safe(p)), els = Object.keys(root.Combat.ELEMENTS).filter(el => root.Combat.kin(el) === el), got = {}; save.bag = save.bag.filter(p => !gone.includes(p)); const ore = melted(gone); if (ore) { save.legend = (save.legend || 0) + ore; save.legendary = true; }
    for (let i = worth(gone); i > 0; i--) { const el = pickOne(rnd, els); got[el] = (got[el] || 0) + 1; save.gems[el] = (save.gems[el] || 0) + 1; } return got;
  }
  const upTo = (save, stars) => save.bag.filter(p => !safe(p) && p.stars <= stars); // what dismantling everything with this many stars or less would take
  // Keeps only valid pieces of a loaded bag, with new ids.
  function clean(bag, chars) {
    const out = [], taken = new Set(), own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
    for (const p of Array.isArray(bag) ? bag : []) {
      if (out.length >= LIMIT || !p || !own(sets, p.set) || !own(SLOTS, p.slot) || !RARITIES.includes(p.stars) || !SLOTS[p.slot].main.includes(p.main) || !Array.isArray(p.subs) || p.subs.length !== subCount(p.stars)) continue;
      const seen = new Set([p.main]);
      if (!p.subs.every(x => Array.isArray(x) && own(SUB, x[0]) && !seen.has(x[0]) && seen.add(x[0]) && Number.isInteger(Math.round(x[1] * 1e6) / 1e4) && x[1] * 100 >= range(x[0], p.stars)[0] - 1e-6 && x[1] * 100 <= range(x[0], p.stars)[1] + 1e-6)) continue;
      const q = { id: out.length + 1, set: p.set, slot: p.slot, stars: p.stars, main: p.main, subs: p.subs.map(([s, v]) => [s, v]) };
      if (own(chars, p.on) && !taken.has(p.on + p.slot)) { q.on = p.on; taken.add(p.on + p.slot); }
      if (p.lock === true) q.lock = true;
      out.push(q);
    }
    return out;
  }
  root.Gear = { SLOTS, NAMES, MAIN, SUB, HIGH, TOP, EX, EX2, EX3, RARITIES, BOXES, subCount, LIMIT, full, add, unbox, sets, all: Object.keys(sets), common: Object.keys(sets).filter(k => !sets[k].fate), fated: Object.keys(sets).filter(k => sets[k].fate), roll, mainValue, worn, counts, sum, equip, unequip, YIELD, MELT, melted, worth, dismantle, upTo, clean };
})(globalThis);
