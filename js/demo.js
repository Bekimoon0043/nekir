// Demo backend: sample data held in memory so the app can be explored without a Supabase project.
// It follows the same rules as the database functions, in simplified form. Nothing here is real.
import { PARISHES, catBySlug, cardFor } from './categories.js?v=b731c2e4cc';
import { fareFor as fareKm, distKm, ROAD_FACTOR } from './geo.js?v=b731c2e4cc';
import { applyFilters } from './filters.js?v=b731c2e4cc';
import { extendDemo } from './learn-demo.js?v=b731c2e4cc';
import { extendShopDemo } from './shop-demo.js?v=b731c2e4cc';
import { extendAdminDemo } from './admin-demo.js?v=b731c2e4cc';
import { extendQateraDemo } from './qatera-demo.js?v=b731c2e4cc';
import { extendGlobalDemo } from './global-demo.js?v=b731c2e4cc';
import { extendEstateDemo } from './estate-demo.js?v=b731c2e4cc';
import { extendSitesDemo } from './sites-demo.js?v=b731c2e4cc';

const now = Date.now();
const ago = h => new Date(now - h * 3600e3).toISOString();
const ahead = d => new Date(now + d * 86400e3).toISOString();
let seq = 100, seeded = false;
// sample things are numbered; things people add get an id that can never meet a sample's after a reload
const id = p => (seeded ? `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` : `${p}-${++seq}`);

const P1 = PARISHES[0], P2 = PARISHES[1];
const people = {
  me:     { id: 'u-me',     name: 'ማርታ አበበ',        level: 'seller',       parish: P1, rating: 4.8, reviews: 6,  deals: 9 },
  almaz:  { id: 'u-almaz',  name: 'አልማዝ ተስፋዬ',      level: 'seller',       parish: P1, rating: 4.9, reviews: 31, deals: 44 },
  dawit:  { id: 'u-dawit',  name: 'ዳዊት ኃይሌ',        level: 'seller',       parish: P2, rating: 4.6, reviews: 12, deals: 17 },
  selam:  { id: 'u-selam',  name: 'ሰላም ገብሬ',        level: 'member',       parish: P1, rating: 5.0, reviews: 3,  deals: 4 },
  kidus:  { id: 'u-kidus',  name: 'ቅዱስ ትሬዲንግ',      level: 'organisation', parish: P2, rating: 4.7, reviews: 58, deals: 120 },
  parish: { id: 'u-parish', name: P1.am,              level: 'organisation', parish: P1, rating: null, reviews: 0, deals: 8 },
  yonas:  { id: 'u-yonas',  name: 'ዮናስ በቀለ',        level: 'seller',       parish: P1, rating: 4.5, reviews: 9,  deals: 14 },
  admin:  { id: 'u-admin',  name: 'የNekir አስተዳዳሪ',   level: 'member',       parish: P1, rating: null, reviews: 0, deals: 0, admin: true },
  helen:  { id: 'u-helen',  name: 'ሄለን ከበደ',        level: null, parish: null, rating: null, reviews: 0, deals: 0, joined: ago(6) },       // these two wait for an admin's yes
  samuel: { id: 'u-samuel', name: 'ሳሙኤል ደሳለኝ',      level: null, parish: null, rating: null, reviews: 0, deals: 0, joined: ago(30) },
  tola:   { id: 'u-tola',   name: 'ናሙና ሻጭ',         level: 'seller', parish: P2, rating: null, reviews: 0, deals: 0, joined: ago(50) },
  stopped: { id: 'u-stopped', name: 'ናሙና — የታገደ',   level: 'seller', parish: P2, rating: null, reviews: 0, deals: 1, joined: ago(200) },
  mfi:    { id: 'u-mfi',    name: 'ናሙና ማይክሮፋይናንስ',  level: 'organisation', parish: P2, rating: null, reviews: 0, deals: 0 },
};
const GUEST = { id: 'u-guest', name: '', level: null, parish: null, rating: null, reviews: 0, deals: 0 };
// who is using the demo now. auth-demo.js changes it when someone logs in or out; the rest of this file only reads it.
let ME = people.me;
const pic = name => ({ url: `img/${name}.webp`, path: `img/${name}.webp` });       // real photos, free licences: web/js/credits.js

const post = (author, { pics = [], ...o }) => ({
  id: id('p'), author, direction: 'offer', kind: catBySlug[o.category].kind, body: '', negotiable: true,
  mode: 'sell', sealed: false, status: 'live', city: 'Addis Ababa', boosted: false, created_at: ago(o.h ?? 5),
  slots: [], photos: pics.map(pic), quantity: null, unit: null, min_order: null, price_tiers: null, price_min: null, closes_at: null, attrs: {}, ...o,
});

