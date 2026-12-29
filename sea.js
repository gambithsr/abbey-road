// The seven characters of Aquaria (act 6): Princess Rochen, her personal guard Marlin, the four guards of the king, and King Mantar himself.
// Icons and sprites in sea-art.js, moves in sea-moves.js. They work well together: the skills of everybody raise Rochen's tide, Karkin and Mantar keep them standing while Marlin strikes back.
(function (root) {
  const { one, blast, all, party, buff, bestDps } = root.HeroKit;
  const own = f => (b, me, src, kind, t) => { if (src === me) f(b, me, kind, t); };
  const TIDE = 5, PARRY = 3, VENOM = 6;
  const flood = (b, me, n) => { // the tide rises; at TIDE her next skill is High tide
    me.mem.marks = Math.min(TIDE, (me.mem.marks || 0) + n); b.emit('marks', me, { marks: me.mem.marks });
    if (me.mem.marks >= TIDE && !b.fx(me, 'enhanced')) buff(b, me, 'enhanced', 'High tide', undefined);
  };
  const sting = (b, me, x, stacks) => b.tryDebuff(me, x, 1.5, { k: 'venom', name: 'Venom', kind: 'dot', el: 'fire', dot: 0.42, scaled: true, turns: 3, stacks, maxStacks: VENOM });
  const heals = (b, s, low, rest) => { const w = b.lowest(s); party(b, h => b.heal(h, b.stat(s, 'hp') * (h === w ? low : rest))); };
  const caster = (b, s) => b.people().filter(h => h !== s && b.def(h).lives === 'skill').sort((x, y) => b.stat(y, 'atk') - b.stat(x, 'atk'))[0] || bestDps(b, s);
  const shell = (b, s, part) => party(b, h => buff(b, h, 'shellguard', 'Under his shell', 3, { dr: 0.08, ...(s.passives > 1 ? { dmg: 0.15 } : {}) }, { shield: Math.round(b.stat(s, 'def') * part) }));

  const sea = {
    rochen: { name: 'Rochen', title: 'Princess of Aquaria', type: 'Caster', role: 'dps', lives: 'skill', element: 'ice', maxEnergy: 130, markName: 'Tide', markMax: TIDE,
      stats: { hp: 780, atk: 415, def: 275, spd: 105, cr: 0.25, cd: 0.7 },
      talent: { name: 'The tide comes in', desc: `Every skill of the party raises the Tide by 1, her own too. At ${TIDE} Tide her next skill is enhanced and becomes High tide, and the count starts again.` },
      onStart: (b, me) => flood(b, me, 1),
      onAllyAct(b, me, src, kind) { if (kind !== 'skill' || src.machine) return; if (me.mem.surge) me.mem.surge = false; else flood(b, me, 1); },
      basic: { name: 'Splash', target: 'enemy', desc: '100% ATK Ice damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      enhanced: { name: 'High tide', target: 'aoe', move: 'enhanced', free: true, desc: '520% ATK Ice damage to all enemies. Costs no skill point and uses up the Tide.',
        run(b, s) { s.mem.surge = true; s.mem.marks = 0; b.emit('marks', s, { marks: 0 }); all(b, s, 5.2, 'skill', 25); } },
      skill: { name: 'Wing beat', target: 'blast', desc: '230% ATK Ice damage to one enemy and 115% to those beside it.', run: (b, s, t) => blast(b, s, t, 2.3, 1.15, 'skill', 20) },
      ult: { name: 'The sea stands up', target: 'aoe', desc: '360% ATK Ice damage to all enemies. Raises the Tide by 3.', run(b, s) { all(b, s, 3.6, 'ult', 25); flood(b, s, 3); } },
      passives: [
        { name: 'Never told to sit still', desc: 'Her crit rate rises by 15%. Her attacks ignore 12% of enemy DEF.', stats: { cr: 0.15 }, live: () => ({ defIgnore: 0.12 }) },
        { name: 'And out again', desc: 'After High tide she deals 35% more damage with skills for 2 turns.', onAllyAct: own((b, me, kind) => { if (kind === 'skill' && !me.mem.marks) buff(b, me, 'ebb', 'Ebb', 2, { skillDmg: 0.35 }); }) }] },

    marlin: { name: 'Marlin', title: 'Personal guard of the princess', type: 'Duelist', role: 'dps', lives: 'follow', element: 'wind', maxEnergy: 120, markName: 'Parries', markMax: PARRY, taunt: 6,
      stats: { hp: 860, atk: 400, def: 320, spd: 106, cr: 0.25, cd: 0.7 },
      talent: { name: 'Past me first', desc: `Enemies go for him more often. After an attack by an enemy he strikes back as a follow-up: 170% ATK Wind damage to the attacker and 80% to those beside it. Up to ${PARRY} times between his turns.` },
      left: (b, me, n) => { me.mem.marks = Math.min(PARRY, n); b.emit('marks', me, { marks: me.mem.marks }); },
      onStart: (b, me) => sea.marlin.left(b, me, PARRY), onTurn: (b, me) => sea.marlin.left(b, me, PARRY),
      onAllyHurt(b, me, u, foe) { if (!foe || foe.hp <= 0 || !(me.mem.marks > 0) || !b.canReact(me)) return; sea.marlin.left(b, me, me.mem.marks - 1); b.act(me, sea.marlin.follow, foe, 'follow'); b.gain(me, 8); },
      follow: { name: 'Past me first', target: 'blast', run: (b, s, t) => blast(b, s, t, 1.7, 0.8, 'follow', 10) },
      basic: { name: 'Point', target: 'enemy', desc: '100% ATK Wind damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'On guard', target: 'enemy', desc: '210% ATK Wind damage to one enemy. For 2 turns he takes 20% less damage and his follow-up attacks deal 45% more.', run(b, s, t) { one(b, s, t, 2.1, 'skill', 20); buff(b, s, 'onguard', 'On guard', 2, { dr: 0.2, followDmg: 0.45 }); } },
      ult: { name: 'Seventy knots', target: 'aoe', desc: `400% ATK Wind damage to all enemies. All ${PARRY} parries are ready again.`, run(b, s) { all(b, s, 4, 'ult', 25); sea.marlin.left(b, s, PARRY); } },
      passives: [
        { name: 'Best sword in the sea', desc: 'His crit damage rises by 30%.', stats: { cd: 0.3 } },
        { name: 'Not one scratch', desc: 'Every follow-up attack of his heals the most injured ally for 5% of his max HP and moves him 6% forward in the turn order.', onAllyAct: own((b, me, kind) => { if (kind !== 'follow') return; b.heal(b.lowest(me), b.stat(me, 'hp') * 0.05); b.advance(me, 0.06); }) }] },

    karkin: { name: 'Karkin', title: 'Guard of the east gate', type: 'Shielder', role: 'sustain', element: 'physical', maxEnergy: 110,
      stats: { hp: 860, atk: 320, def: 380, spd: 99, res: 0.15 },
      talent: { name: 'Hard shell', desc: 'His shields also make allies take 8% less damage while they last.' },
      basic: { name: 'Pinch', target: 'enemy', desc: '100% ATK Physical damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Everybody underneath', target: 'team', desc: 'Shields all allies for 100% of his DEF for 3 turns.', run: (b, s) => shell(b, s, 1) },
      wantSkill: b => b.people().some(h => !b.shieldOf(h)),
      ult: { name: 'The gate is shut', target: 'team', desc: 'Shields all allies for 150% of his DEF for 3 turns and removes 1 debuff from each.', run(b, s) { party(b, h => b.cleanse(h)); shell(b, s, 1.5); } },
      passives: [
        { name: 'Sideways is also forward', desc: 'At the start of his turn he heals the most injured ally for 28% of his DEF.', onTurn: (b, me) => b.heal(b.lowest(me), b.stat(me, 'def') * 0.28) },
        { name: 'Out from the shell', desc: 'His shields also make allies deal 15% more damage.' }] },

    volita: { name: 'Volita', title: 'Guard of the south gate', type: 'Hexer', role: 'dps', lives: 'dot', element: 'fire', maxEnergy: 120,
      stats: { hp: 740, atk: 410, def: 260, spd: 107, ehr: 0.2 },
      talent: { name: 'Look, don’t touch', desc: `Her attacks leave Venom for 3 turns, up to ${VENOM} times on one enemy. Each deals 42% ATK Fire damage per turn. Whenever another ally attacks an enemy with Venom, it hurts at once for 30% of that.` },
      onAllyAttack(b, me, src, t) { const f = src !== me && t.hp > 0 && b.fx(t, 'venom'); if (f) b.dotTick(t, f, 0.3); },
      basic: { name: 'Fin flick', target: 'enemy', desc: '80% ATK Fire damage and 1 Venom to one enemy.', run(b, s, t) { one(b, s, t, 0.8, 'basic', 10); sting(b, s, t, 1); } },
      skill: { name: 'Eighteen spines', target: 'blast', desc: '160% ATK Fire damage and 2 Venom to one enemy, 80% and 1 Venom to those beside it.', run(b, s, t) { const l = blast(b, s, t, 1.6, 0.8, 'skill', 20); sting(b, s, t, 2); for (const x of l) sting(b, s, x, 1); } },
      ult: { name: 'Red reef', target: 'aoe', desc: '200% ATK Fire damage and 2 Venom to all enemies. Then all of their Venom hurts at once.', run(b, s) { all(b, s, 2, 'ult', 20); for (const x of b.foes(s)) { sting(b, s, x, 2); const f = b.fx(x, 'venom'); if (f && x.hp > 0) b.dotTick(x, f, 1); } } },
      passives: [
        { name: 'It gets worse before it gets better', desc: 'Her effect hit rate rises by 30%, and she deals 20% more damage.', stats: { ehr: 0.3 }, live: () => ({ dmg: 0.2 }) },
        { name: 'Pretty things', desc: 'Enemies with Venom deal 10% less damage.', onAllyAct: own(b => { for (const x of b.side('enemy')) { const f = b.fx(x, 'venom'); if (f) f.mods = { weaken: 0.1 / f.stacks }; } }) }] },

    murena: { name: 'Murena', title: 'Guard of the west gate', type: 'Amplifier', role: 'amp', element: 'light', maxEnergy: 120,
      stats: { hp: 720, atk: 345, def: 265, spd: 109, ehr: 0.2 },
      talent: { name: 'Live wire', desc: 'Her attacks put enemies under current for 2 turns. They take 14% more damage from everyone.' },
      onAllyAttack(b, me, src, t, kind) { if (src === me) for (const x of kind === 'basic' ? [t] : b.foes(me)) b.tryDebuff(me, x, 1.5, { k: 'current', name: 'Under current', kind: 'debuff', turns: 2, mods: { vuln: 0.14 } }); },
      basic: { name: 'Static', target: 'enemy', desc: '100% ATK Light damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Out of the crevice', target: 'aoe', desc: '70% ATK Light damage to all enemies and 22% less DEF for 3 turns.', run(b, s) { all(b, s, 0.7, 'skill', 10); for (const x of b.foes(s)) b.tryDebuff(s, x, 1.5, { k: 'loosened', name: 'Shorted', kind: 'debuff', turns: 3, mods: { def: -0.22 } }); } },
      wantSkill: (b, s) => b.S.sp >= 1 && b.foes(s).some(x => !b.fx(x, 'loosened')),
      ult: { name: 'Six hundred volts', target: 'aoe', desc: '220% ATK Light damage to all enemies. All allies deal 30% more damage for 2 turns.', run(b, s) { all(b, s, 2.2, 'ult', 20); party(b, h => buff(b, h, 'charged', 'Charged up', 2, { dmg: 0.3 })); } },
      passives: [
        { name: 'Insulated', desc: 'Her effect hit rate rises by 30%.', stats: { ehr: 0.3 } },
        { name: 'It jumps over', desc: 'Whenever another ally uses a skill or a follow-up attack, she gains 4 energy.', onAllyAct(b, me, src, kind) { if (src !== me && !src.machine && ['skill', 'follow'].includes(kind)) b.gain(me, 4); } }] },

    fugu: { name: 'Fugu', title: 'Guard of the north gate', type: 'Amplifier', role: 'amp', element: 'void', maxEnergy: 120,
      stats: { hp: 800, atk: 320, def: 290, spd: 106 },
      talent: { name: 'A deep breath', desc: 'After every 3rd skill of the party, 1 skill point returns.' },
      onAllyAct(b, me, src, kind) { if (kind !== 'skill' || src.machine) return; me.mem.air = (me.mem.air || 0) + 1; if (me.mem.air % 3 === 0) b.spend(-1); },
      basic: { name: 'Bump', target: 'enemy', desc: '100% ATK Void damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Puff up', target: 'ally', notSelf: true, desc: 'One ally deals 20% more damage for 3 turns, and 30% more on top of that with skills.', pick: caster, run: (b, s, t) => buff(b, t, 'puffed', 'Puffed up', 3, { skillDmg: 0.3, dmg: 0.2 }) },
      wantSkill: (b, s) => b.S.sp >= 1 && !b.fx(caster(b, s), 'puffed'),
      ult: { name: 'Please stand back', target: 'aoe', desc: '180% ATK Void damage to all enemies. All allies gain 25% ATK for 3 turns, and 2 skill points return.', run(b, s) { all(b, s, 1.8, 'ult', 20); party(b, h => buff(b, h, 'standback', 'Fresh air', 3, { atk: 0.25 })); b.spend(-2); } },
      passives: [
        { name: 'Bigger than he looks', desc: 'His max HP rises by 20%, and he takes 10% less damage.', stats: { hp: 0.2 }, live: () => ({ dr: 0.1 }) },
        { name: 'Slightly poisonous', desc: 'The ally he puffs up also ignores 12% of enemy DEF and gains 8 energy.', onAllyAct: own((b, me, kind, t) => { if (kind !== 'skill') return; buff(b, t, 'spiky', 'Spiky', 3, { defIgnore: 0.12 }); b.gain(t, 8); }) }] },

    mantar: { name: 'King Mantar', title: 'King of Aquaria', type: 'Healer', role: 'sustain', element: 'spectral', maxEnergy: 120,
      stats: { hp: 1000, atk: 330, def: 310, spd: 101, res: 0.15 },
      talent: { name: 'The long quiet', desc: 'Whenever another ally uses a skill or a follow-up attack, he heals the most injured ally for 5% of his max HP.' },
      onAllyAct(b, me, src, kind) { if (src !== me && !src.machine && ['skill', 'follow'].includes(kind)) b.heal(b.lowest(me), b.stat(me, 'hp') * 0.05); },
      basic: { name: 'Slow wave', target: 'enemy', desc: '100% ATK Spectral damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Shade of the wings', target: 'team', desc: 'Heals the most injured ally for 24% of his max HP and all others for 14%. All allies gain 15% ATK for 3 turns.', run(b, s) { heals(b, s, 0.24, 0.14); party(b, h => buff(b, h, 'wingshade', 'Under his wings', 3, { atk: 0.15 })); } },
      wantSkill: (b, s) => b.S.sp >= 2 && !b.fx(s, 'wingshade') || b.people().some(h => h.hp < b.stat(h, 'hp') * 0.6),
      ult: { name: 'What the deep remembers', target: 'team', desc: 'Heals all allies for 32% of his max HP and removes 1 debuff from each. Their crit damage rises by 35% for 3 turns.', run: (b, s) => party(b, h => { b.cleanse(h); b.heal(h, b.stat(s, 'hp') * 0.32); buff(b, h, 'deepsong', 'Song of the deep', 3, { cd: 0.35 }); }) },
      passives: [
        { name: 'A crown under pressure', desc: 'All allies take 8% less damage while he stands.', onStart: (b, me) => sea.mantar.passives[0].watch(b), onTurn: (b, me) => sea.mantar.passives[0].watch(b), watch: b => party(b, h => buff(b, h, 'pressure', 'Calm water', 2, { dr: 0.08 })) },
        { name: 'The whole court', desc: 'With 3 or more people of Aquaria in the party, all allies deal 15% more damage.', onStart: (b, me) => sea.mantar.passives[1].court(b), onTurn: (b, me) => sea.mantar.passives[1].court(b), court(b) { if (b.people().filter(h => sea[h.key]).length > 2) party(b, h => buff(b, h, 'court', 'The whole court', 2, { dmg: 0.15 })); } }] },
  };
  Object.assign(root.Heroes, sea); root.Sea = { keys: Object.keys(sea), guards: ['karkin', 'volita', 'murena', 'fugu'] };
})(globalThis);
