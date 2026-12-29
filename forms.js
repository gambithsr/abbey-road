// The second forms that Liliana, Folio and Voditta find in Aeria (act 4). Each counts as the same person as before (FORMS in story.js), so only
// one of the two can be in the party, and joins The Seers Vision once the battle where it appears is won. Drawn in forms-art.js, moves in forms-moves.js.
//   choir: Liliana after her staff broke in battle 74. She heals, and gives the others ATK that follows from her own max HP.
//   melody: Folio with the Melody of the Void, which he learns in battle 80. His skill collects Melody; with all of it his next skill is enhanced.
//   dawn: Voditta without the void in her, after battle 94. Her skill is quick and can be used up to 3 times in one turn, a skill point each.
(function (root) {
  const { one, party, buff, bestDps } = root.HeroKit;
  const pc = x => Math.round(x * 100) + '%', NOTES = 3, SHARE = { skill: 0.1, ult: 0.15 }, RAY = 0.3, MOST = 3;
  // ATK for everybody else, as a share of her max HP. Buffs count in percent of the ATK a character came with. The stronger song wins
  const sing = (b, s, share) => { for (const h of b.people()) if (h !== s) { const atk = Math.max(share * b.stat(s, 'hp') / h.base.atk, b.fx(h, 'choir')?.song || 0); buff(b, h, 'choir', 'Choir of souls', 3, { atk }, { song: atk }); } };
  // who gets the most out of stronger basic attacks: somebody with an enhanced one, otherwise a damage dealer
  const swinger = (b, s) => b.people().filter(h => h !== s && b.def(h).enhanced?.of === 'basic').sort((x, y) => b.av(y) - b.av(x))[0] || bestDps(b, s);

  const forms = {
    choir: { name: 'Liliana', form: 'Choir of Souls', title: 'Choir of Souls, Nobody Sings Alone', type: 'Healer', role: 'sustain', element: 'spectral', maxEnergy: 120,
      stats: { hp: 980, atk: 290, def: 290, spd: 101, res: 0.1 },
      talent: { name: 'Front row seats', desc: 'When an ally is attacked, a spirit heals them for 4% of her max HP.' },
      onAllyHurt(b, me, u) { if (u.hp > 0 && b.canReact(me)) b.heal(u, b.stat(me, 'hp') * 0.04); },
      basic: { name: 'Little knock', target: 'enemy', desc: '100% ATK Spectral damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'All together now', target: 'team', desc: `Heals all allies for 15% of her max HP. For 3 turns, everybody else gains ATK equal to ${pc(SHARE.skill)} of her max HP.`, run(b, s) { party(b, h => b.heal(h, b.stat(s, 'hp') * 0.15)); sing(b, s, SHARE.skill); } },
      wantSkill: (b, s) => b.people().some(h => h !== s && !b.fx(h, 'choir') || h.hp < b.stat(h, 'hp') * 0.6),
      ult: { name: 'The whole choir', target: 'team', desc: `Heals all allies for 25% of her max HP and removes 1 debuff from each. For 3 turns, everybody else gains ATK equal to ${pc(SHARE.ult)} of her max HP instead.`, run(b, s) { party(b, h => { b.cleanse(h); b.heal(h, b.stat(s, 'hp') * 0.25); }); sing(b, s, SHARE.ult); } },
      passives: [
        { name: 'It was only a stick', desc: 'Her max HP rises by 18%.', stats: { hp: 0.18 } },
        { name: 'Not this one', desc: 'Once per battle, when an ally would fall, the spirits refuse to take them: they stay up with 25% of her max HP.',
          onFall(b, me, u) { if (me.mem.refused) return 0; me.mem.refused = true; b.heal(u, b.stat(me, 'hp') * 0.25, true); b.emit('note', me, { text: 'The spirits won’t take them!' }); return 1; } }] },

    melody: { name: 'Folio', form: 'Melody of the Void', title: 'Melody of the Void, the Rest Between the Notes', type: 'Striker', role: 'dps', element: 'void', maxEnergy: 100, markName: 'Melody', markMax: NOTES,
      stats: { hp: 760, atk: 415, def: 265, spd: 107, cr: 0.25, cd: 0.7 },
      talent: { name: 'He knows the rest', desc: `His skill gives him 1 Melody. At ${NOTES} Melody his next skill is enhanced and becomes Last verse. Each Melody he holds gives him 8% more damage.` },
      live: (b, me) => ({ dmg: 0.08 * (me.mem.marks || 0) }),
      basic: { name: 'Flat note', target: 'enemy', desc: '100% ATK Void damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'First verse', target: 'enemy', desc: `250% ATK Void damage to one enemy, and 1 Melody. At ${NOTES} Melody it becomes Last verse.`, run(b, s, t) { one(b, s, t, 2.5, 'skill', 20); forms.melody.learn(b, s, 1); } },
      enhanced: { name: 'Last verse', target: 'enemy', move: 'enhanced', desc: '1400% ATK Void damage to one enemy. Uses up all Melody.', run(b, s, t) { s.mem.last = true; one(b, s, t, 14, 'skill', 40); s.mem.last = false; s.mem.marks = 0; b.emit('marks', s, { marks: 0 }); } },
      learn(b, me, n) { me.mem.marks = Math.min(NOTES, (me.mem.marks || 0) + n); b.emit('marks', me, { marks: me.mem.marks }); if (me.mem.marks >= NOTES && !b.fx(me, 'enhanced')) buff(b, me, 'enhanced', 'Last verse', undefined, undefined, { stacks: 1 }); },
      ult: { name: 'Da capo', target: 'team', pick: (b, s) => s, desc: 'He takes another turn right away and returns 1 skill point.', run(b, s) { b.spend(-1); if (b.S.turn !== s.id) b.advance(s, 1); else s.mem.again = true; } },
      wantUlt: (b, me) => b.S.turn !== me.id && me.gauge > root.Combat.TRACK * 0.5,
      onTurnEnd(b, me) { if (me.mem.again) { me.mem.again = false; b.advance(me, 1); } },
      passives: [
        { name: 'It IS a flute', desc: 'His crit rate rises by 10%. Last verse ignores 20% of enemy DEF.', stats: { cr: 0.1 }, live: (b, me) => me.mem.last ? { defIgnore: 0.2 } : {} },
        { name: 'Humming along', desc: 'He starts the battle with 1 Melody. Whenever an ally uses an ultimate, he gains 6 energy.', onStart: (b, me) => forms.melody.learn(b, me, 1), onAllyAct(b, me, src, kind) { if (src !== me && kind === 'ult') b.gain(me, 6); } }] },

    dawn: { name: 'Voditta', form: 'First Light', title: 'First Light, an Arrow for Everyone', type: 'Amplifier', role: 'amp', element: 'light', maxEnergy: 120,
      stats: { hp: 720, atk: 325, def: 260, spd: 108 },
      talent: { name: 'Three in a row', desc: `She can use her skill up to ${MOST} times in one turn. If she does, the ally with the strongest basic attack moves 25% forward in the turn order.` },
      onTurn(b, me) { me.mem.shots = 0; },
      basic: { name: 'Clear shot', target: 'enemy', desc: '100% ATK Light damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'An arrow for everyone', target: 'team', quick: true, energy: 8, pick: (b, s) => s, usable: (b, s) => (s.mem.shots || 0) < MOST,
        desc: `Does not end her turn and can be used up to ${MOST} times in it. The basic attacks of all allies deal ${pc(RAY)} more damage for 2 turns, for every skill point she spends this turn. Enhanced basic attacks count too.`,
        run(b, s) { const n = s.mem.shots = (s.mem.shots || 0) + 1; for (const h of b.people()) if (n >= (b.fx(h, 'firstlight')?.stacks || 0)) { h.fx = h.fx.filter(f => f.k !== 'firstlight'); buff(b, h, 'firstlight', 'First light', 2, { basicDmg: RAY }, { stacks: n }); } if (n === MOST) { const t = swinger(b, s); if (t !== s) b.advance(t, 0.25); } } },
      wantSkill: (b, s) => b.people().some(h => (b.fx(h, 'firstlight')?.stacks || 0) < MOST || b.fx(h, 'firstlight').turns < 2) || (s.mem.shots || 0) > 0,
      ult: { name: 'Morning breaks', target: 'team', desc: 'Returns 2 skill points. The basic attacks of all allies deal 40% more damage for 2 turns, and all allies gain 25% crit damage.', run(b, s) { b.spend(-2); for (const h of b.people()) buff(b, h, 'morning', 'Morning breaks', 2, { basicDmg: 0.4, cd: 0.25 }); } },
      passives: [
        { name: 'She lost count', desc: 'Starts the battle with 1 more skill point. Whenever an ally hits with an enhanced basic attack, she gains 6 energy.', onStart: b => b.spend(-1), onAllyAttack(b, me, src, t, kind) { if (src !== me && kind === 'basic' && src.passives !== undefined && b.def(src).enhanced?.of === 'basic') b.gain(me, 6); } },
        { name: 'Wide awake', desc: 'Once per turn, the third skill point she spends comes back.', onAllyAct(b, me, src, kind) { if (src === me && kind === 'skill' && me.mem.shots === MOST) b.spend(-1); } }] },
  };
  Object.assign(root.Heroes, forms); root.Forms = { keys: Object.keys(forms) };
})(globalThis);
