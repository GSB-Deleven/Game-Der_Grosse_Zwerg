import Phaser from 'phaser';
import { beiGroesse, zoomFuer } from '../systeme/bildschirm.js';
import { stil } from '../systeme/schrift.js';
import { knopf } from '../systeme/knopf.js';
import { spiele } from '../systeme/ton.js';
import { spieleMusik } from '../systeme/musik.js';
import { sprich, verstummen } from '../systeme/stimme.js';
import { sichere, ladeEinstellungen } from '../systeme/speichern.js';
import { heldTexturen } from '../grafik/figur-texturen.js';
import { reisekarteTexturen } from '../grafik/reisekarte.js';
import { ORTE, WEGE, reiseWeg, ankunft, bekannteOrte } from '../levels/reisekarte.js';
import { starteMission } from '../systeme/missionen.js';

// DIE REISE: Zwischen zwei Orten läuft der Grosse Zwerg ein paar Sekunden über die gemalte Karte.
// Antippen (oder eine Taste) lässt ihn rennen. Ab der Ehrengarde kann man die Karte auch selber öffnen
// (frei: true) und einen besuchten Ort antippen: Der Name wird vorgelesen und der Zwerg läuft hin.
//
// Daten:  { von, nach, weiter: { szene, daten } }          – unterwegs zu einem Ort
//         { frei: true, von, zurueck: { karte, pos } }       – Karte selber öffnen

const SKALA = 4;              // ein Karten-Punkt = 4 Spiel-Punkte (960 x 540)
const TEMPO = 26;             // Karten-Punkte pro Sekunde beim Gehen
const RENNEN = 4;             // so viel schneller nach dem Antippen
const MIN_DAUER = 2200, MAX_DAUER = 4200;
const SCHNELL = typeof location !== 'undefined' && new URLSearchParams(location.search).has('schnell');

export class Reise extends Phaser.Scene {
  constructor() { super('Reise'); }

  init(daten) {
    this.daten = daten || {};
    this.frei = !!this.daten.frei;
    this.von = this.daten.von;
    this.nach = this.daten.nach || null;
    this.weg = null;
    this.tempo = SCHNELL ? RENNEN * 2 : 1;
    this.unterwegs = false;
    this.fertig = false;
    this.gewaehlt = -1;
    this.blick = false;
    this.stickGekippt = false;
    this.gesperrt = false; // kurz nach «Da sind wir doch schon!»: keine neue Auswahl
    this.rahmenSoll = null;
    this.ziele = null; this.zurueckKnopf = null; this.hinweis = null; this.auswahlRahmen = null; this.auswahlPfeil = null; this.gezogen = 0;
  }

