#!/usr/bin/env python3
# Assembles the DT Health dashboard page: AT&C's head/style/sprite (same Figma file,
# same EDGE tokens) + a DT-Health body built from the live screen's structure and data.
import io, os, re
import pagedata

PD = pagedata.build()
CNT = PD['counts']
CRIT_TOTAL = sum(CNT.values())

SRC = '/Users/muktai/Documents/GitHub/AtmosHydra/design/electra-atc-dashboard.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.html')

src = io.open(SRC, encoding='utf-8').read().split('\n')
head = '\n'.join(src[0:315])                      # up to just before </style>
head = head.replace('<title>Electra &#8212; AT&amp;C Losses</title>', '<title>Electra — DT Health</title>')
head = head.replace('<title>Electra — AT&amp;C Losses</title>', '<title>Electra — DT Health</title>')
sprite = '\n'.join(src[316:348])                  # </head><body> + the icon sprite

# ---------------------------------------------------------------- live data
DAYS = ['%d Oct' % d for d in range(1, 32)]
TOTAL = [31268,31475,31578,31635,31692,31770,31902,32063,32319,32551,32702,32908,33112,33270,33705,
         33780,34222,34389,34578,34703,34853,35108,35510,35652,35667,35807,35854,36003,36035,36062,36065]
OVER_P = [0.19,0.17,0.19,0.02,0.01,0.06,0.09,0.14,0.11,0.08,0.13,0.97,0.98,0.69,0.78,0.60,0.38,0.42,
          0.44,0.44,0.52,0.48,0.49,0.34,0.31,0.35,0.29,0.41,0.36,0.90,1.24]
OVER_A = [58,55,59,7,4,19,30,46,36,27,42,320,323,230,262,201,129,145,153,154,180,168,175,120,112,125,
          104,147,129,325,449]
APPR_P = [59.12,56.52,57.13,68.99,95.03,65.26,64.98,68.13,68.75,68.79,67.90,46.24,44.71,42.67,40.01,
          37.51,42.13,42.02,41.18,43.13,41.27,46.58,44.93,53.66,47.66,38.81,55.27,42.37,39.25,38.43,17.37]
APPR_A = [18486,17791,18041,21826,30118,20733,20729,21845,22218,22392,22206,15216,14806,14195,13485,
          12670,14418,14451,14239,14967,14383,16353,15955,19130,16998,13898,19815,15254,14142,13859,6265]
UNDR_P = [40.69,43.30,42.68,30.98,4.95,34.68,34.93,31.73,31.14,31.13,31.97,52.79,54.31,56.64,59.21,
          61.90,57.49,57.56,58.38,56.43,58.22,52.94,54.58,46.01,52.03,60.84,44.44,57.22,60.40,60.67,81.38]
UNDR_A = [12724,13629,13478,9802,1570,11018,11143,10172,10065,10132,10454,17372,17983,18845,19958,
          20909,19675,19793,20186,19582,20290,18587,19380,16402,18557,21784,15935,20602,21764,21878,29351]

# risk timeline: high and medium traced off the live canvas, low reconciled to the day's total
RISK_H = [324,456,456,456,522,522,588,588,654,588,654,918,984,852,918,852,852,918,852,786,852,852,852,
          720,654,654,720,720,588,786,852]
RISK_M = [21262,21063,21262,23838,30707,23705,23507,24960,25026,24894,24894,21724,21922,21922,20931,
          18289,18487,18950,19280,20667,19478,20799,21526,22781,22054,20073,25225,22054,21328,19148,15911]
RISK_L = [max(0, TOTAL[i] - RISK_H[i] - RISK_M[i]) for i in range(31)]

ZONES = [
  ('JAIPUR_ZONE',    '-', '27,468', '623.81', '₹ 96,70,320', 0.36, 89.78, 9.86,  'Low'),
  ('KOTA_ZONE',      '-', '3,800',  '77.47',  '₹ 11,80,260', 1.50, 52.84, 45.66, 'Low'),
  ('BHARATPUR_ZONE', '-', '0',      '0.00',   '₹ 0',         0.00, 0.00,  0.00,  'Low'),
]
FEEDERS = [
  ('Badgaon',         'AEN_OM_ANTA',   'CHETAN MEENA',       '77',  '₹ 1,93,950', 29.87, 28.57, 41.56, 'Low'),
  ('Aashpura',        'AEN_OM_PAOTA',  'SANDEEP NEHRA',      '271', '₹ 61,830',    3.32, 96.68,  0.00, 'Low'),
  ('Shukalawas',      'AEN_OM_NAREDA', 'Ashok Kumar Yadav',  '98',  '₹ 86,040',    8.16, 70.41, 21.43, 'Low'),
  ('Sunariya',        'AEN_OM_ANTA',   'YOGESH KUMAR',       '61',  '₹ 56,070',   13.11, 86.89,  0.00, 'Low'),
  ('ITAWA NO.2 11KV', 'AEN_OM_ITAWA',  '-',                  '58',  '₹ 1,30,230', 12.07, 72.41, 15.52, 'Low'),
]

def heat(p):
    """live's continuous heat scale: #FEE4E2 at 0% to #F97066 at 100%, negatives clamped"""
    t = max(0.0, min(1.0, (p or 0) / 100.0))
    a, b = (254, 228, 226), (249, 112, 102)
    return '#%02X%02X%02X' % tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

