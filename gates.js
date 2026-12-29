// The Gates of Time (open after battle 140) and the lessons of the four masters. No page access, so tests can use it.
// A time key opens one gate, and every open gate makes all damage of all characters 10% stronger, for good. There are as many keys as gates: one for battle 140
// and one for each of the four new challenges, for the first win. The engine applies it in Battle.deal (`gate`).
// A beaten master also teaches the characters of a group: their basic attack, skill and ultimate get stronger by the factors in `lessons`
// (Battle.taught and Battle.lift in engine.js: damage, healing, shields and most buffs of that action, see LIFTED there).
// Alice (challenge 4008, after battle 200) teaches the Trickstar guild and Lao's true form. She has no key; she leads to the second floor. There, power gems of an element
// raise the damage of all characters of that element by another STEP a level: five levels, 100 gems more each time, 1,500 in total, so the 50% of five gates become 100%.
(function (root) {
  const MOST = 5, STEP = 0.1, OPENS = 140, MASTERS = { guild: 4004, draconic: 4005, light: 4006, arena: 4007 };
  const HOLE = 4008, HOLE_OPENS = 200, TEACHERS = { ...MASTERS, wonder: HOLE }, FLOOR = 5, PRICE = 100;
  // by: whose lesson. The factors come from simulations: with them the characters keep up with those of act 5. Liliana’s is so high because she started out as half a healer.
  const L = (by, x) => ({ by, basic: x, skill: x, ult: x });
  const lessons = {
    alta: L('guild', 1.5), blaze: L('guild', 1.5), liliana: L('guild', 3), choir: L('guild', 1.2), folio: L('guild', 1.6), melody: L('guild', 1.15), fein: L('guild', 2.4), liora: L('guild', 1.2), vanessa: L('guild', 2.1),
    lao: L('draconic', 2.9), fix: L('draconic', 1.3), vartyes: L('draconic', 1.5), felis: L('draconic', 2.1), elsyn: L('draconic', 1.4), callem: L('draconic', 2.4),
    tinkerly: L('light', 1.3), voditta: L('light', 1.2),
    kallista: L('arena', 1.25), hestione: L('arena', 1.5), orphion: L('arena', 1.2), nikandra: L('arena', 1.25), athenais: L('arena', 2), pyrrhos: L('arena', 1.9), sibylla: L('arena', 1.25), kharon: L('arena', 1.2),
    alice: L('wonder', 1.25), domino: L('wonder', 2.2), harlo: L('wonder', 1.25), grin: L('wonder', 1.3), barnaby: L('wonder', 1.2), marion: L('wonder', 1.2), theo: L('wonder', 1.3), mabel: L('wonder', 1.8), acyr: L('wonder', 2), lucia: L('wonder', 1.3), dragon: L('wonder', 2.3),
  };
  const masters = save => Object.keys(TEACHERS).filter(k => save.best[TEACHERS[k]]), open = save => save.won >= OPENS, earned = save => (open(save) ? 1 : 0) + Object.values(MASTERS).filter(n => save.best[n]).length;
  const keys = save => Math.max(0, earned(save) - save.gates), above = save => !!save.best[HOLE];
  // the second floor: its level for an element, what the next one costs, and the way there. times: with a character, everything that counts for them; without one, only the gates
  const level = (save, el) => above(save) && save.floor?.[root.Combat.kin(el)] || 0, cost = (save, el) => level(save, el) < FLOOR ? PRICE * (level(save, el) + 1) : 0;
  const times = (save, k) => 1 + STEP * (save.gates + (k ? level(save, root.Heroes[k].element) : 0));
  function raise(save, el) { const n = cost(save, el); if (!above(save) || !n || (save.gems[el] || 0) < n) return false; save.gems[el] -= n; save.floor[el] = level(save, el) + 1; return true; }
  const tidy = (save, o) => { const out = {}; if (above(save)) for (const el of root.Story.ELEMENTS) if (Number.isInteger(o?.[el]) && o[el] > 0) out[el] = Math.min(FLOOR, o[el]); return out; };
  function unlock(save) { if (!open(save) || !keys(save) || save.gates >= MOST) return false; save.gates++; return true; }
  const clean = (save, n) => Number.isInteger(n) ? Math.max(0, Math.min(MOST, earned(save), n)) : 0;
  const pupils = by => Object.keys(lessons).filter(k => lessons[k].by === by), taught = (save, k) => { const l = lessons[k]; return l && save.best[TEACHERS[l.by]] ? l : null; };
  // The text of a move with the numbers a lesson turns it into. What a lesson leaves alone keeps its number: chances, places in the turn order, speed, crit rate, damage taken and shares of HP that decide something.
  const KEEP = /^(?: base chance| (?:in the turn order|forward|sooner|later|faster|slower|back|less|crit rate|of enemy DEF|more often|more if it is below|strength)| of (?:his|her|their|its) (?:own )?(?:HP|max HP, but|energy)|\.? ?HP\b)/;
  const reword = (text, x) => x === 1 ? text : text.replace(/(\d+)%([^%\d]{0,40})/g, (all, n, rest, at) => KEEP.test(rest) || /(?:slow\w*|below|above|back|costs?|speed|meters) (?:\w+ ){0,4}$/i.test(text.slice(0, at)) ? all : Math.round(n * x) + '%' + rest);
  const words = (save, k, kind, move) => { const l = save && taught(save, k); return l && l[kind] ? reword(move.desc, l[kind]) : move.desc; };
  root.Gates = { MOST, STEP, OPENS, MASTERS, HOLE, HOLE_OPENS, TEACHERS, FLOOR, PRICE, lessons, masters, open, above, earned, keys, level, cost, times, raise, tidy, unlock, clean, pupils, taught, reword, words };
})(globalThis);
