'use client'

import { useMutation } from '@tanstack/react-query'
import { cn } from 'cn'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import { createTag } from '../../../_actions/create-tag'
import { EditorCard } from '../../../_components/editor-card'
import type { Tag } from '../../../_data-access/get-tags'

const MAX_TAGS = 20

type Props = {
  tags: Pick<Tag, 'id' | 'name'>[]
  selected: string[]
  onChange: (change: (ids: string[]) => string[]) => void
}

export function TagsCard({ tags, selected, onChange }: Props) {
  const [all, setAll] = useState(tags)

  const [name, setName] = useState('')

  const create = useMutation({
    mutationFn: createTag,
    onSuccess: ({ tag, error }) => {
      if (!tag) {
        toast.error(error)

        return
      }

      setAll((current) => [...current, tag])

      onChange((ids) => (ids.length < MAX_TAGS ? [...ids, tag.id] : ids))

      setName('')
    },
    onError: () => toast.error('Não foi possível criar a tag.'),
  })

  return (
    <EditorCard title="Tags">
      <div className="flex flex-wrap gap-2">
        {all.map((tag) => {
          const active = selected.includes(tag.id)

          return (
            <button
              key={tag.id}
              type="button"
              aria-pressed={active}
              disabled={!active && selected.length >= MAX_TAGS}
              onClick={() =>
                onChange((ids) => (active ? ids.filter((id) => id !== tag.id) : [...ids, tag.id]))
              }
              className={cn(
                'rounded border px-2 py-1 font-mono text-[0.625rem] transition-colors disabled:opacity-40',
                active
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-line-strong text-faint hover:text-foreground',
              )}
            >
              {tag.name}
            </button>
          )
        })}
        {all.length === 0 && <p className="text-xs text-faint">Nenhuma tag ainda.</p>}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()

          if (name.trim() && !create.isPending) create.mutate(name.trim())
        }}
      >
        <Input
          value={name}
          maxLength={50}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nova tag"
          aria-label="Nova tag"
        />
        <Button type="submit" variant="outline" disabled={create.isPending || !name.trim()}>
          Criar
        </Button>
      </form>
    </EditorCard>
  )
}
