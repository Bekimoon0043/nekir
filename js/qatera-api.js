// Live (Supabase) version of Nekir Qatera: thin wrappers over supabase/migrations/0024_qatera.sql. Each method has the
// same name, arguments and answer as its twin in qatera-demo.js. The database keeps the rules (prices, owners, states,
// the collection code); this file only sorts what it sends into the shapes the screens already know, using the same
// helpers as the demo (qatera-core.js) for what depends on the clock (late, storage fee, can claim, ledger).
// NOTE: written against the schema and tested at the SQL level (tests/qatera-db.test.mjs), not yet run against a live project.
import { dueBy, isLate, storageFee, canClaim, refundMax, loadable, loadedKg, fillPct, etaFor, ledgerFor, ledgerSums } from './qatera-core.js?v=b731c2e4cc';

const NUM = ['kg', 'kg_final', 'l', 'w', 'h', 'value', 'storage_paid', 'capacity', 'pieces'];
const QNUM = ['km', 'kg', 'freight', 'fragile', 'cover', 'total'];
const num = (o, keys) => { for (const k of keys) if (o[k] != null) o[k] = Number(o[k]); return o; };

export function extendQateraApi(api, { sb, rpc, uid }) {      // eslint-disable-line no-unused-vars
  // the screens know the demo's words: "sign in first", "the code is not right"
  const call = async (fn, args) => {
    try { return await rpc(fn, args); }
    catch (e) {
      const out = /not signed in/.test(e.message) || (/permission denied for function/.test(e.message) && !(await uid()));
      throw new Error(out ? 'sign in first' : e.message);
    }
  };
  const parcel = p => {
    const x = num({ ...p }, NUM);
    if (x.quote) x.quote = num({ ...x.quote }, QNUM);
    if (x.claim) x.claim = { ...x.claim, refund: Number(x.claim.refund ?? 0) };
    return x;
  };
  const truck = d => num({ ...d }, ['capacity', 'kg']);
  const full = (p, me) => ({ ...p, mine: p.sender_id === me, pin: p.sender_id === me ? p.pin : null,
    due: dueBy(p), late: isLate(p), storage: storageFee(p), can_claim: p.sender_id === me && canClaim(p), refund_max: refundMax(p) });
  const forDesk = p => ({ id: p.id, code: p.code, what: p.what, pieces: p.pieces, kg: p.kg_final ?? p.kg, fragile: p.fragile, from_city: p.from_city, to_city: p.to_city, to_agent: p.to_agent, sender_name: p.sender_name, sender_phone: p.sender_phone,
    to_name: p.to_name, to_phone: p.to_phone, payer: p.payer, paid: p.paid, total: p.quote.total, status: p.status, dep: p.dep, want_dep: p.want_dep ?? null, created_at: p.created_at,
    storage: storageFee(p), late: isLate(p), claim: p.claim ?? null, refund_max: refundMax(p), value: p.value, insure: p.insure });
  const depView = (d, parcels) => ({ ...d, kg: loadedKg(d, parcels), pct: fillPct(d, parcels), parcels: parcels.filter(p => p.dep === d.id).map(forDesk) });

  return Object.assign(api, {
    async qtHome() {
      const [h, me] = await Promise.all([call('qt_home'), uid()]);
      return { rates: num({ ...h.rates }, Object.keys(h.rates ?? {})), agents: h.agents,
        departures: h.trucks.map(truck).map(d => ({ id: d.id, from_agent: d.from_agent, to_agent: d.to_agent, from_city: d.from_city, to_city: d.to_city, leaves_at: d.leaves_at, status: d.status,
          pct: Math.min(100, Math.round(d.kg * 100 / (d.capacity || 1))), eta: etaFor(d, d.to_city) })),
        mine: h.mine.map(parcel).map(p => full(p, me)), agent: h.agent ?? null, admin: !!h.admin, verified: !!h.verified };
    },
    qtBook: o => call('qt_book', { p: { from_agent: o.from_agent, to_agent: o.to_agent, what: o.what, kg: o.kg, l: o.l || null, w: o.w || null, h: o.h || null, pieces: o.pieces || 1,
      fragile: !!o.fragile, value: o.value || 0, insure: !!o.insure, to_name: o.to_name, to_phone: o.to_phone, sender_phone: o.sender_phone, payer: o.payer, agreed: !!o.agreed, dep: o.dep || null } }),
    async qtParcel(id) {
      const [p, me] = await Promise.all([call('qt_parcel', { p_parcel: id }), uid()]);
      return p ? full(parcel(p), me) : null;
    },
    qtTrack: async code => (await call('qt_track', { p_code: String(code ?? '') })) ?? null,
    qtCancel: id => call('qt_cancel', { p_parcel: id }),

    // ----- becoming an agent -----
    qtApply: o => call('qt_apply', { p: { city: o.city, name: o.name, area: o.area, phone: o.phone, hours: o.hours ?? '' } }),
    qtAgentQueue: () => call('qt_agent_queue'),
    qtDecideAgent: (id, yes, reason = '') => call('qt_decide_agent', { p_agent: id, p_yes: !!yes, p_reason: reason || null }),

    // ----- the agent's desk -----
    async qtDesk(as = null) {
      const k = await call('qt_desk', { p_as: as || null });
      const parcels = k.parcels.map(parcel), deps = k.trucks.map(truck), a = k.agent, ledger = ledgerFor(a.id, parcels), sums = ledgerSums(ledger);
      const out = deps.filter(d => d.from_agent === a.id && d.status === 'loading').map(d => depView(d, parcels));
      return { agent: a, as: k.as ?? null, depots: k.depots, others: k.others,
        incoming: parcels.filter(p => p.status === 'booked' && p.from_agent === a.id).map(forDesk),
        stored: parcels.filter(p => p.status === 'stored' && p.at === a.id && !p.dep).map(forDesk),
        loading: out.map(d => ({ ...d, fits: parcels.filter(p => !p.dep && loadable(p, d)).map(p => p.id) })),
        arriving: deps.filter(d => d.to_agent === a.id && d.status === 'moving').map(d => depView(d, parcels)),
        handover: parcels.filter(p => p.status === 'arrived' && p.at === a.id).map(forDesk),
        claims: parcels.filter(p => p.claim && (k.admin || p.from_agent === a.id || p.to_agent === a.id))
          .sort((x, y) => (x.claim.status === 'open' ? 0 : 1) - (y.claim.status === 'open' ? 0 : 1) || String(y.claim.at).localeCompare(String(x.claim.at))).map(forDesk),
        ledger, earned: sums.total, owed: sums.owed, paid_out: sums.paid, admin: !!k.admin,
        handled: parcels.filter(p => (p.from_agent === a.id && !['booked', 'cancelled'].includes(p.status)) || (p.to_agent === a.id && p.status === 'delivered')).length };
    },
    qtReceive: (id, { kg, paid = false } = {}, as = null) => call('qt_receive', { p_parcel: id, p_kg: kg === '' || kg == null ? null : Number(kg), p_paid: !!paid, p_as: as || null }),
    qtNewTruck: (o, as = null) => call('qt_new_truck', { p: { to_agent: o.to_agent, plate: o.plate, driver: o.driver, driver_phone: o.driver_phone, capacity: o.capacity,
      leaves_at: o.leaves_at && !Number.isNaN(+new Date(o.leaves_at)) ? new Date(o.leaves_at).toISOString() : null }, p_as: as || null }),
    qtLoad: (id, depId, as = null) => call('qt_load', { p_parcel: id, p_truck: depId, p_as: as || null }),
    qtUnload: (id, as = null) => call('qt_unload', { p_parcel: id, p_as: as || null }),
    qtDepart: (depId, as = null) => call('qt_depart', { p_truck: depId, p_as: as || null }),
    qtArrive: (depId, as = null) => call('qt_arrive', { p_truck: depId, p_as: as || null }),
    async qtHandOver(id, pin, { paid = false, by = '' } = {}, as = null) {
      const r = await call('qt_hand_over', { p_parcel: id, p_pin: String(pin ?? ''), p_paid: !!paid, p_by: by ?? '', p_as: as || null });
      if (r === 'wrong code') throw new Error('the code is not right');
      if (r === 'locked') throw new Error('too many wrong codes; the sender should call Nekir');
      return true;
    },
    // the list of what is on one truck, for the agents at both ends (and the admin)
    async qtManifest(depId, as = null) {
      const d = await call('qt_manifest', { p_truck: depId, p_as: as || null });
      const parcels = d.parcels.map(parcel).map(forDesk);
      return { ...truck(d), parcels, kg: parcels.reduce((n, p) => n + p.kg, 0), pieces: parcels.reduce((n, p) => n + p.pieces, 0), as: d.as ?? null };
    },

    // ----- claims -----
    qtClaim: (id, { kind, text } = {}) => call('qt_claim', { p_parcel: id, p_kind: kind ?? null, p_text: text ?? '' }),
    // the database works out whether the caller is the admin or one of the parcel's two agents
    qtDecideClaim: (id, { accept = false, refund = 0, answer = '' } = {}, as = null) =>        // eslint-disable-line no-unused-vars
      call('qt_decide_claim', { p_parcel: id, p_accept: !!accept, p_refund: accept ? Number(refund || 0) : 0, p_answer: answer ?? '' }),

    // ----- paying agents their shares (admin) -----
    qtPayout: async (agentId, key = null) => Number(await call('qt_payout', { p_agent: agentId, p_key: key || null })),
  });
}