# ---------------------------------------------------------------- extra CSS
CSS = """
/* ---------- DT Health: risk series, taken from live's own legend swatches ---------- */
:root{ --risk-high:#F97066; --risk-med:#FEC84B; --risk-low:#47CD89; }
.c-high{background:var(--risk-high)} .c-med{background:var(--risk-med)} .c-low{background:var(--risk-low)}
.cbx.risk-high{background:var(--risk-high);border-color:var(--risk-high)}
.cbx.risk-med{background:var(--risk-med);border-color:var(--risk-med)}
.cbx.risk-low{background:var(--risk-low);border-color:var(--risk-low)}

/* KPI change badge. Live uses raw Tailwind greens/reds here; these are the Figma's
   EDGE tokens, which is the one place the styling layer overrides live. */
.chg{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;
  font-size:12px;line-height:18px;font-weight:600;border:1px solid transparent;white-space:nowrap}
.chg-good{background:var(--success-50);border-color:var(--success-200);color:var(--success-700)}
.chg-bad{background:var(--error-50);border-color:var(--error-200);color:var(--error-700)}
.chg-note{font-size:12px;line-height:18px;color:var(--gray-500);white-space:nowrap}
.kpi-chg{display:inline-flex;align-items:center;gap:8px}

/* the four analysis tabs, full width, as live draws them */
.utabs{display:flex;align-items:stretch;gap:0;border-bottom:1px solid var(--gray-200);background:#fff;
  border-radius:4px 4px 0 0;overflow:hidden}
.utab{display:inline-flex;align-items:center;gap:6px;height:48px;padding:0 20px;font-size:14px;
  line-height:20px;font-weight:500;color:var(--gray-600);border-bottom:2px solid transparent}
.utab.on{background:var(--indigo-50);color:#444CE7;font-weight:600;border-bottom-color:#444CE7}
.utab[disabled]{color:var(--gray-400);cursor:not-allowed}
.utab .lock{color:var(--gray-400)}

/* the donut and its callout chips */
.donut-chip{position:absolute;padding:4px 10px;border-radius:4px;background:rgba(255,255,255,.72);
  box-shadow:0 5px 5px 0 rgba(0,0,0,.08);font-size:16px;line-height:24px;font-weight:600;white-space:nowrap}

/* the info tooltip on Potential Financial Impact, which live opens from the (i) */
.tipwrap{position:relative;display:inline-flex}
.tip{position:absolute;right:0;top:26px;z-index:40;width:360px;padding:12px 14px;border-radius:4px;
  background:var(--gray-900);color:#fff;box-shadow:var(--shadow-lg);display:none}
.tipwrap.open .tip{display:block}
.tip table{width:100%}
.tip td{padding:3px 0;font-size:12px;line-height:18px;color:#E9EAEB;vertical-align:top;text-align:left}
.tip td.k{white-space:nowrap;padding-right:10px;font-weight:600;color:#fff}

/* ---------- Critical: the fourth label ---------- */
:root{ --risk-crit:#B42318; }
.c-crit{background:var(--risk-crit)}
.cbx.risk-crit{background:var(--risk-crit);border-color:var(--risk-crit)}
.kpis.four .kpi{min-width:238px}
.kpi-foot{font-size:12px;line-height:18px;color:var(--gray-500);margin-top:2px}
/* the doc: always print the word next to the colour */
.rlabel{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
.amber.is-crit{background:var(--error-50);border-color:var(--error-200)}
.amber.is-crit .amber-ico{background:var(--error-100);color:var(--risk-crit)}
.amber.is-crit .amber-t{color:var(--risk-crit)}
.amber.is-crit .rb-chip{border-color:var(--error-200);color:var(--risk-crit)}
.amber.is-crit .rb-chip .sep{color:var(--error-200)}

/* ---------- DT detail page ---------- */
.dt-badge{display:inline-flex;align-items:center;gap:6px;padding:2px 10px;border-radius:999px;
  font-size:12px;line-height:18px;font-weight:600;border:1px solid transparent}
.dt-badge.crit{background:var(--error-50);border-color:var(--error-200);color:var(--risk-crit)}
.dt-badge.high{background:var(--error-50);border-color:var(--error-200);color:var(--error-700)}
.dt-badge.med{background:var(--warning-50);border-color:var(--warning-200);color:var(--warning-700)}
.dt-badge.low{background:var(--success-50);border-color:var(--success-200);color:var(--success-700)}
.dt-badge.none{background:var(--gray-50);border-color:var(--gray-200);color:var(--gray-600)}
.chip-meter{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:4px;
  background:var(--indigo-50);border:1px solid var(--indigo-200);font-size:14px;font-weight:600;color:var(--gray-800)}
/* weekly risk strip: 12 completed weeks, one cell each */
.wstrip{display:flex;gap:6px;align-items:flex-end;overflow-x:auto;padding:4px 0 2px}
.wcell{flex:1 0 64px;min-width:64px;border-radius:4px;border:1px solid transparent;padding:8px 6px;
  text-align:center;background:var(--gray-50)}
.wcell .wk{font-size:11px;line-height:16px;color:var(--gray-500);white-space:nowrap}
.wcell .wr{font-size:16px;line-height:22px;font-weight:700;margin-top:2px}
.wcell .wc{font-size:10px;line-height:14px;color:var(--gray-500)}
.wcell.r-H{background:#FEE4E2} .wcell.r-H .wr{color:var(--error-700)}
.wcell.r-M{background:var(--warning-50)} .wcell.r-M .wr{color:var(--warning-700)}
.wcell.r-L{background:var(--success-50)} .wcell.r-L .wr{color:var(--success-700)}
.wcell.r-none{background:var(--gray-100)} .wcell.r-none .wr{color:var(--gray-400)}
.wcell.is-crit{border-color:var(--risk-crit);box-shadow:0 0 0 1px var(--risk-crit) inset}
.wcell.in-range{outline:2px solid var(--indigo-200);outline-offset:1px}
.wlegend{display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--gray-600)}
.hist{font-size:13px;line-height:20px;color:var(--gray-600)}
.verify-strip{position:sticky;bottom:0;z-index:40;background:#fff;border-top:1px solid var(--gray-200);
  padding:16px 32px;display:flex;align-items:center;gap:12px;box-shadow:0 -8px 20px -2px rgba(112,121,143,.12)}
.verify-strip .msg{display:inline-flex;align-items:center;gap:10px;font-size:14px;color:var(--gray-700)}
.vstale{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:4px;
  font-size:14px;font-weight:500}
.vstale.ok{background:var(--success-50);color:var(--success-700)}
.vstale.old{background:var(--warning-50);color:var(--warning-700)}
.btn-wire{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:44px;padding:0 18px;
  border-radius:4px;border:1px solid var(--gray-300);background:#fff;box-shadow:var(--shadow-ctl);
  font-size:14px;font-weight:600;color:var(--gray-800)}
.btn-dis{height:44px;padding:0 20px;border-radius:4px;background:var(--gray-200);color:var(--gray-500);
  font-size:14px;font-weight:600;cursor:not-allowed}

/* ---------- the risk ribbon, and its period states ---------- */
.amber{transition:background .15s ease,border-color .15s ease}
/* the Figma's copy is one short line; these sentences are longer, so the text
   block takes the slack and the stats keep their natural width by the button */
.amber-lead{flex:1 1 auto;min-width:300px;align-items:flex-start}
.amber-stats{flex:0 0 auto;min-width:0}
.amber-stat{min-width:0}
.amber-stat .k,.amber-stat .v{white-space:nowrap}
.amber-s{max-width:72ch}
.amber-head{display:flex;align-items:center;gap:10px}
.rb-chip{display:inline-flex;align-items:center;gap:6px;padding:1px 8px;border-radius:999px;
  background:#fff;border:1px solid var(--warning-300);font-size:12px;line-height:18px;
  font-weight:600;color:var(--warning-700);white-space:nowrap}
.rb-chip .sep{color:var(--warning-300)}
.amber-stat .v.na{color:var(--gray-400)}
/* a window too short to classify risk: nothing to warn about, so the ribbon drops
   out of its amber alert state rather than reporting a hollow zero */
.amber.is-muted{background:var(--gray-50);border-color:var(--gray-200)}
.amber.is-muted .amber-ico{background:var(--gray-100);color:var(--gray-500)}
.amber.is-muted .amber-t{color:var(--gray-700)}
.amber.is-muted .amber-s{color:var(--gray-600)}
.amber.is-muted .rb-chip{border-color:var(--gray-300);color:var(--gray-600)}
.amber.is-muted .rb-chip .sep{color:var(--gray-300)}
.amber.is-muted .btn-black{background:var(--gray-200);color:var(--gray-500);cursor:not-allowed}
/* the Frequency control, the one inert filter this page wires up */
.sel.live{cursor:pointer;position:relative}
.sel.live:hover{border-color:var(--gray-400)}
.freq-menu{position:absolute;left:0;top:46px;z-index:50;min-width:230px;padding:4px;background:#fff;
  border:1px solid var(--gray-200);border-radius:4px;box-shadow:var(--shadow-lg);display:none}
.sel.live.open .freq-menu{display:block}
.freq-opt{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border-radius:4px;
  text-align:left;font-size:14px;line-height:20px;color:var(--gray-700)}
.freq-opt:hover{background:var(--gray-50)}
.freq-opt.on{background:var(--indigo-50);color:#444CE7;font-weight:600}
.freq-opt .rng{margin-left:auto;font-size:12px;color:var(--gray-500)}
.freq-opt.on .rng{color:#444CE7}

/* chart plumbing */
.plotbox{position:relative}
.legend.above{margin-top:0;margin-bottom:16px;padding-top:0;padding-bottom:16px;border-top:none;
  border-bottom:1px solid var(--gray-200)}
.x-lab{text-align:center;font-size:12px;line-height:18px;color:var(--gray-600);margin-top:4px}
.metrics thead th{position:sticky;top:0;z-index:1}
.metrics .mrow-h{display:flex;align-items:center;gap:10px;white-space:nowrap}
.metrics-head{display:flex;align-items:center;gap:10px;padding:16px;font-size:14px;line-height:20px;
  font-weight:600;color:var(--gray-900);border-bottom:1px solid var(--gray-200)}
.viewmore-wrap{display:flex;justify-content:center}
"""

