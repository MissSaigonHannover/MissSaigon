(() => {
const S = window.SITE, MENU = window.MENU, PHOTOS = new Set(window.PHOTOS);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = f => { try { return f(); } catch { return null; } }; // storage throws when the browser blocks it
let lang = safe(() => localStorage.getItem('ms-lang')) === 'en' ? 'en' : 'de';
const T = (de, en) => lang === 'en' ? en : de;
// raise ?v= after replacing dish photos, so browsers drop their cached copy
const FOOD = nr => 'assets/food/' + nr + '.webp?v=3';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- contact from config ---------- */
$$('.js-phone').forEach(e => e.textContent = S.phoneDisplay);
$$('.js-tel').forEach(e => e.href = 'tel:' + S.phoneLink);
$$('.js-street').forEach(e => e.textContent = S.street);
$$('.js-city').forEach(e => e.textContent = S.zipCity);
$('#routeLink').href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(S.mapsQuery);
if (S.googleReviews) $$('.js-reviews').forEach(e => e.href = S.googleReviews);
$('#year').textContent = new Date().getFullYear();

/* ---------- hours / open-now ---------- */
const DAYS = { de: ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'], en: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] };
const mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dayHours = d => S.closedDates.includes(ymd(d)) ? null : S.hours.find(h => h.day === d.getDay()) || null;
// wall-clock time in Hannover, whatever the visitor's own time zone is
function berlinNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return new Date(+p.year, p.month - 1, +p.day, +p.hour, +p.minute);
}
function status(now = berlinNow()) {
  const h = dayHours(now), n = now.getHours() * 60 + now.getMinutes();
  if (h && n >= mins(h.open) && n < mins(h.close)) {
    if (n >= mins(S.takeawayOnlyFrom)) return ['soon', T('Nur noch Abholung bis ' + h.close, 'Takeaway only until ' + h.close)];
    return ['open', T('Jetzt geöffnet, bis ' + h.close, 'Open now, until ' + h.close)];
  }
  if (h && n < mins(h.open)) return ['closed', T('Öffnet heute um ' + h.open, 'Opens today at ' + h.open)];
  for (let i = 1; i < 8; i++) {
    const d = new Date(now); d.setDate(d.getDate() + i);
    const x = dayHours(d);
    if (x) return ['closed', T('Geschlossen, öffnet ' + (i === 1 ? 'morgen' : DAYS.de[d.getDay()]) + ' ' + x.open, 'Closed, opens ' + (i === 1 ? 'tomorrow' : DAYS.en[d.getDay()]) + ' ' + x.open)];
  }
  return ['closed', T('Geschlossen', 'Closed')];
}
function renderStatus() {
  const [cls, txt] = status(), el = $('#status');
  el.className = 'status ' + cls; el.lastElementChild.textContent = txt;
  $$('.js-status').forEach(e => e.textContent = txt); // also under the hours in the hero (no room in the desktop header)
  // lunch card: say plainly whether there is lunch today; greyed out on weekends, closed days and after it ends
  const now = berlinNow(), n = now.getHours() * 60 + now.getMinutes(), L = S.lunch;
  const lunchDay = d => L.days.includes(d.getDay()) && dayHours(d);
  const today = lunchDay(now) && n < mins(L.until);
  let lt;
  if (today && n >= mins(L.from)) { const left = mins(L.until) - n; lt = T('Jetzt, noch ', 'Now, ') + Math.floor(left / 60) + ' h ' + (left % 60) + T(' min', ' min left'); }
  else if (today) lt = T('Heute ab ' + L.from + ' Uhr', 'Today from ' + L.from);
  else {
    let i = 1, d; do { d = new Date(now); d.setDate(d.getDate() + i); } while (!lunchDay(d) && ++i < 8);
    const when = i === 1 ? T('morgen', 'tomorrow') : DAYS[lang][d.getDay()];
    lt = T('Heute kein Mittagstisch, wieder ' + when + ' ab ' + L.from + ' Uhr', 'No lunch deal today, back ' + when + ' from ' + L.from);
  }
  $('#lunchCard').classList.toggle('off', !today);
  $$('#lunchCard .btn').forEach(b => { b.classList.toggle('btn-gold', !!today); b.classList.toggle('btn-line', !today); }); // no lunch today: the button steps back
  $('#lunchState').textContent = lt;
}
function renderHours() {
  const today = berlinNow().getDay(), t = $('#hoursTable');
  $$('tr', t).forEach(r => r.remove());
  const closedToday = !dayHours(berlinNow());
  [1,2,3,4,5,6,0].forEach(d => {
    const h = S.hours.find(x => x.day === d), tr = t.insertRow();
    if (d === today) tr.className = 'today';
    const th = document.createElement('th'); th.scope = 'row'; th.textContent = DAYS[lang][d]; tr.append(th);
    tr.insertCell().textContent = d === today && h && closedToday ? T('Heute geschlossen', 'Closed today')
      : h ? h.open + ' – ' + h.close + T(' Uhr', '') : T('Ruhetag', 'Closed');
  });
  const L = S.lunch, en = L.priceFrom.replace(',', '.');
  $$('.js-lunch-from').forEach(e => e.textContent = T('ab ' + L.priceFrom + ' €', 'from ' + en + ' €'));
  $$('.js-lunch-hours').forEach(e => e.textContent = L.from + ' – ' + L.until + T(' Uhr', ''));
  $$('.js-transit').forEach(e => e.textContent = T(S.transitDe, S.transitEn));
  const all = S.hours.length === 7 && S.hours.every(h => h.open === S.hours[0].open && h.close === S.hours[0].close);
  $$('.js-hours').forEach(e => e.textContent = all ? S.hours[0].open + ' – ' + S.hours[0].close + T(' Uhr', '') : T('siehe Öffnungszeiten', 'see opening hours'));
}

/* ---------- menu data ---------- */
const ICON = { v: 'i-leaf', t: 'i-tofu', e: 'i-egg', g: 'i-shrimp', h: 'i-chili', n: 'i-noodle', s: 'i-soup', c: 'i-chicken', d: 'i-duck' };
const TAGNAME = { v: ['vegetarisch','vegetarian'], t: ['Tofu','tofu'], e: ['Ei','egg'], g: ['Garnelen','shrimps'], h: ['scharf','spicy'], n: ['gebratene Nudeln','fried noodles'], s: ['Suppe','soup'], c: ['Huhn','chicken'], d: ['Ente','duck'] };
// icon order (owner rule): vegetarian – soup / noodles – ingredients (egg, tofu, chicken, duck, shrimps) – spicy
const ORDER = 'vsnetcdgh';
const sortTags = t => [...t].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
// ingredients named in a German text (add-ons, the a/b/c options of a dish)
const ingr = s => sortTags(new Set([/Tofu/.test(s) && 't', /Huhn|Hühner|Hähnchen/.test(s) && 'c', /\bEnte/.test(s) && 'd', /Garnele/.test(s) && 'g'].filter(Boolean)));
// "…nach Wahl: a. Garnelen, b. Huhn, c. Tofu (…). Mit …" -> text before, the lettered options, text after (or null)
function splitOpts(d) {
  const m = d.match(/^(.*?:)\s*(a\.\s.*?)(?:(?<!\b[a-z])\.\s+([A-ZÄÖÜ].*))?$/); // an option letter ("b.") is not a sentence end
  if (!m || !/\bb\.\s/.test(m[2])) return null;
  return { head: m[1], opts: m[2].split(/,\s*(?=[a-z]\.\s)/).map(o => o.match(/^([a-z])\.\s+(.*)$/)).filter(Boolean).map(([, k, t]) => [k, t.replace(/\.$/, '')]), tail: m[3] || '' };
}
const items = MENU.flatMap(c => c.items.map(([nr, de, en, dde, den, price, tags]) => {
  const t = new Set(tags.split(' ').filter(Boolean)), o = splitOpts(dde), base = de + ' ' + (o ? o.head + ' ' + o.tail : dde);
  if (/scharf/i.test(dde + ' ' + de)) t.add('h');
  if (/Huhn|Hühner|Hähnchen/.test(base)) t.add('c'); // chicken and duck come from the German name/description (not from the a/b/c options)
  if (/\bEnte/.test(base)) t.add('d');
  const opt = o ? o.opts.map(([, x]) => ingr(x)) : null; // icons shown after each option
  return { cat: c.id, nr, de, en, dde, den, price, tags: sortTags(t), ftags: new Set([...t, ...(opt || []).flat()]), opt, photo: PHOTOS.has(nr) ? nr : null };
}));
const filters = new Set(); let query = '', found = -1;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const fmt = p => Array.isArray(p) ? p.map(x => x + ' €').join(' / ') : p + ' €';

// text with more than one sentence: each sentence is one unit, so a long text breaks after a full stop,
// never with the first word of the next sentence left dangling at the line end (owner rule 2026-11-29)
const SENT = /(?<=[.!?])(?<!\b(?:inkl|incl|ca|bzw|versch|Stk|pcs|S|p|Nr|No|Str|Tel|Veg|ggf|evtl|z\. B|e\.g|i\.e)\.)\s+(?=[A-ZÄÖÜ„"(])/; // an abbreviation ("inkl. MwSt.") is no sentence end
console.assert('Preise inkl. MwSt. Alle Gerichte. Mit Reis.'.split(SENT).length === 3 && 'Huhn (ohne versch. Gemüse)'.split(SENT).length === 1, 'sentence split: an abbreviation is no sentence end');
const sentHTML = s => { const p = s.split(SENT); return p.length < 2 ? esc(s) : p.map(x => `<span class="snt">${esc(x)}</span>`).join(' '); };
// the same for the page's own paragraphs (run again after every language switch: it replaces their text)
function sentences() {
  $$('main p, .legal-page p, .legal-page li').forEach(p => [...p.childNodes].forEach(n => {
    if (n.nodeType !== 3 || n.parentElement.classList.contains('snt')) return;
    const parts = n.textContent.split(SENT); if (parts.length < 2) return;
    const f = document.createDocumentFragment();
    parts.forEach((x, k) => { if (k) f.append(' '); const s = document.createElement('span'); s.className = 'snt'; s.textContent = x; f.append(s); });
    n.replaceWith(f);
  }));
}
const tagsHTML = list => list.length ? `<span class="tags"><span class="sr-only">, </span>${list.map(t => `<svg class="fi fi-${ICON[t].slice(2)}" role="img" aria-label="${TAGNAME[t][lang === 'en' ? 1 : 0]}"><title>${TAGNAME[t][lang === 'en' ? 1 : 0]}</title><use href="#${ICON[t]}"/></svg>`).join('')}</span>` : '';
// description; lettered options (V7) become badges, each with its ingredient icon (the German text names the ingredients)
function descHTML(i) {
  const d = T(i.dde, i.den), o = i.opt && splitOpts(d);
  if (!o) return sentHTML(d);
  return esc(o.head) + '<span class="opts">' + o.opts.map(([k, t], j) => `<span class="opt"><b>${k.toUpperCase()}</b>${esc(t)}${tagsHTML(i.opt[j] || [])}</span>`).join('') + '</span>' + (o.tail ? sentHTML(o.tail) : '');
}
function rowHTML(i) {
  const tags = tagsHTML(i.tags);
  const desc = T(i.dde, i.den);
  const price = Array.isArray(i.price)
    ? i.price.map((p, k) => `<span><span class="sr-only">${k ? T('Groß', 'Large') : T('Klein', 'Small')} </span>${p} €</span>`).join('')
    : `<span>${i.price} €</span>`;
  const ph = i.photo ? `<button class="ph" type="button" data-photo="${esc(i.photo)}" aria-label="${T('Foto ansehen', 'View photo')}: ${esc(T(i.de, i.en))}"><img src="${FOOD(esc(i.photo))}" alt="" loading="lazy"></button>` : '';
  const cp = cpHTML(i);
  return `<li class="row" data-nr="${esc(i.nr)}"><span class="nr">${i.nr === '+' ? '+' : esc(i.nr)}</span>
    <h4>${esc(T(i.de, i.en))}${tags}</h4><span class="act">${ph}${cp}</span>
    <span class="pr">${price}</span>${desc ? `<p>${descHTML(i)}</p>` : ''}</li>`;
}
function cpHTML(i) {
  return i.nr === '+' ? '' : `<button class="cp" type="button" title="${T('Nummer, Name und Preis kopieren', 'Copy number, name and price')}" aria-label="${T('Kopieren', 'Copy')}: ${esc(i.nr)} ${esc(T(i.de, i.en))}"><svg class="li li-copy" viewBox="0 0 24 24" aria-hidden="true"><rect class="front" width="14" height="14" x="8" y="8" rx="2"/><path class="back" d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/><path class="tick" d="M20 6 9 17l-5-5"/></svg></button>`;
}

/* ---------- flip-book: fixed-size pages, one category per view ---------- */
const spread = $('#spread'), book = $('#book');
// Page size is fixed (rem), so page breaks never change with the window size or browser zoom: text you are reading stays put.
const PW_R = 35.5, PH_R = 39.5;
const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const isDesk = () => matchMedia('(min-width: 981px)').matches;
let desk = isDesk(), pvMax = 3;
const dpr0 = devicePixelRatio;
// pages per view (1–3): as many as fit the window when the page loads
function fitPv() { pvMax = document.documentElement.clientWidth - 48 >= 3 * PW_R * remPx() + 124 ? 3 : 2; }
// a narrower window shrinks the book to fit; browser zoom is left alone, so zoomed text really gets bigger
// (the book then scrolls sideways inside its frame instead of re-arranging)
// shortcut: moving the window to a screen with another pixel density counts as zoom, re-measured on the next page load
function fitScale() {
  const cw = document.documentElement.clientWidth;
  document.documentElement.style.setProperty('--vw', cw + 'px');
  document.documentElement.style.setProperty('--top-h', $('#top').offsetHeight + 'px'); // the category bar sticks under the header
  if (!desk) { book.style.zoom = ''; return; }
  const s = Math.min(1, (cw - 48) * (devicePixelRatio / dpr0) / (pvMax * PW_R * remPx() + 124));
  book.style.zoom = s < .999 ? s : '';
}
let measure; // hidden one-page copy of the book, to measure how many dishes fit on a page
const measured = new Map(); // page HTML -> height; cleared when the web fonts arrive (they change every height)
function measureH(html) {
  if (measured.has(html)) return measured.get(html);
  if (!measure) {
    measure = document.createElement('div'); measure.className = 'book desk measure'; measure.setAttribute('aria-hidden', 'true');
    measure.innerHTML = '<div class="spread"></div>'; document.body.appendChild(measure);
  }
  measure.firstChild.innerHTML = html;
  const h = measure.firstChild.firstElementChild.offsetHeight;
  measured.set(html, h); return h;
}
const fits = p => measureH(groupHTML([p], 0)) <= PH_R * remPx();
const split = (list, n) => Array.from({ length: n }, (_, k) => list.slice(Math.round(k * list.length / n), Math.round((k + 1) * list.length / n)));
let pages = [], views = [], vi = 0, busy = false;
// dishes on a page: real dishes plus the photo card (the '+' add-on rows are not dishes)
const pageDishes = p => p.items.filter(i => i.nr !== '+').length + (p.feat ? 1 : 0);
const bad = n => n === 4 || n === 14; // feng shui: 四 sounds like 死
// owner exception (2026-11-29): Glass Noodles keeps its 4 dishes on one page until it gets a photo card (then it shows 5)
const FS_OK4 = new Set(['glasnudeln', 'garnelen']); // Shrimps too (owner, same day)
const JOIN = new Set(['salat']); // owner (2026-11-29): Salat may share a view with Wok-Gemüse
const badIn = (cat, n, feat) => bad(n) && !(n === 4 && !feat && FS_OK4.has(cat));
const viewDishes = v => v.reduce((n, i) => n + pageDishes(pages[i]), 0);
// all ways to cut n pages into views of at most pvMax pages each, fewest views first, then the most even
function cuts(n) {
  const out = [], rec = (left, cur) => { if (!left) return out.push(cur); for (let s = Math.min(pvMax, left); s >= 1; s--) rec(left - s, [...cur, s]); };
  rec(n, []);
  return out.sort((a, b) => a.length - b.length || (Math.max(...a) - Math.min(...a)) - (Math.max(...b) - Math.min(...b)));
}

function buildPages() {
  const q = norm(query.trim()), searching = q || filters.size;
  const match = i => [...filters].every(f => f === 'p' ? i.photo : i.ftags.has(f)) &&
    (!q || norm([i.nr, i.de, i.en, i.dde, i.den].join(' ')).includes(q));
  desk = isDesk();
  pages = []; views = [];
  found = searching ? items.filter(match).length : -1;
  // the contents open the book on their own spread (two pages on desktop)
  if (!searching) { if (desk) { pages.push({ cover: 'toc' }, { cover: 'toc' }); views.push([0, 1]); } else { pages.push({ cover: true }); views.push([0]); } }
  // a joined category (Salat) may share a view with the end of the one before it (Wok-Gemüse) when that saves a view
  let group = [];
  const flush = () => {
    if (!group.length) return;
    const ids = group.flatMap(g => g.ids), own = group.flatMap(g => g.sizes), catOf = i => pages[i].cat.id;
    let sizes = own;
    if (desk && group.length > 1) {
      const viewsOf = sz => { let at = 0; return sz.map(s => ids.slice(at, at += s)); };
      const mixed = sz => viewsOf(sz).filter(v => new Set(v.map(catOf)).size > 1).length;
      const best = cuts(ids.length).filter(sz => viewsOf(sz).every(v => !badIn(catOf(v[0]), viewDishes(v), pages[v[0]].feat)))
        .sort((a, b) => a.length - b.length || mixed(a) - mixed(b))[0];
      if (best && best.length < own.length) sizes = best;
    }
    let at = 0; sizes.forEach(s => views.push(ids.slice(at, at += s)));
    group = [];
  };
  MENU.forEach(c => {
    let list = items.filter(i => i.cat === c.id && match(i));
    if (!list.length) return;
    // the first dish with a photo opens the category as a large framed card
    const feat = searching ? null : list.find(i => i.photo);
    if (feat) list = list.filter(i => i !== feat);
    // phones: one long page per category (scrolling beats turning); desktop: fill each fixed-size page
    const pg = (part, k) => ({ cat: c, items: part, part: k + 1, feat: k ? null : feat });
    let chunks = [list];
    if (desk) {
      chunks = [[]];
      list.forEach(i => {
        const cur = chunks.at(-1); cur.push(i);
        // a dish that does not fit moves on; under a big photo card even the first dish may move to the next page
        if ((cur.length > 1 || (chunks.length === 1 && feat)) && !fits(pg(cur, chunks.length - 1))) { cur.pop(); chunks.push([i]); }
      });
      // no lonely last page with one or two dishes: share the last two pages evenly
      // (only if the balanced first page still fits: under a photo card it may not)
      if (chunks.length > 1 && chunks.at(-1).length <= 2) {
        const two = split([...chunks.at(-2), ...chunks.at(-1)], 2), k = chunks.length - 2;
        if (fits(pg(two[0], k))) chunks.splice(-2, 2, ...two);
      }
    }
    // feng shui: no view shows 4 or 14 dishes (四 sounds like 死); a photo card counts as a dish.
    // Pick how the pages are grouped into views; if no grouping works, move single dishes between neighbouring
    // pages (they must still fit); only when nothing else works is the fullest page split.
    // Phones keep the whole category on one page (a menu fact).
    const pick = ch => cuts(ch.length).find(sz => { let at = 0; return sz.every(s => !badIn(c.id, ch.slice(at, at += s).reduce((n, part, j) => n + pageDishes(pg(part, at - s + j)), 0), feat)); });
    let sizes = desk ? pick(chunks) : chunks.map(() => 1);
    for (let guard = 0; !sizes && guard < 20; guard++) {
      for (let k = 0; !sizes && k + 1 < chunks.length; k++) for (const fwd of [true, false]) {
        const t = chunks.map(x => [...x]);
        if ((fwd ? t[k] : t[k + 1]).length < 2) continue;
        fwd ? t[k + 1].unshift(t[k].pop()) : t[k].push(t[k + 1].shift());
        if (fits(pg(t[k], k)) && fits(pg(t[k + 1], k + 1)) && (sizes = pick(t))) { chunks = t; break; }
      }
      if (sizes) break;
      const big = chunks.reduce((b, x, k) => x.length > chunks[b].length ? k : b, 0);
      if (chunks[big].length < 2) break; // shortcut: a category of single-dish pages stays as it is (none exists in the menu)
      chunks.splice(big, 1, ...split(chunks[big], 2));
      sizes = pick(chunks);
    }
    sizes ||= chunks.map(() => 1);
    const first = pages.length;
    chunks.forEach((part, k) => pages.push(pg(part, k)));
    // every view shows one category only (1–3 pages)
    if (!JOIN.has(c.id)) flush();
    group.push({ ids: chunks.map((_, k) => first + k), sizes });
  });
  flush();
  // self-check: every desktop page fits its fixed size and no view shows 4 or 14 dishes
  if (desk) views.forEach(v => {
    if (pages[v[0]].cover) return;
    console.assert(!badIn(pages[v[0]].cat.id, viewDishes(v), pages[v[0]].feat), 'feng shui: view of ' + pages[v[0]].cat.id + ' has ' + viewDishes(v) + ' dishes');
    v.forEach(i => console.assert(fits(pages[i]), 'page ' + PN(i) + ' overflows'));
  });
}
const PN = i => i + 1; // printed page number of page index i
// contents rows: one per category, with its first page number
const tocRows = () => pages.filter(x => x.part === 1).map(x => `<li class="row toc-row"><h4><button type="button" class="toc" data-goto="${x.cat.id}">${esc(T(x.cat.de, x.cat.en))}</button></h4><span class="pr">${T('S.', 'p.')} ${PN(pages.indexOf(x))}</span></li>`);
function pageHTML(p, n) {
  const folio = folioHTML(n);
  if (p.cover) {
    const toc = tocRows().join('');
    return `<div class="page cover-page"><div class="cover"><div><div class="pg-h"><h3>${T('Speisekarte', 'Menu')}</h3><span class="cont">${T('gültig ab Dez. 2026', 'valid from Dec 2026')}</span></div>
      <p class="pg-note">${T('Inhalt – tippen Sie auf eine Kategorie.', 'Contents – tap a category.')}</p><ul class="rows">${toc}</ul></div>
      <div class="cover-v" lang="zh" aria-hidden="true">西貢小姐<small>菜譜</small><span class="stamp">請慢用</span></div></div>${folio}</div>`;
  }
  return `<div class="page">${pageHead(p)}${pageBody(p)}${folio}</div>`;
}
// category heading; a page that continues a category from the previous view says so (no "1 / 4" counters: feng shui)
function pageHead(p) {
  const c = p.cat;
  const de = c.deFull || c.de; // the page heading spells the name out; contents and category bar keep the short one
  return `<div class="pg-h"><span class="seal-c" lang="zh" aria-hidden="true">${c.zh.length === 4 ? esc(c.zh.slice(0, 2)) + '<br>' + esc(c.zh.slice(2)) : esc(c.zh)}</span><div><h3>${esc(T(de, c.en))}</h3>${c.en !== de ? `<p class="pg-sub" lang="${T('en', 'de')}">${esc(T(c.en, de))}</p>` : ''}</div>${p.part > 1 ? `<span class="cont">${T('Fortsetzung', 'continued')}</span>` : ''}</div>
    <div class="orn" aria-hidden="true"><span></span><i></i><span></span></div>`;
}
function pageBody(p) {
  const c = p.cat, note = p.part === 1 ? T(c.noteDe, c.noteEn) : '';
  const extras = p.part === 1 && c.extras ? `<div class="extras"><h4>${T('Extras & Aufpreise', 'Add-ons')}</h4><ul>${c.extras.map(([de, en, pr]) => `<li><span>${esc(T(de, en))}${tagsHTML(ingr(de))}</span><b>+${pr} €</b></li>`).join('')}</ul></div>` : '';
  const f = p.feat;
  const feat = f ? `<figure class="feat" data-nr="${esc(f.nr)}"><button class="feat-img" type="button" data-photo="${esc(f.photo)}" aria-label="${T('Foto ansehen', 'View photo')}: ${esc(T(f.de, f.en))}"><img src="${FOOD(esc(f.photo))}" alt="" loading="lazy"></button>
    <figcaption><span class="feat-no">${esc(f.nr)}</span><h4>${esc(T(f.de, f.en))}${tagsHTML(f.tags)}</h4>${f.en !== f.de ? `<small lang="${T('en', 'de')}">${esc(T(f.en, f.de))}</small>` : ''}${T(f.dde, f.den) ? `<p>${descHTML(f)}</p>` : ''}<b class="pr">${fmt(f.price)}</b>${cpHTML(f)}</figcaption></figure>` : '';
  const sizes = p.items.some(i => Array.isArray(i.price)) ? `<div class="sizes" aria-hidden="true"><span>${T('Klein', 'Small')}</span><span>${T('Groß', 'Large')}</span></div>` : '';
  return `${note ? `<p class="pg-note">${sentHTML(note)}</p>` : ''}${feat}${extras}${sizes}<ul class="rows" style="--nrw:${Math.max(2.4, .62 * Math.max(...p.items.map(i => i.nr.length))).toFixed(2)}rem">${p.items.map(rowHTML).join('')}</ul>`;
}
const folioHTML = n => `<span class="folio">${T('Seite', 'Page')} ${PN(n)}</span>`;
// pages of one category side by side in a view read as one big page: one heading across, dish columns below
const CORNERS = '<i class="cnr tl"></i><i class="cnr bl"></i><i class="cnr tr"></i><i class="cnr br"></i>';
function groupHTML(ps, n0) {
  const span = ps.length;
  return `<div class="page group" style="grid-column:span ${span};--span:${span};--bx:0%">${CORNERS}${pageHead(ps[0])}<div class="cols">${ps.map((p, j) => `<div class="col">${pageBody(p)}${folioHTML(n0 + j)}</div>`).join('')}</div></div>`;
}
// the opening spread: the contents in two columns and the brush title
function coverHTML(v) {
  const toc = tocRows();
  return `<div class="page group cover-view" style="grid-column:span 2;--span:2;--bx:0%">${CORNERS}
    <div class="pg-h"><div><h3>${T('Speisekarte', 'Menu')}</h3><p class="pg-sub">${T('gültig ab Dez. 2026', 'valid from Dec 2026')}</p></div></div>
    <div class="orn" aria-hidden="true"><span></span><i></i><span></span></div>
    <p class="pg-note">${T('Inhalt – tippen Sie auf eine Kategorie.', 'Contents – tap a category.')}</p>
    <div class="cols">${split(toc, 2).map((half, j) => `<div class="col"><ul class="rows">${half.join('')}</ul>${folioHTML(v[j])}</div>`).join('')}
    <div class="cover-v" lang="zh" aria-hidden="true">西貢小姐<small>菜譜</small><span class="stamp">請慢用</span></div></div></div>`;
}
function viewHTML(v) {
  const ps = v.map(i => pages[i]);
  if (ps[0].cover) return desk ? coverHTML(v) : pageHTML(ps[0], v[0]);
  if (!desk) return pageHTML(ps[0], v[0]);
  // a view may hold the end of one category and the next one: each keeps its own heading
  const runs = []; v.forEach(i => { const r = runs.at(-1); r && pages[r[0]].cat === pages[i].cat ? r.push(i) : runs.push([i]); });
  return runs.map(r => groupHTML(r.map(i => pages[i]), r[0])).join('');
}
function renderBook() {
  if (!views.length) {
    book.style.setProperty('--n', 2);
    spread.innerHTML = `<div class="page empty" style="grid-column:1/-1">${T('Nichts gefunden – versuchen Sie ein anderes Wort oder schalten Sie einen Filter aus.', 'Nothing found – try another word or turn off a filter.')}</div>`;
    $('#pageInfo').textContent = ''; updateNav(); return;
  }
  vi = Math.min(Math.max(vi, 0), views.length - 1);
  const v = views[vi], a = v[0], z = v.at(-1);
  book.classList.toggle('desk', desk);
  book.style.setProperty('--n', desk ? v.length : 1);
  spread.innerHTML = viewHTML(v);
  $('#pageInfo').textContent = T('Seite ', 'Page ') + PN(a) + (z > a ? '–' + PN(z) : '') + T(' von ', ' of ') + PN(pages.length - 1);
  const shown = new Set(v.map(i => pages[i].cat?.id));
  $$('#cats button').forEach(b => {
    const on = shown.has(b.dataset.goto);
    b.setAttribute('aria-current', on);
    // centre the active category in the bar (offsetLeft counts from the bar, so take off the list's own position)
    if (on) { const p = b.parentElement; p.scrollTo({ left: b.offsetLeft - p.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); }
  });
  updateNav(); catsArrows();
}
// category bar arrows (desktop): only where the list overflows, disabled at its ends
const catsEl = $('#cats');
function catsArrows() {
  const over = catsEl.scrollWidth > catsEl.clientWidth + 2;
  $('.cats-bar').classList.toggle('over', over);
  $('#catsPrev').disabled = catsEl.scrollLeft < 4;
  $('#catsNext').disabled = catsEl.scrollLeft + catsEl.clientWidth > catsEl.scrollWidth - 4;
}
catsEl.addEventListener('scroll', catsArrows, { passive: true });
$$('.cats-arw').forEach(b => b.addEventListener('click', () => catsEl.scrollBy({ left: b.dataset.dir * catsEl.clientWidth * .7, behavior: reduce ? 'auto' : 'smooth' })));
function updateNav() {
  $('#prevPage').disabled = vi <= 0;
  $('#nextPage').disabled = vi >= views.length - 1;
}
function renderCats() {
  $('#cats').innerHTML = pages.filter(p => p.part === 1).map(p => `<button type="button" data-goto="${p.cat.id}">${esc(T(p.cat.de, p.cat.en))}</button>`).join('');
}
const viewOf = id => views.findIndex(v => v.some(i => pages[i].cat?.id === id && pages[i].part === 1)); // a category may start mid-view
function rebuild(keep) {
  const cat = pages[views[vi]?.at(-1)]?.cat?.id; // last page: on a joined view that is Salat, so we come back to it
  buildPages(); renderCats();
  vi = keep && cat ? Math.max(0, viewOf(cat)) : keep ? vi : 0;
  renderBook();
  // screen readers hear how many dishes match (WCAG 4.1.3)
  $('#searchStatus').textContent = found < 0 ? '' : found ? T(found + (found === 1 ? ' Gericht gefunden' : ' Gerichte gefunden'), found + (found === 1 ? ' dish found' : ' dishes found')) : T('Nichts gefunden', 'Nothing found');
}

// roll the scroll up onto its first rod (right-to-left on desktop, bottom-to-top on phones) or unroll it again
function roll(open, duration) {
  const two = desk, rb = $$('.rod', book)[1], size = spread.offsetHeight;
  // unrolling glides out (ease-out), rolling up eases in and out
  const ease = open ? p => 1 - (1 - p) ** 4 : p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
  const set = shut => { // shut 0 = open, 1 = rolled up onto the first rod
    // the clip reaches past the paper on the fixed sides, so the drop shadow under the scroll stays while it rolls
    spread.style.clipPath = two ? `inset(-30px ${shut * 100}% -80px -30px)` : `inset(-30px -30px ${shut * 100}% -30px)`;
    book.style.setProperty('--shut', two ? shut : 0); // desktop: CSS moves the rod by the spread's width
    rb.style.transform = !two && shut ? `translateY(${-shut * size}px)` : '';
  };
  return new Promise(done => {
    if (!duration) { set(open ? 0 : 1); return done(); }
    const t0 = performance.now();
    const frame = now => {
      const p = Math.min(1, (now - t0) / duration), e = ease(p);
      set(open ? 1 - e : e);
      if (p < 1) requestAnimationFrame(frame); else { if (open) spread.style.clipPath = ''; done(); }
    };
    requestAnimationFrame(frame);
  });
}
async function turnTo(target) {
  if (busy || target === vi || target < 0 || target >= views.length) return;
  // bring the top of the scroll (with its rod caps) back under the header
  const y = book.getBoundingClientRect().top + scrollY - $('#top').offsetHeight - $('.cats-bar').offsetHeight - 34;
  if (Math.abs(scrollY - y) > 30) scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  if (reduce || !unrolled) { vi = target; renderBook(); return; }
  busy = true;
  // the next view may be wider or narrower: the rolled-up scroll glides to its new place before it unrolls
  const settle = () => {
    const x0 = book.getBoundingClientRect().left;
    vi = Math.min(target, views.length - 1); renderBook();
    const dx = (x0 - book.getBoundingClientRect().left) / (parseFloat(book.style.zoom) || 1);
    if (Math.abs(dx) > 1) return book.animate([{ translate: `${dx}px 0` }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }).finished;
  };
  book.classList.add('rolling');
  try { await roll(false, desk ? 650 : 420); await settle(); await new Promise(r => setTimeout(r, 60)); await roll(true, desk ? 1050 : 650); }
  finally { busy = false; book.classList.remove('rolling'); }
}
// the scroll waits rolled up and unrolls the first time it comes into view
let unrolled = reduce;
if (!reduce) {
  roll(false, 0);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting || unrolled) return;
    o.disconnect(); busy = true; book.classList.add('rolling');
    roll(true, desk ? 1600 : 800).finally(() => { busy = false; unrolled = true; book.classList.remove('rolling'); });
  }, { threshold: .2 }).observe(book);
}
$('#nextPage').onclick = () => turnTo(vi + 1);
$('#prevPage').onclick = () => turnTo(vi - 1);
book.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); turnTo(vi + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); turnTo(vi - 1); }
});
// swipe on touch screens: a clear sideways swipe turns the page (the scroll then rolls up and down)
let sw = null;
spread.addEventListener('touchstart', e => { const t = e.touches[0]; sw = { x: t.clientX, y: t.clientY, dx: 0, drag: false }; }, { passive: true });
spread.addEventListener('touchmove', e => {
  if (!sw || busy) return;
  const t = e.touches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
  if (!sw.drag && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) sw.drag = true;
  if (sw.drag) { e.preventDefault(); sw.dx = dx; }
}, { passive: false });
const endSwipe = () => {
  if (!sw) return; const { drag, dx } = sw; sw = null;
  if (drag && Math.abs(dx) > 50) turnTo(vi + (dx < 0 ? 1 : -1));
};
spread.addEventListener('touchend', endSwipe);
spread.addEventListener('touchcancel', endSwipe);
// mouse drag on desktop
let mx = null;
spread.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') mx = e.clientX; });
spread.addEventListener('pointerup', e => {
  if (mx === null) return; const dx = e.clientX - mx; mx = null;
  if (Math.abs(dx) > 50) turnTo(vi + (dx < 0 ? 1 : -1));
});
function gotoCat(id) { const k = viewOf(id); if (k >= 0) turnTo(k); }
document.addEventListener('click', e => {
  const g = e.target.closest('[data-goto]'); if (!g) return;
  if (g.tagName === 'A') { if (query || filters.size) { query = ''; $('#q').value = ''; filters.clear(); $$('.chip').forEach(c => c.setAttribute('aria-pressed', false)); rebuild(); } }
  gotoCat(g.dataset.goto);
});
// resizing or zooming never re-paginates the desktop book; only switching between phone and desktop layout does
fitPv(); fitScale();
// while the scroll is on screen the menu's own pager leads: the chapter rail and the to-top button step aside
new IntersectionObserver(([e]) => document.body.classList.toggle('menu-in-view', e.isIntersecting), { threshold: .15 }).observe(book);
document.fonts?.ready.then(() => { measured.clear(); if (desk) rebuild(true); });
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => {
  if (isDesk() !== desk) { if (isDesk()) fitPv(); rebuild(true); }
  fitScale(); catsArrows();
}, 150); });
let qt; // wait until typing pauses: every rebuild re-paginates the whole menu
$('#q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { query = e.target.value; rebuild(); }, 200); });
$$('.chip[data-f]').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.f, on = !filters.has(f);
  on ? filters.add(f) : filters.delete(f);
  b.setAttribute('aria-pressed', on);
  rebuild();
}));

