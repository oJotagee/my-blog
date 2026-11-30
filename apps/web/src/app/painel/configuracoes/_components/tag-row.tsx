'use client'

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import type { Tag } from '../../_data-access/get-tags'
import { deleteTag } from '../_actions/delete-tag'
import { renameTag } from '../_actions/rename-tag'

const FAILURE = 'Não foi possível falar com o servidor. Tente de novo.'

const postsLabel = (count: number) => `${count} ${count === 1 ? 'post' : 'posts'}`

export function TagRow({ tag }: { tag: Tag }) {
  // `null` é a linha em modo de leitura.
  const [name, setName] = useState<string | null>(null)

  const [confirming, setConfirming] = useState(false)

  const rename = useMutation({
    mutationFn: (next: string) => renameTag(tag.id, next),
    onSuccess: ({ error }) => {
      if (error) {
        toast.error(error)

        return
      }

      setName(null)

      toast.success('Tag renomeada.')
    },
    onError: () => toast.error(FAILURE),
  })

  const remove = useMutation({
    mutationFn: () => deleteTag(tag.id),
    onSuccess: ({ error }) => {
      if (error) {
        toast.error(error)

        return
      }

      setConfirming(false)

      toast.success('Tag apagada.')
    },
    onError: () => toast.error(FAILURE),
  })

  if (name !== null) {
    return (
      <li className="border-t border-border py-3">
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()

            const next = name.trim()

            if (next === tag.name) setName(null)
            else if (next && !rename.isPending) rename.mutate(next)
          }}
        >
          <Input
            value={name}
            maxLength={50}
            autoFocus
            aria-label={`Novo nome da tag ${tag.name}`}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === 'Escape' && setName(null)}
          />
          <Button type="submit" variant="solid" disabled={rename.isPending || !name.trim()}>
            Salvar
          </Button>
          <Button type="button" variant="outline" onClick={() => setName(null)}>
            Cancelar
          </Button>
        </form>
      </li>
    )
  }

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-t border-border py-3">
      <div>
        <p className="truncate text-sm">{tag.name}</p>
        <p className="mt-1 truncate font-mono text-[0.5625rem] text-faint">/{tag.slug}</p>
      </div>
      <span className="font-mono text-[0.625rem] text-faint">{postsLabel(tag.postCount)}</span>
      <div className="flex gap-1">
        <Button variant="ghost" size="xs" className="text-faint" onClick={() => setName(tag.name)}>
          Renomear
        </Button>
        <AlertDialog open={confirming} onOpenChange={setConfirming}>
          <AlertDialogTrigger
            render={
              <Button variant="ghost" size="xs" className="text-faint hover:text-destructive" />
            }
          >
            Apagar
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Apagar a tag “{tag.name}”?</AlertDialogTitle>
              <AlertDialogDescription>
                Ela sai de {postsLabel(tag.postCount)}. Os posts continuam.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={remove.isPending}>Cancelar</AlertDialogCancel>
              <Button
                variant="destructive"
                disabled={remove.isPending}
                onClick={() => remove.mutate()}
              >
                {remove.isPending ? 'Apagando...' : 'Apagar tag'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  )
}
