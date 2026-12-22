// Words for Websites by Nekir: Amharic first, English second. The Amharic needs a native review before launch.
import { getLang } from './i18n.js?v=5d1df4fb3f';
const S = {
  name: ['ነኪር ድረ-ገጽ', 'Websites by Nekir'], back: ['ነኪር ድረ-ገጽ', 'Websites by Nekir'],
  title: ['ለንግድዎ ወይም ለደብርዎ ድረ-ገጽ እንሥራልዎ', 'We build the website for your business or parish'],
  lead: ['የሚፈልጉትን ይንገሩን። የነኪር ቡድን በቻት ያነጋግርዎታል፣ ቋሚ ዋጋ እና ቀን ይሰጥዎታል፣ ሠርቶም አሳይቶ ሲፈቅዱ በይፋ ይከፍተዋል።', 'Tell us what you need. The Nekir team talks with you in a chat, gives you a fixed price and date, builds it, shows it to you, and puts it online when you approve.'],
  homeLine: ['ድረ-ገጽ ይፈልጋሉ? ነኪር ይሠራልዎታል፦ በአማርኛ እና በእንግሊዝኛ፣ በቋሚ ዋጋ።', 'Need a website? Nekir builds it for you, in Amharic and English, at a fixed price.'],
  order: ['ድረ-ገጽ እዘዝ', 'Order a website'], desk: ['የድረ-ገጽ ጠረጴዛ', 'Websites desk'], packages: ['ጥቅሎች', 'Packages'], from: ['ከ', 'from'], days: ['ቀን', 'days'], pagesN: ['ገጽ', 'pages'],
  p_page: ['አንድ ገጽ', 'One page'], p_pageb: ['ማን እንደሆኑ፣ የሚሸጡት፣ ስልክ፣ ካርታ እና ቴሌግራም — በአንድ ገጽ።', 'Who you are, what you sell, phone, map and Telegram, on one page.'],
  p_business: ['የንግድ ድረ-ገጽ', 'Business site'], p_businessb: ['እስከ 6 ገጽ፣ በራስዎ አድራሻ (.com)።', 'Up to 6 pages, on your own address (.com).'],
  p_store: ['የኦንላይን መደብር', 'Online store'], p_storeb: ['ደንበኞች እቃ መርጠው በቴሌብር ወይም በቻፓ ይከፍላሉ።', 'Customers choose goods and pay with telebirr or Chapa.'],
  p_parish: ['የደብር ድረ-ገጽ', 'Parish site'], p_parishb: ['የቅዳሴ ሰዓት፣ ማስታወቂያ፣ የሰንበት ት/ቤት እና በስልክ የሚሰጥ ስጦታ።', 'Service times, announcements, Sunday school and giving by phone.'],
  p_custom: ['ሌላ (በውይይት)', 'Something else'], p_customb: ['ልዩ ሥራ፦ ዋጋው ከተነጋገርን በኋላ ይወሰናል።', 'Anything special: priced after we talk.'], afterTalk: ['ከውይይት በኋላ', 'after a talk'],
  how: ['እንዴት ይሠራል?', 'How it works'],
  how1: ['ይዘዙ', 'Order'], how1b: ['ጥቅል ይምረጡ፣ ስለ ሥራዎ ይጻፉ፣ የሚወዷቸውን ድረ-ገጾች ያሳዩን።', 'Choose a package, write about your work, show us sites you like.'],
  how2: ['ቋሚ ዋጋ', 'A fixed price'], how2b: ['ቡድኑ በቻት ያነጋግርዎታል፤ የሚሠራውን፣ ዋጋውን እና ቀኑን በግልጽ ይልካል።', 'The team talks with you in the chat and sends exactly what is included, the price and the date.'],
  how3: ['ዲዛይን እና ግንባታ', 'Design and build'], how3b: ['ግማሹን ከከፈሉ በኋላ ሥራው ይጀመራል። ከመከፈቱ በፊት አይተው እስከ ሁለት ጊዜ ማስተካከያ ይጠይቃሉ።', 'Work starts after half is paid. You see it before it opens and can ask for changes twice.'],
  how4: ['በይፋ ይከፈታል', 'It goes live'], how4b: ['ሲፈቅዱ እና ቀሪውን ሲከፍሉ ይከፈታል። ነኪር በወር ክፍያ ማስተናገድ እና ማዘመን ይችላል።', 'It opens when you approve and pay the rest. Nekir can host and update it for a monthly fee.'],
  extras: ['ተጨማሪዎች', 'Extras'], x_logo: ['ሎጎ ዲዛይን', 'Logo design'], x_writing: ['ጽሑፉን እኛ እንጻፍ (በገጽ)', 'We write the text (per page)'], x_lang: ['ከሁለት በላይ ለሆነ ቋንቋ', 'Each language beyond two'], x_domain: ['አድራሻ (.com) ለአንድ ዓመት', 'Address (.com) for one year'],
  x_care: ['ማስተናገድ እና ማዘመን በወር', 'Hosting and updates, per month'], included: ['አማርኛ እና እንግሊዝኛ በሁሉም ጥቅል ውስጥ አሉ።', 'Amharic and English come with every package.'],
  showcase: ['ነኪር የሠራቸው', 'Sites Nekir built'], mine: ['የእርስዎ ትዕዛዞች', 'Your orders'], newMsg: ['አዲስ', 'new'], seeAll: ['ሁሉንም እይ', 'See all'],
  // the order form
  orderTitle: ['ድረ-ገጽ ይዘዙ', 'Order a website'], bizName: ['የንግዱ ወይም የደብሩ ስም', 'Name of the business or parish'], about: ['ምን ይሠራሉ?', 'What do you do?'], aboutPh: ['ለምሳሌ፦ የሀበሻ ልብስ መደብር፣ ፒያሳ። ደንበኞች ዋጋና ፎቶ እንዲያዩ እንፈልጋለን።', 'For example: a habesha dress shop in Piassa. We want customers to see prices and photos.'],
  pkg: ['ጥቅል', 'Package'], langs: ['ቋንቋዎች', 'Languages'], l_am: ['አማርኛ', 'Amharic'], l_en: ['እንግሊዝኛ', 'English'], l_om: ['ኦሮምኛ', 'Afaan Oromoo'], l_ti: ['ትግርኛ', 'Tigrinya'],
  needLogo: ['ሎጎ ይሠራልኝ', 'Make me a logo'], needWriting: ['ጽሑፉን ይጻፉልኝ', 'Write the text for me'], needDomain: ['አድራሻ (.com) ይመዝገብልኝ', 'Register an address (.com) for me'],
  examples: ['የሚወዷቸው ድረ-ገጾች (እስከ 3፣ ካለ)', 'Sites you like (up to 3, optional)'], shop: ['የነኪር ሱቅዎ ወይም የአሁኑ ድረ-ገጽዎ (ካለ)', 'Your Nekir shop or current site (optional)'],
  budget: ['በጀት (ብር፣ ካለ)', 'Budget (birr, optional)'], needBy: ['እስከ መቼ ይፈልጉታል? (ካለ)', 'Needed by (optional)'], phone: ['ስልክ', 'Phone'], send: ['ትዕዛዙን ላክ', 'Send the order'],
  estimate: ['ግምታዊ ዋጋ', 'Estimated price'], estimateNote: ['የመጨረሻው ዋጋ ቡድኑ ሲያነጋግርዎ ይወሰናል።', 'The final price is set when the team has talked with you.'], ordered: ['ትዕዛዝዎ ደርሷል። ቡድኑ በቻት ይመልስልዎታል።', 'Order received. The team will answer in the chat.'],
  useShop: ['ሱቅዎን ወደ ድረ-ገጽ ይቀይሩ', 'Turn your shop into a website'],
  // one order
  code: ['ቁጥር', 'Number'], journey: ['የሥራው ሂደት', 'The work'], wanted: ['የታዘዘው', 'What was ordered'], price: ['ዋጋ', 'Price'], scope: ['የሚካተተው', 'What is included'], ready: ['የሚደርስበት', 'Ready in'],
  teamPrice: ['የነኪር ቋሚ ዋጋ', 'Nekir\'s fixed price'], accept: ['ዋጋውን ተቀበል', 'Accept the price'], sureAccept: ['ይህን ዋጋ ይቀበላሉ? ግማሹን ሲከፍሉ ሥራው ይጀመራል።', 'Accept this price? Work starts when half is paid.'], accepted: ['ተቀብለዋል', 'Accepted'],
  advance: ['ቅድሚያ ክፍያ', 'Advance'], rest: ['ሲከፈት የሚከፈል', 'Paid when it goes live'], paid: ['ተከፍሏል', 'Paid'], notPaid: ['አልተከፈለም', 'Not paid'], payHow: ['ክፍያውን በቴሌብር ወይም በባንክ ወደ ነኪር ይክፈሉ፤ ደረሰኙን በቻት ይላኩ።', 'Pay Nekir by telebirr or bank transfer and send the receipt in the chat.'],
  preview: ['ቅድመ እይታ', 'Preview'], openPreview: ['ድረ-ገጹን እይ', 'Open the preview'], reviewNow: ['ድረ-ገጹን ይመልከቱ፤ ከዚያ ይፍቀዱ ወይም ማስተካከያ ይጠይቁ።', 'Look at the site, then approve it or ask for changes.'],
  changes: ['ማስተካከያ ጠይቅ', 'Ask for changes'], changesPh: ['ምን ይቀየር?', 'What should change?'], roundsLeft: ['የቀሩ የማስተካከያ ዙሮች', 'Rounds of changes left'], sent: ['ተልኳል', 'Sent'],
  approve: ['ፈቅጃለሁ፤ ይከፈት', 'I approve: put it online'], showMe: ['ነኪር ይህን ድረ-ገጽ በሥራዎቹ ውስጥ ያሳይ', 'Nekir may show this site among its work'], approved: ['ፈቅደዋል። ቀሪውን ሲከፍሉ ይከፈታል።', 'Approved. It goes live when the rest is paid.'],
  liveAt: ['በይፋ ተከፍቷል', 'Live at'], cancel: ['ትዕዛዙን ሰርዝ', 'Cancel the order'], sureCancel: ['ትዕዛዙን ይሰርዛሉ?', 'Cancel this order?'], cancelled: ['ተሰርዟል', 'Cancelled'], closedWhy: ['የተዘጋበት ምክንያት', 'Why it was closed'],
  chat: ['ከነኪር ቡድን ጋር', 'With the Nekir team'], chatTeam: ['ከደንበኛው ጋር', 'With the member'], nekir: ['የነኪር ቡድን', 'Nekir team'], you: ['እርስዎ', 'You'], sendMsg: ['ላክ', 'Send'], msgPh: ['መልእክት ይጻፉ…', 'Write a message…'], noMsgs: ['እስካሁን መልእክት የለም።', 'No messages yet.'],
  openTeam: ['እንደ ቡድኑ ይመልሱ (ማሳያ)', 'Answer as the team (demo)'],
  // steps
  st_asked: ['ታዝዟል', 'Ordered'], st_quoted: ['ዋጋ ተሰጥቷል', 'Priced'], st_agreed: ['ተስማምተዋል', 'Agreed'], st_design: ['ዲዛይን', 'Design'], st_build: ['በመሠራት ላይ', 'Building'], st_review: ['ለእርስዎ እይታ', 'Your review'], st_live: ['ተከፍቷል', 'Live'], st_cancelled: ['ተሰርዟል', 'Cancelled'],
  ev_asked: ['ታዘዘ', 'Ordered'], ev_quoted: ['ቡድኑ ዋጋ ሰጠ', 'The team sent a price'], ev_agreed: ['ዋጋው ተቀባይነት አገኘ', 'Price accepted'], ev_advance: ['ቅድሚያ ክፍያ ደረሰ', 'Advance received'], ev_design: ['ዲዛይኑ ተጀመረ', 'Design started'],
  ev_build: ['ግንባታው ተጀመረ', 'Building started'], ev_review: ['ለእይታ ቀረበ', 'Ready for your review'], ev_changes: ['ማስተካከያ ተጠየቀ', 'Changes asked for'], ev_approved: ['ደንበኛው ፈቀደ', 'Approved by the member'], ev_live: ['በይፋ ተከፈተ', 'Went live'], ev_cancelled: ['ተሰረዘ', 'Cancelled'],
  // the team
  asTeam: ['እንደ ነኪር ቡድን', 'As the Nekir team'], member: ['ደንበኛ', 'Member'], sendPrice: ['ዋጋ ላክ', 'Send the price'], newPrice: ['አዲስ ዋጋ ላክ', 'Send a new price'], priceL: ['ዋጋ (ብር)', 'Price (birr)'], daysL: ['ቀናት', 'Days'],
  scopePh: ['ገጾች፣ ቋንቋዎች፣ ክፍያ፣ አድራሻ…', 'Pages, languages, payments, address…'], gotAdvance: ['ቅድሚያ ክፍያው ደርሷል', 'Advance received'], toBuild: ['ዲዛይኑ ተጠናቋል፤ ግንባታ ጀምር', 'Design done: start building'],
  toReview: ['ለደንበኛው አሳይ', 'Show it to the member'], previewL: ['የቅድመ እይታ አድራሻ', 'Preview address'], launch: ['በይፋ ክፈት', 'Put it online'], liveUrl: ['የድረ-ገጹ አድራሻ', 'Address of the live site'], restPaid: ['ቀሪው ክፍያ ደርሷል', 'The rest is paid'],
  waitApprove: ['ደንበኛው እስኪፈቅድ ይጠበቃል።', 'Waiting for the member to approve.'], close: ['ትዕዛዙን ዝጋ', 'Close the order'], closeWhy: ['ለምን ይዘጋል? (ደንበኛው ያየዋል)', 'Why close it? (the member sees it)'],
  t_wait: ['መልስ የሚጠብቁ', 'Waiting for an answer'], t_price: ['በዋጋ ላይ', 'Pricing'], t_work: ['በሥራ ላይ', 'In work'], t_done: ['የተዘጉ', 'Closed'], noneHere: ['እዚህ ምንም የለም።', 'Nothing here.'], w_sites: ['የድረ-ገጽ ትዕዛዞች', 'website orders'],
  notFound: ['ትዕዛዙ አልተገኘም።', 'Order not found.'], choose: ['ይምረጡ', 'Choose'], done: ['ተሠርቷል', 'Done'], none: ['እስካሁን የለም።', 'None yet.'],
};
export const W = k => { const v = S[k]; return v ? (getLang() === 'en' ? v[1] : v[0]) : k; };

