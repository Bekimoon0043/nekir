// Words for Nekir Real Estate: Amharic first, English second. The Amharic needs a native review before launch.
import { getLang } from './i18n.js?v=4f8b099029';
const S = {
  name: ['ነኪር ሪል እስቴት', 'Nekir Real Estate'], back: ['ነኪር ሪል እስቴት', 'Nekir Real Estate'],
  title: ['ከአካባቢዎ ሰዎች ጋር በአንድ ላይ ቤት ይሥሩ', 'Build your home together with people near you'],
  lead: ['500 ካሬ ሜትር እና ከዚያ በላይ መሬት ያለው ሰው መሬቱን ያቀርባል። ነኪር ወረቀቱን ያረጋግጣል፣ ከአንድ ከተማ፣ ከአንድ ክልል ወይም ከቅርብ ያሉ ሰዎችን ያሰባስባል፣ ቡድኑንም እስከ ቤቱ መጨረሻ ይመራል።',
    'Someone with land of 500 m² or more offers it. Nekir checks the papers, gathers people from the same city, the same region or nearby, and guides the group until the building is finished.'],
  homeLine: ['መሬት አለዎት? ሰዎችን ጋብዘው በላዩ ላይ ይገንቡ። ቤት ይፈልጋሉ? ነኪር ከአካባቢዎ ሰዎች ጋር ያገናኝዎታል።', 'Have land? Invite people to build on it. Want a home? Nekir gathers you with people near you.'],
  postLand: ['መሬት አቅርብ', 'Offer your land'], wantHome: ['ቤት እፈልጋለሁ', 'I want a home'], desk: ['የሪል እስቴት ጠረጴዛ', 'Real estate desk'],
  how: ['እንዴት ይሠራል?', 'How it works'],
  how1: ['መሬቱ ይቀርባል', 'The land is offered'], how1b: ['ባለ መሬቱ ቦታውን፣ መጠኑን (ቢያንስ 500 ካሬ ሜትር) እና የሚሠራውን ይገልጻል፤ ለመሬቱ የሚያገኘውን የቤት ድርሻ ይወስናል።', 'The landholder gives the place, the size (500 m² at least) and what to build, and sets the share of homes they get for the land.'],
  how2: ['ነኪር ያረጋግጣል', 'Nekir checks'], how2b: ['የመሬቱን ካርታ ከከተማው መሬት ጽ/ቤት ያረጋግጣል። ያልተረጋገጠ መሬት ለማንም አይታይም።', 'Nekir checks the land certificate with the city land office. Land that is not checked is shown to no one.'],
  how3: ['ሰዎች ይሰባሰባሉ', 'People are gathered'], how3b: ['በአንድ ከተማ፣ በአንድ ክልል ወይም በ150 ኪ.ሜ ውስጥ ያሉ ሰዎች መጀመሪያ ይጋበዛሉ። ከቤቶቹ 70% ሲያዙ ቡድኑ ይመሠረታል።', 'People in the same city, the same region or within 150 km are invited first. When 70% of the homes are taken, the group is formed.'],
  how4: ['በአንድ ላይ ይገነባሉ', 'You build together'], how4b: ['ቡድኑ እንደ ማኅበር ይመዘገባል፣ በስሙ የባንክ ሂሳብ ይከፍታል፣ ክፍያው በደረጃ ይከፈላል። ነኪር ገንዘቡን አይይዝም።', 'The group registers as an association and opens a bank account in its own name. Members pay in stages. Nekir never holds the money.'],
  // the deal
  deal: ['ስምምነቱ', 'The deal'], dealText: ['ባለ መሬቱ መሬቱን ያመጣል፤ ለዚያም የተወሰኑ የተጠናቀቁ ቤቶችን ያገኛል። አባላት የሕንጻውን ወጪ ይሸፍናሉ፤ እያንዳንዳቸው የከፈሉበትን ቤት ያገኛሉ።',
    'The landholder brings the land and is paid for it in finished homes. The members pay for the building, and each gets the homes they paid for.'],
  sampleNote: ['ዋጋዎቹ እና መጠኖቹ ናሙና ናቸው፤ ትክክለኛው ዋጋ መሐንዲስ ዲዛይኑን ሲሠራ ይታወቃል።', 'The prices and sizes are samples. The real cost is known when an engineer draws the design.'],
  // lists
  nearYou: ['በአቅራቢያዎ የሚሰበሰቡ', 'Gathering near you'], liveIn: ['የሚኖሩበት ከተማ', 'Where you live'], show: ['አሳይ', 'Show'], noOpen: ['አሁን በዚህ አካባቢ የሚሰበሰብ ፕሮጀክት የለም። ቤት እንደሚፈልጉ ይንገሩን፤ መሬት ሲቀርብ እንጋብዝዎታለን።', 'No project is gathering near here now. Tell us you want a home and we will invite you when land is offered.'],
  going: ['እየተገነቡ ያሉ', 'Being built'], yourLand: ['ያቀረቡት መሬት', 'Your land'], yourProjects: ['የገቡባቸው ፕሮጀክቶች', 'Projects you joined'], yourWishes: ['የሚጠብቁት ቤት', 'The homes you wait for'],
  invites: ['ነኪር ጋብዞዎታል', 'Nekir invites you'], invitesSub: ['ከፈለጉት ጋር የሚመሳሰል ፕሮጀክት በአቅራቢያዎ ተገኝቷል።', 'A project like the one you want is gathering near you.'],
  peopleWait: ['ቤት የሚጠብቁ ሰዎች', 'people waiting for a home'],
  nearSub: ['በክፍለ ከተማዎ', 'In your sub-city'], nearWoreda: ['በወረዳዎ', 'In your woreda'], nearKebele: ['በቀበሌዎ', 'In your kebele'],
  near0: ['በከተማዎ', 'In your city'], near1: ['በክልልዎ', 'In your region'], near2: ['በአቅራቢያ', 'Nearby'], near3: ['ሩቅ', 'Further away'],
  // kinds and tenure
  k_apartments: ['የመኖሪያ አፓርታማ', 'Apartments'], k_mixed: ['ከታች ሱቅ፣ ከላይ መኖሪያ', 'Shops below, homes above'], k_shops: ['የንግድ ሕንጻ', 'Shops and offices'], k_villas: ['ቪላ ቤቶች', 'Villas'],
  u_apartments: ['አፓርታማ', 'flat'], u_mixed: ['ቤት/ሱቅ', 'home or shop'], u_shops: ['ሱቅ', 'shop'], u_villas: ['ቪላ', 'villa'],
  t_lease: ['በሊዝ የተያዘ', 'Held on a city lease'], t_title: ['ካርታ ያለው ነባር ይዞታ', 'Old holding with a certificate'],
  // facts
  where: ['ቦታ', 'Where'], size: ['የመሬቱ ስፋት', 'Land size'], m2: ['ካሬ ሜትር', 'm²'], kind: ['የሚገነባው', 'What will be built'], floors: ['ፎቅ', 'Floors'], floorsN: n => [n === 1 ? 'መሬት ላይ ብቻ' : `መሬት + ${n - 1}`, n === 1 ? 'ground only' : `ground + ${n - 1}`],
  homes: ['ቤቶች በጠቅላላ', 'Homes in all'], ownerGets: ['ለባለ መሬቱ', 'For the landholder'], forMembers: ['ለአባላት', 'For members'], left: ['የቀሩ', 'left'], taken: ['የተያዙ', 'taken'],
  perHome: ['የአንድ ቤት ግምታዊ ዋጋ', 'Estimated cost of one home'], fee: ['የነኪር ክፍያ', 'Nekir fee'], each: ['እያንዳንዱ', 'each'], built: ['የሚገነባው ስፋት', 'Floor area built'],
  readyAt: ['ቡድኑ የሚመሠረተው', 'The group is formed at'], homesTaken: ['ቤቶች ሲያዙ', 'homes taken'], sureDrop: ['ይህን ፍላጎት ልሰርዘው?', 'Remove this wish?'], membersN: ['አባላት', 'members'],
  payStages: ['ክፍያው በደረጃ', 'Payments in stages'], ps_forming: ['ቡድኑ ሲመሠረት', 'When the group is formed'], ps_foundation: ['መሠረት', 'Foundation'], ps_frame: ['ፍሬም (ኮንክሪት)', 'Frame (concrete)'], ps_finishing: ['ማጠናቀቂያ', 'Finishing'],
  intoBank: ['ሁሉም ክፍያ በቡድኑ ስም ወደተከፈተ የባንክ ሂሳብ ይገባል።', 'Every payment goes into a bank account in the group\'s own name.'],
  // steps
  journey: ['የፕሮጀክቱ ጉዞ', 'The project\'s journey'], st_review: ['በማረጋገጥ ላይ', 'Being checked'], st_gathering: ['ሰዎች በመሰብሰብ ላይ', 'Gathering people'], st_forming: ['ቡድኑ በመመሥረት ላይ', 'Forming the group'],
  st_permit: ['ዲዛይን እና ፈቃድ', 'Design and permit'], st_building: ['በግንባታ ላይ', 'Building'], st_done: ['ተጠናቋል', 'Finished'], st_rejected: ['ተቀባይነት አላገኘም', 'Refused'], st_closed: ['ተዘግቷል', 'Closed'],
  ev_review: ['መሬቱ ቀረበ', 'Land offered'], ev_gathering: ['ነኪር አረጋግጦ ለሰዎች ከፈተው', 'Checked by Nekir and opened to people'], ev_forming: ['በቂ አባላት ተገኙ፤ ቡድኑ እየተመሠረተ ነው', 'Enough members: the group is being formed'],
  ev_permit: ['ዲዛይን እና የግንባታ ፈቃድ', 'Design and building permit'], ev_building: ['ግንባታው ተጀመረ', 'Building started'], ev_done: ['ቤቶቹ ተረከቡ', 'Homes handed over'], ev_rejected: ['መሬቱ ተቀባይነት አላገኘም', 'Land refused'], ev_closed: ['ፕሮጀክቱ ተዘጋ', 'Project closed'],
  progress: ['የግንባታ ሂደት', 'Building progress'], news: ['ከነኪር የተላከ ዜና', 'News from Nekir'], noNews: ['እስካሁን ዜና የለም።', 'No news yet.'], why: ['ምክንያት', 'Reason'],
  // join
  join: ['ቤት ያዝ', 'Take a home'], change: ['የያዙትን ቀይር', 'Change your homes'], youHave: ['የያዙት', 'You have'], howMany: ['ስንት ቤት?', 'How many homes?'], phone: ['ስልክ', 'Phone'],
  agreeJoin: ['ክፍያው በደረጃ፣ በቡድኑ ስም ወደተከፈተ የባንክ ሂሳብ እንደሚገባ፣ ቡድኑ ከተመሠረተ በኋላ መውጣት በቡድኑ ስምምነት እንደሚወሰን ተረድቻለሁ።', 'I understand that payments go in stages into a bank account in the group\'s own name, and that once the group is formed, leaving follows the group agreement.'],
  joined: ['ገብተዋል። ቡድኑ ሲሞላ ነኪር ይደውልልዎታል።', 'You are in. Nekir will call you when the group is full.'], leave: ['ከፕሮጀክቱ ውጣ', 'Leave the project'], sureLeave: ['ከዚህ ፕሮጀክት ይወጣሉ?', 'Leave this project?'], left_: ['ወጥተዋል', 'You left'],
  ownLand: ['ይህ እርስዎ ያቀረቡት መሬት ነው።', 'This is the land you offered.'], verifyFirst: ['ቤት ለመያዝ መጀመሪያ መለያዎ መረጋገጥ አለበት፦ ከፍተኛ ገንዘብ ስለሚያዝ።', 'To take a home your account must be verified first, because large sums are involved.'],
  getVerified: ['መለያዬን አረጋግጥ', 'Verify my account'], signIn: ['ለመቀጠል ይግቡ', 'Sign in to continue'], notTaking: ['ይህ ፕሮጀክት አሁን አባላት አይቀበልም።', 'This project is not taking members now.'], adminNoJoin: ['አስተዳዳሪ ሰዎችን ይሰበስባል እንጂ አይገባም።', 'An admin gathers people and does not join.'],
  // post land
  postTitle: ['መሬትዎን ያቅርቡ', 'Offer your land'], postLead: ['ቢያንስ 500 ካሬ ሜትር። ነኪር ካርታውን እስኪያረጋግጥ ድረስ ለማንም አይታይም።', 'At least 500 m². It is shown to no one until Nekir has checked the certificate.'],
  city: ['ከተማ', 'City'], area: ['የሚታወቅ ምልክት (ካለ)', 'A landmark (optional)'], areaPh: ['ለምሳሌ፦ ከአየር ጤና አደባባይ አጠገብ', 'For example: next to Ayer Tena square'],
  // where in the city: sub-city ⊃ woreda ⊃ kebele
  sub: ['ክፍለ ከተማ', 'Sub-city'], subWord: ['ክ/ከተማ', 'sub-city'], woredaWord: ['ወረዳ', 'woreda'], woreda: ['ወረዳ', 'Woreda'], kebele: ['ቀበሌ', 'Kebele'],
  whereLand: ['መሬቱ የት ነው?', 'Where is the land?'], whereYou: ['በከተማው የት? (ካሻዎት)', 'Where in the city? (optional)'],
  placeLandHint: ['ክፍለ ከተማውን፣ ከዚያም ወረዳውን ወይም ቀበሌውን። አዲስ አበባ ውስጥ ወረዳው በቂ ነው፤ ድሬዳዋ ውስጥ ቀበሌው፤ ሐረር ውስጥ ወረዳውና ቀበሌው።', 'The sub-city, then the woreda or the kebele. In Addis Ababa the woreda is enough; in Dire Dawa, the kebele; in Harar, the woreda and the kebele.'],
  placeYouHint: ['በቀረበዎት ቦታ ያሉ ሰዎች ይቀድማሉ፤ ወረዳው በክፍለ ከተማው ውስጥ፣ ቀበሌው በወረዳው ውስጥ ይቆጠራል።', 'People in the same place are gathered first: a woreda counts inside its sub-city, and a kebele inside its woreda.'],
  places: ['በቦታ', 'By place'], placesHere: n => [`${n} ቦታዎች`, `${n} places`], allCity: ['መላው ከተማ', 'The whole city'],
  projN: n => [`${n} ፕሮጀክት`, n === 1 ? '1 project' : `${n} projects`], waitN: n => [`${n} ሰው ይጠብቃል`, `${n} waiting`],
  noPlaces: ['በዚህ ውስጥ ገና የተመዘገበ የለም።', 'Nobody has named a place inside this yet.'],
  sizeL: ['ስፋቱ በካሬ ሜትር (ቢያንስ 500)', 'Size in m² (500 at least)'], tenure: ['መሬቱ የተያዘበት', 'How the land is held'], titleNo: ['የካርታ ቁጥር', 'Certificate number'], titleNoHint: ['ነኪር ብቻ ያየዋል።', 'Only Nekir sees it.'],
  floorsL: ['የፎቅ ብዛት (መሬቱን ጨምሮ)', 'Number of floors (with the ground floor)'], ownerPct: ['ለእርስዎ የሚቀር የቤት ድርሻ (%)', 'Your share of the homes (%)'], ownerPctHint: ['ከ10% እስከ 50%። ለመሬቱ ዋጋ የሚያገኙት የተጠናቀቁ ቤቶች።', 'From 10% to 50%: the finished homes you get for the land.'],
  about: ['ስለ ቦታው', 'About the place'], aboutPh: ['መንገድ፣ ውሃ፣ መብራት፣ ከከተማው መሐል ያለው ርቀት…', 'Road, water, power, distance from the centre…'],
  agreeLand: ['መሬቱ በሕግ የእኔ ነው፤ ክርክርም ሆነ የባንክ ዕዳ የለበትም። ነኪር ካርታውን ከከተማው መሬት ጽ/ቤት እንዲያረጋግጥ እፈቅዳለሁ።', 'The land is lawfully mine and free of disputes and bank loans. I allow Nekir to check the certificate with the city land office.'],
  estimate: ['ግምት', 'Estimate'], estimateHint: ['ቁጥሮቹን ሲቀይሩ ግምቱ ይለወጣል።', 'The estimate follows the numbers you type.'], sendLand: ['ለማረጋገጫ ላክ', 'Send for checking'],
  posted: ['ደርሷል። ነኪር ካርታውን አረጋግጦ ይደውልልዎታል።', 'Received. Nekir will check the certificate and call you.'], verifyLand: ['መሬት ለማቅረብ መጀመሪያ መለያዎ መረጋገጥ አለበት።', 'To offer land your account must be verified first.'],
  tooSmall: ['መሬቱ ቢያንስ 500 ካሬ ሜትር መሆን አለበት።', 'The land must be at least 500 m².'],
  // wish
  wishTitle: ['ቤት እንደሚፈልጉ ይንገሩን', 'Tell us you want a home'], wishLead: ['ነኪር በከተማዎ ወይም በአቅራቢያዎ መሬት ሲቀርብ ይጋብዝዎታል።', 'Nekir will invite you when land is offered in your city or nearby.'],
  wishCity: ['ቤቱን የሚፈልጉበት ከተማ', 'City where you want the home'], units: ['ስንት ቤት', 'How many homes'], budget: ['በጀት ለአንድ ቤት (ብር፣ ካለ)', 'Budget for one home (birr, optional)'],
  sendWish: ['ላክ', 'Send'], wished: ['ተመዝግቧል። በአቅራቢያዎ ፕሮጀክት ሲገኝ እንጋብዝዎታለን።', 'Saved. We will invite you when a project near you starts.'], drop: ['አስወግድ', 'Remove'], dropped: ['ተወግዷል', 'Removed'],
  w_waiting: ['በመጠበቅ ላይ', 'Waiting'], w_joined: ['ፕሮጀክት ገብተዋል', 'In a project'],
  // admin
  asNekir: ['እንደ ነኪር', 'As Nekir'], holder: ['ባለ መሬት', 'Landholder'], checkedBox: ['ካርታውን ከከተማው መሬት ጽ/ቤት አረጋግጫለሁ፤ ክርክርም ሆነ ዕዳ የለበትም።', 'I checked the certificate with the city land office: no dispute, no loan.'],
  approve: ['አረጋግጥ እና ክፈት', 'Approve and open'], refuse: ['አትቀበል', 'Refuse'], refuseWhy: ['ለምን? (ባለ መሬቱ ያየዋል)', 'Why? (the landholder sees it)'], closeWhy: ['ለምን ይዘጋል?', 'Why is it closed?'], close: ['ፕሮጀክቱን ዝጋ', 'Close the project'],
  do_forming: ['ቡድኑን መሥርት', 'Form the group'], do_permit: ['ወደ ዲዛይን እና ፈቃድ', 'Move to design and permit'], do_building: ['ግንባታ ጀምር', 'Start building'], do_done: ['ቤቶቹ ተረከቡ', 'Homes handed over'],
  needMore: ['ቡድኑ እንዲመሠረት ተጨማሪ ቤቶች መያዝ አለባቸው', 'More homes must be taken before the group can be formed'], setProgress: ['ሂደቱን አስቀምጥ', 'Save progress'], addNews: ['ዜና ጨምር', 'Add news'], newsPh: ['ለአባላቱ እና ለባለ መሬቱ የሚታይ', 'Seen by the members and the landholder'],
  nearPeople: ['በአቅራቢያ ቤት የሚጠብቁ', 'People waiting nearby'], invite: ['ጋብዝ', 'Invite'], invited: ['ተጋብዟል', 'Invited'], noNear: ['በአቅራቢያ የሚጠብቅ ሰው የለም።', 'Nobody waits nearby.'], members: ['አባላት', 'Members'], noMembers: ['እስካሁን አባል የለም።', 'No members yet.'],
  t_review: ['የሚረጋገጡ መሬቶች', 'Land to check'], t_gathering: ['በመሰብሰብ ላይ', 'Gathering'], t_going: ['በሂደት ላይ', 'Under way'], t_done: ['የተዘጉ', 'Closed'], t_demand: ['ቤት የሚፈልጉ በከተማ', 'Who wants homes, by city'],
  demandRow: ['ሰዎች', 'people'], noneHere: ['እዚህ ምንም የለም።', 'Nothing here.'], w_estate: ['የሚረጋገጡ መሬቶች', 'land to check'], openDesk: ['የሪል እስቴት ጠረጴዛ', 'Real estate desk'],
  notFound: ['ፕሮጀክቱ አልተገኘም።', 'Project not found.'], choose: ['ይምረጡ', 'Choose'], all: ['ሁሉም', 'All'], code: ['ቁጥር', 'Number'], done: ['ተሠርቷል', 'Done'], saved: ['ተቀምጧል', 'Saved'],
  legal: ['ከመጀመሩ በፊት', 'Before launch'], legalText: ['የቡድኑ አመሠራረት (የቤት ሥራ ማኅበር ወይም ኩባንያ)፣ የባለ መሬቱ እና የአባላቱ ውል፣ እና የሊዝ መሬት ማስተላለፍ ደንቦች በጠበቃ መታየት አለባቸው።',
    'How the group is set up (a housing association or a company), the contract between the landholder and the members, and the rules on transferring lease land must be checked by a lawyer.'],
};
export const R = (k, ...a) => { const v = S[k]; if (!v) return k; const pair = typeof v === 'function' ? v(...a) : v; return getLang() === 'en' ? pair[1] : pair[0]; };