# ---------------------------------------------------------------- spec note
SPECNOTE = """
<div class="specnote" id="specnote">
  <div class="specnote-in">
    <div class="specnote-top">
      <span class="specnote-tag">BASE + 2</span>
      <span class="specnote-title">DT Health &#8212; the shipped screen in the dashboard file's design language, plus the risk ribbon and the Critical label.</span>
      <button class="specnote-toggle" id="specnote-toggle">Hide notes</button>
    </div>
    <div class="specnote-body">
      <div>
        <h4>Change 2 &#8212; Critical, the fourth label</h4>
        <ul>
          <li>From <b>DT Health: Monthly Risk Rules (4-week)</b>. A <b>Critical week</b> is one where the DT is High, all 4 weeks of the window are rated, and at least 3 of the 4 are High; a period is Critical if it holds at least one Critical week. <code>WINDOW_WEEKS&nbsp;=&nbsp;4</code>, <code>CRITICAL_MIN_HIGH_WEEKS&nbsp;=&nbsp;3</code>. The implementation is checked against <b>all 14 worked examples in the doc, and passes every one</b> (<code>critical.py</code>).</li>
          <li>Jurisdiction page: four Overview cards with Critical first and &#8220;N Critical in latest week&#8221;; the ribbon becomes <b>Critical DTs</b> with &#8220;View Critical DTs&#8221;; four rows and four donut segments; a fourth line on DT Risk Profile Over Time; <b>Critical DTs</b> and <b>High DTs</b> columns on both summary tables, sorted Critical-first. Colours are the doc's: Critical dark red <code>#B42318</code>, then red, amber, green &#8212; and <b>the word is always printed beside the colour</b>.</li>
          <li>DT page (Figma <code>7804:65801</code>): Critical DT Health ribbon, risk badge plus &#8220;Now: &#8230;, n of last 4 weeks High&#8221; with its reason on hover, the <b>weekly risk strip</b> of 12 completed weeks with Critical weeks outlined and the selected period highlighted, a <b>weekly detail table</b> behind each rating, the history line, and the pinned verify strip.</li>
          <li><b>Where the numbers come from.</b> Live gives the month's High/Medium/Low split but exposes <b>no per-DT weekly ratings</b>, so weekly sequences are modelled per DT and Critical is then <i>computed by the rule</i> rather than chosen. The model is calibrated to the one real Critical rate in the doc (Kotputli, 37 of 2,925 in October). Month totals stay live's, and <b>Critical + High + Medium + Low = 31,268</b> on every view, as check E2 requires. Swap the fixture for real weekly ratings and every count becomes real.</li>
          <li>Not built: background shading of Critical weeks on Load Over Time. The Figma's DT chart is hourly over one day, so there are no weeks to shade; the shading belongs on the weekly strip, where it is, and on the load chart only once the period spans weeks.</li>
        </ul>
        <h4>Change 1 &#8212; the risk ribbon</h4>
        <ul>
          <li>The ribbon (Figma <code>5607:59394</code>) now states <b>which period its figures cover</b>, in a chip beside the title, and reads its stats from the selected window. The <b>Frequency control drives it</b> &#8212; Day, Week, Month or 3 months &#8212; and the date pill follows. <b>Only the ribbon responds</b>; every other figure on the page stays on the October snapshot.</li>
          <li><b>Day and Week carry no risk split.</b> Read off live: at 21 Oct the product returns High Risk 0, Low Risk 0 and all 34,853 DTs as Medium; the week of 5&#8211;11 Oct behaves the same. The split only resolves at a month or longer. So for those windows the ribbon drops its amber alert state, shows At risk and Share as <code>&#8212;</code>, says why, and disables the button &#8212; rather than printing the literal <code>0</code> live shows, which reads as &#8220;nothing at risk&#8221;.</li>
          <li>Figures per window, all read from live: <b>Day</b> 34,853 total, no split &#183; <b>Week</b> 31,692 total, no split &#183; <b>Month</b> 182 of 31,268, 0.58% &#183; <b>Oct&#8211;Dec</b> 249 of 31,268, 0.80%. Totals are the DT population with data, not a sum across months, which is why a quarter shows the same 31,268 as October.</li>
          <li>A multi-month window took about 19 seconds to return on live. Build a loading state for the ribbon.</li>
          <li>The Figma's three stats (At risk / Total / Share) are kept; live ships only two, without Share. Share is computed from the other two.</li>
        </ul>
        <h4>What the rest of this is</h4>
        <ul>
          <li><b>Structure and data are live's</b>, read from <code>/analytics/dashboard/asset_health/jurisdiction/&#8230;</code> for JVVNL Discom, 1&#8211;31 Oct 2026, captured 25 Nov 2026. <b>Styling is the Figma's</b> (<code>5607:59231</code>, &#8220;DT Health 25&#8221;). Where the two disagree, live wins on what exists and the Figma wins on how it looks.</li>
          <li>Figures are a frozen snapshot. Filters, sort arrows and search boxes are inert; <code>View more</code> and the banner buttons do not navigate.</li>
          <li>Heatmap on the two <i>Frequently&#8230;</i> columns interpolates <code>#FEE4E2</code> at 0% to <code>#F97066</code> at 100%, measured off live cell by cell. Continuous, not stepped.</li>
          <li>Risk series colours are live's own legend swatches: <code>#F97066</code> / <code>#FEC84B</code> / <code>#47CD89</code> &#8212; Error&#8239;400, Warning&#8239;300, Success&#8239;400 in the Figma's variables.</li>
        </ul>
      </div>
      <div>
        <h4>Decisions worth a second opinion</h4>
        <ol>
          <li><b>Live colours &#8220;Appropriately Utilized&#8221; amber and &#8220;Frequently Underloaded&#8221; green</b>; the Figma does the opposite. Live is reproduced here, but green for underloaded reads wrong &#8212; worth confirming which is intended.</li>
          <li><b>Live prints <code>1.54e4%</code></b> on the Frequently Overloaded tile. Rendered here as <code>15,400%</code>; the raw exponent is a formatting defect to fix.</li>
          <li><b>Change badges follow live's semantics</b> &#8212; more of a bad thing is red &#8212; but use the Figma's EDGE tokens instead of live's raw Tailwind greens and reds. Badge colour for the three DT Count tiles is inferred from that rule, not observed.</li>
          <li><b>The risk timeline is traced from live's canvas</b> (within roughly 3%), as the series is not exposed in the DOM; Low is reconciled to each day's total. Wire it to the real feed. Every other figure on the page is read directly.</li>
          <li><b>Live and the Figma name things differently</b>: Underloaded/Underutilised, Utilized/Utilised, DT Capacity Utilization/DT Load Over Time, by Zone/by Divisions. Live's wording is used throughout.</li>
          <li><b>The Figma adds a Verified DTs column and a per-row Verify button</b> to both tables, and a Share stat on the amber banner. None exists live, so none is built.</li>
        </ol>
      </div>
    </div>
  </div>
</div>
"""

# ---------------------------------------------------------------- helpers
def kpi(label, value, pct=None, bad=False, note='vs last month', tip=False, foot=None, down=False):
    info = ('<span class="tipwrap" id="pfi-tip"><button class="kpi-info" data-tip><svg width="20" height="20"><use href="#i-info"/></svg></button>'
            '<div class="tip"><table>'
            '<tr><td class="k">Potential Financial Impact =</td><td>High Risk DTs * Blended Cost</td></tr>'
            '<tr><td class="k">Blended Cost =</td><td>Prob (Replacement) * Avg Cost of DT + Prob (Repair) * Avg Cost of Repair</td></tr>'
            '<tr><td class="k">Cost by Power Rating =</td><td>Prob (Replacement) * Cost of DT + Prob (Repair) * Cost of Repair</td></tr>'
            '</table></div></span>') if tip else \
           '<button class="kpi-info"><svg width="20" height="20"><use href="#i-info"/></svg></button>'
    chg = ''
    if pct is not None:
        cls = 'chg-bad' if bad else 'chg-good'
        arrow = 'i-arr-dn' if down else 'i-arr-up'
        chg = ('<span class="kpi-chg"><span class="chg %s"><svg width="12" height="12"><use href="#%s"/></svg>%s</span>'
               '<span class="chg-note">%s</span></span>' % (cls, arrow, pct, note))
    ft = ('<div class="kpi-foot">%s</div>' % foot) if foot else ''
    return ('<div class="kpi w-flex">%s<div class="kpi-label">%s</div>'
            '<div class="kpi-row"><span class="kpi-val">%s</span>%s</div>%s</div>' % (info, label, value, chg, ft))

def th(label, sortable=True, wrap=False, left=False):
    cls = ' '.join(filter(None, ['wrapz' if wrap else '', 'left' if left else '']))
    srt = '<svg class="srt" width="16" height="16"><use href="#i-sort"/></svg>' if sortable else ''
    return '<th%s><span class="th-in">%s%s</span></th>' % ((' class="%s"' % cls) if cls else '', label, srt)

CRIT_BY = dict((n, (c, h)) for n, c, h in PD['zone_split'] + PD['feed_split'])


