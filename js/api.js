// Data layer. With no Supabase settings in config.js the app runs on sample data (demo.js);
// otherwise it talks to Supabase. Both expose the same functions, so the screens do not care which.
// NOTE: the Supabase half has been written against the schema but not yet run against a live project.
import { demo } from './demo.js?v=b731c2e4cc';
import { CATEGORIES, catBySlug } from './categories.js?v=b731c2e4cc';
import { applyFilters } from './filters.js?v=b731c2e4cc';
import { extendApi } from './learn-api.js?v=b731c2e4cc';
import { extendShopApi } from './shop-api.js?v=b731c2e4cc';
import { extendQateraApi } from './qatera-api.js?v=b731c2e4cc';
import { extendGlobalApi } from './global-api.js?v=b731c2e4cc';
import { extendEstateApi } from './estate-api.js?v=b731c2e4cc';
import { extendSitesApi } from './sites-api.js?v=b731c2e4cc';
import { extendAdminApi } from './admin-api.js?v=b731c2e4cc';
import { extendDemo as extendAuthDemo } from './auth-demo.js?v=b731c2e4cc';
import { extendApi as extendAuthApi } from './auth-api.js?v=b731c2e4cc';

const cfg = globalThis.NEKIR_CONFIG ?? {};
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';

export async function createApi() {
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return Object.assign(extendAuthDemo(demo), { botUsername: cfg.botUsername ?? '' });
  const { createClient } = await import(SUPABASE_JS);
  const sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  return supabaseApi(sb);
}

