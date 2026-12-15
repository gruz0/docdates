import { describe, expect, it, vi } from 'vitest'
import { deserializeItems, serializeItems } from './share'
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