def summary_rows(rows, feeder=False):
    out = []
    rows = sorted(rows, key=lambda r: -CRIT_BY.get(r[0], (0, 0))[0])
    for r in rows:
        if feeder:
            name, div, chg, tot, imp, a, b, c, acc = r
            cells = ('<td class="left name"><span class="lnk" data-feeder="%s">%s</span><span class="sub">%s</span></td>'
                     '<td>%s</td><td class="ell">%s</td><td class="num">%s</td><td class="num">%s</td>'
                     % (name, name, 'XYX Substation', div, chg, tot, imp))
        else:
            name, chg, tot, cap, imp, a, b, c, acc = r
            cells = ('<td class="left name">%s</td><td class="dash">%s</td><td class="num">%s</td>'
                     '<td class="num">%s</td><td class="num">%s</td>' % (name, chg, tot, cap, imp))
        c_crit, c_high = CRIT_BY.get(r[0], (0, 0))
        cells += ('<td class="num">%s</td><td class="num">%s</td>'
                  % ('{:,}'.format(c_crit), '{:,}'.format(c_high)))
        cells += '<td class="hm" style="background:%s">%.2f%%</td>' % (heat(a), a)
        cells += '<td class="hm" style="background:%s">%.2f%%</td>' % (heat(b), b)
        cells += '<td class="num">%.2f%%</td>' % c
        cells += '<td><span class="pill pill-%s">%s</span></td>' % (acc.lower(), acc)
        out.append('<tr>%s</tr>' % cells)
    return '\n'.join(out)

# ---------------------------------------------------------------- body
BODY = []
A = BODY.append

A(SPECNOTE)
A('<div class="app">')
A('''  <aside class="rail">
    <span class="rail-mark"><svg width="20" height="20"><use href="#i-bolt"/></svg></span>
    <button class="rail-btn" title="AI Chat"><svg width="22" height="22"><use href="#i-target"/></svg></button>
    <button class="rail-btn" title="Map"><svg width="22" height="22"><use href="#i-pin"/></svg></button>
    <button class="rail-btn" title="Filters"><svg width="22" height="22"><use href="#i-layers"/></svg></button>
    <button class="rail-btn" title="Tasks"><svg width="22" height="22"><use href="#i-copy"/></svg></button>
    <button class="rail-btn is-active" title="Analytics"><svg width="22" height="22"><use href="#i-chart"/></svg></button>
    <button class="rail-btn" title="Catalog"><svg width="22" height="22"><use href="#i-clock"/></svg></button>
    <button class="rail-btn" title="Directory"><svg width="22" height="22"><use href="#i-users"/></svg></button>
    <div class="rail-foot"><span class="rail-av">MU</span></div>
  </aside>''')
A('  <div class="main">')

# header
A('''    <header class="headsec">
      <div class="headsec-in">
        <div class="page-head">
          <nav class="crumbs">
            <span class="crumb-home"><svg width="20" height="20"><use href="#i-home"/></svg></span>
            <svg class="crumb-sep" width="16" height="16"><use href="#i-chev-r"/></svg>
            <button class="crumb">Dashboard</button>
            <svg class="crumb-sep" width="16" height="16"><use href="#i-chev-r"/></svg>
            <button class="crumb" id="crumb-back" hidden>DT Health - JVVNL Discom</button><svg class="crumb-sep" id="crumb-sep2" width="16" height="16" hidden><use href="#i-chev-r"/></svg><span class="crumb is-current" id="crumb-now">DT Health - JVVNL Discom</span>
          </nav>
          <div class="head-row">
            <div class="head-text">
              <h1 class="page-title">DT Health<span class="juris" id="page-juris">JVVNL Discom</span><span id="page-chip"></span></h1>
              <p class="page-sub" id="page-sub">Track DT health metrics to flag risk early and prevent failures</p>
            </div>
            <div class="head-side">
              <button class="btn-scope"><svg width="20" height="20"><use href="#i-pin"/></svg><span id="scope-label">JVVNL Discom</span><svg width="20" height="20"><use href="#i-chev-d"/></svg></button>
            </div>
          </div>
          <div class="hr"></div>
        </div>
        <div class="filters">
          <div class="filter-group">
            <button class="btn-date"><svg width="20" height="20"><use href="#i-cal"/></svg><span id="date-pill">01 Oct 26 - 31 Oct 26</span></button>
            <div class="sel live" id="freq" style="width:196px"><span class="k">Frequency</span><span class="v" id="freq-v">Month</span><svg width="20" height="20" style="margin-left:auto;color:var(--gray-500)"><use href="#i-chev-d"/></svg><div class="freq-menu" id="freq-menu"></div></div>
          </div>
          <div class="filter-group">
            <div class="sel-ok" style="width:186px"><span style="display:inline-flex;align-items:center;gap:8px"><svg width="20" height="20" style="color:var(--success-600)"><use href="#i-verified"/></svg>Verified DTs</span><svg width="20" height="20" style="color:var(--gray-500)"><use href="#i-chev-d"/></svg></div>
            <div class="sel" style="width:195px"><span class="k">Currency</span><span class="v">INR (₹)</span><svg width="20" height="20" style="margin-left:auto;color:var(--gray-500)"><use href="#i-chev-d"/></svg></div>
          </div>
        </div>
      </div>
    </header>''')

# verification banner — live's own red state at 6%
A('''    <div class="alertbar is-low">
      <div class="alertbar-in">
        <span class="alert-ico"><svg width="20" height="20"><use href="#i-alert-c"/></svg></span>
        <p class="alert-txt">6 % &#8226; 31,268 / 5,18,371 DTs with risk data are verified &#8226; Verification percentage uses DTs with risk data in the selected period.</p>
        <span class="alert-act">
          <button class="alert-link" style="color:var(--error-700)">View Unverified DTs</button>
          <span class="alert-arrow" style="color:var(--error-700)"><svg width="20" height="20"><use href="#i-arr-ur"/></svg></span>
        </span>
      </div>
    </div>''')

A('    <div class="body">')
A('     <div id="view-jurisdiction">')

# Overview + KPIs
A('      <section class="wrap"><div class="overview-lbl">Overview</div><div class="kpis">')
A(kpi('Total DTs', '31,268', '95.84%'))
A(kpi('Total Capacity', '701.30 MVA', '80.88%'))
A(kpi('Potential Financial Impact', '₹ 1,08,50,580', tip=True))
A('</div><div class="kpis four" style="margin-top:16px">')
A(kpi('Critical DTs', '{:,}'.format(CNT['Critical']), '366.67%', bad=True,
      foot='%s Critical in latest week' % '{:,}'.format(PD['latest_week_critical'])))
A(kpi('High Risk DTs', '{:,}'.format(CNT['High']), '366.67%', bad=True))
A(kpi('Medium Risk DTs', '{:,}'.format(CNT['Medium']), '60.9%', bad=True))
A(kpi('Low Risk DTs', '{:,}'.format(CNT['Low']), '125.6%'))
A('</div></section>')

# the risk ribbon (Figma 5607:59394), rendered per selected period
A('      <section class="wrap"><div id="ribbon"></div></section>')

# DT Count by Risk
def _pc(n): return '%.2f%%' % (100.0 * n / CRIT_TOTAL)
risk_rows = [('Critical', 'c-crit', _pc(CNT['Critical']), '{:,}'.format(CNT['Critical']), '366.67%', True),
             ('High Risk', 'c-high', _pc(CNT['High']), '{:,}'.format(CNT['High']), '366.67%', True),
             ('Medium Risk', 'c-med', _pc(CNT['Medium']), '{:,}'.format(CNT['Medium']), '60.9%', True),
             ('Low Risk', 'c-low', _pc(CNT['Low']), '{:,}'.format(CNT['Low']), '125.6%', False)]
rr = []
for i, (nm, cls, pct, tot, chg, bad) in enumerate(risk_rows):
    rr.append('<tr%s><td class="left lg"><span class="icell"><span class="dot-cap %s"></span>%s</span></td>'
              '<td class="num">%s</td><td class="num">%s</td>'
              '<td><span class="kpi-chg"><span class="chg %s"><svg width="12" height="12"><use href="#i-arr-up"/></svg>%s</span>'
              '<span class="chg-note">vs last month</span></span></td>'
              '<td style="width:48px"><svg width="20" height="20" style="color:var(--gray-400);margin:auto"><use href="#i-chev-r"/></svg></td></tr>'
              % (' class="alt"' if i % 2 == 1 else '', cls, nm, pct, tot, 'chg-bad' if bad else 'chg-good', chg))
