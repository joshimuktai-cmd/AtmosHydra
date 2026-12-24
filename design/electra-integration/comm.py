"""Meter communication status (BRPL requirement, 23 Dec 2026).

Screen shells and styles. comm.js holds the sample meters and draws every meter,
event and loss table, so tags, header filters and counts stay consistent.
Wording follows the requirement's copy sheet.
"""
import pathlib

HERE = pathlib.Path(__file__).parent
DATASET = "LT_IoT_Sensor_Alerts"


def script():
    return (HERE / "comm.js").read_text()


# ---------------------------------------------------------------- main page cards
def overview_cards(b):
    out = ""
    for hrs, label, n, pct in [(2, "2 Hrs", "142", "8%"), (1, "1 Hr", "384", "5%")]:
        unit = "2 hours" if hrs == 2 else "1 hour"
        tip = f"Meters that did not communicate for more than {unit} a day on average in the selected period"
        down = hrs == 2
        out += f"""<article class="metric click" data-loss="{hrs}" tabindex="0" role="button">
  <button class="info" data-info="{tip}" aria-label="{tip}">{b.icon("info-circle")}</button>
  <p class="lbl">Meters with Avg. Daily Comm Loss &gt; {label}</p>
  <div class="num"><strong>{n}<small>/2,500</small></strong><span class="chg"><span class="pill{'' if down else ' bad'}">{b.icon("arrow-down", 16, "" if down else "up")}{pct}</span>vs Previous Period</span></div>
</article>"""
    return out


# ---------------------------------------------------------------- dataset page cards
def status_card(b, full=False):
    rows = "".join(f"""<a class="avail" href="#" data-status="{v}">
  <span class="t"><b>{t}</b>{b.icon("i-arrow-up-right")}</span>
  <span class="n"><b>{n}</b><i class="sep"></i><em style="color:{c}">{p}</em></span></a>""" for v, t, n, p, c in [
        ("Communicating", "Communicating", "2,420", "96.8%", "#067647"),
        ("Not communicating", "Not Communicating", "80", "3.2%", "#d92d20")])
    ring = """<svg width="192" height="192" viewBox="0 0 192 192" role="img" aria-label="3.2 percent not communicating">
  <circle cx="96" cy="96" r="88" fill="none" stroke="#47b272" stroke-width="14"/>
  <circle cx="96" cy="96" r="88" fill="none" stroke="#f04438" stroke-width="14" stroke-dasharray="17.7 553" transform="rotate(-90 96 96)"/>
  <text x="96" y="94" text-anchor="middle" class="rn">3.2%</text><text x="96" y="114" text-anchor="middle" class="rl">Not Communicating</text></svg>"""
    return f"""<section class="card donut status{' wide' if full else ''}">
  <div class="card-h tall"><div><h3>Communication Status</h3><p><span>As of 23 Dec 2026, 11:30</span><i class="sep"></i><span>2,500 meters</span></p></div></div>
  <div class="donut-b">{ring}<div class="avails">{rows}</div></div>
  <div class="donut-f"><button class="btn" data-loss="dataset">View Loss List{b.icon("i-arrow-right")}</button><button class="btn" data-panel="ctrend">View Trend{b.icon("i-trend-up")}</button></div>
</section>"""


def grid(name, extra=""):
    return f'<div class="dg {extra}" data-grid="{name}"></div>'


def q(b, grid_name, placeholder, width=320):
    return (f'<label class="search" style="width:{width}px">{b.icon("search")}'
            f'<input type="text" data-q="{grid_name}" placeholder="{placeholder}" aria-label="{placeholder}"></label>')


def meter_card(b, kind):
    name = f"{kind}-card"
    return f"""<section class="card meters">
  <div class="card-h flat"><div><h3>Meter List</h3><p data-count="{name}"></p></div>{q(b, name, "Meter, asset or DT SAP ID")}</div>
  {grid(name, "bordered")}
  <div class="more ruled"><a class="btn" href="#{kind}/meters">View More{b.icon("i-arrow-right")}</a></div>
</section>"""


def event_card(b):
    return f"""<section class="card events">
  <div class="card-h flat"><div><h3>Event List</h3><p data-count="event-list"></p></div>{q(b, "event-list", "Event name or ID")}</div>
  {grid("event-list", "bordered")}
  <div class="more ruled"><button class="btn" data-panel="events">View More{b.icon("i-arrow-right")}</button></div>
</section>"""