const posts = [
  post(people.almaz, { category: 'goods-electronics', pics: ['samsung-a14'], title: 'ሳምሰንግ A14 — ንጹህ፣ ከነካርቶኑ', price_min: 14500, quantity: 2, boosted: true, h: 2, attrs: { condition: 'used' },
    body: '128GB፣ 6 ወር ያገለገለ። በቅድስት ሥላሴ ቤተ ክርስቲያን መረከብ ይቻላል።' }),
  post(people.dawit, { category: 'goods-construction', pics: ['cement'], title: 'ሲሚንቶ ዳንጎቴ 42.5', price_min: 1650, unit: 'ኩንታል', quantity: 400, min_order: 10, h: 6,
    price_tiers: [{ from: 10, price: 1620 }, { from: 100, price: 1580 }], body: 'ለጅምላ ገዢዎች ቅናሽ አለ። ማድረስ ይቻላል።' }),
  post(people.almaz, { category: 'goods-clothing', pics: ['kemis-detail', 'kemis'], title: 'የሐበሻ ቀሚስ — የእጅ ጥልፍ', price_min: 6800, quantity: 5, h: 20, attrs: { condition: 'new' } }),
  post(people.yonas, { category: 'goods-church', pics: ['candles'], title: 'ጧፍ — የንብ ሰም፣ 100 ፍሬ', price_min: 1800, unit: 'እሽግ', quantity: 60, min_order: 5, h: 9,
    price_tiers: [{ from: 5, price: 1700 }, { from: 20, price: 1600 }] }),
  post(people.kidus, { category: 'goods-cosmetics', pics: ['shampoo-shelf'], title: 'ሻምፖ እና ኮንዲሽነር — የተለያዩ ዓይነቶች', price_min: 450, quantity: 200, h: 30, attrs: { condition: 'new' } }),
  post(people.dawit, { category: 'vehicles', pics: ['vitz'], title: 'Toyota Vitz 2008 — አውቶማቲክ', price_min: 1450000, h: 40,
    attrs: { condition: 'used', spec_group: 'vehicle', spec: { make: 'Toyota Vitz', year: 2008, mileage: 142000, transmission: 'automatic', fuel: 'petrol', color: 'ነጭ', plate: 'ኮድ 2' } },
    body: 'ሊብሬ በአረጋጋጭ ታይቷል። ለማየት ቀጠሮ ይያዙ።', attest: 'vehicle_book_sighted' }),
  post(people.kidus, { category: 'property', pics: ['apartment', 'room'], title: 'ባለ 2 መኝታ ኮንዶሚኒየም — ኪራይ፣ ሰሚት', price_min: 28000, mode: 'rent', h: 50,
    attrs: { pay_period: 'month', spec_group: 'property', spec: { ptype: 'apartment', beds: 2, baths: 1, area: 75, floor: '3', furnished: 'no', area_name: 'ሰሚት' } } }),

  post(people.kidus, { category: 'jobs', direction: 'request', pics: ['shiro-meda'], title: 'የሱቅ ሻጭ — ፒያሳ', price_min: 9000, h: 3, attrs: { job_type: 'full_time', workplace: 'onsite', experience: 'entry', pay_period: 'month' },
    body: 'ሙሉ ቀን። ቢያንስ 1 ዓመት ልምድ። ማንኛውም አመልካች ማመልከት ይችላል።' }),
  post(people.parish, { category: 'jobs', direction: 'request', pics: ['office'], title: 'የሰንበት ት/ቤት ጽሕፈት ቤት ረዳት', price_min: 7000, h: 26, attrs: { job_type: 'part_time', workplace: 'hybrid', pay_period: 'month' } }),
  post(people.selam, { category: 'job-freelance', pics: ['design'], title: 'ግራፊክ ዲዛይነር — ሎጎ እና ማስታወቂያ', price_min: 2500, h: 5, attrs: { job_type: 'freelance', workplace: 'remote', experience: 'mid', pay_period: 'project' } }),
  post(people.yonas, { category: 'trade-electrician', pics: ['electric'], title: 'ኤሌክትሪሽያን — የቤት እና የሕንጻ ሥራ', price_min: 1200, unit: 'ቀን', h: 12,
    body: 'የ8 ዓመት ልምድ። የሙያ ማረጋገጫ በአረጋጋጭ ታይቷል።', attest: 'trade_certificate_sighted' }),
  post(people.selam, { category: 'trade-mason', direction: 'request', pics: ['masonry'], title: 'ግንበኛ እፈልጋለሁ — ባለ 1 ፎቅ አጥር', price_min: 45000, h: 8,
    body: '30 ሜትር አጥር። ቁሳቁስ ተዘጋጅቷል።' }),

  post(people.parish, { category: 'wholesale-church', direction: 'request', pics: ['candle-light'], title: 'ለጥምቀት 500 ጧፍ እና 20 ኪሎ እጣን', sealed: true, closes_at: ahead(6), h: 4,
    body: 'አቅራቢዎች ዋጋ ያቅርቡ። ጨረታው እስኪዘጋ ዋጋዎች አይታዩም።' }),
  post(people.kidus, { category: 'wholesale-food', pics: ['grain'], title: 'ጤፍ ነጭ — ማኛ', price_min: 16500, unit: 'ኩንታል', quantity: 80, min_order: 2, h: 15,
    price_tiers: [{ from: 5, price: 16200 }, { from: 20, price: 15800 }] }),

  post(people.almaz, { category: 'trips', pics: ['lalibela'], title: 'ላሊበላ — የገና ጉዞ (3 ቀን)', price_min: 6500, h: 10,
    body: 'መጓጓዣ፣ ማደሪያ እና ምግብ ተካቷል።', slots: [{ id: 's-1', starts_at: ahead(28), capacity: 45, booked: 31, price: 6500 }] }),
  post(people.dawit, { category: 'lodging', pics: ['room'], title: 'አልጋ ቤት — ከቤተ ጊዮርጊስ 5 ደቂቃ', price_min: 900, unit: 'ሌሊት', city: 'Lalibela', h: 33,
    slots: [{ id: 's-2', starts_at: ahead(28), capacity: 8, booked: 5, price: 900 }, { id: 's-3', starts_at: ahead(29), capacity: 8, booked: 2, price: 900 }] }),
  post(people.yonas, { category: 'restaurants', pics: ['beyaynetu'], title: 'የጾም ምግብ ቤት — በየዓይነቱ', price_min: 180, h: 60 }),
  post(people.selam, { category: 'salons', pics: ['salon'], title: 'የሴቶች ፀጉር ቤት — ሹሩባ', price_min: 350, h: 44,
    slots: [{ id: 's-4', starts_at: ahead(1), capacity: 4, booked: 1, price: 350 }] }),

  post(people.kidus, { category: 'course-vocational', pics: ['plaster'], title: 'የልስን ሥራ ሥልጠና — 4 ሳምንት', price_min: 3500, h: 70,
    slots: [{ id: 's-6', starts_at: ahead(14), capacity: 20, booked: 7, price: 3500 }] }),

  post(people.dawit, { pics: ['scooter'], category: 'delivery', title: 'ሞተር ዴሊቨሪ — አዲስ አበባ ውስጥ', price_min: 150, h: 7 }),
  post(people.kidus, { category: 'freight', pics: ['isuzu'], title: 'አይሱዙ — ባሕር ዳር → አዲስ አበባ (ባዶ ተመላሽ)', price_min: 18000, h: 11, body: 'ሐሙስ ይነሳል። እስከ 5 ቶን።' }),
  post(people.selam, { category: 'advertising', pics: ['phone'], title: 'በ40ሺ አባላት የቴሌግራም ቻናል ላይ ማስታወቂያ', price_min: 500, h: 28 }),
  post(people.mfi, { category: 'microfinance', pics: ['accounts'], title: 'ለነጋዴዎች የሥራ ማስኬጃ ብድር', h: 90,
    body: 'ማመልከቻዎን ከNekir የንግድ ታሪክዎ ጋር (በፈቃድዎ) መላክ ይችላሉ። ብድር የሚሰጠው ተቋሙ ነው፤ Nekir አይደለም።' }),
];

// one of the demo user's own posts, with responses waiting
posts.push(
  post(people.kidus, { category: 'tender-vehicles', pics: ['hilux'], title: 'የያገለገሉ 3 ተሽከርካሪዎች ጨረታ — Toyota Hilux እና Corolla', sealed: true, closes_at: ahead(9), h: 7,
    body: 'ተሽከርካሪዎቹን በሥራ ሰዓት በግቢያችን መመልከት ይቻላል። አሸናፊው በ5 ቀን ውስጥ ክፍያ ይፈጽማል።',
    attrs: { spec_group: 'tender_car', spec: { ref: 'KT/VEH/02/2019', org: 'ቅዱስ ትሬዲንግ', make: 'Toyota Hilux / Corolla', year: 2012, lots: 3, floor_price: 950000, cpo: 50000, transmission: 'manual', fuel: 'diesel', viewing: 'ቃሊቲ መጋዘን፣ ከ2:30–11:00', submit_at: 'ዋና ቢሮ፣ 2ኛ ፎቅ' } } }),
  post(people.parish, { category: 'tender-projects', direction: 'request', pics: ['renovation'], title: 'የሰንበት ት/ቤት አዳራሽ እድሳት ሥራ ጨረታ', sealed: true, closes_at: ahead(14), h: 20,
    body: 'የጣሪያ፣ የቀለም እና የኤሌክትሪክ ሥራ። የጨረታ ሰነዱን ከዚህ ማንበብ ይችላሉ።',
    attrs: { spec_group: 'tender_project', spec: { ref: 'HTC/PRJ/01/2019', org: 'ቅድስት ሥላሴ ካቴድራል', ttype: 'construction', doc_price: 300, cpo: 20000, license: 'GC/BC ደረጃ 7 እና በላይ', opening: 'በመዝጊያው ቀን 8:00፣ በሰበካ ጉባኤ ጽ/ቤት', submit_at: 'የሰበካ ጉባኤ ጽ/ቤት' } } }),
);
const mine = post(ME, { category: 'goods-electronics', pics: ['laptop'], title: 'Lenovo ላፕቶፕ i5 — 8GB', price_min: 32000, quantity: 1, h: 14, attrs: { condition: 'used' } });
posts.unshift(mine);

const threads = [];
const responses = [];
const deals = [];
const saved = {};          // personId -> Set of saved post ids
const favorites = () => (saved[ME.id] ??= new Set());
const reviewsBy = {};      // 'personId dealId' -> the review that person left: { subject, rating, comment, role, by, at }

function addThread(p, responder) {
  let th = threads.find(x => x.post.id === p.id && x.responder.id === responder.id);
  if (!th) { th = { id: id('t'), post: p, author: p.author, responder, last_at: new Date().toISOString() }; threads.push(th); }
  return th;
}
function addResponse(th, sender, o) {
  const r = { id: id('r'), thread: th, sender, type: 'message', amount: null, quantity: null, note: '', status: 'sent',
              created_at: new Date().toISOString(), slot: null, ...o };
  responses.push(r); th.last_at = r.created_at; return r;
}
// seed: two people responded to my laptop; I asked about the phone
{
  const t1 = addThread(mine, people.selam);
  addResponse(t1, people.selam, { note: 'ሰላም፣ ባትሪው እንዴት ነው?', created_at: ago(5) });
  addResponse(t1, people.selam, { type: 'price_offer', amount: 29500, quantity: 1, note: 'በ29,500 ይሆናል?', created_at: ago(4) });
  const t2 = addThread(mine, people.dawit);
  addResponse(t2, people.dawit, { type: 'price_offer', amount: 30500, quantity: 1, created_at: ago(2) });
  // and something waiting for each sample account
  const of = text => posts.find(p => p.title.includes(text));
  addResponse(addThread(of('A14'), people.selam), people.selam, { type: 'price_offer', amount: 13800, quantity: 1, note: 'በ13,800 ይሆናል? ዛሬ መውሰድ እችላለሁ።', created_at: ago(1) });
  addResponse(addThread(of('የእጅ ጥልፍ'), people.yonas), people.yonas, { note: 'ሰላም፣ መጠን M አለ?', created_at: ago(3) });
  addResponse(addThread(of('ሲሚንቶ'), people.kidus), people.kidus, { type: 'price_offer', amount: 1580, quantity: 120, note: 'ለ120 ኩንታል፣ ማድረስን ጨምሮ።', created_at: ago(2) });
  addResponse(addThread(of('ግራፊክ'), people.almaz), people.almaz, { note: 'ለሱቄ ሎጎ እፈልጋለሁ። ስንት ቀን ይወስዳል?', created_at: ago(2) });
  addResponse(addThread(of('ጤፍ ነጭ'), people.dawit), people.dawit, { type: 'price_offer', amount: 16000, quantity: 5, created_at: ago(6) });
  addResponse(addThread(of('ጧፍ — የንብ'), people.parish), people.parish, { note: 'ለበዓሉ 20 እሽግ ይኖርዎታል?', created_at: ago(4) });
}

