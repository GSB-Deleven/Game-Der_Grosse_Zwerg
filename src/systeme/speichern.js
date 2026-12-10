// Drei Speicherplätze wie bei alten Nintendo-Spielen.
// Alles liegt zuerst im Browser (localStorage) und bleibt auch nach dem Schliessen erhalten.
// Im Claude-Artefakt kommt eine Kopie in die Cloud dazu (siehe cloud.js), abgeglichen pro Platz:
// der neuere Stand gewinnt. Dafür merkt sich jeder Platz, wann er zuletzt geändert wurde (auch Löschen).
//
// Den Schlüssel NIE ändern: sonst sind alle Spielstände auf allen Geräten weg.
const SCHLUESSEL = 'grosser-zwerg-plaetze-v2';
const ALTER_SCHLUESSEL = 'grosser-zwerg-spielstand-v1';
export const ANZAHL_PLAETZE = 3;

// Version des Spielstand-Formats. Ändert sich der Aufbau eines Spielstands so, dass «mischen mit
// leererSpielstand()» nicht reicht (Feld umbenannt, Wunsch-ID verschoben ...), die Zahl erhöhen
// und unten in MIGRATIONEN einen Schritt ergänzen. Alte Stände werden dann beim Laden umgebaut.
export const SPIELSTAND_VERSION = 1;

// MIGRATIONEN[n] baut einen Stand von Version n auf Version n + 1 um.
// Beispiel für später: 1: (s) => ({ ...s, neuerName: s.alterName }),
const MIGRATIONEN = {};

export function migriere(stand) {
  if (!stand) return null;
  let s = { ...stand };
  let v = s.version || 0;
  if (v === 0) v = 1; // Stände von vor der Versionsnummer sind Version 1 (nur neue Felder nötig)
  while (v < SPIELSTAND_VERSION) {
    if (MIGRATIONEN[v]) s = MIGRATIONEN[v](s);
    v += 1;
  }
  // Stand aus einer neueren Spiel-Version (anderes Gerät schon aktualisiert): nicht anfassen
  const leer = leererSpielstand();
  const fertig = { ...leer, ...s, version: Math.max(v, s.version || 0) };
  // Beschädigte Felder (falscher Typ, z. B. aus einer kaputten Datei) durch den Standardwert ersetzen
  for (const [k, wert] of Object.entries(leer)) {
    if (Array.isArray(wert) && !Array.isArray(fertig[k])) fertig[k] = wert;
    if (typeof wert === 'number' && !Number.isFinite(fertig[k])) fertig[k] = wert;
  }
  if (!fertig.fortschritt || typeof fertig.fortschritt !== 'object' || Array.isArray(fertig.fortschritt)) fertig.fortschritt = {};
  fertig.kapitel = Math.min(6, Math.max(1, Math.round(fertig.kapitel)));
  return fertig;
}

// Sieht das wie ein Spielstand aus? (Schutz vor kaputten Daten aus Cloud oder Datei)
export function istSpielstand(s) {
  return !!s && typeof s === 'object' && !Array.isArray(s) && typeof s.name === 'string' && Number.isFinite(s.kapitel);
}

// Zeit-Stempel für eine Änderung: immer grösser als der vorherige, auch wenn die Uhr eines Geräts falsch geht
function stempel(vorher) {
  return Math.max(Date.now(), (vorher || 0) + 1);
}

// Bilder, die man für einen Spielstand wählen kann (Name -> Anzeige-Name)
export const PLATZ_BILDER = {
  held: 'Zwerg',
  zwergin: 'Zwergin',
  kind: 'Kind',
  herz: 'Herz',
  frucht: 'Apfel',
  buch: 'Buch',
};

export function leererSpielstand(name = 'Zwerg', bild = 'held') {
  return {
    name,
    bild,
    kapitel: 1,
    erfuellt: [],
    herzen: 0,
    introGesehen: false,
    geschichten: [],
    fortschritt: {},
    ereignisse: [],
    sterne: 0,
    fertig: false,
    meilensteine: [],
    orteBesucht: [],
    ort: null, // { karte, x, y }
    traegt: null,
    spielzeit: 0, // Sekunden
    hof: [], // Dinge beim Zuhause (Ehrengarde), siehe HOF in src/levels/missionen.js
    fueurio: [], // Zubehör für Füürio (Halstuch, Sattel), siehe FUEURIO in src/levels/missionen.js
    gespeichertAm: null,
    version: SPIELSTAND_VERSION,
  };
}

