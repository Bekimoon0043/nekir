// Words for the shop screens: Amharic first, English second. Amharic needs a native review before launch.
import { getLang } from './i18n.js?v=b731c2e4cc';
const S = {
  shops: ['ሱቆች', 'Shops'], shopsHint: ['በNekir የተረጋገጡ ሰዎች ሱቆች', 'Shops run by people verified with Nekir'], findShop: ['ሱቅ ወይም እቃ ፈልግ', 'Find a shop or a product'],
  noShops: ['ምንም ሱቅ አልተገኘም', 'No shop found'], seeAll: ['ሁሉንም', 'See all'], fromShops: ['ከሱቆች', 'From the shops'], products: ['እቃዎች', 'Products'],
  openYours: ['የራስዎን ሱቅ ይክፈቱ', 'Open your own shop'], openYoursHint: ['የራስዎ አድራሻ፣ ትእዛዝ፣ የቆጣሪ ሽያጭ እና የእቃ ቁጥጥር — በአንድ ቦታ', 'Your own address, orders, counter sales and stock in one place'],
  myShop: ['ሱቄ', 'My shop'], myOrders: ['ትእዛዞቼ', 'My orders'], visit: ['ሱቁን ይመልከቱ', 'View shop'], items: ['እቃ', 'items'], verified: ['የተረጋገጠ', 'Verified'],
  out: ['አልቋል', 'Sold out'], left: ['ቀርቷል', 'left'], add: ['ጨምር', 'Add'], addToCart: ['ወደ ቅርጫት ጨምር', 'Add to cart'], inCart: ['በቅርጫት', 'In cart'], added: ['ወደ ቅርጫት ተጨምሯል', 'Added to cart'],
  noProducts: ['ገና እቃ የለም', 'No products yet'], call: ['ይደውሉ', 'Call'], share: ['አጋራ', 'Share'], deliversFor: ['ማድረስ', 'Delivery'], free: ['ነጻ', 'free'], freeFrom: ['ነጻ ማድረስ ከ', 'free delivery from'], pickupAt: ['ከሱቁ መውሰድ', 'Pickup'],
  shopClosed: ['ሱቁ አሁን ዝግ ነው', 'This shop is closed now'], suspended: ['ይህን ሱቅ አስተዳዳሪ ዘግቶታል። ገዢዎች አያዩትም።', 'An admin closed this shop. Buyers cannot see it.'], onlyYou: ['ሱቁ ዝግ ስለሆነ የሚያዩት እርስዎ ብቻ ነዎት።', 'The shop is closed, so only you can see it.'], moreFrom: ['ተጨማሪ ከ', 'More from'],
  // cart
  cart: ['ቅርጫት', 'Cart'], cartEmpty: ['ቅርጫትዎ ባዶ ነው', 'Your cart is empty'], browseShops: ['ሱቆችን ይመልከቱ', 'Browse shops'], qty: ['ብዛት', 'Quantity'], remove: ['አውጣ', 'Remove'],
  delivery: ['ይድረስልኝ', 'Deliver to me'], pickup: ['ራሴ እወስዳለሁ', 'I will pick up'], promo: ['የቅናሽ ኮድ', 'Discount code'], apply: ['ተጠቀም', 'Apply'],
  badCode: ['ይህ ኮድ አይሠራም', 'This code does not work'], codeEnded: ['የኮዱ ጊዜ አልፏል', 'This code has ended'], codeUsedUp: ['ኮዱ ሙሉ በሙሉ ጥቅም ላይ ውሏል', 'This code is used up'], codeMin: ['ኮዱ የሚሠራው ከዚህ በላይ ሲገዙ ነው፦', 'This code works from'],
  subtotal: ['ድምር', 'Subtotal'], discount: ['ቅናሽ', 'Discount'], total: ['ጠቅላላ', 'Total'], howPay: ['አከፋፈል', 'Payment'],
  pm_cash: ['ጥሬ ገንዘብ', 'Cash'], pm_telebirr: ['ቴሌብር', 'Telebirr'], pm_bank: ['ባንክ', 'Bank transfer'], pm_card: ['ካርድ', 'Card'],
  cashLater: ['ጥሬ ገንዘብ ሲረከቡ', 'Cash when you get it'], yourName: ['ስምዎ', 'Your name'], phone: ['ስልክ', 'Phone'], address: ['አድራሻ', 'Delivery address'], addressPh: ['ሰፈር፣ መለያ ምልክት፣ የቤት ቁጥር', 'Area, landmark, house number'],
  note: ['ማስታወሻ (አማራጭ)', 'Note (optional)'], placeOrder: ['እዘዝ', 'Place order'], placeOrders: ['ሁሉንም እዘዝ', 'Place all orders'], forShops: ['ሱቆች', 'shops'],
  payDirect: ['ክፍያው በቀጥታ ለሱቁ ነው፤ Nekir አይይዘውም። እቃውን ካዩ በኋላ ቢከፍሉ ይመረጣል።', 'You pay the shop directly; Nekir does not hold this money. Paying after you see the goods is safest.'],
  ordered: ['ትእዛዙ ተልኳል ✓', 'Order sent ✓'], someFailed: ['ያልተላከ ትእዛዝ አለ፦', 'Not sent:'], onlyLeft: ['የቀረው', 'only'], gone: ['አንዳንድ እቃዎች ስለማይሸጡ ከቅርጫት ወጥተዋል', 'Some items are no longer sold and were removed'],
  // orders
  order: ['ትእዛዝ', 'Order'], noOrders: ['ገና ትእዛዝ የለም', 'No orders yet'], st_new: ['አዲስ', 'New'], st_accepted: ['ተቀብለዋል', 'Accepted'], st_ready: ['ተዘጋጅቷል', 'Ready'], st_out: ['በመንገድ ላይ', 'On the way'], st_done: ['ተረክቧል', 'Received'], st_cancelled: ['ተሰርዟል', 'Cancelled'],
  yourCode: ['የመረከቢያ ኮድዎ', 'Your handover code'], codeHint: ['እቃውን በእጅዎ ሲቀበሉ ብቻ ይህን ኮድ ይንገሩ።', 'Say this code only when the goods are in your hands.'], gotIt: ['እቃውን ተቀብያለሁ', 'I received it'], cancelOrder: ['ትእዛዙን ሰርዝ', 'Cancel order'],
  sureCancel: ['ትእዛዙ ይሰረዝ?', 'Cancel this order?'], sureGot: ['እቃውን በእጅዎ ይዘዋል?', 'Do you have the goods in your hands?'], payTo: ['ወደዚህ ያስተላልፉ', 'Transfer to'], paid: ['ተከፍሏል', 'Paid'], notPaid: ['አልተከፈለም', 'Not paid yet'], markPaid: ['ገንዘቡ ደርሶኛል', 'Money arrived'],
  do_accepted: ['ተቀበል', 'Accept'], do_ready: ['ተዘጋጅቷል', 'Mark ready'], do_out: ['ተልኳል', 'Sent out'], do_done: ['አስረክብ', 'Hand over'], askCode: ['የገዢው ባለ 4 አሃዝ ኮድ', "The buyer's 4-digit code"], wrongCode: ['ኮዱ ትክክል አይደለም', 'Wrong code'],
  locked: ['ብዙ የተሳሳተ ኮድ ገብቷል። ገዢው "ተቀብያለሁ" እንዲሉ ይጠይቁ።', 'Too many wrong codes. Ask the buyer to tap "I received it".'], demoCode: ['የገዢው ኮድ፦', "The buyer's code is"], sendDriver: ['የNekir አሽከርካሪ ይላኩ', 'Send a Nekir driver'],
  voidSale: ['ሽያጩን ሰርዝ', 'Void this sale'], sureVoid: ['ሽያጩ ይሰረዝ? እቃው ወደ ክምችት ይመለሳል።', 'Void this sale? The items go back into stock.'], open: ['ያልተጠናቀቁ', 'Open'], closed: ['ያለፉ', 'Past'],
  // set up
  start1: ['ሱቅዎን በደቂቃዎች ውስጥ ይክፈቱ', 'Open your shop in minutes'], start2: ['ስም እና አድራሻ ይምረጡ፣ እቃ ይጨምሩ፣ አገናኙን ያጋሩ። ኮምፒውተር አያስፈልግም።', 'Pick a name and an address, add products, share the link. You do not need a computer.'],
  needSeller: ['ሱቅ ለመክፈት የሻጭ ማረጋገጫ ያስፈልጋል።', 'You need a seller badge to open a shop.'], getBadge: ['ማረጋገጫ ያግኙ', 'Get verified'], trySample: ['የሚሠራ ናሙና ሱቅ አሳየኝ', 'Show me a working sample shop'],
  shopName: ['የሱቁ ስም', 'Shop name'], addr: ['የሱቁ አድራሻ (በእንግሊዝኛ ፊደል)', 'Shop address'], addrFree: ['✓ ይህ አድራሻ ነጻ ነው', '✓ This address is free'], addrTaken: ['ይህ አድራሻ ተይዟል', 'This address is taken'], addrBad: ['3–30 የእንግሊዝኛ ፊደላት፣ ቁጥር ወይም -', '3–30 letters a–z, digits or -'],
  tagline: ['በአንድ መስመር ምን ይሸጣሉ?', 'What do you sell, in one line?'], color: ['ቀለም', 'Colour'], c_rubric: ['ቀይ', 'Red'], c_indigo: ['ሰማያዊ', 'Indigo'], c_green: ['አረንጓዴ', 'Green'], c_gold: ['ወርቅ', 'Gold'], c_ink: ['ጥቁር', 'Ink'],
  city: ['ከተማ', 'City'], area: ['ሰፈር', 'Area'], createShop: ['ሱቁን ክፈት', 'Open the shop'], save: ['አስቀምጥ', 'Save'], saved: ['ተቀምጧል ✓', 'Saved ✓'], settings: ['ማስተካከያ', 'Settings'],
  isOpen: ['ሱቁ ክፍት ነው', 'The shop is open'], weDeliver: ['እናደርሳለን', 'We deliver'], wePickup: ['ከሱቁ መውሰድ ይቻላል', 'Buyers can pick up'], fee: ['የማድረሻ ክፍያ (ብር)', 'Delivery fee (ETB)'], freeOver: ['ነጻ ማድረስ ከ (ብር፣ አማራጭ)', 'Free delivery from (ETB, optional)'],
  payNote: ['ገንዘብ የሚተላለፍበት (ቴሌብር ወይም ባንክ፣ አማራጭ)', 'Where buyers transfer money (Telebirr or bank, optional)'], payNotePh: ['ቴሌብር 09…፣ ሙሉ ስም', 'Telebirr 09…, full name'],
  points: ['ነጥቦች', 'Points'], pointsTitle: ['የታማኝ ደንበኞች ነጥብ', 'Loyalty points'], per100: ['በየ 100 ብሩ የሚሰጥ ነጥብ (0 = የለም)', 'Points for every 100 ETB (0 = off)'], pointWorth: ['የአንድ ነጥብ ዋጋ (ብር)', 'One point is worth (ETB)'],
  // dashboard
  overview: ['ማጠቃለያ', 'Overview'], till: ['ቆጣሪ', 'Till'], orders: ['ትእዛዞች', 'Orders'], codes: ['የቅናሽ ኮዶች', 'Discount codes'], customers: ['ደንበኞች', 'Customers'], cash: ['የገንዘብ ቆጠራ', 'Cash count'], staff: ['ሠራተኞች', 'Staff'],
  sales: ['ሽያጭ', 'Sales'], nOrders: ['የሽያጭ ብዛት', 'Sales made'], average: ['አማካይ', 'Average sale'], profit: ['ትርፍ (ግምት)', 'Profit (estimate)'], profitHint: ['ሽያጭ ሲቀነስ የእቃ ዋጋ', 'sales minus what the goods cost'], addCosts: ['የእቃዎችን መግዣ ዋጋ ያስገቡ', 'enter what your goods cost'],
  vsBefore: ['ካለፈው ጊዜ', 'vs before'], d7: ['7 ቀን', '7 days'], d30: ['30 ቀን', '30 days'], perDay: ['ሽያጭ በቀን', 'Sales per day'], asTable: ['በሠንጠረዥ', 'Show as a table'], day: ['ቀን', 'Day'], where: ['ከየት?', 'Where sales came from'],
  ch_online: ['በመስመር ላይ', 'Online'], ch_till: ['በቆጣሪ', 'At the counter'], best: ['በብዛት የተሸጡ', 'Best sellers'], low: ['እያለቁ ያሉ', 'Running low'], lowNone: ['ሁሉም እቃ በቂ ነው', 'Everything is well stocked'], askSupplier: ['አቅራቢ ጠይቅ', 'Ask suppliers'], daysLeft: ['ቀን ይበቃል', 'days left'],
  noSales: ['በዚህ ጊዜ ሽያጭ የለም', 'No sales in this period'], setup: ['ለመጀመር', 'Getting started'], su_shop: ['ሱቁ ተከፍቷል', 'Shop opened'], su_product: ['የመጀመሪያ እቃዎን ይጨምሩ', 'Add your first product'], su_pay: ['ማድረሻ እና ክፍያ ያስተካክሉ', 'Set delivery and payment'], su_sale: ['የመጀመሪያ ሽያጭ', 'Make your first sale'],
  link: ['የሱቅዎ አገናኝ', 'Your shop link'], qrHint: ['ያትሙና በሱቁ በር ላይ ይለጥፉ፤ ደንበኞች በስልካቸው ይከፍቱታል።', 'Print it and put it on the door; customers open your shop with their phone.'], printSign: ['ምልክቱን አትም', 'Print the sign'], scanMe: ['ይቃኙ፣ ይዘዙ', 'Scan to shop'],
  // helper
  helper: ['የሱቅ ረዳት', 'Shop helper'], helperHint: ['በአጭሩ ይጻፉ። ምንም ነገር ያለ እርስዎ ፈቃድ አይቀየርም።', 'Write a short sentence. Nothing changes until you approve it.'], helperPh: ['ለምሳሌ፦ የቆዳ ቦርሳ 16 ገባ', 'e.g. 16 more leather bag'], ask: ['ጠይቅ', 'Ask'],
  h1: ['ጨምር ማር 600 ብር 10 ፍሬ', 'add honey 600 10'], h2: ['የትኛው እያለቀ ነው?', 'what is running low?'], h3: ['የሳምንቱ ሽያጭ', 'sales this week'], h4: ['በብዛት የተሸጠ', 'best sellers'],
  hAdd: ['አዲስ እቃ ልጨምር?', 'Add this product?'], hRestock: ['ክምችት ልጨምር?', 'Add to the stock?'], hPrice: ['ዋጋውን ልቀይር?', 'Change the price?'], approve: ['አዎ፣ አድርግ', 'Yes, do it'], no: ['አይ', 'No'],
  hWhich: ['ይህን እቃ በትክክል አላገኘሁትም፦', 'I could not find exactly one product called'], hUnknown: ['አልገባኝም። እነዚህን ይሞክሩ፦', 'I did not understand. Try one of these:'],
  // products
  addProduct: ['እቃ ጨምር', 'Add product'], editProduct: ['እቃ አስተካክል', 'Edit product'], pName: ['የእቃው ስም', 'Product name'], price: ['ዋጋ (ብር)', 'Price (ETB)'], wasPrice: ['የቀድሞ ዋጋ (አማራጭ)', 'Old price (optional)'], cost: ['የገዙበት ዋጋ (አማራጭ)', 'What it cost you (optional)'], costHint: ['እርስዎ ብቻ ያዩታል፤ ትርፍ ለማስላት።', 'Only you see this; it is used to work out profit.'],
  stock: ['ክምችት', 'In stock'], stockHint: ['ባዶ ከተተወ አይቆጠርም', 'leave empty if you do not count it'], lowAt: ['ሲቀንስ አስታውሰኝ', 'Warn me at'], sku: ['ባርኮድ ወይም ኮድ (አማራጭ)', 'Barcode or code (optional)'], about: ['መግለጫ', 'Description'], photo: ['ፎቶ', 'Photo'], category: ['ምድብ', 'Category'],
  showOnline: ['በመስመር ላይ ይታይ', 'Show online'], hidden: ['የተደበቀ', 'Hidden'], restock: ['ክምችት ጨምር', 'Restock'], howMany: ['ስንት ገባ?', 'How many came in?'], archive: ['እቃውን አስወግድ', 'Remove product'], sureArchive: ['እቃው ይወገድ? ያለፉ ሽያጮች ይቆያሉ።', 'Remove this product? Past sales stay.'], notCounted: ['አይቆጠርም', 'not counted'],
  find: ['ፈልግ', 'Find'], tillFind: ['በስም ወይም በባርኮድ ፈልግ', 'Find by name or barcode'],
  // codes, customers, staff, cash
  newCode: ['አዲስ ኮድ', 'New code'], code: ['ኮድ', 'Code'], percent: ['በመቶኛ (%)', 'Percent (%)'], fixed: ['በብር', 'Fixed (ETB)'], value: ['ቅናሽ', 'Discount'], minTotal: ['ዝቅተኛ ግዢ (አማራጭ)', 'Minimum purchase (optional)'], ends: ['የሚያበቃበት (አማራጭ)', 'Ends (optional)'], maxUses: ['ስንት ጊዜ? (አማራጭ)', 'How many uses? (optional)'], used: ['ጊዜ ተጠቅመዋል', 'used'],
  turnOff: ['አጥፋ', 'Turn off'], turnOn: ['አብራ', 'Turn on'], off: ['ጠፍቷል', 'Off'], noCodes: ['ገና ኮድ የለም', 'No codes yet'], noCustomers: ['ስልካቸውን የሰጡ ደንበኞች እዚህ ይታያሉ', 'Customers who gave their phone number appear here'], visits: ['ጊዜ ገዝተዋል', 'purchases'], privacy: ['ስልክ ቁጥሮችን ለትእዛዝ እና ለነጥብ ብቻ ይጠቀሙ።', 'Use phone numbers only for orders and points.'],
  addStaff: ['ሠራተኛ ጨምር', 'Add staff'], tgName: ['የቴሌግራም ስም', 'Telegram name'], role: ['ኃላፊነት', 'Role'], r_owner: ['ባለቤት', 'Owner'], r_manager: ['ሥራ አስኪያጅ', 'Manager'], r_cashier: ['ገንዘብ ተቀባይ', 'Cashier'], roleHint: ['ሥራ አስኪያጅ እቃ፣ ኮድ እና ሪፖርት ያያል። ገንዘብ ተቀባይ ቆጣሪ እና ትእዛዝ ብቻ።', 'A manager handles products, codes and reports. A cashier sees only the till and orders.'], noStaff: ['ብቻዎን ነው የሚሠሩት', 'You work alone for now'],
  expected: ['በሳጥኑ ውስጥ መኖር ያለበት', 'Should be in the box'], counted: ['የቆጠሩት (ብር)', 'You counted (ETB)'], countNow: ['ቆጠራውን መዝግብ', 'Save the count'], sinceLast: ['ካለፈው ቆጠራ ወዲህ በጥሬ ገንዘብ የተሸጠ', 'Cash sales since the last count'], exact: ['ልክ ነው ✓', 'Exact ✓'], short: ['ጎድሏል', 'short'], over: ['ተርፏል', 'over'], pastCounts: ['ያለፉ ቆጠራዎች', 'Past counts'],
  // till
  tillEmpty: ['እቃ ይንኩ ወይም ባርኮድ ይቃኙ', 'Tap a product or scan a barcode'], otherItem: ['ሌላ እቃ', 'Other item'], charge: ['ተቀበል', 'Charge'], received: ['የተቀበሉት', 'Received'], change: ['መልስ', 'Change'], custPhone: ['የደንበኛ ስልክ (ለነጥብ)', 'Customer phone (for points)'], hasPoints: ['ነጥብ አላቸው', 'points'], usePoints: ['ነጥብ ተጠቀም', 'Use points'], newCust: ['አዲስ ደንበኛ', 'New customer'],
  clear: ['አጽዳ', 'Clear'], offline: ['ኢንተርኔት የለም፤ ሽያጩ በስልኩ ተቀምጦ በኋላ ይላካል።', 'No internet. Sales are kept on this phone and sent later.'], waiting: ['ሽያጭ ለመላክ እየጠበቀ ነው', 'sales waiting to be sent'], notSaved: ['ያልተመዘገበ ሽያጭ፦', 'Sale not recorded:'], tryAgain: ['እንደገና ሞክር', 'Try again'], discard: ['ተወው', 'Discard'], sureDiscard: ['ይህ ሽያጭ አይመዘገብም። ይቀጥል?', 'This sale will not be recorded. Continue?'],
  hold: ['አቆይ', 'Hold'], held: ['የቆዩ ሽያጮች', 'Held sales'], heldOne: ['ሽያጭ', 'Sale'], heldToast: ['ሽያጩ ቆይቷል፤ በኋላ ይቀጥሉበታል', 'Sale held; pick it up again later'], heldLeft: ['ያልተጨረሱ ሽያጮች አሉ', 'There are held sales'],
  split: ['በሁለት መንገድ ይከፈል', 'Split the payment'], part1: ['በዚህ የተከፈለ', 'Paid this way'], part2: ['ቀሪው በ', 'The rest by'], rest: ['ቀሪ', 'Rest'],
  spSum: ['የሁለቱ ክፍያዎች ድምር ከጠቅላላው ጋር እኩል መሆን አለበት', 'The two parts must add up to the total'], spSame: ['ሁለት የተለያዩ የክፍያ መንገዶች ይምረጡ', 'Choose two different ways to pay'], spTwo: ['ክፍያው ለሁለት ብቻ ይከፈላል', 'A payment splits into two parts only'],
  cashierT: ['ገንዘብ ተቀባይ', 'Cashier'], closeShiftLink: ['ፈረቃ ዝጋ', 'Close shift'],
  // returns
  returns: ['ተመላሽ', 'Return items'], rtHint: ['የተመለሱትን እቃዎች ብዛት ይምረጡ። እቃዎቹ ወደ ክምችት ይመለሳሉ።', 'Choose how many of each item came back. They go back into stock.'], rtBy: ['ገንዘቡ የተመለሰው በ', 'Money given back by'],
  rtDo: ['ተመላሹን መዝግብ', 'Record the return'], refunded: ['ተመልሷል', 'refunded'], rtNone: ['ቢያንስ አንድ እቃ ይምረጡ', 'Choose at least one item'], rtTooMany: ['ከተሸጠው በላይ መመለስ አይቻልም', 'You cannot return more than was sold'],
  rtBad: ['ተመላሹን ያስተካክሉ', 'Check the return'], rtNotDone: ['የተጠናቀቀ ሽያጭ ብቻ ነው የሚመለሰው', 'Only a finished sale can be returned'], rtMethod: ['ገንዘቡ እንዴት እንደተመለሰ ይምረጡ', 'Choose how the money was given back'],
  rtVoid: ['ተመላሽ ያለበትን ሽያጭ መሰረዝ አይቻልም', 'A sale with returns cannot be voided'], sureReturn: ['ተመላሹ ይመዝገብ? ገንዘቡ ለደንበኛው ይመለሳል።', 'Record this return? The money goes back to the customer.'], pastReturns: ['ተመላሾች', 'Returns'], ofN: ['ከ', 'of'],
  // shift close
  shift: ['የፈረቃ ሪፖርት', 'Shift report'], shiftSince: ['ከዚህ ሰዓት ወዲህ፦', 'Since'], closeShift: ['ፈረቃውን ዝጋ', 'Close the shift'], closeHint: ['ሳጥኑን ቆጥረው ያስገቡ። ሪፖርቱ ይቀመጣል፤ ቀጣዩ ፈረቃ ከዜሮ ይጀምራል።', 'Count the box and enter it. The report is kept and the next shift starts from zero.'],
  byCashier: ['በገንዘብ ተቀባይ', 'By cashier'], byMethod: ['በክፍያ መንገድ', 'By way of paying'], refunds: ['ተመላሽ', 'Refunds'], net: ['የተጣራ', 'Net'], gross: ['ሽያጭ', 'Sales'], shiftClosed: ['ፈረቃው ተዘግቷል ✓', 'Shift closed ✓'],
  pastShifts: ['ያለፉ ፈረቃዎች', 'Past shifts'], unknownCashier: ['ያልተመዘገበ', 'Not recorded'], noShiftSales: ['በዚህ ፈረቃ ገና ሽያጭ የለም', 'No sales in this shift yet'], closedBy: ['የዘጋው', 'closed by'],
  // stock changes
  adjust: ['ክምችት አስተካክል', 'Adjust stock'], adjHint: ['ቆጥረው ያገኙትን ቁጥር፣ ወይም የተበላሸውን ወይም የጠፋውን ብዛት ያስገቡ።', 'Enter what you counted, or how many were damaged or lost.'], why: ['ምክንያት', 'Reason'],
  aj_counted: ['ቆጠራ', 'Counted'], aj_damaged: ['ተበላሽቷል', 'Damaged'], aj_lost: ['ጠፍቷል', 'Lost'], adjN: ['ብዛት', 'How many'], adjDo: ['ለውጡን መዝግብ', 'Record the change'], stockLog: ['የክምችት ለውጦች', 'Stock changes'],
  adjNumber: ['ትክክለኛ ሙሉ ቁጥር ያስገቡ', 'Enter a whole number'], adjTooMany: ['ካለው ክምችት በላይ መቀነስ አይቻልም', 'That is more than is in stock'], adjNotCounted: ['ይህ እቃ አይቆጠርም፤ መጀመሪያ ቆጠራ ይመዝግቡ', 'This item is not counted; record a count first'], adjReason: ['ምክንያት ይምረጡ', 'Choose a reason'], nowIn: ['አሁን', 'now'],
  // sales file
  csv: ['ሽያጩን አውርድ (CSV)', 'Download sales (CSV)'], csvHint: ['በExcel ወይም በGoogle Sheets ይከፈታል።', 'Opens in Excel or Google Sheets.'],
  cs_number: ['ቁጥር', 'Number'], cs_date: ['ቀን እና ሰዓት', 'Date and time'], cs_channel: ['ከየት', 'Channel'], cs_status: ['ሁኔታ', 'Status'], cs_buyer: ['ገዢ', 'Buyer'], cs_items: ['እቃዎች', 'Items'], cs_delivery: ['ማድረሻ', 'Delivery'], cs_refunded: ['የተመለሰ', 'Refunded'], cs_paid: ['የተከፈለበት', 'Paid with'],
  // sizes and colours
  variants: ['መጠን ወይም ቀለም', 'Sizes or colours'], variantsHint: ['ለምሳሌ S፣ M፣ L ወይም ነጭ፣ ጥቁር። እያንዳንዱ የራሱ ክምችት አለው፤ ዋጋ የሚጽፉት ከእቃው ዋጋ ከተለየ ብቻ ነው።', 'For example S, M, L or white, black. Each has its own stock; write a price only if it differs from the product price.'],
  vLabel: ['መጠን ወይም ቀለም', 'Size or colour'], vOwnPrice: ['ዋጋ (ከተለየ)', 'Price (if different)'], vRows: ['ተጨማሪ ባዶ መስመሮች ለማግኘት ያስቀምጡ።', 'Save to get more empty rows.'], pickV: ['መጠን ወይም ቀለም ይምረጡ', 'Choose a size or colour'],
  vName: ['የመጠኑ ወይም የቀለሙ ስም ከ1 እስከ 40 ፊደል ይሁን', 'Give each size or colour a name of 1 to 40 letters'], vSame: ['ሁለት መስመሮች አንድ ስም አላቸው', 'Two rows have the same name'], vStock: ['ክምችቱ ሙሉ ቁጥር ይሁን', 'Stock must be a whole number'],
  vPrice: ['የመጠኑን ዋጋ ያስተካክሉ', 'Check the price of a size'], vMany: ['ከ30 በላይ መጠን ወይም ቀለም አይቻልም', 'At most 30 sizes or colours'], vPick: ['መጠን ወይም ቀለም ይምረጡ', 'Choose a size or colour'], editSizes: ['መጠኖቹን አስተካክል', 'Edit sizes'],
  // opening hours
  hours: ['የሥራ ሰዓት', 'Opening hours'], hoursHint: ['በአዲስ አበባ ሰዓት። ባዶ ከተተወ አይታይም።', 'Addis Ababa time. Leave empty to show no hours.'], opensAt: ['የሚከፈትበት', 'Opens at'], closesAt: ['የሚዘጋበት', 'Closes at'], openDays: ['ክፍት የሆኑ ቀናት', 'Open on'],
  hOpen: ['አሁን ክፍት ነው · {t} ይዘጋል', 'Open now · closes {t}'], hClosed: ['አሁን ዝግ ነው · {d}{t} ይከፈታል', 'Closed now · opens {d}{t}'], tomorrow: ['ነገ', 'tomorrow'], everyDay: ['በየቀኑ', 'Every day'],
  hoursBad: ['ሰዓቱን ያስተካክሉ፤ የመዝጊያው ሰዓት ከመክፈቻው በኋላ ይሁን', 'Check the hours: closing must come after opening'], hoursDays: ['ቢያንስ አንድ ቀን ይምረጡ', 'Choose at least one day'],
  dw0: ['እሑድ', 'Sunday'], dw1: ['ሰኞ', 'Monday'], dw2: ['ማክሰኞ', 'Tuesday'], dw3: ['ረቡዕ', 'Wednesday'], dw4: ['ሐሙስ', 'Thursday'], dw5: ['ዓርብ', 'Friday'], dw6: ['ቅዳሜ', 'Saturday'],
  pt_morning: ['ከጠዋቱ', 'AM'], pt_afternoon: ['ከሰዓት በኋላ', 'PM'], pt_evening: ['ከምሽቱ', 'PM'], pt_night: ['ከሌሊቱ', 'AM'],
  // reviews
  reviews: ['የገዢዎች አስተያየት', 'What buyers say'], nReviews: ['አስተያየት', 'reviews'], outOf5: ['ከ5', 'out of 5'], rateShop: ['ሱቁን ይገምግሙ', 'Rate this shop'], rateHint: ['እቃውን ተረክበዋል። ሱቁ እንዴት ነበር?', 'You have the goods. How was the shop?'],
  rvText: ['አስተያየት (አማራጭ)', 'Comment (optional)'], rvSend: ['ላክ', 'Send'], rvThanks: ['ስለ አስተያየትዎ እናመሰግናለን ✓', 'Thank you for your review ✓'], yourReview: ['የእርስዎ ግምገማ', 'Your review'], rvChange: ['ግምገማውን ቀይር', 'Change your review'],
  rvStars: ['ከ1 እስከ 5 ኮከብ ይምረጡ', 'Choose 1 to 5 stars'], rvLong: ['አስተያየቱ ከ500 ፊደል አይብለጥ', 'Keep the comment under 500 characters'], rvNotYet: ['ሱቁን መገምገም የሚቻለው እቃውን ከተረከቡ በኋላ ነው', 'You can rate the shop once you have the goods'], stars: ['ኮከብ', 'stars'],
  buyAgain: ['እንደገና ግዛ', 'Buy again'], againSome: ['አንዳንድ እቃዎች ዛሬ ስለሌሉ አልተጨመሩም', 'Some items are not available today and were left out'], againNone: ['ከዚህ ትእዛዝ ዛሬ የሚገኝ እቃ የለም', 'Nothing from this order is available today'],
  receipt: ['ደረሰኝ', 'Receipt'], notTax: ['ይህ የታክስ ደረሰኝ አይደለም', 'This is not a tax receipt'], thanks: ['እናመሰግናለን', 'Thank you'], newSale: ['አዲስ ሽያጭ', 'New sale'], print: ['አትም', 'Print'], earned: ['ያገኙት ነጥብ', 'Points earned'], scan: ['ቃኝ', 'Scan'], notFound: ['በዚህ ኮድ እቃ የለም', 'No product with this code'], noCamera: ['ካሜራው አልተከፈተም', 'The camera did not open'], tooLittle: ['የተቀበሉት ከጠቅላላው ያንሳል', 'Received is less than the total'],
};
export const W = k => (S[k] ? S[k][getLang() === 'en' ? 1 : 0] : k);

