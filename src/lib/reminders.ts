import type { ReminderItem, ReminderProfile } from './types'

export const ALL_REMINDER_DAYS = [90, 60, 30, 14, 7, 3, 1, 0] as const

export const ReminderProfiles = {
  careful: {
    label: 'Early & thorough',
    description: '90, 60, 30, 14, 7, 3, 1 days before + on the day',
    days: [90, 60, 30, 14, 7, 3, 1, 0],
  },
  balanced: {
    label: 'Standard (recommended)',
    description: '60, 30, 14, 7, 1 days before + on the day',
    days: [60, 30, 14, 7, 1, 0],
  },
  lastMinute: {
    label: 'Light (just a few nudges)',
    description: '30, 14, 7, 1 days before + on the day',
    days: [30, 14, 7, 1, 0],
  },
  custom: {
    label: 'Custom',
    description: 'Choose your own reminder days',
    days: [] as number[],
  },
} as const

const DAY_MS = 24 * 60 * 60 * 1000

// Formats a local date as YYYY-MM-DD without going through UTC, which would shift it by a day east of Greenwich
function toLocalISODate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// The days before expiry on which an item alerts, from its profile or its own custom list
export function getReminderDays(item: Pick<ReminderItem, 'reminderProfile' | 'customDays'>): readonly number[] {
  return item.reminderProfile === 'custom' && item.customDays
    ? item.customDays
    : ReminderProfiles[item.reminderProfile].days
}

export function getDaysUntil(expiryDate: string, now = new Date()) {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const expiry = new Date(`${expiryDate}T00:00:00`)
  return Math.ceil((expiry.getTime() - today.getTime()) / DAY_MS)
}

// The first reminder that is today or later, or null when every reminder has passed
export function getNextReminderDate(
  expiryDate: string,
  reminderProfile: ReminderProfile,
  customDays?: number[],
  now = new Date(),
) {
  const expiry = new Date(`${expiryDate}T00:00:00`)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  const days = getReminderDays({ reminderProfile, customDays })
  const upcoming = days
    .map((daysBefore) => new Date(expiry.getTime() - daysBefore * DAY_MS))
    .filter((date) => date >= today)
    .sort((a, b) => a.getTime() - b.getTime())

  return upcoming.length > 0 ? toLocalISODate(upcoming[0]) : null
}
