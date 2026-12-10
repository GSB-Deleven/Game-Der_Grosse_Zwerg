// MISSION «Das Glockenspiel» (Kapitel 6)
// Meister Bimbam hat das Lied für die Königin vergessen. Er spielt es auf den vier Glocken vor
// (б rot, в gelb, г blau, д grün), der Grosse Zwerg spielt es nach (Wunsch 'melodie', siehe NEUES-LEVEL.md).
// Zwei Lieder: zuerst drei Töne, dann vier. Falsch ist nicht schlimm: Bimbam spielt nochmals vor, und der Pfeil hilft.
// Sängerin Trulla hat einen trockenen Hals (Wasser vom Brunnen), Tanzkind Mia will eine gelbe Blume fürs Haar
// (selber suchen bei den Blumenbeeten).
export default {
  name: 'Die Glockenwiese',
  musik: 'fest',
  leben: { falter: 8, voegel: true, wolken: true },
  karte: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T..<.....,.......,......<....T',
    'T....,..........T.........,..T',
    'T..*.....................*...T',
    'T.......,....,.......,.......T',
    'T..........б.в.г.д...........T',
    'T....<.......................T',
    'T,...........нb.......,......T',
    'T..........,.........,..B....T',
    'T...t...:::::::::::::........T',
    'T.......:.....,..............T',
    'T..<....:...........k....<...T',
    'T.......:....ÄËÏ.............T',
    'T..,....:........,......d....T',
    'T.......@...........,........T',
    'T....<......*..........,...<.T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  ausgaenge: {},
  figuren: {
    b: {
      name: 'Meister Bimbam',
      aussehen: 'bimbam',
      stimme: { hoehe: 0.8, tempo: 0.95 },
      wuensche: [
        {
          wunsch: 'melodie',
          melodie: [0, 1, 2],
          sagt: 'Oje, oje! Ich habe das Lied für die Königin vergessen. Ich spiele dir den Anfang vor. Spielst du ihn auf den Glocken nach?',
          nochmal: 'Fast! Hör nochmal gut zu.',
          danke: 'Bim, bam, bum! Genau so geht der Anfang!',
        },
        {
          wunsch: 'melodie',
          melodie: [2, 1, 0, 3],
          sagt: 'Jetzt kommt der zweite Teil. Der ist ein bisschen länger. Hör gut zu!',
          nochmal: 'Nicht ganz. Ich spiele es dir nochmals vor.',
          danke: 'Jaaa! Jetzt weiss ich das ganze Lied wieder. Du bist ein echter Musikant!',
        },
      ],
      danach: 'Heute Abend spielen wir das Lied für die Königin. Kommst du auch?',
    },
    t: {
      name: 'Sängerin Trulla',
      aussehen: 'trulla',
      stimme: { hoehe: 1.5 },
      wunsch: 'wasser',
      sagt: 'Lalalaaa … krächz! Mein Hals ist ganz trocken. Bringst du mir Wasser vom Brunnen?',
      danke: 'Laaa-laaa-laaa! Jetzt kann ich wieder singen wie ein Vögelchen!',
      danach: 'Singst du mit? Lalala!',
    },
    k: {
      name: 'Tanzkind Mia',
      aussehen: 'tanzkind',
      stimme: { hoehe: 1.9, tempo: 1.05 },
      wunsch: 'blume_gelb',
      selberSuchen: true,
      bild: 'blume_gelb',
      falsch: 'Die ist schön, aber ich wünsche mir eine gelbe! Gelb wie die Sonne.',
      sagt: 'Ich tanze beim Konzert! Bringst du mir eine gelbe Blume für meine Haare?',
      danke: 'Eine gelbe Blume! Jetzt bin ich bereit zum Tanzen!',
      danach: 'Schau mal, ich kann mich drehen! Hihi!',
    },
    d: {
      name: 'Füürio',
      aussehen: 'drache',
      zustand: 'froh',
      stimme: { hoehe: 0.5 },
      saetze: [
        'Ich liebe Musik! Wenn ich singe, kommt manchmal ein bisschen Rauch heraus.',
        'Hör gut zu, welche Glocke zuerst klingt. Rot, gelb, blau oder grün?',
      ],
    },
  },
  ereignisse: {
    beimBetreten: [
      { sage: ['b', 'Oje, oje, oje!'] },
      { sage: ['held', 'Was ist denn los, Meister Bimbam?'] },
      { sage: ['d', 'Er sieht ganz traurig aus. Komm, wir fragen ihn!'] },
    ],
    wennFertig: [
      { musik: 'fest' },
      { jubel: ['b', 't', 'k', 'd'] },
      { sage: ['b', 'Bim, bam, bim, bam! Das ganze Lied, und alle singen mit!'] },
      { sage: ['t', 'Laaa-laaa! Füürio, du singst ja auch!'] },
      { sage: ['d', 'Lalala … ich habe auch ein Geschenk bekommen! Ein Halstuch!'] },
      { splash: { titel: 'Das Konzert!', text: 'Ihr habt das Lied für die Königin gerettet.', bild: 'noten', farbe: 0x6e4a9a } },
      { missionFertig: 'glocken' },
    ],
  },
};
