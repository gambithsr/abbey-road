// The eight Tinkerers of Aeria, the characters of act 4 so far, with all three passives.
// Their role is new: the skill builds a machine that takes its own turns (see "machines" in engine.js). While it stands,
// the skill only repairs it. A passive can have `machine`: bonuses that are built into the machine.
// Their drawings are in tinker-art.js and tinker-moves.js.
(function (root) {
  const { one, blast, all, party, buff, bestDps } = root.HeroKit;
  const PART = root.Combat.REPAIR, pc = n => Math.round(n * 100) + '%';
  const times = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const flurry = (b, s, t, n, mult, kind, tough) => times(n, () => one(b, s, t, mult, kind, tough / n));
  const plain = (name, el) => ({ name, target: 'enemy', desc: `100% ATK ${el} damage to one enemy.`, run: (b, s, t) => one(b, s, t, 1, 'basic', 10) });
  const twice = (name, el, mult) => ({ name, target: 'enemy', desc: `Hits one enemy twice for ${pc(mult)} ATK ${el} damage.`, run: (b, s, t) => flurry(b, s, t, 2, mult, 'basic', 10) });
  const machineOf = (b, s) => b.machineOf(s);
  const sooner = (b, u, part) => { if (u && u.hp > 0 && b.S.turn !== u.id) b.advance(u, part); };
  const weakest = (b, u) => b.foes(u).sort((x, y) => x.hp - y.hp)[0];
  // the skill is the same for all of them: build the machine, or repair it
  const build = (name, m) => ({ name, target: 'machine', desc: `Builds ${m.name}, a machine with its own turns. ${m.desc} While ${m.name} stands, this skill repairs ${pc(PART)} of its HP instead.`,
    again: { name: `Repair ${m.name}`, desc: `Gives ${m.name} back ${pc(PART)} of its HP.` },
    run(b, s) { const it = machineOf(b, s); if (it) b.heal(it, b.stat(it, 'hp') * PART); else b.summon(s); } });
  const wantSkill = (b, s) => { const m = machineOf(b, s); return !m || m.hp < b.stat(m, 'hp') * 0.45; };
  // what makes a party of tinkerers strong: they help each other build. Counted for every other tinkerer who stands
  const BOND = { dmg: 0.45, spd: 0.1, dr: 0.05 };
  const others = (b, id) => b.people().filter(h => h.id !== id && b.def(h).role === 'tinkerer').length;
  const trait = { name: 'Full workshop', desc: `For every other Tinkerer in the party, character and machine deal ${pc(BOND.dmg)} more damage and take ${pc(BOND.dr)} less. The machine is ${pc(BOND.spd)} faster.` };
  const together = (b, me) => { const n = others(b, me.id); return { dmg: n * BOND.dmg, dr: n * BOND.dr }; }, built = (b, m) => { const n = others(b, m.owner); return { dmg: n * BOND.dmg, dr: n * BOND.dr, spd: n * BOND.spd }; };
  const works = (b, u, name, target, t, run) => t && b.act(u, { name, target, run }, t, 'machine');

  // ---------- machines: `kind` is what they are for, `stats` are shares of the builder's HP, ATK and DEF plus the speed ----------
  const machines = {
    grumble: { name: 'Grumble', kind: 'Damage', element: 'fire', stats: { hp: 0.8, atk: 1, def: 1, spd: 96 }, desc: 'Every turn the steam cannon fires at all enemies for 140% ATK Fire damage.',
      ai: (b, u) => works(b, u, 'Broadside', 'aoe', b.foes(u)[0], (b, s) => all(b, s, 1.4, 'machine', 12)) },
    tick: { name: 'Sir Tick', kind: 'Damage', element: 'physical', stats: { hp: 0.65, atk: 1, def: 0.9, spd: 120 }, desc: 'Every turn the fencing automaton hits one enemy 3 times for 58% ATK Physical damage.',
      ai: (b, u) => works(b, u, 'Clockwork lunge', 'enemy', b.autoTarget(u), (b, s, t) => flurry(b, s, t, 3, 0.58, 'machine', 10)),
      follow: { name: 'In step', target: 'enemy', run: (b, s, t) => one(b, s, t, 0.5, 'follow', 5) } },
    prisma: { name: 'Prisma', kind: 'Support', element: 'light', stats: { hp: 0.65, atk: 1, def: 0.9, spd: 104 }, desc: 'Every turn the floating lens gives all allies 24% more damage for 2 turns.',
      ai: (b, u) => works(b, u, 'In the best light', 'team', u, (b, s) => party(b, h => { const o = b.unit(s.owner); buff(b, h, 'prism', 'Best light', 2, { dmg: 0.24, cr: 0.08, ...(o.passives >= 1 ? { cd: 0.16 } : {}) }); })) },
    peep: { name: 'Peep', kind: 'Support', element: 'wind', stats: { hp: 0.55, atk: 1, def: 0.8, spd: 116 }, desc: 'Every turn the wind-up bird moves the strongest attacker 40% forward in the turn order and gives them 20% more ATK for 2 turns.',
      ai(b, u) { const o = b.unit(u.owner), t = bestDps(b, o); works(b, u, 'Rise and shine', 'ally', t, (b, s, x) => { buff(b, x, 'peep', 'Wide awake', 2, { atk: 0.2 }); sooner(b, x, 0.4); if (o.passives >= 2) b.gain(x, 8); }); } },
    requiem: { name: 'Requiem', kind: 'Debuff', element: 'spectral', stats: { hp: 0.75, atk: 1, def: 1, spd: 102 }, desc: 'Every turn the walking organ hits all enemies for 40% ATK Spectral damage. Its tones lower their DEF by 24% and their damage by 14% alternately, for 2 turns.',
      ai(b, u) { const low = u.n % 2, turns = b.unit(u.owner).passives >= 2 ? 3 : 2; works(b, u, low ? 'Low notes' : 'High notes', 'aoe', b.foes(u)[0], (b, s) => { all(b, s, 0.4, 'machine', 5); for (const x of b.foes(s)) b.tryDebuff(s, x, 1, low ? { k: 'lownote', name: 'Low notes', kind: 'debuff', turns, mods: { weaken: 0.14 } } : { k: 'highnote', name: 'High notes', kind: 'debuff', turns, mods: { def: -0.24 } }); }); } },
    rampart: { name: 'Old Rampart', kind: 'Shield', element: 'ice', taunt: 12, stats: { hp: 1.1, atk: 1, def: 1.3, spd: 98 }, desc: 'Every turn the walking gate shields all allies for 14% of its max HP for 2 turns. Enemies attack it more often.',
      ai: (b, u) => works(b, u, 'Raise the wall', 'team', u, (b, s) => { party(b, h => buff(b, h, 'gate', 'Behind the wall', 2, undefined, { shield: Math.round(b.stat(s, 'hp') * 0.14) })); if (b.unit(s.owner).passives >= 2) { const h = b.people().find(x => x.fx.some(f => f.kind !== 'buff')); if (h) b.cleanse(h); } }) },
    kettle: { name: 'Mister Kettle', kind: 'Heal', element: 'fire', stats: { hp: 0.9, atk: 1, def: 1, spd: 100 }, desc: 'Every turn the walking teapot heals the most injured ally for 20% of its max HP and all others for 10%.',
      ai: (b, u) => works(b, u, 'Fresh cup', 'team', u, (b, s) => { const w = b.lowest(s); party(b, h => { b.heal(h, b.stat(s, 'hp') * (h === w ? 0.2 : 0.1)); buff(b, h, 'sugar', 'Sugar lump', 2, { atk: 0.1 }); }); }) },
    stormglass: { name: 'Stormglass', kind: 'Cataclysm', element: 'void', storms: true, stats: { hp: 0.7, atk: 1, def: 0.9, spd: 102 }, desc: 'Every turn the storm in the jar hits all enemies for 75% ATK Void damage and fills their cataclysm meters by 25 more.',
      ai: (b, u) => works(b, u, 'Rising pressure', 'aoe', b.foes(u)[0], (b, s) => { all(b, s, 0.75, 'machine', 5); for (const x of b.foes(s)) b.charge(x, 25); }) },
  };
  const { grumble, tick, prisma, peep, requiem, rampart, kettle, stormglass } = machines;

  const tinker = {
    // ---------- machines that attack ----------
    hagen: { name: 'Hagen', title: 'Master of the Sky Cannons of Aeria', role: 'tinkerer', machine: 'grumble', element: 'fire', maxEnergy: 130,
      stats: { hp: 900, atk: 430, def: 330, spd: 96, cr: 0.2, cd: 0.6 },
      talent: { name: 'Powder and patience', desc: 'Grumble’s shots have a 100% base chance to Burn an enemy for 2 turns (35% ATK Fire damage each turn).' },
      onAllyAttack(b, me, src, t, kind) { if (src.owner === me.id && kind === 'machine') for (const x of b.foes(me)) b.tryDebuff(src, x, 1, { k: 'burn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.35, scaled: true, turns: 2 }); },
      basic: plain('Anvil fist', 'Fire'),
      skill: build('Roll out!', grumble), wantSkill,
      ult: { name: 'Everything at once', target: 'aoe', desc: '220% ATK Fire damage to all enemies. Then Grumble fires at once.', run(b, s) { all(b, s, 2.2, 'ult', 20); b.workMachine(machineOf(b, s)); } },
      passives: [
        { name: 'Double charge', desc: 'Grumble has 20% more ATK.', machine: { atk: 0.2 } },
        { name: 'Reload!', desc: 'After his basic attack Grumble’s next turn comes 25% sooner.', onAllyAttack(b, me, src, t, kind) { if (src === me && kind === 'basic') sooner(b, machineOf(b, me), 0.25); } }] },

    lucien: { name: 'Lucien', title: 'Duelist of the Silver Clock', role: 'tinkerer', machine: 'tick', element: 'physical', maxEnergy: 110,
      stats: { hp: 720, atk: 380, def: 260, spd: 108, cr: 0.25, cd: 0.6 },
      talent: { name: 'In step', desc: 'When Lucien attacks, Sir Tick strikes the same enemy as a follow-up for 50% ATK.' },
      onAllyAttack(b, me, src, t, kind) { const m = machineOf(b, me); if (src !== me || !m || !b.canReact(m)) return; const foe = t.hp > 0 ? t : weakest(b, me); if (foe) b.act(m, tick.follow, foe, 'follow'); },
      basic: twice('Quick hands', 'Physical', 0.55),
      skill: build('Wind the spring', tick), wantSkill,
      ult: { name: 'Pas de deux', target: 'enemy', desc: 'Hits one enemy 5 times for 66% ATK Physical damage. Then Sir Tick attacks at once.', run(b, s, t) { flurry(b, s, t, 5, 0.66, 'ult', 30); b.workMachine(machineOf(b, s)); } },
      passives: [
        { name: 'Jewelled bearings', desc: 'His crit rate rises by 10%. Sir Tick has 25% more crit damage.', stats: { cr: 0.1 }, machine: { cd: 0.25 } },
        { name: 'Overwound', desc: 'Sir Tick is 12% faster and has 10% more ATK.', machine: { spd: 0.12, atk: 0.1 } }] },

    // ---------- machines that support ----------
    florian: { name: 'Florian', title: 'Lens Grinder of the Cloud Lighthouse', role: 'tinkerer', machine: 'prisma', element: 'light', maxEnergy: 120,
      stats: { hp: 760, atk: 320, def: 290, spd: 106, cr: 0.1 },
      talent: { name: 'Flattering light', desc: 'Prisma’s light also gives 8% more crit rate.' },
      basic: plain('Focused ray', 'Light'),
      skill: build('Perfect angle', prisma), wantSkill,
      ult: { name: 'Golden hour', target: 'team', desc: 'All allies gain 28% ATK and take 10% less damage for 2 turns.', run: (b, s) => party(b, h => buff(b, h, 'golden', 'Golden hour', 2, { atk: 0.28, dr: 0.1 })) },
      passives: [
        { name: 'Polished to a shine', desc: 'Prisma’s light also gives 16% more crit damage.' },
        { name: 'Burning glass', desc: 'Enemies hit by Florian take 12% more damage for 2 turns.', onAllyAttack(b, me, src, t) { if (src === me && t.hp > 0) b.tryDebuff(me, t, 1.2, { k: 'focus', name: 'Burning glass', kind: 'debuff', turns: 2, mods: { vuln: 0.12 } }); } }] },

    wren: { name: 'Wren', title: 'Youngest Pilot of the Cloud Harbour', role: 'tinkerer', machine: 'peep', element: 'wind', maxEnergy: 120,
      stats: { hp: 720, atk: 310, def: 270, spd: 110, res: 0.1 },
      talent: { name: 'Wind it up', desc: 'After her basic attack Peep’s next turn comes 25% sooner.' },
      onAllyAttack(b, me, src, t, kind) { if (src === me && kind === 'basic') sooner(b, machineOf(b, me), 0.25); },
      basic: plain('Paper plane', 'Wind'),
      skill: build('Wake up, Peep!', peep), wantSkill,
      ult: { name: 'Everybody aboard!', target: 'team', desc: 'Moves everyone else 30% forward in the turn order. All allies are 12% faster for 2 turns.', run: (b, s) => party(b, h => { buff(b, h, 'aboard', 'Tailwind', 2, { spd: 0.12 }); if (h !== s) sooner(b, h, 0.3); }) },
      passives: [
        { name: 'Light as a feather', desc: 'Her speed rises by 8%, Peep’s by 6%.', stats: { spd: 0.08 }, machine: { spd: 0.06 } },
        { name: 'A crumb for later', desc: 'The ally Peep wakes up also gains 8 energy.' }] },

    // ---------- a machine that weakens enemies ----------
    octavia: { name: 'Octavia', title: 'Organ Builder of the Quiet Opera', role: 'tinkerer', machine: 'requiem', element: 'spectral', maxEnergy: 120,
      stats: { hp: 790, atk: 345, def: 290, spd: 103, cr: 0.15, ehr: 0.2 },
      talent: { name: 'Trained ear', desc: 'She and Requiem deal 6% more damage for every debuff on the enemy, up to 4.' },
      dmgVs: (b, me, u) => 0.06 * Math.min(4, u.fx.filter(f => f.kind !== 'buff').length),
      basic: plain('Tuning fork', 'Spectral'),
      skill: build('Take your seats', requiem), wantSkill,
      ult: { name: 'Last movement', target: 'aoe', desc: '165% ATK Spectral damage to all enemies. For 2 turns they are 10% slower and take 14% more damage.', run(b, s) { all(b, s, 1.65, 'ult', 20); for (const x of b.foes(s)) b.tryDebuff(s, x, 1.2, { k: 'encore', name: 'Last movement', kind: 'debuff', turns: 2, mods: { spd: -0.1, vuln: 0.14 } }); } },
      passives: [
        { name: 'Perfect pitch', desc: 'Her ATK rises by 12% and her effect hit rate by 20%.', stats: { atk: 0.12, ehr: 0.2 } },
        { name: 'Sustained note', desc: 'Requiem’s tones last 1 turn longer.' }] },

    // ---------- machines that protect ----------
    brannoc: { name: 'Brannoc', title: 'Gatekeeper of the Cloud Wall', role: 'tinkerer', machine: 'rampart', element: 'ice', maxEnergy: 120,
      stats: { hp: 960, atk: 315, def: 370, spd: 97, res: 0.15 },
      talent: { name: 'Cold iron', desc: 'Enemies that attack Old Rampart are 12% slower for 2 turns.' },
      onAllyHurt(b, me, u, foe) { if (u.owner === me.id && foe?.hp > 0) b.tryDebuff(me, foe, 1.2, { k: 'coldiron', name: 'Cold iron', kind: 'debuff', turns: 2, mods: { spd: -0.12 } }); },
      basic: plain('Shoulder check', 'Ice'),
      skill: build('Close the gate', rampart), wantSkill,
      ult: { name: 'Nobody gets past me', target: 'aoe', desc: '130% ATK Ice damage to all enemies. All allies take 22% less damage for 2 turns.', run(b, s) { all(b, s, 1.3, 'ult', 20); party(b, h => buff(b, h, 'nopass', 'Nobody passes', 2, { dr: 0.22 })); } },
      passives: [
        { name: 'Built to last', desc: 'His max HP and DEF rise by 12%, and Old Rampart’s max HP by 10%.', stats: { hp: 0.12, def: 0.12 }, machine: { hp: 0.1 } },
        { name: 'Shelter from the storm', desc: 'Old Rampart also removes 1 debuff from an ally every turn.' }] },

    pim: { name: 'Pim', title: 'Smallest Apprentice, Biggest Teapot', role: 'tinkerer', machine: 'kettle', element: 'fire', maxEnergy: 120,
      stats: { hp: 860, atk: 290, def: 300, spd: 101, res: 0.1 },
      talent: { name: 'Sugar lump', desc: 'Everyone healed by Mister Kettle also gains 10% ATK for 2 turns.' },
      basic: plain('Hot splash', 'Fire'),
      skill: build('Put the kettle on', kettle), wantSkill,
      ult: { name: 'Tea for the whole sky', target: 'team', desc: 'Heals all allies for 20% of her max HP and removes 1 debuff from each.', run: (b, s) => party(b, h => { b.heal(h, b.stat(s, 'hp') * 0.2); b.cleanse(h); }) }, wantUlt: b => b.people().some(h => h.hp < b.stat(h, 'hp') * 0.7),
      passives: [
        { name: 'Extra sugar', desc: 'Her max HP rises by 14% and her speed by 5%.', stats: { hp: 0.14, spd: 0.05 } },
        { name: 'Not without my tea', desc: 'Once per battle, when an ally would fall while Mister Kettle stands, they stay up with 30% HP.',
          onFall(b, me, u) { const m = machineOf(b, me); if (me.mem.saved || !m) return 0; me.mem.saved = true; b.act(m, { name: 'Not without my tea', target: 'ally', run: (b, s, t) => b.heal(t, b.stat(t, 'hp') * 0.3, true) }, u, 'follow'); return 1; } }] },

    // ---------- a machine for cataclysms ----------
    isaura: { name: 'Isaura', title: 'Keeper of the Storm in the Jar', role: 'tinkerer', machine: 'stormglass', element: 'void', maxEnergy: 120,
      stats: { hp: 780, atk: 435, def: 280, spd: 105, cr: 0.2, cd: 0.6 },
      talent: { name: 'Glass and thunder', desc: 'She has a cataclysm skill, so enemies have a cataclysm meter. Her hits and Stormglass’s hits fill it almost twice as fast as others.' },
      basic: twice('Static', 'Void', 0.55),
      skill: build('Uncork the sky', stormglass), wantSkill,
      ult: { name: 'Falling barometer', target: 'aoe', desc: '190% ATK Void damage to all enemies and fills their cataclysm meters by 25.', run(b, s) { all(b, s, 1.9, 'ult', 20); for (const x of b.foes(s)) b.charge(x, 25); } },
      cataclysm: { name: 'The jar breaks', target: 'aoe', desc: '250% ATK Void damage to the enemy with the full meter and 145% to all others.', run(b, s, t) { for (const x of b.foes(s)) one(b, s, x, x === t ? 2.5 : 1.45, 'cataclysm', x === t ? 20 : 10); } },
      passives: [
        { name: 'High voltage', desc: 'Her ATK rises by 12%.', stats: { atk: 0.12 } },
        { name: 'Eye of the storm', desc: 'After her cataclysm skill Stormglass’s next turn comes 30% sooner.', onAllyAct(b, me, src, kind) { if (src === me && kind === 'cataclysm') sooner(b, machineOf(b, me), 0.3); } }] },
  };
  requiem.dmgVs = (b, m, u) => tinker.octavia.dmgVs(b, m, u);
  for (const t of Object.values(tinker)) Object.assign(t, { trait, live: together });
  for (const m of Object.values(machines)) Object.assign(m, { trait, live: built });
  Object.assign(root.Heroes, tinker);
  root.Tinker = { keys: Object.keys(tinker), machines, BOND, build, wantSkill, trait, together, built }; // echo.js uses the last ones
})(globalThis);
