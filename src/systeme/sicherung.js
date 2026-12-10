// Sicherungs-Datei: alle Spielstände als eine kleine Datei herunterladen und später wieder einlesen.
// Notfall-Backup für Eltern, und der Weg, Spielstände zwischen GitHub Pages und dem Artefakt zu tragen.
import { ANZAHL_PLAETZE, alleDaten, ersetzeDaten, migriere } from './speichern.js';
import { gleicheAb } from './cloud.js';

const ART = 'der-grosse-zwerg-sicherung';

function dateiName() {
  const d = new Date();
  const zwei = (n) => String(n).padStart(2, '0');
  return `grosser-zwerg-${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}.json`;
}

// Gibt true zurück, wenn die Datei angeboten wurde
export async function sicherungHerunterladen() {
  const inhalt = JSON.stringify({ art: ART, erstelltAm: Date.now(), daten: alleDaten() }, null, 1);
  const name = dateiName();
  // Im Artefakt: über die Download-Fähigkeit (normale Links sind dort gesperrt)
  try {
    const dl = window.claude?.use ? await window.claude.use('downloads') : null;
    if (dl) { await dl.save({ filename: name, data: inhalt }); return true; }
  } catch (e) { return false; } // abgelehnt oder nicht möglich
  const url = URL.createObjectURL(new Blob([inhalt], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

// Öffnet die Dateiauswahl und liefert die geprüften Spielstände der Datei (oder null)
export function sicherungAuswaehlen() {
  return new Promise((fertig) => {
    const feld = document.createElement('input');
    feld.type = 'file';
    feld.accept = '.json,application/json';
    feld.style.display = 'none';
    feld.addEventListener('change', async () => {
      const datei = feld.files?.[0];
      feld.remove();
      if (!datei) { fertig(null); return; }
      try { fertig(pruefeSicherung(JSON.parse(await datei.text()))); } catch (e) { fertig(null); }
    });
    document.body.appendChild(feld);
    feld.click();
  });
}

// Nur übernehmen, was wie ein Spielstand aussieht
export function pruefeSicherung(json) {
  if (json?.art !== ART || !Array.isArray(json.daten?.plaetze)) return null;
  const plaetze = [];
  for (let i = 0; i < ANZAHL_PLAETZE; i++) {
    const s = json.daten.plaetze[i];
    const gueltig = s && typeof s === 'object' && typeof s.name === 'string' && Number.isFinite(s.kapitel);
    plaetze.push(gueltig ? migriere(s) : null);
  }
  return plaetze.some(Boolean) ? plaetze : null;
}

// Spielstände aus der Datei einsetzen. Leere Plätze der Datei lassen bestehende Plätze stehen.
export function sicherungEinsetzen(plaetze) {
  const daten = alleDaten();
  const jetzt = Date.now();
  plaetze.forEach((s, i) => {
    if (!s) return;
    daten.plaetze[i] = { ...s, gespeichertAm: jetzt };
    daten.geaendert[i] = Math.max(jetzt, (daten.geaendert[i] || 0) + 1); // gilt als neuster Stand, auch gegenüber der Cloud
  });
  ersetzeDaten(daten);
  gleicheAb();
}
