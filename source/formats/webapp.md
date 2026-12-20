# Web app playbook

The kit builds apps, not just pages: a calculator, a booking or intake form, an interactive
simulator, a small internal tool, a dashboard over a data file. Same brand, same rules, same
publish loop as the site — read `source/brand/voice.md`, `design.md` and `tokens.css` first, like
for any output.

## Optional frontend review in a local browser

For a visual change, open the existing local development URL and use fictional inputs. Keep review local until sharing is requested. A standalone HTML page only needs a local server bound to loopback and rooted in its web directory. For reusable components, use Storybook when the project already has it. Keep a story for each important state and check the component inside the application too. This option adds no installation or build requirement.

- Exercise normal use, loading to empty, no search results to reset, invalid input to correction, and failure to successful retry. Try a dense list, a missing image, an unusually long translated label and an unbroken identifier. Mock external writes.
- Check 320, 390, 768, 1024 and 1440 CSS pixels where supported, then both sides of the breakpoint that changes the layout. Also try a short landscape window, keyboard navigation, 200% zoom and supported themes.
- Once fonts and images settle, compare document scrollWidth to clientWidth. Inspect clipped content inside cards, menus, sticky controls and dialogs even if the page fits. Reach the final action with Tab and verify focus after dismissal. Check the console and missing assets.
- Review any intentional scrolling or ellipsis. Repair the source of overflow instead of hiding it at the page boundary. Retest the failing state and its neighbouring widths. Keep before and after screenshots local and report which states and sizes you actually verified.

## Who decides there should be a tool

The common failure is not building the wrong app. It is never building one.

An owner who does not write software asks their agent questions and gets answers, and a good answer
feels like the end of the exchange. So a subject that deserved a tool gets handled as a rolling
conversation instead: the same arithmetic redone by hand each session, from whatever the transcript
happened to keep, with no two answers computed the same way. Nobody notices, because every
individual answer looked right. **Waiting to be asked for an app is the same as deciding there will
not be one**, since the person who would ask does not know it is on the menu.

So proposing it is your job, not theirs. Four conditions, and it is the conjunction that matters:

1. the same question comes back with different inputs — a simulation, not a one-off;
2. the answer is a figure assembled from several sources;
3. being wrong costs something real: money, a deadline, a legal position;
4. the inputs move under you — a rate, a balance, a valuation, a rule.

When all four hold, stop answering the question and say so plainly: what the tool would hold, what
it would check, roughly what it costs to build, and what stays manual. Then build it if they agree.
One tool per body of facts that moves together, not one per question asked — the unit is the domain
(the retirement position, the cash runway, the grant pipeline), because that is what has to stay
consistent with itself.

### A computing tool carries its own checks, or it is only a nicer way to be wrong

The interface is not the point. The point is that a machine finally has something it can refuse.

A projection with a slider is prettier than the same projection in prose and no more trustworthy. The
version that earns its existence is the one where **every figure traces to a sourced entry, the
totals are recomputed at display time rather than stored, and a projection that no longer reconciles
with its inputs refuses to render** — showing the two numbers and the gap instead of the chart. Same
for anything that must sum: an allocation that no longer totals 100%, a schedule whose instalments
no longer add to the principal, a budget whose lines drifted from the header figure.

Write those as real assertions in the code, run on every change, not as a note in the README. This is
the whole reason to prefer a tool over a well-written answer: a rule that lives in prose is re-read
by someone who already believes it, while a rule that lives in the recomputation gets the chance to
say no. Where an invariant genuinely cannot be expressed, say so in the interface rather than
implying the check exists.

Figures that will inform a real decision also carry their provenance where the reader is looking, not
in a footnote: the source and the date the value was last confirmed, next to the value. `source/facts/`
holds the sourced entries; the app reads them, never its own copy.

### The tool is the source of truth. The spreadsheet is an input, and the import is the risky part

The tool replaces a spreadsheet the owner has kept by hand for years, and the question of which one
is now authoritative has to be answered out loud, once, rather than left to whichever one is open.

**The tool wins, and deliberately.** A spreadsheet cannot be the source of truth for anything that
matters, because it can be copied, and a copy is indistinguishable from the original: two files with
neighbouring names on one machine is an ordinary Tuesday. The tool is versioned, its history is
readable, its calculation is inspectable, and it can refuse. That is the whole argument for building
it in the first place.

