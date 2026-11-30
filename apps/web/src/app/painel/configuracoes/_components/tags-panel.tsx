'use client'

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { createTag } from '../../_actions/create-tag'
import { EditorCard } from '../../_components/editor-card'
import type { Tag } from '../../_data-access/get-tags'
import { TagRow } from './tag-row'

export function TagsPanel({ tags }: { tags: Tag[] }) {
  const [name, setName] = useState('')

  const create = useMutation({
    mutationFn: createTag,
    onSuccess: ({ error }) => {
      if (error) {
        toast.error(error)

        return
      }

      setName('')

      toast.success('Tag criada.')
    },
    onError: () => toast.error('Não foi possível criar a tag.'),
  })

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <EditorCard title="Todas as tags">
        <p className="text-xs text-faint">
          {tags.length} {tags.length === 1 ? 'tag cadastrada' : 'tags cadastradas'}
        </p>
        <ul>
          {tags.map((tag) => (
            <TagRow key={tag.id} tag={tag} />
          ))}
        </ul>
      </EditorCard>
      <div className="self-start">
        <EditorCard title="Nova tag">
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault()

              if (name.trim() && !create.isPending) create.mutate(name.trim())
            }}
          >
            <Field>
              <FieldLabel htmlFor="tag-name">Nome</FieldLabel>
              <Input
                id="tag-name"
                value={name}
                maxLength={50}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: TypeScript"
              />
            </Field>
            <Button
              type="submit"
              variant="solid"
              className="w-full"
              disabled={create.isPending || !name.trim()}
            >
              Criar tag
            </Button>
          </form>
        </EditorCard>
      </div>
    </div>
  )
}
