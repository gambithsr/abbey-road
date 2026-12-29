// Chronos, 1st of the 8 Generals, who was never anywhere because the question was when. He joins the banner of act 5 once battle 140 is won (`first` in story.js).
// Three things are his alone, all in engine.js:
//   cogs: he has no energy. Only his basic attack and his skill wind up cogs (Battle.wind), and nothing but his ultimate uses them.
//   shift: his ultimate stops the clocks. His stats rise, he gets another basic attack and another skill, buffs on him don't run out, and everybody else in the party
//     is out of the battle (`away`) until it is over: after `turns` turns of his own, or when he would fall.
//   time-cogs: the marks he collects while the clocks stand still, spent by his enhanced skill.
// Drawn in chronos-art.js, moves in chronos-moves.js.
(function (root) {
  const { one, blast, all } = root.HeroKit;
  const COGS = 6, TURNS = 8, COST = 4, MOST = 8, pc = x => Math.round(x * 100) + '%', STATS = { hp: 2, def: 2, atk: 1.8 }, HEAL = 0.06, LEFT = 0.25, WAIT = 2;
  const cogs = (b, me, n) => { me.mem.marks = Math.max(0, Math.min(MOST, (me.mem.marks || 0) + n)); b.emit('marks', me, { marks: me.mem.marks }); };
  const shift = { look: 'timekeeper', name: 'Timekeeper', turns: TURNS, stats: STATS,
    basic: { name: 'Second hand', target: 'blast', move: 'enhancedBasic', desc: '250% ATK Physical damage to one enemy and 125% to those beside it. Gives him 2 time-cogs.', run(b, s, t) { blast(b, s, t, 2.5, 1.25, 'basic', 20); cogs(b, s, 2); } },
    skill: { name: 'Midnight', target: 'aoe', move: 'enhancedSkill', free: true, usable: (b, s) => (s.mem.marks || 0) >= COST, desc: `Needs ${COST} time-cogs and uses them up, but costs no skill point. 820% ATK Physical damage to all enemies, then he moves 50% forward in the turn order.`, run(b, s) { cogs(b, s, -COST); all(b, s, 8.2, 'skill', 40); s.mem.rush = true; } } };

  root.Heroes.chronos = { name: 'Chronos', title: 'The Clock Knight, 1st of the 8 Generals', type: 'Buster', role: 'dps', element: 'physical', maxEnergy: COGS, cogs: COGS, shift, markName: 'Time-cogs', markMax: MOST,
    stats: { hp: 820, atk: 450, def: 290, spd: 110, cr: 0.25, cd: 0.7 },
    talent: { name: 'Not where, but when', desc: `His ultimate needs ${COGS} cogs instead of energy. His basic attack winds up 1 cog, his skill 2, and nothing else does. He can hold up to ${MOST} time-cogs.` },
    basic: { name: 'Tick', target: 'enemy', desc: '140% ATK Physical damage to one enemy. Winds up 1 cog.', run(b, s, t) { one(b, s, t, 1.4, 'basic', 10); b.wind(s, 1); } },
    skill: { name: 'Tock', target: 'blast', desc: '300% ATK Physical damage to one enemy and 150% to those beside it. Winds up 2 cogs.', run(b, s, t) { blast(b, s, t, 3, 1.5, 'skill', 20); b.wind(s, 2); } },
    ult: { name: 'It is time', target: 'aoe', desc: `He becomes the Timekeeper: twice the HP and DEF, ${pc(STATS.atk - 1)} more ATK, an enhanced basic attack and an enhanced skill, and buffs on him don’t run out. All other allies leave the battle. Then deals 250% ATK Physical damage to all enemies, and it is his turn. It ends after ${TURNS} of his turns, or when he would fall: then he stays with ${pc(LEFT)} of his HP and everybody comes back. His ultimate is locked until then.`,
      run(b, s) { s.mem.marks = 0; b.shift(s); all(b, s, 2.5, 'ult', 30); } },
    wantUlt: (b, me) => b.S.turn === me.id && (me.mem.wait >= WAIT || me.fx.filter(f => f.kind === 'buff' && f.turns).length >= Math.min(3, 2 * b.people().filter(h => b.def(h).role === 'amp').length)), // on autoplay he waits a little for good buffs, because they stay
    onTurn(b, me) { me.mem.own = me.shifted; me.mem.wait = me.energy >= me.maxEnergy ? (me.mem.wait || 0) + 1 : 0; },
    onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.5); } if (!me.shifted || !me.mem.own) return; me.mem.own = false; if (--me.mem.hours <= 0) { b.unshift(me); me.mem.marks = 0; b.emit('marks', me, { marks: 0 }); } },
    onFall(b, me, u) { if (u !== me || !me.shifted) return 0; b.unshift(me); me.mem.marks = 0; b.emit('marks', me, { marks: 0 }); b.heal(me, b.stat(me, 'hp') * LEFT, true); b.emit('note', me, { text: 'Not yet, he says' }); return 1; },
    passives: [
      { name: 'Time heals', desc: `Whenever he attacks, he recovers ${pc(HEAL)} of his max HP, twice as much as the Timekeeper.`, onAllyAttack(b, me, src) { if (src === me) b.heal(me, b.stat(me, 'hp') * HEAL * (me.shifted ? 2 : 1)); } },
      { name: 'Three steps ahead', desc: 'He starts the battle with 3 cogs. His crit rate rises by 15%, and by another 15% as the Timekeeper.', stats: { cr: 0.15 }, onStart: (b, me) => b.wind(me, 3), live: (b, me) => me.shifted ? { cr: 0.15 } : {} }] };
  root.Chronos = { COGS, TURNS, COST, STATS };
})(globalThis);
