// Demo version of the admin functions. Same rules as supabase/migrations/0015_admin.sql, in simplified form.
// What an admin decides here changes the sample data in this browser only.
import { PARISHES, catBySlug } from './categories.js?v=c2c4555402';
import { cleanSite, blankSite } from './site.js?v=c2c4555402';

const REASONS = ['scam', 'fake', 'forbidden', 'rude', 'price', 'duplicate', 'category', 'other'];      // as reports_reason_check (0019)
const RANGE = { protected_fee_pct: [0, 20], protected_limit_etb: [0, 1e7], auto_release_days: [1, 30] };

export function extendAdminDemo(demo, h) {
  const { posts, people, vers, deals, rules, post, addThread, addResponse, id, ago, fail } = h;
  const all = () => Object.values(people).filter(p => p.id !== 'u-guest');
  const find = pid => all().find(p => p.id === pid) ?? fail('person not found');
  const iso = () => new Date().toISOString();
  const clean = s => String(s ?? '').trim();
  const S = { reports: [], log: [], site: blankSite(), notices: [], edits: {}, deleted: [], names: {} };
  const changed = () => demo.changed?.();

  const signedIn = () => { if (!h.ME.id || h.ME.id === 'u-guest') fail('sign in first'); };
  const admin = () => { signedIn(); if (!h.ME.admin || h.ME.blocked) fail('admins only'); return h.ME; };
  const note = (action, what, detail = {}) => {
    S.log.unshift({ id: id('log'), action, what, who: h.ME.name, detail, created_at: iso() });
    S.log.length = Math.min(S.log.length, 300);
    changed();
  };

  // ---------- samples, so the page has something to decide ----------
  {
    const { helen, samuel, tola, stopped, selam, yonas, almaz, kidus } = people;
    vers[helen.id] = { status: 'pending', level: 'seller', parish: PARISHES[0], at: Date.now() - 5 * 3600e3, idType: 'fayda', idLast4: '4471' };
    vers[samuel.id] = { status: 'pending', level: 'organisation', parish: PARISHES[1], at: Date.now() - 26 * 3600e3, idType: 'tin', idLast4: '9083', business: 'ሳሙኤል አስመጪ እና ላኪ' };
    stopped.blocked = { at: ago(70), reason: 'ቅድሚያ ክፍያ ተቀብሎ እቃ አልላከም (ናሙና)' };
    posts.push(
      post(yonas, { id: 'p-wait-1', status: 'pending_review', category: 'goods-clothing', pics: ['scarf'], title: 'የጥጥ ሻርፕ — በእጅ የተሸመነ', price_min: 450, quantity: 12, h: 1, attrs: { condition: 'new' } }),
      post(tola, { id: 'p-wait-2', status: 'pending_review', category: 'goods-electronics', title: 'iPhone 15 በ5,000 ብር ብቻ!!!', price_min: 5000, quantity: 50, h: 2,
        body: 'አሁኑኑ ቅድሚያ ክፍያ ይላኩ፤ ዕቃው በፖስታ ይላካል። መደወል አይቻልም።' }));
    const reported = posts.find(p => p.category === 'goods-cosmetics' && p.author === kidus);
    S.reports.push(
      { id: 'rp-1', kind: 'post', target: reported.id, post_id: reported.id, shop: null, person_id: kidus.id, reporter_id: selam.id, title: reported.title, reason: 'fake', note: 'ማሸጊያው ከእውነተኛው ይለያል።', status: 'open', created_at: ago(4) },
      { id: 'rp-2', kind: 'person', target: tola.id, post_id: null, shop: null, person_id: tola.id, reporter_id: almaz.id, title: tola.name, reason: 'scam', note: 'እቃ ሳያሳይ ቅድሚያ ክፍያ ጠየቀኝ።', status: 'open', created_at: ago(9) });
    const candles = posts.find(p => p.category === 'goods-church' && p.author === yonas), th = addThread(candles, selam);
    th.id = 't-sample';
    const r = addResponse(th, selam, { id: 'r-sample', type: 'price_offer', amount: 3600, quantity: 2, status: 'accepted', created_at: ago(60) });
    deals.push({ id: 'd-sample', response: r, post: candles, payer: selam, provider: yonas, kind: 'goods', amount: 3600, quantity: 2, platform_fee: 162,
      payment_mode: 'protected', status: 'disputed', created_at: ago(59), code: '204815',
      dispute: { id: 'ds-sample', status: 'open', reason: 'ከሁለቱ እሽጎች አንዱ ተሰብሮ ነው የደረሰኝ። ግማሹ ገንዘብ እንዲመለስልኝ እጠይቃለሁ።', opened_by: selam.id, created_at: ago(20) } });
    S.log.push({ id: 'log-1', action: 'person.block', what: stopped.name, who: people.admin.name, detail: { reason: stopped.blocked.reason }, created_at: ago(70) });
  }

  // ---------- shapes ----------
  const badge = p => (vers[p.id]?.status === 'approved' ? vers[p.id].level : null);
  const joined = p => p.joined ?? ago(24 * 60);
  const personRow = p => {
    const c = demo.contactOf?.(p.id) ?? {};
    return { id: p.id, name: p.name, email: c.email ?? null, phone: null, telegram: c.username ?? null, city: c.city ?? null,
      level: badge(p), parish: p.parish ?? vers[p.id]?.parish ?? null, blocked_at: p.blocked?.at ?? null, blocked_reason: p.blocked?.reason ?? null,
      admin: !!p.admin, courier: !!p.courier, verifier: !!p.verifier, created_at: joined(p), posts: posts.filter(x => x.author === p).length,
      deals: deals.filter(d => d.payer === p || d.provider === p).length + (p.deals ?? 0),
      reports: S.reports.filter(r => r.person_id === p.id && r.status !== 'dismissed').length };
  };
  const postRow = p => ({ id: p.id, title: p.title, body: p.body, category: p.category, city: p.city ?? null, boosted: !!p.boosted, direction: p.direction, price_min: p.price_min, unit: p.unit, status: p.status,
    review_note: p.review_note ?? null, photos: p.photos, created_at: p.created_at, reports: S.reports.filter(r => r.post_id === p.id && r.status === 'open').length,
    author: { id: p.author.id, name: p.author.name, level: badge(p.author), blocked: !!p.author.blocked } });
  const nameOf = pid => all().find(p => p.id === pid)?.name ?? '';
  const fileReports = () => (demo.fileReports?.() ?? []).map(r => ({ ...r, kind: 'copyright', reason: 'copyright', title: r.post.title, post_id: r.post.id, person_id: r.post.author.id }));
  const reports = () => [...S.reports, ...fileReports()];
  const newest = (a, b) => b.created_at.localeCompare(a.created_at);
  const shopRows = () => (demo.allShops?.() ?? []).map(s => ({ ...s, owner: { id: s.owner_id, name: nameOf(s.owner_id), blocked: !!all().find(p => p.id === s.owner_id)?.blocked } }));
  const disputeRow = d => ({ ...d.dispute, deal_id: d.id, title: d.post.title, buyer_id: d.payer.id, buyer: d.payer.name, seller_id: d.provider.id, seller: d.provider.name,
    amount: d.amount + d.platform_fee, payout_amount: d.amount, messages: [] });
  const within = (x, days) => Date.now() - new Date(x) < days * 864e5;
  const sum = (list, f) => Math.round(list.reduce((n, x) => n + f(x), 0) * 100) / 100;
  const waiting = () => all().filter(p => vers[p.id]?.status === 'pending' || vers[p.id]?.upgrade);

  Object.assign(demo, {
    // ---------- anyone with an account ----------
    async report(kind, rid, reason, text) {
      signedIn();
      if (!REASONS.includes(reason)) fail('choose a reason');
      const p = kind === 'post' ? posts.find(x => x.id === rid) : null, s = kind === 'shop' ? shopRows().find(x => x.id === rid) : null;
      const who = kind === 'post' ? p?.author.id : kind === 'shop' ? s?.owner_id : all().find(x => x.id === rid)?.id;
      if (!who) fail('nothing to report was found');
      if (who === h.ME.id) fail('this is your own');
      if (S.reports.some(r => r.status === 'open' && r.reporter_id === h.ME.id && r.kind === kind && r.target === rid)) fail('you have already reported this');
      S.reports.unshift({ id: id('rp'), kind, target: rid, post_id: p?.id ?? null, shop: s?.handle ?? null, person_id: who, reporter_id: h.ME.id,
        title: p?.title ?? s?.name ?? nameOf(who), reason, note: clean(text).slice(0, 1000) || null, status: 'open', created_at: iso() });
      changed();
      return true;
    },

    // ---------- looking ----------
    async adminHome() {
      admin();
      const done = deals.filter(d => d.status === 'settled' && within(d.created_at, 30));
      return {
        waiting: { people: waiting().length, posts: posts.filter(p => p.status === 'pending_review').length,
          reports: reports().filter(r => r.status === 'open').length, disputes: deals.filter(d => d.dispute?.status === 'open').length },
        people: all().length, people_new: all().filter(p => within(joined(p), 7)).length, blocked: all().filter(p => p.blocked).length,
        posts_live: posts.filter(p => p.status === 'live').length, posts_new: posts.filter(p => within(p.created_at, 7)).length,
        shops: shopRows().filter(s => !s.suspended).length, deals: deals.filter(d => within(d.created_at, 30)).length,
        value: sum(done, d => d.amount ?? 0), fees: sum(done, d => d.platform_fee), held: sum(deals.filter(d => ['paid', 'disputed'].includes(d.status)), d => d.amount + d.platform_fee) };
    },
    async adminQueue() {
      admin();
      return {
        people: waiting().map(p => { const v0 = vers[p.id], v = v0.upgrade ?? v0; return { id: p.id, level: v.level, id_type: v.idType ?? null, id_last4: v.idLast4 ?? null, business_name: v.business ?? null,
          upgrade_from: v0.upgrade ? v0.level : null, created_at: new Date(v.at).toISOString(), first_ok: false, mine: p === h.ME, parish: v.parish, person: personRow(p) }; }).sort((a, b) => -newest(a, b)),
        posts: posts.filter(p => p.status === 'pending_review').map(postRow).sort((a, b) => -newest(a, b)) };
    },
    async adminPeople({ q = '', filter = 'all', limit = 30 } = {}) {
      admin();
      const k = clean(q).toLowerCase(), F = { blocked: p => p.blocked_at, admins: p => p.admin, couriers: p => p.courier, verified: p => p.level, unverified: p => !p.level };
      return all().map(personRow).filter(p => (!k || [p.name, p.email, p.telegram, p.phone].join(' ').toLowerCase().includes(k)) && (!F[filter] || F[filter](p))).sort(newest).slice(0, limit);
    },
    async adminPerson(pid) {
      admin();
      const p = all().find(x => x.id === pid);
      if (!p) return null;
      const v = vers[pid], s = shopRows().find(x => x.owner_id === pid);
      return { ...personRow(p), me: p === h.ME, post_list: posts.filter(x => x.author === p).map(postRow).sort(newest).slice(0, 20),
        requests: v && v.status !== 'none' ? [{ level: v.level, status: v.status, created_at: v.at ? new Date(v.at).toISOString() : joined(p), decided_at: null, reason: v.reason ?? null }] : [],
        report_list: S.reports.filter(r => r.person_id === pid), shop: s ? { id: s.id, handle: s.handle, name: s.name, suspended: s.suspended } : null };
    },
    async adminPosts({ q = '', status = 'all', limit = 30 } = {}) {
      admin();
      const k = clean(q).toLowerCase();
      return posts.filter(p => (status === 'all' || p.status === status) && (!k || [p.title, p.body, p.author.name].join(' ').toLowerCase().includes(k))).map(postRow).sort(newest).slice(0, limit);
    },
    async adminShops(q = '') {
      admin();
      const k = clean(q).toLowerCase();
      return shopRows().filter(s => !k || [s.name, s.handle, s.phone, s.owner.name].join(' ').toLowerCase().includes(k));
    },
    async adminReports(open = true) { admin(); return reports().filter(r => (r.status === 'open') === open).map(r => ({ ...r, person: nameOf(r.person_id), reporter: nameOf(r.reporter_id) })).sort(newest); },
    async adminDisputes(open = true) { admin(); return deals.filter(d => d.dispute && (d.dispute.status === 'open') === open).map(disputeRow); },
    async adminLog(limit = 50) { admin(); return S.log.slice(0, limit); },
    async adminSettings() {
      admin();
      return { settings: { ...rules }, parishes: PARISHES.map(p => ({ id: p.id, am: p.am, en: p.en, city: p.city, active: p.active !== false, people: all().filter(x => x.parish?.id === p.id).length })) };
    },

    // ---------- deciding ----------
    async decideVerification(pid, yes, reason = '') {
      const me = admin(), v = vers[pid];
      if (v?.status !== 'pending' && !v?.upgrade) fail('already decided');
      if (pid === me.id) fail('you cannot verify yourself');
      const p = find(pid);
      if (v.upgrade) {                                   // a verified person asked for a higher level: a no keeps the level they have
        const u = v.upgrade; delete v.upgrade;
        if (yes) { Object.assign(v, { level: u.level, parish: u.parish, idType: u.idType, idLast4: u.idLast4, changed: true }); p.level = u.level; p.parish = u.parish; delete v.upgradeRefused; }
        else v.upgradeRefused = clean(reason) || true;
        note(yes ? 'verification.approve' : 'verification.reject', p.name, yes ? { level: u.level, upgrade: true } : { reason: clean(reason) || null, upgrade: true });
        return;
      }
      Object.assign(v, { status: yes ? 'approved' : 'rejected', reason: yes ? null : clean(reason) || null, changed: true });
      if (yes) { p.level = v.level; p.parish = v.parish; }
      note(yes ? 'verification.approve' : 'verification.reject', p.name, yes ? { level: v.level } : { reason: v.reason });
    },
    async moderatePost(pid, yes, reason = '') {
      admin();
      const p = posts.find(x => x.id === pid) ?? fail('post not found'), to = yes ? 'live' : 'removed';
      if (p.status === to || (yes && p.status === 'closed')) return p.status;
      p.status = to; p.review_note = yes ? null : clean(reason) || null;
      note('post.moderate', p.title, { approve: !!yes, reason: p.review_note });
      return to;
    },
    async adminBlock(pid, on, reason = '') {
      const me = admin(), p = find(pid);
      if (on) {
        if (p === me) fail('you cannot block yourself');
        if (p.admin) fail('take away the admin right first');
        if (!clean(reason)) fail('write a reason');
        p.blocked = { at: iso(), reason: clean(reason).slice(0, 300) };
        // money still held is a decision for a person: it goes to the Disputes tab
        for (const d of deals) if (d.status === 'paid' && (d.payer === p || d.provider === p)) { d.status = 'disputed'; d.dispute = { id: id('ds'), status: 'open', reason: 'account_blocked', opened_by: (d.payer === p ? d.provider : d.payer).id, created_at: iso() }; }
      } else delete p.blocked;
      note(on ? 'person.block' : 'person.unblock', p.name, on ? { reason: p.blocked.reason } : {});
    },
    async adminSetLevel(pid, level, parish = null) {
      const me = admin(), p = find(pid);
      if (p === me) fail('you cannot verify yourself');
      const at = PARISHES.find(x => x.id === parish) ?? p.parish;
      if (level && !['member', 'seller', 'organisation'].includes(level)) fail('choose a level');
      if (level && !at) fail('choose a parish');
      vers[pid] = { status: level ? 'approved' : 'revoked', level: level || null, parish: at, at: Date.now(), changed: true };
      p.level = level || null;
      if (level) p.parish = at;
      note(level ? 'person.badge' : 'person.badge_off', p.name, { level: level || null });
    },
    async adminSetAdmin(pid, on) {
      const me = admin(), p = find(pid);
      if (p === me) fail('another admin must do this');
      if (on && p.blocked) fail('this account is blocked');
      p.admin = !!on;
      note(on ? 'person.admin' : 'person.admin_off', p.name);
    },
    async adminSetVerifier(pid, on) {
      admin();
      const p = find(pid);
      if (on && !badge(p)) fail('this person is not verified');
      p.verifier = !!on;
      note(on ? 'person.verifier' : 'person.verifier_off', p.name);
    },
    async setCourier(pid, on) {
      admin();
      const p = find(pid);
      if (on && !['seller', 'organisation'].includes(badge(p))) fail('couriers need seller-level verification from their parish');
      p.courier = !!on;
      note(on ? 'courier.add' : 'courier.pause', p.name);
    },
    async adminShop(sid, suspended, reason = '') {
      admin();
      const s = demo.suspendShop(sid, !!suspended) ?? fail('shop not found');
      note(suspended ? 'shop.suspend' : 'shop.reopen', s.name, { reason: clean(reason) || null });
    },
    // right: the post comes down, or the shop closes. A person is only marked here; blocking is a separate step.
    async adminDecideReport(rid, right) {
      admin();
      const f = fileReports().find(r => r.id === rid);
      if (f) { demo.decideFileReport(rid, !!right); note(right ? 'file.report.upheld' : 'file.report.dismissed', f.title); return; }
      const r = S.reports.find(x => x.id === rid) ?? fail('report not found');
      if (r.status !== 'open') fail('already decided');
      if (right && r.kind === 'post') await demo.moderatePost(r.post_id, false, r.reason);
      if (right && r.kind === 'shop') await demo.adminShop(r.target, true, r.reason);
      for (const x of S.reports) if (x === r || (x.status === 'open' && x.kind === r.kind && x.kind !== 'person' && x.target === r.target)) x.status = right ? 'upheld' : 'dismissed';
      note(right ? 'report.upheld' : 'report.dismissed', r.title);
    },
    async resolveDispute(did, outcome, refund = null, text = '') {
      admin();
      const d = deals.find(x => x.dispute?.id === did);
      if (d?.dispute.status !== 'open') fail('dispute not open');
      if (!['release_to_seller', 'refund_buyer', 'split'].includes(outcome)) fail('choose an outcome');
      if (outcome === 'split' && !(refund > 0 && refund < d.amount + d.platform_fee)) fail('a split needs a refund amount between 0 and the held amount');
      Object.assign(d.dispute, { status: 'resolved', outcome, refund_amount: outcome === 'split' ? Number(refund) : null, resolution_note: clean(text) || null });
      d.status = outcome === 'refund_buyer' ? 'refunded' : 'settled';
      note('dispute.resolve', d.post.title, { outcome });
    },
    async saveSettings(o) {
      admin();
      for (const [k, v] of Object.entries(o)) {
        const r = RANGE[k];
        const good = k === 'auto_approve_posts' ? typeof v === 'boolean' : r && typeof v === 'number' && v >= r[0] && v <= r[1] && (k !== 'auto_release_days' || Number.isInteger(v));
        if (!good) fail(`this setting is not valid: ${k}`);
      }
      for (const [k, v] of Object.entries(o)) if (rules[k] !== v) { rules[k] = v; note('settings.save', k, { key: k, value: v }); }
    },
    async saveParish(o) {
      admin();
      let p = o.id && PARISHES.find(x => x.id === o.id);
      if (o.id) { if (!p) fail('parish not found'); p.active = !!o.is_active; }
      else {
        if (clean(o.name_am).length < 3) fail('enter the name of the parish');
        p = { id: id('pa'), am: clean(o.name_am), en: clean(o.name_en) || clean(o.name_am), city: clean(o.city) || null, added: true };
        PARISHES.push(p);
      }
      note('parish.save', p.am, { is_active: p.active !== false });
      return p.id;
    },

    // ---------- the whole site (site.js): anyone reads it, an admin changes it ----------
    async siteSettings() { return JSON.parse(JSON.stringify(S.site)); },
    async adminSaveSite(part) {
      admin();
      const keys = Object.keys(part ?? {}).filter(k => ['banner', 'closed', 'rides', 'words', 'cats'].includes(k));
      if (!keys.length) fail('nothing to save');
      S.site = cleanSite({ ...S.site, ...part });
      for (const k of keys) note('site.save', k, { key: 'site.' + k });
      return JSON.parse(JSON.stringify(S.site));
    },

    // ---------- any post: change it, show it first, or remove it for good ----------
    async adminEditPost(pid, o) {
      admin();
      const p = posts.find(x => x.id === pid) ?? fail('post not found'), e = S.edits[pid] ??= {};
      const title = clean(o.title), price = o.price_min === '' || o.price_min == null ? null : Number(o.price_min);
      if (title.length < 3 || title.length > 120) fail('the title needs 3 to 120 letters');
      if (!catBySlug[o.category]) fail('choose a category');
      if (price != null && !(price >= 0 && price <= 1e9)) fail('the price is not valid');
      Object.assign(p, { title, body: clean(o.body).slice(0, 4000), price_min: price, category: o.category, city: clean(o.city).slice(0, 60) || p.city });
      Object.assign(e, { title: p.title, body: p.body, price_min: p.price_min, category: p.category, city: p.city });
      note('post.edit', p.title);
    },
    async adminFeaturePost(pid, on) {
      admin();
      const p = posts.find(x => x.id === pid) ?? fail('post not found');
      p.boosted = !!on; (S.edits[pid] ??= {}).boosted = !!on;
      note(on ? 'post.feature' : 'post.unfeature', p.title);
    },
    async adminDeletePost(pid) {
      admin();
      const i = posts.findIndex(x => x.id === pid);
      if (i < 0) fail('post not found');
      if (deals.some(d => d.post === posts[i])) fail('this post has a deal: take it down instead');      // a deal is someone's record
      const [p] = posts.splice(i, 1);
      if (!S.deleted.includes(pid)) S.deleted.push(pid);
      delete S.edits[pid];
      note('post.delete', p.title);
    },

    // ---------- a person's name ----------
    async adminEditPerson(pid, o) {
      admin();
      const p = find(pid), name = clean(o.name);
      if (name.length < 2 || name.length > 60) fail('the name needs 2 to 60 letters');
      if (name !== p.name) { const was = p.name; p.name = name; S.names[pid] = name; note('person.rename', name, { reason: was }); }
    },

    // ---------- notices from Nekir: to everyone, a group, or one person; shown in the inbox ----------
    async adminNotice(o) {
      admin();
      const am = clean(o.am).slice(0, 500), en = clean(o.en).slice(0, 500), to = clean(o.to);
      if (!am && !en) fail('write the notice');
      if (!['all', 'sellers', 'unverified', 'admins'].includes(to)) find(to);
      const n = { id: id('nt'), to, am, en, by: h.ME.name, created_at: iso() };
      S.notices.unshift(n); S.notices.length = Math.min(S.notices.length, 100);
      note('notice.send', ['all', 'sellers', 'unverified', 'admins'].includes(to) ? to : nameOf(to), { key: 'notice' });
      return n.id;
    },
    async adminNotices() { admin(); return S.notices.map(n => ({ ...n, to_name: ['all', 'sellers', 'unverified', 'admins'].includes(n.to) ? null : nameOf(n.to) })); },
    async adminDeleteNotice(nid) { admin(); const i = S.notices.findIndex(n => n.id === nid); if (i < 0) fail('notice not found'); S.notices.splice(i, 1); changed(); },
    async myNotices() {
      const me = h.ME;
      if (!me?.id || me.id === 'u-guest') return [];
      const lvl = badge(me), fits = n => n.to === 'all' || n.to === me.id || (n.to === 'sellers' && ['seller', 'organisation'].includes(lvl)) || (n.to === 'unverified' && !lvl) || (n.to === 'admins' && me.admin);
      return S.notices.filter(fits).slice(0, 10);
    },

    // ---------- everything at once ----------
    async adminExport() { admin(); return { exported_at: iso(), by: h.ME.name, ...JSON.parse(JSON.stringify(demo.dump())) }; },
    async adminReset() { admin(); demo.forgetWorld?.(); demo.changed = () => {}; return true; },

    // edits to sample posts and names are kept here and laid back on after the posts are back (demo.restore)
    adminRestoreEdits(w) {
      if (!w) return;
      for (const pid of w.deleted ?? []) { const i = posts.findIndex(x => x.id === pid); if (i >= 0) posts.splice(i, 1); }
      for (const [pid, e] of Object.entries(w.edits ?? {})) { const p = posts.find(x => x.id === pid); if (p && (!e.category || catBySlug[e.category])) Object.assign(p, e); }
      for (const [pid, name] of Object.entries(w.names ?? {})) { const p = all().find(x => x.id === pid); if (p) p.name = name; }
    },

    // ---------- kept between visits (demo.dump / demo.restore) ----------
    startRules: o => Object.assign(rules, o),          // the app starts with posts waiting for an admin, like the database
    adminDump: () => ({ ...S, rules: { ...rules }, parishes: PARISHES.map(({ id: i, am, en, city, active, added }) => ({ id: i, am, en, city, active, added })),
      people: all().map(p => ({ id: p.id, blocked: p.blocked ?? null, admin: !!p.admin, courier: !!p.courier, verifier: !!p.verifier })) }),
    adminRestore(w) {
      if (!w || !Array.isArray(w.reports) || !Array.isArray(w.log)) return;
      S.reports = w.reports; S.log = w.log; Object.assign(rules, w.rules);
      S.site = cleanSite(w.site); S.notices = Array.isArray(w.notices) ? w.notices : []; S.edits = w.edits ?? {}; S.deleted = w.deleted ?? []; S.names = w.names ?? {};
      for (const x of w.parishes ?? []) { const p = PARISHES.find(y => y.id === x.id); if (p) p.active = x.active; else if (x.added) PARISHES.push(x); }
      for (const x of w.people ?? []) {
        const p = all().find(y => y.id === x.id);
        if (!p) continue;
        Object.assign(p, { admin: x.admin, courier: x.courier, verifier: x.verifier });
        if (x.blocked) p.blocked = x.blocked; else delete p.blocked;
      }
    },
  });
  return demo;
}
