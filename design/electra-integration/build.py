#!/usr/bin/env python3
"""Integration flow from Figma D1QF2coCZs9nOKna69vNYC. Main screen is node 481:35370; flow.py holds the rest.

Writes ../electra-integration.html with every Figma asset embedded, unmodified.
"""
import base64
import pathlib
import sys

import comm
import flow

HERE = pathlib.Path(__file__).parent
ASSETS = HERE / "assets"


def uri(name):
    p = ASSETS / name
    mime = {".svg": "image/svg+xml", ".png": "image/png"}.get(p.suffix, "image/jpeg")
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


# Icons repeat on every row, so each is defined once as a CSS background.
ICONS = {}


def icon(name, size=20, cls=""):
    ICONS[name] = uri(name + ".svg")
    return f'<i class="ic i-{name} {cls}" style="width:{size}px;height:{size}px" aria-hidden="true"></i>'


def img(name, style=""):
    return f'<img alt="" src="{uri(name)}" style="{style}">'


# ---------------------------------------------------------------- sidebar
def sidebar():
    top = "".join(
        f'<button class="nav" aria-label="{label}">{icon(n, 24)}</button>'
        for n, label in [
            ("nav-home", "Home"), ("nav-terminal", "Console"), ("nav-layers", "Layers"),
            ("nav-check-done", "Tasks"), ("nav-pie-chart", "Analytics"), ("nav-users", "Users"),
        ]
    )
    return f"""<aside class="side">
  <div class="logo"><span class="bolt">{img("logo-bolt.svg", "width:15.7275px;height:23.0674px;transform:scaleY(-1);display:block")}</span></div>
  <nav class="navs">{top}</nav>
  <button class="nav active" aria-label="Integration" aria-current="page">{icon("nav-terminal-active", 24)}</button>
  <div class="foot">
    <button class="nav" aria-label="Help">{icon("nav-life-buoy", 24)}</button>
    <button class="nav" aria-label="Settings">{icon("nav-settings", 24)}</button>
    <span class="me">{img("avatar-nav.jpg")}</span>
  </div>
</aside>"""


# ---------------------------------------------------------------- header
def header():
    return f"""<header class="head">
  <div class="head-top">
    <div class="titles"><h1>Integration</h1><p>Monitor health of integrated datasets</p></div>
    <button class="station">{icon("marker-pin")}<span>Kota Substation</span>{icon("chevron-down-black")}</button>
    <div class="user"><span class="ava">{img("avatar-user.jpg")}</span><b>Rakesh Guplta</b><span class="org">JEN</span></div>
  </div>
  <div class="rule">{img("divider.svg", "display:block;width:100%;height:1px")}</div>
  <div class="filters">
    <button class="btn date">{icon("calendar")}<span>Dec 2026</span></button>
    <button class="select"><span class="k">Frequency</span><b>Daily</b>{icon("chevron-down-gray")}</button>
  </div>
</header>"""


# ---------------------------------------------------------------- overview
METRICS = [
    ("Total Rows Ingested", "12.32 Cr"),
    ("Total Data Ingested", "356 TB"),
    ("Peak Rows Ingested", "2.18 Cr"),
    ("Peak Data Ingested", "356 TB"),
]


def overview(extra=""):
    cards = "".join(f"""<article class="metric">
  <button class="info" aria-label="About {t}">{icon("info-circle")}</button>
  <p class="lbl">{t}</p>
  <div class="num"><strong>{v}</strong><span class="chg"><span class="pill">{icon("arrow-down", 16)}6%</span>vs Previous Month</span></div>
</article>""" for t, v in METRICS)
    return f'<section class="overview"><h2 class="sec">Overview</h2><div class="metrics">{cards}{extra}</div></section>'


# ---------------------------------------------------------------- tables
FULL_ID = "019feba7-63e7-7629-8b9c-da707b7c7510"
SORT, FILT, FILT_ALT = "sort", "filter", "filter-alt"

