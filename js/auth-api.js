// Supabase half of accounts (see auth.js for the list of methods).
// Uses only the anon key and the person's own session; every rule is enforced again on the server
// (Supabase Auth, migration 0011 functions, tg-auth).
// NOTE: written against the schema and supabase-js v2, not yet run against a live project.
import { checkSignUp, checkEmail, checkPassword, checkName } from './auth.js?v=b731c2e4cc';

const cfg = globalThis.NEKIR_CONFIG ?? {};
const site = () => location.origin + location.pathname;        // where email links come back to
const photoUrl = fileId => `${cfg.supabaseUrl}/functions/v1/tg-photo?id=${encodeURIComponent(fileId)}`;
const fail = msg => { throw new Error(msg); };

export function shapeAccount(acc) {
  if (!acc) return null;
  return {
    avatar: acc.avatar_tg_file_id ? photoUrl(acc.avatar_tg_file_id) : (acc.avatar_url ?? null),
    username: acc.telegram_username ?? null, telegramLinked: !!acc.telegram_linked,
    methods: acc.methods ?? [], email: acc.email ?? null, pendingEmail: acc.pending_email ?? null,
    city: acc.city ?? null, locale: acc.locale ?? 'am', nameSource: acc.name_source ?? 'user', needsProfile: !!acc.needs_profile,
  };
}

export function extendApi(api, { sb, rpc, must, uid, exchange }) {
  // me() is called by most screens; keep the account part for a short while
  let cache = { id: null, at: 0, acc: null };
  const forget = () => { cache = { id: null, at: 0, acc: null }; };
  sb.auth.onAuthStateChange?.(() => forget());
  async function account() {
    const id = await uid();
    if (!id) return null;
    if (cache.id === id && Date.now() - cache.at < 30000) return cache.acc;
    const acc = shapeAccount(await rpc('my_account'));
    cache = { id, at: Date.now(), acc };
    return acc;
  }
  const baseMe = api.me;
  const baseSignIn = api.signIn;

  // tg-auth with the person's own token (linking needs to know who is signed in)
  async function tgAuthAsMe(body) {
    const token = (await sb.auth.getSession()).data.session?.access_token ?? fail('sign in first');
    const res = await fetch(`${cfg.supabaseUrl}/functions/v1/tg-auth`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${token}` },
      body: JSON.stringify(body) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) fail(out.error ?? 'linking failed');
    return out;
  }

  return Object.assign(api, {
    async me() {
      const m = await baseMe();
      if (!m) return null;
      const acc = await account().catch(() => null);
      return { ...m, account: acc, locale: m.locale ?? acc?.locale };
    },
    account,
    authReady: () => sb.auth.getSession(),

    async signUp(o) {
      const err = checkSignUp(o); if (err) fail(err);
      const data = must(await sb.auth.signUp({
        email: o.email.trim(), password: o.password,
        options: { emailRedirectTo: `${site()}?auth=confirmed`,
          data: { nekir_signup: true, display_name: o.name.trim().slice(0, 80), locale: o.locale === 'en' ? 'en' : 'am', terms: !!o.terms } },
      }));
      forget();
      // with email confirmation on (recommended) there is no session until the link is opened
      return { confirm: !data.session };
    },
    async logIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email: String(email).trim(), password });
      if (error) fail(/confirm/i.test(error.message) ? error.message : 'wrong email or password');
      forget(); return true;
    },
    async logOut() { await sb.auth.signOut(); forget(); return true; },
    // the rules run in the database (0020), then the server shuts the sign-in (functions/delete-account)
    async deleteMyAccount() {
      const { data, error } = await sb.functions.invoke('delete-account', { body: {} });
      if (error) fail(data?.error ?? (await error.context?.json?.().catch(() => null))?.error ?? error.message);
      await sb.auth.signOut(); forget(); return true;
    },
    async signOut() { await sb.auth.signOut(); forget(); return true; },
    async resetPassword(email) {
      const e = checkEmail(email); if (e) fail(e);
      // the answer is the same whether or not the address exists
      await sb.auth.resetPasswordForEmail(String(email).trim(), { redirectTo: `${site()}?auth=reset` });
      return true;
    },
    async updatePassword(pw) {
      const e = checkPassword(pw); if (e) fail(e);
      must(await sb.auth.updateUser({ password: pw })); return true;
    },

    async signIn(code) { const r = await baseSignIn(code); forget(); return r; },
    async signInWidget(user) { await exchange({ widget: user }); forget(); return true; },
    async completeProfile({ name, city, locale } = {}) {
      const e = checkName(name); if (e) fail(e);
      const out = await rpc('complete_profile', { p_name: name, p_city: city || null, p_locale: locale || null, p_accept_terms: false });
      forget(); return shapeAccount(out);
    },
    async updateProfile(p = {}) {
      const out = await rpc('update_profile', { p }); forget(); return shapeAccount(out);
    },
    async linkTelegram({ code } = {}) {
      const out = await rpc('link_telegram_code', { p_code: String(code ?? '').trim() });
      if (!out?.ok) fail(out?.error ?? 'wrong or expired code');
      forget(); return out;
    },
    async linkTelegramWidget(user) { const out = await tgAuthAsMe({ widget: user, link: true }); forget(); return out; },
    async addEmailLogin(email, password) {
      const e = checkEmail(email) || checkPassword(password); if (e) fail(e);
      // Supabase sends a confirmation link to the new address; until it is opened the old login stays.
      must(await sb.auth.updateUser({ email: String(email).trim(), password }, { emailRedirectTo: `${site()}?auth=confirmed` }));
      forget(); return true;
    },
  });
}
