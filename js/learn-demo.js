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
import { learnKind, checkFile } from './learn.js?v=bd0c925d6e';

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
  const seat = () => (seats[me()] ??= { enrolments: new Map(), done: new Set() });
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
    if (!['video', 'pdf', 'text'].includes(o.kind)) fail('choose video, PDF or text');
    const title = String(o.title ?? '').trim();
    if (title.length < 2 || title.length > 140) fail('the lesson title must be 2 to 140 characters');
    if (o.kind === 'video' && !/^https:\/\/((www|m)\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)[A-Za-z0-9_-]{11}([?&#/]\S*)?$|^https:\/\/(www\.|player\.)?vimeo\.com\/(video\/)?\d{6,12}([?#/]\S*)?$/.test(o.video_url ?? '')) fail('use a YouTube or Vimeo link');
    if (o.kind === 'pdf') { const f = files.get(o.file_id); if (!f || f.post_id !== pid || f.role !== 'lesson') fail('add the PDF for this lesson'); }
    if (o.kind === 'text' && !String(o.body ?? '').trim()) fail('write the lesson text');
    if (String(o.body ?? '').length > 20000) fail('the lesson text is too long (20,000 characters at most)');
    const m = Number(o.minutes ?? 0);
    if (!(m >= 0 && m <= 600)) fail('minutes must be between 0 and 600');
  };
  const shape = l => ({ id: l.id, post_id: l.post_id, position: l.position, title: l.title, kind: l.kind, body: l.body ?? null,
    video_url: l.video_url ?? null, file_id: l.file_id ?? null, file_name: files.get(l.file_id)?.name ?? null,
    minutes: l.minutes ?? 0, free_preview: !!l.free_preview, done: done.has(l.id) });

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
          ...(edit ? { body: l.body ?? null, video_url: l.video_url ?? null, file_id: l.file_id ?? null, file_name: files.get(l.file_id)?.name ?? null } : {}) })),
        progress: progress(pid),
      };
    },

    async fileUrl(fid) {
      const f = files.get(fid) ?? fail('file not found');
      if (!canReadFile(f)) fail(f.blocked ? 'this file was removed after a copyright report' : 'you do not have access to this file yet');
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
      return shape(l);
    },

    async markDone(lid, isDone = true) {
      const l = lessons.find(x => x.id === lid) ?? fail('lesson not found');
      if (!lessonOpen(l)) fail('enrol in this course to open this lesson');
      const p = raw(l.post_id);
      if (isDone) {
        if (!enrolled(p) && free(p) && !mine(p)) enrolments.set(p.id, { source: 'free', completed_at: null });
        done.add(lid);
      } else done.delete(lid);
      const pr = progress(p.id);
      const e = enrolments.get(p.id);
      if (isDone && e && pr.total && pr.done === pr.total) {
        const was = e.completed_at;
        e.completed_at ??= new Date().toISOString();
        return { ...pr, completed_at: e.completed_at, completed_now: !was };
      }
      return pr;
    },

    async courseProgress(pid) { return visible(raw(pid)) ? progress(pid) : null; },

    async addLesson(pid, o) {
      editable(pid);
      if (ordered(pid).length >= 200) fail('a course can have at most 200 lessons');
      const l = { kind: o.kind, title: String(o.title ?? '').trim(), body: o.body || null,
                  video_url: o.kind === 'video' ? String(o.video_url ?? '').trim() : null, file_id: o.kind === 'pdf' ? o.file_id : null,
                  minutes: Number(o.minutes) || 0, free_preview: !!o.free_preview };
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

    const course = post(courseAuthor, { pics: ['notebook'], category: 'elearning', title: 'ናሙና ኮርስ፦ ለትንሽ ሱቅ መሠረታዊ ሂሳብ (3 ክፍሎች)', h: 22, negotiable: false,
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
  }
  return demo;
}
