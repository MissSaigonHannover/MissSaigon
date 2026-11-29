# To do (state 2026-11-29)

Work was stopped in the middle of the "everything in one pass" batch. Nothing below is done unless ticked.
Owner rule: never commit or push; give a commit message without a co-author line.

## Decisions already made by the owner (don't ask again)
- **Fix everything in one pass:** audit fixes, then critique fixes, then a script walk of every view.
- **Feng shui "no 4 or 14":** count the dishes **per view** (everything the guest sees at once, a photo card counts, "+" add-on rows don't), **not per page**. Page numbers stay plain 1, 2, 3, 4 …
- **Chapter rail** (西 午 品 菜 時 on the right): **keep as is**.
- **Desktop menu:** fixed-size pages (34-35.5 × 39.5 rem), 1–3 pages per view, one category per view, contents on their own opening spread, the whole scroll + arrows fit a 1920 × 1080 Firefox window (~919 px inner height).
- **Dish rows** follow the print menu (`assets/pdf/Speisekarte_DE.pdf`): number | name + food icons right after the text | photo + copy | price column(s), "Klein / Groß" columns for two-size dishes.

## Done since the last commit (needs the owner's commit)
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

## Open: audit (ponytail-audit 2026-11-28)
1. [ ] **Must:** `.github/workflows/deploy.yml` exclude list misses `notes/**` and `.hallmark/**` — the personal skill zip `notes/dx5536-custom-webdesign.zip` is tracked in git and would be uploaded to the public host. Add both excludes; suggest the owner removes the zip from git.
2. [ ] Search is slow on desktop: 0.3–0.5 s per keystroke, language switch 0.76 s (every rebuild re-measures every page). Debounce `#q` input (~200 ms) and cache `measureH(html)` results in a Map (clear it on `document.fonts.ready`).
3. [ ] Add a self-check after `buildPages()` on desktop: every page fits `PH_R`, no view has 4 or 14 dishes (console.assert, like the opening-hours check).
4. [ ] Merge duplicated CSS into one block per component (`.spread` ×6, `.page.left::after` ×4, `[data-theme=light] .book-nav` ×4, `.top .wrap` ×3, `.order-tip` ×2). Prove "no visual change" with a computed-style snapshot of all elements in both themes before/after.
5. [ ] Text gutter 12.5 px on narrow desktop windows with a classic scrollbar: `css/style.css` line ~742 `:root{--wrap:calc(100vw - 2.5rem)}` → use `calc(100% - 2.5rem)` on `.wrap` / `.hero` instead of `100vw`.
6. [ ] Dead code: `pageHTML` `side` parameter (always 'left'), `.page.right` / `.page.mid` / desktop `.page.left::after` rules.

## Open: critique (30/40)
1. [ ] **P1** Page arrows: attach them to the scroll's left/right edges (JS sets CSS vars from `book.getBoundingClientRect()` on render/resize) instead of the screen edges; make the category bar `#cats` sticky under the header while the menu is on screen (phone + desktop; needs a background) and adjust the `turnTo` scroll offset by its height.
2. [ ] **P2** Feng shui per view (see decisions): replace the per-page rule in `buildPages()` (early close at 3 + per-page repair loop) with a per-view rule: greedy-fill pages, then choose a split of the category's pages into views (≤ pvMax pages each, fewest views first) whose dish totals are not 4/14; if none, move single dishes between neighbouring pages (keep fit) and retry; last resort split a page. Then remove the "share free height" CSS if pages fill again.
3. [ ] **P2** Nav names: "Gerichte" vs "Speisekarte" confuse; "Anfahrt" hides the hours. Proposal: nav "Beliebte Gerichte" / "Favourites" and "Zeiten & Anfahrt" / "Hours & directions" (check the desktop header still fits at 1181–1366 px).
4. [ ] **P2** Open/closed status on desktop: `.top .status` is hidden ≥ 1181 px (`css/style.css` ~564). Show it in the desktop header (check fit at 1366 px).
5. [ ] **P3** Polish: status/lunch texts use " · " which renders as "Geschlossen ·öffnet" → use a comma ("Geschlossen, öffnet morgen 11:30", "Heute kein Mittagstisch, wieder …"); carousel "Nr." → `T('Nr.', 'No.')` (main.js ~415); legal body text 17 px; lunch card button secondary style when `.off`; "order tip" under Gut zu wissen looks orphaned (give it a rule line / align with the boxes).

## Afterwards
- [ ] Regression walk (desktop 1920×919 and 1366×768, phone 375): every view equal height, no overflow, no overlapping row boxes, no view with 4/14 dishes, folios on one line, contents rows full width, console clean. In a hidden preview pane shim `requestAnimationFrame` (`cb(performance.now()+1e6)`) and `Element.prototype.animate` for the walk.
- [ ] Update DESIGN.md §12 (feng shui per view, arrows at the scroll edges, sticky category bar).
- [ ] Commit message for the owner.

## Still waiting for the owner
- Datenschutz: "Stand" date, hosting company + address, log retention (after the host is ordered).
- "Mini-Frühlingsrollen (4 Stk.)" in the lunch card: real portion size, owner decides.
- Domain → absolute `og:image`, `<link rel="canonical">`, `sitemap.xml`.
- Exact Google profile link for `googleReviews` in `js/site-config.js`.
