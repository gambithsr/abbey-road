// Combat rules. No drawing and no page access here, so the same file can run
// in a browser, in tests, or behind another front end later.
// Battle state (battle.S) is plain JSON: it can be saved and loaded as is.
(function (root) {
  const TRACK = 10000;               // distance every unit covers between turns
  const CC_DELAY = 0.25;             // every break pushes the enemy back 25%
  const LIFTED = ['atk', 'def', 'hp', 'dmg', 'cd', 'be', 'vuln', 'basicDmg', 'skillDmg', 'ultDmg', 'followDmg', 'superBreak']; // the effects that a master's lesson makes stronger, see Battle.lift. Speed, crit rate and less damage taken stay as they are
  const ONLY = { basic: 'basic', skill: 'skill', ult: 'ult', follow: 'follow', cataclysm: 'cata' };
  const CATA = { full: 100, own: 15, other: 8, most: 6 }; // cataclysm meter: its size, what a hit by a cataclysm character or another ally adds, most launches after one action
  // Break damage base by attacker level (values between these are interpolated).
  const LEVEL_BASE = [[1, 54], [10, 85.8684], [20, 139.7703], [30, 231.1992], [40, 363.6658], [50, 500], [60, 660], [70, 840], [80, 1040], [90, 1260], [100, 1500], [105, 1640]];
  const ELEMENTS = {
    physical: { name: 'Physical', breakMult: 2,   fx: 'Bleed' },
    fire:     { name: 'Fire',     breakMult: 2,   fx: 'Burn' },
    ice:      { name: 'Ice',      breakMult: 1,   fx: 'Freeze' },
    light:    { name: 'Light',    breakMult: 1,   fx: 'Radiance' },
    wind:     { name: 'Wind',     breakMult: 1.5, fx: 'Wind Shear' },
    spectral: { name: 'Spectral', breakMult: 0.5, fx: 'Entangle' },
    void:     { name: 'Void',     breakMult: 0.5, fx: 'Imprison' },
    thunder:  { name: 'Thunder',  breakMult: 1,   fx: 'Radiance', like: 'light' }, // only Raiden Rei has it (gambit's rule): whatever is true for Light is true for Thunder, too
  };
  const kin = el => ELEMENTS[el]?.like || el, weakTo = (d, el) => d.weak.includes(el) || d.weak.includes(kin(el)); // kin: the element whose weaknesses, tree and gems count
  const AGGRO = { dps: 4, amp: 3, sustain: 5, tinkerer: 3, machine: 2 };
  const REPAIR = 0.5; // a tinkerer's skill gives a damaged machine back this share of its max HP

  // Hero and enemy data hold level 40 stats. HP, ATK and DEF start at 20% of that and keep growing at the same pace; speed never changes.
  // At each of the SPIKES levels a hero's HP, ATK and DEF also jump for good, by the share given there.
  const PASSIVE_LEVELS = [20, 40];     // from here on a hero can have the second and the third passive; the first (talent) is always on. In the game the major nodes of guild.js unlock them
  const passivesAt = lv => PASSIVE_LEVELS.filter(l => lv >= l).length;
  const growth = lv => 0.2 + 0.8 * (lv - 1) / 39, SPIKES = { 60: 0.15, 70: 0.15, 80: 0.15, 90: 0.25, 100: 0.25, 101: 0.05, 102: 0.05, 103: 0.05, 104: 0.05, 105: 0.05 }, spiked = lv => Object.entries(SPIKES).reduce((x, [l, up]) => lv >= l ? x * (1 + up) : x, 1);
  // A hero's own stats at a level, with the bonuses of the first n unlocked passives and of the equipment (Gear.sum). gear.weapon: points of the weapon (weapons.js), added first, so every percentage counts them too. gear.flat: points of the Guild boost, added last.
  function heroStats(d, lv, n = passivesAt(lv), gear) {
    const g = growth(lv) * spiked(lv), s = { be: 0, ehr: 0, res: 0, cr: 0.05, cd: 0.5, ...d.stats, hp: Math.round(d.stats.hp * g), atk: d.stats.atk * g, def: d.stats.def * g };
    for (const k in gear?.weapon) s[k] += gear.weapon[k];
    const more = {};
    for (const l of [...(d.passives || []).slice(0, n).map(p => p.stats), gear?.stats]) for (const k in l) more[k] = (more[k] || 0) + l[k];
    for (const k in more) s[k] = ['hp', 'atk', 'def', 'spd'].includes(k) ? s[k] * (1 + more[k]) : (s[k] || 0) + more[k];
    for (const k in gear?.flat) s[k] = (s[k] || 0) + gear.flat[k];
    s.hp = Math.round(s.hp);
    return s;
  }
  function levelBase(lv) {
    for (let i = 1; i < LEVEL_BASE.length; i++) {
      const [a, x] = LEVEL_BASE[i - 1], [b, y] = LEVEL_BASE[i];
      if (lv <= b) return x + (y - x) * (lv - a) / (b - a);
    }
    return LEVEL_BASE.at(-1)[1];
  }

  class Battle {
    constructor(data, state) { this.data = data; this.S = state; this.ev = []; }

    // encounterKey is a key of data.encounters; party is a list of hero keys or [key, level] pairs.
    // A third entry overrides how many of the two later passives are active (used by tests),
    // a fourth is the hero's equipment as summed up by Gear.sum.
    static create(data, encounterKey, seed, party, lesson = 0) {
      const b = new Battle(data, {
        seed: seed >>> 0, lesson, encounter: encounterKey, wave: 0, phase: 'ready', turn: null,
        sp: 3, maxSp: 5, elapsed: 0, cycle: 0, nextCycle: 150, uid: 0, units: [],
        stats: { dealt: {}, turns: 0, breaks: 0 },
      });
      (party || data.encounters[encounterKey].party).forEach((p, i) => { const [k, l, n, gear] = [].concat(p); b.spawn(k, 'hero', i, l, 1, 1, n, gear); });
      b.spawnWave();
      for (const h of b.side('hero')) b.hook(h, 'onStart');
      return b;
    }

    // ---------- helpers ----------
    rand() { // mulberry32; the seed lives in the state so a saved battle replays the same
      let t = (this.S.seed = (this.S.seed + 0x6D2B79F5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    def(u) { return (u.machine ? this.data.machines : u.side === 'hero' ? this.data.heroes : this.data.enemies)[u.key]; }
    kit(u) { return u.side === 'hero' ? [this.def(u), ...(this.def(u).passives || []).slice(0, u.passives), ...(u.sets || []).map(k => this.data.sets[k].four)] : [this.def(u)]; }
    hook(u, name, ...a) { // runs a hook of the unit, its unlocked passives and full equipment sets, returns the sum of their numbers
      let t = 0; for (const d of this.kit(u)) t += +d[name]?.(this, u, ...a) || 0; return t;
    }
    unit(id) { return this.S.units.find(u => u.id === id); }
    side(s) { return this.S.units.filter(u => u.side === s && u.hp > 0 && !u.away); } // away: out of the battle for a while, see shift
    foes(u) { return this.side(u.side === 'hero' ? 'enemy' : 'hero'); }
    allies(u) { return this.side(u.side); }
    people(s = 'hero') { return this.side(s).filter(u => !u.machine); } // without the machines of the tinkerers
    adjacent(u) { // living neighbours left and right
      const l = this.side(u.side).sort((a, b) => a.slot - b.slot), i = l.indexOf(u);
      return [l[i - 1], l[i + 1]].filter(Boolean);
    }
    stat(u, s) {
      let m = u.fx.reduce((t, f) => t + (f.mods?.[s] || 0) * (f.stacks || 1), 0);
      if (u.passives || u.sets?.length || this.def(u).trait) for (const d of this.kit(u)) m += d.live?.(this, u)[s] || 0;
      return ['hp', 'atk', 'def', 'spd'].includes(s) ? Math.max(0, u.base[s] * (1 + m)) : (u.base[s] || 0) + m;
    }
    fx(u, k) { return u.fx.find(f => f.k === k); }
    shieldOf(u) { return Math.max(0, ...u.fx.map(f => f.shield || 0)); }
    emit(t, u, more) {
      this.ev.push({ t, id: u?.id, hp: u?.hp, max: u && this.stat(u, 'hp'), shield: u && this.shieldOf(u),
        tough: u?.tough, cata: u?.cata, energy: u?.energy, sp: this.S.sp, ...more });
    }
    flush() { const e = this.ev; this.ev = []; return e; }

    spawn(key, side, slot, lvl = 40, hpMul = 1, atkMul = 1, passives = side === 'hero' ? passivesAt(lvl) : 0, gear) {
      const d = (side === 'hero' ? this.data.heroes : this.data.enemies)[key];
      const g = growth(lvl), st = side === 'hero' ? heroStats(d, lvl, passives, gear) : { ...d.stats, hp: Math.round(d.stats.hp * g * hpMul), atk: d.stats.atk * g * atkMul, def: 200 + 10 * lvl };
      const u = { id: 'u' + ++this.S.uid, key, side, slot, name: d.name, lvl, passives, sets: gear?.sets || [], gear: gear?.stats, weapon: gear?.weapon, flat: gear?.flat, masters: gear?.masters, gate: gear?.gate, base: { be: 0, ehr: 0, res: 0, cr: 0.05, cd: 0.5, ...st },
        hp: st.hp, phase: d.startPhase || 1, energy: side === 'hero' && !d.cogs ? d.maxEnergy / 2 : 0, maxEnergy: d.maxEnergy || 0,
        tough: d.tough || 0, maxTough: d.tough || 0, cata: 0, broken: false, gauge: TRACK, fx: [], n: 0, mem: {} };
      this.S.units.push(u);
      return u;
    }
    // the HP of every kind of enemy in an encounter, one number for each health bar
    static sizeUp(data, encounter) {
      const b = Battle.create(data, encounter, 1, [[Object.keys(data.heroes)[0], 1]]), e = data.encounters[encounter], out = {};
      for (const k of new Set(e.waves.flat())) { const u = b.spawn(k, 'enemy', 1, e.lvl, e.hp, e.atk); const first = Battle.barOf(e, 1); if (first && (b.def(u).leads || !e.waves.flat().some(x => data.enemies[x].leads))) u.hp = u.base.hp = first; out[k] = [u.hp]; while (!e.flee && u.phase < (b.def(u).phases || 1)) { b.nextPhase(u); out[k].push(u.hp); } }
      return out;
    }
    static barOf(e, phase) { return e.bars ? e.bars[phase - 1] : phase === 1 && e.bossHp; } // the exact HP that a battle sets for a health bar of its boss, if any
    spawnWave() {
      this.S.units = this.S.units.filter(u => u.side === 'hero');
      const e = this.data.encounters[this.S.encounter], w = e.waves[this.S.wave];
      w.forEach((k, i) => this.spawn(k, 'enemy', w.length === 1 ? 1 : i, e.lvl, e.hp, e.atk));
      const first = Battle.barOf(e, 1), lead = this.side('enemy').find(u => this.def(u).leads); if (first) for (const u of this.side('enemy')) if (!lead || u === lead) u.hp = u.base.hp = first;
      if (lead) for (const u of this.side('enemy')) if (u !== lead) u.caller = lead.id;
      if (e.tutorial && this.S.lesson) for (const u of this.side('enemy')) u.tough = u.maxTough = 50; // lasts exactly until the break lesson
      for (const u of this.S.units) u.gauge = TRACK;
      this.emit('wave', null, { wave: this.S.wave + 1 });
    }

    // ---------- turn order ----------
    av(u) { return u.gauge / this.stat(u, 'spd'); }
    order(count = 9) { // upcoming turns, current one first
      const sim = this.S.units.filter(u => u.hp > 0 && !u.away).map(u => ({ id: u.id, g: u.gauge, s: this.stat(u, 'spd'), hero: u.side === 'hero', slot: u.slot }));
      const out = this.S.turn ? [{ id: this.S.turn, av: 0, now: true }] : [];
      let t = 0;
      while (out.length < count && sim.length) {
        const n = sim.reduce((a, b) => this.first(a.g / a.s, a, b.g / b.s, b) ? a : b), dt = n.g / n.s;
        t += dt; for (const u of sim) u.g -= dt * u.s;
        n.g = TRACK; out.push({ id: n.id, av: Math.round(t) });
      }
      return out;
    }
    first(avA, a, avB, b) { // lower action value goes first; heroes win ties
      if (Math.abs(avA - avB) > 1e-9) return avA < avB;
      return a.hero !== b.hero ? a.hero : a.slot <= b.slot;
    }
    advance(u, part) { u.gauge = Math.max(0, u.gauge - TRACK * part); this.emit('advance', u, { part }); }
    delay(u, part) { u.gauge += TRACK * part; }

    // Moves time to the next unit's turn. Afterwards phase is 'input', 'enemy', 'ready' (turn was skipped), 'won' or 'lost'.
    next() {
      const S = this.S;
      if (S.phase !== 'ready') return this.flush();
      const u = S.units.filter(x => x.hp > 0 && !x.away).reduce((a, b) =>
        this.first(this.av(a), { hero: a.side === 'hero', slot: a.slot }, this.av(b), { hero: b.side === 'hero', slot: b.slot }) ? a : b);
      const dt = this.av(u);
      for (const x of S.units) if (x.hp > 0 && !x.away) x.gauge = Math.max(0, x.gauge - dt * this.stat(x, 'spd'));
      S.elapsed += dt;
      const limit = this.data.encounters[S.encounter].limit; // a battle for damage ends after so many cycles
      while (S.elapsed >= S.nextCycle) { if (limit && S.cycle + 1 >= limit) { S.elapsed = S.nextCycle; S.phase = 'won'; S.turn = null; this.emit('won'); return this.flush(); } S.cycle++; S.nextCycle += 100; }
      S.turn = u.id; u.gauge = TRACK; S.stats.turns++;
      this.emit('turn', u);
      const skip = this.startEffects(u);
      if (u.hp > 0 && u.broken && !u.changing) { u.broken = false; u.tough = u.maxTough; this.emit('recover', u); }
      if (u.hp > 0 && !skip && !u.changing) this.hook(u, 'onTurn');
      if (u.hp <= 0 || skip || u.changing) { this.endTurn(u); this.settle(); }
      else S.phase = u.side === 'hero' && !u.machine ? 'input' : 'enemy'; // machines act by themselves, like enemies
      return this.flush();
    }
    startEffects(u) {
      let skip = false;
      for (const f of [...u.fx]) {
        if (u.hp <= 0 || u.changing) break;
        if (f.kind !== 'dot' && f.kind !== 'cc') continue;
        if (f.dot) this.dotTick(u, f);
        if (f.skip) { skip = true; u.gauge = TRACK / 2; this.emit('skip', u, { name: f.name }); }
        if (f.kind === 'dot' || f.skip || f.k === 'entangle') { if (--f.turns <= 0) this.drop(u, f); }
      }
      return skip;
    }
    endTurn(u) {
      for (const f of [...u.fx]) {
        if (u.shifted && f.kind === 'buff') { f.fresh = false; continue; } // nothing good runs out while time stands still for them
        if (f.turns === undefined || f.kind === 'dot' || f.skip || f.k === 'entangle') continue;
        if (f.fresh) f.fresh = false; else if (--f.turns <= 0) this.drop(u, f);
      }
      this.S.turn = null;
      if (u.hp > 0) this.hook(u, 'onTurnEnd');
      if (!this.over()) this.S.phase = 'ready';
    }
    scored() { return Math.round(this.S.units.reduce((n, u) => u.side === 'enemy' ? n + this.stat(u, 'hp') - Math.max(0, u.hp) : n, 0)); } // all the damage the enemies have taken and not healed, for battles with a limit
    over() { return this.S.phase === 'won' || this.S.phase === 'lost'; }

    // ---------- effects ----------
    addFx(u, f) {
      if (u.hp <= 0) return;
      const old = this.fx(u, f.k);
      const n = { ...this.lift(f), fresh: this.S.turn === u.id };
      if (old) { if (f.maxStacks) n.stacks = Math.min(f.maxStacks, (old.stacks || 1) + (f.stacks || 1)); u.fx[u.fx.indexOf(old)] = n; }
      else u.fx.push(n);
      this.emit('fx', u, { name: f.name, good: f.kind === 'buff', fx: f.k });
    }
    drop(u, f) { u.fx = u.fx.filter(x => x !== f); this.emit('fxend', u, { name: f.name }); }
    tryDebuff(src, u, chance, f) { // real chance = base x (1 + effect hit rate) x (1 - effect resistance)
      if (u.hp <= 0) return false;
      const real = chance * (1 + this.stat(src, 'ehr')) * (1 - this.stat(u, 'res'));
      if (this.rand() >= real) { this.emit('resist', u, { name: f.name }); return false; }
      this.addFx(u, { src: src.id, ...f }); return true;
    }
    cleanse(u) { const f = u.fx.find(x => x.kind !== 'buff'); if (f) this.drop(u, f); return !!f; }

    // ---------- damage ----------
    // Shared by hits, damage over time and break damage.
    reduce(src, u, el, asBroken) {
      const def = this.stat(u, 'def') * (1 - Math.min(1, this.stat(src, 'defIgnore')));
      const defM = 1 - def / (def + 200 + 10 * src.lvl);
      const res = u.side === 'enemy' ? (weakTo(this.def(u), el) ? 0 : 0.2) : 0;
      const resM = 1 - Math.max(-1, Math.min(0.9, res - this.stat(src, 'pen')));
      const tough = u.side === 'enemy' && !(u.broken && !asBroken) ? 0.9 : 1;
      return defM * resM * (1 + this.stat(u, 'vuln')) * tough * Math.max(0, 1 - this.stat(u, 'dr')) * Math.max(0, 1 - this.stat(src, 'weaken'));
    }
    deal(src, u, amount, info) {
      if (u.changing) return; // a boss between two phases takes no damage
      let d = Math.max(1, Math.round(amount * ((this.unit(src.owner) || src).gate || 1))); const total = d; // gate: the Gates of Time (gates.js)
      const absorbed = Math.min(d, this.shieldOf(u));
      for (const f of [...u.fx]) if (f.shield) { f.shield -= total; if (f.shield <= 0) this.drop(u, f); }
      d -= absorbed; u.hp = Math.max(0, u.hp - d);
      if (u.hp <= 0 && this.S.lesson && this.S.lesson < 5 && (u.side === 'hero' || this.S.lesson < 4)) u.hp = 1; // nobody falls before the tutorial has shown everything
      if (u.hp <= 0 && u.side === 'enemy' && this.data.encounters[this.S.encounter].goal) u.hp = 1; // a battle with a goal ends there, and nobody falls
      if (u.hp <= 0 && u.phase < (this.def(u).phases || 1)) { u.hp = 1; u.changing = true; }
      if (src.side === 'hero') { const k = (this.unit(src.owner) || src).key; this.S.stats.dealt[k] = (this.S.stats.dealt[k] || 0) + total; } // a machine works for its tinkerer
      this.emit('hit', u, { amount: total, absorbed, src: src.id, of: this.now, ...info });
      if (u.hp <= 0 && u.side === 'hero' && !u.machine && [u, ...this.side('hero')].some(h => this.hook(h, 'onFall', u))) return; // saved by a passive
      if (u.hp <= 0) { u.fx = []; u.energy = 0; this.emit('death', u); this.scrap(u); this.desert(u); this.def(u).onDeath?.(this, u, src); if (src.side === 'hero') for (const h of this.side('hero')) this.hook(h, 'onAnyKill', u); if (src.side === 'hero' && info.kind !== 'dot') { this.gain(this.unit(src.owner) || src, 10); this.hook(src, 'onKill', u); } }
    }
    // A master's lesson (gates.js) makes the basic attack, the skill or the ultimate of a hero stronger: damage, buffs, debuffs, shields and healing of that action, as long as it runs.
    taught(u, kind) { const l = u.side === 'hero' && u.masters && this.data.lessons?.[u.key]; return l && u.masters.includes(l.by) && l[kind] || 1; }
    lift(f) { // an effect as strong as the lesson behind it makes it
      const x = this.power?.x || 1; if (x === 1) return f; const n = { ...f };
      if (f.mods) n.mods = Object.fromEntries(Object.entries(f.mods).map(([k, v]) => [k, LIFTED.includes(k) ? v * x : v])); if (f.shield) n.shield = Math.round(f.shield * x); if (f.dot && f.scaled) n.dot = f.dot * x; return n;
    }
    hit(src, u, o) { // o: mult, el, kind, tough, force (wears toughness down without a weakness), dmg
      if (u.hp <= 0 || u.changing) return;
      const el = o.el || this.def(src).element;
      const only = ONLY[o.kind], extra = x => only ? this.stat(src, only + x) : 0; // boosts for one kind of attack only: skillDmg, ultDmg, followCr, cataCd and so on
      const cr = Math.min(1, this.stat(src, 'cr') + extra('Cr')), crit = src.side === 'hero' && this.rand() < cr;
      const boost = 1 + this.stat(src, 'dmg') + (o.dmg || 0) + extra('Dmg') + this.hook(src, 'dmgVs', u, o);
      const wear = (o.tough || 0) * (1 + this.stat(src, 'wear'));
      const amt = this.stat(src, 'atk') * o.mult * (this.power?.id === src.id ? this.power.x : 1) * boost * (crit ? 1 + this.stat(src, 'cd') + extra('Cd') : 1) * this.reduce(src, u, el);
      this.deal(src, u, amt, { kind: o.kind, el, crit, star: o.star, weak: u.side === 'enemy' && weakTo(this.def(u), el) });
      const ent = this.fx(u, 'entangle');
      if (ent && u.hp > 0) ent.stacks = Math.min(5, ent.stacks + 1);
      if (u.side === 'hero' && u.hp > 0) this.gain(u, o.hitEnergy ?? 10);
      if (u.side === 'enemy' && o.tough) {
        const sb = this.stat(src, 'superBreak');
        if (u.broken && sb > 0 && u.hp > 0) // super break: toughness damage on a broken enemy becomes damage
          { const k = this.breakCrit(src); this.deal(src, u, levelBase(src.lvl) * wear / 10 * (1 + this.stat(src, 'be')) * sb * k * (this.power?.id === src.id ? this.power.x : 1) * this.reduce(src, u, el), { kind: 'super', el, crit: k > 1 }); }
        else this.toughness(src, u, wear, el, o.force || this.def(src).breaker);
      }
      if (src.side === 'hero' && u.side === 'enemy' && o.kind !== 'cataclysm') this.charge(u, (this.def(src).cataclysm || this.def(src).storms ? CATA.own : CATA.other) * (1 + this.stat(src, 'charge')));
    }
    breakCrit(src) { return this.kit(src).some(d => d.breakCrit) && this.rand() < this.stat(src, 'cr') ? 1 + this.stat(src, 'cd') : 1; } // only a few heroes and one set: their break and super break damage can crit
    toughness(src, u, amt, el, force) { // force: wears it down without a weakness; a hero with `breaker` always does
      if (u.hp <= 0 || u.broken || u.changing || !(force || weakTo(this.def(u), el))) return;
      u.tough = Math.max(0, u.tough - amt); this.emit('tough', u);
      if (u.tough <= 0) this.breakUnit(src, u, el);
    }
    breakUnit(src, u, el) { const p = this.power; this.power = null; this.shatter(src, u, el); this.power = p; } // no lesson changes what a break does
    shatter(src, u, el) {
      const E = ELEMENTS[el], be = 1 + this.stat(src, 'be'), lb = levelBase(src.lvl), tm = 0.5 + u.maxTough / 40;
      u.broken = true; this.S.stats.breaks++;
      this.emit('break', u, { el, src: src.id });
      const k = this.breakCrit(src); this.deal(src, u, E.breakMult * lb * tm * be * k * this.reduce(src, u, el, true), { kind: 'break', el, crit: k > 1 });
      if (u.hp > 0 && !u.changing) {
        this.delay(u, CC_DELAY);
        const elite = this.def(u).elite, D = (k, name, dot, turns, more) => ({ k, name, kind: 'dot', turns, el, dot, ...more });
        const f = {
          physical: () => D('bleed', 'Bleed', Math.min(2 * lb * tm, this.stat(u, 'hp') * (elite ? 0.07 : 0.16)) * be, 2),
          fire: () => D('breakburn', 'Burn', lb * be, 2),
          light: () => D('radiance', 'Radiance', 2 * lb * be, 2),
          wind: () => D('shear', 'Wind Shear', lb * be, 2, { stacks: elite ? 3 : 1, maxStacks: 5 }),
          ice: () => ({ k: 'freeze', name: 'Freeze', kind: 'cc', skip: true, turns: 1, el, dot: lb * be }),
          spectral: () => ({ k: 'entangle', name: 'Entangle', kind: 'cc', turns: 1, el, stacks: 1, dot: 0.6 * lb * tm * be }),
          void: () => ({ k: 'imprison', name: 'Imprison', kind: 'cc', turns: 1, el, mods: { spd: -0.1 } }),
        }[kin(el)]();
        if (this.tryDebuff(src, u, 1.5, f)) {
          if (el === 'spectral') this.delay(u, 0.2 * be);
          if (el === 'void') this.delay(u, 0.3 * be);
        }
        this.def(u).onBroken?.(this, u);
      }
      for (const a of this.allies(src)) this.hook(a, 'onBreak', u);
    }
    dotTick(u, f, part = 1) { // damage over time never crits
      const src = this.unit(f.src) || u;
      const boost = f.scaled ? 1 + this.stat(src, 'dmg') : 1; // break effects ignore damage boosts
      const raw = f.scaled ? this.stat(src, 'atk') * f.dot : f.dot;
      this.deal(src, u, raw * (f.stacks || 1) * boost * part * this.reduce(src, u, f.el), { kind: 'dot', el: f.el, name: f.name });
    }

    // ---------- cataclysm ----------
    // While a hero with a cataclysm skill stands, every enemy has a meter that all hits of the party fill, except those of a cataclysm skill.
    bursters() { return this.side('hero').filter(h => this.def(h).cataclysm); }
    charge(u, n) {
      if (u.hp <= 0 || u.changing || u.cata >= CATA.full || !this.bursters().length) return;
      u.cata = Math.min(CATA.full, u.cata + n); this.emit('cata', u);
    }
    erupt() { // full meters launch the skill of the cataclysm character who has waited longest
      for (let i = 0; i < CATA.most; i++) {
        const t = this.side('enemy').filter(u => u.cata >= CATA.full && !u.changing).sort((a, b) => a.slot - b.slot)[0], h = this.bursters().filter(x => this.canReact(x)).sort((a, b) => (a.mem.erupted || 0) - (b.mem.erupted || 0) || a.slot - b.slot)[0];
        if (!t || !h) return;
        t.cata = 0; this.emit('cata', t); h.mem.erupted = this.S.erupted = (this.S.erupted || 0) + 1;
        this.act(h, this.def(h).cataclysm, t, 'cataclysm'); this.gain(h, 8);
      }
    }

    // ---------- machines ----------
    // A tinkerer's skill builds a machine: a unit of its own on the party's side, with its own HP and turns, that acts by itself.
    // Its stats are shares of its builder's. While it stands, the skill repairs it. It falls together with its builder.
    machineOf(u) { return this.S.units.find(m => m.owner === u.id && m.hp > 0); }
    summon(o) {
      const d = this.data.machines[this.def(o).machine], more = {}; for (const p of [...(this.def(o).passives || []).slice(0, o.passives), ...(o.sets || []).map(k => this.data.sets[k].four)]) for (const k in p.machine) more[k] = (more[k] || 0) + p.machine[k];
      const share = k => o.base[k] * d.stats[k] * (1 + (more[k] || 0)), base = { ...o.base, hp: Math.round(share('hp')), atk: share('atk'), def: share('def'), spd: d.stats.spd * (1 + (more.spd || 0)) };
      for (const k in more) if (!(k in d.stats)) base[k] = (base[k] || 0) + more[k];
      let m = this.S.units.find(x => x.owner === o.id);
      if (!m) this.S.units.push(m = { id: 'u' + ++this.S.uid, machine: true, owner: o.id, side: 'hero', slot: o.slot + 0.5 });
      Object.assign(m, { key: this.def(o).machine, name: d.name, lvl: o.lvl, passives: 0, sets: [], base, hp: base.hp, phase: 1, energy: 0, maxEnergy: 0, tough: 0, maxTough: 0, cata: 0, broken: false, gauge: TRACK / 2, fx: [], n: 0, mem: {} });
      this.emit('summon', m, { key: m.key, owner: o.id }); return m;
    }
    workMachine(m) { if (m && this.canReact(m)) { this.def(m).ai(this, m); m.n++; } } // one turn's work, also outside its turn
    scrap(u) { const m = !u.machine && this.machineOf(u); if (m) { m.hp = 0; m.fx = []; this.emit('death', m); } }

    // ---------- helpers of a boss ----------
    // A boss with `leads` can call helpers in the middle of a battle: one of kind `key` for each place in `slots` that is free, at most n. They are ordinary enemies, but they fall together with the boss.
    call(u, key, slots, n = slots.length) {
      const e = this.data.encounters[this.S.encounter], out = [];
      for (const slot of slots) {
        if (out.length >= n || this.side('enemy').some(x => x.slot === slot)) continue;
        this.S.units = this.S.units.filter(x => !(x.side === 'enemy' && x.hp <= 0 && x.slot === slot));
        const h = this.spawn(key, 'enemy', slot, e.lvl, e.hp, e.atk); h.caller = u.id; h.gauge = TRACK * 0.8; out.push(h); this.emit('summon', h, { key, owner: u.id });
      }
      return out;
    }
    desert(u) { for (const x of this.S.units) if (x.caller === u.id && x.hp > 0) { x.hp = 0; x.fx = []; this.emit('death', x); } }

    // ---------- support ----------
    revive(u, part) { // back on the field with a share of max HP, one full turn away from acting
      if (u.hp > 0 || u.gone || u.machine) return;
      u.fx = []; u.hp = Math.round(this.stat(u, 'hp') * part); u.gauge = TRACK; this.emit('revive', u);
    }
    lose(u) { // falls for the rest of the battle
      u.hp = 0; u.gone = true; u.fx = []; u.energy = 0; this.emit('death', u); this.scrap(u);
    }
    become(u, key) { // a hero takes on another form for the rest of the battle: same level and equipment, full HP and energy. Fallen heroes stand up again
      const d = this.data.heroes[key], sum = this.S.stats.dealt, down = u.hp <= 0; u.gone = false; u.key = key; u.name = d.name; u.base = heroStats(d, u.lvl, u.passives, { stats: u.gear, weapon: u.weapon, flat: u.flat });
      u.fx = u.fx.filter(f => f.kind === 'buff' && f.src === undefined && f.k !== 'tempo'); u.mem = {}; u.maxEnergy = u.energy = d.maxEnergy; u.hp = Math.round(this.stat(u, 'hp')); if (down) u.gauge = TRACK / 2;
      for (const k in sum) if (this.data.heroes[k] && !this.S.units.some(x => x.key === k)) { sum[key] = (sum[key] || 0) + sum[k]; delete sum[k]; } // the damage dealt so far goes along
      this.emit('become', u, { key });
    }
    canReact(u) { return u.hp > 0 && !this.over() && !u.fx.some(f => f.skip); } // may start a follow-up
    lowest(u) { return this.people(u.side).sort((a, b) => a.hp / this.stat(a, 'hp') - b.hp / this.stat(b, 'hp'))[0]; }
    heal(u, amt, fallen) { // fallen: also works at 0 HP, for passives that save an ally
      if (u.hp <= 0 && !fallen) return;
      const got = Math.min(Math.round(amt * (this.power?.x || 1)), Math.round(this.stat(u, 'hp') - u.hp));
      u.hp += got; this.emit('heal', u, { amount: got });
    }
    gain(u, n) {
      if (u.side !== 'hero' || u.machine || u.hp <= 0 || u.away || this.def(u).cogs) return; // whoever winds up cogs has no use for energy
      u.energy = Math.min(u.maxEnergy, u.energy + n * (1 + this.stat(u, 'err'))); this.emit('energy', u);
    }
    drain(u, n) { if (this.def(u).cogs) return; u.energy = Math.max(0, u.energy - n); this.emit('energy', u); }
    wind(u, n) { if (u.hp > 0 && !u.shifted) { u.energy = Math.min(u.maxEnergy, u.energy + n); this.emit('energy', u); } } // cogs in place of energy (`cogs` in the hero file)
    // Time stands still for one hero (`shift` in the hero file): other actions, stats times `stats`, buffs that don't run out, no ultimate, and everybody else leaves the battle until it is over.
    shift(u) {
      const d = this.def(u).shift; if (u.shifted || u.hp <= 0) return; u.shifted = true; u.form = d.look; u.mem.plain = { ...u.base }; u.mem.hours = d.turns;
      for (const k in d.stats) u.base[k] *= d.stats[k]; u.base.hp = Math.round(u.base.hp); u.hp = Math.round(u.hp * (d.stats.hp || 1));
      const gone = this.S.units.filter(x => x.side === u.side && x !== u && x.hp > 0), cur = this.S.turn && this.unit(this.S.turn);
      for (const x of gone) x.away = true; this.emit('shift', u, { key: d.look, gone: gone.map(x => x.id) });
      if (cur && cur.away) { cur.gauge = 0; this.S.turn = null; this.S.phase = 'ready'; } // whoever was about to act does so after coming back
      if (this.S.turn !== u.id) u.gauge = 0;
    }
    unshift(u) {
      if (!u.shifted) return; const up = u.base.hp / u.mem.plain.hp; u.shifted = false; u.form = undefined; u.base = u.mem.plain; delete u.mem.plain; u.hp = Math.min(Math.round(u.hp / up), Math.round(this.stat(u, 'hp'))); u.energy = 0;
      const back = this.S.units.filter(x => x.away); for (const x of back) x.away = false; this.emit('shift', u, { key: u.key, back: back.map(x => x.id) });
    }
    spend(n) { this.S.sp = Math.max(0, Math.min(this.S.maxSp, this.S.sp - n)); this.emit('sp'); }

    nextPhase(u) { // full health, clean slate, half a turn until it acts
      const d = this.def(u);
      u.changing = false; u.phase++; u.fx = []; u.broken = false; u.tough = u.maxTough; u.cata = 0; u.n = 0; u.mem = {};
      u.base = { ...u.base, ...d.phaseStats?.(u) }; const bar = Battle.barOf(this.data.encounters[this.S.encounter], u.phase); if (bar) u.base.hp = bar; u.hp = u.base.hp = Math.round(u.base.hp);
      if (this.S.turn === u.id) { this.S.turn = null; this.S.phase = 'ready'; }
      u.gauge = TRACK / 2;
      if (d.becomes) { u.key = d.becomes; u.name = this.def(u).name; }
      this.emit('phase', u, { phase: u.phase, text: d.phaseText, key: u.key });
      d.onPhase?.(this, u);
    }

    // ---------- actions ----------
    // What a button of a character does right now. Some characters can enhance their skill, or with of: 'basic' their basic attack, for a while: the buff `enhanced` puts the action `enhanced` in its place. With `when` it lasts for as long as that is true.
    move(u, kind) { const d = this.def(u); if (u.shifted && d.shift[kind]) return d.shift[kind]; return d.enhanced && kind === (d.enhanced.of || 'skill') && (d.enhanced.when ? d.enhanced.when(this, u) : this.fx(u, 'enhanced')) ? d.enhanced : d[kind]; }
    canUse(u, kind) {
      if (!u || u.hp <= 0 || u.machine || this.over()) return false;
      if (u.away) return false;
      if (kind === 'ult') return u.energy >= u.maxEnergy && !u.shifted && !u.fx.some(f => f.skip) && ['input', 'enemy', 'ready'].includes(this.S.phase);
      return this.S.phase === 'input' && this.S.turn === u.id && (kind === 'basic' || ((this.S.sp >= 1 || this.move(u, kind).free) && (this.move(u, kind).usable?.(this, u) ?? true) && this.targets(u, kind).length > 0));
    }
    targets(u, kind) { // legal main targets
      const a = this.move(u, kind);
      if (a.target === 'machine') return [this.machineOf(u) || u];
      if (a.target === 'ally') return this.allies(u).filter(x => !(a.notSelf && x === u));
      return a.target === 'team' ? this.allies(u) : this.foes(u);
    }
    use(id, kind, targetId) { // basic and skill end the turn, unless the action is quick; an ultimate never does
      const u = this.unit(id);
      if (!this.canUse(u, kind)) return this.flush();
      const a = this.move(u, kind), legal = this.targets(u, kind);
      const t = legal.find(x => x.id === targetId) || legal[0];
      if (!t) return this.flush();
      if (kind === 'ult') { u.energy = 0; this.emit('energy', u); }
      if (kind === 'basic' && a.point !== false) this.spend(-1);
      if (kind === 'skill' && !a.free) this.spend(1);
      if (a === this.def(u).enhanced && !a.when) { const f = this.fx(u, 'enhanced'); if (!((f.stacks = (f.stacks || 1) - 1) > 0)) this.drop(u, f); }
      this.act(u, a, t, kind);
      this.gain(u, a.energy ?? { basic: 20, skill: 30, ult: 5 }[kind]);
      if (kind !== 'ult' && !a.quick) this.endTurn(u); // a quick skill leaves the turn open, like an ultimate
      this.settle();
      return this.flush();
    }
    act(u, a, t, kind) {
      const foe = !['ally', 'team', 'machine'].includes(a.target);
      const outer = this.now, of = this.now = this.acts = (this.acts || 0) + 1; // every hit names the action it belongs to, so that the screen can add them up
      this.emit('act', u, { of, name: a.name, kind, move: a.move, target: t.id, shape: a.target, el: this.def(u).element });
      this.depth = (this.depth || 0) + 1; const p = this.power; this.power = { id: u.id, x: this.taught(u, kind) }; a.run(this, u, t); this.power = p;
      if (u.side === 'hero') for (const h of this.side('hero')) this.hook(h, 'onAllyAct', u, kind, t);
      if (foe && u.side === 'hero') // follow-up attacks react to attacks
        for (const h of this.side('hero')) this.hook(h, 'onAllyAttack', u, t, kind);
      if (!--this.depth) { this.depth = 1; this.erupt(); this.depth = 0; } // full meters burst once the whole action is over
      this.now = outer;
    }
    enemyAct() {
      const u = this.unit(this.S.turn);
      if (this.S.phase !== 'enemy' || !u) return this.flush();
      this.def(u).ai(this, u); u.n++;
      // some bosses act more than once, but an announced attack always leaves time to break it
      for (let i = 1; i < (this.def(u).actions?.(u) || 1) && this.people().length && u.hp > 0 && !u.changing && !u.broken && !u.mem.charging; i++) { this.def(u).ai(this, u); u.n++; }
      this.endTurn(u); this.settle();
      return this.flush();
    }
    pickHero() { // weighted by role: sustains draw the most attacks
      const l = this.side('hero'), w = l.map(h => this.def(h).taunt || AGGRO[this.def(h).role]);
      let r = this.rand() * w.reduce((a, b) => a + b, 0);
      return l.find((h, i) => (r -= w[i]) < 0) || l.at(-1);
    }
    settle() { // win, loss and next wave
      const S = this.S;
      if (this.over()) return;
      const enc = this.data.encounters[S.encounter], goal = enc.goal;
      if (enc.flee && this.side('enemy').some(u => u.changing)) { S.phase = 'won'; S.turn = null; return this.emit('won'); } // nobody can win this one: the party gets away after the first health bar
      for (const u of this.side('enemy')) if (u.changing) this.nextPhase(u);
      if (goal && this.side('enemy').every(u => u.hp < this.stat(u, 'hp') * goal)) { S.phase = 'won'; S.turn = null; return this.emit('won'); } // a spar ends early
      if (enc.talk && !S.talked && this.side('enemy').every(u => u.hp < this.stat(u, 'hp') * enc.talk)) { S.talked = true; this.emit('talk'); } // words in the middle of a battle with a goal
      if (!this.people().length) { S.phase = 'lost'; S.turn = null; return this.emit('lost'); }
      if (this.side('enemy').length) {
        const cur = S.turn && this.unit(S.turn);
        if (cur && cur.hp <= 0) { S.turn = null; S.phase = 'ready'; } // an ultimate killed the enemy whose turn it was
        return;
      }
      if (++S.wave >= this.data.encounters[S.encounter].waves.length) { S.wave--; S.phase = 'won'; S.turn = null; return this.emit('won'); }
      const waiting = S.phase === 'input' ? S.turn : null; // a hero who cleared the wave with an ultimate keeps the turn
      this.spawnWave();
      S.turn = waiting; S.phase = waiting ? 'input' : 'ready';
    }

    // ---------- simple autoplay, also used for balance tests ----------
    autoUlt() { return this.side('hero').find(h => this.canUse(h, 'ult') && this.foes(h).length && (this.def(h).wantUlt?.(this, h) ?? true)); }
    autoTarget(u) {
      const el = this.def(u).element;
      const score = e => (weakTo(this.def(e), el) && !e.broken ? 2 : 0) + (e.broken ? 1 : 0) + (1 - e.hp / this.stat(e, 'hp')) + (this.def(e).elite ? 0.2 : 0);
      return this.foes(u).sort((a, b) => score(b) - score(a))[0];
    }
    autoMove(u) {
      const kind = this.canUse(u, 'skill') && (this.def(u).wantSkill?.(this, u) ?? true) ? 'skill' : 'basic';
      const a = this.move(u, kind);
      return { kind, target: (a.pick ? a.pick(this, u) : this.autoTarget(u))?.id };
    }
  }
  root.Combat = { Battle, ELEMENTS, kin, weakTo, CATA, TRACK, levelBase, growth, heroStats, passivesAt, PASSIVE_LEVELS, SPIKES, REPAIR };
})(globalThis);
