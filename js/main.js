(() => {
const S = window.SITE, MENU = window.MENU, PHOTOS = new Set(window.PHOTOS);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = f => { try { return f(); } catch { return null; } }; // storage throws when the browser blocks it
let lang = safe(() => localStorage.getItem('ms-lang')) === 'en' ? 'en' : 'de';
const T = (de, en) => lang === 'en' ? en : de;
// raise ?v= after replacing dish photos, so browsers drop their cached copy
const FOOD = nr => 'assets/food/' + nr + '.webp?v=2';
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
    return ['open', T('Jetzt geöffnet · bis ' + h.close, 'Open now · until ' + h.close)];
  }
  if (h && n < mins(h.open)) return ['closed', T('Öffnet heute um ' + h.open, 'Opens today at ' + h.open)];
  for (let i = 1; i < 8; i++) {
    const d = new Date(now); d.setDate(d.getDate() + i);
    const x = dayHours(d);
    if (x) return ['closed', T('Geschlossen · öffnet ' + (i === 1 ? 'morgen' : DAYS.de[d.getDay()]) + ' ' + x.open, 'Closed · opens ' + (i === 1 ? 'tomorrow' : DAYS.en[d.getDay()]) + ' ' + x.open)];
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
  if (today && n >= mins(L.from)) { const left = mins(L.until) - n; lt = T('Jetzt! Noch ', 'Now! ') + Math.floor(left / 60) + ' h ' + (left % 60) + T(' min', ' min left'); }
  else if (today) lt = T('Heute ab ' + L.from + ' Uhr', 'Today from ' + L.from);
  else {
    let i = 1, d; do { d = new Date(now); d.setDate(d.getDate() + i); } while (!lunchDay(d) && ++i < 8);
    const when = i === 1 ? T('morgen', 'tomorrow') : DAYS[lang][d.getDay()];
    lt = T('Heute kein Mittagstisch · wieder ' + when + ' ab ' + L.from + ' Uhr', 'No lunch deal today · back ' + when + ' from ' + L.from);
  }
  $('#lunchCard').classList.toggle('off', !today);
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
const ICON = { v: 'i-leaf', t: 'i-tofu', e: 'i-egg', g: 'i-shrimp', h: 'i-chili', n: 'i-noodle', s: 'i-soup' };
const TAGNAME = { v: ['vegetarisch','vegetarian'], t: ['Tofu','tofu'], e: ['Ei','egg'], g: ['Garnelen','shrimps'], h: ['scharf','spicy'], n: ['gebratene Nudeln','fried noodles'], s: ['Suppe','soup'] };
const items = MENU.flatMap(c => c.items.map(([nr, de, en, dde, den, price, tags]) => {
  const t = new Set(tags.split(' ').filter(Boolean));
  if (/scharf/i.test(dde + ' ' + de)) t.add('h');
  return { cat: c.id, nr, de, en, dde, den, price, tags: t, photo: PHOTOS.has(nr) ? nr : null };
}));
const filters = new Set(); let query = '', found = -1;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const fmt = p => Array.isArray(p) ? p.map(x => x + ' €').join(' / ') : p + ' €';

// "…nach Wahl: a. Garnelen, b. Huhn, c. Tofu (…). Mit …" -> text, a list of lettered options, rest of the text
function descHTML(d) {
  const m = d.match(/^(.*?:)\s*(a\.\s.*?)(?:(?<!\b[a-z])\.\s+([A-ZÄÖÜ].*))?$/); // an option letter (\"b.\") is not a sentence end
  if (!m || !/\bb\.\s/.test(m[2])) return esc(d);
  const opts = m[2].split(/,\s*(?=[a-z]\.\s)/).map(o => o.match(/^([a-z])\.\s+(.*)$/)).filter(Boolean);
  return esc(m[1]) + '<span class="opts">' + opts.map(([, k, t]) => `<span class="opt"><b>${k.toUpperCase()}</b>${esc(t.replace(/\.$/, ''))}</span>`).join('') + '</span>' + (m[3] ? esc(m[3]) : '');
}
function rowHTML(i) {
  const tags = [...i.tags].map(t => `<svg class="fi fi-${ICON[t].slice(2)}" role="img" aria-label="${TAGNAME[t][lang === 'en' ? 1 : 0]}"><title>${TAGNAME[t][lang === 'en' ? 1 : 0]}</title><use href="#${ICON[t]}"/></svg>`).join('');
  const desc = T(i.dde, i.den);
  const price = Array.isArray(i.price) ? `${i.price[0]}<small> / </small>${i.price[1]} €` : i.price + ' €';
  const ph = i.photo ? `<button class="ph" type="button" data-photo="${esc(i.photo)}" aria-label="${T('Foto ansehen', 'View photo')}: ${esc(T(i.de, i.en))}"><img src="${FOOD(esc(i.photo))}" alt="" loading="lazy"></button>` : '';
  const cp = cpHTML(i);
  return `<li class="row" data-nr="${esc(i.nr)}"><span class="nr">${i.nr === '+' ? '+' : esc(i.nr)}</span>
    <h4>${esc(T(i.de, i.en))}<span class="tags">${tags}</span>${ph}${cp}</h4>
    <span class="pr">${price}</span>${desc ? `<p>${descHTML(desc)}</p>` : ''}</li>`;
}
function cpHTML(i) {
  return i.nr === '+' ? '' : `<button class="cp" type="button" aria-label="${T('Kopieren', 'Copy')}: ${esc(i.nr)} ${esc(T(i.de, i.en))}"><svg class="li li-copy" viewBox="0 0 24 24" aria-hidden="true"><rect class="front" width="14" height="14" x="8" y="8" rx="2"/><path class="back" d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/><path class="tick" d="M20 6 9 17l-5-5"/></svg></button>`;
}

/* ---------- flip-book ---------- */
const spread = $('#spread'), book = $('#book');
const perView = () => matchMedia('(min-width: 1600px)').matches ? 3 : matchMedia('(min-width: 981px)').matches ? 2 : 1;
const isSpread = () => perView() > 1;
// desktop pages are cut to fit the screen height, so reading a page never needs scrolling
let pageH = 0; // desktop: every page of the book has this height, so the scroll keeps one size while turning
const pageMax = () => pageH || Math.max(520, innerHeight - 250);
let measure; // hidden page used to measure how many dishes fit
function measureH(p) {
  if (!measure) { measure = document.createElement('div'); measure.className = 'spread measure'; measure.setAttribute('aria-hidden', 'true'); book.appendChild(measure); }
  const cs = getComputedStyle(spread);
  measure.style.width = (spread.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / perView() + 'px';
  measure.innerHTML = pageHTML(p, 0, 'left');
  return measure.firstElementChild.offsetHeight;
}
const fits = p => measureH(p) <= pageMax();
const split = (list, n) => Array.from({ length: n }, (_, k) => list.slice(Math.round(k * list.length / n), Math.round((k + 1) * list.length / n)));
let pages = [], idx = 0, busy = false;

function buildPages() {
  const q = norm(query.trim()), searching = q || filters.size;
  const match = i => [...filters].every(f => f === 'p' ? i.photo : i.tags.has(f)) &&
    (!q || norm([i.nr, i.de, i.en, i.dde, i.den].join(' ')).includes(q));
  pages = searching ? [] : [{ cover: true }];
  pageH = 0;
  if (isSpread()) pageH = Math.max(pageMax(), measureH({ cover: true }));
  found = searching ? items.filter(match).length : -1;
  MENU.forEach(c => {
    let list = items.filter(i => i.cat === c.id && match(i));
    if (!list.length) return;
    // the first dish with a photo opens the category as a large framed card
    const feat = searching ? null : list.find(i => i.photo);
    if (feat) list = list.filter(i => i !== feat);
    // phones: one long page per category (scrolling beats turning); desktop: fill each page up to the screen height
    let chunks = [list];
    if (isSpread()) {
      chunks = [[]];
      list.forEach(i => {
        const cur = chunks.at(-1); cur.push(i);
        if (cur.length > 1 && !fits({ cat: c, items: cur, part: chunks.length, parts: 2, feat: chunks.length === 1 ? feat : null })) { cur.pop(); chunks.push([i]); }
      });
      // no lonely last page with one or two dishes: share the last two pages evenly
      if (chunks.length > 1 && chunks.at(-1).length <= 2) { const two = split([...chunks.at(-2), ...chunks.pop()], 2); chunks.splice(-1, 1, ...two); }
      // a category that fits in one view starts at a view's first page, so all its pages are seen together.
      // The gap is filled by spreading the category before it over more pages; never with empty pages.
      const pv = perView(), pos = pages.length % pv;
      if (chunks.length <= pv && pos && pos + chunks.length > pv) {
        const gap = pv - pos, prev = pages.at(-1), first = prev?.cat ? pages.findIndex(x => x.cat === prev.cat) : -1;
        const items = first >= 0 ? pages.slice(first).flatMap(x => x.items) : [];
        const n = first >= 0 ? pages.length - first + gap : 0;
        if (first >= pages.length - pos && items.length >= 2 * n) {
          const pf = pages[first].feat;
          pages.splice(first);
          split(items, n).forEach((part, k) => pages.push({ cat: prev.cat, items: part, part: k + 1, parts: n, feat: k ? null : pf }));
        } // too small to spread out: no blank pages, the next category just continues on the next page
      }
    }
    chunks.forEach((part, k) => pages.push({ cat: c, items: part, part: k + 1, parts: chunks.length, feat: k ? null : feat }));
  });
  if (isSpread()) pageH = Math.max(pageH, ...pages.map(measureH));
  book.style.setProperty('--page-h', isSpread() ? pageH + 'px' : '');
}
const CN = '〇一二三四五六七八九';
// printed page numbers skip every number with a 4 (四 sounds like 死, death: 4, 14, 24, 44 …), like floors in Chinese buildings
const PN = i => { let n = 0; for (let c = -1; c < i;) { n++; if (!String(n).includes('4')) c++; } return n; };
console.assert([0, 2, 3, 12, 22].map(PN).join() === '1,3,5,15,26', 'PN skips numbers with a 4');
const cn = n => n < 10 ? CN[n] : (n >= 20 ? CN[Math.floor(n / 10)] : '') + '十' + (n % 10 ? CN[n % 10] : '');
function pageHTML(p, n, side) {
  if (!p || p.blank) return `<div class="page ${side} blank"></div>`;
  const folio = folioHTML(n);
  if (p.cover) {
    const toc = pages.filter(x => x.part === 1).map(x => `<li class="row" style="grid-template-columns:1fr auto"><h4><button type="button" class="toc" data-goto="${x.cat.id}" style="all:unset;cursor:pointer">${esc(T(x.cat.de, x.cat.en))}</button></h4><span class="pr" style="font-family:var(--sans);font-size:1rem">${T('S.', 'p.')} ${PN(pages.indexOf(x))}</span></li>`).join('');
    return `<div class="page ${side} cover-page"><div class="cover"><div><div class="pg-h"><h3>${T('Speisekarte', 'Menu')}</h3><span class="cont">${T('gültig ab Dez. 2026', 'valid from Dec 2026')}</span></div>
      <p class="pg-note">${T('Inhalt – tippen Sie auf eine Kategorie.', 'Contents – tap a category.')}</p><ul class="rows">${toc}</ul></div>
      <div class="cover-v" lang="zh" aria-hidden="true">西貢小姐<small>菜譜</small><span class="stamp">請慢用</span></div></div>${folio}</div>`;
  }
  return `<div class="page ${side}">${pageHead(p)}${pageBody(p)}${folio}</div>`;
}
// category heading; a page that continues a category from the previous view says so (no "1 / 4" counters: feng shui)
function pageHead(p) {
  const c = p.cat;
  return `<div class="pg-h"><span class="seal-c" lang="zh" aria-hidden="true">${c.zh.length === 4 ? esc(c.zh.slice(0, 2)) + '<br>' + esc(c.zh.slice(2)) : esc(c.zh)}</span><div><h3>${esc(T(c.de, c.en))}</h3>${c.en !== c.de ? `<p class="pg-sub" lang="${T('en', 'de')}">${esc(T(c.en, c.de))}</p>` : ''}</div>${p.part > 1 ? `<span class="cont">${T('Fortsetzung', 'continued')}</span>` : ''}</div>
    <div class="orn" aria-hidden="true"><span></span><i></i><span></span></div>`;
}
function pageBody(p) {
  const c = p.cat, note = p.part === 1 ? T(c.noteDe, c.noteEn) : '';
  const extras = p.part === 1 && c.extras ? `<div class="extras"><h4>${T('Extras & Aufpreise', 'Add-ons')}</h4><ul>${c.extras.map(([de, en, pr]) => `<li><span>${esc(T(de, en))}</span><b>+${pr} €</b></li>`).join('')}</ul></div>` : '';
  const f = p.feat;
  const feat = f ? `<figure class="feat" data-nr="${esc(f.nr)}"><button class="feat-img" type="button" data-photo="${esc(f.photo)}" aria-label="${T('Foto ansehen', 'View photo')}: ${esc(T(f.de, f.en))}"><img src="${FOOD(esc(f.photo))}" alt="" loading="lazy"></button>
    <figcaption><span class="feat-no">${esc(f.nr)}</span><h4>${esc(T(f.de, f.en))}</h4>${f.en !== f.de ? `<small lang="${T('en', 'de')}">${esc(T(f.en, f.de))}</small>` : ''}${T(f.dde, f.den) ? `<p>${esc(T(f.dde, f.den))}</p>` : ''}<b class="pr">${fmt(f.price)}</b>${cpHTML(f)}</figcaption></figure>` : '';
  return `${note ? `<p class="pg-note">${esc(note)}</p>` : ''}${feat}${extras}<ul class="rows">${p.items.map(rowHTML).join('')}</ul>`;
}
const folioHTML = n => `<span class="folio">第${cn(PN(n))}頁<small>${PN(n)}</small></span>`;
// pages of one category side by side in a view read as one big page: one heading across, dish columns below
function groupHTML(ps, n0, start, pv) {
  const span = ps.length, bx = pv === span ? 0 : start / (pv - span) * 100;
  const cnr = (start === 0 ? '<i class="cnr tl"></i><i class="cnr bl"></i>' : '') + (start + span === pv ? '<i class="cnr tr"></i><i class="cnr br"></i>' : '');
  return `<div class="page group" style="grid-column:span ${span};--span:${span};--bx:${bx}%">${cnr}${pageHead(ps[0])}<div class="cols">${ps.map((p, j) => `<div class="col">${pageBody(p)}${folioHTML(n0 + j)}</div>`).join('')}</div></div>`;
}
function renderBook() {
  if (!pages.length) {
    spread.innerHTML = `<div class="page left empty" style="grid-column:1/-1">${T('Nichts gefunden – versuchen Sie ein anderes Wort oder schalten Sie einen Filter aus.', 'Nothing found – try another word or turn off a filter.')}</div>`;
    $('#pageInfo').textContent = ''; updateNav(); return;
  }
  const pv = perView();
  idx -= idx % pv;
  let html = '';
  for (let k = 0; k < pv;) {
    const p = pages[idx + k]; let span = 1;
    while (p?.cat && k + span < pv && pages[idx + k + span]?.cat === p.cat) span++;
    html += span > 1 ? groupHTML(pages.slice(idx + k, idx + k + span), idx + k, k, pv) : pageHTML(p, idx + k, k === 0 ? 'left' : k === pv - 1 ? 'right' : 'mid');
    k += span;
  }
  spread.innerHTML = html;
  const last = Math.min(idx + pv, pages.length);
  $('#pageInfo').textContent = T('Seite ', 'Page ') + PN(idx) + (last > idx + 1 ? '–' + PN(last - 1) : '') + T(' von ', ' of ') + PN(pages.length - 1);
  const shown = new Set(pages.slice(idx, last).map(p => p.cat?.id));
  $$('#cats button').forEach(b => {
    const on = shown.has(b.dataset.goto);
    b.setAttribute('aria-current', on);
    if (on) b.parentElement.scrollTo({ left: b.offsetLeft - 30, behavior: reduce ? 'auto' : 'smooth' });
  });
  updateNav();
}
function updateNav() {
  const atEnd = idx + perView() >= pages.length;
  $('#prevPage').disabled = idx === 0;
  $('#nextPage').disabled = atEnd || !pages.length;
}
function renderCats() {
  $('#cats').innerHTML = pages.filter(p => p.part === 1).map(p => `<button type="button" data-goto="${p.cat.id}">${esc(T(p.cat.de, p.cat.en))}</button>`).join('');
}
function rebuild(keepIdx) {
  buildPages(); if (!keepIdx) idx = 0; idx = Math.min(idx, Math.max(0, pages.length - 1)); renderCats(); renderBook();
  // screen readers hear how many dishes match (WCAG 4.1.3)
  $('#searchStatus').textContent = found < 0 ? '' : found ? T(found + (found === 1 ? ' Gericht gefunden' : ' Gerichte gefunden'), found + (found === 1 ? ' dish found' : ' dishes found')) : T('Nichts gefunden', 'Nothing found');
}

// roll the scroll up onto its first rod (right-to-left on desktop, bottom-to-top on phones) or unroll it again
function roll(open, duration) {
  const two = isSpread(), rb = $$('.rod', book)[1], size = two ? spread.offsetWidth : spread.offsetHeight;
  // unrolling glides out (ease-out), rolling up eases in and out
  const ease = open ? p => 1 - (1 - p) ** 4 : p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
  const set = shut => { // shut 0 = open, 1 = rolled up onto the first rod
    // the clip reaches past the paper on the fixed sides, so the drop shadow under the scroll stays while it rolls
    spread.style.clipPath = two ? `inset(-30px ${shut * 100}% -80px -30px)` : `inset(-30px -30px ${shut * 100}% -30px)`;
    rb.style.transform = shut ? (two ? `translateX(${-shut * size}px)` : `translateY(${-shut * size}px)`) : '';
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
  const two = isSpread(); target -= target % perView();
  if (busy || target === idx || target < 0 || target >= pages.length) return;
  // bring the top of the scroll back under the header, so a long page never leaves you at its bottom
  const y = book.getBoundingClientRect().top + scrollY - $('#top').offsetHeight - 8;
  if (Math.abs(scrollY - y) > 30) scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  if (reduce || !unrolled) { idx = target; renderBook(); return; }
  busy = true;
  const settle = () => { idx = Math.min(target, Math.max(0, pages.length - 1)); renderBook(); }; // the search may have shortened the book mid-turn
  book.classList.add('rolling');
  try { await roll(false, two ? 650 : 420); settle(); await new Promise(r => setTimeout(r, 90)); await roll(true, two ? 1050 : 650); }
  finally { busy = false; book.classList.remove('rolling'); }
}
// the scroll waits rolled up and unrolls the first time it comes into view
let unrolled = reduce;
if (!reduce) {
  roll(false, 0);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting || unrolled) return;
    o.disconnect(); busy = true; book.classList.add('rolling');
    roll(true, isSpread() ? 1600 : 800).finally(() => { busy = false; unrolled = true; book.classList.remove('rolling'); });
  }, { threshold: .2 }).observe(book);
}
const step = () => perView();
$('#nextPage').onclick = () => turnTo(idx + step());
$('#prevPage').onclick = () => turnTo(idx - step());
book.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); turnTo(idx + step()); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); turnTo(idx - step()); }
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
  if (drag && Math.abs(dx) > 50) turnTo(idx + (dx < 0 ? step() : -step()));
};
spread.addEventListener('touchend', endSwipe);
spread.addEventListener('touchcancel', endSwipe);
// mouse drag on desktop
let mx = null;
spread.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') mx = e.clientX; });
spread.addEventListener('pointerup', e => {
  if (mx === null) return; const dx = e.clientX - mx; mx = null;
  if (Math.abs(dx) > 50) turnTo(idx + (dx < 0 ? step() : -step()));
});
function gotoCat(id) { const k = pages.findIndex(p => p.cat?.id === id && p.part === 1); if (k >= 0) turnTo(k); }
document.addEventListener('click', e => {
  const g = e.target.closest('[data-goto]'); if (!g) return;
  if (g.tagName === 'A') { if (query || filters.size) { query = ''; $('#q').value = ''; filters.clear(); $$('.chip').forEach(c => c.setAttribute('aria-pressed', false)); rebuild(); } }
  gotoCat(g.dataset.goto);
});
// page breaks depend on the pages per view and the screen height: rebuild when either changes noticeably
let wasPv = perView(), wasH = innerHeight, rz;
document.fonts?.ready.then(() => { if (isSpread()) rebuild(true); });
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => {
  if (perView() === wasPv && (perView() === 1 || Math.abs(innerHeight - wasH) < 100)) return;
  wasPv = perView(); wasH = innerHeight; rebuild(true);
}, 200); });
$('#q').addEventListener('input', e => { query = e.target.value; rebuild(); });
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
      <span class="no">Nr. ${esc(nr)}</span><h3>${esc(T(i.de, i.en))}</h3><span class="pr">${fmt(i.price)}</span></button>`;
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
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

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
  const cat = pages[idx]?.cat?.id; // page breaks differ per language, so return to the same category
  lang = l; safe(() => localStorage.setItem('ms-lang', l));
  document.documentElement.lang = l;
  $$('[data-en]').forEach(e => e.textContent = l === 'en' ? e.dataset.en : e.dataset.de);
  $$('[data-en-html]').forEach(e => e.innerHTML = l === 'en' ? e.dataset.enHtml : e.dataset.deHtml);
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('#q').placeholder = T('z. B. Ente, Phở, 42 …', 'e.g. duck, phở, 42 …');
  $('#burger').setAttribute('aria-label', T('Menü öffnen', 'Open menu'));
  $('#themeToggle').setAttribute('aria-label', T('Helles Papier-Design', 'Light paper design'));
  $$('.x').forEach(x => x.setAttribute('aria-label', T('Schließen', 'Close')));
  $('#prevPage').setAttribute('aria-label', T('Vorherige Seite', 'Previous page'));
  $('#toTop').setAttribute('aria-label', T('Nach oben', 'Back to top'));
  $('#heroPause').setAttribute('aria-label', $('#heroPause').getAttribute('aria-pressed') === 'true' ? T('Bildwechsel fortsetzen', 'Resume slideshow') : T('Bildwechsel anhalten', 'Pause slideshow'));
  $('#nextPage').setAttribute('aria-label', T('Nächste Seite', 'Next page'));
  book.setAttribute('aria-label', T('Speisekarte – mit Pfeiltasten blättern', 'Menu – use arrow keys to turn pages'));
  book.setAttribute('aria-roledescription', T('Schriftrolle', 'scroll'));
  buildPages(); renderCats();
  const k = cat ? pages.findIndex(p => p.cat?.id === cat) : -1;
  idx = k >= 0 ? k : Math.min(idx, Math.max(0, pages.length - 1));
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