/* ---------- featured dishes rail ---------- */
// 15 dishes: 14 (十四, sounds like 'certain death') and 4 are avoided on purpose
const FEATURED = ['42','V1','V5B','S10','11C','39A','V7','70B','24','11B','V6','90A','22','S2','47'];
const WASH = ['#f8de97','#efc9a0','#f4b9a6','#f6d98a','#f0c34a'];
function renderRail() {
  $('#rail').innerHTML = FEATURED.map((nr, k) => {
    const i = items.find(x => x.nr === nr); if (!i) return '';
    return `<button class="dish" type="button" data-photo="${esc(nr)}" style="--c:${WASH[k % WASH.length]}">
      <div class="blob"><img src="${FOOD(esc(nr))}" alt="" loading="lazy"></div>
      <span class="no">${T('Nr.', 'No.')} ${esc(nr)}</span><h3>${esc(T(i.de, i.en))}</h3><span class="pr">${fmt(i.price)}</span></button>`;
  }).join('');
  heroLabel();
}
/* ---------- hero: dishes crossfade slowly ---------- */
const heroImgs = $$('#heroDish img');
function heroLabel() {
  const nr = $('#heroDish img.on').dataset.nr, h = items.find(x => x.nr === nr);
  if (!h) return;
  $('.dish-tag').dataset.photo = nr; $('.js-hero-nr').textContent = nr;
  $('.js-hero-name').textContent = T(h.de, h.en); $('.js-hero-price').textContent = fmt(h.price);
}
if (!reduce) addEventListener('load', () => {
  heroImgs.forEach(i => { if (i.dataset.src) i.src = i.dataset.src; });
  let k = 0, paused = false;
  const pb = $('#heroPause'); pb.hidden = false;
  pb.addEventListener('click', () => {
    paused = !paused; pb.setAttribute('aria-pressed', paused); $('#heroDish').classList.toggle('paused', paused);
    pb.setAttribute('aria-label', paused ? T('Bildwechsel fortsetzen', 'Resume slideshow') : T('Bildwechsel anhalten', 'Pause slideshow'));
  });
  setInterval(() => {
    if (document.hidden || paused) return;
    heroImgs[k].classList.remove('on'); k = (k + 1) % heroImgs.length; heroImgs[k].classList.add('on');
    const label = $('.dish-tag > span:last-child'); label.style.opacity = 0;
    setTimeout(() => { heroLabel(); label.style.opacity = 1; }, 500);
  }, 7000);
});
$$('.rail-nav button').forEach(b => b.addEventListener('click', () => {
  // loops: "back" on the first view jumps to the last, "next" on the last view jumps to the first
  const r = $('#rail'), d = +b.dataset.dir, max = r.scrollWidth - r.clientWidth;
  const half = r.clientWidth / 2; // scroll-snap can stop a little short of either end
  const left = d < 0 && r.scrollLeft < half ? max : d > 0 && r.scrollLeft > max - half ? 0 : r.scrollLeft + d * r.clientWidth;
  r.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
}));

