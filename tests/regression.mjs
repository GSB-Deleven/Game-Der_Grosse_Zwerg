// Regressions-Test: Fehler aus der Gegenprüfung vom 10.12.2026, die nie wieder kommen sollen.
//   SPIEL_URL=http://localhost:4173/Game-Der_Grosse_Zwerg/ node tests/regression.mjs   (~1 Min.)
// Teil 1 (ohne Browser): Spielstände mischen (Cloud) – nichts geht verloren.
// Teil 2 (Browser): Kapitelende, Steinmann, Mission auf dem Heimweg, Reisekarte, zweites Gerät, Karten-Knopf,
//   Glockenspiel und Spuren folgen (neue Spielarten).
import { chromium } from 'playwright';

const BASIS = process.env.SPIEL_URL || 'http://localhost:4173/Game-Der_Grosse_Zwerg/';
const pruefe = (ok, text) => { console.log(`${ok ? '✔' : '✘'} ${text}`); if (!ok) process.exitCode = 1; };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------------------------------------
// Teil 1: speichern.js direkt
// ---------------------------------------------------------------------------------------------------------
const lager = new Map();
globalThis.localStorage = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k), clear: () => lager.clear() };
const sp = await import('../src/systeme/speichern.js');

{
  const liv = { name: 'Liv', kapitel: 4, herzen: 30, spielzeit: 5000, gespeichertAm: 1000 };
  const neu = { name: 'Zwerg', kapitel: 1, herzen: 0, spielzeit: 3, erstelltAm: 9000, gespeichertAm: 9000 };
  // leeres Gerät legt ein neues Spiel an, in der Cloud liegt Livs Stand
  let r = sp.mische({ plaetze: [neu, null, null], geaendert: [9000, 0, 0] }, { plaetze: [liv, null, null], geaendert: [1000, 0, 0] });
  pruefe(r.daten.plaetze[0].name === 'Zwerg' && r.daten.plaetze.some((p) => p?.name === 'Liv' && p.herzen === 30), 'Mischen: neues Spiel überschreibt Livs Cloud-Stand nicht (Liv liegt in einem freien Platz)');
  const nochmal = sp.mische(r.daten, { plaetze: [liv, null, null], geaendert: [1000, 0, 0] });
  pruefe(nochmal.daten.plaetze.filter((p) => p?.name === 'Liv').length === 1, 'Mischen: Liv wird beim nächsten Abgleich nicht verdoppelt');
  // umgekehrt: die Cloud bringt ein neues Spiel, lokal liegt Liv
  r = sp.mische({ plaetze: [liv, null, null], geaendert: [1000, 0, 0] }, { plaetze: [neu, null, null], geaendert: [9000, 0, 0] });
  pruefe(r.daten.plaetze.some((p) => p?.name === 'Liv'), 'Mischen: auch lokal bleibt Liv erhalten, wenn die Cloud ein anderes Spiel bringt');
  // kein Platz frei: ins Archiv
  const x = { name: 'X', kapitel: 2, herzen: 5 }, y = { name: 'Y', kapitel: 2, herzen: 5 };
  r = sp.mische({ plaetze: [neu, x, y], geaendert: [9000, 5, 5] }, { plaetze: [liv, x, y], geaendert: [1000, 5, 5] });
  pruefe(r.daten.archiv?.some((p) => p.name === 'Liv'), 'Mischen: ohne freien Platz kommt der Stand ins Archiv');
  // derselbe Spielstand, einfach weitergespielt: ganz normal der neuere, nichts wird kopiert
  const livNeu = { ...liv, herzen: 31, gespeichertAm: 2000 };
  r = sp.mische({ plaetze: [liv, null, null], geaendert: [1000, 0, 0] }, { plaetze: [livNeu, null, null], geaendert: [2000, 0, 0] });
  pruefe(r.daten.plaetze[0].herzen === 31 && !r.daten.plaetze[1] && !r.daten.archiv, 'Mischen: gleicher Spielstand, der neuere gewinnt wie bisher');
  // kaputte Daten von aussen
  r = sp.mische({ plaetze: [liv, null, null], geaendert: [1000, 0, 0] }, { plaetze: ['kaputt', 42, { foo: 1 }], geaendert: [5000, 5000, 5000] });
  pruefe(r.daten.plaetze[0].name === 'Liv' && r.daten.plaetze[1] === null && r.daten.plaetze[2] === null, 'Mischen: kaputte Plätze aus der Cloud werden nicht übernommen');
  const m = sp.migriere({ name: 'A', kapitel: 99, erfuellt: 'kaputt', herzen: 'viele' });
  pruefe(Array.isArray(m.erfuellt) && m.kapitel === 6 && m.herzen === 0, 'Migration: falsche Typen werden repariert');
  // Geräte-Uhr geht nach: Speichern gilt trotzdem als neuer
  lager.clear();
  const zukunft = Date.now() + 5 * 24 * 3600 * 1000;
  sp.ersetzeDaten({ plaetze: [liv, null, null], geaendert: [zukunft, 0, 0] });
  sp.speicherePlatz(0, { ...liv, herzen: 33 });
  pruefe(sp.alleDaten().geaendert[0] > zukunft, 'Speichern: Zeit-Stempel wächst auch bei falscher Uhr');
  lager.set('grosser-zwerg-plaetze-v2', '{kaputt');
  sp.alleDaten();
  pruefe(lager.get('grosser-zwerg-plaetze-v2-kaputt') === '{kaputt', 'Unlesbare Daten werden als Kopie aufgehoben');
}

