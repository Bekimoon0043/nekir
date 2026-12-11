// What each kind of post asks for. A house needs bedrooms and area, a car needs year and mileage,
// a course needs a duration, a loan an interest rate. The new-post form shows the group that fits
// the chosen category; the answers are stored in posts.attrs.spec and shown on the post and its card.
// Pure strings and data: safe to use in tests.
import { esc, getLang } from './i18n.js?v=d2f97340b9';

const en = () => getLang() === 'en';
export const say = pair => (pair ? pair[en() ? 1 : 0] : '');

// option labels
const O = {
  sell: ['ለሽያጭ', 'For sale'], rent: ['ለኪራይ', 'For rent'],
  house: ['ቤት / ቪላ', 'House / villa'], apartment: ['አፓርታማ / ኮንዶሚኒየም', 'Apartment / condo'], land: ['መሬት', 'Land'],
  shop: ['ሱቅ / ቢሮ', 'Shop / office'], room: ['ክፍል', 'Single room'], warehouse: ['መጋዘን', 'Warehouse'],
  yes: ['አዎ', 'Yes'], no: ['የለም', 'No'],
  automatic: ['አውቶማቲክ', 'Automatic'], manual: ['ማንዋል', 'Manual'],
  petrol: ['ቤንዚን', 'Petrol'], diesel: ['ናፍጣ', 'Diesel'], electric: ['ኤሌክትሪክ', 'Electric'], hybrid: ['ሃይብሪድ', 'Hybrid'],
  inperson: ['በአካል', 'In person'], online: ['ኦንላይን', 'Online'], both: ['ሁለቱም', 'Both'],
  am: ['አማርኛ', 'Amharic'], en: ['እንግሊዝኛ', 'English'], gz: ['ግዕዝ', 'Ge\'ez'], om: ['አፋን ኦሮሞ', 'Afaan Oromoo'], ti: ['ትግርኛ', 'Tigrinya'], other: ['ሌላ', 'Other'],
  motorbike: ['ሞተር ሳይክል', 'Motorbike'], bajaj: ['ባጃጅ', 'Bajaj'], car: ['መኪና', 'Car'], minibus: ['ሚኒባስ', 'Minibus'], bus: ['አውቶቡስ', 'Bus'],
  pickup: ['ፒክአፕ', 'Pickup'], isuzu: ['አይሱዙ', 'Isuzu truck'], truck: ['ከባድ መኪና', 'Heavy truck'],
  construction: ['ግንባታ', 'Construction'], supply: ['የዕቃ አቅርቦት', 'Supply of goods'], consultancy: ['የማማከር አገልግሎት', 'Consultancy'],
  it: ['አይ.ቲ / ሶፍትዌር', 'IT / software'], maintenance: ['ጥገና', 'Maintenance'], servicesT: ['አገልግሎት', 'Services'],
  business: ['ለንግድ', 'Business'], personal: ['ለግል', 'Personal'], housing: ['ለቤት', 'Housing'], vehicle: ['ለመኪና', 'Vehicle'], farm: ['ለእርሻ', 'Farming'],
  daily: ['በየቀኑ', 'Every day'], weekdays: ['ከሰኞ–ዓርብ', 'Weekdays'], weekends: ['ቅዳሜ እና እሑድ', 'Weekends'], oncall: ['በጥሪ', 'On call'],
};

// [key, type, [am, en], options?, unit?]   types: text | number | pills | select
const F = (key, type, label, opts = null, unit = null) => ({ key, type, label, opts, unit });

