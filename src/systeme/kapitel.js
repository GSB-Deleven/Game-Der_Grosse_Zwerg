import { KAPITEL } from '../levels/index.js';
import { MISSIONEN } from '../levels/missionen.js';
import { ortVon } from '../levels/reisekarte.js';
import { sichere } from './speichern.js';
import { stoppeMusik } from './musik.js';

// Startet das aktuelle Kapitel des Spielstands (mit Bildergeschichte, falls noch nicht gesehen)
// reiseVon: Ort, an dem das letzte Kapitel aufgehört hat. Dann läuft der Zwerg über die Reisekarte zum neuen Ort.
export function starteKapitel(scene, { mitIntro = true, reiseVon = null } = {}) {
  const stand = scene.registry.get('stand');
  // Wer das Spiel geschafft hat, spielt bei der Ehrengarde weiter (Kapitel 6)
  if (stand.fertig && stand.kapitel < 6) { stand.kapitel = 6; stand.ort = null; stand.traegt = null; }
  // Kapitel war schon geschafft, aber beim Bild «Kapitel geschafft!» wurde aufgehört (Spiel geschlossen, Titelbild):
  // das Bild nochmals zeigen, sonst bleibt der Spielstand für immer in diesem Kapitel stecken
  const geschafft = !stand.fertig && (stand.ereignisse || []).includes(`kapitel${stand.kapitel}:fertig`);
  if (geschafft && stand.kapitel === 5) { stoppeMusik(); scene.scene.start('Abspann'); return; }
  if (geschafft && KAPITEL[stand.kapitel + 1] && (KAPITEL[stand.kapitel]?.wennFertig || []).some((s) => s.kapitelEnde)) {
    stoppeMusik(); scene.scene.start('KapitelEnde', { kapitel: stand.kapitel }); return;
  }
  // Mission war schon geschafft, das Spiel wurde aber auf dem Heimweg geschlossen: nicht auf der fertigen
  // Missionskarte (ohne Ausgang und ohne Pfeil) weitermachen, sondern zu Hause
  if (stand.ort && MISSIONEN.some((m) => m.karte === stand.ort.karte) && (stand.ereignisse || []).includes(`${stand.ort.karte}:wennFertig`)) stand.ort = null;
  const kapitel = KAPITEL[stand.kapitel] || KAPITEL[1];
  stand.geschichten = stand.geschichten || (stand.introGesehen ? ['intro'] : []);
  // Auch in freiwilligen Orten (zusatz) dort weiterspielen, wo man aufgehört hat
  const ort = stand.ort && kapitel.karten.concat(kapitel.zusatz || [], kapitel.besuch || []).includes(stand.ort.karte) ? stand.ort : null;
  let weiter;
  // ort ohne x/y: das Spiel wurde während eines Ortswechsels geschlossen, dann bei der Tür des Ziels ankommen
  if (ort) weiter = { szene: 'Welt', daten: ort.x === undefined ? { karte: ort.karte, ziel: ort.ziel } : { karte: ort.karte, pos: ort } };
  else if (kapitel.startSzene) weiter = { szene: kapitel.startSzene, daten: {} };
  else weiter = { szene: 'Welt', daten: { karte: kapitel.start } };
  const nach = !ort && weiter.szene === 'Welt' && ortVon(weiter.daten.karte);
  if (reiseVon && nach && reiseVon !== nach) weiter = { szene: 'Reise', daten: { von: reiseVon, nach, weiter } };
  stoppeMusik();
  if (mitIntro && kapitel.intro && !stand.geschichten.includes(kapitel.intro)) {
    scene.scene.start('Geschichte', { seiten: kapitel.intro, weiter });
  } else {
    scene.scene.start(weiter.szene, weiter.daten);
  }
}

// Nach einem geschafften Kapitel: das nächste beginnen
export function naechstesKapitel(scene) {
  const stand = scene.registry.get('stand');
  const alt = KAPITEL[stand.kapitel];
  const reiseVon = alt ? ortVon(alt.fertigAuf || alt.start) : null;
  stand.kapitel += 1;
  stand.ort = null;
  stand.traegt = null;
  scene.registry.set('traegt', null);
  sichere(scene.registry);
  starteKapitel(scene, { reiseVon });
}
