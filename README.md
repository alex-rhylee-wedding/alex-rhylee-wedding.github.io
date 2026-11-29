# Rhylee & Alex — Wedding website

Pure HTML/CSS/JS, no build step — works directly on GitHub Pages.

## Layout
```
index.html            Home: invitation-style flower frame, pattern strip, countdown
save-the-date/        The original save-the-date (form → video → envelope)
more/                 Save-the-date page 2 (countdown + engagement photo)
dress-code/           Tab pages, one folder each
food-menu/
drink-requests/
lodging/
directions/
our-story/            "Our Story": the save-the-date film in the flower frame
rsvp/                 RSVP form in the flower frame (js/rsvp.js)
registry/             Placeholder ("coming soon")
css/style.css         Original tokens, fonts, save-the-date styles (shared by every page)
css/site.css          Home page + tab page styles
css/menu.css          Top nav + FAQ drop-down (home), hamburger menu (other pages)
js/menu.js            Builds the menu on every page  ← page list (MENU_ITEMS) lives here
js/home.js            Home date line + countdown     ← wedding date lives here
js/rsvp.js            RSVP form                      ← RSVP endpoint lives here
img/floral-frame.webp Flower frame behind the home page names
img/floral-strip.webp Pattern strip under the frame
js/drinks.js          Drink request form             ← form endpoint lives here
js/script.js          Save-the-date page logic (unchanged)
img/qr-code.png/.svg  QR code to the home page
```

## Add a new page
1. In `js/menu.js`, add a line to `MENU_ITEMS` — at the top level, or inside
   FAQ's `children` to put it in the drop-down, e.g.
   `{ label: "Schedule", path: "schedule/" },`
2. Copy the `dress-code/` folder, rename it to `schedule/`, and edit the
   title and content in its `index.html`.

The top nav on the home page and the menu on every other page update automatically.

## Fill in details
Each tab page has `<span class="tbd">Details coming soon</span>` markers and
`<!-- EDIT -->` comments where your content goes. On `directions/`, update the
venue address in the three places marked `VENUE`.

## Wedding date
Set in `js/home.js` (`WEDDING_DATE_ISO`) and `more/script.js` — keep them the same.

## Connect the drink request form
Until `DRINK_ENDPOINT` in `js/drinks.js` is set, requests are **not saved**.
Same approach as the save-the-date form: create a Google Sheet → Extensions →
Apps Script, paste:
```js
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Drink Requests")
    || SpreadsheetApp.getActiveSpreadsheet().insertSheet("Drink Requests");
  if (sheet.getLastRow() === 0) sheet.appendRow(["Timestamp", "Name", "Drink", "Notes"]);
  const p = e.parameter;
  sheet.appendRow([new Date(), p.name, p.drink, p.notes]);
  return ContentService.createTextOutput("ok");
}
```
Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
Paste the `/exec` URL into `DRINK_ENDPOINT`.

## Connect the RSVP form
Until `RSVP_ENDPOINT` in `js/rsvp.js` is set, the RSVP form **does not accept
RSVPs** — guests see "Online RSVPs aren't open just yet." To open it, use the
same Sheet (or a new one) → Extensions → Apps Script, add:
```js
function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("RSVPs") || ss.insertSheet("RSVPs");
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Timestamp", "Name", "Attending", "Drink", "Dietary", "Viewed dress code"]);
  }
  const p = e.parameter;
  sheet.appendRow([new Date(), p.name, p.attending, p.drink || "", p.dietary || "", p.dress_code_viewed || ""]);
  return ContentService.createTextOutput("ok");
}
```
Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
Paste the `/exec` URL into `RSVP_ENDPOINT`. (Each Apps Script project has one
`doPost`, so use a separate project for this if the drink form already has one.)

The save-the-date info form still posts to the `FORM_ENDPOINT` in `js/script.js`.

## Publishing
Upload everything (keeping the folder structure) to the
`alex-rhylee-wedding.github.io` repo, replacing the old files. Delete the old
root-level save-the-date content only if it's still there — the new `index.html`
replaces it.

Preview locally: double-click `index.html` (links switch to `index.html`
automatically when opened from disk).
