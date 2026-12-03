// Automatische Sicherungen für Claude Code in diesem Repo (03.12.2026). Sie setzen die Regeln aus CLAUDE.md
// „Werkzeugcode“ und „Sichern“ durch, statt nur darauf zu hoffen, dass die KI daran denkt.
//
//   node sicherungen.mjs git       PreToolUse Bash: kein git add -A / --all / -u / . und kein git commit -a
//   node sicherungen.mjs waechter  PreToolUse Edit|Write: Werkzeugcode nie im Hauptordner, nie gegen fremden Status
//   node sicherungen.mjs tests     PostToolUse Edit|Write: nach Änderung an .mjs/.py die Tests laufen lassen
//
// Die Hooks lesen das Ereignis als JSON von stdin. Ein Verbot geht als permissionDecision "deny" mit Begründung
// zurück; ein fehlgeschlagener Test als Exit 2 mit Meldung auf stderr. Bei eigenen Fehlern lassen sie durch.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ABLAUF = 'Werkzeugänderungen laufen über den Skill werkzeug-aenderung: `node werkzeug.mjs start <thema> "<aufgabe>"` im Hauptordner, dann im Arbeitsordner ändern, am Ende `node werkzeug.mjs ende <thema>`.';

// ---------- Befehle zerlegen ----------
// Einfacher Shell-Zerleger: Anführungszeichen halten Wörter zusammen, ; && || | und Zeilenumbrüche trennen Befehle.
export function befehle(text) {
  const out = []; let cur = [], wort = '', hat = false, q = null;
  const wortEnde = () => { if (hat) cur.push(wort); wort = ''; hat = false; };
  const befehlEnde = () => { wortEnde(); if (cur.length) out.push(cur); cur = []; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === q) q = null; else if (c === '\\' && q === '"' && i + 1 < text.length) wort += text[++i]; else wort += c; continue; }
    if (c === '"' || c === "'") { q = c; hat = true; continue; }
    if (c === '\\' && i + 1 < text.length) { wort += text[++i]; hat = true; continue; }
    if (c === '\n' || c === ';' || c === '|' || c === '&') { befehlEnde(); continue; }
    if (c === ' ' || c === '\t') { wortEnde(); continue; }
    wort += c; hat = true;
  }
  befehlEnde();
  return out;
}

// Liefert eine Begründung, wenn der Befehl fremde Arbeit mit einsammeln würde, sonst null.
export function gefaehrlich(text) {
  for (const w of befehle(text)) {
    let i = w.findIndex(x => x === 'git' || x.endsWith('/git'));
    if (i < 0) continue;
    i++;
    while (i < w.length && w[i].startsWith('-')) i += (w[i] === '-C' || w[i] === '-c') ? 2 : 1;
    const sub = w[i], args = w.slice(i + 1);
    if (sub === 'add') {
      const pfade = []; let nachDoppel = false;
      for (const a of args) {
        if (!nachDoppel && a === '--') { nachDoppel = true; continue; }
        if (!nachDoppel && (a === '--all' || a === '-A' || a === '--update' || a === '-u' || /^-[a-zA-Z]*[Au]/.test(a) && !a.startsWith('--'))) return `\`git add ${a}\` nimmt alle geänderten Dateien mit, auch fremde, laufende Arbeit anderer Sitzungen (passiert am 27.09.2026). Nur eigene Pfade einzeln hinzufügen: \`git add <datei> <datei>\`.`;
        if (nachDoppel || !a.startsWith('-')) pfade.push(a);
      }
      if (pfade.some(p => p === '.' || p === './' || p === '*' || p === ':/' || p === ':')) return '`git add .` nimmt das ganze Verzeichnis mit, auch fremde, laufende Arbeit anderer Sitzungen (passiert am 27.09.2026). Nur eigene Pfade einzeln hinzufügen: `git add <datei> <datei>`.';
    }
    if (sub === 'commit') {
      for (let j = 0; j < args.length; j++) {
        const a = args[j];
        if (a === '-m' || a === '-F' || a === '--message' || a === '--file') { j++; continue; } // Nachricht überspringen
        if (a === '--all' || /^-[a-zA-Z]*a/.test(a) && !a.startsWith('--')) return '`git commit -a` nimmt alle geänderten Dateien mit, auch fremde, laufende Arbeit anderer Sitzungen. Erst eigene Pfade mit `git add <datei>` vormerken, dann `git commit -m "…"`.';
      }
    }
  }
  return null;
}

