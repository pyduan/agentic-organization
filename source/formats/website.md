# Website playbook

How the site is built and changed. Read together with `source/brand/design.md` and `voice.md`.

## Shape

The site is a minimal [Astro](https://astro.build) app in `site/`, fully static, hand-written CSS, no UI framework. Run it with `npm run dev` inside `site/`; build with `npm run build`. Once the repo is connected, Cloudflare Workers builds and publishes it on every push to `main` (the repo-root `wrangler.jsonc` serves the built `site/dist` as static assets; see `docs/deploy-cloudflare.md`).

- `site/src/layouts/Base.astro` holds the shared shell: head, nav, footer. Page-specific styling stays in each page's `<style>` block; shared styling lives in `site/src/styles/site.css`; all values come from tokens.
- One `.astro` file per page in `site/src/pages/`. Keep pages self-explanatory; a stranger (or a fresh AI session) should understand a page by reading it top to bottom.

## Pages

- Before adding a page, check whether the content belongs on an existing one. Fewer, stronger pages beat a sprawling menu.
- Every page defines a real `<title>` and meta description, drawn from the page's actual content and the voice guide.
- Navigation lives in `Base.astro` only. Adding a page means updating nav in exactly one place.
- One row of tabs at the top; a section with several pages lists them in a sidebar, never in a second row of tabs (`webapp.md` ▸ *One row of tabs, then a sidebar*).
- **Email addresses are obfuscated**, not hand-written as a `mailto:` in the HTML, or they get
  scraped. Build it once as a small shared snippet: the parts sit in the markup as data, JS assembles
  the address on load, and it renders as selectable text so it works even without a mail client. Reuse
  that snippet everywhere an address appears (a page, a deck, an app).

## Collections

For repeated content that changes often (gallery pieces, products, projects, events), keep the data out of the layout:

- One data file per collection in `source/content/collections/`, JSON, one object per item with explicit fields (`title`, `year`, `price`, `status`, `image`, ...).
- The page imports the file and renders items in a loop. Routine updates (add a piece, change a price, mark sold) then touch only the data file, which makes them fast, safe, and reviewable.
- When a collection gains a field, update the data file and the rendering together, and note the field's meaning in a comment at the top of the data file.

## Images

- Originals stay in `source/brand/assets/`. Web copies go in `site/src/assets/` and pages use Astro's `<Image>` component so builds emit optimized formats. SVGs go in `site/public/`.
- Process before adding: strip EXIF (photos can carry GPS data), orient correctly, resize to at most ~2000px on the long edge.
- Real alt text on every meaningful image, empty alt on decorative ones.

## Being found

Search engines and AI answer engines want the same things, so this is one job. The basics, worth
getting right once:

- Static HTML (crawlers don't run JavaScript), a sitemap, `robots.txt` not blocking anything by
  accident, one canonical host (apex or `www`, not one declaring the other while it redirects).
- Unique title and meta description per page, one `<h1>`, descriptive URLs, internal links between
  related pages. `schema.org` `Organization` once site-wide, with `sameAs` links to the owner's real
  profiles, plus `Article` on posts if the site has any.
- Answer the page's question in the first sentence or two, then develop. Both search results and AI
  answers get quoted from the top of a page.
- Put a date on anything datable and refresh the pages that matter. Stale pages quietly lose ground.

Anything beyond that (keyword research, `hreflang` for a multilingual site, link building, an
`llms.txt` file — which Google says it ignores) is a deliberate project to propose, not a default.

## A page the owner doesn't want published

A private draft, a page for one client, a board only they should see. Build it like any other page,
then keep it out of the deploy: put it in `site/src/pages/internal/<slug>/`, which is gitignored, so
it never gets committed and Cloudflare never sees it. Share it as a local preview or a PDF they print
from the browser. `noindex` and an unlisted URL are obscurity, not access control: anything genuinely
confidential stays local-only per the sensitive-content rule in `AGENTS.md`.

### A page reachable only by its address

When a page is shared by link with no login (a proposal for one reader, a draft for a partner):

- **The path**: a readable word and six random characters from an alphabet without `l`, `i`, `o`
  and `0`, so it can be read aloud. Move the page there, never copy it. The old path must answer
  404, recorded as expected in the freshness check: a redirect from it undoes the whole point.
- **Its own `noindex`**, in the page itself (`<meta name="robots" content="noindex">`), never only a
  site-wide header someone will remove later. Do not list the path in `robots.txt` either: a crawler
  that may not fetch the page never reads its `noindex`, and robots.txt is public.
- **`<meta name="referrer" content="no-referrer">`**, so its address does not travel to the sites it
  links to.
- **Before sending the link, check six things**: the page's outbound links, the addresses written
  in its text, the links inside any PDF it offers (`/URI`), directory listing, `sitemap.xml`, and the
  page in the other language. A "confidential" banner is not a barrier.

This is obscurity with care, not access control: what must stay confidential goes behind Access
(`source/formats/webapp.md`).

### Moved and deleted pages stay in the edge cache

A URL visitors already opened can keep being served for days after the page moved or was deleted:
a redeploy does not purge it. Check with a cache-buster (`?cb=<random>`), record the expected 404 in
the freshness check with its reason, and tell whoever is waiting on the link.

### What sits in a served folder is served

Discarded variants and drafts go in a subfolder the build skips, never beside the page: a host
serves every file in the folder it is pointed at (`docs/deploy-cloudflare.md`). A hand-kept index of
pages is checked both ways: every served page is listed, and every listed link answers.

## Quality bar before publishing

- Check the change at ~390px and desktop width; large screens too if the design has wide layouts.
- Click what you built: links, forms, hovers. Every link resolves, and none goes through a redirect
  wrapper (see the voice guide).
- No console errors, no broken image requests.
- Read the words once more against the voice guide, and check any figure or name against
  `source/content/` and `source/facts/`. Nothing invented ever ships.
- If copy changed in a non-default language, do the native-reader pass from the voice guide.
- `npm run check:design` passes (*The design pass* below).
- `node scripts/check-leaks.mjs` passes: no repo path, command, `.md` name, `^id`, note-to-self
  comment or unfilled marker on a public page (a how-to that needs them says `check-leaks: internals-ok`).

### The design pass

Before a new page, a redesign or a new component ships, measure it against the rules, in this order of
precedence: **1.** a dated decision of the owner on this product (its `DESIGN.md`); **2.** the brand rules
(`source/brand/design.md`, `voice.md`); **3.** `design.md` ▸ *Thresholds in numbers*. A threshold never overrides
a decision, and a decision is written once, in `DESIGN.md` (`allow` in its tokens), not argued on every line.

1. Screenshot the same pages before and after, at 1440 and 390 px, light and dark if both exist.
2. `npm run check:design`: the signs read in the source and anything outside the product's tokens, against its
   baseline; the pre-push gate runs it too. A new finding is fixed, not baselined.
3. Look at the pair yourself for what a source check cannot see: hierarchy, air above headings, a box that needs
   no card, a phone target under 40 px, a line over 75 characters.
4. Fixing lowers the baseline in the same commit (`--write-baseline`).

## Things that need a human decision

Forms, analytics, e-commerce, and anything requiring an account or a key: propose the simplest option and let the owner decide. Defaults that have served well: no analytics until asked, an email link before a form, payment links (Stripe) before a cart.
