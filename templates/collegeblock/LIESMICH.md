# Collegeblock-Animationen

Look für Vollbild-Animationen in `/video` (DESIGN.md 21, Abdullahs Freigabe 07./08.12.2026).

1. Ordner ins Projekt kopieren: `mkdir -p "<P>/broll" && cp templates/collegeblock/{broll.js,broll.css,papier.py} "<P>/broll/"`
2. Papier erzeugen: `python3 "<P>/broll/papier.py"` → `<P>/assets/broll/papier.png`
3. Szenen in `broll/broll.js` schreiben (`S['br-…']`), Zeiten in `design-plan.json` unter `"broll"` (`id`, `start`, `end`, `daten`, `momente`). Die id beginnt mit `br-`, Szenen überlappen nicht und enden vor dem Outro.
4. Erst **eine** Szene zeigen, nach Abdullahs OK die übrigen.

Vorbilder mit Folien, Mindmap, Karteikarten, Zeugnis und Chat: `projects/Mein-Lernsystem-furs-Semester-2026-12-07/broll/`.
