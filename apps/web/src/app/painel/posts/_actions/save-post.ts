'use server'

import { isAxiosError } from 'axios'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import type { PostPayload } from '@/lib/editor'
import { getApiAuthorization } from '@/lib/get-api-authorization'

// A API valida os corpos; aqui só o id entra no endereço.
export async function savePost(id: string, payload: PostPayload): Promise<{ error?: string }> {
  const path = `/admin/posts/${z.uuid().parse(id)}`

  const headers = await getApiAuthorization()

  try {
    // Os dados principais vão primeiro: um slug repetido não deixa nada pela metade.
    await api.patch(path, payload.details, { headers })

    await api.put(`${path}/content`, payload.content, { headers })

    await api.put(`${path}/tags`, payload.tags, { headers })
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      return { error: 'Esse slug já está em uso por outro post.' }
    }

    return { error: getApiErrorMessage(error, 'Não foi possível salvar o post.') }
  }

  revalidatePath('/painel', 'layout')

  return {}
}
