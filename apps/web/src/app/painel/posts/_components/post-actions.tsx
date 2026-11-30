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

import { deletePost } from '../_actions/delete-post'
import { setPostPublished } from '../_actions/set-post-published'
import type { AdminPost } from '../_data-access/get-admin-posts'

const FAILURE = 'Não foi possível falar com o servidor. Tente de novo.'

export function PostActions({ post }: { post: AdminPost }) {
  const [confirming, setConfirming] = useState(false)

  const published = post.status === 'published'

  const toggle = useMutation({
    mutationFn: () => setPostPublished(post.id, !published),
    onSuccess: ({ error }) => {
      if (error) toast.error(error)
      else toast.success(published ? 'Post voltou para rascunho.' : 'Post publicado.')
    },
    onError: () => toast.error(FAILURE),
  })

  const remove = useMutation({
    mutationFn: () => deletePost(post.id),
    onSuccess: ({ error }) => {
      if (error) {
        toast.error(error)

        return
      }

      setConfirming(false)

      toast.success('Post apagado.')
    },
    onError: () => toast.error(FAILURE),
  })

  return (
    <div className="flex justify-end gap-1">
      <Button
        variant="ghost"
        size="xs"
        className="text-faint"
        disabled={toggle.isPending}
        onClick={() => toggle.mutate()}
      >
        {published ? 'Despublicar' : 'Publicar'}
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
            <AlertDialogTitle>Apagar este post?</AlertDialogTitle>
            <AlertDialogDescription>
              “{post.title}” e suas visitas serão apagados. Não é possível desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Cancelar</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {remove.isPending ? 'Apagando...' : 'Apagar post'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
