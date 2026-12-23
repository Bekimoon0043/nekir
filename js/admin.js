// The admin page (#/admin): approve people and posts, control accounts, posts and shops, answer reports,
// settle disputes, change the rules. Loaded only when an admin opens it. Hiding the page is not the protection:
// every function it calls checks the admin right again (supabase/migrations/0015_admin.sql).
// Screens return HTML strings like views.js; all user text goes through esc().
import { agentQueue } from './qatera.js?v=b731c2e4cc';
import { globalQueue } from './global.js?v=b731c2e4cc';
import { estateQueue } from './estate.js?v=b731c2e4cc';
import { sitesQueue } from './sites.js?v=b731c2e4cc';
import { Q as qT } from './qatera-text.js?v=b731c2e4cc';
import { esc, birr, when, pick, getLang, t } from './i18n.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { emptyIcon, noPhoto, small } from './pics.js?v=b731c2e4cc';
import { catBySlug, CATEGORIES, DOORS } from './categories.js?v=b731c2e4cc';
import { cleanSite, applySite, bannerHtml, SECTIONS, sectionName, WORD_KEYS, TONES, baseCategory } from './site.js?v=b731c2e4cc';
import { shipped } from './i18n.js?v=b731c2e4cc';
import { reasonText, reasonOptions } from './report.js?v=b731c2e4cc';

