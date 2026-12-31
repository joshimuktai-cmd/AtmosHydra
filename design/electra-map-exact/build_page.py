import base64, json, os, shutil

SCR = os.getcwd()
B = os.path.join(SCR, "build")
layers = json.load(open(os.path.join(B, "layers.json")))
fixture = json.load(open(os.path.join(B, "fixture.json")))
carto = json.load(open(os.path.join(B, "carto-voyager.json")))

for l in layers:                       # geojson sources must not carry source-layer
    l.pop("source-layer", None)

# ev_charger and pole_double are full asset families in the sprite sheet - default,
# error, warning, selected, error_selected, link and tracker - but the live style has
# no layers for either, so they can never draw. Clone a sibling family's three layers
# so the map shows the whole catalogue; everything else about them is the live paint.
EXTRA = [("pole_double", "pole_double", "Double Pole", "pole"),
         ("ev_charger",  "ev_charger",  "EV Charger",  "distribution_box")]

def clone_family(layers, new_type, cell, label, template):
    import copy
    added = []
    for kind in ("points", "icons", "labels"):
        src_id = "assets-%s-%s-dense" % (kind, template)
        src = next((l for l in layers if l["id"] == src_id), None)
        assert src is not None, src_id
        l = copy.deepcopy(src)
        l["id"] = "assets-%s-%s-dense" % (kind, new_type)
        l["filter"] = ["==", ["get", "type"], new_type]
        lay = l.get("layout") or {}
        if "icon-image" in lay:
            lay["icon-image"] = cell
        tf = lay.get("text-field")
        if isinstance(tf, list) and tf[0] == "let":
            m = tf[2]                      # the type -> label match
            m[2:2] = [new_type, label]
        added.append((layers.index(src) + 1, l))
    for off, (idx, l) in enumerate(added):
        layers.insert(idx + off, l)
    return [l["id"] for _, l in added]

EXTRA_IDS = []
for t, cell, label, tpl in EXTRA:
    EXTRA_IDS += clone_family(layers, t, cell, label, tpl)

CARTO_SPRITE, CARTO_GLYPHS = carto["sprite"], carto["glyphs"]
sources = dict(carto["sources"])
for k, v in fixture.items():
    sources[k] = {"type": "geojson", "data": v}

carto_layers = []                      # CARTO's icons live in a second, named sprite
for l in carto["layers"]:
    l = json.loads(json.dumps(l))
    lay = l.get("layout") or {}
    if isinstance(lay.get("icon-image"), str) and lay["icon-image"]:
        lay["icon-image"] = "carto:" + lay["icon-image"]
    carto_layers.append(l)

# CARTO's style brings its own background layer, which does the job the app's #f8f9fa does
base = carto_layers + [{"id": "basemap-separator", "type": "background",
                        "paint": {"background-color": "#00000000"}}]

xs, ys = [], []
for fcol in fixture.values():
    for f in fcol["features"]:
        g = f["geometry"]
        cs = [g["coordinates"]] if g["type"] == "Point" else (
             g["coordinates"] if g["type"] == "LineString" else g["coordinates"][0])
        for c in cs:
            xs.append(c[0]); ys.append(c[1])
# A label sits to the right of its icon, so the easternmost assets need room the
# bounds box does not know about. Widen the box eastward and the view centres
# further east, pushing the network left and leaving that room.
MLON, MLAT = 99294.0, 110803.0
PAD_E, PAD_W, PAD_NS = 75, 15, 18          # metres
CENTRE = [round((min(xs) + max(xs)) / 2, 6), round((min(ys) + max(ys)) / 2, 6)]
BOUNDS = [[round(min(xs) - PAD_W / MLON, 6), round(min(ys) - PAD_NS / MLAT, 6)],
          [round(max(xs) + PAD_E / MLON, 6), round(max(ys) + PAD_NS / MLAT, 6)]]

GLYPHS = {}                            # .pbf is not a type the artifact host serves
for f in sorted(os.listdir(os.path.join(B, "fonts"))):
    raw = open(os.path.join(B, "fonts", f), "rb").read()
    GLYPHS[f[:-4]] = "data:application/octet-stream;base64," + base64.b64encode(raw).decode()

style = {"version": 8, "name": "Electra",
         "sprite": [{"id": "default", "url": "sprites/electra"},
                    {"id": "carto", "url": CARTO_SPRITE}],
         "glyphs": CARTO_GLYPHS,
         "sources": sources, "layers": base + layers}

HOVER_SOURCES = ["martin-feeder-segments-hv", "martin-feeder-segments-lv", "martin-service-cables-lv",
                 "martin-assets-hv", "martin-assets-lv", "martin-assets-lv-dense",
                 "martin-assets-lv-dt-cluster"]
