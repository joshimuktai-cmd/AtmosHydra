/* Electra SLD module — design base.
   The inventory is Electra's: the same data contract, the same screens, the same
   components, the same controls. Nothing here exists that the live module does not
   have. The look is the EDGE ELECTRA line-view Figma — its variables and its
   component specs. Nothing here is production code; it exists to be redesigned on. */
(function () {
  'use strict';

  /* What a DT is drawing, as a percentage of its rating. A DT edited through
     the panel's form carries `load_level`, and that is what the planner just
     chose, so it wins; otherwise the fixture's metered `load_pct` stands, and
     a DT with neither is read at 60%. Declared here because the sweep in
     computeFeeder and the carried-load rollup must agree on one answer. */
  function effLoadPct(n) {
    if (!n) return 60;
    /* a solar rooftop is generation, not load: it draws nothing, and what it
       produces is not modelled in this base */
    if (n.solar) return 0;
    if (n.load_level !== undefined && n.load_level !== null && n.load_level !== '') {
      var lv = Number(n.load_level);
      if (!isNaN(lv)) return lv;
    }
    return Number(n.load_pct) || 60;
  }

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

  function mkSubstation(name, parent, inV, outV, mva) {
    return put({
      id: id('asset'), name: name, parent: parent, type: 'substation', children: [],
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
      dre: false, internal_id: '2-9-1-1-11-' + (100 + Math.floor(rnd() * 99)),
      feeder_type: ['Overhead', 'Underground', 'Mixed'][Math.floor(rnd() * 3)],
      ground_clearance: (5.5 + Math.floor(rnd() * 21) / 10).toFixed(1),
      crossing: Math.floor(rnd() * 5), joints: Math.floor(rnd() * 10)
    });
  }
  /* The analysis needs a conductor and a span per section, and a load per DT.
     These are modelled attributes, exactly as the merged app models them, not
     anything derived from the placeholder lat/lng. */
  var CONDUCTORS = [['Dog', 300], ['Raccoon', 240], ['Rabbit', 190], ['Weasel', 150], ['Squirrel', 115]];

  function mkPole(name, parent, feeder) {
    /* This pick is superseded by sizeConductors(), which sets every
       conductor from the load its section carries once the tree exists. The
       rnd() call stays so the seeded stream -- and so every name, rating and
       span length after it -- is unchanged. */
    var c = CONDUCTORS[Math.floor(rnd() * CONDUCTORS.length)];
    return put({
      id: id('asset'), name: name, parent: parent, type: 'pole', path: [], phase: null, children: [],
      conductor: c[0], conductor_rating: c[1], span_length: 45 + Math.floor(rnd() * 75),
      asset_code: null, power_rating: null, feeder: feeder,
      internal_id: '2-9-1-1-11-111-32-' + (1 + Math.floor(rnd() * 300)),
      incoming_voltage: null, outgoing_voltage: null, photos: [], commission_year: null,
      fencing: null, lat: 76.24 + rnd() * 0.02, lng: 27.62 + rnd() * 0.02
    });
  }
  /* The fixture's own copies of the picker lists. CONSUMER_CLASS and the
     metering lists are declared with the form, far below this, and `var` would
     still be undefined here when the network is built. */
  var FIX_CLASS = ['Domestic', 'Non-Domestic', 'Agricultural', 'Small Industrial',
                   'Medium Industrial', 'Large Industrial', 'Public Street Lighting',
                   'Public Water Works', 'Mixed Load'];
  var FIX_MOUNT = ['Plinth', 'Pole', 'Platform'];
  var FIX_DTTYPE = ['Conventional', 'CSP', 'Compact'];
  var FIX_OWNER = ['DISCOM', 'Consumer', 'REC'];
  var FIX_AREA = ['Urban', 'Rural', 'Industrial'];

  function mkDT(name, parent, feeder) {
    var threePh = rnd() > 0.8;
    return put({
      id: id('asset'), name: name, parent: parent, type: 'dist_substation', path: [], children: [],
      phase: threePh ? '3' : '1', asset_code: String(2263012000 + Math.floor(rnd() * 999)),
      /* a 1-phase DT hangs off one of the three; a 3-phase one takes all three */
      phase_connection: threePh ? '' : ['R-N', 'Y-N', 'B-N'][Math.floor(rnd() * 3)],
      power_rating: String([5000, 10000, 16000, 25000, 63000, 100000][Math.floor(rnd() * 6)]),
      conductor: 'Squirrel', conductor_rating: 20, span_length: 8 + Math.floor(rnd() * 22),
      load_pct: 24 + Math.floor(rnd() * 72), consumers: 8 + Math.floor(rnd() * 90),
      consumer_class: FIX_CLASS[Math.floor(rnd() * FIX_CLASS.length)],
      mounting: FIX_MOUNT[Math.floor(rnd() * FIX_MOUNT.length)],
      dt_type: FIX_DTTYPE[Math.floor(rnd() * FIX_DTTYPE.length)],
      ownership: FIX_OWNER[Math.floor(rnd() * FIX_OWNER.length)],
      area_type: FIX_AREA[Math.floor(rnd() * FIX_AREA.length)],
      feeder: feeder, internal_id: '2-9-1-1-11-111-33-' + (1 + Math.floor(rnd() * 300)),
      incoming_voltage: '11000', outgoing_voltage: threePh ? '415' : '230',
      photos: [], commission_year: String(2004 + Math.floor(rnd() * 21)), fencing: 'false',
      lat: 76.24 + rnd() * 0.03, lng: 27.62 + rnd() * 0.02
    });
  }

  // the Bansur tree
  var GSS = mkSubstation('VSS@[132 KV GSS BANSUR]', null, 132000, 33000, 200);
  /* These four were hardcoded (13 / 84 / 11 / 9126) while the tree below
     carries nine feeders and a few hundred DTs, so the card claimed twenty
     times what it opens. countUnder() below sets them from the tree once it
     is built, the way the L2 substation card already counts its own. */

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
            var pole = mkPole('Pole-' + p, prev, f11.id);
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
    } else {
      /* Live shows an expander on every feeder because every feeder has assets
         under it. Only Navalpura carried a network here, so the rest were dead
         pills with no toggle. Each now gets a short chain of its own. */
      var prev33 = f.id, p33 = 1, made33 = 0, want33 = 8 + Math.floor(rnd() * 8);
      while (made33 < want33) {
        var pole33 = mkPole('Pole-' + p33, prev33, f.id);
        (prev33 === f.id ? f : NODES[prev33]).children.push(pole33.id);
        prev33 = pole33.id; p33++;
        var n33 = Math.min(want33 - made33, 1 + Math.floor(rnd() * 3));
        for (var d33 = 0; d33 < n33; d33++) {
          pole33.children.push(mkDT(DT_NAMES[made33 % DT_NAMES.length] + ' ' + p33, pole33.id, f.id).id);
          made33++;
        }
      }
    }
  });

  /* --- geography -------------------------------------------------------
     The fixture's lat/lng used to be independent noise, so any distance taken
     between two assets was meaningless and the four review findings that need
     geometry were left open. They are now LAID OUT from the span lengths the
     model already carries: the GSS sits on Bansur, each feeder leaves on its
     own bearing, and every pole stands span_length metres beyond the one
     before it, wandering a little. A DT sits off its pole by its own span.

     So a distance measured here is true WITHIN the model — it is the conductor
     the model says is there. It is a layout, not survey data, and nothing here
     claims to be where JVVNL's real plant stands.

     Live's payload quirk is kept: `lat` holds the longitude, `lng` the latitude. */
  var ORIGIN = { lon: 76.3449, lat: 27.6872 };     // Bansur, Alwar
  var M_LAT = 1 / 111320;
  function mPerLon(lat) { return 1 / (111320 * Math.cos(lat * Math.PI / 180)); }

  function setLL(n, lon, lat) { n.lat = lon; n.lng = lat; }   // quirk kept
  function lonOf(n) { return n ? Number(n.lat) : null; }
  function latOf(n) { return n ? Number(n.lng) : null; }

  // metres between two nodes, equirectangular — fine over a few km
  function metresBetween(a, b) {
    if (!a || !b) return null;
    var la = latOf(a), lb = latOf(b);
    var dy = (lb - la) / M_LAT;
    var dx = (lonOf(b) - lonOf(a)) / mPerLon((la + lb) / 2);
    return Math.sqrt(dx * dx + dy * dy);
  }

  /* M7: every substation the search lists can be opened, so this has to lay
     out whichever one is being built -- it was written against the one
     hardcoded GSS and its one origin. */
  function layGeography(root, origin) {
    root = root || GSS;
    origin = origin || ORIGIN;
    setLL(root, origin.lon, origin.lat);
    var feeders = root.children.filter(function (k) { return NODES[k] && NODES[k].type === 'feeder'; });

    feeders.forEach(function (fid, i) {
      // fan the feeders around the station, with enough jitter that two of
      // them can wander towards each other and cross
      var bearing = (360 / feeders.length) * i + (rnd() - 0.5) * 22;
      walkFeeder(NODES[fid], origin.lon, origin.lat, bearing);
    });

    function step(lon, lat, bearing, metres) {
      var r = bearing * Math.PI / 180;
      return [lon + Math.sin(r) * metres * mPerLon(lat), lat + Math.cos(r) * metres * M_LAT];
    }

    function walkFeeder(f, lon, lat, bearing) {
      if (!f) return;
      setLL(f, lon, lat);
      (f.children || []).forEach(function (k) {
        var c = NODES[k];
        if (!c) return;
        if (c.type === 'substation') {
          // a sub-substation sits a short way out, then its own feeders fan on
          var at = step(lon, lat, bearing, 900 + rnd() * 700);
          setLL(c, at[0], at[1]);
          var subF = (c.children || []).filter(function (x) { return NODES[x] && NODES[x].type === 'feeder'; });
          subF.forEach(function (sf, j) {
            walkFeeder(NODES[sf], at[0], at[1], bearing + (j - (subF.length - 1) / 2) * (120 / Math.max(1, subF.length)));
          });
        } else if (c.type === 'pole') {
          walkChain(c, lon, lat, bearing);
        }
      });
    }

    function walkChain(pole, lon, lat, bearing) {
      var b = bearing, cur = pole, cl = lon, ct = lat, guard = 0;
      while (cur && guard++ < 5000) {
        b += (rnd() - 0.5) * 24;                       // the line wanders
        var at = step(cl, ct, b, Number(cur.span_length) || 60);
        cl = at[0]; ct = at[1];
        setLL(cur, cl, ct);
        (cur.children || []).forEach(function (k, j) {
          var c = NODES[k];
          if (!c || c.type !== 'dist_substation') return;
          // the DT hangs off the line, alternating sides
          var off = step(cl, ct, b + (j % 2 ? 90 : -90), Number(c.span_length) || 15);
          setLL(c, off[0], off[1]);
        });
        cur = (cur.children || []).map(function (k) { return NODES[k]; })
          .filter(function (c) { return c && c.type === 'pole'; })[0];
      }
    }
  }
  layGeography(GSS, ORIGIN);

  /* --- conductor sizing -------------------------------------------------
     `mkPole` used to pick a conductor at RANDOM from the five, with no regard
     for what the span carries. That is how a feeder head carrying 4.6 MVA
     ended up on Squirrel, rated 115 A, at 210% of its conductor -- a figure
     the thermal result reported faithfully off a network nobody would build.

     Conductors are sized here instead, the way a distribution network is
     actually built: from the current the section has to carry, heaviest at
     the feeder head and tapering as load drops off behind it.

     Two things keep the picture honest rather than perfect:

     - each feeder has grown by its own amount since it was built (1.00 to
       1.59, deterministic per feeder), and the conductor was sized for the
       load of that earlier day at 80% utilisation. A feeder that has grown
       little is comfortable; one that has grown by half runs its head near
       its limit, which is what an ageing 11 kV feeder looks like;
     - a deterministic 14% of sections were never uprated and sit one rung
       below where sizing would put them -- the ordinary reason a real
       section ends up over its rating.

     So overloads still occur, but they are modest and they occur WHERE the
     load is, rather than wherever the random number generator landed. Set
     GROWTH_MAX to 0 and UPRATE_MISS to 0 for a network with no thermal
     stress at all. */
  var LADDER = [['Squirrel', 115], ['Weasel', 150], ['Rabbit', 190],
                ['Raccoon', 240], ['Dog', 300]];
  var TARGET_UTIL = 0.8;      // a newly built section sits at 80% of rating
  var GROWTH_MAX = 60;        // a feeder has grown up to 59% since it was built
  var UPRATE_MISS = 14;       // % of sections never uprated as load grew

  function sizeConductors() {
    /* the load each section carries, on the same model the analysis uses:
       a DT's rating at its own load percentage, summed downstream */
    var carried = {};
    function roll(id) {
      var n = NODES[id];
      if (!n) return 0;
      var sum = n.type === 'dist_substation'
        ? (Number(n.power_rating) || 0) * (effLoadPct(n) / 100) : 0;
      (n.children || []).forEach(function (c) { sum += roll(c); });
      carried[id] = sum;
      return sum;
    }
    Object.keys(NODES).forEach(function (k) {
      if (NODES[k].type === 'feeder') roll(k);
    });

    function growth(fid) { return 1 + (hash32('growth|' + fid) % GROWTH_MAX) / 100; }

    Object.keys(NODES).forEach(function (k) {
      var n = NODES[k];
      if (n.type !== 'pole' && n.type !== 'dist_substation') return;
      var f = NODES[n.feeder];
      var volts = Number(f && f.voltage) || 11000;
      var now = (carried[k] || 0) / (Math.sqrt(3) * volts);          // amps today
      var then = now / growth(n.feeder || '');                        // when it was built
      var want = then / TARGET_UTIL;
      var i = 0;
      while (i < LADDER.length - 1 && LADDER[i][1] < want) i++;
      // the sections that were never uprated as the load grew past them
      if (i > 0 && hash32('uprate|' + k) % 100 < UPRATE_MISS) i--;
      n.conductor = LADDER[i][0];
      n.conductor_rating = LADDER[i][1];
    });
  }
  sizeConductors();

  /* A pole's panel showed Code and Commission Year as NA. Live's pole panel
     has both, so they are rows this fixture never filled rather than rows to
     drop. They are drawn from the pole's OWN internal_id, not from rnd():
     mkPole keeps a dead rnd() call precisely so the seeded stream stays put,
     and taking new draws here would shift every name, rating and span length
     after it. Same input, same output, and the rest of the fixture untouched.
     The other three NAs on a pole are derived where they are shown, because
     the model already holds what they are made of; see the panel. */
  function fillPoleIdentity() {
    Object.keys(NODES).forEach(function (k) {
      var n = NODES[k];
      if (n.type !== 'pole') return;
      var tail = Number(String(n.internal_id || '').replace(/\D/g, '').slice(-4) || 0);
      if (n.asset_code == null) n.asset_code = String(3310450000 + (tail % 1000));
      if (n.commission_year == null) n.commission_year = 2004 + (tail % 19);
    });
  }
  fillPoleIdentity();

  /* A substation had no internal_id, no asset_code and no commission year, so
     its panel read NA for all three. Derived from its own NAME, which is
     stable and takes no draw from the seeded stream. */
  function fillSubstationIdentity() {
    Object.keys(NODES).forEach(function (k) {
      var n = NODES[k];
      if (n.type !== 'substation') return;
      var h = 0, nm = String(n.name || '');
      for (var i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) >>> 0;
      if (n.internal_id == null) n.internal_id = '2-9-1-1-' + (10 + h % 90);
      if (n.asset_code == null) n.asset_code = String(4410000 + (h % 1000));
      if (n.commission_year == null) n.commission_year = 1996 + (h % 25);
    });
  }
  fillSubstationIdentity();

  /* Every headline count on a substation card, taken off the tree rather than
     asserted beside it. Walks children directly: kidsAll() is defined with the
     canvas, far below, and reads the same links. */
  function countUnder(ss) {
    var c = { f33: 0, f11: 0, dre: 0, dt: 0 };
    (function walk(id) {
      var n = NODES[id];
      if (!n) return;
      (n.children || []).forEach(function (kid) {
        var k = NODES[kid];
        if (!k) return;
        if (k.type === 'feeder') { if (Number(k.voltage) >= 33000) c.f33++; else c.f11++; if (k.dre) c.dre++; }
        else if (k.type === 'dist_substation') c.dt++;
        walk(kid);
      });
    })(ss.id);
    ss.num_33kv_feeder = c.f33; ss.num_11kv_feeder = c.f11;
    ss.num_dre = c.dre; ss.num_dist_substation = c.dt;
  }
  Object.keys(NODES).forEach(function (k) {
    if (NODES[k].type === 'substation') countUnder(NODES[k]);
  });

  /* ===================================================================
     M7: "Search now lists every substation, but only Bansur opens. The
     others say 'No network modelled'."

     Only Bansur had a network, and the Show button on every other card did
     nothing. Modelling all 174 up front would be ~200k nodes for a fixture;
     instead a substation's network is built the first time it is OPENED, and
     kept. The seed comes from the substation's own NAME, so the same station
     gives the same network every time -- a planner who opens Chopanki twice
     must not find two different grids.
     =================================================================== */
  var BUILT = {};                      // substation name -> node id

  function seedFor(name) {
    var h = 2166136261;
    for (var i = 0; i < name.length; i++) {
      h ^= name.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }

  /* a feeder with a chain of poles under it, and DTs hanging off the poles --
     the same shape the 33 kV feeders in the Bansur fixture already have */
  function growFeeder(f, root, want) {
    var prev = f.id, p = 1, made = 0;
    while (made < want) {
      var pole = mkPole('Pole-' + p, prev, f.id);
      (prev === f.id ? f : NODES[prev]).children.push(pole.id);
      prev = pole.id; p++;
      var n = Math.min(want - made, 1 + Math.floor(rnd() * 4));
      for (var d = 0; d < n; d++) {
        var nm = DT_NAMES[made % DT_NAMES.length] +
          (made >= DT_NAMES.length ? ' ' + (1 + Math.floor(made / DT_NAMES.length)) : '');
        pole.children.push(mkDT(nm, pole.id, f.id).id);
        made++;
      }
    }
  }

  /* M7: open any substation -- building its network the first time, then
     landing on its drawing. Everything that scopes to "the substation we are
     looking at" reads PROPS.substation_id, so switching it is the whole move;
     the view state that described the OLD tree is reset with it. */
  function openSubstation(name) {
    var meta = null;
    allSubstations().some(function (m) { if (m.name === name) { meta = m; return true; } });
    if (!meta) return;
    var rootId = meta.live ? GSS.id : buildSubstation(meta);
    if (!rootId) return;
    PROPS.substation_id = rootId;
    PROPS.shown_nodes = [rootId];
    selected = null; SPANSEL = null; pickFor = null; DTFORM = null; ADDFLOW = null;
    l2Id = null; reportList = null; cutConfirm = null;
    findOpen = false; findQ = ''; findAll = null;
    /* a run describes the grid it was made on, and this is a different grid */
    RUN = null; metricMode = 'off'; compareOn = false;
    goto('sld');
  }

  function buildSubstation(meta) {
    if (BUILT[meta.name]) return BUILT[meta.name];
    var wasSeed = seed;
    seed = seedFor(meta.name);
    try {
      var hv = Number(meta.kv) * 1000;
      var ss2 = mkSubstation(meta.name, null, hv, 33000, Number(meta.mva) || 100);
      /* bigger stations carry more feeders, which is the one thing the
         jurisdiction list actually tells us about them */
      var nf = Math.max(3, Math.min(9, Math.round((Number(meta.mva) || 100) / 32) + 2));
      for (var i = 0; i < nf; i++) {
        var f = mkFeeder('33 kV Feeder ' + (i + 1), ss2.id, 33000, ss2.id);
        ss2.children.push(f.id);
        growFeeder(f, ss2.id, 10 + Math.floor(rnd() * 26));
      }
      /* its own patch of Rajasthan, so two stations never sit on each other
         and a distance taken inside one stays true within it */
      layGeography(ss2, { lon: 75.4 + (seedFor(meta.name) % 3000) / 1000,
                          lat: 26.2 + (seedFor(meta.name + 'x') % 2600) / 1000 });
      sizeConductors();
      countUnder(ss2);
      BUILT[meta.name] = ss2.id;
      return ss2.id;
    } finally { seed = wasSeed; }
  }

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
     card per substation. Only Bansur has a modelled network behind it.
     =================================================================== */
  function ss(name, kv, mva, live) { return { name: name, kv: kv, mva: mva, live: !!live }; }
  /* ===================================================================
     1b. JURISDICTION — Zone > Circle > Division > Subdivision > substations.
     The whole tree, read off the live Network View on 30 Nov 2026:
     3 zones, 14 circles, 45 divisions, 108 subdivisions, 174 substations.
     Each line is kind|name, or A|name|kV|MVA for a substation card.
     Only Bansur has a modelled network behind it.
     =================================================================== */
  function ss(name, kv, mva, live) { return { name: name, kv: kv, mva: mva, live: !!live }; }
  var JURIS_SRC = "Z|JAIPUR_ZONE\nC|KOTPUTLI\nD|XEN_OM_BANSUR\nS|AEN_OM_RAMNAGAR\nA|QA SS|220|200\nA|May 6|220|200\nA|220 KV grid bansur RVPN (Alwar)|220|360\nS|AEN_OM_BANSUR_NEW\nA|VSS@[132 KV GSS BANSUR]|132|200\nS|AEN_OM_NARAINPUR\nA|NARAINPUR 132 KV|132|100\nD|XEN_OM_BEHROR\nS|AEN_OM_NEEMRANA\nA|132 KV SHAHJAHANPUR|132|200\nA|VSS@[132 KV GSS SHAHJAHANPUR]|132|100\nS|AEN_OM_BEHROR\nA|132 KV JAKHARANA|132|100\nA|132KV  BEHROR|132|200\nA|220 KV GSS JAPANI ZONE|220|200\nS|AEN_OM_BEHROR_RURAL\nA|RAMSINGH PURA|220|100\nA|132 KV Keshwana|220|200\nS|AEN_OM_MANDAN\nA|132 GSS SUBSTATION MANDAN|132|75\nD|XEN_OM_KOTPUTALI\nS|AEN_OM_VIRAT NAGAR\nA|132 KV GSS BILWADI|132|100\nS|AEN_OM_PAOTA\nA|132 paota|132|200\nS|AEN_OM_NAREDA\nA|132 kv Narheda|132|100\nS|AEN_OM_KOTPUTALI\nA|220 kv GSS kotputli|220|200\nC|JPDC-SOUTH\nD|XEN_OM_SAMBHAR\nS|AEN_OM_RENWAL\nA|220 / 132 KV GSS RENWAL|132|100\nS|AEN_OM_JOBNER\nA|132 KV GSS HINGONIA|132|100\nA|132KV GSS PRATAPPURA (JOBNER)|132|100\nD|XEN_DD-1_BANIPARK\nS|AEN_OM_BADPEEPLI\nA|132 GSS RAMPUR DABARI|132|100\nA|132 KV SARNA DUNGAR|132|100\nS|AEN_OM_HATOJ\nA|132 KV Champapur, Kalwar Road|132|100\nS|AEN_OM_JAITPURA_NEW\nA|220 KV GSS RVPNL MANOHAR PUR|220|100\nD|XEN_OM_DUDU\nS|AEN_OM_PHAGI\nA|132 KV GSS PHAGI|132|100\nS|AEN_OM_BICHOON\nA|132KV GSS PHULERA|132|100\nS|AEN_OM_DUDU\nA|220KV GSS PHULERA|220|200\nA|MAMANA|132|8\nA|132 KV GSS DUDU|132|100\nD|XEN_DD-2_BANIPARK\nS|AEN_OM_BAGRU\nA|132 KV GSS BAGRU|132|100\nA|220KV GSS SEZ-1|220|10\nS|AEN_INDSTR_AREA_BAGRU\nA|220 KV GSS BAGRU|220|200\nD|XEN_OM_WATIKA\nS|AEN_OM_SANGANER_RURAL_NEW\nA|132KV GSS GONER|132|100\nA|132KV GSS SANGANER RURAL|132|200\nS|AEN_OM_CHAKSU_NEW\nA|132KV GSS CHAKSU|132|100\nS|AEN_OM_WATIKA\nA|132KV GSS WATIKA|132|100\nC|JCC-NORTH\nD|XEN_CD-7_JCC\nS|AEN_G-III_MURLIPURA\nA|132/33KV GSS VKIA|132|135\nS|AEN_G-I_VKIA\nA|VSS@[220 KV GSS VKIA]|220|200\nS|AEN_G-V_SHALIMAR_CHORHA\nA|132/33 KV GSS JHOTWARA|132|100\nD|XEN_CD-5_JCC\nS|AEN_E-II_RAMGANJ\nA|132/33 KV GSS LAKSHMAN DUNGRI|132|100\nD|XEN_CD-1_JCC\nS|AEN_A-I_NALA POWERHOUSE\nA|220 KV GSS NALLA POWER HOUSE JAIPUR|220|200\nS|AEN_A-IV_VAISHALI\nA|132/33 KV VAISHALI NAGAR|132|200\nS|AEN_A-V_BINAYAKA\nA|SIRSI 132 GSS|132|100\nS|AEN_A-II_BHANKROTA\nA|132KV GSS BHANKROTA|132|100\nA|220/ 132/33 KV GSS HEERAPURA|220|200\nD|XEN_CD-3_JCC\nS|AEN_C-IV_KHASA KOTHI\nA|132/33 KV GSS PWD BUNGLOW JAIPUR|132|100\nC|JPDC-NORTH\nD|XEN_OM_CHOMU\nS|AEN_OM_KHEJORLI\nA|Nindola 33/11 Kv|220|100\nS|AEN_A-2_CHOMU\nA|132 KV GSS JATAWALI|132|100\nA|132  KV GSS KALADERA|132|100\nS|AEN_A-1_CHOMU\nA|220 KV GSS NIWANA|220|200\nA|220 KV GSS CHOMU|220|200\nS|AEN_OM_GOVINDGARH_CHOMU\nA|132 KV GSS  GOVINDGARH|132|200\nD|XEN_OM_BASSI\nS|AEN_OM_BANSKHO\nA|TOONGA|132|100\nS|AEN_OM_BASSI\nA|132 DEVGAON (BASSI)|132|100\nA|132 KV GSS BASSI|132|100\nD|XEN_OM_JAMWARAMGARH\nS|AEN_OM_KUNDA KI DHANI_AMBER\nA|220kv Gss kunda Aamer|220|200\nA|132 kv gss kunda Amer|132|200\nA|220 kv GSSKUKUS|220|100\nS|AEN_OM_JAMVA_RAMGARH_NEW\nA|132 KV GSS AANHI|132|100\nA|132 KV GSS JAMWA RAMGARH|132|100\nA|Chawandiya|132|100\nD|XEN_OM_SHAHPURA\nS|AEN_OM_RADAWAS\nA|132 kv GSS markhi|132|100\nS|AEN_OM_SHAHPURA\nA|132KV GSS Shahpura|132|100\nC|JCC-SOUTH\nD|XEN_CD-2_JCC\nS|AEN_B-II_RESIDENCY\nA|132/33 KV CHAMBAL|132|200\nS|AEN_B-I_RAMBAGH\nA|132/33 SMS STADIUM JAIPUR|132|200\nD|XEN_CD-6_JCC\nS|AEN_F-I_SITAPURA\nA|132/33 KV GSS SITAPURA|132|200\nA|VSS@[220/132/33 KV GSS SITAPURA ]|220|200\nS|AEN_F-II_MANSAROVER\nA|VSS@[220 KV GSS MANSAROVAR ]|220|200\nA|132/33 KV GSS SUB STAITON ARAVALI MARG|132|100\nD|XEN_CD-4_JCC\nS|AEN_D-I_JAWAHAR NGR\nA|132/33 JAWAHAR NAGAR|132|200\nS|AEN_D-IV_PURANA GHAT\nA|132/33 KV GSS PURANA GHAT|132|100\nS|AEN_D-III_MALVIYA NGR\nA|132/33 KV GSS RRVPNL MNIT JAIPUR|132|100\nD|XEN_CD-8_JCC\nS|AEN H_III_JAGATAPURA\nA|VSS@[220 KV INDRA GANDHI NAGAR JAGATPURA ]|220|100\nC|ALWAR\nD|XEN_CD_ALWAR\nS|AEN_A5_ALWAR\nA|132 Vigana Nagar|132|100\nS|AEN_OM_MIA\nA|220 KV MIA|220|300\nS|AEN_OM_CHIKANI\nA|132 KVA BAHADURPUR|132|100\nS|AEN_A-4_ALWAR\nA|220KV KALIMORI ALWAR GSS|220|200\nS|AEN_A-1_ALWAR\nA|PINANA|132|100\nD|XEN_OM_RAMGARH\nS|AEN_OM_RAMGARH_NEW\nA|132 KV GSS RAMGARH NEW|132|100\nS|AEN_OM_GOVINDGARH_NEW\nA|132KV GOVINDGARH|132|100\nD|XEN_OM_LAXMMANGARH\nS|AEN_OM_LAXMANGARH\nA|KHERLI|132|100\nA|VSS@[132 KV GSS LAXMANGARH (ALWAR)]|132|100\nD|XEN_DD_ALWAR\nS|AEN_OM_THANAGAZI\nA|132KV GSS THANAGAZI|132|100\nS|AEN_OM_MALAKHERA\nA|132KVGSS MALAKHERA|132|90\nD|XEN_OM_RAJGARH\nS|AEN_OM_RAJGARH\nA|VSS@[132 KV GSS RAJGARH]|132|100\nC|DAUSA\nD|XEN_OM_DAUSA\nS|AEN_A-2_DAUSA\nA|Nihalpura sikandra|132|100\nA|NIHALPURA  SIKANDRA|132|100\nA|132 Degariyabheem|220|100\nA|132 kv chordi|132|100\nA|NANGAL PYARIWAS RRVPNL 132 KV|132|100\nS|AEN_A-1_DAUSA\nA|BAGRI 132 KV|132|100\nA|Mandawar|220|200\nA|LAWAN 132KV|132|100\nA|DAUSA|132|200\nD|XEN_OM_LALSOT\nS|AEN_A-2_LALSOT\nA|VSS@[132 KV GSS LALSOT]|220|200\nD|XEN_OM_SIKRAI\nS|AEN_OM_SIKRAI\nA|SIKRAI|220|200\nD|XEN_OM_MAHUWA\nS|AEN_OM_MAHUA_NEW\nA|Ramgarh Mahuwa|132|100\nS|AEN_OM_MANDAWAR\nA|Khorramulla|132|100\nD|XEN_OM_BANDIKUI\nS|AEN_OM_BANDIKUI\nA|Todabheem|132|100\nA|BANDIKUI|132|100\nC|TONK\nD|XEN_OM_NEWAI\nS|AEN_A-1_NEWAI\nA|220 KV GSS Bundi|220|200\nA|VSS@[132 KV GSS NIWAI]|132|100\nD|XEN_OM_TONK\nS|AEN_A-1_TONK\nA|VSS@[132 KV GSS TONK]|132|100\nA|132 GSS PEEPLU|132|100\nA|VSS@[132 KV GSS MALPURA]|132|50\nS|AEN_OM_UNIARA\nA|132 KV GSS RVPN UNIARA|132|50\nD|XEN_OM_DEOLI\nS|AEN_OM_DOONI\nA|220 Kv Dooni|220|200\nS|AEN_OM_DEOLI_NEW\nA|132 KV GSS DEOLI|132|50\nS|AEN_OM_TDRS_NEW\nA|132 KV GSS RVPNL TODARAISINGH|132|50\nC|BHIWADI\nD|XEN_OM_BHIWADI\nS|AEN_OM_TAPOOKARA_NEW\nA|132 kv karoli|132|100\nS|AEN_OM_BHIWADI\nA|132 KV GSS CHOPANKI|132|100\nA|132 KV BMRT 33 KV FEEDER|132|75\nA|132 KV GSS BHIWADI|132|175\nA|PUR 132/33kv|132|100\nA|VSS@[220 KV GSS KHUSKHERA]|220|100\nD|XEN_OM_K.G.BASS\nS|AEN_OM_TIJARA\nA|132 KV TIJARA|132|100\nS|AEN_OM_KHAIRTHAL\nA|KHAIRTHAL|132|100\nS|AEN_OM_K_G_BASS\nA|220 kv K_G_Bass|220|200\nS|AEN_OM_SODAWAS\nA|132 KV GSS RAMGARH|132|200\nZ|KOTA_ZONE\nC|BUNDI\nD|XEN_OM_BUNDI\nS|AEN_A-2_BUNDI\nA|RAITHAL 132/33 KV|132|100\nA|132/33 KV DABI|132|100\nA|NAINWA 132/33 KV|132|200\nA|KESHORAIPATAN 132 KV|132|100\nS|AEN_A-1_BUNDI\nA|BUNDI 132 KV|132|100\nA|SILORI 220 KV|220|200\nS|AEN_OM_DABLANA\nA|132/33 KV DABLANA|132|100\nS|AEN_OM_HINDOLI\nA|Hindoli 132 KV|132|100\nS|AEN_OM_TALERA\nA|Talera 132 KV|132|100\nD|XEN_OM-II_BUNDI\nS|AEN_OM_LAKHERI_NEW\nA|Lakheri 132/33 KV|132|100\nC|KOTA\nD|XEN_DD_KOTA\nS|AEN_OM-R_KOTA\nA|132 kv gss BAPAWAR|132|200\nA|132 KV GSS MANDANA|132|200\nA|DADABARI 132 KV|132|200\nA|132 KV MAHAVEER NAGAR|132|125\nA|132 KV GSS NANTA|132|100\nA|132 KV GSS GOPAL MILL|132|200\nA|HADOTI power 220 kv|220|200\nA|132 KV GSS INDUSTRIAL AREA|132|200\nA|220 KV GSS SAKATPURa|132|200\nA|220 KV GSS DIARA|220|200\nA|132 KV GSS SULTANPUR|132|200\nA|132 KV MAYLA|132|200\nA|220KV MORAK GSS|220|200\nA|SANGOD FROM 132 KV SANGOD|132|200\nA|132 KV DEOLI MANJHI KOTA|132|200\nA|132 KV GSS BORKHEDA|132|200\nS|AEN_OM_ITAWA\nA|132 KV ITAWA|132|100\nC|BARAN\nD|XEN_DD_BARAN\nS|AEN_OM_K_GANJ\nA|KISHANGANJ 132 KV GSS|132|100\nS|AEN_OM_BHANWARGARH\nA|BHANWARGARH 132/33 KV GSS|132|200\nS|AEN_OM_KELWARA\nA|AJRONDA|220|100\nA|KELWARA 132 KV GSS|220|100\nS|AEN_OM_SHABAD\nA|SHAHBAD 132/33 KV GSS|132|200\nS|AEN_OM_MANGROL\nA|132/33 KV MANGROL|132|200\nD|XEN_OM_ATRU\nS|AEN_OM_CHHABRA\nA|CHHABRA|132|100\nS|AEN_OM_CHIPABAROD\nA|CHHIPA B.|132|100\nS|AEN_RURAL_ATRU-2\nA|Kawai(Baran) 220KV|220|100\nS|AEN_OM_ATRU-I\nA|132 KVA ATRU|132|100\nD|XEN_CD_BARAN\nS|AEN_A-1 BARAN\nA|132 kV Baran|132|100\nA|220kv GSS BARAN|220|200\nS|AEN_A-2 BARAN\nA|132/33 KV KHANPUR|132|100\nS|AEN_OM_ANTA\nA|132 kV Anta|132|200\nZ|BHARATPUR_ZONE\nC|KARAULI\nD|XEN_OM_HINDAUN\nS|AEN_A-1_HINDAUN\nA|GUDHACHANDRAJI 132/33 KV|132|100\nC|SWM\nD|XEN_OM_GANGAPURCITY\nS|AEN-A2-GANGAPUR CITY\nA|132 GSS BAROLI|132|100\nA|220 KV GSS GANGAPUR|220|200\nA|VSS@[132 KV GSS GANGAPURCITY]|132|100\nS|AEN_OM_BAMANWAS\nA|132/33 KV BAMANWAS|132|100\nS|AEN_A-1_GANGAPUR\nA|132/33 BATODA GSS|132|100\nD|XEN_OM_SWM-RURAL\nS|AEN_OM_CHOUTH_KA_BARWADA\nA|132 kv gssRAWANJNA CHOUR|132|100\nA|CHOT KA BARWADA 132 KV GSS SWM|132|100\nS|AEN_A-2_SWM\nA|BOANLI 132/33 KV|132|100\nA|132KV AJNOTI|132|100\nD|XEN_OM_SWM\nS|AEN_A-1_SWM\nA|BALER 132KV GSS|132|200\nA|KHANDAR 132 KV GSS|132|200\nA|220 KV Sawai Madhopur|220|200\nA|BHADOTI 132 kv|132|100";
  var KINDS = { Z: 'Zone', C: 'Circle', D: 'Division', S: 'Subdivision' };
  var JURIS_ROOTS = (function () {
    var roots = [], at = {};
    JURIS_SRC.split('\n').forEach(function (line) {
      var p = line.split('|'), k = p[0];
      /* M7: every substation can be opened now, so `live` no longer gates
         the Show button -- it marks the ONE station whose network is the
         hand-built Bansur fixture rather than one grown on demand. */
      if (k === 'A') { at.S.items.push(ss(p[1], Number(p[2]), Number(p[3]), p[1] === "VSS@[132 KV GSS BANSUR]")); return; }
      var node = { name: p[1], kind: KINDS[k], children: [], items: [] };
      if (k === 'Z') roots.push(node);
      else if (k === 'C') at.Z.children.push(node);
      else if (k === 'D') at.C.children.push(node);
      else at.D.children.push(node);
      at[k] = node;
    });
    return roots;
  })();


  /* ===================================================================
     2. GEOMETRY — read off the live diagram.
     Card 384 x 396 at y=12. Bus at y=489. Pill width is content-sized:
     12px a character plus 96, which reproduces every pill width measured
     on the live diagram. Siblings sit 200 apart.
     =================================================================== */
  /* Measured off the live line view, re-read 30 Nov 2026 from
     /app/analytics/line/substation/01960582-... with four levels expanded.
     Every value below was taken from the rendered SVG:
       substation card   384 x 395.85   (nested sub-substation 384 x 345.45)
       feeder pill       41.8 tall, width 12*characters + 96, siblings 200 apart
       expand toggle     32 square, 48 below the pill
       bus               81 below the card, 68 above the pill, 200 to the next card
     The line-view Figma (hdAlEE66eSfeUYhnKt8fNX, node 5473:289880) disagrees —
     438 x 430 card, a fixed 257 x 36 pill pitched 396, a 320 drop and a 28
     toggle. Live wins: it is what the product draws. */
  var G = {
    cardW: 384, cardH: 396, subH: 345,
    pillH: 42, toggle: 32, gap: 200,
    cardTop: 12, busDrop: 81, busToPill: 68, pillToToggle: 48, toggleToChild: 200
  };
  function pillWidth(name) { return Math.max(180, Math.min(420, 12 * name.length + 96)); }
  function isShown(nid) { return PROPS.shown_nodes.indexOf(nid) >= 0; }
  function kidsOf(n) {
    return (n.children || []).map(function (k) { return NODES[k]; }).filter(function (k) {
      if (!k) return false;
      if (!tOn(k.type)) return false;
      if (k.type === 'feeder' && !fOn(k.id)) return false;
      return true;
    });
  }

  /* Below the feeder live stops drawing pills on a bus. Measured from the
     rendered SVG at /app/analytics/line/substation/01960582-... :
       pole   a 24 x 88 capsule (152 where it carries more taps), rx 12,
              white, 4px #9CA3AF edge, with the name as 20px/600 text beside it
       DT     a 276 x 116 white card: name, voltage pair, kebab
       joint  circle r=10 #98A2B3 under circle r=6 white, at every branch
     The chain runs down on the left and each pole throws its DTs to the right. */
  var POLE = { w: 24, h: 88, hTall: 152, rx: 12, stroke: '#9CA3AF' };
  var DTB = { w: 276, h: 116, stackGap: 44, branch: 420, cardGap: 40, poleGap: 72 };

  function nodeBox(n) {
    if (n.type === 'substation') return { w: G.cardW, h: cardHeight(n) };
    if (n.type === 'pole') return { w: POLE.w, h: poleHeight(n) };
    if (n.type === 'dist_substation') return { w: DTB.w, h: DTB.h };
    return { w: pillWidth(n.name), h: G.pillH };
  }

  function dtsOf(n) { return kidsOf(n).filter(function (k) { return k.type === 'dist_substation'; }); }
  function nextPole(n) { return kidsOf(n).filter(function (k) { return k.type === 'pole'; })[0] || null; }
  function startsChain(ks) { return ks.length > 0 && ks[0].type === 'pole'; }

  // width of a node's whole subtree, so siblings can be packed
  function measure(n) {
    var b = nodeBox(n);
    if (!isShown(n.id)) return b.w;
    var ks = kidsOf(n);
    if (!ks.length) return b.w;
    // a chain hangs to the right of the feeder, not under it
    if (startsChain(ks)) return Math.max(b.w, (DTB.branch + DTB.cardGap + DTB.w) * 2);
    var total = 0;
    ks.forEach(function (k, i) { total += measure(k) + (i ? G.gap : 0); });
    return Math.max(b.w, total);
  }

  var LAID = [], EDGES = [], WIRES = [], JOINTS = [], GHOSTS = [], NEWLINK = [], CUTMARK = [], CUTWIRE = [], DEADWIRE = [], SPANLBL = [], FEEDLBL = [], BOUNDS;
  function place(n, cx, top) {
    var b = nodeBox(n);
    var item = { node: n, x: cx - b.w / 2, y: top, w: b.w, h: b.h, cx: cx };
    LAID.push(item);
    var ks = kidsOf(n);
    if (ks.length) item.toggle = { x: cx - G.toggle / 2, y: top + b.h + G.pillToToggle };
    if (!isShown(n.id) || !ks.length) return item;

    if (startsChain(ks)) { placeChain(item, ks[0], item.toggle.y + G.toggle + 100); return item; }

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
      EDGES.push({ from: item, to: place(k, centres[i], childTop), busY: busY });
    });
    return item;
  }

  /* ===================================================================
     BELOW THE FEEDER — live's own layout, measured off the rendered SVG at
     /app/analytics/line/substation/01960582-... with an 11 kV feeder expanded
     to pole level. Re-measured 1 Dec 2026, when the column rule was pinned
     down; nothing here is a guess any more.

     A pole is a capsule 24 wide, rx 12, height `24 + 64 * (taps - 1)` — 24 for
     one tap, 88 for two, 152 for three. A tap is a child: a DT, or the next
     pole. Children leave the capsule's centre line at tap rows 64 apart, the
     first 12 below its top.

     THE COLUMN RULE. Live lays the drawing out as a tidy tree, and children
     are placed BOTTOM TAP FIRST, left to right:

       - the first child placed (the bottom tap) sits at `x + 64` if it is a
         pole, or on the pole's OWN line (`x`) if it is a DT — which is why a
         pole can carry a joint on its own capsule;
       - every later child starts 48 right of the right edge of the previous
         sibling's WHOLE SUBTREE, not of the sibling itself. A DT leaf is
         `col + 48 + 276` wide, so a DT sibling pushes the next column 372
         along; a pole sibling pushes it as far as its subtree reaches.

     That is the whole rule, and it is exact: across the 27 columns of a live
     feeder every gap is either 64 or 372, with none in between.

     Rows: a child's anchor is `tapY + 128` — the card's centre for a DT, and
     for a pole its cap centre, which sits 12 inside the capsule, so the next
     pole's top is `tapY + 116`. A two-tap pole therefore pitches 192 and a
     three-tap pole 256.

     A joint (r10 #98A2B3 under r6 white) sits on the column at a DT's anchor,
     a short stub runs right, and the card — 276 x 116 — starts 48 right of
     the column.

     One honest difference, in the data and not the layout: live elides poles
     that carry nothing, so a lateral reads as one line tapping several DTs.
     This fixture draws every pole, so the same network fans a little wider.
     =================================================================== */
  var CHAIN = { step: 64, tap: 64, cap: 12, drop: 128, poleDrop: 116,
                sibGap: 48, cardGap: 48, stub: 16 };

  function poleTaps(n) { return dtsOf(n).length + (nextPole(n) ? 1 : 0); }
  function poleHeight(n) {
    return CHAIN.cap * 2 + CHAIN.tap * Math.max(0, poleTaps(n) - 1);
  }

  /* Places a pole and everything under it, and returns the right edge of the
     whole subtree — which is what the next sibling's column is measured from. */
  function placeBranch(pole, x, y) {
    /* M1: "Only the feeder itself has a + / -. Poles have none, so it is all
       or nothing." Every pole that carries anything is a split point now and
       can be shut. Collapse is opt-IN -- a pole is open unless the user has
       closed it -- so a feeder still opens the way it always did, and the
       control is there for the branch you do not want. */
    var collapsed = !!COLLAPSED[pole.id];
    var dts = collapsed ? [] : dtsOf(pole);
    var nxt = collapsed ? null : nextPole(pole);
    var carries = dtsOf(pole).length || !!nextPole(pole);
    var taps = dts.length + (nxt ? 1 : 0);
    var h = CHAIN.cap * 2 + CHAIN.tap * Math.max(0, taps - 1);
    LAID.push({ node: pole, x: x - POLE.w / 2, y: y, w: POLE.w, h: h, cx: x, shape: 'pole',
                carries: carries, collapsed: collapsed,
                hidden: collapsed ? dtsLostIds(pole.id).length : 0 });

    function tapY(i) { return y + CHAIN.cap + CHAIN.tap * i; }
    var right = x + POLE.w / 2;

    // this pole was cut from the one that used to follow it
    Object.keys(CUT).forEach(function (lost) {
      if (CUT[lost] !== pole.id) return;
      var c = CHANGES.filter(function (ch) { return ch.kind === 'cut' && ch.at === pole.id; })[0];
      CUTMARK.push({ x: x, y: y + h + 28, from: pole.name,
        to: (NODES[lost] || {}).name || '', lost: c ? c.lost : 0 });
    });

    /* placement order is bottom tap first: the next pole, then the DTs from
       the lowest tap upward, so columns run left to right as live's do */
    var order = [];
    if (nxt) order.push({ pole: nxt, tap: taps - 1 });
    for (var j = dts.length - 1; j >= 0; j--) order.push({ dt: dts[j], tap: j });

    order.forEach(function (c, i) {
      var col = i === 0
        ? (c.pole ? x + CHAIN.step : x)          // bottom tap: beside, or on, the capsule
        : right + CHAIN.sibGap;                   // clear of the previous sibling's subtree
      var ty = tapY(c.tap);

      if (c.pole) {
        var ny = ty + CHAIN.poleDrop;
        /* feedback 6, High: "The red dashes are thin and short, on top of a
           line that is still solid grey. It still looks connected." The
           marker was painted OVER an untouched conductor. The conductor
           itself is now the cut: this span leaves the grey wire set and is
           drawn dashed red, so nothing solid crosses the break. */
        var span = 'M' + x + ',' + ty + ' L' + col + ',' + ty +
                   ' L' + col + ',' + (ny + CHAIN.cap);
        if (CUT[c.pole.id] === pole.id) CUTWIRE.push({ d: span, id: c.pole.id });
        else if (isDead(c.pole.id)) DEADWIRE.push({ d: span, id: c.pole.id });
        /* C22: "A line itself cannot be selected." A span is identified by
           its far end everywhere else in this file -- computeFeeder keys
           perSpan that way and SPANLBL labels it that way -- so the wire
           carries the same id and a click can find it. */
        else WIRES.push({ d: span, f: feederOf(pole), id: c.pole.id });
        /* review, High: "Lines on the SLD carry no conductor or length labels,
           so the user cannot judge a voltage-drop result." Now a layer. */
        /* The label keeps the node's id rather than a finished string, so the
           draw can read the current run and add the section's current. */
        if (LAYERS.spans) SPANLBL.push({ x: col + 14, y: (ty + ny) / 2, id: c.pole.id });
        right = Math.max(right, placeBranch(c.pole, col, ny));
        return;
      }

      var cy = ty + CHAIN.drop;
      var cardX = col + CHAIN.cardGap;
      /* A DT's service drop is swept by the analysis -- it has its own
         conductor and span -- but SPANLBL was built for pole->pole runs only,
         so the drop was the one section on the drawing that never said what
         it was. */
      if (LAYERS.spans) SPANLBL.push({ x: col + 14, y: (ty + cy) / 2, id: c.dt.id });
      LAID.push({ node: c.dt, x: cardX, y: cy - DTB.h / 2, w: DTB.w, h: DTB.h,
                  cx: cardX + DTB.w / 2 });
      var drop = 'M' + x + ',' + ty + ' L' + col + ',' + ty + ' L' + col + ',' + cy;
      if (isDead(c.dt.id)) DEADWIRE.push({ d: drop, id: c.dt.id });
      else WIRES.push({ d: drop, f: feederOf(pole), id: c.dt.id });
      var seg = 'M' + col + ',' + cy + ' L' + (cardX + CHAIN.stub) + ',' + cy;
      var was = movedFrom(c.dt.id);
      if (was) {
        NEWLINK.push(seg);
        // the old connection, as a dashed ghost back to the pole it left
        GHOSTS.push({ from: was.id, x: cardX, y: cy, change: moveChange(c.dt.id) });
      } else WIRES.push({ d: seg, f: feederOf(pole) });
      JOINTS.push({ x: col, y: cy });
      right = Math.max(right, cardX + DTB.w);
    });

    return right;
  }

  function placeChain(parent, pole, top) {
    WIRES.push({ d: 'M' + parent.cx + ',' + (parent.y + parent.h) +
                 ' L' + parent.cx + ',' + (top + CHAIN.cap), f: feederOf(pole) });
    /* feedback 4, High: "Below the first pole every line is the same grey, so
       two open feeders look alike ... the feeder name on the line." The
       feeder's trunk carries its name, so a second feeder opening beside the
       first is told apart by reading it rather than by colour -- the comment
       is explicit that a separate colour per 33 kV feeder is not wanted. */
    FEEDLBL.push({ x: parent.cx + 14, y: parent.y + parent.h + 22, f: feederOf(pole) });
    /* The feeder's own first span. SPANLBL was pushed from placeBranch, which
       only labels a pole's CHILDREN, so the section between the feeder and
       its first pole -- the one carrying the whole feeder's load, and so the
       most loaded section on the feeder -- was the single span on the drawing
       with no label. It is what `worstAmps` reports, which is how the gap
       showed up: the report named a current the canvas could not. */
    if (LAYERS.spans) SPANLBL.push({ x: parent.cx + 14, y: (parent.y + parent.h + top) / 2, id: pole.id });
    placeBranch(pole, parent.cx, top);
  }

  function layout() {
    LAID = []; EDGES = []; WIRES = []; JOINTS = []; GHOSTS = []; NEWLINK = []; CUTMARK = []; CUTWIRE = []; DEADWIRE = []; SPANLBL = []; FEEDLBL = [];
    DEAD = deadSet();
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
     3. MARKUP — Electra's components, at the Figma's values.
     Figma hdAlEE66eSfeUYhnKt8fNX, node 2792:101541: card edges and dividers
     Gray/300, footer Gray/600, stat chip 80 x 30 with a two-digit minimum,
     pill 36 tall with a 1px Gray/300 edge, expand toggle 28 square.
     =================================================================== */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kv(v) { return v == null ? '—' : (Number(v) / 1000) + ' kV'; }
  function mva(v) { return v == null ? '—' : (Number(v) / 1e6) + ' MVA'; }
  function kva(v) { return v == null ? '—' : (Number(v) / 1000) + ' kVA'; }
  function num(n) { return Number(n).toLocaleString('en-IN'); }
  function amps(a) {
    /* A 33 kV section often carries well under 10 A, where rounding to a
       whole amp prints "0 A" for a current that is really there. */
    return a == null ? '\u2014' : (a < 10 ? a.toFixed(1) : String(Math.round(a))) + ' A';
  }
  function ampsBare(a) { return a == null ? '' : a < 10 ? a.toFixed(1) : String(Math.round(a)); }
  /* A conductor's rating is a limit, not a target: comfortable below 80%,
     worth watching to 100%, over it the section is beyond its conductor. */
  function ampInk(pct) { return pct == null ? '#475467' : pct > 100 ? '#B42318' : pct > 80 ? '#B54708' : '#475467'; }
  function stat(n) { var v = Number(n) || 0; return v < 10 ? '0' + v : num(v); }

  function statChip(v, muted) {
    /* live: w-20 h-8 px-2.5 py-1 border border-gray-300 rounded -- 4px, and no
       shadow. The build had rounded with a shadow-lg on a 32px chip. */
    return '<div class="w-20 h-8 px-2.5 py-1 border border-gray-300 rounded flex justify-center items-center">' +
      '<div class="' + (muted ? 'text-gray-400' : 'text-black') + ' text-md tabular-nums">' + v + '</div></div>';
  }

  var STAT_ROWS = [
    ['33 kV Feeders', 'num_33kv_feeder', 'git-commit'],
    ['11 kV Feeders', 'num_11kv_feeder', 'git-commit'],
    ['33 kV Substations', 'num_busbars', 'substation'],
    ['DREs', 'num_dre', 'pills'],
    ['DTs', 'num_dist_substation', 'welcome-sign-01']
  ];

  /* Live omits a row the asset has no figure for — the 220 KV grid bansur card
     shows four rows, with no "33 kV Substations" — but keeps a row whose figure
     is zero (NAWAL PURA shows DREs 00). So the test is null, not falsy. */
  function statList(n) {
    return STAT_ROWS.filter(function (r) { return n[r[1]] !== null && n[r[1]] !== undefined; });
  }

  /* The card sizes itself from those rows. Header 90 + rule 2 + block padding 40
     + 32 a row + 16 between + footer 56 = 172 + 48 a row. The old fixed 396 / 345
     were shorter than the content, so the foreignObject clipped the Show / Hide
     footer off the bottom — which is why it looked as if there were none. */
  /* 174, not 172. The header is 92 in this build, not the 90 above: text-xl
     is 18/26 here and text-lg 16/24, not Tailwind's stock 20/28 and 18/28.
     The card therefore stood 414 in a 412 box and the foreignObject clipped
     2px off the bottom of the Show / Hide footer -- the same failure the note
     above describes, two pixels deep instead of a whole row, which is why it
     survived. Measured, not guessed: 414 at five rows, before and after. */
  function cardHeight(n) { return 174 + 48 * Math.max(1, statList(n).length); }

  /* P2, corrected twice. cardHeight() sizes the box for the FULL list
     (174 + 48 a row) and feeds place(), so it cannot move with the zoom
     without shifting the whole diagram. The compact card therefore has to
     live inside a box it did not choose.

     Keeping two rows left an 85px band of white above the footer. Showing all
     five overflowed by 122px -- the compact type makes the header and rows
     taller, so five big rows never fit a box measured for five small ones.
     Both were measured in the build; neither was predicted correctly.

     So the row count is computed from the space that is actually left, rather
     than picked. Every figure below was measured, not derived:
       footer 71, rule and padding 20, one row 40,
       header 149 + 39 a title line.
     The header figure is the one I got wrong twice by adding up padding and
     type from the markup; 149 is what the build reports when the rows are
     subtracted from the measured content height.
     A long name wraps to two lines and costs one row. That is the right way
     round: the name is what identifies the card, and "VSS@[132 KV GSS ..."
     identifies nothing. */
  var CMP = { footer: 71, rule: 20, row: 40, headBase: 149, titleLine: 39, width: 344 };

  function compactTitleLines(n) {
    /* 34px semibold Figtree runs about 0.56em a character across these names */
    var w = (n.name || '').length * COMPACT_FONT * 0.56;
    return w > CMP.width ? 2 : 1;
  }

  function compactRowsThatFit(n) {
    var head = CMP.headBase + CMP.titleLine * compactTitleLines(n);
    var avail = cardHeight(n) - head - CMP.footer - CMP.rule;
    return Math.max(1, Math.floor(avail / CMP.row));
  }

  /* WHICH rows go when not all of them fit is not the same question as how
     many fit. The 33 kV feeder count and the DT count are what the drawing
     below the card is made of, so they say what you are about to open; the
     others are reference figures you zoom in for. Taking the first N in table
     order dropped DTs, which is the one figure nobody would choose to lose. */
  var COMPACT_FIRST = ['num_33kv_feeder', 'num_dist_substation'];

  function compactStatRows(n) {
    var have = STAT_ROWS.filter(function (r) {
      return n[r[1]] !== null && n[r[1]] !== undefined;
    });
    var fit = compactRowsThatFit(n);
    var keep = have.slice().sort(function (a, b) {
      var ai = COMPACT_FIRST.indexOf(a[1]), bi = COMPACT_FIRST.indexOf(b[1]);
      return (ai < 0 ? 9 : ai) - (bi < 0 ? 9 : bi);
    }).slice(0, fit);
    /* chosen by priority, but drawn in the card's own order */
    return have.filter(function (r) { return keep.indexOf(r) >= 0; }).map(function (r) {
      return '<div class="flex gap-3 items-center" style="height:40px">' +
        '<div class="flex grow text-black font-normal" style="font-size:26px">' + r[0] + '</div>' +
        '<div class="shrink-0 px-3 py-1 rounded border border-gray-300 text-black font-semibold tabular-nums" ' +
        'style="font-size:26px">' + stat(n[r[1]]) + '</div></div>';
    }).join('');
  }

  function statRows(n, live) {
    return statList(n).map(function (r) {
      /* live draws these marks BLACK (a bg-black mask at size-6), not gray */
      return '<div class="flex gap-3 justify-center items-center">' +
        '<div class="flex w-6 h-6 items-center justify-center text-black">' + glyph(r[2]) + '</div>' +
        '<div class="flex grow text-black text-lg font-normal">' + r[0] + '</div>' +
        statChip(live === false ? '—' : stat(n[r[1]]), live === false) + '</div>';
    }).join('');
  }

  /* The drawing is divs inside foreignObject, so without this nothing on the
     canvas is reachable by keyboard at all. One helper, used by every card
     factory, so they cannot drift apart. KIND names the asset type the panel
     would show. */
  function navAttrs(n) {
    return ' tabindex="0" role="button" aria-label="' +
      esc(n.name + ', ' + (KIND[n.type] || 'Asset')) + '"';
  }

  /* P2, the last card. At the two-feeder fit this card's 20px title renders
     at 6.7px, like everything else did. It takes the same treatment as the DT
     card: the name and the rating, large; the five counts, not drawn. The
     counts are reference data you zoom in for -- at this scale the card's job
     is to say which substation this is, and to open or shut it.

     The BOX is untouched, as it is everywhere else in this rule, and that
     matters more here than anywhere. cardHeight() feeds place(), and the bus
     every feeder hangs from drops from `top + b.h`: shortening the card would
     leave that bus starting below it in mid-air. Worse, a card whose height
     moved with the zoom could change the fit that decides the zoom, which is
     a loop. So the compact card FILLS the same box -- h-full, with the button
     pushed to the bottom edge where the full card already leaves it. */
  function substationCard(n, selected) {
    var scmp = compactNow();
    return '<div data-id="' + n.id + '"' + navAttrs(n) + ' class="bg-white border border-gray-300 rounded flex flex-col cursor-pointer shadow-lg' +
      (scmp ? ' h-full justify-between' : '') +
      (selected ? ' ring-4 ring-indigo-200 border-indigo-500' : '') + '">' +
      '<div' + (scmp ? ' class="flex-1 flex flex-col min-h-0"' : '') +
      '><div class="px-5 py-4 flex gap-6 justify-between items-center">' +
      '<div class="flex flex-col gap-2 min-w-0">' +
      '<div class="text-black font-semibold overflow-hidden' +
      /* the full card truncates to one line; the compact one wraps to two.
         "VSS@[132 KV GSS BANSUR]" at 34px needs 437px of a 344px line, so
         one line would cut the card's own name to "VSS@[132 KV GSS ...". */
      (scmp ? ' line-clamp-2" style="font-size:' + compactFont() + 'px;line-height:1.15"'
            : ' text-ellipsis whitespace-nowrap text-xl w-[275px]"') +
      ' title="' + esc(n.name) + '">' + esc(n.name) + '</div>' +
      '<div class="text-black font-normal' + (scmp ? '" style="font-size:26px"' : ' text-lg"') + '>' +
      kv(n.incoming_voltage) + ' • ' + mva(n.power_rating) + '</div></div>' +
      /* the kebab is a 24px glyph: 9px at this scale, and it opens nothing
         here. It goes with the rows. */
      (scmp ? '' : '<div>' + glyph('dots') + '</div>') + '</div>' +
      /* whatever height is left over after the rows that fit lands HERE, as
         even space above and below them, rather than as one band of white
         between the last row and the button -- which is what it looked like
         before, and read as a card that had failed to draw. */
      '<div class="border-y border-gray-300 p-5 flex flex-col gap-4' +
      (scmp ? ' flex-1 justify-center"' : '"') + '>' +
      (scmp ? compactStatRows(n) : statRows(n)) + '</div>' +
      '</div>' +
      /* Same reason the landing card's Show carries one: the visible word
         alone does not say which substation it acts on. */
      '<button type="button" data-toggle="' + n.id + '"' +
      ' aria-label="' + (isShown(n.id) ? 'Hide ' : 'Show ') + esc(n.name || 'this substation') + '"' +
      ' class="px-5 py-4 flex flex-col justify-center items-center focus:outline-none' +
      '">' +
      '<div class="text-slate-600 font-semibold' +
      (scmp ? '" style="font-size:26px"' : ' text-lg"') + '>' +
      (isShown(n.id) ? 'Hide' : 'Show') + '</div></button></div>';
  }

  /* live's DT: a 276 x 116 card with the name, the voltage pair and a kebab */
  /* THE DT CARD — live's own markup, read off the rendered foreignObject on
     1 Dec 2026. The 276 x 116 box carries 16px of padding, so the visible
     card is 244 x 84; it is `border-2 rounded px-3 py-2`, its border set
     inline to #98A2B3, with a 12px/4px soft shadow. The name is
     `text-xl font-semibold` clipped to 143px and the voltage pair
     `text-lg font-normal`, both vertically centred against the kebab. The
     build had px-4 py-3, `rounded`, `text-lg font-medium` and a top-aligned
     row, which read a size out from live at every zoom. */
  /* P2, High: "With both feeders open, the cards become too small to read."
     A fit floor was added for this before and did not answer it. The floor
     was never the binding constraint: one feeder already fits at k=0.371, and
     at that scale the card's 20px name renders at 7px, its 18px voltage at
     6.7 and its 11px note at 4. The cards were unreadable with ONE feeder
     open; the second just made it obvious.

     Raising the floor instead would have traded the thing P2 actually asks
     for -- "both feeders open together ... in one clear view" -- for a
     readable card you have to pan between. So the card changes with the
     scale rather than the scale bending to the card: zoomed out it drops to
     the name alone, set large enough to land at ~13 real pixels, and the two
     lines that cannot survive the shrink are not drawn at all rather than
     drawn as grey mush. Zoomed in, the full card comes back.

     The BOX never changes size -- the layout, BOUNDS and every span length
     are measured off it -- so this switches contents, not geometry. */
  var COMPACT_K = 0.55;        // below this a 20px name renders under 11px
  function compactNow() { return cam.k < COMPACT_K; }
  /* One FIXED size, deliberately, not 13/cam.k. Deriving it from the live
     scale looked better on paper and was wrong in practice: the redraw only
     happens on the tick that CROSSES the threshold, so the font froze at
     whatever k crossed it and every zoom step after that left it stale --
     35 on the way out, 28 on the way back to the same scale. Redrawing on
     every wheel tick to keep it honest would cost a full re-render per tick.
     A constant is right at the fit scales that matter (34 lands at 12.6px at
     k=0.371, 10.2 at the 0.3 floor) and cannot go stale. */
  var COMPACT_FONT = 34;
  function compactFont() { return COMPACT_FONT; }

  function dtCard(n, selected) {
    var volts = (n.incoming_voltage ? kv(n.incoming_voltage).replace(' ', '') : '') +
      (n.outgoing_voltage ? '/' + n.outgoing_voltage + 'V' : '');
    var was = movedFrom(n.id);
    var eds = editsOf(n.id);
    var dead = isDead(n.id);
    /* moved outranks edited on the border: a DT that moved AND was
       reconfigured keeps the amber the Changes legend names, and says
       "edited" in its note line instead. */
    var edge = selected ? '#6172F3'
      : dead ? '#D0D5DD'
      /* added outranks both: it is the newest thing that happened to it */
      : n.added ? CHANGE_INK.added
      : was ? CHANGE_INK.moved
      : eds.length ? CHANGE_INK.edited : '#98A2B3';
    /* ONE note line, whatever happened, so the box stays the height the
       padding below was measured against. */
    /* losing supply outranks everything else this line could say */
    var note = dead ? 'off supply'
      /* P1: an added asset says so on the card, as a moved one does */
      : n.added ? 'added' + (eds.length ? ' \u00b7 edited' : '')
      : was ? 'moved from ' + was.name + (eds.length ? ' \u00b7 edited' : '')
      : editNote(eds);
    var fig = badgeFig(n.id);
    var run = fig ? fig.v : null;
    /* ALIGNMENT, worked out rather than eyeballed (7 Dec 2026).
       The foreignObject is 276 x 116 and the visible card is that box inset by
       the outer padding. At p-4 the card is 244 x 84, and after its 2px border
       and 8px py there are 64px for the text. Two lines need 26 + 8 + 24 = 58,
       so a plain card has 6px of slack and centres with 3 top and bottom.
       A THIRD line -- "moved from ..." -- took that to 86 and overflowed by 22,
       which is why the name sat against the top edge and the note against the
       bottom. The moved card keeps px-4 so every card in a column is the same
       244 wide, and drops to py-2 so it stands 100 tall: 80px of text room for
       26 + 8 + (24 + 2 + 14) = 74, leaving the SAME 6px of slack. The name
       therefore starts 3px below the padding box on both kinds of card. */
    var cmp = compactNow();
    /* one line in the same box: the slack the two-line maths above reserves
       is not needed, so the name centres on the card's own middle */
    var outerPad = cmp ? 'p-4' : note ? 'px-4 py-2' : 'p-4';
    return '<div class="' + outerPad + ' w-full h-full cursor-pointer"' +
      (dead ? ' style="opacity:.6"' : '') + '>' +
      /* py-3, so the card's padding is 12px on ALL FOUR sides and matches the
         px-3 already on the sides. At py-2 the text sat 11px off the top and
         bottom against 12 at the sides, which is what read as crammed. */
      '<div data-id="' + n.id + '"' + navAttrs(n) + ' class="w-full h-full bg-white border-2 rounded px-3 py-3 ' +
      'flex gap-2 justify-between items-center cursor-pointer ' +
      /* Live sets a 12px blur with a 4px SPREAD at 20%. Spread paints a solid
         ring the shape of the card, so on this near-white canvas it read as a
         SECOND card sitting behind the first. Same elevation, no spread. */
      'shadow-[0_1px_2px_rgba(16,24,40,0.04),0_4px_12px_rgba(112,121,143,0.14)]' + (selected ? ' ring-2 ring-indigo-200' : '') +
      '" style="border-color:' + edge + '">' +
      /* 6px, not 8: the 12px padding is paid for out of the gap, so the block
         stays the exact height the card has room for. */
      '<div class="flex flex-col gap-1.5 flex-grow text-black min-w-0">' +
      /* Live clamps the name to 143px. Our column is 184 wide, so that clipped
         a name 41px before it had to -- "SUNDA URF SU..." with empty card to
         its right. It takes the column's width now and truncates only when it
         genuinely runs out. */
      '<div class="font-semibold text-ellipsis overflow-hidden whitespace-nowrap w-full"' +
      (cmp ? ' style="font-size:' + compactFont() + 'px;line-height:1.15"' : ' style="font-size:20px"') +
      ' title="' + esc(n.name) + '">' + esc(n.name) + '</div>' +
      /* The note is a caption on the voltage, not a third peer line: 2px under
         it, so the column still reads as two blocks 8px apart. */
      (cmp ? '' :
      '<div class="flex flex-col" style="gap:2px">' +
      '<div class="text-lg font-normal leading-6">' + esc(volts || 'NA') + '</div>' +
      /* The card's amber border is the legend's "Moved asset" key, so this
         line does not need to shout it a second time in amber semibold. */
      /* 16px, not 14: at 14 the line box hugged the glyphs, so the note read
           as sitting closer to the bottom edge than the name does to the top
           even though both are 14px from it. The 2px of leading evens the two
           out optically; the column grows 72 -> 74 against 76 of room. */
        (note ? '<div class="font-normal text-gray-500" style="font-size:12px;line-height:16px">' +
        esc(note) + '</div>' : '') +
      '</div>') +
      '</div>' +
      /* review, Medium: "Compare badges are tiny (about 7 px text) and overlap
         the DT cards." A full-size badge inside the card, heat-coloured. */
      (run
        ? '<span class="shrink-0 px-2.5 py-1 rounded text-md font-bold tabular-nums" style="background:' +
          /* C15, Compare Metrics: a CHANGE is not a drop, so it is not read in
             the three voltage bands. Worse is red, better is green, and no
             change at all is grey -- a band colour here would call a 0.1%
             change "healthy" on a feeder already over its limit. */
          (fig && fig.delta
            ? (run.vr > 0.0005 ? '#F044381F;color:#B42318'
               : run.vr < -0.0005 ? '#17B26A1F;color:#067647'
               : '#F2F4F7;color:#667085')
            : heatOf(run.vr) + '1F;color:' + inkOf(run.vr)) +
          '">' + (fig && fig.delta && run.vr > 0.0005 ? '+' : '') + pctText(run.vr) + '</span>'
        : '<div class="text-gray-900 shrink-0">' + glyph('dots') + '</div>') +
      '</div></div>';
  }


  function nodePill(n, selected) {
    var pcmp = compactNow();
    var tag = n.type === 'feeder' ? kv(n.voltage)
      : n.type === 'pole' ? 'Pole'
      : kv(n.incoming_voltage) + '/' + (Number(n.outgoing_voltage) >= 1000 ? kv(n.outgoing_voltage) : n.outgoing_voltage + 'V');
    return '<div data-id="' + n.id + '"' + navAttrs(n) + ' class="w-full p-1 pl-3 bg-white border-2 ' +
      (selected ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-gray-300') +
      /* rounded-3xl was 24px on a 53px-tall box: not the module's 4px, and not
         a true pill either, which needs 26.5 here. Live draws these nodes as
         capsules -- its pole is a rect of width 24 at rx 12, rounded to half
         its width -- so this lands on the pill exception rather than the card
         radius. Live's own value for THIS card is not recorded anywhere, so
         this is a reading, not a measurement; it moves the corner 2.5px. */
      ' inline-flex gap-2 items-center justify-between cursor-pointer rounded-full shadow-xs">' +
      '<div class="text-black font-medium text-ellipsis overflow-hidden whitespace-nowrap"' +
      (pcmp ? ' style="font-size:' + compactFont() + 'px;line-height:1.2"' : ' style="font-size:18px"') +
      ' title="' +
      esc(n.name + (feederOf(n) && NODES[feederOf(n)] && n.type !== 'feeder'
        ? ' \u2014 on ' + NODES[feederOf(n)].name : '')) + '">' + esc(n.name) + '</div>' +
      /* P2: the voltage tag is 14px -- 5px on screen at the two-feeder fit.
         Zoomed out it is the first thing to go: it costs the width the name
         needs and is the least readable thing on the pill. This overrides
         the Voltage badges layer while zoomed out, deliberately -- the
         switch decides whether the tag is WANTED, not whether it is legible,
         and it comes straight back as soon as the view is readable. */
      (LAYERS.badge && !pcmp ? '<div class="px-2 py-0.5 border border-gray-300 rounded-3xl text-black text-sm font-semibold flex items-center whitespace-nowrap shrink-0">' +
      tag + '</div>' : '') + '</div>';
  }

  /* This announced nothing but "button", and there is one on every
     expandable node, so the drawing was full of them. The name says what it
     does and to what, and which way it goes, since the glyph alone carries
     that. */
  function toggleBtn(nid) {
    var tn = NODES[nid] || {};
    var tlabel = (isShown(nid) ? 'Collapse ' : 'Expand ') + (tn.name || 'this asset');
    return '<button type="button" data-toggle="' + nid + '" aria-label="' + esc(tlabel) + '"' +
      ' class="border-2 border-gray-400 rounded p-1 w-8 h-8 flex justify-center items-center bg-white">' +
      (isShown(nid) ? glyph('minus') : glyph('plus')) + '</button>';
  }

  function glyph(name) {
    var s = 'stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    var m = {
      layers: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><g transform="translate(0,1.5) scale(1)" stroke-width="2.000"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></g></svg>',
      share: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><g transform="translate(1.2,1.2) scale(0.9)" stroke-width="2.222"><path d="M8.59 13.51L15.42 17.49M15.41 6.51L8.59 10.49M21 5C21 6.65685 19.6569 8 18 8C16.3431 8 15 6.65685 15 5C15 3.34315 16.3431 2 18 2C19.6569 2 21 3.34315 21 5ZM9 12C9 13.6569 7.65685 15 6 15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9C7.65685 9 9 10.3431 9 12ZM21 19C21 20.6569 19.6569 22 18 22C16.3431 22 15 20.6569 15 19C15 17.3431 16.3431 16 18 16C19.6569 16 21 17.3431 21 19Z"/></g></svg>',
      dataflow: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><g transform="translate(1.2,1.2) scale(0.9)" stroke-width="2.222"><path d="M4 18V17.8C4 16.1198 4 15.2798 4.32698 14.638C4.6146 14.0735 5.07354 13.6146 5.63803 13.327C6.27976 13 7.11984 13 8.8 13H15.2C16.8802 13 17.7202 13 18.362 13.327C18.9265 13.6146 19.3854 14.0735 19.673 14.638C20 15.2798 20 16.1198 20 17.8V18M4 18C2.89543 18 2 18.8954 2 20C2 21.1046 2.89543 22 4 22C5.10457 22 6 21.1046 6 20C6 18.8954 5.10457 18 4 18ZM20 18C18.8954 18 18 18.8954 18 20C18 21.1046 18.8954 22 20 22C21.1046 22 22 21.1046 22 20C22 18.8954 21.1046 18 20 18ZM12 18C10.8954 18 10 18.8954 10 20C10 21.1046 10.8954 22 12 22C13.1046 22 14 21.1046 14 20C14 18.8954 13.1046 18 12 18ZM12 18V8M6 8H18C18.9319 8 19.3978 8 19.7654 7.84776C20.2554 7.64477 20.6448 7.25542 20.8478 6.76537C21 6.39782 21 5.93188 21 5C21 4.06812 21 3.60218 20.8478 3.23463C20.6448 2.74458 20.2554 2.35523 19.7654 2.15224C19.3978 2 18.9319 2 18 2H6C5.06812 2 4.60218 2 4.23463 2.15224C3.74458 2.35523 3.35523 2.74458 3.15224 3.23463C3 3.60218 3 4.06812 3 5C3 5.93188 3 6.39782 3.15224 6.76537C3.35523 7.25542 3.74458 7.64477 4.23463 7.84776C4.60218 8 5.06812 8 6 8Z"/></g></svg>',
      bezier: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><g transform="translate(1.2,1.2) scale(0.9)" stroke-width="2.222"><path d="M10 7L3 7M21 7L14 7M14 7.25195C17.4505 8.14004 20 11.2722 20 14.9999M4 14.9999C4 11.2722 6.54955 8.14004 10 7.25195M3.6 19H4.4C4.96005 19 5.24008 19 5.45399 18.891C5.64215 18.7951 5.79513 18.6422 5.89101 18.454C6 18.2401 6 17.9601 6 17.4V16.6C6 16.0399 6 15.7599 5.89101 15.546C5.79513 15.3578 5.64215 15.2049 5.45399 15.109C5.24008 15 4.96005 15 4.4 15H3.6C3.03995 15 2.75992 15 2.54601 15.109C2.35785 15.2049 2.20487 15.3578 2.10899 15.546C2 15.7599 2 16.0399 2 16.6V17.4C2 17.9601 2 18.2401 2.10899 18.454C2.20487 18.6422 2.35785 18.7951 2.54601 18.891C2.75992 19 3.03995 19 3.6 19ZM11.6 9H12.4C12.9601 9 13.2401 9 13.454 8.89101C13.6422 8.79513 13.7951 8.64215 13.891 8.45399C14 8.24008 14 7.96005 14 7.4V6.6C14 6.03995 14 5.75992 13.891 5.54601C13.7951 5.35785 13.6422 5.20487 13.454 5.10899C13.2401 5 12.9601 5 12.4 5H11.6C11.0399 5 10.7599 5 10.546 5.10899C10.3578 5.20487 10.2049 5.35785 10.109 5.54601C10 5.75992 10 6.03995 10 6.6V7.4C10 7.96005 10 8.24008 10.109 8.45399C10.2049 8.64215 10.3578 8.79513 10.546 8.89101C10.7599 9 11.0399 9 11.6 9ZM19.6 19H20.4C20.9601 19 21.2401 19 21.454 18.891C21.6422 18.7951 21.7951 18.6422 21.891 18.454C22 18.2401 22 17.9601 22 17.4V16.6C22 16.0399 22 15.7599 21.891 15.546C21.7951 15.3578 21.6422 15.2049 21.454 15.109C21.2401 15 20.9601 15 20.4 15H19.6C19.0399 15 18.7599 15 18.546 15.109C18.3578 15.2049 18.2049 15.3578 18.109 15.546C18 15.7599 18 16.0399 18 16.6V17.4C18 17.9601 18 18.2401 18.109 18.454C18.2049 18.6422 18.3578 18.7951 18.546 18.891C18.7599 19 19.0399 19 19.6 19ZM22 7C22 7.55228 21.5523 8 21 8C20.4477 8 20 7.55228 20 7C20 6.44772 20.4477 6 21 6C21.5523 6 22 6.44772 22 7ZM4 7C4 7.55228 3.55228 8 3 8C2.44772 8 2 7.55228 2 7C2 6.44772 2.44772 6 3 6C3.55228 6 4 6.44772 4 7Z"/></g></svg>',
      indent: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><path d="M21 9.25H12M21 4H3M21 14.75H12M21 20H3M4.28 8.56L8.14667 11.46C8.43616 11.6771 8.5809 11.7857 8.63266 11.9188C8.678 12.0353 8.678 12.1647 8.63266 12.2812C8.5809 12.4143 8.43616 12.5229 8.14667 12.74L4.28 15.64C3.86802 15.949 3.66203 16.1035 3.48961 16.0999C3.33956 16.0968 3.19885 16.0264 3.10632 15.9082C3 15.7725 3 15.515 3 15V9.2C3 8.68503 3 8.42754 3.10632 8.29175C3.19885 8.17358 3.33956 8.10323 3.48961 8.10011C3.66203 8.09652 3.86802 8.25102 4.28 8.56Z"/></svg>',
      secGeneral: '<svg viewBox="0 0 16 16" class="size-4" ' + s + '><path d="M8 10.6667V8M8 5.33333H8.00667M5.2 14H10.8C11.9201 14 12.4802 14 12.908 13.782C13.2843 13.5903 13.5903 13.2843 13.782 12.908C14 12.4802 14 11.9201 14 10.8V5.2C14 4.0799 14 3.51984 13.782 3.09202C13.5903 2.71569 13.2843 2.40973 12.908 2.21799C12.4802 2 11.9201 2 10.8 2H5.2C4.0799 2 3.51984 2 3.09202 2.21799C2.71569 2.40973 2.40973 2.71569 2.21799 3.09202C2 3.51984 2 4.0799 2 5.2V10.8C2 11.9201 2 12.4802 2.21799 12.908C2.40973 13.2843 2.71569 13.5903 3.09202 13.782C3.51984 14 4.0799 14 5.2 14Z"/></svg>',
      secTech: '<svg viewBox="0 0 16 16" class="size-4" ' + s + '><path d="M6.00065 1.33337V3.33337M10.0007 1.33337V3.33337M6.00065 12.6667V14.6667M10.0007 12.6667V14.6667M12.6673 6.00004H14.6673M12.6673 9.33337H14.6673M1.33398 6.00004H3.33398M1.33398 9.33337H3.33398M6.53398 12.6667H9.46732C10.5874 12.6667 11.1475 12.6667 11.5753 12.4487C11.9516 12.257 12.2576 11.951 12.4493 11.5747C12.6673 11.1469 12.6673 10.5868 12.6673 9.46671V6.53337C12.6673 5.41327 12.6673 4.85322 12.4493 4.42539C12.2576 4.04907 11.9516 3.74311 11.5753 3.55136C11.1475 3.33337 10.5874 3.33337 9.46732 3.33337H6.53398C5.41388 3.33337 4.85383 3.33337 4.426 3.55136C4.04968 3.74311 3.74372 4.04907 3.55197 4.42539C3.33398 4.85322 3.33398 5.41327 3.33398 6.53337V9.46671C3.33398 10.5868 3.33398 11.1469 3.55197 11.5747C3.74372 11.951 4.04968 12.257 4.426 12.4487C4.85383 12.6667 5.41388 12.6667 6.53398 12.6667Z"/></svg>',
      /* C6: the Detach icon becomes Link once the DT is detached. The same
         chain the Connections tab uses, drawn at the icon row's size. */
      relink: '<svg viewBox="0 0 16 16" class="size-6" ' + s + '><path d="M5.00065 4.66667H4.66732C2.82637 4.66667 1.33398 6.15906 1.33398 8.00001C1.33398 9.84095 2.82637 11.3333 4.66732 11.3333H6.00065C7.8416 11.3333 9.33398 9.84095 9.33398 8.00001M11.0007 11.3333H11.334C13.1749 11.3333 14.6673 9.84096 14.6673 8.00001C14.6673 6.15906 13.1749 4.66667 11.334 4.66667H10.0007C8.1597 4.66667 6.66732 6.15906 6.66732 8.00001"/></svg>',
      /* C3: live's Edit Mode toolbar carries Undo and Redo. */
      undo: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><path d="M3 7v6h6"/><path d="M3.5 13a9 9 0 1 0 2.1-5.6L3 10"/></svg>',
      redo: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><path d="M21 7v6h-6"/><path d="M20.5 13a9 9 0 1 1-2.1-5.6L21 10"/></svg>',
      /* C15: the three controls live's toolbar shows once an analysis is run. */
      variable: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
      compare: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><path d="M12 3v18M7 8 3 12l4 4M17 8l4 4-4 4"/></svg>',
      report: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/></svg>',
      secConn: '<svg viewBox="0 0 16 16" class="size-4" ' + s + '><path d="M5.00065 4.66667H4.66732C2.82637 4.66667 1.33398 6.15906 1.33398 8.00001C1.33398 9.84095 2.82637 11.3333 4.66732 11.3333H6.00065C7.8416 11.3333 9.33398 9.84095 9.33398 8.00001M11.0007 11.3333H11.334C13.1749 11.3333 14.6673 9.84096 14.6673 8.00001C14.6673 6.15906 13.1749 4.66667 11.334 4.66667H10.0007C8.1597 4.66667 6.66732 6.15906 6.66732 8.00001"/></svg>',
      chevR: '<svg viewBox="0 0 16 16" class="size-5" ' + s + '><path d="m6 12 4-4-4-4"/></svg>',
      /* Atmos's layers panel sizes its glyphs itself: 14px head, 12px rows */
      layers14: '<svg viewBox="0 0 24 24" class="w-full h-full" ' + s + '><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></svg>',
      check12: '<svg viewBox="0 0 24 24" class="w-full h-full" ' + s + '><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
      search12: '<svg viewBox="0 0 24 24" class="w-full h-full" ' + s + '><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
      /* Atmos's camera bar glyphs, lucide at 18px
         (src/app/components/pages/MapViewPage.tsx) */
      cbLeft:  '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="m15 18-6-6 6-6"/></svg>',
      cbRight: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="m9 18 6-6-6-6"/></svg>',
      cbUp:    '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="m18 15-6-6-6 6"/></svg>',
      cbDown:  '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="m6 9 6 6 6-6"/></svg>',
      cbIn:    '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M8 11h6M11 8v6"/></svg>',
      cbOut:   '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M8 11h6"/></svg>',
      cbReset: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/></svg>',
      /* live closes the panel with lucide-x at size-4, not a text glyph */
      close: '<svg viewBox="0 0 24 24" class="size-4" ' + s + '><path d="M18 6 6 18M6 6l12 12"/></svg>',
      search: '<svg viewBox="0 0 24 24" class="w-4 h-4" ' + s + '><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
      'dots-grid': '<svg viewBox="0 0 24 24" class="w-5 h-5" fill="currentColor"><circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/></svg>',
      /* live's share menu does NOT reuse the bar's share-07 glyph: it uses
         hero-share and hero-printer, at stroke 1.5 */
      shareArrow: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"/></svg>',
      printer: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z"/></svg>',
      crosshair: '<svg viewBox="0 0 24 24" class="w-4 h-4" ' + s + '><circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
      /* These two sit ON the canvas, which is scaled by a CSS transform, so a
         2px stroke drops below half a pixel when the drawing is zoomed out and
         the mark disappears. Drawn as FILLED bars, they survive any zoom. */
      /* These two live INSIDE the canvas, so the pan-zoom transform shrinks
         them with everything else. At the fitted zoom the scale is about
         0.37, and a 2.8-unit bar in a 16px box came out 0.25 CSS px of ink --
         antialiased to nothing, so the toggle read as an empty square. The
         box and the bars are both bigger: ink is ~0.7 CSS px at that zoom,
         which is what the stroked glyphs beside them already manage. At full
         zoom it is simply a bolder plus, which is right for a 32px control. */
      plus: '<svg viewBox="0 0 24 24" class="w-5 h-5" fill="currentColor">' +
        '<rect x="9.6" y="4" width="4.8" height="16" rx="1.2"/>' +
        '<rect x="4" y="9.6" width="16" height="4.8" rx="1.2"/></svg>',
      minus: '<svg viewBox="0 0 24 24" class="w-5 h-5" fill="currentColor">' +
        '<rect x="4" y="9.6" width="16" height="4.8" rx="1.2"/></svg>',
      /* Solid dots, not 1-unit rings. The kebab sits on the DT card, inside
         the same scaled canvas: as a stroked ring each dot rendered 0.37 CSS
         px of ink at the fitted zoom and turned to grey mush. Filled at r1.9
         it is 1.4 CSS px across and still reads as three dots up close. */
      dots: '<svg viewBox="0 0 24 24" class="size-6" fill="currentColor" stroke="none"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>',
      /* live's own git-commit.svg: a HORIZONTAL run through the circle, on a
         27 x 12 viewBox -- the build had drawn it vertical */
      'git-commit': '<svg viewBox="0 0 27 12" class="w-6 h-6" ' + s + '><path d="M18.4998 6C18.4998 8.76142 16.2612 11 13.4998 11C10.7383 11 8.49976 8.76142 8.49976 6M18.4998 6C18.4998 3.23858 16.2612 1 13.4998 1C10.7383 1 8.49976 3.23858 8.49976 6M18.4998 6H25.9998M8.49976 6H1"/></svg>',
      /* Live's own marks, pulled from /images/icons on 1 Dec 2026. They are
         FILLED icons, so they take fill=currentColor and none of the shared
         stroke attributes the other glyphs use. */
      substation: '<svg viewBox="0 0 23 23" class="w-6 h-6" fill="currentColor"><path d="M11.25 7.5C9.17893 7.5 7.5 9.17893 7.5 11.25C7.5 13.3211 9.17893 15 11.25 15C13.3211 15 15 13.3211 15 11.25C15 9.17893 13.3211 7.5 11.25 7.5Z"/><path d="M18.75 0L3.75 0C1.67893 0 0 1.67893 0 3.75L0 18.75C0 20.8211 1.67893 22.5 3.75 22.5L18.75 22.5C20.8211 22.5 22.5 20.8211 22.5 18.75L22.5 3.75C22.5 1.67893 20.8211 0 18.75 0ZM5 11.25C5 7.79822 7.79822 5 11.25 5C14.7018 5 17.5 7.79822 17.5 11.25C17.5 14.7018 14.7018 17.5 11.25 17.5C7.79822 17.5 5 14.7018 5 11.25ZM18.125 5.625C18.8154 5.625 19.375 5.06536 19.375 4.375C19.375 3.68464 18.8154 3.125 18.125 3.125C17.4346 3.125 16.875 3.68464 16.875 4.375C16.875 5.06536 17.4346 5.625 18.125 5.625ZM18.125 19.375C18.8154 19.375 19.375 18.8154 19.375 18.125C19.375 17.4346 18.8154 16.875 18.125 16.875C17.4346 16.875 16.875 17.4346 16.875 18.125C16.875 18.8154 17.4346 19.375 18.125 19.375ZM5.625 18.125C5.625 18.8154 5.06536 19.375 4.375 19.375C3.68464 19.375 3.125 18.8154 3.125 18.125C3.125 17.4346 3.68464 16.875 4.375 16.875C5.06536 16.875 5.625 17.4346 5.625 18.125ZM4.375 5.625C5.06536 5.625 5.625 5.06536 5.625 4.375C5.625 3.68464 5.06536 3.125 4.375 3.125C3.68464 3.125 3.125 3.68464 3.125 4.375C3.125 5.06536 3.68464 5.625 4.375 5.625Z" fill-rule="evenodd" clip-rule="evenodd"/></svg>',
      pills: '<svg viewBox="0 0 20 25" class="w-6 h-6" fill="currentColor"><path d="M3.75 0L16.25 0C18.3211 0 20 1.67893 20 3.75L20 21.25C20 23.3211 18.3211 25 16.25 25L3.75 25C1.67893 25 0 23.3211 0 21.25L0 3.75C0 1.67893 1.67893 0 3.75 0ZM6.25 3.75C4.86929 3.75 3.75 4.86929 3.75 6.25C3.75 7.63071 4.86929 8.75 6.25 8.75C7.63071 8.75 8.75 7.63071 8.75 6.25C8.75 4.86929 7.63071 3.75 6.25 3.75ZM13.75 3.75C12.3693 3.75 11.25 4.86929 11.25 6.25C11.25 7.63071 12.3693 8.75 13.75 8.75C15.1307 8.75 16.25 7.63071 16.25 6.25C16.25 4.86929 15.1307 3.75 13.75 3.75ZM6.25 10C4.86929 10 3.75 11.1193 3.75 12.5C3.75 13.8807 4.86929 15 6.25 15C7.63071 15 8.75 13.8807 8.75 12.5C8.75 11.1193 7.63071 10 6.25 10ZM13.75 10C12.3693 10 11.25 11.1193 11.25 12.5C11.25 13.8807 12.3693 15 13.75 15C15.1307 15 16.25 13.8807 16.25 12.5C16.25 11.1193 15.1307 10 13.75 10ZM6.25 16.25C4.86929 16.25 3.75 17.3693 3.75 18.75C3.75 20.1307 4.86929 21.25 6.25 21.25C7.63071 21.25 8.75 20.1307 8.75 18.75C8.75 17.3693 7.63071 16.25 6.25 16.25ZM13.75 16.25C12.3693 16.25 11.25 17.3693 11.25 18.75C11.25 20.1307 12.3693 21.25 13.75 21.25C15.1307 21.25 16.25 20.1307 16.25 18.75C16.25 17.3693 15.1307 16.25 13.75 16.25Z" fill-rule="evenodd" clip-rule="evenodd"/></svg>',
      'welcome-sign-01': '<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M5.75 5C5.88807 5 6.00321 4.88633 5.96914 4.75253C5.85901 4.31994 5.46687 4 5 4C4.53313 4 4.14099 4.31994 4.03086 4.75253C3.99679 4.88633 4.11193 5 4.25 5L5.75 5Z"/><path d="M19.75 5C19.8881 5 20.0032 4.88633 19.9691 4.75253C19.859 4.31994 19.4669 4 19 4C18.5331 4 18.141 4.31994 18.0309 4.75253C17.9968 4.88633 18.1119 5 18.25 5H19.75Z"/><path d="M6 19V16.5C6 16.2239 5.77614 16 5.5 16H4.5C4.22386 16 4 16.2239 4 16.5L4 19C4 19.5523 4.44772 20 5 20C5.55228 20 6 19.5523 6 19Z"/><path d="M18.5 16C18.2239 16 18 16.2239 18 16.5V19C18 19.5523 18.4477 20 19 20C19.5523 20 20 19.5523 20 19V16.5C20 16.2239 19.7761 16 19.5 16L18.5 16Z"/><path d="M4 14C2.89543 14 2 13.1046 2 12L2 9C2 7.89543 2.89543 7 4 7L20 7C21.1046 7 22 7.89543 22 9V12C22 13.1046 21.1046 14 20 14L4 14Z"/></svg>',
      edit: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>',
      configure: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="8" cy="18" r="2" fill="currentColor"/></svg>',
      add: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 5v14M5 12h14"/></svg>',
      detach: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M9 17H7A5 5 0 017 7h2M15 7h2a5 5 0 010 10h-2M8 12h8"/></svg>',
      network: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M12 11l-6 6M12 11l6 6"/></svg>',
      menu: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
      pin: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 21s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z"/><circle cx="12" cy="11" r="2"/></svg>',
      navigate: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><g transform="translate(0.773,0.763) scale(0.936)" stroke-width="2.137"><path d="M3.4115 10.7445C2.81615 10.513 2.51848 10.3972 2.43158 10.2304C2.35624 10.0858 2.35614 9.91354 2.4313 9.76886C2.51801 9.60195 2.81555 9.48584 3.41062 9.25361L20.2984 2.66327C20.8356 2.45364 21.1041 2.34883 21.2758 2.40616C21.4248 2.45596 21.5418 2.57292 21.5916 2.72197C21.6489 2.8936 21.5441 3.16219 21.3345 3.69937L14.7441 20.5871C14.5119 21.1822 14.3958 21.4797 14.2289 21.5664C14.0842 21.6416 13.9119 21.6415 13.7673 21.5662C13.6005 21.4793 13.4848 21.1816 13.2533 20.5862L10.6251 13.8282C10.5782 13.7074 10.5547 13.647 10.5184 13.5961C10.4862 13.551 10.4468 13.5115 10.4017 13.4794C10.3508 13.4431 10.2904 13.4196 10.1695 13.3726L3.4115 10.7445Z"/></g></svg>',
      hierarchy: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v3M5 16v-2h14v2"/></svg>',
      compare: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="9" cy="9" r="4"/><circle cx="15" cy="15" r="4"/></svg>',
      zin: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg>',
      zout: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8 11h6"/></svg>',
      panel: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16M17 9h1M17 13h1"/></svg>',
      /* the rail, read off the live canvas */
      sparkles: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M11 3l1.5 4.1L16.6 8.6 12.5 10 11 14.1 9.5 10 5.4 8.6 9.5 7.1z"/><path d="M18 14l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
      'map-pin': '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M12 21s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
      sliders: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 7h7M15 7h5M4 12h3M11 12h9M4 17h9M17 17h3"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="17" r="2"/></svg>',
      clipboard: '<svg viewBox="0 0 24 24" class="size-6" ' + s + '><g transform="translate(0.632,1.105) scale(0.947)" stroke-width="2.112"><path d="M9 4H7a2 2 0 00-2 2v13a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2h-2"/><rect x="9" y="2" width="6" height="4" rx="1"/></g></svg>',
      board: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M8 15l3.5-4 2.5 2.6L17 9"/></svg>',
      book: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>',
      archive: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><rect x="3" y="3.5" width="18" height="4.5" rx="1"/><path d="M5 8v11a1 1 0 001 1h12a1 1 0 001-1V8M10 12h4"/></svg>',
      users: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.2 6-5.2s6 1.9 6 5.2"/><path d="M16.5 5.3a3.2 3.2 0 010 5.6M18 14.8c1.9.6 3 2.1 3 4.2"/></svg>',
      bolt: '<svg viewBox="0 0 24 24" class="w-5 h-5" ' + s + '><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
      /* live's analytic menu uses hero-bolt at size-4 everywhere */
      bolt4: '<svg viewBox="0 0 24 24" class="size-4" ' + s + '><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>'
    };
    return m[name] || '';
  }

  /* ===================================================================
     4. THE CANVAS — one SVG, nodes in foreignObject, orthogonal paths.
     The conductor is the Figma's Indigo/500; what ships today is grey.
     That one value is the lever: --sld-conductor in the stylesheet.
     =================================================================== */
  var cam = { x: 0, y: 0, k: 1 };
  var selected = null;
  var view = 'network';   // network | sld

  function edgePath(e) {
    var px = e.from.cx, py = e.from.y + e.from.h - 19;
    var cx = e.to.cx, cy = e.to.node.type === 'substation' ? e.to.y + 32 : e.to.y + e.to.h / 2;
    return 'M' + px + ',' + py + ' L' + px + ',' + e.busY + ' L' + cx + ',' + e.busY + ' L' + cx + ',' + cy;
  }

  function renderCanvas() {
    layout();
    var pad = 100;
    var vb = [BOUNDS.x0 - pad, BOUNDS.y0 - 50, (BOUNDS.x1 - BOUNDS.x0) + pad * 2, (BOUNDS.y1 - BOUNDS.y0) + 120];
    var paths = EDGES.map(function (e) {
      var fid = feederOf(e.to.node);
      var ink = 'var(--sld-conductor)';
      var p = '<path d="' + edgePath(e) + '" class="sld-edge" style="stroke:' + ink + '"></path>';
      if (LAYERS.fnames && fid && NODES[fid]) {
        // the name sits on the drop into the asset, clear of the bus
        p += '<text x="' + (e.to.cx + 8) + '" y="' + (e.busY + 22) + '" fill="' + ink +
          '" font-size="16" font-weight="600" class="sld-label">' + esc(NODES[fid].name) + '</text>';
      }
      return p;
    }).join('');
    // the chain's own wiring and its joints
    /* Lines stay grey. When a scenario is in play the feeders it does NOT
       touch simply recede, so the ones being compared are the ones the eye
       lands on -- no palette, no key to learn. */
    var play = feedersInPlay(), anyPlay = Object.keys(play).length > 0;
    var wires = WIRES.map(function (w) {
      var d = w && w.d ? w.d : w, fid = w && w.f;
      var fade = anyPlay && fid && !play[fid] ? ' opacity=".35"' : '';
      var on = w && w.id && SPANSEL === w.id;
      /* the selected line is drawn over its own grey, so selection reads
         without changing the line's weight underneath */
      var lit = on ? '<path d="' + d + '" fill="none" stroke="#6172F3" stroke-width="5" ' +
        'stroke-linecap="round" stroke-linejoin="round"></path>' : '';
      /* a 16px transparent copy, so a 2px line can actually be hit */
      var hit = w && w.id && EDIT
        ? '<path d="' + d + '" data-span="' + w.id + '" fill="none" stroke="transparent" ' +
          'stroke-width="16" style="cursor:pointer"></path>' : '';
      return '<path d="' + d + '" class="sld-edge"' + fade + '></path>' + lit + hit;
    }).join('');
    /* the feeder's name, on its own trunk */
    var feedLbls = FEEDLBL.map(function (l) {
      var f = NODES[l.f];
      if (!f) return '';
      var dim = anyPlay && !play[l.f];
      return '<text x="' + l.x + '" y="' + l.y + '" font-size="16" font-weight="700" fill="' +
        (dim ? '#98A2B3' : '#475467') + '" class="sld-label">' + esc(f.name) + '</text>';
    }).join('');
    /* A joint was two flat discs, which read as a blob at any zoom. It is
       drawn as a terminal instead: a conductor-coloured ring, a white gap,
       and a small solid core, so the eye reads a connection point. The core
       is filled, so it survives the canvas's CSS scale (same reason the
       plus mark is filled). */
    var joints = JOINTS.map(function (j) {
      return '<g><circle cx="' + j.x + '" cy="' + j.y + '" r="10" fill="var(--sld-conductor)"></circle>' +
        '<circle cx="' + j.x + '" cy="' + j.y + '" r="6.5" fill="#fff"></circle>' +
        '<circle cx="' + j.x + '" cy="' + j.y + '" r="3.2" fill="var(--sld-conductor)"></circle></g>';
    }).join('');
    paths += wires;
    paths += feedLbls;
    /* same 6px gauge as the conductor it replaces, at full strength: a cut
       span should read as broken from across the drawing, not as a hint. */
    /* B1: still drawn, plainly without supply -- a thin pale conductor, so
       the stranded tail reads as present but dead rather than as missing. */
    /* C22: a detached line is still a line, and selecting it is how the user
       sees what it was and that it is already off. Without the id these two
       sets carried, detaching a line made it unselectable -- so the Line
       card's "Already detached" state could never be reached. */
    var spanHit = function (w) {
      return w.id && EDIT
        ? '<path d="' + w.d + '" data-span="' + w.id + '" fill="none" stroke="transparent" ' +
          'stroke-width="16" style="cursor:pointer"></path>' : '';
    };
    var spanLit = function (w) {
      return w.id && SPANSEL === w.id
        ? '<path d="' + w.d + '" fill="none" stroke="#6172F3" stroke-width="5" ' +
          'stroke-linecap="round" stroke-linejoin="round"></path>' : '';
    };
    paths += DEADWIRE.map(function (w) {
      var d = w && w.d ? w.d : w;
      return '<path d="' + d + '" fill="none" stroke="#D0D5DD" stroke-width="3"></path>' +
        spanLit(w) + spanHit(w);
    }).join('');
    paths += CUTWIRE.map(function (w) {
      var d = w && w.d ? w.d : w;
      return '<path d="' + d + '" fill="none" stroke="' + CHANGE_INK.cut +
        '" stroke-width="6" stroke-dasharray="16 12" stroke-linecap="round"></path>' +
        spanLit(w) + spanHit(w);
    }).join('');

    /* the change layer: one style per kind, which is the review's first
       High finding, and the legend for it is in Layers > Changes */
    var ghosts = GHOSTS.map(function (g) {
      var p = null;
      LAID.forEach(function (it) { if (it.node.id === g.from) p = it; });
      if (!p) return '';
      var x1 = p.cx, y1 = p.y + p.h / 2, c = g.change || {};
      /* review, High: the new span's length is shown on the drawing, and the
         move is labelled with both feeders when it crosses between them.
         review, High: a crossing is called out where the line is drawn. */
      var a = (NODES[c.fromFeeder] || {}).name, b = (NODES[c.toFeeder] || {}).name;
      var bits = [];
      if (c.m != null) bits.push(metres(c.m));
      if (a && b && c.fromFeeder !== c.toFeeder) bits.push('Moved: ' + a + ' \u2192 ' + b);
      /* feedback 2, High: "The label runs under Pole-4, which hides the end
         of the feeder name." Bare text on a drawing that paints cards after
         conductors will always lose. The label is a white chip now -- the
         same device the cut mark already uses -- and it measures itself, so
         a long "Moved: A \u2192 B" stays whole whatever it crosses. */
      var lbl = bits.length ? moveChip((x1 + g.x) / 2, (y1 + g.y) / 2 - 24, bits.join(' \u00b7 ')) : '';
      var warn = [];
      if (c.m != null && c.m > LONG_SPAN) warn.push('Span over ' + LONG_SPAN + ' m');
      if (c.crossing) warn.push('Crosses ' + c.crossing);
      var wl = warn.length
        ? '<text x="' + ((x1 + g.x) / 2) + '" y="' + ((y1 + g.y) / 2 + 14) + '" text-anchor="middle" ' +
          'font-size="16" font-weight="600" fill="#B54708" class="sld-label">' + esc(warn.join(' \u00b7 ')) + '</text>'
        : '';
      /* feedback 2, High: "The line has no arrow, so its direction is not
         clear." An arrowhead at the NEW end, in the moved colour rather than
         the ghost grey, so the line reads old pole \u2192 new pole. */
      return '<path d="M' + x1 + ',' + y1 + ' L' + g.x + ',' + g.y + '" fill="none" stroke="' +
        CHANGE_INK.ghost + '" stroke-width="4" stroke-dasharray="10 8"></path>' +
        arrowHead(x1, y1, g.x, g.y, CHANGE_INK.moved) + lbl + wl;
    }).join('');
    var fresh = NEWLINK.map(function (d) {
      return '<path d="' + d + '" fill="none" stroke="' + CHANGE_INK.relink +
        '" stroke-width="6" stroke-dasharray="12 8"></path>';
    }).join('');
    /* The label used to be bare text beside the marker, so it ran across
       whatever card happened to sit to its right. It is now a chip -- white,
       4px, a 1px edge in the cut colour -- sized to its own text and hung
       BELOW the marker, where the drawing has air. */
    /* A filled triangle at (x2,y2) pointing along (x1,y1)->(x2,y2). Drawn as
       geometry, not a <marker>: markers scale with stroke-width and this
       canvas is already under a CSS transform, which is how earlier marks on
       it vanished at the fitted zoom. */
    function arrowHead(x1, y1, x2, y2, fill) {
      var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
      if (!len) return '';
      var ux = dx / len, uy = dy / len, L = 22, W = 9;
      /* pulled back off the card edge so the point is not buried under it */
      var tx = x2 - ux * 10, ty = y2 - uy * 10;
      var bx = tx - ux * L, by = ty - uy * L;
      return '<path d="M' + tx + ',' + ty +
        ' L' + (bx - uy * W) + ',' + (by + ux * W) +
        ' L' + (bx + uy * W) + ',' + (by - ux * W) + ' Z" fill="' + fill + '"></path>';
    }

    /* a white pill centred on (x,y), sized to its own text */
    function moveChip(x, y, text) {
      var BOX = 560;
      return '<foreignObject x="' + (x - BOX / 2) + '" y="' + (y - 14) + '" width="' + BOX +
        '" height="28" style="overflow:visible">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" ' +
        'style="display:flex;justify-content:center;align-items:center;height:28px">' +
        '<div style="display:inline-flex;align-items:center;gap:8px;height:28px;padding:0 12px;' +
        'background:#fff;border:1px solid #EAECF0;border-radius:4px;' +
        'font-size:13px;font-weight:500;color:#344054;white-space:nowrap;line-height:1">' +
        '<span style="width:6px;height:6px;border-radius:999px;flex:none;background:' +
        CHANGE_INK.moved + '"></span>' + esc(text) + '</div></div></foreignObject>';
    }

    function cutChip(c) {
      var t = 'Cut: ' + c.from + ' \u2192 ' + c.to + ' \u00b7 ' + num(c.lost) + ' DTs off supply';
      /* Cards always hang to the RIGHT of a column, and they paint after the
         conductors, so a chip centred on the marker ends up underneath one.
         It is anchored to the LEFT of the marker instead, where the drawing
         is empty, and vertically centred on it. */
      /* Subtle, not loud. A red pill with red text beside the card's amber
         border read as three alarms in one corner. The pill is white on a
         gray hairline like every other floating surface in the module; the
         red is spent on one 3px dot, and the label is gray-700.
         It is a foreignObject, not a <rect> sized by `30 + text.length * 7.6`.
         That estimate was a guess at the rendered width and was usually wrong
         -- on this label it over-ran the text and left a blank stretch inside
         the pill's right end. An inline-flex box measures itself, so the pill
         is exactly as wide as what it says, whatever it says. The box is laid
         out from the right so the pill's right edge still lands 12px short of
         the cut; BOX is simply enough room for the longest label. */
      var BOX = 560, y = c.y - 20;
      return '<foreignObject x="' + (c.x - 12 - BOX) + '" y="' + y + '" width="' + BOX + '" height="40" ' +
        'style="overflow:visible">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" ' +
        'style="display:flex;justify-content:flex-end;align-items:center;height:40px">' +
        '<div style="display:inline-flex;align-items:center;gap:8px;height:28px;padding:0 12px;' +
        'background:#fff;border:1px solid #EAECF0;border-radius:4px;' +
        'font-size:13px;font-weight:500;color:#344054;white-space:nowrap;line-height:1">' +
        '<span style="width:6px;height:6px;border-radius:999px;flex:none;background:' +
        CHANGE_INK.cut + '"></span>' + esc(t) + '</div></div></foreignObject>';
    }

    var cuts = CUTMARK.map(function (c) {
      return '<g><path d="M' + c.x + ',' + (c.y - 24) + ' L' + c.x + ',' + (c.y + 30) +
        '" fill="none" stroke="' + CHANGE_INK.cut + '" stroke-width="4" stroke-dasharray="9 7" ' +
        'stroke-linecap="round"></path>' +
        '<g transform="translate(' + c.x + ',' + c.y + ')">' +
        '<circle r="11" fill="#fff" stroke="' + CHANGE_INK.cut + '" stroke-width="1.5"/>' +
        '<path d="M-4,-4 L4,4 M4,-4 L-4,4" stroke="' + CHANGE_INK.cut + '" stroke-width="1.75" stroke-linecap="round"/></g>' +
        cutChip(c) + '</g>';
    }).join('');
    /* The label used to read `Weasel - 87 m` and stop there. The analysis has
       always compared that span's current against that conductor's rating and
       thrown both figures away; they are kept now, so the label can say
       whether the section is within its conductor. With no run it reads
       exactly as it did before. */
    var spans = SPANLBL.map(function (l) {
      var n = NODES[l.id]; if (!n) return '';
      var sp = paintsCurrent() && RUN.out.bySpan ? RUN.out.bySpan[l.id] : null;
      var head = (n.conductor || 'Rabbit') + ' \u00b7 ' + (n.span_length || 50) + ' m';
      /* bare text sat straight on the dot grid and the conductors. The halo
         (a white stroke painted UNDER the glyphs via paint-order) is the
         standard map-label device and makes it legible over anything. */
      var out = '<text x="' + l.x + '" y="' + l.y + '" font-size="14" font-weight="500" fill="#475467" ' +
        'class="sld-label">' + esc(head);
      if (sp) {
        out += '<tspan fill="' + ampInk(sp.pct) + '" font-weight="600"> \u00b7 ' +
          ampsBare(sp.amps) + ' / ' + sp.rating + ' A' + (sp.pct > 100 ? ' \u26a0' : '') + '</tspan>';
        var car = RUN.out.byCarried[l.id];
        if (car) out += '<tspan x="' + l.x + '" dy="17" fill="#667085" font-weight="500">carrying ' +
          esc(kva(Math.round(car / 1000) * 1000)) + '</tspan>';
      }
      return out + '</text>';
    }).join('');
    paths += ghosts + fresh + cuts + spans;

    var fos = LAID.map(function (it) {
      var n = it.node;
      // a pole is a capsule drawn in the svg, with its name beside it
      if (it.shape === 'pole') {
        /* live puts the name to the RIGHT of the capsule, its baseline on the
           capsule's top edge (x = rect.x + 24, y = rect.y), not above-left */
        /* The capsule was a flat 4px grey outline on white. It keeps live's
           geometry and gains a faint lift, a hairline-thinner edge and a
           barely-tinted fill, so it sits ON the canvas rather than being cut
           out of it. A selected pole takes an indigo edge and a soft halo
           ring instead of only a colour change. */
        var psel = selected === n.id;
        /* The sweep has always computed the drop at every node, poles
           included -- `perNode` -- and only DT cards ever carried a badge, so
           a feeder could be seen to be bad without it being visible WHERE it
           went bad. The pole now carries its own figure, in the same bands
           and the same heat as the DT card's badge, on the line below its
           name where the drawing has room. Hidden when no run has been made,
           so a fresh canvas is untouched. */
        var pvr = paintsDrop() && RUN.out.byNode ? RUN.out.byNode[n.id] : null;
        /* under Compare the capsule shows the CHANGE too, and in the same
           three colours the card uses: worse red, better green, no change
           grey -- never a voltage band, which would call a tiny change
           healthy on a feeder already over its limit. */
        var pDelta = false;
        if (pvr != null && compareOn) {
          var pb = compareBase();
          var pWas = pb && pb.byNode ? pb.byNode[n.id] : null;
          if (pWas != null) { pvr = pvr - pWas; pDelta = true; }
        }
        var pbadge = '';
        if (pvr != null) {
          /* The badge sat BELOW the name, at the capsule's right edge. Both
             were wrong: it touched the pole, and the pole's first tap leaves
             the capsule at exactly that height, so the conductor ran straight
             through the badge. It goes ABOVE the name instead, where the only
             thing nearby is the riser -- and that is drawn at the capsule's
             own x, well left of this. Left edge aligned with the name, 7px of
             air between the two. The NAME keeps live's x; only the badge
             moved. */
          var pTint = pDelta
            ? (pvr > 0.0005 ? '#F04438' : pvr < -0.0005 ? '#17B26A' : '#667085')
            : heatOf(pvr);
          var pInk = pDelta
            ? (pvr > 0.0005 ? '#B42318' : pvr < -0.0005 ? '#067647' : '#667085')
            : inkOf(pvr);
          var pt = (pDelta && pvr > 0.0005 ? '+' : '') + pctText(pvr),
              pw = 16 + pt.length * 8.9,
              px = it.x + 24, py = it.y - 46;
          pbadge = '<g><rect x="' + px + '" y="' + py + '" width="' + pw + '" height="24" rx="4" ' +
            'fill="' + pTint + '1F"/><text x="' + (px + pw / 2) + '" y="' + (py + 17) +
            '" text-anchor="middle" font-size="14" font-weight="700" fill="' + pInk +
            '">' + pt + '</text></g>';
        }
        /* a 24px circle to the LEFT of the capsule, where the drawing is
           empty whatever hangs off the pole. A collapsed pole says how many
           DTs are folded away, so a shut branch is never silently missing. */
        var ptog = it.carries && LAYERS.expand
          ? '<g class="cursor-pointer" data-pcol="' + n.id + '">' +
            '<circle cx="' + (it.x - 20) + '" cy="' + (it.y + it.h / 2) +
            '" r="12" fill="#fff" stroke="#D0D5DD" stroke-width="2"/>' +
            '<rect x="' + (it.x - 26) + '" y="' + (it.y + it.h / 2 - 1.6) +
            '" width="12" height="3.2" rx="1.4" fill="#475467"/>' +
            (it.collapsed
              ? '<rect x="' + (it.x - 21.6) + '" y="' + (it.y + it.h / 2 - 6) +
                '" width="3.2" height="12" rx="1.4" fill="#475467"/>'
              : '') +
            (it.collapsed && it.hidden
              ? '<text x="' + (it.x - 20) + '" y="' + (it.y + it.h / 2 + 30) +
                '" text-anchor="middle" font-size="12" font-weight="600" fill="#667085" ' +
                'class="sld-label">' + num(it.hidden) + ' DTs</text>'
              : '') +
            '</g>'
          : '';
        /* P2: the pole's name is the only thing naming it, and at 20 it
           renders at 7px on the two-feeder fit. It sits ABOVE the capsule on
           open canvas, so unlike the cards it can simply grow -- there is
           nothing for it to crowd. */
        return '<g>' + ptog + '<text x="' + (it.x + 24) + '" y="' + it.y + '" font-size="' +
          (compactNow() ? compactFont() : 20) + '" font-weight="600" ' +
          'fill="#101828" class="sld-label">' + esc(n.name) + '</text>' + pbadge +
          (psel ? '<rect x="' + (it.x - 5) + '" y="' + (it.y - 5) + '" width="' + (it.w + 10) +
            '" height="' + (it.h + 10) + '" rx="' + (POLE.rx + 5) +
            '" fill="none" stroke="#6172F3" stroke-width="2" opacity="0.28"></rect>' : '') +
          '<rect data-id="' + n.id + '" x="' + it.x + '" y="' + it.y + '" width="' + it.w + '" height="' + it.h +
          '" rx="' + POLE.rx + '" fill="' + (psel ? '#F5F8FF' : '#FDFDFE') + '" stroke="' +
          /* P1: an added asset has a style of its own, and a pole is an
             asset the Add flow can now create. Selection still outranks it,
             as it does on the DT card. */
          (psel ? '#6172F3' : n.added ? CHANGE_INK.added : POLE.stroke) +
          '" stroke-width="3.25" filter="url(#sldLift)" ' +
          /* feedback 4, High: "Hovering over a pole does not show its
             feeder." A <title> is the drawing's own tooltip and needs no
             hover plumbing of ours. */
          'class="cursor-pointer sld-pole"><title>' + esc(n.name) +
          (feederOf(n) && NODES[feederOf(n)] ? ' \u00b7 ' + esc(NODES[feederOf(n)].name) : '') +
          '</title></rect></g>';
      }
      var inner = n.type === 'substation' ? substationCard(n, selected === n.id)
        : n.type === 'dist_substation' ? dtCard(n, selected === n.id)
        : nodePill(n, selected === n.id);
      var out = '<g><foreignObject id="' + n.id + '" x="' + it.x + '" y="' + it.y + '" width="' + it.w + '" height="' + it.h + '">' + inner + '</foreignObject>';
      if (it.toggle && n.type !== 'substation' && n.type !== 'pole' && LAYERS.expand) {
        out += '<path d="M' + it.cx + ',' + (it.y + it.h) + ' L' + it.cx + ',' + it.toggle.y +
          '" class="sld-edge"></path>' +
          '<foreignObject x="' + it.toggle.x + '" y="' + it.toggle.y + '" width="' + G.toggle + '" height="' + G.toggle + '">' + toggleBtn(n.id) + '</foreignObject>';
      }
      return out + '</g>';
    }).join('');
    /* One shared soft drop — EDGE's blue-grey, never black. Declared on the
       svg so every mark that wants a lift can reference it. */
    var defs = '<defs><filter id="sldLift" x="-40%" y="-40%" width="180%" height="180%">' +
      '<feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#70798F" flood-opacity="0.22"/>' +
      '</filter></defs>';
    return '<svg viewBox="' + vb.join(',') + '" width="' + vb[2] + '" height="' + vb[3] + '">' +
      defs + paths + joints + fos + '</svg>';
  }

  /* ===================================================================
     4c. SUBSTATION SLD (L2) — live's `/app/analytics/line/l2/<id>`, reached
     from "View in SLD" on a substation's panel. A true schematic, not the
     tree: incoming line, HV busbar, the bays, the transformer, the LV busbar
     and a card per outgoing feeder.
     Measured off live (BABARIA): feeder card 120 x 70 pitched 192, HV bus at
     y 240 and LV at y 528, incoming at y -46, HV feeders at 360, LV at 648,
     ink #1B1E25 at 2px, busbar label a 32-tall white chip with a 1px #EAECF0
     edge and 12px text.
     =================================================================== */
  /* Everything below is measured off live's L2 (BABARIA), from the rendered
     SVG rather than a screenshot. The drawing is on a 48px cell grid:
       cell        48; a symbol is a 36-unit glyph placed
                   translate(-24,-24) scale(4/3), so it centres on its cell
       columns     card centres at 312 + n * 192
       card        120 x 70, 1px #F2F4F7, radius 4, shadow 0 2px 4px
                   rgba(31,41,55,.36), Figtree 12/18 500, text pinned bottom
       HV busbar   y 240, x 288 -> 720 ; LV busbar y 528, x 672 -> 1488
       stubs       every 48 along each busbar, above and below
       ink         #1B1E25
     The four glyphs are live's own path data. */
  var L2 = {
    cell: 48, col0: 312, pitch: 192, cardW: 120, cardH: 70,
    ink: '#1B1E25', busHV: 240, busLV: 528,
    rowIn: -46, rowHV: 360, rowLV: 648
  };
  var l2Id = null;

  var L2_SYM = {
    isolator: '<path d="M18 0.75L18 14"/><path d="M18 22V35.25"/><path d="M22 14L14 14L14 22H22V14Z"/>',
    breaker: '<path d="M18 0.75V13.5"/><path d="M18 22.5V35.25"/>' +
             '<rect x="13.5" y="13.5" width="9" height="9" fill="#F97066"/>',
    arrester: '<path d="M18 0.75L18 16"/><path d="M18 19V35.25"/><path d="M12 16H24"/>' +
              '<path d="M12 22C12 22 14.25 19 18 19C21.75 19 24 22 24 22"/>',
    earth: '<path d="M18 0.75L18 30"/><path d="M24 30.5L12 30.5" stroke-width="0.75"/>' +
           '<path d="M22 32.5L14 32.5" stroke-width="0.75"/><path d="M20 34.5L16 34.5" stroke-width="0.75"/>'
  };

  function l2Sym(kind, x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<g transform="translate(-24,-24) scale(1.3333333)" stroke="' + L2.ink +
      '" stroke-width="1.5" fill="none" stroke-linecap="butt">' + (L2_SYM[kind] || '') + '</g></g>';
  }

  // the little cap live repeats along a busbar, above and below it
  function l2Stub(x, y, flip) {
    return '<g transform="translate(' + x + ',' + y + ')' + (flip ? ' rotate(180)' : '') + '">' +
      '<path d="M-4 -1C-4 -1.552285 -3.552285 -2 -3 -2H3C3.55228 -2 4 -1.552285 4 -1V0" ' +
      'stroke="' + L2.ink + '" stroke-width="2" fill="none"/></g>';
  }

  function l2Bus(y, x0, x1, cols) {
    var out = '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y +
      '" stroke="' + L2.ink + '" stroke-width="4" stroke-linecap="round"/>' +
      l2Stub(x0, y, false) + l2Stub(x1, y, true);
    for (var x = x0 + 24; x <= x1 - 24; x += L2.cell) {
      out += l2Stub(x, y - 24, true) + l2Stub(x, y + 24, false);
    }
    if (cols) cols.forEach(function (cx) { out += l2Stub(cx, y - 24, true) + l2Stub(cx, y + 24, false); });
    return out;
  }

  function l2Code(seed) {
    var out = '', abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < 7; i++) out += abc[(seed * (i + 7) * 31 + i * 17) % abc.length];
    return out;
  }

  /* live's card is an inline-styled div in a foreignObject, with the label
     pinned to the bottom and ellipsised */
  function l2Card(n, cx, y, sub) {
    return '<foreignObject x="' + (cx - L2.cardW / 2) + '" y="' + y + '" width="' + L2.cardW + '" height="' + L2.cardH + '">' +
      '<div data-id="' + n.id + '" style="position:relative;width:120px;height:70px;box-sizing:border-box;' +
      'background:#FFFFFF;border:1px solid ' + (selected === n.id ? '#6172F3' : '#F2F4F7') + ';border-radius:4px;' +
      'box-shadow:0 2px 4px rgba(31,41,55,0.36);padding:8px 12px;color:#101828;' +
      'font-family:Figtree,sans-serif;font-size:12px;font-weight:500;line-height:18px;white-space:nowrap;cursor:pointer">' +
      '<span style="position:absolute;right:12px;bottom:8px;left:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;pointer-events:none">' +
      esc(n.name) + ' ' + esc(sub) + '</span></div></foreignObject>';
  }

  function l2BusLabel(x, y, text) {
    var w = 14 + text.length * 6.6;
    return '<rect x="' + x + '" y="' + (y - 16) + '" width="' + w + '" height="32" rx="4" fill="#fff" stroke="#EAECF0"/>' +
      '<text x="' + (x + 8) + '" y="' + (y + 4) + '" font-size="12" fill="' + L2.ink + '">' + esc(text) + '</text>';
  }

  /* Live always heads the canvas with a card top-left, read off the running
     app 1 Dec 2026: w-96, p-4, rounded, shadow 0 12px 28px rgba(108,116,137,.12),
     the name at text-xl/leading-8 line-clamp-1 over a gray-400 text-base
     font-medium line. On the line view it reads the substation over
     "Network SLD"; in a simulation it reads the scenario's name over
     "Simulation Mode". The build had no such card at all. */
  var TITLE_CARD = 'w-96 p-4 bg-white rounded ' +
    'shadow-[0px_12px_28px_0px_rgba(108,116,137,0.12)] ' +
    'inline-flex justify-between items-start overflow-hidden absolute left-4 z-20';

  /* This build floats Muktai's jurisdiction + search header over the canvas at
     z-40, 65px tall, which live does not have. So the card drops below it
     rather than sitting at live's top-4; everything else is live's. */
  function titleCardHTML(name, sub, extra, top) {
    return '<div class="' + TITLE_CARD + ' ' + (top || 'top-4') + '">' +
      '<div class="flex-1 inline-flex flex-col justify-start items-start overflow-hidden">' +
      '<div class="self-stretch h-7 inline-flex justify-start items-center gap-2">' +
      '<div class="justify-center text-xl font-semibold leading-8 line-clamp-1" title="' +
      esc(name) + '">' + esc(name) + '</div></div>' +
      '<div class="justify-center text-gray-400 text-base font-medium leading-6">' +
      esc(sub) + '</div></div>' + (extra || '') + '</div>';
  }

  /* NO title card on the line view. Live draws one top-left -- the
     substation's name over "Network SLD" -- and this build deliberately does
     not: Muktai has asked for it gone more than once. The header already
     names the jurisdiction, and the card ate the top-left of the drawing. Do
     not reinstate it from a live comparison; this is a decision, not drift.
     The L2 view keeps its own card, which was not part of that call.

     A simulation DOES need saying, since the drawing is no longer the real
     grid -- but as a small mark on the RIGHT, not live's w-96 card on the
     left. Name at 13/600 over "Simulation Mode" at 11/500. It sits at top-4,
     level with the jurisdiction control on the other side of the header --
     the header floats its controls over the canvas rather than filling a
     band, so there is nothing to clear. */
  function simChip() {
    if (!EDIT) return '';
    return '<div class="absolute top-4 right-4 z-40 bg-white rounded text-right ' +
      'shadow-[0px_12px_28px_0px_rgba(108,116,137,0.12)]" style="padding:8px 12px">' +
      '<div id="sim-title" class="text-sm font-semibold leading-5 text-gray-900 line-clamp-1" title="' +
      esc(SCENARIO_NAME) + '">' + esc(SCENARIO_NAME) + '</div>' +
      '<div class="text-gray-400 font-medium leading-4" style="font-size:12px">Simulation Mode</div></div>';
  }

  /* live heads the L2 with the substation's name over "Substation SLD"; the
     Back button stands in for its open-in-a-new-tab */
  function l2TitleCard() {
    var n = NODES[l2Id];
    if (!n) return '';
    return titleCardHTML(n.name, 'Substation SLD',
      '<button type="button" data-act="l2-back" title="Back to the network" ' +
      'class="shrink-0 ml-3 h-9 px-3 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-100">Back</button>');
  }

  function renderL2() {
    var n = NODES[l2Id];
    if (!n) return '';
    var incoming = n.parent && NODES[n.parent] ? NODES[n.parent] : null;
    var outs = (n.children || []).map(function (k) { return NODES[k]; }).filter(Boolean);
    var sibs = incoming ? (incoming.children || []).map(function (k) { return NODES[k]; })
      .filter(function (k) { return k && k.id !== n.id && k.type !== 'pole'; }) : [];

    var col = function (i) { return L2.col0 + i * L2.pitch; };
    var hvCols = sibs.map(function (_, i) { return col(i + 1); });
    var txCol = col(sibs.length + 1);                    // the transformer bay
    var lvCols = outs.map(function (_, i) { return txCol + i * L2.pitch; });

    var body = '';

    // incoming: card, then isolator / breaker / arrester down to the HV busbar
    if (incoming) {
      body += l2Card(incoming, col(0), L2.rowIn, kv(incoming.voltage) + ' Feeder');
      body += l2Sym('isolator', col(0), 72) + l2Sym('breaker', col(0), 120) + l2Sym('arrester', col(0), 168);
      body += '<line x1="' + col(0) + '" y1="' + (L2.rowIn + L2.cardH) + '" x2="' + col(0) + '" y2="48" stroke="' + L2.ink + '" stroke-width="2"/>' +
        '<line x1="' + col(0) + '" y1="192" x2="' + col(0) + '" y2="' + L2.busHV + '" stroke="' + L2.ink + '" stroke-width="2"/>';
    }

    // HV busbar, spanning a cell beyond the first and last column it serves
    var hvFrom = col(0) - 24, hvTo = Math.max(txCol, col(0)) + 24;
    body += l2Bus(L2.busHV, hvFrom, hvTo);

    // a bay per sibling on the HV side
    sibs.forEach(function (k, i) {
      var x = hvCols[i];
      body += '<line x1="' + x + '" y1="' + L2.busHV + '" x2="' + x + '" y2="288" stroke="' + L2.ink + '" stroke-width="2"/>' +
        l2Sym('isolator', x, 312) + '<line x1="' + x + '" y1="336" x2="' + x + '" y2="' + L2.rowHV + '" stroke="' + L2.ink + '" stroke-width="2"/>';
      body += l2Card(k, x, L2.rowHV, kv(k.voltage) + ' Feeder');
    });

    // the transformer between the busbars
    var ty = 408;
    body += '<line x1="' + txCol + '" y1="' + L2.busHV + '" x2="' + txCol + '" y2="' + (ty - 46) + '" stroke="' + L2.ink + '" stroke-width="2"/>' +
      '<circle cx="' + txCol + '" cy="' + (ty - 22) + '" r="24" fill="none" stroke="' + L2.ink + '" stroke-width="2"/>' +
      '<circle cx="' + txCol + '" cy="' + (ty + 22) + '" r="24" fill="none" stroke="' + L2.ink + '" stroke-width="2"/>' +
      '<line x1="' + txCol + '" y1="' + (ty + 46) + '" x2="' + txCol + '" y2="' + L2.busLV + '" stroke="' + L2.ink + '" stroke-width="2"/>' +
      '<text x="' + (txCol + 40) + '" y="' + (ty - 6) + '" font-size="12" fill="' + L2.ink + '">PT/' + l2Code(n.name.length) + '</text>' +
      '<text x="' + (txCol + 40) + '" y="' + (ty + 14) + '" font-size="12" fill="#667085">' +
      kv(n.incoming_voltage) + '/' + kv(n.outgoing_voltage) + ' · ' + mva(n.power_rating) + '</text>';

    // LV busbar and a bay per outgoing feeder
    var lvFrom = txCol - 24, lvTo = (lvCols.length ? lvCols[lvCols.length - 1] : txCol) + 24;
    body += l2Bus(L2.busLV, lvFrom, lvTo);
    outs.forEach(function (k, i) {
      var x = lvCols[i];
      body += '<line x1="' + x + '" y1="' + L2.busLV + '" x2="' + x + '" y2="576" stroke="' + L2.ink + '" stroke-width="2"/>' +
        l2Sym('breaker', x, 600) + '<line x1="' + x + '" y1="624" x2="' + x + '" y2="' + L2.rowLV + '" stroke="' + L2.ink + '" stroke-width="2"/>';
      body += l2Card(k, x, L2.rowLV, kv(k.voltage) + ' Feeder');
    });

    var labels = l2BusLabel(hvFrom - 10, L2.busHV + 44, kv(n.incoming_voltage) + ' Busbar - ' + l2Code(3)) +
      l2BusLabel(lvFrom - 10, L2.busLV + 44, kv(n.outgoing_voltage) + ' Busbar - ' + l2Code(5));

    var x0 = Math.min(hvFrom, lvFrom) - 140, x1 = Math.max(hvTo, lvTo, txCol + 220) + 140;
    var y0 = L2.rowIn - 60, y1 = L2.rowLV + L2.cardH + 80;
    return '<svg viewBox="' + x0 + ',' + y0 + ',' + (x1 - x0) + ',' + (y1 - y0) + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '">' +
      body + labels + '</svg>';
  }

  /* ===================================================================
     4b. NETWORK VIEW — a card per substation in the chosen scope.
     Electra nests Zone / Circle / Division / Subdivision as boxes on the
     artboard; here that selection is Atmos's jurisdiction widget instead
     (src/app/components/pages/MapViewPage.tsx), so the canvas carries only
     the cards. This is the one place the base leaves Electra on purpose.
     =================================================================== */
  /* M3: "The live Network Directory ... has the same four boxes, plus a
     TRANSCO Substation dropdown, which the prototype lacks." The transco
     substations are the 132 kV and 220 kV GSS the jurisdiction tree already
     carries -- the same 174 M7 made searchable -- so the box lists the ones
     inside the chosen scope and narrows the view to one when picked. */
  var jsel = { zone: '', circle: '', division: '', subdivision: '', transco: '' };
  var jurOpen = false, jsOpen = null, jsQuery = '';
  var JS_FIELDS = [['zone', 'Zone'], ['circle', 'Circle'], ['division', 'Division'],
                   ['subdivision', 'Subdivision'], ['transco', 'TRANSCO Substation']];

  function zoneNodes() { return JURIS_ROOTS; }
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
    /* the substation box lists what the four above it have narrowed to */
    if (key === 'transco') {
      return scopeSubstations(true).map(function (ss2) { return ss2.name; });
    }
    var list = key === 'zone' ? zoneNodes() : key === 'circle' ? circleNodes()
      : key === 'division' ? divisionNodes() : subdivisionNodes();
    return list.map(function (n) { return n.name; });
  }
  // every substation inside the current scope
  function scopeSubstations(ignoreTransco) {
    var all = subdivisionNodes()
      .filter(function (n) { return !jsel.subdivision || n.name === jsel.subdivision; })
      .reduce(function (a, n) { return a.concat(n.items || []); }, []);
    if (ignoreTransco || !jsel.transco) return all;
    return all.filter(function (ss2) { return ss2.name === jsel.transco; });
  }
  function scopeLabel() {
    return jsel.transco || jsel.subdivision || jsel.division || jsel.circle || jsel.zone || 'All jurisdictions';
  }

  /* --- the widget itself: Atmos's pill, and its attached popover --- */
  /* The modelled substation's own place in the tree, so the widget opens on a
     real jurisdiction rather than "All jurisdictions". */
  function jurisOfLive() {
    var want = NODES[PROPS.substation_id].name, hit = null;
    JURIS_ROOTS.forEach(function (z) {
      (z.children || []).forEach(function (c) {
        (c.children || []).forEach(function (d) {
          (d.children || []).forEach(function (sd) {
            (sd.items || []).forEach(function (it) {
              if (it.name === want) hit = { zone: z.name, circle: c.name, division: d.name, subdivision: sd.name };
            });
          });
        });
      });
    });
    return hit || { zone: '', circle: '', division: '', subdivision: '' };
  }

  function jurisPill() {
    return '<button type="button" data-act="juris" title="Change jurisdiction" ' +
      'class="h-11 w-[232px] px-3 bg-white rounded border border-gray-300 shadow-xs flex items-center gap-2 text-left">' +
      /* This was a hand-rolled copy of glyph('pin') -- the same path, drawn at
         17px with a 1.6 stroke instead of the set's 20px and 2. The glyph it
         duplicated is used now, so the selector's icon cannot drift from the
         rest of the set again. */
      '<span class="shrink-0 text-gray-500">' + glyph('pin') + '</span>' +
      '<span class="flex flex-col flex-1 min-w-0 leading-tight">' +
      '<span class="text-2xs font-semibold text-gray-500 tracking-wide">Jurisdiction</span>' +
      '<span class="text-sm font-medium text-gray-900 truncate">' + esc(scopeLabel()) + '</span></span>' +
      /* 16px on the set's own 24 viewBox at stroke 2, where it was 11px on a
         12 viewBox at 1.6 -- the only other icon in the module off both. */
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" ' +
      'class="shrink-0 ml-0.5 text-gray-400' + (jurOpen ? ' rotate-180' : '') + '">' +
      '<path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" fill="none" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>';
  }

  // search-first select, as Atmos's SearchSelect behaves
  function searchSelect(key, label, value) {
    var opts = optionsFor(key);
    var open = jsOpen === key;
    /* Five of these sit in one column and each reads "Select…", so without a
       label every one of them has the same accessible name and nothing says
       which level it sets. The level name is drawn beside the button, but a
       button takes no <label>, so it has to be stated here. */
    var trigger = '<button type="button" data-js="' + key + '" ' +
      'aria-label="' + esc(label) + (value ? ': ' + esc(value) : '') + '" ' +
      'class="w-full h-11 px-3 rounded border bg-white flex items-center justify-between gap-2 text-left ' +
      (open ? 'border-gray-400 shadow-ring-gray' : 'border-gray-300 shadow-xs') + '">' +
      '<span class="truncate text-md ' + (value ? 'text-gray-900' : 'text-gray-500') + '">' + esc(value || 'Select…') + '</span>' +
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
    if (!opts.length) return '<div class="px-3 py-2 text-md text-gray-500">No match</div>';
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
    /* M3: "a new panel at the top left ... The live Network Directory opens
       from the right." It is a right-hand drawer now, and it is called what
       live calls it. One column: at 420px a two-up grid cut the substation
       names in half, and these names run long. */
    /* role without aria-modal on purpose: nothing traps focus here, so
       claiming modality would tell a screen reader the rest of the page is
       unreachable when Tab still leaves. The report dialog has the focus
       behaviour to back the stronger claim; this panel does not. */
    return '<div role="dialog" aria-label="Network Directory" ' +
      'class="fixed right-0 top-0 bottom-0 z-40 w-[420px] bg-white border-l border-gray-200 ' +
      'shadow-[0_0_12px_4px_rgba(112,121,143,0.12)] flex flex-col">' +
      '<div class="px-4 py-3 border-b border-gray-200 flex items-start justify-between gap-3 shrink-0">' +
      '<div class="flex flex-col gap-0.5"><span class="text-sm font-bold text-gray-900">Network Directory</span>' +
      '<span class="text-xs text-gray-500">Set the area this network view covers</span></div>' +
      '<button type="button" data-act="juris-close" aria-label="Close Network Directory" class="w-6 h-6 rounded border border-gray-300 bg-white text-gray-500 grid place-items-center">✕</button></div>' +
      '<div class="px-4 py-3 flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto">' + fields + '</div>' +
      '<div class="px-4 py-3 border-t border-gray-200 flex justify-end gap-2 shrink-0">' +
      '<button type="button" data-act="juris-clear" class="h-9 px-4 rounded border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-100">Clear</button>' +
      '<button type="button" data-act="juris-close" class="h-9 px-4 rounded bg-gray-900 text-white text-sm font-semibold">Apply</button>' +
      '</div></div>';
  }

  function networkCard(s) {
    /* M7: a card reads the counts of the station it opens. Bansur's are the
       fixture's; one that has been opened before reads its own; one never
       opened yet has none to read, and says so rather than borrowing
       Bansur's figures. */
    /* the card reads the counts of the station it opens -- Bansur's are
       always the fixture's, never "whichever one happens to be open now" */
    var built = s.live ? GSS : (BUILT[s.name] ? NODES[BUILT[s.name]] : null);
    var here = NODES[PROPS.substation_id] && NODES[PROPS.substation_id].name === s.name;
    return '<div class="w-96 bg-white rounded flex flex-col shadow-lg border-4 ' +
      (here ? 'border-indigo-500' : 'border-transparent') + '">' +
      '<div class="px-5 py-4 flex gap-6 justify-between items-center"><div class="flex flex-col gap-2">' +
      '<div class="text-black text-xl font-semibold text-ellipsis overflow-hidden whitespace-nowrap w-[275px]" title="' + esc(s.name) + '">' + esc(s.name) + '</div>' +
      '<div class="text-black text-lg font-normal">' + s.kv + ' kV • ' + s.mva + ' MVA</div></div>' +
      '<div>' + glyph('dots') + '</div></div>' +
      '<div class="border-y border-gray-300 p-5 flex flex-col gap-4">' +
      statRows(built || GSS, !!built) + '</div>' +
      /* All 174 cards carry the same visible word, so without a label every
         button on this page has the accessible name "Show" and nothing says
         which substation it opens. The visible text is live's and stays. */
      '<button type="button" data-open-ss="' + esc(s.name) + '" ' +
      'aria-label="Show ' + esc(s.name) + '" ' +
      'class="px-5 py-4 flex flex-col justify-center items-center hover:bg-gray-50">' +
      '<div class="text-slate-600 text-lg font-semibold">Show</div></button>' +
      '</div>';
  }

  /* Electra nests the four jurisdiction levels as boxes on the artboard.
     Frame, chip and body gaps are measured off the live Network View: levels
     alternate white / #F5F8FF by depth, and the substation cards go three per
     row.

     The ROW CHUNKING no longer follows live. Live wraps one per row at Zone
     and two at Circle and Division, which is a tall column; asked on 30 Dec
     2026 for an artboard instead, so the frames are laid out square. This is
     a deliberate departure, recorded here and in REVIEW-AUDIT.md rather than
     left as a comment claiming live's numbers over code that no longer uses
     them. */
  function chunk(list, per) {
    var rows = [];
    for (var i = 0; i < list.length; i += per) rows.push(list.slice(i, i + per));
    return rows;
  }
  function jurisChip(kind, name) {
    return '<div class="bg-white rounded px-3 py-1 border border-gray-300 shadow-lg inline-flex justify-center items-center gap-2 text-black">' +
      '<span class="text-lg font-normal">' + kind + ':</span>' +
      '<span class="text-lg font-semibold">' + esc(name) + '</span></div>';
  }
  /* How many children go on a row. This was 1 at Zone level and 2 below,
     which turned the page into one tall column -- the frames ran down the
     canvas with everything to the right of them empty.

     Now each frame is laid out roughly SQUARE: ceil(sqrt(children)). A frame
     of 9 goes 3x3 rather than 1x9, so the page reads as an artboard instead
     of a list. Cards stay at 3 a row: that is what they were measured at off
     live, and what their 384px width allows. */
  function jurisFrame(n, depth) {
    var cards = (n.items || []).length > 0;
    var kidCount = cards ? (n.items || []).length : (n.children || []).length;
    var per = cards ? 3 : Math.max(1, Math.ceil(Math.sqrt(kidCount)));
    var gap = cards ? 5 : 8;
    var kids = cards
      ? (n.items || []).map(networkCard)
      : (n.children || []).map(function (c) { return jurisFrame(c, depth + 1); });
    var body = '<div class="flex flex-col gap-' + gap + '">' +
      chunk(kids, per).map(function (r) {
        return '<div class="flex gap-' + gap + '">' + r.join('') + '</div>';
      }).join('') + '</div>';
    return '<div class="p-6 flex flex-col gap-6 items-start rounded shadow-lg border-4 border-transparent ' +
      (depth % 2 ? 'bg-light-indigo' : 'bg-white') + '">' +
      jurisChip(n.kind, n.name) + body + '</div>';
  }
  /* The jurisdiction widget now sits over this view too, so the boxes have to
     answer it: the tree is filtered to the chosen scope before it is drawn, and
     levels above the selection fall away rather than framing a single child. */
  function scopeTree() {
    var pick = [jsel.zone, jsel.circle, jsel.division, jsel.subdivision];
    function prune(n, depth) {
      var want = pick[depth];
      if (want && n.name !== want) return null;
      if ((n.items || []).length) {
        /* M3: the TRANSCO box narrows the drawing too, not only its own list.
           prune() returned the subdivision whole as soon as it held any
           substation, so picking one still drew all 174. */
        if (!jsel.transco) return n;
        var only = n.items.filter(function (it) { return it.name === jsel.transco; });
        if (!only.length) return null;
        return { name: n.name, kind: n.kind, children: n.children, items: only };
      }
      var kids = (n.children || []).map(function (k) { return prune(k, depth + 1); })
        .filter(Boolean);
      if (!kids.length) return null;
      return { name: n.name, kind: n.kind, children: kids, items: n.items };
    }
    return JURIS_ROOTS.map(function (z) { return prune(z, 0); }).filter(Boolean);
  }

  function networkGrid() {
    var roots = scopeTree();
    if (!roots.length) {
      return '<div class="px-6 pb-6 pt-24"><div class="text-md text-gray-500">No substation in this jurisdiction.</div></div>';
    }
    /* This used to carry 152px of padding to hold the dock off the last card.
       The pan is bounded by the content now (clampGrid), and that bound
       already counts the dock in -- so the padding was reserving the same
       space a second time, and scrolling to the end landed on a screenful of
       nothing. 24px is the gap a card keeps, and no more. */
    return '<div class="flex flex-wrap gap-6 px-6 pt-24" style="padding-bottom:24px">' +
      roots.map(function (z) { return jurisFrame(z, 0); }).join('') + '</div>';
  }

  /* ===================================================================
     5. SHELL — Electra's chrome around it
     =================================================================== */
  /* Electra's collapsed rail. The nine glyphs are drawn from a full-size canvas
     screenshot in the review; their labels were never readable, so only the
     active one — the route this base models — is named. */
  var RAIL = ['sparkles', 'map-pin', 'sliders', 'clipboard', 'board', 'book', 'archive', 'users', 'bolt'];
  var RAIL_ACTIVE = 4;

  function sidebar() {
    var slots = RAIL.map(function (g, i) {
      var active = i === RAIL_ACTIVE;
      /* The other eight are DECORATION: disabled stand-ins for a product nav
         this prototype does not implement. They are hidden from the
         accessibility tree rather than named, because any name would invent a
         section that does not exist -- and being disabled they take no focus,
         so nothing is made unreachable by hiding them. */
      return '<button type="button"' +
        (active ? ' data-act="to-network" title="Network View"' : ' disabled aria-hidden="true"') +
        ' class="w-10 h-10 rounded grid place-items-center ' +
        (active ? 'bg-indigo-25 text-indigo-500' : 'text-gray-400') + '">' + glyph(g) + '</button>';
    }).join('');
    return '<aside class="w-16 shrink-0 bg-white border-r border-gray-300 flex flex-col items-center gap-0.5 py-3">' +
      '<div class="w-9 h-9 rounded bg-gray-900 text-white grid place-items-center mb-3">' + glyph('bolt') + '</div>' +
      slots +
      '<div class="mt-auto w-9 h-9 rounded-full bg-gray-900 text-white grid place-items-center text-xs font-bold">MU</div></aside>';
  }

  /* Live carries no page title in the header on either view: the SLD's name sits
     on the drawing's own card instead. Search and the two icons
     — marker-pin-04 and dots-grid — are on the Network View only; on the SLD the
     header is the menu button alone. */
  function header(eff) {
    /* Muktai's rule: on the SLD the jurisdiction widget and the search sit in
       the top bar itself, as the Atmos map module has them, and the hamburger
       goes. The Network View keeps live's own header. */
    /* Both views now carry the Atmos map module's header: the jurisdiction
       widget and the search, no hamburger. The search only reaches assets, so
       on the Network View it is there for the jurisdiction alone. */
    return '<header class="absolute top-0 left-0 z-40 flex items-center gap-2 px-3 py-2 min-h-[65px]">' +
      '<div class="relative shrink-0">' + jurisPill() + jurisPopover() + '</div>' +
      ((eff || view) === 'sld' || (eff || view) === 'network'
        ? '<div class="relative">' + findCard() + '</div>' : '') + '</header>';
  }

  /* The SLD's own title, as live draws it: a 384px card pinned to the canvas,
     name over the view's name in gray. */
  var findQ = '', findOpen = false, focusId = null;
  var findAll = null;   // the one group the user asked to see in full

  /* M7: "The user can type the name of any transco substation, such as a 132
     kV or 220 kV one, pick it and land on its drawing ... Search finds only
     Bansur. The first page shows 174 substations, but '220 KV' gives Nothing
     matches that." Search only ever walked the OPEN substation's own subtree,
     so the other 173 in the jurisdiction tree were invisible to it. Every
     substation in the tree is searchable now, by name or by voltage.

     Only Bansur has a modelled network behind it, which is a property of this
     fixture and not of live. The other 173 are listed and say so, rather than
     being hidden or -- worse -- offered and then doing nothing when picked. */
  function allSubstations() {
    var out = [];
    (function walk(nodes, path) {
      nodes.forEach(function (n) {
        var here = path.concat([n.name]);
        (n.items || []).forEach(function (it) {
          out.push({ type: 'substation', juris: true, name: it.name, kv: it.kv,
                     mva: it.mva, live: it.live, path: here.join(' \u203a ') });
        });
        walk(n.children || [], here);
      });
    })(JURIS_ROOTS, []);
    return out;
  }

  /* "220 KV", "220kv" and "220" should all find the same substations, so the
     voltage joins the haystack and both sides lose their spacing. */
  function findHay(n) {
    return ((n.name || '') + ' ' + (n.asset_code || '') + ' ' +
            (n.kv != null ? n.kv + ' kv' : '')).toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function findMatches() {
    var q = findQ.trim().toLowerCase();
    if (!q) return [];
    var qn = q.replace(/[^a-z0-9]/g, '');
    var out = [], seenSub = {};
    function subKey(nm) { return String(nm || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
    if (qn) {
      allSubstations().forEach(function (ss2) {
        if (findHay(ss2).indexOf(qn) >= 0) { out.push(ss2); seenSub[subKey(ss2.name)] = 1; }
      });
    }
    (function walk(n) {
      if (!n) return;
      var hit = String(n.name || '').toLowerCase().indexOf(q) >= 0 ||
        String(n.asset_code || '').toLowerCase().indexOf(q) >= 0;
      /* The walk starts AT the open substation, which allSubstations() has
         already listed off the jurisdiction tree. They are two different
         objects for one station -- the jurisdiction entry is synthesised from
         JURIS_ROOTS and carries a breadcrumb but no id, the tree node carries
         an id -- so no id-based check would have caught it, and the station
         was offered twice under one heading and counted twice in the heading's
         total. The jurisdiction entry is the one kept: it shows the same
         breadcrumb every other substation result shows. A substation reached
         only by the walk, such as this GSS's 33 kV child, is not in that list
         and is still pushed. */
      if (hit && !(n.type === 'substation' && seenSub[subKey(n.name)])) out.push(n);
      (n.children || []).forEach(function (k) { walk(NODES[k]); });
    })(NODES[PROPS.substation_id]);
    return out;
  }

  /* bug B5: "Search goes to Bas Dayal but leaves it closed. No poles or DTs
     show, so it looks as if it has none. Its DTs appear only after clicking
     the small + under the feeder." Revealing the ANCESTORS puts the asset on
     the drawing but leaves the asset itself shut -- and for a feeder, a shut
     box is an empty box. A result the user picked is opened: the node, and
     for a feeder every pole under it, so the DTs hanging off those poles are
     on the drawing too. A DT has nothing to open and is left alone. */
  function openTarget(id) {
    var t = NODES[id];
    if (!t || !(t.children || []).length) return;
    function push(nid) {
      if (PROPS.shown_nodes.indexOf(nid) < 0) PROPS.shown_nodes.push(nid);
    }
    push(id);
    if (t.type !== 'feeder') return;
    (function walk(nid) {
      var n = NODES[nid];
      if (!n) return;
      (n.children || []).forEach(function (k) {
        var c = NODES[k];
        if (c && c.type !== 'dist_substation') { push(k); walk(k); }
      });
    })(id);
  }

  /* expand every ancestor so the asset is actually on the drawing, then ask
     the next render to centre it */
  function revealAncestors(id) {
    var n = NODES[id];
    while (n && n.parent) {
      n = NODES[n.parent];
      if (n && PROPS.shown_nodes.indexOf(n.id) < 0) PROPS.shown_nodes.push(n.id);
    }
    var t = NODES[id];
    if (t) { LAYERS.type[t.type] = true; if (feederOf(t)) LAYERS.feeder[feederOf(t)] = true; }
    openTarget(id);
  }

  function revealNode(id) {
    var chain = [], n = NODES[id];
    while (n && n.parent) { n = NODES[n.parent]; if (n) chain.push(n.id); }
    chain.forEach(function (pid) {
      if (PROPS.shown_nodes.indexOf(pid) < 0) PROPS.shown_nodes.push(pid);
    });
    // a hidden layer would keep it off the canvas
    var t = NODES[id];
    if (t) { LAYERS.type[t.type] = true; if (feederOf(t)) LAYERS.feeder[feederOf(t)] = true; }
    openTarget(id);
    selected = id; focusId = id; findOpen = false; findQ = ''; findAll = null; barTab = null;
  }

  function centreOn(id) {
    var c = document.getElementById('canvas');
    if (!c || !BOUNDS) return;
    var hit = null;
    LAID.forEach(function (it) { if (it.node.id === id) hit = it; });
    if (!hit) return;
    cam.k = Math.max(cam.k, 0.6);
    var vbx = BOUNDS.x0 - 100, vby = BOUNDS.y0 - 50;
    cam.x = c.clientWidth / 2 - (hit.cx - vbx) * cam.k;
    cam.y = c.clientHeight / 2 - ((hit.y + hit.h / 2) - vby) * cam.k;
    applyCam();
  }

  /* feedback 9, Low: "Results are one mixed list, with no groups and no
     'see all'. Live Electra's own search already groups results by type."
     Each type gets its own heading and its best few matches; a group with
     more behind it offers to open in full, one group at a time, so the
     popover never turns back into one long mixed scroll. */
  var FIND_ORDER = ['substation', 'feeder', 'pole', 'dist_substation'];
  var FIND_PLURAL = { substation: 'substations', feeder: 'feeders', pole: 'poles',
                      dist_substation: 'DTs' };
  var FIND_TOP = 5;

  function findRow(n) {
    /* a substation from the jurisdiction tree, not from this drawing */
    if (n.juris) {
      /* M7: "All are listed. Only Bansur opens." Every one opens now, so the
         row is always a button and the right-hand column always says what the
         station is rather than apologising for not having it. */
      return '<button type="button" data-open-ss="' + esc(n.name) + '" ' +
        'class="w-full px-3 py-2 flex items-center gap-3 text-left hover:bg-gray-100">' +
        '<span class="min-w-0 flex-1"><span class="block text-sm text-gray-900 truncate">' + esc(n.name) + '</span>' +
        '<span class="block text-xs text-gray-500 truncate">' + esc(n.path) + '</span></span>' +
        '<span class="shrink-0 text-xs tabular-nums text-gray-500">' + n.kv + ' kV</span>' +
        '</button>';
    }
    return '<button type="button" data-find="' + n.id + '" class="w-full px-3 py-2 flex items-center gap-3 hover:bg-gray-100 text-left">' +
      '<span class="min-w-0 flex-1"><span class="block text-sm text-gray-900 truncate">' + esc(n.name) + '</span>' +
      (feederOf(n) && NODES[feederOf(n)] && n.type !== 'feeder'
        ? '<span class="block text-xs text-gray-500 truncate">on ' + esc(NODES[feederOf(n)].name) + '</span>' : '') +
      '</span>' + (n.asset_code ? '<span class="shrink-0 text-xs text-gray-500 tabular-nums">' + n.asset_code + '</span>' : '') +
      '</button>';
  }

  function groupedResults(m) {
    var by = {};
    m.forEach(function (n) { (by[n.type] = by[n.type] || []).push(n); });
    var types = FIND_ORDER.filter(function (t) { return by[t]; })
      .concat(Object.keys(by).filter(function (t) { return FIND_ORDER.indexOf(t) < 0; }));
    return types.map(function (t) {
      var list = by[t], open = findAll === t;
      var shown = open ? list : list.slice(0, FIND_TOP);
      return '<div class="border-b border-gray-200 last:border-b-0">' +
        '<div class="px-3 pt-2 pb-1 flex items-center justify-between gap-2">' +
        '<span class="text-xs font-semibold uppercase tracking-wide text-gray-500">' +
        esc(KIND[t] || 'Asset') + '</span>' +
        '<span class="text-xs tabular-nums text-gray-400">' + num(list.length) + '</span></div>' +
        shown.map(findRow).join('') +
        (list.length > FIND_TOP
          ? '<button type="button" data-act="find-all:' + (open ? '' : t) + '" ' +
            'class="w-full px-3 py-2 text-left text-xs font-medium text-brand-700 hover:bg-gray-100">' +
            (open ? 'Show fewer ' + FIND_PLURAL[t] : 'See all ' + num(list.length) + ' ' +
              (FIND_PLURAL[t] || 'results')) + '</button>'
          : '') + '</div>';
    }).join('');
  }

  function findCard() {
    var list = '';
    if (findOpen && findQ.trim()) {
      var m = findMatches();
      list = '<div class="absolute left-0 top-12 z-50 w-full max-h-72 overflow-auto bg-white border border-gray-200 rounded shadow-lg">' +
        (m.length ? groupedResults(m)
        : '<div class="px-3 py-3 text-sm text-gray-500">Nothing matches that.</div>') + '</div>';
    }
    if (!findOpen) {
      return '<button type="button" data-act="find-open" title="Search" ' +
        'class="h-11 w-11 bg-white rounded border border-gray-300 shadow-xs grid place-items-center text-gray-600 hover:bg-gray-100 shrink-0">' +
        glyph('search') + '</button>';
    }
    return '<div class="w-80 max-w-[42vw] shrink-0 bg-white rounded border border-gray-300 shadow-xs">' +
      '<div class="relative flex items-center">' +
      '<span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">' + glyph('search') + '</span>' +
      '<input id="find-q" type="search" value="' + esc(findQ) + '" placeholder="Find a substation, feeder, pole or DT" ' +
      'class="h-11 w-full pl-10 pr-10 bg-white rounded text-sm outline-none">' +
      '<button type="button" data-act="find-close" title="Close search" ' +
      'aria-label="Close search" ' +
      'class="absolute right-2 w-7 h-7 grid place-items-center text-gray-500 hover:text-gray-900">\u2715</button></div>' +
      list + '</div>';
  }

  /* The canvas header. Muktai's rule: this corner is the jurisdiction selection
     widget, as Atmos and the other EDGE products have it — the pill with its
     label and value, opening the four-level search-select popover. The SLD's
     own name sits under it rather than beside it, so the widget keeps the
     corner and nothing overlaps the search at narrow widths. */
  /* Live pins a Recenter button to the bottom-right of the canvas. */
  /* Atmos's camera bar, ported token for token from
     src/app/components/pages/MapViewPage.tsx: one card, grouped icon buttons
     with a 1x24 rule between groups. 40px buttons, 18px glyphs, 6px padding,
     8px gaps, and Atmos's own shadow. The radii are Electra's 4, not Atmos's
     10 card / 6 button: 4px is this build's rule throughout
     and active fill. Atmos's rotate / tilt / altitude pairs are left out --
     this canvas is a flat diagram, so they would be dead controls. */
  /* review, design task 14 (Medium): "No zoom in / out buttons and no legend
     for line colours." The legend is the Layers panel; the buttons are these,
     here with the camera rather than in Move Tools, because live keeps Recenter
     here and Move Tools is live's own two rows -- Move and Recenter View. The
     audit described them as living in Move Tools until 30 Dec 2026. */
  var CAM_GROUPS = [
    /* Up before Down: the pair read backwards against the Left/Right group
       beside it, which goes in the conventional order. Live has no camera
       bar, so nothing is matched by either arrangement. */
    [['cam-up', 'cbUp', 'Pan up'], ['cam-down', 'cbDown', 'Pan down']],
    [['cam-left', 'cbLeft', 'Pan left'], ['cam-right', 'cbRight', 'Pan right']],
    [['zi', 'cbIn', 'Zoom in'], ['zo', 'cbOut', 'Zoom out']],
    [['recenter', 'cbReset', 'Reset view']]
  ];

  /* Exactly ONE tool is lit, always: whatever the bar has open wins, then
     Edit Mode, then Move, which is the resting state. */
  function litTool() { return barTab || (EDIT ? 'edit' : 'move'); }

  function cameraBar(floating) {
    var body = CAM_GROUPS.map(function (g, gi) {
      return (gi ? '<div class="shrink-0" style="width:1px;height:24px;background:#EAECF0;margin:0 2px"></div>' : '') +
        g.map(function (b) {
          return '<button type="button" data-act="' + b[0] + '" title="' + b[2] + '" aria-label="' + b[2] + '" ' +
            'class="cam-btn shrink-0 grid place-items-center" ' +
            'style="width:40px;height:40px;border-radius:4px;border:none;background:transparent;' +
            'color:#344054;cursor:pointer;transition:background-color 140ms ease">' + glyph(b[1]) + '</button>';
        }).join('');
    }).join('');
    /* Two separately-centred absolute bars drifted apart and touched, because
       each measured its own width against the canvas. The camera bar is a ROW
       of the tool bar's own flex column on the line view, so the gap is the
       column's and the centring is shared; only the network view, which has no
       tool bar, floats it on its own. */
    var card = '<div class="flex items-center bg-white" ' +
      'style="gap:8px;border-radius:4px;padding:6px;' +
      'box-shadow:0 12px 28px rgba(108,116,137,0.12), 0 0 0 1px rgba(16,24,40,0.04)">' + body + '</div>';
    return floating
      ? '<div class="absolute left-1/2 -translate-x-1/2 z-30" style="bottom:20px">' + card + '</div>'
      : card;
  }

  /* Live pins a Recenter button bottom-right (50x36, rounded-md, a
     lucide-crosshair at size-4). This build does not: the camera bar's Reset
     view and Move Tools' Recenter View already do it, and a third would be
     one too many. The function that drew it was dead for months and is gone;
     'recenter' is still a live data-act, from those two places. */

  /* ===================================================================
     THE CONTROL BAR — the EDGE dock, as Atmos and Indus use it
     (src/app/components/map/UnifiedMapControlBar.tsx): one card with an
     inline expanded panel on top, a status stripe, and a main row of
     labelled icon tools. View holds the camera and zoom controls, so they
     cost one slot rather than four.
     =================================================================== */
  var barTab = null;   // null | 'move' | 'share' | 'analytic'

  /* ===================================================================
     THE TOOL BAR — Electra's own, read off the live SLD on 30 Nov 2026.
     A white card pinned bottom-centre holding five tools at size-14, with a
     1px divider before Edit Mode. Move Tools, Share Line View and Analytic
     Tools open a popover above the bar; Line View is the current view, so it
     is disabled. Live shows no bar at all on the Network View.
     =================================================================== */
  /* --- LAYERS — the map's Layers panel, brought onto the SLD at Muktai's
         request (live has no such tool). Same shape as the merged app's
         layers tab: a titled section, three columns, one row per thing the
         drawing can show. The legend itself is this drawing's, not the
         map's: no scenario changes and no voltage-drop ramp here, because
         this base runs no analysis. --- */
  /* LAYERS state. Every row is a real switch: hiding a feeder or an asset
     type drops it and everything under it out of kidsOf, so it leaves the
     layout as well as the drawing. */
  /* M6: "No separate colour for every 33 kV feeder. Keep lines grey."
     The build had a Colour by feeder mode in Layers > Styling, giving each
     feeder its own ink off FEEDER_INK. Removing the ROW was not enough --
     the Styling card's master switch still set the flag, which is exactly
     what "the Styling switch brings the colours back" reported. A flag that
     nothing is supposed to turn on is a trap for whoever touches the group
     toggles next, so the flag, FEEDER_INK and feederInk are gone outright
     and the lines read the one grey token.

     Telling feeders apart is done by naming them on their trunk and on pole
     hover, and by letting the feeders in play stand out while the rest
     recede -- see feedersInPlay. */
  var LAYERS = { feeder: {}, type: {}, badge: true, expand: true, fnames: false, spans: false };

  /* review, design task (High): "All lines on the map are the same magenta
     with no feeder names ... the user cannot tell which feeder a pole belongs
     to." The review suggested colouring each feeder differently. M6 overruled
     that half -- live draws one grey and should stay that way -- so what
     answers the review is the feeder NAME on the trunk and on pole hover,
     plus the in-play highlight. The palette is not here any more. */
  function feederOf(n) {
    if (!n) return null;
    if (n.type === 'feeder') return n.id;
    return n.feeder || null;
  }
  var layerQ = '';

  /* PRESETS. Atmos's chips name real views of its own (Full RASP, Friend View
     and so on); Electra has none, so rather than borrow that vocabulary these
     are named for what they do to the switches below. Each is a state, not a
     feature: nothing here can be set that a person could not set by hand. */
  /* Atmos's preset rows carry a description under the name, so each one says
     what it turns on rather than leaving the name to carry it alone. */
  var PRESETS = [
    ['Full Network', { feeders: true, pole: true, dt: true, badge: true, expand: true, bf: false, fn: false },
     'Every layer enabled'],
    ['Feeders Only', { feeders: true, pole: false, dt: false, badge: true, expand: true, bf: true, fn: false },
     'Conductors in feeder colour, no assets'],
    ['Bare Drawing', { feeders: true, pole: true, dt: true, badge: false, expand: false, bf: false, fn: false },
     'Structure alone, no labels or badges']
  ];
  function applyPreset(p) {
    LAYERS.feeder = {};
    LAYERS.type = { pole: p.pole, dist_substation: p.dt };
    LAYERS.badge = p.badge; LAYERS.expand = p.expand;
    LAYERS.fnames = !!p.fn;
  }
  function presetOn(p) {
    var allF = kidsAll(NODES[PROPS.substation_id])
      .filter(function (n) { return n.type === 'feeder'; })
      .every(function (n) { return fOn(n.id); });
    return allF && tOn('pole') === p.pole && tOn('dist_substation') === p.dt &&
      LAYERS.badge === p.badge && LAYERS.expand === p.expand &&
      LAYERS.fnames === !!p.fn;
  }
  function fOn(id) { return LAYERS.feeder[id] !== false; }
  function allFeeders() {
    return Object.keys(NODES).filter(function (k) { return NODES[k].type === 'feeder'; });
  }
  function tOn(t) { return LAYERS.type[t] !== false; }

  /* ===================================================================
     ANALYSIS — ported from the merged app (design/electra-merged/app.js),
     unchanged in substance: published ACSR impedances and a forward sweep,
     so the numbers come out of the network rather than a constant. The
     review's thresholds are 5% and 10%.
     Everything it reads — conductor, span_length, load_pct — is a modelled
     attribute of the fixture. Nothing is derived from the placeholder
     coordinates, which is why span LENGTH is available but a distance in
     metres between two arbitrary poles still is not.
     =================================================================== */
  var COND_Z = {
    Dog:      { r: 0.2745, x: 0.315, amps: 300 },
    Raccoon:  { r: 0.3656, x: 0.329, amps: 240 },
    Rabbit:   { r: 0.5449, x: 0.335, amps: 190 },
    Weasel:   { r: 0.9116, x: 0.350, amps: 150 },
    Squirrel: { r: 1.3740, x: 0.360, amps: 115 }
  };
  var PF = 0.85, SINPHI = Math.sqrt(1 - 0.85 * 0.85);
  /* The product used to speak two threshold vocabularies: the canvas legend
     banded at 5 and 10 %, while the report counted DTs over 6 % and over 8 %
     -- live's own rows. The same DT could read green on the drawing and count
     as a breach in the report. These are now live's two figures, and every
     band, badge, legend and headroom figure derives from them, so one
     vocabulary runs through the whole module. */
  /* These two set the bands, the badge colours, the legend and the pole
     panel's headroom field, all of which read them. Live's report does not:
     its rows are headed "Count of DTs with VR > 8%" and "> 6%" verbatim, so
     those strings stay literal. Change a number here and that wording has to
     change with it, or the report will count by one threshold and name
     another. */
  var VR_WARN = 6, VR_BAD = 8;

  /* The merged app only ever analysed 11 kV feeders because that was the only
     level it modelled below. Here a 33 kV feeder can carry DTs directly, so
     the set is "every feeder with a DT under it" and the drop is taken
     against that feeder's own voltage rather than a hard-coded 11 kV. */
  function hasDTs(id) {
    var found = false;
    (function walk(x) {
      if (found) return;
      (NODES[x].children || []).forEach(function (c) {
        if (found || !NODES[c]) return;
        if (NODES[c].type === 'dist_substation') { found = true; return; }
        walk(c);
      });
    })(id);
    return found;
  }
  function feeders11() {
    return Object.keys(NODES).filter(function (k) {
      return NODES[k].type === 'feeder' && hasDTs(k);
    });
  }

  function computeFeeder(fid, factor) {
    var f = NODES[fid];
    if (!f) return null;
    var load = {};
    (function acc(id) {
      var n = NODES[id], sum = 0;
      if (n.type === 'dist_substation') sum += (Number(n.power_rating) || 0) * (effLoadPct(n) / 100) * (factor || 1);
      liveKids(n).forEach(function (c) { sum += acc(c); });
      load[id] = sum;
      return sum;
    })(fid);

    var base = Number(f.voltage) || 11000;
    /* `carried` and `perSpan` are kept rather than discarded. Both were
       already derived inside the sweep below -- the kVA rollup to size the
       current, and the current itself against the conductor's rating -- and
       both were thrown away when the function returned, which is why no
       surface in the module could show a loading figure. Nothing about the
       physics changes here; only what survives the call. */
    var res = { id: fid, name: f.name, dts: 0, connected: 0, peakDrop: 0,
                over6: 0, over8: 0, worstAmps: 0, overloadedSpans: 0,
                perDT: {}, perNode: {}, carried: {}, perSpan: {} };
    (function fwd(id, dropV) {
      var n = NODES[id];
      // every node, not just DTs: a pole's drop is what headroom is measured from
      res.perNode[id] = dropV / base * 100;
      res.carried[id] = load[id] || 0;            // VA flowing through this node
      if (n.type === 'dist_substation') {
        var vr = dropV / base * 100;
        res.dts++;
        res.connected += Number(n.power_rating) || 0;
        res.perDT[id] = { vr: vr, feeder: fid, kva: Number(n.power_rating) || 0 };
        if (vr > res.peakDrop) res.peakDrop = vr;
        if (vr > VR_WARN) res.over6++;
        if (vr > VR_BAD) res.over8++;
      }
      // B1: the sweep stops at a cut; past it there is no current to model
      liveKids(n).forEach(function (c) {
        var k = NODES[c];
        var z = COND_Z[k.conductor] || COND_Z.Rabbit;
        var km = (k.span_length || 50) / 1000;
        var amps = (load[c] || 0) / (Math.sqrt(3) * base);
        if (amps > res.worstAmps) res.worstAmps = amps;
        if (amps > z.amps) res.overloadedSpans++;
        /* the section's own volt drop, keyed by the node the span feeds --
           a span is identified by its far end, the way SPANLBL labels it */
        var vdrop = Math.sqrt(3) * amps * (z.r * PF + z.x * SINPHI) * km;
        res.perSpan[c] = { amps: amps, rating: z.amps, conductor: k.conductor,
                           m: Number(k.span_length) || 50,
                           pct: z.amps ? amps / z.amps * 100 : 0, drop: vdrop };
        fwd(c, dropV + vdrop);
      });
    })(fid, 0);
    return res;
  }

  function computeAll(factorFor) {
    var out = { byFeeder: {}, byDT: {}, byNode: {}, byCarried: {}, bySpan: {}, noData: [] };
    feeders11().forEach(function (fid) {
      var fac = factorFor ? factorFor(fid) : 1;
      if (fac == null) { out.noData.push(fid); return; }
      var r = computeFeeder(fid, fac);
      if (!r) return;
      out.byFeeder[fid] = r;
      Object.keys(r.perDT).forEach(function (d) { out.byDT[d] = r.perDT[d]; });
      Object.keys(r.perNode).forEach(function (d) { out.byNode[d] = r.perNode[d]; });
      Object.keys(r.carried).forEach(function (d) { out.byCarried[d] = r.carried[d]; });
      Object.keys(r.perSpan).forEach(function (d) { out.bySpan[d] = r.perSpan[d]; });
    });
    return out;
  }

  /* --- meter data, so Load Flow can say what it has before it runs.
         review, Medium: "The date chip gives no hint whether meter data
         exists for that time." --- */
  var SLOTS = ['00:00', '06:00', '12:00', '18:00'];
  function dayKey(d) { return d.toISOString().slice(0, 10); }
  function meterDays() {
    var out = [], now = new Date();
    for (var i = 13; i >= 0; i--) out.push(dayKey(new Date(now.getTime() - i * 86400000)));
    return out;
  }
  function hash32(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function slotCoverage(fid, day, slot) {
    var h = hash32(fid + '|' + day + '|' + slot);
    if ((h % 1000) / 1000 < 0.18) return 0;
    return Math.round(55 + (h % 46));
  }
  function coverageFor(fids, day, slot) {
    var have = 0, pcts = [];
    fids.forEach(function (f) {
      var p = slotCoverage(f, day, slot);
      if (p > 0) { have++; pcts.push(p); }
    });
    return { feeders: fids.length, withData: have,
      avgPct: pcts.length ? Math.round(pcts.reduce(function (a, b) { return a + b; }, 0) / pcts.length) : 0 };
  }
  function lfFactor(fid, day, slot) {
    if (slotCoverage(fid, day, slot) === 0) return null;
    return 0.35 + (hash32('demand|' + fid + '|' + day + '|' + slot) % 80) / 100;
  }

  var RUN = null;              // the last completed run
  var metricMode = 'off';      // off | vr | lf — what the canvas paints
  /* C15: the three controls live's toolbar shows once an analysis is run.
     Variable Selection picks WHICH figure the drawing paints; Compare Metrics
     paints the change against the unedited grid instead of the absolute
     figure; Report opens the Simulations Report. */
  var metricVar = 'drop';      // drop | current | none
  var compareOn = false;
  var lfDay = null, lfSlot = SLOTS[2];

  function heatOf(v) { return v == null ? null : v > VR_BAD ? '#F04438' : v > VR_WARN ? '#F79009' : '#17B26A'; }

  /* heatOf is the BAND, and the badges painted their text in it over a 12%
     wash of itself. Measured, that reads at 2.45 : 1 for green, 2.12 for
     amber and 3.20 for red, against the 4.5 small text needs -- amber worst,
     which is the band a reader most needs to catch. inkOf is the same three
     bands at their 700, which takes them to 5.06, 4.91 and 5.60. The wash
     still comes from heatOf, so the badges keep their colour language and
     only the figure inside them darkens. */
  function inkOf(v) { return v == null ? null : v > VR_BAD ? '#B42318' : v > VR_WARN ? '#B54708' : '#067647'; }

  /* Every voltage-drop figure went through toFixed(2), which on a 33 kV
     feeder is not enough to say anything: 8-15 DTs totalling a few hundred
     kVA drop between 0.003 % and 0.014 %, so every badge on the drawing read
     "0.00%" and a reader could not tell a negligible drop from one the run
     never computed (that shows no badge at all).
     Two decimals down to 0.1 %, then TWO SIGNIFICANT FIGURES below it, with
     trailing zeros trimmed -- 1.91 %, 0.05 %, 0.012 %, 0.0032 %, 0.00047 %.
     Significant figures rather than more decimals everywhere, so a badge
     never grows wider than it has to: the small values are the only ones
     that need the extra digits, and two of them is enough to rank one
     feeder against another. An exact zero prints "0", not "0.00". */
  function pctText(v, space) {
    if (v == null) return null;
    var gap = space ? ' %' : '%';
    /* B3. "The change in voltage drop reads -0 %." Every negative value fell
       into the zero branch, so a real improvement from 0.0099% to 0.0066%
       printed as "-0 %". Only an exact zero is zero; a negative figure gets
       the same significant digits as the positive one, with its sign. */
    if (v === 0) return '0' + gap;
    var sign = v < 0 ? '-' : '';
    var m = Math.abs(v);
    var out;
    if (m < 0.1) {
      var dp = Math.min(8, Math.max(2, 1 - Math.floor(Math.log(m) / Math.LN10)));
      out = m.toFixed(dp).replace(/0+$/, '').replace(/\.$/, '');
    } else {
      out = m.toFixed(2);
    }
    return sign + out + gap;
  }

  /* A figure on screen never said which run produced it: `at`, `day` and
     `slot` were recorded on every run and printed nowhere. These two say so.
     runShort is for a heading, runSkipped for what the run left out. */
  function clock(d) {
    return d ? String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : '';
  }
  function runShort() {
    if (!RUN) return 'no run';
    return (RUN.kind === 'vr' ? 'Voltage Regulation' : 'Load Flow') +
      (RUN.kind === 'lf' && RUN.day ? ' \u00b7 ' + RUN.day + ', ' + RUN.slot : '') +
      ' \u00b7 ' + clock(RUN.at);
  }
  /* `noData` lists the feeders a Load Flow skipped for want of meter data. It
     was collected on every run and dropped, so a feeder missing from the
     results looked exactly like a feeder with nothing wrong. */
  function runSkipped() {
    if (!RUN || !RUN.out.noData || !RUN.out.noData.length) return '';
    var k = RUN.out.noData.length;
    return k + (k === 1 ? ' feeder was' : ' feeders were') + ' skipped for want of meter data';
  }

  /* `seq` is how many changes the scenario had when the run was made. The
     report reads its "Simulated grid" column straight off the stored run, so
     a change made afterwards leaves every voltage figure describing a grid
     that no longer exists -- and nothing said so. Comparing seq against
     CHANGES.length is enough to tell the reader the run is behind. */
  function runVR() {
    RUN = { kind: 'vr', at: new Date(), seq: CHANGES.length, out: computeAll(null) };
    metricMode = 'vr';
  }
  function runLF() {
    var day = lfDay || meterDays()[13];
    var out = computeAll(function (fid) { return lfFactor(fid, day, lfSlot); });
    RUN = { kind: 'lf', at: new Date(), day: day, slot: lfSlot, seq: CHANGES.length, out: out };
    metricMode = 'lf';
  }
  function runStale() { return !!(RUN && RUN.seq != null && RUN.seq !== CHANGES.length); }

  /* C15, Variable Selection: the node badges carry the voltage drop and the
     span labels carry the current, so "which variable" decides which of the
     two the drawing paints. Asked in one place rather than tested three
     different ways in three renderers. */
  function paintsDrop() { return metricMode !== 'off' && metricVar === 'drop' && !!RUN; }
  function paintsCurrent() { return metricMode !== 'off' && metricVar === 'current' && !!RUN; }

  /* C15, Compare Metrics: the figures of the UNEDITED grid, so a badge can
     show the change rather than the absolute drop. One computeAll, cached on
     the run itself and thrown away when the scenario moves on -- the report
     computes the same thing and this is the costlier half of its work. */
  function compareBase() {
    if (!RUN) return null;
    if (RUN.baseSeq !== CHANGES.length) {
      /* the WHOLE baseline output, not only byDT: the pole capsules carry the
         same figure as the cards, and a compare view that changed half of
         them would read as a bug in the other half */
      RUN.base = withBaseline(function () {
        return RUN.kind === 'lf'
          ? computeAll(function (f) { return lfFactor(f, RUN.day, RUN.slot); })
          : computeAll(null);
      });
      RUN.baseSeq = CHANGES.length;
    }
    return RUN.base;
  }

  /* What a DT badge should say: the drop, or the change against the plain
     grid. byDT holds an object with .vr -- byNode holds a bare number -- so
     the delta is returned in the SAME shape the card already renders. */
  function badgeFig(id) {
    if (!paintsDrop() || !RUN.out.byDT) return null;
    var now = RUN.out.byDT[id];
    if (!now || now.vr == null) return null;
    if (!compareOn) return { v: now, delta: false };
    var base = compareBase();
    var was = base && base.byDT && base.byDT[id] ? base.byDT[id].vr : null;
    if (was == null) return { v: now, delta: false };
    return { v: { vr: now.vr - was }, delta: true };
  }

  /* ===================================================================
     EDIT MODE — the review's 13 scenario findings land here. A change is
     recorded, drawn back on the canvas in its own style, listed in a panel
     and undoable. Two kinds, which is what the review's screens show:
       relink   a DT moves from one pole to another
       cut      the link from a pole to the next is cut; everything past it
                loses supply
     Review, design tasks: one style per change type with a legend (High),
     a dashed ghost for the old connection (High), the cut marked and
     labelled with the DTs it strands (High x2), the new line highlighted
     (High), re-linked assets marked "moved from ..." (High), a Changes
     panel listing every action with undo (Medium), and the unlink preview
     saying what will be cut off (Medium).
     =================================================================== */
  var EDIT = false;          // the Edit Mode tool
  /* live names a new scenario "Untitled Simulation"; it is live's own
     wording, not a name invented here */
  var SCENARIO_NAME = 'Untitled Simulation';
  /* M9, "Name the simulation": live's Edit Mode asks for a name AND a
     description. This build had the name only, and only offered to change it
     once a first change existed -- so the one moment live asks, nothing was
     asked. SCENARIO_ASKED records that the question has been put, so turning
     Edit Mode off and on again does not keep asking. */
  var SCENARIO_DESC = '';
  var SCENARIO_ASKED = false;
  var NAMEMODAL = false;     // live asks in a modal, confirmed 30 Dec
  var SPANSEL = null;        // C22: the line the user has selected
  var pickFor = null;        // a DT waiting for its new pole

  /* --- what the geography is for ---------------------------------------
     review: picking a new connection point gave no candidates, no distance,
     and no warning when the new line crossed another feeder. With coordinates
     laid out from the span lengths, all three are answerable. --- */

  // every drawn span, in local metres, so crossings can be tested
  var SPANS = null;
  function localXY(n) {
    return [(lonOf(n) - ORIGIN.lon) / mPerLon(ORIGIN.lat), (latOf(n) - ORIGIN.lat) / M_LAT];
  }
  function spanList() {
    if (SPANS) return SPANS;
    SPANS = [];
    Object.keys(NODES).forEach(function (k) {
      var n = NODES[k];
      if (!n || n.type !== 'pole') return;
      var nx = nextPole(n);
      if (!nx) return;
      SPANS.push({ a: localXY(n), b: localXY(nx), feeder: feederOf(n), from: n.id, to: nx.id });
    });
    return SPANS;
  }

  function segHit(p, p2, q, q2) {
    function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var d1 = cross(q, q2, p), d2 = cross(q, q2, p2), d3 = cross(p, p2, q), d4 = cross(p, p2, q2);
    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
  }

  /* the proposed line is pole -> DT; a crossing of a span on ANOTHER feeder is
     what the planner needs warning about. Spans that share an end with the
     proposed line cannot "cross" it in any meaningful sense. */
  function crossingFor(dt, pole) {
    if (!dt || !pole) return null;
    var a = localXY(pole), b = localXY(dt), fid = feederOf(pole);
    var hit = null;
    spanList().some(function (sp) {
      if (sp.feeder === fid) return false;
      if (sp.from === pole.id || sp.to === pole.id) return false;
      if (segHit(a, b, sp.a, sp.b)) { hit = sp; return true; }
      return false;
    });
    return hit ? { feeder: NODES[hit.feeder], from: NODES[hit.from], to: NODES[hit.to] } : null;
  }

  function nearestPoles(dtId, k) {
    var dt = NODES[dtId];
    if (!dt) return [];
    var out = [];
    Object.keys(NODES).forEach(function (key) {
      var n = NODES[key];
      if (!n || n.type !== 'pole' || n.id === dt.parent) return;
      var m = metresBetween(dt, n);
      if (m == null) return;
      out.push({ pole: n, m: m });
    });
    out.sort(function (x, y) { return x.m - y.m; });
    out = out.slice(0, k || 6);
    out.forEach(function (c) { c.crossing = crossingFor(dt, c.pole); });
    return out;
  }

  var LONG_SPAN = 100;       // review: "warn above a set length (e.g. > 100 m)"

  function headroomAt(poleId) {
    if (!RUN || !RUN.out.byNode || RUN.out.byNode[poleId] == null) return null;
    return VR_BAD - RUN.out.byNode[poleId];
  }

  /* review, Medium: "No suggestion of nearby poles or their distance; the user
     has to hunt on the map." -> the 5 nearest, with distance, feeder and the
     headroom left to the VR_BAD limit. review, High: "a pole several spans away
     was accepted ... no length shown and no warning" -> each candidate carries
     its own warnings, and the far ones are marked before they are picked.
     review, Low: "The From / To card covers the top-left of the map." -> it is
     the panel, docked beside the drawing, never over it. */
  /* The candidate list, to the "Link Asset" card Muktai shared: plain white
     cards on a soft shadow, a radio on the left, the name in bold with its
     code and voltage muted beside it, and the parent on a second muted line.
     The distance and the guide warning the review asked for ride on the same
     rows rather than adding furniture. */
  /* M9: "Link: live picks From and To on a map. The prototype uses a new
     list of poles." I cannot match live's picker, because no capture of it
     is recorded -- so this does not claim to BE live's. What it does is
     answer the question the list could not: where these poles actually are.
     The five candidates the list offers are drawn in place, on the same
     projection the before-and-after map uses, and clicking one on the map
     runs the same pick-pole action the list row runs. The list stays, because
     it carries the headroom, the crossing warning and the span guide, which
     a map cannot say in words.

     Adopting live's own From/To picker is still open, and still needs
     somebody to read live. */
  function pickMap(dt, cands) {
    var here = NODES[dt.parent];
    var marks = [{ p: localXY(dt), kind: 'dt' }];
    if (here) marks.push({ p: localXY(here), kind: 'here', node: here });
    cands.forEach(function (c, i) { marks.push({ p: localXY(c.pole), kind: 'cand', c: c, i: i }); });

    var W = 440, H = 260, PAD = 56;
    var xs = marks.map(function (m) { return m.p[0]; }), ys = marks.map(function (m) { return m.p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var spanM = Math.max(x1 - x0, y1 - y0, 40) * 1.25;
    var cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
    var k = (Math.min(W, H) - PAD * 2) / spanM;
    function px(p) { return [W / 2 + (p[0] - cxm) * k, H / 2 - (p[1] - cym) * k]; }

    var near = spanList().filter(function (sp) {
      return [sp.a, sp.b].some(function (q) {
        return Math.abs(q[0] - cxm) < spanM && Math.abs(q[1] - cym) < spanM;
      });
    }).slice(0, 240);
    var runs = near.map(function (sp) {
      var a = px(sp.a), b = px(sp.b);
      return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) +
        '" y2="' + b[1].toFixed(1) + '" stroke="' + MAPINK.feeder +
        '" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>';
    }).join('');

    var pdt = px(localXY(dt));
    /* a dashed reach to each candidate, so the distances are visible as
       distances rather than only as numbers in a list */
    var reaches = cands.map(function (c) {
      var q = px(localXY(c.pole));
      return '<line x1="' + pdt[0].toFixed(1) + '" y1="' + pdt[1].toFixed(1) + '" x2="' + q[0].toFixed(1) +
        '" y2="' + q[1].toFixed(1) + '" stroke="' + (c.m > LONG_SPAN ? '#F79009' : MAPINK.work) +
        '" stroke-width="2" stroke-dasharray="7 6" stroke-linecap="round" opacity=".75"/>';
    }).join('');

    var hereMark = here
      ? (function () {
          var q = px(localXY(here));
          return '<g><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) +
            '" r="8" fill="#fff" stroke="' + MAPINK.was + '" stroke-width="2.5"/>' +
            '<text x="' + q[0].toFixed(1) + '" y="' + (q[1] - 14).toFixed(1) +
            '" text-anchor="middle" font-size="12" font-weight="700" fill="' + MAPINK.was +
            '" paint-order="stroke" stroke="#fff" stroke-width="3">NOW</text></g>';
        })()
      : '';

    /* Each candidate is the button, numbered to match its row in the list.
       Drawn in three passes rather than one group per pin, because pins sit
       where the poles are: with one group each, a later pin's disc landed on
       an earlier pin's distance, and on this fixture one did. Discs first,
       then every distance, then every number. So a distance is never hidden
       under a disc, and the number -- the one thing that ties a pin to its
       row -- is never hidden under anything. The later passes do not take the
       click; it falls through to the disc, which is what you aim at. */
    var pinSeat = cands.map(function (c) {
      var q = px(localXY(c.pole));
      return '<g class="cursor-pointer" data-act="pick-pole:' + c.pole.id + '">' +
        '<title>' + esc(c.pole.name) + ' \u00b7 ' + esc(metres(c.m)) + '</title>' +
        '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="13" fill="#fff" stroke="' +
        (c.m > LONG_SPAN ? '#F79009' : MAPINK.work) + '" stroke-width="2.5"/></g>';
    }).join('');
    var pinDist = cands.map(function (c) {
      var q = px(localXY(c.pole));
      return '<text x="' + q[0].toFixed(1) + '" y="' + (q[1] + 26).toFixed(1) +
        '" text-anchor="middle" font-size="12" font-weight="600" fill="#667085" ' +
        'pointer-events="none" paint-order="stroke" stroke="#fff" stroke-width="3">' +
        esc(metres(c.m)) + '</text>';
    }).join('');
    var pinNum = cands.map(function (c, i) {
      var q = px(localXY(c.pole));
      return '<text x="' + q[0].toFixed(1) + '" y="' + (q[1] + 4).toFixed(1) +
        '" text-anchor="middle" font-size="12" font-weight="700" pointer-events="none" fill="' +
        (c.m > LONG_SPAN ? '#B54708' : MAPINK.work) + '">' + (i + 1) + '</text>';
    }).join('');
    var pins = pinSeat + pinDist + pinNum;

    var dtPin = '<g transform="translate(' + pdt[0].toFixed(1) + ',' + pdt[1].toFixed(1) + ')">' +
      '<circle r="7" fill="#fff" stroke="' + MAPINK.ink + '" stroke-width="2.5"/>' +
      '<g transform="translate(0,-10)">' +
      '<path d="M0,-20 C5.5,-20 10,-15.5 10,-10 C10,-3.8 0,5 0,5 C0,5 -10,-3.8 -10,-10 C-10,-15.5 -5.5,-20 0,-20 Z" fill="' +
      MAPINK.ink + '"/><rect x="-4.5" y="-12.5" width="9" height="5.5" rx="1" fill="#fff"/></g></g>';

    return '<div class="rounded bg-white overflow-hidden mb-3 ' +
      'shadow-[0_2px_8px_0_rgba(112,121,143,0.12)]">' +
      '<div class="px-4 pt-3 pb-2 text-gray-400 font-bold uppercase" ' +
      'style="font-size:12px;letter-spacing:.04em">Where these poles are</div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" class="block w-full" style="height:' + H + 'px">' +
      '<defs><pattern id="pkDots" width="22" height="22" patternUnits="userSpaceOnUse">' +
      '<circle cx="1" cy="1" r="1" fill="#EAECF0"/></pattern></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="#fff"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#pkDots)"/>' +
      runs + reaches + hereMark + pins + dtPin + '</svg>' +
      '<div class="px-4 pb-3 text-xs text-gray-500">Numbered to match the list below. ' +
      'Click a number to pick that pole.</div></div>';
  }

  function pickCard() {
    var dt = NODES[pickFor];
    if (!dt) return '';
    var from = NODES[dt.parent];
    var cands = nearestPoles(pickFor, 5);

    /* the radio became the map's number, so a row and a pin are the same
       candidate at a glance; it still reads as the thing you choose */
    function radio(i, far) {
      return '<span class="shrink-0 mt-0.5 w-5 h-5 rounded-full border-2 grid place-items-center ' +
        'text-xs font-bold" style="border-color:' + (far ? '#F79009' : MAPINK.work) +
        ';color:' + (far ? '#B54708' : MAPINK.work) + '">' + (i + 1) + '</span>';
    }

    var rows = cands.map(function (c, ci) {
      var hr = headroomAt(c.pole.id);
      var far = c.m > LONG_SPAN;
      var warn = [];
      if (far) warn.push('Span ' + metres(c.m) + ', over the ' + LONG_SPAN + ' m guide');
      if (c.crossing) warn.push('Crosses ' + ((c.crossing.feeder || {}).name || 'another feeder'));
      var fdr = (NODES[feederOf(c.pole)] || {}).name || '—';
      var volts = c.pole.incoming_voltage ? ' (' + kv(c.pole.incoming_voltage).replace(' ', '') + ')' : '';
      var head = hr == null ? 'Headroom needs a voltage regulation run'
               : hr < 0 ? Math.abs(hr).toFixed(1) + '% past the limit already'
                        : hr.toFixed(1) + '% headroom';
      return '<button type="button" data-act="pick-pole:' + c.pole.id + '" ' +
        'class="w-full text-left bg-white rounded border border-gray-100 shadow-sm px-4 py-4 ' +
        /* transition-all was the one place in the module that animated every
           property instead of the ones that change. This is a [data-act]
           button, so the global rule already gives it 140ms on border-color
           and box-shadow -- exactly what its hover moves. */
        'hover:border-indigo-300 hover:shadow">' +
        '<div class="flex items-start gap-3">' + radio(ci, far) +
        '<div class="min-w-0 flex-1">' +
        '<div class="flex flex-wrap items-baseline gap-x-2">' +
        '<span class="text-sm font-semibold text-gray-900">' + esc(c.pole.name) + '</span>' +
        '<span class="text-sm text-gray-500">' +
        esc(c.pole.asset_code || c.pole.internal_id || '—') + esc(volts) + '</span>' +
        '<span class="ml-auto text-sm font-medium tabular-nums ' +
        (far ? 'text-warn-700' : 'text-gray-700') + '" ' + (far ? 'style="color:#B54708"' : '') + '>' +
        metres(c.m) + '</span></div>' +
        '<div class="text-sm text-gray-500 mt-1">' + esc(fdr) + '</div>' +
        '<div class="text-xs mt-1 ' + (hr != null && hr < 0 ? '' : 'text-gray-500') + '" ' +
        (hr != null && hr < 0 ? 'style="color:#B54708"' : '') + '>' + esc(head) + '</div>' +
        warn.map(function (w) {
          return '<div class="text-xs mt-0.5 font-medium" style="color:#B54708">' + esc(w) + '</div>';
        }).join('') +
        '</div></div></button>';
    }).join('');

    return '<div class="rounded border border-gray-200 bg-white overflow-hidden">' +
      '<div class="px-4 pt-4 pb-3 border-b border-gray-100">' +
      '<div class="text-base font-semibold text-gray-900">Link Asset</div>' +
      '<div class="text-sm text-gray-500 mt-0.5">Select a pole to link ' + esc(dt.name) + ' to</div></div>' +
      '<div class="px-4 py-4 bg-white flex flex-col gap-3">' + pickMap(dt, cands) + rows +
      '<div class="text-xs text-gray-500 pt-1">Or pick any pole on the drawing.</div>' +
      '<button type="button" data-act="edit-move-cancel" class="h-9 w-full rounded border ' +
      'border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100">Cancel</button>' +
      '</div></div>';
  }

  /* The before-and-after plot, drawn in the mapping language Muktai gave as
     the reference: a paper-cream ground, existing feeders as thick magenta
     runs with their name set ALONG the line, poles as small white circles
     ringed in their feeder's colour, the change in blue -- solid where it is
     built, dashed where it is proposed -- and assets on teardrop pins. Node
     names sit under the node in plain ink, not on chips. The map runs edge to
     edge in its card. */
  /* The map board's own inks. The paper was a cream #FAF6F0, which put a
     coloured panel inside a white card -- the one grey box in a module that
     is otherwise white on white with shadows. It is white now, with a faint
     dot ground so it still reads as a map rather than as empty card. */
  /* M5: "Old and new lines are the same blue, and here the old one is hidden
     behind the markers." They are two different things and now read as two:
     `was` is the connection the DT has left, `work` the one it has now. */
  var MAPINK = { paper: '#fff', feeder: '#B3246B', work: '#2B57E8', was: '#98A2B3',
                 ink: '#1D2939', mute: '#667085' };

  function miniMap(c) {
    var dt = NODES[c.dt], from = NODES[c.from], to = NODES[c.to];
    if (!dt || !from || !to) return '';
    var W = 440, H = 300, PAD = 64;
    var pts = [localXY(from), localXY(to), localXY(dt)];
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var spanM = Math.max(x1 - x0, y1 - y0, 40) * 1.3;
    var cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
    var k = (Math.min(W, H) - PAD * 2) / spanM;
    function px(p) { return [W / 2 + (p[0] - cxm) * k, H / 2 - (p[1] - cym) * k]; }

    var near = spanList().filter(function (sp) {
      return [sp.a, sp.b].some(function (q) {
        return Math.abs(q[0] - cxm) < spanM && Math.abs(q[1] - cym) < spanM;
      });
    }).slice(0, 240);

    /* the feeder runs, and a white circle at every pole on them */
    var runs = near.map(function (sp) {
      var a = px(sp.a), b = px(sp.b);
      return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) +
        '" y2="' + b[1].toFixed(1) + '" stroke="' + MAPINK.feeder + '" stroke-width="3" stroke-linecap="round" opacity=".85"/>';
    }).join('');
    var seen = {};
    var nodes = near.reduce(function (acc, sp) {
      [sp.a, sp.b].forEach(function (q) {
        var p = px(q), key = p[0].toFixed(0) + ':' + p[1].toFixed(0);
        if (seen[key] || p[0] < 6 || p[0] > W - 6 || p[1] < 6 || p[1] > H - 6) return;
        seen[key] = 1;
        acc.push('<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) +
          '" r="5" fill="#fff" stroke="' + MAPINK.feeder + '" stroke-width="2.5"/>');
      });
      return acc;
    }, []).join('');

    /* M5: "Both feeders are the same pink, and only Ramnagar is named." The
       label was set along the single longest run on the map, whichever feeder
       that happened to belong to -- so on a move BETWEEN feeders the one the
       DT left went unnamed, which is the half of the picture the reader most
       needs. Every feeder drawn gets its name, each along its own longest
       visible run. */
    var bestBy = {};
    near.forEach(function (sp) {
      var a = px(sp.a), b = px(sp.b);
      var d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var k = sp.feeder || '?';
      if (!bestBy[k] || d > bestBy[k].d) bestBy[k] = { d: d, a: a, b: b };
    });
    var label = Object.keys(bestBy).map(function (k) {
      var bst = bestBy[k], fn = (NODES[k] || {}).name || '';
      if (!fn || bst.d <= 60) return '';
      var ang = Math.atan2(bst.b[1] - bst.a[1], bst.b[0] - bst.a[0]) * 180 / Math.PI;
      if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
      var mx = (bst.a[0] + bst.b[0]) / 2, my = (bst.a[1] + bst.b[1]) / 2;
      return '<g transform="translate(' + mx.toFixed(1) + ',' + my.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')">' +
        '<text y="-8" text-anchor="middle" font-size="12" font-weight="600" letter-spacing=".04em" fill="' +
        MAPINK.feeder + '" paint-order="stroke" stroke="#fff" stroke-width="3">' + esc(fn) + '</text></g>';
    }).join('');

    var pf = px(pts[0]), pt = px(pts[1]), pd = px(pts[2]);
    /* the two feeders by name, for the Before and After chips */
    var fromF = (NODES[feederOf(from)] || {}).name || '';
    var toF = (NODES[feederOf(to)] || {}).name || '';
    if (fromF && fromF === toF) { fromF = ''; toF = ''; }   // same feeder: the names add nothing

    /* a small white pill a third of the way along a line, naming it */
    function wordChip(a, b, word, ink) {
      var x = a[0] + (b[0] - a[0]) * 0.34, y = a[1] + (b[1] - a[1]) * 0.34;
      var w = word.length * 5.9 + 14;
      /* clamped so a long feeder name cannot push the chip off the paper */
      x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x));
      y = Math.max(13, Math.min(H - 13, y));
      return '<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')">' +
        '<rect x="' + (-w / 2).toFixed(1) + '" y="-9" width="' + w.toFixed(1) +
        '" height="18" rx="4" fill="#fff" stroke="' + ink + '" stroke-width="1.5"/>' +
        '<text y="4" text-anchor="middle" font-size="12" font-weight="700" letter-spacing=".04em" fill="' +
        ink + '">' + esc(word) + '</text></g>';
    }

    /* a node on the worked line: white disc, blue ring */
    function node(p) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) +
        '" r="6" fill="#fff" stroke="' + MAPINK.work + '" stroke-width="2.5"/>';
    }
    /* an asset on a teardrop pin, as the reference marks a DT */
    function pinAt(p) {
      return '<g transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')">' +
        '<circle r="7" fill="#fff" stroke="' + MAPINK.work + '" stroke-width="2.5"/>' +
        '<g transform="translate(0,-10)">' +
        '<path d="M0,-20 C5.5,-20 10,-15.5 10,-10 C10,-3.8 0,5 0,5 C0,5 -10,-3.8 -10,-10 C-10,-15.5 -5.5,-20 0,-20 Z" ' +
        'fill="' + MAPINK.work + '"/>' +
        '<rect x="-4.5" y="-12.5" width="9" height="5.5" rx="1" fill="#fff"/></g></g>';
    }
    /* Names are placed, not just offset. Each marker reserves a box; each name
       then tries below, above, right, left in turn and takes the first spot
       that clears every box already taken, so two poles sitting almost on top
       of each other no longer write over one another or over the pin. */
    var TAKEN = [];
    function hits(r) {
      return TAKEN.some(function (q) {
        return r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h;
      }) || r.x < 4 || r.y < 4 || r.x + r.w > W - 4 || r.y + r.h > H - 4;
    }
    function reserve(r) { TAKEN.push(r); }

    function wrap(t) {
      var words = String(t).split(' '), l1 = t, l2 = '';
      if (t.length > 14) {
        l1 = ''; for (var i = 0; i < words.length; i++) {
          if ((l1 + ' ' + words[i]).trim().length > 14) { l2 = words.slice(i).join(' '); break; }
          l1 = (l1 + ' ' + words[i]).trim();
        }
      }
      if (l2.length > 16) l2 = l2.slice(0, 15) + '…';
      return [l1, l2];
    }

    function name(p, t, tall) {
      var ls = wrap(t), l1 = ls[0], l2 = ls[1];
      var w = Math.max(l1.length, l2.length) * 6.6 + 8;
      var h = l2 ? 32 : 17;
      /* a pin stands ~30px above its anchor, a disc ~7 */
      var up = tall ? 34 : 10, down = tall ? 12 : 12;
      var tries = [
        { x: p[0] - w / 2, y: p[1] + down, anchor: 'middle', bx: p[0], by: p[1] + down + 13 },
        { x: p[0] - w / 2, y: p[1] - up - h, anchor: 'middle', bx: p[0], by: p[1] - up - h + 13 },
        { x: p[0] + 12, y: p[1] - h / 2, anchor: 'start', bx: p[0] + 12, by: p[1] - h / 2 + 13 },
        { x: p[0] - w - 12, y: p[1] - h / 2, anchor: 'end', bx: p[0] - 12, by: p[1] - h / 2 + 13 }
      ];
      var pick = null;
      for (var i = 0; i < tries.length; i++) {
        var r = { x: tries[i].x, y: tries[i].y, w: w, h: h };
        if (!hits(r)) { pick = tries[i]; reserve(r); break; }
      }
      if (!pick) { pick = tries[0]; reserve({ x: pick.x, y: pick.y, w: w, h: h }); }
      return '<text x="' + pick.bx.toFixed(1) + '" y="' + pick.by.toFixed(1) + '" text-anchor="' +
        pick.anchor + '" font-size="12" font-weight="500" fill="' + MAPINK.ink + '">' + esc(l1) +
        (l2 ? '<tspan x="' + pick.bx.toFixed(1) + '" dy="15">' + esc(l2) + '</tspan>' : '') + '</text>';
    }

    var barM = spanM / 4 < 100 ? 50 : spanM / 4 < 400 ? 200 : 500;
    var barPx = barM * k;

    /* Every marker, the distance pill and the scale bar claim their space
       first; the names are then fitted around them. */
    function marks() {
      reserve({ x: pf[0] - 9, y: pf[1] - 9, w: 18, h: 18 });
      reserve({ x: pt[0] - 9, y: pt[1] - 9, w: 18, h: 18 });
      reserve({ x: pd[0] - 11, y: pd[1] - 32, w: 22, h: 42 });
      if (c.m != null) {
        reserve({ x: (pt[0] + pd[0]) / 2 - 26, y: (pt[1] + pd[1]) / 2 - 11, w: 52, h: 22 });
      }
      reserve({ x: 8, y: H - 34, w: barPx + 20, h: 30 });
      /* Both ends are often called "Pole-1" -- each feeder numbers its own
         poles from 1. Qualifying them here was tried and taken out again:
         this label box wraps at 14 characters and truncates at 16, so
         "Pole-1 (Ramnagar_1027431)" came out as "Pole-1 (Ramnagar_10274...",
         losing the closing bracket, and a second line on two more labels
         crowds a map this small. The ends are already told apart by the
         chips -- "Before . <feeder>" on the grey dashed line, "After .
         <feeder>" on the solid blue one -- which is what M5 asked for. */
      /* the DT carries the longest name, so it is placed first */
      return name(pd, dt.name, true) + name(pt, to.name) + name(pf, from.name);
    }

    return '<div class="rounded bg-white overflow-hidden ' +
      'shadow-[0_2px_8px_0_rgba(112,121,143,0.12)]">' +
      '<div class="px-4 pt-3 pb-2 text-gray-400 font-bold uppercase" ' +
      'style="font-size:12px;letter-spacing:.04em">Before and after</div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" class="block w-full" style="height:' + H + 'px">' +
      '<defs><pattern id="mmDots" width="22" height="22" patternUnits="userSpaceOnUse">' +
      '<circle cx="1" cy="1" r="1" fill="#EAECF0"/></pattern></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="' + MAPINK.paper + '"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#mmDots)"/>' +
      runs + label + nodes +
      /* where it used to hang: grey and dashed, at full strength. It was the
         same blue as the new line at .45, which is why the two could not be
         told apart and why it vanished wherever a marker crossed it. */
      '<line x1="' + pf[0].toFixed(1) + '" y1="' + pf[1].toFixed(1) + '" x2="' + pd[0].toFixed(1) +
      '" y2="' + pd[1].toFixed(1) + '" stroke="' + MAPINK.was + '" stroke-width="3" ' +
      'stroke-dasharray="9 7" stroke-linecap="round"/>' +
      /* where it hangs now: solid */
      '<line x1="' + pt[0].toFixed(1) + '" y1="' + pt[1].toFixed(1) + '" x2="' + pd[0].toFixed(1) +
      '" y2="' + pd[1].toFixed(1) + '" stroke="' + MAPINK.work + '" stroke-width="3.5" stroke-linecap="round"/>' +
      node(pf) + node(pt) + pinAt(pd) + marks() +
      /* M5: "Nothing says Before or After." Said on the lines themselves,
         painted after the markers so neither word can be buried. */
      /* The run-based names only land when a feeder has a long enough stretch
         inside the map window, and on a cross-feeder move the feeder being
         LEFT often does not -- which is exactly the "only Ramnagar is named"
         complaint. The chips carry the names too, so each state is tied to
         its feeder whatever the geometry does. */
      wordChip(pf, pd, 'Before' + (fromF ? ' \u00b7 ' + fromF : ''), MAPINK.was) +
      wordChip(pt, pd, 'After' + (toF ? ' \u00b7 ' + toF : ''), MAPINK.work) +
      (c.m != null
        ? '<g transform="translate(' + ((pt[0] + pd[0]) / 2).toFixed(1) + ',' + ((pt[1] + pd[1]) / 2).toFixed(1) + ')">' +
          '<rect x="-25" y="-10" width="50" height="20" rx="4" fill="#fff" stroke="' + MAPINK.work + '" stroke-width="1.5"/>' +
          '<text y="4" text-anchor="middle" font-size="12" font-weight="600" fill="' + MAPINK.work + '">' +
          esc(metres(c.m)) + '</text></g>'
        : '') +
      '<g transform="translate(14,' + (H - 16) + ')">' +
      '<line x1="0" y1="0" x2="' + barPx.toFixed(1) + '" y2="0" stroke="' + MAPINK.ink + '" stroke-width="2"/>' +
      '<text x="' + (barPx / 2).toFixed(1) + '" y="-6" text-anchor="middle" font-size="12" font-weight="600" fill="' +
      MAPINK.ink + '">' + barM + ' m</text></g></svg>' +
      (c.crossing
        ? '<div class="px-4 py-3 text-xs font-medium" style="color:#B54708">Crosses ' +
          esc(c.crossing) + '</div>'
        : '') +
      '</div>';
  }

  function metres(m) {
    return m == null ? '\u2014' : m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(2) + ' km';
  }
  var CHANGES = [];          // in order, newest last
  var CUT = {};              // poleId -> the pole it was cut from
  var COLLAPSED = {};        // M1: poles the user has shut, by id
  var cutConfirm = null;     // the pole whose unlink is awaiting confirmation
  var reportList = null;     // {fid, kind} - which count the report has open
  var reportDetail = null;   // which feeder's parameter table is open

  /* Live's report compares the real grid with the simulated one. Our changes
     mutate the tree in place, so the "real grid" has to be reconstructed:
     every change is inverted, the figure is taken, and the changes are put
     back in their original order. Nothing is left altered. */
  function withBaseline(fn) {
    var redo = [];
    for (var i = CHANGES.length - 1; i >= 0; i--) {
      var c = CHANGES[i];
      if (c.kind === 'relink') {
        (function (c) {
          var dt = NODES[c.dt], to = NODES[c.to], from = NODES[c.from];
          if (to) to.children = (to.children || []).filter(function (k) { return k !== c.dt; });
          if (from) (from.children = from.children || []).push(c.dt);
          if (dt) dt.parent = c.from;
          redo.push(function () {
            if (from) from.children = (from.children || []).filter(function (k) { return k !== c.dt; });
            if (to) (to.children = to.children || []).push(c.dt);
            if (dt) dt.parent = c.to;
          });
        })(c);
      } else if (c.kind === 'add') {
        /* the real grid does not have it: detach it for the baseline and hang
           it back on the way out. The node itself stays in NODES, so
           everything that walks `children` simply stops finding it. */
        (function (c) {
          var ap = NODES[c.at]; if (!ap) return;
          ap.children = (ap.children || []).filter(function (k) { return k !== c.dt; });
          redo.push(function () { (ap.children = ap.children || []).push(c.dt); });
        })(c);
      } else if (c.kind === 'edit') {
        (function (c) {
          var n = NODES[c.dt]; if (!n) return;
          var was = n[c.field];
          n[c.field] = c.from;
          // B6: the voltage an edit dragged with it winds back too
          var sideWas = c.side ? n[c.side.field] : null;
          if (c.side) n[c.side.field] = c.side.from;
          redo.push(function () {
            n[c.field] = was;
            if (c.side) n[c.side.field] = sideWas;
          });
        })(c);
      } else if (c.kind === 'cut') {
        (function (c) {
          /* B1: a cut is a FLAG now, not a deletion, so winding back to the
             baseline is just dropping the flag. The old code also pushed the
             child back into at.children on the way in and stripped it out
             again on the way out -- which, with doCut no longer detaching
             anything, meant every report render quietly deleted the stranded
             subtree from the tree for good. The DTs stayed on screen (the
             chain is walked by nextPole) while every count that follows
             `children` lost them. */
          var had = CUT[c.next];
          delete CUT[c.next];
          redo.push(function () {
            if (had !== undefined) CUT[c.next] = had;
          });
        })(c);
      }
    }
    var out;
    try { out = fn(); } finally { redo.reverse().forEach(function (f) { f(); }); }
    return out;
  }

  /* every DT under a feeder, following the tree as it stands right now */
  /* The stranded subtree now stays in the tree so the drawing can show it
     without supply (B1). Everything that models or counts ENERGISED network
     must therefore stop at the break, or a cut would change nothing but the
     picture. This is that stop. */
  function liveKids(n) {
    if (!n || !n.children) return [];
    return n.children.filter(function (k) { return CUT[k] !== n.id; });
  }

  /* B3: how many DTs under this feeder a cut has left without supply.
     Walks the WHOLE subtree, cut branches included -- those are exactly the
     ones being counted. */
  function offSupplyUnder(fid) {
    var dead = deadSet(), k = 0;
    (function walk(id) {
      var n = NODES[id];
      if (!n) return;
      if (n.type === 'dist_substation' && dead[id]) k++;
      (n.children || []).forEach(walk);
    })(fid);
    return k;
  }

  function dtsUnder(fid) {
    var out = [], seen = {};
    (function walk(id) {
      var n = NODES[id];
      if (!n || seen[id]) return;
      seen[id] = 1;
      if (n.type === 'dist_substation') out.push(n);
      liveKids(n).forEach(walk);
    })(fid);
    return out;
  }

  /* the six parameters live reports, taken twice: once against the network as
     it was, once as the scenario leaves it */
  function feederParams(fid) {
    function snap(res) {
      var dts = dtsUnder(fid);
      var kva = dts.reduce(function (a, d) { return a + (Number(d.power_rating) || 0); }, 0) / 1000;
      var drops = dts.map(function (d) {
        return res && res.byDT[d.id] ? res.byDT[d.id].vr : null;
      }).filter(function (v) { return v != null; });
      /* The thermal side of the same run. `computeFeeder` has always
         compared each section's current against its conductor's rating; the
         two figures simply never left the function. No new physics. */
      var fr = res && res.byFeeder ? res.byFeeder[fid] : null;
      return {
        count: dts.length,
        kva: kva,
        peak: drops.length ? Math.max.apply(null, drops) : null,
        over8: drops.filter(function (v) { return v > 8; }).length,
        over6: drops.filter(function (v) { return v > 6; }).length,
        amps: fr ? fr.worstAmps : null,
        overSpans: fr ? fr.overloadedSpans : null
      };
    }
    var now = snap(RUN && RUN.out);
    var was = withBaseline(function () {
      var base = RUN ? (RUN.kind === 'lf'
        ? computeAll(function (f) { return lfFactor(f, RUN.day, RUN.slot); })
        : computeAll(null)) : null;
      return snap(base);
    });
    return { was: was, now: now };
  }
  var affectedOnly = false;  // the canvas is filtered to the feeders touched

  /* feedback 1, High: "An edited DT has no mark. Here the rating went from
     10 to 63 kVA and the card looks unchanged." An edit now has a style of
     its own, like every other kind of change. Violet, because amber is
     already the moved card and indigo is the selection ring. */
  /* P1: "An added DT has no mark. It looks the same as the DTs around it,
     and the legend has no line for added." Sky, because green is the new
     connection, amber the moved card, violet the edited one and red the cut. */
  var CHANGE_INK = { relink: '#17B26A', ghost: '#D0D5DD', cut: '#F04438', moved: '#F79009',
                     edited: '#7839EE', added: '#0BA5EC' };

  /* every configuration edit recorded against one DT, oldest first */
  function editsOf(id) {
    return CHANGES.filter(function (c) { return c.kind === 'edit' && c.dt === id; });
  }

  /* "Rating 10 kVA \u2192 63 kVA" for a single edit; a count for several, so
     the card keeps the three-line box its padding was measured for. */
  function editNote(eds) {
    if (!eds.length) return '';
    if (eds.length > 1) return num(eds.length) + ' edits';
    var c = eds[0];
    return fieldLabel(c.field) + ' ' + fieldValue(c.field, c.from) +
           ' \u2192 ' + fieldValue(c.field, c.to);
  }

  /* review, Low: "DT count -4 with no link to which DTs" -> the counts in the
     report are clickable, so a cut records WHICH DTs it strands, not just how
     many. dtsLost stays as the count, over the same walk. */
  function dtsLostIds(poleId) {
    var out = [];
    (function walk(p) {
      if (!p) return;
      (p.children || []).forEach(function (k) {
        var c = NODES[k];
        if (!c) return;
        if (c.type === 'dist_substation') out.push(c.id);
        else walk(c);
      });
    })(NODES[poleId]);
    return out;
  }

  function dtsLost(poleId) { return dtsLostIds(poleId).length; }

  /* every node a cut strands: the pole cut off, and everything below it.
     They are still on the drawing and still in the tree -- they simply have
     no supply -- so this is what both the drawing and the report read to
     tell a de-energised asset from a live one. */
  /* feedback 4, High: "only the feeders in play stand out". The feeders a
     scenario touches -- moved from, moved to, cut, or edited. With no
     changes this is empty and every conductor is drawn exactly as before,
     so a resting canvas is untouched. */
  /* M6: "Highlight only the selected feeder, or the two feeders in a move."
     Only the second half was built -- a scenario lifted the feeders it
     touched and let the rest recede, but selecting an asset did nothing.

     Both halves are the same gesture, so this is one set: the feeders in
     play. They are the union, not a choice between the two. Clicking an
     asset elsewhere must not drop the feeders a move is comparing out of the
     highlight -- the move is still the thing on screen.

     A selected FEEDER counts as itself, which is what makes picking one in
     Layers or on its trunk read as "show me this feeder". */
  function feedersInPlay() {
    var out = {};
    CHANGES.forEach(function (c) {
      if (c.fromFeeder) out[c.fromFeeder] = 1;
      if (c.toFeeder) out[c.toFeeder] = 1;
      var n = NODES[c.dt || c.at];
      if (n && feederOf(n)) out[feederOf(n)] = 1;
    });
    var sel = selected && NODES[selected];
    if (sel) {
      var sf = sel.type === 'feeder' ? sel.id : feederOf(sel);
      if (sf) out[sf] = 1;
    }
    /* the substation is every feeder's parent, so selecting it would light
       them all and dim nothing -- the same as no highlight, but slower */
    return out;
  }

  function deadSet() {
    var out = {};
    Object.keys(CUT).forEach(function (lost) {
      (function walk(id) {
        var n = NODES[id];
        if (!n || out[id]) return;
        out[id] = 1;
        (n.children || []).forEach(walk);
      })(lost);
    });
    return out;
  }
  var DEAD = {};
  function isDead(id) { return !!DEAD[id]; }

  function doRelink(dtId, poleId) {
    var dt = NODES[dtId], from = dt.parent, old = NODES[from];
    if (!dt || !NODES[poleId] || from === poleId) return;
    if (old) old.children = (old.children || []).filter(function (k) { return k !== dtId; });
    NODES[poleId].children.push(dtId);
    dt.parent = poleId;
    /* bug B2: "The panel still says 33 kva Holawas, although the parent pole
       is now Pole-4 on Ramnagar. The report counts this DT's rating change
       under Holawas too." The move re-parented the DT and left `feeder`
       pointing at the feeder it came from, and feederOf() reads that field --
       so the panel, the Layers list and every per-feeder rollup in the report
       kept filing the DT under its old feeder. */
    var newFeeder = feederOf(NODES[poleId]);
    if (newFeeder) dt.feeder = newFeeder;
    var cr = crossingFor(dt, NODES[poleId]);
    recordChange({ kind: 'relink', dt: dtId, from: from, to: poleId,
      m: metresBetween(dt, NODES[poleId]),
      fromFeeder: feederOf(old), toFeeder: feederOf(NODES[poleId]),
      crossing: cr ? ((cr.feeder || {}).name || 'another feeder') : null });
    /* review, High: "the canvas still shows one feeder at a time ... the user
       never sees the move from one feeder to the other in one view." Both ends
       are opened, so the move is drawn whole. */
    revealAncestors(from); revealAncestors(poleId);
  }

  /* C6: live detaches the DT first, and the Detach icon then becomes Link.
     A DT's detach is the cut of its own service drop, so it is recorded as a
     cut -- same shape, same Undo, same report row. */
  function doDetachDT(dtId) {
    var dt = NODES[dtId];
    if (!dt || !dt.parent || CUT[dtId]) return;
    CUT[dtId] = dt.parent;
    recordChange({ kind: 'cut', at: dt.parent, next: dtId, lost: 1, lostIds: [dtId] });
  }

  function doCut(poleId) {
    var p = NODES[poleId], nxt = nextPole(p);
    if (!p || !nxt) return;
    /* bug B1: "After the unlink, Pole-6 onwards and its five DTs are gone
       from the drawing. The cut mark then sits on the line to SUNDA, a DT
       that still has supply." Detaching the subtree from the tree was how it
       vanished -- and with it gone, the next tap moved up into its place, so
       the marker landed on a healthy DT. The subtree STAYS in the tree. CUT
       already records what was cut from what; that flag, not deletion, is now
       what the drawing and the report read. */
    if (CUT[nxt.id]) return;            // already cut; the span is still drawn
    CUT[nxt.id] = poleId;
    var lostIds = dtsLostIds(nxt.id);
    recordChange({ kind: 'cut', at: poleId, next: nxt.id, lost: lostIds.length, lostIds: lostIds });
  }

  /* review, High: "'Modified' shows only the new values (3-phase, 250 KVA).
     The old values (1-phase, 5 KVA) are not shown, so nothing tells what
     changed." A configuration edit therefore records both sides. */
  var RATINGS = [5000, 10000, 16000, 25000, 63000, 100000, 250000];

  /* bug B6: "The change log says '1 Phase -> 3 Phase', but the DT card still
     reads 11kV/230V." On live, choosing 3 Phase changes the outgoing voltage
     to 415 V; the build changed the phase and left the voltage behind, so the
     card contradicted its own change log.

     The voltage rides on the SAME change entry rather than becoming a second
     one. Two entries would each carry their own Undo, and undoing the phase
     alone would strand a 1-phase DT at 415 V. */
  var PHASE_VOLTS = { '1': 230, '3': 415 };

  /* ===================================================================
     M10: "Live Electra already has a DT edit flow. Keep it as it is, and
     make it more intuitive." Live's panel carries five icons -- Edit,
     Configure, Add, Detach, Network -- over the General / Tech / Connections
     tabs, and Edit opens a form saved with Submit, in two steps: phase,
     phase connection, power rating and consumer class, then load level.

     This build had none of that. It drew two rows of chips that saved on
     click, with no form, no Submit and no second step, and it was missing
     three fields entirely. The form below is built to the shape recorded in
     LIVE-POLE-DT-SPEC.md from screenshots of live.

     WHAT IS LIVE'S AND WHAT IS NOT. The field list, the two steps and the
     Submit are live's. The option VALUES are not all recorded:

       phase connection  R-N / Y-N / B-N come from the design comment itself.
       load level        the spec records "five load levels, 10% to 110%" and
                         no more, so the middle three are DERIVED as equal
                         steps. Marked in the form as needing confirmation.
       consumer class    no values are recorded anywhere. The field is here
                         because live has it, with an empty list and a note.
                         Inventing a set of consumer classes would put made-up
                         data in front of a planner.
     =================================================================== */
  var PHASE_CONN = ['R-N', 'Y-N', 'B-N'];
  /* B9. These were 10/35/60/85/110 with no names -- 10 and 110 read off live
     and the middle three spaced evenly because nothing recorded them. The
     comparison page names all five as live has them, so the guess is gone. */
  var LOAD_LEVELS = [[10, 'Very Low'], [50, 'Moderate'], [90, 'Very High'],
                     [100, 'Peak'], [110, 'Overload']];
  /* The tariff categories a Rajasthan DISCOM bills a DT's consumers under. */
  var CONSUMER_CLASS = ['Domestic', 'Non-Domestic', 'Agricultural',
                        'Small Industrial', 'Medium Industrial', 'Large Industrial',
                        'Public Street Lighting', 'Public Water Works', 'Mixed Load'];
  var DTFORM = null;      // {id, step, v:{}, err:{}}


  /* ---- M10: live's DT edit form -------------------------------------- */

  /* Add is the DT form with a Name on top and nothing filled in. Same two
     steps, same Submit, same validation -- it is live's form, used to make a
     DT instead of to change one. */
  function addFormOpen(pole) {
    return { id: pole.id, add: true, step: 1, err: {}, v: {
      name: '', phase: '', phase_connection: '', power_rating: '',
      consumer_class: '', load_level: ''
    } };
  }

  /* Configure on live sets the DT's load level -- the same five levels the
     edit form's second step offers. This build had an invented metering form
     here (CT ratio, PT ratio, meter make and serial); none of that is live's,
     and the panel rows that went with it were not live's either. One step, so
     it carries no step dots. */
  function cfgFormOpen(n) {
    return { id: n.id, cfg: true, step: 1, err: {}, v: {
      load_level: n.load_level == null ? '' : String(n.load_level)
    } };
  }

  function dtFormOpen(n) {
    return { id: n.id, step: 1, err: {}, v: {
      phase: n.phase == null ? '' : String(n.phase),
      phase_connection: n.phase_connection || '',
      power_rating: n.power_rating == null ? '' : String(n.power_rating),
      consumer_class: n.consumer_class || '',
      load_level: n.load_level == null ? '' : String(n.load_level)
    } };
  }

  /* one field, laid out as live lays the form out: label over control */
  function fRow(label, req, control, err, note) {
    return '<div class="mb-4">' +
      '<label class="block text-sm font-medium text-gray-700 mb-1.5">' + esc(label) +
      (req ? ' <span style="color:#F04438">*</span>' : '') + '</label>' +
      control +
      (err ? '<div class="mt-1 text-sm" style="color:#F04438">' + esc(err) + '</div>' : '') +
      (note ? '<div class="mt-1 text-xs text-gray-500">' + note + '</div>' : '') +
      '</div>';
  }

  function fSelect(field, value, options, placeholder) {
    var opts = '<option value="">' + esc(placeholder) + '</option>' +
      options.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' + (String(value) === String(o[0]) ? ' selected' : '') +
          '>' + esc(o[1]) + '</option>';
      }).join('');
    return '<select data-dtf="' + field + '" class="w-full h-11 px-3 rounded border border-gray-300 ' +
      'bg-white text-sm text-gray-900">' + opts + '</select>';
  }

  /* a value the form shows but does not take: live displays both voltages */
  function fRead(value) {
    return '<div class="w-full h-11 px-3 rounded border border-gray-200 bg-gray-50 ' +
      'flex items-center text-sm text-gray-600">' + esc(value) + '</div>';
  }

  function dtForm(n) {
    var f = DTFORM, v = f.v, e = f.err;
    var body = '';

    if (f.cfg) {
      body += fRow('Load Level', true,
        fSelect('load_level', v.load_level,
                LOAD_LEVELS.map(function (l) { return [String(l[0]), l[0] + '% ' + l[1]]; }),
                'Select Load Level'),
        e.load_level,
        'What this DT draws as a share of its rating.');
    } else if (f.step === 1) {
      if (f.add) {
        body += fRow('Name', true,
          '<input data-dtf="name" autocomplete="off" value="' + esc(v.name) + '" ' +
          'placeholder="What this DT is called" ' +
          'class="w-full h-11 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900">',
          e.name);
      }
      /* Phase, as live has it: a radio group, not a chip that saves itself */
      var radios = ['1', '3'].map(function (ph) {
        var on = v.phase === ph;
        return '<label class="flex items-center gap-2 cursor-pointer">' +
          '<span class="grid place-items-center size-5 rounded-full border-2 ' +
          (on ? 'border-indigo-500' : 'border-gray-300') + '">' +
          (on ? '<span class="size-2.5 rounded-full bg-indigo-500"></span>' : '') + '</span>' +
          '<input type="radio" name="dtf-phase" data-dtf="phase" value="' + ph + '" class="sr-only"' +
          (on ? ' checked' : '') + '>' +
          '<span class="text-sm text-gray-900">' + ph + ' Phase</span></label>';
      }).join('');
      body += fRow('Phase', true, '<div class="flex gap-6 h-11 items-center">' + radios + '</div>', e.phase);

      /* A 3-phase DT is connected to all three, so the choice is a 1-phase
         question. Live's capture calls it "Select Phase" and marks it
         required; it is the phase connection the comment names. */
      if (v.phase === '1') {
        body += fRow('Phase Connection', true,
          fSelect('phase_connection', v.phase_connection,
                  PHASE_CONN.map(function (c) { return [c, c]; }), 'Select Phase'),
          e.phase_connection);
      } else if (v.phase === '3') {
        body += fRow('Phase Connection', false, fRead('All three (R, Y, B)'), '',
          'A 3-phase DT takes all three phases, so there is nothing to pick.');
      }

      body += fRow('Power Rating', true,
        fSelect('power_rating', v.power_rating,
                RATINGS.map(function (r) { return [String(r), kva(r)]; }), 'Select Rating'),
        e.power_rating);

      body += fRow('Consumer Class', false,
        fSelect('consumer_class', v.consumer_class,
                CONSUMER_CLASS.map(function (c) { return [c, c]; }), 'Select Consumer Class'),
        '', 'The tariff category this DT\u2019s consumers are billed under.');

      /* live's capture shows both voltages on the form */
      /* B8. This used to read the feeder's voltage through feederOf(), which
         walks to the 33 kV root, so the form said 33 kV while the DT's own
         card said 11kV/230V. The DT carries the voltage it is actually fed
         at; that is the one live shows. */
      var fd = NODES[feederOf(n)];
      if (f.add) {
        body += fRow('Load', false, fRead('Set on the next step'), '',
          'A new DT carries the load level you pick on step 2 until its meter ' +
          'reports.');
      }
      body += fRow('Incoming Voltage', false,
        fRead(n.incoming_voltage ? kv(n.incoming_voltage)
              : (fd && fd.voltage ? kv(fd.voltage) : '\u2014')),
        '', 'The voltage this DT is fed at.');
      body += fRow('Outgoing Voltage', false,
        fRead(v.phase ? PHASE_VOLTS[v.phase] + ' V' : '\u2014'),
        '', 'Follows the phase: 230 V on 1 phase, 415 V on 3.');

    } else {
      body += fRow('Load Level', true,
        fSelect('load_level', v.load_level,
                LOAD_LEVELS.map(function (l) { return [String(l[0]), l[0] + '% ' + l[1]]; }),
                'Select Load Level'),
        e.load_level,
        'What this DT draws as a share of its rating. The analysis reads it, so ' +
        'a run after this edit answers the new figure.');
    }

    var stepDot = function (i) {
      var on = f.step === i;
      return '<span class="size-2 rounded-full" style="background:' + (on ? '#6172F3' : '#D0D5DD') + '"></span>';
    };

    return '<div class="rounded border border-gray-200 bg-white px-4 py-4">' +
      '<div class="flex items-center justify-between border-b border-gray-200 pb-2 mb-4">' +
      '<div class="text-gray-600 text-xs font-semibold">' +
      (f.cfg ? 'Configure'
             : (f.add ? 'Add DT on ' + esc(n.name) : 'Edit DT') + ' \u00b7 step ' + f.step + ' of 2') +
      '</div>' +
      (f.cfg ? '' : '<div class="flex items-center gap-1.5">' + stepDot(1) + stepDot(2) + '</div>') +
      '</div>' +
      body +
      '<div class="flex gap-2 pt-1">' +
      (f.step === 2 && !f.cfg
        ? '<button type="button" data-act="dtf-back" class="h-10 px-4 rounded border border-gray-300 ' +
          'text-sm font-semibold text-gray-700 hover:bg-gray-100">Back</button>'
        : '') +
      '<button type="button" data-act="dtf-submit" class="h-10 px-4 rounded text-sm font-semibold text-white" ' +
      'style="background:#7839EE">Submit</button>' +
      '<button type="button" data-act="dtf-cancel" class="h-10 px-4 rounded border border-gray-300 ' +
      'text-sm font-semibold text-gray-700 hover:bg-gray-100">Cancel</button></div>' +
      '</div>';
  }

  /* step 1 writes its fields; step 2 writes load level. Every field goes
     through doConfigure, so the change log, its per-row Undo, withBaseline
     and the report all keep working exactly as they did for rating. */
  function dtFormSubmit() {
    var f = DTFORM; if (!f) return;
    var n = NODES[f.id]; if (!n) { DTFORM = null; return; }
    f.err = {};
    if (f.cfg) {
      if (!f.v.load_level) { f.err.load_level = 'Pick a load level.'; return; }
      /* through doConfigure like every other edit, so it lands in the change
         log with its own Undo and the report counts it */
      doConfigure(f.id, 'load_level', f.v.load_level);
      DTFORM = null;
      return;
    }
    if (f.step === 1) {
      if (f.add && !f.v.name.trim()) f.err.name = 'Give the DT a name.';
      if (!f.v.phase) f.err.phase = 'Pick a phase.';
      if (f.v.phase === '1' && !f.v.phase_connection) f.err.phase_connection = 'Pick a phase connection.';
      if (!f.v.power_rating) f.err.power_rating = 'Pick a rating.';
      if (Object.keys(f.err).length) return;
      /* Add makes the DT at the end of step 2, not here: a half-made DT must
         never reach the tree, or an abandoned form would leave one behind. */
      if (f.add) { f.step = 2; return; }
      doConfigure(f.id, 'power_rating', f.v.power_rating);
      doConfigure(f.id, 'phase', f.v.phase);
      /* a 3-phase DT has no single connection to hold */
      doConfigure(f.id, 'phase_connection', f.v.phase === '3' ? '' : f.v.phase_connection);
      if (CONSUMER_CLASS.length) doConfigure(f.id, 'consumer_class', f.v.consumer_class);
      f.step = 2;
      return;
    }
    if (!f.v.load_level) { f.err.load_level = 'Pick a load level.'; return; }
    if (f.add) {
      var made = doAdd(f.id, { name: f.v.name.trim(), phase: f.v.phase,
                               phase_connection: f.v.phase_connection,
                               power_rating: f.v.power_rating,
                               consumer_class: f.v.consumer_class,
                               load_level: f.v.load_level });
      DTFORM = null;
      if (made) { selected = made; revealNode(made); }
      return;
    }
    doConfigure(f.id, 'load_level', f.v.load_level);
    DTFORM = null;
  }

  /* M9: "Missing: editing a pole." A pole carries the two things that
     decide what its section can do -- the conductor and the span length --
     and both are read by computeFeeder. So unlike load level, this is an
     edit the analysis actually answers: reconductor a section and the run
     moves. Same form, same Submit, same change log. */
  function poleFormOpen(n) {
    return { id: n.id, pole: true, step: 1, err: {}, v: {
      conductor: n.conductor || '',
      span_length: n.span_length == null ? '' : String(n.span_length)
    } };
  }

  function poleAddFormOpen(at) {
    return { id: at.id, pole: true, add: true, step: 1, err: {}, v: {
      name: '', conductor: '', span_length: ''
    } };
  }

  function poleForm(n) {
    var f = DTFORM, v = f.v, e = f.err;
    var body = '';
    if (f.add) {
      body += fRow('Name', true,
        '<input data-dtf="name" autocomplete="off" value="' + esc(v.name) + '" ' +
        'placeholder="What this pole is called" ' +
        'class="w-full h-11 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900">',
        e.name);
    }
    body += fRow('Conductor', true,
      fSelect('conductor', v.conductor,
              CONDUCTORS.map(function (c) { return [c[0], c[0] + ' \u00b7 ' + c[1] + ' A']; }),
              'Select Conductor'),
      e.conductor,
      /* A span is identified by its FAR end -- computeFeeder keys perSpan by
         the node a span feeds, and SPANLBL labels it the same way. So these
         two fields describe the section that feeds this pole, not the one
         leaving it. Saying "from here onward" would point the planner at the
         wrong span. */
      'The rating follows the conductor. These describe the span that feeds ' +
      esc(n.name) + (NODES[n.parent] ? ', from ' + esc(NODES[n.parent].name) : '') + '.');
    body += fRow('Span Length', true,
      '<div class="flex items-center gap-2">' +
      '<input data-dtf="span_length" type="number" min="1" max="2000" value="' + esc(v.span_length) + '" ' +
      'class="w-full h-11 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900">' +
      '<span class="text-sm text-gray-500 shrink-0">m</span></div>',
      e.span_length);

    return '<div class="rounded border border-gray-200 bg-white px-4 py-4">' +
      '<div class="border-b border-gray-200 pb-2 mb-4 text-gray-600 text-xs font-semibold">' +
      (f.add ? 'Add pole after ' + esc(n.name) : 'Edit Pole') + '</div>' +
      body +
      '<div class="flex gap-2 pt-1">' +
      '<button type="button" data-act="dtf-submit" class="h-10 px-4 rounded text-sm font-semibold text-white" ' +
      'style="background:#7839EE">Submit</button>' +
      '<button type="button" data-act="dtf-cancel" class="h-10 px-4 rounded border border-gray-300 ' +
      'text-sm font-semibold text-gray-700 hover:bg-gray-100">Cancel</button></div></div>';
  }

  function solarFormSubmit() {
    var f = DTFORM; if (!f) return;
    f.err = {};
    if (!f.v.name.trim()) f.err.name = 'Give the rooftop a name.';
    var cap = Number(f.v.capacity);
    if (!f.v.capacity || !isFinite(cap) || cap < 1) f.err.capacity = 'Give a capacity in kW.';
    if (!f.v.phase) f.err.phase = 'Pick a phase.';
    if (Object.keys(f.err).length) return;
    var made = doAddSolar(f.id, { name: f.v.name.trim(), capacity: cap, phase: f.v.phase });
    DTFORM = null;
    if (made) { selected = made; revealNode(made); }
  }

  function poleFormSubmit() {
    var f = DTFORM; if (!f) return;
    f.err = {};
    if (f.add && !f.v.name.trim()) f.err.name = 'Give the pole a name.';
    if (!f.v.conductor) f.err.conductor = 'Pick a conductor.';
    var len = Number(f.v.span_length);
    if (!f.v.span_length || !isFinite(len) || len < 1) f.err.span_length = 'Give a span length in metres.';
    if (Object.keys(f.err).length) return;
    if (f.add) {
      var mp = doAddPole(f.id, { name: f.v.name.trim(), conductor: f.v.conductor, span_length: len });
      DTFORM = null;
      if (mp) { selected = mp; revealNode(mp); }
      return;
    }
    var rating = (CONDUCTORS.filter(function (c) { return c[0] === f.v.conductor; })[0] || [])[1];
    doConfigure(f.id, 'conductor', f.v.conductor,
                rating == null ? null : { field: 'conductor_rating', to: rating });
    doConfigure(f.id, 'span_length', len);
    DTFORM = null;
  }

  /* a pole's own action row: Edit, and Detach where there is something to
     detach. Configure, Add and Network are live's DT icons; nothing records
     a pole carrying them, so they are not drawn here. */
  function poleActions(n) {
    var nxt = nextPole(n);
    return '<div class="flex gap-2">' +
      '<button type="button" data-act="pf-open" title="Edit" ' +
      'class="h-10 w-10 rounded border border-gray-300 text-gray-900 grid place-items-center hover:bg-gray-100">' +
      glyph('edit') + '</button>' +
      /* a DT hangs off a pole, so Add on a POLE is where it belongs; the DT's
         own Add adds to the pole it hangs off */
      '<button type="button" data-act="add-open" title="Add a DT here" ' +
      'class="h-10 w-10 rounded border border-gray-300 text-gray-900 grid place-items-center hover:bg-gray-100">' +
      glyph('add') + '</button>' +
      (nxt
        ? '<button type="button" data-act="edit-cut" title="Detach" ' +
          'class="h-10 w-10 rounded border border-gray-300 text-gray-900 grid place-items-center hover:bg-gray-100">' +
          glyph('detach') + '</button>'
        : '') +
      '</div>';
  }

  /* live's five icons, over the tab strip */
  function dtActions(n) {
    var btn = function (g, label, act, why) {
      var off = !act;
      return '<button type="button"' + (act ? ' data-act="' + act + '"' : ' disabled') +
        ' title="' + esc(label + (why ? ' \u2014 ' + why : '')) + '"' +
        ' class="h-10 w-10 rounded border grid place-items-center ' +
        (off ? 'border-gray-200 text-gray-300' : 'border-gray-300 text-gray-900 hover:bg-gray-100') +
        '">' + glyph(g) + '</button>';
    };
    /* C6: live detaches the DT itself and the icon then becomes Link. This
       build pointed Detach at edit-cut, which cuts the line after the DT's
       PARENT POLE -- a different asset, and everything hanging off it. */
    var off = !!CUT[n.id];
    return '<div class="flex gap-2">' +
      btn('edit', 'Edit', 'dtf-open') +
      btn('configure', 'Configure', 'cfg-open', '') +
      btn('add', 'Add', 'add-open', '') +
      (off ? btn('relink', 'Link', 'edit-link', '')
           : btn('detach', 'Detach', n.parent ? 'edit-detach' : null,
                 n.parent ? '' : 'nothing to detach from')) +
      btn('network', 'Network', 'go-network') +
      '</div>';
  }

  /* M9: "Missing: ... adding an asset." Live's panel has an Add icon and
     this build had nothing behind it. A DT added on a pole is a real DT to
     the engine: computeFeeder rolls up power_rating x load_pct, so a run
     answers it the way it answers a rating change.

     The field set is live's own recorded Edit set, because that is what the
     spec records live asking for a DT, and inventing a different one for Add
     would be a second convention. Name is the one addition -- an asset has
     to be called something.

     load_pct is the one figure the form does not ask for. It is what a DT
     actually draws, which is metered rather than chosen; the engine already
     falls back to 60 for a DT without one, so a new DT starts there and the
     form says so. */
  /* M9 / P1: live's Add is "choose the type, pick the place on a map, then
     fill in the details", and this build went straight to a DT form on the
     selected pole. ADDFLOW is those three steps; the details step hands over
     to the same forms the Edit icon uses. */
  var ADDFLOW = null;        // {kind, at, step:'type'|'place'}
  var ADD_KINDS = [['dt', 'DT', 'A distribution transformer on a pole'],
                   ['pole', 'Pole', 'A new pole at the end of a run'],
                   ['solar', 'Solar rooftop', 'Rooftop generation on a pole']];

  /* C22: "Select the line, choose Detach, then pick From and To on a map."
     The From and To are the span's own two ends, so the card names them
     rather than asking the user to find them again. Detach then runs the
     same confirm the red button already ran. */
  function lineCard(n) {
    var to = NODES[SPANSEL];
    if (!to) return '';
    var from = NODES[to.parent];
    if (!from) return '';
    var run = RUN && RUN.out.bySpan ? RUN.out.bySpan[to.id] : null;
    var lostIds = to.type === 'pole' ? dtsLostIds(to.id) : [to.id];
    var row = function (k, v) {
      return '<div class="flex justify-between gap-3 py-1">' +
        '<span class="text-gray-500">' + esc(k) + '</span>' +
        '<span class="text-gray-900 text-right">' + esc(v) + '</span></div>';
    };
    return '<div class="rounded border border-gray-200 bg-white px-4 py-4">' +
      '<div class="flex items-center justify-between border-b border-gray-200 pb-2 mb-3">' +
      '<div class="text-gray-600 text-xs font-semibold">Line</div>' +
      '<button type="button" data-act="line-clear" class="text-xs text-gray-500 hover:text-gray-900">' +
      'Clear</button></div>' +
      '<div class="text-sm">' +
      row('From', from.name) + row('To', to.name) +
      row('Length', to.span_length ? metres(to.span_length) : '\u2014') +
      row('Conductor', to.conductor || '\u2014') +
      (run && run.amps != null ? row('Current', Math.round(run.amps) + ' / ' + run.rating + ' A') : '') +
      '</div>' +
      (CUT[to.id]
        ? '<div class="mt-3 text-sm" style="color:' + CHANGE_INK.cut + '">Already detached.</div>'
        : '<div class="mt-3"><button type="button" data-act="line-detach" ' +
          'class="h-9 px-3 rounded border text-sm font-medium" style="border-color:' + CHANGE_INK.cut +
          ';color:' + CHANGE_INK.cut + '">Detach \u00b7 ' + num(lostIds.length) +
          (lostIds.length === 1 ? ' DT loses' : ' DTs lose') + ' supply</button></div>') +
      '</div>';
  }

  function addCard(n) {
    if (!ADDFLOW) return '';
    var head = '<div class="flex items-center justify-between border-b border-gray-200 pb-2 mb-3">' +
      '<div class="text-gray-600 text-xs font-semibold">Add \u00b7 ' +
      (ADDFLOW.step === 'type' ? 'what to add' : 'where it goes') + '</div>' +
      '<button type="button" data-act="add-cancel" class="text-xs text-gray-500 hover:text-gray-900">Cancel</button></div>';

    if (ADDFLOW.step === 'type') {
      var opts = ADD_KINDS.map(function (k) {
        return '<button type="button" data-act="add-kind:' + k[0] + '" ' +
          'class="w-full text-left px-3 py-2 rounded border border-gray-300 hover:bg-gray-50 mb-2">' +
          '<div class="text-sm font-semibold text-gray-900">' + esc(k[1]) + '</div>' +
          '<div class="text-xs text-gray-500">' + esc(k[2]) + '</div></button>';
      }).join('');
      return '<div class="rounded border border-gray-200 bg-white px-4 py-4">' + head + opts + '</div>';
    }

    /* the place: the same numbered map and list the pole picker uses, so one
       convention covers choosing a pole for a move and for a new asset */
    var anchor = NODES[ADDFLOW.near] || n;
    /* nearestPoles() only skips the node's PARENT, so asked about a pole it
       returns that pole at 0 m -- which listed it twice once the anchor was
       put at the top by hand. */
    var cands = nearestPoles(anchor.id, 6).filter(function (c) { return c.pole.id !== anchor.id; });
    if (anchor.type === 'pole') cands.unshift({ pole: anchor, m: 0, crossing: null });
    cands = cands.slice(0, 5);
    var rows = cands.map(function (c, i) {
      var fdr = (NODES[feederOf(c.pole)] || {}).name || '\u2014';
      return '<button type="button" data-act="add-at:' + c.pole.id + '" ' +
        'class="w-full text-left px-3 py-2 rounded border border-gray-200 hover:bg-gray-50 mb-2 ' +
        'flex items-center gap-2">' +
        '<span class="shrink-0 w-5 h-5 rounded-full border-2 grid place-items-center ' +
        'text-xs font-bold" style="border-color:' + MAPINK.work + ';color:' + MAPINK.work + '">' +
        (i + 1) + '</span>' +
        '<span class="min-w-0"><span class="block text-sm font-medium text-gray-900 truncate">' +
        esc(c.pole.name) + (c.m === 0 ? ' \u00b7 this pole' : '') + '</span>' +
        '<span class="block text-xs text-gray-500 truncate">' + esc(fdr) +
        (c.m ? ' \u00b7 ' + metres(c.m) : '') + '</span></span></button>';
    }).join('');
    return '<div class="rounded border border-gray-200 bg-white px-4 py-4">' + head +
      pickMap(anchor, cands) + rows + '</div>';
  }

  /* C6: "A form for the new line then asks for conductor, phase and wire."
     Wire is not a third choice: it is the chosen conductor's rating, so it is
     shown and not asked for -- picking Dog is what makes it 300 A. */
  function lineFormOpen(dtId, poleId) {
    return { id: dtId, line: true, to: poleId, step: 1, err: {}, v: {
      conductor: NODES[dtId] && NODES[dtId].conductor ? NODES[dtId].conductor : '',
      phase: NODES[dtId] && NODES[dtId].phase ? String(NODES[dtId].phase) : ''
    } };
  }

  function lineForm(n) {
    var f = DTFORM, v = f.v, e = f.err;
    var to = NODES[f.to];
    var rating = (CONDUCTORS.filter(function (c) { return c[0] === v.conductor; })[0] || [])[1];
    var m = to ? metresBetween(n, to) : null;
    var body = fRow('Conductor', true,
      fSelect('conductor', v.conductor,
              CONDUCTORS.map(function (c) { return [c[0], c[0] + ' \u00b7 ' + c[1] + ' A']; }),
              'Select Conductor'),
      e.conductor);
    body += fRow('Phase', true,
      fSelect('phase', v.phase, [['1', '1 Phase'], ['3', '3 Phase']], 'Select Phase'), e.phase);
    body += fRow('Wire', false, fRead(rating ? rating + ' A' : '\u2014'), '',
      'The rating of the conductor chosen above.');
    body += fRow('Length', false, fRead(m == null ? '\u2014' : metres(m)), '',
      m != null && m > LONG_SPAN
        ? '<span style="color:#B54708">Over the ' + LONG_SPAN + ' m guide.</span>'
        : 'Measured between the two ends.');

    return '<div class="rounded border border-gray-200 bg-white px-4 py-4">' +
      '<div class="border-b border-gray-200 pb-2 mb-4 text-gray-600 text-xs font-semibold">' +
      'New line to ' + esc(to ? to.name : '\u2014') + '</div>' + body +
      '<div class="flex gap-2 pt-1">' +
      '<button type="button" data-act="dtf-submit" class="h-10 px-4 rounded text-sm font-semibold text-white" ' +
      'style="background:#7839EE">Submit</button>' +
      '<button type="button" data-act="dtf-cancel" class="h-10 px-4 rounded border border-gray-300 ' +
      'text-sm font-semibold text-gray-700 hover:bg-gray-100">Cancel</button></div></div>';
  }

  function lineFormSubmit() {
    var f = DTFORM; if (!f) return;
    f.err = {};
    if (!f.v.conductor) f.err.conductor = 'Pick a conductor.';
    if (!f.v.phase) f.err.phase = 'Pick a phase.';
    if (Object.keys(f.err).length) return;
    var dt = NODES[f.id], to = NODES[f.to];
    var m = dt && to ? metresBetween(dt, to) : null;
    delete CUT[f.id];                       // linking is what ends the detach
    /* the new span's length is the geometry of the move, not a decision of
       its own -- the move's own entry already reports it in metres, so
       setting it here must not add a second row saying the same thing */
    if (m != null && dt) dt.span_length = Math.round(m);
    doRelink(f.id, f.to);
    var rating = (CONDUCTORS.filter(function (c) { return c[0] === f.v.conductor; })[0] || [])[1];
    doConfigure(f.id, 'conductor', f.v.conductor,
                rating == null ? null : { field: 'conductor_rating', to: rating });
    doConfigure(f.id, 'phase', f.v.phase);
    DTFORM = null; pickFor = null;
  }

  function solarFormOpen(at) {
    return { id: at.id, solar: true, step: 1, err: {}, v: { name: '', capacity: '', phase: '' } };
  }

  function solarForm(n) {
    var f = DTFORM, v = f.v, e = f.err;
    var body = fRow('Name', true,
      '<input data-dtf="name" autocomplete="off" value="' + esc(v.name) + '" ' +
      'placeholder="Whose rooftop this is" ' +
      'class="w-full h-11 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900">',
      e.name);
    body += fRow('Capacity', true,
      '<div class="flex items-center gap-2">' +
      '<input data-dtf="capacity" type="number" min="1" max="500" value="' + esc(v.capacity) + '" ' +
      'class="w-full h-11 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900">' +
      '<span class="text-sm text-gray-500 shrink-0">kW</span></div>',
      e.capacity,
      /* the same honesty the report's "Peak voltage rise" row already keeps */
      'Generation is not modelled in this base: the rooftop is drawn and ' +
      'listed, and an analysis run does not subtract what it produces.');
    body += fRow('Phase', true,
      fSelect('phase', v.phase, [['1', '1 Phase'], ['3', '3 Phase']], 'Select Phase'), e.phase);

    return '<div class="rounded border border-gray-200 bg-white px-4 py-4">' +
      '<div class="border-b border-gray-200 pb-2 mb-4 text-gray-600 text-xs font-semibold">' +
      'Add solar rooftop on ' + esc(n.name) + '</div>' + body +
      '<div class="flex gap-2 pt-1">' +
      '<button type="button" data-act="dtf-submit" class="h-10 px-4 rounded text-sm font-semibold text-white" ' +
      'style="background:#7839EE">Submit</button>' +
      '<button type="button" data-act="dtf-cancel" class="h-10 px-4 rounded border border-gray-300 ' +
      'text-sm font-semibold text-gray-700 hover:bg-gray-100">Cancel</button></div></div>';
  }

  var ADD_SEQ = 0;

  /* A pole added at the end of a run. It carries the two fields the sweep
     reads -- conductor and span length -- so a run answers it at once. */
  function doAddPole(afterId, v) {
    var at = NODES[afterId];
    if (!at) return null;
    var nid = 'added:' + (++ADD_SEQ);
    var cond = (CONDUCTORS.filter(function (c) { return c[0] === v.conductor; })[0]) || CONDUCTORS[4];
    NODES[nid] = {
      id: nid, name: v.name, parent: afterId, type: 'pole', path: [], children: [],
      phase: null, conductor: cond[0], conductor_rating: cond[1],
      span_length: Number(v.span_length) || 30,
      asset_code: null, power_rating: null, feeder: feederOf(at),
      internal_id: null, incoming_voltage: at.incoming_voltage || null,
      outgoing_voltage: null, photos: [], commission_year: String(new Date().getFullYear()),
      fencing: null, lat: at.lat, lng: at.lng, added: true
    };
    /* The run is a CHAIN: nextPole() takes the first pole child and nothing
       else, so a pole merely pushed onto children is never laid out -- which
       is exactly what happened the first time. The new pole is INSERTED: it
       takes over whatever pole used to follow, which is also what adding a
       pole to a line physically means (shortening a long span). It goes
       first in children because startsChain() reads ks[0]. */
    var follow = nextPole(at);
    at.children = (at.children || []).filter(function (k) { return k !== follow_id(follow); });
    at.children.unshift(nid);
    if (follow) {
      NODES[nid].children.push(follow.id);
      follow.parent = nid;
    }
    recordChange({ kind: 'add', dt: nid, at: afterId, follow: follow ? follow.id : null });
    return nid;
  }

  function follow_id(f) { return f ? f.id : null; }

  /* A rooftop hangs off a pole the way a DT does, so the layout needs no new
     shape. It is flagged solar and effLoadPct() reads it as drawing nothing;
     what it GENERATES is not modelled, and the form says so. */
  function doAddSolar(poleId, v) {
    var pole = NODES[poleId];
    if (!pole) return null;
    var nid = 'added:' + (++ADD_SEQ);
    NODES[nid] = {
      id: nid, name: v.name, parent: poleId, type: 'dist_substation', path: [], children: [],
      solar: true, phase: String(v.phase), phase_connection: '',
      power_rating: String((Number(v.capacity) || 0) * 1000),
      asset_code: null, conductor: 'Squirrel', conductor_rating: 115, span_length: 12,
      load_pct: 0, consumers: 0, feeder: feederOf(pole), internal_id: null,
      incoming_voltage: String(pole.incoming_voltage || '11000'),
      outgoing_voltage: PHASE_VOLTS[String(v.phase)] == null ? null : String(PHASE_VOLTS[String(v.phase)]),
      photos: [], commission_year: String(new Date().getFullYear()), fencing: 'false',
      lat: pole.lat, lng: pole.lng, added: true
    };
    (pole.children = pole.children || []).push(nid);
    recordChange({ kind: 'add', dt: nid, at: poleId });
    return nid;
  }

  function doAdd(poleId, v) {
    var pole = NODES[poleId];
    if (!pole) return null;
    var nid = 'added:' + (++ADD_SEQ);
    var volts = PHASE_VOLTS[String(v.phase)] || null;
    NODES[nid] = {
      id: nid, name: v.name, parent: poleId, type: 'dist_substation', path: [], children: [],
      phase: String(v.phase), phase_connection: v.phase === '3' ? '' : v.phase_connection,
      consumer_class: v.consumer_class || '', load_level: v.load_level || '',
      asset_code: null, power_rating: String(v.power_rating),
      conductor: 'Squirrel', conductor_rating: 20, span_length: 15,
      load_pct: 60, consumers: 0, feeder: feederOf(pole),
      mounting: 'Pole', dt_type: 'Conventional', ownership: 'DISCOM', area_type: 'Rural',
      internal_id: null, incoming_voltage: String(pole.incoming_voltage || '11000'),
      outgoing_voltage: volts == null ? null : String(volts),
      photos: [], commission_year: null, fencing: 'false',
      lat: pole.lat, lng: pole.lng, added: true
    };
    (pole.children = pole.children || []).push(nid);
    recordChange({ kind: 'add', dt: nid, at: poleId });
    return nid;
  }

  /* `side` is the change a choice DRAGS WITH IT, recorded on the same entry
     rather than as a second one -- the pattern B6 set for phase pulling the
     outgoing voltage. A conductor pulling its rating is the same shape: one
     decision, one row in the log, one Undo that puts both back. */
  function doConfigure(id, fieldKey, to, side) {
    var n = NODES[id];
    if (!n) return;
    var from = n[fieldKey];
    /* B10. "The change log shows a change that says nothing": switching a DT
       to 3 Phase cleared its phase connection and logged "NA -> NA", because
       an unset field is undefined and the cleared value is '', which are not
       the same string. Both mean absent, so neither is a change. */
    var blank = function (x) { return x == null || x === ''; };
    if (blank(from) && blank(to)) return;
    if (String(from) === String(to)) return;
    n[fieldKey] = to;
    var ch = { kind: 'edit', dt: id, field: fieldKey, from: from, to: to };
    var volts = fieldKey === 'phase' ? PHASE_VOLTS[String(to)] : null;
    if (volts != null && n.outgoing_voltage !== volts) {
      ch.side = { field: 'outgoing_voltage', from: n.outgoing_voltage, to: volts };
      n.outgoing_voltage = volts;
    } else if (side && side.field && n[side.field] !== side.to) {
      ch.side = { field: side.field, from: n[side.field], to: side.to };
      n[side.field] = side.to;
    }
    recordChange(ch);
  }

  var FIELD_LABEL = { power_rating: 'Rating', phase: 'Phase',
                      phase_connection: 'Phase Connection', consumer_class: 'Consumer Class',
                      load_level: 'Load Level', outgoing_voltage: 'Outgoing Voltage',
                      conductor: 'Conductor', conductor_rating: 'Conductor rating',
                      span_length: 'Span Length' };
  function fieldLabel(k) { return FIELD_LABEL[k] || k; }
  function fieldValue(k, v) {
    if (v == null || v === '') return 'NA';
    return k === 'power_rating' ? kva(v)
      : k === 'phase' ? v + ' Phase'
      : k === 'load_level' ? v + '%'
      : k === 'outgoing_voltage' ? v + ' V'
      : k === 'span_length' ? metres(v)
      : k === 'conductor_rating' ? v + ' A'
      : String(v);
  }

  /* C3: "Undo and Redo buttons in the Edit Mode toolbar. The prototype has
     no such buttons." Redo needs a stack, and a stack needs one door every
     change goes through -- otherwise a new edit leaves a redo behind that no
     longer applies to the grid it was recorded against. */
  var REDO = [];
  function recordChange(c) { REDO.length = 0; CHANGES.push(c); }

  function undoLast() {
    if (!CHANGES.length) return;
    var i = CHANGES.length - 1, c = CHANGES[i];
    /* an added asset is about to be deleted from NODES, so the node itself is
       kept on the change -- that object IS what Redo puts back */
    if (c.kind === 'add') c.node = NODES[c.dt];
    undoChange(i);
    REDO.push(c);                      // after undoChange, which clears REDO
  }

  function redoLast() {
    var c = REDO.pop();
    if (!c) return;
    if (c.kind === 'relink') {
      var dt = NODES[c.dt], from = NODES[c.from], to = NODES[c.to];
      if (from) from.children = (from.children || []).filter(function (k) { return k !== c.dt; });
      if (to && (to.children || []).indexOf(c.dt) < 0) to.children.push(c.dt);
      if (dt) { dt.parent = c.to; if (c.toFeeder) dt.feeder = c.toFeeder; }
      revealAncestors(c.from); revealAncestors(c.to);
    } else if (c.kind === 'cut') {
      CUT[c.next] = c.at;              // B1: the subtree stays in the tree
    } else if (c.kind === 'edit') {
      if (NODES[c.dt]) {
        NODES[c.dt][c.field] = c.to;
        if (c.side) NODES[c.dt][c.side.field] = c.side.to;
      }
    } else if (c.kind === 'add' && c.node) {
      NODES[c.dt] = c.node;
      var ap = NODES[c.at];
      if (ap) {
        /* a pole goes back FIRST in children and takes its follower again,
           because the run is a chain and startsChain() reads ks[0] */
        if (c.follow) {
          ap.children = (ap.children || []).filter(function (k) { return k !== c.follow; });
          if (NODES[c.follow]) NODES[c.follow].parent = c.dt;
        }
        ap.children.unshift(c.dt);
      }
    }
    CHANGES.push(c);                   // not recordChange: redo must not clear
  }

  function undoChange(i) {
    /* undoing anything but the last change makes the redo stack meaningless:
       it was recorded against a grid that no longer exists */
    if (i !== CHANGES.length - 1) REDO.length = 0;
    var c = CHANGES[i];
    if (!c) return;
    if (c.kind === 'relink') {
      var dt = NODES[c.dt], to = NODES[c.to], from = NODES[c.from];
      if (to) to.children = (to.children || []).filter(function (k) { return k !== c.dt; });
      if (from) from.children.push(c.dt);
      if (dt) {
        dt.parent = c.from;
        // B2: the feeder goes back with the parent
        if (c.fromFeeder) dt.feeder = c.fromFeeder;
      }
    } else if (c.kind === 'add') {
      var ap = NODES[c.at];
      if (ap) ap.children = (ap.children || []).filter(function (k) { return k !== c.dt; });
      /* an added POLE was inserted into the chain, so undoing it has to hand
         the pole that followed back to the one before it -- otherwise the
         whole rest of the run goes with the undo */
      if (c.follow && NODES[c.follow] && ap) {
        ap.children.unshift(c.follow);
        NODES[c.follow].parent = c.at;
      }
      if (selected === c.dt) selected = null;
      if (SPANSEL === c.dt) SPANSEL = null;
      delete NODES[c.dt];
    } else if (c.kind === 'edit') {
      if (NODES[c.dt]) {
        NODES[c.dt][c.field] = c.from;
        // B6: whatever the edit dragged with it goes back too
        if (c.side) NODES[c.dt][c.side.field] = c.side.from;
      }
    } else if (c.kind === 'cut') {
      var at = NODES[c.at];
      if (at && (at.children || []).indexOf(c.next) < 0) at.children.push(c.next);
      delete CUT[c.next];
    }
    CHANGES.splice(i, 1);
  }

  // the move itself, for the label on the drawing
  function moveChange(id) {
    for (var i = CHANGES.length - 1; i >= 0; i--) {
      if (CHANGES[i].kind === 'relink' && CHANGES[i].dt === id) return CHANGES[i];
    }
    return null;
  }

  function movedFrom(id) {
    for (var i = CHANGES.length - 1; i >= 0; i--) {
      if (CHANGES[i].kind === 'relink' && CHANGES[i].dt === id) return NODES[CHANGES[i].from];
    }
    return null;
  }

  /* Poles hang off one another in a chain — Pole-1's children are its DTs and
     Pole-2 — so reaching pole level by clicking the expand toggles means one
     click per pole. These open the whole drawing in one go. */
  function everyBranch() {
    var out = [];
    (function walk(n) {
      if (!n) return;
      if ((n.children || []).length) out.push(n.id);
      (n.children || []).forEach(function (k) { walk(NODES[k]); });
    })(NODES[PROPS.substation_id]);
    return out;
  }
  function expandAll(toPoles) {
    PROPS.shown_nodes = everyBranch();
    // "to pole level" is the same drawing with the DT layer switched off
    LAYERS.type.pole = true;
    LAYERS.type.dist_substation = !toPoles;
  }
  function collapseAll() { PROPS.shown_nodes = [PROPS.substation_id]; }
  function fitSoon() { requestAnimationFrame(function () { recenter(); }); }

  /* review, Medium: "The title card says only Simulation Mode. There is no
     list of the changes made so far." Every action in order, click to jump to
     it, undo one. */
  /* review, High: show before -> after for each changed field.
     review, Medium: "The same DT appears three times with no time, order or
     description." So actions are GROUPED per asset and numbered in order,
     each one described in words. */
  function changeLine(c) {
    if (c.kind === 'relink') {
      /* Pole names repeat across feeders, so a move between two feeders read
         "Pole-1 -> Pole-1" and said nothing. Where the names match, each end
         is qualified by its feeder -- which is the thing that differs. */
      var mf = NODES[c.from] || {}, mt = NODES[c.to] || {};
      if (mf.name && mf.name === mt.name) {
        var ff = (NODES[c.fromFeeder] || {}).name || '\u2014';
        var tf = (NODES[c.toFeeder] || {}).name || '\u2014';
        return ['Moved', mf.name + ' (' + ff + ') \u2192 ' + mt.name + ' (' + tf + ')'];
      }
      return ['Moved', mf.name + ' \u2192 ' + mt.name];
    }
    if (c.kind === 'cut') {
      return ['Unlinked', (NODES[c.at] || {}).name + ' \u2192 ' + (NODES[c.next] || {}).name +
        ' \u00b7 ' + num(c.lost) + ' DTs off supply'];
    }
    if (c.kind === 'add') {
      var an = NODES[c.dt] || {};
      return ['Added', (an.name || 'DT') + ' \u00b7 ' + kva(an.power_rating) +
        ' on ' + ((NODES[c.at] || {}).name || '\u2014')];
    }
    return [fieldLabel(c.field), fieldValue(c.field, c.from) + ' \u2192 ' + fieldValue(c.field, c.to)];
  }

  /* review, Medium: "Results are shown for one feeder at a time. With
     link/unlink across two feeders the user must switch back and forth" ->
     every affected feeder side by side. And: "nothing draws attention to the
     big change; the Change column is cut off on the right" -> sorted by size
     of change, the big ones marked, every column on screen. */
  function reportRows() {
    var by = {};
    function touch(fid) {
      if (!fid || !NODES[fid]) return null;
      if (!by[fid]) by[fid] = { feeder: NODES[fid], moves: 0, cuts: 0, lost: 0, edits: 0,
                                adds: 0, addedIds: [],
                                movedIds: [], editIds: [], lostIds: [], lostAt: {} };
      return by[fid];
    }
    CHANGES.forEach(function (c) {
      if (c.kind === 'relink') {
        var a = touch(feederOf(NODES[c.from])), b = touch(feederOf(NODES[c.to]));
        if (a) { a.moves++; a.movedIds.push(c.dt); }
        if (b && b !== a) { b.moves++; b.movedIds.push(c.dt); }
      } else if (c.kind === 'add') {
        var ad = touch(feederOf(NODES[c.at]));
        if (ad) { ad.adds++; ad.addedIds.push(c.dt); }
      } else if (c.kind === 'cut') {
        var k = touch(feederOf(NODES[c.at]));
        if (k) {
          k.cuts++; k.lost += c.lost;
          (c.lostIds || []).forEach(function (id) {
            if (k.lostIds.indexOf(id) < 0) k.lostIds.push(id);
            k.lostAt[id] = c.at;   // the pole where its supply stops
          });
        }
      } else {
        var e = touch(feederOf(NODES[c.dt]));
        if (e) { e.edits++; if (e.editIds.indexOf(c.dt) < 0) e.editIds.push(c.dt); }
      }
    });
    return Object.keys(by).map(function (k) { return by[k]; })
      .sort(function (a, b) { return (b.lost * 10 + b.cuts + b.moves + b.edits) - (a.lost * 10 + a.cuts + a.moves + a.edits); });
  }

  /* Nearly full screen, over a dimmed canvas: 4px corners, a fixed head
     carrying the title and the close, and one scrolling body. Clicking the
     backdrop or pressing Escape closes it, as a dialog should. */
  var reportFrom = null;

  function reportModal() {
    return '<div class="fixed inset-0 z-50 flex items-center justify-center p-6" role="dialog" aria-modal="true" aria-label="Simulations Report">' +
      '<div data-act="report-back" class="absolute inset-0 bg-gray-900/40"></div>' +
      '<div class="relative w-full h-full max-w-[1200px] bg-white rounded border border-gray-200 ' +
      'shadow-[0_24px_48px_-12px_rgba(112,121,143,0.36)] flex flex-col overflow-hidden">' +
      '<div class="shrink-0 px-6 py-4 border-b border-gray-200 flex items-start justify-between gap-4">' +
      /* M2: "Keep Electra's existing Simulations Report." The window is still
         this build's, and the rest of M2 -- taking live's own report over --
         is not done; but it should at least be called what the product calls
         it, and carry the name the simulation was given. */
      '<div><h1 class="text-xl font-semibold tracking-tight text-gray-900">Simulations Report</h1>' +
      '<div class="mt-0.5 text-base font-medium text-gray-700">' + esc(SCENARIO_NAME) + '</div>' +
      /* M9: a description nobody ever reads is not a field, it is a form. It
         shows here, under the name it belongs to. */
      (SCENARIO_DESC
        ? '<div class="mt-0.5 text-sm text-gray-600">' + esc(SCENARIO_DESC) + '</div>' : '') +
      '<div class="mt-0.5 text-sm text-gray-500">Every feeder this scenario touches, worst first. ' +
      'Click any count to see the assets behind it. Voltage drop comes from the analysis run in ' +
      'Analytic Tools, not from this page.</div>' +
      /* which run these figures came from, rather than leaving the reader to
         remember what was last pressed */
      '<div class="mt-1.5 text-sm ' + (RUN ? 'text-gray-600' : 'text-gray-500') + '">' +
      (RUN ? esc(runShort()) : 'No analysis has been run, so the voltage rows are empty.') +
      (runSkipped() ? ' \u00b7 <span class="text-warn-700">' + esc(runSkipped()) + '</span>' : '') +
      (runStale() ? ' \u00b7 <span class="text-warn-700">the scenario has changed since this run, so the ' +
        'voltage and current rows are behind it</span>' : '') +
      '</div></div>' +
      /* M2: "Grid Change Log, Share and Download are missing." Share copies
         a link to this scenario; Download writes the report out as CSV --
         both do the thing rather than miming it, because a prototype button
         that only looks like it worked is worse than none. */
      '<div class="shrink-0 flex items-center gap-2">' +
      '<button type="button" data-act="report-share" ' +
      'class="h-9 px-3 rounded border border-gray-300 text-sm font-medium text-gray-700 ' +
      'hover:bg-gray-100 inline-flex items-center gap-1.5">' +
      (reportShared === 'copied' ? 'Link copied' : 'Share') + '</button>' +
      '<button type="button" data-act="report-download" ' +
      'class="h-9 px-3 rounded border border-gray-300 text-sm font-medium text-gray-700 ' +
      'hover:bg-gray-100">Download</button>' +
      '<button type="button" data-act="report-back" aria-label="Close" ' +
      'class="w-9 h-9 grid place-items-center rounded text-gray-500 hover:bg-gray-100 hover:text-gray-900">' +
      glyph('close') + '</button></div></div>' +
      (reportShared && reportShared !== 'copied'
        ? '<div class="shrink-0 px-6 py-3 border-b border-gray-200 bg-gray-25">' +
          '<div class="text-sm text-gray-700 mb-1.5">Your browser would not let the page use the ' +
          'clipboard. Here is the link:</div>' +
          '<input readonly value="' + esc(reportShared) + '" ' +
          'class="w-full h-10 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900" ' +
          'onfocus="this.select()"></div>'
        : '') +
      '<div class="flex-1 min-h-0 overflow-auto bg-white px-6 py-6">' + renderReport() + '</div>' +
      '</div></div>';
  }

  /* 'copied' once the clipboard took it, or the link itself when the browser
     refused -- a Share button that quietly does nothing is worse than one
     that hands over the link and lets the person copy it. */
  var reportShared = null;         // null | 'copied' | '<the link>'
  /* Same three states for the bar's own Share Line View, which until now
     emitted an act nothing handled: the row looked enabled, hovered, and did
     nothing at all when clicked. The rule two comments up applies to it too. */
  var lineShared = null;           // null | 'copied' | '<the link>'
  function shareLink() {
    return location.origin + location.pathname + '?sim=' +
      encodeURIComponent(SCENARIO_NAME || 'Untitled Simulation');
  }

  /* One CSV carrying both halves of the report: the per-feeder table and the
     Grid Change Log. Quoted properly, because asset names in this fixture
     contain commas. */
  function reportCsv() {
    var q = function (v) {
      v = v == null ? '' : String(v);
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    };
    var line = function (a) { return a.map(q).join(','); };
    var out = [];
    out.push(line(['Simulations Report', SCENARIO_NAME]));
    if (SCENARIO_DESC) out.push(line(['Description', SCENARIO_DESC]));
    out.push(line(['Analysis', RUN ? runShort() : 'No analysis has been run']));
    if (runStale()) out.push(line(['Warning', 'the scenario has changed since this run']));
    out.push('');
    out.push(line(['Affected feeders']));
    out.push(line(['Feeder', 'DTs added', 'DTs moved', 'Reconfigured', 'Unlinks', 'Off supply']));
    reportRows().forEach(function (r) {
      out.push(line([(r.feeder || {}).name, r.adds, r.movedIds.length,
                     r.editIds.length, r.cuts, r.lost]));
    });
    out.push('');
    out.push(line(['Grid Change Log']));
    out.push(line(['Asset', 'Type', '#', 'Action', 'Detail']));
    var g = changesByAsset();
    g.order.forEach(function (id) {
      var n = NODES[id] || {};
      g.byAsset[id].forEach(function (e, k) {
        var parts = changeLine(e.c);
        out.push(line([n.name, KIND[n.type] || 'Asset', k + 1, parts[0], parts[1]]));
      });
    });
    return out.join('\n');
  }

  function downloadReport() {
    var name = (SCENARIO_NAME || 'Simulations Report').replace(/[^\w\- ]+/g, '').trim() || 'report';
    var blob = new Blob([reportCsv()], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function renderReport() {
    var rows = reportRows();
    /* Live's one real report (Report > Outages) writes its column heads
       `px-4 py-3 font-medium` in sentence case at the table's own text-sm --
       it does not uppercase them. The build had them bold, uppercase and
       letter-spaced, which is a different product's table. */
    var th = function (t, right) {
      return '<th class="px-4 py-3 font-medium text-gray-600 ' +
        (right ? 'text-right' : 'text-left') + ' whitespace-nowrap">' + t + '</th>';
    };
    /* review, Low: a count on its own ("DT count -4") does not say which DTs.
       Every count that stands for a set of assets is a button that opens that
       set below, and each row there jumps to the asset on the diagram. */
    function countCell(r, kind, n) {
      var open = reportList && reportList.fid === r.feeder.id && reportList.kind === kind;
      if (!n) return '<td class="px-4 py-3 text-right text-md tabular-nums text-gray-500">0</td>';
      return '<td class="px-4 py-3 text-right">' +
        '<button type="button" data-act="report-list:' + r.feeder.id + '|' + kind + '" ' +
        'class="text-md tabular-nums font-medium rounded px-1.5 py-0.5 underline decoration-dotted ' +
        'underline-offset-4 hover:bg-gray-100 ' +
        (open ? 'text-brand-700 bg-light-indigo' : 'text-gray-900') + '">' + num(n) + '</button></td>';
    }

    var body = rows.map(function (r) {
      var big = r.lost > 0;
      var openLost = reportList && reportList.fid === r.feeder.id && reportList.kind === 'lost';
      /* the tint went in as a SECOND class attribute, which the browser drops,
         so the off-supply row lost it. One attribute, and the hover gives way
         on a row that is already tinted -- as it did when this was inline. */
      return '<tr class="border-t border-gray-200 transition-colors ' +
        (big ? 'bg-error-25' : 'hover:bg-gray-25') + '">' +
        '<td class="px-4 py-3"><button type="button" data-id="' + r.feeder.id + '" class="text-left">' +
        '<div class="text-md font-semibold text-gray-900">' + esc(r.feeder.name) + '</div>' +
        '<div class="text-xs text-gray-500">' + kv(r.feeder.voltage) + ' Feeder</div></button></td>' +
        /* M9: an add was being counted into the aggregation and then never
           printed, so a feeder whose only change was a new DT drew a row of
           zeros -- which says the opposite of what happened. */
        countCell(r, 'added', r.adds) +
        countCell(r, 'moved', r.moves) +
        /* B11. This read r.edits, which counts every field changed, while
           the card it opens lists DTs: four edits to one DT showed "4" over
           a list of one. The column is headed Reconfigured, so it counts
           reconfigured DTs. */
        countCell(r, 'edited', r.editIds.length) +
        '<td class="px-4 py-3 text-right text-md tabular-nums text-gray-900">' + num(r.cuts) + '</td>' +
        '<td class="px-4 py-3 text-right whitespace-nowrap">' +
        '<button type="button" data-act="report-detail:' + r.feeder.id + '" ' +
        'class="h-7 px-3 rounded border text-xs font-medium whitespace-nowrap ' +
        (reportDetail === r.feeder.id
          ? 'border-gray-900 bg-gray-900 text-white'
          : 'border-gray-300 text-gray-700 hover:bg-gray-100') + '">View Details</button></td>' +
        '<td class="px-4 py-3 text-right whitespace-nowrap">' +
        (big ? '<button type="button" data-act="report-list:' + r.feeder.id + '|lost" ' +
               'class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-sm font-semibold bg-error-100 ' +
               'hover:brightness-95 ' + (openLost ? 'ring-2 ring-indigo-200 ring-offset-1' : '') + '" ' +
               'style="color:' + CHANGE_INK.cut + '">' + num(r.lost) + ' off supply</button>'
             : '<span class="text-md text-gray-500">0</span>') + '</td></tr>';
    }).join('');

    /* Live's report shell (Report > Outages, read 1 Dec 2026): a breadcrumb,
       then the page title OUTSIDE the card -- `text-3xl font-semibold
       tracking-tight` over `mt-1 text-sm` muted -- then a separate table card
       `rounded border shadow-sm` whose head is `px-6 pt-5` with the list name
       and the actions on one `mb-4 flex items-center justify-between` row, and
       a `mt-4 flex items-center gap-3 text-sm` line under it carrying the
       count and a note. The build had the title inside the card and the card
       at rounded. */
    return '<div class="rounded border border-gray-200 bg-white overflow-hidden">' +
      '<div class="px-6 pt-5"><div class="mb-4 flex flex-wrap items-center justify-between gap-3">' +
      '<div class="text-lg font-semibold text-gray-900">Affected feeders</div>' +
      '<div class="text-sm text-gray-500">' + num(rows.length) +
      (rows.length === 1 ? ' feeder' : ' feeders') + '</div></div></div>' +
      (rows.length
        ? '<table class="w-full border-collapse text-left text-sm"><thead class="border-y border-gray-200 bg-white"><tr>' +
          th('Feeder') + th('DTs added', true) + th('DTs moved', true) + th('Reconfigured', true) +
          th('Unlinks', true) + th('', true) + th('Off supply', true) +
          '</tr></thead><tbody>' + body + '</tbody></table>'
        : '<div class="px-6 py-16 text-center text-sm text-gray-500">No changes yet, so there is nothing to report.</div>') +
      '</div>' +
      '<div class="mt-4 text-sm text-gray-500">Sorted by impact. Counts cover every change in this scenario.</div>' +
      reportDetailCard() + reportListCard(rows) +
      /* C16, C17, M2: live keeps the Grid Change Log inside this report. */
      '<div class="mt-6"><div class="mb-3 flex flex-wrap items-baseline justify-between gap-3">' +
      '<h2 class="text-lg font-semibold text-gray-900">Grid Change Log</h2>' +
      '<div class="text-sm text-gray-500">' +
      (CHANGES.length ? num(CHANGES.length) + (CHANGES.length === 1 ? ' action' : ' actions') +
        ' on ' + num(changesByAsset().order.length) +
        (changesByAsset().order.length === 1 ? ' asset' : ' assets') : 'Nothing yet') +
      '</div></div>' + gridChangeLog() + '</div>';
  }

  /* the set behind a clicked count: every DT named, with the figures that
     matter for the scenario, and a jump to it on the diagram. */
  /* Live's per-feeder table, as seen in its Simulations Report on 1 Dec 2026:
     Parameter / Real grid / Simulated grid / Change / Impact. Two departures,
     both deliberate. Capacity is labelled kVA, because 197 DTs do not total
     3473 MVA and live's MVA label is review finding R10. And Impact is
     coloured by MEANING rather than direction -- a deeper voltage drop reads
     as a worsening, not as a green "Increased", which is finding R9. */
  function reportDetailCard() {
    if (!reportDetail) return '';
    var f = NODES[reportDetail];
    if (!f) return '';
    var p = feederParams(reportDetail);
    var pct = function (v) { return pctText(v, true); };

    var rows = [
      /* The sixth value is the epsilon: a change smaller than the column's
         own precision is no change. Without it a delta of 0.0004 % printed
         as "+0.00 %" and was still tagged Worse, which is a figure arguing
         with its own label. */
      /* bug B3: "Losing supply is labelled Better." The row was 'up-bad', so
         an unlink that stranded five DTs dropped the count and the Impact
         column congratulated the user in green. Losing DTs is a loss; gaining
         them is neither good nor bad, just a bigger feeder. Hence 'loss'. */
      ['Total DT count', p.was.count, p.now.count, function (d) { return num(d); }, 'loss', 0.5],
      /* and the reason for the drop, said outright rather than left to be
         inferred from a smaller number */
      ['DTs off supply', 0, offSupplyUnder(reportDetail),
        function (d) { return num(d); }, 'up-bad', 0.5],
      ['Total DTs capacity', p.was.kva, p.now.kva,
        function (d) { return d.toFixed(1) + ' kVA'; }, 'neutral', 0.05],
      /* epsilon down from 0.005 to match the finer print: at two decimals
         a 0.004 change was below the column's own precision and rightly read
         as no change, but the column now shows 0.0032, so the threshold has
         to follow it or a visible change would be tagged as none. */
      ['Peak voltage drop', p.was.peak, p.now.peak,
        function (d) { return pctText(d, true); }, 'up-bad', 0.0005],
      ['Peak voltage rise', null, null, null, 'na'],
      ['Count of DTs with VR > 8%', p.was.over8, p.now.over8, function (d) { return num(d); }, 'up-bad', 0.5],
      ['Count of DTs with VR > 6%', p.was.over6, p.now.over6, function (d) { return num(d); }, 'up-bad', 0.5],
      /* Live's table stops at voltage. These two are this build's: the run
         already compares every section's current against its conductor, and
         a span pushed past its rating by a scenario is the other way a change
         can break a feeder. */
      ['Worst span current', p.was.amps, p.now.amps,
        function (d) { return amps(d); }, 'up-bad', 0.05],
      ['Spans over conductor rating', p.was.overSpans, p.now.overSpans,
        function (d) { return num(d); }, 'up-bad', 0.5]
    ];

    var fmt = function (label, v) {
      if (v == null) return '\u2014';
      if (/capacity/.test(label)) return v.toFixed(1) + ' kVA';
      if (/current/.test(label)) return amps(v);
      if (/voltage/.test(label)) return pctText(v, true);
      return num(v);
    };

    var body = rows.map(function (r) {
      var label = r[0], was = r[1], now = r[2], show = r[3], sense = r[4], eps = r[5];
      if (sense === 'na') {
        return '<tr class="border-t border-gray-200"><td class="px-4 py-3 text-gray-900">' + label + '</td>' +
          '<td class="px-4 py-3 text-right text-gray-500" colspan="3">Not modelled in this base</td>' +
          '<td class="px-4 py-3 text-right"><span class="inline-flex items-center h-6 px-2 rounded ' +
          'bg-gray-100 text-gray-500 text-xs font-medium">No data</span></td></tr>';
      }
      var d = (was == null || now == null) ? null : now - was;
      var same = d == null || Math.abs(d) < (eps || 1e-9);
      var tone = d == null ? ['bg-gray-100', 'text-gray-500', 'No data']
        /* live writes this "No Change", both words capitalised, in its own
           Impact column. Checked 30 Dec against the table recorded off live
           on 1 Dec. "No data" is this build's, for a figure live always has
           and this engine does not compute. */
        : same ? ['bg-gray-100', 'text-gray-600', 'No Change']
        : sense === 'neutral' ? ['bg-gray-100', 'text-gray-700', d > 0 ? 'Increased' : 'Decreased']
        : sense === 'loss' ? (d < 0
            ? ['bg-error-50', 'text-error-700', 'Worse']
            : ['bg-gray-100', 'text-gray-700', 'Increased'])
        : d > 0 ? ['bg-error-50', 'text-error-700', 'Worse']
                : ['bg-success-50', 'text-success-700', 'Better'];
      return '<tr class="border-t border-gray-200 transition-colors hover:bg-gray-25">' +
        '<td class="px-4 py-3 text-gray-900">' + label + '</td>' +
        '<td class="px-4 py-3 text-right tabular-nums text-gray-700">' + fmt(label, was) + '</td>' +
        '<td class="px-4 py-3 text-right tabular-nums text-gray-900 font-medium">' + fmt(label, now) + '</td>' +
        '<td class="px-4 py-3 text-right tabular-nums ' + (same ? 'text-gray-500' : 'text-gray-900') + '">' +
        (d == null ? '\u2014' : (d > 0 ? '+' : '') + show(d)) + '</td>' +
        '<td class="px-4 py-3 text-right"><span class="inline-flex items-center h-6 px-2 rounded ' +
        tone[0] + ' ' + tone[1] + ' text-xs font-medium">' + tone[2] + '</span></td></tr>';
    }).join('');

    return '<div class="mt-4 rounded border border-gray-200 bg-white overflow-hidden">' +
      '<div class="px-4 py-3 border-b border-gray-200 flex items-center justify-between gap-3">' +
      '<div><div class="text-sm font-semibold text-gray-900">' + esc(f.name) + '</div>' +
      '<div class="text-xs text-gray-500">Real grid against this scenario' +
      (RUN ? '' : ' \u00b7 run an analysis for the voltage rows') + '</div></div>' +
      '<button type="button" data-act="report-detail-close" class="h-8 px-3 rounded border border-gray-300 ' +
      'text-sm font-medium text-gray-700 hover:bg-gray-100">Close</button></div>' +
      '<table class="w-full border-collapse text-left text-sm"><thead class="bg-white border-b border-gray-200"><tr>' +
      '<th class="px-4 py-3 font-medium text-gray-600">Parameter</th>' +
      '<th class="px-4 py-3 font-medium text-gray-600 text-right">Real grid</th>' +
      '<th class="px-4 py-3 font-medium text-gray-600 text-right">Simulated grid</th>' +
      '<th class="px-4 py-3 font-medium text-gray-600 text-right">Change</th>' +
      '<th class="px-4 py-3 font-medium text-gray-600 text-right">Impact</th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* feedback 7, Medium: "Each DT shows only its new voltage drop, with no
     old value and no change." The real-grid side of a run is already how the
     parameter table builds its Was column; the DT list simply never asked
     for it. Same withBaseline, same run kind, so the two halves of the report
     cannot disagree. */
  function baselineByDT() {
    if (!RUN) return null;
    return withBaseline(function () {
      var base = RUN.kind === 'lf'
        ? computeAll(function (f) { return lfFactor(f, RUN.day, RUN.slot); })
        : computeAll(null);
      return base ? base.byDT : null;
    });
  }

  /* A change of a full percentage point is the one worth looking at first.
     Stated here rather than buried in the render, because it is a judgement
     and not a measurement. */
  var BIG_DROP_CHANGE = 1.0;

  function reportListCard(rows) {
    if (!reportList) return '';
    var r = null;
    rows.forEach(function (x) { if (x.feeder.id === reportList.fid) r = x; });
    if (!r) return '';
    var meta = {
      lost: ['Off supply', r.lostIds, 'DTs this scenario leaves without a path to the source'],
      moved: ['DTs moved', r.movedIds, 'DTs re-linked to another pole'],
      added: ['DTs added', r.addedIds, 'DTs this scenario puts on the feeder'],
      edited: ['Reconfigured', r.editIds, 'DTs whose rating or phase was changed']
    }[reportList.kind];
    if (!meta) return '';
    var ids = (meta[1] || []).slice();
    /* feedback 7: "The list is not sorted by change and nothing is
       highlighted." Biggest mover first. An off-supply list has no drop to
       compare, so it sorts by the load that went dark instead. */
    /* The baseline is recomputed against the real grid every time, while the
       "now" side is read off the STORED run -- which is right (the canvas
       badges read the same run), but it means that after an edit the two
       sides describe different networks. The build already has a word for
       that state, runStale(), so the comparison is withheld rather than
       printed as a change of zero. */
    var stale = runStale();
    /* An added DT has no before: it was not on the real grid, so there is no
       baseline drop to compare it with. Same reasoning as the off-supply
       list, which has no after. */
    var wasBy = (reportList.kind === 'lost' || reportList.kind === 'added' || stale)
      ? null : baselineByDT();
    var deltaOf = function (id) {
      if (!wasBy || !RUN || !RUN.out.byDT[id] || !wasBy[id]) return null;
      return RUN.out.byDT[id].vr - wasBy[id].vr;
    };
    if (reportList.kind === 'lost' || stale) {
      ids.sort(function (a, b) {
        return (Number((NODES[b] || {}).power_rating) || 0) - (Number((NODES[a] || {}).power_rating) || 0);
      });
    } else {
      ids.sort(function (a, b) {
        var da = deltaOf(a), db = deltaOf(b);
        if (da == null && db == null) return 0;
        if (da == null) return 1;
        if (db == null) return -1;
        return Math.abs(db) - Math.abs(da);
      });
    }
    var items = ids.map(function (id) {
      var n = NODES[id];
      if (!n) return '';
      var pole = NODES[n.parent] || {};
      /* a stranded DT has no voltage at all, so the figure from the run before
         the cut would be a lie: the drop is shown for moved and reconfigured
         DTs only. */
      var vr = reportList.kind === 'lost' || !RUN || !RUN.out.byDT[id]
        ? null : RUN.out.byDT[id].vr;
      var wasVr = wasBy && wasBy[id] ? wasBy[id].vr : null;
      var dVr = (vr == null || wasVr == null) ? null : vr - wasVr;
      var bigChange = dVr != null && Math.abs(dVr) >= BIG_DROP_CHANGE;
      return '<li class="flex items-center gap-4 px-6 py-3 border-t border-gray-200"' +
        (bigChange ? ' style="background:#FFFBFA"' : '') + '>' +
        '<div class="min-w-0 grow">' +
        '<div class="text-md font-medium text-gray-900 truncate">' + esc(n.name || id) + '</div>' +
        '<div class="text-xs text-gray-500">' +
        (n.power_rating ? kva(n.power_rating) : '\u2014') + ' \u00b7 ' +
        (n.phase ? n.phase + ' Phase' : '\u2014') + ' \u00b7 on ' + esc(pole.name || '\u2014') +
        '</div></div>' +
        (reportList.kind === 'lost'
          ? '<div class="text-sm font-medium shrink-0" style="color:' + CHANGE_INK.cut + '">Off supply</div>'
          : vr == null ? ''
          /* was -> now, and the change, so the row says what the scenario DID
             rather than only where it ended up */
          : '<div class="text-sm tabular-nums shrink-0 text-right">' +
            '<div class="text-gray-900">' +
            (wasVr == null ? '' : '<span class="text-gray-500">' + pctText(wasVr) + '</span> \u2192 ') +
            pctText(vr) + ' drop</div>' +
            (stale ? '<div class="text-xs text-warn-700">re-run to compare</div>' : '') +
            (dVr == null ? '' : '<div class="text-xs font-medium" style="color:' +
              (Math.abs(dVr) < 0.005 ? '#667085' : dVr > 0 ? CHANGE_INK.cut : '#17B26A') + '">' +
              (dVr > 0 ? '+' : '') + pctText(dVr, true) + '</div>') +
            '</div>') +
        /* This used to read "View cut point", because a cut detached the whole
           chain beyond it and an off-supply DT was not on the diagram to jump
           to. Since B1 it is -- drawn pale and marked off supply -- so the row
           goes to the DT itself, like every other row. */
        '<button type="button" data-act="report-goto:' + id + '" ' +
        'class="shrink-0 h-8 px-3 rounded border border-gray-300 text-sm font-medium ' +
        'text-gray-700 hover:bg-gray-100 whitespace-nowrap">View on diagram</button></li>';
    }).join('');

    /* This card was the only thing in the report capped at max-w-5xl, so it
       sat inset from the Affected feeders table it belongs to and read as a
       separate, lesser panel. It is the SAME list, opened -- it runs the full
       width of the report, flush with the table above it. */
    return '<div class="mt-4 bg-white rounded border border-gray-200 overflow-hidden">' +
      '<div class="px-6 py-4 flex items-start justify-between gap-4">' +
      '<div><div class="text-lg font-semibold text-gray-900">' + meta[0] + ' \u00b7 ' +
      esc(r.feeder.name) + ' <span class="text-gray-500 font-normal">(' + num(ids.length) + ')</span></div>' +
      '<div class="text-xs text-gray-500 mt-0.5">' + meta[2] + '</div></div>' +
      '<button type="button" data-act="report-list-close" class="shrink-0 h-8 px-3 rounded border ' +
      'border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-100">Close</button></div>' +
      (items ? '<ul>' + items + '</ul>'
             : '<div class="px-6 pb-5 text-md text-gray-500">Nothing to list.</div>') + '</div>';
  }

  /* Layers and Changes have no counterpart on live -- they are this build's,
     from the UX review. So they borrow live's OWN panel header shell (the asset
     panel's `flex flex-col shadow-lg p-4 gap-4` on white, title at
     text-lg font-semibold, lucide-x close) rather than inventing a third
     header, so they read as part of the same product. */
  function sidePanelHead(title, sub, actions) {
    return '<div class="flex flex-col shadow-lg p-4 gap-4 bg-white shrink-0">' +
      '<div class="flex justify-between items-center gap-3">' +
      '<div class="text-black text-lg font-semibold break-words min-w-0">' + esc(title) + '</div>' +
      '<button type="button" data-act="bar-close" class="shrink-0 cursor-pointer text-black">' +
      glyph('close') + '</button></div>' +
      '<div class="text-slate-600 text-base font-normal">' + esc(sub) + '</div>' +
      (actions ? '<div class="flex gap-2">' + actions + '</div>' : '') + '</div>';
  }

  /* C17: "Actions grouped by asset, numbered and described." The panel and
     the report's Grid Change Log are the same grouping, so it is done once. */
  function changesByAsset() {
    var order = [], byAsset = {};
    CHANGES.forEach(function (c, i) {
      var id = c.kind === 'cut' ? c.at : c.dt;
      if (!byAsset[id]) { byAsset[id] = []; order.push(id); }
      byAsset[id].push({ c: c, i: i });
    });
    return { order: order, byAsset: byAsset };
  }

  /* C16 and C17: "Changes are listed in the Grid Change Log, inside the
     report. The prototype keeps them in a separate panel." It is in the
     report now, where live keeps it. Read-only: Undo belongs to the panel and
     to the toolbar, not to a document someone is about to download. */
  function gridChangeLog() {
    var g = changesByAsset();
    if (!CHANGES.length) {
      return '<div class="text-sm text-gray-500">Nothing has been changed, so the Grid Change Log is empty.</div>';
    }
    var body = g.order.map(function (id) {
      var n = NODES[id] || {};
      var rows = g.byAsset[id].map(function (e, k) {
        var ink = e.c.kind === 'cut' ? CHANGE_INK.cut
          : e.c.kind === 'relink' ? CHANGE_INK.relink
          : e.c.kind === 'add' ? CHANGE_INK.added : CHANGE_INK.moved;
        var parts = changeLine(e.c);
        return '<tr class="border-t border-gray-100">' +
          '<td class="px-4 py-3 align-top w-10">' +
          '<span class="w-5 h-5 rounded grid place-items-center text-xs font-semibold" ' +
          'style="color:' + ink + ';background:' + ink + '1A">' + (k + 1) + '</span></td>' +
          '<td class="px-4 py-3 align-top text-sm font-semibold text-gray-900 whitespace-nowrap">' +
          esc(parts[0]) + '</td>' +
          '<td class="px-4 py-3 align-top text-sm text-gray-600">' + esc(parts[1]) + '</td></tr>';
      }).join('');
      return '<tbody><tr class="bg-gray-50 border-t border-gray-200">' +
        '<td colspan="3" class="px-4 py-2">' +
        '<span class="text-sm font-semibold text-gray-900">' + esc(n.name || 'Asset') + '</span> ' +
        '<span class="text-xs text-gray-500">' + (KIND[n.type] || 'Asset') + ' \u00b7 ' +
        num(g.byAsset[id].length) + (g.byAsset[id].length === 1 ? ' action' : ' actions') +
        '</span></td></tr>' + rows + '</tbody>';
    }).join('');
    return '<div class="rounded border border-gray-200 overflow-hidden"><table class="w-full">' +
      body + '</table></div>';
  }

  function changesPanel() {
    var g = changesByAsset(), order = g.order, byAsset = g.byAsset;

    var groups = order.map(function (id) {
      var n = NODES[id] || {};
      var rows = byAsset[id].map(function (e, k) {
        var ink = e.c.kind === 'cut' ? CHANGE_INK.cut : e.c.kind === 'relink' ? CHANGE_INK.relink : CHANGE_INK.moved;
        var parts = changeLine(e.c);
        /* A quieter row: the order number is a small tinted chip in the change's
           own colour rather than a filled circle, the kind and the detail sit on
           one line, and Undo is a ghost button that only comes forward on hover
           -- so the row reads as a record, not as a row of buttons. */
        return '<div class="group px-4 py-3 border-t border-gray-100 flex items-center gap-3 hover:bg-gray-25 transition-colors">' +
          '<span class="shrink-0 w-5 h-5 rounded grid place-items-center text-xs font-semibold" ' +
          'style="color:' + ink + ';background:' + ink + '1A">' + (k + 1) + '</span>' +
          '<div class="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-2">' +
          '<span class="text-sm font-semibold text-gray-900">' + esc(parts[0]) + '</span>' +
          '<span class="text-sm text-gray-500 break-words">' + esc(parts[1]) + '</span></div>' +
          '<button type="button" data-act="undo:' + e.i + '" ' +
          'class="shrink-0 h-7 px-2 rounded text-xs font-medium text-gray-400 ' +
          'hover:bg-gray-100 hover:text-gray-900 transition-colors">Undo</button>' +
          '</div>';
      }).join('');
      return '<div class="bg-white rounded border border-gray-200 overflow-hidden mb-3">' +
        '<button type="button" data-id="' + id + '" class="group w-full px-4 py-3 text-left flex items-center gap-2 hover:bg-gray-25 transition-colors">' +
        '<div class="min-w-0 flex-1">' +
        '<div class="text-sm font-semibold text-gray-900 truncate">' + esc(n.name || 'Asset') + '</div>' +
        '<div class="text-xs text-gray-500">' + (KIND[n.type] || 'Asset') + '</div></div>' +
        '<span class="shrink-0 h-5 px-1.5 rounded bg-gray-100 text-gray-600 text-xs font-semibold grid place-items-center">' +
        num(byAsset[id].length) + '</span>' +
        '<span class="shrink-0 text-gray-400 group-hover:text-gray-600">' + glyph('chevR') + '</span></button>' +
        rows + '</div>';
    }).join('');

    var acts = CHANGES.length
      ? '<button type="button" data-act="' + (affectedOnly ? 'affected-all' : 'affected-feeders') + '" ' +
        'class="shrink-0 h-9 px-3 rounded border text-sm font-medium transition-colors ' +
        (affectedOnly ? 'border-indigo-500 bg-indigo-25 text-indigo-500' : 'border-gray-300 text-gray-700 hover:bg-gray-100') +
        '">' + (affectedOnly ? 'Show all feeders' : 'Affected feeders') + '</button>' +
        '<button type="button" data-act="open-report" class="shrink-0 h-9 px-3 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">Report</button>'
      : '';
    return '<aside class="w-[480px] shrink-0 bg-white flex flex-col min-h-0 relative z-10 ' +
      'shadow-[0_0_12px_4px_rgba(112,121,143,0.12)]">' +
      sidePanelHead('Change log',
        (CHANGES.length ? num(CHANGES.length) + (CHANGES.length === 1 ? ' change on ' : ' changes on ') + num(order.length) +
          (order.length === 1 ? ' asset' : ' assets') : 'Nothing changed yet'), acts) +
      '<div class="flex-1 min-h-0 overflow-auto p-4">' +
      /* M9: "Missing: ... naming the simulation." The NAME was already here
         -- SCENARIO_NAME, live's own default "Untitled Simulation", shown on
         the title card over the canvas. What was missing is any way to CHANGE
         it. This box edits that same name; it does not introduce a second
         one, and the title card and the report both follow it. */
      /* M9: this was gated on CHANGES.length, so the scenario could not be
         named until it had already been changed -- the wrong way round. It
         stands whenever Edit Mode is on, and carries the description too, so
         either place can edit either field. */
      (EDIT
        ? '<div class="mb-4"><label for="sim-name" class="block text-sm font-medium text-gray-700 mb-1.5">Simulation name</label>' +
          '<input id="sim-name" autocomplete="off" value="' + esc(SCENARIO_NAME) + '" ' +
          'placeholder="Untitled Simulation" ' +
          'class="w-full h-11 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900"></div>' +
          '<div class="mb-4"><label for="sim-desc" class="block text-sm font-medium text-gray-700 mb-1.5">Description</label>' +
          '<textarea id="sim-desc" rows="2" placeholder="What this scenario tries, and why" ' +
          'class="w-full px-3 py-2 rounded border border-gray-300 bg-white text-sm text-gray-900">' +
          esc(SCENARIO_DESC) + '</textarea></div>'
        : '') +
      (groups || '<div class="text-sm text-gray-400">Turn on Edit Mode, pick a DT, then move, unlink or reconfigure it.</div>') +
      '</div></aside>';
  }

  /* M9: the step live opens Edit Mode with -- a MODAL, confirmed against the
     product on 30 Dec. It was built in the side panel first, on the reading
     that the comparison page only said "Edit Mode asks"; it says modal, so
     this is a modal.

     The shell is reportModal's, not a second one invented beside it: same
     overlay, same role="dialog" aria-modal, same backdrop. The backdrop and
     Escape SKIP rather than save, which is what dismissing a question means;
     a scenario nobody names keeps live's own "Untitled Simulation". */
  function nameModal() {
    return '<div class="fixed inset-0 z-50 flex items-center justify-center p-6" role="dialog" ' +
      'aria-modal="true" aria-labelledby="sim-ask-h">' +
      '<div data-act="simname-skip" class="absolute inset-0 bg-gray-900/40"></div>' +
      '<div class="relative w-full max-w-[520px] bg-white rounded border border-gray-200 ' +
      'shadow-[0_24px_48px_-12px_rgba(112,121,143,0.36)] flex flex-col overflow-hidden">' +
      '<div class="shrink-0 px-6 py-4 border-b border-gray-200">' +
      '<h1 id="sim-ask-h" class="text-xl font-semibold tracking-tight text-gray-900">Name this simulation</h1>' +
      '<div class="mt-0.5 text-sm text-gray-500">Give the scenario a name you will recognise in the report.</div>' +
      '</div>' +
      '<div class="px-6 py-5">' +
      '<div class="mb-4"><label for="sim-name-ask" class="block text-sm font-medium text-gray-700 mb-1.5">' +
      'Simulation name</label>' +
      '<input id="sim-name-ask" autocomplete="off" value="' + esc(SCENARIO_NAME) + '" ' +
      'placeholder="Untitled Simulation" ' +
      'class="w-full h-11 px-3 rounded border border-gray-300 bg-white text-sm text-gray-900"></div>' +
      '<div><label for="sim-desc-ask" class="block text-sm font-medium text-gray-700 mb-1.5">' +
      'Description</label>' +
      '<textarea id="sim-desc-ask" rows="3" ' +
      'placeholder="What this scenario tries, and why" ' +
      'class="w-full px-3 py-2 rounded border border-gray-300 bg-white text-sm text-gray-900">' +
      esc(SCENARIO_DESC) + '</textarea></div></div>' +
      '<div class="shrink-0 px-6 py-4 border-t border-gray-200 flex justify-end gap-2">' +
      '<button type="button" data-act="simname-skip" ' +
      'class="h-10 px-4 rounded border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-100">Skip</button>' +
      '<button type="button" data-act="simname-save" ' +
      'class="h-10 px-4 rounded bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">Save</button>' +
      '</div></div></div>';
  }

  /* Atmos's own Layers panel, ported from
     src/app/components/map/UnifiedMapControlBar.tsx: a 12/16 section head with
     a 14px indigo glyph and a 22px bordered close; a bordered search row with
     a 12px glyph and a 12px input; preset rows carrying a label over a muted
     description with a 12px check when active; then the toggles in a TWO
     COLUMN grid, each group headed by a 12px/700 uppercase .08em muted label,
     each row a bordered button that tints indigo-6% when on, with Atmos's
     22x12 switch and a 12px/500 label. Everything is 12px Figtree. The only
     departure is the radius: Atmos uses 6px, Electra is 4px throughout. */
  function layersPanel() {
    /* Atmos's ToggleSwitch, MapViewPage.tsx:3240 — 32x18, near-black when on */
    /* The name and tabindex are not decoration. A <label> wrapping a span
       names nothing -- labels name form controls, and this is a span -- so
       without aria-label all 29 switches announced only "switch, on". And a
       span takes no focus of its own, so the whole panel could not be reached
       by keyboard at all. The Enter/Space forwarder lower down already turns a
       key press on a non-button into a click, so tabindex is all that was
       missing to make them operable. */
    var sw = function (on, act, name) {
      return '<span data-act="' + act + '" role="switch" aria-checked="' + (on ? 'true' : 'false') +
        '" tabindex="0"' + (name ? ' aria-label="' + esc(name) + '"' : '') +
        ' class="shrink-0 cursor-pointer relative" style="width:32px;height:18px;border-radius:999px;' +
        'box-sizing:border-box;padding:2px;background:' + (on ? '#101828' : '#D0D5DD') +
        ';transition:background-color 140ms ease">' +
        '<span class="block" style="width:14px;height:14px;border-radius:50%;background:#fff;' +
        'box-shadow:0 1px 2px rgba(16,24,40,0.2);transition:transform 140ms ease;transform:translateX(' +
        (on ? '14px' : '0px') + ')"></span></span>';
    };

    /* the 28x28 glyph tile Atmos puts at the head of every layer row */
    var tile = function (inner) {
      return '<span class="shrink-0 grid place-items-center" style="width:28px;height:28px;' +
        'border-radius:4px;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,0.04), 0 2px 4px rgba(112,121,143,0.10)">' + inner + '</span>';
    };
    /* These 14px marks carried four stroke widths between them -- 1.4,
       1.5, 1.6 and 1.8 -- in one set, on one panel. They are 1.5 now.
       The module's own glyphs are a uniform 2, which reads heavy at
       14px, so this set keeps its own lighter weight; what it could not
       keep is four of them. The 2.5 below is the legend's dashed line
       sample, a rule rather than a glyph, and stays. */
    var svg = function (body) {
      return '<svg width="14" height="14" viewBox="0 0 14 14" fill="none">' + body + '</svg>';
    };
    var MARK = {
      pole: svg('<path d="M7 1.5V12.5" stroke="#475467" stroke-width="1.5" stroke-linecap="round"/>' +
                '<path d="M3.5 4H10.5" stroke="#475467" stroke-width="1.5" stroke-linecap="round"/>'),
      dt: svg('<rect x="2" y="3.5" width="10" height="7" rx="1.5" stroke="#475467" stroke-width="1.5"/>' +
              '<path d="M4.5 10.5V12M9.5 10.5V12" stroke="#475467" stroke-width="1.5" stroke-linecap="round"/>'),
      colour: svg('<path d="M2 4H12" stroke="#6172F3" stroke-width="1.5" stroke-linecap="round"/>' +
                  '<path d="M2 7H12" stroke="#17B26A" stroke-width="1.5" stroke-linecap="round"/>' +
                  '<path d="M2 10H12" stroke="#F79009" stroke-width="1.5" stroke-linecap="round"/>'),
      name: '<span style="font-size:12px;font-weight:700;color:#475467;line-height:1">Aa</span>',
      span: svg('<path d="M1.5 7H4.5M6 7H8M9.5 7H12.5" stroke="#475467" stroke-width="1.5" stroke-linecap="round"/>'),
      badge: svg('<rect x="1.5" y="4.5" width="11" height="5" rx="2.5" fill="#F79009"/>'),
      expand: svg('<path d="M5 3L9 7L5 11" stroke="#475467" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>')
    };

    /* one layer row — label on the left, switch on the right, as Atmos has it.
       The shape is Atmos's; the spacing was not. These rows carried a 10px gap
       and 7px of vertical padding, which is off the 4-grid the rest of the
       module keeps and off EDGE's own scale, where neither 10 nor 7 appears.
       12 and 8 put the row at 44px, inside EDGE's 40-48 for a nav row. Live
       has no Layers panel at all, so no match is broken by this. */
    var row = function (label, on, act, mark) {
      return '<label class="flex items-center cursor-pointer" style="gap:12px;padding:8px 0">' +
        tile(mark || '') +
        '<span class="flex-1 min-w-0 truncate" style="font-size:12px;font-weight:500;color:#101828">' +
        label + '</span>' + sw(on, act, label) + '</label>';
    };

    /* one section — a card with its own master toggle */
    var card = function (title, rows, master, mact) {
      if (!rows) return '';
      return '<div style="background:#fff;border:1px solid #EAECF0;border-radius:4px;' +
        'box-shadow:0 1px 2px rgba(16,24,40,0.04), 0 4px 12px rgba(112,121,143,0.10);margin-bottom:12px;overflow:hidden">' +
        '<div class="flex items-center" style="gap:8px;padding:12px">' +
        '<span class="flex-1 min-w-0" style="font-size:14px;font-weight:700;color:#101828">' + title + '</span>' +
        (mact ? sw(!!master, mact, 'All of ' + title) : '') + '</div>' +
        '<div style="border-top:1px solid #EAECF0;padding:6px 12px 8px">' + rows + '</div></div>';
    };

    var q = layerQ.toLowerCase();
    var keep = function (t) { return !q || t.toLowerCase().indexOf(q) >= 0; };

    var fids = allFeeders();
    var feederRows = fids.map(function (id) { return NODES[id]; })
      .filter(function (n) { return n && keep(n.name); })
      .map(function (n) {
        return row(esc(n.name), fOn(n.id), 'lyr-f:' + n.id,
          '<span style="width:14px;height:3px;border-radius:999px;background:var(--sld-conductor)"></span>');
      }).join('');
    var anyFeeder = fids.some(function (id) { return fOn(id); });

    var assetRows = [['Poles', tOn('pole'), 'lyr-t:pole', MARK.pole],
                     ['DTs', tOn('dist_substation'), 'lyr-t:dist_substation', MARK.dt]]
      .filter(function (r) { return keep(r[0]); })
      .map(function (r) { return row(r[0], r[1], r[2], r[3]); }).join('');

    var styleRows = [['Feeder names', LAYERS.fnames, 'lyr-fn', MARK.name],
                     ['Conductor and span', LAYERS.spans, 'lyr-spans', MARK.span]]
      .filter(function (r) { return keep(r[0]); })
      .map(function (r) { return row(r[0], r[1], r[2], r[3]); }).join('');

    var labelRows = [['Voltage badges', LAYERS.badge, 'lyr-badge', MARK.badge],
                     ['Expand controls', LAYERS.expand, 'lyr-expand', MARK.expand]]
      .filter(function (r) { return keep(r[0]); })
      .map(function (r) { return row(r[0], r[1], r[2], r[3]); }).join('');

    /* the legends stay — they answer the review — as rows without a switch */
    var key = function (mark, label) {
      return '<div class="flex items-center" style="gap:12px;padding:8px 0">' + tile(mark) +
        '<span class="flex-1 min-w-0" style="font-size:12px;font-weight:500;color:#101828">' + label + '</span></div>';
    };
    var dash = function (ink, d) {
      return '<svg width="14" height="14" viewBox="0 0 14 14"><line x1="1" y1="7" x2="13" y2="7" stroke="' +
        ink + '" stroke-width="2.5"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/></svg>';
    };
    var changeKeys = [['New connection', dash(CHANGE_INK.relink, '5 4')],
                      ['Was here · old connection', dash(CHANGE_INK.ghost, '4 4')],
                      ['Cut · off supply', dash(CHANGE_INK.cut, '5 4')],
                      ['Moved asset', '<span style="width:14px;height:9px;border-radius:4px;border:2px solid ' + CHANGE_INK.moved + '"></span>'],
                      ['Edited asset', '<span style="width:14px;height:9px;border-radius:4px;border:2px solid ' + CHANGE_INK.edited + '"></span>'],
                      ['Added asset', '<span style="width:14px;height:9px;border-radius:4px;border:2px solid ' + CHANGE_INK.added + '"></span>']]
      .filter(function (k) { return keep(k[0]); })
      .map(function (k) { return key(k[1], k[0]); }).join('');
    var bandKeys = [['Under ' + VR_WARN + '%', '#17B26A'], [VR_WARN + '–' + VR_BAD + '%', '#F79009'],
                    ['Over ' + VR_BAD + '%', '#F04438']]
      .filter(function (k) { return keep(k[0]); })
      .map(function (k) {
        return key('<span style="width:10px;height:10px;border-radius:50%;background:' + k[1] + '"></span>', k[0]);
      }).join('');

    /* Atmos's FilterChip, MapViewPage.tsx:3262 */
    var chip = function (label, act, on) {
      return '<button type="button" data-act="' + act + '" style="font-size:12px;font-weight:' +
        (on ? '600' : '500') + ';padding:4px 8px;height:24px;border-radius:4px;box-sizing:border-box;' +
        (on ? 'border:1.5px solid #101828;background:rgba(16,24,40,0.06);color:#101828'
            : 'border:1px solid #EAECF0;background:transparent;color:#475467') + '">' + label + '</button>';
    };

    return '<aside class="shrink-0 flex flex-col min-h-0" style="width:360px;box-sizing:content-box;' +
      'background:#fff;border-left:1px solid #EAECF0;border-radius:4px;' +
      'box-shadow:0 4px 12px rgba(112,121,143,0.12)">' +

      /* header */
      '<div class="shrink-0 flex items-start justify-between" style="gap:12px;padding:16px 12px;' +
      'border-bottom:1px solid #EAECF0">' +
      '<div class="min-w-0">' +
      '<div style="font-size:14px;font-weight:700;color:#101828">Layers</div>' +
      '<div style="font-size:12px;color:#475467">Toggle a whole section, a preset, or one layer</div></div>' +
      '<button type="button" data-act="bar-close" aria-label="Close" ' +
      'class="shrink-0 grid place-items-center" style="width:28px;height:28px;border-radius:4px;' +
      'border:1px solid #EAECF0;background:#fff;color:#475467">' +
      '<svg width="14" height="14" viewBox="0 0 14 14" fill="none">' +
      '<path d="M3 3L11 11M11 3L3 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
      '</button></div>' +

      '<div class="flex-1 min-h-0 overflow-y-auto" style="padding:12px">' +

      /* presets as 999-radius pills */
      (q ? '' : '<div style="font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;' +
        'color:#475467;margin-bottom:8px">Presets</div>' +
        '<div class="flex flex-wrap" style="gap:8px;margin-bottom:16px">' +
        PRESETS.map(function (p, i) {
          var on = presetOn(p[1]);
          return '<button type="button" data-act="lyr-p:' + i + '" title="' + esc(p[2] || '') + '" ' +
            'style="padding:6px 12px;border-radius:999px;font-size:12px;font-weight:600;box-sizing:border-box;' +
            (on ? 'border:1.5px solid #101828;background:rgba(16,24,40,0.06);color:#101828'
                : 'border:1px solid #EAECF0;background:transparent;color:#475467') + '">' + p[0] + '</button>';
        }).join('') + '</div>') +

      /* search */
      '<div class="flex items-center" style="gap:8px;padding:8px 12px;border:1px solid #EAECF0;' +
      'border-radius:4px;background:#fff;margin-bottom:12px">' +
      '<span class="shrink-0" style="width:14px;height:14px;color:#475467">' +
      '<svg width="14" height="14" viewBox="0 0 14 14" fill="none">' +
      '<circle cx="6" cy="6" r="4.2" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M9.2 9.2L12.5 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span>' +
      '<input id="lyr-q" type="search" value="' + esc(layerQ) + '" placeholder="Search layers" ' +
      'class="w-full border-0 outline-none bg-transparent" ' +
      'style="font-size:12px;color:#101828"></div>' +

      card('Feeders', feederRows, anyFeeder, 'lyr-m:feeders') +
      card('Assets', assetRows, tOn('pole') || tOn('dist_substation'), 'lyr-m:assets') +
      card('Styling', styleRows, LAYERS.fnames || LAYERS.spans, 'lyr-m:styling') +
      card('Labels', labelRows, LAYERS.badge || LAYERS.expand, 'lyr-m:labels') +
      (q ? '' : card('Changes', changeKeys)) +
      (q ? '' : card('Voltage drop · ' + runShort() + (runStale() ? ' · behind the scenario' : ''), bandKeys)) +

      (q ? '' : '<div style="font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;' +
        'color:#475467;margin-bottom:8px">Expand</div>' +
        '<div class="flex flex-wrap" style="gap:8px">' +
        chip('Collapse All', 'lyr-collapse') + chip('To Pole Level', 'lyr-expand-poles') +
        chip('Everything', 'lyr-expand-all') + '</div>') +

      '</div></aside>';
  }

  // every descendant feeder of a node, switches ignored
  function kidsAll(n) {
    return (n.children || []).map(function (k) { return NODES[k]; }).filter(Boolean);
  }

  function popover(body, wide) {
    var w = wide === true ? 'w-[520px]' : (wide || 'min-w-[200px]');
    /* The camera bar floats between the tool bar and these menus, so a menu
       opening at the old mb-6 ran straight through it. The offset clears the
       bar's band (bottom 92 + 52 tall) with room to spare. */
    return '<div class="absolute left-1/2 -translate-x-1/2 bottom-full mb-[76px] z-40 bg-white rounded shadow-lg border border-gray-200 overflow-hidden ' +
      w + '">' + body + '</div>';
  }

  /* Live's share menu is NOT the move menu's row: no divider, no 40px icon
     box. It is `flex flex-col py-2` holding `px-4 py-2 gap-6` rows with a
     16px icon, a text-sm font-medium gray-700 label -- and Print Line View
     disabled, at opacity-50 / cursor-not-allowed in gray-400. */
  /* LIVE-POLE-DT-SPEC records Move Tools as a POPOVER of two rows, Move and
     Recenter View, with this exact row shape -- and the build had no menu at
     all: bar-move lit the tool and opened nothing. The spec's own table lists
     three of the five tools as popovers and this was the missing one.
     Move is the resting mode rather than an action, so its row shows which
     mode is current and clicking it closes the menu, confirming it. It is not
     a dead row: bar-move toggles the menu shut. Recenter View does the same
     thing the camera bar's Reset view does, which is live's arrangement --
     live keeps Recenter in both places. */
  function moveMenu() {
    var row = function (label, icon, act, active) {
      return '<button type="button" data-act="' + act + '" ' +
        'class="flex w-full items-center gap-3 p-2 text-left transition-colors ' +
        (active ? 'bg-indigo-50' : 'hover:bg-gray-50') + '">' +
        '<span class="shrink-0 w-10 h-10 grid place-items-center [&>svg]:size-5 text-slate-900">' +
        glyph(icon) + '</span>' +
        '<span class="text-sm font-semibold text-slate-900">' + label + '</span></button>';
    };
    return popover('<div class="flex flex-col">' +
      row('Move', 'navigate', 'bar-move', !EDIT) +
      '<div class="h-px w-full bg-slate-100"></div>' +
      row('Recenter View', 'cbReset', 'recenter', false) + '</div>');
  }

  function shareMenu() {
    /* These were clickable <div>s, so neither row could be reached by keyboard
       at all -- not a styling nicety but the difference between the menu
       working and not working without a mouse. Buttons carry the same classes,
       so nothing moves; the disabled row uses the real disabled attribute, the
       way analyticMenu's tabs already do. */
    var row = function (label, icon, act, off) {
      return '<button type="button"' + (off ? ' disabled' : ' data-act="' + act + '"') +
        ' class="w-full text-left flex items-center justify-between px-4 py-2 gap-6 ' +
        (off ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-100') + '">' +
        '<div class="flex items-center gap-3">' +
        '<span class="shrink-0 [&>svg]:size-4 ' + (off ? 'text-gray-400' : 'text-gray-600') + '">' + glyph(icon) + '</span>' +
        '<span class="text-sm font-medium whitespace-nowrap ' +
        (off ? 'text-gray-400' : 'text-gray-700') + '">' + label + '</span></div></button>';
    };
    return popover('<div class="flex flex-col py-2">' +
      row(lineShared === 'copied' ? 'Link copied' : 'Share Line View',
          'shareArrow', 'share-url') +
      row('Print Line View', 'printer', '', true) +
      (lineShared && lineShared !== 'copied'
        ? '<div class="px-4 pt-2 pb-1 border-t border-gray-200 mt-2">' +
          '<div class="text-xs text-gray-700 mb-1">Your browser would not let the page use ' +
          'the clipboard. Here is the link:</div>' +
          '<input readonly value="' + esc(lineShared) + '" ' +
          'class="w-full h-9 px-2 rounded border border-gray-300 bg-white text-xs text-gray-900" ' +
          'onfocus="this.select()"></div>'
        : '') + '</div>', 'w-[280px]');
  }

  function analyticMenu() {
    /* Live's badge: a bordered chip, text-xs font-medium slate-600, used both
       for "Comming Soon" on the Monitoring tab and for each mode's method. */
    var badge = function (t) {
      return '<span class="inline-flex items-center border border-gray-200 bg-white px-2.5 py-0.5 ' +
        'text-xs font-medium text-slate-600 leading-4 rounded">' + t + '</span>';
    };

    /* Live stacks the tabs in a LEFT RAIL beside the content, not in a row
       above it; the active tab carries its glyph on an indigo-500 tile. */
    var tab = function (label, on, soon) {
      return '<button type="button" ' + (soon ? 'disabled ' : '') +
        'class="w-full rounded-none p-4 flex items-center gap-2 justify-start text-sm font-medium ' +
        'whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none ' +
        (on ? 'bg-indigo-50 text-gray-900' : 'text-gray-900 hover:bg-gray-50') + '">' +
        '<span class="flex p-1 justify-center items-center rounded ' +
        (on ? 'bg-indigo-500 text-white' : 'text-gray-900') + '">' + glyph('bolt4') + '</span>' +
        '<span class="text-sm font-medium">' + label + '</span>' +
        (soon ? badge('Comming Soon') : '') + '</button>';
    };

    /* Live's mode row: a 16px bolt, then the title with the METHOD AS A BADGE
       beside it, then the blurb. No rule between rows; the hover is indigo-50. */
    var mode = function (act, title, method, blurb, extra) {
      return '<button type="button" data-act="' + act + '" class="flex flex-row w-full text-left ' +
        'border border-transparent transition-colors cursor-pointer hover:bg-indigo-50 p-2 gap-3">' +
        '<span class="text-black mt-0.5 flex-shrink-0">' + glyph('bolt4') + '</span>' +
        '<div class="flex flex-col flex-1">' +
        '<div class="flex flex-row items-center gap-2">' +
        '<span class="text-sm font-medium text-gray-900 whitespace-normal break-words">' + title + '</span>' +
        badge(method) + '</div>' +
        '<span class="text-sm text-gray-500 mt-0.5">' + blurb + '</span>' +
        (extra || '') + '</div></button>';
    };

    /* review, Medium: "The date chip gives no hint whether meter data exists
       for that time." So the day and slot are chosen here, slots with no data
       are disabled, and the coverage is stated before the run. */
    var days = meterDays(), day = lfDay || days[days.length - 1];
    var fids = feeders11();
    var slotRow = SLOTS.map(function (sl) {
      var cov = coverageFor(fids, day, sl);
      var dead = cov.withData === 0;
      return '<button type="button" ' + (dead ? 'disabled ' : 'data-act="lf-slot:' + sl + '" ') +
        'class="h-8 px-3 rounded border text-sm font-medium ' +
        (dead ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
              : lfSlot === sl ? 'border-indigo-500 bg-indigo-25 text-indigo-500'
              : 'border-gray-300 text-gray-700 hover:bg-gray-100') + '">' + sl +
        (dead ? ' · no data' : '') + '</button>';
    }).join('');
    var dayRow = days.slice(-7).map(function (d) {
      var any = SLOTS.some(function (sl) { return coverageFor(fids, d, sl).withData > 0; });
      return '<button type="button" ' + (any ? 'data-act="lf-day:' + d + '" ' : 'disabled ') +
        'class="h-8 px-2 rounded border text-xs font-medium ' +
        (!any ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
              : day === d ? 'border-indigo-500 bg-indigo-25 text-indigo-500'
              : 'border-gray-300 text-gray-700 hover:bg-gray-100') + '">' + d.slice(5) + '</button>';
    }).join('');
    var cov = coverageFor(fids, day, lfSlot);
    var picker = '<div class="px-4 py-3 border-t border-gray-200 bg-white">' +
      '<div class="text-xs font-semibold text-gray-500 mb-1.5">Day</div>' +
      '<div class="flex flex-wrap gap-1.5 mb-3">' + dayRow + '</div>' +
      '<div class="text-xs font-semibold text-gray-500 mb-1.5">Time</div>' +
      '<div class="flex flex-wrap gap-1.5">' + slotRow + '</div>' +
      '<div class="text-sm mt-3 ' + (cov.withData ? 'text-gray-600' : 'text-gray-400') + '">' +
      (cov.withData
        ? 'Meter data for ' + num(cov.withData) + ' of ' + num(cov.feeders) + ' feeders, ' + cov.avgPct + '% of DTs reporting'
        : 'No meter data at this time. Pick another slot.') + '</div></div>';

    return popover(
      '<div class="px-4 py-2 flex flex-col">' +
      '<span class="font-semibold text-xl">SLD Modes</span>' +
      '<span class="text-md text-gray-500">Select an analysis to run</span></div>' +
      '<div class="flex flex-row w-full">' +
      '<div class="flex flex-col justify-start items-start p-2 border-t border-gray-300 w-fit shrink-0">' +
      tab('Analytics', true) + tab('Monitoring', false, true) + '</div>' +
      '<div class="flex flex-col w-full border-t border-l border-gray-300 ' +
      'overflow-y-auto overflow-x-hidden min-w-[350px] p-2">' +
      /* Step one is live's own list, and nothing else: picking a mode is not
         the same question as choosing the window to run it over. */
      /* C15: picking a mode RUNS it. The day and time still exist, because
         "show how much meter data exists" was an approved finding, but they
         sit under the Load Flow result as something to change and re-run --
         not as a step standing between the user and a first figure. */
      /* Live's wording, verbatim -- "Comming Soon" above is live's own typo,
         not one to correct here. */
      mode('run-vr', 'Voltage Regulation', 'KVA - Length Method',
        'Displays voltage levels across grid nodes to catch deviations and violations.') +
      mode('run-lf', 'Load Flow', 'Backward-Forward Sweep',
        'Performs steady-state analysis of voltage, current, real and reactive power in the grid.') +
      (RUN && RUN.kind === 'lf' ? picker : '') +
      (RUN ? '<div class="px-4 py-3 border-t border-gray-200 flex items-center justify-between gap-3">' +
        '<span class="text-sm text-gray-600">Showing ' + esc(runShort()) +
        (runSkipped() ? '<br><span class="text-warn-700">' + esc(runSkipped()) + '</span>' : '') +
        (runStale() ? '<br><span class="text-warn-700">Changed since this run \u00b7 run it again</span>' : '') +
        '</span>' +
        '<button type="button" data-act="run-clear" class="h-8 px-3 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-100">Clear</button></div>' : '') +
      '</div></div>',
      /* live's analytic popover has no fixed width: the left rail is w-fit and
         the right pane min-w-[350px], so the card sizes to its content */
      'w-auto');
  }

  /* C15: "The toolbar then shows Variable Selection, Compare Metrics and
     Report. The prototype's toolbar shows none of these three." */
  var METRIC_VARS = [
    ['drop', 'Voltage drop', 'The drop at every node, in the three bands'],
    ['current', 'Section current', 'What each span carries against its conductor'],
    ['none', 'None', 'Keep the run, paint nothing']
  ];

  function variableMenu() {
    var rows = METRIC_VARS.map(function (v) {
      var on = metricVar === v[0];
      return '<button type="button" data-act="metric-var:' + v[0] + '" ' +
        'class="w-full text-left px-3 py-2 rounded hover:bg-gray-50 flex items-start gap-2' +
        (on ? ' bg-indigo-25' : '') + '">' +
        '<span class="shrink-0 mt-1 w-2 h-2 rounded-full" style="background:' +
        (on ? '#6172F3' : '#D0D5DD') + '"></span>' +
        '<span class="min-w-0"><span class="block text-sm font-medium text-gray-900">' + esc(v[1]) +
        '</span><span class="block text-xs text-gray-500">' + esc(v[2]) + '</span></span></button>';
    }).join('');
    return popover(
      '<div class="px-4 py-3 border-b border-gray-200">' +
      '<div class="text-sm font-semibold text-gray-900">Variable Selection</div>' +
      '<div class="text-xs text-gray-500">What the drawing paints from ' + esc(runShort()) + '</div></div>' +
      '<div class="p-2">' + rows + '</div>', 'w-[320px]');
  }

  function toolbar() {
    /* The Network View used to get the camera bar only: its grid is dense, so
       a second bar floated over the cards and covered a card's Show footer.
       Muktai's call, 7 Dec 2026: put the dock there too. The footer problem is
       solved where it belongs -- networkGrid() now reserves the stack's own
       height at the bottom of the grid, so no card can end underneath it.
       A DEPARTURE FROM LIVE, which shows no bar on that page at all. */
    /* feedback 3, Medium: "The greyed-out Line View icon gives no reason,
       even on hover." The bar always had a hover tooltip -- but a disabled
       tool carried `pointer-events-none`, so hovering one fired nothing and
       the user was left with a grey icon and no explanation. The class is
       gone (a disabled tool has no data-act, so it was never clickable
       anyway) and the tooltip takes a REASON, shown under the label. */
    var tool = function (label, act, icon, state, menu, why) {
      // state: 'on' | 'off' | 'disabled'
      var cls = state === 'on' ? 'bg-indigo-500 text-white'
        : state === 'disabled' ? 'opacity-50 text-gray-700 cursor-default'
        : 'hover:bg-gray-100 text-gray-700';
      var tip = state === 'disabled' && why
        ? esc(label) + '<span class="block font-normal text-gray-300">' + esc(why) + '</span>'
        : esc(label);
      var btn = '<div ' + (state === 'disabled' ? '' : 'data-act="' + act + '" ') +
        'class="cursor-pointer rounded size-10 grid place-items-center relative group ' + cls + '">' +
        '<span class="absolute left-1/2 -translate-x-1/2 -top-2 -translate-y-full whitespace-nowrap rounded bg-gray-900 text-white text-xs leading-4 px-2 py-1 text-center opacity-0 transition-opacity duration-[140ms] pointer-events-none group-hover:opacity-100">' +
        tip + '</span>' + glyph(icon) + '</div>';
      return menu ? '<div class="relative inline-block">' + btn + menu + '</div>' : btn;
    };
    var rule = '<div class="shrink-0" style="width:1px;height:28px;background:#EAECF0;margin:0 2px"></div>';
    /* Exactly ONE tool is lit, always. Move Tools used to be hardcoded on, so
       it stayed lit underneath whatever else was open. It is the resting
       state now: whatever the bar has open wins, then Edit Mode, then Move. */
    var lit = litTool();
    var on = function (k) { return lit === k ? 'on' : 'off'; };
    /* Every tool but Move needs a line to act on, and the jurisdiction page
       has none: its panels are all built behind `isSld`. So the dock keeps all
       SEVEN slots there and disables six, rather than showing a short bar that
       changes width and position the moment you open a substation. The dock
       stays put and lights up as you go deeper, which is what makes it read as
       one control rather than two. 'Line View' is already disabled everywhere,
       so the pattern is the build's own. */
    var deep = view === 'sld' || view === 'l2';
    var dim = function (state) { return deep ? state : 'disabled'; };
    /* the one reason all six share on the jurisdiction page */
    var shallow = deep ? '' : 'Open a substation first';
    var tools =
      tool('Move Tools', 'bar-move', 'navigate', on('move'),
           barTab === 'move' ? moveMenu() : '') +
      tool('Share Line View', 'bar-share', 'share', dim(on('share')), deep && barTab === 'share' ? shareMenu() : '', shallow) +
      tool('Line View', '', 'dataflow', 'disabled', '', 'You are already on it') + rule +
      tool('Edit Mode', 'bar-edit', 'bezier', dim(on('edit')), '', shallow) +
      /* C3: live's Undo and Redo, shown while Edit Mode is on -- the toolbar
         they belong to. Each is disabled with a reason when its stack is
         empty, the pattern the dock already uses for Line View. */
      (EDIT
        ? tool('Undo', CHANGES.length ? 'undo-last' : '', 'undo',
               CHANGES.length ? 'off' : 'disabled', '', 'nothing to undo') +
          tool('Redo', REDO.length ? 'redo-last' : '', 'redo',
               REDO.length ? 'off' : 'disabled', '', 'nothing to redo')
        : '') +
      tool('Change log', 'bar-changes', 'clipboard', dim(on('changes')), '', shallow) +
      tool('Analytic Tools', 'bar-analytic', 'indent', dim(on('analytic')), deep && barTab === 'analytic' ? analyticMenu() : '', shallow) +
      /* C15: the three controls live shows once an analysis has been run, and
         only then -- before a run there is no variable to pick, nothing to
         compare and no report to open. */
      (deep && RUN
        ? rule +
          tool('Variable Selection', 'bar-variable', 'variable', on('variable'),
               barTab === 'variable' ? variableMenu() : '') +
          tool(compareOn ? 'Compare Metrics \u00b7 on' : 'Compare Metrics', 'compare-toggle',
               'compare', compareOn ? 'on' : 'off') +
          tool('Report', 'open-report', 'report', 'off')
        : '') +
      /* the rule only where there is a group to separate: before a run the
         bar is exactly the bar it has always been */
      (deep && RUN ? rule : '') +
      tool('Layers', 'bar-layers', 'layers', dim(on('layers')), '', shallow);
    /* Atmos's floating toolbar, MapViewPage.tsx:1008 -- 8px padding round a
       40px button, so the card stands 56 high, and a 4px gap between. */
    /* 8px between the two bars, the same gap both bars use between their own
       buttons, set inline so it does not depend on a utility class. */
    return '<div class="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 inline-flex flex-col justify-center items-center" style="gap:8px">' +
      (lit === 'move' ? cameraBar(false) : '') +
      '<div class="inline-flex justify-center items-center bg-white" ' +
      'style="gap:8px;border-radius:4px;padding:8px;' +
      'box-shadow:0 12px 28px rgba(108,116,137,0.12), 0 0 0 1px rgba(16,24,40,0.04)">' +
      tools + '</div></div>';
  }

  /* --- the asset side panel: Electra's three tabs, Electra's field list,
         and its icon-only action row. --- */
  /* --- THE ASSET PANEL, rebuilt 30 Nov to live's own markup, read off
         /app/analytics/line/substation/... with a feeder selected:

           panel   w-[480px], bg-white, shadow 0 0 12px 4px rgba(112,121,143,.12)
           header  p-4 gap-4; name text-lg font-semibold with a lucide-x;
                   under it "33kV · Feeder" in text-slate-600 text-base
           tabs    a full-width segmented control in a gray-50 strip, 3 equal
                   tabs, active one white with a soft shadow. They are anchors
                   that SCROLL to a section, not swaps — every section is in one
                   scrolling body, so that is how it behaves here too
           body    a rounded gray-200 card; a section is a title block
                   (text-gray-600 text-xs font-semibold, border-b pb-2 mb-4)
                   over fields, each border-b pb-4 with the label
                   (text-gray-800 text-sm) ABOVE the value
                   (text-black text-sm font-semibold)
         The old two-column rows were not live's at all. --- */
  var TABS = [['General', 'general'], ['Tech', 'tech'], ['Connections', 'connections']];
  /* The conductor the feeder's run is mostly built from. sizeConductors()
     already set one per pole from the load it carries, so this reads that
     rather than inventing a feeder-level wire that could contradict it. */
  /* A feeder's Power Rating was NA. It is not a figure to invent beside the
     conductor that decides it: this is the run's thermal capacity, root-3 x
     line voltage x the trunk conductor's ampacity, so it cannot contradict
     the Wire row directly above it. */
  function lineCapacity(n, cond) {
    var kv = Number(n.voltage || n.incoming_voltage || 0);
    var amp = (CONDUCTORS.filter(function (c) { return c[0] === cond; })[0] || [])[1];
    if (!kv || !amp) return null;
    return Math.round(Math.sqrt(3) * kv * amp / 1000) * 1000;
  }

  function trunkConductor(f) {
    var tally = {}, best = null;
    (function walk(x) {
      kidsAll(x).forEach(function (k) {
        if (k.type === 'pole' && k.conductor) {
          tally[k.conductor] = (tally[k.conductor] || 0) + 1;
          if (!best || tally[k.conductor] > tally[best]) best = k.conductor;
        }
        walk(k);
      });
    })(f);
    return best;
  }

  /* Travel is the length of the feeder's own route, so it is the spans its
     poles already carry added up -- not a new number. */
  function routeKm(f) {
    var m = 0;
    (function walk(x) {
      kidsAll(x).forEach(function (k) {
        if (k.type === 'pole') m += Number(k.span_length) || 0;
        walk(k);
      });
    })(f);
    return m ? (m / 1000).toFixed(2) + ' km' : null;
  }

  var panelTab = 'General';
  var KIND = { substation: 'Substation', feeder: 'Feeder', pole: 'Pole', dist_substation: 'DT' };

  function field(k, v) {
    return '<div class="border-b border-gray-200 pb-4 flex flex-col gap-2 last:border-0 last:pb-0">' +
      '<div class="text-gray-800 text-sm font-normal">' + k + '</div>' +
      '<div class="text-black text-sm font-semibold">' +
      (v == null || v === '' ? 'NA' : esc(String(v))) + '</div></div>';
  }

  function section(title, body) {
    return '<div><div class="border-b border-gray-200 pb-2 mb-4">' +
      '<div class="text-gray-600 text-xs font-semibold">' + title + '</div></div>' +
      '<div class="flex flex-col gap-4">' + body + '</div></div>';
  }

  function panelCard(id, body) {
    return '<div id="' + id + '" class="flex flex-col gap-4 rounded border border-gray-200 bg-white px-4 py-4">' +
      body + '</div>';
  }

  /* Live heads each section of the panel body with an indigo-50 8x8 tile
     carrying an indigo-600 16px glyph, then the title in
     `text-gray-900 text-base font-semibold`, and only then the white card.
     The build had no such header at all. Icons are live's own:
     info-square, cpu-chip-02, link-04. */
  function panelSection(id, icon, title, body) {
    return '<section class="flex flex-col gap-4">' +
      '<div class="flex gap-3 items-center">' +
      '<div class="bg-indigo-50 rounded w-8 h-8 flex items-center justify-center text-indigo-600">' +
      glyph(icon) + '</div>' +
      '<h3 class="text-gray-900 text-base font-semibold">' + title + '</h3></div>' +
      panelCard(id, body) + '</section>';
  }

  /* live's Device Details rows: name, a dimmed count, and a chevron */
  function devRow(label, n) {
    return '<div class="border-b border-gray-200 pb-6 last:border-0 last:pb-0 flex items-center justify-between cursor-pointer">' +
      '<div><span class="text-black text-sm font-semibold">' + label + '</span>' +
      '<span class="text-gray-400 text-sm font-normal"> (' +
      (n < 10 ? '0' + n : String(n)) + ')</span></div>' +
      '<div class="text-gray-400">' + glyph('chevR') + '</div></div>';
  }

  function panel() {
    if (!selected) return '';
    var n = NODES[selected];
    if (!n) return '';
    /* live writes these without a space: "11kV", "415V" */
    var volt = function (v) { return v == null || v === '' ? null : (Number(v) >= 1000 ? kv(v).replace(' ', '') : v + 'V'); };
    var fdr = n.feeder && NODES[n.feeder] ? NODES[n.feeder] : null;
    var root = n.id === PROPS.substation_id;

    /* THE PANEL BODY — read field by field off live on 1 Dec 2026 with a
       feeder, a pole and a DT selected in turn. Live's blocks and their
       titles differ by asset type; the build had one shape for everything.

         feeder  General: Asset ID, Feeder Code, Incoming Asset
                 Maintenance: Ground Clearance, Crossing, Joints
                 Tech Specification: Voltage, Power Rating, Feeder Type,
                                     Phase, Wire, Travel
                 Device Details: Poles / DTs / RMUs, each with a count
         pole    General: Geo, Asset ID, Code, Incoming Asset
                 Other Details: Commission Year
                 Tech Specification: Incoming Voltage, Power Rating, Phase
         DT      General: Geo, Asset ID, DT Code, Incoming Asset,
                          Incoming Feeder
                 Other Details: No. of Consumer Meter, DT Mounting, DT Type,
                          Dist Substation Ownership, Commission Year,
                          Capacity simulation%
                 Tech Specification: Incoming Voltage, Outgoing Voltage,
                          Power Rating, Phase, Type of Area,
                          Phase Configuration, Load Percentage
         all     Upstream Assets: Substation, DRE

       The review's "open on rating, phase and load rather than coordinates"
       stays as a Summary block ahead of live's own — live has no Summary tab,
       so keeping the chrome exact and keeping the ask meant a block, not a
       tab. It is the one addition here. */
    var isF = n.type === 'feeder', isDT = n.type === 'dist_substation',
        isPole = n.type === 'pole';

    var rating = n.power_rating
      ? (n.type === 'substation' ? mva(n.power_rating) : kva(n.power_rating)) : null;

    /* A pole's panel used to carry no conductor and no span at all, though
       both are on the node and both are what the analysis sweeps. And the
       run's own figures for this asset -- what it carries, its drop, its
       headroom -- were reachable only from the pole-pick card. They belong
       here, where the asset is being read. */
    var hasSpan = isPole || isDT;
    var nvr = RUN && RUN.out.byNode ? RUN.out.byNode[n.id] : null;
    var ncar = RUN && RUN.out.byCarried ? RUN.out.byCarried[n.id] : null;
    var nspan = RUN && RUN.out.bySpan ? RUN.out.bySpan[n.id] : null;
    var nhr = headroomAt(n.id);

    /* NA earns its place when a field APPLIES to this asset and the data is
       simply absent. It does not when the field cannot apply at all: a pole
       has no kVA rating and no load percentage, so those rows could only ever
       read NA, and a pole was showing nine of them against a DT's none.
       Worse, power_rating and phase each drew TWO rows on a pole -- once here
       and once in its Tech Specification, which is live's own placement for
       them -- so the panel said NA twice for one missing value.
       So these four are rendered by type, the way Service drop, Carrying and
       Incoming Feeder in this same block already are. What stays NA is
       everything a pole genuinely has and this fixture has not filled, which
       is a data question, not a layout one. */
    var summary = section('Summary',
      (isDT || n.type === 'substation' ? field('Rating', rating) : '') +
      (isDT ? field('Phase', n.phase ? n.phase + ' Phase' : null) : '') +
      (isDT ? field('Load Percentage', effLoadPct(n)) : '') +
      (hasSpan ? field(isDT ? 'Service drop' : 'Conductor and span',
        (n.conductor || '\u2014') + ' \u00b7 ' + (n.span_length || 50) + ' m' +
        (nspan ? ' \u00b7 rated ' + nspan.rating + ' A' : '')) : '') +
      (RUN && hasSpan
        ? field('Carrying', ncar ? kva(Math.round(ncar / 1000) * 1000) +
            (nspan ? ' \u00b7 ' + amps(nspan.amps) +
              (nspan.pct > 100 ? ' (over its conductor)' : '') : '') : null) +
          field('Voltage drop here', pctText(nvr, true)) +
          field('Headroom to ' + VR_BAD + '%', nhr == null ? null : nhr.toFixed(1) + ' %')
        : '') +
      /* a substation sits above the feeders, so it has many and not one */
      (n.type === 'substation' ? '' : field('Feeder', fdr ? fdr.name : (isF ? n.name : null))) +
      (isDT || isPole
        ? field('Parent Pole', n.parent && NODES[n.parent] && NODES[n.parent].type === 'pole'
            ? NODES[n.parent].name : null)
        : ''));

    var genBlock = isF
      ? section('General',
          field('Asset ID', n.internal_id) +
          field('Feeder Code', n.asset_code) +
          field('Incoming Asset', n.parent && NODES[n.parent] ? NODES[n.parent].name : null))
      : section('General',
          field('Geo', n.lat ? Number(n.lat).toFixed(6) + ', ' + Number(n.lng).toFixed(6) : null) +
          field('Asset ID', n.internal_id) +
          field(isDT ? 'DT Code' : n.type === 'substation' ? 'Substation Code' : 'Code', n.asset_code) +
          field('Incoming Asset', n.parent && NODES[n.parent] ? NODES[n.parent].name : null) +
          (isDT ? field('Incoming Feeder', fdr ? fdr.name : null) : ''));

    var secondBlock = isF
      ? section('Maintenance',
          field('Ground Clearance', n.ground_clearance ? n.ground_clearance + ' m' : null) +
          field('Crossing', n.crossing) + field('Joints', n.joints))
      : isDT
        ? section('Other Details',
            /* the fixture models a consumer count on every DT; this field
               was hardcoded null, so a figure that existed read as NA */
            field('No. of Consumer Meter', n.consumers) +
            field('DT Mounting', n.mounting) + field('DT Type', n.dt_type) +
            field('Dist Substation Ownership', n.ownership) +
            field('Commission Year', n.commission_year) +
            /* live's own label, and it reads like a mis-transcription. The
               figure is the DT's loading against its rating under whatever
               scenario is current, so it is derived, not a second invention
               that could disagree with Load Percentage. */
            field('Capacity simulation%', effLoadPct(n) + '%'))
        : section('Other Details', field('Commission Year', n.commission_year));

    var general = panelSection('sld-asset-general', 'secGeneral', 'General',
      summary + genBlock + secondBlock);

    var techFields = isF
      ? field('Voltage', volt(n.voltage || n.incoming_voltage)) +
        field('Power Rating', rating || kva(lineCapacity(n, trunkConductor(n)))) +
        field('Feeder Type', n.feeder_type) +
        /* An HT distribution feeder is three-phase; the model records phase on
           the DT, not the feeder, so this is stated rather than stored. */
        field('Phase', n.phase ? n.phase + ' Phase' : '3 Phase') +
        /* the conductor most of its own poles carry, not a new draw */
        field('Wire', n.conductor || trunkConductor(n)) + field('Travel', routeKm(n))
      : isPole
        /* live's pole Tech Specification is these THREE and no more. Wire and
           Span Length were two rows live does not have -- the same fault the
           DT panel had on 30 Dec with its metering rows and Consumer Class.
           Nothing is lost: finding 10 (no conductor type or length) is
           answered by the Summary's "Conductor and span" row, which is where
           the DT keeps its "Service drop" too. */
        /* A pole carries its feeder's voltage and its phase; neither is
           stored on the pole, and neither should be written there -- adding a
           DT reads pole.incoming_voltage and would inherit 33 kV instead of
           the 11 kV a DT steps down from. So both are STATED from the feeder
           here, which is exactly what the feeder's own branch above does with
           its phase and for the same reason.
           Power Rating is left as it is. The other four were either the
           feeder's to lend or the pole's own identity; this one depends on
           what live means by a pole's rating -- the span's thermal capacity,
           the structure, or nothing -- and no capture says which. Inventing a
           reading would be worse than the NA. */
        ? field('Incoming Voltage',
            volt(n.incoming_voltage || n.voltage || (fdr ? (fdr.voltage || fdr.incoming_voltage) : null))) +
          field('Power Rating', rating) +
          field('Phase', n.phase ? n.phase + ' Phase'
            : (fdr && fdr.phase ? fdr.phase + ' Phase' : '3 Phase'))
        : n.type === 'substation'
        /* A substation was falling through to the DT's branch, so it read NA
           for Phase, Phase Configuration, Type of Area and Load Percentage --
           four rows a substation cannot have -- while the fixture's own
           substation fields, the busbars and the fencing and the feeder
           counts, were never shown at all. This branch states what a
           substation IS. The feeder counts are READ off the node, not
           recomputed: countUnder() already ran over every substation when the
           tree was built, and it writes its results back onto the node, so
           calling it again here would put a mutation inside a render.
           No capture of live covers this panel, so the ROWS here are ours;
           every VALUE is the fixture's own. That is recorded in the spec. */
        ? field('Incoming Voltage', volt(n.incoming_voltage)) +
          field('Outgoing Voltage', volt(n.outgoing_voltage)) +
          field('Power Rating', rating) +
          field('Busbars', n.num_busbars) +
          field('Incoming Feeders', n.num_incoming_feeders) +
          field('Outgoing Feeders',
            (n.num_33kv_feeder == null && n.num_11kv_feeder == null)
              ? null : (n.num_33kv_feeder || 0) + (n.num_11kv_feeder || 0)) +
          field('Fencing', n.fencing == null ? null : (n.fencing ? 'Yes' : 'No'))
        : field('Incoming Voltage', volt(n.incoming_voltage || n.voltage)) +
          field('Outgoing Voltage', volt(n.outgoing_voltage)) +
          field('Power Rating', rating) +
          field('Phase', n.phase ? n.phase + ' Phase' : null) +
          field('Type of Area', n.area_type) +
          /* derived from the DT's own phase rather than generated a second
             time: a 3-phase DT takes all three, a 1-phase one takes the
             connection the edit form already records */
          field('Phase Configuration',
                n.phase === '3' ? 'R-Y-B' : (n.phase_connection || null)) +
          field('Load Percentage', isDT ? effLoadPct(n) : null);

    var devices = '';
    if (isF) {
      var under = { pole: 0, dist_substation: 0 };
      (function walk(x) {
        kidsAll(x).forEach(function (k) {
          if (under[k.type] != null) under[k.type]++;
          walk(k);
        });
      })(n);
      devices = section('Device Details',
        devRow('Poles', under.pole) + devRow('DTs', under.dist_substation) + devRow('RMUs', 0));
    }

    var tech = panelSection('sld-asset-tech', 'secTech', 'Tech Details',
      section('Tech Specification', techFields) + devices);

    var conns = panelSection('sld-asset-connections', 'secConn', 'Connections',
      section('Upstream Assets',
        field('Substation', fdr && NODES[fdr.parent] ? NODES[fdr.parent].name
          : (n.parent && NODES[n.parent] ? NODES[n.parent].name : null)) +
        field('DRE', fdr && fdr.dre ? fdr.dre : (n.dre ? n.dre : 'None'))));

    /* This strip looks like tabs and is not. Live's panel puts all three
       sections in ONE scrolling body and the strip scrolls to them with
       scrollspy, which this build matches. The markup said otherwise: each
       item was a <button role="tab" aria-controls="..."> wrapped in an <a>,
       so a screen reader was promised three tab panels that do not exist --
       the sections are real elements but all three are on screen at once,
       which is the one thing a tabpanel cannot be. Nesting a button inside an
       anchor is also not valid HTML, and tabindex="-1" on that anchor took
       the wrong element out of the tab order.
       It is what it behaves like now: links to sections, in a nav, with
       aria-current on the one you are at. Same look, same scrollspy. */
    var tabs = TABS.map(function (t) {
      var on = panelTab === t[0];
      return '<a href="#sld-asset-' + t[1] + '" data-tab="' + t[0] + '"' +
        (on ? ' aria-current="true"' : '') +
        ' class="w-full h-9 px-3 py-2 rounded text-sm font-semibold transition-colors ' +
        'flex items-center justify-center no-underline ' +
        (on ? 'text-gray-900' : 'text-gray-500 hover:bg-gray-50') + '" style="background:#fff' +
        (on ? ';box-shadow:0 1px 2px rgba(16,24,40,0.06), 0 2px 8px rgba(112,121,143,0.16)' : '') +
        '">' + t[0] + '</a>';
    }).join('');

    /* review, Medium: "The preview does not say what will be cut off: no count
       or list of the DTs that will lose supply." So the Unlink button says it
       before you press it. */
    var editRow = '';
    if (EDIT && pickFor === n.id) editRow = pickCard();
    var mc = n.type === 'dist_substation' ? moveChange(n.id) : null;
    if (mc) editRow += miniMap(mc);
    if (EDIT && (n.type === 'dist_substation' || n.type === 'pole')) {
      var cutAt = n.type === 'pole' ? n : NODES[n.parent];
      var nxt = cutAt ? nextPole(cutAt) : null;
      var lose = nxt ? dtsLost(nxt.id) : 0;
      /* These controls used to sit loose on the panel's grey, which read as
         floating. They now live in one white card, like every other block in
         the panel, and every control is 4px -- the app's own radius. */
      /* M10 kept a card with "Move to another pole" and "Unlink after X"
         because neither had an icon of its own. Both now do -- Detach then
         Link IS live's move, and a line is selected on the drawing and
         detached from the Line card -- so the stopgap is gone rather than
         sitting above live's own controls saying the same thing twice. */

      /* feedback 5, Medium: "The kVA is not shown. There is no list of the
         DTs. There is no confirm step. One click unlinks at once." Unlinking
         strands real customers, so it is the one edit in the panel that now
         asks first -- and the question is answered with the figures, not with
         a count alone. */
      if (nxt && cutConfirm === cutAt.id) {
        var lostIds = dtsLostIds(nxt.id);
        var lostKva = lostIds.reduce(function (a, id) {
          return a + (Number((NODES[id] || {}).power_rating) || 0);
        }, 0);
        var SHOW = 6;
        var names = lostIds.slice(0, SHOW).map(function (id) {
          var d = NODES[id] || {};
          return '<li class="flex items-center justify-between gap-3 py-1">' +
            '<span class="truncate text-gray-700">' + esc(d.name || '\u2014') + '</span>' +
            '<span class="shrink-0 tabular-nums text-gray-500">' + esc(kva(d.power_rating)) + '</span></li>';
        }).join('');
        var more = lostIds.length > SHOW
          ? '<li class="py-1 text-gray-500">and ' + num(lostIds.length - SHOW) + ' more</li>' : '';
        /* the confirm is its own card now that the stopgap it used to sit
           inside is gone; it is still what answers "no confirm step" */
        editRow += '<div class="rounded border p-4" style="border-color:' + CHANGE_INK.cut + '22;' +
          'background:#FFFBFA">' +
          '<div class="text-sm font-semibold text-gray-900">Unlink after ' + esc(cutAt.name) + '?</div>' +
          '<div class="mt-1 text-sm text-gray-700">' + num(lostIds.length) + ' DTs lose supply \u00b7 ' +
          esc(kva(lostKva)) + ' in all.</div>' +
          '<ul class="mt-2 text-sm" style="max-height:132px;overflow:auto">' + names + more + '</ul>' +
          '<div class="mt-3 flex gap-2">' +
          '<button type="button" data-act="edit-cut-go" class="h-9 px-3 rounded text-sm font-medium text-white" ' +
          'style="background:' + CHANGE_INK.cut + '">Unlink</button>' +
          '<button type="button" data-act="edit-cut-cancel" class="h-9 px-3 rounded border border-gray-300 ' +
          'text-sm font-medium text-gray-700 hover:bg-gray-100">Cancel</button></div></div>';
      }

      /* M10: the two rows of chips that saved on click are gone. Rating and
         phase are set in live's form, opened from the Edit icon above the
         tabs, and saved with Submit. */
      /* M10: "An extra Edit card with Move and Unlink still sits below the
         icons." Live has no such card -- its five icons are the whole action
         row, and as of the Detach/Link and Line work they cover both. */
      if (SPANSEL) editRow += lineCard(n);
      if (ADDFLOW) editRow += addCard(n);
      if (DTFORM && DTFORM.id === n.id) {
        editRow += DTFORM.line ? lineForm(n)
          : DTFORM.solar ? solarForm(n)
          : DTFORM.pole ? poleForm(n) : dtForm(n);
      }
    }

    /* live gives a Substation one action here: View in SLD */
    var acts = n.type === 'substation'
      ? '<button type="button" data-act="l2-open" title="View in SLD" ' +
        'class="h-10 w-10 rounded border border-gray-300 text-gray-900 grid place-items-center hover:bg-gray-100">' +
        glyph('panel') + '</button>'
      /* M10: live's five icons sit on the DT panel in Edit Mode */
      : (EDIT && n.type === 'dist_substation') ? dtActions(n)
      : (EDIT && n.type === 'pole') ? poleActions(n)
      : '';

    /* Live's panel carries NO left border: it is lifted off the canvas with
       shadow-[0_0_12px_4px_rgba(112,121,143,0.12)] (read off live 7 Dec 2026).
       This build had a gray-300 rule instead, which reads as a seam. */
    return '<aside class="w-[480px] shrink-0 bg-white flex flex-col min-h-0 relative z-10 ' +
      'shadow-[0_0_12px_4px_rgba(112,121,143,0.12)]">' +
      /* B7. "Submit cannot be reached on a laptop screen." This block holds
         the action icons, the pick card and the edit form, and it was
         shrink-0 with no overflow, so a form taller than the panel simply
         ran off the bottom: Submit and the fifth pole in Move to another
         pole were unreachable at 1470x801. It now takes at most 70% of the
         panel and scrolls inside that, leaving the tabs and the asset's own
         fields below it reachable as before. */
      '<div class="flex flex-col shadow-lg p-4 gap-4 shrink-0 ' +
      'max-h-[70%] overflow-y-auto overflow-x-hidden">' +
      '<div class="flex justify-between items-center gap-3">' +
      '<h2 class="text-black text-lg font-semibold break-words min-w-0">' + esc(n.name) + '</h2>' +
      '<button type="button" data-act="close-panel" aria-label="Close panel" ' +
      'class="shrink-0 cursor-pointer text-black">' +
      glyph('close') + '</button></div>' +
      /* live's subtitle carries the voltage only for a feeder; a pole reads
         "Pole" and a DT "DT", with no voltage in front */
      '<div class="text-slate-600 text-base font-normal">' +
      (n.type === 'feeder' && (n.voltage || n.incoming_voltage)
        ? kv(n.voltage || n.incoming_voltage).replace(' ', '') + ' \u00b7 ' : '') +
      (KIND[n.type] || 'Asset') + '</div>' +
      (acts ? '<div class="flex gap-2">' + acts + '</div>' : '') + editRow + '</div>' +
      '<div class="px-4 pt-3 pb-3 bg-white shrink-0">' +
      /* The strip itself is plain white with NOTHING on it -- no fill, no
         shadow, no rule. The panel behind it is white too, so anything here
         reads as a grey band. The ACTIVE tab carries the only mark, and it is
         inline rather than an arbitrary Tailwind class so it cannot silently
         fail to generate. */
      '<nav aria-label="Asset details" ' +
      'class="flex flex-row p-1 rounded gap-1" style="background:#fff">' +
      tabs + '</nav></div>' +
      '<div id="sld-asset-panel-content" class="flex-1 min-h-0 overflow-x-hidden overflow-y-auto px-4 py-6 flex flex-col gap-6">' +
      general + tech + conns + '</div></aside>';
  }

  /* ===================================================================
     6. MOUNT
     =================================================================== */
  function render() {
    /* The report is no longer a view of its own: the drawing stays where it
       was and the report opens OVER it, nearly full screen, with a close. */
    var reportOpen = view === 'report';
    var under = reportOpen ? (reportFrom || 'sld') : view;
    var isSld = under === 'sld';
    /* One h1 for the screen. It is sr-only because live's header carries no
       visible title -- the jurisdiction picker sits where one would go -- and
       inventing a visible heading would depart from live to serve a
       screen reader. */
    var h1 = under === 'sld' ? 'Line View'
      : under === 'l2' ? 'Substation SLD'
      : under === 'report' ? 'Simulations Report' : 'Network View';
    document.getElementById('app').innerHTML =
      sidebar() +
      '<div class="flex-1 min-w-0 flex flex-col relative">' +
      '<h1 class="sr-only">' + h1 + '</h1>' + header(under) +
      '<div class="flex-1 relative flex min-h-0">' +
      '<div id="canvas" role="application" aria-label="' + h1 +
      ' diagram" class="flex-1 relative ' +
      'overflow-hidden pz-host ' + (under === 'l2' ? 'l2-grid' : 'bg-light-indigo') + '">' +
      '<div id="pz" class="pz absolute left-0 top-0">' +
      (under === 'l2' ? renderL2() : isSld ? renderCanvas() : networkGrid()) + '</div>' +
      /* the camera bar is a row of the dock's column on every view now */
      (under === 'l2' ? l2TitleCard() : isSld ? simChip() : '') + toolbar() + '</div>' +
      (isSld ? (barTab === 'layers' ? layersPanel() : barTab === 'changes' ? changesPanel()
        : barTab ? '' : panel())
        : under === 'l2' ? panel() : '') +
      '</div></div>' + (reportOpen ? reportModal() : '') + (NAMEMODAL ? nameModal() : '');
    sizeGrid();
    applyCam();
    if (focusId) { centreOn(focusId); focusId = null; }
  }

  // the jurisdiction grid is `w-fit` inside the canvas, so it wraps at its width
  function sizeGrid() {
    if (view !== 'network') return;
    var c = document.getElementById('canvas'), pz = document.getElementById('pz');
    if (c && pz && c.clientWidth) pz.style.width = c.clientWidth + 'px';
  }

  /* M8: "The page is movable today, and can be dragged until the screen is
     empty." Nothing held the camera, so a drag could push the whole drawing
     past the edge and leave the user on blank paper with no way back but the
     reset button. The clamp lives here rather than in the drag handler
     because every way the camera moves -- drag, wheel, the camera buttons,
     and holdInPlace -- ends up in applyCam, and a clamp in one of them would
     have left the others able to do it.

     It only stops the drawing LEAVING. Panning anywhere that keeps a corner
     of it on screen is untouched, so this takes nothing away.

     M8 also asks the larger question -- whether the landing page should be
     movable at all, and what a better first look would be. That is a design
     decision, not a defect, and it is not answered here. */
  var KEEP_ON_SCREEN = 80;
  function camTransform() {
    return 'translate(' + cam.x + 'px,' + cam.y + 'px) scale(' + cam.k + ')';
  }
  /* M8: "It can still be dragged until the screen is empty" and "the two
     toolbars now cover part of the cards".

     Both are the same defect. The landing page is a page of CARDS, and it was
     panned by the rule written for the DIAGRAM -- keep 80px of it on screen
     and otherwise let it go anywhere. So the cards could be dragged almost
     off, and dragging up slid them under the dock, which the resting layout
     had carefully reserved room for.

     The diagram keeps the loose rule: it is bigger than any screen and the
     user is navigating inside it. The card page is bounded by its own
     CONTENT: pan inside it when it overflows, and stay put when it does not.
     The bottom bound counts the dock in, so no card can hide beneath it. */
  var DOCK_RESERVE = 136;            // tools 56 + gap 8 + camera 52 + 20 off the floor

  var GRID_TOP = 24;                 // the inset recenter() rests the grid at

  function clampGrid(el, c) {
    var cw = c.clientWidth, ch = c.clientHeight;
    var w = el.scrollWidth * cam.k, h = el.scrollHeight * cam.k;
    var minX, maxX, minY, maxY;
    if (w <= cw) {
      /* narrower than the canvas: it sits centred, where recenter() puts it,
         and there is nothing to pan to */
      minX = maxX = Math.max(0, (cw - w) / 2);
    } else { minX = cw - w; maxX = 0; }
    if (h <= ch - DOCK_RESERVE) { minY = maxY = GRID_TOP; }
    else { minY = ch - DOCK_RESERVE - h; maxY = GRID_TOP; }
    var nx = Math.max(minX, Math.min(maxX, cam.x));
    var ny = Math.max(minY, Math.min(maxY, cam.y));
    if (nx !== cam.x || ny !== cam.y) { cam.x = nx; cam.y = ny; return true; }
    return false;
  }

  function applyCam() {
    var el = document.getElementById('pz');
    if (el) {
      el.style.transform = camTransform();
      var c = document.getElementById('canvas');
      if (c && c.clientWidth) {
        if (view === 'network') {
          if (clampGrid(el, c)) el.style.transform = camTransform();
        } else {
        var r = el.getBoundingClientRect(), cr = c.getBoundingClientRect(), K = KEEP_ON_SCREEN;
        var dx = 0, dy = 0;
        if (r.width && r.height) {
          if (r.right < cr.left + K) dx = (cr.left + K) - r.right;
          else if (r.left > cr.right - K) dx = (cr.right - K) - r.left;
          if (r.bottom < cr.top + K) dy = (cr.top + K) - r.bottom;
          else if (r.top > cr.bottom - K) dy = (cr.bottom - K) - r.top;
        }
        if (dx || dy) { cam.x += dx; cam.y += dy; el.style.transform = camTransform(); }
        }
      }
    }
    var z = document.getElementById('zoomLbl');
    if (z) z.textContent = Math.round(cam.k * 100) + '%';
    /* P2: zooming only moves the camera, so the cards would keep whatever
       form they were drawn in. Redraw once, when the scale actually crosses
       the compact threshold -- not on every wheel tick. Setting the flag
       BEFORE the redraw is what stops the render -> applyCam -> render loop:
       the nested call sees no change left to make. */
    if (view === 'sld') {
      var want = compactNow();
      if (want !== COMPACT_SHOWN) { COMPACT_SHOWN = want; render(); }
    }
  }
  var COMPACT_SHOWN = null;

  // the svg's own origin is the viewBox min, so screen = (world − vb) · k + cam
  /* M1 again. Expanding deliberately does not refit the camera -- a refit on
     every toggle used to shrink the cards to hairlines. That was safe while
     only one feeder could be open, because the drawing stayed about the same
     size. Now that two can be, opening the second grows the drawing downward
     and lands it off the bottom of the screen.

     Refitting is still wrong. What is right is to expand IN PLACE: hold the
     node you clicked exactly where it was on screen and let the drawing grow
     around it. The zoom never moves, and the thing you just opened is always
     where you were already looking. */
  function laidAt(id) {
    for (var i = 0; i < LAID.length; i++) {
      if (LAID[i].node && LAID[i].node.id === id) return LAID[i];
    }
    return null;
  }
  function screenOf(it) {
    if (!it || !BOUNDS) return null;
    return [cam.x + (it.x - (BOUNDS.x0 - 100)) * cam.k,
            cam.y + (it.y - (BOUNDS.y0 - 50)) * cam.k];
  }
  /* run fn (which re-lays out), then shift the camera so `id` has not moved */
  function holdInPlace(id, fn) {
    var was = screenOf(laidAt(id));
    fn();
    if (!was) return;
    var now = screenOf(laidAt(id));
    if (!now) return;
    cam.x += was[0] - now[0];
    cam.y += was[1] - now[1];
    applyCam();
  }

  function recenter() {
    var c = document.getElementById('canvas');
    if (!c || !c.clientWidth) return;
    if (view === 'l2') {
      var svg = document.querySelector('#pz svg');
      if (!svg) return;
      var w = +svg.getAttribute('width'), h = +svg.getAttribute('height');
      cam.k = Math.max(0.08, Math.min(1, Math.min((c.clientWidth - 80) / w, (c.clientHeight - 80) / h)));
      cam.x = (c.clientWidth - w * cam.k) / 2;
      cam.y = (c.clientHeight - h * cam.k) / 2;
      applyCam();
      return;
    }
    if (view === 'network') {
      var pz = document.getElementById('pz');
      if (!pz) return;
      pz.style.width = '';
      var gw = pz.scrollWidth, gh = pz.scrollHeight;
      cam.k = Math.max(0.08, Math.min(1, Math.min((c.clientWidth - 48) / gw, (c.clientHeight - 48) / gh)));
      cam.x = Math.max(0, (c.clientWidth - gw * cam.k) / 2);
      cam.y = 24;
      applyCam();
      return;
    }
    if (!BOUNDS) return;
    var padX = 120, padY = 80;
    var w = (BOUNDS.x1 - BOUNDS.x0) + padX * 2, h = (BOUNDS.y1 - BOUNDS.y0) + padY * 2;
    /* feedback 2, High: "With both feeders open, the cards become too small to
       read." The fit had the same 0.04 floor as manual zoom, so opening a
       second feeder simply shrank everything until it fitted -- at 0.04 a DT
       card is 11px wide and its 20px name is under one pixel. A single feeder
       fits at about 0.37, so the automatic fit stops at 0.3: below that the
       name is under 6px and the card has stopped being a card. Past that the
       drawing overflows and is PANNED to rather than crushed. Manual zoom is
       untouched -- the user can still pull back to 0.04 to see the shape. */
    var FIT_MIN_K = 0.3;
    var fit = Math.min(c.clientWidth / w, c.clientHeight / h);
    cam.k = Math.max(FIT_MIN_K, Math.min(1, fit));
    var vbx = BOUNDS.x0 - 100, vby = BOUNDS.y0 - 50;
    /* When it no longer fits, start at the feeder head rather than the middle
       of a drawing whose edges are both off screen. */
    if (fit < FIT_MIN_K) {
      cam.x = padX - (BOUNDS.x0 - vbx) * cam.k;
      cam.y = padY - (BOUNDS.y0 - vby) * cam.k;
      applyCam();
      return;
    }
    cam.x = c.clientWidth / 2 - (((BOUNDS.x0 + BOUNDS.x1) / 2) - vbx) * cam.k;
    var drawn = (BOUNDS.y1 - BOUNDS.y0) * cam.k;
    var topGap = drawn + padY * 2 < c.clientHeight ? (c.clientHeight - drawn) / 2 : padY;
    cam.y = topGap - (BOUNDS.y0 - vby) * cam.k;
    applyCam();
  }

  // the View panel's zoom holds the canvas centre, as wheel zoom holds the pointer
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

  function goto(v) {
    view = v;
    selected = null;
    /* 'Summary' is not one of the three tabs, so setting it here left the
       strip with NOTHING selected -- three identical items and no state,
       which is most of why the strip read as a grey band. The General tab
       owns the Summary block, so General is the resting tab. */
    panelTab = 'General';
    if (v === 'sld') { PROPS.shown_nodes = [PROPS.substation_id]; jsel = jurisOfLive(); }
    jurOpen = false; jsOpen = null; jsQuery = '';
    cam.x = 0; cam.y = 0; cam.k = 1;
    render();
    if (v === 'sld') requestAnimationFrame(function () { recenter(); setTimeout(recenter, 120); });
  }

  /* Escape closes the report, as it should close any dialog */
  document.addEventListener('keydown', function (e) {
    /* the naming modal sits over everything, so it answers Escape first --
       as a skip, which is what dismissing a question means */
    if (e.key === 'Escape' && NAMEMODAL) {
      SCENARIO_ASKED = true; NAMEMODAL = false; render(); return;
    }
    if (e.key === 'Escape' && view === 'report') {
      view = reportFrom || 'sld'; reportFrom = null; reportList = null; render();
      return;
    }
    /* The same rule reaches the things the bar and the header open. Only the
       search field and the bar's own menus are dismissed here, innermost
       first; the layers and changes panels are NOT, because they stand in for
       the side panel rather than floating over the drawing, and Escape does
       not put a panel away.
       Outside-click dismissal is deliberately NOT added with it: whether
       clicking the drawing should shut an open menu is a question about
       live's behaviour that no capture answers, and guessing it would change
       how the canvas responds. Escape cannot fire by accident, so it is safe
       to add on its own. It is on the capture list. */
    if (e.key !== 'Escape') return;
    if (jurOpen) { jurOpen = false; jsOpen = null; jsQuery = ''; render(); return; }
    if (findOpen) { findOpen = false; findQ = ''; findAll = null; render(); return; }
    if (barTab === 'move' || barTab === 'share' || barTab === 'analytic' ||
        barTab === 'variable') {
      barTab = null; lineShared = null; render();
    }
  });

  /* Keyboard reach: a card carries role=button, so Enter and Space must do
     what a click does. Everything downstream is already delegated off click,
     so forwarding here covers selection, toggles and actions alike. */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var t = e.target;
    if (!t || !t.closest) return;
    /* real buttons and links already do this themselves */
    if (t.closest('button, a, input, select, textarea')) return;
    /* data-act belongs here too: the layer switches are spans carrying one,
       so they could be focused but not operated -- Enter did nothing. Real
       buttons and links returned above, so this only reaches the elements
       that have no key behaviour of their own. */
    var card = t.closest('[data-id], [data-toggle], [data-pcol], [data-act]');
    if (!card) return;
    e.preventDefault();
    card.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });

  document.addEventListener('click', function (e) {
    var t = e.target;
    /* M7: Show opens whichever substation the card is for. It used to be one
       flag with no name on it, so every card that had it opened Bansur. */
    var oss = t.closest('[data-open-ss]');
    if (oss) { openSubstation(oss.getAttribute('data-open-ss')); return; }
    /* C22: live selects the line itself and detaches from there. The span is
       named by its far end, so selecting it also selects that asset, and the
       Line card above the panel carries From, To and Detach. */
    var sp = t.closest('[data-span]');
    if (sp) {
      var sid = sp.getAttribute('data-span');
      SPANSEL = SPANSEL === sid ? null : sid;
      if (SPANSEL) { selected = sid; cutConfirm = null; }
      render();
      return;
    }
    var pcol = t.closest('[data-pcol]');
    if (pcol) {
      var pid = pcol.getAttribute('data-pcol');
      holdInPlace(pid, function () {
        if (COLLAPSED[pid]) delete COLLAPSED[pid]; else COLLAPSED[pid] = 1;
        render();
      });
      return;
    }
    var tog = t.closest('[data-toggle]');
    if (tog) {
      var nid = tog.getAttribute('data-toggle');
      var was0 = screenOf(laidAt(nid));
      var i = PROPS.shown_nodes.indexOf(nid);
      /* M1: "Opening one feeder by hand closes the other." The build shut
         every other feeder whenever one was opened, so the drawing could not
         fan out across eleven lines -- but it also meant two feeders could
         never be compared by hand, which is the thing the comment asks for.
         A feeder opens without closing anything. What keeps the drawing
         manageable is the other half of M1: every split point now has its own
         toggle, so depth is opened a branch at a time rather than all or
         nothing, and the fit stops at a legible zoom instead of shrinking to
         hold whatever is open. */
      if (i >= 0) {
        PROPS.shown_nodes.splice(i, 1);
        /* collapsing a node collapses what hung off it, or reopening it
           would spring the whole branch back in one go */
        PROPS.shown_nodes = PROPS.shown_nodes.filter(function (k) {
          for (var n = NODES[k]; n && n.parent; n = NODES[n.parent]) {
            if (n.parent === nid) return false;
          }
          return true;
        });
      } else PROPS.shown_nodes.push(nid);
      render();
      if (was0) {
        var now0 = screenOf(laidAt(nid));
        if (now0) { cam.x += was0[0] - now0[0]; cam.y += was0[1] - now0[1]; applyCam(); }
      }
      return;
    }
    var jsv = t.closest('[data-jsval]');
    if (jsv) {
      var bits = jsv.getAttribute('data-jsval').split('|');
      var order = JS_FIELDS.map(function (f) { return f[0]; });
      var at = order.indexOf(bits[0]);
      jsel[bits[0]] = bits[1];
      order.slice(at + 1).forEach(function (k) { jsel[k] = ''; });   // a wider pick clears the narrower ones
      jsOpen = null; jsQuery = '';
      render(); return;
    }
    var jsb = t.closest('[data-js]');
    if (jsb) {
      var k2 = jsb.getAttribute('data-js');
      jsOpen = jsOpen === k2 ? null : k2; jsQuery = '';
      render();
      var q = document.getElementById('js-q');
      if (q) q.focus();
      return;
    }
    var tab = t.closest('[data-tab]');
    if (tab) {
      panelTab = tab.getAttribute('data-tab');
      var sec = document.getElementById('sld-asset-' + panelTab.toLowerCase());
      render();
      var s2 = document.getElementById('sld-asset-' + panelTab.toLowerCase());
      if (s2) s2.scrollIntoView({ block: 'start' });
      return;
    }
    var act = t.closest('[data-act]');
    if (act) {
      var a = act.getAttribute('data-act');
      if (a === 'l2-open') { l2Id = selected; view = 'l2'; barTab = null; cam.x = 0; cam.y = 0; cam.k = 1; render(); fitSoon(); }
      else if (a === 'l2-back') { view = 'sld'; l2Id = null; render(); fitSoon(); }
      else if (a === 'find-open') { findOpen = true; render(); var fq = document.getElementById('find-q'); if (fq) fq.focus(); }
      else if (a === 'find-close') { findOpen = false; findQ = ''; findAll = null; render(); }
      else if (a.indexOf('find-all:') === 0) { findAll = a.slice(9) || null; render(); }
      else if (a === 'recenter') recenter();
      else if (a === 'bar-move') { barTab = barTab === 'move' ? null : 'move'; render(); }
      else if (a === 'bar-share') {
        barTab = barTab === 'share' ? null : 'share'; lineShared = null; render();
      }
      else if (a === 'bar-analytic') { barTab = barTab === 'analytic' ? null : 'analytic'; render(); }
      else if (a === 'bar-variable') { barTab = barTab === 'variable' ? null : 'variable'; render(); }
      else if (a === 'bar-layers') { barTab = barTab === 'layers' ? null : 'layers'; render(); }
      else if (a.indexOf('lyr-m:') === 0) {
        var grp = a.slice(6);
        if (grp === 'feeders') {
          var ids = allFeeders(); var any = ids.some(function (i) { return fOn(i); });
          ids.forEach(function (i) { LAYERS.feeder[i] = !any; });
        } else if (grp === 'assets') {
          var anyA = tOn('pole') || tOn('dist_substation');
          LAYERS.type.pole = !anyA; LAYERS.type.dist_substation = !anyA;
        } else if (grp === 'styling') {
          /* M6: this is the "Styling switch" that brought the feeder colours
             back. It set byFeeder alongside the two rows it actually owns. */
          var anyS = LAYERS.fnames || LAYERS.spans;
          LAYERS.fnames = !anyS; LAYERS.spans = !anyS;
        } else if (grp === 'labels') {
          var anyL = LAYERS.badge || LAYERS.expand;
          LAYERS.badge = !anyL; LAYERS.expand = !anyL;
        }
        render();
      }
      else if (a.indexOf('lyr-p:') === 0) { applyPreset(PRESETS[Number(a.slice(6))][1]); render(); }
      else if (a.indexOf('lyr-f:') === 0) { var fid = a.slice(6); LAYERS.feeder[fid] = !fOn(fid); render(); }
      else if (a.indexOf('lyr-t:') === 0) { var ty = a.slice(6); LAYERS.type[ty] = !tOn(ty); render(); }
      // the fit has to wait for the new layout to be measurable, or it reads
      // the old size and leaves you deep inside the drawing
      else if (a === 'lyr-collapse') { collapseAll(); render(); fitSoon(); }
      else if (a === 'lyr-expand-poles') { expandAll(true); render(); fitSoon(); }
      else if (a === 'lyr-expand-all') { expandAll(false); render(); fitSoon(); }
      else if (a === 'lyr-fn') { LAYERS.fnames = !LAYERS.fnames; render(); }
      else if (a === 'lyr-spans') { LAYERS.spans = !LAYERS.spans; render(); }
      else if (a === 'lyr-badge') { LAYERS.badge = !LAYERS.badge; render(); }
      else if (a === 'lyr-expand') { LAYERS.expand = !LAYERS.expand; render(); }
      else if (a === 'lyr-all-f') {
        var ids = kidsAll(NODES[PROPS.substation_id]).filter(function (n) { return n.type === 'feeder'; });
        var any = ids.some(function (n) { return !fOn(n.id); });
        ids.forEach(function (n) { LAYERS.feeder[n.id] = any; });
        render();
      }
      else if (a === 'lyr-all-t') {
        var onNow = tOn('pole') && tOn('dist_substation');
        LAYERS.type.pole = !onNow; LAYERS.type.dist_substation = !onNow; render();
      }
      else if (a === 'lyr-all-l') {
        var lOn = LAYERS.badge && LAYERS.expand;
        LAYERS.badge = !lOn; LAYERS.expand = !lOn; render();
      }
      else if (a === 'bar-edit') {
        EDIT = !EDIT; pickFor = null;
        if (!EDIT && barTab === 'changes') barTab = null;
        /* M9: this is the moment live asks, and live asks in a modal. Once
           per scenario; Skip is a real answer, and keeps live's own
           "Untitled Simulation". */
        if (EDIT && !SCENARIO_ASKED) NAMEMODAL = true;
        render();
        if (NAMEMODAL) { var f = document.getElementById('sim-name-ask'); if (f) { f.focus(); f.select(); } }
      }
      else if (a === 'simname-save') {
        var sn = document.getElementById('sim-name-ask');
        var sd = document.getElementById('sim-desc-ask');
        if (sn) SCENARIO_NAME = sn.value.trim() || 'Untitled Simulation';
        if (sd) SCENARIO_DESC = sd.value.trim();
        SCENARIO_ASKED = true; NAMEMODAL = false; render();
      }
      else if (a === 'simname-skip') { SCENARIO_ASKED = true; NAMEMODAL = false; render(); }
      /* picking a mode opens its window step; the run happens from there */
      /* C15: "Voltage Regulation runs in one click." Picking the mode used
         to open a day-and-time step with its own Run analysis button, so the
         shortest path to a result was three clicks. The mode IS the run. */
      else if (a === 'run-vr') { runVR(); barTab = null; render(); }
      else if (a === 'run-lf') { runLF(); barTab = null; render(); }
      else if (a === 'run-clear') {
        RUN = null; metricMode = 'off'; metricVar = 'drop'; compareOn = false; render();
      }
      /* the day and time are no longer a gate, so changing either re-runs the
         Load Flow rather than waiting to be submitted */
      else if (a.indexOf('lf-day:') === 0) { lfDay = a.slice(7); if (RUN) runLF(); render(); }
      else if (a.indexOf('lf-slot:') === 0) { lfSlot = a.slice(8); if (RUN) runLF(); render(); }
      else if (a.indexOf('metric-var:') === 0) {
        metricVar = a.slice(11);
        metricMode = metricVar === 'none' ? 'off' : (RUN ? RUN.kind : 'vr');
        /* the section current rides on the span LABEL, which is the Spans
           layer -- off by default. Picking the variable without turning that
           layer on painted nothing at all, which is a dead control. */
        if (metricVar === 'current') LAYERS.spans = true;
        render();
      }
      else if (a === 'compare-toggle') { compareOn = !compareOn; barTab = null; render(); }
      /* the drawing is left exactly where it was: the report opens over it */
      else if (a === 'open-report') { reportFrom = view; view = 'report'; render(); }
      else if (a === 'report-back') {
        view = reportFrom || 'sld'; reportFrom = null; reportList = null;
        reportShared = null; render();
      }
      else if (a === 'report-download') { downloadReport(); }
      else if (a === 'share-url') {
        var lnk = shareLink();
        var lfb = function () { lineShared = lnk; render(); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lnk).then(function () {
            lineShared = 'copied'; render();
          }, lfb);
        } else lfb();
      }
      else if (a === 'report-share') {
        /* the scenario's own link. The name rides in the URL so the person
           opening it sees which simulation this report is of. */
        var link = shareLink();
        var fallback = function () { reportShared = link; render(); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(function () {
            reportShared = 'copied'; render();
          }, fallback);
        } else fallback();
      }
      else if (a.indexOf('report-list:') === 0) {
        var rb = a.slice(12).split('|');
        reportList = (reportList && reportList.fid === rb[0] && reportList.kind === rb[1])
          ? null : { fid: rb[0], kind: rb[1] };
        render();
      }
      else if (a === 'report-list-close') { reportList = null; render(); }
      else if (a.indexOf('report-detail:') === 0) {
        var fid = a.slice(14);
        reportDetail = reportDetail === fid ? null : fid;
        render();
      }
      else if (a === 'report-detail-close') { reportDetail = null; render(); }
      else if (a.indexOf('report-goto:') === 0) {
        /* jumping to the asset closes the report, since the thing to look at
           is the drawing behind it */
        view = 'sld'; reportFrom = null; reportList = null; barTab = null;
        revealNode(a.slice(12));
        render();
      }
      else if (a.indexOf('cfg:') === 0) {
        /* M10: "After each click the panel jumps to the change log, so the
           user must go back to the DT to change a second value." Rating and
           phase are two fields of one edit; throwing the user out of the
           panel after the first makes the second a round trip. The panel
           stays on the DT. The change is still recorded, and the change log
           is one click away on the bar. */
        var bits = a.slice(4).split('|');
        doConfigure(selected, bits[0], bits[0] === 'power_rating' ? bits[1] : bits[1]);
        render();
      }
      else if (a === 'bar-changes') { barTab = barTab === 'changes' ? null : 'changes'; render(); }
      /* review, High: "offer an 'Affected feeders' view showing them side by
         side" -> every feeder the scenario touches is expanded and shown, and
         the rest are switched off, so a move between two feeders is one view. */
      else if (a === 'affected-feeders') {
        var want = {};
        CHANGES.forEach(function (c) {
          [c.fromFeeder, c.toFeeder, feederOf(NODES[c.at || c.dt])].forEach(function (f) {
            if (f) want[f] = true;
          });
        });
        if (Object.keys(want).length) {
          allFeeders().forEach(function (f) { LAYERS.feeder[f] = !!want[f]; });
          CHANGES.forEach(function (c) {
            [c.from, c.to, c.at, c.dt].forEach(function (x) { if (x && NODES[x]) revealAncestors(x); });
          });
          affectedOnly = true; barTab = null;
        }
        render(); fitSoon();
      }
      else if (a === 'affected-all') {
        allFeeders().forEach(function (f) { LAYERS.feeder[f] = true; });
        affectedOnly = false; render(); fitSoon();
      }
      else if (a.indexOf('undo:') === 0) { undoChange(Number(a.slice(5))); render(); }
      else if (a === 'dtf-open') { DTFORM = dtFormOpen(NODES[selected]); render(); }
      else if (a === 'cfg-open') { DTFORM = cfgFormOpen(NODES[selected]); render(); }
      else if (a === 'dtf-cancel') {
        /* cancelling the new-line form drops the pick too, or the panel would
           sit in a half-finished link with no way back */
        if (DTFORM && DTFORM.line) pickFor = null;
        DTFORM = null; render();
      }
      else if (a === 'dtf-back') { if (DTFORM) { DTFORM.step = 1; DTFORM.err = {}; } render(); }
      else if (a === 'dtf-submit') {
        (DTFORM && DTFORM.line ? lineFormSubmit
          : DTFORM && DTFORM.solar ? solarFormSubmit
          : DTFORM && DTFORM.pole ? poleFormSubmit : dtFormSubmit)();
        render();
      }
      else if (a === 'pf-open') { DTFORM = poleFormOpen(NODES[selected]); render(); }
      else if (a === 'add-open') {
        var sn = NODES[selected];
        var onPole = sn && sn.type === 'pole' ? sn : NODES[(sn || {}).parent];
        DTFORM = null;
        ADDFLOW = { step: 'type', kind: null, near: onPole ? onPole.id : selected };
        render();
      }
      else if (a === 'add-cancel') { ADDFLOW = null; DTFORM = null; render(); }
      else if (a.indexOf('add-kind:') === 0) {
        ADDFLOW.kind = a.slice(9); ADDFLOW.step = 'place'; render();
      }
      else if (a.indexOf('add-at:') === 0) {
        var at = NODES[a.slice(7)];
        if (at) {
          selected = at.id;
          DTFORM = ADDFLOW.kind === 'pole' ? poleAddFormOpen(at)
            : ADDFLOW.kind === 'solar' ? solarFormOpen(at)
            : addFormOpen(at);
          ADDFLOW = null;
        }
        render();
      }
      else if (a === 'go-network') { view = 'network'; render(); }
      else if (a === 'undo-last') { undoLast(); render(); fitSoon(); }
      else if (a === 'redo-last') { redoLast(); render(); fitSoon(); }
      else if (a === 'edit-move') { pickFor = selected; render(); }
      else if (a === 'edit-detach') { doDetachDT(selected); render(); }
      else if (a === 'edit-link') { pickFor = selected; SPANSEL = null; render(); }
      else if (a === 'line-clear') { SPANSEL = null; cutConfirm = null; render(); }
      else if (a === 'line-detach') {
        var ln = NODES[SPANSEL];
        if (ln && ln.type === 'pole') {
          /* a pole line strands everything downstream, so it goes through the
             same confirm the red button used (feedback 5) */
          cutConfirm = ln.parent; selected = ln.parent;
        } else if (ln) {
          doDetachDT(ln.id);
        }
        render(); fitSoon();
      }
      else if (a.indexOf('pick-pole:') === 0) {
        var np = a.slice(10);
        /* C6: "A form for the new line then asks for conductor, phase and
           wire." The pick used to re-parent on the spot; the move only
           happens once that form is submitted. */
        selected = pickFor;
        DTFORM = lineFormOpen(pickFor, np);
        barTab = null;
        render(); fitSoon();
      }
      else if (a === 'edit-move-cancel') { pickFor = null; render(); }
      else if (a === 'edit-cut') {
        // ask first (feedback 5); the cut itself is edit-cut-go
        var pa = NODES[selected];
        if (pa && pa.type === 'dist_substation') pa = NODES[pa.parent];
        if (pa) { cutConfirm = pa.id; selected = pa.id; }
        render();
      }
      else if (a === 'edit-cut-cancel') { cutConfirm = null; render(); }
      else if (a === 'edit-cut-go') {
        var pc = NODES[cutConfirm];
        if (pc) { doCut(pc.id); selected = pc.id; barTab = 'changes'; }
        cutConfirm = null;
        render(); fitSoon();
      }
      else if (a === 'bar-close') { barTab = null; render(); }
      else if (a === 'zi') zoomBy(1.25);
      else if (a === 'zo') zoomBy(1 / 1.25);
      /* Atmos's bar pans with the chevrons; a step is a sixth of the viewport,
         so it moves by a readable amount at any zoom */
      else if (a === 'cam-left' || a === 'cam-right' || a === 'cam-up' || a === 'cam-down') {
        var host = document.getElementById('canvas');
        var sx = host ? host.clientWidth / 6 : 120, sy = host ? host.clientHeight / 6 : 100;
        if (a === 'cam-left') cam.x += sx;
        else if (a === 'cam-right') cam.x -= sx;
        else if (a === 'cam-up') cam.y += sy;
        else cam.y -= sy;
        applyCam();
      }
      else if (a === 'juris') { jurOpen = !jurOpen; jsOpen = null; jsQuery = ''; render(); }
      else if (a === 'juris-close') {
        jurOpen = false; jsOpen = null; jsQuery = '';
        // changing the jurisdiction is a question about the network, not this
        // one substation, so applying it from the SLD goes back to that view
        if (view === 'sld' && JSON.stringify(jsel) !== JSON.stringify(jurisOfLive())) goto('network');
        else { render(); fitSoon(); }
      }
      else if (a === 'juris-clear') { jsel = { zone: '', circle: '', division: '', subdivision: '', transco: '' }; jsOpen = null; jsQuery = ''; render(); }
      else if (a === 'to-network') { if (view !== 'network') goto('network'); }
      else if (a === 'close-panel') { selected = null; render(); }
      return;
    }
    var fd = t.closest('[data-find]');
    if (fd) {
      /* C1 / C25: "On the first page, picking a DT still does not open
         anything." revealNode opened it on the DRAWING, and the first page is
         not the drawing -- so the asset was revealed on a view nobody was
         looking at. Picking a result goes to the line view. */
      var fid2 = fd.getAttribute('data-find');
      findOpen = false; findQ = ''; findAll = null;
      /* goto() resets shown_nodes and the selection -- that is its job, it is
         entering a view fresh -- so the reveal has to happen AFTER it, or the
         asset the user picked is closed again on the way in. */
      if (view !== 'sld') goto('sld');
      revealNode(fid2);
      selected = fid2;
      render(); fitSoon(); return;
    }
    var nd = t.closest('[data-id]');
    if (nd) {
      var hit = nd.getAttribute('data-id');
      /* In edit mode the next pole you click is the DT's new home -- and it
         goes through the SAME new-line form the list does. Relinking straight
         from the canvas was a second, quieter version of live's flow that
         skipped the conductor and phase the form asks for. */
      if (pickFor && NODES[hit] && NODES[hit].type === 'pole') {
        selected = pickFor;
        DTFORM = lineFormOpen(pickFor, hit);
        barTab = null;
        render(); return;
      }
      selected = hit;
      // one thing at a time on the right: picking an asset takes the slot back
      barTab = null;
      render(); return;
    }
  });

  /* M10: the form's fields write into DTFORM and nowhere else -- nothing is
     saved until Submit, which is the whole point of having a form. A select
     fires change; the phase radios are sr-only inside their label, so a click
     on the label fires change on them too. */
  document.addEventListener('change', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-dtf]') : null;
    if (!t || !DTFORM) return;
    var field = t.getAttribute('data-dtf');
    DTFORM.v[field] = t.value;
    if (DTFORM.err[field]) delete DTFORM.err[field];
    /* changing the phase changes which connection question applies */
    if (field === 'phase') delete DTFORM.err.phase_connection;
    render();
  });

  document.addEventListener('input', function (e) {
    /* the span-length number box: typed, so it needs input, not change */
    var dtf = e.target && e.target.closest ? e.target.closest('[data-dtf]') : null;
    if (dtf && DTFORM && dtf.tagName === 'INPUT' && (dtf.type === 'number' || dtf.type === 'text')) {
      DTFORM.v[dtf.getAttribute('data-dtf')] = dtf.value;
      return;        // no render: re-rendering would take the caret with it
    }
    if (e.target && e.target.id === 'sim-name') {
      /* blanking the box falls back to live's default rather than leaving the
         title card empty */
      SCENARIO_NAME = e.target.value.trim() ? e.target.value : 'Untitled Simulation';
      var card = document.getElementById('sim-title');
      if (card) { card.textContent = SCENARIO_NAME; card.title = SCENARIO_NAME; }
      return;        // no render: it would take the caret with it
    }
    /* same rule as the name: keep the value, never re-render under the caret */
    if (e.target && e.target.id === 'sim-desc') { SCENARIO_DESC = e.target.value; return; }
    if (e.target && e.target.id === 'find-q') {
      findQ = e.target.value; findOpen = true; findAll = null;
      render();
      var g = document.getElementById('find-q');
      if (g) { g.focus(); g.setSelectionRange(g.value.length, g.value.length); }
      return;
    }
    if (e.target && e.target.id === 'lyr-q') {
      layerQ = e.target.value.trim().toLowerCase();
      render();
      var f = document.getElementById('lyr-q');
      if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      return;
    }
    if (!e.target || e.target.id !== 'js-q') return;
    jsQuery = e.target.value;
    var list = document.getElementById('js-list');
    if (list && jsOpen) list.innerHTML = jsListHTML(jsOpen);
  });

  // PanZoom, as the real module's hook behaves
  (function () {
    var drag = null;
    document.addEventListener('pointerdown', function (e) {
      var c = document.getElementById('canvas');
      if (!c || !c.contains(e.target) || e.target.closest('button')) return;
      drag = { sx: e.clientX, sy: e.clientY, x: cam.x, y: cam.y };
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag) return;
      cam.x = drag.x + (e.clientX - drag.sx); cam.y = drag.y + (e.clientY - drag.sy); applyCam();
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

  window.ELECTRA = { PROPS: PROPS, NODES: NODES, G: G, layout: layout, render: render };
  render();
  requestAnimationFrame(function () { sizeGrid(); applyCam(); });
})();
