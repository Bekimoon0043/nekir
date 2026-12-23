// One desk for each thing a person comes to Nekir to do, so they see what waits for them first:
//   #/selling  — a seller: items for sale, buyers waiting for an answer, what to hand over;
//   #/buying   — a buyer: what they asked for, sellers' answers, what to pay for or confirm;
//   #/hiring   — someone who posts jobs: their jobs, who applied, who is new;
//   #/career   — someone looking for work: their CV, the jobs they applied for, jobs that fit them.
// The desks only read what the app already has (posts, conversations, deals), so they work the same on
// sample data and on the database.
import { esc, getLang, when, birr } from './i18n.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { catBySlug } from './categories.js?v=b731c2e4cc';
import { jobFromPost, dateText } from './job-core.js?v=b731c2e4cc';
import { cleanCV, cvScore, cvReady, isEmptyCV, fitScore } from './cv-core.js?v=b731c2e4cc';
import { getCV } from './cv.js?v=b731c2e4cc';
import { emptyIcon } from './pics.js?v=b731c2e4cc';

const W = {
  selling:    ['የምሸጣቸው', 'Selling'],
  buying:     ['የምገዛቸው', 'Buying'],
  hiring:     ['ሠራተኛ መቅጠር', 'Hiring'],
  career:     ['ሥራ ፍለጋ', 'Finding work'],
  desks:      ['የእኔ ጠረጴዛዎች', 'My desks'],
  back:       ['ተመለስ', 'Back'],
  signIn:     ['ይህንን ለማየት መጀመሪያ ይግቡ።', 'Sign in first to see this.'],
  signInBtn:  ['ግባ', 'Sign in'],
  todo:       ['የሚጠብቁዎት', 'Waiting for you'],
  allDone:    ['ሁሉም ተጠናቋል። የሚጠብቅዎት ነገር የለም።', 'All done. Nothing is waiting for you.'],
  tips:       ['ጠቃሚ ምክሮች', 'Tips'],
  // selling
  sellLead:   ['የሚሸጧቸው ዕቃዎች፣ መልስ የሚጠብቁ ገዢዎች እና የሚያስረክቡት በአንድ ቦታ።', 'Your items, the buyers waiting for an answer and what to hand over, in one place.'],
  live:       ['በሽያጭ ላይ', 'For sale'],
  waiting:    ['መልስ የሚጠብቁ', 'Waiting for your answer'],
  toHand:     ['የሚያስረክቡ', 'To hand over'],
  sold:       ['የተሸጡ', 'Sold'],
  answer:     ['መልስ ይስጡ፦', 'Answer:'],
  handOver:   ['ያስረክቡ፦', 'Hand over:'],
  inReview:   ['በአስተዳዳሪ እየታየ ያለ ማስታወቂያ፦', 'Waiting for an admin:'],
  renew:      ['ከ7 ቀን በላይ ሆኗል፤ ወደ ላይ ይመልሱት፦', 'Over a week old — bring it back to the top:'],
  postItem:   ['ዕቃ ለሽያጭ አቅርብ', 'Sell an item'],
  myShop:     ['የእኔ ሱቅ', 'My shop'],
  priceBoard: ['የዋጋ ሰሌዳ', 'Price board'],
  myItems:    ['ዕቃዎቼ', 'My items'],
  noItems:    ['ገና ለሽያጭ ያቀረቡት ዕቃ የለም።', 'You have nothing for sale yet.'],
  sellTip1:   ['ቢያንስ 3 ግልጽ ፎቶ፣ በቀን ብርሃን።', 'At least three clear photos, in daylight.'],
  sellTip2:   ['ዋጋውን ይጻፉ፤ የዋጋ ሰሌዳው ሌሎች የሚጠይቁትን ያሳያል።', 'Give a price. The price board shows what others ask.'],
  sellTip3:   ['በአንድ ሰዓት ውስጥ የሚመልሱ ሻጮች በብዛት ይሸጣሉ።', 'Sellers who answer within an hour sell the most.'],
  sellTip4:   ['ክፍያ በNekir ጥበቃ ሲሆን ገንዘቡ ዕቃው እስኪደርስ ይጠበቃል።', 'With Nekir-protected payment the money is held until the buyer has the item.'],
  // buying
  buyLead:    ['የጠየቁት፣ የሻጮች መልስ፣ የሚከፍሉት እና የሚያረጋግጡት በአንድ ቦታ።', 'What you asked for, sellers’ answers, what to pay for and what to confirm, in one place.'],
  wanted:     ['የጠየቅኳቸው', 'Wanted'],
  talks:      ['ውይይቶች', 'Conversations'],
  toPay:      ['የሚከፈሉ', 'To pay'],
  toConfirm:  ['የሚረጋገጡ', 'To confirm'],
  pay:        ['ይክፈሉ፦', 'Pay for:'],
  confirm:    ['መቀበልዎን ያረጋግጡ፦', 'Confirm you received:'],
  sellerSaid: ['ሻጩ መልሷል፦', 'The seller answered:'],
  postNeed:   ['የሚፈልጉትን ይለጥፉ', 'Post what you need'],
  browse:     ['ገበያውን ተመልከት', 'Browse the market'],
  saved:      ['የተቀመጡ', 'Saved'],
  orders:     ['ትዕዛዞቼ', 'My orders'],
  myWanted:   ['የጠየቅኳቸው', 'What I asked for'],
  noWanted:   ['ገና የጠየቁት ነገር የለም። የሚፈልጉትን ይለጥፉ፤ ሻጮች ያገኙዎታል።', 'You have not asked for anything yet. Post what you need and sellers will find you.'],
  buyTip1:    ['ከመክፈልዎ በፊት የተረጋገጠ ምልክቱን ይመልከቱ።', 'Look for the verified mark before you pay.'],
  buyTip2:    ['በNekir ጥበቃ ይክፈሉ፤ ዕቃው እስኪደርስ ገንዘብዎ ይጠበቃል።', 'Pay with Nekir protection: your money is held until the item reaches you.'],
  buyTip3:    ['ዕቃውን በደብር ወይም በሰው በሚበዛበት ቦታ ይቀበሉ።', 'Collect at a parish or a busy public place.'],
  buyTip4:    ['ዕቃውን ሳያዩ «ደርሷል» አይበሉ።', 'Do not confirm until you have the item in your hands.'],
  // hiring
  hireLead:   ['የለጠፏቸው ሥራዎች፣ ያመለከቱ ሰዎች እና አዲሶቹ በአንድ ቦታ።', 'Your jobs, the people who applied and who is new, in one place.'],
  openJobs:   ['ክፍት ሥራዎች', 'Open jobs'],
  applicants: ['አመልካቾች', 'Applicants'],
  newApps:    ['አዲስ', 'New'],
  postJob:    ['ሥራ ለጥፍ', 'Post a job'],
  postTg:     ['በቴሌግራም የሥራ ቻናል ለጥፍ', 'Post in the Telegram jobs channel'],
  tgNote:     ['በቴሌግራም ቻናሉ የለጠፏቸው ሥራዎች አመልካቾች ከነሲቪያቸው በቦቱ ይደርስዎታል (/myjobs)።', 'Applications for jobs you post in the Telegram channel reach you in the bot, with the applicant’s CV (/myjobs).'],
  myJobs:     ['የለጠፍኳቸው ሥራዎች', 'Jobs I posted'],
  noJobs:     ['ገና ሥራ አልለጠፉም።', 'You have not posted a job yet.'],
  noApps:     ['እስካሁን ያመለከተ የለም።', 'Nobody has applied yet.'],
  isNew:      ['አዲስ', 'New'],
  seeAll:     ['ሁሉንም ተመልከት', 'See all'],
  closes:     ['ማብቂያ፦', 'Closes'],
  closedJob:  ['ተዘግቷል', 'Closed'],
  hireTip1:   ['ክፍያውን ይጻፉ፤ ክፍያ ያለው ማስታወቂያ ብዙ አመልካች ያመጣል።', 'Give the pay. Posts with pay get many more applicants.'],
  hireTip2:   ['ሥራው የት፣ መቼ እና ምን እንደሆነ በግልጽ ይጻፉ።', 'Say clearly what the work is, where, and the hours.'],
  hireTip3:   ['የማብቂያ ቀን ያስቀምጡ፤ ሥራው በዚያ ቀን በራሱ ይዘጋል።', 'Set a deadline: the job closes by itself on that day.'],
  hireTip4:   ['ለሁሉም አመልካቾች መልስ ይስጡ፤ «አልተመረጡም» ማለትም መልስ ነው።', 'Answer every applicant — “not this time” is an answer too.'],
  // career
  careerLead: ['ሲቪዎ፣ ያመለከቱባቸው ሥራዎች እና ለእርስዎ የሚስማሙ ሥራዎች በአንድ ቦታ።', 'Your CV, the jobs you applied for and the jobs that fit you, in one place.'],
  cvNone:     ['ገና ሲቪ የለዎትም። ሲቪ ያላቸው አመልካቾች መጀመሪያ ይታያሉ።', 'You have no CV yet. Employers look at applicants with a CV first.'],
  cvMake:     ['ሲቪዬን ሥራ (3 ደቂቃ)', 'Make my CV (3 minutes)'],
  cvEdit:     ['አስተካክል', 'Edit'],
  cvSee:      ['ተመልከት / አትም', 'View / print'],
  cvReady:    ['ሲቪዎ ዝግጁ ነው፤ ለሚያመለክቱበት ሥራ ሁሉ አብሮ ይላካል።', 'Your CV is ready. It goes with every job you apply for.'],
  cvAlmost:   ['ሲቪዎን ይጨርሱ፦ ስም፣ ስልክ ወይም ቴሌግራም፣ እና ልምድ ወይም ትምህርት ወይም ክህሎት።', 'Finish your CV: name, a phone or Telegram, and some experience, education or skills.'],
  complete:   ['ተሞልቷል', 'complete'],
  applied:    ['ያመለከትኩባቸው', 'Jobs I applied for'],
  noApplied:  ['ገና ለየትኛውም ሥራ አላመለከቱም።', 'You have not applied for a job yet.'],
  replied:    ['ቀጣሪው መልሷል', 'The employer answered'],
  sent:       ['ተልኳል · መልስ እየጠበቀ', 'Sent · waiting for an answer'],
  fit:        ['ለእርስዎ የሚስማሙ ሥራዎች', 'Jobs that fit you'],
  fitNote:    ['በሲቪዎ ክህሎቶች እና በሚፈልጉት የሥራ ዓይነት ተደርድረዋል።', 'Sorted by your CV’s skills and the kind of work you want.'],
  newest:     ['አዲስ ሥራዎች', 'Newest jobs'],
  allJobs:    ['ሁሉንም ሥራዎች ተመልከት', 'See all jobs'],
  seekPost:   ['ሥራ እንደሚፈልጉ ይለጥፉ', 'Tell employers you want work'],
  channel:    ['የNekir የሥራ ቻናል (ቴሌግራም)', 'Nekir jobs channel (Telegram)'],
  noFit:      ['አሁን ክፍት ሥራ የለም። ቆይተው ይመልከቱ ወይም የሥራ ቻናሉን ይቀላቀሉ።', 'No open jobs right now. Check back later or join the jobs channel.'],
  careerTip1: ['ለእያንዳንዱ ሥራ የተለየ አጭር ደብዳቤ ይጻፉ፤ ስለ ሥራው የሚያውቁትን ይጥቀሱ።', 'Write a short letter for each job, and mention something about that job.'],
  careerTip2: ['ቀጣሪው የሚጠይቃቸውን ክህሎቶች በሲቪዎ ውስጥ ይጻፉ።', 'Put the skills employers ask for in your CV.'],
  careerTip3: ['የቴሌግራም ስም ይኑርዎት፤ ቀጣሪዎች በቀጥታ ይጽፉልዎታል።', 'Have a Telegram username so employers can write to you directly.'],
  careerTip4: ['ሥራ ለማግኘት ገንዘብ የሚጠይቅ ሰው አያምኑ፤ ሪፖርት ያድርጉት።', 'Never pay to get a job. Report anyone who asks.'],
};
const en = () => getLang() === 'en';
const R = k => esc(W[k][en() ? 1 : 0]);
const bot = () => globalThis.NEKIR_CONFIG?.botUsername || 'Nekir_market_bot';
export const JOBS_CHANNEL = 'https://t.me/nekir2019';