const S = {
  admin: ['አስተዳዳሪ', 'Admin'], home: ['አጠቃላይ', 'Overview'], approve: ['ማጽደቅ', 'Approvals'], people: ['ሰዎች', 'People'], posts: ['ልጥፎች', 'Posts'], shops: ['ሱቆች', 'Shops'],
  reports: ['ጥቆማዎች', 'Reports'], disputes: ['ክርክሮች', 'Disputes'], settings: ['ቅንብር', 'Settings'], log: ['መዝገብ', 'Log'],
  waiting: ['ውሳኔ የሚጠብቁ', 'Waiting for you'], allDone: ['ሁሉም ተሠርቷል። የሚጠብቅ ነገር የለም።', 'All done. Nothing is waiting.'],
  w_people: ['ማረጋገጫ የጠየቁ ሰዎች', 'People asking to be verified'], w_posts: ['ያልጸደቁ ልጥፎች', 'Posts to approve'], w_reports: ['ያልታዩ ጥቆማዎች', 'Open reports'], w_disputes: ['ያልተፈቱ ክርክሮች', 'Open disputes'],
  numbers: ['በቁጥር', 'In numbers'], n_people: ['ሰዎች', 'People'], n_posts: ['በገበያ ላይ ያሉ ልጥፎች', 'Posts live'], n_shops: ['ክፍት ሱቆች', 'Shops'], n_held: ['በጥበቃ ያለ ገንዘብ', 'Money held'],
  n_deals: ['ስምምነቶች፣ 30 ቀን', 'Deals, 30 days'], n_value: ['የተጠናቀቀ ሽያጭ፣ 30 ቀን', 'Completed sales, 30 days'], n_fees: ['የNekir ክፍያ፣ 30 ቀን', 'Nekir fees, 30 days'], n_blocked: ['የታገዱ', 'Blocked'],
  newWeek: ['አዲስ በዚህ ሳምንት', 'new this week'], recent: ['የቅርብ ውሳኔዎች', 'Latest decisions'], seeAll: ['ሁሉንም', 'See all'],
  upFrom: ['አሁን', 'now'],
  yes: ['አጽድቅ', 'Approve'], no: ['አትቀበል', 'Refuse'], why: ['ምክንያት', 'Reason'], more: ['ተጨማሪ ማብራሪያ (ግዴታ አይደለም)', 'More (optional)'], asks: ['የጠየቀው ደረጃ', 'Asks for'], idShown: ['መታወቂያ', 'ID'], business: ['ድርጅት', 'Business'],
  checkFirst: ['ከማጽደቅዎ በፊት ሰውየውን/ሴትዮዋን ወይም ደብሩን አግኝተው ያረጋግጡ። መታወቂያው እዚህ አይታይም፤ የመጨረሻ 4 ቁጥሮች ብቻ።', 'Check with the person or the parish before you approve. Nekir never holds the ID itself, only its last 4 characters.'],
  firstOk: ['አንድ አረጋጋጭ አጽድቋል', 'One verifier already said yes'], ownRequest: ['ይህ የእርስዎ ጥያቄ ነው፤ ሌላ ሰው ይወስናል።', 'This is your own request; someone else decides.'],
  findPeople: ['በስም፣ ኢሜይል ወይም ቴሌግራም', 'Name, email or Telegram'], findPosts: ['በርዕስ ወይም በሻጭ', 'Title or seller'], findShops: ['በሱቅ ወይም በባለቤት', 'Shop or owner'], find: ['ፈልግ', 'Find'],
  f_all: ['ሁሉም', 'All'], f_verified: ['የተረጋገጡ', 'Verified'], f_unverified: ['ያልተረጋገጡ', 'Not verified'], f_blocked: ['የታገዱ', 'Blocked'], f_couriers: ['አድራሾች', 'Couriers'], f_admins: ['አስተዳዳሪዎች', 'Admins'],
  s_all: ['ሁሉም', 'All'], s_live: ['በገበያ ላይ', 'Live'], s_pending_review: ['የሚጠብቁ', 'Waiting'], s_removed: ['የተወገዱ', 'Taken down'], s_closed: ['የተዘጉ', 'Closed'],
  showMore: ['ተጨማሪ አሳይ', 'Show more'], none: ['ምንም አልተገኘም', 'Nothing found'], blocked: ['ታግዷል', 'Blocked'], courier: ['አድራሽ', 'Courier'], verifier: ['አረጋጋጭ', 'Verifier'], unverified: ['ያልተረጋገጠ', 'Not verified'],
  email: ['ኢሜይል', 'Email'], phone: ['ስልክ', 'Phone'], telegram: ['ቴሌግራም', 'Telegram'], city: ['ከተማ', 'City'], parish: ['ደብር', 'Parish'], joined: ['የተመዘገበው', 'Joined'], deals: ['ስምምነቶች', 'Deals'],
  openPage: ['ገጹን ክፈት', 'Public page'], control: ['ቁጥጥር', 'Control'], isYou: ['ይህ የእርስዎ መለያ ነው። የራስዎን ደረጃ ወይም መብት መቀየር አይችሉም።', 'This is your own account. You cannot change your own badge or rights.'],
  badge: ['የማረጋገጫ ደረጃ', 'Badge'], noBadge: ['ያለ ማረጋገጫ', 'No badge'], save: ['አስቀምጥ', 'Save'], rights: ['መብቶች', 'Rights'], give: ['ስጥ', 'Give'], take: ['አንሳ', 'Take away'],
  r_courier: ['የNekir አድራሽ', 'Nekir courier'], r_courier2: ['የሱቆችን እቃ ያደርሳል', 'Delivers for shops'], r_verifier: ['የደብር አረጋጋጭ', 'Parish verifier'], r_verifier2: ['በደብሩ ያሉ ሰዎችን በቦቱ ያጸድቃል', 'Approves people from their parish, in the bot'],
  r_admin: ['አስተዳዳሪ', 'Admin'], r_admin2: ['ይህን ገጽ ሙሉ በሙሉ ይጠቀማል፣ ሌሎችንም ያግዳል', 'Can do everything on this page, including blocking people'], sureAdmin: ['አዎ፣ አስተዳዳሪ አድርግ', 'Yes, make admin'],
  block: ['መለያውን አግድ', 'Block this account'], blockWhat: ['ልጥፎቹ፣ ሱቁ እና ቦታው ለሌሎች አይታዩም። መለጠፍ፣ መግዛት ወይም መልእክት መላክ አይችልም። ምክንያቱን ያያል። ለስምምነቶቹ የተያዘ ገንዘብ በ«ክርክሮች» ውስጥ የእርስዎን ውሳኔ ይጠብቃል።', 'Their posts, shop and place disappear for others, and they cannot post, buy or message. They see the reason. Money held for their deals waits for you under Disputes.'],
  unblock: ['እገዳውን አንሳ', 'Unblock'], blockedSince: ['የታገደው', 'Blocked'], takeDown: ['አውርድ', 'Take down'], putBack: ['መልስ', 'Put back'], itsShop: ['ሱቅ', 'Shop'], history: ['የማረጋገጫ ጥያቄዎች', 'Verification requests'], about: ['በዚህ ሰው ላይ የቀረቡ ጥቆማዎች', 'Reports about this person'],
  v_pending: ['በመጠባበቅ ላይ', 'Waiting'], v_approved: ['ጸድቋል', 'Approved'], v_rejected: ['አልጸደቀም', 'Refused'], v_revoked: ['ተነስቷል', 'Taken away'], v_expired: ['ጊዜው አልፏል', 'Expired'],
  shopClose: ['ሱቁን ዝጋ', 'Close shop'], shopOpen: ['ሱቁን ክፈት', 'Reopen'], closedByAdmin: ['በአስተዳዳሪ ተዘግቷል', 'Closed by an admin'], closedByOwner: ['በባለቤቱ ተዘግቷል', 'Closed by its owner'], items: ['እቃዎች', 'items'], orders30: ['ሽያጮች፣ 30 ቀን', 'sales in 30 days'],
  open: ['ያልታዩ', 'Open'], past: ['ያለፉ', 'Past'], noReports: ['ምንም ጥቆማ የለም', 'No reports'], noDisputes: ['ምንም ክርክር የለም', 'No disputes'], by: ['የጠቆመው', 'Reported by'], k_post: ['ልጥፍ', 'Post'], k_person: ['ሰው', 'Person'], k_shop: ['ሱቅ', 'Shop'], k_copyright: ['የቅጂ መብት', 'Copyright'],
  courseTalk: ['የትምህርት አስተያየቶችና ጥያቄዎች', 'Course reviews and questions'], k_review: ['አስተያየት', 'Review'], k_question: ['ጥያቄ', 'Question'], reportsN: ['ሪፖርቶች', 'reports'],
  hiddenNow: ['አሁን ተደብቋል', 'Hidden for now'], keepIt: ['ይቆይ', 'Keep it'], removeIt: ['አንሳ', 'Remove it'], writtenBy: ['የጻፈው', 'Written by'],
  fr_rude: ['ስድብ', 'Rude'], fr_spam: ['ማስታወቂያ', 'Advertising'], fr_false: ['ሐሰት', 'False'], fr_other: ['ሌላ', 'Other'],
  rightPost: ['ልጥፉን አውርድ', 'Take the post down'], rightShop: ['ሱቁን ዝጋ', 'Close the shop'], rightPerson: ['ትክክል ነው', 'It is right'], rightFile: ['ፋይሉን አግድ', 'Block the file'], wrong: ['ችግር የለም', 'No problem'], seePerson: ['ሰውየውን/ሴትዮዋን ክፈት', 'Open the person'], upheld: ['ትክክል ነበር', 'Was right'], dismissed: ['ችግር አልነበረም', 'No problem found'],
  buyer: ['ገዢ', 'Buyer'], seller: ['ሻጭ', 'Seller'], held: ['በጥበቃ ያለ', 'Held'], opened: ['ክርክሩን የከፈተው', 'opened the dispute'], decide: ['ወስን', 'Decide'], o_release_to_seller: ['ለሻጩ ይለቀቅ', 'Pay the seller'], o_refund_buyer: ['ለገዢው ይመለስ', 'Refund the buyer'], o_split: ['ይካፈል', 'Split'], o_no_action: ['ለሻጩ ተለቋል', 'Paid to the seller'],
  refundPart: ['ለገዢው የሚመለስ (ብር)', 'Back to the buyer (ETB)'], noteBoth: ['ማብራሪያ', 'Note'], talkFirst: ['ከመወሰንዎ በፊት ከሁለቱም ጋር ይነጋገሩ። ውሳኔው አይቀለበስም።', 'Talk to both sides first. A decision cannot be undone.'],
  rules: ['ደንቦች', 'Rules'], checkPosts: ['አዲስ ልጥፍ ከመውጣቱ በፊት አስተዳዳሪ ያጽድቀው', 'An admin approves each new post before it shows'], fee: ['የጥበቃ ክፍያ (%)', 'Protected payment fee (%)'], limit: ['የጥበቃ ክፍያ ጣሪያ (ብር)', 'Largest protected payment (ETB)'], release: ['ገዢው ዝም ካለ ለሻጩ የሚለቀቀው (በቀን)', 'Days until an unanswered payment goes to the seller'],
  parishes: ['ደብሮች', 'Parishes'], parishHint: ['ሰዎች ማረጋገጫ ሲጠይቁ የሚመርጡት።', 'What people choose from when they ask to be verified.'], on: ['በርቷል', 'On'], turnOn: ['አብራ', 'Turn on'], turnOff: ['አጥፋ', 'Turn off'], addParish: ['ደብር ጨምር', 'Add a parish'], nameAm: ['ስም በአማርኛ', 'Name in Amharic'], nameEn: ['ስም በእንግሊዝኛ', 'Name in English'], nPeople: ['ሰዎች', 'people'],
  noLog: ['እስካሁን ምንም ውሳኔ የለም', 'No decisions yet'], saved: ['ተቀምጧል', 'Saved'], done: ['ተከናውኗል', 'Done'],
  // groups of the menu
  g_daily: ['የዕለት ሥራ', 'Daily work'], g_content: ['ሰዎች እና ይዘት', 'People and content'], g_site: ['ድረ-ገጹ', 'The site'], g_records: ['መዛግብት', 'Records'],
  // the site
  site: ['ድረ-ገጽ', 'Site'], words: ['ቃላት', 'Words'], categories: ['ምድቦች', 'Categories'], notices: ['ማሳሰቢያዎች', 'Notices'], data: ['መረጃ', 'Data'],
  banner: ['ማስታወቂያ ከላይ', 'Announcement at the top'], bannerHint: ['በእያንዳንዱ ገጽ ላይ ከላይ ለሁሉም የሚታይ አንድ መስመር። ለምሳሌ፦ የበዓል ሰላምታ፣ የጥገና ጊዜ፣ አዲስ ነገር።', 'One line every visitor sees above every page: a feast greeting, a pause for repairs, something new.'],
  bannerOn: ['ማስታወቂያውን አሳይ', 'Show the announcement'], textAm: ['በአማርኛ', 'In Amharic'], textEn: ['በእንግሊዝኛ', 'In English'], tone: ['ቀለም', 'Colour'], tone_honey: ['ማር', 'Honey'], tone_pine: ['አረንጓዴ', 'Green'], tone_wine: ['ቀይ', 'Red'],
  bannerLink: ['ወደ ገጽ የሚወስድ (ግዴታ አይደለም)፣ ለምሳሌ #/shops', 'Link to a page (optional), e.g. #/shops'], preview: ['እንዲህ ይታያል', 'How it looks'], nothingShown: ['አሁን ምንም አይታይም', 'Nothing is shown now'],
  sections: ['የNekir ክፍሎች', 'Parts of Nekir'], sectionsHint: ['የተዘጋ ክፍል ለጎብኚዎች ይደበቃል፤ አድራሻውን የከፈተ «ለጊዜው ተዘግቷል» ያያል። እርስዎ እንደ አስተዳዳሪ ማየትዎን ይቀጥላሉ።', 'A closed part is hidden from visitors; anyone who opens its address reads "closed for now". As an admin you still see it.'],
  isOpen: ['ክፍት', 'Open'], isClosed: ['ዝግ', 'Closed'], ridesHint: ['ሲጠፋ «በቅርቡ» ይላል', 'When off it says "coming soon"'],
  wordsHint: ['የመነሻ ገጹ ዋና ቃላት። ባዶ የተተወው የNekir የራሱን ቃል ይጠቀማል። በ*ኮከብ* መካከል ያለው ቃል በቀለም ይጻፋል።', 'The main words of the home page. Anything left empty uses Nekir\'s own words. A word between *stars* is written in colour.'],
  nowSays: ['አሁን', 'Now'], resetWords: ['ሁሉንም ወደ Nekir ቃላት መልስ', 'Put back all of Nekir\'s words'],
  w_heroTitle: ['ዋና ርዕስ', 'Headline'], w_heroLine: ['ከርዕሱ ስር', 'Under the headline'], w_tagline: ['መፈክር (ግርጌ)', 'Tagline (footer)'], w_heroSub: ['አጭር መግለጫ', 'Short description'],
  w_trust1: ['እምነት 1', 'Trust line 1'], w_trust2: ['እምነት 2', 'Trust line 2'], w_trust3: ['እምነት 3', 'Trust line 3'], w_openTitle: ['«ሱቅ ይክፈቱ» ርዕስ', '"Open a shop" title'], w_openSub: ['«ሱቅ ይክፈቱ» መግለጫ', '"Open a shop" text'],
  catsHint: ['የጠፋ ምድብ ልጥፍ ሲጻፍ አይመረጥም፣ በምርጫዎችም አይታይም። ስሙን መቀየር ይችላሉ፤ ባዶ የተተወው የመጀመሪያውን ስም ይይዛል።', 'A category that is off cannot be chosen for a new post and is not offered in lists. You can rename it; an empty name keeps the original.'],
  rename: ['ስም ቀይር', 'Rename'], allOn: ['ሁሉንም አብራ', 'Turn all on'],
  sendNotice: ['ማሳሰቢያ ላክ', 'Send a notice'], noticeHint: ['በገቢ መልእክት ሳጥናቸው ላይ «ከNekir» ተብሎ ይታያል፤ በቴሌግራምም ይላካል።', 'It appears in their inbox as "From Nekir", and is also sent on Telegram.'],
  to: ['ለማን', 'To'], to_all: ['ለሁሉም', 'Everyone'], to_sellers: ['ለሻጮች', 'Sellers'], to_unverified: ['ላልተረጋገጡ', 'Not verified yet'], to_admins: ['ለአስተዳዳሪዎች', 'Admins'],
  sent: ['የተላኩ', 'Sent'], noNotices: ['እስካሁን ምንም ማሳሰቢያ አልተላከም', 'No notices sent yet'], remove: ['አስወግድ', 'Remove'], send: ['ላክ', 'Send'], toPerson: ['ለዚህ ሰው', 'To this person'],
  exportTitle: ['ሁሉንም አውርድ', 'Download everything'], exportHint: ['ሰዎች፣ ልጥፎች፣ ቅንብሮች እና መዝገቡ በአንድ ፋይል (JSON)። የግል መልእክቶች አይካተቱም።', 'People, posts, settings and the log in one file (JSON). Private messages are not included.'],
  download: ['አውርድ', 'Download'], resetTitle: ['ናሙናውን እንደ አዲስ ጀምር', 'Start the sample again'], resetHint: ['በዚህ አሳሽ ውስጥ የተደረገው ሁሉ ይጠፋል፣ የናሙና መረጃው እንደ መጀመሪያው ይመለሳል። መለያዎች ይቀራሉ።', 'Everything done in this browser is lost and the sample data comes back as it was. Accounts stay.'],
  resetSure: ['አዎ፣ እንደ አዲስ ጀምር', 'Yes, start again'], resetDemoOnly: ['ይህ በናሙና (demo) ብቻ ይሠራል።', 'This works only in the demo.'], nowIn: ['አሁን በNekir', 'In Nekir now'],
  edit: ['አስተካክል', 'Edit'], title: ['ርዕስ', 'Title'], price: ['ዋጋ (ብር)', 'Price (ETB)'], category: ['ምድብ', 'Category'], body: ['መግለጫ', 'Description'],
  feature: ['ቀድሞ አሳይ', 'Show first'], unfeature: ['ቀድሞ ማሳየት አቁም', 'Stop showing first'], featured: ['ቀድሞ የሚታይ', 'Shown first'],
  delete: ['ለዘለቄታው ሰርዝ', 'Delete for good'], deleteSure: ['ይህ አይቀለበስም። ስምምነት ያለው ልጥፍ መሰረዝ አይቻልም፤ ያውርዱት።', 'This cannot be undone. A post with a deal cannot be deleted; take it down instead.'], deleteYes: ['አዎ፣ ሰርዝ', 'Yes, delete'],
  name: ['ስም', 'Name'], renamePerson: ['ስሙን ቀይር', 'Change the name'],
  t_banner: ['ማስታወቂያውን', 'the announcement'], t_closed: ['የተዘጉ ክፍሎችን', 'which parts are open'], t_rides: ['ጉዞን', 'rides'], t_words: ['ቃላቱን', 'the words'], t_cats: ['ምድቦቹን', 'the categories'],
};
const A = {
  'verification.approve': ['ማረጋገጫ አጸደቀ', 'verified'], 'verification.first_approval': ['መጀመሪያ አጸደቀ', 'gave the first yes to'], 'verification.reject': ['ማረጋገጫ አልተቀበለም', 'refused to verify'], 'post.yes': ['ልጥፍ አጸደቀ', 'approved the post'], 'post.no': ['ልጥፍ አወረደ', 'took down the post'],
  'person.block': ['አገደ', 'blocked'], 'person.unblock': ['እገዳ አነሳ', 'unblocked'], 'person.badge': ['ደረጃ ሰጠ', 'gave a badge to'], 'person.badge_off': ['ደረጃ አነሳ', 'took the badge from'], 'person.admin': ['አስተዳዳሪ አደረገ', 'made admin'], 'person.admin_off': ['የአስተዳዳሪ መብት አነሳ', 'took the admin right from'], 'person.verifier': ['አረጋጋጭ አደረገ', 'made verifier'], 'person.verifier_off': ['የአረጋጋጭ መብት አነሳ', 'took the verifier right from'],
  'courier.add': ['አድራሽ አደረገ', 'made courier'], 'courier.pause': ['የአድራሽ መብት አነሳ', 'took the courier right from'], 'shop.suspend': ['ሱቅ ዘጋ', 'closed the shop'], 'shop.reopen': ['ሱቅ ከፈተ', 'reopened the shop'], 'report.upheld': ['ጥቆማ ተቀበለ', 'agreed with a report about'], 'report.dismissed': ['ጥቆማ ዘጋ', 'found no problem with'],
  'file.report.upheld': ['ፋይል አገደ', 'blocked a file in'], 'file.report.dismissed': ['የቅጂ መብት ጥቆማ ዘጋ', 'found no copyright problem in'], 'dispute.resolve': ['ክርክር ፈታ', 'settled the dispute on'], 'settings.save': ['ቅንብር ቀየረ', 'changed the setting'], 'parish.save': ['ደብር ቀየረ', 'changed the parish'],
  'site.save': ['ቀየረ', 'changed'], 'post.edit': ['ልጥፍ አስተካከለ', 'edited the post'], 'post.feature': ['ቀድሞ እንዲታይ አደረገ', 'put first'], 'post.unfeature': ['ቀድሞ ማሳየት አቆመ', 'stopped putting first'],
  'post.delete': ['ልጥፍ ሰረዘ', 'deleted the post'], 'person.rename': ['ስም ቀየረ', 'renamed'], 'notice.send': ['ማሳሰቢያ ላከ', 'sent a notice to'], 'notice.delete': ['ማሳሰቢያ አስወገደ', 'removed a notice'], 'data.export': ['መረጃ አወረደ', 'downloaded the data'],
};
const E = { 'admins only': 'ለአስተዳዳሪ ብቻ', 'the title needs 3 to 120 letters': 'ርዕሱ ከ3 እስከ 120 ፊደል ይሁን', 'choose a category': 'ምድብ ይምረጡ', 'the price is not valid': 'ዋጋው ትክክል አይደለም',
  'this post has a deal: take it down instead': 'ይህ ልጥፍ ስምምነት አለው፤ ያውርዱት እንጂ አይሰረዝም', 'the name needs 2 to 60 letters': 'ስሙ ከ2 እስከ 60 ፊደል ይሁን', 'write the notice': 'ማሳሰቢያውን ይጻፉ', 'only the demo can start again': 'ይህ በናሙና ብቻ ይሠራል', 'already decided': 'ቀድሞ ተወስኗል', 'you cannot verify yourself': 'ራስዎን ማረጋገጥ አይችሉም', 'you cannot block yourself': 'ራስዎን ማገድ አይችሉም', 'take away the admin right first': 'መጀመሪያ የአስተዳዳሪ መብቱን ያንሱ', 'write a reason': 'ምክንያት ይጻፉ', 'choose a parish': 'ደብር ይምረጡ',
  'another admin must do this': 'ይህን ሌላ አስተዳዳሪ ያድርገው', 'this account is blocked': 'መጀመሪያ እገዳውን ያንሱ', 'this person is not verified': 'ይህ ሰው አልተረጋገጠም', 'couriers need seller-level verification from their parish': 'አድራሽ የሻጭ ደረጃ ያስፈልገዋል', 'dispute not open': 'ክርክሩ ተዘግቷል',
  'a split needs a refund amount between 0 and the held amount': 'የሚመለሰው ገንዘብ ከ0 በላይ እና ከተያዘው በታች ይሁን', 'enter the name of the parish': 'የደብሩን ስም ያስገቡ' };
