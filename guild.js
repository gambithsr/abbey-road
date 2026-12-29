// Guild boost: seven power trees, one for each element, paid with the power gems of that element. No page access, so tests can use it.
// Every tree is built the same way: five arms with ten nodes each, a ring of fifty around them, and two major nodes above the middle.
// A node can be unlocked once a neighbour is, starting from the middle, and once the balance level is high enough.
(function (root) {
  // gambit's steps: the balance level that opens them, how many nodes, and (chosen for a relatively high total) the gems for each
  const STEPS = [{ lvl: 1, n: 10, cost: 3 }, { lvl: 20, n: 10, cost: 6 }, { lvl: 40, n: 10, cost: 10 }, { lvl: 60, n: 10, cost: 16 }, { lvl: 80, n: 10, cost: 25 }, { lvl: 100, n: 50, cost: 40 }];
  const MAJORS = [{ lvl: root.Combat.PASSIVE_LEVELS[0], cost: 20 }, { lvl: root.Combat.PASSIVE_LEVELS[1], cost: 50 }]; // they unlock passives 2 and 3 of every character of the element
  // What one node adds, by step. HP, ATK, DEF and speed are points on top of everything else, not shares.
  const ADD = { hp: [4, 6, 10, 16, 24, 28], atk: [2, 3, 5, 8, 12, 14], def: [2, 3, 4, 7, 10, 12], spd: [0.2, 0.2, 0.3, 0.3, 0.4, 0.4], cr: [0.002, 0.002, 0.003, 0.003, 0.004, 0.004], cd: [0.004, 0.004, 0.006, 0.006, 0.008, 0.008], be: [0.005, 0.005, 0.008, 0.008, 0.01, 0.01], ehr: [0.004, 0.004, 0.006, 0.006, 0.008, 0.008], res: [0.004, 0.004, 0.006, 0.006, 0.008, 0.008] };
  const ARMS = [['atk', 'cd'], ['hp', 'res'], ['spd', 'def'], ['be', 'ehr'], ['atk', 'cr']]; // clockwise from the top; the two stats of an arm take turns
  const nodes = [], M1 = 100, M2 = 101, link = (a, b) => { nodes[a].next.push(b); nodes[b].next.push(a); };
  for (let i = 0; i < 100; i++) { const ring = i >= 50, arm = ring ? (i - 50) / 10 | 0 : i / 10 | 0, step = ring ? 5 : i % 10 >> 1, stat = ARMS[arm][i % 2]; nodes.push({ id: i, ring, arm, step, stat, add: ADD[stat][step], lvl: STEPS[step].lvl, cost: STEPS[step].cost, next: [] }); }
  MAJORS.forEach((m, i) => nodes.push({ id: M1 + i, major: i + 1, lvl: m.lvl, cost: m.cost, next: [] }));
  for (let a = 0; a < 5; a++) { for (let i = 1; i < 10; i++) link(a * 10 + i - 1, a * 10 + i); link(a * 10 + 9, 54 + a * 10); link(a * 10 + 9, 55 + a * 10); } // an arm ends at the middle of its fifth of the ring
  for (let i = 0; i < 50; i++) link(50 + i, 50 + (i + 1) % 50);
  link(1, M1); link(41, M1); link(M1, M2);
  const first = n => !n.ring && !n.major && n.id % 10 === 0; // these five touch the middle

  const { kin } = root.Combat, own = (save, el) => save.guild[kin(el)] || []; // Thunder grows on the tree of Light
  const near = (have, n) => first(n) || n.next.some(x => have.has(x) && !(n.id < 100 && x >= M1)); // a major node opens no way into the arms
  // The cheapest way to a node: every node that has to be unlocked, in order. null: the balance level is too low, or it is unlocked already
  function path(save, el, id) {
    const have = new Set(own(save, el)), goal = nodes[id]; if (!goal || have.has(id) || goal.lvl > save.lvl) return null;
    const best = {}, from = {}, open = nodes.filter(n => !have.has(n.id) && n.lvl <= save.lvl), left = new Set(open.map(n => n.id)); for (const n of open) if (near(have, n)) best[n.id] = n.cost;
    while (left.size) {
      let at = -1; for (const x of left) if (best[x] !== undefined && (at < 0 || best[x] < best[at])) at = x; if (at < 0) return null; left.delete(at);
      if (at === id) { const l = [id]; while (from[l[0]] !== undefined) l.unshift(from[l[0]]); return l; }
      for (const x of nodes[at].next) if (left.has(x) && !(at >= M1 && x < M1)) { const c = best[at] + nodes[x].cost; if (best[x] === undefined || c < best[x]) { best[x] = c; from[x] = at; } }
    }
    return null;
  }
  const price = l => l.reduce((n, id) => n + nodes[id].cost, 0);
  function unlock(save, el, id) { // the whole way to a node, or nothing at all
    const l = path(save, el, id); if (!l || price(l) > (save.gems[el] || 0)) return null;
    save.gems[el] -= price(l); save.guild[el] = [...own(save, el), ...l].sort((a, b) => a - b); return l;
  }
  const flat = (save, el) => own(save, el).reduce((o, id) => { const n = nodes[id]; if (!n.major) o[n.stat] = Math.round(((o[n.stat] || 0) + n.add) * 1e4) / 1e4; return o; }, {});
  const passives = (save, el) => own(save, el).filter(id => id >= M1).length; // the second major node needs the first one
  // everything a character has, for Combat.heroStats and Battle.create: the equipment, the weapon (weapons.js), the tree of the element, the lessons and both floors of the Gates of Time (gates.js)
  const boosted = (save, k, gear) => ({ ...gear, weapon: root.Weapons.held(save, k), flat: flat(save, root.Heroes[k].element), masters: root.Gates.masters(save), gate: root.Gates.times(save, k) });
  // Keeps what a loaded save can really have: nodes that hang together and that its level allows.
  function clean(o, lvl) {
    const out = {}; for (const el in root.Combat.ELEMENTS) if (kin(el) === el) { const want = new Set(Array.isArray(o?.[el]) ? o[el].filter(id => Number.isInteger(id) && nodes[id] && nodes[id].lvl <= lvl) : []), have = new Set(); for (let more = true; more;) { more = false; for (const id of want) if (!have.has(id) && near(have, nodes[id])) { have.add(id); more = true; } } if (have.size) out[el] = [...have].sort((a, b) => a - b); }
    return out;
  }
  root.Guild = { STEPS, MAJORS, ADD, nodes, M1, M2, own, path, price, unlock, flat, passives, boosted, clean, total: price(nodes.map(n => n.id)) };
})(globalThis);
