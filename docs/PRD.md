# DocDates — PRD

## 1) Problem & Goal

People in the UAE juggle many document expiry dates (visa, EID, passport, etc.). Missing one is costly. DocDates is a frictionless one-page tool that turns those dates into calendar events with prebuilt reminder profiles—no accounts, no uploads.

**Primary goal:** Let anyone add multiple document expiries and export them as calendar files (ICS, CSV) with alarms, in Dubai time.

---

## 2) In Scope

1. **No registration.** One-page app; free flow, no logins.
2. **Document quick-pick UI.** Landing shows tappable **cards**: Passport, UAE Residence Visa, Emirates ID, Driving License, Tenancy (Ejari), Vehicle Registration, Vehicle Insurance, Medical Insurance, Credit/Debit Card, Trade License, Other Visa, Custom Document.
3. **Per-card dialog** collects:
   - **Expiration date** (required); the Credit/Debit Card takes MM/YY and saves the last day of that month
   - **Reminder profile**: Early & thorough / Standard / Light, or Custom days (definitions below)
   - **Short label** (optional, up to 50 characters, e.g. “Dad”, “Toyota”)
   - **Notes** (optional, up to 500 characters)

4. **Browser-only state.** Items live in the browser and persist in `localStorage`; no backend, no database.
5. **Multiple items per type.** Users can add e.g., 3 Passports, 2 Visas, etc. (No dedupe constraints.)
6. **Export**: Download **ICS** (with alarms) or **CSV** for all items at once, generated in the browser. All events use **Asia/Dubai** timezone (UAE time) and start at **09:00** local time.
7. **Share link.** Copy a link that carries all items to another browser or device.

---

## 3) Out of Scope

- Magic link calendar feeds, webcal subscriptions, and any database.
- Multi-channel nudges (WhatsApp/Telegram/SMS/Email) and pricing.
- CSV **import**.

---

## 4) Users & Core Stories

- **As a UAE resident**, I can add expiry dates for my documents (and duplicates) and export them into my calendar so I don’t miss renewals.
- **As a busy parent/founder**, I can pick a reminder intensity profile rather than configuring alerts manually.

---

## 5) UX Flow (happy path)

1. Open app → see **document cards**.
2. Click a card → **Dialog**: Expiry date (required), reminder profile (radio), optional label and notes.
3. Save → item appears in a list (“Your reminders”), sorted by expiry date.
4. Repeat for more items (duplicates allowed).
5. Click **Export to Calendar** → `.ics` downloads immediately. **Download Spreadsheet (.csv)** is in the menu next to it. ICS includes alarms per profile; events scheduled at 09:00 UAE time (Asia/Dubai).

**UX copy**:
Hero: “Never miss a UAE document date.” Sub: “Track expiry dates for your passport, visa, Emirates ID, and more. Export to your calendar with smart reminders.” Footer trust lines: not affiliated with the UAE government; no documents uploaded or stored, all data stays on the device.

---

## 6) Reminder Profiles (exact triggers)

- **Early & thorough** (`careful`): 90 / 60 / 30 / 14 / 7 / 3 / 1 days before + on the day
- **Standard (recommended, default)** (`balanced`): 60 / 30 / 14 / 7 / 1 days before + on the day
- **Light** (`lastMinute`): 30 / 14 / 7 / 1 days before + on the day
- **Custom** (`custom`): any subset of 90 / 60 / 30 / 14 / 7 / 3 / 1 days before and on the day; at least one is required to save.

---

## 7) Event Formatting (ICS)

- **Title**: `Renew {Document Type} (due {YYYY-MM-DD})`, or `Renew {Document Type} ({Label}) (due {YYYY-MM-DD})` when there is a label. The CSV `title` is the same.
- Text the user typed is escaped as RFC 5545 requires, so notes can hold line breaks, commas and semicolons.
- **Description**: User’s notes + short line: “Set by DocDates. Keep a copy of documents handy.” followed by the app URL.
- **Start time**: Expiry date at **09:00** UAE time (Asia/Dubai timezone); the file includes a `VTIMEZONE` definition for Asia/Dubai.
- **Alarms**: For each lead time in the selected profile, add `VALARM` with `ACTION:DISPLAY` relative to DTSTART.
- **No recurrence** assumptions; users re-enter dates after renewal.
- `PRODID` is DocDates.

---

## 8) CSV Format

UTF-8 CSV, one line per item, with headers:

- `title,document_type,expiry_date,notes,reminder_profile,timezone,alarm_days`
  (`alarm_days` is a pipe-separated set like `60|30|14|7|1|0` where `0` means “on the day”).

---

## 9) Data

- **ReminderItem** (stored in `localStorage`):

  ```ts
  {
    id: string,                // uuid
    documentType: 'passport'|'residence_visa'|'emirates_id'|'driving_license'|'ejari'|'vehicle_registration'|'vehicle_insurance'|'medical_insurance'|'credit_card'|'other_visa'|'custom_document'|'trade_license',
    expiryDate: 'YYYY-MM-DD',  // date-only
    label?: string,
    notes?: string,
    reminderProfile: 'careful'|'balanced'|'lastMinute'|'custom',
    customDays?: number[]      // only for 'custom'
  }
  ```

(We’re intentionally not collecting document numbers or uploads; privacy-friendly.)

- **Share link**: items are encoded in the URL fragment (`#items=…`), which browsers never send to a server. On load the app imports them and removes them from the address bar. If that would replace different items already saved in the browser, it asks first.

---

## 10) Tech

- Vite + React + TypeScript, built with Bun, deployed to GitHub Pages. Fully client-side; ICS and CSV are generated in the browser.
- Analytics: cookie-free Umami page views, production host only. Nothing the user enters is sent.
- **Testing P0:** Import generated ICS into Google Calendar and Apple Calendar; verify alarms exist.

---

## 11) UI Details

- **Home grid** of document cards with concise labels and icons.
- **Add/Edit dialog**:
  - Date picker (date-only); an MM/YY field for the Credit/Debit Card
  - Reminder profile radios (Standard preselected), with day checkboxes for Custom
  - Collapsible label and notes fields

- **List of items** with edit/delete; duplicates allowed. Each item shows days left, next reminder date and expiry date, with an expired state once the date passes.
- **Actions bar**:
  - **Share** (copies link), **Export to Calendar** (.ics)
  - Menu: **Download Spreadsheet (.csv)**, **Delete All** (with confirmation)

---

## 12) Edge Cases & Rules

- **Date in the past:** Allow adding (for backfilling) but warn (“This date is in the past”); ICS still generates (alarms may be immediate/past).
- **Timezone:** Always Asia/Dubai for DTSTART and alarms.
- **Empty notes/label:** OK.
- **Storage blocked:** Loading and saving fail quietly; the app still works for the session.
- **No uploads, no ID numbers:** Maintain privacy.

---

## 13) Non-Functional

- **Privacy/Legal copy:** Not affiliated with UAE government; reminders only; minimal data.

---

## 14) Acceptance Criteria

- Can add **multiple** items per type and see them listed.
- Can pick **Early & thorough / Standard / Light / Custom** and see correct alarm offsets in the ICS.
- Export **ICS**: Each item is a `VEVENT` at 09:00 local time on the expiry date with correct `VALARM`s.
- Export **CSV**: One line per item with expected columns and alarm set encoded.
- All events use **Asia/Dubai** timezone for DTSTART and alarm computations.
- A share link opened in another browser restores the same items.
- P0 test: ICS imports cleanly into Google & Apple calendars; alarms visible.
