import Phaser from 'phaser';
import { mittig } from '../systeme/bildschirm.js';
import { stil } from '../systeme/schrift.js';
import { spiele } from '../systeme/ton.js';
import { sprich, verstummen } from '../systeme/stimme.js';
import { MISSIONEN, belohnungVon, missionFrei } from '../levels/missionen.js';
import { starteMission } from '../systeme/missionen.js';

// DAS MISSIONSBRETT: Karten mit Bildern. Einmal antippen = vorlesen, nochmals antippen (oder «Los!») = starten.
// Gesperrte Missionen (Schloss) werden frei, sobald die Missionen davor geschafft sind.
export class Missionen extends Phaser.Scene {
  constructor() { super('Missionen'); }

  create() {
    mittig(this, 720);
    const stand = this.registry.get('stand');
    const erledigt = stand.missionen || [];
    this.gewaehlt = -1;
    this.startet = false;
    this.losKnopf = null;

    // Klick neben das Brett schliesst es wieder
    const fenster = new Phaser.Geom.Rectangle(120, 30, 720, 485);
    this.add.rectangle(480, 270, 4000, 3000, 0x0d0a14, 0.75).setInteractive()
      .on('pointerdown', (p) => { if (!fenster.contains(p.worldX, p.worldY)) this.schliessen(); });
    const g = this.add.graphics();
    g.fillStyle(0x6a3a1e, 1).fillRoundedRect(fenster.x, fenster.y, fenster.width, fenster.height, 20);
    g.lineStyle(6, 0xf2c94c).strokeRoundedRect(fenster.x, fenster.y, fenster.width, fenster.height, 20);
    this.add.text(480, 62, 'Missionen der Garde', stil(32, '#f2c94c', { strokeThickness: 8 })).setOrigin(0.5);

    // Karten in zwei Reihen. Gesperrte Missionen zeigen ein Schloss (Freischalten siehe missionFrei)
    this.spalten = Math.max(2, Math.ceil(MISSIONEN.length / 2));
    const breite = Math.min(150, Math.floor(680 / this.spalten) - 14), abstand = breite + 14;
    const x0 = 480 - ((this.spalten - 1) * abstand) / 2;
    this.karten = MISSIONEN.map((m, i) => this.karte(x0 + (i % this.spalten) * abstand, 182 + Math.floor(i / this.spalten) * 178, breite, m,
      erledigt.includes(m.id), !missionFrei(m, erledigt)));

    const n = MISSIONEN.length;
    this.input.keyboard.on('keydown-ESC', () => this.schliessen());
    this.input.keyboard.on('keydown-LEFT', () => this.waehle(Math.max(0, this.gewaehlt - 1)));
    this.input.keyboard.on('keydown-RIGHT', () => this.waehle(Math.min(n - 1, this.gewaehlt + 1)));
    this.input.keyboard.on('keydown-UP', () => this.waehle(Math.max(0, this.gewaehlt - this.spalten)));
    this.input.keyboard.on('keydown-DOWN', () => this.waehle(Math.min(n - 1, Math.max(0, this.gewaehlt) + this.spalten)));
    this.input.keyboard.on('keydown-ENTER', () => this.los());
    this.input.keyboard.on('keydown-SPACE', () => this.los());
    this.input.gamepad?.on('down', (pad, k) => {
      if (k.index === 1 || k.index === 9) this.schliessen();
      else if (k.index === 0) this.los();
      else if (k.index === 14) this.waehle(Math.max(0, this.gewaehlt - 1));
      else if (k.index === 15) this.waehle(Math.min(n - 1, this.gewaehlt + 1));
      else if (k.index === 12) this.waehle(Math.max(0, this.gewaehlt - this.spalten));
      else if (k.index === 13) this.waehle(Math.min(n - 1, Math.max(0, this.gewaehlt) + this.spalten));
    });

    const offen = MISSIONEN.some((m) => !erledigt.includes(m.id));
    sprich(offen ? 'Welche Mission machen wir? Tipp auf ein Bild!' : 'Alle Missionen geschafft! Du kannst sie nochmals spielen. Bald gibt es neue.', { hoehe: 0.75 });
  }

