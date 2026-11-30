import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { randomUUID } from 'node:crypto'

import { buildApp } from '../../../../src/app'
import { env } from '../../../../src/config/env'
import { contentCache } from '../../../../src/shared/content-cache'
import { createTestApp, signIn } from '../../support/app'
import { useInMemoryRepositories } from '../../support/memory-repositories'

describe('LinkedIn post route', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>

  let headers: { authorization: string }

  beforeEach(async () => {
    const store = useInMemoryRepositories()

    app = await createTestApp()

    headers = signIn(app, store).headers
  })

  afterEach(async () => {
    Object.assign(env, {
      AI_BASE_URL: undefined,
      AI_MODEL: undefined,
      AI_API_KEY: undefined,
      SITE_URL: undefined,
    })

    await app.close()

    mock.restore()
  })

  const send = (method: 'POST' | 'PUT', url: string, payload?: object) =>
    app.inject({ method, url, headers, payload })

  async function createPost({ publish = true, text = 'O texto do bloco.', blocks = 1 } = {}) {
    const { id, slug } = (await send('POST', '/admin/posts', { title: 'Meu estudo' })).json()

    await send('PUT', `/admin/posts/${id}/content`, {
      sections: [
        {
          title: 'Fluxo',
          blocks: Array.from({ length: blocks }, () => ({ type: 'text', content: text })),
        },
      ],
      references: [],
    })

    if (publish) await send('POST', `/admin/posts/${id}/publish`)

    return { id: id as string, slug: slug as string }
  }

  const generate = (id: string, mode: 'ai' | 'template') =>
    send('POST', `/admin/posts/${id}/linkedin`, { mode })

  function enableAi(apiKey: string | undefined = 'test-key') {
    Object.assign(env, {
      AI_BASE_URL: 'https://ai.example.com/v1',
      AI_MODEL: 'test-model',
      AI_API_KEY: apiKey,
    })
  }

  function fakeProvider(respond: () => Response | Promise<Response>) {
    return spyOn(globalThis, 'fetch').mockImplementation((async () => respond()) as never)
  }

  const answer = (content: string) => () => Response.json({ choices: [{ message: { content } }] })

  function sentRequest(provider: ReturnType<typeof fakeProvider>) {
    const [url, init] = provider.mock.calls[0] as unknown as [string, RequestInit]

    return { url, headers: new Headers(init.headers), body: JSON.parse(init.body as string) }
  }

  it('requires authentication', async () => {
    const response = await app.inject({
      method: 'POST',
      url: `/admin/posts/${randomUUID()}/linkedin`,
      payload: { mode: 'template' },
    })

    expect(response.statusCode).toBe(401)
  })

  it('returns 404 for an unknown post', async () => {
    const response = await generate(randomUUID(), 'template')

    expect(response.statusCode).toBe(404)

    expect(response.json().message).toBe('Post not found')
  })

  it('returns 409 for a draft', async () => {
    const { id } = await createPost({ publish: false })

    expect((await generate(id, 'template')).statusCode).toBe(409)
  })

  it('builds the template with the article link, without calling any AI', async () => {
    const { id, slug } = await createPost()

    const provider = fakeProvider(answer('x'))

    const response = await generate(id, 'template')

    expect(response.statusCode).toBe(200)

    expect(response.json().text).toBe(
      `Meu estudo\n\n• Fluxo\n\nhttp://localhost:3000/artigos/${slug}`,
    )

    expect(provider).not.toHaveBeenCalled()
  })

  it('uses SITE_URL in the link', async () => {
    const { id, slug } = await createPost()

    env.SITE_URL = 'https://blog.example.com'

    expect((await generate(id, 'template')).json().text).toContain(
      `https://blog.example.com/artigos/${slug}`,
    )
  })

  it('returns 503 when the AI is not configured', async () => {
    const { id } = await createPost()

    expect((await generate(id, 'ai')).statusCode).toBe(503)
  })

  it('writes the text with the AI and adds the link', async () => {
    const { id, slug } = await createPost()

    enableAi()

    const provider = fakeProvider(answer('**Estudei** o fluxo.\n\n#aws'))

    const response = await generate(id, 'ai')

    expect(response.json().text).toBe(`Estudei o fluxo.\n\nhttp://localhost:3000/artigos/${slug}`)

    const request = sentRequest(provider)

    expect(request.url).toBe('https://ai.example.com/v1/chat/completions')

    expect(request.headers.get('authorization')).toBe('Bearer test-key')

    expect(Object.keys(request.body)).toEqual(['model', 'messages'])

    expect(request.body.model).toBe('test-model')

    expect(request.body.messages.map((message: { role: string }) => message.role)).toEqual([
      'system',
      'user',
    ])

    expect(request.body.messages[1].content).toContain('O texto do bloco.')
  })

  it('sends no authorization header without a key', async () => {
    const { id } = await createPost()

    enableAi('')

    const provider = fakeProvider(answer('Texto.'))

    await generate(id, 'ai')

    expect(sentRequest(provider).headers.has('authorization')).toBe(false)
  })

  it.each([
    ['an error status', () => Response.json({ error: 'test-key' }, { status: 500 })],
    ['a network error', () => Promise.reject(new Error('test-key'))],
    ['no choices', () => Response.json({ choices: [] })],
    ['a blank text', () => Response.json({ choices: [{ message: { content: '  \n' } }] })],
  ])('returns 502 when the provider answers with %s', async (_, respond) => {
    const { id } = await createPost()

    enableAi()

    fakeProvider(respond)

    const response = await generate(id, 'ai')

    expect(response.statusCode).toBe(502)

    expect(response.body).not.toContain('test-key')
  })

  it('logs why the AI failed, without the key', async () => {
    const { id } = await createPost()

    enableAi()

    fakeProvider(() => Response.json({ error: 'test-key' }, { status: 401 }))

    const logged: unknown[] = []

    // Nos testes o logger fica desligado: o hook entrega um que guarda os avisos.
    const logging = buildApp()

    logging.addHook('onRequest', async (request) => {
      request.log = Object.assign(Object.create(request.log), {
        warn: (...entry: unknown[]) => logged.push(entry),
      })
    })

    await logging.ready()

    const response = await logging.inject({
      method: 'POST',
      url: `/admin/posts/${id}/linkedin`,
      headers,
      payload: { mode: 'ai' },
    })

    await logging.close()

    expect(response.json().message).toBe('AI provider answered 401')

    expect(JSON.stringify(logged)).toContain('AI provider answered 401')

    expect(JSON.stringify(logged)).not.toContain('test-key')
  })

  it('accepts a text sent in parts', async () => {
    const { id } = await createPost()

    enableAi()

    fakeProvider(() =>
      Response.json({
        choices: [{ message: { content: [{ type: 'text', text: 'Em partes.' }] } }],
      }),
    )

    expect((await generate(id, 'ai')).json().text).toStartWith('Em partes.')
  })

  it.each([
    [
      'AI refused the request',
      { choices: [{ message: { content: null, refusal: 'Não posso.' } }] },
    ],
    [
      'AI answer was cut off',
      { choices: [{ finish_reason: 'length', message: { content: 'Pela metade' } }] },
    ],
  ])('returns 502 saying "%s"', async (message, body) => {
    const { id } = await createPost()

    enableAi()

    fakeProvider(() => Response.json(body))

    const response = await generate(id, 'ai')

    expect(response.statusCode).toBe(502)

    expect(response.json().message).toBe(message)
  })

  it('caps the article sent to the AI', async () => {
    const { id } = await createPost({ text: 'palavra '.repeat(1200), blocks: 4 })

    enableAi()

    const provider = fakeProvider(answer('Texto.'))

    expect((await generate(id, 'ai')).statusCode).toBe(200)

    expect(sentRequest(provider).body.messages[1].content.length).toBe(24_000)
  })

  it('does not invalidate the public cache', async () => {
    const { id } = await createPost()

    const invalidate = spyOn(contentCache, 'invalidate')

    expect((await generate(id, 'template')).statusCode).toBe(200)

    expect(invalidate).not.toHaveBeenCalled()
  })

  it('is limited to 10 requests per minute', async () => {
    const { id } = await createPost()

    const statuses: number[] = []

    for (let attempt = 0; attempt < 11; attempt++) {
      statuses.push((await generate(id, 'template')).statusCode)
    }

    expect(statuses.slice(-2)).toEqual([200, 429])
  })
})