# (label, width, icon, wraps)
FREQ_COLS = [
    ("Dataset Name", 156, None, False), ("Dataset ID", 156, SORT, False), ("Vendor", 116, FILT, False),
    ("Database Type", 104, FILT_ALT, True), ("Ingestion Type", 104, FILT_ALT, True),
    ("Frequency", 116, FILT_ALT, True), ("Number of Rows", 104, SORT, True),
    ("Integrated At", 112, FILT_ALT, True), ("Updated At", 124, SORT, False), ("Health", None, SORT, False),
]
EVENT_COLS = [
    ("Dataset Name", 156, None, False), ("Dataset ID", 180, SORT, False), ("Vendor", 124, FILT, False),
    ("Dataset Type", 116, FILT, False), ("Ingestion Type", 104, FILT_ALT, True),
    ("Number of Rows", 116, SORT, True), ("Integrated At", 124, SORT, False),
    ("Updated At", 140, SORT, False), ("Health", None, SORT, False),
]


def thead(cols):
    cells = []
    for i, (label, w, ic, wraps) in enumerate(cols):
        style = f"width:{w}px" if w else "flex:1"
        cls = "th" + (" first" if i == 0 else "") + (" wrap" if wraps else "")
        cells.append(f'<div class="{cls}" style="{style}" role="columnheader"><span class="thc"><span>{label}</span>'
                     f'{icon(ic, 16) if ic else ""}</span></div>')
    return f'<div class="thead" role="row">{"".join(cells)}</div>'


def cell(w, text, kind=""):
    return f'<div class="td {kind}" style="width:{w}px" role="cell"><span>{text}</span></div>'


def line(values, widths, health, tone, open_=False, expandable=False):
    name, vendor, typ, ingest, *rest = values
    out = [cell(widths[0], name, "strong lead"),
           f'<div class="td id" style="width:{widths[1]}px" role="cell"><span title="{FULL_ID}">{FULL_ID}</span>'
           f'<button class="copy" aria-label="Copy dataset ID" data-copy="{FULL_ID}">{icon("copy", 12)}</button></div>',
           cell(widths[2], vendor, "strong"), cell(widths[3], typ, "strong lead"), cell(widths[4], ingest)]
    if len(rest) == 4:  # frequency table
        freq, rows, integ, upd = rest
        out += [cell(widths[5], freq), cell(widths[6], rows, "strong lead"),
                cell(widths[7], integ), cell(widths[8], upd)]
    else:
        rows, integ, upd = rest
        out += [cell(widths[5], rows, "strong lead"), cell(widths[6], integ), cell(widths[7], upd)]
    chevron = icon("row-chevron-up" if open_ else "row-chevron-down")
    attrs = 'data-toggle aria-expanded="%s"' % ("true" if open_ else "false") if expandable else ""
    out.append(f'<div class="td health" role="cell"><span class="badge {tone}">{health}</span></div>'
               f'<div class="td chev" role="cell"><button aria-label="Show data health" {attrs}>{chevron}</button></div>')
    return f'<div class="line" role="row">{"".join(out)}</div>'


# ---------------------------------------------------------------- chart (layers as laid out in Figma)
def box(style, name, inner=None):
    """A Figma layer: outer box, optional bleed wrapper, asset at full size."""
    pic = img(name, "display:block;width:100%;height:100%")
    if inner:
        pic = f'<div style="position:absolute;inset:{inner}">{pic}</div>'
    return f'<div style="position:absolute;{style}">{pic}</div>'


DOTS = {
    "c-e16": [(65, 63), (89, 63), (113, 63), (137, 63), (233, 87), (161, 87), (329, 87), (257, 87), (641, 71),
              (593, 63), (545, 63), (737, 71), (281, 87), (665, 71), (713, 71), (617, 63), (209, 87), (569, 63),
              (761, 63), (305, 87), (689, 71)],
    "c-e80": [(801, 114), (945, 114), (897, 114), (1041, 106), (1161, 106), (921, 114), (1065, 106), (1185, 106),
              (1209, 106), (873, 114), (1017, 106), (1137, 106), (825, 114), (969, 106), (1089, 106), (849, 114),
              (993, 106), (1113, 106)],
    "c-e44": [(401, 111), (425, 111)],
    "c-e48": [(497, 99), (353, 103), (449, 99), (521, 99), (473, 99)],
    "c-e26": [(185, 87)],
    "c-e79": [(377, 166)],
}


