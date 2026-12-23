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
import { pdfReader, mountPdf } from './pdf-reader.js?v=b731c2e4cc';
import { esc, getLang } from './i18n.js?v=b731c2e4cc';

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
  // my learning
  myLearning:    ['የእኔ ትምህርት', 'My learning'],
  myLearningGo:  ['የእኔ ትምህርት →', 'My learning →'],
  continueWhere: ['ካቆሙበት ይቀጥሉ', 'Continue where you left off'],
  lastLesson:    ['ክፍል {n} ከ{t}፦ {title}', 'Lesson {n} of {t}: {title}'],
  myCourses:     ['የተመዘገቡባቸው ኮርሶች', 'Your courses'],
  myBooks:       ['የእርስዎ መጻሕፍት', 'Your books'],
  noCourses:     ['እስካሁን በምንም ኮርስ አልተመዘገቡም።', 'You have not enrolled in a course yet.'],
  noBooks:       ['እስካሁን መጽሐፍ የለዎትም። የገዙትና ማንበብ የጀመሩት መጽሐፍ እዚህ ይታያል።', 'No books yet. Books you buy or start reading show up here.'],
  findCourses:   ['ኮርሶችን ይመልከቱ', 'Browse courses'],
  findBooks:     ['መጻሕፍትን ይመልከቱ', 'Browse books'],
  bought:        ['የተገዛ', 'Bought'],
  signInMine:    ['ትምህርትዎን ለማየት ይግቡ', 'Sign in to see your learning'],
  signIn:        ['ይግቡ', 'Sign in'],
  // quizzes
  kind_quiz:     ['ፈተና', 'Quiz'],
  quizField:     ['ጥያቄዎቹ እና መልሶቹ', 'Questions and answers'],
  quizHelp:      ['ጥያቄውን በአንድ መስመር ይጻፉ፤ ከሥሩ እያንዳንዱን መልስ በ«-» ይጀምሩ፤ ትክክለኛውን መልስ ግን በ«*» ይጀምሩ። ጥያቄዎችን በባዶ መስመር ይለዩ።',
                  'Write the question on one line. Below it, start each answer with "-", and start the correct answer with "*" instead. Leave an empty line between questions.'],
  quizPh:        ['ዕለታዊ ሽያጭ መቼ ይጻፋል?\n* በዚያው ቀን\n- በሳምንቱ መጨረሻ', 'When do you write down a sale?\n* The same day\n- At the end of the week'],
  passMark:      ['ማለፊያ ነጥብ (%)', 'Pass mark (%)'],
  quizEmpty:     ['ቢያንስ አንድ ጥያቄ ይጻፉ።', 'Write at least one question.'],
  quizTooMany:   ['አንድ ፈተና ከ50 ጥያቄ በላይ ሊኖረው አይችልም።', 'A quiz can have at most 50 questions.'],
  quizNoQ:       ['መልስ ከጥያቄው በፊት ተጽፏል፤ መጀመሪያ ጥያቄውን ይጻፉ።', 'An answer comes before its question: write the question first.'],
  quizOptions:   ['ጥያቄ {n}፦ ከ2 እስከ 6 መልሶች ይጻፉ።', 'Question {n}: give 2 to 6 answers.'],
  quizOneRight:  ['ጥያቄ {n}፦ አንዱን ትክክለኛ መልስ በ«*» ምልክት ያድርጉ።', 'Question {n}: mark exactly one correct answer with "*".'],
  quizLong:      ['ጥያቄ {n}፦ ጽሑፉ በጣም ረጅም ነው።', 'Question {n}: the text is too long.'],
  passRange:     ['የማለፊያ ነጥብ ከ1 እስከ 100 መሆን አለበት።', 'The pass mark must be between 1 and 100.'],
  quizIntro:     ['{n} ጥያቄዎች · ለማለፍ {p}% ያስፈልጋል', '{n} questions · {p}% to pass'],
  quizQ:         ['ጥያቄ {n}', 'Question {n}'],
  quizSend:      ['መልሶችን ላክ', 'Submit answers'],
  answerAll:     ['እባክዎ ሁሉንም ጥያቄዎች ይመልሱ።', 'Please answer every question.'],
  quizPassed:    ['አልፈዋል፦ {s} ከ{t} ትክክል ({p}%)', 'Passed: {s} of {t} right ({p}%)'],
  quizFailed:    ['አላለፉም፦ {s} ከ{t} ትክክል ({p}%)። ክፍሎቹን እንደገና አይተው ይሞክሩ።', 'Not passed: {s} of {t} right ({p}%). Look at the lessons again and try once more.'],
  quizWrong:     ['እንደገና ሊያዩዋቸው የሚገቡ ጥያቄዎች፦ {list}', 'Questions to look at again: {list}'],
  quizNote:      ['ፈተናውን ሲያልፉ ክፍሉ እንደተጠናቀቀ ይመዘገባል። ኮርሱን ለመጨረስ ሁሉንም ፈተናዎች ማለፍ ያስፈልጋል።', 'Passing the quiz marks this lesson done. To finish the course you need to pass every quiz.'],
  needPass:      ['ይህን ክፍል ለመጨረስ ፈተናውን ያልፉ።', 'Pass the quiz to finish this lesson.'],
  // reviews
  reviews:       ['የተማሪዎች አስተያየት', 'Reviews'],
  avgStars:      ['{a} ከ5 · {n} አስተያየቶች', '{a} out of 5 · {n} reviews'],
  starsOf:       ['{n} ከ5 ኮከብ', '{n} out of 5 stars'],
  noReviews:     ['እስካሁን አስተያየት የለም።', 'No reviews yet.'],
  yourReview:    ['የእርስዎ አስተያየት', 'Your review'],
  starsLabel:    ['ኮከብ ይስጡ (1 ዝቅተኛ፣ 5 ከፍተኛ)', 'Your rating (1 low, 5 high)'],
  commentLabel:  ['አስተያየት (ካለ)', 'Comment (optional)'],
  reviewSend:    ['አስተያየቱን ላክ', 'Post review'],
  reviewUpdate:  ['አስተያየቱን አድስ', 'Update review'],
  reviewSaved:   ['አስተያየትዎ ተቀምጧል', 'Your review is saved'],
  reviewWho:     ['አስተያየት መስጠት የሚችሉት በኮርሱ የተመዘገቡ ተማሪዎች ናቸው።', 'Learners enrolled in this course can leave a review.'],
  badStars:      ['ከ1 እስከ 5 ኮከብ ይምረጡ።', 'Choose 1 to 5 stars.'],
  longComment:   ['አስተያየቱ ከ1000 ፊደል መብለጥ የለበትም።', 'The comment must be 1000 characters or fewer.'],
  noSelfReview:  ['በራስዎ ኮርስ ላይ አስተያየት መስጠት አይችሉም።', 'You cannot review your own course.'],
  // questions and answers
  qa:            ['ጥያቄና መልስ', 'Questions and answers'],
  noQs:          ['እስካሁን ጥያቄ የለም።', 'No questions yet.'],
  ask:           ['ጥያቄ ይጠይቁ', 'Ask a question'],
  askPh:         ['ስለዚህ ኮርስ ምን ማወቅ ይፈልጋሉ?', 'What would you like to know about this course?'],
  askSend:       ['ጥያቄውን ላክ', 'Send question'],
  asked:         ['ጥያቄዎ ተልኳል፤ የኮርሱ ባለቤት ይመልሳል።', 'Question sent. The course author will answer it.'],
  authorAnswer:  ['የኮርሱ ባለቤት መልስ', 'Answer from the author'],
  waiting:       ['መልስ በመጠበቅ ላይ', 'Waiting for an answer'],
  answerLabel:   ['መልስዎ', 'Your answer'],
  answerSend:    ['መልሱን ላክ', 'Send answer'],
  answered:      ['መልሱ ተልኳል', 'Answer sent'],
  badQuestion:   ['ጥያቄው ከ5 እስከ 500 ፊደል መሆን አለበት።', 'The question must be 5 to 500 characters.'],
  badAnswer:     ['መልሱ ከ2 እስከ 1000 ፊደል መሆን አለበት።', 'The answer must be 2 to 1000 characters.'],
  onlyAuthorAns: ['መመለስ የሚችለው የኮርሱ ባለቤት ብቻ ነው።', 'Only the course author can answer.'],
  signInAsk:     ['ጥያቄ ለመጠየቅ ይግቡ', 'Sign in to ask a question'],
  // keeping reviews and questions clean
  modMore:       ['ተጨማሪ', 'More'],
  modDelete:     ['ሰርዝ', 'Delete'],
  modHide:       ['ደብቅ', 'Hide'],
  modRemove:     ['አንሳ (አስተዳዳሪ)', 'Remove (admin)'],
  modReport:     ['ሪፖርት አድርግ', 'Report'],
  modWhy:        ['ምክንያት', 'Reason'],
  fr_rude:       ['ስድብ ወይም ጥላቻ', 'Rude or hateful'],
  fr_spam:       ['ማስታወቂያ ወይም ከርዕሱ ውጭ', 'Advertising or off the subject'],
  fr_false:      ['ሐሰት ወይም አሳሳች', 'False or misleading'],
  fr_other:      ['ሌላ', 'Something else'],
  modSureDel:    ['ይሰረዝ? መመለስ አይቻልም።', 'Delete it? This cannot be undone.'],
  modSureHide:   ['ይደበቅ? ከዝርዝሩ ይወጣል።', 'Hide it? It leaves the list.'],
  modDeleted:    ['ተሰርዟል', 'Deleted'],
  modHidden:     ['ተደብቋል', 'Hidden'],
  modReported:   ['ሪፖርትዎ ደርሷል። እናመሰግናለን።', 'Thank you. Your report was received.'],
  modAutoHidden: ['ሪፖርትዎ ደርሷል። ብዙ ሰዎች ስላመለከቱ አስተዳዳሪ እስኪያይ ተደብቋል።', 'Thank you. Several people reported it, so it is hidden until an admin looks.'],
  modYoursHidden:['አስተያየትዎ ከሪፖርቶች በኋላ ተደብቋል፤ አስተዳዳሪ እያየው ነው።', 'Your review is hidden after reports while an admin looks at it.'],
  modSelfReport: ['የራስዎን ሪፖርት ማድረግ አይችሉም።', 'You cannot report what you wrote.'],
  modNotAllowed: ['ይህን ማድረግ አይችሉም።', 'You cannot do that.'],
  modTooMany:    ['ዛሬ ብዙ ሪፖርት አድርገዋል፤ ነገ ይሞክሩ።', 'Too many reports today; try again tomorrow.'],
};
export const FLAG_REASONS = ['rude', 'spam', 'false', 'other'];
// What the reader may do with one review or question: the writer deletes, the course author hides a question,
// an admin removes anything, everyone else signed in reports it.
export function modTools(kind, x, { me, author = false } = {}) {
  if (!me || !x?.id) return '';
  const b = (act, word) => `<button class="btn inline" type="button" data-action="${act}" data-id="${esc(x.id)}" data-kind="${esc(kind)}">${esc(L(word))}</button>`;
  const parts = [];
  if (x.own) parts.push(b('course-item-delete', 'modDelete'));
  else {
    if (me.admin) parts.push(b('course-item-remove', 'modRemove'));
    else if (author && kind === 'question') parts.push(b('course-item-hide', 'modHide'));
    parts.push(`<form class="row wrap learn-flag" data-form="course-flag" data-id="${esc(x.id)}" data-kind="${esc(kind)}">
        <label class="grow">${esc(L('modWhy'))}<select name="reason" required>${FLAG_REASONS.map(r => `<option value="${r}">${esc(L('fr_' + r))}</option>`).join('')}</select></label>
        <button class="btn inline" type="submit">${esc(L('modReport'))}</button></form>`);
  }
  return `<details class="learn-mod"><summary class="small muted">${esc(L('modMore'))}</summary><div class="row wrap learn-mod-body">${parts.join('')}</div></details>`;
}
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