export const W = k => (S[k] ? S[k][getLang() === 'en' ? 1 : 0] : k);
const say = msg => (getLang() === 'en' ? (msg === 'this account is blocked' ? 'Unblock this person first' : msg) : E[msg] ?? (/^this setting is not valid/.test(msg) ? 'ቁጥሩ ትክክል አይደለም' : msg));

// ---------- pieces ----------
const empty = (msg, ic = 'check') => `<div class="empty">${emptyIcon(ic)}<p>${esc(msg)}</p></div>`;
const initial = name => `<span class="avatar" aria-hidden="true">${esc([...String(name || '?')][0])}</span>`;
const levelBadge = l => (l ? `<span class="badge verified">✓ ${esc(t('level_' + l))}</span>` : `<span class="badge">${esc(W('unverified'))}</span>`);
const personBadges = p => `${p.blocked_at ? `<span class="badge danger">${esc(W('blocked'))}</span>` : ''}${levelBadge(p.level)}${p.admin ? `<span class="badge offer">${esc(W('admin'))}</span>` : ''}${p.courier ? `<span class="badge">${esc(W('courier'))}</span>` : ''}${p.verifier ? `<span class="badge">${esc(W('verifier'))}</span>` : ''}`;
const statusBadge = s => `<span class="badge ${s === 'live' ? 'ok' : s === 'removed' ? 'danger' : s === 'pending_review' ? 'warn' : ''}">${esc(W('s_' + s))}</span>`;
const personHref = id => `#/admin/people?id=${encodeURIComponent(id)}`;
const button = (act, id, label, cls = '') => `<button class="btn inline ${cls}" type="button" data-action="admin" data-do="${act}" data-id="${esc(id)}">${esc(label)}</button>`;
// saying no, taking down, blocking: always behind a second tap, always with a reason
const ID = { fayda: 'Fayda', kebele: 'Kebele', passport: 'Passport', tin: 'TIN' };
const withReason = (act, id, label, reasons, hint = '', cls = '') => `<details class="adm-no"><summary class="btn inline ${cls}">${esc(label)}</summary>
  <form class="card flat stack" data-form="admin" data-do="${act}" data-id="${esc(id)}">${hint ? `<p class="small muted">${esc(hint)}</p>` : ''}
    <label>${esc(W('why'))}<select name="reason">${reasonOptions(reasons)}</select></label>
    <label>${esc(W('more'))}<input name="note" type="text" maxlength="200" autocomplete="off"></label>
    <button class="btn danger" type="submit">${esc(label)}</button></form></details>`;
