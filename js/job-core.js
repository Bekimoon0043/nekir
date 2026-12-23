// Job posts: what a job says about itself, the checks on it, and the texts the Telegram bot sends
// (the channel post, the full details, an application). Pure data and strings, so the web app, the bot
// (tools/bot-jobs.mjs) and the tests all use this one file.
import { toEthiopian, MONTHS_AM } from './calendar.js?v=b731c2e4cc';

export const JOB_TYPES = ['full_time', 'part_time', 'contract', 'freelance', 'internship', 'temporary'];
export const WORKPLACES = ['onsite', 'remote', 'hybrid'];
export const EXPERIENCE = ['entry', 'mid', 'senior'];
export const PAY_PERIODS = ['month', 'day', 'hour', 'project'];
export const GENDERS = ['any', 'female', 'male'];
export const EDUCATION = ['none', 'grade10', 'grade12', 'certificate', 'diploma', 'degree', 'masters'];
export const MAX = { title: 140, body: 2000, skills: 8, skill: 30, cover: 1000, links: 5, link: 200, bytes: 4096 };

// [Amharic, English]
export const JW = {
  jobTitle:    ['የሥራ መደብ', 'Job Title'],
  jobType:     ['የሥራ ዓይነት', 'Job Type'],
  location:    ['የሥራ ቦታ', 'Work Location'],
  salary:      ['ደመወዝ / ክፍያ', 'Salary/Compensation'],
  deadline:    ['የማመልከቻ ማብቂያ ቀን', 'Deadline'],
  gender:      ['የሚፈለገው ጾታ', 'Gender Needed'],
  vacancies:   ['የሚፈለገው ሰው ብዛት', 'Vacancies'],
  education:   ['የትምህርት ደረጃ', 'Education Qualification'],
  experience:  ['የሥራ ልምድ ደረጃ', 'Experience Level'],
  sector:      ['የሥራ ዘርፍ', 'Field of work'],
  skills:      ['ክህሎቶች', 'Skills'],
  description: ['የሥራው ዝርዝር', 'Description'],
  employer:    ['ቀጣሪ', 'Employer'],
  privateClient: ['የግል ቀጣሪ', 'Private Client'],
  jobsPosted:  ['የለጠፉት ሥራ', 'Jobs Posted'],
  viewBelow:   ['… [ዝርዝሩን ከታች ይመልከቱ]', '… [view details below]'],
  from:        ['ከ', 'From'],
  closed:      ['ተዘግቷል', 'CLOSED'],
  negotiable:  ['በስምምነት', 'Negotiable'],
  etb:         ['ብር', 'ETB'],
  seeking:     ['ሥራ ፈላጊ', 'Seeking work'],
  viewDetails: ['ዝርዝሩን ይመልከቱ', 'View Details'],
  // options
  jt_full_time: ['ሙሉ ጊዜ', 'Full-time'], jt_part_time: ['ትርፍ ጊዜ', 'Part-time'], jt_contract: ['ኮንትራት', 'Contract'],
  jt_freelance: ['ፍሪላንስ', 'Freelance'], jt_internship: ['ልምምድ (ኢንተርን)', 'Internship'], jt_temporary: ['ጊዜያዊ', 'Temporary'],
  wp_onsite: ['በቦታው', 'On-site'], wp_remote: ['ከርቀት (ሪሞት)', 'Remote'], wp_hybrid: ['ድብልቅ (ሃይብሪድ)', 'Hybrid'],
  xp_entry: ['ጀማሪ', 'Entry level'], xp_mid: ['መካከለኛ', 'Intermediate'], xp_senior: ['ከፍተኛ', 'Senior'],
  per_month: ['በወር', 'Monthly'], per_day: ['በቀን', 'Daily'], per_hour: ['በሰዓት', 'Hourly'], per_project: ['በፕሮጀክት', 'Per project'],
  g_any: ['ማንኛውም', 'Any'], g_female: ['ሴት', 'Female'], g_male: ['ወንድ', 'Male'],
  ed_none: ['አይጠየቅም', 'Not required'], ed_grade10: ['10ኛ ክፍል', 'Grade 10'], ed_grade12: ['12ኛ ክፍል', 'Grade 12'],
  ed_certificate: ['ሰርተፊኬት (TVET)', 'Certificate'], ed_diploma: ['ዲፕሎማ', 'Diploma'], ed_degree: ['ዲግሪ', 'Degree'], ed_masters: ['ማስተርስ እና በላይ', 'Masters or above'],
  // an application
  newApplication: ['አዲስ ማመልከቻ', 'New application'],
  applicant:   ['አመልካች', 'Applicant'],
  coverLetter: ['የማመልከቻ ደብዳቤ', 'Cover letter'],
  links:       ['የሥራ ናሙና / ሲቪ አገናኞች', 'Portfolio / CV links'],
  cvBelow:     ['📄 የNekir ሲቪው ከዚህ መልእክት በታች ተልኳል', '📄 Their Nekir CV follows this message'],
  filesBelow:  ['📎 የሰርተፊኬት ፋይሎች', '📎 Certificate files'],
  noCv:        ['ሲቪ አልላኩም', 'No CV sent'],
};
export const jw = (k, lang) => (JW[k] ? JW[k][lang === 'en' ? 1 : 0] : k);

