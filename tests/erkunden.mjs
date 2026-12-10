// Erkunden wie ein wildes Kind: läuft kreuz und quer, drückt Knöpfe, tippt irgendwo hin.
// Sucht Fehler, die der brave Löser (durchlauf.mjs) nicht findet:
//   - Fehler im Browser, Held steckt in einer Wand oder ausserhalb der Karte
//   - kein Pfeil, obwohl es noch etwas zu tun gibt
//   node tests/erkunden.mjs                  (alle Kapitel, Querformat)
//   HANDY=1 node tests/erkunden.mjs          (iPhone hochkant)
//   KAPITEL=3 SEKUNDEN=60 node tests/erkunden.mjs
//   FOLGT=0.6 KAPITEL=1 SEKUNDEN=600 node tests/erkunden.mjs  (folgt oft dem Pfeil, kommt weit)
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASIS = process.env.SPIEL_URL || 'http://localhost:5173/Game-Der_Grosse_Zwerg/';
const BILDER = process.env.BILDER || 'test-bilder';
const SEK = Number(process.env.SEKUNDEN || 45);
const HANDY = !!process.env.HANDY;
const FOLGT = Number(process.env.FOLGT || 0); // 0..1: wie oft das Kind dem Pfeil folgt
const KAPITEL = process.env.KAPITEL ? [Number(process.env.KAPITEL)] : [1, 2, 3, 4, 5, 6];
fs.mkdirSync(BILDER, { recursive: true });

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const probleme = [];
let zufall = 12345;
const rnd = () => { zufall = (zufall * 1103515245 + 12345) % 2147483648; return zufall / 2147483648; };

