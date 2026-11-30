'use server'

import { isAxiosError } from 'axios'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'

export type CreatePostState = { error?: string; title?: string }

export async function createPost(_state: CreatePostState, form: FormData) {
  const title = String(form.get('title') ?? '').trim()

  if (!title) return { title, error: 'Informe o título.' }

  const headers = await getApiAuthorization()

  let id: string

  try {
    const { data } = await api.post('/admin/posts', { title }, { headers })

    id = z.object({ id: z.uuid() }).parse(data).id
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      return { title, error: 'Já existe um post com esse título. Mude um pouco o texto.' }
    }

    return { title, error: getApiErrorMessage(error, 'Não foi possível criar o post.') }
  }

  revalidatePath('/painel', 'layout')

  redirect(`/painel/posts/${id}`)
}
