// Job posts on the web: the extra questions a job post asks (each with a line saying what to write),
// the facts and skills on a job's page, the application form, and the two forms the Telegram bot opens
// (#/tg/job and #/tg/apply), which hand their answers back to the bot. The fields, checks and the
// channel text are in job-core.js, shared with the bot (tools/bot-jobs.mjs).
import { esc, getLang, setLang } from './i18n.js?v=c65565385f';
import { JOB_TYPES, WORKPLACES, EXPERIENCE, PAY_PERIODS, GENDERS, EDUCATION, MAX, jw, cleanJob, cleanApplication, jobFromPost, jobFacts, employerText, today, bytes } from './job-core.js?v=c65565385f';

const W = {
  tip:        ['ግልጽ ማስታወቂያ ጥሩ አመልካች ያመጣል፦ ሥራው ምን እንደሆነ፣ የሥራ ሰዓቱን፣ ቦታውን እና ክፍያውን ይጻፉ።', 'A clear post brings better applicants: say what the work is, the hours, the place and the pay.'],
  hiring:     ['ሠራተኛ እፈልጋለሁ', 'I am hiring'],
  seeking:    ['ሥራ እፈልጋለሁ', 'I want work'],
  title:      ['የሥራ መደብ', 'Job title'],
  titlePh:    ['ለምሳሌ፦ የሽያጭ ሠራተኛ — የፈርኒቸር ሱቅ', 'e.g. Sales person — furniture shop'],
  titlePhSeek: ['ለምሳሌ፦ ልምድ ያለው ሒሳብ ሠራተኛ', 'e.g. Experienced accountant'],
  jobType:    ['የሥራ ዓይነት', 'Job type'],
  workplace:  ['ሥራው የሚሠራበት', 'Where the work is done'],
  experience: ['የሥራ ልምድ ደረጃ', 'Experience level'],
  employer:   ['የድርጅት ወይም የቀጣሪ ስም (አማራጭ)', 'Company or employer name (optional)'],
  employerHint: ['ባዶ ከተዉት «የግል ቀጣሪ» ተብሎ ይታያል።', 'Leave it empty to show as “Private Client”.'],
  vacancies:  ['የሚፈለገው ሰው ብዛት', 'Vacancies'],
  deadline:   ['የማመልከቻ ማብቂያ ቀን', 'Application deadline'],
  deadlineHint: ['ከዚህ ቀን በኋላ ሥራው በራሱ ይዘጋል።', 'After this day the job closes by itself.'],
  gender:     ['የሚፈለገው ጾታ', 'Gender needed'],
  education:  ['የትምህርት ደረጃ', 'Education'],
  city:       ['ከተማ / ሰፈር', 'City / area'],
  pay:        ['ደመወዝ / ክፍያ (ብር)', 'Pay (ETB)'],
  payHint:    ['ባዶ ከተዉት «በስምምነት» ተብሎ ይታያል።', 'Leave it empty to show as “Negotiable”.'],
  payPer:     ['የክፍያ ጊዜ', 'Paid'],
  payNote:    ['ተጨማሪ ክፍያ (አማራጭ)', 'Extra pay (optional)'],
  payNotePh:  ['ለምሳሌ፦ + ኮሚሽን፣ + ትራንስፖርት', 'e.g. + commission, + transport'],
  skills:     ['የሚያስፈልጉ ክህሎቶች', 'Skills needed'],
  skillsMine: ['ክህሎቶቼ', 'My skills'],
  skillsPh:   ['ለምሳሌ፦ ሽያጭ፣ የደንበኛ አያያዝ፣ መንጃ ፈቃድ', 'e.g. Sales, customer care, driving licence'],
  skillsHint: ['እስከ 8 ድረስ፣ በነጠላ ሰረዝ ይለዩ።', 'Up to 8, separated by commas.'],
  body:       ['የሥራው ዝርዝር', 'Job description'],
  bodyMine:   ['ስለ እርስዎ እና ስለሚፈልጉት ሥራ', 'About you and the work you want'],
  bodyPh:     ['የሥራ ኃላፊነቶች፣ የሥራ ሰዓት፣ ቦታ፣ የሚፈለግ ልምድ…', 'Duties, working hours, place, the experience you expect…'],
  contact:    ['የቴሌግራም ስምዎ (አማራጭ)', 'Your Telegram username (optional)'],
  contactHint: ['አመልካቾች በቴሌግራም እንዲያገኙዎት። ለሁሉም ይታያል።', 'So applicants can reach you on Telegram. Shown to everyone.'],
  left:       ['ፊደል ቀርቷል', 'characters left'],
  about:      ['ስለ ሥራው', 'About this job'],
  postedBy:   ['የለጠፉት ሥራ', 'Jobs posted'],
  postToChannel: ['ወደ ቻናሉ ለጥፍ', 'Post to the channel'],
  tgJobTitle: ['ሥራ ይለጥፉ', 'Post a job'],
  tgJobLead:  ['ቅጹን እንደላኩ ሥራው ወደ Nekir የሥራ ቻናል ይወጣል።', 'As soon as you send this form, the job goes to the Nekir jobs channel.'],
  channelNote: ['ሥራው በNekir የቴሌግራም የሥራ ቻናል ላይም እንዲወጣ ከቦቱ ይለጥፉ፦', 'To have the job in the Nekir jobs channel on Telegram too, post it from the bot:'],
  openBot:    ['የNekir ቦትን ክፈት', 'Open the Nekir bot'],
  needBot:    ['ይህ ቅጽ የሚሠራው ከNekir የቴሌግራም ቦት ሲከፈት ነው።', 'This form works when it is opened from the Nekir bot in Telegram.'],
  apply:      ['አመልክት', 'Apply'],
  applyFor:   ['ለዚህ ሥራ ያመልክቱ', 'Apply for this job'],
  cover:      ['የማመልከቻ ደብዳቤ', 'Cover letter'],
  coverPh:    ['ለዚህ ሥራ ለምን ተስማሚ እንደሆኑ በአጭሩ ይጻፉ፦ ልምድዎ፣ ክህሎትዎ፣ መቼ መጀመር እንደሚችሉ።', 'Say briefly why you fit this job: your experience, your skills, when you can start.'],
  tgUser:     ['የቴሌግራም ስምዎ (አማራጭ)', 'Your Telegram username (optional)'],
  tgNote:     ['ቀጣሪው በቴሌግራም እንዲጽፍልዎ የቴሌግራም ስምዎን ያስገቡ።', 'Give your Telegram username so the employer can write to you.'],
  tgNote2:    ['የቴሌግራም ስም ከሌለዎት፦ Telegram ▸ Settings ▸ Username ላይ ይፍጠሩ፣ ወይም ስልክ ቁጥርዎን በደብዳቤው ውስጥ ይጻፉ።', 'No username yet? Make one in Telegram ▸ Settings ▸ Username, or write your phone number in the letter.'],
  links:      ['የሥራ ናሙና ወይም ሲቪ አገናኞች (አማራጭ)', 'Portfolio or CV links (optional)'],
  linkPh:     ['አገናኝ', 'Link'],
  addLink:    ['ተጨማሪ አገናኝ ጨምር', 'Add more links'],
  submit:     ['ላክ', 'Submit'],
  sent:       ['ተልኳል ✓', 'Sent ✓'],
  tooLong:    ['ጽሑፉ በጣም ረጅም ነው። ዝርዝሩን ትንሽ ያሳጥሩ።', 'The text is too long. Please shorten the description a little.'],
  bad_title:  ['የሥራ መደቡን ይጻፉ (ቢያንስ 3 ፊደል)።', 'Write the job title (at least 3 letters).'],
  bad_body:   ['የሥራውን ዝርዝር ይጻፉ (ቢያንስ 20 ፊደል)።', 'Write the job description (at least 20 characters).'],
  bad_job_type: ['የሥራ ዓይነቱን ይምረጡ።', 'Choose the job type.'],
  bad_deadline: ['የማመልከቻ ማብቂያ ቀኑ አልፏል። ሌላ ቀን ይምረጡ።', 'The deadline is in the past. Choose a later day.'],
  bad_cover:  ['የማመልከቻ ደብዳቤ ይጻፉ (ቢያንስ 20 ፊደል)።', 'Write a cover letter (at least 20 characters).'],
};
const J = k => esc(W[k][getLang() === 'en' ? 1 : 0]);
const jl = k => esc(jw(k, getLang()));
const botName = () => globalThis.NEKIR_CONFIG?.botUsername || 'Nekir_market_bot';
const hint = k => `<span class="small muted">${J(k)}</span>`;
const pillRow = (name, label, values, key, chosen = '', required = false) => `<div class="stack" style="gap:6px"><span class="small muted">${label}</span>
  <div class="pills" role="radiogroup" aria-label="${label}">${values.map(v => `<label><input type="radio" name="${name}" value="${v}" ${chosen === v ? 'checked' : ''} ${required ? 'required' : ''}><span>${jl(key + v)}</span></label>`).join('')}</div></div>`;
