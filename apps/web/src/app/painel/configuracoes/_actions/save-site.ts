'use server'

import { revalidatePath } from 'next/cache'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'
import type { SiteSettings } from '@/lib/site-form'

// A API valida o corpo inteiro.
export async function saveSite(settings: SiteSettings): Promise<{ error?: string }> {
  const headers = await getApiAuthorization()

  try {
    await api.put('/admin/site', settings, { headers })
  } catch (error) {
    return { error: getApiErrorMessage(error, 'Não foi possível salvar a configuração.') }
  }

  revalidatePath('/painel', 'layout')

  return {}
}
