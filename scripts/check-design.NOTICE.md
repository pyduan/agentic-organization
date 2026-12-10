# Notice for scripts/check-design.mjs

`check-design.mjs` and `source/brand/design.md` ▸ *Thresholds in numbers* adapt two open works. No file of either
is copied; their rules were re-expressed as checks on source code.

## impeccable

- Work: impeccable, by Paul Bakaus, <https://github.com/pbakaus/impeccable>
- Licence: Apache License 2.0, <https://www.apache.org/licenses/LICENSE-2.0>
- Used: the deterministic anti-pattern rules of `crates/live/assets/antipatterns.json` at commit `33b3a17`
  (tiny text, gradient text, side tab, dark glow, bounce easing, tight leading, justified text, overused font,
  marketing buzzwords and others).
- Changes: each rule rewritten as a regular expression on a line of source, thresholds adjusted (11 px floor,
  4 px spacing step), brand exceptions and the tokens and baseline modes added. Not an official port and not
  endorsed by the author. impeccable's own `NOTICE.md` credits work that this file does not use.

## unslop

- Work: unslop, by Damir Sokolovsky (heydamir), <https://github.com/heydamir/unslop>
- Licence: Creative Commons Attribution 4.0 International, <https://creativecommons.org/licenses/by/4.0/>
- Used: signs from `references/signs.md` at commit `620163e` (transition on all, hover zoom, off-step spacing,
  nested pill radii, emphasis in italics, welcome headline, ellipsis in a placeholder).
- Changes: shortened, translated into checks and thresholds, merged with impeccable's where they overlap.

## LLM UI Smells

- Work: "LLM UI Smells & How to Avoid Them", a Gist by birep,
  <https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb>. No licence stated.
- Used: the ideas only, re-expressed in our own words in `source/brand/design.md` ▸ *Interface tells* and
  `source/brand/voice.md` ▸ *In an interface*, and as three checks (`template-purple`, `glass-blur`,
  `eyebrow-furniture`). No text copied.
