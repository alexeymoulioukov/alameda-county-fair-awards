# Base44 Prompt — Alameda County Fair Student Awards Lookup

Copy everything between the lines below and paste it as a single prompt into Base44.

---

Build a complete, production-ready, mobile-first web application called **"Alameda County Fair — Student Awards Lookup"** for use at the Alameda County Fair in Pleasanton, California. This is a public-facing, no-login lookup tool that parents and family members will use on their phones at the fairgrounds after scanning a printed QR code posted in the exhibit hall. The entire user journey must be completable in under 30 seconds on a phone, on potentially slow fairgrounds Wi-Fi / cellular, with large tap targets, large readable text, and zero training required.

## 1. THE CORE PROBLEM AND PURPOSE

At the fair, hundreds of students enter projects — photography, baking, fine art, LEGO/models, crafts, agriculture, textiles, science, and other categories — and win awards (1st Place, 2nd Place, 3rd Place, Best of Show, Blue Ribbon, Red Ribbon, Honorable Mention, etc.). Parents want to find their own child's winning entries and see the photos of those entries with their placings. Staff maintain all results in a single Google Spreadsheet (one row per award). This app reads that spreadsheet and lets a parent find exactly their student and no one else's confusing duplicates, then shows a beautiful gallery of every award that student won.

Do NOT build a generic directory, a browsable list of all students, a leaderboard, or a social app. Do NOT show all students on load. The app is a *targeted lookup*: search first, results second, one student's gallery third. That flow is the whole product.

## 2. USERS

- Primary: Parents / guardians / grandparents at the fair, on iOS and Android phones, all ages and tech skill levels, many using it one-handed while walking. Assume low tech confidence: no jargon, no accounts, no passwords, no app install, no email entry.
- Secondary: Fair staff / volunteers helping a parent at a help table, and an Admin (fair organizer) who maintains the data, configures the Google Sheet connection, and previews the app before the fair.

## 3. THE EXACT USER FLOW (TOP TO BOTTOM, IN ORDER)

### Step 0 — Arrival via QR code
- The parent scans a printed QR code. It opens this app's public home page URL directly in their phone browser. No interstitial, no login wall, no cookie banner blocking the form, no splash screen delay.
- The very first screen IS the search screen. Nothing above the search form except a compact header.

