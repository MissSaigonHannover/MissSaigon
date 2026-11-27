# Popup kit (v1)

A notice pop-up (holidays, closures, events) that a non-technical site owner switches on and off by
editing **one plain text file**. No build step, no dependencies, no cookies, works on any static host.

| File | Same on every site? | What |
|---|---|---|
| `popup.js` | yes | Reads the text file, decides by date if the pop-up is on, renders the safe markup, shows a `<dialog>` once per visit |
| `popup.css` | yes | Look of the pop-up – every colour/font/size is a CSS variable |
| `editor.html` | yes | Owner's editor: settings fields, formatting buttons, live preview (same JS/CSS as the site), save/copy, DE / EN / VI interface |
| `theme.css` | **no** | Fonts and colours for this site (overrides the `--pp-*` variables) |
| `popup.test.js` | yes | `node popup/popup.test.js` – parser and safety checks |
| `../popup.txt` | **no** | The owner's file (instructions inside, in German, English and Vietnamese) |

## Add it to another website
1. Copy the `popup/` folder and `popup.txt` to the site root.
2. Edit `theme.css`: fonts (`--pp-title-font`, `--pp-body-font`), colours (`--pp-title-color`, `--pp-button-bg`, `--pp-border`, …).
3. In the page `<head>`: `<link rel="stylesheet" href="popup/popup.css">` and `<link rel="stylesheet" href="popup/theme.css">`.
4. Before `</body>`: `<script src="popup/popup.js" data-src="popup.txt" defer></script>`
   – optional `data-stamp="告"` (round seal above the title), `data-tz="Europe/Berlin"`, `data-delay="900"`.
5. Optional: a link that reopens it, hidden until a pop-up is active: `<a href="#" data-popup-open hidden>Hinweis</a>`.
6. Bilingual sites: the script uses the `Text EN:` / `Titel EN:` parts when `<html lang>` starts with `en`
   and re-renders when the language attribute changes.
7. Privacy: it stores only "already seen" in `sessionStorage` (cleared when the tab closes) – mention it in the privacy policy.

## Owner's file format
```
Popup: ja            (ja / nein, yes / no, có / không, [x] / [ ])
Von: 24.12.2026      (optional, DD.MM.YYYY or YYYY-MM-DD)
Bis: 26.12.2026      (optional, inclusive)
Wiederholen: einmal pro Besuch   (or: jedes Mal)
Geschlossen: ja      (optional: the business is closed Von–Bis; see below)
Titel: …             Titel EN: …        Knopf: …  (button text, optional)
Text:
…                    (markup below)
Text EN:
…
```
Markup: `**bold**` / `<b>`, `*italic*` / `<i>`, `__underline__` / `<u>`, `<groß>`, `<klein>`, `<mitte>`,
`<rot> <gold> <grün> <blau> <grau> <schwarz>` (English names work too) or `<#rrggbb>…</#>`,
`[text](https://…)`, `[text](tel:…)`, `[text](mailto:…)`, lines starting with `- ` = list, blank line = new paragraph.
Everything else is escaped – the owner cannot inject HTML or scripts.

## Closure days
`Geschlossen: ja` plus Von/Bis makes `popup.js` fire `document` event `popup:closed` with
`detail = { from, until }` (YYYY-MM-DD, inclusive) – even when `Popup: nein`. The site can listen and mark
those days closed (Miss Saigon: `js/main.js` adds them to `closedDates`, so status, hours table and lunch card agree).

## Editor templates
`editor.html` has nine templates (holiday, public holiday, changed hours, ventilation cleaning,
renovation, closed at short notice, takeaway only, new menu, event). Placeholders `TT.MM.`, `DD.MM.`, `HH:MM`
are flagged until replaced. Edit the `TEMPLATES` array in `editor.html` per site.

## Notes
- The file is fetched with `cache: no-store`, so changes show at once (no `?v=` bump needed).
- Opened from `file://` the fetch fails and simply no pop-up appears.
- Dates are compared in the site's time zone (`data-tz`), "Bis" is inclusive.