A('''      <section class="wrap"><div class="sec-label">DT Count by Risk</div>
        <div class="card"><div class="donut-row">
          <div class="donut-wrap" id="donut"></div>
          <div class="donut-tbl"><table>
            <thead><tr><th class="plain left">Risk Level</th><th class="plain">Percentage of DTs</th><th class="plain">Total Number of DTs</th><th class="plain"></th><th class="plain"></th></tr></thead>
            <tbody>%s</tbody>
          </table></div>
        </div></div>
      </section>''' % '\n'.join(rr))

# risk profile chart
A('''      <section class="wrap"><div class="sec-label">DT Risk Profile Over Time</div>
        <div class="chart-card">
          <div class="legend above">
            <span class="leg"><span class="sw c-crit"></span>Critical DTs</span>
            <span class="leg"><span class="sw c-high"></span>High Risk DTs</span>
            <span class="leg"><span class="sw c-med"></span>Medium Risk DTs</span>
            <span class="leg"><span class="sw c-low"></span>Low Risk DTs</span>
          </div>
          <div class="chart-area"><span class="y-lab">Number Of DTs</span><div class="plot plotbox" id="risk-chart"></div></div>
          <div class="x-lab">Day</div>
        </div>
      </section>''')

# tabs
A('''      <section class="wrap"><div class="utabs">
        <button class="utab on">Load</button>
        <button class="utab">Voltage Regulation</button>
        <button class="utab" disabled>Power Factor<svg class="lock" width="16" height="16"><use href="#i-lock"/></svg></button>
        <button class="utab" disabled>Technical Loss<svg class="lock" width="16" height="16"><use href="#i-lock"/></svg></button>
      </div></section>''')

# DT Count tiles
A('      <section class="wrap"><div class="sec-label">DT Count</div><div class="kpis">')
A(kpi('Frequently Overloaded DTs', '155', '15,400%', bad=True))
A(kpi('Frequently Underloaded DTs', '26,669', '106.77%', bad=True))
A(kpi('Appropriately Utilized DTs', '4,444', '44.9%'))
A('</div></section>')

# capacity utilisation chart + metrics matrix
mhead = ''.join('<th>%s</th>' % d for d in DAYS)
def mrow(label, cls, pct, abs_, checked=True, info=True):
    cb = '<span class="cbx %s"><svg width="12" height="12"><use href="#i-check"/></svg></span>' % cls
    ic = '<svg width="16" height="16" style="color:var(--gray-400)"><use href="#i-info"/></svg>' if info else ''
    cells = ''
    for i in range(31):
        if pct is None:
            cells += '<td class="num">%s</td>' % ('{:,}'.format(abs_[i]))
        else:
            cells += '<td><span class="cell-2"><span class="pct">%.2f%%</span><span class="abs">%s</span></span></td>' % (pct[i], '{:,}'.format(abs_[i]))
    return '<tr><td class="left name"><span class="mrow-h">%s%s%s</span></td>%s</tr>' % (cb, label, ic, cells)

A('''      <section class="wrap"><div class="sec-label">DT Capacity Utilization Over Time</div>
        <div class="chart-card">
          <div class="legend above">
            <span class="leg"><span class="sw c-high"></span>Frequently Overloaded DTs</span>
            <span class="leg"><span class="sw c-med"></span>Appropriately Utilized DTs</span>
            <span class="leg"><span class="sw c-low"></span>Frequently Underloaded DTs</span>
          </div>
          <div class="chart-area"><span class="y-lab">Number of DTs</span><div class="plot plotbox" id="load-chart"></div></div>
          <div class="x-lab">Day</div>
        </div>
        <div class="metrics">
          <div class="metrics-head"><span class="cbx on"><svg width="12" height="12"><use href="#i-minus"/></svg></span>Show 3 of 3 Metrics</div>
          <div style="overflow-x:auto"><table style="min-width:2400px">
            <thead><tr><th class="left" style="min-width:260px"></th>%s</tr></thead>
            <tbody>%s%s%s%s</tbody>
          </table></div>
        </div>
      </section>''' % (mhead,
                       mrow('Total', 'grey', None, TOTAL, info=False),
                       mrow('Frequently Overloaded DTs', 'risk-high', OVER_P, OVER_A),
                       mrow('Appropriately Utilized DTs', 'risk-med', APPR_P, APPR_A),
                       mrow('Frequently Underloaded DTs', 'risk-low', UNDR_P, UNDR_A)))

# zone table
A('''      <section class="wrap">
        <div class="sec-bar"><div class="sec-label" style="margin:0">DT Load Summary by Zone</div>
          <div class="search"><svg width="20" height="20"><use href="#i-search"/></svg><input placeholder="Search by Zone Name"></div></div>
        <div class="card card-4"><table>
          <thead><tr>%s%s%s%s%s%s%s%s%s%s%s</tr></thead><tbody>%s</tbody>
        </table></div>
        <div class="viewmore-wrap"><button class="viewmore">View more<svg width="20" height="20"><use href="#i-plus"/></svg></button></div>
      </section>''' % (th('Zone', left=True), th('In Charge', False), th('Total DTs'),
                       th('Total Capacity (MWh)', wrap=True), th('Potential Impact (₹)', wrap=True),
                       th('Critical DTs', wrap=True), th('High DTs', wrap=True),
                       th('Frequently Overloaded DTs', wrap=True), th('Frequently Underloaded DTs', wrap=True),
                       th('Appropriately Utilized DTs', wrap=True), th('Data Accuracy', wrap=True),
                       summary_rows(ZONES)))

# feeder table
A('''      <section class="wrap">
        <div class="sec-bar"><div class="sec-label" style="margin:0">DT Load Summary by Feeder</div>
          <div class="search"><svg width="20" height="20"><use href="#i-search"/></svg><input placeholder="Search by Feeder Name or Code"></div></div>
        <div class="card card-4"><table>
          <thead><tr>%s%s%s%s%s%s%s%s%s%s%s</tr></thead><tbody>%s</tbody>
        </table></div>
        <div class="viewmore-wrap"><button class="viewmore">View more<svg width="20" height="20"><use href="#i-plus"/></svg></button></div>
      </section>''' % (th('Feeders', False, left=True), th('Division'), th('In-Charge'), th('Total DTs'),
                       th('Potential Impact (₹)', wrap=True),
                       th('Critical DTs', wrap=True), th('High DTs', wrap=True),
                       th('Frequently Overloaded DTs', wrap=True), th('Frequently Underloaded DTs', wrap=True),
                       th('Appropriately Utilized DTs', wrap=True), th('Data Accuracy', wrap=True),
                       summary_rows(FEEDERS, feeder=True)))

A('     </div>')   # view-jurisdiction

# ---------------------------------------------------------------- DT page
RNAME = {'H': 'High', 'M': 'Medium', 'L': 'Low', '-': 'No data'}
RCLS = {'H': 'high', 'M': 'med', 'L': 'low', '-': 'none'}
W = PD['weeks']
ST = PD['status']
DT_NAME = 'Ramcharan ke khet ke pass'

A('     <div id="view-dt" hidden>')

# the Critical ribbon, as the Figma draws it on this page (7804:65801)
A('      <section class="wrap"><div class="amber is-crit">'
  '<div class="amber-lead">'
  '<span class="amber-ico"><svg width="20" height="20"><use href="#i-alert-c"/></svg></span>'
  '<div><div class="amber-head"><span class="amber-t">Critical DT Health</span></div>'
  '<div class="amber-s">Duration %s</div></div></div>'
  '<div class="amber-stats">'
  '<div class="amber-stat"><div class="k">Occurrence</div><div class="v">%d</div></div>'
  '<div class="amber-stat"><div class="k">Critical weeks</div><div class="v">%s</div></div>'
  '<div class="amber-stat"><div class="k">Latest week</div><div class="v">%s</div></div>'
  '</div></div></section>'
  % ('5 Oct - 1 Nov 2026', len(PD['crit_oct_weeks']),
     ', '.join(PD['crit_oct_weeks']), RNAME[ST['now']]))

