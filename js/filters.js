// Market filters shared by the demo and the live API (Jiji-style: price range, place, condition,
// verified sellers only, sort). Values come from the URL, so every filtered view can be shared as a link.

export const SORTS = ['new', 'cheap', 'dear'];
export const CONDITIONS = ['new', 'used', 'refurbished'];

// Reads the filter fields out of a route query ({ min, max, city, cond, ver, sort }).
// what a job post says about itself (stored in posts.attrs)
export const JOB_TYPES = ['full_time', 'part_time', 'contract', 'freelance', 'internship', 'temporary'];
export const WORKPLACES = ['onsite', 'remote', 'hybrid'];
export const EXPERIENCE = ['entry', 'mid', 'senior'];
export const PAY_PERIODS = ['month', 'day', 'hour', 'project'];

export function readFilters(q = {}) {
  const n = v => (v === '' || v == null || !Number.isFinite(Number(v)) ? null : Number(v));
  return {
    min: n(q.min), max: n(q.max),
    city: String(q.city ?? '').trim().slice(0, 40),
    cond: CONDITIONS.includes(q.cond) ? q.cond : '',
    sector: /^[A-V]$/.test(q.sector ?? '') ? q.sector : '',
    jtype: JOB_TYPES.includes(q.jtype) ? q.jtype : '',
    place: WORKPLACES.includes(q.place) ? q.place : '',
    ver: q.ver === '1',
    sort: SORTS.includes(q.sort) ? q.sort : 'new',
  };
}

export const hasFilters = f => f.min != null || f.max != null || !!f.city || !!f.cond || !!f.sector || !!f.jtype || !!f.place || f.ver || f.sort !== 'new';

// Applies the filters to already-loaded posts (the demo does all of it here; the live API does the
// price/city/condition part in the database and the rest here).
export function applyFilters(list, f) {
  let out = list;
  if (f.min != null) out = out.filter(p => p.price_min != null && p.price_min >= f.min);
  if (f.max != null) out = out.filter(p => p.price_min != null && p.price_min <= f.max);
  if (f.city) { const c = f.city.toLowerCase(); out = out.filter(p => String(p.city ?? '').toLowerCase().includes(c)); }
  if (f.cond) out = out.filter(p => p.attrs?.condition === f.cond);
  if (f.sector) out = out.filter(p => p.attrs?.field_sector === f.sector);
  if (f.jtype) out = out.filter(p => p.attrs?.job_type === f.jtype);
  if (f.place) out = out.filter(p => p.attrs?.workplace === f.place);
  if (f.ver) out = out.filter(p => p.author?.level === 'seller' || p.author?.level === 'organisation');
  if (f.sort === 'cheap') out = [...out].sort((a, b) => (a.price_min ?? Infinity) - (b.price_min ?? Infinity));
  if (f.sort === 'dear') out = [...out].sort((a, b) => (b.price_min ?? -Infinity) - (a.price_min ?? -Infinity));
  return out;
}

// Unit price for a quantity under wholesale tiers (Alibaba-style): the highest tier reached wins.
export function tierPrice(p, qty) {
  const tiers = (Array.isArray(p.price_tiers) ? p.price_tiers : []).filter(x => x && x.from != null && x.price != null)
    .sort((a, b) => a.from - b.from);
  let unit = p.price_min;
  for (const x of tiers) if (qty >= x.from) unit = x.price;
  return unit == null ? null : { unit, total: Math.round(unit * qty * 100) / 100 };
}