const priceRows = [
  ['goods-construction', 'ሲሚንቶ (ዳንጎቴ 42.5)', 'ኩንታል', 1650, 1640, 'መርካቶ'],
  ['goods-construction', 'ብረት 12ሚሜ', 'ኪሎ', 128, 126, 'መርካቶ'],
  ['goods-construction', 'አሸዋ', 'ሜ³', 2400, 2350, 'ቃሊቲ'],
  ['wholesale-food', 'ጤፍ ነጭ (ማኛ)', 'ኩንታል', 16500, 16400, 'እህል በረንዳ'],
  ['wholesale-food', 'ዘይት 5 ሊትር', 'ጀሪካን', 1450, 1460, 'መርካቶ'],
  ['goods-church', 'ጧፍ (100 ፍሬ)', 'እሽግ', 1800, 1750, 'መርካቶ'],
  ['goods-church', 'እጣን', 'ኪሎ', 950, 940, 'መርካቶ'],
].map(([category, item, unit, latest_price, median_7d, market]) =>
  ({ category, item, unit, latest_price, median_7d, market, observed_on: new Date().toISOString().slice(0, 10) }));

// what an admin can change on #/admin/settings
const rules = { auto_approve_posts: true, protected_fee_pct: 4.5, protected_limit_etb: 75000, auto_release_days: 7 };
const fail = m => { throw new Error(m); };
const view = p => ({ ...p, mine: p.author.id === ME.id });
const other = th => (th.author.id === ME.id ? th.responder : th.author);
const rank = { member: 1, seller: 2, organisation: 3 };

// each person's verification. The sample people are verified; a new account starts without, asks on #/verify,
// and waits until an admin says yes on #/admin (admin-demo.js).
const vers = Object.fromEntries(Object.values(people).map(p => [p.id, { status: p.level ? 'approved' : 'none', level: p.level, parish: p.parish }]));
const ver = () => (vers[ME.id] ??= { status: 'none', level: null, parish: null });
// someone blocked, or without a badge, is not shown to others: not their posts, shop, place or vehicle
const shown = who => !who.blocked && !!who.level;
const canSee = p => p.author.id === ME.id || !!ME.admin || (['live', 'closed'].includes(p.status) && shown(p.author));

// ---------- map sample data (invented) ----------
const place = (owner, o) => ({ id: id('pl'), owner_id: owner.id, kind: 'business', verified_level: owner.level, avg_rating: owner.rating,
  live_posts: posts.filter(p => p.author.id === owner.id && p.status === 'live').length, city: 'Addis Ababa', about: '', ...o });
const places = [
  place(people.almaz, { name: 'አልማዝ ኤሌክትሮኒክስ', category: 'goods-electronics', lat: 9.0336, lng: 38.7369, address: 'መርካቶ፣ ሸማ ተራ አጠገብ', phone: '0911000001', telegram: 'almaz_demo', delivers: true }),
  place(people.dawit, { name: 'ዳዊት የግንባታ እቃዎች', category: 'goods-construction', lat: 9.0255, lng: 38.7329, address: 'መርካቶ፣ ብረት ተራ', phone: '0911000002', delivers: true }),
  place(people.kidus, { name: 'ቅዱስ ትሬዲንግ — ጅምላ', category: 'wholesale-food', lat: 9.0290, lng: 38.7420, address: 'እህል በረንዳ', phone: '0911000003', telegram: 'kidus_trading_demo' }),
  place(people.yonas, { name: 'ዮናስ የጾም ምግብ ቤት', kind: 'place', category: 'restaurants', lat: 9.0368, lng: 38.7525, address: 'ፒያሳ፣ ከቅዱስ ጊዮርጊስ አጠገብ', phone: '0911000004' }),
  place(people.selam, { name: 'ሰላም ፀጉር ቤት', kind: 'place', category: 'salons', lat: 9.0060, lng: 38.7830, address: 'ቦሌ፣ ኤድና ሞል አካባቢ', phone: '0911000005', telegram: 'selam_salon_demo' }),
  place(people.kidus, { name: 'ቅዱስ ኮስሜቲክስ', category: 'goods-cosmetics', lat: 9.0185, lng: 38.7615, address: 'ካዛንቺስ', phone: '0911000006' }),
  place(people.yonas, { name: 'ዮናስ ኤሌክትሪክ ሥራዎች', category: 'trade-electrician', lat: 8.9985, lng: 38.7880, address: 'ቦሌ መድኃኔዓለም አካባቢ', phone: '0911000007' }),
  place(people.dawit, { name: 'ጊዮርጊስ አልጋ ቤት', kind: 'place', category: 'lodging', lat: 12.0316, lng: 39.0412, city: 'Lalibela', address: 'ከቤተ ጊዮርጊስ 5 ደቂቃ', phone: '0911000008' }),
  place(people.mfi, { name: 'ናሙና ማይክሮፋይናንስ ቅርንጫፍ', category: 'microfinance', lat: 9.0120, lng: 38.7520, address: 'ሜክሲኮ አደባባይ', phone: '0911000009' }),
];
// vehicles drive back and forth along a few Addis routes
const routes = [
  { who: people.dawit, title: 'ሞተር ዴሊቨሪ — አዲስ አበባ ውስጥ', category: 'delivery', pts: [[38.7369, 9.0336], [38.7525, 9.0368], [38.7615, 9.0185], [38.7830, 9.0060]] },
  { who: people.kidus, title: 'አይሱዙ — ጭነት', category: 'freight', pts: [[38.7329, 9.0255], [38.7420, 9.0290], [38.7700, 9.0100], [38.8000, 8.9900]] },
  { who: people.almaz, title: 'ሚኒባስ — ፒያሳ ↔ ቦሌ', category: 'passenger-transport', pts: [[38.7525, 9.0368], [38.7636, 9.0306], [38.7870, 8.9950]] },
];
function along(pts, period, offset = 0) {
  const f = (((Date.now() / 1000 + offset) % period) / period) * 2;   // 0..2: there and back
  const u = f <= 1 ? f : 2 - f, seg = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
  const k = u * (pts.length - 1) - seg, a = pts[seg], b = pts[seg + 1];
  return { lng: a[0] + (b[0] - a[0]) * k, lat: a[1] + (b[1] - a[1]) * k };
}
let myPosition = null;   // set when the demo user shares their real location

