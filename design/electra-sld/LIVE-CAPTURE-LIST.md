# What to capture from live, to finish the match

The build has been checked against every measurement `LIVE-POLE-DT-SPEC.md`
records as read off live. What is left cannot be checked from here: it needs
screens on `jvvnl-electra.edgehq.in`, which only you can sign in to.

This is the shortest list that closes the gap. **Items 1 and 2 are most of the
value** — stop after those if time is short.

## How to capture

For each screen, two things:

1. A **full-page screenshot**, window at a normal desktop width.
2. The **element markup** for the part named: right-click the element →
   Inspect → right-click the highlighted node → Copy → Copy outerHTML, and
   paste it into a file or the chat.

The markup matters more than the picture. Classes and exact wording are what
this build is matched on; a screenshot cannot give either reliably. Where a
list is asked for, the list's full text is enough — no markup needed.

---

## 1. The Simulations Report — the biggest gap

Open a simulation, run Voltage Regulation, then open the report
(`display_report=true`).

Capture:

- the whole dialog, head to foot;
- the **head** markup: title row, the analysis name beside it, the method
  badge, the substation line, and the buttons on the right;
- the **"Select a feeder"** picker open, so its list and ordering show;
- the **parameter table** for one feeder, all six rows with their values;
- the **View Details** slideover: its header, its Download, its "Select a
  variable" picker open, and the body after a variable is chosen.

Answers: whether this build's report can keep its own shape, and what the
slideover actually shows. This build folds live's parameter table behind a
per-feeder "View details"; nobody has seen live's own arrangement since 1 Dec.

## 2. A pole's asset panel, with real values

Open any pole on a line view and screenshot the panel with **all three tabs**
expanded (General, Tech, Connections).

Capture the markup of the **Tech Specification** block.

Answers: this build shows Incoming Voltage, Power Rating and Phase for a pole
and all three read NA. If live shows figures there, the build is showing
nothing where live shows something — an information gap, not a styling one.
If live also reads NA, nothing needs doing.

## 3. The consumer-class list

In the DT edit form, step 1, open the **Consumer Class** picker and capture its
full list of options, in its own order.

Answers: this build invents nine Rajasthan tariff categories. Live's real list
replaces them.

## 4. M4's date control

Open Analytic Tools and capture whatever sets the day and time for a run —
open, with its own markup.

Answers: the one part of the analysis flow never seen. This build has a day and
time picker under the Load Flow result; live's may be something else entirely.

## 5. The From/To picker

Start an unlink on live: select a line, press Detach, and capture the picker
that asks for From and To.

Answers: this build answers "where are the candidate poles" with a map of its
own and does not claim to be live's picker.

## 6. The chrome, unchecked since 1 December

Only if the above is done. One screenshot each, from a line view:

- the **tool bar** and the **camera bar**, if live has one;
- the **Layers panel**, if live has one at all;
- any **popover** open, so its offset from the bar shows.

Answers: the spec records live as having no camera bar, no Layers panel and no
change log, and this build adds all three deliberately. That was true on
1 December. If live has gained any of them since, these are no longer
departures and the list in `LIVE-POLE-DT-SPEC.md` is wrong.

---

## Already answered, do not spend time on

Two items that this file's earlier version listed as unread are now known, and
are recorded in the spec:

- **what Configure opens** — the load level, confirmed 30 Dec;
- **the three middle load levels** — live's own five are 10 Very Low,
  50 Moderate, 90 Very High, 100 Peak, 110 Overload.

## 7. Does clicking the drawing dismiss an open bar menu?

Escape now closes the bar's menus, the search and the Network Directory, which
is safe to add because it cannot fire by accident and the file already held the
rule ("Escape closes the report, as it should close any dialog").

**Outside-click dismissal was deliberately not added with it.** Whether
clicking the drawing should shut an open menu is a question about live's
behaviour, and guessing changes how the canvas responds to every click while a
menu is open. Capture: open Analytic Tools on live, then click empty canvas,
then click a node. Note whether the menu stays, and whether the node still
selects.

## 8. A substation's asset panel on live

What live's substation Tech Specification actually lists. The build now shows
voltages, rating, busbars, incoming and outgoing feeders and fencing, all from
the fixture's own fields, because a substation was falling through to the DT's
branch. The values are real but the choice of rows is ours.
