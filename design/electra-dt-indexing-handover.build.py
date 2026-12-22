#!/usr/bin/env python3
"""The DT Indexing handover as one page: the argument, with the screen that
proves each point sitting beside it.

    python3 design/electra-dt-indexing-handover.build.py

Frames come from electra-dt-indexing-screens/screens, which the capture script
fills. Nothing here is drawn by hand, so a change to the prototype flows
through: re-run the capture, then re-run this.
"""
import html, json, os, shutil

HERE   = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(HERE, 'electra-dt-indexing-screens', 'screens')
OUT    = os.path.join(HERE, 'electra-dt-indexing-handover')

PROTO = 'https://claude.ai/artifact/HbGasAMkeUxpkJvGCqrpRb'

# tags, and the colour each one carries throughout
TAGS = {
    'FI':     ('#2a3f5f', '#9ec5fe', "The field inspector's side"),
    'JEN':    ('#3d2f4f', '#d8b4fe', "The approver's side"),
    'Block':  ('#4a2626', '#fca5a5', 'Stops approval until it is cleared'),
    'Review': ('#4a3a1f', '#fcd34d', 'Flagged for judgement, passes through'),
    'Track':  ('#2f3338', '#cbd5e1', 'Counted and reported, stops nothing'),
}

def shot(slug, label=''):
    return {'slug': slug, 'label': label}

