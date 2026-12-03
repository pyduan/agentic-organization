#!/usr/bin/env node
// check-design: the deterministic signs of impeccable (pbakaus/impeccable, its 62 rules) and unslop
// (heydamir/unslop, references/signs.md) that can be read in source code, ported by hand (impeccable's engine is a
// binary), plus the tokens a product declares in its DESIGN.md: a colour, a font size or a radius outside them is
// reported. A brand decision is passed with --allow or the tokens' "allow" list, never argued line by line.
//
// Usage: node check-design.mjs [--tokens DESIGN.md] [--baseline file.json] [--write-baseline] [--json]
//                              [--allow-font Inter,...] [--allow rule,...] <dir|file>...
//   --tokens          reads the file's ```json design-tokens``` block: { colors, fonts, fontSizes, radii, allow }
//   --baseline        fails only on what exceeds the baseline (findings per file and per rule)
//   --write-baseline  writes the current findings as the baseline, then exits 0
// Output: one line per finding, "file:line  excerpt", grouped by rule. Exit 2 when there are new findings.
// A line carrying "slop-ok" is skipped; say why on that line.
//
// Sources and licences. The rules are re-expressed, not copied: each is a regex written from the rule's description.
// - impeccable, Paul Bakaus, https://github.com/pbakaus/impeccable, Apache License 2.0
//   (https://www.apache.org/licenses/LICENSE-2.0). Rules adapted from crates/live/assets/antipatterns.json at
//   33b3a17: rewritten as source-code regexes, thresholds tuned, brand exceptions added. Not an official port.
// - unslop, Damir Sokolovsky (heydamir), https://github.com/heydamir/unslop, CC BY 4.0
//   (https://creativecommons.org/licenses/by/4.0/). Signs adapted from references/signs.md at 620163e: shortened
//   and turned into checks.
// - The tokens and baseline parts are this kit's own.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const json = args.includes('--json');
const VALUED = ['--allow-font', '--allow', '--tokens', '--baseline'];
const opt1 = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const opt = (name) => (opt1(name) || '').split(',').filter(Boolean);
const targets = args.filter((a, i) => !a.startsWith('--') && !VALUED.includes(args[i - 1]));

let tokens = null;
if (opt1('--tokens')) {
  const md = fs.readFileSync(opt1('--tokens'), 'utf8');
  const m = md.match(/```json design-tokens\n([\s\S]*?)\n```/);
  if (!m) { console.error(`${opt1('--tokens')}: no \`\`\`json design-tokens block`); process.exit(1); }
  tokens = JSON.parse(m[1]);
}
const hex6 = (h) => { h = h.toLowerCase().replace('#', ''); if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map((c) => c + c).join(''); return '#' + h.slice(0, 6); };
const COLORS = new Set((tokens?.colors || []).map(hex6));
const SIZES = new Set((tokens?.fontSizes || []).map(Number));
const RADII = new Set((tokens?.radii || []).map(Number));
const allowFonts = [...opt('--allow-font'), ...(tokens?.fonts || [])].map((s) => s.toLowerCase());
const allowRules = new Set([...opt('--allow'), ...(tokens?.allow || [])]);
const EXT = /\.(css|scss|html|astro|svelte|vue|jsx|tsx|js|mjs|ts|md|mdx|njk|liquid|ejs|hbs|tmpl|gohtml|py)$/;
const STYLE_EXT = /\.(css|scss|html|astro|svelte|vue|jsx|tsx)$/;
const SKIP = /(^|\/)(node_modules|dist|build|\.astro|\.git|vendor|\.wrangler|coverage|\.next|out|fonts?|__snapshots__|test|tests|__tests__)(\/|$)|\.min\.|\.test\.|\.spec\./;

const OVERUSED = ['inter', 'roboto', 'fraunces', 'geist', 'plus jakarta sans', 'space grotesk'];
const BUZZ = /\b(supercharge|seamless(ly)?|unlock|revolutioni[sz]e|streamline|empower|world-class|enterprise-grade|next-generation|cutting-edge|game-?changer|r[ée]volutionn(e|aire)|boostez|lib[ée]rez (tout )?le potentiel|sans effort|nouvelle g[ée]n[ée]ration|de pointe|cl[ée] en main)\b/i;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2728}\u{2B50}\u{26A1}\u{2705}\u{274C}\u{1F680}]/u;

