import { describe, expect, test } from 'bun:test'

import { panelPostsHref, parsePanelPostFilters } from '../src/lib/panel-posts'

describe('panel posts filters', () => {
  test('ignores invalid values', () => {
    expect(parsePanelPostFilters({ status: 'x', page: '-2', q: ['a', 'b'] })).toEqual({
      q: '',
      status: undefined,
      page: 1,
    })
  })

  test('keeps only what differs from the default list', () => {
    expect(panelPostsHref({ q: '', page: 1 })).toBe('/painel/posts')

    expect(panelPostsHref({ q: 'redis', status: 'draft', page: 3 })).toBe(
      '/painel/posts?q=redis&status=draft&page=3',
    )
  })
})
