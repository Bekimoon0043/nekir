// Live (Supabase) version of Websites by Nekir: thin wrappers over supabase/migrations/0027_sites.sql. Each method has
// the same name, arguments and answer as its twin in sites-demo.js. The rules are checked again in the database; the
// total, the advance and the next step are worked out here from sites-core.js, like the demo does.
// The member's logo and photos go to the private Storage bucket 'site-files' under <member>/<order>/<name>, and are
// shown through links that last an hour.
// NOTE: written against the schema and tested at the SQL level (tests/sites-db.test.mjs), not yet run on a live project.
import { phoneKey } from './shop-core.js?v=b731c2e4cc';
import { EXTRAS, LANGS, CONTENT_KINDS, NEXT, estimate, advanceOf, checkOrder, canCancel, cleanLink, cleanBrief, isOver } from './sites-core.js?v=b731c2e4cc';

const BUCKET = 'site-files';
const fail = m => { throw new Error(m); };
const total = r => (r.quote_price != null ? Number(r.quote_price) : estimate(r)?.total ?? null);
const extOf = f => (f?.type === 'image/png' ? 'png' : f?.type === 'image/webp' ? 'webp' : 'jpg');
const randomName = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9]/g, '').slice(0, 32);

// one line of a list, in the demo's shape
const brief = r => ({ id: r.id, code: r.code, name: r.name, pkg: r.pkg, status: r.status, total: total(r), quoted: r.quote_price != null, unread: Number(r.unread ?? 0),
  needs: !!r.needs, created_at: r.created_at, last_at: r.last_at, tickets: Number(r.tickets ?? 0), ...('owner_name' in r ? { owner_name: r.owner_name } : {}) });