/* ---------- copy a dish ("Nr. 42 – Ente Bali-Art – 10,90 €") to send it to someone: tap the row or its copy button ---------- */
const toast = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toast' }));
toast.setAttribute('role', 'status');
let toastT;
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { // no clipboard API (plain http, old browser)
    const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok;
  }
}
spread.addEventListener('click', async e => {
  const row = e.target.closest('[data-nr]'), btn = e.target.closest('.cp');
  if (busy || !row || row.dataset.nr === '+' || (!btn && (e.target.closest('a,button') || String(getSelection())))) return;
  const i = items.find(x => x.nr === row.dataset.nr); if (!i) return;
  const ok = await copyText(`Nr. ${i.nr} – ${T(i.de, i.en)} – ${fmt(i.price)}`);
  toast.textContent = ok ? T(`Kopiert: Nr. ${i.nr} ${i.de}`, `Copied: No. ${i.nr} ${i.en}`) : T('Kopieren nicht möglich', 'Could not copy');
  $$('.copied').forEach(r => r.classList.remove('copied'));
  toast.classList.add('on'); row.classList.add('copied');
  clearTimeout(toastT); toastT = setTimeout(() => { toast.classList.remove('on'); row.classList.remove('copied'); }, 2200);
});

/* ---------- lightbox ---------- */
const lb = $('#lightbox');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-photo]'); if (!b) return;
  const i = items.find(x => x.nr === b.dataset.photo); if (!i) return;
  $('#lbImg').src = FOOD(b.dataset.photo);
  $('#lbImg').alt = T(i.de, i.en);
  const d = T(i.dde, i.den);
  $('#lbCap').innerHTML = `${esc(i.nr)} · ${esc(T(i.de, i.en))}${d ? `<small>${esc(d)}</small>` : ''}<b class="lb-price">${fmt(i.price)}</b>`;
  lb.showModal();
});
// light dismiss: closedby="any" where supported; elsewhere a click that starts and ends outside the box closes it
// (pointer position, not event.target: the dialog is also the target for its own padding)
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target.closest('[data-close]')) d.close(); });
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const out = e => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  let down = false;
  d.addEventListener('pointerdown', e => { down = out(e); });
  d.addEventListener('pointerup', e => { if (down && out(e)) d.close(); });
});

