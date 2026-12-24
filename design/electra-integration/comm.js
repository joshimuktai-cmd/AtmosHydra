// Meter communication status: sample meters, every meter/event/loss table, header filters.
(() => {
const DAY = 1440, DAYS = 23, NOW = 22 * DAY + 690;           // 23 Dec 2026, 11:30
const PERIOD = '1 Dec 2026 to 23 Dec 2026', DATASET = 'LT_IoT_Sensor_Alerts';
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[int(0, a.length - 1)];
const pad = n => String(n).padStart(2, '0');
const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
const when = t => `${Math.floor(t / DAY) + 1} Dec 2026, ${hm(t % DAY)}`;
const dur = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + pad(m % 60) + ' min';
const num = n => n.toLocaleString('en-IN');

// ---------------------------------------------------------------- meters
const NAMES = ['Kota (11kV)', 'Bharatpur Substation', 'Jaipur (11kV)', 'Court GSS (11kV)', 'Bharatpur (11kV)',
  'Jaggender Harphul Ke Makan Ke Samne', 'Adarsh Nagar DT', 'Janak Puri C-4 DT', 'Dabri More DT'];
const SUBDIV = ['Sub-Division A', 'Sub-Division B', 'Sub-Division C'];
const N = 2500;
// 80 are not communicating now; 142 lose more than 2 h a day on average, 384 more than 1 h
const order = [...Array(N).keys()].slice(6);
for (let i = order.length - 1; i > 0; i--) { const j = int(0, i); [order[i], order[j]] = [order[j], order[i]]; }
const silent = new Set([2, 3, 5, ...order.slice(0, 77)]);
const heavy = new Set([2, ...order.slice(60, 201)]);          // 142
const medium = new Set(order.slice(201, 443));                // 242
const meters = [];
for (let i = 0; i < N; i++) {
  const notMapped = i === 4 || (i > 20 && i % 157 === 0);
  const type = rnd() < .86 ? 'DT' : pick(['11kV Feeder', 'Substation']);
  const comm = !silent.has(i);
  let power = comm ? (rnd() < .985 ? 'on' : 'off') : (rnd() < .55 ? 'off' : 'unknown');
  if (i === 0) power = 'on'; if (i === 1) power = 'off'; if (i === 2) power = 'off'; if (i === 3) power = 'unknown';
  const health = comm ? (rnd() < .92 ? 88 + rnd() * 12 : 52 + rnd() * 35) : 20 + rnd() * 48;
  meters.push({
    id: String(10000000 + i), comm, power, health,
    sub: notMapped ? 'Not mapped' : SUBDIV[i < 6 ? [0, 0, 1, 0, 0, 0][i] : int(0, 2)],
    asset: notMapped ? 'Not mapped' : (i === 3 ? NAMES[5] : pick(NAMES.filter(n => n !== NAMES[5]))),
    type: notMapped ? 'Not mapped' : type,
    subType: notMapped ? 'Not mapped' : (type === 'DT' ? 'LT Feeder' : 'Bus Bar'),
    code: notMapped ? 'Not mapped' : 'AC' + (100200 + i),
    fl: notMapped ? 'Not mapped' : 'FL-' + (1001 + (i % 37)),
    sap: notMapped ? 'Not mapped' : 'DL-1LDT' + (99055100 + i), mapped: !notMapped, losses: [],
  });
}
// losses: non-overlapping, at least 3 missed readings (45 min), in 15 minute steps
meters.forEach((m, i) => {
  const q = v => Math.round(v / 15) * 15;
  let total = 0;
  if (heavy.has(i)) total = q(int(DAYS * 130, DAYS * 300));
  else if (medium.has(i)) total = q(int(DAYS * 66, DAYS * 114));
  else if (rnd() < .24) total = q(int(45, 240));
  let tail = 0;
  if (!m.comm) {
    tail = i === 2 ? 165 : q(int(45, total ? Math.min(total, 1500) : 420));
    m.losses.push({ start: NOW - tail, end: null, power: m.power === 'off' ? 'Off' : 'Unknown' });
  }
  let rest = total - tail;
  if (rest >= 45) {
    const k = rest > 1500 ? int(4, 7) : rest > 300 ? 2 : 1;
    const span = (NOW - tail - 60) / k;
    for (let j = 0; j < k; j++) {
      const len = Math.max(45, Math.min(q(rest / (k - j)), q(span) - 60));
      const start = q(j * span + rnd() * Math.max(0, span - len - 30));
      m.losses.push({ start, end: start + len, power: rnd() < .7 ? 'On' : rnd() < .6 ? 'Off' : 'Unknown' });
      rest -= len; if (rest < 45) break;
    }
  }
  if (i === 5) Object.assign(m, { never: true, power: 'unknown', health: 0, losses: [] });
  m.losses.sort((a, b) => b.start - a.start);
  m.losses.forEach(l => { l.m = m; l.dur = (l.end ?? NOW) - l.start; });
  m.avg = m.losses.reduce((s, l) => s + l.dur, 0) / DAYS;
  m.last = m.never ? null : m.comm ? NOW - (i % 2 ? 15 : 45) : NOW - tail;
});
const allLosses = meters.flatMap(m => m.losses).sort((a, b) => (a.end !== null) - (b.end !== null) || b.start - a.start);

// ---------------------------------------------------------------- events (the meters on the event based dataset)
const EV = [];
for (let i = 0; i < 400; i++) {
  const m = i < 5 ? meters[[0, 1, 2, 3, 4][i]] : meters[int(0, N - 1)];
  const at = NOW - i * 37 - int(0, 20);
  const name = i < 5 ? ['Communication Loss', 'Power Off', 'Power Off', 'Communication Loss', 'Communication Loss'][i] : pick(['Communication Loss', 'Communication Loss', 'Power Off']);
  EV.push({ eid: String(286801 + 400 - i), name, code: name === 'Power Off' ? '101' : '205', m, at, got: at + int(1, 9) });
}
const eventMeters = meters;

// ---------------------------------------------------------------- cells
const powerWord = { on: ['Power on', 'g'], off: ['Power off', 'r'], unknown: ['Power unknown', 'n'] };
function tags(m) {
  const t = lastSeen(m);
  return `<span class="tags" title="${t}"><span class="tag lamp ${m.comm ? 'g' : 'r'}">${m.comm ? 'Communicating' : 'Not communicating'}</span><span class="tag ${powerWord[m.power][1]}">${powerWord[m.power][0]}</span></span>`;
}
const lastSeen = m => m.never ? 'Never communicated' : 'Last communicated ' + when(m.last);
const hbadge = v => `<span class="badge ${v >= 70 ? 'ok' : v >= 50 ? 'warn' : 'bad'}">${v.toFixed(2)}%</span>`;
const pinImg = document.querySelector('[data-pin]')?.innerHTML || '';
const pinBtn = m => `<button class="pin" title="View on map" aria-label="View on map" ${m.mapped ? '' : 'disabled'}>${pinImg}</button>`;
const assetCell = m => m.asset.startsWith('Jaggender') ? `<b class="asset link" tabindex="0" data-pop="${m.id}">${m.asset}</b>` : `<b>${m.asset}</b>`;
const stack = (n, p) => `<span class="stack"><b>${n}</b><span>${p}%</span></span>`;

// filter choices for a column: values in this dataset, in a fixed sensible order
const uniq = get => rows => [...new Set(rows.map(get))].sort((a, b) => (a === 'Not mapped') - (b === 'Not mapped') || a.localeCompare(b));
const F = {
  meter: { choices: () => ['Communicating', 'Not communicating', 'Power on', 'Power off', 'Power unknown'],
    // two groups in one column: either matches within a group, both groups must match
    test: (m, set) => { const c = m.comm ? 'Communicating' : 'Not communicating', p = powerWord[m.power][0];
      const cs = [...set].filter(v => !v.startsWith('Power')), ps = [...set].filter(v => v.startsWith('Power'));
      return (!cs.length || cs.includes(c)) && (!ps.length || ps.includes(p)); } },
  field: k => ({ choices: uniq(m => m[k]), test: (m, set) => set.has(m[k]) }),
};
const col = (key, label, w, render, extra = {}) => ({ key, label, w, render, ...extra });
// the meter number, then its two status tags in a column of their own
const meterCol = of => [
  col('id', 'Meter ID', 128, r => `<b class="mid">${of(r).id}</b>`, { sort: r => of(r).id }),
  col('meter', 'Status', 264, r => tags(of(r)), { filter: F.meter, of }),
];
const assetCols = of => [
  col('sub', 'Sub-Division', 140, r => of(r).sub, { filter: F.field('sub'), of }),
  col('asset', 'Asset Name', 180, r => assetCell(of(r))),
  col('type', 'Asset Type', 120, r => of(r).type, { filter: F.field('type'), of }),
  col('code', 'Asset Code', 108, r => of(r).code),
  col('subType', 'Sub-asset Type', 138, r => of(r).subType, { filter: F.field('subType'), of }),
  col('sap', 'DT SAP ID', 150, r => of(r).sap),
  col('fl', 'FL Code', 100, r => of(r).fl, { filter: F.field('fl'), of }),
];
const self = m => m, via = r => r.m;
const pinCol = of => col('pin', '', 56, r => pinBtn(of(r)), { cls: 'pc-pin' });
const meterCols = kind => [
  ...meterCol(self), col('upd', 'Updated At (IST)', 148, m => m.never ? 'Never communicated' : when(m.last), { sort: m => m.last ?? -1 }), ...assetCols(self),
  ...(kind === 'freq' ? [
    col('c', 'Complete Data Instances', 118, m => stack(Math.round(m.health * 2.3), Math.round(m.health * .45))),
    col('p', 'Partial Data Instances', 112, () => stack(232, 44)),
    col('n', 'No Data Instances', 108, m => stack(Math.round((100 - m.health) * 2), Math.round((100 - m.health) / 4))),
  ] : [col('ev', 'Events Recieved', 120, () => '<b>2480</b>')]),
  col('health', 'Health', 108, m => hbadge(m.health), { sort: m => m.health }), pinCol(self),
];
const timeCols = [
  col('at', 'Occurred At (IST)', 156, e => when(e.at), { sort: e => e.at }),
  col('got', 'Received At (IST)', 156, e => when(e.got), { sort: e => e.got }),
];
const alarmName = col('name', 'Alarm Name', 168, e => `<b>${e.name}</b>`, { filter: { choices: () => ['Communication Loss', 'Power Off'], test: (e, set) => set.has(e.name) }, of: self });
const bucket = l => l.dur <= 60 ? 'Up to 1 hour' : l.dur <= 120 ? '1 to 2 hours' : 'More than 2 hours';
const lossCols = [
  col('start', 'Loss Start (IST)', 156, l => when(l.start), { sort: l => l.start }),
  col('end', 'Loss End (IST)', 156, l => l.end === null ? '<span class="tag r">Ongoing</span>' : when(l.end),
    { filter: { choices: () => ['Ongoing', 'Ended'], test: (l, set) => set.has(l.end === null ? 'Ongoing' : 'Ended') }, of: self, sort: l => l.end ?? Infinity }),
  col('dur', 'Duration', 116, l => `<b>${dur(l.dur)}</b>`, { sort: l => l.dur,
    filter: { choices: () => ['Up to 1 hour', '1 to 2 hours', 'More than 2 hours'], test: (l, set) => set.has(bucket(l)) }, of: self }),
  col('power', 'Last Known Power', 128, l => l.power, { filter: { choices: () => ['On', 'Off', 'Unknown'], test: (l, set) => set.has(l.power) }, of: self }),
];

// ---------------------------------------------------------------- the table
const grids = {};
class Grid {
  constructor(name, o) {
    Object.assign(this, { name, filters: {}, q: '', sortBy: null, shown: 0, empty: 'No meters match these filters' }, o);
    this.el = document.querySelector(`[data-grid="${name}"]`);
    grids[name] = this; this.draw();
  }
  view() {
    const q = this.q.toLowerCase();
    let rows = this.rows.filter(r => this.cols.every(c => {
      const set = this.filters[c.key];
      return !set || !set.size || c.filter.test(c.of(r), set);
    }) && (!q || this.text(r).toLowerCase().includes(q)));
    if (this.sortBy) {
      const [key, dir] = this.sortBy, get = this.cols.find(c => c.key === key).sort;
      rows = [...rows].sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * dir);
    }
    return rows;
  }
  head(c) {
    const n = this.filters[c.key]?.size || 0;
    const f = c.filter ? `<button class="fbtn${n ? ' on' : ''}" data-filter="${c.key}" aria-label="Filter ${c.label}"><i class="ic i-filter" style="width:16px;height:16px"></i>${n ? `<b>${n}</b>` : ''}</button>` : '';
    const s = c.sort ? `<button data-sort="${c.key}" aria-label="Sort ${c.label}"><i class="ic i-sort" style="width:16px;height:16px"></i></button>` : '';
    return `<th scope="col" class="${c.cls || ''}"><span class="hd"><span>${c.label}</span>${f}${s}</span></th>`;
  }
  tr(r, i) {
    return `<tr ${this.onRow ? `data-i="${i}" tabindex="0"` : ''}>${this.cols.map(c => `<td class="${c.cls || ''}">${c.render(r)}</td>`).join('')}</tr>`;
  }
  draw() {
    const all = this.view(); this.current = all;
    const width = this.cols.reduce((s, c) => s + c.w, 0);
    const left = this.el.querySelector('.dg-s')?.scrollLeft || 0;
    this.shown = Math.min(all.length, this.limit || 100);
    this.el.innerHTML = `<div class="dg-s"><table style="min-width:${width}px"><colgroup>${this.cols.map(c => `<col style="width:${c.w}px">`).join('')}</colgroup>
      <thead><tr>${this.cols.map(c => this.head(c)).join('')}</tr></thead><tbody>${all.slice(0, this.shown).map((r, i) => this.tr(r, i)).join('')}</tbody></table></div>` +
      (all.length ? '' : `<p class="blank">${this.blank && !this.q && !Object.values(this.filters).some(s => s.size) ? this.blank : this.empty}</p>`);
    this.el.querySelector('.dg-s').scrollLeft = left;
    if (this.count) {
      const filtered = !!(this.q || [...Object.values(this.filters), ...Object.values(this.extra || {})].some(s => s.size));
      const t = this.count(all, filtered);
      document.querySelectorAll(`[data-count="${this.name}"]`).forEach(e => e.innerHTML = t);
    }
  }
  more() {   // one long list, filled as it is scrolled
    if (this.limit || this.shown >= this.current.length) return;
    const next = this.current.slice(this.shown, this.shown + 100);
    this.el.querySelector('tbody').insertAdjacentHTML('beforeend', next.map((r, i) => this.tr(r, this.shown + i)).join(''));
    this.shown += next.length;
  }
}
const sep = '<i class="sep"></i>';
const only = (n, word) => `<span>${num(n)} ${n === 1 ? word : word + 's'}</span>`;
const meterCount = (rows, f) => f ? only(rows.length, 'meter') : `<span>${num(rows.length)} meters</span>${sep}<span>${num(rows.filter(m => m.comm).length)} communicating</span>${sep}<span>${num(rows.filter(m => !m.comm).length)} not communicating</span>`;
const meterText = m => [m.id, m.asset, m.sap].join(' ');
const open = m => openMeter(m);

new Grid('freq-card', { cols: meterCols('freq'), rows: meters, limit: 5, count: meterCount, text: meterText, onRow: open });
new Grid('event-card', { cols: meterCols('event'), rows: eventMeters, limit: 5, count: meterCount, text: meterText, onRow: open });
const bands = { '': () => true, high: m => m.health >= 80, moderate: m => m.health >= 50 && m.health < 80, none: m => m.health < 50 };
for (const [kind, rows] of [['freq', meters], ['event', eventMeters]])
  for (const [band, test] of Object.entries(bands)) {
    if (kind === 'event' && band) continue;
    new Grid([kind, 'meters', band].filter(Boolean).join('-'), { cols: meterCols(kind), rows: rows.filter(test), count: meterCount, text: meterText, onRow: open });
  }
const evText = e => [e.eid, e.name, e.m.id].join(' ');
new Grid('event-list', { cols: [col('eid', 'Event ID', 104, e => e.eid, { sort: e => e.eid }), alarmName, ...meterCol(via), ...timeCols, ...assetCols(via), pinCol(via)],
  rows: EV, limit: 5, text: evText, onRow: e => openEvent(e), empty: 'No meters match these filters',
  count: (rows, f) => f ? only(rows.length, 'event') : `${num(rows.length)} events reported during selected time period` });

// ---------------------------------------------------------------- loss list for all meters: one row per meter, its losses on click
const XF = [
  ['type', 'Asset Type', l => l.m.type], ['subType', 'Sub-asset Type', l => l.m.subType], ['fl', 'FL Code', l => l.m.fl],
  ['end', 'Loss End', l => l.end === null ? 'Ongoing' : 'Ended'], ['dur', 'Duration', bucket], ['power', 'Last Known Power', l => l.power],
];
const byMeter = losses => [...losses.reduce((map, l) => map.set(l.m, [...(map.get(l.m) || []), l]), new Map())]
  .map(([m, list]) => ({ m, list: list.sort((a, b) => b.start - a.start), total: list.reduce((s, l) => s + l.dur, 0), live: list.some(l => l.end === null) }))
  .sort((a, b) => b.live - a.live || b.total - a.total);
const spark = m => `<span class="spark" aria-label="Communication by day">${lossDays(m).map((lost, d) =>
  `<i class="${dayClass(lost, d)}" title="${d + 1} Dec: ${lost ? dur(lost) + ' lost' : 'no loss'}"></i>`).join('')}</span>`;
const lossMeterCols = [
  ...meterCol(via).map(c => ({ ...c, w: c.key === 'id' ? 112 : 252 })),
  col('asset', 'Asset Name', 188, r => assetCell(r.m)),
  col('sub', 'Sub-Division', 128, r => r.m.sub, { filter: F.field('sub'), of: via }),
  col('n', 'Count', 88, r => `<b>${r.list.length}</b>`, { sort: r => r.list.length }),
  col('total', 'Total Lost', 132, r => `<b>${dur(r.total)}</b>`, { sort: r => r.total }),
  col('days', '1 to 23 Dec', 208, r => spark(r.m)),
  col('open', '', 44, () => '<span class="xchev"></span>', { cls: 'pc-pin' }),
];
const detail = r => `<tr class="xr"><td colspan="${lossMeterCols.length}"><div class="xd">
  <div class="facts">${[['Asset Type', r.m.type], ['Asset Code', r.m.code], ['Sub-asset Type', r.m.subType], ['DT SAP ID', r.m.sap], ['FL Code', r.m.fl]]
    .map(([k, v]) => `<span>${k}<b>${v}</b></span>`).join('')}${pinBtn(r.m)}<button class="btn sm" data-meter="${r.m.id}">View Meter</button></div>
  <table class="sub"><thead><tr><th>Loss Start (IST)</th><th>Loss End (IST)</th><th>Duration</th><th>Last Known Power</th></tr></thead>
  <tbody>${r.list.map(l => `<tr>${lossCols.map(c => `<td>${c.render(l)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></td></tr>`;

class LossGrid extends Grid {
  view() {
    const losses = this.losses.filter(l => XF.every(([k, , get]) => !this.extra[k]?.size || this.extra[k].has(get(l))));
    const all = this.rows;
    this.rows = byMeter(losses);
    const out = super.view();
    this.rows = all;
    return out;
  }
  tr(r, i) {
    const open = this.opened.has(r.m.id);
    return super.tr(r, i).replace('<tr ', `<tr aria-expanded="${open}" `) + (open ? detail(r) : '');
  }
  toggle(r, tr) {
    const open = !this.opened.has(r.m.id);
    this.opened[open ? 'add' : 'delete'](r.m.id);
    tr.setAttribute('aria-expanded', open);
    if (open) tr.insertAdjacentHTML('afterend', detail(r)); else tr.nextElementSibling.remove();
  }
}
const lfbtn = document.querySelector('[data-lfilter]');
const lfCount = g => {
  const n = Object.values(g.extra).reduce((s, set) => s + set.size, 0);
  lfbtn.classList.toggle('on', n > 0);
  lfbtn.querySelector('b').textContent = n || '';
};
function openLossFilters(btn) {
  const g = grids.losses;
  menu = { g, multi: true };
  fmenu.innerHTML = `<input type="text" placeholder="Search filters" aria-label="Search filters"><div class="opts">${XF.map(([k, label, get]) =>
    `<p class="grp">${label}</p>${uniq(get)(g.losses).map(v => `<label data-o><input type="checkbox" data-k="${k}" value="${v}" ${g.extra[k]?.has(v) ? 'checked' : ''}> ${v}</label>`).join('')}`).join('')}</div>
    <div class="acts"><button data-f="clear">Clear</button><button class="btn dark" data-f="apply">Apply</button></div>`;
  place(fmenu, btn, -120);
  fmenu.querySelector('input').focus();
}

// ---------------------------------------------------------------- panels
let current = meters[0];
const set = (id, html) => document.getElementById(id).innerHTML = html;
function lossDays(m) {   // minutes lost on each day so far
  return Array.from({ length: DAYS }, (_, d) => m.losses.reduce((s, l) =>
    s + Math.max(0, Math.min(l.end ?? NOW, (d + 1) * DAY) - Math.max(l.start, d * DAY)), 0));
}
const dayClass = (lost, d) => lost === 0 ? 'all' : lost >= (d === DAYS - 1 ? NOW % DAY : DAY) ? 'none' : 'part';
const tipData = (d, rows) => JSON.stringify([`${d + 1} Dec`, rows]);
const share = (lost, d) => (100 - lost / (d === DAYS - 1 ? NOW % DAY : DAY) * 100).toFixed(2) + '%';
function fillMeter(m) {
  current = m;
  set('t-meter', m.id + tags(m));
  set('e-meter', '');
  set('s-meter', [m.type, m.asset, m.subType, lastSeen(m)].map(s => `<span>${s}</span>`).join(sep));
  document.getElementById('mpin').disabled = !m.mapped;
  const lost = lossDays(m);
  const cells = Array.from({ length: 31 }, (_, d) => d < DAYS
    ? (m.never ? `<button class="cell nodata" disabled aria-label="${d + 1} Dec, never communicated"></button>` : `<button class="cell ${dayClass(lost[d], d)}" data-day="${d}" aria-label="${d + 1} Dec, ${lost[d] ? dur(lost[d]) + ' lost' : 'no loss'}" data-tip='${tipData(d, [['Communicated', share(lost[d], d)], ['Time lost', lost[d] ? dur(lost[d]) : 'None']])}'></button>`)
    : `<button class="cell nodata" disabled aria-label="${d + 1} Dec, no data yet"></button>`).join('');
  set('ctstrip', `<div class="hn"><span></span><div>${Array.from({ length: 31 }, (_, d) => `<span>${d + 1}</span>`).join('')}</div></div><div class="hc"><span>Dec 2026</span><div>${cells}</div></div>`);
  const total = m.losses.reduce((s, l) => s + l.dur, 0);
  set('ls-meter', m.losses.length ? [`Lost ${m.losses.length} ${m.losses.length === 1 ? 'time' : 'times'}`, `${dur(total)} in total`, `Longest ${dur(Math.max(...m.losses.map(l => l.dur)))}`].map(s => `<span>${s}</span>`).join(sep) : '');
  new Grid('meter-losses', { cols: lossCols.map(c => ({ ...c, filter: null, sort: c.sort, w: { start: 150, end: 150, dur: 104, power: 120 }[c.key] })), rows: m.losses, limit: 3, text: () => '', blank: m.never ? 'Never communicated' : 'No communication loss in this period', empty: 'No communication loss in this period' });
  const mine = EV.filter(e => e.m === m);
  // sample history so the list reads as in the design (none for a meter that never sent data)
  const older = i => ({ eid: String(286000 - i), name: i % 2 ? 'Power Off' : 'Communication Loss', code: i % 2 ? '101' : '205', m, at: NOW - (i + 2) * 2450, got: NOW - (i + 2) * 2450 + 4 });
  const list = m.never ? mine : mine.concat(Array.from({ length: Math.max(0, 5 - mine.length) }, (_, i) => older(i)));
  current.events = list;
  document.querySelector('[data-q="meter-events"]').value = '';
  new Grid('meter-events', { cols: [
    col('no', 'Meter No.', 112, e => `<b class="mid">${e.m.id}</b>`), { ...alarmName, w: 188 }, col('code', 'Alarm Code', 132, e => e.code, { sort: e => e.code }),
    col('at', 'Alarm Timestamp', 180, e => when(e.at), { sort: e => e.at })],
    rows: list, limit: 5, count: (rows, f) => f ? only(rows.length, 'event') : '1.64 L events reported', text: e => e.name + ' ' + e.code, onRow: e => openEvent(e), empty: 'No events match these filters' });
}
function openMeter(m, from) {
  fillMeter(m);
  const idline = `<span class="mline">${m.id}${tags(m)}</span>`;
  document.querySelector('#p-params .eyebrow').innerHTML = idline;
  document.querySelector('#p-params .p-t > p:last-child').innerHTML = `<span>${m.asset}</span>${sep}<span>Dec 2026</span>`;
  document.querySelector('#p-day .p-t > p').innerHTML = `${idline}${sep}<span>Each cell is 1 timestamp</span>`;
  const ev = location.hash.startsWith('#event');
  const p = document.getElementById('p-meter');
  p.querySelector('.only-freq').hidden = ev; p.querySelector('.only-event').hidden = !ev;
  openPanel('meter', from || document.activeElement);
}
function openEvent(e) {
  document.getElementById('t-event').textContent = e.name;
  document.querySelector('#p-event .p-t > p').innerHTML = `<span class="mline">${e.m.id}${tags(e.m)}</span>`;
  openPanel('event', document.activeElement);
}
function openEvents(from, one) {
  const m = one ? current : meters[0];
  const list = one ? current.events : Array.from({ length: 60 }, (_, i) => ({ eid: String(286500 - i), name: i % 3 ? 'Communication Loss' : 'Power Off', code: i % 3 ? '205' : '101', m, at: NOW - (i + 1) * 290, got: NOW - (i + 1) * 290 + 5 }));
  set('e-events', m.id + tags(m));
  const count = (rows, f) => [m.asset, PERIOD, `${num(rows.length)} ${f ? (rows.length === 1 ? 'event' : 'events') : 'events reported'}`].map(s => `<span>${s}</span>`).join(sep);
  new Grid('events', { cols: [col('eid', 'Alarm ID', 104, e => e.eid), alarmName, col('code', 'Alarm Code', 104, e => e.code), ...timeCols],
    rows: list, text: evText, onRow: e => openEvent(e), empty: 'No events match these filters',
    count: (rows, f) => (set('s-events', count(rows, f)), '') });
  openPanel('events', from);
}
function openLosses(scope, from) {
  if (scope === 'meter') {
    set('e-onelosses', current.id + tags(current));
    new Grid('one-losses', { cols: lossCols.map(c => ({ ...c, w: { start: 168, end: 168, dur: 148, power: 160 }[c.key] })), rows: current.losses, text: () => '', count: rows => (set('s-onelosses', [PERIOD, `${rows.length} ${rows.length === 1 ? 'loss' : 'losses'}`].map(s => `<span>${s}</span>`).join(sep)), ''), blank: current.never ? 'Never communicated' : 'No communication loss in this period', empty: 'No communication loss in this period' });
    return openPanel('onelosses', from);
  }
  const rows = scope === 'dataset' ? allLosses : allLosses.filter(l => l.m.avg > +scope * 60);
  set('e-losses', scope === 'dataset' || location.hash.length > 1 ? DATASET : 'All datasets');
  document.querySelector('[data-q="losses"]').value = '';
  const g = new LossGrid('losses', { cols: lossMeterCols, rows: byMeter(rows), losses: rows, extra: {}, opened: new Set(), text: r => meterText(r.m),
    onRow: (r, tr) => grids.losses.toggle(r, tr), blank: 'No communication loss in this period',
    count: (list, f) => (set('s-losses', (f ? [PERIOD, `${num(list.length)} ${list.length === 1 ? 'meter' : 'meters'}`] : [PERIOD, `${num(list.length)} meters`, `${num(list.filter(r => r.live).length)} ongoing`, `${num(list.reduce((n, r) => n + r.list.length, 0))} losses`]).map(s => `<span>${s}</span>`).join(sep)), '') });
  lfCount(g);
  openPanel('losses', from);
}
function openDay(d, from) {
  const m = current, last = d === DAYS - 1 ? (NOW % DAY) / 15 : 96;
  const miss = Array.from({ length: 96 }, (_, s) => { const t = d * DAY + s * 15; return m.losses.some(l => t >= l.start && t < (l.end ?? NOW)); });
  const got = miss.slice(0, last).filter(x => !x).length * 15;
  set('t-cday', `${d + 1} Dec 2026`);
  set('s-cday', `<span>${m.id}</span>${sep}<span>Communicated ${Math.floor(got / 60)} h ${got % 60} min of 24 h</span>`);
  const cells = miss.map((x, s) => `<i class="${s >= last ? 'fut' : x ? 'miss' : ''}" title="${hm(s * 15)}"></i>`).join('');
  set('cdaygrid', `<div class="hh"><span>Inputs</span><span>Time (IST)</span></div><div class="hn"><span></span><div>${Array.from({ length: 24 }, (_, h) => `<span>${pad(h)}:00</span>`).join('')}</div></div>` +
    ['Power kW', 'Power Factor', 'Current R', 'Voltage R'].map(n => `<div class="gr hr"><b>${n}</b><div>${cells}</div></div>`).join(''));
  openPanel('cday', from);
}
// trend: how many meters communicated all day, part of the day or not at all
(() => {
  const per = Array.from({ length: DAYS }, () => ({ all: 0, part: 0, none: 0 }));
  meters.filter(m => !m.never).forEach(m => lossDays(m).forEach((lost, d) => per[d][dayClass(lost, d)]++));
  set('cbars', Array.from({ length: 31 }, (_, d) => {
    const p = per[d];
    const seg = (k, c) => `<i style="height:${p[k] / N * 100}%;background:${c};min-height:${p[k] ? 2 : 0}px"></i>`;
    return `<div class="bar"${p ? ` tabindex="0" data-tip='${tipData(d, [['All day', num(p.all)], ['Part of the day', num(p.part)], ['No communication', num(p.none)]])}'` : ''}><span class="st">${p ? seg('all', '#75e0a7') + seg('part', '#fdc84b') + seg('none', '#f04438') : ''}</span>${pad(d + 1)}</div>`;
  }).join(''));
})();

// ---------------------------------------------------------------- counts in the filtered scope
function scope(g) {
  const m = g.name.match(/^(freq|event)-card$/);
  if (!m) return;
  const full = grids[m[1] + '-meters'];
  full.filters = { ...g.filters }; full.draw();
  const q = g.q; g.q = ''; const rows = g.view(); g.q = q;
  const card = document.querySelector(`main[data-view="${m[1]}"] .status`);
  const on = rows.filter(x => x.comm).length, off = rows.length - on;
  const pct = n => (rows.length ? n / rows.length * 100 : 0).toFixed(1) + '%';
  card.querySelector('.card-h p span:last-child').textContent = `${num(rows.length)} meters`;
  card.querySelectorAll('.avail').forEach((a, i) => {
    a.querySelector('.n b').textContent = num(i ? off : on);
    a.querySelector('em').textContent = pct(i ? off : on);
  });
  const ring = card.querySelectorAll('circle'), len = 2 * Math.PI * 88;
  ring[0].style.stroke = rows.length ? '' : '#eaecf0';
  ring[1].style.display = off ? '' : 'none';
  ring[1].setAttribute('stroke-dasharray', `${rows.length ? off / rows.length * len : 0} ${len}`);
  card.querySelector('.rn').textContent = pct(off);
}

// ---------------------------------------------------------------- filter menu
const fmenu = document.getElementById('fmenu');
let menu = null;
function openFilter(btn) {
  const g = grids[btn.closest('[data-grid]').dataset.grid], c = g.cols.find(x => x.key === btn.dataset.filter);
  const chosen = g.filters[c.key] || new Set();
  const choices = c.filter.choices(g.rows.map(c.of));
  menu = { g, c };
  fmenu.innerHTML = `<input type="text" placeholder="Search ${c.label}" aria-label="Search ${c.label}">
    <div class="opts"><label><input type="checkbox" data-all> Select All</label>${choices.map(v => `<label data-o><input type="checkbox" value="${v}" ${chosen.has(v) ? 'checked' : ''}> ${v}</label>`).join('')}</div>
    <div class="acts"><button data-f="clear">Clear</button><button class="btn dark" data-f="apply">Apply</button></div>`;
  place(fmenu, btn, -12);
  fmenu.querySelector('input').focus();
}
fmenu.addEventListener('input', e => {
  if (e.target.type === 'text') {
    const q = e.target.value.toLowerCase();
    fmenu.querySelectorAll('[data-o]').forEach(l => l.hidden = !l.textContent.toLowerCase().includes(q));
  } else if (e.target.matches('[data-all]')) {
    fmenu.querySelectorAll('[data-o]:not([hidden]) input').forEach(x => x.checked = e.target.checked);
  }
});

// ---------------------------------------------------------------- wiring (captured, ahead of the page's own handler)
document.addEventListener('click', e => {
  const t = e.target;
  if (fmenu.contains(t)) {
    e.stopPropagation();
    const act = t.closest('[data-f]');
    if (act) {
      const vals = act.dataset.f === 'apply' ? [...fmenu.querySelectorAll('[data-o] input:checked')].map(x => x.value) : [];
      if (menu.multi) {
        const boxes = act.dataset.f === 'apply' ? [...fmenu.querySelectorAll('[data-o] input:checked')] : [];
        menu.g.extra = {};
        boxes.forEach(x => (menu.g.extra[x.dataset.k] ||= new Set()).add(x.value));
        lfCount(menu.g);
      } else menu.g.filters[menu.c.key] = new Set(vals);
      menu.g.draw(); scope(menu.g); fmenu.hidden = true;
    }
    return;
  }
  const lf = t.closest('[data-lfilter]');
  if (lf) { e.stopPropagation(); const show = fmenu.hidden || !menu?.multi; hidePops(); fmenu.hidden = true; if (show) openLossFilters(lf); return; }
  const vm = t.closest('[data-meter]');
  if (vm) { e.stopPropagation(); hidePops(); return openMeter(meters[+vm.dataset.meter - 10000000], vm); }
  const f = t.closest('[data-filter]');
  if (f) { e.stopPropagation(); const show = fmenu.hidden || menu?.c?.key !== f.dataset.filter; hidePops(); if (show) openFilter(f); return; }
  fmenu.hidden = true;
  const stop = () => { e.stopPropagation(); e.preventDefault(); hidePops(); };
  const s = t.closest('[data-sort]');
  if (s) { stop(); const g = grids[s.closest('[data-grid]').dataset.grid]; g.sortBy = [s.dataset.sort, g.sortBy?.[0] === s.dataset.sort ? -g.sortBy[1] : 1]; return g.draw(); }
  if (t.closest('[data-info]')) return stop();
  const loss = t.closest('[data-loss]');
  if (loss) { stop(); return openLosses(loss.dataset.loss, loss); }
  const day = t.closest('[data-day]');
  if (day) { stop(); return openDay(+day.dataset.day, day); }
  const status = t.closest('[data-status]');
  if (status) {
    stop();
    const kind = location.hash.startsWith('#event') ? 'event' : 'freq', g = grids[kind + '-meters'];
    g.filters = { ...grids[kind + '-card'].filters, meter: new Set([status.dataset.status]) }; g.draw();
    location.hash = kind + '/meters'; return;
  }
  const ev = t.closest('[data-panel="events"]');
  if (ev) { stop(); return openEvents(ev, ev.hasAttribute('data-one')); }
  if (t.closest('.mpop [data-panel]')) { stop(); return openMeter(current); }
  if (t.closest('.pin')) { e.stopPropagation(); return; }
  const cell = t.closest('#p-meter [data-panel="day"]');
  if (cell) document.getElementById('t-day').textContent = cell.getAttribute('aria-label') + ' 2026';
  const tr = t.closest('tr[data-i]');
  if (tr && !t.closest('[data-pop]')) { stop(); const g = grids[tr.closest('[data-grid]').dataset.grid]; g.onRow(g.current[+tr.dataset.i], tr); }
}, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('tr[data-i], .metric.click')) e.target.click();
  if (e.key === 'Escape' && !fmenu.hidden) { fmenu.hidden = true; e.stopPropagation(); }
}, true);
document.addEventListener('input', e => {
  const name = e.target.dataset?.q;
  if (name) { grids[name].q = e.target.value.trim(); grids[name].draw(); }
});
document.addEventListener('scroll', e => {
  const el = e.target === document ? document.scrollingElement : e.target;
  if (el.scrollTop + el.clientHeight < el.scrollHeight - 400) return;
  const root = e.target === document ? document.querySelector('main[data-view]:not([hidden])') : el;
  root?.querySelectorAll?.('[data-grid]').forEach(d => grids[d.dataset.grid]?.more());
}, true);
// hover: card info text, and the asset hover card
const itip = document.getElementById('itip'), mpop = document.getElementById('mpop');
document.querySelectorAll('[data-info]').forEach(b => {
  for (const on of ['mouseenter', 'focus']) b.addEventListener(on, () => { itip.textContent = b.dataset.info; place(itip, b, -120); });
  for (const off of ['mouseleave', 'blur']) b.addEventListener(off, () => itip.hidden = true);
});
// day popup: communication boxes, trend bars and data availability
const dtip = document.getElementById('dtip');
document.querySelectorAll('.pc [data-panel="day"], .pc [data-dev]').forEach(c => {
  const day = c.getAttribute('aria-label'), n = 366 - (parseInt(day, 10) * 7) % 9;          // sample: every cell here is a healthy (green) day
  if (c.matches('[data-panel]')) c.dataset.tip = JSON.stringify([day, [['Data received', String(n)], ['Availability', (n / 366 * 100).toFixed(2) + '%']]]);
});
const showTip = el => {
  const [head, rows] = JSON.parse(el.dataset.tip);
  dtip.innerHTML = `<b>${head}</b>` + rows.map(([k, v]) => `<p><span>${k}</span><span>${v}</span></p>`).join('');
  place(dtip, el.querySelector('.st') || el, -100, el.matches('.bar') ? -220 : 8);
};
for (const [on, off] of [['mouseover', 'mouseout'], ['focusin', 'focusout']]) {
  document.addEventListener(on, e => { const el = e.target.closest?.('[data-tip]'); if (el) showTip(el); });
  document.addEventListener(off, e => { if (e.target.closest?.('[data-tip]')) dtip.hidden = true; });
}
let hide;
document.addEventListener('mouseover', e => {
  const a = e.target.closest?.('[data-pop]');
  if (a) { clearTimeout(hide); current = meters[+a.dataset.pop - 10000000]; place(mpop, a); }
});
document.addEventListener('mouseout', e => { if (e.target.closest?.('[data-pop]')) hide = setTimeout(() => mpop.hidden = true, 250); });
mpop.addEventListener('mouseenter', () => clearTimeout(hide));
})();