// Telegram HTML: only these three need escaping
export const tgEsc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const text = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const line = (v, max) => text(v, max).replace(/\s+/g, ' ');
const oneOf = (v, list) => (list.includes(v) ? v : null);
export const cleanUsername = v => { const u = String(v ?? '').trim().replace(/^(?:https?:\/\/)?t\.me\//i, '').replace(/^@/, ''); return /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(u) ? u : null; };
export const today = (now = new Date()) => new Date(now.getTime() + 3 * 3600e3).toISOString().slice(0, 10);      // the date in Addis Ababa
export const splitSkills = v => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(/[,،፣;\n]/)).map(s => line(s, MAX.skill)).filter(Boolean))].slice(0, MAX.skills);

// Checks a job someone typed. Returns { job } with only known, trimmed fields, or { error: <key> } naming what to fix.
export function cleanJob(raw, now = new Date(), loose = false) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const job = { hiring: r.hiring !== false, title: line(r.title, MAX.title), body: text(r.body, MAX.body) };
  if (!loose && job.title.length < 3) return { error: 'title' };
  if (!loose && job.hiring && job.body.length < 20) return { error: 'body' };
  for (const [k, list] of [['job_type', JOB_TYPES], ['workplace', WORKPLACES], ['experience', EXPERIENCE], ['pay_period', PAY_PERIODS], ['gender', GENDERS], ['education', EDUCATION]]) {
    const v = oneOf(r[k], list); if (v) job[k] = v;
  }
  if (!job.job_type) return { error: 'job_type' };
  const pay = Number(r.pay);
  if (r.pay !== '' && r.pay != null && Number.isFinite(pay) && pay > 0 && pay <= 1e9) job.pay = Math.round(pay);
  if (job.pay == null) delete job.pay_period; else job.pay_period ??= 'month';
  const note = line(r.pay_note, 60); if (note) job.pay_note = note;
  const n = Math.floor(Number(r.vacancies));
  if (job.hiring && n >= 1 && n <= 999) job.vacancies = n;
  if (!job.hiring) { delete job.gender; }
  if (typeof r.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.deadline) && !Number.isNaN(Date.parse(r.deadline)) && job.hiring) {
    if (!loose && r.deadline < today(now)) return { error: 'deadline' };
    job.deadline = r.deadline;
  }
  const skills = splitSkills(r.skills); if (skills.length) job.skills = skills;
  for (const [k, max] of [['city', 60], ['employer', 80], ['sector', 80]]) { const v = line(r[k], max); if (v) job[k] = v; }
  const contact = cleanUsername(r.contact); if (contact) job.contact = contact;
  return { job };
}