/* ---------- map (two-click, loads Google only after consent) ---------- */
$('#loadMap').addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(S.mapsQuery) + '&z=16&output=embed';
  f.title = 'Google Maps – Miss Saigon'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
  $('#mapbox').replaceChildren(f);
});

/* ---------- language ---------- */
$$('[data-en]').forEach(e => e.dataset.de = e.textContent);
$$('[data-en-html]').forEach(e => e.dataset.deHtml = e.innerHTML);
function setLang(l) {
  const cat = pages[views[vi]?.at(-1)]?.cat?.id; // page breaks differ per language, so return to the same category
  lang = l; safe(() => localStorage.setItem('ms-lang', l));
  document.documentElement.lang = l;
  $$('[data-en]').forEach(e => e.textContent = l === 'en' ? e.dataset.en : e.dataset.de);
  $$('[data-en-html]').forEach(e => e.innerHTML = l === 'en' ? e.dataset.enHtml : e.dataset.deHtml);
  sentences();
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('#q').placeholder = T('z. B. Ente, Phở, 42 …', 'e.g. duck, phở, 42 …');
  $('#burger').setAttribute('aria-label', T('Menü öffnen', 'Open menu'));
  $('#themeToggle').setAttribute('aria-label', T('Helles Papier-Design', 'Light paper design'));
  $$('.x').forEach(x => x.setAttribute('aria-label', T('Schließen', 'Close')));
  $('#prevPage').setAttribute('aria-label', T('Vorherige Seite', 'Previous page'));
  $('#catsPrev').setAttribute('aria-label', T('Vorherige Kategorien', 'Previous categories'));
  $('#catsNext').setAttribute('aria-label', T('Weitere Kategorien', 'More categories'));
  $('#toTop').setAttribute('aria-label', T('Nach oben', 'Back to top'));
  $('#heroPause').setAttribute('aria-label', $('#heroPause').getAttribute('aria-pressed') === 'true' ? T('Bildwechsel fortsetzen', 'Resume slideshow') : T('Bildwechsel anhalten', 'Pause slideshow'));
  $('#nextPage').setAttribute('aria-label', T('Nächste Seite', 'Next page'));
  book.setAttribute('aria-label', T('Speisekarte – mit Pfeiltasten blättern', 'Menu – use arrow keys to turn pages'));
  book.setAttribute('aria-roledescription', T('Schriftrolle', 'scroll'));
  buildPages(); renderCats();
  const k = cat ? viewOf(cat) : -1;
  vi = k >= 0 ? k : Math.min(vi, Math.max(0, views.length - 1));
  renderBook(); renderRail(); renderHours(); renderStatus();
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
/* ---------- light (paper) / dark (red) ---------- */
const themeMeta = $('meta[name="theme-color"]');
function setTheme(t, remember) {
  document.documentElement.dataset.theme = t;
  themeMeta.content = t === 'light' ? '#f9f0dd' : '#6f0b0e';
  $('#themeToggle').setAttribute('aria-pressed', t === 'light');
  if (remember) safe(() => localStorage.setItem('ms-theme', t));
}
// another tab changed the theme: follow it
addEventListener('storage', e => { if (e.key === 'ms-theme' && e.newValue) setTheme(e.newValue); });
setTheme(document.documentElement.dataset.theme || 'dark');
$('#themeToggle').addEventListener('click', e => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  if (reduce || !document.startViewTransition) return setTheme(next, true);
  // the new theme spreads from the button like ink in water (::view-transition-new in style.css)
  const r = e.currentTarget.getBoundingClientRect(), st = document.documentElement.style;
  st.setProperty('--vt-x', r.left + r.width / 2 + 'px'); st.setProperty('--vt-y', r.top + r.height / 2 + 'px');
  document.startViewTransition(() => setTheme(next, true));
});

