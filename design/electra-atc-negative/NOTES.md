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
