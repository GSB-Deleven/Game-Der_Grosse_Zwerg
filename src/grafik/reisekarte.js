// DIE REISEKARTE DES ZWERGENREICHS – alles im Code gemalt (240 x 135 Punkte, im Spiel 4-fach gross)
// Untergrund (Wiese, Wasser, Berge, Wälder) ist ein Bild. Die Orte sind eigene kleine Bilder,
// damit die Szene «Reise» sie mit Nebel zudecken oder als Fähnchen erscheinen lassen kann.
import { Ebene, ellipse, rechteck, vieleck, teil, stufe, RAMPEN, alsTextur } from './figuren-baukasten.js';

export const KARTE_B = 240;
export const KARTE_H = 135;

// Zufall, der bei jedem Start gleich ist (sonst sähe die Karte jedes Mal anders aus)
function zufall(x, y, s = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function rauschen(x, y, s = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const a = zufall(ix, iy, s), b = zufall(ix + 1, iy, s), c = zufall(ix, iy + 1, s), d = zufall(ix + 1, iy + 1, s);
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

// Abstand eines Punkts zu einer Linie aus mehreren Stücken
function abstandZuLinie(px, py, punkte) {
  let best = Infinity;
  for (let i = 0; i < punkte.length - 1; i++) {
    const [ax, ay] = punkte[i], [bx, by] = punkte[i + 1];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(px - ax - t * dx, py - ay - t * dy));
  }
  return best;
}

const GRAS = ['#3f7c36', '#4a8a3c', '#56993f', '#63a748', '#72b556', '#86c560'];
const WIESE_HELL = ['#7cbf58', '#90cf64', '#a4dc76'];
const WASSER = ['#2a5a96', '#3d74b8', '#4f88c8', '#79aee6', '#d8f0ff'];
const FELS = ['#4a4450', '#6e6676', '#8c8494', '#aaa2b0'];
const SCHNEE = ['#9ab0d0', '#d8e6f6', '#ffffff'];
const TANNE = ['#173d2a', '#2a6040', '#4a8a58'];
const TANNE_DUNKEL = ['#0e2a24', '#1c4436', '#2e5e48'];
const LAUB = ['#24532a', '#3f8a44', '#74c26c'];
const NEBEL = ['#8a92a8', '#b8c0d0', '#e4e8f0'];
const DACH = ['#5a2e16', '#7a4020', '#a0582e'];
const MAUER = ['#6e6468', '#9c9094', '#c4b8b8'];
const ROT = ['#8a2626', '#c8403a', '#f07060'];

// Der Fluss: kommt aus den Bergen der Zwergenfeste, fliesst durch den See und hinaus
const FLUSS_OBEN = [[60, 30], [62, 48], [66, 64], [70, 78], [84, 90], [100, 98]];
const FLUSS_UNTEN = [[134, 104], [144, 114], [150, 122], [166, 127], [196, 129], [240, 131]];
const SEE = { x: 117, y: 101, rx: 19, ry: 9 };
// Das tiefe Tal: eine Schlucht quer zum Weg
const SCHLUCHT = [[146, 80], [152, 88], [158, 94], [164, 102], [168, 112]];

function istWasser(x, y) {
  const n = (rauschen(x / 5, y / 5, 3) - 0.5) * 2.2;
  const dx = (x - SEE.x) / SEE.rx, dy = (y - SEE.y) / SEE.ry;
  if (dx * dx + dy * dy + n * 0.08 < 1) return 2;
  const d = Math.min(abstandZuLinie(x, y, FLUSS_OBEN), abstandZuLinie(x, y, FLUSS_UNTEN));
  const breit = y > 100 ? 2.6 : 1.6 + (y / 100);
  return d + n * 0.3 < breit ? 1 : 0;
}

// Grundbild: Wiese, Wasser, Schlucht, Wege-Schatten
function maleUntergrund(e) {
  for (let y = 0; y < KARTE_H; y++) {
    for (let x = 0; x < KARTE_B; x++) {
      const w = istWasser(x, y);
      if (w) {
        // Wasser mit Wellen und hellem Ufer
        const rand = !istWasser(x, y - 1) || !istWasser(x - 1, y) || !istWasser(x + 1, y);
        const welle = ((x + Math.floor(y * 1.7)) % 9 === 0 && y % 3 === 0);
        e.setze(x, y, rand ? WASSER[3] : welle ? WASSER[4] : w === 2 && (x + y) % 2 && rauschen(x / 4, y / 3) > 0.6 ? WASSER[2] : WASSER[1]);
        continue;
      }
      const s = abstandZuLinie(x, y, SCHLUCHT);
      if (s < 2.6 + rauschen(x / 3, y / 3, 9)) {
        // Schlucht: tief und dunkel, Ränder hell
        e.setze(x, y, s < 1.2 ? '#2a1c14' : s < 2 ? '#4f311b' : '#a8744a');
        continue;
      }
      const r = rauschen(x / 7, y / 7, 1) * 0.7 + rauschen(x / 2.5, y / 2.5, 2) * 0.3;
      let v = 2 + (r - 0.5) * 3.2;
      // Ufer und Wasser-Nähe etwas satter
      v += (zufall(x, y, 5) - 0.5) * 0.9;
      e.setze(x, y, GRAS[Math.max(0, Math.min(5, Math.round(v + 1)))]);
      // Blümchen
      if (zufall(x, y, 7) > 0.996) e.setze(x, y, ['#f2c94c', '#ffffff', '#e05a8a'][Math.floor(zufall(x, y, 8) * 3)]);
    }
  }
  // Helle Weide unten
  for (let y = 104; y < 128; y++) for (let x = 56; x < 92; x++) {
    const dx = (x - 72) / 18, dy = (y - 116) / 11;
    if (dx * dx + dy * dy < 1 && !istWasser(x, y)) e.setze(x, y, WIESE_HELL[Math.floor(zufall(x, y, 11) * 3)]);
  }
}

// Ein Berg mit Schatten-Seite und Schneekappe
function berg(e, x, spitze, breite, fuss, schnee = true) {
  teil(e, (t) => {
    vieleck(t, [[x - breite, fuss], [x, spitze], [x + breite, fuss]], FELS, { licht: 0.2 });
    // Schattenseite rechts
    for (let y = spitze; y <= fuss; y++) {
      const w = ((y - spitze) / (fuss - spitze)) * breite;
      for (let xx = Math.ceil(x + 1); xx < x + w; xx++) if (t.voll(xx, y)) t.setze(xx, y, stufe(FELS, 1 - (xx - x) / (w + 1) * 0.6));
    }
    if (schnee) {
      const s = (fuss - spitze) * 0.32;
      for (let y = spitze; y < spitze + s; y++) {
        const w = ((y - spitze) / (fuss - spitze)) * breite;
        for (let xx = Math.floor(x - w); xx <= x + w; xx++) {
          const zacke = (y > spitze + s - 3) && ((xx + y) % 3 === 0);
          if (!zacke && t.voll(xx, y)) t.setze(xx, y, xx > x ? SCHNEE[1] : SCHNEE[2]);
        }
      }
    }
  });
}

function tanne(e, x, y, rampe = TANNE, h = 7) {
  teil(e, (t) => {
    vieleck(t, [[x - h * 0.5, y], [x, y - h], [x + h * 0.5, y]], rampe, { licht: 0.3 });
    t.setze(x, y, RAMPEN.holz[0]);
  });
}
function laubbaum(e, x, y, rampe = LAUB, r = 3) {
  teil(e, (t) => { t.setze(x, y, RAMPEN.holz[0]); t.setze(x, y + 1, RAMPEN.holz[0]); ellipse(t, x, y - r + 1, r, r, rampe); });
}

function maleLandschaft(e) {
  // Berge hinten links (Zwergenfeste) und rechts (Füürios Berg)
  berg(e, 14, 6, 22, 40);
  berg(e, 36, 2, 26, 34);
  berg(e, 64, 12, 20, 36);
  berg(e, 90, 18, 16, 34, false);
  berg(e, 160, 6, 22, 34);
  berg(e, 236, 8, 22, 42);
  berg(e, 186, 10, 20, 40);
  berg(e, 214, 0, 26, 40);
  berg(e, 200, 30, 14, 58, false);
  // Schneefeld beim Bergdorf
  teil(e, (t) => { for (let y = 32; y < 42; y++) for (let x = 154; x < 180; x++) { const dx = (x - 166) / 12, dy = (y - 37) / 4.5; if (dx * dx + dy * dy < 1 - rauschen(x / 3, y / 3, 6) * 0.3) t.setze(x, y, zufall(x, y, 4) > 0.8 ? SCHNEE[1] : SCHNEE[2]); } });

  // Wälder: Zuhause (unten links), Nebelwald (links), dunkler Wald (rechts), ein paar einzelne Bäume
  const baeume = [];
  for (let i = 0; i < 900; i++) {
    const x = Math.floor(zufall(i, 1, 21) * KARTE_B), y = 8 + Math.floor(zufall(i, 2, 22) * (KARTE_H - 8));
    if (istWasser(x, y) || istWasser(x, y - 3) || abstandZuLinie(x, y, SCHLUCHT) < 4) continue;
    const zuhause = (x < 58 && y > 80) && Math.hypot(x - 30, y - 96) > 10;
    const nebel = x < 30 && y > 52 && y < 80 && Math.hypot(x - 14, y - 64) > 7;
    const dunkel = x > 168 && x < 222 && y > 56 && y < 92 && Math.hypot(x - 184, y - 70) > 8;
    const einzeln = zufall(i, 3, 23) > 0.93 && y > 44;
    if (zuhause) baeume.push([x, y, zufall(i, 4) > 0.5 ? 'tanne' : 'laub']);
    else if (nebel) baeume.push([x, y, 'nebel']);
    else if (dunkel) baeume.push([x, y, 'dunkel']);
    else if (einzeln) baeume.push([x, y, 'laub']);
  }
  // von oben nach unten malen, damit vordere Bäume die hinteren verdecken
  baeume.sort((a, b) => a[1] - b[1]);
  const frei = new Set();
  for (const [x, y, art] of baeume) {
    const k = `${Math.floor(x / 4)},${Math.floor(y / 4)}`;
    if (frei.has(k)) continue;
    frei.add(k);
    if (art === 'tanne') tanne(e, x, y);
    else if (art === 'laub') laubbaum(e, x, y);
    else if (art === 'nebel') tanne(e, x, y, ['#3a4e4a', '#5a706a', '#82968e'], 6);
    else tanne(e, x, y, TANNE_DUNKEL, 8);
  }
  // Nebelschwaden über dem Nebelwald
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(zufall(i, 5, 31) * 30), y = 52 + Math.floor(zufall(i, 6, 32) * 28);
    for (let k = 0; k < 6; k++) if (zufall(i, k, 33) > 0.3) e.setze(x + k, y, NEBEL[1 + (k % 2)]);
  }
  // Zaun der Schafweide
  for (let x = 58; x < 86; x++) if (x % 3) e.setze(x, 107, RAMPEN.holz[2]);
  for (let x = 58; x < 86; x += 3) { e.setze(x, 106, RAMPEN.holz[1]); e.setze(x, 107, RAMPEN.holz[0]); e.setze(x, 108, RAMPEN.holz[0]); }
}

