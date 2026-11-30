'use server'

import { isAxiosError } from 'axios'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'

export async function renameTag(id: string, name: string): Promise<{ error?: string }> {
  const path = `/admin/tags/${z.uuid().parse(id)}`

  const headers = await getApiAuthorization()

  try {
    await api.patch(path, { name: z.string().parse(name) }, { headers })
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      return { error: 'Essa tag já existe.' }
    }

    return { error: getApiErrorMessage(error, 'Não foi possível renomear a tag.') }
  }

  revalidatePath('/painel', 'layout')

  return {}
}
