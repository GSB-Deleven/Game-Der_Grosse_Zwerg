// KAPITEL 6 – Das Zuhause von Grossem Zwerg und Füürio, auf einer Lichtung im Wald
// §  = das Zuhause (wird mit jeder Mission grösser: Zelt → Holzhütte → Steinhaus)
// Ø  = Missionsbrett der Garde, Þ = Kleiderkiste, ¶ = Reisekarte (besuchte Orte antippen und hinreisen)
// hof: Dinge, die mit Missionen dazukommen (siehe HOF in missionen.js): [x, y, Zeichen] werden gesetzt,
//      sobald der Spielstand das Ding hat. Die Felder müssen auf der Karte frei sein ('.').
export default {
  name: 'Unser Zuhause im Wald',
  musik: 'dorf',
  zuhause: true,
  leben: { falter: 6, voegel: true, wolken: true, huehner: [[16, 11], [18, 12]], gluehwuermchen: [[3, 3], [26, 2], [5, 13]] },
  karte: [
    'T<<T<<T<<T<<T<<T<<T<<T<<T<<T<<',
    'T<<,<.T.<T<.T.<.<,T.<.T.T.<.<<',
    'T...P.........<...*..........<',
    'T<...,.....§++........,....<<<',
    'T..........+++...............<',
    'T<.*......Þ.:.¶......d......<<',
    'T......<....:................<',
    'T<.,........::::::::::Ø.....<<',
    'T.....P.....:.........:......<',
    'T<..........:...,.....:..~~~<<',
    '1:::::::::::@.........:.~~~~.<',
    'T<..........:.........:..~~.<<',
    'T..T....?...:.........:...P..<',
    'T<..........::::::::::::.,..<<',
    'T.<,<.T.<*<.T.<.<,T.<.<.T.<.<<',
    'T<<T<<T<<T<<T<<T<<T<<T<<T<<T<<',
  ],
  hof: {
    garten: [[2, 11, 'γ'], [3, 11, '+'], [5, 11, 'γ'], [6, 11, '+']],
    laternen: [[13, 9, '!'], [11, 12, '!'], [21, 8, '!'], [23, 12, '!']],
    nest: [[24, 5, 'ν'], [25, 5, '+'], [26, 5, '+']],
  },
  ausgaenge: {
    // Weg zurück ins Dorf (Zwergenfeste): dort warten die Häuser und die Mine
    1: { karte: 'dorf', ziel: 2, aussehen: 'weg' },
  },
  figuren: {
    d: {
      name: 'Füürio',
      aussehen: 'drache',
      zustand: 'froh',
      stimme: { hoehe: 0.5 },
      // saetze: bei jedem Reden der nächste
      saetze: [
        'Hier wohnen wir jetzt, du und ich!',
        'Am Missionsbrett steht, wo man uns braucht. Schau mal nach!',
        'Mit jeder Mission wird unser Zuhause schöner.',
        'Die Missionen mit Schloss gehen auf, wenn wir die anderen geschafft haben.',
        'In der roten Kiste sind deine Kleider.',
        'Ich bin so froh, dass wir Freunde sind!',
      ],
    },
  },
};