// Holzrahmen rund um die Karte (wie eine alte Landkarte auf einem Brett)
function maleRahmen(e) {
  const holz = ['#3b2616', '#5e3e24', '#7e5a38', '#9a7048'];
  for (let y = 0; y < KARTE_H; y++) for (let x = 0; x < KARTE_B; x++) {
    const d = Math.min(x, y, KARTE_B - 1 - x, KARTE_H - 1 - y);
    if (d > 2) continue;
    const ring = d === 0 ? holz[0] : d === 1 ? holz[2 + ((x + y) % 7 === 0 ? 1 : 0)] : holz[1];
    e.setze(x, y, ring);
  }
  for (const [x, y] of [[1, 1], [KARTE_B - 2, 1], [1, KARTE_H - 2], [KARTE_B - 2, KARTE_H - 2]]) e.setze(x, y, RAMPEN.gold[1]);
  // Windrose unten rechts
  const cx = 226, cy = 112;
  teil(e, (t) => {
    vieleck(t, [[cx, cy - 8], [cx + 2, cy - 2], [cx, cy], [cx - 2, cy - 2]], ROT);
    vieleck(t, [[cx, cy + 8], [cx + 2, cy + 2], [cx, cy], [cx - 2, cy + 2]], RAMPEN.beige);
    vieleck(t, [[cx - 8, cy], [cx - 2, cy - 2], [cx, cy], [cx - 2, cy + 2]], RAMPEN.beige);
    vieleck(t, [[cx + 8, cy], [cx + 2, cy - 2], [cx, cy], [cx + 2, cy + 2]], RAMPEN.beige);
  });
}