for (const kap of KAPITEL) {
  const page = await browser.newPage(HANDY ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => probleme.push(`K${kap} Fehler: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('ERR_') && !m.text().includes('Failed to load')) probleme.push(`K${kap} Konsole: ${m.text()}`); });
  await page.addInitScript(() => localStorage.clear());
  await page.goto(`${BASIS}?schnell&kapitel=${kap}`);
  await page.waitForTimeout(2500);
  const ende = Date.now() + SEK * 1000;
  let schritte = 0, ohnePfeil = 0, aufKnopfVorher = 0;
  const karten = new Set();
  while (Date.now() < ende) {
    schritte++;
    const z = await page.evaluate(() => {
      const sp = window.spiel;
      const aktiv = sp.scene.getScenes(true).map((s) => s.scene.key);
      const w = sp.scene.getScene('Welt');
      if (!w?.held || !aktiv.includes('Welt')) return { aktiv };
      const f = w.heldFeld();
      return {
        aktiv, karte: w.kartenName, lebt: w.lebt, zw: w.zwischenszene, wechselt: w.wechselt,
        inWand: !w.istFrei(f.x, f.y) && !w.ausgangsFelder.some((a) => a.x === f.x && a.y === f.y), feld: f,
        aussen: w.held.x < 0 || w.held.y < 0 || w.held.x > w.breite * 16 || w.held.y > w.hoehe * 16,
        pfeil: w.pfeil.visible, kapitelFertig: w.kapitelFertig?.(), karteFertig: w.karteFertig?.(),
        selberSuchen: !!(w.letzterWunsch && w.wunschVon(w.letzterWunsch).selberSuchen && !w.istErfuellt(w.letzterWunsch.id)),
        // nur sichtbare Stellen zählen (beim Ortswechsel steht der Pfeil kurz ausserhalb des Bildes)
        pfeilAufKnopf: (() => { const ui = sp.registry.get('istUiBereich'); const c = w.cameras.main; const p = { x: Math.round((w.pfeil.x - c.worldView.x) * c.zoom), y: Math.round((w.pfeil.y - c.worldView.y) * c.zoom) }; const sichtbar = p.x >= 0 && p.y >= 0 && p.x <= w.scale.width && p.y <= w.scale.height; return ui && sichtbar && w.pfeil.visible && w.pfeil.rotation !== 0 && ui(p) ? `${p.x},${p.y} wv ${Math.round(c.worldView.x)},${Math.round(c.worldView.y)} rot ${w.pfeil.rotation.toFixed(2)}` : ''; })(),
        herzen: sp.registry.get('stand')?.herzen, kapitel: sp.registry.get('stand')?.kapitel,
      };
    });
    const oben = z.aktiv.find((a) => ['Geschichte', 'Splash', 'Entscheidung', 'KapitelEnde', 'Flug', 'Abspann', 'Pause', 'Missionen', 'Reise'].includes(a));
    if (oben === 'Splash') { await page.evaluate(() => { const s = window.spiel.scene.getScene('Splash'); if (!s.fertig) s.schliessen(); }); }
    else if (oben === 'KapitelEnde') { await page.evaluate(() => window.spiel.scene.getScene('KapitelEnde').weiter()); }
    else if (oben === 'Flug') { await page.waitForTimeout(3000); await page.evaluate(() => window.spiel.scene.getScene('Flug').ende()); }
    else if (oben === 'Abspann') { await page.evaluate(() => window.spiel.scene.getScene('Abspann').weiterZurGarde()); }
    else if (oben === 'Missionen') { await page.keyboard.press(rnd() < 0.5 ? 'Escape' : 'Space'); }
    else if (oben === 'Pause') { await page.keyboard.press('Escape'); }
    else if (oben) { await page.keyboard.press('Space'); }
    else if (z.karte) {
      if (!karten.has(z.karte)) { karten.add(z.karte); await page.waitForTimeout(1500); await page.screenshot({ path: `${BILDER}/erkunden${HANDY ? '-handy' : ''}-k${kap}-${z.karte}.png` }); }
      if (z.inWand) probleme.push(`K${kap} ${z.karte}: Held steckt in der Wand bei ${JSON.stringify(z.feld)}`);
      // nur melden, wenn er zweimal hintereinander dort liegt (beim Mitlaufen der Kamera rutscht er kurz)
      aufKnopfVorher = z.pfeilAufKnopf && aufKnopfVorher ? aufKnopfVorher + 1 : z.pfeilAufKnopf ? 1 : 0;
      if (aufKnopfVorher === 2) await page.screenshot({ path: `${BILDER}/erkunden-pfeil-auf-knopf-k${kap}-${z.karte}.png` });
      if (aufKnopfVorher >= 2) probleme.push(`K${kap} ${z.karte}: Pfeil liegt auf einem Knopf oder den Herzen (${z.pfeilAufKnopf})`);
      if (z.aussen) probleme.push(`K${kap} ${z.karte}: Held ausserhalb der Karte`);
      if (z.lebt && !z.zw && !z.wechselt && !z.pfeil && !z.kapitelFertig && !z.selberSuchen) ohnePfeil++; else ohnePfeil = 0;
      if (ohnePfeil === 12) { probleme.push(`K${kap} ${z.karte}: lange kein Pfeil, Kapitel nicht fertig (Feld ${JSON.stringify(z.feld)})`); await page.screenshot({ path: `${BILDER}/erkunden-ohne-pfeil-k${kap}-${z.karte}.png` }); }
      const r = rnd();
      if (rnd() < FOLGT) {
        // folgt brav dem Pfeil (wie der Löser)
        await page.evaluate(() => {
          const w = window.spiel.scene.getScene('Welt');
          if (!w.held || w.wechselt || w.pfad.length || w.pfadZiel || w.aktionGesperrt) return;
          const ziel = w.loesungsZiel();
          if (!ziel) return;
          const f = ziel.ding ? ziel.ding.feld : ziel.feld;
          if (ziel.huhn) w.laufeZuHuhn(ziel.huhn); else w.laufeZu(f.x * 16 + 8, f.y * 16 + 8);
        });
        await page.waitForTimeout(400);
      } else if (r < 0.55) {
        const taste = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'][Math.floor(rnd() * 4)];
        await page.keyboard.down(taste); await page.waitForTimeout(200 + rnd() * 700); await page.keyboard.up(taste);
      } else if (r < 0.75) await page.keyboard.press('Space');
      else if (r < 0.97) {
        const v = page.viewportSize();
        await page.mouse.click(Math.floor(rnd() * v.width), Math.floor(rnd() * v.height));
        await page.waitForTimeout(600);
      } else { await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); }
    }
    await page.waitForTimeout(150);
  }
  const st = await page.evaluate(() => window.spiel.registry.get('stand'));
  console.log(`Start Kapitel ${kap}: ${schritte} Schritte, jetzt Kapitel ${st?.kapitel}, ${st?.herzen} Herzen, Karten: ${[...karten].join(', ')}`);
  await page.close();
}
await browser.close();
const einzeln = [...new Set(probleme)];
if (einzeln.length) { console.error('Probleme:\n' + einzeln.join('\n')); process.exit(1); }
console.log('✔ Nichts Auffälliges gefunden');
