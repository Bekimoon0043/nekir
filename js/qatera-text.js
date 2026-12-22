// Words for Nekir Qatera: Amharic first, English second. The Amharic needs a native review before launch.
import { getLang } from './i18n.js?v=c2c4555402';
const S = {
  name: ['ነኪር ቃጤራ', 'Nekir Qatera'], nav: ['ቃጤራ', 'Qatera'],
  title: ['እቃዎን ከሌሎች ጋር በአንድ የጭነት መኪና ወደ ሌላ ከተማ ይላኩ', 'Send your goods to another city on a truck shared with others'],
  lead: ['የሚከፍሉት እቃዎ ለያዘው ቦታ ብቻ ነው። በአንድ ከተማ ያለ የታወቀ ወኪል ይረከባል፤ በሌላው ከተማ ያለ ወኪል ለተቀባዩ ያስረክባል።', 'You pay only for the room your goods take. A known agent receives them in one city, and the agent in the next city hands them to the person you name.'],
  homeLine: ['እቃዎን ከሌሎች ጋር በአንድ የጭነት መኪና ወደ ሌላ ከተማ ይላኩ። በየከተማው ወኪል አለ።', 'Send goods to another city on a shared truck. There is an agent in each city.'],
  send: ['እቃ ላክ', 'Send goods'], track: ['እቃ ተከታተል', 'Track goods'], beAgent: ['ወኪል ይሁኑ', 'Become an agent'], desk: ['የወኪል ጠረጴዛ', 'Agent desk'], back: ['ቃጤራ', 'Qatera'],
  // price
  calc: ['ዋጋ ይገምቱ', 'Estimate the price'], from: ['ከ', 'From'], to: ['ወደ', 'To'], kg: ['ክብደት (ኪ.ግ)', 'Weight (kg)'], seePrice: ['ዋጋ አሳይ', 'Show price'], chooseCity: ['ከተማ ይምረጡ', 'Choose a city'],
  about: ['ግምታዊ ዋጋ', 'Estimated price'], km: ['ኪ.ሜ', 'km'], days: ['ቀን', 'days'], viaHub: ['በአዲስ አበባ በኩል መኪና ይቀይራል', 'changes trucks in Addis Ababa'], sendThis: ['ይህን ላክ', 'Send this'],
  finalNote: ['የመጨረሻው ዋጋ ወኪሉ እቃውን ሲመዝን ይወሰናል።', 'The final price is set when the agent weighs the goods.'],
  noAgentThere: ['በዚህ ከተማ ገና ወኪል የለም', 'There is no agent in this city yet'],
  // tracking
  code: ['የመከታተያ ቁጥር', 'Tracking number'], codePh: ['NQ-ABC234', 'NQ-ABC234'], find: ['ፈልግ', 'Find'], notFound: ['በዚህ ቁጥር እቃ አልተገኘም። ቁጥሩን ደግመው ይመልከቱ።', 'No goods found with this number. Check it and try again.'],
  st_booked: ['ተመዝግቧል', 'Booked'], st_stored: ['ወኪሉ ተረክቧል', 'With the agent'], st_moving: ['በመንገድ ላይ', 'On the road'], st_arrived: ['ደርሷል — ይረከቡ', 'Arrived: ready to collect'], st_delivered: ['ተረክቧል', 'Collected'], st_cancelled: ['ተሰርዟል', 'Cancelled'],
  ev_booked: ['ተመዘገበ', 'Booked'], ev_stored: ['ወኪሉ ተረከበ', 'Received by the agent'], ev_transit: ['በመተላለፊያ መጋዘን ገባ', 'Reached the transfer depot'], ev_moving: ['መኪናው ተነሳ', 'The truck left'], ev_arrived: ['መድረሻ ከተማ ደረሰ', 'Arrived in the destination city'], ev_delivered: ['ለተቀባዩ ተሰጠ', 'Handed to the receiver'], ev_cancelled: ['ተሰረዘ', 'Cancelled'],
  journey: ['ጉዞው', 'The journey'], expect: ['በግምት', 'About'], collectAt: ['የሚረከቡበት', 'Collect at'], dropAt: ['የሚያስረክቡበት', 'Drop off at'], pieces: ['እሽግ', 'pieces'],
  // booking
  sendTitle: ['እቃ ወደ ሌላ ከተማ ላክ', 'Send goods to another city'], dropAgent: ['የሚያስረክቡበት ወኪል', 'Agent where you drop off'], pickAgent: ['ተቀባዩ የሚረከብበት ወኪል', 'Agent where the receiver collects'], choose: ['ይምረጡ', 'Choose'],
  what: ['ውስጡ ምንድን ነው?', 'What is inside?'], whatPh: ['ለምሳሌ፦ 3 ካርቶን ልብስ', 'For example: 3 boxes of clothes'], piecesN: ['የእሽግ ብዛት', 'Number of pieces'],
  size: ['መጠን በሴ.ሜ (ካወቁ)', 'Size in cm (if you know it)'], l: ['ርዝመት', 'Length'], w: ['ወርድ', 'Width'], h: ['ቁመት', 'Height'], sizeHint: ['ቀላል ግን ትልቅ እቃ በያዘው ቦታ ይከፈላል።', 'Light but bulky goods are charged by the room they take.'],
  fragile: ['ተሰባሪ ነው (በጥንቃቄ ይያዝ)', 'Fragile (handle with care)'], value: ['የእቃው ዋጋ (ብር)', 'Value of the goods (birr)'], insure: ['ዋስትና ይግቡልኝ', 'Cover it'],
  insureHint: ['ከጠፋ ወይም ከተበላሸ እስከ ገለጹት ዋጋ ይካሳል። ክፍያ፦ የዋጋው', 'If it is lost or damaged you are paid back up to the value you give. Cost:'],
  toName: ['የተቀባዩ ስም', 'Receiver\'s name'], toPhone: ['የተቀባዩ ስልክ', 'Receiver\'s phone'], myPhone: ['የእርስዎ ስልክ', 'Your phone'],
  whoPays: ['ማን ይከፍላል?', 'Who pays?'], paySender: ['እኔ፣ እቃውን ሳስረክብ', 'I pay, when I drop off'], payReceiver: ['ተቀባዩ፣ ሲረከብ', 'The receiver pays, on collection'],
  agree: ['ከተከለከሉት ነገሮች አንዱም በውስጡ የለም', 'None of the forbidden things is inside'], book: ['መዝግብ', 'Book'], booked: ['ተመዝግቧል። እቃውን ወደ ወኪሉ ይውሰዱ።', 'Booked. Take the goods to the agent.'],
  banned: ['የማይላኩ ነገሮች', 'What cannot be sent'],
  bannedList: ['ገንዘብ፣ ወርቅ እና ጌጣጌጥ · ተቀጣጣይ እና ፈንጂ (ቤንዚን፣ ጋዝ ሲሊንደር) · መሣሪያ · አደንዛዥ ዕፅ · ሕይወት ያላቸው እንስሳት · በቶሎ የሚበላሽ ምግብ · በሕግ የተከለከለ ማንኛውም ነገር።', 'Cash, gold and jewellery · anything that burns or explodes (petrol, gas cylinders) · weapons · drugs · live animals · food that spoils quickly · anything the law forbids.'],
  packTip: ['በጠንካራ ካርቶን ወይም ማዳበሪያ ያሽጉ፤ በእያንዳንዱ እሽግ ላይ የተቀባዩን ስም እና ስልክ ይጻፉ።', 'Pack in a strong box or sack, and write the receiver\'s name and phone on every piece.'],
  // one parcel
  parcel: ['የተላከ እቃ', 'Shipment'], bringBy: ['እቃውን እስከዚህ ቀን ድረስ ወደ ወኪሉ ያምጡ', 'Bring the goods to the agent by'], pin: ['የመረከቢያ ኮድ', 'Collection code'],
  pinHint: ['ይህን ኮድ ለተቀባዩ ብቻ ይስጡ። ወኪሉ እቃውን የሚሰጠው ኮዱን ለሚናገር ሰው ነው።', 'Give this code to the receiver only. The agent hands the goods to whoever says it.'],
  receiver: ['ተቀባይ', 'Receiver'], sender: ['ላኪ', 'Sender'], price: ['ዋጋ', 'Price'], freight: ['የጭነት ክፍያ', 'Freight'], fragileFee: ['ለተሰባሪ ጥንቃቄ', 'Fragile handling'], cover: ['ዋስትና', 'Cover'], total: ['ጠቅላላ', 'Total'],
  paid: ['ተከፍሏል', 'Paid'], notPaid: ['አልተከፈለም', 'Not paid yet'], paysOnDrop: ['ላኪው ሲያስረክብ ይከፍላል', 'The sender pays at drop-off'], paysOnPick: ['ተቀባዩ ሲረከብ ይከፍላል', 'The receiver pays on collection'],
  cancel: ['ሰርዝ', 'Cancel'], sureCancel: ['ይህን ምዝገባ ልሰርዘው?', 'Cancel this booking?'], cancelled: ['ተሰርዟል', 'Cancelled'], weighed: ['የተመዘነ ክብደት', 'Weighed'], call: ['ደውል', 'Call'], trackLink: ['የመከታተያ ገጽ', 'Tracking page'],
  mine: ['የላኳቸው እቃዎች', 'Goods you sent'], noMine: ['ገና የላኩት እቃ የለም', 'You have not sent anything yet'],
  // how it works
  how: ['እንዴት ይሠራል?', 'How it works'],
  how1: ['ይመዝግቡ', 'Book'], how1b: ['ከተማ፣ ክብደት እና ተቀባይ ይሙሉ፤ ዋጋውን እና የመከታተያ ቁጥር ወዲያው ያገኛሉ።', 'Give the cities, the weight and the receiver. You get the price and a tracking number at once.'],
  how2: ['ለወኪሉ ያስረክቡ', 'Hand over to the agent'], how2b: ['በከተማዎ ያለው ወኪል ይመዝናል፣ ይመዘግባል፣ ደረሰኝ ይሰጣል።', 'The agent in your city weighs the goods, records them and gives you a receipt.'],
  how3: ['መኪናው ይነሳል', 'The truck leaves'], how3b: ['የብዙ ሰዎች እቃ አንድ ላይ ይጫናል። በየደረጃው የት እንዳለ ያያሉ።', 'Goods from many people are loaded together. You see where they are at each step.'],
  how4: ['ተቀባዩ በኮድ ይረከባል', 'The receiver collects with a code'], how4b: ['በመድረሻ ከተማ ያለው ወኪል ኮዱን ጠይቆ እቃውን ያስረክባል።', 'The agent in the destination city asks for the code and hands the goods over.'],
  // trucks and agents
  trucks: ['የሚቀጥሉ መኪኖች', 'Next trucks'], noTrucks: ['አሁን እየጫነ ያለ መኪና የለም', 'No truck is loading right now'], full: ['ሞልቷል', 'full'], leaves: ['ይነሳል', 'leaves'], loading: ['እየጫነ', 'Loading'], onRoad: ['በመንገድ ላይ', 'On the road'],
  agents: ['ወኪሎች በየከተማው', 'Agents in each city'], hours: ['የሥራ ሰዓት', 'Hours'],
  // becoming an agent
  agentTitle: ['የቃጤራ ወኪል ይሁኑ', 'Become a Qatera agent'],
  agentLead: ['ወኪል እቃ ይረከባል፣ ይመዝናል፣ መኪና ላይ ይጭናል፣ የደረሰውን ለተቀባዩ ያስረክባል፤ ከእያንዳንዱ እቃ የጭነት ክፍያ ድርሻ ያገኛል።', 'An agent receives goods, weighs them, loads the truck and hands arrivals to their receivers, and earns a share of the freight on every parcel.'],
  agentNeeds: ['የሚያስፈልገው፦ በNekir የተረጋገጠ መለያ፣ የሚቆለፍ ክፍል ወይም ሱቅ፣ ሚዛን እና ስልክ።', 'You need: an account verified with Nekir, a room or shop that locks, a scale and a phone.'],
  share: ['ድርሻ', 'Share'], shareOrigin: ['ለተረከበው ወኪል', 'for the agent who receives'], shareDest: ['ላስረከበው ወኪል', 'for the agent who hands over'],
  city: ['ከተማ', 'City'], depot: ['የመጋዘኑ ስም', 'Name of the depot'], depotPh: ['ለምሳሌ፦ ሰላም ቃጤራ', 'For example: Selam Qatera'], area: ['አድራሻ / ሰፈር', 'Address / area'], phone: ['ስልክ', 'Phone'], hoursPh: ['ለምሳሌ፦ ሰኞ–ቅዳሜ 2:00–12:00', 'For example: Mon–Sat 8:00–18:00'],
  apply: ['ጥያቄ ላክ', 'Send request'], applied: ['ጥያቄዎ ተልኳል። አስተዳዳሪ ያየዋል።', 'Your request is sent. An admin will look at it.'], waiting: ['ጥያቄዎ በመታየት ላይ ነው።', 'Your request is being looked at.'], refused: ['ጥያቄዎ አልተቀበለም', 'Your request was not accepted'],
  paused: ['አስተዳዳሪ ይህን መጋዘን ለጊዜው ዘግቶታል።', 'An admin has closed this depot for now.'], verifyFirst: ['ወኪል ለመሆን መጀመሪያ መለያዎን በNekir ያረጋግጡ።', 'To become an agent, first have your account verified with Nekir.'], verify: ['አረጋግጥ', 'Get verified'], applyAgain: ['እንደገና ጠይቅ', 'Ask again'],
  // the desk
  t_in: ['የሚመጡ', 'Coming in'], t_load: ['መጫን', 'Load'], t_road: ['የሚደርሱ መኪኖች', 'Trucks arriving'], t_out: ['ማስረከብ', 'Hand over'],
  noIn: ['ወደ እርስዎ የሚመጣ የተመዘገበ እቃ የለም', 'No booked goods are coming to you'], receive: ['ተረከብ', 'Receive'], gotPaid: ['ክፍያ ተቀብያለሁ', 'I took the payment'], collect: ['ይቀበሉ', 'Collect'],
  inStore: ['በመጋዘን ያሉ', 'In the depot'], noStore: ['መጋዘኑ ባዶ ነው', 'The depot is empty'], goesTo: ['ቀጣይ ማረፊያ', 'Next stop'], waitsTruck: ['መኪና ይጠብቃል', 'waits for a truck'],
  newTruck: ['አዲስ መኪና', 'New truck'], toDepot: ['ወደ የትኛው ወኪል', 'To which agent'], plate: ['ሰሌዳ ቁጥር', 'Plate number'], driver: ['የሹፌሩ ስም', 'Driver\'s name'], driverPhone: ['የሹፌሩ ስልክ', 'Driver\'s phone'], capacity: ['የመጫን አቅም (ኪ.ግ)', 'Capacity (kg)'], leavesAt: ['የሚነሳበት ቀን', 'Leaves on'], addTruck: ['መኪና ጨምር', 'Add truck'],
  load: ['ጫን', 'Load'], unload: ['አውርድ', 'Unload'], depart: ['መኪናው ተነስቷል', 'The truck has left'], sureDepart: ['መኪናው ተነስቷል? ከዚህ በኋላ እቃ መጨመር አይቻልም።', 'Has the truck left? Nothing can be added after this.'], nothingFits: ['ለዚህ መኪና የሚሆን እቃ በመጋዘን የለም', 'Nothing in the depot is going this way'],
  noRoad: ['ወደ እርስዎ እየመጣ ያለ መኪና የለም', 'No truck is on its way to you'], arrived: ['መኪናው ደርሷል', 'The truck has arrived'], leftAt: ['የተነሳው', 'Left'], onBoard: ['የተጫኑ', 'On board'],
  noOut: ['ተቀባይ የሚጠብቅ እቃ የለም', 'Nothing is waiting for a receiver'], askCode: ['ተቀባዩን ኮዱን ይጠይቁ', 'Ask the receiver for the code'], hand: ['አስረክብ', 'Hand over'], handed: ['ተረክቧል', 'Handed over'],
  earned: ['ያገኙት ድርሻ', 'Your share so far'], handled: ['ያስተናገዱት እቃ', 'Parcels handled'], asDepot: ['መጋዘን', 'Depot'], done: ['ተከናውኗል', 'Done'], saved: ['ተቀምጧል', 'Saved'],
  // choosing a truck
  pickTruck: ['በየትኛው መኪና ይሂድ?', 'Which truck should it go on?'], anyTruck: ['ቀድሞ በሚነሳው መኪና', 'The first truck that leaves'], sendOnTruck: ['በዚህ መኪና ላክ', 'Send on this truck'],
  pickTruckHint: ['የመረጡት መኪና ከወኪልዎ የሚነሳ እና ወደ ተቀባዩ መንገድ የሚሄድ መሆን አለበት።', 'The truck you choose must leave from your drop-off agent and go the receiver\'s way.'],
  arrives: ['በግምት የሚደርሰው', 'Expected to arrive'], yourTruck: ['የመረጡት መኪና', 'Your truck'], dueBy: ['መድረስ የነበረበት', 'Should have arrived by'], lateNote: ['እቃው ዘግይቷል', 'The goods are late'],
  forTruck: ['ለመኪና', 'For truck'], date: ['ቀን', 'Date'], amount: ['መጠን', 'Amount'],
  // sharing and the label
  shareTrack: ['ለተቀባዩ አጋራ', 'Share with the receiver'], shareMsg: ['እቃ በነኪር ቃጤራ ተልኮልዎታል። የመከታተያ ቁጥር፦', 'Goods are coming to you with Nekir Qatera. Tracking number:'],
  sharePin: ['ኮዱን ለተቀባዩ ላክ', 'Send the code to the receiver'], pinMsg: ['እቃዎን ለመረከብ የሚጠየቁት ኮድ፦', 'The code you will be asked for when you collect:'], pinMsgTail: ['ይህን ኮድ ለሌላ ሰው አይስጡ።', 'Do not give this code to anyone else.'],
  label: ['የእሽግ መለያ', 'Parcel label'], printLabel: ['መለያውን አትም', 'Print the label'], labelHint: ['አትመው በእያንዳንዱ እሽግ ላይ ይለጥፉ። የመረከቢያ ኮዱ በመለያው ላይ የለም።', 'Print it and stick it on each piece. The collection code is not on the label.'],
  scanTrack: ['ለመከታተል ይቃኙ', 'Scan to track'],
  // the truck's list
  manifest: ['የጭነት ዝርዝር', 'Truck manifest'], printManifest: ['ዝርዝሩን አትም', 'Print the manifest'], signDriver: ['የሹፌር ፊርማ', 'Driver\'s signature'], signFrom: ['የላከው ወኪል ፊርማ', 'Sending agent\'s signature'], signTo: ['የተረከበው ወኪል ፊርማ', 'Receiving agent\'s signature'],
  noManifest: ['በዚህ መኪና ላይ እቃ የለም', 'Nothing is on this truck'], parcelsN: ['እቃዎች', 'Parcels'], goesTo2: ['መድረሻ', 'Goes to'],
  // proof of delivery
  collector: ['የተረከበው ሰው ስም', 'Name of the person collecting'], pod: ['የማስረከቢያ ማረጋገጫ', 'Proof of delivery'], podBy: ['ተረካቢ', 'Collected by'], podCode: ['ኮዱ ተረጋግጦ ተሰጥቷል', 'Handed over after the code was checked'],
  // claims
  claim: ['ቅሬታ', 'Claim'], fileClaim: ['ቅሬታ አቅርብ', 'Make a claim'], claimLead: ['እቃው ከተበላሸ፣ ከጎደለ ወይም ከዘገየ ያሳውቁን። ወኪሉ እና አስተዳዳሪ ያዩታል።', 'Tell us if the goods were damaged, are missing or are late. The agents and an admin will look at it.'],
  k_damaged: ['ተበላሽቷል', 'Damaged'], k_missing: ['ጠፍቷል ወይም ጎድሏል', 'Missing'], k_late: ['ዘግይቷል', 'Late'], claimText: ['ምን ሆነ?', 'What happened?'], sendClaim: ['ቅሬታውን ላክ', 'Send the claim'], claimSent: ['ቅሬታዎ ደርሷል', 'Your claim was received'],
  c_open: ['እየታየ ነው', 'Being looked at'], c_accepted: ['ተቀባይነት አግኝቷል', 'Accepted'], c_refused: ['ተቀባይነት አላገኘም', 'Not accepted'], refund: ['የሚመለስ ገንዘብ (ብር)', 'Refund (birr)'], answer: ['መልስ', 'Answer'],
  accept: ['ተቀበል', 'Accept'], decide: ['ውሳኔ', 'Decision'], t_claims: ['ቅሬታዎች', 'Claims'], noClaims: ['ቅሬታ የለም', 'No claims'], upTo: ['እስከ', 'up to'],
  // storage
  storage: ['የማቆያ ክፍያ', 'Storage fee'], freeUntil: ['ያለ ክፍያ የሚቆየው እስከ', 'Kept free until'], perDay: ['ከዚያ በኋላ በቀን', 'After that, a day'], daysOver: ['ቀን አልፏል', 'days over'], toPay: ['የሚከፈል', 'To pay'],
  // money
  t_money: ['ገቢ', 'Earnings'], owed: ['ያልተከፈለዎት', 'Owed to you'], paidOut: ['የተከፈለዎት', 'Paid to you'], r_origin: ['ተረከበ', 'Received'], r_dest: ['አስረከበ', 'Handed over'], r_storage: ['ማቆያ', 'Storage'],
  markPaid: ['ተከፍሏል በል', 'Mark paid'], payAll: ['ሁሉንም ተከፍሏል በል', 'Mark all paid'], noLedger: ['ገና ገቢ የለም', 'No earnings yet'], sumTotal: ['ጠቅላላ ገቢ', 'Earned in all'], ledgerHint: ['ከእያንዳንዱ እቃ ያገኙት ድርሻ። ነኪር ሲከፍልዎ "ተከፍሏል" ይሆናል።', 'Your share from each parcel. It shows "Paid" once Nekir has paid you.'],
  // admin
  w_agents: ['ወኪል ለመሆን የጠየቁ', 'People asking to be Qatera agents'], yes: ['አጽድቅ', 'Approve'], no: ['አትቀበል', 'Refuse'], sample: ['ዋጋዎቹ እና ርቀቶቹ ናሙና ናቸው።', 'Prices and distances are samples.'],
};
export const Q = k => (S[k] ? S[k][getLang() === 'en' ? 1 : 0] : k);

