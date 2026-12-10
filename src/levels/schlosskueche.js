// MISSION «Kuchen für die Königin» (Kapitel 6)
// Hofkoch Gustav braucht der Reihe nach Mehl (δ), Eier (ο) und Beeren (D). Hofdame Ilse schmückt den Tisch
// mit Blumen in drei Farben (selber suchen, wie bei der Gärtnerin im Burghof).
// Am Ende steht auf dem Festtisch (Π) der grösste Kuchen der Welt (Ψ), und die Königin kommt.
export default {
  name: 'Der Schlossgarten',
  musik: 'schloss',
  leben: { falter: 7, voegel: true, wolken: true },
  karte: [
    'WWWWGWWWWGWWWWWWWWWWWWWGWWWWGWWW',
    'W..Z....L.....:::.....L.....Z..W',
    'W.............:::..............W',
    'W..δ....,.....:::.......Ä..Ë..ÏW',
    'W.............:::..............W',
    'W.....k.......:::....h.........W',
    'W..ο.......Π+.:::..............W',
    'W.......,.....:::.....,....,...W',
    'W..:::::::::::::::::::::::::...W',
    'W..:..........:::.........:....W',
    'W..:..D.......:::....,....:..w.W',
    'W..:....Z.....:::.........:....W',
    'W..:..........:::....d....:..Z.W',
    'W..:::::::::::::::::::::::::...W',
    'W.....,.......:@:..............W',
    'W..Z.....L....:::.....L.....Z..W',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  ],
  ausgaenge: {},
  figuren: {
    k: {
      name: 'Hofkoch Gustav',
      aussehen: 'hofkoch',
      stimme: { hoehe: 0.85 },
      wuensche: [
        { wunsch: 'mehl', sagt: 'Die Königin hat Geburtstag! Ich backe den grössten Kuchen der Welt. Zuerst brauche ich Mehl!', danke: 'Mehl! Wunderbar. Ich rühre schon.' },
        { wunsch: 'ei', sagt: 'Jetzt brauche ich Eier. Der Eierkorb steht gleich dort.', danke: 'Ganz geblieben! Du trägst sehr vorsichtig.' },
        { wunsch: 'beeren', sagt: 'Und zum Schluss Beeren, ganz viele, für obendrauf!', danke: 'Jetzt ab in den Ofen! Das wird ein Kuchen!' },
      ],
      danach: 'Psst, der Kuchen ist eine Überraschung!',
    },
    h: {
      name: 'Hofdame Ilse',
      aussehen: 'hofdame',
      stimme: { hoehe: 1.2 },
      wuensche: [
        { wunsch: 'blume_gelb', selberSuchen: true, sagt: 'Ich schmücke den Festtisch. Bringst du mir eine GELBE Blume? Gelb wie die Sonne!', falsch: 'Schön, aber ich brauche eine GELBE. Gelb wie die Sonne!', danke: 'Gelb wie die Sonne! Danke!' },
        { wunsch: 'blume_blau', selberSuchen: true, sagt: 'Jetzt eine BLAUE Blume. Blau wie der Himmel!', falsch: 'Hihi, das ist nicht blau. Blau wie der Himmel!', danke: 'Blau wie der Himmel! Herrlich!' },
        { wunsch: 'blume_rot', selberSuchen: true, sagt: 'Und eine ROTE Blume, rot wie eine Erdbeere!', falsch: 'Fast! Ich brauche eine ROTE. Rot wie eine Erdbeere!', danke: 'Der Tisch ist wunderschön! Die Königin wird staunen.' },
      ],
      danach: 'Pssst! Gleich kommt die Königin!',
    },
    w: {
      name: 'Wache Ulf',
      aussehen: 'wache',
      stimme: { hoehe: 0.9 },
      saetze: [
        'Heute hat die Königin Geburtstag. Ich bewache die Überraschung!',
        'Ich hätte so gern ein Stück Kuchen. Aber psst!',
      ],
    },
    d: {
      name: 'Füürio',
      aussehen: 'drache',
      zustand: 'froh',
      stimme: { hoehe: 0.5 },
      saetze: [
        'Ich darf die Kerze anzünden! Ganz vorsichtig, nur ein kleines Flämmchen.',
        'Ich liebe Kuchen. Am liebsten mit Beeren!',
      ],
    },
  },
  ereignisse: {
    beimBetreten: [
      { sage: ['k', 'Da seid ihr ja! Schnell, die Königin hat heute Geburtstag, und der Kuchen ist noch nicht gebacken!'] },
      { sage: ['held', 'Wir helfen! Was brauchst du alles?'] },
    ],
    wennFertig: [
      { sage: ['k', 'Fertig gebacken! Hau ruck, auf den Tisch damit!'] },
      { verwandle: { von: 'Π', zu: 'Ψ' } },
      { ton: 'fanfare' },
      { sage: ['d', 'Und jetzt die Kerze. Pfffff!'] },
      { figurKommt: { aussehen: 'koenigin', name: 'Königin Brunhild', hoehe: 1.05, buchstabe: 'q', von: [15, 1], nach: [15, 7], dauer: 2200 } },
      { sage: ['q', 'Oh! Was für ein riesiger Kuchen! Und so schöne Blumen!'] },
      { sage: ['held', 'Zum Geburtstag viel Glück, liebe Königin!'] },
      { jubel: ['k', 'h', 'w', 'd', 'q'] },
      { sage: ['q', 'Danke, meine liebe Ehrengarde! Für dich, Grosser Zwerg, habe ich ein Festgewand nähen lassen.'] },
      { splash: { titel: 'Happy Birthday!', text: 'Der grösste Kuchen der Welt für die Königin.', bild: 'obj_kuchen', farbe: 0xe05a8a } },
      { missionFertig: 'kuchen' },
    ],
  },
};
