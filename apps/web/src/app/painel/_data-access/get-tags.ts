import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiAuthorization } from '@/lib/get-api-authorization'

const tagsSchema = z.array(
  z.object({ id: z.string(), name: z.string(), slug: z.string(), postCount: z.number() }),
)

export type Tag = z.infer<typeof tagsSchema>[number]

export async function getTags() {
  const headers = await getApiAuthorization()

  const { data } = await api.get('/admin/tags', { headers })

  return tagsSchema.parse(data)
}