# (number, [tags], claim, body paragraphs, [frames])
SECTIONS = [

 ('lifecycle', 'The lifecycle', None, [
   (None, [], 'One task is one DT, and it crosses between two people once.',
    ["An FI picks a task off their queue, fills in what they found at the pole, and "
     "submits it. Validation runs as they type, not after. The task lands in the "
     "approver's Pending Approval tab, where a JEN either approves it, closing it, or "
     "rejects it with a reason, which drops it into the FI's Rework tab. A rejected "
     "task that comes back and is approved ends in Closed, not Completed, because the "
     "approver's queue holds both outcomes."],
    [shot('01-hub', 'The Assets hub, where both roles start')]),
 ]),

 ('fi', "The FI's screens", 'FI', [
   (1, ['FI'], 'Four tabs, and the count rides the tab, not a badge.',
    ["Open, Pending, Rework and Completed. The count sits inside the tab label so the "
     "queue reads at a glance without a second row of chips to parse.",
     "Each card carries the DT, its code, capacity and feeder, the distance to it, and "
     "the time left. Where validation has something to say, a band runs under the "
     "card's divider rather than floating beside it."],
    [shot('10-fi-open', 'Open'), shot('12-fi-rework', 'Rework')]),

   (2, ['FI'], 'The filter sheet is four groups; the approver gets a fifth.',
    ["Status, Capacity, Distance and Due. Apply stays pinned at the foot of the sheet "
     "so a long filter list never buries it."],
    [shot('15-fi-filter', 'Filter'), shot('17-fi-sort', 'Sort')]),

   (3, ['FI'], 'An empty queue says which filter emptied it.',
    ["Clearing the chips is one tap from the empty state. An empty screen that does not "
     "name its own cause reads as a broken queue."],
    [shot('14-fi-empty-chips', 'No chips set')]),

   (4, ['FI'], 'Add DT Details validates while it is being filled, not on submit.',
    ["The rating list changes with the phase: single phase offers 5 to 63 kVA, three "
     "phase 16 to 500. Picking a rating off that list is a block, and an unusual "
     "pairing — three phase at 5 kVA, single phase above 25 — is a review.",
     "Submit stays unavailable while a block stands, and the line above it names which "
     "check is holding it."],
    [shot('24-fi-add-empty', 'Empty'), shot('26-fi-add-checks', 'Blocks showing'),
     shot('28-fi-add-valid', 'Clean')]),

   (5, ['FI'], 'A rejected task shows the reason before anything else.',
    ["The Rework tab is the only place an FI sees the approver's words. The reason sits "
     "above the DT details, because reading it is the first thing the task asks for."],
    [shot('31-fi-task-rework', 'Rework, with blocks'),
     shot('32-fi-task-rework-clear', 'Rework, cleared')]),

   (6, ['FI'], 'The map offers Start, because the FI has work to begin.',
    ["Task Details is part of the map view rather than a sheet laid over it, so the "
     "card and the pin are read together."],
    [shot('18-fi-map', 'FI map')]),
 ]),

 ('jen', "The JEN's screens", 'JEN', [
   (7, ['JEN'], 'Three tabs, not four, and every card names its assignee.',
    ["Pending Approval, Rework and Closed. The approver is looking at other people's "
     "work, so the Assignee row appears on every card — the FI's queue has no such row, "
     "because every task there is already theirs.",
     "Closed mixes approved and rejected, which is why cards there keep a status badge "
     "when the other tabs do not need one."],
    [shot('40-jen-pending', 'Pending Approval'), shot('42-jen-closed', 'Closed')]),

   (8, ['JEN'], 'The approver filters by Lineman; the FI cannot.',
    ["Five groups against the FI's four. Who did the work is a question only the person "
     "checking it needs to ask."],
    [shot('43-jen-filter', 'Five groups')]),

   (9, ['JEN'], 'Search reaches Task ID, DT Name and Feeder Name. Never a consumer.',
    ["Consumer records are outside the approver's remit in this workflow, so there is no "
     "route to them, not even a search that returns nothing."],
    [shot('46-jen-search', 'Before searching'), shot('47-jen-search-hits', 'Results')]),

   (10, ['JEN'], 'The map now offers Review rather than Start.',
    ["This button was built once for both roles, so the approver's map used to offer "
     "them the field action on work somebody else had already finished. The label "
     "follows the role: Start for an FI picking up a new task, Open for one returning "
     "to rework, Review for the approver."],
    [shot('45-jen-map', 'JEN map')]),
 ]),

 ('validation', 'The validation layer, state by state', None, [
   (None, [], 'Three levels, and only one of them stops anything.',
    ["Thirteen of the thirty-nine rules in the field validation document are carried; "
     "twelve of those ever reach the screen. V34 is a pipeline rule, so it is held and "
     "deliberately never drawn.",
     "Findings sort worst first and the summary line counts them by level. The wording "
     "changes by role at one level only: a review reads <em>flagged</em> to the FI and "
     "<em>to review</em> to the approver. A block reads <em>to fix</em> to both."],
    [shot('62-levels', 'The levels, as the sheet explains them')]),

   (11, ['Block'], 'A block greys out Approve and names what is holding it.',
    ["Reject stays live throughout. Sending the task back is how a block gets cleared, "
     "so removing that route would strand the record."],
    [shot('50-jen-block', 'Top of the task'), shot('50-jen-block-more', 'At the gate')]),

   (12, ['Review'], 'A review passes through, and that is the point.',
    ["Approve is live. This level exists precisely to put a judgement in front of a "
     "person rather than to make the decision for them."],
    [shot('51-jen-review-more', 'Review, at the gate')]),

   (13, ['Track'], 'A track is counted and listed, and stops nothing.',
    ["It appears in the summary line and in the Validation section, and Approve stays "
     "live. Nothing about it asks the approver to act."],
    [shot('52-jen-track-more', 'Track, at the gate')]),

   (14, ['Block', 'Review', 'Track'], 'One of each, sorted worst first.',
    ["The summary reads <code>1 to fix &middot; 1 to review &middot; 1 tracked</code>. "
     "The block alone decides the buttons; the other two are there to be read.",
     "This is the reference screen for the whole layer — if one screen is checked "
     "against the build, check this one."],
    [shot('53-jen-mixed-more', 'All three levels')]),

   (15, [], 'With nothing open, the section still renders.',
    ["A clear badge and one line. An absent Validation section would read as "
     "<em>not checked</em>, which is the opposite of what is true."],
    [shot('54-jen-clear-more', 'Nothing open')]),

   (16, ['Block'], 'Two blocks are both named, not just the first.',
    ["The gate lists every blocking check. Naming one and hiding the rest would send "
     "the task back twice."],
    [shot('55-jen-two-blocks-more', 'Two blocks')]),

   (17, ['JEN'], 'Rejecting picks a reason rather than typing one.',
    ["A fixed list keeps the FI's Rework tab readable and keeps the reasons countable "
     "later."],
    [shot('56-jen-reject', 'Reject sheet')]),

   (18, ['JEN'], 'Both closed states keep their badge.',
    ["No action remains on either. They are the two halves of the Closed tab."],
    [shot('57-jen-approved', 'Approved'), shot('58-jen-rejected', 'Rejected')]),
 ]),

 ('departures', 'Departures from the Figma', None, [
   (None, [], 'Four places where the build does not follow the file.',
    ["<strong>Codes are not shown.</strong> The Figma puts V4 and V7 on the screen. "
     "Those are internal spec ids; the build shows a short phrase that names the issue "
     "instead, and keeps the code for the rule sheet.",
     "<strong>Fewer statuses on a card.</strong> The Figma card carries more badges than "
     "a queue can be read through. The band under the divider carries the findings, and "
     "the card keeps one status.",
     "<strong>No vertical rails.</strong> The validation band attaches to the card's own "
     "divider rather than standing on a rail beside it.",
     "<strong>Type sits about two pixels under live.</strong> Deliberate, and checked by "
     "class rather than by pixel."],
    []),
 ]),

 ('open', 'Open questions', None, [
   (None, [], 'Six things this build assumed, which somebody should confirm.',
    ["<strong>FI or Lineman.</strong> The filter says Lineman, the rest of the app says "
     "FI. One of them is wrong.",
     "<strong>The DT list dropdown</strong> names one feeder while holding three.",
     "<strong>Should a block ever reach the approver?</strong> If submission is gated on "
     "the FI's side, the approver should never see one — but the gate is built, because "
     "they do.",
     "<strong>Closed or Completed.</strong> The two roles use different words for the "
     "end of the same task.",
     "<strong>JEN detail as a page or a sheet.</strong> Built as a page.",
     "<strong>The workflow badge inside a queue</strong> may be redundant, since the "
     "queue is already filtered to one workflow."],
    []),
 ]),
]

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#0f1115; --panel:#161920; --line:#252933; --line2:#2f3542;
  --ink:#e8eaed; --mid:#a2a9b5; --dim:#767e8c; --accent:#9ec5fe;
}
body{background:var(--bg);color:var(--ink);
  font:15px/1.6 Figtree,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  -webkit-font-smoothing:antialiased}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px}