const NO_TAKE = ['scam', 'fake', 'forbidden', 'price', 'photo', 'category', 'duplicate', 'other'];
const NO_POST = ['photo', 'price', 'scam', 'fake', 'forbidden', 'category', 'duplicate', 'other'], NO_PERSON = ['no_match', 'unknown', 'other'], BLOCK = ['scam', 'fake', 'forbidden', 'rude', 'other'];
const thumb = p => `<span class="adm-pic">${p.photos?.[0]?.url ? `<img src="${esc(small(p.photos[0].url))}" alt="" loading="lazy">` : noPhoto(p.category)}</span>`;
const tabs = (list, on, href, key) => `<nav class="tabs" aria-label="${esc(W('find'))}">${list.map(k => `<a class="tab" aria-current="${k === on}" href="${esc(href(k))}">${esc(W(key + k))}</a>`).join('')}</nav>`;
const searchBar = (tab, q, ph, extra = '') => `<form class="search" data-form="admin" data-do="find" data-tab="${tab}" role="search">${extra}<input name="q" type="text" value="${esc(q)}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off"><button class="btn primary inline" type="submit">${esc(W('find'))}</button></form>`;
const link = (tab, o) => { const s = new URLSearchParams(Object.entries(o).filter(([, v]) => v && v !== 'all')).toString(); return `#/admin/${tab}${s ? '?' + s : ''}`; };
const PAGE = 30, count = q => Math.min(300, Math.max(PAGE, Number(q.n) || PAGE));
const moreLink = (list, n, tab, o) => (list.length >= n && n < 300 ? `<a class="btn" href="${esc(link(tab, { ...o, n: n + PAGE }))}">${esc(W('showMore'))}</a>` : '');

const personRow = p => `<a class="adm-row" href="${esc(personHref(p.id))}">${initial(p.name)}<span class="grow"><b>${esc(p.name)}</b><small class="muted">${esc([p.email, p.telegram && '@' + p.telegram, p.phone].filter(Boolean).join(' · ') || when(p.created_at))}</small></span>
  <span class="adm-badges">${p.reports ? `<span class="badge request">${esc(W('reports'))}: ${esc(p.reports)}</span>` : ''}${personBadges(p)}</span>${icon('arrow')}</a>`;
function postRow(p, { decide = false, author = true } = {}) {
  const c = catBySlug[p.category], acts = p.status === 'pending_review' ? button('post-ok', p.id, W('yes'), 'primary') + withReason('post-no', p.id, W('no'), NO_POST)
    : p.status === 'removed' ? button('post-ok', p.id, W('putBack')) : withReason('post-no', p.id, W('takeDown'), NO_TAKE);
  const extra = decide ? '' : `${p.status === 'live' ? button(p.boosted ? 'post-unfeature' : 'post-feature', p.id, W(p.boosted ? 'unfeature' : 'feature')) : ''}${postEdit(p)}${postDelete(p)}`;
  return `<article class="adm-item">${thumb(p)}<div class="grow stack-s"><div><a class="title" href="#/post/${esc(p.id)}">${esc(p.title)}</a> ${decide ? '' : statusBadge(p.status)}${p.boosted ? ` <span class="badge offer">${esc(W('featured'))}</span>` : ''}</div>
      <p class="small muted">${p.price_min != null ? `<b class="price">${esc(birr(p.price_min))}</b> · ` : ''}${esc(pick(c))}${author ? ` · <a class="link" href="${esc(personHref(p.author.id))}">${esc(p.author.name)}</a>` : ''} · ${esc(when(p.created_at))}</p>
      ${decide && p.body ? `<p class="small adm-body">${esc(p.body)}</p>` : ''}${p.review_note ? `<p class="small warn-text">${esc(reasonText(p.review_note))}</p>` : ''}${p.reports ? `<p class="small"><span class="badge request">${esc(W('reports'))}: ${esc(p.reports)}</span></p>` : ''}</div>
    <div class="adm-acts">${acts}${extra}</div></article>`;
}
const catOptions = on => CATEGORIES.filter(c => c.door).map(c => `<option value="${esc(c.slug)}" ${c.slug === on ? 'selected' : ''}>${esc(pick(DOORS.find(d => d.id === c.door)) + ' › ' + pick(c))}</option>`).join('');
const postEdit = p => `<details class="adm-no"><summary class="btn inline">${esc(W('edit'))}</summary>
  <form class="card flat adm-edit" data-form="admin" data-do="post-edit" data-id="${esc(p.id)}">
    <label>${esc(W('title'))}<input name="title" type="text" minlength="3" maxlength="120" required value="${esc(p.title)}"></label>
    <div class="row wrap"><label>${esc(W('price'))}<input name="price_min" type="number" min="0" step="any" inputmode="decimal" value="${esc(p.price_min ?? '')}"></label><label>${esc(W('city'))}<input name="city" type="text" maxlength="60" value="${esc(p.city ?? '')}"></label></div>
    <label>${esc(W('category'))}<select name="category">${catOptions(p.category)}</select></label>
    <label>${esc(W('body'))}<textarea name="body" rows="4" maxlength="4000">${esc(p.body ?? '')}</textarea></label>
    <button class="btn primary" type="submit">${esc(W('save'))}</button></form></details>`;
const postDelete = p => `<details class="adm-no"><summary class="btn inline danger">${esc(W('delete'))}</summary><div class="card flat stack"><p class="small">${esc(W('deleteSure'))}</p>${button('post-delete', p.id, W('deleteYes'), 'danger')}</div></details>`;
const logLine = l => {
  const key = l.action === 'post.moderate' ? (l.detail?.approve ? 'post.yes' : 'post.no') : l.action, label = A[key]?.[getLang() === 'en' ? 1 : 0] ?? l.action, d = l.detail ?? {};
  const set = { auto_approve_posts: 'checkPosts', protected_fee_pct: 'fee', protected_limit_etb: 'limit', auto_release_days: 'release' }[d.key];
  const more = l.action === 'person.rename' ? `← ${d.reason ?? ''}` : d.reason ? reasonText(d.reason) : d.level ? t('level_' + d.level) : d.outcome ? W('o_' + d.outcome) : set ? (typeof d.value === 'boolean' ? (d.value ? '—' : '✓') : String(d.value)) : '';
  const what = set ? W(set) : /^site\./.test(d.key ?? '') ? W('t_' + d.key.slice(5)) : l.action === 'notice.send' && ['all', 'sellers', 'unverified', 'admins'].includes(l.what) ? W('to_' + l.what) : l.what;
  // Amharic puts the verb last
  return `<li><span class="grow">${getLang() === 'en' ? `<b>${esc(l.who)}</b> ${esc(label)} <b>${esc(what)}</b>` : `<b>${esc(l.who)}</b>፦ <b>${esc(what)}</b> — ${esc(label)}`}${more ? `<small class="muted">${esc(more)}</small>` : ''}</span><time class="small muted">${esc(when(l.created_at))}</time></li>`;
};

