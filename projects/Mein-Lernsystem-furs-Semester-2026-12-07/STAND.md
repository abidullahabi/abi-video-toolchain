# Mein Lernsystem fürs Semester, Stand 07.12.2026 (nachmittags)

- Rohvideo: 10_Videos/01_Rohvideos/IMG_3075.MOV (8:51). Notion: 4008cb917b3b80d9932ac28309ef52d3 (Status noch Idee).
- Fassung 1 (2:56, Schnitt „super“) liegt in exports/upload.mp4 und in 02_Bearbeitete_Videos; nicht eingeplant.
- Durchsichtseite: https://claude.ai/artifact/UceykszuTh6G5SMzAGjsjc (slug dfa12e4e-c6c1-4f79-8070-6daf6174c70f), zeigt gerade Animation 1 als Ausschnitt 0:05–0:29, wartet auf „Animation 1 freigegeben“.

## Abis Auftrag vom 07.12. nach Fassung 1
**Eine Sache nach der anderen, jede einzeln freigeben lassen. Keine Animation bauen, bevor die vorige Sache frei ist. Nicht jedes Mal das ganze Video neu rendern.**
1. Ton: hallt zu stark. → workflow.json "ton": "studio" (Raumtonspur, Apple Audio-Mix), Stärke über "tonStaerke" (0,35 = Ton A, 0,6 = Ton B). **Abi: Ton A, gesetzt.**
2. Reihenfolge, Fassung 4 (schnitt/auswahl.py, 2:59 bei 1,1): Einstieg → Noten → 1. Überblick → 2. Kapitel einzeln, Folie für Folie → 3. Wiederholen → 4. Klausurmodus → 5. Mit Klausuren üben → AI dafür nutzen (ohne „als wär ich 5“) → drei Grundregeln → Bib statt Vorlesung → letzter Tipp → CTA, direkt auf den Daumen. Abi zu Fassung 3: Reihenfolge gut, Bib nach hinten, Enden teils abgehackt. Regel: Zusatzinfos nie zwischen Überblick und Schritt 2, sondern ans Ende.
3. Danach einzeln: Zeugnis bei „Hier sind meine Noten“, Animation zum Überblick, Chat mit echtem Prompt zum Abfotografieren (Klausuren), AI-Liste. Skill impeccable, kein AI-Slop. Notenkarte mit allen Noten ist ok.

## Zeugnis
Abi will echte Zeugnisbilder. Gefunden: 20_Bewerbung/Zeugnisse_Akademisch/2026-05-04_HHU_Masterzeugnis.pdf (Seite 1 Gesamtnote 1,7, Seite 2 Einzelnoten). Vertraulich: Geburtsdatum, Geburtsort, Unterschrift und Name der Sachbearbeitung unkenntlich machen.

## Schnitt neu rechnen
zsh schnitt/alles.sh (seit Fassung 4: auswahl.py + kanten.py, Wortkanten am enthallten Ton, Pausen erst ab 0,34 s gekürzt, nahtBlende 12/30 ms), dann node workflow.mjs vorbereiten "<P>", word-review-turbo neu erkennen, schnitt/untertitel.py (Zeiten anpassen), design-plan.json (Zeiten gelten noch für Fassung 1, Sicherung unter schnitt/*-fassung1.*).

## Werkzeug
Seit 07.12. in main (0a16a38): Ton „studio“ und broll (Vollbild-Animationen: design-plan.json "broll", Szenen in broll/broll.js und broll/broll.css; noch kein echter Render damit).

## Animationen (Stand 07.12. abends)
Abi zu Fassung 4: „sonst super“, jetzt die Animationen: Inhalte bildlich darstellen, sodass man sie besser versteht. Tempo 1,1 (läuft schon so).
- **Look:** Collegeblock. Ein kariertes Blatt (broll/papier.py → assets/broll/papier.png), blauer Stift mit lebender Tinte, Textmarker je Kapitel (1 gelb, 2 mint, 3 rosa, 4 orange), Gochi Hand, echte Vorlesungsfolien. Szenen in broll/broll.js, Stil in broll/broll.css.
- **Vorschau ohne Neubau:** broll/vorschau/vorschau.mjs (bild <zeiten>, film <von> <bis>), Zeiten und Szenen in vorschau.json, Wörter in woerter-fassung4.json. Pfade darin zeigen noch aufs Scratchpad. 24 s rendern in 1 min.
1. Überblick: br-folien 8,35–14,25 und br-mindmap 16,75–28,1. **Bei Abi.** „214 Folien“ und die Marketing-Inhalte sind ausgedacht.
2. Folie für Folie ab 0:28/0:32 (Abi: „ich schaue so komisch in den Himmel“). Anschluss: Mindmap endet mit Zoom auf Kapitel 1.
3. Danach einzeln: Zeugnis 0:04, Kapitel-Rhythmus beim Wiederholen (gleiche Mindmap), Chat mit echtem Prompt 1:34, AI-Counter als Gag ab 1:41 (zählt bei jedem „AI“ hoch, Abi 1:55,8) samt Liste wofür.
- Offen bis zum Endprodukt: Grundregeln, Statistik, Bib (2:05–2:35) eventuell raus, entscheidet Abi am Schluss.
