// The end-of-session check in a clone several sessions share: it must hold a session to its
// own unsaved work and stop asking it about a neighbour's (.claude/hooks/own-changes.mjs).
// Every doubt must land on the side of asking: no transcript, a background command, a
// subagent still running. Work that keeps an old date (mv, cp -p, rsync -a, unzip) or that
// names only its folder (rm -r drafts/) is still the session's own.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, realpathSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { windows, attribute, names } from '../.claude/hooks/own-changes.mjs';

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ID = ['-c', 'user.name=Sam', '-c', 'user.email=sam@example.com'];
const git = (cwd, ...a) => execFileSync('git', [...ID, ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const iso = (ms) => new Date(ms).toISOString();

/** A transcript with one tool call per [start, end] pair (end null: never returned). */
function transcript(calls) {
  const lines = [];
  calls.forEach(([start, end, name = 'Bash', input = { command: 'true' }], i) => {
    lines.push({ type: 'assistant', timestamp: iso(start), message: { content: [{ type: 'tool_use', id: `t${i}`, name, input }] } });
    if (end !== null) lines.push({ type: 'user', timestamp: iso(end), message: { content: [{ type: 'tool_result', tool_use_id: `t${i}`, content: 'ok' }] } });
  });
  return lines.map((l) => JSON.stringify(l)).join('\n');
}

// ------------------------------------------------------------------ the rule itself

test('a file changed during one of this session\'s calls is its own; one changed between them is not', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const spans = windows(transcript([[t0, t0 + 5000], [t0 + 60000, t0 + 61000]]), t0 + 3600000);
  const { mine, others } = attribute([
    { repo: 'notes', path: 'a.md', mtime: t0 + 3000 },
    { repo: 'notes', path: 'b.md', mtime: t0 + 30000 },
    { repo: 'sales', commit: 'abc1234', time: t0 + 60500 },
  ], spans);
  assert.deepEqual(mine.map((l) => l.path || l.commit), ['a.md', 'abc1234']);
  assert.deepEqual(others.map((l) => l.path), ['b.md']);
});

test('a read cannot have written anything, however long it took', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const spans = windows(transcript([[t0, t0 + 20000, 'Read', { file_path: '/x/notes/a.md' }]]), t0 + 60000);
  assert.equal(attribute([{ repo: 'notes', path: 'a.md', mtime: t0 + 5000 }], spans).mine.length, 0);
});

test('a background command or a subagent covers everything after it started', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const now = t0 + 3600000;
  for (const call of [[t0, t0 + 100, 'Bash', { command: 'npm run import', run_in_background: true }], [t0, t0 + 100, 'Agent', { prompt: 'x' }], [t0, null]]) {
    const { mine } = attribute([{ repo: 'notes', path: 'late.md', mtime: t0 + 1800000 }], windows(transcript([call]), now));
    assert.equal(mine.length, 1, `${call[2] || 'unfinished call'} must cover a later change`);
  }
});

test('a subagent that can only read does not claim a neighbour\'s later change', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const now = t0 + 3600000;
  const late = [{ repo: 'notes', path: 'late.md', mtime: t0 + 1800000 }];
  const lookup = windows(transcript([[t0, t0 + 100, 'Agent', { subagent_type: 'web-fetch', prompt: 'read a page' }]]), now);
  assert.equal(attribute(late, lookup).mine.length, 0);
  const writer = windows(transcript([[t0, t0 + 100, 'Agent', { subagent_type: 'general-purpose', prompt: 'x' }]]), now);
  assert.equal(attribute(late, writer).mine.length, 1, 'a subagent that may write still covers it');
});

test('without a baseline, a deleted file is this session\'s only if one of its calls named it', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const spans = windows(transcript([[t0, t0 + 100, 'Bash', { command: 'git rm drafts/old-brochure.md' }]]), t0 + 1000);
  const { mine, others } = attribute([
    { repo: 'notes', path: 'drafts/old-brochure.md', mtime: null },
    { repo: 'notes', path: 'drafts/someone-elses.md', mtime: null },
  ], spans);
  assert.deepEqual(mine.map((l) => l.path), ['drafts/old-brochure.md']);
  assert.deepEqual(others.map((l) => l.path), ['drafts/someone-elses.md']);
});

