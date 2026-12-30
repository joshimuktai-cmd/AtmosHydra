# UX review — design tasks, audited against the build

Review: https://claude.ai/artifact/2iP9KfES3T6j291BBQTHkZ (#design-tasks)
29 design tasks · 12 high · 12 medium · 5 low. Audited 30 Nov 2026 against the
published base, each "done" item re-checked in the running build, not assumed.

> **Standing check, part one — at the change.** Before committing a live-matching
> change, grep this file for the control names, menu locations and counts it
> touches. If it hits a finding, **name that finding in the commit message** and
> say whether the change keeps it, moves it or reverses it. The reason a fix was
> undone is cheap to write down while you still know it and expensive to
> reconstruct later: finding 6 took a month to surface and would have cost one
> line in `29bcac9`.
>
> Part one is **enforced by a commit hook** (`.githooks/commit-msg`): a commit
> touching `app.js` without a `Review findings:` line is refused. Each clone opts
> in once with `git config core.hooksPath .githooks` — see `.githooks/README.md`.
>
> **Standing check, part two — after the pass.** Grep this file's
> concrete claims (control names, menu locations, counts) against `app.js` and the
> running build. Do not re-read the prose: on 30 Dec two rows had gone false and
> only the grep caught them. A "match live" brief can undo a review fix silently,
> because live is the authority and this document is not. Where that happens,
> record it as a decision with its reason and correct the row **in place with a
> pointer to the dated section** — never a quiet rewrite, since earlier rulings get
> cited in later work.

**Last updated 30 Dec 2026** — the two sections at the foot of this file carry
that day's work: finding 15 reopened and built, and the twelve commits that
followed. Two rows in the tables below were corrected the same day and say so
inline; read them with the closing section.

## Done — 5, all re-verified

| # | Sev | Finding | Where it lives now |
|---|---|---|---|
| 5 | High | No search inside the SLD canvas | Search button in the header; opens a field, results carry a type badge and the feeder, picking one expands ancestors and centres it |
| 6 | High | All lines one colour, no feeder names | **Half of this was reversed on 30 Dec — see below.** "Feeder names" and the pole pill's tooltip stand; "Colour by feeder" is gone, because live draws one grey |
| 14 | Med | No zoom buttons, no legend for line colours | Zoom in / Zoom out in the **camera bar** (they moved out of Move Tools, which is live's own two rows); the legend is the Layers panel |
| 27 | Low | Panel opens on General (coordinates, IDs) | "Summary" is the first section of General: rating, phase, load %, feeder, parent pole |
| — | — | (the legend half of 14) | Layers panel, Atmos pattern |

## Not applicable — 1 (finding 10 moved to Done once the fixture carried conductor
and span; finding 15 was reopened on 30 Dec, below)

| # | Sev | Finding | Why |
|---|---|---|---|
| ~~15~~ | ~~Med~~ | ~~Edit / Configure / Add / Detach / Network are icons only~~ | **This ruling was wrong — see below.** |
| 25 | Low | Network View boxes eat 40% of the screen → breadcrumb + grid | **Rejected by Muktai 30 Nov**: live's nested boxes stay. Closed, not pending. |

## Done by edit mode — 8 more (30 Nov)

Edit mode is the bar's 4th tool, with a **Changes** tool beside it. Two kinds of
change, which is what the review's screens show: **relink** (a DT moves to another
pole) and **cut** (the link from a pole onward is cut).

| # | Sev | Finding | How |
|---|---|---|---|
| 1 | High | One style per change type, with a legend | New connection green dashed, old connection a grey dashed ghost, cut red dashed, moved asset amber-edged. Legend in Layers > Changes |
| 2 | High | Old connection vanishes; no before/after | The ghost line stays, drawn from the pole the DT left to where it sits now |
| 3 | High | The cut point is not marked | A ✕ marker on the cut, labelled `Cut: Pole-1 → Pole-2 · 10 DTs off supply` |
| 8 | High | Re-linked asset looks untouched | Amber edge plus a `moved from Pole-1` line on the card |
| 9 | High | The new line is not highlighted | Green dashed until the change is undone |
| 12 | High | Cut segment unchanged, no count of DTs cut off | The label carries the count |
| 13 | Med | No list of the changes made so far | Changes panel: every action in order, numbered, click to jump, Undo per row |
| 24 | Med | Unlink preview does not say what is lost | The button reads `Unlink after Pole-1 · 10 DTs lose supply` before you press it |

Verified end to end in the running build: a move produced the ghost, the green link,
the moved tag and a Changes row; a cut produced the marker, the label and its row;
Undo removed each and restored the drawing.

## Done by the change log and report — 4 more (30 Nov)

