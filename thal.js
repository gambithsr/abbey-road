// Act 2: the eight characters of the Thal Kingdom, with all three passives. They are built like the ones in
// heroes.js and passives.js, and meant to be a little stronger. Their drawings are in thal-art.js and thal-moves.js.
(function (root) {
  const { one, blast, all, party, buff, basic, bestDps, ampSkill, hurtTeam, mark } = root.HeroKit;
  const own = f => (b, me, src, kind, t) => { if (src === me) f(b, me, kind, t); };
  const burn = (b, me, x) => b.tryDebuff(me, x, 1.2, { k: 'burn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.5, scaled: true, turns: 2 });

  const thal = {
    // ---------- damage ----------
    kallista: { name: 'Kallista', title: 'Huntress of the Silver Bow', type: 'Striker', role: 'dps', element: 'light', maxEnergy: 120,
      stats: { hp: 670, atk: 392, def: 240, spd: 110, cr: 0.28, cd: 0.65 },
      talent: { name: 'Moonlit hunt', desc: 'When another ally attacks her Quarry, she fires a follow-up arrow for 90% ATK. Up to 2 arrows between her turns.' },
      quarry: (b, s, t) => b.tryDebuff(s, t, 1.5, { k: 'quarry', name: 'Quarry', kind: 'debuff', turns: 3, mods: { vuln: 0.08 } }),
      arrows: me => me.passives >= 2 ? 3 : 2,
      onTurn(b, me) { me.mem.shots = 0; },
      onAllyAttack(b, me, src, t, kind) {
        if (src === me || kind === 'follow' || (me.mem.shots || 0) >= thal.kallista.arrows(me) || !b.canReact(me)) return;
        const foe = b.foes(me).find(x => b.fx(x, 'quarry')); if (!foe || (t !== foe && t.hp > 0 && !b.adjacent(t).includes(foe))) return;
        me.mem.shots = (me.mem.shots || 0) + 1; b.act(me, thal.kallista.follow, foe, 'follow'); b.gain(me, 5);
      },
      follow: { name: 'Moonlit hunt', target: 'enemy', run: (b, s, t) => one(b, s, t, 0.9, 'follow', 10) },
      basic: basic('Swift arrow', 'Light'),
      skill: { name: 'Silver arrow', target: 'enemy', desc: 'Makes one enemy her Quarry for 3 turns: it takes 8% more damage from everyone. Then deals 210% ATK Light damage to it.', run(b, s, t) { thal.kallista.quarry(b, s, t); one(b, s, t, 2.1, 'skill', 20); } },
      ult: { name: 'The wild hunt', target: 'enemy', desc: '410% ATK Light damage to one enemy, which becomes her Quarry for 3 turns. Her follow-up arrows are ready again.', run(b, s, t) { thal.kallista.quarry(b, s, t); one(b, s, t, 4.1, 'ult', 30); s.mem.shots = 0; } },
      passives: [
        { name: 'Under the crescent', desc: 'Her crit rate rises by 12%. Defeating an enemy gives her 10 more energy.', stats: { cr: 0.12 }, onKill: (b, me) => b.gain(me, 10) },
        { name: 'No prey escapes', desc: 'She can fire 1 more follow-up arrow between her turns, and they deal 35% more damage.', dmgVs: (b, me, u, o) => o.kind === 'follow' ? 0.35 : 0 }] },

    pyrrhos: { name: 'Pyrrhos', title: 'The Fire Thief', type: 'Buster', role: 'dps', element: 'fire', maxEnergy: 130,
      stats: { hp: 800, atk: 408, def: 265, spd: 102, cr: 0.2, cd: 0.65 },
      talent: { name: 'Stolen fire', desc: 'His skill costs 10% of his max HP, but never his last. Each time he gains 1 Stolen Fire, up to 4. Each gives 9% more ATK for the rest of the battle.' },
      basic: basic('Torch swing', 'Fire'),
      skill: { name: 'Theft of flame', target: 'blast', desc: '195% ATK Fire damage to one enemy and 90% to those beside it.',
        run(b, s, t) { s.hp = Math.max(1, Math.round(s.hp - b.stat(s, 'hp') * 0.1)); b.addFx(s, { k: 'stolen', name: 'Stolen fire', kind: 'buff', stacks: 1, maxStacks: 4, mods: { atk: 0.09 } }); blast(b, s, t, 1.95, 0.9, 'skill', 20); } },
      ult: { name: 'Gift to mankind', target: 'aoe', desc: '235% ATK Fire damage to all enemies. He recovers 25% of his max HP.', run(b, s) { all(b, s, 2.35, 'ult', 20); b.heal(s, b.stat(s, 'hp') * 0.25); } },
      passives: [
        { name: 'The eagle returns', desc: 'Below 60% HP he deals 18% more damage and takes 25% less.', live: (b, me) => me.hp < me.base.hp * 0.6 ? { dmg: 0.18, dr: 0.25 } : {} },
        { name: 'Unchained', desc: 'His ultimate leaves all enemies Burning for 2 turns. At 4 Stolen Fire his skill also returns 10 energy.',
          onAllyAct: own((b, me, kind) => { if (kind === 'ult') for (const x of b.foes(me)) burn(b, me, x); if (kind === 'skill' && b.fx(me, 'stolen')?.stacks >= 4) b.gain(me, 10); }) }] },

    // ---------- amplifiers ----------
    orphion: { name: 'Orphion', title: 'Singer of the Golden Lyre', type: 'Amplifier', role: 'amp', element: 'wind', maxEnergy: 120,
      stats: { hp: 710, atk: 305, def: 270, spd: 108 },
      talent: { name: 'Even the stones listen', desc: 'When another ally uses an ultimate, all allies gain 3 energy.' },
      onAllyAct(b, me, src, kind) { if (kind === 'ult' && src !== me) party(b, h => b.gain(h, 3)); },
      basic: basic('Plucked string', 'Wind'),
      skill: { name: 'Marching ode', target: 'ally', notSelf: true, desc: 'Moves another ally 60% forward in the turn order. They deal 42% more damage and are 10% faster for 2 turns.', pick: bestDps,
        run(b, s, t) { buff(b, t, 'ode', 'Marching ode', 2, { dmg: 0.42, spd: 0.1 }); b.advance(t, 0.6); } }, wantSkill: ampSkill,
      ult: { name: 'Song of the underworld', target: 'team', desc: 'All allies gain 40% ATK and 35% crit damage for 2 turns.', run: b => party(b, h => buff(b, h, 'song', 'Song of the underworld', 2, { atk: 0.4, cd: 0.35 })) },
      passives: [
        { name: 'First verse', desc: 'All allies start the battle with 15 more energy.', onStart: b => party(b, h => b.gain(h, 15)) },
        { name: 'Do not look back', desc: 'After his ultimate, he removes 1 debuff from every ally and his next turn comes 30% sooner.', onAllyAct: own((b, me, kind) => { if (kind === 'ult') { party(b, h => b.cleanse(h)); b.advance(me, 0.3); } }) }] },

    nikandra: { name: 'Nikandra', title: 'Herald of Victory', type: 'Amplifier', role: 'amp', element: 'physical', maxEnergy: 120,
      stats: { hp: 720, atk: 315, def: 280, spd: 106 },
      talent: { name: 'Wings of victory', desc: 'When an enemy is defeated or broken by any ally, 1 skill point returns. Once between her turns.' },
      point(b, me) { if (me.mem.won) return; me.mem.won = true; b.spend(-1); },
      onTurn(b, me) { me.mem.won = false; }, onBreak(b, me) { thal.nikandra.point(b, me); }, onAnyKill(b, me) { thal.nikandra.point(b, me); },
      basic: basic('Spear of triumph', 'Physical'),
      skill: { name: 'Laurel wreath', target: 'ally', desc: 'One ally gains 45% ATK and 15% crit rate for 3 turns.', pick: bestDps, run: (b, s, t) => buff(b, t, 'laurel', 'Laurel wreath', 3, { atk: 0.45, cr: 0.15 }) },
      wantSkill: (b, s) => b.S.sp >= 2 && !b.fx(bestDps(b, s), 'laurel'),
      ult: { name: 'Triumph', target: 'team', desc: 'All allies deal 32% more damage and gain 12% crit rate for 2 turns.', run: b => party(b, h => buff(b, h, 'triumph', 'Triumph', 2, { dmg: 0.32, cr: 0.12 })) },
      passives: [
        { name: 'Olive branch', desc: 'The ally with her Laurel wreath ignores 15% of enemy DEF.', onAllyAct: own((b, me, kind, t) => { const f = kind === 'skill' && b.fx(t, 'laurel'); if (f) f.mods = { ...f.mods, defIgnore: 0.15 }; }) },
        { name: 'The crowd roars', desc: 'When an enemy is defeated by any ally, all allies gain 6 energy.', onAnyKill: b => party(b, h => b.gain(h, 6)) }] },

    sibylla: { name: 'Sibylla', title: 'Oracle of Thal', type: 'Amplifier', role: 'amp', element: 'light', maxEnergy: 110,
      stats: { hp: 690, atk: 325, def: 255, spd: 105, ehr: 0.35 },
      talent: { name: 'Foreseen', desc: 'Enemies under her Prophecy deal 15% less damage.' },
      basic: basic('Falling star', 'Light'),
      skill: { name: 'Prophecy', target: 'enemy', desc: 'One enemy takes 28% more damage from everyone for 2 turns. Then deals 85% ATK Light damage to it.',
        run(b, s, t) { b.tryDebuff(s, t, 1.2, { k: 'prophecy', name: 'Prophecy', kind: 'debuff', turns: 2, mods: { vuln: 0.28, weaken: 0.15 } }); one(b, s, t, 0.85, 'skill', 20); } },
      wantSkill: (b, s) => b.S.sp >= 2 && b.foes(s).some(x => !b.fx(x, 'prophecy')),
      ult: { name: 'Vapours of the temple', target: 'aoe', desc: 'Lowers the DEF of all enemies by 30% for 2 turns. Then deals 135% ATK Light damage to them.',
        run(b, s) { for (const x of b.foes(s)) { b.tryDebuff(s, x, 1.1, { k: 'vapours', name: 'Vapours', kind: 'debuff', turns: 2, mods: { def: -0.3 } }); one(b, s, x, 1.35, 'ult', 20); } } },
      passives: [
        { name: 'Written in smoke', desc: 'Her ultimate also slows all enemies by 12% for 2 turns.', onAllyAct: own((b, me, kind) => { if (kind === 'ult') for (const x of b.foes(me)) b.tryDebuff(me, x, 1.2, { k: 'smoke', name: 'Smoke', kind: 'debuff', turns: 2, mods: { spd: -0.12 } }); }) },
        { name: 'Fate has spoken', desc: 'After her skill, all allies deal 12% more damage for 2 turns.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') party(b, h => buff(b, h, 'fate', 'Fate has spoken', 2, { dmg: 0.12 })); }) }] },

    // ---------- sustain ----------
    athenais: { name: 'Athenais', title: 'Bearer of the Owl Shield', type: 'Shielder', role: 'sustain', element: 'physical', maxEnergy: 115,
      stats: { hp: 870, atk: 310, def: 360, spd: 100, res: 0.15 }, taunt: 6,
      talent: { name: 'Owl’s counsel', desc: 'At the start of her turn she removes 1 debuff from the most injured ally.' },
      onTurn(b, me) { b.cleanse(b.lowest(me)); },
      guard: (b, s, part) => party(b, h => buff(b, h, 'aegis', 'Aegis', 2, me2(s), { shield: Math.round(b.stat(s, 'def') * part) })),
      basic: basic('Shield bash', 'Physical'),
      skill: { name: 'Aegis', target: 'team', desc: 'Shields all allies for 60% of her DEF for 2 turns.', run: (b, s) => thal.athenais.guard(b, s, 0.6) },
      wantSkill: b => b.people().some(h => !b.shieldOf(h)),
      ult: { name: 'Phalanx', target: 'blast', desc: '230% ATK Physical damage to one enemy and 115% to those beside it. Then shields all allies for 95% of her DEF for 2 turns.', run(b, s, t) { blast(b, s, t, 2.3, 1.15, 'ult', 20); thal.athenais.guard(b, s, 0.95); } },
      passives: [
        { name: 'Shoulder to shoulder', desc: 'Allies also take 15% less damage while her shield holds.' },
        { name: 'Wisdom in war', desc: 'Allies also gain 18% ATK while her shield holds.' }] },

    hestione: { name: 'Hestione', title: 'Keeper of the Hearth', type: 'Healer', role: 'sustain', element: 'fire', maxEnergy: 110,
      stats: { hp: 900, atk: 290, def: 300, spd: 101, res: 0.1 },
      talent: { name: 'Eternal hearth', desc: 'At the start of her turn she heals all allies for 5% of her max HP.' },
      onTurn(b, me) { party(b, h => b.heal(h, b.stat(me, 'hp') * 0.05)); },
      basic: basic('Glowing ember', 'Fire'),
      skill: { name: 'Warm meal', target: 'team', desc: 'Heals the most injured ally for 26% of her max HP and all others for 12%.', run(b, s) { const w = b.lowest(s); party(b, h => b.heal(h, b.stat(s, 'hp') * (h === w ? 0.26 : 0.12))); } }, wantSkill: hurtTeam(0.65),
      ult: { name: 'Hearth of the gods', target: 'team', desc: 'Heals all allies for 25% of her max HP, removes 1 debuff from each and gives them 20% ATK for 2 turns.',
        run: (b, s) => party(b, h => { b.heal(h, b.stat(s, 'hp') * 0.25); b.cleanse(h); buff(b, h, 'hearth', 'Hearth', 2, { atk: 0.2 }); }) }, wantUlt: hurtTeam(0.8),
      passives: [
        { name: 'A place for everyone', desc: 'Her skill also gives all allies 5 energy.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') party(b, h => b.gain(h, 5)); }) },
        { name: 'The fire never dies', desc: 'After her ultimate, all allies take 15% less damage for 2 turns.', onAllyAct: own((b, me, kind) => { if (kind === 'ult') party(b, h => buff(b, h, 'homefire', 'Home fire', 2, { dr: 0.15 })); }) }] },

    kharon: { name: 'Kharon', title: 'Ferryman of the Styx', type: 'Healer', role: 'sustain', element: 'void', maxEnergy: 120,
      stats: { hp: 880, atk: 330, def: 290, spd: 102, res: 0.1, ehr: 0.2 }, markName: 'Obols', markMax: 4,
      talent: { name: 'Fare for the ferry', desc: 'Gains 1 Obol when an ally is attacked. At 4 Obols he pays them to heal all allies for 8% of his max HP and to return 1 skill point.' },
      onAllyHurt(b, me) {
        mark(b, me, 1); if (me.mem.marks < 4 || !b.canReact(me)) return;
        me.mem.marks -= 4; b.emit('act', me, { name: 'Fare for the ferry', kind: 'talent', target: me.id, shape: 'team', el: 'void' }); party(b, h => b.heal(h, b.stat(me, 'hp') * 0.08)); b.spend(-1);
      },
      basic: basic('Oar strike', 'Void'),
      skill: { name: 'Toll of the Styx', target: 'blast', desc: '110% ATK Void damage to one enemy and 60% to those beside it. Heals all allies for 11% of his max HP.', run(b, s, t) { blast(b, s, t, 1.1, 0.6, 'skill', 20); party(b, h => b.heal(h, b.stat(s, 'hp') * 0.11)); } }, wantSkill: hurtTeam(0.75),
      ult: { name: 'The last crossing', target: 'aoe', desc: '160% ATK Void damage to all enemies. Heals all allies for 18% of his max HP.', run(b, s) { all(b, s, 1.6, 'ult', 20); party(b, h => b.heal(h, b.stat(s, 'hp') * 0.18)); } },
      passives: [
        { name: 'Cold waters', desc: 'Enemies hit by his skill or ultimate deal 10% less damage for 2 turns.', onAllyAct: own((b, me, kind, t) => { const l = kind === 'ult' ? b.foes(me) : kind === 'skill' && t.hp > 0 ? [t, ...b.adjacent(t)] : []; for (const x of l) b.tryDebuff(me, x, 1.2, { k: 'styx', name: 'Cold waters', kind: 'debuff', turns: 2, mods: { weaken: 0.1 } }); }) },
        { name: 'Not your time', desc: 'Once per battle, an ally who would fall stays standing with 35% HP.', onFall(b, me, u) { if (me.mem.saved) return; me.mem.saved = true; b.heal(u, b.stat(u, 'hp') * 0.35, true); b.emit('note', me, { text: 'Not your time!' }); return true; } }] },
  };
  // Athenais: her two later passives strengthen the shield itself
  function me2(s) { return s.passives ? { dr: 0.15, ...(s.passives > 1 && { atk: 0.18 }) } : undefined; }
  Object.assign(root.Heroes, thal); root.Thal = { keys: Object.keys(thal) };
})(globalThis);