export const GROUPS = {
  property: {
    title: ['የቤቱ / የቦታው ዝርዝር', 'About the property'], card: ['ptype', 'beds', 'area'],
    titlePh: ['ለምሳሌ፦ ባለ 2 መኝታ ኮንዶሚኒየም — ሰሚት', 'e.g. 2-bedroom condo — Summit'],
    fields: [
      F('mode', 'pills', ['ዓይነት', 'Listing'], ['sell', 'rent']),
      F('ptype', 'select', ['የንብረት ዓይነት', 'Property type'], ['house', 'apartment', 'room', 'shop', 'warehouse', 'land']),
      F('beds', 'number', ['መኝታ ክፍሎች', 'Bedrooms'], null, ['መኝታ', 'bed']),
      F('baths', 'number', ['መታጠቢያ ቤቶች', 'Bathrooms'], null, ['መታጠቢያ', 'bath']),
      F('area', 'number', ['ስፋት (ካሬ ሜትር)', 'Area (m²)'], null, ['ካሬ', 'm²']),
      F('floor', 'text', ['ፎቅ', 'Floor']),
      F('furnished', 'pills', ['ዕቃ የተሟላለት', 'Furnished'], ['yes', 'no']),
      F('area_name', 'text', ['ሰፈር', 'Neighbourhood']),
    ],
  },
  vehicle: {
    title: ['የመኪናው ዝርዝር', 'About the vehicle'], card: ['year', 'transmission', 'mileage'],
    titlePh: ['ለምሳሌ፦ Toyota Vitz 2008 — አውቶማቲክ', 'e.g. Toyota Vitz 2008 — automatic'],
    fields: [
      F('mode', 'pills', ['ዓይነት', 'Listing'], ['sell', 'rent']),
      F('make', 'text', ['ስሪት እና ሞዴል', 'Make and model']),
      F('year', 'number', ['የምርት ዓመት', 'Year']),
      F('mileage', 'number', ['የተጓዘው (ኪ.ሜ)', 'Mileage (km)'], null, ['ኪ.ሜ', 'km']),
      F('transmission', 'pills', ['ማርሽ', 'Gearbox'], ['automatic', 'manual']),
      F('fuel', 'pills', ['ነዳጅ', 'Fuel'], ['petrol', 'diesel', 'hybrid', 'electric']),
      F('color', 'text', ['ቀለም', 'Colour']),
      F('plate', 'text', ['የሰሌዳ ኮድ (ለምሳሌ፦ ኮድ 2)', 'Plate code (e.g. code 2)']),
    ],
  },
  goods: {
    title: ['የእቃው ዝርዝር', 'About the item'], card: ['brand'],
    fields: [
      F('brand', 'text', ['ብራንድ / ሞዴል', 'Brand / model']),
      F('warranty', 'pills', ['ዋስትና አለው', 'Warranty'], ['yes', 'no']),
      F('delivery', 'pills', ['ማድረስ ይቻላል', 'Can deliver'], ['yes', 'no']),
    ],
  },
  wholesale: {
    title: ['የጅምላ ዝርዝር', 'Wholesale details'], card: ['origin'],
    titlePh: ['ለምሳሌ፦ ጤፍ ነጭ — ማኛ', 'e.g. White teff — magna'],
    fields: [
      F('origin', 'text', ['መነሻ / አምራች', 'Origin / producer']),
      F('packaging', 'text', ['አስተሻሸግ (ለምሳሌ፦ 100 ኪሎ ከረጢት)', 'Packaging (e.g. 100 kg sack)']),
      F('delivery', 'pills', ['ማድረስ ይቻላል', 'Can deliver'], ['yes', 'no']),
    ],
  },
  service: {
    title: ['የአገልግሎቱ ዝርዝር', 'About the service'], card: ['years', 'area_name'], price: 'rate', per: true,
    titlePh: ['ለምሳሌ፦ ኤሌክትሪሽያን — የቤት እና የሕንጻ ሥራ', 'e.g. Electrician — homes and buildings'],
    fields: [
      F('years', 'number', ['የሥራ ልምድ (ዓመት)', 'Experience (years)'], null, ['ዓመት ልምድ', 'yrs experience']),
      F('area_name', 'text', ['የሚሠሩበት አካባቢ', 'Area you cover']),
      F('available', 'select', ['የሚገኙበት ጊዜ', 'Availability'], ['daily', 'weekdays', 'weekends', 'oncall']),
      F('tools', 'pills', ['የራስ መሣሪያ አለ', 'Own tools'], ['yes', 'no']),
    ],
  },
  transport: {
    title: ['የትራንስፖርቱ ዝርዝር', 'About the transport'], card: ['vtype', 'load'], price: 'rate', per: true,
    titlePh: ['ለምሳሌ፦ ሞተር ዴሊቨሪ — አዲስ አበባ ውስጥ', 'e.g. Motorbike delivery — within Addis Ababa'],
    fields: [
      F('vtype', 'select', ['የተሽከርካሪ ዓይነት', 'Vehicle type'], ['motorbike', 'bajaj', 'car', 'pickup', 'isuzu', 'truck']),
      F('load', 'number', ['የጭነት አቅም (ኪ.ግ)', 'Load (kg)'], null, ['ኪ.ግ', 'kg']),
      F('area_name', 'text', ['የሚሸፍነው አካባቢ', 'Area covered']),
    ],
  },
  venue: {
    title: ['የቦታው ዝርዝር', 'About the place'], card: ['hours'],
    titlePh: ['ለምሳሌ፦ የጾም ምግብ ቤት — ቦሌ', 'e.g. Fasting food restaurant — Bole'],
    fields: [
      F('hours', 'text', ['የሥራ ሰዓት (ለምሳሌ፦ 2:00–4:00 ማታ)', 'Opening hours']),
      F('address', 'text', ['አድራሻ / ምልክት', 'Address / landmark']),
      F('fasting', 'pills', ['የጾም ምግብ / አገልግሎት', 'Fasting menu'], ['yes', 'no']),
    ],
  },
  lodging: {
    title: ['የማደሪያው ዝርዝር', 'About the lodging'], card: ['rooms', 'guests'], price: 'pricePerNight',
    titlePh: ['ለምሳሌ፦ ንጹህ አልጋ ቤት — ላሊበላ', 'e.g. Clean guest house — Lalibela'],
    fields: [
      F('rooms', 'number', ['የክፍሎች ብዛት', 'Rooms'], null, ['ክፍል', 'rooms']),
      F('guests', 'number', ['በአንድ ክፍል ስንት ሰው', 'Guests per room'], null, ['ሰው', 'guests']),
      F('address', 'text', ['አድራሻ / ምልክት', 'Address / landmark']),
      F('breakfast', 'pills', ['ቁርስ ተካቷል', 'Breakfast included'], ['yes', 'no']),
    ],
  },
  trip: {
    title: ['የጉዞው ዝርዝር', 'About the trip'], card: ['from', 'to', 'days'], price: 'pricePerPerson',
    titlePh: ['ለምሳሌ፦ የላሊበላ ጉዞ — 4 ቀን', 'e.g. Lalibela pilgrimage — 4 days'],
    fields: [
      F('from', 'text', ['መነሻ', 'From']),
      F('to', 'text', ['መድረሻ', 'To']),
      F('days', 'number', ['ስንት ቀን', 'Days'], null, ['ቀን', 'days']),
      F('vtype', 'select', ['መጓጓዣ', 'Transport'], ['minibus', 'bus', 'car']),
      F('includes', 'text', ['የተካተተ (ምግብ፣ ማደሪያ…)', 'Included (food, lodging…)']),
    ],
  },
  course: {
    title: ['የትምህርቱ ዝርዝር', 'About the course'], card: ['format', 'duration'], price: 'fee',
    titlePh: ['ለምሳሌ፦ የልስን ሥራ ሥልጠና — 4 ሳምንት', 'e.g. Plastering course — 4 weeks'],
    fields: [
      F('format', 'pills', ['አሰጣጥ', 'How it is taught'], ['inperson', 'online', 'both']),
      F('duration', 'text', ['ርዝመት (ለምሳሌ፦ 4 ሳምንት)', 'Length (e.g. 4 weeks)']),
      F('language', 'select', ['ቋንቋ', 'Language'], ['am', 'en', 'om', 'ti', 'other']),
      F('certificate', 'pills', ['የምስክር ወረቀት', 'Certificate'], ['yes', 'no']),
    ],
  },
  book: {
    title: ['የመጽሐፉ ዝርዝር', 'About the book'], card: ['author', 'pages'],
    titlePh: ['ለምሳሌ፦ የሱቅ ሂሳብ መዝገብ — አጭር መመሪያ', 'e.g. Shop bookkeeping — a short guide'],
    fields: [
      F('author', 'text', ['ደራሲ', 'Author']),
      F('language', 'select', ['ቋንቋ', 'Language'], ['am', 'en', 'gz', 'om', 'ti', 'other']),
      F('pages', 'number', ['የገጽ ብዛት', 'Pages'], null, ['ገጽ', 'pages']),
      F('year', 'text', ['የታተመበት ዓመት', 'Year published']),
    ],
  },
  tender_car: {
    title: ['የመኪና ጨረታው ዝርዝር', 'About the car tender'], card: ['make', 'year', 'floor_price'], noPrice: true,
    titlePh: ['ለምሳሌ፦ የያገለገሉ 3 ተሽከርካሪዎች ጨረታ', 'e.g. Tender for 3 used vehicles'],
    fields: [
      F('ref', 'text', ['የጨረታ ቁጥር', 'Tender number']),
      F('org', 'text', ['ጨረታውን ያወጣው ድርጅት', 'Organisation selling']),
      F('make', 'text', ['ስሪት እና ሞዴል', 'Make and model']),
      F('year', 'number', ['የምርት ዓመት', 'Year']),
      F('lots', 'number', ['የተሽከርካሪዎች ብዛት', 'Number of vehicles'], null, ['ተሽከርካሪ', 'vehicles']),
      F('mileage', 'number', ['የተጓዘው (ኪ.ሜ)', 'Mileage (km)'], null, ['ኪ.ሜ', 'km']),
      F('floor_price', 'number', ['መነሻ ዋጋ (ብር)', 'Starting price (ETB)'], null, ['ብር መነሻ', 'ETB start']),
      F('cpo', 'number', ['የጨረታ ማስከበሪያ / ሲፒኦ (ብር)', 'Bid bond / CPO (ETB)'], null, ['ብር', 'ETB']),
      F('transmission', 'pills', ['ማርሽ', 'Gearbox'], ['automatic', 'manual']),
      F('fuel', 'pills', ['ነዳጅ', 'Fuel'], ['petrol', 'diesel', 'hybrid', 'electric']),
      F('plate', 'text', ['የሰሌዳ ኮድ', 'Plate code']),
      F('viewing', 'text', ['መኪናውን የሚመለከቱበት ቦታ እና ሰዓት', 'Where and when to inspect']),
      F('submit_at', 'text', ['ሰነድ የሚገባበት ቦታ', 'Where to hand in the bid']),
    ],
  },
  tender_project: {
    title: ['የፕሮጀክት ጨረታው ዝርዝር', 'About the project tender'], card: ['ttype', 'org'], noPrice: true,
    titlePh: ['ለምሳሌ፦ የቢሮ ሕንጻ እድሳት ሥራ ጨረታ', 'e.g. Tender for office building renovation'],
    fields: [
      F('ref', 'text', ['የጨረታ ቁጥር', 'Tender number']),
      F('org', 'text', ['ጨረታውን ያወጣው ድርጅት', 'Procuring organisation']),
      F('ttype', 'select', ['የጨረታ ዓይነት', 'Kind of tender'], ['construction', 'supply', 'consultancy', 'it', 'maintenance', 'servicesT']),
      F('doc_price', 'number', ['የጨረታ ሰነድ ዋጋ (ብር)', 'Bid document price (ETB)'], null, ['ብር', 'ETB']),
      F('cpo', 'number', ['የጨረታ ማስከበሪያ / ሲፒኦ (ብር)', 'Bid security / CPO (ETB)'], null, ['ብር', 'ETB']),
      F('budget', 'number', ['የተገመተ በጀት (ብር፣ አማራጭ)', 'Estimated budget (ETB, optional)'], null, ['ብር', 'ETB']),
      F('license', 'text', ['የሚፈለግ ፈቃድ / ደረጃ', 'Licence or grade required']),
      F('opening', 'text', ['ጨረታው የሚከፈትበት ቀን እና ቦታ', 'Bid opening date and place']),
      F('submit_at', 'text', ['ሰነድ የሚገባበት ቦታ', 'Where to hand in the bid']),
    ],
  },
  finance: {
    title: ['የብድሩ / አገልግሎቱ ዝርዝር', 'About the loan or service'], card: ['purpose', 'rate'], noPrice: true,
    titlePh: ['ለምሳሌ፦ ለአነስተኛ ንግድ ብድር', 'e.g. Small business loan'],
    fields: [
      F('purpose', 'select', ['ዓላማ', 'Purpose'], ['business', 'personal', 'housing', 'vehicle', 'farm']),
      F('min_amount', 'number', ['ዝቅተኛ መጠን (ብር)', 'Smallest amount (ETB)']),
      F('max_amount', 'number', ['ከፍተኛ መጠን (ብር)', 'Largest amount (ETB)']),
      F('rate', 'number', ['ወለድ በዓመት (%)', 'Interest per year (%)'], null, ['% በዓመት', '% a year']),
      F('term', 'number', ['የመክፈያ ጊዜ (ወር)', 'Repayment (months)'], null, ['ወር', 'months']),
    ],
  },
};

