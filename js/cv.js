// The CV builder (#/cv) and its printable page (#/cv/view). A person fills it in once; it then goes with
// every job they apply for, on the web and from the Telegram jobs channel (jobs.js), with the certificates
// they added. The data, checks and texts are in cv-core.js.
//
// Until the database is set up the CV is kept on this phone: the answers in localStorage (nekir_cv), the
// certificate files in IndexedDB (nekir-cv / files). Nothing is sent anywhere until the person applies.
import { esc, getLang } from './i18n.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { EDUCATION, JOB_TYPES, jw } from './job-core.js?v=b731c2e4cc';
import { CW, LANG_LEVELS, MAX_CV, cleanCV, cvScore, cvHtml, cvReady, isEmptyCV, fileOk } from './cv-core.js?v=b731c2e4cc';
import { shrink } from './photos.js?v=b731c2e4cc';

const W = {
  title:      ['የእኔ ሲቪ', 'My CV'],
  lead:       ['አንድ ጊዜ ይሙሉት፤ ከዚያ ለሚያመለክቱበት ሥራ ሁሉ ከማመልከቻዎ ጋር ይላካል። በዚህ ስልክ ላይ ብቻ ይቀመጣል።', 'Fill it in once. It then goes with every job you apply for. It is kept on this phone only.'],
  done:       ['ሲቪዎ ተሞልቷል', 'Your CV is complete'],
  pct:        ['ተሞልቷል', 'complete'],
  next:       ['ቀጥሎ ይጨምሩ፦', 'Add next:'],
  ready:      ['ሲቪዎ ለማመልከት ዝግጁ ነው።', 'Your CV is ready to send with applications.'],
  notReady:   ['ለማመልከት ቢያንስ ስም፣ ስልክ ወይም ቴሌግራም፣ እና ልምድ ወይም ትምህርት ወይም ክህሎት ያስፈልጋል።', 'To send it you need at least your name, a phone or Telegram, and some experience, education or skills.'],
  s_about:    ['ስለ እርስዎ', 'About you'],
  s_summary:  ['ስለ እርስዎ በአጭሩ', 'A few lines about you'],
  summaryPh:  ['ለምሳሌ፦ በሽያጭ 3 ዓመት የሠራሁ፣ ከደንበኞች ጋር በትዕግሥት የምሠራ፣ ሰዓት አክባሪ ነኝ። አሁን በአዲስ አበባ የሙሉ ጊዜ ሥራ እፈልጋለሁ።', 'e.g. Three years in sales, patient with customers, always on time. Looking for full-time work in Addis Ababa.'],
  summaryTip: ['2–4 አረፍተ ነገር ይበቃል፦ ምን እንደሚሠሩ፣ ጠንካራ ጎንዎን እና የሚፈልጉትን ሥራ።', 'Two to four sentences: what you do, what you are good at, and the work you want.'],
  headlinePh: ['ለምሳሌ፦ የሽያጭ ባለሙያ፣ ሹፌር፣ ሒሳብ ሠራተኛ', 'e.g. Sales person, driver, accountant'],
  photo:      ['ፎቶ (አማራጭ)', 'Photo (optional)'],
  photoTip:   ['ፊትዎ በግልጽ የሚታይበት ፎቶ። ብዙ ቀጣሪዎች ይመርጣሉ።', 'A clear photo of your face. Many employers like one.'],
  photoAdd:   ['ፎቶ ምረጥ', 'Choose a photo'],
  photoDel:   ['ፎቶውን አስወግድ', 'Remove the photo'],
  required:   ['ያስፈልጋል', 'needed'],
  role:       ['የሥራ መደብ', 'Job title'],
  org:        ['ድርጅት ወይም ቀጣሪ', 'Company or employer'],
  from:       ['ከ', 'From'],
  to:         ['እስከ', 'To'],
  now:        ['አሁንም እዚያ እሠራለሁ', 'I still work here'],
  what:       ['ምን ሠሩ? ምን አሳኩ?', 'What did you do? What did you achieve?'],
  whatPh:     ['ለምሳሌ፦ በቀን 40 ደንበኛ አስተናግድ ነበር፤ የወሩን ሽያጭ በ20% ጨምሬያለሁ።', 'e.g. Served 40 customers a day; raised monthly sales by 20%.'],
  noExp:      ['ገና የሥራ ልምድ የለዎትም? በጎ ፈቃድ፣ የሰንበት ትምህርት ቤት አገልግሎት፣ የቤተሰብ ንግድ ወይም ልምምድ መጻፍ ይችላሉ።', 'No work experience yet? Volunteering, Sunday school service, a family business or an internship all count.'],
  addExp:     ['የሥራ ልምድ ጨምር', 'Add work experience'],
  level:      ['ደረጃ', 'Level'],
  school:     ['ትምህርት ቤት / ኮሌጅ / ዩኒቨርሲቲ', 'School, college or university'],
  field:      ['የትምህርት ዘርፍ', 'Field of study'],
  year:       ['የተመረቁበት ዓመት (እ.ኤ.አ.)', 'Year finished'],
  addEdu:     ['ትምህርት ጨምር', 'Add education'],
  skillsPh:   ['ለምሳሌ፦ ሽያጭ፣ Excel፣ መንጃ ፈቃድ፣ የደንበኛ አያያዝ', 'e.g. Sales, Excel, driving licence, customer care'],
  skillsTip:  ['በነጠላ ሰረዝ ይለዩ። ቀጣሪዎች በሥራ ማስታወቂያቸው የሚጠይቁትን ክህሎት ቢጽፉ፣ የሚስማሙ ሥራዎችን እናሳይዎታለን።', 'Separate them with commas. Use the words employers use in their posts, and we will show you the jobs that fit.'],
  langName:   ['ቋንቋ', 'Language'],
  addLang:    ['ቋንቋ ጨምር', 'Add a language'],
  certName:   ['የሰርተፊኬቱ ስም', 'Certificate name'],
  certBy:     ['የሰጠው ተቋም', 'Given by'],
  certYear:   ['ዓመት', 'Year'],
  certFile:   ['ፋይል (ፎቶ ወይም PDF፣ እስከ 2 ሜባ)', 'File (photo or PDF, up to 2 MB)'],
  certFileOn: ['ተያይዟል', 'Attached'],
  certFileDel: ['ፋይሉን አስወግድ', 'Remove the file'],
  certTip:    ['የሰርተፊኬትዎን ፎቶ ወይም PDF ያያይዙ፤ ሲያመለክቱ ለቀጣሪው አብሮ ይላካል (እስከ 4 ፋይል)።', 'Attach a photo or PDF of each certificate. They go to the employer with your application (up to 4 files).'],
  addCert:    ['ሰርተፊኬት ጨምር', 'Add a certificate'],
  wantsTip:   ['የሚስማሙ ሥራዎችን ለማሳየት ይረዳናል።', 'This helps us show you jobs that fit.'],
  refName:    ['ስም', 'Name'],
  refRel:     ['ግንኙነት (ለምሳሌ፦ የቀድሞ አለቃ)', 'How they know you (e.g. former manager)'],
  refPhone:   ['ስልክ', 'Phone'],
  refTip:     ['ስልካቸውን ከመጻፍዎ በፊት ፈቃዳቸውን ይጠይቁ።', 'Ask them before you give their phone number.'],
  addRef:     ['ዋቢ ጨምር', 'Add a reference'],
  remove:     ['አስወግድ', 'Remove'],
  save:       ['አስቀምጥና ተመልከት', 'Save and preview'],
  savedHere:  ['በዚህ ስልክ ላይ ተቀምጧል', 'Saved on this phone'],
  saved:      ['ተቀምጧል ✓', 'Saved ✓'],
  clear:      ['ሲቪውን ሙሉ በሙሉ አጥፋ', 'Delete this CV'],
  sureClear:  ['ሲቪውን እና የተያያዙትን ፋይሎች ከዚህ ስልክ ይጥፉ?', 'Delete the CV and its attached files from this phone?'],
  cleared:    ['ሲቪው ጠፍቷል', 'The CV was deleted'],
  badType:    ['ፎቶ (JPG፣ PNG፣ WebP) ወይም PDF ብቻ ይቻላል።', 'Only a photo (JPG, PNG, WebP) or a PDF.'],
  badSize:    ['ፋይሉ ከ2 ሜባ በላይ ነው። ትንሽ ያድርጉት።', 'The file is larger than 2 MB. Please make it smaller.'],
  noStore:    ['ይህ ስልክ ፋይል ማስቀመጥ አልቻለም።', 'This phone could not keep the file.'],
  // the preview
  view:       ['ሲቪዎ', 'Your CV'],
  edit:       ['አስተካክል', 'Edit'],
  print:      ['አትም / PDF አድርግ', 'Print / save as PDF'],
  printTip:   ['PDF ለማድረግ፦ «አትም» ይጫኑና «Save as PDF» ይምረጡ።', 'For a PDF: tap Print and choose “Save as PDF”.'],
  download:   ['ፋይሉን አውርድ', 'Download the file'],
  findJobs:   ['የሚስማሙ ሥራዎችን ፈልግ', 'Find jobs that fit'],
  empty:      ['ገና ሲቪ አልሠሩም።', 'You have not made a CV yet.'],
  start:      ['ሲቪ ሥራ', 'Make my CV'],
  back:       ['ተመለስ', 'Back'],
  // what to add next
  m_name: ['ሙሉ ስም', 'your full name'], m_contact: ['ስልክ ወይም ቴሌግራም', 'a phone or Telegram'], m_headline: ['ሙያዎ', 'your profession'],
  m_summary: ['ስለ እርስዎ ጥቂት መስመር', 'a few lines about you'], m_experience: ['የሥራ ልምድ', 'work experience'], m_education: ['ትምህርት', 'education'],
  m_skills: ['ቢያንስ 3 ክህሎት', 'at least 3 skills'], m_languages: ['ቋንቋዎች', 'languages'], m_certs: ['ሰርተፊኬት', 'a certificate'], m_photo: ['ፎቶ', 'a photo'],
};
const en = () => getLang() === 'en';
const C = k => esc((W[k] ?? CW[k] ?? [k, k])[en() ? 1 : 0]);
const say = k => (W[k] ?? CW[k] ?? [k, k])[en() ? 1 : 0];
const lang = () => (en() ? 'en' : 'am');