test('a path is named by the file or one of its folders, as whole segments only', () => {
  assert.ok(names('rm -r drafts/', 'drafts/old/brochure.md'));
  assert.ok(names('git rm -r "drafts"', 'drafts/brochure.md'));
  assert.ok(names('/Users/sam/Projects/notes/inbox/scan.pdf', 'inbox/scan.pdf'));
  assert.ok(!names('cat data.md', 'a.md'), 'data.md is not a.md');
  assert.ok(!names('ls docs-old/', 'docs/guide.md'), 'docs-old is not docs');
});

test('a file moved or copied in with its old date is this session\'s when a call named it or its folder', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const old = t0 - 30 * 86400000;
  const spans = windows(transcript([
    [t0, t0 + 100, 'Bash', { command: 'mv ~/Downloads/invoice-0412.pdf inbox.pdf' }],
    [t0 + 1000, t0 + 1100, 'Bash', { command: 'cp -p ~/scans/*.pdf receipts/' }],
  ]), t0 + 60000);
  const { mine, others } = attribute([
    { repo: 'notes', path: 'inbox.pdf', mtime: old },
    { repo: 'notes', path: 'receipts/2026/scan-1.pdf', mtime: old },
    { repo: 'notes', path: 'drafts/theirs.md', mtime: old },
  ], spans);
  assert.deepEqual(mine.map((l) => l.path), ['inbox.pdf', 'receipts/2026/scan-1.pdf']);
  assert.deepEqual(others.map((l) => l.path), ['drafts/theirs.md']);
});

test('rm -r on a folder claims every file deleted under it, and only under it', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const spans = windows(transcript([[t0, t0 + 100, 'Bash', { command: 'rm -r drafts/2025/' }]]), t0 + 1000);
  const { mine, others } = attribute([
    { repo: 'notes', path: 'drafts/2025/a.md', mtime: null },
    { repo: 'notes', path: 'drafts/2025/old/b.md', mtime: null },
    { repo: 'notes', path: 'drafts/2026/c.md', mtime: null },
  ], spans);
  assert.deepEqual(mine.map((l) => l.path), ['drafts/2025/a.md', 'drafts/2025/old/b.md']);
  assert.deepEqual(others.map((l) => l.path), ['drafts/2026/c.md']);
});

test('a folder named in a file\'s content or a subagent\'s brief is not a folder written to', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const spans = windows(transcript([[t0, t0 + 100, 'Write', { file_path: '/x/notes/plan.md', content: 'clean up drafts/ next week' }]]), t0 + 600000);
  assert.equal(attribute([{ repo: 'notes', path: 'drafts/theirs.md', mtime: t0 + 300000 }], spans).mine.length, 0);
});

test('with a baseline, what arrived since the start with an older date is this session\'s; a neighbour\'s new write is not', () => {
  const t0 = Date.parse('2026-10-01T10:00:00Z');
  const spans = windows(transcript([[t0 + 1000, t0 + 2000, 'Bash', { command: 'rsync -a ~/backup/ .' }]]), t0 + 600000);
  const baselines = new Map([['notes', { at: t0, paths: new Set(['already-dirty.md']) }]]);
  const { mine, others } = attribute([
    { repo: 'notes', path: 'restored.md', mtime: t0 - 86400000 },       // rsync -a kept its date
    { repo: 'notes', path: 'gone.md', mtime: null },                     // clean at start, deleted since
    { repo: 'notes', path: 'already-dirty.md', mtime: t0 - 86400000 },   // dirty before the session
    { repo: 'notes', path: 'neighbour.md', mtime: t0 + 300000 },         // written between this session's calls
  ], spans, baselines);
  assert.deepEqual(mine.map((l) => l.path), ['restored.md', 'gone.md']);
  assert.deepEqual(others.map((l) => l.path), ['already-dirty.md', 'neighbour.md']);
  assert.equal(attribute([{ repo: 'notes', path: 'restored.md', mtime: t0 - 86400000 }], spans).mine.length, 0,
    'without a baseline, an old date outside every call stays a neighbour\'s');
});

// ------------------------------------------------------------------ through session-end.mjs