Edit mode gained a third change, **configure** (a DT's rating and phase), so a
before → after exists to show. The Changes panel became a **Change log**, and it
opens a **Scenario report**.

| # | Sev | Finding | How |
|---|---|---|---|
| 11 | High | "Modified" shows only the new values | Every row reads before → after: `Rating 25 kVA → 250 kVA`, `Phase 1 Phase → 3 Phase` |
| 20 | Med | The same DT appears three times with no order or description | Actions are grouped per asset in a card, numbered within the group, each described in words |
| 21 | Med | Results for one feeder at a time | The report lists every affected feeder side by side, worst first |
| 22 | Med | Nothing draws attention to the big change; the Change column is cut off | Sorted by impact, rows that strand DTs are tinted with an "N off supply" pill, and all five columns fit without scrolling |

Verified: two configure edits produced `25 kVA → 250 kVA` and `1 Phase → 3 Phase`
grouped under one asset; a move and a cut then produced a report row reading
1 moved / 2 reconfigured / 1 unlink / 10 off supply, tinted.

**The report is honest about what it is.** Its subtitle says it reports the changes,
not a voltage run — this base carries no analysis engine, so there is no voltage
column to put in it.

## Done by porting the analysis engines — 4 more (30 Nov)

`COND_Z` (published ACSR impedances), `computeFeeder`, `computeAll` and the
meter-coverage model came across from `design/electra-merged/app.js` unchanged in
substance. The fixture gained what they read — `conductor`, `conductor_rating`,
`span_length` on poles, `load_pct` on DTs — modelled attributes, as the merged app
models them, **not** anything derived from the placeholder coordinates.

**One real change to the engine:** the merged app only analysed 11 kV feeders and
divided by a hard-coded 11000. Here a 33 kV feeder can carry DTs directly, so the
set is "every feeder with a DT under it" and the drop is taken against that feeder's
own voltage.

| # | Sev | Finding | How |
|---|---|---|---|
| 10 | High | Lines carry no conductor or length labels | Layers → Styling → "Conductor and length": each span reads e.g. `Weasel · 87 m` |
| 18 | Med | Compare badges tiny (~7px) and overlapping | A full-size badge in the DT card, tinted by its own band |
| 19 | Med | No legend for line colours or badge thresholds | Layers → Voltage drop: under 5% / 5–10% / over 10% |
| 23 | Med | The date chip gives no hint whether meter data exists | Analytic Tools picks day and time, slots with no data are disabled and labelled "no data", and the coverage is stated before the run |

Verified on the whole network expanded: **1,152 DTs badged, peak 12.23%, median
1.26%**, all three bands present; coverage read "Meter data for 8 of 11 feeders, 81%
of DTs reporting"; span labels read `Dog · 89 m`, `Squirrel · 57 m`, `Rabbit · 62 m`.

## Done — the last Low row (30 Nov)

The review's final Low row went unread twice (it scrolled out of reach in the
artifact frame); a fetch of the review page recovered it.

| # | Sev | Finding | How |
|---|---|---|---|
| 26 | Low | Report: "DT count −4 with no link to which DTs" | Every count that stands for a set of assets is a button. It opens a card listing those DTs by name with rating, phase and parent pole, and each row jumps to the asset on the diagram |

Two judgements made while building it:
- an **off-supply DT has no voltage**, so its row shows "Off supply" rather than the
  drop figure from the run before the cut, which would be a stale number;
- a cut **detaches the whole chain beyond it**, so a stranded DT is not drawn and
  cannot be jumped to. Those rows read **View cut point** and land on the pole where
  supply stops — which is the place a planner needs anyway.

The report's subtitle, which still claimed "the base carries no analysis engine",
was corrected: the engines are ported, and voltage drop comes from Analytic Tools.

Verified: a cut stranded 9 DTs, all 9 listed with the right poles and ratings; a
configure edit listed as `250 kVA`; a relink across feeders counted on both feeders
and listed on each; "View cut point" landed on Pole-3 with the cut marker in view.

## Done by laying out the geography — the last 4 (30 Nov)

The fixture's lat/lng used to be independent noise, so any distance between two
assets was meaningless. They are now **laid out from the span lengths the model
already carries**: the GSS sits on Bansur, each feeder leaves on its own bearing,
every pole stands `span_length` metres beyond the one before it with a little
wander, and a DT sits off its pole by its own span.

**What that does and does not claim.** A distance measured here is true *within
the model* — it is the conductor the model says is there, so the figures are
self-consistent and a crossing is a real crossing of two modelled lines. It is a
layout, not survey data; nothing here claims to be where JVVNL's plant stands.
Swapping in real coordinates later changes the numbers, not the code.