// ---------- tabs ----------
async function overview(api, q, h) {
  const log = await api.adminLog(6), w = h.waiting, qt = await agentQueue(api), gl = await globalQueue(api), more = [gl, await estateQueue(api), await sitesQueue(api)], any = Object.values(w).some(Boolean) || qt.n > 0 || more.some(x => x.n > 0);
  const wait = [['people', 'approve'], ['posts', 'approve'], ['reports', 'reports'], ['disputes', 'disputes']];
  const stat = (k, v, sub = '') => `<div class="stat"><span>${esc(W(k))}</span><b>${esc(v)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  return `<section class="stack"><h2 class="rubric">${esc(W('waiting'))}</h2>${any ? `<div class="adm-wait">${wait.map(([k, to]) => `<a href="#/admin/${to}" class="${w[k] ? 'hot' : ''}"><b>${esc(w[k])}</b><span>${esc(W('w_' + k))}</span>${icon('arrow')}</a>`).join('')}${qt.n ? `<a href="#/admin/approve" class="hot"><b>${esc(qt.n)}</b><span>${esc(qT('w_agents'))}</span>${icon('arrow')}</a>` : ''}${more.filter(x => x.n).map(x => `<a href="${x.href}" class="hot"><b>${esc(x.n)}</b><span>${esc(x.label)}</span>${icon('arrow')}</a>`).join('')}</div>` : empty(W('allDone'))}</section>
    <section class="stack"><h2 class="rubric">${esc(W('numbers'))}</h2><div class="stats">${stat('n_people', h.people, `+${h.people_new} ${W('newWeek')}`)}${stat('n_posts', h.posts_live, `+${h.posts_new} ${W('newWeek')}`)}${stat('n_shops', h.shops)}${stat('n_held', birr(h.held))}
      ${stat('n_deals', h.deals)}${stat('n_value', birr(h.value))}${stat('n_fees', birr(h.fees))}${stat('n_blocked', h.blocked)}</div></section>
    <section class="stack"><div class="section-head"><h2 class="rubric">${esc(W('recent'))}</h2><a href="#/admin/log">${esc(W('seeAll'))} ${icon('arrow')}</a></div>${log.length ? `<ul class="adm-log">${log.map(logLine).join('')}</ul>` : empty(W('noLog'))}</section>`;
}

async function approve(api) {
  const d = await api.adminQueue(), qt = await agentQueue(api);
  if (!d.people.length && !d.posts.length && !qt.n) return empty(W('allDone'));
  const person = v => `<article class="adm-item">${initial(v.person.name)}<div class="grow stack-s"><div><a class="title" href="${esc(personHref(v.person.id))}">${esc(v.person.name)}</a></div>
      <p>${esc(W('asks'))}: <b>${esc(t('level_' + v.level))}</b>${v.upgrade_from ? ` <span class="small muted">(${esc(W('upFrom'))} ${esc(t('level_' + v.upgrade_from))})</span>` : ''} · ${esc(pick(v.parish))}</p>
      <p class="small muted">${esc([v.business_name && `${W('business')}: ${v.business_name}`, v.id_last4 && `${W('idShown')}: ${ID[v.id_type] ?? ''} …${v.id_last4}`, v.person.email, v.person.telegram && '@' + v.person.telegram, when(v.created_at)].filter(Boolean).join(' · '))}</p>
      ${v.first_ok ? `<p class="small"><span class="badge ok">${esc(W('firstOk'))}</span></p>` : ''}</div>
    <div class="adm-acts">${v.mine ? `<p class="small muted">${esc(W('ownRequest'))}</p>` : button('person-ok', v.id, W('yes'), 'primary') + withReason('person-no', v.id, W('no'), NO_PERSON)}</div></article>`;
  return `${d.people.length ? `<section class="stack"><h2 class="rubric">${esc(W('w_people'))} (${d.people.length})</h2><p class="small muted">${esc(W('checkFirst'))}</p><div class="adm-list">${d.people.map(person).join('')}</div></section>` : ''}
    ${d.posts.length ? `<section class="stack"><h2 class="rubric">${esc(W('w_posts'))} (${d.posts.length})</h2><div class="adm-list">${d.posts.map(p => postRow(p, { decide: true })).join('')}</div></section>` : ''}${qt.html}`;
}

async function people(api, q) {
  if (q.id) return person(api, q.id);
  const term = (q.q ?? '').trim().slice(0, 80), F = ['all', 'verified', 'unverified', 'blocked', 'couriers', 'admins'], f = F.includes(q.f) ? q.f : 'all', n = count(q);
  const list = await api.adminPeople({ q: term, filter: f, limit: n });
  return `${searchBar('people', term, W('findPeople'), `<input type="hidden" name="f" value="${f}">`)}${tabs(F, f, k => link('people', { q: term, f: k }), 'f_')}
    ${list.length ? `<div class="adm-list">${list.map(personRow).join('')}</div>${moreLink(list, n, 'people', { q: term, f })}` : empty(W('none'), 'search')}`;
}

async function person(api, id) {
  const [p, list] = await Promise.all([api.adminPerson(id), api.parishes()]), ps = [...list];
  const back = `<a class="back small muted" href="#/admin/people">← ${esc(W('people'))}</a>`;
  if (!p) return back + empty(W('none'), 'user');
  if (p.parish && !ps.some(x => x.id === p.parish.id)) ps.push(p.parish);          // a parish that is switched off stays theirs
  const fact = (k, v) => (v || v === 0 ? `<div><dt>${esc(W(k))}</dt><dd>${esc(v)}</dd></div>` : '');
  const right = (k, on, act) => `<div class="adm-right"><span class="grow"><b>${esc(W('r_' + k))}</b><small class="muted">${esc(W('r_' + k + '2'))}</small></span>${k === 'admin' && !on
    ? `<details class="adm-no"><summary class="btn inline">${esc(W('give'))}</summary><div class="card flat stack"><p class="small">${esc(W('r_admin2'))}.</p>${button(act + '-on', p.id, W('sureAdmin'), 'primary')}</div></details>` : button(act + (on ? '-off' : '-on'), p.id, W(on ? 'take' : 'give'))}</div>`;
  const control = p.me ? `<p class="muted">${esc(W('isYou'))}</p>` : `
      <form class="stack" data-form="admin" data-do="level" data-id="${esc(p.id)}"><div class="adm-badge"><label>${esc(W('badge'))}<select name="level"><option value="">${esc(W('noBadge'))}</option>${['member', 'seller', 'organisation'].map(l => `<option value="${l}" ${p.level === l ? 'selected' : ''}>${esc(t('level_' + l))}</option>`).join('')}</select></label>
        <label>${esc(W('parish'))}<select name="parish">${ps.map(x => `<option value="${esc(x.id)}" ${p.parish?.id === x.id ? 'selected' : ''}>${esc(pick(x))}</option>`).join('')}</select></label><button class="btn" type="submit">${esc(W('save'))}</button></div></form>
      ${right('courier', p.courier, 'courier')}${right('verifier', p.verifier, 'verifier')}${right('admin', p.admin, 'admin')}
      ${p.blocked_at ? button('unblock', p.id, W('unblock'), 'primary') : p.admin ? '' : withReason('block', p.id, W('block'), BLOCK, W('blockWhat'), 'danger')}`;
  const extra = `<details class="adm-no"><summary class="btn inline">${esc(W('renamePerson'))}</summary><form class="card flat stack" data-form="admin" data-do="person-name" data-id="${esc(p.id)}"><label>${esc(W('name'))}<input name="name" type="text" minlength="2" maxlength="60" required value="${esc(p.name)}"></label><button class="btn" type="submit">${esc(W('save'))}</button></form></details>
      <details class="adm-no"><summary class="btn inline">${esc(W('sendNotice'))}</summary>${noticeForm(p.id)}</details>`;
  return `${back}<header class="adm-who">${initial(p.name)}<div class="grow"><h1>${esc(p.name)}</h1><div class="row wrap">${personBadges(p)}</div></div><a class="btn ghost inline" href="#/page/${esc(p.id)}">${esc(W('openPage'))}</a></header>
    ${p.blocked_at ? `<p class="adm-alert"><b>${esc(W('blockedSince'))} · ${esc(when(p.blocked_at))}</b><span>${esc(reasonText(p.blocked_reason))}</span></p>` : ''}
    <div class="adm-cols"><div class="stack-lg">
      <dl class="adm-facts">${fact('email', p.email)}${fact('phone', p.phone)}${fact('telegram', p.telegram && '@' + p.telegram)}${fact('city', p.city)}${fact('parish', p.parish && pick(p.parish))}${fact('joined', when(p.created_at))}${fact('deals', p.deals)}${fact('posts', p.posts)}</dl>
      ${p.report_list.length ? `<section class="stack"><h3>${esc(W('about'))}</h3><ul class="adm-log">${p.report_list.map(r => `<li><span class="grow"><b>${esc(reasonText(r.reason))}</b>${r.note ? `<small class="muted">${esc(r.note)}</small>` : ''}</span><span class="badge ${r.status === 'open' ? 'warn' : r.status === 'upheld' ? 'danger' : ''}">${esc(W(r.status))}</span></li>`).join('')}</ul></section>` : ''}
      ${p.shop ? `<section class="stack"><h3>${esc(W('itsShop'))}</h3><div class="adm-right"><a class="grow link" href="#/shop/${esc(p.shop.handle)}">${esc(p.shop.name)}</a>${p.shop.suspended ? button('shop-on', p.shop.id, W('shopOpen')) : withReason('shop-off', p.shop.id, W('shopClose'), BLOCK)}</div></section>` : ''}
      ${p.post_list.length ? `<section class="stack"><h3>${esc(W('posts'))}</h3><div class="adm-list">${p.post_list.map(x => postRow(x, { author: false })).join('')}</div></section>` : ''}
      ${p.requests.length ? `<section class="stack"><h3>${esc(W('history'))}</h3><ul class="adm-log">${p.requests.map(r => `<li><span class="grow">${esc(r.level ? t('level_' + r.level) : W('noBadge'))}${r.reason ? `<small class="muted">${esc(reasonText(r.reason))}</small>` : ''}</span><span class="badge ${r.status === 'approved' ? 'ok' : r.status === 'pending' ? 'warn' : ''}">${esc(W('v_' + r.status))}</span></li>`).join('')}</ul></section>` : ''}
    </div><section class="card stack adm-control"><h3>${esc(W('control'))}</h3>${control}${extra}</section></div>`;
}

async function posts(api, q) {
  const term = (q.q ?? '').trim().slice(0, 80), F = ['all', 'pending_review', 'live', 'removed', 'closed'], s = F.includes(q.s) ? q.s : 'all', n = count(q);
  const list = await api.adminPosts({ q: term, status: s, limit: n });
  return `${searchBar('posts', term, W('findPosts'), `<input type="hidden" name="s" value="${s}">`)}${tabs(F, s, k => link('posts', { q: term, s: k }), 's_')}
    ${list.length ? `<div class="adm-list">${list.map(p => postRow(p)).join('')}</div>${moreLink(list, n, 'posts', { q: term, s })}` : empty(W('none'), 'search')}`;
}

async function shops(api, q) {
  const term = (q.q ?? '').trim().slice(0, 80), list = await api.adminShops(term);
  return `${searchBar('shops', term, W('findShops'))}${list.length ? `<div class="adm-list">${list.map(s => `<article class="adm-item">${initial(s.name)}<div class="grow stack-s"><div><a class="title" href="#/shop/${esc(s.handle)}">${esc(s.name)}</a> ${s.suspended ? `<span class="badge danger">${esc(W('closedByAdmin'))}</span>` : s.open ? '' : `<span class="badge">${esc(W('closedByOwner'))}</span>`}</div>
      <p class="small muted"><a class="link" href="${esc(personHref(s.owner.id))}">${esc(s.owner.name)}</a>${s.owner.blocked ? ` <span class="badge danger">${esc(W('blocked'))}</span>` : ''} · ${esc([s.area, s.city].filter(Boolean).join(', '))}</p>
      <p class="small">${esc(s.products)} ${esc(W('items'))} · ${esc(s.orders)} ${esc(W('orders30'))} · <b class="price">${esc(birr(s.sales))}</b></p></div>
      <div class="adm-acts">${s.suspended ? button('shop-on', s.id, W('shopOpen')) : withReason('shop-off', s.id, W('shopClose'), BLOCK)}</div></article>`).join('')}</div>` : empty(W('none'), 'shop')}`;
}

const openPast = (tab, open) => `<nav class="tabs"><a class="tab" aria-current="${open}" href="#/admin/${tab}">${esc(W('open'))}</a><a class="tab" aria-current="${!open}" href="#/admin/${tab}?past=1">${esc(W('past'))}</a></nav>`;
async function reports(api, q) {
  const open = !q.past, list = await api.adminReports(open);
  const href = r => (r.post_id ? `#/post/${r.post_id}` : r.shop ? `#/shop/${r.shop}` : personHref(r.person_id));
  const yes = { post: 'rightPost', shop: 'rightShop', person: 'rightPerson', copyright: 'rightFile' };
  return `${openPast('reports', open)}${open ? await courseTalk(api) : ''}${list.length ? `<div class="adm-list">${list.map(r => `<article class="adm-item"><div class="grow stack-s"><div><span class="badge">${esc(W('k_' + r.kind))}</span> <a class="title" href="${esc(href(r))}">${esc(r.title)}</a></div>
      <p><b>${esc(reasonText(r.reason))}</b>${r.note ? ` — ${esc(r.note)}` : ''}</p><p class="small muted">${esc(W('by'))} ${esc(r.reporter)} · ${esc(when(r.created_at))}${r.kind === 'person' ? '' : ` · <a class="link" href="${esc(personHref(r.person_id))}">${esc(r.person)}</a>`}</p></div>
      <div class="adm-acts">${open ? `${r.kind === 'person' ? `<a class="btn inline primary" href="${esc(personHref(r.person_id))}">${esc(W('seePerson'))}</a>` : ''}${button('report-yes', r.id, W(yes[r.kind]), r.kind === 'person' ? '' : 'danger')}${button('report-no', r.id, W('wrong'))}` : `<span class="badge ${r.status === 'upheld' ? 'danger' : ''}">${esc(W(r.status))}</span>`}</div></article>`).join('')}</div>` : empty(W('noReports'))}`;
}