function supabaseApi(sb) {
  const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  const uid = async () => (await sb.auth.getSession()).data.session?.user?.id ?? null;
  const rpc = async (fn, args) => must(await sb.rpc(fn, args));
  let parishCache;
  const parishes = async () => (parishCache ??= must(await sb.from('parishes').select('id, name_am, name_en, city').eq('is_active', true).order('name_en'))
    .map(p => ({ id: p.id, am: p.name_am, en: p.name_en ?? p.name_am, city: p.city })));

  async function people(ids) {
    const list = [...new Set(ids.filter(Boolean))];
    if (!list.length) return {};
    const [rows, ps] = await Promise.all([
      sb.from('public_profiles').select('*').in('id', list).then(must), parishes()]);
    return Object.fromEntries(rows.map(r => [r.id, {
      id: r.id, name: r.display_name, level: r.verified_level, rating: r.avg_rating ? Number(r.avg_rating) : null,
      reviews: r.review_count, deals: r.deals_completed, parish: ps.find(p => p.id === r.home_parish_id) ?? null }]));
  }
  const unknown = id => ({ id, name: '—', level: null, rating: null, reviews: 0, parish: null });

  const POST_COLS = 'id, title, body, direction, kind, category, price_min, negotiable, quantity, unit, min_order, price_tiers, attrs, mode, sealed, closes_at, city, boosted_until, status, review_note, created_at, author_id, photos';
  const photoUrl = path => sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
  async function shapePosts(rows, me) {
    const who = await people(rows.map(r => r.author_id));
    return rows.map(r => ({ ...r, price_min: r.price_min == null ? null : Number(r.price_min),
      boosted: !!r.boosted_until && new Date(r.boosted_until) > new Date(),
      author: who[r.author_id] ?? unknown(r.author_id), mine: r.author_id === me, slots: [],
      photos: (r.photos ?? []).map(path => ({ path, url: photoUrl(path) })) }));
  }

  async function shapeDeal(d, me) {
    const role = d.payer_id === me ? 'payer' : 'provider';
    const otherId = role === 'payer' ? d.provider_id : d.payer_id;
    const [who, code, mine, dispute, node, shop, hold] = await Promise.all([
      people([otherId]),
      role === 'payer' ? sb.from('handover_codes').select('code').eq('deal_id', d.id).maybeSingle().then(must) : null,
      sb.from('reviews').select('deal_id').eq('deal_id', d.id).eq('author_id', me).maybeSingle().then(must),
      sb.from('disputes').select('status, outcome, reason, refund_amount, resolution_note').eq('deal_id', d.id).maybeSingle().then(must),
      d.pickup_node_id ? sb.from('pickup_nodes').select('label_am, label_en').eq('id', d.pickup_node_id).maybeSingle().then(must) : null,
      sb.from('posts').select('pages(delivers)').eq('id', d.post_id).maybeSingle().then(must),
      d.status === 'paid' && d.payment_mode === 'protected' ? sb.from('escrow_holds').select('auto_release_at').eq('deal_id', d.id).maybeSingle().then(must) : null,
    ]);
    return { id: d.id, title: d.terms?.title ?? '', post_id: d.post_id, kind: d.kind, amount: d.amount == null ? null : Number(d.amount),
      platform_fee: Number(d.platform_fee ?? 0), quantity: d.quantity, payment_mode: d.payment_mode, status: d.status, role,
      other: who[otherId] ?? unknown(otherId), code: code?.code ?? null,
      pickup: node ? { am: node.label_am, en: node.label_en ?? node.label_am } : null,
      created_at: d.created_at, reviewed: !!mine, dispute, nekir_delivery: !!shop?.pages?.delivers,
      release_at: hold?.auto_release_at ?? null, cancel_reason: d.terms?.cancel_reason ?? null, cancelled_by_me: d.terms?.cancelled_by === me };
  }

  async function exchange(body) {
    const res = await fetch(`${cfg.supabaseUrl}/functions/v1/tg-auth`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` },
      body: JSON.stringify(body) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.token_hash) throw new Error(out.error ?? 'sign-in failed');
    must(await sb.auth.verifyOtp({ token_hash: out.token_hash, type: 'magiclink' }));
    return true;
  }

  // Qatera, Global Sales, Real Estate and Websites: 0024-0027 (written and tested on PGlite, not yet run live)
  return extendSitesApi(extendEstateApi(extendGlobalApi(extendQateraApi(extendAdminApi(extendShopApi(extendAuthApi(extendApi({
    isDemo: false,
    botUsername: cfg.botUsername ?? '',
    parishes,

    async me() {
      const id = await uid();
      if (!id) return null;
      const [p, level, pend, ps] = await Promise.all([
        sb.from('profiles').select('display_name, home_parish_id, locale, is_platform_admin, blocked_at, blocked_reason').eq('id', id).maybeSingle().then(must),
        rpc('my_level'),
        sb.from('verifications').select('status, reject_reason').eq('profile_id', id).order('created_at', { ascending: false }).limit(5).then(must),
        parishes()]);
      return { id, name: p?.display_name ?? '', level, locale: p?.locale, pendingVerification: pend.some(v => v.status === 'pending'),
               refused: pend[0]?.status === 'rejected' ? pend[0].reject_reason || true : null, admin: !!p?.is_platform_admin, blocked: p?.blocked_at ? p.blocked_reason ?? '—' : null,
               parish: ps.find(x => x.id === p?.home_parish_id) ?? null };
    },
    signIn: code => exchange({ code }),
    signInTelegram: initData => exchange({ initData }),
    async signOut() { await sb.auth.signOut(); return true; },

    async listPosts({ door, direction, category, q, authorId, limit = 40, filters = null, ids = null } = {}) {
      const me = await uid();
      let query = sb.from('posts').select(POST_COLS);
      query = authorId && authorId === me ? query.eq('author_id', me) : query.eq('status', 'live');
      if (authorId && authorId !== me) query = query.eq('author_id', authorId);
      if (direction) query = query.eq('direction', direction);
      if (category) query = query.in('category', [category, ...CATEGORIES.filter(c => c.parent === category).map(c => c.slug)]);
      else if (door) query = query.in('category', CATEGORIES.filter(c => c.door === door).map(c => c.slug));
      if (q) query = query.ilike('title', `%${q.replace(/[%_,()\\]/g, ' ').trim()}%`);
      if (ids) query = query.in('id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']);
      const f = filters;
      if (f?.min != null) query = query.gte('price_min', f.min);
      if (f?.max != null) query = query.lte('price_min', f.max);
      if (f?.city) query = query.ilike('city', `%${f.city.replace(/[%_,()\\]/g, ' ').trim()}%`);
      if (f?.cond) query = query.eq('attrs->>condition', f.cond);
      if (f?.sector) query = query.eq('attrs->>field_sector', f.sector);
      if (f?.jtype) query = query.eq('attrs->>job_type', f.jtype);
      if (f?.place) query = query.eq('attrs->>workplace', f.place);
      if (f?.sort === 'cheap' || f?.sort === 'dear') query = query.order('price_min', { ascending: f.sort === 'cheap', nullsFirst: false });
      const rows = must(await query.order('boosted_until', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).limit(limit));
      const out = await shapePosts(rows, me);
      // verified-only is decided from the author's badge, which shapePosts adds
      return f?.ver ? applyFilters(out, { ver: true, sort: 'new' }) : out;
    },

    async getPost(id) {
      const me = await uid();
      const row = must(await sb.from('posts').select(POST_COLS).eq('id', id).maybeSingle());
      if (!row) return null;
      const [p] = await shapePosts([row], me);
      const [slots, typical] = await Promise.all([
        sb.from('slots').select('id, starts_at, capacity, booked, price').eq('post_id', id).order('starts_at').then(must),
        sb.from('price_board').select('*').eq('category', row.category).limit(1).then(must)]);
      p.slots = slots.map(s => ({ ...s, price: s.price == null ? null : Number(s.price) }));
      p.typical = typical[0] ?? null;
      p.saved = !!me && !!must(await sb.from('favorites').select('post_id').eq('post_id', id).eq('owner_id', me).maybeSingle());
      if (p.mine) {
        const ths = must(await sb.from('threads').select('id, responder_id, last_at').eq('post_id', id).order('last_at', { ascending: false }));
        const cards = must(await sb.from('responses').select('id, thread_id, type, amount, status, sender_id').eq('post_id', id).neq('type', 'message').order('created_at', { ascending: false }));
        const who = await people(ths.map(x => x.responder_id));
        p.threads = ths.map(th => {
          const c = cards.find(x => x.thread_id === th.id && x.sender_id !== me);
          return { id: th.id, other: who[th.responder_id] ?? unknown(th.responder_id), last_at: th.last_at,
                   card: c && { id: c.id, type: c.type, amount: c.amount == null ? null : Number(c.amount), status: c.status } };
        });
      } else if (me) {
        p.myThread = must(await sb.from('threads').select('id').eq('post_id', id).eq('responder_id', me).maybeSingle())?.id ?? null;
      }
      return p;
    },

    createPost: o => rpc('create_post', { p: o }),
    // photos go to the public 'photos' bucket under <me>/<post>/<random>.jpg, then the post records the name
    async addPhoto(postId, blob) {
      const me = await uid();
      const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
      const path = `${me}/${postId}/${crypto.randomUUID().replace(/-/g, '')}.${ext}`;
      const up = await sb.storage.from('photos').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false, cacheControl: '31536000' });
      if (up.error) throw new Error(up.error.message);
      try { return await rpc('add_post_photo', { p_post: postId, p_path: path }); }
      catch (e) { await sb.storage.from('photos').remove([path]).catch(() => {}); throw e; }   // no orphan files
    },
    async removePhoto(postId, path) {
      await rpc('remove_post_photo', { p_post: postId, p_path: path });
      await sb.storage.from('photos').remove([path]).catch(() => {});
    },
    async favorites() {
      const rows = must(await sb.from('favorites').select('post_id').eq('owner_id', await uid()).order('created_at', { ascending: false }));
      return rows.length ? this.listPosts({ ids: rows.map(r => r.post_id), limit: 100 }) : [];
    },
    async favoriteIds() {      // only the ids: the hearts on the cards
      const me = await uid(); if (!me) return [];
      return must(await sb.from('favorites').select('post_id').eq('owner_id', me)).map(r => r.post_id);
    },
    async toggleFavorite(id) {
      const me = await uid();
      const had = must(await sb.from('favorites').select('post_id').eq('post_id', id).eq('owner_id', me).maybeSingle());
      if (had) { must(await sb.from('favorites').delete().eq('post_id', id).eq('owner_id', me)); return false; }
      must(await sb.from('favorites').insert({ owner_id: me, post_id: id })); return true;
    },
    markClosed: (id, reason) => rpc('mark_closed', { p_post: id, p_reason: reason }),
    editPost: (id, o) => rpc('edit_post', { p_post: id, p: o }),           // 0017_owner_edit.sql
    renewPost: id => rpc('renew_post', { p_post: id }),

    async respond({ post, thread = null, type = 'message', amount = null, quantity = null, note = null, slot = null }) {
      const rid = await rpc('respond', { p_post: post, p_type: type, p_thread: thread, p_amount: amount, p_quantity: quantity, p_note: note, p_slot: slot,
                                         p_ref: sessionStorage.getItem('nekir_ref') });
      return thread ?? must(await sb.from('responses').select('thread_id').eq('id', rid).single()).thread_id;
    },

    async listThreads() {
      const me = await uid();
      const ths = must(await sb.from('threads').select('id, post_id, author_id, responder_id, last_at, posts(title)').order('last_at', { ascending: false }).limit(50));
      if (!ths.length) return [];
      const rs = must(await sb.from('responses').select('thread_id, type, note, amount, status, sender_id, created_at')
        .in('thread_id', ths.map(x => x.id)).order('created_at', { ascending: false }).limit(400));
      const who = await people(ths.map(x => (x.author_id === me ? x.responder_id : x.author_id)));
      return ths.map(th => {
        const mine = rs.filter(r => r.thread_id === th.id), last = mine[0];
        const o = th.author_id === me ? th.responder_id : th.author_id;
        return { id: th.id, post_id: th.post_id, post_title: th.posts?.title ?? '', other: who[o] ?? unknown(o), last_at: th.last_at, i_author: th.author_id === me,
                 last_text: last ? (last.note || (last.amount != null ? String(Number(last.amount)) : '')) : '', last_type: last?.type ?? 'message', last_mine: last ? last.sender_id === me : false,
                 open_cards: mine.filter(r => r.type !== 'message' && r.sender_id !== me && r.status === 'sent').length };
      });
    },

    async getThread(id) {
      const me = await uid();
      const th = must(await sb.from('threads').select('id, post_id, author_id, responder_id').eq('id', id).maybeSingle());
      if (!th) return null;
      const o = th.author_id === me ? th.responder_id : th.author_id;
      const [row, rs, ds, who] = await Promise.all([
        sb.from('posts').select(POST_COLS).eq('id', th.post_id).maybeSingle().then(must),
        sb.from('responses').select('id, sender_id, type, amount, quantity, note, status, created_at').eq('thread_id', id).order('created_at').then(must),
        sb.from('deals').select('id, response_id').eq('thread_id', id).then(must),
        people([o])]);
      const [p] = row ? await shapePosts([row], me) : [{ id: th.post_id, title: '', direction: 'offer' }];
      return { id, post: p, other: who[o] ?? unknown(o), iAmAuthor: th.author_id === me,
        responses: rs.map(r => ({ id: r.id, mine: r.sender_id === me, type: r.type, amount: r.amount == null ? null : Number(r.amount),
          quantity: r.quantity, note: r.note ?? '', status: r.status, created_at: r.created_at,
          deal: ds.find(d => d.response_id === r.id)?.id ?? null })) };
    },

    acceptResponse: id => rpc('accept_response', { p_response: id }),
    declineResponse: id => rpc('set_response_status', { p_response: id, p_status: 'declined' }),

    async listDeals() {
      const me = await uid();
      const rows = must(await sb.from('deals').select('*').or(`payer_id.eq.${me},provider_id.eq.${me}`).order('created_at', { ascending: false }).limit(40));
      return Promise.all(rows.map(d => shapeDeal(d, me)));
    },
    async getDeal(id) {
      const me = await uid();
      const d = must(await sb.from('deals').select('*').eq('id', id).maybeSingle());
      if (!d) return null;
      const trip = must(await sb.from('trips').select('id, status, vehicle_class').eq('deal_id', id)
        .in('status', ['requested', 'accepted', 'arrived', 'in_progress', 'completed']).order('requested_at', { ascending: false }).limit(1))[0] ?? null;
      return { ...(await shapeDeal(d, me)), trip };
    },

    async pay(deal, { method, mobile } = {}) {
      const { data, error } = await sb.functions.invoke('pay-init', { body: { purpose: 'deal', subject_id: deal, method: method || undefined, mobile: mobile || undefined } });
      if (error) throw new Error(data?.error ?? error.message);
      return data;                                   // { mode: 'direct' } or { mode: 'hosted', checkout_url }
    },
    confirmReceipt: id => rpc('confirm_receipt', { p_deal: id }),
    cancelDeal: (id, reason) => rpc('cancel_deal', { p_deal: id, p_reason: reason || null }),
    handover: (id, code) => rpc('handover', { p_deal: id, p_code: code }),
    openDispute: (id, reason) => rpc('open_dispute', { p_deal: id, p_reason: reason }),
    review: (id, rating, comment) => rpc('leave_review', { p_deal: id, p_rating: rating, p_comment: comment || null }),

    async prices() {
      return must(await sb.from('price_board').select('*')).map(r => ({ ...r, latest_price: Number(r.latest_price), median_7d: r.median_7d == null ? null : Number(r.median_7d) }));
    },

    async getPage(id) {
      const who = await people([id]);
      if (!who[id]) return null;
      const [posts, revs] = await Promise.all([
        this.listPosts({ authorId: id }),
        sb.from('reviews').select('rating, comment, subject_role, created_at').eq('subject_id', id).order('created_at', { ascending: false }).limit(20).then(must)]);
      return { ...who[id], posts, reviewList: revs.map(r => ({ rating: r.rating, comment: r.comment, role: r.subject_role, at: r.created_at })) };
    },

    // ---- rides and parcels ----
    quoteTrip: (kind, a, b, routeKm = null) => rpc('quote_trip', { p_kind: kind, p_from_lat: a.lat, p_from_lng: a.lng, p_to_lat: b.lat, p_to_lng: b.lng, p_route_km: routeKm }),
    async requestTrip(o) {
      const id = await rpc('request_trip', { p: o });
      // tell nearby drivers on Telegram right away (the scheduled job would take up to 10 minutes)
      sb.functions.invoke('push', { body: { trip_id: id } }).catch(() => {});
      return id;
    },
    async getTrip(id) {
      const me = await uid();
      const tr = must(await sb.from('trips').select('*').eq('id', id).maybeSingle());
      if (!tr) return null;
      const role = tr.customer_id === me ? 'customer' : 'driver';
      const [who, vehicle, codes, deal] = await Promise.all([
        people([tr.customer_id, tr.driver_id]),
        tr.vehicle_id ? sb.from('vehicles').select('plate, make_model, color, class').eq('id', tr.vehicle_id).maybeSingle().then(must) : null,
        role === 'customer' ? sb.from('trip_codes').select('*').eq('trip_id', id).maybeSingle().then(must) : null,
        tr.deal_id ? sb.from('handover_codes').select('deal_id').eq('deal_id', tr.deal_id).maybeSingle().then(must).catch(() => null) : null]);
      const tg = async pid => (pid ? must(await sb.from('public_profiles').select('telegram_username').eq('id', pid).maybeSingle())?.telegram_username : null);
      const person = async pid => (pid ? { ...(who[pid] ?? unknown(pid)), telegram: await tg(pid) } : null);
      return { ...tr, fare: Number(tr.fare), distance_km: Number(tr.distance_km), role, vehicle,
        customer: await person(tr.customer_id), driver: await person(tr.driver_id),
        pin: codes?.start_pin ?? null, code: codes?.dropoff_code ?? null,
        needs_code: tr.kind === 'parcel' && (!tr.deal_id || !!deal || role === 'driver'),
        my_rating: role === 'customer' ? tr.customer_rating : tr.driver_rating };
    },
    async activeTrip() {
      const me = await uid();
      return must(await sb.from('trips').select('id').eq('customer_id', me).in('status', ['requested', 'accepted', 'arrived', 'in_progress']).maybeSingle());
    },
    async listTrips() {
      const me = await uid();
      return must(await sb.from('trips').select('id, kind, status, fare, vehicle_class, pickup_label, dropoff_label, requested_at')
        .or(`customer_id.eq.${me},driver_id.eq.${me}`).order('requested_at', { ascending: false }).limit(20)).map(x => ({ ...x, fare: Number(x.fare) }));
    },
    tripPosition: async id => must(await sb.from('live_vehicles').select('*').eq('trip_id', id).maybeSingle()),
    cancelTrip: id => rpc('cancel_trip', { p_trip: id, p_reason: null }),
    rateTrip: (id, rating, comment) => rpc('rate_trip', { p_trip: id, p_rating: rating, p_comment: comment || null }),
    myVehicles: async () => must(await sb.from('vehicles').select('*').eq('owner_id', await uid()).eq('active', true).order('created_at')),
    addVehicle: async v => must(await sb.from('vehicles').insert({ ...v, owner_id: await uid() })),
    driverState: async () => must(await sb.from('live_positions').select('mode, vehicle_id, trip_id').eq('profile_id', await uid()).maybeSingle()),
    goOnline: id => rpc('go_online', { p_vehicle: id }),
    goOffline: () => rpc('stop_sharing'),
    openTrips: async () => (await rpc('open_trips')).map(x => ({ ...x, fare: Number(x.fare), distance_km: Number(x.distance_km), away_km: Number(x.away_km) })),
    async acceptTrip(id) { await rpc('accept_trip', { p_trip: id }); sb.functions.invoke('push', { body: { trip_id: id } }).catch(() => {}); },
    tripArrived: id => rpc('trip_arrived', { p_trip: id }),
    startTrip: (id, pin) => rpc('start_trip', { p_trip: id, p_pin: pin ?? null }),
    completeTrip: (id, code) => rpc('complete_trip', { p_trip: id, p_code: code ?? null }),
    driverSummary: () => rpc('driver_summary'),

    // ---- map ----
    sharing: null,
    async mapPlaces({ category, mine } = {}) {
      let q = sb.from('map_places').select('*').limit(2000);
      if (mine) q = q.eq('owner_id', await uid());
      if (category) q = q.in('category', [category, ...CATEGORIES.filter(c => c.parent === category).map(c => c.slug)]);
      let rows = must(await q);
      if (mine && !rows.length) {
        // a place that is not on the map yet (e.g. its owner's badge lapsed) is still the owner's to edit
        rows = must(await sb.from('pages').select('id, owner_id, kind, name, about, categories, lat, lng, city, address, phone, telegram')
          .eq('owner_id', await uid()).not('lat', 'is', null).limit(1)).map(p => ({ ...p, category: p.categories?.[0] }));
      }
      return rows;
    },
    mapChurches: async () => must(await sb.from('map_churches').select('*')),
    liveVehicles: async () => must(await sb.from('live_vehicles').select('*').eq('mode', 'public')),
    async dealPosition(dealId) {
      return must(await sb.from('live_vehicles').select('*').eq('deal_id', dealId).maybeSingle());
    },
    savePlace: o => rpc('save_place', { p: o }),
    amCourier: () => rpc('am_courier').catch(() => false),
    startSharing: ({ mode, deal, post }) => rpc('start_sharing', { p_mode: mode, p_post: post ?? null, p_deal: deal ?? null }),
    reportPosition: p => rpc('report_position', { p_lat: p.lat, p_lng: p.lng, p_heading: p.heading ?? null,
                                                  p_speed_kmh: p.speed_kmh ?? null, p_accuracy_m: p.accuracy_m ?? null }),
    stopSharing: () => rpc('stop_sharing'),

    requestVerification: ({ parish, level, idType, idLast4 }) =>
      rpc('request_verification', { p_parish: parish, p_level: level, p_id_type: level === 'member' ? null : idType, p_id_last4: level === 'member' ? null : idLast4 }),
  }, { sb, rpc, must, uid }), { sb, rpc, must, uid, exchange }), { sb, rpc, uid }), { sb, rpc, parishesChanged: () => { parishCache = null; } }), { sb, rpc, uid }), { sb, rpc, uid }), { sb, rpc, uid }), { sb, rpc, uid });
}

export { catBySlug };
