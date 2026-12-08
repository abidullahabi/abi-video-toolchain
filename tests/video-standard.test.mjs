// Tests für den Videostandard vom 08.12.2026 (Lehren aus „Mein Lernsystem“): Ton „studio“ und weiche Kanten als Standard,
// Schnittprobe mit Abschnitten, Dauerhinweis.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { standardTon, nahtBlende, NAHT_WEICH } from '../vorbereiten.mjs';
import { abschnittsListe, py, weicheKanten } from '../schnitt.mjs';
import { dauerSchaetzung } from '../projekte.mjs';

test('Standardton: Raumtonspur → studio, sonst unverändert, Wunsch geht vor', () => {
  const iphone = [{ codec_type: 'audio', codec_tag_string: 'mp4a' }, { codec_type: 'audio', codec_tag_string: 'apac' }], live = [{ codec_type: 'audio', codec_tag_string: 'mp4a' }];
  assert.equal(standardTon(iphone), 'studio');
  assert.equal(standardTon(live), null);
  assert.equal(standardTon(iphone, 'ohne'), null);
  assert.equal(standardTon(live, 'klar'), 'klar');
  assert.throws(() => standardTon(live, 'laut'), /Unbekannte Tonverbesserung/);
});

test('Weiche Kanten und Tonblende nur bei Ton „studio“, die Auswahl geht vor', () => {
  assert.equal(weicheKanten({ ton: 'studio' }, {}), true);
  assert.equal(weicheKanten({ ton: 'studio' }, { kanten: 'eng' }), false);
  assert.equal(weicheKanten({ ton: 'studio' }, { straffen2: false }), false);
  assert.equal(weicheKanten({}, {}), false);
  assert.deepEqual(nahtBlende(null, 'studio'), NAHT_WEICH);
  assert.deepEqual(nahtBlende({ nahtBlende: [0, 0] }, 'studio'), [0, 0]);
  assert.equal(nahtBlende({}, undefined), null);
});

test('Abschnitte der Schnittprobe: Namen erben, Umstellung und Tempo stimmen, ohne Namen Fehler', () => {
  const auswahl = { ranges: [{ a: 50, b: 60, abschnitt: 'Einstieg', text: 'Ich zeige euch hier mein Lernsystem' }, { a: 10, b: 20, abschnitt: 'Schritt 1' }, { a: 21, b: 25 }] };
  const l = abschnittsListe(auswahl, [[49.9, 60.1], [10, 14], [16, 20], [21, 25]]);
  assert.deepEqual(l.map(x => [x.id, x.name, x.zeit, x.sekunden]), [['a1', 'Einstieg', 0, 10.2], ['a2', 'Schritt 1', 10.2, 12]]);
  assert.equal(l[0].anfang, 'Ich zeige euch hier mein Lernsystem');
  assert.equal(abschnittsListe(auswahl, [[49.9, 60.1], [10, 21]], 1.1).at(-1).sekunden, 10);
  assert.throws(() => abschnittsListe({ ranges: [{ a: 0, b: 1 }] }, [[0, 1]]), /abschnitt/);
});

test('kanten.py: Wörter ganz, kurze Pause bleibt, lange wird gekürzt, herausgeschnittenes Wort kommt nicht zurück', () => {
  const P = fs.mkdtempSync(path.join(os.tmpdir(), 'kanten-test-'));
  fs.mkdirSync(path.join(P, 'schnitt'));
  // Laute: 1,0–1,6 | 1,85–2,4 (0,25 s Pause) | 3,4–4,0 (1,0 s Pause) | 5,0–5,4 | 5,4–5,5 verworfen | 5,5–6,0
  const r = spawnSync('python3', ['-c', `
import numpy as np, wave, sys
sr = 16000; t = np.arange(7 * sr) / sr; x = np.zeros(t.size)
for a, b in ((1.0, 1.6), (1.85, 2.4), (3.4, 4.0), (5.0, 6.0)):
    m = (t >= a) & (t < b); x[m] = .1 * np.sin(2 * np.pi * 220 * t[m])
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()`, path.join(P, 'schnitt/speech-trocken.wav')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  fs.writeFileSync(path.join(P, 'workflow.json'), JSON.stringify({ source: '/x/IMG_0001.MOV' }));
  fs.writeFileSync(path.join(P, 'schnitt/selection.json'), JSON.stringify({ ranges: [{ id: 'a', a: 0.95, b: 4.05 }, { id: 'b', a: 4.95, b: 5.4, hardEnd: true }, { id: 'c', a: 5.5, b: 6.05, hardStart: true }] }));
  py('kanten.py', [P]);
  const k = JSON.parse(fs.readFileSync(path.join(P, 'schnitt.json'), 'utf8')).behalten;
  assert.equal(k.length, 4, JSON.stringify(k));
  assert.ok(k[0][0] <= 0.93 && k[0][1] >= 2.5 && k[0][1] < 2.6, `kurze Pause bleibt, Ende mit Nachlauf: ${k[0]}`);
  assert.ok(k[1][0] <= 3.33 && k[1][0] > 3.25 && k[1][1] >= 4.1, `Anfang mit Vorlauf: ${k[1]}`);
  assert.ok(Math.abs(k[2][1] - 5.4) < 1e-4 && Math.abs(k[3][0] - 5.5) < 1e-4, `verworfenes Wort bleibt draußen: ${k[2]} ${k[3]}`);
  fs.rmSync(P, { recursive: true, force: true });
});

test('Dauerhinweis: nur für lange Befehle, wächst mit der Länge', () => {
  assert.equal(dauerSchaetzung('storyboard', { cutDuration: 60 }), null);
  assert.equal(dauerSchaetzung('build', { cutDuration: 159 }), 19);
  assert.ok(dauerSchaetzung('vorbereiten', { cutDuration: 159, sourceDuration: 531, ton: 'studio' }) > dauerSchaetzung('vorbereiten', { cutDuration: 159, sourceDuration: 531 }));
});