// ---------- quizzes: parse the editor's text, check the structure, grade answers ----------
const chars = s => Array.from(String(s ?? '')).length;
export const QUIZ_MAX = 50;
export const LESSON_KINDS = ['text', 'video', 'pdf', 'quiz'];

// Throws a translated error unless quiz = { pass: 1..100, questions: [{ q, options: [2..6], answer: index }] }.
export function checkQuiz(quiz) {
  const qs = quiz?.questions;
  if (!Array.isArray(qs) || !qs.length) throw new Error(L('quizEmpty'));
  if (qs.length > QUIZ_MAX) throw new Error(L('quizTooMany'));
  const pass = Number(quiz.pass);
  if (!Number.isInteger(pass) || pass < 1 || pass > 100) throw new Error(L('passRange'));
  qs.forEach((x, i) => {
    const n = i + 1, opts = x?.options;
    if (typeof x?.q !== 'string' || !x.q.trim() || chars(x.q) > 300) throw new Error(L(x?.q?.trim?.() ? 'quizLong' : 'quizEmpty', { n }));
    if (!Array.isArray(opts) || opts.length < 2 || opts.length > 6 || opts.some(o => typeof o !== 'string' || !o.trim())) throw new Error(L('quizOptions', { n }));
    if (opts.some(o => chars(o) > 200)) throw new Error(L('quizLong', { n }));
    if (!Number.isInteger(x.answer) || x.answer < 0 || x.answer >= opts.length) throw new Error(L('quizOneRight', { n }));
  });
  return { pass, questions: qs.map(x => ({ q: x.q.trim(), options: x.options.map(o => o.trim()), answer: x.answer })) };
}

