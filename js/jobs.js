// Job posts on the web: the extra questions a job post asks (each with a line saying what to write),
// the facts and skills on a job's page, the application form, and the two forms the Telegram bot opens
// (#/tg/job and #/tg/apply), which hand their answers back to the bot. The fields, checks and the
// channel text are in job-core.js, shared with the bot (tools/bot-jobs.mjs).
import { esc, getLang, setLang, when } from './i18n.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { JOB_TYPES, WORKPLACES, EXPERIENCE, PAY_PERIODS, GENDERS, EDUCATION, MAX, jw, cleanJob, cleanApplication, jobFromPost, jobFacts, employerText, today, bytes } from './job-core.js?v=b731c2e4cc';
import { cleanCV, cvReady, cvScore, cvPlain, isEmptyCV } from './cv-core.js?v=b731c2e4cc';
import { getCV, readyCV, cvFiles } from './cv.js?v=b731c2e4cc';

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
  // the job page the channel button opens
  loadingJob: ['ሥራው በመጫን ላይ…', 'Loading the job…'],
  badLink:    ['ይህ አገናኝ ትክክል አይደለም። ሥራውን ከNekir ቻናል ይክፈቱ።', 'This link is not valid. Open the job from the Nekir channel.'],
  offline:    ['ሥራውን አሁን መክፈት አልተቻለም። ትንሽ ቆይተው እንደገና ይሞክሩ፣ ወይም ዝርዝሩን በቦቱ ይመልከቱ።', 'The job cannot be opened right now. Try again in a little while, or see the details in the bot.'],
  retry:      ['እንደገና ሞክር', 'Try again'],
  inBot:      ['በቦቱ ይመልከቱ', 'See it in the bot'],
  posted:     ['የተለጠፈው', 'Posted'],
  closedJob:  ['ይህ ሥራ ተዘግቷል፤ ማመልከት አይቻልም።', 'This job is closed. You can no longer apply.'],
  back:       ['ተመለስ', 'Back'],
  done:       ['ማመልከቻዎ ተልኳል', 'Your application was sent'],
  doneHint:   ['ቀጣሪው ማመልከቻዎን በቴሌግራም ይቀበላል፤ ከወደዱት በቴሌግራም ያገኙዎታል። መልካም ዕድል!', 'The employer receives it on Telegram and will write to you there if it fits. Good luck!'],
  closeBtn:   ['ዝጋ', 'Close'],
  e_notFound: ['ይህ ሥራ አልተገኘም፤ ተወግዶ ሊሆን ይችላል።', 'This job was not found. It may have been removed.'],
  e_isClosed: ['ይህ ሥራ ተዘግቷል፤ ማመልከት አይቻልም።', 'This job is closed. You can no longer apply.'],
  e_ownJob:   ['ይህ እርስዎ የለጠፉት ሥራ ነው።', 'This is the job you posted.'],
  e_already:  ['ለዚህ ሥራ አስቀድመው አመልክተዋል።', 'You have already applied for this job.'],
  e_noReach:  ['ቀጣሪውን ማግኘት አልተቻለም። ቆይተው እንደገና ይሞክሩ።', 'We could not reach the employer. Please try again later.'],
  e_notTelegram: ['ለማመልከት ገጹን ከቴሌግራም ይክፈቱ።', 'Open this page from Telegram to apply.'],
  cvSend:     ['የNekir ሲቪዬን ከማመልከቻው ጋር ላክ', 'Send my Nekir CV with this application'],
  cvFilesSend: ['የሰርተፊኬት ፋይሎቼንም ላክ', 'Also send my certificate files'],
  cvEdit:     ['ሲቪዬን አስተካክል', 'Edit my CV'],
  cvNone:     ['ሲቪ የለዎትም። ሲቪ ያላቸው አመልካቾች መጀመሪያ ይታያሉ፤ አንድ ጊዜ ሠርተው ለሁሉም ሥራ ይልኩታል።', 'You have no CV yet. Employers read applicants with a CV first. Make it once and send it with every application.'],
  cvMake:     ['ሲቪዬን ሥራ (3 ደቂቃ)', 'Make my CV (3 minutes)'],
  cvUnfinished: ['ሲቪዎ ገና አልተጠናቀቀም፦ ስም፣ ስልክ ወይም ቴሌግራም፣ እና ልምድ ወይም ትምህርት ወይም ክህሎት ያስፈልጋል።', 'Your CV is not finished: it needs your name, a phone or Telegram, and some experience, education or skills.'],
  cvFinish:   ['ሲቪዬን ጨርስ', 'Finish my CV'],
  cvTooBig:   ['ሲቪዎ በዚህ ቅጽ ለመላክ በጣም ረጅም ነው፤ ደብዳቤው ብቻ ተልኳል። ከሥራው ገጽ ቢያመለክቱ ሲቪው ሙሉ ይላካል።', 'Your CV is too long for this form, so only the letter was sent. Apply from the job page to send the whole CV.'],
  e_tooMany:  ['በጣም ብዙ ማመልከቻ ተልኳል። ከአንድ ሰዓት በኋላ ይሞክሩ።', 'Too many applications. Try again in an hour.'],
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
// the CV that goes with the letter: sent when it is ready, or a way to make one first
const here = () => encodeURIComponent(globalThis.location?.hash || '#/career');
function cvBlock(files = true) {
  const cv = cleanCV(getCV());
  if (isEmptyCV(cv)) return `<div class="note-box apply-cv"><b>${J('cvNone')}</b><a class="btn primary inline" href="#/cv?back=${here()}">${J('cvMake')}</a></div>`;
  if (!cvReady(cv)) return `<div class="note-box apply-cv"><b>${J('cvUnfinished')}</b><a class="btn inline" href="#/cv?back=${here()}">${J('cvFinish')}</a></div>`;
  const n = cv.certs.filter(c => c.file).length;
  return `<div class="card flat stack apply-cv">
      <div class="row"><span class="desk-cv-i">${icon('doc')}</span><div class="grow"><b>${esc(cv.name)}</b>${cv.headline ? `<div class="small muted">${esc(cv.headline)}</div>` : ''}</div><b class="desk-pct">${cvScore(cv).pct}%</b></div>
      <label class="cv-check"><input type="checkbox" name="send_cv" checked><span>${J('cvSend')}</span></label>
      ${files && n ? `<label class="cv-check"><input type="checkbox" name="send_files" checked><span>${J('cvFilesSend')} (${n})</span></label>` : ''}
      <a class="small" href="#/cv?back=${here()}">${J('cvEdit')}</a>
    </div>`;
}
const applyFields = (files = true) => `${cvBlock(files)}
    <label>${J('cover')}<textarea name="cover" rows="7" minlength="20" maxlength="${MAX.cover}" required data-count="${MAX.cover}" placeholder="${J('coverPh')}"></textarea>${counter(MAX.cover)}</label>
    <label>${J('tgUser')}<input name="telegram" type="text" maxlength="33" pattern="@?[A-Za-z][A-Za-z0-9_]{3,31}" placeholder="@username" autocapitalize="off" spellcheck="false"></label>
    <div class="note-box"><b>${J('tgNote')}</b><span>${J('tgNote2')}</span></div>
    <fieldset class="stack job-links"><legend>${J('links')}</legend>
      <input name="link" type="text" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="${MAX.link}" placeholder="${J('linkPh')} 1 — https://" aria-label="${J('linkPh')} 1">
      <button class="btn ghost" type="button" data-action="job-add-link">+ ${J('addLink')}</button>
    </fieldset>`;
