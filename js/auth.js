// Accounts: sign in, sign up, complete profile, account settings, profile header.
// Screens are pure functions returning HTML strings (testable in Node); every user string goes through esc().
//
// Who sees what:
//   * Inside the Telegram Mini App sign-in is automatic (main.js sends the signed initData to tg-auth),
//     so these forms are never shown there — signInScreen shows a short "signing you in" note instead.
//   * On the plain web: log in or create an account with an email and password; "Continue with Telegram"
//     (Login Widget) and the 6-digit /login code from the bot are the other ways in.
//   * After signing in people return to the page that asked for it (main.js keeps it in nekir_next).
//
// The data layer adds (demo: auth-demo.js, Supabase: auth-api.js):
//   signUp({name,email,password,locale,terms}) -> {confirm}   logIn(email, password)   logOut()
//   resetPassword(email)   updatePassword(pw)   signIn(code)   signInWidget(user)
//   completeProfile({name,city,locale})   updateProfile({display_name?,city?,locale?,use_telegram_name?})
//   linkTelegram({code})   linkTelegramWidget(user)   addEmailLogin(email, password)   authReady()
//   me() -> {..., account: {avatar, username, telegramLinked, methods[], email, pendingEmail, city, locale, nameSource, needsProfile}}
import { esc, getLang } from './i18n.js?v=c65565385f';
import { icon } from './icons.js?v=c65565385f';
import { Y } from './foryou.js?v=c65565385f';

