import { describe, expect, test } from 'bun:test'

import { type AdminPostDetail, move, newBlock, toDraft, toPayload } from '../src/lib/editor'

const block = (id: string, groupId: number | null) => ({
  id,
  type: 'text' as const,
  groupId,
  content: id,
  caption: null,
  meta: null,
  image: null,
})

const post: AdminPostDetail = {
  id: 'p',
  slug: 'um-post',
  title: 'Um post',
  summary: null,
  status: 'draft',
  studiedFrom: null,
  studiedTo: null,
  tags: [{ id: 't' }],
  cover: null,
  coverMediaId: null,
  sections: [
    {
      id: 's',
      label: null,
      title: 'Início',
      blocks: [block('a', 4), block('b', 4), block('c', null), block('d', 7), block('e', 7)],
    },
  ],
  references: [],
}

describe('post editor', () => {
  test('keeps side by side blocks grouped after a round trip', () => {
    const { payload } = toPayload(toDraft(post))

    expect(payload?.content.sections[0]?.blocks.map((item) => item.groupId)).toEqual([
      0,
      0,
      null,
      1,
      1,
    ])

    expect(payload?.details.summary).toBeNull()

    expect(payload?.tags).toEqual({ tagIds: ['t'] })
  })

  test('points at the block that cannot be saved', () => {
    const draft = toDraft(post)

    draft.sections[0]?.blocks.push(newBlock('image'))

    expect(toPayload(draft).error).toBe('Seção 1, bloco 6 (Imagem): envie a imagem.')
  })

  test('rejects a bad slug, date range and reference address', () => {
    const draft = toDraft(post)

    expect(toPayload({ ...draft, slug: 'Com Espaço' }).error).toContain('slug')

    expect(
      toPayload({ ...draft, studiedFrom: '2026-02-02', studiedTo: '2026-02-01' }).error,
    ).toContain('fim do estudo')

    const reference = { key: 'r', title: 'Ref', author: '', note: '', url: 'javascript:alert(1)' }

    expect(toPayload({ ...draft, references: [reference] }).error).toContain('Referência 1')
  })

  test('moves items without leaving the list', () => {
    expect(move([1, 2, 3], 0, -1)).toEqual([1, 2, 3])

    expect(move([1, 2, 3], 0, 1)).toEqual([2, 1, 3])
  })
})
