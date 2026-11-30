import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'

import { requestLinkedInPost } from '../src/lib/linkedin'

describe('requestLinkedInPost', () => {
  afterEach(() => {
    mock.restore()
  })

  const answer = (response: Response) =>
    spyOn(globalThis, 'fetch').mockImplementation((async () => response) as never)

  it('posts the mode to the panel route and returns the text', async () => {
    const server = answer(Response.json({ text: 'Pronto.' }))

    expect(await requestLinkedInPost('abc', 'ai')).toEqual({ text: 'Pronto.' })

    const [url, init] = server.mock.calls[0] as unknown as [string, RequestInit]

    expect(url).toBe('/painel/posts/abc/linkedin')

    expect(init.method).toBe('POST')

    expect(init.body).toBe('{"mode":"ai"}')
  })

  it('says the session expired when the panel redirects to the login', async () => {
    const response = new Response('<html></html>')

    Object.defineProperty(response, 'redirected', { value: true })

    answer(response)

    expect(await requestLinkedInPost('abc', 'ai')).toEqual({
      error: 'Sua sessão expirou. Entre novamente para continuar.',
    })
  })

  it('rejects an answer that is not the expected JSON', async () => {
    answer(new Response('erro', { status: 500 }))

    expect(requestLinkedInPost('abc', 'ai')).rejects.toThrow()
  })
})
