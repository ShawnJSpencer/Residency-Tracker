/* Daily Schedule — who is where, by day or by week.
   Reads the block schedule (rotation + site), call schedule, Thursday didactics and away/leave entries. */
'use strict';
const isoAdd = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); };
const weekStart = iso => { const d = parseISO(iso), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return toISO(d); };
const LEAVE_TYPES = ['Vacation', 'Conference', 'Sick', 'Parental / family', 'Wellness day', 'Interview / boards', 'Other'];
const LEAVE_ICON = { 'Vacation': '🌴', 'Conference': '🎤', 'Sick': '🤒', 'Parental / family': '👶', 'Wellness day': '💚', 'Interview / boards': '📝', 'Other': '✈️' };
const DID_FOR = { 1: ['all', 'A', 'B', 'G1'], 2: ['all', 'A', 'B', 'G2'], 3: ['all', '34', 'P3', 'P3b'], 4: ['all', '34', 'C', 'D'] };
function ensureLeave() { S.leave ||= []; }

/* everything known about one resident position on one date */
function dayInfo(key, pgy, iso) {
  ensureLeave();
  const w = whereIs(key, iso);
  const call = (S.call?.types || []).filter(t => S.call.assign[`${iso}|${t.id}`] === key);
  const away = S.leave.filter(l => l.key === key && iso >= l.from && iso <= (l.to || l.from));
  let did = null;
  if (parseISO(iso).getDay() === 4 && !isCancelled(iso)) {
    const s = (DID_FOR[pgy] || []).map(id => ({ sl: DSLOTS.find(x => x.id === id), v: S.didactics.sessions[iso + '|' + id] })).filter(x => x.v?.topic);
    did = { sessions: s };
  }
  return { w, call, away, did, we: isWeekend(iso), newBlock: !!(w && w.R && w.start === iso) };
}
const dsDate = () => S.ui.dsDate || (todayISO() < S.settings.programStart ? S.settings.programStart : todayISO());

VIEWS.today = {
  title: 'Daily Schedule',
  render() {
    ensureBlocks(); ensureSites(); ensureLeave();
    const mode = S.ui.dsMode || 'day', D = dsDate(), ay = acadYear(D), pf = S.ui.dsPGY || 0;
    const rows = blockRows(ay).filter(r => !pf || r.pgy === pf);
    const allRows = blockRows(ay), started = D >= S.settings.programStart;
    const seg = (k, l) => `<button class="${mode === k ? 'active' : ''}" data-act="dsMode" data-m="${k}">${l}</button>`;
    const pgys = [...new Set(allRows.map(r => r.pgy))];
    const title = mode === 'day' ? parseISO(D).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      : (() => { const a = weekStart(D), b = isoAdd(a, 6); return `${fmtDate(a, { noYear: 1 })} – ${fmtDate(b)}`; })();
    return `<div class="page-head"><div><h1>Daily Schedule</h1><div class="sub">Where every resident is — rotation, site, call, didactics and time away</div></div><div class="spacer"></div><button class="btn primary" data-act="leaveAdd">+ Time away</button></div>
      <div class="toolbar ds-bar"><div class="seg">${seg('day', 'Day')}${seg('week', 'Week')}</div>
        <div class="ds-nav"><button class="btn" data-act="dsNav" data-d="-1" aria-label="Previous">‹</button><button class="btn" data-act="dsToday">Today</button><button class="btn" data-act="dsNav" data-d="1" aria-label="Next">›</button></div>
        <input type="date" id="dsD" value="${D}" aria-label="Pick a date">
        ${pgys.length > 1 ? `<div class="seg"><button class="${!pf ? 'active' : ''}" data-act="dsPGY" data-p="0">All</button>${pgys.map(p => `<button class="${pf === p ? 'active' : ''}" data-act="dsPGY" data-p="${p}">PGY-${p}</button>`).join('')}</div>` : ''}</div>
      <h2 class="ds-title">${title}</h2>
      ${!started ? `<div class="card empty"><b>Residents start ${fmtDate(S.settings.programStart)}</b>Pick a date on or after that to see the schedule. <div style="margin-top:10px"><button class="btn" data-act="dsGo" data-d="${S.settings.programStart}">Jump to day one</button></div></div>`
        : !rows.length ? '<div class="card empty"><b>No residents in this academic year</b></div>'
        : mode === 'day' ? dsDayHTML(rows, D) : dsWeekHTML(rows, D)}`;
  },
  after() {
    const d = $('#dsD'); if (d) d.onchange = () => { if (d.value) { S.ui.dsDate = d.value; save(); render(); } };
    const w = $('.ds-weekwrap'), th = w && (w.querySelector('th.today') || w.querySelector(`th a[data-d="${dsDate()}"]`)?.parentElement);
    if (w && th && w.scrollWidth > w.clientWidth) { const nm = w.querySelector('th.ds-name').offsetWidth; w.scrollLeft = Math.max(0, th.offsetLeft - nm - 8); }
  },
};