def meter_page(b, header, view, kind, title):
    name = view.replace("/", "-")
    return f"""<main data-view="{view}" hidden>{header(b, DATASET, DATASET, freq=False, export=True, back="#" + kind)}
<div class="body list">
  <div class="list-h"><div><h3>{title}</h3><p data-count="{name}"></p></div>{q(b, name, "Meter, asset or DT SAP ID", 300)}</div>
  {grid(name, "bordered")}
</div></main>"""


# ---------------------------------------------------------------- side panels
def shell(b, pid, width, head, body, export=True):
    exp = f'<button class="btn sm">{b.icon("i-download")}Export</button>' if export else ""
    return f"""<aside class="panel" id="p-{pid}" style="width:{width}px" role="dialog" aria-modal="true" aria-labelledby="t-{pid}" hidden>
  <div class="p-h">{head}{exp}<button class="x" data-close aria-label="Close">{b.icon("i-close")}</button></div>
  <div class="p-b">{body}</div>
</aside>"""


def title(pid, text="", sub="", eyebrow=""):
    return (f'<div class="p-t"><p class="eyebrow" id="e-{pid}">{eyebrow}</p><h3 id="t-{pid}">{text}</h3>'
            f'<p id="s-{pid}">{sub}</p></div>')


def card(head, body, foot="", action=""):
    return f'<section class="card pc"><div class="card-h flat"><div>{head}</div>{action}</div>{body}{foot}</section>'


def legend(items):
    return '<div class="legend">' + "".join(f'<span><i class="{c}"></i>{t}</span>' for c, t in items) + "</div>"


DAY_LEGEND = [("all", "All Day"), ("part", "Part of the Day"), ("none", "No Communication")]


def meter_panel(b, availability, param_table, params, inputs):
    """The Figma meter panel in its own order, then one combined communication card."""
    head = title("meter") + f'<button class="btn sq" title="View on map" aria-label="View on map" id="mpin">{b.icon("marker-pin")}</button>'
    freq = (card("<h3>Data Parameters</h3><p><span>Number of instances - 12.84 K</span><i class=\"sep\"></i><span>Frequency 15 Min</span><i class=\"sep\"></i><span>12 Parameters</span></p>",
                 param_table(b, params[:5]),
                 f'<div class="more ruled"><button class="btn" data-panel="params">View More{b.icon("i-arrow-right")}</button></div>')
            + availability("freq"))
    event_list = card('<h3>Event List</h3><p data-count="meter-events">1.64 L events reported</p>', grid("meter-events", "bordered"),
                      f'<div class="more ruled start"><button class="btn" data-panel="events" data-one>View More{b.icon("i-arrow-right")}</button></div>',
                      q(b, "meter-events", "Search by Alarm Name or Code", 300))
    event = card("<h3>Data Parameters</h3><p>1.64 L events reported</p>", inputs) + availability("event") + event_list
    exp = f'<button class="btn sm">{b.icon("i-download")}Export</button>'
    comms = card('<h3>Communication</h3><p id="ls-meter"></p>',
                 '<div class="heat ct" id="ctstrip"></div>' + legend(DAY_LEGEND + [("nodata", "No Data Yet")]) + grid("meter-losses", "bordered"),
                 f'<div class="more ruled"><button class="btn" data-loss="meter">View More{b.icon("i-arrow-right")}</button></div>', exp)
    body = f'<div class="only-freq">{freq}</div><div class="only-event">{event}</div>{comms}'
    return shell(b, "meter", 736, head, body)


def panels(b, availability, param_table, params, inputs):
    filters = f'<button class="btn sm fbtn" data-lfilter><i class="ic i-filter" style="width:16px;height:16px"></i>Filters<b></b></button>'
    losses = shell(b, "losses", 1200, title("losses", "Communication Loss List") + q(b, "losses", "Meter, asset or DT SAP ID", 272) + filters,
                   grid("losses", "bordered"))
    one = shell(b, "onelosses", 736, title("onelosses", "Communication Loss List"), grid("one-losses", "bordered"))
    events = shell(b, "events", 880, title("events", "Event List") + q(b, "events", "Event name or ID", 240),
                   grid("events", "bordered"))
    trend = shell(b, "ctrend", 1080, title("ctrend", "Communication Trend", '<span>1 Dec 2026 to 23 Dec 2026</span><i class="sep"></i><span>2,500 meters</span>'),
                  '<div class="bars" id="cbars"></div>' + legend(DAY_LEGEND))
    day = shell(b, "cday", 1080, title("cday"),
                legend([("all", "Communicating"), ("none", "Not Communicating")]) + '<div class="hours slots gt bordered" id="cdaygrid"></div>',
                export=False)
    return (meter_panel(b, availability, param_table, params, inputs) + losses + one + events + trend + day
            + '<div class="pop fmenu" id="fmenu" role="dialog" aria-label="Filter" hidden></div>'
            + '<div class="pop itip" id="itip" role="tooltip" hidden></div>'
            + '<div class="pop dtip" id="dtip" role="tooltip" hidden></div>')


