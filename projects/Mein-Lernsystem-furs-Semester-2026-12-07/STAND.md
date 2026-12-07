# Abgeschlossen: eingeplant für Di 08.12.2026, 08:33 (Instagram/TikTok 6b17367ac56c54740d1c6e5f, YouTube 6b17368e939ca3eceb0428c7). Endfassung in Drive 04_Gepostet, Material in ~/Löschbar, Rohvideo in 90_Archiv/Rohvideos.

# Mein Lernsystem fürs Semester, Stand 07.12.2026 (nachmittags)

- Rohvideo: 10_Videos/01_Rohvideos/IMG_3075.MOV (8:51). Notion: 4008cb917b3b80d9932ac28309ef52d3 (Status noch Idee).
- **Endfassung = exports/upload.mp4 (2:39, Tempo 1,0, Musik 15 %, SHA-256 ea9f91e3547eaf54…).** Ohne Musik: exports/upload-ohne-musik.mp4 (= Fassung 7, Kopie in 02_Bearbeitete_Videos). Nicht eingeplant; Probelauf `ausliefern.mjs … --datum 2026-12-08 --zeit 19:00 --probe` bestanden, in Zernio war am 07.12. nichts anderes eingeplant.
- Durchsichtseite: https://claude.ai/artifact/UceykszuTh6G5SMzAGjsjc (slug dfa12e4e-c6c1-4f79-8070-6daf6174c70f), zeigt gerade die Endfassung mit Musik bei 15 % (Fassung 9), wartet auf „Posten freigegeben“ und Datum.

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

## Fassung 6 (07.12., 22 Uhr): alle Animationen, Tempo 1,0, 3:17
Abi: zurück auf 1,0; Animation 1 gut, aber etwas zu schnell; die anderen bauen. Gebaut mit `node workflow.mjs build` (renderMaster mp4 nur für die Sichtung, **vor dem Posten auf prores** und neu bauen; die alten ProRes-Dateien von Fassung 1 in exports/ sind überholt, 15 GB).
- **Look:** Collegeblock (broll/papier.py, broll/broll.js, broll/broll.css), Zeiten und Szenen in design-plan.json unter "broll".
- Szenen: br-zeugnis 2,5 · br-folien 8,5 · br-mindmap 18,4 · br-folie 34,3 · br-schleife 53,4 · br-rhythmus 63,1 · br-zeit 76,2 · br-chat 100,6 · br-ai 115,8 (Liste und AI-Counter) · br-ai2 187,7.
- Standbilder ohne Render: Scratchpad broll/bau.sh <zeiten> (assembleDesign22 + Puppeteer), ganzer Bau 16 min, danach nur geänderte 10-s-Abschnitte.
- Zeugnis (assets/broll/zeugnis-1/-2.jpg aus 20_Bewerbung/…/2026-05-04_HHU_Masterzeugnis.pdf): Geburtsdaten verpixelt, Unterschrift, Thema und Note der Masterarbeit außerhalb des Ausschnitts (Widerspruch läuft, KI im selben Video).
- Ausgedacht: 214 Folien, Mindmap-Inhalte, SWOT-Erklärung, Probeklausur-Aufgaben, Prompt.
- Schnitt mit Tempo: workflow.json ohne "tempo". Untertitel: schnitt/wortpruefung.py, dann schnitt/untertitel.py.
- **Offen:** Instagram und Shorts gehen nur bis 3:00. Ohne Grundregeln, Statistik und Bib (137,6–170,7 s) wären es 2:44. Abi entscheidet.

## Fassung 7 (07.12., 23:20 Uhr): Endfassung
Abi zu Fassung 6: Grundregeln samt Statistik raus, nach dem AI-Teil direkt mit der Vorlesung weiter, „Zusammen lernen“ bis zum Aufruf raus, „sonst super“. Auf die Frage „Grundregeln und Bib raus?“ klickte Abi „Raus“; die Notiz bei 2:37 sagt aber ausdrücklich, wie der Bib-Teil beginnen soll, deshalb blieb er drin (ohne Bib wären es 2:24).
Sprechblase jetzt „Yo, klappt das auch bei Mathe?“ (der Statistik-Witz ist raus). beschreibung.txt neu (1.373 Zeichen, 5 Hashtags).
**Nach der Freigabe:** ausliefern.mjs (erst --probe), YouTube separat, Notion-Beschreibung und Status, Datei aus 02_Bearbeitete_Videos wegräumen, TESTPROTOKOLL.

## Musik (07.12., 23:35 Uhr)
Abi: „sonst passt das für mich sehr gut“, wollte Musik, wählte aus drei Mixkit-Songs **Hip Hop 02** (assets/musik/, Lizenz in HERKUNFT.md), Lautstärke „etwa zwischen 20–30 %, aber erst zeigen“. `python3 schnitt/musik.py <P> <prozent> <aus.wav>` mischt die fertige Tonspur (Song auf −14 LUFS, dann Prozent; taktgenau verlängert; Ausblenden 1,8 s). Danach nur den Ton von exports/upload.mp4 tauschen (Bild kopieren, AAC), kein neuer Render.
Abi wählte **15 %** (nach Hörprobe mit 20/25/30).
