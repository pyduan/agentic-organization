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
//   --coherence       also checks the design system's coherence: foundation tokens redefined, sizes, gaps and
//                     durations written by hand where a token exists, a layout primitive rewritten, the same
//                     component class defined differently in two files; prints the system's metrics
//   --metrics-out     with --coherence, writes the metrics as JSON (for a report across repos)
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
const VALUED = ['--allow-font', '--allow', '--tokens', '--baseline', '--metrics-out'];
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
  { id: 'template-purple', src: 'LLM UI smells (birep)', re: /#(6366f1|8b5cf6|7c3aed|a855f7|4f46e5|818cf8)\b|\b(bg|from|to|via|text|border)-(indigo|violet)-[1-9]00\b/i },
  { id: 'glass-blur', src: 'LLM UI smells (birep)', re: /backdrop-filter:\s*blur|backdrop-blur/ },
  { id: 'eyebrow-furniture', src: 'LLM UI smells (birep)', re: />\s*(\/\/\s*[A-Z]|0\d\s*(—|–|\/\/|\.)\s*[A-Z]{3})/ },
];

// The DESIGN.md tokens: in stylesheets and templates only, and only for the kinds of token it declares.
if (tokens) {
  if (COLORS.size) RULES.push({ id: 'off-system-color', src: 'DESIGN.md', style: true, test: (l) => (l.match(/#[0-9a-fA-F]{3,8}\b/g) || []).some((h) => [3, 4, 6, 8].includes(h.length - 1) && !COLORS.has(hex6(h))) && !/url\(|href=|&#|#[0-9a-f]{3,8}["']?\s*\)?\s*;?\s*\/\//i.test(l) });
  if (SIZES.size) RULES.push({ id: 'off-system-font-size', src: 'DESIGN.md', style: true, test: (l) => [...l.matchAll(/font-size:\s*([0-9.]+)px|text-\[([0-9.]+)px\]|font:\s*(?:\d{3}\s+)?([0-9.]+)px/g)].some((m) => !SIZES.has(Number(m[1] || m[2] || m[3]))) });
  if (RADII.size) RULES.push({ id: 'off-system-radius', src: 'DESIGN.md', style: true, test: (l) => [...l.matchAll(/border-radius:\s*([0-9.]+)px(?!\s+[0-9])|rounded-\[([0-9.]+)px\]/g)].some((m) => !RADII.has(Number(m[1] || m[2]))) });
}

// Coherence: is the system used, not only respected? The foundation's values are the kit's (lib/base.css),
// overridden by the tokens' "foundation" object for a brand's own choices (a type base, a display leading).
const coherence = args.includes('--coherence');
const FOUNDATION = {
  '--type-ratio': '1.25', '--leading-text': '1.5', '--leading-ui': '1.3', '--measure': '70ch', '--target': '40px',
  '--gap-1': '4px', '--gap-2': '8px', '--gap-3': '12px', '--gap-4': '16px', '--gap-5': '24px', '--gap-6': '32px',
  '--gap-7': '48px', '--gap-8': '64px', '--gap-9': '96px',
  '--ease': 'cubic-bezier(0.23,1,0.32,1)', '--dur-1': '120ms', '--dur-2': '200ms', '--dur-3': '320ms',
  ...(tokens?.foundation || {}),
};
const norm = (v) => String(v).replace(/\s+/g, '').replace(/!important$/, '').toLowerCase();
const GAP_PX = new Set(Object.entries(FOUNDATION).filter(([k]) => k.startsWith('--gap-')).map(([, v]) => parseFloat(v)));
const FOUNDATION_DECL = /(--(?:type-base|type-ratio|type-(?:m1|[0-5])|leading-[a-z]+|measure|target|gap-\d|ease|dur-\d))\s*:\s*([^;}]+)/g;
const declared = {};  // var -> [{ file, line, value }], for the values a brand picks (one per repo)
const metrics = { files: 0, fontSizes: new Set(), radii: new Set(), colors: new Set(), shadows: new Set(), spacing: new Set(),
  durations: new Set(), uses: { typeToken: 0, typeLiteral: 0, gapToken: 0, gapLiteral: 0, durToken: 0, durLiteral: 0, primitives: 0 } };
const classes = {};   // .class -> [{ file, line, decl }]
if (coherence) RULES.push(
  { id: 'foundation-drift', src: 'coherence', style: true, test: (l) => [...l.matchAll(FOUNDATION_DECL)].some(([, k, v]) => {
    v = norm(v);
    if (/^--type-(m1|[0-5])$/.test(k)) return !v.includes('var(--type-');
    return FOUNDATION[k] !== undefined && v !== norm(FOUNDATION[k]) && !/^0m?s$/.test(v); }) },
  { id: 'hand-font-size', src: 'coherence', style: true, re: /(?<!-)font-size:\s*[0-9.]+(px|rem)\b|(?<!-)\bfont:\s*(?:italic\s+)?(?:\d{3}\s+)?[0-9.]+(px|rem)\b/, not: /^\s*--/ },
  { id: 'hand-spacing', src: 'coherence', style: true, test: (l) => !/^\s*--/.test(l) && [...l.matchAll(/(?<![-\w])(?:margin|padding|gap|row-gap|column-gap)(?:-[a-z-]+)?:\s*([^;}]+)/g)]
    .some(([, v]) => !v.includes('var(') && (v.match(/\b[0-9.]+px\b/g) || []).some((n) => GAP_PX.has(parseFloat(n)))) },
  { id: 'hand-duration', src: 'coherence', style: true, re: /(?<![-\w])(?:transition|animation)(?:-duration)?:[^;}]*\b\d*\.?\d+m?s\b/, not: /^\s*--|var\(--dur/ },
);
const BLOCK_EXT = /\.(css|scss|html|astro|svelte|vue)$/;
const PRIMITIVES = [
  { id: 'reinvents-stack', test: (d) => /display:\s*flex/.test(d) && /flex-direction:\s*column/.test(d) && /(^|;|\s)gap:/.test(d) },
  { id: 'reinvents-cluster', test: (d) => /display:\s*flex/.test(d) && /flex-wrap:\s*wrap/.test(d) && /(^|;|\s)gap:/.test(d) && !/flex-direction:\s*column/.test(d) },
  { id: 'reinvents-grid', test: (d) => /grid-template-columns:\s*repeat\(\s*auto-(fit|fill)\s*,\s*minmax\(/.test(d) },
  { id: 'reinvents-prose', test: (d) => /max-(width|inline-size):\s*[0-9.]+ch/.test(d) },
];
function scanBlocks(file, text) {
  for (const m of text.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const sel = m[1].split('\n').pop().trim().replace(/^.*\*\//, '').trim();
    const decl = m[2];
    if (!sel || sel.startsWith('@') || /(^|[\s,])\.l-/.test(sel) || !/[a-z-]+\s*:/.test(decl) || /slop-ok/.test(decl)) continue;
    const line = text.slice(0, m.index + m[0].length - m[1].length + m[1].length - m[1].split('\n').pop().length).split('\n').length;
    for (const p of PRIMITIVES) if (!allowRules.has(p.id) && p.test(decl))
      findings.push({ file, line, rule: p.id, src: 'coherence: use .' + p.id.replace('reinvents-', 'l-'), text: `${sel} { ${decl.trim().replace(/\s+/g, ' ')} }`.slice(0, 140) });
    if (/^\.[a-zA-Z][\w-]*$/.test(sel)) (classes[sel] ||= []).push({ file, line, decl: norm(decl).split(';').filter(Boolean).sort().join(';') });
  }
}
function measure(file, text) {
  metrics.files++;
  const all = (re) => [...text.matchAll(re)].map((m) => m[1]);
  for (const v of all(/(?<!-)font-size:\s*([0-9.]+(?:px|rem))/g)) metrics.fontSizes.add(v);
  for (const v of all(/border-radius:\s*([0-9.]+(?:px|rem|%))/g)) metrics.radii.add(v);
  for (const v of all(/(#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b)/g)) metrics.colors.add(hex6(v));
  for (const v of all(/box-shadow:\s*([^;}]+)/g)) if (!/var\(|none/.test(v)) metrics.shadows.add(norm(v));
  for (const v of all(/(?<![-\w])(?:margin|padding|gap)(?:-[a-z-]+)?:\s*([^;}]+)/g)) for (const n of v.match(/\b[0-9.]+px\b/g) || []) metrics.spacing.add(n);
  for (const v of all(/(?:transition|animation)(?:-duration)?:[^;}]*?\b(\d*\.?\d+m?s)\b/g)) metrics.durations.add(v);
  const u = metrics.uses, n = (re) => (text.match(re) || []).length;
  u.typeToken += n(/(?<!-)font-size:\s*var\(--/g); u.typeLiteral += n(/(?<!-)font-size:\s*[0-9.]+(px|rem)/g);
  u.gapToken += n(/(?<![-\w])(?:margin|padding|gap)(?:-[a-z-]+)?:\s*var\(--/g); u.gapLiteral += n(/(?<![-\w])(?:margin|padding|gap)(?:-[a-z-]+)?:\s*[^;}v]*\b[0-9.]+px/g);
  u.durToken += n(/(?:transition|animation)(?:-duration)?:[^;}]*var\(--(?:dur|duration|motion|speed)/g); u.durLiteral += n(/(?:transition|animation)(?:-duration)?:[^;}v]*\b\d*\.?\d+m?s\b/g);
  u.primitives += n(/(?<![.\w-])l-(stack|cluster|grid|prose|card|label|title|num|target)\b/g);
  for (const [, k, v] of text.matchAll(FOUNDATION_DECL)) if (/^--(type-base|type-ratio|leading-display|measure)$/.test(k) && !/^0m?s$/.test(norm(v))) {
    const line = text.slice(0, text.indexOf(`${k}`)).split('\n').length;
    (declared[k] ||= []).push({ file, line, value: norm(v) });
  }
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
  if (coherence && STYLE_EXT.test(file)) measure(file, text);
  if (coherence && BLOCK_EXT.test(file)) scanBlocks(file, text);
}
function walk(p) {
  if (SKIP.test(p)) return;
  const st = fs.statSync(p, { throwIfNoEntry: false });
  if (!st) return;
  if (st.isDirectory()) for (const e of fs.readdirSync(p)) walk(path.join(p, e));
  else if (EXT.test(p)) scan(p);
}
targets.forEach(walk);

// Across files: a component class defined two different ways (identical copies are vendoring, not drift), and a
// value a brand picks once (type base and ratio, display leading, measure) declared with two values in one repo.
if (coherence) {
  for (const [cls, defs] of Object.entries(classes)) {
    const files = [...new Set(defs.map((d) => d.file))].sort();
    if (files.length < 2 || new Set(defs.map((d) => d.decl)).size < 2 || allowRules.has('component-redefined')) continue;
    for (const d of defs) if (d.file !== files[0])
      findings.push({ file: d.file, line: d.line, rule: 'component-redefined', src: 'coherence', text: `${cls} also defined in ${files.length - 1} other file(s), first ${files[0]}` });
  }
  for (const [k, list] of Object.entries(declared)) {
    const by = {};
    for (const d of list) by[d.value] = (by[d.value] || 0) + 1;
    const main = Object.entries(by).sort((a, b) => b[1] - a[1])[0][0];
    if (Object.keys(by).length > 1 && !allowRules.has('foundation-split'))
      for (const d of list) if (d.value !== main) findings.push({ file: d.file, line: d.line, rule: 'foundation-split', src: 'coherence', text: `${k}: ${d.value}, the rest of the repo says ${main}` });
  }
}
const pct = (a, b) => (a + b ? Math.round((100 * a) / (a + b)) : null);
const summary = coherence ? {
  files: metrics.files,
  distinct: { fontSizes: metrics.fontSizes.size, radii: metrics.radii.size, colors: metrics.colors.size, shadows: metrics.shadows.size, spacing: metrics.spacing.size, durations: metrics.durations.size },
  tokenShare: { type: pct(metrics.uses.typeToken, metrics.uses.typeLiteral), gap: pct(metrics.uses.gapToken, metrics.uses.gapLiteral), duration: pct(metrics.uses.durToken, metrics.uses.durLiteral) },
  uses: metrics.uses,
  values: { fontSizes: [...metrics.fontSizes].sort((a, b) => parseFloat(a) - parseFloat(b)), radii: [...metrics.radii].sort((a, b) => parseFloat(a) - parseFloat(b)) },
} : null;
if (summary && opt1('--metrics-out')) fs.writeFileSync(opt1('--metrics-out'), JSON.stringify(summary, null, 1) + '\n');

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
  if (summary) {
    const d = summary.distinct, t = summary.tokenShare, p = (v) => (v === null ? '-' : `${v} %`);
    console.log(`\n## coherence metrics (${summary.files} style file(s))`);
    console.log(`distinct values: ${d.fontSizes} font sizes, ${d.radii} radii, ${d.colors} colours, ${d.shadows} shadows, ${d.spacing} spacings, ${d.durations} durations`);
    console.log(`taken from a token: type ${p(t.type)}, spacing ${p(t.gap)}, durations ${p(t.duration)}; layout primitives used ${summary.uses.primitives} time(s)`);
  }
}
process.exit(shown.length ? 2 : 0);
