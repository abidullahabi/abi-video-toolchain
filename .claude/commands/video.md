---
description: Kompletter Videodurchlauf von der Rohaufnahme bis zur Zernio-Einplanung
---

# Videodurchlauf

Führe die Schritte in dieser Reihenfolge aus. Für einen normalen Durchlauf reicht `ABLAUF_KURZ.md` im Repo (Befehle je Schritt). Lies dazu `DESIGN.md`; `CONTENT_WORKFLOW.md` nur bei Unklarheit, gezielt den Abschnitt. Diese Datei regelt nur den Ablauf und die Übergabepunkte.

**Ziel: 60 s Video in etwa 20 min für KI und Rechner, höchstens 30 min.** Es gelten die Regeln aus `ABLAUF_KURZ.md` Abschnitt 0, vor allem:

- **Deckel offen:** Vor jedem langen Lauf Abi kurz sagen, dass der Deckel offen und das Netzteil dran bleiben soll und wie lange es dauert (das Werkzeug nennt die Minuten).
- **Eine Frage, eine Entscheidung.** Zu jeder Länge das Tempo dazuschreiben.
- Zeitbudget je Schritt. Doppelt überschritten oder Fehlersuche über 10 min: anhalten und Abi kurz melden.
- Planung: ein Planer, dann ein Prüfer. Keine Agentenschwärme.
- Kontaktblätter statt Serien von Einzelbildern.
- Vor jedem Render prüft das Werkzeug den Arbeitsspeicher. Reicht er nicht für zwei Prozesse, bitte Abi kurz, Programme zu schließen.
- Fehlen Freigaben für die Standardbefehle, schlag Abi die Liste aus `ABLAUF_KURZ.md` Abschnitt 0 für `/permissions` vor. Trag sie nie selbst ein.

Den Status-Abgleich von Notion gegen Zernio macht die Sonntagsanalyse (Skill `content-analyse`), er gehört nicht hierher.

Kurzform der Ordner: `DRIVE` steht für
`/Users/abi/Library/CloudStorage/GoogleDrive-abdullahbachtari@gmail.com/Meine Ablage/50_Projekte/Social Media`

## Schritt 1: Auftrag aus dem Dateinamen lesen

Neue Rohvideos liegen in `DRIVE/10_Videos/01_Rohvideos` nach diesem Muster:

```
JJJJ-MM-TT - Titel.mp4
```

Das Datum ist der gewünschte Postingtag. Die Uhrzeit ist fest **19:00 Uhr Europe/Berlin**. Der Titel ist der Videotitel für Dateinamen und Notion.

Heißt die Datei `Datum offen - Titel.mp4`, frage nach dem Datum und erfinde keins. Die restliche Bearbeitung kann währenddessen laufen.

Trägt eine Datei noch einen Kameranamen, frage nach Titel und Datum.

Bearbeite nur das Video, das Abi meint. Verarbeite nie ungefragt alle wartenden Rohvideos mit.

## Schritt 2: Zugriff und Werkzeuge prüfen

1. Ist die Rohdatei vollständig lesbar? `head -c 100 "DATEI" > /dev/null`
2. `node workflow.mjs doctor`
3. Auflösung, Bildrate, Ausrichtung, Dauer, Codec, Farbraum, HDR/SDR und Ton der tatsächlichen Datei prüfen.

Stimmt etwas nicht, melde es und höre auf. Arbeite nicht auf einer Datei, die du nicht vollständig lesen konntest.

## Schritt 3: Produktion (DESIGN.md 2.2)

Standard ist ein reiner Gestaltungsauftrag. Die Aufnahme bleibt in Länge, Tempo und Inhalt unverändert. Einen Pausen- oder Füllwortschnitt nur, wenn Abi ihn für dieses Video ausdrücklich beauftragt hat.

Nach `ABLAUF_KURZ.md` Schritt 2 bis 5:

1. `node workflow.mjs anlegen "<Rohvideo>" --title "<Titel>"` (ein Projekt pro Video, Kollisionsprüfung, Anspruch), bei Schnitt `schnitt.json` ins Projekt (`ABLAUF_KURZ.md`, „Schnitt“), dann `node workflow.mjs vorbereiten "<P>"` (Kamerabild, Ton, Wörter in einem Durchgang, Gesichter, Schnittpunkte; unveränderte Schritte werden übersprungen). Korrekturen und Abmilderungen in `caption-edit-plan.json`, Followerstand in `follower-source.json`.
   **Bei Schnitt hier anhalten (Abi, 08.12.2026):** `node workflow.mjs schnittprobe "<P>"`, Durchsichtseite mit dem reinen Schnitt und allen Abschnitten zum Streichen (Skill `video-durchsicht`). Erst nach „Schnitt freigegeben“ weiter, vorher keine Gestaltung.
