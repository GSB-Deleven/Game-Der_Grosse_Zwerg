// MISSION «Der Troll mit Zahnweh» (Kapitel 6)
// Troll Gromm sitzt bei der Brücke und jammert. Er wünscht sich der Reihe nach Honig (Bienenkorb ε)
// und warmen Tee (Lagerfeuer mit Kessel ζ). Danach ist er gesund und froh (zustand 'froh').
// Lotti traut sich nicht über die Brücke: Mut machen durch Reden.
export default {
  name: 'Die Trollbrücke',
  musik: 'reise',
  leben: { falter: 5, voegel: true, wolken: true },
  karte: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'M..<.....,....T.......<.....,..M',
    'M....*.........:.......l.......M',
    'M....ε...<.....:...............M',
    'M..............:......,....<...M',
    'M..,...ε.......:...............M',
    'M...<..........:.....*.........M',
    '~~~~~~~~~~~~~~===~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~===~~~~~~~~~~~~~~~',
    'M..............:...............M',
    'M...<....,.....:...g.....<.....M',
    'M..............:.........,.....M',
    'M...*..........:...............M',
    'M.......ζ......:.......,..d....M',
    'M..,...........@...............M',
    'M....<....T..........*......<..M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
  ],
  ausgaenge: {},
  figuren: {
    g: {
      name: 'Troll Gromm',
      aussehen: 'troll',
      zustand: 'weh',
      stimme: { hoehe: 0.45, tempo: 0.85 },
      wuensche: [
        { wunsch: 'honig', sagt: 'Auuu, mein Zahn! Meine Oma sagt, Honig hilft gegen Zahnweh. Die Bienenkörbe sind über der Brücke.', danke: 'Mmmh, Honig! Das tut schon ein bisschen gut.' },
        { wunsch: 'tee', sagt: 'Und jetzt noch einen warmen Tee, bitte. Dort beim Feuer kocht einer.', danke: 'Ahhh, warmer Tee! Der Zahn tut gar nicht mehr weh!' },
      ],
      danach: 'Ich bin Gromm, und ich bin jetzt dein Freund!',
    },
    l: {
      name: 'Lotti',
      aussehen: 'lotti',
      stimme: { hoehe: 1.8, tempo: 1.05 },
      wunsch: 'mut',
      neckt: 'Oh, ein Riese!',
      sagt: 'Ich traue mich nicht über die Brücke. Da drüben brummt ein Troll!',
      danke: 'Der Troll hat nur Zahnweh? Der Arme! Dann habe ich keine Angst mehr.',
      danach: 'Trolle sind ja gar nicht böse. Nur ein bisschen gross. So wie du!',
    },
    d: {
      name: 'Füürio',
      aussehen: 'drache',
      zustand: 'froh',
      stimme: { hoehe: 0.5 },
      saetze: [
        'Der Troll hat Zahnweh. Das kenne ich, als ich ein kleiner Drache war, hatte ich das auch.',
        'Honig und warmer Tee, das hilft immer!',
      ],
    },
  },
  ereignisse: {
    beimBetreten: [
      { sage: ['g', 'Auuuuu! Oh, mein Zahn!'] },
      { sage: ['held', 'Wer jammert denn da so? Ein Troll! Er hält sich die Backe.'] },
      { sage: ['d', 'Der hat bestimmt Zahnweh. Komm, wir helfen ihm!'] },
    ],
    wennFertig: [
      { zustand: ['g', 'froh'] },
      { ton: 'zauber' },
      { jubel: ['g', 'l', 'd'] },
      { sage: ['g', 'Danke, Grosser Zwerg! Ich habe Heu und weiche Felle. Daraus mache ich Füürio ein Nest!'] },
      { sage: ['d', 'Ein Nest für mich? Juhu!'] },
      { splash: { titel: 'Ein neuer Freund!', text: 'Troll Gromm hat kein Zahnweh mehr.', bild: 'fig_troll_froh_jubeln', farbe: 0x3f8a44 } },
      { missionFertig: 'troll' },
    ],
  },
};
