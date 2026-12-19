import { getDocumentConfig } from './documents'
import { getReminderDays } from './reminders'
import { PAGE_URL } from './site'
import type { ReminderItem } from './types'

// UAE timezone is always used for document renewals
const UAE_TIMEZONE = 'Asia/Dubai'

// A line break or a bare `,` `;` `\` would end or split an iCalendar text value (RFC 5545, 3.3.11)
function escapeText(text: string) {
  return text.replace(/[\\;,]/g, '\\$&').replace(/\r\n|\r|\n/g, '\\n')
}

const quoteCSV = (text: string) => `"${text.replace(/"/g, '""')}"`

// The label tells two entries of one type apart, such as two passports
function getTaskName(item: ReminderItem) {
  const { label } = getDocumentConfig(item.documentType)
  return item.label ? `Renew ${label} (${item.label})` : `Renew ${label}`
}

export function buildICS(items: ReminderItem[], now = new Date()) {
  let ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//DocDates//EN\r\nCALSCALE:GREGORIAN\r\n'

  // Always include UAE timezone definition
  ics += 'BEGIN:VTIMEZONE\r\n'
  ics += `TZID:${UAE_TIMEZONE}\r\n`
  ics += 'BEGIN:STANDARD\r\n'
  ics += 'DTSTART:19700101T000000\r\n'
  ics += 'TZOFFSETFROM:+0400\r\n'
  ics += 'TZOFFSETTO:+0400\r\n'
  ics += 'TZNAME:+04\r\n'
  ics += 'END:STANDARD\r\n'
  ics += 'END:VTIMEZONE\r\n'

  const stamp = `${now.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`

  for (const item of items) {
    const taskName = getTaskName(item)
    const dtstart = `${item.expiryDate.replace(/-/g, '')}T090000`

    ics += 'BEGIN:VEVENT\r\n'
    ics += `UID:${item.id}@docdates.app\r\n`
    ics += `DTSTAMP:${stamp}\r\n`
    ics += `DTSTART;TZID=${UAE_TIMEZONE}:${dtstart}\r\n`
    ics += `SUMMARY:${escapeText(`${taskName} (due ${item.expiryDate})`)}\r\n`

    let description = item.notes ? `${item.notes}\n\n` : ''
    description += `Set by DocDates. Keep a copy of documents handy. ${PAGE_URL}`
    ics += `DESCRIPTION:${escapeText(description)}\r\n`

    for (const days of getReminderDays(item)) {
      ics += 'BEGIN:VALARM\r\n'
      ics += 'ACTION:DISPLAY\r\n'
      ics += `DESCRIPTION:${escapeText(`Reminder: ${taskName}`)}\r\n`
      ics += `TRIGGER:${days === 0 ? 'PT0S' : `-P${days}D`}\r\n`
      ics += 'END:VALARM\r\n'
    }

    ics += 'END:VEVENT\r\n'
  }

  ics += 'END:VCALENDAR\r\n'
  return ics
}

export function buildCSV(items: ReminderItem[]) {
  let csv = 'title,document_type,expiry_date,notes,reminder_profile,timezone,alarm_days\r\n'

  for (const item of items) {
    const title = `${getTaskName(item)} (due ${item.expiryDate})`
    const alarmDays = getReminderDays(item).join('|')
    const notes = item.notes ? quoteCSV(item.notes) : ''

    csv += `${quoteCSV(title)},${item.documentType},${item.expiryDate},${notes},${item.reminderProfile},${UAE_TIMEZONE},${alarmDays}\r\n`
  }

  return csv
}