// Error messages from estate-core.js and estate-demo.js, in Amharic.
const E = {
  'choose the sub-city where the land is': 'መሬቱ ያለበትን ክፍለ ከተማ ይምረጡ', 'give the woreda or the kebele of the land': 'የመሬቱን ወረዳ ወይም ቀበሌ ይጻፉ', 'choose the sub-city first': 'መጀመሪያ ክፍለ ከተማውን ይምረጡ', 'choose the woreda where the land is': 'መሬቱ ያለበትን ወረዳ ይምረጡ', 'choose the woreda first': 'መጀመሪያ ወረዳውን ይምረጡ', 'give the kebele of the land': 'የመሬቱን ቀበሌ ይጻፉ',
  'the woreda is a number from 1 to 99': 'ወረዳው ከ1 እስከ 99 ያለ ቁጥር ነው', 'the kebele is a number from 1 to 99': 'ቀበሌው ከ1 እስከ 99 ያለ ቁጥር ነው', 'the sub-city name is too long': 'የክፍለ ከተማው ስም በጣም ረጅም ነው',
  'the landmark is too long (100 letters at most)': 'ምልክቱ በጣም ረጅም ነው (ቢበዛ 100 ፊደል)',
  'sign in first': 'መጀመሪያ ይግቡ', 'this account is blocked': 'ይህ መለያ ታግዷል', 'admins only': 'ለአስተዳዳሪዎች ብቻ', 'project not found': 'ፕሮጀክቱ አልተገኘም', 'not found': 'አልተገኘም',
  'choose the city where the land is': 'መሬቱ ያለበትን ከተማ ይምረጡ',
  'the land must be at least 500 m²': 'መሬቱ ቢያንስ 500 ካሬ ሜትር መሆን አለበት', 'the land size is too large; check the number': 'የመሬቱ ስፋት በጣም ትልቅ ነው፤ ቁጥሩን ያረጋግጡ', 'say how the land is held': 'መሬቱ እንዴት እንደተያዘ ይግለጹ',
  'write the number on the land certificate': 'የካርታውን ቁጥር ይጻፉ', 'choose what to build': 'የሚገነባውን ይምረጡ', 'villas have 1 to 3 floors': 'ቪላ ከ1 እስከ 3 ፎቅ ነው', 'the floors must be between 1 and 20': 'የፎቅ ብዛት ከ1 እስከ 20 መሆን አለበት',
  'your share of the homes must be between 10% and 50%': 'የእርስዎ የቤት ድርሻ ከ10% እስከ 50% መሆን አለበት', 'this plan leaves fewer than two homes for members; add floors or lower your share': 'ይህ ዕቅድ ለአባላት ከሁለት ያነሰ ቤት ይተዋል፤ ፎቅ ይጨምሩ ወይም ድርሻዎን ይቀንሱ',
  'the description is too long (1000 letters at most)': 'መግለጫው በጣም ረጅም ነው (ቢበዛ 1000 ፊደል)', 'your phone number is not right': 'ስልክ ቁጥርዎ ትክክል አይደለም', 'confirm that the land is yours and free of disputes and loans': 'መሬቱ የእርስዎ እንደሆነ እና ክርክርም ሆነ ዕዳ እንደሌለበት ያረጋግጡ',
  'choose the city where you want to live': 'መኖር የሚፈልጉበትን ከተማ ይምረጡ', 'choose what you want': 'የሚፈልጉትን ይምረጡ', 'you can ask for 1 to 3 homes': 'ከ1 እስከ 3 ቤት መጠየቅ ይችላሉ', 'the budget must be at least 100,000 birr': 'በጀቱ ቢያንስ 100,000 ብር መሆን አለበት',
  'you can take 1 to 3 homes': 'ከ1 እስከ 3 ቤት መያዝ ይችላሉ', 'there are not that many homes left': 'ያን ያህል ቤት አልቀረም', 'choose the city where you live': 'የሚኖሩበትን ከተማ ይምረጡ', 'confirm that you understand how the money is paid': 'ክፍያው እንዴት እንደሚከፈል መረዳትዎን ያረጋግጡ',
  'this project is not taking members': 'ይህ ፕሮጀክት አባላት አይቀበልም', 'this is your own land': 'ይህ የእርስዎ መሬት ነው', 'an admin gathers people, and does not join': 'አስተዳዳሪ ሰዎችን ይሰበስባል እንጂ አይገባም', 'get your account verified first': 'መጀመሪያ መለያዎን ያረጋግጡ',
  'there is no next step': 'ቀጣይ ደረጃ የለም', 'not enough members yet': 'እስካሁን በቂ አባላት የሉም', 'you already have three projects open': 'ሦስት ክፍት ፕሮጀክቶች አሉዎት', 'you are not in this project': 'በዚህ ፕሮጀክት ውስጥ የሉም',
  'the group is formed; leaving now follows the group agreement — talk to Nekir': 'ቡድኑ ተመሥርቷል፤ አሁን መውጣት በቡድኑ ስምምነት ነው — ነኪርን ያነጋግሩ', 'you already wait for three homes': 'ለሦስት ቤቶች እየጠበቁ ነው',
  'this land was already decided': 'በዚህ መሬት ላይ ውሳኔ ተሰጥቷል', 'check the land certificate with the city land office first': 'መጀመሪያ ካርታውን ከከተማው መሬት ጽ/ቤት ያረጋግጡ', 'say why the land is refused': 'መሬቱ ለምን ተቀባይነት እንዳላገኘ ይግለጹ',
  'this person is not near this land, or wants something else': 'ይህ ሰው በዚህ መሬት አቅራቢያ አይደለም ወይም ሌላ ነገር ይፈልጋል', 'the building has not started': 'ግንባታው አልተጀመረም', 'the progress is a number from 0 to 99': 'ሂደቱ ከ0 እስከ 99 ያለ ቁጥር ነው',
  'write the news (600 letters at most)': 'ዜናውን ይጻፉ (ቢበዛ 600 ፊደል)', 'this project is closed': 'ይህ ፕሮጀክት ተዘግቷል', 'say why the project is closed': 'ፕሮጀክቱ ለምን እንደሚዘጋ ይግለጹ',
};
export const sayRError = msg => (getLang() === 'en' ? msg : E[msg] ?? msg);
export const rErrors = E;
