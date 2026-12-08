import { z } from 'zod'

import { twoFactorCode, twoFactorRecoveryCode } from '../two-factor/two-factor.dto'

export const loginBody = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(100)),
  password: z.string().min(1).max(72),
})

export const accessTokenResponse = z.object({
  accessToken: z.string(),
})

export const loginResponse = z.union([
  accessTokenResponse,
  z.object({ twoFactorRequired: z.literal(true), challengeToken: z.string() }),
])

const challengeToken = z.string().min(1).max(1024)

export const twoFactorLoginBody = z.union([
  z.object({ challengeToken, code: twoFactorCode }).strict(),
  z.object({ challengeToken, recoveryCode: twoFactorRecoveryCode }).strict(),
])

export type LoginBody = z.infer<typeof loginBody>

export type TwoFactorLoginBody = z.infer<typeof twoFactorLoginBody>
