import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiAuthorization } from '@/lib/get-api-authorization'
import type { PanelPostFilters } from '@/lib/panel-posts'

const count = z.number()

const responseSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      slug: z.string(),
      title: z.string(),
      status: z.enum(['draft', 'published']),
      updatedAt: z.string(),
      views: count,
      tags: z.array(z.object({ id: z.string(), name: z.string() })),
    }),
  ),
  counts: z.object({ all: count, published: count, draft: count }),
  page: count,
  limit: count,
  total: count,
  totalPages: count,
})

export type AdminPosts = z.infer<typeof responseSchema>

export type AdminPost = AdminPosts['items'][number]

export async function getAdminPosts({
  q,
  status,
  page,
  limit,
}: PanelPostFilters & { limit?: number }) {
  const headers = await getApiAuthorization()

  const { data } = await api.get('/admin/posts', {
    headers,
    params: { q: q || undefined, status, page, limit },
  })

  return responseSchema.parse(data)
}
