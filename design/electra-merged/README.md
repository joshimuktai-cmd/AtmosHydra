# Electra — Map, Network and Report (merged)

https://claude.ai/artifact/JTFcvarQ3ZAe8r3FA2hizP — built 20 Nov 2026.

One shell, four views, one asset inventory.

## Files
- `index.html` — the SLD module's Tailwind config and styles, plus `report.css`
  scoped under `#view-report-root`. Loads map.js and report.js BEFORE app.js so both
  register before the first render.
- `app.js` — the SLD module (131K), patched. `view` takes map | network | sld | report.
  Rail slots 1 (map-pin), 4 (board) and 6 (archive) switch views. `render()` delegates
  the map and report bodies to `window.ELECTRA_MAP` / `window.ELECTRA_REPORT` and calls
  their `mount()`. `fitMap()` frames the whole plate on entering Map View.
- `map.js` — Map View. See the layout note below.
- `report.js` — the Network Anomaly Report, generated from `report-source.html`. Its DOM
  is built once and re-attached on each visit, so filters, the open panel and any edit in
  progress survive a view switch.
- `report.css` — the report's stylesheet, every selector scoped.
- `cards/*.jpg` — the four report-index illustrations.

## The map layout, and why it is not geographic
The model's `lat`/`lng` are placeholder noise: poles of one feeder sit at random points
rather than along a run, so projecting them draws a hairball (tried, discarded). The real
app has surveyed positions. Here the plate is laid out from the topology the model does
carry — each feeder walked as a curving run outward from its substation, branches spurring
off — then normalised to fill the plate. Two traps found on the way: only TOP-LEVEL
substations may seed a layout (the nested 33 kV ones are placed by their parent's run, and
seeding them twice draws chords across the plate), and the model stores longitude in
`.lat` and latitude in `.lng`.

A tiled basemap can never work here: artifacts block remote images and cross-host fetch.
The drawn ground is the answer, not a limitation.

## Cross-navigation — the point of the merge
- Map asset → `ELECTRA.reveal(id)` → SLD, centred on it.
- Report row's pin → `ELECTRA.goto('map')`.

## Verified live
All four views, both cross-navigation paths, and report state surviving a view switch.
