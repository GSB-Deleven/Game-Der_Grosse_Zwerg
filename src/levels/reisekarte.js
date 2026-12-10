// ENTWURF (10.12.2026): Daten für die Reisekarte, noch nirgends eingebunden. Weiterbau im Thread «Reisekarte zwischen den Orten bauen».
// DIE REISEKARTE DES ZWERGENREICHS
// Zwischen den Orten läuft der Grosse Zwerg kurz über eine gemalte Karte (Szene «Reise»).
// Ab der Ehrengarde (Kapitel 6) kann man besuchte Orte auf der Karte antippen und hinreisen.
//
// ORTE: x, y in Karten-Pixeln (Karte ist 240 x 135, wird 4-fach vergrössert gezeigt)
//   karten: welche Spielkarten zu diesem Ort gehören (die erste ist das Reiseziel)
//   ziel:   bei welcher Tür man ankommt (fehlt es, startet man beim @ der Karte)
//   mission: nur ein Fähnchen für einen Missionsort (nicht frei bereisbar, Missionen startet das Brett)
export const ORTE = {
  zuhause: { name: 'Unser Zuhause im Wald', x: 30, y: 98, karten: ['zuhause'] },
  dorf: { name: 'Die Zwergenfeste', x: 44, y: 40, karten: ['dorf', 'bibliothek', 'haus_kueche', 'haus_stube', 'haus_hedda', 'mine'] },
  schloss: { name: 'Das Schloss der Königin', x: 112, y: 42, karten: ['burghof', 'thronsaal'] },
  markt: { name: 'Der Marktplatz', x: 136, y: 60, karten: ['marktplatz'] },
  see: { name: 'Der grosse See', x: 116, y: 100, karten: ['see'] },
  tal: { name: 'Das tiefe Tal', x: 158, y: 92, karten: ['tal'], ziel: 1 },
  wald: { name: 'Der dunkle Wald', x: 184, y: 72, karten: ['wald'], ziel: 1 },
  berg: { name: 'Der hohe Berg', x: 200, y: 48, karten: ['berg'] },
  drache: { name: 'Füürios Höhle', x: 214, y: 20, karten: ['gipfel', 'hoehle'] },
  // Missionsorte (Fähnchen, sobald die Mission geschafft ist)
  damm: { name: 'Am wilden Fluss', x: 68, y: 76, karten: ['damm'], mission: 'damm' },
  weide: { name: 'Die Schafweide', x: 70, y: 116, karten: ['weide'], mission: 'schafe' },
  nebelwald: { name: 'Der Nebelwald', x: 14, y: 66, karten: ['nebelwald'], mission: 'nebel' },
  muehle: { name: 'Die Mühle am Hügel', x: 86, y: 58, karten: ['muehle'], mission: 'muehle' },
  trollbruecke: { name: 'Die Trollbrücke', x: 150, y: 120, karten: ['trollbruecke'], mission: 'troll' },
  schlossgarten: { name: 'Der Schlossgarten', x: 128, y: 30, karten: ['schlosskueche'], mission: 'kuchen' },
  winterdorf: { name: 'Das Bergdorf im Schnee', x: 172, y: 22, karten: ['winterdorf'], mission: 'winter' },
};

// Wege zwischen den Orten (in beide Richtungen begehbar). Optional ein Knick dazwischen.
export const WEGE = [
  ['zuhause', 'dorf', [26, 70]],
  ['dorf', 'schloss', [76, 46]],
  ['schloss', 'markt'],
  ['schloss', 'see', [104, 72]],
  ['see', 'tal', [138, 104]],
  ['tal', 'wald', [176, 86]],
  ['wald', 'berg'],
  ['berg', 'drache', [212, 36]],
  ['zuhause', 'damm', [52, 88]],
  ['zuhause', 'weide', [48, 112]],
  ['zuhause', 'nebelwald'],
  ['dorf', 'muehle', [66, 56]],
  ['see', 'trollbruecke', [132, 118]],
  ['schloss', 'schlossgarten'],
  ['berg', 'winterdorf', [184, 32]],
];

// Zu welchem Ort gehört eine Spielkarte?
export function ortVon(karte) {
  return Object.keys(ORTE).find((o) => ORTE[o].karten.includes(karte)) || null;
}

// Weg über die Karte von Ort a nach Ort b: Liste von Punkten [x, y] (Breitensuche über WEGE)
export function reiseWeg(a, b) {
  if (!ORTE[a] || !ORTE[b]) return null;
  const nachbarn = {};
  for (const [p, q, knick] of WEGE) {
    (nachbarn[p] = nachbarn[p] || []).push({ o: q, knick });
    (nachbarn[q] = nachbarn[q] || []).push({ o: p, knick });
  }
  const vorher = { [a]: null };
  const schlange = [a];
  while (schlange.length) {
    const o = schlange.shift();
    if (o === b) break;
    for (const n of nachbarn[o] || []) if (!(n.o in vorher)) { vorher[n.o] = { o, knick: n.knick }; schlange.push(n.o); }
  }
  if (!(b in vorher)) return null;
  const punkte = [];
  for (let o = b; o; o = vorher[o]?.o) {
    punkte.unshift([ORTE[o].x, ORTE[o].y]);
    if (vorher[o]?.knick) punkte.unshift(vorher[o].knick);
  }
  return punkte;
}

// Wohin man bei einer Reise zu einem Ort kommt (Szene Welt)
export function ankunft(ort) {
  const o = ORTE[ort];
  return { karte: o.karten[0], ...(o.ziel ? { ziel: o.ziel } : {}) };
}
