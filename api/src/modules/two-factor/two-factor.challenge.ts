import { createHmac, timingSafeEqual } from 'node:crypto'

import { env } from '../../config/env'
import { hashSecret } from '../../shared/token'

const EXPIRES_MS = 5 * 60 * 1000

// Liga o desafio à senha atual: trocar a senha invalida os desafios abertos.
const passwordStamp = () => hashSecret(env.ADMIN_PASSWORD_HASH).slice(0, 32)

const sign = (payload: string) =>
  createHmac('sha256', env.JWT_SECRET).update(`two-factor.${payload}`).digest('base64url')

/** Prova de que a senha já foi conferida; vale 5 minutos para digitar o código. */
export function createChallenge() {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + EXPIRES_MS, pwd: passwordStamp() }),
  ).toString('base64url')

  return `${payload}.${sign(payload)}`
}

export function isChallengeValid(token: string) {
  const [payload, signature, ...rest] = token.split('.')

  if (!payload || !signature || rest.length > 0) return false

  const expected = Buffer.from(sign(payload))

  const received = Buffer.from(signature)

  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false

  try {
    const { exp, pwd } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))

    return typeof exp === 'number' && exp > Date.now() && pwd === passwordStamp()
  } catch {
    return false
  }
}
