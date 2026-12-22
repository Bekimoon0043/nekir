// Ethiopian (Ge'ez) calendar, feasts and fasts.
// Conversion uses Julian Day Numbers; Easter (ፋሲካ) uses the Julian computus, which the
// Ethiopian Orthodox Tewahedo Church shares with the Eastern Orthodox churches.
// The fast rules below are the common ones. They should be checked by a priest before launch,
// and parish-specific observances are not covered.

const ETH_EPOCH = 1723856;          // Amete Mihret era offset (Meskerem 1, year 1 = JDN 1724221)

export const MONTHS_AM = ['መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜን'];
export const MONTHS_EN = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];
export const DAYS_AM = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
export const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const gregToJdn = (y, m, d) => {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
};
const jdnToGreg = jdn => {
  const a = jdn + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
  const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
  return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 };
};
export const ethToJdn = (y, m, d) => ETH_EPOCH + 365 + 365 * (y - 1) + Math.floor(y / 4) + 30 * m + d - 31;
export function jdnToEth(jdn) {
  const r = (jdn - ETH_EPOCH) % 1461, n = (r % 365) + 365 * Math.floor(r / 1460);
  return { y: 4 * Math.floor((jdn - ETH_EPOCH) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460), m: Math.floor(n / 30) + 1, d: (n % 30) + 1 };
}
// Local calendar date of a JS Date (Addis Ababa is UTC+3; we use the device's local date).
const jdnOf = date => gregToJdn(date.getFullYear(), date.getMonth() + 1, date.getDate());
export const toEthiopian = (date = new Date()) => ({ ...jdnToEth(jdnOf(date)), wd: date.getDay() });

// Orthodox Easter (Gregorian date) — Meeus' Julian algorithm, +13 days (valid 1900–2099).
export function easterJdn(gregYear) {
  const a = gregYear % 4, b = gregYear % 7, c = gregYear % 19;
  const d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
  return gregToJdn(gregYear, month, day) + 13;
}
export const easterDate = y => { const g = jdnToGreg(easterJdn(y)); return `${g.y}-${String(g.m).padStart(2, '0')}-${String(g.d).padStart(2, '0')}`; };

const FEASTS = [   // fixed, in the Ethiopian calendar
  { m: 1, d: 1,  am: 'እንቁጣጣሽ (ዘመን መለወጫ)', en: 'Enkutatash (New Year)' },
  { m: 1, d: 17, am: 'መስቀል', en: 'Meskel' },
  { m: 5, d: 11, am: 'ጥምቀት', en: 'Timket (Epiphany)' },
  { m: 5, d: 12, am: 'ቃና ዘገሊላ', en: 'Qana ZeGelila' },
  { m: 11, d: 5, am: 'ጴጥሮስ ወጳውሎስ', en: 'Peter and Paul' },
  { m: 12, d: 16, am: 'ፍልሰታ ለማርያም', en: 'Filseta (Assumption)' },
];

// Everything the app needs to know about one day.
export function dayInfo(date = new Date()) {
  const jdn = jdnOf(date), e = jdnToEth(jdn), wd = date.getDay();
  const gy = date.getFullYear();
  const easter = easterJdn(gy);
  const since = jdn - easter;                                     // days after Easter (negative = before)
  const feasts = FEASTS.filter(f => f.m === e.m && f.d === e.d).map(f => ({ am: f.am, en: f.en }));
  // Genna is 7 January (Gregorian): Tahsas 29, or Tahsas 28 in the year after a leap year
  if (date.getMonth() === 0 && date.getDate() === 7) feasts.push({ am: 'ገና (ልደት)', en: 'Genna (Christmas)' });
  if (since === 0) feasts.push({ am: 'ፋሲካ (ትንሣኤ)', en: 'Fasika (Easter)' });
  if (since === 39) feasts.push({ am: 'ዕርገት', en: 'Ascension' });
  if (since === 49) feasts.push({ am: 'ጰራቅሊጦስ', en: 'Pentecost' });
  if (since === -7) feasts.push({ am: 'ሆሣዕና', en: 'Hosanna (Palm Sunday)' });
  if (since === -2) feasts.push({ am: 'ስቅለት', en: 'Good Friday' });

  // fasting seasons
  let fast = null;
  const inRange = (m1, d1, m2, d2) => { const v = e.m * 100 + e.d; return v >= m1 * 100 + d1 && v <= m2 * 100 + d2; };
  if (since >= -55 && since <= -1) fast = { am: 'ዐቢይ ጾም (ሁዳዴ)', en: 'Great Lent (Hudade)' };
  else if (since >= -69 && since <= -67) fast = { am: 'ጾመ ነነዌ', en: 'Fast of Nineveh' };
  else if (since >= 50 && jdn < ethToJdn(gy - 8, 11, 5)) fast = { am: 'ጾመ ሐዋርያት', en: 'Fast of the Apostles' };
  else if (inRange(12, 1, 12, 15)) fast = { am: 'ጾመ ፍልሰታ', en: 'Fast of Filseta' };
  else if (inRange(3, 15, 4, 28)) fast = { am: 'ጾመ ነቢያት', en: 'Fast of the Prophets (Advent)' };
  else if (e.m === 5 && e.d === 10) fast = { am: 'ገሀድ (የጥምቀት ዋዜማ)', en: 'Gahad (Timket eve)' };
  // Wednesday and Friday — except the fifty days after Easter, and when Genna or Timket falls on them
  const feastDay = feasts.some(f => /Genna|Timket/.test(f.en));
  if (!fast && (wd === 3 || wd === 5) && !(since >= 1 && since <= 49) && !feastDay) {
    fast = { am: 'ጾመ ድኅነት (ረቡዕ እና ዓርብ)', en: 'Wednesday/Friday fast' };
  }
  if (feastDay) fast = null;
  return { eth: e, wd, feasts, fast, easter: jdnToGreg(easter) };
}

export function formatEth(e, wd, lang) {
  return lang === 'en'
    ? `${DAYS_EN[wd]}, ${MONTHS_EN[e.m - 1]} ${e.d}, ${e.y} E.C.`
    : `${DAYS_AM[wd]}፣ ${MONTHS_AM[e.m - 1]} ${e.d} ቀን ${e.y} ዓ.ም.`;
}

// The next fixed or movable feast within the coming year, for the home page.
export function nextFeast(date = new Date()) {
  for (let i = 1; i <= 370; i++) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + i);
    const info = dayInfo(d);
    if (info.feasts.length) return { days: i, ...info.feasts[0], eth: info.eth };
  }
  return null;
}

// Days in an Ethiopian month: 30, and Pagume has 6 days in the year before a Gregorian-style leap (y % 4 === 3), else 5.
export const ethMonthLength = (y, m) => (m === 13 ? (y % 4 === 3 ? 6 : 5) : 30);
// A local Date (at noon) for an Ethiopian date.
export function ethToDate(y, m, d) {
  const g = jdnToGreg(ethToJdn(y, m, d));
  return new Date(g.y, g.m - 1, g.d, 12);
}

// The first and last day of the fast that `date` is in (same fast name), or null on a day without a fast.
// It only follows the rules in dayInfo above; it adds none of its own.
export function fastSpan(date = new Date()) {
  const name = dayInfo(date).fast?.en;
  if (!name) return null;
  const at = n => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n, 12);
  let a = 0, b = 0;
  while (a > -80 && dayInfo(at(a - 1)).fast?.en === name) a--;
  while (b < 80 && dayInfo(at(b + 1)).fast?.en === name) b++;
  return { first: at(a), last: at(b), days: b - a + 1, left: b + 1, after: dayInfo(at(b + 1)).feasts };
}
