// Library and e-learning: PDF books and online courses.
// Screens are pure functions returning HTML strings (testable in Node); every user string goes through esc().
// The data layer adds these methods (demo: learn-demo.js, Supabase: learn-api.js):
//   learnInfo(postId) -> { kind:'book'|'course', free, signed_in, can_edit, can_read, enrolled, completed_at, reported,
//                         book:{id,name,size,mime,blocked}|null, cover:{id}|null,
//                         lessons:[{id,position,title,kind,minutes,free_preview,can_open,done,(editors: body,video_url,file_id,file_name)}],
//                         progress:{total,done,percent,minutes,next_lesson,enrolled,completed_at} } | null
//   fileUrl(fileId, {download}) -> short-lived URL     attachFile(postId, file, {role:'book'|'cover'|'lesson', rights}) -> fileId
//   reportFile(fileId, reason)   enrol(postId)   getLesson(lessonId)   markDone(lessonId, done) -> progress
//   addLesson(postId, o)   editLesson(lessonId, o)   reorderLessons(postId, ids)   deleteLesson(lessonId)
import { pdfReader, mountPdf } from './pdf-reader.js?v=25b9bb410e';
import { esc, getLang } from './i18n.js?v=25b9bb410e';

// ---------- strings (Amharic first; needs a native speaker's review like the rest) ----------
const S = {
  tenderDoc:     ['የጨረታ ሰነድ', 'Tender document'],
  tenderHint:    ['የጨረታ ሰነዱን (PDF) ያያይዙ፦ የገባ ማንኛውም ሰው እዚሁ ያነበዋል።', 'Attach the tender document (PDF): anyone signed in can read it here.'],
  book:          ['የPDF መጽሐፍ', 'PDF book'],
  free:          ['ነጻ', 'Free'],
  read:          ['አንብብ', 'Read'],
  openFile:      ['ክፈት / አውርድ', 'Open / download'],
  hideReader:    ['ዝጋ', 'Close'],
  viewerHint:    ['መጽሐፉ እዚህ ካልታየ «ክፈት / አውርድ»ን ይጫኑ።', 'If the book does not show here, use “Open / download”.'],
  signInRead:    ['ለማንበብ ይግቡ', 'Sign in to read'],
  lockedBook:    ['ይህን መጽሐፍ ለማንበብ ይግዙት። ክፍያዎ እንደተያዘ እዚሁ ይከፈታል።', 'Buy this book to read it. It opens here as soon as your payment is held.'],
  noPdfYet:      ['PDF ገና አልተጨመረም።', 'No PDF has been added yet.'],
  blocked:       ['ይህ ፋይል በቅጂ መብት ጥቆማ ምክንያት ተወግዷል።', 'This file was removed after a copyright report.'],
  replacePdf:    ['PDF ወይም ሽፋን ቀይር', 'Replace the PDF or cover'],
  pdfFile:       ['PDF ፋይል (እስከ 25 MB)', 'PDF file (up to 25 MB)'],
  coverFile:     ['የሽፋን ምስል (ካለ)', 'Cover image (optional)'],
  rights:        ['የዚህ ፋይል መብት ባለቤት ነኝ፣ ወይም በነጻ ለማጋራት የተፈቀደ ነው።', 'I own the rights to this file, or it is free to share.'],
  rightsNeeded:  ['መጽሐፉን ማጋራት እንደሚችሉ ያረጋግጡ።', 'Confirm that you may share this file.'],
  bookHint:      ['PDF ካያያዙ ነጻ ከሆነ ማንኛውም የገባ ሰው ያነበዋል፤ ዋጋ ካለው ገዢው ከከፈለ በኋላ ይከፈታል። ብዛት ባዶ ይተዉ።', 'Attach a PDF: if the price is empty it is free for anyone signed in; with a price it opens for each buyer after payment. Leave quantity empty.'],
  courseHint:    ['ከለጠፉ በኋላ ከልጥፉ ገጽ «ትምህርቶችን አስተካክል»ን ይጫኑ እና ክፍሎችን (ቪዲዮ፣ PDF ወይም ጽሑፍ) ይጨምሩ።', 'After publishing, open the post and choose “Edit lessons” to add lessons (video, PDF or text).'],
  tooBig:        ['ፋይሉ ከ25 MB ይበልጣል።', 'The file is larger than 25 MB.'],
  notPdf:        ['የPDF ፋይል ይምረጡ።', 'Choose a PDF file.'],
  notImage:      ['ሽፋኑ JPEG፣ PNG ወይም WebP ምስል መሆን አለበት።', 'The cover must be a JPEG, PNG or WebP image.'],
  emptyFile:     ['ፋይሉ ባዶ ነው።', 'The file is empty.'],
  uploaded:      ['ፋይሉ ተጭኗል', 'File uploaded'],
  uploadFailed:  ['ልጥፉ ታትሟል፣ ፋይሉ ግን አልተጫነም፦', 'The post is published but the file did not upload:'],
  report:        ['የቅጂ መብት ችግር ጠቁም', 'Report a copyright problem'],
  reportPh:      ['ምን ችግር አለ? (ለምሳሌ፦ መጽሐፉ የእኔ ነው፣ ያለፈቃድ ተለጥፏል)', 'What is wrong? (e.g. this is my book, posted without permission)'],
  reportSend:    ['ጥቆማ ላክ', 'Send report'],
  reportSent:    ['እናመሰግናለን — አስተዳዳሪ ይመለከተዋል።', 'Thank you — an admin will review it.'],
  reported:      ['ይህን ፋይል ጠቁመዋል።', 'You reported this file.'],
  course:        ['የትምህርቱ ክፍሎች', 'Course lessons'],
  lessonsN:      ['{n} ክፍሎች · {m} ደቂቃ', '{n} lessons · {m} min'],
  progress:      ['ከ{t} {d} ተጠናቅቋል · {p}%', '{d} of {t} done · {p}%'],
  start:         ['ጀምር', 'Start'],
  continue:      ['ቀጥል', 'Continue'],
  review:        ['እንደገና ተመልከት', 'Review'],
  enrol:         ['በነጻ ይመዝገቡ', 'Enrol for free'],
  enrolled:      ['ተመዝግበዋል', 'Enrolled'],
  signInLearn:   ['ለመማር ይግቡ', 'Sign in to learn'],
  lockedCourse:  ['ሁሉንም ክፍሎች ለመክፈት ኮርሱን ይግዙ። ክፍያዎ እንደተያዘ በራስ-ሰር ይመዘገባሉ። ነጻ ቅድመ-እይታዎች ለሁሉም ክፍት ናቸው።', 'Buy this course to open every lesson — you are enrolled as soon as your payment is held. Free previews are open to everyone.'],
  completed:     ['ኮርሱን ጨርሰዋል · {date}', 'Course completed · {date}'],
  completedNote: ['ይህ በNekir ላይ ትምህርቶቹን እንደጨረሱ የሚያሳይ መዝገብ ነው፤ የምስክር ወረቀት አይደለም።', 'This records that you finished the lessons on Nekir. It is not a certificate.'],
  completedNow:  ['እንኳን ደስ አለዎት! ኮርሱን ጨርሰዋል።', 'Well done — you finished the course!'],
  preview:       ['ነጻ ቅድመ-እይታ', 'Free preview'],
  locked:        ['ተቆልፏል', 'Locked'],
  doneMark:      ['ተጠናቅቋል', 'Done'],
  noLessons:     ['እስካሁን ምንም ክፍል የለም።', 'No lessons yet.'],
  editLessons:   ['ትምህርቶችን አስተካክል', 'Edit lessons'],
  kind_video:    ['ቪዲዮ', 'Video'],
  kind_pdf:      ['PDF', 'PDF'],
  kind_text:     ['ጽሑፍ', 'Text'],
  min:           ['ደቂቃ', 'min'],
  lessonN:       ['ክፍል {n} ከ{t}', 'Lesson {n} of {t}'],
  markDone:      ['እንደተጠናቀቀ ምልክት አድርግ', 'Mark as done'],
  markDoneNext:  ['ተጠናቅቋል — ቀጣዩ', 'Done — next lesson'],
  markUndone:    ['ምልክቱን አንሳ', 'Mark as not done'],
  prev:          ['ቀዳሚው', 'Previous'],
  next:          ['ቀጣዩ', 'Next'],
  backCourse:    ['ወደ ኮርሱ', 'Back to the course'],
  watchOn:       ['በ{site} ላይ ይመልከቱ', 'Watch on {site}'],
  videoNote:     ['ቪዲዮው የሚጫወተው ከ{site} ነው (ያለ መከታተያ ኩኪ)፤ ዳታ ይጠቀማል።', 'The video plays from {site} (no tracking cookies) and uses mobile data.'],
  badVideo:      ['የYouTube ወይም የVimeo ማስፈንጠሪያ ይጠቀሙ።', 'Use a YouTube or Vimeo link.'],
  needEnrol:     ['ይህን ክፍል ለመክፈት በኮርሱ ይመዝገቡ።', 'Enrol in this course to open this lesson.'],
  notEditor:     ['ክፍሎችን ማስተካከል የሚችለው የኮርሱ ባለቤት ብቻ ነው።', 'Only the course author can edit lessons.'],
  notCourse:     ['ይህ ልጥፍ ኮርስ አይደለም።', 'This post is not a course.'],
  addLesson:     ['ክፍል ጨምር', 'Add a lesson'],
  lessonTitle:   ['የክፍሉ ርዕስ', 'Lesson title'],
  lessonKind:    ['ዓይነት', 'Type'],
  videoUrl:      ['የYouTube ወይም Vimeo ማስፈንጠሪያ', 'YouTube or Vimeo link'],
  lessonPdf:     ['የክፍሉ PDF (እስከ 25 MB)', 'Lesson PDF (up to 25 MB)'],
  keepPdf:       ['አሁን ያለው፦ {name} — አዲስ ከመረጡ ይተካል', 'Current: {name} — choose a new file to replace it'],
  lessonBody:    ['የክፍሉ ጽሑፍ (ለቪዲዮ እና PDF ማስታወሻ)', 'Lesson text (notes for video and PDF)'],
  minutes:       ['የሚወስደው ደቂቃ', 'Minutes'],
  freePreview:   ['ነጻ ቅድመ-እይታ — ማንም ሊከፍተው ይችላል', 'Free preview — anyone can open it'],
  pdfRights:     ['የዚህ PDF መብት ባለቤት ነኝ፣ ወይም በነጻ ለማጋራት የተፈቀደ ነው።', 'I own the rights to this PDF, or it is free to share.'],
  save:          ['አስቀምጥ', 'Save'],
  saved:         ['ተቀምጧል', 'Saved'],
  edit:          ['አስተካክል', 'Edit'],
  del:           ['ሰርዝ', 'Delete'],
  confirmDel:    ['ይህ ክፍል ይሰረዝ?', 'Delete this lesson?'],
  up:            ['ወደ ላይ', 'Move up'],
  down:          ['ወደ ታች', 'Move down'],
  onlyFor:       ['ለ{k} ብቻ', 'for {k} only'],
  done:          ['ተከናውኗል', 'Done'],
  back:          ['ተመለስ', 'Back'],
  notFound:      ['አልተገኘም።', 'Not found.'],
  courseOf:      ['ኮርስ', 'Course'],
};
export const L = (k, vars = {}) => {
  const s = S[k] ? S[k][getLang() === 'en' ? 1 : 0] : k;
  return s.replace(/\{(\w+)\}/g, (_, v) => String(vars[v] ?? ''));
};

