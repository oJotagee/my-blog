export const MAX_POST_LENGTH = 3000

export type PostText = {
  title: string
  summary: string | null
  tags: { name: string }[]
  sections: {
    label: string | null
    title: string | null
    blocks: {
      content: string | null
      meta: { items?: { title: string; description: string }[] } | null
    }[]
  }[]
}

export function templateBody(post: PostText) {
  const topics = post.sections.flatMap((section) => {
    const topic = section.title ?? section.label

    return topic ? [`• ${topic}`] : []
  })

  return [post.title, post.summary, topics.join('\n')].filter(Boolean).join('\n\n')
}

// Hashtags no fim da linha, com r\u00F3tulo, v\u00EDrgulas ou emoji. "C#" e "#2" ficam.
const TRAILING_HASHTAGS =
  /(?:^|[ \t]+)(?:hashtags:[ \t]*)?(?:#\p{L}[\p{L}\p{N}_.-]*[,;]?[ \t]*)+[^\p{L}\p{N}#\n]*$/gimu

// S\u00F3 marcas em volta de palavras: "__init__", "user_id" e "2 * 3" ficam.
const BOLD_UNDERSCORE = /(?<![\p{L}\p{N}_])__(?=\S)([^_\n]*\s[^_\n]*)(?<=\S)__(?![\p{L}\p{N}_])/gu
const ITALIC_ASTERISK = /(?<![\p{L}\p{N}*])\*(?=[^\s*])([^*\n]*?)(?<=[^\s*])\*(?![\p{L}\p{N}*])/gu
const ITALIC_UNDERSCORE = /(?<![\p{L}\p{N}_])_(?=[^\s_])([^_\n]*?)(?<=[^\s_])_(?![\p{L}\p{N}_])/gu

export function cleanBody(text: string) {
  return (
    text
      .replace(/<think>[\s\S]*?(<\/think>|$)/g, '')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/gm, '')
      .replace(/^>[ \t]?/gm, '')
      .replace(/^([ \t]*)[-*][ \t]+/gm, '$1\u2022 ')
      // O endere\u00E7o do link sai: o \u00FAnico link do post \u00E9 o que o c\u00F3digo acrescenta.
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\u0060+/g, '')
      .replace(TRAILING_HASHTAGS, '')
      .replace(/\*\*/g, '')
      .replace(BOLD_UNDERSCORE, '$1')
      .replace(ITALIC_ASTERISK, '$1')
      .replace(ITALIC_UNDERSCORE, '$1')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  )
}

function hashtags(names: string[]) {
  const unique = new Map<string, string>()

  for (const name of names) {
    // Sem isto "C#" e "C++" virariam "#C".
    const word = name
      .replace(/(?<=\p{L})#/gu, 'Sharp')
      .replace(/(?<=\p{L})\+\+/gu, 'PlusPlus')
      .split(/[^\p{L}\p{N}]+/u)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('')

    const key = word.toLowerCase()

    if (word && !unique.has(key)) unique.set(key, `#${word}`)
  }

  return [...unique.values()].join(' ')
}

function trim(text: string, max: number) {
  if (text.length <= max) return text

  const cut = text.slice(0, max)

  const space = cut.lastIndexOf(' ')

  return `${cut.slice(0, space > 0 ? space : max - 1).trimEnd()}…`
}

export function composePost(body: string, link: string, tagNames: string[]) {
  const footer = [link, hashtags(tagNames)].filter(Boolean).join('\n\n')

  return `${trim(body, MAX_POST_LENGTH - footer.length - 2)}\n\n${footer}`
}
