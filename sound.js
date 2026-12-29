// Music and sound effects. There are no audio files: every piece is written down here as notes and played by small synthesised instruments.
// A track is rendered once in the background into a buffer that loops without a gap, then kept for a while.
(function (root) {
  const RATE = 32000, R = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => { const [, n, a, o] = s.match(/^([A-G])([#b]?)(\d)$/); return 12 * (+o + 1) + STEPS[n] + (a === '#' ? 1 : a === 'b' ? -1 : 0); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const SHAPE = { '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10] };
  const chord = s => { const [, n, a, q] = s.match(/^([A-G])([#b]?)(.*)$/), r = STEPS[n] + (a === '#' ? 1 : a === 'b' ? -1 : 0); return SHAPE[q].map(x => (r + x + 12) % 12); }; // pitch classes, root first
  const above = (pc, low) => low + ((pc - low) % 12 + 12) % 12; // the first note of this pitch class from `low` upwards
  // a melody is written as "note:eighths", with | between bars and r for a rest
  const notes = s => s.split('|').map(b => b.trim().split(/\s+/).map(t => { const [n, l = 1] = t.split(':'); return { m: n === 'r' ? null : midi(n), l: +l }; }));

  // ---------- the pieces ----------
  // e: seconds per eighth, bar: eighths per bar, form: the order of the sections, play: which instruments a section gets (n counts the sections)
  const TRACKS = {
    // Whispering forest: a light dance in 6/8 for flute and lute
    forest: { name: 'Under old leaves', e: .195, bar: 6, form: 'AaBaCBAa', level: 1, parts: {
      A: ['G G C G Em C D D', 'D5:3 G5:2 A5|B5:3 A5 G5 F#5|G5:2 E5 C5:2 E5|D5:5 D5|E5:2 F#5 G5:2 B5|C6:2 B5 A5:2 G5|A5:3 F#5:2 E5|D5:6'],
      a: ['G G C G Em D G G', 'D5:3 G5:2 A5|B5:3 A5 G5 F#5|G5:2 E5 C5:2 E5|D5:5 D5|E5:2 F#5 G5:2 B5|A5:2 G5 F#5:2 A5|G5:6|r:3 D5 E5 F#5'],
      B: ['C D G Em C G Am D', 'E5:2 G5 C6:3|B5:2 A5 F#5:3|G5:2 A5 B5:2 D6|B5:5 r|C6:2 B5 A5:2 G5|B5:2 A5 G5:2 D5|E5:3 C5:2 E5|F#5:3 A5:3'],
      C: ['Em Bm C G Am Em D D', 'B4:3 E5:3|D5:4 F#5:2|E5:3 G5:3|D5:6|C5:3 E5:3|G5:4 F#5 E5|F#5:3 E5:3|D5:4 E5 F#5'] },
      play: (s, n) => [[s === 'C' ? 'fiddle' : 'flute', 'tune', .5], ['lute', 'arp', .34, [0, 2, 3, 1, 3, 2], 50], ['bass', 'low', .5, [0, 3]], ...(s === 'C' ? [['strings', 'pad', .13]] : [['tambour', 'beat', .4, 'x..o..x.oo..'], ['shaker', 'beat', .16, '..x.x...x.x.']]), ...(n > 2 && s !== 'C' ? [['fiddle', 'second', .2]] : [])] },
    // the attacked village in the snow: a slow lament with cold bells
    village: { name: 'Snow on the roofs', e: .29, bar: 8, form: 'ABA', level: .95, parts: {
      A: ['Am F C G Am F Dm E', 'E5:3 D5 C5:2 B4 C5|A4:4 C5:2 D5:2|E5:3 F5 G5:2 E5:2|D5:6 r:2|E5:3 A5 G5:2 E5:2|F5:3 E5 C5:2 A4:2|D5:2 F5:2 A5:3 G5|G#5:4 E5:4'],
      B: ['F G Em Am F G C E', 'C5:2 F5:2 A5:3 G5|B5:3 A5 G5:2 D5:2|G5:3 F5 E5:2 B4:2|C5:6 B4 C5|A4:2 C5:2 F5:3 E5|D5:2 G5:2 B5:4|C6:3 B5 G5:2 E5:2|E5:4 G#5:4'] },
      play: (s, n) => [['fiddle', 'tune', .46], ['bells', 'arp', .13, [2, 0, 3, 1, 4, 2, 3, 0], 69], ['strings', 'pad', .16], ['bass', 'low', .5, [0, 4]], ['frame', 'beat', .55, 'x.....o.x...o...'], ...(n ? [['flute', 'second', .22], ['shaker', 'beat', .14, 'x.x.x.x.x.x.x.x.']] : [])] },
    // the Knightly Capital: a march for brass and snare
    capital: { name: 'March of the generals', e: .25, bar: 8, form: 'ABAC', level: 1, parts: {
      A: ['D A Bm G D G A D', 'D5:3 D5 A5:2 F#5:2|E5:3 F#5 E5:2 C#5:2|D5:2 F#5:2 B5:3 A5|G5:2 A5:2 B5:4|A5:3 A5 D6:2 A5:2|B5:2 A5 G5 D5:2 G5:2|E5:2 A5:2 C#6:2 B5 A5|D6:4 A5:2 r:2'],
      B: ['G D Em Bm G D E A', 'B5:4 G5:2 B5:2|A5:4 F#5:2 D5:2|G5:3 F#5 E5:2 G5:2|F#5:6 r:2|B5:3 C#6 D6:2 B5:2|A5:3 F#5 D5:4|E5:2 G#5:2 B5:2 G#5:2|A5:4 E5:4'],
      C: ['Bm F#m G D Em Bm G A', 'F#5:4 D5:2 F#5:2|C#5:4 F#5:2 A5:2|B5:3 A5 G5:2 B5:2|A5:6 F#5:2|G5:3 F#5 E5:2 B4:2|D5:4 F#5:4|G5:2 A5:2 B5:2 D6:2|C#6:4 E5:2 A5:2'] },
      play: s => [[s === 'B' ? 'flute' : 'brass', 'tune', s === 'B' ? .48 : .34], [s === 'B' ? 'fiddle' : 'brass', 'second', .2], ['strings', 'pad', .13], ['bass', 'low', .5, [0, 2, 4, 6]], ['lute', 'arp', .2, [-1, 2, -1, 3, -1, 2, -1, 3], 57], ['snare', 'beat', .26, s === 'C' ? 'x...o...x...o.oo' : 'x..ox.x.x..ox.oo'], ['timpani', 'beat', .5, 'x.......o.......']] },
    // the voidspace: seven beats that never feel at home
    void: { name: 'Where the sky broke', e: .19, bar: 7, form: 'ABACAB', level: 1, parts: {
      A: ['Em Em F F Em Dm F Em', 'E4:3 B4:2 G4:2|E4:3 G4:2 B4:2|C5:3 A4:2 F4:2|A4:5 r:2|B4:3 E5:2 D5:2|D5:3 A4:2 F4:2|A4:3 C5:2 F4:2|E4:7'],
      B: ['Am Bb Am Bb C Dm F B', 'E5:3 C5:2 A4:2|D5:3 F5:2 Bb4:2|E5:3 A5:2 E5:2|F5:5 D5:2|G5:3 E5:2 C5:2|F5:3 D5:2 A4:2|C5:3 A4:2 F4:2|D#5:3 F#5:2 B4:2'],
      C: ['Em Em F F Em Dm F B', 'B5:7|G5:7|A5:7|C6:5 A5:2|B5:3 G5:2 E5:2|F5:7|C5:3 F5:2 A5:2|F#5:5 D#5:2'] },
      play: s => [[s === 'C' ? 'choir' : 'reed', 'tune', s === 'C' ? .3 : .26], ['pulse', 'arp', .1, [0, 2, 3, 2, 4, 3, 2], 52], ['choir', 'pad', .13], ['bass', 'low', .6, [0, 3, 5]], ['frame', 'beat', .7, 'x.....o...o...'], ...(s === 'C' ? [['bells', 'arp', .1, [4, -1, -1, 2, -1, 3, -1], 76]] : [['hat', 'beat', .12, '..x.x.x.x.x.x.'], ['timpani', 'beat', .34, 'x.........o.o.']])] },
    // the coast of Thal: a Greek kalamatianos, counted 3 + 2 + 2
    coast: { name: 'Salt and olives', e: .178, bar: 7, form: 'AABBAABB', level: .95, parts: {
      A: ['D G D A D G C D', 'D5 F#5 A5 A5:2 G5 F#5|G5:3 B5:2 A5 G5|F#5 E5 F#5 A5:2 F#5:2|E5:3 C#5:2 E5:2|D5 F#5 A5 D6:2 C6 B5|B5:2 A5 G5:2 B5:2|C6:2 B5 A5 G5 E5:2|D5:3 D5:2 r:2'],
      B: ['Bm G D A Bm G A D', 'B5:3 F#5:2 B5:2|D6:2 C#6 B5:2 G5:2|A5:3 F#5:2 D5:2|E5 F#5 G5 A5:4|B5:3 D6:2 B5:2|G5 A5 B5 D6:2 B5:2|C#6:2 B5 A5:2 E5:2|D5:3 A5:2 F#5:2'] },
      play: (s, n) => [['bouzouki', 'tune', .42], ...(n % 2 ? [[n > 4 ? 'flute' : 'bouzouki', 'second', n > 4 ? .3 : .24]] : []), ['lute', 'strum', .2, [0, 3, 5], 55], ['bass', 'low', .5, [0, 3, 5]], ['tambour', 'beat', .5, 'x..o..x.o.x.o.'], ['hat', 'beat', .1, 'x.x.x.x.x.x.x.'], ...(s === 'B' ? [['strings', 'pad', .1]] : [])] },
    // the labyrinth: a creeping tune in an old eastern scale
    maze: { name: 'The thread runs out', e: .285, bar: 8, form: 'ABA', level: .95, parts: {
      A: ['E F E Dm E F Dm E', 'E5:3 F5 G#5:2 F5 E5|F5:2 A5:2 C5:4|B4:2 E5:2 G#5:3 F5|D5:2 F5:2 A4:4|E5 F5 G#5 A5 B5:4|C6:2 A5:2 F5:4|D5:2 F5 E5 D5:2 A4:2|E5:6 r:2'],
      B: ['Am E F E Am Dm F E', 'A5:3 B5 C6:2 A5:2|B5:3 A5 G#5:2 E5:2|A5:2 F5:2 C5:4|G#5:3 F5 E5:4|C5:2 E5:2 A5:4|F5:3 E5 D5:2 F5:2|A5:3 F5 C5:4|B4:2 E5:2 G#5:4'] },
      play: (s, n) => [['reed', 'tune', .27], ['harp', 'arp', .3, [0, -1, 2, 3, -1, 2, 1, -1], 52], ['drone', 'root', .16], ['bass', 'low', .55, [0, 3, 6]], ['frame', 'beat', .7, 'x..o..x...o.x...'], ['shaker', 'beat', .13, '..x...x...x...xx'], ...(n ? [['strings', 'pad', .1]] : []), ...(n === 2 ? [['bouzouki', 'second', .16]] : [])] },
    // the mountain of the gods: choir, brass and drums
    temple: { name: 'Steps of the gods', e: .33, bar: 8, form: 'ABA', level: 1, parts: {
      A: ['C D G Em C D Em Em', 'G5:4 E5:2 G5:2|A5:4 F#5:2 A5:2|B5:6 D6:2|B5:3 A5 G5:4|E5:2 G5:2 C6:3 B5|A5:2 D6:2 F#6:4|E6:6 D6 B5|B5:8'],
      B: ['Am Em C G Am Em D D', 'C6:4 A5:2 E5:2|B5:4 G5:2 E5:2|G5:3 A5 C6:2 E6:2|D6:6 B5:2|C6:3 B5 A5:2 C6:2|B5:4 E6:4|D6:3 C6 A5:2 F#5:2|D5:4 F#5:2 A5:2'] },
      play: (s, n) => [[s === 'B' ? 'fiddle' : 'brass', 'tune', s === 'B' ? .42 : .32], ['choir', 'pad', .2], ['strings', 'second', .18], ['harp', 'arp', .28, [0, 1, 2, 3, 4, 3, 2, 1], 55], ['bass', 'low', .55, [0, 4]], ['timpani', 'beat', .6, n === 1 ? 'x.......x.......' : 'x.....x.x...o.oo'], ...(n === 2 ? [['bells', 'arp', .09, [4, -1, 3, -1, 4, -1, 2, -1], 74], ['snare', 'beat', .14, 'x...x...x...x.xx']] : [])] },
    // the battle map: a waltz for the road
    map: { name: 'Abbey road', e: .245, bar: 6, form: 'AaBaCa', level: .85, parts: {
      A: ['F C Dm Bb F Bb C C', 'A5:3 G5 F5:2|G5:4 C5:2|F5:3 E5 D5:2|D5:4 F5:2|A5:3 Bb5 C6:2|D6:2 C6:2 Bb5:2|G5:4 A5 Bb5|G5:6'],
      a: ['F C Dm Bb F Bb C F', 'A5:3 G5 F5:2|G5:4 C5:2|F5:3 E5 D5:2|D5:4 F5:2|A5:3 Bb5 C6:2|D6:2 Bb5:2 F5:2|E5:2 G5:2 Bb5:2|A5:4 r:2'],
      B: ['Dm Am Bb F Gm Dm Bb C', 'D5:2 F5:2 A5:2|C6:4 A5:2|Bb5:3 A5 F5:2|A5:6|G5:2 Bb5:2 D6:2|A5:4 F5:2|D5:2 F5:2 Bb5:2|G5:3 E5 C5:2'],
      C: ['Bb C Am Dm Gm C F F', 'F5:4 D5:2|E5:4 G5:2|C5:4 E5:2|D5:6|Bb4:2 D5:2 G5:2|E5:3 D5 C5:2|F5:4 A5:2|C5:6'] },
      play: (s, n) => [[s === 'C' ? 'fiddle' : n % 2 ? 'flute' : 'harp', 'tune', s === 'C' ? .4 : n % 2 ? .46 : .6], ['lute', 'arp', .3, [0, -1, 2, 3, 1, 3], 53], ['bass', 'low', .42, [0]], ...(n ? [['strings', 'pad', .12]] : []), ...(n > 2 && s !== 'C' ? [['bells', 'arp', .06, [4, -1, -1, 3, -1, -1], 77]] : []), ...(s === 'B' ? [['flute', 'second', .22]] : [])] },
    // What is and is not: a crooked waltz that can't decide between major and minor
    truth: { name: 'One percent', e: .2, bar: 6, form: 'ABACAB', level: 1, parts: {
      A: ['Cm C Fm F Ab Cm G G', 'G5:3 Eb5:2 C5|G5:3 E5:2 C5|C6:3 Ab5:2 F5|C6:3 A5:2 F5|Eb6:3 C6:2 Ab5|G5:2 Ab5 G5 Eb5 C5|D5:3 B4:2 D5|G5:6'],
      B: ['Fm Db Ab Eb Fm Db D7 G', 'F5 G5 Ab5 C6:3|Db6:3 C6 Ab5 F5|Eb5:3 Ab5:2 C6|Bb5:5 G5|F5 G5 Ab5 C6:3|F6:3 Db6:2 Ab5|A5:2 F#5 D5:2 A5|B5:3 G5:3'],
      C: ['Cm Ab Fm G Cm Ab Db G', 'C6:6|Ab5:4 C6:2|F6:4 Eb6 C6|D6:6|G6:4 Eb6:2|C6:4 Ab5:2|Db6:3 Ab5:3|G5:3 B5:3'] },
      play: (s, n) => [[s === 'C' ? 'choir' : s === 'B' ? 'fiddle' : 'glass', 'tune', s === 'C' ? .3 : s === 'B' ? .42 : .34], ['pulse', 'arp', .09, [0, 2, 3, 4, 3, 2], 55], ['harp', 'arp', .26, [0, -1, 2, 1, -1, 3], 48], ['bass', 'low', .58, [0, 3]], ['timpani', 'beat', .5, 'x.....o...x.'], ['frame', 'beat', .55, 'x...x.x.o.x.'], ['hat', 'beat', .1, '..x.x...x.x.'], ...(s === 'C' ? [['strings', 'second', .2]] : [['choir', 'pad', .11]]), ...(n > 2 ? [['bells', 'arp', .08, [4, -1, 3, -1, 2, -1], 76]] : [])] },
    // the field on the other side: soft, wide and a little too friendly
    field: { name: 'Mint and butter', e: .31, bar: 8, form: 'ABA', level: .85, parts: {
      A: ['Fmaj7 C Dm7 Bbmaj7 F Am Bb C', 'A5:3 C6 E6:4|D6:3 C6 G5:4|F5:2 A5:2 C6:3 A5|Bb5:6 A5 G5|A5:3 C6 F6:4|E6:3 D6 C6:4|D6:2 Bb5:2 F5:4|G5:8'],
      B: ['Bbmaj7 F Gm C Bbmaj7 Am Dm C', 'D6:4 F5:2 A5:2|C6:6 A5:2|Bb5:3 A5 G5:2 D5:2|E5:4 G5:4|D6:3 E6 F6:4|E6:4 C6:4|D6:2 A5:2 F5:4|E5:4 G5:4'] },
      play: (s, n) => [[s === 'B' ? 'flute' : 'harp', 'tune', s === 'B' ? .4 : .56], ['lute', 'arp', .22, [0, 2, 3, 4, 3, 2, 1, 2], 53], ['strings', 'pad', .15], ['bass', 'low', .38, [0, 4]], ['bells', 'arp', .06, [-1, 4, -1, -1, 3, -1, -1, 2], 77], ...(n ? [['shaker', 'beat', .08, 'x...x...x...x...'], ['glass', 'second', .14]] : [])] },
    // the candylands: a skipping tune on bells and lute
    candy: { name: 'Sugar in the grass', e: .165, bar: 8, form: 'ABACAB', level: .9, parts: {
      A: ['C F C G C F Dm7 G', 'G5 E5 G5:2 C6 G5 E5:2|A5 F5 A5:2 C6:4|G5 E5 C5 E5 G5:2 E5:2|D5:3 E5 D5:2 B4:2|G5 E5 G5:2 C6 D6 E6:2|F6 E6 D6 C6 A5:4|D6:2 A5 C6 F5:2 A5:2|G5 A5 B5 D6 G5:2 r:2'],
      B: ['Am Em F C Dm Am D7 G', 'C6:3 B5 A5:2 E5:2|G5:3 A5 B5:2 G5:2|A5 C6 A5 F5 C5:4|E5 G5 C6 G5 E5:4|F5:3 A5 D6:2 A5:2|C6:3 B5 A5:2 E5:2|F#5 A5 D6 C6 A5:2 F#5:2|G5:2 B5:2 D6:2 r:2'],
      C: ['F G Em Am F G C C', 'A5:4 F5:2 C6:2|B5:4 G5:2 D6:2|E6:3 D6 B5:4|C6:6 r:2|A5 r A5 C6 F6:4|D6 r D6 B5 G5:4|C6 G5 E5 G5 C6 E6 G6:2|C6:2 r:2 C6:2 r:2'] },
      play: (s, n) => [[s === 'C' ? 'flute' : 'bells', 'tune', s === 'C' ? .44 : .26], ['lute', 'strum', .22, [1, 3, 5, 7], 55], ['bass', 'low', .5, [0, 4]], ['harp', 'arp', .2, [-1, 2, -1, 3, -1, 4, -1, 3], 60], ['tambour', 'beat', .36, 'x...o.x.x...o.oo'], ['shaker', 'beat', .12, 'x.xxx.xxx.xxx.xx'], ...(n > 1 && s !== 'C' ? [['flute', 'second', .22]] : [])] },
    // the capital of laughter: a circus march that grins a little too wide
    laugh: { name: 'Please clap', e: .185, bar: 8, form: 'AABACCBA', level: 1, parts: {
      A: ['Am Am E E E E Am Am', 'A5 G#5 A5 B5 C6:2 A5:2|E6:2 D#6 E6 C6:2 A5:2|B5 A#5 B5 C6 D6:2 B5:2|G#5:2 B5:2 E5:4|E5 G#5 B5 D6 F6:2 E6 D6|C6 B5 A5 G#5 B5:4|A5 C6 E6 A6 G#6:2 E6:2|A6:2 r:2 A5:2 r:2'],
      B: ['Dm Am E Am Dm Am B7 E', 'F5:3 E5 D5:2 A5:2|C6:3 B5 A5:2 E5:2|G#5 B5 G#5 E5 D5:2 E5:2|C5:2 E5:2 A5:4|D6:3 C#6 D6:2 A5:2|E6:3 D#6 E6:2 C6:2|D#6 F#6 D#6 B5 A5:2 B5:2|G#5:2 E5:2 E6:2 r:2'],
      C: ['F C G C F C D7 E', 'A5:2 C6:2 F6:3 E6|G5:2 C6:2 E6:4|D6:2 B5:2 G5:3 F5|E5 G5 C6 E6 G6:4|F6:3 E6 D6:2 C6:2|E6:3 D6 C6:2 G5:2|F#5 A5 C6 D6 F#6:2 D6:2|E6:2 G#5:2 B5:2 E5:2'] },
      play: (s, n) => [[s === 'B' ? 'reed' : s === 'C' ? 'brass' : 'fiddle', 'tune', s === 'B' ? .27 : s === 'C' ? .32 : .42], ['pulse', 'strum', .08, [2, 6], 58], ['lute', 'strum', .22, [2, 6], 55], ['bass', 'low', .6, [0, 4]], ['snare', 'beat', .2, s === 'C' ? 'x...o.oox...o...' : '....x.......x.oo'], ['timpani', 'beat', .45, 'x.......x.......'], ['hat', 'beat', .1, '..x...x...x...x.'], ...(s === 'C' ? [['strings', 'pad', .12], ['bells', 'arp', .08, [4, 3, 2, 3, 4, 3, 2, 1], 76]] : n > 1 ? [['bells', 'second', .12]] : [])] },
    // the heart of joy: a music box somebody forgot to wind up, far below the ground
    heart: { name: 'Where laughter goes', e: .33, bar: 6, form: 'ABAC', level: .95, parts: {
      A: ['Am F Dm E Am F B7 E', 'E6:2 C6:2 A5:2|F6:3 E6 C6:2|D6:2 A5:2 F5:2|G#5:4 B5:2|E6:2 C6:2 A5:2|A6:3 G6 F6:2|D#6:3 F#6:3|E6:4 r:2'],
      B: ['Dm Am Bb F Dm Am E E', 'A5:3 F5:2 D5|E5:4 C5:2|D5:3 F5:2 Bb5|A5:4 C6:2|D6:3 A5:2 F5|C6:3 B5 A5:2|B5:3 G#5:3|E5:4 r:2'],
      C: ['F C Dm Am F C E Am', 'C6:4 A5:2|G5:4 E5:2|F5:3 G5 A5:2|E5:6|A5:4 C6:2|E6:4 G5:2|G#5:3 B5:3|A5:4 r:2'] },
      play: (s, n) => [[s === 'B' ? 'choir' : 'bells', 'tune', s === 'B' ? .3 : .24], ['glass', 'arp', .14, s === 'C' ? [0, -1, 2, -1, 3, -1] : [0, -1, -1, 2, -1, 1], 60], ['drone', 'root', .2], ['bass', 'low', .55, [0]], ...(n ? [['strings', 'pad', .14]] : []), ['frame', 'beat', .6, s === 'A' ? 'x...........' : 'x.....x.x...'], ...(s === 'C' ? [['harp', 'second', .3]] : []), ...(n > 1 ? [['timpani', 'beat', .3, 'x.........oo']] : [])] },
    // the airship fleet: a shanty for people who have never seen the sea
    fleet: { name: 'All sails to the wind', e: .172, bar: 6, form: 'AABAAB', level: 1, parts: {
      A: ['Dm C Dm Am Dm C Am Dm', 'D5:2 A5 A5:2 G5|E5:2 G5 C6:3|A5:2 D6 D6 C6 A5|E5:3 C6:3|D5:2 A5 A5:2 B5|C6:2 B5 G5:2 E5|A5:2 C6 E6:2 C6|D6:6'],
      B: ['F C Dm Am Bb F C A', 'A5:3 C6:2 F6|E6:3 C6:2 G5|D6:2 E6 F6:2 D6|E6:3 C6:3|D6:3 Bb5:2 F5|C6:3 A5:2 F5|G5:2 A5 Bb5:2 G5|A5:3 C#6:3'] },
      play: (s, n) => [[s === 'B' ? 'brass' : 'fiddle', 'tune', s === 'B' ? .34 : .44], ['lute', 'strum', .24, [0, 2, 3, 5], 53], ['bass', 'low', .55, [0, 3]], ['tambour', 'beat', .5, 'x.o.o.x.o.oo'], ['timpani', 'beat', .4, s === 'B' ? 'x.....x.....' : 'x...........'], ...(s === 'B' ? [['strings', 'pad', .14], ['snare', 'beat', .16, 'x..o..x..o.o']] : []), ...(n % 3 === 1 ? [['brass', 'second', .2], ['reed', 'second', .1]] : [])] },
    // the city in the sky: bells and brass with nothing but air below them
    skycity: { name: 'White stone, no ground', e: .27, bar: 8, form: 'ABAB', level: .95, parts: {
      A: ['D E D E D E A A', 'F#5:3 G#5 A5:2 D6:2|B5:3 A5 G#5:2 E5:2|C#6:3 B5 A5:2 F#5:2|G#5:6 B5:2|A5:2 D6:2 F#6:3 E6|D6:2 B5:2 G#5:4|C#6:3 B5 A5:2 E5:2|A5:8'],
      B: ['F#m D A E F#m D Bm E', 'C#6:4 A5:2 F#5:2|D6:3 C#6 A5:4|E6:4 C#6:2 A5:2|B5:6 G#5:2|A5:2 C#6:2 F#6:4|F#6:3 E6 D6:2 A5:2|B5:2 D6:2 F#6:2 D6:2|E6:4 B5:4'] },
      play: (s, n) => [[s === 'B' ? 'brass' : 'flute', 'tune', s === 'B' ? .32 : .46], ['harp', 'arp', .34, [0, 2, 4, 3, 5, 4, 3, 1], 57], ['choir', 'pad', .13], ['bass', 'low', .45, [0, 4]], ['bells', 'arp', .08, [4, -1, -1, 3, -1, -1, 5, -1], 73], ['timpani', 'beat', .42, s === 'B' ? 'x.....o.x.....oo' : 'x...............'], ...(n ? [['strings', 'second', .2]] : []), ...(s === 'B' ? [['snare', 'beat', .13, 'x..ox.x.x..ox.oo']] : [])] },
    // the clockwork: every wheel keeps time, whether anybody listens or not
    clock: { name: 'Sixty teeth to the minute', e: .165, bar: 8, form: 'ABACAB', level: .95, parts: {
      A: ['Gm Gm Eb D Gm Cm D Gm', 'G5 r D5 r G5 A5 Bb5:2|A5 G5 D5:2 G5:2 r:2|Eb5 G5 Bb5 Eb6 D6:2 Bb5:2|A5:2 F#5:2 D5:4|G5 r D5 r G5 Bb5 D6:2|Eb6 D6 C6 Bb5 G5:2 Eb5:2|D5 F#5 A5 C6 Bb5 A5 F#5:2|G5:4 r:4'],
      B: ['Cm Gm F Bb Cm Gm A D', 'C6:3 Bb5 G5:2 Eb5:2|D6:3 C6 Bb5:2 G5:2|A5:2 C6:2 F6:3 Eb6|D6:6 Bb5:2|Eb6:3 D6 C6:2 G5:2|D6:3 Bb5 G5:4|C#6:2 E6:2 A5:4|F#5:2 A5:2 D6:4'],
      C: ['Gm Dm Eb Bb Cm Gm D D', 'G5:8|A5:8|Bb5:4 G5:4|F5:8|Eb5:4 G5:4|Bb5:4 D6:4|C6:4 A5:4|F#5:8'] },
      play: (s, n) => [[s === 'A' ? 'harp' : s === 'B' ? 'fiddle' : 'choir', 'tune', s === 'A' ? .62 : s === 'B' ? .4 : .28], ['tick', 'beat', .5, 'x...o...x...o...'], ['pulse', 'arp', .08, [0, -1, 2, -1, 3, -1, 2, -1], 55], ['bass', 'low', .55, [0, 4]], ['bells', 'arp', .08, s === 'C' ? [4, 2, 3, 1, 4, 2, 3, 1] : [-1, -1, 4, -1, -1, -1, 3, -1], 74], ...(s === 'C' ? [] : [['frame', 'beat', .55, 'x.....o.x..o....'], ['hat', 'beat', .1, '..x...x...x...x.']]), ...(n > 1 && s !== 'C' ? [['strings', 'pad', .12]] : []), ...(n === 4 ? [['reed', 'second', .1]] : [])] },
    // the Cyberse: bright square waves, everything in order
    cyber: { name: 'Hello, world', e: .146, bar: 8, form: 'ABAABB', level: .9, parts: {
      A: ['Am F C G Am F Dm E', 'A5 E5 A5 C6 E6:2 C6:2|F6 E6 C6 A5 F5:2 A5:2|G5 C6 E6 G6 E6:2 C6:2|D6:3 B5 G5:4|A5 E5 A5 C6 E6:2 G6:2|F6:2 E6 C6 A5:4|D6 F6 D6 A5 F5:2 A5:2|G#5:2 B5:2 E6:4'],
      B: ['F G Am C F G E Am', 'C6:3 A5 F5:2 C6:2|D6:3 B5 G5:2 D6:2|E6:3 C6 A5:2 E6:2|G6:4 E6:4|F6:3 E6 C6:2 A5:2|D6:3 C6 B5:2 G5:2|G#5 B5 E6 D6 B5:2 G#5:2|A5:6 r:2'] },
      play: (s, n) => [[n % 2 && s === 'B' ? 'glass' : 'pulse', 'tune', n % 2 && s === 'B' ? .4 : .2], ['pulse', 'arp', .085, [0, 2, 3, 4, 3, 2, 4, 3], 57], ['bass', 'low', .65, [0, 2, 4, 6]], ['frame', 'beat', .7, 'x...x...x...x...'], ['snare', 'beat', .16, '....x.......x..o'], ['hat', 'beat', .12, '..x...x...x...x.'], ...(n ? [['strings', 'pad', .11]] : []), ...(n > 3 ? [['bells', 'arp', .06, [4, -1, 3, -1, 4, -1, 2, -1], 76]] : [])] },
    // the afflicted Cyberse: the same tune, but something has eaten into it
    plague: { name: 'Goodbye, world', e: .178, bar: 8, form: 'ABAAB', level: 1, parts: {
      A: ['Am Bb Am D# Am Bb E E', 'A4 E4 A4 C5 E5:2 D#5:2|D5 Bb4 F4 Bb4 D5:4|A4 E4 A4 C5 E5:2 G5:2|D#5:2 G5:2 A#5:4|A5 E5 A5 C6 D#6:2 C6:2|Bb5:3 A5 F5:2 D5:2|G#4 B4 E5 F5 E5:2 B4:2|E5:4 r:4'],
      B: ['Dm Bb Am E Dm Bb F E', 'D5:3 F5 A5:4|Bb5:3 A5 F5:4|E5:3 C5 A4:4|G#5:4 B5:4|F5:3 A5 D6:4|D6:2 C6 Bb5 F5:4|A5 r A5 r C6 r A5 r|G#5 r G#5 r E5:4'] },
      play: (s, n) => [[s === 'B' ? 'choir' : 'pulse', 'tune', s === 'B' ? .3 : .19], ['drone', 'root', .2], ['pulse', 'arp', .07, [0, 3, -1, 2, 0, -1, 3, 1], 45], ['bass', 'low', .7, [0, 3, 6]], ['frame', 'beat', .85, 'x.....x.o...x.oo'], ['hat', 'beat', .13, 'x.x.xxx.x.x.x.xx'], ['timpani', 'beat', .4, 'x...........o...'], ...(n > 1 ? [['reed', 'second', .12]] : []), ...(s === 'B' ? [['glass', 'arp', .1, [4, -1, -1, 3, -1, -1, 5, -1], 70]] : [])] },
    // the place of The Will: the crooked waltz of the first meeting, and now it is certain
    verge: { name: 'Zero percent', e: .208, bar: 6, form: 'ABACBAB', level: 1.05, parts: {
      A: ['Cm Ab Fm G Cm Ab Db G', 'C5:3 G5:3|Ab5:3 G5 F5 Eb5|F5:3 C6:3|B5:4 G5 D5|Eb5:3 C6:3|Eb6:3 D6 C6 Ab5|Db6:3 F6:3|D6:4 B5:2'],
      B: ['Fm Cm Db Ab Fm Cm D7 G', 'C6:2 Ab5 F5:3|Eb6:2 C6 G5:3|F6:2 Db6 Ab5:3|Eb6:4 C6:2|F6 Eb6 C6 Ab5:3|G6:2 Eb6 C6:3|F#6:3 D6:2 C6|B5:3 D6:3'],
      C: ['C C Fm Fm Ab G Cm Cm', 'E5:6|G5:4 C6:2|Ab5:6|F5:4 C6:2|Eb6:4 C6:2|D6:3 B5:3|C6:6|G5:4 r:2'] },
      play: (s, n) => [[s === 'C' ? 'glass' : 'brass', 'tune', s === 'C' ? .4 : .34], ['choir', s === 'B' ? 'second' : 'pad', s === 'B' ? .24 : .18], ['strings', 'pad', .15], ['harp', 'arp', .3, [0, 2, 4, 5, 4, 2], 48], ['bass', 'low', .6, [0, 3]], ['timpani', 'beat', .62, s === 'C' ? 'x...........' : 'x..o..x.x.oo'], ...(s === 'C' ? [['drone', 'root', .14]] : [['frame', 'beat', .6, 'x.....o...x.'], ['snare', 'beat', .16, 'x..ox.x..ox.']]), ...(n > 3 ? [['fiddle', 'second', .2], ['bells', 'arp', .09, [4, -1, 3, -1, 5, -1], 73]] : [])] },
    // ---------- act 5 ----------
    // the village that will be Hoperia: the march of the capital 800 years before anybody marches to it, as a tune for one flute
    hamlet: { name: 'Before it had a name', e: .235, bar: 6, form: 'ABACBA', level: .95, parts: {
      A: ['D A Bm G D G A D', 'D5:2 D5 A5:2 F#5|E5:2 F#5 E5:2 C#5|D5:2 F#5 B5:2 A5|G5:2 A5 B5:3|A5:2 A5 D6:2 A5|B5:2 A5 G5:2 D5|E5:2 A5 C#6:2 B5|D6:4 A5:2'],
      B: ['G D Em Bm G D E A', 'B5:3 G5:2 B5|A5:3 F#5:2 D5|G5:2 F#5 E5:2 G5|F#5:5 r|B5:2 C#6 D6:2 B5|A5:2 F#5 D5:3|E5:2 G#5 B5:2 G#5|A5:3 E5:3'],
      C: ['Bm G D A Bm G Em A', 'F#5:3 B4:2 D5|G5:2 F#5 D5:3|F#5:2 A5 D6:3|C#6:3 A5:3|B5:2 D6 F#6:3|D6:2 B5 G5:3|E5:2 G5 B5:2 G5|A5:5 r'] },
      play: (s, n) => [[s === 'C' ? 'reed' : 'flute', 'tune', s === 'C' ? .26 : .5], ['lute', 'arp', .34, [0, 2, 3, 1, 3, 2], 50], ['drone', 'root', .1], ['bass', 'low', .44, [0, 3]], ...(n ? [['tambour', 'beat', .34, 'x..o..x.oo..']] : []), ...(n > 1 ? [['fiddle', 'second', .22]] : []), ...(s === 'B' ? [['harp', 'arp', .2, [-1, 4, -1, 3, -1, 5], 62]] : [])] },
    // Joyworld when it was small: a barrel organ that still has all its teeth
    oldjoy: { name: 'Sugar, unrefined', e: .19, bar: 6, form: 'ABACBA', level: .95, parts: {
      A: ['Dm A Dm Gm Dm Bb A Dm', 'A5:2 F5 D5:2 F5|E5:2 G5 C#5:3|D5 F5 A5 D6:2 A5|Bb5:2 A5 G5:3|A5:2 F5 D5:2 A5|D6:2 C6 Bb5:2 F5|E5 G5 Bb5 A5:2 C#5|D5:5 r'],
      B: ['F C Gm Dm Bb F E7 A', 'C6:3 A5:2 F5|G5:2 A5 E5:3|D6:3 Bb5:2 G5|A5:4 F5:2|F6:2 D6 Bb5:3|C6:2 A5 F5:3|E5:2 G#5 B5:2 D6|C#6:3 A5:3'],
      C: ['D Bm G A D Bm Em A', 'F#5:2 A5 D6:3|B5:2 F#5 D5:3|G5 B5 D6 G6:2 D6|C#6:3 E6:3|D6:2 A5 F#5:2 A5|B5:3 F#6:3|E6:2 D6 B5:2 G5|A5:5 r'] },
      play: (s, n) => [[s === 'C' ? 'fiddle' : 'reed', 'tune', s === 'C' ? .42 : .28], ['bells', s === 'A' ? 'second' : 'arp', s === 'A' ? .12 : .1, [0, -1, 3, -1, 4, -1], 74], ['lute', 'strum', .24, [2, 4], 55], ['bass', 'low', .55, [0]], ['pulse', 'arp', .06, [-1, 2, 3, -1, 2, 3], 57], ['tambour', 'beat', .36, 'x...o.o.x.o.'], ['tick', 'beat', .22, 'x.....o.....'], ...(n > 2 ? [['strings', 'pad', .13]] : [])] },
    // Al’ria: hand drums, a reed and a great deal of sun
    alria: { name: 'The city with its feet on the ground', e: .172, bar: 8, form: 'ABACBA', level: 1, parts: {
      A: ['E F E E Am F Dm E', 'E5:3 F5 G#5:2 A5:2|C6:3 B5 A5:2 F5:2|G#5 A5 G#5 F5 E5:4|B5:2 G#5 A5 G#5 F5 E5:2|A5:3 B5 C6:2 E6:2|D6 C6 B5 A5 C6:2 A5:2|F5:2 A5 G#5 F5:2 D5:2|E5:6 r:2'],
      B: ['Am G F E Am Dm F E', 'E6:3 D6 C6:2 A5:2|D6:3 C6 B5:2 G5:2|C6:3 B5 A5:2 F5:2|G#5:2 B5:2 E6:4|C6 B5 A5 B5 C6:2 E6:2|F6:3 E6 D6:2 A5:2|C6:2 A5:2 F5:2 A5:2|G#5:4 E5:4'],
      C: ['E E F F Dm Dm E E', 'E5:8|G#5:4 B5:4|A5:6 C6:2|F5:8|D5:4 F5:4|A5:6 F5:2|G#5 A5 G#5 F5 G#5:4|E5:6 r:2'] },
      play: (s, n) => [[s === 'B' ? 'bouzouki' : 'reed', 'tune', s === 'B' ? .4 : .28], ['drone', 'root', .15], ['bass', 'low', .5, s === 'C' ? [0, 4] : [0, 3, 6]], ['tambour', 'beat', .55, s === 'C' ? 'x.....o.........' : 'x..o..o.x...o.o.'], ['shaker', 'beat', .14, 'x.o.x.o.x.o.x.oo'], ['harp', 'arp', .22, s === 'C' ? [0, 1, 2, 3, 4, 3, 2, 1] : [-1, 2, -1, 3, -1, 4, -1, 2], 52], ...(s === 'C' ? [['choir', 'pad', .16]] : []), ...(n > 2 ? [['strings', 'second', .16], ['frame', 'beat', .4, 'x.......x...x...']] : [])] },
    // Hoperia out of time: the march of the generals, in minor, and the clocks don’t agree with the drums
    siege: { name: 'March of the generals, too late', e: .205, bar: 8, form: 'ABACBA', level: 1.05, parts: {
      A: ['Dm A Bb Gm Dm Gm A Dm', 'D5:3 D5 A5:2 F5:2|E5:3 F5 E5:2 C#5:2|D5:2 F5:2 Bb5:3 A5|G5:2 A5:2 Bb5:4|A5:3 A5 D6:2 A5:2|Bb5:2 A5 G5 D5:2 G5:2|E5:2 A5:2 C#6:2 Bb5 A5|D6:4 A5:2 r:2'],
      B: ['Gm Dm Eb Bb Gm Dm E7 A', 'Bb5:4 G5:2 Bb5:2|A5:4 F5:2 D5:2|G5:3 F5 Eb5:2 G5:2|F5:6 r:2|Bb5:3 C6 D6:2 Bb5:2|A5:3 F5 D5:4|E5:2 G#5:2 B5:2 G#5:2|A5:4 C#6:4'],
      C: ['Bb F Gm Dm Bb C A A', 'F5:4 D6:4|C6:6 A5:2|Bb5:3 A5 G5:2 D6:2|F6:4 D6:4|D6:3 F6 Bb5:4|E6:4 G5:4|C#6:2 E6:2 A6:4|A5:6 r:2'] },
      play: (s, n) => [[s === 'C' ? 'choir' : 'brass', 'tune', s === 'C' ? .32 : .35], ['strings', s === 'C' ? 'pad' : 'second', .18], ['bass', 'low', .6, [0, 2, 4, 6]], ['pulse', 'arp', .07, [0, -1, 2, 3, -1, 2, 4, -1], 50], ['snare', 'beat', .24, s === 'C' ? 'x...o...x...o.oo' : 'x..ox.x.x..ox.oo'], ['timpani', 'beat', .56, s === 'C' ? 'x...........o...' : 'x.....o.x...o...'], ['tick', 'beat', .4, 'x..o..x..o..x..'], ...(n > 2 ? [['bells', 'arp', .09, [4, -1, -1, 3, -1, -1, 5, -1], 74]] : []), ...(s === 'B' ? [['fiddle', 'second', .2]] : [])] },
    // The proving ground: a brisk drill in the first autumn that is on time. The march of the generals looks in for a bar or two, and the clock keeps count
    proving: { name: 'On time, for once', e: .19, bar: 8, form: 'ABACBA', level: 1, parts: {
      A: ['G D Em C G D C D', 'G5:2 B5:2 D6:3 B5|A5:3 G5 F#5:2 A5:2|G5:2 E5:2 B5:3 A5|G5:2 E5 G5 C6:4|B5:3 B5 D6:2 G6:2|F#6:3 E6 D6:2 A5:2|C6:2 B5 A5 G5:2 E5:2|A5:4 D6:2 r:2'],
      B: ['Em Bm C G Am Em C D', 'B5:2 E6:2 D6:3 B5|D6:3 C#6 B5:2 F#5:2|G5:2 C6:2 E6:3 D6|B5:6 D6:2|C6:3 B5 A5:2 E5:2|G5:2 B5:2 E6:4|E6:2 D6 C6 B5:2 G5:2|F#5:2 A5:2 D6:4'],
      C: ['D A Bm G D G A D', 'D5:3 D5 A5:2 F#5:2|E5:3 F#5 E5:2 C#5:2|D5:2 F#5:2 B5:3 A5|G5:2 A5:2 B5:4|A5:3 A5 D6:2 A5:2|B5:2 D6:2 G6:4|C#6:2 E6:2 A6:3 G6|F#6:4 D6:2 r:2'] },
      play: (s, n) => [[s === 'B' ? 'fiddle' : s === 'C' ? 'brass' : 'flute', 'tune', s === 'C' ? .34 : .44], [s === 'A' ? 'lute' : 'strings', 'second', .22], ['strings', 'pad', .12], ['lute', 'arp', .24, [0, 2, 3, 2, 4, 2, 3, 2], 55], ['bass', 'low', .52, [0, 2, 4, 6]], ['tick', 'beat', .34, 'x.o.x.o.x.o.x.o.'], ['snare', 'beat', .2, s === 'C' ? 'x..ox.x.x..ox.oo' : 'x...o...x...o.o.'], ['tambour', 'beat', .34, 'x..o..x.x..o..o.'], ...(n > 2 ? [['bells', 'arp', .1, [4, -1, 3, -1, 5, -1, 3, -1], 74], ['brass', 'second', .13]] : [])] },
    // The deep reef: a barcarole for a boat that has already sunk. The harp makes the bubbles
    reef: { name: 'Do not hold your breath', e: .21, bar: 6, form: 'ABACBA', level: 1, parts: {
      A: ['F Dm Bb C F Am Bb C', 'A5:3 C6:2 A5|F5:4 A5 D6|D6:3 C6:2 Bb5|G5:5 C5|A5:3 C6:2 F6|E6:2 C6 A5:3|Bb5:2 D6 C6:2 Bb5|G5:6'],
      B: ['Bb F Gm Dm Bb C Am Dm', 'D6:2 Bb5 F5:3|C6:2 A5 F5:3|Bb5:2 G5 D5 G5 Bb5|A5:6|D6:2 F6 D6:2 Bb5|C6:2 E6 G6:3|E6:2 C6 A5:2 E5|F5:3 A5:3'],
      C: ['Db Ab Bbm Gb Db Gb C C', 'F5:3 Ab5:3|C6:4 Ab5:2|Db6:3 Bb5:2 F5|Gb5:6|Ab5:3 Db6:3|F6:3 Db6:2 Bb5|G5:3 C6:3|E6:3 r:3'] },
      play: (s, n) => [[s === 'C' ? 'glass' : 'flute', 'tune', s === 'C' ? .3 : .44], ['harp', 'arp', .34, [0, 1, 2, 3, 2, 1], 53], ['strings', 'pad', .13], ['bass', 'low', .48, [0, 3]], ...(s === 'C' ? [['choir', 'pad', .1]] : [['shaker', 'beat', .15, 'x.o.x.x.o.x.'], ['tambour', 'beat', .28, 'x....o..x.o.']]), ['bells', 'arp', .08, [-1, 4, -1, 5, -1, 3], 77], ...(n > 2 ? [['lute', 'second', .2]] : [])] },
    // Aquaria: a stately dance for a people that has not fought for two hundred years
    aquaria: { name: 'The court beneath the waves', e: .2, bar: 6, form: 'ABACAB', level: 1, parts: {
      A: ['D A Bm F#m G D Em A', 'F#5:2 A5 D6:3|C#6:2 B5 A5:3|B5:2 D6 F#6:3|E6:2 C#6 A5:3|G5:2 B5 D6:2 B5|A5:2 F#5 D5:3|E5:2 G5 B5:2 G5|A5:4 C#6:2'],
      B: ['G A F#m Bm G D Em A', 'B5:2 D6 G6:3|E6:2 C#6 A5:3|C#6:2 A5 F#5:2 A5|B5:5 C#6|D6:2 B5 G5:2 B5|A5:2 D6 F#6:3|G6:2 E6 B5:2 E6|C#6:3 E6:3'],
      C: ['Bm G D A Bm G Em F#', 'D6:4 C#6:2|B5:4 G5:2|A5:4 F#5:2|E5:6|D5:2 F#5 B5:3|B5:2 D6 G6:3|E6:2 D6 B5:3|A#5:3 C#6:3'] },
      play: (s, n) => [[s === 'C' ? 'fiddle' : s === 'B' ? 'flute' : 'harp', 'tune', s === 'A' ? .62 : .42], ['lute', 'arp', .28, [0, 2, 3, 4, 3, 2], 50], ['strings', 'pad', .15], ['choir', 'pad', s === 'B' ? .11 : .05], ['bass', 'low', .5, [0, 3]], ['frame', 'beat', .34, 'x....o..x...'], ['bells', 'arp', .08, [4, -1, 3, -1, 5, -1], 76], ...(s === 'B' || n > 3 ? [['brass', 'second', .13], ['tambour', 'beat', .3, 'x..o..x.oo..']] : [['flute', 'second', .16]])] },
    // The bottom of the trench: very slow, very low, and something down there hums the reef's song wrong
    trench: { name: 'Nothing has a name here', e: .4, bar: 8, form: 'ABA', level: .95, parts: {
      A: ['Cm Ab Fm G Cm Eb Ab G', 'C5:5 r:1 Eb5:2|C5:6 r:2|Ab4:3 C5 F5:4|D5:6 r:2|G5:4 Eb5:2 C5:2|Bb4:6 Eb5:2|C5:3 Eb5 Ab5:4|G5:3 B4 D5:4'],
      B: ['Fm Db Bbm C Fm Ab Db G', 'Ab5:3 G5 F5:4|F5:4 Db5:4|Bb4:3 Db5 F5:4|E5:6 r:2|C6:4 Ab5:2 F5:2|Eb5:5 r:1 C5:2|Db5:3 F5 Ab5:4|B4:4 D5:2 G5:2'] },
      play: (s, n) => [['glass', 'tune', .26], ['choir', 'pad', .15], ['strings', 'pad', .12], ['bass', 'low', .55, [0]], ['harp', 'arp', .16, [0, -1, 2, -1, 3, -1, 1, -1], 45], ['timpani', 'beat', .4, 'x.............o.'], ...(n === 1 ? [['fiddle', 'second', .18], ['frame', 'beat', .3, '....x.......x...']] : [['bells', 'arp', .06, [-1, -1, -1, 5, -1, -1, -1, 4], 74]])] },
    // Shishu forest: plucked strings and a flute that takes its time, on five notes only
    shishu: { name: 'Where the path goes', e: .235, bar: 8, form: 'ABACBA', level: 1, parts: {
      A: ['D Bm G A D Bm Em A', 'F#5:3 A5 B5:2 A5:2|D6:4 B5:2 A5:2|B5:3 A5 F#5:2 E5:2|E5:6 r:2|F#5:3 A5 B5:2 D6:2|E6:3 D6 B5:4|B5:3 A5 F#5:2 E5:2|E5:6 r:2'],
      B: ['Bm F#m G D Em Bm G A', 'B5:4 D6:2 E6:2|F#6:5 E6 D6:2|D6:3 B5 A5:2 B5:2|A5:6 F#5:2|E5:2 F#5:2 A5:2 B5:2|D6:4 B5:4|B5:2 A5:2 F#5:2 E5:2|E5:4 A5:4'],
      C: ['Em G D Bm Em G A D', 'E5:2 r:2 B5:3 A5|B5:6 D6:2|A5:2 r:2 F#5:4|D5:3 E5 F#5:4|E5:2 r:2 B5:3 D6|E6:6 D6:2|B5:2 A5:2 E5:4|D5:6 r:2'] },
      play: (s, n) => [[s === 'C' ? 'fiddle' : 'flute', 'tune', s === 'C' ? .3 : .46], ['harp', 'arp', .36, [0, 1, 2, 3, 4, 3, 2, 1], 50], ['lute', 'second', .3], ['strings', 'pad', .09], ['bass', 'low', .42, [0, 4]], ['bells', 'arp', .05, [-1, -1, 4, -1, -1, 5, -1, -1], 74], ...(s === 'C' ? [] : [['frame', 'beat', .28, 'x.......o...o...'], ['shaker', 'beat', .1, '..x...x...x...x.']])] },
    // Yamato: a festival with very large drums
    yamato: { name: 'A thousand lanterns', e: .185, bar: 8, form: 'ABACBA', level: 1, parts: {
      A: ['Dm Bb Gm A Dm Bb C Dm', 'D5:2 A5:2 Bb5 A5 F5:2|D6:3 C6 Bb5:2 A5:2|Bb5:2 A5 G5 D5:2 G5:2|E5:3 F5 A5:4|D5 D5 A5:2 Bb5 A5 F5:2|D6:2 F6:2 E6 D6 Bb5:2|C6:3 Bb5 G5:2 E5:2|D5:4 A5:2 r:2'],
      B: ['F C Dm Bb F C Bb A', 'A5:3 C6 F6:4|E6:3 D6 C6:2 G5:2|A5:2 D6:2 F6:2 D6:2|D6:3 C6 Bb5:4|A5:2 C6:2 F6:2 A6:2|G6:3 E6 C6:4|D6:2 C6:2 Bb5:2 F5:2|E5:4 A5:4'],
      C: ['Gm Dm Eb Bb Gm Dm A A', 'G5:3 A5 Bb5:2 D6:2|A5:4 F5:4|G5:3 Bb5 Eb6:4|D6:6 r:2|D6:2 C6 Bb5 G5:4|F5:2 A5:2 D6:4|C#6:3 Bb5 A5:2 G5:2|A5:6 r:2'] },
      play: (s, n) => [[s === 'A' ? 'bouzouki' : 'flute', 'tune', s === 'A' ? .5 : .46], [s === 'B' ? 'fiddle' : 'lute', 'second', .22], ['lute', 'arp', .24, [0, 2, 3, 2, 4, 2, 3, 2], 50], ['strings', 'pad', .1], ['bass', 'low', .5, [0, 3, 4, 6]], ['timpani', 'beat', .42, s === 'C' ? 'x.......x...x...' : 'x..x..x.x..x.oxo'], ['frame', 'beat', .4, 'x.o.x.oox.o.x.oo'], ['tambour', 'beat', .24, '..x...x...x...x.'], ...(n > 2 ? [['brass', 'second', .12], ['bells', 'arp', .07, [4, -1, 3, -1, 5, -1, 3, -1], 74]] : [])] },
    // No Holidays for Vanessa: sleigh bells, a fiddle, and a sack that is far too heavy
    xmas: { name: 'Ten more chimneys', e: .165, bar: 8, form: 'ABACBA', level: 1, parts: {
      A: ['G Em C D G Em Am D', 'B5:2 D6:2 B5 A5 G5:2|E5:2 G5:2 B5:4|C6:2 E6:2 D6 C6 B5:2|A5:4 D5:2 F#5:2|G5:2 B5:2 D6 E6 D6:2|B5:3 A5 G5:4|A5:2 C6:2 B5 A5 G5:2|A5:4 F#5:2 r:2'],
      B: ['C D Bm Em C D G G', 'E6:3 D6 C6:2 E6:2|D6:3 C6 A5:4|B5:2 D6:2 F#6:2 D6:2|E6:6 r:2|C6 C6 E6:2 D6 C6 A5:2|D6:2 C6:2 A5:2 F#5:2|G5:3 B5 D6:4|G6:4 r:4'],
      C: ['Em Bm C G Am Em D D', 'E5:3 F#5 G5:2 B5:2|D6:4 B5:4|C6:3 B5 G5:2 E5:2|D5:6 r:2|A5:3 B5 C6:2 E6:2|D6:2 B5:2 G5:4|A5:2 B5:2 C6:2 A5:2|F#5:6 r:2'] },
      play: (s, n) => [[s === 'C' ? 'flute' : 'fiddle', 'tune', s === 'C' ? .46 : .32], ['glass', 'second', .2], ['bells', 'arp', .1, [0, -1, 2, -1, 4, -1, 2, -1], 74], ['harp', 'arp', .26, [0, 2, 3, 2, 4, 2, 3, 2], 50], ['choir', 'pad', .12], ['bass', 'low', .5, s === 'C' ? [0, 4] : [0, 2, 4, 6]], ['shaker', 'beat', .22, s === 'C' ? 'x...x...x...x...' : 'x.x.x.x.x.x.x.xx'], ['tambour', 'beat', .16, '..x...x...x...x.'], ...(s === 'C' ? [] : [['frame', 'beat', .3, 'x...o.x.x...o.o.']]), ...(n > 2 ? [['brass', 'second', .11]] : [])] },
    // The thunder cliffs: a climb with the storm always one step ahead
    cliffs: { name: 'The long way up', e: .17, bar: 8, form: 'ABACBA', level: 1, parts: {
      A: ['Em C D Bm Em C Am B', 'E5:2 G5 A5 B5:4|C6:3 B5 G5:2 E5:2|D5:2 F#5 A5 D6:4|C#6:2 B5:2 F#5:4|E5:2 G5 A5 B5:2 E6:2|G6:3 F#6 E6:2 C6:2|A5:2 C6:2 E6:4|D#6:4 B5:4'],
      B: ['C G Am Em C G B B', 'G5:3 E5 C6:4|B5:3 D6 G6:4|E6:3 C6 A5:2 E6:2|B5:6 r:2|C6:2 E6:2 G6:2 E6:2|D6:3 B5 G5:4|F#5:3 A5 B5:2 D#6:2|F#6:6 r:2'],
      C: ['Em Em C C Am Am B B', 'E5:6 B4:2|E5:3 F#5 G5:4|G5:6 E5:2|C6:4 B5:4|A5:6 E5:2|C6:3 B5 A5:4|B5:6 F#5:2|D#6:4 F#6:4'] },
      play: (s, n) => [[s === 'C' ? 'choir' : s === 'B' ? 'brass' : 'fiddle', 'tune', s === 'C' ? .24 : .32], ['lute', 'arp', .3, [0, 2, 3, 4, 3, 2, 3, 1], 45], ['strings', 'pad', .14], [s === 'B' ? 'fiddle' : 'reed', 'second', .13], ['bass', 'low', .56, [0, 2, 3, 4, 6, 7]], ['timpani', 'beat', .44, s === 'C' ? 'x...............' : 'x..x..x.....x.x.'], ['snare', 'beat', .16, s === 'C' ? '................' : 'o.oox.oxo.oox.xx'], ['frame', 'beat', .3, 'x.x.o.x.x.x.o.xo']] },
    // The shogun: slow, because nobody has ever been able to hurry her
    shogun: { name: 'She has not moved', e: .23, bar: 8, form: 'ABACBA', level: 1, parts: {
      A: ['Cm Ab Fm G Cm Ab Bb G', 'C5:4 G5:3 Ab5|G5:3 Eb5 C5:4|F5:3 G5 Ab5:2 C6:2|B5:6 r:2|C6:4 G5:3 Ab5|C6:3 D6 Eb6:4|D6:3 C6 Bb5:2 F5:2|G5:6 r:2'],
      B: ['Ab Bb Cm Eb Ab Bb G G', 'Eb6:4 C6:2 Ab5:2|F6:3 Eb6 D6:4|Eb6:3 D6 C6:2 G5:2|Bb5:6 r:2|C6:2 Eb6:2 Ab6:4|G6:2 F6:2 D6:4|G5:3 Ab5 B5:2 D6:2|G6:6 r:2'],
      C: ['Fm Cm Db Ab Fm Cm Db G', 'Ab5:3 G5 F5:4|G5:6 Eb5:2|F5:3 Ab5 Db6:4|C6:6 r:2|C6:2 Bb5 Ab5 F5:4|Eb5:2 G5:2 C6:4|Db6:3 C6 Ab5:2 F5:2|D5:3 F5 G5:2 B5:2'] },
      play: (s, n) => [[s === 'B' ? 'brass' : s === 'C' ? 'flute' : 'bouzouki', 'tune', s === 'B' ? .36 : .46], ['choir', 'pad', s === 'B' ? .16 : .1], ['strings', 'pad', .15], ['harp', 'arp', .22, [0, 2, 4, 2, 3, 2, 4, 1], 48], ['bass', 'low', .58, [0, 4, 7]], ['timpani', 'beat', .55, s === 'C' ? 'x...........o.x.' : 'x.......x..x..x.'], ['frame', 'beat', .34, 'x...o...x...o.oo'], ...(s === 'B' || n > 3 ? [['fiddle', 'second', .2], ['snare', 'beat', .16, 'x...x...x..xx.xx']] : [['drone', 'low', .06, [0]]])] },
    // The Seers Vision: glass, harp and a far choir
    seer: { name: 'Eye of glass', e: .35, bar: 6, form: 'ABA', level: .8, parts: {
      A: ['Bm Gmaj7 Bm Gmaj7 Em F#m Gmaj7 F#', 'F#5:4 D5:2|B5:3 F#5:3|C#6:3 B5:3|D6:4 B5:2|B5:3 G5:3|A5:3 C#6:3|B5:6|A#5:3 C#5:3'],
      B: ['Dmaj7 A Em Bm Gmaj7 D Em F#', 'F#5:3 A5:3|E5:4 C#5:2|G5:3 B5:3|F#5:6|D6:3 B5:3|A5:4 F#5:2|G5:3 E5:3|F#5:3 A#5:3'] },
      play: (s, n) => [['glass', 'tune', .3], ['harp', 'arp', .34, [0, 1, 2, 3, 4, 2], 50], ['choir', 'pad', .13], ['bass', 'low', .4, [0]], ['bells', 'arp', .07, [-1, 4, -1, 2, -1, 3], 78], ...(n === 1 ? [['flute', 'second', .2]] : [])] },
  };

  // ---------- instruments ----------
  let shelf = null; // sound material that every studio shares
  function material() {
    if (shelf) return shelf; const buffer = (n, ch) => new AudioBuffer({ length: n, numberOfChannels: ch, sampleRate: RATE }), N = RATE * 2.4 | 0, ir = buffer(N, 2), noise = buffer(RATE * 2, 1);
    for (const ch of [0, 1]) { const d = ir.getChannelData(ch); let s = 0; for (let i = 0; i < N; i++) { const k = i / N; s += ((Math.random() * 2 - 1) - s) * (.55 - .4 * k); d[i] = s * (1 - k) ** 3.2 * Math.min(1, i / 300); } }
    { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    return shelf = { ir, noise, buffer, strings: {} };
  }
  function studio(c) { // a dry bus, an echoing hall and the instruments
    const { ir, noise, buffer, strings } = material(), dry = c.createGain(), hall = c.createConvolver(), wet = c.createGain();
    hall.buffer = ir; wet.gain.value = .5; dry.connect(c.destination); hall.connect(wet).connect(c.destination);
    const pan = (x, send = .35) => { const p = c.createStereoPanner(), s = c.createGain(); p.pan.value = x; s.gain.value = send; p.connect(dry); p.connect(s).connect(hall); return p; };
    const env = (t, pts, out) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); for (const [dt, v] of pts) g.gain.linearRampToValueAtTime(v, t + dt); g.connect(out); return g; };
    const osc = (type, f, t, end, to, cents = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = cents; o.connect(to); o.start(t); o.stop(end); return o; };
    const filt = (type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const hiss = (t, end, to, rate = 1) => { const s = c.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(t, R(t * 77) * 1.5); s.stop(end); return s; };
    const sway = (os, t, end, depth = 7, hzs = 5.2, wait = .22) => { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = hzs; g.gain.setValueAtTime(0, t); g.gain.setValueAtTime(0, t + wait); g.gain.linearRampToValueAtTime(depth, t + wait + .3); l.connect(g); for (const o of os) g.connect(o.detune); l.start(t); l.stop(end); };
    // a plucked string: noise that runs around in a short loop and gets duller each time
    const string = (f, soft, life) => strings[f + '/' + soft] ||= (() => { const n = RATE * life | 0, P = RATE / f, L = Math.floor(P - .5), fr = P - .5 - L, b = buffer(n, 1), d = b.getChannelData(0); let s = 0, seed = f; for (let i = 0; i < L; i++) { seed = (seed * 16807 + 11) % 2147483647; s += (seed / 1073741823 - 1 - s) * soft; d[i] = s; } let m = 0; for (let i = 0; i < L; i++) m += d[i] / L; for (let i = 0; i < L; i++) d[i] -= m; const k = .5 ** (1 / (f * life * .22)); let last = 0; for (let i = L; i < n; i++) { const x = d[i - L] * (1 - fr) + (i > L ? d[i - L - 1] : 0) * fr, y = (x + last) * .5; last = x; d[i] = y * k; } for (let i = 0; i < 400; i++) d[n - 1 - i] *= i / 400; return b; })();
    const pluck = (soft, life, body) => (t, m, dur, v, out) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = string(hz(m), soft, life); g.gain.setValueAtTime(v * 2.2, t); g.gain.setValueAtTime(v * 2.2, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + life * .5); s.connect(g).connect(filt('peaking', body, .8, out)); s.start(t); };
    const I = {
      lute: pluck(.55, 1.5, 420), harp: pluck(.28, 2.8, 300),
      bouzouki(t, m, dur, v, out) { for (const [d, w, x] of [[0, 1, 0], [.011, .7, 0], ...(dur > .3 ? [[dur * .5, .55, 0]] : [])]) pluck(.95, 1.1, 1600)(t + d, m + x, dur, v * w * .75, out); },
      flute(t, m, dur, v, out) { const f = hz(m), end = t + dur + .12, g = env(t, [[.05, v * .75], [.16, v], [Math.max(.17, dur * .9), v * .8], [dur + .1, 0]], out), a = osc('sine', f, t, end, g), h = c.createGain(); h.gain.value = .24; h.connect(g); const b = osc('triangle', f * 2, t, end, h), n = c.createGain(); n.gain.value = .07; n.connect(g); hiss(t, end, filt('bandpass', f * 2, 1.2, n)); sway([a, b], t, end); },
      reed(t, m, dur, v, out) { const f = hz(m), end = t + dur + .12, g = env(t, [[.04, v], [Math.max(.05, dur * .92), v * .8], [dur + .1, 0]], filt('peaking', 1100, 1.4, filt('lowpass', 2600, .7, out))), a = osc('sawtooth', f, t, end, g), b = osc('square', f, t, end, g, 6); sway([a, b], t, end, 11, 5.6, .16); if (dur > .3) { a.frequency.setValueAtTime(f * .955, t); a.frequency.linearRampToValueAtTime(f, t + .07); } },
      fiddle(t, m, dur, v, out) { const f = hz(m), end = t + dur + .2, g = env(t, [[.09, v * .8], [Math.max(.1, dur * .7), v], [dur + .18, 0]], filt('peaking', 900, .9, filt('lowpass', 3000, .5, out))), l = [-5, 5].map(d => osc('sawtooth', f, t, end, g, d)); g.gain.value = 0; sway(l, t, end, 12, 5.4, .18); },
      brass(t, m, dur, v, out) { const f = hz(m), end = t + dur + .15, lp = filt('lowpass', 500, .8, out), g = env(t, [[.05, v], [Math.max(.06, dur * .85), v * .75], [dur + .12, 0]], lp); lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(Math.min(4200, f * 4.5), t + .09); lp.frequency.linearRampToValueAtTime(f * 2.6, t + dur); const l = [-7, 0, 7].map(d => osc('sawtooth', f, t, end, g, d)); sway(l, t, end, 6, 5, .3); },
      strings(t, m, dur, v, out) { const f = hz(m), end = t + dur + .5, g = env(t, [[Math.min(.35, dur * .4), v], [dur, v * .85], [dur + .45, 0]], filt('lowpass', 1500, .4, out)); for (const d of [-9, 0, 9]) osc('sawtooth', f, t, end, g, d); },
      choir(t, m, dur, v, out) { const f = hz(m), end = t + dur + .6, g = env(t, [[Math.min(.4, dur * .4), v], [dur, v * .9], [dur + .55, 0]], out), l = [], mix = c.createGain(); for (const [x, q, a] of [[620, 5, 1.6], [1050, 7, .9], [2700, 9, .3]]) { const w = c.createGain(); w.gain.value = a; w.connect(g); mix.connect(filt('bandpass', x, q, w)); } for (const d of [-11, 0, 10]) l.push(osc('sawtooth', f, t, end, mix, d)); sway(l, t, end, 9, 4.6, .2); },
      glass(t, m, dur, v, out) { const f = hz(m), end = t + dur + 1.2, g = env(t, [[.06, v], [dur, v * .55], [dur + 1.1, 0]], out), l = [osc('sine', f, t, end, g)], h = env(t, [[.02, v * .35], [.5, v * .06], [dur + .6, 0]], out); l.push(osc('sine', f * 3.01, t, end, h), osc('sine', f * 2, t, end, h, 4)); sway(l, t, end, 8, 4, .1); },
      bells(t, m, dur, v, out) { for (const [k, a, l] of [[1, 1, 1.8], [2.76, .5, .9], [5.4, .22, .4]]) { const g = env(t, [[.004, v * a], [l * .3, v * a * .3], [l, 0]], out); osc('sine', hz(m) * k, t, t + l, g); } },
      pulse(t, m, dur, v, out) { const g = env(t, [[.006, v], [dur * .6, v * .35], [dur, 0]], filt('lowpass', 1900, 2, out)); osc('square', hz(m), t, t + dur + .02, g); osc('square', hz(m), t, t + dur + .02, g, 12); },
      bass(t, m, dur, v, out) { const f = hz(m), g = env(t, [[.012, v], [Math.max(.05, dur * .6), v * .55], [dur, 0]], filt('lowpass', 700, .5, out)); osc('triangle', f, t, t + dur + .02, g); const h = c.createGain(); h.gain.value = .5; h.connect(g); osc('sine', f, t, t + dur + .02, h); osc('sawtooth', f, t, t + dur + .02, Object.assign(h)); },
      drone(t, m, dur, v, out) { const g = env(t, [[.25, v], [dur, v], [dur + .3, 0]], filt('lowpass', 480, 1, out)); for (const [x, d] of [[0, -4], [7, 3], [12, 5]]) osc('sawtooth', hz(m + x), t, t + dur + .32, g, d); },
      // drums; hard is 1 for x and lower for o
      frame(t, hard, v, out) { const f = hard === 1 ? 88 : 150, g = env(t, [[.004, v], [.1, v * .4], [hard === 1 ? .42 : .2, 0]], out), o = osc('sine', f, t, t + .45, g); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); hiss(t, t + .06, filt('bandpass', hard === 1 ? 700 : 1900, .7, env(t, [[.002, v * .5], [.05, 0]], out))); },
      tambour(t, hard, v, out) { I.frame(t, hard, v, out); if (hard === 1) hiss(t, t + .14, filt('highpass', 6500, .6, env(t, [[.004, v * .2], [.13, 0]], out))); },
      timpani(t, hard, v, out) { const f = hard === 1 ? 73 : 98, g = env(t, [[.006, v], [.3, v * .5], [1.3, 0]], out), o = osc('sine', f, t, t + 1.35, g); o.frequency.setValueAtTime(f * 1.25, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); osc('sine', f * 1.5, t, t + .7, env(t, [[.004, v * .4], [.6, 0]], out)); hiss(t, t + .05, filt('lowpass', 900, .5, env(t, [[.002, v * .5], [.045, 0]], out))); },
      snare(t, hard, v, out) { const l = hard === 1 ? .16 : .08; hiss(t, t + l, filt('highpass', 1400, .5, env(t, [[.002, v * hard], [l, 0]], out))); osc('triangle', 190, t, t + .08, env(t, [[.002, v * .8 * hard], [.07, 0]], out)); },
      hat(t, hard, v, out) { hiss(t, t + .05, filt('highpass', 7500, .7, env(t, [[.002, v * hard], [.045, 0]], out)), 1.6); },
      tick(t, hard, v, out) { const f = hard === 1 ? 2300 : 1700; osc('sine', f, t, t + .05, env(t, [[.001, v * .5], [.04, 0]], out)); hiss(t, t + .03, filt('bandpass', f * 1.6, 3, env(t, [[.001, v], [.025, 0]], out))); },
      shaker(t, hard, v, out) { hiss(t, t + .09, filt('bandpass', 5600, .9, env(t, [[.03, v * hard], [.085, 0]], out)), 1.3); },
    };
    return { c, I, pan, env, osc, filt, hiss };
  }
  const PLACE = { flute: [-.18, .5], fiddle: [.16, .5], brass: [-.12, .55], reed: [.05, .5], glass: [0, .8], bouzouki: [-.1, .3], harp: [.3, .5], lute: [.34, .3], strings: [-.35, .6], choir: [.2, .7], bells: [-.45, .7], pulse: [.4, .35], bass: [0, .08], drone: [0, .3], frame: [.08, .35], tambour: [.22, .3], timpani: [-.15, .5], snare: [.12, .3], hat: [-.3, .15], shaker: [-.38, .2], tick: [.25, .3] };

  const GAIN = { bouzouki: 2.7, harp: 1.8, lute: 1.7, bass: .7, strings: .78, timpani: .75, snare: 1.4, hat: 1.4, shaker: 1.6 }; // makes the instruments equally loud

  // ---------- a piece as a list of notes ----------
  function score(key) {
    const T = TRACKS[key], out = [], low = { bass: 36, drone: 40 }; let bar0 = 0, id = 0;
    [...T.form].forEach((s, n) => {
      const [cs, mel] = T.parts[s], ch = cs.split(' ').map(chord), tune = notes(mel);
      for (const [inst, how, v, pat, base] of T.play(s, n)) ch.forEach((c, i) => {
        const t0 = (bar0 + i) * T.bar * T.e, put = (at, m, len, vol = 1) => out.push({ inst, t: t0 + at * T.e + (R(++id) - .5) * .008, m, d: len * T.e, v: v * vol * (.92 + .16 * R(id + .5)) });
        if (how === 'tune' || how === 'second') { let at = 0; for (const x of tune[i]) { if (x.m !== null) { let m = x.m; if (how === 'second') { m = x.m - 3; while (!c.includes(m % 12)) m--; } put(at, m, x.l * (inst === 'harp' ? 1.6 : .96), at === 0 ? 1.08 : 1); } at += x.l; } }
        else if (how === 'pad') for (const pc of c.slice(0, 4)) put(0, above(pc, inst === 'choir' ? 57 : 54), T.bar, 1);
        else if (how === 'root') put(0, above(c[0], low.drone), T.bar, 1);
        else if (how === 'low') pat.forEach((p, j) => put(p, above(c[j % 2 && pat.length > 1 ? 2 : 0], low.bass) - (j % 2 && above(c[2], low.bass) > above(c[0], low.bass) + 7 ? 12 : 0), ((pat[j + 1] ?? T.bar) - p) * .9, j ? .8 : 1));
        else if (how === 'arp' || how === 'strum') { const l = [...new Set([0, 1, 2, 3, 4, 5].map(j => c[j % c.length]))].map(pc => above(pc, base)).sort((x, y) => x - y), full = [...l, ...l.map(x => x + 12)]; if (how === 'strum') pat.forEach((p, j) => l.forEach((m, q) => out.push({ inst, t: t0 + p * T.e + q * .012, m, d: T.e * 1.6, v: v * (j ? .75 : 1) }))); else pat.forEach((x, j) => { if (x >= 0) put(j, full[x], ['harp', 'lute'].includes(inst) ? 2.2 : .9, j ? .85 : 1.1); }); }
        else if (how === 'beat') { const k = T.bar / pat.length; [...pat].forEach((x, j) => { if (x !== '.') out.push({ inst, t: t0 + j * k * T.e, hard: x === 'x' ? 1 : .6, v: v * (.9 + .2 * R(++id)) }); }); }
      });
      bar0 += ch.length;
    });
    return { list: out.map(x => ({ ...x, t: Math.max(0, x.t) })), length: Math.round(bar0 * T.bar * T.e * RATE) / RATE };
  }
  const Offline = root.OfflineAudioContext || root.webkitOfflineAudioContext;
  // evens out the loudness, and rounds off peaks
  function level(chans, rms) { let s = 0, n = 0; for (const d of chans) for (let i = 0; i < d.length; i += 3) { s += d[i] * d[i]; n++; } const k = rms / Math.sqrt(s / n || 1); for (const d of chans) for (let i = 0; i < d.length; i++) { const x = d[i] * k; d[i] = Math.abs(x) < .6 ? x : Math.sign(x) * (.6 + .38 * Math.tanh((Math.abs(x) - .6) / .38)); } }
  async function render(key) {
    // in slices of a few seconds, because a browser gets slow with a thousand waiting notes at once
    const { list, length } = score(key), n = Math.round(length * RATE), b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: RATE }), chans = [b.getChannelData(0), b.getChannelData(1)], SLICE = 2.5;
    const slice = async k => {
      const t0 = k * SLICE, l = list.filter(x => x.t >= t0 && x.t < t0 + SLICE); if (!l.length) return; const end = Math.max(...l.map(x => x.t - t0 + (x.d || 0))) + 3.2, c = new Offline(2, end * RATE | 0, RATE), S = studio(c), pans = {};
      for (const x of l) { const out = pans[x.inst] ||= S.pan(...PLACE[x.inst]), v = x.v * (GAIN[x.inst] || 1); if (x.hard) S.I[x.inst](x.t - t0, x.hard, v, out); else S.I[x.inst](x.t - t0, x.m, x.d, v, out); }
      const part = await c.startRendering(), from = Math.round(t0 * RATE); chans.forEach((to, i) => { const d = part.getChannelData(i); let j = from; for (let q = 0; q < d.length; q++) { to[j] += d[q]; if (++j === n) j = 0; } }); // what still rings at the end sounds at the start of the next round
    };
    const all = Math.ceil(length / SLICE); let next = 0; await Promise.all([0, 1, 2].map(async () => { while (next < all) await slice(next++); }));
    level(chans, .15 * TRACKS[key].level); return b;
  }

  // ---------- the sounds of a sight, in step with the picture (Seer.T) ----------
  // look: the Ace of Diamonds has cards that riffle and snap, and clocks that tick, in place of the bells and the choir
  async function renderSight(look, gem = false) { // gem: power gems come out, so there is no eye and no fanfare
    const ace = look === 'ace', T = root.Seer.T, c = new Offline(2, ((gem ? 2.1 : T.end) + 3.5) * RATE, RATE), S = studio(c), { I, env, osc, filt, hiss } = S, near = S.pan(0, .3), far = S.pan(0, .9), L = S.pan(-.5, .6), Q = S.pan(.5, .6), side = i => i % 2 ? L : Q;
    const whoosh = (t, d, f0, f1, v, out = near) => { const b = filt('bandpass', f0, 1.4, env(t, [[d * .7, v], [d, 0]], out)); b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); hiss(t, t + d + .02, b); };
    const boom = (t, f, v, d = 1.2) => { const o = osc('sine', f, t, t + d, env(t, [[.008, v], [d * .3, v * .45], [d, 0]], near)); o.frequency.setValueAtTime(f * 3, t); o.frequency.exponentialRampToValueAtTime(f, t + .12); hiss(t, t + .3, filt('lowpass', 500, .7, env(t, [[.004, v * .7], [.28, 0]], near))); };
    const snap = (t, v, out) => { hiss(t, t + .05, filt('bandpass', 2600, .8, env(t, [[.002, v], [.045, 0]], out))); hiss(t, t + .02, filt('highpass', 5000, .7, env(t, [[.001, v * .7], [.018, 0]], out))); }; // a card
    const tick = (t, high, v, out) => { const o = osc('triangle', high ? 2100 : 1500, t, t + .05, env(t, [[.001, v], [.04, 0]], out)); o.frequency.exponentialRampToValueAtTime(high ? 1300 : 900, t + .04); hiss(t, t + .012, filt('highpass', 3000, .7, env(t, [[.001, v * .6], [.01, 0]], out))); }; // a clock
    if (ace) { for (let i = 0; i < 26; i++) snap(.12 + i * .021 + (i > 12 ? .16 : 0), .1 + .08 * Math.sin(i / 25 * Math.PI), side(i)); for (let i = 0, t = T.ticket + .05, s = .24; t < T.zoom; i++, t += s, s = Math.max(.05, s * .88)) tick(t, i % 2, .2 + i * .006, side(i)); if (!gem) for (let i = 0; i < 30; i++) snap(T.zoom + i * .022, .06 + .1 * i / 30, side(i)); }
    // the ticket flutters over and dissolves in the ball
    whoosh(0, .55, 900, 3200, .22, Q); if (!ace) for (let i = 0; i < 6; i++) hiss(.05 + i * .08, .09 + i * .08, filt('highpass', 3500, .7, env(.05 + i * .08, [[.004, .12], [.035, 0]], side(i)))); (ace ? [76, 83, 88] : [83, 88, 95]).forEach((m, i) => I.bells(T.ticket + i * .06, m, .5, .16, side(i)));
    // the ball fills with light: a hum that climbs, and sparks that come faster and faster
    { const d = T.zoom - T.ticket, g = env(T.ticket, [[d * .85, .16], [d + .2, 0]], filt('lowpass', 1400, 2, far)); for (const [f, k] of [[110, 0], [165, 6], [220, -6]]) { const o = osc('sawtooth', f, T.ticket, T.zoom + .25, g, k); o.frequency.setValueAtTime(f * .75, T.ticket); o.frequency.exponentialRampToValueAtTime(f * 1.5, T.zoom); } const tr = c.createOscillator(), tg = c.createGain(); tr.frequency.setValueAtTime(4, T.ticket); tr.frequency.linearRampToValueAtTime(15, T.zoom); tg.gain.value = .05; tr.connect(tg).connect(g.gain); tr.start(T.ticket); tr.stop(T.zoom); }
    if (!ace) for (let i = 0, t = T.ticket + .1, s = .19; t < T.zoom - .02; i++, t += s, s *= .9) I.bells(t, [74, 78, 81, 85, 86, 90, 93, 97][i % 8] + (i > 7 ? 5 : 0), .2, .05 + i * .004, side(i));
    if (gem) { // glass that rings and five gems that land
      const t = root.Seer.GEM.show; whoosh(t - .3, .32, 700, 5200, .2, far); boom(t, 62, .4, .7); [69, 74, 78, 81, 86].forEach((m, i) => { I.bells(t + .02 + i * .085, m, .9, .17, side(i)); hiss(t + .02 + i * .085, t + .06 + i * .085, filt('highpass', 5200, .8, env(t + .02 + i * .085, [[.002, .13], [.035, 0]], side(i)))); }); for (let i = 0; i < 7; i++) I.bells(t + .6 + i * .12, [93, 98, 90, 95, 102, 97, 93][i], .5, .05 * (1 - i / 8), side(i));
      const b = await c.startRendering(); level([b.getChannelData(0), b.getChannelData(1)], .1); return b;
    }
    // into the ball
    whoosh(T.zoom - .1, .75, 300, 4200, .42); whoosh(T.zoom, .65, 180, 1500, .4, far);
    // the eye opens
    boom(T.eye, 46, .75, 1.4); if (ace) { for (const [m, v] of [[52, .34], [64, .2], [71, .12], [76, .08]]) I.bells(T.eye, m, 1.6, v, far); for (let i = 0; i < 2; i++) tick(T.eye + .22 + i * .2, i, .34, near); } else for (const m of [59, 60, 66]) I.choir(T.eye, m, .7, .13, far); whoosh(T.eye + .1, T.rush - T.eye - .1, 500, 2600, .16, far);
    // the characters rush by, one tick for each
    root.Seer.flips.forEach((t, i, l) => { const k = i / l.length; if (ace) { snap(t, .34 + .16 * k, side(i)); tick(t + .012, i % 2, .12, side(i + 1)); } I.pulse(t, 71 + [0, 3, 7, 10][i % 4] + (i > l.length / 2 ? 12 : 0), .05 + .05 * k, .1 + .06 * k, side(i)); hiss(t, t + .03, filt('highpass', 4000, .8, env(t, [[.002, .12 + .1 * k], [.028, 0]], side(i + 1)))); });
    // held breath: two heartbeats and a rising shimmer
    for (const t of [T.hold, T.hold + .2]) boom(t, 58, .42, .22); if (ace) for (let i = 0; i < 3; i++) tick(T.hold + i * .15, i % 2, .4, near); { const t = T.hold - .1, d = T.show - t; whoosh(t, d, 1200, 7500, .3, far); const g = env(t, [[d, .1], [d + .01, 0]], far); for (const f of [740, 1108, 1480]) { const o = osc('sine', f, t, T.show + .02, g); o.frequency.exponentialRampToValueAtTime(f * 2, T.show); } }
    // the reveal: a blow, a bright chord and falling sparks
    boom(T.show, 40, .95, 1.8); hiss(T.show, T.show + 2.4, filt('highpass', 5200, .5, env(T.show, [[.006, .3], [.35, .11], [2.3, 0]], far))); for (const m of [50, 57, 62, 66, 69]) I.brass(T.show + .02, m, 1.5, .11, near); for (const m of [62, 66, 69, 74]) I.choir(T.show, m, 2, .13, far);
    if (ace) for (let i = 0; i < 34; i++) snap(T.show + .05 + i * .035 + R(i) * .03, .2 * (1 - i / 36), side(i)); // the pack bursts
    [74, 78, 81, 86, 90, 93, 98].forEach((m, i) => I.bells(T.show + .08 + i * .065, m, 1, .15, side(i))); for (let i = 0; i < 16; i++) I.bells(T.show + .7 + i * .11 + R(i) * .05, [98, 93, 90, 86, 102, 97, 105, 81][(R(i, 1) * 80 + i * 3) % 8 | 0], .5, .07 * (1 - i / 19), side(i));
    const b = await c.startRendering(); level([b.getChannelData(0), b.getChannelData(1)], .13); return b;
  }

  // ---------- the scenes of the rarest characters, at the times of seer-cuts.js, with the reveal at the end ----------
  async function renderCut(who) {
    const { DUR, TIMES } = root.SeerCuts, T = TIMES[who], show = DUR[who] + .15, c = new Offline(2, (show + 4) * RATE, RATE), S = studio(c), { I, env, osc, filt, hiss } = S, near = S.pan(0, .3), far = S.pan(0, .9), L = S.pan(-.5, .6), Q = S.pan(.5, .6), side = i => i % 2 ? L : Q;
    const whoosh = (t, d, f0, f1, v, out = near) => { const b = filt('bandpass', f0, 1.4, env(t, [[d * .7, v], [d, 0]], out)); b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); hiss(t, t + d + .02, b); };
    const boom = (t, f, v, d = 1.2) => { const o = osc('sine', f, t, t + d, env(t, [[.008, v], [d * .3, v * .45], [d, 0]], near)); o.frequency.setValueAtTime(f * 3, t); o.frequency.exponentialRampToValueAtTime(f, t + .12); hiss(t, t + .3, filt('lowpass', 500, .7, env(t, [[.004, v * .7], [.28, 0]], near))); };
    const rise = (t, d, v) => { const o = osc('sawtooth', 70, t, t + d + .05, env(t, [[d * .9, v], [d, 0]], filt('lowpass', 1300, 2, near))); o.frequency.exponentialRampToValueAtTime(420, t + d); whoosh(t, d, 400, 5200, v * 1.6); };
    const cry = (t, l, d, v) => { for (const m of l) { I.choir(t, m, d, v, far); I.brass(t, m - 12, d * .8, v * .7, near); } }, ring = (t, l, v, step = .05) => l.forEach((m, i) => I.bells(t + i * step, m, 1, v, side(i)));
    const tick = (t, high, v) => { const o = osc('triangle', high ? 2100 : 1500, t, t + .06, env(t, [[.001, v], [.05, 0]], near)); o.frequency.exponentialRampToValueAtTime(high ? 1300 : 900, t + .05); hiss(t, t + .012, filt('highpass', 3000, .7, env(t, [[.001, v * .6], [.01, 0]], near))); };
    const thunder = (t, v, d = 1.6) => { hiss(t, t + .09, filt('highpass', 2200, .5, env(t, [[.002, v], [.08, 0]], near))); const b = filt('lowpass', 900, .6, env(t, [[.01, v * 1.5], [.18, v * .7], [.3, v], [d, 0]], far)); b.frequency.setValueAtTime(1600, t); b.frequency.exponentialRampToValueAtTime(110, t + d); hiss(t, t + d + .02, b); boom(t, 34, v * .9, d * .8); };
    const cut = (t, v) => { whoosh(t, .2, 7500, 1200, v); const o = osc('sine', 3400, t, t + 1.3, env(t, [[.004, v * .3], [1.25, 0]], far)); o.frequency.exponentialRampToValueAtTime(3000, t + 1.2); osc('sine', 5130, t, t + .8, env(t, [[.004, v * .16], [.75, 0]], far)); };
    ({
      five() {
        for (let i = 0; i < 5; i++) { const t = T.stars + .13 + i * .11; boom(t, 88 + i * 9, .28, .3); I.bells(t, [74, 78, 81, 86, 90][i], .9, .2, side(i)); I.pulse(t, [62, 66, 69, 74, 78][i], .12, .1, near); }
        whoosh(T.open - .1, .34, 900, 5200, .45, Q); boom(T.open, 50, .7, .8); cry(T.open, [50, 57, 62], .6, .1); rise(T.open + .15, T.colour - T.open - .15, .09); cut(T.colour - .04, .4); boom(T.colour, 44, .85, 1.1); cry(T.colour, [57, 62, 66, 69], 1, .11); ring(T.colour + .08, [81, 86, 90, 93, 98], .15, .07);
        for (let i = 0; i < 8; i++) I.timpani(T.colour + .45 + i * .115, i % 4 ? .6 : 1, .12 + i * .02, near); rise(T.away - .25, show - T.away + .1, .13);
      },
      will() {
        const speak = (t, n, m, step = .055) => { for (let i = 0; i < n; i++) { I.choir(t + i * step, m, .1, .1, far); I.pulse(t + i * step, m - 12, .06, .1, near); } }; speak(T.light, 6, 50); rise(T.light + .3, T.dawn - T.light - .3, .11);
        boom(T.dawn, 38, .9, 1.8); cry(T.dawn, [50, 57, 62, 66, 69, 74], 1.4, .1); ring(T.dawn, [74, 78, 81, 86, 90, 93, 98, 102], .15, .06); speak(T.rise, 5, 55); for (let i = 0; i < 6; i++) boom(T.rise + .4 + i * .13, 42 - i, .5, .5); { const b = filt('lowpass', 220, .8, env(T.rise + .3, [[.2, .5], [1, .35], [1.3, 0]], near)); hiss(T.rise + .3, T.open + .32, b); }
        speak(T.open, 5, 47); boom(T.open + .32, 33, 1, 1.4); for (const [m, v] of [[45, .12], [46, .1], [52, .1], [58, .09]]) { I.choir(T.open + .32, m, 1, v, far); I.brass(T.open + .32, m, .9, v * .6, near); } for (let i = 0; i < 7; i++) I.glass(T.open + .34 + i * .045, 76 + [0, 1, 6, 7, 12, 13, 18][i], .3, .06, side(i));
        boom(T.come, 40, .7, 1.2); cry(T.come + .05, [54, 57, 62, 66], 1.3, .1); for (let i = 0; i < 14; i++) I.harp(T.come + .1 + i * .07, 62 + [0, 4, 7, 12, 16, 19, 24][i % 7] + (i > 6 ? 5 : 0), .5, .16, side(i)); whoosh(T.come + .5, .7, 300, 1900, .4, L); whoosh(T.come + .6, .7, 300, 1900, .4, Q);
        boom(T.face, 46, .7, .9); I.choir(T.face, 50, 1.6, .1, far); I.choir(T.face, 57, 1.6, .08, far); speak(T.said, 9, 57, .06); rise(T.said + .1, T.strike - T.said - .1, .1); boom(T.strike, 30, 1.1, 2); I.bells(T.strike, 38, 2, .4, near); I.bells(T.strike, 50, 2, .3, far); cry(T.strike, [50, 57, 62, 66, 69, 74, 78], 1.1, .1); ring(T.strike, [86, 90, 93, 98, 102], .14, .05);
      },
      chronos() {
        for (let i = 0; i < 5; i++) { tick(i * .3, i % 2, .7); if (i < 4) boom(i * .3, 60, .25, .2); } I.glass(T.stop, 86, .5, .16, far); I.glass(T.stop, 93, .5, .12, far); whoosh(T.stop, .3, 5200, 400, .35); // the last tick hangs in the air
        for (let i = 0; i < 5; i++) { const t = T.gates + (i + .72) / 5.2 * (T.hall - T.gates); boom(t, 56 - i * 3, .55, .5); whoosh(t - .2, .4, 400, 3600, .35, side(i)); I.bells(t, 88 - i * 4, .8, .2, side(i)); I.brass(t, 62 - i * 2, .35, .1, near); } for (let i = 0, t = T.gates, s = .16; t < T.hall; i++, t += s, s *= .955) tick(t, i % 2, .22 + i * .006); rise(T.gates, T.hall - T.gates, .1);
        boom(T.hall, 36, .9, 1.6); for (const m of [38, 45, 50]) I.brass(T.hall, m, 1.2, .1, near); for (let i = 0; i < 12; i++) I.bells(T.hall + .08 + i * .1, i % 2 ? 57 : 50, .8, .12 + i * .008, far); ring(T.hall + .62, [81, 88, 93], .18); cry(T.hall + .62, [50, 57, 62, 65], .7, .09);
        boom(T.eye, 48, .7, .8); for (let i = 0; i < 9; i++) tick(T.eye + .08 + i * .1, i % 2, .3); ring(T.eye + .45, [93, 98, 105], .2, .04); cut(T.cut + .06, .5); for (let i = 0; i < 12; i++) tick(T.cut + .1 + i * .062, i % 2, .4); whoosh(T.cut + .08, .8, 700, 6000, .4, L); I.brass(T.cut, 45, .8, .1, near);
        boom(T.gold, 32, 1.1, 2); for (const [m, v] of [[38, .4], [50, .3], [57, .2], [62, .15]]) I.bells(T.gold, m, 2.4, v, far); cry(T.gold, [50, 57, 62, 66, 69, 74], 1.3, .11); for (let i = 0; i < 12; i++) I.bells(T.gold + .05 + i * .06, 74 + [0, 4, 7, 12, 16, 19][i % 6], .8, .12, side(i)); for (let i = 0; i < 18; i++) tick(T.end - .25 + i * .045, i % 2, .3 + .01 * i); rise(T.end - .3, show - T.end + .2, .13);
      },
      raiden() {
        { const b = filt('bandpass', 2600, .4, env(0, [[.6, .13], [T.eyes, .13], [T.eyes + .1, .03], [T.blade, .03], [T.blade + .1, 0]], far)); hiss(0, T.blade + .12, b); hiss(T.still, T.cut, filt('bandpass', 2600, .4, env(T.still, [[.05, .1], [T.cut - T.still, .1], [T.cut - T.still + .01, 0]], far))); } // rain
        for (const [t, m] of [[.25, 74], [.6, 69], [.95, 70]]) I.lute(t, m, .5, .28, far); T.bolts.forEach((t, i) => { thunder(t, .4 + i * .16); I.timpani(t, 1, .3, near); }); for (let i = 0; i < 3; i++) I.lute(T.bolts[i] + .1, [62, 57, 50][i], .5, .3, near);
        boom(T.eyes + .22, 40, .8, .9); for (const m of [50, 51, 57]) I.choir(T.eyes + .2, m, .8, .1, far); thunder(T.eyes + .62, .4, .7); for (let i = 0; i < 10; i++) { const t = T.eyes + .3 + i * .07; hiss(t, t + .03, filt('highpass', 5200, 1, env(t, [[.001, .2], [.026, 0]], side(i)))); }
        tick(T.blade + .08, 1, .8); { const t = T.blade + .28, b = filt('bandpass', 2400, 6, env(t, [[.35, .5], [.5, 0]], near)); b.frequency.setValueAtTime(1800, t); b.frequency.exponentialRampToValueAtTime(6800, t + .48); hiss(t, t + .52, b); osc('sine', 4200, t + .3, t + 1, env(t + .3, [[.02, .06], [.6, 0]], far)); } // steel. After that, only rain
        cut(T.cut, .8); I.bells(T.cut + .02, 100, 1.2, .16, far); thunder(T.cut + .3, .35, .8); rise(T.cut + .3, T.drums - T.cut - .3, .13); thunder(T.drums, .6, 1.8); cry(T.drums, [50, 57, 62, 65, 69], 1.6, .1);
        for (let i = 0; i < 8; i++) { const t = T.drums + .12 + i * .15; I.timpani(t, 1, .5 + i * .05, near); I.frame(t, 1, .5, side(i)); boom(t, 52, .5, .35); hiss(t, t + .1, filt('highpass', 2600, .6, env(t, [[.002, .25], [.09, 0]], side(i)))); I.lute(t, [62, 65, 69, 70, 69, 74, 77, 81][i], .3, .26, near); }
        for (let i = 0; i < 9; i++) I.timpani(T.strike - .6 + i * .065, .8, .25 + i * .05, side(i)); rise(T.strike - .6, .6, .12); thunder(T.strike, .9, 1.8); thunder(T.strike + .22, .6, 1.6); cry(T.strike, [50, 57, 62, 69, 74], .9, .11);
      },
      fix() { // ash, two heartbeats, a breath, and then the whole choir
        { const b = filt('lowpass', 420, .7, env(0, [[.5, .16], [T.gather, .2], [T.eyes, .05], [T.eyes + .1, 0]], far)); hiss(0, T.eyes + .12, b); } for (const t of T.beats) { boom(t, 46, .8, .5); boom(t + .22, 40, .55, .5); I.choir(t, 50, .5, .06, far); } for (const [t, m] of [[.2, 69], [1.0, 65], [1.8, 62]]) I.harp(t, m, .8, .2, far);
        whoosh(T.gather, 1.5, 200, 1500, .4, L); whoosh(T.gather + .15, 1.5, 260, 2200, .4, Q); for (let i = 0; i < 26; i++) { const t = T.gather + i * .055; hiss(t, t + .03, filt('bandpass', 2400 + R(i) * 3000, 3, env(t, [[.001, .22], [.028, 0]], side(i)))); } for (let i = 0; i < 9; i++) I.harp(T.gather + .1 + i * .14, 50 + [0, 3, 7, 10, 12, 15, 19, 22, 24][i], .6, .2, side(i));
        { const t = T.gather + 1.2, b = filt('bandpass', 700, .7, env(t, [[.12, .7], [.6, .35], [1, 0]], near)); b.frequency.setValueAtTime(400, t); b.frequency.exponentialRampToValueAtTime(2600, t + .6); hiss(t, t + 1.02, b); boom(t, 44, .7, .9); cry(t, [50, 57, 62], .9, .08); } boom(T.eyes, 42, .8, .8); I.glass(T.eyes + .3, 86, .6, .12, far); for (const m of [50, 53, 57]) I.choir(T.eyes + .05, m, .8, .08, far); rise(T.eyes + .3, T.wings - T.eyes - .3, .13);
        boom(T.wings, 32, 1.1, 2); { const o = osc('sawtooth', 700, T.wings, T.wings + 1.1, env(T.wings, [[.05, .12], [.5, .1], [1.05, 0]], filt('bandpass', 1900, 1.6, far))); o.frequency.exponentialRampToValueAtTime(1500, T.wings + .3); o.frequency.exponentialRampToValueAtTime(620, T.wings + 1.05); } cry(T.wings, [50, 57, 62, 65, 69, 74], 1.7, .11); for (let i = 0; i < 4; i++) { whoosh(T.wings + .1 + i * .52, .5, 260, 1300, .45, side(i)); I.timpani(T.wings + .3 + i * .52, 1, .5, near); } for (let i = 0; i < 16; i++) I.bells(T.wings + .1 + i * .11, 74 + [0, 3, 7, 12, 15, 19, 24][i % 7], .7, .11, side(i)); cry(T.wings + 1.1, [53, 60, 65, 69, 72, 77], 1.1, .1); rise(T.dive - .3, show - T.dive + .3, .14);
      },
      nikandra() { // steps in a tunnel, ten thousand voices, one throw
        const cheer = (t, d, v) => { for (const [f, k] of [[700, 1], [1150, .8], [1900, .5]]) { const b = filt('bandpass', f, 1.1, env(t, [[d * .25, v * k], [d * .75, v * k * .8], [d, 0]], far)); hiss(t, t + d + .02, b); } };
        for (let i = 0; i < 4; i++) { boom(.12 + i * .44, 66, .5, .25); tick(.13 + i * .44, 0, .2); } cheer(.1, T.out, .1); for (let i = 0; i < 7; i++) I.timpani(T.out - .9 + i * .12, i % 2 ? .6 : 1, .14 + i * .04, near); rise(T.out - .7, .7, .08);
        cheer(T.out, T.sky - T.out, .5); boom(T.out, 48, .8, .9); [[0, 62], [.14, 62], [.28, 66], [.42, 69], [.72, 74]].forEach(([d, m]) => { I.brass(T.out + d, m, d > .6 ? .5 : .16, .2, near); I.brass(T.out + d, m - 12, d > .6 ? .5 : .16, .14, far); }); boom(T.throw, 40, 1, .9); whoosh(T.throw - .06, .5, 500, 6500, .7);
        whoosh(T.sky, T.sun - T.sky, 700, 5200, .35, L); whoosh(T.sky + .1, T.sun - T.sky, 900, 6200, .35, Q); for (let i = 0; i < 12; i++) I.harp(T.sky + .05 + i * .1, 57 + i * 2 + (i % 3 ? 0 : 1), .5, .2, side(i)); rise(T.sky + .3, T.sun - T.sky - .3, .13); boom(T.sun, 34, 1.1, 1.8); ring(T.sun, [74, 78, 81, 86, 90, 93, 98], .16);
        cry(T.wings + .1, [50, 57, 62, 66, 69, 74], 1.3, .11); whoosh(T.wings + .1, .8, 260, 2000, .5, L); whoosh(T.wings + .15, .8, 260, 2000, .5, Q); for (let i = 0; i < 8; i++) { const t = T.word + i * .085; boom(t, 74 + i * 5, .4, .25); I.brass(t, [62, 62, 66, 66, 69, 69, 74, 78][i], .12, .15, near); } cheer(T.word + .3, T.land - T.word + .6, .45); cry(T.word + .7, [54, 57, 62, 66, 74, 78], 1, .11); for (let i = 0; i < 9; i++) I.timpani(T.land - .72 + i * .08, 1, .25 + i * .05, side(i)); boom(T.land, 32, 1.1, 1.8); cry(T.land, [50, 57, 62, 66, 69, 74, 78], .8, .11);
      },
      alice() { // a music box that falls, a mirror that breaks in six places
        const box = [74, 77, 81, 80, 77, 74, 73, 76, 79, 77, 74, 69]; for (let i = 0; i < 14; i++) { const t = .1 + i * .2; I.bells(t, box[i % 12] + (i > 8 ? 12 : 0), .5, .2, side(i)); if (i % 2 === 0) I.pulse(t, [50, 57, 53, 57][i / 2 % 4], .12, .13, near); tick(t + .1, i % 2, .2); } { const o = osc('sine', 1300, .3, T.glass, env(.3, [[.3, .06], [T.glass - .5, .05], [T.glass - .3, 0]], far)); o.frequency.exponentialRampToValueAtTime(180, T.glass); } whoosh(.9, .5, 3000, 600, .3, L); whoosh(1.7, .5, 600, 3600, .35, Q);
        boom(T.glass, 46, .7, .9); for (const [m, d] of [[62, 0], [65, .22], [68, .44]]) I.glass(T.glass + .1 + d, m + 12, .5, .13, far); for (const m of [49, 50, 56]) I.choir(T.glass + .55, m, 1.3, .08, far); T.hits.forEach((t, i) => { cut(t, .3 + i * .04); ring(t, [98 - i, 105 - i, 92 + i], .13, .02); boom(t, 90 - i * 6, .45, .3); hiss(t, t + .12, filt('highpass', 4800, .8, env(t, [[.002, .35], [.11, 0]], side(i)))); });
        boom(T.burst, 34, 1.1, 1.8); hiss(T.burst, T.burst + .9, filt('highpass', 3600, .6, env(T.burst, [[.003, .6], [.2, .25], [.85, 0]], far))); for (let i = 0; i < 18; i++) I.glass(T.burst + R(i) * .7, 86 + (R(i, 1) * 24 | 0), .1, .06, side(i)); cry(T.burst, [50, 53, 57, 62, 65, 69], 1.2, .11); for (let i = 0; i < 12; i++) { const t = T.burst + .1 + i * .15; I.bells(t, box[i] + 12, .5, .16, side(i)); I.pulse(t, i % 3 ? 62 : 50, .1, .16, near); I.frame(t, i % 3 ? 0 : 1, .35, near); hiss(t, t + .06, filt('bandpass', 3200, 1.2, env(t, [[.002, .3], [.055, 0]], side(i)))); }
        for (let i = 0; i < 6; i++) { cut(T.slash + i * .1, .5); boom(T.slash + i * .1, 60 - i * 4, .5, .3); } whoosh(T.fall, .8, 900, 5000, .5); for (let i = 0; i < 20; i++) { const t = T.fall + i * .035; hiss(t, t + .04, filt('bandpass', 2200 + R(i) * 2600, 1.5, env(t, [[.002, .3], [.036, 0]], side(i)))); } rise(T.fall, show - T.fall, .12);
      },
      valeska() { // wind, a spyglass that breaks, a shanty for a whole fleet
        const wind = (t, d, v) => { const b = filt('bandpass', 520, .8, env(t, [[d * .3, v], [d * .8, v * .8], [d, 0]], far)); b.frequency.setValueAtTime(420, t); b.frequency.linearRampToValueAtTime(900, t + d * .5); b.frequency.linearRampToValueAtTime(480, t + d); hiss(t, t + d + .02, b); }, gun = (t, v, out) => { boom(t, 40, v, .7); hiss(t, t + .3, filt('lowpass', 1500, .7, env(t, [[.003, v * 1.2], [.09, v * .4], [.28, 0]], out))); };
        wind(0, T.rise, .3); [[.3, 69], [.6, 74], [.9, 72], [1.2, 69]].forEach(([t, m]) => I.flute(t, m, .28, .13, far)); tick(T.found, 1, .7); tick(T.found + .15, 1, .5); I.bells(T.found + .02, 86, .6, .15, far); gun(T.rise - .38, .4, far); { const o = osc('sine', 1900, T.rise - .34, T.rise, env(T.rise - .34, [[.2, .06], [.32, 0]], near)); o.frequency.exponentialRampToValueAtTime(700, T.rise); } hiss(T.rise - .2, T.rise, filt('highpass', 4600, .8, env(T.rise - .2, [[.003, .4], [.19, 0]], near))); ring(T.rise - .2, [93, 98, 104], .14, .02);
        boom(T.rise, 34, 1, 1.8); wind(T.rise, T.fire - T.rise, .28); cry(T.rise + .05, [50, 57, 62, 65], 1.1, .11); const tune = [62, 65, 69, 74, 72, 69, 67, 69, 72, 77, 76, 74]; tune.forEach((m, i) => { const t = T.rise + .2 + i * .2; I.fiddle(t, m, .17, .15, L); I.brass(t, m - 12, .15, .13, Q); if (i % 2 === 0) { I.frame(t, 1, .6, near); I.bass(t, [38, 38, 41, 43, 45, 45][i / 2], .3, .3, near); } }); for (let i = 0; i < 8; i++) boom(T.fleet + i * .07, 60 - i * 3, .3, .3);
        boom(T.eye, 46, .6, .6); { const t = T.eye + .3, b = filt('bandpass', 2600, 6, env(t, [[.2, .5], [.34, 0]], near)); b.frequency.setValueAtTime(2000, t); b.frequency.exponentialRampToValueAtTime(7000, t + .3); hiss(t, t + .36, b); } I.bells(T.eye + .58, 98, 1, .2, far); rise(T.eye + .4, T.fire - T.eye - .4, .11); cry(T.fire, [50, 57, 62, 69], .5, .13); for (let i = 0; i < 24; i++) gun(T.fire + .12 + i * .042 + R(i) * .02, .3 + .25 * R(i, 1), side(i)); boom(T.fire + 1.05, 30, 1, 1.4);
        wind(T.smoke, show - T.smoke, .35); whoosh(T.smoke, .9, 300, 2400, .4); cry(T.smoke + .3, [53, 60, 65, 69, 72], 1.2, .1); [69, 74, 77, 81].forEach((m, i) => { I.fiddle(T.smoke + .4 + i * .2, m, i > 2 ? .5 : .18, .15, L); I.brass(T.smoke + .4 + i * .2, m - 12, i > 2 ? .5 : .18, .14, Q); }); I.bells(T.smoke + 1.05, 98, .8, .2, far); rise(show - .5, .5, .1);
      },
      ranu() { // stone, reeds, and the note the sun would have
        const grind = (t, d, v) => { const b = filt('lowpass', 240, .9, env(t, [[.1, v], [d * .85, v * .9], [d, 0]], near)); hiss(t, t + d + .02, b); osc('sawtooth', 38, t, t + d, env(t, [[.1, v * .3], [d * .9, v * .3], [d, 0]], filt('lowpass', 160, 1, near))); }; I.drone(.05, 38, T.first, .16, far); [[.35, 62], [.62, 63], [.8, 66], [1.05, 67], [1.3, 66], [1.5, 63], [1.7, 62]].forEach(([t, m]) => I.reed(t, m, .2, .14, far)); for (let i = 0; i < 30; i++) I.bells(T.lit + .1 + (i / 6 | 0) * .24 + i % 6 * .045, [74, 75, 78, 79, 81, 86][i % 6] + (i > 17 ? 12 : 0), .3, .1, side(i));
        cut(T.open - .3, .2); grind(T.open + .05, .8, .8); boom(T.open + .1, 36, .9, 1); whoosh(T.open + .2, .7, 400, 3600, .35); boom(3.05, 44, .7, .8); for (let i = 0; i < 14; i++) { const t = 3.1 + i * .065; boom(t, 70 + i * 4, .28, .16); I.frame(t, i % 2, .35, side(i)); } I.choir(3.1, 50, 1, .09, far); I.choir(3.1, 57, 1, .07, far);
        [[T.first, [50, 57, 62], 74], [T.second, [54, 57, 62, 66], 78]].forEach(([t, l, m]) => { boom(t + .3, 38, .9, 1.2); rise(t, .3, .08); cry(t + .3, l, .9, .11); ring(t + .3, [m, m + 4, m + 7, m + 12], .15); I.timpani(t + .3, 1, .6, near); }); rise(T.noon - .4, .4, .1); boom(T.noon, 40, .9, 1.2); cry(T.noon, [50, 54, 57, 62, 66], 1.5, .1);
        for (let i = 0; i < 12; i++) { const t = T.noon + .1 + i * .12; I.reed(t, [74, 75, 78, 79, 81, 79, 78, 81, 82, 85, 86, 90][i], .12, .12, side(i)); I.frame(t, i % 3 ? 0 : 1, .5, near); I.timpani(t, .8, .12 + i * .03, near); } rise(T.noon + .6, T.flare - T.noon - .6, .15); boom(T.flare, 28, 1.2, 2.2); cry(T.flare, [50, 57, 62, 66, 69, 74, 78], 1, .12); I.bells(T.flare, 38, 2, .4, far); ring(T.flare, [86, 90, 93, 98, 102], .15, .04);
      },
      rochen() { // everything under water, one long silence, and then all of it at once
        { const b = filt('lowpass', 300, .8, env(0, [[.4, .35], [T.up, .4], [T.still, 0]], near)); b.frequency.setValueAtTime(260, 0); b.frequency.setValueAtTime(300, T.up); b.frequency.exponentialRampToValueAtTime(5200, T.still); hiss(0, T.still + .02, b); } for (let i = 0; i < 18; i++) { const t = .15 + i * .14 + R(i) * .06, o = osc('sine', 420 + R(i, 1) * 500, t, t + .1, env(t, [[.01, .1], [.09, 0]], side(i))); o.frequency.exponentialRampToValueAtTime(1100 + R(i, 1) * 700, t + .09); } for (const [t, a, b, d] of [[.3, 210, 330, .9], [1.2, 330, 170, 1.1]]) { const o = osc('sine', a, t, t + d, env(t, [[d * .3, .16], [d, 0]], far)); o.frequency.exponentialRampToValueAtTime(b, t + d * .8); }
        for (let i = 0; i < 12; i++) I.harp(.4 + i * .16, [50, 57, 62, 64, 66, 69, 74, 76, 78, 81, 86, 88][i], .7, .18, side(i)); boom(T.near, 34, .6, 1.1); cry(T.up, [50, 57, 62, 66], .6, .08); boom(T.still, 50, .6, .7); hiss(T.still, T.still + .7, filt('highpass', 1800, .5, env(T.still, [[.01, .4], [.65, 0]], far)));
        for (const [t, m] of [[.25, 74], [.6, 69]]) I.glass(T.still + t, m + 12, .5, .1, far); { const d = T.face - T.wall, b = filt('lowpass', 120, .8, env(T.wall, [[d * .9, 1], [d, .7], [d + .1, 0]], near)); b.frequency.setValueAtTime(110, T.wall); b.frequency.exponentialRampToValueAtTime(1500, T.face); hiss(T.wall, T.face + .12, b); osc('sine', 33, T.wall, T.face, env(T.wall, [[d * .9, .5], [d, 0]], near)); for (let i = 0; i < 9; i++) I.timpani(T.wall + .3 + i * .13, .9, .12 + i * .05, near); [50, 53, 57, 62, 65].forEach((m, i) => I.choir(T.wall + .2 + i * .22, m, d - i * .22, .08, far)); }
        boom(T.face, 38, 1, 1.5); cry(T.face, [50, 57, 62, 66, 69, 74], 1.5, .11); whoosh(T.face + .1, .8, 260, 2200, .45, L); whoosh(T.face + .15, .8, 260, 2200, .45, Q); for (let i = 0; i < 12; i++) I.harp(T.face + .1 + i * .11, 62 + [0, 4, 7, 12, 16, 19, 24][i % 7], .6, .2, side(i)); I.bells(T.crash - .06, 90, 1, .25, far); boom(T.crash, 28, 1.2, 2); { const b = filt('lowpass', 5200, .5, env(T.crash, [[.06, 1], [.5, .8], [show - T.crash, .2], [show - T.crash + .3, 0]], near)); b.frequency.setValueAtTime(900, T.crash); b.frequency.exponentialRampToValueAtTime(6200, T.crash + .3); hiss(T.crash, show + .32, b); } cry(T.crash + .05, [54, 57, 62, 69, 74, 78], .9, .1);
      },
      dragon() { // three chains, one eye, and a voice that needs a sky
        const snap = (t, v) => { for (const f of [2100, 3170, 4630]) osc('triangle', f, t, t + .5, env(t, [[.002, v * .2], [.45, 0]], far)); boom(t, 58, v, .5); hiss(t, t + .1, filt('highpass', 2600, .7, env(t, [[.002, v * .7], [.09, 0]], near))); for (let i = 0; i < 9; i++) { const u = t + .12 + i * .04 + R(i) * .02; osc('triangle', 1500 + R(i) * 1800, u, u + .07, env(u, [[.001, .09 * v], [.065, 0]], side(i))); } }, roar = (t, d, v) => { for (const [f, k] of [[62, 1], [93, .6], [41, .8]]) { const lp = filt('lowpass', 900, 2.4, env(t, [[.12, v * k * .5], [d * .6, v * k * .45], [d, 0]], near)), o = osc('sawtooth', f * .8, t, t + d + .02, lp), w = osc('square', f * 1.01, t, t + d + .02, lp); for (const x of [o, w]) { x.frequency.linearRampToValueAtTime(f * 1.5, t + d * .25); x.frequency.exponentialRampToValueAtTime(f * .7, t + d); } } const b = filt('bandpass', 700, .8, env(t, [[.1, v], [d * .6, v * .7], [d, 0]], far)); b.frequency.setValueAtTime(500, t); b.frequency.linearRampToValueAtTime(1300, t + d * .3); b.frequency.exponentialRampToValueAtTime(260, t + d); hiss(t, t + d + .02, b); };
        I.drone(.05, 38, T.eye, .16, far); [[.2, 74], [.5, 72], [.75, 69]].forEach(([t, m]) => I.lute(t, m, .5, .26, far)); T.snaps.forEach((t, i) => { snap(t, .7 + i * .12); thunder(t + .04, .2 + i * .12, .8); I.lute(t + .2, [67, 65, 62][i], .4, .24, far); }); rise(T.snaps[2] + .1, T.eye - T.snaps[2] - .15, .1);
        boom(T.eye + .2, 32, 1, 1.4); for (const m of [38, 44, 50, 51]) I.choir(T.eye + .18, m, 1, .1, far); roar(T.eye + .35, .8, .22); whoosh(T.eye + .7, .16, 900, 300, .3); [.05, .55, 1.0].forEach((b, i) => { thunder(T.coil + b, .5 + i * .1, 1); I.timpani(T.coil + b, 1, .6, near); }); cry(T.coil + .05, [38, 50, 57, 62, 65], 1.4, .1); roar(T.coil + .85, .75, .5); { const b = filt('bandpass', 2600, .4, env(T.coil, [[.05, .1], [T.form - T.coil, .1], [T.form - T.coil + .1, 0]], far)); hiss(T.coil, T.form + .12, b); }
        thunder(T.form, .9, 1.6); cry(T.form, [50, 57, 62, 66, 69, 74], 1.5, .12); ring(T.form + .05, [74, 78, 81, 86, 90, 93], .15, .06); for (let i = 0; i < 10; i++) { const t = T.form + .15 + i * .15; I.timpani(t, 1, .3 + i * .04, near); I.frame(t, i % 2, .45, side(i)); I.lute(t, [62, 65, 69, 74, 72, 69, 74, 77, 81, 86][i], .3, .26, side(i)); } rise(T.roar - .5, .5, .14); roar(T.roar, show - T.roar + .1, .8); thunder(T.roar, .8, 1.5); thunder(T.roar + .35, .5, 1.2); cry(T.roar, [50, 57, 62, 69, 74, 78], 1, .12);
      },
      santa() { // a clock strikes, a cap falls, and then sleigh bells all the way to the last chimney
        T.strokes.forEach((t, i) => { I.bells(t, 50, 1.6, .42, near); I.bells(t, 62, 1.4, .26, far); boom(t, 52 - i * 2, .45, .6); }); for (let i = 0; i < 20; i++) { const t = .42 + i * .085; hiss(t, t + .04, filt('bandpass', 1900 + R(i) * 1400, 1.4, env(t, [[.002, .16], [.036, 0]], side(i)))); } rise(T.cap - .5, .5, .1);
        whoosh(T.cap, .28, 2600, 500, .4); boom(T.cap + .3, 58, .75, .5); ring(T.cap + .3, [74, 78, 81, 86, 90], .15, .05); [[0, 69], [.13, 71], [.26, 74]].forEach(([d, m]) => I.brass(T.cap + .32 + d, m, .13, .16, near)); rise(T.cap + .4, T.fly - T.cap - .4, .1);
        for (let i = 0; i < 44; i++) { const t = T.fly + i * .0815; if (t < T.land) { hiss(t, t + .05, filt('highpass', 7200, 2, env(t, [[.002, i % 2 ? .12 : .24], [.045, 0]], side(i)))); I.glass(t, i % 2 ? 105 : 98, .06, .03, side(i)); } } const tune = [74, 78, 81, 78, 83, 81, 78, 74, 76, 79, 83, 79, 86, 83, 81, 78]; tune.forEach((m, i) => { const t = T.fly + i * .163; I.bells(t, m, .5, .2, side(i)); I.pulse(t, m - 12, .1, .09, near); if (i % 2 === 0) I.lute(t, [50, 50, 55, 55, 52, 52, 57, 57][i / 2], .3, .28, near); });
        boom(T.fly, 40, .8, 1.2); cry(T.fly, [50, 57, 62, 66], 1, .09); T.lands.forEach((t, i) => { boom(t, 56 - i * 3, .55, .5); ring(t, [86 + i * 2, 90 + i * 2], .18, .05); whoosh(t - .1, .4, 700, 4200, .3, side(i)); }); boom(T.dive, 46, .7, .8); { const o = osc('sine', 1700, T.dive, T.land, env(T.dive, [[.1, .1], [.75, .16], [.9, 0]], far)); o.frequency.exponentialRampToValueAtTime(260, T.land); } whoosh(T.dive, T.land - T.dive, 500, 6200, .5, L); whoosh(T.dive + .05, T.land - T.dive, 700, 7000, .5, Q);
        boom(T.land, 30, 1.1, 2); cry(T.land, [50, 57, 62, 66, 69, 74, 78], 1.5, .11); ring(T.land, [86, 90, 93, 98, 102], .16, .05); for (let i = 0; i < 15; i++) { const t = T.word + i * .045; I.bells(t, 74 + [0, 4, 7, 12][i % 4], .4, .12, side(i)); boom(t, 80 + i * 3, .25, .15); } cry(T.word + .7, [54, 57, 62, 66, 74, 78], 1, .11); for (let i = 0; i < 12; i++) hiss(T.word + .1 + i * .12, T.word + .15 + i * .12, filt('highpass', 7200, 2, env(T.word + .1 + i * .12, [[.002, .2], [.045, 0]], side(i)))); rise(show - .5, .5, .1);
      },
      seer() { // six heartbeats, each a little sooner, a music box that belongs to nobody, and very good manners
        const thump = (t, v) => { boom(t, 44, v, .5); boom(t + .13, 38, v * .7, .4); }, at = [[62, 66], [64, 69], [67, 74], [69, 76], [70, 77], [74, 81]]; T.beats.forEach((t, i) => { thump(t, .7 + i * .05); I.choir(t, at[i][0], .4, .08, far); ring(t + .02, [at[i][0] + 12, at[i][1] + 12, at[i][1] + 24], .14, .04); whoosh(t + .06, .16, 2600, 500, .3, side(i)); I.timpani(t + .2, .8, .22, near); }); rise(T.beats[4], T.ring - T.beats[4], .1);
        boom(T.ring, 34, .8, 1.3); { const o = [74, 73, 74, 77, 76, 74, 70, 69, 73, 74]; o.forEach((m, i) => { I.bells(T.ring + .12 + i * .115, m + 12, .5, .15, side(i)); if (i % 3 === 0) I.pulse(T.ring + .12 + i * .115, m - 24, .12, .12, near); }); } for (const m of [38, 45, 50, 51]) I.choir(T.ring + .1, m, T.eye - T.ring - .1, .08, far); for (let i = 0; i < 3; i++) thump(T.ring + .3 + i * .36, .5 + i * .12); rise(T.ring + .6, T.eye - T.ring - .6, .12);
        boom(T.eye, 30, 1, 1.4); for (const [m, v] of [[45, .12], [46, .1], [52, .1], [57, .08]]) { I.choir(T.eye, m, 1, v, far); I.brass(T.eye, m, .7, v * .6, near); } for (const d of [.2, .36, .57]) { whoosh(T.eye + d, .12, 900, 4200, .4, d < .3 ? L : Q); I.glass(T.eye + d + .06, 93 - d * 10, .3, .14, far); } thump(T.eye + .7, .8); thump(T.eye + .98, .95); rise(T.eye + .7, T.white - T.eye - .7, .13);
        boom(T.white, 36, 1, 1.7); cry(T.white, [50, 54, 57, 62, 66, 69, 74], 1.5, .11); for (let i = 0; i < 8; i++) { cut(T.white + .24 + i * .035, .16); boom(T.white + .26 + i * .035, 70 - i * 3, .35, .25); } [74, 78, 81, 78, 74, 78, 81, 86, 85, 81, 78, 73].forEach((m, i) => { const t = T.white + .3 + i * .15; I.harp(t, m, .4, .17, side(i)); if (i % 3 === 0) I.lute(t, m - 24, .3, .22, near); else I.lute(t, m - 12, .16, .12, near); });
        for (let i = 0; i < 9; i++) { I.pulse(T.nice + i * .06, 62 + [0, 0, 4, 4, 7, 7, 12, 12, 16][i], .08, .16, near); tick(T.nice + i * .06, i % 2, .35); } I.bells(T.nice + .55, 98, 1, .18, far); rise(T.one - .1, .72, .13); for (let i = 0; i < 6; i++) ring(T.one + i * .1, [74 + i * 3, 86 + i * 3], .16, .03);
        boom(T.one + .62, 32, 1.1, 1.8); cry(T.one + .62, [50, 57, 62, 66, 69, 74, 78, 81], .9, .12); ring(T.one + .64, [86, 90, 93, 98, 102], .14, .04);
      },
      duo() { // two voices that belong together: bells and harp for The Will, low brass for the Seer
        boom(T.will, 52, .7, .9); cry(T.will, [62, 69, 74, 78], .5, .09); ring(T.will + .03, [86, 90, 93, 98], .16, .045); whoosh(T.will - .1, .26, 900, 5200, .35, L); boom(T.seer, 36, .9, 1); for (const [m, v] of [[45, .12], [50, .11], [53, .1], [57, .09]]) { I.brass(T.seer, m, .6, v, near); I.choir(T.seer, m, .6, v * .8, far); } whoosh(T.seer - .1, .26, 5200, 700, .35, Q); ring(T.seer + .1, [81, 80, 77], .12, .08);
        cut(T.look, .3); boom(T.look, 44, .8, .9); I.glass(T.look, 86, .6, .13, L); I.glass(T.look, 81, .6, .13, Q); rise(T.look + .2, T.hall - T.look - .2, .11); boom(T.hall, 38, .8, 1.4); cry(T.hall, [50, 57, 62, 65, 69], 1, .1);
        [74, 77, 81, 86, 85, 81, 77, 81, 74, 77, 81, 89, 88, 85, 81, 85].forEach((m, i) => { const t = T.hall + .2 + i * .125; I.harp(t, m, .4, .17, side(i)); if (i % 2 === 0) I.lute(t, m - 24, .3, .18, near); if (i % 4 === 0) I.timpani(t, .8, .2, near); }); for (let i = 0; i < 5; i++) { I.bells(T.weave + i * .22, [74, 78, 81, 86, 90][i], .8, .17, side(i)); I.pulse(T.weave + i * .22, [62, 66, 69, 74, 78][i], .12, .09, near); } rise(T.knot - .8, .8, .14);
        boom(T.knot, 34, 1, 1.6); cry(T.knot, [50, 57, 62, 66, 69, 74, 78], 1, .13); ring(T.knot, [86, 90, 93, 98, 102], .17, .05); for (let i = 0; i < 9; i++) I.harp(T.knot + .3 + i * .07, 74 + [0, 4, 7, 12, 16, 19, 24, 28, 31][i], .4, .13, side(i)); whoosh(T.cast - .15, .5, 300, 6800, .5); rise(T.cast - .1, DUR.duo - T.cast + .1, .17);
      },
      duel() { // drums all the way, and one hole of silence before the explosion
        const beat = (t, i, v = .3) => { I.timpani(t, i % 4 ? .6 : 1, v, near); if (i % 2) I.snare(t, .8, v * .5, near); }, low = (t, m, d, v = .1) => { I.brass(t, m, d, v, near); I.strings(t, m + 12, d, v * .5, far); };
        boom(T.stand, 34, .9, 1.2); I.choir(T.stand, 50, .9, .1, far); I.choir(T.stand, 51, .9, .06, far); whoosh(0, 1.2, 300, 900, .25, L); boom(T.eyes, 40, .9, .7); for (const m of [45, 50, 53]) I.brass(T.eyes, m, .35, .12, L); whoosh(T.eyes - .05, .22, 700, 5200, .4, L); boom(T.eyes + .3, 48, .9, .7); for (const m of [50, 57, 62, 65]) I.brass(T.eyes + .3, m, .4, .12, Q); whoosh(T.eyes + .25, .22, 5200, 700, .4, Q);
        for (let i = 0; i < 7; i++) hiss(T.eyes + .62 + i * .06, T.eyes + .66 + i * .06, filt('bandpass', 2600 + R(i) * 3000, 2, env(T.eyes + .62 + i * .06, [[.002, .3], [.035, 0]], side(i)))); cut(T.eyes + .62, .3); rise(T.dash - .4, .4, .12);
        for (let i = 0; i < 9; i++) beat(T.dash + i * .1, i, .26); [62, 65, 69, 74, 77, 81, 86, 89, 93].forEach((m, i) => { I.pulse(T.dash + i * .1, m, .09, .13, side(i)); I.strings(T.dash + i * .1, m - 12, .1, .07, far); }); low(T.dash, 38, .4); low(T.dash + .45, 41, .4); for (let i = 0; i < 6; i++) whoosh(T.dash + .08 + i * .12, .3, 3400, 600, .22, side(i)); cut(T.dash + .52, .35);
        T.clash.forEach((t, i) => { cut(t, .5); boom(t, 62 - i * 4, 1, .4); hiss(t, t + .1, filt('highpass', 1800, .6, env(t, [[.002, .6], [.09, 0]], side(i)))); const m = [62, 65, 69, 70, 74, 77][i]; for (const k of [0, 3, 7]) I.brass(t, m - 12 + k, .18, .13, near); I.bells(t, m + 24, .5, .14, side(i)); I.timpani(t + .12, .7, .22, near); });
        boom(T.fall, 32, 1, 1); for (const [m, v] of [[44, .13], [45, .12], [51, .1], [56, .1]]) { I.choir(T.fall, m, .7, v, far); I.brass(T.fall, m, .6, v * .8, near); } { const t = T.fall + .2, o = osc('sawtooth', 1200, t, t + .5, env(t, [[.01, .16], [.4, .1], [.48, 0]], filt('lowpass', 2600, 2, near))); o.frequency.exponentialRampToValueAtTime(110, t + .46); } boom(T.fall + .5, 28, 1.2, 1); hiss(T.fall + .5, T.fall + 1, filt('lowpass', 700, .7, env(T.fall + .5, [[.004, .6], [.48, 0]], near)));
        for (const d of [.1, .42]) { boom(T.ghost + d, 46, .7, .3); boom(T.ghost + d + .12, 40, .5, .25); } [69, 74, 77, 81].forEach((m, i) => I.glass(T.ghost + .12 + i * .1, m, .5, .1, side(i))); rise(T.burn - .5, .5, .17);
        boom(T.burn, 34, 1.1, 1.5); cry(T.burn, [50, 57, 62, 66, 69, 74], .85, .14); { const t = T.burn, b = filt('lowpass', 1100, .6, env(t, [[.03, .55], [.8, .35], [1.1, 0]], near)); hiss(t, t + 1.12, b); } [74, 78, 81, 86, 85, 86, 90, 93].forEach((m, i) => { I.brass(T.burn + .1 + i * .1, m - 12, .12, .12, near); I.bells(T.burn + .1 + i * .1, m, .4, .11, side(i)); beat(T.burn + .1 + i * .1, i, .24); });
        low(T.charge, 38, .8, .13); low(T.charge, 45, .8, .1); for (let i = 0; i < 6; i++) { I.bells(T.charge + .1 + i * .1, 74 + i * 3, .4, .13, L); boom(T.charge + .1 + i * .1, 50 + i * 5, .4, .2); } for (let i = 0; i < 9; i++) beat(T.charge + i * .1, i, .2 + i * .02); rise(T.charge + .1, T.meet - T.charge - .1, .18);
        boom(T.meet, 30, 1.2, 1.2); cry(T.meet, [50, 53, 57, 62, 65, 69], T.still - T.meet - .15, .13); { const t = T.meet, d = T.still - t; for (const [f0, f1, o] of [[70, 190, L], [105, 285, Q]]) { const s = osc('sawtooth', f0, t, t + d, env(t, [[.02, .16], [d - .02, .24], [d, 0]], filt('lowpass', 1500, 2, o))); s.frequency.exponentialRampToValueAtTime(f1, t + d); } hiss(t, t + d, filt('bandpass', 1500, .5, env(t, [[.02, .3], [d - .02, .5], [d, 0]], near))); for (let i = 0; i < 9; i++) beat(t + i * d / 9, i, .3); } // cut off in one moment
        I.bells(T.still + .02, 105, .3, .08, far); boom(T.boom, 24, 1.5, 2); boom(T.boom + .06, 38, 1.2, 1.6); thunder(T.boom, .9, 1.7); { const t = T.boom, b = filt('lowpass', 1800, .5, env(t, [[.006, 1], [.3, .55], [1.6, 0]], near)); hiss(t, t + 1.62, b); b.frequency.setValueAtTime(3000, t); b.frequency.exponentialRampToValueAtTime(160, t + 1.6); }
        cry(T.boom + .02, [38, 50, 57, 62, 66, 69], .9, .13); rise(T.seen + .1, T.colour - T.seen - .1, .13); boom(T.colour, 36, 1.1, 1.4); cry(T.colour, [50, 57, 62, 66, 69, 74, 78, 81], .8, .14); ring(T.colour, [86, 90, 93, 98, 102], .18, .045); cut(T.colour, .3);
      },
    })[who](); if (['duo', 'duel'].includes(who)) { const b = await c.startRendering(); level([b.getChannelData(0), b.getChannelData(1)], .13); return b; } // an opening has no fanfare: the scene of the character goes on from there
    const six = who !== 'five', chord = six ? [38, 50, 57, 62, 66, 69, 74] : [50, 57, 62, 66, 69]; boom(show, 38, 1, 1.9); hiss(show, show + 2.4, filt('highpass', 5200, .5, env(show, [[.006, .3], [.35, .11], [2.3, 0]], far))); for (const m of chord) I.brass(show + .02, m, 1.6, .1, near); for (const m of [62, 66, 69, 74]) I.choir(show, m, six ? 2.6 : 2, .12, far);
    [74, 78, 81, 86, 90, 93, 98].forEach((m, i) => I.bells(show + .08 + i * .065, m, 1, .15, side(i))); for (let i = 0; i < (six ? 26 : 16); i++) I.bells(show + .7 + i * .1 + R(i) * .05, [98, 93, 90, 86, 102, 97, 105, 81][(R(i, 1) * 80 + i * 3) % 8 | 0], .5, .07 * (1 - i / 28), side(i));
    const b = await c.startRendering(); level([b.getChannelData(0), b.getChannelData(1)], .13); return b;
  }

  // ---------- the sounds of Fates will, in step with fates.js: threads that tighten, a star that falls, one chime for every star of the piece ----------
  async function renderFate(best) { // best: the most stars among the pieces, 1 to 11 (EX 1 to 5)
    const F = root.Fates, T = F.T, show = F.showAt(best), c = new Offline(2, (F.endAt(best) + 3) * RATE, RATE), S = studio(c), { I, env, osc, filt, hiss } = S, near = S.pan(0, .3), far = S.pan(0, .9), L = S.pan(-.5, .6), Q = S.pan(.5, .6), side = i => i % 2 ? L : Q;
    const whoosh = (t, d, f0, f1, v, out = near) => { const b = filt('bandpass', f0, 1.4, env(t, [[d * .7, v], [d, 0]], out)); b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); hiss(t, t + d + .02, b); };
    const boom = (t, f, v, d = 1.2) => { const o = osc('sine', f, t, t + d, env(t, [[.008, v], [d * .3, v * .45], [d, 0]], near)); o.frequency.setValueAtTime(f * 3, t); o.frequency.exponentialRampToValueAtTime(f, t + .12); hiss(t, t + .3, filt('lowpass', 500, .7, env(t, [[.004, v * .7], [.28, 0]], near))); };
    whoosh(0, T.ticket, 700, 2600, .2, Q); I.bells(T.ticket, 83, .8, .16, far); I.choir(.1, 57, 1.9, .08, far); I.choir(.1, 64, 1.9, .06, far);
    for (let i = 0; i < 7; i++) { const t = T.ticket + .05 + i * .07, o = osc('triangle', 300 + i * 60, t, t + .3, env(t, [[.004, .12], [.28, 0]], side(i))); o.frequency.exponentialRampToValueAtTime(700 + i * 120, t + .25); } // the threads fly up
    { const o = osc('sawtooth', 90, T.tie - .3, T.tie + .1, env(T.tie - .3, [[.3, .13], [.38, 0]], filt('lowpass', 900, 2, near))); o.frequency.exponentialRampToValueAtTime(260, T.tie); } boom(T.tie, 70, .5, .5); // they tighten
    { const o = osc('sine', 2200, T.tie, T.drop + .05, env(T.tie, [[.1, .12], [T.drop - T.tie, .1], [T.drop - T.tie + .04, 0]], far)); o.frequency.exponentialRampToValueAtTime(420, T.drop); } whoosh(T.tie, T.drop - T.tie, 4200, 600, .32); boom(T.drop, 52, .6, .8); // the fall
    for (let i = 0; i < best; i++) { const t = T.drop + i * T.step, m = [69, 72, 76, 79, 83, 88, 93, 95, 100, 105, 107][i]; I.bells(t + .01, m, .7, .2, near); I.bells(t + .01, m + 12, .5, .08, side(i)); I.pulse(t, m - 12, .1, .07 + i * .012, side(i + 1)); }
    if (F.showAt(best) > F.cutAt(best)) { // the scenes in front of the gear boxes, at the times of fate-cuts.js
      const c0 = F.cutAt(best), { TWO, THREE, FOUR, FIVE } = root.FateCuts, cry = (t, m, d, v) => { for (const x of m) { I.choir(t, x, d, v, far); I.brass(t, x - 12, d * .8, v * .7, near); } }, rise = (t, d, v) => { const o = osc('sawtooth', 70, t, t + d + .05, env(t, [[d * .9, v], [d, 0]], filt('lowpass', 1300, 2, near))); o.frequency.exponentialRampToValueAtTime(420, t + d); whoosh(t, d, 400, 5200, v * 1.6); };
      if (best < 9) { boom(c0, 48, .6, .8); whoosh(c0 + TWO.band - .1, .4, 900, 4800, .34, Q); cry(c0 + TWO.eyes, [57, 64, 69], .8, .1); for (const m of [88, 95, 100]) I.bells(c0 + TWO.eyes + .05, m, .9, .16, near); whoosh(c0 + TWO.away, .3, 4000, 700, .3, L); whoosh(c0 + TWO.cut, .24, 6500, 900, .5, L); whoosh(c0 + TWO.cut + .17, .24, 6500, 900, .5, Q); boom(c0 + TWO.cut + .1, 60, .6, .6); }
      else if (best === 10) { // the stars go out, the loom, three looks, and the hand
        const T = FOUR, at = k => c0 + T[k], glassy = (t, n) => { for (let i = 0; i < n; i++) { const s = t + R(i, 5) * .4; hiss(s, s + .07, filt('highpass', 3500 + R(i) * 4000, 3, env(s, [[.002, .35], [.06, 0]], side(i)))); I.bells(s, 96 + R(i, 2) * 14, .3, .07, side(i)); } };
        for (let i = 0; i < 16; i++) I.bells(c0 + .08 + i * .068, 100 - i * 2.5 | 0, .25, .09, side(i)); for (const t of [.45, T.last - .1]) { boom(c0 + t, 38, .9, .5); boom(c0 + t + .2, 34, .55, .4); } I.bells(at('last'), 93, 1, .14, far); hiss(at('burn'), at('loom'), filt('bandpass', 1500, .8, env(at('burn'), [[.4, .5], [.6, 0]], near))); rise(at('burn') - .1, .7, .13);
        boom(at('loom'), 34, 1, 1.5); cry(at('loom'), [49, 56, 61, 64], 1.2, .11); [61, 64, 68, 73, 76, 80, 85, 88].forEach((m, i) => { for (let j = 0; j < 2; j++) { const t = at('loom') + .1 + (i + j * 8) * .105; I.pulse(t, m - 12 + j * 3, .09, .09, side(i)); I.harp(t, m + j * 3, .3, .15, side(i + 1)); } }); for (let i = 0; i < 6; i++) whoosh(at('loom') + .1 + i * .28, .26, 3600, 700, .22 + i * .03, side(i)); rise(at('eyes') - .8, .8, .15);
        [.16, .4, .68].forEach((t, i) => { boom(at('eyes') + t, 52 - i * 6, .8, .5); whoosh(at('eyes') + t - .16, .2, 900, 6000, .3, side(i)); cry(at('eyes') + t, [[57, 61, 64], [59, 62, 66], [61, 64, 68, 73]][i], .5, .11); I.bells(at('eyes') + t + .04, [88, 93, 100][i], .9, .15, side(i)); }); whoosh(at('eyes') + 1, .28, 5200, 600, .35);
        boom(at('sky'), 36, .9, 1.6); cry(at('sky'), [45, 52, 57, 61, 64, 69], 1.5, .12); for (let i = 0; i < 20; i++) I.bells(at('sky') + .15 + i * .05, [69, 73, 76, 81, 85, 88][i % 6] + (i / 6 | 0) * 4, .5, .1, side(i)); rise(at('grip'), T.crush - T.grip, .18); { const t = at('grip'), d = T.crush - T.grip, o = osc('sawtooth', 48, t, t + d, env(t, [[d * .9, .2], [d, 0]], filt('lowpass', 500, 3, near))); o.frequency.linearRampToValueAtTime(96, t + d); }
        boom(at('crush'), 30, 1.1, 1.6); boom(at('crush') + .16, 44, .8, .8); cry(at('crush'), [44, 56, 61, 64, 68, 73, 76], .9, .13); glassy(at('crush'), 22); whoosh(at('crush') + .1, .6, 400, 7000, .4);
      } else if (best === 11) { // silence, three boxes that break, the galaxy, two halves, all wings, silence again, and the first light
        const T = FIVE, at = k => c0 + T[k], glassy = (t, n) => { for (let i = 0; i < n; i++) { const s = t + R(i, 5) * .35; hiss(s, s + .07, filt('highpass', 3500 + R(i) * 4000, 3, env(s, [[.002, .35], [.06, 0]], side(i)))); I.bells(s, 96 + R(i, 2) * 14, .3, .07, side(i)); } };
        for (const t of [.45, .66, .82]) hiss(c0 + t, c0 + t + .09, filt('bandpass', 1900, .6, env(c0 + t, [[.003, .4], [.08, 0]], near))); { const o = osc('sawtooth', 220, c0, at('off') + .3, env(c0, [[.3, .07], [T.off, .09], [T.off + .28, 0]], filt('lowpass', 1400, 1, near))); o.frequency.setValueAtTime(220, at('off')); o.frequency.exponentialRampToValueAtTime(30, at('off') + .28); } boom(at('off') + .02, 60, .5, .3);
        [['blue', 'violet', 0], ['violet', 'red', 3], ['red', 'swirl', 7]].forEach(([a, b, up], i) => { whoosh(at(a) - .1, .4, 500, 4200, .3, side(i)); boom(at(a) + .25, 46 - i * 4, .8, .7); cry(at(a) + .2, [50, 57, 62, 66].map(m => m + up), T[b] - T[a] - .4, .1); [62, 66, 69, 74].forEach((m, j) => I.bells(at(a) + .28 + j * .07, m + up + 12, .6, .14, side(j))); rise(at(b) - .6, .4, .1); boom(at(b) - .2, 40 - i * 4, 1, .8); glassy(at(b) - .2, 14 + i * 4); });
        boom(at('swirl'), 32, .8, 1.8); [50, 57, 62, 69].forEach(m => I.choir(at('swirl'), m, 2.2, .12, far)); for (let i = 0; i < 34; i++) I.harp(at('swirl') + .15 + (1 - (1 - i / 34) ** 1.6) * 1.0 + i * .032, [62, 66, 69, 73, 74, 78, 81, 85, 86, 90][i % 10] + (i / 17 | 0) * 12, .4, .13, side(i)); rise(at('face') - 1, 1, .15);
        I.choir(at('face'), 62, 1.1, .1, far); I.choir(at('face'), 63, 1.1, .05, far); boom(at('left'), 46, .8, .7); cry(at('left'), [57, 62, 66], .5, .11); for (const m of [90, 97]) I.bells(at('left') + .04, m, 1, .16, L); boom(at('right'), 34, 1, .9); cry(at('right'), [44, 51, 56, 59], .7, .12); for (const m of [87, 92]) I.bells(at('right') + .04, m, 1, .16, Q); rise(at('wings') - .55, .55, .13);
        boom(at('wings'), 30, 1.1, 1.9); cry(at('wings'), [38, 50, 57, 62, 66, 69, 74], 1.5, .14); [74, 78, 81, 86, 85, 81, 86, 90].forEach((m, i) => { I.brass(at('wings') + .3 + i * .16, m - 12, .2, .09, near); I.bells(at('wings') + .3 + i * .16, m, .5, .13, side(i)); }); for (let i = 0; i < 18; i++) { const t = at('wings') + 1 + i * .02, o = osc('triangle', 320 + i * 45, t, t + .3, env(t, [[.004, .09], [.28, 0]], side(i))); o.frequency.exponentialRampToValueAtTime(800 + i * 70, t + .25); }
        boom(at('pull'), 60, .8, .5); rise(at('pull'), T.gone - T.pull, .16); whoosh(at('gone') - .05, .36, 7000, 200, .5); I.bells(at('gone') + .5, 105, .8, .1, far); rise(at('bang') - .35, .33, .06); // and nothing else
        boom(at('bang'), 26, 1.3, 2); boom(at('bang') + .08, 40, 1, 1.4); cry(at('bang'), [38, 45, 50, 57, 62, 66, 69, 74, 78], 1.7, .14); hiss(at('bang'), at('bang') + 1.6, filt('highpass', 3000, .5, env(at('bang'), [[.006, .5], [.5, .2], [1.5, 0]], far))); for (let i = 0; i < 28; i++) I.bells(at('bang') + .06 + i * .045, [74, 78, 81, 86, 90, 93, 98][i % 7] + (i / 14 | 0) * 5, .7, .12, side(i));
      } else {
        for (const t of [.35, .95]) { boom(c0 + t, 40, .8, .5); boom(c0 + t + .2, 36, .5, .4); } rise(c0 + .7, .7, .1); for (const m of [81, 88]) I.bells(c0 + 1.1, m, 1.2, .14, far);
        boom(c0 + THREE.face, 44, .5, .9); cry(c0 + THREE.eyes, [57, 61, 64, 69], 1.1, .11); for (let i = 0; i < 8; i++) I.bells(c0 + THREE.eyes + i * .05, [76, 81, 85, 88, 93, 97, 100, 105][i], 1, .13, side(i));
        rise(c0 + THREE.eyes + .4, THREE.sky - THREE.eyes - .4, .1); boom(c0 + THREE.sky, 38, .9, 1.4); cry(c0 + THREE.sky, [50, 57, 62, 66, 69], 1.5, .12); for (let i = 0; i < 16; i++) { const t = c0 + THREE.sky + .35 + i * .035, o = osc('triangle', 320 + i * 45, t, t + .3, env(t, [[.004, .1], [.28, 0]], side(i))); o.frequency.exponentialRampToValueAtTime(800 + i * 70, t + .25); }
        boom(c0 + THREE.pull, 62, .8, .6); whoosh(c0 + THREE.pull, .6, 5200, 500, .4); cry(c0 + THREE.fall, [52, 59, 64, 68, 71], 1, .12); { const t = c0 + THREE.fall, d = THREE.crack - THREE.fall, o = osc('sine', 2600, t, t + d + .05, env(t, [[.1, .1], [d, .2], [d + .04, 0]], near)); o.frequency.exponentialRampToValueAtTime(260, t + d); } rise(c0 + THREE.fall, THREE.crack - THREE.fall, .14);
        boom(c0 + THREE.crack, 46, 1, .9); for (let i = 0; i < 16; i++) { const t = c0 + THREE.crack + R(i, 5) * .4; hiss(t, t + .07, filt('highpass', 3500 + R(i) * 4000, 3, env(t, [[.002, .35], [.06, 0]], side(i)))); I.bells(t, 96 + R(i, 2) * 14, .3, .07, side(i)); }
      }
    }
    boom(show, best > 4 ? 42 : 58, .5 + best * .08, best > 4 ? 1.7 : .9); hiss(show, show + 1.6, filt('highpass', 5200, .5, env(show, [[.006, .12 + best * .03], [.3, .07], [1.5, 0]], far))); for (const m of best > 5 ? [45, 57, 64, 69, 73, 76] : best > 4 ? [45, 57, 64, 69] : [57, 64]) I.brass(show + .02, m, .7 + best * .15, .05 + best * .011, near);
    if (best > 6) for (let i = 0; i < 14 + (best - 7) * 7; i++) I.bells(show + .3 + i * .07, 81 + [0, 4, 7, 12, 16, 19, 24][i % 7], .8, .1, side(i)); // EX: a run of bells on top
    if (best > 4) for (const m of [69, 73, 76, 81]) I.choir(show, m, 1.8, .1, far); for (let i = 0; i < 3 + best * 3; i++) I.bells(show + .15 + i * .08, [81, 85, 88, 93, 97, 100][(R(i) * 60 + i) % 6 | 0], .5, .08 * (1 - i / (5 + best * 3)), side(i));
    const b = await c.startRendering(); level([b.getChannelData(0), b.getChannelData(1)], .12); return b;
  }

  // ---------- voices in dialogue ----------
  // one very short sound per few letters while somebody talks: [pitch as a midi note, waveform, brightness, how much the pitch jumps]
  const VOICES = {
    blaze: [64, 'square', 4, 1], // Alta with a second heartbeat
    dragon: [49, 'square', 4, 2], alice: [77, 'sine', 6, 5], domino: [61, 'square', 3, 0], harlo: [72, 'sawtooth', 5, 7], grin: [63, 'sine', 7, 7], barnaby: [48, 'sawtooth', 5, 5], marion: [70, 'square', 5, 0], theo: [58, 'triangle', 6, 6], mabel: [79, 'triangle', 5, 2], jack: [51, 'square', 3, 1], joyeater: [36, 'sawtooth', 2, 1], joytrue: [34, 'sawtooth', 2, 3], maxiwyrm: [37, 'triangle', 3, 1],
    alta: [64, 'triangle', 5, 1], liliana: [76, 'square', 5, 5], folio: [66, 'square', 3, 3], fein: [57, 'sawtooth', 6, 4], liora: [81, 'triangle', 6, 4], vanessa: [62, 'sawtooth', 3, 2], callem: [45, 'triangle', 6, 1], acyr: [67, 'triangle', 4, 1],
    staffless: [73, 'triangle', 3, 1], choir: [76, 'sine', 7, 5], melody: [66, 'square', 5, 3], dawn: [62, 'triangle', 6, 3], bram: [42, 'sawtooth', 3, 2], // the new forms, and the vice captain
    valeska: [63, 'sawtooth', 5, 3], casimir: [40, 'triangle', 3, 0], elowen: [72, 'triangle', 4, 1], cipher: [76, 'square', 8, 6],
    hagen: [40, 'sawtooth', 4, 1], brannoc: [39, 'square', 3, 1], octavia: [64, 'sine', 4, 3], isaura: [66, 'sawtooth', 4, 4], lucien: [68, 'triangle', 7, 2], florian: [67, 'sine', 6, 6], wren: [80, 'square', 6, 6], pim: [83, 'triangle', 5, 5], // the Tinkerers
    echo: [64, 'sine', 6, 2], feinghost: [57, 'triangle', 7, 4], feinPast: [57, 'sawtooth', 4, 6], // Alta with 800 years behind her, and Fein, who has several kinds of being late
    haru: [82, 'sine', 5, 2], queri: [69, 'sawtooth', 6, 6], rin: [65, 'sawtooth', 4, 0], steph: [46, 'square', 3, 2], harumom: [70, 'sine', 4, 2], queenHearts: [66, 'triangle', 7, 1], kingSpades: [44, 'square', 3, 0], queenDiamonds: [74, 'sawtooth', 6, 5], kingClubs: [47, 'triangle', 5, 6], ace: [60, 'square', 6, 7], ranu: [43, 'triangle', 7, 1], casimirBoy: [79, 'triangle', 4, 4], spectra: [68, 'sine', 3, 0], // act 5
    rochen: [75, 'triangle', 5, 2], marlin: [65, 'square', 5, 0], karkin: [47, 'square', 3, 2], volita: [69, 'sawtooth', 4, 2], murena: [58, 'sine', 5, 1], fugu: [79, 'triangle', 6, 7], mantar: [41, 'sine', 6, 1], // the people of Aquaria
    tifeng: [55, 'sine', 6, 0], giri: [74, 'sawtooth', 5, 5], fubuki: [59, 'sine', 5, 1], hikaru: [64, 'sawtooth', 6, 4], yoru: [52, 'sine', 8, 0], raiden: [54, 'triangle', 6, 0], pandrake: [40, 'square', 2, 4], // the Wu Xing and their shogun
    santa: [62, 'sawtooth', 4, 3], cocoa: [83, 'triangle', 6, 6], krampus: [49, 'sine', 8, 1], krampusWill: [49, 'sine', 8, 1], snowman: [72, 'triangle', 3, 3], nutcracker: [50, 'square', 7, 0], giftmimic: [58, 'sawtooth', 3, 6], wildtree: [38, 'triangle', 2, 3], krampling: [79, 'sawtooth', 5, 7], icewraith: [74, 'sine', 7, 1], yeti: [35, 'sawtooth', 2, 2], oldKrampus: [33, 'square', 2, 2], // the event
    chronos: [46, 'triangle', 5, 0], timekeeper: [46, 'sine', 8, 0], // the clock knight never raises his voice
    lucia: [71, 'square', 4, 3], felis: [54, 'square', 3, 2], tinkerly: [73, 'square', 6, 4], fix: [59, 'square', 6, 3], elsyn: [69, 'sine', 6, 1], lao: [49, 'square', 4, 2], voditta: [60, 'sine', 6, 2], vartyes: [52, 'sawtooth', 4, 6], kallista: [68, 'sine', 5, 1], orphion: [70, 'triangle', 5, 5], hestione: [58, 'triangle', 4, 2], pyrrhos: [55, 'sawtooth', 7, 4], nikandra: [74, 'square', 7, 4], athenais: [65, 'square', 4, 1], sibylla: [78, 'sine', 5, 3], kharon: [43, 'sine', 4, 0], seer: [56, 'square', 5, 5], will: [50, 'sine', 7, 0], cyclops: [41, 'square', 2, 2], minotaur: [42, 'sawtooth', 2, 1], talos: [38, 'sawtooth', 3, 0], 'small child': [84, 'triangle', 5, 5],
  };
  const voiceOf = key => { const k = (key || '').replace(/^@/, '').replace(/,.*/, '').replace(/^[vx]_/, '').replace(/^[A-Z]/, c => c.toLowerCase()).replace(/Boss$/, ''); if (VOICES[k]) return VOICES[k]; let h = 7; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % 9973; return [45 + h % 20, ['square', 'triangle', 'sawtooth'][h % 3], 4, 2]; }; // everybody else gets a voice from their name

  // ---------- playing ----------
  let ctx = null, bus, fxBus, want = null, now = null, quiet = false, vol = { music: .6, sounds: .8 }, sightJobs = {}, sighting = null, ticket = 0;
  const kept = new Map(); // rendered tracks, the latest last
  const job = key => { let p = kept.get(key); if (p) kept.delete(key); else p = render(key).catch(() => null); kept.set(key, p); if (kept.size > 4) kept.delete(kept.keys().next().value); return p; };
  const glide = (g, v, s) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, s / 3); };
  const loud = v => v * v; // the ear hears a square as an even slider
  function wake() { // browsers only allow sound after a click or a key
    if (ctx || !Offline) { if (ctx?.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); return; }
    try { ctx = new (root.AudioContext || root.webkitAudioContext)(); } catch { return; }
    bus = ctx.createGain(); bus.gain.value = loud(vol.music); bus.connect(ctx.destination); fxBus = ctx.createGain(); fxBus.gain.value = loud(vol.sounds); fxBus.connect(ctx.destination); change();
  }
  async function change() { // crossfades to the wanted track
    if (!ctx || (now?.key || null) === want) return; const my = ++ticket, old = now; now = want ? { key: want } : null; const mine = now;
    const stop = () => { if (old?.gain) { glide(old.gain, 0, 1.1); old.src.stop(ctx.currentTime + 2.5); old.gain = null; } };
    if (!want) return stop(); const b = vol.music ? await job(want) : null; stop(); if (my !== ticket) return; if (!b) { if (!vol.music) now = null; return; }
    const src = ctx.createBufferSource(), gain = ctx.createGain(); src.buffer = b; src.loop = true; gain.gain.value = 0; src.connect(gain).connect(bus); src.start(ctx.currentTime + .15); Object.assign(mine, { src, gain }); glide(gain, 1, 1.2);
  }
  const duck = on => { if (ctx && quiet !== on) { quiet = on; glide(bus, loud(vol.music) * (on ? .16 : 1), on ? .5 : 1.6); } };
  const Sound = {
    TRACKS, score, render, renderSight, renderCut, renderFate, wake, duck,
    get playing() { return now?.src ? now.key : null; },
    play(key) { if (key === want) return; want = key; change(); },
    volume(v) { const was = vol.music; vol = { ...vol, ...v }; if (!ctx) return; glide(bus, loud(vol.music) * (quiet ? .16 : 1), .15); glide(fxBus, loud(vol.sounds), .15); if (!was && vol.music && !now?.src) { now = null; change(); } },
    prepare(look, gem = false) { return sightJobs[look + gem] ||= (look === 'cut' ? renderCut(gem) : look === 'fate' ? renderFate(gem) : renderSight(look, gem)).catch(() => null); }, // before the first sight, so that it starts in time
    async sight(since, look, gem) { // since(): the second of the animation that is on the screen
      if (!ctx) return; Sound.hush(); const my = sighting = {}; const b = await Sound.prepare(look, gem); if (!b || sighting !== my) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(), at = Math.max(0, since()); if (at > b.duration) return; s.buffer = b; g.gain.value = at ? 0 : 1; s.connect(g).connect(fxBus); s.start(0, at); if (at) glide(g, 1, .03); Object.assign(my, { s, g });
    },
    voiceOf,
    chime(n) { // a gate of time opens: a bell, higher with every gate
      if (!ctx || ctx.state !== 'running' || !vol.sounds) return; const t = ctx.currentTime;
      [0, 7, 12, 16, 19].slice(0, n + 1).forEach((step, i) => [[1, .22], [2.76, .09], [5.4, .04]].forEach(([k, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(), at = t + i * .13; o.frequency.value = hz(62 + step) * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .008); g.gain.exponentialRampToValueAtTime(.0005, at + 2.2 / k); o.connect(g).connect(fxBus); o.start(at); o.stop(at + 2.3); }));
    },
    talk(key, i = 0) { // one blip of a voice; i is the place in the line, so that a line always sounds the same
      if (!ctx || ctx.state !== 'running' || !vol.sounds) return; const [m, wave, bright, jump] = voiceOf(key), t = ctx.currentTime, f = hz(m + Math.round((R(i + m) - .5) * 2 * jump)), o = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(), v = { sine: .34, triangle: .34, square: .13, sawtooth: .17 }[wave] * (m < 56 ? 1.35 : 1);
      o.type = wave; o.frequency.setValueAtTime(f * 1.06, t); o.frequency.exponentialRampToValueAtTime(f, t + .02); b.type = 'lowpass'; b.frequency.value = f * bright; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.setValueAtTime(v, t + .026); g.gain.linearRampToValueAtTime(0, t + .05); o.connect(b).connect(g).connect(fxBus); o.start(t); o.stop(t + .06);
    },
    hush() { if (sighting?.s) { glide(sighting.g, 0, .12); sighting.s.stop(ctx.currentTime + .4); } sighting = null; },
  };
  root.Sound = Sound;
  if (root.document) { for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, wake, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); }); }
})(globalThis);
