/* Electra — Report view, mounted inside the shared shell.
   The DOM is built once and re-attached on every visit, so filters,
   the open panel and any edit in progress survive a view switch. */
(function () {
  'use strict';

  var SPRITE = '<svg class="sr" aria-hidden="true"><defs>\n<symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2 4.5 13.5H11l-.5 8.5L19 10.5h-6.5L13 2z" fill="currentColor"/></symbol>\n<symbol id="i-spark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M4.9 7.1 7 9.2M17 14.8l2.1 2.1M3 12h4M17 12h4M4.9 16.9 7 14.8M17 9.2l2.1-2.1"/><circle cx="12" cy="12" r="3"/></symbol>\n<symbol id="i-chart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 16v-4M12 16V8M16 16v-6"/></symbol>\n<symbol id="i-layers" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5zM3 16l9 5 9-5M3 12l9 5 9-5"/></symbol>\n<symbol id="i-task" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/></symbol>\n<symbol id="i-report" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 13h8M8 16.5h5"/></symbol>\n<symbol id="i-users" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.3A3.2 3.2 0 0 1 16 14M17.5 20c0-2.4-.9-4.2-2.3-5.3"/></symbol>\n<symbol id="i-bell" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6M10.5 20a2 2 0 0 0 3 0"/></symbol>\n<symbol id="i-life" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="m5.6 5.6 3.8 3.8M14.6 14.6l3.8 3.8M18.4 5.6l-3.8 3.8M9.4 14.6l-3.8 3.8"/></symbol>\n<symbol id="i-gear" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 14.5a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.3a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-2.8-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.1-2.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 2.8 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.3a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1Z"/></symbol>\n<symbol id="i-logout" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 16l4-4-4-4M20 12H10"/></symbol>\n<symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9z"/></symbol>\n<symbol id="i-chev-d" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 7.5 5 5 5-5"/></symbol>\n<symbol id="i-chev-r" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 5 5 5-5 5"/></symbol>\n<symbol id="i-chev-l" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12.5 5-5 5 5 5"/></symbol>\n<symbol id="i-search" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="9" r="6"/><path d="m17 17-3.6-3.6"/></symbol>\n<symbol id="i-cal" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="14" height="13" rx="2.5"/><path d="M3 8.5h14M7 2.5v3M13 2.5v3"/></symbol>\n<symbol id="i-pin" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 18s6-5.2 6-9.5a6 6 0 1 0-12 0C4 12.8 10 18 10 18z"/><circle cx="10" cy="8.4" r="2.2"/></symbol>\n<symbol id="i-upload" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M3 13v2.5A1.5 1.5 0 0 0 4.5 17h11a1.5 1.5 0 0 0 1.5-1.5V13"/></symbol>\n<symbol id="i-sort" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.5v11M5 2.5 2.8 4.8M5 2.5l2.2 2.3M11 13.5v-11M11 13.5l-2.2-2.3M11 13.5l2.2-2.3"/></symbol>\n<symbol id="i-filter" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 4h11M4.5 8h7M6.5 12h3"/></symbol>\n<symbol id="i-pencil" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.1 3.4a1.9 1.9 0 0 1 2.7 2.7L7 16l-3.5.8.8-3.5 9.8-9.9z"/></symbol>\n<symbol id="i-trash" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5 6 16a1.5 1.5 0 0 0 1.5 1.4h5A1.5 1.5 0 0 0 14 16l.5-10.5"/></symbol>\n<symbol id="i-x" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></symbol>\n<symbol id="i-copy" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/></symbol>\n<symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>\n<symbol id="i-check-c" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="12.5"/><path d="m10.5 16.5 3.6 3.6 7.4-7.6"/></symbol>\n<symbol id="i-info" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="14" height="14" rx="3.5"/><path d="M10 9.2v4.3M10 6.6v.1"/></symbol>\n<symbol id="i-pulse" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 10.5h3L7.4 5l2.8 10 2-5.2 1.3 2.3h3.9"/></symbol>\n<symbol id="i-link" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.3 11.7a3.5 3.5 0 0 0 5 0l2.4-2.4a3.5 3.5 0 1 0-5-5l-1.2 1.2"/><path d="M11.7 8.3a3.5 3.5 0 0 0-5 0L4.3 10.7a3.5 3.5 0 1 0 5 5l1.2-1.2"/></symbol>\n<symbol id="i-arrow-ur" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14 14 6M7 6h7v7"/></symbol>\n<symbol id="i-alert" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6 1.8 20.4h20.4L12 3.6zM12 10v4.2M12 17.2v.1"/></symbol>\n<symbol id="i-arrow-r" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5"/></symbol>\n</defs></svg>\n';

  var MARKUP = '<div class="app" id="view-report-root">\n  <!-- ============ SCREEN 1 — REPORT INDEX ============ -->\n  <section class="screen is-active" id="screen-index">\n    <div class="main"><div class="main-scroll">\n      <div class="idx-head"><h1 class="idx-title">Report</h1><p class="idx-sub">All Available Reports</p></div>\n      <div class="idx-tools">\n        <div class="idx-search"><svg width="20" height="20"><use href="#i-search"/></svg><input placeholder="Search" aria-label="Search reports"></div>\n        <button class="btn-sort"><svg width="20" height="20"><use href="#i-sort"/></svg>Sort By</button>\n      </div>\n      <div class="idx-grid">\n        <button class="rcard">\n          <span class="rcard-art"><img src="cards/outages.jpg" alt="" width="700" height="467"></span>\n          <span class="rcard-body">\n            <span class="rcard-title">Outages</span>\n            <span class="rcard-desc">Plan, monitor, and manage all upcoming scheduled power outages.</span>\n            <span class="rcard-arrow"><svg width="20" height="20"><use href="#i-arrow-ur"/></svg></span>\n          </span>\n        </button>\n        <button class="rcard">\n          <span class="rcard-art dim"><img src="cards/complaints.jpg" alt="" width="700" height="467"></span>\n          <span class="rcard-body">\n            <span class="rcard-title">Consumer Complaints</span>\n            <span class="rcard-desc">Track, prioritise, and resolve consumer complaints from a single place.</span>\n            <span class="rcard-arrow"><svg width="20" height="20"><use href="#i-arrow-ur"/></svg></span>\n          </span>\n        </button>\n        <button class="rcard">\n          <span class="rcard-art dim"><img src="cards/application.jpg" alt="" width="700" height="467"></span>\n          <span class="rcard-body">\n            <span class="rcard-title">New Consumer Application</span>\n            <span class="rcard-desc">View and manage all new electricity connection requests from consumers.</span>\n            <span class="rcard-arrow"><svg width="20" height="20"><use href="#i-arrow-ur"/></svg></span>\n          </span>\n        </button>\n        <button class="rcard" id="open-anomaly">\n          <span class="rcard-art"><img src="cards/anomalies.jpg" alt="" width="700" height="466"></span>\n          <span class="rcard-body">\n            <span class="rcard-title">Network Anomalies<span class="rcard-new">New</span></span>\n            <span class="rcard-desc">Detect, triage, and resolve irregularities across feeders, transformers and switchgear.</span>\n            <span class="rcard-arrow"><svg width="20" height="20"><use href="#i-arrow-ur"/></svg></span>\n          </span>\n        </button>\n      </div>\n    </div></div>\n  </section>\n\n  <!-- ============ SCREEN 2 — NETWORK ANOMALY REPORT ============ -->\n  <section class="screen" id="screen-report">\n\n    <div class="main">\n      <div class="main-scroll">\n        <nav class="crumbs">\n          <svg width="20" height="20" style="color:var(--gray-500)"><use href="#i-report"/></svg>\n          <svg class="crumb-sep" width="18" height="18"><use href="#i-chev-r"/></svg>\n          <button class="crumb" id="back-index">Report</button>\n          <svg class="crumb-sep" width="18" height="18"><use href="#i-chev-r"/></svg>\n          <span class="crumb is-current">Network Anomalies</span>\n        </nav>\n\n        <header class="page-head">\n          <div>\n            <h1 class="page-title">Network Anomalies</h1>\n            <p class="page-sub">Irregularities detected across feeders, transformers and switchgear</p>\n          </div>\n          <div class="head-actions">\n            <div class="pop-wrap">\n              <button class="btn btn-scope" id="scope-btn"><svg width="20" height="20"><use href="#i-pin"/></svg><span id="scope-label">Kota Circle</span><svg width="20" height="20"><use href="#i-chev-d"/></svg></button>\n              <div class="pop pop-right" id="scope-pop"></div>\n            </div>\n            <span class="user-chip"><span class="av">AD</span>Amit Desai<span class="dot-sep">•</span><span class="role">CE</span></span>\n            <button class="btn btn-sec" id="export-btn"><svg width="20" height="20"><use href="#i-upload"/></svg>Export</button>\n          </div>\n        </header>\n\n        <div class="filterbar">\n          <div class="pop-wrap">\n            <button class="btn btn-sec" id="period-btn"><svg width="20" height="20"><use href="#i-cal"/></svg><span id="period-label">Jun 2026</span></button>\n            <div class="pop" id="period-pop"></div>\n          </div>\n          <button class="btn btn-ghost" id="reset-btn" hidden>Clear filters</button>\n        </div>\n\n        <div class="card">\n          <div class="card-head">\n            <h2 class="card-title">Anomaly List</h2>\n            <span class="count-pill" id="count-pill">0</span>\n            <div class="search">\n              <svg width="20" height="20"><use href="#i-search"/></svg>\n              <input id="q" placeholder="Search by Feeder Name or Code" aria-label="Search by feeder name or code">\n            </div>\n          </div>\n          <div class="tbl-scroll">\n            <table>\n              <thead><tr id="head-row"></tr></thead>\n              <tbody id="body"></tbody>\n            </table>\n          </div>\n          <div id="state-slot"></div>\n        </div>\n      </div>\n\n      <!-- right detail panel -->\n      <aside class="panel" id="panel" aria-label="Anomaly details">\n        <div class="panel-head">\n          <div class="panel-top">\n            <h2 class="panel-title">Anomaly Details</h2>\n            <button class="icon-btn icon-btn-x" id="panel-close" aria-label="Close"><svg width="20" height="20"><use href="#i-x"/></svg></button>\n          </div>\n          <span class="ctx-chip"><span class="nm" id="panel-ctx">—</span><svg width="14" height="14" style="color:var(--gray-400)"><use href="#i-x"/></svg></span>\n          <div class="panel-acts">\n            <button class="act-btn" id="edit-btn" aria-label="Edit"><svg width="20" height="20"><use href="#i-pencil"/></svg></button>\n            <button class="act-btn danger" id="dismiss-btn" aria-label="Dismiss anomaly"><svg width="20" height="20"><use href="#i-trash"/></svg></button>\n          </div>\n          <div class="ptabs" role="tablist">\n            <button class="ptab is-on" data-tab="general" role="tab">General</button>\n            <button class="ptab" data-tab="readings" role="tab">Readings</button>\n            <button class="ptab" data-tab="assign" role="tab">Assign</button>\n          </div>\n        </div>\n        <div class="panel-body">\n          <div class="ptab-pane is-on" data-pane="general" id="pane-general"></div>\n          <div class="ptab-pane" data-pane="readings" id="pane-readings"></div>\n          <div class="ptab-pane" data-pane="assign" id="pane-assign"></div>\n          <div id="pane-edit"></div>\n        </div>\n        <div class="panel-foot"><button class="btn-primary" id="submit-btn">Submit for Approval</button></div>\n      </aside>\n    </div>\n  </section>\n</div>\n\n<!-- column filter dropdown (shared) -->\n<div class="fdrop" id="fdrop">\n  <div class="fdrop-search"><svg width="20" height="20"><use href="#i-search"/></svg><input id="fdrop-q" placeholder="Search" aria-label="Search options"></div>\n  <div class="fdrop-list" id="fdrop-list"></div>\n  <div class="fdrop-foot">\n    <button class="btn btn-sec" id="fdrop-clear">Clear</button>\n    <button class="btn btn-dark" id="fdrop-apply">Apply</button>\n  </div>\n</div>\n\n<div class="scrim" id="scrim"></div>\n<div class="modal" id="modal" role="dialog" aria-modal="true">\n  <div class="modal-body">\n    <button class="modal-x" id="modal-x" aria-label="Close"><svg width="20" height="20"><use href="#i-x"/></svg></button>\n    <span class="modal-ico"><svg width="32" height="32"><use href="#i-check-c"/></svg></span>\n    <h3 class="modal-title" id="modal-title">Submitted for Approval</h3>\n    <p class="modal-sub" id="modal-sub">—</p>\n  </div>\n  <div class="modal-foot"><button class="btn-primary" id="modal-done">Done</button></div>\n</div>\n\n<div class="modal modal-lg" id="xmodal" role="dialog" aria-modal="true" aria-label="Export anomalies">\n  <div class="xm-head">\n    <div>\n      <h3 class="modal-title">Export anomalies</h3>\n      <p class="xm-sub" id="xm-scope">—</p>\n    </div>\n    <button class="modal-x" id="xm-x" aria-label="Close"><svg width="20" height="20"><use href="#i-x"/></svg></button>\n  </div>\n  <div class="xm-body">\n    <div class="xm-sec">\n      <span class="xm-lbl">Rows</span>\n      <div class="radios" id="xm-rows"></div>\n    </div>\n    <div class="xm-sec">\n      <span class="xm-lbl">Columns<button class="xm-all" id="xm-all">Select all</button></span>\n      <div class="xm-cols" id="xm-cols"></div>\n    </div>\n    <div class="xm-sec">\n      <span class="xm-lbl">Preview</span>\n      <pre class="xm-pre" id="xm-pre"></pre>\n      <p class="xm-more" id="xm-more"></p>\n    </div>\n  </div>\n  <div class="xm-foot">\n    <p class="xm-note">In the live build this also downloads a file. Here, copy the CSV and paste it into a sheet.</p>\n    <div class="xm-btns">\n      <button class="btn btn-sec" id="xm-close">Close</button>\n      <button class="btn btn-dark" id="xm-copy">Copy CSV</button>\n    </div>\n  </div>\n</div>\n\n<div class="toast" id="toast" role="status">\n  <span class="toast-ico err" id="toast-ico"><svg width="20" height="20"><use href="#i-check-c"/></svg></span>\n  <span><span class="toast-title" id="toast-title">—</span><br><span class="toast-sub" id="toast-sub">—</span></span>\n  <button class="toast-x" id="toast-x" aria-label="Dismiss"><svg width="16" height="16"><use href="#i-x"/></svg></button>\n</div>\n';

  var root = null;

  function html() { return '<div id="report-host" style="height:100%"></div>'; }

  function mount() {
    var host = document.getElementById('report-host');
    if (!host) return;
    if (!document.getElementById('report-sprite')) {
      var sp = document.createElement('div');
      sp.id = 'report-sprite';
      sp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      sp.innerHTML = SPRITE;
      document.body.appendChild(sp);
    }
    if (!root) {
      host.insertAdjacentHTML('beforeend', MARKUP);
      root = document.getElementById('view-report-root');
      boot();
    } else if (root.parentNode !== host) {
      host.appendChild(root);
    }
  }

  function boot() {

    'use strict';

    /* ---------------- reference data ---------------- */
    const TYPES = {
      voltage : {label:'Voltage Deviation',  cause:'Equipment Fault',  by:'SCADA',        param:'Voltage, R-phase',      thr:'240 V ±6%',  obs:'271 V',      dev:'+12.9%', base:238,  thrN:254.4, obsN:271,  unit:'V',      dir:'above', floor:0},
      phase   : {label:'Phase Imbalance',    cause:'Load Imbalance',    by:'SCADA',        param:'Phase current imbalance',thr:'≤ 10%', obs:'23.4%',      dev:'+13.4 pp', base:6.2,  thrN:10,    obsN:23.4, unit:'%',      dir:'above', floor:0},
      overload: {label:'Overload',           cause:'Overloading',           by:'SCADA',        param:'Load current',          thr:'400 A',      obs:'487 A',      dev:'+21.8%', base:352,  thrN:400,   obsN:487,  unit:'A',      dir:'above', floor:0},
      pf      : {label:'Low Power Factor',   cause:'Equipment Fault',   by:'SCADA',        param:'Power factor',          thr:'≥ 0.90',obs:'0.72',       dev:'−0.18', base:0.94, thrN:0.90,  obsN:0.72, unit:'',       dir:'below', floor:0},
      reverse : {label:'Reverse Flow',       cause:'Under Investigation',       by:'SCADA',        param:'Active power',          thr:'≥ 0 kW',obs:'−38 kW',dev:'−38 kW', base:42,   thrN:0,     obsN:-38,  unit:'kW',     dir:'below', floor:null},
      comms   : {label:'Communication Loss', cause:'Communication Fault', by:'AMI head-end', param:'Last telemetry',        thr:'≤ 15 min',obs:'4 h 12 min',dev:'+3 h 57 min', base:4,    thrN:15,    obsN:252,  unit:'min',    dir:'above', floor:0},
      tamper  : {label:'Tamper Suspected',   cause:'Meter Tamper',   by:'AMI head-end', param:'Meter cover events',    thr:'0 events',   obs:'3 events',   dev:'+3 events', base:0,    thrN:0,     obsN:3,    unit:'events', dir:'above', floor:0, step:true}
    };
    const SEV_RANK  = {Critical:0, High:1, Medium:2, Low:3};
    const SEV_PILL  = {Critical:'pill-error', High:'pill-warning', Medium:'pill-indigo', Low:'pill-gray'};
    const ST_RANK   = {'New':0,'Under Review':1,'In Approval':2,'Resolved':3,'Dismissed':4,'Recurring':5};
    const ST_PILL   = {'New':'pill-indigo','Under Review':'pill-indigo','In Approval':'pill-gray',
                       'Resolved':'pill-success','Dismissed':'pill-warning','Recurring':'pill-purple'};
    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    /* day, mon(0-based), time, openFor, type, severity, subdivision, feeder, code, assetType, assetName, consumers, status */
    const RAW = [
      [25,5,'18:30','02:14','voltage', 'Critical','South Jaipur','Ahinsa Nagar 11 kV Feeder',    '8901234','RMU','DL-11SWGSDSF6',        412,'New'],
      [25,5,'14:05','06:40','overload','Critical','Kota',        'Adarsh Nagar 33 kV Feeder 2A', '3456789','DT', 'Ram charan ke ghar ke', 288,'Under Review'],
      [25,5,'09:12','11:33','tamper',  'High',    'South Jaipur','Guru Govind Singh Feeder',     '8765432','DT', 'Pratipura DT-04',        64,'New'],
      [25,5,'03:00','17:45','comms',   'Medium',  'Kota',        'Kotaputali Nagar Feeder',      '7654321','RMU','DL-11SWGSDSF7',         126,'Under Review'],
      [24,5,'22:40','26:05','phase',   'High',    'South Jaipur','Ahinsa Nagar 11 kV Feeder',    '8901234','GSS','66 kV Janakpuri',       934,'In Approval'],
      [24,5,'19:15','29:30','pf',      'Medium',  'Kota',        'Adarsh Nagar 33 kV Feeder 1A', '3456780','DT', 'Ram charan ke ghar ke', 177,'Resolved'],
      [24,5,'16:48','31:57','voltage', 'Low',     'South Jaipur','Guru Govind Singh Feeder',     '8765432','DT', 'Pratipura DT-04',        53,'Resolved'],
      [24,5,'11:20','37:25','reverse', 'High',    'Kota',        'Kotaputali Nagar Feeder',      '7654321','RMU','DL-11SWGSDSF7',          91,'Recurring'],
      [23,5,'20:05','52:40','overload','Critical','South Jaipur','Ahinsa Nagar 11 kV Feeder',    '8901234','GSS','66 kV Janakpuri',       806,'Resolved'],
      [23,5,'13:30','59:15','comms',   'Low',     'Kota',        'Adarsh Nagar 33 kV Feeder 2A', '3456789','RMU','DL-11SWGSDSF6',         145,'Dismissed'],
      [22,5,'21:55','74:50','phase',   'Medium',  'South Jaipur','Guru Govind Singh Feeder',     '8765432','DT', 'Ram charan ke ghar ke', 219,'Resolved'],
      [22,5,'08:40','88:05','voltage', 'High',    'Kota',        'Kotaputali Nagar Feeder',      '7654321','DT', 'Pratipura DT-04',       310,'Recurring'],
      [21,5,'17:25','103:20','tamper', 'Critical','South Jaipur','Adarsh Nagar 33 kV Feeder 1A', '3456780','DT', 'Ram charan ke ghar ke',  38,'In Approval'],
      [21,5,'06:10','114:35','pf',     'Low',     'Kota',        'Ahinsa Nagar 11 kV Feeder',    '8901234','RMU','DL-11SWGSDSF6',         164,'Dismissed'],
      [28,4,'15:40','—','overload',    'High',    'Kota',        'Guru Govind Singh Feeder',     '8765432','GSS','66 kV Janakpuri',       721,'Resolved'],
      [26,4,'10:05','—','voltage',     'Medium',  'South Jaipur','Kotaputali Nagar Feeder',      '7654321','DT', 'Pratipura DT-04',        95,'Resolved'],
      [24,4,'19:50','—','comms',       'Low',     'Kota',        'Adarsh Nagar 33 kV Feeder 2A', '3456789','RMU','DL-11SWGSDSF7',         133,'Dismissed'],
      [22,4,'07:15','—','reverse',     'Medium',  'South Jaipur','Ahinsa Nagar 11 kV Feeder',    '8901234','DT', 'Ram charan ke ghar ke',  72,'Resolved']
    ];

    const OFFICERS = [
      {officer:'Rajesh Kumar • JE, Prithipura', assignTo:'Rajesh Kumar • FI, Prithipura Feeder', contact:'+91 9876543210', approver:'Vishal Agrawal'},
      {officer:'Sunita Meena • JE, Kota South', assignTo:'Sunita Meena • FI, Kota South',        contact:'+91 9812004477', approver:'Amit Desai'},
      {officer:'Harish Sharma • AE, Jaipur',    assignTo:'Harish Sharma • FI, Ahinsa Nagar',    contact:'+91 9001122334', approver:'Vishal Agrawal'}
    ];

    const DATA = RAW.map(function(r, i){
      const t = TYPES[r[4]];
      return {
        id:'ANM-' + String(4120 + i),
        ts: new Date(2026, r[1], r[0], +r[2].slice(0,2), +r[2].slice(3)).getTime(),
        detectedAt: r[0] + ' ' + MONTHS[r[1]] + ' 2026, ' + r[2],
        monthKey: MONTHS[r[1]] + ' 2026',
        openFor: r[3],
        typeKey: r[4], type: t.label, cause: t.cause,
        severity: r[5], subdivision: r[6],
        feederName: r[7], feederCode: r[8],
        assetType: r[9], assetName: r[10],
        consumers: r[11], status: r[12],
        priority: r[5] === 'Critical' ? 'Critical' : (r[5] === 'High' ? 'High' : 'Normal'),
        detectedBy: t.by,
        geo: (27.167943 + i * 0.0021).toFixed(6) + ', ' + (75.730096 + i * 0.0017).toFixed(6),
        substation: 'SS-JPR-' + (104 + (i % 6)),
        assetId: r[9] + '-' + (33001 + i),
        reading: {param:t.param, thr:t.thr, obs:t.obs, dev:t.dev},
        firstSeen: r[0] + ' ' + MONTHS[r[1]] + ' 2026, ' + r[2],
        samples: 12 + (i * 7) % 40,
        people: OFFICERS[i % 3]
      };
    });

    const COLS = [
      {key:'detectedAt', label:'Detected At',        sort:true},
      {key:'openFor',    label:'Open For',           sort:true},
      {key:'type',       label:'Anomaly Type',       filter:true},
      {key:'severity',   label:'Severity',           sort:true},
      {key:'subdivision',label:'Subdivision',        filter:true},
      {key:'feeder',     label:'Feeder Details',     filter:true},
      {key:'asset',      label:'Asset Details',      filter:true},
      {key:'consumers',  label:'Affected Consumers', sort:true},
      {key:'status',     label:'Status',             sort:true}
    ];

    /* ---------------- state ---------------- */
    const S = {
      period:'Jun 2026', scope:'Kota Circle', q:'',
      sort:{key:'detectedAt', dir:'desc'},
      filters:{type:[], subdivision:[], feeder:[], asset:[]},
      selected:null, loading:true,
      mode:'view', draft:null
    };
    const $ = function(s){ return document.querySelector(s); };
    const el = function(t, c, h){ const n = document.createElement(t); if(c) n.className = c; if(h != null) n.innerHTML = h; return n; };
    const esc = function(s){ return String(s).replace(/[&<>"]/g, function(m){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]; }); };
    const ico = function(id, sz){ return '<svg width="' + (sz||20) + '" height="' + (sz||20) + '"><use href="#' + id + '"/></svg>'; };
    const valOf = function(r, k){
      if(k === 'feeder') return r.feederName;
      if(k === 'asset')  return r.assetType + ' • ' + r.assetName;
      return r[k];
    };

    /* ---------------- pipeline ---------------- */
    function rows(){
      let out = DATA.filter(function(r){ return r.monthKey === S.period; });
      Object.keys(S.filters).forEach(function(k){
        const picked = S.filters[k];
        if(picked.length) out = out.filter(function(r){ return picked.indexOf(valOf(r, k)) > -1; });
      });
      if(S.q.trim()){
        const q = S.q.trim().toLowerCase();
        out = out.filter(function(r){
          return r.feederName.toLowerCase().indexOf(q) > -1 || r.feederCode.indexOf(q) > -1;
        });
      }
      const k = S.sort.key, sign = S.sort.dir === 'asc' ? 1 : -1;
      out.sort(function(a, b){
        let x, y;
        if(k === 'detectedAt'){ x = a.ts; y = b.ts; }
        else if(k === 'openFor'){ x = parseFloat(a.openFor) || -1; y = parseFloat(b.openFor) || -1; }
        else if(k === 'severity'){ x = SEV_RANK[a.severity]; y = SEV_RANK[b.severity]; }
        else if(k === 'status'){ x = ST_RANK[a.status]; y = ST_RANK[b.status]; }
        else if(k === 'consumers'){ x = a.consumers; y = b.consumers; }
        else { x = valOf(a, k); y = valOf(b, k); }
        if(x < y) return -1 * sign;
        if(x > y) return 1 * sign;
        return 0;
      });
      return out;
    }
    function anyFilter(){
      return S.q.trim() !== '' || Object.keys(S.filters).some(function(k){ return S.filters[k].length > 0; });
    }

    /* ---------------- table head ---------------- */
    function renderHead(){
      const tr = $('#head-row');
      tr.innerHTML = '';
      COLS.forEach(function(c){
        const th = el('th');
        const on = (c.sort && S.sort.key === c.key) || (c.filter && S.filters[c.key].length);
        const b = el('button', 'th-in' + (on ? ' is-on' : ''));
        b.innerHTML = esc(c.label) + '<span class="ico">' +
          (c.filter ? '<svg width="16" height="16"><use href="#i-filter"/></svg>'
                    : '<svg width="16" height="16"><use href="#i-sort"/></svg>') + '</span>';
        b.addEventListener('click', function(e){
          e.stopPropagation();
          if(c.filter) openFilterDrop(c.key, b);
          else {
            S.sort = {key:c.key, dir: S.sort.key === c.key && S.sort.dir === 'desc' ? 'asc' : 'desc'};
            render();
          }
        });
        th.appendChild(b);
        tr.appendChild(th);
      });
      const act = el('th', 'col-act');
      act.innerHTML = '<span class="sr">View on map</span>';
      tr.appendChild(act);
    }

    /* ---------------- table body ---------------- */
    function skeleton(){
      const body = $('#body');
      body.innerHTML = '';
      for(let i = 0; i < 6; i++){
        const tr = el('tr');
        COLS.forEach(function(c, j){
          const td = el('td');
          td.appendChild(el('div', 'sk', ''));
          td.firstChild.style.width = (j === 0 || j === 5 || j === 6) ? '80%' : '48%';
          tr.appendChild(td);
        });
        const a = el('td', 'col-act');
        a.innerHTML = '<span class="sk" style="display:inline-block;width:22px;height:22px;border-radius:999px"></span>';
        tr.appendChild(a);
        body.appendChild(tr);
      }
    }
    function renderBody(list){
      const body = $('#body');
      body.innerHTML = '';
      list.forEach(function(r){
        const tr = el('tr');
        if(S.selected && S.selected.id === r.id) tr.className = 'is-sel';
        if(r.status === 'Dismissed') tr.className += ' is-muted';
        tr.innerHTML =
          '<td><span class="cell-lead">' + esc(r.detectedAt) + '</span></td>' +
          '<td>' + esc(r.openFor) + '</td>' +
          '<td><span class="cell-lead">' + esc(r.type) + '</span></td>' +
          '<td><span class="pill ' + SEV_PILL[r.severity] + '">' + esc(r.severity) + '</span></td>' +
          '<td>' + esc(r.subdivision) + '</td>' +
          '<td><span class="cell-lead trunc" title="' + esc(r.feederName) + '">' + esc(r.feederName) + '</span><br><span class="cell-sub">' + esc(r.feederCode) + '</span></td>' +
          '<td><span class="cell-pair"><span class="cell-lead">' + esc(r.assetType) + '</span><span class="dot-sep">•</span><span class="trunc" title="' + esc(r.assetName) + '">' + esc(r.assetName) + '</span></span></td>' +
          '<td><span class="cell-num">' + r.consumers + '</span></td>' +
          '<td><span class="pill ' + ST_PILL[r.status] + '">' + esc(r.status) + '</span></td>' +
          '<td class="col-act"><button class="pin-btn" data-map="' + esc(r.id) + '" title="View ' +
            esc(r.assetName) + ' on the map" aria-label="View ' + esc(r.assetName) + ' on the map">' +
            '<svg width="22" height="22"><use href="#i-pin"/></svg></button></td>';
        tr.addEventListener('click', function(e){
          if(e.target.closest('[data-map]')) return;
          select(r);
        });
        body.appendChild(tr);
      });
    }

    /* ---------------- empty state ---------------- */
    function renderState(list){
      const slot = $('#state-slot');
      slot.innerHTML = '';
      if(S.loading || list.length) return;
      const filtered = anyFilter();
      const box = el('div', 'empty');
      box.innerHTML =
        '<span class="empty-ico">' + ico(filtered ? 'i-search' : 'i-alert', 24) + '</span>' +
        '<p class="empty-title">' + (filtered ? 'No anomalies match these filters' : 'No anomalies in ' + esc(S.period)) + '</p>' +
        '<p class="empty-sub">' + (filtered
          ? 'Try a wider date range, or clear the column filters and search to see everything detected in ' + esc(S.period) + '.'
          : 'Nothing was flagged on this network during the period. Pick another month to look further back.') + '</p>';
      const acts = el('div', 'empty-acts');
      if(filtered){
        const b = el('button', 'btn btn-sec', 'Clear filters');
        b.addEventListener('click', resetFilters);
        acts.appendChild(b);
      }
      const b2 = el('button', 'btn btn-sec', 'Change period');
      b2.addEventListener('click', function(e){ e.stopPropagation(); togglePop('#period-pop'); });
      acts.appendChild(b2);
      box.appendChild(acts);
      slot.appendChild(box);
    }
    function render(){
      const list = rows();
      renderHead();
      if(S.loading) skeleton(); else renderBody(list);
      $('#count-pill').textContent = S.loading ? '…' : list.length;
      $('#reset-btn').hidden = !anyFilter();
      renderState(list);
    }
    function resetFilters(){
      S.filters = {type:[], subdivision:[], feeder:[], asset:[]};
      S.q = ''; $('#q').value = ''; render();
    }

    /* ---------------- column filter dropdown ---------------- */
    let fdropKey = null, fdropDraft = [];
    function openFilterDrop(key, anchor){
      const d = $('#fdrop');
      if(fdropKey === key && d.classList.contains('is-open')){ closeFilterDrop(); return; }
      closeAllPops();
      fdropKey = key;
      fdropDraft = S.filters[key].slice();
      $('#fdrop-q').value = '';
      paintFilterOpts();
      const r = anchor.getBoundingClientRect();
      d.classList.add('is-open');
      const w = d.offsetWidth;
      d.style.top = (r.bottom + 8) + 'px';
      d.style.left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12)) + 'px';
      $('#fdrop-q').focus();
    }
    function closeFilterDrop(){ $('#fdrop').classList.remove('is-open'); fdropKey = null; }
    function paintFilterOpts(){
      const list = $('#fdrop-list');
      const q = $('#fdrop-q').value.trim().toLowerCase();
      const pool = DATA.filter(function(r){ return r.monthKey === S.period; });
      const opts = [];
      pool.forEach(function(r){ const v = valOf(r, fdropKey); if(opts.indexOf(v) < 0) opts.push(v); });
      opts.sort();
      const shown = opts.filter(function(o){ return o.toLowerCase().indexOf(q) > -1; });
      list.innerHTML = '';
      const all = el('button', 'fopt' + (fdropDraft.length === 0 ? ' is-on' : ''),
        '<span class="cbx">' + ico('i-check', 12) + '</span><span class="lbl">All</span>');
      all.addEventListener('click', function(){ fdropDraft = []; paintFilterOpts(); });
      list.appendChild(all);
      shown.forEach(function(o){
        const on = fdropDraft.indexOf(o) > -1;
        const b = el('button', 'fopt' + (on ? ' is-on' : ''),
          '<span class="cbx">' + ico('i-check', 12) + '</span><span class="lbl">' + esc(o) + '</span>');
        b.addEventListener('click', function(){
          const i = fdropDraft.indexOf(o);
          if(i > -1) fdropDraft.splice(i, 1); else fdropDraft.push(o);
          paintFilterOpts();
        });
        list.appendChild(b);
      });
      if(!shown.length) list.appendChild(el('div', '', '<p style="padding:16px 8px;color:var(--gray-500)">No matches</p>'));
    }
    $('#fdrop-q').addEventListener('input', paintFilterOpts);
    $('#fdrop-clear').addEventListener('click', function(){ fdropDraft = []; paintFilterOpts(); });
    $('#fdrop-apply').addEventListener('click', function(){
      S.filters[fdropKey] = fdropDraft.slice(); closeFilterDrop(); render();
    });
    $('#fdrop').addEventListener('click', function(e){ e.stopPropagation(); });

    /* ---------------- popovers ---------------- */
    function closeAllPops(){ document.querySelectorAll('.pop').forEach(function(p){ p.classList.remove('is-open'); }); }
    function togglePop(sel){
      const p = $(sel), was = p.classList.contains('is-open');
      closeAllPops(); closeFilterDrop();
      if(!was) p.classList.add('is-open');
    }
    function buildPop(sel, items, current, onPick){
      const p = $(sel);
      p.innerHTML = '';
      items.forEach(function(it){
        const b = el('button', 'pop-item' + (it === current ? ' is-sel' : ''),
          esc(it) + (it === current ? '<span class="tick">' + ico('i-check', 16) + '</span>' : ''));
        b.addEventListener('click', function(){ onPick(it); closeAllPops(); });
        p.appendChild(b);
      });
    }
    const PERIODS = ['Jun 2026', 'May 2026', 'Apr 2026'];
    const SCOPES  = ['Kota Circle', 'Jaipur City Circle', 'Alwar Circle', 'All Circles'];
    function paintPops(){
      buildPop('#period-pop', PERIODS, S.period, function(v){
        S.period = v; $('#period-label').textContent = v;
        S.filters = {type:[], subdivision:[], feeder:[], asset:[]}; 
        closePanel(); paintPops(); render();
      });
      buildPop('#scope-pop', SCOPES, S.scope, function(v){
        S.scope = v; $('#scope-label').textContent = v; paintPops();
      });
    }
    $('#period-btn').addEventListener('click', function(e){ e.stopPropagation(); togglePop('#period-pop'); });
    $('#scope-btn').addEventListener('click',  function(e){ e.stopPropagation(); togglePop('#scope-pop'); });
    document.addEventListener('click', function(){ closeAllPops(); closeFilterDrop(); });
    document.addEventListener('keydown', function(e){
      if(e.key !== 'Escape') return;
      if($('#modal').classList.contains('is-open') || $('#xmodal').classList.contains('is-open')) return closeModal();
      if($('#fdrop').classList.contains('is-open')) return closeFilterDrop();
      closeAllPops(); closePanel();
    });

    /* ---------------- trend chart ---------------- */
    /* One series over time against a fixed threshold -> line + reference line.
       Grid/axes: solid hairlines. Dashing is reserved for the threshold.
       Breach is a status, so it is red AND carries a written note, never colour alone.
       Palette checked with the dataviz validator: #6172F3 vs #F04438, CVD dE 28.1 (protan). */
    const CH = {W:340, H:136, L:40, R:12, T:14, B:24};

    function withUnit(v, unit){ return unit ? (unit === '%' ? v + unit : v + ' ' + unit) : v; }
    function nfmt(v){
      const a = Math.abs(v);
      const dp = a < 10 ? 2 : (a < 100 ? 1 : 0);
      let out = v.toFixed(dp);
      if(out.indexOf('.') > -1) out = out.replace(/0+$/, '').replace(/\.$/, '');
      return out;
    }
    function seriesFor(r){
      const t = TYPES[r.typeKey], n = 16;
      let seed = (r.consumers * 7919 + r.id.charCodeAt(r.id.length - 1) * 131) % 2147483647;
      const rnd = function(){ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      const turn = Math.round(n * 0.55);
      const spanA = Math.abs(t.base - t.thrN) || Math.abs(t.obsN - t.base) * 0.2;
      const out = [];
      for(let i = 0; i < n; i++){
        let v;
        if(i < turn){
          v = t.base + (rnd() - 0.5) * spanA * 0.45;
        } else {
          const k = (i - turn + 1) / (n - turn);
          v = t.base + (t.obsN - t.base) * Math.pow(k, 0.8) + (rnd() - 0.5) * Math.abs(t.obsN - t.base) * 0.08;
        }
        if(t.floor != null) v = Math.max(t.floor, v);
        out.push(t.step ? Math.round(v) : v);
      }
      out[n - 1] = t.obsN;
      return out;
    }
    function lineD(pts, step){
      if(!pts.length) return '';
      let d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for(let i = 1; i < pts.length; i++){
        d += step ? (' H' + pts[i].x.toFixed(1) + ' V' + pts[i].y.toFixed(1))
                  : (' L' + pts[i].x.toFixed(1) + ' ' + pts[i].y.toFixed(1));
      }
      return d;
    }
    function chartFor(r){
      const t = TYPES[r.typeKey], vals = seriesFor(r), n = vals.length;
      const pw = CH.W - CH.L - CH.R, ph = CH.H - CH.T - CH.B;
      let lo = Math.min.apply(null, vals.concat([t.thrN]));
      let hi = Math.max.apply(null, vals.concat([t.thrN]));
      if(hi === lo){ hi = lo + 1; lo = lo - 1; }
      const padv = (hi - lo) * 0.14; lo -= padv; hi += padv;
      const X = function(i){ return CH.L + pw * i / (n - 1); };
      const Y = function(v){ return CH.T + ph - ((v - lo) / (hi - lo)) * ph; };
      const bad = function(v){ return t.dir === 'above' ? v > t.thrN : v < t.thrN; };
      let bi = -1;
      for(let i = 0; i < n; i++){ if(bad(vals[i])){ bi = i; break; } }
      const pts = vals.map(function(v, i){ return {x:X(i), y:Y(v)}; });

      let safe, hot = [];
      if(bi < 0){ safe = pts; }
      else if(bi === 0){ safe = []; hot = pts; }
      else {
        const v0 = vals[bi - 1], v1 = vals[bi];
        const f = (v1 === v0) ? 0 : (t.thrN - v0) / (v1 - v0);
        const cross = {x:X(bi - 1) + (X(bi) - X(bi - 1)) * f, y:Y(t.thrN)};
        safe = pts.slice(0, bi).concat([cross]);
        hot  = [cross].concat(pts.slice(bi));
      }
      const ty = Y(t.thrN), last = pts[n - 1];
      const breached = bi >= 0;
      const g = ['#F2F4F7'];

      const svg =
        '<svg id="chart-svg" viewBox="0 0 ' + CH.W + ' ' + CH.H + '" tabindex="0" role="img" aria-label="' +
          esc(t.param + ' across ' + n + ' samples. Threshold ' + t.thr + '. Latest ' + r.reading.obs +
              (breached ? ', breaching from sample ' + (bi + 1) + '.' : ', within threshold.')) + '">' +
          /* solid hairline grid */
          '<line x1="' + CH.L + '" y1="' + CH.T + '" x2="' + (CH.W - CH.R) + '" y2="' + CH.T + '" stroke="' + g[0] + '"/>' +
          '<line x1="' + CH.L + '" y1="' + (CH.T + ph / 2) + '" x2="' + (CH.W - CH.R) + '" y2="' + (CH.T + ph / 2) + '" stroke="' + g[0] + '"/>' +
          '<line x1="' + CH.L + '" y1="' + (CH.T + ph) + '" x2="' + (CH.W - CH.R) + '" y2="' + (CH.T + ph) + '" stroke="' + g[0] + '"/>' +
          /* y ticks */
          '<text x="' + (CH.L - 6) + '" y="' + (CH.T + 3) + '" text-anchor="end" font-size="9" fill="#667085">' + esc(nfmt(hi)) + '</text>' +
          '<text x="' + (CH.L - 6) + '" y="' + (CH.T + ph + 3) + '" text-anchor="end" font-size="9" fill="#667085">' + esc(nfmt(lo)) + '</text>' +
          /* threshold: the one dashed rule in the chart */
          '<line x1="' + CH.L + '" y1="' + ty.toFixed(1) + '" x2="' + (CH.W - CH.R) + '" y2="' + ty.toFixed(1) +
            '" stroke="#98A2B3" stroke-dasharray="4 3"/>' +
          '<text x="' + (CH.L + 3) + '" y="' + (ty - 5).toFixed(1) + '" font-size="9" fill="#667085">Threshold ' + esc(t.thr) + '</text>' +
          /* series */
          (safe.length > 1 ? '<path d="' + lineD(safe, t.step) + '" fill="none" stroke="#6172F3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' : '') +
          (hot.length  > 1 ? '<path d="' + lineD(hot,  t.step) + '" fill="none" stroke="#F04438" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' : '') +
          /* end marker: 9px dot with a 2px surface ring */
          '<circle cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="4.5" fill="' + (breached ? '#F04438' : '#6172F3') + '" stroke="#fff" stroke-width="2"/>' +
          /* hover layer */
          '<line id="chart-cross" x1="0" y1="' + CH.T + '" x2="0" y2="' + (CH.T + ph) + '" stroke="#D0D5DD" stroke-width="1" opacity="0"/>' +
          '<circle id="chart-cursor" r="4" fill="#101828" stroke="#fff" stroke-width="2" opacity="0"/>' +
          '<rect id="chart-hit" x="' + CH.L + '" y="' + CH.T + '" width="' + pw + '" height="' + ph + '" fill="transparent"/>' +
          /* x ticks */
          '<text x="' + CH.L + '" y="' + (CH.H - 6) + '" font-size="9" fill="#667085">' + esc(tPart(r.ts - 36e5 * 6)) + '</text>' +
          '<text x="' + (CH.W - CH.R) + '" y="' + (CH.H - 6) + '" text-anchor="end" font-size="9" fill="#667085">latest</text>' +
        '</svg>';

      const lim = withUnit(nfmt(t.thrN), t.unit);
      const note = breached
        ? 'Crossed ' + lim + ' at sample ' + (bi + 1) + ' of ' + n + ', then stayed ' + t.dir + ' it.'
        : 'Stayed within ' + lim + ' across all ' + n + ' samples.';
      return {svg:svg, vals:vals, n:n, X:X, Y:Y, t:t, note:note, breached:breached, pw:pw};
    }
    function wireChart(c, r){
      const svg = $('#chart-svg'); if(!svg) return;
      const cross = $('#chart-cross'), cur = $('#chart-cursor'), read = $('#chart-read');
      const show = function(i){
        i = Math.max(0, Math.min(c.n - 1, i));
        const x = c.X(i), y = c.Y(c.vals[i]);
        cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('opacity', '1');
        cur.setAttribute('cx', x); cur.setAttribute('cy', y); cur.setAttribute('opacity', '1');
        read.textContent = withUnit(nfmt(c.vals[i]), c.t.unit) + '  ·  sample ' + (i + 1);
        S.chartIdx = i;
      };
      const clear = function(){
        cross.setAttribute('opacity', '0'); cur.setAttribute('opacity', '0');
        read.textContent = r.reading.obs;
      };
      const idxAt = function(clientX){
        const b = svg.getBoundingClientRect();
        const vx = (clientX - b.left) / b.width * CH.W;
        return Math.round((vx - CH.L) / c.pw * (c.n - 1));
      };
      svg.addEventListener('mousemove', function(e){ show(idxAt(e.clientX)); });
      svg.addEventListener('mouseleave', clear);
      svg.addEventListener('focus', function(){ show(S.chartIdx == null ? c.n - 1 : S.chartIdx); });
      svg.addEventListener('blur', clear);
      svg.addEventListener('keydown', function(e){
        if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        show((S.chartIdx == null ? c.n - 1 : S.chartIdx) + (e.key === 'ArrowRight' ? 1 : -1));
      });
    }

    /* ---------------- detail panel ---------------- */
    function kv(k, v, cls){
      return '<div class="kv"><div class="kv-k">' + esc(k) + '</div><div class="kv-v ' + (cls || '') + '">' + v + '</div></div>';
    }
    function select(r){
      if(S.selected !== r && S.mode === 'edit') exitEdit();
      S.selected = r;
      $('#panel-ctx').textContent = r.assetName;
      const sevPill = '<span class="pill ' + SEV_PILL[r.severity] + '">' + esc(r.severity) + '</span>';
      const stPill  = '<span class="pill ' + ST_PILL[r.status] + '">' + esc(r.status) + '</span>';

      $('#pane-general').innerHTML =
        '<div class="sec-head"><span class="sec-ico">' + ico('i-info', 16) + '</span><span class="sec-name">General</span></div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Anomaly Details</div>' +
          kv('Anomaly ID', esc(r.id)) +
          kv('Anomaly Type', esc(r.type)) +
          kv('Severity', sevPill) +
          kv('Status', stPill) +
          kv('Priority', esc(r.priority), r.priority === 'Critical' ? 'crit' : '') +
          kv('Detected By', esc(r.detectedBy)) +
        '</div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Asset Details</div>' +
          '<div class="asset-card"><div class="asset-top"><span class="asset-img"></span>' +
            '<span style="min-width:0"><span class="asset-nm">' + esc(r.assetName) + '</span><br>' +
            '<span class="asset-code">' + esc(r.assetId) + '</span></span></div>' +
            '<dl class="asset-rows">' +
              '<div class="asset-row"><dt>Feeder Name</dt><dd>' + esc(r.feederName) + '</dd></div>' +
              '<div class="asset-row"><dt>Feeder Code</dt><dd>' + esc(r.feederCode) + '</dd></div>' +
              '<div class="asset-row"><dt>Asset Type</dt><dd>' + esc(r.assetType) + '</dd></div>' +
              '<div class="asset-row"><dt>Subdivision</dt><dd>' + esc(r.subdivision) + '</dd></div>' +
            '</dl></div>' +
        '</div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Location</div>' +
          kv('Geo', esc(r.geo) + '<button class="copy-btn" data-copy="' + esc(r.geo) + '" aria-label="Copy coordinates">' + ico('i-copy', 16) + '</button>') +
          kv('Asset Name', esc(r.assetName)) +
          kv('Substation Code', esc(r.substation)) +
        '</div>';

      const chart = chartFor(r);
      $('#pane-readings').innerHTML =
        '<div class="sec-head"><span class="sec-ico">' + ico('i-pulse', 16) + '</span><span class="sec-name">Readings</span></div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Trend</div>' +
          '<div class="chart-head"><span class="chart-ttl">' + esc(r.reading.param) + '</span>' +
            '<span class="chart-read" id="chart-read">' + esc(r.reading.obs) + '</span></div>' +
          '<div class="chart-wrap">' + chart.svg + '</div>' +
          '<p class="chart-note"><span class="chart-dot' + (chart.breached ? '' : ' ok') + '"></span>' +
            '<span>' + esc(chart.note) + '</span></p>' +
        '</div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Measurement</div>' +
          kv('Parameter', esc(r.reading.param)) +
          kv('Threshold', esc(r.reading.thr)) +
          kv('Observed', esc(r.reading.obs), 'crit') +
          kv('Deviation', esc(r.reading.dev), 'crit') +
        '</div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Window</div>' +
          kv('First Seen', esc(r.firstSeen)) +
          kv('Open For', esc(r.openFor) + (r.openFor === '—' ? '' : ' h')) +
          kv('Samples Breaching', String(r.samples)) +
          kv('Affected Consumers', String(r.consumers)) +
        '</div>';

      $('#pane-assign').innerHTML =
        '<div class="sec-head"><span class="sec-ico">' + ico('i-link', 16) + '</span><span class="sec-name">Assign</span></div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Administration</div>' +
          kv('Officer In-charge', esc(r.people.officer)) +
          kv('Assign To', esc(r.people.assignTo)) +
          kv('Contact', esc(r.people.contact)) +
          kv('Approval From', esc(r.people.approver)) +
        '</div>';

      S.chartIdx = null;
      wireChart(chart, r);
      $('#panel').classList.add('is-open');
      if (root) root.classList.add('panel-open');
      setTab('general');
      render();
    }
    function closePanel(){
      $('#panel').classList.remove('is-open');
      $('#panel').classList.remove('is-edit');
      if (root) root.classList.remove('panel-open');
      S.mode = 'view'; S.selected = null; render();
    }
    function setTab(name){
      document.querySelectorAll('.ptab').forEach(function(t){ t.classList.toggle('is-on', t.dataset.tab === name); });
      document.querySelectorAll('.ptab-pane').forEach(function(p){ p.classList.toggle('is-on', p.dataset.pane === name); });
      $('.panel-body').scrollTop = 0;
    }
    document.querySelectorAll('.ptab').forEach(function(t){ t.addEventListener('click', function(){ setTab(t.dataset.tab); }); });
    $('#panel-close').addEventListener('click', function(){
      if(S.mode === 'edit') exitEdit(); else closePanel();
    });
    $('#panel').addEventListener('click', function(e){
      const b = e.target.closest('[data-copy]');
      if(!b) return;
      if(navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).catch(function(){});
      toast('ok', 'Copied', b.dataset.copy + ' copied to clipboard.');
    });

    /* ---------------- edit form ---------------- */
    const CAUSES    = ['Under Investigation','Equipment Fault','Overloading','Load Imbalance',
                       'Meter Tamper','Communication Fault','Transformer Maintenance'];
    const PRIORITY  = ['Critical','High','Normal'];
    const SEVERITY  = ['Critical','High','Medium','Low'];
    const ASSIGNEES = ['Unassigned','Rajesh Kumar • FI, Prithipura Feeder',
                       'Sunita Meena • FI, Kota South','Harish Sharma • FI, Ahinsa Nagar'];
    const APPROVERS = ['Vishal Agrawal','Amit Desai','Rajesh Kumar'];

    const pad2 = function(n){ return String(n).padStart(2,'0'); };
    function dPart(ts){ const d = new Date(ts); return d.getFullYear() + '-' + pad2(d.getMonth()+1) + '-' + pad2(d.getDate()); }
    function tPart(ts){ const d = new Date(ts); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
    function opts(list, cur){
      return list.map(function(o){
        return '<option value="' + esc(o) + '"' + (o === cur ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('');
    }
    function fld(label, control, o){
      o = o || {};
      return '<div class="fld" data-fld="' + (o.name || '') + '">' +
        '<label class="fld-lbl">' + esc(label) + (o.req ? '<span class="req">*</span>' : '') + '</label>' +
        control +
        (o.hint ? '<p class="fld-hint">' + esc(o.hint) + '</p>' : '') +
        '<p class="fld-err" hidden>' + ico('i-alert', 14) + '<span></span></p>' +
      '</div>';
    }

    function enterEdit(r){
      S.mode = 'edit';
      S.draft = {
        severity:r.severity, cause:r.cause, priority:r.priority,
        firstDate:dPart(r.ts), firstTime:tPart(r.ts),
        hasTarget:false, targetDate:dPart(r.ts + 864e5), targetTime:'17:00', targetDur:'08:00',
        assignTo:r.people.assignTo, approver:r.people.approver
      };
      const d = S.draft;

      $('#pane-edit').innerHTML =
        '<div class="sec-head"><span class="sec-ico">' + ico('i-info',16) + '</span><span class="sec-name">Asset Details</span></div>' +
        '<div class="sec-card">' +
          '<div class="asset-card" style="margin:12px 0"><div class="asset-top"><span class="asset-img"></span>' +
            '<span style="min-width:0"><span class="asset-nm">' + esc(r.assetName) + '</span><br>' +
            '<span class="asset-code">' + esc(r.assetId) + '</span></span></div>' +
            '<dl class="asset-rows">' +
              '<div class="asset-row"><dt>Feeder Name</dt><dd>' + esc(r.feederName) + '</dd></div>' +
              '<div class="asset-row"><dt>Feeder Code</dt><dd>' + esc(r.feederCode) + '</dd></div>' +
              '<div class="asset-row"><dt>Asset Type</dt><dd>' + esc(r.assetType) + '</dd></div>' +
              '<div class="asset-row"><dt>Subdivision</dt><dd>' + esc(r.subdivision) + '</dd></div>' +
            '</dl></div>' +
        '</div>' +

        '<div class="sec-head"><span class="sec-ico">' + ico('i-pulse',16) + '</span><span class="sec-name">Triage</span></div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">Detection</div>' +
          '<div class="fld"><label class="fld-lbl">Detected By</label>' +
            '<div class="fld-ro">' + esc(r.detectedBy) + '</div>' +
            '<p class="fld-hint">' + esc(r.reading.param + ' — ' + r.reading.obs + ' against ' + r.reading.thr) + '</p></div>' +
          fld('Severity',
            '<div class="radios" data-radio="severity">' + SEVERITY.map(function(v){
              return '<button type="button" class="radio' + (v === d.severity ? ' is-on' : '') + '" data-val="' + esc(v) + '">' +
                     '<span class="dot"></span>' + esc(v) + '</button>';
            }).join('') + '</div>', {req:true, name:'severity'}) +
          fld('Cause', '<select class="ctl" data-k="cause">' + opts(CAUSES, d.cause) + '</select>', {name:'cause'}) +
          fld('Priority', '<select class="ctl" data-k="priority">' + opts(PRIORITY, d.priority) + '</select>', {name:'priority'}) +
        '</div>' +

        '<div class="sec-head"><span class="sec-ico">' + ico('i-pulse',16) + '</span><span class="sec-name">Window</span></div>' +
        '<div class="sec-card">' +
          '<div class="sec-label">First Seen</div>' +
          '<div class="subgroup">' +
            fld('Select Date', '<span class="ctl-ico">' + ico('i-cal') + '<input type="date" class="ctl" data-k="firstDate" value="' + d.firstDate + '"></span>', {req:true, name:'firstDate'}) +
            fld('Select Time', '<span class="ctl-ico">' + ico('i-cal') + '<input type="time" class="ctl" data-k="firstTime" value="' + d.firstTime + '"></span>', {name:'firstTime'}) +
          '</div>' +
          '<div class="subgroup is-off" id="target-group">' +
            '<button type="button" class="chk-row" id="target-toggle">' +
              '<span class="chk">' + ico('i-check',12) + '</span>' +
              '<span><span class="chk-ttl">Set Resolution Target</span>' +
              '<p class="fld-hint">Raises a reminder if the anomaly is still open.</p></span>' +
            '</button>' +
            fld('Select Date', '<span class="ctl-ico">' + ico('i-cal') + '<input type="date" class="ctl" data-k="targetDate" value="' + d.targetDate + '"></span>', {req:true, name:'targetDate'}) +
            fld('Select Time', '<span class="ctl-ico">' + ico('i-cal') + '<input type="time" class="ctl" data-k="targetTime" value="' + d.targetTime + '"></span>', {name:'targetTime'}) +
            fld('Duration', '<span class="ctl-ico">' + ico('i-cal') + '<input type="text" class="ctl" data-k="targetDur" value="' + d.targetDur + '"></span>', {name:'targetDur'}) +
          '</div>' +
        '</div>' +

        '<div class="sec-head"><span class="sec-ico">' + ico('i-link',16) + '</span><span class="sec-name">Assignee Details</span></div>' +
        '<div class="sec-card">' +
          fld('Assign To', '<select class="ctl" data-k="assignTo">' + opts(ASSIGNEES, d.assignTo) + '</select>', {req:true, name:'assignTo'}) +
          fld('Approval From', '<select class="ctl" data-k="approver">' + opts(APPROVERS, d.approver) + '</select>', {name:'approver'}) +
        '</div>';

      $('#panel').classList.add('is-edit');
      $('.panel-title').textContent = 'Update Anomaly';
      $('#submit-btn').textContent = 'Submit';
      $('.panel-body').scrollTop = 0;
    }

    function exitEdit(){
      S.mode = 'view'; S.draft = null;
      $('#panel').classList.remove('is-edit');
      $('.panel-title').textContent = 'Anomaly Details';
      $('#submit-btn').textContent = 'Submit for Approval';
      $('.panel-body').scrollTop = 0;
    }

    /* form wiring (delegated, so it survives a re-render) */
    $('#pane-edit').addEventListener('click', function(e){
      if(!S.draft) return;
      const radio = e.target.closest('.radio');
      if(radio){
        const group = radio.closest('.radios');
        group.querySelectorAll('.radio').forEach(function(b){ b.classList.toggle('is-on', b === radio); });
        group.classList.remove('is-bad');
        S.draft[group.dataset.radio] = radio.dataset.val;
        clearErr(group.closest('.fld'));
        return;
      }
      if(e.target.closest('#target-toggle')){
        const btn = $('#target-toggle'), grp = $('#target-group');
        S.draft.hasTarget = !S.draft.hasTarget;
        btn.classList.toggle('is-on', S.draft.hasTarget);
        grp.classList.toggle('is-off', !S.draft.hasTarget);
      }
    });
    $('#pane-edit').addEventListener('change', function(e){
      const c = e.target.closest('[data-k]');
      if(!c || !S.draft) return;
      S.draft[c.dataset.k] = c.value;
      c.classList.remove('is-bad');
      clearErr(c.closest('.fld'));
    });
    function clearErr(f){ if(!f) return; const p = f.querySelector('.fld-err'); if(p) p.hidden = true; }
    function setErr(name, msg){
      const f = $('#pane-edit [data-fld="' + name + '"]');
      if(!f) return;
      const p = f.querySelector('.fld-err');
      p.querySelector('span').textContent = msg;
      p.hidden = false;
      const c = f.querySelector('.ctl'); if(c) c.classList.add('is-bad');
      const g = f.querySelector('.radios'); if(g) g.classList.add('is-bad');
      return f;
    }

    function saveEdit(){
      const r = S.selected, d = S.draft;
      if(!r || !d) return;
      $('#pane-edit').querySelectorAll('.fld-err').forEach(function(p){ p.hidden = true; });
      $('#pane-edit').querySelectorAll('.is-bad').forEach(function(n){ n.classList.remove('is-bad'); });

      let first = null;
      const bad = function(name, msg){ const f = setErr(name, msg); if(!first) first = f; };
      if(!d.firstDate) bad('firstDate', 'Pick the date the anomaly was first seen.');
      if(d.hasTarget && !d.targetDate) bad('targetDate', 'Pick a target date, or turn the target off.');
      if(d.assignTo === 'Unassigned') bad('assignTo', 'Assign an engineer before sending for approval.');
      if(first){
        first.scrollIntoView({block:'center', behavior:'smooth'});
        toast('err', 'Check the form', 'Some required details are missing.');
        return;
      }

      r.severity = d.severity;
      r.cause    = d.cause;
      r.priority = d.priority;
      r.people   = {officer:r.people.officer, assignTo:d.assignTo, contact:r.people.contact, approver:d.approver};
      const when = new Date(d.firstDate + 'T' + (d.firstTime || '00:00'));
      r.ts = when.getTime();
      r.detectedAt = when.getDate() + ' ' + MONTHS[when.getMonth()] + ' ' + when.getFullYear() + ', ' + tPart(r.ts);
      r.firstSeen = r.detectedAt;
      r.monthKey = MONTHS[when.getMonth()] + ' ' + when.getFullYear();
      r.status = 'In Approval';

      exitEdit();
      select(r);
      openModal('Submitted for Approval',
        'The anomaly has been successfully sent to ' + r.people.approver + ' for Approval.');
      if(r.monthKey !== S.period){
        setTimeout(function(){
          toast('ok', 'Moved out of ' + S.period, 'First seen is now ' + r.detectedAt + ', so it shows under ' + r.monthKey + '.');
        }, 400);
      }
    }

    /* ---------------- modal ---------------- */
    function openModal(title, sub){
      $('#modal-title').textContent = title;
      $('#modal-sub').textContent = sub;
      $('#scrim').classList.add('is-open');
      $('#modal').classList.add('is-open');
      $('#modal-done').focus();
    }
    function closeModal(){
      $('#scrim').classList.remove('is-open');
      $('#modal').classList.remove('is-open');
      $('#xmodal').classList.remove('is-open');
    }
    $('#modal-done').addEventListener('click', closeModal);
    $('#modal-x').addEventListener('click', closeModal);
    $('#scrim').addEventListener('click', closeModal);

    /* ---------------- toast ---------------- */
    let toastTimer = null;
    function toast(kind, title, sub){
      $('#toast-ico').className = 'toast-ico ' + (kind === 'ok' ? 'ok' : 'err');
      $('#toast-title').textContent = title;
      $('#toast-sub').textContent = sub;
      $('#toast').classList.add('is-open');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(hideToast, 6000);
    }
    function hideToast(){ $('#toast').classList.remove('is-open'); }
    $('#toast-x').addEventListener('click', hideToast);

    /* ---------------- export ---------------- */
    S.exp = {scope:'view', cols:COLS.map(function(c){ return c.key; })};

    function csvVal(r, k){
      if(k === 'feeder') return r.feederName + ' (' + r.feederCode + ')';
      if(k === 'asset')  return r.assetType + ' · ' + r.assetName;
      if(k === 'consumers') return String(r.consumers);
      return String(r[k]);
    }
    function csvCell(v){
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }
    function expRows(){
      if(S.exp.scope === 'view') return rows();
      return DATA.filter(function(r){ return r.monthKey === S.period; })
                 .sort(function(a, b){ return b.ts - a.ts; });
    }
    function buildCSV(){
      const cols = COLS.filter(function(c){ return S.exp.cols.indexOf(c.key) > -1; });
      const head = cols.map(function(c){ return csvCell(c.label); }).join(',');
      const body = expRows().map(function(r){
        return cols.map(function(c){ return csvCell(csvVal(r, c.key)); }).join(',');
      });
      return {head:head, body:body, text:[head].concat(body).join('\n')};
    }
    function paintExport(){
      const viewN = rows().length;
      const allN  = DATA.filter(function(r){ return r.monthKey === S.period; }).length;
      $('#xm-scope').textContent = S.scope + ' · ' + S.period;

      $('#xm-rows').innerHTML =
        [{k:'view', t:'Current view', n:viewN}, {k:'all', t:'Everything in ' + S.period, n:allN}]
          .map(function(o){
            return '<button type="button" class="radio' + (S.exp.scope === o.k ? ' is-on' : '') + '" data-scope="' + o.k + '">' +
                   '<span class="dot"></span>' + esc(o.t) + '<span class="xm-count">' + o.n + ' rows</span></button>';
          }).join('');

      $('#xm-cols').innerHTML = COLS.map(function(c){
        const on = S.exp.cols.indexOf(c.key) > -1;
        return '<button type="button" class="xm-col' + (on ? ' is-on' : '') + '" data-col="' + c.key + '">' +
               '<span class="chk">' + ico('i-check', 12) + '</span>' + esc(c.label) + '</button>';
      }).join('');
      $('#xm-all').textContent = S.exp.cols.length === COLS.length ? 'Clear all' : 'Select all';

      const csv = buildCSV();
      const shown = csv.body.slice(0, 3);
      $('#xm-pre').textContent = S.exp.cols.length
        ? [csv.head].concat(shown).join('\n')
        : 'Pick at least one column.';
      const rest = csv.body.length - shown.length;
      $('#xm-more').textContent = !S.exp.cols.length ? ''
        : (csv.body.length === 0 ? 'No rows match the current view.'
           : (rest > 0 ? '+ ' + rest + ' more row' + (rest === 1 ? '' : 's') : 'All rows shown.'));
      $('#xm-copy').disabled = !S.exp.cols.length || csv.body.length === 0;
      $('#xm-copy').style.opacity = $('#xm-copy').disabled ? '.45' : '';
    }
    function openExport(){
      S.exp.scope = 'view';
      $('#xm-pre').style.maxHeight = '';
      paintExport();
      $('#scrim').classList.add('is-open');
      $('#xmodal').classList.add('is-open');
      $('#xm-copy').focus();
    }
    $('#xm-rows').addEventListener('click', function(e){
      const b = e.target.closest('[data-scope]'); if(!b) return;
      S.exp.scope = b.dataset.scope; paintExport();
    });
    $('#xm-cols').addEventListener('click', function(e){
      const b = e.target.closest('[data-col]'); if(!b) return;
      const k = b.dataset.col, i = S.exp.cols.indexOf(k);
      if(i > -1) S.exp.cols.splice(i, 1); else S.exp.cols.push(k);
      paintExport();
    });
    $('#xm-all').addEventListener('click', function(){
      S.exp.cols = S.exp.cols.length === COLS.length ? [] : COLS.map(function(c){ return c.key; });
      paintExport();
    });
    function legacyCopy(text){
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        return !!ok;
      } catch(err){ return false; }
    }
    function showFullCSV(csv){
      /* clipboard refused: put the whole CSV on screen and select it so Cmd/Ctrl+C works */
      const pre = $('#xm-pre');
      pre.textContent = csv.text;
      pre.style.maxHeight = '240px';
      $('#xm-more').textContent = 'Selected below — press ' +
        (/Mac|iP(hone|ad)/.test(navigator.platform) ? '⌘' : 'Ctrl') + '+C to copy.';
      pre.scrollIntoView({block:'nearest', behavior:'smooth'});
      try {
        const rng = document.createRange();
        rng.selectNodeContents(pre);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(rng);
      } catch(err){}
    }
    $('#xm-copy').addEventListener('click', function(){
      const csv = buildCSV();
      const done = function(){
        closeModal();
        toast('ok', 'CSV copied', csv.body.length + ' rows and ' + S.exp.cols.length +
          ' columns copied. Paste into a sheet to keep it.');
      };
      const fallback = function(){
        if(legacyCopy(csv.text)) return done();
        showFullCSV(csv);
        toast('err', 'Copy it by hand', 'This browser blocked clipboard access, so the full CSV is selected in the preview.');
      };
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(csv.text).then(done, fallback);
      } else {
        fallback();
      }
    });
    $('#xm-close').addEventListener('click', closeModal);
    $('#xm-x').addEventListener('click', closeModal);

    /* ---------------- actions ---------------- */
    $('#submit-btn').addEventListener('click', function(){
      if(S.mode === 'edit') return saveEdit();
      const r = S.selected; if(!r) return;
      r.status = 'In Approval';
      openModal('Submitted for Approval',
        'The anomaly has been successfully sent to ' + r.people.approver + ' for Approval.');
      select(r);
    });
    $('#dismiss-btn').addEventListener('click', function(){
      const r = S.selected; if(!r) return;
      r.status = 'Dismissed';
      toast('err', 'Successfully Dismissed',
        r.type + ' on ‘' + r.feederName + '’ at ' + r.detectedAt + ' has been dismissed.');
      closePanel();
    });
    $('#edit-btn').addEventListener('click', function(){ if(S.selected) enterEdit(S.selected); });
    $('#export-btn').addEventListener('click', openExport);
    /* map pin: would hand off to Analytics > Map View, centred on the asset */
    $('#body').addEventListener('click', function(e){
      const b = e.target.closest('[data-map]');
      if(!b) return;
      e.stopPropagation();
      const r = DATA.find(function(x){ return x.id === b.dataset.map; });
      if(!r) return;
      if (window.ELECTRA && window.ELECTRA.goto) {
        window.ELECTRA.goto('map');
        return;
      }
      toast('ok', 'Opening Map View', r.assetType + ' \u00b7 ' + r.assetName + ' at ' + r.geo + '.');
    });
    $('#q').addEventListener('input', function(e){ S.q = e.target.value; render(); });
    $('#reset-btn').addEventListener('click', resetFilters);

    /* ---------------- screens ---------------- */
    function show(id){
      document.querySelectorAll('#view-report-root .screen').forEach(function(s){ s.classList.toggle('is-active', s.id === id); });
      if(id === 'screen-report'){
        S.loading = true; render();
        setTimeout(function(){ S.loading = false; render(); }, 620);
      }
    }
    function go(screen){ show(screen); }
    $('#open-anomaly').addEventListener('click', function(){ go('screen-report'); });
    $('#back-index').addEventListener('click', function(){ closePanel(); go('screen-index'); });
    function route(){ show('screen-index'); }

    /* ---------------- boot ---------------- */
    paintPops();
    $('#period-label').textContent = S.period;
    $('#scope-label').textContent = S.scope;
    route();

  }

  window.ELECTRA_REPORT = { html: html, mount: mount };
})();