const E = {
  'sign in first': 'መጀመሪያ ይግቡ', 'this account is blocked': 'ይህ መለያ ታግዷል', 'choose the two agents': 'ሁለቱን ወኪሎች ይምረጡ', 'Qatera carries between cities, not inside one': 'ቃጤራ የሚያጓጉዘው ከከተማ ወደ ከተማ ነው',
  'say what is inside (3–120 letters)': 'ውስጡ ምን እንደሆነ ይጻፉ (3–120 ፊደል)', 'weight must be between 0.5 and 1000 kg': 'ክብደቱ ከ0.5 እስከ 1000 ኪ.ግ መሆን አለበት', 'a side must be between 1 and 300 cm': 'አንድ ጎን ከ1 እስከ 300 ሴ.ሜ መሆን አለበት',
  'pieces must be between 1 and 50': 'የእሽግ ብዛት ከ1 እስከ 50 መሆን አለበት', 'write the name of the person who will collect': 'የተቀባዩን ስም ይጻፉ', 'the phone of the person who will collect is not right': 'የተቀባዩ ስልክ ትክክል አይደለም',
  'your phone number is not right': 'የእርስዎ ስልክ ትክክል አይደለም', 'the value must be between 0 and 500,000 birr': 'ዋጋው ከ0 እስከ 500,000 ብር መሆን አለበት', 'write the value to cover': 'ዋስትና የሚገባለትን ዋጋ ይጻፉ', 'choose who pays': 'ማን እንደሚከፍል ይምረጡ',
  'confirm that nothing forbidden is inside': 'የተከለከለ ነገር እንደሌለ ያረጋግጡ', 'that agent is not open': 'ያ ወኪል አሁን አይሠራም', 'shipment not found': 'እቃው አልተገኘም', 'the agent already has the goods; call the agent': 'ወኪሉ እቃውን ተረክቧል፤ ለወኪሉ ይደውሉ',
  'you are not a Qatera agent': 'የቃጤራ ወኪል አይደሉም', 'get verified by a parish first': 'መጀመሪያ በደብር ይረጋገጡ', 'you have already asked': 'አስቀድመው ጠይቀዋል', 'fill in the depot name, area and phone': 'የመጋዘኑን ስም፣ አድራሻ እና ስልክ ይሙሉ',
  'take the payment first': 'መጀመሪያ ክፍያውን ይቀበሉ', 'this is not waiting at your depot': 'ይህ እቃ በእርስዎ መጋዘን አይጠብቅም', 'the code is not right': 'ኮዱ ትክክል አይደለም', 'this parcel does not go on that truck': 'ይህ እቃ በዚያ መኪና አይሄድም',
  'the truck is full': 'መኪናው ሞልቷል', 'truck not found': 'መኪናው አልተገኘም', 'load something first': 'መጀመሪያ እቃ ይጫኑ', 'fill in the plate, the driver and the capacity': 'ሰሌዳ፣ ሹፌር እና አቅም ይሙሉ', 'choose an agent in another city': 'በሌላ ከተማ ያለ ወኪል ይምረጡ',
  'admins only': 'ለአስተዳዳሪ ብቻ', 'too many open bookings': 'ብዙ ያልተጠናቀቁ ምዝገባዎች አሉዎት',
  'that truck does not go your way': 'ያ መኪና በእቃዎ መንገድ አይሄድም', 'write the name of the person collecting': 'የተረካቢውን ስም ይጻፉ', 'a claim cannot be made on this shipment now': 'ለዚህ እቃ አሁን ቅሬታ ማቅረብ አይቻልም',
  'choose what went wrong': 'ምን እንደተፈጠረ ይምረጡ', 'damage can be reported after collection': 'ብልሽት የሚነገረው እቃው ከተረከበ በኋላ ነው', 'describe what happened (10–500 letters)': 'የሆነውን ይግለጹ (10–500 ፊደል)',
  'write a short answer': 'አጭር መልስ ይጻፉ', 'the refund is more than allowed': 'የሚመለሰው ገንዘብ ከሚፈቀደው በላይ ነው', 'this claim is already decided': 'በዚህ ቅሬታ ላይ አስቀድሞ ተወስኗል', 'nothing to mark paid': 'ያልተከፈለ ነገር የለም',
  // only the live backend (0024_qatera.sql, qatera-api.js) says these
  'agent not found': 'ወኪሉ አልተገኘም', 'you cannot decide your own request': 'በራስዎ ጥያቄ ላይ መወሰን አይችሉም', 'too many trucks loading': 'በመጫን ላይ ያሉ መኪኖች በዝተዋል',
  'too many wrong codes; the sender should call Nekir': 'የተሳሳተ ኮድ ብዙ ጊዜ ገብቷል፤ ላኪው ነኪርን ይደውሉ',
};
export const sayQError = msg => (getLang() === 'en' ? msg : E[msg] ?? msg);
export const qErrors = E;
