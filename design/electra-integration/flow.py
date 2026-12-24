"""The rest of the flow (Figma section 481:25565): detail pages, meter lists, side panels.

Rendered by build.py, which passes itself in as `b` so icons are registered once.
Meter, event and loss tables live in comm.py / comm.js.
"""
import comm

SEP = '<i class="sep"></i>'


def bullets(*parts):
    return SEP.join(f"<span>{p}</span>" for p in parts)


def more_btn(b, label="View More", ic="i-arrow-right", attrs=""):
    return f'<button class="btn" {attrs}>{label}{b.icon(ic, 20)}</button>'


def search(b, placeholder, width=320):
    return (f'<label class="search" style="width:{width}px">{b.icon("search")}'
            f'<input type="text" data-search placeholder="{placeholder}" aria-label="{placeholder}"></label>')


# ---------------------------------------------------------------- generic table
def table(b, cols, rows, head_h=60, row_h=60, row_attrs=None, extra="", empty="No matches"):
    """cols: (label, width or None, icon)."""
    def style(w):
        return f"width:{w}px" if w else "flex:1;min-width:0"

    head = "".join(
        f'<div class="gh" style="{style(w)}" role="columnheader"><span>{l}</span>{b.icon(ic, 16) if ic else ""}</div>'
        for l, w, ic in cols)
    body = ""
    for i, r in enumerate(rows):
        cells = "".join(f'<div class="gd" style="{style(c[1])}" role="cell">{v}</div>' for c, v in zip(cols, r))
        attrs = row_attrs(i) if row_attrs else ""
        body += f'<div class="gr" style="height:{row_h}px" role="row" {attrs}>{cells}</div>'
    if empty == "art":
        blank = (f'<div class="noart" hidden>{b.img("x-empty.svg", "width:66px;height:55px")}'
                 '<b>No Meters Found</b><p>Try a different meter ID or asset name.</p></div>')
    else:
        blank = f'<p class="empty" hidden>{empty}</p>'
    return (f'<div class="gt {extra}" role="table"><div class="gr ghead" style="height:{head_h}px" role="row">{head}</div>'
            f'{body}{blank}</div>')


def badge(v):
    n = float(v.rstrip("%"))
    tone = "ok" if n >= 70 else "warn" if n >= 50 else "bad"
    return f'<span class="badge {tone}">{v}</span>'


# ---------------------------------------------------------------- page header
def page_header(b, name, crumb, chip=False, freq=True, export=False, back="#main"):
    chip_html = '<span class="chipb">BRPL</span>' if chip else ""
    select = ('<button class="select"><span class="k">Frequency</span><b>Daily</b>'
              f'{b.icon("chevron-down-gray")}</button>') if freq else ""
    exp = f'<button class="btn export">{b.icon("i-download")}Export</button>' if export else ""
    return f"""<header class="head dhead">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="{back}" aria-label="Back to Integration">{b.icon("i-terminal")}</a>{b.icon("i-chev-right", 16)}<span>{crumb}</span></nav>
  <div class="dtitle"><div><h1>{name}{chip_html}</h1>
    <p class="idline">{b.FULL_ID}<button class="copy" aria-label="Copy dataset ID" data-copy="{b.FULL_ID}">{b.icon("i-copy-sm", 12)}</button></p></div>{exp}</div>
  <div class="filters"><button class="btn date" data-date>{b.icon("calendar")}<span>Dec 2026</span></button>{select}</div>
</header>"""


