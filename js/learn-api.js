// Supabase version of the library and e-learning methods (rules: supabase/migrations/0009_library.sql,
// and 0022_learn_more.sql for quizzes, my learning, reviews and questions).
// Files go to the private Storage bucket 'library' under <my id>/<post id>/<random>.<ext>; reading uses
// signed URLs, which Storage creates only when private.can_read_object() allows it.
// NOTE: written against the schema and the supabase-js v2 Storage API, not yet run against a live project.
//
// extendApi(api, { sb, rpc, must, uid }) — the same helpers api.js builds inside supabaseApi().
import { checkFile, checkReview, checkQuestion, checkAnswer } from './learn.js?v=b731c2e4cc';

const BUCKET = 'library';
const URL_SECONDS = 60 * 60;              // a signed URL works for one hour
const EXT = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const randomId = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

export function extendApi(api, { sb, rpc, uid }) {
  const storage = () => sb.storage.from(BUCKET);

  return Object.assign(api, {
    learnInfo: postId => rpc('learn_info', { p_post: postId }),

    async fileUrl(fileId, { download = false } = {}) {
      const f = await rpc('open_file', { p_file: fileId });                 // checks access, raises otherwise
      const { data, error } = await storage().createSignedUrl(f.path, URL_SECONDS, download ? { download: f.name || true } : undefined);
      if (error) throw new Error(error.message);
      return data.signedUrl;
    },

    async attachFile(postId, file, { role = 'book', rights = false } = {}) {
      const mime = checkFile(file, role);
      const me = await uid();
      if (!me) throw new Error('not signed in');
      const path = `${me}/${postId}/${randomId()}.${EXT[mime] ?? 'bin'}`;
      const up = await storage().upload(path, file, { contentType: mime, upsert: false, cacheControl: '3600' });
      if (up.error) throw new Error(up.error.message);
      try {
        return await rpc('attach_file', { p_post: postId, p_role: role, p_path: path, p_name: String(file.name ?? '').slice(0, 200),
                                          p_mime: mime, p_size: file.size, p_rights: !!rights });
      } catch (e) {
        await storage().remove([path]).catch(() => {});                     // do not leave an orphan behind
        throw e;
      }
    },

    reportFile: (fileId, reason) => rpc('report_file', { p_file: fileId, p_reason: reason }),
    decideReport: (reportId, uphold) => rpc('decide_report', { p_report: reportId, p_uphold: !!uphold }),
    enrol: postId => rpc('enrol', { p_post: postId }),
    getLesson: lessonId => rpc('get_lesson', { p_lesson: lessonId }),
    markDone: (lessonId, done = true) => rpc('mark_done', { p_lesson: lessonId, p_done: !!done }),
    courseProgress: postId => rpc('course_progress', { p_post: postId }),
    addLesson: (postId, o) => rpc('add_lesson', { p_post: postId, p: o }),
    editLesson: (lessonId, o) => rpc('edit_lesson', { p_lesson: lessonId, p: o }),
    reorderLessons: (postId, ids) => rpc('reorder_lessons', { p_post: postId, p_ids: ids }),
    deleteLesson: lessonId => rpc('delete_lesson', { p_lesson: lessonId }),

    // 0022_learn_more.sql: quizzes graded on the server, my learning, reviews, questions and answers
    submitQuiz: (lessonId, answers) => rpc('submit_quiz', { p_lesson: lessonId, p_answers: Array.isArray(answers) ? answers : [] }),
    myLearning: () => rpc('my_learning', {}),
    courseReviews: postId => rpc('course_reviews', { p_post: postId }),
    async reviewCourse(postId, o) {
      const { stars, comment } = checkReview(o);
      await rpc('review_course', { p_post: postId, p_stars: stars, p_comment: comment });
      return true;
    },
    courseQuestions: postId => rpc('course_questions', { p_post: postId }),
    askQuestion: (postId, text) => rpc('ask_question', { p_post: postId, p_text: checkQuestion(text) }),
    async answerQuestion(questionId, text) {
      await rpc('answer_question', { p_question: questionId, p_text: checkAnswer(text) });
      return true;
    },
    // 0029_learn_moderation.sql: delete your own, hide (course author, questions), remove (admin), report
    removeCourseItem: (kind, id) => rpc('remove_course_item', { p_kind: kind, p_id: id }),
    flagCourseItem: (kind, id, reason) => rpc('flag_course_item', { p_kind: kind, p_id: id, p_reason: reason }),
    adminCourseFlags: () => rpc('admin_course_flags', {}),
    async decideCourseItem(kind, id, keep) { await rpc('decide_course_item', { p_kind: kind, p_id: id, p_keep: !!keep }); return true; },
  });
}

