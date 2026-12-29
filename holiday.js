// The event “No Holidays for Vanessa”: three characters who are only found on its banner, Happy Holidays, with holiday tickets. The battles of the event are at the end of this file.
// Santa Vanessa: her ultimate turns the ground into a snow zone. While it lies, she follows up on every attack of the others, and everybody hits harder with crits.
// Hot Choc Pim: a Tinkerer whose skill is worth using while the machine stands: then the machine attacks all enemies.
// The Will of Krampus: an amplifier for follow-up attacks with two skills. The first is free, starts the buff and gives an extra turn; the second can only be used while the buff lasts.
// A zone and a list work the same way (`hang`): the one who made it carries the effect with the turns, everybody else has the buff for exactly as long.
// Drawn in holiday-art.js, moves in holiday-moves.js, places in holiday-scenes.js, story in script16.js.
(function (root) {
  const { one, blast, all, party, buff } = root.HeroKit, { build, trait, together, built, machines } = root.Tinker, pc = n => Math.round(n * 100) + '%';
  const plain = (name, el, x = 1) => ({ name, target: 'enemy', desc: `${pc(x)} ATK ${el} damage to one enemy.`, run: (b, s, t) => one(b, s, t, x, 'basic', 10) });
  const works = (b, u, name, target, t, run) => t && b.act(u, { name, target, run }, t, 'machine');
  // ---------- a buff for everybody that lasts as long as the effect `k` on its owner ----------
  const share = (b, k, name, mods) => party(b, h => { if (!b.fx(h, k) && !b.fx(h, k + '_')) buff(b, h, k + '_', name, undefined, mods); });
  const hang = (b, me, k, name, turns, mods) => { buff(b, me, k, name, turns, mods); for (const h of b.S.units) h.fx = h.fx.filter(f => f.k !== k + '_'); share(b, k, name, mods); };
  const lift = (b, k) => { for (const h of b.S.units) { const f = h.fx.find(x => x.k === k + '_'); if (f) b.drop(h, f); } };
  const keeps = (k, name, mods) => ({ // the hooks that belong to it: newcomers get it too, and it goes with its owner
    onAllyAct(b, me) { if (b.fx(me, k)) share(b, k, name, mods); },
    onTurnEnd(b, me) { if (!b.fx(me, k)) lift(b, k); if (me.mem.extra) { me.mem.extra = false; b.advance(me, 1); } },
    onFall(b, me, u) { if (u === me) lift(b, k); return 0; } });

  // ---------- Santa Vanessa ----------
  const ZONE = { turns: 3, cd: 0.4, hit: 1.1 };
  root.Heroes.santa = { name: 'Santa Vanessa', title: 'Guild Master, on Overtime', type: 'Striker', role: 'dps', element: 'ice', maxEnergy: 120, lives: 'follow',
    stats: { hp: 760, atk: 440, def: 260, spd: 108, cr: 0.25, cd: 0.7 },
    talent: { name: 'No holidays', desc: `While her snow zone lies, she follows up on every attack of the other party members and their machines, for ${pc(ZONE.hit)} ATK Ice damage to the enemy they attacked.` },
    follow: { name: 'Express delivery', target: 'enemy', run: (b, s, t) => one(b, s, t, ZONE.hit, 'follow', 5) },
    ...keeps('snow', 'Snow zone', { cd: ZONE.cd }),
    onAllyAttack(b, me, src, t, kind) {
      if (src === me || kind === 'follow' || !b.fx(me, 'snow') || !b.canReact(me)) return;
      const foe = t.hp > 0 ? t : b.foes(me)[0]; if (foe) { b.act(me, root.Heroes.santa.follow, foe, 'follow'); b.gain(me, 4); }
    },
    basic: plain('Wrapped edge', 'Ice', 1.4),
    skill: { name: 'Down the chimney', target: 'blast', desc: '260% ATK Ice damage to one enemy and 130% to those beside it.', run: (b, s, t) => blast(b, s, t, 2.6, 1.3, 'skill', 20) },
    ult: { name: 'No holidays for anybody', target: 'aoe', desc: `360% ATK Ice damage to all enemies. Then a snow zone covers the ground for ${ZONE.turns} of her turns. In it, all allies deal ${pc(ZONE.cd)} more crit damage, and she follows up on every attack of the others.`,
      run(b, s) { hang(b, s, 'snow', 'Snow zone', ZONE.turns, { cd: ZONE.cd }); all(b, s, 3.6, 'ult', 30); } },
    wantUlt: (b, me) => (b.fx(me, 'snow')?.turns || 0) < 2,
    passives: [
      { name: 'Checked twice', desc: 'Her crit rate rises by 15%, and by another 15% in her snow zone.', stats: { cr: 0.15 }, live: (b, me) => b.fx(me, 'snow') ? { cr: 0.15 } : {} },
      { name: 'Next-day delivery', desc: 'She starts the battle with full energy. Every fifth follow-up also deals 140% ATK Ice damage to all enemies.', onStart: (b, me) => b.gain(me, me.maxEnergy),
        onAllyAct(b, me, src, kind) { if (src === me && kind === 'follow' && b.foes(me).length && (me.mem.sent = (me.mem.sent || 0) + 1) % 5 === 0) all(b, me, 1.4, 'follow', 5); } }] };

  // ---------- Hot Choc Pim ----------
  const ROUND = 1.7;
  machines.scarf = { name: 'Mister Kettle, in a scarf', kind: 'Heal', element: 'light', trait: true, live: built, stats: { hp: 0.9, atk: 1, def: 1, spd: 100 }, desc: 'Every turn he pours hot chocolate: 18% of his max HP for the most injured ally and 9% for all others.',
    ai: (b, u) => works(b, u, 'Hot chocolate', 'team', u, (b, s) => { const w = b.lowest(s); party(b, h => { b.heal(h, b.stat(s, 'hp') * (h === w ? 0.18 : 0.09)); buff(b, h, 'cocoa', 'Warm inside', 2, { cd: 0.2 }); }); }) };
  const make = build('Put the chocolate on', machines.scarf);
  root.Heroes.cocoa = { name: 'Hot Choc Pim', title: 'Head Elf, Self-Appointed', role: 'tinkerer', machine: 'scarf', element: 'light', maxEnergy: 120, trait, live: together,
    stats: { hp: 840, atk: 300, def: 295, spd: 102, res: 0.1 },
    talent: { name: 'Warm inside', desc: 'Everyone who drinks her machine’s hot chocolate also gains 20% crit damage for 2 turns.' },
    basic: plain('Marshmallow throw', 'Light'),
    skill: { ...make, desc: `Builds ${machines.scarf.name}, a machine with its own turns. ${machines.scarf.desc} While he stands, this skill makes him attack all enemies at once for ${pc(ROUND)} ATK Light damage, and repairs 20% of his HP.`,
      again: { name: 'A round for everybody', desc: `Mister Kettle attacks all enemies at once for ${pc(ROUND)} ATK Light damage, and 20% of his HP are repaired.` },
      run(b, s) { const m = b.machineOf(s); if (!m) return b.summon(s); b.heal(m, b.stat(m, 'hp') * 0.2); works(b, m, 'Scalding round', 'aoe', b.foes(m)[0], (b, x) => all(b, x, ROUND, 'machine', 15)); if (s.passives >= 2) party(b, h => b.heal(h, b.stat(m, 'hp') * 0.07)); } },
    wantSkill: (b, s) => !b.machineOf(s) || b.S.sp >= 3,
    ult: { name: 'Chocolate for the whole sky', target: 'team', desc: 'Heals all allies for 18% of her max HP and removes 1 debuff from each. Everybody deals 20% more damage for 2 turns.', run: (b, s) => party(b, h => { b.heal(h, b.stat(s, 'hp') * 0.18); b.cleanse(h); buff(b, h, 'sweet', 'Sugar rush', 2, { dmg: 0.2 }); }) },
    passives: [
      { name: 'Extra marshmallows', desc: 'Her max HP rises by 14% and her speed by 5%.', stats: { hp: 0.14, spd: 0.05 } },
      { name: 'Free refills', desc: 'Whenever Mister Kettle attacks, all allies recover 7% of his max HP.' }] };

  // ---------- The Will of Krampus ----------
  const LIST = { turns: 3, dmg: 0.9, cd: 0.6 };
  root.Heroes.krampus = { name: 'The Will of Krampus', title: 'What Is Naughty Will Be Found', type: 'Amplifier', role: 'amp', element: 'void', maxEnergy: 130,
    stats: { hp: 820, atk: 330, def: 290, spd: 106, cr: 0.1, cd: 0.5 },
    talent: { name: 'Every name on it', desc: `The list lasts for ${LIST.turns} turns of The Will of Krampus. While it does, the follow-up attacks of all allies deal ${pc(LIST.dmg)} more damage and ${pc(LIST.cd)} more crit damage.` },
    ...keeps('list', 'The list', { followDmg: LIST.dmg, followCd: LIST.cd }),
    basic: plain('Rattling chain', 'Void'),
    skill: { name: 'Read the list', target: 'team', free: true, desc: `Costs no skill point. Starts the list for ${LIST.turns} turns: the follow-up attacks of all allies deal ${pc(LIST.dmg)} more damage and ${pc(LIST.cd)} more crit damage. Then The Will of Krampus gets an extra turn. While the list lasts, Birch rod takes the place of this skill.`,
      run(b, s) { hang(b, s, 'list', 'The list', LIST.turns, { followDmg: LIST.dmg, followCd: LIST.cd }); s.mem.extra = true; } },
    enhanced: { name: 'Birch rod', move: 'enhanced', target: 'blast', second: true, when: (b, s) => !!b.fx(s, 'list'), desc: 'Can only be used while the list lasts. 210% ATK Void damage to one enemy and 105% to those beside it.', run: (b, s, t) => blast(b, s, t, 2.1, 1.05, 'skill', 20) },
    wantSkill: (b, s) => !b.fx(s, 'list') || b.S.sp >= 3,
    ult: { name: 'The night of Krampus', target: 'aoe', desc: '220% ATK Void damage to all enemies. For 2 turns they take 20% more damage.', run(b, s) { all(b, s, 2.2, 'ult', 20); b.foes(s).forEach(x => b.tryDebuff(s, x, 1, { k: 'naughty', name: 'Naughty', kind: 'debuff', turns: 2, mods: { vuln: 0.2 } })); } },
    passives: [
      { name: 'Long night', desc: 'Speed rises by 8% and max HP by 12%.', stats: { spd: 0.08, hp: 0.12 } },
      { name: 'Everybody gets something', desc: 'Whenever another ally strikes with a follow-up attack, The Will of Krampus gains 3 energy.', onAllyAct(b, me, src, kind) { if (src !== me && kind === 'follow') b.gain(me, 3); } }] };
  root.Holiday = { keys: ['santa', 'krampus', 'cocoa'], ZONE, LIST, ROUND };
})(globalThis);
