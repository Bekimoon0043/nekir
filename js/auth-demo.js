// Demo accounts: sign up, log in, Telegram sign-in, linking — all in memory, no network.
// The demo has one "seat" (the sample user u-me, whose posts and deals the other screens show).
// Whoever signs in sits in that seat; the account record decides the name, methods and photo shown.
// Signed in by default (as a Telegram user) so every other screen keeps working; log out to see sign-in.
import { checkSignUp, checkEmail, checkPassword, checkName } from './auth.js?v=9e4629110e';

const fail = msg => { throw new Error(msg); };
const initialAvatar = null;   // the demo shows initial-letter avatars (no network)

export function extendDemo(demo) {
  const baseMe = demo.me.bind(demo);
  const telegramUser = { name: null, nameSource: 'telegram', email: null, password: null, telegramId: 5550001,
    username: 'nekir_demo', city: 'Addis Ababa', locale: null, completed: true, pendingEmail: null };
  const accounts = [telegramUser];
  let current = telegramUser;

  const methods = a => [a.telegramId ? 'telegram' : null, a.email ? 'email' : null].filter(Boolean);
  const view = a => ({ avatar: initialAvatar, username: a.telegramId ? a.username : null, telegramLinked: !!a.telegramId,
    methods: methods(a), email: a.email, pendingEmail: a.pendingEmail, city: a.city, locale: a.locale ?? 'am',
    nameSource: a.nameSource, needsProfile: !a.telegramId && !a.completed });
  const signedIn = () => current ?? fail('sign in first');
  const byEmail = e => accounts.find(a => a.email && a.email.toLowerCase() === String(e).trim().toLowerCase());

  Object.assign(demo, {
    async me() {
      if (!current) return null;
      const base = await baseMe();
      return { ...base, name: current.name ?? base.name, locale: current.locale ?? base.locale, account: view(current) };
    },
    async account() { return current ? view(current) : null; },
    async authReady() { return true; },

    async signUp(o) {
      const err = checkSignUp(o); if (err) fail(err);
      if (byEmail(o.email)) fail('an account with this email already exists — log in instead');
      const a = { name: String(o.name).trim().slice(0, 80), nameSource: 'user', email: String(o.email).trim(), password: o.password,
        telegramId: null, username: null, city: null, locale: o.locale === 'en' ? 'en' : 'am', completed: false, pendingEmail: null };
      accounts.push(a); current = a;
      return { confirm: false };
    },
    async logIn(email, password) {
      const a = byEmail(email);
      if (!a || a.password !== password) fail('wrong email or password');
      current = a; return true;
    },
    async logOut() { current = null; return true; },
    async signOut() { current = null; return true; },
    async resetPassword(email) { const e = checkEmail(email); if (e) fail(e); return true; },
    async updatePassword(pw) { const e = checkPassword(pw); if (e) fail(e); signedIn().password = pw; return true; },

    // the /login code from the bot: in the demo any 6 digits sign in the sample Telegram user
    async signIn(code) {
      if (!/^\d{6}$/.test(String(code ?? '').trim())) fail('wrong or expired code');
      current = telegramUser; return true;
    },
    async signInWidget(user) {
      if (!user || !Number.isSafeInteger(Number(user.id)) || !user.hash) fail('invalid Telegram sign-in');
      let a = accounts.find(x => x.telegramId === Number(user.id));
      if (!a) {
        a = { name: null, nameSource: 'telegram', email: null, password: null, telegramId: Number(user.id), username: null,
          city: null, locale: null, completed: true, pendingEmail: null };
        accounts.push(a);
      }
      if (a.nameSource === 'telegram') a.name = [user.first_name, user.last_name].filter(Boolean).join(' ') || a.name;
      a.username = user.username ?? null;
      current = a; return { is_new: false };
    },
    async completeProfile({ name, city, locale } = {}) {
      const a = signedIn(); const e = checkName(name); if (e) fail(e);
      Object.assign(a, { name: String(name).trim().slice(0, 80), nameSource: 'user', city: String(city ?? '').trim().slice(0, 60) || null,
        locale: locale === 'en' ? 'en' : 'am', completed: true });
      return view(a);
    },
    async updateProfile(p = {}) {
      const a = signedIn();
      if ('display_name' in p) { const e = checkName(p.display_name); if (e) fail(e); a.name = String(p.display_name).trim().slice(0, 80); a.nameSource = 'user'; }
      if ('city' in p) a.city = String(p.city ?? '').trim().slice(0, 60) || null;
      if ('locale' in p) { if (!['am', 'en'].includes(p.locale)) fail('language must be am or en'); a.locale = p.locale; }
      if (p.use_telegram_name && a.telegramId) { a.nameSource = 'telegram'; a.name = null; }
      return view(a);
    },
    async linkTelegram({ code } = {}) {
      const a = signedIn();
      if (a.telegramId) fail('this account is already linked to a Telegram account');
      if (!/^\d{6}$/.test(String(code ?? ''))) return fail('wrong or expired code');
      a.telegramId = 5550000 + accounts.length + 10; a.username = 'nekir_demo_linked';
      return { ok: true };
    },
    async linkTelegramWidget(user) {
      const a = signedIn();
      if (a.telegramId) fail('this account is already linked to a Telegram account');
      if (!user?.id || !user.hash) fail('invalid Telegram sign-in');
      const other = accounts.find(x => x !== a && x.telegramId === Number(user.id));
      if (other) accounts.splice(accounts.indexOf(other), 1);          // merged: never two profiles for one person
      a.telegramId = Number(user.id); a.username = user.username ?? null;
      return { ok: true };
    },
    async addEmailLogin(email, password) {
      const a = signedIn();
      const e = checkEmail(email) || checkPassword(password); if (e) fail(e);
      if (byEmail(email) && byEmail(email) !== a) fail('that email belongs to another account');
      a.email = String(email).trim(); a.password = password;     // the real service confirms by email first
      return true;
    },
  });
  return demo;
}
