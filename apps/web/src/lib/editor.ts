import { z } from 'zod'

const text = z.string().nullable()

const imageSchema = z.object({ id: z.string(), url: text, alt: text })

/** Resposta de `/admin/posts/:id`, só com o que o editor usa. */
export const adminPostSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: text,
  status: z.enum(['draft', 'published']),
  studiedFrom: text,
  studiedTo: text,
  tags: z.array(z.object({ id: z.string() })),
  cover: imageSchema.extend({ caption: text }).nullable(),
  coverMediaId: text,
  sections: z.array(
    z.object({
      id: z.string(),
      label: text,
      title: text,
      blocks: z.array(
        z.object({
          id: z.string(),
          type: z.enum(['text', 'image', 'code', 'callout', 'cards', 'quote']),
          groupId: z.number().nullable(),
          content: text,
          caption: text,
          meta: z
            .object({
              language: z.string().optional(),
              filename: z.string().optional(),
              label: z.string().optional(),
              items: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
            })
            .nullable(),
          image: imageSchema.nullable(),
        }),
      ),
    }),
  ),
  references: z.array(
    z.object({ id: z.string(), title: z.string(), author: text, note: text, url: z.string() }),
  ),
})

export type AdminPostDetail = z.infer<typeof adminPostSchema>

export type BlockType = AdminPostDetail['sections'][number]['blocks'][number]['type']

export const BLOCK_LABELS: Record<BlockType, string> = {
  text: 'Texto',
  image: 'Imagem',
  code: 'Código',
  quote: 'Citação',
  callout: 'Destaque',
  cards: 'Cartões',
}

export type DraftImage = { mediaId: string; url: string | null; alt: string | null }

export type DraftCard = { key: string; title: string; description: string }

// Um formato só para todos os tipos: cada um usa os campos que precisa.
export type DraftBlock = {
  key: string
  type: BlockType
  joinsPrevious: boolean
  content: string
  caption: string
  language: string
  filename: string
  label: string
  image: DraftImage | null
  items: DraftCard[]
}

export type DraftSection = { key: string; label: string; title: string; blocks: DraftBlock[] }

export type DraftReference = {
  key: string
  title: string
  author: string
  note: string
  url: string
}

export type Draft = {
  title: string
  slug: string
  summary: string
  studiedFrom: string
  studiedTo: string
  cover: DraftImage | null
  coverCaption: string
  tagIds: string[]
  sections: DraftSection[]
  references: DraftReference[]
}

const newKey = () => crypto.randomUUID()

export const newCard = (): DraftCard => ({ key: newKey(), title: '', description: '' })

export function newBlock(type: BlockType): DraftBlock {
  return {
    key: newKey(),
    type,
    joinsPrevious: false,
    content: '',
    caption: '',
    language: '',
    filename: '',
    label: '',
    image: null,
    items: type === 'cards' ? [newCard()] : [],
  }
}

export const newSection = (): DraftSection => ({
  key: newKey(),
  label: '',
  title: '',
  blocks: [],
})

export const newReference = (): DraftReference => ({
  key: newKey(),
  title: '',
  author: '',
  note: '',
  url: '',
})

export function move<T>(list: T[], index: number, step: -1 | 1): T[] {
  const target = index + step

  const item = list[index]

  const other = list[target]

  if (item === undefined || other === undefined) return list

  const next = [...list]

  next[index] = other

  next[target] = item

  return next
}

export function toDraft(post: AdminPostDetail): Draft {
  return {
    title: post.title,
    slug: post.slug,
    summary: post.summary ?? '',
    studiedFrom: post.studiedFrom ?? '',
    studiedTo: post.studiedTo ?? '',
    cover: post.coverMediaId
      ? {
          mediaId: post.coverMediaId,
          url: post.cover?.url ?? null,
          alt: post.cover?.alt ?? null,
        }
      : null,
    coverCaption: post.cover?.caption ?? '',
    tagIds: post.tags.map((tag) => tag.id),
    sections: post.sections.map((section) => ({
      key: section.id,
      label: section.label ?? '',
      title: section.title ?? '',
      blocks: section.blocks.map((block, index) => ({
        key: block.id,
        type: block.type,
        joinsPrevious:
          block.groupId !== null && section.blocks[index - 1]?.groupId === block.groupId,
        content: block.content ?? '',
        caption: block.caption ?? '',
        language: block.meta?.language ?? '',
        filename: block.meta?.filename ?? '',
        label: block.meta?.label ?? '',
        image: block.image
          ? { mediaId: block.image.id, url: block.image.url, alt: block.image.alt }
          : null,
        items: (block.meta?.items ?? []).map((item, position) => ({
          key: `${block.id}-${position}`,
          ...item,
        })),
      })),
    })),
    references: post.references.map((reference) => ({
      key: reference.id,
      title: reference.title,
      author: reference.author ?? '',
      note: reference.note ?? '',
      url: reference.url,
    })),
  }
}

