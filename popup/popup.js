/* Popup kit v1 – a notice pop-up the site owner switches on and off by editing one plain text file.
   No dependencies. Reusable on any site: include popup.css + a theme.css + this script, e.g.
     <script src="popup/popup.js" data-src="popup.txt" data-stamp="告" defer></script>
   Attributes (all optional): data-src (text file, default "popup.txt"), data-stamp (one character in
   a round seal above the title), data-tz (time zone for the dates, default Europe/Berlin), data-delay
   (ms before it opens, default 900). Elements with [data-popup-open] reopen it and are un-hidden
   while a pop-up is active. The site language is read from <html lang="…"> ("en" picks the EN texts).
   File format and markup: see popup.txt and README.md. Window API: PopupKit.parse / render / status. */
(function () {
  'use strict';

  /* ---------- reading the owner's file ---------- */
  const KEY = {
    'popup': 'show', 'pop-up': 'show', 'anzeigen': 'show', 'show': 'show',
    'von': 'from', 'ab': 'from', 'from': 'from', 'start': 'from',
    'bis': 'until', 'until': 'until', 'to': 'until', 'ende': 'until', 'end': 'until',
    'wiederholen': 'repeat', 'repeat': 'repeat',
    'titel': 'title', 'title': 'title', 'überschrift': 'title',
    'titel en': 'titleEn', 'title en': 'titleEn', 'titel-en': 'titleEn', 'title-en': 'titleEn',
    'knopf': 'button', 'button': 'button', 'knopf en': 'buttonEn', 'button en': 'buttonEn',
    'geschlossen': 'closed', 'closed': 'closed', 'schließtag': 'closed', 'đóng cửa': 'closed',
    'text': 'text', 'text de': 'text', 'text en': 'textEn', 'text-en': 'textEn'
  };
  const YES = ['ja', 'yes', 'an', 'on', 'true', '1', 'j', 'y', '✓', 'x', 'có', 'co'];
  const NO = ['nein', 'no', 'aus', 'off', 'false', '0', 'n', '', 'không', 'khong'];

  // "24.12.2026", "24.12.26", "2026-12-24" -> "2026-12-24"; null when empty; false when unreadable
  function readDate(v) {
    v = (v || '').trim();
    if (!v) return null;
    let m = v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/);
    if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return valid(y, m[2], m[1]); }
    m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return valid(m[1], m[2], m[3]);
    return false;
  }
  function valid(y, mo, d) {
    const dt = new Date(+y, mo - 1, +d);
    if (dt.getFullYear() !== +y || dt.getMonth() !== mo - 1 || dt.getDate() !== +d) return false;
    return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  }

  function parse(raw) {
    const out = { show: false, closed: false, from: null, until: null, repeat: 'visit', title: '', titleEn: '', button: '', buttonEn: '',
                  text: '', textEn: '', errors: [], warnings: [] };
    const lines = String(raw || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
    let body = null; const buf = { text: [], textEn: [] };
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß \-]*?)\s*:\s*(.*)$/);
      const key = m && KEY[m[1].trim().toLowerCase()];
      if (key === 'text' || key === 'textEn') { body = key; if (m[2].trim()) buf[key].push(m[2]); continue; }
      if (body) { buf[body].push(line); continue; }
      if (/^\s*(#|\/\/)/.test(line) || !line.trim()) continue;          // comments and blank lines in the settings
      if (!key) { out.warnings.push({ code: 'line', v: line.trim() }); continue; }
      const v = m[2].trim();
      if (key === 'show' || key === 'closed') {
        const s = v.toLowerCase().replace(/[\[\]()]/g, '').trim();
        if (YES.includes(s)) out[key] = true;
        else if (NO.includes(s)) out[key] = false;
        else out.errors.push({ code: 'yesno', v, k: m[1].trim() });
      } else if (key === 'from' || key === 'until') {
        const d = readDate(v);
        if (d === false) out.errors.push({ code: 'date', v, k: m[1].trim() });
        else out[key] = d;
      } else if (key === 'repeat') {
        out.repeat = /jedes|immer|every|always|mỗi lần|moi lan/i.test(v) ? 'always' : 'visit';
      } else out[key] = v;
    }
    const trim = a => a.join('\n').replace(/^\s*\n|\n\s*$/g, '');
    out.text = trim(buf.text); out.textEn = trim(buf.textEn);
    if (out.from && out.until && out.until < out.from) out.errors.push({ code: 'order' });
    if (out.show && !out.title && !out.text) out.errors.push({ code: 'empty' });
    if (out.closed && !out.from && !out.until) out.warnings.push({ code: 'closedNoDates' });
    return out;
  }

  const MSG = {
    de: { line: 'Zeile nicht verstanden: „{v}“', yesno: '„{k}:“ bitte mit ja oder nein ausfüllen (steht: „{v}“).', closedNoDates: '„Geschlossen: ja“ wirkt nur mit Von/Bis-Datum.',
          date: 'Datum bei „{k}“ nicht lesbar: „{v}“ – bitte TT.MM.JJJJ, z. B. 24.12.2026.',
          order: '„Bis“ liegt vor „Von“ – das Pop-up würde nie erscheinen.', empty: 'Das Pop-up ist an, hat aber weder Titel noch Text.' },
    en: { line: 'Line not understood: “{v}”', yesno: 'Please write ja or nein after “{k}:” (it says “{v}”).', closedNoDates: '“Geschlossen: ja” (closed) only works with a Von/Bis date.',
          date: 'Date after “{k}” not readable: “{v}” – please use DD.MM.YYYY, e.g. 24.12.2026.',
          order: '“Bis” (until) is before “Von” (from) – the pop-up would never appear.', empty: 'The pop-up is on but has neither a title nor a text.' },
    vi: { line: 'Không hiểu dòng này: “{v}”', yesno: 'Sau “{k}:” hãy viết ja (có) hoặc nein (không) (đang ghi: “{v}”).', closedNoDates: '“Geschlossen: ja” (đóng cửa) chỉ có tác dụng khi có ngày Von/Bis.',
          date: 'Ngày ở “{k}” không đọc được: “{v}” – hãy viết NN.TT.NNNN, ví dụ 24.12.2026.',
          order: '“Bis” (đến) đứng trước “Von” (từ) – pop-up sẽ không bao giờ hiện.', empty: 'Pop-up đang bật nhưng chưa có tiêu đề và nội dung.' }
  };
  const message = (e, lang) => (MSG[lang] || MSG.de)[e.code].replace('{v}', e.v || '').replace('{k}', e.k || '');

  /* ---------- markup -> safe HTML (everything is escaped first; only the listed markup becomes HTML) ---------- */
  const COLORS = { rot: 'red', red: 'red', gold: 'gold', gelb: 'gold', yellow: 'gold', 'grün': 'green', gruen: 'green', green: 'green',
                   blau: 'blue', blue: 'blue', grau: 'grey', grey: 'grey', gray: 'grey', schwarz: 'black', black: 'black' };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function inline(s) {
    // links: [Text](https://…), [Anrufen](tel:+49…), [Mail](mailto:…)
    s = s.replace(/\[([^\]]+)\]\(((?:https?:\/\/|tel:|mailto:)[^)\s]+)\)/gi, (_, t, u) =>
      '<a href="' + u + '"' + (/^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>');
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
         .replace(/__(.+?)__/g, '<u>$1</u>')
         .replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>');
    const tag = (names, open, close) => {
      const n = names.join('|');
      s = s.replace(new RegExp('&lt;(?:' + n + ')&gt;', 'gi'), open).replace(new RegExp('&lt;/(?:' + n + ')&gt;', 'gi'), close);
    };
    tag(['b', 'strong', 'fett'], '<strong>', '</strong>');
    tag(['i', 'em', 'kursiv'], '<em>', '</em>');
    tag(['u', 'unterstrichen'], '<u>', '</u>');
    tag(['groß', 'gross', 'big'], '<span class="pp-big">', '</span>');
    tag(['klein', 'small'], '<small>', '</small>');
    tag(['mitte', 'center'], '<span class="pp-center">', '</span>');
    s = s.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
    // colours: <rot>…</rot>, <gold>…</gold> … or any hex colour <#b3191c>…</#>
    s = s.replace(/&lt;#([0-9a-f]{3}|[0-9a-f]{6})&gt;/gi, '<span style="color:#$1">')
         .replace(/&lt;\/(?:#|farbe|color)&gt;/gi, '</span>');
    s = s.replace(/&lt;(\/?)([a-zäöüß]+)&gt;/gi, (all, slash, name) => {
      const c = COLORS[name.toLowerCase()];
      return c ? (slash ? '</span>' : '<span class="pp-c-' + c + '">') : all;
    });
    return s;
  }

  function render(markup) {
    const blocks = esc(String(markup || '').replace(/\r\n?/g, '\n')).split(/\n\s*\n/);
    return blocks.map(b => {
      const lines = b.split('\n').filter(l => l.trim() !== '');
      if (!lines.length) return '';
      if (lines.every(l => /^\s*[-•*]\s+/.test(l)))
        return '<ul>' + lines.map(l => '<li>' + inline(l.replace(/^\s*[-•*]\s+/, '')) + '</li>').join('') + '</ul>';
      return '<p>' + lines.map(inline).join('<br>') + '</p>';
    }).join('');
  }

  /* ---------- is it on today? ---------- */
  function today(tz) {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(new Date()).map(x => [x.type, x.value]));
      return p.year + '-' + p.month + '-' + p.day;
    } catch (e) { const d = new Date(); return valid(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  }
  // 'on' | 'off' | 'planned' (starts later) | 'ended' | 'error'
  function status(cfg, tz) {
    if (cfg.errors.length) return 'error';
    if (!cfg.show) return 'off';
    const t = today(tz || 'Europe/Berlin');
    if (cfg.from && t < cfg.from) return 'planned';
    if (cfg.until && t > cfg.until) return 'ended';
    return 'on';
  }

  /* ---------- the dialog ---------- */
  function build(opts) {
    const d = document.createElement('dialog');
    d.className = 'pp';
    d.setAttribute('aria-labelledby', 'ppTitle');
    d.innerHTML = '<div class="pp-card">' + (opts.stamp ? '<span class="pp-stamp" aria-hidden="true"></span>' : '') +
      '<button class="pp-x" type="button" aria-label="Schließen">×</button><h2 class="pp-title" id="ppTitle"></h2>' +
      '<div class="pp-body"></div><button class="pp-ok" type="button"></button></div>';
    if (opts.stamp) d.querySelector('.pp-stamp').textContent = opts.stamp;
    d.setAttribute('closedby', 'any'); // light dismiss where supported
    d.addEventListener('click', e => { if (e.target.closest('.pp-x,.pp-ok')) d.close(); });
    if (!('closedBy' in HTMLDialogElement.prototype)) { // fallback: press and release outside the card
      const out = e => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
      let down = false;
      d.addEventListener('pointerdown', e => { down = out(e); });
      d.addEventListener('pointerup', e => { if (down && out(e)) d.close(); });
    }
    return d;
  }
  function fill(d, cfg, en) {
    const pick = (de, eng) => (en && eng ? eng : de);
    d.querySelector('.pp-title').textContent = pick(cfg.title, cfg.titleEn);
    d.querySelector('.pp-title').hidden = !pick(cfg.title, cfg.titleEn);
    d.querySelector('.pp-body').innerHTML = render(pick(cfg.text, cfg.textEn));
    d.querySelector('.pp-ok').textContent = pick(cfg.button, cfg.buttonEn) || (en ? 'Got it' : 'Verstanden');
    d.querySelector('.pp-x').setAttribute('aria-label', en ? 'Close' : 'Schließen');
  }

  async function init(opts) {
    let raw;
    try {
      const r = await fetch(opts.src + (opts.src.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      raw = await r.text();
    } catch (e) { return; }                                   // file:// or offline: simply no pop-up
    const cfg = parse(raw);
    if (cfg.errors.length) { console.warn('popup.txt:', cfg.errors.map(e => message(e, 'de')).join(' ')); return; }
    // closure days: the site can mark them closed (event detail: first and last day, YYYY-MM-DD)
    if (cfg.closed && (cfg.from || cfg.until))
      document.dispatchEvent(new CustomEvent('popup:closed', { detail: { from: cfg.from || cfg.until, until: cfg.until || cfg.from } }));
    if (status(cfg, opts.tz) !== 'on') return;
    const d = build(opts); document.body.appendChild(d);
    const isEn = () => /^en/i.test(document.documentElement.lang);
    fill(d, cfg, isEn());
    new MutationObserver(() => fill(d, cfg, isEn())).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    const open = () => { if (!d.open) d.showModal(); };
    document.querySelectorAll('[data-popup-open]').forEach(el => {
      el.hidden = false;
      el.addEventListener('click', e => { e.preventDefault(); open(); });
    });
    // once per visit: remembered in sessionStorage (cleared when the tab closes), keyed to this text
    let h = 0; for (const c of raw) h = (h * 31 + c.charCodeAt(0)) | 0;
    const key = 'popup-seen-' + h;
    let seen = false; try { seen = sessionStorage.getItem(key) === '1'; } catch (e) {}
    if (cfg.repeat === 'always' || !seen) setTimeout(open, opts.delay);
    d.addEventListener('close', () => { try { sessionStorage.setItem(key, '1'); } catch (e) {} });
  }

  window.PopupKit = { parse, render, status, readDate, message, version: 1 };

  const me = document.currentScript;
  if (me && me.dataset.auto !== 'off') {
    const opts = { src: me.dataset.src || 'popup.txt', stamp: me.dataset.stamp || '', tz: me.dataset.tz || 'Europe/Berlin', delay: +(me.dataset.delay || 900) };
    const go = () => init(opts);
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
  }
})();