# the six meter tiles, straight from the Figma
A('      <section class="wrap"><div class="kpis">')
A(kpi('Capacity', '12 kVA'))
A(kpi('Phase Details', '1 Phase (R)'))
A(kpi('Sanctioned Load', '9 kVA'))
A('</div><div class="kpis" style="margin-top:16px">')
A(kpi('Overloaded Instances', '36%', '6%', down=True))
A(kpi('Under Utilised Instances', '28%', '6%', down=True))
A(kpi('High VR Instances', '28%', '6%', down=True))
A('</div></section>')

A('      <section class="wrap"><div class="utabs">'
  '<button class="utab on">Load</button>'
  '<button class="utab">Voltage Regulation</button>'
  '<button class="utab" disabled>Power Factor<svg class="lock" width="16" height="16"><use href="#i-lock"/></svg></button>'
  '<button class="utab" disabled>Technical Loss<svg class="lock" width="16" height="16"><use href="#i-lock"/></svg></button>'
  '</div></section>')

# weekly risk strip: the 12 completed weeks Critical is judged on
_cells = []
for _w in W:
    _cls = 'wcell r-%s' % (_w['r'] if _w['r'] != '-' else 'none')
    if _w['crit']:
        _cls += ' is-crit'
    if _w['inOct']:
        _cls += ' in-range'
    _cells.append('<div class="%s"><div class="wk">%s</div><div class="wr">%s</div><div class="wc">%s</div></div>'
                  % (_cls, _w['monday'], _w['r'] if _w['r'] != '-' else '—', _w['cause'] or '&nbsp;'))

A('      <section class="wrap"><div class="sec-label">Weekly risk</div>'
  '<div class="chart-card"><div class="wstrip">%s</div>'
  '<div class="wlegend">'
  '<span><b>H</b> High &#183; <b>M</b> Medium &#183; <b>L</b> Low &#183; <b>&#8212;</b> no data</span>'
  '<span><b>O</b> overloading &#183; <b>V</b> voltage</span>'
  '<span style="display:inline-flex;align-items:center;gap:6px">'
  '<span style="width:14px;height:14px;border:2px solid var(--risk-crit);border-radius:3px;display:inline-block"></span>'
  'Critical week</span>'
  '<span style="display:inline-flex;align-items:center;gap:6px">'
  '<span style="width:14px;height:14px;outline:2px solid var(--indigo-200);border-radius:3px;display:inline-block"></span>'
  'in the selected period</span>'
  '</div></div></section>' % ''.join(_cells))

# the weekly detail table, so each rating can be checked
_rows = []
for _w in W:
    if _w['r'] == '-':
        _rows.append('<tr><td class="left name">%s</td><td class="dash">&#8212;</td><td class="dash">&#8212;</td>'
                     '<td class="dash">&#8212;</td><td class="dash">&#8212;</td>'
                     '<td><span class="dt-badge none">No data</span></td></tr>' % _w['monday'])
    else:
        _rows.append('<tr><td class="left name">%s</td><td class="num">%.1f%%</td><td class="num">%.1f%%</td>'
                     '<td class="num">%.1f%%</td><td class="num">%.1f%%</td>'
                     '<td><span class="dt-badge %s">%s</span>%s</td></tr>'
                     % (_w['monday'], _w['ov'], _w['un'], _w['hvr'], _w['lvr'],
                        RCLS[_w['r']], RNAME[_w['r']],
                        ' <span class="dt-badge crit">Critical</span>' if _w['crit'] else ''))

A('      <section class="wrap"><div class="sec-label">Weekly detail</div>'
  '<div class="card card-4"><table><thead><tr>%s%s%s%s%s%s</tr></thead><tbody>%s</tbody></table></div>'
  '</section>'
  % (th('Week beginning', False, left=True), th('Overloading', False, wrap=True),
     th('Underloading', False, wrap=True), th('Frequently High VR', False, wrap=True),
     th('Low VR', False, wrap=True), th('Rating', False, wrap=True), ''.join(_rows)))

A('      <section class="wrap"><div class="sec-label">Load Over Time</div>'
  '<div class="chart-card"><div class="chart-area">'
  '<span class="y-lab">Power Load (kVA)</span><div class="plot plotbox" id="dt-load"></div></div>'
  '<div class="x-lab">Time</div></div></section>')

A('      <section class="wrap"><div class="sec-label">Daily Average Load Profile</div>'
  '<div class="chart-card"><div class="chart-area">'
  '<span class="y-lab">Power Load (kVA)</span><div class="plot plotbox" id="dt-avg"></div></div>'
  '<div class="x-lab">Time</div></div></section>')

A('      <section class="wrap"><p class="hist">Critical in: <b>Oct 2026</b>. '
  'Last appeared in the monthly email of 20 Nov 2026.</p></section>')
A('     </div>')   # view-dt

A('    </div>')    # body
A('  </div>')      # main
A('</div>')        # app

A('<div class="verify-strip" id="verify-strip" hidden>'
  '<span class="vstale old"><svg width="18" height="18"><use href="#i-clock"/></svg>Last Verified 31 days ago</span>'
  '<span class="msg"><svg width="18" height="18" style="color:var(--error-500)"><use href="#i-alert-c"/></svg>'
  'Complete verification to get a reliable and complete view.</span>'
  '<span style="margin-left:auto;display:inline-flex;gap:12px">'
  '<button class="btn-wire">Verify DT<svg width="16" height="16"><use href="#i-arr-ur"/></svg></button>'
  '<button class="btn-dis" disabled>Resolve</button></span></div>')

# slide-over, as live carries it
A('''<div class="fd-scrim" id="fd-scrim"></div>
<aside class="fd" id="fd" aria-label="DT details">
  <div class="fd-head">
    <div class="fd-eyebrow">DT</div>
    <div class="fd-title" id="fd-title">&#8212;</div>
    <button class="fd-x" id="fd-x"><svg width="18" height="18" style="transform:rotate(45deg)"><use href="#i-plus"/></svg></button>
  </div>
  <div class="fd-body">
    <div class="fd-card open" data-acc>
      <button class="fd-sum">Team Members<span class="mini mini-count">0 Members</span><svg class="chev" width="18" height="18"><use href="#i-chev-d"/></svg></button>
      <div class="fd-panel"><p class="tbl-note">No team members recorded for this DT.</p></div>
    </div>
  </div>
  <div class="fd-foot"><button class="btn-sec" id="fd-back">Back</button><button class="btn-black">Mark As Verified</button></div>
</aside>''')