export const applyForm = p => `<form class="card stack apply-form" data-form="apply" data-post="${esc(p.id)}">
    <h2>${J('applyFor')}</h2>${applyFields(false)}
    <button class="btn primary" type="submit">${J('submit')}</button>
    ${p.myThread ? `<a class="btn ghost" href="#/thread/${esc(p.myThread)}">→</a>` : ''}
  </form>`;
const readApplication = f => {
  const c = cleanApplication({ cover: val(f, 'cover'), telegram: val(f, 'telegram'), links: [...f.querySelectorAll('input[name="link"]')].map(i => i.value.trim()).filter(Boolean) });
  if (c.error) throw new Error(W['bad_' + c.error][getLang() === 'en' ? 1 : 0]);
  const cv = f.elements?.send_cv?.checked ? readyCV() : null;
  return cv ? { ...c.app, cv } : c.app;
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
    ${applyFields(false)}
    <button class="btn primary" type="submit">${J('submit')}</button>
  </form>`;
}
// The page the channel's "View Details" button opens: #/tg/view?s=j_<id>_<tunnel>_<signature>.
// The job is read from the bot's page server (tools/bot-web.mjs) after the signature is checked.
function tgView(q) {
  return `<div class="tg-view" data-job-view data-s="${esc(String(q.s ?? '').slice(0, 512))}" aria-live="polite">
    <p class="muted tg-wait">${J('loadingJob')}</p></div>`;
}
const fromB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function readLink(s) {
  const m = /^j_([a-z0-9]{1,24})_([a-z0-9-]{3,63})_([A-Za-z0-9_-]{80,90})$/.exec(s ?? '');
  const pub = globalThis.NEKIR_CONFIG?.jobsKey;
  if (!m || !pub || !globalThis.crypto?.subtle) return null;
  try {
    const key = await crypto.subtle.importKey('spki', fromB64u(pub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const good = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, fromB64u(m[3]), new TextEncoder().encode(`${m[1]}.${m[2]}`));
    return good ? { id: m[1], base: `https://${m[2]}.trycloudflare.com` } : null;
  } catch { return null; }
}
const timed = (url, opts = {}) => fetch(url, { ...opts, signal: AbortSignal.timeout?.(20000) });
const say = k => W[k][getLang() === 'en' ? 1 : 0];