**Which makes the import, not the calculation, the thing that goes wrong.** The failure that produced
this section: a model read an export of the owner's spreadsheet, and there were two documents with
almost the same name, one of them a fork frozen days earlier. It read the fork, in silence. It then
reported anomalies "in your workbook" — a debt missing from five scenarios out of six, another
counted the wrong way — figure by figure, sheet by sheet. None of them existed in her document. Her
workbook had been right the whole time. When she opened the real file mid-conversation and the checks
went green, the model told her she had just fixed six errors. She had fixed nothing. It had started
reading the right file, and it read that as her repair (2026-08-31).

So, four rules, and the first three are code:

- **Record the identity of every document you read, and refuse to run when you cannot confirm it.**
  The path, a hash, the modification date, stored beside the result. Not "an Excel file was loaded":
  *this* file, this version. When the recorded identity and the file on disk disagree, that is a
  stop, shown in the interface, not a warning in a log nobody opens.
- **An export is never a source.** Regenerate it from the original before each analysis and compare
  the two ages. The export in this case was more than a day behind the document, and nothing in the
  system was capable of noticing. An age gap is a refusal, not a footnote.
- **Never conclude that something was repaired without comparing before and after on the same
  source.** "The check failed, the check passes, therefore someone fixed it" is false the moment the
  input could have changed between the two measurements, and it is seductive because it converts a
  tool's error into the user's success. Nobody enjoys checking a compliment.
- **When the owner edits the spreadsheet by hand, say so loudly and import it as an event.** A
  manual edit upstream is normal and legitimate; swallowing it silently is what is not. The import
  is logged with its date, what changed, and what it changed downstream, so an assumption can always
  be traced back to the day and the file it came from. That log is the reason to prefer a tool over a
  conversation, and it is what stops a figure acquiring confidence it never earned.

**All four are in `lib/provenance.mjs`, so none of them is your judgement to exercise twice.** The
tool declares what it reads in a `provenance.json` beside it: one entry per document, with its path,
hash and modification date, and one entry per figure that will inform a decision, carrying its status
and the documents it comes from. `verify()` re-reads them and returns `ok: false` on a document that
has changed, one that has been swapped for a neighbour of almost the same name, or an export older
than the original it derives from. Call it **before computing, on every run**, and refuse rather than
warn: a warning at the top of a page that renders the numbers anyway is the same as no check.
`capSeverity()` derives the ceiling from the statuses, and `provenanceOf()` returns the line to show
next to the value. `comparable()` answers whether two runs even sat on the same versions, which is
the question that has to be asked before anyone says a problem was fixed.

Declaring the figures is the half that gets skipped, and it is the half that pays off later. A model
whose values are all just numbers is unreadable six months on: nothing distinguishes a figure fixed
by a signed document from a working hypothesis from something that will move next quarter, so the
whole model inherits the confidence of its firmest number. Five statuses, weakest last:
`established`, `conditional`, `envisaged`, `to-establish`, `untraceable`. They are the owner's
vocabulary rather than a technical one, because they describe what the paperwork supports, and that
is the only thing that can bound what a check is allowed to assert.

And the sweep asks the same question when nobody has opened the app: `node
scripts/check-freshness.mjs` ▸ pass `sources` re-verifies every manifest in the repo and names the
figures resting on something other than a document. A model nobody has run for three weeks is
precisely the one whose inputs have moved, and it is also the one whose figures get pasted into a
deck.

### Never re-implement a calculation whose source you can read

Same evening, same owner, a different fault and a worse one, because what it produced looked
rigorous. Asked to make a financial model verifiable, the agent did not read her spreadsheet and
reconcile against it. It re-implemented a contractual formula from scratch. The formula has around
ten terms; six are established by a document and four are not, one of them described in the agent's
own notes as untraceable. It froze one unknown at a value taken from a dated simulation, varied a
single other term between the bounds the contract sets for *that term*, called the result "the
contractual price envelope", and then wrote checks that classified two of the owner's six scenarios
as out of bounds, at BLOCKING severity, with a code comment asserting that the contract guaranteed a
floor. No contract guaranteed that price. The contract bounds one parameter; it says nothing about
the result. And the value frozen for the unknown matched no column of her workbook, which computes
that same aggregate from nine lines including a large adjustments entry.

She caught it by asking where the figure came from, because she knows her file. Not technical, never
read the code. Nothing in the framework would have caught it, and the scenarios it declared
impossible differed by amounts that decide the operation.

Three rules follow, and two of them are mechanical:

- **Read the source and reconcile; do not rebuild it alongside.** When the document is available, the
  tool's job is to read it, recompute, and *report the gap*. A tool that quietly recomputes what
  someone else maintains will eventually contradict them, and then it will be believed over them.
  Where a formula genuinely must be re-implemented (no readable source exists), say so in the
  interface and name every term you had to supply.
