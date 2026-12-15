> Historical: the Stage-1 PRD written when DocDates lived on alexkadyrov.com. The shipped app is client-only (no API, no zod); where this document differs, the code and README are the source of truth.

# DocDates — Stage-1 PRD (MVP)

## 1) Problem & Goal

People in the UAE juggle many document expiry dates (visa, EID, passport, etc.). Missing one is costly. Stage-1 ships a frictionless one-page tool to turn those dates into calendar events with prebuilt reminder profiles—no accounts, no uploads.

**Primary goal:** Let anyone add multiple document expiries and export them as calendar files (ICS, CSV) with alarms, defaulting to Dubai time.

---

## 2) In-Scope (Stage-1)

1. **No registration.** One-page app; free flow, no logins.
2. **Document quick-pick UI.** Landing shows tappable **cards**: Passport, Visa, Emirates ID, Trade license, Ejari, Health insurance, Driving license, Car registration, Corporate bank KYC.
3. **Per-card dialog** collects:
   - **Expiration date** (required)
   - **Notes** (optional)
   - **Reminder profile**: Careful / Balanced / Last-minute (definitions below)

4. **Local state only.** All items live in front-end state; no DB in Stage-1. (Future “magic link” feed explicitly out-of-scope.)
5. **Multiple items per type.** Users can add e.g., 3 Passports, 2 Visas, etc. (No dedupe constraints.)
6. **Export**: Download **ICS** (with alarms) or **CSV** for all items at once. All events use **Asia/Dubai** timezone (UAE time). ICS events occur at **09:00** local time by default.
7. **Email checkbox (disabled).** Show a checkbox/field to “Email me a copy,” but the control is disabled in Stage-1. (Future email/webcal is out-of-scope.)

---

## 3) Out-of-Scope (Stage-1)

- Magic link calendar feeds, edits via token, and any database.
- Multi-channel nudges (WhatsApp/Telegram/SMS/Email) and pricing.
- CSV **import** (future extra).

---

## 4) Users & Core Stories

- **As a UAE resident**, I can add expiry dates for my documents (and duplicates) and export them into my calendar so I don’t miss renewals.
- **As a busy parent/founder**, I can pick a reminder intensity profile rather than configuring alerts manually.

---

## 5) UX Flow (happy path)

1. Open app → see **document cards**.
2. Click a card → **Dialog**: Expiry date (required), Notes (optional), Reminder profile (radio).
3. Save → item appears in a list (“Your reminders”).
4. Repeat for more items (duplicates allowed).
5. Click **Export ICS** or **Export CSV** → download immediately. ICS includes alarms per profile; events scheduled at 09:00 UAE time (Asia/Dubai).
6. Optional “Email me a copy” checkbox visible but disabled.

**UX copy hints**:
Hero: “Never miss a UAE document date.” Button: “Create my reminders (.ics)”. Trust line about minimal data.

---

## 6) Reminder Profiles (exact triggers)

- **Careful:** 90 / 60 / 30 / 14 / 7 / 3 / 1 days before + on the day
- **Balanced (default):** 60 / 30 / 14 / 7 / 1 days before + on the day
- **Last-minute:** 30 / 14 / 7 / 1 days before + on the day

---

## 7) Event Formatting (ICS)

- **Title**: `Renew {Document Type} (due {YYYY-MM-DD})`
  (Inspired by “Renew Emirates ID — {Person} (due …)”; Stage-1 omits person.)
- **Description**: User’s notes + short line: “Set by DocDates. Keep a copy of documents handy.”
- **Start time**: Expiry date at **09:00** UAE time (Asia/Dubai timezone).
- **Alarms**: For each lead time in the selected profile, add `VALARM:DISPLAY` relative to DTSTART.
- **No recurrence** assumptions; users re-enter dates after renewal.

---

## 8) Data (front-end only, Stage-1)

- **ReminderItem** (in memory):

  ```ts
  {
    id: string,                // uuid
    documentType: 'passport'|'residence_visa'|'emirates_id'|'trade_license'|'ejari'|'health_insurance'|'driving_license'|'car_registration'|'bank_kyc',
    expiryDate: 'YYYY-MM-DD',  // date-only
    notes?: string,
    reminderProfile: 'careful'|'balanced'|'lastMinute'
  }
  ```

(We’re intentionally not collecting document numbers or uploads; privacy-friendly.)

---

## 9) API (Stage-1)

> The front-end bundles items and posts to an API that returns a **file** (ICS or CSV). Both endpoints accept the same payload; validation shared via **zod**.

### 9.1 Endpoints

- `POST /api/export/ics` → `Content-Type: text/calendar` (attachment; filename includes date/timezone)
- `POST /api/export/csv` → `Content-Type: text/csv` (attachment)