function lies() {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (roh) {
      let daten = null;
      try { daten = JSON.parse(roh); } catch (e) { daten = null; }
      if (Array.isArray(daten?.plaetze)) return vervollstaendige(daten);
      // Unlesbare Daten nicht einfach überschreiben lassen: Kopie für den Notfall aufheben
      try { if (!localStorage.getItem(`${SCHLUESSEL}-kaputt`)) localStorage.setItem(`${SCHLUESSEL}-kaputt`, roh); } catch (e) { /* egal */ }
    }
    // Alten Spielstand (Version 1) in Platz 1 übernehmen
    const alt = localStorage.getItem(ALTER_SCHLUESSEL);
    if (alt) {
      const daten = vervollstaendige({ plaetze: [{ ...leererSpielstand(), ...JSON.parse(alt) }, null, null], einstellungen: {} });
      schreibe(daten);
      return daten;
    }
  } catch (e) { /* kein Speicher verfügbar – dann eben ohne */ }
  return vervollstaendige({ plaetze: [], einstellungen: {} });
}

// Ergänzt fehlende Teile (ältere Daten hatten noch keine Änderungs-Zeiten)
function vervollstaendige(daten) {
  while (daten.plaetze.length < ANZAHL_PLAETZE) daten.plaetze.push(null);
  if (!Array.isArray(daten.geaendert)) daten.geaendert = [];
  for (let i = 0; i < ANZAHL_PLAETZE; i++) {
    if (typeof daten.geaendert[i] !== 'number') daten.geaendert[i] = daten.plaetze[i]?.gespeichertAm || 0;
  }
  if (!daten.einstellungen) daten.einstellungen = {};
  return daten;
}

// Wird nach jedem Speichern aufgerufen (cloud.js hängt sich hier ein)
let beimSpeichern = null;
export function wennGespeichert(f) { beimSpeichern = f; }

// Den Browser bitten, die Spielstände nie von selbst zu löschen (z. B. wenn der Speicher knapp wird)
let dauerhaftGefragt = false;
function bitteUmDauerhaftenSpeicher() {
  if (dauerhaftGefragt) return;
  dauerhaftGefragt = true;
  // Firefox fragt dafür mit einem Fenster nach, das würde Kinder nur verwirren
  if (/Firefox/.test(navigator.userAgent)) return;
  try { navigator.storage?.persist?.().catch(() => {}); } catch (e) { /* egal */ }
}

function schreibe(daten, { still = false } = {}) {
  bitteUmDauerhaftenSpeicher();
  let ok = false;
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); ok = true; } catch (e) { ok = false; }
  if (!still) beimSpeichern?.();
  return ok;
}

// Für den Cloud-Abgleich und die Sicherungs-Datei: alles auf einmal lesen und schreiben
export function alleDaten() {
  return lies();
}

export function ersetzeDaten(daten) {
  return schreibe(vervollstaendige(daten), { still: true });
}

// Zwei Datenstände zusammenführen: pro Platz gewinnt der zuletzt geänderte.
// Gibt die gemischten Daten zurück und ob sich gegenüber «lokal» etwas geändert hat.
//
// Schutz gegen Verlust: Treffen auf einem Platz zwei VERSCHIEDENE Spiele aufeinander (z. B. «Neues Spiel» auf einem
// leeren Gerät, während in der Cloud noch Livs Stand liegt), wird der unterlegene Stand nicht weggeworfen, sondern
// in einen freien Platz gelegt (oder, wenn keiner frei ist, in daten.archiv aufgehoben).
export function mische(lokal, fremd) {
  const a = vervollstaendige(structuredClone(lokal));
  const b = vervollstaendige(structuredClone(Array.isArray(fremd?.plaetze) ? fremd : { plaetze: [] }));
  let geaendert = false;
  const gerettet = [];
  const anderesSpiel = (gewinner, verlierer) => istSpielstand(gewinner) && istSpielstand(verlierer)
    && !!gewinner.erstelltAm && gewinner.erstelltAm !== verlierer.erstelltAm
    && ((verlierer.herzen || 0) > 0 || (verlierer.spielzeit || 0) > 60 || verlierer.kapitel > 1);
  for (let i = 0; i < ANZAHL_PLAETZE; i++) {
    // kaputte Einträge von aussen nie übernehmen
    if (b.plaetze[i] !== null && !istSpielstand(b.plaetze[i])) continue;
    if (b.geaendert[i] > a.geaendert[i]) {
      if (anderesSpiel(b.plaetze[i], a.plaetze[i])) gerettet.push(a.plaetze[i]);
      a.plaetze[i] = b.plaetze[i];
      a.geaendert[i] = b.geaendert[i];
      geaendert = true;
    } else if (a.geaendert[i] > b.geaendert[i] && anderesSpiel(a.plaetze[i], b.plaetze[i])) {
      gerettet.push(b.plaetze[i]);
    }
  }
  // Archiv beider Seiten zusammenlegen, dann Gerettetes unterbringen
  const gleich = (x, y) => x && y && x.name === y.name && x.gespeichertAm === y.gespeichertAm && (x.spielzeit || 0) === (y.spielzeit || 0);
  const archiv = Array.isArray(a.archiv) ? a.archiv.filter(istSpielstand) : [];
  for (const s of Array.isArray(b.archiv) ? b.archiv.filter(istSpielstand) : []) {
    if (!archiv.some((x) => gleich(x, s))) { archiv.push(s); geaendert = true; }
  }
  for (const s of gerettet) {
    if (a.plaetze.some((x) => gleich(x, s)) || archiv.some((x) => gleich(x, s))) continue;
    const frei = a.plaetze.findIndex((x, i) => x === null && b.plaetze[i] === null);
    if (frei >= 0) { a.plaetze[frei] = s; a.geaendert[frei] = stempel(Math.max(a.geaendert[frei], b.geaendert[frei])); }
    else archiv.push(s);
    geaendert = true;
  }
  if (archiv.length) a.archiv = archiv.slice(-6);
  if ((b.einstellungenAm || 0) > (a.einstellungenAm || 0)) {
    a.einstellungen = b.einstellungen;
    a.einstellungenAm = b.einstellungenAm;
    geaendert = true;
  }
  return { daten: a, geaendert };
}

