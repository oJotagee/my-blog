'use server'

import { isAxiosError } from 'axios'
import { z } from 'zod'

import { api } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/api-error'
import { getApiAuthorization } from '@/lib/get-api-authorization'
import { twoFactorErrorMessage } from '@/lib/two-factor'

type Result<T> = { data?: T; error?: string }

const setupSchema = z.object({ secret: z.string(), otpauthUrl: z.string() })

const codesSchema = z.object({ recoveryCodes: z.array(z.string()) })

export type TwoFactorSetup = z.infer<typeof setupSchema>

export type SecondFactor = { code: string } | { recoveryCode: string }

// Sem revalidatePath: recarregar a página fecharia o diálogo antes de mostrar os códigos.
async function call<T>(
  path: string,
  body: object,
  parse: (data: unknown) => T,
): Promise<Result<T>> {
  const headers = await getApiAuthorization()

  try {
    const { data } = await api.post(`/admin/two-factor${path}`, body, { headers })

    return { data: parse(data) }
  } catch (error) {
    const response = isAxiosError(error) ? error.response : undefined

    return {
      error:
        twoFactorErrorMessage(response?.status, response?.data?.message) ??
        getApiErrorMessage(error, 'Não foi possível concluir. Tente de novo.'),
    }
  }
}

export async function startTwoFactor(password: string) {
  return call('/setup', { password }, (data) => setupSchema.parse(data))
}

export async function enableTwoFactor(code: string) {
  return call('/enable', { code }, (data) => codesSchema.parse(data).recoveryCodes)
}

export async function disableTwoFactor(password: string, factor: SecondFactor) {
  return call('/disable', { password, ...factor }, () => true)
}

export async function replaceRecoveryCodes(password: string, code: string) {
  return call(
    '/recovery-codes',
    { password, code },
    (data) => codesSchema.parse(data).recoveryCodes,
  )
}