// ---------- rides and parcels (simulated) ----------
const roadKm = (a, b) => {
  const R = 6371, r = x => x * Math.PI / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.3 * 100) / 100;
};
// 100 ETB per km for every class (same rule as the database 'fares' setting)
const fareFor = (_c, km) => fareKm(km);
// trust the map's road distance only if it is plausible (same rule as private.trip_km)
const tripKm = (a, b, routeKm) => { const crow = distKm(a, b); return routeKm != null && routeKm >= crow && routeKm <= Math.max(crow * 2.5, crow + 1) ? Math.round(routeKm * 100) / 100 : Math.round(crow * ROAD_FACTOR * 100) / 100; };
const DEMO_DRIVER = { person: people.dawit, vehicle: { id: 'v-demo', class: 'car', plate: 'AA-2-A12345', make_model: 'Toyota Vitz', color: 'ነጭ' } };
const trips = [];
const vehicles = [{ id: 'v-demo', owner_id: 'u-dawit', class: 'car', plate: 'AA-2-A12345', make_model: 'Toyota Vitz', color: 'ነጭ' }, { id: 'v-me', owner_id: 'u-me', class: 'bajaj', plate: 'AA-3-B45678', make_model: 'TVS King', color: 'ሰማያዊ' }];
const myVehicles = () => vehicles.filter(v => v.owner_id === ME.id);
let driver = { mode: null, vehicle_id: null, trip_id: null, pos: null };
const mix = (a, b, k) => ({ lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k });
// phases of a simulated trip, in seconds since it was requested
const PH = { accept: 4, arrive: 22, start: 30 };
function advance(tr) {
  if (!tr.simulated || !['requested', 'accepted', 'arrived', 'in_progress'].includes(tr.status)) return tr;
  const s = (Date.now() - tr.t0) / 1000, ride = Math.max(20, Math.min(60, tr.distance_km * 6));
  const st = s < PH.accept ? 'requested' : s < PH.arrive ? 'accepted' : s < PH.start ? 'arrived' : s < PH.start + ride ? 'in_progress' : 'completed';
  if (st !== 'requested' && !tr.driver) { tr.driver = tr.customer.id === DEMO_DRIVER.person.id ? people.yonas : DEMO_DRIVER.person; tr.vehicle = { ...DEMO_DRIVER.vehicle, class: tr.vehicle_class }; }
  tr.status = st;
  if (st === 'completed' && tr.deal_id) { const d = deals.find(x => x.id === tr.deal_id); if (d && d.status === 'paid') d.status = 'settled'; }
  tr.ride = ride;
  return tr;
}
function simPosition(tr) {
  const s = (Date.now() - tr.t0) / 1000, from = { lat: tr.pickup_lat, lng: tr.pickup_lng }, to = { lat: tr.dropoff_lat, lng: tr.dropoff_lng };
  const start = { lat: from.lat + 0.011, lng: from.lng + 0.008 };
  if (tr.status === 'accepted') return mix(start, from, Math.min(1, (s - PH.accept) / (PH.arrive - PH.accept)));
  if (tr.status === 'arrived') return from;
  if (tr.status === 'in_progress') return mix(from, to, Math.min(1, (s - PH.start) / tr.ride));
  return null;
}
const tripView = tr => {
  advance(tr);
  const role = tr.customer.id === ME.id ? 'customer' : 'driver';
  const pub = p => p && { id: p.id, name: p.name, level: p.level, rating: p.rating, parish: p.parish, telegram: p.id === 'u-dawit' ? 'dawit_demo' : null };
  return { ...tr, role, customer: pub(tr.customer), driver: pub(tr.driver), pin: role === 'customer' ? tr.pin : null,
           code: role === 'customer' ? tr.code : null, demo_pin: role === 'driver' ? tr.pin : null, demo_code: role === 'driver' ? tr.code : null,
           needs_code: tr.kind === 'parcel' && (!!tr.code || !!tr.deal_id), my_rating: role === 'customer' ? tr.customer_rating : tr.driver_rating };
};
const SAMPLE_REQUESTS = [
  { kind: 'ride', from: [9.0368, 38.7525, 'ፒያሳ — ጊዮርጊስ'], to: [9.0060, 38.7830, 'ቦሌ — ኤድና ሞል'], who: people.selam, payment: 'cash' },
  { kind: 'parcel', from: [9.0336, 38.7369, 'መርካቶ — ሸማ ተራ'], to: [9.0185, 38.7615, 'ካዛንቺስ'], who: people.almaz, payment: 'mobile', note: 'ልብስ', fleet: 'nekir' },
  { kind: 'ride', from: [9.0306, 38.7636, 'ቅድስት ሥላሴ'], to: [9.0120, 38.7520, 'ሜክሲኮ'], who: people.kidus, payment: 'cash' },
];

