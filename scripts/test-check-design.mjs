// Self-test of check-design.mjs: each family of rules on a small file, a DESIGN.md's tokens and the baseline.
// node --test test-check-design.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-design.mjs');
const run = (...a) => {
  const r = spawnSync(process.execPath, [SCRIPT, '--json', ...a], { encoding: 'utf8' });
  return { code: r.status, found: r.stdout.trim().startsWith('[') ? JSON.parse(r.stdout) : [], err: r.stderr, out: r.stdout };
};
const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'check-design-'));
const rules = (found) => [...new Set(found.map((f) => f.rule))].sort();

test('les signes d’impeccable et d’unslop', () => {
  const d = dir();
  fs.writeFileSync(path.join(d, 'a.css'), [
    '.a { transition: all .2s; }',
    '.b { font-size: 10px; }',
    '.c { border-left: 3px solid red; }',
    '.d:hover { transform: scale(1.05); }',
    '.e { padding: 9px; }',
    '.f { font-size: 10px; } /* slop-ok : un repère dessiné */',
  ].join('\n'));
  const { code, found } = run(d);
  assert.equal(code, 2);
  assert.deepEqual(rules(found), ['hover-scale', 'off-scale-spacing', 'side-tab', 'tiny-text', 'transition-all']);
});

test('les tics d’interface', () => {
  const d = dir();
  fs.writeFileSync(path.join(d, 'a.html'), [
    '<button class="bg-indigo-600">Go</button>',
    '<style>.g { backdrop-filter: blur(12px); }</style>',
    '<p class="k">// SYSTEM STATUS</p>',
    '<p class="k">01 — OVERVIEW</p>',
    '<p>Une phrase // normale</p>',
  ].join('\n'));
  const { found } = run(d);
  assert.deepEqual(rules(found).filter((r) => ['template-purple', 'glass-blur', 'eyebrow-furniture'].includes(r)), ['eyebrow-furniture', 'glass-blur', 'template-purple']);
  assert.equal(found.filter((f) => f.rule === 'eyebrow-furniture').length, 2);
});

test('une règle permise ne remonte pas', () => {
  const d = dir();
  fs.writeFileSync(path.join(d, 'a.css'), '.a { transition: all .2s; }\n');
  assert.equal(run('--allow', 'transition-all', d).code, 0);
});

test('les jetons du DESIGN.md', () => {
  const d = dir();
  fs.writeFileSync(path.join(d, 'DESIGN.md'), '# x\n\n```json design-tokens\n{ "colors": ["#16150F", "#fff"], "fonts": ["Inter"], "fontSizes": [11, 14], "radii": [8, 999] }\n```\n');
  fs.mkdirSync(path.join(d, 'src'));
  fs.writeFileSync(path.join(d, 'src', 'a.css'), [
    '.ok { color: #16150f; background: #FFFFFF; font-size: 14px; border-radius: 8px; font-family: Inter, sans-serif; }',
    '.couleur { color: #123456; }',
    '.taille { font-size: 13px; }',
    '.rayon { border-radius: 6px; }',
  ].join('\n'));
  fs.writeFileSync(path.join(d, 'src', 'b.mjs'), 'export const AVATAR = "#123456";\n');
  const { found } = run('--tokens', path.join(d, 'DESIGN.md'), path.join(d, 'src'));
  assert.deepEqual(found.map((f) => `${path.basename(f.file)}:${f.line} ${f.rule}`).sort(),
    ['a.css:2 off-system-color', 'a.css:3 off-system-font-size', 'a.css:4 off-system-radius']);
});

test('la ligne de base : seul ce qui la dépasse échoue', () => {
  const d = dir();
  const css = path.join(d, 'a.css');
  const base = path.join(d, 'base.json');
  fs.writeFileSync(css, '.a { font-size: 10px; }\n');
  assert.equal(run('--baseline', base, '--write-baseline', d).code, 0);
  assert.equal(run('--baseline', base, d).code, 0);
  fs.appendFileSync(css, '.b { font-size: 9px; }\n');
  const { code, found } = run('--baseline', base, d);
  assert.equal(code, 2);
  assert.equal(found.length, 2);
});

test('la cohérence : jetons redéfinis, valeurs à la main, primitives réécrites, composant défini deux fois', () => {
  const d = dir();
  fs.writeFileSync(path.join(d, 'DESIGN.md'), '# x\n\n```json design-tokens\n{ "foundation": { "--leading-display": "1.05" } }\n```\n');
  fs.writeFileSync(path.join(d, 'a.css'), [
    ':root { --gap-4: 18px; --leading-display: 1.05; --type-2: 22px; --type-1: calc(var(--type-base) * 2); }',
    '.titre { font-size: 14px; }',
    '.bloc { padding: 16px; margin: 6px; }',
    '.fondu { transition: opacity 200ms; }',
    '.ok { font-size: var(--type-1); padding: var(--gap-4); transition: opacity var(--dur-2) var(--ease); }',
    '.pile { display: flex; flex-direction: column; gap: 8px; }',
    '.cartes { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }',
    '.carte { border-radius: 12px; }',
    '@media (prefers-reduced-motion: reduce) { :root { --dur-1: 0ms; } }',
  ].join('\n'));
  fs.writeFileSync(path.join(d, 'b.css'), ['.carte { border-radius: 8px; }', '.pareil { color: red; }'].join('\n'));
  fs.writeFileSync(path.join(d, 'c.css'), ['.pareil { color: red; }', ':root { --type-base: 16px; }'].join('\n'));
  fs.writeFileSync(path.join(d, 'e.css'), ':root { --type-base: 15px; }\n');
  fs.writeFileSync(path.join(d, 'f.css'), ':root { --type-base: 15px; }\n');
  const out = path.join(d, 'metrics.json');
  const { found } = run('--coherence', '--tokens', path.join(d, 'DESIGN.md'), '--metrics-out', out, d);
  const got = found.filter((f) => f.src.startsWith('coherence')).map((f) => `${path.basename(f.file)}:${f.line} ${f.rule}`).sort();
  assert.deepEqual(got, ['a.css:1 foundation-drift', 'a.css:2 hand-font-size', 'a.css:3 hand-spacing', 'a.css:4 hand-duration',
    'a.css:6 hand-spacing', 'a.css:6 reinvents-stack', 'a.css:7 reinvents-grid', 'b.css:1 component-redefined', 'c.css:2 foundation-split']);
  const m = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(m.distinct.radii, 2);
  assert.equal(m.tokenShare.type, 50);
});

test('sans --coherence, rien de la cohérence', () => {
  const d = dir();
  fs.writeFileSync(path.join(d, 'a.css'), '.pile { display: flex; flex-direction: column; gap: 8px; font-size: 14px; }\n');
  assert.equal(run(d).found.filter((f) => f.src.startsWith('coherence')).length, 0);
});
