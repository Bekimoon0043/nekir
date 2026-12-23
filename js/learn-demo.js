// Demo (in-memory) version of the library and e-learning methods. Same rules as supabase/migrations/0009_library.sql,
// in simplified form. Files are kept in memory and shown through object URLs (data: URLs where those do not exist).
//
// extendDemo(demo, helpers) adds the methods to the demo backend and two sample posts (one free PDF book,
// one free three-lesson course). helpers are demo.js internals:
//   {
//     posts,   // the demo's posts array (raw posts: { id, author:{id,…}, category, direction, price_min, status, … })
//     deals,   // the demo's deals array ({ id, post, payer:{id}, status, payment_mode })
//     people,  // the sample people map (uses people.yonas and people.kidus, falls back to any other person)
//     ME,      // the demo user ({ id, … })
//     post,    // the post factory: post(author, { category, title, body, price_min, h, … }) -> raw post
//     fail,    // fail(message) throws an Error
//     id,      // id(prefix) -> a new unique id
//   }
import { learnKind, checkFile, checkQuiz, gradeQuiz, checkReview, checkQuestion, checkAnswer, LESSON_KINDS, L } from './learn.js?v=b731c2e4cc';

const PAID = ['paid', 'delivered', 'settled'];

// ---------- a tiny, valid one-page PDF (ASCII text, built-in Helvetica) ----------
export function makePdf(lines) {
  const clean = s => String(s).replace(/[^\x20-\x7e]/g, '?').replace(/[\\()]/g, m => '\\' + m);
  let y = 790;
  const ops = lines.map(l => {
    const o = typeof l === 'string' ? { text: l } : l;
    const size = o.size ?? 12, font = o.bold ? 'F2' : 'F1';
    y -= o.gap ?? Math.round(size * 1.6);
    return `BT /${font} ${size} Tf 56 ${y} Td (${clean(o.text)}) Tj ET`;
  }).join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    `<< /Length ${ops.length} >>\nstream\n${ops}\nendstream`,
  ];
  let out = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => { const at = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return at; });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(out);
}

const SAMPLE_BOOK = [
  { text: 'SAMPLE - written for the Nekir demo. Free to share.', size: 9, gap: 0 },
  { text: 'Keeping a simple shop ledger', size: 20, bold: true, gap: 40 },
  'A short guide for small shops',
  { text: '1. Write every sale on the day it happens: date, item, quantity, price.', gap: 34 },
  '2. Write what you buy for the shop the same way, in its own column.',
  '3. Count the cash box each evening and compare it with the ledger.',
  '4. At the end of the week add up sales and purchases. Sales minus',
  '   purchases is what the shop earned before rent and wages.',
  '5. Keep receipts in one envelope for each month.',
  { text: 'This booklet is a sample in the Nekir demo, not accounting advice.', size: 9, gap: 40 },
];
const SAMPLE_SHEET = [
  { text: 'SAMPLE - Nekir demo course material. Free to share.', size: 9, gap: 0 },
  { text: 'Ledger page', size: 18, bold: true, gap: 36 },
  { text: 'Date        Item                 Qty      Price      Total', bold: true, gap: 30 },
  ...Array.from({ length: 14 }, () => '_______    _________________    _____    _______    _______'),
  { text: 'Week total sales: ________    Week total purchases: ________', gap: 30 },
];

const b64 = bytes => (typeof Buffer !== 'undefined' ? Buffer.from(bytes).toString('base64')
  : btoa(Array.from(bytes, c => String.fromCharCode(c)).join('')));