# ---------------------------------------------------------------- detail pages
def health_card(b, kind):
    ev = kind == "event"
    sub = "1.64 L events reported during selected time period" if ev else "12.65 L total instances"
    days = [f"{d} Dec" for d in (range(1, 9) if ev else range(6, 14))]
    vals = ([("248", "4.3%"), ("189", "1.2%"), ("14", "0.3%"), ("243", "1.2%"), ("232", "4.3%"),
             ("232", "4.4%"), ("232", "4.4%"), ("103", "2.4%")] if ev else
            [(n, f"{round(int(n) / 256 * 100)}%") for n in ("248", "189", "14", "243", "232", "232", "232", "103")])
    chart_h = 284 if ev else 272
    svg = "x-health-event.svg" if ev else "x-health-freq.svg"
    heads = "".join(f"<span>{d}</span>" for d in days)
    cells = "".join(f"<span><b>{n}</b><em>{p}</em></span>" for n, p in vals)
    tip = ('<i class="vline" style="left:905px;top:163px;height:136px"></i>' + event_tip("left:912px;top:158px")) if ev else ""
    chip = b.img("x-chip.svg", "width:236px;height:58px;position:absolute;right:12px;top:12px")
    if ev:  # the chip art carries the frequency figure; the event page reads 86.34%
        chip = f'<span class="hchip"><span class="hicon">{b.icon("i-chip-info", 10)}</span><b>86.34%</b> Data Health</span>'
    return f"""<section class="card health-card">
  <div class="card-h flat"><div><h3>Data Health Against Time</h3><p>{sub}</p></div></div>
  {chip}
  <div class="hchart" style="height:{chart_h}px">{b.img(svg, f"width:1264px;height:{chart_h}px;display:block")}</div>
  <div class="daytable"><div class="dt-h"><span></span>{heads}</div><div class="dt-r"><span class="k">Data Health</span>{cells}</div></div>
  {tip}
</section>"""


def event_tip(style):
    return f"""<div class="tip etip" style="{style}">
  <div class="tip-h"><span>Deviation Score</span><span class="tip-v"><i class="gdot"></i><b>2.4%</b></span></div>
  <div class="tr"><span>Expected Events</span><b>456</b></div><div class="tr"><span>Actual Events Recieved</span><b>410</b></div>
</div>"""


def donut_card(b):
    rows = "".join(f"""<a class="avail" href="#freq/meters/{slug}">
  <span class="t"><b>{t} Data Availability</b>{b.icon("i-arrow-up-right")}</span>
  <span class="n"><b>{n}</b>{SEP}<em style="color:{c}">{p}</em></span></a>""" for slug, t, n, p, c in [
        ("high", "High", "81.2 L", "87.6%", "#6172f3"), ("moderate", "Moderate", "5.8 L", "19.8%", "#ff4405"),
        ("none", "No", "0.5 L", "5.1%", "#f04438")])
    return f"""<section class="card donut">
  <div class="card-h tall"><div><h3>Data Availability</h3><p>{bullets("Dec 2026", "0.5M no data availability meters")}</p></div></div>
  <div class="donut-b">{b.img("x-donut.svg", "width:192px;height:192px")}<div class="avails">{rows}</div></div>
  <div class="donut-f"><a class="attn" href="#freq/meters/none">Attention Needed</a>{more_btn(b, "View Trend", "i-trend-up", 'data-panel="trend"')}</div>
</section>"""


def detail(b, kind):
    ev = kind == "event"
    meters = ((comm.status_card(b, full=True) + comm.event_card(b) + comm.meter_card(b, "event")) if ev else
              (f'<div class="pair">{donut_card(b)}{comm.status_card(b)}</div>' + comm.meter_card(b, "freq")))
    return f"""<main data-view="{kind}" hidden>{page_header(b, "LT_IoT_Sensor_Alerts", "LT_IoT_Sensor_Alerts", chip=ev)}
<div class="body">{b.overview(comm.overview_cards(b))}{health_card(b, kind)}
<div class="msec"><h2 class="sec">Meter Details</h2>{meters}</div></div></main>"""


# ---------------------------------------------------------------- side panels
def panel(b, pid, title, sub, body, width=736, eyebrow="", find="", export="Export"):
    eb = f'<p class="eyebrow">{eyebrow}</p>' if eyebrow else ""
    s = search(b, find, 272) if find else ""
    exp = ""
    if export == "Export":
        exp = f'<button class="btn sm">{b.icon("i-download")}Export</button>'
    elif export == "icon":
        exp = f'<button class="btn sq" aria-label="Download">{b.icon("i-download")}</button>'
    return f"""<aside class="panel" id="p-{pid}" style="width:{width}px" role="dialog" aria-modal="true" aria-labelledby="t-{pid}" hidden>
  <div class="p-h"><div class="p-t">{eb}<h3 id="t-{pid}">{title}</h3><p>{sub}</p></div>{s}{exp}
    <button class="x" data-close aria-label="Close">{b.icon("i-close")}</button></div>
  <div class="p-b">{body}</div>
</aside>"""


