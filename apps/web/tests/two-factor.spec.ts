import { describe, expect, it } from 'bun:test'

import { formatSecret, twoFactorErrorMessage } from '../src/lib/two-factor'

describe('two-factor', () => {
  it.each([
    [401, 'Invalid password', 'Senha incorreta.'],
    [400, 'Invalid code', 'Código inválido. Confira e tente de novo.'],
    [400, 'Two-factor setup not started', 'A configuração expirou. Comece de novo.'],
    [409, 'Two-factor setup changed, start again', 'A configuração expirou. Comece de novo.'],
    [409, 'Two-factor authentication already enabled', 'O login em duas etapas já está ativo.'],
    [429, undefined, 'Muitas tentativas. Aguarde um minuto e tente de novo.'],
    [
      503,
      'Two-factor encryption key is not configured',
      'Defina TOTP_ENCRYPTION_KEY na API para ativar.',
    ],
  ])('explains %i %s', (status, message, expected) => {
    expect(twoFactorErrorMessage(status, message)).toBe(expected)
  })

  it('leaves the rest to the generic message', () => {
    expect(twoFactorErrorMessage(500, 'boom')).toBeUndefined()

    expect(twoFactorErrorMessage(undefined, undefined)).toBeUndefined()
  })

  it('groups the secret in blocks of four', () => {
    expect(formatSecret('ABCDEFGHIJ')).toBe('ABCD EFGH IJ')
  })
})