// ---------- Werkzeug-Wächter ----------
// Reine Entscheidung, damit sie testbar ist. rel: Pfad relativ zum Arbeitsbaum; imHauptordner: Arbeitsbaum ist
// der Hauptordner; ignoriert: von .gitignore ausgeschlossen; status: werkzeug-status.json; zweig: aktueller Zweig.
export function waechterEntscheid({ rel, imHauptordner, ignoriert, status, zweig }) {
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  const r = rel.split(path.sep).join('/');
  if (r.startsWith('projects/') || r === 'werkzeug-status.json' || r.startsWith('graphify-out/') || r === '.claude/settings.local.json') return null;
  if (ignoriert) return null;
  if (imHauptordner) return `\`${r}\` ist Werkzeugcode, und der Hauptordner bleibt auf main, weil dort die Videos der anderen Sitzungen laufen (CLAUDE.md, Werkzeugcode Regel 3). ${ABLAUF}`;
  if (status?.status === 'in_arbeit' && status.agent && status.agent !== 'claude') return `Das Werkzeug ist belegt: ${status.agent} arbeitet seit ${status.seit ?? '?'} auf ${status.zweig ?? '?'} („${status.aufgabe ?? ''}“). Nichts ändern und Abdullah fragen (CLAUDE.md, Werkzeugcode Regel 1).`;
  if (status?.status === 'in_arbeit' && status.zweig && zweig && status.zweig !== zweig) return `Gerade ist ${status.zweig} in Arbeit („${status.aufgabe ?? ''}“), dieser Arbeitsordner ist auf ${zweig}. Immer nur eine Werkzeugänderung gleichzeitig: erst die laufende abschließen oder Abdullah fragen.`;
  return null;
}

const git = (cwd, ...a) => { const r = spawnSync('git', ['-C', cwd, ...a], { encoding: 'utf8' }); return r.status === 0 ? r.stdout.trim() : null; };

function ortVon(datei) {
  let dir = path.dirname(datei);
  while (!fs.existsSync(dir) && dir !== path.dirname(dir)) dir = path.dirname(dir);
  const top = git(dir, 'rev-parse', '--show-toplevel');
  const common = git(dir, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  if (!top || !common) return null;
  const haupt = path.dirname(common);
  return { top: fs.realpathSync(top), haupt: fs.realpathSync(haupt) };
}

function realer(datei) {
  let d = datei, rest = [];
  while (!fs.existsSync(d) && d !== path.dirname(d)) { rest.unshift(path.basename(d)); d = path.dirname(d); }
  return path.join(fs.realpathSync(d), ...rest);
}

function dateiAusEreignis(e) {
  const p = e.tool_input?.file_path ?? e.tool_input?.notebook_path;
  if (!p) return null;
  return realer(path.resolve(e.cwd ?? process.cwd(), p));
}

function verbieten(grund) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: grund } }));
}

function waechter(e) {
  const datei = dateiAusEreignis(e); if (!datei) return;
  const ort = ortVon(datei); if (!ort) return;
  const rel = path.relative(ort.top, datei);
  const ignoriert = spawnSync('git', ['-C', ort.top, 'check-ignore', '-q', '--', rel]).status === 0;
  let status = null; try { status = JSON.parse(fs.readFileSync(path.join(ort.haupt, 'werkzeug-status.json'), 'utf8')); } catch {}
  const zweig = git(ort.top, 'rev-parse', '--abbrev-ref', 'HEAD');
  const grund = waechterEntscheid({ rel, imHauptordner: ort.top === ort.haupt, ignoriert, status, zweig });
  if (grund) verbieten(grund);
}

// ---------- Tests nach Änderungen ----------
export function brauchtTests(rel) {
  const r = rel.split(path.sep).join('/');
  if (r.startsWith('..') || r.startsWith('projects/') || r.startsWith('tests/output/') || r.startsWith('graphify-out/')) return false;
  return /\.(mjs|py)$/.test(r);
}

function tests(e) {
  const datei = dateiAusEreignis(e); if (!datei) return;
  const ort = ortVon(datei); if (!ort) return;
  if (!brauchtTests(path.relative(ort.top, datei))) return;
  const td = path.join(ort.top, 'tests');
  const dateien = fs.existsSync(td) ? fs.readdirSync(td).filter(f => f.endsWith('.test.mjs')).map(f => path.join('tests', f)) : [];
  if (!dateien.length) return;
  const r = spawnSync(process.execPath, ['--test', ...dateien], { cwd: ort.top, encoding: 'utf8', timeout: 120e3 });
  if (r.status === 0) return;
  const zeilen = `${r.stdout}\n${r.stderr}`.split('\n');
  const fehler = zeilen.filter(z => /^\s*(not ok|✖)/.test(z) || /AssertionError|Error:/.test(z)).slice(0, 30);
  process.stderr.write(`Tests nach der Änderung an ${path.relative(ort.top, datei)} fehlgeschlagen (node --test tests/*.test.mjs):\n${(fehler.length ? fehler : zeilen.slice(-30)).join('\n')}\nBitte beheben, bevor die Änderung nach main geht.\n`);
  process.exit(2);
}

// ---------- Einstieg ----------
if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  let e = {};
  try { e = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }
  const art = process.argv[2];
  try {
    if (art === 'git') { const g = gefaehrlich(e.tool_input?.command ?? ''); if (g) verbieten(g); }
    else if (art === 'waechter') waechter(e);
    else if (art === 'tests') tests(e);
  } catch (err) {
    process.stderr.write(`sicherungen.mjs ${art}: ${err?.message ?? err}\n`); // eigener Fehler: durchlassen
  }
  process.exit(0);
}
