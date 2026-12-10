// Cloud-Speicher-Test: spielt zwei Geräte nach, die über eine nachgebaute Artefakt-Datenbank
// (window.claude mit db und user) dieselben Spielstände teilen. Prüft:
// 1. Alter Spielstand (ohne Versionsnummer) wird hochgeladen.
// 2. Neues Gerät ohne lokale Daten holt ihn aus der Cloud und zeigt ihn bei «Wer spielt?».
// 3. Löschen auf Gerät B kommt auf Gerät A an (Cloud bringt den Platz nicht zurück).
// 4. Ohne Internet speichert das Spiel weiter lokal und lädt später hoch.
// 5. Cloud antwortet langsam: Plätze sind so lange gesperrt, der alte lokale Stand überschreibt nichts.
// 6. Cloud antwortet nur aus dem Zwischenspeicher: es wird nichts hochgeladen.
//   SPIEL_URL=http://localhost:4173/Game-Der_Grosse_Zwerg/ node tests/cloud.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASIS = process.env.SPIEL_URL || 'http://localhost:4173/Game-Der_Grosse_Zwerg/';
const BILDER = process.env.BILDER || 'test-bilder';
fs.mkdirSync(BILDER, { recursive: true });
const pruefe = (ok, text) => { console.log(`${ok ? '✔' : '✘'} ${text}`); if (!ok) process.exitCode = 1; };
const SCHLUESSEL = 'grosser-zwerg-plaetze-v2';

// Die «Cloud» lebt hier im Test und wird den Seiten über eine Brücke angeboten
const cloud = { dok: null, offline: false, verzoegerung: 0, ausCache: false };
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});

async function geraet(name, lokal) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.exposeBinding('__cloud', async (_, art, daten) => {
    if (cloud.offline) return { fehler: 'unavailable' };
    if (art === 'get') {
      if (cloud.verzoegerung) await new Promise((r) => setTimeout(r, cloud.verzoegerung));
      return cloud.ausCache ? { daten: null, ausCache: true } : { daten: cloud.dok };
    }
    cloud.dok = JSON.parse(JSON.stringify(daten));
    return {};
  });
  await ctx.addInitScript(([schluessel, lokalDaten]) => {
    if (!sessionStorage.getItem('gestartet')) {
      sessionStorage.setItem('gestartet', '1');
      localStorage.clear();
      if (lokalDaten) localStorage.setItem(schluessel, JSON.stringify(lokalDaten));
    }
    const ruf = async (art, daten) => {
      const r = await window.__cloud(art, daten);
      if (r.fehler) throw { code: r.fehler };
      return r;
    };
    const db = {
      doc: (pfad) => ({
        path: pfad,
        get: async () => { const r = await ruf('get'); return { exists: !!r.daten, data: () => r.daten, metadata: { fromCache: !!r.ausCache } }; },
        set: async (d) => { await ruf('set', d); },
      }),
    };
    window.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'test-person' } : null) };
  }, [SCHLUESSEL, lokal]);
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.goto(`${BASIS}?schnell`);
  await page.waitForFunction(() => window.spiel?.isBooted, null, { timeout: 30000 });
  page.fehler = fehler;
  page.name = name;
  return page;
}

const lokalerPlatz = (page) => page.evaluate((s) => JSON.parse(localStorage.getItem(s)), SCHLUESSEL);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

// Gerät A: alter Spielstand ohne Versionsnummer und ohne Änderungszeiten
const alt = { plaetze: [{ name: 'Liv', bild: 'held', kapitel: 3, herzen: 12, erfuellt: ['dorf:a'], gespeichertAm: 1700000000000 }, null, null] };
const a = await geraet('A', alt);
await warte(1500);
pruefe(cloud.dok?.plaetze?.[0]?.name === 'Liv', 'Gerät A: alter Spielstand liegt in der Cloud');
pruefe(cloud.dok?.geaendert?.[0] === 1700000000000, 'Gerät A: Änderungszeit aus dem alten Stand übernommen');

// Gerät B: leer, holt alles aus der Cloud
const b = await geraet('B', null);
await b.evaluate(() => window.spiel.scene.start('Spielstaende'));
await warte(1500);
const bLokal = await lokalerPlatz(b);
pruefe(bLokal?.plaetze?.[0]?.name === 'Liv', 'Gerät B: Spielstand aus der Cloud geholt');
const bAnzeige = await b.evaluate(() => window.spiel.scene.getScene('Spielstaende').karten.list[0].list.some((o) => o.text === 'Liv'));
pruefe(bAnzeige, 'Gerät B: «Wer spielt?» zeigt Liv ohne Neuladen');
await b.screenshot({ path: `${BILDER}/cloud-geraet-b.png` });