// The editor's plain-text format: a question line, then answers starting with "-" (wrong) or "*" (right),
// an empty line between questions. A question may run over several lines before its first answer.
export function parseQuiz(text, pass = '') {
  const questions = [];
  let cur = null, rights = 0;
  const close = () => {
    if (!cur) return;
    if (rights !== 1) throw new Error(L(cur.options.length < 2 ? 'quizOptions' : 'quizOneRight', { n: questions.length + 1 }));
    questions.push(cur); cur = null; rights = 0;
  };
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { close(); continue; }
    const m = /^([*\-–•])\s*(.*)$/.exec(line);
    if (m) {
      if (!cur) throw new Error(L('quizNoQ'));
      if (m[1] === '*') { cur.answer = cur.options.length; rights++; }
      cur.options.push(m[2].trim());
    } else if (cur && cur.options.length) { close(); cur = { q: line, options: [], answer: -1 }; }
    else if (cur) cur.q += ' ' + line;
    else cur = { q: line, options: [], answer: -1 };
  }
  close();
  const p = String(pass ?? '').trim() === '' ? 70 : Number(pass);
  return checkQuiz({ pass: p, questions });
}

// The other way round, to fill the editor.
export const quizText = quiz => (quiz?.questions ?? []).map(x => [x.q, ...x.options.map((o, i) => `${i === x.answer ? '*' : '-'} ${o}`)].join('\n')).join('\n\n');

