import { describe, expect, it, vi } from 'vitest'
import { deserializeItems, isSameItems, serializeItems } from './share'
import type { ReminderItem } from './types'

const items: ReminderItem[] = [
  { id: 'a', documentType: 'passport', expiryDate: '2028-06-15', label: 'Dad', reminderProfile: 'balanced' },
  {
    id: 'b',
    documentType: 'ejari',
    expiryDate: '2027-03-01',
    notes: 'تجديد العقد 🏠',
    reminderProfile: 'custom',
    customDays: [30, 7, 0],
  },
]

describe('share link items', () => {
  it('round-trips items, including notes in Arabic and emoji', () => {
    const restored = deserializeItems(serializeItems(items))

    expect(restored.map(({ id: _id, ...rest }) => rest)).toEqual(items.map(({ id: _id, ...rest }) => rest))
  })

  it('gives restored items new ids', () => {
    const restored = deserializeItems(serializeItems(items))

    expect(restored.map((item) => item.id)).not.toContain('a')
    expect(new Set(restored.map((item) => item.id)).size).toBe(2)
  })

  it('reads links made before notes went through UTF-8', () => {
    const legacy = btoa(JSON.stringify([{ t: 'passport', e: '2028-06-15', n: 'café', p: 'careful' }]))

    expect(deserializeItems(legacy)).toMatchObject([{ documentType: 'passport', notes: 'café' }])
  })

  it('returns nothing for an empty or malformed value', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(deserializeItems('')).toEqual([])
    expect(deserializeItems('not base64!')).toEqual([])
    expect(deserializeItems(btoa('{"t":"passport"}'))).toEqual([])
    expect(deserializeItems(btoa(JSON.stringify([{ t: 'passport', e: 5, p: 'balanced' }])))).toEqual([])
  })
})

describe('isSameItems', () => {
  it('ignores the new ids a link gives its entries', () => {
    expect(isSameItems(items, deserializeItems(serializeItems(items)))).toBe(true)
  })

  it('sees a changed, missing or extra entry', () => {
    expect(isSameItems(items, [{ ...items[0], expiryDate: '2029-01-01' }, items[1]])).toBe(false)
    expect(isSameItems(items, items.slice(1))).toBe(false)
    expect(isSameItems([], items)).toBe(false)
  })
})

describe('values the app cannot show', () => {
  const valid = { t: 'passport', e: '2028-06-15', p: 'custom', c: [30, 0] }
  const read = (change: object) => deserializeItems(btoa(JSON.stringify([{ ...valid, ...change }])))

  it('reads the item they are variations of, and one with no custom days', () => {
    expect(read({})).toHaveLength(1)
    expect(read({ c: [] })).toHaveLength(1)
  })

  it.each([
    { t: 'nope' },
    { p: 'nope' },
    { p: 'constructor' },
    { e: 'soon' },
    { e: '2028-02-30' },
    { e: '2028-13-01' },
    { e: '2028-06-15\r\nEND:VEVENT' },
    { c: [-5] },
    { c: [1.5] },
  ])('rejects %o', (change) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(read(change)).toEqual([])
  })
})
