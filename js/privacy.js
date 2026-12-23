// #/privacy: the terms people accept when they sign up, and how Nekir handles their information (2026-12-22).
// Written from what the app really does (supabase/migrations, taste.js, searches.js, draft.js). Before launch a lawyer
// should read it against Ethiopia's personal data protection law; see docs/privacy.md.
import { esc, getLang } from './i18n.js?v=b731c2e4cc';

const UPDATED = { am: 'ታኅሣሥ 13 ቀን 2019 ዓ.ም.', en: '22 December 2026' };
const PARTS = [
  ['ስለ ምን ነው', 'What this is',
    ['Nekir የኦርቶዶክስ ተዋሕዶ ምእመናን በደብራቸው በሚታወቁ ሰዎች መካከል የሚገበያዩበት፣ ሥራ የሚያገኙበት እና አገልግሎት የሚለዋወጡበት ቦታ ነው። መለያ ሲከፍቱ እነዚህን ደንቦች ይቀበላሉ።'],
    ['Nekir is a place where Ethiopian Orthodox Tewahedo faithful buy, sell, find work and offer services among people their parish knows. Opening an account means accepting these terms.']],
  ['የምንይዘው መረጃ', 'What we keep',
    ['መለያ፦ ስም፣ ኢሜይል ወይም የቴሌግራም መለያ (ቁጥር፣ የተጠቃሚ ስም፣ ፎቶ)፣ ከተማ እና ቋንቋ።',
     'ደብር እና የማረጋገጫ ደረጃ። የደብር ግንኙነት ስሱ መረጃ ስለሆነ የሚቀመጠው በፈቃድዎ ብቻ ነው። ከመታወቂያዎ የምንይዘው የመጨረሻ 4 ፊደላትን ብቻ ነው፤ የመታወቂያ ፎቶ በፍጹም አንጠይቅም።',
     'የሚለጥፉት፣ የሚልኩት መልእክት፣ ስምምነቶች፣ ክፍያዎች፣ ግምገማዎች እና ሪፖርቶች።'],
    ['Your account: name, email or Telegram account (number, username, picture), city and language.',
     'Your parish and verification level. Parish affiliation is sensitive, so it is kept only with your consent. Of your ID we keep only the last 4 characters; we never ask for a photo of it.',
     'What you post, your messages, deals, payments, reviews and reports.']],
  ['የት ይቀመጣል', 'Where it is kept',
    ['መረጃዎ ከኢትዮጵያ ውጭ ባለ አገልጋይ ላይ ሊቀመጥ ይችላል፤ ሲመዘገቡ ይህን ተቀብለዋል።',
     'አንዳንዱ በዚህ መሣሪያ ላይ ብቻ ይቀመጣል፤ ወደ Nekir አይላክም፦ «ለእርስዎ» የሚመርጥበት የተመለከቱት እና የፈለጉት፣ በቅርቡ የተመለከቷቸው፣ የተቀመጡ ፍለጋዎች፣ ያልጨረሱት ማስታወቂያ እና የትኛውን መልእክት እንዳነበቡ።',
     'ሲቪዎ እና ያያያዟቸው ሰርተፊኬቶች በዚህ መሣሪያ ላይ ይቀመጣሉ። ለሥራ ሲያመለክቱ እና «ሲቪዬን ላክ» ሲመርጡ ብቻ ለዚያ ቀጣሪ ይላካሉ። በቴሌግራም ሲያመለክቱ Nekir ያስተላልፋቸዋል እንጂ አያስቀምጣቸውም፤ በድረ ገጹ ሲያመለክቱ ሲቪዎ የማመልከቻ መልእክትዎ አካል ሆኖ እንደ ማንኛውም መልእክት ይቀመጣል። በ«የእኔ ሲቪ» ገጽ ከዚህ መሣሪያ መሰረዝ ይችላሉ።'],
    ['Your information may be stored on servers outside Ethiopia; you agreed to this when you signed up.',
     'Some of it stays only on this device and is never sent to Nekir: what “For you” learns from what you open and search, recently viewed, saved searches, an unfinished post, and which conversations you have read.',
     'Your CV and the certificates you attach are kept on this device. They are sent to an employer only when you apply for their job with “Send my Nekir CV” ticked. When you apply on Telegram, Nekir passes them on and does not keep them; when you apply on the website, your CV becomes part of your application message and is kept like any message. You can delete them from this device on the My CV page.']],
  ['ማን ምን ያያል', 'Who sees what',
    ['ማስታወቂያዎችዎ፣ ስምዎ፣ ባጅዎ እና ደብርዎ ለሁሉም ይታያሉ። መልእክቶች እና ስምምነቶች ለሁለቱ ወገኖች ብቻ ናቸው። የNekir አስተዳዳሪዎች ማስታወቂያዎችን፣ ሪፖርቶችን እና ክርክሮችን ለመፍታት ያያሉ። ክፍያ ሲፈጽሙ የክፍያ አገልግሎቱ (ለምሳሌ Chapa ወይም telebirr) ለክፍያው የሚያስፈልገውን ያገኛል። መረጃዎን አንሸጥም።'],
    ['Your posts, name, badge and parish are shown to everyone. Messages and deals are seen only by the two sides. Nekir admins see posts, reports and disputes in order to settle them. When you pay, the payment service (for example Chapa or telebirr) gets what it needs for the payment. We do not sell your information.']],
  ['የሚጠበቅብዎ', 'What we ask of you',
    ['እውነቱን ይናገሩ፤ ያለዎትን ብቻ ይሽጡ፤ ሕግ የሚከለክለውን ወይም በNekir ያልተፈቀደውን አይለጥፉ፤ ሰዎችን አይሳደቡ፣ አያስፈራሩ።',
     'ማጭበርበር ወይም ቅድሚያ ገንዘብ የሚጠይቅ ካዩ «ሪፖርት» ይጫኑ። አስተዳዳሪዎች ማስታወቂያ ሊያወርዱ ወይም መለያ ሊያግዱ ይችላሉ፤ ምክንያቱም ለባለመለያው ይነገራል።'],
    ['Tell the truth, sell only what you have, post nothing the law or Nekir forbids, and do not insult or threaten anyone.',
     'If you see a scam or someone asking for money first, tap “Report”. Admins may take a post down or block an account, and the person is told why.']],
  ['የተጠበቀ ክፍያ', 'Protected payment',
    ['በተጠበቀ ክፍያ ገንዘቡ በNekir ይያዛል፤ ዕቃውን መቀበልዎን ሲያረጋግጡ ወይም ችግር ሳይነገር የተወሰኑ ቀናት ሲያልፉ (አሁን 7 ቀን) ለሻጩ ይለቀቃል። ችግር ካለ ከዚያ በፊት ክርክር ይክፈቱ። ገዢው የሚከፍለው የአገልግሎት ክፍያ እና የገደቡ መጠን በስምምነቱ ገጽ ላይ ከመክፈልዎ በፊት ይታያል። ከመክፈልዎ በፊት ስምምነቱን መሰረዝ ይችላሉ።'],
    ['With protected payment Nekir holds the money and releases it to the seller when you confirm you received the goods, or after a set number of days with no problem reported (now 7 days). If something is wrong, open a dispute before then. The buyer’s fee and the limit are shown on the deal page before you pay. You can cancel a deal before paying.']],
  ['የእርስዎ ምርጫ', 'Your choices',
    ['ስምዎን፣ ከተማዎን እና ቋንቋዎን በ«መለያ» ገጽ ይቀይሩ። «ለእርስዎ»ን ማጥፋት ወይም ያወቀውን ማጽዳት ይችላሉ። በ«መለያ» ገጽ መረጃዎን በፋይል ማውረድ እና መለያዎን መሰረዝ ይችላሉ። ሲሰርዙ ስምዎ፣ የቴሌግራም ግንኙነትዎ፣ ስልክዎ እና ከተማዎ ይሰረዛሉ፤ የተጠናቀቁ ስምምነቶች እና ክፍያዎች ለሌላኛው ወገን እንደ መዝገብ ይቀራሉ።'],
    ['Change your name, city and language on the Account page. You can switch “For you” off or clear what it learned. On the Account page you can download your information as a file and delete your account. Deleting wipes your name, Telegram link, phone and city; finished deals and payments stay as records for the other side.']],
];

export function privacyScreen() {
  const en = getLang() === 'en', i = en ? 1 : 0;
  return `<article class="stack-lg privacy-page">
    <a class="small muted" href="#/">← Nekir</a>
    <header class="stack"><h1>${en ? 'Terms and privacy' : 'ደንቦች እና የግል መረጃ አያያዝ'}</h1>
      <p class="small muted">${esc(en ? 'Last changed' : 'የተቀየረው')} ${esc(UPDATED[en ? 'en' : 'am'])}</p></header>
    ${PARTS.map(([am, enT, ...texts]) => `<section class="stack"><h2>${esc(i ? enT : am)}</h2>${texts[i].map(p => `<p>${esc(p)}</p>`).join('')}</section>`).join('')}
  </article>`;
}
