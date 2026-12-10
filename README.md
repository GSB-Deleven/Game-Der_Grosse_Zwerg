# 🧔 Der Grosse Zwerg 🐉

> **Stand geprüft:** 2026-12-10, README gegen den Anfänger-Standard und die Dateien im Repo abgeglichen
> **Status:** läuft (2026-12-10, GitHub Pages, letzter Deploy grün)

## Kurz erklärt

«Der Grosse Zwerg» ist ein Spiel für kleine Kinder, das im Browser läuft: Man spielt einen besonders grossen Zwerg, der allen im Dorf hilft und am Ende einen Drachen zum Freund gewinnt. Es gibt keinen Kampf, kein Game Over und man muss nicht lesen können. Du brauchst nur einen Link, nichts zum Installieren.

**🎮 Jetzt spielen: [gsb-deleven.github.io/Game-Der_Grosse_Zwerg](https://gsb-deleven.github.io/Game-Der_Grosse_Zwerg/)**

[![Spielen](https://img.shields.io/badge/🎮_Spielen-f2c94c?style=for-the-badge)](https://gsb-deleven.github.io/Game-Der_Grosse_Zwerg/)
[![Wiki](https://img.shields.io/badge/📖_Wiki-46648c?style=for-the-badge)](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki)
[![Ideen](https://img.shields.io/badge/💬_Ideen_&_Wünsche-4f8fcf?style=for-the-badge)](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/discussions)
[![Aufgaben](https://img.shields.io/github/issues/GSB-Deleven/Game-Der_Grosse_Zwerg?label=Aufgaben&style=for-the-badge&color=7be07b)](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/issues)

## So sieht es aus

![Titelbild](docs/bilder/titel.png)

![Das Dorf mit Herzen oben links und gelbem Pfeil](docs/bilder/dorf.png)

So hängen die Teile zusammen:

```mermaid
flowchart LR
    A["Quellcode<br>(Ordner src/)"] -->|"npm run build"| B["fertige Seite<br>(Ordner dist/)"]
    B -->|"Push auf main:<br>GitHub Action deploy.yml"| C["GitHub Pages<br>(Link zum Spielen)"]
    C --> D["Handy, Tablet, PC<br>im Browser"]
    D --> E["Spielstand im Browser<br>(3 Plätze)"]
```

## Steckbrief

| | |
|---|---|
| Art | Spiel im Browser (Webseite, auch als App auf den Home-Bildschirm legbar) |
| Läuft wo | GitHub Pages, gebaut bei jedem Push auf `main` (`.github/workflows/deploy.yml`) |
| Adresse | <https://gsb-deleven.github.io/Game-Der_Grosse_Zwerg/> |
| Technik | JavaScript, [Phaser 3](https://phaser.io) (Spiel-Bibliothek) und [Vite](https://vitejs.dev) (baut die Seite). Alle Bilder, Töne und Musik entstehen im Code, es gibt keine Bilddateien für die Spielwelt |
| Daten | Spielstände liegen im Browser auf dem Gerät (3 Plätze). Im Claude-Artefakt zusätzlich in dessen privater Datenbank. Sicherung per Datei über «Sichern» und «Einlesen» bei «Wer spielt?» |
| Zugangsdaten | Keine nötig zum Spielen. Für die `@claude`-Automatik liegt ein Geheimnis in den GitHub-Einstellungen des Repos (Settings, Secrets and variables, Actions), Name `CLAUDE_CODE_OAUTH_TOKEN`. Der Wert steht nie im Repo |
| Kosten | keine, keine Werbung, keine Anmeldung |
| Notwendig zum Bauen | Node.js 22 (so läuft es in der CI) und ein Browser |

## So benutzt du es

1. Link öffnen: <https://gsb-deleven.github.io/Game-Der_Grosse_Zwerg/>.
2. Bei «Wer spielt?» einen der drei Plätze wählen und einen Namen eingeben. Das Spiel speichert von selbst.
3. Dem **gelben Pfeil** folgen. Er zeigt zum nächsten Wunsch oder zum Ausgang.
4. Zum Helfen auf die Figur tippen oder den grossen Herz-Knopf drücken (am PC Leertaste).
5. Menü: **Esc** am PC, ⏸ oben rechts am Handy.

> [!NOTE]
> Läuft im Browser auf **PC, Tablet und Handy**. Auf dem Tablet: Seite öffnen, «Zum Home-Bildschirm», dann startet es wie eine App.
>
> | | 💻 PC / Laptop | 📱 Tablet / Handy |
> |---|---|---|
> | Laufen | Pfeiltasten, W A S D oder Controller | Steuerkreuz oder einfach **hintippen** |
> | Helfen / Reden | Leertaste, Enter, E oder A-Knopf | grosser **Herz-Knopf** oder Figur antippen |
> | Menü | **Esc** / P / Start | ⏸ oben rechts |
> | Vollbild | **F** | im Menü |
> | Spielstände | 3 Plätze, speichert automatisch | gleich |

### 🕹️ So wird gespielt

**1. Wer spielt?** 💾
Einen der drei Speicherplätze wählen und einen Namen eingeben. Das Spiel speichert von selbst.

![Spielstände](docs/bilder/spielstaende.png)

**2. Wünsche erfüllen** 💭
Über den Köpfen der Zwerge steht, was sie brauchen. Der Grosse Zwerg holt es und bringt es hin. Für jede Hilfe füllt sich ein Herz.
Oben links stehen so viele leere Herzen, wie es am Ort zu verdienen gibt: Sind alle voll, ist hier alles geschafft.

![Die Zwergenfeste](docs/bilder/dorf.png)

**3. Dem Pfeil folgen** ➡️
Wer nicht weiter weiss, folgt einfach dem gelben Pfeil. Er zeigt zum nächsten Wunsch oder zum Ausgang.

![Runen-Bibliothek](docs/bilder/bibliothek.png)

**4. Grosse Momente** ⭐
Wenn etwas Besonderes passiert, gibt es eine Einblendung über den ganzen Bildschirm.

![Splash-Screen](docs/bilder/splash.png)

---

### 📱 Auf dem Handy und Tablet

Das Spiel füllt jeden Bildschirm aus. **Quer** liegt das Steuerkreuz rechts und der Helfen-Knopf links (im Menü umstellbar).
**Hochkant** spielt man einhändig: Steuerkreuz unten, Helfen-Knopf direkt darüber, beides mit dem Daumen.

<table>
<tr>
<td width="68%"><img src="docs/bilder/handy-quer.png" alt="Handy quer"></td>
<td width="32%"><img src="docs/bilder/handy-hochkant.png" alt="Handy hochkant, einhändig"></td>
</tr>
<tr>
<td align="center">Quer: Zwergen-Schild als Steuerkreuz</td>
<td align="center">Hochkant: einhändig</td>
</tr>
</table>

**Als App:** Link in Safari öffnen → Teilen → «Zum Home-Bildschirm». Dann startet es im Vollbild und aktualisiert sich von selbst.

## So prüfst du, ob es läuft

- Link öffnen: Es erscheint das Titelbild und bei «Wer spielt?» die drei Spielstände. Nach dem Start erscheint das Dorf mit leeren Herzen oben links und dem gelben Pfeil.
- Unten im Menü (Esc oder ⏸) steht die Version mit Datum und Uhrzeit des letzten Baus.
- Auf GitHub unter [Actions](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/actions) muss der letzte Lauf «Spiel veröffentlichen (GitHub Pages)» grün sein.
- Auf dem eigenen Rechner (siehe «Nachbauen ohne KI»): `npm run pruefen` meldet keine Sackgassen in den Karten.

## Wenn es kaputt ist

| Symptom | Ursache | Lösung |
|---|---|---|
| Seite bleibt weiss oder zeigt 404 | Der letzte Deploy ist fehlgeschlagen oder läuft noch | Unter Actions den Lauf «Spiel veröffentlichen» ansehen. Rot: Fehlermeldung lesen, Fehler beheben, neu pushen. Einige Minuten warten, dann Seite neu laden |
| Spiel zeigt noch die alte Version | Der Browser hat die alte Seite behalten | Seite hart neu laden (am PC Strg + Shift + R). Als App auf dem Home-Bildschirm: App schliessen und neu öffnen |
| Spielstand weg | Browserdaten wurden gelöscht oder anderes Gerät oder anderer Browser | Bei «Wer spielt?» **Einlesen** mit einer früher gespeicherten Sicherungs-Datei. Darum ab und zu **Sichern** drücken |
| Kein Ton | Das Gerät ist stumm, oder der Browser startet Ton erst nach dem ersten Antippen | Einmal tippen, im Menü «Musik» und «Töne» prüfen, Gerät laut stellen |
| Zwerg läuft nicht auf Tippen | Steuerung ist ausgeschaltet oder Controller verwirrt | Im Menü «Touch-Knöpfe» prüfen. Mit Pfeiltasten oder WASD testen |
| `npm run build` bricht ab | Falsche Node-Version oder fehlende Pakete | `node -v` muss 22 anzeigen. Dann `npm ci` und nochmals bauen |

## Nachbauen ohne KI

Was du brauchst: ein GitHub-Konto, [Node.js 22](https://nodejs.org) (bringt `npm` mit), [Git](https://git-scm.com) und einen Browser.

1. Das Repo holen. Im Terminal (am Mac das Programm «Terminal»):

   ```bash
   git clone https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg.git
   cd Game-Der_Grosse_Zwerg
   ```

2. Die Pakete laden, die das Spiel braucht (Phaser, Vite, Schriften). Das erzeugt den Ordner `node_modules`:

   ```bash
   npm ci
   ```

3. Das Spiel lokal starten. Das Spiel ist dann im Browser unter <http://localhost:5173/Game-Der_Grosse_Zwerg/> erreichbar:

   ```bash
   npm run dev
   ```

4. Prüfen, dass keine Karte eine Sackgasse hat:

   ```bash
   npm run pruefen
   ```

5. Die fertige Seite bauen. Das Ergebnis liegt im Ordner `dist/`:

   ```bash
   npm run build
   ```

6. Auf GitHub veröffentlichen: Eigenes Repo anlegen, Code hochladen, dann unter Settings → Pages als Quelle «GitHub Actions» wählen. Der Ablauf steht in `.github/workflows/deploy.yml` und läuft bei jedem Push auf `main` von selbst.
7. Die Spiel-Tests (spielen das Spiel wie ein Kind durch) brauchen den Vorschau-Server und dauern bis zu 12 Minuten. Einzelheiten stehen im Wiki unter [Entwicklung und Tests](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki).

## Begriffe

| Wort | Bedeutung |
|---|---|
| Browser | das Programm zum Surfen (Safari, Chrome, Edge) |
| GitHub Pages | Gratis-Webhosting von GitHub: Die gebaute Seite wird dort veröffentlicht |
| Phaser | Bibliothek (fertiger Werkzeugkasten) für Browser-Spiele |
| Vite | Werkzeug, das aus dem Quellcode die fertige Seite baut |
| Build | der Schritt, der aus dem Quellcode die fertige Seite macht |
| Artefakt | eine einzelne HTML-Datei des Spiels, die in Claude geteilt wird (`npm run build:artefakt`) |
| Karte | ein Ort im Spiel, als Zeichen-Raster im Code «gemalt» |
| Plappern | die Figuren reden mit Geräuschen statt echter Stimme |
| Action | Automatik auf GitHub, die bei einem Push etwas erledigt (bauen, Wiki aktualisieren) |

## Mehr über das Spiel

### 📖 Worum geht's?

> Es war einmal ein Zwerg, der war viel, viel grösser als alle anderen Zwerge im Dorf.
> Manche lachten über ihn: «Du bist doch gar kein Zwerg!» Aber er hatte ein riesengrosses Herz
> und half allen, wo er nur konnte.
>
> Eines Tages rief die Königin um Hilfe: Auf dem höchsten Berg wohnte ein Drache, und alle hatten Angst.
> Der Grosse Zwerg machte sich auf den Weg, über Seen, durch tiefe Täler und dunkle Wälder, hinauf auf den höchsten Berg.
> Und dort fand er einen ganz besonderen Weg: **Freundschaft statt Kampf.**

Das Spiel ist aus Papas Gute-Nacht-Geschichte entstanden. Die Aufgaben im Dorf hat sich **Liv** gewünscht:
Essen für Mama und die Kinder, Wasser holen, Bücher vom höchsten Regal und Äpfel von ganz oben am Baum.

---

### 💛 Gemacht für kleine Kinder

| | |
|---|---|
| 🕊️ **Kein Kampf** | Niemand wird gehauen. Sogar der Drache wird mit Freundschaft «bezwungen». |
| 🌈 **Kein Game Over** | Man kann nichts falsch machen und nichts verlieren. Es gibt keinen Zeitdruck. |
| 🖼️ **Ohne Lesen spielbar** | Wünsche erscheinen als Bild in einer Sprechblase, und ein **gelber Pfeil** zeigt immer, wohin es geht. |
| 👆 **Einfach zu steuern** | Auf dem Tablet reicht Hintippen: Der Zwerg läuft selbst hin und hilft. |
| 💾 **Drei Spielstände** | z. B. einer für Liv, einer für den kleinen Bruder und einer für Papa |
| ⭐ **Grosse Momente** | Bei coolen Stellen gibt es eine grosse Einblendung mit Musik und Sternen. |

---

### 🗺️ Fünf Kapitel, fünfzehn Orte – und dann die Ehrengarde

| Kapitel | Orte | Was passiert |
|---|---|---|
| 1️⃣ **Die Zwergenfeste** | Dorf, Runen-Bibliothek, *3 Häuser, Mine* | Essen, Wasser, Äpfel und Bücher, Hühner einfangen und Versteckis: Der Grosse Zwerg hilft allen. Die frechen Kinder werden Freunde, und der Bote der Königin kommt. Freiwillig: in die Häuser gehen (Suppe kochen, Teddy suchen, Tee, Torvis Jacke) und in die Zwergenmine (Fackel, Kristalle, Leuchtpilze). |
| 2️⃣ **Der Ruf der Königin** | Burghof, Thronsaal | Pony Flocke hat Hunger, die Gärtnerin braucht eine rote, gelbe und blaue Blume. Königin Brunhild erzählt vom Drachen, und Prinz Bodo spielt Versteckis im Thronsaal. |
| 3️⃣ **Die grosse Reise** | See, Tal, Wald, Berg | Trittsteine über den See, eine Brücke übers Tal, im dunklen Wald Glühwürmchen für Laternenmacher Fenn einfangen und Mira zu ihrer Mama begleiten, eine Strickleiter und Mut für die ängstlichen Zwerge |
| 4️⃣ **Der Drache** | Gipfel, Höhle | Auf dem Gipfel Hannis Zicklein einfangen und einen Steinmann bauen, dann schmilzt der Schnee vor der Höhle. Die Fackel geht aus, zwei leuchtende Augen … *«Halt, lieber Drache, ich will dir nichts tun!»* Füürio wird ein Freund. |
| 5️⃣ **Der Flug und das Fest** | Flug, Marktplatz | Auf Füürio über das ganze Reich bis zum Schloss. Die Königin ernennt beide zu Ehrenmitgliedern der Garde, und der Grosse Zwerg bringt Tilda, Bruno und Nella zu Füürio. |
| 🛡️ **Die Ehrengarde** | Zuhause, Missionen | Nach dem Abspann geht es weiter: 10 Missionen am Missionsbrett (Staudamm, Post fliegen, Schafe, Nebelwald, Mühle, Troll mit Zahnweh, Kuchen für die Königin, Winterfest, Glockenspiel nachspielen, Hund Wuschel über Pfotenspuren finden), die nacheinander frei werden. Jede Mission baut das gemeinsame Zuhause aus (Zelt → Holzhütte → Steinhaus → Turm), bringt etwas für den Hof (Garten, Laternen, Nest für Füürio), neue Kleider oder Zubehör für Füürio (Halstuch, Sattel). Ein Weg führt zurück ins Dorf, zu den Häusern und zur Mine. |

<table>
<tr>
<td width="50%"><img src="docs/bilder/haus.png" alt="In der Küche von Opa Balin"></td>
<td width="50%"><img src="docs/bilder/mine.png" alt="Die Zwergenmine"></td>
</tr>
<tr>
<td align="center">Begehbare Häuser: Opa Balins Küche</td>
<td align="center">Die Zwergenmine</td>
</tr>
</table>

#### 🧭 Die Reisekarte

Zwischen den Orten läuft der Grosse Zwerg über eine gemalte Karte des Zwergenreichs: von der Zwergenfeste zum Schloss,
zum See, durchs Tal und den dunklen Wald bis hinauf zu Füürios Höhle. Unbekannte Orte liegen noch im Nebel, beim
Ankommen wird der Ort entdeckt. Antippen lässt den Zwerg rennen. In der Ehrengarde öffnet man die Karte mit dem Karten-Knopf oben rechts, am
Kartengestell beim Zuhause (oder im Menü) und reist frei: Ort antippen, der Name wird vorgelesen, der Zwerg läuft hin.
Mit Tastatur oder Controller springt ein gelber Rahmen mit Pfeil von Ort zu Ort (Pfeiltasten, WASD, Steuerkreuz), Leertaste oder Enter startet die Reise.
Geschaffte Missionen stehen als rote Garde-Fähnchen auf der Karte und lassen sich von dort nochmals spielen.

<table>
<tr>
<td width="68%"><img src="docs/bilder/reisekarte.png" alt="Unterwegs ins tiefe Tal"></td>
<td width="32%"><img src="docs/bilder/reisekarte-hochkant.png" alt="Reisekarte hochkant"></td>
</tr>
<tr>
<td align="center">Unterwegs ins tiefe Tal, noch viel Nebel</td>
<td align="center">Hochkant läuft die Karte mit</td>
</tr>
</table>

![Reisekarte in der Ehrengarde: alle Orte und Missionen](docs/bilder/reisekarte-ehrengarde.png)

![Thronsaal der Königin](docs/bilder/thronsaal.png)

![Trittsteine am See](docs/bilder/see.png)

![Der dunkle Wald](docs/bilder/wald.png)

![Füürio in der Drachenhöhle](docs/bilder/hoehle.png)

![Der Flug zum Schloss](docs/bilder/flug.png)

![Das grosse Fest](docs/bilder/marktplatz.png)

---

### ⭐ Was alles drin ist

🧔 **Echte Zwerge.** D&D-Zwerge mit Flechtbärten, Helmen und Rüstung, keine Gartenzwerge. Jede Figur hat ihr eigenes Aussehen und ihre eigene Stimmlage.

🐉 **Füürio, der rote Drache.** Gross, feuerrot und am Anfang nur zwei leuchtende Augen im Dunkeln. Später fliegt man auf seinem Rücken über das ganze Reich.

🎨 **Alles selbst gezeichnet.** Es gibt keine Bilddateien: Figuren, Gebäude, Böden, Töne und Musik entstehen im Code, mit Umriss und Schattierung im SNES-Stil.

🔨 **Bauaufgaben.** Steine, Bretter und Seile holen: Daraus werden Trittsteine, eine Brücke und eine Strickleiter.

🔦 **Licht und Dunkelheit.** Im Wald und in der Höhle leuchten nur Fackel, Glühwürmchen und die Glut des Drachen.

🎵 **Eigene Musik.** Jeder Ort hat eine eigene 8-Bit-Melodie: Dorf, Schloss, Reise, Wald, Höhle, Flug und Fest.

💬 **Plappern statt Computerstimme.** Die Figuren «plappern» beim Reden, jede in ihrer eigenen Tonhöhe. Der Text läuft dazu mit.

⚙️ **Menü wie in jedem guten Spiel.** Mit **Esc** oder ⏸: Weiter, Speichern, Musik, Töne, Text-Tempo, Touch-Knöpfe, Steuerkreuz links/rechts, Hochkant spielen, Vollbild und alle Tasten im Überblick. Unten steht die Version.

📱 **Für Handy und Tablet gemacht.** Füllt jeden Bildschirm aus. Hochkant spielt man einhändig: Steuerkreuz unten, Helfen-Knopf direkt darüber. Das Steuerkreuz ist ein Zwergen-Schild mit Steinkreuz. Als App auf dem Home-Bildschirm aktualisiert es sich von selbst.

![Menü](docs/bilder/menue.png)

---

### 🎨 Die Figuren

Die Figuren setzt ein **Baukasten** aus Teilen zusammen (Stiefel, Rumpf, Bart, Helm …), mit allen Laufphasen.

![Figuren aus dem Baukasten](docs/bilder/figuren.png)

---

### 💻 Was es braucht

| | |
|---|---|
| 🖥️ Gerät | PC, Laptop, Tablet oder Handy mit einem aktuellen Browser |
| 🎮 Optional | Ein Controller (Xbox, PlayStation, Switch Pro) wird automatisch erkannt. |
| 📦 Installation | Keine. Link öffnen und spielen. |
| 🌐 Internet | nur beim ersten Laden |
| 💾 Spielstände | werden immer zuerst auf dem Gerät gespeichert. Im Claude-Artefakt zusätzlich in der Cloud (private Datenbank im Claude-Konto), abgeglichen sobald Internet da ist, und so auf allen Geräten gleich. Bei «Wer spielt?» sichert **Sichern** alles als Datei, **Einlesen** holt es zurück. |
| 💰 Kosten | Keine Werbung, keine Käufe, keine Anmeldung |

## Aufbau des Repos

| Ort | Inhalt |
|---|---|
| `index.html`, `vite.config.js` | Startseite und Bau-Einstellungen |
| `src/levels/` | Karten, Figuren mit Wünschen, Drehbücher, Missionen (`index.js`, `missionen.js`, `reisekarte.js`) |
| `src/scenes/` | die Spiel-Szenen (Welt, Flug, Missionen, Pause, Abspann, Reise …) |
| `src/grafik/` | alles Gemalte: Figuren-Baukasten, Welt, Drache, Reisekarte |
| `src/texte/de.js` | Geschichten, Gegenstände, Sprüche |
| `src/systeme/` | Speichern, Cloud-Abgleich und weitere Hilfen |
| `scripts/` | `pruefe-karten.mjs` (Sackgassen-Prüfung), `artefakt.mjs` (Einzeldatei) |
| `tests/` | automatische Spieltests (Durchlauf, Controller, Türen, Cloud …) |
| `public/` | App-Symbole und Manifest |
| `docs/` | Anleitungen: `NEUES-LEVEL.md`, `VERLAUF.md`, `GRAFIK-ROADMAP.md`, `PLAN.md`, Bilder in `docs/bilder/`, Wiki-Seiten in `docs/wiki/` |
| `.github/` | Automatiken (Deploy, Wiki, `@claude`), Vorlagen für Issues |
| `CLAUDE.md` | Regeln für die KI-Assistenz |

### 🛠️ Selbst etwas ändern

| Was | Wo |
|---|---|
| Texte, Wünsche und Figuren eines Ortes | `src/levels/<ort>.js` |
| Aussehen der Figuren (Bart, Helm, Farben) | `src/grafik/figuren-liste.js` |
| Grafik-Stil, Bäume, Boden, Gebäude | `src/grafik/` und [docs/GRAFIK-ROADMAP.md](docs/GRAFIK-ROADMAP.md) |
| Ein **neues Level** bauen | [docs/NEUES-LEVEL.md](docs/NEUES-LEVEL.md) |
| Bildergeschichten, allgemeine Texte | `src/texte/de.js` |
| Kapitel und Drehbücher | `src/levels/index.js` |
| Missionen der Ehrengarde, Ausbaustufen, Kleider | `src/levels/missionen.js` |

Karten werden mit Zeichen «gemalt», z. B. `T` = Tanne, `B` = Brunnen, `F` = Obstbaum, `a`–`z` = Figuren:

```
'MMMMMMMMMMMM',
'M....a.....M',
'M..B....F..M',
'M....@.....M',
'MMMMM1MMMMMM',
```

📖 **Spielanleitung** mit Steuerung und Tipps: [Wiki → Spielanleitung](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki/Spielanleitung)

🛠️ **Technik** mit Aufbau, Drehbüchern und Tests: [Wiki → Technik](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki/Technik)

<details>
<summary>👩‍💻 Für Entwickler</summary>

```bash
npm install
npm run dev              # http://localhost:5173/Game-Der_Grosse_Zwerg/
npm run pruefen          # prüft alle Karten auf Sackgassen
npm run build            # dist/ für GitHub Pages
npm run build:artefakt   # eine einzige HTML-Datei zum Teilen
node tests/durchlauf.mjs # spielt das ganze Spiel automatisch durch (folgt dem gelben Pfeil)
node tests/controller.mjs # prüft die Steuerung mit einem simulierten Xbox-Controller
```

- **Technik:** Phaser 3 und Vite, reines JavaScript
- **Abkürzungen:** `?kapitel=4` springt direkt in ein Kapitel, `?schnell` verkürzt Wartezeiten (für Tests)

</details>

## Verlauf und Links

### 🕰️ So ist das Spiel gewachsen

<table>
<tr>
<td width="33%" align="center"><b>26.09. · Prototyp</b><br><img src="docs/verlauf/2026-09-26-prototyp/dorf.png" alt="Prototyp"></td>
<td width="33%" align="center"><b>01.10. · 90er-Look</b><br><img src="docs/verlauf/2026-10-01-90er-look/dorf.png" alt="90er-Look"></td>
<td width="33%" align="center"><b>04.10. · Häuser und Mine</b><br><img src="docs/bilder/haus.png" alt="Häuser und Mine"></td>
</tr>
</table>

Vom Klötzchen-Dorf zum detaillierten Pixel-Look: alle Stufen mit Bildern und was als Nächstes kommt
stehen im **[Verlauf](docs/VERLAUF.md)**.


- Änderungsverlauf des Spiels mit Bildern: [docs/VERLAUF.md](docs/VERLAUF.md) (einen eigenen Changelog gibt es nicht, der Verlauf steht dort und in der Git-Historie).
- Wiki: [Spielanleitung](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki/Spielanleitung) und [Technik](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki/Technik).
- Offene Ideen: [Issues](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/issues) und [Discussions](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/discussions).
- Zentraler Index aller KI-Arbeiten (privat): Repo `GSB-Deleven/ki-doku`.

### 🤝 Mitmachen

| | |
|---|---|
| 💬 [Discussions](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/discussions) | lose Ideen und Wünsche, z. B. neue Level von Liv |
| ✅ [Issues](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/issues) | konkrete Aufgaben und Fehler, mit Vorlagen |
| 🗂️ [Project-Board](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/projects) und [Milestones](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/milestones) | Überblick, was als Nächstes kommt |
| 🤖 **@claude** | in einem Issue erwähnen oder Label «claude» setzen: Claude setzt die Aufgabe um und schlägt einen Pull Request vor. Schritt für Schritt: [Wiki → Mitarbeit und Planung](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki/Mitarbeit-und-Planung) |
| 📖 [Wiki](https://github.com/GSB-Deleven/Game-Der_Grosse_Zwerg/wiki) | alle Anleitungen an einem Ort |

---
<div align="center"><i>Wer weiss, vielleicht beschützen die zwei das Zwergenreich bis heute.</i></div>