export const demo = {
  isDemo: true,
  sharing: null,

  // ---- rides and parcels ----
  async quoteTrip(kind, from, to, routeKm = null) {
    const km = tripKm(from, to, routeKm);
    const classes = kind === 'ride' ? ['bajaj', 'car', 'minivan'] : ['motorbike', 'bajaj', 'car', 'truck'];
    return { distance_km: km, options: classes.map(c => ({ class: c, fare: fareFor(c, km) })) };
  },
  async requestTrip(o) {
    if (ver().status !== 'approved') fail('get verified by your parish before requesting a trip');
    if (trips.some(x => x.customer.id === ME.id && ['requested', 'accepted', 'arrived', 'in_progress'].includes(advance(x).status))) fail('you already have an active trip');
    if (!(o.pickup_lat && o.dropoff_lat)) fail('choose the pickup and the destination');
    const km = tripKm({ lat: o.pickup_lat, lng: o.pickup_lng }, { lat: o.dropoff_lat, lng: o.dropoff_lng }, o.route_km ?? null);
    if (km < 0.2) fail('pickup and destination are the same place');
    if (o.kind === 'ride' && !['bajaj', 'car', 'minivan'].includes(o.vehicle_class)) fail('that vehicle does not carry passengers');
    const deal = o.deal_id ? deals.find(x => x.id === o.deal_id) : null;
    const fleet = o.kind === 'parcel' && (o.fleet === 'nekir' || (deal && places.some(pl => pl.owner_id === deal.provider.id && pl.delivers))) ? 'nekir' : 'open';
    const tr = { fleet, id: id('tr'), kind: o.kind, customer: ME, driver: null, vehicle: null, vehicle_class: o.vehicle_class,
      pickup_lat: o.pickup_lat, pickup_lng: o.pickup_lng, pickup_label: o.pickup_label || '', dropoff_lat: o.dropoff_lat, dropoff_lng: o.dropoff_lng,
      dropoff_label: o.dropoff_label || '', distance_km: km, fare: fareFor(o.vehicle_class, km), payment: o.payment || 'cash',
      deal_id: deal?.id ?? null, parcel_note: o.parcel_note || '', recipient_phone: o.recipient_phone || '', status: 'requested',
      requested_at: new Date().toISOString(), t0: Date.now(), simulated: true,
      pin: o.kind === 'ride' ? String(1000 + Math.floor(Math.random() * 9000)) : null,
      code: o.kind === 'parcel' && !deal ? String(100000 + Math.floor(Math.random() * 900000)) : null };
    trips.push(tr);
    return tr.id;
  },
  async getTrip(tid) { const tr = trips.find(x => x.id === tid); return tr ? tripView(tr) : null; },
  async activeTrip() { const tr = trips.find(x => x.customer.id === ME.id && ['requested', 'accepted', 'arrived', 'in_progress'].includes(advance(x).status)); return tr ? tripView(tr) : null; },
  async listTrips() { return trips.filter(x => x.customer.id === ME.id || x.driver?.id === ME.id).map(tripView).sort((a, b) => b.requested_at.localeCompare(a.requested_at)); },
  async tripPosition(tid) {
    const tr = trips.find(x => x.id === tid);
    if (!tr) return null;
    advance(tr);
    if (tr.driver?.id === ME.id) return driver.pos ? { ...driver.pos, display_name: ME.name, vehicle_class: tr.vehicle_class, updated_at: new Date().toISOString() } : null;
    const p = simPosition(tr);
    return p && { ...p, display_name: tr.driver?.name, vehicle_class: tr.vehicle_class, updated_at: new Date().toISOString() };
  },
  async cancelTrip(tid) {
    const tr = trips.find(x => x.id === tid) ?? fail('trip not found');
    advance(tr);
    if (tr.customer.id === ME.id) {
      if (!['requested', 'accepted', 'arrived'].includes(tr.status)) fail('this trip can no longer be cancelled');
      tr.status = 'cancelled'; tr.simulated = false; return 'cancelled';
    }
    if (tr.driver?.id === ME.id) { tr.status = 'requested'; tr.driver = null; driver.mode = 'online'; driver.trip_id = null; tr.simulated = false; return 'requested'; }
    fail('not your trip');
  },
  async rateTrip(tid, rating) {
    const tr = trips.find(x => x.id === tid) ?? fail('trip not found');
    if (advance(tr).status !== 'completed') fail('you can rate once the trip is complete');
    if (tr.customer.id === ME.id) { if (tr.customer_rating) fail('you have already rated this trip'); tr.customer_rating = rating; }
    else { if (tr.driver_rating) fail('you have already rated this trip'); tr.driver_rating = rating; }
    return true;
  },
  // driver side
  async myVehicles() { return myVehicles(); },
  async amCourier() { return !!ME.courier; },
  async addVehicle(v) {
    if (!v.plate || v.plate.length < 3) fail('plate number is too short');
    if (myVehicles().some(x => x.plate === v.plate)) fail('that plate is already registered');
    vehicles.push({ id: id('v'), owner_id: ME.id, ...v }); return true;
  },
  async driverState() { return driver.mode ? { mode: driver.mode, vehicle_id: driver.vehicle_id, trip_id: driver.trip_id } : null; },
  async goOnline(vid) {
    if (!['seller', 'organisation'].includes(ver().status === 'approved' ? ver().level : '')) fail('drivers need seller-level verification from their parish');
    if (!myVehicles().some(v => v.id === vid)) fail('that vehicle is not yours');
    driver = { mode: 'online', vehicle_id: vid, trip_id: null, pos: driver.pos ?? { lat: 9.0350, lng: 38.7550 } };
    return true;
  },
  async goOffline() { driver = { mode: null, vehicle_id: null, trip_id: null, pos: null }; return true; },
  async openTrips() {
    if (driver.mode !== 'online') return [];
    const cls = myVehicles().find(v => v.id === driver.vehicle_id)?.class;
    for (const r of SAMPLE_REQUESTS) {               // keep a few sample requests waiting
      if (trips.some(x => x.sample === r && x.status === 'requested')) continue;
      const from = { lat: r.from[0], lng: r.from[1] }, to = { lat: r.to[0], lng: r.to[1] }, km = roadKm(from, to);
      trips.push({ id: id('tr'), sample: r, kind: r.kind, customer: r.who, driver: null, vehicle: null, vehicle_class: cls,
        pickup_lat: from.lat, pickup_lng: from.lng, pickup_label: r.from[2], dropoff_lat: to.lat, dropoff_lng: to.lng, dropoff_label: r.to[2],
        distance_km: km, fare: fareFor(cls, km), payment: r.payment, deal_id: null, parcel_note: r.note ?? '', recipient_phone: '0911000010',
        status: 'requested', requested_at: new Date().toISOString(), simulated: false, fleet: r.fleet ?? 'open',
        pin: r.kind === 'ride' ? String(1000 + Math.floor(Math.random() * 9000)) : null,
        code: r.kind === 'parcel' ? String(100000 + Math.floor(Math.random() * 900000)) : null });
    }
    const here = driver.pos ?? { lat: 9.035, lng: 38.755 };
    return trips.filter(x => x.status === 'requested' && x.customer.id !== ME.id && x.sample)
      .map(x => ({ ...x, vehicle_class: cls, fare: fareFor(cls, x.distance_km), away_km: Math.round(roadKm(here, { lat: x.pickup_lat, lng: x.pickup_lng }) / 1.3 * 10) / 10 }));
  },
  async acceptTrip(tid) {
    if (driver.mode !== 'online') fail('go online first');
    const tr = trips.find(x => x.id === tid);
    if (!tr || tr.status !== 'requested') fail('someone else took this trip, or it expired');
    const v = myVehicles().find(x => x.id === driver.vehicle_id);
    Object.assign(tr, { status: 'accepted', driver: ME, vehicle: v, vehicle_class: v.class, fare: fareFor(v.class, tr.distance_km) });
    driver.mode = 'trip'; driver.trip_id = tid; return true;
  },
  async tripArrived(tid) { const tr = trips.find(x => x.id === tid); if (tr?.driver?.id !== ME.id || tr.status !== 'accepted') fail('this trip is not waiting for you to arrive'); tr.status = 'arrived'; return true; },
  async startTrip(tid, pin) {
    const tr = trips.find(x => x.id === tid);
    if (tr?.driver?.id !== ME.id || !['accepted', 'arrived'].includes(tr.status)) fail('this trip cannot start now');
    if (tr.kind === 'ride' && pin !== tr.pin) fail('wrong PIN — ask the rider for the 4-digit PIN');
    tr.status = 'in_progress'; return true;
  },
  async completeTrip(tid, code) {
    const tr = trips.find(x => x.id === tid);
    if (tr?.driver?.id !== ME.id || tr.status !== 'in_progress') fail('start the trip first');
    if (tr.kind === 'parcel' && tr.code && code !== tr.code) fail('wrong code — ask the recipient for the 6-digit code');
    tr.status = 'completed'; tr.completed_at = new Date().toISOString(); driver.mode = 'online'; driver.trip_id = null; return true;
  },
  async driverSummary() {
    const done = trips.filter(x => x.driver?.id === ME.id && x.status === 'completed');
    const sum = a => a.reduce((n, x) => n + x.fare, 0);
    return { trips_today: done.length, fares_today: sum(done), commission_owed: Math.round(sum(done.filter(x => x.payment === 'cash')) * 0.1 * 100) / 100 };
  },

  async mapPlaces({ category, mine } = {}) {
    let out = places.filter(p => { const o = person(p.owner_id); return p.owner_id === ME.id || !o || shown(o); });
    if (mine) out = out.filter(p => p.owner_id === ME.id);
    if (category) out = out.filter(p => p.category === category || catBySlug[p.category]?.parent === category);
    return out;
  },
  async mapChurches() {
    return PARISHES.filter(p => p.lat && p.active !== false).map(p => ({ id: p.id, name_am: p.am, name_en: p.en, city: p.city, lat: p.lat, lng: p.lng, is_active: true,
                                pickup_am: 'የሰንበት ት/ቤት ቢሮ', pickup_en: 'Sunday school office' }));
  },
  async liveVehicles() {
    const list = routes.filter(r => shown(r.who)).map((r, i) => ({ profile_id: r.who.id + '-v', mode: 'public', post_id: posts.find(p => p.category === r.category)?.id ?? null,
      title: r.title, category: r.category, display_name: r.who.name, speed_kmh: 22 + i * 7, updated_at: new Date().toISOString(),
      ...along(r.pts, 240 + i * 60, i * 50) }));
    if (driver.pos && driver.mode) list.push({ profile_id: ME.id + '-drv', mode: 'online', title: ME.name, display_name: ME.name,
      vehicle_class: myVehicles().find(v => v.id === driver.vehicle_id)?.class, ...driver.pos, updated_at: new Date().toISOString() });
    if (myPosition && this.sharing?.postId) {
      const p = posts.find(x => x.id === this.sharing.postId);
      list.push({ profile_id: ME.id, mode: 'public', post_id: p?.id, title: p?.title, category: p?.category, display_name: ME.name, ...myPosition });
    }
    return list;
  },
  async dealPosition(did) {
    const d = deals.find(x => x.id === did);
    if (!d || !['agreed', 'paid'].includes(d.status)) return null;
    if (d.provider.id === ME.id) return myPosition && this.sharing?.dealId === did ? { ...myPosition, display_name: ME.name, mode: 'deal' } : null;
    if (d.status !== 'paid') return null;
    // the sample seller drives from their shop to the church pickup point
    const from = places.find(p => p.owner_id === d.provider.id) ?? { lng: 38.7369, lat: 9.0336 };
    const to = PARISHES[0];
    return { ...along([[from.lng, from.lat], [38.7500, 9.0330], [to.lng, to.lat]], 180), display_name: d.provider.name, mode: 'deal',
             speed_kmh: 25, updated_at: new Date().toISOString() };
  },
  async savePlace(o) {
    if (ver().status !== 'approved') fail('get verified by your parish before adding a place');
    if (!(o.lat >= -90 && o.lat <= 90 && o.lng >= -180 && o.lng <= 180)) fail('choose the location on the map');
    if (!o.name) fail('a name is required');
    if (!o.phone || !/^\+?[0-9 ]{7,16}$/.test(o.phone)) fail('a contact phone number is required');
    const tg = (o.telegram || '').replace(/^@/, '');
    if (tg && !/^[A-Za-z0-9_]{4,32}$/.test(tg)) fail('telegram username is not valid');
    const fields = { name: o.name, kind: o.kind || 'business', category: o.category, lat: o.lat, lng: o.lng, address: o.address || '',
                     phone: o.phone.replace(/\s/g, ''), telegram: tg || null, about: o.about || '', delivers: !!o.delivers };
    const existing = o.page_id && places.find(p => p.id === o.page_id);
    if (existing) { if (existing.owner_id !== ME.id) fail('that place is not yours'); Object.assign(existing, fields); return existing.id; }
    const p = place(ME, fields); p.verified_level = ver().level; places.push(p); return p.id;
  },
  async startSharing({ mode, deal, post: pid }) {
    if (mode === 'deal') {
      const d = deals.find(x => x.id === deal);
      if (!d || d.provider.id !== ME.id) fail('only the person delivering can share their location');
    } else {
      const p = posts.find(x => x.id === pid);
      if (!p || p.author.id !== ME.id || !['delivery', 'transport'].includes(catBySlug[p.category].pack)) fail('only live delivery or transport offers can be shown on the map');
    }
    myPosition = null; return true;
  },
  async reportPosition(pos) { myPosition = { ...pos, updated_at: new Date().toISOString() }; if (driver.mode) driver.pos = { lat: pos.lat, lng: pos.lng }; return true; },
  async stopSharing() { myPosition = null; return true; },
  async me() { return { id: ME.id, name: ME.name, level: ver().status === 'approved' ? ver().level : null, parish: ME.parish, pendingVerification: ver().status === 'pending' || !!ver().upgrade,
    upgradeTo: ver().upgrade?.level ?? null, upgradeRefused: ver().upgradeRefused ?? null,
    refused: ver().status === 'rejected' ? ver().reason || true : null, admin: !!ME.admin, blocked: ME.blocked?.reason ?? null }; },
  async signIn() { return true; },
  async signOut() { return true; },
  async parishes() { return PARISHES.filter(p => p.active !== false); },

  async listPosts({ door, direction, category, q, authorId, limit = 40, filters = null, ids = null } = {}) {
    let out = posts.filter(p => p.author.id === ME.id || (p.status === 'live' && shown(p.author)));
    if (door) out = out.filter(p => catBySlug[p.category].door === door);
    if (direction) out = out.filter(p => p.direction === direction);
    if (category) out = out.filter(p => p.category === category || catBySlug[p.category].parent === category);
    if (authorId) out = out.filter(p => p.author.id === authorId);
    if (ids) out = posts.filter(p => ids.includes(p.id) && ['live', 'closed'].includes(p.status) && canSee(p));
    if (q) { const s = q.toLowerCase(); out = out.filter(p => (p.title + ' ' + p.body).toLowerCase().includes(s)); }
    out = out.sort((a, b) => (b.boosted - a.boosted) || b.created_at.localeCompare(a.created_at));
    return (filters ? applyFilters(out, filters) : out).slice(0, limit).map(view);
  },

  async getPost(pid) {
    const p = posts.find(x => x.id === pid);
    if (!p || !canSee(p)) return null;
    const v = view(p);
    v.saved = favorites().has(p.id);
    v.typical = priceRows.find(r => r.category === p.category) ?? null;
    if (v.mine) {
      v.threads = threads.filter(th => th.post.id === pid).map(th => {
        const rs = responses.filter(r => r.thread === th);
        const card = [...rs].reverse().find(r => r.type !== 'message' && r.sender.id !== ME.id);
        return { id: th.id, other: th.responder, card: card && { id: card.id, type: card.type, amount: card.amount, status: card.status }, last_at: th.last_at };
      });
    } else {
      v.myThread = threads.find(th => th.post.id === pid && th.responder.id === ME.id)?.id ?? null;
    }
    return v;
  },

  // photos: the demo keeps them in memory as object URLs
  async addPhoto(postId, blob) {
    const p = posts.find(x => x.id === postId) ?? fail('not found');
    if (p.author.id !== ME.id) fail('not yours');
    if (p.photos.length >= 6) fail('a post can have at most 6 photos');
    const url = demo.keepPhotos ? await asDataUrl(blob) : typeof URL !== 'undefined' && URL.createObjectURL && typeof Blob !== 'undefined' && blob instanceof Blob ? URL.createObjectURL(blob) : `demo-photo-${id('f')}`;
    p.photos.push({ url, path: url });
    return p.photos.length;
  },
  async removePhoto(postId, path) {
    const p = posts.find(x => x.id === postId) ?? fail('not found');
    if (p.author.id !== ME.id) fail('not yours');
    p.photos = p.photos.filter(ph => ph.path !== path);
  },
  async createPost(o) {
    const cat = catBySlug[o.category] ?? fail('unknown category');
    const kind = cat.kind, lvl = rank[ver().status === 'approved' ? ver().level : ''] ?? 0;
    const need = (kind === 'finance' && o.direction === 'offer') ? 3 : (o.direction === 'offer' && kind !== 'work') ? 2 : 1;
    if (lvl < need) fail('verification level too low to post this');
    if (!o.title || o.title.trim().length < 3) fail('title is too short');
    const p = post(ME, {
      category: o.category, direction: o.direction, title: o.title.trim(), body: o.body ?? '', h: 0,
      price_min: o.price_min ?? null, quantity: o.quantity ?? null, unit: o.unit || null, min_order: o.min_order ?? null,
      price_tiers: o.price_tiers ?? null, attrs: o.attrs ?? {}, mode: o.mode === 'rent' ? 'rent' : 'sell', sealed: !!o.sealed, closes_at: o.closes_at ?? null, city: o.city || 'Addis Ababa',
      slots: (o.slots ?? []).map(s => ({ id: id('s'), booked: 0, ...s })), status: rules.auto_approve_posts ? 'live' : 'pending_review',
    });
    posts.unshift(p);
    return p.id;
  },

  // ---- favourites and closing (Jiji-style) ----
  // deleting my account (as delete_my_account, 0020): refused while a deal is open; my posts come down, saved items go
  async forgetMe() {
    if (deals.some(d => [d.payer.id, d.provider.id].includes(ME.id) && ['agreed', 'paid', 'delivered', 'disputed'].includes(d.status))) fail('finish or cancel your open deals first');
    for (const p of posts) if (p.author.id === ME.id && ['draft', 'pending_review', 'live'].includes(p.status)) p.status = 'removed';
    favorites().clear();
    return true;
  },
  async favorites() { return this.listPosts({ ids: [...favorites()] }); },
  async favoriteIds() { return ME?.id ? [...favorites()] : []; },      // only the ids: the hearts on the cards
  async toggleFavorite(pid) { const f = favorites(); if (f.delete(pid)) return false; f.add(pid); return true; },
  // the author corrects a post (title, details, price, city). A lower price keeps the old one: "price reduced".
  async editPost(pid, o = {}) {
    const p = posts.find(x => x.id === pid);
    if (!p || p.author.id !== ME.id) fail('post not found or not yours');
    if (!['live', 'pending_review'].includes(p.status)) fail('only a live post can be changed');
    const title = String(o.title ?? '').trim(), body = String(o.body ?? '').trim(), price = o.price_min === '' || o.price_min == null ? null : Number(o.price_min);
    if (title.length < 3 || title.length > 140) fail('title is too short');
    if (body.length > 2000) fail('details are too long');
    if (price != null && !(price >= 0)) fail('price cannot be negative');
    const was = p.attrs?.was_price ?? p.price_min, attrs = { ...p.attrs, edited_at: new Date().toISOString() };
    if (p.price_min != null && price != null && price < p.price_min) attrs.was_price = was;
    else if (price == null || p.price_min == null || price >= was) delete attrs.was_price;
    Object.assign(p, { title, body, price_min: price, city: String(o.city ?? '').trim().slice(0, 60) || null, attrs });
    return true;
  },
  // back to the top of "latest", once a day
  async renewPost(pid) {
    const p = posts.find(x => x.id === pid);
    if (!p || p.author.id !== ME.id) fail('post not found or not yours');
    if (p.status !== 'live') fail('only a live post can be renewed');
    if (Date.now() - new Date(p.created_at) < 86400e3) fail('a post can be renewed once a day');
    p.created_at = new Date().toISOString(); p.attrs = { ...p.attrs, renewed: (p.attrs?.renewed ?? 0) + 1 };
    return true;
  },
  async markClosed(pid, reason) {
    const p = posts.find(x => x.id === pid);
    if (!p || p.author.id !== ME.id) fail('post not found or not yours');
    if (!['sold_here', 'sold_elsewhere', 'filled', 'not_available'].includes(reason)) fail('choose a reason');
    p.status = 'closed'; p.attrs = { ...p.attrs, closed_reason: reason }; return true;
  },

  async respond({ post: pid, thread: tid, type = 'message', amount = null, quantity = null, note = '', slot = null }) {
    const p = posts.find(x => x.id === pid) ?? fail('post not found');
    if (p.author.id !== ME.id && (p.status !== 'live' || !shown(p.author)) && !threads.some(x => x.post === p && x.responder.id === ME.id)) fail('this post is closed');
    let th;
    if (p.author.id === ME.id) {
      th = threads.find(x => x.id === tid) ?? fail('choose which conversation to reply in');
    } else {
      if (ver().status !== 'approved') fail('get verified by your parish before responding');
      th = addThread(p, ME);
    }
    if (type !== 'message' && p.author.id !== ME.id && type !== cardFor(p)) fail('wrong kind of response for this post');
    let amt = amount;
    if (slot) {
      const s = p.slots.find(x => x.id === slot) ?? fail('slot not found');
      if (s.booked + (quantity ?? 1) > s.capacity) fail('not enough places left');
      amt = amt ?? s.price * (quantity ?? 1);
    }
    addResponse(th, ME, { type, amount: amt, quantity, note, slot });
    // the demo counterpart answers a card so the flow can be followed end to end
    if (type !== 'message' && p.author.id !== ME.id && !p.sealed && p.kind !== 'finance') {
      const r = responses[responses.length - 1];
      setTimeout(() => { try { acceptInternal(r, p.author); } catch { /* ignore */ } }, 50);
    }
    return th.id;
  },

  async listThreads() {
    return threads.filter(th => [th.author.id, th.responder.id].includes(ME.id))
      .sort((a, b) => b.last_at.localeCompare(a.last_at))
      .map(th => {
        const rs = responses.filter(r => r.thread === th);
        const last = rs[rs.length - 1];
        return { id: th.id, post_id: th.post.id, post_title: th.post.title, other: other(th), last_at: th.last_at, i_author: th.author.id === ME.id,
                 last_text: last ? (last.note || (last.amount != null ? String(last.amount) : last.type)) : '',
                 last_type: last?.type ?? 'message', last_mine: last ? last.sender.id === ME.id : false,
                 open_cards: rs.filter(r => r.type !== 'message' && r.sender.id !== ME.id && r.status === 'sent').length };
      });
  },

  async getThread(tid) {
    const th = threads.find(x => x.id === tid);
    if (!th) return null;
    const iAmAuthor = th.author.id === ME.id;
    const sealedClosed = !th.post.sealed || (th.post.closes_at && new Date(th.post.closes_at) <= new Date());
    return {
      id: th.id, post: view(th.post), other: other(th), iAmAuthor,
      responses: responses.filter(r => r.thread === th && (r.sender.id === ME.id || r.type !== 'bid' || sealedClosed))
        .map(r => ({ id: r.id, mine: r.sender.id === ME.id, type: r.type, amount: r.amount, quantity: r.quantity,
                     note: r.note, status: r.status, created_at: r.created_at,
                     deal: deals.find(d => d.response === r)?.id ?? null })),
    };
  },

  async acceptResponse(rid) {
    const r = responses.find(x => x.id === rid) ?? fail('response not found');
    return acceptInternal(r, ME);
  },
  async declineResponse(rid) {
    const r = responses.find(x => x.id === rid) ?? fail('response not found');
    if (r.sender.id === ME.id) fail('only the recipient can do that');
    r.status = 'declined'; return true;
  },

  async listDeals() {
    return deals.filter(d => [d.payer.id, d.provider.id].includes(ME.id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at)).map(dealView);
  },
  async getDeal(did) {
    const d = deals.find(x => x.id === did && [x.payer.id, x.provider.id].includes(ME.id));
    if (!d) return null;
    const tr = trips.find(x => x.deal_id === did && ['requested', 'accepted', 'arrived', 'in_progress', 'completed'].includes(advance(x).status));
    return { ...dealView(d), trip: tr ? { id: tr.id, status: tr.status, vehicle_class: tr.vehicle_class } : null };
  },

  async pay(did) {
    const d = deals.find(x => x.id === did) ?? fail('deal not found');
    if (d.payer.id !== ME.id || d.payment_mode !== 'protected' || d.status !== 'agreed') fail('this deal is not awaiting payment');
    if (d.provider.blocked) fail('this seller is blocked, do not pay them');
    d.status = 'paid'; d.code = String(Math.floor(100000 + Math.random() * 900000));
    d.release_at = new Date(Date.now() + (rules.auto_release_days ?? 7) * 86400e3).toISOString();      // as escrow_holds.auto_release_at
    return { mode: 'demo' };
  },
  // either side, before payment: what accepting took is given back (as cancel_deal, 0018)
  async cancelDeal(did, reason = '') {
    const d = deals.find(x => x.id === did && [x.payer.id, x.provider.id].includes(ME.id)) ?? fail('deal not found');
    if (d.status !== 'agreed') fail('only a deal that is not paid yet can be cancelled');
    const p = d.post, qty = d.quantity ?? 1;
    d.status = 'cancelled'; d.cancelled_by = ME.id; d.cancel_reason = String(reason ?? '').trim().slice(0, 300) || null;
    if (d.response?.slot) { const sl = p.slots?.find(x => x.id === d.response.slot); if (sl) sl.booked = Math.max(0, sl.booked - qty); }
    if (p.kind === 'goods' && p.direction === 'offer' && p.mode === 'sell' && p.quantity != null) {
      if (p.status === 'closed' && p.quantity <= 0 && !p.attrs?.closed_reason) p.status = 'live';
      p.quantity += qty;
    }
    if (d.response?.status === 'accepted') d.response.status = 'withdrawn';
    return true;
  },
  async confirmReceipt(did) {
    const d = deals.find(x => x.id === did) ?? fail('deal not found');
    if (d.payer.id !== ME.id) fail('only the buyer can confirm receipt');
    if (d.payment_mode === 'protected' && d.status !== 'paid') fail('nothing to confirm yet');
    d.status = 'settled'; return true;                     // the demo pays out instantly
  },
  async handover(did, code) {
    const d = deals.find(x => x.id === did) ?? fail('deal not found');
    if (d.provider.id !== ME.id) fail('only the seller can record a handover');
    if (d.status !== 'paid') fail('this deal is not waiting for handover');
    if (code !== d.code) fail('wrong code');
    d.status = 'settled'; return true;
  },
  async openDispute(did, reason) {
    const d = deals.find(x => x.id === did) ?? fail('deal not found');
    if (d.status !== 'paid') fail('a dispute can be opened only while the payment is held');
    d.status = 'disputed'; d.dispute = { id: id('ds'), status: 'open', reason, opened_by: ME.id, created_at: new Date().toISOString() }; return true;
  },
  async review(did, rating, comment = '') {
    const d = deals.find(x => x.id === did) ?? fail('deal not found');
    if (![d.payer.id, d.provider.id].includes(ME.id)) fail('only the two sides of a deal can review it');
    if (d.status !== 'settled') fail('you can review once the deal is complete');
    if (reviewsBy[`${ME.id} ${did}`]) fail('you have already reviewed this deal');
    if (!(Number.isInteger(rating) && rating >= 1 && rating <= 5)) fail('choose 1 to 5');
    const other = d.payer.id === ME.id ? d.provider : d.payer;
    reviewsBy[`${ME.id} ${did}`] = { subject: other.id, rating, comment: String(comment ?? '').trim().slice(0, 500), role: d.payer.id === ME.id ? 'provider' : 'payer',
      by: ME.name, title: d.terms?.title ?? d.post?.title ?? '', at: new Date().toISOString() };
    // the person's stars now count this review too
    const n = other.reviews ?? 0;
    other.rating = Math.round((((other.rating ?? rating) * n) + rating) / (n + 1) * 10) / 10; other.reviews = n + 1;
    return true;
  },

  async prices() { return priceRows; },

  async getPage(pid) {
    const person = Object.values(people).find(x => x.id === pid);
    if (!person || (person.blocked && !ME.admin && person.id !== ME.id)) return null;
    const left = Object.values(reviewsBy).filter(r => r && typeof r === 'object' && r.subject === pid)
      .map(r => ({ rating: r.rating, comment: r.comment, role: r.role, by: r.by, title: r.title, at: r.at }));
    const sample = person.reviews && samplePeople.has(pid) ? [
      { rating: 5, comment: 'እንደተገለጸው ነው። በሰዓቱ አስረክቧል።', role: 'provider', by: 'ሰላም ገ.', at: ago(90) },
      { rating: 4, comment: 'ጥሩ ነው። ትንሽ ዘግይቷል።', role: 'provider', by: 'ዮናስ በ.', at: ago(300) },
      { rating: 5, comment: '', role: 'payer', by: 'ዳዊት ኃ.', at: ago(700) }].slice(0, person.reviews) : [];
    return { ...person, level: person.id === ME.id ? (await this.me()).level : person.level, joined: person.joined ?? ago(24 * 420),
             reply_h: person.reply_h ?? (person.deals > 20 ? 1 : person.deals > 5 ? 3 : null),
             posts: (await this.listPosts({ authorId: pid })),
             reviewList: [...left, ...sample].sort((a, b) => String(b.at).localeCompare(String(a.at))) };
  },

  async requestVerification({ parish, level, idType, idLast4 }) {
    if (!rank[level]) fail('choose a level');
    if (level !== 'member' && !(idLast4 && idLast4.length >= 4)) fail('an ID type and its last 4 characters are required for this level');
    const v = ver();
    if (v.status === 'pending' || v.upgrade) fail('your request is already waiting for a decision');
    if (v.status === 'approved') {                       // asking for more keeps the badge you have until an admin decides
      if (rank[level] <= rank[v.level]) fail('you are already verified at this level');
      v.upgrade = { level, parish: PARISHES.find(p => p.id === parish) ?? v.parish ?? P1, at: Date.now(), idType: idType ?? null, idLast4: String(idLast4 ?? '').slice(-4) || null };
      delete v.upgradeRefused;
      return true;
    }
    vers[ME.id] = { status: 'pending', level, parish: PARISHES.find(p => p.id === parish) ?? P1, at: Date.now(),
      idType: level === 'member' ? null : idType ?? null, idLast4: level === 'member' ? null : String(idLast4).slice(-4) };
    return true;
  },
};