// ---------- keeping it on this phone ----------
const KEY = 'nekir_cv';
export function getCV() { try { const s = globalThis.localStorage?.getItem(KEY); const o = s ? JSON.parse(s) : null; return o && typeof o === 'object' ? o : null; } catch { return null; } }
export function keepCV(raw) { try { globalThis.localStorage?.setItem(KEY, JSON.stringify(raw)); return true; } catch { return false; } }
export function dropCV() { try { globalThis.localStorage?.removeItem(KEY); } catch { /* nothing kept */ } }
// the CV as it would be sent, or null when there is none worth sending
export const readyCV = () => { const cv = cleanCV(getCV()); return cvReady(cv) ? cv : null; };

function idb() {
  return new Promise((ok, fail) => {
    if (!globalThis.indexedDB) return fail(new Error('no indexedDB'));
    const r = indexedDB.open('nekir-cv', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error);
  });
}
async function files(mode, fn) {
  const db = await idb();
  return new Promise((ok, fail) => { const tx = db.transaction('files', mode), q = fn(tx.objectStore('files')); tx.oncomplete = () => ok(q?.result); tx.onerror = () => fail(tx.error); });
}
export const putFile = (id, blob) => files('readwrite', s => s.put(blob, id));
export const getFile = id => files('readonly', s => s.get(id));
const delFile = id => files('readwrite', s => s.delete(id)).catch(() => {});
const clearFiles = () => files('readwrite', s => s.clear()).catch(() => {});
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6);
const b64 = async blob => { const a = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
// the certificate files of a CV, read back for an application: [{ name, type, data }]
export async function cvFiles(cv) {
  const out = [];
  for (const c of (cv?.certs ?? []).filter(x => x.file).slice(0, MAX_CV.files)) {
    try { const blob = await getFile(c.file.id); if (blob) out.push({ name: c.file.name || c.name, type: c.file.type, data: await b64(blob) }); } catch { /* a file that is gone is left out */ }
  }
  return out;
}

// ---------- the form ----------
const f = (k, html) => `<label>${C(k)}${html}</label>`;
const input = (k, v, attrs = '') => `<input data-k="${k}" value="${esc(v ?? '')}" ${attrs}>`;
const del = (list, i) => `<button class="btn ghost inline cv-del" type="button" data-action="cv-del" data-id="${list}:${i}">${C('remove')}</button>`;
const item = (list, i, body) => `<div class="card flat stack cv-item" data-i="${i}">${body}<div class="cv-item-foot">${del(list, i)}</div></div>`;
const addBtn = (list, k) => `<button class="btn ghost cv-add" type="button" data-action="cv-add" data-id="${list}">+ ${C(k)}</button>`;
const section = (id, n, title, body, tip = '') => `<section class="card stack cv-sec" id="cv-${id}" aria-labelledby="cv-h-${id}">
  <h2 id="cv-h-${id}"><span class="cv-n" aria-hidden="true">${n}</span>${title}</h2>${tip ? `<p class="small muted">${tip}</p>` : ''}${body}</section>`;

const expItem = (x, i) => item('experience', i, `<div class="spec-grid">
    ${f('role', input('role', x.role, 'type="text" maxlength="80" autocomplete="organization-title"'))}
    ${f('org', input('org', x.org, 'type="text" maxlength="80" autocomplete="organization"'))}
    ${f('from', input('from', x.from, 'type="month" min="1960-01"'))}
    ${f('to', input('to', x.to, `type="month" min="1960-01" ${x.now ? 'disabled' : ''}`))}
  </div>
  <label class="cv-check"><input type="checkbox" data-k="now" ${x.now ? 'checked' : ''}><span>${C('now')}</span></label>
  ${f('city', input('city', x.city, 'type="text" maxlength="60"'))}
  <label>${C('what')}<textarea data-k="what" rows="3" maxlength="${MAX_CV.what}" placeholder="${C('whatPh')}">${esc(x.what ?? '')}</textarea></label>`);
const eduItem = (x, i) => item('education', i, `<div class="spec-grid">
    <label>${C('level')}<select data-k="level"><option value="">—</option>${EDUCATION.filter(e => e !== 'none').map(e => `<option value="${e}" ${x.level === e ? 'selected' : ''}>${esc(jw('ed_' + e, lang()))}</option>`).join('')}</select></label>
    ${f('year', input('year', x.year, 'type="number" min="1950" max="2100" inputmode="numeric"'))}
  </div>
  ${f('school', input('school', x.school, 'type="text" maxlength="100"'))}
  ${f('field', input('field', x.field, 'type="text" maxlength="80"'))}`);
const langItem = (x, i) => item('languages', i, `<div class="spec-grid">
    ${f('langName', input('name', x.name, 'type="text" maxlength="30"'))}
    <label>${C('level')}<select data-k="level">${LANG_LEVELS.map(l => `<option value="${l}" ${(x.level || 'good') === l ? 'selected' : ''}>${C('lv_' + l)}</option>`).join('')}</select></label>
  </div>`);
const certItem = (x, i) => item('certs', i, `${f('certName', input('name', x.name, 'type="text" maxlength="100"'))}
  <div class="spec-grid">${f('certBy', input('by', x.by, 'type="text" maxlength="80"'))}${f('certYear', input('year', x.year, 'type="number" min="1950" max="2100" inputmode="numeric"'))}</div>
  <input type="hidden" data-k="file" value="${esc(x.file ? JSON.stringify(x.file) : '')}">
  ${x.file ? `<p class="cv-file">${icon('check')}<span><b>${C('certFileOn')}</b> · ${esc(x.file.name)} · ${esc(Math.max(1, Math.round(x.file.size / 1024)))} KB</span>
      <button class="btn ghost inline" type="button" data-action="cv-file-del" data-id="${i}">${C('certFileDel')}</button></p>`
    : `<label>${C('certFile')}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" data-cv-file="${i}"></label>`}`);
const refItem = (x, i) => item('refs', i, `<div class="spec-grid">${f('refName', input('name', x.name, 'type="text" maxlength="80"'))}${f('refPhone', input('phone', x.phone, 'type="tel" maxlength="16" inputmode="tel"'))}</div>
  ${f('refRel', input('relation', x.relation, 'type="text" maxlength="80"'))}`);

function meter(raw) {
  const { pct, missing } = cvScore(raw), cv = cleanCV(raw);
  return `<div class="card stack cv-meter" data-cv-meter>
    <div class="row between"><b>${pct === 100 ? C('done') : `${pct}% ${C('pct')}`}</b><span class="small ${cvReady(cv) ? 'ok-text' : 'muted'}">${C(cvReady(cv) ? 'ready' : 'notReady')}</span></div>
    <div class="cv-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${C('pct')}"><i style="width:${pct}%"></i></div>
    ${missing.length ? `<p class="small cv-next"><span class="muted">${C('next')}</span> ${missing.slice(0, 4).map(k => `<button class="chip" type="button" data-action="cv-jump" data-id="${k}">${C('m_' + k)}</button>`).join('')}</p>` : ''}
  </div>`;
}

export async function cvScreen(api, q = {}) {
  let raw = getCV();
  if (!raw) {                                                    // a first CV starts with the name Nekir already knows
    const m = await api?.me?.().catch(() => null);
    raw = { name: m?.name ?? '', experience: [{}], education: [{}] };
  }
  const list = k => (Array.isArray(raw[k]) ? raw[k] : []);
  const back = typeof q.back === 'string' && q.back.startsWith('#/') ? q.back : '#/career';
  const skills = Array.isArray(raw.skills) ? raw.skills.join(', ') : raw.skills ?? '';
  return `<div class="stack-lg cv-page">
    <div class="stack"><a class="back small muted" href="${esc(back)}">← ${C('back')}</a><h1>${C('title')}</h1><p class="muted">${C('lead')}</p></div>
    ${meter(raw)}
    <form class="stack-lg cv-form" data-form="cv" data-back="${esc(back)}" novalidate>
      ${section('about', 1, C('s_about'), `
        <div class="cv-photo">${raw.photo ? `<img src="${esc(raw.photo)}" alt="" width="88" height="88">` : `<span class="cv-photo-empty">${icon('user')}</span>`}
          <div class="stack" style="gap:6px"><span class="small muted">${C('photo')}</span>
            <label class="btn ghost inline cv-pick">${C('photoAdd')}<input type="file" accept="image/*" data-cv-photo class="sr-only"></label>
            ${raw.photo ? `<button class="btn ghost inline" type="button" data-action="cv-photo-del">${C('photoDel')}</button>` : ''}
            <span class="small muted">${C('photoTip')}</span></div>
          <input type="hidden" data-k="photo" value="${esc(raw.photo ?? '')}"></div>
        <label>${C('name')} <span class="small muted">(${C('required')})</span>${input('name', raw.name, 'type="text" maxlength="80" autocomplete="name" required')}</label>
        <label>${C('headline')}${input('headline', raw.headline, `type="text" maxlength="100" placeholder="${C('headlinePh')}"`)}</label>
        <div class="spec-grid">
          ${f('phone', input('phone', raw.phone, 'type="tel" maxlength="16" inputmode="tel" autocomplete="tel" placeholder="09…"'))}
          ${f('telegram', input('telegram', raw.telegram, 'type="text" maxlength="33" autocapitalize="off" spellcheck="false" placeholder="@username"'))}
          ${f('email', input('email', raw.email, 'type="email" maxlength="120" autocomplete="email" autocapitalize="off" spellcheck="false"'))}
          ${f('city', input('city', raw.city, 'type="text" maxlength="60" autocomplete="address-level2"'))}
        </div>`)}
      ${section('summary', 2, C('s_summary'), `<label class="sr-only-label"><span class="sr-only">${C('summary')}</span><textarea data-k="summary" rows="4" maxlength="${MAX_CV.summary}" placeholder="${C('summaryPh')}">${esc(raw.summary ?? '')}</textarea></label>`, C('summaryTip'))}
      ${section('experience', 3, C('experience'), `<div class="stack" data-list="experience">${list('experience').map(expItem).join('')}</div>${addBtn('experience', 'addExp')}`, C('noExp'))}
      ${section('education', 4, C('education'), `<div class="stack" data-list="education">${list('education').map(eduItem).join('')}</div>${addBtn('education', 'addEdu')}`)}
      ${section('skills', 5, C('skills'), `<label><span class="sr-only">${C('skills')}</span><input data-k="skills" type="text" maxlength="600" value="${esc(skills)}" placeholder="${C('skillsPh')}"></label>
        <h3 class="cv-sub">${C('languages')}</h3><div class="stack" data-list="languages">${list('languages').map(langItem).join('')}</div>${addBtn('languages', 'addLang')}`, C('skillsTip'))}
      ${section('certs', 6, C('certs'), `<div class="stack" data-list="certs">${list('certs').map(certItem).join('')}</div>${addBtn('certs', 'addCert')}`, C('certTip'))}
      ${section('wants', 7, C('wants'), `<div class="pills" role="group" aria-label="${C('wants')}">${JOB_TYPES.map(v => `<label><input type="checkbox" data-want value="${v}" ${(raw.wants ?? []).includes(v) ? 'checked' : ''}><span>${esc(jw('jt_' + v, lang()))}</span></label>`).join('')}</div>`, C('wantsTip'))}
      ${section('refs', 8, C('refs'), `<div class="stack" data-list="refs">${list('refs').map(refItem).join('')}</div>${addBtn('refs', 'addRef')}`, C('refTip'))}
      <div class="cv-bar-bottom"><span class="small muted" data-cv-status aria-live="polite">${getCV() ? C('savedHere') : ''}</span><button class="btn primary" type="submit">${C('save')}</button></div>
    </form>
    ${getCV() ? `<p><button class="btn ghost inline danger-text" type="button" data-action="cv-clear">${C('clear')}</button></p>` : ''}
  </div>`;
}

// what the form says now, as the CV is kept (not yet cleaned: half-typed lines stay as they are)
export function readCvForm(form) {
  const one = k => form.querySelector(`:scope [data-k="${k}"]:not([data-list] *)`)?.value ?? '';
  const raw = { name: one('name'), headline: one('headline'), phone: one('phone'), telegram: one('telegram'), email: one('email'), city: one('city'),
    summary: one('summary'), skills: one('skills'), photo: one('photo') || undefined,
    wants: [...form.querySelectorAll('[data-want]:checked')].map(i => i.value) };
  for (const box of form.querySelectorAll('[data-list]')) {
    raw[box.dataset.list] = [...box.querySelectorAll('.cv-item')].map(it => {
      const o = {};
      for (const el of it.querySelectorAll('[data-k]')) o[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
      if (o.file) { try { o.file = JSON.parse(o.file); } catch { delete o.file; } } else delete o.file;
      return o;
    });
  }
  return raw;
}

// ---------- the preview ----------
export function cvView(q = {}) {
  const raw = getCV(), cv = cleanCV(raw);
  if (isEmptyCV(cv)) return `<div class="stack-lg cv-page"><a class="back small muted" href="#/career">← ${C('back')}</a>
    <div class="empty"><span class="empty-icon" aria-hidden="true">${icon('doc')}</span><p>${C('empty')}</p><p class="empty-cta"><a class="btn primary inline" href="#/cv">${C('start')}</a></p></div></div>`;
  const back = typeof q.back === 'string' && q.back.startsWith('#/') ? q.back : '#/career';
  return `<div class="stack-lg cv-page">
    <div class="stack"><a class="back small muted" href="${esc(back)}">← ${C('back')}</a><h1>${C('view')}</h1></div>
    ${meter(raw)}
    <div class="row wrap cv-tools">
      <a class="btn ghost inline" href="#/cv?back=${encodeURIComponent('#/cv/view')}">${C('edit')}</a>
      <button class="btn primary inline" type="button" data-action="cv-print">${C('print')}</button>
      <button class="btn ghost inline" type="button" data-action="cv-download">${C('download')}</button>
      <a class="btn ghost inline" href="#/career">${C('findJobs')}</a>
    </div>
    <p class="small muted">${C('printTip')}</p>
    <iframe class="cv-frame" title="${C('view')}" sandbox="allow-same-origin allow-modals" onload="try{this.style.height=(this.contentDocument.documentElement.scrollHeight+4)+'px'}catch(e){}" srcdoc="${esc(cvHtml(cv, lang()))}"></iframe>
  </div>`;
}

export async function cvRoute(name, arg, q, api) {
  if (name !== 'cv') return null;
  if (arg === 'view') return { html: cvView(q), tab: 'me' };
  if (!arg) return { html: await cvScreen(api, q), tab: 'me' };
  return null;
}

// ---------- typing, choosing files, buttons ----------
// the page is drawn again from what is kept; a field with the keyboard would stop that (main.js never redraws under someone typing)
const redraw = ctx => { document.activeElement?.blur?.(); return ctx.route(true); };
let timer = null;
const status = (form, k) => { const s = form.querySelector('[data-cv-status]'); if (s) s.textContent = say(k); };
function keepNow(form) {
  clearTimeout(timer);
  const raw = readCvForm(form);
  keepCV(raw);
  status(form, 'savedHere');
  const m = document.querySelector('[data-cv-meter]');
  if (m) m.outerHTML = meter(raw);
  return raw;
}
// every key typed is kept a moment later, so nothing is lost if the phone locks or Telegram closes
export function cvInput(e) {
  const form = e.target.closest?.('form[data-form="cv"]');
  if (!form) return;
  if (e.target.dataset?.k === 'now') { const to = e.target.closest('.cv-item')?.querySelector('[data-k="to"]'); if (to) { to.disabled = e.target.checked; if (e.target.checked) to.value = ''; } }
  clearTimeout(timer); timer = setTimeout(() => keepNow(form), 400);
}
export async function cvChange(e, ctx) {
  const el = e.target, form = el.closest?.('form[data-form="cv"]');
  if (!form) return;
  if (el.matches('[data-want], input[type="checkbox"]')) { cvInput(e); return; }
  if (!el.files?.length) return;
  const file = el.files[0];
  try {
    if (el.matches('[data-cv-photo]')) {
      if (!/^image\//.test(file.type)) throw new Error(say('badType'));
      const small = await shrink(file, 320, 0.8);
      const url = await new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(small); });
      if (String(url).length > MAX_CV.photoChars) throw new Error(say('badSize'));
      form.querySelector('[data-k="photo"]').value = url;
    } else if (el.dataset.cvFile != null) {
      let blob = file;
      if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size > 900 * 1024) blob = await shrink(file, 1800, 0.85);      // a phone photo of a certificate is made smaller first
      const meta = { id: newId(), name: file.name.slice(0, 80), type: blob.type || file.type, size: blob.size };
      const bad = fileOk(meta).error;
      if (bad) throw new Error(say(bad === 'type' ? 'badType' : 'badSize'));
      try { await putFile(meta.id, blob); } catch { throw new Error(say('noStore')); }
      const it = form.querySelectorAll('[data-list="certs"] .cv-item')[Number(el.dataset.cvFile)];
      it.querySelector('[data-k="file"]').value = JSON.stringify(meta);
    }
    keepNow(form);
    await redraw(ctx);
  } catch (err) { el.value = ''; ctx.toast(err.message || String(err), true); }
}

export const cvForms = {
  cv: async (form, ctx) => { keepNow(form); ctx.toast(say('saved')); ctx.go(`#/cv/view?back=${encodeURIComponent(form.dataset.back || '#/career')}`); },
};
const formNow = () => document.querySelector('form[data-form="cv"]');
export const cvActions = {
  'cv-add': async (list, _el, ctx) => {
    const form = formNow(); if (!form) return;
    const raw = keepNow(form), max = { experience: MAX_CV.exp, education: MAX_CV.edu, languages: MAX_CV.langs, certs: MAX_CV.certs, refs: MAX_CV.refs }[list];
    if (!max || (raw[list] ?? []).length >= max) return;
    raw[list] = [...(raw[list] ?? []), {}]; keepCV(raw);
    await redraw(ctx);
    const items = document.querySelectorAll(`[data-list="${list}"] .cv-item`);
    items[items.length - 1]?.querySelector('input:not([type="hidden"]), select, textarea')?.focus();
  },
  'cv-del': async (id, _el, ctx) => {
    const form = formNow(); if (!form) return;
    const [list, i] = String(id).split(':'), raw = keepNow(form), gone = raw[list]?.[Number(i)];
    if (!gone) return;
    if (gone.file?.id) await delFile(gone.file.id);
    raw[list].splice(Number(i), 1); keepCV(raw);
    await redraw(ctx);
  },
  'cv-file-del': async (i, _el, ctx) => {
    const form = formNow(); if (!form) return;
    const raw = keepNow(form), c = raw.certs?.[Number(i)];
    if (c?.file?.id) await delFile(c.file.id);
    if (c) delete c.file;
    keepCV(raw); await redraw(ctx);
  },
  'cv-photo-del': async (_id, _el, ctx) => { const form = formNow(); if (!form) return; const raw = keepNow(form); delete raw.photo; keepCV(raw); await redraw(ctx); },
  'cv-jump': async k => {
    const sec = { name: 'about', contact: 'about', headline: 'about', photo: 'about', summary: 'summary', experience: 'experience', education: 'education', skills: 'skills', languages: 'skills', certs: 'certs' }[k] ?? 'about';
    const el = document.getElementById('cv-' + sec);
    if (!el) { location.hash = '#/cv'; return; }
    el.scrollIntoView({ block: 'start', behavior: matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const field = { name: '[data-k="name"]', contact: '[data-k="phone"]', headline: '[data-k="headline"]' }[k];
    (field ? el.querySelector(field) : el.querySelector('input:not([type="hidden"]):not([type="file"]), textarea, select'))?.focus({ preventScroll: true });
  },
  'cv-clear': async (_id, _el, ctx) => {
    if (typeof globalThis.confirm === 'function' && !globalThis.confirm(say('sureClear'))) return;
    dropCV(); await clearFiles(); ctx.toast(say('cleared')); ctx.go('#/career');
  },
  'cv-print': async () => { const fr = document.querySelector('.cv-frame'); try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch { print(); } },
  'cv-download': async () => {
    const cv = cleanCV(getCV()), url = URL.createObjectURL(new Blob([cvHtml(cv, lang())], { type: 'text/html' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `CV - ${(cv.name || 'Nekir').replace(/[\\/:*?"<>|]/g, '_')}.html` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  },
};
export function bindCv(forms, actions, ctx) {
  for (const [k, fn] of Object.entries(cvForms)) forms[k] = form => fn(form, ctx);
  for (const [k, fn] of Object.entries(cvActions)) actions[k] = (id, el) => fn(id, el, ctx);
}
