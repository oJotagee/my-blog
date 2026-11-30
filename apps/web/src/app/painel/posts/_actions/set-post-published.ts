'use server'

import { isAxiosError } from 'axios'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'

export async function setPostPublished(
  id: string,
  published: boolean,
): Promise<{ error?: string }> {
  const headers = await getApiAuthorization()

  const action = z.boolean().parse(published) ? 'publish' : 'unpublish'

  try {
    await api.post(`/admin/posts/${z.uuid().parse(id)}/${action}`, null, { headers })
  } catch (error) {
    // A única recusa 400 da publicação é o post sem nenhum bloco.
    if (isAxiosError(error) && error.response?.status === 400) {
      return { error: 'Adicione conteúdo antes de publicar.' }
    }

    return { error: getApiErrorMessage(error, 'Não foi possível alterar o post.') }
  }

  revalidatePath('/painel', 'layout')

  return {}
}
