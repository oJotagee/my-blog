import { describe, expect, it } from 'bun:test'

import { formatShortDate } from '../src/lib/format'

describe('formatShortDate', () => {
  it.each([
    ['2026-11-30T15:00:00Z', 'segunda - 30/11/2026'],
    ['2026-11-28T15:00:00Z', 'sábado - 28/11/2026'],
    ['2026-12-01T02:00:00Z', 'segunda - 30/11/2026'],
  ])('writes %s in São Paulo time', (moment, expected) => {
    expect(formatShortDate(new Date(moment))).toBe(expected)
  })
})