def chart():
    L = []
    for top, bottom, left, right, name in [
        ("83.17%", "16.83%", "5.28%", ".14%", "c-vector"), ("53.38%", "46.62%", "5.28%", ".14%", "c-vector"),
        ("38.37%", "61.63%", "5.28%", ".14%", "c-vector"), ("68.19%", "31.81%", "5.34%", ".08%", "c-vector1"),
        ("23.76%", "76.24%", "5.28%", ".14%", "c-vector1"),
    ]:
        L.append(box(f"inset:{top} {right} {bottom} {left}", name + ".svg", "-.5px 0"))
    for inset in ["23.76% 94.72% 17% 5.28%", "23.76% 78.95% 17% 21.05%", "23.93% 63.2% 16.83% 36.8%",
                  "23.76% 47.43% 17% 52.57%", "23.76% 31.67% 17% 68.33%", "23.76% 15.9% 17% 84.1%"]:
        L.append(box(f"inset:{inset}", "c-vector2.svg", "0 -.5px"))
    L.append(box("inset:23.76% .08% 16.83% 99.92%", "c-vector3.svg", "0 -.5px"))

    def at(l, t, w, h):
        return f"left:{l}px;top:{t}px;width:{w}px;height:{h}px"

    L.append(box(at(67, 65, 1144, 103), "c-line.svg", "-.49% 0 -1.28% 0"))
    for l, t, w, h, n in [(355, 106, 72, 62, "c-color"), (331, 89, 24, 79, "c-color1"),
                          (787, 65, 424, 104, "c-color2"), (427, 101, 96, 67, "c-color3")]:
        L.append(box(at(l, t, w, h), n + ".svg"))
    for l, t, w, h, n, b in [
        (355, 105, 72.5, 63, "c-v586", "-.28% 0 -2.1% -.64%"), (331, 89, 24, 16, "c-v587", "-2.6% -1.16%"),
        (331, 32, 0, 136.5, "c-v323", "0 -.3px"), (427, 31, 0, 136.5, "c-v323", "0 -.3px"),
        (355, 31, 0, 136.5, "c-v592", "0 -.3px"), (427, 101, 96, 12, "c-v589", "-4.17% 0 -3.73% -.23%"),
        (787, 65, 424, 51, "c-v590", "-.29% 0 -.98% -.11%"), (787, 31, 0, 136.5, "c-v324", "-1.17% -1.6px 0 -1.6px"),
    ]:
        L.append(box(at(l, t, w, h), n + ".svg", b))
    for name, pts in DOTS.items():
        L += [box(at(x, y, 4, 4), name + ".svg") for x, y in pts]
    L.append(box(at(785, 63, 4, 4), "c-e72.svg", "-25%"))

    days = "".join(f"<span>{d}</span>" for d in range(1, 31))
    ticks = "".join(f"<span>{v}</span>" for v in (100, 80, 60, 40, 20))
    L.append(f'<div class="days">{days}</div>')
    L.append(f'<div style="position:absolute;inset:19.8% 95.61% 16.83% 0">'
             f'<div class="ylab"><span>Health (%)</span></div>'
             f'{box("left:50px;top:8px;width:4px;height:120px", "c-yticks.svg", "-.42% -12.5%")}'
             f'<div class="yticks">{ticks}</div></div>')
    for text, top in (("High Accuracy", 60), ("Medium Accuracy", 90), ("Low Accuracy", 150)):
        L.append(f'<span class="zone" style="top:{top}px">{text}</span>')
    label = "Daily data health for September: mostly 80 to 86 percent, falling to 0 on day 9, about 50 percent late in the month."
    return (f'<div class="chartwrap"><div class="chart" role="img" aria-label="{label}">{"".join(L)}</div>'
            f'<p class="xname">Days</p></div>')