// answers: one option index per question. Throws if any is missing.
export function gradeQuiz(quiz, answers) {
  const qs = quiz?.questions ?? [];
  if (!Array.isArray(answers) || answers.length !== qs.length) throw new Error(L('answerAll'));
  const picks = answers.map((a, i) => {
    const n = a === '' || a == null ? NaN : Number(a);
    if (!Number.isInteger(n) || n < 0 || n >= qs[i].options.length) throw new Error(L('answerAll'));
    return n;
  });
  const wrong = [];
  picks.forEach((a, i) => { if (a !== qs[i].answer) wrong.push(i + 1); });
  const score = qs.length - wrong.length, percent = qs.length ? Math.round(score * 100 / qs.length) : 0;
  return { score, total: qs.length, percent, passed: percent >= Number(quiz.pass), wrong };
}

// ---------- reviews and questions ----------
export function checkReview(o) {
  const stars = Number(o?.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error(L('badStars'));
  const comment = String(o?.comment ?? '').trim();
  if (chars(comment) > 1000) throw new Error(L('longComment'));
  return { stars, comment };
}
export function checkQuestion(text) {
  const s = String(text ?? '').trim();
  if (chars(s) < 5 || chars(s) > 500) throw new Error(L('badQuestion'));
  return s;
}
export function checkAnswer(text) {
  const s = String(text ?? '').trim();
  if (chars(s) < 2 || chars(s) > 1000) throw new Error(L('badAnswer'));
  return s;
}

const dateOnly = iso => (iso ? new Date(iso).toISOString().slice(0, 10) : '');
const n0 = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const has = (api, ...fns) => api && fns.every(f => typeof api[f] === 'function');
const back = (href, text = L('back')) => `<a class="small muted" href="${esc(href)}">← ${esc(text)}</a>`;
const kindLabel = k => L('kind_' + (LESSON_KINDS.includes(k) ? k : 'text'));
const myLink = () => `<a class="small learn-mine-link" href="#/learning">${esc(L('myLearningGo'))}</a>`;
const starLine = n => { const k = Math.max(0, Math.min(5, Math.round(n0(n)))); return '★'.repeat(k) + '☆'.repeat(5 - k); };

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
  if (kind === 'book') return bookBlock(p, info, me, cover);
  const [reviews, questions] = await Promise.all([
    has(api, 'courseReviews') ? api.courseReviews(p.id).catch(() => null) : null,
    has(api, 'courseQuestions') ? api.courseQuestions(p.id).catch(() => null) : null,
  ]);
  return courseBlock(p, info, me, cover) + reviewsBlock(p, info, me, reviews) + qaBlock(p, info, me, questions);
}

