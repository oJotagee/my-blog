'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'

export async function deletePost(id: string): Promise<{ error?: string }> {
  const headers = await getApiAuthorization()

  try {
    await api.delete(`/admin/posts/${z.uuid().parse(id)}`, { headers })
  } catch (error) {
    return { error: getApiErrorMessage(error, 'Não foi possível apagar o post.') }
  }

  revalidatePath('/painel', 'layout')

  return {}
}
