// Enemies and their behaviour. Stats are for level 40; the story sets each fight's level.
(function (root) {
  const heroes = root.Heroes;
  // ---------- building blocks for enemy turns ----------
  const hurt = (b, foe, l) => { for (const h of b.side('hero')) for (const x of l) b.hook(h, 'onAllyHurt', x, foe); };
  const act = (b, u, name, t, shape, kind = 'basic') => b.emit('act', u, { name, kind, target: t.id, shape, el: b.def(u).element });
  const land = (b, u, t, mult, fx, more) => { b.hit(u, t, { mult, kind: 'basic', ...more }); if (fx) b.tryDebuff(u, t, fx[0], fx[1]); if (b.def(u).drain && t.hp > 0) b.drain(t, b.def(u).drain); };
  const strike = (b, u, name, mult, fx, t = b.pickHero()) => { act(b, u, name, t, 'enemy'); land(b, u, t, mult, fx); hurt(b, u, [t]); return t; };
  const pierce = (b, u, name, mult, side, fx) => { const t = b.pickHero(), adj = b.adjacent(t); act(b, u, name, t, 'blast'); land(b, u, t, mult, fx); adj.forEach(x => land(b, u, x, side, null, { hitEnergy: 5 })); hurt(b, u, [t, ...adj]); };
  const sweep = (b, u, name, mult, fx) => { const all = b.foes(u); act(b, u, name, all[0], 'aoe', 'skill'); all.forEach(t => land(b, u, t, mult, fx, { hitEnergy: 5 })); hurt(b, u, all); };
  const help = (b, u, name, t = u) => act(b, u, name, t, 'ally', 'skill');
  const charge = (b, u, text) => { u.mem.charging = true; b.emit('note', u, { text, charge: true }); };
  const stopCharge = text => (b, u) => { if (u.mem.charging) { u.mem.charging = false; u.n++; b.emit('note', u, { text }); } };
  const rage = (name, mods) => (b, u) => { if (!u.mem.rage && u.hp < b.stat(u, 'hp') / 2) { u.mem.rage = true; b.emit('note', u, { text: name + '!' }); b.addFx(u, { k: 'rage', name, kind: 'buff', mods }); } }; // once below half HP
  const buff = (b, t, k, name, turns, mods, more) => b.addFx(t, { k, name, kind: 'buff', turns, mods, ...more });
  // effects: [base chance, effect]
  const turns = (k, form) => b => { const h = b.S.units.find(x => x.key === k); if (h) b.become(h, form); }; // somebody finds a new form when a boss changes
  const BLEED = c => [c, { k: 'rend', name: 'Bleed', kind: 'dot', el: 'physical', dot: 0.3, scaled: true, turns: 2 }];
  const BURN = c => [c, { k: 'bossburn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.25, scaled: true, turns: 2 }];
  const CHILL = c => [c, { k: 'chill', name: 'Chill', kind: 'debuff', turns: 2, mods: { spd: -0.15 } }];
  const FREEZE = c => [c, { k: 'freeze', name: 'Freeze', kind: 'cc', skip: true, turns: 1, el: 'ice' }];
  const HEX = c => [c, { k: 'hex', name: 'Hex', kind: 'debuff', turns: 2, mods: { atk: -0.25 } }];
  const SUNDER = c => [c, { k: 'sunder', name: 'Sundered', kind: 'debuff', turns: 2, mods: { def: -0.3 } }];
  const SHEAR = (c, stacks) => [c, { k: 'bossgale', name: 'Wind Shear', kind: 'dot', el: 'wind', dot: 0.12, scaled: true, turns: 2, stacks, maxStacks: 5 }];
  const STICKY = c => [c, { k: 'sticky', name: 'Sticky', kind: 'debuff', turns: 2, mods: { spd: -0.18 } }];
  const BLIGHT = c => [c, { k: 'blight', name: 'Affliction', kind: 'dot', el: 'void', dot: 0.28, scaled: true, turns: 2 }];
  const E = (name, element, weak, tough, hp, atk, spd, ai, more) => ({ name, element, weak, tough, stats: { hp, atk, spd, res: 0.1 }, ai, ...more });

  const enemies = {
    // ---------- area 1: forest ----------
    raider: E('Goblin raider', 'physical', ['physical', 'fire', 'wind'], 20, 1900, 215, 96, (b, u) => u.n % 3 === 2 ? strike(b, u, 'Reckless chop', 1.5) : strike(b, u, 'Hatchet', 1)),
    archer: E('Goblin archer', 'physical', ['physical', 'spectral', 'ice'], 20, 1500, 205, 104, (b, u) => u.n % 2 ? strike(b, u, 'Finishing arrow', 1.2, null, b.lowest(b.side('hero')[0])) : strike(b, u, 'Loose arrow', 0.9)),
    shaman: E('Goblin shaman', 'spectral', ['spectral', 'ice', 'light'], 20, 1750, 190, 90, (b, u) => u.n % 2 ? sweep(b, u, 'Mire breath', 0.6) : strike(b, u, 'Hex', 0.8, HEX(1))),
    boar: E('Wild boar', 'physical', ['physical', 'wind', 'fire'], 20, 2000, 200, 98, (b, u) => u.n % 2 ? strike(b, u, 'Gore', 1.4) : strike(b, u, 'Headbutt', 0.8)),
    boarking: E('The Boar King', 'physical', ['physical', 'spectral', 'wind'], 60, 9000, 225, 100, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return strike(b, u, 'Royal stampede', 3); }
      const s = u.n % 4;
      if (s === 0) return strike(b, u, 'Tusk toss', 1.2, BLEED(0.7));
      if (s === 1) return sweep(b, u, 'Trample', 0.6);
      if (s === 2) { help(b, u, 'War squeal'); return b.allies(u).forEach(x => buff(b, x, 'squeal', 'War squeal', 2, { atk: 0.25 })); }
      charge(b, u, 'Scraping the ground. Break it!');
    }, { elite: true, onTurn: rage('Cornered', { atk: 0.25, spd: 0.2 }), onBroken: stopCharge('Stampede stopped') }),

    // ---------- area 2: attacked village ----------
    skeleton: E('Ice skeleton', 'ice', ['fire', 'physical', 'light'], 20, 2000, 210, 94, (b, u) => strike(b, u, 'Frozen blade', 1, u.n % 2 ? CHILL(0.8) : null)),
    wolf: E('Dire wolf', 'physical', ['physical', 'fire', 'spectral'], 20, 1600, 200, 118, (b, u) => strike(b, u, 'Rend', 0.9, u.n % 2 ? BLEED(0.8) : null)),
    bat: E('Frost bat', 'ice', ['fire', 'wind', 'spectral'], 10, 1200, 170, 125, (b, u) => { const t = strike(b, u, 'Chilling bite', 0.8, CHILL(0.3)); if (u.hp > 0 && t) b.heal(u, b.stat(u, 'hp') * 0.08); }),
    wyrmling: E('Baby wyrm', 'ice', ['fire', 'physical', 'void'], 30, 3000, 205, 100, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Little blizzard', 0.7, CHILL(0.5)) : strike(b, u, 'Snap', 1.1)),
    wyrm: E('The Medi-wyrm', 'ice', ['fire', 'spectral', 'physical'], 80, 13000, 240, 104, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Absolute winter', 1.75, CHILL(1)); }
      const s = u.n % 5;
      if (s === 0) return pierce(b, u, 'Tail lash', 1.2, 0.6);
      if (s === 1) return sweep(b, u, 'Frost breath', 0.65, CHILL(0.6));
      if (s === 2) return strike(b, u, 'Icebound bite', 1.2, FREEZE(0.6));
      if (s === 3) return strike(b, u, 'Claw', 1.4, SUNDER(0.8));
      charge(b, u, 'Drawing in the cold. Break it!');
    }, { elite: true, onTurn: rage('Winter fury', { atk: 0.2, spd: 0.2 }), onBroken: stopCharge('Winter broken') }),

    // ---------- area 3: knightly capital ----------
    soldier: E('Footman', 'physical', ['ice', 'physical', 'void'], 20, 2100, 215, 99, (b, u) => u.n % 3 === 2 ? strike(b, u, 'Shield bash', 1.1, SUNDER(0.7)) : strike(b, u, 'Sword drill', 1)),
    crossbow: E('Crossbowman', 'physical', ['wind', 'fire', 'spectral'], 20, 1700, 225, 106, (b, u) => u.n % 2 ? pierce(b, u, 'Piercing bolt', 1.1, 0.5) : strike(b, u, 'Quarrel', 1)),
    shield: E('Shieldbearer', 'physical', ['spectral', 'light', 'ice'], 40, 2800, 180, 88, (b, u) => { if (u.n % 2) return strike(b, u, 'Shove', 1); help(b, u, 'Shield wall'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Shield wall', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.12) })); }),
    lancer: E('Lancer', 'wind', ['ice', 'wind', 'void'], 30, 2200, 230, 102, (b, u) => u.n % 2 ? pierce(b, u, 'Lance charge', 1.2, 0.6) : strike(b, u, 'Thrust', 1)),
    chaplain: E('Chaplain', 'light', ['void', 'physical', 'fire'], 20, 1800, 185, 95, (b, u) => {
      const t = b.lowest(u); if (t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'Field prayer', t); return b.heal(t, b.stat(u, 'hp') * 0.35); }
      strike(b, u, 'Censure', 0.9, HEX(0.7));
    }),
    captain: E('Knight captain', 'light', ['ice', 'spectral', 'fire'], 50, 4800, 235, 104, (b, u) => {
      if (u.n % 3 === 0 && b.allies(u).length > 1) { const t = b.allies(u).filter(x => x !== u)[0]; help(b, u, 'Give orders', t); buff(b, t, 'orders', 'Orders', 2, { atk: 0.3 }); return b.advance(t, 1); }
      u.n % 3 === 1 ? pierce(b, u, 'Banner strike', 1.2, 0.6) : strike(b, u, 'Judgement', 1.5);
    }),
    fixBoss: E('Fix, 3rd of the 8 Generals', 'fire', ['ice', 'physical', 'wind'], 80, 11000, 215, 108, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Phoenix dance', 1.7, BURN(1)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Palm flame', 1.1, BURN(1));
      if (s === 1) return pierce(b, u, 'Fire ribbon', 1.1, 0.6);
      if (s === 2) { help(b, u, 'Show me more!'); b.side('hero').forEach(h => b.gain(h, 15)); return b.advance(u, 0.4); } // she cheers for the other side
      if (s === 3) return sweep(b, u, 'Rising heat', 0.65);
      charge(b, u, 'Raising the phoenix. Break her!');
    }, { elite: true, big: true, onBroken: stopCharge('The phoenix scatters') }),
    felisBoss: E('Felis, 5th of the 8 Generals', 'wind', ['ice', 'fire', 'spectral'], 90, 11000, 215, 112, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Eightfold tempest', 1.7, SHEAR(1, 2)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Spear thrust', 1.1, SHEAR(1, 1));
      if (s === 1) return pierce(b, u, 'Sweeping gale', 1.1, 0.6);
      if (s === 2) return strike(b, u, 'Guard break', 1.3, SUNDER(1));
      if (s === 3) { help(b, u, 'General’s stance'); buff(b, u, 'stance', 'General’s stance', 2, { atk: 0.2, dr: 0.15 }); return b.advance(u, 0.3); }
      charge(b, u, 'Gathering the eight winds. Break him!');
    }, { elite: true, big: true, phases: 2, becomes: 'v_felisBoss', phaseText: 'A void arrow strikes Felis!', onBroken: stopCharge('Tempest scattered'), phaseStats: u => ({ hp: u.base.hp * 1.15, atk: u.base.atk * 1.1, spd: u.base.spd * 1.12 }),
      onPhase(b) { // Fein is killed here. If he is fighting, he stays down and the others fight on for him
        const f = b.S.units.find(h => h.key === 'fein'); if (!f) return;
        b.lose(f); b.side('hero').forEach(h => b.addFx(h, { k: 'ember', name: 'Fein’s ember', kind: 'buff', mods: { dmg: 0.35 } }));
      } }),
    v_felisBoss: E('Voided Felis', 'void', ['light', 'ice', 'fire', 'spectral'], 90, 11000, 215, 112, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Hollow tempest', 1.7, SHEAR(1, 2)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Void lance', 1.1, SHEAR(1, 1));
      if (s === 1) return pierce(b, u, 'Dead wind', 1.1, 0.6);
      if (s === 2) return sweep(b, u, 'Black cyclone', 0.6, SHEAR(0.8, 1));
      if (s === 3) { help(b, u, 'Empty stance'); buff(b, u, 'stance', 'Empty stance', 2, { atk: 0.2, dr: 0.15 }); return b.advance(u, 0.5); }
      charge(b, u, 'The eight winds turn black. Break him!');
    }, { elite: true, big: true, phases: 2, actions: () => 2, drain: 4, onBroken: stopCharge('Tempest scattered') }),

    // ---------- area 4: voidspace ----------
    vartyesBoss: E('Voided Vartyes', 'void', ['light', 'physical', 'spectral', 'fire'], 100, 14000, 225, 116, (b, u) => {
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'The last joke', 1.8, HEX(1)); }
      const s = u.n % 6;
      if (s === 0) return strike(b, u, 'Demon claw', 1.2, SUNDER(0.8));
      if (s === 1) return pierce(b, u, 'Razor deck', 1.1, 0.7);
      if (s === 2) { sweep(b, u, 'Void laughter', two ? 0.7 : 0.55); if (two && b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'Stole a skill point' }); } return; }
      if (s === 3) return strike(b, u, 'Shackle of nothing', 1, [0.8, { k: 'shackle', name: 'Shackled', kind: 'debuff', turns: 2, mods: { spd: -0.25 } }]);
      if (s === 4) { help(b, u, 'Reshuffle'); buff(b, u, 'reshuffle', 'Reshuffle', 2, { atk: 0.25 }); return b.advance(u, two ? 0.5 : 0.3); }
      charge(b, u, 'Holding the final card. Break him!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, drain: 5, phaseText: 'The void deals the last hand!', onBroken: stopCharge('The card burns away'), phaseStats: u => ({ hp: u.base.hp * 1.2, atk: u.base.atk * 1.1, spd: u.base.spd * 1.1 }) }),

    // ---------- act 2: the Thal Kingdom ----------
    hoplite: E('Hoplite', 'physical', ['light', 'fire', 'void'], 30, 2500, 210, 98, (b, u) => { if (u.n % 3 !== 2) return strike(b, u, 'Spear thrust', 1); help(b, u, 'Shield wall'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Shield wall', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.1) })); }),
    peltast: E('Peltast', 'physical', ['wind', 'light', 'ice'], 20, 1800, 220, 110, (b, u) => u.n % 2 ? pierce(b, u, 'Heavy javelin', 1.1, 0.5) : strike(b, u, 'Javelin', 1)),
    satyr: E('Satyr', 'wind', ['fire', 'physical', 'spectral'], 20, 2000, 205, 108, (b, u) => { if (u.n % 3 === 1 && b.allies(u).length > 1) { help(b, u, 'Wild pipes'); return b.allies(u).forEach(x => buff(b, x, 'squeal', 'Wild pipes', 2, { atk: 0.2 })); } strike(b, u, 'Horn butt', 1.1); }),
    harpy: E('Harpy', 'wind', ['ice', 'light', 'spectral'], 20, 1700, 200, 122, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Shriek', 0.5, HEX(0.4)) : strike(b, u, 'Talons', 0.95, SHEAR(0.6, 1))),
    cyclops: E('Cyclops', 'physical', ['spectral', 'fire', 'wind'], 50, 5200, 245, 88, (b, u) => { if (u.mem.charging) { u.mem.charging = false; return pierce(b, u, 'Falling boulder', 1.9, 0.9); } if (u.n % 3 === 1) return charge(b, u, 'Lifting a boulder. Break it!'); strike(b, u, 'Club', 1.3, SUNDER(0.5)); }, { onBroken: stopCharge('The boulder drops') }),
    shade: E('Shade', 'spectral', ['light', 'void', 'fire'], 20, 1700, 205, 112, (b, u) => u.n % 2 ? strike(b, u, 'Grave chill', 0.9, CHILL(0.6)) : strike(b, u, 'Hollow touch', 0.95), { drain: 4 }),
    gorgon: E('Gorgon', 'void', ['light', 'ice', 'physical'], 30, 2700, 215, 101, (b, u) => u.n % 3 === 2 ? strike(b, u, 'Stone gaze', 0.8, [0.55, { k: 'stone', name: 'Petrified', kind: 'cc', skip: true, turns: 1, el: 'physical' }]) : u.n % 3 ? sweep(b, u, 'Snake bites', 0.5) : strike(b, u, 'Venom', 0.9, BLEED(0.7))),
    priestess: E('Temple priestess', 'light', ['void', 'spectral', 'wind'], 30, 2300, 195, 100, (b, u) => {
      const t = b.lowest(u); if (u.n % 2 && t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'Libation', t); return b.heal(t, b.stat(u, 'hp') * 0.25); }
      strike(b, u, 'Sacred flame', 1, BURN(0.6));
    }),
    hydra: E('The Hydra', 'ice', ['fire', 'light', 'physical', 'wind'], 90, 14500, 225, 104, (b, u) => { // the more it is hurt, the more heads bite
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Flood of venom', 1.7, BLEED(1)); }
      const s = u.n % 4, heads = u.hp < b.stat(u, 'hp') * 0.35 ? 4 : u.hp < b.stat(u, 'hp') * 0.7 ? 3 : 2;
      if (s === 0 || s === 2) { for (let i = 0; i < heads && b.side('hero').length; i++) strike(b, u, 'Many heads', 0.62); return; }
      if (s === 1) return sweep(b, u, 'Lashing tail', 0.65, SUNDER(0.4));
      charge(b, u, 'All heads rise. Break it!');
    }, { elite: true, big: true, onBroken: stopCharge('The heads sink down') }),
    minotaur: E('The Minotaur', 'physical', ['light', 'spectral', 'ice', 'void'], 100, 15000, 240, 100, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return pierce(b, u, 'Charge through the walls', 2.3, 1.2); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Axe blow', 1.3, SUNDER(0.8));
      if (s === 1) return pierce(b, u, 'Wide swing', 1.1, 0.7);
      if (s === 2) { help(b, u, 'Bellow'); buff(b, u, 'squeal', 'Bellow', 2, { atk: 0.25 }); return b.advance(u, 0.4); }
      if (s === 3) return sweep(b, u, 'Stomp', 0.7);
      charge(b, u, 'Lowering the horns. Break it!');
    }, { elite: true, big: true, onTurn: rage('Blood on the walls', { atk: 0.2, spd: 0.25 }), onBroken: stopCharge('The charge fails') }),
    talos: E('Talos, the Bronze Giant', 'fire', ['ice', 'light', 'wind', 'physical'], 110, 15000, 225, 102, (b, u) => {
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, two ? 'Molten heart' : 'Falling bronze', 1.8, BURN(1)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Bronze fist', 1.3, SUNDER(0.7));
      if (s === 1) return sweep(b, u, 'Hail of rocks', two ? 0.75 : 0.6);
      if (s === 2) { help(b, u, 'Polished armour'); return buff(b, u, 'heart', 'Polished armour', 2, { dr: 0.2 }); }
      if (s === 3) return pierce(b, u, 'Heel', 1.2, 0.7, BURN(0.8));
      charge(b, u, 'The furnace roars. Break it!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'The bronze begins to melt!', onBroken: stopCharge('The furnace goes out'), phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.05, spd: u.base.spd * 1.1 }) }),

    // ---------- act 3: Joyworld ----------
    // the candylands
    gummy: E('Gummy bear', 'physical', ['fire', 'ice', 'wind'], 30, 2500, 210, 100, (b, u) => u.n % 3 === 2 ? strike(b, u, 'Sticky hug', 1.1, STICKY(0.8)) : strike(b, u, 'Bounce', 1)),
    cane: E('Candy cane guard', 'ice', ['fire', 'physical', 'void'], 30, 2300, 220, 106, (b, u) => u.n % 2 ? pierce(b, u, 'Peppermint spin', 1.1, 0.55) : strike(b, u, 'Candy hook', 1, CHILL(0.6))),
    ginger: E('Gingerbread man', 'fire', ['ice', 'light', 'physical'], 20, 1900, 215, 114, (b, u) => u.n % 2 ? strike(b, u, 'Fresh from the oven', 1, BURN(0.8)) : strike(b, u, 'Button shot', 0.95)),
    cotton: E('Cotton candy cloud', 'wind', ['light', 'fire', 'spectral'], 20, 1900, 190, 104, (b, u) => { const t = b.lowest(u); if (u.n % 2 && t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'Sugar rain', t); return b.heal(t, b.stat(u, 'hp') * 0.28); } strike(b, u, 'Static fluff', 0.95, SHEAR(0.6, 1)); }),
    jelly: E('Wobbling jelly', 'spectral', ['void', 'ice', 'light'], 40, 3000, 195, 92, (b, u) => { if (u.n % 3 !== 1) return strike(b, u, 'Wobble', 1.05); help(b, u, 'Jelly wall'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Jelly wall', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.1) })); }),
    choco: E('Chocolate golem', 'void', ['fire', 'light', 'wind'], 50, 5200, 240, 90, (b, u) => { if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Chocolate flood', 1.1, STICKY(0.8)); } if (u.n % 3 === 1) return charge(b, u, 'It begins to melt. Break it!'); strike(b, u, 'Cocoa fist', 1.3, SUNDER(0.5)); }, { onBroken: stopCharge('It sets again') }),
    grinBoss: E('Grin, the Vanishing Cat', 'wind', ['fire', 'light', 'physical', 'ice'], 100, 15000, 225, 118, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Nine lives', 1.7, SHEAR(1, 2)); }
      const s = u.n % 6;
      if (s === 0) return strike(b, u, 'Cat scratch', 1.2, BLEED(0.8));
      if (s === 1) return pierce(b, u, 'Now you see me', 1.1, 0.65);
      if (s === 2) return sweep(b, u, 'Unsettling smile', 0.65, HEX(0.6));
      if (s === 3) { help(b, u, 'Fade away'); buff(b, u, 'fade', 'Not all there', 2, { dr: 0.2 }); return b.advance(u, 0.4); }
      if (s === 4) { for (let i = 0; i < 4 && b.side('hero').length; i++) strike(b, u, 'Quick paws', 0.5); return; }
      charge(b, u, 'Only the smile is left. Break him!');
    }, { elite: true, big: true, onTurn: rage('Fur on end', { atk: 0.2, spd: 0.15 }), onBroken: stopCharge('The cat is back') }),
    // the capital of laughter: soldiers made of cards
    spades: E('Card of spades', 'physical', ['fire', 'wind', 'spectral'], 30, 2300, 225, 107, (b, u) => u.n % 2 ? pierce(b, u, 'Cut the deck', 1.1, 0.55) : strike(b, u, 'Spade thrust', 1)),
    hearts: E('Card of hearts', 'fire', ['ice', 'void', 'physical'], 20, 2200, 195, 101, (b, u) => { const t = b.lowest(u); if (t.hp < b.stat(t, 'hp') * 0.75 && u.n % 2 === 0) { help(b, u, 'Change of heart', t); return b.heal(t, b.stat(u, 'hp') * 0.3); } strike(b, u, 'Heartbreak', 0.95, HEX(0.6)); }),
    diamonds: E('Card of diamonds', 'light', ['void', 'spectral', 'fire'], 40, 2700, 200, 96, (b, u) => { if (u.n % 3 !== 1) return strike(b, u, 'Diamond edge', 1); help(b, u, 'Full house'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Full house', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.1) })); }),
    clubs: E('Card of clubs', 'wind', ['ice', 'light', 'physical'], 30, 2800, 230, 94, (b, u) => u.n % 3 === 2 ? strike(b, u, 'Double down', 1.6) : strike(b, u, 'Club swing', 1.05, SUNDER(0.5))),
    jack: E('The Jack', 'void', ['light', 'physical', 'wind'], 50, 4600, 230, 106, (b, u) => {
      if (u.n % 3 === 0 && b.allies(u).length > 1) { const t = b.allies(u).filter(x => x !== u)[0]; help(b, u, 'Deal again', t); buff(b, t, 'orders', 'New hand', 2, { atk: 0.3 }); return b.advance(t, 1); }
      u.n % 3 === 1 ? sweep(b, u, 'Royal flush', 0.65) : strike(b, u, 'Gambit', 1.4);
    }),
    harloBoss: E('Harlo', 'fire', ['ice', 'wind', 'physical', 'void'], 80, 9000, 215, 112, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'The big finish', 1.4, BURN(1)); }
      const s = u.n % 4;
      if (s === 0) return strike(b, u, 'Torch toss', 1.1, BURN(0.8));
      if (s === 1) { for (let i = 0; i < 5 && b.side('hero').length; i++) strike(b, u, 'Five in the air', 0.38); return; }
      if (s === 2) return sweep(b, u, 'Fire breath', 0.6, BURN(0.5));
      charge(b, u, 'Ten torches at once. Break him!');
    }, { elite: true, onBroken: stopCharge('He drops them all') }),
    barnabyBoss: E('Barnaby', 'physical', ['spectral', 'light', 'ice', 'fire'], 90, 10500, 215, 100, (b, u) => {
      const s = u.n % 4;
      if (s === 1) { help(b, u, 'Ladies and gentlemen!'); return b.allies(u).forEach(x => buff(b, x, 'squeal', 'Drum roll', 2, { atk: 0.25 })); }
      if (s === 3) return pierce(b, u, 'Human cannonball', 1.5, 0.8);
      strike(b, u, 'Crack the whip', 1.15, SUNDER(0.7));
    }, { elite: true }),
    dominoBoss: E('Domino, the last guard', 'ice', ['fire', 'spectral', 'light', 'wind'], 110, 16500, 230, 104, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'The last tile', 1.75, FREEZE(0.35)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Tile slam', 1.25, CHILL(1));
      if (s === 1) return pierce(b, u, 'Falling tower', 1.15, 0.7);
      if (s === 2) { help(b, u, 'Set them up'); buff(b, u, 'wall', 'A row of tiles', 2, { atk: 0.15 }, { shield: Math.round(b.stat(u, 'hp') * 0.06) }); return b.advance(u, 0.35); }
      if (s === 3) return sweep(b, u, 'Chain of tiles', 0.7, CHILL(0.6));
      charge(b, u, 'One push is enough. Break him!');
    }, { elite: true, big: true, onTurn: rage('Nobody gets past', { atk: 0.2, dr: 0.1 }), onBroken: stopCharge('The row falls the wrong way') }),
    maxiwyrm: E('The Maxi-wyrm', 'ice', ['fire', 'spectral', 'physical', 'light'], 120, 15500, 230, 104, (b, u) => {
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'The longest winter', 1.75, FREEZE(0.35)); }
      const s = u.n % (two ? 6 : 5);
      if (s === 0) return strike(b, u, 'Colossal bite', 1.35, SUNDER(0.8));
      if (s === 1) return sweep(b, u, 'Beating wings', two ? 0.75 : 0.62, CHILL(0.6));
      if (s === 2) return pierce(b, u, 'Avalanche tail', 1.2, 0.75);
      if (s === 3) { help(b, u, 'Ancient roar'); buff(b, u, 'squeal', 'Ancient roar', 2, { atk: 0.2 }); return b.advance(u, 0.35); }
      if (s === 4 && two) { for (let i = 0; i < 4 && b.side('hero').length; i++) strike(b, u, 'Falling glacier', 0.55, CHILL(0.4)); return; }
      charge(b, u, 'The whole castle freezes. Break it!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'The Maxi-wyrm is properly awake!', onBroken: stopCharge('The ice cracks'), phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.05, spd: u.base.spd * 1.08 }) }),
    // the heart of joy: what is left when the laughter is gone
    windup: E('Rusted wind-up soldier', 'physical', ['ice', 'light', 'spectral'], 40, 3000, 225, 95, (b, u) => { if (u.n % 3 !== 1) return strike(b, u, 'Tin march', 1.05); strike(b, u, 'Overwound', 1.6, SUNDER(0.5)); }),
    jackbox: E('Broken jack-in-the-box', 'fire', ['ice', 'physical', 'light'], 30, 2400, 225, 108, (b, u) => u.n % 2 ? pierce(b, u, 'Broken spring', 1.1, 0.6) : strike(b, u, 'Pop goes the lid', 1.05)),
    mask: E('Weeping mask', 'spectral', ['light', 'fire', 'void'], 20, 2100, 195, 106, (b, u) => { const t = b.lowest(u); if (u.n % 2 && t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'Painted smile', t); return b.heal(t, b.stat(u, 'hp') * 0.28); } strike(b, u, 'Crocodile tears', 0.95, HEX(0.6)); }),
    husk: E('Joyless husk', 'void', ['light', 'wind', 'fire'], 30, 2700, 215, 98, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Silent scream', 0.55) : strike(b, u, 'Empty hands', 1), { drain: 4 }),
    leech: E('Joy leech', 'void', ['light', 'physical', 'ice'], 20, 1800, 200, 118, (b, u) => { if (u.n % 2) return strike(b, u, 'Lash out', 1.05); const t = strike(b, u, 'Drink up', 0.85); if (u.hp > 0 && t) b.heal(u, b.stat(u, 'hp') * 0.1); }, { drain: 4 }),
    joyeater: E('The Joy-Eater', 'void', ['light', 'fire', 'physical', 'spectral'], 110, 16500, 230, 110, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Devour', 1.75, HEX(1)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Long snout', 1.2, BLEED(0.8));
      if (s === 1) { sweep(b, u, 'Swallow the laughter', 0.6); if (b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'Swallowed a skill point' }); } return; }
      if (s === 2) return pierce(b, u, 'Black tongue', 1.15, 0.7);
      if (s === 3) { help(b, u, 'Sniff out'); buff(b, u, 'squeal', 'It smells joy', 2, { atk: 0.2 }); return b.advance(u, 0.4); }
      charge(b, u, 'It opens its snout. Break it!');
    }, { elite: true, big: true, drain: 5, onTurn: rage('Starving', { atk: 0.2, spd: 0.2 }), onBroken: stopCharge('It chokes') }),
    joytrue: E('The Joy-Eater, true form', 'void', ['light', 'fire', 'physical', 'spectral', 'wind'], 130, 16500, 230, 112, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Night without laughter', 1.8, HEX(1)); }
      const s = u.n % 6;
      if (s === 0) { for (let i = 0; i < 7 && b.side('hero').length; i++) strike(b, u, 'Seven mouths', 0.34); return; }
      if (s === 1) return pierce(b, u, 'Snout spear', 1.25, 0.75, BLEED(0.8));
      if (s === 2) return sweep(b, u, 'Black rain', 0.7, SUNDER(0.4));
      if (s === 3) { help(b, u, '777 years of hunger'); buff(b, u, 'heart', '777 years of hunger', 2, { atk: 0.15, dr: 0.15 }); return b.advance(u, 0.4); }
      if (s === 4) { sweep(b, u, 'Eat the applause', 0.55); if (b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'Swallowed a skill point' }); } return; }
      charge(b, u, 'Every mouth opens. Break it!');
    }, { elite: true, big: true, phases: 2, actions: () => 2, drain: 5, onBroken: stopCharge('The mouths snap shut') }),

    // ---------- EX1: the Seer, who is only testing the party ----------
    seerBoss: E('The Seer', 'light', ['fire', 'void', 'physical', 'spectral'], 100, 25000, 225, 112, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'As I have seen it', 1.75, HEX(1)); }
      const two = u.phase > 1, s = u.n % (two ? 6 : 5);
      if (s === 0) return strike(b, u, 'Crimson thorn', 1.2, SUNDER(0.7));
      if (s === 1) return sweep(b, u, 'Crown of thorns', two ? 0.65 : 0.55, BLEED(0.6));
      if (s === 2) return pierce(b, u, 'What is', 1.15, 0.65);
      if (s === 3) { help(b, u, 'What is not'); buff(b, u, 'foresight', 'Foresight', 2, { dr: 0.2 }); return b.advance(u, two ? 0.4 : 0.25); } // he has already stepped aside
      if (s === 4 && two) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Six stars', 0.36); return; }
      charge(b, u, 'He already knows how this ends. Break him!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'Two souls, one flame!', onBroken: stopCharge('He did not see that coming'), phaseStats: u => ({ hp: 75000, atk: u.base.atk * 1.05, spd: u.base.spd * 1.05 }),
      onPhase: turns('alta', 'blaze') }), // The Will joins her with the ghost of Fein

    // ---------- act 4: Aeria, part 1 ----------
    // the airship fleet
    deckhand: E('Sky deckhand', 'physical', ['fire', 'wind', 'void'], 30, 2500, 220, 102, (b, u) => u.n % 3 === 2 ? pierce(b, u, 'All hands', 1.15, 0.55) : strike(b, u, 'Boat hook', 1.02, u.n % 3 ? BLEED(0.6) : null)),
    scout: E('Propeller scout', 'wind', ['ice', 'physical', 'light'], 20, 1900, 205, 118, (b, u) => u.n % 2 ? strike(b, u, 'Slipstream', 0.95, SHEAR(0.8, 1)) : strike(b, u, 'Dive kick', 1.05)),
    crab: E('Cannon crab', 'fire', ['ice', 'spectral', 'physical'], 40, 2900, 230, 94, (b, u) => u.n % 2 ? pierce(b, u, 'Grapeshot', 1.1, 0.6, BURN(0.6)) : strike(b, u, 'Round shot', 1.15)),
    balloon: E('Storm balloon', 'wind', ['fire', 'light', 'physical'], 20, 2100, 190, 104, (b, u) => { const t = b.lowest(u); if (u.n % 2 && t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'Lifting gas', t); return b.heal(t, b.stat(u, 'hp') * 0.28); } strike(b, u, 'Ballast drop', 0.98, CHILL(0.5)); }),
    boiler: E('Boiler automaton', 'fire', ['ice', 'wind', 'light'], 50, 5200, 240, 90, (b, u) => { if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Steam burst', 1.1, BURN(0.8)); } if (u.n % 3 === 1) return charge(b, u, 'The pressure rises. Break it!'); strike(b, u, 'Piston fist', 1.3, SUNDER(0.6)); }, { onBroken: stopCharge('The steam escapes') }),
    bramBoss: E('Bram, vice captain of the fleet', 'physical', ['fire', 'ice', 'wind', 'spectral'], 90, 14500, 262, 100, (b, u) => { // the anchor is his
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Drop anchor', 1.6, SUNDER(0.8)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Ramming shoulder', 1.3, SUNDER(0.7));
      if (s === 1) return pierce(b, u, 'Anchor swing', 1.2, 0.7);
      if (s === 2) { help(b, u, 'All hands on deck'); return b.allies(u).forEach(x => buff(b, x, 'squeal', 'All hands on deck', 2, { atk: 0.25 })); }
      if (s === 3) return pierce(b, u, 'Anchor swing', 1.3, 0.8, BLEED(0.7));
      charge(b, u, 'The anchor goes up. Break him!');
    }, { elite: true, onTurn: rage('Not on my deck', { atk: 0.2, spd: 0.15 }), onBroken: stopCharge('He drops it on his own foot') }),
    // two heroes met as bosses. One health bar, but below half of it they act twice per turn
    valeskaBoss: E('Valeska, captain of the fleet', 'wind', ['fire', 'ice', 'physical', 'spectral'], 120, 15500, 230, 110, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Every last cannon', 1.75, BURN(1)); }
      const s = u.n % 6;
      if (s === 0) return strike(b, u, 'Boarding sabre', 1.3, SUNDER(0.7));
      if (s === 1) return sweep(b, u, 'Fire from every ship', 0.68, SHEAR(0.6, 1));
      if (s === 2) { help(b, u, 'Clear the decks'); buff(b, u, 'squeal', 'Clear the decks', 2, { atk: 0.15 }); return b.advance(u, 0.4); }
      if (s === 3) return pierce(b, u, 'Full broadside', 1.4, 0.85, BURN(0.6));
      if (s === 4) { for (let i = 0; i < 5 && b.side('hero').length; i++) strike(b, u, 'Bomb bay', 0.42, BURN(0.3)); return; }
      charge(b, u, 'Every gun port opens. Break her!');
    }, { elite: true, big: true, actions: u => u.mem.rage ? 2 : 1, onTurn: rage('A captain never strikes her flag', { atk: 0.12, spd: 0.1 }), onBroken: stopCharge('The gun ports jam') }),
    // the city in the sky
    cloudlancer: E('Cloud lancer', 'light', ['void', 'physical', 'fire'], 30, 2500, 225, 108, (b, u) => u.n % 2 ? pierce(b, u, 'Sunlit charge', 1.12, 0.55) : strike(b, u, 'Silver thrust', 1.02)),
    belltower: E('Bell sentinel', 'physical', ['spectral', 'ice', 'light'], 50, 3300, 205, 92, (b, u) => { if (u.n % 3 !== 1) return strike(b, u, 'One stroke', 1.08, SUNDER(0.5)); help(b, u, 'Ringing shelter'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Ringing shelter', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.1) })); }),
    skyray: E('Sky ray', 'ice', ['fire', 'wind', 'spectral'], 20, 2200, 210, 114, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Cold front', 0.58, CHILL(0.6)) : strike(b, u, 'Gliding cut', 1)),
    skylamp: E('Lantern of the heights', 'light', ['void', 'spectral', 'wind'], 20, 2100, 195, 105, (b, u) => { const t = b.lowest(u); if (u.n % 2 && t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'Kind light', t); return b.heal(t, b.stat(u, 'hp') * 0.3); } strike(b, u, 'Harsh light', 0.98, HEX(0.6)); }),
    thunder: E('Thundercloud', 'spectral', ['light', 'ice', 'physical'], 40, 3900, 225, 98, (b, u) => { if (u.n % 3 === 2) { for (let i = 0; i < 3 && b.side('hero').length; i++) strike(b, u, 'Three bolts', 0.55); return; } u.n % 3 ? sweep(b, u, 'Downpour', 0.6) : strike(b, u, 'Small thunder', 1.15); }),
    skywarden: E('The Warden of the Sky', 'light', ['void', 'physical', 'spectral', 'fire'], 120, 15500, 230, 106, (b, u) => {
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'High noon', 1.78, HEX(1)); }
      const s = u.n % (two ? 6 : 5);
      if (s === 0) return pierce(b, u, 'Spear of silver', 1.2, 0.7, SUNDER(0.7));
      if (s === 1) return sweep(b, u, 'Beat of six wings', two ? 0.75 : 0.62);
      if (s === 2) return strike(b, u, 'Cast down', 1.4);
      if (s === 3) { help(b, u, 'Wall of clouds'); return buff(b, u, 'wall', 'Wall of clouds', 2, { dr: 0.1 }, { shield: Math.round(b.stat(u, 'hp') * 0.06) }); }
      if (s === 4 && two) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Falling feathers', 0.38); return; }
      charge(b, u, 'The sun gathers in its spear. Break it!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'The Warden spreads all of its wings!', onPhase: turns('liliana', 'choir'), onBroken: stopCharge('The light scatters'), phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.32, spd: u.base.spd * 1.08 }) }),
    // the clockwork
    cogspider: E('Cogwheel spider', 'physical', ['fire', 'ice', 'wind'], 30, 2400, 220, 110, (b, u) => u.n % 2 ? strike(b, u, 'Grinding run', 1.05, SUNDER(0.6)) : strike(b, u, 'Cog bite', 1, BLEED(0.6))),
    cuckoo: E('Cuckoo', 'wind', ['ice', 'fire', 'spectral'], 20, 2000, 205, 116, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Cuckoo!', 0.55, HEX(0.4)) : strike(b, u, 'On the hour', 1)),
    pendulum: E('Pendulum knight', 'ice', ['light', 'wind', 'fire'], 40, 3300, 230, 96, (b, u) => u.n % 2 ? pierce(b, u, 'Tock', 1.2, 0.6) : strike(b, u, 'Tick', 1.05, CHILL(0.5))),
    hourglass: E('Hourglass monk', 'spectral', ['void', 'light', 'physical'], 30, 2400, 195, 101, (b, u) => { const t = b.lowest(u); if (u.n % 2 && t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'Turn it over', t); return b.heal(t, b.stat(u, 'hp') * 0.3); } strike(b, u, 'Lost time', 1, STICKY(0.8)); }),
    springhound: E('Spring hound', 'fire', ['ice', 'physical', 'void'], 40, 4000, 235, 112, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Winding up'); buff(b, u, 'squeal', 'Wound up', 2, { atk: 0.25 }); return b.advance(u, 0.6); } strike(b, u, 'Coiled leap', 1.2, BURN(0.5)); }),
    casimirBoss: E('Casimir, Knight of the Midnight Bell', 'void', ['light', 'physical', 'fire', 'wind'], 125, 15800, 232, 102, (b, u) => { // his bell strikes one more hour with every action
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Stroke of midnight', 1.85, HEX(1)); }
      const s = u.n % 6;
      if (s === 0) return strike(b, u, 'Quarter past', 1.3, BLEED(0.7));
      if (s === 1) return sweep(b, u, 'Echo of the bell', 0.65, STICKY(0.6));
      if (s === 2) return pierce(b, u, 'Swing of the clapper', 1.3, 0.75, SUNDER(0.7));
      if (s === 3) { sweep(b, u, 'Turn back the hands', 0.55); b.side('hero').forEach(h => b.delay(h, 0.12)); return; }
      if (s === 4) { help(b, u, 'Iron patience'); return buff(b, u, 'heart', 'Iron patience', 2, { atk: 0.15, dr: 0.15 }); }
      charge(b, u, 'Eleven strokes. One is missing. Break him!');
    }, { elite: true, big: true, actions: u => u.mem.rage ? 2 : 1, onTurn: rage('The bell won’t stop', { atk: 0.12, spd: 0.12 }), onBroken: stopCharge('The bell is silent') }),
    masterclock: E('The Master Clock', 'physical', ['void', 'ice', 'wind', 'light'], 120, 15800, 232, 105, (b, u) => {
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Midnight', 1.8, STICKY(1)); }
      const s = u.n % (two ? 6 : 5);
      if (s === 0) return strike(b, u, 'Minute hand', 1.25, BLEED(0.8));
      if (s === 1) return pierce(b, u, 'Hour hand', 1.25, 0.75);
      if (s === 2) return sweep(b, u, 'Grinding gears', two ? 0.75 : 0.62, STICKY(0.5));
      if (s === 3) { help(b, u, 'Wind the spring'); buff(b, u, 'heart', 'Freshly wound', 2, { atk: 0.15, dr: 0.1 }); return b.advance(u, 0.4); } // it simply takes the next turn earlier
      if (s === 4 && two) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Six o’clock', 0.38); return; }
      charge(b, u, 'Five seconds to midnight. Break it!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'The Master Clock begins to run backwards!', onPhase: turns('folio', 'melody'), onBroken: stopCharge('The clock has stopped'), phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.2, spd: u.base.spd * 1.1 }) }),

    // ---------- act 4: Aeria, part 2 ----------
    // the Cyberse
    byte: E('Stray byte', 'spectral', ['light', 'wind', 'physical'], 20, 2000, 210, 114, (b, u) => u.n % 2 ? strike(b, u, 'Overflow', 1.1) : strike(b, u, 'Bit flip', 0.98, HEX(0.5))),
    firewall: E('Firewall', 'fire', ['ice', 'void', 'physical'], 50, 3400, 205, 92, (b, u) => { if (u.n % 3 !== 1) return strike(b, u, 'Burning rule', 1.05, BURN(0.7)); help(b, u, 'Access denied'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Access denied', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.1) })); }),
    packet: E('Packet runner', 'wind', ['fire', 'light', 'ice'], 20, 2100, 205, 124, (b, u) => { const t = strike(b, u, u.n % 2 ? 'Return to sender' : 'Express delivery', 0.98); if (u.n % 3 === 2 && u.hp > 0 && t) b.advance(u, 0.3); }),
    wireframe: E('Wireframe knight', 'light', ['void', 'spectral', 'fire'], 40, 2900, 230, 103, (b, u) => u.n % 2 ? pierce(b, u, 'Extrude', 1.15, 0.6) : strike(b, u, 'Vector slash', 1.05, SUNDER(0.5))),
    daemon: E('Daemon', 'void', ['light', 'physical', 'wind'], 50, 4600, 232, 104, (b, u) => {
      if (u.n % 3 === 0 && b.allies(u).length > 1) { const t = b.allies(u).filter(x => x !== u)[0]; help(b, u, 'Background process', t); buff(b, t, 'orders', 'More memory', 2, { atk: 0.3 }); return b.advance(t, 1); }
      u.n % 3 === 1 ? sweep(b, u, 'Endless loop', 0.65) : strike(b, u, 'Kill process', 1.4);
    }),
    // in battle 87 the party has to run after its first health bar (flee), so everything it can do is in there
    rootBoss: E('ROOT, core of the Cyberse', 'ice', ['fire', 'void', 'physical', 'light'], 125, 16000, 232, 106, (b, u) => {
      const two = u.phase > 1 || u.mem.rage;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'System crash', 1.8, FREEZE(0.35)); }
      const s = u.n % (two ? 6 : 5);
      if (s === 0) return strike(b, u, 'Delete', 1.35, SUNDER(0.7));
      if (s === 1) return sweep(b, u, 'Scan line', two ? 0.75 : 0.62, CHILL(0.5));
      if (s === 2) return pierce(b, u, 'Fork', 1.2, 0.75);
      if (s === 3) { help(b, u, 'Restore point'); buff(b, u, 'wall', 'Restore point', 2, { atk: 0.15 }, { shield: Math.round(b.stat(u, 'hp') * 0.06) }); return b.advance(u, 0.3); }
      if (s === 4 && two) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Pop-up', 0.38); return; }
      charge(b, u, 'Compiling, 99%. Break it!');
    }, { elite: true, big: true, phases: 2, actions: u => u.mem.rage ? 2 : 1, onTurn: rage('Safe mode', { atk: 0.12, spd: 0.12 }), phaseText: 'ROOT enters safe mode!', onBroken: stopCharge('Compiling has failed'), phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.05, spd: u.base.spd * 1.08 }) }),
    // the afflicted Cyberse: the same programs, eaten by a sickness (see below), the thing that eats them, and the sickness itself
    bug: E('Crawling bug', 'void', ['light', 'fire', 'ice'], 20, 1950, 205, 120, (b, u) => { if (u.n % 2) return strike(b, u, 'Lay eggs', 0.95, BLIGHT(0.8)); const t = strike(b, u, 'Eat the code', 0.95); if (u.hp > 0 && t) b.heal(u, b.stat(u, 'hp') * 0.1); }, { drain: 4 }),
    affliction: E('The Affliction', 'void', ['light', 'fire', 'physical', 'wind'], 130, 16500, 235, 110, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Fatal error', 1.8, BLIGHT(1)); }
      const s = u.n % 6;
      if (s === 0) return strike(b, u, 'Infect', 1.25, BLIGHT(1));
      if (s === 1) return sweep(b, u, 'Spread', 0.7, BLIGHT(0.6));
      if (s === 2) return pierce(b, u, 'Corrupted claws', 1.2, 0.75, SUNDER(0.6));
      if (s === 3) { help(b, u, 'Copy itself'); buff(b, u, 'heart', 'One more copy', 2, { atk: 0.15, dr: 0.15 }); return b.advance(u, 0.4); }
      if (s === 4) { for (let i = 0; i < 7 && b.side('hero').length; i++) strike(b, u, 'Dead pixels', 0.34); return; }
      charge(b, u, 'It rewrites everything. Break it!');
    }, { elite: true, big: true, phases: 2, actions: () => 2, drain: 4, onBroken: stopCharge('One line of code holds') }),
    // what is and is not
    sketch: E('Unfinished knight', 'physical', ['spectral', 'fire', 'light'], 40, 3000, 230, 104, (b, u) => u.n % 2 ? pierce(b, u, 'Crossed out', 1.15, 0.6) : strike(b, u, 'First draft', 1.05, BLEED(0.6))),
    eraser: E('Pale eraser', 'light', ['void', 'physical', 'ice'], 30, 2500, 215, 108, (b, u) => { if (u.n % 3 !== 2) return strike(b, u, 'Rub out', 1.05, SUNDER(0.5)); sweep(b, u, 'Blank page', 0.6); if (b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'Erased a skill point' }); } }),
    inkling: E('Ink that thinks', 'void', ['light', 'wind', 'fire'], 30, 2700, 215, 112, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Spilled ink', 0.6, STICKY(0.6)) : strike(b, u, 'Blot', 1.05), { drain: 4 }),
    herald: E('Faceless herald', 'spectral', ['void', 'light', 'ice'], 30, 2400, 200, 106, (b, u) => { const t = b.lowest(u); if (u.n % 2 && t.hp < b.stat(t, 'hp') * 0.8) { help(b, u, 'It never happened', t); return b.heal(t, b.stat(u, 'hp') * 0.3); } strike(b, u, 'Read the decree', 1, HEX(0.7)); }),
    briar: E('Walking briar', 'physical', ['fire', 'ice', 'wind'], 50, 4600, 235, 98, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Take root'); return buff(b, u, 'heart', 'Rooted', 2, { atk: 0.2, dr: 0.15 }); } u.n % 3 ? pierce(b, u, 'Wall of thorns', 1.2, 0.7, BLEED(0.8)) : strike(b, u, 'Red whip', 1.2, BLEED(0.6)); }),

    // ---------- act 5: the distant past ----------
    // hobgoblins, and a forest that is still young
    hobbrute: E('Hobgoblin brute', 'physical', ['fire', 'wind', 'spectral'], 40, 3300, 232, 97, (b, u) => u.n % 3 === 2 ? strike(b, u, 'Bigger club', 1.5, SUNDER(0.6)) : strike(b, u, 'Big club', 1.05)),
    hobsling: E('Hobgoblin slinger', 'fire', ['ice', 'physical', 'light'], 20, 2200, 210, 111, (b, u) => u.n % 2 ? strike(b, u, 'Hot coals', 1, BURN(0.8)) : strike(b, u, 'Sling stone', 1.05)),
    hobdrum: E('Hobgoblin drummer', 'spectral', ['light', 'void', 'ice'], 30, 2700, 195, 100, (b, u) => { if (u.n % 3 !== 0) return strike(b, u, 'Drumstick', 1); help(b, u, 'War drum'); b.allies(u).forEach(x => buff(b, x, 'orders', 'War drum', 2, { atk: 0.22 })); }),
    magihob: E('The Magi-hobgoblin', 'fire', ['ice', 'light', 'physical', 'wind'], 100, 15000, 228, 104, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'The long spell', 1.75, BURN(1)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Boom stick', 1.25, BURN(0.8));
      if (s === 1) return sweep(b, u, 'Green fire', 0.65, BURN(0.5));
      if (s === 2) return pierce(b, u, 'Skull toss', 1.2, 0.7);
      if (s === 3) { help(b, u, 'Big words'); buff(b, u, 'heart', 'Big words', 2, { atk: 0.15, dr: 0.1 }); return b.advance(u, 0.4); }
      charge(b, u, 'He reads the long spell. Break him!');
    }, { elite: true, actions: u => u.mem.rage ? 2 : 1, onTurn: rage('Biggest words', { atk: 0.12, spd: 0.12 }), onBroken: stopCharge('He has lost the page') }),
    stump: E('Walking stump', 'physical', ['fire', 'ice', 'void'], 40, 3500, 220, 92, (b, u) => u.n % 2 ? pierce(b, u, 'Splinters', 1.1, 0.6) : strike(b, u, 'Kick from below', 1.05)),
    wisp: E('Will-o’-the-wisp', 'spectral', ['light', 'void', 'wind'], 20, 2000, 205, 115, (b, u) => { if (u.n % 3 !== 2) return strike(b, u, 'Cold lantern', 1, CHILL(0.5)); const t = strike(b, u, 'Lead astray', 0.7); if (t.hp > 0) b.delay(t, 0.2); }),
    mossbear: E('Moss bear', 'wind', ['fire', 'physical', 'ice'], 50, 4500, 238, 95, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Smells honey'); return buff(b, u, 'squeal', 'Smells honey', 2, { atk: 0.25 }); } strike(b, u, 'Moss paw', 1.2, BLEED(0.6)); }),
    forestgolem: E('The Forest Golem', 'wind', ['fire', 'ice', 'physical', 'void'], 130, 16200, 232, 98, (b, u) => {
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'The old forest falls', 1.85, STICKY(1)); }
      const s = u.n % (two ? 6 : 5);
      if (s === 0) return strike(b, u, 'Root fist', 1.35, SUNDER(0.7));
      if (s === 1) return sweep(b, u, 'Falling branches', two ? 0.75 : 0.62);
      if (s === 2) return pierce(b, u, 'Roots below', 1.2, 0.75, STICKY(0.8));
      if (s === 3) { help(b, u, 'New bark'); return buff(b, u, 'wall', 'New bark', 2, { dr: 0.1 }, { shield: Math.round(b.stat(u, 'hp') * 0.07) }); }
      if (s === 4 && two) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Acorn rain', 0.38); return; }
      charge(b, u, 'The whole forest holds its breath. Break it!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'The Forest Golem starts to bloom!', onBroken: stopCharge('The forest breathes out'), phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.2, spd: u.base.spd * 1.1 }) }),
    // ancient Joyworld. Its ordinary inhabitants are time-warped, see below
    whelp: E('The Joy-Eater Whelp, time-warped', 'void', ['light', 'fire', 'physical', 'wind'], 110, 15500, 230, 116, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'First hunger', 1.75, HEX(1)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Milk teeth', 1.2, BLEED(0.8));
      if (s === 1) { sweep(b, u, 'Little howl', 0.62); if (b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'Swallowed a skill point' }); } return; }
      if (s === 2) return pierce(b, u, 'Chasing its tail', 1.15, 0.7);
      if (s === 3) { help(b, u, 'Now it’s older'); buff(b, u, 'squeal', 'A year older', 2, { atk: 0.2 }); return b.advance(u, 0.4); }
      charge(b, u, 'It takes a very deep breath. Break it!');
    }, { elite: true, big: true, drain: 4, actions: u => u.mem.rage ? 2 : 1, onTurn: rage('Growing up fast', { atk: 0.15, spd: 0.15 }), onBroken: stopCharge('It has the hiccups') }),
    aceBoss: E('The Ace of Diamonds', 'light', ['void', 'fire', 'physical', 'spectral'], 125, 15800, 232, 109, (b, u) => { // the Seer, 800 years younger
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Everything on red', 1.8, HEX(1)); }
      const s = u.n % (two ? 6 : 5);
      if (s === 0) return strike(b, u, 'Red ace', 1.3, BLEED(0.8));
      if (s === 1) { sweep(b, u, 'Shuffle the hours', two ? 0.7 : 0.58); return b.side('hero').forEach(h => b.delay(h, 0.1)); }
      if (s === 2) return pierce(b, u, 'Cut the future', 1.2, 0.75);
      if (s === 3) { help(b, u, 'I know your hand'); buff(b, u, 'foresight', 'Foresight', 2, { dr: 0.12 }); return b.advance(u, 0.35); }
      if (s === 4 && two) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Six from the sleeve', 0.38); return; }
      charge(b, u, 'He turns over the last card. Break him!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'Time runs backwards. Alta doesn’t!', onPhase: turns('alta', 'echo'), onBroken: stopCharge('Wrong card'), phaseStats: u => ({ hp: u.base.hp * 1.15, atk: u.base.atk * 1.2, spd: u.base.spd * 1.08 }) }),
    // Al’ria, while it still stood in the desert
    scarab: E('Golden scarab', 'physical', ['ice', 'fire', 'void'], 40, 3200, 212, 97, (b, u) => { if (u.n % 3 !== 1) return strike(b, u, 'Roll over', 1.08); help(b, u, 'Golden shell'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Golden shell', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.1) })); }),
    cobra: E('Sand cobra', 'spectral', ['ice', 'wind', 'physical'], 20, 2300, 215, 117, (b, u) => u.n % 2 ? strike(b, u, 'Sway', 0.9, HEX(0.8)) : strike(b, u, 'Sand bite', 1.05, BLEED(0.7))),
    jackal: E('Jackal guard', 'fire', ['ice', 'spectral', 'light'], 40, 3300, 232, 103, (b, u) => u.n % 2 ? pierce(b, u, 'Weigh the heart', 1.15, 0.6) : strike(b, u, 'Crescent blade', 1.08, SUNDER(0.5))),
    ranuBoss: E('Ra’nu, Pharaoh of Al’ria', 'fire', ['ice', 'void', 'wind', 'physical'], 125, 16000, 234, 104, (b, u) => {
      const two = u.phase > 1;
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'The sun obeys', 1.85, BURN(1)); }
      const s = u.n % (two ? 6 : 5);
      if (s === 0) return strike(b, u, 'Crook and flail', 1.3, SUNDER(0.7));
      if (s === 1) return sweep(b, u, 'Wall of sand', two ? 0.75 : 0.62, STICKY(0.5));
      if (s === 2) return pierce(b, u, 'Hand of the desert', 1.2, 0.75);
      if (s === 3) { help(b, u, 'Oath of gold'); buff(b, u, 'heart', 'Oath of gold', 2, { atk: 0.15, dr: 0.12 }); return b.advance(u, 0.3); }
      if (s === 4 && two) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Rays of noon', 0.38); return; }
      charge(b, u, 'The sun stops above the gate. Break him!');
    }, { elite: true, big: true, phases: 2, actions: u => u.phase, phaseText: 'Ra’nu takes off his crown. He won’t need it for this.', onBroken: stopCharge('A cloud. The first in nine years'), phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.22, spd: u.base.spd * 1.08 }) }),
    glyph: E('Living hieroglyph', 'light', ['void', 'physical', 'fire'], 30, 2500, 212, 109, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Read aloud', 0.6, HEX(0.5)) : strike(b, u, 'Carved line', 1.05, SUNDER(0.4))),
    // the present, where time has come loose
    hourmoth: E('Moth of lost hours', 'wind', ['fire', 'light', 'ice'], 20, 2200, 208, 120, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Dust of hours', 0.58, STICKY(0.7)) : strike(b, u, 'Eats a minute', 1, CHILL(0.4))),
    yesterday: E('Somebody’s yesterday', 'void', ['light', 'spectral', 'physical'], 40, 3100, 226, 104, (b, u) => { strike(b, u, 'The same again', 0.72); if (b.side('hero').length) strike(b, u, 'And again', 0.55, SUNDER(0.4)); }, { drain: 3 }),
    feinPast: E('Fein, out of time', 'fire', ['ice', 'light', 'physical', 'wind'], 125, 16000, 234, 108, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Crown of the Boar King', 1.75, BURN(1)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'I go first', 1.3, BURN(1));
      if (s === 1) return pierce(b, u, 'Scarlet arc', 1.2, 0.7);
      if (s === 2) return sweep(b, u, 'Yesterday’s fire', 0.65, BURN(0.6));
      if (s === 3) { help(b, u, 'Everyone, follow me!'); buff(b, u, 'heart', 'Everyone, follow me!', 2, { atk: 0.2 }); return b.advance(u, 0.4); }
      charge(b, u, 'He raises his sword. He always does. Break him!');
    }, { elite: true, big: true, phases: 3, becomes: 'feinVoid', phaseText: 'The void remembers him, too!', onBroken: stopCharge('He trips over his cape'), phaseStats: u => ({ hp: u.base.hp * 1.15, atk: u.base.atk * 1.1, spd: u.base.spd * 1.08 }) }),
    feinVoid: E('Voided Fein', 'void', ['light', 'ice', 'physical', 'spectral'], 130, 16000, 234, 113, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Burned out', 1.8, BLIGHT(1)); }
      const s = u.n % 6;
      if (s === 0) return strike(b, u, 'Empty ember', 1.25, SUNDER(0.8));
      if (s === 1) return pierce(b, u, 'Black arc', 1.2, 0.75);
      if (s === 2) return sweep(b, u, 'Cold fire', 0.7, BLIGHT(0.6));
      if (s === 3) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Everything he forgot', 0.38); return; }
      if (s === 4) { help(b, u, 'Nobody follows'); buff(b, u, 'heart', 'Nobody follows', 2, { atk: 0.15, dr: 0.15 }); return b.advance(u, 0.4); }
      charge(b, u, 'He raises his sword. No one is behind him. Break him!');
    }, { elite: true, big: true, phases: 3, phaseText: 'He gets up again. He always did.', actions: () => 2, drain: 4, onBroken: stopCharge('For one second, it is really him') }),

    // only used by the rule tests for now
    squire: E('Bone squire', 'physical', ['ice', 'wind', 'void', 'light'], 20, 2100, 210, 94, (b, u) => strike(b, u, 'Rusted blade', 1)),
  };
  // The Will: three health bars, and with each one The Will holds back less. The Will has no pronouns, so the texts do without them.
  {
    const will = (b, u) => {
      const p = u.phase;
      if (u.mem.charging) { u.mem.charging = false; return p > 2 ? sweep(b, u, 'What is and is not', 1.9, HEX(1)) : sweep(b, u, 'Let there be nothing', 1.75, SUNDER(0.7)); }
      const s = u.n % (4 + p);
      if (s === 0) return strike(b, u, 'You will fall', 1.3, BLEED(0.8));
      if (s === 1) return sweep(b, u, 'You will kneel', p > 1 ? 0.72 : 0.62, STICKY(0.5));
      if (s === 2) return pierce(b, u, 'The black wing', 1.2, 0.75);
      if (s === 3) { help(b, u, 'So be it'); buff(b, u, 'foresight', 'So be it', 2, { atk: 0.15, dr: 0.1 }); return b.advance(u, 0.35); }
      if (s === 4 && p > 1) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Six red moons', 0.4); return; } // one for each orb
      if (s === 5 && p > 2) { sweep(b, u, 'You were never here', 0.7); if (b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'A skill point never existed' }); } return; }
      charge(b, u, 'The Will is about to decide. Break The Will!');
    };
    const W = (name, spd, more) => E(name, 'light', ['void', 'physical', 'fire', 'spectral', 'ice'], 135, 16000, 235, spd, will, { elite: true, big: true, phases: 3, onBroken: stopCharge('The word is never spoken'), ...more });
    enemies.willBoss = W('The Will', 108, { actions: () => 1, becomes: 'willBoss2', phaseText: 'The Will stops being curious.', phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.04, spd: u.base.spd * 1.04 }) });
    enemies.willBoss2 = W('The Will, unfolded', 112, { actions: () => 2, becomes: 'willBoss3', phaseText: 'Is. Is not. The Will no longer cares which.', phaseStats: u => ({ hp: u.base.hp * 1.1, atk: u.base.atk * 1.04, spd: u.base.spd * 1.04 }) });
    enemies.willBoss3 = W('The Will, absolute', 116, { actions: () => 2 });
  }
  // battle 60: the beast as it was in battle 56, then its true form. Lao shows his own in between
  enemies.joyBoss = { ...enemies.joyeater, phases: 2, becomes: 'joytrue', phaseText: 'The Joy-Eater sheds its skin!', phaseStats: u => ({ hp: u.base.hp * 1.35, atk: u.base.atk * 1.05, spd: u.base.spd * 1.04 }), onPhase: turns('lao', 'dragon') };
  // Voided variants of areas 1 and 2: Void element, always weak to Light, and their hits drain energy.
  for (const k of ['raider', 'archer', 'shaman', 'boar', 'boarking', 'skeleton', 'wolf', 'bat', 'wyrmling', 'wyrm']) {
    const d = enemies[k];
    enemies['v_' + k] = { ...d, name: d.name.startsWith('The ') ? 'The Voided ' + d.name.slice(4) : 'Voided ' + d.name.toLowerCase(), element: 'void', weak: ['light', ...d.weak.filter(w => w !== 'light').slice(0, 2)], drain: 4, stats: { ...d.stats, hp: d.stats.hp * 1.05, atk: d.stats.atk * 1.05 } };
  }
  // The afflicted programs of the Cyberse, made in the same way. ROOT gives in after its first health bar, and the sickness crawls out.
  for (const k of ['byte', 'firewall', 'packet', 'wireframe', 'daemon', 'rootBoss']) {
    const d = enemies[k];
    enemies['a_' + k] = { ...d, name: k === 'rootBoss' ? 'ROOT, afflicted' : 'Afflicted ' + d.name.toLowerCase(), element: 'void', weak: ['light', ...d.weak.filter(w => w !== 'light' && w !== 'void').slice(0, k === 'rootBoss' ? 3 : 2)], drain: 4, stats: { ...d.stats, hp: d.stats.hp * 1.05, atk: d.stats.atk * 1.05 } };
  }
  Object.assign(enemies.a_rootBoss, { actions: () => 1, onTurn: undefined, becomes: 'affliction', phaseText: 'Something crawls out of ROOT!', phaseStats: u => ({ hp: u.base.hp * 1.2, atk: u.base.atk * 1.05, spd: u.base.spd * 1.05 }) });
  // Time-warped variants (act 5): the same creatures, but sometimes the next moment comes too early: every third action pulls their next turn closer.
  for (const k of ['gummy', 'cane', 'cotton', 'ginger', 'jelly', 'choco', 'spades', 'hearts', 'diamonds', 'clubs', 'jack', 'cogspider', 'cuckoo', 'pendulum', 'hourglass', 'springhound', 'masterclock', 'byte', 'firewall', 'wireframe', 'daemon', 'sketch', 'eraser', 'inkling', 'herald', 'briar']) {
    const d = enemies[k];
    enemies['t_' + k] = { ...d, name: d.name.startsWith('The ') ? `The time-warped ${d.name.slice(4)}` : `Time-warped ${d.name[0].toLowerCase()}${d.name.slice(1)}`, ai(b, u) { d.ai(b, u); if (u.n % 3 === 2 && u.hp > 0 && !u.mem.charging && !d.elite) b.advance(u, 0.3); } };
  }
  Object.assign(enemies.t_masterclock, { onPhase: undefined, phaseText: 'The Master Clock strikes thirteen!' });
  // The challenges: three bosses who no longer hold back. One health bar, two actions per turn, and stronger still below half HP.
  const grow = (b, u) => { // EX2 and the hole (`grows` of the stage): every few turns the boss gains ATK for good, so nobody can sit the fight out
    const g = b.data.encounters[b.S.encounter].grows; if (!g || (u.mem.turns = (u.mem.turns || 0) + 1) % g.every) return;
    b.addFx(u, { k: 'orders', name: g.name || 'No mercy', kind: 'buff', mods: { atk: g.atk }, maxStacks: 99 }); b.emit('note', u, { text: (g.name || 'No mercy') + '!' });
  };
  const duel = (k, name, spd, rageName, broken, ai) => { const d = enemies[k]; enemies['x_' + k] = { ...d, name, tough: 130, stats: { ...d.stats, spd }, phases: 1, actions: () => 2, onPhase: undefined, onTurn: (b, u) => { rage(rageName, { atk: 0.2, spd: 0.15 })(b, u); grow(b, u); }, onBroken: stopCharge(broken), ai }; };
  duel('fixBoss', 'Fix, giving her all', 112, 'I’m only getting started', 'The fire goes out for a moment', (b, u) => {
    if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Everything', 1.9, BURN(1)); }
    const s = u.n % 7;
    if (s === 0) return strike(b, u, 'Palm flame', 1.1, BURN(1));
    if (s === 1) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Hundred palms', 0.34); return; }
    if (s === 2) return pierce(b, u, 'Fire ribbon', 1.15, 0.65);
    if (s === 3) return sweep(b, u, 'Ring of fire', 0.65, BURN(0.7));
    if (s === 4) return strike(b, u, 'Heel of the sun', 1.5, SUNDER(0.8));
    if (s === 5) { help(b, u, 'Show me more!'); b.side('hero').forEach(h => b.gain(h, 10)); buff(b, u, 'squeal', 'Show me more!', 2, { atk: 0.2 }); return b.advance(u, 0.4); } // she still cheers for the other side
    charge(b, u, 'This is everything I have. Break her!');
  });
  duel('vartyesBoss', 'Vartyes, lost to the Void', 114, 'The void laughs along', 'The void closes its eyes', (b, u) => {
    if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'What lies in the void', 1.9, HEX(1)); }
    const s = u.n % 8;
    if (s === 0) return strike(b, u, 'Demon claw', 1.2, SUNDER(0.8));
    if (s === 1) return pierce(b, u, 'Razor deck', 1.15, 0.7);
    if (s === 2) return sweep(b, u, 'Hands from below', 0.6, [0.5, { k: 'shackle', name: 'Shackled', kind: 'debuff', turns: 2, mods: { spd: -0.25 } }]);
    if (s === 3) { const won = b.rand() < 0.5; strike(b, u, 'Double or nothing', won ? 1.8 : 0.5); return b.emit('note', u, { text: won ? 'Double!' : 'Nothing!' }); }
    if (s === 4) { sweep(b, u, 'Empty the table', 0.55); b.side('hero').forEach(h => b.drain(h, 10)); return; }
    if (s === 5) { sweep(b, u, 'Void laughter', 0.6); if (b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'Stole a skill point' }); } return; }
    if (s === 6) { help(b, u, 'Reshuffle'); buff(b, u, 'reshuffle', 'Reshuffle', 2, { atk: 0.25 }); return b.advance(u, 0.5); }
    charge(b, u, 'Something in the dark opens its eyes. Break him!');
  });
  duel('seerBoss', 'The Seer, unmasked', 112, 'More than one percent', 'He did not see that coming', (b, u) => {
    if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'What could have been', 1.9, HEX(1)); }
    const s = u.n % 7;
    if (s === 0) return strike(b, u, 'Crimson thorn', 1.2, SUNDER(0.7));
    if (s === 1) return sweep(b, u, 'Crown of thorns', 0.65, BLEED(0.6));
    if (s === 2) return pierce(b, u, 'What is', 1.15, 0.65);
    if (s === 3) { sweep(b, u, 'The other road', 0.5); return b.side('hero').forEach(h => b.delay(h, 0.15)); } // they have to walk back to where the road split
    if (s === 4) { for (let i = 0; i < 6 && b.side('hero').length; i++) strike(b, u, 'Six stars', 0.36); return; }
    if (s === 5) { help(b, u, 'What is not'); buff(b, u, 'foresight', 'Foresight', 2, { dr: 0.2 }); return b.advance(u, 0.4); }
    charge(b, u, 'He opens a door that was never there. Break him!');
  });
  // ---------- the seven dungeons: a small creature, a warden and a big boss for each element ----------
  // Every element is a weakness in three of them, so that nobody is useless down there.
  const WARD = (b, u) => { help(b, u, 'Ward of the depths'); b.allies(u).forEach(x => buff(b, x, 'wall', 'Ward', 2, undefined, { shield: Math.round(b.stat(u, 'hp') * 0.08) })); };
  const deep = { elite: true, big: true };
  Object.assign(enemies, {
    fireImp: E('Cinderling', 'fire', ['ice', 'physical', 'wind'], 20, 1800, 200, 104, (b, u) => strike(b, u, 'Ember toss', 0.95, u.n % 2 ? BURN(0.7) : null)),
    fireWarden: E('Lava warden', 'fire', ['ice', 'physical', 'wind'], 40, 4200, 225, 92, (b, u) => u.n % 3 === 1 ? WARD(b, u) : pierce(b, u, 'Molten fist', 1.15, 0.5, BURN(0.8))),
    dungeonFire: E('Magmaw, Drake of the Crater', 'fire', ['ice', 'physical', 'wind'], 80, 13000, 230, 104, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Eruption', 1.7, BURN(1)); }
      const s = u.n % 4;
      if (s === 0) return strike(b, u, 'Magma bite', 1.3, BURN(1));
      if (s === 1) return sweep(b, u, 'Crater rain', 0.65, BURN(0.6));
      if (s === 2) return pierce(b, u, 'Obsidian tail', 1.2, 0.6, SUNDER(0.7));
      charge(b, u, 'All three craters are filling up. Break it!');
    }, { ...deep, onTurn: rage('Boiling over', { atk: 0.2, spd: 0.15 }), onBroken: stopCharge('The lava cools down') }),

    iceImp: E('Rimeling', 'ice', ['fire', 'light', 'spectral'], 20, 1800, 195, 100, (b, u) => strike(b, u, 'Icicle jab', 0.95, u.n % 2 ? CHILL(0.7) : null)),
    iceWarden: E('Glacier warden', 'ice', ['fire', 'light', 'spectral'], 40, 4500, 215, 88, (b, u) => u.n % 3 === 1 ? WARD(b, u) : pierce(b, u, 'Frozen fist', 1.15, 0.5, CHILL(0.8))),
    dungeonIce: E('Old Rimetusk', 'ice', ['fire', 'light', 'spectral'], 90, 14500, 230, 94, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Avalanche', 1.7, CHILL(1)); }
      const s = u.n % 4;
      if (s === 0) return pierce(b, u, 'Tusk sweep', 1.25, 0.65);
      if (s === 1) return sweep(b, u, 'Glacier stomp', 0.65, CHILL(0.7));
      if (s === 2) return strike(b, u, 'Breath of the ice age', 1.2, FREEZE(0.6));
      charge(b, u, 'The glacier on its back begins to slide. Break it!');
    }, { ...deep, onTurn: rage('It remembers the ice age', { atk: 0.2, dr: 0.1 }), onBroken: stopCharge('The glacier holds') }),

    physicalImp: E('Pebbling', 'physical', ['ice', 'wind', 'void'], 20, 2000, 200, 96, (b, u) => strike(b, u, 'Pebble toss', 0.95, u.n % 2 ? BLEED(0.7) : null)),
    physicalWarden: E('Quarry warden', 'physical', ['ice', 'wind', 'void'], 40, 4600, 220, 88, (b, u) => u.n % 3 === 1 ? WARD(b, u) : pierce(b, u, 'Stone fist', 1.2, 0.5, SUNDER(0.7))),
    dungeonPhysical: E('The Last Foreman', 'physical', ['ice', 'wind', 'void'], 90, 13500, 235, 94, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Quarry collapse', 1.75, SUNDER(1)); }
      const s = u.n % 5;
      if (s === 0) return strike(b, u, 'Hammer fist', 1.4, SUNDER(0.8));
      if (s === 1) return sweep(b, u, 'Rockslide', 0.65, BLEED(0.5));
      if (s === 2) { help(b, u, 'Iron plating'); return buff(b, u, 'wall', 'Iron plating', 2, { atk: 0.15 }, { shield: Math.round(b.stat(u, 'hp') * 0.05) }); }
      if (s === 3) return pierce(b, u, 'Pick and shovel', 1.2, 0.6);
      charge(b, u, 'It rings the bell for the end of the shift. Break it!');
    }, { ...deep, onTurn: rage('Overtime', { atk: 0.2, spd: 0.2 }), onBroken: stopCharge('The furnace sputters') }),

    lightImp: E('Glintling', 'light', ['physical', 'spectral', 'void'], 20, 1700, 200, 106, (b, u) => strike(b, u, 'Dazzling wink', 0.95, u.n % 2 ? HEX(0.7) : null)),
    lightWarden: E('Dawn warden', 'light', ['physical', 'spectral', 'void'], 40, 4200, 220, 92, (b, u) => u.n % 3 === 1 ? WARD(b, u) : pierce(b, u, 'Radiant fist', 1.15, 0.5, HEX(0.7))),
    dungeonLight: E('The Many-Eyed Dawn', 'light', ['physical', 'spectral', 'void'], 80, 12500, 235, 106, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'A thousand eyes open', 1.7, HEX(1)); }
      const s = u.n % 4;
      if (s === 0) return strike(b, u, 'Unblinking stare', 1.4, SUNDER(0.8));
      if (s === 1) return sweep(b, u, 'Feather verdict', 0.65, HEX(0.6));
      if (s === 2) return pierce(b, u, 'Wheel within a wheel', 1.2, 0.6);
      charge(b, u, 'All the eyes close at once. Break it!');
    }, { ...deep, onTurn: rage('Be not afraid', { atk: 0.2, spd: 0.15 }), onBroken: stopCharge('It has to blink') }),

    windImp: E('Gustling', 'wind', ['fire', 'ice', 'void'], 20, 1600, 190, 114, (b, u) => strike(b, u, 'Gust slap', 0.9, u.n % 2 ? SHEAR(0.8, 1) : null)),
    windWarden: E('Gale warden', 'wind', ['fire', 'ice', 'void'], 40, 4000, 215, 98, (b, u) => u.n % 3 === 1 ? WARD(b, u) : pierce(b, u, 'Gale fist', 1.15, 0.5, SHEAR(0.8, 1))),
    dungeonWind: E('Sirocca, Mother of Storms', 'wind', ['fire', 'ice', 'void'], 80, 12500, 220, 114, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Eye of the storm', 1.6, SHEAR(1, 2)); }
      const s = u.n % 4;
      if (s === 0) return strike(b, u, 'Talon dive', 1.35, BLEED(0.8));
      if (s === 1) return pierce(b, u, 'Razor feathers', 1.15, 0.6, SHEAR(1, 2));
      if (s === 2) return sweep(b, u, 'Wingbeat', 0.6, SHEAR(0.7, 1));
      charge(b, u, 'The wind holds its breath. Break it!');
    }, { ...deep, onTurn: rage('Tailwind', { atk: 0.15, spd: 0.25 }), onBroken: stopCharge('She falls out of the wind') }),

    spectralImp: E('Gravelight', 'spectral', ['physical', 'fire', 'light'], 20, 1700, 200, 102, (b, u) => strike(b, u, 'Cold fingers', 0.95, u.n % 2 ? HEX(0.7) : null)),
    spectralWarden: E('Crypt warden', 'spectral', ['physical', 'fire', 'light'], 40, 4200, 220, 92, (b, u) => u.n % 3 === 1 ? WARD(b, u) : pierce(b, u, 'Grave fist', 1.15, 0.5, HEX(0.7))),
    dungeonSpectral: E('The Lantern Bearer', 'spectral', ['physical', 'fire', 'light'], 80, 12800, 230, 102, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Lights out', 1.7, HEX(1)); }
      const s = u.n % 4;
      if (s === 0) return pierce(b, u, 'Harvest scythe', 1.25, 0.65);
      if (s === 1) return strike(b, u, 'Follow the lantern', 1.3, HEX(1));
      if (s === 2) return sweep(b, u, 'Procession of souls', 0.65);
      charge(b, u, 'The lantern burns brighter and brighter. Break it!');
    }, { ...deep, drain: 4, onTurn: rage('Overdue souls', { atk: 0.2, spd: 0.15 }), onBroken: stopCharge('The lantern flickers') }),

    voidImp: E('Hungerling', 'void', ['light', 'wind', 'spectral'], 20, 1800, 200, 104, (b, u) => { const t = strike(b, u, 'Hungry nibble', 0.95, u.n % 2 ? BLIGHT(0.6) : null); if (u.hp > 0 && t) b.heal(u, b.stat(u, 'hp') * 0.06); }),
    voidWarden: E('Waste warden', 'void', ['light', 'wind', 'spectral'], 40, 4200, 225, 92, (b, u) => u.n % 3 === 1 ? WARD(b, u) : pierce(b, u, 'Hollow fist', 1.15, 0.5, BLIGHT(0.7))),
    dungeonVoid: E('Maw of the Wastelands', 'void', ['light', 'wind', 'spectral'], 80, 13000, 230, 102, (b, u) => {
      if (u.mem.charging) { u.mem.charging = false; return sweep(b, u, 'Devour the horizon', 1.7, BLIGHT(1)); }
      const s = u.n % 4;
      if (s === 0) { strike(b, u, 'Endless hunger', 1.3, BLIGHT(0.8)); if (u.hp > 0) b.heal(u, b.stat(u, 'hp') * 0.02); return; }
      if (s === 1) return pierce(b, u, 'Lash of the deep', 1.2, 0.6);
      if (s === 2) return sweep(b, u, 'Falling lands', 0.65, SUNDER(0.5));
      charge(b, u, 'It opens wider than it should be able to. Break it!');
    }, { ...deep, onTurn: rage('Never full', { atk: 0.25, spd: 0.1 }), onBroken: stopCharge('It chokes on a hill') }),
  });
  // Act pre-6: the generals train everybody (battles 133 to 140), and four masters hold nothing back (challenges 4004 to 4007). They fight with the moves they have in the party.
  // steps: what they do in turn. Then they announce `last`, which a break prevents.
  const bout = (name, element, weak, spd, steps, text, last, broken, fury, more) => E(name, element, weak, 130, 16000, 234, spd, (b, u) => {
    if (u.mem.charging) { u.mem.charging = false; return last(b, u); }
    const s = u.n % (steps.length + 1); if (s < steps.length) steps[s](b, u); else charge(b, u, text);
  }, { elite: true, big: true, actions: () => 2, onTurn: rage(fury, { atk: 0.15, spd: 0.12 }), onBroken: stopCharge(broken), ...more });
  const often = (name, n, mult, fx) => (b, u) => { for (let i = 0; i < n && b.side('hero').length; i++) strike(b, u, name, mult, fx); }, S = (...a) => (b, u) => strike(b, u, ...a), P = (...a) => (b, u) => pierce(b, u, ...a), W = (...a) => (b, u) => sweep(b, u, ...a);
  const ready = (name, mods, part = 0.4, more) => (b, u) => { help(b, u, name); buff(b, u, 'heart', name, 2, mods, more?.(b, u)); b.advance(u, part); }, wall = part => (b, u) => ({ shield: Math.round(b.stat(u, 'hp') * part) }), late = (name, mult, part) => (b, u) => { sweep(b, u, name, mult); b.side('hero').forEach(h => b.delay(h, part)); };
  Object.assign(enemies, {
    callemBoss: bout('Callem, 8th of the 8 Generals', 'ice', ['fire', 'spectral', 'light', 'void'], 103, [S('Frozen edge', 1.2, CHILL(0.8)), P('Glacier cleave', 1.2, 0.7, CHILL(1)), W('Cold morning', 0.68, CHILL(0.5)), ready('Gentle giant', { atk: 0.12, dr: 0.12 }, 0.3, wall(0.02))],
      'He lifts the whole glacier. Break him!', P('Crown of winter', 2.7, 1.4, FREEZE(0.6)), 'He apologises to the glacier', 'He rolls up his sleeves'),
    spectraBoss: bout('Spectra, 7th of the 8 Generals', 'spectral', ['light', 'void', 'fire', 'wind'], 112, [often('Half asleep', 3, 0.45), P('Restless blade', 1.2, 0.75), ready('Five more minutes', { atk: 0.18 }, 0.6), often('Good morning', 6, 0.36, HEX(0.2))],
      'She is waking up. Break her!', W('Nobody told me!', 1.8, HEX(0.7)), 'Asleep again', 'Wide awake'),
    elsynBoss: bout('Elsyn, 6th of the 8 Generals', 'light', ['void', 'physical', 'spectral', 'ice'], 106, [S('Lecture', 1.25, HEX(0.8)), W('Lesson one', 0.7), (b, u) => { help(b, u, 'First aid, applied to me'); b.heal(u, b.stat(u, 'hp') * 0.012); buff(b, u, 'heart', 'First aid', 2, { atk: 0.15 }); b.advance(u, 0.4); }, P('Red ink', 1.25, 0.75, SUNDER(0.7))],
      'She announces a surprise test. Break her!', W('Surprise test', 1.85, SUNDER(0.8)), 'The test is postponed', 'Nobody has done the reading'),
    felisGen: bout('Felis, 5th of the 8 Generals', 'wind', ['ice', 'fire', 'physical', 'spectral'], 114, [S('Spear thrust', 1.2, SHEAR(1, 2)), P('Piercing squall', 1.25, 0.75, SHEAR(0.8, 1)), ready('Headwind', { atk: 0.15 }, 0.5), W('Line of lances', 0.7, SHEAR(0.6, 1))],
      'The wind goes quiet behind him. Break him!', often('Eightfold tempest', 8, 0.5, SHEAR(0.4, 1)), 'His formation is broken', 'General’s gale'),
    vartyesGen: bout('Vartyes, 4th of the 8 Generals', 'void', ['light', 'physical', 'fire', 'wind'], 114, [often('Card trick', 3, 0.45), (b, u) => { const won = b.rand() < 0.5; strike(b, u, 'Double or nothing', won ? 1.8 : 0.6); b.emit('note', u, { text: won ? 'Double!' : 'Nothing!' }); }, W('Fifty-two pick up', 0.68, STICKY(0.5)), (b, u) => { help(b, u, 'Sugar rush'); buff(b, u, 'heart', 'Sugar rush', 2, { atk: 0.18 }); b.advance(u, 0.6); }],
      'He shuffles without looking. Break him!', W('The whole deck', 1.85, HEX(0.6)), 'He drops the deck', 'He has eaten four lollipops'),
    fixGen: bout('Fix, 3rd of the 8 Generals', 'fire', ['ice', 'physical', 'wind', 'void'], 114, [S('Palm flame', 1.25, BURN(1)), often('Hundred palms', 6, 0.37), P('Fire ribbon', 1.2, 0.75, BURN(0.6)), (b, u) => { help(b, u, 'Show me more!'); b.side('hero').forEach(h => b.gain(h, 10)); buff(b, u, 'heart', 'Show me more!', 2, { atk: 0.2 }); b.advance(u, 0.4); }, S('Heel of the sun', 1.6, SUNDER(0.8))],
      'This is everything she has. Break her!', W('Everything', 1.9, BURN(1)), 'The fire goes out for a moment', 'She is only getting started'),
    laoGen: bout('Lao, 2nd of the 8 Generals', 'physical', ['ice', 'light', 'spectral', 'void'], 109, [S('Chain lash', 1.3, BLEED(0.8)), (b, u) => { const t = strike(b, u, 'Golden snare', 1.2, STICKY(0.8)); if (t.hp > 0) b.delay(t, 0.2); }, W('Loose ends', 0.72, SUNDER(0.5)), ready('Tight grip', { atk: 0.15, dr: 0.1 }, 0.4)],
      'Every chain he has rattles. Break him!', P('Shackled sun', 2.9, 1.7, SUNDER(1)), 'He is tangled up in himself', 'He stops being patient'),
    chronosBoss: bout('Chronos, 1st of the 8 Generals', 'physical', ['spectral', 'void', 'light', 'ice'], 112, [S('Tick', 1.3), P('Swing of the hour', 1.3, 0.8, SUNDER(0.6)), late('Five minutes ago', 0.66, 0.12), ready('Wind the clock', { atk: 0.15 }, 0.5)],
      'All of his cogs lock together. Break him!', W('It is almost time', 1.85, SUNDER(0.8)), 'One cog is missing', 'He looks at his watch', { phases: 2, onTurn: undefined, becomes: 'timekeeperBoss', phaseText: 'All clocks strike at once. The Timekeeper is here!', phaseStats: u => ({ atk: u.base.atk * 1.1, spd: u.base.spd * 1.05 }) }),
    timekeeperBoss: bout('Timekeeper Chronos', 'physical', ['spectral', 'void', 'light', 'ice'], 117, [P('Second hand', 1.3, 0.85, SUNDER(0.6)), late('Set back an hour', 0.72, 0.15), often('Sixty seconds', 6, 0.38), (b, u) => { help(b, u, 'Again, from the start'); b.heal(u, b.stat(u, 'hp') * 0.015); buff(b, u, 'heart', 'Again, from the start', 2, { atk: 0.15, dr: 0.1 }); b.advance(u, 0.4); }],
      'One minute to midnight. Break him!', W('Twelve strokes', 1.95, SUNDER(1)), 'The clock stops at 11:59', 'He is out of time', { phases: 2 }),
    // the four masters
    x_vanessa: bout('Vanessa, Guild Master', 'spectral', ['light', 'void', 'ice', 'fire'], 118, [often('Ledger cut', 3, 0.46, BLEED(0.4)), S('Overdue', 1.55, SUNDER(0.8)), (b, u) => { sweep(b, u, 'Everyone pays', 0.68); if (b.S.sp > 0) { b.spend(1); b.emit('note', u, { text: 'Collected a skill point' }); } }, ready('Private meeting', { atk: 0.2 }, 0.6)],
      'She closes the book. Break her!', P('Final notice', 2.9, 1.7, BLEED(1)), 'She has lost her place', 'She takes off her gloves'),
    x_dragon: bout('Lao, the Unchained Dragon', 'light', ['void', 'ice', 'physical', 'spectral'], 113, [S('Thunder lash', 1.35, SUNDER(0.8)), (b, u) => { pierce(b, u, 'Coil of the storm', 1.25, 0.8); b.side('hero').forEach(h => b.delay(h, 0.08)); }, W('Rolling thunder', 0.74), ready('Dragon scales', { atk: 0.18, dr: 0.1 }, 0.4, wall(0.015))],
      'The sky holds its breath. Break him!', W('The dragon wakes', 2, SUNDER(1)), 'A chain he had forgotten holds', 'No lock holds'),
    x_dawn: bout('Voditta, First Light', 'light', ['void', 'spectral', 'physical', 'wind'], 116, [often('Clear shot', 3, 0.47), often('An arrow for everyone', 4, 0.42, HEX(0.25)), W('Shower of light', 0.72), ready('Three in a row', { atk: 0.2 }, 0.6)],
      'She draws the bow until it sings. Break her!', W('Morning breaks', 1.95, HEX(0.8)), 'A cloud passes', 'She has stopped counting'),
    x_nikandra: bout('Nikandra, Champion of the Coliseum', 'physical', ['spectral', 'fire', 'void', 'wind'], 114, [S('Spear of triumph', 1.35, BLEED(0.8)), P('Wings of victory', 1.25, 0.8), ready('Laurel wreath', { atk: 0.22 }, 0.5), often('The crowd roars', 5, 0.42)],
      'The whole coliseum counts to three. Break her!', W('Triumph', 1.95, SUNDER(0.8)), 'The crowd gasps', 'The crowd is on its feet'),
  });
  // Act 6, Aquaria (battles 141 to 170). The king’s guards fight with the moves they have in the party. The Kraken `leads`: it calls tentacles in the middle of the battle, up to four stand beside it,
  // and every one that is cut off costs it ARM of its own HP, so attacks that hit everybody are worth the most.
  const ARM = 0.025, PLACES = [0, 2, 0.5, 1.5];
  Object.assign(enemies, {
    snapper: E('Reef crab', 'physical', ['light', 'void', 'fire'], 30, 2300, 215, 96, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Sidestep'); return buff(b, u, 'heart', 'Sidestep', 2, { dr: 0.2, atk: 0.15 }); } strike(b, u, 'Reef pinch', 1.1, SUNDER(0.4)); }),
    seahorse: E('Wild seahorse', 'light', ['ice', 'physical', 'spectral'], 20, 1800, 215, 112, (b, u) => u.n % 3 === 2 ? pierce(b, u, 'Little gallop', 1.05, 0.5) : strike(b, u, 'Snail lance', 1.1)),
    stinger: E('Stinging jelly', 'spectral', ['fire', 'wind', 'light'], 20, 1900, 205, 102, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Drift of threads', 0.5, HEX(0.3)) : strike(b, u, 'Cold sting', 1, HEX(0.6))),
    barracuda: E('Barracuda', 'wind', ['ice', 'fire', 'spectral'], 20, 2000, 225, 118, (b, u) => { const t = strike(b, u, 'Silver rush', 1.1, BLEED(0.5)); if (t.hp <= 0) b.advance(u, 0.5); }),
    urchin: E('Rolling urchin', 'void', ['wind', 'physical', 'light'], 30, 2500, 205, 90, (b, u) => u.n % 3 === 1 ? often('Prickles', 3, 0.4)(b, u) : pierce(b, u, 'Spiky roll', 1.05, 0.5)),
    lobster: bout('The overgrown lobster', 'physical', ['light', 'ice', 'void', 'fire'], 103, [S('Crusher claw', 1.4, SUNDER(0.7)), often('Feeler whip', 3, 0.42), P('Cutter claw', 1.25, 0.75, BLEED(0.7)), ready('Moult', { atk: 0.15, dr: 0.12 }, 0.4, wall(0.02))],
      'It turns redder and redder. Break it!', W('Boiling over', 1.85, BURN(0.8)), 'It has to look for its anchor', 'It has outgrown its patience'),
    megalodon: bout('Megalodon, king of all sharks', 'wind', ['ice', 'spectral', 'light', 'physical'], 112, [S('Taste test', 1.35, BLEED(1)), W('Wake of the king', 0.72, SHEAR(0.5, 1)), P('Royal bite', 1.3, 0.8, BLEED(0.6)), ready('Blood in the water', { atk: 0.2 }, 0.6)],
      'He opens his mouth, and there is no end to it. Break him!', P('The whole mouthful', 2.9, 1.7, BLEED(1)), 'He bites on his own harpoon', 'He is properly hungry now'),
    inkspawn: E('Inkspawn', 'void', ['light', 'fire', 'wind'], 20, 1900, 215, 106, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Black cloud', 0.5, HEX(0.3)) : strike(b, u, 'Ink squirt', 1.05, HEX(0.5))),
    cuttler: E('Cuttlefish poacher', 'ice', ['fire', 'light', 'void'], 30, 2400, 220, 104, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Change colours'); buff(b, u, 'heart', 'Change colours', 2, { dr: 0.25, atk: 0.15 }); return b.advance(u, 0.4); } strike(b, u, 'Harpoon jab', 1.2, BLEED(0.6)); }),
    karkinBoss: bout('Karkin, guard of the east gate', 'physical', ['light', 'spectral', 'void', 'ice'], 104, [S('Gate pinch', 1.35, SUNDER(0.8)), ready('Shut the gate', { atk: 0.12, dr: 0.12 }, 0.4, wall(0.025)), P('Sideways charge', 1.3, 0.8), W('Rattle the shell', 0.7, SUNDER(0.5))],
      'He lifts the claw that he usually keeps down. Break him!', P('Nobody passes', 2.8, 1.6, SUNDER(1)), 'He is lying on his back', 'He has started to count to three'),
    volitaBoss: bout('Volita, guard of the south gate', 'fire', ['ice', 'physical', 'wind', 'void'], 112, [often('Fin cut', 3, 0.44, BURN(0.4)), P('Spine volley', 1.25, 0.75, BURN(0.7)), ready('Do not touch', { atk: 0.18 }, 0.5), W('Slow poison', 0.7, BURN(0.7))],
      'All eighteen spines stand up. Break her!', W('Eighteen warnings', 1.85, BURN(1)), 'One of the spines is bent', 'You have looked for too long'),
    murenaBoss: bout('Murena, guard of the west gate', 'light', ['void', 'physical', 'wind', 'spectral'], 115, [S('Crevice strike', 1.3, SUNDER(0.6)), (b, u) => { pierce(b, u, 'Live current', 1.25, 0.8); b.side('hero').forEach(h => b.delay(h, 0.08)); }, often('Arc', 5, 0.38), late('Static field', 0.68, 0.12)],
      'The water starts to hum. Break her!', W('Mains voltage', 1.9, HEX(0.7)), 'A fuse has blown', 'She has left the crevice'),
    fuguBoss: bout('Fugu, guard of the north gate', 'void', ['light', 'wind', 'fire', 'physical'], 107, [S('Apologetic bump', 1.3, BLIGHT(0.7)), ready('Deep breath', { atk: 0.2, dr: 0.1 }, 0.5, wall(0.025)), W('Thousand spines', 0.72, BLEED(0.5)), P('Rolling apology', 1.3, 0.8)],
      'He breathes in, and in, and in. Break him!', W('Very sorry about this', 1.95, BLIGHT(0.8)), 'All the air is gone again', 'He has stopped apologising'),
    kraken: bout('The Kraken', 'void', ['light', 'fire', 'physical', 'ice'], 106, [(b, u) => { help(b, u, 'Call the arms'); b.call(u, 'tentacle', PLACES, 2); }, S('Crushing arm', 1.45, SUNDER(0.7)), W('Ink the sea', 0.68, HEX(0.5)), P('Arms from everywhere', 1.25, 0.8)],
      'It puts an arm around every tower. Break it!', W('Pull the city down', 1.9, SUNDER(0.8)), 'It lets go of the towers', 'It has more arms than you have seen', { leads: true }),
    tentacle: E('Tentacle', 'void', ['light', 'fire', 'physical', 'ice', 'wind'], 20, 1900, 205, 100, (b, u) => { if (u.n % 3 === 2) { const t = strike(b, u, 'Squeeze', 1); if (t.hp > 0) b.delay(t, 0.15); return; } strike(b, u, 'Slap', 1); },
      { onDeath(b, u, src) { const k = b.unit(u.caller); if (!k || k.hp <= 1 || k.changing) return; const n = Math.min(k.hp - 1, Math.round(b.stat(k, 'hp') * ARM)); k.hp -= n; b.emit('hit', k, { amount: n, absorbed: 0, src: src.id, of: b.now, kind: 'dot', el: 'void', name: 'a lost arm' }); } }),
    angler: E('Lantern jaw', 'spectral', ['light', 'fire', 'wind'], 30, 2500, 225, 100, (b, u) => u.n % 3 === 1 ? strike(b, u, 'Follow the light', 0.8, HEX(1)) : strike(b, u, 'Snap shut', 1.25)),
    trilobite: E('Trilobite', 'physical', ['spectral', 'void', 'ice'], 40, 2900, 200, 92, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Old armour'); return buff(b, u, 'heart', 'Old armour', 2, { atk: 0.15 }, wall(0.12)(b, u)); } strike(b, u, 'Scuttle', 1.1); }),
    platehead: E('Platehead', 'ice', ['fire', 'light', 'spectral'], 40, 3400, 230, 94, (b, u) => u.n % 3 === 2 ? pierce(b, u, 'Helmet first', 1.15, 0.6) : strike(b, u, 'Guillotine', 1.25, SUNDER(0.7))),
    ammonite: E('Ammonite', 'light', ['void', 'physical', 'wind'], 30, 2600, 215, 103, (b, u) => { if (u.n % 3 === 2) { help(b, u, 'Withdraw'); b.heal(u, b.stat(u, 'hp') * 0.1); return buff(b, u, 'heart', 'Withdraw', 2, { dr: 0.3 }); } often('Spiral shot', 3, 0.42)(b, u); }),
    moonjelly: bout('The moon at the bottom', 'light', ['void', 'spectral', 'fire', 'physical'], 108, [W('Long threads', 0.7, HEX(0.6)), often('Thousand stings', 6, 0.36), (b, u) => { help(b, u, 'Moonrise'); b.heal(u, b.stat(u, 'hp') * 0.01); buff(b, u, 'heart', 'Moonrise', 2, { atk: 0.18 }); b.advance(u, 0.5); }, P('Cold light', 1.3, 0.8, FREEZE(0.3))],
      'It shines so brightly that you can see the bones in your hand. Break it!', W('Noon at the bottom of the sea', 1.95, HEX(1)), 'For a moment, it is properly dark', 'It has woken up'),
    watergolem: bout('The heart of the ocean', 'ice', ['fire', 'light', 'spectral', 'wind'], 110, [S('Breaker', 1.4, SUNDER(0.7)), late('Rip current', 0.7, 0.12), P('Backwash', 1.3, 0.8, CHILL(0.8)), (b, u) => { help(b, u, 'Refill'); b.heal(u, b.stat(u, 'hp') * 0.012); buff(b, u, 'heart', 'Refill', 2, { atk: 0.15, dr: 0.1 }); b.advance(u, 0.4); }],
      'All of the water around you starts to move. Break it!', W('The whole ocean', 1.95, FREEZE(0.3)), 'The water forgets what it was holding', 'The stone burns red', { phases: 2, phaseText: 'The water falls apart, and the heart pulls in twice as much of it!', phaseStats: u => ({ atk: u.base.atk * 1.12, spd: u.base.spd * 1.06 }) }),
  });
  // Act 6, part 2 (battles 171 to 200 and EX3): the bamboo forest, the city of Yamato and the thunder cliffs. The Wu Xing and the shogun fight with the moves they have in the party.
  // Nobody beats Tifeng at 195 (it ends at half of his HP), the Seer at EX3 (at a fifth) and the shogun at 200 (at 95%): `goal` in story.js.
  const both = (...l) => (b, u) => l.forEach(f => f(b, u)), slow = part => b => b.side('hero').forEach(h => b.delay(h, part)), sip = (b, u, n) => b.side('hero').forEach(h => b.drain(h, n));
  Object.assign(enemies, {
    macaque: E('Bamboo macaque', 'physical', ['fire', 'ice', 'void'], 30, 2300, 220, 114, (b, u) => u.n % 3 === 2 ? often('Staff drill', 3, 0.42)(b, u) : strike(b, u, 'Monkey see', 1.15, SUNDER(0.4))),
    bamboocat: E('Bamboo tiger', 'wind', ['fire', 'light', 'spectral'], 40, 2900, 235, 106, (b, u) => u.n % 3 === 1 ? pierce(b, u, 'Pounce through leaves', 1.15, 0.6, SHEAR(0.6, 1)) : strike(b, u, 'Striped claw', 1.25, BLEED(0.5))),
    jiangshi: E('Hopping guard', 'spectral', ['fire', 'light', 'physical'], 40, 3100, 215, 90, (b, u) => { const t = strike(b, u, u.n % 2 ? 'Stiff hug' : 'Hop, hop, hop', 1.15, HEX(0.5)); if (u.hp > 0 && t) b.heal(u, b.stat(u, 'hp') * 0.05); }),
    silkmoth: E('Silk moth', 'void', ['wind', 'fire', 'light'], 20, 1900, 205, 110, (b, u) => { if (u.n % 3 === 1) { const l = b.allies(u), t = b.lowest(u) || u; help(b, u, 'Spin a cocoon', t); return buff(b, t, 'cocoon', 'Cocoon', 2, { dr: 0.15 }, wall(0.12)(b, t)); } sweep(b, u, 'Dust of dreams', 0.5, HEX(0.3)); }),
    crane: bout('The bamboo crane', 'wind', ['fire', 'spectral', 'void', 'ice'], 114, [S('One leg, one strike', 1.4, SUNDER(0.7)), often('Peck, peck, peck', 5, 0.38), P('Wings like blinds', 1.25, 0.8, SHEAR(0.7, 1)), ready('It stands very still', { atk: 0.2, dr: 0.1 }, 0.5)],
      'It lifts its other leg, too. Break it!', W('A thousand falling leaves', 1.9, SHEAR(1, 2)), 'It has to put a foot down', 'It has stopped being elegant'),
    pandrake: bout('Pandrake, scourge of Shishu forest', 'fire', ['ice', 'wind', 'light', 'void'], 104, [S('Bear hug', 1.5, SUNDER(0.8)), P('Bamboo breath', 1.25, 0.8, BURN(0.8)), (b, u) => { help(b, u, 'Snack break'); b.heal(u, b.stat(u, 'hp') * 0.012); buff(b, u, 'heart', 'Snack break', 2, { atk: 0.2 }); b.advance(u, 0.5); }, late('Here comes the panda', 0.75, 0.12)],
      'It takes a very, very deep breath. Break it!', W('Black and white and red all over', 1.95, BURN(1)), 'It has swallowed a bamboo the wrong way', 'It has run out of snacks'),

    ashigaru: E('City spearman', 'physical', ['ice', 'light', 'void'], 40, 2900, 225, 102, (b, u) => u.n % 3 === 1 ? pierce(b, u, 'Wall of spears', 1.1, 0.6) : strike(b, u, 'Long thrust', 1.2, SUNDER(0.5))),
    chochin: E('Lantern ghost', 'fire', ['ice', 'physical', 'spectral'], 20, 2100, 220, 108, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Lantern festival', 0.52, BURN(0.4)) : strike(b, u, 'Long hot lick', 1.1, BURN(0.7))),
    kasa: E('Umbrella ghost', 'ice', ['fire', 'wind', 'spectral'], 30, 2500, 210, 104, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Open umbrella'); return b.allies(u).forEach(x => buff(b, x, 'dry', 'Dry feet', 2, { dr: 0.2 })); } strike(b, u, 'One foot stomp', 1.15, CHILL(0.6)); }),
    kitsune: E('Fox in disguise', 'spectral', ['physical', 'void', 'light'], 30, 2400, 230, 116, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'A leaf on the head'); buff(b, u, 'heart', 'Now you see me', 2, { atk: 0.2, dr: 0.15 }); return b.advance(u, 0.4); } often('Fox fire', 3, 0.42, BURN(0.3))(b, u); }),
    tengu: E('Rooftop tengu', 'wind', ['light', 'ice', 'fire'], 40, 2800, 235, 112, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Feather fan', 0.58, SHEAR(0.6, 1)) : strike(b, u, 'Long nose first', 1.25)),
    giriBoss: bout('Giri, the fiercest flame', 'fire', ['ice', 'void', 'physical', 'wind'], 114, [S('Hot steel', 1.35, BURN(0.8)), often('And another one!', 4, 0.45, BURN(0.3)), P('Sparks everywhere', 1.3, 0.8, BURN(0.6)), ready('I’m not angry!', { atk: 0.22 }, 0.6)],
      'She is very, very angry. Break her!', P('The fiercest cut', 2.9, 1.7, BURN(1)), 'She has tripped over her own scabbard', 'NOW she is angry'),
    fubukiBoss: bout('Fubuki, the raging blizzard', 'ice', ['fire', 'light', 'spectral', 'physical'], 106, [W('Raised eyebrow', 0.72, CHILL(0.7)), S('Frostbitten manners', 1.35, FREEZE(0.3)), ready('A warmer coat', { atk: 0.15, dr: 0.12 }, 0.4, wall(0.025)), P('Avalanche, politely', 1.3, 0.8, CHILL(0.8))],
      'She takes off her gloves, one finger at a time. Break her!', W('The raging blizzard', 1.9, FREEZE(0.4)), 'Her fan has frozen shut', 'She has stopped saying please'),
    hikaruBoss: bout('Hikaru, the bright blade', 'light', ['void', 'spectral', 'fire', 'ice'], 113, [often('Pose, cut, pose', 3, 0.5), S('Dazzling smile', 1.35, HEX(0.9)), ready('One look in the mirror', { atk: 0.22 }, 0.6), P('Left profile', 1.3, 0.8, SUNDER(0.6))],
      'He has found the perfect light. Break him!', W('Hikaru, full length', 1.95, HEX(0.7)), 'Somebody has moved the sun', 'His hair is out of place'),
    yoruBoss: bout('Yoru, the silent void', 'void', ['light', 'wind', 'fire', 'physical'], 116, [both(S('Folded paper', 1.25, BLIGHT(0.8)), (b, u) => sip(b, u, 6)), often('Unsigned letters', 5, 0.37, HEX(0.2)), late('A long silence', 0.7, 0.13), ready('Nobody was here', { atk: 0.18, dr: 0.12 }, 0.5)],
      'They hold up an empty card. Break them!', W('The end of the sentence', 1.95, BLIGHT(1)), 'The ink has run out', 'They write in capital letters'),
    tifengBoss: bout('Tifeng, the calmest storm', 'wind', ['ice', 'fire', 'void', 'spectral'], 117, [P('Falling barometer', 1.35, 0.85, SHEAR(1, 1)), W('Cross breeze', 0.75, SHEAR(0.7, 1)), ready('Breathe in', { atk: 0.2, dr: 0.1 }, 0.6), often('Nine gusts', 9, 0.27)],
      'There is no wind at all. Break him!', W('The calm is over', 2, SHEAR(1, 3)), 'The storm loses its thread', 'He has closed his eyes'),
    // the seer with five of the six hearts. Nothing he does here was in EX1 or in the challenge
    seerHearts: bout('The Seer, with five hearts', 'light', ['light', 'spectral', 'void', 'physical'], 118, [P('Heart of Hoperia', 1.35, 0.85, SUNDER(0.8)), (b, u) => { sweep(b, u, 'Heart of Joyworld', 0.72, STICKY(0.7)); sip(b, u, 8); }, late('Heart of Aeria', 0.72, 0.14), (b, u) => { help(b, u, 'Heart of Thal'); b.heal(u, b.stat(u, 'hp') * 0.008); buff(b, u, 'heart', 'Heart of Thal', 2, { atk: 0.2, dr: 0.1 }); b.advance(u, 0.4); }, often('Heart of Yamato', 7, 0.34)],
      'Five hearts beat at the same time. Break him!', W('Five sixths of a god', 2.05, HEX(0.8)), 'The hearts have lost their rhythm', 'He has stopped playing'),

    raiju: E('Raiju', 'light', ['void', 'physical', 'ice'], 30, 2500, 240, 120, (b, u) => { const t = strike(b, u, 'Quick as a flash', 1.15, SUNDER(0.4)); if (t.hp <= 0) b.advance(u, 0.5); }),
    stormcrow: E('Storm crow', 'wind', ['ice', 'light', 'spectral'], 20, 2100, 225, 115, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Black weather', 0.56, SHEAR(0.5, 1)) : strike(b, u, 'Dive from the clouds', 1.15)),
    stonelamp: E('Walking stone lantern', 'physical', ['wind', 'void', 'fire'], 50, 3600, 215, 88, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Moss and patience'); return buff(b, u, 'heart', 'Moss and patience', 2, { atk: 0.15 }, wall(0.12)(b, u)); } pierce(b, u, 'Five hundred kilos', 1.15, 0.6); }),
    oni: E('Oni of the cliffs', 'fire', ['ice', 'light', 'wind'], 50, 3700, 245, 98, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Drum on the rocks', 0.62, SUNDER(0.4)) : strike(b, u, 'Iron club', 1.35, SUNDER(0.5))),
    raidenBoss: bout('Raiden Rei, shogun of Harumasa', 'thunder', ['void', 'spectral', 'ice', 'fire'], 120, [S('Unhurried', 1.5, SUNDER(0.8)), P('Lightning without thunder', 1.4, 0.9), late('The rain stops to listen', 0.78, 0.14), ready('She has not moved', { atk: 0.22, dr: 0.1 }, 0.6), often('Purple rain', 7, 0.37)],
      'Her hand is on the hilt of Yamato. Break her!', W('Cut the horizon', 2.2, SUNDER(1)), 'For a moment, she looks interested', 'She has decided to look'),
  });
  Object.assign(enemies, { // Down the hole (challenge 4008): Alice at level 105. She shrinks, she grows, and every fourth turn everybody falls a little deeper (`grows`)
    x_alice: bout('Alice, through the glass', 'void', ['light', 'fire', 'physical', 'wind'], 120, [P('Vorpal slice', 1.4, 0.85, BLEED(0.8)), often('House of cards', 6, 0.4), (b, u) => { sweep(b, u, 'A very mad tea', 0.74, STICKY(0.6)); sip(b, u, 6); },
      (b, u) => { const big = u.mem.big = !u.mem.big, name = big ? 'Eat me' : 'Drink me'; help(b, u, name); buff(b, u, 'heart', name, 2, big ? { atk: 0.25 } : { spd: 0.2, dr: 0.12 }); b.advance(u, 0.5); }, late('Still falling', 0.74, 0.14)],
      'She counts everybody’s heads. Break her!', W('Off with all of them!', 2.05, BLEED(1)), 'The crown slips over her eyes', 'Curiouser and curiouser', { onTurn: (b, u) => { rage('Curiouser and curiouser', { atk: 0.15, spd: 0.12 })(b, u); grow(b, u); } }),
  });
  // Challenging the shogun (challenge 4009): she can't be beaten, there are 15 cycles to deal as much damage as possible. The longer it takes, the harder she strikes (`grows`)
  enemies.x_raiden = { ...enemies.raidenBoss, name: 'Raiden Rei, shogun of Harumasa', tough: 160, onTurn: grow };
  // The event “No Holidays for Vanessa”: the creatures of the winter night, a yeti, and Krampus. The Will of Krampus is beaten at half of the health bar (`goal` in story.js).
  Object.assign(enemies, {
    snowman: E('Grumpy snowman', 'ice', ['fire', 'light', 'physical'], 30, 2600, 220, 96, (b, u) => { if (u.n % 3 === 1) { help(b, u, 'Roll a bigger belly'); return buff(b, u, 'heart', 'Bigger belly', 2, { atk: 0.15 }, wall(0.1)(b, u)); } strike(b, u, 'Snowball, right in the face', 1.15, CHILL(0.6)); }),
    nutcracker: E('Runaway nutcracker', 'physical', ['ice', 'void', 'light'], 40, 3000, 230, 102, (b, u) => u.n % 3 === 1 ? pierce(b, u, 'Left, right, left', 1.1, 0.6) : strike(b, u, 'Crack a nut', 1.25, SUNDER(0.6))),
    giftmimic: E('Gift with teeth', 'spectral', ['light', 'ice', 'void'], 20, 2200, 225, 110, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Surprise!', 0.55, HEX(0.4)) : strike(b, u, 'Not for you', 1.15, BLEED(0.5))),
    wildtree: E('Tree that said no', 'wind', ['ice', 'fire', 'light'], 40, 3300, 220, 94, (b, u) => u.n % 3 === 1 ? often('Bauble barrage', 3, 0.42)(b, u) : pierce(b, u, 'Needle storm', 1.1, 0.6, SHEAR(0.5, 1))),
    krampling: E('Krampling', 'fire', ['ice', 'light', 'void'], 30, 2500, 230, 112, (b, u) => { const t = strike(b, u, u.n % 2 ? 'Little birch' : 'Coal for everybody', 1.1, BURN(0.6)); if (t.hp <= 0) b.advance(u, 0.5); }),
    icewraith: E('Frost wraith', 'ice', ['fire', 'light', 'void'], 30, 2400, 225, 108, (b, u) => u.n % 3 === 2 ? sweep(b, u, 'Cold shoulder', 0.55, CHILL(0.5)) : strike(b, u, 'Fingers like icicles', 1.15, FREEZE(0.15))),
    krampusWill: bout('The Will of Krampus', 'void', ['ice', 'light', 'physical', 'fire'], 114, [P('You are on the list', 1.35, 0.85, HEX(0.7)), often('Chains, chains, chains', 5, 0.38), W('The birch is out', 0.72, BLIGHT(0.5)), ready('Read it out loud', { atk: 0.2, dr: 0.1 }, 0.5)],
      'The whole list unrolls. Break the reader!', W('Every single name', 1.95, HEX(0.8)), 'The list is upside down', 'The bells have stopped ringing'),
    yeti: bout('The yeti of the pass', 'ice', ['fire', 'light', 'void', 'ice'], 100, [S('Big hug', 1.45, SUNDER(0.7)), P('Snow shovel hands', 1.3, 0.8, CHILL(0.7)), late('Who is making that noise?', 0.72, 0.12), ready('Pull the blanket back', { atk: 0.15, dr: 0.12 }, 0.4, wall(0.02))],
      'It takes a very deep breath. Break it!', W('QUIET!', 2, FREEZE(0.3)), 'It yawns', 'It will never fall asleep again'),
    oldKrampus: bout('Krampus', 'fire', ['ice', 'light', 'void', 'physical'], 116, [S('The birch', 1.45, BURN(0.8)), W('A sack of coal', 0.75, BURN(0.5)), often('Cowbells', 6, 0.38), ready('Lick of the lips', { atk: 0.18, dr: 0.1 }, 0.5), P('Into the basket', 1.35, 0.85, SUNDER(0.7))],
      'He opens the sack as wide as a house. Break him!', W('Christmas is over', 2.05, BURN(1)), 'He is caught in his own chains', 'He has started to sing', { phases: 2, phaseText: 'He empties the sack, and there is a fire at the bottom of it!', phaseStats: u => ({ atk: u.base.atk * 1.1, spd: u.base.spd * 1.05 }) }),
  });
  const encounters = { test: { name: 'Rule tests', lvl: 40, party: ['fein', 'vartyes', 'lucia', 'liora'], waves: [['raider', 'shaman', 'wolf'], ['squire', 'squire']] } };
  [...root.Story.fights, ...root.Story.hunts, ...root.Story.dungeons, ...root.Story.duels, ...root.Story.extras, ...root.Story.events].forEach(f => { encounters['f' + f.n] = f; });
  root.GameData = { heroes, enemies, encounters, sets: root.Gear.sets, machines: root.Tinker.machines, lessons: root.Gates.lessons };
})(globalThis);