PARAMS = [("Voltage R", 1, "483", 30), ("Voltage Y", 1, "483", 30), ("Voltage B", 1, "483", 30),
          ("Current R", 1, "4201", 30), ("Current Y", 1, "4201", 20), ("Current B", 1, "4201", 20),
          ("Power kW", 0, "4742", 90), ("Active Power", 0, "4742", 90), ("Power Factor", 0, "4742", 90)]


def param_name(name, req, key=False):
    star = ' <span class="req">*</span>' if req else ""
    k = '<span class="key">Key</span>' if key else ""
    return f"<b>{name}{star}</b>{k}"


def param_table(b, rows):
    cols = [("Parameters", None, None), ("Captured", 104, None), ("", 124, None)]
    data = []
    for n, (name, req, cap, pct) in enumerate(rows):
        tone = "hi" if pct >= 70 else "lo"
        data.append([param_name(name, req, n == 0), cap,
                     f'<div class="prog {tone}"><i><u style="width:{pct * 2 / 3:.0f}%"></u></i><span>{pct}%</span></div>'])
    return table(b, cols, data, head_h=40, extra="bordered")


def availability(kind):
    nums = "".join(f"<span>{d}</span>" for d in range(1, 32))
    attr = 'data-panel="day"' if kind == "freq" else "data-dev"
    cells = "".join(
        f'<button class="cell" {attr} aria-label="{d} Dec"></button>' if d <= 23 else
        f'<button class="cell fut" disabled aria-label="{d} Dec, no data yet"></button>' for d in range(1, 32))
    return f"""<section class="card pc">
  <div class="card-h flat"><div><h3>Data Availability</h3><p>{bullets("Each cell is 1 day aggregated view", "Click to inspect")}</p></div></div>
  <div class="heat ct"><div class="hh"><span>Time Period</span><span>Days</span></div><div class="hn"><span></span><div>{nums}</div></div>
  <div class="hc"><span>Dec 2026</span><div>{cells}</div></div></div>{event_tip("") if kind == "event" else ""}
</section>"""


def event_inputs(b):
    return table(b, [("Inputs", None, None), ("Number Of Events", 124, None)], [
        [param_name("Meter No.", 1, True), "483"], [param_name("Alarm Name", 1), "483"],
        [param_name("Alarm Code", 0), "483"], [param_name("Alarm Timestamp", 0), "401"]], head_h=40, extra="bordered")


def params_panel(b):
    body = f'<p class="meta">{bullets("12 Parameters", "Number of instances - 4.84 K", "Frequency 15 Min")}</p>{param_table(b, PARAMS)}'
    return panel(b, "params", "Data Parameters", bullets("Kota (11kV)", "Dec 2026"), body,
                 eyebrow="019feba7", find="Search by Parameter Name", export="icon")


def day_panel(b):
    hours = "".join(f"<span>{h}</span>" for h in range(1, 25))
    rows = ""
    for name, start in [("Voltage R", 14), ("Voltage Y", 14), ("Voltage B", 14), ("Current R", 14), ("Current Y", 14),
                        ("Current B", 14), ("Power kW", 11), ("Active Power", 11), ("Power Factor", 11)]:
        cells = "".join(f'<i class="{"miss" if start <= h <= 16 else ""}"></i>' for h in range(1, 25))
        rows += f'<div class="gr hr" role="row"><b>{name}</b><div>{cells}</div></div>'
    body = f"""<div class="hours gt bordered"><div class="hh"><span>Inputs</span><span>Time (Hrs)</span></div>
<div class="hn"><span></span><div>{hours}</div></div>{rows}<p class="empty" hidden>No inputs match your search</p></div>"""
    return panel(b, "day", "6 Dec 2026", bullets("019feba7", "Each cell is 1 timestamp"), body,
                 width=1080, find="Search by Name or K Number")


