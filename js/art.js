// Nekir's own drawings, in the pigments of the manuscripts: flat colour inside a soot-ink line.
// They stand in wherever a post or product has no photo, and on the home page's sections.
// Every drawing is one <symbol>, put in the page once (mountArt); cards only point at it, so a long list stays light.
// Respect rules (docs/design-system.md): no cross, icon or church seal is ever drawn on a product.

const K = '#1f1a14', R = '#b3311f', O = '#c8962e', Y = '#ebbd55', M = '#3a7a55', B = '#2f4a8a', S = '#9cc3d5', C = '#fdf6e6', N = '#8a5a34', P = '#e9a98f', D = '#3b2c22', W = '#e6dcc4';
const f = (fill, d, more = '') => `<path fill="${fill}" d="${d}" ${more}/>`;
const l = (d, color = K, w = 3) => `<path fill="none" stroke="${color}" stroke-width="${w}" d="${d}"/>`;
const c = (fill, x, y, r) => `<circle fill="${fill}" cx="${x}" cy="${y}" r="${r}"/>`;
const r = (fill, x, y, w, h, rx = 2) => `<rect fill="${fill}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const plain = s => `<g stroke="none">${s}</g>`;
// a row of woven diamonds: the tibeb border on cloth
const weave = (x, y, n, s = 5, colors = [R, O, M, B]) => plain(Array.from({ length: n }, (_, i) => f(colors[i % colors.length], `M${x + i * s * 2} ${y}l${s} ${s}-${s} ${s}-${s}-${s}z`)).join(''));
const wheel = (x, y, q = 9) => c(D, x, y, q) + plain(c(W, x, y, q * .42));

const A = {
  // the coffee ceremony
  jebena: f(D, 'M60 103c-21 0-33-9-33-25 0-14 10-22 22-27l3-24h16l3 24c12 5 22 13 22 27 0 16-12 25-33 25z') + f(D, 'M36 59 17 41l5-5 23 14z') + l('M69 33c21-3 29 17 20 33', K, 6) + f(O, 'M50 27h20l-4-9H54z') + c(R, 60, 14, 4)
    + plain(f('#5a4536', 'M39 79c0-10 6-16 13-19-5 6-7 12-7 20 0 7 2 11 5 15-7-3-11-8-11-16z')) + f(O, 'M34 98h52l6 10H28z') + weave(38, 99, 5, 4, [R, M, B]),
  cup: f(C, 'M33 48h46v18c0 15-9 24-23 24S33 81 33 66z') + l('M79 54c16-3 16 22-2 20') + plain(f(D, 'M37 51h38v5H37z')) + weave(40, 63, 4, 5) + f(Y, 'M20 92h72c0 8-11 13-36 13S20 100 20 92z') + l('M47 38c-5-7 5-10 0-18M63 38c-5-7 5-10 0-18', N, 3),
  // cloth
  kemis: f(C, 'M46 16c4 7 24 7 28 0l17 12-8 17-9-4-1 14 17 48c-17 8-43 8-60 0l17-48-1-14-9 4-8-17z') + plain(f(O, 'M55 24h10l4 80c-6 1-12 1-18 0z')) + weave(60, 29, 1, 5, [R]) + weave(60, 42, 1, 5, [M]) + weave(60, 55, 1, 5, [B]) + weave(60, 69, 1, 5, [R]) + weave(60, 83, 1, 5, [M]) + l('M33 95c17 8 37 8 54 0', R) + l('M47 60h26', R),
  cloth: f(C, 'M18 72h84v24c0 5-3 8-8 8H26c-5 0-8-3-8-8z') + f(W, 'M18 48h84v26H18z') + f(C, 'M26 24h68c5 0 8 3 8 8v18H18V32c0-5 3-8 8-8z') + weave(28, 35, 7, 5.5) + weave(28, 57, 7, 5.5, [B, O, R, M]) + weave(28, 84, 7, 5.5, [M, R, B, O]) + l('M18 50h84M18 74h84'),
  gabi: f(C, 'M16 66h88v28c0 6-4 10-10 10H26c-6 0-10-4-10-10z') + f(C, 'M26 22h68c6 0 10 4 10 10v34H16V32c0-6 4-10 10-10z') + plain(r(M, 18, 34, 84, 6, 0) + r(R, 18, 43, 84, 4, 0) + r(M, 18, 50, 84, 6, 0) + r(M, 18, 84, 84, 5, 0)) + l('M16 66h88') + l('M30 104v7M42 104v7M54 104v7M66 104v7M78 104v7M90 104v7', N, 2.5),
  scarf: l('M14 22h92', K, 9) + l('M14 22h92', N, 4) + f('#8f2417', 'M62 22h28v66H62z') + f(R, 'M32 18h44v78H32z') + plain(r(Y, 32, 70, 44, 5, 0) + r(C, 32, 79, 44, 4, 0) + r(M, 32, 87, 44, 5, 0)) + weave(41, 44, 4, 5, [Y, C, Y, C]) + l('M36 96v10M45 96v10M54 96v10M63 96v10M72 96v10M83 88v9', R),
  // candles of beeswax, resin for burning
  candles: f(Y, 'M36 44h9v60h-9zM49 36h9v68h-9zM62 40h9v64h-9zM75 48h9v56h-9z') + f(R, 'M31 74h58v15H31z') + weave(40, 77, 5, 4.6, [O, C, O, C, O]) + plain([[40.5, 40], [53.5, 32], [66.5, 36], [79.5, 44]].map(([x, y]) => f('#e8772e', `M${x} ${y - 19}c8 9 6 17 0 17s-8-8 0-17z`) + f(Y, `M${x} ${y - 11}c4 5 3 9 0 9s-4-4 0-9z`)).join('')),
  resin: f(N, 'M18 64h84c0 22-16 36-42 36S18 86 18 64z') + weave(34, 74, 6, 5, [O, R, O, M]) + f(Y, 'M30 62l7-14 13 2 4 12zM50 62l4-20 15-2 6 22zM72 62l6-13 12 4 2 9z') + plain(f(C, 'M57 46l8-1-3 8zM37 52l6 1-4 5z')) + l('M60 33c-9-9 9-11 0-22', N),
  basket: f(O, 'M24 66h72l-9 36H33z') + f(Y, 'M18 56h84v13H18z') + f(R, 'M60 14c20 6 33 22 36 42H24c3-20 16-36 36-42z') + plain(f(Y, 'M36 37h48l5 8H31z') + f(M, 'M47 24h26l5 6H42z')) + c(O, 60, 13, 4) + weave(36, 78, 5, 6, [R, M, B, M, R]),
  bag: f(N, 'M22 48h76l-6 54H28z') + l('M42 50V34c0-21 36-21 36 0v16', K, 6) + f('#a8713f', 'M22 46h76v16c-18 15-58 15-76 0z') + r(Y, 53, 63, 14, 13) + plain(`<path fill="none" stroke="${Y}" stroke-width="2" stroke-dasharray="4 4" d="M33 94h54"/>`),
  belt: l('M60 60m-34 0a34 30 0 1 0 68 0a34 30 0 1 0-68 0', K, 19) + l('M60 60m-34 0a34 30 0 1 0 68 0a34 30 0 1 0-68 0', N, 13) + r(Y, 44, 76, 32, 27, 4) + r(N, 52, 83, 16, 13, 1) + l('M60 83v13'),
  pot: f(D, 'M20 54h80c5 34-13 50-40 50S15 88 20 54z') + f('#57402f', 'M16 45h88v12H16z') + f(D, 'M30 45c4-13 14-20 30-20s26 7 30 20z') + c(O, 60, 21, 5) + l('M33 73c16 8 38 8 54 0', O),
  bottle: f(M, 'M38 47h44v49c0 5-4 8-8 8H46c-4 0-8-3-8-8z') + r(C, 38, 60, 44, 26, 0) + f(O, 'M49 33h22v14H49z') + f(R, 'M54 22h14c9 0 12 3 12 8H54z') + weave(48, 68, 4, 5),
  jar: f(B, 'M28 48h64v46c0 6-4 10-10 10H38c-6 0-10-4-10-10z') + r(O, 24, 32, 72, 17, 4) + r(C, 28, 61, 64, 24, 0) + weave(40, 67, 5, 5) + l('M36 40h48', N),
  honey: f(Y, 'M32 46h56l6 16-4 34c-1 5-4 8-9 8H39c-5 0-8-3-9-8l-4-34z') + r(R, 34, 28, 52, 17, 3) + plain(f('#e8962e', 'M30 70h60l-3 28c-1 3-3 4-6 4H39c-3 0-5-1-6-4z')) + f(C, 'M60 58l12 7v14l-12 7-12-7V65z'),
  // electronics
  phone: r(D, 34, 12, 52, 96, 9) + r(S, 40, 22, 40, 70, 2) + plain(f(M, 'M40 92V78l13-14 10 9 8-10 9 9v20z') + c(Y, 69, 38, 7)) + l('M54 100h12', C),
  laptop: r(D, 24, 24, 72, 54, 6) + r(S, 31, 31, 58, 40, 1) + f(W, 'M14 82h92l6 14c0 3-2 5-5 5H13c-3 0-5-2-5-5z') + plain(f(B, 'M37 38h24v5H37zM37 48h38v4H37zM37 57h30v4H37z') + c(R, 79, 41, 5)) + l('M50 93h20'),
  // building
  cement: f(W, 'M24 24l8-8 10 5 10-5 9 5 10-5 9 5 8-5 8 8-3 37 3 41-8 5H32l-8-5 3-41z') + r(B, 27, 48, 66, 33, 0) + plain(f(C, 'M38 72l12-18 8 11 6-7 18 14z')) + l('M31 34h58', K, 2) + plain(c(N, 30, 108, 4) + c(N, 95, 106, 5)),
  trowel: f(W, 'M18 98 34 46l34 34z') + l('M51 63l16-16V34', K, 7) + f(R, 'M60 33l30-21 12 15-31 21z') + plain(f(C, 'M25 90l12-35 8 8z')) + r(N, 66, 84, 36, 19, 2) + l('M84 84v19M66 94h36', C, 2),
  bulb: f(Y, 'M60 14c22 0 35 15 35 34 0 21-18 25-18 39H43c0-14-18-18-18-39 0-19 13-34 35-34z') + r(W, 44, 87, 32, 18, 4) + l('M44 96h32') + l('M51 84V62l9 8 9-8v22', R) + l('M12 48H5M115 48h-7M22 14l5 5M98 14l-5 5', O),
  // moving
  car: f(C, 'M8 77c0-13 5-17 18-19l17-22c3-4 6-5 11-5h24c5 0 8 1 11 5l12 21c9 2 12 7 12 17v15H8z') + f(S, 'M36 57l12-16c1-2 3-3 5-3h9v19zM69 38h9c3 0 5 1 6 3l9 16H69z') + plain(r(R, 10, 75, 101, 4, 0)) + wheel(32, 90, 11) + wheel(89, 90, 11) + c(Y, 14, 70, 3),
  minibus: f(C, 'M8 32c0-5 3-8 8-8h74c8 0 12 4 14 10l8 28v28H8z') + f(B, 'M8 59h103l1 5v26H8z') + r(S, 16, 34, 18, 18) + r(S, 39, 34, 18, 18) + r(S, 62, 34, 18, 18) + f(S, 'M86 34h7c3 0 5 2 6 4l5 14H86z') + wheel(31, 91, 11) + wheel(87, 91, 11) + c(Y, 107, 72, 4) + l('M60 59v31', K, 2),
  bajaj: f(B, 'M14 62h50v10h22l-3-12 12 2c7 5 10 12 10 20v6H14c-4-8-4-18 0-26z') + f(S, 'M74 34l12 2 11 26-15-2z') + f(D, 'M28 48h14c4 0 6 2 6 6v10H28z') + l('M20 62 24 32M66 70V32M84 34l13 29', K, 4) + f(C, 'M14 33c2-12 8-15 18-15h40c10 0 14 5 17 17-24 4-50 4-75-2z') + plain(r(Y, 12, 76, 92, 5, 0) + r(R, 24, 26, 56, 4, 0)) + wheel(32, 92, 11) + wheel(94, 94, 9) + c(Y, 101, 73, 3.5),
  scooter: l('M78 33h11l11 45', K, 5) + f(R, 'M22 72c10-11 26-13 41-8l17-21 9 5-6 34H47c-2-11-15-14-25-10z') + r(O, 13, 34, 37, 32, 3) + l('M31 34v32M13 48h37', K, 2) + wheel(30, 90, 12) + wheel(96, 90, 12) + f(D, 'M47 59h21l-3 8H47z'),
  truck: r(O, 6, 34, 66, 48, 3) + f(R, 'M72 46h19c5 0 8 2 10 6l11 18v15H72z') + f(S, 'M81 54h9c3 0 4 1 5 3l6 13H81z') + wheel(28, 88, 11) + wheel(89, 88, 11) + weave(18, 50, 5, 5, [R, C, M, C, B]),
  // homes, work, places
  house: r(W, 22, 26, 48, 78, 2) + r(P, 64, 50, 38, 54, 2) + plain([34, 50, 66, 82].map((y, i) => r(i % 2 ? Y : S, 30, y, 12, 9, 1) + r(i % 2 ? S : Y, 50, y, 12, 9, 1)).join('') + r(S, 72, 59, 9, 10, 1) + r(Y, 86, 59, 9, 10, 1)) + f(R, 'M76 82h14v22H76z') + l('M18 26h56M60 50h46', K, 4) + l('M10 104h100') + f(M, 'M12 104c-5-13 3-21 9-21s13 9 9 21z'),
  briefcase: r(N, 14, 40, 92, 62, 8) + l('M44 40V29c0-4 3-7 7-7h18c4 0 7 3 7 7v11', K, 5) + f('#a8713f', 'M14 48c0-5 3-8 8-8h76c5 0 8 3 8 8v14c-26 12-66 12-92 0z') + r(Y, 51, 60, 18, 16, 3),
  pen: f(Y, 'M33 84 80 24l16 12-47 60-20 8z') + f(C, 'M33 84l16 12-20 8z') + f(R, 'M80 24l7-9 16 12-7 9z') + plain(f(K, 'M32 96l5 4-8 4z')) + l('M60 105c10-9 15 5 24-2s14-1 20-2', B, 4) + plain(c(R, 24, 34, 8) + c(M, 42, 24, 8) + c(B, 24, 54, 8)),
  tools: f(W, 'M22 22c-8 11 0 25 13 24l42 48c8 9 21-3 13-12L47 35c2-12-9-21-21-17l8 10-6 9z') + f(N, 'M71 52l16-16 9 9-16 16zM50 73l-28 27c-5 5-13-3-8-9l28-26z') + f(D, 'M76 24l10-10c9 1 20 9 23 23l-11 12z'),
  sack: f(N, 'M18 62c0-10 4-14 6-20h30c2 6 7 10 7 20l3 34c0 6-4 9-9 9H23c-5 0-9-3-9-9z') + f('#c39a63', 'M50 52c0-13 5-17 7-24h36c2 7 8 11 8 24l4 43c0 7-4 10-10 10H56c-6 0-10-3-10-10z') + f(C, 'M55 31c9-10 31-10 40 0l-4 8H59z') + plain(c(O, 66, 31, 2) + c(O, 75, 28, 2) + c(O, 84, 31, 2)) + r(R, 57, 66, 36, 18, 2) + weave(64, 70, 4, 5, [C, Y, C, Y]),
  meal: c(N, 60, 64, 46) + c('#d9b98c', 60, 64, 38) + plain(c(R, 46, 52, 9) + c(M, 70, 48, 9) + c(Y, 78, 68, 9) + c(O, 60, 82, 9) + c(M, 41, 73, 8) + c('#7b2a1a', 60, 65, 8) + [[30, 58], [52, 35], [88, 56], [86, 82], [44, 92], [68, 97]].map(([x, y]) => c('#b98f5d', x, y, 1.8)).join('')),
  bed: r(N, 10, 30, 10, 74, 3) + r(N, 100, 54, 10, 50, 3) + r(W, 18, 66, 84, 24, 3) + f(R, 'M48 58h46c5 0 8 3 8 8v15H48z') + r(C, 23, 51, 27, 17, 6) + weave(58, 65, 5, 4.6, [Y, C, M, C, Y]) + l('M18 90h84', K, 4) + f(Y, 'M86 16c-9 2-13 12-8 20 4 6 12 8 18 4-9-2-15-12-10-24z'),
  comb: f(O, 'M28 14h16c5 0 8 3 8 8v74c0 5-3 8-8 8H28z') + l('M28 28H14M28 38H14M28 48H14M28 58H14M28 68H14M28 78H14M28 88H14', K, 4) + l('M100 22 70 74M68 26l28 50', K, 7) + l('M100 22 70 74M68 26l28 50', W, 3) + `<circle fill="none" stroke="${R}" stroke-width="7" cx="66" cy="87" r="11"/><circle fill="none" stroke="${R}" stroke-width="7" cx="98" cy="88" r="11"/>`,
  trip: c('#f7dfb0', 60, 60, 50) + plain(c(R, 82, 36, 10) + f('#b4744d', 'M12 80c-1-10 0-22 4-32l10-1 5-13h18l6 18 8 3 4-13h18l5 16 14 3c5 13 4 24 0 34z') + f(Y, 'M26 47l5-13h18l6 18zM63 55l4-13h18l5 16z') + f(M, 'M13 78c28-9 56-8 95-3-7 21-25 35-48 35S19 98 13 78z')) + `<path fill="none" stroke="${C}" stroke-width="4" stroke-dasharray="8 7" d="M28 96c16-9 34 1 62-11"/><circle fill="none" cx="60" cy="60" r="50"/>`,
  // learning, services, bids
  book: f(C, 'M60 32c-14-9-30-10-48-7v66c18-3 34-2 48 8 14-10 30-11 48-8V25c-18-3-34-2-48 7z') + l('M60 32v67') + l('M22 42c10-1 19 0 28 5M22 55c10-1 19 0 28 5M70 60c9-5 18-6 28-5M70 73c9-5 18-6 28-5', N, 2.5) + plain(f(R, 'M22 66h14v3H22zM70 46h14v3H70z')) + f(R, 'M84 24v31l7-6 7 6V24z'),
  gavel: f(N, 'M48 40l14-14 34 34-14 14z') + r(O, 0, 0, 22, 11, 3).replace('<rect', '<rect transform="translate(58 14) rotate(45)"') + r(O, 0, 0, 22, 11, 3).replace('<rect', '<rect transform="translate(95 51) rotate(45)"') + l('M66 54 22 98', K, 11) + l('M66 54 22 98', '#a8713f', 5) + r(D, 62, 92, 46, 12, 3),
  horn: f(R, 'M28 50 84 22v72L28 70z') + r(Y, 14, 48, 17, 24, 5) + f(D, 'M34 72l12 4 4 24H38z') + `<ellipse fill="${C}" cx="85" cy="58" rx="10" ry="36"/>` + l('M102 40l9-6M105 58h10M102 76l9 6', O, 4),
  bank: f(W, 'M10 48 60 18l50 30v8H10z') + r(C, 20, 56, 13, 34, 0) + r(C, 43, 56, 13, 34, 0) + r(C, 65, 56, 13, 34, 0) + r(C, 88, 56, 13, 34, 0) + r(O, 10, 90, 100, 14, 2) + c(Y, 60, 39, 9) + l('M60 35v8', R),
  coins: [86, 74, 62, 50].map(y => `<ellipse fill="${Y}" cx="44" cy="${y + 8}" rx="30" ry="11"/>`).join('') + [92, 81].map(y => `<ellipse fill="${O}" cx="85" cy="${y}" rx="26" ry="10"/>`).join('') + f(M, 'M44 48c-2-19 7-30 25-32 1 18-8 29-25 32z') + l('M44 48c5-11 11-17 18-24', K, 2),
  stall: f(N, 'M18 58h6v46h-6zM96 58h6v46h-6z') + r('#a8713f', 14, 78, 92, 26, 2) + plain(c(R, 34, 73, 8) + c(M, 50, 72, 8) + c(Y, 66, 73, 8) + c(R, 82, 72, 8)) + f(C, 'M16 24h88l10 30H6z') + plain(f(R, 'M16 24h15L24 54H6zM47 24h14v30H42zM77 24h14l7 30H78z')) + f(C, 'M6 54c0 12 18 12 18 0 0 12 18 12 18 0 0 12 18 12 18 0 0 12 19 12 19 0 0 12 18 12 18 0 0 12 17 12 17 0z') + l('M16 24h88') + weave(28, 86, 7, 5),
  box: f('#c39a63', 'M14 40 60 20l46 20v44l-46 22-46-22z') + f('#dcb985', 'M14 40 60 20l46 20-46 20z') + l('M60 60v46') + f(R, 'M37 30l46 20v13l-9-3v-6L28 34z') + plain(f(N, 'M70 88l14-7v7l-14 7z')),
};

// what to draw: first the words in the title (Amharic or English), then the category, then its section
const WORDS = [
  [/ጀበና|jebena|coffee ?pot/i, 'jebena'], [/ስኒ|ቡና|coffee|\bcups?\b/i, 'cup'], [/ቀሚስ|dress|kemis/i, 'kemis'], [/ሻርፕ|scarf/i, 'scarf'], [/ጋቢ|gabi/i, 'gabi'], [/ነጠላ|ጨርቅ|netela|fabric|cloth\b/i, 'cloth'],
  [/ጧፍ|ሻማ|candle/i, 'candles'], [/እጣን|ዕጣን|incense/i, 'resin'], [/ሙዳይ|መሶብ|ቅርጫት|basket|mesob/i, 'basket'], [/ቀበቶ|\bbelts?\b/i, 'belt'], [/ቦርሳ|\bbags?\b/i, 'bag'], [/ድስት|\bpots?\b/i, 'pot'],
  [/ሻምፖ|shampoo/i, 'bottle'], [/ቅባት|cream|lotion/i, 'jar'], [/ማር(?![ሀ-፿])|honey/i, 'honey'], [/ላፕቶፕ|ኮምፒ|laptop|computer/i, 'laptop'], [/ስልክ|ሳምሰንግ|አይፎን|phone|samsung|tecno/i, 'phone'],
  [/ሲሚንቶ|cement/i, 'cement'], [/ጤፍ|ስንዴ|እህል|teff|wheat|grain/i, 'sack'], [/ዲዛይን|design|logo/i, 'pen'], [/ሱቅ|ሻጭ|shop|seller/i, 'stall'],
];
const CATS = {
  'goods-construction': 'cement', 'goods-clothing': 'kemis', 'goods-cosmetics': 'bottle', 'goods-electronics': 'phone', property: 'house', vehicles: 'car',
  'job-freelance': 'pen', trades: 'tools', 'trade-electrician': 'bulb', 'trade-mason': 'trowel', 'trade-plasterer': 'trowel', 'wholesale-food': 'sack', 'wholesale-construction': 'cement', 'wholesale-clothing': 'cloth',
  lodging: 'bed', restaurants: 'meal', salons: 'comb', trips: 'trip', 'passenger-transport': 'minibus', delivery: 'scooter', freight: 'truck', advertising: 'horn', microfinance: 'coins', banks: 'bank',
  'tender-vehicles': 'car', 'tender-projects': 'gavel', elearning: 'laptop',
};
export const DOOR_ART = { market: 'stall', work: 'briefcase', supply: 'sack', places: 'trip', learn: 'book', services: 'scooter', tender: 'gavel' };
export const ART_NAMES = Object.keys(A);
export const VEHICLE_ART = { motorbike: 'scooter', bajaj: 'bajaj', car: 'car', minivan: 'minibus', truck: 'truck' };
// an empty page shows a drawing too: which one goes with which kind of emptiness
const EMPTY_ART = { search: 'basket', chat: 'cup', deals: 'coins', plus: 'pen', bag: 'basket', box: 'box', lost: 'trip', user: 'jebena', heart: 'kemis' };
export const emptyArt = kind => `<span class="empty-art">${art(EMPTY_ART[kind] ?? 'basket')}</span>`;
export function artName({ title = '', category = '', door = '' } = {}) {
  const word = /መስቀል|\bcross\b/i.test(title) ? 'box' : WORDS.find(([re]) => re.test(title))?.[1];   // a cross is sold, never drawn
  // words about goods should not repaint a job, a place or a service
  const goods = !door || ['market', 'supply'].includes(door) || category === 'job-freelance' || category === 'jobs';
  return (goods && word) || CATS[category] || DOOR_ART[door] || 'box';
}
// goods get one of five colours from their name, so a page of them is a market, not a wall
export const paint = name => [...String(name ?? '')].reduce((n, ch) => n + ch.codePointAt(0), 0) % 5;
export const art = (name, cls = '') => `<svg class="art ${cls}" viewBox="0 0 120 120" aria-hidden="true"><use href="#art-${A[name] ? name : 'box'}"/></svg>`;

export const artSprite = () => `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(A).map(([k, v]) =>
  `<symbol id="art-${k}" viewBox="0 0 120 120"><g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${v}</g></symbol>`).join('')}</defs></svg>`;
export function mountArt(doc = globalThis.document) {
  if (!doc || doc.getElementById('art-sprite')) return;
  const box = doc.createElement('div'); box.id = 'art-sprite'; box.innerHTML = artSprite(); doc.body.prepend(box);
}

// ---------- the scene on the home page: the highlands, a market day, the road ----------
// The sky follows the clock (dawn, day, dusk); the night theme always shows the night. Layers carry data-depth so
// motion.js can shift them a little; the vehicles are moved by CSS. Colours are CSS variables set in scene.css.
export const skyTime = h => (h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 16 ? 'day' : 'dusk');
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0c1-20-2-30-14-44M0 0c2-22 3-30 15-42" fill="none" stroke="var(--sc-ink)" stroke-width="4"/><path fill="var(--sc-tree)" d="M-48-46c4-13 24-19 46-18 24-2 46 5 50 17-12 8-30 5-48 6-20 1-36 3-48-5z"/><path fill="var(--sc-tree2)" d="M-30-57c10-9 46-11 60-1-18 2-40 0-60 1z"/></g>`;
const tukul = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="var(--sc-wall)" d="M-26-30h52V0h-52z"/><path fill="var(--sc-ink)" d="M-7-20H7V0H-7z"/><path fill="var(--sc-thatch)" d="M0-70c8 18 24 32 40 42-24 6-56 6-80 0 16-10 32-24 40-42z"/><path fill="none" stroke="var(--sc-ink)" stroke-opacity=".35" stroke-width="2" d="M0-62v34M-8-52l-12 22M8-52l12 22"/></g>`;
const person = (x, y, cloth, band, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${cloth}" d="M-11 0c0-24 3-36 11-38 8 2 11 14 11 38z"/><path fill="${band}" d="M-11-5h22v5h-22z"/><circle fill="#6b4226" cy="-45" r="7"/><path fill="${cloth}" d="M-8-44c0-12 16-12 16 0 2 6 3 9 2 13-4-3-5-9-5-14-4-4-7-4-10 0 0 5-1 11-5 14-1-4 0-7 2-13z"/></g>`;
const layer = (depth, body) => `<svg class="layer" data-depth="${depth}" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice">${body}</svg>`;
const prop = (name, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 120 120"><use href="#art-${name}"/></svg>`;
export function scene(hour = new Date().getHours()) {
  const stars = [[860, 30], [930, 120], [1010, 44], [1190, 60], [1290, 140], [1380, 50], [1250, 20], [1400, 170], [880, 176]];      // kept right of the headline
  return `<div class="scene" data-sky="${skyTime(hour)}" aria-hidden="true">
    ${layer(8, `<g class="stars">${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.8 : 2.8}"/>`).join('')}</g>
      <g class="sun"><circle class="halo" cx="1060" cy="170" r="104"/><circle class="disc" cx="1060" cy="170" r="58"/></g><path class="crescent" d="M1078 118a58 58 0 1 0 36 80 46 46 0 0 1-36-80z"/>`)}
    <svg class="cloud c1" viewBox="0 0 120 44"><path d="M16 40c-20-2-18-26 4-28 6-16 34-16 44 0 14-10 36-2 36 12 18 0 18 15 2 16z"/></svg><svg class="cloud c2" viewBox="0 0 120 44"><path d="M16 40c-20-2-18-26 4-28 6-16 34-16 44 0 14-10 36-2 36 12 18 0 18 15 2 16z"/></svg>
    ${layer(16, `<path fill="var(--sc-far)" d="M-40 420V286l98-12 22-58h104l30 62 62 14 30-92h122l22 84 78 10 42 34 74-8 26-74h88l26-40h76l32 118 64 12 36-58h92l28 70 98 10 38-64h66l26 40 40 10v76z"/><path fill="var(--sc-far2)" d="M80 216h104l8 16H74zM306 200h122l5 18H300zM784 206h76l5 18h-92zM670 246h88l-10 18h-84zM992 278h92l7 17H982zM1248 294h66l10 15h-85z" opacity=".9"/>`)}
    ${layer(28, `<path fill="var(--sc-mid)" d="M-40 470V376c120-56 230-68 340-34 90 28 170 26 262-8 128-46 250-42 372 4 108 40 210 22 300-14 92-36 170-30 246-6v152z"/>
      <path fill="none" stroke="var(--sc-mid2)" stroke-width="5" stroke-linecap="round" d="M40 384c70-28 156-34 236-12M60 404c70-24 160-28 250-6M640 366c80-28 176-26 262 2M662 388c80-24 170-22 260 4M1210 372c54-22 110-28 180-18M1200 394c60-22 130-28 214-16"/>`)}
    ${layer(0, `<path fill="var(--sc-near)" d="M0 560V424c120-32 250-30 380-8 170 28 310 22 470 0 200-28 390-22 590 12v132z"/>${tukul(236, 452, .95)}${tukul(346, 458, .72)}${tree(112, 452, 1.05)}${tree(1356, 456, 1.2)}${tree(704, 440, .62)}
      <path fill="var(--sc-road)" d="M0 486h1440v74H0z"/><path fill="var(--sc-verge)" d="M0 480h1440v8H0z"/><path fill="none" stroke="var(--sc-dash)" stroke-width="5" stroke-dasharray="34 30" d="M0 528h1440"/>
      ${prop('stall', 1080, 352, 136)}${prop('basket', 1214, 430, 56)}${prop('sack', 1034, 428, 56)}${person(1010, 486, '#fdf6e6', '#b3311f', 1.15)}${person(1292, 486, '#fdf6e6', '#3a7a55', 1.1)}${person(966, 487, '#5d7bc0', '#c8962e', .95)}`)}
    ${art('minibus', 'drive d1')}${art('bajaj', 'drive d2')}${art('scooter', 'drive d3')}</div>`;
}