// A Nekir post (posts.attrs) as a job, so a post page and the bot show the same facts.
export function jobFromPost(p, lang = 'am') {
  const a = p?.attrs ?? {};
  return cleanJob({
    hiring: p.direction === 'request', title: p.title, body: p.body || '', job_type: JOB_TYPES.includes(a.job_type) ? a.job_type : 'full_time', workplace: a.workplace, experience: a.experience,
    pay: p.price_min, pay_period: a.pay_period, pay_note: a.pay_note, vacancies: a.vacancies, gender: a.gender, education: a.education,
    deadline: a.deadline, skills: a.skills, city: p.city, employer: a.employer, sector: lang === 'en' ? a.field_en ?? a.field_am : a.field_am ?? a.field_en, contact: a.contact_tg,
  }, new Date(), true).job;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// In Amharic the Ethiopian date comes first, with the European one after it so nobody misses a deadline.
export const dateText = (ymd, lang) => {
  const [y, m, d] = String(ymd).split('-').map(Number), greg = `${MONTHS[m - 1]} ${d}, ${y}`;
  if (lang === 'en') return greg;
  const e = toEthiopian(new Date(y, m - 1, d));
  return `${MONTHS_AM[e.m - 1]} ${e.d} ቀን ${e.y} ዓ.ም. (${greg})`;
};
export const payText = (job, lang) => (job.pay != null
  ? `${Number(job.pay).toLocaleString('en-US')} ${jw('etb', lang)}${job.pay_period ? ' · ' + jw('per_' + job.pay_period, lang) : ''}${job.pay_note ? ' ' + job.pay_note : ''}`
  : job.pay_note || jw('negotiable', lang));
export const typeText = (job, lang) => [job.workplace && job.workplace !== 'onsite' ? jw('wp_' + job.workplace, lang) : '', jw('jt_' + job.job_type, lang)].filter(Boolean).join(' - ');
export const employerText = (job, lang) => job.employer || jw('privateClient', lang);

// The facts of a job as [key, label, value] rows, in the order they are shown everywhere.
export function jobFacts(job, lang = 'am') {
  return [
    ['jobType', typeText(job, lang)],
    ['location', job.city],
    ['salary', payText(job, lang)],
    ['deadline', job.deadline ? dateText(job.deadline, lang) : ''],
    ['gender', job.gender ? jw('g_' + job.gender, lang) : ''],
    ['vacancies', job.vacancies ? String(job.vacancies) : ''],
    ['education', job.education ? jw('ed_' + job.education, lang) : ''],
    ['experience', job.experience ? jw('xp_' + job.experience, lang) : ''],
    ['sector', job.sector],
  ].filter(([, v]) => v).map(([k, v]) => [k, jw(k, lang), v]);
}

const RULE = '__________________';
const cut = (s, max) => { const a = [...s]; if (a.length <= max) return [s, false]; const part = a.slice(0, max).join(''); const sp = part.lastIndexOf(' '); return [(sp > max * 0.6 ? part.slice(0, sp) : part).trimEnd(), true]; };
const factLines = (job, lang) => jobFacts(job, lang).map(([, label, v]) => `<b>${tgEsc(label)}:</b> ${tgEsc(v)}`);
const head = (job, lang) => [`<b>${tgEsc(jw('jobTitle', lang))}:</b> ${tgEsc(job.title)}${job.hiring ? '' : ` (${tgEsc(jw('seeking', lang))})`}`, '', ...factLines(job, lang)];
const foot = (job, { lang, count = 1, bot = '' }) => [RULE, '', `<b>${tgEsc(employerText(job, lang))}</b>`, `${count} ${tgEsc(jw('jobsPosted', lang))}`, '', RULE, '',
  `${tgEsc(jw('from', lang))}: Nekir${bot ? ' | @' + tgEsc(bot) : ''}`];

// The message for the jobs channel: the facts, the first part of the description, who posted. Under 4096 characters.
export function channelPost(job, { lang = 'en', count = 1, bot = '', closed = false, descMax = 700 } = {}) {
  const [desc, more] = cut(job.body, descMax);
  return [
    ...(closed ? [`🔴 <b>${tgEsc(jw('closed', lang))}</b>`, ''] : []),
    ...head(job, lang),
    ...(job.skills?.length ? [`<b>${tgEsc(jw('skills', lang))}:</b> ${tgEsc(job.skills.join(', '))}`] : []),
    ...(desc ? ['', `<b>${tgEsc(jw('description', lang))}:</b>`, tgEsc(desc), ...(more ? [`<i>${tgEsc(jw('viewBelow', lang))}</i>`] : [])] : []),
    '', ...foot(job, { lang, count, bot }),
  ].join('\n');
}
// With a start parameter for the Mini App (startapp) the button opens the job page; without one it opens the bot on this job.
export const channelButton = (bot, id, startapp = null) => ({ inline_keyboard: [[{ text: `${JW.viewDetails[1]}/${JW.viewDetails[0]}`,
  url: startapp ? `https://t.me/${bot}?startapp=${startapp}` : `https://t.me/${bot}?start=job_${id}` }]] });

// The whole job, sent by the bot in a private chat when someone taps "View details".
export function jobDetails(job, { lang = 'am', count = 1, bot = '', closed = false } = {}) {
  return [
    ...(closed ? [`🔴 <b>${tgEsc(jw('closed', lang))}</b>`, ''] : []),
    ...head(job, lang),
    ...(job.skills?.length ? ['', `<b>${tgEsc(jw('skills', lang))}</b>`, job.skills.map(s => `▫️ ${tgEsc(s)}`).join('\n')] : []),
    ...(job.body ? ['', `<b>${tgEsc(jw('description', lang))}</b>`, tgEsc(job.body)] : []),
    '', ...foot(job, { lang, count, bot }),
  ].join('\n').slice(0, 4000);
}

// Checks an application. Returns { app } or { error }.
export function cleanApplication(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const cover = text(r.cover, MAX.cover);
  if (cover.length < 20) return { error: 'cover' };
  const links = [...new Set((Array.isArray(r.links) ? r.links : []).map(l => line(l, MAX.link)).filter(l => /^https?:\/\/[^\s<>"']+\.[^\s<>"']+$/i.test(l)))].slice(0, MAX.links);
  const app = { cover, links };
  const telegram = cleanUsername(r.telegram); if (telegram) app.telegram = telegram;
  return { app };
}
// What the employer receives. `who` is the applicant as Telegram names them: { name, username }.
// `extra` says what follows the letter: { cv: true, files: <how many certificate files> }.
export function applicationText(job, app, who = {}, lang = 'am', extra = {}) {
  const user = app.telegram || who.username;
  return [
    `📩 <b>${tgEsc(jw('newApplication', lang))}</b>`, `<b>${tgEsc(jw('jobTitle', lang))}:</b> ${tgEsc(job.title)}`, '',
    `<b>${tgEsc(jw('applicant', lang))}:</b> ${tgEsc(who.name || '—')}${user ? ' (@' + tgEsc(user) + ')' : ''}`, '',
    `<b>${tgEsc(jw('coverLetter', lang))}</b>`, tgEsc(app.cover),
    ...(app.links.length ? ['', `<b>${tgEsc(jw('links', lang))}</b>`, ...app.links.map(tgEsc)] : []),
    ...(extra.cv ? ['', `<i>${tgEsc(jw('cvBelow', lang))}${extra.files ? ` · ${tgEsc(jw('filesBelow', lang))}: ${extra.files}` : ''}</i>`] : []),
  ].join('\n');
}

// What the Mini App form hands to the bot (Telegram.WebApp.sendData takes at most 4096 bytes).
export const payload = o => JSON.stringify(o);
export const bytes = s => new TextEncoder().encode(s).length;
