# Live SLD below the feeder — measured spec

Read off `jvvnl-electra.edgehq.in/app/analytics/line/substation/01960582-cc9d-7f73-bc34-e8ea94509b7f`
on 30 Nov 2026 with four levels expanded, plus a full-network screenshot from Muktai.
Every number below comes from the rendered SVG, not from a screenshot.

## History

The first version of this file recorded that the build drew poles and DTs as the
same rounded pill on a centred bus, which live does not. That was fixed, but the
replacement was still wrong: it ran a straight vertical chain with one shared
riser. The staircase below is the re-measurement of 1 Dec 2026.

## Poles

- An **SVG `rect`, not a card**: `width 24`, `rx 12`, white fill, stroke `#9CA3AF`
  at `4px`. A vertical capsule.
- **Height is `24 + 64 * (taps - 1)`** — 24 for a pole with one tap, 88 for two,
  152 for three, 216 for four. A tap is a child: a DT, or the next pole.
- The name is a separate **`text`, 20px, weight 600, black**, sitting **to the
  right of the capsule with its baseline on the capsule's top edge**
  (`x = rect.x + 24`, `y = rect.y`). Not above-left, and with no voltage badge.

## DTs

- A **white card 276 x 116**: name, then the voltage pair (`11kV/415V`,
  `11kV/230V`), with a kebab at the top right. Not a pill.

## The staircase — re-measured 1 Dec 2026, and the build was wrong

Live does **not** run the chain straight down with one shared riser. It draws a
staircase tree, measured off an expanded 11 kV feeder:

- children leave the capsule's **centre line** at tap rows **64 apart**, the
  first 12 below its top. The **next pole takes the bottom tap**, the DTs the
  rows above it;
- each child hangs on its own column: an elbow runs right along the tap row to
  that column, then down to the child's anchor —
  `M cx,tapY L colX,tapY L colX,anchorY`;
- the **next pole's column is 64 right** of this one and its cap centre is
  **116 below the tap**, so the chain steps down and right. A two-tap pole
  therefore pitches 192 and a three-tap pole 256;
- a **DT's anchor is its card's centre**. A joint sits on the column, a short
  stub runs into the card, and the card starts **48 right** of the column.
  DTs sharing a column stack **128 apart**;
- a **joint** is `circle r=10` filled `#98A2B3` under `circle r=6` filled white.

Worked example from live, pole at `(132, 1686)` with two taps:
`M144,1762 L208,1762 L208,1890` — out of the bottom tap, 64 right, down into
the next capsule's cap at `(196, 1878)`.

**The column rule, pinned down 1 Dec 2026.** Children are placed BOTTOM TAP
FIRST, left to right:

- the first child placed sits at `cx + 64` if it is a pole, or on the pole's
  **own line** (`cx`) if it is a DT -- which is why a pole can carry a joint on
  its own capsule;
- every later child starts **48 right of the right edge of the previous
  sibling's WHOLE SUBTREE**, not of the sibling itself. A DT leaf reaches
  `col + 48 + 276`, so a DT sibling pushes the next column 372 along; a pole
  sibling pushes it as far as its subtree reaches.

Checked against the 27 columns of a live 11 kV feeder (Rawat ki Dhani off
ISRA KA BAS). Every gap is **either 64 or 372**, with nothing in between:

    336 400 464 836 1208 1272 1644 2016 2388 2452 2824 3196 3568 3632
    4004 4068 4132 4504 4568 4940 5312 5684 6056 6120 6184 6556 6928
    gaps: 64 64 372 372 64 372 372 372 64 372 372 372 64 372 64 64
          372 64 372 372 372 372 64 64 372 372

**The one remaining difference is in the data, not the layout.** Live elides
poles that carry nothing, so a lateral reads as a single line tapping several
DTs on one column (joints at 1208 / 2594, 2722, 2850, 2978 are four such taps
before the line reaches Pole-135). This fixture draws every pole, so the same
network fans a little wider. Nothing about the geometry is approximated.

## Above the feeder — confirmed, already matched by the build

| | live |
|---|---|
| substation card | 384 x 395.85 |
| nested sub-substation card | 384 x 345.45 |
| feeder pill | 41.8 tall, width `12 * characters + 96` |
| sibling pitch | gap 200 |
| expand toggle | 32 square, `border-2 border-gray-400 rounded-lg`, 48 below the pill |
| card to bus | 81 |
| bus to pill | 68 |
| toggle to next card | 200 |
| conductor | `#98A2B3`, 6px |

The card footer reads **Hide** when expanded and **Show** when collapsed, and rows
with no value are omitted (the 220 KV grid bansur card shows four rows, with no
"33 kV Substations").

## The substation internals — live's L2 SLD

Route: `/app/analytics/line/l2/<substation-id>`, opened in a **new tab** from the
asset panel's one action on a Substation, `title="View in SLD"`
(`lucide-panel-right` in a 40px bordered square). Page title "SLD L2 - <name>".

A true schematic, not the tree. Measured off BABARIA:

- **feeder card** 120 x 70, pitched **192** apart
- rows: incoming at `y -46`, HV feeders at `360`, LV feeders at `648`
- **busbars** at `y 240` (HV) and `y 528` (LV)
- **ink** `#1B1E25` at 2px; busbar label is a 32-tall white chip, `rx 4`,
  1px `#EAECF0`, 12px text, reading e.g. "33 kV Busbar - w6t9811"
- bay symbols between busbar and card: isolator (9px square), breaker, and
  r=2 terminal circles; an open isolator fills `#F97066`
- **transformer** between the busbars: two overlapping circles, labelled
  `PT/<code>` over `33/11 kV · 5 MVA`
