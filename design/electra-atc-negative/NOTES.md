# AT&C loss breakdown that survives a negative loss

Answers the brief behind **ELE-2292** (donut cannot show a negative billing loss)
and **ELE-2312** (every component prints 0.00% when the net loss is negative).
Published at https://claude.ai/artifact/GFuKCHVQiwBEuAoWxBidiW

## The case

Ghiloth IV, November 2026. Input 3.05 LU, ~2.75 LU reached consumers, 25.61 LU
billed, total AT&C loss −1.74 LU.

| Component | LU | % of input |
|---|---|---|
| T&D Loss (11 kV) | 0.30 | 9.84% |
| Billing & LT (415 V) | **−22.86** | **−749.51%** |
| Collection Loss | 20.82 | 682.62% |
| **AT&C Loss** | **−1.74** | **−57.05%** |

`0.30 − 22.86 + 20.82 = −1.74` and `9.84 − 749.51 + 682.62 = −57.05`, exactly.

**Two of those figures are derived, not given.** T&D (input − reached) and
**collection loss 20.82 LU** (total − T&D − billing). The brief states input,
reached, billed and total only. The donut it shows is almost entirely collection
loss, which is consistent with a large positive, but **check 20.82 against live
before this goes to build.**

## What it does

1. **A waterfall, not a donut and not paired bars.** The brief suggested bars
   from a zero line. Those carry sign but not addition. Each bar starts where the
   previous one ended, so "how the three add up to the total" — the third
   requirement — is the thing you see rather than something you work out.
2. **Denominator is energy input, not total loss.** Input is positive whatever
   the components do, so no percentage collapses to 0.00%. This is the whole of
   ELE-2312.
3. **A warning when billed > input**, which is the physically impossible
   condition, rather than when any component is negative — a small negative can
   be ordinary meter-timing noise and does not deserve an alarm.
4. **Share of total loss is kept as a column** and prints `—` with a reason when
   the total is negative, rather than being dropped. It is meaningful on every
   healthy feeder.

## Decisions open to argument

- **Tiny components.** T&D is 9.84% against a 759-point span, 1.3% of the width.
  Bars under 3px are drawn at 3px and every value is printed beside its bar, so
  nothing is invisible — but a log or broken axis was rejected because it would
  destroy the end-to-end addition that is the point of the chart.
- **Axis in % of input.** At −749% the numbers are so large they may read as
  noise; the LU figures sit in the table beside them. Switching the axis to
  energy units is a one-line change.
- **The AT&C total as a fourth bar** in the same chart rather than a KPI above it.
- **Series colours unchanged** from the dashboard Figma, so this still matches
  the trend chart beside it. Green for a negative billing loss reads oddly. Live
  uses a different palette entirely; that mismatch is pre-existing (see the
  `electra-atc-figma-vs-live` note).

## Not verified

Nothing here is checked against the running product — there is no session on
`jvvnl-electra.edgehq.in` from this machine, and the Linear MCP is not
authorised, so neither issue was read directly. Everything comes from the brief
as pasted plus `design/electra-atc-dashboard.html`.

---

## Second pass — 10 Dec 2026

### Energy chain, as a second view on the same card

The build-up waterfall answers "how do the three add up". It does not answer
"why is one of them negative", and on this feeder that is the more useful
question. A segmented control on the card switches to **Energy chain**: four
columns — energy input, reached consumers, billed, collected — each as a share
of input, with the input drawn as a dashed reference line.

| | Ghiloth IV | % of input |
|---|---|---|
| Energy input | 3.05 LU | 100.00% |
| Reached consumers | 2.75 LU | 90.16% |
| Billed | **25.61 LU** | **839.67%** |
| Collected | 4.79 LU | 157.05% |

`AT&C = input − collected = 3.05 − 4.79 = −1.74 LU = −57.05%`, which is the
stated total exactly. The deltas between columns are the three loss components
back again: −9.84%, +749.51%, −682.62%.

**This is the view that makes the data error obvious without reading a number.**
The Billed column goes straight through the input line and towers over it. A
negative loss is an abstraction; "you billed eight times what you received" is
not. On the discom roll-up every column steps down and the same chart is
unremarkable — and its billed figure, 178.45 MU, matches the 178.46 MU already
recorded in the dashboard build, which is a useful independent check on the
chain arithmetic.

