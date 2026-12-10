// MISSIONEN DER EHRENGARDE (Kapitel 6)
// Nach dem grossen Fest beschützen der Grosse Zwerg und Füürio das Zwergenreich.
// Jede Mission bringt eine Belohnung: das Zuhause wird grösser, der Hof schöner oder es gibt neue Kleider.
//
// Freischalten: Missionen werden der Reihe nach frei. Offen ist eine Mission, wenn höchstens eine frühere
// Mission noch nicht geschafft ist. So gibt es immer zwei Missionen zur Auswahl, die anderen zeigen ein Schloss.
//
// Neue Mission:
//   1. Eine Karte in src/levels/ anlegen (wie damm.js) und in index.js unter KARTEN und KAPITEL[6].karten eintragen.
//      Am Ende des Drehbuchs steht { missionFertig: 'meine-id' } – dann geht es nach Hause.
//   2. Hier unten in MISSIONEN hinten anhängen (die Reihenfolge ist die Freischalt-Reihenfolge, IDs nie ändern).
//      karte:  auf welcher Karte die Mission spielt   – oder –   szene + daten (z.B. der Flug)
//      bild:   ein Bild für die Karte am Missionsbrett (Gegenstand oder obj_…)
//      belohnung: { haus: 2 } (Ausbaustufe, siehe HAUS) · { hof: 'garten' } (siehe HOF) · { kleid: 'name' } (siehe KLEIDER)
//                 · { fueurio: 'halstuch' } (Zubehör für Füürio, siehe FUEURIO)
export const MISSIONEN = [
  {
    id: 'damm',
    titel: 'Der Staudamm',
    text: 'Der Fluss ist über die Ufer getreten! Baut mit Füürio einen Damm aus Baumstämmen.',
    bild: 'holz',
    karte: 'damm',
    belohnung: { haus: 1 },
  },
  {
    id: 'post',
    titel: 'Post mit Füürio',
    text: 'Die Brieftauben haben Schnupfen. Fliegt die Briefe durchs ganze Reich!',
    bild: 'brief',
    szene: 'Flug',
    daten: { mission: 'post' },
    belohnung: { kleid: 'garde' },
  },
  {
    id: 'schafe',
    titel: 'Wo sind die Schafe?',
    text: 'Das Gatter stand offen, und die Schafe von Hirtin Wolla sind davongelaufen. Fangt sie wieder ein!',
    bild: 'schaf0',
    karte: 'weide',
    belohnung: { hof: 'garten' },
  },
  {
    id: 'nebel',
    titel: 'Nebel im Wald',
    text: 'Dicker Nebel! Händler Balin findet den Weg nicht mehr. Zündet die Laternen an!',
    bild: 'fackel',
    karte: 'nebelwald',
    belohnung: { hof: 'laternen' },
  },
  {
    id: 'muehle',
    titel: 'Die kaputte Mühle',
    text: 'Ein Sturm hat die Flügel der Mühle zerbrochen. Ohne Mühle gibt es kein Mehl und kein Brot!',
    bild: 'obj_muehle_kaputt',
    karte: 'muehle',
    belohnung: { haus: 2 },
  },
  {
    id: 'troll',
    titel: 'Der Troll mit Zahnweh',
    text: 'Unter der Brücke jammert ein Troll. Er hat schlimmes Zahnweh! Wer hilft ihm?',
    bild: 'honig',
    karte: 'trollbruecke',
    belohnung: { hof: 'nest' },
  },
  {
    id: 'kuchen',
    titel: 'Kuchen für die Königin',
    text: 'Die Königin hat Geburtstag! Sammelt alles für den grössten Kuchen der Welt.',
    bild: 'ei',
    karte: 'schlosskueche',
    belohnung: { kleid: 'fest' },
  },
  {
    id: 'winter',
    titel: 'Das Winterfest',
    text: 'Im Bergdorf liegt Schnee! Baut einen Schneezwerg und feiert mit den Kindern das Winterfest.',
    bild: 'schneeball',
    karte: 'winterdorf',
    belohnung: { haus: 3 },
  },
  {
    id: 'glocken',
    titel: 'Das Glockenspiel',
    text: 'Meister Bimbam soll heute Abend für die Königin spielen. Aber er hat das Lied vergessen! Hilf ihm, es nachzuspielen.',
    bild: 'noten',
    karte: 'glockenwiese',
    belohnung: { fueurio: 'halstuch' },
  },
  {
    id: 'wuschel',
    titel: 'Wo ist Wuschel?',
    text: 'Der kleine Hund Wuschel ist im Herbstwald verschwunden! Folgt seinen Pfotenspuren und bringt ihn heim.',
    bild: 'pfote',
    karte: 'herbstwald',
    belohnung: { fueurio: 'sattel' },
  },
];