// ---------------------------------------------------------------------------------------------------------
// Teil 2: im Browser
// ---------------------------------------------------------------------------------------------------------
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const fehler = [];
async function spiel(stand, { handy = false } = {}) {
  const ctx = await browser.newContext({ viewport: handy ? { width: 390, height: 844 } : { width: 1280, height: 720 }, hasTouch: handy });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.goto(`${BASIS}?schnell`);
  await page.waitForFunction(() => window.spiel?.isBooted && window.spiel.scene.isActive('Titel'), null, { timeout: 30000 });
  await page.evaluate((s) => {
    localStorage.clear();
    const basis = { name: 'Test', bild: 'held', kapitel: 1, erfuellt: [], herzen: 0, introGesehen: true, geschichten: ['intro', 'kapitel2', 'kapitel3', 'kapitel4', 'kapitel6'], fortschritt: {}, ereignisse: [], sterne: 0, fertig: false, meilensteine: [], orteBesucht: [], ort: null, traegt: null, spielzeit: 100, hof: [], version: 1 };
    const voll = { ...basis, ...s };
    localStorage.setItem('grosser-zwerg-plaetze-v2', JSON.stringify({ plaetze: [voll, null, null], geaendert: [1000, 0, 0], einstellungen: {} }));
    window.spiel.scene.stop('Titel');
    window.spiel.scene.start('Spielstaende');
  }, stand);
  await warte(600);
  await page.evaluate(() => { const s = window.spiel.scene.getScene('Spielstaende'); s.oeffnePlatz(0); });
  await warte(2500);
  return page;
}
const aktiv = (page) => page.evaluate(() => window.spiel.scene.getScenes(true).map((s) => s.scene.key));
const welt = (page, f) => page.evaluate(f);