const asDataUrl = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('photo not read')); r.readAsDataURL(blob); });

// ---------- whose turn it is, and what is kept between visits (used by auth-demo.js) ----------
const person = pid => Object.values(people).find(x => x.id === pid);
const samplePeople = new Set(Object.values(people).map(p => p.id));
const sampleOf = {};                                     // a sample post as it was, to see what changed
demo.takeSeat = p => {
  if (p && !person(p.id)) people[p.id] = { ...GUEST, joined: new Date().toISOString(), ...p };
  ME = p ? person(p.id) : GUEST;
  driver = { mode: null, vehicle_id: null, trip_id: null, pos: null }; myPosition = null; demo.sharing = null;
  return ME;
};
demo.dump = () => ({
  people: Object.values(people).filter(p => !samplePeople.has(p.id)),
  vers: Object.fromEntries(Object.entries(vers).filter(([k, v]) => (v.changed || !samplePeople.has(k)) && v.status !== 'none')),
  admin: demo.adminDump(),
  posts: posts.filter(p => !sampleOf[p.id]).map(p => ({ ...p, author: p.author.id })),
  touched: posts.filter(p => sampleOf[p.id] && sampleOf[p.id] !== [p.status, p.quantity].join()).map(p => ({ id: p.id, title: p.title, status: p.status, quantity: p.quantity, review_note: p.review_note ?? null })),
  threads: threads.map(h => ({ id: h.id, post: h.post.id, title: h.post.title, responder: h.responder.id, last_at: h.last_at })),
  responses: responses.map(r => ({ ...r, thread: r.thread.id, sender: r.sender.id })),
  deals: deals.map(d => ({ ...d, response: d.response.id, post: d.post.id, payer: d.payer.id, provider: d.provider.id })),
  saved: Object.fromEntries(Object.entries(saved).map(([k, v]) => [k, [...v]])), reviews: reviewsBy,
  vehicles: vehicles.filter(v => !['v-me', 'v-demo'].includes(v.id)), places: places.filter(p => !/^pl-\d{1,3}$/.test(p.id)),
});
// anything that points at something no longer there (a changed sample) is left out rather than shown broken
demo.restore = w => {
  if (!w || !Array.isArray(w.threads)) return;
  for (const p of w.people ?? []) if (!person(p.id)) people[p.id] = p;
  Object.assign(vers, w.vers);
  for (const [k, v] of Object.entries(w.vers ?? {})) { const p = person(k); if (p && v.changed) { p.level = v.status === 'approved' ? v.level : null; p.parish = v.parish ?? p.parish; } }
  for (const p of [...(w.posts ?? [])].reverse()) if (person(p.author) && catBySlug[p.category] && !posts.some(x => x.id === p.id)) posts.unshift({ ...p, author: person(p.author) });
  demo.adminRestoreEdits?.(w.admin);                      // an admin's edits, before the titles below are matched
  for (const c of w.touched ?? []) { const p = posts.find(x => x.id === c.id && x.title === c.title); if (p) { p.status = c.status; p.quantity = c.quantity; p.review_note = c.review_note ?? null; } }
  const th = w.threads.map(h => { const p = posts.find(x => x.id === h.post && x.title === h.title), who = person(h.responder); return p && who && { id: h.id, post: p, author: p.author, responder: who, last_at: h.last_at }; }).filter(Boolean);
  threads.push(...th.filter(h => !threads.some(x => x.id === h.id)));
  for (const r of w.responses ?? []) {
    const h = threads.find(x => x.id === r.thread), who = person(r.sender), had = responses.find(x => x.id === r.id);
    if (had) had.status = r.status; else if (h && who) { responses.push({ ...r, thread: h, sender: who }); if (r.created_at > h.last_at) h.last_at = r.created_at; }
  }
  for (const d of w.deals ?? []) { const was = deals.find(x => x.id === d.id); if (was) { was.status = d.status; was.dispute = d.dispute; continue; } const r = responses.find(x => x.id === d.response), p = posts.find(x => x.id === d.post); if (r && p && person(d.payer) && person(d.provider)) deals.push({ ...d, response: r, post: p, payer: person(d.payer), provider: person(d.provider) }); }
  for (const [k, v] of Object.entries(w.saved ?? {})) saved[k] = new Set(v);
  Object.assign(reviewsBy, w.reviews); vehicles.push(...(w.vehicles ?? [])); places.push(...(w.places ?? []));
  demo.adminRestore(w.admin);
};

