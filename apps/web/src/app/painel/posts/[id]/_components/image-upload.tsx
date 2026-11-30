'use client'

import { ImageUpIcon, LoaderCircleIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { DraftImage } from '@/lib/editor'

import { confirmImage, presignImage } from '../../_actions/media'

const TYPES = ['image/png', 'image/jpeg', 'image/webp']

/** O arquivo vai direto do navegador ao S3; o servidor só assina e confere. */
async function upload(file: File, alt: string): Promise<{ image?: DraftImage; error?: string }> {
  const bitmap = await createImageBitmap(file)

  const { width, height } = bitmap

  bitmap.close()

  const signed = await presignImage({
    contentType: file.type,
    size: file.size,
    width,
    height,
    alt: alt.trim() || undefined,
  })

  if (!signed.upload) return { error: signed.error }

  const response = await fetch(signed.upload.uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  })

  if (!response.ok) return { error: 'O armazenamento recusou o arquivo.' }

  const confirmed = await confirmImage(signed.upload.mediaId)

  if (!confirmed.media) return { error: confirmed.error }

  const { id, url } = confirmed.media

  return { image: { mediaId: id, url, alt: confirmed.media.alt } }
}

type Props = {
  image: DraftImage | null
  onChange: (image: DraftImage | null) => void
}

export function ImageUpload({ image, onChange }: Props) {
  const [alt, setAlt] = useState('')

  const [sending, setSending] = useState(false)

  async function send(file: File) {
    if (!TYPES.includes(file.type)) {
      toast.error('Use uma imagem PNG, JPG ou WebP.')

      return
    }

    setSending(true)

    try {
      const result = await upload(file, alt)

      if (result.image) onChange(result.image)
      else toast.error(result.error)
    } catch {
      toast.error('Não foi possível enviar a imagem. Verifique o arquivo e a conexão.')
    } finally {
      setSending(false)
    }
  }

  if (image) {
    return (
      <div className="relative overflow-hidden rounded-md border border-border bg-background">
        {image.url ? (
          // biome-ignore lint/performance/noImgElement: a imagem vem da CDN, sem otimização do Next
          <img src={image.url} alt={image.alt ?? ''} className="max-h-72 w-full object-contain" />
        ) : (
          <p className="p-6 text-center text-xs text-faint">Imagem enviada (sem URL pública).</p>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Remover imagem"
          className="absolute top-2 right-2 bg-background"
          onClick={() => onChange(null)}
        >
          <XIcon />
        </Button>
      </div>
    )
  }

  const Icon = sending ? LoaderCircleIcon : ImageUpIcon

  return (
    <div className="space-y-2">
      <Input
        value={alt}
        maxLength={200}
        onChange={(event) => setAlt(event.target.value)}
        placeholder="Descrição da imagem (preencha antes de enviar)"
        aria-label="Descrição da imagem"
      />
      <label className="grid min-h-32 cursor-pointer place-items-center rounded-md border border-dashed border-line-strong bg-background p-4 text-center transition-colors focus-within:border-foreground hover:border-foreground">
        <input
          type="file"
          accept={TYPES.join(',')}
          disabled={sending}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0]

            // Limpa o campo para o mesmo arquivo poder ser escolhido de novo.
            event.target.value = ''

            if (file) send(file)
          }}
        />
        <span>
          <Icon
            aria-hidden="true"
            className={sending ? 'mx-auto size-5 animate-spin' : 'mx-auto size-5'}
          />
          <span className="mt-2 block text-xs font-medium">
            {sending ? 'Enviando...' : 'Enviar imagem'}
          </span>
          <span className="mt-1 block text-[0.625rem] text-faint">PNG, JPG ou WebP · até 5 MB</span>
        </span>
      </label>
    </div>
  )
}
