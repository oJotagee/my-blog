import { isAxiosError } from 'axios'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'
import { linkedinErrorMessage } from '@/lib/linkedin'

const inputSchema = z.object({ id: z.uuid(), mode: z.enum(['ai', 'template']) })

const FAILURE = 'Não foi possível gerar o texto.'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const headers = await getApiAuthorization()

  const body = await request.json().catch(() => null)

  const input = inputSchema.safeParse({ id: (await params).id, mode: body?.mode })

  if (!input.success) return Response.json({ error: FAILURE }, { status: 400 })

  try {
    const { data } = await api.post(
      `/admin/posts/${input.data.id}/linkedin`,
      { mode: input.data.mode },
      // A API espera a IA por até 60 s.
      { headers, timeout: 70_000 },
    )

    return Response.json(z.object({ text: z.string() }).parse(data))
  } catch (error) {
    const response = isAxiosError(error) ? error.response : undefined

    return Response.json({
      error:
        linkedinErrorMessage(response?.status, response?.data?.message) ??
        getApiErrorMessage(error, FAILURE),
    })
  }
}