hover_layers = [l["id"] for l in layers
                if l.get("source") in HOVER_SOURCES and l["type"] in ("circle", "line")]

HTML = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>EDGE Electra — network map</title>
<link href="vendor/maplibre-gl.css" rel="stylesheet">
<style>
  /* #app must sit in normal flow and declare a height: a host that sizes this
     frame from body.scrollHeight measures 0 when every element is absolute, and
     the page then shows as a blank panel - no map, no text, no error. */
  html, body { margin:0; padding:0; background:#f8f9fa; }
  #app { position:relative; display:block; width:100%; height:100vh; min-height:640px; }
  #map { position:absolute; inset:0; }
  .maplibregl-ctrl-attrib { font:11px Figtree, system-ui, sans-serif; }
  .maplibregl-ctrl-scale { font:11px Figtree, system-ui, sans-serif; color:#475467; border-color:#98A2B3; }
  #boot { position:absolute; inset:0; z-index:5; display:grid; place-items:center; background:#f8f9fa;
          font:13px/1.6 Figtree, system-ui, sans-serif; color:#475467; }
  #boot .w { max-width:560px; padding:24px; }
  #boot b { display:block; font-weight:600; font-size:15px; color:#101828; margin-bottom:6px; }
  #boot code { display:block; margin-top:12px; padding:10px 12px; background:#fff; border:1px solid #EAECF0;
               border-radius:4px; font:11px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
               color:#B42318; white-space:pre-wrap; text-align:left; }
</style>
</head>
<body>
<div id="app">
  <div id="map"></div>
  <div id="boot"><div class="w">Loading the network…</div></div>
</div>
<script src="vendor/maplibre-gl-csp.js"></script>
<script>
const CENTRE = __CENTRE__;
const BOUNDS = __BOUNDS__;
const GLYPHS = __GLYPHS__;
const HOVER_LAYERS = __HOVER__;
const BADGES = ['switch-indicator','switch-indicator-error','switch-indicator-warning','switch-indicator-indigo'];
const STYLE = __STYLE__;

/* a blank frame tells you nothing, so say what went wrong instead */
function fail(what, detail) {
  let el = document.getElementById('boot');
  if (!el) {
    el = document.createElement('div'); el.id = 'boot';
    (document.getElementById('app') || document.body).appendChild(el);
  }
  el.textContent = '';
  const w = document.createElement('div'); w.className = 'w';
  const b = document.createElement('b'); b.textContent = what; w.appendChild(b);
  w.appendChild(document.createTextNode('The map could not start in this frame.'));
  const c = document.createElement('code');
  const box = document.getElementById('map');
  c.textContent = (detail || 'No message.') +
    '\n\ncontainer ' + (box ? box.clientWidth + ' x ' + box.clientHeight : 'missing') +
    ' | flow height ' + document.body.scrollHeight +
    ' | dpr ' + window.devicePixelRatio +
    ' | webgl ' + (function () {
      try { return !!document.createElement('canvas').getContext('webgl2') ? 'webgl2'
                 : (!!document.createElement('canvas').getContext('webgl') ? 'webgl1' : 'none'); }
      catch (e) { return 'threw'; }
    })();
  w.appendChild(c);
  el.appendChild(w);
  el.style.display = 'grid';
}
window.addEventListener('error', e =>
  fail('Script error', (e.message || '') + (e.filename ? '\n' + e.filename + ':' + e.lineno : '')));
window.addEventListener('unhandledrejection', e =>
  fail('Unhandled rejection', String((e.reason && e.reason.message) || e.reason)));

function start() {
  /* the CSP build keeps its worker in a file, not a blob: URL */
  maplibregl.setWorkerUrl('vendor/maplibre-gl-csp-worker.js');

  const map = new maplibregl.Map({
    container: 'map',
    style: STYLE,
    center: CENTRE,
    zoom: 17.5,
    bearing: 0,
    pitch: 0,
    minZoom: 2,
    maxZoom: 25.9,
    attributionControl: false,
    transformRequest: (url, type) => {
      if (url.indexOf('sprites/electra') > -1 && url.indexOf('@2x') === -1) {
        return { url: url.replace('sprites/electra', 'sprites/electra@2x') };
      }
      if (type === 'Glyphs' && url.indexOf('Figtree') > -1) {
        const m = decodeURIComponent(url).match(/fonts\/([^/]+)\/(\d+-\d+)\.pbf/);
        if (m) {
          const key = m[1].toLowerCase().replace(/ /g, '-') + '-' + m[2];
          if (GLYPHS[key]) return { url: GLYPHS[key] };
        }
      }
      return { url };
    }
  });
  window.map = map;

  map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 90, unit: 'metric' }), 'bottom-left');

  /* tile errors must not blank the map; keep them for the watchdog */
  const errs = [];
  map.on('error', e => {
    const m = (e && e.error && e.error.message) || String(e);
    if (errs.length < 6 && errs.indexOf(m) === -1) errs.push(m);
  });
  const watchdog = setTimeout(() => {
    if (!map.loaded()) fail('The style did not finish loading',
      errs.join('\n') || 'Nothing was reported. A worker or a network request is probably blocked.');
  }, 25000);

  /* the switch indicators are runtime images in the app, not sprite-sheet cells */
  const pending = new Set();
  map.on('styleimagemissing', async (e) => {
    const id = e.id;
    if (!BADGES.includes(id) || pending.has(id) || map.hasImage(id)) return;
    pending.add(id);
    try {
      const img = await map.loadImage('img/' + id + '.png');
      if (!map.hasImage(id)) map.addImage(id, img.data, { pixelRatio: 2 });
    } catch (err) { /* the badge is missing, the map is not */ }
  });

  /* hover is feature-state, exactly as the layer paint expects */
  let hovered = null;
  function clearHover() {
    if (hovered) map.setFeatureState(hovered, { hover: false });
    hovered = null;
  }
  map.on('load', () => {
    clearTimeout(watchdog);
    const boot = document.getElementById('boot');
    if (boot) boot.remove();
    /* frame the whole area, but never past z17.5 - the zoom the app works at */
    map.fitBounds(BOUNDS, { padding: 56, maxZoom: 17.5, duration: 0 });
    /* never sit below 17.5: pole, feeder pillar and distribution box start there,
       so a frame too narrow to hold the area should clip it, not hide them */
    if (map.getZoom() < 17.5) map.setZoom(17.5);
    const present = HOVER_LAYERS.filter(id => map.getLayer(id));
    map.on('mousemove', present, (e) => {
      if (!e.features || !e.features.length) return;
      const f = e.features[0];
      const next = { source: f.source, id: f.id };
      if (hovered && hovered.source === next.source && hovered.id === next.id) return;
      clearHover();
      hovered = next;
      map.setFeatureState(hovered, { hover: true });
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', present, () => { clearHover(); map.getCanvas().style.cursor = ''; });
  });
}

if (typeof maplibregl === 'undefined') {
  fail('maplibre-gl did not load', 'vendor/maplibre-gl-csp.js did not run. A script policy is blocking it.');
} else {
  try { start(); } catch (err) { fail('Start threw', String((err && err.stack) || err)); }
}
</script>
</body>
</html>
"""

out = (HTML
       .replace("__CENTRE__", json.dumps(CENTRE))
       .replace("__BOUNDS__", json.dumps(BOUNDS))
       .replace("__GLYPHS__", json.dumps(GLYPHS))
       .replace("__HOVER__", json.dumps(hover_layers))
       .replace("__STYLE__", json.dumps(style, separators=(",", ":")))
       .replace("\\u2014", "—").replace("\\u2026", "…"))
open(os.path.join(B, "index.html"), "w").write(out)

ids = [l["id"] for l in style["layers"]]
dupes = {i for i in ids if ids.count(i) > 1}
assert not dupes, "duplicate layer ids: %s" % dupes
assert "</script>" not in out[out.index("const STYLE"):out.index("function fail")], "style JSON breaks the script tag"

dist = os.path.join(B, "dist")
shutil.rmtree(dist, ignore_errors=True)
for d in ("sprites", "img", "vendor"):
    os.makedirs(os.path.join(dist, d))
shutil.copy(os.path.join(B, "index.html"), os.path.join(dist, "index.html"))
shutil.copy(os.path.join(SCR, "sprite-dl", "electra@2x.png"), os.path.join(dist, "sprites", "electra@2x.png"))
shutil.copy(os.path.join(SCR, "sprite-dl", "electra@2x.json"), os.path.join(dist, "sprites", "electra@2x.json"))
for f in os.listdir(os.path.join(B, "img")):
    shutil.copy(os.path.join(B, "img", f), os.path.join(dist, "img", f))
for f in ("maplibre-gl.css", "maplibre-gl-csp.js", "maplibre-gl-csp-worker.js"):
    shutil.copy(os.path.join(SCR, "vendor-dl", f), os.path.join(dist, "vendor", f))

print("layers:", len(style["layers"]), "| hover:", len(hover_layers), "| cloned:", EXTRA_IDS)
for root, _, files in os.walk(dist):
    for f in sorted(files):
        p = os.path.join(root, f)
        print("  %-34s %8d" % (os.path.relpath(p, dist), os.path.getsize(p)))