### Step 1 — Search screen (Home page, route: `/`)
Header (sticky, compact):
- Ferris wheel emoji or a simple fair icon (🎡) in a circle on the left.
- Title: "Alameda County Fair" in bold white text.
- Subtitle: "Student Awards Lookup • 2026"
- Header background: deep fair blue gradient (#0B3D6E to #145DA6) with a 4px gold (#FFB81C) bottom border. White text.

Below the header, one white card on a light gray-blue page background (#F4F7FB) containing:
- Heading inside the card: "Find Your Student's Awards 🏆" (21–22px, bold)
- One-line instruction in muted gray: "Enter the student's last name to see their winning entries and photos."
- A search form with exactly these fields, in this exact order, stacked vertically on mobile:
  1. **Last Name** — text input, REQUIRED. Label "Last Name *". Placeholder: "e.g. Smith". Autocomplete = family-name. Auto-capitalize the first letter. Trim whitespace. This is the only required field. If submitted empty, show an inline red error under the field: "Please enter a last name." and do not search.
  2. A two-column row on desktop / stacked on mobile containing:
     - **First Initial** — text input, OPTIONAL. Label "First Initial (optional)". Placeholder "e.g. J". Maximum length 1 character. Only letters allowed. Purpose: narrow down common last names.
     - **Grade** — dropdown/select, OPTIONAL. Label "Grade (optional)". First option: "Any grade". Then exactly: Pre-K, K, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12.
- One full-width primary button at the bottom of the form: "Search Awards". Deep blue background (#0B3D6E), white bold text, minimum 52px tall, rounded corners (12px). While searching, the button shows a loading spinner and the text "Searching…" and is disabled to prevent double-submits.
- A small status line under the button for loading / error messages (e.g. "Loading awards…").

Important search behavior:
- Preload / fetch the awards data as soon as the page loads in the background, so that when the parent taps Search the results are near-instant. Show no blocking loader for this preload unless the search is tapped before loading finishes — in that case show "Loading awards…" until ready.
- Search is case-insensitive and whitespace-insensitive: "smith", "Smith", " SMITH " must all match "Smith".
- Last name match is an EXACT match (after normalizing case/whitespace), not a substring match — searching "Smith" must not return "Smithson". If no exact match is found, the empty state (below) should suggest checking spelling.
- If a First Initial is provided, only include students whose First Name starts with that letter (case-insensitive).
- If a Grade is selected (not "Any grade"), only include students whose Grade exactly equals the selected grade, after normalizing values like "Grade 5", "5th", and "5" to the same value where reasonably possible.
- All provided filters are combined with AND logic.

### Step 2 — Matching students list (same page, appears below the search card)
- After a successful search, smoothly scroll the results into view.
- Section heading: "1 matching student" or "N matching students" (correct singular/plural).
- Sub-instruction in muted gray: "Tap your student to see all their awards and photos."
- Render one tappable card/button per DISTINCT student (grouping rules in Section 5). Each student card shows, left to right:
  - Main line (bold, 17px): Full name — "Jordan Smith" (First Name + Last Name as in the sheet).
  - Second line (muted gray, smaller): "Grade 5 • Example Elementary" — include Grade if present, include School if present, separated by " • ". Omit missing parts cleanly with no stray separators.
  - Right side: a gold/yellow pill badge with a count: "2 awards" or "1 award" (correct singular/plural). Background #FFF4D6, text #7A5200, border #FFE08A, fully rounded.
- Cards are white, with a light border (#E2E8F0), 14px rounded corners, at least 64px tall, full width, with clear hover/tap feedback. The entire card is the tap target.
- Sort results alphabetically by Last Name, then First Name.
- Empty state: if zero students match, show a white card that says in bold "No matches found." and below it in muted gray: "Check the spelling of the last name, or try without the first initial / grade." Do NOT show any student data in this state. Keep the search form values intact so the parent can edit and retry.
- Error state: if the data source fails to load, show a clear, friendly error in the status area / a card: "We couldn't load the awards list right now. Please check your connection and try again." with a "Try Again" button that retries the fetch. Never show a blank screen or a raw technical error / stack trace.

### Step 3 — Student detail / awards gallery (route: `/student/:studentKey` or an in-app detail view that replaces the search view, with a working Back button)
- At the top: a text back button "← Back to results" in fair blue, bold. Tapping it returns to the search screen WITH the previous search values and results list still intact and scrolled to the results — the parent must not have to re-type anything.
- A white student header card containing:
  - Student full name as a heading (e.g. "Jordan Smith").
  - Muted meta line: "Grade 5 • Example Elementary" (same formatting rules as the list).
  - Summary line: "🏆 2 awards won at the fair" (correct singular/plural).
- Below it, the AWARDS GALLERY: a responsive grid of award cards — 1 column on small phones, 2 columns on larger screens / tablets / desktop.
- Each award card contains, top to bottom:
  1. **The award photo** at the top of the card, full card width, approximately 220px tall, object-fit: cover, with a light blue-gray placeholder background. Tapping/clicking the photo opens it in a full-screen lightbox (Section 4).
     - If the row has no image URL, or the image fails to load, replace the photo area with a centered trophy emoji (🏆) at large size on the same placeholder background — never a broken-image icon, never a blank card.
  2. **Placing badge**: a small rounded pill directly under the photo, showing the Placing text exactly as in the sheet (e.g. "1st Place", "Best of Show"). Color-code it: 1st Place / First / Grand Champion / Best of Show = gold background (#FFEF9F, dark gold text); 2nd Place / Second / Reserve = silver/gray background (#E5E7EB, dark gray text); 3rd Place / Third = bronze background (#FDE2C8, brown text); anything else = light blue background (#DBEAFE, dark blue text).
  3. **Project title** in bold (16px): the ProjectTitle from the sheet. If ProjectTitle is empty, fall back to the Category. If both are empty, use "Award".
  4. **Category** in muted gray (14px), shown only if both Category and ProjectTitle are present (to avoid duplicating the fallback).
  5. **Award title / ribbon** in muted gray (14px), shown only if present (e.g. "Blue Ribbon").
- Show ALL awards for that student — if a student won 5 awards, all 5 cards appear. No pagination needed for a single student; load them all.
- Below the gallery, no extra forms, no ads, no upsells. Just a simple centered footer: "Alameda County Fair — Congratulations to all our winners!"

### Step 4 — Photo lightbox
- Tapping any award photo opens a full-screen overlay: near-black background (rgba(0,0,0,0.92)), the photo centered, max 100% width and 78vh height, object-fit: contain, rounded corners.
- Under the photo, a white caption: "Placing — Project Title" (e.g. "1st Place — Sunset Over the Bay").
- A circular white close button (✕) fixed at the top-right corner, minimum 42×42px.
- Tapping the dark background outside the photo also closes the lightbox. Pressing Escape closes it on desktop. The lightbox must work with touch and be dismissible one-handed.

## 4. DATA SOURCE — GOOGLE SPREADSHEET (CRITICAL REQUIREMENT)

The data of record is a Google Spreadsheet maintained by fair staff. Do NOT hardcode student data into the app, and do NOT require staff to use an admin panel to re-type results that already exist in the sheet — the sheet is the source of truth, and editing the sheet must update the app on the next page load with no republishing or redeploying.

Spreadsheet structure — Row 1 is the header row, and there is ONE ROW PER AWARD (a student who won 3 awards has 3 rows, repeating their name/grade/school on each row):
- `StudentID` (recommended, stable unique ID per student, e.g. 1001 — used to distinguish two students with the same name, grade, and school)
- `FirstName` (required, e.g. Jordan)
- `LastName` (required, e.g. Smith)
- `Grade` (e.g. 5, K, Pre-K)
- `School` (optional, e.g. Example Elementary)
- `Category` (e.g. Photography, Baking, Fine Art)
- `ProjectTitle` (e.g. Sunset Over the Bay)
- `Placing` (e.g. 1st Place, 2nd Place, Best of Show)
- `AwardTitle` (optional, e.g. Blue Ribbon)
- `ImageURL` (a direct image URL, or a Google Drive share link — see image rules below)

Header matching must be flexible and tolerant: recognize common variants case-insensitively, including "Student ID" for StudentID, "First Name" for FirstName, "Last Name" for LastName, "Grade Level" for Grade, "School Name" for School, "Class" / "Division" / "Department" for Category, "Project" / "Entry Title" / "Title" for ProjectTitle, "Place" / "Award" / "Result" for Placing, "Ribbon" for AwardTitle, and "Image" / "Photo" / "Photo URL" / "Picture" for ImageURL. Ignore extra columns. Skip rows with an empty LastName.

Implementation requirements for the sheet connection:
- Provide an **Admin / Settings page (route: `/admin`)**, not linked from the public header (staff access it by URL), where an admin can: (1) paste a Google Sheet ID or a full Google Sheets URL (auto-extract the ID from the URL), (2) enter the sheet/tab name (default "Sheet1"), (3) enter the Fair Name, Fair Year, and Subtitle shown in the header, (4) click "Test Connection" which fetches the sheet and reports either "✓ Connected — N award rows found, M distinct students" or a specific, human-readable error (sheet not shared, tab not found, no data rows), and (5) Save. Store these settings in the app's database / settings entity so they persist and apply to all visitors.
- Fetch the sheet server-side or via its published JSON/CSV feed (the sheet will be shared as "Anyone with the link can view"). Cache the fetched rows in the app for at least a few minutes so 100 parents searching at once don't each trigger a separate sheet fetch, but provide a "Refresh Data Now" button on the Admin page that forces a fresh fetch.
- Also build a proper data model in the app's database mirroring the sheet, with two entities:
  - **Student**: studentKey (unique), studentId, firstName, lastName, grade, school.
  - **Award**: studentKey (link to Student), category, projectTitle, placing, awardTitle, imageUrl.
  - Plus a **Settings** entity (single record): sheetId, sheetName, fairName, fairSubtitle, fairYear, lastSyncAt, lastSyncRowCount.
  - An Admin "Sync from Google Sheet" action re-imports: it clears/rebuilds Students and Awards from the current sheet rows using the grouping rules below, and updates lastSyncAt / lastSyncRowCount. The public search reads from these synced entities (falling back to a direct sheet fetch if no sync has ever run).
- **Demo / sample data mode**: If no Sheet ID has been configured yet, the app must still work out of the box for demonstration and testing, preloaded with exactly this sample data — Student 1001: Jordan Smith, Grade 5, Example Elementary, with 2 awards: (Photography, "Sunset Over the Bay", 1st Place, Blue Ribbon, a sample photo) and (Baking, "Chocolate Chip Cookies", 2nd Place, Red Ribbon, a sample photo); Student 1002: Jamie Smith, Grade 8, Example Middle School, with 1 award: (Fine Art, "Mountain Watercolor", Best of Show, Best of Show, a sample photo); Student 1003: Alex Garcia, Grade 3, Example Elementary, with 1 award: (Lego / Models, "Rocket Ship", 1st Place, Blue Ribbon, a sample photo). Searching "Smith" in demo mode must return Jordan Smith and Jamie Smith as two separate students. In demo mode, show a small muted note in the public footer: "Demo mode — add your Google Sheet ID in Admin to go live."

Image URL rules:
- If ImageURL is a Google Drive share link in the form `drive.google.com/file/d/<FILE_ID>/view...`, automatically convert it to a directly displayable image URL using the Drive thumbnail endpoint (`https://drive.google.com/thumbnail?id=<FILE_ID>&sz=w1200`). Also handle Drive links containing `?id=<FILE_ID>`.
- If ImageURL is already a direct `https://` image URL, use it as-is.
- All gallery images must use lazy loading, and a failed image must gracefully fall back to the trophy placeholder described above (use an onError handler — never leave a broken image).

## 5. GROUPING / DE-DUPLICATION RULES (VERY IMPORTANT — GET THIS EXACTLY RIGHT)

The sheet has one row per award, so the app must group rows into distinct students for the results list:
- If a row has a StudentID, the studentKey is that ID — all rows with the same StudentID are the same student, even across categories.
- If StudentID is blank, the studentKey is the combination of LastName + FirstName + Grade + School (all normalized: trimmed, lowercased for comparison).
- The results list shows each distinct student exactly ONCE, with an award count equal to the number of rows grouped under them.
- The student detail page shows exactly the awards grouped under that student — no other student's awards, even if they share a last name.
- Two students with the same name but different StudentIDs (or different grade/school when no ID) must appear as two separate results cards so the parent can pick the right one using grade and school.

## 6. DESIGN AND STYLING SPEC

- Overall feel: cheerful, trustworthy, official county-fair look — clean and modern, NOT cluttered, NOT a carnival/clown aesthetic. Lots of white space, one accent color story: deep fair blue + fair gold.
- Color palette (use exactly): Primary blue #0B3D6E, secondary blue #145DA6, gold accent #FFB81C, page background #F4F7FB, card background #FFFFFF, main text #17233B, muted text #667085, border #E2E8F0.
- Typography: system sans-serif stack (system-ui / -apple-system / Segoe UI / Roboto). No web-font loading delays. Base font size 16–17px for inputs (this also prevents iOS auto-zoom on focus — input font size must be at least 16px).
- All cards: 16px border radius, subtle shadow (0 2px 10px rgba(0,0,0,0.05)), 1px border.
- All buttons and tappable cards: minimum touch target height 48px, visible active/pressed state.
- Max content width 760px, centered, 16px side padding on mobile.
- Fully responsive: designed phone-first (360–430px wide), and must still look correct on tablet and desktop (gallery goes to 2 columns, search form row goes side-by-side).
- Accessibility: every input has a visible label (not placeholder-only), sufficient color contrast (white on #0B3D6E, dark text on gold badges), focus states visible, images have meaningful alt text ("<ProjectTitle> — <Placing>" or equivalent), and the lightbox close button has an aria-label.
- Page title: "Alameda County Fair — Student Awards Lookup". Meta description: "Find your student's winning entries and photos at the Alameda County Fair. Search by last name." Favicon: 🎡 emoji.

## 7. PAGES AND NAVIGATION SUMMARY

Build exactly these pages and no unnecessary extras:
1. `/` — Public Search + Results + Student Detail (the detail may be a separate route `/student/:studentKey`, but Back must restore the search state as specified). This is the QR-code landing page and the only page parents need.
2. `/admin` — Staff Settings page: Google Sheet ID/URL field, sheet/tab name field, Fair Name / Subtitle / Year fields, Test Connection button with result message, Save button, Sync from Google Sheet button, Refresh Data button, and a read-only status panel showing: current mode (Demo vs. Live Sheet), last sync time, rows imported, distinct students count. Also on this page, show a "Fair Day QR Code" section: a large, auto-generated QR code encoding the app's public home page URL, with a "Download QR Code (PNG)" button and suggested sign text under it: "Find Your Student's Awards — Scan Me! 🎡🏆" so staff can print signs directly from the admin page.
- Do NOT add: user registration, parent accounts, login for the public side, comments, social sharing feeds, messaging, payments, or a public browse-all-students directory. Keep the public side 100% anonymous lookup only.

## 8. PRIVACY AND SAFETY NOTES TO IMPLEMENT

- The public UI must never expose a full downloadable roster: there is no "view all", no export button on the public side, and results only appear after an exact last-name search.
- Only display the fields listed above (name, grade, school, category, project, placing, award, photo). Never display any other column that might exist in the sheet (e.g. phone, email, address columns, if present, must be ignored and never rendered).
- The Admin page should be protected by the app's built-in admin/auth role if available, since it controls the data source.

## 9. EDGE CASES THAT MUST ALL WORK

- Common last name (e.g. 6 different "Garcia" students) → all 6 listed, distinguishable by first name, grade, and school, filterable by first initial and grade.
- A student with exactly 1 award → "1 award" (singular) everywhere.
- A student with many awards (8+) → all shown in the gallery, page scrolls fine.
- Last name with a hyphen, apostrophe, or space (e.g. "Smith-Jones", "O'Brien", "De La Cruz") → searchable by typing it exactly as in the sheet, case-insensitively.
- Extra spaces / all-caps typing by the parent → still matches.
- A row with a missing photo, missing school, or missing award title → card still renders cleanly with fallbacks described above.
- Sheet updated mid-fair (new award row added) → after a re-sync or cache refresh, the new award appears with no code change and no redeploy.
- Slow network → search button loading state, preloaded data, and lazy images keep the experience usable; no infinite spinners without an eventual error + Try Again.

## 10. ACCEPTANCE CRITERIA (THE APP IS DONE WHEN ALL OF THESE PASS)

1. Scanning the QR code / opening the home URL on a phone shows the search form immediately, with no login.
2. In demo mode, searching Last Name "Smith" returns exactly 2 students (Jordan Smith — 2 awards, Jamie Smith — 1 award); searching "smith" in lowercase returns the same result; searching "Garcia" returns Alex Garcia.
3. Searching "Smith" with First Initial "J" and Grade "5" returns only Jordan Smith.
4. Tapping Jordan Smith shows both of his awards with photos, placing badges (gold for 1st Place, silver for 2nd Place), project titles, and categories; tapping a photo opens the lightbox and ✕ closes it.
5. The Back button returns to the results list without re-typing the search.
6. Searching a nonexistent last name shows the "No matches found." card with the retry suggestion.
7. In Admin, pasting a real Google Sheets URL, testing the connection, saving, and syncing replaces the demo data with the sheet's data, and a subsequent public search finds students from the sheet.
8. A Google Drive share link pasted into ImageURL in the sheet displays as a photo in the gallery (not a broken image).
9. The Admin page generates a scannable QR code for the home page URL that can be downloaded as a PNG.
10. The whole flow works at 360px wide with no horizontal scrolling, no overlapping text, and no tap target smaller than 48px tall.

Build the complete app now, with all pages, data entities, sample data, sheet-sync logic, and styling described above, fully functional and ready to publish. Do not leave placeholder buttons, TODO screens, or mock-only search — the search, grouping, gallery, lightbox, admin settings, test connection, sync, and QR code generation must all actually work end-to-end.

---