def trend_panel(b):
    heads = "".join(f"<span>{d:02d}</span>" for d in range(1, 8))
    rows = ""
    for name, c, n, p in [("High Data Availability", "#6172f3", "06.31 L", "82.12%"),
                          ("Medium Data Availability", "#f79009", "02.31 L", "12.16%"),
                          ("No Data Availability", "#f04438", "0.64 L", "02.64%")]:
        cells = f"<span><b>{n}</b><em>{p}</em></span>" * 7
        rows += f'<div class="dt-r gr"><span class="k"><input type="checkbox" checked style="accent-color:{c}" aria-label="{name}">{name}</span>{cells}</div>'
    body = f"""<div class="trend">{b.img("x-trend.svg", "width:1024px;height:289px;display:block")}</div>
<div class="daytable usage gt"><div class="dt-h"><span>Usage List</span>{heads}</div>{rows}<p class="empty" hidden>No matches</p></div>"""
    return panel(b, "trend", "Meters wise Performance", "Dec 2026", body, width=1080, find="Search by Name or K Number")


def event_panel(b):
    pairs = '<div><span>Title</span><b>Value</b></div>' * 7
    return panel(b, "event", "Event Name", "Meter ID", f'<div class="kv">{pairs}</div>', export="")


# ---------------------------------------------------------------- popovers
def popovers(b):
    months = "".join(
        f'<button class="m{" sel" if m == "December" else ""}" data-month="{m[:3]}">{m}</button>'
        for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August",
                               "September", "October", "November", "December"]))
    return f"""<div class="pop datepop" id="datepop" role="dialog" aria-label="Choose month" hidden>
  <div class="modes"><button disabled>Days</button><button class="sel">Months</button><button disabled>Years</button></div>
  <div class="dp-main"><div class="yr"><span class="l">{b.icon("i-chev-right")}</span><b>2026</b><span>{b.icon("i-chev-right")}</span></div>
    <div class="months">{months}</div>
    <div class="range"><output>Dec 2026</output><span>-</span><output class="to">Dec 2026</output></div>
    <div class="acts"><button class="btn" data-dp="cancel">Cancel</button><button class="btn dark" data-dp="apply">Apply</button></div></div>
</div>
<div class="pop htip" id="htip" role="tooltip" hidden><b>Communication Health</b><p>How your data pipelines are performing</p>
  <div><span>95% or higher =</span><em style="--c:#17b26a">Healthy</em></div>
  <div><span>80% to below 95% =</span><em style="--c:#f79009">Moderate</em></div>
  <div><span>Below 80% =</span><em style="--c:#f04438">Critical</em></div></div>
<div class="pop mpop" id="mpop" hidden>
  <div class="mp-h"><img alt="" src="{b.uri("thumb.png")}"><b>Jaggender Harphul Ke Makan Ke Samne</b></div>
  <button class="btn" data-panel="meter-freq">View Details</button>
  <dl><dt>DT Code</dt><dd>1234567890</dd><dt>DT Capacity</dt><dd>16 kVA</dd><dt>Feeder Name</dt><dd>Adarsh Nagar</dd></dl>
  <div class="mp-f"><span>Meter Details</span><p>XYZ Company · 1234567</p></div>
</div>"""


def views(b):
    lists = [("freq/meters", "freq", "Meter List")] + [
        (f"freq/meters/{slug}", "freq", f"Meter List{SEP}{t} Data Availability")
        for slug, t in (("high", "High"), ("moderate", "Moderate"), ("none", "No"))] + [("event/meters", "event", "Meter List")]
    return detail(b, "freq") + detail(b, "event") + "".join(comm.meter_page(b, page_header, *l) for l in lists)


def overlays(b):
    pin_art = f'<template data-pin>{b.img("x-pin.svg", "width:56px;height:60px;vertical-align:middle")}</template>'
    return ('<div class="scrim" id="scrim" hidden></div>' + comm.panels(b, availability, param_table, PARAMS, event_inputs(b))
            + params_panel(b) + day_panel(b) + trend_panel(b) + event_panel(b) + popovers(b) + pin_art)


