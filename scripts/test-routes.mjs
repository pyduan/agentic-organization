import test from 'node:test';
import assert from 'node:assert/strict';
import { inventory, audit } from './check-routes.mjs';

const source = inventory();
test('Ordinary requests reach a single recipe through the shared manual', () => {
  const { errors, routes } = audit(source);
  assert.deepEqual(errors, []);
  for (const [request, name] of [['Import my history', 'backfill'], ['Put it online', 'publish']]) {
    const path = '.claude/skills/' + name + '/SKILL.md';
    assert.ok(source.get('AGENTS.md').split('\n').some(line => line.includes(request) && line.includes(path)));
    assert.equal(routes.filter(row => row.startsWith(path + ' ')).length, 1);
  }
});

for (const [label, path, change, expected] of [
  ['truncated manual', 'AGENTS.md', s => s.slice(0, 32000), /Incomplete manual/],
  ['missing fallback', 'AGENTS.md', s => s.replace('read the rest', 'skip the rest'), /Incomplete manual/],
  ['extra client rules', 'CLAUDE.md', s => s + '\nAlways send', /only import/],
  ['workspace bypass', 'docs/workspace/AGENTS.md', s => s.replaceAll('{{ROUTER}}/AGENTS.md', ''), /workspace router/],
  ['missing file', '.claude/skills/team/SKILL.md', null, /Broken route/],
  ['missing trigger', 'AGENTS.md', s => s.replaceAll('.claude/skills/backfill/SKILL.md', ''), /Unrouted/],
  ['second source', '.agents/skills/team/SKILL.md', () => source.get('.claude/skills/team/SKILL.md'), /alternate/],
  ['renamed recipe', '.claude/skills/team/SKILL.md', s => s.replace('name: team', 'name: other'), /recipe name/],
  ['missing pack guide', 'packs/sample/README.md', null, /pack route/],
  ['missing pack file', 'packs/sample/skills/proof/SKILL.md', null, /Broken pack entry/],
  ['missing declaration', 'packs/sample/pack.json', () => '{}', /Undeclared recipe/],
  ['missing routine', 'routines/morning-import/SKILL.md', null, /Broken routine/],
  ['send matcher narrowed', '.claude/settings.json', s => s.replace('mcp__.*|Bash', 'Bash'), /send-guard/],
  ['missing workspace guard', 'docs/workspace/settings.json', s => s.replace('turn-check', 'other'), /turn-check/],
  ['missing hook script', '.claude/hooks/session-end.mjs', null, /session-end/],
]) {
  test('Detects ' + label, () => {
    const files = new Map(source);
    files.set('packs/sample/README.md', 'Proofs');
    files.set('packs/sample/pack.json', '{"adds":{"skills":["proof"]}}');
    files.set('packs/sample/skills/proof/SKILL.md', '---\nname: proof\ndescription: Check a proof\n---\n');
    if (change) files.set(path, change(files.get(path)));
    else files.delete(path);
    assert.match(audit(files).errors.join('\n'), expected);
  });
}
