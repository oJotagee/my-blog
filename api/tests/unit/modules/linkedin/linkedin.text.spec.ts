import { describe, expect, it } from 'bun:test'

import {
  cleanBody,
  composePost,
  templateBody,
} from '../../../../src/modules/linkedin/linkedin.text'

const post = {
  title: 'Upload com URL pré-assinada',
  summary: 'O arquivo vai direto para o S3.',
  tags: [],
  sections: [
    { label: 'Fluxo', title: 'Três passos', blocks: [] },
    { label: 'Validação', title: null, blocks: [] },
    { label: null, title: null, blocks: [] },
  ],
}

describe('LinkedIn post text', () => {
  it('builds the template from title, summary and section titles', () => {
    expect(templateBody(post)).toBe(
      'Upload com URL pré-assinada\n\nO arquivo vai direto para o S3.\n\n• Três passos\n• Validação',
    )
  })

  it('omits empty fields', () => {
    expect(templateBody({ ...post, summary: null, sections: [] })).toBe(
      'Upload com URL pré-assinada',
    )
  })

  it('adds the link and one hashtag per tag', () => {
    expect(
      composePost('Texto', 'https://x.dev/artigos/a', [
        'Node.js',
        'C#',
        'Segurança',
        'Arquitetura hexagonal',
      ]),
    ).toBe('Texto\n\nhttps://x.dev/artigos/a\n\n#NodeJs #CSharp #Segurança #ArquiteturaHexagonal')
  })

  it('keeps C, C# and C++ apart', () => {
    expect(composePost('Texto', 'https://x.dev/a', ['C', 'C#', 'C++', 'F#'])).toBe(
      'Texto\n\nhttps://x.dev/a\n\n#C #CSharp #CPlusPlus #FSharp',
    )
  })

  it.each([
    'Texto final. #NodeJS #IA',
    'Texto final.\n\n#Node.js #TypeScript',
    'Texto final.\n\n#NodeJS, #IA',
    'Texto final.\n\nHashtags: #NodeJS #IA',
    'Texto final.\n\n#IA 🚀',
  ])('removes the hashtags the AI writes: %j', (answer) => {
    expect(cleanBody(answer)).toBe('Texto final.')
  })

  it('keeps a # that is not a hashtag', () => {
    const text = 'Estudei C# no passo #2\nO #1 problema sumiu.'

    expect(cleanBody(text)).toBe(text)
  })

  it('skips tags with nothing usable and repeated hashtags', () => {
    expect(composePost('Texto', 'https://x.dev/a', ['++', 'AWS', 'aws'])).toBe(
      'Texto\n\nhttps://x.dev/a\n\n#AWS',
    )

    expect(composePost('Texto', 'https://x.dev/a', [])).toBe('Texto\n\nhttps://x.dev/a')
  })

  it('trims only the body to fit the limit', () => {
    const long = composePost('palavra '.repeat(600), 'https://x.dev/a', ['AWS'])

    expect(long.length).toBeLessThanOrEqual(3000)

    expect(long.endsWith('palavra…\n\nhttps://x.dev/a\n\n#AWS')).toBe(true)
  })

  it.each([
    ['Leia [o guia](https://errado.com/x) hoje.', 'Leia o guia hoje.'],
    ['Foi *muito* \u00FAtil e _bem_ direto.', 'Foi muito \u00FAtil e bem direto.'],
    ['***Resumo*** e __ponto principal__.', 'Resumo e ponto principal.'],
    ['Usei o comando \u0060bun test\u0060.', 'Usei o comando bun test.'],
    ['> Uma cita\u00E7\u00E3o\n\n---\n\nFim.', 'Uma cita\u00E7\u00E3o\n\nFim.'],
    ['- um\n* dois', '\u2022 um\n\u2022 dois'],
    ['<think>\nvou planejar\n</think>\n\nTexto.', 'Texto.'],
    ['<think>sem fim', ''],
  ])('turns markdown and reasoning into plain text: %j', (answer, expected) => {
    expect(cleanBody(answer)).toBe(expected)
  })

  it('keeps symbols that are part of the text', () => {
    const text = 'O m\u00E9todo __init__ e a vari\u00E1vel user_id: 2 * 3 * 4.'

    expect(cleanBody(text)).toBe(text)
  })

  it('removes markdown marks and hashtag-only lines', () => {
    expect(cleanBody('## Título\n\n**Aprendi** muito.\n\n#aws #backend\n')).toBe(
      'Título\n\nAprendi muito.',
    )
  })
})