function dsBadges(x, compact) {
  const b = [];
  x.away.forEach(l => b.push(`<span class="chip ds-away" title="${esc(l.type)}${l.note ? ': ' + esc(l.note) : ''}">${LEAVE_ICON[l.type] || '✈️'}${compact ? '' : ' ' + esc(l.type)}</span>`));
  x.call.forEach(t => b.push(`<span class="chip" title="${esc(t.name)}"><span class="dot" style="background:var(--${t.c})"></span>🌙${compact ? '' : ' ' + esc(t.name)}</span>`));
  if (x.away.length && x.call.length) b.push(`<span class="chip ds-conf" title="Away but scheduled for call — find coverage">⚠${compact ? '' : ' Call conflict'}</span>`);
  if (x.did) b.push(`<span class="chip" title="Didactics 1–5 pm">🎓${compact ? '' : ' Didactics 1–5 pm'}</span>`);
  if (x.newBlock && !compact) b.push('<span class="chip" style="color:var(--accent)">▶ New rotation today</span>');
  return b.join('');
}

function dsDayHTML(rows, D) {
  const list = rows.map(r => ({ r, x: dayInfo(r.key, r.pgy, D) }));
  const away = list.filter(o => o.x.away.length), onCall = list.filter(o => o.x.call.length), conf = list.filter(o => o.x.away.length && o.x.call.length);
  const isThu = parseISO(D).getDay() === 4, ev = (S.wellness?.events || []).filter(e => e.date === D);
  const sum = [];
  const working = list.filter(o => !o.x.away.length && (!o.x.we || o.x.call.length)).length;
  sum.push(`<div class="ds-sum"><span class="num">${working}</span><span>working</span></div>`);
  sum.push(`<div class="ds-sum ${away.length ? 'warn' : ''}"><span class="num">${away.length}</span><span>away</span></div>`);
  sum.push(`<div class="ds-sum"><span class="num">${onCall.length}</span><span>on call</span></div>`);
  const notes = [];
  if (isThu) notes.push(isCancelled(D) ? `🎓 No didactics today${didReason(D) ? ' — ' + esc(didReason(D)) : ''}` : '🎓 Thursday didactics 1–5 pm — residents leave clinical duties by 12:45');
  ev.forEach(e => notes.push(`💚 ${esc(e.title)}${e.time ? ' · ' + esc(e.time) : ''}`));
  conf.forEach(o => notes.push(`⚠️ <b>${esc(o.r.label)}</b> is away but on the call schedule (${esc(o.x.call.map(t => t.name).join(', '))}) — <a href="#/blocks">find coverage</a>`));
  if (!list.some(o => o.x.w?.R)) notes.push('No rotations scheduled for this block yet — fill them in on the <a href="#/blocks">Block Schedule</a>.');
  if (list[0]?.x.we) notes.push('Weekend — only residents on call are working');
  const bySite = {};
  return `<div class="ds-sums">${sum.join('')}</div>${notes.length ? `<div class="notice" style="margin-bottom:12px">${notes.join('<br>')}</div>` : ''}
    <div class="ds-list">${list.map(({ r, x }) => {
      const R = x.w?.R, s = x.w?.site, res = S.residents.find(z => z.posKey === r.key), off = x.away.length || (x.we && !x.call.length);
      return `<div class="ds-row ${off ? 'off' : ''}" data-act="dsOpen" data-k="${r.key}" data-p="${r.pgy}" data-d="${D}" style="--rc:var(--${R?.c || 'line-strong'})">
        ${avatar(res?.photoId, r.label, 40)}
        <div class="ds-main"><div><b>${esc(r.label)}</b> <span class="small muted">PGY-${r.pgy}</span></div>
          <div class="ds-rot">${R ? `<span class="dot" style="background:var(--${R.c})"></span> ${esc(R.name)}` : '<span class="muted">No rotation scheduled</span>'}${x.we && !x.call.length && !x.away.length ? ' <span class="small muted">· weekend</span>' : ''}</div>
          ${s ? `<div class="small muted ds-site">📍 ${esc(s.name)}</div>` : ''}
          <div class="ds-badges">${dsBadges(x)}</div></div>
        ${s?.address ? `<a class="btn sm ds-go" href="${dirURL(s)}" target="_blank" rel="noopener" data-stop="1" aria-label="Directions to ${esc(s.name)}">📍</a>` : ''}</div>`;
    }).join('')}</div>`;
}