// Gerät B löscht Platz 1 über den Löschen-Dialog (auf «Löschen» wechseln, bestätigen)
await b.evaluate(() => {
  const s = window.spiel.scene.getScene('Spielstaende');
  s.fokusPlatz = 0;
  s.loescheFokus();
  s.dialog.steuerung.schritt(-1);
  s.dialog.steuerung.ok();
});
await warte(5500); // Hochladen ist um 4 s gebündelt
pruefe(cloud.dok?.plaetze?.[0] === null && cloud.dok?.geaendert?.[0] > 1700000000000, 'Gerät B: Löschen ist in der Cloud');

// Gerät A kommt zurück in die App: Platz 1 muss weg sein und darf nicht wieder hochgeladen werden
await a.evaluate(() => window.spiel.events.on('cloud-status', (st) => { window.__status = st; }));
await a.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
await warte(1000);
const aLokal = await lokalerPlatz(a);
pruefe(aLokal.plaetze[0] === null, 'Gerät A: gelöschter Platz ist auch hier weg');
pruefe(cloud.dok.plaetze[0] === null, 'Cloud: gelöschter Platz kam nicht zurück');

// Ohne Internet: lokal speichern geht weiter, Wolke zeigt «offline», später wird hochgeladen
cloud.offline = true;
await a.evaluate((schl) => {
  const d = JSON.parse(localStorage.getItem(schl));
  d.plaetze[1] = { name: 'Bruno', bild: 'kind', kapitel: 1, herzen: 2, version: 1, gespeichertAm: Date.now() };
  d.geaendert[1] = Date.now();
  localStorage.setItem(schl, JSON.stringify(d));
  document.dispatchEvent(new Event('visibilitychange'));
}, SCHLUESSEL);
await warte(1000);
pruefe(await a.evaluate(() => window.__status) === 'offline', 'Gerät A: ohne Internet Status «offline»');
pruefe(!cloud.dok.plaetze[1], 'Cloud: ohne Internet nichts angekommen');
cloud.offline = false;
await a.evaluate(() => window.dispatchEvent(new Event('online')));
await warte(1000);
pruefe(cloud.dok.plaetze[1]?.name === 'Bruno', 'Internet wieder da: Bruno ist in der Cloud');
pruefe(await a.evaluate(() => window.__status) === 'gesichert', 'Gerät A: Status «gesichert»');
await a.evaluate(() => window.spiel.scene.start('Spielstaende'));
await warte(800);
await a.screenshot({ path: `${BILDER}/cloud-geraet-a.png` });

// Sicherungs-Datei: herunterladen, Platz löschen, Datei wieder einlesen
const klickeKnopf = (text) => a.evaluate((t) => {
  const s = window.spiel.scene.getScene('Spielstaende');
  const k = s.children.list.find((o) => o.list?.some((x) => x.text === t));
  k.emit('pointerdown', { event: {} }, 0, 0, { stopPropagation() {} });
}, text);
const [download] = await Promise.all([a.waitForEvent('download'), klickeKnopf('Sichern')]);
const pfad = `${BILDER}/sicherung-test.json`;
await download.saveAs(pfad);
const datei = JSON.parse(fs.readFileSync(pfad, 'utf8'));
pruefe(datei.daten?.plaetze?.[1]?.name === 'Bruno', 'Sicherungs-Datei enthält Bruno');
await a.evaluate(() => {
  const s = window.spiel.scene.getScene('Spielstaende');
  s.fokusPlatz = 1; s.loescheFokus(); s.dialog.steuerung.schritt(-1); s.dialog.steuerung.ok();
});
pruefe((await lokalerPlatz(a)).plaetze[1] === null, 'Bruno gelöscht');
const [wahl] = await Promise.all([a.waitForEvent('filechooser'), klickeKnopf('Einlesen')]);
await wahl.setFiles(pfad);
await warte(500);
await a.screenshot({ path: `${BILDER}/cloud-einlesen-dialog.png` });
await a.evaluate(() => { const s = window.spiel.scene.getScene('Spielstaende'); s.dialog.steuerung.schritt(-1); s.dialog.steuerung.ok(); });
await warte(1500);
pruefe((await lokalerPlatz(a)).plaetze[1]?.name === 'Bruno', 'Bruno aus der Datei zurück');
pruefe(cloud.dok.plaetze[1]?.name === 'Bruno', 'Bruno auch wieder in der Cloud');

