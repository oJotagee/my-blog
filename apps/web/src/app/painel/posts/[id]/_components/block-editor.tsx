'use client'

import { PlusIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { BLOCK_LABELS, type DraftBlock, type DraftCard, newCard } from '@/lib/editor'

import { ImageUpload } from './image-upload'
import { ItemControls } from './item-controls'

type Props = {
  block: DraftBlock
  index: number
  total: number
  onChange: (change: (block: DraftBlock) => DraftBlock) => void
  onMove: (step: -1 | 1) => void
  onRemove: () => void
}

const TEXT_AREAS = {
  text: { max: 20000, rows: 'min-h-32', placeholder: 'Escreva aqui. Aceita Markdown.' },
  code: { max: 20000, rows: 'min-h-32 font-mono', placeholder: 'Cole o código' },
  quote: { max: 500, rows: 'min-h-16', placeholder: 'Citação' },
  callout: { max: 2000, rows: 'min-h-20', placeholder: 'Texto em destaque' },
}

export function BlockEditor({ block, index, total, onChange, onMove, onRemove }: Props) {
  const set = (patch: Partial<DraftBlock>) => onChange((current) => ({ ...current, ...patch }))

  const setCard = (key: string, patch: Partial<DraftCard>) =>
    onChange((current) => ({
      ...current,
      items: current.items.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    }))

  const label = BLOCK_LABELS[block.type]

  const area = block.type === 'image' || block.type === 'cards' ? null : TEXT_AREAS[block.type]

  return (
    <fieldset className="min-w-0 space-y-3 rounded-md border border-border bg-card p-3">
      <legend className="sr-only">{`Bloco ${index + 1}: ${label}`}</legend>
      <div className="flex items-center gap-3">
        <span className="font-mono text-[0.625rem] tracking-widest text-faint uppercase">
          {label}
        </span>
        {index > 0 && (
          <label className="flex items-center gap-1.5 text-[0.625rem] text-faint">
            <input
              type="checkbox"
              checked={block.joinsPrevious}
              onChange={(event) => set({ joinsPrevious: event.target.checked })}
              className="accent-foreground"
            />
            Ao lado do anterior
          </label>
        )}
        <div className="ml-auto">
          <ItemControls
            name="bloco"
            index={index}
            total={total}
            onMove={onMove}
            onRemove={onRemove}
          />
        </div>
      </div>

      {block.type === 'code' && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            value={block.language}
            maxLength={30}
            onChange={(event) => set({ language: event.target.value })}
            placeholder="Linguagem (ex.: ts)"
            aria-label="Linguagem"
          />
          <Input
            value={block.filename}
            maxLength={100}
            onChange={(event) => set({ filename: event.target.value })}
            placeholder="Nome do arquivo (opcional)"
            aria-label="Nome do arquivo"
          />
        </div>
      )}

      {block.type === 'callout' && (
        <Input
          value={block.label}
          maxLength={30}
          onChange={(event) => set({ label: event.target.value })}
          placeholder="Rótulo (ex.: NOTA)"
          aria-label="Rótulo do destaque"
        />
      )}

      {area && (
        <Textarea
          value={block.content}
          maxLength={area.max}
          onChange={(event) => set({ content: event.target.value })}
          placeholder={area.placeholder}
          aria-label={label}
          spellCheck={block.type !== 'code'}
          className={area.rows}
        />
      )}

      {block.type === 'image' && (
        <>
          <ImageUpload image={block.image} onChange={(image) => set({ image })} />
          <Input
            value={block.caption}
            maxLength={200}
            onChange={(event) => set({ caption: event.target.value })}
            placeholder="Legenda (opcional)"
            aria-label="Legenda"
          />
        </>
      )}

      {block.type === 'cards' && (
        <div className="space-y-2">
          {block.items.map((item, position) => (
            <div key={item.key} className="flex items-start gap-2">
              <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_2fr]">
                <Input
                  value={item.title}
                  maxLength={100}
                  onChange={(event) => setCard(item.key, { title: event.target.value })}
                  placeholder="Título do cartão"
                  aria-label="Título do cartão"
                />
                <Input
                  value={item.description}
                  maxLength={300}
                  onChange={(event) => setCard(item.key, { description: event.target.value })}
                  placeholder="Texto do cartão"
                  aria-label="Texto do cartão"
                />
              </div>
              <ItemControls
                name="cartão"
                index={position}
                total={block.items.length}
                onRemove={() =>
                  set({ items: block.items.filter((other) => other.key !== item.key) })
                }
              />
            </div>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={block.items.length >= 12}
            onClick={() => set({ items: [...block.items, newCard()] })}
          >
            <PlusIcon />
            Cartão
          </Button>
        </div>
      )}
    </fieldset>
  )
}