// ---------- course reviews (only enrolled learners write them) ----------
// reviews = { average, count, mine:{stars,comment}|null, list:[{ id, name, stars, comment, created_at }] }
export function reviewsBlock(p, info, me, reviews) {
  if (!reviews) return '';
  const list = Array.isArray(reviews.list) ? reviews.list : [];
  const count = n0(reviews.count ?? list.length);
  const avg = count ? n0(reviews.average).toFixed(1) : '';
  const canWrite = !!me && !!info?.enrolled && !info?.can_edit;
  const mine = reviews.mine;
  const picks = [1, 2, 3, 4, 5].map(n => `<label class="star-opt"><input type="radio" name="stars" value="${n}" ${mine?.stars === n ? 'checked' : ''} required>
      <span aria-hidden="true">${n} ★</span><span class="sr-only">${esc(L('starsOf', { n }))}</span></label>`).join('');
  const form = canWrite ? `<details class="card flat" ${mine ? '' : 'open'}><summary>${esc(L('yourReview'))}${mine ? ` · <span class="learn-stars" aria-label="${esc(L('starsOf', { n: mine.stars }))}">${starLine(mine.stars)}</span>` : ''}</summary>
      <form class="stack" style="margin-top:12px" data-form="review-save" data-post="${esc(p.id)}">
        <fieldset class="star-pick"><legend>${esc(L('starsLabel'))}</legend>${picks}</fieldset>
        <label>${esc(L('commentLabel'))}<textarea name="comment" maxlength="1000" rows="3">${esc(mine?.comment ?? '')}</textarea></label>
        <button class="btn primary" type="submit">${esc(L(mine ? 'reviewUpdate' : 'reviewSend'))}</button>
      </form></details>` : '';
  return `<section class="card learn learn-reviews stack" id="course-reviews">
    <div class="row between wrap"><h2>${esc(L('reviews'))}</h2>
      ${count ? `<span class="learn-avg"><span class="learn-stars" aria-hidden="true">${starLine(avg)}</span> <b>${esc(L('avgStars', { a: avg, n: count }))}</b></span>` : ''}</div>
    ${list.length ? `<ul class="learn-review-list">${list.slice(0, 30).map(r => `<li>
        <div class="row between wrap"><b>${esc(r.name)}</b><span class="learn-stars" role="img" aria-label="${esc(L('starsOf', { n: n0(r.stars) }))}">${starLine(r.stars)}</span></div>
        ${r.comment ? `<p>${esc(r.comment)}</p>` : ''}
        <span class="small muted">${esc(dateOnly(r.created_at))}</span>${modTools('review', r, { me, author: !!info?.can_edit })}</li>`).join('')}</ul>` : `<p class="small muted">${esc(L('noReviews'))}</p>`}
    ${mine?.hidden ? `<p class="small muted" role="status">${esc(L('modYoursHidden'))}</p>` : ''}
    ${form}
    ${!canWrite && !info?.can_edit ? `<p class="small muted">${esc(L('reviewWho'))}</p>` : ''}
  </section>`;
}

// ---------- questions and answers (anyone signed in asks, the author answers) ----------
// questions = [{ id, name, text, answer|null, created_at, answered_at }]
export function qaBlock(p, info, me, questions) {
  if (!Array.isArray(questions)) return '';
  const author = !!info?.can_edit;
  const items = questions.slice(0, 40).map(x => `<li class="learn-q">
      <p class="learn-q-text"><b>${esc(x.name)}</b> <span class="small muted">· ${esc(dateOnly(x.created_at))}</span><br>${esc(x.text)}</p>
      ${x.answer ? `<div class="learn-a"><span class="small learn-a-who">${esc(L('authorAnswer'))}</span><p>${esc(x.answer)}</p></div>`
        : author ? `<form class="stack learn-a-form" data-form="qa-answer" data-q="${esc(x.id)}">
            <label>${esc(L('answerLabel'))}<textarea name="answer" minlength="2" maxlength="1000" rows="2" required></textarea></label>
            <button class="btn inline" type="submit">${esc(L('answerSend'))}</button></form>`
        : `<p class="small muted">${esc(L('waiting'))}</p>`}
      ${modTools('question', x, { me, author })}
    </li>`).join('');
  const ask = author ? '' : me ? `<details class="card flat"><summary>${esc(L('ask'))}</summary>
      <form class="stack" style="margin-top:12px" data-form="qa-ask" data-post="${esc(p.id)}">
        <textarea name="text" minlength="5" maxlength="500" rows="3" required placeholder="${esc(L('askPh'))}" aria-label="${esc(L('ask'))}"></textarea>
        <button class="btn" type="submit">${esc(L('askSend'))}</button>
      </form></details>` : `<a class="btn ghost" href="#/signin">${esc(L('signInAsk'))}</a>`;
  return `<section class="card learn learn-qa stack" id="course-qa">
    <h2>${esc(L('qa'))}</h2>
    ${items ? `<ul class="learn-q-list">${items}</ul>` : `<p class="small muted">${esc(L('noQs'))}</p>`}
    ${ask}
  </section>`;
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

  const shelf = info.can_read && !mine && me && p?.category === 'books' ? myLink() : '';
  return `<section class="card learn learn-book stack" data-reader-wrap>
    <div class="learn-head">
      ${coverImg(cover)}
      <div class="grow stack-sm">
        <h2>${esc(L(TENDER_CATS.includes(p?.category) ? 'tenderDoc' : 'book'))}</h2>
        ${b ? `<div class="small muted learn-file">${esc(b.name)}${fmtSize(b.size) ? ' · ' + esc(fmtSize(b.size)) : ''}</div>` : ''}
        ${info.free ? `<span class="badge ok">${esc(L('free'))}</span>` : ''}
      </div>
    </div>
    ${body}${shelf}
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
    ${info.enrolled && me && !info.can_edit ? myLink() : ''}
  </section>`;
}

