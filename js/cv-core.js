// A person's CV on Nekir: what it holds, the checks on it, how complete it is, and the three ways it is
// shown: a Telegram message for the employer (cvText), plain text for a web application (cvPlain) and a
// printable page (cvHtml) that the employer gets as a file and the person saves as a PDF.
// Pure data and strings, so the web app (cv.js), the bot (tools/bot-jobs.mjs) and the tests share it.
//
// The CV is kept on the person's own phone (localStorage, certificates in IndexedDB) until the database is
// set up. Sending an application passes it to the employer; the bot never stores it.
import { EDUCATION, JOB_TYPES, jw, tgEsc } from './job-core.js?v=b731c2e4cc';

export const LANG_LEVELS = ['basic', 'good', 'fluent', 'native'];
export const MAX_CV = { name: 80, headline: 100, summary: 700, exp: 10, what: 600, edu: 6, skills: 15, skill: 40, langs: 6, certs: 8, refs: 3,
  files: 4, fileBytes: 2 * 1024 * 1024, filesBytes: 6 * 1024 * 1024, photoChars: 90000 };
export const FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

// [Amharic, English]
export const CW = {
  cv:          ['ሲቪ (የሥራ ታሪክ)', 'CV'],
  myCv:        ['የእኔ ሲቪ', 'My CV'],
  name:        ['ሙሉ ስም', 'Full name'],
  headline:    ['ሙያ / የሚፈልጉት ሥራ', 'Profession / the work you want'],
  phone:       ['ስልክ', 'Phone'],
  email:       ['ኢሜይል', 'Email'],
  telegram:    ['ቴሌግራም', 'Telegram'],
  city:        ['ከተማ / ሰፈር', 'City / area'],
  summary:     ['ስለ እኔ', 'About me'],
  experience:  ['የሥራ ልምድ', 'Work experience'],
  education:   ['ትምህርት', 'Education'],
  skills:      ['ክህሎቶች', 'Skills'],
  languages:   ['ቋንቋዎች', 'Languages'],
  certs:       ['ሰርተፊኬቶች እና ስልጠናዎች', 'Certificates and training'],
  refs:        ['ዋቢዎች', 'References'],
  wants:       ['የምፈልገው የሥራ ዓይነት', 'Work I am looking for'],
  present:     ['እስካሁን', 'Present'],
  attached:    ['ተያይዟል', 'attached'],
  fromNekir:   ['በNekir የተዘጋጀ ሲቪ', 'CV made on Nekir'],
  refsAsk:     ['ሲጠየቅ ይሰጣል', 'Available on request'],
  lv_basic: ['መሠረታዊ', 'Basic'], lv_good: ['ጥሩ', 'Good'], lv_fluent: ['አቀላጥፎ', 'Fluent'], lv_native: ['የአፍ መፍቻ', 'Native'],
};
export const cw = (k, lang) => (CW[k] ? CW[k][lang === 'en' ? 1 : 0] : jw(k, lang));

