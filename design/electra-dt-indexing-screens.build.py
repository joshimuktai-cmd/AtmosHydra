#!/usr/bin/env python3
"""
Builds the DT Indexing screen catalogue — every screen, every state, as device
frames, for handover in place of Figma screens.

The frames are captured by the companion capture script, which drives the
prototype through each state and takes a 360 x 800 shot of it. This script only
lays them out. Re-run after re-capturing:

    python3 design/electra-dt-indexing-screens.build.py
"""
import html, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, 'electra-dt-indexing-screens')
OUT  = os.path.join(ROOT, 'index.html')
SHOT = os.path.join(ROOT, 'screens')

PROTO = 'https://claude.ai/artifact/HbGasAMkeUxpkJvGCqrpRb'
DOC   = 'https://claude.ai/artifact/EYQE6R7wEAwB3P9ecVsTDh'

e = lambda s: html.escape(str(s), quote=False)

SECTIONS = [
 ('entry', 'Entry', 'Shared',
  'Where both roles come in. One screen, the same for either.',
  ['01-hub']),

 ('fi-queue', 'FI · the queue', 'FI',
  'What the field inspector sees before picking up any work. Four tabs, two sheets, '
  'and the map as an alternative to the list.',
  ['10-fi-open', '11-fi-pending', '12-fi-rework', '13-fi-completed', '14-fi-empty-chips',
   '15-fi-filter', '16-fi-filter-end', '17-fi-sort', '18-fi-map']),

 ('fi-job', 'FI · finding and adding a DT', 'FI',
  'The core job. Search for the DT by a consumer sitting on it and link it, or add a new '
  'one — which is where the indexing rules meet the user, field by field as they type.',
  ['20-fi-search', '21-fi-searchby', '22-fi-search-hits', '23-fi-search-hits-b',
   '24-fi-add-empty', '25-fi-add-partial', '26-fi-add-checks', '27-fi-add-kva',
   '28-fi-add-valid', '29-fi-add-three']),

 ('fi-detail', 'FI · the task', 'FI',
  'One task through its states. The action at the foot changes with the status, and the '
  'checks decide whether it works.',
  ['30-fi-task-open', '31-fi-task-rework', '32-fi-task-rework-clear', '33-fi-task-review',
   '34-fi-task-pending', '35-fi-task-done']),

 ('jen-queue', 'JEN · the queue', 'JEN',
  'The approver\'s side of the same screens. Three tabs instead of four, an Assignee row '
  'on every card, and a fifth filter group.',
  ['40-jen-pending', '41-jen-rework', '42-jen-closed', '43-jen-filter', '44-jen-sort',
   '45-jen-map', '46-jen-search', '47-jen-search-hits']),

 ('jen-decision', 'JEN · the decision', 'JEN',
  'Every validation state an approver can meet, and what each one does to the buttons. '
  'These are the screens the whole validation layer exists for.',
  ['50-jen-block', '51-jen-review', '52-jen-track', '53-jen-mixed', '54-jen-clear',
   '55-jen-two-blocks', '56-jen-reject', '57-jen-approved', '58-jen-rejected']),

 ('shared', 'Shared screens', 'Shared',
  'Reached from the task detail in either role.',
  ['60-consumers', '61-history', '62-levels', '63-levels-b']),
]

META = {s['slug']: s for s in json.load(open(os.path.join(SHOT, 'index.json')))}
ROLE_CLS = {'FI': 'fi', 'JEN': 'jen', 'Shared': 'both'}

def card(slug, n):
    m = META[slug]
    more = os.path.exists(os.path.join(SHOT, slug + '-more.png'))
    frames = ('<div class="frames two">'
              '<figure><img src="screens/%s.png" alt="%s" loading="lazy" data-full="screens/%s.png">'
              '<figcaption>Top of the screen</figcaption></figure>'
              '<figure><img src="screens/%s-more.png" alt="%s, scrolled" loading="lazy" '
              'data-full="screens/%s-more.png"><figcaption>Scrolled to the foot</figcaption></figure>'
              '</div>' % (slug, e(m['title']), slug, slug, e(m['title']), slug)) if more else (
              '<div class="frames"><figure>'
              '<img src="screens/%s.png" alt="%s" loading="lazy" data-full="screens/%s.png">'
              '</figure></div>' % (slug, e(m['title']), slug))
    return ('<article class="card%s" data-role="%s">'
            '<header><span class="num">%02d</span><h3>%s</h3>'
            '<span class="role %s">%s</span></header>'
            '%s<p>%s</p></article>'
            % (' wide' if more else '', ROLE_CLS[m['role']], n, e(m['title']),
               ROLE_CLS[m['role']], e(m['role']), frames, e(m['note'])))

