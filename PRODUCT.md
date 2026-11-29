# Miss Saigon – Product

Durable product facts for design work (impeccable `init`). Design rules live in
[DESIGN.md](DESIGN.md); build, files and tasks in [PROJECT.md](PROJECT.md).

## Platform

web

Static HTML/CSS/JS, no build step. Hosted at netcup GmbH (Apache), deployed from GitHub over FTPS.

## Product

Information-only website for **Miss Saigon**, Asian restaurant (Vietnamese, Thai, Chinese-style
wok and duck dishes), Grazer Str. 2, 30519 Hannover-Döhren.

- **Users**: locals and passers-by in Hannover-Döhren, mostly on phones, often deciding on the spot; many are older guests, so text must be large and plain.
- **Jobs**: see the menu with prices, check if it is open now, find the lunch deal, call to order,
  find the way (Döhrener Turm, Linie 1, 2 & 8).
- **Ordering**: by phone or at the counter, eat in or take away. Phone pre-orders are usually ready in 10–15 min. **No online ordering, no delivery, cash only** (no card payment).
- **Languages**: German first, English toggle.

## Constraints

- No invented facts: no reviews, awards, history, "recommended" labels or prices that are not in
  the flyer or RESTAURANT_INFO.md.
- GDPR: no cookies, no trackers, no third-party requests on load; Google Maps only after a click;
  Impressum and Datenschutz stay intact.
- Accessibility: WCAG AA contrast in both modes, full keyboard use, `prefers-reduced-motion`.
- Works offline / from the file system; no CDN fonts or scripts.

## Brand commitments

- Printed menu flyer is the source of truth: red/gold, cream paper, lattice corner, Fraunces (in place of Benguiat) + Book Antiqua; feng shui: no 4 / 14 counts.
- Chinese only in the site's own Miss Saigon Brush font, traditional characters (西貢小姐).
- Real food photos are the hero; AI ink-wash images only as faint atmosphere.
