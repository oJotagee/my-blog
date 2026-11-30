import { api } from '@/lib/api'
import { getApiAuthorization } from '@/lib/get-api-authorization'
import { siteSchema } from '@/lib/site-form'

export async function getSite() {
  const headers = await getApiAuthorization()

  const { data } = await api.get('/admin/site', { headers })

  return siteSchema.parse(data)
}
