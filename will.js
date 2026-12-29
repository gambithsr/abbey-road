// The Will as a playable character: a caster whose skill is enhanced after the ultimate. Joins the Aeria banner of The Seers Vision
// once battle 100, the fight against The Will, is won (`first` in story.js). Drawn in npc-art.js, icon in will-art.js, moves in will-moves.js.
// The Will has no pronouns, so the texts do without them.
// Enhanced skill: `enhanced` is an action like `skill`. While the buff `enhanced` is on the character, it takes the place of the skill
// (Battle.move in engine.js). Every use takes one stack of the buff away.
(function (root) {
  const { one, blast, all, buff } = root.HeroKit;
  const MOONS = 6, USES = 2;
  const alone = b => b.S.units.filter(u => u.side === 'hero' && !u.machine).filter(u => ['dps', 'tinkerer'].includes(b.def(u).role)).length === 1; // fallen ones count too

  root.Heroes.will = { name: 'The Will', title: 'What Is Said Will Happen', type: 'Caster', role: 'dps', element: 'light', maxEnergy: 120, markName: 'Red moons', markMax: MOONS,
    stats: { hp: 760, atk: 445, def: 270, spd: 104, cr: 0.25, cd: 0.7 },
    talent: { name: 'Six red moons', desc: `Whenever another party member uses a skill or an ultimate, 1 red moon rises, up to ${MOONS}. What is and is not uses up all moons and deals 10% more damage for each.` },
    onAllyAct(b, me, src, kind) { if (src !== me && !src.machine && ['skill', 'ult'].includes(kind) && (me.mem.marks || 0) < MOONS) { me.mem.marks = (me.mem.marks || 0) + 1; b.emit('marks', me, { marks: me.mem.marks }); } },
    basic: { name: 'You will fall', target: 'enemy', desc: '100% ATK Light damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
    skill: { name: 'You will kneel', target: 'blast', desc: '200% ATK Light damage to one enemy and 100% to those beside it. After the ultimate it becomes What is and is not.', run: (b, s, t) => blast(b, s, t, 2, 1, 'skill', 20) },
    enhanced: { name: 'What is and is not', target: 'aoe', move: 'enhanced', desc: '500% ATK Light damage to all enemies. Uses up all red moons and deals 10% more damage for each.',
      run(b, s) { const n = s.mem.marks || 0; s.mem.marks = 0; b.emit('marks', s, { marks: 0 }); all(b, s, 5, 'skill', 30, { dmg: 0.1 * n }); } },
    ult: { name: 'So be it', target: 'aoe', desc: `300% ATK Light damage to all enemies. The next ${USES} uses of the skill are enhanced and become What is and is not. Then The Will moves 50% forward in the turn order.`,
      run(b, s) { all(b, s, 3, 'ult', 20); buff(b, s, 'enhanced', 'Enhanced skill', undefined, undefined, { stacks: USES }); if (b.S.turn !== s.id) b.advance(s, 0.5); else s.mem.rush = true; } },
    wantUlt: (b, me) => !b.fx(me, 'enhanced'),
    onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.5); } },
    passives: [
      { name: 'One is, and is enough', desc: 'If no other DPS and no Tinkerer is in the party, The Will deals 60% more damage and gains 20% crit rate and 50% crit damage.', live: b => alone(b) ? { dmg: 0.6, cr: 0.2, cd: 0.5 } : {} },
      { name: 'Already decided', desc: 'Starts the battle with full energy. Whenever another party member uses an ultimate, The Will gains 8 energy.', onStart: (b, me) => b.gain(me, me.maxEnergy), onAllyAct(b, me, src, kind) { if (src !== me && kind === 'ult') b.gain(me, 8); } }] };
})(globalThis);