### 9.2 Request body (shared)

```json
{
  "timezone": "Asia/Dubai", // Always UAE time for document renewals
  "items": [
    {
      "id": "uuid",
      "documentType": "passport",
      "expiryDate": "2026-03-15",
      "notes": "Renew ahead of travel",
      "reminderProfile": "balanced"
    }
  ]
}
```

### 9.3 Validation (zod)

```ts
const ReminderProfile = z.enum(['careful', 'balanced', 'lastMinute'])
const DocumentType = z.enum([
  'passport',
  'residence_visa',
  'emirates_id',
  'trade_license',
  'ejari',
  'health_insurance',
  'driving_license',
  'car_registration',
  'bank_kyc',
])
const ItemSchema = z.object({
  id: z.string().uuid(),
  documentType: DocumentType,
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // date-only
  notes: z.string().max(500).optional(),
  reminderProfile: ReminderProfile,
})
const PayloadSchema = z.object({
  timezone: z.literal('Asia/Dubai'), // Always UAE time
  items: z.array(ItemSchema).min(1),
})
```

### 9.4 Responses

- **200 OK (ICS)**: valid `.ics` text containing one `VEVENT` per item with a `DTSTART` at 09:00 UAE time (Asia/Dubai) and `VALARM` blocks per profile.
- **200 OK (CSV)**: UTF-8 CSV with headers:
  - `title,document_type,expiry_date,notes,reminder_profile,timezone,alarm_days`
    (`alarm_days` is a pipe-separated set like `60|30|14|7|1|0` where `0` means “on the day”).

- **4xx**: JSON error with `fieldErrors` from zod.
- **5xx**: JSON error.

---

## 10) Platform & Architecture

- **Front-end:** Next.js 15 (App Router), single page; state managed in memory (optionally persisted in localStorage).
- **Back-end:** Next.js API routes (Edge/Node) for `/api/export/ics` and `/api/export/csv`. ICS route streams a single file for all items; always includes `VTIMEZONE:Asia/Dubai` definition.
- **Testing P0:** Import generated ICS into Google Calendar and Apple Calendar; verify alarms exist.

---

## 11) UI Details

- **Home grid** of document cards with concise labels (Passport, Visa, EID, …).
- **Add dialog**:
  - Date picker (date-only)
  - Notes textarea
  - Reminder profile radios (Balanced preselected)

- **List of items** with edit/delete; duplicates allowed.
- **Export bar**:
  - Buttons: **Download .ics**, **Download .csv** (always uses UAE time)
  - Disabled checkbox: "Email me a copy"

- **Microcopy**: Hero/sub/button/trust lines from doc.

---

## 12) Edge Cases & Rules

- **Date in the past:** Allow adding (for backfilling) but warn; ICS still generates (alarms may be immediate/past).
- **Leap years / Feb 29:** Validate and handle normally.
- **Timezone changes:** Use provided IANA TZ to compute DTSTART and alarms; default Asia/Dubai.
- **Empty notes:** OK.
- **Large lists:** Soft limit 200 items per export; show message if exceeded.
- **No uploads, no ID numbers:** Maintain privacy.

---

## 13) Non-Functional

- **Performance:** 95th-pct export ≤ 1s for 100 items.
- **Reliability:** Graceful 5xx with retry button.
- **Privacy/Legal copy:** Not affiliated with UAE government; reminders only; minimal data.
- **Rate limiting:** Per IP/session to reduce abuse (even without accounts).

---

## 14) Acceptance Criteria

- Can add **multiple** items per type and see them listed.
- Can pick **Careful/Balanced/Last-minute** and see correct alarm offsets in the ICS.
- Export **ICS**: Each item is a `VEVENT` at 09:00 local time on the expiry date with correct `VALARM`s.
- Export **CSV**: One line per item with expected columns and alarm set encoded.
- All events use **Asia/Dubai** timezone for DTSTART and alarm computations.
- “Email me a copy” control is present but **disabled**.
- P0 test: ICS imports cleanly into Google & Apple calendars; alarms visible.

---

## 15) Open Questions (fine to decide pragmatically)

- Do we want an **optional label** field (e.g., “Dad’s passport”) to help distinguish duplicates in titles? (Doc suggests a person label later.)
- Should CSV include a separate `alarm_days` column or store the **profile name** only (and let consumers infer the offsets)?
- Do we pre-seed a few **quick chips** like “+ My EID”, “+ Wife’s Visa”, “+ Ejari” on the grid? (Doc suggests yes.)

---

## 16) Build Notes (impl tips)

- Use an ICS generator or hand-roll with ical-compliant strings; include `VTIMEZONE` definition for the selected timezone; `PRODID` set to DocDates.
- Keep everything stateless for now; later, webcal feed & email can reuse the same schema.
