import { z } from 'zod'

const filtersSchema = z.object({
  q: z.string().trim().max(100).catch(''),
  status: z.enum(['draft', 'published']).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
})

export type PanelPostFilters = z.infer<typeof filtersSchema>

export function parsePanelPostFilters(params: Record<string, string | string[] | undefined>) {
  return filtersSchema.parse(params)
}

export function panelPostsHref({ q, status, page }: Partial<PanelPostFilters>) {
  const params = new URLSearchParams()

  if (q) params.set('q', q)

  if (status) params.set('status', status)

  if (page && page > 1) params.set('page', String(page))

  const query = params.toString()

  return query ? `/painel/posts?${query}` : '/painel/posts'
}
