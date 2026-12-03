// Tests für die Claude-Code-Hooks in .claude/hooks/sicherungen.mjs (03.12.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { gefaehrlich, waechterEntscheid, brauchtTests } from '../.claude/hooks/sicherungen.mjs';

test('git-schutz: Sammel-Adds und commit -a werden abgelehnt', () => {
  for (const b of ['git add -A', 'git add --all', 'git add .', 'git add ./', 'git add -u', 'git add -Av',
    'cd x && git add . && git commit -m "x"', 'git -C ~/Projekte/abi-video-toolchain add -A',
    'git commit -a -m "x"', 'git commit -am "x"', 'git commit --all', 'git commit -m "x" -a'])
    assert.ok(gefaehrlich(b), b);
});

test('git-schutz: eigene Pfade und harmlose Befehle bleiben erlaubt', () => {
  for (const b of ['git add werkzeug.mjs tests/x.test.mjs', 'git add .gitignore', 'git add -- ./CLAUDE.md',
    'git commit -m "git add -A ist verboten"', 'git commit --amend --no-edit', 'git status', 'echo "git add ."',
    'git log -5 --all', 'git add -p werkzeug.mjs', 'git commit -m "$(cat <<\'EOF\'\nText mit -a\nEOF\n)"'])
    assert.equal(gefaehrlich(b), null, b);
});

test('git-schutz als Hook: Ablehnung kommt als deny zurück', () => {
  const hook = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.claude', 'hooks', 'sicherungen.mjs');
  const r = spawnSync(process.execPath, [hook, 'git'], { input: JSON.stringify({ tool_input: { command: 'git add -A' } }), encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision, 'deny');
  const ok = spawnSync(process.execPath, [hook, 'git'], { input: JSON.stringify({ tool_input: { command: 'git status' } }), encoding: 'utf8' });
  assert.equal(ok.stdout, '');
});

test('Werkzeug-Wächter: Hauptordner, fremder Status und Ausnahmen', () => {
  const frei = { status: 'frei', agent: 'claude' };
  assert.ok(waechterEntscheid({ rel: 'schnitt.mjs', imHauptordner: true, ignoriert: false, status: frei, zweig: 'main' }));
  assert.equal(waechterEntscheid({ rel: 'projects/A/workflow.json', imHauptordner: true, ignoriert: false, status: frei, zweig: 'main' }), null);
  assert.equal(waechterEntscheid({ rel: 'werkzeug-status.json', imHauptordner: true, ignoriert: false, status: frei, zweig: 'main' }), null);
  assert.equal(waechterEntscheid({ rel: 'analysis/x.json', imHauptordner: true, ignoriert: true, status: frei, zweig: 'main' }), null);
  assert.equal(waechterEntscheid({ rel: '../anderswo.txt', imHauptordner: true, ignoriert: false, status: frei, zweig: 'main' }), null);
  const codex = { status: 'in_arbeit', agent: 'codex', zweig: 'codex/x', seit: 'heute', aufgabe: 'y' };
  assert.ok(waechterEntscheid({ rel: 'schnitt.mjs', imHauptordner: false, ignoriert: false, status: codex, zweig: 'claude/z' }));
  const claude = { status: 'in_arbeit', agent: 'claude', zweig: 'claude/z' };
  assert.equal(waechterEntscheid({ rel: 'schnitt.mjs', imHauptordner: false, ignoriert: false, status: claude, zweig: 'claude/z' }), null);
  assert.ok(waechterEntscheid({ rel: 'schnitt.mjs', imHauptordner: false, ignoriert: false, status: claude, zweig: 'claude/anderes' }));
});

test('Tests nach Änderung: nur bei Werkzeugskripten', () => {
  assert.ok(brauchtTests('schnitt.mjs'));
  assert.ok(brauchtTests('experiments/deliver.py'));
  assert.ok(!brauchtTests('projects/A/plan.mjs'));
  assert.ok(!brauchtTests('README.md'));
  assert.ok(!brauchtTests('tests/output/x.mjs'));
});