function dsWeekHTML(rows, D) {
  const a = weekStart(D), days = [...Array(7)].map((_, i) => isoAdd(a, i)), t = todayISO();
  const head = `<tr><th class="ds-name">Resident</th>${days.map(d => { const dt = parseISO(d); return `<th class="${d === t ? 'today' : ''} ${isWeekend(d) ? 'we' : ''}"><a href="#" data-act="dsGo" data-d="${d}" data-m="day">${dt.toLocaleDateString(undefined, { weekday: 'short' })}<br><b>${dt.getDate()}</b></a></th>`; }).join('')}</tr>`;
  const body = rows.map(r => `<tr><td class="ds-name"><b>${esc(r.label.split(' ')[0])}</b><span class="small muted"> ${r.pgy}</span><div class="small muted ds-full">${esc(r.label)}</div></td>${days.map(d => {
    if (acadYear(d) !== acadYear(D) && !blockRows(acadYear(d)).some(z => z.key === r.key)) return '<td class="ds-c na"></td>';
    const x = dayInfo(r.key, r.pgy, d), R = x.w?.R, off = x.away.length;
    return `<td class="ds-c ${isWeekend(d) ? 'we' : ''} ${off ? 'away' : ''} ${d === t ? 'today' : ''}" data-act="dsOpen" data-k="${r.key}" data-p="${r.pgy}" data-d="${d}">
      <div class="ds-cell" style="--rc:var(--${R?.c || 'line-strong'})" title="${esc(R ? R.name + (x.w.site ? ' · ' + x.w.site.name : '') : 'No rotation')}"><span class="ab">${R ? esc(R.abbr || R.name.slice(0, 4)) : '—'}</span>${x.newBlock ? '<span class="nb">▶</span>' : ''}<div class="ic">${dsBadges(x, true)}</div></div></td>`;
  }).join('')}</tr>`).join('');
  const used = new Map(); rows.forEach(r => days.forEach(d => { const R = whereIs(r.key, d)?.R; if (R) used.set(R.id, R); }));
  return `<div class="card tablewrap ds-weekwrap" style="padding:0"><table class="ds-week">${head}${body}</table></div>
    <div class="ds-legend small">${[...used.values()].map(R => `<span><span class="dot" style="background:var(--${R.c})"></span> <b>${esc(R.abbr || '')}</b> ${esc(R.name)}${siteById(R.siteId) ? ' · ' + esc(siteById(R.siteId).name.replace(/^Wasatch Behavioral Health – /, 'WBH ')) : ''}</span>`).join('')}
      <span>🌙 on call</span><span>🎓 didactics</span><span>🌴🎤🤒 away</span><span>▶ new rotation starts</span></div>`;
}