// 1. Kapitel geschafft, aber beim Bild aufgehört
{
  const p = await spiel({ kapitel: 1, ereignisse: ['kapitel1:fertig'], ort: { karte: 'dorf', x: 200, y: 200 } });
  pruefe((await aktiv(p)).includes('KapitelEnde'), 'Kapitelende: festgefahrener Stand zeigt wieder «Kapitel geschafft!»');
  await p.keyboard.press('Enter');
  await warte(2500);
  pruefe(await p.evaluate(() => window.spiel.registry.get('stand').kapitel) === 2, 'Kapitelende: «Weiter» führt ins nächste Kapitel');
  await p.context().close();
}
// 2. Steinmann halb gebaut und neu geladen
{
  const p = await spiel({ kapitel: 4, fortschritt: { 'gipfel:s': 1 }, orteBesucht: ['gipfel'], ereignisse: ['gipfel:beimBetreten'], ort: { karte: 'gipfel', x: 232, y: 252 } });
  const r = await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); return { karte: w.kartenName, bau: w.dinge.filter((d) => d.baustelle && !d.fertig).length, pfeil: !!w.pfeilZiel() }; });
  pruefe(r.karte === 'gipfel' && r.bau === 1, `Steinmann: Baustelle ist nach dem Neuladen noch da (${JSON.stringify(r)})`);
  await p.context().close();
}
// 3. Mission geschafft, auf dem Heimweg geschlossen
{
  const p = await spiel({ kapitel: 6, fertig: true, missionen: ['damm', 'post', 'schafe'], ereignisse: ['weide:wennFertig'], ort: { karte: 'weide', x: 200, y: 200 } });
  const k = await welt(p, () => window.spiel.scene.getScene('Welt').kartenName);
  pruefe(k === 'zuhause', `Mission: nach dem Neuladen zu Hause statt auf der fertigen Missionskarte (${k})`);
  // 7. Karten-Knopf
  const knopf = await welt(p, () => window.spiel.scene.getScene('Oberflaeche').kartenKnopf.visible);
  pruefe(knopf, 'Karten-Knopf: in der Ehrengarde sichtbar');
  await welt(p, () => window.spiel.events.emit('reisekarte'));
  await warte(2500);
  pruefe((await aktiv(p)).includes('Reise'), 'Karten-Knopf: öffnet die Reisekarte');
  // 4. Reisekarte: gehaltene Taste und Rahmen
  const vorher = await welt(p, () => { const r = window.spiel.scene.getScene('Reise'); return { x: r.rahmenSoll.x, y: r.rahmenSoll.y }; });
  await p.keyboard.down('ArrowLeft');
  for (let i = 0; i < 30; i++) await p.keyboard.down('ArrowLeft'); // Wiederholung wie bei gehaltener Taste
  await p.keyboard.up('ArrowLeft');
  await warte(400);
  const nachher = await welt(p, () => { const r = window.spiel.scene.getScene('Reise'); return { x: r.auswahlRahmen.x, y: r.auswahlRahmen.y, sx: r.rahmenSoll.x }; });
  pruefe(Math.abs(nachher.x - nachher.sx) < 2, `Reisekarte: Rahmen steht nach gehaltener Taste an seinem Platz (${JSON.stringify([vorher, nachher])})`);
  // eigener Ort: «Da sind wir doch schon!», währenddessen keine andere Auswahl
  await welt(p, () => { const r = window.spiel.scene.getScene('Reise'); r.tippeOrt(r.von); r.tippeOrt('dorf'); });
  await warte(2500);
  const k2 = await welt(p, () => window.spiel.scene.getScene('Welt').kartenName);
  pruefe(k2 === 'zuhause', `Reisekarte: eigener Ort gewählt, danach wieder dort (${k2})`);
  await p.context().close();
}
// 5. Mission wiederholen, Karte öffnen, eigenen Ort wählen: Fortschritt bleibt
{
  const p = await spiel({ kapitel: 6, fertig: true, missionen: ['damm'], erfuellt: [], fortschritt: { 'damm:x': 1 }, orteBesucht: ['damm'], ereignisse: ['damm:beimBetreten'], ort: { karte: 'damm', x: 200, y: 200 } });
  await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); w.stand.fortschritt['damm:probe'] = 2; w.oeffneReisekarte(); });
  await warte(2500);
  await welt(p, () => { const r = window.spiel.scene.getScene('Reise'); r.tippeOrt(r.von); });
  await warte(2500);
  const r = await welt(p, () => ({ karte: window.spiel.scene.getScene('Welt').kartenName, probe: window.spiel.registry.get('stand').fortschritt['damm:probe'] }));
  pruefe(r.karte === 'damm' && r.probe === 2, `Reisekarte: eigener Missionsort startet die Mission nicht neu (${JSON.stringify(r)})`);
  await p.context().close();
}
// 6. Ein anderes Gerät hat weitergespielt: das offene Spiel überschreibt den neueren Stand nicht
{
  const p = await spiel({ kapitel: 1, herzen: 5, orteBesucht: ['dorf'], ereignisse: ['dorf:beimBetreten'] });
  await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('grosser-zwerg-plaetze-v2'));
    d.plaetze[0] = { ...d.plaetze[0], herzen: 30 };
    d.geaendert[0] += 5000;
    localStorage.setItem('grosser-zwerg-plaetze-v2', JSON.stringify(d));
    window.spiel.scene.getScene('Welt').sichern();
  });
  await warte(800);
  const herzen = await p.evaluate(() => JSON.parse(localStorage.getItem('grosser-zwerg-plaetze-v2')).plaetze[0].herzen);
  pruefe(herzen === 30, `Zweites Gerät: neuerer Stand bleibt erhalten (${herzen} Herzen)`);
  pruefe((await aktiv(p)).join() === 'Spielstaende', `Zweites Gerät: Spiel geht zurück zu «Wer spielt?» (${await aktiv(p)})`);
  await p.evaluate(() => window.spiel.scene.getScene('Spielstaende').oeffnePlatz(0));
  await warte(2500);
  pruefe(await p.evaluate(() => window.spiel.registry.get('stand').herzen) === 30, 'Zweites Gerät: weitergespielt wird mit dem neusten Stand');
  const knopf = await welt(p, () => window.spiel.scene.getScene('Oberflaeche').kartenKnopf.visible);
  pruefe(!knopf, 'Karten-Knopf: vor der Ehrengarde nicht sichtbar');
  await p.context().close();
}
// 7b. Pfeil über mehrere Türen: am Berg zeigt er zurück, wenn am See noch jemand wartet (und ort ohne x/y geht)
{
  const p = await spiel({ kapitel: 3, orteBesucht: ['see', 'tal', 'wald', 'berg'], ereignisse: ['berg:beimBetreten'], ort: { karte: 'berg', ziel: 1 } });
  const r = await welt(p, () => {
    const w = window.spiel.scene.getScene('Welt');
    w.stand.erfuellt.push(...w.alleWuensche().filter((x) => x.karte !== 'see').map((x) => x.id));
    w.dinge.forEach((d) => { if (d.baustelle && w.stand.erfuellt.includes(d.id)) d.fertig = true; });
    const z = w.pfeilZiel();
    return { karte: w.kartenName, fertig: w.kapitelFertig(), tuer: z?.feld?.karte || null };
  });
  pruefe(r.karte === 'berg' && !r.fertig && r.tuer === 'wald', `Pfeil: zeigt vom Berg zurück Richtung See (${JSON.stringify(r)})`);
  await p.context().close();
}
// 8. Karten-Knopf hochkant: liegt im Bild und nicht auf dem Menü-Knopf
{
  const p = await spiel({ kapitel: 6, fertig: true, missionen: [] }, { handy: true });
  const r = await welt(p, () => { const o = window.spiel.scene.getScene('Oberflaeche'); return { kx: o.kartenKnopf.x, ky: o.kartenKnopf.y, my: o.menueKnopf.y, b: o.scale.width, sichtbar: o.kartenKnopf.visible }; });
  pruefe(r.sichtbar && r.kx < r.b && r.ky - r.my >= 56, `Karten-Knopf hochkant: unter dem Menü-Knopf (${JSON.stringify(r)})`);
  await p.screenshot({ path: `${process.env.BILDER || 'test-bilder'}/karten-knopf-hochkant.png` }).catch(() => {});
  await p.context().close();
}
// 9. Glockenspiel: zuerst ohne Pfeil, nach einer falschen Glocke zeigt der Pfeil die richtige; zweites Lied folgt von selbst
const ALTE_MISSIONEN = ['damm', 'post', 'schafe', 'nebel', 'muehle', 'troll', 'kuchen', 'winter'];
{
  const p = await spiel({ kapitel: 6, fertig: true, missionen: ALTE_MISSIONEN, orteBesucht: ['glockenwiese'], ereignisse: ['glockenwiese:beimBetreten'], ort: { karte: 'glockenwiese', x: 232, y: 140 } });
  await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); w.interagiere(w.figuren.find((f) => f.buchstabe === 'b')); });
  await p.waitForFunction(() => { const m = window.spiel.scene.getScene('Welt').melodie; return m && !m.spielt; }, null, { timeout: 30000 });
  pruefe(await welt(p, () => window.spiel.scene.getScene('Welt').pfeilZiel() === null), 'Glockenspiel: zuerst selber zuhören, kein Pfeil');
  await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); w.laeuteGlocke(w.dinge.find((d) => d.typ === 'glocke' && d.klang === 3)); });
  await p.waitForFunction(() => { const w = window.spiel.scene.getScene('Welt'); return w.melodie?.falsch && !w.melodie.spielt && !w.zwischenszene; }, null, { timeout: 30000 });
  pruefe(await welt(p, () => window.spiel.scene.getScene('Welt').pfeilZiel()?.ding?.klang === 0), 'Glockenspiel: nach einer falschen Glocke zeigt der Pfeil die erste richtige');
  for (const k of [0, 1, 2]) {
    await p.evaluate((nr) => { const w = window.spiel.scene.getScene('Welt'); w.laeuteGlocke(w.dinge.find((d) => d.typ === 'glocke' && d.klang === nr)); }, k);
    await warte(200);
  }
  await p.waitForFunction(() => { const w = window.spiel.scene.getScene('Welt'); return w.stand.fortschritt['glockenwiese:b'] === 1 && w.melodie?.folge.length === 4; }, null, { timeout: 30000 });
  pruefe(true, 'Glockenspiel: erstes Lied geschafft, das zweite (4 Töne) wird gleich vorgespielt');
  await p.context().close();
}
// 10. Spuren folgen: Wuschel taucht am Ende der Spur auf und bleibt nach dem Neuladen sichtbar
{
  const p = await spiel({ kapitel: 6, fertig: true, missionen: [...ALTE_MISSIONEN, 'glocken'], orteBesucht: ['herbstwald'], ereignisse: ['herbstwald:beimBetreten'], ort: { karte: 'herbstwald', x: 104, y: 236 } });
  const vorher = await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); const hund = w.figuren.find((f) => f.buchstabe === 'w'); w.interagiere(w.figuren.find((f) => f.buchstabe === 'r')); return hund.versteckt; });
  await p.waitForFunction(() => { const w = window.spiel.scene.getScene('Welt'); return w.spurensuche && !w.zwischenszene; }, null, { timeout: 30000 });
  const r = await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); return { pfeil: w.pfeilZiel(), spuren: w.spurensuche.bilder.length }; });
  pruefe(vorher && r.pfeil === null && r.spuren > 20, `Spuren: Wuschel ist versteckt, Spuren sind da, kein Pfeil (${r.spuren} Pfoten)`);
  await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); const z = w.spurensuche.ziel; w.held.setPosition(z.bild.x, z.bild.y + 14); });
  await p.waitForFunction(() => window.spiel.scene.getScene('Welt').stand.erfuellt.includes('herbstwald:r'), null, { timeout: 30000 });
  const nach = await welt(p, () => { const w = window.spiel.scene.getScene('Welt'); w.sichern(); const hund = w.figuren.find((f) => f.buchstabe === 'w'); return !hund.versteckt; });
  pruefe(nach, 'Spuren: am Ende der Spur springt Wuschel hervor');
  await p.context().close();
  const p2 = await spiel({ kapitel: 6, fertig: true, missionen: [...ALTE_MISSIONEN, 'glocken'], orteBesucht: ['herbstwald'], ereignisse: ['herbstwald:beimBetreten'], erfuellt: ['herbstwald:r', 'herbstwald:p', 'herbstwald:f'], ort: { karte: 'herbstwald', x: 104, y: 236 } });
  const r2 = await welt(p2, () => { const w = window.spiel.scene.getScene('Welt'); const hund = w.figuren.find((f) => f.buchstabe === 'w'); return { sichtbar: !hund.versteckt, pfeil: w.pfeilZiel()?.ding?.buchstabe }; });
  pruefe(r2.sichtbar && r2.pfeil === 'w', `Spuren: nach dem Neuladen ist Wuschel da und der Pfeil zeigt zu ihm (${JSON.stringify(r2)})`);
  await p2.context().close();
}
pruefe(fehler.length === 0, `keine Fehler im Browser${fehler.length ? `: ${fehler.join(' | ')}` : ''}`);
await browser.close();
