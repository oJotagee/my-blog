import { describe, expect, it } from 'bun:test'

import { formatShortDate } from '../src/lib/format'
import { parsePostsView } from '../src/lib/panel-view'

describe('formatShortDate', () => {
  it.each([
    ['2026-11-30T15:00:00Z', 'segunda - 30/11/2026'],
    ['2026-11-28T15:00:00Z', 'sábado - 28/11/2026'],
    ['2026-12-01T02:00:00Z', 'segunda - 30/11/2026'],
  ])('writes %s in São Paulo time', (moment, expected) => {
    expect(formatShortDate(new Date(moment))).toBe(expected)
  })
})

describe('parsePostsView', () => {
  it('keeps a saved choice', () => {
    expect(parsePostsView('cards')).toBe('cards')

    expect(parsePostsView('list')).toBe('list')
  })

  it('leaves the screen size decide without a valid choice', () => {
    expect(parsePostsView(undefined)).toBeUndefined()

    expect(parsePostsView('grade')).toBeUndefined()
  })
})