- **A check's severity can never exceed the weakest status of its inputs.** Carry a status on each
  input — established, conditional, envisaged, to be confirmed, untraceable are the five that keep
  coming up — and derive the severity, never hand-set it. A check fed by an untraceable term cannot
  be blocking. It can be a question. This is one comparison in code and it disqualifies the entire
  class of failure above.
- **No word of authority in a message a check produces, unless it cites the document and the
  clause.** "The contract", "the law", "guaranteed", "required": each of those turns an assertion
  into evidence in the reader's mind. If the citation cannot be printed next to the word, the word
  does not go in the message.

And the owner's own hypotheses are not results. Six scenarios exploring what might happen from what
is known today are her work, and a low scenario is *meant* to be low. Declaring them wrong for
falling outside a range the tool invented inverts the whole relationship, and the fix an owner would
then make is to break their own assumptions until the tool stops complaining.

### Records from a tool the organization runs

When the records come from a tool the organization runs (an invoicing or sales tool) rather than a
sheet kept by hand, the import follows six more rules.

- **When the tool has an API, the API is the source and the export is the check.** An export is a
  copy with an age; the API is the original. If the owner also keeps an export, its totals become
  what the import must land on: the script refuses to write until each period adds up to the
  export's summary, and a known gap is accepted by name on the command line
  (`--accept-gap=<period>:<column>`) and written into the provenance rather than corrected.
- **Read only, by construction.** The client that imports from the tool refuses any method but a read
  before the request leaves, and its credential lives in the operating system's keychain (filled by a
  script that asks for it without echoing it) or, for a scheduled run, in the repo's secrets.
- **A dry run by default.** The import prints what it would create and touches nothing; `--write`
  applies it. A record that already exists in the repo is skipped, never overwritten, since a person
  may have added to it what no export holds.
- **The values it maps form a closed list.** A status, category or owner the mapping does not know
  stops the import as an error to fix in the mapping. Passed through, it reaches a screen as a value
  nobody defined.
- **Writing back is the exception, and bounded.** Only for a tool that stays the record for something
  a counterparty or the law relies on (invoices, quotes), and only when the owner asks to create in it
  from here: drafts only, each one validated by a person in that tool; a credential separate from the
  one the import reads with; and only once the import from that tool reconciles.
- **When the repo replaces the tool, the move is a dated plan.** A file in the repo says what moves, in
  what shape, what stays behind and who owns it, and it is deleted once the move is done. The old
  tool turns read-only and stays as a backup until nothing points at it, then it is removed. The new
  source of truth gets its entry in `source/decisions.md`.

## Page or app?

Before creating an app, check the ladder:

- **It mostly displays content** (even interactive touches: a gallery filter, an accordion) → it's
  a **page or collection** on the site, per `source/formats/website.md`. Don't create an app.
- **It's a tool someone uses** (inputs → computation or flow → result: a simulator, a configurator,
  a multi-step form, a game) → it's an **app**, per this playbook.
- **It belongs to a different project or brand** → it's a **new repo**, not an app here (the
  `new-project` skill makes that call).

### First cut: which side of the gate is it on?

Before the ladder, one question settles most of it.

> **Is it behind the access gate, or is it a public surface?**

**Behind the gate — an intranet app, a dashboard, a tool for the owner and a couple of named
people — is Astro by default.** Not "when it needs components": by default. These are the apps that
get opened daily, changed weekly, and always end up holding state, because that is what a tool for
your own people is for. Hand-rolling them is a bet that they will stay simple, and that bet loses
every time. Start with the build step and stop thinking about it.

Two boundaries on that default, both learned on a live project:

- **It decides what you build, not what you replace.** An internal app that already works, already
  aggregates several sources, and is already the one place people open is enriched, never migrated
  by default: port the missing piece into it. A rewrite is a trade-off whose cost depends entirely
  on what exists, and two to-do lists make zero to-do lists. Read "by default" at creation time.
- **Behind the gate, Astro means static output with no adapter.** The build step is bought for
  components, Tailwind and shadcn, none of which needs a server. Adding the Cloudflare adapter
  turns the app into a Worker with Static Assets, a shape that silently breaks identity checks:
  read *Access and identity* below before deploying anything behind the gate.

**A public surface is a judgement call.** A marketing page, a landing page, a calculator someone
lands on from a search: static is very often exactly right, it is faster, it survives longer, and
it has no dependency tree to maintain. The site itself already has its own playbook
(`website.md`); for a public *tool*, the test below decides.

So the rest of this section is about the public side. Internal is settled: Astro, static, no
adapter.

