import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiAuthorization } from '@/lib/get-api-authorization'

const statusSchema = z.object({ enabled: z.boolean(), recoveryCodesLeft: z.number() })

export type TwoFactorStatus = z.infer<typeof statusSchema>

export async function getTwoFactor() {
  const headers = await getApiAuthorization()

  const { data } = await api.get('/admin/two-factor', { headers })

  return statusSchema.parse(data)
}