// ---------- my learning: #/learning (views.js), and #/lesson/mine still opens it ----------
// data = { last:{ course_id, course_title, lesson_id, lesson_title, position, total }|null,
//          courses:[{ id, title, progress, completed_at, free }], books:[{ id, title, source:'deal'|'free'|'read', name }] }
export async function myLearning(api) {
  const head = `${back('#/door/learn')}<h1>${esc(L('myLearning'))}</h1>`;
  const me = has(api, 'me') ? await api.me().catch(() => null) : null;
  if (!me) return `<div class="stack learn-mine">${head}<div class="empty stack"><p>${esc(L('signInMine'))}</p><a class="btn primary" href="#/signin">${esc(L('signIn'))}</a></div></div>`;
  const data = has(api, 'myLearning') ? await api.myLearning().catch(() => null) : null;
  return `<div class="stack-lg learn-mine">${myLearningHtml(data, head)}</div>`;
}

export function myLearningHtml(data, head = `<h1>${esc(L('myLearning'))}</h1>`) {
  const courses = Array.isArray(data?.courses) ? data.courses : [];
  const books = Array.isArray(data?.books) ? data.books : [];
  const last = data?.last;
  const lessonHref = (c, l) => `#/lesson/${encodeURIComponent(c)}?l=${encodeURIComponent(l)}`;
  const lastCard = last?.course_id && last?.lesson_id ? `<section class="card banded stack learn-continue">
      <p class="learn-kicker">${esc(L('continueWhere'))}</p>
      <h2>${esc(last.course_title)}</h2>
      <p class="small muted">${esc(L('lastLesson', { n: n0(last.position), t: n0(last.total), title: last.lesson_title ?? '' }))}</p>
      <a class="btn primary" href="${esc(lessonHref(last.course_id, last.lesson_id))}">${esc(L('continue'))}</a>
    </section>` : '';
  const courseRows = courses.map(c => {
    const pr = c.progress ?? {};
    const next = pr.next_lesson;
    const label = c.completed_at ? L('review') : n0(pr.done) > 0 ? L('continue') : L('start');
    return `<li class="card flat stack learn-mine-course">
      <a class="learn-mine-title" href="#/post/${esc(encodeURIComponent(c.id))}">${esc(c.title)}</a>
      ${n0(pr.total) ? progressBar(pr) : `<p class="small muted">${esc(L('noLessons'))}</p>`}
      ${c.completed_at ? `<p class="small learn-done-line">✦ ${esc(L('completed', { date: dateOnly(c.completed_at) }))}</p>` : ''}
      ${next ? `<a class="btn inline" href="${esc(lessonHref(c.id, next))}">${esc(label)}</a>` : ''}
    </li>`;
  }).join('');
  const bookRows = books.map(b => `<li><a class="lesson-row" href="#/post/${esc(encodeURIComponent(b.id))}">
      <span class="lesson-n" aria-hidden="true">📖</span>
      <span class="grow lesson-t"><span class="lesson-title">${esc(b.title)}</span>${b.name ? `<span class="small muted learn-file">${esc(b.name)}</span>` : ''}</span>
      <span class="badge${b.source === 'deal' ? '' : ' ok'}">${esc(L(b.source === 'deal' ? 'bought' : 'free'))}</span></a></li>`).join('');
  return `<div class="stack">${head}</div>
    ${lastCard}
    <section class="stack"><h2 class="rubric">${esc(L('myCourses'))}</h2>
      ${courseRows ? `<ul class="learn-mine-list">${courseRows}</ul>` : `<div class="card flat stack"><p class="muted">${esc(L('noCourses'))}</p><a class="btn ghost" href="#/door/learn?cat=elearning">${esc(L('findCourses'))}</a></div>`}
    </section>
    <section class="stack"><h2 class="rubric">${esc(L('myBooks'))}</h2>
      ${bookRows ? `<ul class="lesson-list">${bookRows}</ul>` : `<div class="card flat stack"><p class="muted">${esc(L('noBooks'))}</p><a class="btn ghost" href="#/door/learn?cat=books">${esc(L('findBooks'))}</a></div>`}
    </section>`;
}