/* detail sheet for one resident on one day */
function dsOpen(key, pgy, D) {
  const x = dayInfo(key, +pgy, D), R = x.w?.R, s = x.w?.site, res = S.residents.find(z => z.posKey === key), label = resLabel(key);
  const html = `<div class="modal-head"><h2>${esc(label)}</h2><button class="iconbtn" data-act="close">✕</button></div>
    <div class="small muted" style="margin-bottom:10px">PGY-${pgy} · ${parseISO(D).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
    <div class="ds-det">${avatar(res?.photoId, label, 56)}<div style="min-width:0">
      ${R ? `<div style="font-weight:700"><span class="dot" style="background:var(--${R.c})"></span> ${esc(R.name)}</div><div class="small muted">Block ${x.w.b + 1} · ${fmtDate(x.w.start, { noYear: 1 })} – ${fmtDate(x.w.end, { noYear: 1 })}${R.supervisor ? ' · Supervisor ' + esc(R.supervisor) : ''}</div>` : '<div class="muted">No rotation scheduled for this block.</div>'}
      ${s ? `<div style="margin-top:6px"><b>${esc(s.name)}</b><div class="small muted">${esc(s.address || '')}</div></div>` : R ? '<div class="small" style="color:var(--warn)">Rotation not linked to a site yet.</div>' : ''}</div></div>
    ${s ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">${s.address ? `<a class="btn primary sm" href="${dirURL(s)}" target="_blank" rel="noopener">📍 Directions</a>` : ''}${s.phone ? `<a class="btn sm" href="tel:${esc(s.phone)}">📞 Call site</a>` : ''}<button class="btn sm" data-act="dsWhere" data-k="${key}" data-d="${D}">Full “Where do I go?” card</button></div>` : ''}
    ${x.call.length ? `<div class="section-t">On call</div>${x.call.map(t => `<div><span class="dot" style="background:var(--${t.c})"></span> ${esc(t.name)}</div>`).join('')}` : ''}
    ${x.did ? `<div class="section-t">Didactics 1–5 pm</div>${x.did.sessions.length ? x.did.sessions.map(o => `<div class="small"><b>${esc(o.sl.time)}</b> ${esc(o.v.topic)}${o.v.presenter ? ` <span class="muted">· ${esc(o.v.presenter)}</span>` : ''}</div>`).join('') : '<div class="small muted">Topics not set yet.</div>'}` : ''}
    <div class="section-t">Time away</div>
    ${x.away.length ? x.away.map(l => `<div class="li" style="display:flex;align-items:center;gap:8px"><div class="grow">${LEAVE_ICON[l.type] || '✈️'} <b>${esc(l.type)}</b> <span class="small muted">${fmtDate(l.from, { noYear: 1 })}${l.to && l.to !== l.from ? ' – ' + fmtDate(l.to, { noYear: 1 }) : ''}</span>${l.note ? `<div class="small">${esc(l.note)}</div>` : ''}</div><button class="btn sm" data-act="leaveEdit" data-id="${l.id}">Edit</button></div>`).join('') : '<div class="small muted">Not away.</div>'}
    <div class="modal-foot"><button class="btn" data-act="leaveAdd" data-k="${key}" data-d="${D}">+ Mark away</button><button class="btn primary" data-act="close">Done</button></div>`;
  openModal(html);
}
ACT.dsOpen = (el, e) => { const a = e?.target?.closest('[data-stop]'); if (a) { window.open(a.href, '_blank', 'noopener'); return; } dsOpen(el.dataset.k, el.dataset.p, el.dataset.d); };
ACT.dsMode = el => { S.ui.dsMode = el.dataset.m; save(); render(); };
ACT.dsPGY = el => { S.ui.dsPGY = +el.dataset.p; save(); render(); };
ACT.dsNav = el => { S.ui.dsDate = isoAdd(dsDate(), (+el.dataset.d) * ((S.ui.dsMode || 'day') === 'week' ? 7 : 1)); save(); render(); };
ACT.dsToday = () => { S.ui.dsDate = todayISO(); save(); render(); };
ACT.dsGo = (el, e) => { e?.preventDefault?.(); S.ui.dsDate = el.dataset.d; if (el.dataset.m) S.ui.dsMode = el.dataset.m; save(); render(); };
ACT.dsWhere = el => { S.ui.whR = el.dataset.k; S.ui.whD = el.dataset.d; S.ui.siteTab = 'where'; closeModal(); save(); location.hash = '#/sites'; };

/* time away: add / edit */
function leaveModal(l, isNew) {
  const ay = acadYear(l.from || dsDate()), rows = blockRows(ay);
  const html = `<div class="modal-head"><h2>${isNew ? 'Mark time away' : 'Edit time away'}</h2><button class="iconbtn" data-act="close">✕</button></div>
    <div class="form"><label class="f full">Resident<select id="lvK">${rows.map(r => `<option value="${r.key}" ${r.key === l.key ? 'selected' : ''}>${esc(r.label)} (PGY-${r.pgy})</option>`).join('')}</select></label>
    <label class="f">From<input type="date" id="lvF" value="${l.from || ''}"></label><label class="f">To<input type="date" id="lvT" value="${l.to || l.from || ''}"></label>
    <label class="f full">Type<select id="lvY">${LEAVE_TYPES.map(t => `<option ${t === l.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="f full">Note (optional — e.g. APA annual meeting)<input type="text" id="lvN" value="${esc(l.note || '')}"></label></div>
    <div class="modal-foot">${isNew ? '' : '<button class="btn danger" id="lvDel">Delete</button>'}<div class="spacer"></div><button class="btn" data-act="close">Cancel</button><button class="btn primary" id="lvSave">Save</button></div>`;
  openModal(html);
  $('#lvSave').onclick = () => {
    const f = $('#lvF').value, t = $('#lvT').value || f; if (!f) return toast('Pick a start date');
    Object.assign(l, { key: $('#lvK').value, from: f < t ? f : t, to: f < t ? t : f, type: $('#lvY').value, note: $('#lvN').value.trim() });
    if (isNew) S.leave.push(l); save(); closeModal(); render(); toast('Saved');
  };
  const del = $('#lvDel'); if (del) del.onclick = () => { closeModal(); withUndo('Removed time away', () => { S.leave = S.leave.filter(x => x.id !== l.id); }); };
}
ACT.leaveAdd = el => { ensureLeave(); const d = el.dataset.d || dsDate(); leaveModal({ id: uid(), key: el.dataset.k || '', from: d, to: d, type: 'Vacation', note: '' }, true); };
ACT.leaveEdit = el => { const l = S.leave.find(x => x.id === el.dataset.id); if (l) leaveModal(l, false); };