const back = () => `<a class="back small muted" href="#/me">← ${R('back')}</a>`;
const head = (k, lead) => `<div class="stack">${back()}<h1>${R(k)}</h1><p class="muted">${R(lead)}</p></div>`;
const stat = (n, k, href = '') => `${href ? `<a class="desk-stat" href="${href}">` : '<div class="desk-stat">'}<b>${esc(n)}</b><span>${R(k)}</span>${href ? '</a>' : '</div>'}`;
const stats = list => `<div class="desk-stats">${list.join('')}</div>`;
const todo = items => `<section class="card stack desk-todo" aria-labelledby="desk-todo"><h2 id="desk-todo">${R('todo')}</h2>
  ${items.length ? `<ul class="desk-list">${items.slice(0, 8).map(([href, k, title, extra = '']) => `<li><a href="${esc(href)}"><span class="grow"><span class="small muted">${R(k)}</span> <b>${esc(title)}</b>${extra ? ` <span class="small muted">${esc(extra)}</span>` : ''}</span>${icon('chev')}</a></li>`).join('')}</ul>`
    : `<p class="muted">${icon('check')} ${R('allDone')}</p>`}</section>`;
const ctas = list => `<div class="row wrap desk-ctas">${list.map(([href, k, primary, ext]) => `<a class="btn ${primary ? 'primary' : 'ghost'} inline" href="${esc(href)}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${R(k)}</a>`).join('')}</div>`;
const tips = keys => `<section class="card flat stack desk-tips"><h2>${R('tips')}</h2><ul>${keys.map(k => `<li>${R(k)}</li>`).join('')}</ul></section>`;
const grid = (posts, card, emptyKey, cta = '') => (posts.length ? `<div class="stack post-list grid">${posts.map(card).join('')}</div>`
  : `<div class="empty">${emptyIcon('plus')}<p>${R(emptyKey)}</p>${cta}</div>`);
