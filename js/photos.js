// Photos on posts: up to 6 per post, shrunk in the browser before upload so they are cheap to send
// and quick to open on a slow connection. Screens are pure strings (escaped); the browser-only work
// (shrinking, previews) happens in the handlers at the bottom.
import { esc, getLang } from './i18n.js?v=dc72977ad1';
import { icon } from './icons.js?v=dc72977ad1';
import { small } from './pics.js?v=dc72977ad1';

export const MAX_PHOTOS = 6;
const MAX_RAW = 20 * 1024 * 1024;          // a phone photo before shrinking
const TYPES = /^image\/(jpeg|png|webp|heic|heif)$/i;

const S = {
  photos:     ['ፎቶዎች (እስከ 6)', 'Photos (up to 6)'],
  photosHint: ['የመጀመሪያው ፎቶ በዝርዝሩ ላይ ይታያል። ግልጽ ፎቶ ገዢን ይስባል።', 'The first photo shows on the listing. Clear photos sell faster.'],
  addPhotos:  ['ፎቶ ጨምር', 'Add photos'],
  remove:     ['አስወግድ', 'Remove'],
  tooMany:    ['ቢበዛ 6 ፎቶ ብቻ።', 'At most 6 photos.'],
  notImage:   ['ፎቶ ብቻ ይምረጡ (JPG፣ PNG ወይም WebP)።', 'Choose photos only (JPG, PNG or WebP).'],
  tooBig:     ['ፎቶው በጣም ትልቅ ነው።', 'That photo is too large.'],
  failed:     ['ፎቶ መጫን አልተሳካም።', 'A photo could not be uploaded.'],
  added:      ['ፎቶ ተጨምሯል።', 'Photos added.'],
  photoOf:    ['ፎቶ', 'Photo'],
};
export const P = k => (S[k] ? S[k][getLang() === 'en' ? 1 : 0] : k);

// ---------- checks (pure) ----------
export function checkPhotos(files, already = 0) {
  const list = [...(files ?? [])];
  if (list.length + already > MAX_PHOTOS) throw new Error(P('tooMany'));
  for (const f of list) {
    if (!TYPES.test(f.type ?? '')) throw new Error(P('notImage'));
    if ((f.size ?? 0) > MAX_RAW) throw new Error(P('tooBig'));
  }
  return list;
}
// the size to draw at so the longer side is at most `max`
export function fitSize(w, h, max = 1280) {
  const k = Math.min(1, max / Math.max(w, h, 1));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

// ---------- screens ----------
const url = ph => (typeof ph === 'string' ? ph : ph?.url);
// the cover on a listing card, or '' when the post has no photo
export const coverImg = p => (p?.photos?.length
  ? `<img class="thumb photo" src="${esc(small(url(p.photos[0])))}" alt="" loading="lazy" decoding="async">` : '');

// the strip of photos on a post page; the owner can remove photos and add more
export function gallery(p) {
  const list = p?.photos ?? [];
  const strip = list.length ? `<div class="gallery${list.length === 1 ? ' one' : ''}" tabindex="0" aria-label="${esc(P('photos'))}">${list.map((ph, i) => `
      <figure><img src="${esc(url(ph))}" alt="${esc(P('photoOf'))} ${i + 1} — ${esc(p.title)}" loading="${i ? 'lazy' : 'eager'}" decoding="async">
        ${list.length > 1 ? `<figcaption>${i + 1} / ${list.length}</figcaption>` : ''}
        ${p.mine ? `<button class="photo-x" type="button" data-action="photo-remove" data-id="${esc(p.id)}" data-path="${esc(ph.path ?? url(ph))}" aria-label="${esc(P('remove'))}">×</button>` : ''}
      </figure>`).join('')}</div>` : '';
  const add = p?.mine && list.length < MAX_PHOTOS ? `<form class="photo-add" data-form="photo-add" data-post="${esc(p.id)}" data-have="${list.length}">
      <label class="btn inline">${icon('plus')} ${esc(P('addPhotos'))}
        <input type="file" name="photos" accept="image/*" multiple data-photo-auto hidden></label></form>` : '';
  return strip + add;
}

// the field on the new-post form
export const photoField = () => `<div class="stack photo-field">
    <label>${esc(P('photos'))}<input type="file" name="photos" accept="image/*" multiple data-photo-input></label>
    <div class="photo-previews" data-photo-previews hidden></div>
    <p class="small muted">${esc(P('photosHint'))}</p>
  </div>`;

// ---------- browser-only ----------
// Shrinks a photo to a JPEG of at most `max` px on its longer side. Falls back to the original file.
export async function shrink(file, max = 1280, quality = 0.82) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const { w, h } = fitSize(bmp.width, bmp.height, max);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', quality));
    return blob ?? file;
  } catch { return file; }
}

// Uploads the chosen photos one by one. Never throws: returns null, or a message to show.
export async function uploadPhotos(api, postId, files) {
  if (!files?.length || !api.addPhoto) return null;
  let bad = 0;
  for (const f of files) { try { await api.addPhoto(postId, await shrink(f)); } catch (e) { console.error(e); bad++; } }
  return bad ? P('failed') : null;
}

export function showPreviews(input) {
  const box = input.form?.querySelector('[data-photo-previews]');
  if (!box) return;
  for (const img of box.querySelectorAll('img')) URL.revokeObjectURL(img.src);
  box.textContent = '';
  const files = [...input.files].slice(0, MAX_PHOTOS);
  box.hidden = !files.length;
  for (const f of files) { const img = document.createElement('img'); img.alt = ''; img.src = URL.createObjectURL(f); box.append(img); }
}

// forms / actions / the change listener, wired once from main.js; ctx = { api, toast, route }
export function bindPhotos(forms, actions, ctx) {
  actions['photo-remove'] = async (id, el) => { await ctx.api.removePhoto(id, el.dataset.path); ctx.route(); };
  document.addEventListener('change', async e => {
    const input = e.target;
    if (input.matches?.('[data-photo-input]')) {
      try { checkPhotos(input.files); showPreviews(input); } catch (err) { input.value = ''; showPreviews(input); ctx.toast(err.message, true); }
    }
    if (input.matches?.('[data-photo-auto]')) {            // "Add photos" on my own post: upload straight away
      const f = input.form;
      try {
        const files = checkPhotos(input.files, Number(f.dataset.have) || 0);
        f.classList.add('busy');
        const warn = await uploadPhotos(ctx.api, f.dataset.post, files);
        ctx.toast(warn ?? P('added'), !!warn);
      } catch (err) { ctx.toast(err.message, true); }
      ctx.route();
    }
  });
}