- dotted grid background, zoom controls bottom right, and a 7-tool bar
  (the SLD's five plus an edit pencil and a power toggle)

### The L2 grid, read from the rendered SVG

Everything sits on a **48px cell**. A symbol is a 36-unit glyph placed
`translate(-24,-24) scale(4/3)`, so it centres on its cell.

- **columns**: card centres at `312 + n * 192`
- **rows**: incoming card `-46`, bay cells `72 / 120 / 168`, **HV busbar 240**,
  stubs `216` and `264`, HV cards `360`, transformer cells `312-456`,
  **LV busbar 528**, stubs `504` and `552`, LV cards `648`
- **busbars**: HV `x 288 -> 720`, LV `x 672 -> 1488`, 4px, with a cap at each end
  and a stub every 48 above and below
- **ink** `#1B1E25`

The four glyph path sets, verbatim:

| symbol | paths |
|---|---|
| isolator | `M18 0.75L18 14` · `M18 22V35.25` · `M22 14L14 14L14 22H22V14Z` |
| breaker | `M18 0.75V13.5` · `M18 22.5V35.25` · `rect 13.5,13.5 9x9 fill #F97066` |
| arrester | `M18 0.75L18 16` · `M18 19V35.25` · `M12 16H24` · `M12 22C12 22 14.25 19 18 19C21.75 19 24 22 24 22` |
| earth | `M18 0.75L18 30` · `M24 30.5L12 30.5` · `M22 32.5L14 32.5` · `M20 34.5L16 34.5` |

The **card** is an inline-styled div in a foreignObject: `120 x 70`, `#FFFFFF`,
`1px solid #F2F4F7`, radius 4, `box-shadow 0 2px 4px rgba(31,41,55,0.36)`,
`padding 8px 12px`, Figtree `12px/18px` weight 500, with the label pinned to the
bottom (`right:12px; bottom:8px; left:12px`) and ellipsised.

## The asset side panel

Read off a selected feeder on the live line view.

- **panel** `w-[480px]`, white, `shadow 0 0 12px 4px rgba(112,121,143,.12)`
- **header** `p-4 gap-4`: name `text-lg font-semibold` with a `lucide-x` beside it,
  then the subtitle `text-slate-600 text-base` reading **"33kV · Feeder"** —
  voltage and type, not type alone. Under that a `flex gap-2` action row, empty for
  a feeder, holding the 40px **View in SLD** square for a Substation.
- **tabs** a full-width segmented control in a `px-4 pt-3 pb-2 bg-gray-50 border-b`
  strip: `nav` is `flex p-1 rounded border border-gray-200 bg-gray-50 gap-1`, three
  equal tabs `h-9 px-3 py-2 rounded-md text-sm font-semibold`, the active one white
  with a soft shadow. **They are anchors that scroll** (`#sld-asset-general`,
  `-tech`, `-connections`) with scrollspy — every section is in one scrolling body,
  not swapped in and out.
- **body** a card `flex flex-col gap-4 rounded-xl border border-gray-200 bg-white
  px-4 py-4`, holding sections. A section is a title block
  (`border-b border-gray-200 pb-2 mb-4` over `text-gray-600 text-xs font-semibold`)
  followed by fields. A field is `border-b border-gray-200 pb-4 flex flex-col gap-2`
  with the label `text-gray-800 text-sm font-normal` **above** the value
  `text-black text-sm font-semibold`. Absent values read `NA`.

## The asset panel, field by field — read off live 1 Dec 2026

Live's panel body is `px-4 py-6 flex flex-col gap-6`, and each section is
headed by an **indigo-50 8x8 `rounded-md` tile holding an indigo-600 16px
glyph**, then the title in `text-gray-900 text-base font-semibold`, and only
then the white card. The build had no section header at all.

| section | icon | blocks |
|---|---|---|
| General | `info-square` | General, then Other Details (a feeder: Maintenance) |
| Tech Details | `cpu-chip-02` | Tech Specification (a feeder also: Device Details) |
| Connections | `link-04` | Upstream Assets |

The subtitle carries the voltage **only for a feeder** — `11kV · Feeder`. A pole
reads `Pole` and a DT reads `DT`. Voltages are written without a space:
`11kV`, `415V`.

Fields, per type:

- **feeder** — General: Asset ID, Feeder Code, Incoming Asset · Maintenance:
  Ground Clearance, Crossing, Joints · Tech Specification: Voltage, Power
  Rating, Feeder Type, Phase, Wire, Travel
- **pole** — General: Geo, Asset ID, Code, Incoming Asset · Other Details:
  Commission Year · Tech Specification: Incoming Voltage, Power Rating, Phase
- **DT** — General: Geo, Asset ID, DT Code, Incoming Asset, Incoming Feeder ·
  Other Details: No. of Consumer Meter, DT Mounting, DT Type, Dist Substation
  Ownership, Commission Year, Capacity simulation% · Tech Specification:
  Incoming Voltage, Outgoing Voltage, Power Rating, Phase, Type of Area,
  Phase Configuration, Load Percentage
- **all** — Upstream Assets: Substation, DRE (nothing else)

**Device Details** (feeders only) is a block of navigable rows rather than
fields: `border-b pb-6 flex items-center justify-between cursor-pointer`, the
name `text-black text-sm font-semibold`, the count `text-gray-400 text-sm
font-normal` written ` (00)`, and a gray-400 `chevron-right` at 20px. Rows are
Poles, DTs, RMUs.

## The DT card's real markup

The 276 x 116 foreignObject carries **16px of padding**, so the visible card is
**244 x 84**. It is `border-2 rounded-sm px-3 py-2 flex gap-2 justify-between
items-center`, border colour set inline to `#98A2B3`, shadow
`0 0 12px 4px rgba(112,121,143,0.2)`. The name is `text-xl font-semibold`
clipped to `w-[143px]`, the voltage pair `text-lg font-normal`, and the kebab
is `lucide-ellipsis-vertical size-6`. The build had `px-4 py-3`, `rounded`,
`text-lg font-medium` and a top-aligned row.

## Edit Mode on live — read 1 Dec 2026

**Edit Mode does not edit in place.** The bar's 4th tool posts
`update_selected_action` with `action=edit`, and the server's response **creates
a new simulation record and opens it in a new browser tab** at
`/app/analytics/line/substation/<id>?simulation_id=<uuid>`, with a toast reading
"Simulation created: Untitled Simulation". The scenario is also listed under
**Simulations** (`/app/analytics/line/projects`) as a row carrying File Name,
Substation, Description and Modified At.

**The simulation itself is read-only today.** Everything that differs from the
line view is the title card, which reads the scenario's name over
**"Simulation Mode"** instead of the substation over "Network SLD". Otherwise:

- the same five bar tools, with the same one disabled (`Line View`);
- the same asset panel, with no action row on a feeder, a pole or a DT;
- the DT card's kebab (`lucide-ellipsis-vertical size-6`) is a bare `<span>`
  with no handler, in both modes;
- the page's **whole** `phx-click` surface in simulation mode is: `set_move_tool`,
  `recenter_view`, `copy_current_url`, `update_selected_action`,
  `run_analysis_vra_kdrop`, `run_analysis_lfa`, `hide_asset_panel`, `clear`.
  There is no relink, no unlink, no reconfigure, no change log and no report.

So this build's edit mode — relink, cut, configure, the change log and the
scenario report — is **ahead of live**, built from the UX review rather than
mirrored from it. Nothing there was measured against live because live has
nothing to measure.

### The bar, corrected

Only two of the five tools are actions; the other three are popovers.

| # | tool | kind |
|---|---|---|
| 1 | Move Tools | popover (Move, Recenter View) |
| 2 | Share Line View | popover (Share, Print) |
| 3 | Line View | `action=view`, **disabled** while on the line view |
| 4 | Edit Mode | `action=edit` → creates a simulation |
| 5 | Analytic Tools | popover (SLD Modes; Voltage Regulation, Load Flow) |

### The canvas title card

Live pins one to the canvas at `top-4 left-4`, and the build had none:

    w-96 p-4 bg-white rounded
    shadow-[0px_12px_28px_0px_rgba(108,116,137,0.12)]
    inline-flex justify-between items-start overflow-hidden absolute z-100

Inside: the name at `text-xl font-semibold leading-8 line-clamp-1`, then
`text-gray-400 text-base font-medium leading-6` reading **"Network SLD"**, or
**"Simulation Mode"** in a simulation. The build now draws this card, but at
`top-[73px]`, because this build floats Muktai's jurisdiction + search header
over the canvas and live does not.

### Panel header close button

`lucide-x size-4` in a plain `cursor-pointer` button, not a text glyph.

## Layers and Changes — checked against live 1 Dec 2026

**Neither exists on live.** Live's bar has five tools and three of them are
popovers; there is no layers control and no change log anywhere in the line
view. Both panels are this build's, from the UX review (the legend half of #14
and #19 for Layers, #13 for the change log). There is nothing to mirror, so
they instead borrow live's **own panel header shell** — the asset panel's
`flex flex-col shadow-lg p-4 gap-4` on white, title `text-black text-lg
font-semibold`, subtitle `text-slate-600 text-base font-normal`, close
`lucide-x size-4` — rather than carrying a third header of their own.

### The popovers, measured

| | live |
|---|---|
| shell | `bottom-full mb-6 left-1/2 -translate-x-1/2`, `bg-white rounded shadow-lg border` |
| Move Tools | `min-w-[200px]`; rows `flex w-full items-center gap-3 p-2`, 40px icon box at `size-5`, label `text-sm font-semibold text-slate-900`; active `bg-indigo-50`, hover `hover:bg-gray-50`; rule `h-px w-full bg-slate-100`. **Two rows only: Move, Recenter View** |
| Share Line View | a different row shape: `flex flex-col py-2` holding `flex items-center justify-between px-4 py-2 gap-6`, 16px icon `text-gray-600`, label `text-sm font-medium text-gray-700`, **no divider**, and **Print Line View disabled** — `opacity-50 cursor-not-allowed`, icon and label gray-400 |
| Analytic Tools | head `px-4 py-2` with `font-semibold text-xl` "SLD Modes" over `text-md text-muted-foreground` "Select an analysis to run"; a left tab rail, active tab `bg-indigo-50` with the glyph on an `bg-indigo-500` tile, Monitoring `disabled` |

Fixed in the build from this: the active row and tab were `bg-indigo-25` and are
now live's `indigo-50`; hovers were `gray-100`, now `gray-50`; rules were
`gray-100`, now `slate-100`; labels `gray-900`, now `slate-900`; and the share
menu was built on the Move row and is now live's own row, with Print disabled.

Zoom In / Zoom Out stay in Move Tools although live has only two rows there —
they are review finding #14, kept deliberately.

## Analytic Tools — read off live 1 Dec 2026

Live's is a **two-column card**, and the build had laid it out in one column.

    head   px-4 py-2 flex flex-col
           "SLD Modes"              font-semibold text-xl
           "Select an analysis to run"  text-md text-muted-foreground
    body   flex flex-row
      left  p-2 border-t border-grey-300 w-fit    -- the tab RAIL, stacked
      right flex flex-row w-full border border-grey-300 gap-2
            overflow-y-auto overflow-x-hidden min-w-[350px], content p-2

There is **no fixed width**: the rail is `w-fit`, the pane `min-w-[350px]`, and
the card sizes to its content.

**A tab** is `w-full rounded-none p-4 flex items-center gap-2 justify-start`,
active `bg-indigo-50 text-gray-900`, inactive `hover:bg-gray-50`, label
`text-sm font-medium`. Its glyph sits on a tile `flex p-1 justify-center
items-center rounded-sm` — `bg-indigo-500` with a white `hero-bolt size-4` when
active, gray-900 when not. **Monitoring carries `disabled`** and a badge.

**The badge** (used for "Comming Soon" and for each mode's method) is
`inline-flex items-center border px-2.5 py-0.5 text-xs font-medium
bg-background border-border text-slate-600 leading-4`, `rounded` on the tab and
`rounded-sm` on a mode.

**A mode row** is `flex flex-row w-full border border-transparent
cursor-pointer hover:bg-indigo-50 p-2 gap-3`: a `hero-bolt size-4 text-black
mt-0.5`, then a column whose first line is the title `text-sm font-medium
text-gray-900` **with the method as a badge beside it**, and under it the blurb
`text-sm text-muted-foreground mt-0.5`. No rule between rows.

The build had: tabs in a horizontal row with no glyph tile, "Comming Soon" as
bare gray-400 text, and each mode as a `px-4 py-3 border-t` button stacking
title / method / blurb as three lines with a gray-100 hover. All corrected.

The day + time picker and the "Showing … / Clear" row stay in the right pane
below the modes. They are review finding #23, not live's — live offers no way
to choose the window an analysis runs over.

### Move Tools and Share — second pass, 1 Dec 2026

Re-read both cards off live and diffed against the build node by node. The row
classes now match live's exactly:

    Move  flex w-full items-center gap-3 p-2 text-left transition-colors
          active bg-indigo-50 | other hover:bg-gray-50
    Share flex items-center justify-between px-4 py-2 gap-6
          live hover:bg-gray-100 | disabled opacity-50 cursor-not-allowed

Two things were still wrong and are fixed:

- **icon sizes.** Live sizes its menu glyphs itself: **20px in Move Tools**
  (`size-5`), **16px in Share** (`size-4`). The build let each glyph carry its
  own class, so the menus held a mix of 24px, 18px and 16px marks. Both menus
  now force the size on the wrapper.
- **the share glyphs.** Live does not reuse the bar's `share-07` in the menu —
  it uses **`hero-share`** and **`hero-printer`** at stroke 1.5. The build had
  the bar's share mark and, for Print, its own side-panel glyph. Both replaced
  with the heroicons paths.

Left alone deliberately: live stacks **two** `h-px bg-slate-100` rules between
Move and Recenter View, which reads as a 2px rule and is almost certainly an
empty slot in their template; the build keeps one. And live wraps the Move card
in an inner `bg-white shadow-sm min-w-[200px]`, invisible inside the outer
`shadow-lg`; the build puts the min-width on the card itself.

## The Network View — read off live 1 Dec 2026

Route `/app/analytics/line/network`. The build already matched this closely;
these are the measurements and the four things that were off.

**Frame** (one per jurisdiction level, nested):
`p-6 flex flex-col gap-6 items-start rounded-md shadow-lg border-4
border-transparent`, background alternating **white** / **bg-light-indigo**
by depth. The build matches exactly.

**Level chip**: `bg-white rounded px-3 py-1 border border-gray-300 shadow-lg
inline-flex justify-center items-center gap-2 cursor-pointer text-black`, with
`text-lg font-normal` for "Zone:" and `text-lg font-semibold` for the name.
(Live marks it `cursor-pointer` though clicking does nothing; the build leaves
that off.)

**Substation card**: `w-96 bg-white border-4 border-transparent rounded flex
flex-col shadow-lg` — **384 x 430** with five rows.

- head `px-5 py-4 flex gap-6 justify-between items-center`: name
  `text-black text-xl font-semibold` ellipsised at `w-[275px]` with a hover
  tooltip, under it `text-black text-lg font-normal` "220 kV • 200 MVA", and a
  `lucide-ellipsis-vertical size-6` kebab;
- body `border-y border-gray-300 p-5 flex flex-col gap-4`; a row is
  `flex gap-3 justify-center items-center` — a **black** 24px mask icon,
  `flex grow text-black text-lg font-normal`, then the count chip;
- count chip `w-20 h-8 px-2.5 py-1 border border-gray-300 rounded flex
  justify-center items-center`, value `text-black text-md tabular-nums`,
  **4px radius and no shadow**;
- footer `px-5 py-4 flex flex-col justify-center items-center` holding
  `text-slate-600 text-lg font-semibold` "Show" — an `<a>` to the line view.

Rows, in order: 33 kV Feeders, 11 kV Feeders, 33 kV Substations, DREs, DTs.

**Fixed from this:** the count chip was `rounded-lg shadow-lg` (8px plus a
shadow) and is now live's 4px flat chip; the row icons were gray-700 and are
now black; "Show" / "Hide" were gray-600 and are now slate-600; and the
**git-commit mark was drawn vertical** where live's `git-commit.svg` runs
HORIZONTALLY through the circle — replaced with live's own path on its
27 x 12 viewBox.

**The row marks are now live's own**, pulled from `/images/icons` on
1 Dec 2026 and carried verbatim: `git-commit.svg` (both feeder rows, a
27 x 12 stroked mark), `speakers-03.svg` (33 kV Substations, 23 x 23),
`pills.svg` (DREs, 20 x 25) and `welcome-sign-01.svg` (DTs, 24 x 24). The last
three are **filled** icons, so in this build they take `fill="currentColor"`
and none of the stroke attributes every other glyph here shares — a stroked
stand-in was what made that row read as a different icon family.

### The one divergence that is not a bug — settled 1 Dec 2026

The card renders **384 x 420** here against live's **384 x 430**, and live's
head and footer are 6px and 4px taller. That is not a spacing error: this
build's `index.html` steps the whole type scale down about 2px on purpose
(`text-lg` 16/24 here against live's 18/28, `text-xl` 18/26 against 20/28), so
the module reads smaller while the steps stay the same. Every class in this
document matches live; the glyphs they render are a size smaller. **Muktai was asked and chose to keep the smaller scale**, so this is
settled: it is not a defect and is not to be "corrected" later.

The rule it leaves behind for every future check against live: **compare the
classes, not the pixels.** A height that lands a few px short of live's is the
scale doing its job. Only a differing class is a real finding.

## The report — checked 1 Dec 2026

**The simulation report has no reachable counterpart on live.** The review's six
"Simulation report" screens (Grid Change Log, feeder results, DT details) are
produced inside a scenario after an analysis runs. There is no standalone route
to them — `/app/analytics/line/projects/<id>`, `…/report`,
`/app/analytics/line/simulation/<id>/report` and `/app/analytics/line/report/<id>`
all return **404** — and a simulation's own canvas carries no report control
(its bar is the same five tools). The only way in is to run an analysis inside a
saved scenario, and the only scenarios on live now belong to someone else, so
that was not done.

**Live's one real report is Report > Outages** (`/app/reports/outages`), and
memory already names that module as the pattern for new Electra reports. Its
shell, measured:

- a breadcrumb row, then the page title **outside** any card:
  `text-3xl font-semibold tracking-tight` over `mt-1 text-sm` muted;
  the actions (area picker, owner, Export) sit on the title's right;
- a **date-range chip** under it;
- the table card `rounded border border-border bg-card shadow-sm` — **4px**, a
  1px border and a soft shadow;
- card head `px-6 pt-5` holding `mb-4 flex flex-wrap items-center
  justify-between gap-3`: the list's name ("Outage List") on the left, the
  search on the right;
- `table w-full border-collapse text-left text-sm`; a column head is
  `px-4 py-3 font-medium` — **sentence case, not uppercase**, with sort and
  filter affordances beside the label;
- empty state `px-6 py-16 text-center text-sm` muted;
- under the card `mt-4 flex flex-wrap items-center gap-3 text-sm` carrying the
  count and a note about what the controls apply to.

**Fixed in the build from this:** the title and subtitle were inside the card
and are now above it at live's sizes, with a breadcrumb; the card was
`rounded-lg` and is now `rounded`; the column heads were
`text-xs font-bold uppercase tracking-wider` and are now live's
`px-4 py-3 font-medium` in sentence case; the empty state and the footer note
follow live's. The review's own additions stay — every affected feeder in one
table, worst first, the tinted "N off supply" pill, and every count a button
that opens the assets behind it.

**One conflict worth recording:** live's Outages report **paginates**
("Page 1 · 0 outages", Previous / Next / Refresh), while the Figma report flow
says report tables are one long scrolling list with the count pill carrying the
total. The build follows Figma — no pagination, a count beside the list name.

## Styling pass — 1 Dec 2026

**4px everywhere.** Every `rounded-lg / md / xl / sm / [10px]` in the module is
now plain `rounded`, and `index.html` pins `borderRadius` so `sm` through `2xl`
all resolve to **4px** — a stray utility can no longer reintroduce 6 or 8.
The only exceptions left are `rounded-full` (dots, switches, avatars), the
voltage chip's `rounded-3xl` pill, the cut pill, and one deliberate
`rounded-none` on the analytic tab. This overrides the EDGE Design Library,
which specifies 8px controls / 12px cards: Electra's shipped app is 4px.

**The colour ramps are complete.** `gray-50`, `indigo-50/100/200/300/600/700`,
`warn-*` and `error-*` were being used but never defined, so they fell through
to stock Tailwind — `indigo-50` was rendering as `#EEF2FF` by accident rather
than by choice, across twenty uses. Every shade the module names is now in the
config, anchored on the values measured off live (`indigo-500 #6172F3`,
`light-indigo #F5F8FF`).

**Elevation is blue-gray tinted**, per EDGE: `sm 0 4px 12px #70798F1F`,
`xl 0 24px 48px -12px #70798F5C`. The camera bar's black-tinted shadow, which
came across with the Atmos port, was retinted to match.

## The Layers panel — Atmos's own, 1 Dec 2026

Ported from `src/app/components/map/UnifiedMapControlBar.tsx`, not eyeballed:

- **section head** `padding 12px 16px`, a 14px glyph in `#6172F3`, title
  `12px/700`, subtitle `12px/500` muted, and a **22x22 bordered** close;
- **preset rows**: name `12px/700` over a muted `12px` description, with a
  12px check in `#6172F3` on the active one;
- **search**: a bordered row, `padding 8px`, a 12px glyph and a 12px input,
  placeholder "Search layers…";
- **toggles in a two-column grid**, `gap 12`; each group headed
  `12px/700 uppercase letter-spacing .08em` muted, rows `gap 4`;
- **a row** is a bordered button, `padding 8px`, tinting
  `rgba(97,114,243,.06)` when on, label `12px/500`;
- **the switch** is Atmos's: `22x12` track, 999px, `#6172F3` when on and
  `#EAECF0` when off, an `8x8` white knob at `top 2` sliding `2 -> 12`, shadow
  `0 1px 2px`.

Only the radius departs: Atmos uses 6px there, Electra is 4px.

## Analysis mode and the report — reached at last, 1 Dec 2026

Muktai approved creating one scenario on live. It settled two things.

### Edit Mode is still read-only

A brand-new scenario of our own fires exactly the same events as the old one:
`clear`, `copy_current_url`, `recenter_view`, `set_move_tool`, `toggle_sidebar`,
`update_selected_action`. No relink, no unlink, no configure. The earlier
reading was not an artefact of using someone else's simulation.

### Running an analysis opens a mode nobody had seen

`run_analysis_vra_kdrop` rewrites the URL to
`?mode=analysis&metric=voltage_deviation&analysis_mode=vra_kdrop`, retitles the
canvas card **"VRA Preview - <scenario>" / "Voltage Regulation Analysis"**, and
**grows the bar from 5 tools to 11**:

| tool | action | state |
|---|---|---|
| Move Tools | popover | |
| Share Line View | popover | |
| Line View | `view` | disabled |
| Information | `information` | **disabled** |
| Compare Metrics | `compare_metrics` | enabled |
| Settings | — | **disabled** |
| Time Travel | — | **disabled** |
| **Report** | `display_report` | **enabled** |
| Variable Selection | popover | |
| Analytic Tools | popover | |
| Edit Mode | `edit` | enabled |

A new event appears, `set_metric`. Four of the eleven are disabled stubs.

### The report

`display_report=true` opens a **full-bleed dialog** —
`bg-white rounded-lg shadow-xl w-full h-full overflow-auto`, no max width and
no dimmed backdrop. Head `flex items-start justify-between p-6`: the title row
is `flex items-center gap-3 mb-2` holding `h1.text-2xl font-semibold` **
"Simulations Report"**, the analysis name beside it and a **"KVA - Length
Method"** badge, with the substation under it; on the right a share button, a
**Download** (disabled until a feeder is chosen) and a close.

Two sections, each headed `h2.text-lg font-semibold`:

1. **Grid Change Log** — "No changes made to the network" when the scenario is
   untouched.
2. **Voltage Regulation Analysis Results** — a **"Select a feeder"** picker
   (a plain alphabetical list of ~78 feeders, **no search**), then a table:

   | Parameter | Real grid | Simulated grid | Change | Impact |
   |---|---|---|---|---|
   | Total DT count | 197 | 197 | 0 | No Change |
   | Total DTs capacity | 3473.0 MVA | 3473.0 MVA | 0.0 MVA | No Change |
   | Peak voltage drop | 4.99 % | 4.99 % | 0.0 % | No Change |
   | Peak voltage rise | 0.0 % | 0.0 % | 0.0 % | No Change |
   | Count of DTs with VR > 8% | 0 | 0 | 0 | No Change |
   | Count of DTs with VR > 6% | 0 | 0 | 0 | No Change |

   A dark **View Details** button sits at the section's top right. It opens a
   **right-hand slideover**, "Voltage Regulation Analysis - Results / DT level
   details", with its own Download and a **"Select a variable"** picker — and
   **an empty body until a variable is chosen**.

### What this confirms, and what it means for the build

Three review findings are now verified against the product rather than taken
from the review's text: **R7** (no search over ~78 feeders), **R10** (capacity
labelled MVA while 197 DTs clearly total kVA), and **R12** (the DT details panel
opens blank).

**This build's report deliberately differs.** Live shows one feeder at a time,
which is review finding **R8**; ours lists every affected feeder at once, worst
first, because that is what the review asked for. What live has and this build
does not is the **Real grid / Simulated grid / Change / Impact** comparison per
feeder — a good shape, and the obvious next thing to fold in as the per-feeder
detail behind our overview.

### Live's parameter table, folded into our report — 1 Dec 2026

Each feeder row in the Scenario report now carries **View details**, which
opens live's own table beneath it: **Parameter / Real grid / Simulated grid /
Change / Impact**, over live's six rows.

Getting a "real grid" column needed work this build did not have. Changes
mutate `NODES` in place, so `withBaseline(fn)` inverts every change in reverse
order, takes the figure, then re-applies them in their original order; the
analysis is re-run inside that window, with the same mode and slot as the
scenario run. Verified: opening the table twice returns identical figures, and
a 16 kVA -> 250 kVA edit reads `240.0 kVA -> 474.0 kVA  +234.0 kVA`.

Two deliberate departures from live:

- **capacity is labelled kVA**, not live's MVA. 197 DTs do not total 3473 MVA;
  the MVA label is review finding R10 and is not worth copying.
- **Impact is coloured by meaning, not direction.** A deeper voltage drop reads
  "Worse" in red and a shallower one "Better" in green, where live tags a
  worsening as a green "Increased" — review finding R9. Counts and capacity,
  where more is not inherently worse, stay neutral.

**Peak voltage rise** reads "Not modelled in this base" rather than live's
`0.0 %`: this engine computes drop only, and printing a zero would imply a
figure that was never calculated.

## Canvas marks — polish pass (1 Dec 2026)

Appearance only; geometry, positions and live's measured values are unchanged.

| Mark | Was | Now | Why |
|---|---|---|---|
| Conductor | square mitres and caps | round join + cap | an orthogonal corner reads as a bend, and a wire ends in its joint |
| Joint | r10 grey under r6 white | plus an r3.2 filled core | two flat discs read as a blob; three rings read as a terminal. Filled, so it survives the canvas's CSS scale |
| Pole capsule | 4px flat grey on white | 3.25px edge, #FDFDFE fill, soft blue-grey drop | sits on the canvas instead of being cut out of it |
| Pole, selected | indigo edge only | indigo edge, #F5F8FF fill, 28%-opacity halo ring | the selection is not colour-alone |
| Pole, hovered | no response | edge to indigo-300, fill to gray-50 | the chain answers the cursor like the panels do |
| Pole name | 20px #000 | 20px #101828 with a white halo | EDGE never uses pure black; the halo clears the dot grid |
| Span / feeder / change labels | bare text | white halo via `paint-order` | legible over conductors and the grid without a box |

The drop is one shared `<filter id="sldLift">` on the SVG. Measured at 5 ms to
repaint with 224 filtered capsules, so it is safe on the 206-pole feeder.

## Information pass — 1 Dec 2026

An audit of the module found that the engine knew more than the screen ever
said. Nothing here changes the physics; what changes is what survives the
sweep and what reaches a surface.

**Kept rather than discarded** (`computeFeeder`). `res.carried[id]` is the kVA
rolled up to each node — previously built, used to size the current, and thrown
away. `res.perSpan[id]` is `{ amps, rating, conductor, m, pct, drop }` for every
section, keyed by the node the span feeds. Both roll into `computeAll` as
`byCarried` and `bySpan`. Verified unchanged: 80 kVA on a 33 kV section reads
1.4 A, which is `80000 / (√3 × 33000)`.

**What now reaches a surface**

| surface | was | now |
|---|---|---|
| Pole capsule | name only | name plus its own drop badge, same bands and heat as the DT card. `perNode` had always held it; only DTs were badged, so a feeder could be seen to be bad without it being visible where |
| Span label | `Weasel · 87 m` | adds `· 1.4 / 240 A` (amber at 80 % of rating, red over it) and a second line `carrying 80 kVA`. A DT's service drop is labelled too — it is swept, and was the one section that never said what it was |
| Pole panel | no conductor, no span | conductor, span, rating, carried load, current, drop here, headroom. The headroom figure existed only inside the pole-pick card |
| DT panel | `No. of Consumer Meter: NA` | the modelled figure; the field was hardcoded `null` while every DT carries one |
| Report | six voltage rows | plus **Worst span current**, **Spans over conductor rating** and **DTs off supply** — live's table stops at voltage; the thermal comparison and the off-supply count are this build's |
| Report, legend, analytic menu | no provenance | which run produced the figures (`Voltage Regulation · 18:18`), what it skipped for want of meter data, and whether the scenario has changed since |

**One threshold vocabulary.** The legend banded at 5 and 10 % while the report
counted DTs over 6 % and over 8 % — live's rows — so the same DT could read
green on the drawing and count as a breach in the report. `VR_WARN` and
`VR_BAD` are now **6 and 8**, live's two figures, and every band, badge, legend
and headroom figure derives from them. This supersedes the legend verified
under review finding 19.

**Two corrections found while testing.** A run is now tagged with the scenario's
change count, because the report reads its "Simulated grid" column straight off
the stored run: a change made afterwards left every voltage figure describing a
grid that no longer existed, and nothing said so. And the Impact column gained a
per-row epsilon — a delta of 0.0004 % printed as `+0.00 %` and was still tagged
**Worse**, a figure arguing with its own label.

**Not done, deliberately.** No mark encodes quantity: a 5 kVA DT keeps the same
276 x 116 card as a 100 kVA one, spans keep their constant 64px pitch, and
conductors keep one width. Live's geometry stands; only what it says changed.

### The thermal result, tested on an 11 kV feeder — 1 Dec 2026

Overloaded spans occur in the base without any scenario edit. Expanding the
whole network and running Voltage Regulation gives **23 sections over their
conductor's rating**, and the worst is on **Bas Dayal**, the 206-DT 11 kV
feeder:

| | |
|---|---|
| section | the feeder's own head span, `Squirrel · 93 m` |
| carrying | 4,592 kVA |
| current | **241 A against a 115 A rating — 210 %** |
| checked by hand | `4 592 000 / (√3 × 11 000)` = 241.0 A ✓ |

The pole's panel reads `4592 kVA · 241 A (over its conductor)`, the span label
draws in the error colour with a ⚠, and the report's **Spans over conductor
rating** row agrees with the count of red labels on the canvas.

Unlinking after Pole-3 on that feeder strands 201 DTs, and the parameter table
then reads, against the real grid:

| Parameter | Real grid | Simulated grid | Change | Impact |
|---|---|---|---|---|
| Total DT count | 206 | 5 | −201 | Better |
| Peak voltage drop | **12.23 %** | 0.02 % | −12.22 % | Better |
| Count of DTs with VR > 8% | 132 | 0 | −132 | Better |
| Worst span current | **241 A** | 6.3 A | −234.7 A | Better |
| Spans over conductor rating | **21** | 0 | −21 | Better |

**Peak 12.23 % on Bas Dayal was the recorded baseline figure**, so keeping
`carried` and `perSpan` did not disturb the sweep. Undo restored all 21.
(The conductor-sizing pass below moved this figure; see the new baseline there.)

**One gap this test found and closed.** `SPANLBL` was pushed from
`placeBranch`, which labels a pole's children — so the section between a feeder
and its first pole was never labelled, though the analysis has always swept it.
That is the section carrying the whole feeder's load, and therefore the one
`worstAmps` almost always names: the report said 241 A while the canvas's
largest label read 238 A. `placeChain` now labels it. Labelled spans went
1,607 → 1,625, one per feeder, and the overloaded count went 21 → 23 — two
feeder heads that were over their conductor with nothing on the drawing to
say so.


## Conductors sized from load — 1 Dec 2026

`mkPole` picked a conductor **at random** from the five, with no regard for
what the span carries. That is how Bas Dayal's head, carrying 4.6 MVA, ended up
on Squirrel at **210 % of its rating** — a figure the thermal result reported
faithfully off a network nobody would build.

`sizeConductors()` now runs after `layGeography()` and sets every conductor from
the current its section has to carry, heaviest at the feeder head and tapering
as load drops off behind it. The random pick in `mkPole` stays only so the
seeded stream — and so every name, rating and span length after it — is
unchanged.

**Overloads are kept, but they are earned.** Two mechanisms, both deterministic:

- **growth**: each feeder has grown 1.00–1.59 since it was built (hashed on the
  feeder id), and its conductors were sized for the load of that earlier day at
  80 % utilisation. A feeder that grew little is comfortable; one that grew by
  half runs its head near its limit.
- **never uprated**: 14 % of sections sit one rung below where sizing would put
  them — the ordinary reason a real section ends up over its conductor.

`GROWTH_MAX = 0` and `UPRATE_MISS = 0` give a network with no thermal stress.

**What changed, measured on the whole network expanded**

| | random conductors | sized from load |
|---|---|---|
| Worst loading | Squirrel 241/115 = **210 %** | Rabbit 226/190 = **119 %** |
| Heaviest section | Squirrel (115 A) | Raccoon (240 A), at 241 A |
| Sections over rating | 23 | **12** |
| Sections 80–100 % | — | 60 |
| Bas Dayal, over rating | 21 | **7** |

The conductor mix is 1,571 Squirrel, 13 Weasel, 18 Rabbit, 21 Raccoon, 2 Dog.
That looks lopsided until the loads are read beside it: **1,230 sections carry
under 10 A** — the 1,152 DT service drops and the feeder tails — and only 55
carry more than Squirrel's 115 A, which is almost exactly the 54 sections that
were given something bigger. The sizing tracks the load.

### The baseline moved, as it had to

Replacing random conductors with sized ones changes every impedance, so the
figures this spec quotes for regression are now:

| | was | now |
|---|---|---|
| DTs badged | 1,152 | **1,152** (topology untouched) |
| Peak voltage drop | 12.23 % | **11.46 %** |
| Median | 1.26 % | **2.15 %** |
| DTs over 8 % / 6 % | — | **92 / 116** |

Both moves are the physics one would predict: a **lower peak**, because the
heavily loaded head sections now carry a conductor fit for them, and a **higher
median**, because the many lightly loaded tails that random assignment had
dressed in Dog and Raccoon are now correctly on Squirrel, which has roughly
five times the resistance per km.

## The Layers panel, rebuilt against Atmos

The panel was styled by eye and matched Atmos on nothing. Every value below is
read from this repo's own source — `src/app/components/pages/MapViewPage.tsx`
(`MapLayersLegendPanel` 3029, `ToggleSwitch` 3240, `FilterChip` 3262) and the
resolved tokens in `src/styles/theme.css`.

| | Was | Now (Atmos) |
|---|---|---|
| Width | 480 | **360**, `content-box` |
| Switch | 22×12, indigo `#6172F3` | **32×18**, `#101828` on / `#D0D5DD` off, 14px white knob |
| Switch side | left of the row | **right** |
| Row | bordered button, tinted when on | **label row**, 28×28 glyph tile `#F8FAFC` on `#EAECF0`, 13px/500 |
| Section | bare group, two-column grid | **one card per section**, single column, `0 8px 16px rgba(16,24,40,0.10)`, with a **master toggle** |
| Presets | full-width rows with a check | **999-radius pills**, 12px/600 |
| Header | indigo layers icon, 22px close | no icon, **28×28** close, subtitle 12px `#475467` |
| Expand | bordered buttons | **FilterChip**: 12px, `4px 8px`, 24 high, radius 4 |

The one departure kept: radius stays **4px**, Electra's rule throughout, where
Atmos cards use the same 4 but its chips use 999 only for the preset pills.

Each master toggle turns its whole section off if anything in it is on, and
turns everything on otherwise.

## One thing open at a time

Live and Atmos both keep the right-hand slot to a single occupant — Atmos's own
comment reads *"RIGHT SIDE PANEL — unified, mutually exclusive"*. The build let a
bar popover (Move, Share, Analytic) stand beside an open asset panel. Now any
bar item clears the asset panel, and picking an asset closes the bar item. The
selection itself survives, so closing the popover brings the asset panel back.

## The two bars, sized to Atmos

Both read from `src/app/components/pages/MapViewPage.tsx`.

**Camera bar** (`CameraPopover`, 2784): card radius **4**, padding **6**,
gap **8**, shadow `0 8px 32px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)`;
buttons **40×40**, radius **4**, 18px glyphs, colour `#344054`, hover `#F8FAFC`,
pressed `#101828` at 10%; rule **1×24**, margin `0 2px`. **52 high.**
Groups follow Atmos's own order — down/up, left/right, zoom in/out — then
Reset. Atmos's rotate, tilt and altitude pairs stay out: this canvas is a flat
diagram, so they would be dead controls.

Two departures here. The radii: Atmos uses 10 on the card and 6 on the buttons,
where this build uses **4 throughout**, its own rule. And the gap is **8**, not
Atmos's 4, to match the tool bar below it.

**Tool bar** (floating toolbar, 1008): card radius **4**, padding **8**,
gap **4**, shadow `0 4px 24px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)`;
buttons **40×40**; rule **1×28**. **56 high** — this is a departure from live,
whose bar is 80 (56px buttons on 12px padding).

**Both bars now show on the Network View**, which live leaves bare. The network
screen pans and zooms like any other, so the camera bar applies to it. The four
tools that need an open line — Edit Mode, Change log, Analytic Tools, Layers —
are left out there rather than shown dead.

## One feeder open at a time

Expanding a feeder now collapses the others and everything hanging off them, so
the drawing never fans out across eleven lines at once. Live expands without
limit. The camera does not move when a feeder opens: refitting the view to the
new branch zoomed out far enough to shrink every card to a hairline.

## The tool bar's glyphs, set to one optical size

They were drawn at whatever size each source icon happened to be. Measured with
`getBBox` inside the shared 24 viewBox, the ink ran from 15 to 20 units, and
`clipboard` was rendered in a 20px box while the other six used 24 — so it read
noticeably smaller and `dataflow`, `share` and `bezier` noticeably larger.

Each glyph now carries a `transform` that scales its **larger dimension to 18**
and centres the ink on (12,12), with `stroke-width` divided by the same factor
so every stroke still renders at 2. Verified in the browser: all seven measure
18 on their long side.

| glyph | ink was | scale |
|---|---|---|
| navigate | 19.23 × 19.23 | 0.936 |
| share | 18 × 20 | 0.900 |
| dataflow | 20 × 20 | 0.900 |
| bezier | 20 × 14 | 0.900 |
| clipboard | 14 × 19, in a 20px box | 0.947, box 24 |
| indent | 18 × 16 | 1.000 |
| layers | 18 × 15, sitting 1.5 high | 1.000, nudged down |

Gap between tools went 4 → **8**, with the rule's margin 4 → 2 so the group
break still reads as wider than the gap. The bar stays **56** high.

## Check against live — 7 Dec 2026

Live would not open: `jvvnl-electra.edgehq.in` serves a Sign In page and the
browser pane holds no session cookie, so this pass is against the live values
already recorded in this file, not a fresh read. The items marked **needs a
live read** below are the ones that pass could not settle.

### The line view's title card — NOT a bug

Live heads the canvas with one; this build does not, and that is **a decision,
not drift**. Muktai has asked for it removed more than once. The header already
names the jurisdiction, and the card ate the top-left of the drawing. I misread
its deletion in `d90a86d` as accidental and restored it on 7 Dec; it has been
taken out again. **Do not reinstate it from a live comparison.** The L2 view
keeps its own card ("Substation SLD"), which was never part of that call.

### Still true, re-checked in source

The staircase constants are unchanged and still live's: `step 64`, `tap 64`,
`cap 12`, `poleDrop 116`, `drop 128`, `sibGap 48`, `cardGap 48`. Move Tools is
still live's two rows (Move, Recenter View) now that zoom lives on the camera
bar. Share still disables Print Line View.

### Departures from live now standing — all deliberate

| | live | this build |
|---|---|---|
| tool bar | 80 high, 56px buttons | **56 high, 40px buttons** (Atmos) |
| tools on it | five | **seven** — Change log and Layers are the review's |
| camera bar | none; zoom sat in Move Tools | **a bar of its own** (Atmos's) |
| Layers panel | none | **Atmos's**, from review #14 and #19 |
| expanding a feeder | no limit | **one feeder at a time** |
| Network View | no bar at all | **both bars** |
| joint mark | `r=10 #98A2B3` under `r=6` white | **three circles**, from the polish pass |

### Needs a live read

The chrome changed a lot since the 1 Dec pass — the Layers panel, both bars,
the glyph sizes, the analysis and report work. None of that has been held up
against live since. Sign in and this can be finished.


## Live read, 7 Dec 2026 — the full pass

Signed in at last and read `/app/analytics/line/substation/…` for
VSS@[132 KV GSS BANSUR], the same substation this fixture mirrors.

### Matches live, measured

| | live, 7 Dec |
|---|---|
| Move Tools | `min-w-[200px]`, rows `flex w-full items-center gap-3 p-2`, active `bg-indigo-50`, 40px icon box, `size-5` glyph. **Move, Recenter View** |
| Share | `flex flex-col py-2`, rows `px-4 py-2 gap-6`, hover `gray-100`, `size-4` glyph `text-gray-600`, label `text-sm font-medium text-gray-700`; **Print disabled** `opacity-50 cursor-not-allowed` in gray-400 |
| Analytic | "SLD Modes" over "Select an analysis to run"; Analytics / Monitoring **"Comming Soon"** (live's own spelling, which this build carries verbatim); both modes with their methods and descriptions |
| asset panel | `w-[480px]`, body `px-4 py-6 flex flex-col gap-6`, cards `flex flex-col gap-4 border border-gray-200 bg-white px-4 py-4` |

### Divergences found

1. **Panel edge.** Live carries no left border: it lifts off the canvas with
   `shadow-[0_0_12px_4px_rgba(112,121,143,0.12)]`. This build had
   `border-l border-gray-300`, which reads as a seam. **Fixed.**
2. **Panel section cards.** Live uses `rounded-xl` — **12px**, not 4. This
   build uses `rounded`. **Settled 7 Dec: hold 4px.** It is this build's rule
   throughout, so the line view's one 12px card is logged here as a known
   divergence and left alone. Note this makes "the shipped app is 4px
   everywhere" too strong a claim — true of the map screens it was read from,
   not of this card.
3. **Recenter view button.** Live pins one bottom-right: `BUTTON` 50×36,
   `rounded-md`, `lucide-crosshair size-4`, `title="Recenter view"`. This
   build drew none — `recenterBtn()` was defined and never called. **Settled
   7 Dec: no third control.** The camera bar's Reset view and Move Tools'
   Recenter View already do it, so the dead function is deleted; `recenter`
   stays a live `data-act` from those two places.

### Departures confirmed by measurement

Live's bar: wrapper `absolute bottom-5 … gap-1.5 z-[5]`, card `p-3 gap-1.5
rounded` standing **80–84 high**, buttons `size-14 p-4` = **56×56** at radius 4,
active `bg-indigo-500 text-white`, disabled `pointer-events-none opacity-50`,
divider `w-[1px] h-[60px] bg-gray-200`, **five tools**. This build runs 56 high
on 40×40 buttons with an 8px gap and seven tools — the Atmos sizing asked for.

Live's tool glyphs are **CSS masks in a uniform `size-6` box**
(`mask-image:url('/images/icons/navigation-pointer-01.svg')`), so live has the
same uneven-ink problem this build just corrected. Normalising every glyph's
long side to 18 is therefore a deliberate improvement on live, not a match to it.

Also still true: live has no camera bar, no Layers panel and no change log, and
its popovers sit at `mb-6` where this build uses `mb-[76px]` to clear the
camera bar.

## The December feedback pass — 7 Dec 2026

Changes made from Muktai's direct feedback, not from the written review. All of
them are on the review page (https://claude.ai/artifact/TBmFis1wEtFdMj4rxaynBN)
with screenshots, under "From your feedback".

- **Layers panel** rebuilt value for value from `MapLayersLegendPanel`.
- **Both bars** on Atmos's geometry: camera 52 high, tool bar 56, 40x40 buttons,
  radius 4 and gap 8 throughout (this build's rule, not Atmos's 10/6 and 4).
- **One tool lit at a time.** Move Tools was hardcoded on, so it stayed lit
  underneath everything. `lit = barTab || (EDIT ? 'edit' : 'move')`.
- **Glyphs** scaled so every long side is 18, stroke-width divided by the same
  factor. Gap 4 -> 8, rule margin 4 -> 2.
- **White on white.** Every grey *surface* is gone -- the asset panel's tab
  strip, its left border, the change log panel, the report body, the table
  heads, the analytic footer, the Layers glyph tiles. Greys that remain are
  hover and disabled states only.
- **No title card**, and a small simulation chip top-right at `top-4` instead,
  level with the jurisdiction control.
- **One feeder open at a time**, with no refit (refitting shrank every card).
- **Both bars on the Network View.** Known cost: at short window heights they
  float over the cards and can cover a card's Show footer.

### A bug this pass introduced and fixed

The white-surface patch emitted `' + SH + '` into app.js, referencing a variable
that only existed in the patch script. `node --check` passes on it -- the syntax
is valid -- so it took a browser run to catch: `panel()` threw a ReferenceError
and the asset panel silently stopped opening. **`node --check` proves syntax, not
that identifiers resolve.** Load the page after any patch that builds markup.

## The overlapping cards — found, 7 Dec 2026

Reported from a screenshot showing pairs of DT cards with the same name sitting
almost on top of one another. Measured rather than guessed, by laying out every
card and testing all pairs for intersection.

**The current build does not do it.** Across 22 distinct expansion states, up to
**207 cards over 90 poles**, zero intersecting pairs.

**The pre-accordion build does, from the second feeder onward.** At `0516881~1`
the first overlap appears at 33 cards and reaches 143 pairs at 1,153 cards. Every
pair has:

- **different node ids** — nothing is drawn twice;
- **the same name**;
- **dy = 0** and **dx = 8**.

So it is two feeders' chains laid over each other, 8px apart: the fixture carries
a duplicate DT record per feeder for the same physical lateral, and before "one
feeder open at a time" both chains drew at once. The accordion keeps it off the
screen; the duplicate records are still in the data.

**How to apply:** this is a data duplication, not a layout fault. Do not go
looking for it in `placeBranch` — the packing is correct, and the measurement
above is the way to re-check it.

**Muktai's call, 7 Dec 2026: leave the data alone.** The duplicate DT records
stay as they are; "one feeder open at a time" is the fix. Do not de-duplicate
them and do not raise it again — if a later check finds two same-named DTs on
different feeders, that is the fixture, not a fault.

## The DT card's vertical rhythm — 7 Dec 2026

The card is the 276x116 foreignObject inset by its outer padding.

Corrected again the same day: the card was `px-3 py-2`, so the text sat 12px
off the sides but only 8 off the top and bottom, which still read as crammed.
It is `py-3`, and the 4px is paid for out of the line gap (8 -> 6).

| | plain | moved |
|---|---|---|
| outer padding | `p-4` | `px-4 py-2` |
| visible card | 244 x 84 | 244 x **100** |
| card padding | `px-3 py-3` | `px-3 py-3` |
| text room (less 2px border, 12px `py`) | 56 | 72 |
| content | 26 + 6 + 24 = 56 | 26 + 6 + (24 + 2 + 14) = 72 |
| overflow | 0 | 0 |

Measured in the build, both kinds: padding **12 / 12 / 12** top, bottom and
left — **12px on all four sides** — kebab 0px off the card's centre, card
centre 0px off the joint. The content fills the remainder exactly, so a change
to any line's size or the gap must be taken back out of the other.

The third line used to be a peer in the `gap-2` column, which made the content
86 against 64 of room — a **22px overflow**, with the name on the top border and
the note on the bottom. It is a caption 2px under the voltage now.

The name takes the column's full **184px**. Live clamps it to 143, which on this
card clipped a name 41px before it had to.

**How to apply:** if a fourth line is ever added, redo this table first. Do not
change `DTB.h` (116) — the tap pitch is built on it; change the outer padding.

## The panel tab strip — 7 Dec 2026

Reported as "tab background has to be white and not grey". Two causes, both
real:

1. The strip carried `shadow-[0_2px_8px_0_rgba(112,121,143,0.12)]`. On a white
   panel that is a band, not a lift.
2. **Nothing was selected.** `goto()` set `panelTab = 'Summary'`, which is not
   one of the three tabs (`General`, `Tech`, `Connections`), so no tab lit —
   three identical items with no state, which is most of what read as grey.

Now: the strip is plain white with no fill, shadow or rule, and the **active**
tab carries the only mark — `0 1px 2px rgba(16,24,40,.06), 0 2px 8px
rgba(112,121,143,.16)`, set **inline**. The arbitrary Tailwind class was
computing to `none` in the browser, so an inline style is what makes it
dependable. `goto()` rests on `General`, which owns the Summary block.

**How to apply:** on a white panel, a container that needs to be seen is wrong;
mark the selected child instead.

## The report's off-supply list — 7 Dec 2026

Muktai: "below table should be end to end."

`reportListCard` was the only thing in the Scenario report wrapped in
`max-w-5xl mx-auto`. The Affected feeders table above it is full width, so the
expanded list sat inset on both sides and read as a separate, lesser panel
rather than as the same list, opened. The cap is removed.

Measured after the change, at 1440 x 900:

| Card | Left | Right | Width |
|---|---|---|---|
| Affected feeders | 145 | 1285 | 1140 |
| Off supply · 33 kva Holawas | 145 | 1285 | 1140 |

Flush on both edges. Nothing else in the report carried a width cap, so this
was the only place it applied.

## Load Flow reads 0.00% on 33 kV feeders — checked, not a fault

Raised on 7 Dec because a Load Flow run badged every node on screen 0.00%.
Both runs were dumped feeder by feeder and the engine is sound:

| Run | Feeders | DTs | Peak drop | Median | Skipped |
|---|---|---|---|---|---|
| Voltage Regulation | 19 | 1,152 | 11.46 % | 1.91 % | — |
| Load Flow, 2026-12-07 12:00 | 15 | 1,140 | 4.53 % | 1.35 % | 4 |

The feeder on screen was **33 kva Holawas**, a 33 kV feeder. Every 33 kV feeder
in the fixture lands between **0.003 % and 0.014 %**: 8–15 DTs totalling
240–544 kVA, drawing 2–6 A at 33 kV. The 11 kV feeders, with 91–206 DTs, drop
1.95–4.53 %. The physics is right; `toFixed(2)` simply cannot show a figure
that small.

**Known, not fixed:** on a 33 kV feeder every badge therefore reads `0.00%`,
and a reader cannot tell "negligible" from "not computed". Left alone pending
a decision — changing the precision would change every badge on the canvas.

## Three marks corrected — 7 Dec 2026

**The pole's drop badge.** It sat below the pole's name at `it.x + 24`, which
is exactly the capsule's right edge — so it touched the pole, and the pole's
first tap leaves the capsule at that same height, so the conductor ran through
the badge. It is drawn **above** the name now, left edge aligned with it, 7px
of air between. The only thing near that spot is the riser, drawn at the
capsule's own x.

**The cut chip.** The pill was a `<rect>` sized `30 + text.length * 7.6` — a
guess at the rendered width, usually wrong, and on `Cut: Pole-3 → Pole-4 · 9
DTs off supply` it over-ran the text and left a blank stretch at the pill's
right end. It is a `foreignObject` holding an inline-flex pill, so it measures
itself and is exactly as wide as what it says. The box is laid out from the
right (`justify-content:flex-end`, 560 wide) so the pill's right edge still
lands 12px short of the cut.

**The moved card's note.** Measured, the card was already right: column inset
13px top and 13px bottom, 74px of content in 96px of room. The complaint was
optical — at `line-height:14px` the note's line box hugged its glyphs, so the
gap below read tighter than the gap above, where the name's 28px line box adds
leading. Note leading is **16px** now; the column grows 72 → 74 and still fits.

## Screens are captured headlessly — 7 Dec 2026

Every screen in the review doc is taken by `scratchpad/capture.mjs`, a
Playwright script driving `localhost:4181` through Chrome at **1440 × 900,
deviceScaleFactor 2**, written out as JPEG q92. The browser pane downscales a
1440-wide viewport to its own 800px frame, which is why the earlier captures
looked soft. Close-ups are `page.screenshot({ clip })` around a measured
element rect, not crops of a downscaled frame.

The script is reproducible: `node capture.mjs` re-shoots all 29, or
`node capture.mjs 14-report-list` re-shoots one.

## Voltage figures: one formatter, significant digits — 7 Dec 2026

Muktai's call: add precision. `pctText(v, space)` now serves every drop figure
— DT badge, pole badge, asset panel, report parameter table, report list.

| Rule | Output |
|---|---|
| exactly 0 | `0%` |
| v ≥ 0.1 | two decimals — `1.91 %`, `4.53 %`, `11.46 %` |
| v < 0.1 | **two significant figures**, trailing zeros trimmed — `0.05%`, `0.012%`, `0.0032%`, `0.00047%` |

Significant figures rather than more decimals everywhere, so a badge never
grows wider than it has to: only the small values need the extra digits, and
two of them is enough to rank one node against another.

The report's epsilon for "Peak voltage drop" drops **0.005 → 0.0005** to match.
At two decimals a 0.004 change was genuinely below the column's precision; now
the column prints it, so the threshold has to follow or a visible change would
be tagged as none.

Verified on the running build, 33 kva Holawas after a Voltage Regulation run:
pole badges read 0.0047 / 0.0078 / 0.0093 / 0.012 / 0.013 %, rising with
distance from the source, and the DTs hanging off them 0.0051 to 0.013 %. At
two decimals every one of those was `0.00%`.

## Icon audit — 7 Dec 2026

Muktai: "icons are hidden again, do a complete check." Done two ways.

**By name.** `glyph()` ends in `return m[name] || ''`, so an unknown name
renders nothing, silently. Instrumented in a scratchpad copy and driven through
every screen — network view, line view, all four bar tools, the analytic card,
the camera bar, three asset panels across all three tabs, edit mode, the pole
picker, after a move, after a cut, the change log, affected feeders, the report,
its list and its detail card. **38 distinct names requested, 0 unresolved.**
The same pass looked for empty `<svg>` elements and for icon-shaped buttons
carrying no svg at all: **none.**

**By rendered size.** The real fault. Icons inside the canvas sit in
`foreignObject`, so the pan-zoom transform shrinks them with the drawing. At the
fitted zoom (scale **0.371**) the painted ink was:

| Icon | Before | After |
|---|---|---|
| Toggle `plus` / `minus` (filled bars) | **0.69 CSS px** | **1.49** |
| DT card kebab `dots` (1-unit stroked rings) | ~0.74, ring and gap both | **1.41** solid |
| Substation card rows `git-commit` (stroked) | 0.66 | 0.66, checked legible |

0.69px of black antialiases to pale grey, which is why the toggle read as an
empty square. `plus`/`minus` go to a `w-5` box with 4.8-unit bars; `dots`
become solid circles at r1.9 instead of 1-unit rings. The stroked line icons in
the substation card were left alone — measured thinnest at 0.66 but verified by
eye at that zoom, and a thin stroke is their design.

**Measure painted geometry, not `strokeWidth`.** The first probe read
`getComputedStyle(shape).strokeWidth` for every shape, which defaults to 1 even
on fill-only shapes — so it reported the plus as 0.25px before and 0.31px after
a change that actually tripled its ink. Decide by whether `fill` is `none`:
filled rects measure by their own width/height, circles by diameter, and only
stroked shapes by stroke width.

### Every other icon in the app — checked 7 Dec 2026, clean

Muktai: "check all other icons across the app too." A second harness,
`iconaudit.mjs` / `icontriage.mjs`, walks **every `<svg>` in the document**, not
only the canvas ones, across 25 screens, and classifies each as EMPTY, ZERO,
INVISIBLE, NO-ICON, CLIPPED, CONTRAST or THIN. Ink floor 0.9 CSS px in the
chrome, 0.6 in the canvas; contrast flagged below ratio 1.6 against the nearest
opaque background.

**Result: no chrome icon anywhere is empty, zero-sized, unpainted, horizontally
clipped, or low-contrast.** The rail, the header, the six bar tools, the search
and jurisdiction panels, all three asset panels across all three tabs, edit
mode, the pole picker, the change log, affected feeders, the report and both its
cards are clean.

**The first run's 27 findings were all artefacts of my own rules.** Worth
recording, because the same three traps will catch the next check:

- **21 THIN.** Taking the smallest bounding-box dimension of a complex filled
  `<path>` is not an ink measurement — a tick or a chevron has a legitimately
  narrow bbox in one axis. Several flagged "icons" had boxes of 890, 1366, 2255
  and 4005 px: whole canvas and mini-map SVGs, not icons. Rule: only consider
  an svg under **64 CSS px**, and never min-bbox a `<path>`.
- **A `<line>` reported 0 px of ink "(fill:line)".** A line has no fill; it
  paints by stroke. Every horizontal rule in the app tripped this. Rule: lines,
  polylines and paths are measured by stroke only.
- **5 CLIPPED.** All vertical overflow of a vertically scrolling container, in
  other words icons scrolled below the fold, plus canvas icons panned past the
  viewport edge. Rule: check clipping only outside `.pz`, and only along the
  axis the container does **not** scroll.

With those three corrected, the sweep returns **10 findings, all the same two
canvas glyphs, all on the whole-network fit**: boxes of 2.67–3.2 CSS px at
scale 0.167 and below. Not a drawing fault — at that zoom the entire DT card is
37 x 5 px, so no glyph and no label is legible. Measured across the range: at
the fitted **line** view (scale 0.371) the toggle svg is 7.43 px with 1.49 px of
ink and reads; zoomed out six steps (scale 0.097) it is 1.95 px, as is
everything around it. **No change made** — the icons are not hidden, the view is
small.

## "I can't see the bottom bar" on the landing page — 7 Dec 2026

Muktai, from a cropped screenshot of the jurisdiction landing page: "is there a
glitch here, I am not able to see the bottom bar."

**There is no bar missing. The dock is not drawn on that page, by design.**
`toolbar()` returns an empty string unless the view is `sld` or `l2`
(`app.js:3228`), with the reason recorded beside it: the jurisdiction grid is
dense, a second floating bar covered a card's Show footer, and **live shows no
bar there at all**. The landing page gets `cameraBar(true)` alone
(`app.js:3582`).

**Reproduced to the pixel.** The screenshot's chrome renders at exactly 2x this
build's CSS sizes, so it is a 2x capture of a **708 x 457 CSS viewport**.
Rendered at that size, the camera bar lands at **385-437** — the screenshot's
own position, with its correct 20px gap — and the white rounded strip below it,
which reads as the top of a second bar, is a **substation card** cut by the
bottom edge. Same width, same centring, because the cards and the bar are both
centred on the canvas.

So the camera bar was never cut off, and the dock below it was never there.

**Open question, not a defect.** Whether the landing page *should* carry the
dock is a design decision. It currently follows live. Raised with Muktai.

### The `100dvh` change, and what it was really for

While chasing this I read the screenshot as a `100vh` overshoot and changed the
shell to `100dvh`, gated on `@supports`, in `index.html`. **That diagnosis was
wrong** — the arithmetic that seemed to support it assumed a 443px viewport, and
the true height is 457.

The change is **kept**, on its own merits rather than as a fix for this:
`100vh` is the largest the viewport gets and ignores a browser's overlaying
chrome, so a bottom-anchored bar can genuinely be lost on a mobile browser.
Verified to cost nothing here — 1440x900, 1416x886, 1280x720, 800x500, 708x443
and 652x821 all still report a 20px gap with every bar on screen. It is hygiene,
not a repair, and nothing observed in this build needed it.

**For next time:** before reasoning from a screenshot's geometry, find the
viewport that reproduces it. Two sizes 14px apart told completely different
stories, and only one of them was true.

### The dock on the landing page — added 7 Dec 2026

Muktai's call, after the finding above: **put the dock on the jurisdiction
page.** A departure from live, which shows no bar there at all, and a reversal
of this build's own earlier decision. Both recorded rather than quietly undone.

**All seven slots, six disabled.** Every tool but Move Tools needs a line to act
on — Share, Edit Mode, Change log, Analytic Tools and Layers all render behind
`isSld`, and Line View is disabled everywhere already. A short three-slot bar
would change width and position the moment you opened a substation; the full
dock stays put and lights up as you go deeper, so it reads as one control rather
than two. Move Tools is lit, which keeps the camera bar above it, exactly as on
the line view.

**The reason it was left off is handled.** The old comment said a second bar
"covered a card's Show footer". `networkGrid()` now ends in `padding-bottom:
152px` — the column is 56 (tools) + 8 + 52 (camera) = 116, sitting 20 off the
bottom, plus 16 of air. The standalone `cameraBar(true)` is gone; the camera bar
is a row of the dock's column on every view now, so the two can no longer drift
apart or collide.

**Verified** at 1440x900, 1416x886, 1280x720, 708x457, 708x443, 652x821 and
1600x1000, on the landing page and after entering a substation: the column is
116 tall with a **20px gap on every one**, one live tool on the landing page and
six after. `node --check` clean.

**One honest limit.** The dock floats over a canvas that pans, so a card can
still end up beneath it — that is what a floating dock means, and the line view
has always behaved this way. The 152px only guarantees the grid's **last** row
is clear. Measured on first landing: the non-live cards' grey Show labels can
sit under the dock at tall viewports; **the one live card's Show button does
not**, at any size tested. It is off to the right of the fold on first landing
and reached by panning, which was true before this change too.

---

## CORRECTION: live's Edit Mode is not read-only — 24 Dec 2026

**The "Edit Mode on live — read 1 Dec 2026" section above is wrong, and the
"Edit Mode is still read-only" section with it.** Both say live's simulation
mode has no relink, no unlink, no reconfigure, no change log and no report, and
that this build's edit mode is therefore *ahead* of live. It is not. It is
behind live, and differently shaped.

The evidence is a comparison page, "SLD design comparison"
(`claude.ai/artifact/LNyWuesVh82N3EBboHEDwb`), which carries screenshots of the
live product. Read from those screenshots directly:

- **The DT panel in Edit Mode carries five action icons** — Edit (pencil),
  Configure, Add (+), Detach, Network — above the General / Tech / Connections
  tab strip. This build draws no such row.
- **Edit opens a form, and the form has a Submit button.** The captured form
  (DT "RAMSWAROOP DEALER KE GHAR KE SAMNE BASDAYAL") shows a required **Phase**
  radio group (1 Phase / 3 Phase), **Incoming Voltage** 11 kV, **Outgoing
  Voltage** 230 V, a required **Select Phase**, and **Submit**.
- The page describes the form as **two steps**: step 1 phase, phase connection,
  power rating and consumer class; step 2 **load level**. Each step is saved
  with its own Submit.

### What this build does instead

`app.js` draws two rows of chips in the edit card — **Rating** (the `RATINGS`
list) and **Phase** (1 / 3) — and each chip **saves on click**. There is no
form, no Submit, no step 2. The strings `consumer class`, `phase connection`
and `load level` do not occur anywhere in `app.js`; `load level` is absent from
all 243 KB of it. Live's five load levels, 10% to 110%, have no counterpart here.

### Provenance, stated plainly

The comparison page attributes its editing, link, unlink, add, undo and report
captures to **"our simulation test in November"**, and only its search, analysis
and DT-panel captures to a live viewing on **24 December**. So the two-step form
is evidenced by screenshots of live, but the *date* at which live looked that way
is November by the page's own account — which is **before** the 1 Dec reading
that recorded the opposite. One of the two observations is mistaken about what it
was looking at. The screenshots are the harder evidence, so the correction stands;
the date is the part still to settle, and **it has not been checked against live
from this machine** — `jvvnl-electra.edgehq.in` requires a sign-in this machine
does not have.

Do not treat the 1 Dec sections as describing live until someone re-reads live
with an account that can open Edit Mode.

## The rework pass — 24 Dec 2026

Acting on the SLD design comparison: nine "Still to do" items, six reported
bugs and ten comments for the design team. What follows is only the record of
where the build now **departs from live**, or shows a figure that is **not
live's**. The rest of the pass matched live more closely and needs no entry.

### "One feeder open at a time" is withdrawn

The section of that name above recorded live as expanding without limit, and
the build as collapsing the others anyway, to stop the drawing fanning out.
That limit is gone. Any number of feeders may now be open, which is live's
behaviour, so the build no longer departs from live here.

What replaced it is **not** live's: every pole carries its own collapse
toggle, and a collapsed pole reads "N DTs" so the hidden count stays visible.
Live has no per-pole toggle. This was taken as the smaller departure — it
answers the same crowding problem without overriding what the planner asked
to see.

### Figures that are not live's, and say so in the product

Each of these is marked in the interface itself rather than left to look
authoritative:

> **Three of these four were overtaken on 30 Dec 2026** and are struck through
> below. Left in place, not deleted: this section was cited while the gaps were
> real, and a reader who meets it needs to know it has moved on. Checked
> against the build on 30 Dec.

- ~~**Consumer class.** The list is empty with a note.~~ **Superseded:** the
  nine Rajasthan tariff categories are in the edit form, and the panel row live
  does not have is gone. See "Dummy data" and "The panel had five rows live
  does not have".
- ~~**Load level.** 10% and 110% are live's; the middle three (35, 60, 85) are
  evenly spaced and flagged as derived.~~ **Superseded:** live's own five are
  in the build -- 10 Very Low, 50 Moderate, 90 Very High, 100 Peak,
  110 Overload. The guess is gone, and so is the disclaimer that went with it.
- ~~**Configure.** Drawn as the second of live's five icons and disabled.~~
  **Superseded:** Configure opens the load level form, which is what live puts
  behind it.
- **The pole picker's map.** It does not claim to be live's From/To picker.
  It answers where the candidate poles are, using the same projection as the
  mini map. Matching live's picker is still open.

### Removed because it was never live's

**Colour by feeder.** The build had a Layers → Styling toggle giving each
33 kV feeder its own hue. Live colours lines by state, not by feeder, and the
hues collided with the voltage bands. The toggle, its handler and its URL
parameter are gone; lines stay grey.

### The node capsule's radius is a reading, not a measurement — 30 Dec 2026

The capsule that carries a feeder or pole name on the drawing was
`rounded-3xl`: 24px on a box 53px tall. That is neither this module's 4px card
radius nor a true pill, which would need 26.5px there. **No capture records
live's radius for this card**, so it could not be checked.

Changed to `rounded-full`, on this reading: live draws these nodes as
capsules, its pole being a rect of width 24 at rx 12 — rounded to half its
width — so the pill exception fits better than the card radius. It moves the
corner 2.5px.

If a capture ever shows live's own value here, this is the first thing to
correct, and nothing else depends on it.

### Pure black is live's, and EDGE forbids it — 30 Dec 2026

EDGE's rule is "never pure black" for text. Live uses `text-black` throughout:
the DT card name, the panel's values, the substation card title and subtitle,
the share rows, the feeder count. 59 elements render `#000000` on the landing
page alone.

**Live wins.** The whole point of this build is to mirror live, and the review
never raised black text. Recorded here so nobody "fixes" it against the design
library without knowing it is a deliberate match — the same situation as the
4px radius, where the shipped app and both Figma files disagree.

Everything else came back on-token when checked on 30 Dec: every text,
background and border colour on the landing page, the line view and the asset
panel is in the declared ramps, and every shadow is blue-grey. Three things
were corrected to get there — two inline bar shadows that used
`rgba(0,0,0,0.12)`, the `slate` ramp that was never declared and so fell
through to stock Tailwind, and the focus ring at 3px where EDGE specifies 4px.

### Still unread, and why

**Two of the six below are now answered** — what Configure opens (the load
level) and the three middle load levels (live's own five) — both on 30 Dec.
The remaining four, and what to capture for each, are in
`LIVE-CAPTURE-LIST.md`.

M4's date control, live's own Simulations Report layout, its From/To picker,
~~what Configure opens~~, the consumer-class list and ~~the three middle load
levels~~ are all screens on `jvvnl-electra.edgehq.in`, which needs a sign-in
this machine does not have. They are open, not decided.

### One threshold vocabulary — ruled 30 Dec 2026

The build presents **6% and 8%** everywhere — legend bands, badges and
report rows — as recorded in the information pass above.

Live itself is **not** consistent: its report counts breaches at 6% and 8%,
while its drawing bands at 5% and 10%. The same DT can be green on live's
canvas and a breach in live's report.

**Ruling: 6% and 8%. The build is already right; nothing changes.**

Two reasons, in order of weight.

The first is consequence. The report's figures are the ones that get counted,
exported and carried upward — they are what a planner reports and is answered
for. The drawing's bands only colour a shape on screen. When one number has a
consequence and the other does not, the one with the consequence sets the
vocabulary, and the other follows it.

The second is the shape of the two pairs. 6/8 is the narrower band: it turns
amber later than 5/10 and red *sooner* (8 rather than 10). A DT at 5.5% stops
being a distraction; a DT at 9% stops being merely amber and is called what it
is. For a planner deciding where to spend a crew, flagging the severe case
earlier and the mild case later is the better trade. 5/10 gets this backwards
at both ends.

**Scope of this ruling.** It binds this build only. Live's own drawing still
bands at 5/10, so live remains inconsistent with itself until someone with
access changes it. That is an Electra change, not a design one, and it is the
one part of this that still needs raising with them.

### Item 8, the Network View breadcrumb — stays rejected, 30 Dec 2026

Rejected on 30 Nov because nesting is how the product shows jurisdiction. The
question was whether that still held after this pass. **It holds, and more
firmly than before.**

M3 rebuilt the Network Directory as a right drawer carrying five boxes — zone,
circle, division, subdivision, TRANSCO substation — and scoping now prunes the
drawing to the chosen substation. Those five boxes *are* a statement of where
you are in the hierarchy, and unlike a breadcrumb they can be changed in place.
Adding a breadcrumb would make the jurisdiction path the third thing on screen
saying the same sentence, after the nesting and the drawer.

The original objection was duplication. This pass added a second
representation, so the case for a third is weaker, not stronger. Item 8 stays
out, and should be closed rather than carried forward as pending.

### The six live-only items are not a decision

Listed under "Still unread" above. They are **not** judgment calls and no one
can rule on them from here: what live's date control does, how its Simulations
Report is laid out, what its From/To picker looks like, what Configure opens,
which consumer classes exist and what its three middle load levels are, are all
facts to be read off a screen.

### Dummy data, ruled 30 Dec 2026 — the prototype should look real

**This reverses what the first version of this section said.** It held that
nothing should be filled in with a plausible value. The call was the user's and
it went the other way: this is a prototype, it is shown to people, and a form
full of empty pickers and amber apologies reads as broken rather than as
careful. Blanks were costing more than they were protecting.

So the gaps are now filled with plausible values, and **the product no longer
hedges in its own interface**. What was added:

| | |
|---|---|
| Consumer class | The nine tariff categories a Rajasthan DISCOM bills under — Domestic, Non-Domestic, Agricultural, three Industrial, Street Lighting, Water Works, Mixed Load. In the edit form only; live's panel has no such row |
| Phase connection | Every 1-phase DT in the fixture now carries R-N, Y-N or B-N |
| Commission year | 2004–2024 |
| DT mounting / type / ownership | Plinth, Pole, Platform / Conventional, CSP, Compact / DISCOM, Consumer, REC |
| Type of area | Urban, Rural, Industrial |
| Feeder type, ground clearance, crossings, joints | Overhead, Underground, Mixed; 5.5–7.5 m; counts |

Three more panel fields were filled on 30 Dec but are **derived, not invented**,
so they cannot disagree with what the model already holds: **Phase
Configuration** reads R-Y-B on a 3-phase DT and the recorded phase connection
on a 1-phase one; **Travel** is the feeder's own spans added up; **Capacity
simulation%** is the DT's loading against its rating. `Capacity simulation%` is
live's label and reads like a mis-transcription — it was left alone rather than
renamed, and is worth raising with the Electra team.

Also on 30 Dec, the substation cards' headline counts stopped being asserted.
They had been hardcoded at 13 / 84 / 11 / **9,126 DTs** beside a tree carrying
nine feeders and a few hundred DTs, so the card claimed about twenty times what
it opened. They are now counted off the tree. The number is smaller and it is
true of the thing you can open.

**Configure is wired.** It was drawn-and-disabled with "what this opens on
live is not recorded". It now opens a one-step metering form — no step dots, no
Back — and its fields go through `doConfigure` like every other edit, so each
lands in the change log with its own Undo.

**Load level now drives the analysis**, which is the one change here that is
not cosmetic. It was recorded and undoable but the sweep ignored it, so the
form had to admit that a run would not move. `effLoadPct(n)` now prefers a
DT's `load_level` over the fixture's metered `load_pct`, and both the carried
rollup and `computeFeeder` read it, so the two agree. Verified: a 5 kVA DT
taken from 46% to 110% moved its downstream poles 0.0048% → 0.0049%, and
nothing upstream of it moved. Small, because 5 kVA at +64% is ~3 kVA on a
feeder carrying far more — but real, and in the right direction. The panel's
Load Percentage reads the same figure as the form.

### What this does not change

The honest record stays **here**, in this file. The prototype looks real; the
spec still says which of its figures are invented, and everything in the table
above is invented. None of it was read off live.

The six live-only items are still unread. Dummy values make the prototype
demonstrable; they do not make them known. Anyone building the real screen
takes the list from this file, not from the prototype's pickers.

**One consequence worth recording.** The fixture now draws more random values
per DT, which shifts the seeded sequence, so every DT's rating, load and
geography differs from the figures recorded in earlier sections. The physics is
untouched — only the numbers fed into it moved. Earlier recorded runs (the
1,152-DT sweep, peak 12.23%, median 1.26%) will not reproduce, and that is
expected rather than a regression.

## Live's own values, read at last — 30 Dec 2026

The comparison page was re-read in full (fetched as text rather than through
screenshots, so nothing was missed this time). It answers two of the six items
the "Still unread" list above had open, and it contradicts two things this
build had invented.

### Configure is the load level, not metering

The 24 Dec note said "nothing records what Configure opens on live", and on
30 Dec this build put a **metering form** behind it — CT ratio, PT ratio, meter
make and serial — with four matching rows added to the panel's Summary.

**All of that was invented, and it is gone.** The page states plainly that
live's five load levels sit "under Configure and in the DT edit form". So
Configure sets the load level, and that is what it now does here. The metering
fields have been removed from the fixture, the form, the field labels and the
panel.

### Live's five load levels, with live's own names

| | |
|---|---|
| **Live** | 10% Very Low, 50% Moderate, 90% Very High, 100% Peak, 110% Overload |
| **This build, until 30 Dec** | 10, 35, 60, 85, 110, unnamed |

Only 10 and 110 were ever live's; the middle three were evenly spaced because
nothing recorded them, and all three were wrong. The guess is gone.

### The panel had five rows live does not have

Four metering rows in Summary and a **Consumer Class** row in Other Details.
The field-by-field list read off live on 1 Dec, above, carries neither. Both
are removed; the DT panel is live's list again, exactly:

- Summary: Rating, Phase, Load Percentage, Service drop, Feeder, Parent Pole
- General: Geo, Asset ID, DT Code, Incoming Asset, Incoming Feeder
- Other Details: No. of Consumer Meter, DT Mounting, DT Type, Dist Substation
  Ownership, Commission Year, Capacity simulation%
- Tech Specification: Incoming Voltage, Outgoing Voltage, Power Rating, Phase,
  Type of Area, Phase Configuration, Load Percentage

Consumer class is still collected in the edit form, because live's step 1 asks
for it. It just has no panel row.

**The lesson worth keeping.** Both inventions came from filling a gap rather
than leaving it open. "Nothing records what Configure opens" was true, and the
honest response was to leave it disabled — which is what it was until the gap
got filled with a guess that looked plausible and was wrong. A blank is
recoverable; a confident wrong answer gets built on.

## Link, unlink and add, matched to live — 30 Dec 2026

The three flows the comparison page still filed as "changed". Each is now the
shape the page records live having, and each exposed a real defect in this
build on the way.

### Link: detach first, then Link, then the new line's details

**Live:** "Detach the DT. The icon then becomes Link. Pick the new pole on a
map, then fill in the new line's details" — conductor, phase and wire.

**This build, until now:** a "Move to another pole" button, a list of five
poles, and the move happened the moment one was picked. No detach step, no
line form.

What changed:

- The DT's **Detach** icon detaches the DT. It used to point at `edit-cut`,
  which cuts the line after the DT's **parent pole** — a different asset, and
  everything hanging off it went with it. That was a mis-wiring, not a
  simplification.
- Once detached the icon becomes **Link**, as live's does.
- Picking a pole no longer moves anything. It opens a **New line** form:
  Conductor, Phase, Wire and Length. The move happens on Submit.
- **Wire is not asked for.** Live names three fields, but a conductor's wire
  rating is a property of the conductor — picking Dog is what makes it 300 A.
  It is shown, derived, rather than offered as a third choice that could
  contradict the first.
- **Length is shown, not asked for**, and warns over the 100 m guide.

### Unlink: the line itself is selectable

**Live:** "Select the line, choose Detach, then pick From and To on a map."

**This build, until now:** a red button on the DT or pole, then a confirm. A
line could not be selected at all.

What changed:

- Every span carries the id of the node it feeds — the convention the rest of
  this file already uses, since `computeFeeder` keys `perSpan` that way and
  `SPANLBL` labels it that way — and a 16 px transparent copy of each span
  makes a 2 px line actually clickable.
- Selecting one lights it indigo and opens a **Line** card: From, To, Length,
  Conductor, the section's current where a run has been made, and Detach.
- From and To are the span's own two ends, so the card names them instead of
  asking the user to find them again on a map.
- A pole line's Detach still goes through the confirm with the kVA and the
  list of DTs. That was feedback 5 and it is not being given up.
- **A detached line stays selectable.** The first cut of this work made it
  unselectable, because the cut and dead wire sets did not carry the id — so
  the card's "Already detached" state could never be reached.

### Add: the type, then the place, then the details

**Live:** "The Add icon: choose the type, pick the place on a map, then fill
in the details." A DT, a pole or a solar rooftop.

**This build, until now:** only a DT, on the selected pole, with no type
choice and no map.

What changed:

- Add opens a **type** step — DT, Pole, Solar rooftop — then a **place** step
  using the same numbered map and list the pole picker uses, then the details.
- A **pole** is INSERTED into the run, taking over whatever pole used to
  follow it. The first version pushed it onto the parent's children and it was
  never drawn: `nextPole()` takes the first pole child and nothing else, so
  the run is a chain, not a fan. Inserting is also what adding a pole to a line
  physically means — shortening a long span. Undo hands the follower back,
  or the whole rest of the run would disappear with the undo.
- A **solar rooftop** hangs off a pole the way a DT does, so the layout needed
  no new shape. It is flagged solar and reads as drawing nothing.

**Generation is not modelled**, and the form says so: the rooftop is drawn and
listed, and an analysis run does not subtract what it produces. Modelling
export would mean inventing the physics, which is the mistake this file
recorded on 30 Dec. The same honesty as the report's "Peak voltage rise".

### P1: an added asset now has a style

"An added DT has no mark. It looks the same as the DTs around it, and the
legend has no line for added." Added assets take a sky border — green is the
new connection, amber the moved card, violet the edited one, red the cut —
say "added" on the card, mark an added pole's capsule, and the Changes legend
has its row. Selection still outranks it, as it does for every other kind.

### Two things removed as duplicates

M10 kept a card with "Move to another pole" and "Unlink after X" because
neither had an icon of its own. Both now do — Detach then Link **is** live's
move, and a line is selected on the drawing — so the stopgap is gone rather
than sitting above live's own controls saying the same thing twice.

### A log that reads

Two defects the new flows exposed:

- One submit logged **four rows** where there were two decisions: choosing a
  conductor logged its rating separately, and the new span's length logged as
  an edit although it is the geometry of the move the row above already
  reports in metres. A dragged-along change now rides on the same entry, which
  is the pattern B6 set for phase pulling the outgoing voltage: one decision,
  one row, one Undo that puts both back.
- A move between two feeders read **"Pole-1 → Pole-1"**, because pole names
  repeat across feeders. Where the two names match, each end is now qualified
  by its feeder — the thing that actually differs.

## Report, undo/redo and analysis, matched to live — 30 Dec 2026

The last three flows the comparison page filed as "changed".

### Undo and Redo in the Edit Mode toolbar (C3)

**Live:** "Undo and Redo buttons in the Edit Mode toolbar. The prototype has
no such buttons."

Both are there now, shown while Edit Mode is on and disabled with a reason
when their stack is empty — the pattern the dock already used for Line View.

Redo needed a stack, and a stack needs **one door every change goes through**,
or a new edit leaves a redo behind that no longer applies to the grid it was
recorded against. Every `CHANGES.push` is now `recordChange`, which drops the
redo stack. Undoing anything but the **last** change drops it too, for the
same reason.

Undoing an **added** asset deletes it from `NODES`, so the node object is kept
on the change itself — that object is what Redo puts back, and for a pole it
re-takes its follower, because the run is a chain.

The per-change Undo in the change log stays. It is a design finding ("undo one
item"), and it answers a different question from "take back the last thing I
did".

### The Grid Change Log lives in the report (C16, C17, M2)

**Live:** "Changes are listed in the Grid Change Log, inside the report. The
prototype keeps them in a separate panel."

The report now carries a **Grid Change Log**: grouped by asset, numbered per
asset, each row naming the action and its before → after. The grouping is
computed once and shared with the panel, so the two can never disagree.

It is **read-only**. Undo belongs to the panel and to the toolbar, not to a
document someone is about to download.

The panel stays, because its per-change Undo and click-to-jump are findings in
their own right. That is an addition to live, not a contradiction of it.

### Share and Download (M2)

**Live:** the report has both. "Grid Change Log, Share and Download are
missing."

Both do the thing rather than miming it:

- **Download** writes the report out as CSV — the per-feeder table and the
  Grid Change Log in one file, quoted properly, because asset names in this
  fixture contain commas.
- **Share** copies a link carrying the scenario's name. When the browser
  refuses the clipboard the button does not fail silently: the link appears in
  a selectable field under the header. A Share button that quietly does
  nothing is worse than one that hands over the link.

### The analysis runs in one click (C15, M4)

**Live:** "Voltage Regulation runs in one click. The toolbar then shows
Variable Selection, Compare Metrics and Report. The prototype asks for a day
and time first, and its toolbar shows none of these three."

Picking a mode now **runs** it. The day and time still exist — "show how much
meter data exists" was an approved finding — but they sit under the Load Flow
result as something to change and re-run, not as a step standing between the
user and a first figure. Changing either re-runs at once.

The three controls appear once a run exists, and only then: before a run there
is no variable to pick, nothing to compare and no report to open.

- **Variable Selection** — Voltage drop (the node badges), Section current
  (the span labels), or None. Picking Section current turns the Spans layer
  on, because that is where the current is drawn; without it the control
  painted nothing at all, which is a dead control.
- **Compare Metrics** — every badge shows the **change** against the unedited
  grid instead of the absolute drop. The baseline is one `computeAll`, cached
  on the run and thrown away when the scenario moves on. Pole capsules follow
  the cards: a compare view that changed half the figures would read as a bug
  in the other half.
- **Report** — opens the Simulations Report, which is where live opens it
  from. It still opens from the change log too.

**A change is not a drop, so it is not read in the three voltage bands.**
Worse is red, better is green, no change is grey. Painting a 0.1% improvement
in the green band would call it healthy on a feeder already over its limit.

## Search, the landing page, and the Network Directory — 30 Dec 2026

### M3 was already done

"Use the existing Network Directory. It opens from the right, with TRANSCO
Substation."

Checked in the running build before changing anything: the drawer **is** on the
right, 420px, titled **Network Directory**, and its five fields are Zone,
Circle, Division, Subdivision and **TRANSCO Substation**. That work landed
earlier and the comparison page's own note says so. Nothing was changed for
M3 — a second version of a panel that already matches would be a regression
dressed as progress.

### M7: every substation opens

"Search now lists every substation, but only Bansur opens. The others say
'No network modelled'."

Two separate faults sat behind that:

1. **Show carried no name.** Every card's button was the same flag, so
   whichever card you pressed, Bansur opened. It now carries the substation it
   is for, and so does every search result.
2. **Only Bansur had a network.** Modelling all 174 up front would be roughly
   200,000 nodes in a fixture. A substation's network is instead **built the
   first time it is opened**, and kept — a cold open measured at **20 ms**.

The seed comes from the substation's **own name**, so the same station gives
the same network every time. A planner who opens Chopanki twice must not find
two different grids. Feeder count follows the MVA the jurisdiction list
already records: 3 at the small end, 9 at the large.

Each station is laid out on **its own patch of Rajasthan**, so two of them
never sit on top of each other and a distance taken inside one stays true
within it — the same rule the Bansur geography already follows.

**A card that has never been opened shows dashes, not figures.** It would be
easy to build all 174 on first paint to fill them in; that costs about three
and a half seconds of work nobody asked for, to populate cards most people
never look at. Bansur's card always reads the fixture's own counts, never
"whichever station happens to be open".

### C1 / C25: picking a DT from the first page

"On the first page, picking a DT still does not open anything."

It called `revealNode`, which opens an asset on the **drawing** — and the
first page is not the drawing, so the asset was revealed on a view nobody was
looking at. Picking any result now goes to the line view.

The order matters, and the first attempt got it wrong: `goto()` resets
`shown_nodes` and the selection, because entering a view fresh is its job. The
reveal has to happen **after** it, or the asset the user picked is closed
again on the way in.

### M8: the landing page

"It can still be dragged until the screen is empty." · "The two toolbars now
cover part of the cards."

Both are the same defect. The landing page is a page of **cards**, and it was
being panned by the rule written for the **diagram**: keep 80px of it on
screen and otherwise let it go anywhere. So the cards could be dragged almost
off, and dragging up slid them under the dock — which the resting layout had
carefully reserved room for.

The diagram keeps the loose rule: it is bigger than any screen and the user is
navigating inside it. The card page is now bounded by its **own content** —
pan inside it where it overflows, stay put where it does not — and the bottom
bound counts the dock in. Measured: the content stops exactly at the dock's
floor, with **no card underneath it**.

The 152px of padding that used to hold the dock off the last card is gone. The
bound already reserves that space, so the padding was reserving it twice, and
scrolling to the end landed on a screenful of nothing.

**The open question is not answered.** M8 also asks "think of a better way to
show the landing page — if we go with the existing one, should it be movable
like it is at present?" That is a design decision for the team, not a defect.
The two faults are fixed and the page still behaves the way live's does; a
174-card panning surface may still be the wrong shape for a first screen, and
this build does not pretend to have settled it.

## Feeder colour and the before/after map — 30 Dec 2026

### M6: the Styling switch brought the colours back

"Keep lines grey. Highlight only the selected feeder, or the two feeders in a
move." · "The Styling switch in Layers still gives every feeder its own
colour."

The earlier work removed the **Colour by feeder row** and left a comment
saying the flag was "pinned off". It was not. Two group-level handlers still
set it:

- `lyr-m:styling`, the Styling card's master switch — the one the comment
  reports — set `byFeeder` alongside the two rows it actually owns.
- `lyr-all-s`, a second all-styling action that nothing rendered any more.

A flag that nothing is *supposed* to turn on is a trap for whoever touches the
group toggles next, which is exactly how this survived. So `LAYERS.byFeeder`,
`FEEDER_INK` and `feederInk()` are **gone outright** rather than pinned, and
the three call sites read the one grey conductor token. Measured with Styling
switched on: **one stroke colour across all 42 lines.**

### M6's other half was never built

"Highlight only the selected feeder, **or** the two feeders in a move."

Only the move half existed — `feedersInPlay()` read `CHANGES`, so a scenario
lifted the feeders it touched and let the rest recede, but selecting an asset
did nothing at all.

Both halves are the same gesture, so they are now one set, and a **union**
rather than a choice: clicking an asset elsewhere must not drop the feeders a
move is comparing out of the highlight, because the move is still the thing on
screen. Measured with two feeders open: selecting a DT dims **26 of 71** lines;
selecting nothing dims none.

Selecting the **substation** dims nothing, by design — it is every feeder's
parent, so lighting them all is the same as no highlight.

### M5 was already met, and one attempt at improving it was withdrawn

Checked in the running build before changing anything. "Before" is grey
(`#98A2B3`), "After" is blue (`#2B57E8`), and the feeders are named: on the
chips for a cross-feeder move ("Before · 33 kva Holawas", "After · HAMIRPUR"),
and on the map's own lines in every case. On a **same-feeder** move the chips
drop the name deliberately — naming one feeder twice adds nothing — and the
line labels still carry it, so the map is never unnamed.

**One thing was tried and taken out again.** Each feeder numbers its own poles
from 1, so a cross-feeder move labels both ends "Pole-1". Qualifying them by
feeder — the rule the change log already uses — rendered as
`Pole-1 (Ramnagar_10274…`: the map's label box wraps at 14 characters and
truncates at 16, so long feeder names lost their closing bracket, and a second
line on two more labels crowds a map this small.

It is out because the ends are **already** told apart by the chips, each on
its own coloured line — which is what M5 asked for. The ambiguity is recorded
here rather than paid for with a worse map, and the comment in the code says
it was tried, so nobody rebuilds it.

## P2: cards too small to read — 30 Dec 2026

"A move between two feeders, in one clear view." · "With both feeders open,
the cards become **too small to read**." High priority.

### The fit floor added for this never touched it

A `FIT_MIN_K = 0.3` floor was added earlier for this exact comment. It was
never the binding constraint. Measured at 1440 x 860:

| | world | at the fit (k = 0.371) |
|---|---|---|
| DT name | 20px | **7.4px** |
| DT voltage | 18px | 6.7px |
| DT note | 11px | 4.1px |
| Pole name | 20px | 7.4px |
| Feeder pill name | 18px | 6.7px |
| Voltage tag | 14px | 5.2px |

The fit never reached the 0.3 floor, and **one** feeder already lands at
0.371 — the cards were unreadable with a single feeder open. The second one
only made it obvious.

### Why the floor was not simply raised

Raising it to where a 20px name is legible (k ≈ 0.55+) would trade away the
thing P2 actually asks for — "both feeders open together ... in one clear
view" — for a readable card you have to pan between. The complaint is about
reading the cards *while seeing both feeders*, so the two must hold at once.

### The card changes with the scale instead

Below `COMPACT_K = 0.55` the drawing switches to a compact form:

- **DT card** — the name alone, at 34px, and the voltage and note lines are
  not drawn. Two lines that cannot survive the shrink are better absent than
  rendered as grey mush.
- **Pole** — the name at 34px. It sits above the capsule on open canvas, so
  unlike the cards it can simply grow.
- **Feeder pill** — the name at 34px, and the voltage tag dropped. The tag
  costs the width the name needs and is the least readable thing on the pill.

Measured after: the DT name renders at **12.6px**, up from 7.4. The full card
comes back on zoom-in (verified at k = 0.907: name at 18.1px with "11kV/415V"
below it) and goes compact again on the way out.

**The box never changes size.** The layout, `BOUNDS` and every span length are
measured off the box, so this switches contents, not geometry.

### Two things this cost, stated plainly

**Names truncate harder.** Bigger type in the same box means fewer characters:
"RAMSWAROOP DEALER KE GHAR…" becomes "RAMSWA…". These names truncate at full
zoom too — the box has never held them — so the choice is between a readable
fragment and an unreadable one.

**The voltage tag overrides its Layers switch while zoomed out.** That is
deliberate: the switch decides whether the tag is *wanted*, not whether it is
*legible*, and it returns the moment the view is readable.

### The compact size is a constant, and that was the second attempt

It was first derived from the live scale (`13 / cam.k`), which read better on
paper and was wrong in practice. The redraw only happens on the tick that
*crosses* the threshold, so the font froze at whatever `k` crossed it: 35 on
the way out, 28 on the way back to the very same scale. Redrawing every wheel
tick to keep it honest would cost a full re-render per tick. A constant cannot
go stale.

### Left alone: the substation card

Its title still renders at 6.7px when zoomed out. Its height is computed by
`cardHeight()` and its foreignObject clips, so growing the type inside it
risks pushing the Show button out of the box — a worse regression than small
text on one card. It is also a single card at the top of the tree, always in
view, rather than one of the many you scan during a move. Worth doing with the
card's height maths in hand; not worth guessing at.

### P2, the last card: the substation card — 30 Dec 2026

The previous pass left this one alone, on the grounds that its height is
computed and its foreignObject clips. That was the right caution and the wrong
conclusion: the maths is four lines long and reading it settles the question.

**Compact form.** Below the same `COMPACT_K = 0.55`, the card shows its name
at 34px, its kV/MVA at 26px, **two** of the five counts at 26px, and Show /
Hide at 26px. The title now renders at 12.6px, up from 6.7.

**Which two is not a guess.** The 33 kV feeder count and the DT count are what
the drawing below the card is made of, so they are the pair that says what you
are about to open. 11 kV feeders, 33 kV substations and DREs are reference
figures you zoom in for. Two is also what the box holds: 414 less a 92 header,
a 56 footer and 42 of rule and padding leaves 224, and two 40px rows with a
16px gap come to 96. Three would fit at 152; four would not.

**The box is untouched, and here that matters most.** `cardHeight()` feeds
`place()`, and the bus every feeder hangs from drops from `top + b.h`.
Shortening the card would leave that bus starting below it in mid-air. Worse,
a card whose height moved with the zoom could change the fit that decides the
zoom — a loop. So the compact card fills the same box: `h-full`, button pushed
to the bottom edge where the full card already leaves it. Measured: 414 in a
414 box, zero overflow, in both forms.

**First attempt was dropped, second was measured.** Dropping all five rows
left a 250px hole of white in the middle of the card. The two big rows fill it
and say something.

### A two-pixel clip, found on the way and fixed

`cardHeight()` returned `172 + 48 * rows`, and the note above it works that
out as "Header 90 + rule 2 + block padding 40 + 32 a row + 16 between +
footer 56". **The header is 92 in this build, not 90.** This build's type
scale is not Tailwind's stock: `text-xl` is 18/26 here, not 20/28, and
`text-lg` is 16/24, not 18/28.

So the card stood 414 in a 412 box and the foreignObject clipped 2px off the
bottom of the Show / Hide footer — the same failure the note itself describes
from the old fixed 396/345, two pixels deep instead of a whole row, which is
why it survived. `cardHeight()` returns `174 + 48 * rows` now.

Verified against the previous commit before changing it: 26069a7 rendered the
same 414-in-412 overflow with the button out of the box, so this predates
today and is not something the compact work introduced.

**One mistake of mine on the way, worth recording.** Writing `font-size:20px`
inline in place of `text-xl` dropped the class's LINE-HEIGHT with it, and in a
build whose `text-xl` is 18px it also set the type 2px too large. The card
grew to 422 and pushed Hide 11px clear of the box. The full card keeps its
classes; only the compact one is styled inline. [[electra-type-scale]] says
check classes, not pixels — this is why.

## M9: the eleven flows — 30 Dec 2026

"Improve the existing flows, do not replace them." The comparison page's tally
— three close to live, three partly back, five still changed — was taken on
**26 December**, before this week's work. Rather than trust it either way, all
eleven were walked in the running build.

| # | Flow | Checked |
|---|---|---|
| 1 | Edit a DT | 5 icons; two-step form; consumer class in step 1; load level in step 2 |
| 2 | Edit a pole | Edit, Add and Detach present; form carries conductor and length |
| 3 | Search | Results grouped; picking a DT lands on the drawing |
| 4 | Set the load level | Opens from Configure; all five of live's levels |
| 5 | Add a DT, pole or solar rooftop | All three kinds offered, with the map pick |
| 6 | **Name the simulation** | **Was the one real gap. Built this pass.** |
| 7 | Link a DT | Detach turns the icon to Link; pole list; new-line form |
| 8 | Unlink a line | A line is selectable; its card carries Detach |
| 9 | Undo and change log | Undo in the toolbar; Redo appears after an undo; log inside the report |
| 10 | Report | Grid Change Log, Share and Download all present |
| 11 | Run an analysis | Voltage Regulation runs in one click, with no day step first |

### Flow 6, the one still missing

Live's Edit Mode **asks for a name and a description**. This build had the
name only, offered in the change log, and only once a first change existed —
so at the one moment live asks, nothing was asked, and the scenario could not
be named until it had already been changed. That is the wrong way round.

Three parts, all three fixed:

- **Edit Mode asks.** Turning it on opens a "Name this simulation" step with
  the name and the description, once per scenario (`SCENARIO_ASKED`), so
  toggling Edit Mode off and on does not nag.
- **There is a description.** `SCENARIO_DESC` sits beside `SCENARIO_NAME` and
  rides to the report header and the CSV. A description nobody ever reads is
  not a field, it is a form.
- **The change log's box is no longer gated** on `CHANGES.length`. It stands
  whenever Edit Mode is on and now carries both fields, so either place edits
  either one.

**Skip is a real answer**, and the step sits in the side panel rather than
over the drawing. A prototype that traps you behind a modal before you have
seen anything is worse than one that asks beside the work.

**That ambiguity is settled: live uses a modal.** The page said only "Edit
Mode asks for a name and description", so this was first built in the side
panel, flagged as a reading rather than a transcription. Confirmed against the
product on 30 Dec, and it is now a modal — the one thing flow 6 had left.

The shell is `reportModal()`'s, not a second one invented beside it: the same
overlay, the same `role="dialog" aria-modal="true"`, the same backdrop, so the
two dialogs in this build cannot drift apart. The name field takes focus with
its value selected, because the field is the whole point of the dialog.

**The backdrop and Escape SKIP rather than save**, which is what dismissing a
question means; a scenario nobody names keeps live's own "Untitled
Simulation". Verified: Escape leaves the name at the default, the backdrop
does the same, and neither asks again. A skipped scenario can still be named
afterwards — the change log carries both fields whenever Edit Mode is on.

### Flow 9, worth stating so it is not re-raised

Redo renders only after an undo, and goes away once the redo is spent. That is
the behaviour, not a missing button: checked before an undo (absent), after
one (present), after redoing (absent again).

## Every known departure from live, in one place — 30 Dec 2026

Asked for the full list. This is assembled from what is **recorded** in this
file, in `REVIEW-AUDIT.md` and in the code comments. Read the limit of that
honestly: it is as complete as the discipline that wrote it down, and this
build has never been held against live by me — `jvvnl-electra.edgehq.in` needs
a sign-in this machine does not have. Items below are things somebody decided
and recorded, not the output of a comparison.

### A. Chrome that live does not have

| | live | this build | why |
|---|---|---|---|
| Tool bar | 80 high, 56px buttons, five tools | 56 high, 40px buttons, seven | Atmos sizing, asked for |
| Camera bar | none; zoom sat in Move Tools | a bar of its own | Atmos's |
| Layers panel | none | Atmos's | review #14 and #19 |
| Change log | none | a tool on the bar | the review's |
| Network View | no bar at all | both bars | consistency with the line view |
| Popovers | `mb-6` | `mb-[76px]` | to clear the camera bar |
| Tool glyphs | CSS masks, uneven ink | every long side normalised to 18 | a deliberate improvement; live has the same unevenness |
| Joint mark | `r=10 #98A2B3` under `r=6` white | three circles | polish pass |

### B. Behaviour chosen over live's

| | |
|---|---|
| **Line view title card** | Live draws one; this build does not. Asked for more than once. **Do not reinstate it from a live comparison.** The L2 view keeps its own card |
| **Colour by feeder** | Removed outright. Live colours by state, not feeder, and the hues collided with the voltage bands. Finding 6 is half reversed by this |
| **Feeder highlight** | Selecting an asset lights its feeder and dims the rest — the review's, not live's |
| **Network View row chunking** | Live wraps one per row at Zone, two below. Now square, `ceil(sqrt(children))`, for an artboard rather than a column. **30 Dec** |
| **Zoom buttons** | Live keeps zoom in Move Tools; here it is on the camera bar, leaving Move Tools live's own two rows |
| **Type scale** | The whole scale steps down ~2px (`text-lg` 16/24 against live's 18/28). Chosen and settled. **Compare the classes, not the pixels** |
| **Network View breadcrumb** | Rejected twice. The drawer's five boxes already say where you are |

### C. Data that is not live's, and is marked as such

Consumer class (nine Rajasthan tariff categories), phase connection, commission
year, DT mounting / type / ownership, and the twelve panel fields filled on
30 Dec. Ruled
on 30 Dec: the prototype should look real, reversing this file's earlier
position that nothing should be invented. Phase Configuration and Travel are
**derived** from `phase` and `span_length` rather than generated.

**The load levels are NOT in this group.** The first version of this list said
they were, repeating a figure that had been superseded hours earlier in this
same file. All five are live's own: 10 Very Low, 50 Moderate, 90 Very High,
100 Peak, 110 Overload. The list was assembled by reading the file rather than
the build — the precise mistake the standing check exists to prevent, made
while writing the list of departures.

### D. Not decided — simply never read

Not departures, and nobody can rule on them from here. They are facts on a
screen behind a sign-in: what live's date control does, how its Simulations
Report is laid out, what its From/To picker looks like, and which consumer
classes exist. `LIVE-CAPTURE-LIST.md` says what to capture for each.

The first version of this list also named **what Configure opens** and **the
three middle load levels**. Both were answered on 30 Dec and should never have
been here — the same stale-reading mistake as the load levels in group C.

### E. What this list cannot tell you

Everything above was written down because somebody noticed. A change that
undid a live behaviour without anyone recording it would not appear here —
which is exactly what happened to finding 6 for a month. The commit hook and
the standing check in `REVIEW-AUDIT.md` exist to shrink that gap, but they
start from 30 Dec 2026. Anything earlier rests on what was recorded at the
time.

### NA is for absent data, not for fields that cannot apply — 30 Dec 2026

A pole's panel showed **9 NA** and a feeder's **5**, against a DT's none. They
were the same rows every time, and they were the DT's: the Summary block drew
`Rating`, `Phase`, `Load Percentage` and `Parent Pole` for every asset type. A
pole has no kVA rating and no load percentage, so those rows could only ever
read NA. Worse, `power_rating` and `phase` each drew **two** rows on a pole —
once in Summary and once in its Tech Specification, which is live's own
placement for them — so the panel said NA twice for one missing value.

The rule now, and the one to hold to:

> Render a row when the field **applies** to that asset type. NA then means the
> data is absent, which is worth saying. A row that can never carry a value for
> this type is not information, it is noise, and it is omitted.

Four Summary rows are drawn by type, the way `Service drop`, `Carrying` and
`Incoming Feeder` in the same block already were — plus `Feeder`, which a
substation cannot have one of, since it sits above them all.

| panel | NA before | NA after |
|---|---|---|
| DT | 0 | 0 |
| Feeder | 5 | 1 |
| Pole | 9 | 6 |
| Substation | 10 | 9 |

**What is left is a different fault, and it is recorded here rather than
fixed.** The remaining NAs are fields that DO apply and that this fixture does
not fill: a pole's `Code`, `Commission Year`, `Incoming Voltage`, `Power
Rating` and `Phase`, and a feeder's `Power Rating`. Two of those are derivable
rather than inventable — a pole's incoming voltage is its feeder's, and its
phase follows the same run — and the rest would need the same seeded treatment
the DT's twelve got. A pole's `Parent Pole` NA is honest and should stay: the
first pole on a feeder hangs off the feeder, not off a pole.

**The substation panel has the same disease from a different cause**, and it is
untouched because no capture of live covers it. `techFields` branches for a
feeder and for a pole, and a substation falls through to the **DT's** branch,
so it inherits `Load Percentage`, `Type of Area`, `Phase Configuration` and the
rest of a DT's Tech Specification. Giving a substation its own branch needs
live's substation panel first, which is not on the capture list yet and should
be.

### Filling the rest: derived where possible, stored only where it is identity — 30 Dec 2026

The six remaining NAs on a pole and a feeder are filled. Three were **derived**
rather than invented, because the model already held what they are made of.

| field | asset | how |
|---|---|---|
| Incoming Voltage | pole | its feeder's voltage, **stated at display** |
| Phase | pole | its feeder's phase, else `3 Phase`, **stated at display** |
| Power Rating | feeder | √3 × line voltage × the trunk conductor's ampacity |
| Code | pole | `3310450000 +` the last 4 digits of its own `internal_id`, mod 1000 |
| Commission Year | pole | `2004 +` the same digits, mod 19 |

**Stated, not stored, and that distinction is the point.** Adding a DT reads
`pole.incoming_voltage` and falls back to `'11000'`. Writing the feeder's
33 kV onto the pole would have made every newly added DT inherit 33 kV instead
of the 11 kV a DT steps down from. So the pole's voltage and phase are read off
the feeder where they are shown, which is exactly what the feeder's own Tech
Specification already does with its phase, for the same reason. Verified by
adding a DT on Pole-1 after the change: it reads **11kV / 415V**.

**The seeded stream is untouched.** `mkPole` keeps a dead `rnd()` call so the
fixture stays reproducible, so the two stored fields are derived from the
pole's own `internal_id` instead of taking new draws. Checked against known
values after the change: Rating 25 kVA, Service drop `Squirrel · 18 m`, Feeder
`33 kva Holawas`, Parent Pole `Pole-1` — all unchanged.

| panel | NA originally | now |
|---|---|---|
| DT | 0 | 0 |
| Feeder | 5 | **0** |
| Pole | 9 | **2** |
| Substation | 10 | 9 |

The pole's two are deliberate. **Parent Pole** is honest: the first pole on a
feeder hangs off the feeder, not off a pole. **Power Rating** is left NA
because nothing says what live means by a pole's rating — the span's thermal
capacity, the structure, or nothing at all. The feeder's rating was derivable
because a feeder's capacity IS its trunk conductor's; a pole's is not the same
claim. Inventing a reading would be worse than the NA, so it goes on the
capture list with the substation panel.

### The substation panel: its own Tech Specification — 30 Dec 2026

`techFields` branched for a feeder and for a pole, and a **substation fell
through to the DT's branch**. So it read NA for `Phase`, `Phase Configuration`,
`Type of Area` and `Load Percentage` — four rows a substation cannot have —
while `mkSubstation`'s own fields, the busbars and the fencing and the feeder
counts, were never shown at all. The panel was answering the wrong questions
and ignoring the data it had.

A substation now has its own branch:

| row | source |
|---|---|
| Incoming Voltage | `incoming_voltage` |
| Outgoing Voltage | `outgoing_voltage` |
| Power Rating | `power_rating` |
| Busbars | `num_busbars` |
| Incoming Feeders | `num_incoming_feeders` |
| Outgoing Feeders | `num_33kv_feeder + num_11kv_feeder` |
| Fencing | `fencing`, as Yes / No |

The feeder counts are **read off the node, not recomputed**. `countUnder()`
already runs over every substation when the tree is built and writes its
results back onto the node, so calling it from the panel would put a mutation
inside a render — and passing it an id rather than a node, as a first attempt
did, throws.

`internal_id`, `asset_code` and `commission_year` were absent from
`mkSubstation` entirely. They are derived from the substation's own **name**,
which is stable and takes no draw from the seeded stream.

**9 NA to 2.** The two left are honest and should stay: this is the top GSS,
so it has no `Incoming Asset` and no upstream `Substation`. The same shape as
the first pole on a feeder having no Parent Pole.

> **No capture of live covers this panel.** The seven ROWS above are ours —
> chosen because the fixture already held those values and the DT's rows
> plainly did not apply. Every VALUE is the fixture's own; nothing here is
> invented. If a capture shows live's substation Tech Specification, that
> wins, and this table is the first thing to reconcile against it.

### The landing page, checked — 30 Dec 2026

Measured, not assumed. What it got right, so nobody re-opens it:

- **Type and spacing.** Fonts 16 / 14 / 18 / 12 / 8, all on scale. Radii 4px,
  one 9999px. Every transition 140ms. No black shadows.
- **The 1,740 "off-scale" paddings are one element.** All of them are the card's
  count chip, `w-20 h-8 px-2.5` — 870 chips, two sides each. `px-2.5` is 10px
  and it is **live's own**, the same exception already recorded for the badge in
  the analysis popover. Not a defect.
- **Responsive.** Card is a fixed 384px: two per row at 768, three at 1280, no
  horizontal overflow at either.
- **Focus.** `:focus { outline: none }` with a 4px `rgba(97,114,243,.24)` ring on
  `:focus-visible` — the EDGE token, and the correct modern pairing. Cards are
  real `<button type="button">`, so they are keyboard-reachable already.

**The headline counts are true of the thing you can open.** This was plan gap 3,
and it now verifies both ways:

| | card | checked against |
|---|---|---|
| Feeders | 08 × 33 kV + 11 × 11 kV = 19 | substation panel reads `Outgoing Feeders 19`; 19 feeders draw |
| DTs | 1,212 | 1,698 `asset:` nodes − 483 pole rects = 1,215, which is the 1,212 DTs plus the GSS and its child substation |

The 11 kV feeders are not missing from the line view — they hang off the GSS's
one 33 kV substation child, which is why the card shows `33 kV Substations 01`.

**One real fault, fixed.** All 174 cards carry the same visible word, so every
button on the page had the accessible name **"Show"** and nothing said which
substation it opened. Each now has `aria-label="Show <name>"` — 174 cards, 174
distinct names. The visible text is live's and is untouched. The search
results never had this problem: each of those buttons already contains its own
substation name as text.

**The 173 empty cards stay**, as ruled. Their 865 em dashes are 173 × 5 chips —
placeholders, not a copy defect.

### Search and the Network Directory, checked — 30 Dec 2026

**One real bug in search: a substation could be listed twice.** `findMatches`
collects from two places — `allSubstations()`, which synthesises an entry per
station off `JURIS_ROOTS` with a breadcrumb and **no id**, and a walk that
starts at `NODES[PROPS.substation_id]` and pushes real tree nodes. The walk
starts *at the open substation*, so when the query matched its name it was
pushed by both: one station, two objects, offered twice under one heading and
counted twice in that heading's total ("SUBSTATION 3" for two stations).

No id-based check would have caught this, because the jurisdiction entry has no
id. De-duplicated **by name**, keeping the jurisdiction entry, which shows the
same breadcrumb every other substation result shows. A substation reached only
by the walk still appears: searching `Bas Dayal` returns this GSS's 33 kV
child, with its code and no breadcrumb, because it is not in `JURIS_ROOTS`.

My own fix of 30 Dec made the second row more visible than it had been — once a
substation had an `asset_code` the duplicate rendered that code where it used
to render nothing.

Everything else in search behaves:

- Opening focuses the field. Placeholder: `Find a substation, feeder, pole or DT`.
- `Pole-1` → 128 poles, five shown, then `See all 128 poles`. `GSS` → 92
  substations capped the same way.
- No match reads `Nothing matches that.`
- Picking a result closes the search, opens the asset's panel and reveals it on
  the drawing — bug B5's fix, still holding.

**The Network Directory works end to end.** It is a fixed 420px right-hand
panel, not a popover. Zone → Circle → Division cascade, each level scoped to
the one above, and the card grid filters live as you choose: 174 → 119 (zone)
→ 17 (circle) → 5 (division). `Apply` and `✕` are the same action because the
selection has already applied; `Clear` restores 174 and the pill returns to
`All jurisdictions`. The pill shows the deepest level chosen. Zero off-scale
spacing, type 12 / 14 / 16, radii 4px.

**Accessibility, same fault class as the landing cards.** Three controls
announced nothing useful and now carry labels:

| control | was | now |
|---|---|---|
| search ✕ | `✕` | `Close search` |
| directory ✕ | `✕` | `Close Network Directory` |
| the five level buttons | `Select…` ×5 | `Zone`, `Circle`, … and `Zone: JAIPUR_ZONE` once set |

The panel is `role="dialog"` with a label but **deliberately no
`aria-modal`**: nothing traps focus in it, so claiming modality would tell a
screen reader the rest of the page is unreachable while Tab still leaves it.
The report dialog has the focus behaviour to back the stronger claim; this
panel does not.

### The bar's menus, checked — 30 Dec 2026

Four tabs open a menu — move, share, analytic, variable. `move` has none and
only lights the tool, which is correct. `layers` and `changes` are not menus:
they stand in for the side panel.

**Two real faults in the share menu, and the second was the worse one.**

Its two rows were clickable `<div>`s, so neither could be reached by keyboard
at all — not a styling nicety but the difference between the menu working and
not working without a mouse. Both are now buttons carrying the same classes, so
nothing moved: the popover still measures 200×86. The disabled row uses the
real `disabled` attribute, the way `analyticMenu`'s tabs already do.

Then, with the row reachable, it turned out **`share-url` had no handler**. The
act appeared exactly once in the file, at the row that emitted it. The row
looked enabled, hovered, and did nothing whatever when clicked. This file
already states the rule, beside the report's own Share: *a Share button that
quietly does nothing is worse than one that hands over the link and lets the
person copy it.* So it is wired the same way — `lineShared`, the same three
states, "Link copied" in the row, and the link offered in a field when the
browser refuses the clipboard. Verified: in the browser pane the clipboard is
refused, and the fallback appears with the real link, the popover growing to
280×179 to fit. Reopening the menu forgets it. The copied path is the report's
code exactly, which was verified earlier.

**Escape now closes them.** It closed the naming modal and the report and
nothing else, so an open menu could only be dismissed by clicking its own tool
again. The chain now reaches, innermost first, the Network Directory, the
search field, and the four bar menus — all verified, with the report's own
Escape still working. The layers panel deliberately **survives** Escape, since
Escape does not put away a panel that stands in for the side panel.

Outside-click dismissal was **not** added with it, and that is a decision
rather than an omission: whether clicking the drawing should shut an open menu
is a question about live that no capture answers, and guessing it changes how
the canvas responds to every click while a menu is open. It is now item 7 on
the capture list.

What measured sound: analytic 606×237, type 12/14/18, radii 4px, its six 10px
paddings being the three `px-2.5` badges already recorded as live's; variable
320×243, type 12, radii 4px and the pill dots; copy in the house voice through
both ("Keep the run, paint nothing"). Only one menu is ever open — opening a
second closes the first. `Comming Soon` stays misspelled because it is live's,
as recorded three times above.

### Layers and Change log, checked — 30 Dec 2026

**"Labels" does not hide the labels, and that is correct.** I chased this as a
bug and it is not one, so it is written down here to stop the next person
chasing it too. Turning Labels off leaves all 501 `svg text` elements on the
drawing while 502 rects vanish, which looks exactly like a half-working layer.
It is not: **Labels is a section header owning two rows, Voltage badges and
Expand controls**, and those rects are what they draw. The feeder names, pole
names and DT names are not in that section and were never meant to go. An A/B
of the same region confirms it — names identical in both states, only the
small badge plate and the expand control gone. `REVIEW-AUDIT.md` lists Labels
unbolded among the groups, so the name is live's own, and it stays under the
same rule as `Comming Soon`.

**The layers panel could not be used by keyboard at all.** Its 29 switches are
`<span role="switch">` inside a `<label>`, and a label names only form
controls, so every one of them announced just "switch, on" with no idea which
layer. A span also takes no focus, so none could be reached. Each now carries
its own name — the layer's for a row, `All of <section>` for a section master
— and `tabindex="0"`.

That exposed a second gap: the Enter/Space forwarder looked for
`[data-id], [data-toggle], [data-pcol]` only, so a focused switch still did
nothing when pressed. `[data-act]` is now in that list, which is where it
belonged — real buttons and links return above it, so it reaches only elements
with no key behaviour of their own. Enter and Space both toggle, masters
included.

Behaviour otherwise sound, once expanded so the layers have something to act
on (collapsed, every preset reads 9 nodes and looks broken): Full Network
1,717 nodes, **Feeders Only 22**, Bare Drawing 1,717 with the badges and
expand controls off. Individual switches toggle and redraw.

**The Change log is clean.** Empty it reads `Nothing changed yet` over `Turn on
Edit Mode, pick a DT, then move, unlink or reconfigure it.`; filled it groups
by asset with a tinted order chip, a ghost Undo per row, and `Affected
feeders` / `Report`. Verified: two edits gave `2 changes on 2 assets`, Undo
took it to `1 change on 1 asset` with the singular right, and the feeders
toggle flips both ways. Zero off-scale spacing, type 12/16, radii 4px. The
simulation name and description stand whenever Edit Mode is on, which is M9's
fix still holding.

Two notes, neither fixed:

- **16 buttons still announce nothing**: the 8 left-rail icons and the 8
  camera-bar controls. Every other icon button carries a `title`, which names
  it. These two groups are a different surface from the panels and are left
  for a pass of their own. `close-panel` was in this list and is fixed, being
  the panel's own control.
- **Two full-round radius values coexist**: `999px` in the hand-written CSS,
  which is the recorded house value for dots and pills, and `9999px` from nine
  `rounded-full` utilities. Both exceed any half-height, so they render
  identically. Recorded rather than churned.

### Every control now announces itself — 30 Dec 2026

The sixteen are done, but two of them were not what I said they were when I
reported them. **The camera bar was never nameless**: `CAM_GROUPS` carries a
label per button and `cameraBar()` already emits it as both `title` and
`aria-label` — Pan up, Pan down, Zoom in, Reset view and the rest. I had
grouped eight buttons by their CSS class and assumed. The eight were
`toggleBtn`, the expand control that sits on **every expandable node**, which
is why there were so many.

| was | now |
|---|---|
| `toggleBtn`, one per expandable node | `Expand <name>` / `Collapse <name>`, following its own state |
| the substation's `Show` / `Hide` | `Show <name>` / `Hide <name>`, as the landing card's Show already did |
| the 8 disabled rail icons | `aria-hidden="true"` |

**The rail is hidden rather than named, deliberately.** Those eight are
disabled stand-ins for a product nav this prototype does not implement. Any
name would invent a section that does not exist — the same objection that kept
the pole's Power Rating at NA — and being disabled they take no focus, so
hiding them makes nothing unreachable.

Audited across landing, line view, layers open and directory open: **zero
nameless interactive elements**, 185 checked on the landing page alone.

### Camera bar and Move Tools, checked — 30 Dec 2026

**Move Tools had no menu.** This spec's own table lists three of the five tools
as popovers and gives Move Tools' row shape exactly — `min-w-[200px]`, rows
`flex w-full items-center gap-3 p-2`, a 40px icon box at `size-5`, label
`text-sm font-semibold text-slate-900`, active `bg-indigo-50`, rule
`h-px w-full bg-slate-100`, **two rows only: Move, Recenter View**. The build
passed no menu at all, so `bar-move` lit the tool and opened nothing. Built to
that spec and measured against it: 200px wide, 40×40 icon box, two rows, Move
marked active, zero off-scale.

Move is the resting mode rather than an action, so its row shows which mode is
current and clicking it closes the menu. That is not a dead row — `bar-move`
toggles the menu shut. Recenter View does what the camera bar's Reset view
does, which is live's arrangement: live keeps Recenter in both places.

**The camera bar needed nothing.** It was already fully named — `CAM_GROUPS`
carries a label per button, emitted as both `title` and `aria-label`. 40×40
buttons, 4px radius, 8px gaps, 6px padding, 140ms, all on scale.

Measured, and identical to the run before the last eight commits, so no drift:

| | |
|---|---|
| fit scale | 0.3 |
| zoom-in clamp | exactly 2.0 |
| zoom-out clamp | exactly 0.04 |
| recenter | restores 0.3 |
| pan right then left | returns to the same pixel |
| pan down then up | returns to the same pixel |

The horizontal pan step is ~73px against ~144px vertical, which is the handler
taking a fraction of each viewport dimension rather than a fixed distance.

Two things left as questions rather than decided:

- ~~**`CAM_GROUPS` pairs Down before Up.**~~ **Flipped on Muktai's call, 30 Dec
  2026.** The bar now reads Pan up, Pan down, Pan left, Pan right, Zoom in,
  Zoom out, Reset view, so the vertical pair runs the same way round as the
  horizontal one beside it. Nothing is matched either way: live has no camera
  bar. Behaviour is untouched — up then down still returns to the same pixel,
  and the clamps are still 2.0 and 0.04.
- **Recenter View leaves the menu open.** The share menu does the same, and
  there it has a reason — the fallback link needs reading. Recenter has no such
  reason, but closing on action is behaviour no capture records, so it goes
  with the outside-click question rather than being invented.
