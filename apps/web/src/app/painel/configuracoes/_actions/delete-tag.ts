'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'

export async function deleteTag(id: string): Promise<{ error?: string }> {
  const path = `/admin/tags/${z.uuid().parse(id)}`

  const headers = await getApiAuthorization()

  try {
    await api.delete(path, { headers })
  } catch (error) {
    return { error: getApiErrorMessage(error, 'Não foi possível apagar a tag.') }
  }

  revalidatePath('/painel', 'layout')

  return {}
}