n = 0
body = []
for sid, title, role, lede, slugs in SECTIONS:
    cards = []
    for s in slugs:
        if s in META:
            n += 1
            cards.append(card(s, n))
    body.append('<section id="%s"><div class="sec-h"><h2>%s</h2><p>%s</p></div>'
                '<div class="grid">%s</div></section>' % (sid, e(title), e(lede), ''.join(cards)))

total  = len(META)
withtwo = sum(1 for s in META if os.path.exists(os.path.join(SHOT, s + '-more.png')))

CSS = r"""
*{margin:0;padding:0;box-sizing:border-box}
:root{--g50:#F9FAFB;--g100:#F2F4F7;--g200:#EAECF0;--g300:#D0D5DD;--g400:#98A2B3;
  --g500:#667085;--g600:#475467;--g700:#344054;--g900:#101828;
  --ind50:#EEF4FF;--ind200:#C7D7FE;--ind700:#3538CD;
  --warn50:#FFFAEB;--warn200:#FEDF89;--warn700:#B54708}
html{scroll-behavior:smooth;scroll-padding-top:72px}
body{font-family:'Figtree',system-ui,sans-serif;background:var(--g50);color:var(--g900);
  line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:var(--ind700)}

.top{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.93);
  backdrop-filter:blur(8px);border-bottom:1px solid var(--g200)}
.top-in{max-width:1480px;margin:0 auto;padding:11px 28px;display:flex;align-items:center;gap:14px}
.top h1{font-size:15px;font-weight:700;letter-spacing:-.01em;flex:none}
.top h1 span{color:var(--g400);font-weight:500}
.top nav{display:flex;gap:2px;flex-wrap:wrap;margin-left:12px}
.top nav a{font-size:13px;font-weight:500;color:var(--g600);text-decoration:none;
  padding:5px 9px;border-radius:4px}
.top nav a:hover{background:var(--g100);color:var(--g900)}
.filters{margin-left:auto;display:flex;gap:4px;flex:none}
.filters button{font:inherit;font-size:13px;font-weight:600;color:var(--g600);background:#fff;
  border:1px solid var(--g300);border-radius:4px;padding:5px 12px;cursor:pointer}
.filters button.on{background:var(--g900);border-color:var(--g900);color:#fff}

.wrap{max-width:1480px;margin:0 auto;padding:0 28px 100px}
.hero{padding:52px 0 36px;border-bottom:1px solid var(--g200)}
.hero h2{font-size:33px;line-height:1.15;font-weight:700;letter-spacing:-.02em;max-width:26ch}
.hero p{font-size:16px;color:var(--g600);max-width:70ch;margin-top:14px}
.stats{display:flex;gap:28px;margin-top:26px;flex-wrap:wrap}
.stat b{display:block;font-size:26px;font-weight:700;letter-spacing:-.01em}
.stat span{font-size:12.5px;color:var(--g500)}
.links{display:flex;gap:10px;margin-top:26px;flex-wrap:wrap}
.links a{display:inline-flex;align-items:center;font-size:13px;font-weight:600;text-decoration:none;
  padding:8px 13px;border-radius:4px;border:1px solid var(--g300);background:#fff;color:var(--g700)}
.links a.pri{background:var(--g900);border-color:var(--g900);color:#fff}
.links a:hover{border-color:var(--g400)}

section{padding:44px 0;border-bottom:1px solid var(--g200)}
.sec-h h2{font-size:23px;font-weight:700;letter-spacing:-.015em}
.sec-h p{font-size:14.5px;color:var(--g600);max-width:72ch;margin-top:7px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(248px,1fr));
  gap:26px;margin-top:26px;align-items:start}
.card{background:#fff;border:1px solid var(--g200);border-radius:7px;padding:14px;
  display:flex;flex-direction:column}
.card.wide{grid-column:span 2}
@media (max-width:620px){.card.wide{grid-column:span 1}}
.card header{display:flex;align-items:center;gap:8px;margin-bottom:11px}
.num{font-family:ui-monospace,Menlo,monospace;font-size:11px;font-weight:700;color:var(--g400);flex:none}
.card h3{font-size:14.5px;font-weight:700;line-height:1.3;flex:1;min-width:0}
.role{font-size:10.5px;font-weight:700;letter-spacing:.04em;padding:2px 7px;border-radius:3px;flex:none}
.role.fi{background:var(--ind50);color:var(--ind700)}
.role.jen{background:var(--warn50);color:var(--warn700)}
.role.both{background:var(--g100);color:var(--g600)}
.frames{display:grid;grid-template-columns:1fr;gap:12px}
.frames.two{grid-template-columns:1fr 1fr}
.frames figure{min-width:0}
.frames img{width:100%;display:block;border:1px solid var(--g200);border-radius:5px;
  background:#fff;cursor:zoom-in}
.frames img:hover{border-color:var(--g400)}
.frames figcaption{font-size:11px;color:var(--g400);margin-top:5px;text-align:center}
.card p{font-size:13px;color:var(--g600);margin-top:12px}
.card.hide{display:none}
section.hide{display:none}

.lb{position:fixed;inset:0;z-index:90;background:rgba(16,24,40,.88);display:none;
  align-items:center;justify-content:center;padding:28px;cursor:zoom-out}
.lb.on{display:flex}
.lb img{max-width:100%;max-height:100%;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
footer{padding:36px 0;font-size:13px;color:var(--g500)}
"""