export function extendSitesApi(api, { sb, rpc, uid }) {
  const files = () => sb.storage.from(BUCKET);
  const drop = async paths => { if (paths?.length) try { await files().remove(paths); } catch { /* a file left behind is only space */ } };
  async function signed(paths) {
    if (!paths.length) return {};
    try {
      const { data, error } = await files().createSignedUrls(paths, 3600);
      return error ? {} : Object.fromEntries((data ?? []).map(d => [d.path, d.signedUrl]));
    } catch { return {}; }
  }
  const me = async () => (await uid()) ?? fail('sign in first');

  return Object.assign(api, {
    async swHome() {
      const d = await rpc('site_home');
      return { extras: { ...EXTRAS }, admin: !!d.admin, mine: (d.mine ?? []).map(brief), showcase: d.showcase ?? [], waiting: Number(d.waiting ?? 0), done: Number(d.done ?? 0) };
    },
    async swOrder(o) {
      await me();
      const langs = (o.langs ?? []).filter(l => LANGS.includes(l)), examples = (o.examples ?? []).map(x => String(x).trim()).filter(Boolean);
      const bad = checkOrder({ ...o, langs, examples }); if (bad) fail(bad);
      const shop = String(o.shop ?? '').trim();
      return rpc('site_order', { p: { name: o.name, about: o.about, pkg: o.pkg, langs, logo: !!o.logo, writing: !!o.writing, domain: !!o.domain,
        examples: examples.map(cleanLink), shop: /^#\/shop\//.test(shop) ? shop : cleanLink(shop) ?? '',
        budget: o.budget === '' || o.budget == null ? null : Math.round(Number(o.budget)), need_by: o.need_by || null, phone: phoneKey(o.phone), brief: cleanBrief(o.brief) } });
    },
    // the whole order, for the member who ordered it and for the team. Opening it marks the chat as read.
    async swGet(id) {
      const r = await rpc('site_get', { p_order: id });
      if (!r) return null;
      const links = await signed(r.content.map(c => c.src));
      const sum = total(r), out = { ...r, content: r.content.map(c => ({ ...c, src: links[c.src] ?? '' })), estimate: estimate(r), total: sum, advance: sum ? advanceOf(sum) : null,
        can_cancel: r.role === 'owner' && canCancel(r), next: NEXT[r.status] ?? null, rounds_left: EXTRAS.rounds - r.rounds };
      delete out.quote_price;
      return out;
    },
    swSay: async (id, text) => { await rpc('site_say', { p_order: id, p_text: String(text ?? '') }); return true; },
    swAccept: async id => { await rpc('site_accept', { p_order: id }); return true; },
    swCancel: async id => { await rpc('site_cancel', { p_order: id }); return true; },
    swChanges: async (id, text) => { await rpc('site_changes', { p_order: id, p_text: String(text ?? '') }); return true; },
    swApprove: async (id, { showcase = false } = {}) => { await rpc('site_approve', { p_order: id, p_showcase: !!showcase }); return true; },

    // ----- the member's content: a logo, photos, the menu or price list -----
    async swContent(id, kind, list = []) {
      const who = await me(), pics = [...list];
      if (!CONTENT_KINDS.includes(kind)) fail('choose what you are sending');
      if (!pics.length) fail('choose a photo to send');
      if (!pics.every(f => typeof f?.arrayBuffer === 'function' && /^image\/(jpeg|png|webp)$/.test(f.type || 'image/jpeg'))) fail('that photo could not be read');
      const paths = [];
      try {
        for (const f of pics) {
          const path = `${who}/${id}/${randomName()}.${extOf(f)}`;
          const up = await files().upload(path, f, { contentType: f.type || 'image/jpeg', upsert: false, cacheControl: '3600' });
          if (up.error) fail(up.error.message);
          paths.push(path);
        }
        await drop(await rpc('site_content_add', { p_order: id, p_kind: kind, p_paths: paths }));      // a new logo replaces the old one
      } catch (e) { await drop(paths); throw e; }
      return true;
    },
    swContentRemove: async (id, cid) => { await drop([await rpc('site_content_remove', { p_order: id, p_content: cid })]); return true; },
    swMenuText: async (id, text) => { await rpc('site_menu_text', { p_order: id, p_text: String(text ?? '') }); return true; },

    // ----- after launch: the care plan, update requests, the member's review -----
    swCareStart: async id => { await rpc('site_care_start', { p_order: id }); return true; },
    swCareStop: async id => { await rpc('site_care_stop', { p_order: id }); return true; },
    swTicket: (id, text) => rpc('site_ticket', { p_order: id, p_text: String(text ?? '') }),
    swReview: async (id, o = {}) => { await rpc('site_review', { p_order: id, p_stars: Number(o.stars), p_text: String(o.text ?? ''), p_public: !!o.public }); return true; },

    // ----- the team's side (admins) -----
    swWaiting: async () => ((await uid()) ? Number(await rpc('site_waiting')) : 0),
    async swDesk() {
      const all = (await rpc('site_desk')).map(brief).sort((a, b) => String(b.last_at).localeCompare(String(a.last_at)));
      return { wait: all.filter(r => r.needs), price: all.filter(r => !r.needs && ['asked', 'quoted', 'agreed'].includes(r.status)), work: all.filter(r => !r.needs && ['design', 'build', 'review'].includes(r.status)),
        care: all.filter(r => !r.needs && r.status === 'care'), done: all.filter(r => isOver(r)) };
    },
    swTicketDone: async (id, tid, answer) => { await rpc('site_ticket_done', { p_order: id, p_ticket: tid, p_answer: String(answer ?? '') }); return true; },
    swCarePaid: id => rpc('site_care_paid', { p_order: id }),
    swDomainRenew: id => rpc('site_domain_renew', { p_order: id }),
    swQuote: async (id, o = {}) => { await rpc('site_quote', { p_order: id, p: { price: String(o.price ?? '').trim(), days: String(o.days ?? '').trim(), scope: String(o.scope ?? '') } }); return true; },
    swAdvance: async id => { await rpc('site_advance', { p_order: id }); return true; },
    swStep: (id, { preview = '' } = {}) => rpc('site_step', { p_order: id, p_preview: cleanLink(preview) ?? String(preview ?? '') }),
    swLaunch: async (id, o = {}) => { await rpc('site_launch', { p_order: id, p: { url: cleanLink(o.url) ?? String(o.url ?? ''), rest_paid: !!o.rest_paid, care: !!o.care } }); return true; },
    swClose: async (id, reason = '') => { await rpc('site_close', { p_order: id, p_reason: String(reason ?? '') }); return true; },
  });
}
