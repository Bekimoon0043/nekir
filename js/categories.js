// Single source of truth for doors, categories and parishes.
// tools/gen-seed.mjs turns this into supabase/seed.sql, and the web app reads it directly.

export const DOORS = [
  { id: 'market',   am: 'ገበያ',        en: 'Market',           hint_am: 'እቃ፣ ቤት፣ መኪና',            hint_en: 'Goods, houses, cars' },
  { id: 'work',     am: 'ሥራ',         en: 'Work',             hint_am: 'ሥራ፣ ሠራተኛ፣ የእጅ ሙያ',      hint_en: 'Jobs, workers, trades' },
  { id: 'supply',   am: 'ጅምላ',        en: 'Supply',           hint_am: 'አከፋፋይ እና ቸርቻሪ',          hint_en: 'Wholesalers and retailers' },
  { id: 'places',   am: 'ቦታ እና ጉዞ',   en: 'Places & Trips',   hint_am: 'አልጋ፣ ምግብ፣ ፀጉር ቤት፣ ጉዞ',  hint_en: 'Lodging, food, salons, trips' },
  { id: 'learn',    am: 'ትምህርት',      en: 'Learn',            hint_am: 'ኮርሶች እና ተማሪዎች',         hint_en: 'Courses and students' },
  { id: 'services', am: 'አገልግሎት',     en: 'Services',         hint_am: 'ዴሊቨሪ፣ ትራንስፖርት፣ ማስታወቂያ፣ ብድር', hint_en: 'Delivery, transport, ads, finance' },
  { id: 'tender',   am: 'ጨረታ',         en: 'Bids & Tenders',   hint_am: 'የመኪና ጨረታ፣ የፕሮጀክት ጨረታ ሰነድ',   hint_en: 'Car tenders, project bid documents' },
];