function acceptInternal(r, actor) {
  if (r.type === 'message') fail('a plain message cannot be accepted');
  if (r.status !== 'sent') fail('this response is no longer open');
  if (r.sender.id === actor.id) fail('only the other party can accept');
  const th = r.thread, p = th.post;
  if (p.sealed && !(p.closes_at && new Date(p.closes_at) <= new Date())) fail('bids can be accepted only after bidding closes');
  const provider = p.direction === 'offer' ? th.author : th.responder;
  const payer = p.direction === 'offer' ? th.responder : th.author;
  const qty = r.quantity ?? 1;
  const amount = r.amount ?? (p.price_min != null ? p.price_min * qty : null);
  const mode = ['work', 'finance'].includes(p.kind) || !amount ? 'none' : amount > rules.protected_limit_etb ? 'direct' : 'protected';
  if (r.slot) {
    const s = p.slots.find(x => x.id === r.slot);
    if (s.booked + qty > s.capacity) fail('not enough places left');
    s.booked += qty;
  }
  if (p.kind === 'goods' && p.direction === 'offer' && p.mode === 'sell' && p.quantity != null) {
    if (p.quantity < qty) fail('not enough in stock');
    p.quantity -= qty; if (p.quantity <= 0) p.status = 'closed';
  }
  r.status = 'accepted';
  const d = { id: id('d'), response: r, post: p, payer, provider, kind: p.kind, amount, quantity: qty,
              platform_fee: mode === 'protected' ? Math.round(amount * rules.protected_fee_pct) / 100 : 0, payment_mode: mode,
              status: 'agreed', created_at: new Date().toISOString(), code: null, dispute: null };
  deals.push(d);
  return d.id;
}

