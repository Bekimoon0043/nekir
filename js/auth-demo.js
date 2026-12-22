// Demo accounts: create an account, log in, log out, Telegram sign-in, linking. No network: accounts live in this
// browser's own storage, so they are still there after a reload but do not exist on any other phone.
// Passwords are kept only as salted PBKDF2 hashes. Real accounts, shared by every device, are in auth-api.js.
//
// Each account sits in its own person in demo.js (demo.takeSeat), so what one person posts, saves or sells is theirs.
// Nobody is signed in on the first visit: browsing is open, and doing something needs an account.
import { checkSignUp, checkEmail, checkPassword, checkName, A } from './auth.js?v=c2c4555402';

const ACCOUNTS = 'nekir_demo_accounts_v1', WORLD = 'nekir_demo_world_v1';
const fail = msg => { throw new Error(msg); };

// sample accounts anyone can open; the password is shown on the log-in page, so it protects nothing
export const SAMPLE_PASSWORD = 'Nekir2019';
export const SAMPLES = [
  { id: 'u-almaz', email: 'almaz@nekir.example', name: 'አልማዝ ተስፋዬ', am: 'የልብስ ሱቅ ባለቤት', en: 'Runs a clothing shop' },
  { id: 'u-dawit', email: 'dawit@nekir.example', name: 'ዳዊት ኃይሌ', am: 'ሹፌር እና የግንባታ እቃ ሻጭ', en: 'Driver, sells building materials' },
  { id: 'u-selam', email: 'selam@nekir.example', name: 'ሰላም ገብሬ', am: 'ገዢ እና ግራፊክ ዲዛይነር', en: 'Buyer and graphic designer' },
  { id: 'u-yonas', email: 'yonas@nekir.example', name: 'ዮናስ በቀለ', am: 'የንዋየ ቅድሳት ሱቅ ባለቤት', en: 'Runs a church goods shop' },
  { id: 'u-kidus', email: 'kidus@nekir.example', name: 'ቅዱስ ትሬዲንግ', am: 'ድርጅት — ጅምላ እና ጨረታ', en: 'Company: wholesale and tenders' },
  { id: 'u-admin', email: 'admin@nekir.example', name: 'የNekir አስተዳዳሪ', am: 'አስተዳዳሪ — ሁሉንም ያጸድቃል፣ ይቆጣጠራል', en: 'Admin: approves and controls everything', admin: true },
];

// ---------- passwords ----------
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const bytes = h => Uint8Array.from(h.match(/../g) ?? [], x => parseInt(x, 16));
async function hash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: 120000 }, key, 256));
}
const canHash = () => !!globalThis.crypto?.subtle;          // false on plain http: such an account lasts until the page closes
const plain = new WeakMap();
async function setPassword(a, password) {
  if (!canHash()) { plain.set(a, password); return; }
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  a.pw = { salt, hash: await hash(password, salt) };
}
async function passwordOk(a, password) {
  if (a.sample) return password === SAMPLE_PASSWORD;
  if (a.pw) return canHash() && (await hash(password, a.pw.salt)) === a.pw.hash;
  return plain.has(a) && plain.get(a) === password;
}

// doing any of these needs an account, and changes something worth keeping
const DOING = ['createPost', 'addPhoto', 'removePhoto', 'toggleFavorite', 'markClosed', 'editPost', 'renewPost', 'respond', 'acceptResponse', 'declineResponse', 'pay', 'cancelDeal', 'confirmReceipt', 'handover',
  'openDispute', 'review', 'requestVerification', 'savePlace', 'addVehicle', 'goOnline', 'requestTrip', 'cancelTrip', 'rateTrip', 'enrol', 'markDone', 'reportFile', 'attachFile',
  'addLesson', 'editLesson', 'deleteLesson', 'reorderLessons', 'report'];

function browserStorage() { try { return globalThis.localStorage ?? null; } catch { return null; } }

