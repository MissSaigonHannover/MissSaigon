/* ================================================================
   MISS SAIGON – SITE SETTINGS
   Edit the values between the quotes. Save. Reload the page.
   After uploading a change, raise the number in index.html:
   <script src="js/site-config.js?v=1">  ->  ?v=2, ?v=3 …
   so visitors' browsers fetch the new version instead of an old copy.
   ================================================================ */
window.SITE = {

  /* POP-UP NOTICE: now in popup.txt (or open popup/editor.html) */

  /* ---------- CONTACT ---------- */
  phoneDisplay: "0511 – 98 45 76 82",
  phoneLink: "+4951198457682",
  street: "Grazer Str. 2",
  zipCity: "30519 Hannover",
  transitDe: "Haltestelle Döhrener Turm (Stadtbahn 1, 2 & 8)",
  transitEn: "Stop Döhrener Turm (tram lines 1, 2 & 8)",
  mapsQuery: "Miss Saigon, Grazer Str. 2, 30519 Hannover",
  /* Google reviews: paste the link of the Google profile here (Google Maps -> Teilen -> Link kopieren).
     Until then it opens a Google Maps search for the restaurant. */
  googleReviews: "https://www.google.com/maps/search/?api=1&query=Asiatische+Spezialit%C3%A4t+Miss+Saigon+D%C3%B6hren+Grazer+Str.+2+Hannover",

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
