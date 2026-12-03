// Ablauf für Werkzeugänderungen (CLAUDE.md „Werkzeugcode“, 03.12.2026): Status, eigener Zweig im Arbeitsordner,
// Tests, Zurückführen nach main nur ohne laufenden Render, Push, Status frei. Für Claude und Codex gleich.
//
//   node werkzeug.mjs status
//   node werkzeug.mjs start <thema> "<aufgabe>" [--agent claude|codex]
//   node werkzeug.mjs ende [<thema>] [--agent claude|codex] [--offen "<Hinweis>"] [--ohne-push]
//
// „offen“ in werkzeug-status.json sammelt Hinweise, die über mehrere Änderungen hinweg gelten (z. B. ein
// Zweig, der noch nicht zurückgeführt ist). start und ende tragen sie weiter, statt sie zu überschreiben.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { HAUPT, schreibeJson, sperreStand, fremdeRender } from './projekte.mjs';

const STATUS = path.join(HAUPT, 'werkzeug-status.json');
const VERWEISE = ['tools', 'node_modules', 'analysis'];

function git(cwd, ...a) {
  const r = spawnSync('git', ['-C', cwd, ...a], { encoding: 'utf8' });
  if (r.status !== 0) throw Error(`git ${a.join(' ')}: ${(r.stderr || r.stdout).trim()}`);
  return r.stdout.trim();
}
const versuch = (cwd, ...a) => { try { return git(cwd, ...a); } catch { return null; } };
const stopp = text => { console.error(`Abgebrochen: ${text}`); process.exit(1); };
const lies = () => { try { return JSON.parse(fs.readFileSync(STATUS, 'utf8')); } catch { return { status: 'frei' }; } };
const jetzt = () => new Date().toISOString().replace(/\.\d{3}Z$/, '.000Z');

function statusCommit(text) {
  git(HAUPT, 'add', '--', 'werkzeug-status.json');
  git(HAUPT, 'commit', '-q', '-m', `werkzeug-status: ${text}`, '--', 'werkzeug-status.json');
}

function arbeitsordnerVon(zweig) {
  const liste = git(HAUPT, 'worktree', 'list', '--porcelain').split('\n\n');
  for (const b of liste) {
    const ordner = b.match(/^worktree (.+)$/m)?.[1], ref = b.match(/^branch refs\/heads\/(.+)$/m)?.[1];
    if (ref === zweig) return ordner;
  }
  return null;
}

function testsIn(ordner) {
  const td = path.join(ordner, 'tests');
  const dateien = fs.existsSync(td) ? fs.readdirSync(td).filter(f => f.endsWith('.test.mjs')).map(f => path.join('tests', f)) : [];
  if (!dateien.length) return { ok: true, text: 'keine Tests gefunden' };
  const r = spawnSync(process.execPath, ['--test', ...dateien], { cwd: ordner, encoding: 'utf8' });
  const zahl = k => (r.stdout.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1] ?? '?';
  return { ok: r.status === 0, text: `${zahl('pass')} von ${zahl('tests')} Tests bestanden`, ausgabe: r.stdout + r.stderr };
}

function renderLaeuft() {
  const s = sperreStand();
  if (s && !s.verwaist) return `Render-Sperre gehalten von ${s.projekt ?? '?'} (${s.zweck ?? '?'}, seit ${s.seit ?? '?'})`;
  const f = fremdeRender();
  return f.length ? `eine andere Sitzung rendert (${f[0].befehl.split(' ').slice(0, 4).join(' ')})` : null;
}

function zeigeStatus() {
  const s = lies();
  console.log(s.status === 'in_arbeit'
    ? `In Arbeit: ${s.agent} auf ${s.zweig} seit ${s.seit}\n  ${s.aufgabe}`
    : `Frei. Zuletzt ${s.agent ?? '?'} auf ${s.zweig ?? '?'} (${s.seit ?? '?'})\n  ${s.aufgabe ?? ''}`);
  for (const o of s.offen ?? []) console.log(`Offen: ${o}`);
}

function start(thema, aufgabe, agent) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(thema ?? '')) stopp('Thema bitte kurz in Kleinbuchstaben mit Bindestrichen, z. B. untertitel-englisch.');
  if (!aufgabe) stopp('Bitte die Aufgabe kurz in Anführungszeichen angeben.');
  const alt = lies();
  if (alt.status === 'in_arbeit') stopp(`Das Werkzeug ist belegt: ${alt.agent} auf ${alt.zweig} seit ${alt.seit} („${alt.aufgabe}“). Erst abschließen oder Abdullah fragen.`);
  if (git(HAUPT, 'rev-parse', '--abbrev-ref', 'HEAD') !== 'main') stopp('Der Hauptordner steht nicht auf main.');
  const zweig = `${agent}/${thema}`, ordner = `${HAUPT}-${thema}`;
  if (versuch(HAUPT, 'rev-parse', '--verify', '--quiet', `refs/heads/${zweig}`)) stopp(`Den Zweig ${zweig} gibt es schon. Anderes Thema wählen.`);
  if (fs.existsSync(ordner)) stopp(`Den Ordner ${ordner} gibt es schon. Anderes Thema wählen.`);

  schreibeJson(STATUS, { status: 'in_arbeit', agent, zweig, seit: jetzt(), aufgabe, offen: alt.offen ?? [] });
  statusCommit(`in_arbeit für ${aufgabe}`);
  try {
    git(HAUPT, 'worktree', 'add', '-q', ordner, '-b', zweig, 'main');
  } catch (e) {
    schreibeJson(STATUS, alt);
    statusCommit('frei, Start fehlgeschlagen');
    stopp(`Arbeitsordner ließ sich nicht anlegen: ${e.message}`);
  }
  for (const v of VERWEISE) if (fs.existsSync(path.join(HAUPT, v))) fs.symlinkSync(path.join(HAUPT, v), path.join(ordner, v));
  console.log(`Gestartet: ${zweig}\nArbeitsordner: ${ordner}\nDort ändern und committen (nur eigene Pfade), am Ende: node werkzeug.mjs ende ${thema}${agent === 'claude' ? '' : ` --agent ${agent}`}`);
}

