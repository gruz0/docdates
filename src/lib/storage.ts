import type { ReminderItem } from './types'

// Don't rename: existing visitors' saved entries live under this key
const STORAGE_KEY = 'docdates-items'

export function loadItems(): ReminderItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const items: unknown = saved ? JSON.parse(saved) : []
    return Array.isArray(items) ? (items as ReminderItem[]) : []
  } catch (error) {
    console.error('Failed to load items', error)
    return []
  }
}

export function saveItems(items: ReminderItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (error) {
    console.error('Failed to save items', error)
  }
}