// ---------- shared rules ----------
export const COURSE_CATS = ['elearning', 'course-vocational', 'course-language'];
export const TENDER_CATS = ['tender-vehicles', 'tender-projects'];          // a tender carries its document as a PDF
export const learnKind = c => (c === 'books' || TENDER_CATS.includes(c) ? 'book' : COURSE_CATS.includes(c) ? 'course' : null);
export const MAX_BYTES = 25 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// The MIME type a file will be stored with (some phones send an empty type for PDFs).
export function fileMime(file, role) {
  const name = String(file?.name ?? '').toLowerCase();
  if (role === 'cover') return file?.type || (name.endsWith('.png') ? 'image/png' : name.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
  return file?.type || (name.endsWith('.pdf') ? 'application/pdf' : '');
}
// Throws a translated error if the file cannot be uploaded in that role.
export function checkFile(file, role) {
  if (!file) throw new Error(L(role === 'cover' ? 'notImage' : 'notPdf'));
  if (!(file.size > 0)) throw new Error(L('emptyFile'));
  if (file.size > MAX_BYTES) throw new Error(L('tooBig'));
  const mime = fileMime(file, role);
  if (role === 'cover' ? !IMAGE_TYPES.includes(mime) : mime !== 'application/pdf') throw new Error(L(role === 'cover' ? 'notImage' : 'notPdf'));
  return mime;
}

export function fmtSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

// YouTube / Vimeo link -> privacy-friendly embed address, or null. Built only from the video id.
export function toEmbed(url) {
  const s = String(url ?? '').trim();
  let m = s.match(/^https:\/\/(?:(?:www|m)\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})(?:[?&#/]|$)/);
  if (m) return { site: 'YouTube', embed: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0`, watch: `https://www.youtube.com/watch?v=${m[1]}` };
  m = s.match(/^https:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d{6,12})(?:[?#/]|$)/);
  if (m) return { site: 'Vimeo', embed: `https://player.vimeo.com/video/${m[1]}?dnt=1`, watch: `https://vimeo.com/${m[1]}` };
  return null;
}

const dateOnly = iso => (iso ? new Date(iso).toISOString().slice(0, 10) : '');
const n0 = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const has = (api, ...fns) => api && fns.every(f => typeof api[f] === 'function');
const back = (href, text = L('back')) => `<a class="small muted" href="${esc(href)}">← ${esc(text)}</a>`;
const kindLabel = k => L('kind_' + (['video', 'pdf', 'text'].includes(k) ? k : 'text'));

function progressBar(pr) {
  const pct = Math.min(100, Math.max(0, n0(pr?.percent)));
  return `<div class="learn-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${esc(pct)}" aria-label="${esc(L('progress', { d: n0(pr?.done), t: n0(pr?.total), p: pct }))}"><span style="width:${esc(pct)}%"></span></div>
    <p class="small muted">${esc(L('progress', { d: n0(pr?.done), t: n0(pr?.total), p: pct }))}</p>`;
}

// The PDF viewer: an in-page frame plus a way out (some phone browsers and Telegram on Android cannot show PDFs inline).
export function pdfViewer(url, title = '') {
  return `<div class="pdf-view stack">
    ${pdfReader(url, title || L('book'))}
  </div>`;
}

const rightsBox = (name, text) => `<label class="learn-check"><input type="checkbox" name="${esc(name)}" value="1"> <span>${esc(text)}</span></label>`;
const fileInput = (name, label, accept) => `<label>${esc(label)}<input type="file" name="${esc(name)}" accept="${esc(accept)}"></label>`;

// ---------- post page block ----------
export async function postExtras(api, p, me) {
  const kind = learnKind(p?.category);
  if (!kind || !has(api, 'learnInfo')) return '';
  let info;
  try { info = await api.learnInfo(p.id); } catch (e) { console.warn('learnInfo', e); return ''; }
  if (!info) return '';
  let cover = null;
  if (info.cover?.id && has(api, 'fileUrl')) cover = await api.fileUrl(info.cover.id).catch(() => null);
  return kind === 'book' ? bookBlock(p, info, me, cover) : courseBlock(p, info, me, cover);
}

function coverImg(cover) {
  return cover ? `<img class="learn-cover" src="${esc(cover)}" alt="" loading="lazy">` : `<div class="learn-cover ph" aria-hidden="true">📖</div>`;
}

function bookBlock(p, info, me, cover) {
  const b = info.book;
  const mine = !!info.can_edit;
  if (!b && !mine && !cover) return '';
  let body = '';
  if (!b) body = `<p class="small muted">${esc(L('noPdfYet'))}</p>`;
  else if (b.blocked && !mine) body = `<p class="small warn-text">${esc(L('blocked'))}</p>`;
  else if (info.can_read) {
    body = `<div class="row wrap">
        <button class="btn primary inline" type="button" data-action="read-file" data-id="${esc(b.id)}" data-title="${esc(b.id)}">${esc(L('read'))}</button>
        <button class="btn ghost inline" type="button" data-action="open-file" data-id="${esc(b.id)}">${esc(L('openFile'))}</button>
      </div>
      ${b.blocked ? `<p class="small warn-text">${esc(L('blocked'))}</p>` : ''}
      <div data-reader></div>`;
  } else if (!me) body = `<a class="btn primary" href="#/signin">${esc(L('signInRead'))}</a>`;
  else body = `<p class="small">${esc(L('lockedBook'))}</p>`;

  const editor = mine ? `<details class="card flat"><summary>${esc(L('replacePdf'))}</summary>
      <form class="stack" style="margin-top:12px" data-form="book-file" data-post="${esc(p.id)}">
        ${fileInput('pdf', L('pdfFile'), 'application/pdf,.pdf')}
        ${fileInput('cover', L('coverFile'), 'image/jpeg,image/png,image/webp')}
        ${rightsBox('rights', L('rights'))}
        <button class="btn" type="submit">${esc(L('save'))}</button>
      </form></details>` : '';
  const report = b && me && !mine && !b.blocked
    ? (info.reported ? `<p class="small muted">${esc(L('reported'))}</p>`
      : `<details class="card flat"><summary class="small">${esc(L('report'))}</summary>
        <form class="stack" style="margin-top:12px" data-form="file-report" data-file="${esc(b.id)}">
          <textarea name="reason" minlength="3" maxlength="1000" required placeholder="${esc(L('reportPh'))}" aria-label="${esc(L('report'))}"></textarea>
          <button class="btn" type="submit">${esc(L('reportSend'))}</button>
        </form></details>`) : '';

  return `<section class="card learn learn-book stack" data-reader-wrap>
    <div class="learn-head">
      ${coverImg(cover)}
      <div class="grow stack-sm">
        <h2>${esc(L(TENDER_CATS.includes(p?.category) ? 'tenderDoc' : 'book'))}</h2>
        ${b ? `<div class="small muted learn-file">${esc(b.name)}${fmtSize(b.size) ? ' · ' + esc(fmtSize(b.size)) : ''}</div>` : ''}
        ${info.free ? `<span class="badge ok">${esc(L('free'))}</span>` : ''}
      </div>
    </div>
    ${body}
  </section>${editor}${report}`;
}

function courseBlock(p, info, me, cover) {
  const ls = Array.isArray(info.lessons) ? info.lessons : [];
  const pr = info.progress ?? {};
  const mins = n0(pr.minutes) || ls.reduce((a, l) => a + n0(l.minutes), 0);
  const href = id => `#/lesson/${encodeURIComponent(p.id)}?l=${encodeURIComponent(id)}`;
  const next = pr.next_lesson ?? ls[0]?.id;
  const showProgress = (info.enrolled || n0(pr.done) > 0) && ls.length > 0;

  let cta = '';
  if (info.can_read && ls.length && next) {
    const label = info.completed_at ? L('review') : n0(pr.done) > 0 ? L('continue') : L('start');
    cta = `<a class="btn primary" href="${esc(href(next))}">${esc(label)}</a>`;
    if (!info.enrolled && !info.can_edit && info.free && me) cta += `<button class="btn" type="button" data-action="enrol" data-id="${esc(p.id)}">${esc(L('enrol'))}</button>`;
  } else if (!me) cta = `<a class="btn primary" href="#/signin">${esc(L('signInLearn'))}</a>`;
  else if (info.free && !info.enrolled && !info.can_edit) cta = `<button class="btn primary" type="button" data-action="enrol" data-id="${esc(p.id)}">${esc(L('enrol'))}</button>`;
  else if (!info.can_read) cta = `<p class="small">${esc(L('lockedCourse'))}</p>`;

  const list = ls.length ? `<ol class="lesson-list">${ls.map((l, i) => {
    const tag = l.done ? `<span class="badge ok">✓ ${esc(L('doneMark'))}</span>`
      : !l.can_open ? `<span class="badge">🔒 ${esc(L('locked'))}</span>`
      : l.free_preview && !info.can_read ? `<span class="badge">${esc(L('preview'))}</span>` : '';
    const inner = `<span class="lesson-n">${esc(i + 1)}</span>
      <span class="grow lesson-t"><span class="lesson-title">${esc(l.title)}</span>
        <span class="small muted">${esc(kindLabel(l.kind))}${n0(l.minutes) ? ' · ' + esc(n0(l.minutes)) + ' ' + esc(L('min')) : ''}</span></span>${tag}`;
    return `<li>${l.can_open ? `<a class="lesson-row${l.done ? ' done' : ''}" href="${esc(href(l.id))}">${inner}</a>` : `<div class="lesson-row locked">${inner}</div>`}</li>`;
  }).join('')}</ol>` : `<p class="small muted">${esc(L('noLessons'))}</p>`;

  return `<section class="card learn learn-course stack">
    <div class="learn-head">
      ${cover ? coverImg(cover) : ''}
      <div class="grow stack-sm">
        <h2>${esc(L('course'))}</h2>
        <div class="small muted">${esc(L('lessonsN', { n: ls.length, m: mins }))}</div>
        <div class="row wrap">${info.free ? `<span class="badge ok">${esc(L('free'))}</span>` : ''}${info.enrolled ? `<span class="badge">${esc(L('enrolled'))}</span>` : ''}</div>
      </div>
    </div>
    ${showProgress ? progressBar(pr) : ''}
    ${info.completed_at ? `<div class="learn-done"><b>✦ ${esc(L('completed', { date: dateOnly(info.completed_at) }))}</b><p class="small muted">${esc(L('completedNote'))}</p></div>` : ''}
    ${cta ? `<div class="stack">${cta}</div>` : ''}
    ${list}
    ${info.can_edit ? `<a class="btn ghost" href="#/lessons/${esc(encodeURIComponent(p.id))}">${esc(L('editLessons'))}</a>` : ''}
  </section>`;
}

// ---------- one lesson: #/lesson/<courseId>?l=<lessonId> ----------
export async function lessonScreen(api, courseId, lessonId) {
  const notFound = `<div class="stack">${back('#/')}<div class="empty"><p>${esc(L('notFound'))}</p></div></div>`;
  if (!has(api, 'learnInfo', 'getLesson', 'getPost')) return notFound;
  const [p, info] = await Promise.all([api.getPost(courseId).catch(() => null), api.learnInfo(courseId).catch(() => null)]);
  if (!p || !info || info.kind !== 'course') return notFound;
  const ls = Array.isArray(info.lessons) ? info.lessons : [];
  const id = lessonId || info.progress?.next_lesson || ls[0]?.id;
  const idx = ls.findIndex(l => l.id === id);
  if (idx < 0) return notFound;
  const courseHref = `#/post/${encodeURIComponent(p.id)}`;
  const href = lid => `#/lesson/${encodeURIComponent(p.id)}?l=${encodeURIComponent(lid)}`;
  const prev = ls[idx - 1], next = ls[idx + 1];
  const head = `${back(courseHref, L('backCourse'))}
    <p class="small muted">${esc(L('courseOf'))}: ${esc(p.title)} · ${esc(L('lessonN', { n: idx + 1, t: ls.length }))}</p>`;

  let lesson;
  try { lesson = await api.getLesson(id); } catch (e) {
    return `<div class="stack">${head}<h1>${esc(ls[idx].title)}</h1>
      <div class="card flat stack"><p>🔒 ${esc(e?.message || L('needEnrol'))}</p><a class="btn primary" href="${esc(courseHref)}">${esc(L('backCourse'))}</a></div></div>`;
  }

  let content = '';
  if (lesson.kind === 'video') {
    const v = toEmbed(lesson.video_url);
    content = v ? `<div class="video-frame"><iframe src="${esc(v.embed)}" title="${esc(lesson.title)}" loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <p class="small muted">${esc(L('videoNote', { site: v.site === 'YouTube' ? 'youtube-nocookie.com' : 'player.vimeo.com' }))}
        <button class="linkish" type="button" data-action="open-url" data-url="${esc(v.watch)}">${esc(L('watchOn', { site: v.site }))}</button></p>`
      : `<p class="small warn-text">${esc(L('badVideo'))}</p>`;
  } else if (lesson.kind === 'pdf' && lesson.file_id) {
    const url = has(api, 'fileUrl') ? await api.fileUrl(lesson.file_id).catch(() => null) : null;
    content = `<div class="stack" data-reader-wrap>${url ? pdfViewer(url, lesson.title) : ''}
      <button class="btn ghost inline" type="button" data-action="open-file" data-id="${esc(lesson.file_id)}">${esc(L('openFile'))}${lesson.file_name ? ' · ' + esc(lesson.file_name) : ''}</button></div>`;
  }
  const text = lesson.body ? `<div class="lesson-text">${esc(lesson.body)}</div>` : '';
  const doneBtn = lesson.done
    ? `<button class="btn" type="button" data-action="lesson-undone" data-id="${esc(lesson.id)}">✓ ${esc(L('markUndone'))}</button>`
    : `<button class="btn primary" type="button" data-action="lesson-done" data-id="${esc(lesson.id)}" data-course="${esc(p.id)}"${next ? ` data-next="${esc(next.id)}"` : ''}>${esc(next ? L('markDoneNext') : L('markDone'))}</button>`;
  const canTrack = info.signed_in !== false;

  return `<article class="stack-lg learn-lesson">
    <div class="stack">${head}
      <h1>${esc(lesson.title)}</h1>
      <div class="row wrap small muted"><span class="badge">${esc(kindLabel(lesson.kind))}</span>${n0(lesson.minutes) ? `<span>${esc(n0(lesson.minutes))} ${esc(L('min'))}</span>` : ''}
        ${lesson.free_preview ? `<span class="badge">${esc(L('preview'))}</span>` : ''}</div>
    </div>
    ${content}${text}
    ${canTrack ? doneBtn : ''}
    ${info.progress && (info.enrolled || n0(info.progress.done) > 0) ? progressBar(info.progress) : ''}
    <nav class="lesson-nav row between">
      ${prev && prev.can_open ? `<a class="btn ghost inline" href="${esc(href(prev.id))}">← ${esc(L('prev'))}</a>` : '<span></span>'}
      ${next && next.can_open ? `<a class="btn ghost inline" href="${esc(href(next.id))}">${esc(L('next'))} →</a>` : '<span></span>'}
    </nav>
  </article>`;
}

// ---------- lesson editor: #/lessons/<courseId> ----------
function lessonFields(l = {}, withRights = true) {
  const kind = l.kind ?? 'text';
  return `<label>${esc(L('lessonTitle'))}<input name="title" type="text" minlength="2" maxlength="140" required value="${esc(l.title ?? '')}"></label>
    <label>${esc(L('lessonKind'))}<select name="kind">${['text', 'video', 'pdf'].map(k => `<option value="${k}" ${k === kind ? 'selected' : ''}>${esc(kindLabel(k))}</option>`).join('')}</select></label>
    <label class="f-video">${esc(L('videoUrl'))} <span class="small muted">(${esc(L('onlyFor', { k: kindLabel('video') }))})</span>
      <input name="video_url" type="url" inputmode="url" maxlength="300" placeholder="https://www.youtube.com/watch?v=…" value="${esc(l.video_url ?? '')}"></label>
    <div class="f-pdf stack">
      <label>${esc(L('lessonPdf'))} <span class="small muted">(${esc(L('onlyFor', { k: kindLabel('pdf') }))})</span><input type="file" name="pdf" accept="application/pdf,.pdf"></label>
      ${l.file_name ? `<p class="small muted">${esc(L('keepPdf', { name: l.file_name }))}</p>` : ''}
      ${withRights ? rightsBox('rights', L('pdfRights')) : ''}
    </div>
    <label>${esc(L('lessonBody'))}<textarea name="body" maxlength="20000" rows="6">${esc(l.body ?? '')}</textarea></label>
    <div class="seg">
      <label>${esc(L('minutes'))}<input name="minutes" type="number" min="0" max="600" inputmode="numeric" value="${esc(l.minutes ?? '')}"></label>
      <label class="learn-check"><input type="checkbox" name="free_preview" value="1" ${l.free_preview ? 'checked' : ''}> <span>${esc(L('freePreview'))}</span></label>
    </div>`;
}

export async function lessonEditor(api, courseId) {
  if (!has(api, 'learnInfo', 'getPost')) return `<div class="stack">${back('#/')}<div class="empty"><p>${esc(L('notFound'))}</p></div></div>`;
  const [p, info] = await Promise.all([api.getPost(courseId).catch(() => null), api.learnInfo(courseId).catch(() => null)]);
  if (!p) return `<div class="stack">${back('#/')}<div class="empty"><p>${esc(L('notFound'))}</p></div></div>`;
  const courseHref = `#/post/${encodeURIComponent(p.id)}`;
  if (!info || info.kind !== 'course') return `<div class="stack">${back(courseHref)}<div class="empty"><p>${esc(L('notCourse'))}</p></div></div>`;
  if (!info.can_edit) return `<div class="stack">${back(courseHref)}<div class="empty"><p>${esc(L('notEditor'))}</p></div></div>`;
  const ls = Array.isArray(info.lessons) ? info.lessons : [];
  const order = ls.map(l => l.id).join(',');
  return `<div class="stack-lg learn-editor">
    <div class="stack">${back(courseHref, L('backCourse'))}<h1>${esc(L('editLessons'))}</h1><p class="muted">${esc(p.title)}</p></div>
    ${ls.length ? `<ol class="stack lesson-edit-list">${ls.map((l, i) => `<li class="card flat stack">
      <div class="row between"><span class="lesson-n">${esc(i + 1)}</span>
        <span class="grow"><b>${esc(l.title)}</b><br><span class="small muted">${esc(kindLabel(l.kind))}${n0(l.minutes) ? ' · ' + esc(n0(l.minutes)) + ' ' + esc(L('min')) : ''}${l.free_preview ? ' · ' + esc(L('preview')) : ''}</span></span></div>
      <div class="row wrap">
        <button class="btn ghost inline" type="button" data-action="lesson-up" data-id="${esc(l.id)}" data-post="${esc(p.id)}" data-order="${esc(order)}" ${i === 0 ? 'disabled' : ''} aria-label="${esc(L('up'))}">↑</button>
        <button class="btn ghost inline" type="button" data-action="lesson-down" data-id="${esc(l.id)}" data-post="${esc(p.id)}" data-order="${esc(order)}" ${i === ls.length - 1 ? 'disabled' : ''} aria-label="${esc(L('down'))}">↓</button>
        <button class="btn danger inline" type="button" data-action="lesson-delete" data-id="${esc(l.id)}">${esc(L('del'))}</button>
      </div>
      <details><summary>${esc(L('edit'))}</summary>
        <form class="stack lesson-form" style="margin-top:12px" data-form="lesson-edit" data-lesson="${esc(l.id)}" data-post="${esc(p.id)}">
          ${lessonFields(l)}
          <button class="btn primary" type="submit">${esc(L('save'))}</button>
        </form></details>
    </li>`).join('')}</ol>` : `<p class="muted">${esc(L('noLessons'))}</p>`}
    <section class="card stack">
      <h2>${esc(L('addLesson'))}</h2>
      <form class="stack lesson-form" data-form="lesson-add" data-post="${esc(p.id)}">
        ${lessonFields()}
        <button class="btn primary" type="submit">${esc(L('addLesson'))}</button>
      </form>
    </section>
  </div>`;
}

// ---------- new post form ----------
// Rendered inside the new-post form; shown only while a matching category is selected.
export function newPostExtras(category = '') {
  const kind = learnKind(category);
  const tender = TENDER_CATS.includes(category);
  return `<div class="card flat stack learn-extras" data-learn-extras data-for="books ${TENDER_CATS.join(' ')}" ${kind === 'book' ? '' : 'hidden'}>
      <p class="small muted" data-learn-extras data-for="books" ${tender ? 'hidden' : ''}>${esc(L('bookHint'))}</p>
      <p class="small muted" data-learn-extras data-for="${TENDER_CATS.join(' ')}" ${tender ? '' : 'hidden'}>${esc(L('tenderHint'))}</p>
      ${fileInput('learn_pdf', L('pdfFile'), 'application/pdf,.pdf')}
      <div data-learn-extras data-for="books" ${tender ? 'hidden' : ''}>${fileInput('learn_cover', L('coverFile'), 'image/jpeg,image/png,image/webp')}</div>
      ${rightsBox('learn_rights', L('rights'))}
    </div>
    <div class="card flat learn-extras" data-learn-extras data-for="${esc(COURSE_CATS.join(' '))}" ${kind === 'course' ? '' : 'hidden'}>
      <p class="small muted">${esc(L('courseHint'))}</p>
    </div>`;
}

const el = (f, name) => f?.elements?.[name] ?? f?.[name] ?? null;
const valOf = (f, name) => String(el(f, name)?.value ?? '').trim();
const checked = (f, name) => !!el(f, name)?.checked;
const fileOf = (f, name) => el(f, name)?.files?.[0] ?? null;

// Call before api.createPost: throws if the chosen files cannot be uploaded.
export function checkNewPost(f) {
  if (learnKind(valOf(f, 'category')) !== 'book') return;
  const pdf = fileOf(f, 'learn_pdf'), cover = fileOf(f, 'learn_cover');
  if (pdf) { checkFile(pdf, 'book'); if (!checked(f, 'learn_rights')) throw new Error(L('rightsNeeded')); }
  if (cover) checkFile(cover, 'cover');
}

// Call after api.createPost. Never throws: returns null, or a message to show if an upload failed.
export async function afterCreatePost(api, postId, f) {
  if (learnKind(valOf(f, 'category')) !== 'book' || !has(api, 'attachFile')) return null;
  const pdf = fileOf(f, 'learn_pdf'), cover = fileOf(f, 'learn_cover');
  try {
    if (pdf) await api.attachFile(postId, pdf, { role: 'book', rights: checked(f, 'learn_rights') });
    if (cover) await api.attachFile(postId, cover, { role: 'cover', rights: false });
    return null;
  } catch (e) { return `${L('uploadFailed')} ${e?.message ?? ''}`.trim(); }
}

// Show the extras for the selected category (bindLearn wires this to the category <select>).
export function toggleExtras(form) {
  const cat = valOf(form, 'category');
  for (const box of form?.querySelectorAll?.('[data-learn-extras]') ?? []) box.hidden = !String(box.dataset.for).split(' ').includes(cat);
}

// ---------- form and button handlers (main.js style; ctx = { api, toast, go, route }) ----------
function readLesson(f) {
  return { title: valOf(f, 'title'), kind: valOf(f, 'kind') || 'text', video_url: valOf(f, 'video_url') || null,
           body: String(el(f, 'body')?.value ?? '').trim() || null,
           minutes: valOf(f, 'minutes') === '' ? 0 : Math.round(Number(valOf(f, 'minutes'))) || 0,
           free_preview: checked(f, 'free_preview') };
}
async function uploadLessonPdf(api, postId, f, required) {
  const pdf = fileOf(f, 'pdf');
  if (!pdf) { if (required) throw new Error(L('notPdf')); return null; }
  checkFile(pdf, 'lesson');
  if (!checked(f, 'rights')) throw new Error(L('rightsNeeded'));
  return api.attachFile(postId, pdf, { role: 'lesson', rights: true });
}
function openExternal(url) {
  if (!/^(https?:|blob:|data:application\/pdf)/.test(String(url))) return;
  const tg = globalThis.Telegram?.WebApp;
  if (tg?.openLink && /^https?:/.test(url)) tg.openLink(url);
  else globalThis.open?.(url, '_blank', 'noopener');
}

export const learnForms = {
  'book-file': async (f, { api, toast, route }) => {
    const pdf = fileOf(f, 'pdf'), cover = fileOf(f, 'cover');
    if (pdf) { checkFile(pdf, 'book'); if (!checked(f, 'rights')) throw new Error(L('rightsNeeded')); }
    if (cover) checkFile(cover, 'cover');
    if (pdf) await api.attachFile(f.dataset.post, pdf, { role: 'book', rights: true });
    if (cover) await api.attachFile(f.dataset.post, cover, { role: 'cover', rights: false });
    if (pdf || cover) toast?.(L('uploaded'));
    route?.();
  },
  'file-report': async (f, { api, toast, route }) => {
    await api.reportFile(f.dataset.file, valOf(f, 'reason'));
    toast?.(L('reportSent')); route?.();
  },
  'lesson-add': async (f, { api, toast, route }) => {
    const o = readLesson(f);
    if (o.kind === 'video' && !toEmbed(o.video_url)) throw new Error(L('badVideo'));
    if (o.kind === 'pdf') o.file_id = await uploadLessonPdf(api, f.dataset.post, f, true);
    await api.addLesson(f.dataset.post, o);
    toast?.(L('saved')); route?.();
  },
  'lesson-edit': async (f, { api, toast, route }) => {
    const o = readLesson(f);
    if (o.kind === 'video' && !toEmbed(o.video_url)) throw new Error(L('badVideo'));
    if (o.kind === 'pdf') { const fid = await uploadLessonPdf(api, f.dataset.post, f, false); if (fid) o.file_id = fid; }
    await api.editLesson(f.dataset.lesson, o);
    toast?.(L('saved')); route?.();
  },
};

export const learnActions = {
  'read-file': async (id, el, { api }) => {
    const url = await api.fileUrl(id);
    const tg = globalThis.Telegram?.WebApp;
    const box = el?.closest?.('[data-reader-wrap]')?.querySelector('[data-reader]');
    if (!box) { openExternal(url); return; }
    box.innerHTML = pdfViewer(url, el?.dataset?.title ?? '');
    mountPdf(box);                                  // the in-app reader (pdf-reader.js)
    box.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  },
  'open-file': async (id, _el, { api }) => openExternal(await api.fileUrl(id, { download: true })),
  'open-url': async (_id, el) => { const u = el?.dataset?.url ?? ''; if (toEmbed(u)) openExternal(u); },
  enrol: async (id, _el, { api, toast, route }) => { await api.enrol(id); toast?.(L('enrolled')); route?.(); },
  'lesson-done': async (id, el, { api, toast, go, route }) => {
    const pr = await api.markDone(id, true);
    if (pr?.completed_now) toast?.(L('completedNow')); else toast?.(L('done'));
    const next = el?.dataset?.next, course = el?.dataset?.course;
    if (next && course) go?.(`#/lesson/${encodeURIComponent(course)}?l=${encodeURIComponent(next)}`);
    else if (pr?.completed_now && course) go?.(`#/post/${encodeURIComponent(course)}`);
    else route?.();
  },
  'lesson-undone': async (id, _el, { api, route }) => { await api.markDone(id, false); route?.(); },
  'lesson-up': async (id, el, ctx) => moveLesson(id, el, -1, ctx),
  'lesson-down': async (id, el, ctx) => moveLesson(id, el, 1, ctx),
  'lesson-delete': async (id, _el, { api, toast, route }) => {
    if (typeof globalThis.confirm === 'function' && !globalThis.confirm(L('confirmDel'))) return;
    await api.deleteLesson(id); toast?.(L('done')); route?.();
  },
};
async function moveLesson(id, el, dir, { api, route }) {
  const ids = String(el?.dataset?.order ?? '').split(',').filter(Boolean);
  const i = ids.indexOf(id), j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await api.reorderLessons(el.dataset.post, ids);
  route?.();
}

// One line in main.js: bindLearn(forms, actions, ctx). ctx is read when a handler runs,
// so it can be an object with a getter for the api created later: { get api() { return api; }, toast, go, route }.
export function bindLearn(forms, actions, ctx, doc = globalThis.document) {
  for (const [k, fn] of Object.entries(learnForms)) forms[k] = f => fn(f, ctx);
  for (const [k, fn] of Object.entries(learnActions)) actions[k] = (id, el) => fn(id, el, ctx);
  doc?.addEventListener?.('change', e => {
    const t = e.target;
    if (t?.matches?.('form[data-form="post"] select[name="category"]')) toggleExtras(t.form);
  });
}