### Other changes in this pass

- **A `> WHOLE INPUT` chip** on any component whose magnitude exceeds the energy
  input, on the row itself. The banner can be read past; a row-level mark cannot
  be when you are scanning one line at a time.
- **Tooltips** on every bar carrying the running total — `9.84% → −739.67%` —
  because the step-from-the-last-bar is the part of a waterfall people misread.
- **A hairline around bars under 6px**, so a floored 3px bar reads as a bar and
  not as a rule.
- The input reference line carries a **white plate** behind its caption, since
  any column may cross it.

### Still open

- ~~Whether both views survive.~~ **Settled 10 Dec: keep both.**
- The `> WHOLE INPUT` wording is placeholder.
- The collection figure is **still derived** (20.82 LU). Nothing in this pass
  verified it.


---

## Which view opens — 10 Dec 2026

With both views kept, which one a card *opens* on becomes a real decision, and
the data can make it rather than a fixed default:

```js
function opensOnChain(d) { return (d.input - d.rows[0].lu - d.rows[1].lu) > d.input; }
```

Read: **billed more than it received → open on Energy chain.** On such a feeder
the figure is a data problem before it is a loss, and the chain is where that is
the picture. Everything else opens on **Loss build-up**, which is the donut's
actual replacement. The toggle still switches freely either way.

Verified: Ghiloth IV opens on the chain, the discom roll-up on the build-up, and
switching works from both starting points.

This is a judgement call I made rather than one you asked for — `opensOnChain`
is the single function to change if the team would rather have one fixed
default.

---

## Folded into the dashboard — 10 Dec 2026

`design/electra-atc-dashboard.html`: the donut is gone from **both** AT&C Losses
by Type sections — the jurisdiction dashboard and the Sitawali Ki Phatak feeder
drill-down — replaced by the two-view card. Figures are the ones the build
already carried; nothing was invented.

### The finding that changed the design

**The product's loss percentages are stage ratios that compose multiplicatively.
They are not shares of input that add.** Checked against all five rows of the
feeder table, with the stated AT&C figure as the answer key:

| Feeder | stated | multiplicative | additive |
|---|---|---|---|
| Sitawali Ki Phatak | 99.98 | **99.98** | 118.34 |
| PATH NO 7 | 99.95 | **99.95** | 104.02 |
| Kariyo Ki Dhani | 97.73 | **97.74** | 100.11 |
| 22 Godam | 87.07 | **87.07** | 80.82 |
| Ghiloth - IV | 91.50 | **91.51** | 70.52 |

`(1−T&D)(1−Billing)(1−Collection)` lands on the published figure every time; the
additive reading is nonsense on every row. **This matters for the brief**, which
proposed showing each loss as a % of energy input on the grounds that those
"add up to the AT&C loss %". Input-shares do add — but they are then a different
number from the percentage the same loss carries everywhere else in the product.

So the dashboard version works in **energy**, where quantities genuinely add,
and names its denominators instead of mixing them:

- new **`% of Stage Input`** column — each loss against its own stage, the same
  denominator as the feeder table and the KPI tiles;
- existing **`Energy Loss (%)`** kept as share of the total, printing `—` when
  the total is not positive (ELE-2312);
- the chain view's between-column figures are stage losses; the build-up view's
  are shares of input, stated in the caption.

Independent check: the Billing stage derives to **99.97%** on Sitawali, which is
exactly what its feeder-table row publishes.

### The banner condition changed too

Not "a component is negative" but **"a stage ended with more energy than it
began with"** — reached > input, billed > reached, or collected > billed. That
is the impossible thing. It also catches the build's own data: Ghiloth - IV and
22 Godam both collect more than they bill.

### A rounding trap, marked rather than hidden

Sitawali's `billed` is `424.14 − 424.02 = 0.12 MU`, a small difference of two
figures each rounded to 0.01. Billed is therefore 0.12 ± 0.01, and the collection
stage reads anywhere from **16.04% to 18.95%**. This build derives 17.37%; the
feeder table publishes 18.37%, which implies a billing loss of 424.0265 — and
that rounds to the 424.02 shown. Neither figure is wrong and the printed inputs
cannot separate them. Any ratio whose denominator is that fragile is prefixed
**`≈`** with an explanation on hover.