// ---------------------------------------------------------------------------
// ORTE als kleine Bilder (Fuss unten in der Mitte = Punkt auf der Karte)
// ---------------------------------------------------------------------------
function mach(b, h, malen) { const e = new Ebene(b, h); malen(e); return e; }
function haeuschen(t, x, y, b = 6, h = 5, dach = DACH) {
  rechteck(t, x, y - h, b, h, MAUER);
  vieleck(t, [[x - 1, y - h], [x + b / 2, y - h - 4], [x + b + 1, y - h]], dach);
  t.setze(x + Math.floor(b / 2), y - 1, RAMPEN.holz[0]); t.setze(x + Math.floor(b / 2), y - 2, RAMPEN.holz[0]);
}
function fahne(t, x, y, farbe = ROT) {
  for (let i = 0; i < 6; i++) t.setze(x, y - i, RAMPEN.holz[0]);
  vieleck(t, [[x + 1, y - 6], [x + 5, y - 4.5], [x + 1, y - 3]], farbe);
}

const ORT_BILDER = {
  // Zwergenfeste: grosses Tor im Berg, zwei Häuschen davor
  dorf: () => mach(26, 20, (e) => {
    teil(e, (t) => { vieleck(t, [[3, 19], [13, 2], [23, 19]], FELS, { licht: 0.3 }); });
    teil(e, (t) => { rechteck(t, 9, 9, 8, 10, ['#2a1c14', '#3a2a20', '#4a3a2a']); for (let x = 9; x < 17; x++) t.setze(x, 9, RAMPEN.gold[1]); t.setze(13, 13, RAMPEN.gold[2]); });
    teil(e, (t) => haeuschen(t, 1, 19));
    teil(e, (t) => haeuschen(t, 19, 19, 6, 5, ROT));
    teil(e, (t) => fahne(t, 13, 6, ROT));
  }),
  // Zuhause je nach Ausbaustufe: Zelt, Hütte, Steinhaus, Turm
  zuhause0: () => mach(14, 12, (e) => teil(e, (t) => { vieleck(t, [[1, 11], [7, 2], [13, 11]], ['#6a5a3a', '#a8946a', '#e6d8b4']); vieleck(t, [[6, 11], [7, 6], [8, 11]], ['#2a1c14', '#2a1c14', '#3a2a20']); })),
  zuhause1: () => mach(14, 13, (e) => teil(e, (t) => { rechteck(t, 2, 6, 10, 6, RAMPEN.holz); vieleck(t, [[0, 6], [7, 1], [14, 6]], DACH); t.setze(7, 11, '#2a1c14'); t.setze(7, 10, '#2a1c14'); t.setze(4, 8, RAMPEN.gold[2]); })),
  zuhause2: () => mach(16, 16, (e) => teil(e, (t) => { haeuschen(t, 2, 15, 11, 7, ['#2c3446', '#465470', '#6c80a2']); fahne(t, 7, 4, ROT); })),
  zuhause3: () => mach(18, 20, (e) => { teil(e, (t) => { haeuschen(t, 1, 19, 10, 7, ['#2c3446', '#465470', '#6c80a2']); }); teil(e, (t) => { rechteck(t, 12, 6, 5, 13, MAUER); vieleck(t, [[11, 6], [14.5, 0], [18, 6]], ROT); t.setze(14, 10, RAMPEN.gold[2]); }); }),
  // Schloss der Königin: drei Türme mit Fahnen
  schloss: () => mach(26, 24, (e) => {
    teil(e, (t) => { rechteck(t, 4, 11, 18, 12, MAUER); for (let x = 4; x < 22; x += 3) rechteck(t, x, 9, 2, 2, MAUER); });
    teil(e, (t) => { rechteck(t, 1, 6, 5, 17, MAUER); vieleck(t, [[0, 6], [3.5, 0], [7, 6]], ['#40285c', '#6e4a9a', '#a07ccc']); });
    teil(e, (t) => { rechteck(t, 20, 6, 5, 17, MAUER); vieleck(t, [[19, 6], [22.5, 0], [26, 6]], ['#40285c', '#6e4a9a', '#a07ccc']); });
    teil(e, (t) => { rechteck(t, 11, 15, 4, 8, ['#2a1c14', '#3a2a20', '#4a3a2a']); t.setze(8, 15, RAMPEN.gold[2]); t.setze(17, 15, RAMPEN.gold[2]); });
    teil(e, (t) => fahne(t, 13, 10, ['#40285c', '#a07ccc', '#e0c0ff']));
  }),
  // Marktplatz: zwei gestreifte Stände
  markt: () => mach(20, 12, (e) => {
    for (const [x, f] of [[1, ROT], [11, ['#23406e', '#3f6fb5', '#79a6e0']]]) {
      teil(e, (t) => { rechteck(t, x + 1, 6, 6, 5, RAMPEN.holz); vieleck(t, [[x, 6], [x + 4, 1], [x + 8, 6]], f); for (let i = x + 1; i < x + 8; i += 2) t.setze(i, 5, RAMPEN.weiss[2]); t.setze(x + 3, 8, RAMPEN.gelb[1]); t.setze(x + 5, 8, ROT[1]); });
    }
  }),
  // See: ein kleines Boot mit Segel
  see: () => mach(12, 11, (e) => {
    teil(e, (t) => vieleck(t, [[0, 7], [12, 7], [10, 10], [2, 10]], RAMPEN.holz));
    teil(e, (t) => { for (let y = 0; y < 7; y++) t.setze(5, y, RAMPEN.holz[0]); vieleck(t, [[6, 0], [11, 6], [6, 6]], RAMPEN.weiss); });
  }),
  // Tal: Hängebrücke über die Schlucht
  tal: () => mach(14, 8, (e) => teil(e, (t) => {
    for (let x = 1; x < 13; x++) t.setze(x, 4 + Math.round(Math.sin((x / 12) * Math.PI) * 1.5), RAMPEN.holz[x % 2 ? 1 : 2]);
    for (const x of [1, 12]) for (let y = 0; y < 6; y++) t.setze(x, y, RAMPEN.holz[0]);
  })),
  // Dunkler Wald: ein leuchtendes Laternchen
  wald: () => mach(10, 13, (e) => {
    teil(e, (t) => { for (let y = 4; y < 13; y++) t.setze(5, y, RAMPEN.holz[0]); rechteck(t, 2, 1, 6, 6, RAMPEN.gold); t.setze(4, 3, '#fff8d0'); t.setze(5, 3, '#fff8d0'); });
  }),
  // Hoher Berg: Pfad mit Stufen
  berg: () => mach(12, 12, (e) => teil(e, (t) => { for (let i = 0; i < 4; i++) rechteck(t, 1 + i * 2, 9 - i * 3, 5, 3, RAMPEN.beige); })),
  // Füürios Höhle: Höhlenloch mit warmem Licht
  drache: () => mach(20, 13, (e) => {
    teil(e, (t) => vieleck(t, [[0, 12], [4, 3], [10, 0], [16, 3], [20, 12]], FELS));
    teil(e, (t) => { ellipse(t, 10, 10, 5, 5, ['#1a1014', '#2a1a18', '#3a2420'], { nurOben: 12 }); t.setze(8, 9, '#f2c94c'); t.setze(12, 9, '#f2c94c'); });
  }),
  // Missionsorte
  damm: () => mach(14, 8, (e) => { for (const [y, x] of [[6, 0], [3, 3]]) teil(e, (t) => { rechteck(t, x, y - 1, 11, 3, RAMPEN.holz); t.setze(x + 10, y, RAMPEN.beige[1]); }); }),
  weide: () => mach(14, 9, (e) => {
    for (const [x, y] of [[1, 8], [8, 6]]) teil(e, (t) => { ellipse(t, x + 2.5, y - 3, 3, 2.2, RAMPEN.weiss); t.setze(x + 5, y - 4, '#2a2228'); t.setze(x + 1, y, '#2a2228'); t.setze(x + 4, y, '#2a2228'); });
  }),
  nebelwald: () => mach(14, 10, (e) => teil(e, (t) => { ellipse(t, 5, 6, 5, 3, NEBEL); ellipse(t, 9, 5, 4, 3, NEBEL); }, { umriss: false })),
  muehle: () => mach(16, 18, (e) => {
    teil(e, (t) => { vieleck(t, [[4, 17], [6, 6], [10, 6], [12, 17]], MAUER); vieleck(t, [[5, 6], [8, 3], [11, 6]], DACH); t.setze(8, 15, RAMPEN.holz[0]); t.setze(8, 16, RAMPEN.holz[0]); });
    teil(e, (t) => { for (let i = -6; i <= 6; i++) { t.setze(8 + i, 6 + i * 0.9, RAMPEN.beige[1]); t.setze(8 + i, 6 - i * 0.9, RAMPEN.beige[1]); } });
  }),
  trollbruecke: () => mach(16, 9, (e) => teil(e, (t) => {
    rechteck(t, 0, 2, 16, 3, MAUER);
    for (const x of [1, 12]) rechteck(t, x, 4, 3, 5, MAUER);
  })),
  schlossgarten: () => mach(12, 10, (e) => {
    teil(e, (t) => { rechteck(t, 2, 4, 8, 5, ['#c89060', '#e8b070', '#f8d0a0']); rechteck(t, 2, 3, 8, 2, ['#e0a0c0', '#f8c8e0', '#ffffff']); t.setze(6, 1, '#d83a3a'); t.setze(6, 2, '#ffffff'); });
  }),
  winterdorf: () => mach(16, 12, (e) => {
    teil(e, (t) => haeuschen(t, 1, 11, 6, 5, SCHNEE));
    teil(e, (t) => haeuschen(t, 9, 11, 6, 4, SCHNEE));
  }),
  // Glockenwiese: Holzgestell mit zwei Glocken
  glockenwiese: () => mach(14, 12, (e) => {
    teil(e, (t) => { rechteck(t, 0, 2, 2, 10, RAMPEN.holz); rechteck(t, 12, 2, 2, 10, RAMPEN.holz); rechteck(t, 0, 1, 14, 2, RAMPEN.holz); });
    teil(e, (t) => { ellipse(t, 4.5, 6, 2.5, 2.5, RAMPEN.rot, { nurOben: 6 }); rechteck(t, 2, 6, 5, 2, RAMPEN.rot); });
    teil(e, (t) => { ellipse(t, 9.5, 6, 2.5, 2.5, RAMPEN.blau, { nurOben: 6 }); rechteck(t, 7, 6, 5, 2, RAMPEN.blau); });
  }),
  // Herbstwald: zwei bunte Bäume
  herbstwald: () => mach(16, 14, (e) => {
    for (const [x, f] of [[4, RAMPEN.orange], [11, RAMPEN.rot]]) teil(e, (t) => { rechteck(t, x - 1, 9, 2, 5, RAMPEN.holz); ellipse(t, x, 6, 4, 5, f); });
  }),
};

