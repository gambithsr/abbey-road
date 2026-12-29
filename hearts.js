// The Seer as a playable character, after the version of him that is fought in EX1. Joins the act 6 banner of The Seers Vision once EX3 is won (`first` in story.js).
// He has no energy: his ultimate needs the six hearts, the stones of the story. `cogs` in the hero file means "counts instead of energy" (Battle.wind in engine.js), `hearts` only
// says that it is his hearts that count. The key `seer` is also the one of his story figure (script.js), like it is with The Will, so sprite and voice are already there.
// Drawn in npc-art.js; the emblem of his ultimate and his icon are in hearts-art.js, his moves in hearts-moves.js, his cutscene in seer-cuts3.js.
(function (root) {
  const { one, all, buff } = root.HeroKit;
  const HEARTS = 6, START = 2, STAR = 2.1;
  // in the order in which he took them, with the colours [dark, main, light]
  const list = [['Hoperia', ['#8a1c2c', '#ff4a5c', '#ffd0d0']], ['Thal', ['#8a5a0c', '#ffc83a', '#fff4c0']], ['Joyworld', ['#a82a6a', '#ff7ac0', '#ffe0f4']], ['Aeria', ['#1f7a6a', '#58dcb8', '#e4fff6']], ['Yamato', ['#9a3a0c', '#ff8a3a', '#ffe6c8']], ['Aquaria', ['#1f4aa8', '#5a9cff', '#e4f0ff']]].map(([land, cols]) => ({ land, cols }));

  root.Heroes.seer = { name: 'The Seer', title: 'He Who Sees What Will Be', type: 'Caster', role: 'dps', lives: 'ult', element: 'light', maxEnergy: HEARTS, cogs: HEARTS, hearts: true, taunt: 5,
    stats: { hp: 790, atk: 435, def: 275, spd: 107, cr: 0.3, cd: 0.8 },
    talent: { name: 'Six hearts', desc: `His ultimate needs ${HEARTS} hearts instead of energy. He starts the battle with ${START}. His basic attack wakes 1 heart, his skill 2, and every ultimate of another ally 1. Nothing else does.` },
    onStart: (b, me) => b.wind(me, START),
    onAllyAct(b, me, src, kind) { if (kind === 'ult' && src !== me && !src.machine) b.wind(me, 1); },
    basic: { name: 'Crimson thorn', target: 'enemy', desc: '240% ATK Light damage to one enemy. Wakes 1 heart.', run(b, s, t) { one(b, s, t, 2.4, 'basic', 10); b.wind(s, 1); } },
    skill: { name: 'Crown of thorns', target: 'aoe', desc: '390% ATK Light damage to all enemies. Wakes 2 hearts.', run(b, s) { all(b, s, 3.9, 'skill', 15); b.wind(s, 2); } },
    ult: { name: 'As I have seen it', target: 'aoe', desc: `Uses up all ${HEARTS} hearts. The great eye opens: 650% ATK Light damage to all enemies. Then the hearts fall like stars, one after another, each on a random enemy for ${STAR * 100}% ATK Light damage.`,
      run(b, s) { all(b, s, 6.5, 'ult', 25); for (let i = 0; i < HEARTS; i++) { const l = b.foes(s); if (l.length) one(b, s, l[b.rand() * l.length | 0], STAR, 'ult', 5, { star: true }); } } },
    onTurnEnd(b, me) { if (me.mem.rush) { me.mem.rush = false; b.advance(me, 0.25); } },
    passives: [
      { name: 'What is', desc: 'His crit damage rises by 35%, and his attacks ignore 15% of enemy DEF.', stats: { cd: 0.35 }, live: () => ({ defIgnore: 0.15 }) },
      { name: 'What is not', desc: 'He has already stepped aside: after his skill he moves 25% forward in the turn order and takes 20% less damage for 2 turns.', onAllyAct(b, me, src, kind) { if (src !== me || kind !== 'skill') return; me.mem.rush = true; buff(b, me, 'foresight', 'Foresight', 2, { dr: 0.2 }); } }] };
  root.Hearts = { HEARTS, START, list };
})(globalThis);