export function extendDemo(demo, helpers) {
  const { posts, deals, people = {}, post, fail = m => { throw new Error(m); } } = helpers;
  const me = () => helpers.ME.id;                                  // changes when someone else logs in
  let seq = 0;
  const id = helpers.id ?? (p => `${p}-l${++seq}`);
  const files = new Map();          // id -> { id, post_id, owner_id, role, name, mime, size, bytes|blob, rights_confirmed(_at), blocked, url }
  const lessons = [];               // { id, post_id, position, title, kind, body, video_url, file_id, minutes, free_preview }
  const seats = {};                 // what each person has enrolled in and finished
  const seatOf = uid => (seats[uid] ??= { enrolments: new Map(), done: new Set(), quiz: new Map(), last: null, shelf: new Map() });
  const seat = () => seatOf(me());
  const reviews = [];               // { id, post_id, author_id, stars, comment, created_at }
  const questions = [];             // { id, post_id, author_id, text, answer, created_at, answered_at }
  const nameOf = uid => (uid === me() ? helpers.ME.name : Object.values(people).find(x => x?.id === uid)?.name) ?? '';
  const signedIn = () => me() !== 'u-guest';
  const flags = [];                 // { kind, item_id, post_id, reporter_id, reason, status, created_at }
  const shown = x => !x.hidden_at;
  // postId -> { source, completed_at }, and finished lesson ids, for whoever is signed in
  const enrolments = { get: k => seat().enrolments.get(k), has: k => seat().enrolments.has(k), set: (k, v) => seat().enrolments.set(k, v) };
  const done = { has: k => seat().done.has(k), add: k => seat().done.add(k), delete: k => seat().done.delete(k) };
  const reports = [];               // { id, file_id, reason, created_at }

  const raw = pid => posts.find(p => p.id === pid) ?? null;
  const mine = p => p.author?.id === me();
  const visible = p => !!p && (mine(p) || !p.author?.blocked) && (mine(p) || p.status === 'live' || p.status === 'closed');
  const free = p => !(Number(p.price_min) > 0);
  const paid = p => deals.some(d => (d.post === p || d.post?.id === p.id) && d.payer?.id === me()
                                   && d.payment_mode === 'protected' && PAID.includes(d.status));
  const enrolled = p => enrolments.has(p.id) || (paid(p) && (enrolments.set(p.id, { source: 'deal', completed_at: null }), true));
  const canRead = p => mine(p) || free(p) || enrolled(p);
  const courseOf = pid => { const p = raw(pid); if (!visible(p) || learnKind(p.category) !== 'course') fail('post not found'); return p; };
  const editable = pid => { const p = raw(pid); if (!p) fail('post not found');
    if (learnKind(p.category) !== 'course') fail('lessons can be added only to courses');
    if (!mine(p)) fail('only the course author can edit lessons'); return p; };
  const ordered = pid => lessons.filter(l => l.post_id === pid).sort((a, b) => a.position - b.position);
  const lessonOpen = l => { const p = raw(l.post_id); return visible(p) && (l.free_preview || canRead(p)); };
  const canReadFile = f => {
    const p = raw(f.post_id);
    if (!p) return false;
    if (mine(p)) return true;
    if (f.blocked || !visible(p)) return false;
    if (f.role === 'cover') return true;
    if (f.role === 'book') return canRead(p);
    return lessons.some(l => l.file_id === f.id && lessonOpen(l));
  };
  const progress = pid => {
    const ls = ordered(pid), d = ls.filter(l => done.has(l.id)).length, e = enrolments.get(pid);
    return { total: ls.length, done: d, minutes: ls.reduce((a, l) => a + (l.minutes || 0), 0),
             percent: ls.length ? Math.round(d * 100 / ls.length) : 0,
             next_lesson: (ls.find(l => !done.has(l.id)) ?? ls[0])?.id ?? null,
             enrolled: !!e, completed_at: e?.completed_at ?? null };
  };
  const checkLesson = (pid, o) => {
    if (!LESSON_KINDS.includes(o.kind)) fail('choose video, PDF, text or quiz');
    if (o.kind === 'quiz') o.quiz = checkQuiz(o.quiz);
    const title = String(o.title ?? '').trim();
    if (title.length < 2 || title.length > 140) fail('the lesson title must be 2 to 140 characters');
    if (o.kind === 'video' && !/^https:\/\/((www|m)\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)[A-Za-z0-9_-]{11}([?&#/]\S*)?$|^https:\/\/(www\.|player\.)?vimeo\.com\/(video\/)?\d{6,12}([?#/]\S*)?$/.test(o.video_url ?? '')) fail('use a YouTube or Vimeo link');
    if (o.kind === 'pdf') { const f = files.get(o.file_id); if (!f || f.post_id !== pid || f.role !== 'lesson') fail('add the PDF for this lesson'); }
    if (o.kind === 'text' && !String(o.body ?? '').trim()) fail('write the lesson text');
    if (String(o.body ?? '').length > 20000) fail('the lesson text is too long (20,000 characters at most)');
    const m = Number(o.minutes ?? 0);
    if (!(m >= 0 && m <= 600)) fail('minutes must be between 0 and 600');
  };
  // learners get the questions without the answers; the author gets everything
  const quizFor = (l, edit) => (l.kind !== 'quiz' || !l.quiz ? null
    : edit ? l.quiz : { pass: l.quiz.pass, questions: l.quiz.questions.map(x => ({ q: x.q, options: [...x.options] })) });
  const shape = l => ({ id: l.id, post_id: l.post_id, position: l.position, title: l.title, kind: l.kind, body: l.body ?? null,
    video_url: l.video_url ?? null, file_id: l.file_id ?? null, file_name: files.get(l.file_id)?.name ?? null,
    minutes: l.minutes ?? 0, free_preview: !!l.free_preview, done: done.has(l.id),
    ...(l.kind === 'quiz' ? { quiz: quizFor(l, mine(raw(l.post_id))), result: seat().quiz.get(l.id) ?? null } : {}) });
  // after a lesson is done (or a quiz passed): enrol a free learner, record completion once every lesson is done
  const finish = (p, isDone) => {
    const pr = progress(p.id);
    const e = enrolments.get(p.id);
    if (isDone && e && pr.total && pr.done === pr.total) {
      const was = e.completed_at;
      e.completed_at ??= new Date().toISOString();
      return { ...pr, completed_at: e.completed_at, completed_now: !was };
    }
    return pr;
  };
  const touch = l => { if (signedIn()) seat().last = { post_id: l.post_id, lesson_id: l.id, at: Date.now() }; };

  function store(pid, role, { name, mime, bytes, blob, size }, rights, owner = me()) {
    if (role === 'book' || role === 'cover') for (const [k, f] of files) if (f.post_id === pid && f.role === role) files.delete(k);
    const f = { id: id('f'), post_id: pid, owner_id: owner, role, name: String(name || role).slice(0, 200), mime, size: size ?? bytes?.length ?? blob?.size ?? 0,
                bytes, blob, rights_confirmed: !!rights, rights_confirmed_at: rights ? new Date().toISOString() : null, blocked: false, url: null };
    files.set(f.id, f);
    return f.id;
  }
  function urlFor(f) {
    if (f.url) return f.url;
    try {
      if (typeof Blob !== 'undefined' && typeof URL?.createObjectURL === 'function') {
        return (f.url = URL.createObjectURL(f.blob ?? new Blob([f.bytes], { type: f.mime })));
      }
    } catch { /* fall back to a data: URL */ }
    if (f.bytes) return (f.url = `data:${f.mime};base64,${b64(f.bytes)}`);
    fail('this file cannot be shown in the demo');
  }

  Object.assign(demo, {
    async learnInfo(pid) {
      const p = raw(pid);
      if (!visible(p)) return null;
      const kind = learnKind(p.category);
      if (!kind) return null;
      const edit = mine(p), read = canRead(p), isEnrolled = enrolled(p);
      const book = [...files.values()].find(f => f.post_id === pid && f.role === 'book');
      const cover = [...files.values()].find(f => f.post_id === pid && f.role === 'cover');
      return {
        kind, free: free(p), signed_in: me() !== 'u-guest', can_edit: edit, can_read: read, enrolled: isEnrolled,
        completed_at: enrolments.get(pid)?.completed_at ?? null,
        reported: !!book && reports.some(r => r.file_id === book.id && r.reporter_id === me()),
        book: book ? { id: book.id, name: book.name, size: book.size, mime: book.mime, blocked: book.blocked } : null,
        cover: cover && (!cover.blocked || edit) ? { id: cover.id } : null,
        lessons: ordered(pid).map(l => ({ id: l.id, position: l.position, title: l.title, kind: l.kind, minutes: l.minutes ?? 0,
          free_preview: !!l.free_preview, can_open: read || !!l.free_preview, done: done.has(l.id),
          ...(edit ? { body: l.body ?? null, video_url: l.video_url ?? null, file_id: l.file_id ?? null, file_name: files.get(l.file_id)?.name ?? null, quiz: quizFor(l, true) } : {}) })),
        progress: progress(pid),
      };
    },

    async fileUrl(fid) {
      const f = files.get(fid) ?? fail('file not found');
      if (!canReadFile(f)) fail(f.blocked ? 'this file was removed after a copyright report' : 'you do not have access to this file yet');
      const p = raw(f.post_id);
      if (f.role === 'book' && p && !mine(p) && signedIn() && p.category === 'books') seat().shelf.set(p.id, Date.now());   // "your books"
      return urlFor(f);
    },

    async attachFile(pid, file, { role = 'book', rights = false } = {}) {
      const p = raw(pid) ?? fail('post not found');
      if (!mine(p)) fail('only the author can add files to this post');
      const kind = learnKind(p.category);
      if (!kind) fail('files can be added only to books and courses');
      if ((role === 'book' && kind !== 'book') || (role === 'lesson' && kind !== 'course') || !['book', 'cover', 'lesson'].includes(role)) fail('that kind of file does not belong to this post');
      const mime = checkFile(file, role);
      if (role !== 'cover' && !rights) fail('confirm that you own the rights to this file or that it is free to share');
      return store(pid, role, { name: file.name, mime, blob: file, size: file.size }, role === 'cover' ? !!rights : true);
    },

    async reportFile(fid, reason) {
      const f = files.get(fid);
      if (!f || !visible(raw(f.post_id))) fail('file not found');
      const r = String(reason ?? '').trim();
      if (r.length < 3 || r.length > 1000) fail('say briefly why (3 to 1000 characters)');
      if (reports.some(x => x.file_id === fid && x.reporter_id === me())) fail('you have already reported this file');
      reports.push({ id: id('rep'), file_id: fid, reporter_id: me(), status: 'open', reason: r, created_at: new Date().toISOString() });
      return reports[reports.length - 1].id;
    },

    // for the admin page
    fileReports: () => reports.map(r => ({ id: r.id, post: raw(files.get(r.file_id).post_id), note: r.reason, reporter_id: r.reporter_id, status: r.status, created_at: r.created_at })),
    decideFileReport(rid, right) { const r = reports.find(x => x.id === rid); r.status = right ? 'upheld' : 'dismissed'; if (right) files.get(r.file_id).blocked = true; },

    async enrol(pid) {
      const p = raw(pid);
      if (!visible(p)) fail('post not found');
      if (!learnKind(p.category)) fail('this post is not a course or a book');
      if (enrolled(p) || mine(p)) return true;
      if (!free(p)) fail('pay for this course first — you are enrolled as soon as the payment is held');
      enrolments.set(pid, { source: 'free', completed_at: null });
      return true;
    },

    async getLesson(lid) {
      const l = lessons.find(x => x.id === lid);
      if (!l || !visible(raw(l.post_id))) fail('lesson not found');
      if (!lessonOpen(l)) fail('enrol in this course to open this lesson');
      touch(l);
      return shape(l);
    },

    async markDone(lid, isDone = true) {
      const l = lessons.find(x => x.id === lid) ?? fail('lesson not found');
      if (!lessonOpen(l)) fail('enrol in this course to open this lesson');
      const p = raw(l.post_id);
      if (isDone) {
        if (l.kind === 'quiz' && !seat().quiz.get(lid)?.ever_passed) fail(L('needPass'));
        if (!enrolled(p) && free(p) && !mine(p)) enrolments.set(p.id, { source: 'free', completed_at: null });
        done.add(lid);
        touch(l);
      } else done.delete(lid);
      return finish(p, isDone);
    },

    // grades on this side, so the answers never reach the learner; passing marks the lesson done
    async submitQuiz(lid, answers) {
      const l = lessons.find(x => x.id === lid) ?? fail('lesson not found');
      if (l.kind !== 'quiz' || !l.quiz) fail('this lesson is not a quiz');
      if (!lessonOpen(l)) fail('enrol in this course to open this lesson');
      if (!signedIn()) fail('sign in to take the quiz');
      const before = seat().quiz.get(lid);
      const r = { ...gradeQuiz(l.quiz, answers), at: new Date().toISOString() };
      r.ever_passed = !!(r.passed || before?.ever_passed);          // passing once is enough; a later lower score keeps the lesson done
      seat().quiz.set(lid, r);
      const p = raw(l.post_id);
      touch(l);
      if (!r.passed) return { ...r, progress: progress(p.id) };
      if (!enrolled(p) && free(p) && !mine(p)) enrolments.set(p.id, { source: 'free', completed_at: null });
      done.add(lid);
      const pr = finish(p, true);
      return { ...r, completed_now: !!pr.completed_now, progress: pr };
    },

    // "My learning": the lesson opened last, enrolled courses with progress, and books bought or started
    async myLearning() {
      if (!signedIn()) return null;
      const s = seat();
      const courses = [...s.enrolments.entries()]
        .map(([pid, e]) => ({ p: raw(pid), e }))
        .filter(({ p }) => visible(p) && learnKind(p.category) === 'course' && !mine(p))
        .map(({ p, e }) => ({ id: p.id, title: p.title, free: free(p), progress: progress(p.id), completed_at: e.completed_at ?? null,
                              at: s.last?.post_id === p.id ? s.last.at : 0 }))
        .sort((a, b) => (b.at - a.at) || (a.completed_at ? 1 : 0) - (b.completed_at ? 1 : 0));
      // paid deals enrol you too, even if you have not opened the course yet
      for (const p of posts) if (visible(p) && !mine(p) && learnKind(p.category) === 'course' && !s.enrolments.has(p.id) && paid(p)) {
        enrolled(p); courses.push({ id: p.id, title: p.title, free: false, progress: progress(p.id), completed_at: null, at: 0 });
      }
      const bookIds = new Set([...s.shelf.keys()]);
      for (const p of posts) if (p.category === 'books' && visible(p) && !mine(p) && (s.enrolments.has(p.id) || paid(p))) bookIds.add(p.id);
      const books = [...bookIds].map(raw).filter(p => visible(p) && p.category === 'books').map(p => {
        const f = [...files.values()].find(x => x.post_id === p.id && x.role === 'book');
        return { id: p.id, title: p.title, name: f?.name ?? null, source: free(p) ? 'free' : 'deal', at: s.shelf.get(p.id) ?? 0 };
      }).sort((a, b) => b.at - a.at);
      let last = null;
      const ll = s.last && lessons.find(x => x.id === s.last.lesson_id);
      if (ll && visible(raw(ll.post_id)) && lessonOpen(ll)) {
        const ls = ordered(ll.post_id);
        // the lesson to go back to: the one opened last, or the next one if it is already done
        const go = done.has(ll.id) ? (ls.find(x => x.position > ll.position && !done.has(x.id)) ?? ls.find(x => !done.has(x.id)) ?? ll) : ll;
        last = { course_id: ll.post_id, course_title: raw(ll.post_id).title, lesson_id: go.id, lesson_title: go.title, position: go.position, total: ls.length };
      }
      return { last, courses, books };
    },

    // ---------- reviews: one per enrolled learner, not by the author ----------
    async courseReviews(pid) {
      const p = courseOf(pid);
      const mineR = reviews.find(r => r.post_id === p.id && r.author_id === me());
      const list = reviews.filter(r => r.post_id === p.id && shown(r)).sort((a, b) => b.created_at.localeCompare(a.created_at));
      return { count: list.length, average: list.length ? list.reduce((a, r) => a + r.stars, 0) / list.length : 0,
               mine: mineR ? { stars: mineR.stars, comment: mineR.comment, hidden: !!mineR.hidden_at } : null,
               list: list.map(r => ({ id: r.id, name: nameOf(r.author_id), stars: r.stars, comment: r.comment, created_at: r.created_at, own: r.author_id === me() })) };
    },
    async reviewCourse(pid, o) {
      const p = courseOf(pid);
      if (!signedIn()) fail('sign in first');
      if (mine(p)) fail(L('noSelfReview'));
      if (!enrolments.has(p.id) && !paid(p)) fail(L('reviewWho'));
      const { stars, comment } = checkReview(o);
      const old = reviews.find(r => r.post_id === p.id && r.author_id === me());
      if (old) Object.assign(old, { stars, comment, created_at: new Date().toISOString() });
      else reviews.push({ id: id('rev'), post_id: p.id, author_id: me(), stars, comment, created_at: new Date().toISOString() });
      return true;
    },

    // ---------- questions: anyone signed in asks, the course author answers ----------
    async courseQuestions(pid) {
      const p = courseOf(pid);
      return questions.filter(x => x.post_id === p.id && shown(x)).sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map(x => ({ id: x.id, name: nameOf(x.author_id), text: x.text, answer: x.answer, created_at: x.created_at, answered_at: x.answered_at, own: x.author_id === me() }));
    },
    async askQuestion(pid, text) {
      const p = courseOf(pid);
      if (!signedIn()) fail('sign in first');
      if (questions.filter(x => x.author_id === me() && x.post_id === p.id && !x.answer).length >= 5) fail('wait for answers to your earlier questions first');
      const q = { id: id('q'), post_id: p.id, author_id: me(), text: checkQuestion(text), answer: null, created_at: new Date().toISOString(), answered_at: null };
      questions.push(q);
      return q.id;
    },
    async answerQuestion(qid, text) {
      const q = questions.find(x => x.id === qid) ?? fail('question not found');
      if (!mine(raw(q.post_id))) fail(L('onlyAuthorAns'));
      q.answer = checkAnswer(text);
      q.answered_at = new Date().toISOString();
      return true;
    },

    // ---------- keeping reviews and questions clean (as 0029_learn_moderation.sql) ----------
    async removeCourseItem(kind, itemId) {
      if (!signedIn()) fail('sign in first');
      const list = kind === 'review' ? reviews : kind === 'question' ? questions : fail('unknown kind');
      const x = list.find(y => y.id === itemId) ?? fail('not found');
      const open = f => f.kind === kind && f.item_id === itemId && f.status === 'open';
      if (x.author_id === me()) {
        list.splice(list.indexOf(x), 1);
        for (let i = flags.length - 1; i >= 0; i--) if (flags[i].kind === kind && flags[i].item_id === itemId) flags.splice(i, 1);
        return 'deleted';
      }
      if (helpers.ME.admin) { Object.assign(x, { hidden_at: x.hidden_at ?? new Date().toISOString(), hidden_why: 'admin' }); for (const f of flags.filter(open)) f.status = 'removed'; return 'hidden'; }
      if (kind === 'question' && mine(raw(x.post_id))) { Object.assign(x, { hidden_at: new Date().toISOString(), hidden_why: 'author' }); return 'hidden'; }
      fail(L('modNotAllowed'));
    },
    async flagCourseItem(kind, itemId, reason) {
      if (!signedIn()) fail('sign in first');
      const list = kind === 'review' ? reviews : kind === 'question' ? questions : fail('unknown kind');
      const x = list.find(y => y.id === itemId && shown(y)) ?? fail('not found');
      if (x.author_id === me()) fail(L('modSelfReport'));
      if (!['rude', 'spam', 'false', 'other'].includes(reason)) fail('choose a reason');
      const day = Date.now() - 864e5;
      if (flags.filter(f => f.reporter_id === me() && Date.parse(f.created_at) > day).length >= 20) fail(L('modTooMany'));
      if (!flags.some(f => f.kind === kind && f.item_id === itemId && f.reporter_id === me()))
        flags.push({ kind, item_id: itemId, post_id: x.post_id, reporter_id: me(), reason, status: 'open', created_at: new Date().toISOString() });
      const n = new Set(flags.filter(f => f.kind === kind && f.item_id === itemId && f.status === 'open').map(f => f.reporter_id)).size;
      if (n >= 3) { Object.assign(x, { hidden_at: new Date().toISOString(), hidden_why: 'reports' }); return 'hidden'; }
      return 'reported';
    },
    async adminCourseFlags() {
      if (!helpers.ME.admin) fail('admins only');
      const groups = new Map();
      for (const f of flags.filter(y => y.status === 'open')) {
        const k = f.kind + ':' + f.item_id, g = groups.get(k) ?? { kind: f.kind, id: f.item_id, post_id: f.post_id, reports: 0, reasons: {}, last: f.created_at };
        g.reports++; g.reasons[f.reason] = (g.reasons[f.reason] ?? 0) + 1; if (f.created_at > g.last) g.last = f.created_at;
        groups.set(k, g);
      }
      return [...groups.values()].map(g => {
        const x = (g.kind === 'review' ? reviews : questions).find(y => y.id === g.id);
        return { ...g, course: raw(g.post_id)?.title ?? '', text: x ? (g.kind === 'review' ? x.comment || `${x.stars} ★` : x.text) : '', stars: g.kind === 'review' ? x?.stars ?? null : null,
                 writer: x ? nameOf(x.author_id) : '', hidden: !!x?.hidden_at };
      }).sort((a, b) => b.last.localeCompare(a.last));
    },
    async decideCourseItem(kind, itemId, keep) {
      if (!helpers.ME.admin) fail('admins only');
      const x = (kind === 'review' ? reviews : questions).find(y => y.id === itemId) ?? fail('not found');
      if (!keep) { await this.removeCourseItem(kind, itemId); return true; }
      if (x.hidden_why === 'reports') Object.assign(x, { hidden_at: null, hidden_why: null });
      for (const f of flags.filter(y => y.kind === kind && y.item_id === itemId && y.status === 'open')) f.status = 'kept';
      return true;
    },

    async courseProgress(pid) { return visible(raw(pid)) ? progress(pid) : null; },

    async addLesson(pid, o) {
      editable(pid);
      if (ordered(pid).length >= 200) fail('a course can have at most 200 lessons');
      const l = { kind: o.kind, title: String(o.title ?? '').trim(), body: o.body || null,
                  video_url: o.kind === 'video' ? String(o.video_url ?? '').trim() : null, file_id: o.kind === 'pdf' ? o.file_id : null,
                  minutes: Number(o.minutes) || 0, free_preview: !!o.free_preview, quiz: o.kind === 'quiz' ? o.quiz : null };
      checkLesson(pid, l);
      const row = { id: id('les'), post_id: pid, position: ordered(pid).length + 1, ...l };
      lessons.push(row);
      return row.id;
    },

    async editLesson(lid, o) {
      const l = lessons.find(x => x.id === lid) ?? fail('lesson not found');
      editable(l.post_id);
      const kind = o.kind || l.kind;
      const next = {
        kind, title: 'title' in o ? String(o.title ?? '').trim() : l.title, body: 'body' in o ? (o.body || null) : l.body,
        video_url: kind !== 'video' ? null : 'video_url' in o ? String(o.video_url ?? '').trim() : l.video_url,
        file_id: kind !== 'pdf' ? null : o.file_id || l.file_id,
        minutes: 'minutes' in o ? Number(o.minutes) || 0 : l.minutes, free_preview: 'free_preview' in o ? !!o.free_preview : l.free_preview,
        quiz: kind !== 'quiz' ? null : 'quiz' in o ? o.quiz : l.quiz,
      };
      checkLesson(l.post_id, next);
      Object.assign(l, next);
      return true;
    },

    async reorderLessons(pid, ids) {
      editable(pid);
      const ls = ordered(pid);
      if (!Array.isArray(ids) || ids.length !== ls.length || new Set(ids).size !== ids.length || !ids.every(x => ls.some(l => l.id === x))) {
        fail('send every lesson of this course exactly once');
      }
      ids.forEach((x, i) => { lessons.find(l => l.id === x).position = i + 1; });
      return true;
    },

    async deleteLesson(lid) {
      const i = lessons.findIndex(x => x.id === lid);
      if (i < 0) fail('lesson not found');
      const l = lessons[i];
      editable(l.post_id);
      lessons.splice(i, 1);
      done.delete(lid);
      ordered(l.post_id).forEach((x, k) => { x.position = k + 1; });
      if (l.file_id && !lessons.some(x => x.file_id === l.file_id)) files.delete(l.file_id);
      return true;
    },
  });

  // ---------- sample content (original, clearly marked as a sample) ----------
  const others = Object.values(people).filter(x => x && x.id !== me());
  const bookAuthor = people.yonas ?? others[0] ?? helpers.ME;
  const courseAuthor = people.kidus ?? others[1] ?? others[0] ?? helpers.ME;
  if (typeof post === 'function' && Array.isArray(posts)) {
    const book = post(bookAuthor, { pics: ['book'], category: 'books', title: 'ናሙና PDF፦ የሱቅ ሂሳብ መዝገብ — አጭር መመሪያ', h: 16, negotiable: false,
      body: 'ለማሳያ የተዘጋጀ ነጻ ናሙና መጽሐፍ ነው (እውነተኛ መጽሐፍ አይደለም)። PDF በNekir ውስጥ እንዴት እንደሚነበብ ያሳያል።\nSample book written for the Nekir demo.' });
    posts.push(book);
    store(book.id, 'book', { name: 'sample-shop-ledger.pdf', mime: 'application/pdf', bytes: makePdf(SAMPLE_BOOK) }, true, bookAuthor.id);

    const course = post(courseAuthor, { pics: ['notebook'], category: 'elearning', title: 'ናሙና ኮርስ፦ ለትንሽ ሱቅ መሠረታዊ ሂሳብ (4 ክፍሎች)', h: 22, negotiable: false,
      body: 'ለማሳያ የተዘጋጀ ነጻ ናሙና ኮርስ ነው። የጽሑፍ እና የPDF ክፍሎች አሉት።\nSample course written for the Nekir demo.' });
    posts.push(course);
    const sheet = store(course.id, 'lesson', { name: 'sample-ledger-page.pdf', mime: 'application/pdf', bytes: makePdf(SAMPLE_SHEET) }, true, courseAuthor.id);
    const add = (title, o) => lessons.push({ id: id('les'), post_id: course.id, position: ordered(course.id).length + 1, title,
                                             video_url: null, file_id: null, body: null, minutes: 0, free_preview: false, ...o });
    add('ለምን መዝገብ እንይዛለን?', { kind: 'text', minutes: 4, free_preview: true,
      body: 'መዝገብ መያዝ ሱቅዎ ትርፍ እያገኘ መሆኑን ለማወቅ ይረዳል።\n\n• ዕለታዊ ሽያጭን በዚያው ቀን ይጻፉ።\n• ለሱቁ የገዙትን ሁሉ ለብቻው ይጻፉ።\n• ማታ ማታ ካዝናውን ቆጥረው ከመዝገቡ ጋር ያወዳድሩ።\n\n(ይህ ለማሳያ የተጻፈ ናሙና ትምህርት ነው።)' });
    add('የመዝገብ ቅጽ (PDF)', { kind: 'pdf', minutes: 3, file_id: sheet, body: 'ቅጹን ያትሙት ወይም በደብተርዎ ይቅዱት። (ናሙና)' });
    add('የሳምንቱ ማጠቃለያ', { kind: 'text', minutes: 6,
      body: 'በሳምንቱ መጨረሻ፦\n1. የሽያጩን ድምር ያውጡ።\n2. የግዢውን ድምር ያውጡ።\n3. ሽያጭ ሲቀነስ ግዢ — ከኪራይ እና ከደሞዝ በፊት ያለው ገቢ ነው።\n\nምሳሌ፦ ሽያጭ 12,000 ብር፣ ግዢ 9,500 ብር → 2,500 ብር።\n\n(ናሙና ትምህርት።)' });
    add('አጭር ፈተና', { kind: 'quiz', minutes: 3, body: 'ሦስቱን ክፍሎች ካነበቡ በኋላ ይሞክሩት።',
      quiz: { pass: 60, questions: [
        { q: 'ዕለታዊ ሽያጭ መቼ መጻፍ አለበት?', options: ['በዚያው ቀን', 'በሳምንቱ መጨረሻ', 'በወሩ መጨረሻ'], answer: 0 },
        { q: 'በአንድ ሳምንት ሽያጭ 12,000 ብር፣ ግዢ 9,500 ብር ከሆነ ከኪራይና ከደሞዝ በፊት ያለው ገቢ ስንት ነው?', options: ['21,500 ብር', '2,500 ብር', '9,500 ብር'], answer: 1 },
        { q: 'ካዝናውን መቁጠርና ከመዝገቡ ጋር ማወዳደር የሚመከረው መቼ ነው?', options: ['በዓመት አንድ ጊዜ', 'ገንዘብ ሲጠፋ ብቻ', 'ማታ ማታ'], answer: 2 },
      ] } });

    // what earlier learners said and asked (people from the sample list, never the course author)
    const learners = Object.values(people).filter(x => x?.id && x.id !== courseAuthor.id && x.id !== me() && x.id !== 'u-guest');
    const daysAgo = n => new Date(Date.now() - n * 864e5).toISOString();
    const [l1, l2, l3] = [people.almaz, people.dawit, people.selam].map((x, i) => x ?? learners[i]);
    for (const x of [l1, l2, l3]) if (x) seatOf(x.id).enrolments.set(course.id, { source: 'free', completed_at: null });
    if (l1) reviews.push({ id: id('rev'), post_id: course.id, author_id: l1.id, stars: 5, created_at: daysAgo(12),
      comment: 'ቀላልና ግልጽ ነው። የመዝገብ ቅጹን አትሜ በሱቄ እየተጠቀምኩበት ነው።' });
    if (l2) reviews.push({ id: id('rev'), post_id: course.id, author_id: l2.id, stars: 4, created_at: daysAgo(5),
      comment: 'የሳምንቱ ማጠቃለያ ጠቃሚ ነው። ስለ ዱቤ ሽያጭ ተጨማሪ ምሳሌ ቢኖር ጥሩ ነበር።' });
    if (l3) questions.push({ id: id('q'), post_id: course.id, author_id: l3.id, created_at: daysAgo(4), answered_at: daysAgo(3),
      text: 'የመዝገብ ቅጹን በስልኬ በኤክሴል ወይም በጉግል ሺትስ መጠቀም እችላለሁ?',
      answer: 'አዎ። ዓምዶቹን (ቀን፣ ዕቃ፣ ብዛት፣ ዋጋ፣ ድምር) እንዳሉ ይቅዱ፤ ድምሩን ስልኩ ራሱ ያሰላልዎታል።' });
    if (l1) questions.push({ id: id('q'), post_id: course.id, author_id: l1.id, created_at: daysAgo(1), answered_at: null, answer: null,
      text: 'የዱቤ ሽያጭን በዚሁ መዝገብ ውስጥ እንዴት እጽፈዋለሁ?' });
  }
  return demo;
}
