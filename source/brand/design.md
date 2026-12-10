# Design guide

How we look, everywhere: the website, the decks, any image we produce. The AI reads this plus `tokens.css` before any visual decision. The setup skill personalizes it; after that it grows one rule at a time.

## Philosophy

TODO: one paragraph naming the feel in plain words (examples from real projects: "warm, analog, intimate, gallery-grade"; "institutional but alive"; "so plain it disappears"). Every visual decision should be defensible against this paragraph.

## Tokens

`tokens.css` is the only place where colors, fonts, and the spacing scale are defined. Nothing in `site/` or in a deck hardcodes a hex value, a font name, or a magic pixel number. Adding a design idea that needs a new value means adding the token first, with a name that says what it's for.

Current palette and type: see `tokens.css` and keep a one-line rationale here per token group once personalized. TODO.

### More than one brand

When the organization produces under two names (a partner's house style on a joint document, a
programme with its own identity), the second brand is a block of tokens, `[data-brand="x"] { ... }`
in `tokens.css`, selected by `brand:` in a deck's or a document's frontmatter. A brand changes
tokens only (colours, fonts, the mark), never a component or a layout, so each house can produce in
the other's format. Its footer and signature default to its own house, and a short style note sits
beside its tokens, with what was inferred rather than given marked *to confirm*.

## Type

- TODO: display face, text face, and where each is used. The kit starts on system fonts; if the owner picks webfonts, self-host them (put files in `site/public/fonts/`, declare with `font-display: optional`) so the site never flashes or jumps on load.
- One type scale, defined in tokens, used everywhere. Resist per-page font sizes.
- Structured data (an identifier, a code, a reference, a format such as `PRV-<act number>-<rank>`) is inline code, in the mono face, and never breaks across a line (`lib/base.css`, and the deck and document sheets). See `voice.md` ▸ *Structured data*.

## Layout and components

- Generous whitespace; when in doubt, remove an element instead of shrinking everything.
- Build a small set of components and reuse them. Keep an inventory here as they appear (hero, card, gallery grid...), with a pointer to where each lives. A new page should mostly assemble existing components. TODO as they're built.
- Motion is subtle and purposeful, or absent. Never bouncy by default.
- A new component or template gets the Laws of UX pass once, on the running screen, then a `ux-pass:` stamp: `source/formats/webapp.md` ▸ *The Laws of UX pass*.

## Interface tells: every flourish needs a motive

A camera move that follows nothing is the director showing off. The interface equivalent is a
flourish that tells the user nothing: where they are, what changed, what to do next. These are the
ones a model adds by default, because they are the average of every template it has read. Before
shipping a screen, each one has to name its reason, or it goes.

- **Eyebrows.** A small uppercase, tracked or monospace line above a heading (`01 — OVERVIEW`,
  `// SYSTEM STATUS`) that repeats or decorates the heading under it. Delete it. Mono and numbers
  are for real output, codes and serial numbers. A deck's section kicker is the one licensed use
  (`source/formats/deck.md`).
- **Fake telemetry.** A badge or a pulsing dot on a state that is normal and permanent: `Active` on a
  signed-in profile, `Live`, `Synced` or `Verified` on a static page. A badge marks an exception
  (`Disconnected`, `Error`, `Syncing, 3 left`), and only something in flight moves.
- **Cards in cards.** Every block in a bordered rounded box, boxes inside boxes, a grid of twelve
  identical cards, a coloured tab sticking out of a card's top edge. Space, a rule and type size
  separate content; a box is for a thing the user can pick up or act on as one.
- **The template palette.** Indigo or violet primary (`#6366f1`, `#8b5cf6`), a 135° gradient,
  blurred blobs or glass behind the content. The tokens decide the colours; a gradient needs the
  same reason as any other flourish.
- **The tasteful default.** Fleeing the purple lands on the next average: cream paper, a
  high-contrast editorial serif with a mono, terracotta or sage, `//` on headings. It is just as
  generic. The look follows the product and its readers, which is what the *Philosophy* above is for.
- **Emoji as icons.** None in a heading, a button or a navigation item. An icon comes from one
  single-weight set and adds meaning the label does not already carry.

The test: if an element only shows that its maker knew how to build it, delete it. The words on the
screen have their own list: `voice.md` ▸ *In an interface*.

## Charts and tables

The kit has no chart library: a simple chart is inline SVG or a few divs, which keeps a page or deck
self-contained. If a `dataviz` skill is available in the environment, load it before writing a chart.

- Series colors come from `tokens.css`, not from a rainbow. Add the two or three you need as tokens
  the first time a chart appears.
- Label the series directly (a label at the end of a line beats a legend) and never let color be the
  only thing carrying the meaning.
- Numbers: `font-variant-numeric: tabular-nums` so digits line up, text left, numbers right.
- Tables stay light: hairline row borders, no heavy gridded box, and a wide one scrolls inside its own
  `overflow-x: auto` container so the page never scrolls sideways.
- Any entrance animation stays subtle and honors `@media (prefers-reduced-motion: reduce)`.
- Every figure traces to `source/content/` or `source/facts/`, with the source shown when it's a
  third-party number.

## Imagery

- Originals live in `source/brand/assets/` at full resolution; the site serves processed copies only (see the images section of `source/formats/website.md`).
- TODO: the project's image style once known (photography vs illustration, color treatment, cropping habits).

## Responsiveness, learned the hard way

- Every visual change gets checked at mobile width (~390px) and a normal desktop before publishing, and at ~2560px if the audience uses large screens.
- When adapting to large screens, scale whole modules together (type, dimensions, spacing, wraps). Scaling only headings leaves a small design floating in whitespace.
- Late CSS wins ties: media-query override blocks go at the end of the style block they override, or they silently lose the cascade.

