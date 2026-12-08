// Vollbild-Animationen (DESIGN.md 17, Test) und Ton „studio“ (07.12.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutDesign22, makeDesign22Composition, makeMeasure } from '../theme-composition-design22.mjs';
import { planFuer } from '../abschnitte.mjs';
import { versatzWerte, tonBlende, TON } from '../vorbereiten.mjs';

const ctx = () => ({ measure: makeMeasure(), heads: () => [], errors: [], warnings: [], notes: [], duration: 60, followers: 100 });
const eingabe = broll => ({ einstieg: { h1: 'Test', end: 3 }, kapitel: [], outroStart: 55, broll });

test('broll: gültiger Eintrag kommt in Plan, Bühne und Zeitleiste', () => {
  const c = ctx(), plan = layoutDesign22(eingabe([{ id: 'br-eins', start: 5, end: 9 }]), c);
  assert.deepEqual(c.errors, []);
  plan.brollJs = "window.BROLL_SZENEN={'br-eins':()=>{}};"; plan.brollCss = '.probe{color:red}'; plan.captions = [];
  const html = makeDesign22Composition(plan);
  assert.match(html, /id="br-eins" class="clip"[^>]*data-kind="broll"/);
  assert.match(html, /\.probe\{color:red\}/);
  assert.match(html, /BROLL_SZENEN\|\|\{\}/);
  assert.ok(html.indexOf('id="br-eins"') > html.indexOf('id="top"'), 'Bühne liegt über den oberen Texten');
});

test('broll: Überlappung, falsche id und Lauf ins Outro sind Fehler', () => {
  const c = ctx();
  layoutDesign22(eingabe([{ id: 'br-a', start: 5, end: 9 }, { id: 'br-b', start: 8, end: 12 }, { id: 'x', start: 50, end: 57 }]), c);
  assert.equal(c.errors.filter(e => /überlappen|muss mit|ins Outro/.test(e)).length, 3);
});

test('broll: ohne Einträge bleibt die Komposition unverändert; Abschnitte ohne Szene tragen kein Skript', () => {
  const c = ctx(), plan = layoutDesign22(eingabe(undefined), c); plan.captions = [];
  assert.equal(plan.broll, undefined);
  assert.doesNotMatch(makeDesign22Composition(plan), /BROLL|br-buehne/);
  const mit = { ...plan, broll: [{ id: 'br-a', start: 5, end: 9 }], brollJs: 'x', brollCss: 'y' };
  const q = planFuer(mit, 20, 30); assert.equal(q.brollJs, undefined); assert.doesNotMatch(makeDesign22Composition(q), /BROLL|br-buehne/);
  assert.equal(planFuer(mit, 0, 10).brollJs, 'x');
});

test('Ton „studio“: Versatz wird gefunden', () => {
  let z = 1; const r = () => (z = (z * 16807) % 2147483647) / 2147483647 - 0.5;
  const ref = Float32Array.from({ length: 8000 }, r), y = new Float32Array(9200);
  for (let i = 0; i < ref.length; i++) y[i + 354] = ref[i];
  const v = versatzWerte(ref, y, 1200);
  assert.equal(v.werte, 354); assert.ok(v.guete > 0.8);
  assert.equal(TON.studio.lufs, -14);
});

test('Tonblende: ohne Eintrag wie bisher 5 ms, sonst einstellbar und nie länger als ein Viertel', () => {
  assert.equal(tonBlende(2, null), 'afade=t=in:st=0:d=0.005,afade=t=out:st=1.995000:d=0.005');
  assert.equal(tonBlende(2, [0.012, 0.03]), 'afade=t=in:st=0:d=0.012,afade=t=out:st=1.970000:d=0.03');
  assert.equal(tonBlende(0.08, [0.012, 0.03]), 'afade=t=in:st=0:d=0.012,afade=t=out:st=0.060000:d=0.02');
});

test('Collegeblock-Vorlage: Skript lädt und kommt in die Komposition', async () => {
  const fs = await import('node:fs'), vm = await import('node:vm');
  const js = fs.readFileSync(new URL('../templates/collegeblock/broll.js', import.meta.url), 'utf8');
  const welt = { window: {} }; vm.runInNewContext(js, welt);
  assert.deepEqual(Object.keys(welt.window.BROLL_SZENEN), ['br-beispiel']);
  const c = ctx(), plan = layoutDesign22(eingabe([{ id: 'br-beispiel', start: 5, end: 12 }]), c); plan.captions = [];
  plan.brollJs = js; plan.brollCss = fs.readFileSync(new URL('../templates/collegeblock/broll.css', import.meta.url), 'utf8');
  assert.deepEqual(c.errors, []); assert.match(makeDesign22Composition(plan), /br-beispiel/);
});