// Ist eine Mission schon frei? (höchstens eine frühere Mission noch offen)
export function missionFrei(m, erledigt = []) {
  const i = MISSIONEN.indexOf(m);
  return MISSIONEN.slice(0, i).filter((x) => !erledigt.includes(x.id)).length < 2;
}

// Ausbaustufen des Zuhauses (Bild: obj_zuhause0, obj_zuhause1, …). Die Nummern nie ändern (Spielstände).
export const HAUS = [
  { name: 'ein kleines Zelt' },
  { name: 'eine gemütliche Holzhütte', sagt: 'Eine Holzhütte! Jetzt wird es im Winter schön warm.' },
  { name: 'ein Steinhaus mit Fahne', sagt: 'Ein richtiges Steinhaus mit Fahne! Wie ein kleines Schloss.' },
  { name: 'ein Haus mit Turm', sagt: 'Ein Turm! Von da oben sehen wir das ganze Zwergenreich!' },
];

// Dinge auf dem Hof beim Zuhause. Wo sie stehen, steht in zuhause.js unter «hof».
export const HOF = {
  garten: { name: 'ein Gemüsegarten', bild: 'obj_gemuesebeet', sagt: 'Ein Gemüsegarten! Wolla hat uns Rüebli und Salat geschenkt.' },
  laternen: { name: 'Laternen am Weg', bild: 'obj_laterne', sagt: 'Laternen! Jetzt finden wir auch nachts immer nach Hause.' },
  nest: { name: 'ein Nest für Füürio', bild: 'obj_drachennest', sagt: 'Ein weiches Nest nur für mich! Danke, mein Freund!' },
};

// Kleider für den Grossen Zwerg: Farben aus RAMPEN (src/grafik/figuren-baukasten.js)
export const KLEIDER = {
  standard: { name: 'die blaue Tunika', farben: {} },
  garde: { name: 'die Rüstung der Garde', farben: { tunika: 'weinrot', helm: 'gold', rand: 'stahl' }, sagt: 'Eine goldene Garde-Rüstung! Die glänzt ja wie die Sonne!' },
  fest: { name: 'das Festgewand der Königin', farben: { tunika: 'lila', helm: 'kupfer', rand: 'gold', gurt: 'gold' }, sagt: 'Ein Festgewand von der Königin! Jetzt siehst du aus wie ein Prinz!' },
};

// Zubehör für Füürio (wird in src/grafik/drache.js gemalt). Die Namen nie ändern (Spielstände).
export const FUEURIO = {
  halstuch: { name: 'ein Halstuch für Füürio', bild: 'halstuch', sagt: 'Ein rotes Halstuch mit Tupfen! Jetzt bin ich der schönste Drache im ganzen Reich!' },
  sattel: { name: 'ein Sattel für Füürio', bild: 'sattel', sagt: 'Ein echter Drachensattel! Jetzt sitzt du beim Fliegen ganz weich und sicher.' },
};

// Text und Bild für die Belohnung einer Mission
export function belohnungVon(m) {
  if (m.belohnung.fueurio) { const f = FUEURIO[m.belohnung.fueurio]; return { text: `Belohnung: ${f.name}!`, bild: f.bild, sagt: f.sagt }; }
  if (m.belohnung.haus !== undefined) return { text: `Belohnung: ${HAUS[m.belohnung.haus].name}!`, bild: `obj_zuhause${m.belohnung.haus}`, sagt: HAUS[m.belohnung.haus].sagt };
  if (m.belohnung.hof) { const h = HOF[m.belohnung.hof]; return { text: `Belohnung: ${h.name}!`, bild: h.bild, sagt: h.sagt }; }
  const k = KLEIDER[m.belohnung.kleid];
  return { text: `Belohnung: ${k.name}!`, bild: `kleid_${m.belohnung.kleid}`, sagt: k.sagt };
}
