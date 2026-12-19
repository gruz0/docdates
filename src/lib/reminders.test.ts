import { describe, expect, it } from 'vitest'
import {
  formatDaysLeft,
  formatReminderDay,
  getDaysUntil,
  getNextReminderDate,
  getReminderDays,
  parseCardExpiry,
  toCardExpiry,
} from './reminders'

const noon = (date: string) => new Date(`${date}T12:00:00`)

describe('getReminderDays', () => {
  it('uses the profile days for a built-in profile', () => {
    expect(getReminderDays({ reminderProfile: 'balanced' })).toEqual([60, 30, 14, 7, 1, 0])
  })

  it('uses the item’s own days for the custom profile', () => {
    expect(getReminderDays({ reminderProfile: 'custom', customDays: [10, 2] })).toEqual([10, 2])
  })

  it('ignores custom days on a built-in profile', () => {
    expect(getReminderDays({ reminderProfile: 'lastMinute', customDays: [10] })).toEqual([30, 14, 7, 1, 0])
  })
})

describe('getDaysUntil', () => {
  it('counts whole days to the expiry date', () => {
    expect(getDaysUntil('2027-01-10', noon('2027-01-01'))).toBe(9)
  })

  it('is zero on the day itself and negative afterwards', () => {
    expect(getDaysUntil('2027-01-10', noon('2027-01-10'))).toBe(0)
    expect(getDaysUntil('2027-01-10', noon('2027-01-12'))).toBe(-2)
  })
})

describe('getNextReminderDate', () => {
  it('returns the earliest reminder that is not in the past', () => {
    // Balanced alerts 60, 30, 14, 7, 1 and 0 days before 2027-03-01: 60 days is already past, 30 days is Jan 30
    expect(getNextReminderDate('2027-03-01', 'balanced', undefined, noon('2027-01-20'))).toBe('2027-01-30')
  })

  it('returns a reminder dated today', () => {
    expect(getNextReminderDate('2027-03-01', 'balanced', undefined, noon('2027-02-15'))).toBe('2027-02-15')
  })

  it('returns the calendar day, not the previous day, in any timezone', () => {
    expect(getNextReminderDate('2027-01-10', 'lastMinute', undefined, noon('2027-01-02'))).toBe('2027-01-03')
  })

  it('uses custom days for the custom profile', () => {
    expect(getNextReminderDate('2027-03-01', 'custom', [5, 2], noon('2027-02-01'))).toBe('2027-02-24')
  })

  it('returns null once every reminder has passed', () => {
    expect(getNextReminderDate('2027-03-01', 'balanced', undefined, noon('2027-03-02'))).toBeNull()
  })
})

describe('formatDaysLeft', () => {
  it('handles the day itself and the singular', () => {
    expect(formatDaysLeft(0)).toBe('Expires today')
    expect(formatDaysLeft(1)).toBe('1 day left')
    expect(formatDaysLeft(2)).toBe('2 days left')
  })
})

describe('formatReminderDay', () => {
  it('handles the day itself and the singular', () => {
    expect(formatReminderDay(0)).toBe('On the day')
    expect(formatReminderDay(1)).toBe('1 day before')
    expect(formatReminderDay(90)).toBe('90 days before')
  })
})

describe('parseCardExpiry', () => {
  it('gives the last day of the month, leap years included', () => {
    expect(parseCardExpiry('09/27')).toBe('2027-09-30')
    expect(parseCardExpiry('12/27')).toBe('2027-12-31')
    expect(parseCardExpiry('02/28')).toBe('2028-02-29')
    expect(parseCardExpiry('02/27')).toBe('2027-02-28')
  })

  it('accepts a single-digit month, a full year, spaces and a missing slash', () => {
    for (const text of ['9/27', '09/2027', ' 09 / 27 ', '0927', '092027']) {
      expect(parseCardExpiry(text)).toBe('2027-09-30')
    }
  })

  it('rejects incomplete or impossible values', () => {
    for (const text of ['', '09', '09/', '09/2', '09/202', '13/27', '00/27', '927', '09/1999']) {
      expect(parseCardExpiry(text)).toBeNull()
    }
  })
})

describe('toCardExpiry', () => {
  it('shows a saved date as MM/YY', () => {
    expect(toCardExpiry('2027-09-15')).toBe('09/27')
    expect(toCardExpiry('')).toBe('')
    expect(toCardExpiry('soon')).toBe('')
  })
})
