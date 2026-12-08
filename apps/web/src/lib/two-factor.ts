const RESTART = 'A configuração expirou. Comece de novo.'

const BY_MESSAGE: Record<string, string> = {
  'Invalid password': 'Senha incorreta.',
  'Invalid code': 'Código inválido. Confira e tente de novo.',
  'Two-factor setup not started': RESTART,
  'Two-factor setup changed, start again': RESTART,
  'Two-factor authentication already enabled': 'O login em duas etapas já está ativo.',
  'Two-factor authentication is not enabled': 'O login em duas etapas já está desativado.',
  'Two-factor encryption key is not configured': 'Defina TOTP_ENCRYPTION_KEY na API para ativar.',
}

/** Mensagem para a tela; undefined deixa para a mensagem genérica. */
export function twoFactorErrorMessage(status: number | undefined, message: unknown) {
  if (status === 429) return 'Muitas tentativas. Aguarde um minuto e tente de novo.'

  if (!status || (status >= 500 && status !== 503)) return undefined

  return typeof message === 'string' ? BY_MESSAGE[message] : undefined
}

export const formatSecret = (secret: string) => secret.match(/.{1,4}/g)?.join(' ') ?? secret