// ---------- one lesson: #/lesson/<courseId>?l=<lessonId> ----------
export async function lessonScreen(api, courseId, lessonId) {
  if (courseId === 'mine') return myLearning(api);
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
  const canTrack = info.signed_in !== false;
  if (lesson.kind === 'quiz') content = quizBlock(lesson, p.id, next, canTrack);
  const doneBtn = lesson.kind === 'quiz' ? (lesson.done ? `<button class="btn" type="button" data-action="lesson-undone" data-id="${esc(lesson.id)}">✓ ${esc(L('markUndone'))}</button>` : '')
    : lesson.done
    ? `<button class="btn" type="button" data-action="lesson-undone" data-id="${esc(lesson.id)}">✓ ${esc(L('markUndone'))}</button>`
    : `<button class="btn primary" type="button" data-action="lesson-done" data-id="${esc(lesson.id)}" data-course="${esc(p.id)}"${next ? ` data-next="${esc(next.id)}"` : ''}>${esc(next ? L('markDoneNext') : L('markDone'))}</button>`;

  return `<article class="stack-lg learn-lesson">
    <div class="stack">${head}
      <h1>${esc(lesson.title)}</h1>
      <div class="row wrap small muted"><span class="badge">${esc(kindLabel(lesson.kind))}</span>${n0(lesson.minutes) ? `<span>${esc(n0(lesson.minutes))} ${esc(L('min'))}</span>` : ''}
        ${lesson.free_preview ? `<span class="badge">${esc(L('preview'))}</span>` : ''}</div>
    </div>
    ${lesson.kind === 'quiz' ? text + content : content + text}
    ${canTrack ? doneBtn : ''}
    ${info.progress && (info.enrolled || n0(info.progress.done) > 0) ? progressBar(info.progress) : ''}
    <nav class="lesson-nav row between">
      ${prev && prev.can_open ? `<a class="btn ghost inline" href="${esc(href(prev.id))}">← ${esc(L('prev'))}</a>` : '<span></span>'}
      ${next && next.can_open ? `<a class="btn ghost inline" href="${esc(href(next.id))}">${esc(L('next'))} →</a>` : '<span></span>'}
    </nav>
  </article>`;
}

// A quiz on the lesson screen. lesson.quiz has no answers in it (the data layer strips them for learners);
// lesson.result is the learner's last try: { score, total, percent, passed, wrong:[question numbers] }.
export function quizBlock(lesson, courseId, next, canTrack = true) {
  const qs = Array.isArray(lesson?.quiz?.questions) ? lesson.quiz.questions : [];
  if (!qs.length) return `<p class="small muted">${esc(L('quizEmpty'))}</p>`;
  const r = lesson.result;
  const res = r ? `<div class="learn-quiz-result ${r.passed ? 'pass' : 'fail'}" role="status">
      <b>${esc(L(r.passed ? 'quizPassed' : 'quizFailed', { s: n0(r.score), t: n0(r.total), p: n0(r.percent) }))}</b>
      ${Array.isArray(r.wrong) && r.wrong.length ? `<p class="small">${esc(L('quizWrong', { list: r.wrong.join(', ') }))}</p>` : ''}
    </div>` : '';
  const wrong = new Set(Array.isArray(r?.wrong) ? r.wrong : []);
  const items = qs.map((x, i) => `<fieldset class="learn-quiz-q${wrong.has(i + 1) ? ' again' : ''}">
      <legend><span class="small muted">${esc(L('quizQ', { n: i + 1 }))}</span><br>${esc(x.q)}</legend>
      ${(x.options ?? []).map((o, j) => `<label class="learn-check learn-opt"><input type="radio" name="q${i}" value="${j}" required> <span>${esc(o)}</span></label>`).join('')}
    </fieldset>`).join('');
  return `<section class="stack learn-quiz">
    <p class="small muted">${esc(L('quizIntro', { n: qs.length, p: n0(lesson.quiz.pass) }))} · ${esc(L('quizNote'))}</p>
    ${res}
    <form class="stack" data-form="quiz-submit" data-lesson="${esc(lesson.id)}" data-course="${esc(courseId)}" data-count="${qs.length}"${next ? ` data-next="${esc(next.id)}"` : ''}>
      ${items}
      ${canTrack ? `<button class="btn primary" type="submit">${esc(L('quizSend'))}</button>` : `<a class="btn primary" href="#/signin">${esc(L('signInLearn'))}</a>`}
    </form>
  </section>`;
}

