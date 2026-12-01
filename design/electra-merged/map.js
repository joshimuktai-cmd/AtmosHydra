/* Electra — Map View.
   Drawn from the same NODES the SLD uses, so the two always agree.
   A tiled basemap cannot load inside an artifact (remote fetches are blocked),
   so the ground is a drawn graticule and the network is true vector geometry
   projected from each asset's own coordinates. */
(function () {
  'use strict';
  var W = 2600, H = 1700, PAD = 110;
  var box = null, pts = null;

  function E() { return window.ELECTRA; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* the model stores longitude in .lat and latitude in .lng */
  function lon(n) { return n.lat; }
  function lat(n) { return n.lng; }
  function hasGeo(n) { return typeof n.lat === 'number' && typeof n.lng === 'number'; }

  /* The model's lat/lng are placeholder noise — poles of one feeder sit at random
     points rather than along a run — so projecting them draws a hairball. The real
     app has surveyed positions; here the plate is laid out from the topology the
     model does carry: substations spread across the ground, and each feeder walked
     as a curving run outward from its source, the way distribution actually lies. */
  function hash(str) {
    var h = 2166136261, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h / 4294967296;
  }

  function project() {
    var NODES = E().NODES, ids = Object.keys(NODES), i, n;

    var roots = [];
    for (i = 0; i < ids.length; i++) {
      n = NODES[ids[i]];
      /* only a TOP-LEVEL substation seeds a layout; the 33 kV ones nested inside a
         tree are placed by their parent's run, not a second time at their own spot */
      if (n.type === 'substation' && (!n.parent || !NODES[n.parent])) roots.push(n);
    }
    if (!roots.length) { pts = {}; return; }

    /* substations keep their own coordinates: those ARE spread over a real extent */
    var lo = Infinity, hi = -Infinity, lo2 = Infinity, hi2 = -Infinity;
    for (i = 0; i < roots.length; i++) {
      n = roots[i]; if (!hasGeo(n)) continue;
      if (lon(n) < lo) lo = lon(n); if (lon(n) > hi) hi = lon(n);
      if (lat(n) < lo2) lo2 = lat(n); if (lat(n) > hi2) hi2 = lat(n);
    }
    var spanX = Math.max(1e-9, hi - lo), spanY = Math.max(1e-9, hi2 - lo2);

    pts = {};
    var placed = [];
    for (i = 0; i < roots.length; i++) {
      n = roots[i];
      var fx = hasGeo(n) ? (lon(n) - lo) / spanX : (i + 0.5) / roots.length;
      var fy = hasGeo(n) ? (lat(n) - lo2) / spanY : 0.5;
      if (roots.length === 1) { fx = 0.5; fy = 0.5; }
      var p = { n: n, x: PAD + fx * (W - PAD * 2), y: H - PAD - fy * (H - PAD * 2) };
      placed.push(p);
      pts[n.id] = { x: p.x, y: p.y, n: n, depth: 0 };
    }

    function kids(node) {
      return (node.children || []).map(function (k) { return NODES[k]; }).filter(Boolean);
    }

    /* room for each substation: up to half the gap to its nearest neighbour */
    function budget(p) {
      var best = Math.min(W, H) * 0.44, j, d;
      for (j = 0; j < placed.length; j++) {
        if (placed[j] === p) continue;
        d = Math.hypot(placed[j].x - p.x, placed[j].y - p.y) / 2;
        if (d < best) best = d;
      }
      return Math.max(120, best - 16);
    }

    for (i = 0; i < placed.length; i++) {
      var pp = placed[i];

      var deepest = 0;
      (function depth(node, d) {
        if (d > deepest) deepest = d;
        var ch = kids(node);
        for (var a = 0; a < ch.length; a++) depth(ch[a], d + 1);
      })(pp.n, 0);

      var step = budget(pp) / Math.max(6, deepest);
      var branches = kids(pp.n);

      /* walk every branch as a run: the first child continues the heading,
         the rest spur off, and the heading drifts so runs curve like real lines */
      branches.forEach(function (first, bi) {
        var base = (bi / Math.max(1, branches.length)) * Math.PI * 2;
        (function run(node, x, y, heading, d) {
          pts[node.id] = { x: x, y: y, n: node, depth: d };
          var ch = kids(node);
          for (var a = 0; a < ch.length; a++) {
            var c = ch[a];
            var drift = (hash(c.id) - 0.5) * 0.55;          // gentle wander
            var spur = a === 0 ? 0 : (a % 2 ? 1 : -1) * (0.5 + 0.22 * a);
            var hdg = heading + drift + spur;
            var len = step * (a === 0 ? 1 : 0.78);
            run(c, x + Math.cos(hdg) * len, y + Math.sin(hdg) * len, hdg, d + 1);
          }
        })(first, pp.x + Math.cos(base) * step, pp.y + Math.sin(base) * step, base, 1);
      });
    }
    normalise();
  }

  /* whatever the step maths produced, the drawn network fills the plate */
  function normalise() {
    var ks = Object.keys(pts), i, p;
    if (!ks.length) return;
    var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
    for (i = 0; i < ks.length; i++) {
      p = pts[ks[i]];
      if (p.x < mnx) mnx = p.x; if (p.x > mxx) mxx = p.x;
      if (p.y < mny) mny = p.y; if (p.y > mxy) mxy = p.y;
    }
    var sw = Math.max(1, mxx - mnx), sh = Math.max(1, mxy - mny);
    var k = Math.min((W - PAD * 2) / sw, (H - PAD * 2) / sh);
    var ox = (W - sw * k) / 2, oy = (H - sh * k) / 2;
    for (i = 0; i < ks.length; i++) {
      p = pts[ks[i]];
      p.x = ox + (p.x - mnx) * k;
      p.y = oy + (p.y - mny) * k;
    }
  }

  function colour(n) {
    try { var c = E().colourOf(n); if (c) return c; } catch (err) {}
    return '#6172F3';
  }

  function ground() {
    var g = '', i, step = 130;
    for (i = step; i < W; i += step) g += '<line x1="' + i + '" y1="0" x2="' + i + '" y2="' + H + '"/>';
    for (i = step; i < H; i += step) g += '<line x1="0" y1="' + i + '" x2="' + W + '" y2="' + i + '"/>';
    return '<rect width="' + W + '" height="' + H + '" fill="#F5F8FF"/>' +
      '<g stroke="#E6ECFB" stroke-width="1">' + g + '</g>' +
      /* a few drawn landmarks so the plate reads as ground, not graph paper */
      '<path d="M0 ' + (H * 0.34) + ' C ' + (W * 0.3) + ' ' + (H * 0.27) + ', ' + (W * 0.62) + ' ' + (H * 0.42) + ', ' + W + ' ' + (H * 0.3) + '" ' +
      'fill="none" stroke="#DCE8FA" stroke-width="22" stroke-linecap="round"/>' +
      '<rect x="' + (W * 0.08) + '" y="' + (H * 0.62) + '" width="' + (W * 0.17) + '" height="' + (H * 0.16) + '" rx="12" fill="#EAF2E8"/>' +
      '<rect x="' + (W * 0.70) + '" y="' + (H * 0.12) + '" width="' + (W * 0.14) + '" height="' + (H * 0.13) + '" rx="12" fill="#EAF2E8"/>';
  }

  function edges() {
    var NODES = E().NODES, out = [], ids = Object.keys(pts), i, p, par;
    for (i = 0; i < ids.length; i++) {
      p = pts[ids[i]];
      par = p.n.parent && pts[p.n.parent] ? pts[p.n.parent] : null;
      if (!par) continue;
      out.push('<line x1="' + par.x.toFixed(1) + '" y1="' + par.y.toFixed(1) +
               '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) +
               '" stroke="' + colour(p.n) + '" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>');
    }
    return '<g>' + out.join('') + '</g>';
  }

  function markers() {
    var ids = Object.keys(pts), out = [], i, p, n, c;
    for (i = 0; i < ids.length; i++) {
      p = pts[ids[i]]; n = p.n; c = colour(n);
      var x = p.x.toFixed(1), y = p.y.toFixed(1);
      var hit = '<circle class="mk-hit" data-node="' + esc(n.id) + '" cx="' + x + '" cy="' + y +
                '" r="13" fill="transparent" style="cursor:pointer"><title>' + esc(n.name) + '</title></circle>';
      if (n.type === 'substation') {
        out.push('<g>' + '<rect x="' + (p.x - 11).toFixed(1) + '" y="' + (p.y - 11).toFixed(1) +
          '" width="22" height="22" rx="4" fill="#fff" stroke="#101828" stroke-width="2.5"/>' +
          '<rect x="' + (p.x - 5).toFixed(1) + '" y="' + (p.y - 5).toFixed(1) +
          '" width="10" height="10" rx="2" fill="#101828"/>' + hit + '</g>');
      } else if (n.type === 'dist_substation') {
        out.push('<g><circle cx="' + x + '" cy="' + y + '" r="7" fill="' + c + '" stroke="#fff" stroke-width="2"/>' + hit + '</g>');
      } else {
        out.push('<g><circle cx="' + x + '" cy="' + y + '" r="3" fill="' + c + '" opacity=".9"/>' + hit + '</g>');
      }
    }
    return '<g>' + out.join('') + '</g>';
  }

  function labels() {
    var ids = Object.keys(pts), out = [], i, p;
    for (i = 0; i < ids.length; i++) {
      p = pts[ids[i]];
      if (p.n.type !== 'substation') continue;
      out.push('<text x="' + (p.x + 17).toFixed(1) + '" y="' + (p.y + 5).toFixed(1) +
        '" font-size="15" font-weight="650" fill="#101828" paint-order="stroke" ' +
        'stroke="#F5F8FF" stroke-width="4">' + esc(p.n.name) + '</text>');
    }
    return '<g>' + out.join('') + '</g>';
  }

  function counts() {
    var ids = Object.keys(pts), c = { substation: 0, dist_substation: 0, pole: 0 }, i, t;
    for (i = 0; i < ids.length; i++) { t = pts[ids[i]].n.type; if (c[t] != null) c[t]++; }
    return c;
  }

  /* the plate's contents, shared by the on-screen svg and the export sheet */
  function inner() { return ground() + edges() + markers() + labels(); }

  function html() {
    if (!E()) return '';
    project();
    return '<svg id="mapSvg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" ' +
      'xmlns="http://www.w3.org/2000/svg" style="display:block">' + inner() + '</svg>';
  }

  /* The key, defined once. The floating panel and the exported sheet both read
     it, at their own sizes, so a label, a colour or a count cannot drift apart
     between what is on screen and what someone is handed as an image.
     Each swatch draws itself into a square box of side 2r centred on (c, c). */
  var LEGEND = [
    { key: 'substation', label: 'Substations', swatch: function (c, r) {
        return '<rect x="' + (c - r) + '" y="' + (c - r) + '" width="' + (2 * r) + '" height="' + (2 * r) +
          '" rx="' + (r * 0.5) + '" fill="#FFFFFF" stroke="#101828" stroke-width="' + (r * 0.33) + '"/>'; } },
    { key: 'dist_substation', label: 'Distribution Tx', swatch: function (c, r) {
        return '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="#6172F3" stroke="#FFFFFF" stroke-width="' +
          (r * 0.33) + '"/>'; } },
    { key: 'pole', label: 'Poles', swatch: function (c, r) {
        return '<circle cx="' + c + '" cy="' + c + '" r="' + (r * 0.5) + '" fill="#6172F3"/>'; } }
  ];

  function legend() {
    var c = counts();
    var rows = LEGEND.map(function (L) {
      return '<div class="flex items-center gap-2">' +
        '<span class="w-4 shrink-0 grid place-items-center">' +
        '<svg width="14" height="14">' + L.swatch(7, 6) + '</svg></span>' +
        '<span class="text-sm text-gray-700">' + L.label + '</span>' +
        '<span class="ml-auto text-sm font-semibold text-gray-900 tabular-nums">' + c[L.key] + '</span></div>';
    }).join('');
    return '<div id="mapLegend" class="absolute left-4 top-4 z-20 w-60 bg-white border border-gray-200 rounded shadow-lg p-3 flex flex-col gap-2">' +
      '<div class="text-sm font-bold text-gray-900">Network on this plate</div>' + rows +
      '<div class="pt-2 mt-1 border-t border-gray-200 text-xs text-gray-500 leading-4">' +
      'Click any asset to open it on the single line diagram.</div></div>';
  }

  /* The same key drawn for the sheet: plain SVG at print scale, and without the
     panel's closing line, which tells the reader to click something that an
     image cannot do. Returns markup positioned with (x, y) as its top left. */
  function legendSheet(x, y) {
    var c = counts();
    var W0 = 540, PADL = 30, ROW = 52, TOP = 88;
    var H0 = TOP + LEGEND.length * ROW + 28;
    var rows = LEGEND.map(function (L, i) {
      var top = y + TOP + i * ROW;
      return '<g transform="translate(' + (x + PADL) + ',' + (top + 4) + ')">' + L.swatch(22, 14) + '</g>' +
        '<text x="' + (x + PADL + 56) + '" y="' + (top + 35) + '" font-size="27" font-weight="500" ' +
        'fill="#344054">' + L.label + '</text>' +
        '<text x="' + (x + W0 - PADL) + '" y="' + (top + 35) + '" text-anchor="end" font-size="27" ' +
        'font-weight="600" fill="#101828">' + c[L.key] + '</text>';
    }).join('');
    return '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + W0 + '" height="' + H0 +
        '" rx="9" fill="#FFFFFF" stroke="#EAECF0" stroke-width="2"/>' +
      '<text x="' + (x + PADL) + '" y="' + (y + 62) + '" font-size="32" font-weight="700" ' +
      'fill="#101828">Network on this plate</text>' + rows + '</g>';
  }

  function mount() {
    var pz = document.getElementById('pz');
    if (!pz) return;
    if (!document.getElementById('mapLegend')) {
      var c = document.getElementById('canvas');
      if (c) c.insertAdjacentHTML('beforeend', legend());
    }
    if (pz.dataset.mapWired === '1') return;
    pz.dataset.mapWired = '1';
    pz.addEventListener('click', function (e) {
      var hit = e.target.closest ? e.target.closest('[data-node]') : null;
      if (!hit) return;
      var id = hit.getAttribute('data-node');
      if (E() && E().reveal) E().reveal(id);
    });
  }

  function size() { return { w: W, h: H }; }

  /* ===================================================================
     EXPORT — the whole plate as a PNG or JPEG, with the DISCOM name and
     the date across the top and the EDGE mark at the foot.

     The sheet is rebuilt from the same geometry the view draws rather than
     scraped out of the DOM, so an export is always the complete plate at
     full fidelity, whatever the viewport happens to be panned to.
     =================================================================== */

  /* The EDGE ELECTRA lockup, exported from the EDGE Branding file
     (Figma hAyIYfAo8rWgbf7akdZ5wn, node 243:29062) and stripped of its
     artboard background. Outlined paths, so the mark renders exactly
     right with no font to load. Its own box is 734 x 289, padded evenly,
     which is why it is placed by that box rather than a tight crop. */
  var BRAND_W = 734, BRAND_H = 289;
  var BRAND = '<g id="EDGE ELECTRA"><g id="Group 1844"><g id="Group 1842"><g id="Vector"><path d="M343.648 136.575V53.4254H369.765C377.917 53.4254 385.119 55.2072 391.371 58.7707C397.703 62.2551 402.649 67.1252 406.21 73.3812C409.851 79.6372 411.671 86.8435 411.671 95C411.671 103.077 409.851 110.244 406.21 116.5C402.649 122.756 397.703 127.666 391.371 131.229C385.119 134.793 377.917 136.575 369.765 136.575H343.648ZM357.419 123.746H369.765C373.643 123.746 377.284 123.033 380.687 121.608C384.09 120.103 387.058 118.044 389.591 115.431C392.123 112.818 394.102 109.769 395.526 106.285C396.951 102.8 397.663 99.0387 397.663 95C397.663 90.9613 396.951 87.1998 395.526 83.7155C394.102 80.2311 392.123 77.1823 389.591 74.5691C387.058 71.9558 384.09 69.9365 380.687 68.5111C377.284 67.0065 373.643 66.2541 369.765 66.2541H357.419V123.746Z" fill="black"/><path d="M461.924 138C453.535 138 446.056 136.179 439.487 132.536C432.998 128.814 427.893 123.746 424.173 117.331C420.454 110.838 418.594 103.434 418.594 95.1188C418.594 86.6455 420.454 79.2017 424.173 72.7873C427.893 66.2937 432.998 61.2256 439.487 57.5829C446.056 53.861 453.535 52 461.924 52C466.752 52 471.263 52.7523 475.458 54.2569C479.731 55.7615 483.57 57.8204 486.973 60.4337C490.376 62.9678 493.146 65.9374 495.283 69.3425L484.124 76.4696C482.62 74.1731 480.681 72.1142 478.307 70.2928C475.932 68.4715 473.321 67.0856 470.472 66.1354C467.702 65.1059 464.853 64.5912 461.924 64.5912C456.226 64.5912 451.161 65.8978 446.729 68.511C442.376 71.1243 438.933 74.7274 436.401 79.3204C433.868 83.8343 432.602 89.1004 432.602 95.1188C432.602 100.979 433.829 106.205 436.282 110.798C438.815 115.391 442.297 118.994 446.729 121.608C451.24 124.221 456.424 125.528 462.28 125.528C466.871 125.528 470.986 124.577 474.627 122.677C478.267 120.776 481.116 118.123 483.174 114.718C485.311 111.313 486.379 107.393 486.379 102.959L499.557 101.296C499.557 108.819 497.934 115.352 494.689 120.895C491.524 126.359 487.092 130.596 481.393 133.605C475.774 136.535 469.285 138 461.924 138ZM466.435 104.028V92.8619H499.557V102.127L492.196 104.028H466.435Z" fill="black"/><path d="M510.478 136.575V53.4254H561.644V66.0166H524.249V88.1105H557.251V100.464H524.249V123.983H562V136.575H510.478Z" fill="black"/><path d="M276 136.149V53H327.166V65.5912H289.771V87.6851H322.773V100.039H289.771V123.558H327.522V136.149H276Z" fill="black"/></g><g id="ELECTRA"><path d="M276 235.807V166.193H317.425V173.851H284.505V196.326H314.524V203.884H284.505V228.149H317.625V235.807H276Z" fill="black"/><path d="M333.215 235.807V166.193H341.72V228.149H374.74V235.807H333.215Z" fill="black"/><path d="M383.198 235.807V166.193H424.624V173.851H391.704V196.326H421.722V203.884H391.704V228.149H424.824V235.807H383.198Z" fill="black"/><path d="M469.931 237C463.26 237 457.357 235.475 452.22 232.425C447.084 229.309 443.048 225.066 440.113 219.696C437.178 214.26 435.71 208.028 435.71 201C435.71 193.972 437.144 187.773 440.013 182.403C442.948 176.967 446.95 172.724 452.02 169.674C457.157 166.558 463.027 165 469.631 165C473.834 165 477.869 165.762 481.738 167.287C485.607 168.746 489.076 170.834 492.145 173.552C495.213 176.204 497.581 179.287 499.249 182.801L491.945 186.481C490.611 183.696 488.776 181.276 486.441 179.221C484.107 177.166 481.505 175.575 478.637 174.448C475.768 173.254 472.766 172.657 469.631 172.657C464.761 172.657 460.392 173.884 456.523 176.337C452.654 178.724 449.619 182.039 447.417 186.282C445.283 190.525 444.215 195.431 444.215 201C444.215 206.569 445.316 211.508 447.517 215.818C449.719 220.127 452.754 223.508 456.623 225.961C460.559 228.348 464.995 229.541 469.931 229.541C473.133 229.541 476.168 228.912 479.037 227.652C481.905 226.326 484.473 224.536 486.741 222.282C489.076 220.028 490.911 217.442 492.245 214.525L499.649 218.204C497.915 221.851 495.514 225.099 492.445 227.95C489.443 230.801 485.974 233.022 482.039 234.613C478.17 236.204 474.134 237 469.931 237Z" fill="black"/><path d="M524.635 235.807V173.851H502.321V166.193H555.354V173.851H533.04V235.807H524.635Z" fill="black"/><path d="M563.735 235.807V166.193H586.549C591.085 166.193 595.087 167.088 598.556 168.878C602.091 170.669 604.827 173.155 606.761 176.337C608.762 179.519 609.763 183.166 609.763 187.276C609.763 191.387 608.696 195.033 606.561 198.215C604.426 201.398 601.524 203.917 597.856 205.773C594.187 207.564 590.051 208.459 585.448 208.459H572.24V235.807H563.735ZM603.259 235.807L586.449 207.265L593.153 202.889L612.565 235.807H603.259ZM572.24 200.702H587.749C590.284 200.702 592.552 200.138 594.554 199.011C596.555 197.818 598.156 196.227 599.356 194.238C600.624 192.182 601.258 189.862 601.258 187.276C601.258 183.298 599.857 180.083 597.055 177.63C594.32 175.11 590.751 173.851 586.349 173.851H572.24V200.702Z" fill="black"/><path d="M673.095 235.807L644.977 166.193H653.483L682 235.807H673.095ZM616.16 235.807L644.677 166.193H653.282L625.165 235.807H616.16ZM629.668 216.017V208.459H668.592V216.017H629.668Z" fill="black"/></g><g id="Group 1825"><g id="Group 1820"><rect id="Rectangle 148" x="52" y="53" width="184" height="184" fill="black"/><g id="Group 1794"><path id="Union" d="M168 181L138 211L108 211L108 181L138 151L168 151L168 181Z" fill-rule="evenodd" clip-rule="evenodd" fill="white"/><path id="Union_2" d="M180 109L150 139L120 139L120 109L150 79L180 79L180 109Z" fill-rule="evenodd" clip-rule="evenodd" fill="white"/><path id="Union_3" d="M159 130L129 160L99 160L99 130L129 100L159 100L159 130Z" fill-rule="evenodd" clip-rule="evenodd" fill="white"/><path id="Union_4" d="M189 160L159 190L129 190L129 160L159 130L189 130L189 160Z" fill-rule="evenodd" clip-rule="evenodd" fill="white"/></g></g></g></g></g></g>';

  var EXP = { head: 168, foot: 136, pad: 56, brand: 196 };

  /* A rasterised SVG is its own document: no page CSS reaches it, so text
     falls back to serif unless the family is stated on the markup itself.
     Figtree is a webfont and cannot load in that document at all, so the
     export uses the system stack and accepts the small difference. */
  var EXP_FONT = 'Figtree, system-ui, -apple-system, Segoe UI, Roboto, ' +
                 'Helvetica Neue, Arial, sans-serif';

  function expDate(d) {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function exportSVG(opts) {
    opts = opts || {};
    if (!pts) project();
    var discom = opts.discom || '';
    var title = opts.title || '';
    var when = (opts.date instanceof Date) ? opts.date : new Date();
    var H2 = H + EXP.head + EXP.foot;
    var bs = EXP.brand / BRAND_W;
    var bx = W - EXP.pad - EXP.brand;
    var by = EXP.head + H + (EXP.foot - BRAND_H * bs) / 2;

    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H2 + '" ' +
      'viewBox="0 0 ' + W + ' ' + H2 + '" font-family="' + esc(EXP_FONT) + '">' +
      '<rect width="' + W + '" height="' + H2 + '" fill="#FFFFFF"/>' +

      '<text x="' + EXP.pad + '" y="78" font-size="46" font-weight="700" fill="#101828">' +
        esc(discom) + '</text>' +
      (title ? '<text x="' + EXP.pad + '" y="120" font-size="24" font-weight="500" fill="#475467">' +
        esc(title) + '</text>' : '') +
      '<text x="' + (W - EXP.pad) + '" y="78" text-anchor="end" font-size="26" ' +
        'font-weight="500" fill="#475467">' + esc(expDate(when)) + '</text>' +
      '<rect x="0" y="' + (EXP.head - 1) + '" width="' + W + '" height="1" fill="#EAECF0"/>' +

      '<g transform="translate(0,' + EXP.head + ')">' + inner() + '</g>' +
      (opts.legend === false ? '' : legendSheet(EXP.pad, EXP.head + EXP.pad)) +

      '<rect x="0" y="' + (EXP.head + H) + '" width="' + W + '" height="1" fill="#EAECF0"/>' +
      '<g transform="translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ') scale(' +
        bs.toFixed(5) + ')">' + BRAND + '</g>' +
      '</svg>';
  }

  function rasterize(svgText, w, h, scale, mime, quality) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        try {
          var c = document.createElement('canvas');
          c.width = Math.round(w * scale);
          c.height = Math.round(h * scale);
          var ctx = c.getContext('2d');
          /* JPEG carries no alpha, and a PNG of a map wants a ground too */
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(function (b) {
            if (b) resolve(b);
            else reject(new Error('The image could not be encoded.'));
          }, mime, quality);
        } catch (err) { reject(err); }
      };
      img.onerror = function () { reject(new Error('The map could not be drawn for export.')); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    });
  }

  /* format: 'png' | 'jpg'.  opts: { discom, title, date, scale } */
  function exportImage(format, opts) {
    if (!E()) return Promise.reject(new Error('The map is not ready yet.'));
    var f = String(format || 'png').toLowerCase();
    var jpg = (f === 'jpg' || f === 'jpeg');
    var scale = (opts && opts.scale) || 2;
    return rasterize(exportSVG(opts), W, H + EXP.head + EXP.foot, scale,
                     jpg ? 'image/jpeg' : 'image/png', jpg ? 0.92 : undefined);
  }

  window.ELECTRA_MAP = { html: html, mount: mount, size: size,
                         exportImage: exportImage, exportSVG: exportSVG };
})();
