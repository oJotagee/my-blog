import { createHmac, randomBytes } from 'node:crypto'
import { Secret, TOTP } from 'otpauth'

import { env } from '../../config/env'
import {
  BadRequestError,
  ConflictError,
  ServiceUnavailableError,
  TooManyRequestsError,
  UnauthorizedError,
} from '../../shared/errors'
import { verifyPassword } from '../../shared/password'
import { decryptSecret, encryptionKey, encryptSecret } from './two-factor.crypto'
import type {
  RegenerateRecoveryCodesBody,
  SecondFactor,
  TwoFactorDisableBody,
} from './two-factor.dto'
import { twoFactorRepository } from './two-factor.repository'

const ISSUER = 'jg/blog'

const RECOVERY_CODES = 10

const MAX_ATTEMPTS = 5

const LOCK_MINUTES = 15

const BASE32_ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567'

/** Passo de 30 s do código aceito, ou null. Vale também o passo anterior e o seguinte. */
function readSecret(encryptedSecret: string) {
  try {
    return Secret.fromBase32(decryptSecret(encryptedSecret))
  } catch (error) {
    if (error instanceof ServiceUnavailableError) throw error

    // Chave trocada: o app não funciona, mas os códigos de recuperação sim.
    throw new ServiceUnavailableError('Two-factor secret cannot be decrypted')
  }
}

function matchStep(encryptedSecret: string, code: string) {
  const secret = readSecret(encryptedSecret)

  const timestamp = Date.now()

  const delta = TOTP.validate({ token: code, secret, timestamp, window: 1 })

  return delta === null ? null : TOTP.counter({ timestamp }) + delta
}

function createRecoveryCodes() {
  return Array.from({ length: RECOVERY_CODES }, () => {
    const chars = Array.from(randomBytes(10), (byte) => BASE32_ALPHABET[byte % 32]).join('')

    return `${chars.slice(0, 5)}-${chars.slice(5)}`
  })
}

// Chave diferente da do segredo: perder TOTP_ENCRYPTION_KEY não pode levar os códigos junto.
function hashRecoveryCode(code: string) {
  return createHmac('sha256', `recovery-code.${env.JWT_SECRET}`)
    .update(code.toLowerCase().replace(/[\s-]/g, ''))
    .digest('hex')
}

async function checkPassword(password: string) {
  if (!(await verifyPassword(password, env.ADMIN_PASSWORD_HASH))) {
    throw new UnauthorizedError('Invalid password')
  }
}

async function enabledSecret() {
  const row = await twoFactorRepository.find()

  if (!row?.enabledAt || !row.secret) {
    throw new BadRequestError('Two-factor authentication is not enabled')
  }

  return row.secret
}

/** Confere o código contando a tentativa; 5 erros travam por 15 minutos. */
async function verifyCounted(secret: string, factor: SecondFactor) {
  if (!(await twoFactorRepository.claimAttempt(MAX_ATTEMPTS, LOCK_MINUTES))) {
    throw new TooManyRequestsError()
  }

  const valid = await verify(secret, factor)

  if (valid) await twoFactorRepository.clearFailures()

  return valid
}

async function verify(secret: string, factor: SecondFactor) {
  if ('recoveryCode' in factor) {
    return twoFactorRepository.useRecoveryCode(hashRecoveryCode(factor.recoveryCode))
  }

  const step = matchStep(secret, factor.code)

  // Gravar o passo impede o mesmo código de ser usado de novo.
  return step !== null && twoFactorRepository.consumeStep(secret, step)
}

export const twoFactorService = {
  async isEnabled() {
    return Boolean((await twoFactorRepository.find())?.enabledAt)
  },

  async verifyLogin(factor: SecondFactor) {
    const row = await twoFactorRepository.find()

    if (!row?.enabledAt || !row.secret) throw new UnauthorizedError('Invalid code')

    if (!(await verifyCounted(row.secret, factor))) throw new UnauthorizedError('Invalid code')
  },

  async getStatus() {
    const enabled = await twoFactorService.isEnabled()

    return {
      enabled,
      recoveryCodesLeft: enabled ? await twoFactorRepository.countRecoveryCodesLeft() : 0,
    }
  },

  async setup(password: string) {
    encryptionKey()

    await checkPassword(password)

    const secret = new Secret({ size: 20 })

    if (!(await twoFactorRepository.savePendingSecret(encryptSecret(secret.base32)))) {
      throw new ConflictError('Two-factor authentication already enabled')
    }

    const otpauthUrl = new TOTP({ issuer: ISSUER, label: env.ADMIN_EMAIL, secret }).toString()

    return { secret: secret.base32, otpauthUrl }
  },

  async enable(sessionId: string, code: string) {
    const row = await twoFactorRepository.find()

    if (row?.enabledAt) throw new ConflictError('Two-factor authentication already enabled')

    if (!row?.pendingSecret) throw new BadRequestError('Two-factor setup not started')

    const step = matchStep(row.pendingSecret, code)

    if (step === null) throw new BadRequestError('Invalid code')

    const recoveryCodes = createRecoveryCodes()

    const enabled = await twoFactorRepository.enable(
      row.pendingSecret,
      step,
      recoveryCodes.map(hashRecoveryCode),
      sessionId,
    )

    if (!enabled) throw new ConflictError('Two-factor setup changed, start again')

    return { recoveryCodes }
  },

  async disable({ password, ...factor }: TwoFactorDisableBody) {
    const secret = await enabledSecret()

    await checkPassword(password)

    if (!(await verifyCounted(secret, factor))) throw new BadRequestError('Invalid code')

    await twoFactorRepository.disable(secret)
  },

  async regenerateRecoveryCodes({ password, code }: RegenerateRecoveryCodesBody) {
    const secret = await enabledSecret()

    await checkPassword(password)

    if (!(await verifyCounted(secret, { code }))) throw new BadRequestError('Invalid code')

    const recoveryCodes = createRecoveryCodes()

    await twoFactorRepository.replaceRecoveryCodes(secret, recoveryCodes.map(hashRecoveryCode))

    return { recoveryCodes }
  },
}
