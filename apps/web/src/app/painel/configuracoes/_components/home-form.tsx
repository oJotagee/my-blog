'use client'

import { useMutation } from '@tanstack/react-query'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button, buttonVariants } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useLeaveWarning } from '@/hooks/use-leave-warning'
import { type SiteForm, type SiteSettings, toSiteForm, toSiteSettings } from '@/lib/site-form'

import { EditorCard } from '../../_components/editor-card'
import { saveSite } from '../_actions/save-site'

type TextField = {
  name: keyof SiteForm
  label: string
  max: number
  multiline?: boolean
  hint?: string
}

const GROUPS: { title: string; fields: TextField[] }[] = [
  {
    title: 'Textos da página inicial',
    fields: [
      { name: 'heroEyebrow', label: 'Chamada superior', max: 80 },
      {
        name: 'heroTitle',
        label: 'Título principal',
        max: 160,
        multiline: true,
        hint: 'Uma quebra de linha divide o título em dois tons.',
      },
      { name: 'heroSubtitle', label: 'Descrição', max: 300, multiline: true },
    ],
  },
  {
    title: 'Sobre',
    fields: [
      { name: 'aboutTitle', label: 'Título', max: 80 },
      { name: 'aboutText', label: 'Texto', max: 2000, multiline: true },
      { name: 'authorName', label: 'Seu nome', max: 80 },
      { name: 'githubUrl', label: 'GitHub (endereço completo)', max: 2048 },
      { name: 'portfolioUrl', label: 'Portfólio (endereço completo)', max: 2048 },
    ],
  },
  {
    title: 'Rodapé',
    fields: [
      { name: 'city', label: 'Localização', max: 80 },
      { name: 'footerYear', label: 'Ano', max: 4 },
      { name: 'footerNote', label: 'Texto complementar', max: 160 },
    ],
  },
]

type Props = { settings: SiteSettings; posts: { id: string; title: string }[] }

export function HomeForm({ settings, posts }: Props) {
  const [form, setForm] = useState(() => toSiteForm(settings))

  const [saved, setSaved] = useState(() => JSON.stringify(form))

  const dirty = JSON.stringify(form) !== saved

  useLeaveWarning(dirty)

  const set = (name: keyof SiteForm, value: string) =>
    setForm((current) => ({ ...current, [name]: value }))

  const save = useMutation({
    mutationFn: async () => {
      const { settings: body, error } = toSiteSettings(form)

      if (!body) return { error }

      const snapshot = JSON.stringify(form)

      const result = await saveSite(body)

      if (!result.error) setSaved(snapshot)

      return result
    },
    onSuccess: ({ error }) => {
      if (error) toast.error(error)
      else toast.success('Página inicial salva.')
    },
    onError: () => toast.error('Não foi possível falar com o servidor. Tente de novo.'),
  })

  // O post escolhido pode ter voltado a rascunho ou estar além dos 50 listados.
  const missing = form.featuredPostId && !posts.some((post) => post.id === form.featuredPostId)

  return (
    <form
      className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
      onSubmit={(event) => {
        event.preventDefault()

        if (!save.isPending) save.mutate()
      }}
    >
      <div className="space-y-6">
        {GROUPS.map((group) => (
          <EditorCard key={group.title} title={group.title}>
            {group.fields.map(({ name, label, max, multiline, hint }) => {
              const Control = multiline ? Textarea : Input

              return (
                <Field key={name}>
                  <FieldLabel htmlFor={name}>{label}</FieldLabel>
                  <Control
                    id={name}
                    value={form[name]}
                    maxLength={max}
                    onChange={(event) => set(name, event.target.value)}
                  />
                  {hint && <FieldDescription className="text-xs">{hint}</FieldDescription>}
                </Field>
              )
            })}
          </EditorCard>
        ))}
      </div>
      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <EditorCard title="Post em destaque">
          <Field>
            <FieldLabel htmlFor="featuredPostId">Selecionar post</FieldLabel>
            <select
              id="featuredPostId"
              value={form.featuredPostId}
              onChange={(event) => set('featuredPostId', event.target.value)}
              className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">Automático (o mais recente)</option>
              {missing && <option value={form.featuredPostId}>Post atual (fora da lista)</option>}
              {posts.map((post) => (
                <option key={post.id} value={post.id}>
                  {post.title}
                </option>
              ))}
            </select>
          </Field>
        </EditorCard>
        <Button
          type="submit"
          variant="solid"
          className="w-full"
          disabled={!dirty || save.isPending}
        >
          {save.isPending ? 'Salvando...' : 'Salvar alterações'}
        </Button>
        <Link
          href="/"
          target="_blank"
          className={buttonVariants({ variant: 'outline', className: 'w-full' })}
        >
          Visualizar home
        </Link>
      </aside>
    </form>
  )
}
