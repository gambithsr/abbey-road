// The 16 playable characters. type is the class on gambit's cards; role is dps, amp or sustain.
// Abilities and stats are first drafts; stats are for level 40 and shrink with level.
(function (root) {
  const one = (b, s, t, mult, kind, tough, more) => b.hit(s, t, { mult, kind, tough, ...more });
  const blast = (b, s, t, mult, side, kind, tough, more) => { const adj = b.adjacent(t); one(b, s, t, mult, kind, tough, more); adj.forEach(x => one(b, s, x, side, kind, tough / 2, more)); return adj; };
  const all = (b, s, mult, kind, tough, more) => b.foes(s).forEach(x => one(b, s, x, mult, kind, tough, more));
  const party = (b, f) => b.side('hero').forEach(f);
  const buff = (b, t, k, name, turns, mods, more) => b.addFx(t, { k, name, kind: 'buff', turns, mods, ...more });
  const basic = (name, el, more) => ({ name, target: 'enemy', desc: `100% ATK ${el} damage to one enemy.` + (more?.desc || ''), run(b, s, t) { one(b, s, t, 1, 'basic', 10); more?.run?.(b, s, t); } });
  const bestDps = (b, s) => { const o = b.people().filter(h => h !== s), d = o.filter(h => b.def(h).role === 'dps'); return (d.length ? d : o).sort((x, y) => b.av(y) - b.av(x))[0] || s; };
  const ampSkill = (b, s) => b.S.sp >= 2;
  const hurtTeam = (part) => (b) => b.people().some(h => h.hp < b.stat(h, 'hp') * part);
  const mark = (b, me, n) => { const d = b.def(me); me.mem.marks = (me.mem.marks || 0) + n; b.emit('marks', me, { marks: me.mem.marks }); };

  const heroes = {
    // ---------- damage ----------
    alta: { name: 'Alta', title: 'Physical Striker', type: 'Striker', role: 'dps', element: 'physical', maxEnergy: 110,
      stats: { hp: 640, atk: 375, def: 230, spd: 109, cr: 0.25, cd: 0.6 },
      talent: { name: 'Rising tempo', desc: 'Each of her attacks adds 1 Tempo, up to 5. Each gives 7% more damage for the rest of the battle.' },
      onAllyAttack(b, me, src) { if (src === me && (b.fx(me, 'tempo')?.stacks || 0) < 5) b.addFx(me, { k: 'tempo', name: 'Tempo', kind: 'buff', stacks: 1, maxStacks: 5, mods: { dmg: 0.07 } }); },
      basic: basic('Star palm', 'Physical'),
      skill: { name: 'Comet kick', target: 'enemy', desc: '210% ATK Physical damage to one enemy.', run: (b, s, t) => one(b, s, t, 2.1, 'skill', 20) },
      ult: { name: 'Zenith break', target: 'enemy', desc: '400% ATK Physical damage to one enemy, then she moves 25% forward in the turn order.', run(b, s, t) { one(b, s, t, 4, 'ult', 30); if (b.S.turn !== s.id) b.advance(s, 0.25); else s.mem.rush = true; } },
      onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.25); } } },

    callem: { name: 'Callem', title: 'Callem Baridsoir, Ice Buster', type: 'Buster', role: 'dps', element: 'ice', maxEnergy: 130,
      stats: { hp: 760, atk: 400, def: 280, spd: 95, cr: 0.15, cd: 0.7 },
      talent: { name: 'Permafrost', desc: 'Deals 25% more damage to enemies that are slowed or frozen.' },
      dmgVs: (b, s, u) => u.fx.some(f => f.k === 'rime' || f.k === 'freeze') ? 0.25 : 0,
      basic: basic('Frozen edge', 'Ice'),
      skill: { name: 'Glacier cleave', target: 'blast', desc: '175% ATK Ice damage to one enemy and 80% to those beside it. Slows the main target by 12% for 2 turns.',
        run(b, s, t) { blast(b, s, t, 1.75, 0.8, 'skill', 20); b.tryDebuff(s, t, 1, { k: 'rime', name: 'Rime', kind: 'debuff', turns: 2, mods: { spd: -0.12 } }); } },
      ult: { name: 'Crown of winter', target: 'blast', desc: '330% ATK Ice damage to one enemy and 150% to those beside it. 70% base chance to freeze the main target.',
        run(b, s, t) { blast(b, s, t, 3.3, 1.5, 'ult', 30); b.tryDebuff(s, t, 0.7, { k: 'freeze', name: 'Freeze', kind: 'cc', skip: true, turns: 1, el: 'ice', scaled: true, dot: 0.5 }); } } },

    fein: { name: 'Fein', title: 'Emberlord of the Scarlet Vanguard', type: 'Buster', role: 'dps', element: 'fire', maxEnergy: 120,
      stats: { hp: 720, atk: 390, def: 260, spd: 101, cr: 0.2, cd: 0.6 },
      talent: { name: 'Scarlet vanguard', desc: 'Deals 20% more damage to burning enemies.' },
      dmgVs: (b, s, u) => u.fx.some(f => f.el === 'fire' && f.kind === 'dot') ? 0.2 : 0,
      basic: basic('Ember cut', 'Fire'),
      skill: { name: 'Pyre sweep', target: 'blast', desc: '180% ATK Fire damage to one enemy and 80% to those beside it. The main target Burns for 2 turns.',
        run(b, s, t) { blast(b, s, t, 1.8, 0.8, 'skill', 20); b.tryDebuff(s, t, 1.2, { k: 'burn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.5, scaled: true, turns: 2 }); } },
      ult: { name: 'Emberlord’s verdict', target: 'blast', desc: '320% ATK Fire damage to one enemy and 140% to those beside it. Every Burn on them flares at once.',
        run(b, s, t) { const adj = blast(b, s, t, 3.2, 1.4, 'ult', 30); for (const x of [t, ...adj]) for (const f of [...x.fx]) if (x.hp > 0 && f.kind === 'dot' && f.el === 'fire') b.dotTick(x, f, 0.9); } } },

    felis: { name: 'Felis', title: '5th of the 8 Generals', type: 'Striker', role: 'dps', element: 'wind', maxEnergy: 120,
      stats: { hp: 740, atk: 380, def: 270, spd: 103, cr: 0.2, cd: 0.6 },
      talent: { name: 'General’s gale', desc: 'His skill and ultimate leave Wind Shear, up to 5 stacks. He deals 6% more damage per stack.' },
      dmgVs: (b, s, u) => 0.06 * u.fx.filter(f => f.kind === 'dot' && f.el === 'wind').reduce((n, f) => n + (f.stacks || 1), 0),
      shear: (b, s, t, stacks) => b.tryDebuff(s, t, 1.2, { k: 'gale', name: 'Wind Shear', kind: 'dot', el: 'wind', dot: 0.18, scaled: true, turns: 3, stacks, maxStacks: 5 }),
      basic: basic('Spear thrust', 'Wind'),
      skill: { name: 'Piercing squall', target: 'enemy', desc: '190% ATK Wind damage to one enemy and 2 Wind Shear for 3 turns.', run(b, s, t) { one(b, s, t, 1.9, 'skill', 20); heroes.felis.shear(b, s, t, 2); } },
      ult: { name: 'Eightfold tempest', target: 'enemy', desc: '350% ATK Wind damage to one enemy and 3 Wind Shear for 3 turns.', run(b, s, t) { heroes.felis.shear(b, s, t, 3); one(b, s, t, 3.5, 'ult', 30); } } },

    lao: { name: 'Lao', title: '2nd of the 8 Generals', type: 'Buster', role: 'dps', element: 'physical', maxEnergy: 110,
      stats: { hp: 700, atk: 330, def: 250, spd: 104, be: 0.6, superBreak: 0.8 },
      talent: { name: 'Chain reaction', desc: 'Specialises in breaks. Hitting a broken enemy also deals super break damage based on toughness and Break Effect.' },
      basic: basic('Chain lash', 'Physical'),
      skill: { name: 'Golden snare', target: 'blast', desc: '140% ATK Physical damage to one enemy and 70% to those beside it, with extra toughness damage. Pushes the main target back 10%.',
        run(b, s, t) { blast(b, s, t, 1.4, 0.7, 'skill', 30); if (t.hp > 0) b.delay(t, 0.1); } },
      ult: { name: 'Shackled sun', target: 'blast', desc: '240% ATK Physical damage to one enemy and 120% to those beside it. Wears down toughness even without a Physical weakness.',
        run: (b, s, t) => blast(b, s, t, 2.4, 1.2, 'ult', 40, { force: true }) } },

    liliana: { name: 'Liliana', title: 'Spectral Caster', type: 'Caster', role: 'dps', element: 'spectral', maxEnergy: 120,
      stats: { hp: 650, atk: 365, def: 230, spd: 102, cr: 0.2, cd: 0.5 },
      talent: { name: 'Wandering spirits', desc: 'After her skill or ultimate, spirits heal the most injured ally for 35% of her ATK.' },
      onAllyAct(b, me, src, kind) { if (src === me && kind !== 'basic') b.heal(b.lowest(me), b.stat(me, 'atk') * 0.35); },
      basic: basic('Spirit spark', 'Spectral'),
      skill: { name: 'Lantern parade', target: 'aoe', desc: '95% ATK Spectral damage to all enemies.', run: (b, s) => all(b, s, 0.95, 'skill', 10) },
      ult: { name: 'Festival of souls', target: 'aoe', desc: '200% ATK Spectral damage to all enemies.', run: (b, s) => all(b, s, 2, 'ult', 20) } },

    vanessa: { name: 'Vanessa', title: 'Guild Master, Spectral Striker', type: 'Striker', role: 'dps', element: 'spectral', maxEnergy: 120,
      stats: { hp: 660, atk: 385, def: 230, spd: 107, cr: 0.25, cd: 0.7 },
      talent: { name: 'Final contract', desc: 'Defeating an enemy lets her act again at once, up to once per turn.' },
      onKill(b, me) { if (!me.mem.again) { me.mem.again = true; me.mem.extra = true; if (b.S.turn !== me.id) { me.mem.extra = false; b.advance(me, 1); } } },
      onTurnEnd(b, me) { if (me.mem.extra) { me.mem.extra = false; b.advance(me, 1); } else me.mem.again = false; },
      basic: basic('Thorn slash', 'Spectral'),
      skill: { name: 'Severing thorn', target: 'enemy', desc: '200% ATK Spectral damage to one enemy, 30% more if it is below half HP.', run: (b, s, t) => one(b, s, t, 2, 'skill', 20, { dmg: t.hp < b.stat(t, 'hp') / 2 ? 0.3 : 0 }) },
      ult: { name: 'Guild Master’s decree', target: 'enemy', desc: '390% ATK Spectral damage to one enemy, 30% more if it is below half HP.', run: (b, s, t) => one(b, s, t, 3.9, 'ult', 30, { dmg: t.hp < b.stat(t, 'hp') / 2 ? 0.3 : 0 }) } },

    vartyes: { name: 'Vartyes', title: 'Shadow Joker, 4th of the 8 Generals', type: 'Striker', role: 'dps', element: 'void', maxEnergy: 110,
      stats: { hp: 630, atk: 360, def: 220, spd: 110, cr: 0.3, cd: 0.6 }, markName: 'Cards', markMax: 3,
      talent: { name: 'Ace up the sleeve', desc: 'Draws a Card when an ally attacks or he uses his skill. At 3 Cards he throws them as a follow-up for 110% ATK.' },
      onAllyAttack(b, me, src, t, kind) {
        if (kind === 'follow' || (src === me && kind === 'basic')) return;
        mark(b, me, kind === 'ult' && src === me ? 2 : 1);
        const foe = t.hp > 0 ? t : b.foes(me)[0];
        if (me.mem.marks < 3 || !foe || !b.canReact(me)) return;
        me.mem.marks -= 3; b.act(me, heroes.vartyes.follow, foe, 'follow'); b.gain(me, 10);
      },
      follow: { name: 'Ace up the sleeve', target: 'enemy', run: (b, s, t) => one(b, s, t, 1.1, 'follow', 10) },
      basic: basic('Card flick', 'Void'),
      skill: { name: 'Void shuffle', target: 'enemy', desc: '205% ATK Void damage to one enemy.', run: (b, s, t) => one(b, s, t, 2.05, 'skill', 20) },
      ult: { name: 'Last laugh', target: 'aoe', desc: 'Throws 6 cards at random enemies for 75% ATK Void damage each. Draws 2 Cards.',
        run(b, s) { for (let i = 0; i < 6; i++) { const f = b.foes(s); if (f.length) one(b, s, f[b.rand() * f.length | 0], 0.75, 'ult', 10); } } } },

    // ---------- amplifiers ----------
    lucia: { name: 'Lucia', title: 'Trickstar Guild, Spectral Amplifier', type: 'Amplifier', role: 'amp', element: 'spectral', maxEnergy: 120,
      stats: { hp: 680, atk: 300, def: 260, spd: 107 },
      talent: { name: 'Another card trick', desc: 'Every second ultimate used by the party returns 1 skill point.' },
      onAllyAct(b, me, src, kind) { if (kind === 'ult' && (me.mem.trick = !me.mem.trick) === false) b.spend(-1); },
      basic: basic('Card toss', 'Spectral'),
      skill: { name: 'Quick shuffle', target: 'ally', notSelf: true, desc: 'Moves another ally 50% forward in the turn order. They deal 35% more damage for 2 turns.', pick: bestDps,
        run(b, s, t) { buff(b, t, 'shuffle', 'Quick shuffle', 2, { dmg: 0.35 }); b.advance(t, 0.5); } }, wantSkill: ampSkill,
      ult: { name: 'Grand illusion', target: 'team', desc: 'All allies gain 35% ATK and 30% crit damage for 2 turns.', run: (b) => party(b, h => buff(b, h, 'illusion', 'Grand illusion', 2, { atk: 0.35, cd: 0.3 })) } },

    tinkerly: { name: 'Tinkerly', title: 'Blacksmith Prodigy', type: 'Amplifier', role: 'amp', element: 'ice', maxEnergy: 120,
      stats: { hp: 720, atk: 290, def: 290, spd: 103, be: 0.4 },
      talent: { name: 'Strike while cold', desc: 'When an enemy is broken, every ally gains 6 energy.' },
      onBreak: (b) => party(b, h => b.gain(h, 6)),
      basic: basic('Hammer tap', 'Ice'),
      skill: { name: 'Temper', target: 'ally', desc: 'Sharpens one ally’s weapon: 45% more ATK and 30% more Break Effect for 3 turns.', pick: bestDps, run: (b, s, t) => buff(b, t, 'temper', 'Tempered', 3, { atk: 0.45, be: 0.3 }) },
      wantSkill: (b, s) => b.S.sp >= 2 && !b.fx(bestDps(b, s), 'temper'),
      ult: { name: 'Eternal forge', target: 'team', desc: 'All allies deal 30% more damage and gain 25% DEF for 2 turns.', run: (b) => party(b, h => buff(b, h, 'forge', 'Eternal forge', 2, { dmg: 0.3, def: 0.25 })) } },

    fix: { name: 'Fix', title: '3rd of the 8 Generals', type: 'Amplifier', role: 'amp', element: 'fire', maxEnergy: 120,
      stats: { hp: 660, atk: 320, def: 240, spd: 106 },
      talent: { name: 'Phoenix ember', desc: 'Her basic attack also makes the target Burn for 2 turns.' },
      basic: basic('Palm flame', 'Fire', { desc: ' The target Burns for 2 turns.', run: (b, s, t) => b.tryDebuff(s, t, 1, { k: 'palmburn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.4, scaled: true, turns: 2 }) }),
      skill: { name: 'Kindle', target: 'ally', desc: 'One ally gains 20% crit rate, 40% crit damage and 10 energy for 2 turns.', pick: bestDps, run(b, s, t) { buff(b, t, 'kindle', 'Kindled', 2, { cr: 0.2, cd: 0.4 }); b.gain(t, 10); } }, wantSkill: ampSkill,
      ult: { name: 'Phoenix dance', target: 'aoe', desc: '110% ATK Fire damage to all enemies. They take 25% more damage for 2 turns.',
        run(b, s) { for (const x of b.foes(s)) { b.tryDebuff(s, x, 1.2, { k: 'scorch', name: 'Scorched', kind: 'debuff', turns: 2, mods: { vuln: 0.25 } }); one(b, s, x, 1.1, 'ult', 20); } } } },

    voditta: { name: 'Voditta', title: 'Void Amplifier', type: 'Amplifier', role: 'amp', element: 'void', maxEnergy: 110,
      stats: { hp: 650, atk: 320, def: 240, spd: 105, ehr: 0.3 },
      talent: { name: 'Hollow aim', desc: 'Enemies she has Unravelled deal 12% less damage.' },
      basic: basic('Void arrow', 'Void'),
      skill: { name: 'Unravel', target: 'enemy', desc: '80% ATK Void damage to one enemy. Lowers its DEF by 40% for 2 turns.',
        run(b, s, t) { b.tryDebuff(s, t, 1.2, { k: 'unravel', name: 'Unravelled', kind: 'debuff', turns: 2, mods: { def: -0.4, weaken: 0.12 } }); one(b, s, t, 0.8, 'skill', 20); } },
      wantSkill: (b, s) => b.S.sp >= 2 && b.foes(s).some(x => !b.fx(x, 'unravel')),
      ult: { name: 'Rain of thorns', target: 'aoe', desc: '130% ATK Void damage to all enemies. Lowers their DEF by 25% and speed by 10% for 2 turns.',
        run(b, s) { for (const x of b.foes(s)) { b.tryDebuff(s, x, 1, { k: 'thorns', name: 'Thorned', kind: 'debuff', turns: 2, mods: { def: -0.25, spd: -0.1 } }); one(b, s, x, 1.3, 'ult', 20); } } } },

    // ---------- sustain ----------
    acyr: { name: 'Acyr', title: 'The true Ace of Spades', type: 'Shielder', role: 'sustain', element: 'ice', maxEnergy: 110,
      stats: { hp: 850, atk: 290, def: 340, spd: 100, cr: 0.15, res: 0.1 }, markName: 'Spades', markMax: 5,
      talent: { name: 'House of cards', desc: 'Gains 1 Spade when an ally is attacked. At 5 Spades she deals 4 follow-up hits of 45% ATK to random enemies.' },
      onAllyHurt(b, me) {
        mark(b, me, 1); if (me.mem.marks < 5 || !b.canReact(me) || !b.foes(me).length) return;
        me.mem.marks -= 5; b.act(me, heroes.acyr.follow, b.foes(me)[0], 'follow'); b.gain(me, 10);
      },
      follow: { name: 'House of cards', target: 'aoe', run(b, s) { for (let i = 0; i < 4; i++) { const f = b.foes(s); if (f.length) one(b, s, f[b.rand() * f.length | 0], 0.45, 'follow', 5); } } },
      guard: (b, s, part, turns) => party(b, h => buff(b, h, 'spade', 'Spade ward', turns, undefined, { shield: Math.round(b.stat(s, 'def') * part) })),
      basic: basic('Cutting card', 'Ice'),
      skill: { name: 'Spade ward', target: 'team', desc: 'Shields all allies for 40% of her DEF for 2 turns.', run: (b, s) => heroes.acyr.guard(b, s, 0.4, 2) },
      wantSkill: (b, s) => b.people().some(h => !b.shieldOf(h)),
      ult: { name: 'Ace of Spades', target: 'aoe', desc: '140% ATK Ice damage to all enemies, then shields all allies for 63% of her DEF for 2 turns.', run(b, s) { all(b, s, 1.4, 'ult', 20); heroes.acyr.guard(b, s, 0.63, 2); } } },

    folio: { name: 'Folio', title: 'The Wayward Gale', type: 'Healer', role: 'sustain', element: 'wind', maxEnergy: 110,
      stats: { hp: 800, atk: 280, def: 270, spd: 105, res: 0.1 },
      talent: { name: 'Encore', desc: 'When an ally uses an ultimate, that ally recovers 10% of Folio’s max HP.' },
      onAllyAct(b, me, src, kind) { if (kind === 'ult' && src !== me) b.heal(src, b.stat(me, 'hp') * 0.1); },
      basic: basic('Sharp note', 'Wind'),
      skill: { name: 'Healing tune', target: 'team', desc: 'Heals all allies for 14% of his max HP.', run: (b, s) => party(b, h => b.heal(h, b.stat(s, 'hp') * 0.14)) }, wantSkill: hurtTeam(0.65),
      ult: { name: 'Wayward gale', target: 'team', desc: 'Heals all allies for 23% of his max HP and moves everyone else 20% forward in the turn order.', wantAt: 0.75,
        run: (b, s) => party(b, h => { b.heal(h, b.stat(s, 'hp') * 0.23); if (h !== s && h.id !== b.S.turn) b.advance(h, 0.2); }) }, wantUlt: hurtTeam(0.75) },

    liora: { name: 'Liora', title: 'Spectral Sustain', type: 'Healer', role: 'sustain', element: 'spectral', maxEnergy: 120,
      stats: { hp: 820, atk: 270, def: 280, spd: 99, res: 0.1 },
      talent: { name: 'Watchful orb', desc: 'When an ally falls below 35% HP, heals them for 25% of her max HP at once. Ready again on her next turn.' },
      onTurn(b, me) { me.mem.watch = false; },
      onAllyHurt(b, me, u) {
        if (me.mem.watch || u.machine || u.hp <= 0 || u.hp >= b.stat(u, 'hp') * 0.35 || !b.canReact(me)) return;
        me.mem.watch = true; b.emit('act', me, { name: 'Watchful orb', kind: 'talent', target: u.id, shape: 'ally', el: 'spectral' }); b.heal(u, b.stat(me, 'hp') * 0.25);
      },
      basic: basic('Staff bonk', 'Spectral'),
      skill: { name: 'Star blessing', target: 'ally', desc: 'Heals one ally for 38% of her max HP and removes 1 debuff.', pick: (b, s) => b.lowest(s), run(b, s, t) { b.heal(t, b.stat(s, 'hp') * 0.38); b.cleanse(t); } }, wantSkill: hurtTeam(0.6),
      ult: { name: 'Wish upon a star', target: 'team', desc: 'Heals all allies for 24% of her max HP. Revives one fallen ally with 40% HP.',
        run(b, s) { party(b, h => b.heal(h, b.stat(s, 'hp') * 0.24)); const f = b.S.units.find(h => h.side === 'hero' && !h.machine && h.hp <= 0 && !h.gone); if (f) b.revive(f, 0.4); } },
      wantUlt: (b) => b.people().length < b.S.units.filter(u => u.side === 'hero' && !u.machine).length || hurtTeam(0.65)(b) },

    elsyn: { name: 'Elsyn', title: '6th of the 8 Generals', type: 'Healer', role: 'sustain', element: 'light', maxEnergy: 120,
      stats: { hp: 940, atk: 300, def: 350, spd: 98, res: 0.15 }, taunt: 9,
      talent: { name: 'Pale retort', desc: 'Is attacked more often. When she is attacked, she strikes back for 80% ATK and recovers 5% HP.' },
      onAllyHurt(b, me, u, foe) {
        if (u !== me || !b.canReact(me)) return;
        b.heal(me, b.stat(me, 'hp') * 0.05); if (foe.hp > 0) { b.act(me, heroes.elsyn.follow, foe, 'follow'); b.gain(me, 5); }
      },
      follow: { name: 'Pale retort', target: 'enemy', run: (b, s, t) => one(b, s, t, 0.8, 'follow', 10) },
      basic: basic('White flame', 'Light'),
      skill: { name: 'Vigil', target: 'team', desc: 'All allies take 20% less damage for 2 turns and recover 7% of her max HP.', run: (b, s) => party(b, h => { buff(b, h, 'vigil', 'Vigil', 2, { dr: 0.2 }); b.heal(h, b.stat(s, 'hp') * 0.07); }) },
      wantSkill: (b) => b.S.sp >= 2 && b.people().some(h => !b.fx(h, 'vigil')),
      ult: { name: 'Sanctuary of ash', target: 'blast', desc: '220% ATK Light damage to one enemy and 110% to those beside it. Heals all allies for 16% of her max HP.',
        run(b, s, t) { blast(b, s, t, 2.2, 1.1, 'ult', 20); party(b, h => b.heal(h, b.stat(s, 'hp') * 0.16)); } } },
  };
  root.Heroes = heroes;
  root.HeroKit = { one, blast, all, party, buff, basic, bestDps, ampSkill, hurtTeam, mark }; // for the characters of act 2
})(globalThis);