// reported course reviews and questions (Learn); three reports hide one until an admin keeps or removes it
async function courseTalk(api) {
  if (typeof api.adminCourseFlags !== 'function') return '';
  const list = await api.adminCourseFlags().catch(() => []);
  if (!list.length) return '';
  return `<section class="stack"><h2>${esc(W('courseTalk'))}</h2><div class="adm-list">${list.map(x => `<article class="adm-item"><div class="grow stack-s">
      <div><span class="badge">${esc(W('k_' + x.kind))}</span>${x.hidden ? ` <span class="badge warn">${esc(W('hiddenNow'))}</span>` : ''} <a class="title" href="#/post/${esc(x.post_id)}">${esc(x.course)}</a></div>
      <blockquote class="adm-quote">${esc(x.text)}</blockquote>
      <p class="small muted">${esc(W('writtenBy'))} ${esc(x.writer)} · ${x.reports} ${esc(W('reportsN'))}: ${esc(Object.entries(x.reasons ?? {}).map(([r, n]) => `${W('fr_' + r)} ${n}`).join(', '))} · ${esc(when(x.last))}</p></div>
      <div class="adm-acts">${button('course-remove', `${x.kind}:${x.id}`, W('removeIt'), 'danger')}${button('course-keep', `${x.kind}:${x.id}`, W('keepIt'))}</div></article>`).join('')}</div></section>`;
}

async function disputes(api, q) {
  const open = !q.past, list = await api.adminDisputes(open);
  const side = (k, id, name, d) => `<div><dt>${esc(W(k))}${d.opened_by === id && d.reason !== 'account_blocked' ? ` · ${esc(W('opened'))}` : ''}</dt><dd><a class="link" href="${esc(personHref(id))}">${esc(name)}</a></dd></div>`;
  return `${openPast('disputes', open)}${list.length ? list.map(d => `<article class="card stack"><div class="row between"><h3 class="grow">${esc(d.title)}</h3><span class="small muted">${esc(when(d.created_at))}</span></div>
      <dl class="adm-facts">${side('buyer', d.buyer_id, d.buyer, d)}${side('seller', d.seller_id, d.seller, d)}<div><dt>${esc(W('held'))}</dt><dd class="price">${esc(birr(d.amount))}</dd></div></dl>
      <blockquote class="adm-quote">${esc(reasonText(d.reason))}</blockquote>${d.messages.map(m => `<p class="small"><b>${esc(m.who)}</b>: ${esc(m.body)}</p>`).join('')}
      ${open ? `<form class="stack" data-form="admin" data-do="dispute" data-id="${esc(d.id)}"><p class="small muted">${esc(W('talkFirst'))}</p>
        <div class="pills" role="radiogroup" aria-label="${esc(W('decide'))}">${['release_to_seller', 'refund_buyer', 'split'].map(o => `<label><input type="radio" name="outcome" value="${o}" required><span>${esc(W('o_' + o))}</span></label>`).join('')}</div>
        <label class="only-split">${esc(W('refundPart'))}<input name="refund" type="number" min="1" max="${esc(d.amount)}" step="any" inputmode="decimal"></label><label>${esc(W('noteBoth'))}<input name="note" type="text" maxlength="300" autocomplete="off"></label>
        <button class="btn primary" type="submit">${esc(W('decide'))}</button></form>`
      : `<p><span class="badge ok">${esc(W('o_' + d.outcome))}</span>${d.refund_amount ? ` ${esc(birr(d.refund_amount))}` : ''}${d.resolution_note ? ` — ${esc(d.resolution_note)}` : ''}</p>`}</article>`).join('') : empty(W('noDisputes'))}`;
}

async function settings(api) {
  const { settings: s, parishes } = await api.adminSettings();
  const num = (k, name, max, step = 'any') => `<label>${esc(W(k))}<input name="${name}" type="number" min="${name === 'auto_release_days' ? 1 : 0}" max="${max}" step="${step}" inputmode="decimal" value="${esc(s[name])}" required></label>`;
  return `<form class="card stack" data-form="admin" data-do="settings"><h2>${esc(W('rules'))}</h2><label class="row adm-check"><input type="checkbox" name="check" ${s.auto_approve_posts ? '' : 'checked'}><span>${esc(W('checkPosts'))}</span></label>
      ${num('fee', 'protected_fee_pct', 20)}${num('limit', 'protected_limit_etb', 10000000)}${num('release', 'auto_release_days', 30, 1)}<button class="btn primary" type="submit">${esc(W('save'))}</button></form>
    <section class="card stack"><h2>${esc(W('parishes'))}</h2><p class="small muted">${esc(W('parishHint'))}</p>${parishes.map(p => `<div class="adm-right"><span class="grow"><b>${esc(pick(p))}</b><small class="muted">${esc([p.city, `${p.people} ${W('nPeople')}`].filter(Boolean).join(' · '))}</small></span>${p.active ? `<span class="badge ok">${esc(W('on'))}</span>` : ''}${button(p.active ? 'parish-off' : 'parish-on', p.id, W(p.active ? 'turnOff' : 'turnOn'))}</div>`).join('')}
      <details><summary>${esc(W('addParish'))}</summary><form class="stack" data-form="admin" data-do="parish"><label>${esc(W('nameAm'))}<input name="name_am" type="text" minlength="3" maxlength="120" required></label><label>${esc(W('nameEn'))}<input name="name_en" type="text" maxlength="120"></label><label>${esc(W('city'))}<input name="city" type="text" maxlength="60"></label><button class="btn" type="submit">${esc(W('addParish'))}</button></form></details></section>`;
}

