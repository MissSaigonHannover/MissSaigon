# Miss Saigon – Website

Static, offline-capable website for **Miss Saigon**, Asian restaurant, Grazer Str. 2,
30519 Hannover. Information only – no online ordering. German first, English toggle,
light (paper) / dark (red) mode.

- Design rules: [DESIGN.md](DESIGN.md) – read before changing anything visual.
- Owner questionnaire: [RESTAURANT_INFO.md](RESTAURANT_INFO.md) – read it and apply new facts.
- To continue in a new chat: copy the prompt at the end of this file.

## Start of every session: read little, in this order (saves tokens)

1. **This file**, then **`todo.md`**: first "Interrupted tasks" (finish them, then delete the section), then the owner's decisions and open work; skip the "Done" sections.
2. **`graphify-out/GRAPH_REPORT.md`** (~3 KB): map of the code – which functions exist, what calls what,
   the 13 areas (menu pagination, page markup, dish rows, status/hours/language, pop-up parser …).
   Answer code questions from the graph first, without opening files:
   `python -m graphify query "how does a page turn work?" --budget 800`, `python -m graphify explain "buildPages()"`,
   `python -m graphify path "setLang()" "renderBook()"`.
3. Only then open code, and only the part you need: `Grep` for the function name, then `Read` with
   offset/limit. `js/main.js` (~630 lines) and `css/style.css` (~870 long lines) are big – never read them whole.
4. **`DESIGN.md`** only for visual work, and only the section you need (line numbers as of 2026-11-29, re-check with `grep -n "^## " DESIGN.md`):
   §1 Principles 11 · §2 Colour 26 · §3 Typography 58 · §4 Shape/spacing 76 · §5 Ornament 87 · §6 Components 110 ·
   §7 Motion 132 · §8 Do/Don't 149 · §9 Feng shui 161 · §10 Accessibility 175 · §11 Scroll details 191 · §12 Desktop menu, icons, text breaks, header 203.
5. `PRODUCT.md`, `RESTAURANT_INFO.md`: only when facts about the restaurant matter.
   Never read `assets/`, `notes/`, `design/`, `.impeccable/` or the PDFs unless the task is about them.

**The graph stays current by itself, with no Claude tokens:** git hooks (`post-commit`, `post-checkout`,
`post-merge`, `post-rewrite`, installed by `python -m graphify hook install`) rebuild it in the background
after every commit, and a Claude Code hook (`.claude/settings.json` -> `.claude/hooks/graphify-update.py`)
runs `python -m graphify update .` silently after every edit to a `.js`/`.py` file. The graph is code-only
(AST, no LLM): `.graphifyignore` keeps Markdown, HTML and images out, because those would need paid LLM
extraction – read the Markdown files directly instead. `graphify-out/` is in `.gitignore` and not deployed.
Rebuild by hand if it ever looks stale: `python -m graphify update .` (CSS and HTML are not in the graph).

## Files