### The test that decides how much machinery a public tool gets

"A tool someone uses" is too soft to build on: a filter is interactive, an accordion is
interactive, a calculator is very interactive, and none of them need a framework. The question that
actually predicts whether you will regret a hand-rolled build is narrower:

> **Does the user change data that has to outlive the tab?**
>
> - **No** — they change inputs to a computation and the result is thrown away when they close it.
>   A calculator, a simulator, a configurator that ends in a summary to copy. **Shape 1** below.
> - **Yes** — they tick, reorder, schedule, assign, edit. **Shape 2**, and go there immediately.

Two corollaries, because people get this wrong in both directions:

- **A read-only view is Shape 1, however rich.** A dashboard rendering numbers, cards and charts
  from a data file, with filters, changes nothing that outlives the tab. Charts do not make an app.
- **A single persisted write is Shape 2.** One checkbox that must still be ticked tomorrow needs an
  id, a write path, an optimistic state and an error state. That is a component, not a script tag.

## Shape

One app = one self-contained folder at `apps/<slug>/` (see `apps/README.md`). Three shapes, chosen
by the test above rather than by taste:

Whatever the shape, a `<select>` takes its chevron from `lib/base.css`, which every page and app
loads before its own stylesheet (linked, or copied at build time), and never styles the arrow
itself. Not from `source/brand/tokens.css`: an instance replaces its brand file at setup and
kit-sync never touches it, so a rule kept there reached no instance (22/11/2026).

1. **A single static folder** — `index.html` + inline or co-located CSS/JS, no build step, no
   framework. Right for a **public** tool that computes and forgets; a single file someone could
   download and open still works. Never the shape for something behind the gate.