def tooltip():
    rows = "".join(f'<div class="tr"><span>{k}</span><span class="v"><b>{n}</b><em>{p}</em></span></div>'
                   for k, n, p in [("Complete Data Instances", "12,456", "91.23%"),
                                   ("Partial Data Instances", "1,056", "7.21%"),
                                   ("No Data Instances", "164", "1.56%")])
    return f"""<div class="tip">
  <div class="tip-h"><span>Data Health</span><span class="tip-v"><span class="dot">{img("dot.svg", "display:block;width:12px;height:12px;margin:-2px")}</span><b>84%</b></span></div>
  {rows}
</div>"""


def card(title, table, cols, body, more=""):
    return f"""<section class="card {table}">
  <div class="card-h">
    <div><h3>{title}</h3><p>23% of meters have critical health</p></div>
    <label class="search">{icon("search")}<input type="text" placeholder="Search by Database Name or Code" aria-label="Search {title} datasets"></label>
  </div>
  <div class="table" role="table" aria-label="{title} datasets">{thead(cols)}{body}<p class="empty" hidden>No datasets match your search</p></div>
  {more}
</section>"""


def detail_block(kind, body):
    return (f'<div class="detail">{body}<div class="viewd"><a class="btn" href="#{kind}">'
            f'View Details{icon("arrow-right")}</a></div></div>')


def frequency():
    w = [148, 156, 116, 104, 104, 116, 104, 112, 124]

    def v(ingest, freq):
        return ("LT_IoT_Sensor_Alerts", "Apraava", "Alert Data", ingest, freq, "12,345",
                "12 Jan 2025", "12 Jan 2025, 12:30")

    def closed(values, health, tone):
        chartbox = f'<div class="chartpad">{chart()}</div>'
        return (f'<div class="row closed">{line(values, w, health, tone, expandable=True)}'
                f'{detail_block("freq", chartbox)}{tooltip()}</div>')

    rows = [closed(v("Push", "15 Min"), "93.42%", "ok")]
    rows.append(f"""<div class="row open">
  {line(v("Push", "30 Min"), w, "64.24%", "warn", open_=True, expandable=True)}
  {detail_block("freq", f'<div class="chartpad">{chart()}</div>')}
  {tooltip()}
</div>""")
    for ingest, h, tone in [("Push", "45.98%", "bad"), ("Pull", "93.42%", "ok"), ("Pull", "93.42%", "ok")]:
        rows.append(closed(v(ingest, "30 Min"), h, tone))
    more = f'<div class="more"><button class="btn">View More{icon("arrow-right")}</button></div>'
    return card("Frequency Based", "freq", FREQ_COLS, "".join(rows), more)


def events():
    w = [148, 180, 124, 116, 104, 116, 124, 140]
    mini = f'<div class="minichart">{img("x-health-mini.svg", "width:1248px;height:248px;display:block")}</div>'
    rows = "".join(
        '<div class="row closed">%s%s</div>' % (line(
            ("LT_IoT_Sensor_Alerts", "Apraava", "Alert Data", ingest, "12,345", "12 Jan 2025",
             "12 Jan 2025, 12:30"), w, "93.42%", "ok", expandable=True), detail_block("event", mini))
        for ingest in ("Push", "Push", "Push", "Pull"))
    return card("Event Based", "event", EVENT_COLS, rows)


CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
body{font-family:'Figtree',system-ui,sans-serif;color:#101828;-webkit-font-smoothing:antialiased;font-size:14px;line-height:20px}
button,input{font:inherit;color:inherit;background:none;border:0}
button{cursor:pointer}
button:focus-visible,input:focus-visible{outline:2px solid #444ce7;outline-offset:2px}
img{max-width:none}
.ic{display:inline-block;flex:none;background:center/100% 100% no-repeat}
.app{width:1440px;display:flex;min-height:100vh}
.side{width:80px;flex:none;position:sticky;top:0;align-self:flex-start;height:min(100vh,960px);min-height:680px;border-right:1px solid #d0d5dd;background:#fff}
.logo{padding:32px 0 0 24px;height:64.15px}
.bolt{display:block;position:relative;width:32.154px;height:32.154px;background:#000;box-shadow:0 1px 3px #1018281a,0 1px 2px #1018280f}
.bolt img{position:absolute;left:8.21px;top:4.55px}
.navs{display:flex;flex-direction:column;gap:8px;padding:24px 16px 0}
.nav{width:48px;height:48px;border-radius:6px;display:flex;align-items:center;justify-content:center}
.nav:hover{background:#f9fafb}
.nav.active{position:absolute;left:16px;top:432px;background:#f5f8ff}
.foot{position:absolute;left:16px;bottom:24px;display:flex;flex-direction:column;gap:8px}
.me{display:block;width:48px;height:48px;margin-top:16px;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 .75px #00000014}
.me img,.ava img{width:100%;height:100%;object-fit:cover}
main{width:1360px;flex:none}
.head{height:171px;padding:16px 32px 0 24px;box-shadow:0 4px 12px #70798f1f}
.head-top{display:flex;gap:16px;align-items:center}
.titles{flex:1}
h1{font-size:30px;line-height:38px;font-weight:600}
.titles p{font-size:16px;line-height:24px;color:#475467;margin-top:4px}
.station{display:flex;align-items:center;gap:6px;height:44px;padding:0 16px;background:#eef4ff;border:1px solid #c7d7fe;border-radius:4px;font-size:16px;font-weight:600;color:#000}
.station span{padding:0 2px}
.user{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border:1px solid #d0d5dd;border-radius:4px;color:#344054}
.user b{font-weight:600}
.ava{width:24px;height:24px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 .5px #00000014}
.org::before{content:"";display:inline-block;width:4px;height:4px;border-radius:50%;background:currentColor;margin:0 9px 3px 8px}
.rule{margin-top:16px;height:1px}
.filters{display:flex;gap:12px;margin-top:16px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 12px;height:36px;border:1px solid #d0d5dd;border-radius:4px;background:#fff;box-shadow:0 1px 2px #1018280d;font-weight:600;color:#344054}
.btn:hover,.select:hover{background:#f9fafb}
.btn.date{height:40px;padding:0 14px;border-color:#eaecf0}
.btn.date span{padding:0 2px}
.select{display:flex;align-items:center;gap:8px;height:40px;padding:0 16px;border:1px solid #eaecf0;border-radius:4px;background:#fff}
.select .k{color:#667085}.select b{font-weight:600;color:#344054}
.body{padding:32px 0 0 24px;width:1336px}
.sec{font-size:14px;line-height:20px;font-weight:600;color:#182230;padding-bottom:15px;border-bottom:1px solid #eaecf0;height:36px;width:1312px}
.overview{height:300px}
.metrics{display:grid;grid-template-columns:repeat(3,420px);gap:24px;margin-top:16px}
.metric{position:relative;height:112px;padding:24px 16px;border-radius:8px;background:#fff;filter:drop-shadow(0 4px 6px #70798f1f)}
.info{position:absolute;top:20px;right:20px;width:20px;height:20px;display:flex}
.lbl{font-weight:500;color:#475467}
.num{display:flex;justify-content:space-between;align-items:center;margin-top:12px}
.num strong{font-size:24px;line-height:32px;font-weight:600}
.chg{display:flex;align-items:center;gap:8px;font-weight:500;color:#475467}
.pill{display:flex;align-items:center;gap:2px;height:24px;padding:0 8px;border:1px solid #abefc6;background:#ecfdf3;border-radius:999px;color:#067647}
.datasets{margin-top:48px}
.datasets>.sec{margin-bottom:16px}
.card{width:1312px;border-radius:8px;background:#fff;box-shadow:0 4px 12px #70798f1f;padding:24px}
.card+.card{margin-top:24px}
.card.freq{min-height:1124px}
.card.event{min-height:587px}
.card-h{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:16px;border-bottom:1px solid #eaecf0;height:71px}
h3{font-size:20px;line-height:30px;font-weight:600;color:#344054}
.card-h p{color:#98a2b3;margin-top:4px}
.search{display:flex;align-items:center;gap:6px;width:320px;height:44px;padding:0 16px;border:1px solid #d0d5dd;border-radius:4px;box-shadow:0 1px 2px #1018280d}
.search:focus-within{border-color:#444ce7}
.search input{-webkit-appearance:none;appearance:none;flex:1;min-width:0;padding:0;font-size:16px;font-weight:500;line-height:24px;outline:0}
.search input::placeholder{color:#98a2b3}
.table{margin-top:24px;display:flex;flex-direction:column;gap:20px}
.freq .table{padding-bottom:32px;border-bottom:1px solid #eaecf0}
.thead{display:flex}
.th{height:60px;padding:12px 16px;background:#f9fafb;border-bottom:1px solid #eaecf0;font-size:12px;line-height:18px;font-weight:500;color:#475467;flex:none}
.th.first{padding-left:24px}
.thc{display:flex;align-items:center;gap:4px;white-space:nowrap}
.th.wrap .thc{align-items:flex-start;white-space:normal}
.th.wrap .thc>span{flex:1}
.th:nth-child(5) .thc:has(.i-filter-alt){min-width:0}
.event .th:nth-child(5) .thc,.event .th:nth-child(6) .thc{align-items:center}
.row{position:relative;padding:8px;border-radius:8px;background:#fff;box-shadow:0 8px 20px -2px #70798f1f;overflow:hidden}
.line{display:flex;align-items:center;height:60px}
.td{flex:none;height:60px;padding:0 16px;display:flex;align-items:center;font-size:12px;line-height:18px;color:#475467;min-width:0;white-space:nowrap}
.td.strong{font-weight:500;color:#101828}
.td.lead{padding-right:12px}
.td.lead>span,.td.id>span{overflow:hidden;text-overflow:ellipsis}
.td.id>span{flex:1;min-width:0}
.copy{display:flex;flex:none;padding:3px;border:1px solid #eaecf0;background:#f9fafb;border-radius:4px}
.copy.done{border-color:#abefc6;background:#ecfdf3}
.td.health{flex:1}
.badge{padding:3px 10px;border:1px solid;border-radius:2px;font-weight:500}
.badge.ok{color:#067647;background:#ecfdf3;border-color:#abefc6}
.badge.warn{color:#b54708;background:#fffaeb;border-color:#fedf89}
.badge.bad{color:#b42318;background:#fef3f2;border-color:#fecdca}
.td.chev{width:60px;justify-content:center;padding:0}
.chev button{display:flex;padding:10px;border-radius:8px}
.chev button:hover{background:#f9fafb}
.row.open{padding-bottom:24px}
.row.open>.line{height:60px;border-bottom:1px solid #eaecf0}
.row.closed{padding-bottom:8px}
.row.closed>.line{height:60px;border-bottom:0}
.row.closed>.detail,.row.closed>.tip{display:none}
.detail{margin-top:24px;display:flex;flex-direction:column;gap:24px;align-items:flex-end}
.chartpad{width:100%;padding:12px 12px 12px 16px}
.chartwrap{display:flex;flex-direction:column;gap:4px}
.chart{position:relative;height:202px;width:100%}
.xname{text-align:center;font-size:10px;line-height:18px;color:#98a2b3}
.days{position:absolute;left:58px;top:184px;width:1163px;display:flex;justify-content:space-between;font-size:10px;line-height:18px;color:#98a2b3;text-align:center}
.days span{width:16px}
.ylab{position:absolute;left:0;top:6px;width:18px;height:116px;display:flex;align-items:center;justify-content:center}
.ylab span{flex:none;width:116px;height:18px;transform:rotate(-90deg);text-align:center;font-size:12px;line-height:18px;color:#98a2b3}
.yticks{position:absolute;left:18px;top:0;width:24px;display:flex;flex-direction:column;gap:8px;font-size:10px;line-height:18px;text-align:right;color:#98a2b3}
.yticks span{height:16px;display:flex;flex-direction:column;justify-content:center}
.zone{position:absolute;right:2px;font-size:10px;line-height:18px;color:#d0d5dd;white-space:nowrap}
.viewd{padding:0 16px}
.viewd .btn{height:36px}
.minichart{width:100%;padding:0 8px}
.tip{position:absolute;left:814px;top:114px;width:258px;padding:11px;display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid #eaecf0;border-radius:4px;font-size:12px;line-height:18px;color:#98a2b3}
.tip-h{display:flex;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid #eaecf0}
.tip b{font-weight:500;color:#182230}
.tip-h b{color:#344054}
.tip-v{display:flex;align-items:center;justify-content:flex-end;gap:8px;width:79px}
.dot{width:8px;height:8px}
.tr{display:flex;justify-content:space-between}
.tr .v{display:flex;gap:4px}
.tr em{font-style:normal;width:40px;text-align:right}
.more{display:flex;justify-content:flex-end;margin-top:24px}
.empty{padding:24px;text-align:center;color:#667085}
"""

JS = """
document.addEventListener('click', e => {
  const t = e.target.closest('[data-toggle]');
  if (t) {
    const row = t.closest('.row'), open = !row.classList.toggle('closed');
    row.classList.toggle('open', open);
    t.setAttribute('aria-expanded', open);
    t.firstElementChild.classList.toggle('i-row-chevron-up', open);
    t.firstElementChild.classList.toggle('i-row-chevron-down', !open);
  }
  const c = e.target.closest('[data-copy]');
  if (c && navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(() => {
    c.classList.add('done'); setTimeout(() => c.classList.remove('done'), 1200);
  }, () => {});
});
document.querySelectorAll('.datasets .card').forEach(card => {
  card.querySelector('input').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    let shown = 0;
    card.querySelectorAll('.row').forEach(r => {
      const hit = r.querySelector('.line').textContent.toLowerCase().includes(q);
      r.hidden = !hit; shown += hit;
    });
    card.querySelector('.empty').hidden = shown > 0;
  });
});
"""


def main():
    b = sys.modules[__name__]
    body = f"""<div class="app">{sidebar()}<main data-view="main">{header()}
<div class="body">{overview(comm.overview_cards(b))}<div class="datasets"><h2 class="sec">Datasets</h2>{frequency()}{events()}</div></div>
</main>{flow.views(b)}</div>{flow.overlays(b)}"""
    comm_css = comm.css(b)
    icon("sort", 16)
    icon("filter", 16)
    icons = "".join(f".i-{n}{{background-image:url({u})}}" for n, u in ICONS.items())
    # the toggle script swaps to these, so both must be defined
    for n in ("row-chevron-up", "row-chevron-down"):
        if n not in ICONS:
            icons += f".i-{n}{{background-image:url({uri(n + '.svg')})}}"
    page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1440">
<title>EDGE Electra · Integration</title>
<meta name="claude:search" content="Integration dashboard for monitoring the health of integrated smart meter datasets. It shows ingestion totals, frequency based and event based dataset tables, and a daily data health chart, in a white desktop layout.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}{flow.CSS}{icons}{comm_css}</style></head>
<body>{body}<script>{JS}{flow.JS}</script><script>{comm.script()}</script></body></html>"""
    out = HERE.parent / "electra-integration.html"
    out.write_text(page)
    print(out, len(page) // 1024, "KB")


if __name__ == "__main__":
    main()