// Each rule: id, source (I = impeccable, U = unslop, P = the owner's brand rules), a test on one line.
const RULES = [
  { id: 'gradient-text', src: 'I+U+P', re: /background-clip:\s*text|-webkit-background-clip:\s*text|bg-clip-text/ },
  { id: 'gradient', src: 'P (no gradient) + I ai-color-palette', re: /(linear|radial|conic)-gradient\(/, not: /repeating-linear-gradient\([^)]*transparent|mask|var\(--[a-z-]*(hach|stripe|sheen)/i },
  { id: 'side-tab', src: 'I', re: /border-(left|inline-start):\s*(?:[3-9]|\d{2,})px\s+solid/ },
  { id: 'dark-glow', src: 'I+U', re: /(box|text)-shadow:[^;]*\b0\s+0\s+(?:[1-9]\d)px[^;]*(rgba?\((?!0,\s*0,\s*0|255,\s*255,\s*255)|#(?!0{3,6}\b|f{3,6}\b)[0-9a-f]{3,8})/i },
  { id: 'bounce-easing', src: 'I+U', re: /cubic-bezier\([^)]*,\s*(1\.[2-9]|[2-9])\d*\s*,|cubic-bezier\([^)]*-0?\.\d+|animate-bounce|\bbounce\b.*(animation|keyframes)|(animation|keyframes).*\bbounce\b/ },
  { id: 'pulsing', src: 'I+U', re: /animate-(pulse|ping)|animation:[^;]*\b(pulse|ping|breath)/i },
  { id: 'transition-all', src: 'U', re: /transition:\s*all\b|transition-all\b/ },
  { id: 'hover-scale', src: 'U', re: /hover:scale-|:hover[^{]*\{[^}]*transform:\s*scale\(1\.[0-9]/ },
  { id: 'heavy-heading', src: 'U', re: /font-weight:\s*(800|900)\b|font-(extrabold|black)\b/ },
  { id: 'uppercase-tracked', src: 'U (I: kicker)', re: /text-transform:\s*uppercase/ },
  { id: 'wide-tracking', src: 'I', re: /letter-spacing:\s*(0?\.(0[6-9]|[1-9]\d*)em|[2-9](\.\d+)?px)/, not: /uppercase/ },
  { id: 'extreme-negative-tracking', src: 'I+U', re: /letter-spacing:\s*-0?\.(0[6-9]|[1-9])\d*em/ },
  { id: 'tiny-text', src: 'I', re: /font-size:\s*(?:([0-9]|10)(\.\d+)?px|0?\.[0-5]\d*r?em)\b/ },
  { id: 'tight-leading', src: 'I', re: /line-height:\s*(1(\.[01]\d*)?|0?\.\d+)\s*[;}]/, not: /h1|h2|display|titre|title|hero|num|chiffre|stat|icon|btn|button|badge|pill/i },
  { id: 'justified-text', src: 'I', re: /text-align:\s*justify/ },
  { id: 'italic-emphasis', src: 'U', re: /font-style:\s*italic/ },
  { id: 'overused-font', src: 'I', test: (l) => { const m = l.match(/font-family:\s*([^;}]+)/i); if (!m) return false; const f = m[1].split(',')[0].replace(/['"]/g, '').trim().toLowerCase(); return OVERUSED.includes(f) && !allowFonts.includes(f); } },
  { id: 'off-scale-spacing', src: 'U (4 px step)', re: /\b(?:margin|padding|gap)(?:-[a-z-]+)?:\s*[^;]*\b(?:[1357]|9|1[13579]|2[13579]|3[13579])px\b/ },
  { id: 'emoji', src: 'U + P interface', test: (l) => EMOJI.test(l) },
  { id: 'exclamation', src: 'U + P interface', re: />[^<>{}]*[A-Za-zÀ-ÿ]\s?!\s*</ },
  { id: 'em-dash', src: 'P writing (I: at saturation only)', re: />[^<>{}]*—[^<>{}]*</ },
  { id: 'marketing-buzzword', src: 'I+U', test: (l) => BUZZ.test(l) && />[^<]*$|^[^<>{};=]*$|["'`]/.test(l) },
  { id: 'greeting-headline', src: 'U', re: /<h[12][^>]*>\s*(Bienvenue|Welcome|Bonjour|Hello)\b/i },
  { id: 'wordy-placeholder', src: 'U', re: /placeholder=["'][^"']*(\.\.\.|…)["']/ },
  { id: 'nested-radius-pill', src: 'U', re: /border-radius:\s*(999|9999|100)px/ },
];

// The DESIGN.md tokens: in stylesheets and templates only, and only for the kinds of token it declares.
if (tokens) {
  if (COLORS.size) RULES.push({ id: 'off-system-color', src: 'DESIGN.md', style: true, test: (l) => (l.match(/#[0-9a-fA-F]{3,8}\b/g) || []).some((h) => [3, 4, 6, 8].includes(h.length - 1) && !COLORS.has(hex6(h))) && !/url\(|href=|&#|#[0-9a-f]{3,8}["']?\s*\)?\s*;?\s*\/\//i.test(l) });
  if (SIZES.size) RULES.push({ id: 'off-system-font-size', src: 'DESIGN.md', style: true, test: (l) => [...l.matchAll(/font-size:\s*([0-9.]+)px|text-\[([0-9.]+)px\]|font:\s*(?:\d{3}\s+)?([0-9.]+)px/g)].some((m) => !SIZES.has(Number(m[1] || m[2] || m[3]))) });
  if (RADII.size) RULES.push({ id: 'off-system-radius', src: 'DESIGN.md', style: true, test: (l) => [...l.matchAll(/border-radius:\s*([0-9.]+)px(?!\s+[0-9])|rounded-\[([0-9.]+)px\]/g)].some((m) => !RADII.has(Number(m[1] || m[2]))) });
}

const findings = [];
function scan(file) {
  const text = fs.readFileSync(file, 'utf8');
  if (text.length > 600000) return;
  const isProse = /\.(md|mdx)$/.test(file);
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (line.length > 2000 || /slop-ok/.test(line)) return;
    for (const r of RULES) {
      if (allowRules.has(r.id)) continue;
      if (isProse && !['em-dash', 'marketing-buzzword', 'emoji'].includes(r.id)) continue;
      if (r.style && !STYLE_EXT.test(file)) continue;
      if (isProse && r.id === 'em-dash') { if (!line.includes('—')) continue; }
      else if (r.test ? !r.test(line) : !r.re.test(line)) continue;
      if (r.not && r.not.test(line)) continue;
      findings.push({ file, line: i + 1, rule: r.id, src: r.src, text: line.trim().slice(0, 140) });
    }
  });
}
function walk(p) {
  if (SKIP.test(p)) return;
  const st = fs.statSync(p, { throwIfNoEntry: false });
  if (!st) return;
  if (st.isDirectory()) for (const e of fs.readdirSync(p)) walk(path.join(p, e));
  else if (EXT.test(p)) scan(p);
}
targets.forEach(walk);

// The baseline: findings per file and per rule on the day the check was wired. Only what exceeds it fails; a fix
// lowers it at the next --write-baseline.
const key = (f) => `${f.file}\u0000${f.rule}`;
const counts = {};
for (const f of findings) counts[key(f)] = (counts[key(f)] || 0) + 1;
const basePath = opt1('--baseline');
if (args.includes('--write-baseline')) {
  if (!basePath) { console.error('--write-baseline needs --baseline <file>'); process.exit(1); }
  const out = {};
  for (const [k, n] of Object.entries(counts).sort()) { const [file, rule] = k.split('\u0000'); (out[file] ||= {})[rule] = n; }
  fs.writeFileSync(basePath, JSON.stringify(out, null, 1) + '\n');
  console.log(`baseline: ${findings.length} finding(s) in ${Object.keys(out).length} file(s) -> ${basePath}`);
  process.exit(0);
}
let shown = findings;
if (basePath && fs.existsSync(basePath)) {
  const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
  const over = new Set(Object.keys(counts).filter((k) => { const [file, rule] = k.split('\u0000'); return counts[k] > ((base[file] || {})[rule] || 0); }));
  shown = findings.filter((f) => over.has(key(f)));
}
if (json) console.log(JSON.stringify(shown, null, 1));
else {
  const by = {};
  for (const f of shown) (by[f.rule] ||= []).push(f);
  const max = Number(process.env.MAX || 12);
  for (const [rule, list] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {
    console.log(`\n## ${rule} (${list.length})  [${list[0].src}]`);
    for (const f of list.slice(0, max)) console.log(`${f.file}:${f.line}  ${f.text}`);
    if (list.length > max) console.log(`… ${list.length - max} more`);
  }
  const suffix = basePath ? ` beyond the baseline (${findings.length} in all)` : '';
  console.log(`\n${shown.length} finding(s)${suffix}, ${Object.keys(by).length} rule(s)`);
}
process.exit(shown.length ? 2 : 0);