# ---------------------------------------------------------------- script
SCRIPT = """
<script>
(function(){
  var RISK={c:%(rc)s,h:%(rh)s,m:%(rm)s,l:%(rl)s};
  var LOAD={o:%(lo)s,a:%(la)s,u:%(lu)s};
  var DAYS=%(days)s;
  var C={crit:'#B42318',high:'#F97066',med:'#FEC84B',low:'#47CD89'};

  /* round gridlines: live's risk chart runs 0-35,000 in 5,000s, and this reproduces it */
  function axis(v){
    var raw=v/8, p=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)), n=raw/p;
    var step=(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p;
    var max=Math.ceil(v/step)*step;
    return {max:max, lines:Math.round(max/step)};
  }

  /* ---- the risk profile: three filled lines on a shared axis, as live draws it ---- */
  function lineChart(el,series,colours){
    var W=el.clientWidth||1100,H=384,PL=56,PR=12,PT=12,PB=34;
    var AX=axis(Math.max.apply(null,[].concat.apply([],series))), max=AX.max, NL=AX.lines;
    var n=series[0].length, iw=W-PL-PR, ih=H-PT-PB;
    var x=function(i){return PL+(iw*i)/(n-1);}, y=function(v){return PT+ih-(ih*v)/max;};
    var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%%" height="'+H+'" preserveAspectRatio="none">';
    for(var g=0;g<=NL;g++){var gy=PT+(ih*g)/NL;
      s+='<line x1="'+PL+'" y1="'+gy+'" x2="'+(W-PR)+'" y2="'+gy+'" stroke="#EAECF0" stroke-width="1"/>';
      s+='<text x="'+(PL-8)+'" y="'+(gy+4)+'" text-anchor="end" font-size="11" fill="#667085">'+Math.round(max-(max*g)/NL).toLocaleString('en-IN')+'</text>';}
    series.forEach(function(ser,si){
      var d='',f='';
      ser.forEach(function(v,i){d+=(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)+' ';});
      f=d+'L'+x(n-1).toFixed(1)+' '+y(0)+' L'+x(0).toFixed(1)+' '+y(0)+' Z';
      s+='<path d="'+f+'" fill="'+colours[si]+'" opacity=".13"/>';
      s+='<path d="'+d+'" fill="none" stroke="'+colours[si]+'" stroke-width="2" stroke-linejoin="round"/>';
    });
    for(var i=0;i<n;i+=2)
      s+='<text x="'+x(i)+'" y="'+(H-12)+'" text-anchor="middle" font-size="11" fill="#667085">'+DAYS[i]+'</text>';
    return el.innerHTML=s+'</svg>';
  }

  /* ---- capacity utilisation: stacked columns, bad series on top ---- */
  function stackChart(el,stack,colours){
    var W=el.clientWidth||1100,H=384,PL=56,PR=12,PT=12,PB=34;
    var n=stack[0].length,totals=[];
    for(var i=0;i<n;i++){var t=0;stack.forEach(function(s){t+=s[i];});totals.push(t);}
    var AX=axis(Math.max.apply(null,totals)), max=AX.max, NL=AX.lines;
    var iw=W-PL-PR,ih=H-PT-PB,bw=Math.max(6,(iw/n)*0.52);
    var x=function(i){return PL+(iw*(i+0.5))/n;}, h=function(v){return (ih*v)/max;};
    var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%%" height="'+H+'" preserveAspectRatio="none">';
    for(var g=0;g<=NL;g++){var gy=PT+(ih*g)/NL;
      s+='<line x1="'+PL+'" y1="'+gy+'" x2="'+(W-PR)+'" y2="'+gy+'" stroke="#EAECF0" stroke-width="1"/>';
      s+='<text x="'+(PL-8)+'" y="'+(gy+4)+'" text-anchor="end" font-size="11" fill="#667085">'+Math.round(max-(max*g)/NL).toLocaleString('en-IN')+'</text>';}
    for(var i=0;i<n;i++){
      var base=PT+ih;
      for(var k=0;k<stack.length;k++){
        var hh=h(stack[k][i]); if(hh<=0) continue;
        s+='<rect x="'+(x(i)-bw/2).toFixed(1)+'" y="'+(base-hh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hh.toFixed(1)+'" fill="'+colours[k]+'"/>';
        base-=hh;
      }
    }
    for(var i=0;i<n;i+=2)
      s+='<text x="'+x(i)+'" y="'+(H-12)+'" text-anchor="middle" font-size="11" fill="#667085">'+DAYS[i]+'</text>';
    return el.innerHTML=s+'</svg>';
  }

  /* ---- the risk donut, with the Figma's floating percentage chips ---- */
  function donut(el){
    var segs=[{v:%(pcrit)s,c:C.crit},{v:%(phigh)s,c:C.high},{v:%(pmed)s,c:C.med},{v:%(plow)s,c:C.low}];
    var S=312,R=112,T=34,cx=S/2,cy=S/2,gap=2.2,a=-90,s='';
    s+='<svg width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'">';
    segs.forEach(function(seg){
      var sweep=(seg.v/100)*360, a0=a+gap/2, a1=a+sweep-gap/2; a+=sweep;
      if(a1<=a0) return;
      var r0=a0*Math.PI/180, r1=a1*Math.PI/180;
      var x0=cx+R*Math.cos(r0), y0=cy+R*Math.sin(r0), x1=cx+R*Math.cos(r1), y1=cy+R*Math.sin(r1);
      s+='<path d="M '+x0.toFixed(1)+' '+y0.toFixed(1)+' A '+R+' '+R+' 0 '+((a1-a0)>180?1:0)+' 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+
         '" fill="none" stroke="'+seg.c+'" stroke-width="'+T+'" stroke-linecap="round"/>';
    });
    el.innerHTML=s+'</svg>'+
      '<span class="donut-chip" style="right:-10px;top:14px;color:'+C.crit+'">%(pcrit)s%%</span>'+
      '<span class="donut-chip" style="left:-18px;bottom:62px;color:'+C.med+'">%(pmed)s%%</span>'+
      '<span class="donut-chip" style="left:-6px;top:34px;color:'+C.low+'">%(plow)s%%</span>';
  }

  /* ---- the risk ribbon ------------------------------------------------
     Every figure below was read off live by setting the date range to that
     window. On Day and Week live classifies every DT as Medium and reports
     High Risk 0, so those windows carry no usable high-risk count. */
  var PERIODS=[
    {k:'day',   label:'Day',      range:'21 Oct 26',          pill:'21 Oct 26',             window:'21 Oct 2026',      total:34853, crit:%(wday)s,  note:'the week containing that day'},
    {k:'week',  label:'Week',     range:'05 - 11 Oct 26',     pill:'05 Oct 26 - 11 Oct 26', window:'05 - 11 Oct 2026', total:31692, crit:%(wweek)s, note:'that week'},
    {k:'month', label:'Month',    range:'01 - 31 Oct 26',     pill:'01 Oct 26 - 31 Oct 26', window:'Oct 2026',         total:31268, crit:%(wmonth)s,note:'any Critical week in the month'},
    {k:'range', label:'2 months', range:'01 Oct - 30 Nov 26', pill:'01 Oct 26 - 30 Nov 26', window:'Oct - Nov 2026',   total:31268, crit:%(wrange)s,now:%(wnow)s, note:'any Critical week in the range'}
  ];
  var period='month';
  function nf(n){return n.toLocaleString('en-IN');}
  function basis(p){
    var t='DTs with at least one Critical week in '+p.window+' \u2014 '+p.note+'.';
    if(p.k==='range') t+=' Totals are not additive across months.';
    return t;
  }
  function renderRibbon(){
    var p=null,i;
    for(i=0;i<PERIODS.length;i++) if(PERIODS[i].k===period) p=PERIODS[i];
    var share=((p.crit/p.total)*100).toFixed(2)+'%%';
    var el=document.getElementById('ribbon'); if(!el) return;
    el.className='amber is-crit';
    el.innerHTML=
      '<div class="amber-lead">'+
        '<span class="amber-ico"><svg width="20" height="20"><use href="#i-warn"/></svg></span>'+
        '<div><div class="amber-head"><span class="amber-t">Critical DTs</span>'+
          '<span class="rb-chip">'+p.window+'<span class="sep">\u00b7</span>'+p.label+'</span></div>'+
          '<div class="amber-s">'+basis(p)+'</div></div>'+
      '</div>'+
      '<div class="amber-stats">'+
        '<div class="amber-stat"><div class="k">Critical</div><div class="v">'+nf(p.crit)+'</div></div>'+
        (p.now!=null?'<div class="amber-stat"><div class="k">Critical now</div><div class="v">'+nf(p.now)+'</div></div>':'')+
        '<div class="amber-stat"><div class="k">Total</div><div class="v">'+nf(p.total)+'</div></div>'+
        '<div class="amber-stat"><div class="k">Share</div><div class="v">'+share+'</div></div>'+
      '</div>'+
      '<button class="btn-black">View Critical DTs<svg width="16" height="16"><use href="#i-arr-ur"/></svg></button>';
    document.getElementById('date-pill').textContent=p.pill;
    document.getElementById('freq-v').textContent=p.label;
    var menu=document.getElementById('freq-menu');
    menu.innerHTML=PERIODS.map(function(q){
      return '<button class="freq-opt'+(q.k===period?' on':'')+'" data-freq="'+q.k+'">'+q.label+
             '<span class="rng">'+q.range+'</span></button>';}).join('');
  }
  renderRibbon();
  document.addEventListener('click',function(e){
    var sel=document.getElementById('freq');
    var opt=e.target.closest&&e.target.closest('[data-freq]');
    if(opt){period=opt.getAttribute('data-freq');renderRibbon();sel.classList.remove('open');return;}
    if(e.target.closest&&e.target.closest('#freq')){sel.classList.toggle('open');return;}
    sel.classList.remove('open');
  });

  /* the DT page's hourly load, drawn as the Figma has it: a band between two
     dashed thresholds, the line turning red where it leaves the band */
  var LOADH=[11.3,11.8,12.5,8.6,9.0,12.2,11.9,12.1,14.0,14.2,15.32,15.1,12.6,12.5,12.5,12.5,12.6,13.6,14.6,15.0,15.4,15.1,14.3,12.4];
  var AVGH =[11.3,11.9,12.5,8.6,9.1,12.2,12.0,12.1,14.0,14.4,15.5,15.2,13.4,12.5,12.5,12.6,12.7,13.0,13.6,14.8,14.6,13.6,14.0,12.3];
  var HI=14, LO=10;
  function loadChart(el,vals){
    var W=el.clientWidth||1100,H=360,PL=52,PR=12,PT=12,PB=34;
    var lo=8,hi=18,iw=W-PL-PR,ih=H-PT-PB,n=vals.length;
    var x=function(i){return PL+(iw*i)/(n-1);}, y=function(v){return PT+ih-(ih*(v-lo))/(hi-lo);};
    var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%%" height="'+H+'" preserveAspectRatio="none">';
    for(var g=lo;g<=hi;g+=2){
      s+='<line x1="'+PL+'" y1="'+y(g)+'" x2="'+(W-PR)+'" y2="'+y(g)+'" stroke="#EAECF0"/>';
      s+='<text x="'+(PL-8)+'" y="'+(y(g)+4)+'" text-anchor="end" font-size="11" fill="#667085">'+(g<10?'0'+g:g)+'</text>';}
    // the band, then the thresholds
    s+='<rect x="'+PL+'" y="'+y(HI)+'" width="'+iw+'" height="'+(y(LO)-y(HI))+'" fill="#6172F3" opacity=".05"/>';
    [HI,LO].forEach(function(t){
      s+='<line x1="'+PL+'" y1="'+y(t)+'" x2="'+(W-PR)+'" y2="'+y(t)+'" stroke="#F04438" stroke-width="1.2" stroke-dasharray="6 5"/>';});
    // split the line into in-band and out-of-band runs
    var d='',seg=[],prev=null;
    function flush(){ if(seg.length<2){seg=[];return;}
      var dd=''; seg.forEach(function(pt,i){dd+=(i?'L':'M')+pt[0].toFixed(1)+' '+pt[1].toFixed(1)+' ';});
      s+='<path d="'+dd+'" fill="none" stroke="'+(prev?'#F04438':'#6172F3')+'" stroke-width="2" stroke-linejoin="round"/>';
      seg=[]; }
    vals.forEach(function(v,i){
      var out=(v>HI||v<LO);
      if(prev===null) prev=out;
      if(out!==prev){ seg.push([x(i),y(v)]); flush(); prev=out; }
      seg.push([x(i),y(v)]);
    });
    flush();
    for(var i=0;i<n;i+=1){ if(i%%1===0 && (i+1)%%1===0 && (i%%1===0))
      s+='<text x="'+x(i)+'" y="'+(H-12)+'" text-anchor="middle" font-size="11" fill="#667085">'+(i+1)+'</text>'; }
    el.innerHTML=s+'</svg>';
  }

  /* ---- the two views ---- */
  var DT_NAME='Ramcharan ke khet ke pass';
  function goto(v){
    var juris=document.getElementById('view-jurisdiction'), dt=document.getElementById('view-dt'),
        strip=document.getElementById('verify-strip');
    var isDT=(v==='dt');
    juris.hidden=isDT; dt.hidden=!isDT; strip.hidden=!isDT;
    document.getElementById('crumb-back').hidden=!isDT;
    document.getElementById('crumb-sep2').hidden=!isDT;
    document.getElementById('crumb-now').textContent=isDT?('DT Health - '+DT_NAME):'DT Health - JVVNL Discom';
    document.getElementById('page-juris').textContent=isDT?DT_NAME:'JVVNL Discom';
    document.getElementById('scope-label').textContent=isDT?DT_NAME:'JVVNL Discom';
    document.getElementById('page-sub').textContent=isDT
      ?'Monitor DT Health for Selected Jurisdiction'
      :'Track DT health metrics to flag risk early and prevent failures';
    document.getElementById('page-chip').innerHTML=isDT
      ?('<span class="chip-meter"><svg width="18" height="18"><use href="#i-chart"/></svg>Meter Details</span>'
        +'<span class="dt-badge crit" style="margin-left:10px" title="High in 3 of the 4 weeks ending 26 Oct (overloading + voltage)">Critical</span>'
        +'<span class="dt-badge %(nowcls)s" style="margin-left:6px">Now: %(nowlbl)s, %(h4)s of last 4 weeks High</span>')
      :'';
    window.scrollTo(0,0);
    paint();
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.btn-black');
    if(b&&/View Critical DTs/.test(b.textContent)){goto('dt');return;}
    if(e.target.closest&&e.target.closest('#crumb-back')) goto('juris');
  });

  function paint(){
    var r=document.getElementById('risk-chart'), l=document.getElementById('load-chart'), d=document.getElementById('donut');
    if(r) lineChart(r,[RISK.m,RISK.l,RISK.h,RISK.c],[C.med,C.low,C.high,C.crit]);
    if(l) stackChart(l,[LOAD.u,LOAD.a,LOAD.o],[C.low,C.med,C.high]);
    if(d) donut(d);
    var dl=document.getElementById('dt-load'), da=document.getElementById('dt-avg');
    if(dl&&!document.getElementById('view-dt').hidden){ loadChart(dl,LOADH); loadChart(da,AVGH); }
  }
  paint();
  var t; window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(paint,140);});

  /* spec note */
  var sn=document.getElementById('specnote'), st=document.getElementById('specnote-toggle');
  if(st) st.addEventListener('click',function(){var c=sn.classList.toggle('collapsed');st.textContent=c?'Show notes':'Hide notes';});

  /* the (i) tooltip on Potential Financial Impact */
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-tip]');
    document.querySelectorAll('.tipwrap.open').forEach(function(w){if(!b||w!==b.parentElement)w.classList.remove('open');});
    if(b){b.parentElement.classList.toggle('open');e.stopPropagation();}
  });

  /* accordions in the slide-over */
  document.addEventListener('click',function(e){
    var s=e.target.closest&&e.target.closest('.fd-sum'); if(s) s.parentElement.classList.toggle('open');
  });

  /* a feeder name opens the detail panel, as live does */
  var panel=document.getElementById('fd'), scrim=document.getElementById('fd-scrim');
  function close(){panel.classList.remove('is-open');scrim.classList.remove('is-open');}
  document.addEventListener('click',function(e){
    var f=e.target.closest&&e.target.closest('[data-feeder]');
    if(f){document.getElementById('fd-title').textContent=f.getAttribute('data-feeder');
      panel.classList.add('is-open');scrim.classList.add('is-open');}
  });
  scrim.addEventListener('click',close);
  document.getElementById('fd-x').addEventListener('click',close);
  document.getElementById('fd-back').addEventListener('click',close);
})();
</script>
</body>
</html>
""" % {'rc': PD['crit_d'], 'rh': PD['high_d'], 'rm': PD['med_d'], 'rl': PD['low_d'],
       'pcrit': _pc(CNT['Critical'])[:-1], 'phigh': _pc(CNT['High'])[:-1],
       'pmed': _pc(CNT['Medium'])[:-1], 'plow': _pc(CNT['Low'])[:-1],
       'wday': PD['win']['day'], 'wweek': PD['win']['week'], 'wmonth': PD['win']['month'],
       'wrange': PD['win']['range'], 'wnow': PD['win']['now'],
       'nowcls': {'H':'high','M':'med','L':'low','-':'none'}[PD['status']['now']],
       'nowlbl': {'H':'High','M':'Medium','L':'Low','-':'No data'}[PD['status']['now']],
       'h4': PD['status']['highOf4'],
       'lo': OVER_A, 'la': APPR_A, 'lu': UNDR_A,
       'days': '[' + ','.join('"%s"' % d for d in DAYS) + ']'}

page = head + CSS + '\n</style>\n' + sprite + '\n' + '\n'.join(BODY) + '\n' + SCRIPT
io.open(OUT, 'w', encoding='utf-8').write(page)
print('wrote %s  (%d bytes)' % (OUT, len(page.encode('utf-8'))))