// ---------- strings (Amharic first; needs a native speaker's review like the rest) ----------
const S = {
  signIn:        ['ግባ', 'Sign in'],
  loginTitle:    ['እንኳን ደህና መጡ', 'Welcome back'],
  loginIntro:    ['ወደ መለያዎ ይግቡ።', 'Log in to your account.'],
  signupTitle:   ['መለያ ይፍጠሩ', 'Create your account'],
  signupIntro:   ['ነጻ ነው፤ አንድ ደቂቃ ይወስዳል።', 'It is free and takes a minute.'],
  gate:          ['ይህን ገጽ ለመጠቀም መለያ ያስፈልጋል።', 'You need an account to use this page.'],
  get1: ['የሚሸጡትን ወይም የሚፈልጉትን ይለጥፉ', 'Post what you sell or need'], get2: ['ለሻጮች በቀጥታ መልዕክት ይላኩ', 'Message sellers and make offers'], get3: ['የNekir ማረጋገጫ ምልክት ያግኙ', 'Get the Nekir verified badge'],
  photoLine:     ['በNekir የተረጋገጡ ሰዎች ጋር ይገበያዩ።', 'Trade with people verified with Nekir.'],
  noAccount:     ['መለያ የለዎትም?', 'New to Nekir?'],
  haveAccount:   ['መለያ አለዎት?', 'Already have an account?'],
  showPw:        ['የይለፍ ቃሉን አሳይ', 'Show password'],
  withCode:      ['ከቦቱ በተላከ ኮድ ይግቡ', 'Use a code from the bot'],
  samples:       ['በናሙና መለያ ይሞክሩ', 'Try a sample account'],
  samplesHint:   ['ለመግባት አንዱን ይጫኑ። የሁሉም የይለፍ ቃል፦', 'Tap one to log in. Password for all of them:'],
  demoNote:      ['መለያዎ በዚህ ስልክ ወይም ኮምፒውተር ላይ ብቻ ይቀመጣል። ሌላ ቦታ የሚጠቀሙበትን የይለፍ ቃል አያስገቡ።', 'Your account is kept only in this browser. Do not use a password you use elsewhere.'],
  noMail:        ['ኢሜይል ገና መላክ አይቻልም። አዲስ መለያ ይፍጠሩ።', 'Email cannot be sent yet. Create a new account instead.'],
  sampleFixed:   ['የናሙና መለያ መግቢያ አይቀየርም።', 'The login of a sample account cannot be changed.'],
  err_taken:     ['በዚህ ኢሜይል መለያ አለ፤ ይግቡ።', 'An account with this email already exists. Log in instead.'],
  tabLogin:      ['ግባ', 'Log in'],
  tabSignup:     ['መለያ ፍጠር', 'Create account'],
  withTelegram:  ['በቴሌግራም ይቀጥሉ', 'Continue with Telegram'],
  telegramHint:  ['ስምዎ፣ የቴሌግራም መለያዎ እና ፎቶዎ ከቴሌግራም ይወሰዳሉ። የይለፍ ቃል አያስፈልግም።', 'Your name, @username and photo come from Telegram. No password needed.'],
  noWidget:      ['የቴሌግራም መግቢያ አልተዋቀረም። ቦቱን ይክፈቱ እና /login ይላኩ።', 'Telegram sign-in is not set up. Open the bot and send /login.'],
  demoTelegram:  ['በቴሌግራም ይቀጥሉ', 'Continue with Telegram'],
  openBot:       ['ቦቱን ክፈት', 'Open the bot'],
  or:            ['ወይም', 'or'],
  email:         ['ኢሜይል', 'Email'],
  password:      ['የይለፍ ቃል', 'Password'],
  newPassword:   ['አዲስ የይለፍ ቃል (ቢያንስ 8 ፊደል)', 'New password (at least 8 characters)'],
  pwHint:        ['ቢያንስ 8 ፊደል', 'At least 8 characters'],
  name:          ['ሙሉ ስም', 'Full name'],
  displayName:   ['የሚታይ ስም', 'Display name'],
  city:          ['ከተማ', 'City'],
  cityPh:        ['ለምሳሌ፦ አዲስ አበባ', 'e.g. Addis Ababa'],
  language:      ['ቋንቋ', 'Language'],
  terms:         ['የNekir ደንቦችን እና የግል መረጃ አያያዝን እቀበላለሁ። መረጃዬ ከኢትዮጵያ ውጭ ባለ አገልጋይ ላይ ሊቀመጥ እንደሚችል ተረድቻለሁ።', 'I accept the Nekir terms and privacy notice, and understand my data may be stored outside Ethiopia.'],
  logIn:         ['ግባ', 'Log in'],
  signUp:        ['መለያ ፍጠር', 'Create account'],
  forgot:        ['የይለፍ ቃል ረሱ?', 'Forgot your password?'],
  forgotTitle:   ['የይለፍ ቃል ዳግም ማስጀመሪያ', 'Reset your password'],
  forgotHint:    ['ኢሜይልዎን ያስገቡ፤ አዲስ የይለፍ ቃል ማዘጋጃ ሊንክ እንልካለን።', 'Enter your email and we will send a link to set a new password.'],
  sendLink:      ['ሊንክ ላክ', 'Send link'],
  linkSent:      ['ኢሜይሉ ከተመዘገበ ሊንክ ተልኳል። ኢሜይልዎን ይመልከቱ።', 'If that address is registered, a link is on its way. Check your email.'],
  newPassTitle:  ['አዲስ የይለፍ ቃል', 'Set a new password'],
  savePassword:  ['የይለፍ ቃል አስቀምጥ', 'Save password'],
  codeHint:      ['በቴሌግራም ቦቱ ላይ /login ይላኩ፤ የሚደርስዎትን ባለ 6 አሃዝ ኮድ እዚህ ያስገቡ።', 'Send /login to the Telegram bot, then enter the 6-digit code it gives you.'],
  code:          ['ኮድ', 'Code'],
  checkEmail:    ['መለያው ተፈጥሯል። ኢሜይልዎን ከፍተው ሊንኩን ይጫኑ፣ ከዚያ ይግቡ።', 'Account created. Open the email we sent you and tap the link, then log in.'],
  miniTitle:     ['በቴሌግራም በመግባት ላይ…', 'Signing you in with Telegram…'],
  miniHint:      ['በቴሌግራም ውስጥ መግባት በራሱ ይከናወናል። ካልተሳካ መተግበሪያውን ዘግተው ከቦቱ እንደገና ይክፈቱ።', 'Inside Telegram you are signed in automatically. If it did not work, close the app and open it again from the bot.'],
  signedInAs:    ['የገቡት እንደ', 'Signed in as'],
  toMe:          ['ወደ ገጼ', 'Go to my page'],
  welcome:       ['እንኳን ደህና መጡ!', 'Welcome!'],
  completeHint:  ['ሌሎች እንዲያውቁዎት መገለጫዎን ያጠናቅቁ።', 'Finish your profile so people know who you are.'],
  save:          ['አስቀምጥ', 'Save'],
  continue:      ['ቀጥል', 'Continue'],
  account:       ['መለያ እና መግቢያ', 'Account and sign-in'],
  profile:       ['መገለጫ', 'Profile'],
  methods:       ['የመግቢያ መንገዶች', 'Ways to sign in'],
  m_telegram:    ['ቴሌግራም', 'Telegram'],
  m_email:       ['ኢሜይል', 'Email'],
  m_phone:       ['ስልክ', 'Phone'],
  noMethods:     ['ገና የመግቢያ መንገድ የለም', 'No sign-in method yet'],
  fromTelegram:  ['ስሙ ከቴሌግራም ነው', 'Name from Telegram'],
  useTgName:     ['የቴሌግራም ስሜን ተጠቀም', 'Use my Telegram name'],
  linkTelegram:  ['ቴሌግራምን አገናኝ', 'Link Telegram'],
  linkHint:      ['ከዚያ በቦቱም ሆነ በድሩ አንድ መለያ ይኖርዎታል። በቦቱ ላይ /login ይላኩ እና ኮዱን እዚህ ያስገቡ፣ ወይም ከታች በቴሌግራም ይግቡ።', 'Then the bot and the web share one account. Send /login to the bot and enter the code here, or use the Telegram button.'],
  link:          ['አገናኝ', 'Link'],
  linked:        ['ቴሌግራም ተገናኝቷል ✓', 'Telegram linked ✓'],
  addEmail:      ['በኢሜይል መግቢያ ጨምር', 'Add an email login'],
  addEmailHint:  ['ከቴሌግራም ውጭም በኢሜይል እና በይለፍ ቃል መግባት ይችላሉ። ማረጋገጫ ሊንክ ወደ ኢሜይሉ ይላካል።', 'Lets you log in with an email and password too. We send a confirmation link to the address.'],
  pendingEmail:  ['ማረጋገጫ በመጠበቅ ላይ፦', 'Waiting for confirmation:'],
  emailSent:     ['የማረጋገጫ ሊንክ ተልኳል። ኢሜይልዎን ይመልከቱ።', 'Confirmation link sent. Check your email.'],
  changePw:      ['የይለፍ ቃል ቀይር', 'Change password'],
  saved:         ['ተቀምጧል ✓', 'Saved ✓'],
  signOut:       ['ውጣ', 'Sign out'],
  lang_am:       ['አማርኛ', 'Amharic'],
  lang_en:       ['English', 'English'],
  err_name:      ['ስምዎን ያስገቡ (ቢያንስ 2 ፊደል)።', 'Enter your name (at least 2 characters).'],
  err_email:     ['ትክክለኛ ኢሜይል ያስገቡ።', 'Enter a valid email address.'],
  err_password:  ['የይለፍ ቃሉ ቢያንስ 8 ፊደል መሆን አለበት።', 'The password must be at least 8 characters.'],
  err_terms:     ['ለመቀጠል ደንቦቹን ይቀበሉ።', 'Accept the terms to continue.'],
  err_code:      ['ባለ 6 አሃዝ ኮድ ያስገቡ።', 'Enter the 6-digit code.'],
  err_login:     ['ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም።', 'Wrong email or password.'],
};
export const A = k => (S[k] ? S[k][getLang() === 'en' ? 1 : 0] : k);