const E = {
  'sign in first': 'መጀመሪያ ይግቡ', 'this account is blocked': 'ይህ መለያ ታግዷል', 'admins only': 'ለአስተዳዳሪዎች ብቻ', 'order not found': 'ትዕዛዙ አልተገኘም',
  'write the name of the business or parish': 'የንግዱን ወይም የደብሩን ስም ይጻፉ', 'say in a few words what you do (10–600 letters)': 'የሚሠሩትን በጥቂት ቃላት ይግለጹ (10–600 ፊደል)', 'choose a package': 'ጥቅል ይምረጡ',
  'choose at least one language': 'ቢያንስ አንድ ቋንቋ ይምረጡ', 'an example is not a web address': 'አንዱ ምሳሌ የድረ-ገጽ አድራሻ አይደለም', 'the shop link is not a web address': 'የሱቁ ሊንክ የድረ-ገጽ አድራሻ አይደለም',
  'the budget must be at least 1,000 birr': 'በጀቱ ቢያንስ 1,000 ብር መሆን አለበት', 'the date you need it by has passed': 'የሚፈልጉበት ቀን አልፏል', 'your phone number is not right': 'ስልክ ቁጥርዎ ትክክል አይደለም',
  'the price must be at least 1,000 birr': 'ዋጋው ቢያንስ 1,000 ብር መሆን አለበት', 'the days must be between 1 and 180': 'ቀኑ ከ1 እስከ 180 መሆን አለበት', 'say what is included (10–600 letters)': 'የሚካተተውን ይግለጹ (10–600 ፊደል)',
  'you already have three orders open': 'ሦስት ክፍት ትዕዛዞች አሉዎት', 'this order is closed': 'ይህ ትዕዛዝ ተዘግቷል', 'write a message (1000 letters at most)': 'መልእክት ይጻፉ (ቢበዛ 1000 ፊደል)', 'this chat is full; call Nekir': 'ቻቱ ሞልቷል፤ ለነኪር ይደውሉ',
  'there is no price to accept': 'የሚቀበሉት ዋጋ የለም', 'the advance is paid; talk to Nekir in the chat': 'ቅድሚያ ተከፍሏል፤ ነኪርን በቻት ያነጋግሩ', 'the site is not in review': 'ድረ-ገጹ ለእይታ አልቀረበም',
  'the two rounds of changes are used; ask the team for a price': 'ሁለቱ የማስተካከያ ዙሮች ተጠቅመዋል፤ ቡድኑን ዋጋ ይጠይቁ', 'say what to change': 'ምን እንደሚቀየር ይግለጹ', 'the price is already agreed': 'ዋጋው ቀድሞ ተስማምቷል',
  'there is no advance to record': 'የሚመዘገብ ቅድሚያ ክፍያ የለም', 'there is no next step': 'ቀጣይ ደረጃ የለም', 'give the preview link first': 'መጀመሪያ የቅድመ እይታ አድራሻውን ይስጡ',
  'the member has not approved the site yet': 'ደንበኛው ድረ-ገጹን ገና አልፈቀደም', 'record the rest of the payment first': 'መጀመሪያ ቀሪውን ክፍያ ይመዝግቡ', 'write the address of the live site': 'የድረ-ገጹን አድራሻ ይጻፉ',
};
export const sayWError = msg => (getLang() === 'en' ? msg : E[msg] ?? msg);
export const wErrors = E;