| Path | What |
|---|---|
| `index.html` | The one page: header, hero, lunch band, dish rail, menu scroll, hours & directions, footer, dialogs, SVG sprite (icons, lantern, filters) |
| `impressum.html`, `datenschutz.html` | Legal pages (German). Yellow `ph-fill` spans = owner data still missing. They follow the stored light/dark choice |
| `css/style.css` | All styles; tokens at the top; light mode overrides in the `[data-theme=light]` block |
| `css/fonts.css` | Fraunces (self-hosted Google Font, OFL), Miss Saigon Brush (Chinese only), LXGW WenKai TC fallback. No CDN fonts (GDPR) |
| `js/site-config.js` | **Owner-editable**: phone, address, opening hours, lunch, closed days |
| `popup.txt` | **Owner-editable pop-up notice** (on/off, dates, title, text, DE/EN) – instructions inside in DE / EN / VI |
| `popup/` | Reusable pop-up kit: `popup.js`, `popup.css`, `theme.css` (Miss Saigon look), `editor.html` (owner's editor with preview, DE/EN/VI), `popup.test.js`, `README.md` (how to reuse on other sites) |
| `js/menu-data.js` | **The menu** (DE + EN): dishes, prices, tags, add-ons (`extras`), Chinese seal names (`zh`, traditional), list of dishes with photos (`PHOTOS`) |
| `js/main.js` | Open-now status (Hannover time), menu scroll (pages, roll animation, swipe, search, filters), language, theme toggle, hero crossfade, notice, map consent, opening-hours self-check |
| `RESTAURANT_INFO.md` | Questionnaire for the owner |
| `assets/food/` | Dish photos: transparent WebP, square **900×900** (`<Nr>.webp`); hero versions **1600×1600** (`hero-<Nr>.webp`) |
| `assets/paper/` | `paper-tile.jpg`, `paper-tile-dark.jpg` (owner's paper #03, tiling), `grain.jpg` / `grain-soft.jpg` (paper #11, red background), `ink-splash.webp` (alpha mask behind dish photos) |
| `assets/otherImages/` | Gemini originals (`Gemini_Generated_Image_*.jpg`: ink-wash scenes and the 8 calligraphy sheets), cut-outs `ink-*.webp`, `ink-splash-source.webp` (owner's splash for the dish backgrounds) |
| `assets/glyphs/` | 58 brush characters cut from the calligraphy sheets (`<hex>.webp`), source of Miss Saigon Brush |
| `assets/fonts/` | `fraunces-{latin,latin-ext,vietnamese}.woff2` + `Fraunces-OFL.txt`, `MissSaigonBrush.woff`, `LXGWWenKaiTC-zh.woff` |
| `assets/pdf/` | Menus DE/EN for download – **web copies** (pages rendered at 170 dpi, ~2.3 MB each). Print originals stay in `D:\SAI shiet\Miss Saigon\MissSaigon_PDFPrint\` |
| `assets/logo.svg`, `assets/corner.svg` | Logo; lattice corner (vector from the flyer PDF) |
| `tools/slice_glyphs.py`, `tools/build_font.py` | Rebuild Miss Saigon Brush from calligraphy sheets |
| `js/ink-ripple.js` | Faint ink-wash ripple on click (canvas, no library) |
| `PRODUCT.md` | Product facts for design work (impeccable `init`) |
| `design/` | Xiaohongshu research notes, `direction-approved.md` (Style A chosen; drafts deleted after the comparison) |
| `404.html` | "Page not found" in the site's style (served via `ErrorDocument 404` in `.htaccess`) |
| `sitemap.xml` | One URL (the home page); Impressum/Datenschutz are `noindex`. Listed in `robots.txt` |
| `robots.txt`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | Search engines; tab icon (logo figure in red on a cream rounded square with a fine red frame, from `assets/logo.svg`; the 16 px ICO has a 1 px frame), the same as ICO 16–64 px for old browsers; iPhone home-screen icon (180 px, square, frame inset so iOS's rounded corners don't cut it) |
| `.htaccess` | netcup (Apache): our 404 page, basic security headers; browsers re-check HTML, CSS, JS and TXT on every visit, so no `?v=` numbers are needed |
| `LICENSE-template.txt` | MIT licence of the 8b.com restaurant template the layout started from |
| `graphify-out/` | Code graph (`GRAPH_REPORT.md`, `graph.json`, `graph.html`), rebuilt automatically, not committed. `.graphifyignore` says what stays out |
| `.claude/settings.json`, `.claude/hooks/graphify-update.py` | Claude Code hook: refresh the code graph after JS/PY edits (silent, no tokens) |

## Rules

- **Fonts**: Latin text only in Fraunces (headings, replaces Benguiat – no web licence) and Book Antiqua (body).
  Chinese only in Miss Saigon Brush (LXGW WenKai TC as fallback), always **traditional** characters.
- **AI-generated images**: sparingly, faint background atmosphere only, never noticeable, never
  over food. Sky/mountains/birds high, water/boats low. Real food photos everywhere else.
- **No invented facts**: no reviews, awards, history, "recommended" labels or prices that are not
  in the flyer or RESTAURANT_INFO.md.
- **Privacy (Germany)**: no cookies, no trackers, no third-party requests on load. Google Maps only
  after "Karte laden". localStorage only for language and theme, sessionStorage for the dismissed
  notice (all described in datenschutz.html).
- **Accessibility**: `prefers-reduced-motion` respected; text contrast ≥ 4.5:1 in both modes;
  every control reachable by keyboard (menu scroll: arrow keys).
- **Feng shui**: never 4 or 14 of anything on the page (see DESIGN.md §9). In the menu this counts the dishes a guest sees in one view; page numbers stay plain 1, 2, 3, 4.
- **Check both modes** (light and dark) at 375 / 768 / 1440 px after every visual change. Desktop target: 1920 × 1080 (Firefox inner height ~919 px) – the whole menu scroll and its arrows must fit.
- **Open work and decisions**: `todo.md`. Lessons on what broke the site: the skill `dx5536-custom-webdesign`, Appendix B2.
- **Git (owner's rule)**: write the commit message for the owner, but **never commit or push**, and
  **never add a Claude co-author / "Generated with" line**. The owner reviews and commits manually.

## Common tasks

**Pop-up notice (closure etc.)** – edit `popup.txt` (`Popup: ja`, `Von`, `Bis`, `Titel`, `Text`) or open
`popup/editor.html` for templates, buttons and a live preview. No `?v=` bump needed. `Geschlossen: ja` marks
the Von–Bis days as closed on the whole site (status, hours, lunch) – no separate `closedDates` entry needed.
Test: `node popup/popup.test.js`.

**Change a dish or price** – edit the line in `js/menu-data.js`
(`[Nr, Name DE, Name EN, Beschreibung DE, Description EN, Preis, Tags]`). Update the PDFs too.

**Add a dish photo** – from the transparent PNG: crop to the plate, scale to 94 % of a 900×900
transparent canvas, save `assets/food/<Nr>.webp` (quality 80), add `<Nr>` to `window.PHOTOS`.
Hero: 1600×1600 at 96 %, add an `<img data-src data-nr>` in `#heroDish`.
Source photos: `D:\SAI shiet\Miss Saigon\MissSaigon_FoodPhoto (09.08.2025)\`.

**New Chinese character** – in the Gemini chat "Chinese Calligraphy Generation Request"
(gemini.google.com, owner's account) ask for the characters in the same style: one row, evenly
spaced, black ink on white, 16:9, correct traditional forms. Check every character by eye.
Download into `assets/otherImages/`, add the file tag + characters to `sheets` in
`tools/slice_glyphs.py`, run `python tools/slice_glyphs.py`, then `python tools/build_font.py`
(needs `pip install potracer`). Check `assets/glyphs/_preview.png`. Until rebuilt, the character
shows in LXGW WenKai TC.

**New ink-wash element** – generate on gemini.google.com (prompt pattern in DESIGN.md §5),
"Download full size" into `assets/otherImages/`, cut out from white (alpha = darkness relative to
the paper white, colour un-mixed from white), save `ink-<name>.webp` plus a pre-faded copy, place
it faintly following DESIGN.md §1.4 and §5. The Gemini API key in the user environment is on the
free tier (0 image requests) – use the website, not the API.

**Lattice corner** – vector from the flyer PDF (`MissSaigon_A3_8SeitigZickZag…pdf`, page 1,
stroked paths at x/y 31–68 pt), inlined as SVG data URI in `--fret` and `.page::before` in `style.css`.

## Preview & checks

- `python -m http.server 8765` in this folder, open http://localhost:8765 (or open `index.html`
  directly). In Claude Code use the preview config `.claude/launch.json` (name `misssaigon`) in this folder.
- No `?v=` numbers on CSS/JS: `.htaccess` makes browsers re-check HTML, CSS, JS and TXT files with the server
  on every visit (netcup/Apache). Only after replacing a dish photo raise `?v=` in `FOOD` (`js/main.js`).
  Locally, reload with the cache bypassed (Ctrl+F5).
- Console must be clean; it runs self-checks (opening hours, menu pages and feng shui, sentence breaks, dish options).

## Publishing (German host, deployed from GitHub)

Decided 2026-11-27: the site runs on a German web host (EU servers, data-processing contract); 2026-11-29: netcup GmbH,
the code stays on GitHub (`MissSaigonHannover/MissSaigon`). `.github/workflows/deploy.yml` uploads
every push to `main` over FTPS with lftp (all public files, ~9 MB; nothing on the server is deleted – remove old files by hand in Plesk); notes, `design/`, `tools/` and source images stay
in GitHub.

One-time setup:
1. Order the hosting package and the .de domain; sign the data-processing contract (AV-Vertrag) in the
   host's customer panel.
2. In the host panel: create an FTP user for the web folder, switch on the free Let's Encrypt
   certificate for the domain.
3. On GitHub: Settings -> Secrets and variables -> Actions -> secrets `FTP_SERVER`, `FTP_USERNAME`,
   `FTP_PASSWORD`; variable `DEPLOY_ENABLED` = `true` (optional `FTP_SERVER_DIR` if the web folder is
   not the FTP root). Then Actions -> "Deploy website" -> Run workflow.
4. Fill in Datenschutz §3 (host name + address, log retention) and the domain items below.



- Impressum: USt-IdNr. / Wirtschafts-ID only if the owner has one. Datenschutz: update "Stand" after each change; log retention (7 days) must match netcup's log rotation (set by netcup, not in Plesk).
- Featured dish per category is "first dish with a photo" – replace with the owner's real
  recommendations once named (no "Empfehlung" label until then).
- "Über uns" section waits for the owner's story.
- Not yet tested: real iPhone/Safari, real Android phone, screen readers.
- Phone layout not re-checked after the switch to Miss Saigon Brush.

---

## Prompt to continue in a new chat

Copy everything in the box into a fresh chat and replace the last line.

```
You are the web designer for "Miss Saigon", an Asian restaurant in Hannover (Grazer Str. 2).
Static site in this repo (index.html, css/, js/, assets/). Owner = the user.

Token budget is tight. Read the least that answers the task:
1. Read PROJECT.md (rules, files, the "Start of every session" order). In todo.md read only
   "Interrupted tasks" (if present: finish those first, then delete the section), "Decisions
   already made", "Open …", "netcup" and "Still waiting" – skip the "Done" sections.
2. Code questions: graphify first, files second.
   - graphify-out/GRAPH_REPORT.md (code map, ~3 KB)
   - python -m graphify query "<question>" --budget 800   (answers with file + line)
   - python -m graphify explain "<function()>" / path "<a()>" "<b()>"
   - then Grep for the name and Read only that line range. Never read js/main.js or
     css/style.css whole. CSS and HTML are not in the graph: Grep them.
   The graph updates itself (git hooks + .claude/settings.json hook); if it looks stale run
   python -m graphify update .
3. DESIGN.md only for visual work, only the section needed (section line numbers in PROJECT.md).
   RESTAURANT_INFO.md / PRODUCT.md only when restaurant facts matter. Never open assets/,
   notes/, design/, .impeccable/ or the PDFs unless the task is about them.
4. Tools, only when the task needs them:
   - any HTML/CSS/JS pattern: modern-web-guidance (search, then retrieve the guide)
   - design review: /impeccable critique or audit; anti-slop: unslop (brand rules in DESIGN.md win)
   - code review: /ponytail-audit; new client sites: /dx5536-custom-webdesign
5. Visual work: preview "misssaigon" (.claude/launch.json). Check only the changed view in the
   affected width and theme, plus the console; read pages with text tools, screenshot only for
   proof. Full matrix (375/768/1440, light + dark, keyboard) only at the end of a batch, and a
   regression walk of every menu view after pagination or layout changes.

Hard rules (owner):
- Never commit or push. End with a commit message for me, no co-author or "Generated with" line.
- Latin text only in Fraunces (headings) and Book Antiqua (body); Chinese only in "Miss Saigon
  Brush", traditional characters.
- No invented facts, prices, reviews, claims or "popular/recommended" labels.
- Feng shui: no view shows 4 or 14 dishes; no list of 4 or 14 anything. Page numbers stay plain.
- Flyer look: red/gold, cream paper tile (never stretched), lattice corners, real food photos as
  the hero; AI images only as faint atmosphere, never over food.
- German law: Impressum, Datenschutz, no cookies, map only after a click. Host: netcup.
- One rule set per component: edit the existing CSS rule, never append override blocks.
- Answers short and plain; say what was not checked.

My request: <write what you want next>
```
