// MISSION «Wo sind die Schafe?» (Kapitel 6)
// Das Gatter stand offen: vier Schafe sind über die ganze Weide verteilt. Einfangen wie die Hühner von Oma Runa
// (Wunsch 'huehner' mit tier: 'schaf'). Dazu will das Lämmchen von Hirtenbub Pius Heu.
// Γ = offenes Gatter (begehbar), J = Zaun
export default {
  name: 'Die Schafweide',
  musik: 'reise',
  leben: { falter: 6, voegel: true, wolken: true },
  karte: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T....<....,......T......,...<T',
    'T..,......................*..T',
    'T....JJJJJJJ.......<.........T',
    'T....J.....J..,.........,....T',
    'T....J..&..J.......N.........T',
    'T..,.J.....J.............<...T',
    'T....JJJΓJJJ.....d...........T',
    'T.......:a..........,........T',
    'T,......:.........*......,...T',
    'T.......::::::::::::::::::...T',
    'T...<...:.....,.....:....b...T',
    'T.......:...<.......:........T',
    'T..T....:......,....:....<...T',
    'T.......@...........:..,.....T',
    'T..,........*.......:......T.T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  ausgaenge: {},
  figuren: {
    a: {
      name: 'Hirtin Wolla',
      aussehen: 'hirtin',
      stimme: { hoehe: 1.15 },
      wunsch: 'huehner',
      tier: 'schaf',
      bild: 'schaf0',
      anzahl: 4,
      ausreisser: [[3, 2], [24, 3], [27, 14], [14, 13]],
      sagt: 'Meine vier Schafe sind davongelaufen! Lauf einfach zu ihnen hin, dann kommen sie zurück.',
      weiter: 'Mäh! Da ist ja eins! Noch {rest}!',
      danke: 'Alle meine Schafe sind wieder da! Ihr seid die besten Schafhirten im ganzen Reich!',
      danach: 'Jetzt mache ich das Gatter immer gut zu.',
    },
    b: {
      name: 'Hirtenbub Pius',
      aussehen: 'hirtenbub',
      stimme: { hoehe: 1.7, tempo: 1.05 },
      wunsch: 'heu',
      sagt: 'Mein kleines Lämmchen hat so Hunger. Bringst du mir Heu vom Heuhaufen?',
      danke: 'Mmh, das schmeckt dem Lämmchen! Danke!',
      danach: 'Wenn ich gross bin, werde ich auch Hirte. Oder Drachenreiter!',
    },
    d: {
      name: 'Füürio',
      aussehen: 'drache',
      zustand: 'froh',
      stimme: { hoehe: 0.5 },
      saetze: [
        'Ich würde ja helfen, aber die Schafe haben ein bisschen Angst vor mir.',
        'Lauf ganz nah zu einem Schaf. Beim ersten Mal hüpft es noch weg!',
      ],
    },
  },
  ereignisse: {
    beimBetreten: [
      { sage: ['a', 'Oh nein! Das Gatter stand offen, und jetzt sind meine Schafe überall!'] },
      { sage: ['held', 'Keine Sorge, Wolla! Die Ehrengarde hilft dir. Wir holen sie alle zurück!'] },
    ],
    wennFertig: [
      { jubel: ['a', 'b', 'd'] },
      { sage: ['a', 'Vielen Dank! Für euer Zuhause schenke ich euch Rüebli und Salat. Pflanzt sie in einem Garten!'] },
      { splash: { titel: 'Alle Schafe da!', text: 'Mäh! Kein Schaf ist mehr verloren.', bild: 'schaf0', farbe: 0x3f8a44 } },
      { missionFertig: 'schafe' },
    ],
  },
};