  create() {
    const stand = this.registry.get('stand');
    heldTexturen(this, stand.kleid || 'standard');
    reisekarteTexturen(this);
    spieleMusik('dorf');

    // Tisch rundherum (auf breiten oder hohen Bildschirmen sichtbar) und die Karte selbst
    this.add.rectangle(480, 270, 5000, 4000, 0x2a1c14);
    for (let i = 0; i < 40; i++) this.add.rectangle(480, -1400 + i * 80, 5000, 3, 0x22160f);
    this.add.image(0, 0, 'reise_karte').setOrigin(0, 0).setScale(SKALA);

    // Welche Orte kennt man schon? Unterwegs ist der Startort sicher bekannt, das Ziel wird beim Ankommen entdeckt.
    this.bekannt = bekannteOrte(stand);
    if (this.von) this.bekannt.add(this.von);
    this.missionen = stand.missionen || [];
    this.sichtbar = (o) => (ORTE[o].mission ? this.missionen.includes(ORTE[o].mission) : this.bekannt.has(o));

    this.wegeGrafik = this.add.graphics();
    this.maleWege();
    this.orte = {};
    for (const [id, o] of Object.entries(ORTE)) this.baueOrt(id, o, stand);

    // Der Grosse Zwerg
    const start = ORTE[this.von] || ORTE.zuhause;
    this.held = this.add.image(start.x * SKALA, start.y * SKALA, 'held_unten_steh0').setOrigin(0.5, 46 / 48).setScale(1.6).setDepth(50);
    this.heldSchatten = this.add.ellipse(this.held.x, this.held.y - 2, 30, 9, 0x000000, 0.3).setDepth(49);
    this.laufZeit = 0;

    // Text oben (wird auch vorgelesen)
    this.schild = this.add.container(480, 40).setDepth(100);
    this.schildBg = this.add.graphics();
    this.schildText = this.add.text(0, 0, '', stil(30, '#ffffff', { strokeThickness: 7 })).setOrigin(0.5);
    this.schild.add([this.schildBg, this.schildText]);
    this.ui = [this.schild];

    if (this.frei) this.starteAuswahl();
    else this.time.delayedCall(350, () => this.losGehen(this.nach));

    // Antippen / Tasten: unterwegs rennt der Zwerg schneller
    this.input.on('pointerdown', () => { this.gezogen = 0; if (this.unterwegs) this.renne(); });
    // Hochkant ist die Karte grösser als der Bildschirm: mit dem Finger verschieben
    this.input.on('pointermove', (p) => {
      if (!p.isDown || !this.hochkant || this.unterwegs) return;
      const cam = this.cameras.main;
      this.gezogen += Math.abs(p.x - p.prevPosition.x) + Math.abs(p.y - p.prevPosition.y);
      if (this.gezogen < 10) return;
      cam.stopFollow();
      cam.scrollX -= (p.x - p.prevPosition.x) / cam.zoom;
      cam.scrollY -= (p.y - p.prevPosition.y) / cam.zoom;
    });
    // Gehaltene Tasten wiederholen sich von selbst: das zählt nicht als neues Drücken
    const taste = (e) => { if (e?.repeat) return; if (this.unterwegs) this.renne(); else if (this.frei) this.waehleLos(); };
    for (const k of ['SPACE', 'ENTER', 'E']) this.input.keyboard.on(`keydown-${k}`, taste);
    this.input.keyboard.on('keydown-ESC', () => { if (this.frei && !this.unterwegs) this.zurueck(); });
    // Pfeiltasten oder WASD: der gelbe Rahmen springt zum nächsten Ort in diese Richtung
    for (const [tasten, dx, dy] of [[['LEFT', 'A'], -1, 0], [['RIGHT', 'D'], 1, 0], [['UP', 'W'], 0, -1], [['DOWN', 'S'], 0, 1]]) {
      for (const k of tasten) this.input.keyboard.on(`keydown-${k}`, (e) => { if (!e?.repeat) this.richtung(dx, dy); });
    }
    this.input.gamepad?.on('down', (pad, k) => {
      if (this.unterwegs) { this.renne(); return; }
      if (!this.frei) return;
      if (k.index === 1 || k.index === 9) this.zurueck();
      else if (k.index === 0) this.waehleLos();
      else if (k.index === 14) this.richtung(-1, 0);
      else if (k.index === 15) this.richtung(1, 0);
      else if (k.index === 12) this.richtung(0, -1);
      else if (k.index === 13) this.richtung(0, 1);
    });
    this.events.once('shutdown', () => verstummen());
    this.richteKamerasEin();
    this.cameras.main.fadeIn(350); this.uiCam.fadeIn(350);
  }

  // Zwei Kameras: eine für die Karte (hochkant grösser, folgt dem Zwerg), eine für Schild und Knöpfe
  richteKamerasEin() {
    const cam = this.cameras.main;
    this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.uiCam.ignore(this.children.list.filter((o) => !this.ui.includes(o)));
    cam.ignore(this.ui);
    this.events.once('shutdown', () => { this.uiCam = null; });
    beiGroesse(this, () => {
      const w = this.scale.width, h = this.scale.height, z = zoomFuer(this);
      // Schild und Knopf: hochkant nur so klein wie nötig, damit man den Text noch lesen kann
      const zu = Math.min(1, w / 620, h / 540);
      const rx = (w / zu - 960) / 2, ry = (h / zu - 540) / 2;
      this.uiCam.setSize(w, h).setZoom(zu).centerOn(480, 270);
      this.schild.setPosition(480, 40 - ry);
      this.zurueckKnopf?.setPosition(90 - rx, 500 + ry);
      this.hinweis?.setPosition(480, 92 - ry);
      this.hochkant = h > w * 1.2;
      if (this.hochkant) {
        const zoom = Math.max(z, (h * 0.62) / 540), sichtH = h / zoom;
        // Karte senkrecht in der Mitte, waagrecht mit dem Zwerg mitlaufen
        cam.setZoom(zoom).setBounds(0, Math.min(0, (540 - sichtH) / 2), 960, Math.max(540, sichtH));
        cam.startFollow(this.held, true, 0.15, 0.15);
      } else {
        cam.stopFollow(); cam.removeBounds(); cam.setZoom(z).centerOn(480, 270);
      }
    });
  }

