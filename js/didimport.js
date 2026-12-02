/* Import the didactics schedule from the Word document (Schedule of Didactics 2028–2032 format). */
'use strict';
// maps (time row, PGY column) → app slot id
function didSlotFor(time, col) {
  const h = time.trim().slice(0, 1); // 1,2,3,4
  const p = +(col.match(/PGY-(\d)/) || [])[1];
  if (h === '1') return 'all';
  if (h === '2') return p <= 2 ? 'A' : '34';
  if (h === '3') return p <= 2 ? 'B' : p === 3 ? 'P3' : 'C';
  if (h === '4') return ['G1', 'G2', 'P3b', 'D'][p - 1];
  return null;
}
function parseDidCell(t) {
  const parts = t.split(/\n/).map(s => s.trim()).filter(Boolean);
  const head = parts[0] || '', m = head.match(/^(.*?)\s+[—-]\s+Session\s+(\d+)\s+of\s+(\d+)(\s*\(cont\.\))?/i);
  return { series: m ? m[1].trim() : head, num: m ? +m[2] : null, of: m ? +m[3] : null, cont: !!(m && m[4]), topic: parts[1] || head, presenter: parts[2] || '' };
}
async function parseDidacticsDocx(file) {
  const get = await unzip(await file.arrayBuffer());
  const xmlText = await get('word/document.xml'); if (!xmlText) throw new Error('Not a Word document');
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml'), W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const body = doc.getElementsByTagNameNS(W, 'body')[0];
  const pText = p => [...p.getElementsByTagNameNS(W, 't')].map(t => t.textContent).join('');
  const cellText = tc => [...tc.getElementsByTagNameNS(W, 'p')].map(pText).join('\n');
  const toISOfromLong = s => { const d = new Date(s.replace(/^[A-Za-z]+,\s*/, '')); return isNaN(d) ? null : toISO(d); };
  const out = { sessions: {}, cancelled: {}, reasons: {}, years: new Set(), weeks: 0 };
  let curDate = null;
  for (const el of body.children) {
    if (el.localName === 'p') {
      const t = pText(el).trim(); if (!t) continue;
      let m = t.match(/^Week\s+\d+\s+[—-]\s+(.+)$/);
      if (m) { curDate = toISOfromLong(m[1]); if (curDate) { out.cancelled[curDate] = false; out.years.add(acadYear(curDate)); out.weeks++; } continue; }
      m = t.match(/^(Thursday,\s+.+?)\s+[—-]\s+NO DIDACTICS\s*\((.+)\)/i);
      if (m) { const d = toISOfromLong(m[1]); if (d) { out.cancelled[d] = true; out.reasons[d] = m[2]; } curDate = null; continue; }
    } else if (el.localName === 'tbl' && curDate) {
      const rows = [...el.getElementsByTagNameNS(W, 'tr')].map(tr => [...tr.getElementsByTagNameNS(W, 'tc')].map(cellText));
      const head = rows[0] || [];
      rows.slice(1).forEach(r => r.slice(1).forEach((txt, i) => {
        const slot = didSlotFor(r[0], head[i + 1] || ''); if (!slot || !txt.trim()) return;
        const key = `${curDate}|${slot}`; if (out.sessions[key]) return; // combined sessions repeat across columns
        const c = parseDidCell(txt); out.sessions[key] = { topic: c.topic, series: c.series + (c.num ? ` · ${c.num}/${c.of}${c.cont ? ' (cont.)' : ''}` : ''), presenter: c.presenter, notes: '', done: false };
      }));
      curDate = null;
    }
  }
  return out;
}
function applyDidactics(res, { keepPresenters = true } = {}) {
  // replace sessions for the imported academic years; mark every Thursday in those years
  const yrs = [...res.years];
  Object.keys(S.didactics.sessions).forEach(k => { if (yrs.includes(acadYear(k.split('|')[0]))) delete S.didactics.sessions[k]; });
  Object.entries(res.sessions).forEach(([k, v]) => S.didactics.sessions[k] = keepPresenters ? { ...v } : { ...v, presenter: '' });
  yrs.forEach(ay => { let d = new Date(ay, 6, 1); while (d.getDay() !== 4) d.setDate(d.getDate() + 1); while (d <= new Date(ay + 1, 5, 30)) { const iso = toISO(d); S.didactics.cancelled[iso] = res.cancelled[iso] ?? true; if (!(iso in res.cancelled)) (S.didactics.reasons ||= {})[iso] = 'Not on the schedule'; d.setDate(d.getDate() + 7); } });
  S.didactics.reasons = { ...(S.didactics.reasons || {}), ...res.reasons };
  S.didactics.source = { name: res.name || 'Schedule of Didactics', at: todayISO(), years: yrs };
}
ACT.didImport = () => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const res = await parseDidacticsDocx(f); res.name = f.name;
      const n = Object.keys(res.sessions).length; if (!n) throw new Error('no weekly session tables found');
      confirmBox(`Import <b>${n}</b> sessions over <b>${res.weeks}</b> Thursdays for AY ${[...res.years].sort().map(ayLabel).join(', ')} from “${esc(f.name)}”?<br><span class="small muted">This replaces the didactic schedule for those years (Delivered checkmarks and notes included).</span>`, () => { applyDidactics(res); S.ui.didAY = Math.min(...res.years); toast('Didactic schedule imported'); }, 'Import');
    } catch (e) { console.error(e); toast('Import failed: ' + e.message); }
  };
  inp.click();
};
/* tentative 2028–2032 schedule ships with the app (topics & courses; presenter names come from importing the Word file) */
function seedDidactics() {
  if (S.meta.didSeeded || !window.RT_DID_SEED) return;
  const any = Object.keys(S.didactics.sessions).length;
  if (!any) { const r = window.RT_DID_SEED; applyDidactics({ ...r, years: new Set(r.years) }, { keepPresenters: false }); }
  S.meta.didSeeded = 1; save(true);
}
