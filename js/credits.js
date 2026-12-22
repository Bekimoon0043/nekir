// Who took the photos in web/img, and the licence each is shared under. All are free to reuse; most ask for this credit.
// The pictures were made smaller and some were cropped. Loaded only when someone opens #/credits.
import { esc, getLang } from './i18n.js?v=4f8b099029';

export const CREDITS = [
  {"title":"Traditional Dress sales","by":"Alexamanuel9","lic":"CC BY-SA 4.0","page":"https://commons.wikimedia.org/wiki/File:Traditional_Dress_sales.jpg","names":["kemis","netela","gabi","kids-dress","dress-shop"]},
  {"title":"Traditional yet a little modern ethiopian dress","by":"Lotikiyya","lic":"CC BY-SA 4.0","page":"https://commons.wikimedia.org/wiki/File:Traditional_yet_a_little_modern_ethiopian_dress.jpg","names":["kemis-detail"]},
  {"title":"Injera Baskets","by":"Rod Waddington","lic":"CC BY-SA 2.0","page":"https://www.flickr.com/photos/64607715@N05/49608774097","names":["market"]},
  {"title":"Jebena","by":"O.Mustafin","lic":"CC0","page":"https://commons.wikimedia.org/wiki/File:Jebena.jpg","names":["jebena"]},
  {"title":"Jebena, Coffee Pots, Tigray (52581059883)","by":"Rod Waddington from Kergunyah, Australia","lic":"CC BY-SA 2.0","page":"https://commons.wikimedia.org/wiki/File:Jebena,_Coffee_Pots,_Tigray_(52581059883).jpg","names":["jebena-clay"]},
  {"title":"Taza tradicional de Etiopía - 1","by":"ProtoplasmaKid","lic":"CC BY-SA 4.0","page":"https://commons.wikimedia.org/wiki/File:Taza_tradicional_de_Etiop%C3%ADa_-_1.jpg","names":["cups"]},
  {"title":"Injera, Fasting Food, Ethiopia (11286899826)","by":"Rod Waddington from Kergunyah, Australia","lic":"CC BY-SA 2.0","page":"https://commons.wikimedia.org/wiki/File:Injera,_Fasting_Food,_Ethiopia_(11286899826).jpg","names":["beyaynetu"]},
  {"title":"Olibanum resin","by":"Peter Presslein","lic":"CC BY-SA 3.0","page":"https://commons.wikimedia.org/wiki/File:Olibanum_resin.jpg","names":["incense"]},
  {"title":"Ethiopian cross","by":"Muffet","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/53133240@N00/5624708032","names":["hand-cross"]},
  {"title":"Ethiopian - Pendant Cross - Walters 57225417","by":"Anonymous (Ethiopia)Unknown author","lic":"Public domain","page":"https://commons.wikimedia.org/wiki/File:Ethiopian_-_Pendant_Cross_-_Walters_57225417.jpg","names":["neck-cross"]},
  {"title":"Bete Giyorgis 01","by":"Bernard Gagnon","lic":"CC BY-SA 3.0","page":"https://commons.wikimedia.org/wiki/File:Bete_Giyorgis_01.jpg","names":["lalibela"]},
  {"title":"Samsung Galaxy A14 20240313 162805","by":"PoetVeches","lic":"CC BY-SA 4.0","page":"https://commons.wikimedia.org/wiki/File:Samsung_Galaxy_A14_20240313_162805.jpg","names":["samsung-a14"]},
  {"title":"White Toyota Vitz (XP90)","by":"arakaki","lic":"Public domain","page":"https://commons.wikimedia.org/wiki/File:White_Toyota_Vitz_(XP90).jpg","names":["vitz"]},
  {"title":"Toyota HiLux Vs Volkswagen Amarok Comparison Test","by":"The National Roads and Motorists' Association","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/54731423@N04/7066212187","names":["hilux"]},
  {"title":"On The Road To Simien Mountains National Park, Ethiopia (2441692259)","by":"A. Davey from Where I Live Now: Pacific Northwest","lic":"CC BY 2.0","page":"https://commons.wikimedia.org/wiki/File:On_The_Road_To_Simien_Mountains_National_Park,_Ethiopia_(2441692259).jpg","names":["isuzu"]},
  {"title":"Close up of stacked cement bags","by":"Ivan Radic","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/26344495@N05/50550618521","names":["cement"]},
  {"title":"A collection of yellow beeswax candles, varying in thickness, hang from thin white wicks against a light wooden backgrou","by":"Bigul Malayi","lic":"CC0 1.0","page":"https://wordpress.org/photos/photo/66567eae3f/","names":["candles"]},
  {"title":"Beeswax Candles","by":"veggiefrog","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/72139255@N00/3048487229","names":["candle-light"]},
  {"title":"Shampoo and conditioner","by":"Clean Wal-Mart","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/33677599@N00/396136219","names":["shampoo"]},
  {"title":"Shampoo","by":"Clean Wal-Mart","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/33677599@N00/427610779","names":["shampoo-shelf"]},
  {"title":"3 bottles beard oil, blank","by":"Unknown","lic":"CC0 1.0","page":"https://www.rawpixel.com/image/11515788/bottles-beard-oil-blank-label","names":["hair-oil"]},
  {"title":"Pickpocket - Allium Leather Bag","by":"ateodolinda","lic":"CC BY-SA 2.0","page":"https://www.flickr.com/photos/24047396@N08/9412063977","names":["leather-bag"]},
  {"title":"Brown Leather","by":"Piotr Lohunko","lic":"CC0 1.0","page":"https://stocksnap.io/photo/brown-leather-DFDGN6Q757","names":["belt"]},
  {"title":"Ceremonial Scarf (bufando ufanta) Aymara","by":"artinstitutechicago","lic":"CC0 1.0","page":"https://www.rawpixel.com/image/9702392/ceremonial-scarf-bufando-ufanta-aymara","names":["scarf"]},
  {"title":"Ethiopian and Eritrean Mesob","by":"Betselot Yergalem","lic":"CC BY-SA 4.0","page":"https://commons.wikimedia.org/wiki/File:Ethiopian_and_Eritrean_Mesob.jpg","names":["basket"]},
  {"title":"Cooking Pots","by":"Prayitno / Thank you for (12 millions +) view","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/34128007@N04/11445768115","names":["clay-pots"]},
  {"title":"Piaggio Liberty with Top Box","by":"Alex Borland","lic":"CC0","page":"https://commons.wikimedia.org/wiki/File:Piaggio_Liberty_with_Top_Box.jpg","names":["scooter"]},
  {"title":"Living room furniture, interior design","by":"Unknown","lic":"CC0 1.0","page":"https://www.rawpixel.com/image/6035273/photo-image-frames-public-domain-house","names":["apartment"]},
  {"title":"Hotel Room Bed Riviera Hotel Las Vegas Strip September 2008","by":"mrkathika","lic":"CC BY-SA 2.0","page":"https://www.flickr.com/photos/23842402@N07/2896595818","names":["room"]},
  {"title":"Electrician installing socket 20160817","by":"Santeri Viinamäki","lic":"CC BY-SA 4.0","page":"https://commons.wikimedia.org/wiki/File:Electrician_installing_socket_20160817.jpg","names":["electric"]},
  {"title":"Shovel, wheelbarrow and wooden planks leaning on a brick wall. Construction concept","by":"Ivan Radic","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/26344495@N05/50554480796","names":["masonry"]},
  {"title":"Apprentice Electrician","by":"Chris Hunkeler","lic":"CC BY-SA 2.0","page":"https://www.flickr.com/photos/14913305@N00/7170645458","names":["renovation"]},
  {"title":"Office Work","by":"Fabian Irsara","lic":"CC0 1.0","page":"https://stocksnap.io/photo/office-work-X4AAF4SU9Q","names":["design"]},
  {"title":"Office Work","by":"Negative Space","lic":"CC0 1.0","page":"https://stocksnap.io/photo/office-work-QK8UF7C718","names":["phone"]},
  {"title":"Office Work","by":"WDnet Studio","lic":"CC0 1.0","page":"https://stocksnap.io/photo/office-work-WRO65AZI5C","names":["accounts"]},
  {"title":"Free open notebook, pens pencils","by":"Unknown","lic":"CC0 1.0","page":"https://www.rawpixel.com/image/5916411/photo-image-public-domain-notebook-pens","names":["notebook"]},
  {"title":"","by":"Unknown","lic":"CC0 1.0","page":"https://www.rawpixel.com/image/5971722/free-public-domain-cc0-photo","names":["study"]},
  {"title":"Blank page of a notebook","by":"Markus Spiske","lic":"CC0 1.0","page":"https://www.rawpixel.com/image/432898/free-photo-image-open-book-writer","names":["book"]},
  {"title":"Laptop Work","by":"Matt Moloney","lic":"CC0 1.0","page":"https://stocksnap.io/photo/laptop-work-8Q2MXCDVMY","names":["office"]},
  {"title":"Tuk-tuk in Mek'ele","by":"Bernard Gagnon","lic":"CC BY-SA 3.0","page":"https://commons.wikimedia.org/wiki/File:Tuk-tuk_in_Mek%27ele.jpg","names":["bajaj"]},
  {"title":"Peruvian market goods","by":"quinet","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/91994044@N00/94848374","names":["grain"]},
  {"title":"Lenovo ThinkPad T490","by":"P2u111","lic":"CC BY 4.0","page":"https://commons.wikimedia.org/wiki/File:Lenovo_ThinkPad_T490.jpg","names":["laptop"]},
  {"title":"Hair salon was nice","by":"ravik694","lic":"CC BY-SA 2.0","page":"https://www.flickr.com/photos/66621323@N00/458327210","names":["salon"]},
  {"title":"brick and plaster texture","by":"† David Gunter","lic":"CC BY 2.0","page":"https://www.flickr.com/photos/23812004@N03/3937990893","names":["plaster"]},
  {"title":"Shiro Meda clothing market","by":"Lucy Shaw","lic":"CC BY-SA 4.0","page":"https://commons.wikimedia.org/wiki/File:Shiro_Meda_clothing_market.jpg","names":["shiro-meda"]},
];
const LICENCE = { 'CC0': 'publicdomain/zero/1.0/', 'CC0 1.0': 'publicdomain/zero/1.0/' };
export function licenceUrl(l) {
  if (LICENCE[l]) return 'https://creativecommons.org/' + LICENCE[l];
  const m = /^CC (BY(?:-SA)?) (\d\.\d)/i.exec(l);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : null;
}
const T = { title: ['የፎቶ ባለቤቶች', 'Photo credits'], intro: ['በNekir ማሳያ ላይ ያሉት ፎቶዎች በነጻ ፈቃድ የተጋሩ እውነተኛ ፎቶዎች ናቸው። መጠናቸው ተቀንሷል፤ አንዳንዶቹም ተቆርጠዋል። ፎቶ አንሺዎቹ ከNekir ጋር ግንኙነት የላቸውም።',
  'The photos in the Nekir demo are real photographs shared under free licences. They were made smaller and some were cropped. The photographers are not connected with Nekir.'], back: ['ተመለስ', 'Back'] };
export function creditsScreen() {
  const en = getLang() === 'en', t = k => esc(T[k][en ? 1 : 0]);
  return `<div class="stack-lg credits"><a class="small muted" href="#/">← ${t('back')}</a><div class="stack"><h1>${t('title')}</h1><p class="muted">${t('intro')}</p></div>
    <ul>${CREDITS.map(g => { const u = licenceUrl(g.lic); return `<li><span class="credit-pics">${g.names.map(n => `<img src="img/${esc(n)}-s.webp" alt="" loading="lazy" width="56" height="56">`).join('')}</span>
      <span class="grow"><a class="link" href="${esc(g.page)}" target="_blank" rel="noopener">${esc(g.title)}</a><small>${esc(g.by)} · ${u ? `<a class="link" href="${u}" target="_blank" rel="noopener license">${esc(g.lic)}</a>` : esc(g.lic)}</small></span></li>`; }).join('')}</ul>
    <p class="muted">${en ? 'Category pictures' : 'የክፍል ሥዕሎች'}: <a class="link" href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noopener">Fluent Emoji</a> · Microsoft · <a class="link" href="https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE" target="_blank" rel="noopener license">MIT</a></p></div>`;
}
