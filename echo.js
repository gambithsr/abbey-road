// Alta's third form, "Time-warped": in battle 116 time runs backwards and she keeps walking. She is a Tinkerer without a workshop. What she calls
// is the ghost of Fein, who has been a part of her soul since EX1. While he stands beside her, her basic attack is one that they make together.
// She counts as the same person as Alta and as her Fire Cataclysm (Story.selves). She wears down toughness whatever the enemy is weak to.
// Drawn in past-art.js, moves in past-moves.js.
(function (root) {
  const { one, blast, all, buff } = root.HeroKit, { BOND, build, wantSkill, trait, together, built } = root.Tinker, sooner = (b, u, part) => { if (u && u.hp > 0 && b.S.turn !== u.id) b.advance(u, part); };

  // the fewer Tinkerers there are, the more people she has to walk ahead of. Everybody in the party counts, also the fallen
  const LEAD = 0.4, lead = b => b.S.units.filter(u => u.side === 'hero' && !u.machine && b.def(u).role !== 'tinkerer').length * LEAD, ahead = f => (b, u) => ({ ...f(b, u), be: lead(b) });

  const strike = { name: 'Everyone, follow me!', target: 'blast', move: 'machine', run: (b, s, t) => blast(b, s, t, 1.3, 0.65, 'follow', 20) };
  const ghost = { name: 'Fein’s ghost', kind: 'Break', element: 'spectral', breaker: true, breakCrit: true, stats: { hp: 2.2, atk: 1, def: 1.2, spd: 110 }, trait, live: ahead(built),
    desc: 'Every turn he hits one enemy for 130% ATK Spectral damage and those beside it for 65%, with a lot of toughness damage, whatever they are weak to. He does the same as a follow-up after the attack of an ally, once between two turns of Alta.',
    ai(b, u) { const t = b.autoTarget(u); if (t) b.act(u, { name: 'Everyone, follow me!', target: 'blast', run: (b, s, t) => blast(b, s, t, 1.3, 0.65, 'machine', 20) }, t, 'machine'); } };
  root.Tinker.machines.feinghost = ghost;

  const call = build('Still here?', ghost);
  root.Heroes.echo = { name: 'Alta', form: 'Time-warped', title: 'Time-warped, the One Who Kept Walking', type: 'Buster', role: 'tinkerer', machine: 'feinghost', element: 'spectral', maxEnergy: 120, breaker: true, breakCrit: true,
    stats: { hp: 760, atk: 365, def: 265, spd: 107, cr: 0.2, cd: 0.6, be: 0.6, superBreak: 0.35 }, trait, live: ahead(together),
    talent: { name: 'Two sets of footprints', desc: 'All attacks of Alta and Fein’s ghost wear down toughness, even without a weakness. Hitting a broken enemy also deals super break damage. Their break and super break damage can crit. For every character in the party who is not a Tinkerer, both have 40% more Break Effect.' },
    onTurn(b, me) { me.mem.followed = false; },
    onAllyAttack(b, me, src, t) { const m = b.machineOf(me); if (!m || src === m || me.mem.followed || !b.canReact(m)) return; // only once between two turns of hers (gambit asked for a weaker Alta, 28 December)
      const x = t.hp > 0 && !t.changing ? t : b.foes(me).find(e => !e.changing); if (x) { me.mem.followed = true; b.act(m, strike, x, 'follow'); } },
    basic: { name: 'Out of step', target: 'enemy', desc: '100% ATK Spectral damage to one enemy, with extra toughness damage.', run: (b, s, t) => one(b, s, t, 1, 'basic', 15) },
    enhanced: { name: 'Side by side', of: 'basic', when: (b, u) => !!b.machineOf(u), target: 'blast', move: 'enhanced', desc: 'Takes the place of her basic attack while Fein’s ghost stands beside her. Alta hits one enemy for 215% ATK Spectral damage, then he does the same, both with a lot of toughness damage. Enemies beside it take 95% from each of them.',
      run(b, s, t) { blast(b, s, t, 2.15, 0.95, 'basic', 25); const m = b.machineOf(s), x = t.hp > 0 ? t : b.foes(s)[0]; if (m && x) blast(b, m, x, 2.15, 0.95, 'basic', 25); } },
    skill: { ...call, desc: `Calls Fein’s ghost out of her own soul. He has his own turns. ${ghost.desc} While he stands, this skill gives him back 50% of his HP instead.`, again: { name: 'Don’t you dare', desc: 'Gives Fein’s ghost back 50% of his HP.' } }, wantSkill,
    ult: { name: 'Eight hundred years late', target: 'aoe', desc: '240% ATK Spectral damage to all enemies, with a lot of toughness damage. Pushes them back by 15%. Then Fein’s ghost attacks at once.', run(b, s) { all(b, s, 2.4, 'ult', 35); for (const x of b.foes(s)) b.delay(x, 0.15); b.workMachine(b.machineOf(s)); } },
    passives: [
      { name: 'The other direction', desc: 'Her Break Effect rises by 30%, that of Fein’s ghost too. When any ally breaks an enemy, that enemy’s next turn comes 200% later.', stats: { be: 0.3 }, onBreak(b, me, u) { if (u.hp > 0 && !u.changing) b.delay(u, 2); } },
      { name: 'You never listen', desc: 'When an enemy is broken, the next turn of Fein’s ghost comes 40% sooner and she gains 8 energy.', onBreak(b, me) { b.gain(me, 8); sooner(b, b.machineOf(me), 0.4); } }] };
})(globalThis);