const counter = max => `<span class="small muted count" data-count-for aria-live="polite">${max} ${J('left')}</span>`;

// ---------- the new-post form: what a job asks beyond type, place and experience ----------
const hireFields = (hiring, v = {}) => `<div class="stack" data-show="hire" ${hiring ? '' : 'hidden'}>
    <label>${J('employer')}<input name="employer" type="text" maxlength="80" autocomplete="organization" value="${esc(v.employer ?? '')}">${hint('employerHint')}</label>
    <div class="spec-grid">
      <label>${J('vacancies')}<input name="vacancies" type="number" min="1" max="999" step="1" inputmode="numeric" value="1"></label>
      <label>${J('deadline')}<input name="deadline" type="date" min="${today()}"></label>
    </div>
    ${hint('deadlineHint')}
    ${pillRow('gender', J('gender'), GENDERS, 'g_', 'any')}
  </div>`;
const educationField = () => `<label>${J('education')}<select name="education"><option value="">—</option>${EDUCATION.map(e => `<option value="${e}">${jl('ed_' + e)}</option>`).join('')}</select></label>`;
const skillsField = hiring => `<label><span data-job-l="skills">${J(hiring ? 'skills' : 'skillsMine')}</span><input name="skills" type="text" maxlength="260" placeholder="${J('skillsPh')}">${hint('skillsHint')}</label>`;
const payNoteField = () => `<label>${J('payNote')}<input name="pay_note" type="text" maxlength="60" placeholder="${J('payNotePh')}"></label>`;

