// The eight characters of the Trickstar guild, with all three passives. They are built like the ones in thal.js and meant
// to be a little stronger still. Their drawings are in trick-art.js and trick-moves.js.
// The four damage dealers are of the type "cataclysm": they have a fourth attack, `cataclysm`, which costs nothing. The engine
// gives every enemy a cataclysm meter while one of them is in the party, fills it with every hit and launches the attack once it is full.
(function (root) {
  const { one, blast, all, party, buff, bestDps, ampSkill, hurtTeam } = root.HeroKit;
  const own = f => (b, me, src, kind, t) => { if (src === me) f(b, me, kind, t); };
  const times = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const flurry = (b, s, t, n, mult, kind, tough) => times(n, () => one(b, s, t, mult, kind, tough / n));                                                      // n hits on one enemy
  const bounce = (b, s, n, mult, kind, tough) => times(n, () => { const l = b.foes(s); if (l.length) one(b, s, l[b.rand() * l.length | 0], mult, kind, tough); }); // n hits on random enemies
  const basic = (name, el, n, pc) => ({ name, target: 'enemy', desc: `Hits one enemy ${n} times for ${pc}% ATK ${el} damage.`, run: (b, s, t) => flurry(b, s, t, n, pc / 100, 'basic', 10) });
  const plain = (name, el) => ({ name, target: 'enemy', desc: `100% ATK ${el} damage to one enemy.`, run: (b, s, t) => one(b, s, t, 1, 'basic', 10) });
  const burn = (b, me, x) => b.tryDebuff(me, x, 1.2, { k: 'burn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.5, scaled: true, turns: 2 });

  const trick = {
    // ---------- cataclysm ----------
    alice: { name: 'Alice', title: 'Trickstar Guild, Girl of the Looking Glass', type: 'Cataclysm', role: 'dps', element: 'void', maxEnergy: 120,
      stats: { hp: 690, atk: 398, def: 250, spd: 111, cr: 0.25, cd: 0.65 },
      talent: { name: 'Curiouser and curiouser', desc: 'Each of her attacks adds 1 Curiosity, up to 5. Each gives 5% more damage for the rest of the battle.' },
      onAllyAttack(b, me, src) { if (src === me && (b.fx(me, 'curious')?.stacks || 0) < 5) buff(b, me, 'curious', 'Curiosity', undefined, { dmg: 0.05 }, { stacks: 1, maxStacks: 5 }); },
      basic: basic('Snicker-snack', 'Void', 2, 55),
      skill: { name: 'Pack of cards', target: 'enemy', desc: 'Hits one enemy 4 times for 60% ATK Void damage.', run: (b, s, t) => flurry(b, s, t, 4, 0.6, 'skill', 20) },
      ult: { name: 'Off with their heads!', target: 'enemy', desc: 'Hits one enemy 6 times for 70% ATK Void damage.', run: (b, s, t) => flurry(b, s, t, 6, 0.7, 'ult', 30) },
      cataclysm: { name: 'Down the rabbit hole', target: 'aoe', desc: '210% ATK Void damage to the enemy with the full meter and 110% to all others.', run(b, s, t) { for (const x of b.foes(s)) one(b, s, x, x === t ? 2.1 : 1.1, 'cataclysm', x === t ? 20 : 10); } },
      passives: [
        { name: 'Drink me', desc: 'Her crit rate rises by 12% and her speed by 5%.', stats: { cr: 0.12, spd: 0.05 } },
        { name: 'Through the looking glass', desc: 'After her cataclysm skill her next turn comes 25% sooner.', onAllyAct: own((b, me, kind) => { if (kind === 'cataclysm') { if (b.S.turn === me.id) me.mem.rush = true; else b.advance(me, 0.25); } }), onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.25); } } }] },

    domino: { name: 'Domino', title: 'Trickstar Guild, First of the Row', type: 'Cataclysm', role: 'dps', element: 'ice', maxEnergy: 130,
      stats: { hp: 770, atk: 402, def: 270, spd: 104, cr: 0.2, cd: 0.65 },
      talent: { name: 'One push is enough', desc: 'When an enemy is broken or defeated by any ally, the cataclysm meters of all enemies fill by 20%.' },
      push(b, me) { for (const x of b.foes(me)) b.charge(x, 20); },
      onBreak(b, me) { trick.domino.push(b, me); }, onAnyKill(b, me) { trick.domino.push(b, me); },
      basic: basic('Tip over', 'Ice', 2, 55),
      skill: { name: 'Falling row', target: 'blast', desc: 'Hits one enemy 2 times for 102% ATK Ice damage and those beside it 2 times for 48%.', run: (b, s, t) => times(2, () => { if (t.hp > 0) blast(b, s, t, 1.02, 0.48, 'skill', 10); }) },
      ult: { name: 'The grand topple', target: 'aoe', desc: 'Hits all enemies 3 times for 88% ATK Ice damage.', run: (b, s) => times(3, () => all(b, s, 0.88, 'ult', 7)) },
      cataclysm: { name: 'Everything falls', target: 'aoe', desc: '130% ATK Ice damage to all enemies. Slows them by 10% for 2 turns.',
        run(b, s) { all(b, s, 1.3, 'cataclysm', 10); for (const x of b.foes(s)) b.tryDebuff(s, x, 1.2, { k: 'rime', name: 'Rime', kind: 'debuff', turns: 2, mods: { spd: -0.1 } }); } },
      passives: [
        { name: 'Steady hands', desc: 'His ATK rises by 14%.', stats: { atk: 0.14 } },
        { name: 'No tile left standing', desc: 'He deals 20% more damage to slowed or frozen enemies.', dmgVs: (b, me, u) => u.fx.some(f => f.k === 'freeze' || f.mods?.spd < 0) ? 0.2 : 0 }] },

    harlo: { name: 'Harlo', title: 'Trickstar Guild, Torch Juggler', type: 'Cataclysm', role: 'dps', element: 'fire', maxEnergy: 120,
      stats: { hp: 710, atk: 392, def: 255, spd: 107, cr: 0.2, cd: 0.6 },
      talent: { name: 'One more in the air', desc: 'After another ally’s attack he throws a torch as a follow-up for 42% ATK. Up to 3 torches between his turns.' },
      torches: me => me.passives >= 2 ? 4 : 3,
      onTurn(b, me) { me.mem.thrown = 0; },
      onAllyAttack(b, me, src, t, kind) {
        if (src === me || kind === 'follow' || kind === 'cataclysm' || (me.mem.thrown || 0) >= trick.harlo.torches(me) || !b.canReact(me)) return;
        const foe = t.hp > 0 ? t : b.foes(me)[0]; if (!foe) return; me.mem.thrown = (me.mem.thrown || 0) + 1; b.act(me, trick.harlo.follow, foe, 'follow'); b.gain(me, 3);
      },
      follow: { name: 'One more in the air', target: 'enemy', run: (b, s, t) => one(b, s, t, 0.42, 'follow', 5) },
      basic: basic('Quick toss', 'Fire', 2, 55),
      skill: { name: 'Five at once', target: 'aoe', desc: 'Throws 5 torches at random enemies for 44% ATK Fire damage each.', run: (b, s) => bounce(b, s, 5, 0.44, 'skill', 5) },
      ult: { name: 'Grand finale', target: 'aoe', desc: 'Throws 9 torches at random enemies for 43% ATK Fire damage each.', run: (b, s) => bounce(b, s, 9, 0.43, 'ult', 5) },
      cataclysm: { name: 'The one he dropped', target: 'blast', desc: '170% ATK Fire damage to the enemy with the full meter and 90% to those beside it. All of them Burn for 2 turns.',
        run(b, s, t) { const adj = blast(b, s, t, 1.7, 0.9, 'cataclysm', 20); for (const x of [t, ...adj]) if (x.hp > 0) burn(b, s, x); } },
      passives: [
        { name: 'Playing with fire', desc: 'He deals 18% more damage to Burning enemies.', dmgVs: (b, me, u) => u.fx.some(f => f.el === 'fire' && f.kind === 'dot') ? 0.18 : 0 },
        { name: 'Encore', desc: 'He can throw 1 more torch between his turns. Defeating an enemy gives him 10 more energy.', onKill: (b, me) => b.gain(me, 10) }] },

    grin: { name: 'Grin', title: 'Trickstar Guild, the Vanishing Cat', type: 'Cataclysm', role: 'dps', element: 'wind', maxEnergy: 110,
      stats: { hp: 660, atk: 385, def: 235, spd: 116, cr: 0.25, cd: 0.6 },
      talent: { name: 'Never where you look', desc: 'After his skill he strikes the same enemy again from behind as a follow-up: 2 hits of 40% ATK.' },
      onAllyAttack(b, me, src, t, kind) { if (src !== me || kind !== 'skill' || !b.canReact(me)) return; const foe = t.hp > 0 ? t : b.foes(me)[0]; if (foe) b.act(me, trick.grin.follow, foe, 'follow'); },
      follow: { name: 'Never where you look', target: 'enemy', run: (b, s, t) => flurry(b, s, t, 2, 0.4, 'follow', 5) },
      basic: basic('Cat scratch', 'Wind', 2, 55),
      skill: { name: 'Three quick claws', target: 'enemy', desc: 'Hits one enemy 3 times for 60% ATK Wind damage.', run: (b, s, t) => flurry(b, s, t, 3, 0.6, 'skill', 15) },
      ult: { name: 'Only the smile remains', target: 'enemy', desc: 'Hits one enemy 5 times for 62% ATK Wind damage. His next turn comes 40% sooner.', run(b, s, t) { flurry(b, s, t, 5, 0.62, 'ult', 25); if (b.S.turn !== s.id) b.advance(s, 0.4); else s.mem.rush = true; } },
      onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.4); } },
      cataclysm: { name: 'Nine lives, nine cuts', target: 'enemy', desc: 'Hits the enemy with the full meter 9 times for 22% ATK Wind damage. Returns 1 skill point.', run(b, s, t) { flurry(b, s, t, 9, 0.22, 'cataclysm', 18); b.spend(-1); } },
      passives: [
        { name: 'Soft paws', desc: 'His crit damage rises by 25%. He takes 12% less damage.', stats: { cd: 0.25 }, live: () => ({ dr: 0.12 }) },
        { name: 'Not all there', desc: 'His cataclysm skill and follow-ups deal 25% more damage.', dmgVs: (b, me, u, o) => o.kind === 'cataclysm' || o.kind === 'follow' ? 0.25 : 0 }] },

    // ---------- amplifiers ----------
    barnaby: { name: 'Barnaby', title: 'Trickstar Guild, Master of the Ring', type: 'Amplifier', role: 'amp', element: 'physical', maxEnergy: 120,
      stats: { hp: 740, atk: 322, def: 280, spd: 107 },
      talent: { name: 'Step right up!', desc: 'All allies fill cataclysm meters 25% faster and gain 8% ATK.' },
      onTurn(b, me) { trick.barnaby.call(b); }, onStart(b) { trick.barnaby.call(b); },
      call: b => party(b, h => { if (!b.fx(h, 'crowd')) buff(b, h, 'crowd', 'Step right up', undefined, { atk: 0.08, charge: 0.25 }); }),
      basic: plain('Crack of the whip', 'Physical'),
      skill: { name: 'Centre stage', target: 'ally', desc: 'One ally deals 46% more damage and gains 12% crit rate for 3 turns.', pick: bestDps, run: (b, s, t) => buff(b, t, 'stage', 'Centre stage', 3, { dmg: 0.46, cr: 0.12 }) },
      wantSkill: (b, s) => b.S.sp >= 2 && !b.fx(bestDps(b, s), 'stage'),
      ult: { name: 'The greatest show', target: 'team', desc: 'All allies gain 38% ATK and 25% crit damage for 2 turns. Fills the cataclysm meters of all enemies by 30%.',
        run(b, s) { party(b, h => buff(b, h, 'show', 'The greatest show', 2, { atk: 0.38, cd: 0.25 })); for (const x of b.foes(s)) b.charge(x, 30); } },
      passives: [
        { name: 'Full house', desc: 'All allies start the battle with 15 more energy.', onStart: b => party(b, h => b.gain(h, 15)) },
        { name: 'Thunderous applause', desc: 'When another ally uses an ultimate or a cataclysm skill, all allies deal 6% more damage for 2 turns, up to 3 times.', onAllyAct(b, me, src, kind) { if (src !== me && (kind === 'ult' || kind === 'cataclysm')) party(b, h => buff(b, h, 'applause', 'Applause', 2, { dmg: 0.06 }, { stacks: 1, maxStacks: 3 })); } }] },

    marion: { name: 'Marion', title: 'Trickstar Guild, Puppeteer', type: 'Amplifier', role: 'amp', element: 'spectral', maxEnergy: 120,
      stats: { hp: 700, atk: 330, def: 260, spd: 109, ehr: 0.3 },
      talent: { name: 'Tangled strings', desc: 'Her attacks tangle enemies for 2 turns. Tangled enemies take 10% more damage from everyone.' },
      onAllyAttack(b, me, src, t, kind) { if (src !== me) return; for (const x of kind === 'ult' ? b.foes(me) : [t]) b.tryDebuff(me, x, 1.2, { k: 'tangled', name: 'Tangled', kind: 'debuff', turns: 2, mods: { vuln: 0.1 } }); },
      basic: plain('Pulled thread', 'Spectral'),
      skill: { name: 'Pull the strings', target: 'ally', notSelf: true, desc: 'Moves another ally 75% forward in the turn order. They deal 38% more damage for 2 turns.', pick: bestDps, run(b, s, t) { buff(b, t, 'strings', 'On her strings', 2, { dmg: 0.38 }); b.advance(t, 0.75); } }, wantSkill: ampSkill,
      ult: { name: 'Puppet theatre', target: 'aoe', desc: 'All enemies take 24% more damage from everyone for 2 turns. Then deals 150% ATK Spectral damage to them.',
        run(b, s) { for (const x of b.foes(s)) { b.tryDebuff(s, x, 1.2, { k: 'puppet', name: 'Puppet', kind: 'debuff', turns: 2, mods: { vuln: 0.24 } }); one(b, s, x, 1.5, 'ult', 20); } } },
      passives: [
        { name: 'Nimble fingers', desc: 'Her speed rises by 8%.', stats: { spd: 0.08 } },
        { name: 'The puppets breathe', desc: 'Every second skill she uses returns 1 skill point. The ally on her strings gains 8 energy.', onAllyAct: own((b, me, kind, t) => { if (kind !== 'skill') return; b.gain(t, 8); me.mem.pulls = (me.mem.pulls || 0) + 1; if (me.mem.pulls % 2 === 0) b.spend(-1); }) }] },

    // ---------- sustain ----------
    theo: { name: 'Theo', title: 'Trickstar Guild, the Tea Party Host', type: 'Healer', role: 'sustain', element: 'fire', maxEnergy: 110,
      stats: { hp: 910, atk: 300, def: 300, spd: 103, res: 0.1 },
      talent: { name: 'Always teatime', desc: 'When any ally uses an ultimate or a cataclysm skill, the most injured ally is healed for 9% of his max HP.' },
      onAllyAct(b, me, src, kind) { if (kind === 'ult' || kind === 'cataclysm') b.heal(b.lowest(me), b.stat(me, 'hp') * 0.09); },
      basic: plain('Hot splash', 'Fire'),
      skill: { name: 'Tea for everyone', target: 'team', desc: 'Heals the most injured ally for 28% of his max HP and all others for 14%.', run(b, s) { const w = b.lowest(s); party(b, h => b.heal(h, b.stat(s, 'hp') * (h === w ? 0.28 : 0.14))); } }, wantSkill: hurtTeam(0.7),
      ult: { name: 'A very merry unbirthday', target: 'team', desc: 'Heals all allies for 27% of his max HP, removes 1 debuff from each and gives them 24% ATK for 2 turns.',
        run: (b, s) => party(b, h => { b.heal(h, b.stat(s, 'hp') * 0.27); b.cleanse(h); buff(b, h, 'unbirthday', 'Unbirthday', 2, { atk: 0.24 }); }) }, wantUlt: hurtTeam(0.85),
      passives: [
        { name: 'One lump or two?', desc: 'His skill also gives all allies 6 energy.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') party(b, h => b.gain(h, 6)); }) },
        { name: 'Change places!', desc: 'After his ultimate, all allies are 10% faster and take 10% less damage for 2 turns.', onAllyAct: own((b, me, kind) => { if (kind === 'ult') party(b, h => buff(b, h, 'places', 'Change places', 2, { spd: 0.1, dr: 0.1 })); }) }] },

    mabel: { name: 'Mabel', title: 'Trickstar Guild, Mirror Magician', type: 'Shielder', role: 'sustain', element: 'light', maxEnergy: 115,
      stats: { hp: 840, atk: 325, def: 355, spd: 103, res: 0.15 },
      talent: { name: 'Doves up her sleeve', desc: 'When a shielded ally is attacked, a dove strikes back as a follow-up for 60% ATK. Up to 2 doves between her turns.' },
      onTurn(b, me) { me.mem.doves = 0; },
      onAllyHurt(b, me, u, foe) { if (!foe || foe.hp <= 0 || !b.shieldOf(u) || (me.mem.doves || 0) >= 2 || !b.canReact(me)) return; me.mem.doves = (me.mem.doves || 0) + 1; b.act(me, trick.mabel.follow, foe, 'follow'); b.gain(me, 5); },
      follow: { name: 'Doves up her sleeve', target: 'enemy', run: (b, s, t) => one(b, s, t, 0.6, 'follow', 5) },
      veil: (b, s, part, more) => party(b, h => buff(b, h, 'mirror', 'Mirror veil', 2, more, { shield: Math.round(b.stat(s, 'def') * part) })),
      basic: plain('Shard of light', 'Light'),
      skill: { name: 'Hall of mirrors', target: 'team', desc: 'Shields all allies for 80% of her DEF for 2 turns.', run: (b, s) => trick.mabel.veil(b, s, 0.8) }, wantSkill: b => b.people().some(h => !b.shieldOf(h)),
      ult: { name: 'The vanishing act', target: 'team', desc: 'Shields all allies for 125% of her DEF for 2 turns. While the shield holds they take 15% less damage.', run: (b, s) => trick.mabel.veil(b, s, 1.25, { dr: 0.15 }) },
      passives: [
        { name: 'Sleight of hand', desc: 'Her skill also removes 1 debuff from every ally.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') party(b, h => b.cleanse(h)); }) },
        { name: 'Nothing but reflections', desc: 'Each dove also heals the most injured ally for 7% of her max HP.', onAllyAct: own((b, me, kind) => { if (kind === 'follow') b.heal(b.lowest(me), b.stat(me, 'hp') * 0.07); }) }] },
  };
  Object.assign(root.Heroes, trick); root.Trick = { keys: Object.keys(trick) };
})(globalThis);
