// Four more characters of Aeria, one from each kind of place of act 4: the airship fleet, the clockwork, the city in the sky and the Cyberse.
// They are on the act 4 banner like the Tinkerers, but build nothing. Drawn in skyfolk-art.js, moves in skyfolk-moves.js.
// Valeska and Casimir have an enhanced basic attack: `enhanced` with of: 'basic' takes the place of the basic while the buff `enhanced`
// is on them (Battle.move in engine.js). point: false means it brings no skill point, quick: true means using it does not end the turn.
(function (root) {
  const { one, blast, all, party, buff, bestDps } = root.HeroKit;
  const own = f => (b, me, src, kind, t) => { if (src === me) f(b, me, kind, t); }, pc = x => Math.round(x * 100) + '%';
  const TOLL = 12, SPILL = 0.4;
  const enhance = (b, u, name, stacks) => buff(b, u, 'enhanced', name, undefined, undefined, { stacks });
  // every attack of the party lets the bell ring; with the last stroke the next basic attack becomes Midnight
  const ring = (b, me, n) => { me.mem.marks = Math.min(TOLL, (me.mem.marks || 0) + n); if (me.mem.marks >= TOLL && !b.fx(me, 'enhanced')) { me.mem.marks = 0; enhance(b, me, 'Midnight', 1); } b.emit('marks', me, { marks: me.mem.marks }); };
  // a heal of Elowen: what does not fit becomes a shield, on top of what is left of the last one
  const rain = (b, s, h, amount) => {
    if (h.hp <= 0) return; const spill = amount - (b.stat(h, 'hp') - h.hp); b.heal(h, amount); if (spill <= 0) return;
    const shield = Math.round(Math.min(b.stat(s, 'hp') * SPILL, (b.fx(h, 'dew')?.shield || 0) + spill)), more = s.passives >= 1;
    buff(b, h, 'dew', 'Morning dew', 2, more ? { dmg: 0.15 } : undefined, { shield });
  };
  // whose skill hits hardest: a damage dealer who does not live from basic attacks
  const skillful = (b, s) => { const l = b.people().filter(h => h !== s && b.def(h).role === 'dps' && b.def(h).enhanced?.of !== 'basic'); return l.sort((x, y) => b.av(y) - b.av(x))[0] || bestDps(b, s); };

  const sky = {
    valeska: { name: 'Valeska', title: 'Captain of the Airship Fleet', type: 'Striker', role: 'dps', element: 'wind', maxEnergy: 120,
      stats: { hp: 760, atk: 405, def: 265, spd: 106, cr: 0.25, cd: 0.65 },
      talent: { name: 'Fair wind', desc: 'Every Full broadside gives her 12% more damage for the rest of the battle, up to 5 times.' },
      onAllyAttack(b, me, src, t, kind) { if (src === me && kind === 'basic' && me.mem.broadside) { me.mem.broadside = false; b.addFx(me, { k: 'fairwind', name: 'Fair wind', kind: 'buff', stacks: 1, maxStacks: 5, mods: { dmg: 0.12 } }); } },
      basic: { name: 'Boarding sabre', target: 'enemy', desc: '100% ATK Wind damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      enhanced: { of: 'basic', name: 'Full broadside', target: 'blast', move: 'enhanced', point: false, energy: 30, desc: '520% ATK Wind damage to one enemy and 240% to those beside it. Gives no skill point.', run(b, s, t) { s.mem.broadside = true; blast(b, s, t, 5.2, 2.4, 'basic', 20); } },
      skill: { name: 'Clear the decks', target: 'team', quick: true, energy: 0, desc: 'Her next 3 basic attacks are enhanced and become Full broadside. Does not end her turn. Can be used again once all 3 are fired.', usable: (b, s) => !b.fx(s, 'enhanced'), pick: (b, s) => s, run: (b, s) => enhance(b, s, 'Full broadside', 3) },
      ult: { name: 'Fire from every ship', target: 'aoe', desc: '420% ATK Wind damage to all enemies. If her basic attack is enhanced, it stays so for 1 more use.', run(b, s) { all(b, s, 4.2, 'ult', 20); const f = b.fx(s, 'enhanced'); if (f) f.stacks++; } },
      passives: [
        { name: 'Weather eye', desc: 'She gains 20% crit rate while her basic attack is enhanced.', live: (b, me) => b.fx(me, 'enhanced') ? { cr: 0.2 } : {} },
        { name: 'No captain without a crew', desc: 'When she uses her skill, all allies gain 5 energy and she moves 20% forward after this turn.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') { party(b, h => b.gain(h, 5)); me.mem.rush = true; } }), onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.2); } } }] },

    casimir: { name: 'Casimir', title: 'Knight of the Midnight Bell', type: 'Buster', role: 'dps', element: 'void', maxEnergy: 130, markName: 'Chimes', markMax: TOLL,
      stats: { hp: 820, atk: 415, def: 300, spd: 98, cr: 0.2, cd: 0.8 },
      talent: { name: 'The bell counts along', desc: `Every attack of an ally or of his own is 1 Chime. At ${TOLL} Chimes his next basic attack is enhanced and becomes Midnight, and the count starts again.` },
      onAllyAttack(b, me, src, t, kind) { if (me.mem.struck) me.mem.struck = false; else ring(b, me, 1); },
      basic: { name: 'Quarter past', target: 'enemy', desc: '100% ATK Void damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      enhanced: { of: 'basic', name: 'Midnight', target: 'blast', move: 'enhanced', point: false, energy: 30, desc: '1000% ATK Void damage to one enemy and 400% to those beside it. Gives no skill point and no Chime.', run(b, s, t) { s.mem.struck = true; blast(b, s, t, 10, 4, 'basic', 40); } },
      skill: { name: 'Swing of the clapper', target: 'enemy', desc: '250% ATK Void damage to one enemy and 2 more Chimes.', run(b, s, t) { one(b, s, t, 2.5, 'skill', 20); ring(b, s, 2); } },
      wantSkill: (b, me) => !b.fx(me, 'enhanced'),
      ult: { name: 'Turn back the hands', target: 'aoe', desc: '340% ATK Void damage to all enemies and 6 more Chimes.', run(b, s) { all(b, s, 3.4, 'ult', 20); ring(b, s, 6); } },
      passives: [
        { name: 'Iron patience', desc: 'He takes 15% less damage. Midnight ignores 20% of enemy DEF.', live: (b, me) => ({ dr: 0.15, ...(me.mem.struck ? { defIgnore: 0.2 } : {}) }) },
        { name: 'Sharp on time', desc: 'When the bell strikes midnight, he moves 40% forward in the turn order. Not during his own turn.', onAllyAct(b, me) { const on = !!b.fx(me, 'enhanced'); if (on && !me.mem.called && b.S.turn !== me.id) b.advance(me, 0.4); me.mem.called = on; }, onAllyAttack(b, me) { sky.casimir.passives[1].onAllyAct(b, me); } }] },

    elowen: { name: 'Elowen', title: 'Shepherd of the Rain Clouds', type: 'Healer', role: 'sustain', element: 'ice', maxEnergy: 110,
      stats: { hp: 900, atk: 290, def: 300, spd: 102, res: 0.1 },
      talent: { name: 'Nothing goes to waste', desc: `When she heals an ally beyond full HP, the rest becomes a shield for 2 turns. It adds to what is left of the last one, up to ${pc(SPILL)} of her max HP.` },
      basic: { name: 'Hailstone', target: 'enemy', desc: '100% ATK Ice damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Soft rain', target: 'team', desc: 'Heals the most injured ally for 26% of her max HP and all others for 14%.', run(b, s) { const w = b.lowest(s); party(b, h => rain(b, s, h, b.stat(s, 'hp') * (h === w ? 0.26 : 0.14))); } },
      wantSkill: b => b.S.sp >= 2 && b.people().some(h => h.hp < b.stat(h, 'hp') * 0.75 || !b.shieldOf(h)),
      ult: { name: 'Cloudburst', target: 'team', desc: 'Heals all allies for 32% of her max HP and removes 1 debuff from each.', run: (b, s) => party(b, h => { b.cleanse(h); rain(b, s, h, b.stat(s, 'hp') * 0.32); }) },
      passives: [
        { name: 'Everything grows', desc: 'Allies deal 15% more damage while her shield holds.' },
        { name: 'A cloud for company', desc: 'At the start of her turn she heals all allies for 6% of her max HP. That also becomes a shield.', onTurn(b, me) { party(b, h => rain(b, me, h, b.stat(me, 'hp') * 0.06)); } }] },

    cipher: { name: 'Cipher', title: 'The Program That Said Hello', type: 'Amplifier', role: 'amp', element: 'light', maxEnergy: 120,
      stats: { hp: 700, atk: 320, def: 260, spd: 107 },
      talent: { name: 'Good input', desc: 'When an ally uses a skill that deals damage while Overclocked, that ally gains 8 energy.' },
      onAllyAttack(b, me, src, t, kind) { if (src !== me && kind === 'skill' && b.fx(src, 'overclock')) b.gain(src, 8); },
      basic: { name: 'Ping', target: 'enemy', desc: '100% ATK Light damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Overclock', target: 'ally', notSelf: true, desc: 'The skills of one ally deal 90% more damage for 3 turns. Enhanced skills count too, basic attacks and ultimates do not.', pick: skillful, run: (b, s, t) => buff(b, t, 'overclock', 'Overclocked', 3, { skillDmg: 0.9, ...(s.passives >= 1 ? { cd: 0.2 } : {}) }) },
      wantSkill: (b, s) => b.S.sp >= 2 && !b.fx(skillful(b, s), 'overclock'),
      ult: { name: 'Root access', target: 'team', desc: 'The skills of all allies deal 60% more damage for 2 turns. Returns 1 skill point.', run(b, s) { party(b, h => buff(b, h, 'rootaccess', 'Root access', 2, { skillDmg: 0.6 })); b.spend(-1); } },
      passives: [
        { name: 'Clean code', desc: 'The ally he Overclocks also gains 20% crit damage.' },
        { name: 'Run it again', desc: 'His ultimate returns 1 more skill point and moves the ally with the strongest skill 20% forward in the turn order.', onAllyAct: own((b, me, kind) => { if (kind === 'ult') { b.spend(-1); const t = skillful(b, me); if (b.S.turn !== t.id) b.advance(t, 0.2); } }) }] },
  };
  Object.assign(root.Heroes, sky); root.Skyfolk = { keys: Object.keys(sky) };
})(globalThis);
