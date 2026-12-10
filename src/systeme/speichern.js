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
  return { ...leererSpielstand(), ...s, version: Math.max(v, s.version || 0) };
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
    gespeichertAm: null,
    version: SPIELSTAND_VERSION,
  };
}

function lies() {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (roh) {
      const daten = JSON.parse(roh);
      if (Array.isArray(daten.plaetze)) return vervollstaendige(daten);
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
export function mische(lokal, fremd) {
  const a = vervollstaendige(structuredClone(lokal));
  const b = vervollstaendige(structuredClone(Array.isArray(fremd?.plaetze) ? fremd : { plaetze: [] }));
  let geaendert = false;
  for (let i = 0; i < ANZAHL_PLAETZE; i++) {
    if (b.geaendert[i] > a.geaendert[i]) {
      a.plaetze[i] = b.plaetze[i];
      a.geaendert[i] = b.geaendert[i];
      geaendert = true;
    }
  }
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
  const jetzt = Date.now();
  daten.plaetze[nummer] = { ...stand, version: stand.version || SPIELSTAND_VERSION, gespeichertAm: jetzt };
  daten.geaendert[nummer] = jetzt;
  return schreibe(daten);
}

export function loeschePlatz(nummer) {
  const daten = lies();
  daten.plaetze[nummer] = null;
  daten.geaendert[nummer] = Date.now(); // merkt sich das Löschen, damit die Cloud den Platz nicht zurückbringt
  schreibe(daten);
}

// Einstellungen gelten für alle Plätze (Lautstärke usw.)
export function ladeEinstellungen() {
  return { musik: 0.6, stimmen: 1, ...(lies().einstellungen || {}) };
}

export function speichereEinstellungen(einstellungen) {
  const daten = lies();
  daten.einstellungen = einstellungen;
  daten.einstellungenAm = Date.now();
  schreibe(daten);
}

// Speichert den aktiven Spielstand aus der Spiel-Registry
export function sichere(registry) {
  const nummer = registry.get('platz');
  const stand = registry.get('stand');
  if (nummer === undefined || nummer === null || !stand) return false;
  return speicherePlatz(nummer, stand);
}

export function spielzeitText(sekunden = 0) {
  const min = Math.floor(sekunden / 60);
  if (min < 60) return `${min} Min.`;
  return `${Math.floor(min / 60)} Std. ${min % 60} Min.`;
}