// which group a category uses ('' = none: jobs have their own block)
export function groupFor(cat) {
  if (!cat) return '';
  if (cat.slug === 'tender-vehicles') return 'tender_car';
  if (cat.slug === 'tender-projects') return 'tender_project';
  if (cat.slug === 'property') return 'property';
  if (cat.slug === 'vehicles') return 'vehicle';
  if (cat.pack === 'library') return 'book';
  if (cat.pack === 'goods') return 'goods';
  if (cat.pack === 'wholesale') return 'wholesale';
  if (cat.pack === 'finance') return 'finance';
  if (cat.pack === 'courses') return 'course';
  if (cat.pack === 'trips' || cat.slug === 'passenger-transport') return 'trip';
  if (cat.slug === 'lodging') return 'lodging';
  if (cat.pack === 'places') return 'venue';
  if (cat.pack === 'delivery' || cat.pack === 'transport') return 'transport';
  if (cat.pack === 'jobs') return '';
  if (cat.kind === 'service') return 'service';
  return '';
}

// ---------- the form ----------
const input = (g, f, v = '') => {
  const name = `s_${g}_${f.key}`, lab = esc(say(f.label));
  if (f.type === 'pills') {
    return `<div class="stack" style="gap:6px"><span class="small muted">${lab}</span><div class="pills" role="radiogroup" aria-label="${lab}">${f.opts.map((o, i) =>
      `<label><input type="radio" name="${name}" value="${o}" ${v === o || (f.key === 'mode' && !v && i === 0) ? 'checked' : ''}><span>${esc(say(O[o]))}</span></label>`).join('')}</div></div>`;
  }
  if (f.type === 'select') {
    return `<label>${lab}<select name="${name}"><option value="">—</option>${f.opts.map(o => `<option value="${o}" ${v === o ? 'selected' : ''}>${esc(say(O[o]))}</option>`).join('')}</select></label>`;
  }
  return `<label>${lab}<input name="${name}" type="${f.type === 'number' ? 'number' : 'text'}" ${f.type === 'number' ? 'min="0" step="any" inputmode="decimal"' : 'maxlength="80"'} value="${esc(v)}"></label>`;
};