const text = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const line = (v, max) => text(v, max).replace(/\s+/g, ' ');
const month = v => (/^\d{4}-(0[1-9]|1[0-2])$/.test(String(v ?? '')) ? String(v) : '');
const year = v => { const n = Math.floor(Number(v)); return n >= 1950 && n <= 2100 ? n : null; };
const list = (v, max) => (Array.isArray(v) ? v : []).filter(x => x && typeof x === 'object').slice(0, max);
const username = v => { const u = String(v ?? '').trim().replace(/^(?:https?:\/\/)?t\.me\//i, '').replace(/^@/, ''); return /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(u) ? u : ''; };
const phone = v => { const p = String(v ?? '').replace(/[^\d+]/g, '').slice(0, 16); return /^\+?\d{9,15}$/.test(p) ? p : ''; };
const email = v => { const e = line(v, 120); return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(e) ? e : ''; };
const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const FILE_ID = /^[a-z0-9]{6,24}$/;

// Checks a CV: keeps only known fields, trimmed and capped. Never fails: what is wrong is left out.
export function cleanCV(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const cv = { v: 1, name: line(r.name, MAX_CV.name), headline: line(r.headline, MAX_CV.headline), phone: phone(r.phone), email: email(r.email),
    telegram: username(r.telegram), city: line(r.city, 60), summary: text(r.summary, MAX_CV.summary) };
  if (typeof r.photo === 'string' && r.photo.length <= MAX_CV.photoChars && PHOTO.test(r.photo)) cv.photo = r.photo;
  cv.experience = list(r.experience, MAX_CV.exp).map(x => {
    const e = { role: line(x.role, 80), org: line(x.org, 80), city: line(x.city, 60), from: month(x.from), to: x.now ? '' : month(x.to), now: !!x.now, what: text(x.what, MAX_CV.what) };
    if (e.from && e.to && e.to < e.from) [e.from, e.to] = [e.to, e.from];
    return e;
  }).filter(e => e.role || e.org);
  cv.education = list(r.education, MAX_CV.edu).map(x => ({ level: EDUCATION.includes(x.level) ? x.level : '', school: line(x.school, 100), field: line(x.field, 80), year: year(x.year) }))
    .filter(e => e.school || e.field || e.level);
  cv.skills = [...new Set((Array.isArray(r.skills) ? r.skills : String(r.skills ?? '').split(/[,،፣;\n]/)).map(s => line(s, MAX_CV.skill)).filter(Boolean))].slice(0, MAX_CV.skills);
  cv.languages = list(r.languages, MAX_CV.langs).map(x => ({ name: line(x.name, 30), level: LANG_LEVELS.includes(x.level) ? x.level : 'good' })).filter(l => l.name);
  cv.certs = list(r.certs, MAX_CV.certs).map(x => {
    const c = { name: line(x.name, 100), by: line(x.by, 80), year: year(x.year) };
    if (x.file && typeof x.file === 'object' && FILE_ID.test(String(x.file.id)) && FILE_TYPES.includes(x.file.type) && Number(x.file.size) > 0 && Number(x.file.size) <= MAX_CV.fileBytes)
      c.file = { id: String(x.file.id), name: line(x.file.name, 80) || 'certificate', type: x.file.type, size: Math.floor(Number(x.file.size)) };
    return c;
  }).filter(c => c.name);
  cv.refs = list(r.refs, MAX_CV.refs).map(x => ({ name: line(x.name, 80), phone: phone(x.phone), relation: line(x.relation, 80) })).filter(x => x.name && x.phone);
  cv.wants = (Array.isArray(r.wants) ? r.wants : []).filter(v => JOB_TYPES.includes(v)).filter((v, i, a) => a.indexOf(v) === i);
  return cv;
}

// What an employer needs at least: a name, a way to reach the person, and something about their work.
export const cvReady = cv => !!(cv?.name && (cv.phone || cv.telegram || cv.email) && (cv.experience?.length || cv.education?.length || cv.skills?.length));
export const isEmptyCV = cv => !cv || !(cv.name || cv.headline || cv.summary || cv.experience?.length || cv.education?.length || cv.skills?.length);

// How complete the CV is, out of 100, and the next things to add (in the order that helps most).
const PARTS = [
  ['name', 10, cv => cv.name], ['contact', 10, cv => cv.phone || cv.telegram || cv.email], ['headline', 10, cv => cv.headline],
  ['summary', 10, cv => cv.summary.length >= 60], ['experience', 20, cv => cv.experience.length], ['education', 15, cv => cv.education.length],
  ['skills', 10, cv => cv.skills.length >= 3], ['languages', 5, cv => cv.languages.length], ['certs', 5, cv => cv.certs.length], ['photo', 5, cv => cv.photo],
];
export function cvScore(raw) {
  const cv = cleanCV(raw);
  let pct = 0; const missing = [];
  for (const [k, n, ok] of PARTS) { if (ok(cv)) pct += n; else missing.push(k); }
  return { pct, missing };
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ym = (v, lang) => { if (!v) return ''; const [y, m] = v.split('-').map(Number); return lang === 'en' ? `${MONTHS_EN[m - 1]} ${y}` : `${m}/${y}`; };
export const spanText = (e, lang) => [ym(e.from, lang), e.now ? cw('present', lang) : ym(e.to, lang)].filter(Boolean).join(' – ');
const eduText = (e, lang) => [e.level ? jw('ed_' + e.level, lang) : '', e.field].filter(Boolean).join(', ');
const langText = (l, lang) => `${l.name} (${cw('lv_' + l.level, lang)})`;
const contactBits = cv => [cv.phone, cv.telegram ? '@' + cv.telegram : '', cv.email, cv.city].filter(Boolean);

// The CV as a Telegram message (HTML), under 4000 characters: the employer reads it without opening anything.
export function cvText(raw, lang = 'am') {
  const cv = cleanCV(raw), L = k => tgEsc(cw(k, lang));
  const out = [`📄 <b>${L('cv')}</b>`, `<b>${tgEsc(cv.name || '—')}</b>${cv.headline ? `\n<i>${tgEsc(cv.headline)}</i>` : ''}`, ...(contactBits(cv).length ? [tgEsc(contactBits(cv).join(' · '))] : [])];
  if (cv.summary) out.push('', `<b>${L('summary')}</b>`, tgEsc(cv.summary));
  if (cv.experience.length) out.push('', `<b>${L('experience')}</b>`, ...cv.experience.map(e =>
    `▫️ <b>${tgEsc(e.role || e.org)}</b>${e.role && e.org ? ` — ${tgEsc(e.org)}` : ''}${spanText(e, lang) ? ` (${tgEsc(spanText(e, lang))})` : ''}${e.what ? `\n   ${tgEsc(e.what.slice(0, 220))}${e.what.length > 220 ? '…' : ''}` : ''}`));
  if (cv.education.length) out.push('', `<b>${L('education')}</b>`, ...cv.education.map(e => `▫️ ${tgEsc([eduText(e, lang), e.school, e.year].filter(Boolean).join(' · '))}`));
  if (cv.skills.length) out.push('', `<b>${L('skills')}</b>`, tgEsc(cv.skills.join(', ')));
  if (cv.languages.length) out.push('', `<b>${L('languages')}</b>`, tgEsc(cv.languages.map(l => langText(l, lang)).join(', ')));
  if (cv.certs.length) out.push('', `<b>${L('certs')}</b>`, ...cv.certs.map(c => `▫️ ${tgEsc([c.name, c.by, c.year].filter(Boolean).join(' · '))}${c.file ? ` 📎` : ''}`));
  if (cv.refs.length) out.push('', `<b>${L('refs')}</b>`, ...cv.refs.map(x => `▫️ ${tgEsc([x.name, x.relation, x.phone].filter(Boolean).join(' · '))}`));
  let s = out.join('\n');
  if (s.length > 3990) s = s.slice(0, 3980).replace(/<[^>]*$/, '').replace(/&[a-z]*$/, '') + '…';
  // a cut can leave a tag open: close what is open so Telegram accepts the message
  for (const t of ['b', 'i']) { const open = (s.match(new RegExp(`<${t}>`, 'g')) ?? []).length - (s.match(new RegExp(`</${t}>`, 'g')) ?? []).length; if (open > 0) s += `</${t}>`; }
  return s;
}

// The CV as plain text, for an application on the web (it becomes part of the message).
export function cvPlain(raw, lang = 'am') {
  const cv = cleanCV(raw), L = k => cw(k, lang);
  const out = [`— ${L('cv')} —`, cv.name + (cv.headline ? ` · ${cv.headline}` : ''), contactBits(cv).join(' · ')];
  if (cv.summary) out.push('', cv.summary);
  if (cv.experience.length) out.push('', L('experience') + ':', ...cv.experience.map(e => `• ${[e.role, e.org].filter(Boolean).join(' — ')}${spanText(e, lang) ? ` (${spanText(e, lang)})` : ''}`));
  if (cv.education.length) out.push('', L('education') + ':', ...cv.education.map(e => `• ${[eduText(e, lang), e.school, e.year].filter(Boolean).join(' · ')}`));
  if (cv.skills.length) out.push('', `${L('skills')}: ${cv.skills.join(', ')}`);
  if (cv.languages.length) out.push(`${L('languages')}: ${cv.languages.map(l => langText(l, lang)).join(', ')}`);
  if (cv.certs.length) out.push('', L('certs') + ':', ...cv.certs.map(c => `• ${[c.name, c.by, c.year].filter(Boolean).join(' · ')}`));
  return out.filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n').trim();
}

// The CV as a page of its own (one A4 sheet where it fits), for printing, "Save as PDF" and the file the employer gets.
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function cvHtml(raw, lang = 'am') {
  const cv = cleanCV(raw), L = k => h(cw(k, lang));
  const sec = (k, body) => (body ? `<section><h2>${L(k)}</h2>${body}</section>` : '');
  const exp = cv.experience.map(e => `<div class="item"><div class="row"><b>${h(e.role || e.org)}</b><span>${h(spanText(e, lang))}</span></div>
    ${e.role && e.org ? `<div class="sub">${h([e.org, e.city].filter(Boolean).join(' · '))}</div>` : ''}${e.what ? `<p>${h(e.what)}</p>` : ''}</div>`).join('');
  const edu = cv.education.map(e => `<div class="item"><div class="row"><b>${h(eduText(e, lang) || e.school)}</b><span>${h(e.year ?? '')}</span></div>${e.school && eduText(e, lang) ? `<div class="sub">${h(e.school)}</div>` : ''}</div>`).join('');
  const certs = cv.certs.map(c => `<li>${h([c.name, c.by, c.year].filter(Boolean).join(' · '))}${c.file ? ` <i>(${L('attached')})</i>` : ''}</li>`).join('');
  const refs = cv.refs.map(x => `<li>${h([x.name, x.relation, x.phone].filter(Boolean).join(' · '))}</li>`).join('');
  return `<!DOCTYPE html><html lang="${lang === 'en' ? 'en' : 'am'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(cv.name || cw('cv', lang))} — ${L('cv')}</title><style>
@page{size:A4;margin:14mm}*{box-sizing:border-box}body{margin:0;font:14px/1.5 "Noto Sans Ethiopic","Nyala","Segoe UI",system-ui,sans-serif;color:#1d2a24;background:#fff}
main{max-width:780px;margin:0 auto;padding:28px 24px}header{display:flex;gap:18px;align-items:center;border-bottom:3px solid #1f4d3a;padding-bottom:14px}
header img{width:92px;height:92px;border-radius:50%;object-fit:cover}h1{margin:0;font-size:26px;color:#1f4d3a;line-height:1.2}.head{margin:2px 0 6px;font-size:16px;color:#7a5b16}
.contact{color:#4a5a52;font-size:13px}h2{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:#1f4d3a;border-bottom:1px solid #d8d2c2;padding-bottom:3px;margin:20px 0 8px}
.item{margin:0 0 10px;break-inside:avoid}.row{display:flex;justify-content:space-between;gap:12px}.row span{color:#4a5a52;white-space:nowrap;font-size:13px}.sub{color:#4a5a52;font-size:13px}
p{margin:4px 0 0}ul{margin:0;padding-left:18px}.tags{display:flex;flex-wrap:wrap;gap:6px}.tags span{border:1px solid #d8d2c2;border-radius:6px;padding:1px 8px;font-size:13px}
footer{margin-top:24px;color:#8a948f;font-size:11px;text-align:right}@media print{main{padding:0}}
</style></head><body><main>
<header>${cv.photo ? `<img src="${cv.photo}" alt="">` : ''}<div><h1>${h(cv.name || '—')}</h1>${cv.headline ? `<p class="head">${h(cv.headline)}</p>` : ''}<p class="contact">${contactBits(cv).map(h).join(' · ')}</p></div></header>
${sec('summary', cv.summary ? `<p>${h(cv.summary)}</p>` : '')}
${sec('experience', exp)}${sec('education', edu)}
${sec('skills', cv.skills.length ? `<div class="tags">${cv.skills.map(s => `<span>${h(s)}</span>`).join('')}</div>` : '')}
${sec('languages', cv.languages.length ? `<p>${h(cv.languages.map(l => langText(l, lang)).join(' · '))}</p>` : '')}
${sec('certs', certs ? `<ul>${certs}</ul>` : '')}
${sec('wants', cv.wants.length ? `<p>${h(cv.wants.map(v => jw('jt_' + v, lang)).join(' · '))}</p>` : '')}
${sec('refs', refs ? `<ul>${refs}</ul>` : '')}
<footer>${L('fromNekir')}</footer></main></body></html>`;
}

// A certificate file someone chose: { ok } or { error: 'type' | 'size' }
export function fileOk(f) {
  if (!FILE_TYPES.includes(f?.type)) return { error: 'type' };
  if (!(f.size > 0) || f.size > MAX_CV.fileBytes) return { error: 'size' };
  return { ok: true };
}
// The certificate files that go with an application: at most four, six megabytes together, each checked.
// `files` is [{ name, type, data (base64) }]. Returns the ones that may go.
export function cleanFiles(files) {
  let total = 0; const out = [];
  for (const f of (Array.isArray(files) ? files : []).slice(0, MAX_CV.files)) {
    if (!f || typeof f.data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(f.data)) continue;
    const size = Math.floor(f.data.length * 3 / 4) - (f.data.endsWith('==') ? 2 : f.data.endsWith('=') ? 1 : 0);
    if (fileOk({ type: f.type, size }).error || total + size > MAX_CV.filesBytes) continue;
    total += size;
    out.push({ name: line(f.name, 80).replace(/[\\/:*?"<>|]/g, '_') || 'certificate', type: f.type, data: f.data, size });
  }
  return out;
}

// How well a job fits this CV, 0–100: shared skills first, then words of the title and the job types wanted.
const words = s => String(s ?? '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2);
export function fitScore(raw, job) {
  const cv = cleanCV(raw);
  if (isEmptyCV(cv) || !job) return 0;
  const mine = new Set([...cv.skills.flatMap(words), ...words(cv.headline), ...cv.experience.flatMap(e => words(e.role))]);
  const theirs = [...new Set([...(job.skills ?? []).flatMap(words), ...words(job.title)])];
  const hit = theirs.filter(w => mine.has(w)).length;
  let n = theirs.length ? Math.round(hit / theirs.length * 80) : 0;
  if (cv.wants.includes(job.job_type)) n += 20;
  return Math.min(100, n);
}
