// The nine characters of the act 5 banner: the three adventurers of the first Hoperia, the four crowns of ancient Joyworld,
// Ra'nu of Al'ria and Spectra, the 7th General. Icons in crowns-art.js, sprites in past-art.js, moves in crowns-moves.js.
// Queri, Rin and Steph are made for one team: Steph attacks after everybody else, Queri makes those follow-ups stronger, Rin adds more of them.
// The stats ultDmg, followDmg and cataDmg only raise the damage of ultimates, follow-up attacks and cataclysm skills (Battle.hit in engine.js).
(function (root) {
  const { one, blast, all, party, buff, bestDps } = root.HeroKit;
  const own = f => (b, me, src, kind, t) => { if (src === me) f(b, me, kind, t); }, pc = x => Math.round(x * 100) + '%';
  const fighters = (b, s) => b.people().filter(h => h !== s && ['dps', 'tinkerer'].includes(b.def(h).role)), strongest = (b, l) => l.sort((x, y) => b.stat(y, 'atk') - b.stat(x, 'atk') || x.slot - y.slot)[0];
  // whom an amplifier helps: the damage dealer who lives from this kind of attack, or else the usual one
  const fit = kind => (b, s) => strongest(b, fighters(b, s).filter(h => b.def(h).lives === kind)) || bestDps(b, s);
  const chaser = fit('follow'), caster = fit('ult'), critter = (b, s) => strongest(b, fighters(b, s).filter(h => b.def(h).role === 'dps' && !b.def(h).breaker)) || bestDps(b, s);
  const heals = (b, s, low, rest) => { const w = b.lowest(s); party(b, h => b.heal(h, b.stat(s, 'hp') * (h === w ? low : rest))); };
  const guard = (b, s, part, turns = 2) => party(b, h => buff(b, h, 'spadeguard', 'Black armour', turns, undefined, { shield: Math.round(b.stat(s, 'def') * part) }));
  const KNOCKS = 4, SUNS = 4;

  const past = {
    // ---------- the adventurers of Hoperia ----------
    queri: { name: 'Queri', title: 'Adventurer, first in every direction', type: 'Amplifier', role: 'amp', element: 'fire', maxEnergy: 120,
      stats: { hp: 720, atk: 340, def: 260, spd: 108 },
      talent: { name: 'X marks the duck', desc: 'His attacks mark enemies on his map for 2 turns. They take 12% more damage from everyone.' },
      onAllyAttack(b, me, src, t, kind) { if (src === me) for (const x of kind === 'ult' ? b.foes(me) : [t]) b.tryDebuff(me, x, 1.5, { k: 'mapped', name: 'On the map', kind: 'debuff', turns: 2, mods: { vuln: 0.12 } }); },
      basic: { name: 'Tactical detour', target: 'enemy', desc: '100% ATK Fire damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'You go left, I go loud', target: 'ally', notSelf: true, desc: 'One ally deals 30% more damage for 3 turns, and 50% more on top of that with follow-up attacks.', pick: chaser, run: (b, s, t) => buff(b, t, 'leftright', 'Left and loud', 3, { dmg: 0.3, followDmg: 0.5 }) },
      wantSkill: (b, s) => b.S.sp >= 1 && !b.fx(chaser(b, s), 'leftright'),
      ult: { name: 'CHARGE! Tactically!', target: 'aoe', desc: 'All allies gain 30% ATK, and their follow-up attacks deal 40% more damage, for 2 turns. Then deals 150% ATK Fire damage to all enemies.',
        run(b, s) { party(b, h => buff(b, h, 'tactical', 'Tactical charge', 2, { atk: 0.3, followDmg: 0.4 })); all(b, s, 1.5, 'ult', 20); } },
      passives: [
        { name: 'First!', desc: 'His speed rises by 8%.', stats: { spd: 0.08 } },
        { name: 'All according to plan', desc: 'After every 3rd follow-up attack of the party, 1 skill point returns and he gains 6 energy.', onAllyAct(b, me, src, kind) { if (kind !== 'follow') return; me.mem.plan = (me.mem.plan || 0) + 1; if (me.mem.plan % 3 === 0) { b.spend(-1); b.gain(me, 6); } } }] },

    rin: { name: 'Rin', title: 'Adventurer, the one who does the work', type: 'Healer', role: 'sustain', element: 'ice', maxEnergy: 110,
      stats: { hp: 900, atk: 330, def: 300, spd: 104, res: 0.1 },
      talent: { name: 'Somebody has to', desc: 'After an attack by an enemy she strikes back with her spear as a follow-up for 80% ATK, up to 2 times between her turns.' },
      onTurn(b, me) { me.mem.jabs = 0; },
      onAllyHurt(b, me, u, foe) { if (!foe || foe.hp <= 0 || (me.mem.jabs || 0) >= 2 || !b.canReact(me)) return; me.mem.jabs = (me.mem.jabs || 0) + 1; b.act(me, past.rin.follow, foe, 'follow'); b.gain(me, 4); },
      follow: { name: 'Somebody has to', target: 'enemy', run: (b, s, t) => one(b, s, t, 0.8, 'follow', 5) },
      basic: { name: 'Steady spear', target: 'enemy', desc: '100% ATK Ice damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Bandages and a plan', target: 'team', desc: 'Heals the most injured ally for 28% of her max HP and all others for 15%.', run: (b, s) => heals(b, s, 0.28, 0.15) },
      wantSkill: b => b.people().some(h => h.hp < b.stat(h, 'hp') * 0.65),
      ult: { name: 'Plan B', target: 'team', desc: 'Heals all allies for 28% of her max HP and removes 1 debuff from each. For 3 turns every follow-up attack of the party crits 12% more often and deals 30% more crit damage.',
        run(b, s) { party(b, h => { b.cleanse(h); b.heal(h, b.stat(s, 'hp') * 0.28); buff(b, h, 'planb', 'Plan B', 3, { followCr: 0.12, followCd: 0.3 }); }); } },
      passives: [
        { name: 'Everybody counted', desc: 'Every follow-up attack of the party heals the most injured ally for 5% of her max HP.', onAllyAct(b, me, src, kind) { if (kind === 'follow') b.heal(b.lowest(me), b.stat(me, 'hp') * 0.05); } },
        { name: 'No sleep, no problem', desc: 'All allies take 10% less damage while she stands.', onStart: (b, me) => past.rin.passives[1].watch(b), onTurn: (b, me) => past.rin.passives[1].watch(b), watch: b => party(b, h => buff(b, h, 'nightwatch', 'Night watch', 2, { dr: 0.1 })) }] },

    steph: { name: 'Steph', title: 'Adventurer with a door', type: 'Buster', role: 'dps', lives: 'follow', element: 'physical', maxEnergy: 120, markName: 'Knocks', markMax: KNOCKS,
      stats: { hp: 820, atk: 405, def: 300, spd: 101, cr: 0.25, cd: 0.7 },
      talent: { name: 'Knock, knock', desc: `After the attack of another ally she swings the door as a follow-up: 105% ATK Physical damage to that enemy and 50% to those beside it. Up to ${KNOCKS} times between her turns.` },
      left: (b, me, n) => { me.mem.marks = Math.min(KNOCKS, n); b.emit('marks', me, { marks: me.mem.marks }); },
      onStart: (b, me) => past.steph.left(b, me, KNOCKS), onTurn: (b, me) => past.steph.left(b, me, KNOCKS),
      onAllyAttack(b, me, src, t, kind) {
        if (src === me || !(me.mem.marks > 0) || !b.canReact(me)) return; const foe = t.hp > 0 ? t : b.autoTarget(me); if (!foe) return;
        past.steph.left(b, me, me.mem.marks - 1); b.act(me, past.steph.follow, foe, 'follow'); b.gain(me, 6);
      },
      follow: { name: 'Knock, knock', target: 'blast', run: (b, s, t) => { const open = b.fx(s, 'openhouse') ? 1.5 : 1; blast(b, s, t, 1.05 * open, 0.5 * open, 'follow', 10); } },
      basic: { name: 'Polite knock', target: 'enemy', desc: '100% ATK Physical damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Delivery!', target: 'blast', desc: '220% ATK Physical damage to one enemy and 110% to those beside it.', run: (b, s, t) => blast(b, s, t, 2.2, 1.1, 'skill', 20) },
      ult: { name: 'Open house', target: 'aoe', desc: `340% ATK Physical damage to all enemies. All ${KNOCKS} knocks are ready again, and for 2 turns the door hits 50% harder.`, run(b, s) { all(b, s, 3.4, 'ult', 25); past.steph.left(b, s, KNOCKS); buff(b, s, 'openhouse', 'Open house', 2); } },
      passives: [
        { name: 'Solid oak', desc: 'She takes 15% less damage. Her crit rate rises by 15%.', stats: { cr: 0.15 }, live: () => ({ dr: 0.15 }) },
        { name: 'Who’s there?', desc: 'Every follow-up attack of another ally makes hers deal 10% more damage for 3 turns, up to 4 times.', onAllyAct(b, me, src, kind) { if (src !== me && kind === 'follow') buff(b, me, 'whosthere', 'Who’s there?', 3, { followDmg: 0.1 }, { stacks: 1, maxStacks: 4 }); } }] },

    // ---------- the four crowns ----------
    queenHearts: { name: 'Queen of Hearts', title: 'The crown that locked the door', type: 'Healer', role: 'sustain', element: 'fire', maxEnergy: 115,
      stats: { hp: 920, atk: 300, def: 290, spd: 103, res: 0.1 },
      talent: { name: 'All of its feelings', desc: 'When she heals the party, all allies deal 16% more damage for 3 turns.' },
      cheer: (b, part) => party(b, h => buff(b, h, 'heartfelt', 'Heartfelt', 3, { dmg: part })),
      basic: { name: 'Off with you', target: 'enemy', desc: '100% ATK Fire damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'For my whole street', target: 'team', desc: 'Heals the most injured ally for 26% of her max HP and all others for 15%.', run(b, s) { heals(b, s, 0.26, 0.15); past.queenHearts.cheer(b, 0.16); } },
      wantSkill: (b, s) => b.S.sp >= 2 && !b.fx(s, 'heartfelt') || b.people().some(h => h.hp < b.stat(h, 'hp') * 0.6),
      ult: { name: 'The heart of joy', target: 'team', desc: 'Heals all allies for 28% of her max HP and removes 1 debuff from each. They deal 25% more damage for 3 turns, on top of her talent.',
        run(b, s) { party(b, h => { b.cleanse(h); b.heal(h, b.stat(s, 'hp') * 0.28); buff(b, h, 'joyheart', 'The heart of joy', 3, { dmg: 0.25 }); }); past.queenHearts.cheer(b, 0.16); } },
      passives: [
        { name: 'Not alone', desc: 'Once per battle, an ally who would fall stays up with 35% of her max HP.', onFall(b, me, u) { if (me.mem.saved) return; me.mem.saved = true; b.heal(u, b.stat(me, 'hp') * 0.35, true); b.emit('note', me, { text: 'Not on my street!' }); return true; } },
        { name: 'A very good reason', desc: 'Whenever another ally uses an ultimate, she gains 6 energy and heals the most injured ally for 8% of her max HP.', onAllyAct(b, me, src, kind) { if (src !== me && !src.machine && kind === 'ult') { b.gain(me, 6); b.heal(b.lowest(me), b.stat(me, 'hp') * 0.08); } } }] },

    kingSpades: { name: 'King of Spades', title: 'The crown that sees everything', type: 'Shielder', role: 'sustain', element: 'physical', maxEnergy: 110,
      stats: { hp: 840, atk: 320, def: 370, spd: 104, res: 0.15 },
      talent: { name: 'Nineteen minutes', desc: 'When an enemy attacks a shielded ally, the cataclysm meter of that enemy fills by 12%.' },
      onAllyHurt(b, me, u, foe) { if (foe?.hp > 0 && b.shieldOf(u)) b.charge(foe, 12); },
      fill: (b, s, n) => { for (const x of b.foes(s)) b.charge(x, n); },
      basic: { name: 'I saw that', target: 'enemy', desc: '100% ATK Physical damage to one enemy. Fills its cataclysm meter by 10% more.', run(b, s, t) { one(b, s, t, 1, 'basic', 10); b.charge(t, 10); } },
      skill: { name: 'Every window open', target: 'team', desc: 'Shields all allies for 90% of his DEF for 3 turns and fills the cataclysm meters of all enemies by 30%.', run(b, s) { guard(b, s, 0.9, 3); past.kingSpades.fill(b, s, 30); } },
      wantSkill: b => b.S.sp >= 3 && b.bursters().length || b.people().some(h => !b.shieldOf(h)),
      ult: { name: 'No sunset missed', target: 'team', desc: 'Shields all allies for 125% of his DEF for 3 turns, fills the cataclysm meters of all enemies by 60%, and cataclysm skills deal 30% more damage for 2 turns.',
        run(b, s) { guard(b, s, 1.25, 3); party(b, h => buff(b, h, 'sleepless', 'Sleepless', 2, { cataDmg: 0.3 })); past.kingSpades.fill(b, s, 60); } },
      passives: [
        { name: 'Wipe your feet', desc: 'His skill also removes 1 debuff from every ally.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') party(b, h => b.cleanse(h)); }) },
        { name: 'I waved back', desc: 'Every cataclysm skill of an ally heals the most injured ally for 14% of his DEF and gives him 5 energy. The first one between his turns returns 1 skill point.', onAllyAct(b, me, src, kind) { if (kind === 'cataclysm') { b.heal(b.lowest(me), b.stat(me, 'def') * 0.14); b.gain(me, 5); if (!me.mem.waved) { me.mem.waved = true; b.spend(-1); } } }, onTurn(b, me) { me.mem.waved = false; } }] },

    kingClubs: { name: 'King of Clubs', title: 'The crown that hears everything', type: 'Amplifier', role: 'amp', element: 'wind', maxEnergy: 120,
      stats: { hp: 760, atk: 325, def: 280, spd: 106 },
      talent: { name: 'And now the chorus!', desc: 'When another ally uses an ultimate, the ultimates of all allies deal 8% more damage for the rest of the battle, up to 5 times.' },
      onAllyAct(b, me, src, kind) { if (src !== me && !src.machine && kind === 'ult') party(b, h => { if ((b.fx(h, 'chorus')?.stacks || 0) < 5) buff(b, h, 'chorus', 'Chorus', undefined, { ultDmg: 0.08 }, { stacks: 1, maxStacks: 5 }); }); },
      basic: { name: 'One for the road', target: 'enemy', desc: '100% ATK Wind damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Have a mug!', target: 'ally', notSelf: true, desc: 'One ally gains 22 energy, and their ultimates deal 60% more damage for 3 turns.', pick: caster, run(b, s, t) { buff(b, t, 'mug', 'Have a mug', 3, { ultDmg: 0.6 }); b.gain(t, 22); } },
      wantSkill: (b, s) => b.S.sp >= 1 && caster(b, s).energy < caster(b, s).maxEnergy,
      ult: { name: 'The best minute of the evening', target: 'team', desc: 'All other allies gain 18 energy. The ultimates of all allies deal 45% more damage for 3 turns.', run(b, s) { party(b, h => { buff(b, h, 'bestminute', 'The best minute', 3, { ultDmg: 0.45 }); if (h !== s) b.gain(h, 18); }); } },
      passives: [
        { name: 'Then have two', desc: 'His skill also gives that ally 20% ATK for 3 turns.', onAllyAct: own((b, me, kind, t) => { if (kind === 'skill') buff(b, t, 'secondmug', 'Then have two', 3, { atk: 0.2 }); }) },
        { name: 'Everybody knows this one', desc: 'All allies start the battle with 20 more energy.', onStart: b => party(b, h => b.gain(h, 20)) }] },

    queenDiamonds: { name: 'Queen of Diamonds', title: 'The crown that owns everything', type: 'Amplifier', role: 'amp', element: 'light', maxEnergy: 120,
      stats: { hp: 720, atk: 325, def: 265, spd: 107 },
      talent: { name: 'Nothing is wasted', desc: 'When her skill or ultimate lifts an ally above 100% crit rate, every 1% too much becomes 2% crit damage.' },
      polish(b, t, k, name, turns, cr, cd) { const old = b.fx(t, k)?.mods?.cr || 0, spill = Math.max(0, b.stat(t, 'cr') - old + cr - 1); buff(b, t, k, name, turns, { cr, cd: cd + 2 * Math.min(spill, cr) }); },
      basic: { name: 'Small change', target: 'enemy', desc: '100% ATK Light damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Twice as expensive', target: 'ally', notSelf: true, desc: 'One ally gains 18% crit rate and 50% crit damage for 3 turns.', pick: critter, run: (b, s, t) => past.queenDiamonds.polish(b, t, 'jewel', 'Twice as expensive', 3, 0.18, 0.5) },
      wantSkill: (b, s) => b.S.sp >= 1 && !b.fx(critter(b, s), 'jewel'),
      ult: { name: 'The house always wins', target: 'team', desc: 'All allies gain 12% crit rate and 35% crit damage for 3 turns. Returns 1 skill point.', run(b, s) { party(b, h => past.queenDiamonds.polish(b, h, 'jackpot', 'The house wins', 3, 0.12, 0.35)); b.spend(-1); } },
      passives: [
        { name: 'A purchase, not an order', desc: 'Her skill also gives that ally 8 energy.', onAllyAct: own((b, me, kind, t) => { if (kind === 'skill') b.gain(t, 8); }) },
        { name: 'Memorised prices', desc: 'Whenever another ally uses an ultimate, she gains 8 energy.', onAllyAct(b, me, src, kind) { if (src !== me && !src.machine && kind === 'ult') b.gain(me, 8); } }] },

    // ---------- Al'ria and the 7th General ----------
    ranu: { name: 'Ra’nu', title: 'Pharaoh of Al’ria', type: 'Caster', role: 'dps', lives: 'ult', element: 'fire', maxEnergy: 140, markName: 'Suns', markMax: SUNS,
      stats: { hp: 780, atk: 420, def: 280, spd: 102, cr: 0.25, cd: 0.7 },
      talent: { name: 'The sun does not wait', desc: `Every attack of another ally gives him 6 energy. Each ultimate raises 1 sun, up to ${SUNS}. Each sun makes his ultimate deal 15% more damage for the rest of the battle.` },
      onAllyAttack(b, me, src) { if (src !== me) b.gain(me, 6); },
      dmgVs: (b, me, u, o) => o?.kind === 'ult' ? 0.15 * (me.mem.marks || 0) : 0,
      basic: { name: 'Golden crook', target: 'enemy', desc: '100% ATK Fire damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'One thousand steps', target: 'blast', energy: 45, desc: '210% ATK Fire damage to one enemy and 105% to those beside it. Brings more energy than other skills.', run: (b, s, t) => blast(b, s, t, 2.1, 1.05, 'skill', 20) },
      ult: { name: 'Both suns at noon', target: 'aoe', desc: '850% ATK Fire damage to all enemies.', run(b, s) { all(b, s, 8.5, 'ult', 35); s.mem.marks = Math.min(SUNS, (s.mem.marks || 0) + 1); b.emit('marks', s, { marks: s.mem.marks }); } },
      passives: [
        { name: 'A heavy hat', desc: 'His attacks ignore 15% of enemy DEF. His crit rate rises by 12%.', stats: { cr: 0.12 }, live: () => ({ defIgnore: 0.15 }) },
        { name: 'It is always day somewhere', desc: 'After his ultimate he gains 25 energy and moves 20% forward in the turn order.', onAllyAct: own((b, me, kind) => { if (kind !== 'ult') return; b.gain(me, 25); if (b.S.turn !== me.id) b.advance(me, 0.2); else me.mem.rush = true; }), onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.2); } } }] },

    spectra: { name: 'Spectra', title: 'The Spirit Knight, 7th of the 8 Generals', type: 'Cataclysm', role: 'dps', lives: 'cataclysm', element: 'spectral', maxEnergy: 120,
      stats: { hp: 740, atk: 410, def: 265, spd: 108, cr: 0.25, cd: 0.65 },
      talent: { name: 'Was that the noise?', desc: 'Her cataclysm skill wakes her for 2 turns. While awake she deals 30% more damage and is 12% faster.' },
      onAllyAct: own((b, me, kind) => { if (kind === 'cataclysm') buff(b, me, 'awake', 'Wide awake', 2, { dmg: 0.3, spd: 0.12 }); }),
      basic: { name: 'Half asleep', target: 'enemy', desc: 'Hits one enemy 2 times for 60% ATK Spectral damage.', run: (b, s, t) => { for (let i = 0; i < 2; i++) one(b, s, t, 0.6, 'basic', 5); } },
      skill: { name: 'Restless blade', target: 'blast', desc: 'Hits one enemy 3 times for 95% ATK Spectral damage and those beside it 3 times for 45%.', run: (b, s, t) => { for (let i = 0; i < 3; i++) if (t.hp > 0) blast(b, s, t, 0.95, 0.45, 'skill', 7); } },
      ult: { name: 'Nobody told me!', target: 'aoe', desc: 'Hits all enemies 3 times for 135% ATK Spectral damage.', run: (b, s) => { for (let i = 0; i < 3; i++) all(b, s, 1.35, 'ult', 8); } },
      cataclysm: { name: 'Good morning', target: 'aoe', desc: '380% ATK Spectral damage to the enemy with the full meter and 190% to all others.', run(b, s, t) { for (const x of b.foes(s)) one(b, s, x, x === t ? 3.8 : 1.9, 'cataclysm', x === t ? 20 : 10); } },
      passives: [
        { name: 'Light sleeper, for once', desc: 'Her hits fill cataclysm meters 25% faster.', live: () => ({ charge: 0.25 }) },
        { name: 'They never quite leave', desc: 'Her cataclysm skill crits 15% more often and deals 40% more crit damage.', live: () => ({ cataCr: 0.15, cataCd: 0.4 }) }] },
  };
  Object.assign(root.Heroes, past); root.Crowns = { keys: Object.keys(past), trio: ['queri', 'rin', 'steph'] };
})(globalThis);