def css(b):
    return """
.num strong small{font-size:14px;font-weight:500;color:#667085}
.dg th.pc-pin,.dg td.pc-pin{position:sticky;right:0;z-index:1}
.pop.dtip{width:220px;padding:12px 14px;font-size:12px;line-height:18px;color:#475467;pointer-events:none;z-index:30}
.dtip>b{display:block;color:#101828;font-weight:600;margin-bottom:6px}
.dtip p{display:flex;justify-content:space-between;gap:16px;margin-top:4px}.dtip p span:last-child{color:#101828;font-weight:600}
.metric.click{cursor:pointer}.metric.click:hover{outline:1px solid #c7d7fe}
.pill.bad{color:#b42318;background:#fef3f2;border-color:#fecdca}
.pill .up{transform:rotate(180deg)}
.pill.bad .ic{filter:hue-rotate(215deg) saturate(2)}
.itip{width:260px;padding:10px 12px;background:#101828;color:#fff;font-size:12px;line-height:18px;box-shadow:none;pointer-events:none}
.msec .pair{display:flex;gap:24px;align-items:stretch}
.msec .pair>.card.donut{margin:0;height:451px}
.status .donut-b svg{flex:none}
.status .rn{font:600 20px 'Figtree';fill:#333843}.status .rl{font:500 12px 'Figtree';fill:#858d9d}
.status .donut-f{gap:12px}
.card.donut.status.wide{width:1312px;height:auto;min-height:420px;margin-bottom:24px}
.status.wide .donut-f{margin-top:24px}
.tag{display:inline-flex;align-items:center;gap:4px;padding:0 6px;border:1px solid;border-radius:2px;font-size:11px;line-height:16px;font-weight:500;white-space:nowrap}
.tag.g{color:#067647;background:#ecfdf3;border-color:#abefc6}
.tag.r{color:#b42318;background:#fef3f2;border-color:#fecdca}
.tag.n{color:#475467;background:#f9fafb;border-color:#eaecf0}
.tag.lamp::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.tags{display:flex;gap:4px}
.dg{font-size:12px;line-height:18px;color:#475467;width:100%;margin-top:24px}
.dg.bordered{border:1px solid #eaecf0;border-radius:4px}
.dg-s{overflow-x:auto}
.dg table{border-collapse:separate;border-spacing:0;width:100%;table-layout:fixed}
.dg th,.dg td{border-bottom:1px solid #eaecf0;padding:0 12px;text-align:left;background:#fff;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dg th{height:52px;background:#f9fafb;font-weight:500;white-space:normal;vertical-align:middle}
.dg td{height:60px}
.dg tbody tr:last-child td{border-bottom:0}
.dg th:first-child,.dg td:first-child{position:sticky;left:0;z-index:1}
.dg tr[data-i]{cursor:pointer}.dg tr[data-i]:hover td{background:#f9fafb}
.dg b{font-weight:500;color:#101828}.dg b.mid{font-weight:700}
.hd{display:flex;align-items:center;gap:4px}
.hd button{display:flex;align-items:center;gap:2px;padding:2px;border-radius:4px;flex:none}
.hd button:hover{background:#eaecf0}
.fbtn.on{color:#444ce7}
.fbtn.on b{font-size:10px;line-height:14px;min-width:14px;padding:0 3px;border-radius:7px;background:#444ce7;color:#fff}
.dg .blank{padding:40px;text-align:center;color:#667085}
.dg .pin{margin:0;padding:0}.dg td.pc-pin{padding:0;text-align:center}
.dg button:disabled{opacity:.35;cursor:default}
.fmenu{width:240px;padding:12px;font-size:13px}
.fmenu input[type=text]{width:100%;height:32px;padding:0 10px;border:1px solid #d0d5dd;border-radius:4px}
.fmenu .opts{max-height:220px;overflow:auto;margin:8px 0;display:flex;flex-direction:column}
.fmenu label{display:flex;align-items:center;gap:8px;padding:6px 2px;cursor:pointer}
.fmenu label[hidden]{display:none}
.fmenu input[type=checkbox]{width:16px;height:16px;accent-color:#444ce7}
.fmenu .acts{justify-content:space-between;padding:8px 0 0;height:auto}
.fmenu .btn{height:32px}
.fmenu [data-f=clear]{font-weight:600;color:#475467}
.list-h p{color:#98a2b3;margin-top:4px}
.mline{display:inline-flex;align-items:center;gap:8px}
.btn.fbtn b:empty{display:none}
.fmenu .grp{font-size:11px;font-weight:600;color:#667085;padding:10px 2px 2px}
.spark{display:flex;gap:2px}.spark i{width:6px;height:16px;border-radius:1px}
.spark .all{background:#75e0a7}.spark .part{background:#fdc84b}.spark .none{background:#fda29b}
.xchev{display:inline-block;width:7px;height:7px;border:solid #667085;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg)}
tr[aria-expanded=true] .xchev{transform:translateY(2px) rotate(225deg)}
.dg tr[aria-expanded=true]>td{background:#f9fafb}
.dg tr.xr>td{height:auto;position:static;border-right:0;padding:0;background:#f9fafb;white-space:normal}
.xd{padding:12px 16px 16px}
.facts{display:flex;flex-wrap:wrap;align-items:center;gap:8px 32px;margin-bottom:12px}
.facts span{display:flex;flex-direction:column;color:#667085;font-size:11px;line-height:16px}.facts b{font-size:12px;line-height:18px}
.facts .pin{margin-left:auto}.facts .pin img{width:32px!important;height:34px!important;display:block}
.dg table.sub{table-layout:auto;border:1px solid #eaecf0;border-radius:4px;background:#fff}
.dg table.sub th,.dg table.sub td{position:static;border-right:0;height:36px;background:#fff}
.dg table.sub th{height:36px;color:#667085}
.p-t .eyebrow{display:flex;align-items:center;gap:8px}.p-t .eyebrow:empty{display:none}
.p-t h3{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.p-h .btn.sm{flex:none}
.only-freq,.only-event{display:contents}
.only-freq[hidden],.only-event[hidden]{display:none}
.p-b>div:first-child>.card.pc:first-child{margin-top:0}
.p-b>div+.card.pc{margin-top:24px}
.p-b>.card.pc+.card.pc,.p-b>div>.card.pc{margin-top:24px}
.p-b>.card.pc:first-child{margin-top:0}
.pc .dg{margin-top:24px}
.heat.ct .hc div,.heat.ct .hn div{grid-template-columns:repeat(31,1fr)}
.heat .cell.part,.legend .part{background:#fdc84b}
.heat .cell.none,.legend .none{background:#fda29b}
.heat .cell.nodata,.legend .nodata,.heat .cell:disabled{background:#eaecf0;cursor:default}
.heat .cell.all,.legend .all{background:#75e0a7}
.legend{display:flex;gap:20px;margin-top:16px;font-size:12px;line-height:18px;color:#475467}
.legend span{display:flex;align-items:center;gap:6px}.legend i{width:10px;height:10px;border-radius:2px}
.legend+.hours{margin-top:16px}
.bars{display:flex;gap:8px;height:320px;align-items:flex-end;padding:16px;background:#f9fafb;border-radius:4px}
.bar{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;font-size:10px;color:#98a2b3}
.bar .st{width:12px;height:264px;display:flex;flex-direction:column-reverse}
.bar .st i{display:block;width:100%}
.hours.slots{overflow-x:auto}
.hours.slots .hh,.hours.slots .hn,.hours.slots .hr{width:max-content;min-width:100%}
.hours.slots .hn div,.hours.slots .hr div{grid-template-columns:repeat(96,14px);flex:none}
.hours.slots .hn div span{grid-column:span 4;justify-self:start}
.hours.slots .hr i{width:8px}
.hours.slots .hn>span,.hours.slots .hr>b,.hours.slots .hh span:first-child{position:sticky;left:0;background:#fff;align-self:stretch;display:flex;align-items:center}
.hours.slots .hh span:first-child{background:#f9fafb}
.heat .cell.fut{background:#eaecf0}
.hours.slots .hr i.fut{background:#eaecf0}
.fbtn.on .i-filter,.fbtn.on .i-filter-alt{background:#444ce7;-webkit-mask:url(""" + b.uri("filter.svg") + """) center/100% 100% no-repeat;mask:url(""" + b.uri("filter.svg") + """) center/100% 100% no-repeat}
"""