| # | Sev | Finding | How |
|---|---|---|---|
| 16 | Med | "No suggestion of nearby poles or their distance" | Picking a new pole opens a docked card listing the 5 nearest with distance, feeder and headroom to the 10% limit (from the voltage run; it says so when no run has been made) |
| 4 | High | "A pole several spans away was accepted ... no length shown and no warning" | Each candidate is marked before it is picked, and the drawn line carries its length; over 100 m, or crossing another feeder, is called out in amber on the candidate, on the drawing and in the mini-map |
| 17 | Med | "The canvas jumped ... the old position is out of view" | A "Before and after" mini-map in the panel: both poles, the DT, the lines around them at true relative positions, with a scale bar |
| 11 | High | "The canvas still shows one feeder at a time ... never sees the move from one feeder to the other" | The move expands both ends, labels the line `160 m · Moved: A → B`, and **Affected feeders** in the change log filters the canvas to just the feeders the scenario touches |

Finding 7's remaining half — warn when the new line crosses another feeder — is
answered by the same crossing test.

Verified: the pick card listed poles at 58 m to 160 m across two feeders, flagged
the long spans and a genuine crossing of `33 kva Holawas`; the move drew
`160 m · Moved: 33 kva Holawas → Ramnagar_1027431` with both warnings; headroom
read 10.0% near the source and **−2.2% past the limit** at the worst DT on Bas
Dayal; Affected feeders cut 19 feeders to the 2 the move touches.

All 29 design findings are accounted for above. **Nothing is left blocked.**
Two were ruled not applicable — #15 (those five actions are not in live's panel
at all) and #25 (the nested Network View boxes, rejected by Muktai on 30 Nov).
Every other finding is built and was checked in the running build.

## Re-audit after the live-mirroring work — 1 Dec 2026

Between 30 Nov and 1 Dec the build was reworked to mirror
`jvvnl-electra.edgehq.in` closely: the asset panel and DT card, the canvas
title card, the Layers and Changes panel headers, all three bar popovers, the
Analytic Tools card and the Network View's chips and icons. Much of that
touched the same markup the review fixes live in, so every design finding was
re-checked **in the running build**, not assumed.

| checked | finding | still true |
|---|---|---|
| panel | 27 — opens on Summary | General reads **Summary, General, Other Details** — Summary first |
| Layers | 1, 6, 10, 19 | groups are Expand, Feeders, Assets, **Changes**, **Voltage drop**, **Styling**, Labels; Styling holds ~~Colour by feeder~~, Feeder names, Conductor and length — *Colour by feeder was removed 30 Dec* |
| Move Tools | 14 (zoom) | ~~Zoom In and Zoom Out still below Recenter View~~ — *superseded: they sit in the camera bar now, and Move Tools is live's Move + Recenter View* |
| Analytic | 23 | day + time picker and the coverage line still in the right pane |
| header | 5 | canvas search still on the header |
| edit | — | Move to another pole, Rating and Phase all still on the panel |
| pick card | 16, 4 | five nearest poles with distance, feeder and headroom; `Span 163 m, over the 100 m guide` on the long ones |
| after a move | 2, 8, 9, 17 | "Before and after" mini-map with a 50 m scale, `Was on Pole-4 / Now on Pole-3 · 82 m`, the moved tag, and dashed ghost + new-link strokes on the drawing |
| unlink | 24, 3, 12 | the button reads `Unlink after Pole-3 · 0 DTs lose supply` before you press it; the drawing then carries `Cut: Pole-3 → Pole-4 · 0 DTs off supply` |
| change log | 11, 13, 20 | grouped per asset, numbered, `Rating 16 kVA → 250 kVA`, Undo per row, Affected feeders and Report |
| report | 21, 22, 26 | every affected feeder in one table, worst first, counts clickable |

**Nothing regressed.** No console errors through the whole pass.

Also re-read the review page itself on 1 Dec: it still carries **60 findings**
(29 design, 31 dev) and **no newer feedback** — no update block, no comments, no
dated addendum. The SLD artifact carries no comment threads either. So there is
no new feedback outstanding; the 29 design findings remain the whole design
scope, and all 29 are still accounted for.

## Finding 15 reopened — 30 Dec 2026

The row above ruled finding 15 **not applicable** on the grounds that Edit,
Configure, Add, Detach and Network "are not in live's line-view panel at all".

**That was wrong, and the evidence for it was incomplete.** The CORRECTION
section of `LIVE-POLE-DT-SPEC.md` (24 Dec 2026) records live's Edit Mode
carrying all five icons above the General / Tech / Connections tabs, with Edit
opening a two-step form that submits. The 30 Nov ruling was made from captures
that had not reached Edit Mode.

So the finding stands, and it is **built**:

| # | Sev | Finding | How |
|---|---|---|---|
| 15 | Med | Edit / Configure / Add / Detach / Network are icons only | All five drawn in Edit Mode as live draws them, each with a tooltip and an accessible name. Edit opens live's two-step form; Configure opens a one-step metering form; Add makes a DT on a pole; Detach asks before it cuts; Network goes to the Network View |