2. **Plan statt Code:** `node workflow.mjs planentwurf "<P>"` schreibt den Entwurf von `design-plan.json`; ein Planer prüft und ergänzt (`_offen` abarbeiten), ein Prüfer prüft gegen, sonst niemand. Kein videospezifischer Code; fehlt ein Baustein, kommt er in `theme-composition-design22.mjs`.
   Ende: keine Stille vor dem CTA, Schluss, bevor die Geste endet.
3. Kopfprofil und Freistellung rechnen `storyboard` und `build` selbst, nur wo nötig.
4. `node workflow.mjs storyboard "<P>"` → Kontaktblatt (mit Zwischenbildern der Animationen) und Textliste an Abi. Vollbild-Animationen nur im Collegeblock-Look (DESIGN.md 21), erst eine als Muster. Bitte Abi, alle Änderungen gesammelt in einer Nachricht zu schicken. Den finalen Build darfst du im Hintergrund starten, während er ansieht. **Eingeplant wird erst nach seinem OK.**
5. `node workflow.mjs build "<P>"` (im Hintergrund starten) → Render in Abschnitten (nur Geändertes), `exports/master.mp4`, `exports/upload.mp4`, Prüfungen, Kontaktblatt (≤ 12 Bilder), `review/build-bericht.json`.

## Schritt 4: Prüfung, harter Abbruchpunkt

`build` prüft per Skript jedes Bild gegen DESIGN.md 2.2 (Prüfliste Abschnitt 20 im Bericht), dekodiert die Datei vollständig, misst VMAF und Tonversatz. Zusätzlich das Kontaktblatt `review/kontaktblatt.jpg` ansehen, nicht über 100 Einzelbilder. Blockierende Befunde: korrigieren, erneut `build`. Übergib niemals ein Video, das durchgefallen ist.

## Schritt 5: Freigabepaket an Abi

Liefere immer genau diese fünf Dinge, kurz und ohne Ausschmückung:

1. **Pfad** zur fertigen MP4
2. **Transkript**, geprüft und wortgetreu
3. **Beschreibung** nach Abschnitt 11, höchstens fünf Hashtags, einer davon exakt `#abidullahabi`
4. **Prüfprotokoll**: die Prüfliste aus `review/build-bericht.json`, je Punkt bestanden, Befund oder offen
5. **Die Frage**, ob Abi freigibt oder Korrekturen nennt

Warte hier. Plane nichts ein, bevor Abi freigegeben hat.

Nennt Abi Korrekturen: Ersetze die bisherige Fassung in `DRIVE/10_Videos/02_Bearbeitete_Videos`, arbeite die Punkte ein und durchlaufe Schritt 4 und 5 erneut. Dauerhaft bleibt nur das Finale in `04_Gepostet` (Abi, 05.11.2026).

## Schritt 6: Nach der Freigabe, ohne weitere Rückfrage

Nach `ABLAUF_KURZ.md` Schritt 7, in einem Rutsch:

1. `node ausliefern.mjs "<P>" "<Titel>" --datum JJJJ-MM-TT` (Zernio-API-Schlüssel aus dem Schlüsselbund): Drive-Ablage mit SHA-256, Upload, Einplanung Instagram und TikTok 19:00 Europe/Berlin, 04_Gepostet, Rohvideo ins Archiv, ~/Löschbar, Commit.
2. Notion-Eintrag in „Master Contentplanung": Beschreibung ablegen, zurücklesen, Status `🚀 POSTED` (eingeplant zählt als gepostet, Abi 05.11.2026), Post-ID.

Fehlt der Schlüssel, gilt der Ersatzweg aus `ABLAUF_KURZ.md` Schritt 7 (Upload-Token, `posts_create_post` über MCP, `--post-id`).

Melde: Ablageort, Notion-Link, Zernio-ID, geplante Zeit, frei gewordene GB. Mehr nicht.

## Schritt 7: Testprotokoll

Solange dieser Ablauf in der Erprobung ist, hänge nach jedem Durchlauf an `DRIVE/80_Anleitung/Belege/TESTPROTOKOLL.md` einen Block an:

```
## JJJJ-MM-TT - Titel
- Dauer je Schritt (aus logs/zeiten.json):
- Dauer des Durchlaufs:
- Wo musste Abi eingreifen:
- Was hat gehakt:
- Was hat gefehlt in dieser Anleitung:
- Anzahl Korrekturschleifen:
```

Sei hier ehrlich und konkret. Diese Notizen sind die Grundlage für den späteren Skill. Schönfärben macht den Skill schlechter.
