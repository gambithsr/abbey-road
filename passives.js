// Second and third passive of every hero, in that order (the first one is the talent in heroes.js).
// The major nodes of the Guild boost (guild.js) unlock them, from the levels in Combat.PASSIVE_LEVELS on. A passive can have:
//   stats: flat bonuses that are part of the hero's own stats from then on
//   live(b, me): bonuses that change during a battle; must not depend on speed or max HP bonuses
//   the same hooks as a hero (onStart, onTurn, onAllyAct, onAllyAttack, onAllyHurt, onKill, onBreak, dmgVs)
//   onFall(b, me, u): an ally is about to fall; return true after giving them HP again
(function (root) {
  const heroes = root.Heroes;
  const buff = (b, t, k, name, turns, mods, more) => b.addFx(t, { k, name, kind: 'buff', turns, mods, ...more });
  const party = (b, f) => b.side('hero').forEach(f);
  const own = f => (b, me, src, kind, t) => { if (src === me) f(b, me, kind, t); };        // after her or his own action
  const shears = u => u.fx.filter(f => f.kind === 'dot' && f.el === 'wind').reduce((n, f) => n + (f.stacks || 1), 0);

  const all = {
    alta: [
      { name: 'Quiet focus', desc: 'At 5 Tempo she gains 15% crit rate.', live: (b, me) => ({ cr: b.fx(me, 'tempo')?.stacks >= 5 ? 0.15 : 0 }) },
      { name: 'Never out of breath', desc: 'Using her ultimate at 5 Tempo returns 1 skill point and 20 energy.',
        onAllyAct: own((b, me, kind) => { if (kind === 'ult' && b.fx(me, 'tempo')?.stacks >= 5) { b.spend(-1); b.gain(me, 20); } }) }],

    callem: [
      { name: 'Gentle giant', desc: 'At the start of his turn he shields the most injured ally for 40% of his DEF for 2 turns.',
        onTurn(b, me) { buff(b, b.lowest(me), 'giant', 'Gentle giant', 2, undefined, { shield: Math.round(b.stat(me, 'def') * 0.4) }); } },
      { name: 'Endless winter', desc: 'After his ultimate, all enemies are slowed by 12% for 2 turns.',
        onAllyAct: own((b, me, kind) => { if (kind === 'ult') for (const x of b.foes(me)) b.tryDebuff(me, x, 1.2, { k: 'rime', name: 'Rime', kind: 'debuff', turns: 2, mods: { spd: -0.12 } }); }) }],

    fein: [
      { name: 'Hot-headed', desc: 'The lower his HP, the higher his ATK, up to 30% more.', live: (b, me) => ({ atk: 0.3 * Math.max(0, 1 - me.hp / me.base.hp) }) },
      { name: 'Wildfire', desc: 'After his ultimate, all enemies Burn for 2 turns. Defeating an enemy gives him 10 more energy.',
        onAllyAct: own((b, me, kind) => { if (kind === 'ult') for (const x of b.foes(me)) b.tryDebuff(me, x, 1.2, { k: 'burn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.5, scaled: true, turns: 2 }); }),
        onKill: (b, me) => b.gain(me, 10) }],

    felis: [
      { name: 'Headwind', desc: 'His attacks push enemies with 5 or more Wind Shear back by 8% in the turn order.',
        onAllyAttack(b, me, src, t) { if (src === me && t.hp > 0 && shears(t) >= 5) b.delay(t, 0.08); } },
      { name: 'Unbroken line', desc: 'His crit damage rises by 30%. His basic attack also leaves 1 Wind Shear.', stats: { cd: 0.3 },
        onAllyAttack(b, me, src, t, kind) { if (src === me && kind === 'basic' && t.hp > 0) heroes.felis.shear(b, me, t, 1); } }],

    lao: [
      { name: 'Tight grip', desc: 'When an ally breaks an enemy, that enemy is pushed back another 15% and he gains 10 energy.',
        onBreak(b, me, u) { if (u.hp > 0) b.delay(u, 0.15); b.gain(me, 10); } },
      { name: 'Golden links', desc: 'His Break Effect rises by 30%. All other allies start battle able to deal super break damage at 25% strength.', stats: { be: 0.3 },
        onStart(b, me) { party(b, h => { if (h !== me) buff(b, h, 'links', 'Golden links', undefined, { superBreak: 0.25 }); }); } }],

    liliana: [
      { name: 'Lucky stumble', desc: 'Her skill has a 30% chance to return the skill point it cost.', onAllyAct: own((b, me, kind) => { if (kind === 'skill' && b.rand() < 0.3) b.spend(-1); }) },
      { name: 'The more the merrier', desc: 'She deals 8% more damage for each enemy on the field. Her spirits also heal all allies for 15% of her ATK.',
        live: (b, me) => ({ dmg: 0.08 * b.foes(me).length }),
        onAllyAct: own((b, me, kind) => { if (kind !== 'basic') party(b, h => b.heal(h, b.stat(me, 'atk') * 0.15)); }) }],

    vanessa: [
      { name: 'Debt collector', desc: 'Defeating an enemy returns 1 skill point and gives her 20% more ATK for 2 turns.', onKill(b, me) { b.spend(-1); buff(b, me, 'debt', 'Debt collector', 2, { atk: 0.2 }); } },
      { name: 'Private meeting', desc: 'Deals 25% more damage while only one enemy is left.', dmgVs: (b, me) => b.foes(me).length === 1 ? 0.25 : 0 }],

    vartyes: [
      { name: 'Marked deck', desc: 'He starts battle with 2 Cards. His thrown Cards deal 40% more damage.', onStart(b, me) { me.mem.marks = 2; }, dmgVs: (b, me, u, o) => o.kind === 'follow' ? 0.4 : 0 },
      { name: 'The joke is on you', desc: 'Enemies hit by his thrown Cards take 12% more damage from everyone for 2 turns.',
        onAllyAttack(b, me, src, t, kind) { if (src === me && kind === 'follow') b.tryDebuff(me, t, 1.2, { k: 'punchline', name: 'Punchline', kind: 'debuff', turns: 2, mods: { vuln: 0.12 } }); } }],

    lucia: [
      { name: 'Sleight of hand', desc: 'After using her skill, her next turn comes 20% sooner.', onAllyAct: own((b, me, kind) => { if (kind === 'skill') b.advance(me, 0.2); }) },
      { name: 'Two up her sleeve', desc: 'The party can hold 2 more skill points and starts battle with 2 more.', onStart(b) { b.S.maxSp += 2; b.spend(-2); } }],

    tinkerly: [
      { name: 'Whetstone', desc: 'Allies she Tempers also wear down 30% more toughness for 3 turns.', onAllyAct: own((b, me, kind, t) => { if (kind === 'skill') buff(b, t, 'whetstone', 'Whetstone', 3, { wear: 0.3 }); }) },
      { name: 'Masterwork', desc: 'When an enemy is broken, all allies deal 20% more damage for 2 turns.', onBreak(b) { party(b, h => buff(b, h, 'masterwork', 'Masterwork', 2, { dmg: 0.2 })); } }],

    fix: [
      { name: 'Passing the flame', desc: 'When a Kindled ally attacks, the target Burns for 2 turns.',
        onAllyAttack(b, me, src, t) { if (b.fx(src, 'kindle')) b.tryDebuff(me, t, 1.2, { k: 'palmburn', name: 'Burn', kind: 'dot', el: 'fire', dot: 0.4, scaled: true, turns: 2 }); } },
      { name: 'Reborn from ash', desc: 'Once per battle, when she would fall, she rises again with 50% HP and full energy.',
        onFall(b, me, u) { if (u !== me || me.mem.risen) return; me.mem.risen = true; while (b.cleanse(me)); b.heal(me, b.stat(me, 'hp') * 0.5, true); me.energy = me.maxEnergy; b.emit('note', me, { text: 'Reborn from ash!' }); return true; } }],

    voditta: [
      { name: 'Counted arrows', desc: 'Every third attack of hers is followed by an extra arrow for 100% ATK.',
        onAllyAttack(b, me, src, t, kind) {
          if (src !== me || kind === 'follow') return;
          me.mem.arrows = (me.mem.arrows || 0) + 1; const foe = t.hp > 0 ? t : b.foes(me)[0];
          if (me.mem.arrows < 3 || !foe) return;
          me.mem.arrows = 0; b.act(me, this.follow, foe, 'follow');
        },
        follow: { name: 'Counted arrows', target: 'enemy', run: (b, s, t) => b.hit(s, t, { mult: 1, kind: 'follow', tough: 10 }) } },
      { name: 'Nowhere to hide', desc: 'After her skill or ultimate, Unravelled and Thorned enemies take 15% more damage from everyone for 2 turns.',
        onAllyAct: own((b, me, kind) => { if (kind === 'skill' || kind === 'ult') for (const x of b.foes(me)) if (b.fx(x, 'unravel') || b.fx(x, 'thorns')) b.tryDebuff(me, x, 1.2, { k: 'exposed', name: 'Exposed', kind: 'debuff', turns: 2, mods: { vuln: 0.15 } }); }) }],

    acyr: [
      { name: 'Loaded cards', desc: 'Allies deal 12% more damage while the shield from her skill or ultimate holds.',
        onAllyAct: own((b, me, kind) => { if (kind === 'skill' || kind === 'ult') party(b, h => { const f = b.fx(h, 'spade'); if (f) f.mods = { dmg: 0.12 }; }); }) },
      { name: 'Ace high', desc: 'House of cards also returns 1 skill point and slows all enemies by 12% for 2 turns.',
        onAllyAct: own((b, me, kind) => { if (kind !== 'follow') return; b.spend(-1); for (const x of b.foes(me)) b.tryDebuff(me, x, 1.2, { k: 'rime', name: 'Rime', kind: 'debuff', turns: 2, mods: { spd: -0.12 } }); }) }],

    folio: [
      { name: 'Contrarian', desc: 'His skill and ultimate also remove 1 debuff from every ally.', onAllyAct: own((b, me, kind) => { if (kind !== 'basic') party(b, h => b.cleanse(h)); }) },
      { name: 'Tailwind', desc: 'After his ultimate, all allies gain 15% speed for 2 turns.', onAllyAct: own((b, me, kind) => { if (kind === 'ult') party(b, h => buff(b, h, 'tailwind', 'Tailwind', 2, { spd: 0.15 })); }) }],

    liora: [
      { name: 'Guild regular', desc: 'Allies healed by her skill take 15% less damage for 2 turns.', onAllyAct: own((b, me, kind, t) => { if (kind === 'skill') buff(b, t, 'regular', 'Guild regular', 2, { dr: 0.15 }); }) },
      { name: 'Everyone comes home', desc: 'Once per battle, an ally who would fall stays standing with 25% HP.',
        onFall(b, me, u) { if (me.mem.saved) return; me.mem.saved = true; b.heal(u, b.stat(u, 'hp') * 0.25, true); b.emit('note', me, { text: 'Everyone comes home!' }); return true; } }],

    elsyn: [
      { name: 'Pale guard', desc: 'Once between her turns, she also strikes back when an ally below half HP is attacked.',
        onTurn(b, me) { me.mem.guard = false; },
        onAllyHurt(b, me, u, foe) { if (u === me || me.mem.guard || u.hp >= b.stat(u, 'hp') / 2 || foe.hp <= 0 || !b.canReact(me)) return; me.mem.guard = true; b.act(me, heroes.elsyn.follow, foe, 'follow'); } },
      { name: 'Vow of ash', desc: 'Her DEF rises by 20%. Striking back also heals all allies for 4% of her max HP.', stats: { def: 0.2 },
        onAllyAct: own((b, me, kind) => { if (kind === 'follow') party(b, h => b.heal(h, b.stat(me, 'hp') * 0.04)); }) }],
  };
  for (const k in all) heroes[k].passives = all[k];
})(globalThis);
