#!/usr/bin/env python3
"""Drive the DT Indexing prototype through every screen and state, one PNG each.

Self-contained: it builds its own capture harness from the prototype, serves it,
shoots every state, and stops the server. Run it after any change to the build
and every frame in the catalogue is refreshed:

    python3 design/electra-dt-indexing-screens.capture.py

Each screen is captured as a true 360 x 800 device frame. A second frame is taken
scrolled to the bottom; if it comes back identical the screen did not scroll and
the extra frame is dropped, so only screens that really run long get two.
"""
import base64, functools, hashlib, http.server, json, os, shutil, socket
import socketserver, subprocess, sys, threading

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
HERE   = os.path.dirname(os.path.abspath(__file__))
BUILD  = os.path.join(HERE, 'electra-dt-indexing.html')
OUT    = os.path.join(HERE, 'electra-dt-indexing-screens', 'screens')
BASE   = None   # set once the harness is being served
FOLD   = 8      # px of overflow below which a screen counts as not scrolling

FI, JEN = 'fi', 'jen'
B = ['V1', 'V4']            # two blocks
R = ['V5', 'V7']            # two reviews
T = ['V9']                  # one track
MIX = ['V1', 'V5', 'V9']    # one of each

def S(**kw): return kw

# --------------------------------------------------------------- the harness

CAP_CSS = """<style id="capcss">
  /* Headless Chrome will not open a window under 500px wide, which trips the
     build's own max-width:560px phone rule and stretches the app over the whole
     viewport. Pin the device frame back; the surround is cropped off after. */
  body{padding:0 !important;background:#fff !important;
       display:flex !important;align-items:center !important;justify-content:center !important;
       height:800px !important;overflow:hidden !important}
  .app{width:360px !important;height:800px !important;
       min-height:800px !important;max-height:800px !important}
  .statusbar{display:flex !important}
  .roles{display:none !important}
</style>
<script>
(function(){
  function apply(cfg){
    if(cfg.role)  state.role = cfg.role;
    if(cfg.tab)   state.tab  = cfg.tab;
    if(cfg.chips) state.chips = cfg.chips;
    if(cfg.form)  state.form = Object.assign({}, state.form, cfg.form);
    if(cfg.flags) Object.keys(cfg.flags).forEach(function(id){
                    var t = byId(id); if(t) t.flags = cfg.flags[id]; });
    if(cfg.searchBy !== undefined) state.searchBy = cfg.searchBy;
    if(cfg.query    !== undefined) state.query    = cfg.query;
    if(cfg.searched !== undefined) state.searched = cfg.searched;
    state.view  = cfg.view  || null;
    state.param = cfg.param || null;
    state.sheet = null;
    render();
    if(cfg.sheet){ state.sheet = cfg.sheet; renderSheet(); }
  }

  /* How far this screen can actually scroll. Comparing two screenshots cannot
     answer that: each headless run antialiases a shade differently, so two
     frames of a screen that never moved still differ byte for byte. */
  function overflow(){
    var most = 0;
    ['#scroll', '.sheet-b'].forEach(function(sel){
      var el = document.querySelector(sel);
      if(el) most = Math.max(most, el.scrollHeight - el.clientHeight);
    });
    return most;
  }

  function toBottom(){
    var sb = document.querySelector('.sheet-b'); if(sb) sb.scrollTop = 99999;
    var sc = document.getElementById('scroll');  if(sc) sc.scrollTop = 99999;
  }

  var p = new URLSearchParams(location.search);

  /* one launch measures every screen, so the shoot knows what really scrolls */
  var probe = p.get('probe');
  if(probe){
    var jobs = JSON.parse(decodeURIComponent(atob(probe))), seen = {};
    jobs.forEach(function(j){ apply(j[1]); seen[j[0]] = overflow(); });
    var out = document.createElement('pre');
    out.id = 'probeout';
    out.textContent = JSON.stringify(seen);
    document.body.appendChild(out);
    return;
  }

  var raw = p.get('s');
  if(!raw) return;
  var cfg = JSON.parse(decodeURIComponent(atob(raw)));
  apply(cfg);
  if(cfg.bottom) toBottom();
  document.documentElement.setAttribute('data-ready','1');
})();
</script>"""

def probe(screens):
    """One Chrome launch that reports how far each screen can really scroll."""
    jobs = [[slug, cfg] for slug, _, _, _, cfg in screens]
    q = base64.b64encode(json.dumps(jobs).encode()).decode()
    r = subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--window-size=500,800',
                        '--virtual-time-budget=8000', '--dump-dom',
                        '--user-data-dir=' + os.path.join(OUT, '.chrome'),
                        BASE + '?probe=' + q],
                       capture_output=True, text=True, timeout=180).stdout
    if 'probeout' not in r:
        sys.exit('the probe did not run; the harness may not have loaded')
    body = r.split('id="probeout">', 1)[1].split('</pre>', 1)[0]
    return json.loads(body.replace('&quot;', '"').replace('&amp;', '&'))

