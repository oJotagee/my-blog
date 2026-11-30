'use client'

import { ArrowDownIcon, ArrowUpIcon, Trash2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'

type Props = {
  name: string
  index: number
  total: number
  onMove?: (step: -1 | 1) => void
  onRemove: () => void
}

/** Subir, descer e remover uma seção, um bloco, um cartão ou uma referência. */
export function ItemControls({ name, index, total, onMove, onRemove }: Props) {
  return (
    <div className="flex shrink-0 gap-0.5 text-faint">
      {onMove && (
        <>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`Subir ${name}`}
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`Descer ${name}`}
            disabled={index === total - 1}
            onClick={() => onMove(1)}
          >
            <ArrowDownIcon />
          </Button>
        </>
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Remover ${name}`}
        className="hover:text-destructive"
        onClick={onRemove}
      >
        <Trash2Icon />
      </Button>
    </div>
  )
}