export function jobExtraFields(hiring = true) {
  return `<p class="small muted job-tip">${J('tip')}</p>
    ${hireFields(hiring)}${educationField()}${skillsField(hiring)}${payNoteField()}
    <label>${J('contact')}<input name="contact_tg" type="text" maxlength="33" pattern="@?[A-Za-z][A-Za-z0-9_]{3,31}" placeholder="@username" autocapitalize="off" spellcheck="false">${hint('contactHint')}</label>
    <p class="small muted job-channel">${J('channelNote')} <a href="https://t.me/${esc(botName())}?start=postjob" target="_blank" rel="noopener">@${esc(botName())}</a></p>`;
}
const val = (f, name) => String(f.elements?.[name]?.value ?? f[name]?.value ?? '').trim();
// reads those answers into posts.attrs
export function jobAttrs(f, hiring = true) {
  const c = cleanJob({ hiring, title: 'job', body: 'x'.repeat(20), job_type: 'full_time', vacancies: val(f, 'vacancies'), gender: val(f, 'gender'), education: val(f, 'education'),
    deadline: val(f, 'deadline'), skills: val(f, 'skills'), employer: hiring ? val(f, 'employer') : '', pay_note: val(f, 'pay_note'), contact: val(f, 'contact_tg') });
  if (c.error) throw new Error(W['bad_' + c.error][getLang() === 'en' ? 1 : 0]);
  const j = c.job, a = {};
  for (const k of ['vacancies', 'gender', 'education', 'deadline', 'skills', 'employer', 'pay_note']) if (j[k] != null) a[k] = j[k];
  if (j.contact) a.contact_tg = j.contact;
  return a;
}

