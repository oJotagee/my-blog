'use server'

import { AuthError, CredentialsSignin } from 'next-auth'

import { signIn, TwoFactorRequired } from '@/lib/auth'

export type LoginState = { error?: string; email?: string; twoFactor?: string }

export type TwoFactorState = { error?: string; expired?: boolean }

const MESSAGES: Record<string, string> = {
  credentials: 'E-mail ou senha incorretos.',
  too_many_attempts: 'Muitas tentativas. Aguarde um minuto e tente de novo.',
  unavailable: 'Não foi possível falar com o servidor. Tente de novo em instantes.',
  invalid_code: 'Código inválido. Confira e tente de novo.',
  two_factor_expired: 'O tempo para digitar o código acabou. Entre de novo.',
  two_factor_app_unavailable:
    'O código do app não pode ser conferido agora. Entre com um código de recuperação.',
}

const TWO_FACTOR_LOCKED = 'Muitos códigos errados. Aguarde 15 minutos e tente de novo.'

// O redirecionamento do sucesso também é lançado e precisa seguir adiante.
function failure(error: unknown) {
  if (!(error instanceof AuthError)) throw error

  return error instanceof CredentialsSignin ? error.code : 'unavailable'
}

export async function login(_state: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '')

  try {
    await signIn('credentials', {
      email,
      password: String(form.get('password') ?? ''),
      redirectTo: '/painel',
    })
  } catch (error) {
    if (error instanceof TwoFactorRequired) return { email, twoFactor: error.challengeToken }

    const code = failure(error)

    return { email, error: MESSAGES[code] ?? MESSAGES.unavailable }
  }

  return {}
}

export async function loginTwoFactor(
  _state: TwoFactorState,
  form: FormData,
): Promise<TwoFactorState> {
  const value = String(form.get('value') ?? '').trim()

  const factor = form.get('method') === 'recovery' ? { recoveryCode: value } : { code: value }

  try {
    await signIn('two-factor', {
      challengeToken: String(form.get('challengeToken') ?? ''),
      email: String(form.get('email') ?? ''),
      ...factor,
      redirectTo: '/painel',
    })
  } catch (error) {
    const code = failure(error)

    if (code === 'too_many_attempts') return { error: TWO_FACTOR_LOCKED }

    return {
      error: MESSAGES[code] ?? MESSAGES.unavailable,
      expired: code === 'two_factor_expired',
    }
  }

  return {}
}
