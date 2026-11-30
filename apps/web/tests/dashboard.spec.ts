import { describe, expect, test } from 'bun:test'

import { summarizePeriod } from '../src/lib/dashboard'

const daily = Array.from({ length: 30 }, (_, index) => ({
  date: `2026-11-${String(index + 1).padStart(2, '0')}`,
  views: index,
}))

describe('dashboard chart', () => {
  test('uses only the days of the period', () => {
    const { days, total, max } = summarizePeriod(daily, 7)

    expect(days).toHaveLength(7)

    expect(total).toBe(23 + 24 + 25 + 26 + 27 + 28 + 29)

    expect(max).toBe(29)

    expect(days.at(-1)?.percent).toBe(100)
  })

  test('has no height without visits', () => {
    const { days, max } = summarizePeriod([{ date: '2026-11-01', views: 0 }], 30)

    expect(max).toBe(0)

    expect(days[0]?.percent).toBe(0)
  })
})