// ---------- a job's page ----------
export function jobSection(p, count = 1) {
  const lang = getLang(), job = jobFromPost(p, lang);
  const rows = jobFacts(job, lang).filter(([k]) => k !== 'location' && k !== 'salary');      // the city and the pay are already at the top of the page
  return `<section class="card flat stack job-facts"><h3>${J('about')}</h3>
    <dl class="spec-list">${rows.map(([, label, v]) => `<div><dt>${esc(label)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${job.skills?.length ? `<h3>${jl('skills')}</h3><ul class="job-skills">${job.skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    <p class="job-by"><b>${esc(employerText(job, lang))}</b><span class="small muted">${J('postedBy')}: ${esc(count)}</span>
      ${job.contact ? `<a class="btn inline" href="https://t.me/${esc(job.contact)}" target="_blank" rel="noopener">@${esc(job.contact)}</a>` : ''}</p>
  </section>`;
}
export const jobBodyTitle = p => `<h3 class="job-body-title">${J(p.direction === 'request' ? 'body' : 'bodyMine')}</h3>`;

// ---------- applying ----------
const applyFields = () => `
    <label>${J('cover')}<textarea name="cover" rows="7" minlength="20" maxlength="${MAX.cover}" required data-count="${MAX.cover}" placeholder="${J('coverPh')}"></textarea>${counter(MAX.cover)}</label>
    <label>${J('tgUser')}<input name="telegram" type="text" maxlength="33" pattern="@?[A-Za-z][A-Za-z0-9_]{3,31}" placeholder="@username" autocapitalize="off" spellcheck="false"></label>
    <div class="note-box"><b>${J('tgNote')}</b><span>${J('tgNote2')}</span></div>
    <fieldset class="stack job-links"><legend>${J('links')}</legend>
      <input name="link" type="text" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="${MAX.link}" placeholder="${J('linkPh')} 1 — https://" aria-label="${J('linkPh')} 1">
      <button class="btn ghost" type="button" data-action="job-add-link">+ ${J('addLink')}</button>
    </fieldset>`;
export const applyForm = p => `<form class="card stack apply-form" data-form="apply" data-post="${esc(p.id)}">
    <h2>${J('applyFor')}</h2>${applyFields()}
    <button class="btn primary" type="submit">${J('submit')}</button>
    ${p.myThread ? `<a class="btn ghost" href="#/thread/${esc(p.myThread)}">→</a>` : ''}
  </form>`;
const readApplication = f => {
  const c = cleanApplication({ cover: val(f, 'cover'), telegram: val(f, 'telegram'), links: [...f.querySelectorAll('input[name="link"]')].map(i => i.value.trim()).filter(Boolean) });
  if (c.error) throw new Error(W['bad_' + c.error][getLang() === 'en' ? 1 : 0]);
  return c.app;
};

// ---------- the forms the Telegram bot opens ----------
const needBot = () => `<div class="note-box" data-need-bot hidden><b>${J('needBot')}</b><a class="btn inline" href="https://t.me/${esc(botName())}?start=postjob">${J('openBot')}</a></div>`;
function tgJob() {
  return `<form class="stack-lg tg-form" data-form="tg-job">
    <div class="stack"><h1>${J('tgJobTitle')}</h1><p class="muted">${J('tgJobLead')}</p>${needBot()}</div>
    <div class="seg" role="radiogroup" aria-label="${J('tgJobTitle')}">
      <label><input type="radio" name="direction" value="request" checked><span>${J('hiring')}</span></label>
      <label><input type="radio" name="direction" value="offer"><span>${J('seeking')}</span></label>
    </div>
    <label>${J('title')}<input name="title" type="text" minlength="3" maxlength="${MAX.title}" required placeholder="${J('titlePh')}"></label>
    <div class="card flat stack job-box">
      ${pillRow('job_type', J('jobType'), JOB_TYPES, 'jt_', 'full_time', true)}
      ${pillRow('workplace', J('workplace'), WORKPLACES, 'wp_', 'onsite')}
      ${pillRow('experience', J('experience'), EXPERIENCE, 'xp_')}
    </div>
    <div class="card flat stack job-box">${hireFields(true)}${educationField()}
      <label>${J('city')}<input name="city" type="text" maxlength="60" value="Addis Ababa"></label>
    </div>
    <div class="card flat stack job-box">
      <div class="spec-grid">
        <label>${J('pay')}<input name="pay" type="number" min="0" step="any" inputmode="decimal"></label>
        <label>${J('payPer')}<select name="pay_period">${PAY_PERIODS.map(v => `<option value="${v}">${jl('per_' + v)}</option>`).join('')}</select></label>
      </div>
      ${hint('payHint')}${payNoteField()}
    </div>
    ${skillsField(true)}
    <label><span data-job-l="body">${J('body')}</span><textarea name="body" rows="8" minlength="20" maxlength="1000" required data-count="1000" placeholder="${J('bodyPh')}"></textarea>${counter(1000)}</label>
    <button class="btn primary" type="submit">${J('postToChannel')}</button>
  </form>`;
}
function tgApply(q) {
  return `<form class="stack-lg tg-form" data-form="tg-apply" data-id="${esc(String(q.id ?? '').slice(0, 24))}">
    <div class="stack"><h1>${J('apply')}</h1>${q.t ? `<p class="tg-job-name">${esc(String(q.t).slice(0, 140))}</p>` : ''}${needBot()}</div>
    ${applyFields()}
    <button class="btn primary" type="submit">${J('submit')}</button>
  </form>`;
}
export function tgScreen(arg, q) {
  if (q.lang === 'am' || q.lang === 'en') setLang(q.lang);
  if (arg === 'job') return tgJob();
  if (arg === 'apply' && q.id) return tgApply(q);
  return null;
}

// Hands the answers to the bot. Telegram closes the form itself once the data is taken.
async function toBot(data) {
  if (bytes(data) > MAX.bytes) throw new Error(W.tooLong[getLang() === 'en' ? 1 : 0]);
  await globalThis.nekirTg;
  const app = globalThis.Telegram?.WebApp;
  if (!app?.sendData || !app.platform || app.platform === 'unknown') {
    for (const el of document.querySelectorAll('[data-need-bot]')) el.hidden = false;
    throw new Error(W.needBot[getLang() === 'en' ? 1 : 0]);
  }
  app.sendData(data);
}

export const jobForms = {
  // on the web: an application is the usual response to the post, with the letter and the links as its message
  apply: async (f, ctx) => {
    const a = readApplication(f);
    const note = [a.cover, a.telegram ? `Telegram: @${a.telegram}` : '', ...a.links].filter(Boolean).join('\n');
    const thread = await ctx.api.respond({ post: f.dataset.post, type: 'application', note });
    ctx.toast(W.sent[getLang() === 'en' ? 1 : 0]);
    setTimeout(() => ctx.go(`#/thread/${thread}`), ctx.api.isDemo ? 120 : 0);
  },
  'tg-job': async (f, ctx) => {
    const hiring = val(f, 'direction') !== 'offer';
    const c = cleanJob({ hiring, title: val(f, 'title'), body: val(f, 'body'), job_type: val(f, 'job_type'), workplace: val(f, 'workplace'), experience: val(f, 'experience'),
      pay: val(f, 'pay'), pay_period: val(f, 'pay_period'), pay_note: val(f, 'pay_note'), vacancies: val(f, 'vacancies'), gender: val(f, 'gender'), education: val(f, 'education'),
      deadline: val(f, 'deadline'), skills: val(f, 'skills'), city: val(f, 'city'), employer: hiring ? val(f, 'employer') : '' });
    if (c.error) throw new Error(W['bad_' + c.error][getLang() === 'en' ? 1 : 0]);
    await toBot(JSON.stringify({ kind: 'job', job: c.job }));
    ctx.toast(W.sent[getLang() === 'en' ? 1 : 0]);
  },
  'tg-apply': async (f, ctx) => {
    const a = readApplication(f);
    await toBot(JSON.stringify({ kind: 'apply', id: f.dataset.id, ...a }));
    ctx.toast(W.sent[getLang() === 'en' ? 1 : 0]);
  },
};

// one more link box, up to five
export const jobActions = {
  'job-add-link': (_id, el) => {
    const box = el.closest('.job-links'), n = box.querySelectorAll('input[name="link"]').length + 1;
    const input = Object.assign(document.createElement('input'), { name: 'link', type: 'text', inputMode: 'url', spellcheck: false, maxLength: MAX.link, placeholder: `${W.linkPh[getLang() === 'en' ? 1 : 0]} ${n} — https://` });
    input.setAttribute('aria-label', `${W.linkPh[getLang() === 'en' ? 1 : 0]} ${n}`);
    el.before(input); input.focus();
    if (n >= MAX.links) el.hidden = true;
  },
};
// typing: the "characters left" line; choosing hiring or seeking on the bot's form
export function jobInput(e) {
  const el = e.target;
  if (el.matches?.('[data-count]')) {
    const out = el.parentElement.querySelector('[data-count-for]');
    if (out) out.textContent = `${Number(el.dataset.count) - [...el.value].length} ${W.left[getLang() === 'en' ? 1 : 0]}`;
  }
  if (el.name === 'direction' && el.form?.dataset.form === 'tg-job') {
    const hiring = el.value !== 'offer', f = el.form, en = getLang() === 'en' ? 1 : 0;
    for (const box of f.querySelectorAll('[data-show="hire"]')) box.hidden = !hiring;
    f.elements.title.placeholder = W[hiring ? 'titlePh' : 'titlePhSeek'][en];
    for (const s of f.querySelectorAll('[data-job-l]')) s.textContent = W[s.dataset.jobL === 'skills' ? (hiring ? 'skills' : 'skillsMine') : (hiring ? 'body' : 'bodyMine')][en];
  }
}
