import { isAxiosError } from 'axios'
import { notFound } from 'next/navigation'
import { z } from 'zod'

import { api } from '@/lib/api'
import { adminPostSchema } from '@/lib/editor'
import { getApiAuthorization } from '@/lib/get-api-authorization'

export async function getPost(id: string) {
  if (!z.uuid().safeParse(id).success) notFound()

  const headers = await getApiAuthorization()

  try {
    const { data } = await api.get(`/admin/posts/${id}`, { headers })

    return adminPostSchema.parse(data)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) notFound()

    throw error
  }
}
