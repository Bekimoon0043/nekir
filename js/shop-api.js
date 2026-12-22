// Live (Supabase) version of the shop functions: thin wrappers over supabase/migrations/0014_shops.sql and
// 0021_shops_more.sql (sizes, hours, reviews, split payments, returns, shifts, stock changes). Each method has the
// same name, arguments and answer as its twin in shop-demo.js. Held till sales and the sales file stay on the phone.
// NOTE: written against the schema and tested at the SQL level, but not yet run against a live project.
const MONEY = ['price', 'was_price', 'cost', 'subtotal', 'discount', 'delivery_fee', 'total', 'cash_received', 'value', 'min_total', 'spent', 'expected', 'counted', 'free_over', 'point_value',
  'amount', 'sales', 'refunds', 'net', 'avg'];
const blank = v => (v === '' ? null : v);
const numMap = m => Object.fromEntries(Object.entries(m ?? {}).map(([k, v]) => [k, Number(v)]));

export function extendShopApi(api, { sb, rpc, uid }) {
  const url = path => (path ? sb.storage.from('photos').getPublicUrl(path).data.publicUrl : null);
  const nums = o => { for (const k of MONEY) if (o[k] != null) o[k] = Number(o[k]); return o; };
  const rating = r => (r ? nums({ ...r }) : null);
  const product = p => nums({ ...p, photo_path: p.photo, photo: url(p.photo), variants: (p.variants ?? []).map(v => nums({ ...v })) });
  const order = o => (o ? nums({ ...o, items: (o.items ?? []).map(nums), payments: o.payments?.map(x => nums({ ...x })) ?? null,
    returns: (o.returns ?? []).map(r => nums({ ...r, items: r.items.map(x => nums({ ...x })) })) }) : null);
  const shift = z => nums({ ...z, byCashier: numMap(z.byCashier), byMethod: numMap(z.byMethod) });
  const shop = s => nums({ ...s, rating: rating(s.rating) });

  return Object.assign(api, {
    shops: async (q = '') => (await rpc('shops_list', { p_q: q || null })).map(s => shop({ ...s, photos: s.photos.map(url) })),
    async shopView(handle) {
      const [s, me] = await Promise.all([rpc('shop_view', { p_handle: handle }), uid()]);
      return s ? shop({ ...s, mine: s.owner_id === me, products: s.products.map(product), reviews: s.reviews ?? [] }) : null;
    },
    shopProducts: async ({ q = '', ids = null, limit = 12 } = {}) => (await rpc('shop_products_find', { p_q: q || null, p_ids: ids, p_limit: ids ? 100 : limit })).map(product),
    checkPromo: async (handle, code, subtotal) => nums(await rpc('shop_check_promo', { p_handle: handle, p_code: code, p_subtotal: subtotal })),
    placeOrder: p => rpc('place_shop_order', { p }),
    myOrders: async () => ((await uid()) ? (await rpc('my_shop_orders')).map(order) : []),
    shopOrder: async id => order(await rpc('shop_order_view', { p_order: id })),
    buyerOrder: (id, what) => rpc('buyer_shop_order', { p_order: id, p_what: what }),

    async myShop() {
      if (!(await uid())) return null;
      const d = await rpc('my_shop');
      return d ? { ...d, shop: shop(d.shop), products: d.products.map(product), orders: d.orders.map(order), promos: d.promos.map(nums), customers: d.customers.map(nums),
        counts: d.counts.map(nums), expected_cash: Number(d.expected_cash), shifts: (d.shifts ?? []).map(shift), open_shift: d.open_shift ? shift(d.open_shift) : null, moves: d.moves ?? [], rating: rating(d.rating) } : null;
    },
    handleFree: handle => rpc('shop_handle_free', { p_handle: handle }),
    saveShop: p => rpc('save_shop', { p: { ...p, delivery_fee: blank(p.delivery_fee), free_over: blank(p.free_over), points_per_100: blank(p.points_per_100), point_value: blank(p.point_value) } }),
    async saveProduct(p, photo = null) {
      const o = { ...p };
      for (const k of ['price', 'was_price', 'cost', 'stock', 'low_at']) o[k] = blank(o[k]);
      const id = await rpc('save_shop_product', { p: o });      // no "photo" key: the photo already there stays
      if (photo) {
        const ext = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg';
        const path = `${await uid()}/${id}/${crypto.randomUUID().replace(/-/g, '')}.${ext}`;
        const up = await sb.storage.from('photos').upload(path, photo, { contentType: photo.type || 'image/jpeg', upsert: false, cacheControl: '31536000' });
        if (up.error) throw new Error(up.error.message);
        await rpc('change_shop_product', { p_product: id, p: { photo: path } });
      }
      return id;
    },
    changeProduct: (id, p) => rpc('change_shop_product', { p_product: id, p }),
    setOrder: (id, status, code = null) => rpc('set_shop_order', { p_order: id, p_status: status, p_code: code }),
    orderPaid: id => rpc('shop_order_paid', { p_order: id }),
    savePromo: p => rpc('save_shop_promo', { p: { ...p, min_total: blank(p.min_total), max_uses: blank(p.max_uses), ends_at: blank(p.ends_at) } }),
    tillSale: p => rpc('till_sale', { p }),
    tillCustomer: phone => rpc('till_customer', { p_phone: phone }),
    countCash: (counted, note) => rpc('count_cash', { p_counted: counted, p_note: note || null }),
    setStaff: (username, role) => rpc('shop_staff', { p_username: username, p_role: role || null }),

    // 0021: the buyer rates a handed-over order (again = changes it)
    async reviewOrder(id, stars, text = '') { await rpc('review_shop_order', { p_order: id, p_stars: stars, p_text: text ?? '' }); },
    // chosen lines come back: picks = [{ i, qty }]; answers the money given back
    returnItems: async (id, picks, method) => Number(await rpc('shop_return', { p_order: id, p_picks: picks, p_method: method })),
    // the Z report since the last close, kept with the cash counted
    closeShift: async (counted, note = '') => shift(await rpc('close_shift', { p_counted: counted === '' ? null : counted, p_note: note || null })),
    // { reason: counted|damaged|lost, n, v?, note? } → { stock, delta }
    adjustStock: (id, { reason, n, v = null, note = '' }) => rpc('adjust_stock', { p_product: id, p: { reason, n: Number.isFinite(n) ? n : null, v, note } }),
  });
}
