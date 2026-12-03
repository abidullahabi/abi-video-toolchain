---
name: werkzeug-aenderung
description: Pflichtablauf für jede Änderung am Werkzeugcode der ABI-Video-Toolchain, also an allem außerhalb von projects/ (Skripte, Vorlagen, CLAUDE.md/AGENTS.md, .claude/, package.json, tests/). Setzt den Werkzeug-Status, legt Zweig und Arbeitsordner an, prüft Tests und Render-Sperre, führt nach main zurück, pusht und gibt das Werkzeug wieder frei. Immer verwenden, sobald in diesem Repo Werkzeugcode geändert werden soll, auch bei kleinen Fixes, und wenn ein Hook eine Änderung im Hauptordner abgelehnt hat.
---

# Werkzeugänderung

Die Regeln stehen in `CLAUDE.md` unter „Werkzeugcode“ und „Sichern“. `werkzeug.mjs` führt sie aus, damit nichts vergessen wird. Hooks in `.claude/settings.json` sichern sie zusätzlich ab: Werkzeugcode im Hauptordner und `git add -A`/`.`/`-u` oder `git commit -a` werden abgelehnt, nach jeder Änderung an `.mjs`/`.py` laufen die Tests.

## 1. Starten (im Hauptordner)

```bash
cd ~/Projekte/abi-video-toolchain
node werkzeug.mjs status
node werkzeug.mjs start <thema> "<aufgabe in wenigen Worten>"
```

- `<thema>`: Kleinbuchstaben mit Bindestrichen, z. B. `untertitel-englisch`.
- Bricht `start` ab, weil das Werkzeug belegt ist: nichts ändern, Abdullah fragen.
- `start` setzt den Status auf `in_arbeit`, committet ihn, legt `../abi-video-toolchain-<thema>` auf `claude/<thema>` an und verlinkt `tools`, `node_modules` und `analysis`.

## 2. Ändern (nur im Arbeitsordner)

- Alle Änderungen im Arbeitsordner. Videoprojekte bleiben in `projects/` des Hauptordners.
- `CLAUDE.md` und `AGENTS.md` bleiben wortgleich: Wer eine ändert, ändert beide.
- Committen mit eigenen Pfaden: `git add <datei> <datei>`, dann `git commit -m "…"`. Den Test in der Nachricht nennen (`npm test`: x von y bestanden).

## 3. Abschließen

```bash
node ~/Projekte/abi-video-toolchain/werkzeug.mjs ende <thema>
```

`ende` prüft, dass alles committet ist, `CLAUDE.md` und `AGENTS.md` wortgleich sind, alle Tests bestehen und kein Render läuft. Dann führt es nach `main` zurück, setzt den Status auf `frei` (offene Hinweise bleiben erhalten), committet und pusht. Läuft ein Render, bricht es ohne Änderung ab: später erneut aufrufen.

- Einen Hinweis für später mitgeben: `--offen "<Hinweis>"`.
- Den Arbeitsordner löscht `ende` nicht. Das entscheidet Abdullah.

Abdullah danach kurz melden: was geändert wurde, Testergebnis, Commit, ob gepusht.