def build_harness(into):
    """The prototype plus a bootstrap that puts it into any state from the URL."""
    src = open(BUILD).read()
    if '</body>' not in src:
        sys.exit('the build has no </body> to inject into')
    open(os.path.join(into, 'cap.html'), 'w').write(src.replace('</body>', CAP_CSS + '</body>'))

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve(folder):
    """A local server for the harness, on whatever port is free."""
    handler = functools.partial(Quiet, directory=folder)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]



SCREENS = [
 # ---------------------------------------------------------------- entry
 ('01-hub', 'Assets hub', 'Shared',
  'The entry point for both roles. DT Indexing is the first task row.',
  S(role=FI)),

 # ------------------------------------------------------------- FI queue
 ('10-fi-open', 'Task list · Open', 'FI',
  'The FI\'s working queue. No Assignee row, because every task in it is already theirs.',
  S(role=FI, view='tasks', tab='open', flags={'t1': ['V1'], 't2': R, 't3': T, 't4': MIX})),
 ('11-fi-pending', 'Task list · Pending Approval', 'FI',
  'Submitted and waiting on the JEN. Nothing here is editable.',
  S(role=FI, view='tasks', tab='pend')),
 ('12-fi-rework', 'Task list · Rework', 'FI',
  'Sent back by the approver. This is the only tab that generates new work.',
  S(role=FI, view='tasks', tab='rwk')),
 ('13-fi-completed', 'Task list · Completed', 'FI',
  'Closed and done. Read-only.',
  S(role=FI, view='tasks', tab='done')),
 ('14-fi-empty-chips', 'Task list · no filter chips', 'FI',
  'The same queue with the filter chips cleared — the chip bar disappears rather than sitting empty.',
  S(role=FI, view='tasks', tab='open', chips=[])),
 ('15-fi-filter', 'Filter sheet', 'FI',
  'Four groups: Feeder, Due In, Distance, Validation. The FI has no Lineman group — every task is theirs.',
  S(role=FI, view='tasks', tab='open', sheet='filter')),
 ('16-fi-filter-end', 'Filter sheet · scrolled', 'FI',
  'The Validation group at the foot of the sheet — the one group that is not in the Figma.',
  S(role=FI, view='tasks', tab='open', sheet='filter', bottom=1)),
 ('17-fi-sort', 'Sort sheet', 'FI',
  'Single select. Distance sorts are the FI default.',
  S(role=FI, view='tasks', tab='open', sheet='sort')),
 ('18-fi-map', 'Map view', 'FI',
  'Schematic, not satellite. The Task Details sheet is part of the view, not an overlay.',
  S(role=FI, view='map')),

 # --------------------------------------------------------------- FI job
 ('20-fi-search', 'DT search · before searching', 'FI',
  'Pick what to search by, type, then Search. Nothing is listed until you do.',
  S(role=FI, view='search', searched=False, query='', searchBy='')),
 ('21-fi-searchby', 'Search By sheet', 'FI',
  'The FI searches by Name, DT Code or Feeder Name.',
  S(role=FI, view='search', sheet='searchby')),
 ('22-fi-search-hits', 'DT search · results', 'FI',
  'Two candidate DTs, each expandable to the consumers sitting on it. The match is highlighted.',
  S(role=FI, view='search', searched=True, query='Jaggender', searchBy='Name')),
 ('23-fi-search-hits-b', 'DT search · results, scrolled', 'FI',
  'The foot of the results, where Add New DT sits for when none of them is right.',
  S(role=FI, view='search', searched=True, query='Jaggender', searchBy='Name', bottom=1)),
 ('24-fi-add-empty', 'Add DT Details · empty', 'FI',
  'The feeder is fixed and supplies the first seven digits. Save is held until the form is complete.',
  S(role=FI, view='adddt', form={'serial': '', 'phase': None, 'leg': None, 'kva': None})),
 ('25-fi-add-partial', 'Add DT Details · half-typed serial', 'FI',
  'A half-typed serial is "no code yet", not a format breach — a different check from a wrong one.',
  S(role=FI, view='adddt', form={'serial': '12', 'phase': None, 'leg': None, 'kva': None})),
 ('26-fi-add-checks', 'Add DT Details · three checks firing', 'FI',
  'A rejected serial, a single-phase DT with no leg, and an unusual rating. Two block, one only reviews.',
  S(role=FI, view='adddt', form={'serial': '000', 'phase': 1, 'leg': None, 'kva': 63})),
 ('27-fi-add-kva', 'Rating picker', 'FI',
  'Only the standard list for the chosen phase is offered. An unusual one is allowed but badged.',
  S(role=FI, view='adddt', form={'serial': '045', 'phase': 1, 'leg': 'R', 'kva': None}, sheet='kva')),
 ('28-fi-add-valid', 'Add DT Details · complete', 'FI',
  'Everything clear, Save live. This is the only path that creates a DT.',
  S(role=FI, view='adddt', form={'serial': '045', 'phase': 1, 'leg': 'R', 'kva': 25})),
 ('29-fi-add-three', 'Add DT Details · three phase', 'FI',
  'Three phase asks for no connected leg, and offers the longer rating list.',
  S(role=FI, view='adddt', form={'serial': '045', 'phase': 3, 'leg': None, 'kva': 100})),

 # ------------------------------------------------------------ FI detail
 ('30-fi-task-open', 'Task detail · Open', 'FI',
  'Not started. No DT code yet, and the only action is Start.',
  S(role=FI, view='task', param='t1', flags={'t1': []})),
 ('31-fi-task-rework', 'Task detail · Rework, two blocks', 'FI',
  'Sent back with two blocking checks. Submit is unavailable and the gate names both.',
  S(role=FI, view='task', param='t7', flags={'t7': B})),
 ('32-fi-task-rework-clear', 'Task detail · Rework, clear', 'FI',
  'The same task with the checks cleared. Submit is live and says what happens next.',
  S(role=FI, view='task', param='t7', flags={'t7': []})),
 ('33-fi-task-review', 'Task detail · Rework, review only', 'FI',
  'Reviews do not hold the task. It submits, and travels with the findings attached.',
  S(role=FI, view='task', param='t7', flags={'t7': R})),
 ('34-fi-task-pending', 'Task detail · Pending Approval', 'FI',
  'With the approver. The FI can look but has no action.',
  S(role=FI, view='task', param='t5')),
 ('35-fi-task-done', 'Task detail · Completed', 'FI',
  'Closed. The badge is kept here because no tab states it.',
  S(role=FI, view='task', param='t9')),

 # ------------------------------------------------------------ JEN queue
 ('40-jen-pending', 'Task list · Pending Approval', 'JEN',
  'The approver\'s queue. Every card carries an Assignee row the FI\'s does not.',
  S(role=JEN, view='tasks', tab='pend')),
 ('41-jen-rework', 'Task list · Rework', 'JEN',
  'What this approver has sent back, still open.',
  S(role=JEN, view='tasks', tab='rwk')),
 ('42-jen-closed', 'Task list · Closed', 'JEN',
  'The one queue that mixes two outcomes, so the status badge is kept on every card.',
  S(role=JEN, view='tasks', tab='closed')),
 ('43-jen-filter', 'Filter sheet', 'JEN',
  'The approver gets a fifth group, Lineman, to filter by who did the work.',
  S(role=JEN, view='tasks', tab='pend', sheet='filter')),
 ('44-jen-sort', 'Sort sheet', 'JEN',
  'Same control, approver\'s defaults.',
  S(role=JEN, view='tasks', tab='pend', sheet='sort')),
 ('45-jen-map', 'Map view', 'JEN',
  'The approver\'s map, with the Task Details sheet showing a submitted task.',
  S(role=JEN, view='map')),
 ('46-jen-search', 'Task search · before searching', 'JEN',
  'The approver searches by Task ID, DT Name or Feeder Name — not by consumer.',
  S(role=JEN, view='search', searched=False, query='', searchBy='')),
 ('47-jen-search-hits', 'Task search · results', 'JEN',
  'Matching tasks, each carrying its status badge because no tab states it here.',
  S(role=JEN, view='search', searched=True, query='1234567123', searchBy='Task ID')),

 # ----------------------------------------------------------- JEN detail
 ('50-jen-block', 'Task detail · Block', 'JEN',
  'Approve is disabled and the gate names the check. Reject stays live — it is the way out.',
  S(role=JEN, view='task', param='t6', flags={'t6': ['V1']})),
 ('51-jen-review', 'Task detail · Review', 'JEN',
  'Amber. Approve is live — this is precisely what the approver is weighing.',
  S(role=JEN, view='task', param='t6', flags={'t6': ['V5']})),
 ('52-jen-track', 'Task detail · Track', 'JEN',
  'Grey. Counted and reported, nothing stopped.',
  S(role=JEN, view='task', param='t6', flags={'t6': T})),
 ('53-jen-mixed', 'Task detail · all three levels', 'JEN',
  'One of each on a single record, sorted worst first. The reference screen for the whole layer.',
  S(role=JEN, view='task', param='t6', flags={'t6': MIX})),
 ('54-jen-clear', 'Task detail · nothing open', 'JEN',
  'The Validation section still renders. An absent section would read as "not checked".',
  S(role=JEN, view='task', param='t6', flags={'t6': []})),
 ('55-jen-two-blocks', 'Task detail · two blocks', 'JEN',
  'More than one blocking check. Both are named on the gate, not just the first.',
  S(role=JEN, view='task', param='t6', flags={'t6': B})),
 ('56-jen-reject', 'Reject sheet', 'JEN',
  'Sending a task back. The approver picks a reason rather than typing one.',
  S(role=JEN, view='task', param='t6', flags={'t6': ['V1']}, sheet='reject')),
 ('57-jen-approved', 'Task detail · Approved', 'JEN',
  'Closed as approved. No actions remain.',
  S(role=JEN, view='task', param='t9')),
 ('58-jen-rejected', 'Task detail · Rejected', 'JEN',
  'Closed as rejected — the other half of the Closed tab.',
  S(role=JEN, view='task', param='t10')),

 # --------------------------------------------------------------- shared
 ('60-consumers', 'Consumers', 'Shared',
  'The consumers sitting on a DT. Reached from the task detail, read-only in both roles.',
  S(role=FI, view='consumers', param='t5')),
 ('61-history', 'Task History', 'Shared',
  'Every hop, with the role that made it. How an approver sees a task has been round before.',
  S(role=JEN, view='history', param='t6')),
 ('62-levels', 'Validation levels', 'Shared',
  'Reachable from the summary pill on any task detail. What the four levels mean, in the product.',
  S(role=JEN, view='task', param='t6', flags={'t6': MIX}, sheet='rules')),
 ('63-levels-b', 'Validation levels · scrolled', 'Shared',
  'The foot of the sheet, which names the source document the rules come from.',
  S(role=JEN, view='task', param='t6', flags={'t6': MIX}, sheet='rules', bottom=1)),
]

