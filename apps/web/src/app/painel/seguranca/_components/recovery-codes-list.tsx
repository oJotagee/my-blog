'use client'

import { CopyIcon, DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

const FILE_NAME = 'jg-blog-codigos-recuperacao.txt'

function download(codes: string[]) {
  const url = URL.createObjectURL(new Blob([`${codes.join('\n')}\n`], { type: 'text/plain' }))

  const link = document.createElement('a')

  link.href = url

  link.download = FILE_NAME

  link.click()

  URL.revokeObjectURL(url)
}

export function RecoveryCodesList({ codes }: { codes: string[] }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(codes.join('\n'))

      toast.success('Códigos copiados.')
    } catch {
      toast.error('Não foi possível copiar. Use o download.')
    }
  }

  return (
    <div className="grid gap-4">
      <ol
        aria-label="Códigos de recuperação"
        className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-md border border-border bg-background p-4 font-mono text-sm tabular-nums"
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ol>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={copy}>
          <CopyIcon data-icon="inline-start" />
          Copiar
        </Button>
        <Button type="button" variant="outline" onClick={() => download(codes)}>
          <DownloadIcon data-icon="inline-start" />
          Baixar .txt
        </Button>
      </div>
    </div>
  )
}