CSS = """
[hidden]{display:none!important}
a{color:inherit;text-decoration:none}
.sep{display:inline-block;width:4px;height:4px;border-radius:50%;background:currentColor;margin:0 8px;vertical-align:middle}
.dhead{height:auto;padding-bottom:16px}
.crumbs{display:flex;align-items:center;gap:8px;height:28px}
.crumbs a{display:flex;padding:4px}
.crumbs span{padding:4px 8px;border-radius:6px;background:#f9fafb;font-weight:600;color:#344054}
.dtitle{display:flex;justify-content:space-between;align-items:flex-start;margin-top:16px;padding-bottom:16px;border-bottom:1px solid #eaecf0}
.dtitle h1{display:flex;align-items:center;gap:16px}
.chipb{font-size:12px;line-height:18px;font-weight:500;padding:3px 10px;border:1px solid #eaecf0;background:#f9fafb;border-radius:4px;color:#344054}
.idline{display:flex;align-items:center;gap:8px;margin-top:4px;font-size:16px;line-height:24px;color:#475467}
.idline .copy{padding:6px}
.dhead .filters{margin-top:16px}
.health-card{position:relative;margin-top:24px}
.card-h.flat{height:auto;border:0;padding:0}
.card-h.flat p{font-size:14px}
.health-card>.card-h{padding-bottom:16px;border-bottom:1px solid #eaecf0;margin-bottom:23px;height:71px}
.hchip{position:absolute;right:24px;top:24px;display:flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:4px;box-shadow:0 4px 12px #70798f1f;font-size:12px;color:#475467}
.hicon{display:flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:10px;background:#ecfdf3}
.hchip b{color:#17b26a;font-weight:600}
.hchart{width:1264px}
.daytable{margin-top:24px;padding-bottom:15px;border:1px solid #eaecf0;border-radius:4px;overflow:hidden;font-size:12px;line-height:18px;color:#475467}
.dt-h,.dt-r{display:flex}
.health-card .daytable{padding-bottom:0}.health-card .dt-r>span{border-bottom:0}
.dt-h>span{flex:1;padding:0 16px;height:40px;display:flex;align-items:center;background:#f9fafb;border-bottom:1px solid #eaecf0}
.dt-r>span{flex:1;padding:0 16px;height:64px;display:flex;flex-direction:column;justify-content:center;border-bottom:1px solid #eaecf0}
.dt-h>span:first-child,.dt-r>.k{flex:0 0 266px;border-right:1px solid #eaecf0}
.dt-r>.k{font-weight:500;color:#101828;padding-left:24px}
.dt-r b{font-weight:600;color:#101828}.dt-r em{font-style:normal}
.vline{position:absolute;width:0;border-left:1px dashed #6172f3}
.etip{width:228px;left:auto;top:auto}
.etip b{font-weight:500;color:#182230}
.gdot{width:8px;height:8px;border-radius:50%;background:#17b26a}
.msec{margin-top:48px;padding-bottom:64px}
.msec>.sec{margin-bottom:16px}
.card.donut{width:644px;height:451px;display:flex;flex-direction:column}
.card-h.tall{height:76px}
.card-h.tall p{font-size:14px;color:#858d9d}
.donut-b{display:flex;gap:32px;margin-top:24px;align-items:flex-start}
.donut-b>img{margin-top:0}
.avails{flex:1}
.avail{display:block;height:80px;padding:16px 0;border-bottom:1px solid #eaecf0}
.avail:hover b{color:#444ce7}
.avail .t{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.avail b{font-weight:600}
.avail .n{display:flex;align-items:center}
.avail em{font-style:normal;font-size:12px;font-weight:600}
.donut-f{display:flex;justify-content:flex-end;align-items:center;gap:16px;margin-top:auto}
.attn{color:#6172f3;font-weight:600}
.gt{width:100%;font-size:12px;line-height:18px;color:#475467}
.gt.bordered{border:1px solid #eaecf0;border-radius:4px;overflow:hidden}
.gr{display:flex;align-items:stretch;border-bottom:1px solid #eaecf0;background:#fff}
.gr.ghead{background:#f9fafb}
.gh,.gd{display:flex;align-items:center;gap:4px;padding:0 16px;flex:none;min-width:0}
.gh{font-weight:500}
.gh>span{max-width:88px}
.gh:not(:has(.ic))>span{max-width:none;white-space:nowrap}
.gd{white-space:nowrap}
.gd b{font-weight:500;color:#101828}
.gd>.asset{overflow:hidden;text-overflow:ellipsis}
.gt.frozen .gh:first-child,.gt.frozen .gd:first-child{border-right:1px solid #eaecf0}
.clickable .gr:not(.ghead),.events .gr[data-panel]{cursor:pointer}
.clickable .gr:not(.ghead):hover,.events .gr[data-panel]:hover{background:#f9fafb}
.gr:focus-visible{outline:2px solid #444ce7;outline-offset:-2px}
.asset.link{text-decoration:underline;cursor:pointer}
.stack{display:flex;flex-direction:column}.stack b{font-weight:600}
.pin{display:flex;padding:0;margin:0 -16px}
.meters,.events{margin-top:24px}
.events{margin-top:0}
.meters .gt,.events .gt{margin-top:24px}
.donut+.meters{margin-top:24px}
.more.ruled{border-top:1px solid #eaecf0;padding-top:23px;margin-top:32px}
.more.start{justify-content:flex-start}
.noart{display:flex;flex-direction:column;align-items:center;padding:48px;gap:4px}
.noart img{margin-bottom:12px}.noart b{font-size:14px;color:#101828}.noart p{color:#667085}
.body.list{padding-top:24px;padding-bottom:40px;width:1336px}
.list-h{display:flex;justify-content:space-between;align-items:center;width:1312px;margin-bottom:24px}
.list .gt{width:1312px}
.export{margin-top:36px;margin-right:0}
.scrim{position:fixed;inset:0;background:#1d2029b8;backdrop-filter:blur(8px);z-index:10}
.panel{position:fixed;top:0;right:0;bottom:0;max-width:100vw;background:#fff;z-index:11;display:flex;flex-direction:column}
.p-h{display:flex;gap:12px;align-items:flex-start;padding:24px 16px 16px 24px;border-bottom:1px solid #eaecf0}
.p-t{flex:1}
.p-t h3{color:#344054}
.p-t>p{color:#98a2b3;margin-top:4px}
.p-t .eyebrow{margin:0 0 2px;font-size:12px;line-height:18px;color:#344054;font-weight:500}
.p-h .btn.sm{font-size:12px;height:40px;padding:0 14px;gap:6px}
.p-h .btn.sq{width:40px;height:40px;padding:0}
.p-h .search{height:40px}
.p-h .search input{font-size:14px}
.x{display:flex;padding:8px;margin-top:-10px;border-radius:8px}.x:hover{background:#f9fafb}
.p-b{flex:1;overflow:auto;padding:24px 24px 32px;overscroll-behavior:contain}
.card.pc{width:100%;box-shadow:0 8px 20px -2px #70798f1f;position:relative}
.pc .card-h p{font-size:12px;line-height:18px}
.pc>.gt,.pc>.heat{margin-top:24px}
.meta{font-size:12px;line-height:18px;color:#98a2b3;margin-bottom:12px}
.req{color:#f97066}
.key{margin-left:8px;padding:2px 8px;border:1px solid #c7d7fe;background:#eef4ff;border-radius:2px;color:#3538cd;font-weight:500}
.prog{display:flex;align-items:center;gap:12px;width:100%;font-weight:500}
.prog i{flex:1;height:4px;border-radius:4px;background:#eaecf0;overflow:hidden}
.prog u{display:block;height:4px;border-radius:4px;background:#f04438}
.prog.lo{color:#d92d20}.prog.hi{color:#067647}.prog.hi u{background:#17b26a}
.heat{border:1px solid #eaecf0;border-radius:4px;font-size:12px;color:#475467}
.heat .hh,.heat .hn,.heat .hc{display:flex;align-items:center;border-bottom:1px solid #eaecf0}
.heat .hh{height:40px;background:#f9fafb}
.heat .hn{height:40px;color:#98a2b3;font-size:10px}.heat .hc{height:56px;border:0}
.heat>div>span:first-child{width:120px;flex:none;padding-left:16px}
.heat .hn div,.heat .hc div{display:grid;grid-template-columns:repeat(30,1fr);flex:1;padding-right:8px;justify-items:center}
.cell{width:13px;height:13px;border-radius:2px;background:#75e0a7;padding:0}
.cell:hover,.cell.sel{background:#17b26a}
.pc .etip{position:absolute;display:none;left:214px;top:80px;z-index:2;box-shadow:0 8px 20px -2px #70798f1f}
.pc .etip.on{display:flex}
.hours .hh,.hours .hn,.hours .hr{display:flex;align-items:center;border-bottom:1px solid #eaecf0}
.hours .hh{height:40px;background:#f9fafb}
.hours .hn{height:60px;color:#98a2b3}
.hours .hh span:first-child,.hours .hn>span,.hours .hr>b{width:114px;flex:none;padding-left:16px}
.hours .hr{height:60px}.hours .hr b{font-weight:500;color:#101828}
.hours .hn div,.hours .hr div{display:grid;grid-template-columns:repeat(24,1fr);flex:1;justify-items:center;padding-right:8px}
.hours .hr i{width:16px;height:16px;border-radius:2px;background:#75e0a7}
.hours .hr i.miss{background:#fda29b}
.trend{width:1024px;height:289px}
.usage{margin-top:16px;padding-bottom:0}
.meters .gt{padding-bottom:30px}
.events .gt{padding-bottom:17px}
.usage .dt-h>span:first-child,.usage .dt-r>.k{flex-basis:266px}
.usage .dt-r>.k{flex-direction:row;justify-content:flex-start;align-items:center;gap:8px;padding-left:16px}
.usage input{width:16px;height:16px}
.kv{display:grid;grid-template-columns:1fr 1fr;column-gap:32px;border:1px solid #eaecf0;border-radius:8px;padding:8px 16px}
.kv div{display:flex;flex-direction:column;gap:4px;padding:16px 0;border-bottom:1px solid #eaecf0;font-size:12px;line-height:18px;color:#475467}
.kv div:last-child{border:0}.kv b{font-size:14px;color:#101828;font-weight:600}
.pop{position:absolute;z-index:20;background:#fff;border-radius:4px;box-shadow:0 12px 24px -4px #10182824,0 0 0 1px #eaecf0}
.datepop{width:480px;height:426px;display:flex;overflow:hidden}
.modes{width:128px;border-right:1px solid #eaecf0;padding:16px;display:flex;flex-direction:column;gap:4px}
.modes button{height:40px;text-align:left;padding:0 16px;border-radius:6px;font-weight:500;color:#344054;cursor:default}
.modes .sel,.months .sel{background:#eef4ff;color:#6172f3}
.dp-main{width:352px}
.yr{display:flex;justify-content:space-between;align-items:center;height:52px;padding:0 24px;font-size:16px}
.yr .l{transform:scaleX(-1)}.yr span{display:flex}
.months{display:grid;grid-template-columns:repeat(3,96px);gap:24px 16px;padding:16px;height:260px}
.months button{height:40px;border-radius:6px;font-weight:500;color:#344054}
.months button:hover:not(:disabled){background:#f9fafb}
.months button.sel{background:#eef4ff;color:#6172f3}
.months button:disabled{color:#98a2b3;cursor:default}
.range{display:flex;align-items:center;justify-content:center;gap:10px;height:54px}
.range output{width:145px;height:38px;display:flex;align-items:center;padding:0 14px;border:1px solid #a4bcfd;border-radius:4px;box-shadow:0 0 0 4px #eef4ff}
.range output.to{border-color:#eaecf0;box-shadow:none;color:#667085}
.acts{display:flex;justify-content:flex-end;gap:12px;padding:12px 16px;border-top:1px solid #eaecf0;height:60px}
.btn.dark{background:#101828;border-color:#101828;color:#fff}.btn.dark:hover{background:#1d2939}
.htip{width:288px;padding:16px;background:#101828;box-shadow:none;color:#fff;font-size:12px;line-height:18px;pointer-events:none}
.htip>b{font-size:14px}.htip p{padding-bottom:12px;border-bottom:1px solid #344054;margin:2px 0 4px}
.htip div{display:flex;justify-content:space-between;margin-top:12px}
.htip em{font-style:normal;width:76px}
.htip em::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--c);margin-right:6px}
.mpop{width:298px;padding:16px;font-size:12px;line-height:18px;color:#667085}
.mp-h{display:flex;gap:12px;align-items:center}.mp-h img{width:36px;height:36px}
.mp-h b{font-size:14px;line-height:20px;color:#101828}
.mpop>.btn{width:100%;margin-top:12px;height:32px;font-size:12px}
.mpop dl{display:grid;grid-template-columns:128px 1fr;gap:8px;margin-top:16px;padding-top:16px;border-top:1px solid #eaecf0}
.mpop dd{font-size:14px;color:#101828;font-weight:500}
.mp-f{margin-top:16px;padding-top:12px;border-top:1px solid #eaecf0}.mp-f p{color:#344054}
.thc.hashtip{cursor:help}
"""