### Still true

Neither section in the dashboard currently contains a negative component, so the
negative case is not visible there — it lives in this standalone prototype on
Ghiloth IV's November figures. The component handles it when the data does.

---

## Ghiloth - IV wired into the dashboard — 10 Dec 2026

The feeder table's **Ghiloth - IV** row now opens a drill-down, so the negative
case is reachable in the product and not only in this prototype. The feeder page
was parameterised: KPIs, the by-Type card and the DT subtitle all follow the
feeder you opened, and returning to Sitawali restores its own figures.

### Every figure derives from that row, and checks three ways

Input 1.35 MU with its published stage ratios 0.70 / 93.06 / −23.24 %, run
through the multiplicative chain:

| | energy |
|---|---|
| Energy input | 1.35000 MU |
| Reached consumers | 1.34055 MU — T&D loss 0.00945 MU |
| Billed | 0.09303 MU — billing loss 1.24752 MU |
| Collected | 0.11466 MU — collection loss **−0.02162 MU** |

Three independent checks against figures the same row publishes separately:

1. billed **0.09303 MU** against its Total Billed Units column, **0.09 MU**;
2. the losses total **1.2353 MU** against its Energy Loss column, **1.24 MU**;
3. the three rupee figures, split at that row's own implied tariff of
   ₹12.9481/kWh, sum to **exactly ₹1,59,95,380** — the row's own total.

AT&C comes to 91.51% against the row's 91.50%.

### What it shows

The chain view draws **Collected above Billed**, with the gain in red
(`+23.24%`), and the banner names the stage: *collected exceeds billed*. The
build-up view draws the collection component running left from the running
total, so the AT&C bar ends up **shorter than the billing component** — the
thing a donut cannot express at all.

### What was deliberately not invented

The monthly trend, the DT-level table and the DT verification counts were only
ever captured for Sitawali. Rather than show its numbers under another feeder's
name, each section says it was not captured for this feeder.

### A bug this turned up in the previous version

Removing the donut had left one surplus `</div>`. An unmatched closer ended
`#view-feeder` early, so the Trend and DT sections parsed as siblings of the
feeder view rather than children — which meant they stayed on screen on the
**jurisdiction** page, where they do not belong. Fixed, and now asserted in the
check script.

### Smaller fixes in the same pass

- The chain's four columns share one unit, chosen from the input. Reading
  "93,034 kWh" beside "1.15 LU" invited the wrong comparison; it is now
  1.35 / 1.34 / 0.09 / 0.11 MU, and that 0.09 MU matches the feeder table.
- Negative shares use the same minus sign as every other figure on the page.
- The row label was double-escaped and drew as `Billing &amp; LT` in the chart.

### Colour corrected — 10 Dec 2026

Muktai: the colours read wrong. Two causes, both mine:

1. **The series colours were washed out.** The hexes matched the donut's
   (`#FF1493` / `#32CD32` / `#7B2CBF`) but I drew them under `fill-opacity:0.9`,
   so nothing on screen was actually the donut's colour. They are now the
   `--loss-*` tokens at full strength, and no copied hex is left in the
   component — if a token moves, the chart moves with it.
2. **A loss colour was painted onto something that is not a loss.** In the chain
   view the columns are energy *remaining*, so colouring "Reached consumers" in
   the T&D pink said that column *is* the T&D loss. The columns are now neutral
   greys that darken along the chain, and each loss colour sits on the step
   between two columns as a small swatch beside its figure — which is the
   quantity the donut coloured. The build-up view's bars are losses, so there
   the three colours stay exactly as the donut had them.

---

## Muktai's layout adopted — 10 Dec 2026

Muktai sketched the by-Type section as a table whose rows each carry their own
bar from a shared zero line, with an AT&C summary row closing it. That is better
than a chart block above the table and it is now what the dashboard does.

- **The bar sits on the row beside its own figures.** Right of the zero line
  adds loss, left removes it, so a negative component is simply a bar on the
  other side. All four bars share one linear scale, the AT&C row included, so
  the components and their total are read against one axis.