a{color:var(--accent)}
code{font:12.5px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;
  background:#1d2129;border:1px solid var(--line);border-radius:4px;padding:1px 5px;color:#cbd5e1}
em{color:var(--ink);font-style:italic}

header{padding:56px 0 32px;border-bottom:1px solid var(--line)}
h1{font-size:30px;font-weight:700;letter-spacing:-.4px;margin-bottom:12px}
.lede{color:var(--mid);max-width:68ch;font-size:16px}

.block{padding:30px 0;border-bottom:1px solid var(--line)}
.kicker{font-size:11px;font-weight:700;letter-spacing:1.3px;color:var(--dim);
  text-transform:uppercase;margin-bottom:14px}
.sources li{list-style:none;color:var(--mid);max-width:84ch;margin-bottom:9px;padding-left:16px;
  position:relative}
.sources li:before{content:"";position:absolute;left:0;top:11px;width:5px;height:5px;
  border-radius:50%;background:var(--line2)}
.sources b{color:var(--ink);font-weight:600}

.legend{display:grid;grid-template-columns:auto 1fr;gap:9px 14px;align-items:start;max-width:84ch}
.legend .t{justify-self:start}
.legend p{color:var(--mid);padding-top:1px}

.tag{display:inline-block;font-size:11px;font-weight:600;letter-spacing:.2px;
  border-radius:4px;padding:3px 8px;white-space:nowrap}

nav{position:sticky;top:0;z-index:20;background:rgba(15,17,21,.93);
  backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
nav .wrap{display:flex;gap:8px;overflow-x:auto;padding-top:11px;padding-bottom:11px;
  scrollbar-width:none}
nav .wrap::-webkit-scrollbar{display:none}
nav a{font-size:13px;color:var(--mid);text-decoration:none;white-space:nowrap;
  border:1px solid var(--line2);border-radius:999px;padding:5px 13px}
nav a:hover{color:var(--ink);border-color:#3c4454}

section{padding:40px 0 8px;border-bottom:1px solid var(--line)}
h2{font-size:21px;font-weight:650;letter-spacing:-.2px;margin-bottom:4px;scroll-margin-top:64px}
.h2sub{color:var(--dim);font-size:13px;margin-bottom:26px}

.item{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:34px;
  padding:26px 0;border-top:1px solid var(--line)}
.item:first-of-type{border-top:0}
.shots{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start}
.shot{flex:0 1 190px;min-width:0}
.shot:only-child{flex-basis:252px}
.shot .cap{font-size:11px;color:var(--dim);margin-bottom:7px;letter-spacing:.2px}
.shot img{width:100%;display:block;border:1px solid var(--line2);border-radius:7px;
  background:#fff;cursor:zoom-in}
.say .n{font-size:12px;font-weight:700;color:var(--dim);margin-right:9px;
  font-variant-numeric:tabular-nums}
.say .tags{display:inline-flex;gap:6px;vertical-align:2px}
.say .hd{margin-bottom:11px;display:flex;align-items:center;flex-wrap:wrap;gap:3px}
.say .claim{font-weight:650;margin-bottom:9px;font-size:15.5px}
.say p{color:var(--mid);margin-bottom:9px;max-width:60ch}
.say p:last-child{margin-bottom:0}
.item.noshot{grid-template-columns:1fr}
.item.noshot .say p{max-width:88ch}

.filt{display:flex;gap:8px;margin-bottom:22px}
.filt button{font:inherit;font-size:13px;color:var(--mid);background:none;cursor:pointer;
  border:1px solid var(--line2);border-radius:999px;padding:5px 15px}
.filt button.on{background:var(--ink);color:#0f1115;border-color:var(--ink);font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:22px}
.g{min-width:0}
.g .gt{font-size:12.5px;font-weight:600;margin:9px 0 3px}
.g .gn{font-size:11.5px;color:var(--dim);line-height:1.5}
.g .pair{display:flex;gap:7px}
.g .pair img{flex:1 1 0;min-width:0}
.g img{width:100%;display:block;border:1px solid var(--line2);border-radius:7px;
  background:#fff;cursor:zoom-in}
footer{padding:34px 0 70px;color:var(--dim);font-size:13px}
footer a{color:var(--mid)}

#lb{position:fixed;inset:0;background:rgba(6,7,10,.94);display:none;z-index:60;
  align-items:center;justify-content:center;padding:28px;cursor:zoom-out}
#lb img{max-width:100%;max-height:100%;border-radius:8px;background:#fff}
#lb.on{display:flex}

@media (max-width:860px){
  .item{grid-template-columns:1fr;gap:20px}
  .wrap{padding:0 18px}
}
"""

def tag_html(name):
    bg, fg, _ = TAGS[name]
    return '<span class="tag" style="background:%s;color:%s">%s</span>' % (bg, fg, html.escape(name))

def item_html(num, tags, claim, paras, shots):
    left = ''
    if shots:
        cards = ''.join(
            '<figure class="shot"><div class="cap">%s</div>'
            '<img src="screens/%s.png" alt="%s" loading="lazy"></figure>'
            % (html.escape(s['label']), s['slug'], html.escape(s['label'] or s['slug']))
            for s in shots)
        left = '<div class="shots">%s</div>' % cards
    hd = ''
    bits = []
    if num is not None: bits.append('<span class="n">%d</span>' % num)
    if tags: bits.append('<span class="tags">%s</span>' % ''.join(tag_html(t) for t in tags))
    if bits: hd = '<div class="hd">%s</div>' % ''.join(bits)
    body = ''.join('<p>%s</p>' % p for p in paras)
    say = '<div class="say">%s<div class="claim">%s</div>%s</div>' % (hd, html.escape(claim), body)
    cls = 'item' if shots else 'item noshot'
    return '<div class="%s">%s%s</div>' % (cls, left, say)

def build():
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'screens'))

    used = set()
    for _, _, _, items in SECTIONS:
        for _, _, _, _, shots in items:
            for s in shots: used.add(s['slug'])
    missing = [s for s in sorted(used) if not os.path.exists(os.path.join(FRAMES, s + '.png'))]
    if missing:
        raise SystemExit('these frames are not in %s: %s' % (FRAMES, ', '.join(missing)))
    for s in sorted(used):
        shutil.copy(os.path.join(FRAMES, s + '.png'), os.path.join(OUT, 'screens', s + '.png'))

    # the appendix carries every frame, so copy the lot
    index = json.load(open(os.path.join(FRAMES, 'index.json')))
    for e in index:
        for suffix in ('', '-more'):
            f = e['slug'] + suffix + '.png'
            src = os.path.join(FRAMES, f)
            if os.path.exists(src): shutil.copy(src, os.path.join(OUT, 'screens', f))

    cards = ''
    for e in index:
        more = os.path.exists(os.path.join(FRAMES, e['slug'] + '-more.png'))
        imgs = ('<div class="pair"><img src="screens/%s.png" alt="" loading="lazy">'
                '<img src="screens/%s-more.png" alt="" loading="lazy"></div>'
                % (e['slug'], e['slug'])) if more else (
                '<img src="screens/%s.png" alt="" loading="lazy">' % e['slug'])
        cards += ('<figure class="g" data-role="%s">%s<div class="gt">%s</div>'
                  '<div class="gn">%s</div></figure>'
                  % (e['role'].lower(), imgs, html.escape(e['title']), html.escape(e['note'])))
    appendix = ('<section id="all"><div class="wrap"><h2>Every screen</h2>'
                '<p class="h2sub">All %d states, including the ones not argued above. '
                'A screen that runs past the fold shows its scrolled frame beside it.</p>'
                '<div class="filt"><button class="on" data-f="all">All</button>'
                '<button data-f="fi">FI</button><button data-f="jen">JEN</button></div>'
                '<div class="grid">%s</div></div></section>' % (len(index), cards))

    nav = ''.join('<a href="#%s">%s</a>' % (sid, html.escape(title))
                  for sid, title, _, _ in SECTIONS) + '<a href="#all">Every screen</a>'

    secs = ''
    for sid, title, role, items in SECTIONS:
        sub = {'FI': 'The field inspector', 'JEN': 'The approver'}.get(role, '')
        secs += ('<section id="%s"><div class="wrap"><h2>%s</h2>%s%s</div></section>'
                 % (sid, html.escape(title),
                    '<p class="h2sub">%s</p>' % html.escape(sub) if sub else '<div style="height:18px"></div>',
                    ''.join(item_html(*i) for i in items)))
    secs += appendix

    legend = ''.join(
        '<span class="t">%s</span><p>%s</p>' % (tag_html(n), html.escape(TAGS[n][2]))
        for n in TAGS)

    page = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>DT Indexing \u2014 JEN and FI handover</title>
<meta name="claude:search" content="Electra DT Indexing handover: every screen and validation state for the FI and the JEN, with the screen beside the point it proves.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">
<style>%s</style></head><body>

<header><div class="wrap">
  <h1>DT Indexing \u2014 JEN and FI</h1>
  <p class="lede">What was built for the two roles in the DT indexing workflow, what the
  validation layer does on screen, and where the build departs from the Figma. Every
  screen below was captured from the working prototype, not drawn.</p>
</div></header>

<div class="block"><div class="wrap">
  <p class="kicker">Sources</p>
  <ul class="sources">
    <li><b>Figma:</b> EDGE_ELECTRA_Mobile-App, the DT indexing frames \u2014 task list, task
      detail, Add DT Details, and the filter and sort sheets.</li>
    <li><b>Live app:</b> the JVVNL mobile DT indexing flow, for the screens that already ship.</li>
    <li><b>Validation rules:</b> the field validation document \u2014 39 rules across DI, AV
      and CI. Thirteen are carried here.</li>
    <li><b>Prototype:</b> <a href="%s">the working build</a>, one self-contained file.</li>
    <li><b>Screens:</b> 47 states captured at 360 \u00d7 800, refreshed by script after any
      change to the build.</li>
  </ul>
</div></div>

<div class="block"><div class="wrap">
  <p class="kicker">What the tags mean</p>
  <div class="legend">%s</div>
</div></div>

<nav><div class="wrap">%s</div></nav>

%s

<footer><div class="wrap">
  Built from <code>design/electra-dt-indexing.html</code>. Frames by
  <code>electra-dt-indexing-screens.capture.py</code>, page by
  <code>electra-dt-indexing-handover.build.py</code> \u2014 re-run both after a change and
  nothing here goes stale. \u00b7 <a href="%s">Open the prototype</a>
</div></footer>

<div id="lb"><img alt=""></div>
<script>
var lb = document.getElementById('lb'), lbi = lb.querySelector('img');
document.addEventListener('click', function(e){
  if(e.target.tagName === 'IMG' && e.target.closest('.shot, .g')){
    lbi.src = e.target.src; lb.classList.add('on');
  } else if(lb.classList.contains('on')) {
    lb.classList.remove('on'); lbi.removeAttribute('src');
  }
});
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape'){ lb.classList.remove('on'); lbi.removeAttribute('src'); }
});
document.querySelectorAll('.filt button').forEach(function(b){
  b.addEventListener('click', function(){
    var want = b.dataset.f;
    document.querySelectorAll('.filt button').forEach(function(x){ x.classList.toggle('on', x === b); });
    document.querySelectorAll('.g').forEach(function(g){
      var r = g.dataset.role;
      g.style.display = (want === 'all' || r === want || r === 'both') ? '' : 'none';
    });
  });
});
</script>
</body></html>""" % (CSS, PROTO, legend, nav, secs, PROTO)

    open(os.path.join(OUT, 'index.html'), 'w').write(page)
    total = len(os.listdir(os.path.join(OUT, 'screens')))
    print('wrote %s (%d KB), %d frames inline, %d in all'
          % (os.path.join(OUT, 'index.html'), len(page) // 1024, len(used), total))

if __name__ == '__main__':
    build()
