import { describe, expect, it } from 'bun:test'

import { archiveHref, pageItems, parseFilters, toggleTag } from '../src/lib/archive'

const empty = {
  q: '',
  tags: [],
  from: '',
  to: '',
  order: 'recent' as const,
  limit: 10,
  view: 'list' as const,
  page: 1,
}

describe('archive', () => {
  it('ignores invalid search params', () => {
    expect(
      parseFilters({
        page: 'abc',
        q: ['a', 'b'],
        tag: 'x'.repeat(61),
        de: '2026-02-30',
        ate: 'hoje',
        ordem: 'x',
      }),
    ).toEqual(empty)
  })

  it('reads the used filters', () => {
    expect(
      parseFilters({
        page: '3',
        q: '  filas ',
        tag: 'backend,aws,backend',
        de: '2026-01-01',
        ate: '2026-02-01',
        ordem: 'antigos',
      }),
    ).toEqual({
      q: 'filas',
      tags: ['backend', 'aws'],
      from: '2026-01-01',
      to: '2026-02-01',
      order: 'oldest',
      limit: 10,
      view: 'list',
      page: 3,
    })
  })

  it('accepts only the offered page sizes and views', () => {
    for (const por of ['5', '10', '25', '50']) {
      expect(parseFilters({ por }).limit).toBe(Number(por))
    }

    for (const por of ['0', '7', '51', 'abc']) {
      expect(parseFilters({ por }).limit).toBe(10)
    }

    expect(parseFilters({ ver: 'cards' }).view).toBe('cards')

    expect(parseFilters({ ver: 'grade' }).view).toBe('list')
  })

  it('keeps the page size and the view in the url', () => {
    expect(archiveHref({ ...empty, limit: 25, view: 'cards' })).toBe('/artigos?por=25&ver=cards')
  })

  it('keeps at most 10 tags', () => {
    const tag = Array.from({ length: 12 }, (_, i) => `t${i}`).join(',')

    expect(parseFilters({ tag }).tags).toHaveLength(10)
  })

  it('builds the url with only the used filters', () => {
    expect(archiveHref(empty)).toBe('/artigos')

    expect(
      archiveHref({
        q: 'a b',
        tags: ['backend', 'aws'],
        from: '2026-01-01',
        to: '2026-02-01',
        order: 'oldest',
        page: 2,
      }),
    ).toBe('/artigos?q=a+b&tag=backend%2Caws&de=2026-01-01&ate=2026-02-01&ordem=antigos&page=2')
  })

  it('adds and removes a tag', () => {
    expect(toggleTag(['aws'], 'backend')).toEqual(['aws', 'backend'])

    expect(toggleTag(['aws', 'backend'], 'aws')).toEqual(['backend'])
  })

  it('lists the page numbers with gaps', () => {
    expect(pageItems(1, 1)).toEqual([1])

    expect(pageItems(1, 3)).toEqual([1, 2, 3])

    expect(pageItems(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10])

    expect(pageItems(4, 10)).toEqual([1, 2, 3, 4, 5, 'gap', 10])
  })
})
