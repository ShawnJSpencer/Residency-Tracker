/* SAMPLE DATA MODE — a fully simulated program (fictional people) on Fri Oct 17, 2031, steady state with PGY-1–4.
   Kept under its own storage key; turning it off returns to your real data untouched. */
'use strict';
const SIM_DAY = '2031-10-17';
const isSample = () => KEY === SAMPLE_KEY;
let RNG = null;
function srand(seed) { let a = seed >>> 0; RNG = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = () => RNG(), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const hashStr = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const addDays = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); };
const svgURL = svg => 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));

/* ---------- illustrated portraits (fictional people) ---------- */
const SKIN = ['#f6d7c3', '#eac0a0', '#d9a37f', '#c68863', '#a86b4a', '#8a5236', '#6b3e27', '#f1c9a5'];
const HAIR = ['#2b1d14', '#4a3123', '#6d4a2f', '#a0683a', '#d8b26e', '#1b1b1b', '#8c8c8c', '#7a2f1d', '#3b2a20'];
const SHIRT = ['#1c5cab', '#0f2c4f', '#2a78d6', '#1baf7a', '#6250d6', '#c34a5b', '#3a3a3a', '#e8e8e8', '#7f8c99', '#8a5a2b'];
const BGS = ['#dbe8f8', '#e3f1ea', '#f2e6f7', '#fbeee0', '#e6ecf2', '#f7e3e3', '#e4f0f6', '#ece9df'];
function portraitSVG(seed, { coat = false } = {}) {
  srandLocal(seed);
  const skin = lpick(SKIN), hair = lpick(HAIR), shirt = lpick(SHIRT), bg = lpick(BGS), style = lri(0, 5), glasses = lr() < 0.3, beard = style <= 1 && lr() < 0.35;
  const hairBack = style === 2 ? `<path d="M58 92c-6 40 6 78 10 92h124c4-14 16-52 10-92z" fill="${hair}"/>` : style === 3 ? `<circle cx="130" cy="58" r="22" fill="${hair}"/>` : style === 4 ? `<path d="M54 96c-4 30 2 62 8 76h136c6-14 12-46 8-76z" fill="${hair}"/>` : '';
  const hairTop = style === 0 ? `<path d="M76 92c0-30 22-46 54-46s54 16 54 46c-8-14-26-22-54-22s-46 8-54 22z" fill="${hair}"/>`
    : style === 1 ? `<path d="M74 98c-2-36 22-54 56-54s58 18 56 54c-6-20-16-28-26-30-18 10-44 10-62 2-12 6-20 14-24 28z" fill="${hair}"/>`
    : style === 5 ? `<g fill="${hair}">${[...Array(14)].map((_, i) => `<circle cx="${80 + (i % 7) * 17}" cy="${60 + Math.floor(i / 7) * 14}" r="15"/>`).join('')}</g>`
    : `<path d="M72 104c-4-40 22-60 58-60s62 20 58 60c-10-24-28-34-58-36-30 2-48 12-58 36z" fill="${hair}"/>`;
  const coatSVG = coat ? `<path d="M40 260c6-50 40-70 90-70s84 20 90 70z" fill="#fafafa"/><path d="M112 192l18 40 18-40" fill="${shirt}"/><path d="M100 196l30 64 30-64" fill="none" stroke="#d9dde2" stroke-width="3"/>` : `<path d="M40 260c6-50 40-70 90-70s84 20 90 70z" fill="${shirt}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260"><rect width="260" height="260" fill="${bg}"/>${hairBack}<rect x="114" y="150" width="32" height="44" rx="10" fill="${skin}" />${coatSVG}<ellipse cx="130" cy="110" rx="50" ry="58" fill="${skin}"/>${hairTop}
  <ellipse cx="111" cy="112" rx="5" ry="6" fill="#2a2a2a"/><ellipse cx="149" cy="112" rx="5" ry="6" fill="#2a2a2a"/><path d="M104 98q7-5 15 0M141 98q7-5 15 0" stroke="${hair}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M130 116q-4 14 2 16" stroke="rgba(0,0,0,.25)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M114 140q16 12 32 0" stroke="#8a3b35" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${beard ? `<path d="M82 120c4 46 28 56 48 56s44-10 48-56c-6 18-20 30-48 30s-42-12-48-30z" fill="${hair}" opacity=".9"/>` : ''}
  ${glasses ? `<g fill="none" stroke="#333" stroke-width="3.5"><rect x="95" y="100" width="30" height="24" rx="8"/><rect x="135" y="100" width="30" height="24" rx="8"/><path d="M125 110h10"/></g>` : ''}</svg>`;
}
let LR; function srandLocal(s) { let a = hashStr(s); LR = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lr = () => LR(), lri = (a, b) => a + Math.floor(lr() * (b - a + 1)), lpick = a => a[Math.floor(lr() * a.length)];

/* ---------- illustrated site photos ---------- */
function sceneSVG(kind, site) {
  const sky = '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#dff0ff"/></linearGradient></defs><rect width="800" height="450" fill="url(#sk)"/><path d="M0 230 L120 120 L210 190 L330 80 L470 200 L560 130 L700 210 L800 150 V260 H0Z" fill="#9fb6c9"/><path d="M0 250 L150 170 L260 220 L400 150 L520 230 L650 180 L800 230 V280 H0Z" fill="#b8c9d6"/>';
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="0" width="10" height="34" fill="#6b4a2f"/><circle cx="0" cy="-10" r="26" fill="#3f8f4f"/><circle cx="-14" cy="2" r="18" fill="#4da35d"/><circle cx="14" cy="2" r="18" fill="#3a8447"/></g>`;
  const win = (x0, y0, cols, rows, w = 26, h = 30, gx = 14, gy = 16, c = '#cfe6ff') => { let o = ''; for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < cols; c2++) o += `<rect x="${x0 + c2 * (w + gx)}" y="${y0 + r * (h + gy)}" width="${w}" height="${h}" rx="3" fill="${c}"/>`; return o; };
  const label = (t, x, y, sz = 22) => `<rect x="${x - 6}" y="${y - sz}" width="${t.length * sz * 0.56 + 12}" height="${sz + 12}" rx="4" fill="#0f2c4f"/><text x="${x}" y="${y + 2}" font-family="Arial,Helvetica,sans-serif" font-size="${sz}" font-weight="700" fill="#fff">${t}</text>`;
  const ground = '<rect y="330" width="800" height="120" fill="#7fb069"/><rect y="372" width="800" height="78" fill="#5d6670"/>';
  const tag = '<text x="785" y="440" text-anchor="end" font-family="Arial" font-size="13" fill="rgba(255,255,255,.85)">Illustration · sample data</text>';
  const k = site.realKey || 'uvh';
  if (kind === 'building') {
    if (k === 'ush') return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">${sky}${ground}<rect x="150" y="150" width="500" height="190" fill="#c9a27e"/><path d="M130 152 L400 70 L670 152Z" fill="#8f5e3f"/><rect x="360" y="110" width="80" height="60" fill="#c9a27e"/>${win(178, 185, 9, 3, 30, 34, 22, 18, '#f4ead8')}<rect x="370" y="270" width="60" height="70" fill="#5a3b28"/>${label('UTAH STATE HOSPITAL', 255, 375 - 18, 24)}${tree(90, 320, 1.4)}${tree(710, 320, 1.5)}${tree(620, 340, 1)}${tag}</svg>`;
    if (k === 'wbh') return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">${sky}${ground}<rect x="140" y="170" width="520" height="170" fill="#e9e4dc"/><rect x="140" y="160" width="520" height="16" fill="#6f7d8a"/>${win(165, 195, 10, 2, 34, 40, 14, 22, '#9cc7e8')}<rect x="370" y="270" width="80" height="70" fill="#4a6b86"/>${label('WASATCH BEHAVIORAL HEALTH', 200, 150, 22)}${tree(100, 320, 1.3)}${tree(705, 320, 1.4)}${tag}</svg>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">${sky}${ground}<rect x="250" y="60" width="300" height="280" fill="#dde3ea"/><rect x="120" y="170" width="140" height="170" fill="#cfd7e0"/><rect x="540" y="150" width="160" height="190" fill="#cfd7e0"/>${win(272, 80, 6, 6, 30, 26, 16, 16, '#7fb3e6')}${win(135, 190, 3, 3)}${win(556, 170, 3, 4)}${label('UTAH VALLEY HOSPITAL', 285, 52, 22)}${tree(70, 320, 1.4)}${tree(740, 320, 1.3)}${tag}</svg>`;
  }
  if (kind === 'entrance') {
    const t = k === 'ush' ? 'ADMINISTRATION · STAFF ENTRANCE' : k === 'wbh' ? 'WESTPARK FAMILY CLINIC · STAFF DOOR' : 'BEHAVIORAL HEALTH ENTRANCE';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#dfe6ee"/><rect x="0" y="80" width="800" height="300" fill="${k === 'ush' ? '#c9a27e' : '#e7e3dc'}"/><rect x="250" y="170" width="300" height="210" fill="#3d5a73"/><rect x="262" y="182" width="134" height="198" fill="#9cc7e8"/><rect x="404" y="182" width="134" height="198" fill="#9cc7e8"/><path d="M200 150 H600 L560 120 H240Z" fill="#0f2c4f"/>${label(t, 400 - t.length * 7.3, 112, 20)}<rect y="380" width="800" height="70" fill="#9aa3ab"/><circle cx="640" cy="300" r="34" fill="#1c5cab"/><text x="640" y="312" text-anchor="middle" font-family="Arial" font-size="34" font-weight="700" fill="#fff">i</text><path d="M120 380 V250" stroke="#555" stroke-width="6"/><rect x="80" y="220" width="80" height="40" rx="4" fill="#1baf7a"/><text x="120" y="247" text-anchor="middle" font-family="Arial" font-size="18" font-weight="700" fill="#fff">ENTER</text>${tag}</svg>`;
  }
  // parking
  const cars = [...Array(9)].map((_, i) => `<rect x="${70 + i * 76}" y="${i % 3 === 1 ? 300 : 250}" width="52" height="86" rx="12" fill="${['#c0392b', '#2c3e50', '#bdc3c7', '#2980b9', '#ecf0f1', '#7f8c8d', '#16a085', '#34495e', '#d35400'][i]}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#6d757d"/>${[...Array(11)].map((_, i) => `<rect x="${60 + i * 76}" y="230" width="4" height="170" fill="#f1f1f1"/>`).join('')}${cars}<rect x="0" y="0" width="800" height="120" fill="#7fb069"/>${tree(120, 90)}${tree(380, 95)}${tree(650, 90)}<rect x="560" y="150" width="200" height="56" rx="6" fill="#1c5cab"/><text x="660" y="186" text-anchor="middle" font-family="Arial" font-size="24" font-weight="700" fill="#fff">${k === 'ush' ? 'LOT C · STAFF' : k === 'wbh' ? 'NORTH LOT · STAFF' : 'LOT B · RESIDENTS'}</text><text x="660" y="232" text-anchor="middle" font-family="Arial" font-size="40" font-weight="700" fill="#fff">P</text>${tag}</svg>`;
}

/* ---------- people ---------- */
const S_FAC = [
  ['Rebecca Lund', 'DO', 'Program Director', ['Program Director', 'Core faculty', 'CCC', 'PEC', 'Interviewer', 'Didactics'], 'uvh'],
  ['Michael Archer', 'MD', 'Associate Program Director', ['Associate PD', 'Core faculty', 'CCC', 'PEC', 'Interviewer', 'Didactics'], 'uvh'],
  ['Elena Vasquez', 'MD', 'Director, Consultation-Liaison Psychiatry', ['Core faculty', 'CCC', 'Interviewer', 'Didactics'], 'uvh'],
  ['James Holt', 'DO', 'Medical Director, Adult Inpatient Unit', ['Core faculty', 'Interviewer', 'Didactics'], 'uvh'],
  ['Naomi Park', 'MD', 'Child & Adolescent Psychiatrist', ['Core faculty', 'PEC', 'Didactics'], 'uvh'],
  ['Thomas Brennan', 'MD', 'Site Director, Utah State Hospital', ['Core faculty', 'Site director', 'CCC', 'Interviewer'], 'ush'],
  ['Samuel Price', 'MD', 'Forensic Psychiatrist', ['Didactics', 'Interviewer'], 'ush'],
  ['Aisha Rahman', 'DO', 'Site Director, Wasatch Behavioral Health', ['Core faculty', 'Site director', 'PEC', 'Interviewer'], 'wbh'],
  ['Kevin Sorensen', 'MD', 'Addiction Psychiatrist', ['Didactics', 'Interviewer'], 'wbh'],
  ['Laura Mitchell', 'PhD', 'Psychologist, Psychotherapy Training Director', ['Psychotherapy supervisor', 'Didactics', 'CCC'], 'uvh'],
  ['David Chen', 'PhD', 'Psychologist', ['Psychotherapy supervisor', 'Didactics'], 'wbh'],
  ['Rachel Young', 'MD', 'Geriatric & Neuropsychiatry', ['Core faculty', 'Didactics', 'Interviewer'], 'uvh'],
];
const S_RES = {
  2028: ['Avery Hall', 'Marcus Okafor', 'Priya Raman', 'Jacob Lindqvist'],
  2029: ['Sofia Delgado', 'Ethan Whitaker', 'Hana Kobayashi', 'Caleb Thompson'],
  2030: ['Amara Nwosu', 'Lucas Ferreira', 'Grace Holloway', 'Daniel Kim'],
  2031: ['Isabella Moreno', 'Noah Christensen', 'Leah Abernathy', 'Samuel Tuiasosopo'],
};
const SCHOOLS = ['Noorda College of Osteopathic Medicine', 'University of Utah School of Medicine', 'Rocky Vista University COM', 'Idaho College of Osteopathic Medicine', 'University of Nevada, Reno SOM', 'Creighton University SOM', 'Kansas City University COM', 'Pacific Northwest University COM', 'University of Washington SOM', 'Touro University Nevada COM', 'Baylor College of Medicine', 'University of New Mexico SOM', 'A.T. Still University – SOMA', 'Oregon Health & Science University', 'Texas Tech HSC', 'University of Colorado SOM'];
const FIRST = ['Olivia', 'Liam', 'Emma', 'Mateo', 'Ava', 'Elijah', 'Mia', 'James', 'Chloe', 'Benjamin', 'Zoe', 'Henry', 'Layla', 'Owen', 'Nora', 'Wyatt', 'Aaliyah', 'Julian', 'Maya', 'Gabriel', 'Ruth', 'Isaac', 'Elena', 'Kai', 'Anika', 'Tyler', 'Fatima', 'Logan', 'Camila', 'Rohan', 'Abigail', 'Diego', 'Hannah', 'Malik', 'Sienna', 'Tanner', 'Ivy', 'Andre', 'Lucia', 'Brigham', 'Kiana', 'Spencer', 'Mei', 'Jonah', 'Talia', 'Nathan', 'Esther', 'Hugo'];
const LAST = ['Bennett', 'Nakamura', 'Alvarez', 'Sorensen', 'Patel', 'Okonkwo', 'Larsen', 'Chen', 'Morales', 'Jensen', 'Haddad', 'Reyes', 'Christiansen', 'Nguyen', 'Brooks', 'Vance', 'Tanaka', 'Ostler', 'Mendoza', 'Kapoor', 'Fitzgerald', 'Romero', 'Wahlquist', 'Adeyemi', 'Hansen', 'Iverson', 'Castillo', 'Pham', 'Robison', 'Gallagher', 'Sato', 'Ellsworth', 'Ibarra', 'Marsh', 'Tuilagi', 'Novak', 'Banerjee', 'Snow', 'Delacruz', 'Whitmore'];
const HOMETOWNS = ['Provo, UT', 'Boise, ID', 'Las Vegas, NV', 'Phoenix, AZ', 'Ogden, UT', 'Denver, CO', 'St. George, UT', 'Reno, NV', 'Spokane, WA', 'Albuquerque, NM', 'Logan, UT', 'Sacramento, CA', 'Idaho Falls, ID', 'Salt Lake City, UT', 'Tucson, AZ', 'Cedar City, UT'];
const INTERESTS = ['Psychosis & early intervention', 'Child & adolescent psychiatry', 'Addiction medicine', 'Consultation-liaison psychiatry', 'Rural & community psychiatry', 'Psychotherapy', 'Forensic psychiatry', 'Perinatal mental health', 'Neuromodulation (TMS/ECT)', 'Medical education', 'Geriatric psychiatry', 'Global mental health'];

function buildSampleState() {
  srand(20311017);
  const real = S; // keep a handle to restore code helpers afterwards
  S = seedState();
  S.meta.simToday = SIM_DAY; window.SIM_TODAY = SIM_DAY;
  S.settings.cycle = 'Match 2032'; S.settings.matchDay = '2032-03-20';
  S.ui.hideGuide = true; S.meta.lastBackup = SIM_DAY; S.meta.tabSnooze = SIM_DAY; S.ui.calMonth = '2031-10'; S.ui.didAY = 2031; S.ui.evAY = 2031; S.ui.blkAY = 2031; S.ui.callMonth = '2031-10'; S.ui.cohP = '2030-end'; S.ui.facView = 'faces';
  ensureBlocks(); ensureEvals(); ensureReports(); ensureRoadmap(); ensureSites(); ensureExtras(); ensureLeave(); seedTaskLinks(); seedDidactics();
  const T = SIM_DAY;
  // ---- planner: launched program, all startup tasks complete
  S.tasks.forEach(t => { t.status = 'done'; });
  S.accreditation.forEach(a => { a.status = /annual cycle/i.test(a.area) ? (/survey|APE|ADS/.test(a.item) ? 'doing' : 'done') : 'done'; });
  // ---- faculty
  const sites = { uvh: S.sites.find(s => !s.realKey), ush: S.sites.find(s => s.realKey === 'ush'), wbh: S.sites.find(s => s.realKey === 'wbh') };
  S.faculty = S_FAC.map(([n, deg, title, roles, site], i) => {
    const pid = 'smp_fac_' + i;
    return { id: 'sf' + i, name: `Dr. ${n}`, degree: deg, title, email: `${n.split(' ')[0][0].toLowerCase()}${n.split(' ')[1].toLowerCase()}@example.org`, phone: `(801) 555-01${String(10 + i).padStart(2, '0')}`, roles, photoId: pid, photo: true,
      bioText: `Dr. ${n.split(' ')[1]} is ${/^[AEIOU]/.test(title) ? 'an' : 'a'} ${title.toLowerCase()} with interests in ${pick(INTERESTS).toLowerCase()} and resident teaching. ${pick(['Outside of work, enjoys hiking the Wasatch with family.', 'Loves mountain biking and coaching youth soccer.', 'Enjoys fly fishing on the Provo River.', 'An avid skier and amateur photographer.'])}`,
      bio: true, niTrained: i !== 11, intTrained: roles.includes('Interviewer'), fdHours: ri(6, 28), notes: '', _site: site };
  });
  const fac = n => S.faculty.find(f => f.name.includes(n));
  // ---- sites (real addresses + sample details)
  const enrich = (s, o) => Object.assign(s, o);
  enrich(sites.uvh, { phone: '(801) 357-7850', director: 'Dr. James Holt', visitLead: 'Dr. Rebecca Lund', plaStatus: 'signed', notes: 'Sponsoring institution.', firstDay: 'Use the Behavioral Health entrance on the north side of the main tower. Badge in at the 4th-floor unit doors and ask for the charge nurse; morning huddle is 7:45 am in the team room.', parking: 'Resident parking in Lot B (east of the tower). Hang your permit from the mirror.', badge: 'Badge office, ground floor near Admitting — open 7 am–4 pm.', ehr: 'Epic login is your Intermountain ID; psychiatry order sets are under “BH Inpatient”.', contacts: 'Unit manager: Kim Ross, RN · (801) 555-0141\nFront desk: (801) 555-0142' });
  enrich(sites.ush, { director: 'Dr. Thomas Brennan', visitLead: 'Dr. Thomas Brennan', plaStatus: 'signed', plaSigned: '2027-09-14', plaExpires: '2032-01-15', plaUrl: 'https://example.org/pla/utah-state-hospital', firstDay: 'Check in at the Administration Building (first building north of Center St). Security will issue a temporary badge and key-card. Meet Dr. Brennan in the Medical Staff office, room 112, at 8:00 am.', parking: 'Staff Lot C, west of Administration. Visitor spaces are reserved for families — please don’t use them.', badge: 'Bring a photo ID on day one; permanent badge takes 2–3 days. Keys must be returned at the end of the rotation.', ehr: 'Separate state EHR — training is the first morning (2 hrs).', contacts: 'Medical staff coordinator · (801) 555-0151' });
  enrich(sites.wbh, { director: 'Dr. Aisha Rahman', visitLead: 'Dr. Aisha Rahman', plaStatus: 'signed', plaSigned: '2027-11-02', plaExpires: '2032-11-01', plaUrl: 'https://example.org/pla/wasatch-behavioral-health', firstDay: 'Enter through the staff door on the north side of the Westpark building. Ask the front desk for Dr. Rahman; clinic starts at 8:30 am with team huddle in Conference Room B.', parking: 'North staff lot off Freedom Blvd. Leave front spaces for clients.', badge: 'Wasatch issues a building fob on day one — sign the key log.', ehr: 'Wasatch EHR account is created before your first block; temporary password from IT on day one.', contacts: 'Clinic manager · (801) 555-0161' });
  Object.entries(sites).forEach(([k, s]) => { s.realKey = s.realKey || 'uvh'; s.facultyIds = S.faculty.filter(f => f._site === k).map(f => f.id); ['building', 'entrance', 'parking'].forEach(kind => s['photo' + kind[0].toUpperCase() + kind.slice(1)] = `smp_site_${k}_${kind}`); });
  S.faculty.forEach(f => delete f._site);
  // ---- rotations: supervisors, staffing targets
  const R = ab => S.blocks.rotations.find(r => r.abbr === ab);
  const sup = { IP: 'James Holt', NF: 'James Holt', CL: 'Elena Vasquez', ED: 'Michael Archer', OP: 'Rebecca Lund', CAP: 'Naomi Park', ADD: 'Kevin Sorensen', GER: 'Rachel Young', NEU: 'Rachel Young', IM: 'Michael Archer', FM: 'Rebecca Lund', ELE: 'Michael Archer', CMHC: 'Aisha Rahman', USH: 'Thomas Brennan' };
  S.blocks.rotations.forEach(r => { r.supervisor = sup[r.abbr] ? fac(sup[r.abbr]).name : ''; if (r.abbr === 'CMHC') r.siteId = sites.wbh.id; else if (r.abbr === 'USH') r.siteId = sites.ush.id; else if (!['IM', 'FM', 'NEU'].includes(r.abbr)) r.siteId = sites.uvh.id; else r.siteId = sites.uvh.id; });
  R('IP').min = 2; R('IP').max = 5; R('NF').min = 1; R('NF').max = 1; R('CL').min = 1; R('OP').min = 2;
  S.blocks.targets = { 'Inpatient psychiatry': 8, 'Outpatient psychiatry': 13, 'Consultation-liaison': 2, 'Neurology': 2, 'Primary care medicine': 4, 'Child & adolescent': 2, 'Addiction': 1, 'Geriatric': 1 };
  // ---- residents
  Object.entries(S_RES).forEach(([cy, names]) => names.forEach((n, i) => {
    const r = { id: `sr${cy}_${i}`, name: n, email: n.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.org', school: SCHOOLS[(+cy * 3 + i * 5) % SCHOOLS.length], classYear: +cy, advisor: S.faculty[(i + +cy) % 5].name, notes: '', milestones: {}, prite: [], photoId: `smp_res_${cy}_${i}`, onb: {}, checkins: [] };
    S.residents.push(r); assignPos(r);
  }));
  // block schedules (13 blocks), staggered within each class
  const TPL = {
    1: ['IM', 'IM', 'FM', 'FM', 'NEU', 'NEU', 'IP', 'IP', 'IP', 'ED', 'CL', 'NF', 'IP'],
    2: ['IP', 'USH', 'USH', 'CL', 'CL', 'CAP', 'CAP', 'ADD', 'GER', 'NF', 'ED', 'IP', 'IP'],
    3: ['OP', 'OP', 'CMHC', 'CMHC', 'OP', 'OP', 'CMHC', 'CMHC', 'OP', 'OP', 'CMHC', 'OP', 'OP'],
    4: ['ELE', 'ELE', 'CAP', 'USH', 'CMHC', 'CL', 'ELE', 'ADD', 'ELE', 'GER', 'OP', 'ELE', 'ELE'],
  };
  for (let ay = 2028; ay <= 2031; ay++) blockRows(ay).forEach(row => { const a = getRow(ay, row.key); for (let b = 0; b < 13; b++) a[b] = R(TPL[row.pgy][(b + row.i * 3) % 13]).id; });
  // demo: Grace Holloway (PGY-2) is at Utah State Hospital this block; Sofia Delgado (PGY-3) at Wasatch
  const bIdx = blockDates(2031).findIndex(([s, e]) => T >= s && T <= e);
  const posOf = n => S.residents.find(r => r.name === n).posKey;
  getRow(2031, posOf('Grace Holloway'))[bIdx] = R('USH').id; getRow(2031, posOf('Grace Holloway'))[bIdx + 1] = R('USH').id;
  getRow(2031, posOf('Sofia Delgado'))[bIdx] = R('CMHC').id;
  // milestones with growth + individual differences
  S.residents.forEach((r, k) => {
    const ability = (rnd() - 0.5) * 0.6, star = k % 7 === 3 ? 0.4 : 0, struggling = r.name === 'Lucas Ferreira' ? -0.55 : 0;
    periodsFor(r).forEach((p, pi) => {
      const [y, kind] = p.split('-'), end = kind === 'mid' ? `${+y}-12-31` : `${+y + 1}-06-30`; if (end > T) return;
      const base = 1.25 + pi * 0.5 + ability + star + struggling * (pi >= 2 ? 1 : 0.4);
      r.milestones[p] = Object.fromEntries(MS.map(m => { let v = base + (rnd() - 0.5) * 0.8 + (m[2] === 'PROF' ? 0.25 : m[2] === 'SBP' ? -0.2 : 0); v = Math.max(1, Math.min(5, Math.round(v * 2) / 2)); return [m[0], String(v).replace(/\.0$/, '')]; }));
    });
    for (let y = r.classYear; y <= 2031; y++) { const pct = Math.max(8, Math.min(97, Math.round(55 + ability * 60 + (r.name === 'Lucas Ferreira' ? -30 : 0) + (rnd() - 0.5) * 24))); r.prite.push({ year: y + 1 > 2031 ? 2031 : y + 1, score: Math.round(130 + pct * 0.6 + (y - r.classYear) * 8), pct }); if (y === 2031 && T < '2031-10-01') r.prite.pop(); }
    // onboarding
    S.onboarding.items.forEach(it => { r.onb[it.id] = { done: addDays(`${r.classYear}-06-15`, -ri(5, 60)) }; if (it.exp) r.onb[it.id].exp = addDays(T, ri(95, 700)); });
    // check-ins every ~3 months
    for (let d = addDays(`${r.classYear}-08-15`, ri(0, 20)); d < T; d = addDays(d, ri(80, 110))) r.checkins.push({ date: d, by: r.advisor, note: '' });
  });
  // a couple of credentials coming due (dashboard alert)
  const bls = S.onboarding.items.find(i => i.name.startsWith('BLS')), acls = S.onboarding.items.find(i => i.name.startsWith('ACLS'));
  S.residents.find(r => r.name === 'Ethan Whitaker').onb[bls.id].exp = addDays(T, 23);
  S.residents.find(r => r.name === 'Priya Raman').onb[acls.id].exp = addDays(T, 41);
  S.residents.find(r => r.name === 'Lucas Ferreira').notes = 'Focused learning plan (Medical Knowledge) started after the June CCC — weekly reading check-ins with advisor; PRITE prep group.';
  // ---- evaluations (AY 2030 + 2031)
  [2030, 2031].forEach(ay => plannedItems(ay).forEach(p => {
    const it = { id: uid(), completed: '', na: false, notes: '', ...p };
    if (it.due < T) { const late = rnd(); if (late < 0.86) it.completed = addDays(it.due, -ri(0, 9) + (late > 0.75 ? ri(1, 12) : 0)); else if (late < 0.89) it.na = true; }
    else if (addDays(it.due, -14) < T && rnd() < 0.35) it.completed = addDays(T, -ri(0, 5));
    if (it.completed > T) it.completed = T;
    S.evals.items.push(it);
  }));
  // ---- applicants · Match 2032
  const days = [['2031-10-03', 'In person'], ['2031-10-10', 'Virtual'], SIM_DAY && [SIM_DAY, 'In person'], ['2031-11-07', 'In person'], ['2031-11-21', 'Virtual'], ['2031-12-05', 'In person'], ['2032-01-09', 'In person']];
  S.interviewDays = days.map(([date, format], i) => ({ id: 'sd' + i, date, format, capacity: 6, interviewers: [], itinerary: `7:30  Breakfast with residents (Cafeteria, 2nd floor)\n8:00  Welcome & program overview — Dr. Lund\n8:45  Interviews (3 × 25 min)\n10:15 Tour — inpatient unit, outpatient clinic, didactics room\n11:30 Lunch with residents (no faculty)\n12:30 Utah State Hospital & Wasatch site overview\n1:00  Wrap-up, Q&A, second-look info`, notes: format === 'Virtual' ? 'Zoom links sent 48 hours ahead; tech check at 7:40 am.' : 'Conference Room A, UVH East Tower. Breakfast ordered for 14.' }));
  const ivPool = S.faculty.filter(f => f.roles.includes('Interviewer'));
  S.interviewDays.forEach(d => { d.interviewers = [...ivPool].sort(() => rnd() - 0.5).slice(0, 5).map(f => f.name); });
  const usedNames = new Set(S.residents.map(r => r.name));
  const newName = () => { let n; do n = `${pick(FIRST)} ${pick(LAST)}`; while (usedNames.has(n)); usedNames.add(n); return n; };
  const plan = [['Interviewed', 12, [0, 1]], ['Scheduled', 6, [2]], ['Scheduled', 14, [3, 4, 5, 6]], ['Invited', 9], ['Screened', 10], ['Applied', 16], ['Not invited', 8], ['Withdrew', 3]];
  let dayFill = {};
  plan.forEach(([status, n, dayIdx]) => { for (let i = 0; i < n; i++) {
    const name = newName(), deg = rnd() < 0.55 ? 'DO' : rnd() < 0.85 ? 'MD' : 'IMG', school = deg === 'IMG' ? pick(['American University of the Caribbean', 'Ross University SOM', 'St. George’s University']) : pick(SCHOOLS), home = pick(HOMETOWNS), intr = pick(INTERESTS);
    const step2 = ri(232, 268), comlex = ri(520, 690);
    const a = { id: uid(), cycle: 'Match 2032', name, aamc: String(ri(14000000, 16999999)), email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.org', phone: '', school, degree: deg, gradYear: '2032', exams: deg === 'DO' ? `COMLEX L1 Pass · L2 ${comlex}${rnd() < 0.5 ? ` · USMLE Step 2 ${step2}` : ''}` : `Step 1 Pass · Step 2 ${step2}`, status, dayId: '', signal: rnd() < 0.3, ties: /UT$/.test(home) || rnd() < 0.2, visa: deg === 'IMG' && rnd() < 0.5, rotated: rnd() < 0.12, notes: '', scores: [], hometown: home, interests: intr, photoId: `smp_app_${hashStr(name)}`, ivBy: [] };
    if (dayIdx) { const d = S.interviewDays[dayIdx[i % dayIdx.length]]; a.dayId = d.id; dayFill[d.id] = (dayFill[d.id] || 0) + 1; a.ivBy = d.interviewers.slice().sort(() => rnd() - 0.5).slice(0, 3); }
    a.cv = { education: [[school, `${deg === 'IMG' ? 'MD' : deg} candidate, expected May 2032`], [pick(['Brigham Young University', 'Utah State University', 'University of Utah', 'Boise State University', 'Arizona State University', 'Weber State University', 'University of Arizona']), `B.S. ${pick(['Neuroscience', 'Psychology', 'Biology', 'Exercise Science', 'Chemistry'])}`]],
      experience: [[`Psychiatry clerkship & sub-internship`, pick(['Inpatient and C-L', 'Community mental health', 'Child & adolescent']), 'Honors'], [pick(['Crisis line volunteer', 'Behavioral health technician', 'Medical scribe, emergency department', 'Peer tutor, anatomy & neuroscience']), `${ri(1, 3)} years`]],
      research: rnd() < 0.7 ? [[pick(['Poster: Screening for perinatal depression in rural clinics', 'Poster: Ketamine response predictors — retrospective review', 'Abstract: Social media use and adolescent anxiety', 'QI project: Reducing no-shows in a community clinic', 'Case report: Catatonia in autoimmune encephalitis']), pick(['APA Annual Meeting', 'AADPRT poster session', 'State medical student research day', 'Institutional research symposium'])]] : [],
      service: [[pick(['President, Psychiatry Student Interest Group', 'Student wellness committee', 'Free clinic coordinator', 'Mentor, pre-med first-generation students']), ''], [pick(['Spanish (conversational)', 'Tongan (fluent)', 'Portuguese (fluent)', 'ASL (basic)', 'Mandarin (conversational)']), 'Languages']],
      honors: rnd() < 0.4 ? [[pick(['Gold Humanism Honor Society', 'Sigma Sigma Phi', 'Dean’s list', 'Clerkship award in psychiatry']), '']] : [], interests: `${intr}; ${pick(['hiking', 'distance running', 'piano', 'rock climbing', 'cooking', 'photography', 'skiing'])}` };
    if (status === 'Interviewed' || (a.dayId === 'sd2' && rnd() < 0.6)) {
      const nIv = a.dayId === 'sd2' ? ri(1, 2) : 3, talent = rnd();
      a.ivBy.slice(0, nIv).forEach(by => a.scores.push({ by, c: Object.fromEntries(S.rubric.map(rb => [rb.id, Math.max(2, Math.min(5, Math.round(2.6 + talent * 2.2 + (rnd() - 0.5) * 1.3)))])), comment: pick(['Thoughtful, warm, clearly invested in community psychiatry.', 'Strong interest in our USH rotation; asked great questions.', 'A little reserved at first, very reflective once engaged.', 'Excellent insight into therapeutic alliance; would thrive here.', 'Utah ties; wants to stay in the valley long term.', 'Solid clinical reasoning on the case; good teamwork stories.']) }));
    }
    S.applicants.push(a);
  } });
  S.rankOrder = S.applicants.filter(a => a.status === 'Interviewed').sort((a, b) => (applicantScore(b) || 0) - (applicantScore(a) || 0)).map(a => a.id);
  // ---- meetings
  const M = (type, date, extra = {}) => S.meetings.push({ id: uid(), type, title: MTG_NAMES[type], date, time: '12:00', location: 'UVH East Tower, Conference Room C', tentative: false, attendees: S.faculty.filter(f => f.roles.includes(type === 'CCC' ? 'CCC' : 'PEC')).map(f => f.id), agenda: MTG_AGENDA[type], minutes: '', actions: [], reviewed: [], ...extra });
  M('CCC', '2030-12-09', { minutes: 'Reviewed all 12 residents. Milestone ratings submitted. PGY-2 (L.F.) flagged for Medical Knowledge — advisor to draft a learning plan.', actions: [{ t: 'Submit mid-year milestones to ACGME', owner: 'Elizabeth', due: '2030-12-20', done: true }] });
  M('CCC', '2031-06-09', { minutes: 'Year-end review; all residents recommended for advancement. Focused learning plan for L.F. continues into PGY-2.', actions: [{ t: 'Finalize focused learning plan for L.F.', owner: 'Dr. Michael Archer', due: '2031-07-01', done: true }, { t: 'Submit year-end milestones', owner: 'Elizabeth', due: '2031-06-30', done: true }] });
  M('CCC', '2031-12-08'); M('PEC', '2031-09-09', { minutes: 'Reviewed resident survey themes: night-float backup response time; didactics attendance on off-site rotations.', actions: [{ t: 'Set 20-minute backup-attending response standard for night float', owner: 'Dr. James Holt', due: '2031-11-01', done: false }, { t: 'Pilot Zoom option for didactics during USH rotation', owner: 'Dr. Rebecca Lund', due: '2031-10-15', done: true }] });
  M('PEC', '2031-12-09'); M('APE', '2031-05-12', { minutes: 'First steady-state APE. Strengths: psychotherapy curriculum, faculty engagement. Opportunities: scholarly output, call workload.', actions: [{ t: 'Each PGY-3 to submit a QI abstract by April', owner: 'Dr. Elena Vasquez', due: '2032-04-01', done: false }, { t: 'Rebalance weekend call across PGY-2/3', owner: 'Dr. Michael Archer', due: '2031-09-01', done: true }] });
  ['2031-07-08', '2031-08-12', '2031-09-09', '2031-10-14', '2031-11-11'].forEach(d => M('Faculty', d, { attendees: S.faculty.slice(0, 9).map(f => f.id), minutes: d < T ? 'Recruitment update; teaching assignments; resident wellness check.' : '' }));
  S.meetings.forEach(m => { if (m.type === 'CCC' && m.date < T) m.reviewed = S.residents.filter(r => pgyOf(r, m.date) >= 1 && pgyOf(r, m.date) <= 4).map(r => r.id); });
  // ---- anonymous reports
  const now = new Date(parseISO(T).getTime() + 9 * 36e5);
  const rep = (daysAgo, i, status, extra = {}) => ({ id: uid(), sample: false, received: new Date(now.getTime() - daysAgo * 864e5).toISOString(), status, code: 'K' + ri(100, 999) + '-' + ri(1000, 9999), reviewer: status === 'new' ? '' : 'Dr. Rebecca Lund', notes: [], response: '', ...RPT_SAMPLES[i % RPT_SAMPLES.length], ...extra });
  S.reports.items = [rep(0.2, 1, 'new'), rep(24, 2, 'review', { ackAt: new Date(now.getTime() - 23 * 864e5).toISOString(), notes: [{ at: new Date(now.getTime() - 20 * 864e5).toISOString(), t: 'Met with inpatient medical director re: discharge workflow' }] }), rep(70, 0, 'action', { ackAt: new Date(now.getTime() - 69 * 864e5).toISOString(), response: 'Thank you — a 20-minute backup response standard and escalation path are now in place.', notes: [{ at: new Date(now.getTime() - 60 * 864e5).toISOString(), t: 'Discussed at PEC; new standard drafted' }] }), rep(150, 1, 'closed', { ackAt: new Date(now.getTime() - 149 * 864e5).toISOString() })];
  RPT_CHECKLIST.forEach(([k]) => S.reports.checklist[k] = true);
  // ---- call schedule Aug–Nov 2031 (balanced, no back-to-back for the same resident)
  ['2031-08', '2031-09', '2031-10', '2031-11'].forEach(ym => { const rows = blockRows(2031).filter(r => r.pgy >= 2 && r.pgy <= 3), [y, m] = ym.split('-').map(Number), load = {}; rows.forEach(r => load[r.key] = 0);
    let last = null; for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) { const iso = `${ym}-${pad(d)}`, we = isWeekend(iso); S.call.types.forEach(t => { if (!(t.days === 'all' || (t.days === 'weekend') === we)) return; const c = rows.map(r => r.key).filter(k => k !== last).sort((a, b) => load[a] - load[b] || rnd() - 0.5)[0]; S.call.assign[`${iso}|${t.id}`] = c; load[c]++; last = c; }); } });
  S.call.swaps = [{ date: '2031-10-04', type: S.call.types[1].id, from: posOf('Ethan Whitaker'), to: posOf('Amara Nwosu'), at: '2031-09-28' }];
  // ---- time away (vacation, conferences, sick days) around the simulated today
  S.leave = [['Amara Nwosu', '2031-10-13', '2031-10-17', 'Vacation', 'Family trip'], ['Ethan Whitaker', '2031-10-16', '2031-10-18', 'Conference', 'AACAP annual meeting'], ['Lucas Ferreira', '2031-10-17', '2031-10-17', 'Sick', ''],
    ['Sofia Delgado', '2031-10-20', '2031-10-24', 'Vacation', ''], ['Grace Holloway', '2031-10-21', '2031-10-21', 'Wellness day', ''], ['Amara Nwosu', '2031-11-24', '2031-11-26', 'Vacation', 'Thanksgiving week']]
    .filter(([n]) => S.residents.some(r => r.name === n)).map(([n, from, to, type, note]) => ({ id: uid(), key: posOf(n), from, to, type, note }));
  // ---- didactics: fictional presenters by course; delivered before today
  const byCourse = c => /psychotherapy/i.test(c) ? pick(['Dr. Laura Mitchell', 'Dr. David Chen']) : /child|adolesc/i.test(c) ? 'Dr. Naomi Park' : /consult|liaison/i.test(c) ? 'Dr. Elena Vasquez' : /addiction|substance/i.test(c) ? 'Dr. Kevin Sorensen' : /forensic|legal/i.test(c) ? 'Dr. Samuel Price' : /geriatric|neuro/i.test(c) ? 'Dr. Rachel Young' : /grand rounds|capstone|orientation|board/i.test(c) ? 'Dr. Rebecca Lund' : pick(['Dr. Michael Archer', 'Dr. James Holt', 'Dr. Aisha Rahman', 'Dr. Thomas Brennan', 'Dr. Rebecca Lund']);
  const courseFac = {};
  Object.entries(S.didactics.sessions).forEach(([k, v]) => { const c = (v.series || '').replace(/\s·.*$/, ''); v.presenter = courseFac[c] ||= byCourse(c); if (k.split('|')[0] < T) v.done = true; });
  S.didactics.source = { ...S.didactics.source, name: 'Schedule of Didactics 2028–2032 (tentative) — sample presenters' };
  // ---- wellness, docs, events
  S.wellness.events = [['Fall resident retreat — Sundance', '2031-09-26', 'Retreat'], ['Resident & family BBQ — Kiwanis Park', '2031-08-16', 'Social'], ['Resilience workshop: sleep & night float', '2031-10-23', 'Resilience / skills session'], ['Holiday dinner', '2031-12-12', 'Social'], ['Protected wellness half-day', '2031-11-14', 'Protected wellness time']].map(([title, date, type]) => ({ id: uid(), title, date, type, time: type === 'Social' ? '18:00' : '13:00', where: '', notes: '' }));
  S.docs = [['Resident Handbook 2031–32', 'Handbook'], ['Supervision policy', 'Policy'], ['Clinical & educational work hours policy', 'Policy'], ['Well-being & fatigue mitigation policy', 'Policy'], ['Leave policy', 'Policy'], ['Evaluation, promotion & dismissal policy', 'Policy'], ['CCC minutes — June 2031', 'Meeting minutes'], ['APE 2030–31 & action plan', 'Accreditation'], ['Four-year block diagram', 'Curriculum'], ['Rotation goals & objectives (all rotations)', 'Curriculum'], ['Resident leave request form', 'Forms & templates']].map(([title, cat], i) => ({ id: uid(), title, cat, url: 'https://example.org/docs/' + i, date: addDays('2031-07-01', -ri(0, 120)), notes: '' }));
  S.events = S.events.filter(e => e.date > '2028-12-31');
  S.events.push({ id: uid(), title: 'PRITE exam (all residents)', date: '2031-09-22', end: '', type: 'acgme', notes: '' }, { id: uid(), title: 'ACGME Resident & Faculty Surveys open', date: '2032-01-12', end: '2032-04-10', type: 'acgme', notes: '' }, { id: uid(), title: 'NRMP rank-order list deadline', date: '2032-03-04', end: '', type: 'match', notes: '' }, { id: uid(), title: 'Match Day', date: '2032-03-20', end: '', type: 'match', notes: '' });
  S.roadmap.checked = Object.fromEntries(SETUP.map(([k]) => ['setup:' + k, true]));
  return S;
}
/* photos for sample people/sites live in memory only (regenerated each time) */
function registerSamplePhotos() {
  S.faculty.forEach(f => f.photoId?.startsWith('smp_') && !PHOTOS.has(f.photoId) && PHOTOS.set(f.photoId, svgURL(portraitSVG(f.name, { coat: true }))));
  S.residents.forEach(r => r.photoId?.startsWith('smp_') && !PHOTOS.has(r.photoId) && PHOTOS.set(r.photoId, svgURL(portraitSVG(r.name))));
  S.applicants.forEach(a => a.photoId?.startsWith('smp_') && !PHOTOS.has(a.photoId) && PHOTOS.set(a.photoId, svgURL(portraitSVG(a.name))));
  (S.sites || []).forEach(s => ['Building', 'Entrance', 'Parking'].forEach(k => { const id = s['photo' + k]; if (id?.startsWith('smp_') && !PHOTOS.has(id)) PHOTOS.set(id, svgURL(sceneSVG(k.toLowerCase(), s))); }));
}
/* ---------- switching ---------- */
function setSampleMode(on, { regenerate = false } = {}) {
  save(true); closeModal();
  if (on) {
    localStorage.setItem('residencyTracker.mode', 'sample'); KEY = SAMPLE_KEY; window.SIM_TODAY = SIM_DAY;
    if (regenerate || !localStorage.getItem(SAMPLE_KEY)) { buildSampleState(); save(true); }
  } else { localStorage.setItem('residencyTracker.mode', 'real'); KEY = REAL_KEY; window.SIM_TODAY = null; }
  load(); bootExtras(); if (isSample()) { window.SIM_TODAY = S.meta.simToday || SIM_DAY; registerSamplePhotos(); }
  applyTheme(); document.body.classList.toggle('sample-on', isSample()); render();
  toast(on ? 'Sample data on — your real data is untouched' : 'Back to your real data');
}
ACT.sampleToggle = () => setSampleMode(!isSample());
ACT.sampleReset = () => confirmBox('Rebuild the sample program from scratch? (Only affects sample data.)', () => setSampleMode(true, { regenerate: true }), 'Rebuild');
function sampleBanner() {
  return isSample() ? `<div class="sample-banner"><span>🧪 <b>SAMPLE DATA</b> · a simulated program on ${fmtDate(todayISO(), { wd: 1 })} — every person here is fictional. Your real data is safe and unchanged.</span><span class="sb-act"><button class="btn sm" data-act="sampleReset">Rebuild sample</button><button class="btn sm primary" data-act="sampleToggle">Turn off</button></span></div>` : '';
}
