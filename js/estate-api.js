// Live (Supabase) version of Nekir Real Estate: thin wrappers over supabase/migrations/0026_estate.sql. Each method has
// the same name, arguments and answer as its twin in estate-demo.js. The database checks every rule again and gives
// each person only their own part of a project (docs/estate.md, section 5); the shaping below (nearest first, the
// numbered homes, the payment schedule, the vote counts) is the same code from estate-core.js the demo uses.
// Files: papers go to the private 'estate-papers' bucket and are read with signed links; news photos go to the public
// 'photos' bucket. The city someone says they live in stays on the phone, as in the demo.
// NOTE: written against the schema and tested at the SQL level (tests/estate-db.test.mjs), not yet run on a live project.
import { placeOf, publicView, byNearness, placesIn, inside, homesOf, heldBy, joinProblem, canLeave, NEXT, waitProblem, transferProblem, schedule, voteOpen,
  tally, ballotProblem, canPropose, stepProblem, sharedDepth, nearKey, RATES, FORMED, isOver, closesAt, optionList, personRef, homeList, checkDoc, checkNotePhotos, checkRef } from './estate-core.js?v=c2c4555402';

const PAPERS = 'estate-papers', PHOTOS = 'photos';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail = m => { throw new Error(m); };
const newest = (a, b) => b.created_at.localeCompare(a.created_at);
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
// a "data:…;base64,…" file (what the screens hand over, as in the demo) as a Blob to upload
function blobOf(url) {
  const s = String(url ?? ''), type = s.slice(5, s.indexOf(';')), bin = atob(s.slice(s.indexOf(',') + 1)), a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type });
}
// the database's project, with the demo's empty lists filled in
const land = r => ({ waitlist: [], votes: [], calls: {}, paid: {}, docs: [], transfers: [], notes: [], events: [], ...r, members: r.members ?? [] });

