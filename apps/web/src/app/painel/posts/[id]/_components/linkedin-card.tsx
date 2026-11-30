'use client'

import { useMutation } from '@tanstack/react-query'
import { cn } from 'cn'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { LINKEDIN_MAX_LENGTH, type LinkedInMode, requestLinkedInPost } from '@/lib/linkedin'

import { EditorCard } from '../../../_components/editor-card'

const OPTIONS = [
  { mode: 'ai', label: 'Gerar com IA' },
  { mode: 'template', label: 'Usar modelo fixo' },
] as const

export function LinkedInCard({ postId }: { postId: string }) {
  const [text, setText] = useState<string>()

  const generate = useMutation({
    mutationFn: (mode: LinkedInMode) => requestLinkedInPost(postId, mode),
    // Uma falha não apaga o que já está no campo.
    onSuccess: (result) => {
      if (result.text !== undefined) setText(result.text)
    },
  })

  const error = generate.isError ? 'Não foi possível falar com o servidor.' : generate.data?.error

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)

      toast.success('Texto copiado.')
    } catch {
      toast.error('Não foi possível copiar.')
    }
  }

  return (
    <EditorCard title="LinkedIn">
      {OPTIONS.map(({ mode, label }) => (
        <Button
          key={mode}
          variant="outline"
          className="w-full"
          disabled={generate.isPending}
          onClick={() => generate.mutate(mode)}
        >
          {generate.isPending && generate.variables === mode ? 'Gerando...' : label}
        </Button>
      ))}
      <p className="text-xs text-faint">Usa a última versão salva.</p>
      {error && !generate.isPending && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      {text !== undefined && (
        <>
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="Texto do post"
            className="max-h-96 min-h-48"
          />
          <p
            className={cn(
              'text-right font-mono text-[0.625rem] text-faint',
              text.length > LINKEDIN_MAX_LENGTH && 'text-destructive',
            )}
          >
            {text.length} / {LINKEDIN_MAX_LENGTH}
          </p>
          <Button variant="solid" className="w-full" onClick={() => copy(text)}>
            Copiar
          </Button>
        </>
      )}
    </EditorCard>
  )
}
