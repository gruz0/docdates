import { describe, expect, it } from 'vitest'
import { buildCSV, buildICS } from './export'
import type { ReminderItem } from './types'

const now = new Date('2026-12-15T08:30:00Z')

const emiratesId: ReminderItem = {
  id: 'id-1',
  documentType: 'emirates_id',
  expiryDate: '2027-03-01',
  notes: 'Renew at ICP, "express" lane',
  reminderProfile: 'lastMinute',
}

const passport: ReminderItem = {
  id: 'id-2',
  documentType: 'passport',
  expiryDate: '2028-06-15',
  reminderProfile: 'custom',
  customDays: [30, 0],
}

describe('buildICS', () => {
  const ics = buildICS([emiratesId, passport], now)

  it('wraps events in a calendar with the Dubai timezone', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//DocDates//EN')).toBe(true)
    expect(ics).toContain('TZID:Asia/Dubai')
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })

  it('writes one event per item at 09:00 Dubai time', () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(ics).toContain('UID:id-1@docdates.app')
    expect(ics).toContain('DTSTART;TZID=Asia/Dubai:20270301T090000')
    expect(ics).toContain('SUMMARY:Renew Emirates ID (due 2027-03-01)')
    expect(ics).toContain('DTSTAMP:20261215T083000Z')
  })

  it('adds one alarm per reminder day, with on-the-day as PT0S', () => {
    // lastMinute has 5 days, the custom passport has 2
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(7)
    expect(ics).toContain('TRIGGER:-P30D')
    expect(ics).toContain('TRIGGER:PT0S')
  })

  it('puts notes ahead of the DocDates line in the description', () => {
    expect(ics).toContain('DESCRIPTION:Renew at ICP\\, "express" lane\\n\\nSet by DocDates.')
  })
})

describe('buildCSV', () => {
  const csv = buildCSV([emiratesId, passport])
  const lines = csv.split('\r\n')

  it('starts with the header row', () => {
    expect(lines[0]).toBe('title,document_type,expiry_date,notes,reminder_profile,timezone,alarm_days')
  })

  it('escapes quotes in notes and joins alarm days with a pipe', () => {
    expect(lines[1]).toBe(
      '"Renew Emirates ID (due 2027-03-01)",emirates_id,2027-03-01,"Renew at ICP, ""express"" lane",lastMinute,Asia/Dubai,30|14|7|1|0',
    )
  })

  it('leaves the notes column empty when there are none', () => {
    expect(lines[2]).toBe('"Renew Passport (due 2028-06-15)",passport,2028-06-15,,custom,Asia/Dubai,30|0')
  })
})

describe('user text in exports', () => {
  const item: ReminderItem = {
    id: 'id-3',
    documentType: 'passport',
    expiryDate: '2028-06-15',
    label: 'Dad; "work", old',
    notes: 'Line one\r\nEND:VEVENT\nC:\\scans, page 2; signed\rLast',
    reminderProfile: 'lastMinute',
  }
  const ics = buildICS([item], now)

  it('escapes line breaks, commas, semicolons and backslashes in the calendar file', () => {
    expect(ics).toContain(
      'DESCRIPTION:Line one\\nEND:VEVENT\\nC:\\\\scans\\, page 2\\; signed\\nLast\\n\\nSet by DocDates.',
    )
    expect(ics.split('\r\n').filter((line) => line === 'END:VEVENT')).toHaveLength(1)
    // No bare CR or LF is left once the real line endings are taken out
    expect(ics.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/)
  })

  it('puts the label in the event title and the alerts', () => {
    expect(ics).toContain('SUMMARY:Renew Passport (Dad\\; "work"\\, old) (due 2028-06-15)')
    expect(ics).toContain('DESCRIPTION:Reminder: Renew Passport (Dad\\; "work"\\, old)')
  })

  it('puts the label in the spreadsheet title, with quotes doubled', () => {
    expect(buildCSV([item])).toContain('"Renew Passport (Dad; ""work"", old) (due 2028-06-15)",passport,')
  })
})
