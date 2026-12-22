// Live (Supabase) version of the admin functions: thin wrappers over supabase/migrations/0015_admin.sql.
// The database checks the admin right on every call; nothing here grants anything.
// NOTE: tested at the SQL level, but not yet run against a live project.
export function extendAdminApi(api, { sb, rpc, parishesChanged }) {
  const url = path => sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
  const post = p => ({ ...p, price_min: p.price_min == null ? null : Number(p.price_min), boosted: p.boosted ?? (!!p.boosted_until && new Date(p.boosted_until) > new Date()), photos: (p.photos ?? []).map(path => ({ path, url: url(path) })) });
  const num = v => (v == null ? null : Number(v));

  return Object.assign(api, {
    report: (kind, id, reason, note = null) => rpc('report', { p_kind: kind, p_id: id, p_reason: reason, p_note: note }),

    adminHome: () => rpc('admin_home'),
    adminQueue: async () => { const q = await rpc('admin_queue'); return { ...q, posts: q.posts.map(post) }; },
    adminPeople: ({ q = '', filter = 'all', limit = 30 } = {}) => rpc('admin_people', { p_q: q || null, p_filter: filter, p_limit: limit }),
    adminPerson: async id => { const p = await rpc('admin_person', { p_profile: id }); return p && { ...p, post_list: p.post_list.map(post) }; },
    adminPosts: async ({ q = '', status = 'all', limit = 30 } = {}) => (await rpc('admin_posts', { p_q: q || null, p_status: status, p_limit: limit })).map(post),
    adminShops: async (q = '') => (await rpc('admin_shops', { p_q: q || null })).map(s => ({ ...s, sales: Number(s.sales) })),
    adminReports: (open = true) => rpc('admin_reports', { p_open: open }),
    adminDisputes: async (open = true) => (await rpc('admin_disputes', { p_open: open })).map(d => ({ ...d, amount: num(d.amount), payout_amount: num(d.payout_amount), refund_amount: num(d.refund_amount) })),
    adminLog: (limit = 50) => rpc('admin_log', { p_limit: limit }),
    adminSettings: () => rpc('admin_settings'),

    decideVerification: (id, yes, reason = null) => rpc('decide_verification', { p_id: id, p_approve: !!yes, p_reason: reason || null }),
    moderatePost: (id, yes, reason = null) => rpc('moderate_post', { p_post: id, p_approve: !!yes, p_reason: reason || null }),
    adminBlock: (id, on, reason = null) => rpc('admin_block', { p_profile: id, p_on: !!on, p_reason: reason || null }),
    adminSetLevel: (id, level, parish = null) => rpc('admin_set_level', { p_profile: id, p_level: level || null, p_parish: parish || null }),
    adminSetAdmin: (id, on) => rpc('admin_set_admin', { p_profile: id, p_on: !!on }),
    adminSetVerifier: (id, on) => rpc('admin_set_verifier', { p_profile: id, p_on: !!on }),
    setCourier: (id, on) => rpc('set_courier', { p_profile: id, p_active: !!on, p_note: null }),
    adminShop: (id, suspended, reason = null) => rpc('admin_shop', { p_shop: id, p_suspended: !!suspended, p_reason: reason || null }),
    adminDecideReport: (id, right) => rpc('admin_decide_report', { p_report: id, p_uphold: !!right }),
    resolveDispute: (id, outcome, refund = null, note = null) => rpc('mediate_dispute', { p_dispute: id, p_outcome: outcome, p_refund: outcome === 'split' ? refund : null, p_note: note || null }),
    saveSettings: o => rpc('admin_save_settings', { p: o }),
    saveParish: async o => { const id = await rpc('admin_save_parish', { p: o }); parishesChanged(); return id; },

    // more admin powers: supabase/migrations/0016_admin_site.sql
    siteSettings: async () => { try { return (await sb.from('settings').select('value').eq('key', 'site').maybeSingle()).data?.value ?? {}; } catch { return {}; } },
    adminSaveSite: part => rpc('admin_save_site', { p: part }),
    adminEditPost: (id, o) => rpc('admin_edit_post', { p_post: id, p: o }),
    adminFeaturePost: (id, on) => rpc('admin_feature_post', { p_post: id, p_on: !!on }),
    adminDeletePost: id => rpc('admin_delete_post', { p_post: id }),
    adminEditPerson: (id, o) => rpc('admin_edit_person', { p_profile: id, p: o }),
    adminNotice: o => rpc('admin_notice', { p: o }),
    adminNotices: () => rpc('admin_notices'),
    adminDeleteNotice: id => rpc('admin_delete_notice', { p_id: id }),
    myNotices: async () => { try { return await rpc('my_notices'); } catch { return []; } },
    adminExport: () => rpc('admin_export'),
    adminReset: async () => { throw new Error('only the demo can start again'); },
  });
}
