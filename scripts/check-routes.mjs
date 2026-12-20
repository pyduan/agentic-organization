// Static checks only. Never load plugins, execute hooks or follow a skill link.
import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export function audit(files) {
  const errors = [], routes = [];
  const manual = files.get('AGENTS.md') || '';
  // A client may truncate a long manual before the closing checklist.
  if (!manual.slice(0, 2048).includes('read the rest of `AGENTS.md` from disk') ||
      !manual.trimEnd().endsWith('\n## End of project manual') ||
      !manual.includes('\n## End of every session\n'))
    errors.push('Incomplete manual or missing recovery instructions');
  const workspace = files.get('docs/workspace/AGENTS.md') || '';
  for (const [path, expected] of [
    ['CLAUDE.md', '@AGENTS.md'],
    ['docs/workspace/CLAUDE.md', '@AGENTS.md\n@{{ROUTER}}/AGENTS.md'],
  ]) {
    const body = (files.get(path) || '').replace(/<!--[^]*?-->/g, '').trim().replace(/\s*\n\s*/g, '\n');
    if (body !== expected) errors.push(path + ' must only import the shared manual');
  }
  if (!workspace.includes('{{ROUTER}}/AGENTS.md')) errors.push('Missing workspace router');
  if (files.has('AGENTS.override.md')) errors.push('Review manual override');
  for (const link of manual.matchAll(/`((?:\.claude\/skills|packs|routines)\/[\w/-]+\/SKILL\.md)`/g)) {
    if (!files.has(link[1])) errors.push('Broken route ' + link[1]);
  }
  const declared = new Set();
  for (const [path, body] of files) {
    const pack = /^packs\/([\w.-]+)\/pack\.json$/.exec(path)?.[1];
    if (!pack) continue;
    for (const name of JSON.parse(body).adds?.skills || []) {
      const target = 'packs/' + pack + '/skills/' + name + '/SKILL.md';
      if (!files.has(target)) errors.push('Broken pack entry ' + target);
      if (declared.has(target)) errors.push('Duplicate pack entry ' + target);
      declared.add(target);
    }
  }
  for (const [path, body] of files) {
    if (!path.endsWith('/SKILL.md')) continue;
    const match = /^(\.claude\/skills|packs\/([\w.-]+)\/skills|routines)\/([\w.-]+)\/SKILL\.md$/.exec(path);
    if (!match) {
      errors.push('Review alternate recipe source ' + path);
      continue;
    }
    const [, base, pack, name] = match;
    const header = /^---\n([^]*?)\n---(?:\n|$)/.exec(body)?.[1] || '';
    const description = /^description:[ \t]*(.+)$/m.exec(header)?.[1]?.trim();
    if (/^name:[ \t]*(.+)$/m.exec(header)?.[1]?.trim() !== name || !description || !/\w/.test(description))
      errors.push('Check recipe name and description ' + path);
    const guide = pack ? 'packs/' + pack + '/README.md' : 'routines/README.md';
    if (base === '.claude/skills') {
      if (!manual.includes('`' + path + '`')) errors.push('Unrouted ' + path);
    } else if (pack) {
      if (!declared.has(path)) errors.push('Undeclared recipe ' + path);
      if (!manual.includes('packs/<slug>/') || !files.has(guide)) errors.push('Missing pack route ' + path);
    } else if (!manual.includes(guide) || !files.get(guide)?.includes('(' + name + '/SKILL.md)')) {
      errors.push('Missing routine route ' + path);
    }
    routes.push(path + '  ' + description);
  }
  for (const link of (files.get('routines/README.md') || '').matchAll(/\(([\w-]+\/SKILL\.md)\)/g))
    if (!files.has('routines/' + link[1])) errors.push('Broken routine ' + link[1]);

  const events = {
    SessionStart: ['own-changes', 'workspace-sync', 'kit-news', 'open-decisions', 'check-workspace'],
    UserPromptSubmit: ['workspace-sync'],
    PreToolUse: ['send-guard'],
    PostToolUse: ['register-guard', 'ux-pass'],
    Stop: ['session-end', 'derived', 'turn-check'],
  };
  for (const path of ['.claude/settings.json', 'docs/workspace/settings.json']) {
    const parent = path.startsWith('docs/');
    const hooks = JSON.parse(files.get(path)).hooks;
    for (const [event, names] of Object.entries(events)) {
      if (parent && event === 'PostToolUse') continue; // manual checks in the workspace
      for (const name of names) {
        const folder = ['workspace-sync', 'kit-news', 'open-decisions', 'check-workspace'].includes(name) ? 'scripts' : '.claude/hooks';
        const script = folder + '/' + name + '.mjs';
        const target = '${CLAUDE_PROJECT_DIR}/' + (parent ? '{{ROUTER}}/' : '') + script;
        const found = hooks[event]?.some(group =>
          (event !== 'PreToolUse' || group.matcher === 'mcp__.*|Bash') &&
          (event !== 'PostToolUse' || group.matcher === (name === 'ux-pass' ? 'Write' : 'Write|Edit|MultiEdit')) &&
          group.hooks.some(h => h.type === 'command' && h.command === 'node' && h.args?.[0] === target));
        if (!files.has(script) || !found) errors.push(path + ' ' + event + ' missing ' + name);
      }
    }
  }
  return { errors, routes };
}

export function inventory() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--',
    'AGENTS.md', 'AGENTS.override.md', 'CLAUDE.md', 'docs/workspace', '.claude/settings.json',
    '.claude/hooks/*.mjs', ':(glob)scripts/*.mjs', 'packs/*/README.md', 'packs/*/pack.json', 'routines/README.md', '*/SKILL.md'],
    { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const files = new Map();
  for (const path of paths) {
    let current = root;
    for (const part of path.split('/')) {
      current = resolve(current, part);
      if (lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink())
        throw new Error('Review link before checking ' + path);
    }
    if (!lstatSync(current, { throwIfNoEntry: false })?.isFile()) continue;
    const read = /^packs\/[\w.-]+\/pack\.json$/.test(path)
      || /^(?:AGENTS.md|CLAUDE.md|docs\/workspace\/(?:AGENTS.md|CLAUDE.md|settings.json)|\.claude\/settings.json|routines\/README.md)$/.test(path)
      || /^(?:\.claude\/skills|packs\/[\w.-]+\/skills|routines)\/[\w.-]+\/SKILL\.md$/.test(path);
    files.set(path, read ? readFileSync(resolve(root, path), 'utf8').replaceAll('\r\n', '\n') : '');
  }
  return files;
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { routes, errors } = audit(inventory());
  if (process.argv.includes('--list')) console.log(routes.sort().join('\n'));
  for (const error of errors) console.error(error);
  console.log(routes.length + ' recipes, ' + errors.length + ' routing errors');
  if (errors.length) process.exitCode = 1;
}