  karte(x, y, breite, m, fertig, gesperrt) {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const hoehe = 166;
    const male = (aktiv) => {
      g.clear();
      g.fillStyle(0x1b1420, 0.5).fillRoundedRect(-breite / 2 + 4, -hoehe / 2 + 6, breite, hoehe, 14);
      g.fillStyle(gesperrt ? 0x8a7a64 : 0xf4ead0, 1).fillRoundedRect(-breite / 2, -hoehe / 2, breite, hoehe, 14);
      g.lineStyle(aktiv ? 7 : 4, aktiv ? 0xffffff : 0x9a6d1c).strokeRoundedRect(-breite / 2, -hoehe / 2, breite, hoehe, 14);
    };
    male(false);
    c.add(g);
    const bild = this.add.image(0, -42, m.bild);
    bild.setScale(Math.min(4, 58 / Math.max(bild.width, bild.height)));
    c.add(bild);
    if (gesperrt) {
      // Schloss: Bild dunkel, darüber ein goldenes Vorhängeschloss
      bild.setTint(0x3a3040);
      const s = this.add.graphics();
      s.lineStyle(6, 0xc8a040).strokeCircle(0, -48, 13);
      s.fillStyle(0xe0b23c).fillRoundedRect(-19, -46, 38, 30, 6).lineStyle(3, 0x6a4a10).strokeRoundedRect(-19, -46, 38, 30, 6);
      s.fillStyle(0x3a2a10).fillCircle(0, -34, 4).fillRect(-2, -34, 4, 10);
      c.add(s);
      c.add(this.add.text(0, 30, m.titel, stil(16, '#3a2a18', { align: 'center', strokeThickness: 0, wordWrap: { width: breite - 16 } })).setOrigin(0.5).setAlpha(0.6));
    } else {
      this.tweens.add({ targets: bild, y: -47, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      c.add(this.add.text(0, 16, m.titel, stil(16, '#3a2a18', { align: 'center', strokeThickness: 0, wordWrap: { width: breite - 16 } })).setOrigin(0.5));
      // Belohnung unten in einem kleinen goldenen Rahmen
      const b = belohnungVon(m);
      c.add(this.add.graphics().fillStyle(0xf2c94c, 0.35).fillRoundedRect(-30, 38, 60, 40, 8));
      const bb = this.add.image(0, 58, b.bild);
      bb.setScale(Math.min(2, 36 / Math.max(bb.width, bb.height)));
      c.add(bb);
    }
    if (fertig) {
      const haken = this.add.circle(breite / 2 - 16, -hoehe / 2 + 16, 16, 0x3f8a44).setStrokeStyle(3, 0xffffff);
      c.add(haken);
      c.add(this.add.text(breite / 2 - 16, -hoehe / 2 + 16, '✓', stil(22)).setOrigin(0.5));
    }
    c.setSize(breite, hoehe).setInteractive({ useHandCursor: true });
    const i = MISSIONEN.indexOf(m);
    c.on('pointerdown', () => (this.gewaehlt === i ? this.los() : this.waehle(i)));
    return { c, male, m, gesperrt };
  }

  waehle(i) {
    if (i < 0 || i === this.gewaehlt) return;
    this.gewaehlt = i;
    spiele('knopf');
    this.karten.forEach((k, j) => { k.male(j === i); k.c.setScale(j === i ? 1.06 : 1); });
    const k = this.karten[i], m = k.m;
    this.losKnopf?.destroy();
    this.losKnopf = null;
    verstummen();
    if (k.gesperrt) {
      this.tweens.add({ targets: k.c, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => k.c.setAngle(0) });
      sprich('Diese Mission ist noch zu. Schafft zuerst die Missionen ohne Schloss!', { hoehe: 0.75 });
      return;
    }
    this.losKnopf = this.add.container(480, 490);
    const g = this.add.graphics().fillStyle(0x3f8a44).fillRoundedRect(-70, -22, 140, 44, 14).lineStyle(4, 0xf2c94c).strokeRoundedRect(-70, -22, 140, 44, 14);
    this.losKnopf.add([g, this.add.text(0, 0, 'Los!', stil(26)).setOrigin(0.5)]);
    this.losKnopf.setSize(140, 44).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.los());
    this.tweens.add({ targets: this.losKnopf, scale: 1.08, duration: 400, yoyo: true, repeat: -1 });
    sprich(`${m.titel}. ${m.text}`, { hoehe: 0.75 });
  }

  los() {
    if (this.gewaehlt < 0) { this.waehle(Math.max(0, this.karten.findIndex((k) => !k.gesperrt))); return; }
    if (this.startet || this.karten[this.gewaehlt].gesperrt) return;
    this.startet = true;
    spiele('tuer');
    const id = MISSIONEN[this.gewaehlt].id;
    this.cameras.main.fadeOut(400);
    this.cameras.main.once('camerafadeoutcomplete', () => starteMission(this, id));
  }

  schliessen() {
    if (this.startet) return;
    verstummen();
    this.scene.resume('Welt');
    this.scene.stop();
  }
}
