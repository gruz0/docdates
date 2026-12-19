import { documentCards } from './documents'
import { ReminderProfiles } from './reminders'
import type { DocumentType, ReminderItem, ReminderProfile } from './types'

interface MinimalItem {
  t: DocumentType
  e: string
  l?: string
  n?: string
  p: ReminderProfile
  c?: number[]
}

const ITEMS_PARAM = 'items'

// btoa only takes Latin-1, so notes in Arabic or with emoji go through UTF-8 bytes first
function toBase64(text: string) {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary)
}

// Reads UTF-8 links, and older Latin-1 links that were made before notes went through UTF-8
function fromBase64(encoded: string) {
  const binary = atob(encoded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return binary
  }
}

/** Serializes a ReminderItem array into a URL-safe string */
export function serializeItems(items: ReminderItem[]): string {
  try {
    // Convert items to a minimal format to save space in URL
    const minimalItems = items.map((item) => ({
      t: item.documentType,
      e: item.expiryDate,
      l: item.label,
      n: item.notes,
      p: item.reminderProfile,
      c: item.customDays,
    }))
    return toBase64(JSON.stringify(minimalItems))
  } catch (error) {
    console.error('Failed to serialize items:', error)
    return ''
  }
}

// A real calendar day as YYYY-MM-DD. The year may run long, as a date input lets one be typed that way.
function isDate(text: string) {
  const match = /^(\d{4,6})-(\d{2})-(\d{2})$/.exec(text)
  if (!match) return false
  const [, year, month, day] = match.map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

// A link is outside input: a type, profile or date the app does not know would break the page or the exports
function isValidMinimalItem(item: unknown): item is MinimalItem {
  if (!item || typeof item !== 'object') return false

  const record = item as Record<string, unknown>
  return (
    documentCards.some((card) => card.type === record.t) &&
    typeof record.e === 'string' &&
    isDate(record.e) &&
    typeof record.p === 'string' &&
    Object.hasOwn(ReminderProfiles, record.p) &&
    (record.l === undefined || typeof record.l === 'string') &&
    (record.n === undefined || typeof record.n === 'string') &&
    (record.c === undefined || (Array.isArray(record.c) && record.c.every((n) => Number.isInteger(n) && n >= 0)))
  )
}

/** Deserializes a URL-safe string back into a ReminderItem array */
export function deserializeItems(serialized: string): ReminderItem[] {
  if (!serialized) return []

  try {
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(serialized)) {
      throw new Error('Invalid base64 format')
    }

    const minimalItems: unknown = JSON.parse(fromBase64(serialized))
    if (!Array.isArray(minimalItems) || !minimalItems.every(isValidMinimalItem)) {
      throw new Error('Invalid items format in URL')
    }

    return minimalItems.map((item) => ({
      id: crypto.randomUUID(), // Generate new IDs for deserialized items
      documentType: item.t,
      expiryDate: item.e,
      label: item.l,
      notes: item.n,
      reminderProfile: item.p,
      customDays: item.c,
    }))
  } catch (error) {
    console.error('Failed to deserialize items:', error)
    return []
  }
}

/** Whether two lists hold the same entries, ignoring ids, which change every time a link is read. */
export function isSameItems(a: ReminderItem[], b: ReminderItem[]) {
  return serializeItems(a) === serializeItems(b)
}

/**
 * Builds a link that carries the given items. They go in the URL fragment
 * (after `#`), which browsers never send to the server, so a shared link does
 * not reach the host's request data.
 */
export function buildShareURL(items: ReminderItem[]): string {
  const url = new URL(window.location.pathname, window.location.origin)
  const serialized = serializeItems(items)
  if (serialized) {
    url.hash = new URLSearchParams({ [ITEMS_PARAM]: serialized }).toString()
  }
  return url.toString()
}

/**
 * Gets items from a shared link: the `#items=` fragment, or the `?items=` query parameter older links used.
 * Empty when the address carries no link, and null when it carries one that cannot be read.
 */
export function getItemsFromURL(): ReminderItem[] | null {
  const fromHash = new URLSearchParams(window.location.hash.slice(1)).get(ITEMS_PARAM)
  const fromQuery = new URLSearchParams(window.location.search).get(ITEMS_PARAM)
  const serialized = fromHash ?? fromQuery
  if (!serialized) return []
  const items = deserializeItems(serialized)
  return items.length > 0 ? items : null
}

/** Removes shared items from the address bar, so they do not linger in the page address that analytics and later navigation see. */
export function clearItemsFromURL() {
  const url = new URL(window.location.href)
  const hashParams = new URLSearchParams(url.hash.slice(1))
  if (!url.searchParams.has(ITEMS_PARAM) && !hashParams.has(ITEMS_PARAM)) return

  url.searchParams.delete(ITEMS_PARAM)
  url.hash = ''
  window.history.replaceState(window.history.state, '', url.toString())
}