function ende(thema, agent, offenNeu, ohnePush) {
  const s = lies();
  let zweig = thema ? `${agent}/${thema}` : versuch(process.cwd(), 'rev-parse', '--abbrev-ref', 'HEAD');
  if (!zweig || zweig === 'main') stopp('Bitte das Thema angeben: node werkzeug.mjs ende <thema>');
  if (s.status !== 'in_arbeit' || s.zweig !== zweig) stopp(`Laut werkzeug-status.json ist nicht ${zweig} in Arbeit, sondern: ${s.status} ${s.zweig ?? ''}.`);
  const ordner = arbeitsordnerVon(zweig);
  if (!ordner) stopp(`Kein Arbeitsordner für ${zweig} gefunden.`);

  const offenBleibt = git(ordner, 'status', '--porcelain').split('\n').filter(Boolean);
  if (offenBleibt.length) stopp(`Im Arbeitsordner ist noch nicht alles committet:\n${offenBleibt.join('\n')}`);
  for (const [a, b] of [['CLAUDE.md', 'AGENTS.md']]) {
    const pa = path.join(ordner, a), pb = path.join(ordner, b);
    if (fs.existsSync(pa) && fs.existsSync(pb) && fs.readFileSync(pa, 'utf8') !== fs.readFileSync(pb, 'utf8')) stopp(`${a} und ${b} sind nicht wortgleich.`);
  }
  const t = testsIn(ordner);
  if (!t.ok) stopp(`Tests fehlgeschlagen (${t.text}):\n${t.ausgabe.split('\n').filter(z => /not ok|✖|Error/.test(z)).slice(0, 20).join('\n')}`);
  const render = renderLaeuft();
  if (render) stopp(`Gerade läuft ein Render: ${render}. Später erneut versuchen.`);
  if (git(HAUPT, 'rev-parse', '--abbrev-ref', 'HEAD') !== 'main') stopp('Der Hauptordner steht nicht auf main.');

  const neu = git(HAUPT, 'rev-list', '--count', `main..${zweig}`);
  if (neu !== '0') {
    const r = spawnSync('git', ['-C', HAUPT, 'merge', '--no-edit', zweig], { encoding: 'utf8' });
    if (r.status !== 0) { versuch(HAUPT, 'merge', '--abort'); stopp(`Zurückführen nach main ging nicht, nichts geändert:\n${(r.stderr || r.stdout).trim()}`); }
  }
  const stand = git(HAUPT, 'rev-parse', '--short', 'HEAD');
  const offen = [...(s.offen ?? []), ...(offenNeu ? [offenNeu] : [])];
  const rel = path.relative(path.dirname(HAUPT), ordner);
  schreibeJson(STATUS, { status: 'frei', agent: s.agent, zweig, seit: jetzt(),
    aufgabe: `${s.aufgabe}: ${neu === '0' ? 'keine Änderung' : `zurückgeführt (${stand}, ${t.text})`}. Arbeitsordner ../${rel} kann weg, Abdullah entscheidet.`, offen });
  statusCommit(`frei nach ${s.aufgabe}`);
  let push = 'nicht gepusht (--ohne-push)';
  if (!ohnePush) {
    const r = spawnSync('git', ['-C', HAUPT, 'push', '-q', 'origin', 'main'], { encoding: 'utf8' });
    push = r.status === 0 ? 'gepusht' : `Push fehlgeschlagen, bitte nachholen: ${(r.stderr || '').trim()}`;
  }
  console.log(`Fertig: ${zweig} ${neu === '0' ? 'hatte keine Commits' : `ist in main (${stand})`}. ${t.text}. ${push}.\nStatus: frei. Arbeitsordner ${ordner} bleibt liegen, bis Abdullah ihn löschen lässt.`);
}

const [befehl, ...rest] = process.argv.slice(2);
const flag = n => { const i = rest.indexOf(n); if (i < 0) return undefined; const v = rest[i + 1]; rest.splice(i, 2); return v; };
const ohnePush = rest.includes('--ohne-push'); if (ohnePush) rest.splice(rest.indexOf('--ohne-push'), 1);
const agent = flag('--agent') ?? 'claude', offenNeu = flag('--offen');
if (!['claude', 'codex'].includes(agent)) stopp('--agent ist claude oder codex.');
if (befehl === 'status') zeigeStatus();
else if (befehl === 'start') start(rest[0], rest[1], agent);
else if (befehl === 'ende') ende(rest[0], agent, offenNeu, ohnePush);
else console.log('node werkzeug.mjs status | start <thema> "<aufgabe>" [--agent codex] | ende [<thema>] [--offen "<Hinweis>"] [--ohne-push]');