const needIn = async api => {
  const m = await api.me().catch(() => null);
  return m ? { m } : { html: `<div class="stack-lg">${back()}<div class="empty">${emptyIcon('user')}<p>${R('signIn')}</p><p class="empty-cta"><a class="btn primary inline" href="#/signin">${R('signInBtn')}</a></p></div></div>` };
};
const isWork = p => catBySlug[p?.category]?.door === 'work';
const old = (iso, days, now = Date.now()) => now - new Date(iso) > days * 86400e3;

async function load(api) {
  const { m, html } = await needIn(api);
  if (!m) return { html };
  const [mine, threads, deals] = await Promise.all([api.listPosts({ authorId: m.id, limit: 200 }), api.listThreads().catch(() => []), api.listDeals().catch(() => [])]);
  const myIds = new Set(mine.map(p => p.id));
  // a conversation is "mine" when it is about my post (I am the author); otherwise I answered someone's post
  for (const th of threads) th.onMine = th.i_author ?? myIds.has(th.post_id);
  return { m, mine, threads, deals, myIds };
}

// ---------- selling ----------
export async function sellingDesk(api, card) {
  const d = await load(api); if (d.html) return d.html;
  const items = d.mine.filter(p => p.direction === 'offer' && !isWork(p));
  const ids = new Set(items.map(p => p.id));
  const asks = d.threads.filter(th => th.onMine && ids.has(th.post_id) && th.open_cards > 0);
  const hand = d.deals.filter(x => x.role === 'provider' && ['agreed', 'paid'].includes(x.status) && !isWorkDeal(x, d.mine));
  const sold = d.deals.filter(x => x.role === 'provider' && x.status === 'settled').length;
  const list = [
    ...hand.map(x => [`#/deal/${x.id}`, 'handOver', x.title, x.amount != null ? birr(x.amount) : '']),
    ...asks.map(th => [`#/thread/${th.id}`, 'answer', th.post_title, th.other?.name ?? '']),
    ...items.filter(p => p.status === 'pending_review').map(p => [`#/post/${p.id}`, 'inReview', p.title]),
    ...items.filter(p => p.status === 'live' && old(p.created_at, 7)).slice(0, 3).map(p => [`#/post/${p.id}`, 'renew', p.title]),
  ];
  return `<div class="stack-lg desk">${head('selling', 'sellLead')}
    ${stats([stat(items.filter(p => p.status === 'live').length, 'live'), stat(asks.length, 'waiting', '#/inbox'), stat(hand.length, 'toHand', '#/deals'), stat(sold, 'sold', '#/deals')])}
    ${todo(list)}
    ${ctas([['#/new?dir=offer', 'postItem', true], ['#/myshop', 'myShop'], ['#/prices', 'priceBoard']])}
    <section class="stack"><h2 class="rubric">${R('myItems')}</h2>${grid(items, card, 'noItems', `<p class="empty-cta"><a class="btn primary inline" href="#/new?dir=offer">${R('postItem')}</a></p>`)}</section>
    ${tips(['sellTip1', 'sellTip2', 'sellTip3', 'sellTip4'])}
  </div>`;
}
const isWorkDeal = (x, mine) => isWork(mine.find(p => p.id === x.post_id));