function dealView(d) {
  const role = d.payer.id === ME.id ? 'payer' : 'provider';
  return { id: d.id, title: d.post.title, post_id: d.post.id, kind: d.kind, amount: d.amount, platform_fee: d.platform_fee,
           quantity: d.quantity, payment_mode: d.payment_mode, status: d.status, role,
           other: role === 'payer' ? d.provider : d.payer, code: role === 'payer' ? d.code : null,
           pickup: d.kind === 'goods' ? { am: 'የሰንበት ት/ቤት ቢሮ', en: 'Sunday school office' } : null,
           created_at: d.created_at, reviewed: !!reviewsBy[`${ME.id} ${d.id}`], dispute: d.dispute,
           release_at: d.status === 'paid' ? d.release_at ?? null : null, cancel_reason: d.cancel_reason ?? null, cancelled_by_me: d.cancelled_by === ME.id,
           nekir_delivery: places.some(pl => pl.owner_id === d.provider.id && pl.delivers) };
}

// books and e-learning (web/js/learn-demo.js)
extendDemo(demo, { posts, deals, people, get ME() { return ME; }, post, fail, id });
extendShopDemo(demo);
extendQateraDemo(demo);                      // Nekir Qatera: shared trucks between cities (web/js/qatera-demo.js)
extendGlobalDemo(demo);                      // Global Sales by Nekir: requests from abroad, offers and bids (web/js/global-demo.js)
extendEstateDemo(demo);                      // Nekir Real Estate: land of 500 m² or more, people gathered to build on it (web/js/estate-demo.js)
extendSitesDemo(demo);                       // Websites by Nekir: website orders, prices and reviews (web/js/sites-demo.js)
extendAdminDemo(demo, { posts, people, vers, deals, rules, get ME() { return ME; }, post, addThread, addResponse, id, ago, fail });
people.me.courier = people.dawit.courier = true;                      // on the Nekir delivery team, to show how it looks
demo.hides = pid => { const p = person(pid); return !!p && !shown(p); };
for (const p of posts) sampleOf[p.id] = [p.status, p.quantity].join();
seeded = true;