- **The share-of-total column is gone.** That is the column ELE-2312 is about:
  a share of a total that can be zero or negative has no meaning, and printing
  `0.00%` on every row is how the bug surfaced. **`% of Input`** replaces it —
  the denominator the bar is drawn from, and the one that adds to the AT&C row.
  **`% of Stage Input`** stays beside it, because that is what the feeder table
  and the KPI tiles use.
- The scale stays **strictly linear**. On Ghiloth - IV the collection bar is a
  sliver because −1.60% of input really is a sliver against a 92.41% billing
  loss. Its sign is carried by which side of the line it sits on, and its size
  by the figures on the same row.

Both denominators reconcile: 0.70 + 92.41 − 1.60 = **91.51%**, the AT&C row.

### Open, not decided

1. **The chain chart may now be redundant.** The table carries the composition;
   the chart above carries the sequence. Muktai's sketch had no chart at all.
2. **The sketch used a different palette** — amber, green, indigo, grey — which
   is calmer at bar size than the donut's pink/green/purple. The donut colours
   were kept because Muktai asked for them explicitly earlier in the day.

### The chart is gone — 10 Dec 2026

Muktai's call: drop it. The table carries the composition on the rows, so a
chart above it repeated the same three numbers in a second visual language.
Removed with it: the Energy chain and Loss build-up renderers, the view toggle,
the caption line, the chart legend and the hover tooltip, plus their CSS. The
**banner stays** — it is the thing a reader must not miss, and it is not a
restatement of the table.

What the section is now: a banner when a stage gains energy, then one table —
loss type, its bar from a shared zero line, energy, % of input, % of stage
input, rupees, and an AT&C row closing it.

Both prototypes in `design/electra-atc-negative/` keep the chain and waterfall
views. They are the record of what was explored, not a live proposal.

### Palette settled — 10 Dec 2026

Muktai's call: keep the donut's colours. `--loss-td` `#FF1493`, `--loss-billing`
`#32CD32`, `--loss-collection` `#7B2CBF`, with the AT&C row in `--gray-500`.
The softer amber/green/indigo of the sketch was not taken up.

No code change — the build already reads those tokens, and no copied hex
survives in the component, so the bars follow the tokens if they ever move.
This closes the colour question; treat the three tokens as the series colours
for AT&C loss anywhere else in EDGE Electra.

### Bar alignment — 10 Dec 2026

Muktai: the bars floated in the middle of the row. Cause: the Loss Type column
was flexible, so every pixel of table slack piled up between the label and the
bar. Fixed by letting the label shrink to its content and adding a spacer column
that takes the slack *after* the bar instead.

Two things came out of it:

- **The zero line now sits where the data puts it, not at the middle of the
  cell.** With every component positive — the discom — it is hard left and the
  bars use the whole 222px. With a negative one it moves right by just enough to
  hold that bar. No width is spent on a side nothing uses.
- **A tiny negative bar gets a caret.** Ghiloth - IV's collection loss is 1.6%
  of input against a 92.4% billing loss, so its bar is under 4px: correctly left
  of the line and completely invisible. A small left-pointing caret now sits
  beside it. It is an annotation, not a change of scale — every bar is still
  drawn from the one linear axis the AT&C row shares, which is the point of
  having that row.

### The clean state shows nothing — 11 Dec 2026

Muktai: no ribbon when the data looks fine, and amber rather than red when it
does not.

- **The green "no data problem indicated" state is gone.** A banner that says
  nothing is wrong on nearly every feeder trains people to skip past the one
  place it says something *is* wrong, and it spends a row of vertical space on
  every screen to carry no information. The card now starts at its table; the
  wrapper is hidden outright, so no padding is left behind (measured: the table
  begins 1px into the card on a clean feeder, 91px when the ribbon is up).
- **Amber, not red,** and matched to the `.amber` high-losses card above it —
  `--warning-50` ground, `--warning-300` edge, `--warning-500` icon in a
  `--warning-100` disc. The severity is right: this is a figure worth checking
  before you rely on it, not a failure.

The ribbon still fires on the same condition — a stage ending with more energy
than it began with — so only Ghiloth - IV shows it in this build.