/* ---------- header, nav ---------- */
const top = $('#top');
const onScroll = () => top.classList.toggle('scrolled', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const burger = $('#burger'), nav = $('#nav');
burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
$$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('a', nav).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  $$('.chapters a').forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-40% 0px -55% 0px' });
['hero','gut-zu-wissen','gerichte','speisekarte','mittagstisch','besuch'].forEach(id => secObs.observe(document.getElementById(id)));

/* back-to-top: only once the hero is out of view */
const toTop = $('#toTop');
new IntersectionObserver(([e]) => toTop.classList.toggle('show', !e.isIntersecting)).observe($('#hero'));
toTop.addEventListener('click', () => { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); $('.brand').focus({ preventScroll: true }); });

/* ---------- motion ---------- */
const rev = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } }), { threshold: .08 });
$$('.reveal').forEach((el, k) => { el.style.transitionDelay = (el.closest('.hero') ? k * 110 : 0) + 'ms'; rev.observe(el); });



// self-check of the opening-hours logic against the current config (warns in the browser console only)
(() => {
  const d = new Date(2026, 10, 30), h = dayHours(d); // a Monday
  if (!h || S.closedDates.includes(ymd(d))) return;
  const at = m => new Date(2026, 10, 30, Math.floor(m / 60), m % 60);
  console.assert(status(at(mins(h.open) + 1))[0] === (mins(h.open) + 1 >= mins(S.takeawayOnlyFrom) ? 'soon' : 'open'), 'status: just after opening');
  console.assert(status(at(mins(S.takeawayOnlyFrom) + 1))[0] === (mins(S.takeawayOnlyFrom) < mins(h.close) ? 'soon' : 'closed'), 'status: takeaway-only time');
  console.assert(status(at(mins(h.close) + 1))[0] === 'closed', 'status: after closing');
  // menu: a dish with lettered options (V7) reads the same number of options in German and English
  items.filter(i => /\ba\.\s.*\bb\.\s/.test(i.dde)).forEach(i => console.assert(i.opt?.length >= 2 && splitOpts(i.den)?.opts.length === i.opt.length, 'menu: options of ' + i.nr));
  [...FEATURED, ...heroImgs.map(i => i.dataset.nr)].forEach(nr => console.assert(items.some(x => x.nr === nr), 'dish ' + nr + ' (hero / featured) is not in menu-data.js'));
})();

// "Geschlossen: ja" in popup.txt: those days count as closed days too (status, hours table, lunch card)
document.addEventListener('popup:closed', e => {
  const d = new Date(e.detail.from + 'T12:00'), end = new Date(e.detail.until + 'T12:00');
  for (let n = 0; d <= end && n < 62; n++, d.setDate(d.getDate() + 1)) if (!S.closedDates.includes(ymd(d))) S.closedDates.push(ymd(d));
  renderStatus(); renderHours();
});
setLang(lang);
setInterval(renderStatus, 60000);
})();
