// Tür-Test: Kommt man bequem in ein Haus, auch wenn man nicht genau die Tür trifft?
// Und zeigt der Pfeil nach einem Ortswechsel weiter zu Oma Runas Hühnern?
//   SPIEL_URL=http://localhost:4173/Game-Der_Grosse_Zwerg/ node tests/tueren.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASIS = process.env.SPIEL_URL || 'http://localhost:4173/Game-Der_Grosse_Zwerg/';
const BILDER = process.env.BILDER || 'test-bilder';
fs.mkdirSync(BILDER, { recursive: true });
const pruefe = (ok, text) => { console.log(`${ok ? '✔' : '✘'} ${text}`); if (!ok) process.exitCode = 1; };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const fehler = [];
page.on('pageerror', (e) => fehler.push(e.message));
await page.goto(`${BASIS}?kapitel=1&schnell`);
await page.waitForFunction(() => window.spiel?.scene.isActive('Welt') && window.spiel.scene.getScene('Welt').held, null, { timeout: 30000 });
await warte(1500);
const welt = () => page.evaluate(() => window.spiel.scene.getScene('Welt').kartenName);
pruefe(await welt() === 'dorf', 'Start im Dorf');
// Randpfeil allgemein: weit weg von allen Aufgaben zeigt er am Rand mit einem Bild, was dort wartet
await page.evaluate(() => {
  const w = window.spiel.scene.getScene('Welt');
  w.held.setPosition(40 * 16 + 8, 27 * 16);
  w.held.body.reset(w.held.x, w.held.y);
});
await warte(800);
const rand = await page.evaluate(() => {
  const w = window.spiel.scene.getScene('Welt');
  return { pfeil: w.pfeil.visible, bild: w.pfeilBild.visible ? w.pfeilBildHuhn.texture.key : null };
});
pruefe(rand.pfeil && !!rand.bild, `Randpfeil mit Bild bei einer normalen Aufgabe (${rand.bild})`);
await page.screenshot({ path: `${BILDER}/randpfeil-aufgabe.png` });
await page.screenshot({ path: `${BILDER}/tueren-dorf.png` });

// Zur Küchen-Tür (Ausgang 3) laufen, aber 7 Punkte neben der Mitte: der Körper passt nicht in die Lücke
async function zurTuer(nummer, versatz) {
  await page.evaluate(([n, v]) => {
    const w = window.spiel.scene.getScene('Welt');
    const a = w.ausgangsFelder.find((e) => String(e.nummer) === String(n));
    w.held.setPosition(a.x * 16 + 8 + v, (a.y + 2) * 16 + 6);
    w.held.body.reset(w.held.x, w.held.y);
    w.ausgangGesperrt = false;
  }, [nummer, versatz]);
  await page.keyboard.down('ArrowUp');
  await warte(900);
  await page.keyboard.up('ArrowUp');
  await warte(900);
}
await zurTuer(3, 7);
pruefe(await welt() === 'haus_kueche', 'Küche: schräg neben die Tür gelaufen und drin');
await warte(800);
pruefe(await welt() === 'haus_kueche', 'Küche: kein Ping-Pong zurück nach draussen');
await page.screenshot({ path: `${BILDER}/tueren-kueche.png` });

// Wieder raus: Ausgang der Küche suchen und hinlaufen (von oben bzw. innen)
await page.evaluate(() => {
  const w = window.spiel.scene.getScene('Welt');
  const a = w.ausgangsFelder[0];
  w.held.setPosition(a.x * 16 + 8 - 6, a.y * 16 - 10);
  w.held.body.reset(w.held.x, w.held.y);
  w.ausgangGesperrt = false;
});
await page.keyboard.down('ArrowDown');
await warte(900);
await page.keyboard.up('ArrowDown');
await warte(1200);
pruefe(await welt() === 'dorf', 'Küche: wieder draussen im Dorf');

// Hühnersuche: mit Oma Runa reden, dann Ort wechseln und zurück, Pfeil zeigt zu einem Huhn
await page.evaluate(() => {
  const w = window.spiel.scene.getScene('Welt');
  const runa = w.figuren.find((f) => f.daten.wunsch === 'huehner');
  w.held.setPosition(runa.bild.x, runa.bild.y + 18);
  w.held.body.reset(w.held.x, w.held.y);
  w.ausgangGesperrt = false;
});
await warte(300);
await page.keyboard.press('Enter');
await warte(2500);
for (let i = 0; i < 8; i++) { await page.keyboard.press('Enter'); await warte(400); }
await zurTuer(5, -6);
pruefe(await welt() === 'haus_hedda', 'Hedda: schräg neben die Tür gelaufen und drin');
await page.evaluate(() => {
  const w = window.spiel.scene.getScene('Welt');
  const a = w.ausgangsFelder[0];
  w.held.setPosition(a.x * 16 + 8, a.y * 16 - 10);
  w.held.body.reset(w.held.x, w.held.y);
  w.ausgangGesperrt = false;
});
await page.keyboard.down('ArrowDown');
await warte(900);
await page.keyboard.up('ArrowDown');
await warte(1500);
const ziel = await page.evaluate(() => {
  const w = window.spiel.scene.getScene('Welt');
  const z = w.pfeilZiel();
  return { karte: w.kartenName, huhn: !!z?.huhn, sichtbar: w.pfeil.visible };
});
pruefe(ziel.karte === 'dorf' && ziel.huhn && ziel.sichtbar, `Nach dem Ortswechsel zeigt der Pfeil zu einem Huhn (${JSON.stringify(ziel)})`);
await page.screenshot({ path: `${BILDER}/tueren-huhn-pfeil.png` });
pruefe(fehler.length === 0, `keine Fehler${fehler.length ? `: ${fehler.join(' | ')}` : ''}`);
await browser.close();
