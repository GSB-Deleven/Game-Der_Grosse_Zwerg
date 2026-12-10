// Cloud-Speicher: eine Kopie aller Spielstände in der Datenbank des Claude-Artefakts.
//
// So funktioniert es:
// - Gespeichert wird immer zuerst im Browser (speichern.js). Das klappt auch ohne Internet.
// - Läuft das Spiel als Claude-Artefakt und ist man angemeldet, gibt es dort eine private Datenbank
//   pro Person (Pfad data/users/<id>/...). Nur diese Person sieht sie, sie überlebt jede neue Version.
// - Beim Start, nach jedem Speichern (gebündelt) und wenn das Internet zurückkommt, wird abgeglichen:
//   Cloud holen, pro Platz den neueren Stand nehmen, Ergebnis lokal und in der Cloud ablegen.
// - Auf GitHub Pages gibt es kein `claude`: dann bleibt alles nur lokal, das Spiel merkt davon nichts.
import { alleDaten, ersetzeDaten, mische, wennGespeichert } from './speichern.js';

const DOKUMENT = 'zwerg-spielstaende';
const WARTEN_NACH_SPEICHERN = 4000; // ms: viele Speicherungen kurz hintereinander = ein Hochladen
const ZEITLIMIT = 10000; // ms: so lange warten wir höchstens auf die Cloud

let spiel = null;
let dok = null; // Verweis auf das Cloud-Dokument, null = keine Cloud
let status = 'aus'; // aus | verbinde | gesichert | offline | fehler
let laeuft = false;
let nochmal = false;
let timer = null;

export function cloudStatus() { return status; }

// Solange die Cloud beim Start noch nicht geantwortet hat, soll niemand einen Platz öffnen oder neu anlegen:
// sonst überschreibt ein alter oder leerer Stand den neueren aus der Cloud. Höchstens WARTEN_BEIM_START lang.
const WARTEN_BEIM_START = 12000;
let verbindeSeit = 0;
export function cloudLaedtNoch() {
  return status === 'verbinde' && Date.now() - verbindeSeit < WARTEN_BEIM_START;
}

function setzeStatus(neu) {
  if (status === neu) return;
  status = neu;
  spiel?.events.emit('cloud-status', neu);
}

function mitZeitlimit(versprechen) {
  return Promise.race([
    versprechen,
    new Promise((_, nein) => setTimeout(() => nein({ code: 'zeitlimit' }), ZEITLIMIT)),
  ]);
}

// Einmal beim Start aufrufen
export async function starteCloud(dasSpiel) {
  spiel = dasSpiel;
  // Das Artefakt stellt `claude` evtl. erst kurz nach dem Start bereit: bis 3 s darauf warten
  for (let i = 0; i < 30 && !window.claude?.use; i++) await new Promise((ja) => setTimeout(ja, 100));
  const c = window.claude;
  if (!c?.use) return; // kein Artefakt
  verbindeSeit = Date.now();
  setzeStatus('verbinde');
  try {
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    const id = await user?.id();
    if (!db || !id) { setzeStatus('aus'); return; }
    dok = db.doc(`data/users/${id}/${DOKUMENT}`);
  } catch (e) {
    setzeStatus('aus');
    return;
  }
  wennGespeichert(planeAbgleich);
  window.addEventListener('online', () => gleicheAb());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') gleicheAb(); });
  await gleicheAb();
}

function planeAbgleich() {
  if (!dok) return;
  clearTimeout(timer);
  timer = setTimeout(gleicheAb, WARTEN_NACH_SPEICHERN);
}

// Cloud holen, mischen, beidseitig ablegen. Läuft nie zweimal gleichzeitig.
export async function gleicheAb() {
  if (!dok) return;
  if (laeuft) { nochmal = true; return; }
  laeuft = true;
  clearTimeout(timer);
  try {
    const schnapp = await mitZeitlimit(dok.get());
    const cloud = schnapp.exists ? schnapp.data() : null;
    // Antwort nur aus dem Zwischenspeicher des Geräts (keine Verbindung zum Server): Das sagt nicht, was wirklich
    // in der Cloud liegt. Neueres daraus übernehmen ist in Ordnung, hochladen aber nicht (set ersetzt alles).
    const ausCache = schnapp.metadata?.fromCache === true;
    const lokal = alleDaten();
    const { daten, geaendert } = mische(lokal, cloud);
    if (geaendert) {
      ersetzeDaten(daten);
      spiel?.events.emit('spielstaende-geaendert');
    }
    // Hochladen, wenn die Cloud etwas nicht hat, was lokal neuer ist
    const { geaendert: cloudVeraltet } = mische(cloud || { plaetze: [] }, daten);
    if (ausCache) {
      setzeStatus('offline');
      clearTimeout(timer);
      timer = setTimeout(gleicheAb, 30000);
      return;
    }
    if (!cloud || cloudVeraltet) await mitZeitlimit(dok.set({ ...daten, hochgeladenAm: Date.now() }));
    setzeStatus('gesichert');
  } catch (e) {
    const code = e?.code;
    if (code === 'revoked' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed') {
      dok = null;
      setzeStatus('aus');
    } else if (code === 'quota_exceeded' || code === 'invalid_argument') {
      setzeStatus('fehler');
      console.error('Cloud-Speicher:', e);
    } else {
      setzeStatus('offline'); // kein Internet oder Cloud antwortet nicht: später nochmals
    }
  } finally {
    laeuft = false;
    if (nochmal) { nochmal = false; planeAbgleich(); }
  }
}
