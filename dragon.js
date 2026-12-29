// Lao's true form, a chained dragon. He takes it on in the middle of battle 60, afterwards it can be found in The Seers Vision.
// It counts as the same person as Lao (Story.selves). Two things are his alone, both in engine.js: `breaker` wears down toughness
// with every attack, whatever the enemy is weak to, and `breakCrit` lets his break and super break damage crit.
(function (root) {
  const { one, blast, all, buff } = root.HeroKit;
  const dragon = { name: 'Lao', form: 'True form', title: 'True Form, the Unchained Dragon', type: 'Buster', role: 'dps', element: 'light', maxEnergy: 120, breaker: true, breakCrit: true,
    stats: { hp: 760, atk: 345, def: 262, spd: 108, cr: 0.25, cd: 0.6, be: 0.8, superBreak: 1 },
    talent: { name: 'No lock holds', desc: 'All of his attacks wear down toughness, even without a weakness. Hitting a broken enemy also deals super break damage. His break and super break damage can crit.' },
    basic: { name: 'Thunder lash', target: 'enemy', desc: '100% ATK Light damage to one enemy, with extra toughness damage.', run: (b, s, t) => one(b, s, t, 1, 'basic', 15) },
    skill: { name: 'Coil of the storm', target: 'blast', desc: '150% ATK Light damage to one enemy and 75% to those beside it, with extra toughness damage. Pushes the main target back 12%.', run(b, s, t) { blast(b, s, t, 1.5, 0.75, 'skill', 30); if (t.hp > 0) b.delay(t, 0.12); } },
    ult: { name: 'The dragon wakes', target: 'aoe', desc: 'His Break Effect rises by 40% for 2 turns. Then deals 190% ATK Light damage to all enemies, with extra toughness damage.', run(b, s) { buff(b, s, 'scales', 'Dragon scales', 2, { be: 0.4 }); all(b, s, 1.9, 'ult', 35); } },
    passives: [
      { name: 'Broken shackles', desc: 'His Break Effect rises by 25% and his crit rate by 12%.', stats: { be: 0.25, cr: 0.12 } },
      { name: 'After the lightning', desc: 'When any ally breaks an enemy, his next turn comes 25% sooner and he gains 10 energy.', onBreak(b, me) { b.gain(me, 10); if (b.S.turn === me.id) me.mem.rush = true; else b.advance(me, 0.25); }, onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.25); } } }] };
  root.Heroes.dragon = dragon;
})(globalThis);
