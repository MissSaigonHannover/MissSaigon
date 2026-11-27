/* ================================================================
   MISS SAIGON – SITE SETTINGS
   Edit the values between the quotes. Save. Reload the page.
   After uploading a change, raise the number in index.html:
   <script src="js/site-config.js?v=1">  ->  ?v=2, ?v=3 …
   so visitors' browsers fetch the new version instead of an old copy.
   ================================================================ */
window.SITE = {

  /* ---------- POP-UP NOTICE (Hinweis vom Inhaber) ----------
     show: true  = pop-up is on,  false = off.
     from / until: the pop-up only appears between these dates (YYYY-MM-DD).
     Leave from/until empty ("") to show it whenever show is true.
     CLOSED on those days? Also add each date to closedDates at the bottom,
     otherwise the header still says "Jetzt geöffnet".                      */
  notice: {
    show: false,
    from: "2026-12-24",
    until: "2026-12-27",
    titleDe: "Betriebsferien",
    textDe: "Vom 24.12. bis 26.12. bleibt unser Restaurant geschlossen. Ab dem 27.12. sind wir wieder wie gewohnt für Sie da. Wir wünschen frohe Feiertage!",
    titleEn: "Holiday closure",
    textEn: "Our restaurant is closed from 24 to 26 December. From 27 December we are open as usual. Happy holidays!"
  },

  /* ---------- CONTACT ---------- */
  phoneDisplay: "0511 – 98 45 76 82",
  phoneLink: "+4951198457682",
  street: "Grazer Str. 2",
  zipCity: "30519 Hannover",
  transitDe: "Haltestelle Döhrener Turm (Stadtbahn 1, 2 & 8)",
  transitEn: "Stop Döhrener Turm (tram lines 1, 2 & 8)",
  mapsQuery: "Miss Saigon, Grazer Str. 2, 30519 Hannover",

  /* ---------- OPENING HOURS ----------
     day 0 = Sunday ... 6 = Saturday. Times as "HH:MM".  */
  hours: [
    { day: 1, open: "11:30", close: "20:30" },
    { day: 2, open: "11:30", close: "20:30" },
    { day: 3, open: "11:30", close: "20:30" },
    { day: 4, open: "11:30", close: "20:30" },
    { day: 5, open: "11:30", close: "20:30" },
    { day: 6, open: "11:30", close: "20:30" },
    { day: 0, open: "11:30", close: "20:30" }
  ],
  takeawayOnlyFrom: "20:15",
  /* Lunch price also appears in the Google description: <meta name="description"> in index.html */
  lunch: { days: [1,2,3,4,5], from: "11:30", until: "15:00", priceFrom: "6,00" },

  /* Extra closed days (holidays etc.), format YYYY-MM-DD, e.g. ["2026-12-24", "2026-12-25", "2026-12-26"] */
  closedDates: []
};