JS = """
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const scrim = $('#scrim'), stackP = [];
let opener = null, dateBtn = null, picked = 'Dec';
function route() {
  const id = location.hash.slice(1);
  const views = $$('main[data-view]');
  const v = views.find(m => m.dataset.view === id) || views[0];
  views.forEach(m => m.hidden = m !== v);
  closePanels(); hidePops(); scrollTo(0, 0);
}
function showPanels() {
  $$('.panel').forEach(p => p.hidden = p.id !== 'p-' + stackP[stackP.length - 1]);
  scrim.hidden = !stackP.length;
  document.body.style.overflow = stackP.length ? 'hidden' : '';
}
function openPanel(id, from) {
  if (!stackP.length) opener = from;
  stackP.push(id); showPanels();
  const p = $('#p-' + id); p.querySelector('.p-b').scrollTop = 0; p.querySelector('.x').focus();
}
function back() { stackP.pop(); showPanels(); if (!stackP.length && opener) opener.focus(); }
function closePanels() { stackP.length = 0; showPanels(); }
function hidePops() { $$('.pop').forEach(p => p.hidden = true); }
function place(pop, el, dx = 0, dy = 4) {
  pop.hidden = false;
  const r = el.getBoundingClientRect();
  pop.style.left = Math.min(r.left + scrollX + dx, document.documentElement.clientWidth - pop.offsetWidth - 12) + 'px';
  pop.style.top = r.bottom + scrollY + dy + 'px';
}
addEventListener('hashchange', route);
document.addEventListener('click', e => {
  const d = e.target.closest('[data-date]') || e.target.closest('.btn.date');
  if (d) {
    const dp = $('#datepop');
    if (!dp.hidden && dateBtn === d) { dp.hidden = true; return; }
    hidePops(); dateBtn = d; place(dp, d); return;
  }
  const m = e.target.closest('[data-month]');
  if (m) {
    picked = m.dataset.month;
    $$('[data-month]').forEach(x => x.classList.toggle('sel', x === m));
    $$('.range output').forEach(o => o.textContent = picked + ' 2026'); return;
  }
  const act = e.target.closest('[data-dp]');
  if (act) {
    if (act.dataset.dp === 'apply') $$('.btn.date span').forEach(s => s.textContent = picked + ' 2026');
    $('#datepop').hidden = true; return;
  }
  if (!e.target.closest('.pop')) hidePops();
  if (e.target.closest('[data-close]')) return back();
  if (e.target === scrim) return closePanels();
  const dev = e.target.closest('[data-dev]');
  $$('.pc .etip').forEach(t => t.classList.toggle('on', !!dev && t.closest('.pc').contains(dev)));
  const p = e.target.closest('[data-panel]');
  if (p) {
    hidePops();
    if (p.dataset.panel === 'event' && p.dataset.title) {
      $('#t-event').textContent = p.dataset.title;
      $('#p-event .p-t > p').textContent = '019feba7';
    }
    openPanel(p.dataset.panel, p);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { hidePops(); if (stackP.length) back(); }
  if (e.key === 'Enter' && e.target.matches('.gr[data-panel]')) e.target.click();
});
document.addEventListener('input', e => {
  if (!e.target.matches('[data-search]')) return;
  const box = e.target.closest('.card, .body.list, .panel');
  const t = box.querySelector('.gt'), q = e.target.value.trim().toLowerCase();
  let shown = 0;
  t.querySelectorAll('.gr:not(.ghead)').forEach(r => {
    const hit = r.textContent.toLowerCase().includes(q); r.hidden = !hit; shown += hit;
  });
  t.querySelector('.empty, .noart').hidden = shown > 0;
});
// hover popovers: health legend on the column header, meter card on an asset name
let hideT;
const health = $$('.thead .th:last-child .thc');
health.forEach(h => {
  h.classList.add('hashtip'); h.tabIndex = 0;
  for (const on of ['mouseenter', 'focus']) h.addEventListener(on, () => place($('#htip'), h, -20));
  for (const off of ['mouseleave', 'blur']) h.addEventListener(off, () => $('#htip').hidden = true);
});
$('#mpop').addEventListener('mouseleave', () => $('#mpop').hidden = true);
route();
"""
