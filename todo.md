# To do (state 2026-11-29, after the audit + critique pass)
Owner rule: never commit or push; give a commit message without a co-author line.

## Decisions already made by the owner (don't ask again)
- **Feng shui exception:** Glass Noodles and Shrimps may show 4 dishes on one page until each gets a photo.
- **Salat at 1920 (2026-11-30):** keeps its own view when Wok-Gemüse fills a view of 3 (join only when it saves a view).
- **Salat joins Wok-Gemüse** in one desktop view; the category bar "Salat" still jumps to Salat. Wok-Gemüse page heading is the full "Vegetarisches Wok-Gemüse mit Reis" (short name only in contents and category bar).
- **Fix everything in one pass:** audit fixes, then critique fixes, then a script walk of every view.
- **Feng shui "no 4 or 14":** count the dishes **per view** (everything the guest sees at once, a photo card counts, "+" add-on rows don't), **not per page**. Page numbers stay plain 1, 2, 3, 4 …
- **Chapter rail** (西 午 品 菜 時 on the right): **keep as is**.
- **Desktop menu:** fixed-size pages (34-35.5 × 39.5 rem), 1–3 pages per view, one category per view, contents on their own opening spread, the whole scroll + arrows fit a 1920 × 1080 Firefox window (~919 px inner height).
- **Page arrows (2026-11-29):** back in the rounded bar under the scroll (sticky to the screen bottom), not at the screen sides; even padding around the round buttons.
- **Icon order:** vegetarian – soup/noodles – ingredients (tofu/chicken/duck/shrimps, egg with them) – spicy. Lettered options (V7) carry their own ingredient icon; add-on icons don't count for the filters.
- **Text breaks:** a long text breaks after a full stop, never one dangling word.
- **Host:** netcup GmbH.
- **Dish rows** follow the print menu (`assets/pdf/Speisekarte_DE.pdf`): number | name + food icons right after the text | photo + copy | price column(s), "Klein / Groß" columns for two-size dishes.

## Done since the last commit (needs the owner's commit)
- [x] 2026-11-30: Glass Noodles + Shrimps 4 dishes on one page (`FS_OK4`), full Wok-Gemüse page title (`deFull`), Salat joins the last Wok-Gemüse view on desktop (`JOIN`); language switch / rebuild returns to the joined view. Walked 1920×919, 1366×768 (DE + EN) and 375: equal heights, no overflow, no 4/14 except FS_OK4, console clean.
- [x] Duck beak filled, then the duck replaced by the owner's `Downloads/duck_Colored.svg` (white duck, orange beak; inline symbol `i-duck`, viewBox 0 0 520 520).
- [x] Chicken from the owner's `Downloads/chicken.svg`: white head, red comb and wattle, gold beak, thin dark outline (symbol `i-chicken`). Flaticon credits in the Impressum.
- [x] Shrimp animation "swims" (`@keyframes fi-swim`).
- [x] Critique rerun saved: 30/40 (75 %), `.impeccable/critique/2026-11-28T22-48-00Z__index-html.md`.
- [x] Skill `dx5536-custom-webdesign` updated (working rules + Appendix B2 pitfalls); zip rebuilt in `notes/`.

Suggested commit message for these:
```
New chicken and duck icons, swimming shrimp

- Chicken and duck from the owner's SVGs (white chicken with red comb/wattle, white duck with orange beak)
- Shrimp icon swims instead of hopping
- Impressum credits updated
```

## Done 2026-11-29 (audit + critique pass, needs the owner's commit)
- [x] Audit 1: deploy excludes `notes/**` and `.hallmark/**`. **Owner:** remove the zip from git: `git rm --cached notes/dx5536-custom-webdesign.zip` (and add `notes/*.zip` to `.gitignore`).
- [x] Audit 2: search waits 200 ms after typing; page heights are cached (cleared when the fonts arrive). Language switch 760 ms -> ~11 ms.
- [x] Audit 3: console self-check after every desktop build (every page fits, no view with 4/14 dishes).
- [x] Audit 4: `.spread`, page corners, `.book-nav`, `.order-tip` each one rule set. Computed-style snapshot of all elements, both themes, 375 / 1366 / 1920: identical (only `.page.group::after`, which is `display:none`, moved 2 px). A dead phone padding rule (`≤560px .page`) went with it.
- [x] Audit 5: phone gutter `--wrap:calc(100% - 2.5rem)` instead of `100vw`.
- [x] Audit 6: dead code: `pageHTML` `side` parameter, `.page.right` / `.page.mid` / `.page.left::after` rules.
- [x] P1 arrows at the scroll's edges; sticky category bar (`.cats-bar`) under the header, page turn scrolls below it.
- [x] P2 feng shui per view (see DESIGN.md §12).
- [x] P2 nav: "Beliebte Gerichte / Favourites", "Zeiten & Anfahrt / Hours & directions". They don't fit 1181–1300 px, so the burger now takes over at ≤ 1300 px and the desktop header row is wider than the text column.
- [x] P2 desktop status in the header from 1520 px (no room below that next to the nav; the hero shows it).
- [x] P3: commas instead of " · " in status/lunch texts, carousel "Nr."/"No.", legal text 17 px on phones, lunch button turns into the outline button when there is no lunch, order tip under a gold rule.
- [x] Regression walk 1920×919 (dark + light), 1366×768, 375: every view equal height, no overflow, no overlap, folios on one line, contents rows full width, console clean.
- [x] DESIGN.md §12 updated.

## Open / for the owner to decide
- Status in the desktop header only from 1520 px: at 1366 it needs ~100 px more than there is. Options: keep (hero shows it), shorter nav names, or burger up to 1520 px.
- Pre-existing: on phones the contents rows' hover background reaches ~6 px into the silk mount (cover grid slightly wider than the page).

Suggested commit message for the 2026-11-29 owner's list (after the one below):
```
Menu icons, Phở sizes, text breaks, arrows back under the scroll, audit fixes

- V7: egg in the title, shrimp/chicken/tofu icons on the A/B/C options
- Fixed icon order, same drawn height; icons on photo cards and add-on boxes
- Phở Gà / Phở Tofu in Klein 6,00 € / Groß 8,50 €; Klein/Groß centred over the prices
- Long texts break after a full stop (sentence units, text-wrap pretty)
- Page arrows back in the bar under the scroll; even padding in the category bar and phone lunch card
- 21A photo recentred
- Impressum credits as a list; Datenschutz names netcup as host
- .htaccess makes browsers re-check HTML/CSS/JS/TXT, so no more ?v= numbers
- Bottom bar on portrait tablets, filter chips on one line, ink-blur section reveal
- Self-check for dish options; duplicate contents builder and CSS rules removed
```

Suggested commit message:
```
Audit and critique fixes: feng shui per view, arrows at the scroll, sticky categories

- Feng shui counted per view: pages fill up, views are grouped so none shows 4 or 14 dishes
- Console self-check: every desktop page fits, no 4/14 view
- Search waits for a typing pause; page heights cached (language switch 760 ms -> 11 ms)
- Page arrows sit at the scroll's edges; category bar sticks under the header
- Nav "Beliebte Gerichte" / "Zeiten & Anfahrt"; burger up to 1300 px; status in the desktop header from 1520 px
- Polish: commas in status texts, "No." in English, legal text 17 px, quieter lunch button on no-lunch days, order tip under a rule
- CSS: one rule set per component, dead right/mid page rules and pageHTML side parameter removed
- Deploy skips notes/ and .hallmark/
```

## Done 2026-11-29 (owner's list, needs the owner's commit)
- [x] V7: only the egg in the title; A shrimps, B chicken, C tofu icons on the option badges. Chicken/duck detection ignores the a/b/c options; the filters still find V7 under Huhn/Garnelen/Tofu.
- [x] Icons in a fixed order everywhere; photo cards (11, S1, V1, 21A, 39A, 70A, 90) now show their icons; add-on boxes show ingredient icons (not used by the filters); all icons drawn at the same height (tight viewBox per symbol).
- [x] Phở Gà / Phở Tofu: Klein 6,00 € / Groß 8,50 € (`js/menu-data.js`). **Owner:** there is no "Phở Tôm" in the menu data – add it if it exists (Nr, price).
- [x] "Klein / Groß" centred over both price columns.
- [x] 21A photo recentred (it sat 156 px low on its canvas; near-invisible alpha noise removed). Other photos checked: centred.
- [x] Sentence rule: `.snt` units + `text-wrap:pretty`; abbreviations ("inkl. MwSt.") excluded; console self-check.
- [x] Category bar: 8 px above and below the buttons. Page arrows back under the scroll; phone lunch card padding 58/58.
- [x] Impressum: "Quellen und Lizenzen" as a list (Grundgerüst / Schriften / Symbole); LXGW WenKai TC added (it is loaded but was not credited).
- [x] Datenschutz §3: netcup GmbH, Emmy-Noether-Straße 10, 76131 Karlsruhe.
- [x] Audits: impeccable padding audit 17/20 (`.impeccable/audit/2026-11-29T02-49-05Z__index-html.md`), ponytail-audit, design-wizard checklist, web review – open findings below.

## Audit findings fixed 2026-11-29 (owner: fix all, accept 5)
- [x] 1. Self-check: every dish with lettered options reads the same number of options in DE and EN.
- [x] 2. `.htaccess`: HTML/CSS/JS/TXT re-checked on every visit (netcup/Apache); all `?v=` numbers on CSS/JS removed. Only dish photos keep `?v=` in `FOOD` (raised to 3 for the recentred 21A).
- [x] 3. One contents-list builder (`tocRows`), `isSpread()` and the unused `left` page class removed, repeated CSS rules merged (menu computed styles identical before/after).
- [x] 4. Bottom bar (Anrufen / Speisekarte / Anfahrt) on portrait tablets too (≤ 980 px).
- [x] 5. Absolute `og:image` + canonical (2026-12-08, domain live).
- [x] 6. Filter chips on one scrolling line up to 980 px; section reveal is now an ink-blur focus instead of fade-in-up.
- [x] Impeccable plugin updated 4.11.1 -> 4.12.0 (active after restarting Claude).

## Done 2026-11-29, round 3 (critique 28/40 + polish, tools; needs the owner's commit)
- [x] Critique (dual-agent): 28/40, `.impeccable/critique/2026-11-29T03-11-52Z__index-html.md`. Polish, all 5 issues (owner's picks):
  - desktop category bar: active category centred again (offsetLeft bug), round chevron arrows at both ends when the list overflows
  - chapter rail and to-top button fade while the scroll is on screen; desktop pager shows only then
  - abbreviations (versch., Stk., S. …) no longer split sentences
  - nav "Unsere Gerichte / Our dishes" (= its heading; "Beliebte" would be an unproven claim); phone contents without page numbers
  - dish names and icon labels separated for screen readers; DESIGN.md reveal / chip-count contradictions fixed
- [x] modern-web-guidance installed (auto-update on). legacy-scan applied: lightbox and pop-up use `<dialog closedby="any">` with a pointer fallback; theme sets CSS `color-scheme` and follows other tabs; editor uses `replaceChildren()`. Kept on purpose: spread of a Set, the scrollspy observer and nth-child delays (the guide's own fallbacks; their modern versions are not Baseline yet). The scanner still lists the theme toggle because it looks for `<meta name="color-scheme">`; the CSS `color-scheme` per theme does the same job.
- [x] unslop: audit found no slop beyond brand rules (uppercase tracked labels, bold Fraunces headings and the hero breathing are DESIGN.md rules, kept). Fixed: "Jetzt! Noch …" -> "Jetzt, noch …"; curry note ends with a full stop instead of "!".
- [x] graphify: code-only graph, git hooks + silent Claude hook, `graphify-out/` ignored by git, deploy and impeccable; PROJECT.md reading order.
- [x] Skill `dx5536-custom-webdesign`: tools table (modern-web-guidance, unslop, graphify), Phase A tools check, Phase D platform-first rule, Phase F unslop + legacy-scan checks, token rules, four new pitfalls; zip rebuilt in `notes/`.
- Unslop suggestions, not applied (brand decisions for the owner): sentence-case nav links; hero plate breathing off by default; headings at 600 instead of 700.

Suggested commit message for round 3:
```
Critique polish, modern web platform fixes, graphify setup

- Category bar centres the active category; chevron arrows on desktop when it overflows
- Chapter rail and back-to-top fade while the menu scroll is on screen; pager only then
- Sentence breaks skip abbreviations; screen readers hear dish name and icons apart
- Nav "Unsere Gerichte"; phone contents without page numbers
- Dialogs use closedby="any" with a fallback; theme sets color-scheme and syncs tabs
- Calmer copy (no exclamation marks)
- graphify code graph with auto-update hooks; impeccable ignores graphify-out
```

## netcup (live since 2026-12-08)
- Deploy works (lftp over FTPS, `.github/workflows/deploy.yml`). Domain items done: canonical, og:url/og:image absolute, `sitemap.xml` + robots line, Restaurant JSON-LD, `ErrorDocument 404` and basic security headers in `.htaccess`.
- HTTP -> HTTPS: in Plesk (Hosting settings, 301, on). www -> without www: in `.htaccess` (Plesk "Preferred domain" is locked on this plan). Check after the push: `https://www.misssaigonhannover.de/` must answer 301 to the bare domain.
- [x] New tab icon (owner chose B1, 2026-12-08): logo figure in red on a cream rounded square with a fine red frame – `favicon.svg`, `favicon.ico` (16–64), `apple-touch-icon.png` (180, square; iOS rounds it).

## netcup (ground work)
- The netcup invoice nc-5908232 (28.11.2026) is for the **domain only** (`.de`, 4,20 €/year, pay by 12.12.2026). No web hosting package is on it yet – order one (e.g. a Webhosting plan), then: AV-Vertrag in the netcup CCP, FTP user, Let's Encrypt, GitHub secrets (PROJECT.md "Publishing").
- **Domain registered 2026-12-01: `misssaigonhannover.de`** (netcup, nameservers = netcup, no hosting allocated yet).
- Datenschutz filled (2026-12-08): Stand 8. Dezember 2026, logs deleted after 7 days. Log rotation is set by netcup, not changeable in Plesk: logs rotate daily (`logs/error_log.1` …). Open: ask netcup support how many days they keep, or look in `logs/` after 12.12.2026 – if `.8` or higher appears, change the number in Datenschutz §3.

## Still waiting for the owner
- "Mini-Frühlingsrollen (4 Stk.)" in the lunch card: real portion size, owner decides.
- Exact Google profile link for `googleReviews` in `js/site-config.js`.