function jobPage(d) {
  const lang = getLang(), job = d.job, facts = jobFacts(job, lang);
  const top = facts.filter(([k]) => !['experience', 'salary'].includes(k));
  const pay = facts.find(([k]) => k === 'salary'), xp = facts.find(([k]) => k === 'experience');
  return `<article class="tg-job">
    <section class="card stack tg-job-card">
      ${d.closed ? `<p class="badge danger">${J('closedJob')}</p>` : ''}
      <h1>${esc(job.title)}</h1>
      ${job.sector ? `<p class="tg-job-sector">${esc(job.sector)}</p>` : ''}
      <p class="muted">${esc(employerText(job, lang))}</p>
      ${job.city ? `<p class="tg-job-place">${icon('pin')}<span>${esc(job.city)}</span></p>` : ''}
      <p class="muted small">${J('posted')} ${esc(when(d.at))}</p>
      <hr>
      <dl class="tg-facts">${top.map(([, label, v]) => `<div><dt>${esc(label)}:</dt> <dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${pay || xp ? `<hr><div class="tg-pair">${[pay, xp].filter(Boolean).map(([, label, v]) => `<div><b>${esc(v)}</b><span class="muted">${esc(label)}</span></div>`).join('')}</div>` : ''}
      ${job.skills?.length ? `<hr><h2>${jl('skills')}</h2><ul class="job-skills">${job.skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      ${job.body ? `<hr><h2>${jl('description')}</h2><p class="post-body">${esc(job.body)}</p>` : ''}
    </section>
    <section class="card tg-employer"><b>${esc(employerText(job, lang))}</b><span><b>${jl('jobsPosted')}:</b> ${esc(d.count)}</span></section>
    ${d.closed ? '' : `<div class="tg-apply-bar"><button class="btn primary" type="button" data-action="job-web-apply">${J('apply')}</button></div>`}
  </article>`;
}
function webApplyForm(d) {
  return `<form class="stack-lg tg-form" data-form="tg-web-apply" data-id="${esc(d.id)}">
    <div class="stack"><button class="btn ghost inline tg-back" type="button" data-action="job-web-back">← ${J('back')}</button>
      <h1>${J('apply')}</h1><p class="tg-job-name">${esc(d.job.title)}</p></div>
    ${applyFields()}
    <button class="btn primary" type="submit">${J('submit')}</button>
  </form>`;
}
const sentPage = () => `<div class="card stack tg-done"><span class="tg-done-mark">${icon('check')}</span><h1>${J('done')}</h1><p>${J('doneHint')}</p>
  <button class="btn primary" type="button" data-action="job-web-close">${J('closeBtn')}</button></div>`;
const failPage = (msg, s) => `<div class="card stack tg-done"><p>${esc(msg)}</p>
  ${s ? `<button class="btn primary" type="button" data-action="job-web-retry">${J('retry')}</button>` : ''}
  <a class="btn ghost" href="https://t.me/${esc(botName())}">${J('inBot')}</a></div>`;

let current = null;                                   // { link, data } of the open job page
// called after every page change (main.js): fills the job page once it is on screen
export async function mountJobView(view) {
  const box = view.querySelector('[data-job-view]');
  if (!box || box.dataset.mounted) return;
  box.dataset.mounted = '1';
  const link = await readLink(box.dataset.s);
  if (!link) { box.innerHTML = failPage(say('badLink')); return; }
  try {
    const res = await timed(`${link.base}/api/job/${link.id}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { box.innerHTML = failPage(say('e_' + (data.error === 'notFound' ? 'notFound' : 'noReach'))); return; }
    current = { link, data };
    box.innerHTML = jobPage(data);
  } catch { box.innerHTML = failPage(say('offline'), true); }
}
const showIn = html => { const box = document.querySelector('[data-job-view]'); if (box) { box.innerHTML = html; scrollTo(0, 0); } };

export function tgScreen(arg, q) {
  if (q.lang === 'am' || q.lang === 'en') setLang(q.lang);
  if (arg === 'view') return tgView(q);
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
  // applying on the job page: Telegram's signed initData says who is applying
  'tg-web-apply': async () => {
    const f = document.querySelector('form[data-form="tg-web-apply"]'), a = readApplication(f);
    if (a.cv && f.elements.send_files?.checked) a.files = await cvFiles(a.cv);      // the certificates, read back from this phone
    await globalThis.nekirTg;
    const initData = globalThis.Telegram?.WebApp?.initData;
    if (!initData || !current) throw new Error(say('e_notTelegram'));
    let res;
    try {
      res = await timed(`${current.link.base}/api/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ initData, id: current.link.id, ...a }) });
    } catch { throw new Error(say('offline')); }
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(W['e_' + out.error] ? say('e_' + out.error) : W[out.error] ? say(out.error) : say('e_noReach'));
    showIn(sentPage());
  },
  // on the web: an application is the usual response to the post, with the letter and the links as its message
  apply: async (f, ctx) => {
    const a = readApplication(f);
    const note = [a.cover, a.telegram ? `Telegram: @${a.telegram}` : '', ...a.links, a.cv ? '\n' + cvPlain(a.cv, getLang()) : ''].filter(Boolean).join('\n');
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
    // Telegram lets this form hand over 4 KB: the CV goes whole if it fits, then without its long parts, then not at all
    let data = JSON.stringify({ kind: 'apply', id: f.dataset.id, ...a }), cut = false;
    if (a.cv && bytes(data) > MAX.bytes) data = JSON.stringify({ kind: 'apply', id: f.dataset.id, ...a, cv: { ...a.cv, photo: undefined, summary: a.cv.summary.slice(0, 200), experience: a.cv.experience.map(e => ({ ...e, what: '' })), refs: [] } });
    if (a.cv && bytes(data) > MAX.bytes) { const { cv: _drop, ...rest } = a; data = JSON.stringify({ kind: 'apply', id: f.dataset.id, ...rest }); cut = true; }
    await toBot(data);
    ctx.toast(W[cut ? 'cvTooBig' : 'sent'][getLang() === 'en' ? 1 : 0]);
  },
};

// one more link box, up to five
export const jobActions = {
  'job-web-apply': () => { if (current) showIn(webApplyForm(current.data)); },
  'job-web-back': () => { if (current) showIn(jobPage(current.data)); },
  'job-web-retry': (_id, el) => { const box = el.closest('[data-job-view]'); delete box.dataset.mounted; box.innerHTML = `<p class="muted tg-wait">${J('loadingJob')}</p>`; mountJobView(box.parentElement); },
  'job-web-close': () => { const app = globalThis.Telegram?.WebApp; if (app?.close && app.platform && app.platform !== 'unknown') app.close(); else location.hash = '#/door/work'; },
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
