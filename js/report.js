// "Report a problem" on a post, a shop or a person, and the reasons people and admins choose from.
// A reason is stored as a short code, so each reader sees it in their own language; free text is shown as written.
import { esc, getLang, t } from './i18n.js?v=c2c4555402';

const R = {
  scam:      ['ማጭበርበር ወይም ቅድሚያ ክፍያ', 'Scam, or asks for money first'],
  fake:      ['ሐሰተኛ እቃ ወይም መረጃ', 'Fake goods or false information'],
  forbidden: ['የተከለከለ እቃ ወይም አገልግሎት', 'Not allowed on Nekir'],
  rude:      ['ስድብ ወይም ማስፈራራት', 'Insults or threats'],
  photo:     ['ግልጽ ፎቶ ያስፈልጋል', 'Needs a clear photo'],
  price:     ['ዋጋው ትክክል አይመስልም', 'The price does not look right'],
  category:  ['በተሳሳተ ምድብ ተለጥፏል', 'Posted in the wrong category'],
  duplicate: ['ተደጋጋሚ ልጥፍ', 'Posted more than once'],
  no_match:  ['መታወቂያው አልተመሳሰለም', 'The ID did not match'],
  unknown:   ['ደብሩ ሰውየውን/ሴትዮዋን አያውቅም', 'The parish does not know this person'],
  copyright: ['የቅጂ መብት', 'Copyright'],
  account_blocked: ['አስተዳዳሪ የአንዱን ወገን መለያ ስላገደ ገንዘቡ ተይዟል', 'An admin blocked one side\'s account, so the money is kept until this is decided'],
  other:     ['ሌላ', 'Something else'],
};
export const REPORT_REASONS = ['scam', 'fake', 'forbidden', 'rude', 'other'];
// a post can also be in the wrong place, at a wrong price, or there twice (0019)
export const POST_REASONS = ['scam', 'fake', 'forbidden', 'price', 'duplicate', 'category', 'rude', 'other'];
export const reasonText = r => (R[r] ? R[r][getLang() === 'en' ? 1 : 0] : String(r ?? ''));
export const reasonOptions = list => list.map(r => `<option value="${r}">${esc(reasonText(r))}</option>`).join('');

export const reportBox = (kind, id) => `<details class="report"><summary class="small muted">${esc(t('report'))}</summary>
  <form class="card flat stack" data-form="report" data-kind="${esc(kind)}" data-id="${esc(id)}">
    <label>${esc(t('reportWhat'))}<select name="reason" required>${reasonOptions(kind === 'post' ? POST_REASONS : REPORT_REASONS)}</select></label>
    <label>${esc(t('reportMore'))}<textarea name="note" maxlength="1000" rows="3"></textarea></label>
    <button class="btn" type="submit">${esc(t('send'))}</button></form></details>`;

export async function sendReport(f, api) {
  await api.report(f.dataset.kind, f.dataset.id, f.reason.value, f.note.value.trim() || null);
  f.innerHTML = `<p role="status">${esc(t('reportSent'))}</p>`;
}
