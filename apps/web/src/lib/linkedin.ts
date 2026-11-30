import { z } from 'zod'

export const LINKEDIN_MAX_LENGTH = 3000

export type LinkedInMode = 'ai' | 'template'

const MESSAGE_BY_STATUS: Record<number, string> = {
  409: 'Publique o post antes de gerar o texto.',
  429: 'Muitos pedidos. Espere um minuto.',
  502: 'A IA não respondeu. Tente de novo ou use o modelo fixo.',
  503: 'A IA não está configurada. Use o modelo fixo.',
}

const REFUSED_KEY = 'A IA recusou a chave. Confira AI_API_KEY.'

// Recusas da IA que só se resolvem mudando a configuração ou a conta.
const MESSAGE_BY_API_MESSAGE: Record<string, string> = {
  'AI refused the request': 'A IA se recusou a escrever sobre este artigo. Use o modelo fixo.',
  'AI answer was cut off': 'A IA cortou o texto no meio. Tente de novo ou use o modelo fixo.',
}

const MESSAGE_BY_PROVIDER_STATUS: Record<string, string> = {
  401: REFUSED_KEY,
  403: REFUSED_KEY,
  404: 'A IA não achou o modelo ou o endereço. Confira AI_MODEL e AI_BASE_URL.',
  429: 'A IA recusou por limite de uso ou falta de crédito. Confira sua conta.',
}

export function linkedinErrorMessage(status: number | undefined, apiMessage?: unknown) {
  const provider = String(apiMessage).match(/^AI provider answered (\d{3})$/)?.[1]

  if (status === 502 && provider && MESSAGE_BY_PROVIDER_STATUS[provider]) {
    return MESSAGE_BY_PROVIDER_STATUS[provider]
  }

  if (status === 502 && MESSAGE_BY_API_MESSAGE[String(apiMessage)]) {
    return MESSAGE_BY_API_MESSAGE[String(apiMessage)]
  }

  return status ? MESSAGE_BY_STATUS[status] : undefined
}

const resultSchema = z.object({ text: z.string().optional(), error: z.string().optional() })

/** Rota própria em vez de server action: salvar e publicar não esperam a IA. */
export async function requestLinkedInPost(postId: string, mode: LinkedInMode) {
  const response = await fetch(`/painel/posts/${postId}/linkedin`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode }),
  })

  // O proxy manda para /entrar quando a sessão acabou.
  if (response.redirected) {
    return { error: 'Sua sessão expirou. Entre novamente para continuar.' }
  }

  return resultSchema.parse(await response.json())
}