  zeigeText(text) {
    this.schildText.setText(text);
    const b = this.schildText.width + 48;
    this.schildBg.clear().fillStyle(0x2a1c14, 0.9).fillRoundedRect(-b / 2, -30, b, 60, 16)
      .lineStyle(4, 0xf2c94c).strokeRoundedRect(-b / 2, -30, b, 60, 16);
    this.schild.setScale(0.8).setAlpha(1);
    this.tweens.add({ targets: this.schild, scale: 1, duration: 250, ease: 'Back.easeOut' });
    sprich(text, { hoehe: 0.75 });
  }

  // Gepunktete Wege zwischen Orten, die man kennt (Punkte im Karten-Raster, damit es pixelig bleibt)
  maleWege(extra = null) {
    const g = this.wegeGrafik.clear();
    const strecken = [];
    for (const [a, b, knick] of WEGE) {
      if (this.sichtbar(a) && this.sichtbar(b)) strecken.push([[ORTE[a].x, ORTE[a].y], ...(knick ? [knick] : []), [ORTE[b].x, ORTE[b].y]]);
    }
    if (extra) strecken.push(extra);
    for (const punkte of strecken) {
      for (let i = 0; i < punkte.length - 1; i++) {
        const [ax, ay] = punkte[i], [bx, by] = punkte[i + 1];
        const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 3));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(ax + ((bx - ax) * k) / n), y = Math.round(ay + ((by - ay) * k) / n);
          g.fillStyle(0x3b2616, 1).fillRect(x * SKALA - 1, y * SKALA - 1, SKALA + 2, SKALA + 2);
          g.fillStyle(0xf4e8c8, 1).fillRect(x * SKALA, y * SKALA, SKALA, SKALA);
        }
      }
    }
  }

  baueOrt(id, o, stand) {
    const x = o.x * SKALA, y = o.y * SKALA;
    let bildName = `reise_ort_${id}`;
    if (id === 'zuhause') bildName = `reise_ort_zuhause${Math.min(stand.haus || 0, 3)}`;
    const punkt = this.add.image(x, y + 2, 'reise_punkt').setScale(SKALA).setDepth(9);
    const bild = this.add.image(x, y, bildName).setOrigin(0.5, 1).setScale(SKALA).setDepth(10 + y / 1000);
    const fahne = o.mission ? this.add.image(x + bild.displayWidth / 2, y - 4, 'reise_fahne').setOrigin(0, 1).setScale(SKALA * 0.8).setDepth(11) : null;
    const wolke = o.mission ? null : this.add.image(x, y - 10, 'reise_wolke').setScale(SKALA * 0.9).setDepth(30);
    const ort = { id, o, punkt, bild, fahne, wolke };
    if (wolke) this.tweens.add({ targets: wolke, x: x + 6, duration: 1800 + Math.random() * 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (fahne) this.tweens.add({ targets: fahne, scaleX: SKALA * 0.65, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.orte[id] = ort;
    this.zeigeOrt(ort, this.sichtbar(id));
  }

  zeigeOrt(ort, sichtbar) {
    ort.bild.setVisible(sichtbar || !ort.o.mission);
    ort.punkt.setVisible(sichtbar);
    ort.fahne?.setVisible(sichtbar);
    ort.wolke?.setVisible(!sichtbar);
  }

  // Nebel weg: ein neuer Ort ist entdeckt
  entdecke(id) {
    const ort = this.orte[id];
    if (!ort || this.sichtbar(id)) return;
    this.bekannt.add(id);
    ort.punkt.setVisible(true);
    if (ort.wolke) {
      spiele('stern');
      this.tweens.add({ targets: ort.wolke, alpha: 0, scale: SKALA * 1.6, duration: 600, onComplete: () => ort.wolke.setVisible(false) });
    }
    this.maleWege();
  }

  // -------------------------------------------------------------------------
  // LAUFEN
  // -------------------------------------------------------------------------
  losGehen(ziel) {
    const punkte = reiseWeg(this.von, ziel);
    if (!punkte || this.von === ziel) { this.angekommen(ziel); return; }
    if (this.hochkant) this.cameras.main.startFollow(this.held, true, 0.15, 0.15);
    // Ein Missionsort ist erst nach der Mission auf der Karte: unterwegs dorthin sieht man ihn schon (nicht ins Leere laufen)
    if (this.orte[ziel]?.o.mission) this.orte[ziel].bild.setVisible(true);
    this.nach = ziel;
    this.punkte = punkte.map(([x, y]) => [x * SKALA, y * SKALA]);
    this.stuecke = [];
    let laenge = 0;
    for (let i = 0; i < this.punkte.length - 1; i++) {
      const l = Math.hypot(this.punkte[i + 1][0] - this.punkte[i][0], this.punkte[i + 1][1] - this.punkte[i][1]);
      this.stuecke.push(l); laenge += l;
    }
    this.laenge = laenge;
    // So schnell, dass jede Reise zwischen MIN_DAUER und MAX_DAUER dauert
    const dauer = Phaser.Math.Clamp((laenge / SKALA / TEMPO) * 1000, MIN_DAUER, MAX_DAUER);
    this.geschwindigkeit = laenge / dauer; // Spiel-Punkte pro ms
    this.strecke = 0;
    this.unterwegs = true;
    this.maleWege(punkte);
    this.zeigeText(ORTE[ziel].hin || ORTE[ziel].name);
  }

  renne() {
    if (!this.unterwegs || this.tempo >= RENNEN) return;
    this.tempo = RENNEN;
    spiele('knopf');
  }

  update(zeit, delta) {
    this.pruefeStick();
    if (!this.unterwegs) {
      // Stehen und atmen
      if (this.held && !this.fertig && !this.blick) this.held.setTexture(`held_unten_steh${Math.floor(zeit / 600) % 2}`).setFlipX(false);
      return;
    }
    this.strecke = Math.min(this.laenge, this.strecke + this.geschwindigkeit * this.tempo * delta);
    let rest = this.strecke, i = 0;
    while (i < this.stuecke.length - 1 && rest > this.stuecke[i]) { rest -= this.stuecke[i]; i++; }
    const [ax, ay] = this.punkte[i], [bx, by] = this.punkte[i + 1];
    const t = this.stuecke[i] ? Math.min(1, rest / this.stuecke[i]) : 1;
    this.held.setPosition(ax + (bx - ax) * t, ay + (by - ay) * t);
    this.heldSchatten.setPosition(this.held.x, this.held.y - 2);
    // Blickrichtung und Laufbild
    this.laufZeit += delta * this.tempo;
    const phase = Math.floor(this.laufZeit / 110) % 6;
    const dx = bx - ax, dy = by - ay;
    if (Math.abs(dx) > Math.abs(dy) * 0.8) { this.held.setTexture(`held_seite_lauf${phase}`).setFlipX(dx < 0); }
    else { this.held.setTexture(`held_${dy < 0 ? 'oben' : 'unten'}_lauf${phase}`).setFlipX(false); }
    if (this.strecke >= this.laenge) { this.unterwegs = false; this.angekommen(this.nach); }
  }

  angekommen(ziel) {
    if (this.fertig) return;
    this.fertig = true;
    this.held.setTexture('held_unten_jubeln').setFlipX(false);
    const neu = !this.sichtbar(ziel) && !ORTE[ziel].mission;
    this.entdecke(ziel);
    spiele(neu ? 'herz' : 'tuer');
    this.zeigeText(ORTE[ziel].name);
    const warten = SCHNELL ? 200 : neu ? 1500 : 900;
    this.time.delayedCall(warten, () => this.weiterGehen(ziel));
  }

  weiterGehen(ziel) {
    sichere(this.registry);
    this.cameras.main.fadeOut(350); this.uiCam?.fadeOut(350);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      verstummen();
      if (this.frei) {
        const o = ORTE[ziel];
        // Den eigenen Ort gewählt: einfach zurück (eine laufende Mission dabei nicht neu starten)
        if (ziel === this.von && this.daten.zurueck) { this.scene.start('Welt', this.daten.zurueck); return; }
        if (o.mission) { starteMission(this, o.mission, { ohneReise: true }); return; }
        this.scene.start('Welt', ankunft(ziel));
      } else {
        const w = this.daten.weiter || { szene: 'Welt', daten: ankunft(ziel) };
        this.scene.start(w.szene, w.daten);
      }
    });
  }

  // -------------------------------------------------------------------------
  // SELBER REISEN (ab der Ehrengarde)
  // -------------------------------------------------------------------------
  starteAuswahl() {
    this.ziele = Object.keys(ORTE).filter((id) => this.sichtbar(id) && (ORTE[id].mission || ankunft(id)));
    for (const id of this.ziele) {
      const ort = this.orte[id];
      const zone = this.add.zone(ort.o.x * SKALA, ort.o.y * SKALA - 24, 84, 84).setInteractive({ useHandCursor: true }).setDepth(60);
      zone.on('pointerup', (zeiger) => { if (this.gezogen < 10) this.tippeOrt(this.naechsterOrt(zeiger, id)); });
      this.tweens.add({ targets: ort.punkt, scale: SKALA * 1.3, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    // Gut sichtbare Auswahl für Tastatur und Controller: dicker gelber Rahmen und der gelbe Pfeil darüber
    this.auswahlRahmen = this.add.graphics().setDepth(55);
    this.auswahlRahmen.lineStyle(10, 0x1b1420, 0.9).strokeRoundedRect(-50, -50, 100, 100, 16);
    this.auswahlRahmen.lineStyle(6, 0xf2c94c, 1).strokeRoundedRect(-50, -50, 100, 100, 16);
    this.pulsiereRahmen();
    this.auswahlPfeil = this.add.image(0, 0, 'pfeil').setScale(3.4).setDepth(56);
    this.tweens.add({ targets: this.auswahlPfeil, y: '+=10', duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.zurueckKnopf = knopf(this, 90, 500, { text: 'Zurück', breite: 150, hoehe: 54, groesse: 24, farbe: 0x5c5460 }, () => this.zurueck()).setDepth(100);
    this.ui.push(this.zurueckKnopf);
    // Hinweis für Eltern (Kinder hören es vorgelesen)
    const einst = ladeEinstellungen();
    const touch = einst.touch === 'an' || (einst.touch !== 'aus' && this.sys.game.device.input.touch);
    this.hinweis = this.add.text(480, 92, touch ? 'Tippe auf einen Ort, dann reist der Zwerg dorthin' : 'Pfeiltasten / WASD: aussuchen · Leertaste / Enter: losgehen', stil(16, '#f4e8c8', { strokeThickness: 0, backgroundColor: '#2a1c14', padding: { x: 10, y: 4 } })).setOrigin(0.5, 0.5).setDepth(100).setAlpha(0.92);
    this.ui.push(this.hinweis);
    // Am Anfang steht der Rahmen dort, wo der Zwerg gerade ist
    this.markiere(Math.max(0, this.ziele.indexOf(this.von)), { still: true });
    this.zeigeText('Wohin reisen wir?');
  }

  pulsiereRahmen() {
    this.auswahlRahmen.setScale(1);
    this.tweens.add({ targets: this.auswahlRahmen, scale: 1.08, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // Welcher wählbare Ort liegt am nächsten beim Finger? (Die Tippflächen von Schloss und Schlossgarten überlappen)
  naechsterOrt(zeiger, sonst) {
    const p = zeiger.positionToCamera(this.cameras.main);
    let beste = sonst, wert = Infinity;
    for (const id of this.ziele) {
      const o = ORTE[id];
      const d = Math.hypot(o.x * SKALA - p.x, o.y * SKALA - 24 - p.y);
      if (d < wert && d < 70) { wert = d; beste = id; }
    }
    return beste;
  }

  // Nächster Ort in einer Richtung (Pfeiltasten, WASD, Steuerkreuz, Stick)
  richtung(dx, dy) {
    if (!this.frei || this.unterwegs || this.fertig || this.gesperrt || !this.ziele?.length) return;
    const jetzt = ORTE[this.ziele[this.gewaehlt]] || ORTE[this.von];
    let beste = -1, wert = Infinity;
    this.ziele.forEach((id, i) => {
      if (i === this.gewaehlt) return;
      const o = ORTE[id];
      const vx = o.x - jetzt.x, vy = o.y - jetzt.y;
      const vor = vx * dx + vy * dy;          // wie weit in die gewünschte Richtung
      const quer = Math.abs(vx * dy - vy * dx); // wie weit daneben
      if (vor <= 2 || quer > vor * 2.2) return;
      const w = vor + quer * 1.8;
      if (w < wert) { wert = w; beste = i; }
    });
    if (beste < 0) {
      // kein Ort in dieser Richtung: der Rahmen wackelt kurz und steht danach wieder genau an seinem Platz
      spiele('tuer');
      const soll = this.rahmenSoll || { x: this.auswahlRahmen.x, y: this.auswahlRahmen.y };
      this.tweens.killTweensOf(this.auswahlRahmen);
      this.auswahlRahmen.setPosition(soll.x, soll.y).setScale(1);
      this.tweens.add({ targets: this.auswahlRahmen, x: soll.x + dx * 8, y: soll.y + dy * 8, duration: 70, yoyo: true, onComplete: () => this.pulsiereRahmen() });
      return;
    }
    this.markiere(beste);
  }

  // Stick des Controllers: einmal kippen = ein Ort weiter
  pruefeStick() {
    const pad = this.input.gamepad?.pad1;
    if (!pad || !this.frei || this.unterwegs) return;
    const x = pad.leftStick.x, y = pad.leftStick.y;
    const r = Math.abs(x) > 0.6 ? [Math.sign(x), 0] : Math.abs(y) > 0.6 ? [0, Math.sign(y)] : null;
    if (r && !this.stickGekippt) this.richtung(r[0], r[1]);
    this.stickGekippt = !!r;
  }

  markiere(i, { still = false } = {}) {
    this.gewaehlt = i;
    const id = this.ziele[i], o = ORTE[id];
    const x = o.x * SKALA, y = o.y * SKALA - 26;
    const bild = this.orte[id].bild;
    // der Pfeil bleibt im Bild (Füürios Höhle liegt ganz oben auf der Karte)
    const oben = Math.max(Math.min(y - 50, o.y * SKALA - bild.displayHeight - 6), 48);
    this.rahmenSoll = { x, y };
    this.tweens.killTweensOf(this.auswahlRahmen);
    this.pulsiereRahmen();
    if (still) { this.auswahlRahmen.setPosition(x, y); this.auswahlPfeil.setPosition(x, oben - 22); }
    else {
      spiele('knopf');
      this.tweens.add({ targets: this.auswahlRahmen, x, y, duration: 140, ease: 'Quad.easeOut' });
      this.tweens.killTweensOf(this.auswahlPfeil);
      this.tweens.add({ targets: this.auswahlPfeil, x, y: oben - 22, duration: 140, ease: 'Quad.easeOut',
        onComplete: () => this.tweens.add({ targets: this.auswahlPfeil, y: '+=10', duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }) });
      this.zeigeText(o.name);
    }
    // Zwerg schaut zum gewählten Ort; hochkant läuft die Karte zum Rahmen
    const h = ORTE[this.von];
    if (h && id !== this.von) this.held.setTexture(Math.abs(o.x - h.x) > Math.abs(o.y - h.y) ? 'held_seite_steh0' : `held_${o.y < h.y ? 'oben' : 'unten'}_steh0`).setFlipX(o.x < h.x);
    this.blick = id !== this.von;
    if (this.hochkant) { this.cameras.main.stopFollow(); this.cameras.main.pan(x, y, 250, 'Sine.easeInOut'); }
  }

  waehleLos() {
    if (this.unterwegs || this.fertig || this.gesperrt || this.gewaehlt < 0) return;
    this.tippeOrt(this.ziele[this.gewaehlt]);
  }

  tippeOrt(id) {
    if (this.unterwegs || this.fertig || this.gesperrt) return;
    this.auswahlRahmen.setVisible(false); this.auswahlPfeil.setVisible(false); this.hinweis?.setVisible(false);
    if (id === this.von) { this.gesperrt = true; this.zeigeText('Da sind wir doch schon!'); this.time.delayedCall(SCHNELL ? 100 : 900, () => this.angekommen(id)); return; }
    this.losGehen(id);
  }

  zurueck() {
    if (this.unterwegs || this.fertig || this.gesperrt) return;
    this.fertig = true;
    verstummen();
    this.cameras.main.fadeOut(300); this.uiCam?.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Welt', this.daten.zurueck || ankunft(this.von || 'zuhause')));
  }
}

