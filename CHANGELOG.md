# Changelog

What changed in the kit, newest first. `update-kit` reads this file to tell the owner what an
upgrade actually brings them, so **write for the owner, not for the developer**: what they can now
do, and what they must do about it, in plain language.

One entry per release. Mark it `MAJOR` when it changes something they will notice or must act on —
a new app, a new file format, a rule that changes how their agent behaves. Everything else is
`MINOR` and gets one line.

---

## 2026-12-20 · MINOR · Both clients can find history imports and publication through the manual

**What you need to do:** Ask your agent to merge the manual and package updates, then run the
recipe check. If your client skips instructions entirely, ask it to read the project manual first.
Existing workspaces should review their local instructions for the manual checks.

## 2026-12-15 · MAJOR · Setting up on your own

Your agent asks where documents may live, who can see the intranet and how a correction reaches
it. The setup check flags missing approvers and connectors still marked as recommendations.

When several sessions work together, the agent also asks before saving files selected by a search.

**What you need to do:** Say “check my setup” if you already use the kit. Confirm any pending
choices with the person responsible. You can keep your existing setup.

## 2026-12-10 · MINOR · Interface tells: eyebrows, fake status badges, leaked context
The design and voice guides now name the habits a model brings to a screen: a tag line above every heading,
a pulsing badge on a state that never changes, cards inside cards, the indigo template palette and its
cream-and-serif counterpart, and copy that explains how the tool was built or labels a button with an
instruction. `check-design` flags three of them (`template-purple`, `glass-blur`, `eyebrow-furniture`).
**What you need to do:** nothing; your next design check may list a few lines to clean up
(`source/brand/design.md` ▸ *Interface tells*, `source/brand/voice.md` ▸ *In an interface*).

## 2026-12-09 · MINOR · Installing at another organization: what the first week teaches
`docs/helping-another-organization.md` now has the questions the first meeting must settle (where data and code may
live, which side is the source of truth, network, platform readiness), the intranet's first version (views by role,
access held per person) and living sources from the first week. **What you need to do:** nothing; read it before
your next setup for someone else.

## 2026-12-03 · MINOR · The design check also measures coherence
`check-design.mjs --coherence` reports foundation tokens redefined, values written by hand where a token exists,
layout primitives rewritten and a component defined two ways, then the system's metrics (distinct sizes, radii,
colours; share taken from tokens). **What you need to do:** nothing; to use it, add `--coherence` to
`check:design` and rewrite the baseline once (`source/brand/design.md` ▸ *Coherence*).

## 2026-12-03 · MAJOR · Pages are built on the design thresholds, not only checked against them
`lib/base.css` now carries the thresholds as building blocks: a type scale computed from two values
(`--type-base`, `--type-ratio`), a 4 px spacing step (`--gap-1` to `--gap-9`), the reading measure, named
motion, and layout primitives (`.l-stack`, `.l-cluster`, `.l-grid`, `.l-prose`, `.l-card`) that keep one edge
per box and concentric corners. A page composed from them passes the design check the first time.
**What you need to do:** nothing for what exists. To change your type scale, set `--type-base` and
`--type-ratio` in `source/brand/tokens.css`; a new instance's starter tokens already point their `--text-*`
names at the scale. New components and templates start from the primitives (`source/brand/design.md` ▸
*Built in, not only checked*).

## 2026-12-03 · MAJOR · A design check runs before every push
Your pages and apps are now measured against numbers, not only words: nothing under 11 px on a screen, lines
under 75 characters, no `transition: all`, no zoom on hover, no accent stripe on a rounded box, 40 px targets on a
phone (`source/brand/design.md` ▸ *Thresholds in numbers*, adapted from impeccable and unslop, credited in
`scripts/check-design.NOTICE.md`). `npm run check:design` reads them in your sources, plus any colour, font size or
radius outside the tokens your `DESIGN.md` declares, and the pre-push gate runs it after `check`. A new project
gets its `DESIGN.md` from `new-project`; `website.md` ▸ *The design pass* is the routine. **What you need to do:**
for an existing site or app, write its `DESIGN.md` tokens and a baseline once
(`node scripts/check-design.mjs --tokens DESIGN.md --baseline design-baseline.json --write-baseline <src>`), then
add `check:design` to its `package.json`: what is there today stays listed, only something new is refused.

## 2026-11-26 · MINOR · Dropdown arrows line up with the text, in every field
The arrow of a dropdown now sits as far from the right edge as the text from the left one, in a
small field, a large one or a pill, and an app's own background or padding can no longer erase it
or slide the text under it. It used to sit at a fixed distance from the edge, which never matched
the text. **What you need to do:** nothing for the intranet; an app that copied the old rule from
`lib/base.css` takes the new one at its next change.

## 2026-11-25 · MINOR · A document page that stops on purpose uses its height
A page closed by `:::pagebreak`, and the last page of a document when it carries no signature, now
spread their free height between their sections (at most 28 px a gap) instead of leaving everything
at the top. A letter can number its headings I., II. with `numbering: roman`, and a title no longer
opens on "The" (`source/formats/document.md`). **What you need to do:** nothing; rebuild a document
to see it.

## 2026-11-25 · MINOR · Identifiers, codes and references never break across a line
A structured piece of data (an identifier such as `PRV-<act number>-<rank>`, a reference such as
`D-01932`, a six-digit code, a route) is written as inline code, and the kit's sheets now keep inline
code on one line in decks, documents, the intranet and any app that loads `lib/base.css`. Cut in two,
it could not be read or copied right. The rule is in `source/brand/voice.md` ▸ *Structured data is
inline code*. **What you need to do:** nothing; your agent writes such data as code from now on.

## 2026-11-22 · MINOR · Dropdown arrows are right in every app, not only in the kit's own pages
The drawn chevron for dropdowns moved from your brand file to `lib/base.css`, which the kit keeps
up to date: your brand file is yours and is never synced, so the fix of 5 November never reached an
installed project, and each new app showed the browser's misplaced arrow again. The intranet loads
it automatically. **What you need to do:** nothing for the intranet; an app your agent built before
today links `lib/base.css` (or copies it) at its next change.

## 2026-11-14 · MAJOR · Your corrections are written down when you make them, and every session that worked reflects once

When your message corrects your agent ("non, c'est pas ça", "je t'avais dit", "you forgot",
"from now on"), it can no longer end its answer without either writing the lesson where the next
session will read it (your guides, `source/decisions.md`, the error register) or telling you in one
line that it was a fact for this task only. And a session that changed something is now asked for
the end-of-session reflection once, even when it had already saved and published everything; before,
only a session with work left unsaved was asked (`.claude/hooks/turn-check.mjs`,
`.claude/hooks/session-end.mjs`).

**What you need to do:** nothing. Your agent will sometimes answer a correction with one more line
saying what it wrote down. To add the phrases you use, or the folders where your project keeps its
rules, ask your agent to set `"correction"` in `.claude/turn-checks.json`; to turn it off, put
`"correction"` in its `disable` list. If your project already has its own reflection or correction
hook, remove it so the question is not asked twice.

## 2026-11-14 · MAJOR · Your repos are brought up to date before each message, not only at the start

A long session used to work from the copy it pulled when it started, while another session
corrected the facts it relied on. Now, each time you send a message, your agent's checkouts take
the new commits first, the same safe way as at the start: only when nothing is modified, never by
merging or setting anything aside, at most one check with the server a minute. It says so only
when something came in, or once when a checkout could not take it (`scripts/workspace-sync.mjs`,
`.claude/settings.json`).

**What you need to do:** if you open sessions on the folder that holds your repos, have your agent
run `node scripts/install-workspace.mjs` (and `--satellites` if you use them) so those sessions do
it too. If your project or your own settings already pull before each message with a hook of their
own, remove it: two pulls on one checkout at the same moment fight over git's lock.

## 2026-11-14 · MAJOR · Every push runs your project's check first

Setting up the workspace (`node scripts/install-workspace.mjs`) now adds a git hook to each of
your repos that has a check: before anything is pushed, `npm run check` runs, without the
network, and a failure stops the push with what failed. Your agent then fixes what it reports and
pushes again; it never skips the check. A hook of this kind that you or a tool already set up is
left alone (`scripts/pre-push.mjs`).

**What you need to do:** on each machine, have your agent run `node scripts/install-workspace.mjs`
once (a session opened on the folder that holds your repos asks for it at its start). From then
on, a push from that machine runs the check.

## 2026-11-14 · MINOR · A copy built from a source says where it comes from, and is flagged when it falls behind

A public version of an internal page, an export, a page rebuilt from a spreadsheet: once
committed, the copy stays as it was while its source moves on. List each one in a
`derived.json` at the root of your repo (the copy, the files it is built from, the command that
rebuilds it). The freshness sweep then names every copy whose source changed after the copy was
last committed, and at the end of a turn that changed such a source, your agent proposes the
rebuild instead of running it, since a rebuilt copy is often public (`lib/derived.mjs`,
`scripts/check-freshness.mjs`, `.claude/hooks/derived.mjs`).

**What you need to do:** nothing, unless you keep such copies: then ask your agent to write
`derived.json` for them. Without the file, nothing changes.

## 2026-11-14 · MINOR · Public pages are checked for traces of the workshop

