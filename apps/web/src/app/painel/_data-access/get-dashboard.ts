import { api } from '@/lib/api'
import { dashboardSchema } from '@/lib/dashboard'
import { getApiAuthorization } from '@/lib/get-api-authorization'

export async function getDashboard() {
  const headers = await getApiAuthorization()

  const { data } = await api.get('/admin/dashboard', { headers })

  return dashboardSchema.parse(data)
}