## Thresholds in numbers

Where the rules above say « generous » or « subtle », these are the numbers. They come from the deterministic
checks of impeccable (pbakaus/impeccable) and unslop (heydamir/unslop), kept only where they do not fight a brand
decision: a decision written in this file or in the product's `DESIGN.md` always wins over a threshold.

- **Spacing** on a 4 px step (4, 8, 12, 16, 24, 32, 48, 64); tighter inside a group than between groups; more air
  above a heading than below it.
- **Type**: body ≥ 14 px, nothing under 11 px on a screen (print keeps print sizes), line height ≥ 1.3 (1.5 for
  body), measure ≤ 75 characters, neighbouring sizes at least 1.25 apart, `text-wrap: balance` on headings.
- **Surfaces**: a border or a shadow on a box, not both; inner radius = outer radius minus the padding; no
  coloured glow; no accent stripe on one side of a rounded block.
- **Colour**: the accent on a few percent of the screen, no grey text on a coloured fill, contrast as below.
- **Motion**: `transition` on named properties, never `all`; no bounce, no pulse on what is not live, no zoom on
  hover.
- **Phone**: inputs at 16 px so iOS does not zoom, touch targets ≥ 40 px, text at least 16 px from the edge.
- **Words**: no welcome headline, no « … » in a placeholder, a change always with its reference.

`scripts/check-design.mjs` reads these signs in the source (`node scripts/check-design.mjs <dir>`). Give it the
product's tokens and it also reports any colour, font size or radius outside them: a `DESIGN.md` (or this file)
carrying a fenced block tagged `json design-tokens`, `{ "colors": [...], "fonts": [...], "fontSizes": [...],
"radii": [...], "allow": ["rule-id"] }`, passed with `--tokens`. On an existing product, write a baseline once
(`--baseline design-baseline.json --write-baseline`) and run with `--baseline` in the tests: what was there stays
listed, anything new fails. A brand decision goes in `allow`, never in a pile of `slop-ok` comments. Rules that
need a rendered page (contrast on the real background, overflow, broken images) are impeccable's own
`npx impeccable detect <url>`.

**Built in, not only checked (2026-12-03).** The thresholds are also what a page is made of: `lib/base.css` ▸
*Foundation* turns them into tokens and layout primitives, which the kit carries to every instance.
- **Type**: `--type-m1` to `--type-5`, each `--type-base × --type-ratio^n` floored at 11 px. The brand sets
  `--type-base` and `--type-ratio` in `tokens.css` (default 15 px × 1.25); a component takes a step, never a size.
- **Space**: `--gap-1` to `--gap-9` on the 4 px step; **leading** `--leading-text`, `--leading-ui`,
  `--leading-display`; **measure** `--measure`; **motion** `--ease`, `--dur-1` to `--dur-3`; `--target` (40 px).
- **Primitives**: `.l-stack` (a column, the gap on the parent), `.l-cluster` (a wrapping row), `.l-grid` (equal
  columns of at least `--l-min`), `.l-prose` (running text at its measure, balanced headings, more air above
  them), `.l-card` (a shadow, or a rule with `.is-ruled`, never both; `.l-inset` inside takes the concentric
  `--l-inner-radius`), and `.l-label`, `.l-title`, `.l-num`, `.l-target`. Fields are 16 px on a phone.
A new component, template or page is composed from these first; a value written by hand is the exception, with
`slop-ok` and why. `check:design` then guards what is left.

**Coherence: is the system used, not only respected? (2026-12-03).** `--coherence` adds what the thresholds miss:
a foundation token redefined (`--gap-4: 18px`, an easing of its own in a component), a size, gap or duration
written by hand where a token exists, a layout primitive rewritten (`display:flex; flex-direction:column; gap` is
`.l-stack`), the same component class defined two different ways in two files (identical copies are vendoring
and pass), and a value the brand picks once (`--type-base`, `--type-ratio`, `--measure`) declared twice. A brand's
own foundation values go in the tokens' `"foundation"` object (`{ "--leading-display": "1.05" }`). It ends with the
system's metrics: how many distinct font sizes, radii, colours, shadows and spacings, and what share of sizes,
gaps and durations come from a token; `--metrics-out` writes them as JSON for a report across products. Wire it
with a baseline like the rest: what exists stays listed, a new drift fails, and the share should only rise.

## Sources and licences

*Thresholds in numbers*, *Interface tells*, `scripts/check-design.mjs` and the `design-pass` skill draw on three works; the checks are
re-expressed, not copied. Details and changes: `scripts/check-design.NOTICE.md`.

- **impeccable**, by Paul Bakaus, <https://github.com/pbakaus/impeccable>, Apache License 2.0. Its deterministic
  anti-pattern rules (`crates/live/assets/antipatterns.json`) were rewritten as source-code checks, with thresholds
  tuned and brand exceptions added. Not an official port, not endorsed.
- **unslop**, by Damir Sokolovsky (heydamir), <https://github.com/heydamir/unslop>, CC BY 4.0. Signs from its
  `references/signs.md` were shortened and turned into checks and thresholds.
- **LLM UI Smells**, a Gist by birep, <https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb>. Its
  catalogue of interface smells informed *Interface tells* and three checks; ideas only, no text copied.

## Accessibility baseline

- Text over background always passes contrast (4.5:1 for body text).
- Every meaningful image has real alt text.
- The site works with keyboard only; interactive elements are actual links and buttons.
