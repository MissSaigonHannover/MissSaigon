# Miss Saigon – Design System

The website follows the restaurant's printed menu flyer: deep red and gold, cream paper, the
lattice corner, soft Art-Nouveau serif headings (Fraunces). Chinese flair (国风 / 新中式) is a finishing layer, never the
subject. **The food is the hero.**

How the site is built and run: see [PROJECT.md](PROJECT.md). Owner facts: [RESTAURANT_INFO.md](RESTAURANT_INFO.md).

---

## 1. Principles

1. **Food first.** Real dish photos carry every section. Decoration supports them.
2. **The flyer is the source of truth** for colours, the corner ornament and fonts
   (`D:\SAI shiet\Miss Saigon\MissSaigon_PDFPrint\`).
3. **Chinese elements are quiet.** Seals, ink-wash and calligraphy sit at low contrast in
   margins and corners. Nothing decorative competes with a dish or a price.
4. **AI-generated imagery is atmosphere only** (owner's rule). Gemini ink-wash elements are
   faint, in the background, never the focus, never a dish, never at full opacity – a visitor
   should not consciously notice them. Natural order is kept: **sky, mountains, birds high –
   lake, water, boats low.**
5. **Plain words, no invented facts.** No reviews, awards, history, "chef's pick" or prices
   that are not in the flyer or RESTAURANT_INFO.md.
6. **Readable in both modes.** Every state (hover, selected, active) is checked in light and dark.

## 2. Colour

Two modes. **Dark = red page** (the flyer). **Light = beige paper.** The visitor's system setting
decides until they press the sun/moon button in the header; the choice is stored (`ms-theme`).
The footer, the menu scroll's silk mount and its rods stay dark red in both modes.

| Token | Dark (default) | Light | Role |
|---|---|---|---|
| page background | `--red-mid` → `--red-deep` gradient + grain | `--paper` + paper tile | |
| `--on-red` | `#fbe8cf` | `#2a1d18` (ink) | Main text on the page |
| `--on-red-soft` | `#e8c3a6` | `#5e4b41` | Secondary text on the page |
| `--gold` | `#f0c34a` | `#b3191c` (red) | Headings, buttons, borders, active states on the page |
| `--gold-soft` | `#f8de97` | `#8e1316` | Hover of gold buttons |

Fixed colours (both modes):

| Token | Value | Role |
|---|---|---|
| `--red` | `#b3191c` | Accent on paper: dish numbers, seals, titles, add-on prices, page corners |
| `--red-deep` / `--red-mid` | `#6f0b0e` / `#951316` | Dark backgrounds, footer (`#3a0607`) |
| `--gold-deep` | `#c9921a` | Thin rules and frames on paper (never text: too little contrast) |
| `--cream` / `--paper` / `--paper-2` | `#fbf3e3` / `#f9f0dd` / `#f1e2c4` | Cards, menu pages; `#eedfc0` light-mode header |
| `--ink` / `--ink-soft` | `#2a1d18` / `#5e4b41` | Text on paper (7.2:1 on paper) |
| `--jade` | `#2f6d55` | Rare accent |

Rules:
- Small gold text only on the darker reds (`#951316`, `#6f0b0e`), never on `#b3191c` (4.1:1).
- Dark mode: small red details on the red page (dish no. badge, hero seal) turn **gold with dark-red text** – never red on red.
- Selected / active controls in light mode: red background **and white text**
  (`[data-theme=light] … {color:#fff}`); unselected chips keep ink text.
- Hover colour on the page = `var(--gold)` (gold on red, red on paper) – never cream.

## 3. Typography

Latin text uses exactly two fonts. **No other Latin font.** (Benguiat from the flyer was replaced by Fraunces on 2026-11-27 – licence.)

| Font | Use | File / source |
|---|---|---|
| **Fraunces** (`--serif`) | Headings, dish names, prices, numbers | `assets/fonts/fraunces-*.woff2` (Google Fonts, SIL OFL – `Fraunces-OFL.txt`), self-hosted. Axes `SOFT 100`, `WONK 1`, one weight **600** (set on `html`). Replaces the flyer's Benguiat, which had no web licence; closest free match in shape (soft Art-Nouveau, large x-height) |
| **Book Antiqua** (`--sans`) | Body text, buttons, labels | Not embedded (Monotype licence); falls back to Palatino Linotype / Palatino |
| **Miss Saigon Brush** | **Chinese characters only** – seals, cover column, page numbers, hero seal, lantern 福, pop-up stamp 告 | `assets/fonts/MissSaigonBrush.woff` – the site's own font: 58 traditional characters drawn by Gemini in one brush hand, traced to outlines (`tools/`). `unicode-range` CJK only |
| LXGW WenKai TC | Fallback for a Chinese character not yet in Miss Saigon Brush | `assets/fonts/LXGWWenKaiTC-zh.woff` (only downloads if needed) |

- Chinese is always **traditional** (西貢小姐, 菜譜, 脆皮鴨 …) to match the restaurant name.
  Zhi Mang Xing / Ma Shan Zheng were rejected: simplified only.
- Vietnamese **ở** (Phở) is in Fraunces (Vietnamese subset); Book Antiqua lacks it → Palatino Linotype.
- Small-caps labels: Book Antiqua 700, at least `.85rem`, letter-spacing `.06–.12em`, uppercase.
- **Readable for older guests**: body 17px; dish descriptions, notes and small print at least
  16–17px; nothing a guest must read below 14px; tap targets ≥ 40px (44px for the main ones).

## 4. Shape, spacing, texture

- Buttons, chips, inputs, toggles, tabs: radius **4px** (square like the flyer – no pills).
- Cards (panels, notice, lightbox): radius **20px**. Menu pages: square (scroll paper).
- Content width `--wrap` = `min(1180px, 92vw)`. Section padding `6.5rem` desktop / `4.5rem` phone.
- **Paper**: `assets/paper/paper-tile.jpg` – fine fibres of the owner's scan #03, blotches filtered
  out, mirror-tiled 1000 px, drawn at **500 px and repeated – never stretched (`cover` made it look
  like drywall)**. `paper-tile-dark.jpg` for the light-mode header.
- **Grain** on the red background: `grain-soft.jpg` mixed in with `background-blend-mode: soft-light`
  (never a full-screen blend overlay – it made animations stutter). No grain in light mode.

## 5. Ornament

- **Lattice corner**: the exact vector from the flyer PDF (page 1, top-left of panel 1),
  inlined as SVG in `--fret` (gold, on panels) and `.page::before/::after` (red, on menu pages).
  Panels and a single phone page: top-left + bottom-right. **Two-page spread**: the corners sit at
  the four outer corners – left page top-left + bottom-left, right page mirrored top-right +
  bottom-right (owner, 2026-11-27: the two bottom corners used to collide at the spine). Content keeps ≥ 3.6rem padding on the corner side.
- **Gold divider** `.orn`: two fading hairlines and a small diamond, under each category heading.
- **Seal** `.seal-c`: red square, cream brush characters. 2–3 characters in one column; 4 as
  2×2 read from the right column (`午市 / 套餐`).
- **Ink-wash elements** (Gemini, cut out from white, `assets/otherImages/ink-*.webp`):

| Element | Where | Strength |
|---|---|---|
| Mountains (`ink-mountains-veil`) | One landscape across the **two-page spread** (left page shows left half, right page right half), fading downwards; full width on phones | ~24 % baked in |
| Pavilion on cliff | Top-right of the menu cover page | 28 % |
| Plum branch (mirrored) | Grows in from the right edge of the opening-hours card | 34 % |
| Lake & boat | Bottom edge of the hours/directions section; bottom of a blank menu page | 10–16 % / 28 % |

  Prompt pattern (gemini.google.com): *"[element]. Traditional Chinese ink wash painting on pure
  white paper, soft foggy gradients, isolated on plain pure white background, lots of empty space.
  No text, no seal, no signature, no border."* Never ask for transparency (fake checkerboard).

## 6. Components

| Component | Notes |
|---|---|
| Header | Sticky, solid with a gold hairline. Dark: red. Light: own darker paper band + gold bottom edge. Open-now status as plain text (Hannover time), nav in small caps with a 1 px underline, sun/moon toggle, DE/EN |
| Hero | **Style A 留白** (chosen 2026-11-27, `design/direction-approved.md`): brush column 西貢小姐 + seal 菜譜 · title, small-caps subtitle, lead, two buttons, facts row (hours, lunch from 6,00 €, address) · dish crossfading every 7 s (42, V1, V5B, 39A, 70B) with a plain caption (name, price, no.). No lanterns, no text shadow, no italic. Phone: dish first, brush row, then copy |
| Chapter rail | Desktop ≥ 1321 px: fixed right, gold hairline, one brush mark per section 首 午 菜 訪, current one filled gold |
| Thumb bar | Phone ≤ 760 px, portrait only (landscape is too short): fixed bottom bar Anrufen / Speisekarte / Anfahrt, 56 px high, first one filled |
| Lunch band | Gold double border + lattice corners, "ab 6,00 €", live countdown during lunch |
| Dish rail | Square 900 px transparent plates on the owner's **ink splash** (`ink-splash.webp` as a mask, tinted, turned 0/120/240° so neighbours differ); hidden scrollbar, ← → buttons |
| **Menu scroll** | Wooden rods (round shading over an SVG wood-grain texture running along the rod) with gold caps, red silk mount. Desktop: handscroll, 2 pages. Phone: hanging scroll, 1 page. Cover = contents + vertical 西貢小姐 · 菜譜 · 請慢用 (horizontal row on phones) |
| Category page | Seal + title + other-language subtitle (small caps) + gold divider + note + photo card + add-ons box + dish rows; page number 第X頁 + digit |
| Photo card `.feat` | First dish with a photo per category; double gold frame, cut corners, ink splash behind the plate |
| Add-ons box `.extras` | Red border, one line per extra, `+x,xx €` in red Fraunces |
| Dish row | Number · name + tag icons + photo thumb · price; description below. **Hover/focus: light red tint + 3px red bar left.** Phone: number above name |
| Search + filters | Search field, chips (Vegetarisch, Tofu, Garnelen, Scharf, Mit Foto), category bar with faded edges |
| Panels | Cream paper, lattice corner: opening hours (today highlighted), phone, address (map loads only on click) |
| Notice pop-up | Popup kit (`popup/`): cream paper card, gold border, red seal 告, title in Fraunces red, body in Book Antiqua, red button; once per visit while active (owner file `popup.txt`) |
| Gut zu wissen | Three boxes under the hero: pre-order by phone (10–15 min), no delivery, cash only. Two-tone line icons (lines in text colour, details in gold/red): phone + sound waves (Lucide), crossed-out delivery scooter and cash-over-hand with € (redrawn after Magnific / Flaticon, credited in the Impressum). Each moves once when the strip appears and on hover: ring, ride-in + strike, notes drop + € pulse |
| Lunch card | Title + today's state; Wann / Preis / Inklusive blocks; greyed (not see-through) on days without lunch |
| Icons | Line icons only, round caps, never filled shapes. Lucide (ISC) where it has one; anything taken from Flaticon must be credited in the Impressum |

## 7. Motion

- Easing `--ease` = `cubic-bezier(.22,1,.36,1)`. No bounce / elastic.
- Reveal (owner, 2026-11-29): a soft 6px blur comes into focus with a fade, .7s, like ink settling into paper. No rise, no slide.
- **Menu scroll**: unrolls on first view (left→right desktop 1.6s, top→bottom phone 1.3s).
  Page turn = roll up (in-out `cubic-bezier(.65,0,.35,1)`, .65s desktop / .56s phone), 90 ms pause,
  unroll with the new page (1.05s / .9s). Never a paper slide or 3D flip. During the roll the
  book's drop-shadow is switched off (`.book.rolling`). After a turn the page scrolls to the top
  of the scroll. Swipe left/right on phones; arrow keys; ← → buttons.
- Hero dishes: every 7 s the next plate **seeps in like ink in water** (soft round mask widening from the centre, 3.4 s) while the old one fades. No turn, no rotation; the breathing is scale only. Paused when the tab is hidden.
- **Ink ripple** on click (`js/ink-ripple.js`): **one** faint ring, widens slowly (2.8 s) but is gone after 1.5 s, ink on paper / mist on red, peak ≈ 10 % opacity. Never stronger. Off with reduced motion.
- Title **MISS SAIGON** (always capitals) arrives like a brush stroke, left to right (1.6 s); then the 菜譜 seal is stamped hard (scale 1.9 → 1, tilted −3°) and one ring of ink spreads from it.
- Menu on phones: one long page per category (scrolling, no splitting); unroll .8 s, page roll .42 / .65 s.
- Light/dark switch: the new theme spreads from the sun/moon button with a soft ink edge (View Transitions, 1.1 s); instant where unsupported.
- Back-to-top button (square, gold border) appears once the hero is out of view; on phones above the thumb bar.
- `prefers-reduced-motion`: all of the above off; menu shows instantly.

## 8. Do / Don't

**Do**: real photos, flyer colours, lattice corner (mirrored on right pages), quiet seals,
bilingual headings, square-ish buttons, repeating paper tile, faint ink-wash in natural order,
traditional Chinese in Miss Saigon Brush, check both modes.

**Don't** (these made earlier versions look AI-made or broke): eyebrow + italic gold word +
brush stroke on every heading, pill buttons, falling petals, giant faded characters behind
sections, pulsing dots, invented maps, marketing slogans, stretched paper,
full-screen blend layers, any other Latin font, simplified Chinese, AI images a visitor would
notice, ink elements cut off at random edges or over the food, cream/white hover text on paper.

## 9. Feng shui (owner, 2026-11-27)

- **Numbers**: never show 4 of anything or 14 (四 sounds like 死; 十四 like "certain death").
  Counts on the page: nav 5, chapter rail 5 (西 午 品 菜 時 – only characters that exist in Miss Saigon Brush), hero dishes 5, featured dishes 15
  (5 / 3 / 3 per view), filter chips 7 (vegetarian, tofu, shrimps, chicken, duck, spicy, with photo), "Gut zu wissen" 3, lunch facts 3, thumb bar 3. Check any new
  list against this rule. Prices and dish numbers are facts and are never changed for this.
- **Five elements**: Fire (red) leads – it suits a kitchen and fame. Earth (cream paper, gold) is fed
  by Fire and steadies it. Metal (gold lines, round plates) for clarity. Wood (jade green of the
  vegetarian marks, plum branch) feeds Fire – keep these small touches. Water (dark ink, lake & boat)
  puts out Fire – only faint, low on the page.
- **Yin / yang**: light paper (yin) and red (yang) modes; both complete, neither an afterthought.
- **Qi flow**: one clear path from the hero (bright, open "entrance") to info, lunch, dishes, menu,
  visit. No clutter, nothing blocks the main buttons; ornaments stay in corners and margins.

## 10. Accessibility (WCAG 2.1 AA, audited 2026-11-27)

- Anything that moves on its own for more than 5 s needs a pause: the hero has a pause/play button
  (stops the dish change and the breathing). "Reduce motion" turns all of it off.
- Never remove a focus ring without a visible replacement (`:focus-visible` outline, 3px, `--gold`).
- Live regions only for real changes: page turns (`#pageInfo`), search results (`#searchStatus`).
  Never for the minute-by-minute lunch countdown.
- Text in the other language gets `lang` (English subtitles in German mode and the reverse); Chinese is
  `lang="zh"` and decorative (`aria-hidden`).
- Tables use row/column headers; custom areas with a label get a role (`#book` = region).
- Check 320 px width (400% zoom), 640 px (200%) and the text-spacing test after layout changes.
- BFSG most likely does not apply (information only, no online contracts); WCAG AA is kept anyway.
- Dark Reader add-on: the head script detects it, switches to our own dark theme (unless the visitor chose
  one) and adds `<meta name="darkreader-lock">` so the add-on steps aside. Without this, its recolouring
  pushed 32 text elements below AA (tested with the Dark Reader 4.9.135 engine).

## 11. Scroll details (2026-11-27)

- **Mount (裱)**: red silk with the qibao pattern (interlocking circles, gold at ~16 %) around the paper –
  44 / 36 px on desktop, 22 / 16 px on phones – and a thin double gold line where paper meets silk.
  Pages keep only 3.4–3.8 rem inside (corners 46 px), the rest of the margin is the mount.
- **Pairing**: on the two-page spread, a category with an even number of pages starts on a left page
  (a blank page fills in), so its pages face each other.
- **Tassels (流苏)**: phones only, hanging from both ends of the lower rod, swaying ±4° (off with reduced motion).
- **Options in a dish** ("a. … b. … c. …") show as lettered badges (V7 Sommerrollen).
- **Arrows**: Lucide arrow-left / arrow-right, nudge 3 px on hover. Hero caption sits under the plate, never on it.
- Miss Saigon Brush glyphs are centred in their em box (`tools/center_glyphs.py`, also run by `build_font.py`).

## 12. Desktop menu: horizontal handscroll (2026-11-28)
- **Fixed page size**: 34 × 39.5 rem, dense rows (about five dishes a page). Page breaks never change with window size or browser zoom, so text being read never jumps away.
- **One category per view**, 1–3 pages wide (the scroll unrolls as wide as the category needs). A long category is shared evenly over several views; the heading appears once across the view, dish columns are split by a free-standing rule. Owner exception (2026-11-29): Salat may share a view with the end of Veg. Wok-Gemüse when that saves a view (`JOIN` in `js/main.js`, desktop only); each keeps its own heading and the category bar "Salat" still jumps to it.
- **Category names**: the page heading spells the name out (`deFull`, "Vegetarisches Wok-Gemüse mit Reis"); contents and category bar keep the short one ("Veg. Wok-Gemüse mit Reis").
- **Opening spread**: the contents alone, two columns, brush title 西貢小姐.
- **Fit**: at 1920 × 1080, 100 % zoom (Firefox with toolbars, ~920 px tall) the whole scroll and its arrows fit on screen. A narrower window shrinks the book (CSS zoom); browser zoom is left alone, so zoomed text really grows and the book scrolls sideways in its frame instead of re-arranging. Only crossing to the phone layout (≤ 980 px) re-paginates.
- **Same height every view**; folios on one line 1 rem above the page edge; page numbers are plain 1, 2, 3, 4 … as "Seite 6" / "Page 6" in Ma Shan Zheng (local 3 KB subset).
- **Feng shui per view** (owner, 2026-11-28): no view shows 4 or 14 dishes (a photo card counts, "+" add-on rows do not); page numbers stay plain. Pages are filled greedily, then the category's pages are grouped into views (≤ 3 pages, fewest views first, then the most even); if no grouping works, single dishes move between neighbouring pages; splitting a page is the last resort. Owner exception (2026-11-29): Glass Noodles (76–76C) and Shrimps (55–58) each stay on one page with 4 dishes until they get a photo card (`FS_OK4` in `js/main.js`; with a photo they show 5, then remove them from the set). A console self-check after every desktop build asserts this and that every page fits. Phones show each category as one long page and are not checked.
- **Page arrows** (owner, 2026-11-29): in one rounded bar under the scroll (prev · "Seite x–y von n" · next), sticky to the screen bottom while the menu is on screen; the bar keeps the same 8 px space around the round buttons. Not at the screen sides.
- **Food icons**: order is fixed – vegetarian, soup / noodles, ingredients (egg, tofu, chicken, duck, shrimps), spicy. All icons share one drawn height (tight square viewBox per symbol). The photo card shows the same icons as a row. Dishes with lettered options (V7) show only the shared icons in the title; each option badge (A/B/C) carries its own ingredient icon. Add-on boxes show the ingredient icon too; those do not count for the filters.
- **Text breaks** (owner rule): in a text of more than one sentence each sentence is one unit (`.snt`, inline-block), so a long text breaks after a full stop, never with the next sentence's first word left at the line end; abbreviations ("inkl. MwSt.") are not sentence ends. All paragraphs and headings use `text-wrap: pretty`.
- **Bottom bar** (Anrufen / Speisekarte / Anfahrt): phones and portrait tablets up to 980 px.
- **Filter chips** stay on one line and scroll sideways up to 980 px (no chip alone on a second row).
- **Section reveal**: a soft blur comes into focus (ink settling into paper), no slide-up; off with reduced motion.
- **Two-size dishes** (soups, Phở): "Klein / Groß" heading and both prices centred in the same columns.
- **Category bar** (`.cats-bar`) sticks under the header while the menu section is on screen (phone and desktop), full window width, header background; a page turn scrolls the scroll's top to just under it and centres the active category in the bar. On desktop, when the categories do not all fit, round Lucide chevron buttons sit at both ends (disabled at the ends).
- **While the scroll is on screen** the chapter rail and the to-top button fade out (the menu's own pager leads); the desktop pager shows only then.
- **Page numbers**: the phone contents lists categories without page numbers (pages differ between phone and desktop; guests order by dish number). The nav item for the dish rail is "Unsere Gerichte / Our dishes", the same as its heading ("Beliebte" would be an unproven claim).
- **Dish numbers** are framed red badges; under "Gut zu wissen" a line asks guests to give the number when ordering (centred, under a gold rule as wide as the boxes).
- **Header** (2026-11-29): nav "Gut zu wissen · Mittagstisch · Unsere Gerichte · Speisekarte · Zeiten & Anfahrt"; on desktop the header row is wider than the text column (up to 1640 px). The burger takes over at ≤ 1300 px (the nav needs ~1250 px); the open/closed status shows in the header from 1520 px (and beside the burger on 861–1300 px, in a second row on phones); the hero always shows it.
- **Rolling**: one requestAnimationFrame value drives the paper clip and the rod (CSS variable `--shut`); the clip reaches past the paper so the shadow stays; between views of different width the rolled-up scroll glides to its new place.
