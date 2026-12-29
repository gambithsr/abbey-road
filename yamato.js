// The people of Yamato (act 6, part 2): the five Wu Xing, who stand right below the shogun, and the shogun herself, Raiden Rei. She alone has the element Thunder, which counts as Light everywhere (see kin in engine.js).
// Icons and sprites in yamato-art.js, moves in yamato-moves.js. They are made for ultimates: Tifeng and Yoru fill up the energy, and every ultimate of the party gathers thunder for Raiden Rei.
(function (root) {
  const { one, blast, all, party, buff, bestDps } = root.HeroKit;
  const own = f => (b, me, src, kind, t) => { if (src === me) f(b, me, kind, t); };
  const CLOUDS = 9, EMBERS = 6, NOTES = 5, mark = (b, me, n, most) => { me.mem.marks = Math.max(0, Math.min(most, n)); b.emit('marks', me, { marks: me.mem.marks }); };
  const gather = (b, me, n) => mark(b, me, (me.mem.marks || 0) + n, CLOUDS), stoke = (b, me, n) => { // her temper; at EMBERS her next skill is enhanced
    mark(b, me, (me.mem.marks || 0) + n, EMBERS); if (me.mem.marks >= EMBERS && !b.fx(me, 'enhanced')) buff(b, me, 'enhanced', 'Hottest flame', undefined);
  };
  const note = (b, me, x, n = 1) => b.tryDebuff(me, x, 1.5, { k: 'notes', name: 'Quiet notes', kind: 'debuff', turns: 3, stacks: n, maxStacks: NOTES, mods: { vuln: 0.06 } });

  const yamato = {
    tifeng: { name: 'Tifeng', title: 'The calmest storm of Yamato', type: 'Amplifier', role: 'amp', element: 'wind', maxEnergy: 125,
      stats: { hp: 780, atk: 350, def: 285, spd: 111, res: 0.1 },
      talent: { name: 'Eye of the storm', desc: 'Whenever another ally uses an ultimate, it moves them 15% forward in the turn order, and he gains 8 energy.' },
      onAllyAct(b, me, src, kind) { if (kind !== 'ult' || src === me || src.machine) return; b.advance(src, 0.15); b.gain(me, 8); },
      basic: { name: 'Soft breeze', target: 'enemy', desc: '100% ATK Wind damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Tailwind', target: 'ally', notSelf: true, desc: 'One ally gains 14 energy, moves 35% forward in the turn order and deals 36% more damage for 3 turns.', pick: bestDps, run(b, s, t) { buff(b, t, 'tailwind', 'Tailwind', 3, { dmg: 0.36 }); b.gain(t, 14); b.advance(t, 0.35); } },
      wantSkill: (b, s) => b.S.sp >= 1,
      ult: { name: 'The storm breathes out', target: 'aoe', desc: '200% ATK Wind damage to all enemies. For 2 turns all allies deal 45% more damage with ultimates and gain 28% ATK.', run(b, s) { all(b, s, 2, 'ult', 20); party(b, h => buff(b, h, 'breath', 'Breath of the storm', 2, { ultDmg: 0.45, atk: 0.28 })); } },
      passives: [
        { name: 'Things he did not mention', desc: 'His speed rises by 8%, and he takes 10% less damage.', stats: { spd: 0.08 }, live: () => ({ dr: 0.1 }) },
        { name: 'Come on, then', desc: 'Whoever gets his Tailwind also has 12% more crit rate for 3 turns.', onAllyAct: own((b, me, kind, t) => { if (kind === 'skill') buff(b, t, 'gust', 'Second wind', 3, { cr: 0.12 }); }) }] },

    giri: { name: 'Giri', title: 'The fiercest flame of Yamato', type: 'Duelist', role: 'dps', lives: 'skill', element: 'fire', maxEnergy: 120, markName: 'Temper', markMax: EMBERS, taunt: 5,
      stats: { hp: 800, atk: 415, def: 270, spd: 107, cr: 0.25, cd: 0.7 },
      talent: { name: 'I heard that!', desc: `Her basic attack heats up her Temper by 1, her skill by 2 and every hit she takes by 1. At ${EMBERS} her next skill is enhanced and becomes Hottest flame of them all, and her Temper cools down.` },
      onAllyAct: own((b, me, kind) => { if (kind === 'basic') stoke(b, me, 1); if (kind === 'skill') { if (me.mem.blown) me.mem.blown = false; else stoke(b, me, 2); } }),
      onAllyHurt(b, me, u) { if (u === me) stoke(b, me, 1); },
      basic: { name: 'First cut', target: 'enemy', desc: '110% ATK Fire damage to one enemy.', run: (b, s, t) => one(b, s, t, 1.1, 'basic', 10) },
      enhanced: { name: 'Hottest flame of them all', target: 'blast', move: 'enhanced', free: true, desc: '620% ATK Fire damage to one enemy and 310% to those beside it. Costs no skill point.',
        run(b, s, t) { s.mem.blown = true; mark(b, s, 0, EMBERS); blast(b, s, t, 6.2, 3.1, 'skill', 30); } },
      skill: { name: 'Crossfire', target: 'blast', desc: '250% ATK Fire damage to one enemy and 120% to those beside it.', run: (b, s, t) => blast(b, s, t, 2.5, 1.2, 'skill', 20) },
      ult: { name: 'I am the fiercest!', target: 'enemy', desc: '480% ATK Fire damage to one enemy. Her Temper heats up by 3.', run(b, s, t) { one(b, s, t, 4.8, 'ult', 30); stoke(b, s, 3); } },
      passives: [
        { name: 'Never lost (twice)', desc: 'Her crit rate rises by 15%, and her attacks ignore 10% of enemy DEF.', stats: { cr: 0.15 }, live: () => ({ defIgnore: 0.1 }) },
        { name: 'Not even tired', desc: 'After Hottest flame of them all she heals herself for 18% of her max HP and moves 25% forward in the turn order.', onAllyAct: own((b, me, kind) => { if (kind === 'skill' && !me.mem.marks) { b.heal(me, b.stat(me, 'hp') * 0.18); b.advance(me, 0.25); } }) }] },

    fubuki: { name: 'Fubuki', title: 'The raging blizzard of Yamato', type: 'Shielder', role: 'sustain', element: 'ice', maxEnergy: 115,
      stats: { hp: 960, atk: 330, def: 330, spd: 101, res: 0.15 },
      talent: { name: 'Snowed in', desc: 'Whenever an ally with her shield is attacked, the attacker takes 60% ATK Ice damage, at most 3 times between her turns.' },
      onStart: (b, me) => { me.mem.drift = 3; }, onTurn: (b, me) => { me.mem.drift = 3; },
      onAllyHurt(b, me, u, foe) { if (!foe || foe.hp <= 0 || !b.fx(u, 'snowcoat') || !(me.mem.drift > 0)) return; me.mem.drift--; b.hit(me, foe, { mult: 0.6, kind: 'extra', tough: 3 }); },
      basic: { name: 'Cold shoulder', target: 'enemy', desc: '100% ATK Ice damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Put on a coat', target: 'team', desc: 'Shields all allies for 14% of her max HP for 3 turns. The most injured ally is also healed for 18% of her max HP.', run(b, s) { b.heal(b.lowest(s), b.stat(s, 'hp') * 0.18); party(b, h => buff(b, h, 'snowcoat', 'Snow coat', 3, {}, { shield: Math.round(b.stat(s, 'hp') * 0.14) })); } },
      wantSkill: b => b.people().some(h => !b.shieldOf(h) || h.hp < b.stat(h, 'hp') * 0.5),
      ult: { name: 'White out', target: 'aoe', desc: '180% ATK Ice damage to all enemies, and they deal 15% less damage for 2 turns. Heals all allies for 24% of her max HP and removes 1 debuff from each.',
        run(b, s) { all(b, s, 1.8, 'ult', 20); for (const x of b.foes(s)) b.tryDebuff(s, x, 1.5, { k: 'whiteout', name: 'White out', kind: 'debuff', turns: 2, mods: { weaken: 0.15 } }); party(b, h => { b.cleanse(h); b.heal(h, b.stat(s, 'hp') * 0.24); }); } },
      passives: [
        { name: 'Thirty winters', desc: 'Her max HP rises by 15%. She would like it known that it is exactly thirty.', stats: { hp: 0.15 } },
        { name: 'Sit up straight', desc: 'Allies with her shield deal 15% more damage.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') party(b, h => buff(b, h, 'posture', 'Straight back', 3, { dmg: 0.15 })); }) }] },

    hikaru: { name: 'Hikaru', title: 'The bright blade of Yamato', type: 'Striker', role: 'dps', lives: 'follow', element: 'light', maxEnergy: 120,
      stats: { hp: 760, atk: 410, def: 265, spd: 106, cr: 0.3, cd: 0.7 },
      talent: { name: 'And from my good side', desc: 'After every ultimate of another ally, and after every 2nd attack of other allies, he poses with a follow-up: 175% ATK Light damage to one enemy and 90% to those beside it.' },
      onAllyAttack(b, me, src, t, kind) {
        if (src === me || src.machine || !['basic', 'skill', 'ult'].includes(kind)) return; if (kind !== 'ult') { me.mem.eyes = (me.mem.eyes || 0) + 1; if (me.mem.eyes % 2) return; }
        const foe = t.hp > 0 ? t : b.foes(me)[0]; if (foe && b.canReact(me)) { b.act(me, yamato.hikaru.follow, foe, 'follow'); b.gain(me, 6); }
      },
      follow: { name: 'From my good side', target: 'blast', run: (b, s, t) => blast(b, s, t, 1.75, 0.9, 'follow', 10) },
      basic: { name: 'Glint', target: 'enemy', desc: '100% ATK Light damage to one enemy.', run: (b, s, t) => one(b, s, t, 1, 'basic', 10) },
      skill: { name: 'Look at me', target: 'enemy', desc: '240% ATK Light damage to one enemy. For 2 turns his crit damage rises by 40%.', run(b, s, t) { one(b, s, t, 2.4, 'skill', 20); buff(b, s, 'limelight', 'Limelight', 2, { cd: 0.4 }); } },
      ult: { name: 'Sunrise, by Hikaru', target: 'aoe', desc: '390% ATK Light damage to all enemies.', run: (b, s) => all(b, s, 3.9, 'ult', 25) },
      passives: [
        { name: 'Practised in the mirror', desc: 'His crit damage rises by 30%.', stats: { cd: 0.3 } },
        { name: 'Applause', desc: 'Every follow-up attack of his makes his follow-up attacks 12% stronger for 2 turns, up to 4 times.', onAllyAct: own((b, me, kind) => { if (kind === 'follow') buff(b, me, 'applause', 'Applause', 2, { followDmg: 0.12 }, { stacks: 1, maxStacks: 4 }); }) }] },

    yoru: { name: 'Yoru', title: 'The silent void of Yamato', type: 'Amplifier', role: 'amp', element: 'void', maxEnergy: 115,
      stats: { hp: 740, atk: 345, def: 270, spd: 108, ehr: 0.25 },
      talent: { name: '“Behind you.”', desc: `Their attacks leave Quiet notes on enemies for 3 turns, up to ${NOTES} on each. With every note an enemy takes 6% more damage from everyone.` },
      basic: { name: '“Shh.”', target: 'enemy', desc: '90% ATK Void damage and 1 note to one enemy.', run(b, s, t) { one(b, s, t, 0.9, 'basic', 10); if (t.hp > 0) note(b, s, t); } },
      skill: { name: '“Read this.”', target: 'aoe', desc: '80% ATK Void damage and 1 note to all enemies. They lose 15% DEF for 3 turns.', run(b, s) { all(b, s, 0.8, 'skill', 10); for (const x of b.foes(s)) { note(b, s, x); b.tryDebuff(s, x, 1.5, { k: 'readit', name: 'Read it twice', kind: 'debuff', turns: 3, mods: { def: -0.15 } }); } } },
      wantSkill: (b, s) => b.S.sp >= 1 && b.foes(s).some(x => (b.fx(x, 'notes')?.stacks || 0) < 3 || !b.fx(x, 'readit')),
      ult: { name: '“ ”', target: 'aoe', desc: '210% ATK Void damage and 2 notes to all enemies. All allies gain 12 energy.', run(b, s) { all(b, s, 2.1, 'ult', 20); for (const x of b.foes(s)) note(b, s, x, 2); party(b, h => { if (h !== s) b.gain(h, 12); }); } },
      passives: [
        { name: '“No comment.”', desc: 'Their effect hit rate rises by 30%, and enemies attack them less often.', stats: { ehr: 0.3 }, live: () => ({ dr: 0.08 }) },
        { name: '“P.S.”', desc: 'Whenever an ally uses an ultimate, every enemy gets 1 more note.', onAllyAct(b, me, src, kind) { if (kind === 'ult' && src !== me && !src.machine) for (const x of b.foes(me)) if (x.hp > 0) note(b, me, x); } }] },

    raiden: { name: 'Raiden Rei', title: 'Shogun of Harumasa', type: 'Caster', role: 'dps', lives: 'ult', element: 'thunder', maxEnergy: 140, markName: 'Thunderheads', markMax: CLOUDS, taunt: 5,
      stats: { hp: 860, atk: 430, def: 300, spd: 108, cr: 0.3, cd: 0.8 },
      talent: { name: 'So long as she exists', desc: `Every ultimate of another ally gathers 2 Thunderheads, every skill of the party 1, up to ${CLOUDS}. Each makes the first cut of her ultimate 65% ATK stronger.` },
      onAllyAct(b, me, src, kind) { if (src.machine) return; if (kind === 'ult' && src !== me) gather(b, me, 2); if (kind === 'skill') gather(b, me, 1); },
      onStart: (b, me) => gather(b, me, 3),
      basic: { name: 'Unhurried cut', target: 'enemy', desc: '240% ATK Thunder damage to one enemy.', run: (b, s, t) => one(b, s, t, 2.4, 'basic', 10) },
      enhanced: { name: 'Yamato, drawn', target: 'aoe', move: 'enhanced', free: true, desc: '835% ATK Thunder damage to all enemies. Costs no skill point.', run: (b, s) => all(b, s, 8.35, 'skill', 20) },
      skill: { name: 'Purple lightning', target: 'blast', desc: '615% ATK Thunder damage to one enemy and 310% to those beside it.', run: (b, s, t) => blast(b, s, t, 6.15, 3.1, 'skill', 20) },
      ult: { name: 'A single cut', target: 'aoe', desc: `630% ATK Thunder damage to all enemies, and 65% more for each Thunderhead, which are used up. Afterwards Yamato stays drawn: her next 2 skills are enhanced and hit all enemies.`,
        run(b, s) { const n = s.mem.marks || 0; mark(b, s, 0, CLOUDS); all(b, s, 6.3 + 0.65 * n, 'ult', 35); buff(b, s, 'enhanced', 'Yamato is drawn', undefined, undefined, { stacks: 2 }); } },
      passives: [
        { name: 'Storm over Harumasa', desc: 'Her crit damage rises by 35%, and her attacks ignore 15% of enemy DEF.', stats: { cd: 0.35 }, live: () => ({ defIgnore: 0.15 }) },
        { name: 'Her country does not need to be saved', desc: 'While she stands, all allies deal 20% more damage with ultimates, and with 3 or more people of Yamato in the party all allies also deal 15% more damage.', onStart: (b, me) => yamato.raiden.passives[1].rule(b), onTurn: (b, me) => yamato.raiden.passives[1].rule(b), rule(b) { const court = b.people().filter(h => yamato[h.key]).length > 2; party(b, h => buff(b, h, 'reign', 'Her reign', 2, { ultDmg: 0.2, ...(court ? { dmg: 0.15 } : {}) })); } }] },
  };
  Object.assign(root.Heroes, yamato);
  root.Yamato = { list: Object.keys(yamato), xing: ['tifeng', 'giri', 'fubuki', 'hikaru', 'yoru'], CLOUDS, EMBERS };
})(globalThis);
