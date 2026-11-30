'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { Button, buttonVariants } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { type CreatePostState, createPost } from '../../_actions/create-post'

export function NewPostForm() {
  const [state, action, pending] = useActionState<CreatePostState, FormData>(createPost, {})

  return (
    <form action={action} className="w-full max-w-xl space-y-5 px-5 pt-6 pb-16 sm:px-8 lg:px-10">
      <Field>
        <FieldLabel htmlFor="title">Título do artigo</FieldLabel>
        <Input
          id="title"
          name="title"
          required
          maxLength={160}
          autoFocus
          defaultValue={state.title}
        />
        {state.error && <FieldError>{state.error}</FieldError>}
      </Field>
      <div className="flex gap-2">
        <Button type="submit" variant="solid" disabled={pending}>
          {pending ? 'Criando...' : 'Criar rascunho'}
        </Button>
        <Link href="/painel/posts" className={buttonVariants({ variant: 'outline' })}>
          Cancelar
        </Link>
      </div>
    </form>
  )
}