async function log(api, q) {
  const n = count({ n: q.n || 60 }), list = await api.adminLog(n);
  return list.length ? `<ul class="adm-log card">${list.map(logLine).join('')}</ul>${moreLink(list, n, 'log', {})}` : empty(W('noLog'));
}

// ---------- the whole site (site.js) ----------
const toggle = (name, on, label) => `<input class="adm-toggle" type="checkbox" role="switch" name="${esc(name)}" ${on ? 'checked' : ''} aria-label="${esc(label)}">`;
async function site(api) {
  const x = cleanSite(await api.siteSettings()), bn = x.banner;
  const tones = TONES.map(k => `<label><input class="sr-only" type="radio" name="tone" value="${k}" ${bn.tone === k ? 'checked' : ''}><i class="${k}"></i>${esc(W('tone_' + k))}</label>`).join('');
  const preview = bannerHtml({ ...bn, on: true });
  const row = k => {
    const on = k === 'rides' ? x.rides ?? globalThis.NEKIR_CONFIG?.rides === true : !x.closed.includes(k);
    return `<label class="adm-switch"><span class="grow"><b>${esc(sectionName(k))}</b><small>${esc(k === 'rides' ? W('ridesHint') : '#/' + SECTIONS[k][0])}</small></span><span class="badge ${on ? 'ok' : ''}">${esc(W(on ? 'isOpen' : 'isClosed'))}</span>${toggle('sec_' + k, on, sectionName(k))}</label>`;
  };
  return `<form class="card stack" data-form="admin" data-do="site-banner"><h2>${esc(W('banner'))}</h2><p class="small muted">${esc(W('bannerHint'))}</p>
      <label class="adm-switch"><span class="grow"><b>${esc(W('bannerOn'))}</b></span>${toggle('on', bn.on, W('bannerOn'))}</label>
      <div class="adm-pair"><label>${esc(W('textAm'))}<textarea name="am" rows="2" maxlength="240" lang="am">${esc(bn.am)}</textarea></label><label>${esc(W('textEn'))}<textarea name="en" rows="2" maxlength="240" lang="en">${esc(bn.en)}</textarea></label></div>
      <fieldset class="stack-s"><legend class="small"><b>${esc(W('tone'))}</b></legend><div class="adm-tones">${tones}</div></fieldset>
      <label>${esc(W('bannerLink'))}<input name="link" type="text" maxlength="120" pattern="#/.*" value="${esc(bn.link)}" autocomplete="off"></label>
      <div class="adm-preview stack-s"><small class="muted">${esc(W('preview'))}${bn.on ? '' : ` · ${esc(W('nothingShown'))}`}</small>${preview || `<p class="small muted">—</p>`}</div>
      <button class="btn primary" type="submit">${esc(W('save'))}</button></form>
    <form class="card stack" data-form="admin" data-do="site-sections"><h2>${esc(W('sections'))}</h2><p class="small muted">${esc(W('sectionsHint'))}</p>
      <div>${Object.keys(SECTIONS).map(row).join('')}</div><button class="btn primary" type="submit">${esc(W('save'))}</button></form>`;
}

async function words(api) {
  const x = cleanSite(await api.siteSettings());
  const one = k => { const was = shipped(k), now = x.words[k] ?? {};
    return `<div class="adm-word"><h3>${esc(W('w_' + k))}</h3>
      <div class="adm-pair"><label>${esc(W('textAm'))} <span class="was" lang="am">${esc(W('nowSays'))}: ${esc(was.am)}</span><input name="am_${k}" type="text" maxlength="200" lang="am" value="${esc(now.am ?? '')}" placeholder="${esc(was.am)}"></label>
        <label>${esc(W('textEn'))} <span class="was">${esc(W('nowSays'))}: ${esc(was.en)}</span><input name="en_${k}" type="text" maxlength="200" lang="en" value="${esc(now.en ?? '')}" placeholder="${esc(was.en)}"></label></div></div>`; };
  return `<form class="card stack" data-form="admin" data-do="site-words"><p class="small muted">${esc(W('wordsHint'))}</p>${WORD_KEYS.map(one).join('')}
      <div class="row wrap"><button class="btn primary inline" type="submit">${esc(W('save'))}</button>${Object.keys(x.words).length ? button('words-reset', '', W('resetWords')) : ''}</div></form>`;
}

async function categories(api) {
  const x = cleanSite(await api.siteSettings()), off = Object.values(x.cats).some(o => o.on === false);
  const row = c => { const b = baseCategory(c.slug), o = x.cats[c.slug] ?? {}, on = typeof o.on === 'boolean' ? o.on : b.enabled;
    return `<div class="adm-cat ${on ? '' : 'off'}">${toggle('on_' + c.slug, on, pick(c))}<span class="names"><b>${esc(pick(c))}</b><small>${esc(c.slug)}${o.am || o.en ? ` · ${esc(getLang() === 'en' ? b.en : b.am)}` : ''}</small></span>
      <details><summary class="small link">${esc(W('rename'))}</summary><div class="adm-pair"><label>${esc(W('nameAm'))}<input name="am_${esc(c.slug)}" type="text" maxlength="80" lang="am" value="${esc(o.am ?? '')}" placeholder="${esc(b.am)}"></label><label>${esc(W('nameEn'))}<input name="en_${esc(c.slug)}" type="text" maxlength="80" lang="en" value="${esc(o.en ?? '')}" placeholder="${esc(b.en)}"></label></div></details></div>`; };
  return `<form class="stack-lg" data-form="admin" data-do="site-cats"><p class="small muted">${esc(W('catsHint'))}</p>
      ${DOORS.map(d => { const list = CATEGORIES.filter(c => c.door === d.id); return list.length ? `<section class="card adm-door"><h2>${esc(pick(d))}</h2><div class="adm-cats">${list.map(row).join('')}</div></section>` : ''; }).join('')}
      <div class="row wrap adm-save"><button class="btn primary inline" type="submit">${esc(W('save'))}</button>${off ? button('cats-all-on', '', W('allOn')) : ''}</div></form>`;
}

const TO = ['all', 'sellers', 'unverified', 'admins'];
const noticeForm = (person = '') => `<form class="card flat stack" data-form="admin" data-do="notice">${person ? `<input type="hidden" name="to" value="${esc(person)}">` : `<label>${esc(W('to'))}<select name="to">${TO.map(k => `<option value="${k}">${esc(W('to_' + k))}</option>`).join('')}</select></label>`}
    <div class="adm-pair"><label>${esc(W('textAm'))}<textarea name="am" rows="3" maxlength="500" lang="am"></textarea></label><label>${esc(W('textEn'))}<textarea name="en" rows="3" maxlength="500" lang="en"></textarea></label></div>
    <p class="small muted">${esc(W('noticeHint'))}</p><button class="btn primary" type="submit">${esc(W('send'))}</button></form>`;
async function notices(api) {
  const list = await api.adminNotices();
  return `<section class="stack"><h2>${esc(W('sendNotice'))}</h2>${noticeForm()}</section>
    <section class="stack"><h2>${esc(W('sent'))}</h2>${list.length ? `<div class="adm-list">${list.map(n => `<article class="adm-item"><div class="grow adm-notice"><p class="small muted"><b>${esc(n.to_name ?? W('to_' + n.to))}</b> · ${esc(n.by ?? '')} · ${esc(when(n.created_at))}</p>${n.am ? `<p lang="am">${esc(n.am)}</p>` : ''}${n.en ? `<p lang="en">${esc(n.en)}</p>` : ''}</div>
      <div class="adm-acts">${button('notice-delete', n.id, W('remove'))}</div></article>`).join('')}</div>` : empty(W('noNotices'), 'horn')}</section>`;
}