`npm run check` now refuses a public page (your site's pages, its public folder and its build)
that shows a path into your repo, a command, the name of a `.md` file, a to-do's `^id`, a
note-to-self comment, or a marker nobody filled in (TODO, `{{NAME}}`, "seed, to confirm"). None
of these breaks a build, and every one tells a visitor they are reading a draft. A page that
names them on purpose, such as a how-to, says `check-leaks: internals-ok` once
(`scripts/check-leaks.mjs`).

**What you need to do:** run `npm run check` after updating. For each page it lists, take the
trace out, or mark the page if it is meant to show it. Run on ten sites built from the kit, it
found such traces in published decks and pages of two of them.

## 2026-11-14 · MINOR · The company intranet catches a bullet that would show "[object Object]"

A bullet such as `- Budget: 5k` in the header of any file the intranet reads is taken as a
field rather than a line of text, and the page prints "[object Object]" in its place. The
intranet's content check now finds it in every file, not only in the few fields it named before,
and says how to quote the line (`intranet/scripts/check-content.mjs`, `intranet/scripts/colon-maps.mjs`).

**What you need to do:** if you run the company pack's intranet, copy the two files from
`packs/company/templates/intranet/scripts/` into your intranet's `scripts/`, then run
`npm run check` there and quote the lines it lists.

## 2026-11-14 · MINOR · Shared files are never pulled back to an older version

`node scripts/vendor-sync.mjs pull` now refuses when the shared repo's clone is at a commit that
does not contain the one your files were copied from, which would take them back to an earlier
state, and warns when that clone is on a branch other than its main one.

**What you need to do:** nothing, unless you share files with another repo: if a pull is refused,
bring that repo's clone up to date on its main branch and pull again.

## 2026-11-14 · MINOR · Work pushed to a side branch no longer counts as saved

At the end of a session, commits on a branch other than main (a cloud session's working
branch, a branch someone forgot to merge) are now reported until main has them, even when the
branch itself is pushed. Your agent then either brings them to main or tells you plainly that the
work stopped on that branch and is not live (`.claude/hooks/own-changes.mjs`,
`.claude/hooks/session-end.mjs`).

**What you need to do:** nothing. If your project has its own hook doing this, you can delete it.

## 2026-11-14 · MINOR · failure-modes is shorter and each rule says how to check it

`docs/failure-modes.md` keeps every rule as one claim and one test you can run, with a mark
naming the mechanism that already refuses it; the stories behind each rule moved to
`docs/failure-cases.md`. `node scripts/preflight.mjs --task "…"` now picks rules one by one
(fifteen at most), lists each of your register's lessons once, and ranks the mistakes your
project repeated most (`--broken`). A few rules that were written in several guides now live in
one, with a pointer from the others.

**What you need to do:** nothing.

## 2026-11-14 · MINOR · No guide says "every push rebuilds your site" any more

The ten sentences still saying it now add "once the repo is connected", and
`node scripts/check-retired.mjs` fails if a guide says it again unconditionally
(`source/quality/retired-claims.json`).

**What you need to do:** nothing. If your own guides say it, run `node scripts/check-retired.mjs` after
updating and reword what it lists.

## 2026-11-14 · MINOR · Your agent asks before sweeping changes from every session into one commit

`git add -A`, `git add .`, `git commit -a` and `git stash` now wait for your yes, with the reason:
every session working in the same folder shares what is staged, so these commands can commit or
hide another session's unfinished files. Your agent stages the files it changed by name instead
(`.claude/hooks/send-guard.mjs`).

**What you need to do:** nothing. If only one session ever works in your project at a time, you
can turn the question off with `"sharedIndex": false` in `.claude/turn-checks.json`.

## 2026-11-14 · MINOR · The end-of-turn check judges each claim on the call it is about

Your agent's end-of-turn check is stricter where it was too easy and quieter where it was wrong.
"Pushed" is judged on the last push, "deployed" on the last deploy and "tests pass" on the last
test run, instead of on whatever command came last; a test run piped into `grep`, `tail` or
`head` with no count of failures in sight is refused, since the exit code read was the filter's.
"Verified" needs something run after the last edit, a concordance needs an actual computation, and
a new check refuses "all green" when a check in the same turn examined nothing ("0 files
checked", "no tests found"). `node .claude/hooks/turn-check.mjs --list` prints the checks your
project runs (`.claude/hooks/turn-check.mjs`).

**What you need to do:** nothing. To turn the new check off, add `"empty-check"` to `disable` in
`.claude/turn-checks.json`.

## 2026-11-14 · MINOR · The error report says whether a guard held, per mistake rather than per family

An entry in the error register can now say which earlier entry it repeats (`repeat_of`: the same
mechanism, not just the same family). The report counts those repeats per day before and after the
first guard each mistake received, split between guards that run (a check, a test, a tool) and
written rules. It no longer counts every new mistake in a guarded family as a failed fix: a family
is a wide bucket, and that figure read new mistakes as broken corrections
(`source/quality/README.md`, `scripts/error-report.mjs`).

**What you need to do:** nothing. Your agent sets `repeat_of` on new entries; ask it to set it on
the old ones too if you want the measure to cover them.

## 2026-11-14 · MINOR · The error register is checked as it is written, and the report refuses one that drifted

When your agent writes an entry into `source/quality/incidents.json` with a value the schema does
not know (a severity "high", a detector "Sam"), a new hook sends the write back with the list of
what to fix (`.claude/hooks/register-guard.mjs`). The error report now stops on such a register
instead of printing figures that leave those entries out, names a detector outside the schema
instead of counting it as caught by the kit, and carries the same warning in its table and its mail.
`--accept-drift` prints it anyway. Preflight lists a drifted severity even when families drift too.

**What you need to do:** run `node scripts/check-register.mjs` once and fix what it lists; until
then `node scripts/error-report.mjs` needs `--accept-drift`.

## 2026-11-13 · MINOR · The error report says when its headline misses entries, and the anonymized form checks for names

The report's headline count of major and critical errors now says how many entries it could not
count because their severity is not one of critical, major or minor (an agent writing "high" or
"serious" instead), so the summary can no longer freeze while the register grows. The anonymized
form, the one sent to the kit's maintainer, refuses to be written when a lesson names the project or
anyone in `.leak-terms` (`scripts/error-report.mjs`).

**What you need to do:** if you send your error report, add your own first name, your clients and
the people you work with to `.leak-terms`, one per line. It stays on your machine.

## 2026-11-12 · MINOR · Your inbox raised at session start, and rules tightened from the instances' registers

When `source/inbox/` holds anything, each session now opens by saying how many items wait there and
how old the oldest is, so a note you dropped is filed rather than forgotten. The rules gain what the
instances' own registers taught since September: a count you decide on is made by opening each item;
a closed list is quoted, never summarised; a correction that removes something is checked hardest;
a subagent's finding is a lead; a bug fixed in one view is fixed wherever the same figure is
computed; a generated file is searched for its template's leftovers and parsed by its own format; an
edit and the commit that records it fail together; a probe that might install something is not a
look; what crosses into a public repo or onto another machine is checked first, comments and
ignored files included. A short brief gets its one open question asked before building, a reply
answers only what was asked, a status is written by its stage ("pricing in progress"), and a
routine pushes to `main` or says which branch it stopped on
(`docs/failure-modes.md`, `routines/README.md`, `source/formats/message.md`,
`source/brand/voice.md`, `docs/deploy-cloudflare.md`).

**What you need to do:** nothing.

## 2026-11-12 · MINOR · More rules from an owner's error register: checks by another path, searches, parallel sessions

Your agent now checks a figure by recomputing it another way, never with the logic that produced
it; says when a check only covers some cases; stops on an extreme result or a total that did not
move; keeps one expression for one amount; lists what a simulation assumed without being asked; and
keeps a rounding step small against the lines it rounds. Before saying something was not sent or
never discussed, it reads the sent headers, searches figures as numbers and opens the attachments.
It dates a contact before naming them, and joins each message of a group thread to its author.
Moving a shared file counts as a rename, a generator two launchers can start takes a lock, and what
you just did in an open document is read from the application. In messages, "send this:" waits for
the text that follows, and tu/vous is read from a message to that one person
(`docs/failure-modes.md`, `source/formats/message.md`, `routines/README.md`).

**What you need to do:** nothing.

## 2026-11-12 · MINOR · The freshness check no longer reads Claude Code's agent worktrees

`check-freshness` skips `.claude/worktrees/`, where Claude Code keeps full copies of other branches
for its agents. It used to read them too, so every dead link and every placeholder showed up once
per copy. A folder of your own called `worktrees` elsewhere is still checked.

**What you need to do:** nothing. If you added `"skipDirs": ["worktrees"]` to `freshness.json` to
work around this, you can remove it.

## 2026-11-09 · MAJOR · Intranet progress cards, a Gantt chart, tick boxes that save, French typography

An intranet extension can now draw progress the way a dashboard should: cards with a progress ring
or a big figure, bars split by status, initials, state chips, and a Gantt chart with one row per
project or person, today marked, in a compact version for the top of a page. Lines of a to-do file
(next steps, a roadmap, a checklist) can be ticked straight from an intranet page and the tick is
saved in the repository, once the intranet runs the to-do app's Worker. A French intranet now keeps
« : ; ! ? » and « » on the line of their word, as your decks and documents already do. And the
sections no longer move to a sidebar on the left when a section already has its own sidebar of
pages: two vertical menus side by side left people unsure which one they were in.

**What you need to do:** nothing for the intranet as it is. To use the new pieces, see
`source/formats/dashboard.md` ▸ *Adding your own views* (Components, Tick boxes, Language). Three
optional steps: copy the new tokens (`--color-ok`, `--color-warn`, `--color-late`, `--color-info`,
`--text-xs`, `--text-2xs`, `--shadow-card`) from the kit's `source/brand/tokens.css` into yours and
set them to your brand (without them the pieces use your accent and ink colours); for a French
intranet, add `intranet.locale('fr-FR')` to your extension; for tick boxes that save, follow the
block in the comment of `apps/dashboard/wrangler.jsonc`, then `npm run check` and
`npm run deploy:intranet`. If your intranet had more than six sections in a sidebar and a section
with its own sidebar, the sections are back in one row across the top: that is intended.

## 2026-11-09 · MINOR · The intranet's banner is called Quickstart, and an extension can hide the kit's sections

The green banner at the top of the intranet no longer repeats your organization's name, which the
header already shows. Without a heading of your own, or with your name or the old "Start here" as
its heading, it is titled Quickstart; its first column is now called First steps. A heading of your
own choosing stays. To have no banner at all, empty `source/content/intranet-home.md` (comments may
stay) or delete it. An intranet extension that replaces the kit's numbers, its project cards, what
moved, the tools or the Projects tab can now hide them with one line, `intranet.hide([...])`; the
project pages are still built, so links to them keep working.

**What you need to do:** nothing. If your banner's heading is your organization's name, it now shows
as Quickstart (translate it with `'banner.title'` in your extension's `strings()` if you work in
another language), and you may rename a `## Quickstart` column to `## First steps`. To hide a kit
section your extension replaces, see `source/formats/dashboard.md` ▸ *Adding your own views*.

## 2026-11-09 · MINOR · The end-of-session check now sees unpushed commits in cloud sessions

A cloud session starts on a detached checkout, with no branch to compare against, and the
end-of-session check let it finish with commits that were never pushed. It now counts any commit that
is on no remote branch as unpushed, so the agent is asked to push before it stops.

**What you need to do:** nothing.

## 2026-11-07 · MINOR · A Laws of UX review when a new screen piece is created

When your agent creates a new component, template or page, it now reviews it once against the Laws
of UX on the real screen (is the main button easy to reach, do two buttons share a name, is unsaved
work protected) and marks the file as reviewed. Edits to existing screens are not affected, and
nothing runs in CI.

**What you need to do:** nothing. To turn it off, add `"uxPass": false` to `.claude/turn-checks.json`.

## 2026-11-06 · MAJOR · One view for everyone: routines, a backfill and self-updating machine settings

Your organization can now decide, in one file, that a few routines run for everyone: a morning import
of each person's mail and files, and a short briefing each person mails to themselves. Write the
decision in `source/organization-policy.json` (who decided, when, which routines); at each person's
next session their agent installs them, starts their backfill (their history brought into the
repositories, once) and resumes it if it stopped. Without that decision, nothing changes: routines are
still offered, never installed on their own. The same file declares your internal mail domain (a
message to a colleague then leaves after a reread without the extra question), your restricted
repositories (a routine running alone can never push to them), and who heads each unit's repository.

Also new: settings kept on each machine update themselves at the next session; the send guard lets a
briefing to your own address through and refuses, rather than asks, when nobody is at the machine; the
intranet's tabs show how many things moved since your last visit; and a suggestion to a repository
someone cannot write to becomes a pull request or an issue, doubled by a plain mail to its head.

**What you need to do:** nothing, unless you want one view for everyone. Then copy
`source/organization-policy.example.json` to `source/organization-policy.json` with your own values,
and record the decision in `source/decisions.md`. Install each routine's scheduled task with
`CLAUDE_CODE_SESSION_ATTENDED=0` in its environment.

## 2026-11-06 · MINOR · When the repositories become everyone's source of truth

The guide for installing the kit at another organization has a new section for the weeks after:
leadership decides in writing that a few routines run for everyone (a morning import, a briefing
each person mails to themselves), each person's backfill starts on its own and resumes, local
settings migrate themselves at the next session, internal mail is a setup parameter, each unit's
head shapes their own intranet home, alerts stay rare while tabs carry a count of what is new, and a
suggestion to a unit one cannot write to becomes a pull request with a plain mail to its head. The
routines guide now allows the one exception to "offered, never installed on its own": a written
leadership policy, which never widens what a routine may do.

**What you need to do:** nothing, unless you run the kit for a team that should share one view; then
read `docs/helping-another-organization.md` ▸ *When the repositories become everyone's source of
truth*.

## 2026-11-05 · MINOR · Connectors on by default for a Claude team

If your organization uses Claude on a Team or Enterprise account, its owner can now turn connectors
on by default for every member (rolling out this month). The setup and the install guides prefer
that to each person adding Gmail, Drive and the calendar by hand: newcomers only sign in with their
work account. A connector still needs its approved row in `CONNECTORS.md`, and its limits still
apply to each person.

**What you need to do:** if you are on a Claude team account, ask your agent to list the connectors
`CONNECTORS.md` authorizes, and turn those on by default in the account's settings.

## 2026-11-05 · MAJOR · Preview on your machine, then publish with the right link

Your agent now shows you every page, deck or document on a preview that only your computer can
open (`npm run intranet:preview` for the intranet, `npm run preview -- <folder>` for the rest),
for as many rounds as you want. When you say "publish", it pushes to the repository the page
belongs to and gives you the link that fits who will read it: the intranet for your organization,
a page behind its own sign-in list for a smaller group, the public site only for a document you
approved as shareable. Where you cannot write, it prepares a proposal for the repository's owner
instead. The guides no longer claim that every push rebuilds your site: that is only true once the
repository is connected to Cloudflare, and until then your agent tells you the page goes live at the
next deploy and who runs it.

**What you need to do:** nothing to install. Ask your agent once whether your site and intranet are
connected so that a push deploys them (`docs/deploy-cloudflare.md` ▸ *Day-to-day*); if one is not,
have it set up the connection or the GitHub Actions workflow.

## 2026-11-03 · MINOR · A letter on A4

`node scripts/doc/build.mjs new <slug> --letter` starts a letter: your letterhead in two columns,
the addressee on the right, the subject, the body and the signature, every value left blank until
you give it, printed to PDF like any document.

## 2026-11-02 · MAJOR · New rules from an owner's error register

About three hundred entries of an owner's error register, added since late September, brought
rules your agent now follows. `docs/failure-modes.md` gained the ones for every task:

- when you question a figure and it turns out wrong, your agent assumes it left something out,
  rereads what you already said, and never explains it as a deliberate choice;
- a decision you give with an order ("A, failing which B") or an amount is shown back to you in one
  line before it is written, and on law, tax or a calculation your "yes" to a sentence is never
  cited as the authority;
- a search that filters says what it left out, and a search for something missing also looks by
  the probable author and by the period;
- a check that goes through the same path as the write, or a guard tested only on what it
  catches, proves nothing; a program that reads its own previous output is run twice before it is
  called done;
- a renamed label, sheet or heading is searched for in every program and check that finds it by
  its text;
- a rule you state as "everywhere" becomes a check in the program that generates, the same day;
- alerts go where someone looks, and a scheduler's "succeeded" is checked against the thing it was
  meant to produce (also in `routines/README.md`);
- your desktop apps are driven around you, never over you, and accounts that control your devices,
  mail or backups are never signed into or stopped without your yes for that account.

Answers to a yes-or-no question now start with yes or no (`source/brand/voice.md`), and a send
scheduled between midnight and dawn names its day and date instead of "tomorrow"
(`source/formats/message.md`).

**What you need to do:** if a program that builds a document you deliver lives in a temporary
folder, ask your agent to move it into the repo.

## 2026-11-02 · MINOR · The memory sweep names the memories no session loads

`check:memory` now warns for each memory file that `MEMORY.md` does not link, and when the index is
longer than what a session loads (the first 200 lines and 25,000 bytes, as Claude Code reads it
today), it names the memories linked past that cut. In an owner's error register, most memories
were missing from the index every session loaded, and nothing said so.

**What you need to do:** nothing; the next sweep reports it.

## 2026-11-02 · MAJOR · The end-of-turn check can hold your agent to your language, and a commit to your trailer rule

Three additions to the guards, from an owner's error register.

**Your language, narration included.** With `"language": "fr"` (or `"en"`) in
`.claude/turn-checks.json`, a turn cannot end while any sentence it wrote is in the other language,
the short lines between tool calls included ("Now let me check the file."). That register logged six
such sentences in one night under a written rule; the check ended it. Code, paths, commands, links,
quotations, blockquotes and tables are not read, and English technical words inside a French sentence
do not count. Measured on real sessions: of 55,428 sentences carrying French function words, it
flagged 7, and all 7 were English sentences quoting French names.

**Figures said to agree.** "The two statements reconcile exactly", « les deux relevés se recoupent »,
"to the rounding": a turn that computed nothing cannot end on it. In that register two documents
said to reconcile differed threefold, and an unpaid third was carried as paid.

**A commit trailer you forbid.** With `"commitTrailers": "forbid"` (or a list of trailer keys), a
commit whose message carries a `Co-Authored-By:` line waits for your yes, wherever the message is
written. In that register an owner forbade tool co-signatures in her repos and one still went in
four times, once already pushed, because the tool kept reminding the agent to add it.

**What you need to do:** nothing for the figures check. If your agent should answer in one language,
or your repos must not carry co-signature lines, ask it to add `"language"` or `"commitTrailers"`
to `.claude/turn-checks.json` (example in `source/quality/turn-checks.example.json`).

## 2026-11-01 · MINOR · An upgrade finds its way back after the kit rewrote its history

The kit rewrote one commit message on 2026-10-31, keeping every file identical. A project synced
before that, upgraded from a fresh clone of the kit, stopped on "this clone does not have" its
last sync point. `kit-sync` now follows that point to the commit that replaced it.

**What you need to do:** nothing.

## 2026-11-01 · MAJOR · A session opened in a satellite runs the router's guards, and the workspace sees every skill

When your organization has a router and satellites, a person who opened the agent inside one
satellite got none of the router's guards: no pull at the start, no send guard, no end-of-session
check, and nothing said so. `node scripts/install-workspace.mjs --satellites` now gives each
satellite of your map a small settings file that runs, from the router beside it, exactly what the
workspace folder runs; if the router is not cloned there, the session says so in its first lines
and nothing breaks. `check-fleet` names a satellite that lacks it.

From the folder that holds your repos, your skills were not in the `/` menu and did not start on
their own, because Claude Code does not look inside the repos for them. The installer now puts a
relay to each skill of the router and of the repos beside it in that folder. The session start
also checks your map against the disk, and says when the folder's own files are out of date
instead of leaving the old hooks running. A pull that fails at the start now reaches your agent
from the workspace folder too.

**What you need to do:** ask your agent to run `node scripts/install-workspace.mjs` once. If you
have satellites, ask it to run it with `--satellites` and to commit the `.claude/settings.json` it
writes in each of them.

## 2026-11-01 · MINOR · A clone the session start could not update is named again in the folder that holds your repos

Opened on the folder that holds your repos, a session start that could not reach one of them said
nothing at all: the sync exited with an error, and Claude Code drops what a hook prints when it
does. It now runs quiet there too, as it already did in your main repo: nothing when every clone is
current, and the clones that need a look when one is not. `check-fleet` no longer calls a project
synced before 2026-10-09 "161 commits behind": the kit's history was rewritten that day, and it now
says so instead of printing a number.

**What you need to do:** ask your agent to run `node scripts/install-workspace.mjs` once. If you
edited that folder's `.claude/settings.json` yourself, add `--quiet` after `--siblings` in it by hand.

## 2026-10-31 · MINOR · An intranet with many sections gets a sidebar instead of a row of tabs

From seven sections, the intranet's sections leave the header for a column down the left side, and
your agent can group them under headings (`intranet.group('Volunteers', ['rota/', 'rooms/'])` in
`apps/intranet-extend/index.mjs`, `source/formats/dashboard.md` ▸ *Adding your own views*). On a
phone the column folds into one menu that names the page you are on. `source/formats/webapp.md` ▸
*One row of tabs, then a sidebar* now says the same for any app: when the sections stop fitting one
row, they become a sidebar, never a second row.

**What you need to do:** nothing if your intranet has six sections or fewer. Past that, it changes
by itself at the next build; ask your agent to group the sections so the headings say something.

## 2026-10-31 · MINOR · A to-do's updates record events, and a fact changes at its source

`source/formats/todo.md` ▸ *Updates record events; state lives at its source*: a to-do says what to
do and where the facts are, and its dated updates are history, never the current state. When a fact
changes (a booking, a date, what a decision became), your agent rewrites it where it lives instead
of adding a note above the old one, and corrects or replaces with a pointer every copy of it in the
same commit. The rule comes from a status cell that kept "flights not seen yet" under "flights
received", so the next brief announced the flights missing.

**What you need to do:** nothing. If a status column or a list in your repository has been
collecting dated notes, ask your agent to rewrite it as the current state in one line.

## 2026-10-30 · MINOR · A seed infers where the material lives, which tools come first, and the design system

Seeding a repository for another organization (`docs/seeding.md`) now starts with three inferences.
First, where their material probably lives, read from their DNS, their site and the kind of
organization, with the route that really works for each provider. Second, the intranet tools to
build first, ranked. Third, their design system, read from their site with each font's license
checked. `docs/helping-another-organization.md` gains the rules for a prompt written for one
newcomer: check their access first, ask whose mailbox it is, put limits on every send rule, and hand
over one consolidated prompt.

## 2026-10-30 · MINOR · The install scripts also set up someone joining, or only the tools

The Mac and Windows install scripts now ask first what you are setting up. Besides a new
organization, they can set up a newcomer on your existing repository in one line you send them
(`--join <owner>/<repo>`, QUICKSTART.md ▸ 7), accepting their GitHub invitation and opening their
first session, or install only the tools for someone who has no repository yet. They also ask
whether the person will publish: only then do they log into Cloudflare, and Cloudflare's plugin for
the agent comes on request, for the workspace folder only, and for a newcomer only when
`CONNECTORS.md` authorizes it.

## 2026-10-30 · MAJOR · Everything is built from the design system, the components and the stack

- **One rule in `AGENTS.md`**: whatever your agent builds (a page, a deck, an app, a document, a
  script that stores something) is assembled from three libraries your repository already holds:
  your design system (colors, type, spacing), your components (deck blocks, app components, page
  patterns) and your stack. No parallel system, and no new brick without your yes.
- **`STACK.md` now proposes the data and access rows** every organization ends up needing: records
  kept as files in your repository by default, a relational database when files are not enough,
  file storage for uploads, a sign-in in front of every private page, and where secrets go. Each one
  is a Cloudflare default with its way out.
- **If you already run on another provider**, a new table in `STACK.md` gives the usual
  equivalents (AWS, Google Cloud, Azure, Vercel, Supabase…), so the row names your provider instead.

**What you need to do:** ask your agent to walk the new rows of `STACK.md` with you and approve or
change each one, the way it did for the first rows.

## 2026-10-30 · MINOR · One install prompt, and installs that open on the stack walk

- **One prompt to paste for an install**, in `QUICKSTART.md` ▸ *Install, in one paste*. The README
  and `SETUP.md` link to it instead of carrying their own, and it follows the setup's order: your
  stack and your connectors approved row by row, then your intranet published behind a sign-in,
  then the seed confirmed if someone prepared your repository, then your first real task turned
  into a recipe the repository keeps.
- **The install scripts end where that prompt does**: the folder holding your repositories gets the
  guards, and Claude Code opens there already on "set up my organization" ("set up my site" still
  works). On a repository already set up, they say the next step its files call for, the same
  sentence "check my setup" ends on.
- **Installing for another organization** has three prompts of its own for a seeded repository:
  taking it over, the first task, and the second person. A seed now carries their workflows as the
  repository's own recipes and proposes rows of `STACK.md` and `CONNECTORS.md` for them to approve.
- The update block for an older install now ends by saying which rows still wait for your yes and
  whether your intranet is published.

**What you need to do:** nothing. The next time someone joins, hand them the prompt in
`QUICKSTART.md` ▸ *The second person, and everyone after*; it now has them read `CONNECTORS.md` and
connect only what it approves.

## 2026-10-30 · MAJOR · A list of the connectors your agent may use, and a setup check that sees it

- **`CONNECTORS.md`**, beside `STACK.md`: one row per connector (Gmail, Drive, Notion and Slack
  suggested, Calendar, GitHub and browser control beside them), with what it may be used for, how
  far it reaches, who approves it, and the date and name of whoever said yes. The kit suggests a
  one-off import of your history, limited to one person, a date range or a folder, then
  disconnected; and, day to day, an inbox for the agents that people copy in, rather than the agent
  reading anyone's whole mailbox.
- **"Check my setup" now says three more things**: whether every row of `STACK.md` has been
  approved; whether a connector is set up on this computer without an approved row (or against
  one that says *not allowed*); and whether your intranet is built, published, and asks for a
  sign-in. It reads connector names only, never their settings.
- Updates now hand you `STACK.md` and `CONNECTORS.md` whole if you do not have them, and only
  report the kit's changes to them once you do, since their rows are your decisions.

**What you need to do:** ask your agent to update the kit, then to walk `CONNECTORS.md` with you
one row at a time, as it did `STACK.md`, and to say "check my setup" afterwards. If a connector
you use is not on the list, it is reported until you decide on it.

## 2026-10-30 · MINOR · A private view of material on your machine, which can never be published

- `npm run intranet -- --local` builds the intranet with what you keep in `local/` on your own
  computer (applications under review, drafts, an export), for you to read there. Your views reach
  that folder only in such a build, and `npm run deploy:intranet` refuses to publish it, or a build
  with nothing in it.
- Every build of the intranet starts from an empty folder, so nothing from a local build is left
  behind in the next one.

**What to do:** ask your agent to update the kit, then to add `local/` to your `.gitignore` and to
check that the `deploy:intranet` line of your `package.json` runs `node scripts/intranet-guard.mjs`
before `wrangler deploy` (the update reports that file rather than changing it). If your agent had
built this guard by hand (a `build.mjs` and a `guard-deploy.mjs` in `apps/intranet-extend/`), ask it
to remove them, point `npm run intranet` back at `node scripts/dashboard-data.mjs`, and read
`local/` through `intranet.local` instead of checking for `--local` itself.

## 2026-10-30 · MINOR · Your own tabs and pages on the intranet, without touching the kit

- Your intranet can now carry views of your own (your grantees, a rota, a pipeline) as extra tabs,
  pages with a sidebar, and sections on the home page, from one file your agent keeps at
  `apps/intranet-extend/index.mjs`. Kit updates never touch it, and the pages look like the rest
  of the intranet.
- With more tabs than fit on a phone, the row of tabs scrolls sideways and opens on the page you
  are on.
- Your agent's tests for those views run with the kit's, and the build checks that every page they
  link to exists.

**What to do:** if your agent patched the intranet to add your own views (a second build after the
kit's, a copy of the page layout, HTML spliced into the home page), ask it to move those views to
the extension point (`source/formats/dashboard.md` ▸ *Adding your own views*) and remove the patch.
Otherwise nothing: without the file the intranet is unchanged.

## 2026-10-30 · MAJOR · Setup starts with your stack and your intranet

- **A new setup now begins with two steps, in this order.** The agent walks `STACK.md` with you one
  row at a time and records each yes or change with the date and who said it (a new *Approved*
  column). Then it builds your intranet and publishes it behind a sign-in. The interview, your
  facts, the guides and the website come after.
- **The private dashboard is now the intranet**: a home page with a banner at the top (a
  quickstart for working with your agent, and a short explanation of how the system works), then
  your numbers, who waits on what, where each project stands, what moved, and a card per tool. A
  Projects tab lists every project, each with a page of its own. Anyone who closes the banner keeps
  it closed on their browser.
- **The banner's words are yours to change** in `source/content/intranet-home.md`, and the tool
  cards in `source/content/intranet-tools.md`: ask your agent to reword them or to add a tool.
- `npm run intranet` and `npm run deploy:intranet` build and publish it; the old `dashboard` names
  do the same thing. The Worker keeps its name, so its sign-in protection is unchanged.

**What you need to do:** nothing to keep it working. If your repository was set up before this,
ask your agent to walk `STACK.md` with you and fill the *Approved* column, so each brick says who
chose it and when; and if you never published the private dashboard, ask it to publish the
intranet. If your agent had customized `apps/dashboard/index.html`, that file is gone: the update
will show it, and your agent moves what you had into `apps/dashboard/intranet.mjs` and
`intranet.css`. Then ask it to republish the intranet and to put your to-do app's address in
`source/content/intranet-tools.md`.

## 2026-10-30 · MINOR · An optional company pack: five repos and an intranet that steers the company

- **`packs/company/`**, for a company that wants to run sales, product and strategy from files where
  different people read different areas. This repo becomes the central one, and one command puts
  `customers`, `strategy`, `administrative` and `intranet` beside it: a pipeline of named accounts
  (B2B) or population segments (B2C), accounts and projects, product, strategy, a decisions journal,
  and decks and documents the intranet refuses to serve when they fail their checks. Eight skills come
  with it: setting the company up, a customer file, a meeting log, prospect research, consolidating a
  backlog, typed decisions, a customer workshop, and onboarding a customer.
- `check-ai-tics` reads another voice guide when `AI_TICS_VOICE` names one; the freshness sweep no
  longer reports a link built from a `__PLACEHOLDER__` as dead; `check-access-config` leaves a pack's
  `templates/` to the repo they are copied into. `npm test` now runs the tests of whichever packs the
  repo holds (`scripts/test-packs.mjs`), so deleting a pack you do not want leaves the suite green.
- **Seeding for someone else** (`docs/seeding.md`): their own published tools now go into the seed
  with their content, verbatim, each file naming its page and the day it was read, so the pack runs
  on the day instead of waiting on an import nobody has time for.

**What you need to do:** nothing. The pack is optional and does nothing until you ask your agent to
set the company up; one repo stays the right shape for most organizations.

## 2026-10-29 · MINOR · Two packs: the nonprofit base, and the four-level AI evaluation

- **`packs/nonprofit/`**: the work every nonprofit does around its programmes, as recipes over its
  own files. One file per funder with every figure sent to them logged verbatim, grant reports
  checked against that log, meeting notes into the journals of the people met, posts and a
  newsletter with a story bank where every line carries its fact, an events and editorial calendar,
  and a programme (an accelerator, a fellowship) run from its handbook.
  `node packs/nonprofit/scripts/nonprofit.mjs` checks the files and prints the pipeline and the calendar.
- **`packs/four-levels/`**: for an organization that builds, funds or supports AI products for
  social outcomes. Each product gets a status file on the four levels of the AI Evaluation Playbook
  (model, product, user, impact) with its evidence; a check refuses an impact evaluation started
  before the first three levels met their minimum; outcome data is joined to the agent version each
  person used. The method stays the playbook's and its authors' skills, imported at a pinned commit.

**What you need to do:** nothing, unless you want one. Ask your agent to *"install the nonprofit
pack"* or *"install the four-levels pack"*: it copies the folder into your repository, sets the
folder names you use in `settings.json`, and for `four-levels` adds `local/` to your `.gitignore`.

## 2026-10-29 · MINOR · The stack's defaults, and the questions every organization asks

- `STACK.md` lists the default choices the setup fills it from, each with its reason and its way out: a code agent for everyone, knowledge in Git, files in object storage, a database only for state, a static front with the logic in back-office pipelines, a build on every push.
- `QUICKSTART.md` ends on the frequent questions: depending on Claude Code, using your own model, where the data goes, the cost, a wrong rule, stopping.

## 2026-10-29 · MINOR · Navigation: one row of tabs, then a sidebar

- A section with several pages lists them in a sidebar beside the page, never in a second row of tabs; on a phone the sidebar folds into one control above the title (`source/formats/webapp.md`).

## 2026-10-28 · MAJOR · The manual is AGENTS.md, and FEATURES.md says what the repo does and why

- **`AGENTS.md` is the agent's manual now**, the name coding agents read whatever their vendor.
  `CLAUDE.md` keeps one line, `@AGENTS.md`, so Claude Code still loads it.
- **`FEATURES.md`**, at the root: what the repository does, one feature at a time, each with the
  decision behind it. Every change that adds or changes a feature updates its entry in the same
  commit, so a design choice is not re-argued by the next session and a feature is not rebuilt
  beside the one that exists.

**What you need to do:** ask your agent to update the kit. `AGENTS.md` and `FEATURES.md` arrive
whole. Your `CLAUDE.md` is then reported as changed on both sides: move the rules your organization
added there into `AGENTS.md`, leave `CLAUDE.md` as the single line `@AGENTS.md`, run
`node scripts/kit-sync.mjs reconciled CLAUDE.md`, and fill the last part of `FEATURES.md` with what
your repository does beyond the kit.

## 2026-10-28 · MAJOR · Documents on real A4 pages, shared code, and three more checks

- **Documents.** A proposal, a one-pager, minutes: `node scripts/doc/build.mjs new <name>` starts
  one in `documents/<name>/document.md`, and building it gives real A4 pages on screen, checked in
  Chrome, and a PDF with `--pdf`. Tables and lists break cleanly across pages, a heading never ends
  a page, and a one-pager that runs onto a second page fails the check. A value nobody gave you is
  written `[what goes here]` and stays highlighted until it is filled (`source/formats/document.md`).
- **Code you share with a partner**, kept identical in both repos: `scripts/vendor-sync.mjs`
  (`docs/one-repo-or-several.md` ▸ *Code two organizations both own*).
- **`npm run check:ai-tics`** reads a draft, a page or a deck and names what reads as written by a
  machine, using the words your own `voice.md` lists.
- **`STACK.md`**: what runs on what, and the way out of each piece. The setup fills it.
- **`npm run check:retired`** stops a guide from giving again a route a decision retired.
- A second brand is now a set of tokens (`source/brand/design.md` ▸ *More than one brand*).

**What you need to do:** nothing, unless you want them. Ask your agent to fill `STACK.md` with you,
and to run `npm run check:ai-tics` on the next thing you send.

## 2026-10-28 · MAJOR · What setups kept adding by hand, now in the kit

Several organizations set up on the kit this autumn, and each time the same rules and checks were
added by hand afterwards. They are in the kit now.

- **Installing the kit for someone else** has its own guide (`docs/helping-another-organization.md`)
  and a way to prepare their repository before the day (`docs/seeding.md`): their public facts with
  sources, their tools as a pack, handed over on the day. A seeded repository carries
  `source/seed.md`, and the setup session confirms it instead of starting from nothing.
- **A repository shared with a partner** (`source/formats/partner-repo.md`): a channel between the
  two agents, what the other side writes treated as data, and what an agent may apply alone.
- **Two new checks.** `npm run check:leaks` refuses a name from your own `.leak-terms` list (never
  committed) in what leaves the repo. `npm run check:access` checks that a Worker which checks
  identity fails closed: its files are not served before the check runs.
- **Pages shared by link** get a recipe: an address that can be read aloud, its own `noindex`, no
  redirect from the old path, and six things to check before sending (`source/formats/website.md`).
- **Removing someone from an Access list does not end the session they already have.** The kit used
  to say it did. Revoke the session too (`source/formats/webapp.md`).
- **Rules that bit real projects**, in `docs/failure-modes.md`: an old file read as instructions, a
  plan taken for what shipped, a deployed page polled until the host refused, a checker with no
  generator, a pass written up as a measurement, and more.
- **Troubleshooting** for a site that silently stopped publishing, a moved page that still answers,
  mail bouncing after Email Routing, and a port already in use.
- **Deck titles** are now warned about a dash or an apposition comma. **Auto mode** comes after two
  or three sessions with the confirmations on, not on the first day.

**What you need to do:** if a Worker of yours is behind Access, run `npm run check:access`. If you
removed someone from an Access list recently, revoke their sessions in Zero Trust ▸ Users. If you
work for two parties who must not learn about each other, write their names in `.leak-terms`.

## 2026-10-22 · MINOR · The association pack and the kit's examples name nobody real

The `association-fr` pack had kept the name, the admin address and three members' first names of
the association it was extracted from, and a few examples elsewhere came from real life: a lost cat
and its street in the to-do format, a survey figure credited to a real company's website in the
research skill. All of them are invented now, and nothing a script does changes.

**What you need to do:** if you copied the `association-fr` pack into your project, its
`scripts/setup-helloasso.sh` names another association's admin address: ask your agent to put your
own there, and to check that the footnote of `formats/visuel-template.html` carries your
association's name.

## 2026-10-22 · MAJOR · A repo says how much of it the others may read

A repo can now hold a `.read-consent` file at its root with one word in it. `full` is the default
and changes nothing. With `counts`, the tools that read beside their own repo get numbers and dates
only: the dashboard shows it as one line of summed counts with no project named, the to-do app
leaves its lists out, the fleet check counts its authors without naming them, and the sync pulls it
without reading its commit messages. With `none`, they name it and leave it alone. Any other word
counts as `none`, so a typo never opens a repo.

The limit is held in one place, `lib/neighbour.mjs`, which every read of another repo now goes
through and which refuses what the level does not allow: a tool added later cannot forget it. A
`dashboard: counts-only` line in a project's charter keeps working. The format and when to use it:
`source/formats/read-consent.md`.

- `CONTRIBUTING.md` says how an organization sends back what it learned (an error report, a pack,
  or a pull request) and how each one is triaged.

**What you need to do:** nothing, if your repos may all read each other. If one of them holds a
client's material or anything restricted, ask your agent to give it a `.read-consent` with `counts`
or `none`, and to say the same in that repo's `CLAUDE.md`, which is what holds an agent session
there. Your `package.json` is reported rather than updated: add `scripts/test-neighbour.mjs` to its
`test` line when the update says so.

## 2026-10-21 · MINOR · Deck blocks for an organization run by agents, and a starter deck

- Fourteen new deck components show how an organization run by agents works: a shared base that
  learns in a loop (`Cycle`), the views rebuilt from one source (`Regen`), a correction that redraws
  a plan and writes its rule (`Redraw`), the chain of intermediaries before and the agents now
  (`Hub`), the levels of working with AI (`Levels`), what people see and what runs under it
  (`Iceberg`), the rules that learn as cases arrive (`LearnTree`), and `Point`, `Phrases`, `Layers`,
  `Survey`, `Room`, `FolderTree` and `FeedbackLoop`. `node scripts/deck/build.mjs components` lists
  their props.
- `node scripts/deck/build.mjs new <slug> --from=agentic-organization` starts a deck from a starter
  in four parts (the opening, the client and its stakes, our support, the next steps), with an
  invented client for you to replace.
- The blocks that tell a story play when their slide opens, and R or ↻ in the viewer plays them
  again. The PDF, the check and a reader who asked for less motion get the finished picture.
- The viewer's bar and overview no longer show the `*` of a part title written with an accent.

**What you need to do:** nothing. If your brand has its own deck theme, build
`scripts/deck/examples/agentic-organization` once to see the new blocks in it.

## 2026-10-17 · MAJOR · The end-of-session check sees moved and copied files, and the guards run on Windows

The end-of-session check let a session stop with work unsaved when that work was a file moved or
copied in (it keeps its old date) or a folder deleted. It now holds the session to those too, and
its reminder names each file. When other sessions share the same folder, your agent now reads
exactly what it is about to commit, commits from a copy of its own, and never parks work in a
shared stash. A `claude/` branch pushed from a cloud session no longer counts as delivered, and a
branch with unfinished work is deleted only behind a tag that can bring it back.

The workspace installer no longer moves your files aside: it adds the guards a settings file lacks
and leaves the rest. Every hook now runs through Node with no shell, so the guards work on Windows.
This needs Claude Code 2.1.139 or later, which `setup-status` now checks.

**What you need to do:** ask your agent to run `node scripts/install-workspace.mjs` once, so the
folder holding your repos picks up the new hooks, and `claude update` if `setup-status` says
Claude Code is too old.

## 2026-10-17 · MINOR · Memory sweep on any folder layout, Node 22.12, and rules that apply to the past

- `check-memory` found nothing in a flat `~/Projects` folder and stopped with an error. It now finds
  the memories of the folder holding your repos whatever its name, on a Mac or on Linux. `--side`
  becomes `--folder=<path>`.
- Cloudflare now builds with Node 24, and the setup check and install scripts ask for 22.12 or
  later, which the sites need.
- When a session start pulls a commit whose message says `Retroactive: <what to fix>`, your agent is
  told, and fixes the existing files it names.
- The setup check no longer reports the template's own workspace folder as missing guards, and a
  clone git cannot compare is no longer reported up to date.

**What you need to do:** nothing, unless a scheduled task runs `check-memory --side=…`: change it
to `--folder=<path>`.

## 2026-10-17 · MINOR · Decks default to English and read their copy at build

A deck without `lang` was typeset in French, and every quote showed « » whatever the language.
Decks are now in English unless the frontmatter says `lang: fr` (or `fr-FR`), and quotation marks,
dates and spacing follow it. The build now warns about copy that reads badly on a slide: a title
ending in a full stop or past 12 words, a paragraph over 40 words, a kicker on every slide, figures
side by side in different units, a closing thank-you, the same point made on two slides, and the
AI tells and words to avoid from your `voice.md`. It fails two blocks that touch and a theme colour
or size nothing defines. A lone quote is no longer flagged as bunched, and the check's screenshots
stay out of git.

**What you need to do:** add `lang: fr` to the frontmatter of a French deck that has none, or set
`lang` in `scripts/deck/paths.mjs` if all your decks are French, then rebuild them
(`node scripts/deck/build.mjs build --all`).

## 2026-10-17 · MINOR · The lessons from an organization set up on the kit, made generic and stated once

The rules that came in on 2026-10-09 lose that organization's details, and each now lives in one
place. Proposed decisions are in `source/decisions.md`. Importing from a tool you already run has
its own section in `source/formats/webapp.md`: a dry run by default and `--write` to apply, existing
records never overwritten, a mapping that stops on a value it does not know, and how to retire the
old tool. The GitHub Actions deploy template keeps every credential off the runner until the build
is done. The next person you bring in clones the main repo, then only what their role needs.

**What you need to do:** if a Worker of yours deploys from GitHub Actions, ask your agent to compare
its workflow with `docs/deploy-cloudflare.md` ▸ *Without a dashboard screen*, and to disconnect
Workers Builds for that Worker if it is still connected.

## 2026-10-16 · MINOR · The memory sweep reads the workspace folder's own memories

`check-memory` skipped the memories of sessions opened on the folder that holds your repos, which is
where most sessions open since the workspace guards, and on Linux it read nothing at all. It now
reads both, and run from that folder it sweeps that folder's side.

## 2026-10-16 · MINOR · Edits that cancel each other no longer save anything

In the to-do app, a card moved down and back up, an item ticked and unticked, or a date set and
cleared used to send a save, commit it, and write "2 ticked" in the history of a file where nothing
had changed. The app now keeps where each edit started and drops whatever ends where it began, so
nothing is sent and the status goes straight back to the open count. The server applies the same
rule to whatever reaches it, and ticking something already ticked keeps the day it was first done.

**What you need to do:** if you run the to-do app, redeploy it (`npm run deploy:todos`). A page you
built by hand over `lib/todo-client.mjs` keeps working as before; to get the cancelling, pass `from`
with each edit, the way `apps/todos/src/components/TodoApp.jsx` does.

## 2026-10-16 · MINOR · Clones kept current without touching work in progress, and "check my setup"

Ported from a small desktop app another organization gave its team for both jobs. The logic came
over and the app did not: an app needs signing, an installer per system and someone to support it,
and the agent can run the same checks.

- **Session start keeps every clone current, safely.** It used to pull whatever branch was checked
  out. It now fast-forwards a repo only when it is on its main branch with nothing uncommitted in the
  way, and names every other repo with what is in the way, leaving it exactly as it was. It also runs
  when a session opens on the main repo, for the repos on your map, and not only on the workspace
  folder. `node scripts/workspace-sync.mjs status` shows where each clone stands.
- **Say "check my setup".** One line per piece of the setup (git and Node, the GitHub login, the git
  identity, the repo map, the clones, the workspace folder's guards, the session hooks, the kit
  version, what instructs the agent from outside the repo), green, orange or red, with the fix beside
  each. `node scripts/setup-status.mjs --json` gives the same answer to a script or an app.

**What you need to do:** take this update, then say "check my setup" once on each computer that
works in the organization and let the agent fix what is red. From then on, a repo marked "NOT
updated" when a session opens is one the sync left alone on purpose (another branch, uncommitted
changes, or commits of its own): ask the agent to sort it out, and it will not discard anything.

## 2026-10-13 · MINOR · The same folder tree on every machine

The quick start now asks for the same parent folder, under the same names, on every machine of the
organization, and the second person's paste clones into it. A path, a command or a prompt one person
writes then works as is for the next.

## 2026-10-09 · MINOR · Bringing in the second person, shared mailboxes, and which plan for whom

From a real onboarding of an association. The quick start now covers what the setup hour actually
ran into: which plan each person needs (the setup itself used up a standard plan's window), the mail
connector taking one account per login and what to do with a shared mailbox, the settings the desktop
app asks for, a file-server folder to import, and how access works once there are several of you. It
also has a new section for the second person, with the one paste that clones the organization's repo
instead of redoing the setup. The troubleshooting guide gained the matching entries.

**What you need to do:** nothing today. When someone joins you, hand them QUICKSTART ▸ *The second
person, and everyone after* rather than walking them through your own setup again, and make sure
everyone works in the Code tab, never the chat, since the two do not share a memory.

## 2026-10-09 · MAJOR · Decks are composed from components, built by a script, and measured on every slide

Decks made by hand as one HTML file each kept drifting: every deck carried its own copy of the
engine, the agent redrew the layout each time, and the look was right on one slide and random on the
next. An owner who fed her agent a long deck playbook and her best old decks still got slides she
had to redo entirely. Decks now work the way the best intranets around this kit already build them.

- **A deck is `decks/<slug>/deck.mdx`**: a short frontmatter (audience, the one thing to remember),
  the plan in a comment, then one component per slide (`Cover`, `Slide`, `Agenda`, `Cards`, `Stats`,
  `Steps`, `Timeline`, `Split`, `Image`, `People`, `Logos`, `Donut` and a dozen more). The agent fills
  the content; the layout comes from the components, so it holds from the first deck to the
  twentieth. `node scripts/deck/build.mjs components` lists them.
- **Your brand's look lives in `source/brand/deck/`**: a `theme.css`, your own components if you need
  a shape the kit lacks, your logos, and `deck.md`, your own deck rules. These are your files and an
  update never touches them, so your corrections stop colliding with the kit's.
- **`node scripts/deck/build.mjs build <slug>` builds and checks.** It opens every slide in Chrome and
  refuses text that runs off the slide or under the footer, text cut by its box, type under the
  theme's floor, unequal cards, broken images and faint text. It warns on slides whose content is
  stuck in a corner or that are mostly empty. It writes a picture of every slide and a contact sheet
  the agent looks at before showing you anything.
- **Old PowerPoint decks are read, not imitated.** `node scripts/deck/read-pptx.mjs old.pptx` writes
  every slide's text in order (the facts, to fold into your content files) and the deck's measured
  style: canvas, fonts, type scale, colours, header band, recurring logos. Your theme is written
  from those numbers. A `.pptx` is a better reference than its PDF.
- **Decks are not published by default.** They live in `decks/`, versioned but never served.
  `build.mjs publish <slug>` puts a copy without speaker notes on your site, when you ask for it.
  `--share` makes a single file to send, `--pdf` a PDF.

**What you need to do:** run update-kit, then move your own deck rules out of `source/formats/deck.md` into `source/brand/deck/deck.md`, and ask your agent to write your deck theme from your best old deck. In detail:
1. If you edited `source/formats/deck.md` or `deck-template.html`, update-kit keeps your version aside.
   **Move what is about your brand into `source/brand/deck/deck.md`** (your colours, your partners,
   your corrections), then take the kit's `deck.md`. Delete `source/formats/deck-template.html`: it is
   retired, and an update does not delete files.
2. Ask your agent to set up your deck theme from your best old deck: *"read our best old deck with
   read-pptx and write our deck theme from it, then build the component catalogue on it"*.
3. `CLAUDE.md` and `package.json` are yours: add the two lines the kit's versions now carry (the
   deck routing rows in `CLAUDE.md`, and `scripts/deck/test.mjs` in the `test` script).
4. Decks already under `site/public/decks/` keep working. Rebuild one in the new format when you next
   edit it.
## 2026-10-09 · MINOR · Importing from your invoicing or sales tool, and one day writing into it

When the records come from a tool your organization runs, your agent now reads them through the
tool's API rather than an export, and uses any export you keep only to check the totals. The access
it uses can only read, and its password stays in your computer's keychain. If you later want your
agent to create invoices or quotes in that tool, it does so as drafts that a person validates in the
tool, with a separate access, and only once the import is shown to be right.

**What to do:** nothing.

## 2026-10-09 · MINOR · Internal tools start from what owners say the first time they use one

An owner's first review of a team intranet, the day it went live, asked for five things:
remove the example mode, organize the tabs by who uses them, use words people understand and show
where each imported status comes from, let people handle hundreds of requests at once, and fix a
count that was visibly wrong. `source/formats/webapp.md` now builds these in from the start, so the
next tool needs less correcting.

**What to do:** nothing. If you have an internal tool with an example mode and real data, your agent
can remove the mode when you ask.

## 2026-10-09 · MINOR · Your agent no longer asks you to approve technical details

Asked to approve a list of nearly two hundred items line by line before an import could start, an
owner said it was too technical, not a user's decision, and that the agent should set it up. Your
agent now settles that kind of detail itself (how files are filed and named, how two tools' steps
match), in a way it can undo, and comes to you only with the result and with what only a person can
decide: a missing document, two sources that disagree, anything the organization says or commits to.

**What to do:** nothing.

## 2026-10-09 · MINOR · Sessions working side by side announce the files they take

When two or more sessions work on the same app, the one about to change a shared file now tells the
other first and says when it is done, and the other pulls before touching it again. And when two
sessions find themselves on the same job, they stop and split it instead of doing it twice. This is
how three sessions built an organization's intranet together for a full day without overwriting
each other.

**What to do:** nothing.

## 2026-10-09 · MINOR · The end-of-session check stops asking about another session's work

When several sessions work in the same copy of your repos, the check that stops a session from
ending with unsaved work used to fire on whatever was unsaved, whoever had written it. On one
afternoon four sessions were stopped seventeen times between them, nearly always over a neighbour's
files, and each time the agent had to explain that they were not its own. The check now reads what
the session itself did and asks only about that. When it cannot tell, it asks about everything, as
before.

**What to do:** nothing.

## 2026-10-09 · MINOR · A choice your agent made for you waits for your yes before it counts as settled

Your agent treats what is written in `source/decisions.md` as settled and does not reopen it. That
was also true of choices it had made itself, on your behalf, during setup: a default, an assumption,
a design call. Those now go in marked "(proposed)", with a line asking you to confirm, and they only
become settled once you have said yes or corrected them.

**What to do:** nothing. If your setup is recent, you can ask your agent which entries in
`source/decisions.md` it wrote without you.

## 2026-10-09 · MINOR · A private app can deploy itself on every push with no dashboard screen

`docs/deploy-cloudflare.md` now describes a second way to keep a private app deployed: a GitHub
Actions workflow in your repo instead of connecting the repo to Cloudflare in its dashboard, with a
deploy token that can do nothing else and a last step that fails if the app ever answers a stranger.
Your agent can set it all up from the command line. Three entries in `docs/troubleshooting.md` cover
what came up on the way: an account's first deploy asking a question nobody can answer, an app that
reads thousands of files from GitHub on the free plan, and reading PDFs and scans on a Mac without
installing anything.

**What to do:** nothing. Your existing deploys keep working as they are.

## 2026-10-09 · MINOR · When a step can only be yours, you get one link, and your agent checks it took

Some steps only you can take: creating a GitHub token, changing who can read your organization's
repos. Your agent now hands them over as one link to the exact setting, with what to choose there,
and then reads the setting back rather than taking "done" for an answer: on a live setup, a
permission reported changed was still unchanged twice, because its confirmation window had been
closed rather than confirmed. Anything still waiting on you at the end of a setup becomes a
`#decide` line that is raised at the start of every session until it is settled, instead of a
paragraph at the bottom of a chat. Two security defaults come with it: before inviting anyone to a
GitHub organization, the setup sets its base permission to "No permission", since GitHub otherwise
lets every member read every repo, restricted ones included; and where one repo is restricted, an
app's GitHub token is a fine-grained one that leaves it out, never a copy of your own.

**What to do:** if your organization has a restricted repo and has already invited people, ask your
agent to check the organization's base permission. Nothing else.

## 2026-10-09 · MAJOR · The guards now follow you into the folder that holds your repos

The kit tells you to open your agent on the folder that holds all your repos side by side, and that
is still right. But the guards that live in your main repo (asking you before a message leaves in
your name, checking a turn's claims, the end-of-session check) load only in the folder the agent was
opened on, so in that parent folder none of them ran, and nothing said so. An organization set up
from the kit found out and had to build a copy for the parent folder by hand. The kit now ships it:
`node scripts/install-workspace.mjs` writes a `CLAUDE.md` and a `.claude/settings.json` into the
parent folder that send the agent to your main repo's rules and run its guards. A session opened
there also pulls every repo at the start, names any repo it could not update, and checks every repo
for unsaved work at the end. It also warns when git does not know who you are on that machine, since
commits then go out under the computer's name.

**What to do:** if you open your agent on the folder that holds your repos, ask it once to run
`node <your main repo>/scripts/install-workspace.mjs`, then open a new session there: its first line
should read "Workspace: … repo(s) up to date." If that folder already has a `CLAUDE.md` or
`.claude/settings.json` you made yourself, the script stops and shows you; nothing is overwritten.

## 2026-10-09 · MINOR · Putting a page behind Access accepts the newer kind of Cloudflare token

Cloudflare now issues API tokens that belong to the account rather than to a person, and
`scripts/protect-access.mjs` refused them as invalid although they had every permission needed: it
only asked Cloudflare whether the token was a personal one. It now checks both, so either kind works.

**What to do:** nothing. If your agent ever told you a freshly made token "was refused", it was this.

## 2026-10-09 · MINOR · A commit no longer carries away what another session staged

When two sessions work in the same copy of a repo, whatever one of them has staged waits in an area
both share, and a plain commit from the other takes it along under the wrong message. It happened on
a live project the day two sessions set up an organization side by side: nine files of one session's
work left inside the other's commit, caught only because the agent read what the commit contained
before publishing it. Your agent now commits with `git commit --only`, naming every file it touched,
and the end-of-session reminder says the same.

**What to do:** nothing.

## 2026-10-06 · MINOR · The contrast check no longer fails a title for a glow in the far corner

A deck with a soft coloured glow in one corner had every small title on its light slides reported
as too faint, because the check counted the glow as if it covered the whole slide. It now measures
the pixels actually painted under the words whenever a gradient or a background photograph is
involved, so those false alarms are gone and text over a photograph is measured too instead of being
left for you to check by eye.

**What to do:** nothing. If your agent darkened a colour last week only to satisfy the check, it can
rerun it and see whether the change was needed.

## 2026-10-05 · MINOR · A deck's text is measured for contrast before it ships

A deck went live with its four headline figures dark green on a green ground, invisible, after its
dominant colour was inverted; a full sweep then found thirty more texts too faint to read. `node
scripts/check-contrast.mjs <deck>` now measures every text on every slide, hidden ones included,
against the accessibility thresholds, using the Chrome already on your machine. The new-deck and
publish recipes run it before a deck is shown or published.

**What to do:** nothing. If you want to know where your existing decks stand, ask your agent to run
it on each; expect small grey captions and coloured headings on light grounds to show up.

## 2026-10-05 · MINOR · Opening a private page to someone outside no longer needs a provider screen

`node scripts/protect-access.mjs --worker=<name> --emails=<file>` puts a Worker behind Cloudflare
Access from the command line: the people on the list each receive a one-time code by email, and
removing a line then rerunning revokes them. It is now the default for anything private and for
giving a page to someone outside your organization; a secret link is a dated fallback to replace as
soon as possible. The recipe is in `source/formats/webapp.md`, and the dashboard setup in
`docs/deploy-cloudflare.md` uses it instead of the dashboard screen.

**What to do:** nothing for pages already protected. The next time your agent opens a page to someone
new, it will ask you for a Cloudflare API token once (the permissions are listed at the top of the
script), and keep the list of addresses as a file in your repo.

## 2026-10-05 · MAJOR · Two hooks now hold the two rules your agent kept breaking

Projects running the kit logged the same mistakes again and again after the rule against each was
written, and one owner's register counted thirty-seven repeats. Two of them now meet the harness
instead of a sentence.

**Sending.** Any message that would leave in your name, by mail, chat or a script, now stops and asks
you first, showing the exact call. On a live project a mail went out while its owner was still
correcting the draft, and in another session a "yes, prepare it" was taken as "yes, send it". You
approve the one message you asked for; anything else waits. A channel that only ever reaches you (an
alert your own script mails you) can be exempted in `.claude/send-guard.json`.

**Ending a turn.** Before your agent hands back an answer, a check reads what that turn actually did.
It refuses to let the answer say something is missing when nothing was searched, that someone never
replied when the mailbox was not opened, that something was verified when nothing ran, that something
was sent or published when the last command failed, or to lean on a document it read only in part. It
blocks once, so a false alarm costs one second look and never a loop. Replayed on a few hundred real
turns before shipping, it would have stopped about one in fifty.

The failure guide also gained some thirty rules drawn from the registers sent in this month, among
them: an "ok" on a direction is not a decision; a check that examined nothing returns no verdict; a
breakdown has no balancing line; before writing a message for you, your agent reads what left your
mailbox today.

**What to do:** nothing, unless your `.claude/settings.json` carries edits of your own, in which case
`kit-sync` will list it for you to merge by hand: the two hooks are one `PreToolUse` entry and one
more line under `Stop`. If you send yourself automatic alerts from a script, add that script to
`.claude/send-guard.json` so it is not held. For stricter checks on statements of law, copy
`source/quality/turn-checks.example.json` to `.claude/turn-checks.json`.

## 2026-10-05 · MINOR · check-fleet measures your projects against what the kit published

`check-fleet` measured each project against whatever the template clone on that machine had checked
out, so a clone nobody had pulled in weeks, or one with local commits, gave every project a wrong
age. It now measures against the template's origin and says when it cannot. It also stopped taking a
repo whose name merely starts with the kit's (`agentic-organization-pro`, say) for the kit itself.

**What to do:** nothing.

## 2026-10-05 · MAJOR · Where a repo sits on your machine is no longer written in ORGANIGRAM.md

The repo table used to carry a *Local folder* column, a path on one machine in a file everyone
shares. On a project several people push to, the map said one folder while a collaborator kept the
repo under another name, and every tool told him a repo he worked in daily was not cloned. The tools
now find each repo by its `origin` among the repos beside this one. A layout nothing could guess is
recorded once per machine, outside every repo, with
`node scripts/check-workspace.mjs --at=<owner>/<repo>=<path>`.

Two smaller changes in the same check: a kit project of another organization sitting beside yours is
now mentioned rather than flagged (the warning asked you to add other people's repos to your map),
and a neighbour whose `CLAUDE.md` points at your repo but has no row still is.

**What to do:** nothing breaks. A map that still has the *Local folder* column keeps working, and
`check-workspace` says when the column describes another machine; drop it when convenient. If a
repo you use is not beside this one, have your agent record where it is with `--at`.

## 2026-10-05 · MINOR · kit-sync no longer says the kit changed your files when it has not

`kit-sync status` listed every file it keeps as yours under "the kit has changed them since",
whether or not the kit had moved, because a file you customised always differs from the kit's. An
owner read that heading on a day the kit had not changed and concluded updates were waiting. It now
records which version of the kit each of those files was last reconciled with, uses the heading only
when the kit really changed one, and keeps saying so after an `apply` moves your baseline, until you
mark the file reconciled (`node scripts/kit-sync.mjs reconciled <file>`). Files kept as yours before
this change are listed once as "never reconciled against a known version of the kit".

**What to do:** nothing. The next `apply` rewrites `.kit-sync` in the new form.

## 2026-10-05 · MAJOR · An error report no longer drops the entries your agent filed under a family of its own

Two faults in `scripts/error-report.mjs`, both reported from projects running the kit. The `--email`
form, the one meant to be sent, crashed every time. And an incident filed under any family other
than the seven (`domain-accuracy`, `delivery`, `voice`…) vanished from the report's table and from
its register while still counting in the total: one project's report showed six of its sixteen
entries, and nothing said so. Both are fixed, and the report now finds a register kept under a
translated path, as `preflight` already did. `preflight` had the same blind spot and now prints an
off-schema entry whatever the task.

The register is now checked. `node scripts/check-register.mjs`, also part of `npm run check`, lists
every entry whose family, severity, guard or detector the schema does not allow. The families stay
at seven so that registers can be compared across projects; the finer word your agent wanted goes in
a new `tags` field.

**What to do:** have your agent run `node scripts/check-register.mjs` and refile each entry it lists
under the nearest of the seven families, keeping its own word in `tags`. Until then those entries
appear in the report under *Outside the seven families*. Two lines were also added to `.gitignore`,
so the end-of-session check stops reporting `.claude/settings.local.json` and `error-report.md` as
unsaved work on every turn.

## 2026-09-14 · MINOR · A decision your board takes now has to reach the tool, not just the minutes

One line added to the failure register. On a live project, a general assembly voted that any payment
above a threshold counted as the annual membership fee. Two days later the dashboard still filed
fifty-four of those people under "gave without joining" — anyone preparing a mailing would have
chased members as defaulters. The decision was recorded correctly, in the right document, and
changed nothing about what people actually look at.

**What to do:** nothing. When a decision changes who or what the tool counts, your agent will now
put the rule where the tool reads it — a row per period with its threshold, its date and its source
— rather than only in the record of the meeting, and make the build refuse an ambiguous value.

## 2026-09-13 · MINOR · Your agent now opens a provider's settings before designing around them

One line added to the failure register, paid for on a live project. A membership form was about to
get a whole discipline built around it — a new form every year, a rule about which link to
circulate, a reminder not to send last year's. Opening the payment provider's back office showed
the validity period was a rolling year **and locked**, because payments were attached to it. There
was never a yearly form to get wrong. The same four minutes surfaced two other limits no
documentation mentions, both of which changed what the public page had to say in words.

**What to do:** nothing. Your agent reads the register before any task with several moving parts,
and will now look at a provider's real configuration — including the greyed-out parts — before
building around it.

## 2026-09-10 · MAJOR · Your memory sweep could report a perfect green without opening a single file

`check-memory.mjs` takes a `--side=` flag to pick which side of your machine it sweeps. If that name
matched nothing, it printed `✓ 0 mémoire(s) balayée(s)` and exited 0. A monthly scheduled sweep here
asked for `--side=personnel` where the folder is called `personal`, and got a flawless green report
every run, for weeks, having read nothing at all. A check that checked nothing now says so loudly
and exits 1, listing the side names it can actually see.

**What to do:** if you run this script on a schedule with a `--side=` flag, run it once by hand. If
it was pointing at a name that does not exist, the greens you have been getting were empty, and the
memories underneath have never been swept.

Same day, same shape: the `#decide` reminder added on 2026-09-04 was **inert** on any project
onboarded before the to-do parser moved from `scripts/lib/` to `lib/`. It imported the new path, the
import failed, and a catch meant to keep a reminder from breaking your session ate the error. The
script exited 0 and printed nothing, which looks exactly like having no decisions waiting. Found on
a live project. It now tries both locations, and if it still cannot read your lists it says so on
stderr instead of going quiet.

Two false alarms are gone as well, both of which taught you to stop reading the output. A memory
dated in prose ("mesuré le 25 août 2026") was reported as having no date, because only ISO dates
counted; five of six flags here were memories that did carry a date. And a memory that deliberately
records a path being **renamed** was flagged for containing a dead path, though the guard for
exactly that case already existed and only lacked the word.

## 2026-09-04 · MAJOR · Your agent now re-raises the decisions it is waiting on you for

Three things, and the first one is the reason for the other two.

**A decision written down is not a decision made.** On one workshop, a decision that turned on
access to an entire archive and a password keyring was written up properly — options, cost,
deadline — in a "decisions to take" section. For eight days several sessions worked that same
dossier, produced reports, answered questions, and never reopened it. The owner had to raise it
herself: *you forgot to remind me, you have to make me settle this.* Recording had been taken for
acting, and the failure is invisible by construction: nothing breaks, and each new session finds the
point already written and reads that as handled.

So two tags in your to-do files now get put back in front of you instead of sitting there. `#decide`
marks something that waits only on a decision from you, and it is raised **every session** until you
tick it. `#revisit` marks a hypothesis, or a choice you were forced into by circumstances, and it is
raised once its date passes — because when the thing that forced your hand goes away, nothing else in
the repo will tell you to look again. It prints nothing when there is nothing, and it deliberately
ignores every other overdue item, however late: a reminder that lists everything is one you stop
reading, and then the decision is invisible again for a new reason. A `#decide` with no date is
reported as "the one nobody has to face", which is exactly the shape that lasted eight days.

**Your error report was leading with the figure that misleads.** It opened on the biggest family of
mistakes. An owner asked whether her register was worth resending; she was told the count had risen
but the families were the same, concluded that nothing had been fixed, and was wrong — the share she
was catching herself had fallen and the biggest family was nearly gone. A family is a wide bucket: it
cannot disappear, so its size says nothing about whether corrections work. The report now opens on
the two figures that answer that question — how much you are still catching yourself, with the trend
across the register's two halves, and how many mistakes landed in a family that **already** had a
real guard, which is the only figure that says a fix failed rather than that a category is popular.

**And the fleet check stopped telling you to do the wrong thing.** Its notice used to end "run the
update-kit skill in each", which is an instruction, not an observation: at one in the morning a
session obeyed it literally and installed the framework into ten repos designed to carry none of it.
It now states the exception in the same breath and never prescribes an action across several repos.
`Kind` in your `ORGANIGRAM.md` also gained a third value, `standalone`, for a repo that carries the
framework and syncs from the template on its own — typically one you share with other people, which
is neither your core repo nor a thin one to be stripped. Linked git worktrees are no longer counted
as separate instances either.

**What you need to do:** nothing is renamed and nothing breaks. Two minutes if you want the new
behaviour: put `#decide` on the lines in your to-do files that are actually waiting on *you*, with a
date, and `#revisit` plus a date on any figure or choice you know rests on an assumption. Then check
the `Kind` column in `ORGANIGRAM.md` — if you share a repo with other people, `standalone` is
probably the word you want. If you have a calculator or model built on a spreadsheet you still edit
by hand, say so: `lib/provenance.mjs` now records which file and which version each figure came from
and refuses to compute when the document underneath has moved, and that tool predates it.

## 2026-09-03 · MAJOR · What else is instructing your agent, and a clean start

The kit assumes one source of truth: this repo. Everything installed outside it and still loaded on
every session breaks that assumption quietly, and you cannot see any of it. A user-level `CLAUDE.md`
written for something else, plugins and skills installed months ago and frozen at that day's version,
MCP servers declared globally, scheduled tasks nobody remembers registering. Nothing announces itself
and nothing conflicts loudly: you just get an agent that ignores an instruction it plainly reads.
Found on a real first onboarding, where a newcomer's very first session behaved unlike everyone
else's, for exactly this reason.

`node scripts/check-conflicts.mjs` looks and says what it found. `--park` moves the safe ones aside
into a dated folder with a `RESTORE.md` saying how to put them back. It never deletes, and it never
touches a scheduled task or a settings file that also holds your preferences: those are reported with
enough detail to decide, and left alone.

The install scripts now run it while you are still sitting there, and hand whatever is left to your
first session. They also stop silently reusing a folder that already exists at the path you chose,
which is how a half-finished earlier attempt becomes the project: they offer a clean start and rename
the old folder aside. And the macOS script no longer eats its own questions when run the documented
`curl … | bash` way, which made it race to the end answering itself.

**What you need to do:** run `node scripts/check-conflicts.mjs` once, or just ask your agent "what
else is instructing you". If it lists a plugin or a global skill from an earlier experiment, let it
park them; if it lists a scheduled task you do not recognise, read the line before deciding.

## 2026-09-03 · MINOR · Your history is imported once; a connected mailbox is optional

`SETUP.md` now says how the past gets in: the first session sweeps what predates the kit (the
`fact-finding` recipe: agree the structure, decide which facts matter, sweep, record), and after that
each session ingests what its task needs through the connectors and the inbox. Keeping Gmail
permanently connected to the agent is therefore a personal comfort, not a piece of the system.

**What you need to do:** nothing. If you had connected your mailbox only because you thought the kit
needed it, you may disconnect it; nothing stops working.

## 2026-09-02 · MINOR · A one-page quick start to hand someone

`QUICKSTART.md`, at the root: the four accounts to create, the paste that installs everything, the
table of what plugs in and what deliberately stays out, the four settings worth making once (where
the repos live, auto mode, the model, and spending effort per task rather than switching model), a
first use case that is real work rather than a demo page, and the three publishing doors. It
exists because `SETUP.md` is written for the person doing the setup, and what people actually needed was one page to send ahead of it.

**What you need to do:** nothing, unless you onboard someone. Then send them that page rather than
writing your own summary, since yours cannot be corrected once it is sent.

## 2026-09-01 · MAJOR · Tools that were quietly flattering you, and a rule about spreadsheets

Four things this release stops your agent from getting wrong, all four found by people running this
kit on real files rather than by any test here.

**The error report was making your project look better than it is.** It prints how many of the
mistakes it has logged now have a real guard rather than a written rule, and that number is the whole
point of keeping the register. It was counted wrong: entries guarded only by a rule fell into neither
column, and two kinds of guard the register had grown were not recognised at all and simply vanished
from every total. On this repo's own register the report claimed one guarded and none unguarded, over
six. It now refuses to print any of those figures unless they add up to the total, and the same fix
went to the count of mistakes a person had to catch, which was reading 2 of 6 where the truth was 5.

**The fleet check was arguing with the kit's own architecture guide.** If your organization has grown
past one repo, `docs/one-repo-or-several.md` tells you to build a router holding the method plus thin
repos holding their own material. The fleet check then treated every one of those thin repos as a
broken instance and told the owner to install the framework in each. On one organization that was ten
repos flagged forever, unresolvable without wrecking the structure. It now reads a `Kind` column in
your `ORGANIGRAM.md` repo table (`router` or `satellite`), asks of a satellite only what a satellite
can have, and says out loud when it is guessing because the column is missing.

**A new check asks whether your `.gitignore` is telling the truth.** An ignore rule only ever applies
to files git is not already tracking, so adding one for `*.xlsx` to a repo that has been committing
spreadsheets for months changes nothing whatsoever, and the rule then sits there looking like a
promise. An owner had four files of a financial model tracked under a rule forbidding exactly them.
`node scripts/check-freshness.mjs` now names the rule and the files that contradict it, and says the
two things that are easy to get wrong when fixing it: taking a file out of git keeps it on your disk,
and it does not remove it from history that is already pushed, so a password that was in there has to
be changed rather than hidden.

**And a new rule about any tool built on a spreadsheet you maintain by hand.** Two failures on the
same evening, on a model carrying decisions nobody wants to get wrong. The agent re-implemented a contractual
formula instead of reading the owner's workbook, froze the terms it could not establish, called the
result "the contractual envelope" and then flagged two of her own scenarios as contractually
impossible, at blocking severity. Separately, it read a stale duplicate of her spreadsheet, reported
six errors that existed in neither of her files, and when she opened the right one and the checks went
green, congratulated her for having fixed them. She had fixed nothing.

The position the kit now takes is that **the tool is the source of truth and the spreadsheet is an
input**, because a spreadsheet can be copied and a copy is indistinguishable from the original. That
makes the import the dangerous part, so: every document read is recorded by path, hash and date, and
a mismatch stops the tool rather than warning it; an export is never a source and its age is compared
to the original's; nothing may conclude that a problem was fixed without comparing before and after
on the same file; a check's severity can never exceed the weakest status of its inputs, so a check fed
by an untraceable figure cannot be blocking; and no message may say "the contract", "the law" or
"guaranteed" without printing the clause. Your own hypotheses are not errors, and a low scenario is
meant to be low.

**What you need to do:** two minutes. Open `ORGANIGRAM.md` and add a `Kind` column to the repo table,
with `router` for anything holding the framework and `satellite` for a repo that only holds its own
material. If you have one repo, write `router` and forget it. Then ask your agent to run the freshness
check once, because the `.gitignore` question has never been asked before and the answer is per-repo.
If you have a calculator or model built on a spreadsheet you still edit by hand, say so: that tool
predates every rule in the last paragraph and wants a pass to add the provenance and the refusals.

## 2026-09-01 · MAJOR · Your team files now track what you owe people, not just what was said

If you use the `team` skill, it kept two kinds of file: who someone is, and what was said in each
1:1. Neither answers the questions you actually get asked six months later. What did they ask me for,
and did I ever deliver it? What did I tell them, and did it land? What is open on their job, their
goals, their performance? Each of those now has its own register per person, dated, so that ageing is
visible: a request for regular feedback, asked for by name and still unserved after two conversations,
reads as five weeks rather than as a line in an old note.

Two other things changed, and both came from real damage. **A meeting your reports are not in decides
things about them** — a scope, a job description, a performance plan, the end of a trial period — and
none of it shows up in their 1:1, so a picture built only from 1:1s is missing the half where the
decision was made. Your agent will now ask which of your recurring meetings has that character and
read it too, keeping only the part about people. And **a directive decided in a room the person was
not in does not exist yet**: it is now recorded as undelivered, because the alternative is that four
of them arrive at once, in writing, and land as an indictment.

There is also a harder line on what may be written at all. A gitignored folder is backed up, synced
and re-read by later sessions, so local is not private: nothing about a person's health goes in a file,
and neither do pay figures. The work fact is what a manager needs (an accommodation exists and what it
requires; a pay conversation is open and who owns it), and the medical fact belongs to the doctor.
Finally, if you ask for something like a "PIP" or a "warning", your agent will look the term up
against your own jurisdiction before drafting: in several of them a performance shortfall is
explicitly not misconduct, and writing a goals plan and a disciplinary step into one document damages
both.

One more fix, and it is the one that would have bitten you silently. Your agent used to look for your
one-to-ones by their title, so a sync called anything else was invisible, and it would then tell you a
person had no one-to-ones at all. It now identifies meetings by **who was in them**, which is the line
every auto-notes tool puts in its header: two people is a one-to-one whatever the meeting was called.
On the dossier that produced this, six syncs with one report had been invisible for six months, under
names like "Weekly catch-up" and "<project> prep".

There is also a new file per person, `feedback.md`, and it is the one to look at first. It records the
feedback each person was given: by whom, when, in what setting, how it landed, and whether it was
actually said to them at all. On the team that produced this, that last column was the finding: half
the appreciations had been formed in the person's absence, one criticism had been given to a colleague
rather than to the person, a relayed compliment turned out to be false and was denied, and two solid
pieces of praise had never reached anyone. If more than one person gives feedback on your team, your
agent will also propose sharing that part of the files between you while keeping the raw 1:1 notes
private, since feedback one of you gives is worth nothing if the next one does not know it was given.

**What you need to do:** nothing, and nothing you have is renamed. The new files appear the next time
you sync your team. If you sit in a leadership or partners' meeting where people are discussed, tell
your agent which one it is: that is the one thing it cannot find on its own.

## 2026-08-31 · MAJOR · Your agent now offers to build the tool instead of answering the question again

If you keep coming back to the same subject — where you stand on a tax position, what the retirement
picture looks like, whether the runway holds — and the answer is a figure assembled from several
places, your agent will now stop answering and offer to build you a small tool for it. It should say
what the tool would hold, what it would check, and what it would cost to make.

The reason is that a good answer feels like the end of the conversation, so a subject that deserved
its own tool stays a conversation forever: the same arithmetic redone by hand each time, from
whatever that session happened to remember, with no two answers computed the same way. Each one
looks right. You would not know an app was an option, so nobody was ever going to ask for it, and
waiting to be asked was the same as deciding there would not be one.

What those tools must now do is the part that matters. Every figure traces back to a sourced entry,
totals are recomputed as they are displayed rather than stored, and when a projection stops
reconciling with what it was built from, it refuses to show you the chart and shows you the two
numbers and the gap instead. A rule written down is re-read by someone who already believes it; a
rule inside the recomputation gets to say no.

**What you need to do:** nothing. If your agent offers to build something and you would rather it
just answered, say so — but ask it what the tool would have checked before you decide.

## 2026-08-31 · MAJOR · The fleet check was giving wrong numbers, and said "wired" without knowing

If you have ever run `check-fleet` from your own project rather than from the kit, every "N template
commits behind" it showed you was wrong. It read the template's position from whichever repo it was
started in, so the figure was really your own commits since you last took an update: plausible,
moving the right way, and growing the harder you worked. On this machine the same scan said one
project was 12 commits behind from the kit and 189 from inside the project. A project already up to
date came out as "cannot compare" rather than fine. It is fixed: the template is now found by its
address wherever it sits, and when there is no copy of it on the machine the scan says so instead of
printing a number.

Two other things it was telling you without knowing. "news: wired" only meant the line was present
in your settings; it never meant the update notice had run. Someone ran a month of sessions being
told he was wired, on a machine with no Node, where that notice fails silently by design. It now
leaves a trace each time it runs, and the scan reports what it finds rather than what was intended —
so expect "no receipt yet" on your projects until each has pulled this and opened one session. And
the scan now tells you when the copy on your disk is behind its own origin, before any verdict it
draws from it: a clone four weeks old made a perfectly healthy project look broken.

It also stopped needing a copy of the kit sitting beside your projects, which most machines running
one do not have. Each project is now measured against the `template` remote it already syncs
against, so the figure exists for the person who actually needs it rather than only for whoever
keeps the kit checked out.

**What you need to do:** nothing, beyond re-running the check if a number from it worried you. If
you were told a project was not wired, look again after it has pulled this.

## 2026-08-28 · MAJOR · Your agent checks the words you use, and teaches you the ones it corrects

When you use a term that has a definition behind it — legal, tax, contractual, medical, technical —
your agent now checks it is the right one before building anything on it, instead of adopting your
wording and carrying on. When it is the wrong one, it tells you which term is right, why the two
differ, and what changes because of it, so you come away knowing the distinction rather than having
been quietly corrected. You are the one who will use the word in a meeting where it is not there.

The neighbouring word is the dangerous one: two terms that sound interchangeable can describe
completely different arrangements, and once the wrong one is in a file, everything written from it
is consistent and wrong, which is why re-reading never catches it. This came from someone running
this kit who found a whole file built on the wrong one of two legal terms.

**What you need to do:** nothing. Expect your agent to query a word now and then. If there is a
subject where you already know the vocabulary better than it does, say so and it will stop.

## 2026-08-28 · MINOR · An update you posted from your phone shows that it went

Post an update on an item and the list now marks that item, and keeps the mark after you close the
tab. If the list you are looking at is a step behind what is in the file — a page rebuilt at the
last deploy, a refresh that failed — your update is shown anyway, with a note saying so, instead of
vanishing until the next deploy and leaving you wondering whether it left. Nothing is marked before
the repository confirms it, so the mark never claims something that did not happen.

**What you need to do:** nothing. Redeploy the to-do app when convenient.

## 2026-08-28 · MAJOR · The to-do app stops losing edits, and stops lying about them

Three faults found by comparing the kit's app with an intranet built on it, all of
them silent, all of them fixed.

**An edit that failed to save is no longer thrown away.** When the network dropped or
GitHub refused, the queue discarded the batch: the screen kept showing the tick you
made, the file never got it, and only a reload revealed the gap. The edits now stay
queued, retry on their own, and the app keeps saying "unsaved" until they land.

**A change the server refused now says so on screen.** Ticking an item someone else
had already deleted looked like it worked. Refusals appear under the header instead.

**A tick made at half past midnight, or in a tab left open overnight, gets today's
date.** It used to take the UTC day, computed when the page loaded — so an evening in
Paris was dated yesterday, and a tab open since Monday dated everything Monday.

The Worker also checks a batch before applying any of it (a cap on size, the shape of
each id and date), and refuses the whole batch rather than half-applying something
that did not come from the app.

**What you need to do:** nothing. Redeploy the to-do app when convenient.

## 2026-08-27 · MINOR · The preflight check no longer calls a register it cannot read "empty"

Found the first time a project hand-started its incident register from the schema example: the
example shows one entry, so the file came out as a bare list rather than wrapped in
`{ "version": 1, "incidents": [ … ] }`. The check parsed it, found nothing where it looked, and
announced the register was empty — over two entries that were sitting right there. That is the same
confusion between "read it, nothing in it" and "could not read it" that the register's own first
entry is about, one level further down. There is now a fourth answer that names the shape problem
and says the entries exist but are invisible to the run.

**What you need to do:** nothing, unless a preflight run tells you your register's shape is
unrecognised — in which case wrap your entries as the schema shows and they come back.

## 2026-08-27 · MAJOR · Two sessions at once no longer lose each other's work in the index

If you ever have two Claude sessions open on the same project, this one matters. Git's staging area
is shared between them, so a file one session prepared but had not yet saved gets swept into the
next commit the other session makes, landing under a message about something completely different.
It happened here today: two framework files were published inside commits about two unrelated
people. The rule your agent now follows is to prepare and save in one step, never to leave work
sitting half-saved.

The upgrade guide also warns that a first-time adoption installs every framework file your project
does not already have, not only the ones you never edited. On a project that has drifted from the
kit's shape that can mean a second hosting config, or a module your own rules do not allow. Your
agent is now told to read that list and delete what does not belong before saving, and deletions
stick.

**What you need to do:** nothing to install. If you work in more than one session at a time, expect
your agent to save its own work sooner rather than leaving it staged.

## 2026-08-28 · MAJOR · The scheduled work is versioned now, and offered rather than imposed

Anything your agent runs on a schedule lived only in the scheduler's own folder, which is not a git
repo. So a routine did not survive a machine being lost, could not be handed to anyone, and could
rot invisibly: one real case sat two months past its retirement still telling an agent to open a
browser at an account that was no longer the right one, and read the wrong mailbox when something
invoked it.

Shareable routines now live in `routines/`, versioned with everything else. The first is the monthly
freshness sweep, which asks the question nothing else asks: is what you published still there, and
is what your repo says about the world still true. Setup lists what is available and installs
nothing without your yes, because a routine writes a schedule on your machine and then acts while
nobody is watching.

**What you need to do:** nothing, unless you already run scheduled tasks. If you do, two things are
worth a look. Anything tied to one person's mailbox or accounts should stay in their own repo rather
than move here. And when you retire a routine, deregister it **and** delete its file in the same
change: removing the folder alone leaves the scheduler holding an entry, and deregistering alone
leaves runnable instructions on disk. Either half on its own leaves something that still looks live.

## 2026-08-27 · MAJOR · Before you deliver, your agent now runs the mistakes it already made

Your project keeps a register of what your agent got wrong (`source/quality/incidents.json`). It was
written at the end of every session and read by nobody at the start of the next, which made it a
diary rather than a safety net. Now there is a command that reads it back: it prints the failure
families a task touches, and first of all everything this project has already got wrong in them,
with whatever guards each one today. Repeating something already in the register is worse than a new
mistake, because it means the register is not working.

There is also a new recipe for analysis work, `docs/complex-tasks.md`: write down what the work is
for and what it must respect before deciding how to do it, hold every plan against that, cut the
task into pieces you can judge one at a time, then run the check above before handing anything over.

**What you need to do:** nothing to install. If your project keeps its incident register under a
translated or non-standard path, the command now finds it on its own, so any local bridge script you
wrote to point it at the right file can be deleted. You can also name the path outright with
`--register=<path>` or the `KIT_REGISTER` environment variable. And when it cannot find a register
at all it now says so loudly instead of reporting "no incidents logged", which is not the same thing.

## 2026-08-27 · MAJOR · Forty-three new rules about how this goes wrong, from a real workshop

`docs/failure-modes.md` grew by more than half, from the cumulative error register of a project
running this kit on files where every published figure was there to decide something. The one that
opens the destructive family: a safeguard must not depend on the thing it protects against, and that
check comes before the first line of code rather than after three days of verification. It came from
an archive built to survive the loss of an account, verified for days, and stored in cloud storage
whose login was that same account.

Also new, each paid for once already: no search proves an absence, so calibrate an empty result
against a case you know should appear; a summary never founds a conclusion, quote the clause; a
correction is checked against the authority, never against a second document of the kind that
misled; "nothing to do" and "nothing seen" return the same value and only one is good news.

**What you need to do:** nothing. Your agent reads this file on its own before acting on real data
or letting a figure leave the repo.

## 2026-08-27 · MINOR · Knowing which projects are on the current kit, and who still works in them

`node scripts/check-fleet.mjs` lists every project beside this one that runs the kit: how far behind
the template each is, whether it is wired to announce its own updates, and who last pushed to it. It
exists because a project installed before the update notifier existed can never announce that the
notifier exists, so it stays silent and nothing goes red. It also flags collaborators whose commits
carry an unroutable author address, which makes real work look like no work at all.

**What you need to do:** if you onboarded someone before this update, ask them to check that
`git config user.email` matches their GitHub account. Otherwise their commits are credited to nobody
and they will look inactive when they are not. New installs now set this during setup.

## 2026-08-27 · MAJOR · A journal: the repo now remembers what happened, not only what was decided

Decisions had a file, tasks had files, facts had files — a plain event had none. "The printer
delivered", "the grant answer arrived", "the site was down an hour" now get one dated line with a
provenance in `source/journal.md`, newest first. The rule that keeps it healthy: the journal takes
the line that says it happened; the detail goes to the file that owns it. A note typed into the
to-do app's bubble that turns out to be news ends up here too, and the reread before an annual
review stops being an archaeology dig.

Came from a live project's board, who wanted one place to say that something happened without
deciding where it belongs.

**What you need to do:** nothing to install. The first time something worth remembering happens,
your agent will put the line in `source/journal.md`; replace the TODO row when it appears.

## 2026-08-27 · MAJOR · Kit news reaches you on its own now

Until today, an improvement to the kit only reached you if you thought to ask for it — which is
backwards, since you cannot ask about what you do not know exists. Now every session quietly checks
the template on startup, and when the kit has news your agent opens with it: what changed, what it
brings you, and the offer to pull it in. You say yes or no; nothing is ever applied on its own, and
the same news is not repeated more than once a week.

**What you need to do:** nothing. The check installs itself with this update and stays silent when
there is nothing to say.

## 2026-08-27 · MAJOR · A note bubble on the to-do app: jot anything, the agent files it

The to-do app now carries a floating ✎ bubble. Type anything into it — a number heard in a call,
news from the field, an idea, a correction — and it lands in your repo's inbox
(`source/inbox/notes/`) as one dated file signed with your verified name, committed like every
other edit. On the agent's next pass, the inbox protocol files it where it belongs: a fact into
the fact file, a task into the to-do list, news into the journal. The thought no longer has to
wait for a keyboard.

Born in a live project, where the board wanted one place to say things without deciding where they
go; folded back here the same day.

**What you need to do:** nothing for a one-repo workspace — redeploy the to-do app and the bubble
is there. If your workspace spans several repos, say where notes land with `NOTES_TARGET` in
`apps/todos/wrangler.jsonc` vars: `{ "repo": "you/your-repo", "dir": "source/inbox/notes" }`.

## 2026-08-27 · MAJOR · The to-do app now proves who is asking, instead of trusting a header

The entry below this one moved identity from `ctx.access` to a request header. A field report the
same day showed the header is not proof either: it is a plain string, and nothing in a Worker
distinguishes the copy Access set from one a client typed. Cloudflare's documentation says it in as
many words — validating the header alone is not sufficient, the token and its signature must be
confirmed.

So the to-do app's Worker now verifies the signed token Access attaches to every request (its
signature against your team's public keys, plus the application's audience tag), with `lib/access.mjs`,
a small dependency-free verifier any app behind the gate can reuse. The playbook and the deploy
guide now name the two acceptable shapes: assets binding with the verified token, or no assets
binding and `ctx.access`. The logged-out production check from the entry below still stands — it
proves the gate is closed to strangers; the token check is what makes the identity behind the gate
trustworthy.

**What you need to do:** if the to-do app is deployed, set two vars in `apps/todos/wrangler.jsonc`
after pulling this update — `TEAM_DOMAIN` (`https://<your-team>.cloudflareaccess.com`) and
`POLICY_AUD` (the Access application's AUD tag, on the app's Overview page in Zero Trust) — then
redeploy. Until both are set the app refuses everyone and says which values are missing.

## 2026-08-27 · MAJOR · The internal-app rule now states its shape, and the check that proves the door is locked

Two corrections to the web-app playbook, both from a live project that applied yesterday's rule to
an app behind Cloudflare Access.

First, "Astro by default" for internal apps now says what it means: static output, no Cloudflare
adapter, and the signed-in identity read from a request header rather than `ctx.access`. Followed
down the standard path, the old wording produced a Worker with Static Assets — a shape where
Cloudflare's own router never hands your code the visitor's identity. An app that refuses to serve
strangers then refuses everyone, or quietly stops checking while the code still reads as if it
does. Local testing shows green either way; only opening the deployed app from a browser that is
not signed in tells the truth. The playbook now covers the whole trap, including the config block
that build tooling can add without any file in your repo declaring it.

Second, the default now states its scope: it decides what you build new, not what you replace. An
internal app that already works and already aggregates several sources is enriched, never migrated
just because the rule names a framework. Two to-do lists make zero to-do lists.

**What you need to do:** if any app of yours sits behind Access, open its URL today from a browser
that is not signed in. A login page or a 403 is right; seeing the app itself is an incident, and
`docs/deploy-cloudflare.md` ▸ *Verify from outside* has the exact command.

## 2026-08-26 · MAJOR · Emails and messages have a house style now

Ask for "an email to the printer" or "a message to Sam about the review" and you get something
written to a rule instead of whatever the model felt like. Two registers, deliberately different:

Inside your organization, the asks come first, in bullets, each with a name and a date. Then one
short paragraph of recap that assumes the reader knows the file, because they do, and if they do not
they can ask their own agent. No enthusiasm, no "hope this helps", no counted summaries. Every
internal message also ends with a line saying an agent drafted it.

Outside, the opposite: one human opening line, the point straight after, and a single clear ask at
the end. Never a caveat about how it was written.

**What you need to do:** open `source/formats/message.md` and fill in two TODOs. The exact wording of
the agent-drafted line, and one short block per person who sends messages drafted here (how they
greet, how they sign, which language to whom, what they refuse). Both take a minute and they are what
makes a draft sound like the person rather than like the kit.

## 2026-08-26 · MINOR · What you build here can be given to someone else

If you build something that would help another organization running the kit — the membership and
donation tooling an association ends up with, say — there is now a shape for handing it over: a
**pack**. A folder that adds skills, scripts and apps, declares what it needs, and asks for the few
values that are yours rather than baking them in.

Nothing to do today. It matters the first time someone says "could I have what you built?".

## 2026-08-26 · MAJOR · Post an update on a to-do, from your phone

You can now write on a task, not just tick it. The update is dated, signed with whoever is logged
in, and lands in the markdown file next to the task — so it reaches whoever reads the repo next,
including your agent.

This is what makes the app worth opening when you are not at a computer. Ticking a box says
something ended; it loses why, and why is usually what you needed later. "Found her on rue des
Tilleuls, poster no longer needed" is worth more in six months than a checked box.

## 2026-08-26 · MINOR · Internal apps have a default now

Anything behind your access gate — an intranet page, a dashboard, a tool for you and a couple of
named people — is built with the same stack from the start, rather than hand-rolled and rewritten
six weeks later. Public pages keep the old judgement call, where plain and static is very often the
right answer.

## 2026-08-26 · MINOR · Upgrades stop hiding, and stop freezing your fixes

Four things a live project ran into on the first real upgrade, all fixed.

**A customisation you made no longer freezes a fix we make later.** When an upgrade sets a file
aside because you had edited it, it now remembers. Every later check tells you when the kit has
changed one of those files, so you decide — instead of never hearing about it again.

**"0 projects found" now says why.** It used to print a bare zero, which reads as "there is nothing
here" when it usually means "I could not read your map". It now names the rows it read and what
each one was missing.

**The upgrade instructions no longer loop.** They told you to run a script that a project older
than the mechanism does not have yet. They now fetch it first.

**A repo that publishes nothing can no longer be deployed by accident.** The placeholder deployment
name is deliberately invalid, so a stray command fails loudly instead of quietly going somewhere.

## 2026-08-26 · MAJOR · To-dos you can tick from your phone

**What it is.** Your `next-steps.md` files become a small web app: tick a box, set a due date,
drag an item to reorder. Every change is a commit on the markdown file, so the list an agent reads
in a terminal and the list you tap on your phone are the same list. No database.

It handles several projects at once, in several repositories, in one app.

**What you must do.** Nothing, unless you want the app. Setting it up needs a GitHub token and a
deploy, which your agent can do for you — ask it to set up the to-dos app.

**What changed in your files.** To-dos now have a standard shape, with an owner, a due date and a
small identifier at the end of the line:

```
- [ ] Chase the printer @sam due:2026-09 #brochure ^k3f9
```

Old lines still work. The identifier is what lets the app change the right line, so **it must never
be edited by hand**, and your agent now knows to patch these files rather than rewrite them.

Due dates keep the precision you chose: a day, a week, or just a month. "Some time in September"
stays that, instead of pretending to a date and then nagging you on the 2nd.

## 2026-08-26 · MINOR · Upgrades no longer overwrite your own work silently

The kit now records which version you last upgraded from, so an upgrade can tell the difference
between "the kit changed this file" and "you changed this file". When both changed, it stops and
shows you, instead of quietly replacing yours.

## 2026-08-26 · MINOR · Your agent argues with you less

Two new rules. A decision written down is treated as settled: your agent should not reopen it, nor
re-add a hedge to a fact you confirmed. And it now has a list of AI writing tics to strip before
anything is published.