// every group is in the page; only the one for the chosen category is shown (main.js switches them)
export function specFields(cat) {
  const active = groupFor(cat);
  return Object.entries(GROUPS).map(([g, def]) => {
    const short = def.fields.filter(f => f.type === 'number' || f.type === 'select'), rest = def.fields.filter(f => !short.includes(f));
    const pillsFirst = rest.filter(f => f.type === 'pills'), texts = rest.filter(f => f.type === 'text');
    return `<fieldset class="card flat stack spec-box" data-spec="${g}" ${g === active ? '' : 'hidden'}>
      <legend class="small"><b>${esc(say(def.title))}</b></legend>
      ${pillsFirst.filter(f => f.key === 'mode').map(f => input(g, f)).join('')}
      <div class="spec-grid">${short.map(f => input(g, f)).join('')}</div>
      ${texts.map(f => input(g, f)).join('')}
      ${pillsFirst.filter(f => f.key !== 'mode').map(f => input(g, f)).join('')}
    </fieldset>`;
  }).join('');
}

// reads the visible group from the form: { spec: {...}, mode? } or null
export function specAttrs(form, cat) {
  const g = groupFor(cat), def = GROUPS[g];
  if (!def) return null;
  const spec = {}; let mode = null;
  for (const f of def.fields) {
    const el = form.elements?.[`s_${g}_${f.key}`] ?? form[`s_${g}_${f.key}`];
    let v = String(el?.value ?? '').trim();
    if (!v) continue;
    if (f.opts && !f.opts.includes(v)) continue;
    if (f.key === 'mode') { mode = v; continue; }
    spec[f.key] = f.type === 'number' ? Number(v) : v.slice(0, 80);
    if (f.type === 'number' && !Number.isFinite(spec[f.key])) delete spec[f.key];
  }
  return { spec, mode };
}