Two of the five did not exist when the row was written: **Configure** was drawn
and disabled until 30 Dec, and **Add** was wired on 24 Dec.

This does not change the headline count — 29 design findings, all accounted
for. It changes one finding from "not applicable" to "done", and it is recorded
here rather than quietly edited because the original ruling was cited in later
work.

## Everything fixed on 30 December 2026

Twelve commits, in three streams. Verified in the running build on
`localhost:4181`, console clean on every pass, viewport reset after each
emulated run.

### 1. The audit's own three gaps (`b78c90e`, `553c732`)

From the deep-audit plan, all three closed:

| Gap | Fixed |
|---|---|
| Twelve panel fields hardcoded `null`, reading NA on every asset | Filled from seeded `FIX_*` lists. **Phase Configuration and Travel are derived**, from `phase` and `span_length`, because inventing a second value for something the model already holds is how a panel ends up contradicting itself |
| No accessibility floor at all — 0 headings, 0 roles, one `focus:` rule | An `h1` per screen, `h2` on panels and popovers, `role="tablist"`/`tab`/`tabpanel` with `aria-selected`, one focus ring on the EDGE token, and `tabindex`/`role="button"`/`aria-label` on canvas nodes with Enter and Space wired into the existing delegated listener |
| The GSS card claimed 9,126 DTs over a tree holding ~446 | Derived from the tree it opens, as the L2 card already did. The number got smaller and became true |

### 2. Matching live's flows (`ebf069c`, `bbf7221`, `c53500d`)

Asked for after a side-by-side with `jvvnl-electra.edgehq.in`: the edit flow,
then link / unlink / add, then report, undo/redo and analysis. These **undid
some of this document's own earlier work** where the build had improved on live
rather than mirrored it — the brief was to show live's feedback, not a redesign.

### 3. The comparison page's remaining items (`fd55a0c` … `a261d3f`)

| Item | Fixed |
|---|---|
| M7 | Every substation opens, not just Bansur. Substations are grown on demand from a name-seeded generator; a cold build and open measured **20 ms** |
| M8 | The landing page is bounded — it no longer pans into empty space, and no card hides under the dock |
| C1 / C25 | Picking a search result lands on the drawing with the asset selected. The first cut called `revealNode` before `goto`, which resets the selection; order reversed |
| M6 | One grey across every line, and selecting an asset lights its feeder and dims the rest. `LAYERS.byFeeder`, `FEEDER_INK` and `feederInk()` deleted outright rather than pinned off |
| M5 | Already met; a pole-name qualification tried on the before/after map was **built, tested and reverted** — the label box truncates at 16 chars, so it rendered as `Pole-1 (Ramnagar_10274…` |
| P2 | Cards stay readable with both feeders open: a compact form below `k = 0.55`, at **one fixed font**. Deriving it as `13 / cam.k` froze the value at whichever k crossed the threshold |
| P2 (substation) | The substation card gets the same treatment, keeping two counts; `cardHeight()` also unclipped a pre-existing 2px overflow of its footer, verified against `26069a7` before changing it |
| M9 | All eleven flows walked; ten already matched. **Naming the simulation** was the gap — live asks for a name *and a description* when Edit Mode turns on. Built, then rebuilt as a modal once that was confirmed |

### What this costs the review

**Finding 6 is half reversed, and that is a decision, not a regression.** The
review asked for feeder colour because every line was one colour. Live draws
one grey, and the brief after it was to mirror live. So the colour is gone and
the finding's complaint is answered another way: selecting an asset lights its
feeder, which separates feeders on demand rather than permanently. The row
above is corrected rather than quietly edited, because the original is cited in
later work.

**Finding 14's wording was stale.** Zoom in and Zoom out were described as
sitting in Move Tools; they moved to the camera bar when Move Tools was cut
back to live's own Move + Recenter View. The buttons exist, so the finding is
still met — only the description was wrong, and `moveMenuUnused()` is now dead
code the name admits to.

Headline count unchanged: **29 design findings, all accounted for.** One is now
partly superseded by the live-matching brief, one had its description
corrected, and finding 15 was reopened and built earlier today.

## A departure from live, on purpose — 30 Dec 2026

The Network View's row chunking was **measured off live**: one frame per row at
Zone, two at Circle and Division, cards three per row. That makes the page one
tall column, with the canvas empty beside it.

Asked for an artboard instead, so each frame is now laid out roughly square
(`ceil(sqrt(children))`). Cards stay at three per row, which is live's figure
and what their 384px width allows.

**This does not match live, and is not meant to.** It is recorded here because
the comment in `jurisFrame` used to cite live's numbers for code that no longer
uses them — the same drift finding 6 took a month to surface. The comment now
says so too.

Finding 25 is untouched by this: live's nested boxes stay nested, which is what
was ruled on 30 Nov. Only how many sit on a row changed.
