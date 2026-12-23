// Live (Supabase) version of Global Sales: thin wrappers over supabase/migrations/0025_global.sql. Each method has the
// same name, arguments and answer as its twin in global-demo.js; the rules are checked again in the database.
// Request photos go to the public Storage bucket 'photos' under <my id>/global/<random>.<ext> (sellers see them on
// the board); chat photos go to the private bucket 'global-chat' under <my id>/global-chat/ and come back as signed
// links that last an hour. The database keeps the names. NOTE: tested at the SQL level (tests/global-db.test.mjs), not yet run
// against a live project.
import { cleanLink, PHOTOS } from './global-core.js?v=b731c2e4cc';

const clean = (v, n = 100) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };

export function extendGlobalApi(api, { sb, rpc, uid }) {
  const url = path => (/^https:\/\//.test(path) ? path : sb.storage.from('photos').getPublicUrl(path).data.publicUrl);
  const urls = list => (list ?? []).map(url);
  const board = b => (b ? { ...b, photos: urls(b.photos) } : b);

  // the chosen photos (Blobs after shrinking, or data addresses) uploaded into my own folder; answers their names
  const CHAT = 'global-chat';
  // chat photos: one signed link each, an hour long; a photo that cannot be signed is left out
  async function signed(list) {
    const paths = (list ?? []).filter(x => !/^https:\/\//.test(x));
    if (!paths.length) return list ?? [];
    const { data, error } = await sb.storage.from(CHAT).createSignedUrls(paths, 3600);
    if (error) return [];
    return (data ?? []).map(d => d.signedUrl).filter(Boolean);
  }
  async function upload(list, max, already = 0, bucket = 'photos', folder = 'global') {
    const files = [...(list ?? [])];
    if (!files.length) return [];
    if (files.length > max || files.length + already > max) fail(max === PHOTOS.request_max ? 'at most 4 photos on a request' : max === PHOTOS.msg_max ? 'at most 3 photos in one message' : 'the chat has too many photos; call Nekir');
    const me = (await uid()) ?? fail('sign in first');
    const out = [];
    for (const x of files) {
      const blob = typeof x === 'string' ? (/^data:image\/(jpeg|png|webp);base64,/.test(x) ? await (await fetch(x)).blob() : fail('that photo could not be read')) : x;
      if (!blob?.size) fail('that photo could not be read');
      const type = /^image\/(jpeg|png|webp)$/.test(blob.type) ? blob.type : 'image/jpeg';
      const path = `${me}/${folder}/${crypto.randomUUID().replace(/-/g, '')}.${type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'}`;
      const up = await sb.storage.from(bucket).upload(path, blob, { contentType: type, upsert: false, cacheControl: '31536000' });
      if (up.error) throw new Error(up.error.message);
      out.push(path);
    }
    return out;
  }

  return Object.assign(api, {
    async glHome() { const d = await rpc('gl_home'); return { ...d, board: d.board.map(board) }; },
    async glAsk(o) {
      // title and details go whole: the database refuses them when too long, with the same words as the demo
      const p = { title: String(o.title ?? '').trim(), details: String(o.details ?? '').trim(), kind: o.kind, qty: Number(o.qty || 1), source: o.source || 'any', budget: o.budget === '' || o.budget == null ? null : o.budget,
        show_budget: o.show_budget !== false, link: cleanLink(o.link) ?? clean(o.link, 300), city: o.city, phone: o.phone, need_by: o.need_by || null, open_bids: o.open_bids !== false, agreed: !!o.agreed };
      return rpc('gl_ask', { p: { ...p, photos: await upload(o.photos, PHOTOS.request_max) } });
    },
    async glRequest(id) {
      const r = await rpc('gl_request', { p_id: id });
      return r ? { ...r, photos: urls(r.photos), messages: await Promise.all(r.messages.map(async m => ({ ...m, photos: await signed(m.photos) }))) } : null;
    },
    async glSay(id, text, photos = []) {
      const body = String(text ?? '').trim();
      if (!body && !photos?.length) fail('write a message (1000 letters at most)');
      return rpc('gl_say', { p_id: id, p_text: body, p_photos: await upload(photos, PHOTOS.msg_max, 0, CHAT, CHAT) });
    },
    glAccept: (id, offerId) => rpc('gl_accept', { p_id: id, p_offer: offerId }),
    glCancel: id => rpc('gl_cancel', { p_id: id }),
    glReceived: id => rpc('gl_received', { p_id: id }),
    glRate: (id, o = {}) => rpc('gl_rate', { p_id: id, p: { stars: o.stars ?? null, text: o.text ?? '' } }),

    // ----- the bid board -----
    async glBoard({ kind = '' } = {}) { const d = await rpc('gl_board', { p_kind: kind || null }); return { ...d, items: d.items.map(board) }; },
    glBoardItem: async id => board(await rpc('gl_board_item', { p_id: id })),
    glBid: (id, o) => rpc('gl_bid', { p_id: id, p: { source: o.source, days: o.days, price: o.price, note: o.note ?? '', valid: o.valid ?? null } }),
    glWithdraw: (id, offerId) => rpc('gl_withdraw', { p_id: id, p_offer: offerId }),
    glMyBids: () => rpc('gl_my_bids'),

    // ----- the admin's side -----
    async glDesk() {
      const all = await rpc('gl_desk');
      return { wait: all.filter(r => r.needs), open: all.filter(r => r.status === 'open' && !r.needs), go: all.filter(r => !r.needs && !['open', 'delivered', 'cancelled'].includes(r.status)), done: all.filter(r => ['delivered', 'cancelled'].includes(r.status)) };
    },
    glWaiting: () => rpc('gl_waiting'),
    glQuote: (id, o) => rpc('gl_quote', { p_id: id, p: { source: o.source, days: o.days, item: o.item, shipping: o.shipping, duty: o.duty, note: o.note ?? '', valid: o.valid ?? null } }),
    glAdvance: id => rpc('gl_advance', { p_id: id }),
    glStep: (id, ship = null) => rpc('gl_step', { p_id: id, p_ship: ship }),
    glShipment: (id, ship) => rpc('gl_shipment', { p_id: id, p_ship: ship ?? null }),
    glClose: (id, reason = '') => rpc('gl_close', { p_id: id, p_reason: reason ?? '' }),
  });
}