// ---------- showing it ----------
const shown = (f, v) => {
  if (v == null || v === '') return '';
  if (f.opts) return say(O[v]) || '';
  if (f.key === 'year') return String(v);
  if (f.type === 'number') return Number(v).toLocaleString('en-US');
  return String(v);
};
const defOf = p => GROUPS[p?.attrs?.spec_group] ?? null;

// the facts table on a post page
export function specTable(p) {
  const def = defOf(p), spec = p?.attrs?.spec;
  if (!def || !spec) return '';
  const rows = def.fields.filter(f => f.key !== 'mode' && spec[f.key] != null && spec[f.key] !== '').map(f =>
    `<div><dt>${esc(say(f.label).replace(/\s*\(.*\)$/, ''))}</dt><dd>${esc(shown(f, spec[f.key]))}${f.type === 'number' && f.unit && !/%/.test(say(f.unit)) && !['years', 'beds', 'baths', 'rooms', 'guests', 'days', 'pages', 'lots'].includes(f.key) ? ' ' + esc(say(f.unit)) : ''}</dd></div>`);
  return rows.length ? `<section class="card flat stack"><h3>${esc(say(def.title))}</h3><dl class="spec-list">${rows.join('')}</dl></section>` : '';
}

// one short line for a listing card: "Apartment / condo · 2 bed · 75 m²"
export function specLine(p) {
  const def = defOf(p), spec = p?.attrs?.spec;
  if (!def || !spec) return '';
  const by = Object.fromEntries(def.fields.map(f => [f.key, f]));
  if (def === GROUPS.trip && spec.from && spec.to) {
    return [`${spec.from} → ${spec.to}`, spec.days ? `${shown(by.days, spec.days)} ${say(by.days.unit)}` : ''].filter(Boolean).join(' · ');
  }
  return def.card.map(k => { const f = by[k], v = spec[k]; if (v == null || v === '') return ''; const s = shown(f, v); return f.unit ? `${s} ${say(f.unit)}` : s; })
    .filter(Boolean).join(' · ');
}