// ---------- rules shared by the screens, the demo and the Supabase layer ----------
export const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
export function checkSignUp({ name, email, password, terms }) {
  if (String(name ?? '').trim().length < 2) return A('err_name');
  if (!EMAIL_RE.test(String(email ?? '').trim()) || String(email).length > 254) return A('err_email');
  if (String(password ?? '').length < 8) return A('err_password');
  if (!terms) return A('err_terms');
  return null;
}
export const checkEmail = e => (EMAIL_RE.test(String(e ?? '').trim()) && String(e).length <= 254 ? null : A('err_email'));
export const checkPassword = p => (String(p ?? '').length >= 8 ? null : A('err_password'));
export const checkName = n => (String(n ?? '').trim().length >= 2 ? null : A('err_name'));
const must = err => { if (err) throw new Error(err); };

// ---------- Mini App detection ----------
// main.js removes #tgWebAppData from the address during start(), so remember it from module load.
let miniApp = typeof location !== 'undefined' && /tgWebAppData=/.test(location.hash ?? '');
export const inMiniApp = () => miniApp || !!globalThis.Telegram?.WebApp?.initData;
export const setMiniApp = on => { miniApp = !!on; };          // tests

// ---------- pieces ----------
const methodBadge = m => `<span class="badge ok">${esc(A('m_' + m))}</span>`;
const langSelect = (cur = getLang()) => `<select name="locale">
  <option value="am"${cur === 'am' ? ' selected' : ''}>${esc(A('lang_am'))}</option>
  <option value="en"${cur === 'en' ? ' selected' : ''}>${esc(A('lang_en'))}</option></select>`;