def url(cfg):
    raw = base64.b64encode(json.dumps(cfg).encode()).decode()
    return '%s?s=%s' % (BASE, raw)

def shot(cfg, path):
    """One 360 x 800 device frame at 2x.

    Headless Chrome will not open a window under 500px wide, and --screenshot
    captures the whole page, so the app is pinned to 360 inside a 500px page and
    the surrounding white is cropped back off.
    """
    raw = path + '.raw.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars',
                    '--force-device-scale-factor=2', '--window-size=500,800',
                    '--virtual-time-budget=4000', '--screenshot=' + raw,
                    '--user-data-dir=' + os.path.join(OUT, '.chrome'), url(cfg)],
                   capture_output=True, timeout=90)
    if not (os.path.exists(raw) and os.path.getsize(raw)):
        return False
    subprocess.run(['sips', '-c', '1600', '720', raw, '--out', path],
                   capture_output=True, timeout=60)
    os.remove(raw)
    return os.path.exists(path) and os.path.getsize(path) > 0

def main():
    global BASE
    only = sys.argv[1:]          # optional: capture just these slugs
    if os.path.isdir(OUT) and not only: shutil.rmtree(OUT)
    os.makedirs(OUT, exist_ok=True)
    work = os.path.join(OUT, '.harness')
    os.makedirs(work, exist_ok=True)
    build_harness(work)
    httpd, port = serve(work)
    BASE = 'http://127.0.0.1:%d/cap.html' % port
    todo = [x for x in SCREENS if not only or x[0] in only]
    runs = probe(todo)
    print('probed %d screens, %d of them scroll\n' % (len(runs), sum(1 for v in runs.values() if v > FOLD)))
    made, failed, scrolled = [], [], 0
    for slug, title, role, note, cfg in todo:
        p = os.path.join(OUT, slug + '.png')
        if not shot(cfg, p):
            failed.append(slug); continue
        # a second frame only where the screen genuinely runs past the fold
        if not cfg.get('bottom') and runs.get(slug, 0) > FOLD:
            p2 = os.path.join(OUT, slug + '-more.png')
            c2 = dict(cfg); c2['bottom'] = 1
            if shot(c2, p2): scrolled += 1
        else:
            stale = os.path.join(OUT, slug + '-more.png')
            if os.path.exists(stale): os.remove(stale)
        made.append(slug)
        print('  %-22s %s%s' % (slug, title, '  +more' if runs.get(slug, 0) > FOLD else ''))
    httpd.shutdown()
    shutil.rmtree(os.path.join(OUT, '.chrome'), ignore_errors=True)
    shutil.rmtree(work, ignore_errors=True)
    if not only:
        json.dump([{'slug': s, 'title': t, 'role': r, 'note': n} for s, t, r, n, _ in SCREENS
                   if s in made], open(os.path.join(OUT, 'index.json'), 'w'), indent=1)
    print('\n%d screens, %d with a second frame, %d failed %s'
          % (len(made), scrolled, len(failed), failed or ''))

if __name__ == '__main__':
    main()