JS = r"""
document.addEventListener('click', e => {
  const img = e.target.closest('.frames img');
  if(img){
    const lb = document.getElementById('lb');
    lb.querySelector('img').src = img.dataset.full;
    lb.classList.add('on');
    return;
  }
  if(e.target.closest('#lb')){ document.getElementById('lb').classList.remove('on'); return; }
  const b = e.target.closest('.filters button');
  if(b){
    document.querySelectorAll('.filters button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    const want = b.dataset.role;
    document.querySelectorAll('.card').forEach(c => {
      const r = c.dataset.role;
      c.classList.toggle('hide', want !== 'all' && r !== want && r !== 'both');
    });
    document.querySelectorAll('section').forEach(s => {
      const any = [...s.querySelectorAll('.card')].some(c => !c.classList.contains('hide'));
      s.classList.toggle('hide', !any);
    });
  }
});
addEventListener('keydown', e => {
  if(e.key === 'Escape') document.getElementById('lb').classList.remove('on');
});
"""

NAV = [(s[0], s[1].replace(' · ', ' · ')) for s in SECTIONS]

doc = ('<!DOCTYPE html>\n<html lang="en">\n<head>\n'
 '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'
 '<title>DT Indexing — Every screen</title>\n'
 '<meta name="claude:search" content="A screen catalogue for the EDGE Electra DT Indexing mobile '
 'flow, built for developer handover in place of Figma screens. It shows every screen and every '
 'state for both roles, the field inspector and the junior engineer: queues and their tabs, filter '
 'and sort sheets, the map, DT search, the Add DT form as its checks fire, and each task detail '
 'state. Each frame is a 360x800 phone screen, with a second frame for screens that scroll.">\n'
 '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
 '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
 '<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap" '
 'rel="stylesheet">\n<style>' + CSS + '</style>\n</head>\n<body>\n'
 '<header class="top"><div class="top-in"><h1>EDGE Electra <span>· DT Indexing</span></h1>'
 '<nav>' + ''.join('<a href="#%s">%s</a>' % (i, e(t)) for i, t in NAV) + '</nav>'
 '<div class="filters"><button class="on" data-role="all">All</button>'
 '<button data-role="fi">FI</button><button data-role="jen">JEN</button></div>'
 '</div></header>\n<div class="wrap">\n'
 '<div class="hero"><h2>Every screen of DT Indexing, and every state it can be in.</h2>'
 '<p>Both roles, end to end — the field inspector who indexes a DT on the ground and the junior '
 'engineer who approves that work. Captured from the working prototype at 360 × 800, so these are '
 'the real screens rather than drawings of them. Screens that run past the fold carry a second '
 'frame. Click any frame to see it full size.</p>'
 '<div class="stats">'
 '<div class="stat"><b>%d</b><span>screens and states</span></div>'
 '<div class="stat"><b>%d</b><span>frames in all</span></div>'
 '<div class="stat"><b>2</b><span>roles</span></div>'
 '<div class="stat"><b>360 × 800</b><span>device frame</span></div></div>'
 '<div class="links"><a class="pri" href="%s" target="_blank" rel="noopener">Open the prototype</a>'
 '<a href="%s" target="_blank" rel="noopener">Handover doc</a></div></div>\n'
 % (total, total + withtwo, PROTO, DOC)
 + '\n'.join(body) +
 '\n<footer>Captured from the DT Indexing prototype. Re-running the capture script after a change '
 'to the build refreshes every frame here.</footer>\n</div>\n'
 '<div class="lb" id="lb"><img alt="Full size screen"></div>\n'
 '<script>' + JS + '</script>\n</body>\n</html>\n')

open(OUT, 'w').write(doc)
print('wrote %s (%d KB)' % (OUT, len(doc) // 1024))
print('%d screens, %d frames' % (total, total + withtwo))