export function avatar(me, size = 56) {
  const name = String(me?.name ?? '').trim();
  const letter = name ? [...name][0].toUpperCase() : '?';
  const url = me?.account?.avatar;
  const safe = typeof url === 'string' && /^(https:\/\/|data:image\/)/.test(url);
  const px = Number(size) || 56;
  return `<span class="avatar"${px !== 56 ? ` style="--av:${px}px"` : ''} aria-hidden="true">${safe
    ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span>${esc(letter)}</span>`}</span>`;
}

// avatar + name + @username + sign-in methods + language
export function profileHeader(me) {
  if (!me) return '';
  const a = me.account ?? {};
  const methods = Array.isArray(a.methods) ? a.methods.filter(m => ['telegram', 'email', 'phone'].includes(m)) : [];
  const lang = (a.locale ?? me.locale) === 'en' ? 'lang_en' : 'lang_am';
  return `<div class="profile-head">
    ${avatar(me)}
    <div class="profile-id">
      <h1>${esc(me.name || '—')}</h1>
      ${a.username ? `<a class="small muted" href="https://t.me/${esc(encodeURIComponent(a.username))}" rel="noopener">@${esc(a.username)}</a>` : ''}
      <div class="row wrap auth-methods">${methods.length ? methods.map(methodBadge).join('') : `<span class="small muted">${esc(A('noMethods'))}</span>`}
        <span class="badge">${esc(A(lang))}</span>${a.city ? `<span class="badge">${esc(a.city)}</span>` : ''}</div>
    </div>
  </div>`;
}

const tabs = cur => `<nav class="auth-tabs" aria-label="${esc(A('signIn'))}">${[['login', 'tabLogin'], ['signup', 'tabSignup']]
  .map(([k, label]) => `<a href="#/signin?tab=${k}"${cur === k ? ' aria-current="true"' : ''}>${esc(A(label))}</a>`).join('')}</nav>`;
const emailField = () => `<label>${esc(A('email'))}<input name="email" type="email" autocomplete="email" inputmode="email" spellcheck="false" autocapitalize="none" required maxlength="254"></label>`;
const passwordField = (label, fresh = false) => `<label>${label}<span class="pw"><input name="password" type="password" autocomplete="${fresh ? 'new' : 'current'}-password" required minlength="8" maxlength="128">
  <button type="button" data-action="auth-eye" aria-label="${esc(A('showPw'))}" aria-pressed="false">${icon('eye')}</button></span></label>`;
const newPasswordField = () => passwordField(`<span>${esc(A('password'))} <small>(${esc(A('pwHint'))})</small></span>`, true);

function telegramBox(api, mode = 'login') {
  if (api.isDemo) {
    return `<button class="btn tg-btn" type="button" data-action="${mode === 'link' ? 'auth-demo-link' : 'auth-demo-telegram'}">${icon('send')} ${esc(A('demoTelegram'))}</button>`;
  }
  if (!api.botUsername) return `<p class="small muted">${esc(A('noWidget'))}</p>`;
  // mountAuth() puts the Telegram widget script in here (scripts added via innerHTML do not run)
  return `<div class="tg-widget" data-tg-widget="${mode === 'link' ? 'link' : 'login'}" data-bot="${esc(api.botUsername)}"></div>`;
}
const botLink = api => (api.botUsername
  ? `<a class="btn ghost" href="https://t.me/${esc(encodeURIComponent(api.botUsername))}" rel="noopener">${esc(A('openBot'))}</a>` : '');

// ---------- sign in / sign up ----------
const sampleList = api => (api.isDemo && api.samples?.length ? `<section class="samples"><h2>${esc(A('samples'))}</h2>
    <p class="small muted">${esc(A('samplesHint'))} <code>${esc(api.samplePassword)}</code></p>
    <ul>${api.samples.map(x => `<li><button type="button" data-action="auth-sample" data-id="${esc(x.email)}">${avatar(x, 40)}<span class="grow"><b>${esc(x.name)}</b><small>${esc(getLang() === 'en' ? x.en : x.am)}</small><small class="mono">${esc(x.email)}</small></span>${icon('arrow')}</button></li>`).join('')}</ul></section>` : '');

// q.gate: shown in place of a page that needs an account
export async function signInScreen(api, q = {}) {
  if (inMiniApp()) {
    return `<div class="stack-lg auth" data-auth-page><div class="card stack"><h1>${esc(A('miniTitle'))}</h1><p class="muted">${esc(A('miniHint'))}</p>${api.isDemo ? telegramBox(api) : ''}</div></div>`;
  }
  const me = await api.me();
  const tab = ['login', 'signup', 'code', 'forgot', 'newpass', 'check'].includes(q.tab) ? q.tab : 'login';
  if (me && tab !== 'newpass') {
    return `<div class="stack-lg auth"><div class="card stack">${profileHeader(me)}
      <p class="muted">${esc(A('signedInAs'))} ${esc(me.name)}</p>
      <a class="btn primary" href="#/me">${esc(A('toMe'))}</a></div></div>`;
  }
  const back = `<a class="small muted auth-back" href="#/signin?tab=login">← ${esc(A('logIn'))}</a>`;
  // what an account gives, said before asking for anything (2026-12-22)
  const gets = () => `<ul class="auth-gets">${[['plus', 'get1'], ['chat', 'get2'], ['shield', 'get3']].map(([ic, k]) => `<li>${icon(ic)}<span>${esc(A(k))}</span></li>`).join('')}</ul>`;
  const head = (title, intro) => `<div class="auth-head"><h1>${esc(A(title))}</h1><p class="muted">${esc(A(intro))}</p></div>`;
  const other = `<div class="auth-or"><span>${esc(A('or'))}</span></div>
    <div class="stack auth-other">${telegramBox(api, 'login')}<a class="btn ghost" href="#/signin?tab=code">${esc(A('withCode'))}</a></div>`;
  let body;
  switch (tab) {
    case 'signup':
      body = `${head('signupTitle', 'signupIntro')}${gets()}${tabs(tab)}
      <form class="stack" data-form="auth-signup" novalidate>
        <label>${esc(A('name'))}<input name="name" type="text" autocomplete="name" required minlength="2" maxlength="80"></label>
        ${emailField()}${newPasswordField()}
        <input type="hidden" name="locale" value="${getLang() === 'en' ? 'en' : 'am'}">
        <label class="check"><input type="checkbox" name="terms" required> <span class="small">${esc(A('terms'))}</span></label>
        ${api.isDemo ? `<p class="small muted note">${esc(A('demoNote'))}</p>` : ''}
        <button class="btn primary" type="submit">${esc(A('signUp'))}</button>
      </form>${other}
      <p class="small muted center">${esc(A('haveAccount'))} <a class="link" href="#/signin?tab=login">${esc(A('logIn'))}</a></p>`;
      break;
    case 'forgot':
      body = `${back}<form class="stack" data-form="auth-forgot" novalidate>
        ${head('forgotTitle', 'forgotHint')}${emailField()}
        <button class="btn primary" type="submit">${esc(A('sendLink'))}</button>
      </form>`;
      break;
    case 'newpass':
      body = `<form class="stack" data-form="auth-newpass" novalidate>
        <h1>${esc(A('newPassTitle'))}</h1>${passwordField(esc(A('newPassword')), true)}
        <button class="btn primary" type="submit">${esc(A('savePassword'))}</button>
      </form>`;
      break;
    case 'check':
      body = `<div class="stack"><p>${esc(A('checkEmail'))}</p><a class="btn" href="#/signin?tab=login">${esc(A('logIn'))}</a></div>`;
      break;
    case 'code':
      body = `${back}<form class="stack" data-form="auth-code" novalidate>
        ${head('withCode', 'codeHint')}
        ${botLink(api)}
        <label>${esc(A('code'))}<input name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label>
        <button class="btn primary" type="submit">${esc(A('signIn'))}</button>
      </form>`;
      break;
    default:
      body = `${head('loginTitle', q.gate ? 'gate' : 'loginIntro')}${tabs(tab)}
      <form class="stack" data-form="auth-login" novalidate>
        ${emailField()}${passwordField(esc(A('password')))}
        <a class="link small forgot" href="#/signin?tab=forgot">${esc(A('forgot'))}</a>
        <button class="btn primary" type="submit">${esc(A('logIn'))}</button>
      </form>
      <p class="small muted center">${esc(A('noAccount'))} <a class="link" href="#/signin?tab=signup">${esc(A('signUp'))}</a></p>
      ${sampleList(api)}${other}`;
  }
  return `<div class="auth auth-page" data-auth-page>
    <div class="auth-photo" aria-hidden="true"><img src="img/dress-shop.webp" alt=""><p>${esc(A('photoLine'))}</p></div>
    <div class="auth-box">${body}</div></div>`;
}
export const signUpScreen = api => signInScreen(api, { tab: 'signup' });

// ---------- after sign-up: a short "complete your profile" step ----------
export async function completeProfileScreen(api) {
  const me = await api.me();
  if (!me) return signInScreen(api, { tab: 'signup' });
  const a = me.account ?? {};
  return `<form class="stack-lg auth" data-form="auth-complete" novalidate>
    <div class="profile-head">${avatar(me)}<div class="profile-id"><h1>${esc(A('welcome'))}</h1><p class="muted">${esc(A('completeHint'))}</p></div></div>
    <div class="card stack">
      <label>${esc(A('displayName'))}<input name="name" type="text" required minlength="2" maxlength="80" value="${esc(me.name)}" autocomplete="name"></label>
      <label>${esc(A('city'))}<input name="city" type="text" maxlength="60" value="${esc(a.city ?? '')}" placeholder="${esc(A('cityPh'))}" autocomplete="address-level2"></label>
      <label>${esc(A('language'))}${langSelect(a.locale ?? getLang())}</label>
      <button class="btn primary" type="submit">${esc(A('continue'))}</button>
    </div>
  </form>`;
}

// ---------- account: edit profile, link Telegram, add email, password ----------
export async function accountScreen(api) {
  const me = await api.me();
  if (!me) return signInScreen(api, {});
  const a = me.account ?? {};
  const methods = a.methods ?? [];
  const hasEmail = methods.includes('email');
  return `<div class="stack-lg auth">
    <a class="small muted" href="#/me">← ${esc(A('toMe'))}</a>
    <div class="card stack">${profileHeader(me)}</div>

    <form class="card stack" data-form="auth-profile" novalidate>
      <h2 class="rubric">${esc(A('profile'))}</h2>
      <label>${esc(A('displayName'))}<input name="name" type="text" required minlength="2" maxlength="80" value="${esc(me.name)}"></label>
      ${a.telegramLinked ? (a.nameSource === 'telegram'
        ? `<p class="small muted">${esc(A('fromTelegram'))}</p>`
        : `<label class="check"><input type="checkbox" name="use_telegram_name"> <span>${esc(A('useTgName'))}</span></label>`) : ''}
      <label>${esc(A('city'))}<input name="city" type="text" maxlength="60" value="${esc(a.city ?? '')}" placeholder="${esc(A('cityPh'))}"></label>
      <label>${esc(A('language'))}${langSelect(a.locale ?? getLang())}</label>
      <button class="btn primary" type="submit">${esc(A('save'))}</button>
    </form>

    <section class="card stack">
      <h2 class="rubric">${esc(A('methods'))}</h2>
      ${a.telegramLinked ? `<p>${esc(A('linked'))}${a.username ? ` · @${esc(a.username)}` : ''}</p>` : `
        <h3>${esc(A('linkTelegram'))}</h3><p class="small muted">${esc(A('linkHint'))}</p>
        <form class="row auth-inline" data-form="auth-link-code" novalidate>
          <input name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" aria-label="${esc(A('code'))}" placeholder="${esc(A('code'))}">
          <button class="btn inline" type="submit">${esc(A('link'))}</button>
        </form>
        ${telegramBox(api, 'link')}`}
      ${hasEmail ? `<p>${esc(A('m_email'))}: ${esc(a.email ?? '')}</p>
        ${a.sample ? `<p class="small muted">${esc(A('sampleFixed'))}</p>` : ''}<form ${a.sample ? 'hidden' : ''} class="stack" data-form="auth-newpass" novalidate>
          ${passwordField(esc(A('newPassword')), true)}
          <button class="btn" type="submit">${esc(A('changePw'))}</button>
        </form>` : `
        <h3>${esc(A('addEmail'))}</h3><p class="small muted">${esc(A('addEmailHint'))}</p>
        ${a.pendingEmail ? `<p class="small">${esc(A('pendingEmail'))} ${esc(a.pendingEmail)}</p>` : ''}
        <form class="stack" data-form="auth-add-email" novalidate>
          ${emailField()}${newPasswordField()}
          <button class="btn" type="submit">${esc(A('addEmail'))}</button>
        </form>`}
    </section>

    <a class="btn" href="#/foryou">${esc(Y('link'))}</a>
    <button class="btn ghost" data-action="auth-logout">${esc(A('signOut'))}</button>
  </div>`;
}

// router entries: views.render() can hand these names to authRoutes
export const authRoutes = {
  signin: (api, q) => signInScreen(api, q),
  welcome: api => completeProfileScreen(api),
  account: api => accountScreen(api),
};

// ---------- form handlers: (form, ctx) with ctx = { api, toast, go, route, t, setLang? } ----------
const val = (f, n) => String(f.elements?.[n]?.value ?? f[n]?.value ?? '').trim();
const checked = (f, n) => !!(f.elements?.[n]?.checked ?? f[n]?.checked);
// the page that asked for an account, once
export function takeNext() {
  try { const n = sessionStorage.getItem('nekir_next'); sessionStorage.removeItem('nekir_next'); return /^#\/(?!signin|welcome)/.test(n ?? '') ? n : null; } catch { return null; }
}
async function afterSignIn(ctx) {
  const me = await ctx.api.me();
  ctx.signedIn?.(me);
  if (me?.account?.needsProfile) return ctx.go('#/welcome');
  const next = takeNext() ?? '#/';
  ctx.go(me?.admin && next === '#/' ? '#/admin' : next);
}

export const authForms = {
  'auth-login': async (f, ctx) => {
    const email = val(f, 'email'), password = f.elements?.password?.value ?? f.password?.value ?? '';
    must(checkEmail(email)); must(checkPassword(password));
    await ctx.api.logIn(email, password);
    await afterSignIn(ctx);
  },
  'auth-signup': async (f, ctx) => {
    const o = { name: val(f, 'name'), email: val(f, 'email'), password: f.elements?.password?.value ?? f.password?.value ?? '',
      locale: val(f, 'locale') === 'en' ? 'en' : 'am', terms: checked(f, 'terms') };
    must(checkSignUp(o));
    const out = await ctx.api.signUp(o);
    if (out?.confirm) ctx.go('#/signin?tab=check'); else ctx.go('#/welcome');
  },
  'auth-forgot': async (f, ctx) => {
    const email = val(f, 'email');
    must(checkEmail(email));
    await ctx.api.resetPassword(email);
    ctx.toast(A('linkSent'));                       // same answer whether or not the address exists
  },
  'auth-newpass': async (f, ctx) => {
    const pw = f.elements?.password?.value ?? f.password?.value ?? '';
    must(checkPassword(pw));
    await ctx.api.updatePassword(pw);
    ctx.toast(A('saved')); ctx.go('#/me');
  },
  'auth-code': async (f, ctx) => {
    const code = val(f, 'code');
    if (!/^\d{6}$/.test(code)) throw new Error(A('err_code'));
    await ctx.api.signIn(code);
    await afterSignIn(ctx);
  },
  'auth-complete': async (f, ctx) => {
    const o = { name: val(f, 'name'), city: val(f, 'city'), locale: val(f, 'locale') === 'en' ? 'en' : 'am' };
    must(checkName(o.name));
    await ctx.api.completeProfile(o);
    ctx.setLang?.(o.locale);
    ctx.toast(A('saved')); ctx.go(takeNext() ?? '#/me');
  },
  'auth-profile': async (f, ctx) => {
    const o = { display_name: val(f, 'name'), city: val(f, 'city'), locale: val(f, 'locale') === 'en' ? 'en' : 'am' };
    if (checked(f, 'use_telegram_name')) { delete o.display_name; o.use_telegram_name = true; } else must(checkName(o.display_name));
    await ctx.api.updateProfile(o);
    ctx.setLang?.(o.locale);
    ctx.toast(A('saved')); ctx.route();
  },
  'auth-link-code': async (f, ctx) => {
    const code = val(f, 'code');
    if (!/^\d{6}$/.test(code)) throw new Error(A('err_code'));
    await ctx.api.linkTelegram({ code });
    ctx.toast(A('linked')); ctx.route();
  },
  'auth-add-email': async (f, ctx) => {
    const email = val(f, 'email'), pw = f.elements?.password?.value ?? f.password?.value ?? '';
    must(checkEmail(email)); must(checkPassword(pw));
    await ctx.api.addEmailLogin(email, pw);
    ctx.toast(A('emailSent')); ctx.route();
  },
};

// ---------- buttons: (id, el, ctx) ----------
const DEMO_TG = { id: 5550001, first_name: 'Demo', last_name: 'Telegram', username: 'nekir_demo' };
export const authActions = {
  'auth-logout': async (_id, _el, ctx) => { await ctx.api.logOut(); ctx.go('#/signin'); },
  'auth-eye': async (_id, el) => { const i = el.parentElement.querySelector('input'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; el.setAttribute('aria-pressed', String(on)); i.focus(); },
  'auth-sample': async (email, _el, ctx) => { await ctx.api.logIn(email, ctx.api.samplePassword); await afterSignIn(ctx); },
  'auth-demo-telegram': async (_id, _el, ctx) => { await ctx.api.signInWidget({ ...(globalThis.Telegram?.WebApp?.initDataUnsafe?.user ?? DEMO_TG), auth_date: Math.floor(Date.now() / 1000), hash: 'demo' }); await afterSignIn(ctx); },
  'auth-demo-link': async (_id, _el, ctx) => { await ctx.api.linkTelegramWidget({ ...DEMO_TG, id: 5550002, auth_date: Math.floor(Date.now() / 1000), hash: 'demo' }); ctx.toast(A('linked')); ctx.route(); },
};

// ---------- after each render: Telegram Login Widget ----------
// The widget calls a global function by name; it is defined here, once, and reads the current ctx.
let mountCtx = null;
export function mountAuth(root, ctx, doc = globalThis.document) {
  mountCtx = ctx;
  if (!root || !doc || ctx?.api?.isDemo || inMiniApp()) return;
  const boxes = root.querySelectorAll('[data-tg-widget]');
  if (!boxes.length) return;
  globalThis.nekirTelegramAuth = async (user, mode) => {
    const c = mountCtx;
    if (!c || !user) return;
    try {
      if (mode === 'link') { await c.api.linkTelegramWidget(user); c.toast(A('linked')); c.route(); }
      else { await c.api.signInWidget(user); await afterSignIn(c); }
    } catch (e) { console.error(e); c.toast(e?.message || 'error', true); }
  };
  for (const box of boxes) {
    if (box.dataset.mounted) continue;
    box.dataset.mounted = '1';
    const mode = box.dataset.tgWidget === 'link' ? 'link' : 'login';
    const s = doc.createElement('script');
    s.async = true;
    s.src = 'https://telegram.org/js/telegram-widget.js?22';
    s.setAttribute('data-telegram-login', box.dataset.bot);
    s.setAttribute('data-size', 'large');
    s.setAttribute('data-radius', '12');
    s.setAttribute('data-request-access', 'write');      // lets the bot message them (notifications)
    s.setAttribute('data-userpic', 'false');
    if (getLang() === 'en') s.setAttribute('data-lang', 'en');
    s.setAttribute('data-onauth', `nekirTelegramAuth(user, '${mode}')`);
    box.append(s);
  }
}

// ---------- once, in start(): where to go after an email link (confirm / password reset) ----------
// Supabase redirects back with ?auth=confirmed|reset and session tokens in the #hash; supabase-js reads
// them when the client starts. Returns a route to open, or null.
export async function authBoot(api, loc = globalThis.location) {
  if (!loc) return null;
  try { await api.authReady?.(); } catch { /* ignore */ }
  const search = new URLSearchParams(loc.search ?? ''), hash = loc.hash ?? '';
  const flag = search.get('auth');
  if (flag === 'reset' || /type=recovery/.test(hash)) return '#/signin?tab=newpass';
  const err = /error_description=([^&]+)/.exec(hash);
  if (err) return '#/signin?tab=login';
  if (flag === 'confirmed' || /type=(signup|email_change)/.test(hash)) {
    const me = await api.me().catch(() => null);
    return me?.account?.needsProfile ? '#/welcome' : me ? '#/account' : '#/signin?tab=login';
  }
  if (/access_token=/.test(hash)) return '#/';
  return null;
}
