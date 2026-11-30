import { z } from 'zod'

export const PAGE_SIZE = 10

export const PAGE_SIZES = [5, 10, 25, 50]

const MAX_TAGS = 10

const text = (max: number) => z.string().trim().max(max).catch('')

const day = z.iso.date().catch('')

const filtersSchema = z
  .object({
    q: text(100),
    tag: text(600),
    de: day,
    ate: day,
    ordem: z.enum(['recentes', 'antigos']).catch('recentes'),
    por: z.coerce
      .number()
      .refine((size) => PAGE_SIZES.includes(size))
      .catch(PAGE_SIZE),
    ver: z.enum(['lista', 'cards']).catch('lista'),
    page: z.coerce.number().int().min(1).catch(1),
  })
  .transform(({ q, tag, de, ate, ordem, por, ver, page }) => ({
    q,
    tags: [...new Set(tag.split(',').filter((slug) => slug && slug.length <= 60))].slice(
      0,
      MAX_TAGS,
    ),
    from: de,
    to: ate,
    order: ordem === 'antigos' ? ('oldest' as const) : ('recent' as const),
    limit: por,
    view: ver === 'cards' ? ('cards' as const) : ('list' as const),
    page,
  }))

export type ArchiveFilters = z.infer<typeof filtersSchema>

export const NO_FILTERS: ArchiveFilters = {
  q: '',
  tags: [],
  from: '',
  to: '',
  order: 'recent',
  limit: PAGE_SIZE,
  view: 'list',
  page: 1,
}

export function parseFilters(params: Record<string, string | string[] | undefined>) {
  return filtersSchema.parse(params)
}

export function archiveHref(filters: Partial<ArchiveFilters>) {
  const { q, tags, from, to, order, limit, view, page } = filters

  const params = new URLSearchParams()

  if (q) params.set('q', q)

  if (tags?.length) params.set('tag', tags.join(','))

  if (from) params.set('de', from)

  if (to) params.set('ate', to)

  if (order === 'oldest') params.set('ordem', 'antigos')

  if (limit && limit !== PAGE_SIZE) params.set('por', String(limit))

  if (view === 'cards') params.set('ver', 'cards')

  if (page && page > 1) params.set('page', String(page))

  const query = params.toString()

  return query ? `/artigos?${query}` : '/artigos'
}

export function toggleTag(tags: string[], slug: string) {
  return tags.includes(slug) ? tags.filter((tag) => tag !== slug) : [...tags, slug]
}

export function pageItems(page: number, totalPages: number): (number | 'gap')[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((item) => item >= 1 && item <= totalPages)
    .sort((a, b) => a - b)

  return wanted.flatMap((item, index) => {
    const previous = wanted[index - 1]

    if (previous === undefined || item - previous === 1) return [item]

    return item - previous === 2 ? [item - 1, item] : ['gap' as const, item]
  })
}