export function extendEstateApi(api, { sb, rpc, uid }) {
  const me = () => api.me();
  const idOr = (id, msg = 'project not found') => (UUID.test(String(id ?? '')) ? String(id) : fail(msg));
  const photoUrl = path => sb.storage.from(PHOTOS).getPublicUrl(path).data.publicUrl;
  async function signed(paths) {
    if (!paths.length) return {};
    const { data, error } = await sb.storage.from(PAPERS).createSignedUrls(paths, 3600);
    if (error) return {};
    return Object.fromEntries((data ?? []).map(x => [x.path, x.signedUrl]));
  }
  async function upload(bucket, folder, url) {
    const blob = blobOf(url), path = `${folder}/${crypto.randomUUID().replace(/-/g, '')}.${EXT[blob.type] ?? 'jpg'}`;
    const up = await sb.storage.from(bucket).upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false, cacheControl: '31536000' });
    if (up.error) throw new Error(up.error.message);
    return path;
  }
  const drop = (bucket, paths) => (paths.length ? sb.storage.from(bucket).remove(paths).catch(() => {}) : null);
  const tallyOf = r => tally({ options: r.options, ballots: r.ballots });
  // the place as the forms give it, with the sub-city name tidied as the demo does (core.subOf); the numbers go as typed
  const where = (o, key = 'city') => ({ ...o, sub: placeOf(o, key).sub });

  return Object.assign(api, {
    // `home` is the city; `sub`, `woreda` and `kebele` narrow it, each inside the one before.
    async esHome({ home = '', sub = '', woreda = '', kebele = '' } = {}) {
      const [m, d] = await Promise.all([me(), rpc('estate_home')]);
      const city = home || m?.home_city || 'Addis Ababa', lands = d.lands.map(land);
      let at = placeOf({ city, sub, woreda, kebele });
      if (Number.isNaN(at.woreda) || Number.isNaN(at.kebele) || (!at.sub && (at.woreda || at.kebele))) at = { city, sub: '', woreda: null, kebele: null };
      const gathering = lands.filter(l => l.status === 'gathering'), waiting = d.places;
      const isMember = l => !!m && l.members.some(x => x.id === m.id);
      return { home: city, at, places: placesIn(at, gathering, waiting), here: { lands: gathering.filter(l => inside(l, at)).length, people: waiting.filter(x => inside(x, at)).length },
        admin: !!m?.admin, level: m?.level ?? null, open: byNearness(gathering, at).map(l => publicView(l, m)),
        going: lands.filter(l => ['forming', 'permit', 'building'].includes(l.status)).sort(newest).map(l => publicView(l, m)),
        lands: m ? lands.filter(l => l.role === 'owner').sort(newest).map(l => publicView(l, m)) : [],
        joined: m ? lands.filter(isMember).map(l => publicView(l, m)) : [],
        wishes: d.mine,
        invites: lands.filter(l => d.invited.includes(l.id) && !isMember(l)).map(l => publicView(l, m)),
        waiting: d.waiting, people: waiting.length, done: lands.filter(l => l.status === 'done').length };
    },
    async esList({ home = 'Addis Ababa', kind = '' } = {}) {
      const [m, d] = await Promise.all([me(), rpc('estate_home')]);
      return byNearness(d.lands.map(land).filter(l => l.status === 'gathering' && (!kind || l.kind === kind)), home).map(l => publicView(l, m));
    },
    // A project: everyone sees the public part; the landholder, its members and an admin see more (the database decides).
    async esLand(id) {
      if (!UUID.test(String(id ?? ''))) return null;
      const [m, r] = await Promise.all([me(), rpc('estate_land', { p_land: id })]);
      if (!r) return null;
      const l = land(r), role = r.role ?? null;
      const out = { ...publicView(l, m), role, events: l.events, problem: joinProblem(l, m), can_leave: role === 'member' && canLeave(l), next: NEXT[l.status] ?? null };
      if (role) {
        const urls = await signed(l.docs.map(d => d.path));
        Object.assign(out, { notes: l.notes.map(n => ({ text: n.text, at: n.at, photos: (n.photos ?? []).map(photoUrl) })), reason: l.reason ?? null });
        l.docs = l.docs.map(({ path, ...d }) => ({ ...d, url: urls[path] ?? '' }));
      }
      if (role === 'owner' || role === 'admin') Object.assign(out, { title_no: l.title_no, phone: l.phone, owner_name: l.owner_name });
      const mineRow = m && l.members.find(x => x.id === m.id), held = heldBy(l);
      out.homes = homesOf(l).map(h => ({ ...h, state: h.owner ? 'owner' : mineRow?.homes?.includes(h.no) ? 'mine' : held.has(h.no) ? 'taken' : 'free' }));
      const wpos = m ? l.waitlist.findIndex(w => w.id === m.id) : -1;
      out.my_wait = wpos < 0 ? null : { pos: wpos + 1, units: l.waitlist[wpos].units };
      out.wait_problem = m && !out.my_wait && l.status === 'gathering' ? waitProblem(l, m, 1) : null;
      out.moved_in = !!mineRow?.from_wait;
      if (role) {
        const t = Date.now();
        Object.assign(out, {
          group: l.members.map(x => ({ name: x.name, units: x.units, homes: [...(x.homes ?? [])], parish: x.parish ?? null, me: !!m && x.id === m.id })),
          votes: [...l.votes].reverse().map(v => ({ id: v.id, topic: v.topic, q: v.q, options: [...v.options], closes_at: v.closes_at, closed_at: v.closed_at, at: v.at, by_name: v.by_name, open: voteOpen(v, t), tally: tally(v),
            mine: v.ballots?.[m.id]?.option ?? null, can_vote: !ballotProblem(l, v, m, 0, t), can_close: voteOpen(v, t) && (!!m.admin || v.by === m.id) })),
          can_propose: canPropose(l) && (role === 'admin' || role === 'member'), docs: l.docs, homes_all: l.plan.member_units });
      }
      if (role === 'member') Object.assign(out, { pay: schedule(l, mineRow), transfer: l.transfers.find(x => x.from === m.id && x.status === 'asked') ?? null, transfer_problem: transferProblem(l, m),
        transfer_last: [...l.transfers].reverse().find(x => x.from === m.id && x.status !== 'asked') ?? null });
      if (role === 'owner' || role === 'admin') {
        const book = l.members.map(x => ({ id: x.id, name: x.name, units: x.units, phone: x.phone, ...schedule(l, x) }));
        out.money = { total: book.reduce((s, b) => s + b.total, 0), paid: book.reduce((s, b) => s + b.paid, 0), due: book.reduce((s, b) => s + b.due, 0), overdue: book.reduce((s, b) => s + b.overdue, 0), late: book.filter(b => b.overdue).length };
        if (role === 'admin') out.book = book;
      }
      if (role === 'admin') {
        const next = RATES.stages.find(([st]) => !l.calls?.[st]);
        Object.assign(out, { calls: l.calls, next_call: FORMED.includes(l.status) && next ? next[0] : null, waitlist: l.waitlist, transfers: l.transfers.filter(x => x.status === 'asked'),
          owner_id: l.owner_id, people: l.members, step_problem: stepProblem(l),
          near: [...(r.near ?? [])].sort((a, b) => sharedDepth(b, l) - sharedDepth(a, l)).map(x => ({ ...x, invited: x.invited.includes(l.id), near: nearKey(x, l) })) });
      }
      return out;
    },
    esPost: o => rpc('estate_post', { p: { ...where(o), agreed: !!o.agreed } }),
    async esJoin(id, o) { await rpc('estate_join', { p_land: idOr(id), p: { ...where(o, 'home'), homes: homeList(o.homes), agreed: !!o.agreed } }); return true; },
    async esLeave(id) { await rpc('estate_leave', { p_land: idOr(id, 'you are not in this project') }); return true; },
    // When the homes are all taken, a verified person may wait; they are moved in, in order, when homes are freed.
    esWait: (id, o) => rpc('estate_wait', { p_land: idOr(id), p: { ...where(o, 'home'), agreed: !!o.agreed } }),
    async esUnwait(id) { await rpc('estate_unwait', { p_land: idOr(id) }); return true; },

    // ----- the group: votes (the closing day is the end of the chosen day in this phone's time, as in the demo) -----
    esVoteOpen: (id, o) => rpc('estate_vote_open', { p_land: idOr(id), p: { topic: o.topic, q: o.q, options: optionList(o.options), closes_at: closesAt(o.closes) } }),
    esVote: async (id, voteId, option) => tallyOf(await rpc('estate_vote', { p_land: idOr(id), p_vote: idOr(voteId, 'not found'), p_option: String(option ?? '') })),
    esVoteClose: async (id, voteId) => tallyOf(await rpc('estate_vote_close', { p_land: idOr(id), p_vote: idOr(voteId, 'not found') })),

    // ----- the group: handing a place to someone else (the link to their Nekir page, or its account number) -----
    async esTransfer(id, o) {
      const t = String(o.to ?? '').trim(), ref = personRef(t) ?? (UUID.test(t) ? t : null);
      await rpc('estate_transfer', { p_land: idOr(id), p: { to: ref && UUID.test(ref) ? ref : null, phone: o.phone, note: o.note ?? '' } });
      return true;
    },
    async esTransferCancel(id) { await rpc('estate_transfer_cancel', { p_land: idOr(id, 'not found') }); return true; },
    esWish: o => rpc('estate_wish', { p: where(o) }),
    async esDropWish(id) { await rpc('estate_drop_wish', { p_wish: idOr(id, 'not found') }); return true; },

    // ----- the admin's side -----
    esWaiting: async () => Number(await rpc('estate_waiting')) || 0,
    async esDesk() {
      const d = await rpc('estate_desk'), all = d.lands.map(land).sort(newest), brief = l => ({ ...publicView(l), owner_name: l.owner_name });
      const byCity = {};
      for (const x of d.wishes) (byCity[x.city] ??= { city: x.city, people: 0, homes: 0, kinds: {} }), byCity[x.city].people++, byCity[x.city].homes += x.units, byCity[x.city].kinds[x.kind] = (byCity[x.city].kinds[x.kind] ?? 0) + x.units;
      return { review: all.filter(l => l.status === 'review').map(brief), gathering: all.filter(l => l.status === 'gathering').map(brief), going: all.filter(l => ['forming', 'permit', 'building'].includes(l.status)).map(brief),
        done: all.filter(l => isOver(l)).map(brief),
        demand: Object.values(byCity).sort((a, b) => b.homes - a.homes).map(c => ({ ...c, subs: placesIn({ city: c.city }, [], d.wishes).map(g => ({ sub: g.at.sub, people: g.people })) })) };
    },
    // Approving says the papers were checked at the city land office; a refusal needs a reason the landholder sees.
    async esDecide(id, yes, { checked = false, reason = '' } = {}) { await rpc('estate_decide', { p_land: idOr(id), p_yes: !!yes, p_checked: !!checked, p_reason: reason ?? '' }); return true; },
    async esInvite(id, wishId) { await rpc('estate_invite', { p_land: idOr(id), p_wish: idOr(wishId, 'not found') }); return true; },
    esStep: id => rpc('estate_step', { p_land: idOr(id) }),
    async esProgress(id, pct) { await rpc('estate_progress', { p_land: idOr(id), p_pct: String(pct ?? '') }); return true; },
    // News, with up to four photos (shrunk in the browser first), put in the public photos bucket before the news is saved.
    async esNote(id, text, photos = []) {
      const body = String(text ?? '').trim(); idOr(id);
      if (!body || body.length > 600) fail('write the news (600 letters at most)');
      const bad = checkNotePhotos(photos); if (bad) fail(bad);
      const who = (await uid()) ?? fail('sign in first'), paths = [];
      try {
        for (const u of photos) paths.push(await upload(PHOTOS, `${who}/estate/${id}`, u));
        await rpc('estate_note', { p_land: id, p_text: body, p_photos: paths });
      } catch (e) { await drop(PHOTOS, paths); throw e; }      // no orphan files
      return true;
    },
    // ----- papers: the certificate scan and the site plan, for the landholder, the members and admins only -----
    async esDoc(id, d) {
      idOr(id);
      const bad = checkDoc(d, 0); if (bad) fail(bad);      // how many a project keeps is checked by the database
      const who = (await uid()) ?? fail('sign in first'), path = await upload(PAPERS, `${who}/${id}`, d.url);
      try { return await rpc('estate_doc', { p_land: id, p: { kind: d.kind, name: d.name ?? '', path } }); }
      catch (e) { await drop(PAPERS, [path]); throw e; }
    },
    async esDocRemove(id, docId) {
      const path = await rpc('estate_doc_remove', { p_land: idOr(id), p_doc: idOr(docId, 'not found') });
      await drop(PAPERS, [path]);
      return true;
    },
    // ----- money: an admin calls each stage with a day to pay by, and marks each payment received -----
    async esCall(id, stage, due) { await rpc('estate_call', { p_land: idOr(id), p_stage: String(stage ?? ''), p_due: closesAt(due) }); return true; },
    async esPaid(id, memberId, stage, { ref = '', undo = false } = {}) {
      const bad = checkRef(ref); if (bad) fail(bad);
      await rpc('estate_paid', { p_land: idOr(id), p_member: idOr(memberId, 'this person is not a member'), p_stage: String(stage ?? ''), p_ref: String(ref ?? ''), p_undo: !!undo });
      return true;
    },
    async esTransferDecide(id, tid, yes, reason = '') { await rpc('estate_transfer_decide', { p_land: idOr(id), p_transfer: idOr(tid, 'not found'), p_yes: !!yes, p_reason: reason ?? '' }); return true; },
    async esClose(id, reason = '') { await rpc('estate_close', { p_land: idOr(id), p_reason: reason ?? '' }); return true; },
  });
}
