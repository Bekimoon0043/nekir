// Pictures: real photographs for sections and samples, and a quiet line icon where a person added no photo.
// A stock photo is never put on somebody's own item: the buyer would take it for the thing itself.
import { esc } from './i18n.js?v=d24463d386';
import { icon } from './icons.js?v=d24463d386';
import { catBySlug } from './categories.js?v=d24463d386';

// our own photos come in two sizes; people's photos are used as they are
export const small = url => String(url ?? '').replace(/^(img\/[\w-]+)\.webp$/, '$1-s.webp');
// eager: the first thing on the page; soon: wanted early but not first; otherwise only when scrolled to
export const photo = (name, { large = false, alt = '', cls = '', eager = false, soon = false } = {}) =>
  `<img class="${cls}" src="img/${name}${large ? '' : '-s'}.webp" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : soon ? '' : 'loading="lazy"'} decoding="async">`;

export const DOOR_PHOTO = { market: 'market', work: 'electric', supply: 'grain', places: 'lalibela', learn: 'study', services: 'bajaj', tender: 'hilux' };
export const CAT_PHOTO = { 'goods-electronics': 'laptop', 'goods-clothing': 'kemis-detail', 'goods-construction': 'cement', 'goods-cosmetics': 'shampoo-shelf', 'goods-church': 'candles', vehicles: 'vitz', property: 'apartment',
  'job-employment': 'office', 'job-freelance': 'design', trades: 'electric', 'trade-mason': 'masonry', 'trade-plasterer': 'plaster', delivery: 'scooter', freight: 'isuzu', restaurants: 'beyaynetu', lodging: 'room', salons: 'salon', trips: 'lalibela', books: 'book' };
export const catPhoto = c => CAT_PHOTO[c.slug] ?? CAT_PHOTO[c.parent] ?? DOOR_PHOTO[c.door] ?? 'market';

const CAT_ICON = { 'goods-electronics': 'mobile', 'goods-clothing': 'shirt', 'goods-construction': 'brick', 'goods-cosmetics': 'bottle', 'goods-church': 'candle', goods: 'bag', property: 'home', vehicles: 'car', trades: 'tool', agents: 'user',
  'wholesale-food': 'grain', 'wholesale-construction': 'brick', 'wholesale-church': 'candle', lodging: 'bed', restaurants: 'food', salons: 'cut', trips: 'pin', books: 'book', delivery: 'moto', freight: 'truck', 'passenger-transport': 'van', advertising: 'horn', microfinance: 'bank' };
const DOOR_ICON = { market: 'bag', work: 'work', supply: 'box', places: 'pin', learn: 'book', services: 'car', tender: 'gavel' };
export const catIcon = slug => { const c = catBySlug[slug]; return CAT_ICON[slug] ?? CAT_ICON[c?.parent] ?? DOOR_ICON[c?.door] ?? 'bag'; };
// Lifelike pictures of things for the category tiles on a phone: Fluent Emoji (3D) by Microsoft, MIT licence, in web/icons/. Named on #/credits.
export const CAT_ART = { 'goods-construction': 'brick', 'goods-clothing': 'shirt', 'goods-cosmetics': 'bottle', 'goods-electronics': 'mobile', 'goods-church': 'candle', property: 'home', vehicles: 'car',
  'job-employment': 'work', 'job-freelance': 'laptop', trades: 'tool', lodging: 'bed', restaurants: 'food', salons: 'cut', trips: 'bus' };
export const art = name => `<img class="cat-art" src="icons/${name}.png" alt="" width="64" height="64" decoding="async">`;
export const catArt = slug => (CAT_ART[slug] ? `<img class="cat-art" src="icons/${CAT_ART[slug]}.png" alt="" width="64" height="64" decoding="async">` : `<span class="cat-i">${icon(catIcon(slug))}</span>`);
export const noPhoto = slug => `<span class="no-photo">${icon(catIcon(slug))}</span>`;

export const VEHICLE_ICON = { motorbike: 'moto', bajaj: 'bajaj', car: 'car', minivan: 'van', truck: 'truck' };
export const emptyIcon = name => `<span class="empty-icon" aria-hidden="true">${icon(name === 'lost' ? 'map' : name)}</span>`;