// Nebelwolke, die unbekannte Orte zudeckt
function wolke() {
  return mach(30, 18, (e) => teil(e, (t) => {
    for (const [x, y, r] of [[8, 11, 6], [15, 8, 7], [22, 11, 6], [15, 13, 5]]) ellipse(t, x, y, r, r * 0.8, ['#a8b0c4', '#dce2ee', '#ffffff'], { licht: 0.4 });
  }, { umriss: true }));
}

// Fähnchen der Garde für geschaffte Missionen
function gardeFahne() {
  return mach(9, 13, (e) => teil(e, (t) => {
    for (let y = 1; y < 13; y++) t.setze(1, y, RAMPEN.holz[0]);
    t.setze(1, 0, RAMPEN.gold[2]);
    vieleck(t, [[2, 1], [9, 3.5], [2, 6.5]], ['#4e1422', '#8a2a3c', '#c05468']);
    t.setze(4, 3, RAMPEN.gold[2]);
  }));
}

// Glanzpunkt unter einem Ort, den man antippen kann
function ortPunkt() {
  return mach(11, 6, (e) => teil(e, (t) => ellipse(t, 5, 3, 5, 2.4, RAMPEN.gold, { licht: 0.4 })));
}

// Alle Bilder der Reisekarte anlegen (einmal pro Spiel)
export function reisekarteTexturen(scene) {
  if (!scene.textures.exists('reise_karte')) {
    const e = new Ebene(KARTE_B, KARTE_H);
    maleUntergrund(e);
    maleLandschaft(e);
    maleRahmen(e);
    alsTextur(scene, 'reise_karte', e);
  }
  for (const [name, malen] of Object.entries(ORT_BILDER)) alsTextur(scene, `reise_ort_${name}`, malen());
  alsTextur(scene, 'reise_wolke', wolke());
  alsTextur(scene, 'reise_fahne', gardeFahne());
  alsTextur(scene, 'reise_punkt', ortPunkt());
}

// Für die Galerie
export function reisekarteEbene() {
  const e = new Ebene(KARTE_B, KARTE_H);
  maleUntergrund(e);
  maleLandschaft(e);
  maleRahmen(e);
  return e;
}
export { ORT_BILDER };
