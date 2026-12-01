# Alameda County Fair — Student Awards Lookup 🎡

Parents scan a QR code at the fair, type in a student's **last name** (plus optional first initial and grade), see all matching students, tap their student, and view **all the photos and placings that student won**.

No app to install, no login. Works on any phone browser. No server needed — it's a static site hosted free on GitHub Pages, reading live from a Google Spreadsheet.

![Flow](https://img.shields.io/badge/Flow-QR%20Code%20→%20Search%20→%20Student%20→%20Photos-blue)

---

## How it works

```
QR Code  →  Search page  →  Google Sheet (live data)  →  Matching students  →  Award photo gallery
```

1. Parent scans the QR code posted at the exhibit hall
2. Enters **Last Name** (required), **First Initial** and **Grade** (both optional, to narrow down common names like Smith)
3. App searches the Google Sheet and lists all matching students with their award counts
4. Parent taps their student → gallery of every award: photo, placing badge (1st / 2nd / Best of Show…), category, and project title. Tap any photo to enlarge it.

---

## Quick Start

### 1. Make your Google Spreadsheet

Create a Google Sheet with these columns in **row 1** (exact names, one row **per award** — a student with 3 awards gets 3 rows):

| Column | Required | Example |
|---|---|---|
| `StudentID` | Recommended | `1001` |
| `FirstName` | Yes | `Jordan` |
| `LastName` | Yes | `Smith` |
| `Grade` | Yes | `5` |
| `School` | Optional | `Example Elementary` |
| `Category` | Yes | `Photography` |
| `ProjectTitle` | Yes | `Sunset Over the Bay` |
| `Placing` | Yes | `1st Place` |
| `AwardTitle` | Optional | `Blue Ribbon` |
| `ImageURL` | Yes | Google Drive link or any image URL |

A template is in [`data/sample-spreadsheet.csv`](data/sample-spreadsheet.csv) — import it into Google Sheets via File → Import to get the headers right.

**Photos:** Upload award photos to Google Drive, right-click each → Share → "Anyone with the link" → copy the link into `ImageURL`. The app automatically converts Drive links to direct images. Regular `https://` image URLs also work.

**Share the sheet:** Share → "Anyone with the link" → **Viewer**. The app reads it live — update the sheet and the app updates, no redeploy needed.

### 2. Connect the sheet to the app

Open [`config.js`](config.js) and paste your Sheet ID (the long code in your sheet URL):

```
docs.google.com/spreadsheets/d/  <-- THIS PART -->  /edit
```

```js
SHEET_ID: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
SHEET_NAME: "Sheet1", // your tab name
```

Leave `SHEET_ID` blank to run in demo mode with sample students (try searching **Smith**).

### 3. Turn on GitHub Pages

In this repo: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.**

Your site will be live at:

```
https://alexeymoulioukov.github.io/alameda-county-fair-awards/
```

### 4. Make the QR code

1. Copy your GitHub Pages URL above
2. Go to any free QR generator (e.g. qr-code-generator.com or Chrome: right-click page → Create QR code)
3. Print it big on signs at the exhibit hall: *"Find Your Student's Awards — Scan Me! 🎡🏆"*

---

## Project structure

```
├── index.html          # Search + results + gallery (single page)
├── styles.css          # Mobile-first fair styling
├── app.js              # Sheet loading, search, grouping, gallery, lightbox
├── config.js           # ← The only file you normally edit (Sheet ID)
└── data/
    ├── sample.json             # Demo data (used when SHEET_ID is blank)
    └── sample-spreadsheet.csv  # Import template for Google Sheets
```

## Notes & tips for fair day

- **Test before the fair** with real last names, including a common one, to see the first-initial / grade filters work.
- **Duplicate names:** `StudentID` keeps two "Jordan Smith, Grade 5" students separate. Without it, the app groups by name + grade + school.
- **Privacy:** Only a last-name search is exposed in the UI, but the underlying sheet is viewable by anyone with the link (that's how a no-login public lookup works). Don't put anything in the sheet beyond names, grades, schools, awards, and photos you intend to display.
- **Fair Wi-Fi:** The app loads the sheet once and searches on the phone, so repeat searches are instant.
- **Updating results live:** Just edit the Google Sheet during the fair — new awards appear on the next page load.

## License

MIT — free to reuse for other fairs, schools, and shows.