// ---------- buying ----------
export async function buyingDesk(api, card) {
  const d = await load(api); if (d.html) return d.html;
  const wanted = d.mine.filter(p => p.direction === 'request' && !isWork(p));
  const talks = d.threads.filter(th => !th.onMine);
  const pay = d.deals.filter(x => x.role === 'payer' && x.status === 'agreed' && x.payment_mode === 'protected');
  const confirm = d.deals.filter(x => x.role === 'payer' && ['paid', 'delivered'].includes(x.status));
  const answers = d.threads.filter(th => th.onMine && wanted.some(p => p.id === th.post_id) && th.open_cards > 0);
  const list = [
    ...pay.map(x => [`#/deal/${x.id}`, 'pay', x.title, x.amount != null ? birr(x.amount) : '']),
    ...confirm.map(x => [`#/deal/${x.id}`, 'confirm', x.title]),
    ...answers.map(th => [`#/thread/${th.id}`, 'sellerSaid', th.post_title, th.other?.name ?? '']),
  ];
  return `<div class="stack-lg desk">${head('buying', 'buyLead')}
    ${stats([stat(wanted.filter(p => p.status === 'live').length, 'wanted'), stat(talks.length, 'talks', '#/inbox'), stat(pay.length, 'toPay', '#/deals'), stat(confirm.length, 'toConfirm', '#/deals')])}
    ${todo(list)}
    ${ctas([['#/new?dir=request', 'postNeed', true], ['#/door/market', 'browse'], ['#/saved', 'saved'], ['#/orders', 'orders']])}
    <section class="stack"><h2 class="rubric">${R('myWanted')}</h2>${grid(wanted, card, 'noWanted', `<p class="empty-cta"><a class="btn primary inline" href="#/new?dir=request">${R('postNeed')}</a></p>`)}</section>
    ${tips(['buyTip1', 'buyTip2', 'buyTip3', 'buyTip4'])}
  </div>`;
}