export function extendDemo(demo, { storage = browserStorage() } = {}) {
  const read = k => { try { return JSON.parse(storage?.getItem(k) ?? 'null'); } catch { return null; } };
  const write = (k, v) => { try { storage?.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const baseMe = demo.me.bind(demo);
  const blank = { name: null, nameSource: 'user', email: null, telegramId: null, username: null, avatar: null, city: null, locale: null, completed: true, pendingEmail: null };
  const telegramUser = { ...blank, id: 'u-me', nameSource: 'telegram', telegramId: 5550001, username: 'nekir_demo', city: 'Addis Ababa', sample: true };
  const accounts = [telegramUser, ...SAMPLES.map(s => ({ ...blank, id: s.id, name: s.name, email: s.email, city: 'Addis Ababa', sample: true }))];
  let current = null;

  // ---------- kept between visits ----------
  const kept = read(ACCOUNTS);
  if (Array.isArray(kept?.accounts)) for (const a of kept.accounts) if (a?.id && (a.pw || a.telegramId) && !accounts.some(x => x.id === a.id)) accounts.push({ ...blank, ...a, sample: false });
  const saveAccounts = () => write(ACCOUNTS, { accounts: accounts.filter(a => !a.sample && (a.pw || a.telegramId)), current: current?.id ?? null });
  const saveWorld = () => {
    if (!storage) return;
    const w = demo.dump();
    // phone photos can fill the browser's small store; then keep the posts without them
    if (!write(WORLD, w)) write(WORLD, { ...w, posts: w.posts.map(p => ({ ...p, photos: [] })) });
  };
  demo.changed = () => setTimeout(saveWorld, 0);
  demo.forgetWorld = () => { try { storage?.removeItem(WORLD); } catch { /* nothing kept */ } };      // the admin's "start again"
  if (storage) { demo.keepPhotos = typeof FileReader !== 'undefined'; demo.startRules({ auto_approve_posts: false }); try { demo.restore(read(WORLD)); } catch (e) { console.warn('saved demo data not used', e); } }
  const sit = a => {
    current = a;
    const p = demo.takeSeat(a && { id: a.id, name: a.name ?? '' });
    if (a?.name && !a.sample) p.name = a.name;
    saveAccounts();
  };
  sit(accounts.find(a => a.id === kept?.current) ?? null);

  demo.contactOf = pid => { const a = accounts.find(x => x.id === pid); return a && { email: a.email, username: a.username, city: a.city }; };      // for the admin page
  const methods = a => [a.telegramId ? 'telegram' : null, a.email ? 'email' : null].filter(Boolean);
  const view = a => ({ avatar: a.avatar, username: a.telegramId ? a.username : null, telegramLinked: !!a.telegramId, sample: !!a.sample,
    methods: methods(a), email: a.email, pendingEmail: a.pendingEmail, city: a.city, locale: a.locale ?? 'am',
    nameSource: a.nameSource, needsProfile: !a.telegramId && !a.completed });
  const signedIn = () => current ?? fail('sign in first');
  const byEmail = e => accounts.find(a => a.email && a.email.toLowerCase() === String(e).trim().toLowerCase());
  const rename = (a, name) => { a.name = String(name).trim().slice(0, 80); a.nameSource = 'user'; if (!a.sample) demo.takeSeat({ id: a.id }).name = a.name; };
  const newId = () => 'u-' + hex(globalThis.crypto.getRandomValues(new Uint8Array(6)));

  for (const name of DOING) {
    const fn = demo[name];
    if (typeof fn !== 'function') continue;
    demo[name] = async function (...args) {
      signedIn(); if ((await baseMe()).blocked) fail('this account is blocked');
      const out = await fn.apply(demo, args);
      saveWorld(); setTimeout(saveWorld, 300);              // the sample person on the other side answers a moment later
      return out;
    };
  }

  Object.assign(demo, {
    samples: SAMPLES, samplePassword: SAMPLE_PASSWORD,
    async me() {
      if (!current) return null;
      const base = await baseMe();
      return { ...base, name: current.name ?? base.name, locale: current.locale ?? base.locale, account: view(current) };
    },
    async account() { return current ? view(current) : null; },
    async authReady() { return true; },

    async signUp(o) {
      const err = checkSignUp(o); if (err) fail(err);
      if (byEmail(o.email)) fail(A('err_taken'));
      const a = { ...blank, id: newId(), name: String(o.name).trim().slice(0, 80), email: String(o.email).trim(), locale: o.locale === 'en' ? 'en' : 'am', completed: false };
      await setPassword(a, o.password);
      accounts.push(a); sit(a); saveWorld();
      return { confirm: false };
    },
    async logIn(email, password) {
      const a = byEmail(email);
      if (!a || !(await passwordOk(a, String(password)))) fail(A('err_login'));
      sit(a); return true;
    },
    async logOut() { sit(null); return true; },
    // the sample people stay, so everyone can try them; an account someone made here can go
    async deleteMyAccount() {
      const a = signedIn();
      if (a.sample) fail(A('delSample'));
      await demo.forgetMe();
      accounts.splice(accounts.indexOf(a), 1);
      sit(null); saveAccounts(); saveWorld();
      return true;
    },
    async signOut() { sit(null); return true; },
    async resetPassword(email) { const e = checkEmail(email); if (e) fail(e); fail(A('noMail')); },
    async updatePassword(pw) {
      const a = signedIn(), e = checkPassword(pw); if (e) fail(e);
      if (a.sample) fail(A('sampleFixed'));
      await setPassword(a, pw); saveAccounts(); return true;
    },

    // the /login code from the bot: in the demo any 6 digits sign in the sample Telegram user
    async signIn(code) {
      if (!/^\d{6}$/.test(String(code ?? '').trim())) fail('wrong or expired code');
      sit(telegramUser); return true;
    },
    async signInWidget(user) {
      if (!user || !Number.isSafeInteger(Number(user.id)) || !user.hash) fail('invalid Telegram sign-in');
      let a = accounts.find(x => x.telegramId === Number(user.id)), isNew = !a;
      if (!a) { a = { ...blank, id: 'u-tg' + Number(user.id), nameSource: 'telegram', telegramId: Number(user.id) }; accounts.push(a); }
      if (a.nameSource === 'telegram') a.name = [user.first_name, user.last_name].filter(Boolean).join(' ') || a.name;
      a.username = user.username ?? null;
      if (/^https:\/\/t\.me\//.test(user.photo_url ?? '')) a.avatar = user.photo_url;
      sit(a); return { is_new: isNew };
    },
    async completeProfile({ name, city, locale } = {}) {
      const a = signedIn(); const e = checkName(name); if (e) fail(e);
      rename(a, name);
      Object.assign(a, { city: String(city ?? '').trim().slice(0, 60) || null, locale: locale === 'en' ? 'en' : 'am', completed: true });
      saveAccounts(); saveWorld();
      return view(a);
    },
    async updateProfile(p = {}) {
      const a = signedIn();
      if ('display_name' in p) { const e = checkName(p.display_name); if (e) fail(e); if (String(p.display_name).trim() !== (await this.me()).name) rename(a, p.display_name); }
      if ('city' in p) a.city = String(p.city ?? '').trim().slice(0, 60) || null;
      if ('locale' in p) { if (!['am', 'en'].includes(p.locale)) fail('language must be am or en'); a.locale = p.locale; }
      if (p.use_telegram_name && a.telegramId) { a.nameSource = 'telegram'; a.name = null; }
      saveAccounts(); saveWorld();
      return view(a);
    },
    async linkTelegram({ code } = {}) {
      const a = signedIn();
      if (a.telegramId) fail('this account is already linked to a Telegram account');
      if (!/^\d{6}$/.test(String(code ?? ''))) return fail('wrong or expired code');
      a.telegramId = 5550000 + accounts.length + 10; a.username = 'nekir_demo_linked'; saveAccounts();
      return { ok: true };
    },
    async linkTelegramWidget(user) {
      const a = signedIn();
      if (a.telegramId) fail('this account is already linked to a Telegram account');
      if (!user?.id || !user.hash) fail('invalid Telegram sign-in');
      const other = accounts.find(x => x !== a && x.telegramId === Number(user.id));
      if (other) accounts.splice(accounts.indexOf(other), 1);          // merged: never two profiles for one person
      a.telegramId = Number(user.id); a.username = user.username ?? null; saveAccounts();
      return { ok: true };
    },
    async addEmailLogin(email, password) {
      const a = signedIn();
      const e = checkEmail(email) || checkPassword(password); if (e) fail(e);
      if (a.sample) fail(A('sampleFixed'));
      if (byEmail(email) && byEmail(email) !== a) fail(A('err_taken'));
      await setPassword(a, password);
      a.email = String(email).trim(); saveAccounts();             // the real service confirms by email first
      return true;
    },
  });
  return demo;
}
