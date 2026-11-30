'use client'

import { useMutation } from '@tanstack/react-query'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button, buttonVariants } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useLeaveWarning } from '@/hooks/use-leave-warning'
import { type AdminPostDetail, type Draft, toDraft, toPayload } from '@/lib/editor'
import { EditorCard } from '../../../_components/editor-card'
import { PanelHeader } from '../../../_components/panel-header'
import type { Tag } from '../../../_data-access/get-tags'
import { savePost } from '../../_actions/save-post'
import { setPostPublished } from '../../_actions/set-post-published'
import { ContentCard } from './content-card'
import { ImageUpload } from './image-upload'
import { LinkedInCard } from './linkedin-card'
import { ReferencesCard } from './references-card'
import { TagsCard } from './tags-card'

const FAILURE = 'Não foi possível falar com o servidor. Suas alterações continuam na tela.'

type Intent = 'save' | 'publish' | 'unpublish'

export function PostEditor({ post, tags }: { post: AdminPostDetail; tags: Tag[] }) {
  const [draft, setDraft] = useState(() => toDraft(post))

  const [saved, setSaved] = useState(() => JSON.stringify(draft))

  const [published, setPublished] = useState(post.status === 'published')

  const [publicSlug, setPublicSlug] = useState(post.slug)

  const dirty = JSON.stringify(draft) !== saved

  useLeaveWarning(dirty)

  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }))

  function change<K extends 'sections' | 'references' | 'tagIds'>(field: K) {
    return (update: (value: Draft[K]) => Draft[K]) =>
      setDraft((current) => ({ ...current, [field]: update(current[field]) }))
  }

  const submit = useMutation({
    mutationFn: async (intent: Intent) => {
      // Despublicar não depende do que está na tela.
      if (intent !== 'unpublish') {
        const { payload, error } = toPayload(draft)

        if (!payload) return { error }

        const empty = payload.content.sections.every((section) => section.blocks.length === 0)

        if (empty && (published || intent === 'publish')) {
          return { error: 'Um post publicado precisa de pelo menos um bloco.' }
        }

        const snapshot = JSON.stringify(draft)

        const result = await savePost(post.id, payload)

        if (result.error) return result

        setSaved(snapshot)

        setPublicSlug(payload.details.slug)

        if (intent === 'save') return {}
      }

      const result = await setPostPublished(post.id, intent === 'publish')

      if (!result.error) setPublished(intent === 'publish')

      return result
    },
    onSuccess: ({ error }, intent) => {
      if (error) {
        toast.error(error)

        return
      }

      const messages = {
        save: 'Alterações salvas.',
        publish: 'Post publicado.',
        unpublish: 'Post voltou para rascunho.',
      }

      toast.success(messages[intent])
    },
    onError: () => toast.error(FAILURE),
  })

  return (
    <>
      <PanelHeader eyebrow={dirty ? 'Alterações não salvas' : 'Tudo salvo'} title="Editar post">
        <Link href="/painel/posts" className={buttonVariants({ variant: 'outline' })}>
          Voltar
        </Link>
        <Button
          variant="solid"
          disabled={!dirty || submit.isPending}
          onClick={() => submit.mutate('save')}
        >
          {submit.isPending ? 'Salvando...' : published ? 'Salvar' : 'Salvar rascunho'}
        </Button>
      </PanelHeader>

      <div className="grid w-full max-w-360 grid-cols-[minmax(0,1fr)] gap-6 px-5 pt-6 pb-16 sm:px-8 lg:px-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-6">
          <EditorCard title="Informações principais">
            <Field>
              <FieldLabel htmlFor="title">Título</FieldLabel>
              <Input
                id="title"
                value={draft.title}
                maxLength={160}
                onChange={(event) => set({ title: event.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="summary">Resumo</FieldLabel>
              <Textarea
                id="summary"
                value={draft.summary}
                maxLength={300}
                onChange={(event) => set({ summary: event.target.value })}
                placeholder="Uma descrição curta para a listagem e a busca"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="slug">Endereço (slug)</FieldLabel>
              <Input
                id="slug"
                value={draft.slug}
                maxLength={120}
                onChange={(event) => set({ slug: event.target.value.toLowerCase() })}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="studied-from">Início do estudo</FieldLabel>
                <Input
                  id="studied-from"
                  type="date"
                  value={draft.studiedFrom}
                  onChange={(event) => set({ studiedFrom: event.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="studied-to">Fim do estudo</FieldLabel>
                <Input
                  id="studied-to"
                  type="date"
                  value={draft.studiedTo}
                  onChange={(event) => set({ studiedTo: event.target.value })}
                />
              </Field>
            </div>
          </EditorCard>

          <ContentCard sections={draft.sections} onChange={change('sections')} />
          <ReferencesCard references={draft.references} onChange={change('references')} />
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <EditorCard title="Publicação">
            <p className="flex justify-between text-xs">
              <span className="text-faint">Status</span>
              <span>{published ? 'Publicado' : 'Rascunho'}</span>
            </p>
            <Button
              variant={published ? 'outline' : 'solid'}
              className="w-full"
              disabled={submit.isPending}
              onClick={() => submit.mutate(published ? 'unpublish' : 'publish')}
            >
              {published ? 'Despublicar' : 'Publicar agora'}
            </Button>
            {published && (
              <Link
                href={`/artigos/${publicSlug}`}
                target="_blank"
                className={buttonVariants({ variant: 'outline', className: 'w-full' })}
              >
                Ver no blog
              </Link>
            )}
          </EditorCard>
          {published && <LinkedInCard postId={post.id} />}
          <EditorCard title="Capa">
            <ImageUpload image={draft.cover} onChange={(cover) => set({ cover })} />
            <Input
              value={draft.coverCaption}
              maxLength={120}
              onChange={(event) => set({ coverCaption: event.target.value })}
              placeholder="Legenda da capa (opcional)"
              aria-label="Legenda da capa"
            />
          </EditorCard>
          <TagsCard tags={tags} selected={draft.tagIds} onChange={change('tagIds')} />
        </aside>
      </div>
    </>
  )
}