// Spielstand ändern: Name und Bild, Fortschritt bleibt, Cloud bekommt es mit
await a.evaluate(() => {
  const s = window.spiel.scene.getScene('Spielstaende');
  s.aendereFokus(1);
  const kasten = s.dialog.list.find((o) => o.width === 340 && o.height === 58);
  kasten.emit('pointerup');
  s.dialog.steuerung.schritt(1); // anderes Bild
});
await a.fill('#spielstand-name', 'Bruno Bär');
await a.press('#spielstand-name', 'Enter');
await a.screenshot({ path: `${BILDER}/cloud-aendern-dialog.png` });
await a.evaluate(() => window.spiel.scene.getScene('Spielstaende').dialog.steuerung.ok());
const geaendert = (await lokalerPlatz(a)).plaetze[1];
pruefe(geaendert?.name === 'Bruno Bär' && geaendert.bild !== 'kind', 'Spielstand ändern: neuer Name und neues Bild');
pruefe(geaendert?.herzen === 2 && geaendert.kapitel === 1, 'Spielstand ändern: Fortschritt bleibt');
await warte(5500);
pruefe(cloud.dok.plaetze[1]?.name === 'Bruno Bär', 'Spielstand ändern: auch in der Cloud');
await a.screenshot({ path: `${BILDER}/cloud-geaendert.png` });

// Langsame Cloud: Gerät C hat einen alten Stand von Liv (5 Herzen), in der Cloud liegt der neuere (30 Herzen)
const jetzt = Date.now();
const livAlt = { name: 'Liv', bild: 'held', kapitel: 2, herzen: 5, erfuellt: [], version: 1, gespeichertAm: jetzt - 100000 };
cloud.dok = { plaetze: [{ ...livAlt, herzen: 30, gespeichertAm: jetzt - 1000 }, null, null], geaendert: [jetzt - 1000, 0, 0], einstellungen: {} };
// A und B schliessen: vier offene Spiele bremsen den Start von C so stark, dass die Wartezeiten nicht mehr stimmen
await a.context().close();
await b.context().close();
cloud.verzoegerung = 6000;
const c = await geraet('C', { plaetze: [livAlt, null, null], geaendert: [jetzt - 100000, 0, 0] });
await c.evaluate(() => window.spiel.scene.start('Spielstaende'));
await warte(800);
await c.evaluate(() => window.spiel.scene.getScene('Spielstaende').oeffnePlatz(0));
await warte(1200);
pruefe(await c.evaluate(() => window.spiel.scene.isActive('Spielstaende') && !window.spiel.scene.isActive('Welt')), 'Gerät C: solange die Cloud lädt, öffnet sich kein Platz');
await c.screenshot({ path: `${BILDER}/cloud-laedt-noch.png` });
await warte(6500);
pruefe((await lokalerPlatz(c)).plaetze[0]?.herzen === 30, 'Gerät C: neuerer Stand aus der Cloud ist angekommen');
pruefe(cloud.dok.plaetze[0]?.herzen === 30, 'Cloud: der alte lokale Stand hat nichts überschrieben');
await c.evaluate(() => window.spiel.scene.getScene('Spielstaende').oeffnePlatz(0));
await warte(2500);
pruefe(await c.evaluate(() => window.spiel.registry.get('stand')?.herzen) === 30, 'Gerät C: danach wird mit dem neusten Stand gespielt');
cloud.verzoegerung = 0;

// Antwort nur aus dem Zwischenspeicher: leeres Gerät D darf die Cloud nicht mit «nichts» überschreiben
cloud.ausCache = true;
const d = await geraet('D', null);
await d.evaluate(() => window.spiel.events.on('cloud-status', (st) => { window.__status = st; }));
await d.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
await warte(1500);
pruefe(cloud.dok.plaetze[0]?.herzen === 30, 'Gerät D: Antwort aus dem Zwischenspeicher lädt nichts hoch');
pruefe(await d.evaluate(() => window.__status) !== 'gesichert', 'Gerät D: Status ist nicht «gesichert»');
cloud.ausCache = false;
await d.evaluate(() => window.dispatchEvent(new Event('online')));
await warte(1500);
pruefe((await lokalerPlatz(d)).plaetze[0]?.herzen === 30 && await d.evaluate(() => window.__status) === 'gesichert', 'Gerät D: mit echter Antwort kommt der Stand an, Status «gesichert»');

const alleFehler = [...a.fehler, ...b.fehler, ...c.fehler, ...d.fehler];
pruefe(alleFehler.length === 0, `keine Fehler im Spiel${alleFehler.length ? `: ${alleFehler.join(' | ')}` : ''}`);
await browser.close();
