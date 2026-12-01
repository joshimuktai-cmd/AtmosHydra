/* Electra SLD module — design base.
   A faithful recreation of /app/analytics/line/substation as it renders today:
   the same data contract, the same markup and class strings, the same geometry.
   Nothing here is production code; it exists to be redesigned on top of. */
(function () {
  'use strict';

  /* ===================================================================
     1. DATA — the shape SubstationNetworkView actually receives
     LiveView hands the React island one `data-props` attribute:
       { timestamp, network_id, substation_id, simulation_id, mode,
         metric_type, metrics, base_metrics, shown_nodes, nodes }
     `nodes` is flat, keyed "<type>:<uuid>". Numbers are SI (volts, VA) and,
     on pole and dist_substation, arrive as strings. lat/lng are swapped in
     the live payload: lat holds the longitude. Both quirks are kept here.
     =================================================================== */

  var FEEDERS_33 = ['33 kva Holawas', 'Ramnagar_1027431', '33 kv Daulat ki Dhani', '33 Kv Navalpura',
    '33 kv Bansur', '33 KV Rampur', 'AEN BANSUR', 'HAMIRPUR'];
  var FEEDERS_11_BAS = ['Bas Dayal', 'Bas Shekhawat', 'Khinwahdi', 'Bas Karnawat'];
  var FEEDERS_11_NAWAL = ['Nawalpura Town', 'Gadoli', 'Bairawas', 'Nawalpura AG', 'Kishanpura', 'Jaisinghpura', 'Harsora'];
  var DT_NAMES = ['RAMSWAROOP DEALER KE GHAR KE SAMNE BASDAYAL', 'JJM TIBA PR BASDAYAL',
    'Krishna Yogi ke Makan ke pas', 'Krishan delar k khat m nadi', 'JJM SHOP KE PASS GAV KE ANDAR',
    'tanda ki dhani', 'SUNDA URF SUGANCHAND KADA KE PAS', 'Hansraj Yogi ke Makan ke pas',
    'SUNIL YOGI GAV KE BAHAR BASDAYAL', 'madha k house k pas', 'DALLARAM RAMSWAROOP DEALER',
    'AG LEELA BHAGGA GUJAR', 'mohar singh k khait me', 'SULTAN JAIMAL GURJAR KE KHET',
    'tara chand ke khait me', 'RAJU GURJAR KE MAKAN KE PAS', 'MAHARAM KE KHET M BASDAYAL',
    'MUNIM KE GHAR KE PICCHEE', 'DEVKARAN LALARAM SO GAHDARIYA', 'PHD KA KUAA BAS DYAL GANV',
    'DASARAJ K GHER K PASS BASDAYAL', 'bhagga ke makan ke pas', 'jagnath ke ghar ke pas',
    'MALARAM BHAGGARAM KE MAKAN', 'jagroop ke ghar ke piche', 'shoyapal ke ghar ke picche',
    'JOGIYO KA MOHALLA SCHOOL KE PAS', 'dalu ram ke ghar ke pas', 'PAWAN AND RAMESH KE GHAR KE PAS',
    'MAHENDRA KE MAKAN KE PICHE', 'TANDA KI DHANI KE PAS', 'CHETRAM KE KHAIT ME',
    'Kelash gurjar ke gar ke pas', 'RAMSROOP KE KHAIT ME', 'SARPANCH GRAM PANCHAYAT BASDAYAL',
    'Prabhati ke khet mein Bas Dayal', 'PAPPU CHETRAM GURJAR KE GHAR', 'RAMNIWAS YOGI KE GHAR KE PAS'];

  var seed = 20261119;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  var uid = 0;
  function id(kind) {
    uid++;
    var h = (uid * 2654435761 >>> 0).toString(16).padStart(8, '0');
    return kind + ':0196' + h.slice(0, 4) + '-' + h.slice(4, 8) + '-7' + (uid % 10) + 'aa-b' + (uid % 10) + 'cd-' + h + '0000';
  }

  var NODES = {};
  function put(n) { NODES[n.id] = n; return n; }

  function mkSubstation(name, parent, inV, outV, mva, children) {
    return put({
      id: id('asset'), name: name, parent: parent, type: 'substation', children: children || [],
      area: 300000, power_rating: mva * 1e6, incoming_voltage: inV, outgoing_voltage: outV,
      l2_topology_ready: true, photos: [], num_outgoing_feeders: 0, commission_year: null,
      fencing: true, lat: 76.25 + rnd() * 0.1, lng: 27.63 + rnd() * 0.06, jen_sub_office: false,
      num_11kv_feeder: 0, num_33kv_feeder: 0, num_busbars: 1, num_dist_substation: 0,
      num_dre: 0, num_incoming_feeders: 1, office_name: null
    });
  }
  function mkFeeder(name, parent, voltage, root) {
    return put({
      id: id('feeder'), name: name, parent: parent, type: 'feeder', root: root, children: [],
      voltage: voltage, asset_code: String(1027000 + Math.floor(rnd() * 999)),
      dre: false, internal_id: '2-9-1-1-11-' + (100 + Math.floor(rnd() * 99))
    });
  }
  // ACSR sizes actually used on 11 kV rural distribution, heaviest nearest the source
  var CONDUCTORS = [['Dog', 300], ['Raccoon', 240], ['Rabbit', 190], ['Weasel', 150], ['Squirrel', 115]];
  function conductorFor(hop) {
    var i = hop < 20 ? 0 : hop < 40 ? 1 : hop < 60 ? 2 : hop < 80 ? 3 : 4;
    return CONDUCTORS[i];
  }

  function mkPole(name, parent, feeder, hop) {
    var c = conductorFor(hop || 0);
    return put({
      id: id('asset'), name: name, parent: parent, type: 'pole', path: [], phase: null, children: [],
      conductor: c[0], conductor_rating: c[1], span_length: 45 + Math.floor(rnd() * 75),
      asset_code: null, power_rating: null, feeder: feeder, internal_id: '2-9-1-1-11-111-32-' + (1 + Math.floor(rnd() * 300)),
      incoming_voltage: null, outgoing_voltage: null, photos: [], commission_year: null,
      fencing: null, lat: 76.24 + rnd() * 0.02, lng: 27.62 + rnd() * 0.02
    });
  }
  function mkDT(name, parent, feeder) {
    var threePh = rnd() > 0.8;
    return put({
      id: id('asset'), name: name, parent: parent, type: 'dist_substation', path: [], children: [],
      conductor: 'Squirrel', conductor_rating: 20, span_length: 8 + Math.floor(rnd() * 22),
      load_pct: 24 + Math.floor(rnd() * 72), consumers: 8 + Math.floor(rnd() * 90),
      phase: threePh ? '3' : '1', asset_code: String(2263012000 + Math.floor(rnd() * 999)),
      power_rating: String([5000, 10000, 16000, 25000, 63000, 100000][Math.floor(rnd() * 6)]),
      feeder: feeder, internal_id: '2-9-1-1-11-111-33-' + (1 + Math.floor(rnd() * 300)),
      incoming_voltage: '11000', outgoing_voltage: threePh ? '415' : '230',
      photos: [], commission_year: null, fencing: 'false',
      lat: 76.24 + rnd() * 0.03, lng: 27.62 + rnd() * 0.02
    });
  }

  // the Bansur tree
  var GSS = mkSubstation('VSS@[132 KV GSS BANSUR]', null, 132000, 33000, 200);
  GSS.num_33kv_feeder = 13; GSS.num_11kv_feeder = 84; GSS.num_dre = 11; GSS.num_dist_substation = 9126;

  FEEDERS_33.forEach(function (nm) {
    var f = mkFeeder(nm, GSS.id, 33000, GSS.id);
    GSS.children.push(f.id);
    if (nm === '33 Kv Navalpura') {
      [['NAWAL PURA', 10, FEEDERS_11_NAWAL], ['BAS DAYAL', 3, FEEDERS_11_BAS]].forEach(function (spec) {
        var s = mkSubstation(spec[0], f.id, 33000, 11000, spec[1]);
        s.num_11kv_feeder = spec[2].length; s.num_33kv_feeder = 1;
        f.children.push(s.id);
        spec[2].forEach(function (fn) {
          var f11 = mkFeeder(fn, s.id, 11000, GSS.id);
          s.children.push(f11.id);
          var count = fn === 'Bas Dayal' ? 206 : 60 + Math.floor(rnd() * 60);
          s.num_dist_substation += count;
          var prev = f11.id, made = 0, p = 1;
          while (made < count) {
            var pole = mkPole('Pole-' + p, prev, f11.id, p - 1);
            (prev === f11.id ? f11 : NODES[prev]).children.push(pole.id);
            prev = pole.id; p++;
            var n = Math.min(count - made, 1 + Math.floor(rnd() * 4));
            for (var d = 0; d < n; d++) {
              var dn = DT_NAMES[made % DT_NAMES.length] + (made >= DT_NAMES.length ? ' ' + (1 + Math.floor(made / DT_NAMES.length)) : '');
              pole.children.push(mkDT(dn, pole.id, f11.id).id);
              made++;
            }
          }
        });
      });
    }
  });

  var PROPS = {
    timestamp: new Date().toISOString(),
    network_id: 1,
    substation_id: GSS.id,
    simulation_id: null,
    mode: 'view',
    metric_type: null,
    metrics: {},
    base_metrics: {},
    shown_nodes: [GSS.id],
    nodes: NODES
  };

  /* ===================================================================
     1b. JURISDICTION — Zone › Circle › Division › Subdivision › substations.
     The Network View draws these as nested boxes on a PanZoom canvas, with a
     w-96 card per substation. Only Bansur has a modelled network behind it.
     =================================================================== */
  function ss(name, kv, mva, live) { return { name: name, kv: kv, mva: mva, live: !!live }; }
  var JURIS = {
    name: 'JAIPUR_ZONE', kind: 'Zone', children: [
      {
        name: 'KOTPUTLI', kind: 'Circle', children: [
          {
            name: 'XEN_OM_BANSUR', kind: 'Division', children: [
              { name: 'AEN_OM_RAMNAGAR', kind: 'Subdivision', items: [ss('QA SS', 220, 200), ss('May 6', 220, 200), ss('220 KV grid bansur RVPN (Alwar)', 220, 360)] },
              { name: 'AEN_OM_BANSUR_NEW', kind: 'Subdivision', items: [ss('VSS@[132 KV GSS BANSUR]', 132, 200, true)] },
              { name: 'AEN_OM_NARAINPUR', kind: 'Subdivision', items: [ss('NARAINPUR 132 KV', 132, 100)] }
            ]
          },
          {
            name: 'XEN_OM_BEHROR', kind: 'Division', children: [
              { name: 'AEN_OM_NEEMRANA', kind: 'Subdivision', items: [ss('132 KV SHAHJAHANPUR', 132, 200), ss('VSS@[132 KV GSS SHAHJAHANPUR]', 132, 100)] },
              { name: 'AEN_OM_BEHROR', kind: 'Subdivision', items: [ss('132 KV JAKHARANA', 132, 100), ss('132KV BEHROR', 132, 200), ss('220 KV GSS JAPANI ZONE', 220, 200)] },
              { name: 'AEN_OM_MANDAN', kind: 'Subdivision', items: [ss('132 GSS SUBSTATION MANDAN', 132, 75)] }
            ]
          },
          {
            name: 'XEN_OM_KOTPUTALI', kind: 'Division', children: [
              { name: 'AEN_OM_PAOTA', kind: 'Subdivision', items: [ss('132 paota', 132, 200)] },
              { name: 'AEN_OM_KOTPUTALI', kind: 'Subdivision', items: [ss('220 kv GSS kotputli', 220, 200)] }
            ]
          }
        ]
      },
      {
        name: 'JPDC-SOUTH', kind: 'Circle', children: [
          {
            name: 'XEN_OM_DUDU', kind: 'Division', children: [
              { name: 'AEN_OM_DUDU', kind: 'Subdivision', items: [ss('220KV GSS PHULERA', 220, 200), ss('MAMANA', 132, 8), ss('132 KV GSS DUDU', 132, 100)] },
              { name: 'AEN_OM_PHAGI', kind: 'Subdivision', items: [ss('132 KV GSS PHAGI', 132, 100)] }
            ]
          },
          {
            name: 'XEN_OM_WATIKA', kind: 'Division', children: [
              { name: 'AEN_OM_CHAKSU_NEW', kind: 'Subdivision', items: [ss('132KV GSS CHAKSU', 132, 100)] },
              { name: 'AEN_OM_WATIKA', kind: 'Subdivision', items: [ss('132KV GSS WATIKA', 132, 100)] }
            ]
          }
        ]
      },
      {
        name: 'JCC-NORTH', kind: 'Circle', children: [
          {
            name: 'XEN_CD-1_JCC', kind: 'Division', children: [
              { name: 'AEN_A-IV_VAISHALI', kind: 'Subdivision', items: [ss('132/33 KV VAISHALI NAGAR', 132, 200)] },
              { name: 'AEN_A-II_BHANKROTA', kind: 'Subdivision', items: [ss('132KV GSS BHANKROTA', 132, 100), ss('220/132/33 KV GSS HEERAPURA', 220, 200)] }
            ]
          }
        ]
      }
    ]
  };

  /* ===================================================================
     1c. FEEDER COLOUR — the review asks for one colour per feeder, because
     every run on the map and the canvas is drawn the same today and a move
     between feeders is unreadable. EDGE 600 ramp, ordered for separation.
     =================================================================== */
  var PALETTE = ['#444CE7', '#E04F16', '#0E9384', '#DD2590', '#4CA30D', '#6938EF',
                 '#CA8504', '#0086C9', '#E31B54', '#099250', '#BA24D5', '#3E4784'];
  var FEEDER_COLOUR = {};
  (function () {
    var i = 0;
    Object.keys(NODES).forEach(function (k) {
      if (NODES[k].type === 'feeder') FEEDER_COLOUR[k] = PALETTE[i++ % PALETTE.length];
    });
  })();

  // which feeder a node belongs to: itself, its `feeder` ref, or the nearest above
  function feederOf(n) {
    if (!n) return null;
    if (n.type === 'feeder') return n.id;
    if (n.feeder) return n.feeder;
    var cur = n;
    while (cur && cur.parent) {
      cur = NODES[cur.parent];
      if (cur && cur.type === 'feeder') return cur.id;
    }
    return null;
  }
  function colourOf(n) {
    if (metricMode !== 'off' && RUN) {
      var h = heatOf(vrOf(RUN.sim, n.id));
      if (h) return h;
      if (n.type === 'dist_substation') return null;
    }
    if (!byFeeder) return null;
    var f = feederOf(n);
    return f ? FEEDER_COLOUR[f] : null;
  }

  /* ===================================================================
     1d. SCENARIO — the edit layer.
     The review's first fix is "make every change visible on the diagram",
     and its second is "log every action in the report". Neither is possible
     while the module can only view a network, so this is the model behind
     both: a scenario is an ordered list of changes, and the drawn network is
     always the base network with that list replayed over it. Replay rather
     than mutate means any change can be undone, not just the last.
     =================================================================== */
  var ORIG = {};
  Object.keys(NODES).forEach(function (k) {
    ORIG[k] = { parent: NODES[k].parent, feeder: NODES[k].feeder, children: (NODES[k].children || []).slice() };
  });

  var SCEN = { id: null, name: null, changes: [], seq: 0 };
  var CUT = {};        // nodeId -> the span from its parent is cut
  var DEAD = {};       // nodeId -> no path back to the source
  var CHANGED = {};    // nodeId -> 'relink' | 'edit' | 'add', for drawing

  var CHANGE_STYLE = {
    relink: { colour: '#7839EE', label: 'Re-linked', chip: 'bg-brand-25 border-brand-400 text-brand-600' },
    edit:   { colour: '#DC6803', label: 'Edited',    chip: 'bg-warning-50 border-warning-300 text-warning-700' },
    add:    { colour: '#079455', label: 'Added',     chip: 'bg-success-50 border-success-200 text-success-700' },
    unlink: { colour: '#D92D20', label: 'Cut',       chip: 'bg-error-50 border-error-200 text-error-700' }
  };

  function resetToBase() {
    Object.keys(ORIG).forEach(function (k) {
      NODES[k].parent = ORIG[k].parent;
      NODES[k].feeder = ORIG[k].feeder;
      NODES[k].children = ORIG[k].children.slice();
    });
    CUT = {}; CHANGED = {};
  }

  function setFeeder(n, f) {
    n.feeder = f;
    kidsOf(n).forEach(function (k) { if (k.type !== 'feeder') setFeeder(k, f); });
  }

  function exec(c) {
    var n = NODES[c.node];
    if (!n) return;
    if (c.type === 'relink') {
      var op = NODES[n.parent];
      if (op) op.children = op.children.filter(function (x) { return x !== n.id; });
      var np = NODES[c.to.parent];
      if (!np) return;
      np.children = np.children.concat([n.id]);
      n.parent = np.id;
      setFeeder(n, np.type === 'feeder' ? np.id : np.feeder);
      CHANGED[n.id] = 'relink';
    } else if (c.type === 'unlink') {
      CUT[n.id] = true;
      CHANGED[n.id] = 'unlink';
    } else if (c.type === 'edit') {
      var raw = c.to.raw || {};
      Object.keys(raw).forEach(function (k) { n[k] = raw[k]; });
      CHANGED[n.id] = 'edit';
    }
  }

  // everything the source can still reach through an uncut span
  function energise() {
    var alive = {};
    (function walk(id) {
      if (alive[id]) return;
      alive[id] = true;
      kidsOf(NODES[id]).forEach(function (k) { if (!CUT[k.id]) walk(k.id); });
    })(PROPS.substation_id);
    DEAD = {};
    Object.keys(NODES).forEach(function (k) { if (!alive[k]) DEAD[k] = true; });
  }

  function replay() {
    resetToBase();
    SCEN.changes.forEach(exec);
    energise();
  }

  function startScenario(name) {
    SCEN = { id: 'sim:' + Date.now().toString(36), name: name || 'Untitled scenario', changes: [], seq: 0 };
    PROPS.simulation_id = SCEN.id;
    PROPS.mode = 'edit';
    replay();
  }

  function discardScenario() {
    SCEN = { id: null, name: null, changes: [], seq: 0 };
    PROPS.simulation_id = null;
    PROPS.mode = 'view';
    replay();
  }

  function addChange(c) {
    c.id = 'chg:' + (++SCEN.seq);
    c.seq = SCEN.seq;
    c.at = new Date();
    SCEN.changes.push(c);
    replay();
  }

  function undoChange(cid) {
    SCEN.changes = SCEN.changes.filter(function (c) { return c.id !== cid; });
    SCEN.changes.forEach(function (c, i) { c.seq = i + 1; });
    replay();
  }

  /* --- what a change costs, so a preview can say it before it happens --- */

  // the live payload swaps these: `lat` holds the longitude
  function lonOf(n) { return n.lat; }
  function latOf(n) { return n.lng; }
  function metresBetween(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return null;
    var R = 6371000, rad = Math.PI / 180;
    var dLat = (latOf(b) - latOf(a)) * rad, dLon = (lonOf(b) - lonOf(a)) * rad;
    var la1 = latOf(a) * rad, la2 = latOf(b) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }

  // everything below a node, so an unlink can say what loses supply
  function subtreeStats(nid) {
    var dts = 0, kva = 0, consumers = 0, poles = 0, list = [];
    (function walk(id) {
      var n = NODES[id];
      if (!n) return;
      if (n.type === 'dist_substation') {
        dts++; kva += Number(n.power_rating) || 0; consumers += n.consumers || 0;
        if (list.length < 60) list.push(n);
      }
      if (n.type === 'pole') poles++;
      (n.children || []).forEach(walk);
    })(nid);
    return { dts: dts, kva: kva, consumers: consumers, poles: poles, list: list };
  }

  // review: "List the 3-5 nearest poles with distance, feeder and voltage headroom"
  function nearestPoles(n, limit) {
    var out = [];
    for (var k in NODES) {
      var p = NODES[k];
      if (p.type !== 'pole' || p.id === n.parent) continue;
      var d = metresBetween(n, p);
      if (d == null) continue;
      out.push({ pole: p, d: d });
    }
    out.sort(function (a, b) { return a.d - b.d; });
    return out.slice(0, limit || 5);
  }

  /* ===================================================================
     1e. ANALYSIS — voltage regulation and load flow.
     Published ACSR impedances and a backward-forward sweep, so the numbers
     come out of the network rather than out of a constant. The review's
     thresholds are 5% and 10%; its report columns are Real grid, Simulated,
     Change and Impact, and Impact must be coloured by good-or-bad rather
     than by direction.
     =================================================================== */
  var COND_Z = {            // ohm per km, ACSR
    Dog:      { r: 0.2745, x: 0.315, amps: 300 },
    Raccoon:  { r: 0.3656, x: 0.329, amps: 240 },
    Rabbit:   { r: 0.5449, x: 0.335, amps: 190 },
    Weasel:   { r: 0.9116, x: 0.350, amps: 150 },
    Squirrel: { r: 1.3740, x: 0.360, amps: 115 }
  };
  var PF = 0.85, SINPHI = Math.sqrt(1 - 0.85 * 0.85);
  var VR_WARN = 5, VR_BAD = 10;     // the review's thresholds

  // every 11 kV feeder in the model, in drawing order
  function feeders11() {
    return Object.keys(NODES).filter(function (k) {
      return NODES[k].type === 'feeder' && Number(NODES[k].voltage) === 11000;
    });
  }

  function computeFeeder(fid, factor) {
    var f = NODES[fid];
    if (!f) return null;
    var load = {};
    (function acc(id) {
      var n = NODES[id], sum = 0;
      if (n.type === 'dist_substation') sum += (Number(n.power_rating) || 0) * ((n.load_pct || 60) / 100) * (factor || 1);
      (n.children || []).forEach(function (c) { if (!CUT[c]) sum += acc(c); });
      load[id] = sum;
      return sum;
    })(fid);

    var res = { id: fid, name: f.name, dts: 0, connected: 0, peakDrop: 0, peakRise: 0,
                over5: 0, over10: 0, worstAmps: 0, overloadedSpans: 0, perDT: {} };
    (function fwd(id, dropV) {
      var n = NODES[id];
      if (n.type === 'dist_substation') {
        var vr = dropV / 11000 * 100;
        res.dts++;
        res.connected += Number(n.power_rating) || 0;
        res.perDT[id] = { vr: vr, feeder: fid, kva: Number(n.power_rating) || 0, phase: n.phase, status: 'ok' };
        if (vr > res.peakDrop) res.peakDrop = vr;
        if (vr > VR_WARN) res.over5++;
        if (vr > VR_BAD) res.over10++;
      }
      (n.children || []).forEach(function (c) {
        if (CUT[c]) return;
        var k = NODES[c];
        var z = COND_Z[k.conductor] || COND_Z.Rabbit;
        var km = (k.span_length || 50) / 1000;
        var amps = (load[c] || 0) / (Math.sqrt(3) * 11000);
        if (amps > res.worstAmps) res.worstAmps = amps;
        if (amps > z.amps) res.overloadedSpans++;
        fwd(c, dropV + Math.sqrt(3) * amps * (z.r * PF + z.x * SINPHI) * km);
      });
    })(fid, 0);
    return res;
  }

  // the whole network at the current topology
  function computeAll(factorFor) {
    var out = { byFeeder: {}, byDT: {}, noData: [] };
    feeders11().forEach(function (fid) {
      var fac = factorFor ? factorFor(fid) : 1;
      if (fac == null) { out.noData.push(fid); return; }
      var r = computeFeeder(fid, fac);
      if (!r) return;
      out.byFeeder[fid] = r;
      Object.keys(r.perDT).forEach(function (d) { out.byDT[d] = r.perDT[d]; });
    });
    return out;
  }

  /* --- meter data, so Load Flow can say what it has before it runs --- */
  var SLOTS = ['00:00', '06:00', '12:00', '18:00'];
  function dayKey(d) { return d.toISOString().slice(0, 10); }
  function meterDays() {
    var out = [], now = new Date();
    for (var i = 13; i >= 0; i--) {
      var d = new Date(now.getTime() - i * 86400000);
      out.push(dayKey(d));
    }
    return out;
  }
  // deterministic: the same feeder, day and slot always answer the same way
  function hash32(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function slotCoverage(fid, day, slot) {
    var h = hash32(fid + '|' + day + '|' + slot);
    var v = (h % 1000) / 1000;
    if (v < 0.18) return 0;                       // nothing recorded
    return Math.round(55 + (h % 46));             // 55-100 % of DTs reporting
  }
  // coverage across the feeders a run would touch
  function coverageFor(fids, day, slot) {
    var tot = 0, have = 0;
    fids.forEach(function (f) { tot++; if (slotCoverage(f, day, slot) > 0) have++; });
    var pcts = fids.map(function (f) { return slotCoverage(f, day, slot); }).filter(function (p) { return p > 0; });
    var avg = pcts.length ? Math.round(pcts.reduce(function (a, b) { return a + b; }, 0) / pcts.length) : 0;
    return { feeders: tot, withData: have, avgPct: avg };
  }

  /* --- running an analysis --------------------------------------------
     The review's sixth "fix first": never end an analysis silently. Every
     run ends in a result or a plain sentence saying why there is none. */
  var RUN = null;          // the last completed run
  var runBox = null;       // the setup dialog
  var metricMode = 'off';  // off | vr | lf  — what the canvas paints
  var reportOpen = false;

  // measured demand at a slot, or null when that feeder recorded nothing
  function lfFactor(fid, day, slot) {
    if (slotCoverage(fid, day, slot) === 0) return null;
    var h = hash32('demand|' + fid + '|' + day + '|' + slot);
    return 0.35 + (h % 80) / 100;
  }

  // the feeders a scenario touches, on either side of every change
  function affectedFeeders() {
    var set = {};
    SCEN.changes.forEach(function (c) {
      var n = NODES[c.node];
      if (n && n.feeder) set[n.feeder] = true;
      if (c.from && c.from.feeder) set[c.from.feeder] = true;
      if (c.to && c.to.feeder) set[c.to.feeder] = true;
    });
    return Object.keys(set).filter(function (k) { return NODES[k] && NODES[k].type === 'feeder'; });
  }

  function runAnalysis(kind, day, slot) {
    var factorFor = kind === 'lf' ? function (fid) { return lfFactor(fid, day, slot); } : null;
    resetToBase();
    var real = computeAll(factorFor);
    replay();
    var sim = computeAll(factorFor);
    var aff = affectedFeeders();
    var missing = kind === 'lf'
      ? (aff.length ? aff : feeders11()).filter(function (f) { return slotCoverage(f, day, slot) === 0; })
      : [];
    RUN = {
      kind: kind, day: day, slot: slot, at: new Date(),
      real: real, sim: sim, affected: aff, missing: missing,
      empty: kind === 'lf' && missing.length === (aff.length ? aff.length : feeders11().length)
    };
    metricMode = RUN.empty ? 'off' : kind;
    return RUN;
  }

  function vrOf(map, id) { return map && map.byDT[id] ? map.byDT[id].vr : null; }
  function heatOf(v) { return v == null ? null : v > VR_BAD ? '#F04438' : v > VR_WARN ? '#F79009' : '#17B26A'; }

  /* ===================================================================
     2. GEOMETRY — read off the live diagram
     Card 384 × 396 at y=12. Bus at y=489. Feeder pills at y=557, h=42.
     Expand toggles 32 × 32 at y=647. Children of an expanded feeder at y=879.
     Pill width is content-sized: 12px a character plus 96. Siblings sit 200
     apart. Conductors are 6px #98A2B3, routed orthogonally.
     =================================================================== */
  var G = {
    cardW: 384, cardH: 396, subH: 345,
    pillH: 36, toggle: 28, gap: 200,
    cardTop: 12, busDrop: 81, busToPill: 68, pillToToggle: 48, toggleToChild: 200
  };
  function pillWidth(name) { return Math.max(180, Math.min(420, 12 * name.length + 96)); }
  function isShown(nid) { return PROPS.shown_nodes.indexOf(nid) >= 0; }
  function kidsOf(n) { return (n.children || []).map(function (k) { return NODES[k]; }).filter(Boolean); }

  function nodeBox(n) {
    if (n.type === 'substation') return { w: G.cardW, h: n.id === PROPS.substation_id ? G.cardH : G.subH };
    var extra = (CHANGED[n.id] ? 104 : 0) + (DEAD[n.id] ? 104 : 0);
    return { w: pillWidth(n.name) + extra, h: G.pillH };
  }

  // width of a node's whole subtree, so siblings can be packed
  function measure(n) {
    var b = nodeBox(n);
    if (!isShown(n.id)) return b.w;
    var ks = kidsOf(n);
    if (!ks.length) return b.w;
    var total = 0;
    ks.forEach(function (k, i) { total += measure(k) + (i ? G.gap : 0); });
    return Math.max(b.w, total);
  }

  var LAID = [], EDGES = [], BOUNDS;
  function place(n, cx, top) {
    var b = nodeBox(n);
    var item = { node: n, x: cx - b.w / 2, y: top, w: b.w, h: b.h, cx: cx };
    LAID.push(item);
    var ks = kidsOf(n);
    var hasKids = ks.length > 0;
    // expand toggle, on everything that has children
    if (hasKids) {
      item.toggle = { x: cx - G.toggle / 2, y: top + b.h + G.pillToToggle };
    }
    if (!isShown(n.id) || !hasKids) return item;

    var busY = top + b.h + G.busDrop;
    var childTop = busY + G.busToPill + (n.type === 'feeder' ? G.toggleToChild - G.busToPill : 0);
    if (n.type !== 'substation') childTop = item.toggle.y + G.toggle + 120;

    var total = 0;
    ks.forEach(function (k, i) { total += measure(k) + (i ? G.gap : 0); });
    var cursor = cx - total / 2;
    var centres = [];
    ks.forEach(function (k) {
      var w = measure(k);
      centres.push(cursor + w / 2);
      cursor += w + G.gap;
    });
    item.busY = busY;
    ks.forEach(function (k, i) {
      var child = place(k, centres[i], childTop);
      EDGES.push({ from: item, to: child, busY: busY, cut: false });
    });
    return item;
  }

  function layout() {
    LAID = []; EDGES = [];
    place(NODES[PROPS.substation_id], 0, G.cardTop);
    var b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
    LAID.forEach(function (it) {
      b.x0 = Math.min(b.x0, it.x); b.x1 = Math.max(b.x1, it.x + it.w);
      b.y0 = Math.min(b.y0, it.y);
      b.y1 = Math.max(b.y1, it.y + it.h + (it.toggle ? G.pillToToggle + G.toggle : 0));
    });
    BOUNDS = b;
  }

  /* ===================================================================
     3. MARKUP — Electra's own class strings, verbatim
     =================================================================== */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kv(v) { return v == null ? '—' : (Number(v) / 1000) + ' kV'; }
  function mva(v) { return v == null ? '—' : (Number(v) / 1e6) + ' MVA'; }
  function kva(v) { return v == null ? '—' : (Number(v) / 1000) + ' kVA'; }
  function num(n) { return Number(n).toLocaleString('en-IN'); }
  // the design pads a count to two digits: 03, 00, 14, 2567
  function stat(n) { var v = Number(n) || 0; return v < 10 ? '0' + v : num(v); }

  // a span's conductor and length; over 100 m is flagged, as the review asks
  function spanTag(label, long) {
    return '<div class="h-[26px] px-2 bg-white border rounded inline-flex items-center gap-1 whitespace-nowrap ' +
      (long ? 'border-warning-300 text-warning-700' : 'border-gray-300 text-gray-600') + '">' +
      (long ? '<span class="text-sm font-semibold">!</span>' : '') +
      '<span class="text-sm font-medium">' + label + '</span></div>';
  }

  // Badge, as the design draws it on the conductor
  function flowTag(label) {
    return '<div class="h-8 px-3 bg-success-50 border border-success-200 rounded inline-flex items-center gap-1.5 whitespace-nowrap">' +
      '<span class="w-1.5 h-1.5 rounded-full bg-success-500"></span>' +
      '<span class="text-success-700 text-lg font-medium leading-none">' + label + '</span></div>';
  }

  function statChip(v, muted) {
    return '<div class="w-20 h-[30px] px-2.5 border border-gray-300 rounded shadow-xs flex justify-center items-center">' +
      '<div class="' + (muted ? 'text-gray-400' : 'text-black') + ' text-md tabular-nums">' + v + '</div></div>';
  }

  function statRows(n, live) {
    return STAT_ROWS.map(function (r) {
      return '<div class="flex gap-3 items-center">' +
        '<div class="flex w-6 h-6 items-center justify-center text-gray-700">' + glyph(r[2]) + '</div>' +
        '<div class="flex-grow text-black text-lg font-normal">' + r[0] + '</div>' +
        statChip(live === false ? '\u2014' : stat(n[r[1]]), live === false) + '</div>';
    }).join('');
  }

  var STAT_ROWS = [
    ['33 kV Feeders', 'num_33kv_feeder', 'git-commit'],
    ['11 kV Feeders', 'num_11kv_feeder', 'git-commit'],
    ['33 kV Substations', 'num_busbars', 'substation'],
    ['DREs', 'num_dre', 'pills'],
    ['DTs', 'num_dist_substation', 'welcome-sign-01']
  ];

  function substationCard(n, selected) {
    var rows = STAT_ROWS.map(function (r) {
      return '<div class="flex gap-3 items-center">' +
        '<div class="flex w-6 h-6 items-center justify-center text-gray-700">' + glyph(r[2]) + '</div>' +
        '<div class="flex-grow text-black text-lg font-normal">' + r[0] + '</div>' +
        statChip(stat(n[r[1]])) + '</div>';
    }).join('');
    return '<div data-id="' + n.id + '" class="bg-white border border-gray-300 rounded flex flex-col cursor-pointer shadow-lg' +
      (selected ? ' ring-4 ring-indigo-200 border-indigo-500' : '') + '">' +
      '<div><div class="px-5 py-4 flex gap-6 justify-between items-center">' +
      '<div class="flex flex-col gap-2">' +
      '<div class="text-black text-xl font-semibold text-ellipsis overflow-hidden whitespace-nowrap w-[275px]" title="' + esc(n.name) + '">' + esc(n.name) + '</div>' +
      '<div class="text-black text-lg font-normal">' + kv(n.incoming_voltage) + ' • ' + mva(n.power_rating) + '</div></div>' +
      '<div>' + glyph('dots') + '</div></div>' +
      '<div class="border-y border-gray-300 p-5 flex flex-col gap-4">' + rows + '</div></div>' +
      '<button type="button" data-toggle="' + n.id + '" class="px-5 py-4 flex flex-col justify-center items-center focus:outline-none">' +
      '<div class="text-gray-600 text-lg font-semibold">' + (isShown(n.id) ? 'Hide' : 'Show') + '</div></button></div>';
  }

  function feederPill(n, selected) {
    return '<div data-id="' + n.id + '" class="w-full h-9 p-1 pl-3 bg-white border ' +
      (selected ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-gray-300') +
      ' inline-flex gap-2 items-center justify-between cursor-pointer rounded shadow-xs">' +
      '<div class="text-black text-lg font-medium text-ellipsis overflow-hidden whitespace-nowrap" title="' + esc(n.name) + '">' + esc(n.name) + '</div>' +
      '<div class="px-2 py-0.5 border border-gray-300 rounded text-black text-sm font-semibold flex items-center whitespace-nowrap">' +
      kv(n.voltage || n.incoming_voltage || 11000) + '</div></div>';
  }

  function stateChips(n) {
    var out = '';
    var ch = CHANGED[n.id];
    if (ch) {
      out += '<span class="px-2 py-0.5 border rounded text-sm font-semibold whitespace-nowrap ' +
        CHANGE_STYLE[ch].chip + '">' + CHANGE_STYLE[ch].label + '</span>';
    }
    if (DEAD[n.id]) {
      out += '<span class="px-2 py-0.5 border border-gray-300 bg-gray-100 rounded text-sm font-semibold text-gray-500 whitespace-nowrap">No supply</span>';
    }
    return out;
  }

  function assetPill(n, selected) {
    var tag = n.type === 'pole' ? 'Pole' : kv(n.incoming_voltage) + '/' + (Number(n.outgoing_voltage) >= 1000 ? kv(n.outgoing_voltage) : n.outgoing_voltage + 'V');
    var ch = CHANGED[n.id], dead = DEAD[n.id];
    var ring = selected ? 'ring-2 ring-indigo-200' : '';
    var bs = ch ? ' style="border-color:' + CHANGE_STYLE[ch].colour + ';border-width:2px"' : '';
    var pickable = pick && pick.kind === 'relink' && n.type === 'pole' && n.id !== NODES[pick.node].parent && !DEAD[n.id];
    return '<div data-id="' + n.id + '"' + (pickable ? ' data-pick="' + n.id + '"' : '') + bs +
      ' class="w-full h-9 p-1 pl-3 border inline-flex gap-2 items-center justify-between cursor-pointer rounded shadow-xs ' +
      (dead ? 'bg-gray-50 ' : 'bg-white ') +
      (ch ? '' : selected ? 'border-indigo-500 ' : 'border-gray-300 ') + ring +
      (pickable ? ' outline outline-2 outline-offset-2 outline-brand-400' : '') + '">' +
      '<div class="text-lg font-medium text-ellipsis overflow-hidden whitespace-nowrap ' + (dead ? 'text-gray-400' : 'text-black') +
      '" title="' + esc(n.name) + '">' + esc(n.name) + '</div>' +
      '<div class="flex items-center gap-1.5 shrink-0">' + stateChips(n) +
      '<div class="px-2 py-0.5 border border-gray-300 rounded text-black text-sm font-semibold flex items-center whitespace-nowrap">' + tag + '</div>' +
      '</div></div>';
  }

  function toggleBtn(nid) {
    var open = isShown(nid);
    return '<button type="button" data-toggle="' + nid + '" class="border border-gray-300 rounded w-7 h-7 flex justify-center items-center bg-white shadow-xs">' +
      (open ? glyph('minus') : glyph('plus')) + '</button>';
  }

  function glyph(name) {
    var s = 'stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    var m = {
      plus: '<svg viewBox="0 0 24 24" class="w-4 h-4" ' + s + '><path d="M12 5v14M5 12h14"/></svg>',
      download: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 3v11m0 0 4-4m-4 4-4-4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
      minus: '<svg viewBox="0 0 24 24" class="w-4 h-4" ' + s + '><path d="M5 12h14"/></svg>',
      dots: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>',
      'git-commit': '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="12" cy="12" r="3.2"/><path d="M12 2v6.8M12 15.2V22"/></svg>',
      substation: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3"/></svg>',
      pills: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></svg>',
      'welcome-sign-01': '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 8V6M17 8V6M7 17v2M17 17v2"/></svg>',
      edit: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>',
      configure: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="18" r="2" fill="currentColor"/></svg>',
      add: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 5v14M5 12h14"/></svg>',
      detach: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M9 17H7A5 5 0 017 7h2M15 7h2a5 5 0 010 10h-2M8 12h8"/></svg>',
      network: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M12 11l-6 6M12 11l6 6"/></svg>',
      menu: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
      pin: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 21s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z"/><circle cx="12" cy="11" r="2"/></svg>',
      navigate: '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px]" ' + s + '><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>',
      hierarchy: '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px]" ' + s + '><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v3M5 16v-2h14v2"/></svg>',
      compare: '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px]" ' + s + '><circle cx="9" cy="9" r="4"/><circle cx="15" cy="15" r="4"/></svg>',
      panel: '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px]" ' + s + '><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16M17 9h1M17 13h1"/></svg>',
      /* the rail, read off the live canvas */
      sparkles: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M11 3l1.5 4.1L16.6 8.6 12.5 10 11 14.1 9.5 10 5.4 8.6 9.5 7.1z"/><path d="M18 14l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
      'map-pin': '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 21s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
      sliders: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 7h7M15 7h5M4 12h3M11 12h9M4 17h9M17 17h3"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="17" r="2"/></svg>',
      clipboard: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M9 4H7a2 2 0 00-2 2v13a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2h-2"/><rect x="9" y="2" width="6" height="4" rx="1"/></svg>',
      board: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M8 15l3.5-4 2.5 2.6L17 9"/></svg>',
      book: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>',
      archive: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="3" y="3.5" width="18" height="4.5" rx="1"/><path d="M5 8v11a1 1 0 001 1h12a1 1 0 001-1V8M10 12h4"/></svg>',
      users: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.2 6-5.2s6 1.9 6 5.2"/><path d="M16.5 5.3a3.2 3.2 0 010 5.6M18 14.8c1.9.6 3 2.1 3 4.2"/></svg>',
      scissors: '<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" ' + s + '><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M8.1 8.1L20 20"/></svg>',
      'arrow-right': '<svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" ' + s + '><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
      undo: '<svg viewBox="0 0 24 24" class="w-4 h-4" ' + s + '><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/></svg>',
      list: '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px]" ' + s + '><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
      layers: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5M3 17l9 5 9-5"/></svg>',
      zin: '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px]" ' + s + '><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg>',
      zout: '<svg viewBox="0 0 24 24" class="w-[18px] h-[18px]" ' + s + '><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8 11h6"/></svg>',
      bolt: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>'
    };
    return m[name] || '';
  }

  /* ===================================================================
     4. THE CANVAS — one SVG, nodes in foreignObject, orthogonal paths
     =================================================================== */
  var cam = { x: 0, y: 0, k: 1 };
  var selected = null;
  var view = 'network';     // network | sld
  var byFeeder = true;      // one colour per feeder (review: Link, high)
  var showSpans = false;    // conductor type and length on each span (review: Feeder segment, high)
  var query = '', results = [];

  function edgePath(e) {
    var px = e.from.cx, py = e.from.y + e.from.h - 19;
    var cx = e.to.cx, cy = e.to.node.type === 'substation' ? e.to.y + 32 : e.to.y + e.to.h / 2;
    return 'M' + px + ',' + py + ' L' + px + ',' + e.busY + ' L' + cx + ',' + e.busY + ' L' + cx + ',' + cy;
  }

  function renderCanvas() {
    layout();
    var pos = {};
    LAID.forEach(function (it) { pos[it.node.id] = it; });
    var pad = 100;
    var vb = [BOUNDS.x0 - pad, BOUNDS.y0 - 50, (BOUNDS.x1 - BOUNDS.x0) + pad * 2, (BOUNDS.y1 - BOUNDS.y0) + 120];
    // conductors first, then every tag on top of them, so no run crosses a badge
    var tags = [];
    var paths = EDGES.map(function (e) {
      var tag = '';
      var tt = e.to.node.type;
      var v = (tt === 'feeder' || tt === 'substation') ? (e.to.node.voltage || e.to.node.incoming_voltage) : null;
      if (v) {
        var label = kv(v);
        var tw = Math.round(9.5 * label.length) + 34;
        var tx = (e.from.cx + e.to.cx) / 2 - tw / 2, ty = e.busY - 16;
        tags.push('<foreignObject x="' + tx + '" y="' + ty + '" width="' + tw + '" height="32">' + flowTag(label) + '</foreignObject>');
      }
      if (showSpans && (tt === 'pole' || tt === 'dist_substation') && e.to.node.span_length) {
        var sl = e.to.node.conductor + ' · ' + e.to.node.span_length + ' m';
        var sw = Math.round(8 * sl.length) + 24;
        tags.push('<foreignObject x="' + (e.to.cx - sw / 2) + '" y="' + (e.to.y - 40) + '" width="' + sw + '" height="26">' +
          spanTag(sl, e.to.node.span_length > 100) + '</foreignObject>');
      }
      var id = e.to.node.id, cls = 'sld-edge', col = colourOf(e.to.node);
      if (CUT[id]) { cls += ' is-cut'; col = null; }
      else if (DEAD[id]) { cls += ' is-dead'; col = null; }
      else if (CHANGED[id] === 'relink') { cls += ' is-new'; col = CHANGE_STYLE.relink.colour; }
      return '<path d="' + edgePath(e) + '" class="' + cls + '"' +
        (col ? ' style="stroke:' + col + '"' : '') + '></path>' + tag;
    }).join('') + tags.join('');
    var fos = LAID.map(function (it) {
      var n = it.node, inner;
      if (n.type === 'substation') inner = substationCard(n, selected === n.id);
      else if (n.type === 'feeder') inner = feederPill(n, selected === n.id);
      else inner = assetPill(n, selected === n.id);
      var out = '<g><foreignObject id="' + n.id + '" x="' + it.x + '" y="' + it.y + '" width="' + it.w + '" height="' + it.h + '">' + inner + '</foreignObject>';
      if (it.toggle && n.type !== 'substation') {
        var sc = colourOf(n);
        out += '<g><path d="M' + it.cx + ',' + (it.y + it.h) + ' L' + it.cx + ',' + it.toggle.y + '" class="sld-edge"' +
          (sc ? ' style="stroke:' + sc + '"' : '') + '></path></g>' +
          '<foreignObject x="' + it.toggle.x + '" y="' + it.toggle.y + '" width="' + G.toggle + '" height="' + G.toggle + '">' + toggleBtn(n.id) + '</foreignObject>';
      }
      return out + metricBadge(it) + '</g>';
    }).join('');
    return '<svg viewBox="' + vb.join(',') + '" width="' + vb[2] + '" height="' + vb[3] + '">' +
      paths + changeOverlay(pos) + fos + '</svg>';
  }

  /* review, the first fix asked for: "Make every change visible on the
     diagram. One style per change type with a legend; a dashed ghost of the
     old connection; a marker at each cut; a Moved: A -> B label." */
  function markFO(cx, y, label, kind) {
    var st = CHANGE_STYLE[kind] || CHANGE_STYLE.edit;
    var w = Math.round(8.2 * label.length) + 46;
    return '<foreignObject x="' + (cx - w / 2) + '" y="' + y + '" width="' + w + '" height="34">' +
      '<div class="h-8 px-3 inline-flex items-center gap-1.5 rounded border whitespace-nowrap shadow-xs ' + st.chip + '">' +
      (kind === 'unlink' ? glyph('scissors') : kind === 'relink' ? glyph('arrow-right') : '') +
      '<span class="text-sm font-semibold">' + esc(label) + '</span></div></foreignObject>';
  }

  function shortName(s) { return s && s.length > 22 ? s.slice(0, 21) + '\u2026' : (s || ''); }

  function changeOverlay(pos) {
    if (!SCEN.id) return '';
    var out = '';
    SCEN.changes.forEach(function (c) {
      var node = pos[c.node];
      if (c.type === 'relink') {
        var from = pos[c.from.parent];
        if (from && node) {
          var x1 = from.cx, y1 = from.y + from.h, x2 = node.cx, y2 = node.y + node.h / 2;
          var midY = y1 + 70;
          out += '<path d="M' + x1 + ',' + y1 + ' L' + x1 + ',' + midY + ' L' + x2 + ',' + midY + ' L' + x2 + ',' + y2 + '" class="sld-ghost"></path>';
          out += markFO(x1, y1 + 14, 'Was here', 'edit');
        }
        if (node) {
          var crossed = c.from.feeder !== c.to.feeder;
          out += markFO(node.cx, node.y - 48,
            crossed ? 'Moved: ' + shortName(c.from.feederName) + ' \u2192 ' + shortName(c.to.feederName)
                    : 'Moved from ' + c.from.parentName, 'relink');
        }
      } else if (c.type === 'unlink' && node) {
        out += markFO(node.cx, node.y - 48,
          'Cut \u00b7 ' + c.stats.dts + ' DTs, ' + kva(c.stats.kva) + ' off supply', 'unlink');
      } else if (c.type === 'edit' && node) {
        out += markFO(node.cx, node.y - 48, 'Edited', 'edit');
      }
    });
    return out;
  }

  /* -------------------------------------------------------------------
     SEARCH — review, high: "There is no search inside the SLD canvas. To
     find a DT the user must expand feeders and pan around." The fix asked
     for is search that expands the right feeder and centres the asset.
     ------------------------------------------------------------------- */
  var TYPE_LABEL = { substation: 'Substation', feeder: 'Feeder', pole: 'Pole', dist_substation: 'DT' };
  var TYPE_RANK = { substation: 0, feeder: 1, pole: 2, dist_substation: 3 };

  function searchNodes(q) {
    q = String(q || '').trim().toLowerCase();
    if (q.length < 2) return [];
    var hits = [];
    for (var k in NODES) {
      var n = NODES[k];
      var hay = (n.name + ' ' + (n.asset_code || '') + ' ' + (n.internal_id || '')).toLowerCase();
      if (hay.indexOf(q) >= 0) hits.push(n);
    }
    hits.sort(function (a, b) {
      var ap = a.name.toLowerCase().indexOf(q) === 0 ? 0 : 1;
      var bp = b.name.toLowerCase().indexOf(q) === 0 ? 0 : 1;
      if (ap !== bp) return ap - bp;
      if (TYPE_RANK[a.type] !== TYPE_RANK[b.type]) return TYPE_RANK[a.type] - TYPE_RANK[b.type];
      return a.name.localeCompare(b.name);
    });
    return { total: hits.length, items: hits.slice(0, 10) };
  }

  function ancestors(nid) {
    var out = [], cur = NODES[nid];
    while (cur && cur.parent) { out.unshift(cur.parent); cur = NODES[cur.parent]; }
    return out;
  }

  // open an asset: expand everything above it, select it, centre it
  function reveal(nid) {
    if (!NODES[nid]) return;
    view = 'sld';
    ancestors(nid).forEach(function (a) { if (!isShown(a)) PROPS.shown_nodes.push(a); });
    selected = nid;
    panelTab = 'Summary';
    query = ''; results = [];
    render();
    requestAnimationFrame(function () { centreOn(nid); });
  }

  function centreOn(nid) {
    var c = document.getElementById('canvas');
    var it = null;
    for (var i = 0; i < LAID.length; i++) if (LAID[i].node.id === nid) { it = LAID[i]; break; }
    if (!c || !it || !BOUNDS) return;
    cam.k = 0.8;
    var vbx = BOUNDS.x0 - 100, vby = BOUNDS.y0 - 50;
    cam.x = c.clientWidth / 2 - (it.cx - vbx) * cam.k;
    cam.y = c.clientHeight / 2 - (it.y + it.h / 2 - vby) * cam.k;
    applyCam();
  }

  function searchResults() {
    if (!results || !results.items || !results.items.length) {
      return query.trim().length >= 2
        ? '<div class="absolute right-0 top-11 z-40 w-[28rem] bg-white border border-gray-200 rounded shadow-lg px-4 py-3 text-sm text-gray-500">No asset matches "' + esc(query) + '"</div>'
        : '';
    }
    var rows = results.items.map(function (n) {
      var f = n.feeder && NODES[n.feeder] ? NODES[n.feeder].name : (n.type === 'feeder' ? null : '');
      var ctx = f ? 'on ' + f : (NODES[n.parent] ? 'in ' + NODES[n.parent].name : '');
      return '<button type="button" data-find="' + n.id + '" class="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-50 text-left">' +
        '<span class="shrink-0 px-2 py-0.5 rounded border border-gray-300 text-xs font-semibold text-gray-600">' + TYPE_LABEL[n.type] + '</span>' +
        '<span class="min-w-0 flex-1"><span class="block text-sm text-gray-900 truncate">' + esc(n.name) + '</span>' +
        (ctx ? '<span class="block text-xs text-gray-500 truncate">' + esc(ctx) + '</span>' : '') + '</span>' +
        (n.asset_code ? '<span class="shrink-0 text-xs text-gray-400 tabular-nums">' + n.asset_code + '</span>' : '') +
        '</button>';
    }).join('');
    var more = results.total > results.items.length
      ? '<div class="px-4 py-2 border-t border-gray-200 text-xs text-gray-500">Showing 10 of ' + num(results.total) + ' matches</div>' : '';
    return '<div class="absolute right-0 top-11 z-40 w-[28rem] bg-white border border-gray-200 rounded shadow-lg overflow-hidden">' +
      '<div class="max-h-80 overflow-auto py-1">' + rows + '</div>' + more + '</div>';
  }

  // review: "No legend for line colours" (medium) and "Colour each feeder
  // differently, label feeder names on the lines" (high)
  /* --- the Layers section: what the drawing's colours mean, and the two
         things that change them. In the EDGE bar this is a tab, not a
         floating panel. --- */
  function layersSection() {
    var seen = {}, order = [];
    LAID.forEach(function (it) {
      var f = feederOf(it.node);
      if (f && !seen[f]) { seen[f] = true; order.push(f); }
    });
    var feeders = order.map(function (f) {
      var n = NODES[f];
      return '<button type="button" data-find="' + f + '" class="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-100 text-left w-full">' +
        '<span class="w-5 h-1.5 rounded-full shrink-0" style="background:' + (byFeeder ? FEEDER_COLOUR[f] : 'var(--sld-conductor)') + '"></span>' +
        '<span class="text-sm text-gray-700 truncate flex-1" title="' + esc(n.name) + '">' + esc(n.name) + '</span>' +
        '<span class="text-xs text-gray-400 shrink-0">' + kv(n.voltage) + '</span></button>';
    }).join('');

    var keyRow = function (colour, dash, label) {
      return '<div class="flex items-center gap-2 px-2 py-1"><svg width="22" height="8" class="shrink-0">' +
        '<line x1="1" y1="4" x2="21" y2="4" stroke="' + colour + '" stroke-width="4"' + (dash ? ' stroke-dasharray="5 4"' : '') + ' /></svg>' +
        '<span class="text-sm text-gray-700">' + label + '</span></div>';
    };
    var changes = SCEN.id
      ? keyRow(CHANGE_STYLE.relink.colour, false, 'Re-linked \u2014 new connection') +
        keyRow('#D0D5DD', true, 'Was here \u2014 old connection') +
        keyRow(CHANGE_STYLE.unlink.colour, true, 'Cut') +
        keyRow('#D0D5DD', true, 'No supply') +
        '<div class="flex items-center gap-2 px-2 py-1"><span class="w-[22px] h-2 rounded shrink-0" style="background:' +
        CHANGE_STYLE.edit.colour + '"></span><span class="text-sm text-gray-700">Edited</span></div>'
      : '<div class="px-2 py-1 text-sm text-gray-400">No scenario open</div>';
    var thresholds = (RUN && metricMode !== 'off')
      ? keyRow('#17B26A', false, 'Under ' + VR_WARN + '%') + keyRow('#F79009', false, VR_WARN + '\u2013' + VR_BAD + '%') +
        keyRow('#F04438', false, 'Over ' + VR_BAD + '%')
      : '<div class="px-2 py-1 text-sm text-gray-400">No analysis on the canvas</div>';

    var sw = function (on, act, label) {
      return '<button type="button" data-act="' + act + '" class="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-gray-100 text-left">' +
        '<span class="w-8 h-5 rounded-full shrink-0 relative transition-colors ' + (on ? 'bg-brand-600' : 'bg-gray-200') + '">' +
        '<span class="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-xs transition-all ' + (on ? 'left-3.5' : 'left-0.5') + '"></span></span>' +
        '<span class="text-sm text-gray-700">' + label + '</span></button>';
    };

    var col = function (title, body) {
      return '<div><div class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">' + title + '</div>' + body + '</div>';
    };
    return sectionHeader('Layers', 'What the colours on the drawing mean') +
      '<div class="p-4 grid grid-cols-3 gap-4">' +
      col('Feeders', '<div class="max-h-44 overflow-auto">' + (feeders || '<div class="px-2 py-1 text-sm text-gray-400">Nothing drawn yet</div>') + '</div>') +
      col('Changes', changes) +
      col('Voltage drop', thresholds + '<div class="pt-2 border-t border-gray-200 mt-2">' +
        sw(byFeeder, 'by-feeder', 'Colour by feeder') + sw(showSpans, 'spans', 'Conductor and length') + '</div>') +
      '</div>';
  }

  /* ===================================================================
     4b. NETWORK VIEW — nested jurisdiction boxes on the same PanZoom canvas
     =================================================================== */
  /* ===================================================================
     4b. NETWORK VIEW — a card per substation in the chosen scope.
     Electra nests Zone / Circle / Division / Subdivision as boxes on the
     artboard; here that selection is Atmos's jurisdiction widget instead
     (src/app/components/pages/MapViewPage.tsx), so the canvas carries only
     the cards. This is the one place the base leaves Electra on purpose.
     =================================================================== */
  var jsel = { zone: '', circle: '', division: '', subdivision: '' };
  var jurOpen = false, jsOpen = null, jsQuery = '';
  var JS_FIELDS = [['zone', 'Zone'], ['circle', 'Circle'], ['division', 'Division'], ['subdivision', 'Subdivision']];

  function zoneNodes() { return [JURIS]; }
  function circleNodes() {
    var z = zoneNodes().filter(function (n) { return !jsel.zone || n.name === jsel.zone; });
    return z.reduce(function (a, n) { return a.concat(n.children || []); }, []);
  }
  function divisionNodes() {
    return circleNodes().filter(function (n) { return !jsel.circle || n.name === jsel.circle; })
      .reduce(function (a, n) { return a.concat(n.children || []); }, []);
  }
  function subdivisionNodes() {
    return divisionNodes().filter(function (n) { return !jsel.division || n.name === jsel.division; })
      .reduce(function (a, n) { return a.concat(n.children || []); }, []);
  }
  function optionsFor(key) {
    var list = key === 'zone' ? zoneNodes() : key === 'circle' ? circleNodes()
      : key === 'division' ? divisionNodes() : subdivisionNodes();
    return list.map(function (n) { return n.name; });
  }
  // every substation inside the current scope
  function scopeSubstations() {
    return subdivisionNodes()
      .filter(function (n) { return !jsel.subdivision || n.name === jsel.subdivision; })
      .reduce(function (a, n) { return a.concat(n.items || []); }, []);
  }
  function scopeLabel() {
    return jsel.subdivision || jsel.division || jsel.circle || jsel.zone || 'All jurisdictions';
  }

  /* --- the widget itself: Atmos's pill, and its attached popover --- */
  function jurisPill() {
    return '<button type="button" data-act="juris" title="Change jurisdiction" ' +
      'class="absolute left-6 top-6 z-30 h-11 w-[232px] px-3 bg-white rounded shadow-lg flex items-center gap-2 text-left">' +
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" class="shrink-0"><path d="M12 21s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z" stroke="#667085" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="11" r="2" stroke="#667085" stroke-width="1.6"/></svg>' +
      '<span class="flex flex-col flex-1 min-w-0 leading-tight">' +
      '<span class="text-2xs font-semibold text-gray-400 tracking-wide">Jurisdiction</span>' +
      '<span class="text-sm font-medium text-gray-900 truncate">' + esc(scopeLabel()) + '</span></span>' +
      '<svg width="11" height="11" viewBox="0 0 12 12" class="shrink-0 ml-0.5' + (jurOpen ? ' rotate-180' : '') + '">' +
      '<path d="M2 4 L6 8 L10 4" stroke="#98A2B3" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>';
  }

  // search-first select, as Atmos's SearchSelect behaves
  function searchSelect(key, label, value) {
    var opts = optionsFor(key);
    var open = jsOpen === key;
    var trigger = '<button type="button" data-js="' + key + '" ' +
      'class="w-full h-11 px-3 rounded border bg-white flex items-center justify-between gap-2 text-left ' +
      (open ? 'border-gray-400 shadow-ring-gray' : 'border-gray-300 shadow-xs') + '">' +
      '<span class="truncate text-md ' + (value ? 'text-gray-900' : 'text-gray-400') + '">' + esc(value || 'Select…') + '</span>' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" class="shrink-0"><circle cx="11" cy="11" r="7" stroke="#667085" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="#667085" stroke-width="2" stroke-linecap="round"/></svg>' +
      '</button>';
    if (!open) return trigger;
    return '<div class="relative">' +
      '<div class="w-full h-11 px-3 rounded border border-gray-400 bg-white shadow-ring-gray flex items-center gap-2">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" class="shrink-0"><circle cx="11" cy="11" r="7" stroke="#667085" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="#667085" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="js-q" autocomplete="off" placeholder="Search ' + label + '…" value="' + esc(jsQuery) + '" ' +
      'class="flex-1 min-w-0 border-0 outline-none text-md text-gray-900 bg-transparent"></div>' +
      '<div id="js-list" class="absolute left-0 top-12 z-50 w-full max-h-52 overflow-auto bg-white border border-gray-200 rounded shadow-lg py-1">' +
      jsListHTML(key) + '</div></div>';
  }

  function jsListHTML(key) {
    var q = jsQuery.trim().toLowerCase();
    var value = jsel[key];
    var opts = optionsFor(key).filter(function (o) { return !q || o.toLowerCase().indexOf(q) >= 0; });
    if (!opts.length) return '<div class="px-3 py-2 text-md text-gray-400">No match</div>';
    return opts.map(function (o) {
      return '<button type="button" data-jsval="' + key + '|' + esc(o) + '" class="w-full px-3 py-2 flex items-center gap-2 hover:bg-gray-100 text-left">' +
        '<span class="flex-1 truncate text-md text-gray-900">' + esc(o) + '</span>' +
        (o === value ? '<span class="text-brand-600 text-md">\u2713</span>' : '') + '</button>';
    }).join('');
  }

  function jurisPopover() {
    if (!jurOpen) return '';
    var fields = JS_FIELDS.map(function (f) {
      return '<div class="flex flex-col gap-1">' +
        '<label class="text-xs font-semibold text-gray-700">' + f[1] + '</label>' +
        searchSelect(f[0], f[1], jsel[f[0]]) + '</div>';
    }).join('');
    return '<div class="absolute left-6 top-[4.75rem] z-40 w-[460px] bg-white border border-gray-200 rounded shadow-lg overflow-visible">' +
      '<div class="px-4 py-3 border-b border-gray-200 flex items-start justify-between gap-3">' +
      '<div class="flex flex-col gap-0.5"><span class="text-sm font-bold text-gray-900">Jurisdiction</span>' +
      '<span class="text-xs text-gray-500">Set the area this network view covers</span></div>' +
      '<button type="button" data-act="juris-close" class="w-6 h-6 rounded border border-gray-300 bg-white text-gray-500 grid place-items-center">✕</button></div>' +
      '<div class="px-4 py-3 grid grid-cols-2 gap-3">' + fields + '</div>' +
      '<div class="px-4 py-3 border-t border-gray-200 flex justify-end gap-2">' +
      '<button type="button" data-act="juris-clear" class="h-9 px-3.5 rounded border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-100">Clear</button>' +
      '<button type="button" data-act="juris-close" class="h-9 px-3.5 rounded bg-gray-900 text-white text-sm font-semibold">Apply</button>' +
      '</div></div>';
  }

  function networkCard(s) {
    var g = s.live ? NODES[PROPS.substation_id] : null;
    return '<div class="w-96 bg-white rounded flex flex-col shadow-lg border-4 ' +
      (s.live ? 'border-indigo-500' : 'border-transparent') + '">' +
      '<div class="px-5 py-4 flex gap-6 justify-between items-center"><div class="flex flex-col gap-2">' +
      '<div class="text-black text-xl font-semibold text-ellipsis overflow-hidden whitespace-nowrap w-[275px]" title="' + esc(s.name) + '">' + esc(s.name) + '</div>' +
      '<div class="text-black text-lg font-normal">' + s.kv + ' kV • ' + s.mva + ' MVA</div></div>' +
      '<div>' + glyph('dots') + '</div></div>' +
      '<div class="border-y border-gray-300 p-5 flex flex-col gap-4">' + statRows(g || {}, !!s.live) + '</div>' +
      (s.live
        ? '<button type="button" data-open-sld="1" class="px-5 py-4 flex flex-col justify-center items-center"><div class="text-gray-600 text-lg font-semibold">Show</div></button>'
        : '<div class="px-5 py-4 flex flex-col justify-center items-center"><div class="text-gray-300 text-lg font-semibold">Show</div></div>') +
      '</div>';
  }

  function networkGrid() {
    var list = scopeSubstations();
    return '<div class="flex flex-wrap gap-6 p-6 pt-24">' +
      (list.length ? list.map(networkCard).join('')
        : '<div class="text-md text-gray-500">No substation in this jurisdiction.</div>') + '</div>';
  }

  /* ===================================================================
     5. SHELL — Electra's chrome around it
     =================================================================== */
  var RAIL = ['sparkles', 'map-pin', 'sliders', 'clipboard', 'board', 'book', 'archive', 'users', 'bolt'];

  function sidebar() {
    var NAV = { 1: { act: 'to-map', title: 'Map View', on: view === 'map' },
                4: { act: 'to-network', title: 'Network View', on: view === 'network' || view === 'sld' },
                6: { act: 'to-report', title: 'Report', on: view === 'report' } };
    var slots = RAIL.map(function (g, i) {
      var nav = NAV[i];
      return '<button type="button"' + (nav ? ' data-act="' + nav.act + '" title="' + nav.title + '"' : ' disabled') +
        ' class="w-10 h-10 rounded grid place-items-center ' +
        (nav ? (nav.on ? 'bg-indigo-25 text-indigo-500' : 'text-gray-600 hover:bg-gray-100') : 'text-gray-400') +
        '">' + glyph(g) + '</button>';
    }).join('');
    return '<aside class="w-16 shrink-0 bg-white border-r border-gray-300 flex flex-col items-center gap-0.5 py-3">' +
      '<div class="w-9 h-9 rounded bg-gray-900 text-white grid place-items-center mb-3">' + glyph('bolt') + '</div>' +
      slots +
      '<div class="mt-auto w-9 h-9 rounded-full bg-gray-900 text-white grid place-items-center text-xs font-bold">MU</div></aside>';
  }

  /* ===================================================================
     EXPORT — the map plate as a PNG or JPEG, offered beside the search.
     The sheet it produces carries the DISCOM name and the date across the
     top and the EDGE mark at the foot; map.js builds it.
     =================================================================== */
  var expOpen = false, expBusy = '', expNote = '';

  /* The tenant this inventory belongs to. The model carries no utility name
     of its own, so this is read from the signed-in account in the report
     (amrita@jvvnl.in) and stated once, here, to be changed in one place. */
  var DISCOM = 'JVVNL';

  function exportControl() {
    var item = function (act, label, sub2) {
      var busy = expBusy === act.slice(4);
      return '<button type="button" data-act="' + act + '"' + (expBusy ? ' disabled' : '') +
        ' class="w-full text-left px-3 py-2 rounded ' +
        (expBusy ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100') + '">' +
        '<span class="block text-sm font-medium text-gray-900">' + label + (busy ? '\u2026' : '') + '</span>' +
        '<span class="block text-xs text-gray-500">' + sub2 + '</span></button>';
    };
    return '<div class="relative" data-exp>' +
      '<button type="button" data-act="exp-menu" title="Export the map as an image" ' +
      'class="w-9 h-9 rounded grid place-items-center ' +
      (expOpen ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-100') + '">' +
      glyph('download') + '</button>' +
      (expOpen ?
        '<div class="absolute right-0 top-11 z-50 w-64 bg-white border border-gray-200 rounded shadow-lg p-1">' +
        '<div class="px-3 pt-2 pb-1 text-xs font-bold uppercase tracking-wider text-gray-500">Export map</div>' +
        item('exp-png', 'PNG', 'Lossless, best for reports') +
        item('exp-jpg', 'JPEG', 'Smaller file, best for email') +
        (expNote ? '<div class="mt-1 px-3 py-2 border-t border-gray-200 text-xs text-gray-600">' +
          esc(expNote) + '</div>' : '') +
        '</div>' : '') + '</div>';
  }

  function doExport(fmt) {
    if (expBusy) return;
    expBusy = fmt; expNote = ''; render();

    var done = function (note) {
      expBusy = ''; expNote = note || '';
      if (!note) expOpen = false;
      render();
    };
    var at = new Date();
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var name = 'electra-map-' + at.getFullYear() + p2(at.getMonth() + 1) + p2(at.getDate()) +
               '.' + (fmt === 'jpg' ? 'jpg' : 'png');

    /* inside a published artifact a page cannot start a download itself; the
       downloads capability asks the viewer instead. Opened straight from a
       file there is no runtime at all, and an anchor is the right answer. */
    var hosted = !!(window.claude && typeof window.claude.use === 'function');

    Promise.resolve(hosted ? window.claude.use('downloads') : null)
      .then(function (dl) {
        return window.ELECTRA_MAP.exportImage(fmt, { discom: DISCOM, title: 'Map View', date: at })
          .then(function (blob) { return { dl: dl, blob: blob }; });
      })
      .then(function (r) {
        if (r.dl) return r.dl.save({ filename: name, data: r.blob }).then(function () { done(''); });
        if (hosted) { done('Saving files is not available in this view.'); return; }
        var u = URL.createObjectURL(r.blob);
        var a = document.createElement('a');
        a.href = u; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 10000);
        done('');
      })
      .catch(function (e) {
        var code = e && e.code;
        if (code === 'declined') { done(''); return; }
        if (code === 'host_unavailable' || code === 'unavailable') {
          done('This view cannot save files. Open the page in a browser to export.'); return;
        }
        if (code === 'rate_limited') { done('A download is already waiting. Try again in a moment.'); return; }
        if (code === 'too_large') { done('That image is too large for this destination.'); return; }
        done((e && e.message) || 'The export failed.');
      });
  }

  function header() {
    return '<header class="flex justify-between gap-6 bg-white p-1 border-b border-gray-300 shrink-0 items-center">' +
      '<div class="flex items-center gap-2 pl-2">' +
      '<button type="button" class="w-9 h-9 rounded grid place-items-center text-gray-600 hover:bg-gray-100">' + glyph('menu') + '</button>' +
      '<h1 class="text-2xl font-medium leading-8">' +
      (view === 'sld' ? esc(NODES[PROPS.substation_id].name)
        : view === 'map' ? 'Map View'
        : view === 'report' ? 'Report'
        : 'Network View') + '</h1></div>' +
      (view === 'report' ? '<div class="pr-2"></div>' :
      '<div class="inline-flex items-center gap-2 pr-2">' +
      '<div class="relative"><input id="q" type="search" placeholder="Search a DT, pole, feeder or substation" value="' + esc(query) + '" ' +
      'autocomplete="off" class="h-10 w-96 max-w-[40vw] px-3 border border-gray-300 rounded text-sm outline-none focus:border-brand-400 focus:shadow-ring-brand">' +
      '<div id="qr">' + searchResults() + '</div></div>' +
      (view === 'map' ? exportControl() : '') +
      '<button type="button" title="Network directory" class="w-9 h-9 rounded grid place-items-center text-gray-600 hover:bg-gray-100">' + glyph('pin') + '</button>' +
      '</div>') + '</header>';
  }

  /* ===================================================================
     THE CONTROL BAR — the EDGE dock used across Atmos and Indus:
     one card with an inline expanded panel on top, a status stripe, and a
     main row of labelled icon tools. Camera and zoom live inside View, so
     they cost one slot rather than four.
     =================================================================== */
  var barTab = null;   // null | 'view' | 'layers'

  function sectionHeader(title, sub) {
    return '<div class="px-4 py-3 border-b border-gray-200 flex items-start justify-between gap-3">' +
      '<div><div class="text-sm font-bold text-gray-900">' + title + '</div>' +
      '<div class="text-xs text-gray-500 mt-0.5">' + sub + '</div></div>' +
      '<button type="button" data-act="bar-close" class="w-6 h-6 rounded border border-gray-300 text-gray-500 grid place-items-center">\u2715</button></div>';
  }

  function viewSection() {
    var tool = function (act, icon, label, on, dis) {
      return '<button type="button" ' + (dis ? 'disabled ' : 'data-act="' + act + '" ') +
        'class="h-9 px-2.5 rounded border flex items-center gap-2 ' +
        (dis ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
             : on ? 'border-indigo-500 bg-indigo-25 text-indigo-500' : 'border-gray-300 text-gray-700 hover:bg-gray-100') + '">' +
        glyph(icon) + '<span class="text-sm font-medium">' + label + '</span></button>';
    };
    var col = function (title, body) {
      return '<div><div class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">' + title + '</div>' +
        '<div class="grid grid-cols-2 gap-1.5">' + body + '</div></div>';
    };
    return sectionHeader('View and camera', 'Pan, zoom and recentre the drawing') +
      '<div class="p-4 grid grid-cols-2 gap-4">' +
      col('Zoom', tool('zi', 'zin', 'Zoom in') + tool('zo', 'zout', 'Zoom out')) +
      col('Focus', tool('move', 'navigate', 'Pan', true) + tool('recenter', 'hierarchy', 'Fit all')) +
      '</div>';
  }

  function statusStrip() {
    var chip = function (label, value, tone) {
      return '<span class="inline-flex items-center gap-1.5">' +
        '<span class="text-xs text-gray-500">' + label + '</span>' +
        '<span class="text-xs font-semibold ' + (tone || 'text-gray-900') + ' tabular-nums">' + value + '</span></span>';
    };
    var drawn = LAID.length;
    var bits = [chip('Drawn', num(drawn) + ' nodes')];
    if (view === 'sld') bits.push(chip('Expanded', num(PROPS.shown_nodes.length)));
    if (SCEN.id) bits.push('<span class="inline-flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-brand-600"></span>' +
      '<span class="text-xs font-semibold text-gray-900">' + esc(SCEN.name) + '</span>' +
      '<span class="text-xs text-gray-500">' + SCEN.changes.length + ' change' + (SCEN.changes.length === 1 ? '' : 's') + '</span></span>');
    if (RUN && !RUN.empty) {
      var worst = null;
      Object.keys(RUN.sim.byFeeder).forEach(function (k) {
        var f = RUN.sim.byFeeder[k];
        if (!worst || f.peakDrop > worst.peakDrop) worst = f;
      });
      bits.push('<span class="inline-flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full" style="background:' +
        heatOf(worst ? worst.peakDrop : 0) + '"></span><span class="text-xs text-gray-500">' +
        (RUN.kind === 'vr' ? 'Voltage regulation' : 'Load flow') + '</span>' +
        '<span class="text-xs font-semibold text-gray-900 tabular-nums">peak ' + (worst ? pct(worst.peakDrop) : '\u2014') + '</span></span>');
    }
    return '<div class="px-3 py-2 flex items-center gap-4 flex-wrap">' + bits.join('<span class="w-px h-3.5 bg-gray-200"></span>') + '</div>';
  }

  function toolbar() {
    var tool = function (label, act, icon, on, dis, badge) {
      return '<button type="button" ' + (dis ? 'disabled ' : 'data-act="' + act + '" ') +
        'title="' + label + '" class="relative min-w-[72px] h-[52px] px-3 rounded border flex flex-col items-center justify-center gap-1 ' +
        (dis ? 'border-transparent text-gray-300 cursor-not-allowed'
             : on ? 'border-indigo-500/30 bg-indigo-25 text-indigo-500' : 'border-transparent text-gray-700 hover:bg-gray-100') + '">' +
        glyph(icon) + '<span class="text-2xs font-semibold tracking-wide">' + label + '</span>' +
        (badge ? '<span class="absolute top-1 right-1.5 min-w-4 h-4 px-1 rounded-full bg-brand-600 text-white text-2xs font-bold grid place-items-center tabular-nums">' + badge + '</span>' : '') +
        '</button>';
    };
    var isSld = view === 'sld';
    var expanded = barTab === 'view' ? viewSection() : barTab === 'layers' ? layersSection() : '';
    return '<div class="absolute left-1/2 -translate-x-1/2 bottom-3 z-30 w-[min(1060px,calc(100%-24px))]">' +
      '<div class="bg-white border border-gray-200 rounded overflow-hidden flex flex-col" style="box-shadow:0 12px 32px rgba(0,0,0,0.16), 0 0 0 1px rgba(0,0,0,0.04)">' +
      (expanded ? '<div class="border-b border-gray-200 max-h-[60vh] overflow-auto">' + expanded + '</div>' : '') +
      statusStrip() +
      '<div class="border-t border-gray-200 px-3 py-2 flex items-center gap-3">' +
      '<div class="shrink-0 w-[72px] text-center"><div class="text-md font-semibold text-gray-900 tabular-nums" id="zoomLbl">100%</div>' +
      '<div class="text-2xs text-gray-500">Zoom</div></div>' +
      '<span class="w-px h-8 bg-gray-200"></span>' +
      '<div class="flex items-center gap-1 flex-1">' +
      tool('View', 'bar-view', 'navigate', barTab === 'view') +
      tool('Layers', 'bar-layers', 'layers', barTab === 'layers') +
      (SCEN.id
        ? tool('Changes', 'changes', 'list', changesOpen, !isSld, SCEN.changes.length || '')
        : tool('Scenario', 'new-scen', 'edit', false, !isSld)) +
      tool('Analytics', 'open-run', 'compare', !!runBox, !isSld) +
      tool('Report', 'report', 'clipboard', reportOpen, !isSld || !RUN || RUN.empty) +
      tool('Monitoring', 'monitoring', 'panel', false, true) +
      '</div></div></div></div>';
  }


  var TABS = ['Summary', 'General', 'Tech', 'Connections'];
  var panelTab = 'Summary';

  function row(k, v) {
    return '<div class="flex gap-4 py-2 border-b border-gray-100 last:border-0">' +
      '<div class="w-44 shrink-0 text-sm text-gray-500">' + k + '</div>' +
      '<div class="flex-1 text-sm text-black">' + (v == null || v === '' ? '<span class="text-gray-400">NA</span>' : esc(String(v))) + '</div></div>';
  }

  var KIND = { substation: 'Substation', feeder: 'Feeder', pole: 'Pole', dist_substation: 'Distribution Substation' };

  /* review, low: "The panel opens on General (coordinates, IDs). Rating,
     phase and load, which matter for a simulation, are in the Tech tab."
     The fix asked for: open on a summary — rating, phase, load %, feeder
     and parent pole. */
  function big(label, value, tone) {
    return '<div class="flex-1 min-w-[7rem] px-3 py-2 border border-gray-200 rounded bg-gray-25">' +
      '<div class="text-xs text-gray-500">' + label + '</div>' +
      '<div class="text-lg font-semibold tabular-nums ' + (tone || 'text-gray-900') + '">' + value + '</div></div>';
  }
  function loadTone(p) { return p >= 90 ? 'text-error-700' : p >= 75 ? 'text-warning-700' : 'text-success-700'; }
  function bar(p) {
    var cls = p >= 90 ? 'bg-error-500' : p >= 75 ? 'bg-warning-500' : 'bg-success-500';
    return '<div class="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mt-1">' +
      '<div class="h-full rounded-full ' + cls + '" style="width:' + Math.min(100, p) + '%"></div></div>';
  }

  function summaryFor(n) {
    var feeder = n.feeder && NODES[n.feeder] ? NODES[n.feeder] : (n.type === 'feeder' ? n : null);
    var parent = n.parent && NODES[n.parent] ? NODES[n.parent] : null;
    var kids = kidsOf(n);
    var count = function (t) { return kids.filter(function (k) { return k.type === t; }).length; };
    var swatch = feeder && byFeeder
      ? '<span class="w-5 h-1.5 rounded-full inline-block align-middle mr-2" style="background:' + FEEDER_COLOUR[feeder.id] + '"></span>' : '';
    var tiles, rows;

    if (n.type === 'dist_substation') {
      var lp = n.load_pct;
      tiles = big('Rating', kva(n.power_rating)) + big('Phase', n.phase + ' Phase') +
        big('Load', lp + '%', loadTone(lp));
      rows = bar(lp) +
        row('Feeder', feeder ? feeder.name : null) + row('Parent pole', parent ? parent.name : null) +
        row('Span to pole', n.span_length ? n.conductor + ' · ' + n.span_length + ' m' : null) +
        row('Consumers', n.consumers) +
        row('Secondary', Number(n.outgoing_voltage) >= 1000 ? kv(n.outgoing_voltage) : n.outgoing_voltage + ' V');
    } else if (n.type === 'pole') {
      tiles = big('Conductor', n.conductor || '—') + big('Span', (n.span_length || '—') + ' m') +
        big('DTs on pole', count('dist_substation'));
      rows = row('Feeder', feeder ? feeder.name : null) + row('Upstream', parent ? parent.name : null) +
        row('Continues to', count('pole') ? 'Next pole' : 'End of run') +
        row('Conductor rating', n.conductor_rating ? n.conductor_rating + ' A' : null);
    } else if (n.type === 'feeder') {
      tiles = big('Voltage', kv(n.voltage)) + big('Poles', count('pole')) +
        big('Substations', count('substation'));
      rows = row('Substation', parent ? parent.name : null) +
        row('Asset code', n.asset_code) + row('Asset ID', n.internal_id) +
        row('DRE', n.dre ? 'Yes' : 'No');
    } else {
      tiles = big('Rating', mva(n.power_rating)) + big('Ratio', kv(n.incoming_voltage) + ' / ' + kv(n.outgoing_voltage)) +
        big('DTs', num(n.num_dist_substation || 0));
      rows = row('33 kV feeders', n.num_33kv_feeder) + row('11 kV feeders', n.num_11kv_feeder) +
        row('Busbars', n.num_busbars) + row('Upstream', parent ? parent.name : null) +
        row('L2 topology', n.l2_topology_ready ? 'Ready' : 'Not ready');
    }
    return (swatch && feeder ? '<div class="pb-3 text-sm text-gray-600">' + swatch + esc(feeder.name) + '</div>' : '') +
      '<div class="flex flex-wrap gap-2 pb-2">' + tiles + '</div>' + rows;
  }

  // the field list differs by asset type, as it does in the live panel
  function fieldsFor(n, tab) {
    var geo = n.lat ? n.lat.toFixed(6) + ', ' + n.lng.toFixed(6) : null;
    var parent = n.parent && NODES[n.parent] ? NODES[n.parent].name : null;
    var feeder = n.feeder && NODES[n.feeder] ? NODES[n.feeder].name : null;
    var volt = function (v) { return v == null || v === '' ? null : (Number(v) >= 1000 ? kv(v) : v + ' V'); };
    var kids = kidsOf(n);
    var countBy = function (type) {
      return kids.filter(function (k) { return k.type === type; }).length;
    };

    if (n.type === 'substation') {
      if (tab === 'General') return row('Geo', geo) + row('Asset ID', n.internal_id) +
        row('Incoming Asset', parent) + row('Office Name', n.office_name) +
        row('JEN Sub Office', n.jen_sub_office ? 'Yes' : 'No') +
        row('Commission Year', n.commission_year) + row('Fencing', n.fencing ? 'Yes' : 'No') +
        row('Area', n.area ? num(n.area) + ' m²' : null) +
        row('L2 Topology', n.l2_topology_ready ? 'Ready' : 'Not ready') +
        row('Photos', (n.photos || []).length);
      if (tab === 'Tech') return row('Incoming Voltage', volt(n.incoming_voltage)) +
        row('Outgoing Voltage', volt(n.outgoing_voltage)) +
        row('Power Rating', mva(n.power_rating)) + row('No. of Busbars', n.num_busbars) +
        row('Incoming Feeders', n.num_incoming_feeders) +
        row('Outgoing Feeders', countBy('feeder')) + row('Type of Area', null);
      return row('33 kV Feeders', n.num_33kv_feeder) + row('11 kV Feeders', n.num_11kv_feeder) +
        row('33 kV Substations', n.num_busbars) + row('DREs', n.num_dre) +
        row('DTs', num(n.num_dist_substation || 0)) +
        row('Upstream Asset', parent) + row('Drawn Children', kids.length);
    }

    if (n.type === 'feeder') {
      if (tab === 'General') return row('Asset ID', n.internal_id) + row('Asset Code', n.asset_code) +
        row('Incoming Asset', parent) + row('Network Root', n.root && NODES[n.root] ? NODES[n.root].name : null) +
        row('DRE', n.dre ? 'Yes' : 'No');
      if (tab === 'Tech') return row('Voltage', volt(n.voltage)) + row('Conductor', null) +
        row('Length', null) + row('Load Percentage', null);
      return row('Substation', parent) + row('Downstream Substations', countBy('substation')) +
        row('Poles', countBy('pole')) + row('DTs', countBy('dist_substation'));
    }

    if (n.type === 'pole') {
      if (tab === 'General') return row('Geo', geo) + row('Asset ID', n.internal_id) +
        row('Asset Code', n.asset_code) + row('Incoming Asset', parent) +
        row('Incoming Feeder', feeder) + row('Commission Year', n.commission_year) +
        row('Photos', (n.photos || []).length);
      if (tab === 'Tech') return row('Pole Type', null) + row('Phase', n.phase ? n.phase + ' Phase' : null) +
        row('Incoming Voltage', volt(n.incoming_voltage)) + row('Span Length', null) +
        row('Conductor', null);
      return row('Incoming Feeder', feeder) + row('Upstream Asset', parent) +
        row('Next Pole', countBy('pole') ? 'Yes' : 'End of run') +
        row('DTs on Pole', countBy('dist_substation'));
    }

    // dist_substation
    if (tab === 'General') return row('Geo', geo) + row('Asset ID', n.internal_id) +
      row('Asset Code', n.asset_code) + row('Incoming Asset', parent) +
      row('Incoming Feeder', feeder) + row('No. of Consumer Meter', null) +
      row('DT Mounting', null) + row('DT Type', null) +
      row('Dist Substation Ownership', null) + row('Commission Year', n.commission_year) +
      row('Capacity simulation%', null);
    if (tab === 'Tech') return row('Incoming Voltage', volt(n.incoming_voltage)) +
      row('Outgoing Voltage', volt(n.outgoing_voltage)) +
      row('Power Rating', kva(n.power_rating)) + row('Phase', n.phase ? n.phase + ' Phase' : null) +
      row('Type of Area', null) + row('Phase Configuration', null) + row('Load Percentage', null);
    var ss = n.feeder && NODES[n.feeder] ? NODES[NODES[n.feeder].parent] : null;
    return row('Substation', ss ? ss.name : null) + row('Incoming Feeder', feeder) +
      row('Upstream Asset', parent) + row('Consumers', null) + row('DRE', null);
  }

  function panel() {
    if (!selected) return '';
    var n = NODES[selected];
    if (!n) return '';
    var kind = KIND[n.type] || 'Asset';
    var body = panelTab === 'Summary' ? summaryFor(n) : fieldsFor(n, panelTab);
    var movable = n.type === 'dist_substation' || n.type === 'pole';
    var inScen = !!SCEN.id;
    var reason = !inScen ? 'Start a scenario first \u2014 changes are only made inside one'
      : !movable ? 'Only a DT or a pole can be moved or cut'
      : CUT[n.id] ? 'This span is already cut in this scenario' : '';
    var act = function (label, action, ok) {
      return '<button type="button" ' + (ok ? 'data-act="' + action + '"' : 'disabled') +
        ' title="' + esc(ok ? label : reason) + '" class="h-9 px-3 border rounded text-sm font-semibold ' +
        (ok ? 'border-gray-300 text-gray-700 hover:bg-gray-50' : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed') +
        '">' + label + '</button>';
    };
    var can = inScen && movable;
    var actions = act('Re-link', 'relink', can && !CUT[n.id]) +
      act('Unlink', 'unlink', can && !CUT[n.id] && n.id !== PROPS.substation_id) +
      act('Edit', 'edit-asset', inScen && n.type === 'dist_substation') +
      act('Configure', 'noop', false) +
      (reason ? '<div class="w-full pt-1 text-xs text-gray-500">' + reason + '</div>' : '');
    return '<aside class="w-[480px] shrink-0 bg-white border-l border-gray-300 overflow-auto">' +
      '<div class="px-5 py-4 border-b border-gray-200 flex items-start gap-3">' +
      '<div class="flex-1 min-w-0"><div class="text-xl font-semibold text-black break-words">' + esc(n.name) + '</div>' +
      '<div class="text-sm text-gray-500 mt-1">' + kind + '</div></div>' +
      '<button type="button" data-act="close-panel" class="w-8 h-8 grid place-items-center text-gray-400 hover:text-black">✕</button></div>' +
      '<div class="px-5 py-3 flex gap-2 flex-wrap border-b border-gray-200">' + actions + '</div>' +
      '<div class="px-5 pt-3 flex gap-1">' + TABS.map(function (t) {
        return '<button type="button" data-tab="' + t + '" class="h-9 px-3 rounded text-sm font-medium ' +
          (panelTab === t ? 'bg-gray-100 text-black' : 'text-gray-500 hover:bg-gray-50') + '">' + t + '</button>';
      }).join('') + '</div>' +
      '<div class="px-5 py-3">' + body + '</div></aside>';
  }

  /* ===================================================================
     5b. THE EDIT SURFACE — the review's "Fix these first" items 1, 2, 5 and 7:
     nothing is committed without a preview that states what it will cost, and
     nothing happens without being written into the change list.
     =================================================================== */
  var pick = null;        // choosing a re-link target
  var confirmBox = null;  // a change previewed but not yet made
  var changesOpen = false;


  /* review, medium: "No suggestion of nearby poles or their distance; the
     user has to hunt on the map." So the picker leads with the nearest five. */
  function pickBar() {
    if (!pick) return '';
    var n = NODES[pick.node];
    var near = nearestPoles(n, 5);
    var rows = near.map(function (c) {
      var f = NODES[c.pole.feeder];
      var crossed = c.pole.feeder !== n.feeder;
      return '<button type="button" data-target="' + c.pole.id + '" class="w-full px-3 py-2 flex items-center gap-3 hover:bg-gray-50 text-left">' +
        '<span class="w-5 h-1.5 rounded-full shrink-0" style="background:' + (FEEDER_COLOUR[c.pole.feeder] || '#98A2B3') + '"></span>' +
        '<span class="min-w-0 flex-1"><span class="block text-sm text-gray-900">' + esc(c.pole.name) + '</span>' +
        '<span class="block text-xs ' + (crossed ? 'text-warning-700' : 'text-gray-500') + ' truncate">' +
        (f ? esc(f.name) : 'unknown feeder') + (crossed ? ' \u00b7 different feeder' : '') + '</span></span>' +
        '<span class="shrink-0 text-sm tabular-nums ' + (c.d > 100 ? 'text-warning-700 font-semibold' : 'text-gray-600') + '">' + num(c.d) + ' m</span>' +
        '</button>';
    }).join('');
    return '<div class="absolute right-6 top-6 z-30 w-80 bg-white border border-gray-200 rounded shadow-xl overflow-hidden">' +
      '<div class="px-4 py-3 border-b border-gray-200">' +
      '<div class="text-sm font-semibold text-gray-900">Choose the new pole</div>' +
      '<div class="text-xs text-gray-500 mt-0.5 truncate">for ' + esc(n.name) + '</div></div>' +
      '<div class="py-1">' + rows + '</div>' +
      '<div class="px-4 py-2 border-t border-gray-200 flex items-center justify-between">' +
      '<span class="text-xs text-gray-500">or click any pole on the canvas</span>' +
      '<button type="button" data-act="cancel-pick" class="h-8 px-2.5 rounded text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>' +
      '</div></div>';
  }

  function warnRow(text) {
    return '<div class="flex gap-2 items-start px-3 py-2 rounded bg-warning-50 border border-warning-200">' +
      '<span class="text-warning-700 font-bold leading-5">!</span>' +
      '<span class="text-sm text-warning-700">' + text + '</span></div>';
  }
  function kvRow(k, v, tone) {
    return '<div class="flex gap-4 py-1.5"><div class="w-36 shrink-0 text-sm text-gray-500">' + k + '</div>' +
      '<div class="flex-1 text-sm ' + (tone || 'text-gray-900') + '">' + v + '</div></div>';
  }

  function confirmPanel() {
    if (!confirmBox) return '';
    var n = NODES[confirmBox.node], body = '', title = '', cta = '', tone = 'bg-brand-600 hover:bg-brand-700';

    if (confirmBox.kind === 'relink') {
      var np = NODES[confirmBox.target];
      var oldP = NODES[n.parent];
      var oldF = NODES[n.feeder], newF = NODES[np.type === 'feeder' ? np.id : np.feeder];
      var d = metresBetween(n, np);
      var crossed = (oldF && newF) && oldF.id !== newF.id;
      title = 'Re-link ' + n.name;
      body = kvRow('From', oldP ? esc(oldP.name) : '\u2014') +
        kvRow('To', esc(np.name)) +
        kvRow('New span', d == null ? '\u2014' : num(d) + ' m', d > 100 ? 'text-warning-700 font-semibold' : '') +
        kvRow('Feeder', (oldF ? esc(oldF.name) : '\u2014') + ' \u2192 ' + (newF ? esc(newF.name) : '\u2014'),
          crossed ? 'text-warning-700 font-semibold' : '') +
        kvRow('Load moved', kva(n.power_rating) + (n.consumers ? ' \u00b7 ' + n.consumers + ' consumers' : '')) +
        '<div class="flex flex-col gap-2 pt-2">' +
        (d > 100 ? warnRow('The new span is ' + num(d) + ' m. Spans over 100 m need a check against the conductor rating.') : '') +
        (crossed ? warnRow('This moves load from ' + esc(oldF.name) + ' to ' + esc(newF.name) + '. Both feeders change, so both need re-analysing.') : '') +
        '</div>';
      cta = 'Re-link';
    } else if (confirmBox.kind === 'edit') {
      title = 'Edit ' + n.name;
      var opt = function (v, cur) { return '<option value="' + v + '"' + (String(v) === String(cur) ? ' selected' : '') + '>'; };
      body = '<div class="flex flex-col gap-3">' +
        '<label class="block"><span class="block text-sm text-gray-700 pb-1">Rating</span>' +
        '<select id="f-rating" class="h-10 w-full px-3 border border-gray-300 rounded text-sm bg-white">' +
        [5000, 10000, 16000, 25000, 63000, 100000, 250000].map(function (v) {
          return opt(v, n.power_rating) + kva(v) + '</option>';
        }).join('') + '</select></label>' +
        '<label class="block"><span class="block text-sm text-gray-700 pb-1">Phase</span>' +
        '<select id="f-phase" class="h-10 w-full px-3 border border-gray-300 rounded text-sm bg-white">' +
        opt(1, n.phase) + '1 Phase</option>' + opt(3, n.phase) + '3 Phase</option></select></label>' +
        '<div class="text-sm text-gray-500">Now ' + kva(n.power_rating) + ' \u00b7 ' + n.phase + ' Phase. ' +
        'Both the old and the new value are written to the change list.</div></div>';
      cta = 'Save';
    } else {
      var st = subtreeStats(n.id);
      var par = NODES[n.parent];
      title = 'Unlink ' + n.name;
      tone = 'bg-error-600 hover:bg-error-700';
      var sample = st.list.slice(0, 6).map(function (d2) {
        return '<li class="truncate">' + esc(d2.name) + ' \u00b7 ' + kva(d2.power_rating) + '</li>';
      }).join('');
      body = kvRow('Cut span', (par ? esc(par.name) : '\u2014') + ' \u2192 ' + esc(n.name)) +
        kvRow('DTs off supply', st.dts ? num(st.dts) : '0', st.dts ? 'text-error-700 font-semibold' : '') +
        kvRow('Load off supply', kva(st.kva), st.kva ? 'text-error-700 font-semibold' : '') +
        kvRow('Consumers', num(st.consumers)) +
        kvRow('Poles beyond the cut', num(st.poles)) +
        (st.dts
          ? '<div class="mt-2 px-3 py-2 rounded bg-gray-25 border border-gray-200">' +
            '<div class="text-xs font-semibold text-gray-600 pb-1">Losing supply</div>' +
            '<ul class="text-sm text-gray-700 space-y-0.5">' + sample + '</ul>' +
            (st.dts > 6 ? '<div class="text-xs text-gray-500 pt-1">and ' + num(st.dts - 6) + ' more</div>' : '') +
            '</div>'
          : '<div class="mt-2 text-sm text-gray-500">Nothing downstream loses supply.</div>');
      cta = 'Unlink';
    }

    return '<div class="absolute inset-0 z-40 bg-gray-900/20 flex items-center justify-center p-6">' +
      '<div class="w-[32rem] max-h-full overflow-auto bg-white rounded shadow-xl border border-gray-200">' +
      '<div class="px-5 py-4 border-b border-gray-200"><div class="text-lg font-semibold text-gray-900">' + esc(title) + '</div>' +
      '<div class="text-sm text-gray-500 mt-0.5">Nothing is applied until you confirm.</div></div>' +
      '<div class="px-5 py-3">' + body + '</div>' +
      '<div class="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">' +
      '<button type="button" data-act="cancel-confirm" class="h-10 px-4 rounded border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>' +
      '<button type="button" data-act="do-confirm" class="h-10 px-4 rounded text-sm font-semibold text-white ' + tone + '">' + cta + '</button>' +
      '</div></div></div>';
  }

  /* review, high: "Links and unlinks are not logged; Modified rows show only
     new values, not before -> after." Every entry here carries both. */
  function changesPanel() {
    if (!changesOpen) return '';
    var rows = SCEN.changes.map(function (c) {
      var st = CHANGE_STYLE[c.type];
      var lines = '';
      if (c.type === 'relink') {
        lines = kvRow('Pole', esc(c.from.parentName) + ' \u2192 ' + esc(c.to.parentName)) +
          (c.from.feeder !== c.to.feeder
            ? kvRow('Feeder', esc(c.from.feederName) + ' \u2192 ' + esc(c.to.feederName), 'text-warning-700 font-semibold')
            : kvRow('Feeder', esc(c.to.feederName) + ' (unchanged)')) +
          kvRow('Span', (c.from.span == null ? '\u2014' : num(c.from.span) + ' m') + ' \u2192 ' +
            (c.to.span == null ? '\u2014' : num(c.to.span) + ' m'));
      } else if (c.type === 'unlink') {
        lines = kvRow('Cut', esc(c.from.parentName) + ' \u2192 ' + esc(c.label)) +
          kvRow('Off supply', num(c.stats.dts) + ' DTs \u00b7 ' + kva(c.stats.kva), 'text-error-700 font-semibold') +
          kvRow('Consumers', num(c.stats.consumers));
      } else {
        lines = Object.keys(c.to.fields).map(function (f) {
          return kvRow(f, String(c.from.fields[f]) + ' \u2192 ' + String(c.to.fields[f]));
        }).join('');
      }
      return '<div class="px-4 py-3 border-b border-gray-200">' +
        '<div class="flex items-start gap-2">' +
        '<span class="w-6 h-6 shrink-0 grid place-items-center rounded bg-gray-100 text-xs font-semibold text-gray-600 tabular-nums">' + c.seq + '</span>' +
        '<span class="px-2 py-0.5 border rounded text-xs font-semibold shrink-0 ' + st.chip + '">' + st.label + '</span>' +
        '<span class="flex-1 min-w-0 text-sm font-medium text-gray-900 truncate" title="' + esc(c.label) + '">' + esc(c.label) + '</span>' +
        '</div><div class="pl-8 pt-1">' + lines + '</div>' +
        '<div class="pl-8 pt-1 flex gap-2">' +
        '<button type="button" data-find="' + c.node + '" class="h-8 px-2.5 rounded border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50">Jump to it</button>' +
        '<button type="button" data-undo="' + c.id + '" class="h-8 px-2.5 rounded border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1">' +
        glyph('undo') + 'Undo</button></div></div>';
    }).join('');
    return '<aside class="absolute inset-y-0 right-0 z-30 w-[26rem] bg-white border-l border-gray-300 shadow-xl flex flex-col">' +
      '<div class="px-4 py-3 border-b border-gray-200 flex items-center gap-3">' +
      '<div class="flex-1"><div class="text-base font-semibold text-gray-900">' + esc(SCEN.name || 'Changes') + '</div>' +
      '<div class="text-xs text-gray-500">' + SCEN.changes.length + ' change' + (SCEN.changes.length === 1 ? '' : 's') + ', in order</div></div>' +
      '<button type="button" data-act="discard-scen" title="Discard this scenario" class="h-8 px-2.5 rounded text-sm font-semibold text-gray-500 hover:bg-gray-100">Discard</button>' +
      '<button type="button" data-act="changes" class="w-8 h-8 grid place-items-center text-gray-400 hover:text-black">\u2715</button></div>' +
      '<div class="flex-1 overflow-auto">' +
      (rows || '<div class="px-4 py-6 text-sm text-gray-500">No changes yet. Select a DT and use Re-link or Unlink.</div>') +
      '</div></aside>';
  }

  /* --- committing --- */
  function commitRelink(nid, target) {
    var n = NODES[nid], np = NODES[target];
    var oldP = NODES[n.parent], oldF = NODES[n.feeder];
    var newFid = np.type === 'feeder' ? np.id : np.feeder, newF = NODES[newFid];
    addChange({
      type: 'relink', node: nid, label: n.name,
      from: { parent: n.parent, parentName: oldP ? oldP.name : '\u2014', feeder: n.feeder,
              feederName: oldF ? oldF.name : '\u2014', span: n.span_length },
      to:   { parent: target, parentName: np.name, feeder: newFid,
              feederName: newF ? newF.name : '\u2014', span: metresBetween(n, np) }
    });
    n.span_length = metresBetween(n, np) || n.span_length;
    ancestors(nid).forEach(function (a) { if (!isShown(a)) PROPS.shown_nodes.push(a); });
    if (oldP) ancestors(oldP.id).concat([oldP.id]).forEach(function (a) { if (!isShown(a)) PROPS.shown_nodes.push(a); });
  }

  function commitEdit(nid) {
    var n = NODES[nid];
    var r = document.getElementById('f-rating'), ph = document.getElementById('f-phase');
    var before = { power_rating: n.power_rating, phase: n.phase };
    var after = { power_rating: r ? r.value : n.power_rating, phase: ph ? ph.value : n.phase };
    if (String(before.power_rating) === String(after.power_rating) && String(before.phase) === String(after.phase)) return false;
    var pretty = function (f) {
      return { power_rating: function (v) { return kva(v); }, phase: function (v) { return v + ' Phase'; } }[f];
    };
    addChange({
      type: 'edit', node: nid, label: n.name,
      from: { fields: { Rating: pretty('power_rating')(before.power_rating), Phase: pretty('phase')(before.phase) } },
      to: { fields: { Rating: pretty('power_rating')(after.power_rating), Phase: pretty('phase')(after.phase) },
            raw: after }
    });
    return true;
  }

  function commitUnlink(nid) {
    var n = NODES[nid], par = NODES[n.parent];
    var st = subtreeStats(nid);
    addChange({
      type: 'unlink', node: nid, label: n.name,
      from: { parent: n.parent, parentName: par ? par.name : '\u2014' },
      to: {},
      stats: { dts: st.dts, kva: st.kva, consumers: st.consumers, poles: st.poles }
    });
  }

  /* ===================================================================
     5c. ANALYSIS SURFACE — the setup dialog, the result bar and the badges.
     Review: "Never end an analysis silently"; "the date chip gives no hint
     whether meter data exists"; "compare badges are tiny and overlap the DT
     cards"; "no legend for the thresholds".
     =================================================================== */
  var runDay = null, runSlot = SLOTS[2], runKind = 'vr';

  function pct(v, dp) { return v == null ? '\u2014' : v.toFixed(dp == null ? 2 : dp) + '%'; }

  function runDialog() {
    if (!runBox) return '';
    var days = meterDays();
    if (!runDay) runDay = days[days.length - 1];
    var aff = affectedFeeders();
    var scope = aff.length ? aff : feeders11();
    var cov = coverageFor(scope, runDay, runSlot);

    var kindBtn = function (k, label, sub) {
      var on = runKind === k;
      return '<button type="button" data-runkind="' + k + '" class="flex-1 text-left px-4 py-3 rounded border ' +
        (on ? 'border-brand-600 bg-brand-25 shadow-ring-brand' : 'border-gray-300 hover:bg-gray-50') + '">' +
        '<div class="text-sm font-semibold text-gray-900">' + label + '</div>' +
        '<div class="text-xs text-gray-500 mt-0.5">' + sub + '</div></button>';
    };

    var meter = '';
    if (runKind === 'lf') {
      var dayOpts = days.map(function (d) {
        var any = scope.some(function (f) { return SLOTS.some(function (sl) { return slotCoverage(f, d, sl) > 0; }); });
        return '<option value="' + d + '"' + (d === runDay ? ' selected' : '') + (any ? '' : ' disabled') + '>' +
          new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + (any ? '' : ' \u00b7 no data') + '</option>';
      }).join('');
      var slotBtns = SLOTS.map(function (sl) {
        var c = coverageFor(scope, runDay, sl);
        var none = c.withData === 0;
        return '<button type="button" ' + (none ? 'disabled' : 'data-runslot="' + sl + '"') +
          ' title="' + (none ? 'No meter data recorded for this slot' : c.withData + ' of ' + c.feeders + ' feeders reporting') + '"' +
          ' class="flex-1 px-2 py-2 rounded border text-center ' +
          (none ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
                : runSlot === sl ? 'border-brand-600 bg-brand-25 text-brand-700 shadow-ring-brand'
                : 'border-gray-300 hover:bg-gray-50 text-gray-700') + '">' +
          '<div class="text-sm font-semibold">' + sl + '</div>' +
          '<div class="text-xs ' + (none ? '' : 'text-gray-500') + '">' + (none ? 'no data' : c.withData + '/' + c.feeders) + '</div></button>';
      }).join('');
      meter = '<div class="pt-3"><div class="text-sm font-semibold text-gray-700 pb-1">Meter data</div>' +
        '<select id="run-day" class="h-10 w-full px-3 border border-gray-300 rounded text-sm bg-white">' + dayOpts + '</select>' +
        '<div class="flex gap-2 pt-2">' + slotBtns + '</div>' +
        '<div class="mt-3 px-3 py-2 rounded border ' +
        (cov.withData === 0 ? 'border-error-200 bg-error-50 text-error-700'
          : cov.withData < cov.feeders ? 'border-warning-200 bg-warning-50 text-warning-700'
          : 'border-success-200 bg-success-50 text-success-700') + ' text-sm">' +
        (cov.withData === 0
          ? 'No meter data for ' + new Date(runDay).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + runSlot + ' on these feeders.'
          : cov.withData + ' of ' + cov.feeders + ' feeders reporting, ' + cov.avgPct + '% of DTs covered') +
        '</div></div>';
    } else {
      meter = '<div class="pt-3 px-3 py-2 rounded border border-gray-200 bg-gray-25 text-sm text-gray-600">' +
        'Voltage regulation runs on connected load and conductor impedance. It needs no meter data, so it always returns a result.</div>';
    }

    return '<div class="absolute inset-0 z-40 bg-gray-900/20 flex items-center justify-center p-6">' +
      '<div class="w-[32rem] max-h-full overflow-auto bg-white rounded shadow-xl border border-gray-200">' +
      '<div class="px-5 py-4 border-b border-gray-200"><div class="text-lg font-semibold text-gray-900">Run an analysis</div>' +
      '<div class="text-sm text-gray-500 mt-0.5">' +
      'Runs on all ' + feeders11().length + ' 11 kV feeders, against the real grid.' +
      (aff.length ? ' The report leads with the ' + aff.length + ' this scenario touches.' : '') + '</div></div>' +
      '<div class="px-5 py-4">' +
      '<div class="flex gap-2">' +
      kindBtn('vr', 'Voltage Regulation', 'Connected load, no meter data needed') +
      kindBtn('lf', 'Load Flow', 'Measured demand at a time slot') + '</div>' +
      meter + '</div>' +
      '<div class="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">' +
      '<button type="button" data-act="cancel-run" class="h-10 px-4 rounded border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>' +
      '<button type="button" data-act="do-run" class="h-10 px-4 rounded text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700">Run</button>' +
      '</div></div></div>';
  }

  // the run always says something, even when there is nothing to say
  function resultBar() {
    if (!RUN) return '';
    var when = RUN.kind === 'lf'
      ? new Date(RUN.day).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + RUN.slot
      : 'connected load';
    if (RUN.empty) {
      return '<div class="absolute left-1/2 -translate-x-1/2 top-[4.5rem] z-30 bg-white border border-error-200 rounded shadow-lg h-11 px-4 flex items-center gap-3">' +
        '<span class="text-error-700 font-bold">!</span>' +
        '<span class="text-sm text-gray-900">No meter data for ' + when + ' on these feeders.</span>' +
        '<button type="button" data-act="open-run" class="h-8 px-2.5 rounded text-sm font-semibold text-brand-600 hover:bg-brand-25">Pick another slot</button>' +
        '<button type="button" data-act="clear-run" class="h-8 px-2 rounded text-sm text-gray-500 hover:bg-gray-50">\u2715</button></div>';
    }
    var worst = null;
    Object.keys(RUN.sim.byFeeder).forEach(function (k) {
      var f = RUN.sim.byFeeder[k];
      if (!worst || f.peakDrop > worst.peakDrop) worst = f;
    });
    var nf = Object.keys(RUN.sim.byFeeder).length, total = feeders11().length;
    return '<div class="absolute left-1/2 -translate-x-1/2 top-[4.5rem] z-30 bg-white border border-gray-200 rounded shadow-lg h-11 px-4 flex items-center gap-3">' +
      '<span class="w-2 h-2 rounded-full" style="background:' + heatOf(worst ? worst.peakDrop : 0) + '"></span>' +
      '<span class="text-sm font-semibold text-gray-900">' + (RUN.kind === 'vr' ? 'Voltage Regulation' : 'Load Flow') + '</span>' +
      '<span class="text-sm text-gray-500">' + (nf === total ? nf + ' feeders' : nf + ' of ' + total + ' feeders') + ' \u00b7 ' + when + '</span>' +
      (worst ? '<span class="text-sm text-gray-900">peak ' + pct(worst.peakDrop) + ' on ' + esc(worst.name) + '</span>' : '') +
      (RUN.missing && RUN.missing.length ? '<span class="text-sm text-warning-700">' + RUN.missing.length + ' affected feeder' +
        (RUN.missing.length === 1 ? '' : 's') + ' without data</span>' : '') +
      '<span class="w-px h-5 bg-gray-200"></span>' +
      '<button type="button" data-act="report" class="h-8 px-2.5 rounded text-sm font-semibold text-brand-600 hover:bg-brand-25">Report</button>' +
      '<button type="button" data-act="clear-run" class="h-8 px-2 rounded text-sm text-gray-500 hover:bg-gray-50">\u2715</button></div>';
  }

  /* review, medium: "Compare badges are tiny (about 7 px text) and overlap
     the DT cards." The fix asked for: larger badges placed beside the card. */
  function metricBadge(it) {
    if (metricMode === 'off' || !RUN) return '';
    var n = it.node;
    if (n.type !== 'dist_substation') return '';
    var sim = vrOf(RUN.sim, n.id), real = vrOf(RUN.real, n.id);
    var w = 168, x = it.x + it.w + 14, y = it.y - 8;
    if (DEAD[n.id]) {
      return '<foreignObject x="' + x + '" y="' + y + '" width="' + w + '" height="52">' +
        '<div class="px-3 py-1.5 rounded border border-gray-300 bg-gray-50">' +
        '<div class="text-sm font-semibold text-gray-500">Disconnected</div>' +
        '<div class="text-xs text-gray-400">no supply in this scenario</div></div></foreignObject>';
    }
    if (sim == null) return '';
    var d = real == null ? null : sim - real;
    var tone = heatOf(sim);
    return '<foreignObject x="' + x + '" y="' + y + '" width="' + w + '" height="52">' +
      '<div class="px-3 py-1.5 rounded border bg-white shadow-xs" style="border-color:' + tone + '">' +
      '<div class="flex items-baseline gap-2">' +
      '<span class="text-lg font-semibold tabular-nums" style="color:' + tone + '">' + pct(sim) + '</span>' +
      (d == null ? '<span class="text-xs text-gray-400">new</span>'
        : Math.abs(d) < 0.005 ? '<span class="text-xs text-gray-400">no change</span>'
        : '<span class="text-xs font-semibold ' + (d > 0 ? 'text-error-700' : 'text-success-700') + '">' +
          (d > 0 ? '\u25b2 ' : '\u25bc ') + Math.abs(d).toFixed(2) + '</span>') +
      '</div>' +
      (real == null ? '' : '<div class="text-xs text-gray-500 tabular-nums">was ' + pct(real) + '</div>') +
      '</div></foreignObject>';
  }

  /* ===================================================================
     5d. THE REPORT.
     Review: show every affected feeder side by side rather than one at a
     time; colour Impact by good-or-bad, not direction; label kVA as kVA;
     make counts clickable; sort DT rows by change and highlight the big
     ones; tag re-linked DTs as re-linked and cut ones as disconnected.
     =================================================================== */
  var drill = null;       // { feeder, key }
  var dtSort = 'change';

  function amps(v) { return v == null ? '\u2014' : Math.round(v) + ' A'; }
  var PARAMS = [
    { key: 'dts', label: 'Total DT count', fmt: function (v) { return num(v); }, dir: 'neutral', drill: true, eps: 0.5 },
    { key: 'connected', label: 'Total DT capacity', fmt: function (v) { return kva(v); }, dir: 'neutral', eps: 500 },
    { key: 'peakDrop', label: 'Peak voltage drop', fmt: function (v) { return pct(v); }, dir: 'lower', eps: 0.005 },
    { key: 'over5', label: 'DTs over 5%', fmt: function (v) { return num(v); }, dir: 'lower', drill: true, eps: 0.5 },
    { key: 'over10', label: 'DTs over 10%', fmt: function (v) { return num(v); }, dir: 'lower', drill: true, eps: 0.5 },
    { key: 'worstAmps', label: 'Worst span current', fmt: amps, dir: 'lower', eps: 0.5 },
    { key: 'overloadedSpans', label: 'Spans over conductor rating', fmt: function (v) { return num(v); }, dir: 'lower', eps: 0.5 }
  ];

  function impact(dir, delta, eps) {
    if (Math.abs(delta) < (eps || 0.005)) return { label: 'No change', cls: 'bg-gray-100 text-gray-600 border-gray-200' };
    if (dir === 'neutral') return { label: 'Changed', cls: 'bg-gray-100 text-gray-700 border-gray-300' };
    var bad = dir === 'lower' ? delta > 0 : delta < 0;
    return bad
      ? { label: 'Worse', cls: 'bg-error-50 text-error-700 border-error-200' }
      : { label: 'Better', cls: 'bg-success-50 text-success-700 border-success-200' };
  }

  // the cut above this asset, if any
  function cutAbove(id) {
    var cur = NODES[id];
    while (cur) {
      if (CUT[cur.id]) {
        var par = NODES[cur.parent];
        return (par ? par.name : '\u2014') + ' \u2192 ' + cur.name;
      }
      cur = NODES[cur.parent];
    }
    return null;
  }

  function myChange(id, type) {
    var hit = null;
    SCEN.changes.forEach(function (c) { if (c.node === id && c.type === type) hit = c; });
    return hit;
  }

  function dtStatus(id) {
    var ch = CHANGED[id];
    var moved = myChange(id, 'relink');
    if (DEAD[id]) {
      var at = cutAbove(id);
      var note = at ? 'cut at ' + at : 'no supply';
      if (moved) note = 're-linked to ' + moved.to.parentName + ', then ' + note;
      return { label: 'Disconnected', note: note, cls: CHANGE_STYLE.unlink.chip };
    }
    if (ch === 'relink') {
      return { label: 'Re-linked', note: moved ? moved.from.parentName + ' \u2192 ' + moved.to.parentName : '', cls: CHANGE_STYLE.relink.chip };
    }
    if (ch === 'edit') return { label: 'Edited', note: '', cls: CHANGE_STYLE.edit.chip };
    return null;
  }

  // which DTs sit behind a number, so the count can be opened
  function drillList(fid, key) {
    var out = [];
    var realF = RUN.real.byFeeder[fid], simF = RUN.sim.byFeeder[fid];
    if (key === 'dts') {
      var inReal = realF ? Object.keys(realF.perDT) : [];
      var inSim = simF ? Object.keys(simF.perDT) : [];
      inReal.forEach(function (d) { if (inSim.indexOf(d) < 0) out.push({ id: d, why: 'no longer on this feeder' }); });
      inSim.forEach(function (d) { if (inReal.indexOf(d) < 0) out.push({ id: d, why: 'moved onto this feeder' }); });
    } else {
      var lim = key === 'over10' ? VR_BAD : VR_WARN;
      if (simF) Object.keys(simF.perDT).forEach(function (d) {
        if (simF.perDT[d].vr > lim) out.push({ id: d, why: pct(simF.perDT[d].vr) });
      });
      out.sort(function (a, b) { return (simF.perDT[b.id].vr) - (simF.perDT[a.id].vr); });
    }
    return out;
  }

  function paramTable(fids) {
    var head = '<tr><th class="text-left px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 sticky left-0 bg-gray-25">Parameter</th>' +
      fids.map(function (f) {
        return '<th colspan="3" class="px-3 py-2 text-xs font-semibold text-gray-700 border-l border-gray-200">' +
          '<span class="inline-flex items-center gap-2"><span class="w-4 h-1.5 rounded-full" style="background:' + (FEEDER_COLOUR[f] || '#98A2B3') + '"></span>' +
          esc(NODES[f].name) + '</span></th>';
      }).join('') + '</tr>' +
      '<tr><th class="sticky left-0 bg-gray-25"></th>' + fids.map(function () {
        return '<th class="px-3 pb-2 text-xs font-medium text-gray-500 border-l border-gray-200">Real grid</th>' +
          '<th class="px-3 pb-2 text-xs font-medium text-gray-500">Simulated</th>' +
          '<th class="px-3 pb-2 text-xs font-medium text-gray-500">Impact</th>';
      }).join('') + '</tr>';

    var body = PARAMS.map(function (pm) {
      var cells = fids.map(function (f) {
        var r = RUN.real.byFeeder[f], sm = RUN.sim.byFeeder[f];
        var rv = r ? r[pm.key] : null, sv = sm ? sm[pm.key] : null;
        var d = (rv == null || sv == null) ? 0 : sv - rv;
        var im = impact(pm.dir, d, pm.eps);
        var open = drill && drill.feeder === f && drill.key === pm.key;
        return '<td class="px-3 py-2 text-sm text-gray-600 tabular-nums border-l border-gray-200">' + (rv == null ? '\u2014' : pm.fmt(rv)) + '</td>' +
          '<td class="px-3 py-2 text-sm font-medium text-gray-900 tabular-nums">' +
          (sv == null ? '\u2014'
            : pm.drill
              ? '<button type="button" data-drill="' + f + '|' + pm.key + '" class="underline decoration-dotted underline-offset-2 hover:text-brand-600' +
                (open ? ' text-brand-600' : '') + '">' + pm.fmt(sv) + '</button>'
              : pm.fmt(sv)) + '</td>' +
          '<td class="px-3 py-2"><span class="px-2 py-0.5 rounded border text-xs font-semibold whitespace-nowrap ' + im.cls + '">' +
          im.label + (Math.abs(d) >= (pm.eps || 0.005) ? ' ' + (d > 0 ? '+' : '\u2212') + pm.fmt(Math.abs(d)).replace(/^[+\u2212]/, '') : '') + '</span></td>';
      }).join('');
      return '<tr class="border-t border-gray-200"><td class="px-3 py-2 text-sm text-gray-700 sticky left-0 bg-white">' + pm.label + '</td>' + cells + '</tr>';
    }).join('');

    var drillRow = '';
    if (drill) {
      var items = drillList(drill.feeder, drill.key);
      drillRow = '<tr><td colspan="' + (1 + fids.length * 3) + '" class="px-3 py-3 bg-gray-25 border-t border-gray-200">' +
        '<div class="text-xs font-semibold text-gray-600 pb-1">' +
        items.length + ' DT' + (items.length === 1 ? '' : 's') + ' behind this number on ' + esc(NODES[drill.feeder].name) +
        '<button type="button" data-act="close-drill" class="ml-2 text-gray-400 hover:text-black">\u2715</button></div>' +
        (items.length
          ? '<div class="flex flex-col gap-0.5 max-h-48 overflow-auto">' + items.slice(0, 40).map(function (i) {
              return '<button type="button" data-find="' + i.id + '" class="flex gap-3 text-left hover:bg-white rounded px-1">' +
                '<span class="text-sm text-gray-800 truncate flex-1">' + esc(NODES[i.id].name) + '</span>' +
                '<span class="text-xs text-gray-500 tabular-nums shrink-0">' + esc(i.why) + '</span></button>';
            }).join('') + '</div>' + (items.length > 40 ? '<div class="text-xs text-gray-500 pt-1">and ' + (items.length - 40) + ' more</div>' : '')
          : '<div class="text-sm text-gray-500">None.</div>') +
        '</td></tr>';
    }

    return '<div class="overflow-auto border border-gray-200 rounded"><table class="w-full border-collapse">' +
      '<thead class="bg-gray-25">' + head + '</thead><tbody>' + body + drillRow + '</tbody></table></div>';
  }

  function dtTable(fids) {
    var seen = {}, rows = [];
    fids.forEach(function (f) {
      [RUN.real, RUN.sim].forEach(function (m) {
        var fm = m.byFeeder[f];
        if (!fm) return;
        Object.keys(fm.perDT).forEach(function (d) { seen[d] = true; });
      });
    });
    Object.keys(seen).forEach(function (d) {
      var r = vrOf(RUN.real, d), sm = vrOf(RUN.sim, d);
      rows.push({ id: d, real: r, sim: sm, change: (r == null || sm == null) ? null : sm - r, st: dtStatus(d) });
    });
    rows.sort(function (a, b) {
      if (dtSort === 'name') return NODES[a.id].name.localeCompare(NODES[b.id].name);
      // a DT that lost supply, or gained it, outranks any percentage move
      var ag = a.sim == null || a.real == null ? 1 : 0, bg = b.sim == null || b.real == null ? 1 : 0;
      if (ag !== bg) return bg - ag;
      if (dtSort === 'sim') return (b.sim == null ? -1 : b.sim) - (a.sim == null ? -1 : a.sim);
      return Math.abs(b.change || 0) - Math.abs(a.change || 0);
    });
    var sortBtn = function (k, label) {
      return '<button type="button" data-dtsort="' + k + '" class="px-2 py-1 rounded text-xs font-semibold ' +
        (dtSort === k ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100') + '">' + label + '</button>';
    };
    var body = rows.slice(0, 120).map(function (r) {
      var big = (r.change == null) || Math.abs(r.change) >= 0.5;
      return '<tr class="border-t border-gray-200 ' + (big ? 'bg-warning-50' : '') + '">' +
        '<td class="px-3 py-2"><button type="button" data-find="' + r.id + '" class="text-sm text-gray-900 hover:text-brand-600 text-left">' +
        esc(NODES[r.id].name) + '</button>' +
        '<div class="text-xs text-gray-500">' + kva(NODES[r.id].power_rating) + ' \u00b7 ' + NODES[r.id].phase + ' phase</div></td>' +
        '<td class="px-3 py-2">' + (r.st
          ? '<span class="px-2 py-0.5 rounded border text-xs font-semibold ' + r.st.cls + '">' + r.st.label + '</span>' +
            (r.st.note ? '<div class="text-xs text-gray-500 pt-0.5">' + esc(r.st.note) + '</div>' : '')
          : '<span class="text-xs text-gray-400">\u2014</span>') + '</td>' +
        '<td class="px-3 py-2 text-sm text-gray-600 tabular-nums">' + (r.real == null ? '\u2014' : pct(r.real)) + '</td>' +
        '<td class="px-3 py-2 text-sm font-medium tabular-nums" style="color:' + (heatOf(r.sim) || '#98A2B3') + '">' +
        (r.sim == null ? 'Disconnected' : pct(r.sim)) + '</td>' +
        '<td class="px-3 py-2 text-sm font-semibold tabular-nums ' +
        (r.change == null ? 'text-gray-400' : r.change > 0.005 ? 'text-error-700' : r.change < -0.005 ? 'text-success-700' : 'text-gray-400') + '">' +
        (r.change == null ? '\u2014' : (r.change > 0 ? '\u25b2 ' : r.change < 0 ? '\u25bc ' : '') + Math.abs(r.change).toFixed(2) + '%') + '</td></tr>';
    }).join('');
    return '<div class="flex items-center gap-2 pb-2"><div class="text-sm font-semibold text-gray-900 flex-1">DT-level details</div>' +
      '<span class="text-xs text-gray-500">Sort</span>' + sortBtn('change', 'Biggest change') + sortBtn('sim', 'Worst drop') + sortBtn('name', 'Name') + '</div>' +
      '<div class="overflow-auto border border-gray-200 rounded max-h-[26rem]"><table class="w-full border-collapse">' +
      '<thead class="bg-gray-25 sticky top-0"><tr>' +
      ['Distribution transformer', 'Status', 'Real grid', 'Simulated', 'Change'].map(function (h) {
        return '<th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">' + h + '</th>';
      }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      (rows.length > 120 ? '<div class="text-xs text-gray-500 pt-1">Showing 120 of ' + num(rows.length) + ' DTs</div>' : '');
  }

  function changeLogTable() {
    if (!SCEN.changes.length) return '<div class="text-sm text-gray-500">No changes in this scenario.</div>';
    return '<div class="overflow-auto border border-gray-200 rounded"><table class="w-full border-collapse">' +
      '<thead class="bg-gray-25"><tr>' + ['#', 'Action', 'Asset', 'Before', 'After'].map(function (h) {
        return '<th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">' + h + '</th>';
      }).join('') + '</tr></thead><tbody>' +
      SCEN.changes.map(function (c) {
        var st = CHANGE_STYLE[c.type];
        var before = '', after = '';
        if (c.type === 'relink') {
          before = c.from.parentName + ' \u00b7 ' + c.from.feederName + ' \u00b7 ' + (c.from.span == null ? '\u2014' : c.from.span + ' m');
          after = c.to.parentName + ' \u00b7 ' + c.to.feederName + ' \u00b7 ' + (c.to.span == null ? '\u2014' : c.to.span + ' m');
        } else if (c.type === 'unlink') {
          before = 'fed from ' + c.from.parentName;
          after = 'cut \u00b7 ' + num(c.stats.dts) + ' DTs, ' + kva(c.stats.kva) + ' off supply';
        } else {
          before = Object.keys(c.from.fields).map(function (k) { return k + ' ' + c.from.fields[k]; }).join(', ');
          after = Object.keys(c.to.fields).map(function (k) { return k + ' ' + c.to.fields[k]; }).join(', ');
        }
        return '<tr class="border-t border-gray-200"><td class="px-3 py-2 text-sm text-gray-500 tabular-nums">' + c.seq + '</td>' +
          '<td class="px-3 py-2"><span class="px-2 py-0.5 rounded border text-xs font-semibold ' + st.chip + '">' + st.label + '</span></td>' +
          '<td class="px-3 py-2"><button type="button" data-find="' + c.node + '" class="text-sm text-gray-900 hover:text-brand-600 text-left">' + esc(c.label) + '</button></td>' +
          '<td class="px-3 py-2 text-sm text-gray-600">' + esc(before) + '</td>' +
          '<td class="px-3 py-2 text-sm text-gray-900">' + esc(after) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function reportPanel() {
    if (!reportOpen || !RUN) return '';
    var aff = RUN.affected.length ? RUN.affected : Object.keys(RUN.sim.byFeeder).slice(0, 3);
    var when = RUN.kind === 'lf'
      ? new Date(RUN.day).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + RUN.slot
      : 'connected load';
    return '<div class="absolute inset-0 z-50 bg-white flex flex-col">' +
      '<div class="px-6 py-4 border-b border-gray-200 flex items-start gap-4">' +
      '<div class="flex-1"><div class="text-xl font-semibold text-gray-900">Simulation report</div>' +
      '<div class="text-sm text-gray-500 mt-0.5">' + (RUN.kind === 'vr' ? 'Voltage Regulation Analysis' : 'Load Flow Analysis') +
      ' \u00b7 ' + esc(SCEN.name || 'no scenario') + ' \u00b7 ' + when + '</div></div>' +
      '<button type="button" data-act="report" class="h-9 px-3 rounded border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50">Close</button></div>' +
      '<div class="flex-1 overflow-auto px-6 py-5 flex flex-col gap-6">' +
      '<div><div class="text-sm font-semibold text-gray-900 pb-2">Affected feeders, side by side</div>' +
      '<div class="text-xs text-gray-500 pb-2">' + aff.length + ' feeder' + (aff.length === 1 ? '' : 's') +
      ' touched by this scenario. Impact is red when the change makes things worse, whichever way the number moved.</div>' +
      paramTable(aff) + '</div>' +
      '<div><div class="text-sm font-semibold text-gray-900 pb-2">Change log</div>' + changeLogTable() + '</div>' +
      '<div>' + dtTable(aff) + '</div>' +
      '</div></div>';
  }

  /* ===================================================================
     6. MOUNT
     =================================================================== */
  function render() {
    var isSld = view === 'sld';
    var titleCard = isSld && SCEN.id
      ? '<div class="absolute left-6 top-6 z-20 bg-white border border-gray-200 rounded shadow-lg px-4 py-3">' +
        '<div class="text-xl font-semibold text-gray-900">' + esc(SCEN.name) + '</div>' +
        '<div class="text-md text-gray-400">Simulation Mode</div></div>'
      : '';
    var body = view === 'map'
      ? '<div id="canvas" class="flex-1 relative overflow-hidden bg-light-indigo pz-host">' +
        '<div id="pz" class="pz absolute left-0 top-0">' +
        (window.ELECTRA_MAP ? window.ELECTRA_MAP.html() : '') + '</div>' + toolbar() + '</div>'
      : view === 'report'
      ? '<div id="view-report" class="flex-1 min-w-0 min-h-0 overflow-auto">' +
        (window.ELECTRA_REPORT ? window.ELECTRA_REPORT.html() : '') + '</div>'
      : isSld
      ? '<div id="canvas" class="flex-1 relative overflow-hidden bg-light-indigo pz-host">' +
        '<div id="pz" class="pz absolute left-0 top-0">' + renderCanvas() + '</div>' +
        titleCard + resultBar() + pickBar() + toolbar() +
        confirmPanel() + runDialog() + reportPanel() + '</div>' +
        panel() + changesPanel()
      : '<div id="canvas" class="flex-1 relative overflow-hidden bg-light-indigo pz-host">' +
        '<div id="pz" class="pz absolute left-0 top-0">' + networkGrid() + '</div>' +
        jurisPill() + jurisPopover() + toolbar() + '</div>';
    document.getElementById('app').innerHTML =
      sidebar() +
      '<div class="flex-1 min-w-0 flex flex-col">' + header() +
      '<div class="flex-1 relative flex min-h-0">' + body + '</div></div>';
    sizeGrid();
    applyCam();
    if (view === 'map' && window.ELECTRA_MAP) window.ELECTRA_MAP.mount();
    if (view === 'report' && window.ELECTRA_REPORT) window.ELECTRA_REPORT.mount();
  }

  // the jurisdiction grid is `w-fit` inside the canvas, so it wraps at its width
  function sizeGrid() {
    if (view !== 'network') return;
    var c = document.getElementById('canvas'), pz = document.getElementById('pz');
    if (c && pz && c.clientWidth) pz.style.width = c.clientWidth + 'px';
  }

  function applyCam() {
    var el = document.getElementById('pz');
    if (el) el.style.transform = 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.k + ')';
    var z = document.getElementById('zoomLbl');
    if (z) z.textContent = Math.round(cam.k * 100) + '%';
  }

  // the svg's own origin is the viewBox min, so screen = (world − vb) · k + cam
  function recenter() {
    var c = document.getElementById('canvas');
    if (!c || !c.clientWidth) return;
    if (view === 'network') {
      var pzn = document.getElementById('pz');
      if (!pzn) return;
      pzn.style.width = '';
      var gw = pzn.scrollWidth, gh = pzn.scrollHeight;
      cam.k = Math.max(0.08, Math.min(1, Math.min((c.clientWidth - 48) / gw, (c.clientHeight - 48) / gh)));
      cam.x = Math.max(0, (c.clientWidth - gw * cam.k) / 2);
      cam.y = 24;
      applyCam();
      return;
    }
    if (!BOUNDS) return;
    var padX = 120, padY = 80;
    var w = (BOUNDS.x1 - BOUNDS.x0) + padX * 2, h = (BOUNDS.y1 - BOUNDS.y0) + padY * 2;
    cam.k = Math.max(0.04, Math.min(1, Math.min(c.clientWidth / w, c.clientHeight / h)));
    var vbx = BOUNDS.x0 - 100, vby = BOUNDS.y0 - 50;
    cam.x = c.clientWidth / 2 - (((BOUNDS.x0 + BOUNDS.x1) / 2) - vbx) * cam.k;
    // top-anchored when the drawing is taller than the canvas, centred when it fits
    var drawn = (BOUNDS.y1 - BOUNDS.y0) * cam.k;
    var topGap = drawn + padY * 2 < c.clientHeight ? (c.clientHeight - drawn) / 2 : padY;
    cam.y = topGap - (BOUNDS.y0 - vby) * cam.k;
    applyCam();
  }

  function goto(v) {
    view = v;
    selected = null;
    panelTab = 'Summary';
    if (v === 'sld') PROPS.shown_nodes = [PROPS.substation_id];
    cam.x = 0; cam.y = 0; cam.k = 1;
    render();
    if (v === 'sld') requestAnimationFrame(function () { recenter(); setTimeout(recenter, 120); });
    if (v === 'map') requestAnimationFrame(function () { fitMap(); setTimeout(fitMap, 120); });
  }

  // the map plate is a fixed-size drawing, so entering the view frames all of it
  function fitMap() {
    var c = document.getElementById('canvas');
    if (!c || !c.clientWidth || !window.ELECTRA_MAP || !window.ELECTRA_MAP.size) return;
    var s = window.ELECTRA_MAP.size(), pad = 32;
    var k = Math.min((c.clientWidth - pad * 2) / s.w, (c.clientHeight - pad * 2) / s.h);
    cam.k = Math.max(0.04, Math.min(2, k));
    cam.x = (c.clientWidth - s.w * cam.k) / 2;
    cam.y = (c.clientHeight - s.h * cam.k) / 2;
    applyCam();
  }

  // the toolbar's +/- hold the canvas centre, as wheel zoom holds the pointer
  function zoomBy(f) {
    var c = document.getElementById('canvas');
    var k0 = cam.k;
    cam.k = Math.max(0.04, Math.min(2, cam.k * f));
    if (c) {
      var px = c.clientWidth / 2, py = c.clientHeight / 2, r = cam.k / k0;
      cam.x = px - (px - cam.x) * r;
      cam.y = py - (py - cam.y) * r;
    }
    applyCam();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (expOpen && !t.closest('[data-exp]')) {
      expOpen = false; expNote = '';
      render();
      return;                      /* this click only dismissed the menu */
    }
    var toSld = t.closest('[data-open-sld]');
    if (toSld) { goto('sld'); return; }
    var tog = t.closest('[data-toggle]');
    if (tog) {
      var nid = tog.getAttribute('data-toggle');
      var i = PROPS.shown_nodes.indexOf(nid);
      if (i >= 0) PROPS.shown_nodes.splice(i, 1); else PROPS.shown_nodes.push(nid);
      render(); return;
    }
    var rk = t.closest('[data-runkind]');
    if (rk) { runKind = rk.getAttribute('data-runkind'); render(); return; }
    var rs = t.closest('[data-runslot]');
    if (rs) { runSlot = rs.getAttribute('data-runslot'); render(); return; }
    var dr = t.closest('[data-drill]');
    if (dr) {
      var parts = dr.getAttribute('data-drill').split('|');
      drill = (drill && drill.feeder === parts[0] && drill.key === parts[1]) ? null : { feeder: parts[0], key: parts[1] };
      render(); return;
    }
    var ds = t.closest('[data-dtsort]');
    if (ds) { dtSort = ds.getAttribute('data-dtsort'); render(); return; }
    var pk = t.closest('[data-pick]');
    if (pk && pick) { confirmBox = { kind: 'relink', node: pick.node, target: pk.getAttribute('data-pick') }; render(); return; }
    var tgt = t.closest('[data-target]');
    if (tgt && pick) { confirmBox = { kind: 'relink', node: pick.node, target: tgt.getAttribute('data-target') }; render(); return; }
    var un = t.closest('[data-undo]');
    if (un) { undoChange(un.getAttribute('data-undo')); render(); return; }
    var jsv = t.closest('[data-jsval]');
    if (jsv) {
      var bits = jsv.getAttribute('data-jsval').split('|');
      var order = JS_FIELDS.map(function (f) { return f[0]; });
      var at = order.indexOf(bits[0]);
      jsel[bits[0]] = bits[1];
      order.slice(at + 1).forEach(function (k) { jsel[k] = ''; });
      jsOpen = null; jsQuery = '';
      render(); return;
    }
    var jsb = t.closest('[data-js]');
    if (jsb) {
      var k2 = jsb.getAttribute('data-js');
      jsOpen = jsOpen === k2 ? null : k2; jsQuery = '';
      render();
      var jq = document.getElementById('js-q');
      if (jq) jq.focus();
      return;
    }
    var find = t.closest('[data-find]');
    if (find) { reportOpen = false; reveal(find.getAttribute('data-find')); return; }
    var tab = t.closest('[data-tab]');
    if (tab) { panelTab = tab.getAttribute('data-tab'); render(); return; }
    var act = t.closest('[data-act]');
    if (act) {
      var a = act.getAttribute('data-act');
      if (a === 'recenter') recenter();
      else if (a === 'juris') { jurOpen = !jurOpen; jsOpen = null; jsQuery = ''; render(); }
      else if (a === 'juris-close') { jurOpen = false; jsOpen = null; jsQuery = ''; render(); }
      else if (a === 'juris-clear') { jsel = { zone: '', circle: '', division: '', subdivision: '' }; jsOpen = null; jsQuery = ''; render(); }
      else if (a === 'bar-view') { barTab = barTab === 'view' ? null : 'view'; render(); }
      else if (a === 'bar-layers') { barTab = barTab === 'layers' ? null : 'layers'; render(); }
      else if (a === 'bar-close') { barTab = null; render(); }
      else if (a === 'by-feeder') { byFeeder = !byFeeder; render(); }
      else if (a === 'spans') { showSpans = !showSpans; render(); }
      else if (a === 'new-scen') { startScenario('Scenario ' + new Date().toLocaleDateString('en-GB')); render(); }
      else if (a === 'discard-scen') { discardScenario(); pick = null; confirmBox = null; changesOpen = false; render(); }
      else if (a === 'changes') { changesOpen = !changesOpen; render(); }
      else if (a === 'relink') { pick = { kind: 'relink', node: selected }; changesOpen = false; confirmBox = null; render(); }
      else if (a === 'unlink') { confirmBox = { kind: 'unlink', node: selected }; render(); }
      else if (a === 'edit-asset') { confirmBox = { kind: 'edit', node: selected }; render(); }
      else if (a === 'cancel-pick') { pick = null; render(); }
      else if (a === 'cancel-confirm') { confirmBox = null; render(); }
      else if (a === 'open-run') { runBox = true; render(); }
      else if (a === 'cancel-run') { runBox = null; render(); }
      else if (a === 'clear-run') { RUN = null; metricMode = 'off'; reportOpen = false; render(); }
      else if (a === 'report') { reportOpen = !reportOpen; drill = null; render(); }
      else if (a === 'close-drill') { drill = null; render(); }
      else if (a === 'do-run') {
        var ds2 = document.getElementById('run-day');
        if (ds2) runDay = ds2.value;
        runAnalysis(runKind, runDay, runSlot);
        runBox = null; render();
      }
      else if (a === 'do-confirm') {
        var cb = confirmBox;
        if (cb) {
          if (cb.kind === 'relink') commitRelink(cb.node, cb.target);
          else if (cb.kind === 'unlink') commitUnlink(cb.node);
          else if (cb.kind === 'edit') commitEdit(cb.node);
        }
        confirmBox = null; pick = null; render();
      }
      else if (a === 'to-network') { if (view !== 'network') goto('network'); }
      else if (a === 'to-map') { if (view !== 'map') goto('map'); }
      else if (a === 'to-report') { if (view !== 'report') goto('report'); }
      else if (a === 'zi') zoomBy(1.25);
      else if (a === 'zo') zoomBy(1 / 1.25);
      else if (a === 'close-panel') { selected = null; render(); }
      else if (a === 'exp-menu') { expOpen = !expOpen; expNote = ''; render(); }
      else if (a === 'exp-png') doExport('png');
      else if (a === 'exp-jpg') doExport('jpg');
      return;
    }
    var nd = t.closest('[data-id]');
    if (nd) { selected = nd.getAttribute('data-id'); render(); return; }
  });

  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'run-day') return;
    runDay = e.target.value;
    render();
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'js-q') {
      jsQuery = e.target.value;
      var jl = document.getElementById('js-list');
      if (jl && jsOpen) jl.innerHTML = jsListHTML(jsOpen);
      return;
    }
    if (!e.target || e.target.id !== 'q') return;
    query = e.target.value;
    results = searchNodes(query);
    var box = document.getElementById('qr');
    if (box) box.innerHTML = searchResults();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (query) { query = ''; results = []; var b = document.getElementById('qr'); if (b) b.innerHTML = ''; var q = document.getElementById('q'); if (q) q.value = ''; }
  });

  // PanZoom, as the real module's hook behaves
  (function () {
    var drag = null;
    document.addEventListener('pointerdown', function (e) {
      var c = document.getElementById('canvas');
      if (!c || !c.contains(e.target) || e.target.closest('button')) return;
      drag = { sx: e.clientX, sy: e.clientY, x: cam.x, y: cam.y, moved: false };
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      cam.x = drag.x + dx; cam.y = drag.y + dy; applyCam();
    });
    document.addEventListener('pointerup', function () { drag = null; });
    document.addEventListener('wheel', function (e) {
      var c = document.getElementById('canvas');
      if (!c || !c.contains(e.target)) return;
      e.preventDefault();
      var r = c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      var wx = (px - cam.x) / cam.k, wy = (py - cam.y) / cam.k;
      cam.k = Math.max(0.04, Math.min(2, cam.k * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
      cam.x = px - wx * cam.k; cam.y = py - wy * cam.k;
      applyCam();
    }, { passive: false });
    window.addEventListener('resize', function () { sizeGrid(); applyCam(); });
  })();

  window.ELECTRA = { PROPS: PROPS, NODES: NODES, G: G, layout: layout, render: render,
                    goto: goto, colourOf: colourOf, feederOf: feederOf,
                    view: function () { return view; },
                    reveal: reveal, SCEN: function () { return SCEN; },
                    runAnalysis: runAnalysis, computeAll: computeAll, feeders11: feeders11,
                    RUN: function () { return RUN; } };
  render();
  // the canvas has no width until layout settles
  requestAnimationFrame(applyCam);
})();
