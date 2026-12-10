import { baueHeld, baueFigur, alsTextur } from './figuren-baukasten.js';
import { baueDrache, baueTier, baueAugen, baueFlugDrache, baueTroll } from './drache.js';
import { FIGUREN_AUSSEHEN } from './figuren-liste.js';
import { KLEIDER } from '../levels/missionen.js';

// Alle Bilder des Grossen Zwergs als Texturen anlegen (einmalig beim Start)
// kleid: welche Kleidung der Grosse Zwerg trägt (siehe KLEIDER in src/levels/missionen.js)
let heldKleid = null;
export function heldTexturen(scene, kleid = 'standard') {
  if (scene.textures.exists('held_unten_steh0') && heldKleid === kleid) return;
  const neu = !scene.textures.exists('held_unten_steh0');
  for (const key of scene.textures.getTextureKeys()) if (key.startsWith('held_')) scene.textures.remove(key);
  heldKleid = kleid;
  for (const [key, ebene] of Object.entries(baueHeld(KLEIDER[kleid]?.farben))) alsTextur(scene, key, ebene);
  if (!neu) return;
  // Vorschaubilder der Kleider (fürs Missionsbrett)
  for (const [name, k] of Object.entries(KLEIDER)) alsTextur(scene, `kleid_${name}`, baueHeld(k.farben).held_unten_jubeln);
  alsTextur(scene, 'drachenaugen', baueAugen());
  for (let i = 0; i < 3; i++) alsTextur(scene, `flugdrache${i}`, baueFlugDrache(i));
}

// Zubehör von Füürio (Halstuch, Sattel …), verdient mit Missionen. Steht im Spielstand unter «fueurio».
let fueurioZubehoer = [];
export function setzeFueurio(liste = []) { fueurioZubehoer = [...liste].sort(); }
const zubehoerKuerzel = (liste) => (liste.length ? `${liste.map((z) => z[0]).join('')}_` : '');

// Flug-Drache mit dem aktuellen Zubehör; gibt den Namens-Anfang zurück (+ 0, 1, 2 für die Flügel)
export function flugDracheTexturen(scene) {
  const vorsilbe = `flugdrache${zubehoerKuerzel(fueurioZubehoer)}`;
  if (!scene.textures.exists(`${vorsilbe}0`)) for (let i = 0; i < 3; i++) alsTextur(scene, `${vorsilbe}${i}`, baueFlugDrache(i, fueurioZubehoer));
  return vorsilbe;
}

// Grösse einer Figur: wo die Füsse sind und wie viele Felder sie belegt
export function figurMasse(name) {
  if (name === 'drache') return { fussY: 58 / 60, felderB: 3, felderH: 2, schatten: 2.4 };
  if (name === 'troll') return { fussY: 51 / 52, felderB: 3, felderH: 2, schatten: 2 };
  return { fussY: 34 / 36, felderB: 1, felderH: 1, schatten: 0.7 };
}

// Bilder einer Figur anlegen; gibt den Namens-Anfang zurück, z.B. "fig_mama_" (+ steh0, reden, …)
// zustand: nur beim Drachen ('ernst' oder 'froh')
export function figurTexturen(scene, name, zustand, zubehoer = fueurioZubehoer) {
  const vorsilbe = name === 'drache' ? `fig_drache_${zustand || 'ernst'}_${zubehoerKuerzel(zubehoer)}` : name === 'troll' ? `fig_troll_${zustand || 'weh'}_` : `fig_${name}_`;
  if (scene.textures.exists(`${vorsilbe}steh0`)) return vorsilbe;
  let bilder;
  if (name === 'drache') bilder = baueDrache(zustand || 'ernst', zubehoer);
  else if (name === 'pony' || name === 'hund') bilder = baueTier(name);
  else if (name === 'troll') bilder = baueTroll(zustand || 'weh');
  else {
    const aussehen = FIGUREN_AUSSEHEN[name];
    if (!aussehen) throw new Error(`Unbekanntes Aussehen: ${name} (siehe src/grafik/figuren-liste.js)`);
    bilder = baueFigur(aussehen);
  }
  for (const [bild, ebene] of Object.entries(bilder)) alsTextur(scene, vorsilbe + bild, ebene);
  return vorsilbe;
}
