'use server'

import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'

const FAILURE = 'Não foi possível enviar a imagem. Use PNG, JPG ou WebP dentro do limite.'

const presignSchema = z.object({ mediaId: z.uuid(), uploadUrl: z.url() })

const mediaSchema = z.object({
  id: z.uuid(),
  url: z.string().nullable(),
  alt: z.string().nullable(),
})

type ImageInfo = {
  contentType: string
  size: number
  width?: number
  height?: number
  alt?: string
}

export async function presignImage(info: ImageInfo) {
  const headers = await getApiAuthorization()

  try {
    const { data } = await api.post('/admin/media/presign', info, { headers })

    return { upload: presignSchema.parse(data) }
  } catch (error) {
    return { error: getApiErrorMessage(error, FAILURE) }
  }
}

export async function confirmImage(mediaId: string) {
  const id = z.uuid().parse(mediaId)

  const headers = await getApiAuthorization()

  try {
    const { data } = await api.post(`/admin/media/${id}/confirm`, null, { headers })

    return { media: mediaSchema.parse(data) }
  } catch (error) {
    return { error: getApiErrorMessage(error, FAILURE) }
  }
}