// card: the structured response people send to a post in this category
// [slug, parent, door, pack, kind, name_am, name_en]
const C = [
  ['goods',              null,       'market',   'goods',       'goods',   'እቃዎች',               'Goods'],
  ['goods-construction', 'goods',    'market',   'goods',       'goods',   'የግንባታ እቃዎች',        'Construction materials'],
  ['goods-clothing',     'goods',    'market',   'goods',       'goods',   'ልብስ',                'Clothing'],
  ['goods-cosmetics',    'goods',    'market',   'goods',       'goods',   'ኮስሜቲክስ',            'Cosmetics'],
  ['goods-electronics',  'goods',    'market',   'goods',       'goods',   'ኤሌክትሮኒክስ',          'Electronics'],
  ['goods-church',       'goods',    'market',   'goods',       'goods',   'የቤተ ክርስቲያን መገልገያ',  'Church supplies'],
  ['property',           null,       'market',   'property',    'goods',   'ቤት እና መሬት',         'Houses and land'],
  ['vehicles',           null,       'market',   'property',    'goods',   'መኪና',                'Cars'],

  ['jobs',               null,       'work',     'jobs',        'work',    'ሥራ እና ሠራተኛ',        'Jobs and workers'],
  ['job-employment',     'jobs',     'work',     'jobs',        'work',    'ቋሚ እና ኮንትራት ሥራ',    'Employment'],
  ['job-freelance',      'jobs',     'work',     'jobs',        'work',    'ፍሪላንስ',             'Freelance'],
  ['job-consultant',     'jobs',     'work',     'jobs',        'service', 'አማካሪ',               'Consultants'],
  ['trades',             null,       'work',     'trades',      'service', 'የእጅ ሙያ',            'Skilled trades'],
  ['trade-electrician',  'trades',   'work',     'trades',      'service', 'ኤሌክትሪሽያን',          'Electrician'],
  ['trade-plumber',      'trades',   'work',     'trades',      'service', 'ቧንቧ ሠራተኛ',          'Plumber'],
  ['trade-mason',        'trades',   'work',     'trades',      'service', 'ግንበኛ',               'Mason'],
  ['trade-plasterer',    'trades',   'work',     'trades',      'service', 'ልስን ሠራተኛ',          'Plasterer'],
  ['trade-steelfixer',   'trades',   'work',     'trades',      'service', 'ፌራዮ',                'Steel fixer'],
  ['agents',             null,       'work',     'agents',      'service', 'ወኪል',                'Agents'],

  ['wholesale',              null,        'supply', 'wholesale', 'goods', 'ጅምላ',               'Wholesale'],
  ['wholesale-food',         'wholesale', 'supply', 'wholesale', 'goods', 'ምግብ እና እህል',       'Food and grain'],
  ['wholesale-construction', 'wholesale', 'supply', 'wholesale', 'goods', 'የግንባታ እቃዎች',      'Construction materials'],
  ['wholesale-clothing',     'wholesale', 'supply', 'wholesale', 'goods', 'ልብስ እና ጨርቃ ጨርቅ',  'Clothing and textiles'],
  ['wholesale-church',       'wholesale', 'supply', 'wholesale', 'goods', 'የቤተ ክርስቲያን መገልገያ', 'Church supplies'],

  ['lodging',            null,       'places',   'places',      'booking', 'አልጋ ቤት',            'Lodging'],
  ['restaurants',        null,       'places',   'places',      'booking', 'ምግብ ቤት',            'Restaurants'],
  ['salons',             null,       'places',   'places',      'booking', 'ፀጉር ቤት',            'Hair salons and barbers'],
  ['trips',              null,       'places',   'trips',       'booking', 'መንፈሳዊ ጉዞ',          'Pilgrimages and trips'],
  ['passenger-transport',null,       'places',   'transport',   'booking', 'የመንገደኛ ትራንስፖርት',   'Passenger transport'],

  ['courses',            null,       'learn',    'courses',     'booking', 'ኮርሶች',               'Courses'],
  ['course-church',      'courses',  'learn',    'courses',     'booking', 'የኦርቶዶክስ ትምህርት',     'Orthodox teaching'],
  ['course-vocational',  'courses',  'learn',    'courses',     'booking', 'የሙያ ሥልጠና',          'Vocational training'],
  ['course-language',    'courses',  'learn',    'courses',     'booking', 'ቋንቋ',                'Languages'],
  ['elearning',          'courses',  'learn',    'courses',     'booking', 'የኦንላይን ትምህርት',      'Online courses (e-learning)'],
  ['books',              'courses',  'learn',    'library',     'goods',   'መጻሕፍት እና PDF',      'Books and PDFs'],

  // Bids and tenders (ጨረታ): always sealed bids with a closing date; a tender document (PDF) can be attached
  ['tender-vehicles',    null,       'tender',   'tender',      'goods',   'የያገለገለ መኪና ጨረታ',   'Used car tender'],
  ['tender-projects',    null,       'tender',   'tender',      'service', 'የፕሮጀክት ጨረታ ሰነድ',    'Project bid document'],

  ['delivery',           null,       'services', 'delivery',    'service', 'ዴሊቨሪ',              'Delivery'],
  ['freight',            null,       'services', 'transport',   'service', 'የጭነት ትራንስፖርት',     'Freight transport'],
  ['advertising',        null,       'services', 'advertising', 'service', 'ማስታወቂያ',            'Advertising and promoters'],
  ['microfinance',       null,       'services', 'finance',     'finance', 'ማይክሮፋይናንስ',        'Microfinance'],
  ['banks',              null,       'services', 'finance',     'finance', 'ባንክ',                'Banks'],
];

// Sections that are announced but not open yet.
export const SOON = new Set(['course-church']);

export const CATEGORIES = C.map(([slug, parent, door, pack, kind, am, en], i) =>
  ({ slug, parent, door, pack, kind, am, en, sort: i, enabled: !SOON.has(slug) }));

export const catBySlug = Object.fromEntries(CATEGORIES.map(c => [c.slug, c]));

// Which response card a post takes, from its direction and kind.
export function cardFor(post) {
  if (post.sealed) return 'bid';
  if (post.kind === 'work' && post.direction === 'request') return 'application';
  if (post.kind === 'finance') return 'application';
  if (post.kind === 'booking' && post.direction === 'offer') return 'booking_request';
  if (post.direction === 'request') return 'quote';
  return 'price_offer';
}

// Pilot parishes (placeholders — replace with the parishes that actually sign on).
export const PARISHES = [
  { id: '00000000-0000-4000-8000-000000000001', am: 'ቅድስት ሥላሴ ካቴድራል', en: 'Holy Trinity Cathedral', city: 'Addis Ababa', lat: 9.0306, lng: 38.7636 },
  { id: '00000000-0000-4000-8000-000000000002', am: 'ቦሌ መድኃኔዓለም',     en: 'Bole Medhane Alem',       city: 'Addis Ababa', lat: 8.9950, lng: 38.7870 },
  { id: '00000000-0000-4000-8000-000000000003', am: 'ቅዱስ ጊዮርጊስ',       en: 'St George',               city: 'Addis Ababa', lat: 9.0370, lng: 38.7520 },
];