// ---------- lesson editor: #/lessons/<courseId> ----------
function lessonFields(l = {}, withRights = true) {
  const kind = l.kind ?? 'text';
  return `<label>${esc(L('lessonTitle'))}<input name="title" type="text" minlength="2" maxlength="140" required value="${esc(l.title ?? '')}"></label>
    <label>${esc(L('lessonKind'))}<select name="kind">${LESSON_KINDS.map(k =>`<option value="${k}" ${k === kind ? 'selected' : ''}>${esc(kindLabel(k))}</option>`).join('')}</select></label>
    <label class="f-video">${esc(L('videoUrl'))} <span class="small muted">(${esc(L('onlyFor', { k: kindLabel('video') }))})</span>
      <input name="video_url" type="url" inputmode="url" maxlength="300" placeholder="https://www.youtube.com/watch?v=…" value="${esc(l.video_url ?? '')}"></label>
    <div class="f-pdf stack">
      <label>${esc(L('lessonPdf'))} <span class="small muted">(${esc(L('onlyFor', { k: kindLabel('pdf') }))})</span><input type="file" name="pdf" accept="application/pdf,.pdf"></label>
      ${l.file_name ? `<p class="small muted">${esc(L('keepPdf', { name: l.file_name }))}</p>` : ''}
      ${withRights ? rightsBox('rights', L('pdfRights')) : ''}
    </div>
    <div class="f-quiz stack">
      <label>${esc(L('quizField'))} <span class="small muted">(${esc(L('onlyFor', { k: kindLabel('quiz') }))})</span>
        <textarea name="quiz" rows="8" maxlength="30000" placeholder="${esc(L('quizPh'))}">${esc(quizText(l.quiz))}</textarea></label>
      <p class="small muted">${esc(L('quizHelp'))}</p>
      <label>${esc(L('passMark'))}<input name="pass" type="number" min="1" max="100" inputmode="numeric" value="${esc(l.quiz?.pass ?? 70)}"></label>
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
           free_preview: checked(f, 'free_preview'),
           ...(valOf(f, 'kind') === 'quiz' ? { quiz: parseQuiz(el(f, 'quiz')?.value, valOf(f, 'pass')) } : {}) };
}
const quizAnswers = f => Array.from({ length: Number(f?.dataset?.count) || 0 }, (_, i) => valOf(f, 'q' + i));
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
  'quiz-submit': async (f, { api, toast, route }) => {
    const answers = quizAnswers(f);
    if (answers.some(a => a === '')) throw new Error(L('answerAll'));
    const r = await api.submitQuiz(f.dataset.lesson, answers.map(Number));
    toast?.(r?.completed_now ? L('completedNow') : L(r?.passed ? 'quizPassed' : 'quizFailed', { s: n0(r?.score), t: n0(r?.total), p: n0(r?.percent) }), !r?.passed);
    route?.();
  },
  'review-save': async (f, { api, toast, route }) => {
    const o = checkReview({ stars: valOf(f, 'stars'), comment: el(f, 'comment')?.value });
    await api.reviewCourse(f.dataset.post, o);
    toast?.(L('reviewSaved')); route?.();
  },
  'qa-ask': async (f, { api, toast, route }) => {
    await api.askQuestion(f.dataset.post, checkQuestion(el(f, 'text')?.value));
    toast?.(L('asked')); route?.();
  },
  'course-flag': async (f, { api, toast, route }) => {
    const r = await api.flagCourseItem(f.dataset.kind, f.dataset.id, valOf(f, 'reason') || el(f, 'reason')?.value);
    toast?.(L(r === 'hidden' ? 'modAutoHidden' : 'modReported')); route?.();
  },
  'qa-answer': async (f, { api, toast, route }) => {
    await api.answerQuestion(f.dataset.q, checkAnswer(el(f, 'answer')?.value));
    toast?.(L('answered')); route?.();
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
  'course-item-delete': (id, el, ctx) => removeItem(id, el, ctx, 'modSureDel'),
  'course-item-hide': (id, el, ctx) => removeItem(id, el, ctx, 'modSureHide'),
  'course-item-remove': (id, el, ctx) => removeItem(id, el, ctx, 'modSureHide'),
  'lesson-delete': async (id, _el, { api, toast, route }) => {
    if (typeof globalThis.confirm === 'function' && !globalThis.confirm(L('confirmDel'))) return;
    await api.deleteLesson(id); toast?.(L('done')); route?.();
  },
};
async function removeItem(id, el, { api, toast, route }, sure) {
  if (typeof globalThis.confirm === 'function' && !globalThis.confirm(L(sure))) return;
  const r = await api.removeCourseItem(el?.dataset?.kind, id);
  toast?.(L(r === 'deleted' ? 'modDeleted' : 'modHidden')); route?.();
}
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