// ---------- hiring ----------
export async function hiringDesk(api) {
  const d = await load(api); if (d.html) return d.html;
  const jobs = d.mine.filter(p => isWork(p) && p.direction === 'request');
  const appsOf = id => d.threads.filter(th => th.onMine && th.post_id === id);
  const all = jobs.flatMap(p => appsOf(p.id)), fresh = all.filter(th => th.open_cards > 0);
  const lang = en() ? 'en' : 'am';
  const jobCard = p => {
    const apps = appsOf(p.id), job = jobFromPost(p, lang), closed = p.status !== 'live';
    return `<article class="card stack desk-job">
      <div class="row between"><a class="title" href="#/post/${esc(p.id)}"><b>${esc(p.title)}</b></a>${closed ? `<span class="badge danger">${R('closedJob')}</span>` : ''}</div>
      <p class="small muted">${[job.city, job.deadline ? `${W.closes[en() ? 1 : 0]} ${dateText(job.deadline, lang)}` : '', when(p.created_at)].filter(Boolean).map(esc).join(' · ')}</p>
      <h3 class="small">${R('applicants')} (${apps.length})</h3>
      ${apps.length ? `<ul class="desk-list">${apps.slice(0, 5).map(th => `<li><a href="#/thread/${esc(th.id)}"><span class="grow"><b>${esc(th.other?.name ?? '—')}</b> <span class="small muted">${esc(when(th.last_at))}</span></span>${th.open_cards > 0 ? `<span class="badge ok">${R('isNew')}</span>` : ''}${icon('chev')}</a></li>`).join('')}</ul>
        ${apps.length > 5 ? `<a class="small" href="#/post/${esc(p.id)}">${R('seeAll')} (${apps.length})</a>` : ''}` : `<p class="small muted">${R('noApps')}</p>`}
    </article>`;
  };
  return `<div class="stack-lg desk">${head('hiring', 'hireLead')}
    ${stats([stat(jobs.filter(p => p.status === 'live').length, 'openJobs'), stat(all.length, 'applicants', '#/inbox'), stat(fresh.length, 'newApps', '#/inbox')])}
    ${todo(fresh.map(th => [`#/thread/${th.id}`, 'newApps', th.other?.name ?? '—', th.post_title]))}
    ${ctas([['#/new?dir=request&cat=job-employment', 'postJob', true], [`https://t.me/${bot()}?start=postjob`, 'postTg', false, true]])}
    <p class="small muted">${R('tgNote')}</p>
    <section class="stack"><h2 class="rubric">${R('myJobs')}</h2>
      ${jobs.length ? `<div class="stack">${jobs.map(jobCard).join('')}</div>` : `<div class="empty">${emptyIcon('work')}<p>${R('noJobs')}</p><p class="empty-cta"><a class="btn primary inline" href="#/new?dir=request&amp;cat=job-employment">${R('postJob')}</a></p></div>`}</section>
    ${tips(['hireTip1', 'hireTip2', 'hireTip3', 'hireTip4'])}
  </div>`;
}

// ---------- finding work ----------
export function cvCard(raw = getCV()) {
  const cv = cleanCV(raw);
  if (isEmptyCV(cv)) return `<section class="card stack desk-cv"><div class="row"><span class="desk-cv-i">${icon('doc')}</span><p class="grow">${R('cvNone')}</p></div>
    <p><a class="btn primary inline" href="#/cv">${R('cvMake')}</a></p></section>`;
  const { pct } = cvScore(cv), ready = cvReady(cv);
  return `<section class="card stack desk-cv">
    <div class="row"><span class="desk-cv-i">${icon('doc')}</span><div class="grow"><b>${esc(cv.name)}</b>${cv.headline ? `<div class="small muted">${esc(cv.headline)}</div>` : ''}</div><b class="desk-pct">${pct}%</b></div>
    <div class="cv-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${R('complete')}"><i style="width:${pct}%"></i></div>
    <p class="small ${ready ? 'ok-text' : 'muted'}">${R(ready ? 'cvReady' : 'cvAlmost')}</p>
    <div class="row wrap"><a class="btn ${ready ? 'ghost' : 'primary'} inline" href="#/cv">${R('cvEdit')}</a><a class="btn ghost inline" href="#/cv/view">${R('cvSee')}</a></div>
  </section>`;
}
export async function careerDesk(api, card) {
  const m = await api.me().catch(() => null);
  const [open, threads] = await Promise.all([api.listPosts({ door: 'work', direction: 'request', limit: 80 }), m ? api.listThreads().catch(() => []) : []]);
  const mineIds = m ? new Set((await api.listPosts({ authorId: m.id, limit: 200 })).map(p => p.id)) : new Set();
  const byId = new Map(open.map(p => [p.id, p]));
  const applied = threads.filter(th => !(th.i_author ?? mineIds.has(th.post_id)) && (byId.has(th.post_id) || th.last_type === 'application' || /application/.test(th.last_type)));
  const appliedIds = new Set(applied.map(th => th.post_id));
  const cv = cleanCV(getCV()), lang = en() ? 'en' : 'am';
  const choices = open.filter(p => p.status === 'live' && !mineIds.has(p.id) && !appliedIds.has(p.id));
  const ranked = isEmptyCV(cv) ? choices : choices.map(p => [p, fitScore(cv, jobFromPost(p, lang))]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  return `<div class="stack-lg desk">${head('career', 'careerLead')}
    ${cvCard(cv)}
    ${m ? `<section class="card stack"><h2>${R('applied')} <span class="muted small">(${applied.length})</span></h2>
      ${applied.length ? `<ul class="desk-list">${applied.slice(0, 10).map(th => `<li><a href="#/thread/${esc(th.id)}"><span class="grow"><b>${esc(th.post_title)}</b> <span class="small muted">${esc(th.other?.name ?? '')} · ${esc(when(th.last_at))}</span><br><span class="small ${th.last_mine ? 'muted' : 'ok-text'}">${R(th.last_mine ? 'sent' : 'replied')}</span></span>${icon('chev')}</a></li>`).join('')}</ul>`
        : `<p class="muted">${R('noApplied')}</p>`}</section>` : ''}
    ${ctas([['#/door/work?dir=request', 'allJobs', true], ['#/new?dir=offer&cat=job-employment', 'seekPost'], [JOBS_CHANNEL, 'channel', false, true]])}
    <section class="stack"><h2 class="rubric">${R(isEmptyCV(cv) ? 'newest' : 'fit')}</h2>${isEmptyCV(cv) ? '' : `<p class="small muted">${R('fitNote')}</p>`}
      ${ranked.length ? `<div class="stack post-list grid">${ranked.slice(0, 8).map(card).join('')}</div>` : `<div class="empty">${emptyIcon('work')}<p>${R('noFit')}</p></div>`}</section>
    ${tips(['careerTip1', 'careerTip2', 'careerTip3', 'careerTip4'])}
  </div>`;
}

// the four desks as tiles, for the "Me" page and the work section
export const deskTiles = () => [['#/selling', 'shop', W.selling], ['#/buying', 'bag', W.buying], ['#/hiring', 'work', W.hiring], ['#/career', 'doc', W.career]]
  .map(([href, i, w]) => [href, i, w[en() ? 1 : 0]]);
export const desksTitle = () => W.desks[en() ? 1 : 0];
// the strip on the work section: a CV for people looking, the hiring desk for people hiring
export const workStrip = () => {
  const cv = cleanCV(getCV());
  return `<div class="work-strip">
    <a class="card flat row" href="${isEmptyCV(cv) ? '#/cv' : '#/career'}"><span class="desk-cv-i">${icon('doc')}</span><span class="grow"><b>${R(isEmptyCV(cv) ? 'cvMake' : 'career')}</b><span class="small muted">${R(isEmptyCV(cv) ? 'cvNone' : 'careerLead')}</span></span>${icon('chev')}</a>
    <a class="card flat row" href="#/hiring"><span class="desk-cv-i">${icon('work')}</span><span class="grow"><b>${R('hiring')}</b><span class="small muted">${R('hireLead')}</span></span>${icon('chev')}</a>
  </div>`;
};

export async function rolesRoute(name, _arg, _q, api, card) {
  const S = { selling: sellingDesk, buying: buyingDesk, hiring: hiringDesk, career: careerDesk }[name];
  return S ? { html: await S(api, card), tab: 'me' } : null;
}