// Messages the server sends in English, in the reader's language
const E = { 'this shop is closed': 'ሱቁ ዝግ ነው', 'this is your own shop': 'ይህ የራስዎ ሱቅ ነው', 'enter a valid phone number': 'ትክክለኛ ስልክ ቁጥር ያስገቡ', 'enter your name': 'ስምዎን ያስገቡ', 'enter the delivery address': 'የሚደርስበትን አድራሻ ያስገቡ',
  'this shop does not take that payment': 'ሱቁ ይህን ክፍያ አይቀበልም', 'an item is no longer sold': 'አንድ እቃ ከእንግዲህ አይሸጥም', 'this discount code cannot be used': 'የቅናሽ ኮዱ አይሠራም', 'a price changed, please check the cart again': 'ዋጋ ተቀይሯል፤ ቅርጫቱን እንደገና ይመልከቱ',
  'this address is taken': 'ይህ አድራሻ ተይዟል', 'another product has this code': 'ሌላ እቃ ይህ ኮድ አለው', 'you have too many open orders': 'ብዙ ያልተጠናቀቁ ትእዛዞች አሉዎት', 'the shop already accepted this order; call them': 'ሱቁ ትእዛዙን ተቀብሏል፤ ይደውሉላቸው',
  'nobody on Nekir has that Telegram name': 'በዚህ የቴሌግራም ስም Nekir ላይ ማንም የለም', 'a code has 3–20 letters or digits': 'ኮዱ 3–20 የእንግሊዝኛ ፊደላት ወይም ቁጥሮች ነው', 'choose delivery or pickup': 'ማድረስ ወይም መውሰድ ይምረጡ', 'not allowed in this shop': 'በዚህ ሱቅ ይህን ማድረግ አይችሉም', 'this order is closed': 'ይህ ትእዛዝ ተዘግቷል',
  'enter the cash you counted': 'የቆጠሩትን ገንዘብ ያስገቡ', 'bad quantity': 'ብዛቱ ትክክል አይደለም', 'order not found': 'ትእዛዙ አልተገኘም' };
// the newer rules answer with a word key (e.g. "vPick"); those are said in the reader's language
export function sayError(msg) {
  if (S[msg]) return W(msg);
  if (getLang() === 'en') return msg;
  const m = /^not enough stock: (.*)$/.exec(msg);
  return m ? `በቂ ክምችት የለም፦ ${m[1]}` : E[msg] ?? msg;
}