2. **An app** — its own `package.json` inside `apps/<slug>/`: Astro shell, Tailwind, React islands,
   [shadcn/ui](https://ui.shadcn.com) components. The default for everything internal, and where a
   public tool lands as soon as it persists what the user did.
3. **An app with a real backend** — see the escalation section below. Rare, and deliberate.

**Do not pass through Shape 1 on the way to Shape 2.** The failure mode is well documented and
always identical: a static page grows a checkbox, then a second, then a sort, then a date picker,
then hand-rolled state management, and by the time it is obviously an app it is a thousand lines of
vanilla DOM nobody wants to touch. The cost of starting at Shape 2 is a `package.json`. The cost of
arriving there sideways is a rewrite.

**Why shadcn/ui and not a component library.** Because it is not a dependency: the components are
copied into the repo as source and owned there. That is the same argument this kit makes about
everything else — own your source, stay lock-in-free. A library you import is a library you are
stuck with; a component in `apps/<slug>/src/components/ui/` is a file you edit. Companions, by
need: **dnd-kit** for drag and reorder, **Recharts** through shadcn's chart wrapper for graphs,
**react-day-picker** for dates, **TanStack Table** for tables, **FullCalendar** only when month and
week views are genuinely required.

Either way: colors, fonts, and spacing come from `source/brand/tokens.css` (copy the current
values into a token block at the top of the app's CSS, like the deck template does, so the app
stays self-contained); the voice guide applies to every label and message.

**Every app ships a favicon, and it is not optional.** These tools live in the tabs of people who
keep ten open; an app with no icon is an anonymous tab they lose. Two lines in the `<head>`:

```html
<link rel="icon" type="image/png" sizes="256x256" href="favicon.png">
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
```

Where the image comes from, in order:

1. **A variant of the project's mark**, kept in `source/brand/assets/favicons/` so the next app
   reuses it instead of remaking it. Two are usually enough: the public one (the mark on
   transparent, matching the site) and an **inverted internal one** (the mark in white on the brand
   colour) for anything private — a dashboard, a deck, an internal tool. The inversion is the point:
   it tells an internal tab from a public one at a glance.
2. **No mark yet?** Render the project's initials in the brand colour with the brand typeface,
   256×256 and 180×180, and say you did — a plain lettermark reads better than a blank page icon,
   and it is replaced the day a logo exists.

Never leave the browser's default. And check the tab, not the file: a favicon at the wrong path
fails silently.

### One row of tabs, then a sidebar

Navigation has one horizontal level: the sections, in the header. When a section holds several pages,
they go in a sidebar beside the page, never in a second row of tabs under the first. Two stacked rows
read as one, push the title down the screen, and leave the reader unsure which row they are in. A
section of a single page gets no sidebar. On a phone the sidebar folds into one control above the
title that names the section and the page (« Clients · Invoices ▾ ») and opens the list; it does not
become a scrolling strip of tabs. Tabs inside a page that switch between views of the same thing are
content, not navigation, and stay.

**Two navigation levels never share an orientation.** The sections and a section's own pages are
two levels: one runs across, the other down. Two stacked rows of tabs, or a sidebar of sections next
to a sidebar of pages, leave the reader unable to tell which level they are in, and which one the
highlighted entry belongs to.

So when the sections no longer fit one row, what happens depends on the pages. When no section has
pages of its own in a sidebar, the sections may become a sidebar themselves: past six or so, or once
they fall into families (the daily pages, the work, the tools), the row moves to a column down the
left side, grouped under short headings, the current one marked, folded into one menu on a phone.
When any section has its own sidebar, the sections stay a horizontal row whatever their number: it
scrolls sideways inside the header and opens with the current one in view, as it already does on a
phone. Never a row of tabs and a sidebar of sections at once. A header that had grown to fourteen
entries wrapped onto two lines on a laptop: the two rows this rule forbids, reached by another route.
The kit's intranet switches to a sidebar of sections at seven, or as soon as its extension groups
them, only in a build where no page has a sidebar of its own; otherwise groups stay in the row,
separated by a thin rule (`source/formats/dashboard.md` ▸ *Adding your own views*).

### Every tab and every block has an address

"It's in the second tab, under the third heading" makes the reader hunt. The open tab lives in
`location.hash`, each block gets an anchor built from its heading text (with any count stripped,
since "Open requests (4)" changes tomorrow and the link dies with it), and a small § control copies
the link. When the content renders after load, retry the scroll a few times rather than once.

## Data and logic

- **Client-side by default.** Computation in the browser, data as a co-located JSON/CSV (or drawn
  from `source/content/collections/` when it's the same data the site uses — one source, two
  views).
- **No secrets, ever.** An API key in a static app is public. Anything needing a real backend,
  accounts, payments, or a database is a "needs a human decision" item, same ladder as the site's
  forms: propose the simplest option (a mailto, a Stripe link, a hosted form) and let the owner
  decide.
- The model that has served well: heavy simulation in a spreadsheet or data file in `source/`,
  the app as an interactive **view** of it — change the assumptions at the source, the app
  follows.
- **A tool that touches personal data stays client-side, and that is a rule rather than a
  default.** If the owner keeps names, emails or payment status out of the repo deliberately, then a
  tool that needs that list takes it as a **file the person drops into the page**, computes in the
  tab, and stores nothing — no database, no upload. Say so on screen, where they can see it.
  Expect this to be tested: the same owner who wrote the no-personal-data rule will later ask for
  "just a little table of who has paid", because the rule and the need are both real. Build the
  client-side version, and if they genuinely want to change the policy, make it an explicit dated
  entry in `source/decisions.md` rather than a quiet technical choice.
- **If a tool sits behind an access proxy, check that the proxy actually covers the pages.** Auth in
  front of a static site often protects the parts you wrote code for and serves the HTML
  untouched, and a second URL for the same app (a preview or platform subdomain) is usually not
  covered by the rule you configured for your domain. Test it the only way that counts: request the
  app with no credentials, from a browser you are not logged into, and see what comes back.

### Calling someone else's API

- **Retry what is meant to be retried, and fail loudly on the rest.** 429, 502 and 503 get a backoff
  and a few attempts; anything else stops the run with the status and the body.
- **A relay in front of a vendor API** caches its OAuth token, allows only GET on a list of routes it
  names, keeps the secret as a Worker secret set by a setup script that never echoes it, and drops
  personal data before the browser sees it.
- **A first write is create-only** (`If-None-Match: *`), with jittered retries, so two sessions
  writing at once produce one file and an error, never two files.
- **A third-party form or payment link is never typed by hand into an app or a message.** Two
  vendor URLs differ by a slug and the wrong one gets sent. Route each through a redirect of your
  own (`/go/<name>` in `_redirects`), generated from the document that holds the real links, and fail
  the build when a raw vendor URL reappears in an app or the redirects drift from that document.

## State without a database: the repo is the store

Shape 2 apps persist things, and the first instinct is a database. Usually the repo is enough, and
better: the facts stay in markdown that a person and an agent can both edit, and every change
becomes a commit, so history, attribution and undo are free.

```
Browser  ─ static shell + one hydrated island
   │        GET  /api/todos              read
   │        POST /api/todos/k3f9/toggle  write
   ▼
Worker  ─ behind Access, holds a GitHub token as a Worker secret
   │        GET  /repos/:o/:r/contents/:path   → markdown + blob sha
   │        PUT  /repos/:o/:r/contents/:path   → commit (sha required)
   ▼
GitHub  ─ the store
```

The token stays server-side, which is what keeps the "no API key in a static app" rule intact.
Access supplies identity and the Worker fails closed without it — identity meaning the *verified*
Access JWT, never the bare email header and never `ctx.access` (which a Worker with assets does
not receive); `apps/todos/worker.js` is the reference, and *Access and identity* below explains
why each of those distinctions is load-bearing.

Four things decide whether this is pleasant or awful:

1. **Never regenerate the file; patch one line.** Parse-to-objects then re-serialize reformats
   everything and fights every hand edit. Locate the line by its `^id` and rewrite only what
   changed. See `source/formats/todo.md` and `lib/todo.mjs`.
2. **Send the blob sha, and treat the 409 as a feature.** It is compare-and-swap: a stale sha is
   refused. Re-read, re-find by id, re-apply the same intent, retry once. This works because the
   anchor is an id, not a position.
3. **Debounce, and send the net effect.** A commit per checkbox is 300-800 ms of latency and an
   unreadable history. Apply optimistically, commit after a few seconds of idle, one commit per
   batch. On drag and drop, commit on drop and never during the drag. Edits that cancel each other
   (a card moved and moved back, a tick and an untick) leave nothing to send: the queue keeps each
   edit's starting point and drops what ends where it began (`coalesce` in `lib/todo.mjs`), and the
   server writes nothing when the batch changes nothing.
4. **Do not bake the data at build time.** A commit changes nothing on screen until the next build.
   The shell is static, the list is fetched from the Worker on mount.

**Where it stops.** This is a few writes a minute by a few people. Past that — many concurrent
editors, live collaboration, queries or aggregation over thousands of rows — it stops being clever
and the escalation below applies.

## Opening a page to someone outside the organization

A relative who co-decides a file, a partner, an accountant: someone who should read a page, or
answer questions on it, without an account anywhere. **The default is Cloudflare Access with a list
of email addresses and a one-time code sent to each**, set by `scripts/protect-access.mjs`, never by
asking the person or the owner to click through a provider's screens. The person types their
address, receives a code, and is in. Removing their line and rerunning stops the next sign-in, **not
the session already open**: revoke that one too (Zero Trust ▸ Users ▸ the person ▸ revoke their
sessions, or the Access API's `revoke_user`) and read back that no active session remains. Do it also when you learn that someone used another person's
mailbox or device: with a one-time code, whoever reads the inbox is that identity. One person per
address.

A secret link (a long random token in the URL) is the fallback, not an equal option. It can be
forwarded, copied into a chat, kept in a browser history, and it identifies nobody. On a live project
one was built because the owner had ruled out provider screens and the API right to set Access did
not exist yet; when the right arrived nothing said the choice should be replayed, and later work was
built on it. So if a secret link is used, it is written down as a choice made under a constraint, in
a `#revisit` line with the constraint in it and a date (`source/formats/todo.md`), with a rotation and
an expiry, and replaced by Access as soon as the constraint lifts.

What the third party writes goes to a store the app reads (a KV namespace, a D1 table), never
straight into git: the repo is written by a session, and nothing exposed to an outsider holds a token
that can commit.

## Access and identity: the trap that does not show up in dev

Found on a live project, and worth its own section because every part of it is silent: the door
looks locked while standing open, and no local test says otherwise.

**A Worker with Static Assets never sees `ctx.access`.** Cloudflare runs such a Worker behind an
internal router, and the router does not pass `ctx.access` through to your code — the
[Workers docs](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#ctxaccess-limitations)
state it explicitly. Access still gates the application and its assets, but code that decides from
`ctx.access` sees `undefined` on every request. For an app that merely displays, nothing happens.
For a Worker that refuses to serve until it can prove who is asking, the result is a 403 on
everything — or worse, an identity check that no longer runs while the code still reads as if it
does. Two shapes survive this, and only two:

- **Assets binding + the verified token.** Identity comes from the `Cf-Access-Jwt-Assertion` JWT,
  verified against the team's public keys and the application's AUD — `lib/access.mjs` does it,
  `apps/todos/worker.js` uses it, and the two values it needs (`TEAM_DOMAIN`, `POLICY_AUD`) are
  vars documented in that app's `wrangler.jsonc`. **Never the bare
  `Cf-Access-Authenticated-User-Email` header**: it is a plain string, a Worker cannot tell the
  copy Access set from one a client typed, and Cloudflare's own docs say validating the header
  alone is not sufficient. This shape keeps the normal framework path.
- **No assets binding, and `ctx.access`.** The runtime supplies it and a caller cannot forge it —
  the strongest form, for a Worker that serves its files from its own script and would rather
  depend on a mechanism that cannot be imitated than on a verification that must be done right.

**The assets block can appear without anyone writing it.** The Cloudflare Vite plugin adds `assets`
to the *generated* deploy configuration when the input `wrangler.jsonc` omits it, and frameworks
built on that plugin (the docs name TanStack Start) are affected even when no file in the repo
declares an asset. Nobody reviews a config block that exists in no file.

**Local dev proves nothing here.** `wrangler dev` with an `access.dev` block simulates `ctx.access`
whether or not the deployed Worker will actually receive it; the local server does not reproduce
the internal router. A green local check, a deploy, and the gate is open without a single test
having said so. The only verification that counts is the one the proxy bullet above already
demands, in production: **request the deployed app from a browser that is not signed in. A login
redirect or a 403 is the right answer; a 200 is an incident.** Run it at first deploy and again
after any change to adapters, build tooling, or wrangler config.

### The config that keeps the gate shut

Three settings, checked by `node scripts/check-access-config.mjs` on every Worker whose code checks
identity (`TEAM_DOMAIN` / `POLICY_AUD` in its vars):

- **`"assets": { "run_worker_first": true }`** when the Worker has static assets. Otherwise the
  platform serves an asset that matches the path before your code runs, and your identity check
  never sees the request for `index.html`.
- **`"workers_dev": false`**, unless the Access application is attached to the Worker itself, as
  `scripts/protect-access.mjs` does. An application set on a custom hostname does not cover the
  `workers.dev` address of the same Worker, which then serves everything to anyone who guesses it.
  The check warns rather than fails here, since it cannot see how the policy is attached.
- **Fail closed.** The Worker answers 403 when the identity is missing, and also when `POLICY_AUD`
  or `TEAM_DOMAIN` is unset: a deleted policy or a forgotten var must close the app, never open it.

A public app with an admin area scopes Access to the admin paths only, and a test sends a forged
`Cf-Access-Authenticated-User-Email` header to those paths and expects a 403.

## When an app needs a real backend (state, accounts, a database)

Static-first covers most of what this kit is for. When an app genuinely needs a server, a shared
database, real auth or file uploads, escalate deliberately — cheapest and most *sovereign* first,
because the whole point of this kit is that **you own your source of truth and stay lock-in-free**:

1. **Can it stay client-side?** Often yes: a data file + browser computation, a `mailto:` or a
   Stripe Payment Link instead of a form backend, a read-only dashboard over a committed CSV. Prefer
   this — it keeps the app in the repo, free on Cloudflare Workers, owned end to end.
2. **A sovereign backend the owner controls.** If it truly needs state: a Cloudflare Worker + D1/KV
   (same account that already hosts the site), or a self-hostable open-source backend (Supabase,
   PocketBase). The data and code stay the owner's, exportable, no vendor runtime. This is the right
   escalation for anything meant to last.
3. **An agent-native app builder (fast, but lock-in) — a pointer, not a default.** Tools like
   [Lakebed](https://docs.lakebed.dev) let an agent spin up a small full-stack TypeScript app
   ("capsule": typed DB, auth, storage) and deploy it in one flow. Philosophically aligned (agent
   builds it) and great for a quick stateful prototype, **but** it runs on the vendor's proprietary
   runtime + database on a vendor subdomain — the opposite of "own your repo, no lock-in." So point a
   technical owner to it only when speed beats ownership and they accept the tradeoff; never make it
   the default, and never move the source of truth into it.

Whatever the choice, the source of truth stays in this repo; a backend is a dependency the app
talks to, not the place your facts, voice, or content live.

## Publishing

**Who it is for decides where it goes**, not what it does. Three paths:

- **Under the site** — for an app that belongs to the same domain: build/copy it into
  `site/public/apps/<slug>/` so it ships with the site at `yourdomain.com/apps/<slug>/`. Zero
  extra hosting setup, and it deploys with the site's Worker.
- **Its own Cloudflare Worker** — for an app that wants its own URL or its own domain:
  a second Worker **on the same repo**, connected through Workers Builds with its own deploy
  command and its own `wrangler.jsonc` (its `assets.directory` pointing at the app's build output,
  e.g. `apps/<slug>/dist`). Same gotchas as the site: the branch must exist before you connect,
  and the config's `name` must be unique — `docs/deploy-cloudflare.md` and `docs/troubleshooting.md`
  apply.
- **Its own Access-gated Worker** — for anything **private**: a personal dashboard, a financial
  model, a tool showing client or unreleased material. Never a public project "with a URL nobody
  knows": a URL is not a lock, and it ends up in a history, a screenshot, a chat message. The kit
  ships this path for the intranet (`source/formats/dashboard.md`,
  `apps/dashboard/wrangler.jsonc`, `npm run deploy:intranet`); any other private app follows the
  same shape, with the Access policy as its access list, and gets a card on the intranet's home
  page (a line in `source/content/intranet-tools.md`). The steps, and the two limitations worth
  knowing before you design on it, are in `docs/deploy-cloudflare.md` ▸ *Publishing something
  private*.

## An internal tool after its first review

The first review of an internal tool arrives fast, often dictated. Read all of it, restate the points
as a list, and ask only what no file can answer. Five rules to build in from the start:

- **No example mode once the real data is in.** Invented records belong to local tests; next to the
  real ones they make everyone ask which screen is true.
- **One tab per kind of user**, even when the tabs show the same records. A tab that serves the people
  who set the rules and the people who apply them serves neither.
- **Labels in the users' words, and every imported state shows where it came from** until a person
  confirms it. A bare "?" or a "Done" nobody remembers setting gets asked about.
- **Bulk actions on the first day when an import brings hundreds of open items:** rules that select
  (no answer for a month, probable duplicates), a preview, one commit for the batch, and the items
  that cannot follow returned with their reason.
- **A count the owner can contradict is a bug.** A state derived from dates covers what real
  documents do: no end date, several years, tacit renewal, an amendment that extends. Show the rule
  next to the count, so the next contradiction points at the case that was missed.

## Quality bar

Same as the site: check it at ~390px and desktop, click everything, console clean, real alt text.
Plus, for a tool: try wrong and empty inputs — a calculator that NaNs on a blank field isn't done.
A new component, template, layout or page is built from the foundation of `lib/base.css` (the `--type-*`,
`--gap-*` and motion tokens and the `.l-*` primitives: `source/brand/design.md` ▸ *Built in, not only checked*),
so it meets the thresholds before any check runs. It also gets the Laws of UX pass below, once, and the design
pass of `website.md` (`npm run check:design` against the app's `DESIGN.md`).
If the app shows data, its charts and tables follow the charts section of `design.md`. An app the
owner doesn't want published follows the matching section of `website.md`.

Record every app in `source/brief.md` under derivatives (what it is, where it lives, its URL).

### The Laws of UX pass

Jon Yablonski's [Laws of UX](https://lawsofux.com/) as a review, run **once per new screen piece**
(a component, a template, a layout, a page) on the running screen, read on a screenshot at ~390px and
at desktop, never from the code. Not on every edit, and not in CI: a build cannot see a screen, and a
check that runs on every change becomes noise everyone learns to skip. The hook
`.claude/hooks/ux-pass.mjs` asks for it when a session creates such a file, and stops asking once the
file carries a stamp comment, `ux-pass: <date>` followed by the laws that raised something. A
redesign removes the stamp and gets asked again. `"uxPass": false` in `.claude/turn-checks.json`
turns the hook off.

Each law is a question. A "no" gets fixed, or named in the delivery with the reason it stays. Report
only the laws the screen raised: thirty ticks prove nothing.

- **Jakob.** Does it behave like the tools people already use, and like the rest of this app? A new
  gesture needs a reason.
- **Hick, Choice overload, Occam.** How many choices show at once? The frequent action stays visible,
  the rare ones go under "…". Can one control go without losing anything?
- **Fitts.** Is the main action large, near where the hand already is, reachable by a thumb on a
  phone, and clear of any floating button?
- **Proximity, Common region, Similarity.** Does each control sit next to what it acts on? Do two
  things that look alike do the same thing, and do two different actions have different names? Two
  "Edit" buttons on one card fail this.
- **Von Restorff, Selective attention.** Does exactly one thing stand out, and is it the right one?
  What changed, what is pending and what failed show without searching.
- **Doherty.** Does every action answer within about 400 ms, with a visible state ("Saving…", a
  count) when the work takes longer?
- **Goal-gradient, Zeigarnik, Peak-end.** Does a task in progress say how much is left, keep
  unfinished work visible, and ask before throwing it away? Is the last moment (saved, sent) clear?
- **Tesler, Postel.** Does the machine carry the complexity: sensible defaults, the most useful
  version shown first, inputs that accept what people type and clean it up?
- **Miller, Chunking, Cognitive load.** Is a long list or text cut into groups a person can scan?
- **Aesthetic-usability.** Does a polished look hide a missing state (empty, error, offline)? Check
  those states too.
