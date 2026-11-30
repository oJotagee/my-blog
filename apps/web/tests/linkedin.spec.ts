import { describe, expect, it } from 'bun:test'

import { linkedinErrorMessage } from '../src/lib/linkedin'

describe('linkedinErrorMessage', () => {
  it.each([
    [409, 'Publique o post antes de gerar o texto.'],
    [429, 'Muitos pedidos. Espere um minuto.'],
    [502, 'A IA não respondeu. Tente de novo ou use o modelo fixo.'],
    [503, 'A IA não está configurada. Use o modelo fixo.'],
  ])('explains the %i refusal', (status, message) => {
    expect(linkedinErrorMessage(status)).toBe(message)
  })

  it.each([
    [401, 'A IA recusou a chave. Confira AI_API_KEY.'],
    [403, 'A IA recusou a chave. Confira AI_API_KEY.'],
    [404, 'A IA não achou o modelo ou o endereço. Confira AI_MODEL e AI_BASE_URL.'],
    [429, 'A IA recusou por limite de uso ou falta de crédito. Confira sua conta.'],
  ])('says how to fix a provider %i', (provider, message) => {
    expect(linkedinErrorMessage(502, `AI provider answered ${provider}`)).toBe(message)
  })

  it.each([
    ['AI refused the request', 'A IA se recusou a escrever sobre este artigo. Use o modelo fixo.'],
    ['AI answer was cut off', 'A IA cortou o texto no meio. Tente de novo ou use o modelo fixo.'],
  ])('explains "%s"', (apiMessage, message) => {
    expect(linkedinErrorMessage(502, apiMessage)).toBe(message)
  })

  it('leaves other failures to the generic message', () => {
    expect(linkedinErrorMessage(500)).toBeUndefined()

    expect(linkedinErrorMessage(undefined)).toBeUndefined()
  })
})