function workspace() {
  const ws = realpathSync(mkdtempSync(join(tmpdir(), 'own-')));
  mkdirSync(join(ws, 'acme-ops/.claude'), { recursive: true });
  cpSync(join(KIT, '.claude/hooks'), join(ws, 'acme-ops/.claude/hooks'), { recursive: true });
  for (const name of ['notes', 'sales']) {
    const dir = join(ws, name);
    mkdirSync(dir);
    git(dir, 'init', '-q');
    writeFileSync(join(dir, 'README.md'), `# ${name}\n`);
    git(dir, 'add', '-A'); git(dir, 'commit', '-q', '-m', 'first');
  }
  return ws;
}
const hook = (ws, file, input) => execFileSync(process.execPath, [join(ws, 'acme-ops/.claude/hooks', file), ...(file === 'own-changes.mjs' ? ['--baseline'] : [])], {
  input: JSON.stringify(input), env: { ...process.env, CLAUDE_PROJECT_DIR: ws }, encoding: 'utf8',
});
const stop = (ws, input) => hook(ws, 'session-end.mjs', input);
const touch = (path, ms) => { writeFileSync(path, 'draft\n'); utimesSync(path, ms / 1000, ms / 1000); };

test('session-end names only the repos holding this session\'s work, and stays quiet over a neighbour\'s', () => {
  const ws = workspace();
  const now = Date.now();
  const path = join(ws, 't.jsonl');
  writeFileSync(path, transcript([[now - 20000, now - 15000]]));
  touch(join(ws, 'sales/lead.md'), now - 17000);          // during this session's call
  touch(join(ws, 'notes/their-draft.md'), now - 600000);  // ten minutes earlier: a neighbour
  const out = JSON.parse(stop(ws, { transcript_path: path }));
  assert.match(out.reason, /changes in: sales\. Yours: sales\/lead\.md \(1 change\(s\) by other sessions left alone\)/);
  assert.doesNotMatch(out.reason, /in: notes|their-draft/);
  assert.match(out.reason, /reflection pass from acme-ops\/\.claude\/skills\/reflect\/SKILL\.md|at the end of acme-ops\/AGENTS\.md/,
    'the reflection pass is named from the folder the agent was opened on');

  unlinkSync(join(ws, 'sales/lead.md'));
  assert.equal(stop(ws, { transcript_path: path }), '', 'only a neighbour\'s work left: nothing to say');
});

test('without a readable transcript, session-end asks about everything, as before', () => {
  const ws = workspace();
  touch(join(ws, 'notes/their-draft.md'), Date.now() - 600000);
  const out = JSON.parse(stop(ws, { transcript_path: join(ws, 'missing.jsonl') }));
  assert.match(out.reason, /changes in: notes\. Left: notes\/their-draft\.md/);
});

test('session-end holds a session to a file it copied in with an old date, using the baseline taken at the start', () => {
  const ws = workspace();
  const now = Date.now();
  touch(join(ws, 'notes/neighbour-before.md'), now - 7200000);    // dirty before this session started
  const path = join(ws, 't.jsonl');
  writeFileSync(path, transcript([[now - 20000, now - 15000, 'Bash', { command: 'unzip -o ~/Downloads/photos.zip' }]]));
  assert.equal(hook(ws, 'own-changes.mjs', { session_id: 's-1', cwd: ws }), '', 'the baseline says nothing');
  touch(join(ws, 'sales/photo-1.jpg'), now - 86400000 * 300);       // unzipped: a date from last year
  const out = JSON.parse(stop(ws, { transcript_path: path, session_id: 's-1' }));
  assert.match(out.reason, /Yours: sales\/photo-1\.jpg \(1 change\(s\) by other sessions left alone\)/);
  assert.doesNotMatch(out.reason, /neighbour-before/);

  hook(ws, 'own-changes.mjs', { session_id: 's-1', cwd: ws });       // a resume keeps the first baseline
  assert.match(JSON.parse(stop(ws, { transcript_path: path, session_id: 's-1' })).reason, /sales\/photo-1\.jpg/);
  assert.equal(stop(ws, { transcript_path: path, session_id: 'other' }), '', 'another session\'s baseline is not this one\'s');
});

