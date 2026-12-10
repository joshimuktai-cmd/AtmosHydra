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
