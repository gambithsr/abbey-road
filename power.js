// The power level: one number for how strong a character or a party is, and what every battle asks for. No page access, so tests can use it.
// It was fitted to about 240,000 simulated battles of random parties (levels, equipment, passives and trees at random). In them it tells a win from a loss in 94 of 100 pairs.
(function (root) {
  const { Heroes, Combat, Guild, Gear, Gates, Story } = root;
  // What counts beside the plain stats: each unlocked passive, a full set of four pieces, a machine that fights beside its builder, and somebody who keeps the party alive.
  const PASSIVE = [1, 1.07, 1.2], SET = 1.06, MACHINE = 2, SUSTAIN = 1.2, UNIT = 0.05164;
  // s: stats as Combat.heroStats returns them. Damage (ATK, crit) times staying power (HP, DEF against an attacker of the same level) times speed, and the root of it, so that stats twice as high give twice the power.
  function hero(k, s, lvl, passives = 0, sets = []) {
    const crit = (1 + Math.min(1, s.cr) * s.cd) * (1 + ((s.basicDmg || 0) + (s.skillDmg || 0)) / 2), rest = 1 + 0.2 * (s.be || 0) + 0.1 * (s.ehr || 0) + 0.2 * (s.res || 0);
    return UNIT * Math.sqrt(s.atk * crit * s.hp * (s.def + 200 + 10 * lvl) * s.spd / 100) * rest * PASSIVE[passives] * (sets.length ? SET : 1) * (Heroes[k].role === 'tinkerer' ? MACHINE : 1);
  }
  // a character of a save. worn: other pieces than the ones they wear; a guest brings their own
  function of(save, k, worn) {
    const own = !!save.chars[k], el = Heroes[k].element, g = Guild.boosted(save, k, Gear.sum(worn || (own ? Gear.worn(save, k) : Story.guestGear()))), n = own ? Guild.passives(save, el) : Combat.passivesAt(save.lvl);
    const l = Gates.taught(save, k); return hero(k, Combat.heroStats(Heroes[k], save.lvl, n, g), save.lvl, n, g.sets) * Math.sqrt((g.gate || 1) * (l ? l.skill : 1)); // the Gates of Time and the lessons only add damage, so only their root counts
  }
  const bonus = keys => keys.some(k => Heroes[k].role === 'sustain') ? SUSTAIN : 1;
  const party = (save, keys) => Math.round(keys.reduce((n, k) => n + of(save, k), 0) * bonus(keys));
  // The recommended power level of every stage: the one with which 4 of 5 simulated parties won, on autoplay.
  // Whoever changes enemies has to simulate them again (see README.md).
  const NEEDS = {}, set = (from, l) => l.forEach((x, i) => { NEEDS[from + i] = x; });
  set(1, [75, 190, 450, 420, 430, 540, 510, 650, 1000, 680, 450, 820, 970, 1450, 970, 960, 1600, 1200, 1800, 2100]);
  set(21, [3200, 4200, 4350, 4750, 6700, 4500, 5600, 5600, 5800, 8400, 5800, 6200, 6500, 7200, 7300, 13100]);
  set(37, [6900, 7800, 8000, 7700, 8600, 8600, 10500, 13200, 10400, 10700, 11900, 10400, 13200, 13100, 15800, 18400, 12000, 11800, 12300, 16800, 12800, 13800, 13900, 25000]);
  set(61, [14900, 17400, 18300, 26000, 19200, 18800, 41000, 18400, 18300, 18400, 20500, 17800, 17800, 44000, 21500, 21500, 51000, 21500, 20500, 53500]);
  set(81, [25500, 26500, 27500, 29500, 31500, 28000, 68000, 26500, 29500, 29500, 27500, 30500, 32500, 74000, 31000, 32000, 31000, 35500, 31000]);
  set(100, [35500, 40500, 72500, 35000, 40000, 36000, 46000, 108000, 54500, 55000, 121000, 56500, 64000, 63000, 50000, 59000, 47000]);
  set(117, [53500, 69500, 98500, 65500, 103000, 60500, 62500, 59000, 62500, 69500, 72000, 70000, 81500, 74500, 64500, 118500]);
  set(133, [105000, 109000, 111000, 114500, 121000, 130000, 131500, 138500]); // the generals, each with one health bar of 1.2 to 2 million HP; Chronos has two
  set(141, [98000, 108500, 100500, 117000, 178000, 107000, 116500, 110000, 121500, 169500, 125500, 186000, 121000, 186000, 127500, 165500, 122500, 215500, 134000, 192500, 124500, 122000, 141000, 147500, 194500, 138500, 151500, 154500, 161500, 226000]); // Aquaria: measured with weapons at the level that each battle asks for
  set(171, [165000, 173500, 191000, 181000, 230000, 173000, 179500, 198000, 204000, 256000, 180000, 175500, 225000, 211000, 173000, 283500, 202500, 197500, 244000, 209500, 209500, 251500, 221500, 217500, 250500, 217000, 235500, 235000, 252000, 261500]); // Yamato, the same way, with weapons from level 20 to 40
  Object.assign(NEEDS, { 4004: 140000, 4005: 153500, 4006: 144500, 4007: 142500, 4008: 352000, 4009: 400000 }); // the last one: half of the parties won, as with EX2 below
  Object.assign(NEEDS, { 4011: 235000, 4012: 265000, 4013: 240000 }); // EX2: here half of the parties won, 4 of 5 would take more than most can have
  Object.assign(NEEDS, { 3001: 13200, 3002: 76000, 3003: 270000, 4001: 32500, 4002: 34500, 4003: 31000, 10120: 1100, 10130: 2300, 10135: 3650, 10155: 8300, 10170: 18000, 10220: 1100, 10230: 2300, 10235: 3650, 10255: 7900, 10270: 17600, 10320: 1000, 10330: 2050, 10335: 3300, 10355: 7700, 10370: 16300, 10420: 1200, 10430: 2550, 10435: 3950, 10455: 9100, 10470: 19200, 10520: 1150, 10530: 2350, 10535: 3750, 10555: 8200, 10570: 17800, 10620: 1300, 10630: 2550, 10635: 4000, 10655: 8900, 10670: 19100, 10755: 8800, 10770: 19500, 10855: 8400, 10870: 18800, 10955: 9000, 10970: 19700, 20105: 550, 20125: 2750, 20160: 15700, 20190: 60500, 20200: 107500, 20205: 500, 20225: 2500, 20260: 14600, 20290: 55000, 20300: 98500, 20305: 470, 20325: 2400, 20360: 13700, 20390: 52500, 20400: 93500, 20405: 510, 20425: 2350, 20460: 13600, 20490: 52500, 20500: 91500, 20505: 510, 20525: 2400, 20560: 14200, 20590: 54000, 20600: 98000, 20605: 510, 20625: 2550, 20660: 14800, 20690: 57000, 20700: 102000, 20705: 520, 20725: 2550, 20760: 14500, 20790: 56500, 20800: 101500 });
  Object.assign(NEEDS, { 21205: 346000, 21305: 319500, 21405: 311000, 21505: 296000, 21605: 321500, 21705: 336500, 21805: 328500 }); // dungeons at level 105: with weapons at level 40 and all gates open
  const need = n => NEEDS[n], HARD = 0.8; // below HARD of the recommendation the parties lost most of the time
  const rate = (have, n) => have >= NEEDS[n] ? 'good' : have >= NEEDS[n] * HARD ? 'close' : 'low';
  root.Power = { PASSIVE, SET, MACHINE, SUSTAIN, NEEDS, HARD, hero, of, bonus, party, need, rate };
})(globalThis);
