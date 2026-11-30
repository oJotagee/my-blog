'use server'

import { isAxiosError } from 'axios'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'

const tagSchema = z.object({ id: z.string(), name: z.string() })

export async function createTag(name: string) {
  const headers = await getApiAuthorization()

  try {
    const { data } = await api.post('/admin/tags', { name: z.string().parse(name) }, { headers })

    revalidatePath('/painel', 'layout')

    return { tag: tagSchema.parse(data) }
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      return { error: 'Essa tag já existe.' }
    }

    return { error: getApiErrorMessage(error, 'Não foi possível criar a tag.') }
  }
}