test('a commit pushed to a side branch is not delivered: session-end says to bring it to main or to say where it stopped', () => {
  const ws = workspace();
  const origin = join(ws, 'origin.git');
  git(ws, 'init', '-q', '--bare', origin);
  const dir = join(ws, 'sales');
  git(dir, 'branch', '-M', 'main');
  git(dir, 'remote', 'add', 'origin', origin);
  git(dir, 'push', '-q', '-u', 'origin', 'main');
  git(dir, 'remote', 'set-head', 'origin', 'main');
  git(dir, 'switch', '-q', '-c', 'cloud/brochure');
  const path = join(ws, 't.jsonl');
  const now = Date.now();
  writeFileSync(path, transcript([[now - 60000, now + 60000]]));
  writeFileSync(join(dir, 'brochure.md'), '# Brochure\n');
  git(dir, 'add', 'brochure.md'); git(dir, 'commit', '-q', '-m', 'brochure');
  git(dir, 'push', '-q', '-u', 'origin', 'cloud/brochure');

  const reason = JSON.parse(stop(ws, { transcript_path: path })).reason;
  assert.match(reason, /commit [0-9a-f]{7} in sales on cloud\/brochure, not on main/);
  assert.match(reason, /a side branch delivers nothing/);
  assert.match(reason, /git push origin HEAD:main/);
  assert.match(reason, /stopped on cloud\/brochure \(sales\)/);
  assert.doesNotMatch(reason, /not pushed/, 'the branch is pushed: only main lacks it');

  git(dir, 'push', '-q', 'origin', 'HEAD:main');
  assert.equal(stop(ws, { transcript_path: path }), '', 'once main has it, nothing is left');
});

test('on the default branch, a pushed commit is not a leftover and an unpushed one still is', () => {
  const ws = workspace();
  const origin = join(ws, 'origin.git');
  git(ws, 'init', '-q', '--bare', origin);
  const dir = join(ws, 'notes');
  git(dir, 'branch', '-M', 'main');
  git(dir, 'remote', 'add', 'origin', origin);
  git(dir, 'push', '-q', '-u', 'origin', 'main');
  const path = join(ws, 't.jsonl');
  const now = Date.now();
  writeFileSync(path, transcript([[now - 60000, now + 60000]]));
  writeFileSync(join(dir, 'minutes.md'), '# Minutes\n');
  git(dir, 'add', 'minutes.md'); git(dir, 'commit', '-q', '-m', 'minutes');
  const reason = JSON.parse(stop(ws, { transcript_path: path })).reason;
  assert.match(reason, /commit [0-9a-f]{7} in notes not pushed/);
  assert.doesNotMatch(reason, /side branch/);
});

test('a session that wrote and saved everything is asked for the reflection once; one that only read is not', () => {
  const ws = workspace();
  const now = Date.now();
  const id = `reflect-${process.pid}-${now}`;
  const path = join(ws, 't.jsonl');
  writeFileSync(path, transcript([[now - 20000, now - 15000, 'Read', { file_path: join(ws, 'notes/README.md') }]]));
  assert.equal(stop(ws, { transcript_path: path, session_id: id }), '', 'a session that only read: nothing to reflect on');

  writeFileSync(path, transcript([[now - 20000, now - 15000, 'Edit', { file_path: join(ws, 'notes/README.md'), old_string: 'a', new_string: 'b' }]]));
  const out = JSON.parse(stop(ws, { transcript_path: path, session_id: id }));
  assert.equal(out.decision, 'block');
  assert.match(out.reason, /^End-of-session reflection: this session changed things, and everything is saved\./);
  assert.match(out.reason, /acme-ops\/\.claude\/skills\/reflect\/SKILL\.md|acme-ops\/AGENTS\.md/);
  assert.match(out.reason, /nothing to keep from this session/);
  assert.equal(stop(ws, { transcript_path: path, session_id: id }), '', 'asked once per session');
  assert.match(JSON.parse(stop(ws, { transcript_path: path, session_id: `${id}-b` })).reason, /reflection/, 'another session is asked too');
});

test('a session asked to save its leftovers, reflection included, is not asked for the reflection again', () => {
  const ws = workspace();
  const now = Date.now();
  const id = `leftover-${process.pid}-${now}`;
  const path = join(ws, 't.jsonl');
  writeFileSync(path, transcript([[now - 20000, now - 15000, 'Write', { file_path: join(ws, 'sales/lead.md'), content: 'x' }]]));
  touch(join(ws, 'sales/lead.md'), now - 17000);
  assert.match(JSON.parse(stop(ws, { transcript_path: path, session_id: id })).reason, /unsaved or unpublished changes.*run the reflection pass/);
  unlinkSync(join(ws, 'sales/lead.md'));
  assert.equal(stop(ws, { transcript_path: path, session_id: id }), '', 'the reflection was already asked');
});
