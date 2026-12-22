// A plain receipt for a thermal printer or the screen, with the Ethiopian date. It is a shop's own slip,
// not a fiscal receipt: those come only from registered machines, and the slip says so.
import { esc, birr, getLang } from './i18n.js?v=c2c4555402';
import { toEthiopian, formatEth } from './calendar.js?v=c2c4555402';
import { W } from './shop-text.js?v=c2c4555402';

export function receipt(o, shop) {
  const at = new Date(o.done_at ?? o.created_at ?? Date.now()), row = (a, b, cls = '') => `<tr class="${cls}"><td>${esc(a)}</td><td>${esc(b)}</td></tr>`;
  const pts = Math.round((o.subtotal - o.discount + (o.delivery_fee || 0) - o.total) * 100) / 100;
  return `<div class="receipt"><h3>${esc(shop.name)}</h3><p>${[shop.area, shop.city, shop.phone].filter(Boolean).map(esc).join(' · ')}</p>
    <p>${esc(formatEth(toEthiopian(at), at.getDay(), getLang()))} · ${esc(at.toTimeString().slice(0, 5))}${o.number ? ` · #${o.number}` : ''}</p>
    <table><tbody>${o.items.map(i => row(`${i.qty} × ${i.name}`, birr(i.price * i.qty))).join('')}
      ${o.discount > 0 ? row(W('discount'), '−' + birr(o.discount)) : ''}${pts > 0 ? row(W('points'), '−' + birr(pts)) : ''}${o.delivery_fee > 0 ? row(W('deliversFor'), birr(o.delivery_fee)) : ''}
      ${row(W('total'), birr(o.total), 't')}${o.payments?.length ? o.payments.map(p => row(W('pm_' + p.method), birr(p.amount))).join('') : row(W('howPay'), W('pm_' + o.pay_method))}
      ${!o.payments?.length && o.pay_method === 'cash' && o.cash_received > o.total ? row(W('received'), birr(o.cash_received)) + row(W('change'), birr(o.cash_received - o.total)) : ''}
      ${o.points_earned > 0 ? row(W('earned'), o.points_earned) : ''}</tbody></table>
    ${(o.returns ?? []).map(r => `<p class="small">${esc(W('pastReturns'))}: −${esc(birr(r.amount))} · ${esc(W('pm_' + r.method))}</p>`).join('')}${o.cashier_name ? `<p class="small">${esc(W('cashierT'))}: ${esc(o.cashier_name)}</p>` : ''}
    <p>${esc(W('thanks'))}</p><p class="small">${esc(W('notTax'))}</p></div>`;
}