async function data(api, _q, h) {
  const stat = (k, v) => `<div class="stat"><span>${esc(W(k))}</span><b>${esc(v)}</b></div>`;
  return `<section class="stack"><h2>${esc(W('nowIn'))}</h2><div class="stats">${stat('n_people', h.people)}${stat('n_posts', h.posts_live)}${stat('n_shops', h.shops)}${stat('n_blocked', h.blocked)}</div></section>
    <section class="card stack"><h2>${esc(W('exportTitle'))}</h2><p class="small muted">${esc(W('exportHint'))}</p><div>${button('export', '', W('download'), 'primary')}</div></section>
    <section class="card stack adm-danger"><h2>${esc(W('resetTitle'))}</h2><p class="small muted">${esc(api.isDemo ? W('resetHint') : W('resetDemoOnly'))}</p>${api.isDemo ? `<details class="adm-no"><summary class="btn inline danger">${esc(W('resetTitle'))}</summary><div class="card flat stack">${button('reset', '', W('resetSure'), 'danger')}</div></details>` : ''}</section>`;
}

// the menu, in four groups
const TABS = [['', 'home', 'home', overview, 'daily'], ['approve', 'approve', 'check', approve, 'daily'], ['reports', 'reports', 'horn', reports, 'daily'], ['disputes', 'disputes', 'gavel', disputes, 'daily'],
  ['people', 'people', 'user', people, 'content'], ['posts', 'posts', 'bag', posts, 'content'], ['shops', 'shops', 'shop', shops, 'content'], ['categories', 'categories', 'grid', categories, 'content'],
  ['site', 'site', 'globe', site, 'site'], ['words', 'words', 'list', words, 'site'], ['notices', 'notices', 'chat', notices, 'site'], ['settings', 'settings', 'filter', settings, 'site'],
  ['log', 'log', 'book', log, 'records'], ['data', 'data', 'box', data, 'records']];

// the caller (views.js) has already checked that this person is an admin
export async function adminScreen(api, sub, q) {
  const tab = TABS.find(x => x[0] === sub) ?? TABS[0], h = await api.adminHome();
  const n = { approve: h.waiting.people + h.waiting.posts + (await agentQueue(api)).n, reports: h.waiting.reports, disputes: h.waiting.disputes };
  return `<div class="admin"><nav class="adm-nav tabs" aria-label="${esc(W('admin'))}">${TABS.map(([k, w, ic, , g], i) => `${TABS[i - 1]?.[4] !== g ? `<span class="adm-group" aria-hidden="true">${esc(W('g_' + g))}</span>` : ''}<a class="tab" aria-current="${k === tab[0]}" href="#/admin${k ? '/' + k : ''}">${icon(ic)}<span>${esc(W(w))}</span>${n[k] ? `<b class="adm-n">${esc(n[k])}</b>` : ''}</a>`).join('')}</nav>
    <div class="stack-lg adm-main">${tab[0] === 'people' && q.id ? '' : `<h1>${esc(tab[0] ? W(tab[1]) : W('admin'))}</h1>`}${await tab[3](api, q, h)}</div></div>`;
}

// ---------- doing ----------
const reasonOf = f => { const note = f.note.value.trim(), r = f.reason.value; return note ? (r === 'other' ? note : `${reasonText(r)} — ${note}`) : r; };
const DO = {
  'person-ok': (api, id) => api.decideVerification(id, true), 'person-no': (api, id, f) => api.decideVerification(id, false, reasonOf(f)),
  'post-ok': (api, id) => api.moderatePost(id, true), 'post-no': (api, id, f) => api.moderatePost(id, false, reasonOf(f)),
  block: (api, id, f) => api.adminBlock(id, true, reasonOf(f)), unblock: (api, id) => api.adminBlock(id, false),
  level: (api, id, f) => api.adminSetLevel(id, f.level.value || null, f.parish.value || null),
  'courier-on': (api, id) => api.setCourier(id, true), 'courier-off': (api, id) => api.setCourier(id, false), 'verifier-on': (api, id) => api.adminSetVerifier(id, true), 'verifier-off': (api, id) => api.adminSetVerifier(id, false),
  'admin-on': (api, id) => api.adminSetAdmin(id, true), 'admin-off': (api, id) => api.adminSetAdmin(id, false),
  'shop-off': (api, id, f) => api.adminShop(id, true, reasonOf(f)), 'shop-on': (api, id) => api.adminShop(id, false),
  'course-keep': (api, id) => api.decideCourseItem(id.split(':')[0], id.slice(id.indexOf(':') + 1), true),
  'course-remove': (api, id) => api.decideCourseItem(id.split(':')[0], id.slice(id.indexOf(':') + 1), false),
  'report-yes': (api, id) => api.adminDecideReport(id, true), 'report-no': (api, id) => api.adminDecideReport(id, false),
  dispute: (api, id, f) => api.resolveDispute(id, f.outcome.value, f.refund.value === '' ? null : Number(f.refund.value), f.note.value.trim()),
  settings: (api, _id, f) => api.saveSettings({ auto_approve_posts: !f.check.checked, protected_fee_pct: Number(f.protected_fee_pct.value), protected_limit_etb: Number(f.protected_limit_etb.value), auto_release_days: Number(f.auto_release_days.value) }),
  parish: (api, _id, f) => api.saveParish({ name_am: f.name_am.value.trim(), name_en: f.name_en.value.trim(), city: f.city.value.trim() }),
  'parish-on': (api, id) => api.saveParish({ id, is_active: true }), 'parish-off': (api, id) => api.saveParish({ id, is_active: false }),
  'post-edit': (api, id, f) => api.adminEditPost(id, { title: f.title.value.trim(), price_min: f.price_min.value === '' ? null : Number(f.price_min.value), category: f.category.value, city: f.city.value.trim(), body: f.body.value.trim() }),
  'post-feature': (api, id) => api.adminFeaturePost(id, true), 'post-unfeature': (api, id) => api.adminFeaturePost(id, false), 'post-delete': (api, id) => api.adminDeletePost(id),
  'person-name': (api, id, f) => api.adminEditPerson(id, { name: f.name.value.trim() }),
  notice: (api, _id, f) => api.adminNotice({ to: f.to.value, am: f.am.value.trim(), en: f.en.value.trim() }), 'notice-delete': (api, id) => api.adminDeleteNotice(id),
  'site-banner': (api, _id, f) => api.adminSaveSite({ banner: { on: f.on.checked, am: f.am.value, en: f.en.value, tone: f.tone.value, link: f.link.value.trim() } }),
  'site-sections': (api, _id, f) => api.adminSaveSite({ closed: Object.keys(SECTIONS).filter(k => k !== 'rides' && !f['sec_' + k].checked), rides: f.sec_rides.checked }),
  'site-words': (api, _id, f) => api.adminSaveSite({ words: Object.fromEntries(WORD_KEYS.map(k => [k, { am: f['am_' + k].value, en: f['en_' + k].value }])) }),
  'words-reset': api => api.adminSaveSite({ words: {} }),
  'site-cats': (api, _id, f) => api.adminSaveSite({ cats: Object.fromEntries(CATEGORIES.map(c => { const b = baseCategory(c.slug), on = f['on_' + c.slug]?.checked ?? b.enabled, o = {};
    if (on !== b.enabled) o.on = on; const am = f['am_' + c.slug]?.value.trim(), en = f['en_' + c.slug]?.value.trim(); if (am) o.am = am; if (en) o.en = en; return [c.slug, o]; }).filter(([, o]) => Object.keys(o).length)) }),
  'cats-all-on': async api => { const x = cleanSite(await api.siteSettings()); return api.adminSaveSite({ cats: Object.fromEntries(Object.entries(x.cats).map(([k, o]) => [k, { ...o, on: true }])) }); },
};
const SAVES = ['settings', 'level', 'parish', 'post-edit', 'person-name', 'site-banner', 'site-sections', 'site-words', 'words-reset', 'site-cats', 'cats-all-on'];
const SITE = ['site-banner', 'site-sections', 'site-words', 'words-reset', 'site-cats', 'cats-all-on'];
// the whole record as a file the admin keeps
async function download(api) {
  const d = await api.adminExport(), doc = globalThis.document, blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
  const a = doc.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nekir-${new Date().toISOString().slice(0, 10)}.json`;
  doc.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
// el is the button pressed, or the form sent
export async function adminDo(el, ctx) {
  const what = el.dataset.do;
  if (what === 'find') { ctx.go(link(el.dataset.tab, { q: el.q.value.trim(), f: el.elements?.f?.value, s: el.elements?.s?.value })); return; }
  if (what === 'export') { await download(ctx.api); ctx.toast(W('done')); return; }
  if (what === 'reset') { await ctx.api.adminReset(); globalThis.location?.reload(); return; }
  let out;
  try { out = await DO[what](ctx.api, el.dataset.id, el); } catch (e) { throw new Error(say(e?.message ?? '')); }
  if (SITE.includes(what)) applySite(out && typeof out === 'object' ? out : await ctx.api.siteSettings());      // every visitor's page follows; this one at once
  if (what === 'notice') el.reset?.();
  ctx.toast(W(SAVES.includes(what) ? 'saved' : what === 'notice' ? 'sent' : 'done'));
  globalThis.document?.activeElement?.blur?.();          // a page being typed in is not redrawn
  await ctx.route(true);
}
