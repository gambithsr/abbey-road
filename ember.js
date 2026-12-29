// Alta's second form, "Fire Cataclysm": The Will has joined her with the ghost of Fein. She takes it on in the middle of battle EX1,
// afterwards it can be found in The Seers Vision. It counts as the same person as Alta, so only one of them can be in the party (Story.selves).
// Built like the characters in trick.js. Her drawing and moves are in ember-art.js and ex-moves.js.
(function (root) {
  const { one, blast, all, party, buff } = root.HeroKit;
  const burning = u => u.fx.some(f => f.el === 'fire' && f.kind === 'dot'), burn = (b, me, x) => b.tryDebuff(me, x, 1.2, { k: 'burn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.5, scaled: true, turns: 2 });
  const blaze = { name: 'Alta', form: 'Fire', title: 'Fire Cataclysm, Two Souls in One Flame', type: 'Cataclysm', role: 'dps', element: 'fire', maxEnergy: 120,
    stats: { hp: 740, atk: 402, def: 262, spd: 110, cr: 0.25, cd: 0.65 },
    talent: { name: 'Second heartbeat', desc: 'After her basic attack or skill, the flame inside her strikes the same enemy again as a follow-up for 65% ATK.' },
    onAllyAttack(b, me, src, t, kind) { if (src !== me || !['basic', 'skill'].includes(kind) || !b.canReact(me)) return; const foe = t.hp > 0 ? t : b.foes(me)[0]; if (foe) b.act(me, blaze.follow, foe, 'follow'); },
    follow: { name: 'Second heartbeat', target: 'enemy', run: (b, s, t) => one(b, s, t, 0.65, 'follow', 5) },
    basic: { name: 'Ember palm', target: 'enemy', desc: 'Hits one enemy 2 times for 50% ATK Fire damage.', run(b, s, t) { one(b, s, t, 0.5, 'basic', 5); one(b, s, t, 0.5, 'basic', 5); } },
    skill: { name: 'Burning comet', target: 'blast', desc: '165% ATK Fire damage to one enemy and 75% to those beside it. The main target Burns for 2 turns.', run(b, s, t) { blast(b, s, t, 1.65, 0.75, 'skill', 20); if (t.hp > 0) burn(b, s, t); } },
    ult: { name: 'Zenith inferno', target: 'aoe', desc: '260% ATK Fire damage to all enemies. Fills their cataclysm meters by 35%.', run(b, s) { all(b, s, 2.6, 'ult', 20); for (const x of b.foes(s)) b.charge(x, 35); } },
    cataclysm: { name: 'Two souls, one flame', target: 'aoe', desc: '220% ATK Fire damage to the enemy with the full meter and 110% to all others. Burning enemies take 40% more.',
      run(b, s, t) { for (const x of b.foes(s)) one(b, s, x, x === t ? 2.2 : 1.1, 'cataclysm', x === t ? 20 : 10, { dmg: burning(x) ? 0.4 : 0 }); } },
    passives: [
      { name: 'Too stubborn to fall', desc: 'Her ATK rises by 10%. Once per battle, a blow that would defeat her leaves her with 40% HP instead.', stats: { atk: 0.1 },
        onFall(b, me, u) { if (u !== me || me.mem.stood) return; me.mem.stood = true; b.heal(me, b.stat(me, 'hp') * 0.4, true); b.emit('note', me, { text: 'Not today!' }); return true; } },
      { name: 'Everyone, follow me!', desc: 'After her cataclysm skill, all allies deal 12% more damage for 2 turns.', onAllyAct(b, me, src, kind) { if (src === me && kind === 'cataclysm') party(b, h => buff(b, h, 'lead', 'Follow me!', 2, { dmg: 0.12 })); } }] };
  root.Heroes.blaze = blaze;
})(globalThis);