export function allePlaetze() {
  return lies().plaetze.map((s) => migriere(s));
}

export function ladePlatz(nummer) {
  return migriere(lies().plaetze[nummer]);
}

export function speicherePlatz(nummer, stand) {
  const daten = lies();
  const jetzt = stempel(daten.geaendert[nummer]);
  daten.plaetze[nummer] = { ...stand, version: stand.version || SPIELSTAND_VERSION, gespeichertAm: jetzt };
  daten.geaendert[nummer] = jetzt;
  return schreibe(daten);
}

// Wann wurde dieser Platz zuletzt geändert? (Das laufende Spiel merkt sich das, siehe sichere)
export function platzStempel(nummer) {
  return lies().geaendert[nummer] || 0;
}

export function loeschePlatz(nummer) {
  const daten = lies();
  daten.plaetze[nummer] = null;
  daten.geaendert[nummer] = stempel(daten.geaendert[nummer]); // merkt sich das Löschen, damit die Cloud den Platz nicht zurückbringt
  schreibe(daten);
}

// Einstellungen gelten für alle Plätze (Lautstärke usw.)
export function ladeEinstellungen() {
  return { musik: 0.6, stimmen: 1, ...(lies().einstellungen || {}) };
}

export function speichereEinstellungen(einstellungen) {
  const daten = lies();
  daten.einstellungen = einstellungen;
  daten.einstellungenAm = stempel(daten.einstellungenAm);
  schreibe(daten);
}

// Speichert den aktiven Spielstand aus der Spiel-Registry
//
// Das laufende Spiel merkt sich, wann sein Platz zuletzt geändert wurde ('platzStempel'). Hat inzwischen jemand
// anderes den Platz geändert (die Cloud brachte einen neueren Stand von einem anderen Gerät, oder ein zweites
// Fenster hat gespeichert), wird NICHT gespeichert: sonst würde der alte Stand im offenen Spiel den neueren
// überschreiben. Stattdessen meldet sich wennUeberholt (main.js führt dann zu «Wer spielt?» mit dem neusten Stand).
let beimUeberholen = null;
export function wennUeberholt(f) { beimUeberholen = f; }

export function istUeberholt(registry) {
  const nummer = registry.get('platz');
  const kenn = registry.get('platzStempel');
  if (nummer === undefined || nummer === null || kenn === undefined || kenn === null) return false;
  return platzStempel(nummer) !== kenn;
}

export function sichere(registry) {
  const nummer = registry.get('platz');
  const stand = registry.get('stand');
  if (nummer === undefined || nummer === null || !stand) return false;
  if (istUeberholt(registry)) { beimUeberholen?.(); return false; }
  const ok = speicherePlatz(nummer, stand);
  if (ok) registry.set('platzStempel', platzStempel(nummer));
  return ok;
}

export function spielzeitText(sekunden = 0) {
  const min = Math.floor(sekunden / 60);
  if (min < 60) return `${min} Min.`;
  return `${Math.floor(min / 60)} Std. ${min % 60} Min.`;
}