const orNull = (value: string) => value.trim() || null

/** Vizinhos marcados para ficar lado a lado recebem o mesmo groupId. */
function groupIds(blocks: DraftBlock[]) {
  const ids: (number | null)[] = blocks.map(() => null)

  let next = 0

  blocks.forEach((block, index) => {
    if (index === 0 || !block.joinsPrevious) return

    const id = ids[index - 1] ?? next++

    ids[index - 1] = id

    ids[index] = id
  })

  return ids
}

function blockProblem(block: DraftBlock) {
  if (block.type === 'image') return block.image ? null : 'envie a imagem'

  if (block.type === 'cards') {
    const complete = block.items.every((item) => item.title.trim() && item.description.trim())

    return block.items.length > 0 && complete ? null : 'preencha título e texto de cada cartão'
  }

  return block.content.trim() ? null : 'está vazio'
}

function toBlock(block: DraftBlock, groupId: number | null) {
  const base = { groupId }

  switch (block.type) {
    case 'image':
      return {
        ...base,
        type: block.type,
        mediaId: block.image?.mediaId,
        caption: orNull(block.caption),
      }
    case 'cards':
      return {
        ...base,
        type: block.type,
        items: block.items.map(({ title, description }) => ({ title, description })),
      }
    case 'code':
      return {
        ...base,
        type: block.type,
        content: block.content,
        language: orNull(block.language),
        filename: orNull(block.filename),
      }
    case 'callout':
      return { ...base, type: block.type, content: block.content, label: orNull(block.label) }
    default:
      return { ...base, type: block.type, content: block.content }
  }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function findProblem({ title, slug, studiedFrom, studiedTo, sections, references }: Draft) {
  if (!title.trim()) return 'Informe o título.'

  if (!SLUG.test(slug)) return 'O slug aceita só letras minúsculas sem acento, números e hífens.'

  if (studiedFrom && studiedTo && studiedTo < studiedFrom) {
    return 'O fim do estudo precisa ser igual ou posterior ao início.'
  }

  for (const [sectionIndex, section] of sections.entries()) {
    for (const [blockIndex, block] of section.blocks.entries()) {
      const problem = blockProblem(block)

      if (problem) {
        return `Seção ${sectionIndex + 1}, bloco ${blockIndex + 1} (${BLOCK_LABELS[block.type]}): ${problem}.`
      }
    }
  }

  for (const [index, reference] of references.entries()) {
    const validUrl = z.url({ protocol: /^https?$/ }).safeParse(reference.url.trim()).success

    if (!reference.title.trim() || !validUrl) {
      return `Referência ${index + 1}: informe o título e um endereço começando com http.`
    }
  }

  return null
}

/** Corpos das três chamadas que salvam um post, ou o primeiro problema encontrado. */
export function toPayload(draft: Draft) {
  const error = findProblem(draft)

  if (error) return { error }

  return {
    payload: {
      details: {
        title: draft.title.trim(),
        slug: draft.slug,
        summary: orNull(draft.summary),
        studiedFrom: draft.studiedFrom || null,
        studiedTo: draft.studiedTo || null,
        coverMediaId: draft.cover?.mediaId ?? null,
        coverCaption: orNull(draft.coverCaption),
      },
      content: {
        sections: draft.sections.map((section) => {
          const ids = groupIds(section.blocks)

          return {
            label: orNull(section.label),
            title: orNull(section.title),
            blocks: section.blocks.map((block, index) => toBlock(block, ids[index] ?? null)),
          }
        }),
        references: draft.references.map((reference) => ({
          title: reference.title.trim(),
          author: orNull(reference.author),
          note: orNull(reference.note),
          url: reference.url.trim(),
        })),
      },
      tags: { tagIds: draft.tagIds },
    },
  }
}

export type PostPayload = NonNullable<ReturnType<typeof toPayload>['payload']>
